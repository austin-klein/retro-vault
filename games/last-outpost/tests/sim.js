// Tests for Last Outpost. Run from the game's folder:   node tests/sim.js
// The shared harness (tools/harness.js at the top of the Retro Vault folder) runs the game's real script from
// ../index.html in Node with a stubbed canvas, DOM, storage and clock, and drives it with keyboard events
// and fake controllers. The game exposes its state through the test hook at the bottom of index.html
// (globalThis.__TEST__.api). Exits with code 1 if any check fails.

const { boot, setBtn, coreChecks } = require('../../../tools/harness').forGame(
  require('path').join(__dirname, '..')
);
const A = 0,
  B = 1,
  X = 2,
  START = 9,
  SELECT = 8,
  LEFT = 14,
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
const r1 = v => Math.round(v * 10) / 10;
const angDiff = (a, b) => {
  let d = Math.abs(a - b) % (2 * Math.PI);
  return d > Math.PI ? 2 * Math.PI - d : d;
};
// Quiet: no new creatures, no supply pods, computer crew standing still, nothing on the field.
function hush(G, cpu = false) {
  G.api.set('spawnOff', true);
  G.api.set('podsOff', true);
  if (!cpu) G.api.set('cpuFrozen', true);
  G.api.clearBugs();
}
// Start a game from the title with the keyboard (Space twice): cpus computer crew come along.
function game(G, cpus = 0, quiet = true, cpu = false) {
  G.api.set('cpuSet', cpus);
  G.tap();
  G.secs(0.6);
  G.tap();
  G.step();
  if (quiet) hush(G, cpu);
  return G.s.P;
}
// Two people on one keyboard (WASD + E, arrows + full stop), no computer crew.
function duo(G) {
  G.api.set('cpuSet', 0);
  G.tap();
  G.secs(0.3);
  G.tap('Slash');
  G.secs(0.3);
  G.tap('Enter');
  G.step();
  hush(G);
  return G.s.units;
}
const hold = (G, code, secs) => {
  G.key(code, true);
  G.secs(secs);
  G.key(code, false);
  G.step();
};
// Run until fn() is true (or the time runs out); returns whether it happened.
function until(G, fn, secs = 10) {
  for (let i = 0; i < secs * 60; i++) {
    if (fn()) return true;
    G.step();
  }
  return fn();
}
const wallAt = (G, side, c) =>
  G.s.walls.find(w => w.side === side && (side % 2 ? w.cx === c : w.cy === c));
// New shots this player fires while fn runs.
function shotsBy(G, u, fn) {
  const seen = new Set(G.s.shots),
    got = [];
  const tick = () => {
    for (const s of G.s.shots) if (!seen.has(s)) (seen.add(s), s.o === u && got.push(s));
  };
  const step0 = G.step;
  G.step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      step0(1);
      tick();
    }
  };
  try {
    fn();
  } finally {
    G.step = step0;
  }
  return got;
}

/* ---------- soak: the computer crew plays (player 1 too) for 30 simulated minutes ---------- */
run('soak', () => {
  const G = boot();
  G.api.set('autoAll', true);
  G.api.newGame('kA');
  const waves = [],
    games = [];
  let longest = 0,
    fightT = 0,
    w = 0,
    maxBugs = 0,
    kills = 0,
    jobs = { fixes: 0, builds: 0, revives: 0, downs: 0 },
    scrapMax = 0,
    used = {}, // this game's unlocks seen in use
    gotAt = {}, // the wave each was taken before
    unused = [], // unlocks a game took and never used
    taken = 0,
    lastMines = 0,
    coilMiss = [], // games past wave 12 whose crew never built a TESLA COIL
    spiked = 0, // games whose crew put spikes on a wall
    over = false; // this game's end is counted (once: the clock stands still while initials are typed)
  for (let f = 0; f < 60 * 60 * 30; f++) {
    G.step();
    const s = G.s;
    if (s.mode === 'play') {
      if (s.phase === 'fight') longest = Math.max(longest, (fightT += 1 / 60));
      else fightT = 0;
      if (s.wave !== w) w = s.wave;
      maxBugs = Math.max(maxBugs, s.bugs.length);
      scrapMax = Math.max(scrapMax, s.scrap);
      if (s.mines.length > lastMines) used.mines = 1;
      lastMines = s.mines.length;
      if (s.pads.some(p => p.lv === 4)) used.cannon = 1;
      if (s.core.shield > 0) used.shield = 1;
      if (s.medic.built) used.medic = 1;
      if (s.pads.some(p => p.coil && p.lv)) used.coil = 1;
      if (s.walls.some(w => w.lv === 3)) used.spike = 1;
      for (const k in s.got) if (!(k in gotAt)) gotAt[k] = s.wave;
    } else if (s.mode === 'over' && !over) {
      over = true;
      games.push(s.wave);
      for (const k of K.BIG)
        if (s.got[k]) {
          taken++;
          // one taken in the last waves of a game may not have had time (or scrap) to be used
          if (!used[k] && s.wave - gotAt[k] >= 3)
            unused.push(k + ' (taken at wave ' + gotAt[k] + ', lost at ' + s.wave + ')');
        }
      if (s.wave > 12 && !used.coil) coilMiss.push(s.wave);
      if (used.spike) spiked++;
      used = {};
      gotAt = {};
      lastMines = 0;
      kills += s.kills;
      for (const p of s.roster) for (const k in jobs) jobs[k] += p[k];
    } else if (s.mode === 'results' && s.modeT > 2) {
      G.api.newGame('kA');
      over = false;
      fightT = 0;
      w = 0;
    }
  }
  games.sort((a, b) => a - b);
  const med = games[(games.length / 2) | 0];
  check(games.length >= 1, `soak: 30 minutes of play, no runtime errors (${games.length} games)`);
  check(
    med >= 12,
    `soak: the computer crew holds out for a while, past the first regroup (waves reached ${games.join(', ')}; median ${med})`
  );
  check(
    taken > 0 && unused.length === 0,
    `soak: unlocks are picked and the computer crew uses them (${taken} taken in ${games.length} games${unused.length ? '; never used: ' + unused.join(', ') : ''})`
  );
  check(
    coilMiss.length === 0 && spiked > 0,
    `soak: the computer crew builds TESLA COILS (in every game past wave 12${coilMiss.length ? '; not in games lost at ' + coilMiss.join(', ') : ''}) and spiked walls (in ${spiked} of ${games.length} games)`
  );
  check(
    longest < 150,
    `soak: every wave ends (no creature stuck anywhere; longest wave ${Math.round(longest)} s)`
  );
  check(
    jobs.fixes > 50 && jobs.builds > 20 && jobs.downs > 0,
    `soak: the crew fixes, builds, gets downed and gets back up (${JSON.stringify(jobs)}, ${kills} creatures stopped, up to ${maxBugs} at once)`
  );
  check(scrapMax < 2000, `soak: scrap keeps getting spent (most in the bank ${scrapMax})`);
});

/* ---------- modes: title -> join -> play -> over -> results -> title, twice ---------- */
run('modes', () => {
  const G = boot();
  let ok = true,
    info = [];
  for (let k = 0; k < 2; k++) {
    G.tap();
    const j = G.s.mode === 'join';
    G.secs(0.6);
    G.tap();
    const p = G.s.mode === 'play' && G.s.phase === 'break' && G.s.wave === 0;
    const crew = G.s.units.length,
      cpus = G.s.roster.filter(r => r.cpu).length,
      sc = G.s.scrap;
    G.api.lose();
    const o = G.s.mode === 'over';
    G.secs(4.2);
    const r = G.s.mode === 'results';
    G.secs(1.2);
    G.tap();
    const t = G.s.mode === 'title';
    info.push([j, p, crew, cpus, sc, o, r, t].join('/'));
    ok = ok && j && p && crew === 4 && cpus === 3 && sc === K.START_SCRAP && o && r && t;
  }
  check(
    ok,
    `modes: title -> join -> play (you + 3 computer crew, ${K.START_SCRAP} scrap) -> over -> results -> title, twice (${info.join(' ')})`
  );
  // The first wave comes after the build time, from one side (east or west).
  const H = boot();
  game(H, 0, false);
  H.secs(K.FIRST_BREAK + 0.2);
  check(
    H.s.phase === 'fight' &&
      H.s.wave === 1 &&
      H.s.sides.length === 1 &&
      [0, 2].includes(H.s.sides[0]) &&
      H.s.toSpawn > 0,
    `modes: wave 1 starts after ${K.FIRST_BREAK} s of build time, from the ${H.s.sides[0] === 0 ? 'west' : 'east'} (${H.s.toSpawn} creatures to come)`
  );
  // Pause holds everything still; Esc while paused leaves without a score.
  H.secs(1);
  const b = H.api.spawn('skit', 20, 220),
    bx = b.x;
  H.tap('KeyP');
  H.secs(1);
  const still = H.s.paused && b && b.x === bx;
  H.tap('KeyP');
  H.secs(0.5);
  check(
    still && !H.s.paused && b.x !== bx,
    'modes: P pauses (creatures stand still) and P plays on'
  );
  const before = H.api.vc.scores.list().length;
  H.tap('KeyP');
  H.tap('Escape');
  check(
    H.s.mode === 'title' && H.api.vc.scores.list().length === before,
    'modes: Esc while paused quits to the title without a score in the table'
  );
});

