// Tests for Cornered. Run from the game's folder:   node tests/sim.js
// The shared harness (tools/harness.js at the top of the Retro Vault folder) runs the game's real script from
// ../index.html in Node with a stubbed canvas, DOM, storage and clock, and drives it with keyboard events
// and fake controllers. The game exposes its state through the test hook at the bottom of index.html
// (globalThis.__TEST__.api). Exits with code 1 if any check fails.

const { boot, setBtn, coreChecks } = require('../../../tools/harness').forGame(
  require('path').join(__dirname, '..')
);
const A = 0,
  B = 1,
  LEFT = 14,
  RIGHT = 15,
  START = 9;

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
function soloGame(G, quiet) {
  G.tap();
  G.secs(0.6);
  G.tap();
  if (quiet) {
    G.api.set('cpuFrozen', true);
    G.api.set('closeOff', true);
  }
  G.secs(2.4);
}
// Start a match from the title with the given pads (first one is host), wait out the countdown.
function padMatch(G, n, opts = {}) {
  const ps = [];
  for (let i = 0; i < n; i++) ps.push(G.plug(i));
  G.step();
  for (const p of ps) G.press(p, A);
  if (opts.cpuSet != null) G.api.set('cpuSet', opts.cpuSet);
  if (opts.mapSet != null) G.api.set('mapSet', opts.mapSet);
  G.secs(0.5);
  G.press(ps[0], START);
  if (opts.quiet) {
    G.api.set('cpuFrozen', true);
    G.api.set('closeOff', true);
  }
  G.secs(2.4);
  return ps;
}
const K = boot().api.K;
const put = (G, u, c, r) => {
  const [x, y] = G.api.tileC(r * K.C + c);
  u.x = x;
  u.y = y;
  u.roll = 0;
};
const others = (G, keep) => {
  for (const u of G.s.units) if (!keep.includes(u)) u.state = 'dead';
};
const openCells = G => {
  const g = G.api.grid(),
    out = [];
  for (let i = 0; i < g.length; i++)
    if (!g[i]) {
      const [x, y] = G.api.tileC(i);
      if (!G.api.boxHit(x, y)) out.push(i);
    }
  return out;
};
// The soak bot drives P1 with a fake controller (left stick, right stick, A, B), using the game's own computer-player brain.
function padBot(G, pad, st) {
  const s = G.s,
    P = s.P;
  if (s.mode !== 'play' || !P || P.state !== 'alive' || s.phase !== 'fight') {
    pad.axes[0] = pad.axes[1] = pad.axes[2] = pad.axes[3] = 0;
    setBtn(pad, A, false);
    setBtn(pad, B, false);
    return;
  }
  const i = G.api.cpuInput(P);
  pad.axes[0] = i.mx;
  pad.axes[1] = i.my;
  pad.axes[2] = Math.cos(i.aimA);
  pad.axes[3] = Math.sin(i.aimA);
  const f = i.fire && !st.f;
  setBtn(pad, A, f);
  st.f = f;
  const r = i.roll && !st.r;
  setBtn(pad, B, r);
  st.r = r;
}

