// Tests for Bumper Brawl. Run from the game's folder:   node tests/sim.js
// The shared harness (tools/harness.js at the top of the Retro Vault folder) runs the game's real script from
// ../index.html in Node with a stubbed canvas, DOM, storage and clock, and drives it with keyboard events
// and fake controllers. The game exposes its state through the test hook at the bottom of index.html
// (globalThis.__TEST__.api). Exits with code 1 if any check fails.

const { boot, fakePad, setBtn, coreChecks } = require('../../../tools/harness').forGame(
  require('path').join(__dirname, '..')
);
const A = 0,
  B = 1,
  LEFT = 14,
  RIGHT = 15,
  UP = 12,
  DOWN = 13,
  START = 9,
  SELECT = 8;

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

// Start a 1-player game from the title with the keyboard and wait out the 3-2-1 countdown.
function soloGame(G) {
  G.tap();
  G.secs(0.6);
  G.tap();
  G.secs(2.5);
}
// Start a match from the title with the given pads (first one is host), wait out the countdown.
function padMatch(G, n, opts = {}) {
  const ps = [];
  for (let i = 0; i < n; i++) ps.push(G.plug(i));
  G.step();
  for (const p of ps) G.press(p, A);
  if (opts.cpuSet != null) G.api.set('cpuSet', opts.cpuSet);
  if (opts.winsIdx != null) G.api.set('winsIdx', opts.winsIdx);
  if (opts.crumbleOff) G.api.set('crumbleOff', true);
  G.secs(0.5);
  G.press(ps[0], START);
  G.secs(2.5);
  return ps;
}
const still = G => {
  for (const c of G.s.cars) {
    c.vx = 0;
    c.vy = 0;
  }
};

// The bot drives the player through the real keyboard path, using the game's own computer-driver brain.
function bot(G) {
  const s = G.s,
    P = s.P;
  if (s.mode !== 'play' || !P || P.state !== 'drive') {
    G.release();
    return;
  }
  const i = G.api.cpuInput(P);
  G.key('KeyA', i.x < -0.38);
  G.key('KeyD', i.x > 0.38);
  G.key('KeyW', i.y < -0.38);
  G.key('KeyS', i.y > 0.38);
  if (i.dash) {
    G.key('Space', true);
  } else G.key('Space', false);
}

// 1. Soak: the bot plays the 1-player Gauntlet for 30 simulated minutes.
run('soak', () => {
  const G = boot();
  let games = 0,
    maxStage = 0,
    last = '',
    bonusSeen = false,
    cleared = 0,
    lastStage = 0;
  for (let i = 0; i < 60 * 60 * 30; i++) {
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'play') games++;
      last = s.mode;
    }
    if (s.mode !== 'play') {
      G.release();
      G.key('Space', i % 40 < 2);
      continue;
    }
    if (s.stage > lastStage) {
      if (lastStage) cleared++;
      lastStage = s.stage;
    }
    if (s.stage < lastStage) lastStage = s.stage;
    if (s.bonus) bonusSeen = true;
    maxStage = Math.max(maxStage, s.stage);
    bot(G);
  }
  check(
    games >= 2,
    `soak: 30 simulated minutes with no runtime errors, games end and restart (${games} games)`
  );
  check(
    maxStage >= 4 && bonusSeen,
    `soak: bot clears stages and reaches the bonus stage (best stage ${maxStage}, ${cleared} stages cleared)`
  );
});

// 2. Mode cycle: title -> join -> play -> game over -> results -> title -> join.
run('modes', () => {
  const G = boot();
  const seen = [G.s.mode];
  const note = () => {
    if (seen[seen.length - 1] !== G.s.mode) seen.push(G.s.mode);
  };
  G.tap();
  note();
  G.secs(0.6);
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
  note();
  check(seen.join('>') === 'title>join>play>over>results>title>join', `modes: ${seen.join(' > ')}`);
});

