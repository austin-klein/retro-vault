# Shatterwall

An original arcade brick breaker in the style of the 1970s and 80s bat-and-ball games. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music and the ten brick walls are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/shatterwall/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`).
- **Run tests:** `node tests/sim.js` from this folder. It takes about 7 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Move the skimmer | ← → or A D | D-pad, or left stick (analog: push further to go faster) | Drag anywhere on the screen (the skimmer follows your finger), or the ◀ ▶ buttons |
| Launch the spark / fire zap lasers | Space, Z, X or Enter | A, X, Y, R1 or R2 (Cross, Square, Triangle); B (Circle) too during play | Tap the screen, or LAUNCH |
| Start / continue | Space or Enter | Start (Options), or a launch button | Tap the screen or LAUNCH |
| Pause / resume (shows the controls card) | P | Start (Options); a launch button also resumes | **?** button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | **?** button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play:** the controls card, shared by every Retro Vault game, lists MOVE (◀ ▶ keys, stick or d-pad, drag) and LAUNCH, ZAP (Space, A, tap), plus pause and sound, showing only the controls for what you're using (keyboard, controller or touch). It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button in the top bar. Any key, button or tap closes it and still does its usual job. Its rows are `controls` in the `vaultCore({...})` call.

The game pauses itself when the browser window loses focus. A waiting spark launches by itself after a few seconds (4 s at the start of a game, 2.6 s after a lost spark, 2.5 s after a grab), so you never have to hunt for the button. "SPACE: LAUNCH" (or "A: LAUNCH" / "TAP TO LAUNCH") blinks above the skimmer while it waits.

**Screen and buttons:** the game screen keeps its arcade shape and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The on-screen buttons appear only on touch screens: ◀ ▶ and LAUNCH below the game in portrait and on either side in landscape. On a touch screen, dragging on the game screen is the quickest way to move; a tap without dragging launches. The title screen shows the controls for whatever you're using (keyboard, controller or touch). Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START". The left stick ignores small drift (dead zone 0.35) and is analog past that: a gentle push moves the skimmer slowly for fine aiming. With several controllers connected, any of them plays. If the controller supports rumble, it shakes when you lose a skimmer. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Shatterwall is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `shatterwall-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).

---

## Features

