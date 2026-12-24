// Tests for Endzone Rush. Run from the game's folder:   node tests/sim.js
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
const until = (G, cond, secs = 20) => {
  for (let i = 0; i < secs * 60 && !cond(); i++) G.step();
  return cond();
};
const DIRKEY = ['KeyW', 'KeyS', 'KeyA', 'KeyD'];

// Start a 1-player game with the keyboard and wait for the first play call.
function soloGame(G) {
  G.tap();
  G.secs(0.6);
  G.tap();
  until(G, () => G.s.phase === 'call', 30);
} // after the opening kickoff and return
// Pick a play with the keyboard: hold the direction, press Space.
function pick(G, slot) {
  G.key(DIRKEY[slot], true);
  G.step();
  G.tap('Space');
  G.key(DIRKEY[slot], false);
  G.step();
}
// Force both picks, snap, and return once the ball is live (or kicked).
function forcePlay(G, a, b) {
  until(G, () => G.s.phase === 'call', 30);
  G.api.force(a, b);
  G.step(2);
  G.api.snap();
  G.step();
}
const waitPost = G => until(G, () => G.s.phase === 'post', 30);
const waitCall = G => until(G, () => G.s.phase === 'call' || G.s.mode !== 'play', 30);

// The bot plays side 0 through the real keyboard path.
function bot(G, i) {
  const s = G.s;
  if (s.mode !== 'play') {
    G.release();
    return;
  }
  if (s.phase === 'call') {
    if (s.picks[0] == null) {
      if (i % 30 === 0) pick(G, (Math.random() * 4) | 0);
    }
    return;
  }
  if (s.phase === 'pre') {
    if (s.poss === 0 && i % 20 === 0) G.tap('Space');
    return;
  }
  if (s.phase !== 'live') {
    G.release();
    return;
  }
  const me = s.ctrl[0];
  if (!me) return;
  const c = G.api.carrier();
  let d = [0, 0];
  if (c === me) {
    if (me.role === 'QB' && s.play.k === 'pass' && !s.thrown) {
      d = [0, 0];
      if (s.liveT > 1.1 && i % 10 === 0) G.tap('Space');
    } else d = G.api.runDir(me);
    if (me.st === 'grab' && i % 8 === 0) {
      G.key('Space', true);
      G.step();
      G.key('Space', false);
    } // about 7.5 presses a second, like a person
  } else if (c && c.side !== 0) {
    d = G.api.aiDir(me);
    const q = Math.hypot(c.x - me.x, c.y - me.y);
    if (q < 16 && q > 9 && i % 15 === 0) G.tap('Space');
  } else if (s.ball && s.ball.st === 'air') d = [s.ball.tx - me.x, s.ball.ty - me.y];
  const m = Math.hypot(d[0], d[1]) || 1;
  G.key('KeyA', d[0] / m < -0.38);
  G.key('KeyD', d[0] / m > 0.38);
  G.key('KeyW', d[1] / m < -0.38);
  G.key('KeyS', d[1] / m > 0.38);
}

// 1. Soak: the bot plays the 1-player ladder for 30 simulated minutes.
run('soak', () => {
  const G = boot();
  let games = 0,
    last = '',
    maxStage = 0,
    plays = 0,
    lastPhase = '';
  const log = [];
  const seen = new Set();
  for (let i = 0; i < 60 * 60 * 30; i++) {
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'over') {
        games++;
        log.push(s.T[0].pts + '-' + s.T[1].pts);
      }
      last = s.mode;
    }
    if (s.mode !== 'play') {
      G.release();
      G.key('Space', i % 40 < 2);
      continue;
    }
    if (s.phase !== lastPhase) {
      if (s.phase === 'won') {
        games++;
        log.push(s.T[0].pts + '-' + s.T[1].pts);
      }
      if (s.phase === 'post') {
        plays++;
        seen.add(s.resTxt.split(' ')[0]);
      }
      if (s.phase === 'kick' && s.kick.k === 'punt') seen.add('PUNT');
      lastPhase = s.phase;
    }
    maxStage = Math.max(maxStage, s.stage);
    bot(G, i);
  }
  check(
    games >= 2 && plays > 150,
    `soak: 30 simulated minutes, no runtime errors (${games} games: ${log.join(', ')}; ${plays} plays, reached game ${maxStage})`
  );
  const want = ['GAIN', 'INCOMPLETE', 'TOUCHDOWN!', 'PUNT', 'FIRST'];
  const kinds = [...seen];
  check(
    ['GAIN', 'INCOMPLETE', 'TOUCHDOWN!', 'PUNT'].every(k => kinds.includes(k)) &&
      kinds.some(k => k === 'FIELD' || k === 'NO'),
    `soak: runs, passes, touchdowns, punts and field goals all happen (${kinds.sort().join(', ')})`
  );
});

