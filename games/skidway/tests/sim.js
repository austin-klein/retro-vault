// Tests for Skidway. Run from the game's folder:   node tests/sim.js
// The shared harness (tools/harness.js at the top of the Retro Vault folder) runs the game's real script from
// ../index.html in Node with a stubbed canvas, DOM, storage and clock, and drives it with keyboard events
// and fake controllers. The game exposes its state through the test hook at the bottom of index.html
// (globalThis.__TEST__.api). Exits with code 1 if any check fails.

const { boot, setBtn, coreChecks } = require('../../../tools/harness').forGame(
  require('path').join(__dirname, '..')
);
const A = 0,
  B = 1,
  START = 9,
  SELECT = 8,
  DOWN = 13,
  RIGHT = 15;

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

const K = boot().api.K;
const speed = r => Math.hypot(r.vx, r.vy);
const side = r => -r.vx * Math.sin(r.a) + r.vy * Math.cos(r.a); // sideways speed
const fwd = r => r.vx * Math.cos(r.a) + r.vy * Math.sin(r.a);
// Start a 1-player game from the title with the keyboard and wait out the countdown. quiet: the computer cars
// stand still, parked off the track, so a scenario plays out undisturbed.
function soloGame(G, quiet) {
  G.tap();
  G.secs(0.6);
  G.tap();
  if (quiet) G.api.set('cpuFrozen', true);
  G.secs(K.COUNT + 0.1);
  if (quiet) park(G);
}
function park(G) {
  for (const r of G.s.riders)
    if (r.cpu) {
      r.x = -50 - r.slot * 20;
      r.y = -50;
    }
}
// Start a match from the title with n controllers (the first one hosts), wait out the countdown.
function padMatch(G, n, opts = {}) {
  const ps = [];
  for (let i = 0; i < n; i++) ps.push(G.plug(i));
  G.step();
  for (const p of ps) G.press(p, A);
  if (opts.cpuSet != null) G.api.set('cpuSet', opts.cpuSet);
  if (opts.trackSet != null) G.api.set('trackSet', opts.trackSet);
  if (opts.raceSet != null) G.api.set('raceSet', opts.raceSet);
  G.secs(0.5);
  G.press(ps[0], START);
  if (opts.quiet) G.api.set('cpuFrozen', true);
  G.secs(K.COUNT + 0.1);
  if (opts.quiet) park(G);
  return ps;
}
function until(G, fn, secs = 10) {
  for (let i = 0; i < secs * 60; i++) {
    if (fn()) return true;
    G.step();
  }
  return fn();
}
// The fraction round the lap of the sample nearest (x, y) on the current track.
function fAt(G, x, y) {
  const P = G.api.pts();
  let b = 0,
    bd = Infinity;
  P.forEach((p, i) => {
    const d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
    if (d < bd) {
      bd = d;
      b = i;
    }
  });
  return b / P.length;
}
// Start a car moving at v along its heading.
const launch = (r, v) => {
  r.vx = Math.cos(r.a) * v;
  r.vy = Math.sin(r.a) * v;
};
// The soak bot drives P1 on a controller with the game's own computer-driver brain (calm: no lane changes):
// the stick steers by how far it's pushed, A is gas and B brakes.
function padBot(G, pad) {
  const s = G.s,
    P = s.P;
  pad.axes[0] = 0;
  setBtn(pad, A, false);
  setBtn(pad, B, false);
  if (s.mode !== 'play' || s.phase !== 'race' || !P || P.finished) return;
  const d = G.api.cpuDrive(P, true);
  pad.axes[0] = d.steer;
  setBtn(pad, A, d.gas);
  setBtn(pad, B, d.brake);
}

