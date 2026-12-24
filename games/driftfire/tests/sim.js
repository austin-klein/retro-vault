// Tests for Driftfire. Run from the game's folder:   node tests/sim.js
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

// The bot is the game's own planner (the same one the lobby demo uses): it scores nine moves
// by how close they pass to every rock, ship and bullet, and fires when something is above it.
// Like the demo, it re-plans every 8 frames (about a person's reaction time) and keeps the last plan in between.
let plan = {};
function bot(G, i) {
  if (i % 8 === 0) plan = G.api.plan();
  const o = plan;
  G.key('ArrowLeft', o.l);
  G.key('ArrowRight', o.r);
  G.key('ArrowUp', o.u);
  G.key('ArrowDown', o.d);
  G.key('Space', o.f);
}
const release = G =>
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].forEach(k => G.key(k, false));
// A game with nothing on screen and nothing arriving: for forced scenarios.
function quiet() {
  const G = boot();
  G.tap();
  G.secs(3.5);
  G.api.calm();
  G.api.clear();
  G.step();
  return G;
}

// 1. Soak: the bot plays for 30 simulated minutes, starting new games as needed. A good run lasts 10-15 minutes;
// if no game has ended by the 30th minute, it plays on (up to 50) so a game over and a restart are always seen.
run('soak', () => {
  const G = boot();
  const MIN = 60 * 60;
  let limit = 30 * MIN;
  let games = 0,
    maxLevel = 0,
    best = 0,
    last = '',
    caps = { shield: 0, rapid: 0, multi: 0, repair: 0 },
    kinds = {},
    hullLost = 0,
    prevHull = 0;
  for (let i = 0; i < limit; i++) {
    if (i === limit - 1 && games < 2 && limit < 50 * MIN) limit += 5 * MIN;
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'play') {
        games++;
        prevHull = s.hull;
      }
      if (last === 'play') {
        for (const k in caps) caps[k] += s.got[k];
      }
      last = s.mode;
    }
    if (s.mode !== 'play') {
      release(G);
      G.key('Space', i % 20 < 2);
      continue;
    }
    if (s.hull < prevHull) hullLost += prevHull - s.hull;
    prevHull = s.hull;
    maxLevel = Math.max(maxLevel, s.level);
    best = Math.max(best, s.time);
    for (const k in s.spawned) kinds[k] = Math.max(kinds[k] || 0, s.spawned[k]);
    bot(G, i);
  }
  if (G.s.mode === 'play') for (const k in caps) caps[k] += G.s.got[k];
  const t = `${Math.floor(best / 60)}:${String(Math.floor(best % 60)).padStart(2, '0')}`;
  check(
    true,
    `soak: no runtime errors in ${limit / MIN} simulated minutes (${games} games, best level ${maxLevel}, longest run ${t})`
  );
  check(games >= 2, `soak: games end and restart (${games} games, ${hullLost} hull points lost)`);
  check(maxLevel >= 3, `soak: the bot clears at least two levels (best level ${maxLevel})`);
  const capRate = Object.values(caps).reduce((a, b) => a + b, 0) / (limit / MIN);
  check(
    Object.values(caps).every(n => n > 0),
    `soak: every kind of power-up turns up and gets collected in normal play (${JSON.stringify(caps)})`
  );
  check(
    capRate < 4.5,
    `soak: power-ups stay a treat, about one every 15-30 seconds (${capRate.toFixed(1)} a minute)`
  );
  check(
    ['rock', 'rocklet', 'dart', 'weaver', 'brute', 'seeker', 'comet'].every(k => kinds[k] > 0),
    `soak: every rock and enemy type appears in normal play (${Object.keys(kinds).join(', ')})`
  );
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
  check(
    G.s.hull === G.api.MAXH - 3 && G.s.time < 1 && G.s.level === 1,
    `modes: a new game starts with full starting hull (${G.s.hull}), time 0:00 and level 1`
  );
});

// 3. Game controller (Gamepad API, standard layout), using a fake controller. Driftfire moves on both axes.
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
  G.secs(2);
  G.api.calm();
  G.api.clear();
  let x0 = G.s.P.x;
  setBtn(pad, 14, true);
  G.step(30);
  setBtn(pad, 14, false);
  G.step();
  check(G.s.P.x < x0 - 10, 'controller: d-pad left moves the ship');
  let y0 = G.s.P.y;
  setBtn(pad, 12, true);
  G.step(30);
  setBtn(pad, 12, false);
  G.step();
  check(G.s.P.y < y0 - 10, 'controller: d-pad up moves the ship up');
  x0 = G.s.P.x;
  pad.axes[0] = 0.9;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(G.s.P.x > x0 + 10, 'controller: left stick right moves the ship');
  y0 = G.s.P.y;
  pad.axes[1] = 0.9;
  G.step(30);
  pad.axes[1] = 0;
  G.step();
  check(G.s.P.y > y0 + 10, 'controller: left stick down moves the ship down');
  x0 = G.s.P.x;
  y0 = G.s.P.y;
  pad.axes[0] = 0.2;
  pad.axes[1] = -0.2;
  G.step(30);
  pad.axes[0] = 0;
  pad.axes[1] = 0;
  G.step();
  check(
    Math.abs(G.s.P.x - x0) < 0.01 && Math.abs(G.s.P.y - y0) < 0.01,
    'controller: small stick drift (0.2) is ignored'
  );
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
    'controller: unplugging while holding a direction stops the ship'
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