/* ---------- moving, shooting and aiming ---------- */
run('controls', () => {
  const G = boot();
  const P = game(G);
  G.api.put(P, 160, 60);
  const x0 = P.x;
  hold(G, 'KeyD', 1);
  const dx = P.x - x0;
  check(
    dx > K.RUN * 0.85 && dx < K.RUN * 1.05 && Math.abs(P.aim) < 0.01,
    `controls: D runs right at about ${K.RUN} px a second (${r1(dx)}) and aims that way`
  );
  hold(G, 'KeyA', 0.2);
  check(angDiff(P.aim, Math.PI) < 0.01, 'controls: the aim follows the way you run (left)');
  G.api.put(P, 160, 60);
  P.aim = 0;
  const n = shotsBy(G, P, () => hold(G, 'Space', 2)).length,
    want = 2 / K.SHOT_CD;
  check(
    Math.abs(n - want) <= 2,
    `controls: holding Space fires steadily (${n} shots in 2 s, about ${want})`
  );
  // Aim help for keyboard and touch: a creature near the aim line gets the shot.
  G.api.set('bugsFrozen', true);
  const a = 0.45;
  G.api.spawn('skit', P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 80);
  P.aim = 0;
  G.secs(0.3);
  const s1 = shotsBy(G, P, () => G.tap('Space'))[0];
  G.api.clearBugs();
  G.api.spawn('skit', P.x + Math.cos(1.2) * 80, P.y + Math.sin(1.2) * 80);
  G.secs(0.3);
  const s2 = shotsBy(G, P, () => G.tap('Space'))[0];
  check(
    s1 &&
      angDiff(Math.atan2(s1.vy, s1.vx), a) < 0.03 &&
      s2 &&
      angDiff(Math.atan2(s2.vy, s2.vx), 0) < 0.01,
    `controls: aim help turns a shot onto a creature ${r1(a)} rad off the aim, not one 1.2 rad off`
  );
  G.api.clearBugs();
  // Shots hit and kill.
  const b = G.api.spawn('skit', P.x + 60, P.y);
  P.aim = 0;
  const hp = b.hp;
  hold(G, 'Space', 1.5);
  check(b.dead && G.s.kills === 1, `controls: shots stop a SKITTER (${hp} hits) and it counts`);
  check(
    G.s.scraps.length >= 1 && G.s.score >= K.KIND.skit.pts,
    `controls: a stopped creature drops scrap and scores ${K.KIND.skit.pts}`
  );
  // Scrap is picked up by walking over it, into the team's bank.
  G.api.clearBugs();
  const sc = G.s.scrap,
    pts = G.s.score;
  G.api.scrapAt(P.x + 3, P.y);
  G.secs(0.3);
  check(
    G.s.scrap === sc + 1 && G.s.score === pts + K.SCRAP_PTS,
    `controls: walking over scrap adds it to the team bank (+1) and scores ${K.SCRAP_PTS}`
  );
});

/* ---------- the signature: work (fix, build, reload, upgrade, steel, core, revive) ---------- */
run('work', () => {
  const G = boot();
  const P = game(G);
  const w = wallAt(G, 0, 126);
  w.hp = 10;
  G.api.put(P, 109, 126);
  G.step();
  const lbl = P.near && P.near.k;
  hold(G, 'KeyE', 0.5);
  check(
    lbl === 'fixw' && Math.abs(w.hp - (10 + K.FIX_WALL * 0.5)) < 1,
    `work: holding E at a damaged wall fixes it (${K.FIX_WALL} a second: 10 -> ${r1(w.hp)})`
  );
  hold(G, 'KeyE', 1.5);
  check(w.hp === w.max, 'work: a fixed wall stops at full health');
  // Holding on after the fix doesn't start a paid job (steel): that takes a fresh press.
  check(w.lv === 1 && G.s.scrap === K.START_SCRAP, 'work: holding on after a fix spends no scrap');
  w.hp = 5;
  const x0 = P.x;
  G.key('KeyD', true);
  G.key('KeyE', true);
  G.secs(0.5);
  const x1 = P.x;
  G.key('KeyD', false);
  G.key('KeyE', false);
  G.step();
  check(x1 === x0 && w.hp > 5, 'work: you stand still while you work');
  G.secs(0.5);
  G.api.put(P, 109, 126);
  // Rebuild a broken panel (3 scrap) and make a full one steel (8 scrap).
  w.hp = 0;
  G.api.set('scrap', 10);
  hold(G, 'KeyE', K.NEED.rebuild + 0.1);
  const rb = w.hp === w.max && G.s.scrap === 10 - K.REBUILD_COST;
  G.api.set('scrap', 10);
  hold(G, 'KeyE', K.NEED.steel + 0.1);
  check(rb, `work: a broken wall is rebuilt in ${K.NEED.rebuild} s for ${K.REBUILD_COST} scrap`);
  check(
    w.lv === 2 &&
      w.max === K.WALL_HP[2] &&
      w.hp === K.WALL_HP[2] &&
      G.s.scrap === 10 - K.STEEL_COST,
    `work: a full wall turns to steel (${K.WALL_HP[2]} health) for ${K.STEEL_COST} scrap (${w.lv}, ${w.max}, scrap ${G.s.scrap})`
  );
  // Build a turret on a pad: 15 scrap, 1.6 s.
  const pad = G.s.pads[0];
  G.api.put(P, pad.x, pad.y + 4);
  G.api.set('scrap', 10);
  hold(G, 'KeyE', 2);
  const poor = pad.lv === 0 && G.s.scrap === 10 && pad.pr === 0;
  G.step();
  check(
    poor && P.near && P.near.k === 'build',
    'work: with too little scrap nothing is built and nothing is spent (NEED 15)'
  );
  G.api.set('scrap', K.START_SCRAP);
  const b0 = P.st.builds;
  hold(G, 'KeyE', K.NEED.build - 0.3);
  const notYet = pad.lv === 0;
  hold(G, 'KeyE', 0.4);
  check(
    notYet && pad.lv === 1 && pad.ammo === K.T_AMMO[1] && G.s.scrap === K.START_SCRAP - K.T_COST[0],
    `work: holding E on a pad builds a turret in ${K.NEED.build} s for ${K.T_COST[0]} scrap`
  );
  check(P.st.builds === b0 + 1, 'work: the build counts for the builder');
  // Reload (4 scrap) and upgrade (20, then 30).
  pad.ammo = 0;
  G.api.set('scrap', 30);
  hold(G, 'KeyE', K.NEED.reload + 0.1);
  check(
    pad.ammo === K.T_AMMO[1] && G.s.scrap === 30 - K.RELOAD_COST,
    `work: an empty turret is reloaded in ${K.NEED.reload} s for ${K.RELOAD_COST} scrap`
  );
  G.api.set('scrap', 50);
  hold(G, 'KeyE', K.NEED.upgrade + 0.1);
  check(
    pad.lv === 2 && G.s.scrap === 50 - K.T_COST[1],
    `work: a full turret upgrades to level 2 for ${K.T_COST[1]} scrap`
  );
  hold(G, 'KeyE', K.NEED.upgrade + 0.1);
  hold(G, 'KeyE', K.NEED.upgrade + 0.1);
  check(
    pad.lv === 3 && G.s.scrap === 50 - K.T_COST[1] - K.T_COST[2] && !G.api.jobOf(pad),
    'work: level 3 is the top, with nothing more to do there'
  );
  // Work left half done drains away.
  const p1 = G.s.pads[1];
  G.api.put(P, p1.x, p1.y + 4);
  G.api.set('scrap', 100);
  hold(G, 'KeyE', 1);
  const half = p1.pr;
  G.secs(3);
  check(
    half > 0.9 && p1.pr === 0 && p1.lv === 0,
    'work: a job left half done drains back to nothing'
  );
  // The core: fixed for scrap (1 per 4 health).
  G.s.core.hp = 50;
  G.api.put(P, K.CX, K.CY + 16);
  G.api.set('scrap', 10);
  hold(G, 'KeyE', 1.95); // just short of the 16th point, so the count of scrap isn't on a knife's edge
  const got = G.s.core.hp - 50;
  check(
    got > 14 && got < 17 && G.s.scrap === 10 - Math.floor(got / K.CORE_PER_SCRAP),
    `work: holding E at the core fixes it for scrap (+${r1(got)} health for ${10 - G.s.scrap} scrap)`
  );
  G.api.set('scrap', 0);
  const h0 = G.s.core.hp;
  hold(G, 'KeyE', 1);
  check(G.s.core.hp === h0, 'work: no scrap, no core repairs');
});