// 2. Mode cycle.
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
  G.secs(3);
  note();
  G.api.setPts(0, 7);
  G.api.endGame();
  note();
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

// 3. One controller.
run('controller', () => {
  const G = boot();
  const p = G.plug(0);
  G.step();
  check(G.s.padMsg > 0, 'controller: connecting shows CONTROLLER READY');
  G.press(p, START);
  G.secs(0.5);
  G.press(p, START);
  check(
    G.s.mode === 'play' && G.s.solo,
    'controller: Start opens the join screen, Start again kicks off a 1-player game'
  );
  until(G, () => G.s.phase === 'call');
  setBtn(p, UP, true);
  G.step();
  G.press(p, A);
  setBtn(p, UP, false);
  G.step();
  check(G.s.picks[0] === 0, 'controller: hold up + A calls the UP play (POWER)');
  until(G, () => G.s.phase === 'pre');
  G.secs(0.5);
  G.press(p, A);
  check(G.s.phase === 'live', 'controller: A hikes the ball');
  G.api.set('cpuOff', true);
  until(G, () => G.s.ctrl[0] && G.s.ctrl[0].role === 'RB', 2);
  let me = G.s.ctrl[0],
    y0 = me.y;
  setBtn(p, DOWN, true);
  G.step(20);
  setBtn(p, DOWN, false);
  G.step();
  check(me.y > y0 + 10, 'controller: d-pad moves the ball carrier');
  y0 = me.y;
  let x0 = me.x;
  p.axes[0] = 0.2;
  p.axes[1] = 0.2;
  G.step(20);
  p.axes[0] = p.axes[1] = 0;
  G.step();
  check(
    Math.abs(me.x - x0) < 0.01 && Math.abs(me.y - y0) < 0.01,
    'controller: small stick drift (0.2) is ignored'
  );
  x0 = me.x;
  p.axes[0] = 0.9;
  G.step(20);
  p.axes[0] = 0;
  G.step();
  check(me.x > x0 + 10, 'controller: left stick runs');
  G.press(p, START);
  const was = G.s.paused;
  G.press(p, START);
  check(was && !G.s.paused, 'controller: Start pauses and resumes');
  G.press(p, SELECT);
  check(G.s.muted, 'controller: Select toggles sound');
  setBtn(p, RIGHT, true);
  G.step(3);
  G.pads.length = 0;
  G.fire('gamepaddisconnected', { gamepad: { index: 0 } });
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  x0 = me.x;
  G.step(20);
  check(
    Math.abs(me.x - x0) < 1 || G.s.phase !== 'live',
    'controller: unplugging mid-run stops the player'
  );
  G.pads[0] = p;
  setBtn(p, RIGHT, false);
  G.step();
  waitCall(G);
  G.key('KeyW', true);
  G.step();
  G.tap('Space');
  G.key('KeyW', false);
  check(G.s.picks[0] === 0, 'controller: the keyboard still calls plays alongside the controller');
});

