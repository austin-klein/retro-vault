// Tests for Starswarm. Run from the game's folder:   node tests/sim.js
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

// 1. Soak test: a bot plays many games for 30 simulated minutes. The simple bot reaches a bonus stage in only
//    about 1 game in 10, so if none of its games got there in 30 minutes it keeps playing (up to 90) rather than
//    fail on bad luck: about 1 soak in 16 needs the extra time.
run('soak', () => {
  const G = boot();
  let games = 0,
    maxStage = 0,
    last = '',
    bonusStages = 0,
    prevStage = 0,
    i = 0;
  {
    for (; i < 60 * 60 * 30 || (bonusStages === 0 && i < 60 * 60 * 90); i++) {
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
      if (s.stage !== prevStage) {
        if (s.stage % 4 === 0) bonusStages++;
        prevStage = s.stage;
      }
      maxStage = Math.max(maxStage, s.stage);
      const t = s.E.find(e => !e.dead && e.state !== 'wait');
      G.key('ArrowLeft', !!t && t.x < s.P.x - 2);
      G.key('ArrowRight', !!t && t.x > s.P.x + 2);
      G.key('Space', i % 10 < 5);
    }
    check(
      true,
      `soak: no runtime errors (${games} games in ${Math.round(i / 3600)} simulated minutes, best stage ${maxStage}, ${bonusStages} bonus stages)`
    );
    check(games > 3, 'soak: game over -> results -> title -> new game cycle repeats');
    check(maxStage >= 4, 'soak: bot reaches at least one bonus stage');
  }
});

// 2. Entry timing: the formation finishes flying in quickly.
run('entry', () => {
  const G = boot();
  G.key('Space', true);
  G.step(2);
  G.key('Space', false);
  let t = null;
  for (let i = 0; i < 60 * 30 && t === null; i++) {
    G.step();
    if (G.s.E.every(e => !e.entering)) t = G.s.stageT;
  }
  check(t !== null && t < 18, `entry: all 40 enemies in formation after ${t && t.toFixed(1)}s`);
});

// 2b. Wave layouts vary by stage. Each normal stage's plan fills all 40 slots once, flies in on time and
//     keeps its paths clear of the player's row; bonus stages take turns between two layouts.
run('layouts', () => {
  const SLOT_TYPE = r => (r === 0 ? 'boss' : r <= 2 ? 'crab' : 'jelly');
  const G = boot();
  G.key('Space', true);
  G.step(2);
  G.key('Space', false);
  G.step();
  // the plan tables themselves: every plan covers each slot exactly once with the right enemy type
  const bad = G.api.PLANS.filter(p => {
    const seen = new Set();
    let ok = true;
    for (const w of p.w)
      for (const [, slots] of w)
        for (const sl of slots.split(' ')) {
          const t = { j: 'jelly', c: 'crab', b: 'boss' }[sl[0]],
            col = +sl[1],
            row = +sl[2],
            k = col + ',' + row;
          if (
            seen.has(k) ||
            t !== SLOT_TYPE(row) ||
            (row === 0 && (col < 3 || col > 6)) ||
            (row <= 2 && row > 0 && (col < 1 || col > 8))
          )
            ok = false;
          seen.add(k);
        }
    return !ok || seen.size !== 40;
  }).map(p => p.name);
  check(
    bad.length === 0,
    `layouts: all ${G.api.PLANS.length} wave plans fill the 40 formation slots exactly once${bad.length ? ' (broken: ' + bad.join(', ') + ')' : ''}`
  );
  const names = [],
    slow = [],
    strays = [],
    wrong = [];
  let worst = 0;
  for (const n of [1, 2, 3, 5, 6, 7, 9, 10, 11, 13]) {
    G.api.goStage(n);
    names.push(G.s.layout);
    const E = G.s.E,
      keys = new Set(E.map(e => e.col + ',' + e.row));
    if (E.length !== 40 || keys.size !== 40 || E.some(e => e.type !== SLOT_TYPE(e.row)))
      wrong.push(n);
    let t = null,
      maxY = -99,
      minX = 999,
      maxX = -999;
    for (let i = 0; i < 60 * 30 && t === null; i++) {
      G.s.P.inv = 99;
      G.step();
      for (const e of G.s.E)
        if (e.state === 'path') {
          maxY = Math.max(maxY, e.y);
          minX = Math.min(minX, e.x);
          maxX = Math.max(maxX, e.x);
        }
      if (G.s.E.every(e => !e.entering || e.dead)) t = G.s.stageT;
    }
    if (t === null || t > 20) slow.push(`${n}: ${t === null ? 'never' : t.toFixed(1) + 's'}`);
    worst = Math.max(worst, t || 99);
    if (maxY > 238 || minX < -14 || maxX > 238)
      strays.push(
        `${n} (${G.s.layout}): y up to ${maxY.toFixed(0)}, x ${minX.toFixed(0)}..${maxX.toFixed(0)}`
      );
  }
  check(
    wrong.length === 0,
    `layouts: stages 1-13 each bring 40 enemies, one per slot, of the right type${wrong.length ? ' (wrong: ' + wrong.join(', ') + ')' : ''}`
  );
  check(
    slow.length === 0,
    `layouts: every layout is in formation within 20 s (slowest ${worst.toFixed(1)} s)${slow.length ? ': ' + slow.join(', ') : ''}`
  );
  check(
    strays.length === 0,
    `layouts: entry paths stay on screen and above the player's row${strays.length ? ': ' + strays.join('; ') : ''}`
  );
  check(names[0] === 'CLASSIC', 'layouts: stage 1 keeps the classic opening');
  check(
    new Set(names).size === names.length && names.every((x, i) => i === 0 || x !== names[i - 1]),
    `layouts: the first 10 normal stages all use different layouts (${names.join(', ')})`
  );
  // bonus stages: stage 4 and stage 8 use different layouts; both fly through and leave the screen
  const bonus = [];
  for (const n of [4, 8]) {
    G.api.goStage(n);
    const layout = G.s.layout;
    let maxY = -99,
      left = null;
    for (let i = 0; i < 60 * 40 && left === null; i++) {
      G.s.P.inv = 99;
      G.step();
      for (const e of G.s.E) if (e.state === 'path') maxY = Math.max(maxY, e.y);
      if (G.s.E.every(e => e.dead)) left = G.s.stageT;
    }
    bonus.push({ n, layout, left, maxY });
  }
  check(
    bonus[0].layout !== bonus[1].layout && bonus.every(b => b.left !== null && b.maxY <= 238),
    `layouts: bonus stages take turns (${bonus.map(b => `stage ${b.n} ${b.layout}: all 40 gone after ${b.left && b.left.toFixed(1)} s, lowest y ${b.maxY.toFixed(0)}`).join('; ')})`
  );
});

