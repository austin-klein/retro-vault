// Tests for Lavaleap. Run from the game's folder:   node tests/sim.js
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

// The bot looks ahead before every hop: it predicts the mine traffic, the platforms (including sinking
// crusts), the scorpion and the newt's own drift, and only hops where it will still be safe half a second
// after landing. It heads up the screen, and on the last lava row waits to drift in front of a free cave.
const ARROWS = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
const DXS = [0, -1, 0, 1],
  DYS = [-1, 0, 1, 0];
function bot(G) {
  const s = G.s,
    A = G.api,
    P = s.P,
    C = A.consts,
    W = C.W,
    HOP = C.HOP;
  if (s.mode !== 'play' || s.act !== 'go' || P.hop > 0 || P.state !== 'alive' || s.tapWant >= 0)
    return;
  const lava = r => r >= 1 && r <= 5,
    mine = r => r >= 7 && r <= 11;
  const safe = (r, x, t0, t1) => {
    for (let t = t0; t <= t1 + 1e-9; t += 1 / 30) {
      if (mine(r) && A.hitAt(r, x, t, 3)) return false;
      if (r === C.LEDGE && A.scorpHit(x, t, 6)) return false;
      if (lava(r)) {
        const xx = x + s.lanes[r].v * (t - t0);
        if (xx < 14 || xx > W - 14 || !A.platAt(r, xx, t, 2)) return false;
      }
    }
    return true;
  };
  const free = i => !s.caves[i] && !(s.eel.cave === i && s.eel.state !== 'none');
  const caveAt = x => C.CAVEX.findIndex(cx => Math.abs(x - cx) <= 6);
  // Row 1 drifts one way: only go up to it if a free cave lies ahead in that direction.
  const caveAhead = x => {
    const v = s.lanes[1].v;
    return C.CAVEX.some(
      (cx, i) => free(i) && (v < 0 ? cx <= x + 6 && cx >= 14 : cx >= x - 6 && cx <= W - 14)
    );
  };
  const r = P.row,
    x = P.x,
    opts = [];
  opts.push({ d: -1, val: 1, ok: safe(r, x, 0, 0.45) });
  for (let d = 0; d < 4; d++) {
    const nr = r + DYS[d];
    if (nr > C.START) continue;
    let ok, val;
    if (nr === 0) {
      const i = caveAt(x);
      ok = i >= 0 && free(i) && (!mine(r) || safe(r, x, 0, HOP / 2));
      val = 10;
    } else if (DYS[d] === 0) {
      const nx = Math.min(W - 8, Math.max(8, x + DXS[d] * 16));
      ok = lava(r)
        ? safe(r, nx + s.lanes[r].v * HOP, HOP, HOP + 0.45)
        : safe(r, x, 0, HOP / 2) && safe(r, nx, HOP / 2, HOP + 0.45);
      val = 0.5;
      if (r === 1 && !caveAhead(x)) val = 1.5;
    } else {
      ok =
        (!mine(r) || safe(r, x, 0, HOP / 2)) &&
        (lava(nr) ? safe(nr, x, HOP, HOP + 0.6) : safe(nr, x, HOP / 2, HOP + 0.45));
      val = d === 0 ? (nr === 1 && !caveAhead(x) ? 0.3 : 3) : r === 1 && !caveAhead(x) ? 2 : 0.2;
    }
    opts.push({ d, val, ok });
  }
  const good = opts.filter(o => o.ok).sort((a, b) => b.val - a.val);
  const pick = good.length ? good[0].d : r > 1 ? 0 : -1;
  if (pick >= 0) {
    G.key(ARROWS[pick], true);
    G.key(ARROWS[pick], false);
  }
}
const startGame = G => {
  G.tap();
  G.api.skipReady();
  G.step();
};
const hopKey = (G, d, wait = 10) => {
  G.key(ARROWS[d], true);
  G.key(ARROWS[d], false);
  G.step(wait);
};
const clearMine = G => {
  for (let r = 7; r <= 11; r++) G.api.keepOnly(r, []);
};
// Put the newt on a slab in front of cave i (row 1) so that one hop up lands in it.
const besideCave = (G, i, x) => {
  const A = G.api;
  A.keepOnly(1, [0]);
  x = x ?? A.consts.CAVEX[i];
  A.placeObj(1, 0, x - 28);
  A.placePlayer(x, 1);
};