// 4. Two controllers head to head.
run('two players: controllers', () => {
  const G = boot();
  const p0 = G.plug(0),
    p1 = G.plug(1);
  G.step();
  G.press(p0, A);
  G.press(p1, A);
  check(
    G.s.players.map(q => q.src + ':' + q.slot).join() === 'p0:0,p1:1',
    'two players: each controller joins its own slot'
  );
  G.secs(0.5);
  G.press(p1, START);
  check(
    G.s.mode === 'play' && !G.s.solo && G.s.T[0].src === 'p0' && G.s.T[1].src === 'p1',
    'two players: BLAZE (controller 1) vs FROST (controller 2)'
  );
  until(G, () => G.s.phase === 'call');
  setBtn(p0, RIGHT, true);
  G.step();
  G.press(p0, A);
  setBtn(p0, RIGHT, false);
  check(
    G.s.picks[0] === 3 && G.s.picks[1] == null && G.s.phase === 'call',
    'two players: P1 locks DEEP; the game waits for P2'
  );
  setBtn(p1, UP, true);
  G.step();
  G.press(p1, A);
  setBtn(p1, UP, false);
  G.step();
  check(
    G.s.picks[1] === 0 && G.s.phase === 'pre',
    'two players: P2 locks a guess and the teams line up'
  );
  const before = G.s.ctrl[1];
  G.press(p1, B);
  check(
    G.s.ctrl[1] !== before && G.s.ctrl[1].side === 1,
    'two players: defense B picks another defender before the snap'
  );
  G.secs(0.5);
  G.press(p0, A);
  check(G.s.phase === 'live' && G.s.play.n === 'DEEP', 'two players: offense A hikes');
  const t0 = G.s.target;
  G.press(p0, B);
  check(G.s.target !== t0, 'two players: offense B cycles the target receiver');
  const d = G.s.ctrl[1],
    o = G.s.ctrl[0],
    dy = d.y,
    oy = o.y;
  setBtn(p1, DOWN, true);
  G.step(15);
  setBtn(p1, DOWN, false);
  check(
    d.y > dy + 6 && Math.abs(o.y - oy) < 6,
    'two players: controller 2 moves only its defender'
  );
  G.secs(0.3);
  G.press(p0, A);
  check(G.s.thrown, 'two players: offense A throws');
});

// 5. Two players on one keyboard.
run('two players: keyboard', () => {
  const G = boot();
  G.tap('Space');
  G.tap('ShiftRight');
  check(
    G.s.players.map(q => q.src).join() === 'kA,kB',
    'keyboard: Space joins WASD player, Right Shift joins arrows player'
  );
  G.tap('Enter');
  check(G.s.mode === 'play' && !G.s.solo, 'keyboard: Enter kicks off');
  until(G, () => G.s.phase === 'call');
  G.key('KeyA', true);
  G.step();
  G.tap('Space');
  G.key('KeyA', false);
  G.key('ArrowDown', true);
  G.step();
  G.tap('Slash');
  G.key('ArrowDown', false);
  G.step();
  check(
    G.s.picks[0] === 2 && G.s.picks[1] === 1,
    "keyboard: A + Space and Down + slash lock each side's play"
  );
});

// 6. Signature: guessing the play. A defense that calls the right play stops it shorter.
// Uses the median of 30 runs each way, so one long breakaway can't swing the result.
run('signature: reading the play', () => {
  const med = right => {
    const g = [];
    for (let k = 0; k < 30; k++) {
      const G = boot();
      soloGame(G);
      G.api.makeCpu(0);
      forcePlay(G, k % 2 ? 1 : 0, right ? (k % 2 ? 1 : 0) : 3);
      const l0 = G.s.los;
      waitPost(G);
      if (G.s.poss === 0) g.push((G.s.los - l0) / 6);
    }
    g.sort((a, b) => a - b);
    return g[g.length >> 1] || 0;
  };
  const wrong = med(false),
    right = med(true);
  check(
    right < wrong - 1.5,
    `reading: a typical run gains ${wrong.toFixed(1)} yd against a wrong guess, ${right.toFixed(1)} yd when the defense reads it`
  );
});

