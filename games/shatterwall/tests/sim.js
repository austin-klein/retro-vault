// Tests for Shatterwall. Run from the game's folder:   node tests/sim.js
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

// The bot: work out where the lowest falling spark will land (bouncing off the side walls), stand under it a little
// off-centre so the skimmer's edge aims it at the bricks that are left, chase a capsule when nothing is falling,
// launch right away and keep zapping while the lasers are on.
function landX(A, b) {
  const t = (A.PY - A.R - b.y) / b.vy,
    x = b.x + b.vx * t,
    lo = A.FL + A.R,
    span = A.FR - A.FL - 2 * A.R;
  let u = (x - lo) % (2 * span);
  if (u < 0) u += 2 * span;
  return lo + (u > span ? 2 * span - u : u);
}
// Where to stand so the spark, landing at x, flies at the lowest remaining brick (the skimmer's edge sets the angle).
function aimAt(A, s, x) {
  const rest = s.bricks.filter(b => b.t !== 'X');
  if (!rest.length) return x;
  const t = rest.reduce(
    (best, b) => {
      const d = Math.abs(b.x + 8 - x) - b.y * 0.6;
      return d < best.d ? { b, d } : best;
    },
    { d: Infinity }
  ).b;
  const ang = Math.max(-1, Math.min(1, Math.atan2(t.x + 8 - x, A.PY - t.y - 4)));
  return x - (Math.max(-0.92, Math.min(0.92, ang / 1.08)) * s.P.w) / 2;
}
function bot(G, i) {
  const s = G.s,
    A = G.api,
    live = s.balls.filter(b => !b.stuck);
  const down = live.filter(b => b.vy > 0).sort((a, b) => b.y - a.y)[0];
  let tx = live[0] ? live[0].x : 112;
  if (down)
    tx =
      s.sinceBreak > 8
        ? landX(A, down) + Math.sin(i / 40) * s.P.w * 0.4
        : aimAt(A, s, landX(A, down)); // stuck? try other angles, as a person would
  else if (s.caps[0]) tx = s.caps[0].x;
  G.key('ArrowLeft', tx < s.P.x - 2);
  G.key('ArrowRight', tx > s.P.x + 2);
  G.key('Space', i % 10 < 5);
}