/* ---------- teamwork: two pairs of hands, reviving ---------- */
run('teamwork', () => {
  const G = boot();
  const [P1, P2] = duo(G);
  check(G.s.units.length === 2 && !P1.cpu && !P2.cpu, 'teamwork: two people join on one keyboard');
  const pad = G.s.pads[2];
  G.api.set('scrap', 40);
  G.api.put(P1, pad.x - 3, pad.y - 4);
  G.api.put(P2, pad.x + 3, pad.y - 4);
  G.key('KeyE', true);
  G.key('Period', true);
  G.secs(K.NEED.build / 2 + 0.1);
  G.key('KeyE', false);
  G.key('Period', false);
  G.step();
  check(
    pad.lv === 1,
    `teamwork: two working together build a turret in half the time (${K.NEED.build / 2} s)`
  );
  // A downed crewmate: hold E next to them.
  G.api.hurt(P2, 9);
  const dn = P2.state === 'down';
  G.api.put(P1, P2.x + 6, P2.y);
  G.api.put(P2, P2.x, P2.y);
  const sc = G.s.score;
  hold(G, 'KeyE', K.NEED.revive - 0.3);
  const notYet = P2.state === 'down';
  hold(G, 'KeyE', 0.4);
  check(
    dn &&
      notYet &&
      P2.state === 'ok' &&
      P2.hp === K.REVIVE_HP &&
      P1.st.revives === 1 &&
      G.s.score === sc + K.REVIVE_PTS,
    `teamwork: a downed crewmate is revived in ${K.NEED.revive} s with ${K.REVIVE_HP} health (+${K.REVIVE_PTS})`
  );
  // Nobody comes: they get up by themselves after a while.
  G.api.put(P1, 300, 220);
  G.secs(2);
  G.api.hurt(P2, 9);
  G.secs(K.DOWN_T - 0.5);
  const still = P2.state === 'down';
  G.secs(0.7);
  check(
    still && P2.state === 'ok',
    `teamwork: alone, a downed crew member gets up after ${K.DOWN_T} s`
  );
  // Down, you can't move or shoot.
  G.api.hurt(P1, 9);
  const x = P1.x,
    n = shotsBy(G, P1, () => {
      G.key('KeyD', true);
      G.key('Space', true);
      G.secs(1);
      G.key('KeyD', false);
      G.key('Space', false);
    }).length;
  check(P1.x === x && n === 0, 'teamwork: a downed crew member can neither move nor shoot');
  // Each keyboard half drives its own crew member.
  G.secs(K.DOWN_T);
  const a = P1.x,
    b = P2.x;
  hold(G, 'ArrowLeft', 0.5);
  check(P2.x < b - 20 && P1.x === a, 'teamwork: the arrows move player 2 only');
});

/* ---------- health: hits, safe time, healing by the core, pods ---------- */
run('health', () => {
  const G = boot();
  const P = game(G);
  G.api.put(P, 300, 60);
  G.api.spawn('skit', 304, 60);
  G.secs(0.2);
  const h1 = P.hp;
  G.secs(0.5);
  check(
    h1 === K.HP_MAX - 1 && P.hp === h1,
    `health: claws take a hit, then ${K.HURT_T} s safe (${h1}, ${P.hp})`
  );
  G.api.clearBugs();
  G.api.put(P, K.CX, K.CY + 16);
  P.hp = 3;
  G.secs(K.HEAL_T + 0.1);
  check(P.hp === 4, `health: standing by the core heals a hit every ${K.HEAL_T} s`);
  G.api.put(P, 280, 200);
  P.hp = 3;
  G.secs(K.HEAL_T + 0.5);
  check(P.hp === 3, 'health: away from the core, no healing');
  // Supply pods: RAPID, SPREAD, SCRAP.
  P.aim = 0;
  G.api.pod(0, P.x, P.y);
  G.step(2);
  const n = shotsBy(G, P, () => hold(G, 'Space', 1)).length;
  check(
    P.rapidT > 0 && Math.abs(n - 1 / 0.09) <= 2,
    `health: a RAPID pod nearly doubles the fire rate (${n} shots a second)`
  );
  G.api.pod(1, P.x, P.y);
  G.step(2);
  G.secs(0.3);
  const sp = shotsBy(G, P, () => G.tap('Space')).length;
  check(sp === 3, `health: a SPREAD pod fires 3 shots at once (${sp})`);
  const sc = G.s.scrap;
  G.api.pod(2, P.x, P.y);
  G.step(2);
  check(G.s.scrap === sc + K.POD_SCRAP, `health: a SCRAP pod adds ${K.POD_SCRAP} to the bank`);
  // In the build time powers hold; during a wave they wear off.
  G.api.set('phase', 'break');
  G.api.set('phaseT', 0);
  const r0 = P.rapidT,
    s0 = P.spreadT;
  G.secs(K.FIRST_BREAK - 1);
  check(
    G.s.phase === 'break' && P.rapidT === r0 && P.spreadT === s0 && r0 > 0,
    `health: powers don't wear off in the build time (RAPID ${r1(r0)} s left before and after)`
  );
  G.api.set('phase', 'fight');
  G.api.set('toSpawn', 50);
  G.secs(K.POWER_T);
  check(
    P.rapidT <= 0 && P.spreadT <= 0,
    `health: during a wave, powers wear off after ${K.POWER_T} s`
  );
});

/* ---------- supply pods: when they come ---------- */
run('pods', () => {
  const G = boot();
  game(G, 0, true);
  G.api.set('podsOff', false);
  // Count the pods that drop over some seconds of one wave (creatures still to come, none spawning).
  const drops = (w, secs, left) => {
    G.api.clearBugs();
    G.api.set('wave', w - 1);
    G.api.set('nextSides', [0]);
    G.api.startWave();
    if (left !== undefined) G.api.set('toSpawn', left);
    const seen = new Set(G.s.pods),
      at = [];
    for (let i = 0; i < secs * 60; i++) {
      G.step();
      for (const p of G.s.pods)
        if (!seen.has(p)) {
          seen.add(p);
          at.push(r1(G.s.phaseT));
        }
    }
    G.api.set('phase', 'break');
    G.api.set('phaseT', 0);
    return at;
  };
  const e = drops(4, 60),
    l = drops(12, 60);
  check(
    e[0] >= K.POD_FIRST[0] - 0.1 && e[0] <= K.POD_FIRST[1] + 0.1 && l[0] <= K.POD_FIRST[1] + 0.1,
    `pods: the first pod of a wave lands early (${e[0]} s in at wave 4, ${l[0]} s at wave 12)`
  );
  check(
    e.length >= 2 && e.length <= 3 && l.length >= 4 && l.length > e.length,
    `pods: from wave ${K.LATE_WAVE} they come more often (a minute of wave 4: ${e.length}, of wave 12: ${l.length})`
  );
  const t = G.s.waveTotal,
    late = drops(12, 40, Math.floor(t * K.POD_UNTIL));
  check(
    late.length === 0,
    `pods: none in the last part of a wave (${late.length} in 40 s with ${Math.round(K.POD_UNTIL * 100)}% left to come)`
  );
  // A pod on the ground waits through the build time.
  G.api.set('phase', 'break');
  G.api.set('phaseT', 0);
  G.api.set('podsOff', true);
  const pod = G.api.pod(0, 40, 200);
  G.secs(K.FIRST_BREAK - 1);
  check(
    G.s.pods.includes(pod) && pod.t === 0,
    'pods: a pod on the ground waits through the build time without fading'
  );
});

