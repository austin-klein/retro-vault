// Tests for Fizztag. Run from the game's folder:   node tests/sim.js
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
const alive = u => u.state === 'alive';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Quiet: the computer players stand still, the bottle never pops, no pick-ups turn up, and the bottle is with
// player 2 (no shake-up), so a scenario plays out undisturbed.
function hush(G) {
  G.api.set('cpuFrozen', true);
  G.api.set('fizzOff', true);
  G.api.set('itemsOff', true);
}
function settle(G) {
  G.api.give(G.api.unitOf(1), false);
  for (const u of G.s.units) u.shakeT = u.catchT = u.backT = 0;
}
// Start a 1-player game from the title with the keyboard and wait out the countdown.
function soloGame(G, quiet) {
  G.tap();
  G.secs(0.6);
  G.tap();
  if (quiet) hush(G);
  G.secs(K.COUNT + 0.1);
  if (quiet) settle(G);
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
  if (opts.quiet) hush(G);
  G.secs(K.COUNT + 0.1);
  if (opts.quiet) settle(G);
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
// Is any corner of a player's 9 x 9 body inside a wall?
function inWall(G, u) {
  for (const [dx, dy] of [
    [-4.4, -4.4],
    [4.4, -4.4],
    [-4.4, 4.4],
    [4.4, 4.4]
  ]) {
    const c = Math.floor((u.x + dx - K.AX) / K.T),
      r = Math.floor((u.y + dy - K.AY) / K.T);
    if (c < 0 || r < 0 || c >= K.GW || r >= K.GH || G.api.cell(c, r)) return true;
  }
  return false;
}
// The soak bot plays P1 on a controller's stick with the game's own computer-player brain (calm: no dice rolls),
// pressing A when the brain wants to dash.
function padBot(G, pad, st) {
  const s = G.s,
    P = s.P;
  pad.axes[0] = pad.axes[1] = 0;
  if (s.mode !== 'play' || s.phase !== 'ride' || !P || !alive(P)) {
    setBtn(pad, A, false);
    st.a = false;
    return;
  }
  const p = G.api.plan(P);
  pad.axes[0] = p.mx;
  pad.axes[1] = p.my;
  const dashNow = p.dash && !st.a;
  setBtn(pad, A, dashNow);
  st.a = dashNow;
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
    mine = new Set(),
    bad = [],
    still = new Map(),
    stuck = 0;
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
    maps.add(s.arena);
    if (i % 10 === 0 && s.phase === 'ride') {
      for (const u of s.units) {
        if (!alive(u)) continue;
        if (inWall(G, u)) bad.push('inside a wall ' + u.slot);
        // a computer player standing in one spot for 8 s while a bottle is about is stuck
        const k = still.get(u) || { x: u.x, y: u.y, t: 0 };
        if (Math.hypot(u.x - k.x, u.y - k.y) > 3 || !s.holder)
          still.set(u, { x: u.x, y: u.y, t: 0 });
        else if ((k.t += 10 / 60) > 8 && u.cpu) {
          stuck++;
          k.t = -1e9;
        } else still.set(u, k);
      }
      if (s.holder && !alive(s.holder)) bad.push('an out player holds the bottle');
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
  check(rounds >= 30, `soak: 30 minutes, ${games} games, ${rounds} rounds (${won} won by the bot)`);
  check(maxStage >= 2, `soak: the bot wins at least one match (reached match ${maxStage})`);
  check(maps.size >= 2, `soak: more than one arena is played (${[...maps].join(', ')})`);
  check(
    med >= 12 && med <= 60,
    `soak: rounds last a sensible time (median ${med.toFixed(0)} s, ${lens[0].toFixed(0)}-${lens[lens.length - 1].toFixed(0)} s)`
  );
  const tot = q => [...mine].reduce((n, pl) => n + pl[q], 0);
  check(
    tot('tags') >= 30 && tot('dashes') >= 30 && tot('items') >= 5 && tot('survived') >= 20,
    `soak: the bot passes the bottle, dashes, takes pick-ups and outlasts pops (${tot('tags')} passes, ${tot('close')} close calls, ${tot('dashes')} dashes, ${tot('items')} pick-ups, ${tot('survived')} pops outlasted, popped ${tot('outs')} times)`
  );
  check(G.s.passes >= 200, `soak: the bottle changes hands all the time (${G.s.passes} passes)`);
  check(
    bad.length === 0 && stuck <= 2,
    `soak: nobody ends up inside a wall, only players still in hold the bottle, computer players don't get stuck (${bad[0] || 'ok'}, ${stuck} stuck)`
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
    G.s.units.length === 3 && G.s.units.filter(u => u.cpu).length === 2,
    'modes: match 1 is you against two computer players'
  );
  check(
    G.s.holder && G.s.units.includes(G.s.holder),
    'modes: someone starts the round with the bottle'
  );
  hush(G);
  G.secs(K.COUNT + 0.1);
  G.api.set('score', 4321);
  for (let k = 0; k < 3; k++) {
    G.api.endRound(G.api.unitOf(1));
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

// 3. Controller: the template's checks, with Fizztag's mapping (stick or d-pad runs, A dashes).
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
  hush(G);
  G.secs(K.COUNT + 0.1);
  settle(G);
  const P = G.s.P;
  check(
    G.s.mode === 'play' && G.s.phase === 'ride' && G.s.solo,
    'controller: Start begins a 1-player game'
  );
  G.api.put(P, 3, 5);
  let x0 = P.x;
  pad.axes[0] = 1;
  G.secs(0.5);
  pad.axes[0] = 0;
  G.secs(0.3);
  check(
    P.x > x0 + 15 && Math.abs(P.y - G.s.P.y) < 1,
    `controller: the stick runs the player (right ${(P.x - x0).toFixed(0)} px)`
  );
  const y0 = P.y;
  setBtn(pad, DOWN, true);
  G.secs(0.3);
  setBtn(pad, DOWN, false);
  G.secs(0.3);
  check(
    P.y > y0 + 6,
    `controller: the d-pad runs the player too (down ${(P.y - y0).toFixed(0)} px)`
  );
  x0 = P.x;
  const y1 = P.y;
  pad.axes[0] = 0.3;
  G.secs(0.6);
  pad.axes[0] = 0;
  G.step();
  check(
    Math.abs(P.x - x0) < 0.5 && Math.abs(P.y - y1) < 0.5,
    'controller: small stick drift (0.3) is ignored'
  );
  G.press(pad, A);
  check(P.dashT > 0 && P.dashCd > 0, 'controller: A dashes');
  G.secs(0.5);
  G.press(pad, START);
  const pausedNow = G.s.paused;
  G.press(pad, START);
  check(pausedNow && !G.s.paused, 'controller: Start pauses and resumes during play');
  G.press(pad, SELECT);
  check(G.s.muted === true, 'controller: Select / Share toggles sound');
  G.api.put(P, 9, 5);
  setBtn(pad, LEFT, true);
  G.step(5);
  G.unplug(0);
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.secs(0.5);
  const x2 = P.x;
  G.secs(0.5);
  check(Math.abs(P.x - x2) < 0.5, 'controller: unplugging while running stops the player');
  const y2 = P.y;
  G.key('ArrowDown', true);
  G.secs(0.3);
  G.key('ArrowDown', false);
  check(P.y > y2 + 6, 'controller: the keyboard still works while a controller was connected');
});

// 4. Signature: the holder passes the bottle by bumping into someone, never straight back, and a new holder is
//    slowed for a moment and can't pass it on at once.
run('signature: passing the bottle', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    C = G.api.unitOf(1),
    D = G.api.unitOf(2);
  G.api.give(P, false);
  G.api.put(P, 3, 5);
  G.api.put(C, 6, 5);
  G.api.put(D, 11, 10);
  const s0 = G.s.score;
  G.key('KeyD', true);
  const got = until(G, () => G.s.holder === C, 2);
  G.key('KeyD', false);
  check(
    got && dist(P, C) <= K.TOUCH + 2 && G.s.score === s0 + K.PASS_PTS && P.pl.tags === 1,
    `pass: running into a rival hands them the bottle, +${K.PASS_PTS} (score +${G.s.score - s0})`
  );
  check(
    C.catchT > 0 && C.backFrom === P && Math.hypot(P.kx, P.ky) > 50,
    'pass: the new holder is caught out for a moment and the giver bounces away'
  );
  G.secs(K.CATCH + 0.05);
  G.api.put(P, 5, 7);
  G.api.put(C, 5, 7, false);
  C.x = P.x + 8;
  G.step(3);
  check(G.s.holder === C, 'pass: the new holder cannot pass it straight back');
  G.api.put(D, 5, 5);
  D.x = C.x;
  D.y = C.y - 9;
  G.step(2);
  check(G.s.holder === D, 'pass: but can pass it to anyone else');
  G.api.put(D, 11, 10);
  G.api.put(P, 3, 2);
  G.api.give(C, false);
  C.backFrom = P;
  C.backT = K.NO_BACK;
  C.catchT = 0;
  G.api.put(C, 3, 2, false);
  C.x = P.x + 8;
  G.step(3);
  const blocked = G.s.holder === C;
  G.secs(K.NO_BACK);
  check(
    blocked && G.s.holder === P,
    `pass: after ${K.NO_BACK} s it can go back to whoever gave it`
  );
  G.api.give(P, false);
  G.api.put(P, 3, 10);
  G.api.put(C, 3, 10);
  C.x = P.x + 8;
  P.catchT = P.backT = 0;
  G.api.setFizz(0.5);
  const s1 = G.s.score;
  G.step(2);
  check(
    G.s.holder === C && G.s.score === s1 + K.PASS_PTS + K.CLOSE_PTS && P.pl.close === 1,
    `pass: passing it in its last second is a close call, +${K.PASS_PTS + K.CLOSE_PTS}`
  );
});

// 5. Signature: the bottle pops when its fizz runs out and the holder is out; a new, shorter bottle goes to
//    someone still in; the last one in wins the round.
run('signature: the pop', () => {
  const G = boot();
  G.tap();
  G.secs(0.6);
  G.tap();
  const t0 = G.s.fizz.t;
  check(
    t0 >= 11 && t0 <= 13.5,
    `pop: the first bottle of a round fizzes about 12 s (${t0.toFixed(1)} s)`
  );
  hush(G);
  G.secs(K.COUNT + 0.1);
  settle(G);
  G.api.set('fizzOff', false);
  const P = G.s.P,
    C = G.api.unitOf(1),
    D = G.api.unitOf(2);
  G.api.give(C, false);
  G.api.setFizz(0.05);
  const s0 = G.s.score;
  G.secs(0.1);
  check(
    C.state === 'out' && !G.s.holder && C.pl.outs === 1,
    'pop: the holder is out when the bottle pops'
  );
  check(
    G.s.score === s0 + K.SURVIVE_PTS && P.pl.survived === 1 && D.pl.survived === 1,
    `pop: everyone still in outlasted it; you score +${K.SURVIVE_PTS}`
  );
  G.secs(K.POP_GAP - 0.2);
  const none = !G.s.holder;
  G.secs(0.3);
  const h = G.s.holder;
  check(
    none && h && alive(h) && h !== C && h.shakeT > 0 && G.s.fizz.t >= 8.6 && G.s.fizz.t <= 11.5,
    `pop: after ${K.POP_GAP} s a new bottle goes to someone still in, shorter (9-11.5 s at the start) (${G.s.fizz.t.toFixed(1)} s), and they shake it up first`
  );
  const hx = h.x,
    hy = h.y;
  if (h === P) G.key('KeyD', true);
  G.secs(K.SHAKE_T - 0.2);
  G.key('KeyD', false);
  check(h.x === hx && h.y === hy, 'pop: a player shaking up a fresh bottle stands still');
  G.api.give(D, false);
  G.api.setFizz(0.05);
  const s1 = G.s.score;
  G.secs(0.1);
  check(
    D.state === 'out' && G.s.phase === 'ride',
    'pop: with one player left the round is not over at once'
  );
  G.secs(K.END_WAIT + 0.1);
  check(
    G.s.phase === 'end' && G.s.endWin === P && P.pl.wins === 1 && G.s.score >= s1 + K.ROUND_PTS,
    `pop: a moment later the last one in wins the round (+${K.ROUND_PTS})`
  );
  // When you pop, the computer players finish the round at triple speed.
  const F = boot();
  soloGame(F, false);
  F.api.give(F.s.P, false);
  F.api.setFizz(0.05);
  F.step(10);
  const fast = F.s.fast,
    r0 = F.s.rideT;
  F.secs(1);
  check(
    F.s.P.state === 'out' && fast && F.s.rideT - r0 > 2.5,
    'pop: when you pop, the computer players finish the round at triple speed'
  );
  // Every bottle of a round is shorter than the last, never under 4 s.
  let ok = true;
  const lens = [];
  for (let n = 0; n < 6; n++) {
    G.s.fizz.n = n;
    G.api.give(P, true);
    lens.push(G.s.fizz.t);
    const top = Math.max(5, 12 - 2 * n) + 1.5;
    if (G.s.fizz.t < 4 || G.s.fizz.t > top || G.s.fizz.t < top - 2.5) ok = false;
  }
  check(
    ok,
    `pop: bottles get shorter, never under 4 s (${lens.map(t => t.toFixed(1)).join(', ')})`
  );
});

// 6. Signature: DASH is a quick burst on a cooldown; the holder runs a little faster than everyone else.
run('signature: dash and speed', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P;
  G.api.put(P, 2, 5);
  G.key('KeyD', true);
  G.secs(0.4);
  const x0 = P.x;
  G.secs(0.5);
  const runV = (P.x - x0) / 0.5;
  G.api.put(P, 2, 7);
  P.vx = runV;
  G.secs(0.05);
  const x1 = P.x;
  G.tap(); // 3 frames
  G.secs(K.DASH_T);
  const dashD = P.x - x1,
    runD = runV * (K.DASH_T + 3 / 60);
  G.key('KeyD', false);
  check(
    Math.abs(runV - K.RUN) < 3 && dashD > runD * 2,
    `dash: running is ${runV.toFixed(0)} px/s; a dash covers ${dashD.toFixed(0)} px where running covers ${runD.toFixed(0)}`
  );
  const cd0 = P.dashCd;
  G.tap();
  const again = P.dashCd > cd0;
  G.secs(K.DASH_CD);
  G.tap();
  check(!again && P.dashT > 0, `dash: it needs ${K.DASH_CD} s to recharge before the next one`);
  G.api.give(P, false);
  G.api.put(P, 2, 10);
  G.key('KeyD', true);
  G.secs(0.4);
  const x2 = P.x;
  G.secs(0.5);
  G.key('KeyD', false);
  const holdV = (P.x - x2) / 0.5;
  check(
    Math.abs(holdV / runV - K.HOLD_K) < 0.05,
    `dash: the holder runs ${Math.round((K.HOLD_K - 1) * 100)}% faster (${holdV.toFixed(0)} px/s)`
  );
  // walls are solid: running and dashing straight at one stops at it
  G.api.give(G.api.unitOf(1), false);
  G.api.put(P, 2, 5);
  G.key('KeyA', true);
  G.secs(0.3);
  G.tap();
  G.secs(0.6);
  G.key('KeyA', false);
  check(!inWall(G, P) && P.x < K.AX + 16 + 6, 'dash: walls are solid, even at dash speed');
});