// 4. Signature mechanics, each forced through the hook.
run('signature: four-way flight', () => {
  const G = quiet(),
    b = G.api.bounds,
    moved = {};
  for (const [k, ax, sign] of [
    ['ArrowUp', 'y', -1],
    ['ArrowDown', 'y', 1],
    ['ArrowLeft', 'x', -1],
    ['ArrowRight', 'x', 1]
  ]) {
    const v0 = G.s.P[ax];
    G.key(k, true);
    G.step(20);
    G.key(k, false);
    G.step();
    moved[k] = (G.s.P[ax] - v0) * sign > 15;
  }
  G.key('ArrowUp', true);
  G.key('ArrowLeft', true);
  G.secs(5);
  release(G);
  G.step();
  const corner = G.s.P.x === b.XMIN && G.s.P.y === b.YMIN;
  G.key('ArrowDown', true);
  G.key('ArrowRight', true);
  G.secs(5);
  release(G);
  G.step();
  const corner2 = G.s.P.x === b.XMAX && G.s.P.y === b.YMAX;
  check(
    Object.values(moved).every(Boolean) && corner && corner2,
    `signature: the ship flies up, down, left and right, and stops at every edge of the screen (${JSON.stringify(moved)})`
  );
  const x0 = G.s.P.x,
    y0 = G.s.P.y;
  G.key('ArrowUp', true);
  G.key('ArrowLeft', true);
  G.step(30);
  release(G);
  G.step();
  const d = Math.hypot(G.s.P.x - x0, G.s.P.y - y0),
    straight = G.api.SPEED * 0.5;
  check(
    Math.abs(d - straight) < 3,
    `signature: diagonal flight is no faster than straight flight (${d.toFixed(1)} vs ${straight.toFixed(1)} px in half a second)`
  );
});

run('signature: health and collisions', () => {
  const G = quiet(),
    h0 = G.s.hull,
    P = G.s.P;
  G.api.spawn('dart', P.x, P.y - 30, { vx: 0, vy: 80 });
  for (let i = 0; i < 90 && G.s.hull === h0; i++) G.step();
  const afterDart = G.s.hull;
  G.secs(2);
  G.api.spawn('rock', P.x, P.y - 30, { vx: 0, vy: 60, spin: 1 });
  for (let i = 0; i < 90 && G.s.hull === afterDart; i++) G.step();
  check(
    afterDart === h0 - 1 && G.s.hull === h0 - 3,
    `signature: a ship hit costs 1 hull and a big rock costs 2 (${h0} -> ${afterDart} -> ${G.s.hull})`
  );
  G.secs(2);
  const h1 = G.s.hull;
  G.api.spawn('dart', P.x, P.y - 30, { vx: 0, vy: 80 });
  G.step(10);
  G.api.spawn('dart', P.x, P.y - 30, { vx: 0, vy: 80 });
  G.step(40);
  check(
    G.s.hull === h1 - 1,
    `signature: after a hit the ship blinks and can't be hit again straight away (${h1} -> ${G.s.hull})`
  );
  G.secs(2);
  G.api.set('hull', 1);
  G.api.spawn('dart', P.x, P.y - 30, { vx: 0, vy: 80 });
  for (let i = 0; i < 90 && G.s.mode === 'play' && G.s.P.state === 'alive'; i++) G.step();
  const dead = G.s.P.state === 'dead';
  for (let i = 0; i < 60 * 5 && G.s.mode === 'play'; i++) G.step();
  check(
    dead && G.s.mode === 'over' && G.s.hull === 0,
    `signature: losing the last hull point ends the game (no spare ships) (mode ${G.s.mode})`
  );
});