// 1. Soak: the bot races the 1-player series for 30 simulated minutes on a controller.
run('soak', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  let games = 0,
    last = '',
    lastK = '',
    maxStage = 0,
    races = 0,
    won = 0,
    dnf = 0,
    cars = 0,
    lens = [],
    tracks = new Set(),
    bad = [];
  const mine = new Set();
  for (let i = 0; i < 60 * 60 * 30; i++) {
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'play') games++;
      last = s.mode;
    }
    if (s.mode !== 'play') {
      padBot(G, pad);
      setBtn(pad, A, i % 40 < 2);
      continue;
    }
    maxStage = Math.max(maxStage, s.stage);
    tracks.add(s.track);
    // no car ever sits in the barrier, and cars never sink into each other
    if (s.phase === 'race' && i % 10 === 0) {
      for (const r of s.riders)
        if (G.api.surfAt(r.x, r.y) === K.WALL) bad.push('in wall ' + r.slot);
      for (let a = 0; a < s.riders.length; a++)
        for (let b = a + 1; b < s.riders.length; b++) {
          const p = s.riders[a],
            q = s.riders[b];
          if (Math.hypot(p.x - q.x, p.y - q.y) < K.CAR_R * 2 - 2) bad.push('overlap');
        }
    }
    const k = s.stage + '/' + s.raceNo + '/' + s.phase + '/' + s.passes;
    if (k !== lastK) {
      if (s.phase === 'end') {
        races++;
        lens.push(s.raceT);
        if (s.order[0] && !s.order[0].cpu) won++;
        for (const r of s.order) {
          cars++;
          if (!r.finished) dnf++;
        }
        mine.add(s.roster.find(p => !p.cpu));
      }
      lastK = k;
    }
    padBot(G, pad);
  }
  lens.sort((a, b) => a - b);
  const med = lens.length ? lens[lens.length >> 1] : 0;
  const tot = q => [...mine].reduce((n, pl) => n + pl[q], 0);
  const upg = [...mine].reduce((n, pl) => n + pl.up.spd + pl.up.grip + pl.up.acc, 0);
  check(races >= 15, `soak: 30 minutes, ${games} games, ${races} races (${won} won by the bot)`);
  check(maxStage >= 3, `soak: the bot qualifies race after race (reached race ${maxStage})`);
  check(tracks.size === K.TRACKS.length, `soak: every track is raced (${[...tracks].join(', ')})`);
  check(
    med >= 35 && med <= 80,
    `soak: races last a sensible time (median ${med.toFixed(0)} s, ${lens[0].toFixed(0)}-${lens[lens.length - 1].toFixed(0)} s)`
  );
  check(
    tot('bolts') >= 20 && upg >= 3,
    `soak: the bot collects bolts and they upgrade its car (${tot('bolts')} bolts, ${upg} upgrades)`
  );
  check(
    dnf / cars < 0.1,
    `soak: nearly every car finishes its race (${dnf} of ${cars} placed by distance instead)`
  );
  check(
    bad.length === 0,
    `soak: no car ever sits in the barrier or inside another (${bad[0] || 'ok'})`
  );
});

// 2. Modes: title -> join -> play -> a race not qualified with no pass left -> over -> results -> title.
run('modes', () => {
  const G = boot();
  check(G.s.mode === 'title', 'modes: starts on the title');
  G.tap();
  check(
    G.s.mode === 'join' && G.s.players.length === 1,
    'modes: Space on the title opens the join screen'
  );
  G.secs(0.6);
  G.tap();
  check(
    G.s.mode === 'play' &&
      G.s.solo &&
      G.s.stage === 1 &&
      G.s.riders.filter(r => r.cpu).length === 3,
    'modes: Space again starts a 1-player series: race 1 against three computer cars'
  );
  G.api.set('cpuFrozen', true);
  G.secs(K.COUNT + 0.1);
  G.api.set('score', 4321);
  G.api.set('passes', 0);
  for (const r of G.s.riders) if (r.cpu) G.api.finish(r);
  G.api.endRace();
  check(
    G.s.result && !G.s.result.ok && G.s.P.place === 4,
    'modes: 4th in race 1 (top 3 needed) does not qualify'
  );
  G.secs(5);
  check(G.s.mode === 'over', 'modes: not qualifying with no pass left ends the game');
  G.secs(4.5);
  const tbl = G.api.vc.scores.list();
  check(tbl.length === 1 && tbl[0].s === 4321, 'modes: the score goes in the top-5 table');
  check(G.s.mode === 'results', 'modes: game over leads to the results');
  G.secs(1.2);
  G.tap();
  check(G.s.mode === 'title', 'modes: a key on the results goes back to the title');
  G.tap();
  G.secs(0.6);
  G.tap();
  check(
    G.s.mode === 'play' && G.s.score === 0 && G.s.passes === K.PASSES,
    'modes: a second game starts from 0 with fresh passes'
  );
});