// 7. Signature: pick-ups. ZIP runs faster for a while; BUBBLE blocks one tag; new ones turn up by themselves.
run('signature: pick-ups', () => {
  const G = boot();
  soloGame(G, true);
  const P = G.s.P,
    C = G.api.unitOf(1);
  G.api.put(P, 2, 5);
  G.api.item(0, 4, 5);
  const s0 = G.s.score;
  G.key('KeyD', true);
  until(G, () => P.zipT > 0, 2);
  G.secs(0.3);
  const x0 = P.x;
  G.secs(0.5);
  G.key('KeyD', false);
  const v = (P.x - x0) / 0.5;
  check(
    G.s.items.length === 0 && G.s.score === s0 + K.ITEM_PTS && Math.abs(v / K.RUN - K.ZIP_K) < 0.06,
    `pick-ups: ZIP is taken by running over it (+${K.ITEM_PTS}) and you run faster (${v.toFixed(0)} px/s)`
  );
  G.secs(K.ZIP_T);
  check(P.zipT <= 0, `pick-ups: ZIP wears off after ${K.ZIP_T} s`);
  G.api.put(P, 2, 7);
  G.api.item(1, 3, 7);
  G.key('KeyD', true);
  until(G, () => P.shieldT > 0, 2);
  G.key('KeyD', false);
  G.secs(0.2);
  G.api.give(C, false);
  G.api.put(C, 2, 10);
  G.api.put(P, 2, 10);
  C.x = P.x + 8;
  G.step(2);
  check(
    G.s.holder === C && P.shieldT <= 0 && C.passCd > 0,
    'pick-ups: BUBBLE takes a tag for you, and bursts'
  );
  G.secs(0.6);
  G.api.put(C, 2, 10);
  G.api.put(P, 2, 10);
  C.x = P.x + 8;
  G.step(2);
  check(G.s.holder === P, 'pick-ups: the next tag gets through');
  G.api.set('itemsOff', false);
  const came = until(G, () => G.s.items.length > 0, 12);
  const it = G.s.items[0];
  check(
    came && G.s.units.every(u => Math.hypot(u.x - it.x, u.y - it.y) > 40),
    'pick-ups: new ones turn up on their own, away from everyone'
  );
});

