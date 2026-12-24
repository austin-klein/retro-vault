// Tests for Fusefield. Run from the game's folder:   node tests/sim.js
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
  UP = 12,
  DOWN = 13,
  LEFT = 14,
  RIGHT = 15;
const DBTN = [RIGHT, DOWN, LEFT, UP]; // d-pad button per direction (0 right, 1 down, 2 left, 3 up)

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
// Start a 1-player game from the title with the keyboard and wait out the countdown. quiet: the computer
// players stand still, there is no finale and the yard has no crates, so a scenario plays out undisturbed.
function soloGame(G, quiet) {
  G.tap();
  G.secs(0.6);
  G.tap();
  if (quiet) {
    G.api.set('cpuFrozen', true);
    G.api.set('finaleOff', true);
    G.api.clearYard();
  }
  G.secs(K.COUNT + 0.1);
}
// Start a match from the title with n controllers (the first one hosts), wait out the countdown.
function padMatch(G, n, opts = {}) {
  const ps = [];
  for (let i = 0; i < n; i++) ps.push(G.plug(i));
  G.step();
  for (const p of ps) G.press(p, A);
  if (opts.cpuSet != null) G.api.set('cpuSet', opts.cpuSet);
  if (opts.mapSet != null) G.api.set('mapSet', opts.mapSet);
  if (opts.winSet != null) G.api.set('winSet', opts.winSet);
  G.secs(0.5);
  G.press(ps[0], START);
  if (opts.quiet) {
    G.api.set('cpuFrozen', true);
    G.api.set('finaleOff', true);
    G.api.clearYard();
  }
  G.secs(K.COUNT + 0.1);
  return ps;
}
// Run until fn() is true (or the time runs out); returns whether it happened.
function until(G, fn, secs = 10) {
  for (let i = 0; i < secs * 60; i++) {
    if (fn()) return true;
    G.step();
  }
  return fn();
}
// Players walk tile to tile and always finish the step they're on. Hold a d-pad direction until the player
// is stepping into tile (x, y) (or 3 seconds pass), then let go: they stop on it.
const into = (P, x, y) => (P.moving ? P.tx === x && P.ty === y : P.x === x && P.y === y);
function walkTo(G, pad, P, d, x, y) {
  setBtn(pad, DBTN[d], true);
  until(G, () => into(P, x, y), 3);
  setBtn(pad, DBTN[d], false);
  G.step(2);
  until(G, () => !P.moving, 1);
}
const alive = r => r.state === 'alive';
// The soak bot plays P1 on a controller's d-pad with the game's own computer-player brain (calm: no dice rolls).
// While walking, it plans from the tile it's stepping into and drops once it's more than halfway there (the orb
// lands on the tile the player is mostly on), as a player pressing A mid-step would.
function padBot(G, pad, st) {
  const s = G.s,
    P = s.P;
  for (const b of DBTN) setBtn(pad, b, false);
  if (s.mode !== 'play' || s.phase !== 'ride' || !P || !alive(P)) {
    setBtn(pad, A, false);
    return;
  }
  const p = G.api.plan(P, true);
  if (p.dir >= 0) setBtn(pad, DBTN[p.dir], true);
  const dropNow = p.drop && (!P.moving || P.prog >= 0.5) && !st.a;
  setBtn(pad, A, dropNow);
  st.a = dropNow;
}