// 3. Controller: Skidway's mapping (stick or d-pad steers, A is gas, B brakes).
run('controller', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  check(G.s.padMsg > 0, 'controller: connecting shows CONTROLLER READY');
  G.press(pad, A);
  check(
    G.s.mode === 'join' && G.s.players[0].src === 'p0',
    'controller: A on the title opens the join screen with that controller in'
  );
  G.secs(0.5);
  G.press(pad, START);
  G.api.set('cpuFrozen', true);
  G.secs(K.COUNT + 0.1);
  park(G);
  const P = G.s.P;
  check(G.s.mode === 'play' && G.s.phase === 'race', 'controller: Start begins a 1-player race');
  G.api.place(P, fAt(G, 90, 47));
  setBtn(pad, A, true);
  G.secs(1);
  const v1 = speed(P);
  check(v1 > 60, `controller: holding A is gas (${v1.toFixed(0)} px/s after a second)`);
  const a0 = P.a;
  pad.axes[0] = 0.9;
  G.secs(0.15);
  pad.axes[0] = 0;
  const turned = P.a - a0;
  check(turned > 0.2, `controller: the stick steers (${turned.toFixed(2)} rad to the right)`);
  const a1 = P.a;
  pad.axes[0] = -0.3;
  G.secs(0.3);
  pad.axes[0] = 0;
  check(Math.abs(P.a - a1) < 0.02, 'controller: small stick drift (0.3) is ignored');
  setBtn(pad, A, false);
  setBtn(pad, B, true);
  G.secs(0.4);
  setBtn(pad, B, false);
  check(speed(P) < 10, `controller: B brakes (${speed(P).toFixed(0)} px/s)`);
  G.press(pad, START);
  const pausedNow = G.s.paused;
  G.press(pad, START);
  check(pausedNow && !G.s.paused, 'controller: Start pauses and resumes during play');
  G.press(pad, SELECT);
  check(G.s.muted === true, 'controller: Select / Share toggles sound');
  G.api.place(P, fAt(G, 90, 47));
  setBtn(pad, A, true);
  G.secs(0.5);
  G.unplug(0);
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.step(2);
  const v2 = speed(P);
  G.secs(0.5);
  check(speed(P) < v2, 'controller: unplugging while holding A lets go of the gas');
  G.api.place(P, fAt(G, 90, 47));
  G.key('ArrowUp', true);
  G.secs(0.8);
  G.key('ArrowUp', false);
  check(speed(P) > 40, 'controller: the keyboard still works while a controller was connected');
});

// 4. Signature: cars slide. Turning hard at speed builds up sideways speed (and skid marks); the grip pulls
//    it away again once you straighten up.
run('signature: drifting', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  G.api.place(P, fAt(G, 110, 47), -8);
  launch(P, K.MAXV);
  G.key('KeyW', true);
  G.key('KeyD', true);
  let slide = 0,
    skid = false;
  for (let i = 0; i < 12; i++) {
    G.step();
    slide = Math.max(slide, Math.abs(side(P)));
    skid = skid || P.skid;
  }
  G.key('KeyD', false);
  check(
    slide > K.SKID && skid,
    `drift: a hard turn at full speed slides sideways (${slide.toFixed(0)} px/s) and leaves skid marks`
  );
  const peak = Math.abs(side(P));
  G.secs(0.25);
  G.key('KeyW', false);
  check(
    Math.abs(side(P)) < peak * 0.3,
    `drift: straightening up, the grip pulls the slide away (${peak.toFixed(0)} to ${Math.abs(side(P)).toFixed(1)} px/s in a quarter second)`
  );
  // at walking pace the same turn hardly slides
  G.api.place(P, fAt(G, 90, 47));
  launch(P, 25);
  G.key('KeyD', true);
  let slow = 0;
  for (let i = 0; i < 20; i++) {
    G.step();
    slow = Math.max(slow, Math.abs(side(P)));
  }
  G.key('KeyD', false);
  check(
    slow < K.SKID / 2,
    `drift: at low speed the same turn barely slides (${slow.toFixed(1)} px/s)`
  );
});