// 1. Soak: the bot plays the 1-player ladder for 30 simulated minutes on a controller.
run('soak', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  const st = {};
  let games = 0,
    last = '',
    maxStage = 0,
    rounds = 0,
    lastR = '',
    lens = [],
    maps = new Set(),
    kos = 0,
    rw = 0; // the bot's best game (the one in progress when the soak ends may have only just started)
  for (let i = 0; i < 60 * 60 * 30; i++) {
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'play') games++;
      last = s.mode;
    }
    if (s.mode !== 'play') {
      padBot(G, pad, st);
      setBtn(pad, A, i % 40 < 2);
      continue;
    }
    maxStage = Math.max(maxStage, s.stage);
    maps.add(s.map);
    if (s.roster && s.roster[0]) {
      kos = Math.max(kos, s.roster[0].kos);
      rw = Math.max(rw, s.roster[0].rw);
    }
    const k = s.stage + '/' + s.round + '/' + s.phase;
    if (k !== lastR) {
      if (s.phase === 'end') {
        rounds++;
        lens.push(s.fightT);
      }
      lastR = k;
    }
    padBot(G, pad, st);
  }
  lens.sort((a, b) => a - b);
  check(
    games >= 2,
    `soak: 30 simulated minutes with no runtime errors, games end and restart (${games} games, ${rounds} rounds)`
  );
  check(
    kos > 0 && rw > 0 && maxStage >= 1,
    `soak: the bot scores knockouts and wins rounds on the controller (best game: ${kos} KOs, ${rw} rounds won; best match ${maxStage})`
  );
  check(maps.size === 2, `soak: rounds take turns between both maps (${[...maps].join(', ')})`);
  check(
    lens[lens.length >> 1] > 3 && lens[lens.length >> 1] < 40,
    `soak: rounds last a sensible time (median ${lens[lens.length >> 1].toFixed(1)} s, longest ${lens[lens.length - 1].toFixed(0)} s)`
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
  G.api.set('cpuFrozen', true);
  note();
  G.secs(4);
  note();
  const s = G.s,
    rival = s.units.find(u => u.pl.cpu);
  rival.pl.wins = 4;
  for (const u of s.units) if (u !== rival) G.api.ko(u, null, 'shot');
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
  G.api.set('closeOff', true);
  G.secs(2.4);
  const P = G.s.P;
  put(G, P, 10, 9);
  let x0 = P.x;
  pad.axes[0] = 0.9;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(
    P.x > x0 + 15 && Math.abs(Math.cos(P.aim) - 1) < 0.01,
    'controller: left stick right walks right and aims right'
  );
  x0 = P.x;
  setBtn(pad, LEFT, true);
  G.step(20);
  setBtn(pad, LEFT, false);
  G.step();
  check(P.x < x0 - 10, 'controller: d-pad left walks left');
  x0 = P.x;
  let y0 = P.y;
  pad.axes[0] = 0.2;
  pad.axes[1] = -0.2;
  G.step(30);
  pad.axes[0] = pad.axes[1] = 0;
  G.step();
  check(
    Math.abs(P.x - x0) < 0.01 && Math.abs(P.y - y0) < 0.01,
    'controller: small stick drift (0.2) is ignored'
  );
  pad.axes[2] = 0;
  pad.axes[3] = 1;
  G.step(5);
  check(
    Math.abs(Math.sin(P.aim) - 1) < 0.01 && Math.abs(P.x - x0) < 0.01,
    'controller: right stick aims (down) without moving'
  );
  pad.axes[0] = 0.9;
  G.step(20);
  pad.axes[0] = 0;
  check(
    Math.abs(Math.sin(P.aim) - 1) < 0.01 && P.x > x0 + 5,
    'controller: walking right while the right stick aims down keeps the aim down (twin-stick)'
  );
  pad.axes[2] = pad.axes[3] = 0;
  G.step();
  const s0 = G.s.shots;
  G.press(pad, A);
  check(G.s.shots === s0 + 1 && G.s.bullets.length >= 1, 'controller: A fires');
  G.secs(0.3);
  G.press(pad, 7);
  check(G.s.shots === s0 + 2, 'controller: the right trigger fires too');
  G.s.bullets.length = 0; // (shots fired straight at a wall come back at you)
  G.secs(2);
  put(G, P, 10, 9);
  P.aim = 0;
  x0 = P.x;
  G.press(pad, B);
  const rolled = P.roll > 0;
  G.secs(0.4);
  check(
    rolled && P.x > x0 + 25 && G.s.roster[0].rolls === 1,
    `controller: B dodge-rolls (${(P.x - x0).toFixed(0)} px in 0.4 s)`
  );
  G.press(pad, 4);
  check(
    G.s.roster[0].rolls === 1,
    'controller: the roll has a cooldown (an instant second roll does nothing)'
  );
  G.secs(1.4);
  G.press(pad, 4);
  check(G.s.roster[0].rolls === 2, 'controller: the left shoulder rolls once the cooldown is over');
  G.press(pad, START);
  check(G.s.paused, 'controller: Start pauses');
  G.press(pad, A);
  check(!G.s.paused, 'controller: A resumes');
  G.secs(1);
  x0 = P.x;
  pad.axes[0] = 1;
  G.step(5);
  G.unplug(0);
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.step(20);
  const x1 = P.x;
  G.step(20);
  check(
    Math.abs(P.x - x1) < 0.01,
    'controller: unplugging mid-move stops the gunner (no stuck input)'
  );
  G.key('KeyD', true);
  G.step(20);
  G.key('KeyD', false);
  G.step();
  check(P.x > x1 + 8, 'controller: the keyboard still works with or after a controller');
});