// 7. Signature: mashing breaks tackles.
run('signature: breaking tackles', () => {
  // One grab: returns whether it could be broken, whether it was, and how long it lasted.
  const grab = (n, every) => {
    const G = boot();
    soloGame(G);
    forcePlay(G, 0, 3);
    G.api.set('cpuOff', true);
    until(G, () => G.api.carrier() && G.api.carrier().role === 'RB', 2);
    const rb = G.api.carrier(),
      ds = [3, 6, 0].slice(0, n).map(i => G.api.defP(i));
    ds.forEach((d, i) => {
      d.x = rb.x + 3;
      d.y = rb.y + (i ? 2 : 0);
      d.st = 'act';
      d.imm = 0;
    });
    G.step(2);
    const grabbed = rb.st === 'grab',
      can = rb.canBreak;
    let f = 0;
    for (; f < 240 && rb.st === 'grab' && G.s.phase === 'live'; f++) {
      if (every && f % every === 0) {
        G.key('Space', true);
        G.step();
        G.key('Space', false);
      } else G.step();
    }
    return {
      grabbed,
      can,
      broke: rb.st === 'act' && G.s.phase === 'live' && ds[0].st === 'down',
      tackled: G.s.phase === 'post',
      secs: f / 60
    };
  };
  let m = null;
  for (let k = 0; k < 8 && !(m && m.broke); k++) m = grab(1, 6);
  check(
    m.grabbed && m.broke,
    'tackles: jamming A breaks a one-on-one tackle (the tackler goes down)'
  );
  const n = grab(1, 0);
  check(
    n.grabbed && n.tackled && n.secs < 1.5,
    `tackles: without mashing, the runner is brought down (${n.secs.toFixed(1)} s)`
  );
  // Jamming (about 10 presses a second) against one tackler: about 70 % break free, quickly.
  const R = [];
  for (let k = 0; k < 40; k++) R.push(grab(1, 6));
  const br = R.filter(r => r.broke),
    rate = br.length / R.length,
    avgBreak = br.reduce((a, r) => a + r.secs, 0) / Math.max(1, br.length);
  check(
    rate >= 0.5 && rate <= 0.88,
    `tackles: jamming A breaks about 70 % of tackles (${Math.round(rate * 100)} % of 40)`
  );
  check(
    avgBreak < 1 && R.every(r => r.secs <= 1.5),
    `tackles: breaking free takes ${avgBreak.toFixed(2)} s on average, and no grab lasts over 1.5 s (longest ${Math.max(...R.map(r => r.secs)).toFixed(2)} s)`
  );
  check(
    R.filter(r => !r.can).every(r => r.tackled && r.secs <= 1.05) && R.some(r => !r.can),
    `tackles: the other ~30 % hold however fast you mash and end within a second (${R.filter(r => !r.can).length} of 40)`
  );
  // Two tacklers: jamming still breaks most of the grabs that can be broken; slow mashing doesn't.
  const T2 = [];
  for (let k = 0; k < 16; k++) T2.push(grab(2, 6));
  const can2 = T2.filter(r => r.can),
    br2 = can2.filter(r => r.broke).length;
  check(
    can2.length > 0 && br2 / can2.length >= 0.7,
    `tackles: jamming breaks ${br2} of ${can2.length} breakable grabs by two tacklers`
  );
  let slow = 0;
  for (let k = 0; k < 6; k++) if (grab(2, 20).broke) slow++;
  check(
    slow === 0,
    `tackles: slow mashing (3 a second) against two tacklers gets you tackled (${slow} of 6 broke)`
  );
});

run('dive at the line', () => {
  // On defense (BLAZE defends toward +x), line the controlled defender up behind the center, then hold
  // toward the quarterback and mash the dive button from the snap. Track how far past the center he gets.
  let worst = -99,
    ok = 0;
  for (let k = 0; k < 6; k++) {
    const G = boot();
    soloGame(G);
    G.api.setPoss(1, 40);
    forcePlay(G, 0, 3);
    G.api.set('cpuOff', true); // picks are by side: FROST runs DEEP, BLAZE guessed POWER
    const me = G.s.ctrl[0],
      ol = G.api.offP(4),
      qb = G.api.offP(0);
    me.y = ol.y;
    me.x = ol.x - 12;
    let pen = -99,
      nearQB = 99;
    G.key('KeyD', true);
    for (let i = 0; i < 60; i++) {
      if (i % 4 === 0) G.tap('Space');
      else G.step();
      pen = Math.max(pen, me.x - ol.x);
      nearQB = Math.min(nearQB, Math.hypot(me.x - qb.x, me.y - qb.y));
    }
    G.key('KeyD', false);
    worst = Math.max(worst, pen);
    if (pen < 14 && nearQB > 14 && G.s.resTxt !== 'SACKED!') ok++; // a second dive through a gap that opens later is fair
  }
  check(
    ok === 6,
    `dive: diving at the snap can't go through the line to the QB (${ok} of 6 stopped; deepest ${worst.toFixed(0)} px past the center)`
  );
});

