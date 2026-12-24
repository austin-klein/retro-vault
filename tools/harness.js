// Shared headless test harness for every Retro Vault game.
// Runs a game's real script from games/<slug>/index.html in Node with a stubbed canvas, DOM, storage and clock,
// and drives it with keyboard events and fake controllers. No browser or npm packages needed.
//
// In a game's tests/sim.js:
//   const { boot, fakePad, setBtn, BTN } = require('../../../tools/harness').forGame(__dirname + '/..');
//   const G = boot();                    // or boot({ hash: '#vault' }), boot({ storage: shared })
//   G.tap('Space'); G.secs(2); G.s.mode; G.api.someForcingFunction();
//
// Every game exposes its state through the test hook at the bottom of its index.html:
//   if(globalThis.__TEST__)globalThis.__TEST__.api={ get s(){return{...}}, ...functions };
// The hook does nothing in a browser.

const fs = require('fs');
const path = require('path');

// Repeatable random numbers: every suite runs from one seed, so a failing run can be replayed exactly.
// The seed is printed first; run `SEED=<n> node tests/sim.js` to repeat that run (same bot moves, same enemies, same result).
// The games and the tests share Math.random, and the harness clock is stepped by hand, so a seed fixes everything.
// Drawing has its own numbers: a screen that draws more often must not change what happens in the game.
let rngState = 0,
  drawRng = 0,
  playing = null; // the vault core of the game being stepped
function reseed(n) {
  rngState = n >>> 0;
  drawRng = ~n >>> 0;
}
Math.random = () => {
  // mulberry32
  let t;
  if (playing && playing.drawing) t = drawRng = (drawRng + 0x6d2b79f5) >>> 0;
  else t = rngState = (rngState + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const SEED = process.env.SEED
  ? Number(process.env.SEED) >>> 0
  : (Date.now() ^ (process.pid << 10)) >>> 0;
reseed(SEED);
console.log(`seed ${SEED}  (replay this exact run: SEED=${SEED} node tests/sim.js)`);
process.on('exit', code => {
  if (code) console.log(`\nTo replay this run exactly: SEED=${SEED} node tests/sim.js`);
});

// A controller in the standard layout: buttons 0-16 released, sticks centred.
const fakePad = index => ({
  index,
  connected: true,
  mapping: 'standard',
  axes: [0, 0, 0, 0],
  buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }))
});
const setBtn = (pad, i, on) => {
  pad.buttons[i].pressed = on;
  pad.buttons[i].value = on ? 1 : 0;
};
const BTN = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  L1: 4,
  R1: 5,
  L2: 6,
  R2: 7,
  SELECT: 8,
  START: 9,
  UP: 12,
  DOWN: 13,
  LEFT: 14,
  RIGHT: 15
};

// In-memory localStorage. Pass the same one to several boots to test settings shared between games.
function memoryStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
    _map: m
  };
}

// Game overs that reached the initials box in this run (the harness enters them for the player; see boot's initials)
let entries = 0,
  submits = 0; // and game overs handed to the table at all (VC.scores.submit), top 5 or not

