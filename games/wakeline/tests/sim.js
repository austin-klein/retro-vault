// Tests for Wakeline. Run from the game's folder:   node tests/sim.js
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
const DBTN = [RIGHT, DOWN, LEFT, UP]; // d-pad button per heading (0 right, 1 down, 2 left, 3 up)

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
// riders stand still and there are no charge cells or closing walls, so a scenario plays out undisturbed.
function soloGame(G, quiet) {
  G.tap();
  G.secs(0.6);
  G.tap();
  if (quiet) {
    G.api.set('cpuFrozen', true);
    G.api.set('orbOff', true);
    G.api.set('shrinkOff', true);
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
  if (opts.arenaSet != null) G.api.set('arenaSet', opts.arenaSet);
  if (opts.winSet != null) G.api.set('winSet', opts.winSet);
  G.secs(0.5);
  G.press(ps[0], START);
  if (opts.quiet) {
    G.api.set('cpuFrozen', true);
    G.api.set('orbOff', true);
    G.api.set('shrinkOff', true);
  }
  G.secs(K.COUNT + 0.1);
  return ps;
}
// Put a rider somewhere on an empty floor (every other wake wiped), heading d.
function place(G, r, x, y, d) {
  G.api.put(r, x, y, d);
  G.api.clearFloor();
}
// Run until fn() is true (or the time runs out); returns whether it happened.
function until(G, fn, secs = 10) {
  for (let i = 0; i < secs * 60; i++) {
    if (fn()) return true;
    G.step();
  }
  return fn();
}
// The soak bot rides P1 on a controller's d-pad with the game's own computer-rider brain (calm: no wandering).
// It decides once per cell, when P1's turn queue is empty, and boosts in short bursts.
function padBot(G, pad, st, i) {
  const s = G.s,
    P = s.P;
  for (const b of DBTN) setBtn(pad, b, false);
  if (s.mode !== 'play' || s.phase !== 'ride' || !P || P.state !== 'alive') {
    setBtn(pad, A, false);
    st.want = -1;
    return;
  }
  if (!P.q.length) st.want = G.api.cpuPick(P, 0.9, true);
  if (st.want >= 0 && st.want !== P.dir) setBtn(pad, DBTN[st.want], true);
  setBtn(pad, A, i % 400 < 30);
}

// 1. Soak: the bot plays the 1-player ladder for 30 simulated minutes on a controller.
run('soak', () => {
  const G = boot();
  const pad = G.plug(0);
  G.step();
  const st = { want: -1 };
  let games = 0,
    last = '',
    lastR = '',
    maxStage = 0,
    rounds = 0,
    lens = [],
    arenas = new Set(),
    best = { rw: 0, grinds: 0, orbs: 0, cuts: 0, boosts: 0 },
    bad = 0;
  for (let i = 0; i < 60 * 60 * 30; i++) {
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'play') games++;
      last = s.mode;
    }
    if (s.mode !== 'play') {
      padBot(G, pad, st, i);
      setBtn(pad, A, i % 40 < 2);
      continue;
    }
    maxStage = Math.max(maxStage, s.stage);
    arenas.add(s.arena);
    const me = s.roster[0];
    if (me) for (const k in best) best[k] = Math.max(best[k], me[k]);
    // every rider still riding sits on its own wake
    if (i % 30 === 0)
      for (const r of s.riders)
        if (r.state === 'alive' && G.api.cell(r.x, r.y) !== r.slot + 1) bad++;
    const k = s.stage + '/' + s.round + '/' + s.phase;
    if (k !== lastR) {
      if (s.phase === 'end') {
        rounds++;
        lens.push(s.rideT);
      }
      lastR = k;
    }
    padBot(G, pad, st, i);
  }
  lens.sort((a, b) => a - b);
  check(
    games >= 2 && bad === 0,
    `soak: 30 simulated minutes with no runtime errors, games end and restart, riders always on their own wake (${games} games, ${rounds} rounds)`
  );
  check(
    best.rw > 0 && maxStage >= 2,
    `soak: the bot wins rounds and matches on the controller (best game: ${best.rw} rounds won; reached match ${maxStage})`
  );
  check(
    best.grinds > 0 && best.orbs > 0 && best.boosts > 0,
    `soak: the bot grinds beside wakes, takes charge cells and boosts (best game: ${best.grinds} grind cells, ${best.orbs} charge cells, ${best.boosts} boosts, ${best.cuts} rivals cut off)`
  );
  const med = lens[lens.length >> 1] || 0;
  check(
    med > 8 && med < 60 && arenas.size >= 2,
    `soak: rounds last a sensible time (median ${med.toFixed(1)} s, shortest ${lens[0].toFixed(1)} s, longest ${lens[lens.length - 1].toFixed(1)} s) across arenas (${[...arenas].join(', ')})`
  );
});