// 4. Keyboard: aim the way you move, hold Shift to turn on the spot; two players can share the keyboard.
run('keyboard', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  put(G, P, 10, 9);
  let x0 = P.x,
    y0 = P.y;
  G.key('KeyS', true);
  G.step(20);
  G.key('KeyS', false);
  G.step();
  check(
    P.y > y0 + 10 && Math.abs(Math.sin(P.aim) - 1) < 0.01,
    'keyboard: S walks down and aims down'
  );
  y0 = P.y;
  G.key('ShiftLeft', true);
  G.key('KeyD', true);
  G.step(20);
  G.key('KeyD', false);
  G.step();
  check(
    Math.abs(P.x - x0) < 0.01 && Math.abs(P.y - y0) < 0.01 && Math.abs(Math.cos(P.aim) - 1) < 0.01,
    'keyboard: holding Left Shift, D turns to aim right without moving'
  );
  G.key('KeyW', true);
  G.key('KeyD', true);
  G.step(3);
  G.key('KeyW', false);
  G.key('KeyD', false);
  G.key('ShiftLeft', false);
  G.step();
  check(
    Math.abs(P.aim + Math.PI / 4) < 0.01,
    'keyboard: two keys together aim diagonally (up-right)'
  );
  const s0 = G.s.shots;
  G.tap('Space');
  check(G.s.shots === s0 + 1, 'keyboard: Space fires');
  G.secs(0.3);
  G.tap('KeyE');
  check(G.s.roster[0].rolls === 1, 'keyboard: E dodge-rolls');
  // two keyboard players
  const H = boot();
  H.tap('Space');
  H.step();
  H.tap('Slash');
  H.api.set('cpuSet', 0);
  H.secs(0.5);
  H.tap('Enter');
  H.api.set('closeOff', true);
  H.secs(2.4);
  const [a, b] = H.s.units;
  check(
    H.s.units.length === 2 && a.ctrl === 'kA' && b.ctrl === 'kB',
    'keyboard: WASD and arrows join as two players and start a match'
  );
  put(H, a, 10, 9);
  put(H, b, 27, 14);
  const ax = a.x,
    bx = b.x;
  H.key('KeyD', true);
  H.step(20);
  H.key('KeyD', false);
  check(a.x > ax + 10 && b.x === bx, 'keyboard: D moves only the WASD player');
  H.key('ArrowLeft', true);
  H.step(20);
  H.key('ArrowLeft', false);
  H.step();
  check(b.x < bx - 10 && a.x < ax + 30, 'keyboard: the left arrow moves only the arrows player');
  H.tap('Slash');
  check(
    H.s.roster[1].shots === 1 && H.s.roster[0].shots === 0,
    'keyboard: / fires for the arrows player only'
  );
});

// 5. Signature: one hit knocks you out; last one standing wins the round.
run('one hit', () => {
  const G = boot();
  soloGame(G, true);
  const s = G.s,
    P = s.P,
    rival = s.units.find(u => u.pl.cpu);
  put(G, P, 8, 9);
  put(G, rival, 14, 9);
  check(G.api.los(P.x, P.y, rival.x, rival.y), 'one hit: (setup) the rival is in plain sight');
  const sc = s.score;
  G.api.shoot(P, 0);
  G.secs(0.6);
  check(
    rival.state === 'dead' && G.s.roster[0].kos === 1 && G.s.score === sc + 200,
    'one hit: a single shot knocks a rival out (+200)'
  );
  for (const u of G.s.units) if (u !== P && u.state === 'alive') G.api.ko(u, null, 'shot');
  G.step(2);
  check(
    G.s.phase === 'end' && G.s.endWin === P && G.s.roster[0].wins === 1 && G.s.score === sc + 700,
    'one hit: the last one standing wins the round (+500)'
  );
  G.secs(3);
  check(
    G.s.phase === 'count' && G.s.round === 2 && G.s.units.every(u => u.state === 'alive'),
    'one hit: the next round starts with everyone back in their corners'
  );
});