// 3. One controller, one player.
run('controller', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  check(G.s.padMsg > 0, 'controller: connecting shows CONTROLLER READY');
  G.press(pad, START);
  check(
    G.s.mode === 'join' && G.s.players.length === 1 && G.s.players[0].src === 'p0',
    'controller: Start on the title opens the join screen with that controller as P1'
  );
  G.secs(0.5);
  G.press(pad, START);
  check(G.s.mode === 'play' && G.s.solo, 'controller: Start again begins a 1-player game');
  G.api.set('cpuFrozen', true);
  G.api.set('crumbleOff', true);
  G.secs(2.5);
  still(G);
  let x0 = G.s.P.x;
  setBtn(pad, LEFT, true);
  G.step(30);
  setBtn(pad, LEFT, false);
  G.step();
  check(G.s.P.x < x0 - 10, 'controller: d-pad left drives the car left');
  still(G);
  x0 = G.s.P.x;
  pad.axes[0] = 0.9;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(G.s.P.x > x0 + 10, 'controller: left stick right drives the car right');
  still(G);
  G.step();
  x0 = G.s.P.x;
  let y0 = G.s.P.y;
  pad.axes[0] = 0.2;
  pad.axes[1] = -0.2;
  G.step(30);
  pad.axes[0] = pad.axes[1] = 0;
  G.step();
  check(
    Math.abs(G.s.P.x - x0) < 0.01 && Math.abs(G.s.P.y - y0) < 0.01,
    'controller: small stick drift (0.2) is ignored'
  );
  const d0 = G.s.shots;
  G.press(pad, A);
  check(G.s.shots === d0 + 1, 'controller: A dashes');
  G.secs(1.2);
  const d1 = G.s.shots;
  G.press(pad, B);
  check(G.s.shots === d1 + 1, 'controller: B also dashes during play');
  G.press(pad, START);
  const pausedNow = G.s.paused;
  G.press(pad, START);
  check(pausedNow && !G.s.paused, 'controller: Start pauses and resumes');
  G.press(pad, SELECT);
  check(G.s.muted === true, 'controller: Select / Share toggles sound');
  still(G);
  x0 = G.s.P.x;
  setBtn(pad, RIGHT, true);
  G.step(5);
  G.pads.length = 0;
  G.fire('gamepaddisconnected', { gamepad: { index: 0 } });
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.step(30);
  check(
    Math.abs(G.s.P.x - x0) < 6,
    'controller: unplugging while holding a direction stops the car'
  );
  G.pads[0] = pad;
  setBtn(pad, RIGHT, false);
  G.step();
  still(G);
  x0 = G.s.P.x;
  G.key('ArrowLeft', true);
  G.step(30);
  G.key('ArrowLeft', false);
  G.step();
  check(
    G.s.P.x < x0 - 10,
    'controller: the keyboard still drives a solo game alongside a controller'
  );
});