run('signature: shooting rocks and enemies', () => {
  const G = quiet(),
    P = G.s.P;
  G.api.spawn('rock', P.x, P.y - 90, { vx: 0, vy: 0, spin: 1 });
  G.key('Space', true);
  for (let i = 0; i < 120 && G.s.rocks < 1; i++) G.step();
  G.key('Space', false);
  const lets = G.s.ents.filter(e => e.k === 'rocklet').length;
  check(
    G.s.rocks === 1 && lets === 2,
    `signature: a big rock takes 3 hits and breaks into 2 small rocks (${G.s.rocks} broken, ${lets} pieces)`
  );
  G.api.clear();
  G.step();
  const k0 = G.s.kills,
    sc0 = G.s.score;
  G.api.spawn('dart', P.x, P.y - 100, { vx: 0, vy: 0 });
  G.key('Space', true);
  G.step(20);
  G.key('Space', false);
  G.step(40);
  check(
    G.s.kills === k0 + 1 && G.s.score >= sc0 + 100,
    `signature: one shot downs a dart for 100 points (score +${G.s.score - sc0})`
  );
  // Brutes: 8 hits each, and about half leave a power-up behind (when no capsule has come for 8 seconds or more). Shoot down 20 of them.
  let shotsTaken = [],
    drops = 0;
  for (let n = 0; n < 20; n++) {
    G.api.clear();
    G.step();
    G.api.set('hull', 8);
    G.s.timers.cap = 10;
    G.api.spawn('brute', P.x, P.y - 100, { st: 'test', vy: 0 });
    const h0 = G.s.hits;
    G.key('Space', true);
    for (let i = 0; i < 300 && G.s.ents.some(e => e.k === 'brute'); i++) G.step();
    G.key('Space', false);
    shotsTaken.push(G.s.hits - h0);
    if (G.s.ents.some(e => e.k === 'cap')) drops++;
  }
  check(
    G.s.kills === k0 + 21 && shotsTaken.every(h => h === 8),
    `signature: a brute takes 8 hits to bring down (${[...new Set(shotsTaken)].join(',')})`
  );
  check(
    drops >= 4 && drops <= 16,
    `signature: about half of brutes drop a power-up (${drops} of 20)`
  );
  G.api.clear();
  G.step();
  G.s.timers.cap = 30;
  let early = 0;
  for (let n = 0; n < 10; n++) {
    G.api.spawn('brute', P.x, P.y - 100, { st: 'test', vy: 0 });
    G.key('Space', true);
    for (let i = 0; i < 300 && G.s.ents.some(e => e.k === 'brute'); i++) G.step();
    G.key('Space', false);
    if (G.s.ents.some(e => e.k === 'cap')) early++;
    G.api.clear();
    G.s.timers.cap = 30;
  }
  check(
    early === 0,
    `signature: right after a power-up, enemies drop no more for a while (${early} of 10 brutes dropped one)`
  );
});

run('signature: shield', () => {
  const G = quiet(),
    P = G.s.P,
    h0 = G.s.hull;
  G.api.dropCap(P.x, P.y - 30, 'shield');
  for (let i = 0; i < 180 && !G.s.P.shield; i++) G.step();
  G.step(30);
  const up = G.s.P.shield === 3;
  for (let n = 0; n < 3; n++) {
    G.api.spawn('dart', P.x, P.y - 30, { vx: 0, vy: 80 });
    G.step(50);
  }
  const absorbed = G.s.hull === h0 && G.s.P.shield === 0;
  G.api.spawn('dart', P.x, P.y - 30, { vx: 0, vy: 80 });
  G.step(50);
  check(
    up && absorbed && G.s.hull === h0 - 1,
    `signature: flying into a shield capsule gives a 3-hit shield; the 4th hit costs hull (hull ${h0} -> ${G.s.hull})`
  );
  G.api.collect('shield');
  G.secs(16);
  check(G.s.P.shield === 0, 'signature: an unused shield fades after 15 seconds');
});

run('signature: rapid fire and multi-shot', () => {
  const G = quiet();
  const volleys = () => {
    const s0 = G.s.shots;
    G.key('Space', true);
    G.secs(2);
    G.key('Space', false);
    G.step();
    return G.s.shots - s0;
  };
  const normal = volleys();
  G.api.collect('rapid');
  const rapid = volleys();
  check(
    rapid >= normal * 1.8,
    `signature: rapid fire about doubles the rate of fire (${normal} -> ${rapid} shots in 2 seconds)`
  );
  G.secs(10);
  const after = volleys();
  check(
    Math.abs(after - normal) <= 1,
    `signature: rapid fire wears off after 10 seconds (${after} shots)`
  );
  G.api.clear();
  G.step(20);
  G.api.collect('multi');
  G.key('Space', true);
  G.step();
  G.key('Space', false);
  const spread = G.s.pb.map(b => Math.sign(Math.round(b.vx)));
  check(
    G.s.pb.length === 3 && spread.includes(-1) && spread.includes(0) && spread.includes(1),
    `signature: multi-shot fires 3 shots in a fan (${G.s.pb.length} shots)`
  );
});