function forGame(dir) {
  function boot(opts = {}) {
    const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    const code = html.split('<script>')[1].split('</script>')[0];
    // Every 2D-context call is a no-op, except that arc/ellipse reject negative radii like a real browser does.
    const bad = r => {
      if (!(r >= 0)) throw new Error('IndexSizeError: negative or NaN radius ' + r);
    };
    let rec = null; // G.capture() records every piece of text drawn (Vault Pixel, from Press Start 2P: each letter is as wide as the font size)
    const base = {
      arc(x, y, r) {
        bad(r);
      },
      ellipse(x, y, rx, ry) {
        bad(rx);
        bad(ry);
      },
      fillText(t, x, y) {
        if (rec)
          rec.push({
            s: String(t),
            x,
            y,
            font: String(this.font || ''),
            align: this.textAlign || 'start'
          });
      }
    };
    const ctx = new Proxy(base, {
      get: (t, k) => {
        if (G.breakDraw && k === 'fillRect') throw new Error('test: drawing broke');
        return k in t ? t[k] : () => {};
      },
      set: (t, k, v) => ((t[k] = v), true)
    });
    const el = () => ({
      width: 0,
      height: 0,
      textContent: '',
      hidden: false,
      style: {},
      classList: { add() {}, remove() {} },
      getContext: () => ctx,
      addEventListener() {},
      setPointerCapture() {},
      appendChild() {}
    });
    const els = {};
    const handlers = {};
    let now = 50; // performance.now() at script start; the first frame arrives with an earlier timestamp, as browsers allow
    const frames = [];
    let first = true;
    const g = { __TEST__: {} };
    const pads = [];
    let thrown = 0; // errors the vault core caught that were already passed on
    const storage = opts.storage || memoryStorage();
    let seen = 0; // this boot's VC.scores.submitted already counted
    const sandbox = {
      navigator: { getGamepads: () => pads },
      document: {
        getElementById: id => els[id] || (els[id] = el()),
        createElement: el,
        documentElement: el(),
        head: el()
      },
      location: {
        hash: opts.hash || '',
        protocol: 'file:',
        href: 'file:///game/index.html' + (opts.hash || ''),
        reload: () => G.reloads++
      },
      addEventListener: (n, f) => (handlers[n] = handlers[n] || []).push(f),
      localStorage: storage,
      // the device's own "reduce motion" switch: boot({ reduced: true })
      matchMedia: q => ({
        matches: !!opts.reduced && /reduced-motion/.test(q),
        addEventListener() {}
      }),
      performance: { now: () => now },
      requestAnimationFrame: f => frames.push(f),
      window: {},
      globalThis: g
    };
    const G = {
      reloads: 0, // times the page asked to be loaded again
      breakDraw: false, // true: every picture fails half-way (for the crash checks)
      api: null,
      pads,
      storage,
      els,
      get s() {
        return G.api.s;
      },
      fire: (name, ev = {}) => {
        for (const f of handlers[name] || []) {
          f(ev);
          if (ev.stopped) break; // stopImmediatePropagation(), as the vault core's initials box does
        }
      },
      key: (code, down) =>
        G.fire(down ? 'keydown' : 'keyup', {
          code,
          preventDefault() {},
          stopImmediatePropagation() {
            this.stopped = true;
          }
        }),
      step(n = 1) {
        for (let i = 0; i < n; i++) {
          now += opts.frameMs ? opts.frameMs() : opts.hz ? 1000 / opts.hz : 16.7; // boot({ hz: 120 }): a screen that draws 120 times a second
          const api = G.api;
          playing = api.vc;
          frames.shift()(first ? ((first = false), now - 60) : now);
          // The vault core catches a game's errors so players can go on; here they must fail the test.
          // boot({ crash: true }) leaves them alone.
          if (!opts.crash && api.vc.errors.length > thrown) {
            thrown = api.vc.errors.length;
            throw api.vc.errors[thrown - 1].error;
          }
          // A top-5 score opens the initials box and holds the game still. Unless a test drives it itself
          // (boot({initials: 'manual'})), enter the letters shown at once, as a player pressing Enter would.
          const sc = api.vc && api.vc.scores;
          if (sc && sc.submitted > seen) {
            submits += sc.submitted - seen;
            seen = sc.submitted;
          }
          if (sc && sc.open && opts.initials !== 'manual') {
            entries++;
            sc.finish();
          }
        }
      },
      secs: n => G.step(Math.round(n * (opts.hz || 60))),
      // Run fn and return the text it drew, as boxes on the game screen: {s, x0, x1, y0, y1}.
      capture(fn) {
        rec = [];
        try {
          fn();
        } finally {
          var r = rec;
          rec = null;
        }
        return r.map(t => {
          const px = +((t.font.match(/(\d+)px/) || [])[1] || 8),
            w = t.s.length * px;
          const x0 = /center/.test(t.align)
            ? t.x - w / 2
            : /right|end/.test(t.align)
              ? t.x - w
              : t.x;
          return { s: t.s, x0, x1: x0 + w, y0: t.y, y1: t.y + px };
        });
      },
      tap(code = 'Space') {
        G.key(code, true);
        G.step(2);
        G.key(code, false);
        G.step(1);
      },
      release() {
        for (const c of [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
          'Space',
          'ShiftLeft',
          'Enter'
        ])
          G.key(c, false);
      },
      plug(index) {
        const p = fakePad(index);
        pads[index] = p;
        G.fire('gamepadconnected', { gamepad: { index } });
        return p;
      },
      unplug(index) {
        pads[index] = undefined;
        G.fire('gamepaddisconnected', { gamepad: { index } });
      },
      press(p, b, n = 2) {
        setBtn(p, b, true);
        G.step(n);
        setBtn(p, b, false);
        G.step(1);
      }
    };
    new Function(...Object.keys(sandbox), code)(...Object.values(sandbox));
    G.api = g.__TEST__.api;
    if (!G.api) throw new Error('index.html has no __TEST__ hook');
    return G;
  }
  return { boot, fakePad, setBtn, BTN, memoryStorage, coreChecks, rough, reseed, SEED };
}

// Everything in a game's state as one text, to compare two runs exactly.
function fingerprint(state) {
  const seen = new Map();
  return JSON.stringify(state, (k, v) => {
    if (typeof v === 'number' && !Number.isFinite(v)) return String(v);
    if (typeof v === 'function') return undefined;
    if (v && typeof v === 'object') {
      if (seen.has(v)) return '#' + seen.get(v);
      seen.set(v, seen.size);
      if (v instanceof Map || v instanceof Set) return [...v];
    }
    return v;
  });
}