// 4. Up to four controllers: joining, leaving, one car each.
run('multiplayer: four controllers', () => {
  const G = boot();
  const ps = [0, 1, 2, 3].map(i => G.plug(i));
  G.step();
  G.press(ps[0], A);
  check(G.s.mode === 'join', 'multi: A on controller 1 opens the join screen');
  G.press(ps[1], A);
  G.press(ps[2], A);
  G.press(ps[3], A);
  check(
    G.s.players.map(p => p.src + ':' + p.slot).join(',') === 'p0:0,p1:1,p2:2,p3:3',
    'multi: four controllers join as P1-P4'
  );
  G.press(ps[1], B);
  check(
    G.s.players.length === 3 && !G.s.players.some(p => p.slot === 1),
    'multi: B leaves the join screen and frees that slot'
  );
  G.press(ps[1], A);
  check(
    G.s.players.length === 4 && G.s.players.find(p => p.src === 'p1').slot === 1,
    'multi: rejoining takes the free slot back'
  );
  G.press(ps[2], START);
  check(
    G.s.mode === 'play' &&
      !G.s.solo &&
      G.s.cars.length === 4 &&
      G.s.cars.every(c => c.ctrl !== 'cpu'),
    "multi: any joined player's Start begins a 4-player brawl with no computer cars"
  );
  G.api.set('crumbleOff', true);
  G.secs(2.5);
  still(G);
  for (let i = 0; i < 4; i++) {
    const before = G.s.cars.map(c => [c.x, c.y]);
    setBtn(ps[i], i % 2 ? RIGHT : LEFT, true);
    G.step(25);
    setBtn(ps[i], i % 2 ? RIGHT : LEFT, false);
    G.step();
    const moved = G.s.cars.map((c, k) => Math.hypot(c.x - before[k][0], c.y - before[k][1]));
    const mine = G.api.carOf(i),
      idx = G.s.cars.indexOf(mine);
    check(
      moved[idx] > 8 && moved.every((m, k) => k === idx || m < 0.5),
      `multi: controller ${i + 1} drives only P${i + 1}'s car`
    );
    still(G);
  }
  const before = G.s.cars.map(c => c.pl.dashes);
  G.press(ps[3], A);
  check(
    G.s.cars.map(c => c.pl.dashes - before[G.s.cars.indexOf(c)]).join() ===
      G.s.cars.map(c => (c.slot === 3 ? 1 : 0)).join(),
    "multi: controller 4's A dashes only P4's car"
  );
  G.pads[2] = null;
  G.fire('gamepaddisconnected', { gamepad: { index: 2 } });
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.secs(2);
  check(
    G.s.mode === 'play',
    'multi: after a controller is unplugged mid-match, the others can play on'
  );
  G.pads[2] = ps[2];
  G.step();
  still(G);
  const c2 = G.api.carOf(2),
    x2 = c2.x;
  setBtn(ps[2], RIGHT, true);
  G.step(25);
  setBtn(ps[2], RIGHT, false);
  G.step();
  check(
    c2.state !== 'drive' || c2.x > x2 + 8,
    'multi: plugging it back in gives that player their car back'
  );
});

// 5. Two players on one keyboard, plus computer rivals.
run('multiplayer: split keyboard', () => {
  const G = boot();
  G.tap('Space');
  G.tap('ShiftRight');
  check(
    G.s.players.map(p => p.src).join() === 'kA,kB',
    'keyboard: Space joins WASD player, Right Shift joins arrows player'
  );
  G.api.set('cpuSet', 2);
  G.tap('Enter');
  check(
    G.s.mode === 'play' &&
      G.s.cars.length === 4 &&
      G.s.cars.filter(c => c.ctrl === 'cpu').length === 2,
    'keyboard: Enter starts; NORMAL computer rivals fill the empty slots'
  );
  G.api.set('crumbleOff', true);
  G.api.set('cpuFrozen', true);
  G.secs(2.5);
  still(G);
  const a = G.api.carOf(0),
    b = G.api.carOf(1);
  let ax = a.x,
    bx = b.x;
  G.key('KeyD', true);
  G.step(25);
  G.key('KeyD', false);
  G.step();
  check(a.x > ax + 8 && Math.abs(b.x - bx) < 0.5, 'keyboard: WASD drives only P1');
  still(G);
  ax = a.x;
  bx = b.x;
  G.key('ArrowLeft', true);
  G.step(25);
  G.key('ArrowLeft', false);
  G.step();
  check(b.x < bx - 8 && Math.abs(a.x - ax) < 0.5, 'keyboard: arrows drive only P2');
  const da = a.pl.dashes,
    db = b.pl.dashes;
  G.tap('ShiftRight');
  check(b.pl.dashes === db + 1 && a.pl.dashes === da, 'keyboard: Right Shift dashes only P2');
  G.tap('Space');
  check(a.pl.dashes === da + 1, 'keyboard: Space dashes only P1');
});