// 8. The 1-player ladder: win three rounds to take a match; each match adds rivals, sharper, in the next arena.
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
  const cpus = G.s.units.filter(u => u.cpu);
  check(
    cpus.length === 3 && G.s.arena === K.ARENAS[1].name && cpus[0].skill > 0.35,
    `ladder: match 2 has three rivals, sharper, in the next arena (${G.s.arena}, skill ${cpus[0].skill.toFixed(2)})`
  );
  check(
    G.s.round === 1 && G.s.roster[0].wins === 0,
    'ladder: the new match starts at round 1, no wins'
  );
});

// 9. The arenas: every layout is the right size, walled, mirrored both ways, connected, with open start corners.
run('arenas', () => {
  const G = boot();
  for (const m of K.ARENAS) {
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
        rows[y][x] === '.' &&
        rows[y][x - 1] === '.' &&
        rows[y][x + 1] === '.' &&
        rows[y - 1][x] === '.' &&
        rows[y + 1][x] === '.'
    );
    // no dead ends: every floor tile has at least two open neighbours, so there is always a way round
    let dead = 0;
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++)
        if (rows[y][x] === '.')
          dead +=
            [rows[y][x - 1], rows[y][x + 1], rows[y - 1][x], rows[y + 1][x]].filter(c => c === '.')
              .length < 2;
    check(
      size && walled && mirror && seen.size === open && corners && !dead,
      `arenas: ${m.name} is ${w}x${h}, walled, mirrored, all ${open} floor tiles connected, open start corners, no dead ends`
    );
  }
  G.api.buildArena(2);
  check(
    G.api.cell(4, 3) === 1 && G.api.cell(1, 1) === 0,
    'arenas: building one fills in its walls'
  );
});