// 5. Signature: surfaces. Grass caps your speed; oil spins you; boost pads push you past top speed.
run('signature: grass, oil and boost pads', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  G.api.place(P, fAt(G, 110, 47), K.HW + 4);
  check(G.api.surfAt(P.x, P.y) === K.GRASS, 'surfaces: the test car stands on the grass shoulder');
  G.key('KeyW', true);
  G.secs(1.5);
  const vg = speed(P);
  G.api.place(P, fAt(G, 110, 47));
  G.secs(1.5);
  const vr = speed(P);
  G.key('KeyW', false);
  check(
    vg < K.MAXV * K.GRASS_V + 3 && vr > K.MAXV * 0.95,
    `surfaces: on grass top speed is ${vg.toFixed(0)} px/s, on the road ${vr.toFixed(0)}`
  );
  const o = G.api.oils()[0];
  G.api.place(P, (o.i - 4) / G.s.N, o.lat);
  launch(P, 60);
  G.key('KeyW', true);
  const a0 = P.a;
  let oiled = false,
    turn = 0;
  for (let i = 0; i < 45; i++) {
    G.step();
    oiled = oiled || P.oilT > 0;
    turn = Math.max(turn, Math.abs(P.a - a0));
  }
  G.key('KeyW', false);
  check(
    oiled && turn > 0.3,
    `surfaces: driving over oil spins the car without any steering (${turn.toFixed(2)} rad)`
  );
  const p = G.api.pads()[0];
  G.api.place(P, (p.i - 5) / G.s.N, p.lat);
  launch(P, K.MAXV);
  G.key('KeyW', true);
  let top = 0;
  for (let i = 0; i < 40; i++) {
    G.step();
    top = Math.max(top, speed(P));
  }
  G.key('KeyW', false);
  check(
    top > K.MAXV * 1.2,
    `surfaces: a boost pad pushes past top speed (${top.toFixed(0)} px/s, top ${K.MAXV})`
  );
});

// 6. Signature: the barrier is solid. A car driven straight at it bounces off and loses speed, and never ends
//    up inside it.
run('signature: barriers', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  let inside = 0,
    worst = 0;
  for (const turn of [Math.PI / 2, -Math.PI / 2, Math.PI / 3]) {
    G.api.place(P, fAt(G, 150, 47), 0, 0, turn);
    launch(P, K.MAXV);
    G.key('KeyW', true);
    for (let i = 0; i < 120; i++) {
      G.step();
      if (G.api.surfAt(P.x, P.y) === K.WALL) inside++;
    }
    G.key('KeyW', false);
    G.api.place(P, fAt(G, 150, 47), 0, 0, turn);
    launch(P, K.MAXV);
    let mn = Infinity;
    for (let i = 0; i < 30; i++) {
      G.step();
      mn = Math.min(mn, fwd(P));
    }
    worst = Math.max(worst, mn);
  }
  check(inside === 0, 'barriers: a car driven into the barrier never gets inside it');
  check(
    worst < K.MAXV * 0.5,
    `barriers: hitting it head-on bounces the car back (slowest forward speed ${worst.toFixed(0)} px/s)`
  );
});

// 7. Signature: cars bump. They never overlap, and the one hit is pushed along.
run('signature: bumping', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    C = G.s.riders.find(r => r.cpu);
  const f = fAt(G, 120, 47);
  G.api.place(P, f);
  G.api.place(C, f + 6 / G.s.N);
  const cx = C.x;
  launch(P, K.MAXV);
  let closest = Infinity;
  for (let i = 0; i < 30; i++) {
    G.step();
    closest = Math.min(closest, Math.hypot(P.x - C.x, P.y - C.y));
  }
  check(
    closest > K.CAR_R * 2 - 1.5,
    `bumping: two cars never overlap (closest ${closest.toFixed(1)} px apart)`
  );
  check(
    C.x > cx + 3 && speed(P) < K.MAXV * 0.7,
    `bumping: the car hit is shoved ahead (${(C.x - cx).toFixed(0)} px) and the bumper slows`
  );
});

// 8. Signature: laps count only when you go all the way round.
run('signature: laps', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    N = G.s.N;
  P.auto = true;
  until(G, () => P.lapTimes.length >= 2, 60);
  check(
    P.lapTimes.length === 2 && Math.floor(P.dist / N) === 2,
    `laps: driving round counts laps (${P.lapTimes.map(t => t.toFixed(1)).join(', ')} s)`
  );
  P.auto = false;
  // backing over the line in reverse takes the lap back; crossing it again doesn't count it twice
  const laps0 = P.lapTimes.length;
  G.api.place(P, 2 / N, 0, laps0);
  G.key('KeyS', true);
  until(G, () => P.dist < laps0 * N - 1, 3);
  G.key('KeyS', false);
  const back = Math.floor(P.dist / N);
  G.key('KeyW', true);
  until(G, () => P.dist >= laps0 * N + 3, 4);
  G.key('KeyW', false);
  check(
    back === laps0 - 1 && P.dist >= laps0 * N + 3 && P.lapTimes.length === laps0,
    'laps: reversing over the line takes the lap back, and recrossing it does not count twice'
  );
  // jumping across the infield moves you no further round
  G.api.place(P, 0.1);
  const d0 = P.dist,
    far = G.api.at(0.55, 0);
  P.x = far.x;
  P.y = far.y;
  G.step(5);
  check(
    P.dist - d0 < 9,
    `laps: a car moved straight across the infield gets no further round (${P.dist - d0} samples)`
  );
});

