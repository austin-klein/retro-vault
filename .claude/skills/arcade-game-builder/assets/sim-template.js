// Tests for {{TITLE}}. Run from the game's folder:   node tests/sim.js
// The shared harness (tools/harness.js at the top of the Retro Vault folder) runs the game's real script from
// ../index.html in Node with a stubbed canvas, DOM, storage and clock, and drives it with keyboard events
// and fake controllers. The game exposes its state through the test hook at the bottom of index.html
// (globalThis.__TEST__.api). Exits with code 1 if any check fails.
//
// Harness:  G = boot()  (or boot({ hash: '#vault' }) / boot({ storage }))   G.s = game state   G.api = the hook
//           G.key(code, down)  G.tap(code)  G.step(frames)  G.secs(seconds)  G.plug(index) -> fake controller
//           G.press(pad, button)  setBtn(pad, button, on)   G.unplug(index)

const { boot, fakePad, setBtn, coreChecks } = require('../../../tools/harness').forGame(
  require('path').join(__dirname, '..')
);

let failed = 0;
const check = (ok, msg) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failed++;
};
const run = (name, fn) => {
  try {
    fn();
  } catch (e) {
    check(false, `${name}: runtime error\n${e.stack}`);
  }
};

// GAME: the bot. Given the state, press/release keys for one frame. Keep it simple:
// steer toward the nearest target (or away from danger) and fire in bursts.
function bot(G, i) {
  const s = G.s;
  G.key('ArrowLeft', false);
  G.key('ArrowRight', false);
  const t = (s.ents || []).find(e => !e.dead);
  if (t) {
    G.key('ArrowLeft', t.x < s.P.x - 2);
    G.key('ArrowRight', t.x > s.P.x + 2);
  }
  G.key('Space', i % 10 < 5);
}

// 1. Soak: the bot plays for 30 simulated minutes, starting new games as needed.
run('soak', () => {
  const G = boot();
  let games = 0,
    maxStage = 0,
    last = '';
  for (let i = 0; i < 60 * 60 * 30; i++) {
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'play') games++;
      last = s.mode;
    }
    if (s.mode !== 'play') {
      G.key('Space', i % 20 < 2);
      continue;
    }
    maxStage = Math.max(maxStage, s.stage);
    bot(G, i);
  }
  check(
    true,
    `soak: no runtime errors in 30 simulated minutes (${games} games, best stage ${maxStage})`
  );
  // GAME: once the game is built, require real progress, e.g.:
  // check(games > 3, 'soak: games end and restart');
  // check(maxStage >= 2, 'soak: bot clears at least one stage');
});

// 2. Mode cycle: title -> play -> game over -> results -> title -> play.
run('modes', () => {
  const G = boot();
  const seen = [G.s.mode];
  const note = () => {
    if (seen[seen.length - 1] !== G.s.mode) seen.push(G.s.mode);
  };
  G.tap();
  note();
  G.secs(5);
  note();
  G.api.set('lives', 0);
  G.api.killPlayer();
  for (let i = 0; i < 60 * 20 && G.s.mode !== 'results'; i++) {
    G.step();
    note();
  }
  for (let i = 0; i < 60 * 20 && G.s.mode !== 'title'; i++) {
    if (i % 30 === 0) G.tap();
    else G.step();
    note();
  }
  G.tap();
  G.step();
  note();
  check(seen.join('>') === 'title>play>over>results>title>play', `modes: ${seen.join(' > ')}`);
});

// 3. Game controller (Gamepad API, standard layout), using a fake controller.
// GAME: if the genre moves on another axis (up/down) or remaps buttons, adjust the movement/fire checks to match.
run('controller', () => {
  const G = boot();
  const pad = fakePad();
  G.pads.push(pad);
  G.fire('gamepadconnected');
  G.step();
  check(G.s.padMsg > 0, 'controller: connecting shows CONTROLLER READY');
  setBtn(pad, 9, true);
  G.step(2);
  setBtn(pad, 9, false);
  G.step();
  check(G.s.mode === 'play', 'controller: Start begins a game from the title screen');
  G.secs(4);
  let x0 = G.s.P.x;
  setBtn(pad, 14, true);
  G.step(30);
  setBtn(pad, 14, false);
  G.step();
  check(G.s.P.x < x0 - 10, 'controller: d-pad left moves the player');
  x0 = G.s.P.x;
  pad.axes[0] = 0.9;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(G.s.P.x > x0 + 10, 'controller: left stick right moves the player');
  x0 = G.s.P.x;
  pad.axes[0] = 0.2;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(Math.abs(G.s.P.x - x0) < 0.01, 'controller: small stick drift (0.2) is ignored');
  const s0 = G.s.shots;
  setBtn(pad, 0, true);
  G.step(3);
  setBtn(pad, 0, false);
  G.step();
  check(G.s.shots > s0, 'controller: A button fires');
  setBtn(pad, 9, true);
  G.step(2);
  setBtn(pad, 9, false);
  G.step();
  const pausedNow = G.s.paused;
  setBtn(pad, 9, true);
  G.step(2);
  setBtn(pad, 9, false);
  G.step();
  check(pausedNow && !G.s.paused, 'controller: Start pauses and resumes during play');
  setBtn(pad, 8, true);
  G.step(2);
  setBtn(pad, 8, false);
  G.step();
  check(G.s.muted === true, 'controller: Select / Share toggles sound');
  x0 = G.s.P.x;
  setBtn(pad, 15, true);
  G.step(5);
  G.pads.length = 0;
  G.fire('gamepaddisconnected');
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.step(30);
  check(
    Math.abs(G.s.P.x - x0) < 15,
    'controller: unplugging while holding a direction stops the player'
  );
  G.pads.push(pad);
  setBtn(pad, 15, false);
  x0 = G.s.P.x;
  G.key('ArrowLeft', true);
  G.step(30);
  G.key('ArrowLeft', false);
  G.step();
  check(G.s.P.x < x0 - 10, 'controller: keyboard still works while a controller is connected');
});

// 4. GAME: one forced-scenario check per signature mechanic.
// Set the situation up directly through the hook, act with keys, assert the outcome.
// Randomness can spoil a single attempt, so retry a few times before failing. Example shape:
//
// run('signature: <mechanic>', () => {
//   let ok = false;
//   for (let attempt = 0; attempt < 8 && !ok; attempt++) {
//     const G = boot();
//     G.tap(); G.secs(10);              // start a game, let the stage settle
//     G.api.forceSomething();           // expose helpers like this in the hook
//     for (let i = 0; i < 60 * 8; i++) { /* steer with G.key(...) */ G.step(); }
//     ok = G.s.someOutcome === true;
//   }
//   check(ok, 'signature: <what happened, in plain words>');
// });

// 5. Shared vault-core checks, the same in every game: the shared sound setting, controllers read one by one,
// preview mode (plays itself, keeps playing, scores, saves nothing) and the vault link.
// GAME: start(G) begins a game from the title screen; previewScore(P) reads the score. In the bare template the demo
// has nothing to shoot, so the score check fails until demo() really plays the game: that failure is the reminder.
run('core', () =>
  coreChecks(boot, check, {
    start: G => {
      G.tap();
      G.secs(0.5);
    },
    previewScore: P => P.s.score
  })
);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