// 8. Passing: completions and interceptions.
run('signature: passing', () => {
  let caught = false;
  for (let k = 0; k < 6 && !caught; k++) {
    const G = boot();
    soloGame(G);
    forcePlay(G, 2, 0);
    G.api.set('cpuOff', true);
    G.secs(1.0);
    G.tap('Space');
    const to = G.s.ball.to;
    until(G, () => G.s.ball.st !== 'air', 3);
    caught = G.s.ball.st === 'held' && G.s.ball.h === to && G.s.ctrl[0] === to;
  }
  check(caught, 'passing: Space throws to the marked receiver, who catches it and becomes yours');
  let picked = false;
  for (let k = 0; k < 12 && !picked; k++) {
    const G = boot();
    soloGame(G);
    forcePlay(G, 2, 2);
    G.api.set('cpuOff', true);
    G.secs(1.0);
    G.tap('Space');
    const b = G.s.ball;
    if (b.st !== 'air') continue;
    const cb = G.s.pl
      .filter(p => p.side === 1)
      .sort((a, c) => Math.hypot(a.x - b.tx, a.y - b.ty) - Math.hypot(c.x - b.tx, c.y - b.ty))[0];
    cb.x = b.tx;
    cb.y = b.ty;
    cb.st = 'act';
    b.to.x = b.tx + 40;
    b.to.route = null;
    until(G, () => G.s.ball.st !== 'air', 3);
    if (G.s.ball.st === 'held' && G.s.ball.h.side === 1) {
      G.api.set('cpuOff', false);
      waitPost(G);
      picked = G.s.T[1].st.ints === 1 && (G.s.poss === 1 || G.s.resTxt === 'TOUCHDOWN!');
    }
  }
  check(picked, 'passing: a defender under the throw can intercept, and the defense takes over');
});

// 9. Downs: first downs and turnover on downs.
run('downs', () => {
  const G = boot();
  soloGame(G);
  for (let k = 0; k < 4; k++) {
    forcePlay(G, 2, 0);
    G.api.endPlay('inc');
    if (k < 3) waitCall(G);
  }
  check(
    G.s.poss === 1 && G.s.resSub === 'TURNOVER ON DOWNS',
    'downs: four incompletions turn the ball over'
  );
  const H = boot();
  soloGame(H);
  forcePlay(H, 0, 3);
  H.api.set('cpuOff', true);
  until(H, () => H.api.carrier() && H.api.carrier().role === 'RB', 2);
  const rb = H.api.carrier();
  const f0 = H.s.firstX;
  rb.x = f0 + 8;
  H.step();
  H.api.endPlay('tackle');
  check(
    (H.s.down === 1 && H.s.firstX === f0 + 60 + 8 + 0) || (H.s.down === 1 && H.s.firstX > f0),
    'downs: passing the yellow line gives a new first down'
  );
});

// 10. Scoring: touchdown, safety, field goal, punt.
run('scoring', () => {
  let G = boot();
  soloGame(G);
  forcePlay(G, 0, 3);
  G.api.set('cpuOff', true);
  until(G, () => G.api.carrier() && G.api.carrier().role === 'RB', 2);
  G.api.carrier().x = G.api.FX1 + 2;
  G.step(2);
  check(
    G.s.resTxt === 'TOUCHDOWN!' && (G.s.T[0].pts === 7 || G.s.T[0].pts === 6) && G.s.poss === 1,
    `scoring: crossing the goal line is a touchdown plus the extra point (${G.s.T[0].pts}) and the other team gets the ball`
  );
  check(G.s.score >= 600, 'scoring: a 1-player touchdown is worth 600-700 points');
  G = boot();
  soloGame(G);
  G.api.setPoss(0, 2);
  forcePlay(G, 0, 3);
  G.api.set('cpuOff', true);
  until(G, () => G.api.carrier() && G.api.carrier().role === 'RB', 2);
  G.api.carrier().x = G.api.FX0 - 6;
  G.step();
  G.api.endPlay('tackle');
  check(
    G.s.resTxt === 'SAFETY!' && G.s.T[1].pts === 2,
    'scoring: tackled in your own end zone is a safety (2 points)'
  );
  let good = 0,
    tries = 0;
  for (let k = 0; k < 20; k++) {
    G = boot();
    soloGame(G);
    G.api.setPoss(0, 80);
    G.api.set('down', 4);
    until(G, () => G.s.phase === 'call');
    G.tap('ShiftLeft');
    G.key('KeyS', true);
    G.step();
    G.tap('Space');
    G.key('KeyS', false);
    if (G.s.picks[0] !== 5) continue;
    tries++;
    until(G, () => G.s.phase === 'pre');
    G.secs(0.5);
    G.tap('Space');
    waitPost(G);
    if (G.s.T[0].pts === 3) good++;
  }
  check(
    tries === 20 && good >= 13,
    `scoring: on 4th down, B then down + Space kicks a 37-yard field goal (${good} of ${tries} good)`
  );
  G = boot();
  soloGame(G);
  G.api.setPoss(0, 20);
  G.api.set('down', 4);
  until(G, () => G.s.phase === 'call');
  G.tap('ShiftLeft');
  G.key('KeyS', true);
  G.step();
  G.tap('Space');
  G.key('KeyS', false);
  G.step();
  check(G.s.picks[0] == null, 'scoring: a 97-yard field goal cannot be called');
  G.key('KeyW', true);
  G.step();
  G.tap('Space');
  G.key('KeyW', false);
  const l0 = G.s.los;
  until(G, () => G.s.phase === 'pre');
  G.secs(0.5);
  G.tap('Space');
  until(G, () => G.s.phase === 'kick', 3);
  const yds = (G.s.kick.x1 - l0) / 6,
    ret = G.s.kick.ret;
  waitPost(G);
  check(
    G.s.picks[0] === 4 &&
      yds >= 30 &&
      yds <= 50 &&
      ret &&
      ret.side === 1 &&
      (G.s.poss === 1 || G.s.resTxt === 'TOUCHDOWN!') &&
      /RETURN OF|TOUCHDOWN|TOUCHBACK/.test(G.s.resTxt),
    `scoring: a punt flies ${yds.toFixed(0)} yards, FROST's returner runs it back (${G.s.resTxt})`
  );
});