// 6. Host settings on the join screen, and CPU rivals off.
run('multiplayer: settings', () => {
  const G = boot();
  const p0 = G.plug(0),
    p1 = G.plug(1);
  G.step();
  G.press(p0, A);
  G.press(p1, A);
  G.secs(0.5);
  const c0 = G.s.cpuSet;
  G.press(p0, RIGHT, 3);
  check(G.s.cpuSet === (c0 + 1) % 4, 'settings: host d-pad right changes CPU RIVALS');
  const w0 = G.s.winsNeed;
  G.press(p1, DOWN, 3);
  G.press(p1, RIGHT, 3);
  check(G.s.winsNeed === w0, 'settings: only the host can change settings');
  G.press(p0, DOWN, 3);
  G.press(p0, LEFT, 3);
  check(
    G.s.winsNeed === 3,
    `settings: host down then left sets WINS NEEDED to 3 (got ${G.s.winsNeed})`
  );
  G.api.set('cpuSet', 0);
  G.press(p0, A);
  check(
    G.s.mode === 'play' && G.s.cars.length === 2,
    'settings: with CPU RIVALS OFF, two players get a 1-on-1'
  );
});

// 7. A full match: first to 3 wins takes it, results, rematch keeps the same players.
run('multiplayer: match flow', () => {
  const G = boot();
  const ps = padMatch(G, 2, { cpuSet: 0, winsIdx: 0, crumbleOff: true });
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 60 * 5 && G.s.phase !== 'fight'; i++) G.step();
    const loser = G.api.carOf(1);
    loser.x = 2;
    loser.y = 2;
    G.step(3);
    for (let i = 0; i < 60 * 5 && G.s.phase === 'end'; i++) G.step();
  }
  check(
    G.s.mode === 'over' && G.s.champ && G.s.champ.slot === 0 && G.s.champ.wins === 3,
    'match: P1 wins 3 rounds and is crowned champion'
  );
  for (let i = 0; i < 60 * 10 && G.s.mode !== 'results'; i++) G.step();
  check(G.s.mode === 'results', 'match: champion screen moves on to the final standings');
  G.secs(1.2);
  G.press(ps[1], A);
  check(
    G.s.mode === 'join' && G.s.players.length === 2,
    'match: A on the standings is a rematch with the same players'
  );
});

// 8. Rounds always end: with nobody touching anything, the floor crumbles away.
run('signature: crumbling floor', () => {
  const G = boot();
  padMatch(G, 2, { cpuSet: 0 });
  const full = G.s.solid;
  G.secs(15);
  check(
    G.s.solid < full * 0.95,
    `crumble: floor tiles fall away during a round (${full} -> ${G.s.solid})`
  );
  const r0 = G.s.round;
  let t = 0;
  while (G.s.round === r0 && G.s.mode === 'play' && t < 60 * 90) {
    G.step();
    t++;
  }
  check(
    G.s.round > r0 || G.s.mode !== 'play',
    `crumble: a round with two idle players still ends (${(t / 60).toFixed(0)} s)`
  );
});

// 9. Ramming physics: a dash hits harder than a plain bump, and a HEAVY car barely moves.
run('signature: ramming', () => {
  const push = (dash, heavy) => {
    const G = boot();
    soloGame(G);
    G.api.set('cpuFrozen', true);
    G.api.set('crumbleOff', true);
    G.secs(0.3);
    const me = G.s.P,
      cpu = G.s.cars[1];
    Object.assign(me, { x: G.api.CX - 40, y: G.api.CY, vx: 0, vy: 0, ang: 0, dashCd: 0 });
    Object.assign(cpu, { x: G.api.CX, y: G.api.CY, vx: 0, vy: 0, heavyT: heavy ? 10 : 0 });
    G.key('KeyD', true);
    G.step(20);
    if (dash) G.tap('Space');
    for (let i = 0; i < 60 && Math.hypot(me.x - cpu.x, me.y - cpu.y) > 14; i++) G.step();
    G.step(2);
    G.key('KeyD', false);
    return Math.hypot(cpu.vx, cpu.vy);
  };
  const bump = push(false, false),
    ram = push(true, false),
    heavy = push(true, true);
  check(
    bump > 30 && ram > bump * 1.8,
    `ramming: a dash ram launches the target much harder than a bump (${bump.toFixed(0)} vs ${ram.toFixed(0)} px/s)`
  );
  check(
    heavy < ram * 0.6,
    `ramming: a HEAVY car shrugs off the same ram (${heavy.toFixed(0)} px/s)`
  );
});