// 9. Finishing: places, fast forward once every human has finished, and the cut-off after the winner.
run('finishing', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    N = G.s.N;
  G.api.place(P, (N - 3) / N, 0, G.s.LAPS - 1);
  P.lapStart = G.s.raceT;
  G.key('KeyW', true);
  until(G, () => P.finished, 3);
  G.key('KeyW', false);
  check(
    P.finished && P.place === 1,
    'finishing: crossing the line after the last lap finishes the race, 1st'
  );
  G.step(2);
  check(G.s.fast, 'finishing: with every human home, the rest of the race runs at triple speed');
  until(G, () => G.s.phase === 'end', K.FF_MAX + 2);
  check(
    G.s.phase === 'end' && G.s.order.length === 4 && G.s.order[0] === P,
    'finishing: the race ends, cars still racing placed by how far round they got'
  );
  const H = boot();
  soloGame(H, true);
  const C = H.s.riders.find(r => r.cpu);
  H.api.finish(C);
  const t0 = H.s.raceT;
  until(H, () => H.s.phase === 'end', K.CUTOFF + 3);
  check(
    H.s.phase === 'end' && Math.abs(H.s.raceT - t0 - K.CUTOFF) < 0.5 && H.s.P.place > 1,
    `finishing: ${K.CUTOFF} s after the winner the race is over for everyone`
  );
});

// 10. The series: qualify to move on; not qualifying uses a pass and runs the race again; extra passes.
run('series', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    s0 = G.s.score;
  P.pl.boltsUp = K.UP_EVERY;
  G.api.finish(P);
  G.api.endRace();
  check(
    G.s.result.ok && G.s.score === s0 + K.PLACE_PTS[0] + K.QUAL_PTS,
    `series: winning race 1 scores ${K.PLACE_PTS[0]} + ${K.QUAL_PTS} for qualifying`
  );
  check(
    P.pl.up.spd === 1 && G.s.result.up[0] === 'TOP SPEED',
    'series: 4 bolts upgrade the car (top speed first)'
  );
  G.secs(5);
  const cpus = G.s.riders.filter(r => r.cpu);
  check(
    G.s.stage === 2 && G.s.track === K.TRACKS[1].name && cpus[0].skill > 0.35,
    `series: race 2 is on the next track against sharper drivers (${G.s.track}, skill ${cpus[0].skill.toFixed(2)})`
  );
  G.api.set('cpuFrozen', true);
  G.secs(K.COUNT + 0.1);
  for (const r of G.s.riders) if (r.cpu) G.api.finish(r);
  G.api.endRace();
  G.secs(5);
  check(
    G.s.passes === K.PASSES - 1 &&
      G.s.stage === 2 &&
      G.s.track === K.TRACKS[1].name &&
      G.s.mode === 'play',
    'series: not qualifying uses a pass and runs the same race again'
  );
  G.secs(K.COUNT + 0.1);
  G.api.set('score', K.EXTRA_AT - 100);
  const p0 = G.s.passes;
  G.api.finish(G.s.P);
  G.api.endRace();
  check(G.s.passes === p0 + 1, `series: an extra pass at ${K.EXTRA_AT} points`);
  // an upgraded car is faster
  const U = boot();
  soloGame(U, true);
  const Q = U.s.P;
  const topAt = up => {
    Q.pl.up.spd = up;
    U.api.place(Q, fAt(U, 110, 47));
    U.key('KeyW', true);
    U.secs(1.5);
    U.key('KeyW', false);
    return speed(Q);
  };
  const v0 = topAt(0),
    v4 = topAt(4);
  check(
    v4 > v0 * 1.1,
    `series: a fully upgraded top speed is faster (${v0.toFixed(0)} to ${v4.toFixed(0)} px/s)`
  );
});

