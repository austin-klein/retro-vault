# Skidway

An original top-down micro racer for 1 to 4 players, in the style of the 1980s and 1990s racing games where tiny cars slide round a whole circuit seen from above on one screen. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, the cars, the tracks, the sounds and the music are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/skidway/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`). It goes live there once it's pushed to GitHub.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 3 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Steer | A / D (player 1) or left / right arrows (player 2) | D-pad or left stick (the stick steers by how far you push it) | ◀ ▶ buttons |
| Gas (hold) | W, Space, Left Shift, Z or C (player 1); up arrow, Right Shift, slash, full stop, Right Ctrl or Numpad 0 (player 2) | A (also Y and the right shoulder and trigger) | GAS or ▲ |
| Brake, then reverse | S or X (player 1); down arrow (player 2) | B (also X and the left shoulder and trigger) | ▼ |
| Join (on the join screen) | Space (WASD side) or Right Shift / slash (arrows side) | A | Tap |
| Cup settings (join screen, the host only) | Up/down picks a row, left/right changes it | D-pad | — |
| Start / continue | Space or Enter (the host) | Start, or A for the host | Tap the screen or GAS |
| Leave (join screen) | Esc goes back to the title | B | — |
| Pause / resume (shows the controls card) | P | Start (Options); A also resumes | ? button pauses; tap the screen to resume |
| Quit to the title while paused | Esc | B | — |
| Controls card (how to play) | H | Start (pauses and shows it) | ? button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus. When only one keyboard player has joined, both halves of the keyboard work for that player; a lone player can also use any controller and the touch controls at the same time.

**Driving:** hold gas to speed up, steer to turn (you turn faster the faster you go, and hardly at all when stopped). Turn hard at speed and the car slides sideways, leaving skid marks; straighten up and the tyres grip again in a moment. Brake slows you; keep holding it once stopped to reverse, which is how you back out of a barrier.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. Its rows: STEER, GAS (HOLD), BRAKE / REVERSE, QUIT WHEN PAUSED.

**Screen and buttons:** the game screen keeps its arcade shape (landscape, 320 x 240) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen hide the button. The on-screen buttons appear only on touch screens: the arrows on the left and GAS on the right in landscape, all below the game in portrait. The title screen shows the controls for whatever you're using. Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START OR A". The left stick ignores small drift (dead zone 0.35) and steers gently or hard by how far it's pushed. Up to four controllers each drive their own car. If the controller supports rumble, it shakes when you join, hit a barrier or another car, and cross the finish line. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Skidway is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `skidway-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **Install the whole Retro Vault** from https://austin-klein.github.io/retro-vault/ to get every game, this one included, in one app.

---

## Features

### Game flow
- **Title screen:** the SKIDWAY logo over a live race between four computer cars (dimmed, silent), the points table (places, fastest lap, bolts, and that 4 bolts upgrade your car), the start prompt and the controls line for keyboard, controller or touch. Every connected controller can join.
- **Join screen ("WHO'S RACING?"):** four slots. Each keyboard half, controller or the touch screen presses its gas button or A to take the next free slot (P1 red, P2 blue, P3 yellow, P4 green). The first to join hosts: with two or more players the host sets **CPU DRIVERS** (OFF, EASY, NORMAL, HARD: computer cars fill the empty places), **TRACK** (TAKE TURNS, or one of the four) and **RACES** (3, 5 or 7), then starts.
- **1 player: the series.** Race after race against three computer cars, round the four tracks in turn. Finish in the top 3 to qualify for races 1–3, the top 2 for races 4–7, and win from race 8 on. Not qualifying uses a **pass** (you start with 2; an extra one every 20,000 points, up to 4) and runs the same race again; with no passes left the game is over → results (races run, wins, podiums, bolts, best lap, the score) → the top-5 high-score table (vault core, `VC.scores.submit` at game over; one-player scores only). The rival drivers get sharper every race and their cars get upgrades of their own every two races.
- **2–4 players: a cup.** Every race scores 4, 3, 2 and 1 cup points by place; after the chosen number of races the most points takes the cup (ties go to the most wins, then the best lap) → cup standings (points, wins, bolts, best lap) → A or Space for a rematch with everyone still in, B or Esc to quit.
- **Every race:** the race number, track and laps on a banner, three red lights and GO, then 3 to 5 laps (whatever makes about 45–60 seconds on that track). Cars start on a 2 x 2 grid behind the line, and the grid rotates each race. Your lap and place are in the top strip; FINAL LAP shows as you start the last one. Once every human has finished, the computer cars finish at triple speed (FAST FORWARD, at most 8 seconds), and 25 seconds after the winner the race is over for everyone, the rest placed by how far round they got.