/* ---------- creatures, walls, turrets ---------- */
run('creatures', () => {
  const G = boot();
  const P = game(G);
  G.api.put(P, 300, 225);
  // A SKITTER chews through the wall in its way, then bites the core.
  const w = wallAt(G, 0, 126);
  const b = G.api.spawn('skit', 60, 126);
  until(G, () => b.state === 'chew', 5);
  const hp0 = w.hp;
  G.secs(2);
  check(
    b.state === 'chew' &&
      b.wall === w &&
      b.x < 98 &&
      Math.abs(hp0 - w.hp - 2 * K.KIND.skit.chew) < 0.5,
    `creatures: a SKITTER stops at the wall and chews it (${K.KIND.skit.chew} a second)`
  );
  until(G, () => w.hp <= 0, 10);
  const broke = w.hp === 0;
  until(G, () => b.state === 'bite', 8);
  const c0 = G.s.core.hp;
  G.secs(1);
  check(
    broke && b.state === 'bite' && Math.abs(c0 - G.s.core.hp - K.KIND.skit.bite) < 0.1,
    `creatures: then walks through the hole and bites the core (${r1(c0 - G.s.core.hp)} a second)`
  );
  G.api.clearBugs();
  // The next one goes round to the hole instead of chewing.
  const w1 = wallAt(G, 0, 110),
    b2 = G.api.spawn('skit', 60, 100);
  until(G, () => b2.x > K.IN.x0 + 4, 8);
  check(
    b2.x > K.IN.x0 + 4 && w1.hp === w1.max,
    'creatures: the next creature finds the hole next door instead of chewing'
  );
  G.api.clearBugs();
  G.api.buildBase();
  // A SPITTER stops out of reach and spits; its acid eats the wall in between.
  const sp = G.api.spawn('spit', 30, 132);
  until(G, () => sp.state === 'spit', 8);
  G.secs(5);
  const wd = G.s.walls.filter(x => x.side === 0 && x.hp < x.max);
  check(
    sp.state === 'spit' && sp.x < 98 && wd.length >= 1,
    `creatures: a SPITTER spits from ${K.KIND.spit.range} px away and the acid hits the wall in between (x ${Math.round(sp.x)})`
  );
  G.api.clearBugs();
  G.api.buildBase();
  // ...but never from off the screen, where nobody could see or shoot it (an outer turret is in reach from there).
  Object.assign(G.s.pads[5], { lv: 1, hp: K.T_HP, ammo: K.T_AMMO[1] });
  G.api.set('bugsFrozen', false);
  const sp2 = G.api.spawn('spit', K.W + 6, 134);
  sp2.hp = sp2.max = 999;
  until(G, () => sp2.state === 'spit', 8);
  check(
    sp2.state === 'spit' && sp2.x < K.W - 8,
    `creatures: a SPITTER walks onto the screen before it spits (x ${Math.round(sp2.x)})`
  );
  G.api.clearBugs();
  G.api.buildBase();
  // A DARTWING flies over the walls and bursts on the core.
  const g = G.api.spawn('glide', 30, 134),
    c1 = G.s.core.hp;
  until(G, () => g.dead, 10);
  check(
    g.dead && G.s.core.hp === c1 - K.KIND.glide.blast && G.s.walls.every(x => x.hp === x.max),
    `creatures: a DARTWING flies over the walls and bursts on the core (-${K.KIND.glide.blast})`
  );
  // Turrets shoot what's in range, run out of ammo, and acid can wreck them.
  G.api.buildBase();
  const pad = G.s.pads[4];
  Object.assign(pad, { lv: 1, hp: K.T_HP, ammo: K.T_AMMO[1] });
  const t = G.api.spawn('skit', 20, 134);
  G.api.set('bugsFrozen', true);
  until(G, () => t.dead, 6);
  check(
    t.dead && pad.ammo < K.T_AMMO[1],
    `creatures: a turret shoots creatures within ${K.T_RANGE[1]} px`
  );
  pad.ammo = 0;
  const t2 = G.api.spawn('skit', 20, 134);
  G.secs(2);
  check(!t2.dead && t2.hp === t2.max, 'creatures: an empty turret stops shooting');
  G.api.clearBugs();
  pad.hp = 5;
  G.api.acidAt(40, 134, 90, 0);
  G.secs(0.5);
  check(
    pad.lv === 0 && pad.hp === 0,
    'creatures: acid can wreck a turret (it has to be built again)'
  );
  G.api.set('bugsFrozen', false);
  // Skitters chase a crew member close by.
  G.api.put(P, 40, 200);
  const c = G.api.spawn('skit', 60, 200);
  G.secs(0.5);
  check(c.tgt === P && c.x < 60, 'creatures: a SKITTER goes for a crew member close by');
  G.api.clearBugs();
  // Every wall intact: nothing on foot can get in.
  let leaks = 0;
  for (let i = 0; i < 360; i += 3) {
    const a = (i * Math.PI) / 180;
    let x = K.CX + Math.cos(a) * 200,
      y = K.CY + Math.sin(a) * 200;
    for (let k = 0; k < 400; k++) {
      x += (K.CX - x) / 100;
      y += (K.CY - y) / 100;
      if (G.api.blocker(x, y, 4)) break;
      if (x > K.IN.x0 && x < K.IN.x1 && y > K.IN.y0 && y < K.IN.y1) {
        leaks++;
        break;
      }
    }
  }
  check(
    leaks === 0 && G.s.walls.length === 26,
    `creatures: 26 wall panels and 4 posts close the outpost all round (${leaks} ways in out of 120)`
  );
});

/* ---------- waves ---------- */
run('waves', () => {
  const G = boot();
  game(G, 0, true);
  G.api.set('phase', 'fight');
  G.api.set('toSpawn', 0);
  G.api.set('wave', 3);
  const P = G.s.P,
    sc = G.s.scrap,
    pts = G.s.score;
  G.api.hurt(P, 9);
  G.step(2);
  check(
    G.s.phase === 'break' &&
      G.s.scrap === sc + K.WAVE_SCRAP + 3 &&
      G.s.score === pts + 3 * K.WAVE_PTS &&
      P.state === 'ok',
    `waves: a held wave gives ${K.WAVE_PTS} x its number, ${K.WAVE_SCRAP} + its number in scrap, and the downed get up (no perfect-wave bonus before wave ${K.PERFECT_FROM})`
  );
  G.secs(K.BREAK_T + 0.1);
  check(
    G.s.phase === 'fight' && G.s.wave === 4,
    `waves: the next wave comes after ${K.BREAK_T} s of build time`
  );
  // From the big late waves on, the build time is longer.
  G.api.clearBugs();
  G.api.set('wave', K.LATE_WAVE);
  G.api.set('toSpawn', 0);
  G.api.set('bossLeft', 0);
  G.step(2);
  const b0 = G.s.phase === 'break';
  G.secs(K.BREAK_LATE - 0.5);
  const still = G.s.phase === 'break';
  G.secs(0.7);
  check(
    b0 && still && G.s.phase === 'fight' && G.s.wave === K.LATE_WAVE + 1,
    `waves: after wave ${K.LATE_WAVE} the build time is ${K.BREAK_LATE} s`
  );
  // Bigger, tougher, from more sides.
  const look = w => {
    G.api.set('wave', w - 1);
    G.api.set('nextSides', [0, 1, 2, 3].slice(0, 1));
    G.api.startWave();
    const n = G.s.toSpawn,
      b = G.api.spawn('skit', 0, 0),
      hp = b.hp;
    G.api.clearBugs();
    return [n, hp];
  };
  const [n2, h2] = look(2),
    [n9, h9] = look(9),
    [n19, h19] = look(19);
  check(
    n2 < n9 && n9 < n19 && h2 < h9 && h9 < h19,
    `waves: each wave is bigger and its creatures tougher (wave 2: ${n2} x ${h2} health, 9: ${n9} x ${h9}, 19: ${n19} x ${h19})`
  );
  G.api.set('phase', 'break');
  const sides = [];
  for (const w of [1, 4, 7, 14, 15]) {
    G.api.set('wave', w - 1);
    G.api.set('toSpawn', 0);
    G.api.waveClear();
    sides.push(G.s.nextSides.length);
  }
  G.api.set('choice', null);
  check(
    sides.join() === '1,2,3,3,4',
    `waves: later waves come from more sides, all four from wave 15 (${sides.join(', ')})`
  );
  // From wave 10: gentle up to 14, a step up at 15, then a jump after each regroup.
  const lv = [9, 10, 11, 12, 13, 14, 15, 19, 20, 25].map(w => G.api.level(w));
  check(
    lv.join() === '9,10,10.5,11,11.5,12,13,14.6,16,19',
    `waves: how hard waves 9-15, 19, 20 and 25 are (${lv.join(', ')}): half steps through 14, then a step up after each regroup`
  );
  // Every fifth wave a CRAGMAW leads, and brings SKITTERs.
  G.api.set('spawnOff', false);
  G.api.set('wave', 4);
  G.api.set('nextSides', [2]);
  G.api.startWave();
  G.api.set('toSpawn', 0);
  until(G, () => G.s.bugs.some(b => b.k === 'boss'), 5);
  const boss = G.s.bugs.find(b => b.k === 'boss');
  G.api.set('bugsFrozen', false);
  G.secs(6.5);
  check(
    boss && G.s.bugs.filter(b => b.k === 'skit').length >= 2,
    `waves: wave 5 brings a CRAGMAW (${boss && boss.hp} health), which brings SKITTERs`
  );
  G.s.core.hp = 50;
  G.api.clearBugs();
  G.step(2);
  check(
    G.s.phase === 'break' && G.s.core.hp === 75,
    'waves: holding a CRAGMAW wave tops the core up (+25)'
  );
  // The core goes: game over, and the team's score goes to the table.
  G.api.set('score', 12340);
  G.api.put(P, 300, 225);
  G.s.core.hp = 0.5;
  G.api.spawn('skit', K.CX + K.CORE_R + 4, K.CY);
  until(G, () => G.s.mode === 'over', 5);
  check(G.s.mode === 'over', 'waves: when the core is gone the game is over');
  until(G, () => G.api.vc.scores.best() > 0, 4);
  check(
    G.api.vc.scores.best() === 12340,
    `waves: the team score goes in the high-score table (${G.api.vc.scores.best()})`
  );
});

