// Tests for Hivefall. Run from the game's folder:   node tests/sim.js
// The shared harness (tools/harness.js at the top of the Retro Vault folder) runs the game's real script from
// ../index.html in Node with a stubbed canvas, DOM, storage and clock, and drives it with keyboard events
// and fake controllers. The game exposes its state through the test hook at the bottom of index.html
// (globalThis.__TEST__.api). Exits with code 1 if any check fails.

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

// The bot: dodge any bomb falling close above the tank, otherwise line up under the
// nearest bottom-row alien (or the courier) and fire whenever no shot is in the air.
function bot(G, i) {
  const s = G.s,
    P = s.P;
  let dir = 0;
  const threat = s.EB.find(b => Math.abs(b.x - P.x) < 12 && b.y > s.P.y - 90);
  if (threat) dir = threat.x >= P.x ? -1 : 1;
  else {
    const bottoms = {};
    for (const e of s.E)
      if (!e.dead && (!bottoms[e.col] || e.row > bottoms[e.col].row)) bottoms[e.col] = e;
    let t = Object.values(bottoms).reduce(
      (a, b) => (!a || Math.abs(b.x - P.x) < Math.abs(a.x - P.x) ? b : a),
      null
    );
    if (s.ufo && s.ufo.x > 10 && s.ufo.x < 214) t = s.ufo;
    if (t) dir = t.x < P.x - 2 ? -1 : t.x > P.x + 2 ? 1 : 0;
  }
  G.key('ArrowLeft', dir < 0);
  G.key('ArrowRight', dir > 0);
  G.key('Space', !s.shot && i % 4 < 2);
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
    `soak: no runtime errors in 30 simulated minutes (${games} games, best wave ${maxStage})`
  );
  check(games >= 2, 'soak: games end and new ones start');
  check(maxStage >= 2, 'soak: bot clears at least one wave');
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

// 4. Signature mechanics, each set up directly through the hook.
const startGame = () => {
  const G = boot();
  G.tap();
  G.secs(3.2);
  G.release();
  return G;
};
// Step while removing every bomb, so waiting tests aren't cut short by the tank being destroyed.
const calm = (G, secs) => {
  for (let i = 0; i < secs * 60; i++) {
    G.s.EB.length = 0;
    G.step();
  }
};
const killWhere = (G, f) =>
  G.s.E.forEach(e => {
    if (!e.dead && f(e)) e.dead = true;
  });

run('march speed-up', () => {
  const G = startGame();
  G.secs(3);
  const full = G.s.passTicks;
  killWhere(G, e => e.row < 4 || e.col > 4); // leave 5 aliens
  G.secs(2);
  const few = G.s.passTicks;
  check(
    full >= 50 && few <= 6,
    `march: a full step takes ${full} ticks with 55 aliens, ${few} with 5 (formation speeds up as it thins)`
  );
});

run('edge drop', () => {
  const G = startGame();
  const y0 = Math.max(...G.s.E.map(e => e.y)),
    dir0 = G.s.mdx;
  let dropped = false;
  for (let i = 0; i < 60 * 40 && !dropped; i++) {
    G.s.EB.length = 0;
    G.step();
    if (G.s.mdx !== dir0) dropped = true;
  }
  const y1 = Math.max(...G.s.E.map(e => e.y));
  check(
    dropped && y1 === y0 + 8,
    `march: reaching the edge steps the hive down 8 px and reverses (${y0} -> ${y1})`
  );
});

run('shields from below', () => {
  const G = startGame();
  const sx = G.api.shieldX()[1];
  killWhere(G, e => Math.abs(e.x - sx) < 40);
  while (Math.abs(G.s.P.x - sx) > 1) {
    G.key(G.s.P.x > sx ? 'ArrowLeft' : 'ArrowRight', true);
    G.step();
    G.release();
  }
  const before = G.api.solid()[1];
  G.tap();
  G.secs(1);
  check(
    G.api.solid()[1] < before,
    `shields: a shot from below chips the shield (${before} -> ${G.api.solid()[1]} pixels)`
  );
});

run('shields from above', () => {
  const G = startGame();
  const sx = G.api.shieldX()[2],
    before = G.api.solid()[2];
  G.api.bomb(sx, 'drill');
  G.secs(2);
  check(
    G.api.solid()[2] < before,
    `shields: a bomb from above chips the shield (${before} -> ${G.api.solid()[2]} pixels)`
  );
});

run('aliens erase shields', () => {
  const G = startGame();
  const before = G.api.solid().reduce((a, b) => a + b);
  G.s.E.forEach(e => {
    e.y += G.api.consts.SHY - 128;
  }); // bottom row sits just above the shields
  calm(G, 40); // until the next step down
  const after = G.api.solid().reduce((a, b) => a + b);
  check(
    after < before,
    `shields: aliens marching through the shields erase them (${before} -> ${after})`
  );
});

run('landing', () => {
  const G = startGame();
  // Bombs this low start right on top of the tank, so give it plenty of spares: the march pauses
  // while a tank is down, and we want the hive to land, not the tanks to run out.
  G.api.set('lives', 30);
  G.s.E.forEach(e => {
    e.y += G.api.consts.PY - 132;
  }); // bottom row one step above the ground
  for (let i = 0; i < 60 * 120 && G.s.mode === 'play'; i++) G.step();
  check(
    G.s.landed && G.s.mode === 'over' && G.s.lives === 0,
    'landing: aliens reaching the ground end the game at once, even with spare tanks left'
  );
});