// 2. Mode cycle: title -> join -> play -> game over -> results -> title -> join. An idle rider crashes,
// and the computer rival takes the match.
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
  for (let i = 0; i < 60 * 90 && G.s.mode !== 'results'; i++) {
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
  check(seen.join('>') === 'title>join>play>over>results>title>join', `modes: ${seen.join(' > ')}`);
});

// 3. Game controller (Gamepad API, standard layout), using a fake controller.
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
  G.api.set('orbOff', true);
  G.secs(K.COUNT + 0.1);
  const P = G.s.P;
  check(
    G.s.mode === 'play' && G.s.phase === 'ride' && G.s.solo,
    'controller: Start begins a 1-player game'
  );
  place(G, P, 20, 30, 0);
  G.press(pad, UP);
  G.secs(0.3);
  check(P.dir === 3 && P.y < 30, 'controller: d-pad up turns the rider up');
  pad.axes[0] = 0.9;
  G.secs(0.3);
  pad.axes[0] = 0;
  G.step();
  check(P.dir === 0, 'controller: the stick turns the rider too (right)');
  pad.axes[1] = 0.3;
  G.secs(0.3);
  pad.axes[1] = 0;
  G.step();
  check(P.dir === 0, 'controller: small stick drift (0.3) is ignored');
  P.boost = 1;
  setBtn(pad, A, true);
  G.secs(0.5);
  const boosting = P.boosting && P.boost < 1;
  setBtn(pad, A, false);
  G.step();
  check(boosting && !P.boosting, 'controller: holding A boosts, letting go stops');
  G.press(pad, START);
  const pausedNow = G.s.paused;
  G.press(pad, START);
  check(pausedNow && !G.s.paused, 'controller: Start pauses and resumes during play');
  G.press(pad, SELECT);
  check(G.s.muted === true, 'controller: Select / Share toggles sound');
  place(G, P, 10, 40, 0);
  P.boost = 1;
  setBtn(pad, A, true);
  G.step(5);
  G.unplug(0);
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.step(10);
  check(!P.boosting, 'controller: unplugging while holding A stops the boost');
  G.tap('ArrowDown');
  G.secs(0.3);
  check(P.dir === 1, 'controller: the keyboard still works while a controller was connected');
});

// 4. Signature: wakes are solid walls. Your own, a rival's or the arena's: touch one and you crash.
run('signature: solid wakes', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    rival = G.api.riderOf(1);
  place(G, P, 20, 10, 0);
  G.api.setCell(24, 10, 2); // a piece of P2's wake, four cells ahead
  until(G, () => P.state !== 'alive', 2);
  check(
    P.state === 'crash' && P.by === 2 && rival.pl.cuts === 1,
    `signature: riding into a rival's wake crashes you, and the rival is credited with the cut (hit ${P.by}, cuts ${rival.pl.cuts})`
  );
  const H = boot();
  soloGame(H, true);
  const Q = H.s.P;
  place(H, Q, 20, 10, 0);
  H.step(6); // one cell on, so there is a wake behind
  H.tap('KeyS');
  H.tap('KeyA');
  H.tap('KeyW');
  until(H, () => Q.state !== 'alive', 2);
  check(
    Q.state === 'crash' && Q.by === 1,
    `signature: turning back into your own wake (down, left, up in quick succession) crashes you (hit ${Q.by})`
  );
  const I = boot();
  soloGame(I, true);
  const R = I.s.P;
  place(I, R, 30, 3, 3);
  until(I, () => R.state !== 'alive', 2);
  check(
    R.state === 'crash' && R.by === K.WALL,
    'signature: riding into the arena wall crashes you'
  );
});

// 5. Signature: turning. Straight back is ignored; two quick presses make a tight U-turn one cell over.
run('signature: turns', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  place(G, P, 20, 30, 0);
  G.tap('ArrowLeft');
  G.secs(0.5);
  check(
    P.state === 'alive' && P.dir === 0 && P.x > 22,
    'signature: pressing straight back is ignored (you never turn into your own wake)'
  );
  place(G, P, 20, 30, 0);
  G.step();
  G.tap('ArrowUp');
  G.tap('ArrowLeft');
  G.secs(0.6);
  check(
    P.state === 'alive' && P.dir === 2 && P.y === 29,
    `signature: two quick presses (up, left) make a tight U-turn into the next lane (heading ${P.dir}, row ${P.y})`
  );
});