// 10. Computer players: they catch an idle player, keep away from the holder, and pass the bottle around.
run('computer players', () => {
  // On the title four computer players (skill 0.7) play each other: the bottle changes hands, but not at once.
  const G = boot();
  let pops = 0,
    lastH = null,
    bt = 0,
    passed = false;
  const first = [];
  const p0 = G.s.passes;
  for (let i = 0; i < 60 * 60 * 4; i++) {
    G.step();
    const h = G.s.holder;
    if (h && !lastH) {
      bt = 0;
      passed = false;
    }
    if (h) bt += 1 / 60;
    if (h && lastH && h !== lastH && !passed) {
      first.push(bt);
      passed = true;
    }
    if (!h && lastH) pops++;
    lastH = h;
  }
  first.sort((a, b) => a - b);
  const per = (G.s.passes - p0) / Math.max(1, pops),
    med = first[first.length >> 1] || 0;
  check(
    pops >= 15 && per >= 1.2 && per <= 6 && med >= 2 && med <= 8,
    `computer players: the bottle goes round (${per.toFixed(1)} passes a bottle over ${pops} bottles; first pass after ${med.toFixed(1)} s, median)`
  );
  // A computer player with the bottle catches a player who stands still.
  let caught = false,
    t = 0;
  for (let tries = 0; tries < 3 && !caught; tries++) {
    const H = boot();
    soloGame(H, true);
    H.api.set('cpuFrozen', false);
    H.api.knockOut(H.api.unitOf(2));
    const C = H.api.unitOf(1);
    C.skill = 0.55;
    H.api.give(C, false);
    const r0 = H.s.rideT;
    caught = until(H, () => H.s.holder === H.s.P, 15);
    t = H.s.rideT - r0;
  }
  check(
    caught,
    `computer players: one with the bottle catches a player who stands still (in ${t.toFixed(1)} s)`
  );
  // A computer player without it keeps away from a player chasing them in a straight line.
  let kept = 0;
  for (let tries = 0; tries < 3; tries++) {
    const R = boot();
    soloGame(R, true);
    R.api.set('cpuFrozen', false);
    R.api.knockOut(R.api.unitOf(2));
    const C = R.api.unitOf(1),
      P = R.s.P;
    C.skill = 0.85;
    R.api.give(P, false);
    R.api.put(P, 3, 5);
    R.api.put(C, 7, 5);
    let ok = true;
    for (let i = 0; i < 60 * 3; i++) {
      // P runs straight at C (the keyboard, so at holder speed)
      const dx = C.x - P.x,
        dy = C.y - P.y;
      R.key('KeyD', dx > 3);
      R.key('KeyA', dx < -3);
      R.key('KeyS', dy > 3);
      R.key('KeyW', dy < -3);
      R.step();
      if (R.s.holder !== P) {
        ok = false;
        break;
      }
    }
    if (ok) kept++;
  }
  check(
    kept >= 2,
    `computer players: a sharp one keeps away from a player chasing it for 3 s (${kept} of 3 tries)`
  );
});

