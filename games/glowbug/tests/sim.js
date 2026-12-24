// Tests for Glowbug. Run from the game's folder:   node tests/sim.js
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

// The bot: breadth-first search through the maze to the nearest seed (or a dazzled spider),
// treating tiles near a dangerous spider as blocked. Holds the arrow key for the first step.
const DIRS = [
  [0, -1, 'ArrowUp'],
  [-1, 0, 'ArrowLeft'],
  [0, 1, 'ArrowDown'],
  [1, 0, 'ArrowRight']
];
function bot(G) {
  const s = G.s,
    A = G.api,
    MW = 28;
  if (s.mode !== 'play' || s.act !== 'go') return;
  const pc = A.tx(s.P.x),
    pr = A.ty(s.P.y);
  if (pc < 0 || pc >= MW) return;
  const danger = new Set(),
    prey = new Set();
  for (const g of s.G) {
    if (g.state !== 'roam') continue;
    const gc = A.tx(g.x),
      gr = A.ty(g.y);
    if (g.fright && s.fright > 1.2) {
      prey.add(gr * MW + ((gc + MW) % MW));
      continue;
    }
    if (g.fright) continue;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++)
        if (Math.abs(dx) + Math.abs(dy) <= 2) danger.add((gr + dy) * MW + ((gc + dx + MW) % MW));
  }
  const start = pr * MW + pc,
    from = new Map([[start, -1]]),
    q = [[pc, pr]];
  let goal = null;
  for (let h = 0; h < q.length && !goal; h++) {
    const [c, r] = q[h];
    for (let d = 0; d < 4; d++) {
      const nc = (c + DIRS[d][0] + MW) % MW,
        nr = r + DIRS[d][1],
        k = nr * MW + nc;
      if (from.has(k) || !A.open(nc, nr) || danger.has(k)) continue;
      from.set(k, h === 0 ? d : from.get(r * MW + c));
      if (A.dot(nc, nr) || prey.has(k)) {
        goal = k;
        break;
      }
      q.push([nc, nr]);
    }
  }
  let d = goal != null ? from.get(goal) : -1;
  if (d < 0) {
    // trapped: step to the open neighbour farthest from the nearest spider
    let best = -1;
    for (let k = 0; k < 4; k++) {
      const nc = pc + DIRS[k][0],
        nr = pr + DIRS[k][1];
      if (!A.open(nc, nr)) continue;
      const far = Math.min(
        ...s.G.filter(g => g.state === 'roam' && !g.fright).map(
          g => Math.abs(A.tx(g.x) - nc) + Math.abs(A.ty(g.y) - nr)
        ),
        99
      );
      if (far > best) {
        best = far;
        d = k;
      }
    }
  }
  for (let k = 0; k < 4; k++) G.key(DIRS[k][2], k === d);
}
const startGame = G => {
  G.tap();
  G.api.skipReady();
  G.step();
};
const parkSpiders = G => {
  G.api.placeGhost(0, 1, 29, 3);
  for (const i of [1, 2, 3]) G.api.placeGhost(i, 12 + i, 14, 0, 'house');
};