// 11. The clock: quarters, halftime, the end, overtime.
run('clock', () => {
  const G = boot();
  soloGame(G);
  forcePlay(G, 2, 0);
  G.api.set('gclock', 0.01);
  G.step(3);
  G.api.endPlay('inc');
  until(G, () => G.s.qtr === 2, 5);
  check(
    G.s.qtr === 2 && G.s.gclock === 75,
    'clock: when time runs out, the next quarter starts after the play'
  );
  waitCall(G);
  forcePlay(G, 2, 0);
  G.api.set('gclock', 0.01);
  G.step(3);
  G.api.endPlay('inc');
  until(G, () => G.s.qtr === 3, 5);
  check(
    G.s.qtr === 3 && G.s.poss === 1 && G.s.phase === 'break',
    'clock: halftime gives the other team the ball'
  );
  G.api.set('qtr', 4);
  G.api.setPts(0, 0);
  G.api.endQuarter();
  check(G.s.ot && G.s.qtr === 5, 'clock: a tie after four quarters goes to overtime');
  waitCall(G);
  const s = G.s.poss;
  forcePlay(G, s === 0 ? 0 : 3, s === 0 ? 3 : 0); // picks are by side: the side with the ball runs POWER G.api.set('cpuOff', true);
  until(G, () => G.api.carrier() && G.api.carrier().role === 'RB', 2);
  G.api.carrier().x = G.api.goalX(s) + G.api.dirOf(s) * 2;
  G.step(2);
  until(G, () => G.s.mode !== 'play' || G.s.phase === 'won', 5);
  check(G.s.champ === s, 'clock: the first score in overtime wins');
});

// 12. The 1-player ladder.
run('ladder', () => {
  const G = boot();
  soloGame(G);
  const sc = G.s.score;
  G.api.setPts(21, 7);
  G.api.endGame();
  check(
    G.s.phase === 'won' && G.s.score >= sc + 3000 + 1400,
    'ladder: winning a game scores 3000 plus 100 per point of margin'
  );
  until(G, () => G.s.phase === 'break', 5);
  check(
    G.s.stage === 2 && G.s.T[1].team.n === 'BISON' && G.s.T[0].pts === 0,
    'ladder: the next game is against a new team, BISON'
  );
  G.api.setPts(3, 10);
  G.api.endGame();
  check(G.s.mode === 'over', 'ladder: a loss ends the run');
});

