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
let rngState = 0;
function reseed(n) {
  rngState = n >>> 0;
}
Math.random = () => {
  // mulberry32
  rngState = (rngState + 0x6d2b79f5) >>> 0;
  let t = rngState;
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
      get: (t, k) => (k in t ? t[k] : () => {}),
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
        href: 'file:///game/index.html' + (opts.hash || '')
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
    new Function(...Object.keys(sandbox), code)(...Object.values(sandbox));
    const api = g.__TEST__.api;
    if (!api) throw new Error('index.html has no __TEST__ hook');
    const G = {
      api,
      pads,
      storage,
      els,
      get s() {
        return api.s;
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
          now += 16.7;
          frames.shift()(first ? ((first = false), now - 60) : now);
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
      secs: n => G.step(Math.round(n * 60)),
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
    return G;
  }
  return { boot, fakePad, setBtn, BTN, memoryStorage, coreChecks, reseed, SEED };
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
  // Vault link: opened from the lobby (#vault), the game knows it.
  const V = boot({ hash: '#vault' });
  check(
    V.api.vc.fromVault && !boot().api.vc.fromVault,
    'vault core: #vault turns on the vault button and the way back'
  );
}

module.exports = { forGame, fakePad, setBtn, BTN, memoryStorage, coreChecks, reseed, SEED };