run('signature: repair and bonus hull', () => {
  const G = quiet(),
    MAXH = G.api.MAXH;
  G.api.set('hull', 3);
  G.api.collect('repair');
  const fixed = G.s.hull === 4;
  G.api.set('hull', MAXH);
  G.api.collect('repair');
  check(
    fixed && G.s.hull === MAXH,
    `signature: a repair capsule restores 1 hull, never above ${MAXH}`
  );
  G.api.set('hull', 4);
  G.api.set('score', 19990);
  G.api.addScore(20);
  check(G.s.hull === 5, `signature: reaching 20000 points adds 1 hull (${G.s.hull})`);
});

run('signature: survival score and time', () => {
  const G = quiet(),
    sc0 = G.s.score,
    t0 = G.s.time;
  G.secs(10);
  check(
    Math.abs(G.s.time - t0 - 10) < 0.05 && G.s.score - sc0 >= 90 && G.s.score - sc0 <= 110,
    `signature: the clock runs while you fly and every second survived scores 10 (+${G.s.score - sc0} in 10 s)`
  );
  G.tap('KeyP');
  const tp = G.s.time;
  G.secs(3);
  G.tap('KeyP');
  check(
    G.s.time - tp < 0.1,
    `signature: the clock stops while paused (${(G.s.time - tp).toFixed(2)} s passed in 3 paused seconds)`
  );
});

run('signature: levels and difficulty', () => {
  const G = quiet(),
    L = G.api.LEVEL_LEN;
  G.api.set('levelT', L - 0.5);
  const sc0 = G.s.score;
  G.secs(1);
  check(
    G.s.level === 2 && G.s.banner > 0 && G.s.score - sc0 >= 250,
    `signature: every ${L} seconds survived is a new level, with a banner and a bonus (level ${G.s.level}, +${G.s.score - sc0})`
  );
  // Count what arrives in 30 seconds at level 1 and at level 10, with the ship kept alive.
  const rate = lvl => {
    const R = boot();
    R.tap();
    R.secs(3.5);
    R.api.set('level', lvl);
    const s0 = Object.assign({}, R.s.spawned),
      alive = () => R.api.set('hull', 8);
    for (let i = 0; i < 60 * 30; i++) {
      R.step();
      if (i % 30 === 0) {
        alive();
        R.s.P.inv = 9;
      }
    }
    const n = {};
    for (const k in R.s.spawned) n[k] = R.s.spawned[k] - (s0[k] || 0);
    return n;
  };
  const sum = n =>
    ['rock', 'dart', 'weaver', 'brute', 'seeker'].reduce((a, k) => a + (n[k] || 0), 0);
  const lo = rate(1),
    hi = rate(10);
  check(
    sum(hi) >= sum(lo) * 1.6,
    `signature: level 10 sends much more at you than level 1 (${sum(lo)} -> ${sum(hi)} arrivals in 30 seconds)`
  );
  check(
    !lo.weaver && !lo.brute && !lo.seeker && hi.weaver > 0 && hi.brute > 0 && hi.seeker > 0,
    `signature: weavers, brutes and seekers join in later levels (level 1: ${JSON.stringify(lo)})`
  );
  check(
    !lo.comet && hi.comet > 0,
    `signature: comets (warned, can't be shot) join from level 6 (${hi.comet || 0} at level 10)`
  );
  const capped = rate(40);
  check(
    sum(capped) <= sum(rate(20)) * 1.3,
    `signature: difficulty stops rising after level 20, so late levels stay playable (${sum(capped)} arrivals at level 40)`
  );
});

run('signature: comets', () => {
  const G = quiet(),
    P = G.s.P,
    h0 = G.s.hull;
  G.api.set('level', 6);
  G.api.spawn('warn', P.x, 0);
  G.step(30);
  const warned = G.s.ents.some(e => e.k === 'warn') && !G.s.ents.some(e => e.k === 'comet');
  G.key('Space', true);
  for (let i = 0; i < 60 && !G.s.ents.some(e => e.k === 'comet'); i++) G.step();
  const fell = G.s.ents.find(e => e.k === 'comet');
  let hitByShot = false;
  for (let i = 0; i < 90 && G.s.hull === h0; i++) {
    G.step();
    if (fell && fell.hp < 1) hitByShot = true;
  }
  G.key('Space', false);
  check(
    warned && fell && !hitByShot && G.s.hull === h0 - 2,
    `signature: a comet's lane is marked first, shots pass through it, and it costs 2 hull (${h0} -> ${G.s.hull})`
  );
  G.secs(2);
  const h1 = G.s.hull;
  G.api.spawn('warn', P.x, 0);
  G.step(10);
  G.key('ArrowRight', true);
  G.step(25);
  G.key('ArrowRight', false);
  G.secs(3);
  check(G.s.hull === h1, 'signature: moving out of the marked lane dodges the comet');
});

// 5. Shared vault-core checks, the same in every game.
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