// 1. Soak: the bot plays for 30 simulated minutes, starting new games as needed.
run('soak', () => {
  const G = boot();
  let games = 0,
    maxLevel = 0,
    last = '',
    clears = 0,
    prevLevel = 0;
  for (let i = 0; i < 60 * 60 * 30; i++) {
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
    if (s.level > prevLevel && prevLevel) clears++;
    prevLevel = s.mode === 'play' ? s.level : 0;
    maxLevel = Math.max(maxLevel, s.level);
    if (i % 2 === 0) bot(G);
  }
  check(
    true,
    `soak: no runtime errors in 30 simulated minutes (${games} games, best level ${maxLevel}, ${clears} mazes cleared)`
  );
  check(games >= 2, 'soak: games end and new ones start');
  check(maxLevel >= 2, 'soak: the bot clears at least one maze');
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

// 3. Game controller (standard layout), using a fake controller. Steering only, no fire.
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
  G.secs(4.5);
  check(
    G.s.act === 'go' && G.s.P.dir === 1,
    'controller: the glowbug sets off to the left after GET SET'
  );
  setBtn(pad, 15, true);
  G.step(6);
  setBtn(pad, 15, false);
  G.step();
  check(G.s.P.dir === 3, 'controller: d-pad right turns the glowbug around');
  pad.axes[0] = -0.9;
  G.step(6);
  pad.axes[0] = 0;
  G.step();
  check(G.s.P.dir === 1, 'controller: left stick turns it back');
  pad.axes[0] = 0.2;
  G.step(10);
  pad.axes[0] = 0;
  G.step();
  check(G.s.P.dir === 1, 'controller: small stick drift (0.2) is ignored');
  setBtn(pad, 12, true);
  G.step(3);
  setBtn(pad, 12, false);
  G.step();
  check(G.s.P.want === 0, 'controller: d-pad up queues a turn for the next opening');
  G.key('ArrowDown', true);
  G.key('ArrowDown', false);
  G.step();
  check(G.s.P.want === 2, 'input: a quick key tap between two frames still queues the turn');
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
  setBtn(pad, 14, true);
  G.step(3);
  G.pads.length = 0;
  G.fire('gamepaddisconnected');
  G.step(2);
  G.tap('KeyP'); // the game paused when its controller vanished: play on
  G.step(2);
  check(
    !G.s.input.l && !G.s.input.r && !G.s.input.u && !G.s.input.d,
    'controller: unplugging while holding a direction releases it'
  );
  G.pads.push(pad);
  setBtn(pad, 14, false);
  G.step();
  const d0 = G.s.P.dir;
  G.key(['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'][d0], true); // straight back, from any heading
  G.step(4);
  G.release();
  check(
    G.s.P.dir === (d0 + 2) % 4,
    'controller: keyboard still works while a controller is connected'
  );
});

// 4. The maze: original layout, checked for fairness.
run('maze', () => {
  const G = boot(),
    A = G.api,
    MW = 28,
    MH = 31;
  A.MAZES.forEach((M, mi) => {
    const name = 'maze ' + 'ABC'[mi];
    const walk = (c, r) => {
      if (r === 14 && (c < 0 || c >= MW)) return true;
      if (c < 0 || c >= MW || r < 0 || r >= MH) return false;
      return '. o'.includes(M[r][c]);
    };
    const seen = new Set(['13,23']),
      q = [[13, 23]];
    while (q.length) {
      const [c, r] = q.pop();
      for (const [dx, dy] of DIRS) {
        const nc = (c + dx + MW) % MW,
          nr = r + dy;
        if (walk(nc, nr) && !seen.has(nc + ',' + nr)) {
          seen.add(nc + ',' + nr);
          q.push([nc, nr]);
        }
      }
    }
    let dots = 0,
      unreached = 0,
      dead = 0,
      wide = 0,
      sym = true;
    for (let r = 0; r < MH; r++)
      for (let c = 0; c < MW; c++) {
        if (M[r][c] !== M[r][MW - 1 - c]) sym = false;
        if (!walk(c, r)) continue;
        if ('.o'.includes(M[r][c])) {
          dots++;
          if (!seen.has(c + ',' + r)) unreached++;
        }
        if (DIRS.filter(([dx, dy]) => walk((c + dx + MW) % MW, r + dy)).length < 2) dead++;
        if (c + 1 < MW && walk(c + 1, r) && walk(c, r + 1) && walk(c + 1, r + 1)) wide++;
      }
    const berries = M.join('').split('o').length - 1;
    check(
      dots >= 240 && dots <= 280 && berries === 4 && unreached === 0,
      `${name}: all ${dots} seeds and ${berries} sunberries can be reached`
    );
    check(dead === 0, `${name}: no dead ends anywhere`);
    check(wide === 0, `${name}: every corridor is one tile wide (no open 2x2 areas)`);
    check(
      sym && walk(0, 14) && walk(27, 14),
      `${name}: symmetrical, with the tunnel open at both edges`
    );
  });
  check(
    A.MAZES[0].join('').replace(/[^.o]/g, '').length === 250,
    'maze A: the first garden is unchanged (250 seeds)'
  );
});