// 10. Falling off and knockout credit.
run('signature: knockouts', () => {
  const G = boot();
  soloGame(G);
  G.api.set('cpuFrozen', true);
  G.api.set('crumbleOff', true);
  G.secs(0.3);
  const me = G.s.P,
    cpu = G.s.cars[1],
    sc = G.s.score;
  // Park the CPU near the right edge and ram it off.
  const T = G.api.T;
  let ex = G.api.CX;
  while (G.api.solidAt(ex + T, G.api.CY)) ex += T;
  Object.assign(cpu, { x: ex - 2, y: G.api.CY, vx: 0, vy: 0 });
  Object.assign(me, { x: ex - 34, y: G.api.CY, vx: 0, vy: 0, ang: 0, dashCd: 0 });
  G.key('KeyD', true);
  G.step(10);
  G.tap('Space');
  for (let i = 0; i < 120 && cpu.state === 'drive'; i++) G.step();
  G.key('KeyD', false);
  check(cpu.state !== 'drive', 'knockout: a car rammed over the edge falls');
  check(
    me.pl.kos === 1 && G.s.score >= sc + 500,
    'knockout: the rammer gets the KO and 500 points'
  );
  for (let i = 0; i < 60 * 4 && G.s.phase !== 'end'; i++) {
    G.key('KeyA', me.x > G.api.CX);
    G.step();
  }
  G.key('KeyA', false);
  check(G.s.endRes === 'win', 'knockout: last car on the floor clears the stage');
  for (let i = 0; i < 60 * 4 && G.s.stage === 1; i++) G.step();
  check(G.s.stage === 2 && G.s.cars.length === 3, 'knockout: stage 2 brings two computer cars');
});

// 11. Lives: falling costs a car and replays the stage; an extra car comes at 20000.
run('solo: lives', () => {
  const G = boot();
  soloGame(G);
  G.api.set('crumbleOff', true);
  const l0 = G.s.lives;
  G.api.killPlayer();
  for (let i = 0; i < 60 * 5 && G.s.phase !== 'count'; i++) G.step();
  check(
    G.s.lives === l0 - 1 && G.s.stage === 1 && G.s.mode === 'play',
    'lives: falling off costs a car and replays the same stage'
  );
  G.api.set('score', 19990);
  const l1 = G.s.lives;
  G.secs(2.5);
  const me = G.s.P,
    cpu = G.s.cars[1];
  Object.assign(cpu, { x: 2, y: 2 });
  G.step(3);
  check(G.s.lives === l1 + 1, 'lives: passing 20000 awards a bonus car');
});

// 12. Power-ups.
run('signature: power-ups', () => {
  const G = boot();
  soloGame(G);
  G.api.set('cpuFrozen', true);
  G.api.set('crumbleOff', true);
  G.api.set('powT', 999);
  G.secs(0.3);
  const me = G.s.P,
    cpu = G.s.cars[1];
  Object.assign(me, { x: G.api.CX - 10, y: G.api.CY, vx: 0, vy: 0 });
  Object.assign(cpu, { x: G.api.CX + 25, y: G.api.CY, vx: 0, vy: 0 });
  G.api.spawnPow('shock', me.x, me.y);
  G.step(2);
  check(
    cpu.vx > 120 && G.s.pows.length === 0,
    `power-ups: SHOCK blasts nearby cars away (${cpu.vx.toFixed(0)} px/s)`
  );
  still(G);
  G.api.applyPow(cpu, 'woozy');
  const x0 = me.x;
  me.vx = 0;
  G.key('KeyD', true);
  G.step(20);
  G.key('KeyD', false);
  check(me.x < x0 - 5, 'power-ups: WOOZY from a rival reverses your steering');
  me.woozyT = 0;
  G.api.applyPow(me, 'turbo');
  G.tap('Space');
  G.step(25);
  const d = me.pl.dashes;
  G.tap('Space');
  check(me.pl.dashes === d + 1, 'power-ups: TURBO lets you dash again almost at once');
  G.api.applyPow(me, 'heavy');
  check(me.heavyT > 5, 'power-ups: HEAVY makes your car heavy for 6 seconds');
  let got = false;
  for (let a = 0; a < 5 && !got; a++) {
    const H = boot();
    soloGame(H);
    H.api.set('powT', 0);
    H.step(2);
    got = H.s.pows.length === 1 && H.api.solidAt(H.s.pows[0].x, H.s.pows[0].y);
  }
  check(got, 'power-ups: they appear on solid floor during a round');
});