/* ---------- regroup breaks and picking unlocks ---------- */
// Hold wave w (nothing left of it): the build time before wave w + 1 starts.
const holdWave = (G, w) => {
  G.api.clearBugs();
  G.api.set('phase', 'fight');
  G.api.set('wave', w);
  G.api.set('toSpawn', 0);
  G.api.set('bossLeft', 0);
  G.step(2);
};
run('regroup', () => {
  const G = boot();
  game(G, 0, true);
  holdWave(G, 9);
  const c = G.s.choice;
  check(
    G.s.phase === 'break' &&
      c &&
      c.opts.length === 2 &&
      c.opts[0] !== c.opts[1] &&
      c.opts.every(k => K.BIG.includes(k)),
    `regroup: after wave 9 the host picks one of two unlocks (${c && c.opts.join(' or ')})`
  );
  const t0 = G.s.phaseT;
  G.secs(3);
  check(G.s.choice && G.s.phaseT === t0, 'regroup: the game waits while the host picks');
  G.tap('KeyD');
  const s1 = G.s.choice.sel;
  G.tap('KeyA');
  const s0 = G.s.choice.sel;
  G.tap('KeyD');
  const pick = c.opts[1];
  G.tap('Space');
  check(
    s1 === 1 && s0 === 0 && !G.s.choice && G.s.got[pick] === 1 && !G.s.got[c.opts[0]],
    `regroup: D and A move between the cards, Space picks (${pick})`
  );
  check(
    G.s.breakLen === K.GRACE_T,
    `regroup: then ${K.GRACE_T} seconds to regroup before wave 10 (a CRAGMAW wave)`
  );
  G.secs(K.GRACE_T - 1);
  G.tap('Space');
  G.tap('Enter');
  G.tap('KeyE');
  const still = G.s.phase === 'break' && G.s.wave === 9;
  G.secs(1);
  check(
    still && G.s.phase === 'fight' && G.s.wave === 10,
    'regroup: nothing skips it; wave 10 starts when the time is up'
  );
  // Waves 10 to 14: the usual build time and no pick.
  holdWave(G, 11);
  check(
    !G.s.choice && G.s.breakLen === K.BREAK_LATE,
    `regroup: between regroups, ${K.BREAK_LATE} s of build time and no pick`
  );
  holdWave(G, 14);
  const c2 = G.s.choice;
  check(
    c2 && !c2.opts.includes(pick) && G.s.breakLen === K.GRACE_T,
    `regroup: before wave 15 it comes again, without what's taken (${c2 && c2.opts.join(' or ')})`
  );
  G.secs(1);
  G.tap('Space');
  check(G.s.got[c2.opts[0]] === 1 && !G.s.choice, 'regroup: Space alone picks the left-hand card');
  // What's offered later: the last big unlock against a team bonus, then the two team bonuses.
  const big3 = { mines: 1, cannon: 1, shield: 1 };
  G.api.set('got', big3);
  const o1 = G.api.offer();
  G.api.set('got', Object.assign({ medic: 1 }, big3));
  const o2 = G.api.offer();
  G.api.set('got', Object.assign({ medic: 1, tough: K.TOUGH_MAX, quick: 1 }, big3));
  const o3 = G.api.offer();
  check(
    o1.join() === 'medic,tough' && o2.join() === 'tough,quick' && o3.join() === 'quick',
    `regroup: later offers: the last big one or a team bonus (${o1.join(' or ')}), then the bonuses (${o2.join(' or ')}; ${o3.join()} once TOUGH SUITS is full)`
  );
  // A controller host: only the host's controller picks.
  const H = boot();
  const ps = [H.plug(0), H.plug(1)];
  H.step();
  H.press(ps[0], A);
  H.press(ps[1], A);
  H.secs(0.5);
  H.press(ps[0], START);
  hush(H);
  holdWave(H, 9);
  const c3 = H.s.choice;
  H.secs(1);
  H.press(ps[1], RIGHT);
  H.press(ps[1], A);
  const notP2 = H.s.choice && H.s.choice.sel === 0;
  H.press(ps[0], RIGHT);
  H.press(ps[0], A);
  check(
    notP2 && !H.s.choice && H.s.got[c3.opts[1]] === 1,
    "regroup: with controllers, the host's d-pad and A pick; another player's don't"
  );
  // The lobby demo (no person playing) picks by itself.
  const D = boot();
  D.api.set('autoAll', true);
  D.api.newGame('kA');
  hush(D, true);
  holdWave(D, 9);
  D.secs(2);
  check(
    !D.s.choice && Object.keys(D.s.got).length === 1,
    `regroup: the computer picks for itself in the demo (${Object.keys(D.s.got)})`
  );
});

/* ---------- the unlocks themselves ---------- */
run('unlocks', () => {
  const G = boot();
  const P = game(G, 0, true);
  G.api.set('scrap', 60);
  // SHOCK MINES: hold WORK on open ground outside the walls.
  G.api.put(P, 40, 200);
  G.step();
  hold(G, 'KeyE', 1.2);
  const before = G.s.mines.length;
  G.api.unlock('mines');
  G.step();
  hold(G, 'KeyE', 1.6);
  check(
    before === 0 && G.s.mines.length === 1 && G.s.scrap === 60 - K.MINE_COST,
    `unlocks: SHOCK MINES: none before; holding WORK outside plants one for ${K.MINE_COST} scrap, and holding on plants no more`
  );
  G.key('KeyD', true);
  G.secs(0.3);
  G.key('KeyE', true);
  G.secs(0.3);
  G.key('KeyD', false);
  G.secs(1.5);
  G.key('KeyE', false);
  G.step();
  G.api.put(P, 140, 110);
  G.step();
  hold(G, 'KeyE', 1.2);
  check(
    G.s.mines.length === 1,
    'unlocks: no mine from running with WORK held and stopping, and none inside the walls'
  );
  const m = G.s.mines[0];
  G.api.put(P, m.x + 14, m.y - 12);
  const hp0 = P.hp;
  G.secs(0.6);
  const near = G.api.spawn('skit', m.x + 7, m.y),
    brute = G.api.spawn('brute', m.x - 4, m.y + 16),
    far = G.api.spawn('skit', m.x + 44, m.y);
  far.hp = far.max = 99;
  G.step(3);
  check(
    !G.s.mines.length &&
      !G.s.bugs.includes(near) &&
      brute.hp < brute.max &&
      far.hp === far.max &&
      P.hp === hp0,
    `unlocks: a creature stepping on an armed mine sets it off: the blast takes out what's within ${K.MINE_R} px, never the crew`
  );
  G.api.clearBugs();
  // HEAVY CANNON: level 4 turrets, shells that burst over a group.
  const pad = G.s.pads[0];
  Object.assign(pad, { lv: 3, hp: K.T_HP, ammo: K.T_AMMO[3] });
  const none = G.api.jobOf(pad);
  G.api.unlock('cannon');
  G.api.set('scrap', 60);
  G.api.put(P, pad.x + 10, pad.y);
  G.step();
  hold(G, 'KeyE', K.NEED.upgrade + 0.3);
  check(
    !none && pad.lv === 4 && G.s.scrap === 60 - K.T_COST[3],
    `unlocks: HEAVY CANNON: a level 3 turret upgrades to level 4 for ${K.T_COST[3]} (and couldn't before)`
  );
  G.api.put(P, 300, 220);
  G.api.set('bugsFrozen', true);
  const grp = [0, 1, 2].map(i => G.api.spawn('skit', pad.x + 50 + i * 6, pad.y + (i % 2) * 6));
  grp.forEach(b => (b.hp = b.max = 99));
  G.secs(0.8);
  const hit = grp.filter(b => b.hp < 99).length;
  check(hit === 3, `unlocks: one cannon shell hits a whole group (${hit} of 3)`);
  G.api.clearBugs();
  G.api.set('bugsFrozen', false);
  // CORE SHIELD: charged at the core, takes the core's hits first.
  G.api.unlock('shield');
  G.api.put(P, K.CX, K.CY + 16);
  G.step();
  const kind = G.api.jobOf(G.s.core).k;
  hold(G, 'KeyE', 2);
  const sh = G.s.core.shield;
  check(
    kind === 'shield' && Math.abs(sh - 2 * K.SHIELD_RATE) < 2.5,
    `unlocks: CORE SHIELD: holding WORK at the whole core charges it (${Math.round(sh)} in 2 s)`
  );
  G.s.core.hp = 80;
  const kind2 = G.api.jobOf(G.s.core).k;
  G.s.core.hp = 100;
  G.s.core.shield = 10;
  G.api.put(P, 300, 220);
  G.api.spawn('skit', K.CX + 15, K.CY);
  G.secs(2);
  check(
    kind2 === 'core' && G.s.core.hp === 100 && G.s.core.shield < 10,
    `unlocks: a damaged core is fixed first; bites hit the shield before the core (shield ${Math.round(G.s.core.shield)}, core ${G.s.core.hp})`
  );
  G.api.clearBugs();
  // MEDIC STATION: built below the core; heals fast.
  G.api.unlock('medic');
  G.s.scraps.length = 0; // nothing left lying about to pick up on the way
  G.api.set('scrap', 30);
  const med = G.s.medic;
  G.api.put(P, med.x, med.y - 9);
  G.step();
  hold(G, 'KeyE', K.NEED.medic + 0.3);
  check(
    med.on && med.built && G.s.scrap === 30 - K.MEDIC_COST,
    `unlocks: MEDIC STATION: built in ${K.NEED.medic} s for ${K.MEDIC_COST}`
  );
  P.hp = 2;
  G.secs(K.MEDIC_T + 0.15);
  check(P.hp === 3, `unlocks: it heals a hit every ${K.MEDIC_T} s (the core alone: every 2.5 s)`);
  // TOUGH SUITS and QUICK HANDS.
  P.hp = 5;
  G.api.unlock('tough');
  const hp6 = P.hp;
  G.api.unlock('quick');
  const p1 = G.s.pads[1];
  G.api.set('scrap', 40);
  G.api.put(P, p1.x - 10, p1.y);
  G.step();
  hold(G, 'KeyE', K.NEED.build / 1.25 + 0.1);
  check(
    hp6 === 6 && p1.lv === 1,
    `unlocks: TOUGH SUITS gives everyone a sixth hit; QUICK HANDS builds a turret in ${K.NEED.build / 1.25} s instead of ${K.NEED.build}`
  );
  // With the medic station a revive takes half the time; two people charge the shield twice as fast.
  const T = boot();
  const [a, b] = duo(T);
  T.api.unlock('medic');
  T.s.medic.built = true;
  T.api.unlock('shield');
  T.api.put(a, 60, 60);
  T.api.put(b, 66, 60);
  T.api.hurt(b, 9);
  T.step();
  hold(T, 'KeyE', K.NEED.revive / 2 + 0.1);
  const up = b.state === 'ok';
  T.api.put(a, K.CX - 16, K.CY);
  T.api.put(b, K.CX + 16, K.CY);
  T.step();
  T.key('KeyE', true);
  T.key('Period', true);
  T.secs(1);
  T.key('KeyE', false);
  T.key('Period', false);
  T.step();
  check(
    up && Math.abs(T.s.core.shield - 2 * K.SHIELD_RATE) < 2.5,
    `unlocks: with the medic station a revive takes ${K.NEED.revive / 2} s; two people charge the shield twice as fast (${Math.round(T.s.core.shield)} in 1 s)`
  );
  // The computer crew uses them: in a regroup they build the medic station, charge the shield and plant
  // mines on the sides the next wave comes from.
  const C = boot();
  game(C, 3, true, true);
  for (const k of K.BIG) C.api.unlock(k);
  C.api.set('scrap', 200);
  C.api.set('wave', 14);
  C.api.set('gunLv', 4); // the blasters are where they'd be by now
  C.api.set('phase', 'break');
  C.api.set('nextSides', [0, 2]);
  C.secs(25);
  const ms = C.s.mines;
  check(
    C.s.medic.built &&
      C.s.core.shield > 0 &&
      ms.length >= 2 &&
      ms.every(m => m.x < 98 || m.x > 222),
    `unlocks: the computer crew builds the medic station, charges the shield (${Math.round(C.s.core.shield)}) and plants mines on the sides coming next (${ms.length}, all west and east)`
  );
});