// 5. Signature: a sunberry dazzles every spider and turns them around.
run('signature: sunberry', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.placeGhost(0, 6, 5, 3);
  A.placeGhost(1, 21, 5, 1);
  G.step();
  const before = [G.s.G[0].dir, G.s.G[1].dir],
    s0 = G.s.score;
  A.placePlayer(1, 2, 0);
  A.eatAt(1, 2);
  check(
    G.s.fright > 0 && G.s.G.every(g => g.fright),
    'sunberry: eating one dazzles every spider (including those in the burrow)'
  );
  check(
    G.s.G[0].dir === (before[0] + 2) % 4 && G.s.G[1].dir === (before[1] + 2) % 4,
    'sunberry: roaming spiders turn around at once'
  );
  check(G.s.score - s0 === 50, `sunberry: worth 50 points (+${G.s.score - s0})`);
  A.placePlayer(26, 29, 1);
  G.secs(6.2);
  check(
    G.s.fright === 0 && G.s.G.every(g => !g.fright),
    'sunberry: the dazzle wears off after 6 seconds on level 1'
  );
});

// 6. Signature: eating dazzled spiders scores 200, 400, 800, 1600 and they return to the burrow.
run('signature: eat spiders', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.power();
  const s0 = G.s.score;
  const scores = [],
    g0 = G.s.G[0],
    states = new Set();
  const stepNote = n => {
    for (let k = 0; k < n; k++) {
      states.add(g0.state);
      G.step();
    }
  };
  for (let i = 0; i < 4; i++) {
    const g = G.s.G[i];
    A.placePlayer(10, 17, 3);
    A.placeGhost(i, 12, 17, 1);
    g.fright = true;
    for (let k = 0; k < 40 && g.state === 'roam'; k++) stepNote(1);
    scores.push(G.s.score);
    stepNote(42);
  }
  const gains = scores.map((v, i) => v - (i ? scores[i - 1] : s0));
  check(
    gains.join(',') === '200,400,800,1600',
    `eat: points double with each spider (${gains.join(', ')})`
  );
  check(states.has('eaten'), 'eat: an eaten spider turns into a rolling web ball');
  A.placePlayer(1, 29, 3);
  for (let k = 0; k < 60 * 10 && !(g0.state === 'roam' && states.has('enter')); k++) {
    states.add(g0.state);
    G.step();
  }
  check(
    states.has('eaten') &&
      states.has('enter') &&
      states.has('leave') &&
      g0.state === 'roam' &&
      !g0.fright,
    `eat: it rolls home into the burrow, recovers and comes back out (${[...states].join(' > ')} > ${g0.state})`
  );
});

// 7. Signature: each spider aims somewhere different.
run('signature: targeting', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.set('phaseI', 1); // chase phase
  A.placePlayer(6, 23, 3);
  A.placeGhost(0, 1, 5, 3);
  A.placeGhost(1, 21, 5, 1);
  A.placeGhost(2, 26, 29, 1);
  A.placeGhost(3, 26, 1, 1);
  const t = i => A.target(G.s.G[i]).join(',');
  check(t(0) === '6,23', `targeting: Snapper heads straight for the glowbug's tile (${t(0)})`);
  check(t(1) === '10,23', `targeting: Lurk aims 4 tiles ahead of the glowbug (${t(1)})`);
  check(t(2) === '15,41', `targeting: Tangle aims past the glowbug, mirroring Snapper (${t(2)})`);
  check(t(3) === '6,23', `targeting: Mope chases while far away (${t(3)})`);
  A.placeGhost(3, 9, 23, 1);
  check(t(3) === '0,31', `targeting: Mope wanders off to its corner when close (${t(3)})`);
  A.set('phaseI', 0);
  const corners = [0, 1, 2, 3].map(i => {
    A.placeGhost(i, 26, 29, 1);
    return t(i);
  });
  check(
    new Set(corners).size === 4,
    `targeting: in scatter each spider heads for its own corner (${corners.join(' | ')})`
  );
});