// 1. Soak: the bot plays the 1-player ladder for 30 simulated minutes on a controller.
run('soak', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  const st = { a: false };
  let games = 0,
    last = '',
    lastR = '',
    maxStage = 0,
    rounds = 0,
    won = 0,
    lens = [],
    maps = new Set(),
    mine = new Set(), // the bot's stats, one record per game
    bad = [];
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
    // nobody stands inside a post or a crate, and nobody has more orbs out than they're allowed
    if (i % 20 === 0)
      for (const r of s.riders) {
        if (!alive(r)) continue;
        if (G.api.cell(r.x, r.y) || G.api.cell(r.tx, r.ty)) bad.push('inside ' + r.slot);
        if (r.placed > r.maxOrbs || r.placed !== s.orbs.filter(o => o.owner === r).length)
          bad.push('orbs ' + r.slot);
      }
    const k = s.stage + '/' + s.round + '/' + s.phase;
    if (k !== lastR) {
      if (s.phase === 'end') {
        rounds++;
        lens.push(s.rideT);
        if (s.endWin && !s.endWin.cpu) won++;
        mine.add(s.roster[0]);
      }
      lastR = k;
    }
    padBot(G, pad, st);
  }
  lens.sort((a, b) => a - b);
  const med = lens.length ? lens[lens.length >> 1] : 0;
  check(rounds >= 15, `soak: 30 minutes, ${games} games, ${rounds} rounds (${won} won by the bot)`);
  check(maxStage >= 2, `soak: the bot wins at least one match (reached match ${maxStage})`);
  check(maps.size >= 2, `soak: more than one yard is played (${[...maps].join(', ')})`);
  check(
    med >= 20 && med <= 100,
    `soak: rounds last a sensible time (median ${med.toFixed(0)} s, ${lens[0].toFixed(0)}-${lens[lens.length - 1].toFixed(0)} s)`
  );
  const tot = q => [...mine].reduce((n, pl) => n + pl[q], 0);
  check(
    tot('crates') >= 60 && tot('items') >= 6 && tot('drops') >= 60,
    `soak: the bot breaks crates and picks up power-ups (${tot('crates')} crates, ${tot('items')} power-ups, ${tot('drops')} orbs, ${tot('kos')} knockouts, ${tot('self')} of its own)`
  );
  check(G.s.chains >= 3, `soak: chain reactions happen in play (${G.s.chains})`);
  check(
    bad.length === 0,
    `soak: nobody walks into posts or crates, orb counts add up (${bad[0] || 'ok'})`
  );
});

// 2. Modes: title -> join -> play -> over -> results -> title, with the score handed to the top-5 table.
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
    G.s.mode === 'play' && G.s.solo && G.s.stage === 1,
    'modes: Space again starts a 1-player game'
  );
  check(
    G.s.riders.length === 3 && G.s.riders.filter(r => r.cpu).length === 2,
    'modes: match 1 is you against two computer players'
  );
  G.api.set('cpuFrozen', true);
  G.api.set('finaleOff', true);
  G.secs(K.COUNT + 0.1);
  G.api.set('score', 4321);
  for (let k = 0; k < 3; k++) {
    G.api.endRound(G.api.riderOf(1));
    G.secs(3);
  }
  check(G.s.mode === 'over', 'modes: losing three rounds to a computer player ends the game');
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
  check(G.s.mode === 'play' && G.s.score === 0, 'modes: a second game starts from 0');
});

// 3. Controller: the template's checks, with Fusefield's mapping (d-pad walks, A drops an orb).
run('controller', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  check(G.s.padMsg > 0, 'controller: connecting shows CONTROLLER READY');
  G.press(pad, A);
  check(
    G.s.mode === 'join' && G.s.players.length === 1 && G.s.players[0].src === 'p0',
    'controller: A on the title opens the join screen with that controller in'
  );
  G.secs(0.5);
  G.press(pad, START);
  G.api.set('cpuFrozen', true);
  G.api.set('finaleOff', true);
  G.api.clearYard();
  G.secs(K.COUNT + 0.1);
  const P = G.s.P;
  check(
    G.s.mode === 'play' && G.s.phase === 'ride' && G.s.solo,
    'controller: Start begins a 1-player game'
  );
  G.api.put(P, 3, 3);
  walkTo(G, pad, P, 0, 5, 3);
  check(P.x === 5 && P.y === 3, 'controller: the d-pad walks the player (right two tiles)');
  pad.axes[1] = 0.9;
  until(G, () => into(P, 5, 5), 2);
  pad.axes[1] = 0;
  G.step(2);
  until(G, () => !P.moving, 1);
  check(P.x === 5 && P.y === 5, 'controller: the stick walks the player too (down)');
  pad.axes[0] = 0.3;
  G.secs(0.6);
  pad.axes[0] = 0;
  G.step();
  check(P.x === 5 && P.y === 5 && !P.moving, 'controller: small stick drift (0.3) is ignored');
  G.press(pad, A);
  check(
    G.s.orbs.length === 1 && G.api.orbAt(5, 5),
    'controller: A drops a fuse orb where the player stands'
  );
  G.press(pad, START);
  const pausedNow = G.s.paused;
  G.press(pad, START);
  check(pausedNow && !G.s.paused, 'controller: Start pauses and resumes during play');
  G.press(pad, SELECT);
  check(G.s.muted === true, 'controller: Select / Share toggles sound');
  G.api.put(P, 9, 3);
  setBtn(pad, LEFT, true);
  G.step(5);
  G.unplug(0);
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.secs(0.8);
  check(!P.moving && P.x >= 7, 'controller: unplugging while walking stops the player');
  G.api.put(P, 9, 3);
  G.key('ArrowDown', true);
  until(G, () => into(P, 9, 5), 2);
  G.key('ArrowDown', false);
  until(G, () => !P.moving, 1);
  check(P.y === 5, 'controller: the keyboard still works while a controller was connected');
});