// 2c. Overdrive after stage 24: a few raiders and slightly faster bullets, capped at stage 36.
run('overdrive', () => {
  const G = boot(),
    A = G.api;
  G.key('Space', true);
  G.step(2);
  G.key('Space', false);
  G.step();
  const r = [24, 25, 28, 31, 34, 36, 60].map(n => A.raidersFor(n)),
    b = [24, 25, 36, 60].map(n => A.bulletSpeed(n));
  check(
    r.join() === '0,2,4,6,8,8,8' && b.join() === '221,224,257,257',
    `overdrive: raiders by stage 24/25/28/31/34/36/60 = ${r.join(', ')}; bullet speed at 24/25/36/60 = ${b.join(', ')} (nothing rises after 36)`
  );
  // play a stage with the ship made invincible; watch the raiders and the bullets
  const watch = (n, secs, killCrewAt) => {
    A.goStage(n);
    const st = {
      n,
      total: G.s.E.length,
      raiders: G.s.E.filter(e => e.raider),
      bad: 0,
      extraShots: 0,
      crewAttacked: false,
      speeds: new Set(),
      shots: 0,
      advanced: false
    };
    const seenB = new Set();
    for (let i = 0; i < 60 * secs; i++) {
      G.s.P.inv = 99;
      G.step();
      for (const e of st.raiders) {
        if (['toSlot', 'form', 'return'].includes(e.state)) st.bad++;
        if ((e.state === 'peel' || e.state === 'dive') && e.fires.length > 1) st.extraShots++;
      }
      if (G.s.E.some(e => !e.raider && !e.dead && (e.state === 'peel' || e.state === 'dive')))
        st.crewAttacked = true;
      for (const x of A.EB)
        if (!seenB.has(x)) {
          seenB.add(x);
          st.shots++;
          st.speeds.add(Math.round(x.vy));
        }
      if (killCrewAt && i === 60 * killCrewAt) for (const e of G.s.E) if (!e.raider) e.dead = true;
      if (G.s.stage !== n) {
        st.advanced = true;
        break;
      }
    }
    st.gone = st.raiders.every(e => e.dead);
    return st;
  };
  const s25 = watch(25, 45);
  check(
    s25.total === 42 && s25.raiders.length === 2 && s25.bad === 0 && s25.gone,
    `overdrive: stage 25 brings 40 + ${s25.raiders.length} raiders, which dive once and leave without joining the formation`
  );
  check(
    s25.crewAttacked,
    'overdrive: the formation still attacks as usual while raiders are around'
  );
  const s34 = watch(34, 45);
  check(
    s34.raiders.length === 8 && s34.bad === 0 && s34.gone && s34.extraShots === 0,
    `overdrive: stage 34 brings 8 raiders, each firing at most one shot, all gone by the end`
  );
  check(
    [...s34.speeds].every(v => v === A.bulletSpeed(34)),
    `overdrive: enemy bullets fly at ${A.bulletSpeed(34)} on stage 34 (${[...s34.speeds].join(', ')})`
  );
  const clr = watch(25, 40, 16);
  check(
    clr.advanced,
    'overdrive: a stage clears once the formation is gone, without having to shoot the raiders'
  );
  A.goStage(28);
  check(
    G.s.E.length === 40 && !G.s.E.some(e => e.raider),
    'overdrive: bonus stages get no raiders'
  );
  // how much harder: enemy shots in the first 40 s of stage 22 vs 35, which use the same layout (PINCER MIRRORED)
  let a = 0,
    z = 0;
  for (let k = 0; k < 3; k++) {
    a += watch(22, 40).shots;
    z += watch(35, 40).shots;
  }
  check(
    z <= a * 1.6,
    `overdrive: stage 35 fires ${(z / 3).toFixed(0)} shots in 40 s vs ${(a / 3).toFixed(0)} on stage 22 (harder, but not more than 1.6x)`
  );
});