### The cars
Four little open-wheelers seen from above, 12 x 8 pixels with two frames of spinning wheels: P1 red, P2 blue, P3 yellow, P4 green (the same colours on every screen). In the 1-player series you're always red. A car driving the wrong way gets a WRONG WAY warning.

### The track
- **Road** (grey asphalt with dashed centre marks and a chequered start line), then a **grass shoulder** either side, which caps your speed at 45% of top speed, then a red-and-white **tyre barrier** that you bounce off, losing speed.
- **Oil slicks** take away most of your grip for a moment: the car slides on and spins a little, even with no steering.
- **Boost pads** (yellow chevrons) push you to 1.5 times top speed for 0.7 seconds.
- **Bolts** float above the road (four a lap). Drive through one for 100 points; it comes back 8 seconds later. Every 4 bolts upgrade your car after the race: **TOP SPEED**, then **GRIP**, then **ACCELERATION**, round and round, up to 4 of each.
- Cars bump: they never overlap, the one hit is shoved along, and the bumper slows.
- Laps count only when you go all the way round. Backing over the line takes the lap back, and cutting across the infield gets you no further round.

### Tracks
Four original circuits, each drawn on one screen with its own scenery:
- **PARK LOOP:** a wide loop with a dip in the bottom straight; green park grass with flowers.
- **HARBOR HAIRPIN:** a long top straight, a tight hairpin and a return under it; slate quayside by the water.
- **SNAKE RUN:** wavy straights on desert sand.
- **DOGBONE:** two tight ends joined by a pinched middle, at night under the lights.

### Computer drivers
- The brain (`cpuDrive()`) aims at a point a little ahead on the centre line (further ahead the faster it goes), in a lane it picks and sometimes changes, steering round oil slicks and slower cars in front. It slows for bends by how sharply the road turns ahead: sharper drivers drive faster and brake less for bends. If stuck against a barrier, it reverses out.
- Measured: on every track a sharp driver (skill 0.9) laps about 2.5 seconds faster than a weak one (0.3), for example 11.7 s against 14.4 s on PARK LOOP. In the background races on the title, every race reaches the flag (about 50 s each).

### Scoring (1 player)
| Event | Points |
|---|---|
| A bolt | 100 |
| 1st / 2nd / 3rd / 4th place (when you qualify) | 3,000 / 2,000 / 1,000 / 400 |
| Qualifying | 500 x the race number |
| The fastest lap of the race (when you qualify) | 500 |
| An extra pass | every 20,000 |