// Rough handling: many short games where everything goes wrong at once. Random keys and buttons, controllers pulled out
// mid-press, the window losing focus, screens that stall, and saved data that is damaged or can't be written.
// The game must never throw, never lose track of a number (NaN), never fill up with leftovers, and must still start and
// run afterwards. Each round has its own seed, so a bad one can be replayed: ROUGH_SEED=<n>. ROUGH=<rounds> runs more.
const JUNK = [
  '{broken',
  'null',
  '[]',
  '7',
  '{"muted":"x","volume":"loud","calm":3,"seen":5,"initials":12}',
  '{"volume":-4,"initials":"","seen":null}',
  '{"volume":1e9,"initials":"abcdefgh"}'
];
const JUNK_SCORES = slug => [
  '{broken',
  'null',
  '[]',
  ...['5', '[null]', '[{}]', '[{"n":5,"s":"x"}]', '{"a":1}', '[{"n":"ABC","s":-5}]'].map(
    v => `{"${slug}":${v}}`
  )
];
const ROUGH_KEYS =
  'ArrowLeft ArrowRight ArrowUp ArrowDown Space Enter KeyW KeyA KeyS KeyD KeyE KeyP KeyH KeyM KeyR KeyF Escape Minus Equal ShiftLeft ShiftRight Slash Period Digit1 Digit2 Digit3 Tab Backspace'.split(
    ' '
  );
function roughRound(boot, seed, slug) {
  reseed(seed);
  const R = Math.random,
    pick = a => a[Math.floor(R() * a.length)],
    st = memoryStorage(),
    kind = R();
  if (kind < 0.3) st.setItem('retro-vault-settings', pick(JUNK));
  if (kind < 0.3 || kind > 0.85) st.setItem('retro-vault-scores', pick(JUNK_SCORES(slug)));
  if (kind > 0.3 && kind < 0.4)
    st.setItem = () => {
      throw new Error('QuotaExceededError');
    };
  if (kind > 0.4 && kind < 0.45)
    st.getItem = () => {
      throw new Error('SecurityError');
    };
  let lag = 0;
  const G = boot({
    storage: st,
    hash: R() < 0.3 ? '#vault' : '',
    reduced: R() < 0.3,
    initials: R() < 0.5 ? 'manual' : 'auto',
    frameMs: () => (lag ? lag : 16.7)
  });
  const wild = R() < 0.3, // presses every picture, or like a frantic player
    busy = wild ? 1 : 0.15,
    keys = R() < 0.5 ? ROUGH_KEYS.filter(k => !/KeyP|KeyH|Escape/.test(k)) : ROUGH_KEYS,
    held = new Set();
  let what = 'opening';
  const look = () => {
    const seen = new Set();
    let n = 0;
    const walk = (v, at) => {
      if (typeof v === 'number') {
        if (Number.isNaN(v)) throw new Error('not a number: ' + at);
      } else if (v && typeof v === 'object' && !seen.has(v)) {
        seen.add(v);
        n++;
        if (Array.isArray(v) && v.length > 5000) throw new Error(`${v.length} things in ${at}`);
        if (!ArrayBuffer.isView(v)) for (const k in v) walk(v[k], at + '.' + k);
      }
    };
    walk(G.s, 's');
    return n;
  };
  try {
    for (let i = 0; i < 1500; i++) {
      if (R() < busy) {
        const k = pick(keys);
        what = 'key ' + k;
        if (held.has(k)) held.delete(k);
        else held.add(k);
        G.key(k, held.has(k));
      }
      if (R() < busy) {
        const p = pick([0, 1, 2, 3]);
        if (!G.pads[p]) {
          if (R() < 0.05) G.plug(p);
        } else if (R() < 0.02) {
          what = 'controller pulled out';
          if (R() < 0.5) G.unplug(p);
          else G.pads[p] = R() < 0.5 ? null : undefined; // gone without a word, as some browsers do
        } else if (R() < 0.7) {
          const b = Math.floor(R() * 17);
          setBtn(G.pads[p], b, !G.pads[p].buttons[b].pressed);
        } else G.pads[p].axes = [0, 0, 0, 0].map(() => R() * 2 - 1);
      }
      if (R() < 0.004) G.fire(pick(['blur', 'focus', 'pagehide', 'resize', 'pageshow']));
      lag = R() < 0.01 ? pick([0.1, 3, 90, 700, 60000]) : 0;
      what = 'step ' + i;
      G.step();
      if (i % 100 === 0) look();
    }
    // Everything let go: it still runs, and a fresh press still gets a game going.
    what = 'calming down';
    lag = 0;
    for (const k of held) G.key(k, false);
    for (const i in G.pads) if (G.pads[i]) G.unplug(+i);
    G.step(5);
    const inp = G.api.vc.steps;
    if (G.api.vc.scores.open) G.api.vc.scores.finish();
    if (G.s.paused) G.tap('KeyP');
    if (G.s.paused) throw new Error('P does not end the pause');
    for (let i = 0; i < 90 && G.s.mode !== 'play'; i++) {
      if (G.api.vc.scores.open) G.api.vc.scores.finish();
      G.tap(i % 2 ? 'Enter' : 'Space'); // Enter starts a party game whoever the host is
      G.secs(1);
    }
    if (G.s.mode !== 'play')
      throw new Error(
        'no game can be started any more, mode ' +
          G.s.mode +
          (process.env.ROUGH_SEED ? JSON.stringify(G.s.players) : '')
      );
    G.secs(1);
    if (G.api.vc.steps <= inp) throw new Error('it stands still');
    look();
    if (process.env.ROUGH_SEED) console.log('state at the end', G.s.mode);
    return null;
  } catch (e) {
    return `ROUGH_SEED=${seed} at ${what}: ${e.stack.split('\n').slice(0, 3).join(' ')}`;
  }
}
function rough(boot, check) {
  const keep = rngState,
    one = process.env.ROUGH_SEED,
    n = one ? 1 : +(process.env.ROUGH || 25),
    bad = [];
  const slug = boot().api.vc.slug,
    first = one ? +one : rngState % 1e9;
  for (let i = 0; i < n; i++) {
    const r = roughRound(boot, first + i, slug);
    if (r) bad.push(r);
  }
  reseed(keep);
  check(
    !bad.length,
    `rough handling: ${n} games of random presses, pulled-out controllers, stalls and damaged saves, and it always plays on${bad.length ? `: ${bad.length} FAILED\n  ` + bad.slice(0, 4).join('\n  ') : ''}`
  );
  return bad.length;
}