// 8. Signature: scatter and chase alternate, and spiders turn around at each switch.
run('signature: scatter/chase', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.placePlayer(1, 29, 3);
  for (let i = 0; i < 60 * 6.5; i++) {
    A.placePlayer(1, 29, 3);
    G.step();
  }
  const d0 = G.s.G[0].dir;
  check(G.s.phaseI === 0, 'phases: the level starts in scatter');
  for (let i = 0; i < 60 * 0.6; i++) {
    A.placePlayer(1, 29, 3);
    G.step();
  }
  check(G.s.phaseI === 1, 'phases: chase begins after 7 seconds');
  check(G.s.G[0].dir !== d0, 'phases: spiders reverse when the phase changes');
});

// 9. Clearing the maze advances the level; an interlude plays after level 2.
run('signature: level clear', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  parkSpiders(G);
  A.clearDotsExcept(1);
  A.placePlayer(3, 1, 1);
  for (let i = 0; i < 60 * 4 && G.s.level === 1; i++) G.step();
  check(
    G.s.level === 2 && G.s.dotsLeft === 250 && G.s.act === 'ready',
    'clear: eating the last seed starts level 2 with a full maze'
  );
  A.skipReady();
  G.step();
  parkSpiders(G);
  A.clearDotsExcept(1);
  A.placePlayer(3, 1, 1);
  const acts = new Set();
  for (let i = 0; i < 60 * 14 && G.s.level === 2; i++) {
    acts.add(G.s.act);
    G.step();
  }
  check(
    acts.has('inter') && G.s.level === 3,
    'clear: an interlude plays between level 2 and level 3'
  );
});

// 10. The tunnel wraps around and slows spiders.
run('signature: tunnel', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  for (const i of [1, 2, 3]) A.placeGhost(i, 12 + i, 14, 0, 'house');
  A.placePlayer(2, 14, 1);
  A.placeGhost(0, 1, 29, 3);
  G.secs(0.6);
  check(
    G.s.P.x > 200,
    `tunnel: leaving on the left brings the glowbug in on the right (x=${G.s.P.x.toFixed(0)})`
  );
  A.placeGhost(0, 3, 14, 1);
  A.placePlayer(26, 29, 1);
  const tun = A.ghostSpeed(G.s.G[0]);
  A.placeGhost(0, 3, 5, 1);
  const norm = A.ghostSpeed(G.s.G[0]);
  check(
    tun < norm * 0.6,
    `tunnel: spiders slow down in the tunnel (${tun.toFixed(0)} vs ${norm.toFixed(0)} px/s)`
  );
});

// 11. Treats appear after 70 seeds and pay by level.
run('signature: treats', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  parkSpiders(G);
  A.set('dotsEaten', 69);
  A.placePlayer(1, 5, 2);
  G.secs(0.2);
  check(
    G.s.treat && G.s.treat.k === 0,
    'treat: an acorn appears below the burrow after the 70th seed'
  );
  const s0 = G.s.score;
  A.placePlayer(10, 17, 3);
  for (let i = 0; i < 60 * 3 && G.s.treat; i++) G.step();
  check(
    G.s.score - s0 === 100 && G.s.stats.treats === 1,
    `treat: eating it scores 100 on level 1 (+${G.s.score - s0})`
  );
});

// 12. A spider catching the glowbug costs a life; the bug cannot walk through hedges or the gate.
run('signature: caught', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.placePlayer(10, 5, 3);
  A.placeGhost(0, 13, 5, 1);
  const l0 = G.s.lives;
  for (let i = 0; i < 60 && G.s.act === 'go'; i++) G.step();
  check(G.s.act === 'dead', 'caught: touching a spider loses the glowbug');
  G.secs(2.6);
  check(
    G.s.lives === l0 - 1 && G.s.act === 'ready' && G.s.P.state === 'alive',
    'caught: a spare glowbug starts again'
  );
  A.skipReady();
  parkSpiders(G);
  A.placePlayer(1, 1, 0);
  G.secs(0.5);
  check(G.s.P.y === A.cyOf(1) && !G.s.P.moving, 'walls: the glowbug stops at a hedge');
  A.placePlayer(13, 11, 2);
  G.secs(0.5);
  check(A.ty(G.s.P.y) <= 11, 'walls: the burrow gate keeps the glowbug out');
});