### Presentation
- 320 x 240 landscape screen: the whole circuit on one screen under the score strip (1UP score, high score, passes as flags, the race number, your lap and place; in a cup the race number, track name and each car's place and lap).
- Skid marks that fade, tyre smoke while sliding, sparks off the barrier, puffs on a bump, a glint when you take a bolt, the start lights, floating pop-ups (+100, FINAL LAP, 1ST!), a results board after each race with the points and any upgrades, flashing 1UP.

### Sound (all generated by Web Audio; there are no audio files)
An engine note that rises with your speed (yours only), tyre squeal, bumps, boost, oil, bolt pick-up, lap, final lap, finish, start lights and GO, race win, a placing, not qualifying, upgrade, extra pass, join, leave and menu ticks, and an original start jingle. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (320 x 240), `S` (render scale), fonts, `rnd`, `clamp`, `TAU`, `wrapA` |
| **pixel sprites** | `PAL`, `mk()`, the car (`CAR`, two frames, recoloured per slot from `SLOTS`), the bolt (`BOLT`), `SPR`, `spr()` (draws rotated), `txt()`, `txtS()`, `circ()` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings, Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.rumble()`), the controls card and its **?** button, the high-score table (`VC.scores`), screen fitting, full screen, the vault link, preview mode and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound; `sfx()` plays race sounds only in a real game, never behind the title. |
| **tracks** | `HW` (half the road width), `GR` (grass shoulder), the surfaces (`WALL`, `ROAD`, `GRASS`, `OIL`, `PAD`), `TRACKS` (each one's points, oil slicks, boost pads and colours), `smooth()` (rounds the points into a centre line sampled every 6 pixels), `buildTrack()` (sorts every pixel into a surface, places bolts, works out the laps, paints the track), `paintTrack()`, `gridSpot()`, `at()` |
| **game state** | Tuning constants and points, `mode`, `phase`, `players` (who joined, with their input source), `roster` (this series' or cup's players and their stats), `riders` (this race's cars), the join and leave functions, `fillCpu()`, `beginMatch()`, `nextSeries()` (the 1-player series), `nextRace()` (the cup), `makeCar()`, `startRace()`, `gameOver()`, `cupOver()`, `quit()`, pop-ups and particles |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. |
| **input** | Input sources `kA` (WASD + Space/Left Shift), `kB` (arrows + Right Shift/slash) and `p0`–`p3` (controllers); touch feeds `kA`. `readKeys()` builds each source's `{steer, gas, brake}`; `srcIn()` and `soloIn()` hand them to a player; `menuActs()` turns presses into join/start/back. The touch arrows and GAS. |
| **controllers** | `pollPads()` calls `VC.poll()` and maps each controller into `PADIN[index]`: the stick or d-pad steers, `fire` buttons are gas, `brake` buttons brake, B is back on menus, Start pauses. `buttons` in the `vaultCore({...})` call. |
| **driving** | `drive()` (the car's physics: gas, brake and reverse, steering, sliding and grip, grass, oil and boost, upgrades), `move()` (barriers), `bumps()` (cars against each other), `progress()` (how far round, laps, wrong way), `lapDone()`, `finish()`, `takeBolts()`, `upgrades()` |
| **computer drivers** | `cpuDrive()` (the brain, also used by the preview and the test bot) |
| **the race** | `inputFor()`, `race()` (everyone's moves each frame), `skidMark()`, `checkEnd()` (fast forward, the cut-off), `endRace()`, `soloResult()` (qualifying and points), `resolve()` (next race, a pass, game over or the cup's end) |
| **update** | `settle()` (particles, pop-ups), `attract()` (the title's background race), `world()` (lights, race, results board), `engine()` (the engine note), `joinUpdate()`, `update()` |
| **drawing** | `drawTrack()`, `drawCar()`, `hud()`, `flag()`, `panel()`, `drawTitle()`, `drawJoin()`, `drawBoard()` (after each race), `drawResults()`, `lights()`, `draw()`, `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` starts a 1-player game under `#preview` (the lobby's live monitor), where the computer-driver brain drives P1 too (`auto` in `makeCar()`), and starts a new one after the results. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, reads the keys and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (320 x 240), taken from the demo by `node tools/browser-check.mjs previews --only skidway`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from P1's car, pointing up, by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` for a rematch). `paused` is a separate flag that only applies during `play`.

### Race phases (`phase`, in `world()`)
```
count (banner and lights, 3 s) --> race --(every car finished, or the cut-off)--> end (results board, 4.5 s) --> next race / the same race on a pass / game over / the cup's end
                                    |
                                    +-- every human finished: fast = true (triple speed, at most 8 s)
                                    +-- 25 s after the winner: the race is over (CUTOFF), and never longer than 240 s
```

### Car state (fields of each car in `riders`)
- `x, y, a` (position and heading), `vx, vy` (velocity: the car can move in a different direction from where it points, which is the slide).
- `dist` (samples driven round the track; laps are `dist / N`), `lapTimes`, `finished`, `place`.
- `boostT`, `oilT` (time left on a boost or oily tyres), `stuckT`, `revT` (the computer backing out), `lane`, `wrongT`, `hitT`.
- `auto`: driven by the computer-driver brain (computer cars, the preview's P1, and any car that has finished, on its cool-down lap).

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Top speed, acceleration, braking, reverse | `MAXV`, `ACC`, `BRAKE`, `REV` | 88, 95, 200, 34 (pixels a second) |
| Steering and grip | `TURN`, `GRIP` | 3.3 radians a second at speed; a slide dies away at 7.5 a second |
| Grass, oil, boost | `GRASS_V`, `OIL_GRIP`, `OIL_T`, `BOOST_X`, `BOOST_T` | 45% top speed; 0.7 grip for 0.6 s; 1.5 x for 0.7 s |
| Upgrades | `drive()`: `0.04 * u.spd`, `0.1 * u.acc`, `0.08 * u.grip`; `UP_EVERY`, `UP_MAX` | +4% top speed, +10% acceleration, +8% grip each; every 4 bolts, up to 4 of each |
| Laps | `buildTrack()`: `clamp(round(3300 / LEN), 3, 5)` | 3–5 laps, about 45–60 s a race |
| Qualifying place | `qualPlace()` | top 3 for races 1–3, top 2 for races 4–7, then win |
| Passes | `PASSES`, `MAX_PASSES`, `EXTRA_AT` | 2 to start, up to 4, an extra one every 20,000 points |
| Rival skill in the series | `cpuSkill()`: `0.35 + 0.07 * (race - 1)`, up to 0.95; `cpuLvl` (upgrades every two races) | sharper each race |
| Computer driver skill (EASY, NORMAL, HARD) | `CPUSK` | 0.3, 0.6, 0.9 |
| How fast they drive | `cpuDrive()`: top speed `0.74 + 0.26 * sk`; slowing for bends `0.55 - 0.15 * sk` | |
| End of a race | `CUTOFF`, `FF_MAX`, `RACE_MAX` | 25 s after the winner; fast forward at most 8 s; never more than 240 s |

### Adding things
- **New track:** add `{ name, pts, oil, pads, look }` to `TRACKS`. The first point sits in the middle of the top straight (the start line), the points go round clockwise, and the road must stay inside the screen below the score strip (centre line x 24–296, y 42–216). Separate parts of the track need at least 48 pixels between them, or cars could jump across; the tracks test checks all that and that every bit of road and grass is connected. Add 1 to the `trackSet` wrap in `joinUpdate()`.
- **New hazard or surface:** add a surface number beside `OIL` and `PAD`, stamp it in `buildTrack()`, draw it in `paintTrack()`, give it an effect in `drive()`, and teach `cpuDrive()` whether to steer round it.
- **New colors:** add a letter to `PAL`; car colours are in `SLOTS`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed (`sfx('name')` for race events).

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 97 checks pass** (last run 2026-12-16):

| Check | Result |
|---|---|
| Soak: a bot drives the 1-player series for 30 simulated minutes on a fake controller (steering with the stick by how far it's pushed, with the computer-driver brain): no errors, no car ever sits in the barrier or inside another (3 games, 31–32 races) | PASS |
| Soak: the bot qualifies race after race (reached race 8–9, where only a win goes through), races on all four tracks, collects 119–130 bolts that upgrade its car 26–29 times; races last a median of 49–50 s (43–59 s); fewer than 1 car in 10 is placed by distance instead of finishing | PASS |
| Modes: title → join → play → 4th in race 1 with no pass left → game over (the score goes in the top-5 table) → results → title → a new game from 0 with fresh passes | PASS |
| Controller: connecting shows CONTROLLER READY; A opens the join screen with that controller in; Start begins a 1-player race; holding A is gas; the stick steers; small drift (0.3) is ignored; B brakes; Start pauses and resumes; Select mutes; unplugging while holding A lets go of the gas; the keyboard still works | PASS |
| Drifting: a hard turn at full speed slides sideways (about 28–33 px/s) and leaves skid marks; straightening up, the grip pulls the slide to under a third in a quarter second; at low speed the same turn barely slides | PASS |
| Surfaces: top speed on the grass is 40 px/s against 88 on the road; driving over oil spins the car with no steering; a boost pad pushes past top speed | PASS |
| Barriers: a car driven into the barrier at three angles never gets inside it, and head-on it bounces back | PASS |
| Bumping: two cars never overlap; the car hit is shoved ahead and the bumper slows | PASS |
| Laps: driving round counts laps; reversing over the line takes the lap back and recrossing it doesn't count twice; a car moved straight across the infield gets no further round | PASS |
| Finishing: crossing the line after the last lap finishes the race, 1st; with every human home the rest runs at triple speed, and the race ends with the others placed by how far round they got; 25 s after a computer car wins, the race is over for everyone | PASS |
| Series: winning race 1 scores 3,000 + 500; 4 bolts upgrade the car (top speed first); race 2 is on the next track against sharper drivers; not qualifying uses a pass and runs the same race again; an extra pass at 20,000; a fully upgraded top speed is faster (88 to 102 px/s) | PASS |
| Bolts: driving over one takes it (+100) and it comes back 8 s later | PASS |
| Tracks: all four are on screen, their separate parts at least 48 px apart, the grid, oil, pads and bolts on the road, and all their road and grass connected | PASS |
| Computer drivers: a sharp driver (0.9) laps faster than a weak one (0.3), about 11.7 s against 14.4 s; the title's background races keep reaching the flag | PASS |
| Multiplayer: two controllers and no computer drivers make a 2-car race, and controller 2 drives only car 2; four controllers fill the grid and controller 4 drives only car 4; A joins and B leaves on the join screen; the host changes the settings with the d-pad; computer drivers fill the empty places and the chosen track is raced; after 3 races the most points takes the cup, which never counts for high scores, ends on the standings, and A goes back to the join screen with everyone in; two keyboard players (the arrows drive only car 2) | PASS |
| Vault core: the shared sound setting; two controllers read separately; preview mode plays by itself for 5 minutes, scores, ignores controllers and saves nothing; the controls card; the score display (a 7-digit score and high score stay clear of other text); high scores (an empty table, the initials box by keys and controller, the top 5, the game's own game overs handed to the table); repeatable runs; the vault link | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The final version passed 8 full runs, each with a different random seed (replay any run with `SEED=<n> node tests/sim.js`). Three signature checks were confirmed to fail on purpose-broken copies of the game (tyres that never slide, a lap counter that lets a car skip ahead, barriers you can drive through).

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-16): the preview picture (a race on PARK LOOP, just after a bolt was taken); the lobby test with twelve boxes; the device pass on a phone in portrait and landscape, a tablet and a desktop: the screen fits, the arrows and GAS show only on touch screens and don't cover the screen, a tap starts the game, no console errors. Screenshots looked at: the title (over its background race), the join screen with two keyboard players, the race banner and start lights, the phone on its side.

**Not yet tested:**
- A play session by a person: whether the speed, steering and sliding feel right, whether the bends are fair, whether the series ramps up at a good pace, and how the sounds (the engine note especially) feel.
- A real couch race with 2–4 people: two players sharing one keyboard, real controllers (only fake ones in the harness), analog steering on a real stick, and rumble.
- Touch on a real phone or tablet: steering with the arrow buttons while holding GAS.
- Actually installing it as an app from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in this game in a real browser (only the shared checks in Node).

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- More tracks, including ones with a bridge where the road crosses itself, and a jump.
- Pick-ups on the track: a short shield, an oil drop to leave behind you.
- A time-trial mode with a ghost of your best lap.
- Weather: rain that lowers the grip on one race.

**Scoring and progress**
- Spend bolts on the upgrade you want instead of taking them in turn.
- Show each track's best lap on the title.

**Presentation**
- Background music during races (today: the start jingle and the result tunes only).
- A little crowd and flags by the start line.

**Controls and platforms**
- A steering option that turns toward where the stick points, instead of left and right.