// 13. Bumper posts and the bonus stage.
run('signature: bumpers and bonus', () => {
  const G = boot();
  soloGame(G);
  G.api.set('crumbleOff', true);
  G.api.set('cpuFrozen', true);
  G.api.set('stage', 2);
  G.api.nextStage(false);
  G.secs(2.5);
  check(
    G.s.stage === 3 && G.s.bumpers.length > 0,
    `bumpers: stage 3 has bumper posts (${G.s.bumpers.length})`
  );
  const bp = G.s.bumpers[0],
    me = G.s.P;
  Object.assign(me, { x: bp.x - 20, y: bp.y, vx: 60, vy: 0 });
  G.key('KeyD', true);
  for (let i = 0; i < 40 && me.vx > 0; i++) G.step();
  G.key('KeyD', false);
  check(
    me.vx < -60,
    `bumpers: driving into a post bounces you back hard (${me.vx.toFixed(0)} px/s)`
  );
  G.api.set('stage', 3);
  G.api.nextStage(false);
  G.secs(2.5);
  const pins = G.s.cars.filter(c => c.ctrl === 'pin');
  check(G.s.bonus && pins.length === 8, 'bonus: stage 4 is the PIN PARTY with 8 pins');
  const sc = G.s.score;
  pins[0].x = 2;
  pins[0].y = 2;
  G.step(3);
  check(G.s.score === sc + 300, 'bonus: every pin off the edge is worth 300');
  for (let i = 0; i < 60 * 25 && G.s.stage === 4; i++) G.step();
  check(G.s.stage === 5, 'bonus: the bonus stage ends after 20 seconds and play moves on');
});

// 14. Arena layouts: spawns on solid floor, every tile reachable, bumpers clear of spawns.
run('arenas', () => {
  const G = boot();
  soloGame(G);
  const names = new Set();
  let ok = true,
    why = '';
  for (let st = 1; st <= 12; st++) {
    if (st % 4 === 0) continue;
    G.api.set('stage', st - 1);
    G.api.nextStage(false);
    const s = G.s;
    names.add(s.arena);
    const T = G.api.T,
      solid = [];
    for (let y = 28 + 6; y < 240; y += T)
      for (let x = 34 + 6; x < 320; x += T) if (G.api.solidAt(x, y)) solid.push(x + ',' + y);
    const set = new Set(solid),
      seen = new Set(),
      q = [Math.round(s.P.x) + ',' + Math.round(s.P.y)];
    if (!set.has(q[0])) {
      ok = false;
      why = `${s.arena}: player spawn ${q[0]} not on a tile centre`;
      break;
    }
    while (q.length) {
      const k = q.pop();
      if (seen.has(k) || !set.has(k)) continue;
      seen.add(k);
      const [x, y] = k.split(',').map(Number);
      q.push(`${x + T},${y}`, `${x - T},${y}`, `${x},${y + T}`, `${x},${y - T}`);
    }
    if (seen.size !== set.size) {
      ok = false;
      why = `${s.arena}: ${set.size - seen.size} tiles unreachable`;
      break;
    }
    if (s.cars.some(c => !G.api.solidAt(c.x, c.y))) {
      ok = false;
      why = `${s.arena}: a car spawns over a hole`;
      break;
    }
    const pos = s.cars.map(c => Math.round(c.x) + ',' + Math.round(c.y));
    if (new Set(pos).size !== pos.length) {
      ok = false;
      why = `${s.arena}: two cars share a spawn`;
      break;
    }
    if (s.bumpers.some(b => s.cars.some(c => Math.hypot(c.x - b.x, c.y - b.y) < 20))) {
      ok = false;
      why = `${s.arena}: bumper on a spawn`;
      break;
    }
  }
  check(
    ok && names.size === 5,
    `arenas: all 5 layouts have solid, connected floors and clear spawns${why ? ' - ' + why : ''}`
  );
});