// 4. Signature: fuse orbs burst in a cross after the fuse, stopping at posts and at the first crate.
run('signature: the cross blast', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  G.api.put(P, 11, 9);
  G.api.orb(3, 3, P, K.FUSE, 2);
  G.secs(K.FUSE - 0.2);
  check(
    G.api.flame(3, 3) === 0 && G.api.orbAt(3, 3),
    'blast: nothing happens before the fuse runs out'
  );
  G.secs(0.3);
  const arms = [
    [3, 3],
    [1, 3],
    [5, 3],
    [3, 1],
    [3, 5]
  ].every(([x, y]) => G.api.flame(x, y) > 0);
  check(
    arms && G.api.flame(6, 3) === 0 && G.api.flame(3, 6) === 0 && !G.api.orbAt(3, 3),
    'blast: the orb bursts into a cross of its range (2 tiles each way) and no further'
  );
  check(P.placed === 0, 'blast: the orb goes back to its owner once it bursts');
  G.secs(K.FLAME + 0.1);
  check(G.api.flame(3, 3) === 0, 'blast: the flames burn out after a moment');
  G.api.setCell(5, 3, K.CRATE);
  G.api.setCell(7, 3, K.CRATE);
  G.api.orb(3, 3, P, 0.1, 5);
  G.api.orb(2, 3, null, 0.1, 3);
  G.secs(0.2);
  check(
    G.api.cell(5, 3) === 0 &&
      G.api.flame(5, 3) > 0 &&
      G.api.flame(6, 3) === 0 &&
      G.api.cell(7, 3) === K.CRATE,
    'blast: it breaks the first crate in its way and stops there'
  );
  check(
    G.api.flame(2, 1) === 0 && G.api.cell(2, 2) === K.STONE,
    'blast: stone posts stop it and never break'
  );
});

// 5. Signature: a blast that reaches another orb sets it off at once (a chain).
run('signature: chain reactions', () => {
  let ok, gap;
  const G = boot();
  soloGame(G, true);
  G.api.put(G.s.P, 11, 9);
  const c0 = G.s.chains;
  G.api.orb(3, 3, null, 0.5, 2);
  G.api.orb(5, 3, null, K.FUSE, 2);
  let t1 = -1,
    t2 = -1,
    reach = false;
  for (let i = 0; i < 120; i++) {
    G.step();
    if (t1 < 0 && !G.api.orbAt(3, 3)) t1 = i;
    if (t2 < 0 && !G.api.orbAt(5, 3)) {
      t2 = i;
      reach = G.api.flame(7, 3) > 0;
    }
  }
  gap = (t2 - t1) / 60;
  ok = t1 >= 0 && t2 >= 0 && gap < 0.2 && reach;
  check(
    ok,
    `chain: the second orb goes off ${gap.toFixed(2)} s after the first reaches it, with its own blast`
  );
  check(G.s.chains === c0 + 1, 'chain: it is counted as a chain reaction');
});