// 11. Bolts: drive over one to take it; it comes back a few seconds later.
run('bolts', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    b = G.s.bolts[0],
    s0 = G.s.score;
  G.api.place(P, (G.api.at(0.22, 0).i - 4) / G.s.N, -6);
  launch(P, 50);
  G.key('KeyW', true);
  until(G, () => b.t > 0, 2);
  G.key('KeyW', false);
  check(
    b.t > 0 && G.s.score === s0 + K.BOLT_PTS && P.pl.bolts === 1,
    `bolts: driving over one takes it (+${K.BOLT_PTS})`
  );
  G.secs(K.BOLT_BACK + 0.2);
  check(b.t <= 0, `bolts: it comes back ${K.BOLT_BACK} s later`);
});

// 12. Tracks: every circuit stays on screen, keeps its separate parts apart, has its grid, pads, oil and bolts
//     on the road, and all of its road and grass connected.
run('tracks', () => {
  const G = boot();
  K.TRACKS.forEach((t, k) => {
    G.api.buildTrack(k);
    const P = G.api.pts(),
      n = P.length;
    let gap = Infinity;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        if (Math.min(j - i, n - (j - i)) * 6 >= 80)
          gap = Math.min(gap, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]));
    const inside = P.every(
      ([x, y]) =>
        x >= K.HW + K.GR &&
        x <= K.W - K.HW - K.GR &&
        y >= K.TOP + K.HW + K.GR &&
        y <= K.H - K.HW - K.GR + 2
    );
    const onRoad = (x, y) => [K.ROAD, K.OIL, K.PAD].includes(G.api.surfAt(x, y));
    const things = G.api.oils().concat(G.api.pads());
    const grid = [0, 1, 2, 3].map(i => G.api.at((n - (i < 2 ? 3 : 7)) / n, i % 2 ? 6 : -6));
    const placed = things.concat(grid).every(p => onRoad(p.x, p.y));
    const boltsOk = [0.22, 0.47, 0.72, 0.93].every((f, i) => {
      const p = G.api.at(f, i % 2 ? 6 : -6);
      return onRoad(p.x, p.y);
    });
    // flood fill over everything that isn't barrier, from the first grid spot
    const seen = new Uint8Array(K.W * K.H),
      q = [Math.floor(grid[0].y) * K.W + Math.floor(grid[0].x)];
    seen[q[0]] = 1;
    let reached = 0,
      open = 0;
    while (q.length) {
      const c = q.pop();
      reached++;
      const x = c % K.W;
      for (const d of [1, -1, K.W, -K.W]) {
        const e = c + d;
        if (e < 0 || e >= K.W * K.H || (d === 1 && x === K.W - 1) || (d === -1 && x === 0))
          continue;
        if (!seen[e] && G.api.surfAt(e % K.W, (e / K.W) | 0) !== K.WALL) {
          seen[e] = 1;
          q.push(e);
        }
      }
    }
    for (let y = 0; y < K.H; y++)
      for (let x = 0; x < K.W; x++) if (G.api.surfAt(x, y) !== K.WALL) open++;
    check(
      gap >= 2 * (K.HW + K.GR) + 4 && inside && placed && boltsOk && reached === open,
      `tracks: ${t.name}: on screen, separate parts ${gap.toFixed(0)} px apart, grid, pads, oil and bolts on the road, all ${open} track pixels connected`
    );
  });
});

// 13. Computer drivers: sharper ones lap faster, and a full race between them always finishes.
run('computer drivers', () => {
  const lap = sk => {
    const G = boot();
    soloGame(G, true);
    const P = G.s.P;
    P.auto = true;
    P.skill = sk;
    until(G, () => P.lapTimes.length >= 2, 60);
    return P.lapTimes[1];
  };
  const slow = lap(0.3),
    quick = lap(0.9);
  check(
    quick < slow - 1,
    `computer drivers: a sharp driver (0.9) laps faster than a weak one (0.3): ${quick.toFixed(1)} s against ${slow.toFixed(1)} s`
  );
  // On the title four computer cars race; every race reaches the flag.
  const T = boot();
  let resets = 0,
    lastT = 0,
    longest = 0;
  for (let i = 0; i < 60 * 60 * 4; i++) {
    T.step();
    const t = T.s.raceT;
    if (t < lastT) {
      resets++;
      longest = Math.max(longest, lastT);
    }
    lastT = t;
  }
  check(
    resets >= 3 && longest < 100,
    `computer drivers: background races keep reaching the flag (${resets} in 4 minutes, longest ${longest.toFixed(0)} s)`
  );
});