// 3. Tractor beam -> capture -> respawn -> rescue -> two ships.
run('beam', () => {
  let docked = false,
    captured = false,
    respawned = false;
  for (let attempt = 0; attempt < 8 && !docked; attempt++) {
    const G = boot();
    G.key('Space', true);
    G.step(2);
    G.key('Space', false);
    G.step(60 * 16);
    const boss = G.s.E.find(e => e.type === 'boss' && !e.dead);
    if (!boss || boss.state !== 'form') continue;
    G.api.startDive(boss, 'beam');
    for (let i = 0; i < 60 * 8 && G.s.P.state !== 'gone'; i++) {
      const s = G.s;
      G.key('ArrowLeft', boss.x < s.P.x - 2);
      G.key('ArrowRight', boss.x > s.P.x + 2);
      G.step();
    }
    G.key('ArrowLeft', false);
    G.key('ArrowRight', false);
    if (G.s.P.state !== 'gone' || !boss.captive) continue;
    captured = true;
    G.step(60 * 5);
    if (G.s.P.state !== 'alive') continue;
    respawned = true;
    G.s.P.inv = 99; // keep stray bullets out of the test
    G.api.startDive(boss, 'dive');
    for (let i = 0; i < 60 * 10 && !boss.dead; i++) {
      const s = G.s;
      G.key('ArrowLeft', boss.x < s.P.x - 1);
      G.key('ArrowRight', boss.x > s.P.x + 1);
      G.key('Space', i % 8 < 4);
      G.step();
    }
    G.key('Space', false);
    G.key('ArrowLeft', false);
    G.key('ArrowRight', false);
    for (let i = 0; i < 60 * 6 && G.s.rescue; i++) G.step();
    docked = G.s.P.dual;
  }
  check(captured, 'beam: boss captures the player ship');
  check(respawned, 'beam: next ship spawns after capture');
  check(docked, 'rescue: shooting the diving boss returns the ship and docks two ships');
});

// 4. Game controller (Gamepad API, standard layout), using a fake controller.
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
  G.step(60 * 4);
  let x0 = G.s.P.x;
  setBtn(pad, 14, true);
  G.step(30);
  setBtn(pad, 14, false);
  G.step();
  check(
    G.s.P.x < x0 - 20,
    `controller: d-pad left moves the ship (x ${x0.toFixed(0)} -> ${G.s.P.x.toFixed(0)})`
  );
  x0 = G.s.P.x;
  pad.axes[0] = 0.9;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(G.s.P.x > x0 + 20, 'controller: left stick right moves the ship');
  x0 = G.s.P.x;
  pad.axes[0] = 0.2;
  G.step(30);
  pad.axes[0] = 0;
  G.step();
  check(Math.abs(G.s.P.x - x0) < 0.01, 'controller: small stick drift (0.2) is ignored');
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
  check(G.s.P.x < x0 - 20, 'controller: keyboard still works while a controller is connected');
});

// Shared vault-core checks (same in every game): sound setting, controllers, preview mode, vault link.
// Wave names: each stage banner names its wave plan under the stage number.
run('wave names', () => {
  const G = boot();
  G.tap();
  G.secs(0.3);
  check(
    G.s.banner > 0 && G.s.bannerTxt === 'STAGE 1' && G.s.bannerSub && G.s.bannerSub === G.s.layout,
    `wave names: the stage 1 banner names its wave plan ("${G.s.bannerTxt}" / "${G.s.bannerSub}")`
  );
  const names = new Set();
  let ok = true,
    mirrored = '',
    wide = 0;
  for (let n = 2; n <= 27; n++) {
    if (n % 4 === 0) continue;
    G.api.goStage(n);
    const q = G.s;
    names.add(q.bannerSub);
    if (q.bannerSub !== q.layout.replace(' MIRRORED', ' II')) ok = false;
    if (/ II$/.test(q.bannerSub)) mirrored = q.bannerSub;
    wide = Math.max(wide, q.bannerSub.length * 8);
  }
  check(
    ok && names.size >= 10 && mirrored && wide <= 224,
    `wave names: every normal stage shows its plan (${names.size} names, mirrored ones end in II like "${mirrored}", widest ${wide} px of 224)`
  );
  G.api.goStage(4);
  check(
    G.s.bannerTxt === 'BONUS STAGE' && G.s.bannerSub === '',
    'wave names: bonus stages keep their own banner'
  );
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