// 13. Spiders leave the burrow by seed count; Snapper speeds up when few seeds are left; one extra life.
run('rules', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.placePlayer(1, 29, 3);
  G.secs(0.5);
  check(
    G.s.G[1].state !== 'house' && G.s.G[2].state === 'house',
    'burrow: Lurk leaves at once, Tangle waits'
  );
  for (let c = 1; c <= 12; c++) A.eatAt(c, 1);
  for (let c = 1; c <= 13; c++) A.eatAt(c, 5);
  for (let c = 1; c <= 4; c++) A.eatAt(c, 8);
  check(G.s.G[2].state === 'house', 'burrow: Tangle still waits after 29 seeds');
  A.eatAt(5, 8);
  G.step();
  check(G.s.G[2].state === 'leave', 'burrow: Tangle comes out after its 30th seed on level 1');
  const sn = G.s.G[0],
    lk = G.s.G[1];
  A.placeGhost(0, 3, 5, 3);
  A.placeGhost(1, 21, 5, 1);
  const n0 = A.ghostSpeed(sn);
  A.clearDotsExcept(20);
  const n1 = A.ghostSpeed(sn);
  A.clearDotsExcept(10);
  const n2 = A.ghostSpeed(sn);
  check(
    n1 > n0 && n2 > n1 && A.ghostSpeed(lk) === n0,
    `hungry: Snapper speeds up at 20 and 10 seeds left (${n0.toFixed(1)} > ${n1.toFixed(1)} > ${n2.toFixed(1)})`
  );
  const g2 = boot();
  startGame(g2);
  const l0 = g2.s.lives;
  g2.api.set('score', 9990);
  g2.api.addScore(20);
  g2.api.addScore(20000);
  check(
    g2.s.lives === l0 + 1 && g2.s.bonusGiven,
    'extra bug: one bonus life at 10000 points, and only one'
  );
});

// Shared vault-core checks (same in every game): sound setting, controllers, preview mode, vault link.
// Three gardens, three levels each.
run('gardens', () => {
  const G = boot(),
    A = G.api;
  const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13].map(A.mazeFor).join('');
  check(
    order === '000111222001',
    `gardens: levels 1-3, 4-6 and 7-9 each use their own maze, then round again (${order})`
  );
  G.tap();
  G.secs(0.5);
  A.nextLevel();
  A.nextLevel();
  A.nextLevel();
  check(
    G.s.level === 4 &&
      A.mazeI === 1 &&
      A.maze === A.MAZES[1] &&
      G.s.dotsLeft === A.MAZES[1].join('').replace(/[^.o]/g, '').length,
    `gardens: level 4 plays in the second garden with its ${G.s.dotsLeft} seeds`
  );
  check(
    A.open(13, 11) && A.open(14, 23) && A.open(13, 17),
    'gardens: the spiders, the glowbug and the treat have their usual spots'
  );
});

// Cornering: a turn asked for just before (or just after) a junction is taken at once, cutting the corner.
run('cornering', () => {
  const G = boot(),
    A = G.api,
    P = () => G.s.P;
  G.tap();
  G.secs(0.5);
  A.skipReady();
  for (const g of G.s.G) Object.assign(g, { x: A.cxOf(26), y: A.cyOf(29), state: 'house' });
  const cx = A.cxOf(6),
    cy = A.cyOf(5);
  A.placePlayer(6, 5, 1);
  P().x = cx + 3;
  G.key('ArrowUp', true);
  G.step();
  check(
    P().dir === 0 && P().x < cx + 3 && P().y < cy,
    `cornering: pressed 3 px before the junction, the glowbug turns at once and cuts across (x ${(P().x - cx).toFixed(2)} from the centre)`
  );
  G.step(6);
  G.key('ArrowUp', false);
  check(
    P().x === cx && P().y < cy - 5,
    'cornering: it is back on the centre line a few frames later'
  );
  A.placePlayer(6, 5, 1);
  P().x = cx - 2;
  G.key('ArrowUp', true);
  G.step();
  G.key('ArrowUp', false);
  check(P().dir === 0, 'cornering: a turn pressed just after the junction still works');
  A.placePlayer(3, 5, 1);
  P().x = A.cxOf(3) + 2;
  G.key('ArrowUp', true);
  G.step();
  G.key('ArrowUp', false);
  check(P().dir === 1, 'cornering: no turning into a hedge');
});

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