// Checks shared by every game's suite: the vault core's settings, controllers and preview mode.
// Call from a game's sim.js:  require('../../tools/harness').coreChecks(boot, check, { start })
// where start(G) begins a game from the title screen.
function coreChecks(boot, check, opts = {}) {
  const gameOvers = submits,
    boxes = entries; // from the game's own tests, before these checks add their own
  const start =
    opts.start ||
    (G => {
      G.tap();
      G.secs(0.5);
    });
  // Sound setting: muting in one game is remembered, and shared through the vault-wide settings record.
  const shared = memoryStorage();
  const G1 = boot({ storage: shared });
  G1.key('KeyM', true);
  G1.step();
  G1.key('KeyM', false);
  G1.step();
  const rec = JSON.parse(shared.getItem('retro-vault-settings') || '{}');
  const G2 = boot({ storage: shared });
  check(
    G1.api.vc.muted && rec.muted === true && G2.api.vc.muted,
    'vault core: M mutes, the setting is saved in retro-vault-settings, and the next game starts muted'
  );
  const G3 = boot({ storage: shared });
  const p = G3.plug(0);
  G3.step();
  G3.press(p, 8);
  check(
    !G3.api.vc.muted && JSON.parse(shared.getItem('retro-vault-settings')).muted === false,
    'vault core: Select on a controller unmutes and saves it'
  );
  // Controllers are read separately, by index.
  const G4 = boot();
  G4.api.vc.card.intro = false; // the controls card uses d-pad left/right for the volume
  G4.plug(0);
  const p1 = G4.plug(1);
  G4.step();
  setBtn(p1, 15, true);
  G4.step();
  check(
    Object.keys(G4.api.vc.pads).length === 2 &&
      G4.api.vc.pads[1].r &&
      !G4.api.vc.pads[0].r &&
      G4.api.vc.padMsgTxt === 'CONTROLLER 2 READY',
    'vault core: two controllers are read separately (only controller 2 holds right)'
  );
  // Volume and reduced motion: set on the controls card with keys or a controller, saved for the lobby and every game.
  const vs = memoryStorage(),
    V1 = boot({ storage: vs }),
    vv = V1.api.vc,
    saved0 = () => JSON.parse(vs.getItem('retro-vault-settings') || '{}');
  V1.step();
  const m0 = V1.s.mode;
  V1.tap('Minus');
  V1.tap('Minus');
  V1.tap('KeyR');
  check(
    vv.volume === 0.8 &&
      saved0().volume === 0.8 &&
      vv.calm &&
      saved0().calm === true &&
      vv.card.shown &&
      /value="80"/.test(vv.card.html) &&
      /MOTION REDUCED/.test(vv.card.html) &&
      V1.s.mode === m0,
    `volume and motion: on the controls card - turns the volume down and R reduces motion; both are saved, the card stays and the game never sees the keys (volume ${vv.volume}, calm ${vv.calm})`
  );
  for (let i = 0; i < 9; i++) V1.tap('Minus');
  const zero = vv.muted && vv.level() === 0;
  V1.tap('Equal');
  check(
    zero && !vv.muted && vv.level() === 0.1,
    `volume: turned down to 0 it is muted, and turning it up unmutes (now ${vv.level()})`
  );
  const vp = V1.plug(0);
  V1.step();
  V1.press(vp, 15);
  V1.press(vp, 15);
  V1.press(vp, 14);
  V1.press(vp, 3);
  check(
    vv.level() === 0.2 && !vv.calm && vv.card.shown && V1.s.mode === m0,
    `volume and motion: a controller sets them on the card too, d-pad left/right and Y (volume ${vv.level()}, calm ${vv.calm})`
  );
  const V2 = boot({ storage: vs, reduced: true }),
    V3 = boot({ reduced: true });
  check(
    V2.api.vc.volume === 0.2 && !V2.api.vc.calm && V3.api.vc.calm && !boot().api.vc.calm,
    "motion: follows the device's own reduce-motion switch until the player chooses, then keeps the player's choice"
  );
  // Reduced motion: no screen shake, and no text that blinks on and off (on the title or in the demo).
  const moved = calm => {
    const B = boot({ reduced: calm });
    let n = 0;
    B.api.vc.shake({ translate: (x, y) => (n += Math.abs(x) + Math.abs(y)) }, 5);
    return n;
  };
  const blinkers = (hash, calm, secs) => {
    const B = boot({ hash, reduced: calm }),
      last = {},
      back = {};
    for (let i = 0; i < secs * 60; i++)
      for (const s of new Set(B.capture(() => B.step()).map(t => t.s))) {
        if (/[A-Z]/.test(s) && last[s] < i - 1 && i - last[s] < 45) back[s] = (back[s] || 0) + 1;
        last[s] = i;
      }
    return Object.keys(back).filter(s => back[s] >= 3);
  };
  const full = [...blinkers('', false, 8), ...blinkers('#preview', false, 40)],
    still = [...blinkers('', true, 8), ...blinkers('#preview', true, 40)];
  check(
    moved(false) > 0 && moved(true) === 0 && full.length > 0 && still.length === 0,
    `reduced motion: the screen never shakes and blinking text is steady (blinks normally: ${full.slice(0, 3).join(', ')}; reduced: ${still.join(', ') || 'none'})`
  );
  // Rumble never gets stuck: a buzz asked for every frame plays one at a time, each ends with an explicit stop,
  // and leaving the page stops it (some real controllers kept buzzing without this).
  const R = boot();
  const rp = R.plug(0),
    fx = [];
  rp.vibrationActuator = {
    playEffect: (t, e) => (fx.push(['play', e.duration, e.strongMagnitude]), Promise.resolve()),
    reset: () => (fx.push(['stop']), Promise.resolve())
  };
  R.step();
  for (let i = 0; i < 60; i++) {
    R.api.vc.rumble('p0', 80, 0.3);
    R.step();
  }
  const plays = fx.filter(e => e[0] === 'play').length,
    midStop = fx.some(e => e[0] === 'stop');
  R.step(10);
  check(
    plays >= 8 &&
      plays <= 15 &&
      !midStop &&
      fx[fx.length - 1][0] === 'stop' &&
      !R.api.vc.buzzing().length,
    `rumble: asked for every frame for a second, it plays ${plays} buzzes one after another, then sends a stop`
  );
  fx.length = 0;
  R.api.vc.rumble('p0', 80, 0.3);
  R.api.vc.rumble('p0', 80, 0.2);
  R.api.vc.rumble('p0', 300, 0.9);
  R.fire('pagehide');
  check(
    fx.map(e => e[0]).join() === 'play,play,stop' && fx[1][2] === 0.9 && !R.api.vc.buzzing().length,
    `rumble: a weaker buzz waits, a stronger one takes over, and leaving the page stops it (${fx.map(e => e[0]).join(', ')})`
  );
  // Preview mode: plays itself without input, silent, saves nothing.
  const store = memoryStorage();
  const P = boot({ hash: '#preview', storage: store });
  P.plug(0);
  P.secs(opts.previewSecs || 12);
  check(
    P.api.vc.preview && P.s.mode === 'play' && Object.keys(P.api.vc.pads).length === 0,
    `vault core: preview mode starts playing by itself and ignores controllers (mode ${P.s.mode})`
  );
  check(
    store._map.size === 0 && !P.api.vc.card.shown,
    'vault core: preview mode saves nothing (no high score, no settings) and shows no controls card'
  );
  // Over 5 minutes the demo keeps itself busy: mostly in play, and it starts new games after game over.
  let inPlay = 0,
    starts = 0,
    was = P.s.mode,
    best = 0;
  for (let i = 0; i < 60 * 300; i++) {
    P.step();
    const m = P.s.mode;
    if (m === 'play') inPlay++;
    if (m === 'play' && was !== 'play') starts++;
    was = m;
    if (opts.previewScore) best = Math.max(best, opts.previewScore(P));
  }
  const busy = inPlay / (60 * 300);
  check(
    busy > 0.7 && (starts >= 1 || busy > 0.99),
    `vault core: the preview demo keeps playing (${Math.round(busy * 100)}% of 5 minutes in play, ${starts} restarts)`
  );
  if (opts.previewScore)
    check(best > 0, `vault core: the preview demo scores points (best ${best})`);
  // How-to-play card: the controls for what you're using, the first time a game opens, when paused and on H.
  const rows = G1.api.vc.controls || [];
  check(
    rows.length >= 1 &&
      rows.every(r => Array.isArray(r) && r.length === 4 && r.every(x => typeof x === 'string')) &&
      rows.some(r => r[1]) &&
      rows.some(r => r[2]) &&
      rows.some(r => r[3]),
    `controls card: the game lists its controls for keyboard, controller and touch (${rows.length} rows)`
  );
  const cs = memoryStorage(),
    C1 = boot({ storage: cs });
  C1.step();
  const keyRows = rows.filter(r => r[1]),
    capsIn = (html, col) =>
      rows
        .filter(r => r[col])
        .every(
          r =>
            html.includes('<b>' + r[0] + '</b>') &&
            r[col].split('|').every(t => '◀▶▲▼'.includes(t) || html.includes('>' + t + '<'))
        );
  check(
    C1.api.vc.card.shown &&
      /HOW TO PLAY/.test(C1.api.vc.card.html) &&
      capsIn(C1.api.vc.card.html, 1) &&
      /PRESS ANY KEY/.test(C1.api.vc.card.html),
    'controls card: shows by itself on the title the first time a game opens, with every keyboard control'
  );
  start(C1);
  check(
    !C1.api.vc.card.shown && C1.s.mode !== 'title',
    `controls card: the first key both closes it and starts the game (mode ${C1.s.mode})`
  );
  const C2 = boot({ storage: cs });
  C2.step();
  check(
    !C2.api.vc.card.shown,
    'controls card: only the first time; the next visit opens straight to the title'
  );
  start(C2);
  C2.secs(1);
  for (let i = 0; i < 20 && C2.s.mode !== 'play'; i++) C2.secs(1); // two-player games: wait for the match to start
  C2.tap('KeyP');
  const pausedCard =
    C2.api.vc.card.shown &&
    /PAUSED/.test(C2.api.vc.card.html) &&
    /P TO PLAY ON/.test(C2.api.vc.card.html);
  C2.tap('KeyP');
  check(
    pausedCard && !C2.api.vc.card.shown && !C2.s.paused,
    'controls card: pausing shows it (P TO PLAY ON), resuming hides it'
  );
  C2.tap('KeyH');
  const hOpen = C2.api.vc.card.shown && C2.s.paused;
  C2.tap('KeyH');
  check(
    hOpen && !C2.api.vc.card.shown && !C2.s.paused,
    'controls card: H pauses and shows it during play, H again plays on'
  );
  const cp = C2.plug(0);
  C2.step();
  C2.press(cp, 9);
  const padCard = C2.api.vc.card.html;
  C2.press(cp, 9);
  check(
    C2.api.vc.input === 'pad' &&
      /START TO PLAY ON/.test(padCard) &&
      capsIn(padCard, 2) &&
      !C2.api.vc.card.shown,
    'controls card: with a controller, Start pauses and the card switches to controller buttons'
  );
  // Score display: with a huge score and high score (7 digits), both stay on screen and never overlap other text.
  const SC = 8765430,
    HI = 9876540,
    slug = G1.api.vc.slug,
    hs = memoryStorage();
  hs.setItem('retro-vault-scores', JSON.stringify({ [slug]: [{ n: 'ABC', s: HI }] }));
  hs.setItem('retro-vault-settings', JSON.stringify({ seen: { [slug]: 1 } }));
  const D = boot({ storage: hs }),
    clash = [],
    shown = {};
  const look = (when, want) => {
    const t = D.capture(() => D.step()),
      W = D.api.vc.W;
    for (const [name, v] of want) {
      const mine = t.filter(x => x.s.replace(/\D/g, '').includes(String(v).slice(0, 5)));
      if (mine.length) shown[when + ' ' + name] = true;
      else clash.push(`${when}: no ${name} shown`);
      for (const a of mine) {
        if (a.x0 < -0.5 || a.x1 > W + 0.5)
          clash.push(
            `${when}: "${a.s}" runs off the screen (${Math.round(a.x0)} to ${Math.round(a.x1)})`
          );
        for (const b of t)
          if (
            b.s !== a.s &&
            a.x0 < b.x1 - 0.5 &&
            b.x0 < a.x1 - 0.5 &&
            a.y0 < b.y1 - 0.5 &&
            b.y0 < a.y1 - 0.5
          )
            clash.push(`${when}: "${a.s}" overlaps "${b.s}"`);
      }
    }
  };
  D.step();
  look('title', [['high score', HI]]);
  start(D);
  D.secs(1);
  for (let i = 0; i < 20 && D.s.mode !== 'play'; i++) D.secs(1);
  D.api.set('score', SC);
  look('play', [['score', SC]]);
  check(
    clash.length === 0,
    `score display: a 7-digit score and high score stay on screen and clear of other text${clash.length ? ': ' + [...new Set(clash)].slice(0, 4).join('; ') : ''}`
  );
  // High scores: a top-5 table with 3-letter initials, shared with the lobby through retro-vault-scores.
  const tb = memoryStorage();
  tb.setItem('retro-vault-settings', JSON.stringify({ seen: { [slug]: 1 } }));
  const T = boot({ storage: tb, initials: 'manual' }),
    sc = T.api.vc.scores,
    table = () => JSON.parse(tb.getItem('retro-vault-scores') || '{}')[slug] || [];
  T.step();
  check(
    sc.best() === 0 && sc.list().length === 0 && sc.qualifies(1) && !sc.qualifies(0),
    'high scores: a new table is empty, the high score starts at 0, and any score above 0 makes it'
  );
  const modeBefore = T.s.mode;
  sc.submit(4200);
  T.secs(0.5);
  const early = sc.open;
  T.secs(1.5);
  const t0 = T.s.mode;
  check(
    !early && sc.open && sc.entry.step === 'name' && sc.entry.name === 'AAA',
    `high scores: a top-5 score opens the initials box after a moment, starting at AAA (${JSON.stringify(sc.entry)})`
  );
  T.tap('Space');
  T.tap('KeyK');
  T.tap('ArrowUp');
  T.tap('ArrowDown');
  T.tap('ArrowDown');
  check(
    sc.open &&
      sc.entry.name === 'AKZ' &&
      sc.entry.slot === 2 &&
      T.s.mode === t0 &&
      T.s.mode === modeBefore,
    `high scores: keys enter the initials (Space next, a letter key types, up/down change it) and the game never sees them (${JSON.stringify(sc.entry)}, mode ${T.s.mode})`
  );
  T.tap('Enter');
  const saved = table();
  check(
    sc.entry &&
      sc.entry.step === 'table' &&
      sc.entry.rank === 0 &&
      saved.length === 1 &&
      saved[0].n === 'AKZ' &&
      saved[0].s === 4200 &&
      JSON.parse(tb.getItem('retro-vault-settings')).initials === 'AKZ',
    `high scores: Enter saves the initials in retro-vault-scores, remembers them, and shows the table (${JSON.stringify(saved)})`
  );
  T.secs(1);
  T.tap('Space');
  check(
    !sc.open && !sc.entry && sc.best() === 4200 && T.s.mode === modeBefore,
    'high scores: a key press closes the table, the game carries on where it was, and its high score is the new best'
  );
  const tp = T.plug(0);
  T.step();
  sc.submit(3000);
  T.secs(2);
  T.press(tp, 12); // up: A -> B on the first letter (the last initials, AKZ, are filled in)
  T.press(tp, 0);
  T.press(tp, 0);
  T.press(tp, 0);
  const s2 = table();
  check(
    s2.length === 2 && s2[1].n === 'BKZ' && s2[1].s === 3000 && sc.entry && sc.entry.rank === 1,
    `high scores: a controller enters them too (up changes the letter, A moves on and saves) (${JSON.stringify(s2)})`
  );
  T.secs(1);
  T.press(tp, 0);
  for (const v of [5000, 2000, 1000, 3000]) sc.add('ZZZ', v);
  const s3 = table();
  check(
    s3.length === 5 &&
      s3.map(e => e.s).join() === '5000,4200,3000,3000,2000' &&
      s3[3].n === 'ZZZ' &&
      !sc.qualifies(2000) &&
      sc.qualifies(2001) &&
      !sc.submit(1500) &&
      !sc.open,
    `high scores: only the top 5 are kept, a tie goes below the older score, and a score that misses opens nothing (${s3.map(e => e.n + ' ' + e.s).join(', ')})`
  );
  check(
    gameOvers > 0,
    `high scores: game overs in this game's own tests hand the score to the table (${gameOvers} game overs, ${boxes} made the top 5 and opened the initials box)`
  );
  // Repeatable runs: the same seed gives the same game, frame for frame.
  const replay = n => {
    const keep = rngState;
    reseed(n);
    const R = boot({ hash: '#preview' });
    R.secs(40);
    const r = JSON.stringify([R.s.mode, R.s.score, R.s.stage]);
    reseed(keep);
    return r;
  };
  const r1 = replay(1234),
    r2 = replay(1234),
    r3 = replay(98765);
  check(
    r1 === r2,
    `repeatable: the same seed plays the same 40-second demo twice (${r1})${r1 === r3 ? ' [a different seed happened to match too]' : ''}`
  );
  // The same game on every screen: one seed plays the same demo, to the last number, however often the screen draws.
  const at = hz => {
    const keep = rngState;
    reseed(4321);
    const R = boot({ hash: '#preview', hz });
    while (R.api.vc.steps < 60 * 40 + 1) R.step();
    const r = fingerprint(R.s);
    reseed(keep);
    return r;
  };
  const rates = [15, 30, 60, 75, 120, 144, 240],
    base = at(60),
    off = rates.filter(hz => at(hz) !== base);
  check(
    off.length === 0,
    `screen speed: the same 40-second demo at ${rates.join(', ')} pictures a second${off.length ? ' DIFFERS at ' + off.join(', ') : ''}`
  );
  // Uneven pictures (a busy computer) keep the pace too, and a long stall doesn't make the game leap ahead.
  let ms = 0,
    stall = 0;
  const U = boot({
    hash: '#preview',
    frameMs: () => {
      const d = stall || 6 + ((ms * 7919) % 34);
      ms += d;
      return d;
    }
  });
  U.step();
  const s0 = U.api.vc.steps,
    ms0 = ms;
  U.step(1500);
  const pace = (U.api.vc.steps - s0) / (((ms - ms0) / 1000) * 60),
    s1 = U.api.vc.steps;
  stall = 5000;
  U.step();
  const leap = U.api.vc.steps - s1;
  check(
    Math.abs(pace - 1) < 0.02 && leap <= 4,
    `screen speed: uneven pictures (6 to 40 ms) keep the pace (${(pace * 100).toFixed(1)}%), and after a 5-second stall the game moves on only ${leap} steps`
  );
  // A mistake in a game's code: one bad moment is skipped; if it goes on, a box offers to start again.
  const hush = console.error;
  console.error = () => {};
  const broke = { connected: true, index: 0, buttons: [], mapping: 'standard' };
  Object.defineProperty(broke, 'axes', {
    get() {
      throw new Error('test: a step broke');
    }
  });
  const E = boot({ crash: true, storage: hs });
  start(E);
  E.pads[0] = broke;
  E.step(5);
  E.pads[0] = undefined;
  E.breakDraw = true;
  E.step(5);
  E.breakDraw = false;
  const caught = E.api.vc.errors.length;
  E.secs(1);
  const c0 = E.api.vc.steps;
  E.secs(5);
  check(
    caught >= 10 && // a few more if a step also paints (Wakeline's trails)
      E.api.vc.errors.length === caught &&
      !E.api.vc.broken &&
      E.api.vc.steps - c0 === 300,
    `crash: a few broken steps and pictures are skipped and the game plays on (${caught} errors caught)`
  );
  E.breakDraw = true;
  E.secs(1);
  const stuck = E.api.vc.broken;
  E.tap();
  const early1 = E.reloads;
  E.secs(1);
  E.tap();
  const byKey = E.reloads;
  const ep = E.plug(0);
  E.step();
  E.press(ep, 0);
  console.error = hush;
  check(
    stuck && early1 === 0 && byKey === 1 && E.reloads >= 2,
    'crash: when it keeps failing the game stops with a box, and a key or a controller button starts it again (not in the first moment, so a held FIRE does not skip it)'
  );
  // A controller that vanishes (flat battery, pulled cable): play waits; one nobody has touched doesn't matter.
  const L = boot({ storage: hs }),
    lp = L.plug(0);
  L.plug(1);
  L.step(5);
  for (let i = 0; i < 40 && L.s.mode !== 'play'; i++) {
    L.press(lp, 0);
    L.secs(0.7);
  }
  L.unplug(1);
  L.step(3);
  const idle = L.s.paused;
  L.unplug(0);
  L.step(3);
  check(
    L.s.mode === 'play' && !idle && L.s.paused,
    'controllers: the game pauses when the controller being played with vanishes, and not for one nobody has touched'
  );
  const J = boot({ storage: hs }),
    jp = J.plug(0);
  J.step(5);
  J.press(jp, 0);
  if (J.s.mode === 'join') {
    J.secs(1);
    J.unplug(0);
    J.step(3);
    const gone = !J.s.players.some(p => p.src === 'p0');
    for (let i = 0; i < 3 && J.s.mode !== 'play'; i++) {
      J.tap('Space');
      J.secs(1);
    }
    check(
      gone && J.s.mode === 'play',
      'controllers: a host whose controller vanishes on the join screen gives up the seat, and the next player can start'
    );
  }
  rough(boot, check);
  // Vault link: opened from the lobby (#vault), the game knows it.
  const V = boot({ hash: '#vault' });
  check(
    V.api.vc.fromVault && !boot().api.vc.fromVault,
    'vault core: #vault turns on the vault button and the way back'
  );
}

module.exports = { forGame, fakePad, setBtn, BTN, memoryStorage, coreChecks, reseed, SEED };