// 6. Signature: boost. Holding it rides about 1.75x faster, empties the meter, and the meter refills after.
run('signature: boost', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  const cells = (boost, secs) => {
    place(G, P, 4, 12, 0);
    G.api.set('rideT', 0);
    P.boost = 1;
    G.key('Space', boost);
    const x0 = P.x;
    G.secs(secs);
    G.key('Space', false);
    return P.x - x0;
  };
  const slow = cells(false, 1),
    fast = cells(true, 1);
  check(
    fast / slow > 1.5 && fast / slow < 2,
    `signature: holding boost rides faster (${slow} cells a second, ${fast} boosted)`
  );
  place(G, P, 4, 20, 0);
  P.boost = 1;
  G.key('Space', true);
  G.secs(K.BOOST_T + 0.3);
  const empty = P.boost === 0 && !P.boosting;
  G.key('Space', false);
  G.step();
  place(G, P, 4, 40, 0);
  G.secs(K.REFILL_WAIT + 1);
  const part = P.boost;
  check(
    empty && part > 0.1 && part < 0.5,
    `signature: the boost meter runs dry after ${K.BOOST_T} s, then refills slowly once you let go (${part.toFixed(2)} a second later)`
  );
});

// 7. Signature: grinding. Riding right beside a wake scores points; open floor doesn't.
run('signature: grind', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    me = G.s.roster[0];
  place(G, P, 10, 30, 0);
  G.secs(0.6);
  const plain = me.grinds;
  place(G, P, 10, 10, 0);
  for (let x = 8; x < 40; x++) G.api.setCell(x, 11, 2);
  const s0 = G.s.score,
    c0 = me.cells,
    g0 = me.grinds;
  G.secs(1);
  const n = me.grinds - g0,
    pts = G.s.score - s0;
  check(
    plain === 0 && n >= 10 && pts === (me.cells - c0) * 1 + n * K.GRIND,
    `signature: riding beside a wake grinds (${n} grind cells, +${pts} points; none on open floor)`
  );
});

// 8. Signature: charge cells refill the boost meter and score.
run('signature: charge cell', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  place(G, P, 10, 20, 0);
  P.boost = 0.2;
  P.bwait = 9;
  G.api.placeOrb(13, 20);
  const s0 = G.s.score;
  G.secs(0.4);
  check(
    P.boost === 1 && !G.s.orb && G.s.roster[0].orbs === 1 && G.s.score - s0 >= K.ORB_PTS,
    `signature: riding through a charge cell fills the boost meter and scores ${K.ORB_PTS}`
  );
  // charge cells appear by themselves, on open floor away from riders
  const H = boot();
  soloGame(H, true);
  H.api.set('orbOff', false);
  place(H, H.s.P, 4, 10, 0);
  const seen = until(H, () => !!H.s.orb, 5);
  const o = H.s.orb;
  check(
    seen &&
      H.api.cell(o.x, o.y) === 0 &&
      H.s.riders.every(r => Math.abs(r.x - o.x) + Math.abs(r.y - o.y) >= 6),
    'signature: charge cells appear by themselves on open floor, clear of the riders'
  );
});

// 9. Signature: last rider moving wins; a head-on with nobody else left is a draw; a crashed wake dissolves.
run('signature: rounds', () => {
  const G = boot();
  const ps = padMatch(G, 2, { cpuSet: 0, quiet: true });
  const [p1, p2] = [G.api.riderOf(0), G.api.riderOf(1)];
  G.api.crash(p2, K.WALL);
  G.step(2);
  check(
    G.s.phase === 'end' && G.s.endWin === p1 && p1.pl.wins === 1,
    'signature: the last rider still moving wins the round'
  );
  G.secs(3 + K.COUNT);
  const [q1, q2] = [G.api.riderOf(0), G.api.riderOf(1)];
  place(G, q1, 30, 20, 0);
  place(G, q2, 36, 20, 2);
  G.api.clearFloor();
  until(G, () => G.s.phase === 'end', 2);
  check(
    q1.state === 'crash' &&
      q2.state === 'crash' &&
      q1.x === 32 &&
      q2.x === 34 &&
      G.s.endWin === null &&
      q1.pl.wins === 1 &&
      q2.pl.wins === 0,
    `signature: two riders reaching the same cell crash head-on, neither getting in (at ${q1.x} and ${q2.x}); with nobody else left it's a draw`
  );
  setBtn(ps[0], A, false);
  // a crashed rider's wake lingers a moment, then dissolves while the round goes on
  const H = boot();
  padMatch(H, 2, { cpuSet: 1, quiet: true });
  const v = H.api.riderOf(1);
  H.secs(0.5);
  H.api.crash(v, K.WALL);
  const cellsOf = () => {
    let n = 0;
    for (let y = 0; y < K.GH; y++) for (let x = 0; x < K.GW; x++) if (H.api.cell(x, y) === 2) n++;
    return n;
  };
  H.secs(K.FADE / 2);
  const still = cellsOf();
  H.secs(K.FADE / 2 + 0.2);
  check(
    still > 0 && cellsOf() === 0 && H.s.phase === 'ride',
    `signature: a crashed rider's wake lingers (${still} cells), then dissolves after ${K.FADE} s while the round goes on`
  );
});