### Game flow
- **Title screen:** the SHATTERWALL logo, the brick table (eight colours worth 50 to 110 points, silver and gold), the six capsules and what each does, the bonus-skimmer score and a controls line that matches what you're using.
- **Start:** an original jingle, then "LEVEL 1" with the wall's name ("OPENER") under it. The spark sits on the skimmer until you launch it (or for 4 seconds).
- **A level** is one wall of bricks. Break every brick except gold and "LEVEL CLEAR" plays a short fanfare; 1.8 s later the next wall appears.
- **Ten hand-made walls** (`LEVELS`): OPENER, GEM, COLUMNS, SHELVES, CHECKER, ARROW, FORT, VALLEY, STAIRS, PRISM. Level 11 starts the list again, with a faster spark; silver gets tougher from level 9. Levels go on forever.
- **Game over → results** (bricks broken, capsules caught, longest rally, final score, level reached) **→ title** after a press or 12 s. High scores: a top-5 table with 3-letter initials, shared with the lobby (the vault core's `VC.scores`, saved in `retro-vault-scores`): a top-5 score at game over opens the initials box (one-player scores only). New tables start empty, so the high score starts at 0.

### Bricks
| Brick (letter in `LEVELS`) | Look | Hits | Points |
|---|---|---|---|
| Red (`r`) | red crystal | 1 | 90 |
| Orange (`o`) | orange | 1 | 80 |
| Yellow (`y`) | yellow | 1 | 70 |
| Green (`g`) | green | 1 | 60 |
| Cyan (`c`), blue (`b`) | cyan, blue | 1 | 50 |
| Purple (`p`) | purple | 1 | 100 |
| Magenta (`m`) | pink | 1 | 110 |
| Silver (`s`) | grey with a moving shine | 2 (3 from level 9) | 150 |
| Gold (`X`) | dark gold with two rivets and a shine | never breaks | — |

Every brick has a light top-left edge and a dark bottom-right edge, and flashes white when hit. A broken brick bursts into sparks in its own colours and plays a note: higher rows play higher notes, so a rally up a column plays a little scale. Silver chimes when it cracks; gold clanks.

### The spark, the skimmer and the angle
- **Where the spark meets the skimmer sets its angle** (`bounceOff()`): the middle sends it nearly straight up, the edges up to about 62° to the side. It never leaves perfectly vertical (at least 8°), so it can't bounce in one column forever.
- **Each bounce adds a tiny random wobble** (about ±3°). If 15 seconds pass with nothing broken, the wobble grows to about ±17° to break up a boring loop. A spark that goes 20 s without touching the skimmer is nudged too.
- **Speed:** 115 pixels a second on level 1, 2 faster each level up to level 24 (161), then capped. Within a wall it speeds up by 0.8% per brick hit, up to +25%; losing a spark resets that.
- **No corner slips:** the spark moves in small steps (about 1 pixel), left-right then up-down, and bounces off whichever side it touched, so it can't squeeze diagonally between two bricks or through a wall.

### Capsules
About one brick in six drops a capsule (`CAPS`), only one at a time and never while several sparks are in play. Catch it with the skimmer for 100 points and its effect; it falls past if you miss.

| Capsule | Effect |
|---|---|
| **3** TRIPLE SPARK | The spark splits into three. You only lose a skimmer when the last one falls. |
| **W** WIDE SKIMMER | The skimmer grows from 28 to 42 pixels wide until you catch another W, G or Z, or lose the skimmer. |
| **S** SLOW SPARK | The spark slows to 72% for 10 seconds ("SLOW" blinks bottom left as it runs out). |
| **G** GRAB THE SPARK | The skimmer turns green and catches the spark; launch it when you like (or it goes by itself after 2.5 s). |
| **Z** ZAP LASERS | Yellow tips: hold launch to fire two laser bolts up at a time (up to four on screen). Each bolt hits one brick. |
| **+** EXTRA SKIMMER | One more spare skimmer (rare: 1 capsule in 20). |

W, G and Z replace each other; S and 3 stack with them.

### Player
- The skimmer is 28 pixels wide on a 224×288 screen (42 with W). Keys and the d-pad move it at 165 px/s; the stick moves it up to that speed depending on how far it's pushed; dragging moves it straight toward your finger at up to 320 px/s.
- 3 skimmers at the start (2 spares shown bottom left). Bonus skimmer at 20,000 points, then every 70,000.
- Missing the last spark loses a skimmer. After 2.2 s a new skimmer appears with a spark waiting on it ("READY").

### Presentation
- Portrait 224×288. A slow starfield behind the play field, glowing teal pipes for the walls and ceiling, and a bottom status line (spare skimmers, LEVEL) below the pipes.
- Brick bursts, a big burst when a skimmer is lost, floating capsule names, flashing 1UP, a blinking launch hint above the skimmer while a spark waits.
- Cabinet: teal marquee with a yellow edge, deep purple cabinet, mint touch buttons and a red LAUNCH button.

### Sound (all generated by Web Audio; there are no audio files)
Skimmer bounce, wall bounce, a note per brick by row, silver crack chime, gold clank, launch, laser zap, capsule catch arpeggio, spark lost, skimmer lost, bonus skimmer, level start, level clear fanfare and the start jingle. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (224×288), render scale `S`, fonts, `hi` (set from `VC.scores.best()`) |
| **pixel sprites** | `PAL`, `mk()`, `SPR.spark` (two 5×5 frames), `SPR.mini` (the spare-skimmer icon), `spr()`, `txt()` |
| **the field, bricks and wall layouts** | Field edges `FL`, `FR`, `FT`; brick grid `COLS` 13 × `BW` 16 × `BH` 8 from `BY` 40; skimmer line `PY`; spark half-size `R`; brick colours and points `BR`; the ten walls `LEVELS` (13-letter rows); capsules `CAPS` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings (`retro-vault-settings`: sound on/off), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), the controls card and its **?** button (`controls`, `paused`, `pause` in the call; `VC.help()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound, built from the core's `tone`/`noise`/`melody`. `NOTE` holds the brick notes by row. |
| **game state** | `newGame()`, `buildLevel()`, `nextStage()`, `resetSkimmer()`, `baseSpeed()`/`ballSpeed()`, `left()` (breakable bricks remaining), `addScore()`, `killPlayer()` |
| **bricks and capsules** | `hitBrick()` (hits, points, capsule drops, level clear), `power()` (capsule effects), `release()`, `action()` (the one button: launch or zap) |
| **the spark** | `bounceOff()` (the angle rule and wobble), `overlap()` (which brick a spark touches), `moveBall()` (small steps, one axis at a time) |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch (sizing, full screen and the VAULT button come from the core). |
| **input** | Keyboard map `KM`, touch buttons via `hold()`. On the game screen, a drag sets `drag` (the skimmer follows it) and a tap without dragging launches. Keyboard and touch write `KB`, the controller writes `PAD` (including the analog stick `ax`), and the loop's `step` combines them into `K` every frame. `edge` is true for one frame when launch is first pressed. |
| **controllers** | `pollPad()` calls `VC.poll()` every frame and maps the controllers (standard layout: buttons 12–15 d-pad, 0–3 face, 4–7 shoulders/triggers, 8 select mutes, 9 start; left stick with a 0.35 radial dead zone, kept analog in `PAD.ax`) into `PAD`, and handles Start/back presses. The button map is `buttons` in the `vaultCore({...})` call. `rumble(ms, strength)` vibrates if supported. |
| **update** | `world(dt)`: skimmer movement and width, launching and zapping, sparks, lost sparks, capsules, laser bolts, level clear, particles, respawn; `update(dt)` switches between modes. |
| **drawing** | `brick()`, `skimmer()`, `capsule()`, `hud()`, `title()`, `results()`, `draw()`, `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. Helpers: `level(n)`, `layout(rows)`, `ball(x,y,vx,vy)`, `drop(k)`, `hitBrick(b)`, `set('noFloor', true)` (sparks bounce off the floor, for tests). |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the lobby's live monitor: `landX()` works out where the lowest falling spark will land (bouncing off the side walls), `aim()` stands under it a little off-centre to send it toward the remaining bricks, chases capsules, launches right away and keeps zapping. When nothing has broken for 8 s it sways its aim. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, combines inputs into `K` and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen portrait display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only shatterwall`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Drawn as six bricks, a spark and the skimmer by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `play` → `over` → `results` → `title`. `paused` is a separate flag that only applies during `play`. During `play`, `clearT` runs from 0 while "LEVEL CLEAR" shows (it is −1 otherwise).

### Spark behavior (each entry in `balls`)
```
            launch (button, or its wait runs out)
  stuck ─────────────────────────────────────────▶ moving
 (rides the skimmer,                              │  │  ▲
  off = offset, wait)                             │  │  │ bounceOff(): angle from where it hit
    ▲                                             │  │  │
    └──── G (grab) power: caught by the skimmer ──┘  │  │
                                                     ▼  │
                         past the bottom ──▶ lost ── last one? ──▶ killPlayer()
```
Fields: `x`, `y`, `vx`, `vy`, `stuck`, `grabbed`, `off`, `wait`, `lost`.

### Player states (`P.state`)
- `alive`: the skimmer moves, launches and catches capsules. `P.w` eases toward `P.tw` (28 or 42). `P.power` is `''`, `'W'`, `'G'` or `'Z'`.
- `dead`: the skimmer burst; after 2.2 s `resetSkimmer()` brings a new one with a waiting spark, or the game ends.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Spark speed per level | `baseSpeed`: `113+Math.min(stage,24)*2` | 115 on level 1, 161 from level 24 |
| Speed-up within a wall | `ballSpeed`: `Math.min(1.25,1+ramp*.008)` | +0.8% per hit, up to +25% |
| Slow capsule | `ballSpeed`: `slowT>0?.72:1`; `power()`: `slowT=10` | 72% for 10 s |
| Bounce angle | `bounceOff`: `off*1.08` | up to about 62° at the edges |
| Wobble | `bounceOff`: `sinceBreak>15?rnd(-.3,.3):rnd(-.05,.05)` | ±3°, ±17° after 15 s with nothing broken |
| Capsule chance | `hitBrick`: `Math.random()<.16` | about 1 brick in 6; 1 capsule in 20 is + |
| Silver toughness | `buildLevel`: `stage>=9?3:2` | 2 hits, 3 from level 9 |
| Skimmer speed | `world`: `dir*165*dt`, drag `320*dt` | 165 px/s, drag 320 px/s |
| Wide skimmer | `power()`: `P.tw=k==='W'?42:28` | 28 → 42 px |
| Launch wait | `nextStage`/`resetSkimmer` | 4 s first, 2.6 s after a loss |
| Extra skimmers | `addScore` | 20,000 then every 70,000 |

### Adding things
- **New wall:** add `{name:'NAME',rows:[...]}` to `LEVELS`. Each row is exactly 13 letters from `BR` (`r o y g c b p m s X`) or `.` for empty, up to about 12 rows. Keep gold (`X`) from walling in a breakable brick: the `levels` test flood-fills every wall and fails if one is sealed, and checks the bot can clear it within 8 minutes. Walls with lots of gold or silver play slowly; time them with the test (it prints seconds per wall).
- **New brick colour:** add a letter to `BR` with face, light edge, dark edge and points.
- **New capsule:** add a letter to `CAPS` (colour and name, shown on the title) and its effect in `power()`; add it to the random pick in `hitBrick()`.
- **New colors:** add a letter to `PAL`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 55 checks pass** (last run 2026-12-14):

| Check | Result |
|---|---|
| Soak: 30 simulated minutes with a bot that looks away for 4 s every 90 s; no runtime errors (4 games, best level 7, 14 capsules in one game, up to 3 sparks) | PASS |
| Soak: every spark stays inside the walls and below the ceiling, every frame | PASS |
| Soak: games end and restart; the bot clears at least two walls; capsules get caught and triple spark happens in normal play. If the bot hasn't yet lost a game or caught a triple spark by 30 minutes, it plays on, 5 minutes at a time up to 60, looking away every 30 s instead of 90 (added 2026-12-15: in 300 seeded runs, 2 failed by bad luck, one with a bot that never lost and one with no triple spark; both seeds now pass) | PASS |
| Modes: title → play → over → results → title → play | PASS |
| Controller: connecting shows CONTROLLER READY; Start begins a game; A launches the spark | PASS |
| Controller: d-pad and left stick move the skimmer; stick drift of 0.2 is ignored; the stick is analog (halfway is slower than full) | PASS |
| Controller: Start pauses and resumes; Select toggles sound; unplugging mid-press stops the skimmer; keyboard still works alongside | PASS |
| Signature: the skimmer's edges send the spark off at about ±60°, half-way about ±32°, the middle about 8° | PASS |
| Signature: at 63 angles through three corner-heavy walls (a gold checkerboard, a gold V and gold teeth) at top speed, the spark never enters a brick or leaves the field (22,680 frames) | PASS |
| Signature: silver takes two hits (three from level 9), gold never breaks; a wall counts as cleared when only gold is left, and the next wall follows | PASS |
| Capsules: W widens to 42; 3 makes three sparks; S slows the spark to 72% then it speeds back up; G grabs and Space releases; Z lasers break bricks; + adds a skimmer; each catch scores 100 | PASS |
| Levels: every breakable brick in all 10 walls can be reached (flood fill around the gold) | PASS |
| Levels: with the floor closed, the bot clears every wall within 8 minutes (typical run: 133, 161, 53, 309, 122, 76, 249, 50, 154, 246 seconds) | PASS |
| Pace: 115 px/s at the start, up to +25% within a wall, capped after level 24; the first spark waits about 4 s, then launches itself | PASS |
| Extra skimmer at 20,000; missing the spark costs a skimmer and a new spark waits | PASS |
| Vault core: M mutes and the next game starts muted; Select unmutes and saves it; two controllers read separately | PASS |
| Vault core: preview mode plays by itself, ignores controllers, saves nothing, keeps playing for 5 minutes and scores (best 13,490) | PASS |
| Vault core: #vault turns on the vault button and the way back | PASS |
| Controls card (shared, 7 checks): rows for keyboard, controller and touch; shows by itself the first time with every keyboard control; the first key closes it and starts the game; not shown on the next visit; shown on pause (P TO PLAY ON) and hidden on resume; H pauses and shows it, H again plays on; a controller's Start pauses and switches it to controller buttons; never shown in preview mode | PASS |
| Score display (shared): with a 7-digit score and high score, both stay on screen and clear of all other text, on the title and in play  Before the 2026-12-14 fix the score was left-aligned and ran into the high score once it reached 5 digits; it is now right-aligned under 1UP and grows to the left. | PASS |
| Repeatable (shared): every run prints its seed, and the same seed plays the same 40-second demo twice, frame for frame | PASS |

The controller checks use a fake controller in the standard browser layout, not real hardware. The suite was run 9 times in a row during the build with no failures after the final tuning.

Each new signature check was shown to fail on broken code first: moving the spark on both axes at once (it then ended up inside bricks), a fixed bounce angle, silver that breaks in one hit, and a brick sealed inside gold all made the matching check fail. Removing the small steps alone did not, because at these speeds the spark moves under half a brick's height per frame; the one-axis-at-a-time rule is what stops corner slips.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14): the preview picture shows real play; the lobby test passes with Shatterwall as the seventh box; the device pass on phone portrait and landscape, tablet and desktop shows the screen fits, ◀ ▶ and LAUNCH appear only on touch screens without covering the screen, a tap starts the game, and there are no console errors. Screenshots of the title, the device layouts and walls with silver, gold, three sparks and a capsule name were looked at; they led to a bigger spark (5×5, it was 3×3 and hard to see), shorter side pipes (they ran into the status line), a spaced-out title table and rivets on gold bricks (gold looked like orange).

Tuning done during testing:
- The first walls took a perfect bot 4–6 minutes and FORT trapped the spark in a loop for over 3 minutes. FORT lost its gold side walls, SHELVES and PRISM were made smaller with shorter gold, the small bounce wobble and the 15-second "nothing broken" wobble were added, and the start speed went to 115 px/s (tried 125; it didn't clear walls faster, because clearing is limited by one brick per bounce, as in the originals).

**Not yet tested:**
- How it looks and plays in a real browser window (only headless Chrome screenshots so far).
- A full play session by a person: difficulty, how the skimmer and drag control feel, whether walls take too long, and how the sounds feel.
- A real physical controller (only the fake one in the harness), rumble, and whether a controller press alone is enough for the browser to start sound.
- Dragging on a real touch screen (the harness can't drag; the code path is simple but untried).
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in a real browser (only the shared checks in Node and the lobby's browser check have run).
- Levels past 10 in real play (the bot reached level 7 in normal play; every wall was cleared with the floor closed).

Run `node tests/sim.js` after any change. Each run prints its seed first; `SEED=<n> node tests/sim.js` replays that exact run (same bot moves, same enemies), so a failure that shows up once in 20 runs can be watched again. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- Watch how long walls take a real player; if the last few bricks drag on, shrink the walls or make capsules a little more common late in a wall.
- Moving enemies that drift down between the bricks and bounce the spark (a feature of the later games in the genre), in an original design.
- A boss wall every 10 levels.
- A "break through" exit: a gate that skips to the next wall when you've broken most of it.

**Scoring and progress**
- A high-score table with initials (shared across the vault).
- A bonus for clearing a wall quickly or without losing a skimmer.

**Presentation**
- Different background colours or patterns per wall.
- A short tune between walls.

**Controls and platforms**
- A setting for skimmer speed, and for drag sensitivity on touch screens.
- Mouse control on desktop (move the mouse to steer).

**Code and testing**
- A real-browser play-through check with Claude in Chrome.