// 1. Soak: the bot plays for 30 simulated minutes, starting new games as needed. A rare run where the bot never loses,
// or never catches a triple-spark capsule, plays on (5 minutes at a time, up to 60 in all, looking away more often)
// until both have happened, so these checks test the game rather than the luck of one seed.
run('soak', () => {
  const G = boot();
  let games = 0,
    maxStage = 0,
    last = '',
    caught = 0,
    maxBalls = 0,
    lost = 0,
    lives0 = 0,
    bad = 0;
  const MIN = 60 * 60;
  let limit = 30 * MIN;
  for (let i = 0; i < limit; i++) {
    if (i === limit - 1 && (games < 2 || maxBalls < 3) && limit < 60 * MIN) limit += 5 * MIN;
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
    caught = Math.max(caught, s.caught);
    maxBalls = Math.max(maxBalls, s.balls.length);
    for (const b of s.balls)
      if (!(
        b.x >= G.api.FL &&
        b.x <= G.api.FR &&
        b.y >= G.api.FT &&
        isFinite(b.vx) &&
        isFinite(b.vy)
      ))
        bad++;
    if (s.lives < lives0) lost++;
    lives0 = s.lives;
    if (i % (i < 30 * MIN ? 60 * 90 : 60 * 30) < 60 * 4) {
      G.key('ArrowLeft', false);
      G.key('ArrowRight', false);
      continue;
    } // looks away for 4 s every 90 s (every 30 s in extra time), so games end
    bot(G, i);
  }
  check(
    true,
    `soak: no runtime errors in ${limit / MIN} simulated minutes (${games} games, best level ${maxStage}, ${caught} capsules in one game, up to ${maxBalls} sparks)`
  );
  check(
    bad === 0,
    `soak: every spark stays inside the walls and below the ceiling (${bad} frames out)`
  );
  check(games >= 2, 'soak: games end and restart');
  check(maxStage >= 3, `soak: the bot clears at least two walls (best level ${maxStage})`);
  check(
    caught >= 2 && maxBalls >= 3,
    'soak: capsules fall and get caught, and triple spark happens in normal play'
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
  G.api.set('noFloor', true);
  G.secs(0.5);
  const s0 = G.s.shots;
  setBtn(pad, 0, true);
  G.step(3);
  setBtn(pad, 0, false);
  G.step();
  check(G.s.shots > s0 && G.s.balls.every(b => !b.stuck), 'controller: A launches the spark');
  let x0 = G.s.P.x;
  setBtn(pad, 14, true);
  G.step(20);
  setBtn(pad, 14, false);
  G.step();
  check(G.s.P.x < x0 - 10, 'controller: d-pad left moves the skimmer');
  x0 = G.s.P.x;
  pad.axes[0] = 0.9;
  G.step(20);
  pad.axes[0] = 0;
  G.step();
  check(G.s.P.x > x0 + 10, 'controller: left stick right moves the skimmer');
  x0 = G.s.P.x;
  pad.axes[0] = 0.2;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(Math.abs(G.s.P.x - x0) < 0.01, 'controller: small stick drift (0.2) is ignored');
  x0 = G.s.P.x;
  pad.axes[0] = -0.5;
  G.step(20);
  const half = x0 - G.s.P.x;
  G.api.set('noFloor', true);
  x0 = G.s.P.x + 0;
  pad.axes[0] = 0;
  G.step();
  x0 = G.s.P.x;
  pad.axes[0] = -1;
  G.step(10);
  const full = x0 - G.s.P.x;
  pad.axes[0] = 0;
  G.step();
  check(
    half > 0 && full / 10 > (half / 20) * 1.5,
    'controller: the stick is analog (pushed halfway moves slower than pushed all the way)'
  );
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
  G.api.ball(112, 60, 0, -100); // keep the spark busy far from the skimmer
  x0 = G.s.P.x;
  setBtn(pad, 14, true);
  G.step(5);
  G.pads.length = 0;
  G.fire('gamepaddisconnected');
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.step(30);
  check(
    Math.abs(G.s.P.x - x0) < 25,
    'controller: unplugging while holding a direction stops the skimmer'
  );
  G.pads.push(pad);
  setBtn(pad, 14, false);
  x0 = G.s.P.x;
  G.key('ArrowRight', true);
  G.step(20);
  G.key('ArrowRight', false);
  G.step();
  check(G.s.P.x > x0 + 10, 'controller: keyboard still works while a controller is connected');
});

// A started game with the spark waiting on the skimmer, on a chosen wall.
function ready(lvl) {
  const G = boot();
  G.tap();
  G.secs(0.2);
  if (lvl) G.api.level(lvl);
  return G;
}

// 4. Signature: where the spark meets the skimmer sets the angle it leaves at.
run('signature: angle', () => {
  const G = ready();
  G.api.layout(['.............']);
  G.api.set('noFloor', true);
  const out = off => {
    G.api.ball(G.s.P.x + off, G.api.PY - 20, 0, 120);
    for (let i = 0; i < 40 && G.s.balls[0].vy > 0; i++) G.step();
    const b = G.s.balls[0];
    return (Math.atan2(b.vx, -b.vy) * 180) / Math.PI;
  };
  const w = G.s.P.w / 2,
    mid = out(0),
    left = out(-w + 1),
    right = out(w - 1),
    nearL = out(-w / 2);
  check(
    Math.abs(mid) < 12 && left < -45 && right > 45 && nearL < -20 && nearL > left,
    `signature: the skimmer's edges send the spark off at a sharp angle, the middle nearly straight up (left edge ${left.toFixed(0)}°, half-left ${nearL.toFixed(0)}°, middle ${mid.toFixed(0)}°, right edge ${right.toFixed(0)}°)`
  );
  check(
    Math.abs(mid) >= 7,
    `signature: the spark never bounces straight up and down forever (middle ${mid.toFixed(1)}°)`
  );
});

// 5. Signature: the spark never slips through a corner or into a brick, at any angle, even at top speed.
run('signature: corners', () => {
  let inside = 0,
    escaped = 0,
    tries = 0;
  const walls = [
    [
      'XXXXXXXXXXXXX',
      'X.X.X.X.X.X.X',
      '.X.X.X.X.X.X.',
      'X.X.X.X.X.X.X',
      '.X.X.X.X.X.X.',
      'XXXXXXXXXXXXX'
    ], // checkerboard: diagonal gaps everywhere
    [
      'X...........X',
      '.X.........X.',
      '..X.......X..',
      '...X.....X...',
      '....X...X....',
      '.....X.X.....'
    ],
    ['XX.XX.XX.XX.X', 'X.X.X.X.X.X.X', 'XX.XX.XX.XX.X']
  ];
  for (const wall of walls)
    for (let a = -70; a <= 70; a += 7) {
      const G = ready();
      G.api.layout(wall);
      G.api.set('noFloor', true);
      G.api.set('stage', 24);
      G.api.set('ramp', 60);
      const r = (a * Math.PI) / 180;
      G.api.ball(20 + (((a + 70) * 1.3) % 180), 150, Math.sin(r) * 200, -Math.cos(r) * 200);
      for (let i = 0; i < 60 * 6; i++) {
        G.step();
        tries++;
        for (const b of G.s.balls) {
          if (b.x < G.api.FL || b.x > G.api.FR || b.y < G.api.FT) escaped++;
          for (const k of G.s.bricks)
            if (
              b.x + G.api.R - 0.1 > k.x &&
              b.x - G.api.R + 0.1 < k.x + 16 &&
              b.y + G.api.R - 0.1 > k.y &&
              b.y - G.api.R + 0.1 < k.y + 8
            )
              inside++;
        }
      }
    }
  check(
    inside === 0 && escaped === 0,
    `signature: at 63 angles through three corner-heavy walls at top speed, the spark never enters a brick or leaves the field (${tries} frames, ${inside} inside, ${escaped} out)`
  );
});

// 6. Signature: tough bricks and capsules.
run('signature: bricks', () => {
  const G = ready();
  G.api.layout(['s....X.......']);
  const [silver, gold] = G.s.bricks;
  G.api.hitBrick(silver);
  const after1 = G.s.bricks.length;
  G.api.hitBrick(silver);
  const after2 = G.s.bricks.length;
  for (let i = 0; i < 20; i++) G.api.hitBrick(gold);
  check(
    after1 === 2 && after2 === 1 && G.s.bricks[0].t === 'X',
    'signature: silver takes two hits, gold never breaks'
  );
  const H = ready(9);
  const s9 = H.s.bricks.find(b => b.t === 's');
  H.api.hitBrick(s9);
  H.api.hitBrick(s9);
  check(H.s.bricks.includes(s9), 'signature: from level 9 on, silver takes three hits');
  G.step();
  check(G.s.clearT >= 0, 'signature: a wall counts as cleared when only gold is left');
  G.secs(2.5);
  check(
    G.s.stage === 2 && G.s.left > 0,
    `signature: clearing a wall moves on to the next one (level ${G.s.stage})`
  );
});
run('signature: capsules', () => {
  const take = (k, setup) => {
    const G = ready();
    G.api.layout(['ccccccccccccc', 'ccccccccccccc']);
    if (setup) setup(G);
    G.api.drop(k);
    G.secs(0.6);
    return G;
  };
  let G = take('W');
  G.secs(1);
  check(G.s.P.w > 40, `capsule W: the skimmer grows wide (${G.s.P.w.toFixed(0)} wide)`);
  G = take('3', G => {
    G.tap('Space');
    G.secs(0.1);
  });
  check(G.s.balls.length === 3, `capsule 3: one spark becomes three (${G.s.balls.length})`);
  G = take('S', G => {
    G.tap('Space');
  });
  const slow = G.s.speed;
  G.secs(11);
  check(
    slow < G.s.speed * 0.8,
    `capsule S: the spark slows for a while, then speeds back up (${slow.toFixed(0)} then ${G.s.speed.toFixed(0)})`
  );
  G = take('G', G => {
    G.tap('Space');
  });
  G.api.set('noFloor', true);
  G.api.ball(G.s.P.x, G.api.PY - 30, 0, 120);
  G.secs(0.5);
  const grabbed = G.s.balls[0].stuck;
  G.tap('Space');
  G.secs(0.1);
  check(
    grabbed && !G.s.balls[0].stuck,
    'capsule G: the skimmer grabs the spark and Space lets it go'
  );
  G = take('Z', G => {
    G.tap('Space');
  });
  G.api.set('noFloor', true);
  G.api.ball(30, 150, 0, 60);
  const n0 = G.s.bricks.length;
  G.key('Space', true);
  G.secs(1);
  G.key('Space', false);
  check(
    G.s.bricks.length < n0 && G.s.shots > 2,
    `capsule Z: holding Space fires zap lasers that break bricks (${n0 - G.s.bricks.length} broken)`
  );
  G = take('+');
  check(G.s.lives === 3, `capsule +: an extra skimmer (${G.s.lives} spare)`);
  G = take('W');
  check(G.s.caught === 1 && G.s.score >= 100, 'capsules: each catch counts and scores 100');
});

// 7. Every wall can be cleared: no breakable brick is walled in by gold, and the bot really clears each one.
run('levels', () => {
  const A = boot().api;
  const sealed = [];
  A.LEVELS.forEach((L, n) => {
    const rows = L.rows.length,
      open = new Set(),
      q = [];
    const key = (c, r) => c + ',' + r;
    for (let c = 0; c < 13; c++) {
      q.push([c, -1]);
      q.push([c, rows]);
    } // the gap above the bricks and the open space below
    while (q.length) {
      const [c, r] = q.pop();
      if (c < 0 || c > 12 || r < -1 || r > rows || open.has(key(c, r))) continue;
      if (r >= 0 && r < rows && L.rows[r][c] === 'X') continue;
      open.add(key(c, r));
      q.push([c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]);
    }
    L.rows.forEach((row, r) =>
      [...row].forEach((t, c) => {
        if (t !== '.' && t !== 'X' && !open.has(key(c, r))) sealed.push(`${L.name} ${c},${r}`);
      })
    );
    if (!L.rows.some(r => /[^.X]/.test(r))) sealed.push(L.name + ' has nothing to break');
  });
  check(
    sealed.length === 0,
    `levels: all ${A.LEVELS.length} walls have every breakable brick reachable ${sealed.join(' ')}`
  );
  const slow = [];
  let worst = 0;
  const times = [];
  for (let n = 1; n <= A.LEVELS.length; n++) {
    let left = 1,
      t = 0;
    for (let attempt = 0; attempt < 2 && left > 0; attempt++) {
      // random play can spoil one attempt
      const G = ready(n);
      G.api.set('noFloor', true);
      G.step();
      for (t = 0; t < 60 * 60 * 8 && G.s.left > 0; t++) {
        bot(G, t);
        G.step();
      }
      left = G.s.left;
    }
    times.push(Math.round(t / 60));
    worst = Math.max(worst, t / 60);
    if (left > 0) slow.push(`${A.LEVELS[n - 1].name} (${left} left)`);
  }
  check(
    slow.length === 0,
    `levels: the bot clears every wall within 8 minutes when it can't lose (seconds per wall: ${times.join(', ')}) ${slow.join(' ')}`
  );
});

// 8. Pace, speed and lives.
run('pace', () => {
  const G = ready();
  const v1 = G.s.speed;
  for (let i = 0; i < 200; i++) G.api.set('ramp', i);
  const v2 = G.s.speed;
  G.api.set('ramp', 999);
  const v3 = G.s.speed;
  G.api.set('stage', 24);
  const v24 = G.s.speed;
  G.api.set('stage', 80);
  const v80 = G.s.speed;
  check(
    v1 < 120 && v2 > v1 * 1.2 && v3 <= v1 * 1.25 + 0.01,
    `pace: the spark starts gentle and speeds up as bricks break, up to +25% (${v1.toFixed(0)} → ${v3.toFixed(0)})`
  );
  check(v80 === v24, `pace: speed stops rising after level 24 (${v24.toFixed(0)} at 24 and 80)`);
  const H = boot();
  H.tap();
  const w = H.s.balls[0].wait;
  check(
    w >= 3 && w <= 5,
    `pace: the first spark waits ${w.toFixed(1)} s for a press, then launches itself`
  );
  const L = ready();
  const l0 = L.s.lives;
  L.api.set('score', 19990);
  L.api.hitBrick(L.s.bricks.find(b => b.t !== 'X' && b.t !== 's'));
  check(L.s.lives === l0 + 1, 'extra skimmer at 20000 points');
  const D = ready();
  const d0 = D.s.lives;
  D.tap('Space');
  D.api.ball(30, 250, 0, 160);
  D.api.set('ramp', 0);
  for (let i = 0; i < 60 * 6 && D.s.lives === d0; i++) D.step();
  check(
    D.s.lives === d0 - 1 && D.s.P.state === 'alive' && D.s.balls[0].stuck,
    'missing the spark costs a skimmer, then a new spark waits on the skimmer'
  );
});

// 9. Shared vault-core checks, the same in every game.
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