// 10. Signature: long rounds speed up, then the walls close in a ring at a time.
run('signature: speed-up and closing walls', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  place(G, P, 4, 12, 0);
  G.api.set('rideT', 45);
  let x0 = P.x;
  G.secs(1);
  const late = P.x - x0;
  check(
    late >= K.SPD * 1.4,
    `signature: late in a round the grid speeds up (${late} cells a second, from ${K.SPD})`
  );
  const H = boot();
  soloGame(H, true);
  H.api.set('shrinkOff', false);
  const Q = H.s.P;
  place(H, Q, 1, 10, 1);
  H.api.set('rideT', K.SHRINK_AT);
  H.secs(0.3);
  const warned = H.s.ringWarn === 1 && H.s.rings === 0;
  H.secs(0.8);
  check(
    warned &&
      H.s.rings === 1 &&
      H.api.cell(1, 30) === K.WALL &&
      H.api.cell(2, 30) !== K.WALL &&
      Q.state === 'crash',
    'signature: after a minute the outer ring flashes a warning, then turns to wall, crashing anyone riding on it'
  );
});

// 11. The 1-player ladder: a won match brings a second rival and a bonus; a lost match ends the game.
run('ladder', () => {
  const G = boot();
  soloGame(G, true);
  check(
    G.s.stage === 1 && G.s.roster.length === 2 && G.s.arena === K.ARENAS[0].name,
    'ladder: match 1 is a duel against one computer rider'
  );
  const s0 = G.s.score;
  for (let k = 0; k < 3; k++) {
    G.api.crash(G.api.riderOf(1), K.WALL);
    G.secs(3);
    if (k < 2) G.secs(K.COUNT);
  }
  G.secs(K.COUNT + 0.2);
  check(
    G.s.stage === 2 &&
      G.s.roster.length === 3 &&
      G.s.arena === K.ARENAS[1].name &&
      G.s.score - s0 >= 3 * K.ROUND_PTS + K.MATCH_PTS,
    `ladder: winning 3 rounds takes the match (+${G.s.score - s0}), and match 2 brings two rivals on ${G.s.arena}`
  );
  G.api.set('cpuFrozen', true);
  for (let k = 0; k < 3; k++) {
    G.api.crash(G.s.P, K.WALL);
    G.api.crash(G.api.riderOf(2), K.WALL);
    G.secs(3);
    if (k < 2) G.secs(K.COUNT + 0.2);
  }
  check(G.s.mode === 'over', `ladder: losing a match ends the game (mode ${G.s.mode})`);
  G.secs(4.5);
  check(G.s.mode === 'results', 'ladder: then the results screen');
  // the computer finishes a round at triple speed once you're out
  const F = boot();
  padMatch(F, 2, { cpuSet: 1 });
  F.api.crash(F.api.riderOf(0), K.WALL);
  F.api.crash(F.api.riderOf(1), K.WALL);
  F.step(2);
  check(
    F.s.fast && F.s.phase === 'ride',
    'fast forward: with every human out, the computer riders finish the round at triple speed'
  );
});

// 12. Computer riders choose the open side over a dead end, at every skill.
run('computer riders', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  place(G, P, 40, 20, 0);
  // a wall straight ahead; up leads into a small closed pocket, down into the open grid
  for (let y = 2; y < 50; y++) G.api.setCell(41, y, 9);
  for (let x = 30; x < 41; x++) G.api.setCell(x, 16, 9);
  for (let x = 30; x < 40; x++) G.api.setCell(x, 19, 9);
  G.api.setCell(30, 17, 9);
  G.api.setCell(30, 18, 9);
  const pocket = G.api.room(40, 19),
    open = G.api.room(40, 21);
  const picks = [0.25, 0.55, 0.85].map(sk => G.api.cpuPick(P, sk, true));
  check(
    pocket < 40 && open > 200 && picks.every(d => d === 1),
    `computer riders: with a wall ahead, every skill turns toward open floor, not a dead end (pocket ${pocket} cells, open ${open})`
  );
});