// 6. Signature: blasts knock players out: yours, a rival's, or your own (no points for that).
run('signature: knockouts', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    C = G.api.riderOf(1);
  G.api.put(P, 9, 7);
  G.api.put(C, 5, 3);
  const s0 = G.s.score;
  G.api.orb(3, 3, P, 0.1, 2);
  G.secs(0.3);
  check(
    C.state === 'out' && P.pl.kos === 1 && G.s.score === s0 + K.KO_PTS,
    `knockout: a rival in your blast is out, +${K.KO_PTS} (score ${G.s.score - s0})`
  );
  const s1 = G.s.score;
  G.api.put(P, 9, 3);
  G.api.drop(P);
  G.secs(K.FUSE + 0.1);
  check(
    P.state === 'out' && P.pl.self === 1 && G.s.score === s1,
    'knockout: standing on your own orb knocks you out, for no points'
  );
  // A round is called a moment after the last two go out together: a draw.
  const M = boot();
  padMatch(M, 2, { cpuSet: 0, quiet: true });
  const [m1, m2] = M.s.riders;
  M.api.put(m1, 3, 3);
  M.api.put(m2, 5, 3);
  M.api.orb(4, 3, null, 0.1, 2);
  M.secs(K.END_WAIT + 0.3);
  check(
    M.s.phase === 'end' && M.s.endWin === null && m1.pl.wins === 0 && m2.pl.wins === 0,
    'knockout: both going out in one blast is a draw, and nobody scores the round'
  );
  M.secs(3);
  check(M.s.phase === 'count' && M.s.round === 2, 'knockout: a draw goes on to the next round');
  M.secs(K.COUNT + 0.1);
  M.api.set('cpuFrozen', true);
  M.api.clearYard();
  const [n1, n2] = M.s.riders;
  M.api.put(n1, 11, 9);
  M.api.put(n2, 5, 3);
  M.api.orb(3, 3, n1, 0.1, 2);
  M.secs(K.END_WAIT + 0.3);
  check(
    M.s.endWin === n1 && n1.pl.wins === 1 && n1.pl.kos === 1,
    'knockout: the last one standing wins the round'
  );
});

// 7. Signature: orbs block the way (except the one you just dropped), and you can only have so many out.
run('signature: orbs in the way', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  G.key('Space', false);
  G.api.put(P, 5, 3);
  G.tap();
  check(G.s.orbs.length === 1 && G.api.orbAt(5, 3), 'orbs: Space drops an orb');
  G.key('KeyD', true);
  until(G, () => into(P, 7, 3), 2);
  G.key('KeyD', false);
  until(G, () => !P.moving, 1);
  check(P.x === 7, 'orbs: you can walk off the orb you just dropped');
  G.tap();
  check(
    G.s.orbs.length === 1,
    'orbs: with one orb allowed, a second one waits until the first bursts'
  );
  G.key('KeyA', true);
  G.secs(0.8);
  G.key('KeyA', false);
  until(G, () => !P.moving, 1);
  check(P.x === 6 && P.y === 3, 'orbs: an orb blocks the way back');
  G.api.put(P, 11, 9);
  G.secs(K.FUSE);
  P.maxOrbs = 3;
  G.api.put(P, 9, 9);
  G.tap();
  G.key('KeyW', true);
  until(G, () => into(P, 9, 7), 2);
  G.key('KeyW', false);
  until(G, () => !P.moving, 1);
  G.tap();
  check(G.s.orbs.length === 2, 'orbs: more orbs allowed means more out at once');
});