// 15. Computer drivers: they hunt you down without often driving themselves off (under 1 in 4 car-rounds).
run('computer drivers', () => {
  let won = 0,
    selfFalls = 0;
  const R = 12;
  for (let a = 0; a < R; a++) {
    const G = boot();
    soloGame(G);
    G.api.set('crumbleOff', true);
    // Stage 5 (narrow bridges of FOUR ISLES, skill .53) and stage 7 (NEON DISC with bumpers, skill .67): three computer cars each.
    G.api.set('stage', a % 2 ? 6 : 4);
    G.api.nextStage(false);
    G.secs(2.5);
    const cpus = G.s.cars.slice(1);
    for (let i = 0; i < 60 * 30 && G.s.P.state === 'drive'; i++) G.step();
    if (G.s.P.state !== 'drive') won++;
    selfFalls += cpus.filter(c => c.state !== 'drive' && c.selfFall).length;
  }
  check(
    won >= R - 1,
    `computer drivers: they knock an idle player off within 30 s (${won} of ${R})`
  );
  check(
    selfFalls <= (R * 3) / 4,
    `computer drivers: they rarely drive off on their own (${selfFalls} self-falls in ${R * 3} car-rounds)`
  );
});

// 16. Couch soak: four controllers mashing randomly for 10 minutes, matches finish.
run('multiplayer soak', () => {
  const G = boot();
  const ps = padMatch(G, 4, { winsIdx: 0 });
  let matches = 0,
    lastMode = '';
  for (let i = 0; i < 60 * 60 * 10; i++) {
    for (const p of ps) {
      if (i % 20 === 0) {
        p.axes[0] = Math.random() * 2 - 1;
        p.axes[1] = Math.random() * 2 - 1;
      }
      setBtn(p, A, Math.random() < 0.05);
    }
    G.step();
    const m = G.s.mode;
    if (m !== lastMode) {
      if (m === 'over') matches++;
      lastMode = m;
    }
    if (m === 'join') {
      setBtn(ps[0], A, false);
      G.step();
      G.secs(0.5);
      G.press(ps[0], START);
    }
  }
  check(
    matches >= 2,
    `multi soak: 10 minutes of 4-controller chaos, no errors, ${matches} matches finished`
  );
});

// Shared vault-core checks (same in every game): sound setting, controllers, preview mode, vault link.
// MAGNET and SHIELD.
run('power-ups: magnet and shield', () => {
  const G = boot();
  soloGame(G);
  G.api.set('cpuFrozen', true);
  G.api.set('crumbleOff', true);
  G.api.set('powT', 999);
  G.secs(0.3);
  const me = G.s.P,
    cpu = G.s.cars[1],
    CX = G.api.CX,
    CY = G.api.CY;
  Object.assign(me, { x: CX - 30, y: CY, vx: 0, vy: 0 });
  Object.assign(cpu, { x: CX + 40, y: CY, vx: 0, vy: 0 });
  G.api.spawnPow('magnet', me.x, me.y);
  G.step(2);
  const d0 = 70;
  G.step(30);
  const d1 = Math.hypot(cpu.x - me.x, cpu.y - me.y);
  check(
    me.magT > 4 && d1 < d0 - 10,
    `power-ups: MAGNET pulls a rival in (70 px apart, ${d1.toFixed(0)} px after half a second)`
  );
  me.magT = 0;
  still(G);
  G.secs(1);
  const far = G.api.solidAt(CX + 200, CY);
  Object.assign(cpu, { x: CX, y: CY + 60, vx: 0, vy: 0 });
  G.api.applyPow(me, 'shield');
  Object.assign(me, { x: CX, y: CY, vx: 0, vy: 0 });
  G.step(2);
  me.vx = 400;
  G.step(40);
  still(G);
  G.step(10);
  check(
    !far && me.state === 'drive' && me.shieldT <= 0 && G.api.solidAt(me.x, me.y),
    'power-ups: SHIELD bounces you back the first time you would fall off'
  );
  me.vx = 400;
  G.step(60);
  check(me.state !== 'drive', 'power-ups: ...but only once');
});