/* ---------- the later additions: spikes, coils, new pods, bonuses, alerts, bosses, the last stand ---------- */
run('extras', () => {
  const G = boot();
  const P = game(G);
  G.api.set('phase', 'fight');
  G.api.set('toSpawn', 50);
  // SPIKED WALLS: the upgrade after steel, and creatures that chew them get hurt.
  const w = wallAt(G, 0, 126),
    e = wallAt(G, 2, 126);
  Object.assign(w, { lv: 2, max: K.WALL_HP[2], hp: K.WALL_HP[2] });
  Object.assign(e, { lv: 2, max: K.WALL_HP[2], hp: K.WALL_HP[2] });
  G.api.put(P, 109, 126);
  G.api.set('scrap', 20);
  G.step();
  const sj = P.near && P.near.k;
  hold(G, 'KeyE', K.NEED.spike + 0.1);
  check(
    sj === 'spike' &&
      w.lv === 3 &&
      w.max === K.WALL_HP[3] &&
      w.hp === K.WALL_HP[3] &&
      G.s.scrap === 20 - K.SPIKE_COST &&
      !G.api.jobOf(w),
    `extras: a full steel wall gets spikes (${K.WALL_HP[3]} health) for ${K.SPIKE_COST} scrap, and that's the top`
  );
  G.api.put(P, 300, 225);
  const k0 = G.s.kills,
    sw = G.api.spawn('skit', 90, 126),
    se = G.api.spawn('skit', 230, 126);
  G.secs(8);
  check(
    sw.dead && G.s.kills === k0 + 1 && !se.dead && w.hp > 0,
    `extras: a SKITTER chewing a spiked wall dies of it (in under 8 s); one chewing steel doesn't`
  );
  G.api.clearBugs();
  // TESLA COILS: two pads, closed until the regroup before wave 10.
  const coil = G.s.pads.find(p => p.coil);
  G.api.put(P, coil.x, coil.y + 6);
  G.api.set('scrap', 60);
  G.api.set('wave', 3);
  G.step();
  const closed = !G.api.jobOf(coil) && !G.s.coilsOpen;
  G.api.set('wave', K.LATE_WAVE - 1);
  G.api.set('phase', 'break');
  G.step();
  const cj = G.api.jobOf(coil);
  hold(G, 'KeyE', K.NEED.coil + 0.1);
  check(
    G.s.pads.filter(p => p.coil).length === 2 &&
      closed &&
      cj &&
      cj.k === 'coil' &&
      coil.lv === 1 &&
      coil.ammo === K.COIL_AMMO &&
      G.s.scrap === 60 - K.COIL_COST,
    `extras: the 2 TESLA COIL pads are closed at wave 3 and open in the regroup before wave ${K.LATE_WAVE}; a coil is built for ${K.COIL_COST} scrap`
  );
  G.api.set('phase', 'fight');
  G.api.set('toSpawn', 50);
  G.api.set('bugsFrozen', true);
  G.api.put(P, 300, 225);
  const chain = [30, 50, 70].map(dx => G.api.spawn('skit', coil.x + dx, coil.y + 4)),
    far = G.api.spawn('skit', coil.x - 60, coil.y + 4),
    a0 = coil.ammo;
  until(G, () => coil.ammo < a0, 3);
  check(
    chain.every(b => b.hp === b.max - K.COIL_DMG) && far.hp === far.max && coil.ammo === a0 - 1,
    `extras: one zap jumps between 3 creatures close together (${chain.map(b => b.max - b.hp).join(', ')} damage) and not to one further off`
  );
  G.api.set('wave', K.LATE_WAVE);
  coil.ammo = 1;
  coil.cd = 0;
  const dryTxt = G.capture(() => G.step(3));
  coil.ammo = 5;
  const rj = G.api.jobOf(coil);
  coil.ammo = K.COIL_AMMO;
  check(
    dryTxt.some(t => t.s === 'NO AMMO') && rj && rj.k === 'reload' && !G.api.jobOf(coil),
    'extras: a coil runs dry (NO AMMO), is reloaded like a turret, and has no upgrade'
  );
  G.api.clearBugs();
  G.api.set('bugsFrozen', false);
  // Supply pods: FREEZE, BUBBLE, PIERCE.
  const pace = () => {
    const b = G.api.spawn('skit', 300, 200),
      x = b.x,
      y = b.y;
    G.secs(1);
    const d = Math.hypot(b.x - x, b.y - y) / b.sp; // each creature's own speed varies a little
    G.api.clearBugs();
    return d;
  };
  G.api.put(P, 40, 60);
  const v0 = pace();
  G.api.pod(3, P.x, P.y);
  G.step(2);
  const fz = G.s.freezeT,
    v1 = pace();
  G.secs(K.FREEZE_T);
  const v2 = pace();
  check(
    fz > K.FREEZE_T - 0.2 && Math.abs(v1 / v0 - 0.5) < 0.08 && Math.abs(v2 / v0 - 1) < 0.08,
    `extras: FREEZE slows every creature to half speed for ${K.FREEZE_T} s (${r1(v0 * 100)}%, ${r1(v1 * 100)}%, then ${r1(v2 * 100)}% of its speed)`
  );
  G.api.pod(4, P.x, P.y);
  G.step(2);
  const hp0 = P.hp,
    b0 = P.bubble;
  for (let i = 0; i < K.BUBBLE_HITS; i++) {
    G.api.hurt(P, 1);
    G.secs(K.HURT_T + 0.1);
  }
  const hp1 = P.hp;
  G.api.hurt(P, 1);
  check(
    b0 === K.BUBBLE_HITS && hp1 === hp0 && P.hp === hp0 - 1,
    `extras: BUBBLE soaks the next ${K.BUBBLE_HITS} hits, and the one after hurts`
  );
  G.api.set('bugsFrozen', true);
  G.api.set('wave', 3);
  const line = () => [20, 35, 50].map(dx => G.api.spawn('skit', P.x + dx, P.y + 1));
  G.secs(1);
  P.aim = 0;
  let row = line();
  G.tap('Space');
  G.secs(0.6);
  const plain = row.map(b => b.max - b.hp);
  G.api.clearBugs();
  G.api.pod(5, P.x, P.y);
  G.step(2);
  P.aim = 0;
  row = line();
  G.secs(0.3);
  G.tap('Space');
  G.secs(0.6);
  const pierced = row.map(b => b.max - b.hp);
  G.api.clearBugs();
  G.api.set('bugsFrozen', false);
  check(
    plain.join() === '1,0,0' && pierced.join() === '1,1,1',
    `extras: a PIERCE shot goes through every creature in a line (hits ${pierced.join(', ')}; a plain shot ${plain.join(', ')})`
  );
  // Which pods drop, and how often for bigger crews.
  const n = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 600; i++) {
    G.api.dropPod();
    n[G.s.pods.pop().k]++;
  }
  check(
    n.every(c => c > 25) && n[3] < n[2],
    `extras: all six kinds of pod drop (RAPID, SPREAD, SCRAP, FREEZE, BUBBLE, PIERCE: ${n.join(', ')} of 600)`
  );
  const avgGap = g => {
    let t = 0;
    for (let i = 0; i < 2000; i++) t += g.api.podGap();
    return t / 2000;
  };
  const G4 = boot();
  game(G4, 3);
  const r = avgGap(G) / avgGap(G4);
  check(
    G4.s.units.length === 4 && r > 1.18 && r < 1.32,
    `extras: with a crew of four, pods come about a quarter more often (${r1(r * 100) / 100} times)`
  );
  // Shield and mine counts in the top bar, once unlocked.
  G.api.clearBugs();
  const t0 = G.capture(() => G.step());
  G.api.unlock('shield');
  G.api.unlock('mines');
  G.s.core.shield = 45;
  G.api.mine(30, 200);
  G.api.mine(60, 200);
  const t1 = G.capture(() => G.step());
  check(
    !t0.some(t => t.x0 === 219) &&
      t1.some(t => t.s === '45' && t.x0 === 219 && t.y0 === 2) &&
      t1.some(t => t.s === '2/' + K.MINE_MAX && t.x0 === 219 && t.y0 === 11),
    `extras: once unlocked, the top bar shows the shield's charge (45) and the mines out (2/${K.MINE_MAX})`
  );
  // Perfect-wave bonuses.
  const held = () => {
    G.api.set('toSpawn', 0);
    G.api.set('bossLeft', 0);
    G.api.clearBugs();
    const s0 = G.s.score;
    G.step(2);
    return [G.s.score - s0 - G.s.wave * K.WAVE_PTS, G.s.banner[2]];
  };
  G.api.put(P, 300, 225);
  G.api.set('wave', K.PERFECT_FROM);
  G.api.startWave();
  const [p1, b1] = held();
  G.secs(1);
  G.api.startWave();
  const ww = wallAt(G, 0, 110);
  ww.hp = 0.2;
  G.api.spawn('skit', 92, 110);
  until(G, () => ww.hp <= 0, 3);
  const [p2, b2] = held();
  G.api.set('wave', 1);
  G.api.startWave();
  const [pe, be] = held();
  check(
    pe === 0 &&
      be === '' &&
      p1 === K.PERFECT_PTS + K.SAFE_PTS &&
      b1 === `SOLID DEFENSE +${K.PERFECT_PTS}  NO ONE DOWN +${K.SAFE_PTS}` &&
      p2 === K.SAFE_PTS &&
      b2 === `NO ONE DOWN +${K.SAFE_PTS}`,
    `extras: a wave held with no wall broken and nobody down gives +${K.PERFECT_PTS} and +${K.SAFE_PTS} (a broken wall loses the first: +${p2}), from wave ${K.PERFECT_FROM} on (wave 2: +${pe})`
  );
  // A boss wave held gives extra scrap.
  {
    G.api.set('wave', 4);
    G.api.startWave();
    G.secs(4);
    const sc0 = G.s.scrap;
    held();
    check(
      G.s.scrap - sc0 === K.WAVE_SCRAP + 5 + K.BOSS_SCRAP && /BOSS \+25/.test(G.s.banner[1]),
      `extras: holding a boss wave gives ${K.BOSS_SCRAP} extra scrap (wave 5: +${G.s.scrap - sc0}, "${G.s.banner[1]}")`
    );
  }
  // Scrap still lying out when a wave is held flies in to the bank.
  {
    G.api.set('wave', 6);
    G.api.startWave();
    G.api.put(P, 160, 134);
    G.secs(1);
    for (const [x, y] of [
      [20, 40],
      [300, 220],
      [30, 200]
    ])
      G.s.scraps.push({ x, y, vx: 0, vy: 0, v: 1, t: 0 });
    const sc0 = G.s.scrap;
    held();
    const right = G.s.scrap - sc0;
    G.secs(2);
    check(
      right === K.WAVE_SCRAP + 7 &&
        G.s.scrap - sc0 === K.WAVE_SCRAP + 7 + 3 &&
        G.s.scraps.length === 0,
      `extras: scrap still on the field when a wave is held flies in to the bank (+${G.s.scrap - sc0 - right} after the wave's ${right})`
    );
    G.api.put(P, 300, 225);
  }
  // The ARMORY: the team's blasters, MK 1-5.
  {
    const A = boot();
    game(A, 0, true);
    const Q = A.s.P,
      ar = A.s.armory;
    A.api.set('phase', 'break');
    A.api.set('scrap', 1000);
    A.api.put(Q, ar.x, ar.y + 8);
    const shotDmg = () => {
      A.api.set('phase', 'fight');
      A.api.set('toSpawn', 0);
      A.api.clearBugs();
      const b = A.api.spawn('brute', Q.x, Q.y + 60);
      b.hp = 1000;
      A.api.put(Q, ar.x, ar.y + 8);
      Q.aim = Math.PI / 2;
      A.s.shots.length = 0;
      A.key('Space', true);
      A.secs(0.25);
      A.key('Space', false);
      const d = A.s.shots.find(s => !s.t)?.d;
      A.api.clearBugs();
      A.s.shots.length = 0;
      A.api.set('phase', 'break');
      return d;
    };
    const d1 = shotDmg(),
      spent = [],
      dmg = [d1];
    for (let lv = 1; lv < 5; lv++) {
      A.api.put(Q, ar.x, ar.y + 8);
      const sc0 = A.s.scrap;
      A.key('KeyE', true);
      until(A, () => A.s.gunLv > lv, 4);
      A.key('KeyE', false);
      A.step(2);
      spent.push(sc0 - A.s.scrap);
      dmg.push(shotDmg());
    }
    A.api.put(Q, ar.x, ar.y + 8);
    const top = A.api.jobOf(Q, ar);
    check(
      A.s.gunLv === 5 &&
        spent.join() === K.GUN_COST.slice(1).join() &&
        dmg.join() === K.GUN_DMG.slice(1).join() &&
        top === null,
      `extras: the ARMORY takes the team's blasters from MK 1 to MK 5 (costs ${spent.join(', ')}; shot damage ${dmg.join(', ')}), then has nothing more to do`
    );
  }
  {
    // The computer crew buys blaster upgrades as the waves go on.
    const C = boot();
    game(C, 3, true, true);
    C.api.set('wave', 8);
    C.api.set('phase', 'break');
    C.api.set('phaseT', -20);
    C.api.set('scrap', 200);
    until(C, () => C.s.gunLv >= 2, 30);
    check(
      C.s.gunLv >= 2,
      `extras: the computer crew upgrades the blasters at the ARMORY (MK ${C.s.gunLv} by wave 8)`
    );
  }
  // The core's heartbeat under a quarter of its health, faster the lower it gets.
  G.api.set('phase', 'fight');
  G.api.set('toSpawn', 50);
  const beats = (hp, secs) => {
    G.s.core.hp = hp;
    let n = 0,
      last = G.s.beatAt;
    for (let i = 0; i < secs * 60; i++) {
      G.step();
      if (G.s.beatAt !== last) (n++, (last = G.s.beatAt));
    }
    return n;
  };
  const h50 = beats(50, 3),
    h20 = beats(20, 6),
    h4 = beats(4, 6);
  check(
    h50 === 0 && h20 >= 5 && h4 > h20,
    `extras: under ${K.CORE_LOW * 100}% the core's heartbeat sounds, faster the lower it is (in 6 s: ${h20} beats at 20, ${h4} at 4; none at 50)`
  );
  // The last stand: the final moment in slow motion, then OUTPOST LOST.
  G.s.core.shield = 0;
  G.s.core.hp = 0.5;
  G.api.spawn('skit', K.CX + K.CORE_R + 4, K.CY);
  until(G, () => G.s.lastT >= 0, 3);
  const st = G.s.mode,
    walker = G.api.spawn('skit', 300, 40),
    wx = walker.x,
    wy = walker.y,
    px = P.x;
  G.key('KeyA', true);
  G.secs(0.5);
  G.key('KeyA', false);
  const slow = Math.hypot(walker.x - wx, walker.y - wy) / 0.5 / walker.sp,
    still = P.x === px;
  let t = 0.5;
  while (G.s.mode === 'play' && t < 5) {
    G.step();
    t += 1 / 60;
  }
  check(
    st === 'play' &&
      Math.abs(slow - K.SLOW_K) < 0.06 &&
      still &&
      G.s.mode === 'over' &&
      Math.abs(t - K.SLOW_T) < 0.1,
    `extras: when the core goes, ${K.SLOW_T} s of slow motion (creatures at ${r1(slow * 100)}% speed, nobody moves), then OUTPOST LOST (after ${r1(t)} s)`
  );
  // MVP stars on the report.
  const G2 = boot();
  game(G2, 3);
  G2.s.roster.forEach((pl, i) =>
    Object.assign(pl, { kills: [5, 9, 2, 9][i], fixes: [12, 3, 0, 1][i], revives: [0, 0, 0, 0][i] })
  );
  const best = G2.api.mvpBest();
  G2.api.lose();
  G2.secs(4.5);
  const rep = G2.capture(() => G2.step());
  check(
    best[0] === 9 &&
      best[1] === 12 &&
      best[2] === Infinity &&
      best[3] === 1 &&
      G2.s.mode === 'results' &&
      rep.some(t => t.s === 'MVP: TOP SHOOTER, FIXER AND REVIVER'),
    'extras: the report stars the top shooter (two tied at 9 kills), fixer, and reviver (nobody with 0 revives)'
  );
  // The bosses take turns, about as strong as each other.
  const G3 = boot();
  game(G3);
  G3.api.set('phase', 'fight');
  G3.api.set('toSpawn', 50);
  G3.api.set('wave', 10);
  const order = [5, 10, 15, 20].map(w => G3.api.bossFor(w)),
    hp = K.BOSSES.map(k => {
      const b = G3.api.spawn(k, -40, 40);
      G3.api.clearBugs();
      return b.hp;
    });
  G3.api.set('wave', 9);
  G3.api.set('phase', 'break');
  G3.secs(3.5); // the GET READY banner gives way to the countdown
  const rg = G3.capture(() => G3.step());
  check(
    order.join() === 'boss,sky,split,boss' &&
      rg.some(t => t.s === 'A SKYREAVER LEADS WAVE 10') &&
      K.BOSSES.every((k, i) => Math.abs(hp[i] / K.KIND[k].hp - hp[0] / K.KIND.boss.hp) < 0.03),
    `extras: the bosses take turns (waves 5, 10, 15, 20: ${order.map(k => K.KIND[k].name).join(', ')}; health at wave 10: ${hp.join(', ')}, each grown the same way) and the regroup names the next`
  );
  G3.api.set('phase', 'fight');
  G3.api.set('toSpawn', 50);
  G3.api.put(G3.s.P, 300, 225);
  const sky = G3.api.spawn('sky', -14, K.CY),
    seen = new Set();
  let acidN = 0,
    lastAcid = 0;
  for (let i = 0; i < 12 * 60; i++) {
    G3.step();
    for (const b of G3.s.bugs) if (b.k === 'glide') seen.add(b);
    if (G3.s.acid.length > lastAcid) acidN++;
    lastAcid = G3.s.acid.length;
  }
  const rr = Math.hypot(sky.x - K.CX, (sky.y - K.CY) / 0.85);
  const m = G3.api.mine(sky.x, sky.y);
  G3.step(10);
  check(
    !sky.dead &&
      sky.ring &&
      Math.abs(rr - K.SKY_R) < 2 &&
      acidN >= 3 &&
      seen.size >= 2 &&
      G3.s.mines.includes(m),
    `extras: a SKYREAVER flies in, circles the outpost ${K.SKY_R} px out, spits acid (${acidN} times in 12 s), brings DARTWINGs (${seen.size}) and flies over mines`
  );
  G3.api.clearBugs();
  const sb = G3.api.spawn('split', 40, 60),
    k1 = G3.s.kills;
  G3.api.killBug(sb, null);
  check(
    G3.s.bugs.filter(b => b.k === 'skit' && !b.dead).length === K.SPLIT_N && G3.s.kills === k1 + 1,
    `extras: a SPLITBACK, when stopped, splits into ${K.SPLIT_N} SKITTERs`
  );
});