run('courier', () => {
  // The courier's value depends on the shot count: the 7th shot (then every 12th) pays 300.
  for (const [preShots, want] of [
    [6, 300],
    [0, 100]
  ]) {
    const G = startGame();
    const x = 68; // a gap between shields
    killWhere(G, e => Math.abs(e.x - x) < 16);
    while (Math.abs(G.s.P.x - x) > 1) {
      G.key(G.s.P.x > x ? 'ArrowLeft' : 'ArrowRight', true);
      G.step();
      G.release();
    }
    G.api.set('shots', preShots);
    G.api.spawnCourier(1);
    const s0 = G.s.score;
    G.tap();
    for (let i = 0; i < 60 && G.s.ufo; i++) {
      G.s.ufo.x = x;
      G.step();
    }
    check(
      G.s.score - s0 === want,
      `courier: hit with shot #${preShots + 1} scores ${G.s.score - s0} (expected ${want})`
    );
  }
});

run('one shot', () => {
  const G = startGame();
  const s0 = G.s.shots;
  G.key('Space', true);
  G.step(12);
  const inAir = G.s.shot ? 1 : 0,
    fired = G.s.shots - s0;
  G.key('Space', false);
  check(inAir === 1 && fired === 1, 'player: only one shot can be in the air at a time');
});

run('bomb hits tank', () => {
  const G = startGame();
  const lives0 = G.s.lives;
  G.api.bomb(G.s.P.x, 'spark', G.s.P.y - 30);
  G.secs(1);
  check(G.s.P.state === 'dead', 'bombs: a bomb on the tank destroys it');
  G.secs(3);
  check(
    G.s.P.state === 'alive' && G.s.lives === lives0 - 1,
    'player: the next tank arrives and a spare is used'
  );
});

run('ground holes', () => {
  const G = startGame();
  const before = G.api.ground();
  G.api.bomb(30, 'pellet', 200);
  G.secs(2);
  check(G.api.ground() < before, 'bombs: bombs that reach the ground burn holes in it');
});

run('extra life', () => {
  const G = startGame();
  const l0 = G.s.lives;
  G.api.addScore(1990);
  G.api.addScore(20);
  G.api.addScore(5000);
  check(
    G.s.lives === l0 + 1 && G.s.bonusGiven,
    'score: one bonus tank at 2000 points, and only one'
  );
});

run('next wave', () => {
  const G = startGame();
  const y1 = Math.min(...G.s.E.map(e => e.y));
  killWhere(G, () => true);
  G.secs(G.api.TALLY_END + 0.9); // after the end-of-wave tally
  const y2 = Math.min(...G.s.E.map(e => e.y));
  check(
    G.s.stage === 2 && y2 === y1 + 8 && G.api.solid().every(n => n > 250),
    `waves: clearing the hive starts wave 2 one row lower with fresh shields (top row ${y1} -> ${y2})`
  );
});

// Shared vault-core checks (same in every game): sound setting, controllers, preview mode, vault link.
// End-of-wave tally, screen shake and shield sparkles.
run('wave tally and effects', () => {
  const G = boot();
  G.tap();
  G.secs(4);
  const t0 = G.s.tally;
  G.api.set('shots', t0.shots + 8);
  G.api.set('hits', t0.hits + 6);
  G.api.spawnCourier(1);
  G.api.hitUfo();
  const st = G.api.tallyStats();
  check(
    st.acc === 88 && st.couriers === 1,
    `tally: counts this wave's accuracy and couriers (7 hits from 8 shots = ${st.acc}%, couriers ${st.couriers})`
  );
  for (const e of G.s.E) e.dead = true;
  let t = 0;
  const seen = new Set();
  while (G.s.stage === 1 && t < 600) {
    const drawn = G.capture(() => G.step());
    t++;
    for (const d of drawn) seen.add(d.s);
  }
  const secs = t / 60;
  check(
    seen.has('WAVE 1 CLEAR') &&
      seen.has('ACCURACY') &&
      seen.has('88%') &&
      [...seen].some(x => /^([1-9]|[1-7]\d|8[0-7])%$/.test(x)) &&
      seen.has('COURIERS'),
    'tally: the panel shows WAVE 1 CLEAR, and accuracy counts up to 88%'
  );
  check(
    G.s.stage === 2 && secs > G.api.TALLY_END - 0.1 && secs < G.api.TALLY_END + 0.3,
    `tally: the next wave starts after the tally (${secs.toFixed(1)} s)`
  );
  const sh = G.api.shields[0],
    n0 = G.s.parts.filter(p => p.glint).length;
  G.api.erode(sh, 12, 7, 3);
  const chips = G.s.parts.filter(p => p.glint);
  check(
    chips.length > n0 && chips.every(p => p.x >= sh.x0 - 1 && p.x <= sh.x0 + 25),
    `shields: a hit chips off sparkling crystal bits (${chips.length - n0})`
  );
  G.api.invade();
  check(G.s.shake >= 1, 'shake: the screen shakes when the hive lands');
  G.secs(1.3);
  check(G.s.shake === 0, 'shake: and settles within about a second');
});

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