// 6. Signature: walls and pillars stop bullets; bullets bounce once, then stop; bank shots go round corners.
run('walls and bounces', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    rival = G.s.units.find(u => u.pl.cpu);
  others(G, [P, rival]);
  const cells = openCells(G);
  // a pair hidden from each other by a wall, where the straight shot misses even after its bounce
  let pair = null;
  for (const i of cells) {
    for (const j of cells) {
      const [x0, y0] = G.api.tileC(i),
        [x1, y1] = G.api.tileC(j),
        d = Math.hypot(x1 - x0, y1 - y0);
      if (d < 30 || d > 70 || G.api.los(x0, y0, x1, y1)) continue;
      const a = Math.atan2(y1 - y0, x1 - x0);
      if (G.api.traceShot(x0, y0, a, { x: x1, y: y1 }, { x: x0, y: y0 }) === 0) {
        pair = [i, j, a];
        break;
      }
    }
    if (pair) break;
  }
  P.x = G.api.tileC(pair[0])[0];
  P.y = G.api.tileC(pair[0])[1];
  rival.x = G.api.tileC(pair[1])[0];
  rival.y = G.api.tileC(pair[1])[1];
  G.api.shoot(P, pair[2]);
  G.secs(2);
  check(
    rival.state === 'alive' && G.s.bullets.length === 0,
    'walls: a wall between two gunners stops the shot'
  );
  // straight into the outer wall: bounces once, flies back across the arena, and stops at the next wall
  put(G, P, 10, 1);
  put(G, rival, 30, 22);
  G.secs(1.7);
  const b = G.api.bullet(P.x + 20, P.y, -Math.PI / 2, P);
  G.step(4);
  check(b.b === 1 && b.vy > 0, 'bounce: a bullet hitting a wall bounces off it');
  G.secs(2);
  check(b.dead && G.s.bullets.length === 0, 'bounce: the second wall stops it (one bounce only)');
  // a bank shot: hidden target, one-bounce path, the shot goes round the corner and counts as a bank-shot KO
  let done = false,
    tries = 0;
  for (const i of cells) {
    if (done || tries > 6) break;
    for (const j of cells) {
      const [x0, y0] = G.api.tileC(i),
        [x1, y1] = G.api.tileC(j),
        d = Math.hypot(x1 - x0, y1 - y0);
      if (d < 40 || d > 120 || G.api.los(x0, y0, x1, y1)) continue;
      const a = G.api.bankFind({ x: x0, y: y0, aim: 0 }, { x: x1, y: y1 });
      if (a == null) continue;
      tries++;
      const H = boot();
      soloGame(H, true);
      const p = H.s.P,
        r = H.s.units.find(u => u.pl.cpu);
      others(H, [p, r]);
      p.x = x0;
      p.y = y0;
      r.x = x1;
      r.y = y1;
      const sc = H.s.score;
      H.api.shoot(p, a);
      H.secs(2.5);
      if (r.state === 'dead') {
        done = true;
        check(
          H.s.roster[0].banks === 1 && H.s.score === sc + 400 + 500,
          `bank shot: a shot banked off a wall knocks out a rival you can't see (+400; found on try ${tries})`
        );
      }
      break;
    }
  }
  if (!done) check(false, `bank shot: no banked shot landed (${tries} tries)`);
  // and it can backfire: a shot fired point-blank into a wall comes straight back
  const F = boot();
  soloGame(F, true);
  const q = F.s.P;
  put(F, q, 10, 3);
  F.api.shoot(q, -Math.PI / 2);
  F.secs(0.6);
  check(
    q.state === 'dead' && F.s.roster[0].deaths === 1,
    'bank shot: your own shot can come back off a wall and knock you out'
  );
});

// 7. Signature: three shots, then a short reload; a part-used clip tops up after a pause.
run('ammo', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  put(G, P, 10, 9);
  others(G, [P, G.s.units.find(u => u.pl.cpu)]);
  const r = [1, 2, 3, 4].map(() => G.api.shoot(P, 1.2)); // at an angle, so the bounce doesn't come back
  check(
    r.join() === 'true,true,true,false' && P.ammo === 0 && P.rel > 0,
    'ammo: three shots, then the fourth does nothing while reloading'
  );
  G.secs(K.RELOAD - 0.2);
  check(P.ammo === 0, `ammo: still reloading just before ${K.RELOAD} s`);
  G.secs(0.3);
  check(P.ammo === K.AMMO, `ammo: reloaded after ${K.RELOAD} s`);
  G.api.shoot(P, 1.2);
  G.secs(K.TOPUP + 0.1);
  check(
    P.ammo === K.AMMO,
    `ammo: one shot used, the clip tops up after ${K.TOPUP} s without shooting`
  );
});

