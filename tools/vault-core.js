/* ==== VAULT CORE v1 ==== shared by every Retro Vault game. Do not edit this copy inside a game: edit
   tools/vault-core.js and run  python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py . --core
   to copy it into every game. The game configures it once:  const VC=vaultCore({...})  (see the skill's SKILL.md). */
function vaultCore(cfg) {
  const has = n =>
    typeof globalThis[n] !== 'undefined' ||
    (typeof window !== 'undefined' && window && typeof window[n] !== 'undefined');
  const doc = typeof document !== 'undefined' ? document : null,
    loc = typeof location !== 'undefined' ? location : { hash: '', protocol: 'file:' };
  let AC = null,
    master = null,
    NB = null; // audio (see sound below)
  const $ = id => (doc && doc.getElementById ? doc.getElementById(id) : null),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const VC = {
    slug: cfg.slug,
    version: cfg.version || '',
    W: cfg.W,
    H: cfg.H,
    S: 3,
    fromVault: loc.hash === '#vault',
    preview: loc.hash === '#preview',
    touch: typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches,
    muted: false,
    volume: 1,
    calm: false,
    pad: null,
    pads: {},
    padMsg: 0,
    padMsgTxt: ''
  };

  /* ---- shared settings: one record for the lobby and every game (localStorage 'retro-vault-settings') ---- */
  const SKEY = 'retro-vault-settings';
  VC.settings = () => {
    let o = null;
    try {
      o = JSON.parse(localStorage.getItem(SKEY) || 'null');
    } catch (e) {}
    return o && typeof o === 'object' ? o : {};
  };
  VC.saveSettings = p => {
    const o = Object.assign(VC.settings(), p);
    if (!VC.preview)
      try {
        localStorage.setItem(SKEY, JSON.stringify(o));
      } catch (e) {}
    apply(o);
    return o;
  };
  const sndBtn = $('snd'),
    lessMotion =
      typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion:reduce)') : null;
  function apply(o) {
    // 'calm' (reduced motion): the player's own choice, or until they make one, what the device asks for
    VC.calm = typeof o.calm === 'boolean' ? o.calm : !!(lessMotion && lessMotion.matches);
    if (doc && doc.documentElement && doc.documentElement.classList)
      doc.documentElement.classList[VC.calm ? 'add' : 'remove']('vc-calm');
    VC.muted = !!o.muted;
    VC.volume = o.volume == null ? 1 : clamp(+o.volume || 0, 0, 1);
    if (master) master.gain.value = 0.5 * VC.volume;
    if (sndBtn) sndBtn.textContent = VC.muted ? 'SOUND OFF' : 'SOUND ON';
  }
  apply(VC.settings());
  if (typeof addEventListener === 'function')
    addEventListener('storage', e => {
      if (!e || e.key === SKEY) apply(VC.settings());
    }); // another tab or the lobby changed it
  if (lessMotion && lessMotion.addEventListener)
    lessMotion.addEventListener('change', () => apply(VC.settings()));

  /* ---- reduced motion (VC.calm): no screen shake, no flashing. Every game draws its blinks and shakes through these ---- */
  // On for the first half of each 2 counts of t, off for the second half; always on when calm. So VC.blink(clock * 2)
  // blinks once a second and is steady when calm. Use !VC.blink(t) for a flash that should not show at all when calm.
  VC.blink = t => VC.calm || (t | 0) % 2 === 0;
  // Moves the drawing by up to px in each direction (call it inside ctx.save()/restore(), or before the frame's own
  // setTransform). step rounds the move, for example to whole pixels. Does nothing when calm.
  VC.shake = (ctx, px, step = 0) => {
    if (VC.calm || !(px > 0)) return;
    const j = () => {
      const v = (Math.random() * 2 - 1) * px;
      return step ? Math.round(v / step) * step : v;
    };
    ctx.translate(j(), j());
  };
  VC.toggleCalm = () => {
    VC.saveSettings({ calm: !VC.calm });
  };

  /* ---- sound: synthesized with Web Audio; silent in preview mode and when muted ---- */
  VC.initAudio = () => {
    if (VC.preview) return;
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        master = AC.createGain();
        master.gain.value = 0.5 * VC.volume;
        master.connect(AC.destination);
      } catch (e) {
        AC = null;
      }
    }
    if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
  };
  VC.tone = (f1, f2, d, type = 'square', v = 0.1, dl = 0) => {
    if (!AC || VC.muted || VC.preview) return;
    const t = AC.currentTime + dl,
      o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + d + 0.05);
  };
  VC.noise = (d, v = 0.2, f = 1500) => {
    if (!AC || VC.muted || VC.preview) return;
    if (!NB) {
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      const a = NB.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    const t = AC.currentTime,
      s = AC.createBufferSource(),
      fl = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = NB;
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(f, t);
    fl.frequency.exponentialRampToValueAtTime(80, t + d);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl);
    fl.connect(g);
    g.connect(master);
    s.start(t);
    s.stop(t + d + 0.05);
  };
  VC.melody = (ns, step, type = 'square', v = 0.06) => {
    ns.forEach((n, i) => {
      if (n) VC.tone(n, n * 0.995, step * 0.9, type, v, i * step);
    });
  };
  VC.toggleMute = () => {
    VC.saveSettings({ muted: !VC.muted });
  };
  // The volume as the player sees it, 0 to 1 in steps of 0.1. 0 is the same as muted; turning it up unmutes.
  VC.level = () => (VC.muted ? 0 : VC.volume);
  VC.setVolume = v => {
    v = Math.round(clamp(+v || 0, 0, 1) * 10) / 10;
    VC.saveSettings(v > 0 ? { volume: v, muted: false } : { muted: true });
    VC.initAudio();
    VC.tone(880, 880, 0.06, 'square', 0.08); // hear the new level
  };
  if (sndBtn && sndBtn.addEventListener)
    sndBtn.addEventListener('click', () => {
      VC.initAudio();
      VC.toggleMute();
    });

  /* ---- screen: as large as the window allows, sharp pixels (render scale S, 2-6) ---- */
  const scrBox = $('screen');
  VC.fit = () => {
    if (!scrBox || !scrBox.clientWidth || !cfg.canvas) return;
    const m = VC.preview ? 0 : 12;
    const k = Math.max(
      0.5,
      Math.min((scrBox.clientWidth - m) / cfg.W, (scrBox.clientHeight - m) / cfg.H)
    );
    cfg.canvas.style.width = Math.floor(cfg.W * k) + 'px';
    cfg.canvas.style.height = Math.floor(cfg.H * k) + 'px';
    if (VC.fitCard) VC.fitCard(cfg.W * k, cfg.H * k);
    const s = Math.max(
      2,
      Math.min(6, Math.ceil(k * ((typeof window !== 'undefined' && window.devicePixelRatio) || 1)))
    );
    if (s !== VC.S) {
      VC.S = s;
      if (cfg.setScale) cfg.setScale(s);
    }
  };
  if (has('ResizeObserver') && scrBox) {
    const ro = new ResizeObserver(VC.fit);
    ro.observe(scrBox);
  }

  /* ---- the Retro Vault: VAULT button and Esc/B back to the lobby (only when opened from it, #vault) ---- */
  const VAULT = '../../index.html',
    homeBtn = $('home'); // games live in <vault>/games/<slug>/
  if (homeBtn && VC.fromVault) {
    homeBtn.hidden = false;
    homeBtn.href = VAULT + '#' + cfg.slug;
  }
  VC.goVault = () => {
    if (!VC.fromVault) return false;
    if (VC.stopRumble) VC.stopRumble();
    try {
      location.href = VAULT + '#' + cfg.slug;
    } catch (e) {}
    return true;
  };

  /* ---- full screen (hidden where the host refuses it, e.g. the claude.ai viewer) ---- */
  const fsBtn = $('fs');
  VC.canFS = !!(
    doc &&
    doc.fullscreenEnabled &&
    doc.documentElement &&
    doc.documentElement.requestFullscreen
  );
  VC.toggleFS = () => {
    if (!VC.canFS) return;
    try {
      if (doc.fullscreenElement) doc.exitFullscreen();
      else
        doc.documentElement.requestFullscreen().catch(() => {
          if (fsBtn) fsBtn.hidden = true;
        });
    } catch (e) {
      if (fsBtn) fsBtn.hidden = true;
    }
  };
  if (fsBtn) {
    if (VC.canFS && fsBtn.addEventListener) fsBtn.addEventListener('click', VC.toggleFS);
    else fsBtn.hidden = true;
  }

  /* ---- preview mode (#preview): the lobby's live monitor. Plays itself, silent, no input, no page chrome ---- */
  if (VC.preview && doc && doc.documentElement && doc.createElement) {
    doc.documentElement.classList.add('vc-preview');
    const st = doc.createElement('style');
    st.textContent =
      '.vc-preview .marq,.vc-preview .pad,.vc-preview .fire,.vc-preview .btns,.vc-preview .scan{display:none!important}.vc-preview body{background:#000!important}.vc-preview .stage{padding:0!important;gap:0!important;grid-template-columns:1fr!important;grid-template-rows:1fr!important;grid-template-areas:"scr"!important}.vc-preview .bezel{padding:0!important;background:#000!important;box-shadow:none!important;border-radius:0!important}.vc-preview canvas{border-radius:0!important;cursor:default!important}';
    (doc.head || doc.documentElement).appendChild(st);
  }

  /* ---- controllers: every one read separately (standard layout), mapped to the game's actions ---- */
  /* cfg.buttons maps action names to button numbers, e.g. {fire:[0,2,3,5,7],back:[1],start:[9]}.
    0-3 face buttons (A B X Y), 4-7 shoulders and triggers, 8 Select (always mutes), 9 Start, 12-15 d-pad. */
  const BTN = Object.assign({ start: [9] }, cfg.buttons || { fire: [0, 2, 3, 5, 7], back: [1] }),
    prev = {},
    inUse = {}, // controllers somebody has pressed something on
    DZ = 0.35;
  if (typeof addEventListener === 'function') {
    addEventListener('gamepadconnected', e => {
      if (VC.preview) return;
      VC.input = 'pad';
      VC.padMsg = 2.5;
      VC.padMsgTxt = 'CONTROLLER ' + (e && e.gamepad ? e.gamepad.index + 1 + ' ' : '') + 'READY';
    });
    addEventListener('gamepaddisconnected', e => {
      if (VC.preview) return;
      if (VC.input === 'pad') VC.input = VC.touch ? 'touch' : 'keys';
      VC.padMsg = 2.5;
      VC.padMsgTxt = 'CONTROLLER ' + (e && e.gamepad ? e.gamepad.index + 1 + ' ' : '') + 'OFF';
    });
  }
  // Call once per frame. Fills VC.pads[index] = {id, src:'p'+index, x, y (analog, -1..1), l, r, u, d (digital), held{action}, hit{action}}.
  VC.poll = () => {
    let list = [];
    if (!VC.preview)
      try {
        list =
          typeof navigator !== 'undefined' && navigator.getGamepads
            ? Array.from(navigator.getGamepads())
            : [];
      } catch (e) {}
    const seen = {};
    VC.pad = null;
    list.forEach((g, i) => {
      if (!g || !g.connected) return;
      const id = g.index != null ? g.index : i;
      seen[id] = 1;
      if (!VC.pad || (g.mapping === 'standard' && VC.pad.mapping !== 'standard')) VC.pad = g;
      // while the controls card is up, d-pad left/right and Y set the volume and motion, and the game doesn't see them
      const cardUp = VC.card.shown && !VC.scores.open,
        raw = n => {
          const x = g.buttons[n];
          return !!x && (x.pressed || x.value > 0.5);
        },
        b = n => !(cardUp && (n === 3 || n === 14 || n === 15)) && raw(n);
      const ax = g.axes[0] || 0,
        ay = g.axes[1] || 0,
        mg = Math.hypot(ax, ay);
      let x = 0,
        y = 0;
      if (mg >= DZ) {
        const k = Math.min(1, (mg - DZ) / 0.55) / mg;
        x = ax * k;
        y = ay * k;
      }
      const dx = (b(15) ? 1 : 0) - (b(14) ? 1 : 0),
        dy = (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
      if (dx || dy) {
        x = dx;
        y = dy;
      }
      const pv = prev[id] || {},
        held = {},
        hit = {};
      for (const a in BTN) {
        held[a] = BTN[a].some(b);
        hit[a] = held[a] && !pv[a];
      }
      const sel = b(8);
      if (sel && !pv.__sel) VC.toggleMute();
      held.__sel = sel;
      held.__y = raw(3);
      held.__l = raw(14);
      held.__r = raw(15);
      if (cardUp) {
        const y = held.__y && !pv.__y,
          v = (held.__r && !pv.__r ? 1 : 0) - (held.__l && !pv.__l ? 1 : 0);
        if (y) VC.toggleCalm();
        if (v) VC.setVolume(VC.level() + v / 10);
        if (y || v) VC.input = 'pad';
      }
      if (Object.keys(hit).some(a => hit[a]) || (sel && !pv.__sel)) {
        VC.initAudio();
        VC.input = 'pad';
        VC.card.intro = false;
      } // any press closes the first-time card
      else if (mg >= DZ || dx || dy) VC.input = 'pad';
      if (mg >= DZ || dx || dy || Object.values(held).some(Boolean)) inUse[id] = true;
      prev[id] = held;
      VC.pads[id] = {
        id,
        src: 'p' + id,
        gp: g,
        x,
        y,
        l: b(14) || ax < -0.4,
        r: b(15) || ax > 0.4,
        u: b(12) || ay < -0.4,
        d: b(13) || ay > 0.4,
        held,
        hit
      };
    });
    for (const id in VC.pads)
      if (!seen[id]) {
        delete VC.pads[id];
        delete prev[id];
        // the controller being played with has gone (flat battery, pulled cable): wait for the player
        if (inUse[id] && cfg.pause) cfg.pause(true);
        delete inUse[id];
      }
    const t = tnow();
    for (const id in buzz)
      if (!VC.pads[id]) delete buzz[id];
      else if (t >= buzz[id].end + 40) quiet(id);
    if (VC.scores.open) hsPads();
  };
  // Every controller combined into one (1-player games): sticks summed, buttons OR-ed.
  VC.anyPad = () => {
    const r = { x: 0, y: 0, l: false, r: false, u: false, d: false, held: {}, hit: {} };
    for (const id in VC.pads) {
      const p = VC.pads[id];
      r.x += p.x;
      r.y += p.y;
      for (const k of 'lrud') r[k] = r[k] || p[k];
      for (const a in p.held) {
        r.held[a] = r.held[a] || p.held[a];
        r.hit[a] = r.hit[a] || p.hit[a];
      }
    }
    r.x = clamp(r.x, -1, 1);
    r.y = clamp(r.y, -1, 1);
    return r;
  };
  // Rumble one controller ('p0'..'p3') or, with no source, every controller. Some controllers can be left buzzing
  // when effects restart many times a second or a page closes mid-buzz, so: a buzz no stronger than the one already
  // running is skipped (a game asking every frame gets one buzz at a time), each buzz ends with an explicit stop
  // (VC.poll sends it), and leaving or hiding the page stops every controller (VC.stopRumble).
  const tnow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
    buzz = {}; // controller index -> {s: strength, end: time}
  const motor = id => {
    try {
      const v = VC.pads[id] && VC.pads[id].gp.vibrationActuator;
      return v && v.playEffect ? v : null;
    } catch (e) {
      return null;
    }
  };
  const quiet = id => {
    delete buzz[id];
    const v = motor(id);
    if (!v) return;
    try {
      if (typeof v.reset === 'function') v.reset().catch(() => {});
      else
        v.playEffect('dual-rumble', { duration: 1, strongMagnitude: 0, weakMagnitude: 0 }).catch(
          () => {}
        );
    } catch (e) {}
  };
  VC.rumble = (src, ms, s) => {
    const t = tnow();
    ms = clamp(+ms || 0, 0, 1000);
    s = clamp(+s || 0, 0, 1);
    if (!ms || !s) return;
    for (const id in VC.pads) {
      if (src && src !== 'p' + id) continue;
      const v = motor(id),
        b = buzz[id];
      if (!v || (b && t < b.end && s <= b.s)) continue;
      try {
        v.playEffect('dual-rumble', {
          duration: ms,
          strongMagnitude: s,
          weakMagnitude: s * 0.6
        }).catch(() => {});
        buzz[id] = { s, end: t + ms };
      } catch (e) {}
    }
  };
  VC.stopRumble = () => {
    for (const id in VC.pads) quiet(id);
  };
  VC.buzzing = () => Object.keys(buzz).map(Number); // for tests: controllers with a buzz not yet stopped
  if (typeof addEventListener === 'function')
    for (const ev of ['pagehide', 'blur']) addEventListener(ev, () => VC.stopRumble());

  /* ---- how to play: one controls card for every game, over the game screen ---- */
  /* It lists the controls for what is being used right now (VC.input: 'keys', 'pad' or 'touch'), as keycaps beside
    plain words. It shows by itself on the title screen the first time a game is opened, whenever the game is paused,
    and on H or the ? button. It never takes a press away from the game: any key, button or tap closes it and still
    does its usual job. The game gives:
      controls: rows of [what it does, keyboard, controller, touch]. '|' separates keycaps, ◀ ▶ ▲ ▼ draw arrows,
                '' leaves the row out for that input. Example: [['MOVE','◀|▶','D-PAD|STICK','◀|▶'],['FIRE','SPACE','A','FIRE']]
    A settings row at the bottom of the card sets the volume (- and + keys, d-pad left/right, or its slider) and
    reduced motion (R, Y, or its button), for every game at once. Those presses never close the card or reach the game.
      paused: ()=>paused        pause: on=>{if(mode!=='play')return false;paused=on;return true}   */
  VC.input = VC.touch ? 'touch' : 'keys';
  VC.controls = cfg.controls || [];
  VC.card = { intro: false, shown: false, html: '' };
  let card = null,
    cardKey = '',
    optKey = '',
    helpBtn = null;
  const COL = { keys: 1, pad: 2, touch: 3 },
    ARW = { '◀': 'l', '▶': 'r', '▲': 'u', '▼': 'd' };
  const SHARED = {
    keys: [
      ['P', 'PAUSE'],
      ['M', 'SOUND'],
      ['F', 'FULL SCREEN'],
      ['H', 'THIS CARD']
    ],
    pad: [
      ['START', 'PAUSE + THIS CARD'],
      ['SELECT', 'SOUND']
    ],
    touch: [['?', 'PAUSE + THIS CARD']]
  };
  const caps = s =>
    s
      .split('|')
      .map(t =>
        ARW[t] ? '<i class="vc-k vc-a vc-' + ARW[t] + '"></i>' : '<i class="vc-k">' + t + '</i>'
      )
      .join('');
  const OPT = { keys: ['-|+', 'R'], pad: ['◀|▶', 'Y'], touch: ['', ''] };
  function optHTML() {
    const [v, m] = OPT[VC.input].map(k => (k ? caps(k) : '')),
      n = Math.round(VC.level() * 100);
    return (
      '<div class="vc-o"><label>' +
      v +
      ' VOLUME <input type="range" min="0" max="100" step="10" value="' +
      n +
      '" tabindex="-1" aria-label="Volume"><b class="vc-v">' +
      n +
      '</b></label><button type="button" tabindex="-1">' +
      m +
      ' <b class="vc-m">' +
      motionTxt() +
      '</b></button></div>'
    );
  }
  const motionTxt = () => (VC.calm ? 'MOTION REDUCED' : 'MOTION FULL');
  function cardHTML(paused) {
    const c = COL[VC.input] || 1,
      rows = (cfg.controls || [])
        .filter(r => r[c])
        .map(r => '<span>' + caps(r[c]) + '</span><b>' + r[0] + '</b>')
        .join('');
    const sh = SHARED[VC.input].map(([k, w]) => '<em>' + caps(k) + ' ' + w + '</em>').join('');
    const foot = paused
      ? { keys: 'P TO PLAY ON', pad: 'START TO PLAY ON', touch: 'TAP TO PLAY ON' }
      : { keys: 'PRESS ANY KEY', pad: 'PRESS ANY BUTTON', touch: 'TAP TO GO' };
    return (
      '<h2>' +
      (paused ? 'PAUSED' : 'HOW TO PLAY') +
      '</h2><div class="vc-g">' +
      rows +
      '</div><div class="vc-s">' +
      sh +
      '</div>' +
      optHTML() +
      '<div class="vc-f">' +
      foot[VC.input] +
      '</div>'
    );
  }
  VC.help = () => {
    // H or ?: open or close the card (during play it pauses and resumes the game)
    if (VC.preview) return;
    if (VC.card.intro) {
      VC.card.intro = false;
      return;
    }
    if (cfg.paused && cfg.paused()) {
      if (cfg.pause) cfg.pause(false);
      return;
    }
    if (!(cfg.pause && cfg.pause(true))) VC.card.intro = true;
  };
  function cardTick() {
    // every frame: show, hide or redraw the card
    const p = !!(cfg.paused && cfg.paused());
    VC.card.shown = !VC.preview && (VC.card.intro || p);
    if (VC.card.shown) {
      const key = (p ? 'p' : 'i') + VC.input,
        ok = VC.level() + motionTxt();
      if (key !== cardKey) {
        cardKey = key;
        optKey = ok;
        VC.card.html = cardHTML(p);
        if (card) card.innerHTML = VC.card.html;
      } else if (ok !== optKey) {
        // a setting changed: update the row in place, so a slider being dragged isn't replaced under the finger
        optKey = ok;
        VC.card.html = cardHTML(p);
        const q = c => (card && card.querySelector ? card.querySelector(c) : null),
          n = Math.round(VC.level() * 100);
        if (q('input')) {
          q('input').value = n;
          q('.vc-v').textContent = n;
          q('.vc-m').textContent = motionTxt();
        }
      }
    } else cardKey = '';
    if (card && card.hidden === VC.card.shown) card.hidden = !VC.card.shown;
    if (cardFit !== cardKey) {
      cardFit = cardKey;
      fitText();
    }
  }
  if (!VC.preview && doc && doc.createElement) {
    const st = doc.createElement('style');
    st.textContent =
      '.vc-card{position:absolute;inset:6px;z-index:3;display:flex;flex-direction:column;justify-content:center;padding:4% 6%;box-sizing:border-box;overflow:hidden;background:#05030ff4;border-radius:6px;pointer-events:none;font-family:"Vault Pixel",monospace;line-height:1.2;color:var(--ink,#ece8ff)}.vc-card[hidden]{display:none}' +
      '.vc-err{z-index:5;pointer-events:auto;cursor:pointer;text-align:center}.vc-err p{margin:.4em 0}.vc-err small{margin-top:1.6em;font-size:.6em;opacity:.6;overflow-wrap:anywhere}' +
      '.vc-card h2{margin:0 0 .9em;font:inherit;font-size:1.2em;text-align:center;color:var(--title,#ffd23f)}.vc-g{display:grid;grid-template-columns:auto auto;justify-content:center;align-items:center;gap:.6em .8em}.vc-g span{justify-self:end;white-space:nowrap;color:var(--title,#ffd23f)}.vc-g b{font-weight:400}' +
      '.vc-k{display:inline-block;box-sizing:border-box;min-width:1.9em;height:1.9em;padding:.3em .4em;margin-left:.3em;border:.15em solid currentColor;border-radius:.4em;font-style:normal;line-height:1;text-align:center;vertical-align:middle;position:relative}' +
      '.vc-a::before{content:"";position:absolute;inset:0;margin:auto;width:.6em;height:.7em;background:currentColor;clip-path:polygon(100% 0,0 50%,100% 100%)}.vc-r::before{clip-path:polygon(0 0,100% 50%,0 100%)}.vc-u::before,.vc-d::before{width:.7em;height:.6em;clip-path:polygon(50% 0,100% 100%,0 100%)}.vc-d::before{clip-path:polygon(0 0,100% 0,50% 100%)}' +
      '.vc-s{display:flex;flex-wrap:wrap;justify-content:center;gap:.5em 1.2em;margin-top:1.1em;font-size:.72em;opacity:.85}.vc-s em{font-style:normal;white-space:nowrap}.vc-s .vc-k{margin:0 .2em 0 0}' +
      '.vc-o{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.3em 1.4em;margin-top:.9em;font-size:.8em;pointer-events:auto}.vc-o label{display:flex;align-items:center;gap:.5em;white-space:nowrap}.vc-o .vc-k{margin:0}.vc-o b{font-weight:400}.vc-v{min-width:3em}.vc-o input{width:9em;height:2.8em;margin:0;accent-color:var(--title,#ffd23f);cursor:pointer;touch-action:none}.vc-o button{display:flex;align-items:center;gap:.5em;min-height:2.8em;padding:.3em .7em;border:.15em solid #ffffff44;border-radius:.4em;background:#ffffff10;color:inherit;font:inherit;white-space:nowrap;cursor:pointer}' +
      '.vc-calm .vc-card *{animation:none!important}.vc-f{margin-top:1.2em;text-align:center;color:var(--focus,#3fd8ff);animation:vc-blink 1.2s steps(2,jump-none) infinite}@keyframes vc-blink{50%{opacity:.35}}';
    (doc.head || doc.documentElement).appendChild(st);
    card = doc.createElement('div');
    card.className = 'vc-card';
    card.hidden = true;
    const host = cfg.canvas && cfg.canvas.parentNode;
    if (host && host.appendChild) host.appendChild(card);
    if (card.addEventListener) {
      card.addEventListener('input', e => VC.setVolume(e.target.value / 100));
      card.addEventListener('change', e => e.target.blur()); // the arrow keys go back to the game
      card.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        VC.toggleCalm();
        b.blur();
      });
    }
    helpBtn = doc.createElement('button');
    helpBtn.className = 'mb';
    helpBtn.id = 'help';
    helpBtn.textContent = '?';
    helpBtn.title = 'How to play (H)';
    if (helpBtn.setAttribute) helpBtn.setAttribute('aria-label', 'How to play');
    if (sndBtn && sndBtn.parentNode && sndBtn.parentNode.insertBefore)
      sndBtn.parentNode.insertBefore(helpBtn, sndBtn);
    if (helpBtn.addEventListener)
      helpBtn.addEventListener('click', () => {
        VC.initAudio();
        VC.help();
        if (helpBtn.blur) helpBtn.blur();
      });
    if (doc.addEventListener)
      doc.addEventListener(
        'pointerdown',
        e => {
          if (e.target && e.target.closest && e.target.closest('.vc-o')) return; // the card's settings row
          VC.input = e.pointerType === 'mouse' ? 'keys' : 'touch';
          if (e.target !== helpBtn) VC.card.intro = false;
        },
        true
      );
    const seen = VC.settings().seen || {};
    if (!seen[cfg.slug]) {
      VC.card.intro = true;
      VC.saveSettings({ seen: Object.assign({}, seen, { [cfg.slug]: 1 }) });
    }
  }
  if (typeof addEventListener === 'function')
    addEventListener(
      'keydown',
      e => {
        if (VC.preview || !e) return;
        VC.input = 'keys';
        if (VC.scores.open) {
          hsKey(e);
          if (e.preventDefault) e.preventDefault();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation(); // the game never sees it
          return;
        }
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          const c = e.code || '',
            v =
              c === 'NumpadAdd' || c === 'Equal' || e.key === '+'
                ? 1
                : c === 'NumpadSubtract' || c === 'Minus' || e.key === '-'
                  ? -1
                  : 0,
            m = c === 'KeyR' && VC.card.shown;
          if (v || m) {
            // volume (any time) and motion (on the controls card): the card stays, the game never sees the key
            if (v) VC.setVolume(VC.level() + v / 10);
            else if (!e.repeat) VC.toggleCalm();
            if (e.preventDefault) e.preventDefault();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            return;
          }
        }
        if (e.code === 'KeyH') {
          VC.help();
          return;
        }
        VC.card.intro = false;
      },
      true
    );
  // A small window with a long list of controls: make the card's text smaller until all of it shows.
  let cardSize = 8,
    cardFit = '';
  function fitText() {
    if (!card) return;
    let f = cardSize;
    card.style.fontSize = f + 'px';
    while (f > 5 && card.scrollHeight > card.clientHeight + 1) {
      f -= 0.5;
      card.style.fontSize = f + 'px';
    }
  }
  if (doc && doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => fitText()); // its letters are wider than the stand-in font's
  VC.fitCard = (w, h) => {
    cardSize = clamp(Math.floor(Math.min(w / 25, h / 24)), 7, 16);
    const fs = cardSize + 'px';
    fitText();
    if (hsBox) hsBox.style.fontSize = fs;
    if (errBox) errBox.style.fontSize = fs;
  };

  /* ---- high scores: a top-5 table per game with 3-letter initials, kept on this device ('retro-vault-scores') ---- */
  /* At game over the game calls VC.scores.submit(score) (one-player scores only). If the score makes its top 5, a box
    opens over the game screen a moment later: the player enters initials (type them or use up/down, a controller,
    or tap the arrows), then sees the table. While it is open the game is held still (its steps get dt 0) and its keys
    and controller presses go to the box. The game shows VC.scores.best() as its high score: 0 until someone plays.
    The lobby reads the same record. The last initials entered are remembered ('initials' in the shared settings). */
  const HKEY = 'retro-vault-scores',
    TOP = 5,
    ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const allScores = () => {
    let o = null;
    try {
      o = JSON.parse(localStorage.getItem(HKEY) || 'null');
    } catch (e) {}
    return o && typeof o === 'object' ? o : {};
  };
  let hs = null, // the entry in progress: {s, wait, step: 'name'|'table', i, L, t, rank}
    hsBox = null,
    hsDrawn = '';
  const hsPrev = {};
  VC.scores = {
    open: false,
    submitted: 0, // game overs handed in (tests)
    list: () => {
      const a = allScores()[cfg.slug];
      return Array.isArray(a) ? a.filter(e => e && +e.s > 0).slice(0, TOP) : [];
    },
    best: () => {
      const l = VC.scores.list();
      return l.length ? +l[0].s : 0;
    },
    qualifies: score => {
      const s = Math.floor(+score || 0),
        l = VC.scores.list();
      return !VC.preview && s > 0 && (l.length < TOP || s > +l[TOP - 1].s);
    },
    // puts a score in the table (a tie goes below the older score); returns its place 0-4, or -1
    add(name, score) {
      const s = Math.floor(+score || 0);
      if (!VC.scores.qualifies(s)) return -1;
      const l = VC.scores.list();
      let i = l.findIndex(e => +e.s < s);
      if (i < 0) i = l.length;
      l.splice(i, 0, { n: String(name).toUpperCase().slice(0, 3), s });
      const o = allScores();
      o[cfg.slug] = l.slice(0, TOP);
      try {
        localStorage.setItem(HKEY, JSON.stringify(o));
      } catch (e) {}
      return i;
    },
    // game over: ask for initials if the score makes the top 5; returns true if it will
    submit(score) {
      if (!VC.preview) VC.scores.submitted++;
      if (hs || !VC.scores.qualifies(score)) return false;
      const last = String(VC.settings().initials || 'AAA');
      hs = {
        s: Math.floor(+score),
        wait: 1.4, // let GAME OVER show first
        step: 'name',
        i: 0,
        L: [0, 1, 2].map(k => Math.max(0, ABC.indexOf(last[k]))),
        t: 0,
        rank: -1
      };
      return true;
    },
    // what the box shows, for tests: {step, name, slot, score, rank}
    get entry() {
      if (!hs) return null;
      return { step: hs.step, name: hsName(), slot: hs.i, score: hs.s, rank: hs.rank };
    },
    // one action: 'up', 'down', 'left', 'right', 'next', 'save', 'close', or a letter A-Z
    press: a => hsAct(a),
    // save with the letters shown and close (tests, and the 30-second timeout)
    finish() {
      if (!hs) return;
      if (hs.step === 'name') hsSave();
      hsClose();
    }
  };
  const hsName = () => hs.L.map(k => ABC[k]).join('');
  function hsSave() {
    const n = hsName();
    hs.rank = VC.scores.add(n, hs.s);
    VC.saveSettings({ initials: n });
    hs.step = 'table';
    hs.t = 0;
    VC.melody([523, 659, 784, 1047], 0.09);
  }
  function hsClose() {
    for (const id in hsPrev) delete hsPrev[id];
    hs = null;
    VC.scores.open = false;
    hsDrawn = '';
    if (hsBox) hsBox.hidden = true;
  }
  function hsAct(a) {
    if (!hs || !VC.scores.open || hs.t < 0.35) return; // a short pause, so a fire button still held from play doesn't skip it
    if (hs.step === 'table') {
      if (hs.t > 0.8) hsClose();
      return;
    }
    const L = hs.L;
    if (a === 'up' || a === 'down') {
      L[hs.i] = (L[hs.i] + (a === 'up' ? 1 : 25)) % 26;
      VC.tone(880, 880, 0.04, 'square', 0.05);
    } else if (a === 'left') hs.i = Math.max(0, hs.i - 1);
    else if (a === 'right') hs.i = Math.min(2, hs.i + 1);
    else if (a === 'next') {
      if (hs.i < 2) hs.i++;
      else hsSave();
    } else if (a === 'save') hsSave();
    else if (/^[A-Z]$/.test(a)) {
      L[hs.i] = ABC.indexOf(a);
      VC.tone(988, 988, 0.05, 'square', 0.05);
      if (hs.i < 2) hs.i++;
    } else if (/^[ud][0-2]$/.test(a)) {
      hs.i = +a[1];
      hsAct(a[0] === 'u' ? 'up' : 'down');
      return;
    } else if (/^s[0-2]$/.test(a)) hs.i = +a[1];
    hs.idle = 0; // someone is there: no timeout
  }
  function hsKey(e) {
    const c = e.code || '';
    if (hs && hs.step === 'table') return hsAct('close');
    if (c === 'ArrowUp') hsAct('up');
    else if (c === 'ArrowDown') hsAct('down');
    else if (c === 'ArrowLeft' || c === 'Backspace') hsAct('left');
    else if (c === 'ArrowRight') hsAct('right');
    else if (c === 'Space') hsAct('next');
    else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Escape') hsAct('save');
    else if (/^Key[A-Z]$/.test(c)) hsAct(c[3]);
  }
  function hsPads() {
    // controller: up/down change the letter, left/right move, A or Start next (saves on the last letter), B back.
    // Read from the buttons themselves, since each game names its actions its own way.
    for (const id in VC.pads) {
      const p = VC.pads[id],
        bt = n => {
          const x = p.gp && p.gp.buttons && p.gp.buttons[n];
          return !!x && (x.pressed || x.value > 0.5);
        },
        pv = hsPrev[id] || {},
        now = { u: p.u, d: p.d, l: p.l, r: p.r, a: bt(0) || bt(9), b: bt(1) };
      if (hsPrev[id]) {
        if (now.u && !pv.u) hsAct('up');
        if (now.d && !pv.d) hsAct('down');
        if (now.l && !pv.l) hsAct('left');
        if (now.r && !pv.r) hsAct('right');
        if (now.a && !pv.a) hsAct('next');
        else if (now.b && !pv.b) hsAct(hs && hs.step === 'table' ? 'close' : 'left');
      }
      hsPrev[id] = now;
      VC.pads[id] = Object.assign({}, p, {
        x: 0,
        y: 0,
        l: false,
        r: false,
        u: false,
        d: false,
        held: {},
        hit: {}
      }); // the game sees an idle controller
    }
  }
  function hsHTML() {
    const tip = {
      keys: 'TYPE OR <i class="vc-k vc-a vc-u"></i><i class="vc-k vc-a vc-d"></i> &nbsp;ENTER TO SAVE',
      pad: '<i class="vc-k vc-a vc-u"></i><i class="vc-k vc-a vc-d"></i> LETTER &nbsp;A NEXT',
      touch: 'TAP THE ARROWS, THEN OK'
    };
    if (hs.step === 'name')
      return (
        '<h2>' +
        (VC.scores.best() < hs.s ? 'NEW HIGH SCORE!' : 'TOP 5 SCORE!') +
        '</h2><div class="vc-sc">' +
        hs.s +
        '</div><div class="vc-in">ENTER YOUR INITIALS</div><div class="vc-ini">' +
        hs.L.map(
          (k, i) =>
            '<span class="vc-sl' +
            (i === hs.i ? ' on' : '') +
            '" data-a="s' +
            i +
            '"><i class="vc-ar" data-a="u' +
            i +
            '"></i><b data-a="s' +
            i +
            '">' +
            ABC[k] +
            '</b><i class="vc-ar vc-dn" data-a="d' +
            i +
            '"></i></span>'
        ).join('') +
        '</div><button class="vc-ok" data-a="save" type="button">OK</button><div class="vc-f">' +
        (tip[VC.input] || tip.keys) +
        '</div>'
      );
    const l = VC.scores.list(),
      rows = [];
    for (let i = 0; i < TOP; i++)
      rows.push(
        '<li' +
          (i === hs.rank ? ' class="vc-me"' : '') +
          '><span>' +
          (i + 1) +
          '</span><b>' +
          (l[i] ? l[i].n : '---') +
          '</b><em>' +
          (l[i] ? l[i].s : '') +
          '</em></li>'
      );
    const go = { keys: 'PRESS ANY KEY', pad: 'PRESS A', touch: 'TAP TO GO ON' };
    return (
      '<h2>TOP 5</h2><ol class="vc-top">' +
      rows.join('') +
      '</ol><div class="vc-f">' +
      (go[VC.input] || go.keys) +
      '</div>'
    );
  }
  function hsTick(d) {
    if (!hs) return;
    if (!VC.scores.open) {
      hs.wait -= d;
      if (hs.wait > 0) return;
      VC.scores.open = true;
      hs.t = 0;
      hs.idle = 0;
      VC.melody([392, 523, 659, 784, 659, 784], 0.08);
    }
    hs.t += d;
    hs.idle = (hs.idle || 0) + d;
    if (hs.step === 'name' && hs.idle > 30)
      hsSave(); // nobody there: save the letters shown
    else if (hs.step === 'table' && hs.t > 7) return hsClose();
    if (!hsBox) return;
    const key = hs.step + hsName() + hs.i + VC.input + hs.rank;
    if (key !== hsDrawn) {
      hsDrawn = key;
      hsBox.innerHTML = hsHTML();
    }
    if (hsBox.hidden) hsBox.hidden = false;
  }
  if (!VC.preview && doc && doc.createElement) {
    const st = doc.createElement('style');
    st.textContent =
      '.vc-hs{z-index:4;pointer-events:auto;text-align:center;cursor:default}.vc-hs h2{margin-bottom:.5em}.vc-sc{font-size:1.6em;color:#fff;margin-bottom:.7em}.vc-in{font-size:.8em;opacity:.85;margin-bottom:.6em}' +
      '.vc-ini{display:flex;justify-content:center;gap:.6em}.vc-sl{display:flex;flex-direction:column;align-items:center;cursor:pointer}.vc-sl b{font-weight:400;font-size:2.2em;line-height:1;width:1.25em;padding:.12em 0;border-bottom:.12em solid #ffffff44}.vc-sl.on b{color:var(--title,#ffd23f);border-color:var(--title,#ffd23f);animation:vc-blink 1s steps(2,jump-none) infinite}' +
      '.vc-ar{display:grid;place-items:center;width:3em;height:2.2em;cursor:pointer}.vc-ar::before{content:"";width:1.1em;height:.75em;background:currentColor;opacity:.75;clip-path:polygon(50% 0,100% 100%,0 100%)}.vc-dn::before{clip-path:polygon(0 0,100% 0,50% 100%)}.vc-sl.on .vc-ar{color:var(--title,#ffd23f)}' +
      '.vc-ok{display:block;margin:.5em auto 0;padding:.55em 1.4em;border:.15em solid var(--title,#ffd23f);border-radius:.4em;font:inherit;color:var(--title,#ffd23f);background:#ffffff10;cursor:pointer}.vc-ok:active{background:#ffffff30}.vc-hs .vc-f{margin-top:1em;font-size:.75em}' +
      '.vc-top{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:auto auto auto;justify-content:center;gap:.8em 1.3em}.vc-top li{display:contents}.vc-top span{color:var(--title,#ffd23f)}.vc-top em{font-style:normal;text-align:right;min-width:5em}.vc-top b{font-weight:400}.vc-top .vc-me>*{color:var(--focus,#3fd8ff);animation:vc-blink 1s steps(2,jump-none) infinite}';
    (doc.head || doc.documentElement).appendChild(st);
    hsBox = doc.createElement('div');
    hsBox.className = 'vc-card vc-hs';
    hsBox.hidden = true;
    if (hsBox.setAttribute) hsBox.setAttribute('role', 'dialog');
    const host = cfg.canvas && cfg.canvas.parentNode;
    if (host && host.appendChild) host.appendChild(hsBox);
    if (hsBox.addEventListener)
      hsBox.addEventListener('pointerdown', e => {
        if (e.preventDefault) e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
        VC.initAudio();
        let t = e.target;
        while (t && t !== hsBox && !(t.dataset && t.dataset.a)) t = t.parentNode;
        if (hs && hs.step === 'table') hsAct('close');
        else if (t && t.dataset && t.dataset.a) hsAct(t.dataset.a);
      });
  }

  /* ---- the game loop: the same pace on every screen, and it survives a mistake in the game's code ---- */
  /* The game gives three functions and never asks for frames itself:
       VC.loop({ step: dt => {...read input, update(dt)...}, clear: () => {...forget this step's presses...}, draw })
    step always moves the game by 1/60 of a second (dt is 0 while the initials box is open, which holds the game still).
    A 120 Hz screen steps on every second picture, a 30 Hz one steps twice per picture, and a stall is made up for by at
    most 4 steps at once. So a game plays the same everywhere, and counting steps is safe.
    If step or draw throws, that one is skipped and the game carries on (VC.errors keeps the last few). If it keeps
    throwing for about half a second, a box offers to start the game again. */
  const STEP = 1 / 60,
    EARLY = 0.0015; // screens don't tick evenly: a step this close to due runs now
  VC.errors = [];
  VC.broken = false;
  VC.drawing = false;
  VC.steps = 0; // how many steps the game has taken
  let fails = 0,
    brokenAt = 0,
    errBox = null;
  function failed(e) {
    fails++;
    const m = String((e && e.message) || e);
    if (!VC.errors.some(x => x.message === m) && typeof console !== 'undefined')
      console.error(`${VC.version}:`, e);
    VC.errors.push({ message: m, error: e });
    if (VC.errors.length > 40) VC.errors.shift();
    if (fails < 30 || VC.broken) return;
    VC.broken = true;
    brokenAt = tnow();
    VC.stopRumble();
    if (AC && AC.suspend) AC.suspend().catch(() => {});
    if (VC.preview || !doc || !doc.createElement) return;
    errBox = doc.createElement('div');
    errBox.className = 'vc-card vc-err';
    errBox.innerHTML =
      '<h2>THE GAME GOT STUCK</h2><p>SORRY! SAVED SCORES ARE SAFE</p><p class="vc-f">PRESS ANY KEY OR TAP TO RESTART</p><small></small>';
    const small = errBox.querySelector && errBox.querySelector('small');
    if (small) small.textContent = `${VC.version}: ${m}`.slice(0, 120);
    if (errBox.addEventListener) errBox.addEventListener('click', restart);
    const host = cfg.canvas && cfg.canvas.parentNode;
    if (host && host.appendChild) host.appendChild(errBox);
    VC.fit();
  }
  function restart() {
    // not in the first moment: someone hammering FIRE should see the box
    if (VC.broken && tnow() - brokenAt > 800) loc.reload();
  }
  if (typeof addEventListener === 'function')
    addEventListener('keydown', e => VC.broken && e && !e.repeat && restart(), true);
  VC.loop = ({ step, clear, draw }) => {
    let last = null,
      owed = STEP; // the first picture always steps once (its time can arrive "early")
    const tick = now => {
      requestAnimationFrame(tick); // asked for first, so an error below can't stop the game for good
      if (VC.broken) {
        try {
          VC.poll();
          if (Object.values(VC.pads).some(p => Object.values(p.hit).some(Boolean))) restart();
        } catch (e) {}
        return;
      }
      let gone = last === null ? 0 : clamp((now - last) / 1000, 0, STEP * 4);
      last = now;
      const whole = Math.round(gone / STEP);
      if (whole && Math.abs(gone - whole * STEP) < EARLY) gone = whole * STEP;
      owed += gone;
      let n = 0,
        bad = false;
      for (; owed >= STEP - EARLY && n < 4 && !VC.broken; n++) {
        owed -= STEP;
        VC.steps++;
        VC.padMsg = Math.max(0, VC.padMsg - STEP);
        try {
          cardTick();
          hsTick(STEP);
          step(VC.scores.open ? 0 : STEP);
        } catch (e) {
          bad = true;
          failed(e);
        }
        clear();
      }
      if (owed > STEP) owed = 0;
      if (!n) return; // nothing moved: the last picture still stands
      VC.drawing = true;
      try {
        draw();
      } catch (e) {
        bad = true;
        failed(e);
        const c = cfg.canvas && cfg.canvas.getContext && cfg.canvas.getContext('2d');
        if (c) {
          for (let i = 0; i < 20; i++) c.restore(); // undo what the half-finished picture left behind
          c.globalAlpha = 1;
          c.globalCompositeOperation = 'source-over';
        }
      }
      VC.drawing = false;
      if (!bad) fails = Math.max(0, fails - 0.1);
    };
    requestAnimationFrame(tick);
  };

  /* ---- offline install: register sw.js over http(s), never in preview ---- */
  VC.registerSW = () => {
    if (
      !VC.preview &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      /^https?:$/.test(loc.protocol)
    )
      navigator.serviceWorker.register('sw.js').catch(() => {});
  };

  VC.fit();
  return VC;
}
/* ==== END VAULT CORE ==== */
