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
  const sndBtn = $('snd');
  function apply(o) {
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
      const b = n => {
        const x = g.buttons[n];
        return !!x && (x.pressed || x.value > 0.5);
      };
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
      if (Object.keys(hit).some(a => hit[a]) || (sel && !pv.__sel)) {
        VC.initAudio();
        VC.input = 'pad';
        VC.card.intro = false;
      } // any press closes the first-time card
      else if (mg >= DZ || dx || dy) VC.input = 'pad';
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
      }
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
  // Rumble one controller ('p0'..'p3') or, with no source, every controller.
  VC.rumble = (src, ms, s) => {
    for (const id in VC.pads) {
      if (src && src !== 'p' + id) continue;
      try {
        const v = VC.pads[id].gp.vibrationActuator;
        if (v && v.playEffect)
          v.playEffect('dual-rumble', {
            duration: ms,
            strongMagnitude: s,
            weakMagnitude: s * 0.6
          }).catch(() => {});
      } catch (e) {}
    }
  };

  /* ---- how to play: one controls card for every game, over the game screen ---- */
  /* It lists the controls for what is being used right now (VC.input: 'keys', 'pad' or 'touch'), as keycaps beside
    plain words. It shows by itself on the title screen the first time a game is opened, whenever the game is paused,
    and on H or the ? button. It never takes a press away from the game: any key, button or tap closes it and still
    does its usual job. The game gives:
      controls: rows of [what it does, keyboard, controller, touch]. '|' separates keycaps, ◀ ▶ ▲ ▼ draw arrows,
                '' leaves the row out for that input. Example: [['MOVE','◀|▶','D-PAD|STICK','◀|▶'],['FIRE','SPACE','A','FIRE']]
      paused: ()=>paused        pause: on=>{if(mode!=='play')return false;paused=on;return true}   */
  VC.input = VC.touch ? 'touch' : 'keys';
  VC.controls = cfg.controls || [];
  VC.card = { intro: false, shown: false, html: '' };
  let card = null,
    cardKey = '',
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
      '</div><div class="vc-f">' +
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
      const key = (p ? 'p' : 'i') + VC.input;
      if (key !== cardKey) {
        cardKey = key;
        VC.card.html = cardHTML(p);
        if (card) card.innerHTML = VC.card.html;
      }
    } else cardKey = '';
    if (card && card.hidden === VC.card.shown) card.hidden = !VC.card.shown;
  }
  if (!VC.preview && doc && doc.createElement) {
    const st = doc.createElement('style');
    st.textContent =
      '.vc-card{position:absolute;inset:6px;z-index:3;display:flex;flex-direction:column;justify-content:center;padding:4% 6%;box-sizing:border-box;overflow:hidden;background:#05030ff4;border-radius:6px;pointer-events:none;font-family:"Vault Pixel",monospace;line-height:1.2;color:var(--ink,#ece8ff)}.vc-card[hidden]{display:none}' +
      '.vc-card h2{margin:0 0 .9em;font:inherit;font-size:1.2em;text-align:center;color:var(--title,#ffd23f)}.vc-g{display:grid;grid-template-columns:auto auto;justify-content:center;align-items:center;gap:.6em .8em}.vc-g span{justify-self:end;white-space:nowrap;color:var(--title,#ffd23f)}.vc-g b{font-weight:400}' +
      '.vc-k{display:inline-block;box-sizing:border-box;min-width:1.9em;height:1.9em;padding:.3em .4em;margin-left:.3em;border:.15em solid currentColor;border-radius:.4em;font-style:normal;line-height:1;text-align:center;vertical-align:middle;position:relative}' +
      '.vc-a::before{content:"";position:absolute;inset:0;margin:auto;width:.6em;height:.7em;background:currentColor;clip-path:polygon(100% 0,0 50%,100% 100%)}.vc-r::before{clip-path:polygon(0 0,100% 50%,0 100%)}.vc-u::before,.vc-d::before{width:.7em;height:.6em;clip-path:polygon(50% 0,100% 100%,0 100%)}.vc-d::before{clip-path:polygon(0 0,100% 0,50% 100%)}' +
      '.vc-s{display:flex;flex-wrap:wrap;justify-content:center;gap:.5em 1.2em;margin-top:1.1em;font-size:.72em;opacity:.85}.vc-s em{font-style:normal;white-space:nowrap}.vc-s .vc-k{margin:0 .2em 0 0}' +
      '.vc-f{margin-top:1.2em;text-align:center;color:var(--focus,#3fd8ff);animation:vc-blink 1.2s steps(2,jump-none) infinite}@keyframes vc-blink{50%{opacity:.35}}';
    (doc.head || doc.documentElement).appendChild(st);
    card = doc.createElement('div');
    card.className = 'vc-card';
    card.hidden = true;
    const host = cfg.canvas && cfg.canvas.parentNode;
    if (host && host.appendChild) host.appendChild(card);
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
        if (e.code === 'KeyH') {
          VC.help();
          return;
        }
        VC.card.intro = false;
      },
      true
    );
  VC.fitCard = (w, h) => {
    if (card) card.style.fontSize = clamp(Math.floor(Math.min(w / 25, h / 24)), 7, 16) + 'px';
  };

  /* ---- frame clock: seconds since the last frame, clamped to 0-33 ms (the first frame can arrive "early") ---- */
  let last = typeof performance !== 'undefined' ? performance.now() : 0;
  VC.dt = now => {
    const d = clamp((now - last) / 1000, 0, 0.033);
    last = now;
    VC.padMsg = Math.max(0, VC.padMsg - d);
    cardTick();
    return d;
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