// 8. Signature: the dodge-roll dives fast and nothing hits you mid-roll.
run('roll', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    rival = G.s.units.find(u => u.pl.cpu);
  others(G, [P, rival]);
  put(G, P, 10, 9);
  put(G, rival, 30, 22);
  P.aim = Math.PI / 2;
  const y0 = P.y;
  G.tap('KeyE');
  G.secs(K.ROLL_T);
  check(
    P.y - y0 > 30,
    `roll: a roll covers ${(P.y - y0).toFixed(0)} px in ${K.ROLL_T} s (walking: ${(K.SPD * K.ROLL_T).toFixed(0)} px)`
  );
  G.secs(K.ROLL_CD);
  put(G, P, 10, 9);
  P.aim = 0;
  G.tap('KeyE');
  G.api.bullet(P.x + 22, P.y, Math.PI, rival);
  G.step(8);
  check(P.state === 'alive', 'roll: a bullet passes straight through a rolling gunner');
  G.secs(1.5);
  G.api.bullet(P.x - 12, P.y, 0, rival);
  G.step(10);
  check(P.state === 'dead', '...but hits the same gunner standing still');
});

// 9. Signature: slow rounds bring the walls in; a gunner caught in a closing ring is crushed; an idle round still ends.
run('closing walls', () => {
  const G = boot();
  padMatch(G, 2, { cpuSet: 0, mapSet: 1 });
  const [a, b] = G.s.units;
  put(G, a, 2, 2);
  put(G, b, 18, 8);
  G.api.set('fightT', K.CLOSE_AT - 0.1);
  G.step(10);
  check(
    G.s.warnRing === 1 && G.s.closed === 0,
    `closing: at ${K.CLOSE_AT} s the outer ring starts flashing`
  );
  G.secs(K.WARN);
  check(
    G.s.closed === 1 && a.state === 'dead' && b.state === 'alive',
    'closing: when it fills in, a gunner standing in it is crushed'
  );
  const C = boot();
  padMatch(C, 2, { cpuSet: 0, mapSet: 2 });
  const t0 = C.s.fightT;
  let rings = 0;
  for (let i = 0; i < 60 * 70 && C.s.phase === 'fight'; i++) {
    C.step();
    rings = Math.max(rings, C.s.closed);
  }
  check(
    C.s.phase === 'end' && C.s.fightT < K.CLOSE_AT + K.CLOSE_EVERY * 2 + K.WARN + 1,
    `closing: a round where nobody moves still ends (after ${C.s.fightT.toFixed(0)} s, ${C.s.endWin ? 'a winner' : 'a draw'})`
  );
  // the walls stop closing at a box in the middle that still has room and cover
  const D = boot();
  padMatch(D, 2, { cpuSet: 0 });
  for (const u of D.s.units) put(D, u, 13 + u.slot, 9);
  D.api.set('fightT', 60);
  D.secs(12);
  const g = D.api.grid();
  let open = 0,
    walls = 0;
  for (let i = 0; i < g.length; i++)
    if (D.api.RING[i] > D.api.CLOSE_MAX) {
      if (g[i]) walls++;
      else open++;
    }
  check(
    D.s.closed === D.api.CLOSE_MAX && open >= 60 && walls >= 4,
    `closing: the walls stop at ring ${D.s.closed}, leaving a middle box of ${open} floor tiles with ${walls} tiles of cover`
  );
});