// 11. Multiplayer: up to four controllers (and two keyboard halves), each driving its own Jellybob.
run('multiplayer', () => {
  const G = boot();
  const ps = padMatch(G, 2, { cpuSet: 0, quiet: true });
  const [r1, r2] = G.s.units;
  check(
    !G.s.solo && G.s.units.length === 2 && r1.src === 'p0' && r2.src === 'p1',
    'multiplayer: two controllers, no computer players: a 2-player match'
  );
  G.api.put(r1, 3, 2);
  G.api.put(r2, 11, 10);
  const x0 = r2.x;
  ps[1].axes[0] = -1;
  G.secs(0.4);
  ps[1].axes[0] = 0;
  G.secs(0.3);
  check(
    r2.x < x0 - 10 && r1.x === G.api.K.AX + 3 * 16 + 8 && r1.y === G.api.K.AY + 2 * 16 + 8,
    'multiplayer: controller 2 moves only player 2'
  );
  G.press(ps[0], A);
  check(r1.dashT > 0 && !(r2.dashT > 0), 'multiplayer: controller 1 dashes only player 1');
  G.secs(0.3);
  G.press(ps[1], B);
  check(r2.dashT > 0, 'multiplayer: B dashes too during play');

  const Q = boot();
  const qs = padMatch(Q, 4, { quiet: true });
  check(
    Q.s.units.length === 4 && Q.s.units.every(u => !u.cpu),
    'multiplayer: four controllers fill all four corners'
  );
  const r4 = Q.api.unitOf(3),
    y4 = r4.y,
    y1 = Q.api.unitOf(0).y;
  qs[3].axes[1] = -1;
  Q.secs(0.4);
  qs[3].axes[1] = 0;
  check(
    r4.y < y4 - 10 && Q.api.unitOf(0).y === y1,
    'multiplayer: controller 4 moves only player 4'
  );

  // Join screen: B leaves, the CPU setting fills empty corners, the arena and wins settings stick.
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
    J.s.arenaSet === 1,
    'multiplayer: the host changes the settings with the d-pad (arena: SODA SHOP)'
  );
  J.api.set('arenaSet', 2);
  J.api.set('winSet', 0);
  J.api.set('cpuSet', 3);
  J.press(j0, START);
  check(
    J.s.units.length === 4 &&
      J.s.units.filter(u => u.cpu).length === 2 &&
      J.s.arena === K.ARENAS[1].name,
    'multiplayer: computer players fill the empty corners; the chosen arena is played'
  );
  for (let k = 0; k < 3; k++) {
    J.secs(K.COUNT + 0.2);
    J.api.endRound(J.api.unitOf(1));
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
  hush(KB);
  KB.secs(K.COUNT + 0.1);
  settle(KB);
  const [k1, k2] = KB.s.units;
  KB.api.put(k1, 3, 2);
  KB.api.put(k2, 11, 10);
  const kx1 = k1.x,
    kx2 = k2.x;
  KB.key('ArrowLeft', true);
  KB.secs(0.4);
  KB.key('ArrowLeft', false);
  KB.tap('ShiftRight');
  check(
    k1.src === 'kA' &&
      k2.src === 'kB' &&
      k2.x < kx2 - 10 &&
      k1.x === kx1 &&
      k2.dashT > 0 &&
      !(k1.dashT > 0),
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