// 8. Signature: crates hide power-ups. The blast that uncovers one leaves it; walking over it takes it;
//    a later blast burns one lying on the floor.
run('signature: power-ups', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  G.api.put(P, 11, 9);
  G.api.setCell(5, 3, K.CRATE);
  G.api.hide(5, 3, 2);
  const s0 = G.s.score;
  G.api.orb(3, 3, P, 0.1, 3);
  G.secs(0.3);
  check(
    G.api.cell(5, 3) === 0 && G.api.item(5, 3) === 2,
    'power-ups: breaking a crate uncovers what it hid, and that blast does not burn it'
  );
  check(G.s.score === s0 + K.CRATE_PTS, `power-ups: a crate is worth ${K.CRATE_PTS}`);
  G.secs(K.FLAME);
  G.api.put(P, 7, 3);
  const r0 = P.range,
    s1 = G.s.score;
  G.key('KeyA', true);
  until(G, () => P.x === 5, 2);
  G.key('KeyA', false);
  check(
    P.range === r0 + 1 && G.api.item(5, 3) === 0 && G.s.score === s1 + K.ITEM_PTS,
    `power-ups: walking over a flame power-up makes the blast one longer, +${K.ITEM_PTS}`
  );
  G.api.putItem(9, 5, 1);
  G.api.put(P, 9, 7);
  G.key('KeyW', true);
  until(G, () => P.y === 5, 2);
  G.key('KeyW', false);
  check(P.maxOrbs === 2, 'power-ups: an orb power-up lets you have one more orb out');
  G.api.put(P, 1, 9);
  G.api.putItem(11, 9, 3);
  G.key('KeyD', true);
  let frames = 0;
  until(G, () => P.x === 9 || ++frames > 600, 10);
  const slow = frames;
  until(G, () => P.x === 11, 2);
  G.api.put(P, 1, 9);
  frames = 0;
  until(G, () => P.x === 9 || ++frames > 600, 10);
  G.key('KeyD', false);
  check(
    P.speed === 1 && frames < slow,
    `power-ups: a speed power-up makes you faster (8 tiles in ${frames} frames, was ${slow})`
  );
  // Two blasts meeting at a crate: the first uncovers the power-up, the second crosses it a moment later.
  G.api.put(P, 11, 9);
  G.api.setCell(5, 3, K.CRATE);
  G.api.hide(5, 3, 1);
  G.api.orb(3, 3, null, 0.1, 2);
  G.api.orb(7, 3, null, 0.1, 2);
  G.secs(0.3);
  check(
    G.api.item(5, 3) === 1,
    'power-ups: a second blast right behind the one that uncovered it does not burn it either'
  );
  G.secs(K.FLAME);
  G.api.putItem(5, 7, 2);
  G.api.put(P, 11, 3);
  G.api.orb(3, 7, null, 0.1, 3);
  G.secs(0.3);
  check(G.api.item(5, 7) === 0, 'power-ups: a blast burns a power-up lying on the floor');
});

// 9. Signature: the finale. After a while, firework strikes land near the players until the round ends.
run('signature: the finale', () => {
  const G = boot();
  soloGame(G, true);
  G.api.set('finaleOff', false);
  G.api.set('rideT', K.FINALE_AT - 0.05);
  G.secs(0.1);
  check(G.s.finale, 'finale: it begins after ' + K.FINALE_AT + ' s');
  until(G, () => G.s.strikes.length > 0, 3);
  const st = G.s.strikes[0];
  const near =
    st && G.s.riders.some(r => alive(r) && Math.abs(r.x - st.x) <= 1 && Math.abs(r.y - st.y) <= 1);
  check(near, 'finale: a strike is marked on or next to a player');
  until(G, () => !G.s.strikes.includes(st), K.STRIKE_WARN + 0.2);
  G.step();
  check(
    G.api.flame(st.x, st.y) > 0,
    'finale: after its warning the strike bursts where it was marked'
  );
  const ended = until(G, () => G.s.phase === 'end', 90);
  check(ended, `finale: a round where nobody moves still ends (after ${G.s.rideT.toFixed(0)} s)`);
});