// 10. Maps: two different maps, mirrored so every corner is equally fair, every floor tile reachable.
run('maps', () => {
  const G = boot(),
    M = G.api.MAPS;
  check(
    M.length === 2 && M[0].name !== M[1].name,
    `maps: two maps (${M.map(m => m.name).join(', ')})`
  );
  const sig = [];
  M.forEach((m, mi) => {
    G.api.buildMap(mi);
    const g = G.api.grid(),
      C = K.C,
      R = K.R;
    sig.push(g.join(''));
    let sym = true;
    for (let r = 0; r < R; r++)
      for (let c = 0; c < C; c++)
        if (g[r * C + c] !== g[r * C + C - 1 - c] || g[r * C + c] !== g[(R - 1 - r) * C + c])
          sym = false;
    const s0 = G.api.SPAWN[0][1] * C + G.api.SPAWN[0][0],
      seen = new Set([s0]),
      q = [s0];
    for (let h = 0; h < q.length; h++) {
      const i = q[h],
        c = i % C,
        r = (i / C) | 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const j = (r + dy) * C + c + dx;
        if (c + dx >= 0 && c + dx < C && r + dy >= 0 && r + dy < R && !g[j] && !seen.has(j)) {
          seen.add(j);
          q.push(j);
        }
      }
    }
    let floor = 0;
    for (const v of g) if (!v) floor++;
    const spawns = G.api.SPAWN.every(
      ([c, r]) => !g[r * C + c] && !G.api.boxHit(...G.api.tileC(r * C + c))
    );
    // no one-tile gaps: every floor tile has a 2x2 block of floor that contains it (so a gunner always has room to pass)
    let tight = 0;
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const c = i % C,
        r = (i / C) | 0;
      let ok = false;
      for (const [ox, oy] of [
        [0, 0],
        [-1, 0],
        [0, -1],
        [-1, -1]
      ]) {
        const cc = c + ox,
          rr = r + oy;
        if (
          cc >= 0 &&
          rr >= 0 &&
          cc + 1 < C &&
          rr + 1 < R &&
          !g[rr * C + cc] &&
          !g[rr * C + cc + 1] &&
          !g[(rr + 1) * C + cc] &&
          !g[(rr + 1) * C + cc + 1]
        )
          ok = true;
      }
      if (!ok) tight++;
    }
    check(
      sym && seen.size === floor && spawns && tight === 0,
      `maps: ${m.name} is mirrored both ways, all ${floor} floor tiles are reachable, spawns are clear, no one-tile squeezes (${tight})`
    );
  });
  check(sig[0] !== sig[1], 'maps: the two layouts are different');
});

// 11. Computer players: they hunt down an idle player, dodge, bank shots, and skill matters.
run('cpu', () => {
  let times = [];
  for (let k = 0; k < 3; k++) {
    const G = boot();
    G.tap();
    G.secs(0.6);
    G.api.set('cpuSet', 3);
    G.tap();
    G.secs(2.4);
    let t = 0;
    while (G.s.P.state === 'alive' && t < 60 * 40) {
      G.step();
      t++;
    }
    times.push(G.s.P.state === 'alive' ? 99 : t / 60);
  }
  check(
    times.every(t => t < 30),
    `cpu: HARD rivals find and knock out a player who stands still (${times.map(t => t.toFixed(1)).join(', ')} s)`
  );
  // dodging: a bullet fired at a rival from 70 px away
  const dodge = sk => {
    let ok = 0;
    for (let k = 0; k < 40; k++) {
      const G = boot();
      soloGame(G, false);
      G.api.set('closeOff', true);
      const P = G.s.P,
        r = G.s.units.find(u => u.pl.cpu);
      others(G, [P, r]);
      G.secs(0.3);
      put(G, P, 3, 8);
      put(G, r, 12, 8);
      r.skill = sk;
      Object.assign(r.ai, { mode: 'wait', re: 99, mx: 0, my: 0, tgt: null, dodgeT: 0, threat: 0 }); // standing still, only the dodge reflex is on
      G.api.bullet(r.x - 70, r.y + ((k % 3) - 1), 0, P);
      G.secs(0.8);
      if (r.state === 'alive') ok++;
    }
    return ok / 40;
  };
  const hard = dodge(0.9),
    easy = dodge(0.3);
  check(
    hard >= 0.65 && hard > easy + 0.2,
    `cpu: rivals dodge incoming shots, HARD more often than EASY (${Math.round(hard * 100)}% vs ${Math.round(easy * 100)}%)`
  );
  // a bots-only match: rounds end, bank shots happen, and HARD beats EASY
  const G = boot();
  const ps = padMatch(G, 2, { cpuSet: 3 });
  const skill = [0.9, 0.9, 0.3, 0.3];
  let rounds = 0,
    last = '',
    lens = [],
    wins = [0, 0, 0, 0];
  const rosters = new Set();
  for (let i = 0; i < 60 * 60 * 10; i++) {
    for (const u of G.s.units) {
      u.ctrl = 'cpu';
      u.skill = skill[u.slot];
      u.pl.cpu = true;
    }
    G.step();
    const s = G.s;
    const k = s.round + '/' + s.phase + '/' + s.mode;
    if (k !== last) {
      if (s.phase === 'end' && s.mode === 'play') {
        rounds++;
        lens.push(s.fightT);
        if (s.endWin) wins[s.endWin.slot]++;
      }
      last = k;
    }
    for (const p of s.roster) rosters.add(p);
    if ((s.mode === 'results' || s.mode === 'join') && i % 60 === 0) G.press(ps[0], START);
  }
  const banks = [...rosters].reduce((a, p) => a + p.banks, 0);
  lens.sort((a, b) => a - b);
  check(
    rounds >= 40 && lens[lens.length - 1] < K.CLOSE_AT + K.CLOSE_EVERY * 8 + 10,
    `cpu: 10 minutes of computer-only matches: ${rounds} rounds, all end (median ${lens[lens.length >> 1].toFixed(1)} s, longest ${lens[lens.length - 1].toFixed(0)} s)`
  );
  check(banks >= 1, `cpu: computer players land bank shots (${banks} bank-shot KOs)`);
  check(
    wins[0] + wins[1] > 1.5 * (wins[2] + wins[3]),
    `cpu: HARD rivals beat EASY ones (round wins ${wins[0] + wins[1]} to ${wins[2] + wins[3]})`
  );
});