// King of the hill: a party mode for 2-4.
run('king of the hill', () => {
  const G = boot();
  const ps = [G.plug(0), G.plug(1)];
  G.step();
  G.press(ps[0], A);
  G.press(ps[1], A);
  G.secs(0.5);
  G.press(ps[0], DOWN, 3);
  G.press(ps[0], DOWN, 3);
  G.press(ps[0], RIGHT, 3);
  check(G.api.hillOf().on, 'hill: the host picks GAME: HILL on the join screen');
  G.api.set('cpuSet', 0);
  G.press(ps[0], START);
  G.secs(2.6);
  const H = G.api.hillOf(),
    [c0, c1] = G.s.cars;
  check(
    G.s.phase === 'fight' && !['HALO RING', 'FOUR ISLES'].includes(G.s.arena),
    `hill: the round starts on an arena with a solid middle (${G.s.arena})`
  );
  const solid0 = G.s.solid;
  Object.assign(c0, { x: H.CX, y: H.CY, vx: 0, vy: 0 });
  Object.assign(c1, { x: H.CX + 6, y: H.CY, vx: 0, vy: 0 });
  G.secs(1);
  check(c0.held === 0 && c1.held === 0, 'hill: two cars in the middle - nobody scores');
  c1.x = 2;
  G.step(2);
  check(c1.state !== 'drive', 'hill: pushed off, a car falls...');
  G.secs(2.6);
  check(
    c1.state === 'drive' && G.api.solidAt(c1.x, c1.y),
    '...and comes back on the floor a moment later'
  );
  Object.assign(c1, { x: H.CX + 60, y: H.CY, vx: 0, vy: 0 });
  Object.assign(c0, { x: H.CX, y: H.CY, vx: 0, vy: 0 });
  for (let i = 0; i < 60 * 12 && G.s.phase === 'fight'; i++) {
    c0.vx = c0.vy = 0;
    c0.x = H.CX;
    c0.y = H.CY;
    G.step();
  }
  check(
    G.s.phase === 'end' && G.s.roster[0].wins === 1 && c0.held >= H.HILL_WIN,
    `hill: holding the middle alone for ${H.HILL_WIN} seconds wins the round`
  );
  check(G.s.solid === solid0, 'hill: the floor does not crumble in this mode');
  // computer drivers head for the middle
  const C = boot();
  const qs = [C.plug(0), C.plug(1)];
  C.step();
  C.press(qs[0], A);
  C.press(qs[1], A);
  C.secs(0.5);
  C.api.set('hill', true);
  C.api.set('cpuSet', 3);
  C.press(qs[0], START);
  C.secs(2.6);
  let inHill = 0;
  for (let i = 0; i < 60 * 20 && C.s.mode === 'play'; i++) {
    C.step();
    if (C.s.cars.some(c => c.pl.cpu && C.api.inHill(c))) inHill++;
  }
  check(
    inHill > 60 * 4,
    `hill: computer drivers fight for the middle (one was in it ${(inHill / 60).toFixed(0)} of 20 s; ${C.s.arena}, ${C.s.mode}/${C.s.phase}, ${C.s.cars.length} cars, hill ${C.api.hillOf().on})`
  );
});

run('core', () =>
  coreChecks(boot, check, {
    start: G => {
      G.tap();
      G.secs(0.6);
      G.tap();
      G.secs(2.5);
    },
    previewScore: P => P.s.score
  })
);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