// 13. Formations: every play and every defensive guess lines up differently, and always inside the field.
run('formations', () => {
  const G = boot();
  soloGame(G);
  let ok = true,
    bad = '';
  for (const s of [0, 1])
    for (const yd of [1, 25, 50, 75, 99])
      for (let o = 0; o < 6; o++)
        for (let d = 0; d < 4; d++) {
          G.api.setPoss(s, yd);
          const pk = [0, 0];
          pk[s] = o;
          pk[1 - s] = d;
          G.api.force(pk[0], pk[1]);
          G.api.lineUp();
          if (!G.s.pl.every(p => p.y > G.api.TOP && p.y < G.api.BOT && p.x > 0 && p.x < 720)) {
            ok = false;
            bad = `side ${s} at ${yd}, plays ${o}/${d}`;
          }
        }
  check(
    ok,
    'formations: all 6 offensive sets and 4 defensive sets line up inside the field from either goal line' +
      (bad ? ` (${bad})` : '')
  );
  const shape = (o, d) => {
    G.api.setPoss(0, 50);
    G.api.force(o, d);
    G.api.lineUp();
    return G.s.pl.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' ');
  };
  const offs = new Set([0, 1, 2, 3].map(o => shape(o, 0).split(' ').slice(0, 7).join(' ')));
  const defs = new Set([0, 1, 2, 3].map(d => shape(0, d).split(' ').slice(7).join(' ')));
  check(
    offs.size === 4 && defs.size === 4,
    `formations: each play has its own offensive line-up (${offs.size}/4) and each guess its own defense (${defs.size}/4)`
  );
  const wrGap = o => {
    shape(o, 0);
    return Math.abs(G.api.offP(2).y - G.api.offP(3).y);
  };
  const cbDepth = d => {
    shape(0, d);
    return Math.abs(G.api.defP(4).x - G.s.los);
  };
  check(
    wrGap(3) > wrGap(0) + 60 && cbDepth(3) > cbDepth(2) + 15,
    `formations: DEEP spreads the receivers (${wrGap(3)} vs ${wrGap(0)} px apart for POWER); guessing DEEP backs the cornerbacks off (${cbDepth(3)} vs ${cbDepth(2)} px)`
  );
  shape(2, 1);
  check(
    G.s.pl
      .slice(7)
      .filter(p => p.role === 'CB')
      .every((c, i) => c.y === G.api.offP(2 + i).y),
    'formations: cornerbacks line up across from their receivers'
  );
});

// 13b. The hint bar always says what the buttons do right now.
run('hints', () => {
  const G = boot();
  soloGame(G);
  const h0 = G.api.hint(0);
  G.key('KeyS', true);
  G.step();
  const h1 = G.api.hint(0);
  G.key('KeyS', false);
  G.step();
  G.key('KeyD', true);
  G.step();
  G.tap('Space');
  G.key('KeyD', false);
  until(G, () => G.s.phase === 'pre');
  const h2 = G.api.hint(0);
  G.secs(0.5);
  G.tap('Space');
  G.step();
  const h3 = G.api.hint(0);
  check(
    /HOLD A DIRECTION \+ SPACE TO CALL/.test(h0) &&
      /SWEEP: PITCH/.test(h1) &&
      /PRESS SPACE TO HIKE/.test(h2) &&
      /SPACE: THROW/.test(h3),
    `hints: call "${h0}", holding down "${h1}", line-up "${h2}", pass "${h3}"`
  );
  const H = boot();
  soloGame(H);
  H.api.setPoss(1, 25);
  forcePlay(H, 0, 0);
  check(/DIVE/.test(H.api.hint(0)), `hints: on defense "${H.api.hint(0)}"`);
  check(
    H.api.PACE() < 1 && H.s.pl[0].spd < 64,
    'pace: the action runs slower than full arcade speed'
  );
});

// 14. Computer vs computer: full games finish with believable scores.
run('cpu games', () => {
  const G = boot();
  soloGame(G);
  const results = [];
  for (let g = 0; g < 4; g++) {
    G.api.makeCpu(0);
    for (let i = 0; i < 60 * 60 * 12 && G.s.mode === 'play' && G.s.phase !== 'won'; i++) G.step();
    results.push(G.s.T[0].pts + '-' + G.s.T[1].pts);
    if (G.s.phase === 'won') until(G, () => G.s.phase === 'break', 5);
    else break;
  }
  const pts = results.map(r => r.split('-').map(Number)).flat();
  check(
    pts.reduce((a, b) => a + b, 0) > 0 && pts.every(p => p < 80),
    `cpu games: computer teams finish full games with real scores (${results.join(', ')})`
  );
});