// 14. Multiplayer: up to four controllers (and two keyboard halves), each driving its own car, in a cup.
run('multiplayer', () => {
  const G = boot();
  const ps = padMatch(G, 2, { cpuSet: 0, quiet: true });
  const [r1, r2] = G.s.riders;
  check(
    !G.s.solo && G.s.riders.length === 2 && r1.src === 'p0' && r2.src === 'p1',
    'multiplayer: two controllers, no computer drivers: a 2-car race'
  );
  setBtn(ps[1], A, true);
  G.secs(0.5);
  setBtn(ps[1], A, false);
  check(speed(r2) > 20 && speed(r1) < 1, 'multiplayer: controller 2 drives only car 2');
  const Q = boot();
  const qs = padMatch(Q, 4, { quiet: true });
  check(
    Q.s.riders.length === 4 && Q.s.riders.every(r => !r.cpu),
    'multiplayer: four controllers fill the grid'
  );
  setBtn(qs[3], A, true);
  Q.secs(0.5);
  const r4 = Q.s.riders.find(r => r.slot === 3);
  check(
    speed(r4) > 20 && Q.s.riders.filter(r => speed(r) > 1).length === 1,
    'multiplayer: controller 4 drives only car 4'
  );

  const J = boot();
  const j0 = J.plug(0),
    j1 = J.plug(1);
  J.step();
  J.press(j0, A);
  J.press(j1, A);
  check(
    J.s.mode === 'join' && J.s.players.length === 2,
    'multiplayer: A on a second controller joins'
  );
  J.press(j1, B);
  check(J.s.players.length === 1, 'multiplayer: B on the join screen leaves');
  J.press(j1, A);
  J.secs(0.5);
  J.press(j0, DOWN);
  J.press(j0, RIGHT);
  check(
    J.s.trackSet === 1,
    'multiplayer: the host changes the settings with the d-pad (track: PARK LOOP)'
  );
  J.api.set('trackSet', 3);
  J.api.set('raceSet', 0);
  J.api.set('cpuSet', 3);
  J.press(j0, START);
  check(
    J.s.riders.length === 4 &&
      J.s.riders.filter(r => r.cpu).length === 2 &&
      J.s.track === K.TRACKS[2].name,
    'multiplayer: computer drivers fill the empty places; the chosen track is raced'
  );
  for (let k = 0; k < 3; k++) {
    J.secs(K.COUNT + 0.2);
    const rs = J.s.riders,
      p2 = rs.find(r => r.slot === 1);
    J.api.finish(p2);
    for (const r of rs) if (r !== p2) J.api.finish(r);
    J.step(2);
    J.secs(4.8);
  }
  check(
    J.s.mode === 'over' && J.s.champ && J.s.champ.slot === 1 && J.s.champ.pts === 3 * K.CUP_PTS[0],
    'multiplayer: after 3 races the most points takes the cup'
  );
  check(J.api.vc.scores.list().length === 0, 'multiplayer: a cup never goes in the high scores');
  J.secs(4.5);
  check(J.s.mode === 'results', 'multiplayer: the cup ends on the standings');
  J.secs(1.2);
  J.press(j0, A);
  check(
    J.s.mode === 'join' && J.s.players.length === 2,
    'multiplayer: A on the standings goes back to the join screen with everyone still in'
  );

  const KB = boot();
  KB.tap('Space');
  KB.tap('ShiftRight');
  KB.api.set('cpuSet', 0);
  KB.secs(0.5);
  KB.tap('Enter');
  KB.secs(K.COUNT + 0.1);
  const [k1, k2] = KB.s.riders;
  KB.key('ArrowUp', true);
  KB.secs(0.5);
  KB.key('ArrowUp', false);
  check(
    k1.src === 'kA' && k2.src === 'kB' && speed(k2) > 20 && speed(k1) < 1,
    'multiplayer: two keyboard players: the arrows drive only car 2'
  );
});

run('core', () =>
  coreChecks(boot, check, {
    start: G => {
      G.tap();
      G.secs(0.6);
      G.tap();
      G.secs(K.COUNT + 0.1);
    },
    previewScore: P => P.s.score
  })
);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