/* ---------- the computer crew ---------- */
run('computer crew', () => {
  // In the first build time they spend the starting scrap on a turret.
  let built = 0;
  for (let k = 0; k < 3; k++) {
    const G = boot();
    game(G, 3, true, true);
    G.secs(K.FIRST_BREAK - 0.5);
    if (G.s.pads.some(p => p.lv)) built++;
  }
  check(
    built === 3,
    `computer crew: they build a turret in the first build time (${built} of 3 games)`
  );
  // They fix a damaged wall, rebuild a broken one, reload and fix the core.
  const G = boot();
  const P = game(G, 3, true, true);
  G.api.put(P, 300, 225);
  G.secs(K.FIRST_BREAK - 0.5);
  const w = wallAt(G, 1, 160),
    w2 = wallAt(G, 3, 128);
  w.hp = 4;
  w2.hp = 0;
  G.api.set('scrap', 40);
  const fixed = until(G, () => w.hp === w.max && w2.hp === w2.max, 15);
  check(fixed, 'computer crew: they fix a damaged wall and rebuild a broken one');
  const pad = G.s.pads.find(p => p.lv) || G.s.pads[0];
  Object.assign(pad, { lv: 1, hp: K.T_HP, ammo: 0 });
  G.api.set('scrap', 40);
  check(
    until(G, () => pad.ammo > 0, 10),
    'computer crew: they reload an empty turret'
  );
  G.s.core.hp = 40;
  G.api.set('scrap', 60);
  check(
    until(G, () => G.s.core.hp > 70, 15),
    `computer crew: they fix the core (40 -> ${Math.round(G.s.core.hp)})`
  );
  // They revive you long before you'd get up by yourself.
  G.api.put(P, 60, 200);
  G.api.hurt(P, 9);
  const t0 = G.s.modeT;
  until(G, () => P.state === 'ok', K.DOWN_T);
  const took = G.s.modeT - t0;
  check(
    P.state === 'ok' && took < K.DOWN_T - 2 && G.s.roster.some(r => r.cpu && r.revives),
    `computer crew: they come and revive you (${r1(took)} s)`
  );
  // And they shoot.
  const b = G.api.spawn('brute', 10, 60);
  check(
    until(G, () => b.dead, 15),
    'computer crew: they stop a CRUSHER coming in'
  );
});