// 1. Soak: the bot plays for 30 simulated minutes, starting new games as needed.
run('soak', () => {
  const G = boot();
  let games = 0,
    maxLevel = 0,
    last = '',
    clears = 0,
    prevLevel = 0,
    caves = 0;
  for (let i = 0; i < 60 * 60 * 30; i++) {
    G.step();
    const s = G.s;
    if (s.mode !== last) {
      if (s.mode === 'play') {
        games++;
        caves += s.stats.caves;
      }
      last = s.mode;
    }
    if (s.mode !== 'play') {
      G.key('Space', i % 20 < 2);
      continue;
    }
    if (s.level > prevLevel && prevLevel) clears++;
    prevLevel = s.level;
    maxLevel = Math.max(maxLevel, s.level);
    if (i % 2 === 0) bot(G);
  }
  check(
    true,
    `soak: no runtime errors in 30 simulated minutes (${games} games, best level ${maxLevel}, ${clears} volcanoes crossed)`
  );
  check(games >= 2, 'soak: games end and new ones start');
  check(maxLevel >= 2, 'soak: the bot fills all five caves at least once');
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
  G.api.die('lava');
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

// 3. Game controller (standard layout), using a fake controller. Hopping only, no fire.
run('controller', () => {
  const G = boot(),
    A = G.api;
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
  G.secs(4);
  clearMine(G);
  check(G.s.act === 'go', 'controller: play begins after GET SET');
  setBtn(pad, 12, true);
  G.step(3);
  setBtn(pad, 12, false);
  G.step(10);
  check(G.s.P.row === 11, `controller: d-pad up hops one row forward (row ${G.s.P.row})`);
  pad.axes[0] = -0.9;
  G.step(3);
  pad.axes[0] = 0;
  G.step(10);
  check(G.s.P.x === 96, `controller: left stick hops 16 px left (x ${G.s.P.x})`);
  const h0 = G.s.stats.hops;
  pad.axes[0] = 0.2;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(G.s.stats.hops === h0, 'controller: small stick drift (0.2) is ignored');
  setBtn(pad, 15, true);
  G.secs(1);
  setBtn(pad, 15, false);
  G.step(10);
  check(
    G.s.stats.hops - h0 >= 3,
    `controller: holding the d-pad keeps hopping (${G.s.stats.hops - h0} hops in 1 s)`
  );
  const x0 = G.s.P.x;
  G.key('ArrowLeft', true);
  G.key('ArrowLeft', false);
  G.step(10);
  check(G.s.P.x === x0 - 16, 'input: a quick key tap between two frames still makes a hop');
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
  G.step(30);
  const x1 = G.s.P.x;
  hopKey(G, 3);
  check(
    G.s.P.x === Math.min(208, x1 + 16),
    'controller: keyboard still works while a controller is connected'
  );
});

// 4. Lanes: fair spacing on every level, speeds capped.
run('lanes', () => {
  const G = boot(),
    A = G.api;
  let minMine = 1e9,
    maxLava = 0,
    solidOk = true,
    overlap = false,
    maxV = 0;
  for (let n = 1; n <= 15; n++) {
    A.buildLanes(n);
    for (const ln of G.s.lanes) {
      if (!ln) continue;
      maxV = Math.max(maxV, Math.abs(ln.v));
      const ps = ln.objs.map(o => o.p).sort((a, b) => a - b);
      for (let i = 0; i < ps.length; i++) {
        const gap = (i + 1 < ps.length ? ps[i + 1] : ps[0] + ln.L) - ps[i] - ln.objs[0].w;
        if (gap < 0) overlap = true;
        if (ln.row >= 7) minMine = Math.min(minMine, gap);
        else maxLava = Math.max(maxLava, gap);
      }
      if (ln.row <= 5 && ln.objs.filter(o => !o.sink).length < 2) solidOk = false;
    }
  }
  check(
    !overlap && minMine >= 32,
    `lanes: mine vehicles never overlap and always leave a gap a newt fits through (smallest ${minMine | 0} px)`
  );
  check(
    maxLava <= 72,
    `lanes: no gap between lava platforms is wider than 72 px (widest ${maxLava | 0})`
  );
  check(solidOk, 'lanes: every lava row keeps at least two platforms that never sink');
  check(
    Math.abs(maxV - 78 * 1.75) < 1e-6,
    `lanes: speeds rise each level and stop at +75% (fastest ${maxV.toFixed(1)} px/s)`
  );
});

// 5. Signature: riding a slab carries the newt along.
run('signature: riding', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.keepOnly(2, [0]);
  A.placeObj(2, 0, 40);
  A.placePlayer(80, 2);
  const v = G.s.lanes[2].v;
  G.secs(1);
  check(
    G.s.P.state === 'alive' && Math.abs(G.s.P.x - (80 + v)) < 1.5,
    `riding: a slab carries the newt ${(G.s.P.x - 80).toFixed(1)} px in 1 s (slab speed ${v})`
  );
  const x0 = G.s.P.x;
  hopKey(G, 3, 30);
  check(
    G.s.P.state === 'alive' && Math.abs(G.s.P.x - (x0 + 16 + v * 30 * 0.0167)) < 1.5,
    `riding: a sideways hop on a slab keeps the slab's drift (moved ${(G.s.P.x - x0).toFixed(1)} px in 0.5 s)`
  );
});

// 6. Signature: lava, the screen edge and sinking crusts.
run('signature: lava', () => {
  let G = boot();
  startGame(G);
  let A = G.api;
  A.keepOnly(3, []);
  A.placePlayer(112, 3);
  G.step(2);
  check(
    G.s.P.state === 'dead' && G.s.P.cause === 'lava',
    'lava: standing in lava with no platform under the newt is fatal'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.keepOnly(2, [0]);
  A.placeObj(2, 0, 150);
  A.placePlayer(200, 2);
  G.secs(1);
  check(
    G.s.P.state === 'dead' && G.s.P.cause === 'edge',
    'lava: riding a slab off the edge of the screen is fatal'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.keepOnly(5, [0]);
  A.placeObj(5, 0, 120);
  A.setSink(5, 0, 2.5);
  A.placePlayer(144, 5);
  G.secs(0.8);
  const alive = G.s.P.state === 'alive';
  G.secs(0.8);
  check(
    alive && G.s.P.state === 'dead' && G.s.P.cause === 'lava',
    'lava: a sinking crust group holds while it cracks, then drops the newt into the lava'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.keepOnly(5, [0]);
  A.placeObj(5, 0, 120);
  A.setSink(5, 0, null);
  A.placePlayer(144, 5);
  G.secs(3);
  check(G.s.P.state === 'alive', "lava: a crust group that doesn't sink stays safe");
  const ln = G.s.lanes,
    sinkers = [3, 5].map(r => ln[r].objs.filter(o => o.sink).length);
  G = boot();
  startGame(G);
  const l1 = [3, 5].map(r => G.s.lanes[r].objs.filter(o => o.sink).length);
  check(
    l1[0] === 1 && l1[1] === 1,
    `lava: on level 1 one crust group in each crust row sinks (${l1.join(', ')})`
  );
});

// 7. Signature: mine traffic.
run('signature: traffic', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.keepOnly(10, [0]);
  A.placeObj(10, 0, 60);
  A.placePlayer(112, 10);
  G.secs(0.5);
  const alive = G.s.P.state === 'alive';
  G.secs(1.5);
  check(
    alive && G.s.P.state === 'dead' && G.s.P.cause === 'hit',
    'traffic: an ore cart running into the newt is fatal'
  );
  const G2 = boot();
  startGame(G2);
  clearMine(G2);
  hopKey(G2, 0);
  hopKey(G2, 0);
  G2.secs(2);
  check(
    G2.s.P.state === 'alive' && G2.s.P.row === 10,
    'traffic: an empty mine row is safe to stand in'
  );
  const G3 = boot();
  startGame(G3);
  for (const r of [7, 9, 10, 11]) G3.api.keepOnly(r, []);
  G3.api.keepOnly(8, [0]);
  G3.api.placeObj(8, 0, 100);
  G3.api.placePlayer(112, 9);
  hopKey(G3, 0, 6);
  check(
    G3.s.P.state === 'dead' && G3.s.P.cause === 'hit' && G3.s.P.y > G3.api.rowY(8) + 1,
    'traffic: the newt can be hit in mid-hop'
  );
});

// 8. Signature: caves.
run('signature: caves', () => {
  let G = boot();
  startGame(G);
  let A = G.api;
  besideCave(G, 2);
  G.step();
  const s0 = G.s.score,
    t0 = G.s.timeLeft;
  hopKey(G, 0);
  const gain = G.s.score - s0,
    bonus = gain - 60;
  check(
    G.s.caves[2] === 1 && G.s.P.row === 12 && G.s.P.state === 'alive',
    'caves: hopping into a free cave fills it and a new newt starts at the bottom'
  );
  check(
    bonus % 10 === 0 && Math.abs(bonus - Math.floor(t0 * 2) * 10) <= 10,
    `caves: worth 10 for the hop + 50 + 10 per half second left (+${gain})`
  );
  check(Math.abs(G.s.timeLeft - G.s.timeMax) < 0.2, 'caves: the new newt gets a full timer');
  G = boot();
  startGame(G);
  A = G.api;
  besideCave(G, 0, 44);
  hopKey(G, 0);
  check(
    G.s.P.state === 'dead' && G.s.P.cause === 'wall',
    'caves: hopping into the wall between caves is fatal'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.setCaves([0, 0, 1, 0, 0]);
  besideCave(G, 2);
  hopKey(G, 0);
  check(
    G.s.P.state === 'dead' && G.s.P.cause === 'taken',
    'caves: hopping into a cave that is already full is fatal'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.setCaves([1, 1, 0, 1, 1]);
  besideCave(G, 2);
  const s1 = G.s.score;
  hopKey(G, 0);
  check(
    G.s.act === 'clear' && G.s.score - s1 >= 1060,
    `caves: filling the fifth cave gives the 1000 bonus (+${G.s.score - s1})`
  );
  G.secs(3.2);
  check(
    G.s.level === 2 && G.s.caves.every(c => !c),
    'caves: then the next level starts with all caves empty'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.spawnCrystal(1);
  besideCave(G, 1);
  G.step();
  const s2 = G.s.score,
    t2 = G.s.timeLeft;
  hopKey(G, 0);
  check(
    G.s.score - s2 === 60 + Math.floor(t2 * 2) * 10 + 200 ||
      G.s.score - s2 === 50 + Math.floor(t2 * 2) * 10 + 200 + 10,
    `caves: an ember crystal in the cave adds 200 (+${G.s.score - s2})`
  );
  check(G.s.stats.crystals === 1 && G.s.crystal.cave === -1, 'caves: the crystal is collected');
});

// 9. Signature: lava eels guard caves from level 2.
run('signature: eels', () => {
  let G = boot();
  startGame(G);
  let A = G.api;
  G.secs(20);
  check(G.s.eel.state === 'none' || G.s.P.state !== 'alive', 'eels: none on level 1');
  G = boot();
  startGame(G);
  A = G.api;
  A.nextLevel();
  A.skipReady();
  G.step();
  A.spawnEel(3, 'out');
  besideCave(G, 3);
  hopKey(G, 0);
  check(
    G.s.P.state === 'dead' && G.s.P.cause === 'eel',
    'eels: hopping into a cave while its eel is out is fatal'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.nextLevel();
  A.skipReady();
  G.step();
  A.spawnEel(1, 'peek');
  besideCave(G, 1);
  hopKey(G, 0);
  check(
    G.s.caves[1] === 1,
    'eels: while the eel only peeks (eyes in the dark), the cave is still safe'
  );
  G = boot();
  startGame(G);
  A = G.api;
  A.nextLevel();
  A.skipReady();
  G.step();
  let sawPeek = false,
    sawOut = false;
  for (let i = 0; i < 60 * 15; i++) {
    A.set('timeLeft', 30);
    G.step();
    if (G.s.eel.state === 'peek') sawPeek = true;
    if (G.s.eel.state === 'out') sawOut = true;
  }
  check(sawPeek && sawOut, 'eels: on level 2 an eel peeks out of a cave, then comes out');
});

// 10. Signature: the lost pup.
run('signature: pup', () => {
  const G = boot();
  startGame(G);
  const A = G.api;
  A.keepOnly(4, [0]);
  A.placeObj(4, 0, 60);
  A.spawnPup(0);
  G.step();
  A.placePlayer(G.s.pupX, 4);
  G.step(2);
  check(
    G.s.P.pup === true && G.s.pup === null,
    'pup: touching the lost pup on its slab picks it up'
  );
  besideCave(G, 4);
  G.step();
  const s0 = G.s.score,
    t0 = G.s.timeLeft;
  hopKey(G, 0);
  check(
    G.s.stats.pups === 1 && G.s.score - s0 === 60 + Math.floor(t0 * 2) * 10 + 200,
    `pup: bringing it home adds 200 (+${G.s.score - s0})`
  );
  const G2 = boot();
  startGame(G2);
  const B = G2.api;
  B.keepOnly(4, [0]);
  B.placeObj(4, 0, 60);
  B.spawnPup(0);
  G2.step();
  B.placePlayer(G2.s.pupX, 4);
  G2.step(2);
  B.keepOnly(4, []);
  G2.step(2);
  check(G2.s.P.state === 'dead' && G2.s.P.pup === false, 'pup: losing the newt loses the pup too');
  const G3 = boot();
  startGame(G3);
  let seen = false;
  for (let i = 0; i < 60 * 30 && !seen; i++) {
    G3.api.set('timeLeft', 30);
    G3.step();
    if (G3.s.pup) seen = true;
  }
  check(seen, 'pup: a lost pup turns up on the short slabs within 30 seconds');
});

// 11. Signature: the scorpion on the middle ledge (level 2 and up).
run('signature: scorpion', () => {
  let G = boot();
  startGame(G);
  let A = G.api;
  let any = false;
  for (let i = 0; i < 60 * 20; i++) {
    A.set('timeLeft', 30);
    G.step();
    if (G.s.scorp.on) any = true;
  }
  check(!any, 'scorpion: none on level 1');
  G = boot();
  startGame(G);
  A = G.api;
  A.nextLevel();
  A.skipReady();
  G.step();
  A.placePlayer(112, 6);
  A.spawnScorp(60, 1);
  G.secs(0.3);
  const alive = G.s.P.state === 'alive';
  for (let i = 0; i < 60 * 4 && G.s.P.state === 'alive'; i++) G.step();
  check(
    alive && G.s.P.state === 'dead' && G.s.P.cause === 'sting',
    'scorpion: it crawls along the ledge and stings a newt in its way'
  );
});

// 12. Timer, lives and scoring rules.
run('rules', () => {
  let G = boot();
  startGame(G);
  let A = G.api;
  const l0 = G.s.lives;
  A.set('timeLeft', 0.5);
  G.secs(1);
  check(
    G.s.P.state === 'dead' && G.s.P.cause === 'time',
    'timer: running out of time costs the newt'
  );
  G.secs(1.8);
  check(
    G.s.lives === l0 - 1 &&
      G.s.P.row === 12 &&
      G.s.P.state === 'alive' &&
      Math.abs(G.s.timeLeft - G.s.timeMax) < 0.1,
    'timer: a spare newt starts at the bottom with a full timer'
  );
  G = boot();
  startGame(G);
  A = G.api;
  clearMine(G);
  const s0 = G.s.score;
  hopKey(G, 0);
  const a = G.s.score - s0;
  hopKey(G, 2);
  hopKey(G, 0);
  const b = G.s.score - s0;
  hopKey(G, 0);
  const c = G.s.score - s0;
  check(
    a === 10 && b === 10 && c === 20,
    `scoring: 10 points per hop onto a row not reached before (${a}, ${b}, ${c})`
  );
  A.placePlayer(112, 12);
  const h = G.s.stats.hops;
  hopKey(G, 2);
  check(
    G.s.P.row === 12 && G.s.stats.hops === h,
    "moves: the newt can't hop down off the start ledge"
  );
  A.placePlayer(10, 12);
  hopKey(G, 1);
  check(G.s.P.x === 8 && G.s.P.state === 'alive', 'moves: sideways hops stop at the screen edge');
  G = boot();
  startGame(G);
  A = G.api;
  A.set('score', 9990);
  const l1 = G.s.lives;
  A.addScore(10);
  A.addScore(20000);
  check(
    G.s.lives === l1 + 1 && G.s.bonusGiven,
    'extra newt: one bonus life at 10000 points, and only one'
  );
  G = boot();
  startGame(G);
  A = G.api;
  clearMine(G);
  const l5 = (A.buildLanes(5), G.s.lanes[8].v),
    l1v = (A.buildLanes(1), G.s.lanes[8].v);
  check(
    Math.abs(l5 / l1v - 1.4) < 1e-9,
    'difficulty: lanes run 40% faster on level 5 than on level 1'
  );
});

// Shared vault-core checks (same in every game): sound setting, controllers, preview mode, vault link.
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