// 10. The 1-player ladder: win three rounds to take a match; each match adds rivals, sharper, in the next yard.
run('ladder', () => {
  const G = boot();
  soloGame(G, true);
  const s0 = G.s.score;
  for (let k = 0; k < 3; k++) {
    G.api.endRound(G.s.P);
    G.secs(3);
  }
  check(
    G.s.stage === 2 && G.s.score === s0 + 3 * K.ROUND_PTS + K.MATCH_PTS,
    `ladder: three rounds win the match: ${K.ROUND_PTS} a round and a ${K.MATCH_PTS} match bonus`
  );
  const cpus = G.s.riders.filter(r => r.cpu);
  check(
    cpus.length === 3 && G.s.map === K.MAPS[1].name && cpus[0].skill > 0.35,
    `ladder: match 2 has three rivals, sharper, in the next yard (${G.s.map}, skill ${cpus[0].skill.toFixed(2)})`
  );
  check(
    G.s.round === 1 && G.s.roster[0].wins === 0,
    'ladder: the new match starts at round 1, no wins'
  );
});

// 11. The yards: every layout is the right size, walled, mirrored, and every open tile can be reached.
run('yards', () => {
  const G = boot();
  for (const m of K.MAPS) {
    const rows = m.rows,
      w = K.GW,
      h = K.GH;
    const size = rows.length === h && rows.every(r => r.length === w);
    const walled = rows.every(
      (r, y) => r[0] === '#' && r[w - 1] === '#' && (y % (h - 1) || /^#+$/.test(r))
    );
    const mirror = rows.every((r, y) => r === [...r].reverse().join('') && r === rows[h - 1 - y]);
    const seen = new Set(['1,1']),
      q = [[1, 1]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const k = x + dx + ',' + (y + dy);
        if (rows[y + dy][x + dx] !== '#' && !seen.has(k)) {
          seen.add(k);
          q.push([x + dx, y + dy]);
        }
      }
    }
    const open = rows.join('').replace(/#/g, '').length;
    const corners = K.SPAWN.every(
      ([x, y]) =>
        rows[y][x] === 'o' &&
        rows[y][x + (x < 7 ? 1 : -1)] === 'o' &&
        rows[y + (y < 6 ? 1 : -1)][x] === 'o'
    );
    check(
      size && walled && mirror && seen.size === open && corners,
      `yards: ${m.name} is ${w}x${h}, walled, mirrored, all ${open} open tiles connected, clear start corners`
    );
  }
  G.api.buildMap(0);
  let crates = 0,
    clear = true;
  for (let y = 0; y < K.GH; y++)
    for (let x = 0; x < K.GW; x++) if (G.api.cell(x, y) === K.CRATE) crates++;
  for (const [x, y] of K.SPAWN) if (G.api.cell(x, y)) clear = false;
  check(
    crates > 50 && clear,
    `yards: crates fill the yard (${crates}) but never the start corners`
  );
});

// 12. Computer players: they get clear of their own orbs, hunt down an idle player, and finish a round fast.
run('computer players', () => {
  // On the title four computer players (skill 0.7) play each other: count orbs dropped and self-knockouts.
  const G = boot();
  let drops = 0,
    self = 0;
  const seen = new Set();
  for (let i = 0; i < 60 * 60 * 4; i++) {
    G.step();
    for (const r of G.s.riders) seen.add(r.pl);
  }
  for (const pl of seen) {
    drops += pl.drops;
    self += pl.self;
  }
  check(
    drops >= 60 && self / drops < 0.04,
    `computer players: they get clear of their own orbs (${self} self-knockouts in ${drops} orbs over 4 minutes)`
  );
  let hunted = false,
    t = 0;
  for (let tries = 0; tries < 3 && !hunted; tries++) {
    const H = boot();
    soloGame(H, true);
    H.api.set('cpuFrozen', false);
    H.api.knockOut(H.api.riderOf(2), null);
    H.api.riderOf(1).skill = 0.85;
    const P = H.s.P;
    hunted = until(H, () => P.state === 'out', 60);
    t = H.s.rideT;
  }
  check(
    hunted,
    `computer players: one hunts down a player who stands still (in ${t.toFixed(0)} s, open yard)`
  );
  const F = boot();
  soloGame(F, false);
  F.api.knockOut(F.s.P, null);
  F.step(2);
  const fast = F.s.fast,
    t0 = F.s.rideT;
  F.secs(1);
  check(
    fast && F.s.rideT - t0 > 2.5,
    'computer players: with every human out, the rest of the round plays at triple speed'
  );
});

// 13. Multiplayer: up to four controllers (and two keyboard halves), each driving its own critter.
run('multiplayer', () => {
  const G = boot();
  const ps = padMatch(G, 2, { cpuSet: 0, quiet: true });
  const [r1, r2] = G.s.riders;
  check(
    !G.s.solo && G.s.riders.length === 2 && r1.src === 'p0' && r2.src === 'p1',
    'multiplayer: two controllers, no computer players: a 2-player match'
  );
  G.api.put(r1, 3, 3);
  G.api.put(r2, 11, 9);
  walkTo(G, ps[1], r2, 2, 9, 9);
  check(r2.x === 9 && r1.x === 3 && r1.y === 3, 'multiplayer: controller 2 moves only player 2');
  G.press(ps[0], A);
  check(
    G.api.orbAt(3, 3) && !G.api.orbAt(9, 9),
    "multiplayer: controller 1 drops only player 1's orb"
  );
  G.press(ps[1], B);
  check(G.api.orbAt(9, 9), 'multiplayer: B drops an orb too during play');

  const Q = boot();
  const qs = padMatch(Q, 4, { quiet: true });
  check(
    Q.s.riders.length === 4 && Q.s.riders.every(r => !r.cpu),
    'multiplayer: four controllers fill all four corners'
  );
  const r4 = Q.api.riderOf(3);
  walkTo(Q, qs[3], r4, 0, 3, 11);
  check(r4.x === 3 && Q.api.riderOf(0).x === 1, 'multiplayer: controller 4 moves only player 4');

  // Join screen: B leaves, the CPU setting fills empty corners, the yard and wins settings stick.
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
    J.s.mapSet === 1,
    'multiplayer: the host changes the settings with the d-pad (yard: COURTYARD)'
  );
  J.api.set('mapSet', 2);
  J.api.set('winSet', 0);
  J.api.set('cpuSet', 3);
  J.press(j0, START);
  J.api.set('finaleOff', true);
  check(
    J.s.riders.length === 4 &&
      J.s.riders.filter(r => r.cpu).length === 2 &&
      J.s.map === K.MAPS[1].name,
    'multiplayer: computer players fill the empty corners; the chosen yard is played'
  );
  for (let k = 0; k < 3; k++) {
    J.secs(K.COUNT + 0.2);
    J.api.endRound(J.api.riderOf(1));
    J.secs(2.8);
  }
  check(
    J.s.mode === 'over' && J.s.champ && J.s.champ.slot === 1,
    'multiplayer: first to 3 takes the match'
  );
  check(
    J.api.vc.scores.list().length === 0,
    'multiplayer: a multiplayer match never goes in the high scores'
  );
  J.secs(4.5);
  check(J.s.mode === 'results', 'multiplayer: the match ends on the final standings');
  J.secs(1.2);
  J.press(j0, A);
  check(
    J.s.mode === 'join' && J.s.players.length === 2,
    'multiplayer: A on the standings goes back to the join screen with everyone still in'
  );

  // Two players on one keyboard: WASD + Space and arrows + right Shift.
  const KB = boot();
  KB.tap('Space');
  KB.tap('ShiftRight');
  KB.api.set('cpuSet', 0);
  KB.secs(0.5);
  KB.tap('Enter');
  KB.api.set('cpuFrozen', true);
  KB.api.set('finaleOff', true);
  KB.api.clearYard();
  KB.secs(K.COUNT + 0.1);
  const [k1, k2] = KB.s.riders;
  KB.api.put(k1, 3, 3);
  KB.api.put(k2, 11, 9);
  KB.key('ArrowLeft', true);
  until(KB, () => into(k2, 9, 9), 2);
  KB.key('ArrowLeft', false);
  until(KB, () => !k2.moving, 1);
  KB.tap('ShiftRight');
  check(
    k1.src === 'kA' &&
      k2.src === 'kB' &&
      k2.x === 9 &&
      k1.x === 3 &&
      KB.api.orbAt(9, 9) &&
      !KB.api.orbAt(3, 3),
    'multiplayer: two keyboard players: the arrows and right Shift drive only player 2'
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