/* ---------- controller ---------- */
run('controller', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  G.api.set('cpuSet', 0);
  G.press(pad, A);
  const j = G.s.mode === 'join';
  G.secs(0.3);
  G.press(pad, START);
  check(j && G.s.mode === 'play', 'controller: A joins, Start begins');
  hush(G);
  const P = G.s.P;
  G.api.put(P, 160, 60);
  setBtn(pad, RIGHT, true);
  G.secs(0.5);
  setBtn(pad, RIGHT, false);
  G.secs(0.3);
  const d1 = P.x - 160;
  pad.axes[0] = 0.3;
  G.secs(0.5);
  const d2 = P.x - 160 - d1;
  pad.axes[0] = 1;
  G.secs(0.5);
  pad.axes[0] = 0;
  G.secs(0.3);
  const d3 = P.x - 160 - d1 - d2;
  G.step(10);
  check(
    d1 > 25 && Math.abs(d2) < 0.5 && d3 > 25,
    `controller: d-pad and stick run, a little stick drift doesn't (${r1(d1)}, ${r1(d2)}, ${r1(d3)})`
  );
  pad.axes[2] = -1;
  G.step(2);
  pad.axes[2] = 0;
  check(angDiff(P.aim, Math.PI) < 0.01, 'controller: the right stick aims');
  const n = shotsBy(G, P, () => {
    setBtn(pad, A, true);
    G.secs(1);
    setBtn(pad, A, false);
    G.step();
  }).length;
  check(n >= 4, `controller: holding A fires (${n} shots a second)`);
  const p0 = G.s.pads[0];
  G.api.put(P, p0.x, p0.y + 4);
  setBtn(pad, X, true);
  G.secs(K.NEED.build + 0.1);
  setBtn(pad, X, false);
  G.step();
  check(p0.lv === 1, 'controller: holding X works (a turret built)');
  setBtn(pad, B, true);
  G.api.set('scrap', 30);
  p0.ammo = 0;
  G.secs(K.NEED.reload + 0.1);
  setBtn(pad, B, false);
  check(p0.ammo > 0, 'controller: B works too during play');
  G.press(pad, START);
  const ps = G.s.paused;
  G.press(pad, A);
  check(ps && !G.s.paused, 'controller: Start pauses, A plays on');
  const m0 = G.s.muted;
  G.press(pad, SELECT);
  check(G.s.muted !== m0, 'controller: Select mutes');
  G.api.put(P, 160, 60);
  setBtn(pad, LEFT, true);
  G.secs(0.3);
  G.unplug(0);
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.secs(0.4);
  const x2 = P.x;
  G.secs(0.5);
  check(Math.abs(P.x - x2) < 0.5, 'controller: unplugging mid-run stops the player');
  hold(G, 'KeyW', 0.5);
  check(P.y < 45, 'controller: the keyboard still works');
});

/* ---------- 2-4 players ---------- */
run('multiplayer', () => {
  const G = boot();
  const ps = [G.plug(0), G.plug(1)];
  G.step();
  G.press(ps[0], A);
  G.press(ps[1], A);
  G.secs(0.5);
  G.press(ps[0], START);
  const u = G.s.units;
  check(
    u.length === 4 && u.filter(x => !x.cpu).length === 2 && u[0].src === 'p0' && u[1].src === 'p1',
    `multiplayer: two controllers join, and two computer crew fill the rest (${u.map(x => (x.cpu ? 'C' : x.src)).join(' ')})`
  );
  hush(G);
  G.api.put(u[0], 100, 40);
  G.api.put(u[1], 100, 220);
  setBtn(ps[1], RIGHT, true);
  G.secs(0.5);
  setBtn(ps[1], RIGHT, false);
  check(u[1].x > 125 && u[0].x === 100, 'multiplayer: each controller moves its own crew member');
  G.press(ps[1], START);
  check(G.s.paused, 'multiplayer: any controller pauses');
  G.press(ps[1], START);
  G.api.lose();
  G.secs(5.5);
  G.press(ps[0], A);
  check(
    G.s.mode === 'join' && G.s.players.length === 2,
    'multiplayer: after the report, A goes back to the crew screen with the same players'
  );
  // The host changes the computer crew: left/right.
  setBtn(ps[0], LEFT, true);
  G.step(2);
  setBtn(ps[0], LEFT, false);
  G.step(2);
  setBtn(ps[0], LEFT, true);
  G.step(2);
  setBtn(ps[0], LEFT, false);
  G.step(2);
  const cs = G.s.cpuSet;
  G.press(ps[0], START);
  check(
    cs === 1 && G.s.units.length === 3,
    `multiplayer: the host sets the computer crew (2 people + ${cs} computer)`
  );
  // B leaves the crew screen; four controllers make a full human crew.
  const H = boot();
  const qs = [0, 1, 2, 3].map(i => H.plug(i));
  H.step();
  qs.forEach(q => H.press(q, A));
  H.press(qs[3], B);
  const left = H.s.players.length;
  H.press(qs[3], A);
  H.secs(0.5);
  H.press(qs[0], START);
  check(
    left === 3 && H.s.units.length === 4 && H.s.units.every(x => !x.cpu),
    'multiplayer: B leaves the crew screen; four controllers make a crew of four people'
  );
});

run('core', () =>
  coreChecks(boot, check, {
    start: G => {
      G.tap();
      G.secs(0.6);
      G.tap();
      G.secs(1);
    },
    previewScore: P => P.s.score
  })
);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