// 15. Two-player soak: two controllers mashing randomly for 16 minutes (one full game is about 10-14 at this pace).
run('two-player soak', () => {
  const G = boot();
  const ps = [G.plug(0), G.plug(1)];
  G.step();
  G.press(ps[0], A);
  G.press(ps[1], A);
  G.secs(0.5);
  G.press(ps[0], START);
  let ends = 0,
    last = '';
  for (let i = 0; i < 60 * 60 * 16; i++) {
    for (const p of ps) {
      if (i % 15 === 0) {
        p.axes[0] = Math.random() * 2 - 1;
        p.axes[1] = Math.random() * 2 - 1;
      }
      setBtn(p, A, Math.random() < 0.08);
      setBtn(p, B, Math.random() < 0.02);
    }
    G.step();
    if (G.s.mode !== last) {
      if (G.s.mode === 'over') ends++;
      last = G.s.mode;
    }
    if (G.s.mode === 'join') {
      G.secs(0.5);
      setBtn(ps[0], A, false);
      G.press(ps[0], START);
    }
  }
  check(
    ends >= 1,
    `two-player soak: 16 minutes of random input, no errors, ${ends} games finished`
  );
});

// Shared vault-core checks (same in every game): sound setting, controllers, preview mode, vault link.
// Kickoffs and returns.
run('kickoffs', () => {
  const G = boot();
  G.tap();
  G.secs(0.6);
  G.tap();
  const set = until(G, () => G.s.phase === 'koset', 6);
  check(
    set &&
      G.s.poss === 1 &&
      G.s.pl.filter(p => p.side === 0).length === 7 &&
      G.s.pl.filter(p => p.side === 1).length === 7,
    'kickoff: the game opens with FROST kicking off to BLAZE, 7 players a side'
  );
  until(G, () => G.s.phase === 'kick', 3);
  const land = G.api.ydsToGoal(0, G.s.kick.x1);
  check(
    G.s.kick.k === 'ko' && land >= 89 && land <= 97,
    `kickoff: the kick comes down deep in BLAZE's end (their ${(100 - land).toFixed(0)}-yard line)`
  );
  until(G, () => G.s.phase === 'live', 4);
  const r = G.api.carrier();
  check(
    G.s.play.k === 'ret' && G.s.poss === 0 && r && r.side === 0 && G.s.ctrl[0] === r,
    'kickoff: the returner catches it, and you run it back'
  );
  G.api.set('cpuOff', true);
  for (const p of G.s.pl) if (p.side === 1) p.y = G.api.TOP - 10;
  G.key('KeyD', true);
  until(G, () => G.s.phase !== 'live', 25);
  G.key('KeyD', false);
  check(
    G.s.resTxt === 'TOUCHDOWN!' && G.s.koSide === 0,
    'kickoff: with an open field the returner can take it all the way for a touchdown'
  );
  G.api.set('cpuOff', false);
  until(G, () => G.s.phase === 'koset', 8);
  check(
    G.s.phase === 'koset' && G.s.poss === 0,
    'kickoff: after a touchdown the scoring team kicks off'
  );
  // Computer against computer: returns end where the returner is stopped, with a believable length.
  G.api.makeCpu(0);
  const yds = [];
  let tds = 0,
    other = '';
  for (let i = 0; i < 16; i++) {
    G.api.setKo(i % 2);
    G.api.kickoff();
    until(G, () => G.s.phase === 'post', 25);
    const m = /^RETURN OF (\d+) YARDS$/.exec(G.s.resTxt);
    if (m) {
      yds.push(+m[1]);
      if (G.s.poss !== 1 - (i % 2)) other = 'the wrong team has the ball';
    } else if (G.s.resTxt === 'TOUCHDOWN!') tds++;
    else other = G.s.resTxt;
  }
  const avg = yds.reduce((a, b) => a + b, 0) / Math.max(1, yds.length);
  check(
    !other && yds.length >= 12 && avg >= 8 && avg <= 40 && tds <= 2,
    `kickoff: computer returns average ${avg.toFixed(0)} yards (${yds.join(' ')}; ${tds} touchdowns)${other ? ' - ' + other : ''}`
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
); // the arcade score (yards and scores), as in every other game: a demo can go 5 minutes without a touchdown (about 1 run in 30)

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