// 13. Arenas: every starting line is clear, and the open floor is one connected piece.
run('arenas', () => {
  const G = boot();
  const bad = [];
  K.ARENAS.forEach((a, i) => {
    G.api.buildArena(i);
    let free = 0;
    for (let y = 0; y < K.GH; y++) for (let x = 0; x < K.GW; x++) if (!G.api.cell(x, y)) free++;
    if (G.api.room(K.STARTS[0][0], K.STARTS[0][1]) !== free) bad.push(a.name + ' is split');
    K.STARTS.forEach(([x, y, d], s) => {
      for (let k = 0; k < 15; k++) {
        const cx = x + [1, 0, -1, 0][d] * k,
          cy = y + [0, 1, 0, -1][d] * k;
        if (G.api.cell(cx, cy)) {
          bad.push(`${a.name}: P${s + 1}'s start line is blocked`);
          break;
        }
      }
    });
  });
  check(
    bad.length === 0,
    `arenas: ${K.ARENAS.length} arenas, every start line clear for 15 cells, open floor all connected${bad.length ? ': ' + bad.join('; ') : ''}`
  );
});

// 14. Multiplayer: each controller steers its own rider, the keyboard splits in two, the host sets up the match.
run('multiplayer', () => {
  const G = boot();
  const ps = padMatch(G, 2, { cpuSet: 0, quiet: true });
  const [r1, r2] = [G.api.riderOf(0), G.api.riderOf(1)];
  check(
    G.s.riders.length === 2 && !G.s.solo,
    'multiplayer: two controllers join and a 2-rider match starts with no computer riders'
  );
  place(G, r1, 20, 10, 0);
  place(G, r2, 60, 40, 2);
  G.press(ps[1], UP);
  G.secs(0.3);
  check(r2.dir === 3 && r1.dir === 0, 'multiplayer: controller 2 turns only rider 2');
  // two keyboard players: WASD and arrows
  const KB = boot();
  KB.tap();
  KB.secs(0.5);
  KB.tap('ShiftRight');
  KB.secs(0.5);
  check(
    KB.s.players.length === 2 && KB.s.players[1].src === 'kB',
    'multiplayer: Right Shift adds a second keyboard player (arrows)'
  );
  KB.api.set('cpuSet', 0);
  KB.tap('Enter');
  KB.api.set('cpuFrozen', true);
  KB.api.set('orbOff', true);
  KB.secs(K.COUNT + 0.1);
  const [k1, k2] = [KB.api.riderOf(0), KB.api.riderOf(1)];
  place(KB, k1, 20, 10, 0);
  place(KB, k2, 60, 40, 2);
  KB.tap('KeyS');
  KB.tap('ArrowUp');
  KB.secs(0.3);
  check(
    k1.dir === 1 && k2.dir === 3,
    'multiplayer: WASD steers player 1 and the arrows steer player 2'
  );
  // the join screen: the host changes the settings, others can't
  const J = boot();
  const a = J.plug(0),
    b = J.plug(1);
  J.step();
  J.press(a, A);
  J.press(b, A);
  const c0 = J.s.cpuSet;
  J.press(a, RIGHT);
  const c1 = J.s.cpuSet;
  J.press(a, DOWN);
  J.press(a, RIGHT);
  J.press(b, RIGHT);
  check(
    c1 === (c0 + 1) % 4 && J.s.arenaSet === 1,
    'multiplayer: on the join screen the host picks CPU riders and the arena; other players cannot'
  );
  // a match: first to the wins needed is champion; A on the standings is a rematch with everyone still in
  const M = boot();
  const ms = padMatch(M, 2, { cpuSet: 0, winSet: 0, quiet: true });
  for (let k = 0; k < 3; k++) {
    M.api.crash(M.api.riderOf(1), K.WALL);
    M.secs(3);
    if (k < 2) M.secs(K.COUNT + 0.1);
  }
  check(
    M.s.mode === 'over' && M.s.champ === M.s.roster[0] && M.s.roster[0].wins === 3,
    'multiplayer: 3 round wins take the match (champion P1)'
  );
  M.secs(4.5);
  check(M.s.mode === 'results', 'multiplayer: then the final standings');
  M.secs(1.2);
  M.press(ms[0], A);
  check(
    M.s.mode === 'join' && M.s.players.length === 2,
    'multiplayer: A on the standings goes back to the join screen with everyone still in'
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