// 12. Couch play: every controller drives only its own gunner; join and leave; a match ends with a champion and a rematch.
run('multiplayer', () => {
  for (const n of [2, 4]) {
    const G = boot();
    const ps = padMatch(G, n, { cpuSet: 0, quiet: true });
    const us = G.s.units;
    check(
      us.length === n && us.every((u, i) => u.ctrl === 'p' + i),
      `multiplayer: ${n} controllers join as ${n} players`
    );
    us.forEach((u, i) => put(G, u, 8 + i * 6, 9));
    const x0 = us.map(u => u.x);
    ps[n - 1].axes[0] = 1;
    G.step(20);
    ps[n - 1].axes[0] = 0;
    G.step();
    check(
      us.every((u, i) => (i === n - 1 ? u.x > x0[i] + 10 : u.x === x0[i])),
      `multiplayer: controller ${n} moves only player ${n}`
    );
    G.press(ps[0], A);
    check(
      G.s.roster[0].shots === 1 && G.s.roster.slice(1).every(r => r.shots === 0),
      `multiplayer: controller 1's A fires only for player 1`
    );
  }
  const J = boot();
  const qs = [J.plug(0), J.plug(1), J.plug(2)];
  J.step();
  qs.forEach(p => J.press(p, A));
  check(J.s.players.length === 3, 'multiplayer: three controllers join');
  J.press(qs[1], B);
  check(
    J.s.players.length === 2 && !J.s.players.some(p => p.src === 'p1'),
    'multiplayer: B on the join screen leaves'
  );
  const M = boot();
  const ms = padMatch(M, 2, { cpuSet: 0, quiet: true });
  for (let r = 0; r < K.WIN_N; r++) {
    M.api.ko(M.s.units[1], M.s.units[0], 'shot');
    M.secs(3.2);
    if (M.s.mode === 'play') M.secs(2.2);
  }
  check(
    M.s.mode === 'over' && M.s.champ === M.s.roster[0] && M.s.roster[0].wins === K.WIN_N,
    `multiplayer: ${K.WIN_N} round wins take the match (champion P1)`
  );
  M.secs(5.5);
  check(M.s.mode === 'results', 'multiplayer: then the final standings');
  M.secs(1.2);
  M.press(ms[0], A);
  check(
    M.s.mode === 'join' && M.s.players.length === 2,
    'multiplayer: A on the standings goes back to the join screen with everyone still in'
  );
  // when every human is out, the computer players finish the round at double speed
  const F = boot();
  F.tap();
  F.secs(0.6);
  F.api.set('cpuSet', 1);
  F.tap();
  F.secs(2.4);
  F.api.ko(F.s.P, null, 'shot');
  F.step(2);
  check(
    F.s.fast && F.s.phase === 'fight',
    'fast forward: with every human out, the rest of the round plays at double speed'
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
