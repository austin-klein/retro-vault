# Starswarm

An original arcade shoot-'em-up in the style of early-1980s formation shooters like Galaga. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music and flight paths are all original designs, not copies of Galaga's. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **In the Retro Vault:** https://claude.ai/artifact/MfF8WvQDYPyfKbyis6YB5M (the lobby with every game; the same files are in `../`).
- **Hosted copy:** https://claude.ai/artifact/D6x58zVejfhgVhJ6YK9g3d (private to you until you share it). After editing the file, republish it to update this copy.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 3 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Move | ← → or A / D | D-pad or left stick | Round ◀ ▶ buttons |
| Fire (hold to keep firing) | Space, Z, X or ↑ | A / B / X / Y (Cross, Circle, Square, Triangle), R1 or R2 | Pink FIRE button |
| Start / continue | Space or Enter | Start (Options), or a fire button | Tap the screen or FIRE |
| Pause / resume (shows the controls card) | P | Start (Options); a fire button also resumes | **?** button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | **?** button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play:** the controls card, shared by every Retro Vault game, lists MOVE (◀ ▶ keys, d-pad or stick, ◀ ▶ buttons) and FIRE (Space, A, FIRE button), plus pause and sound, showing only the controls for what you're using (keyboard, controller or touch). It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button in the top bar. Any key, button or tap closes it and still does its usual job. Its rows are `controls` in the `vaultCore({...})` call.

The game pauses itself when the browser window loses focus.

**Screen and buttons:** the game screen keeps its arcade shape and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The on-screen buttons appear only on touch screens: below the game in portrait and on either side in landscape. The title screen shows the controls for whatever you're using (keyboard, controller or touch). Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" (with its number) appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START". The left stick ignores small drift (dead zone 0.35). With several controllers connected, any of them plays. If the controller supports rumble, it shakes when your ship is destroyed or captured. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Starswarm is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (it's `starswarm-v8` now) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **The claude.ai hosted copy** plays in the browser, but its viewer doesn't allow the offline helper, so it can't be installed as an offline app from there. Whether controllers work inside that viewer hasn't been checked.

---

## Features

### Game flow
- Title screen with a points table and a short hint about rescuing a captured ship.
- A start fanfare, then a "STAGE n" banner; enemies begin flying in while it shows.
- Endless stages. Every 4th stage (4, 8, 12, …) is a **bonus stage**.
- After the last ship is lost: "GAME OVER", then a results screen (shots, hits, accuracy, final score, stage reached), then back to the title.
- High score saved in the browser's `localStorage` under the key `starswarm-hi`. If storage is unavailable, the game still runs.

### Enemies
| Enemy | Look | Hits to kill | Points in formation / diving |
|---|---|---|---|
| Drifter (`jelly`) | Purple, with magenta tentacles | 1 | 50 / 100 |
| Clawbug (`crab`) | Orange, with red claws | 1 | 80 / 160 |
| Warden (`boss`) | Green and gold; turns purple after the first hit | 2 | 150 / 300 (+500 for each escort already shot down) |
| Turned ship (`ship`) | Your captured fighter, now red | 1 | 500 |

Every sprite has two animation frames. All enemies in formation flap their wings in sync.

### Formation
- 40 enemies: 4 wardens, 16 clawbugs and 20 drifters, in a 10-column by 5-row grid.
- They arrive in waves along spline paths that loop and curve in, then fly to their slots. **The waves change from stage to stage**, using 5 wave plans and 12 entry paths:

  | Plan | Stages | How it flies in |
  |---|---|---|
  | CLASSIC | 1, 7 | the original opening: loops from the top, then curls up from the lower sides; 5 waves |
  | PINCER | 2, 9 | jellies sweep in high from both corners, wardens plunge down the middle, clawbugs swoop in low from both sides; 5 waves |
  | PLUNGE | 3, 10 | wardens and their clawbugs come first, plunging down either side of the middle and looping outward; then the other clawbugs curl up from the lower sides, and the drifters zigzag, swoop and loop in; 5 waves |
  | ZIGZAG | 5, 11 | each half of the clawbugs zigzags across the whole screen in one long line, then wardens, then drifters from the corners and low sides; 5 waves |
  | SWOOP | 6, 13 | drifters swoop in low from both sides first, then wardens curl up, clawbugs plunge and the rest of the drifters sweep in; 4 bigger waves |

- The plans follow that order on normal stages (bonus stages are skipped). From the second round (stage 7 on) each plan is **mirrored left to right**, so stages 1–13 have 10 different layouts before the order repeats. Every plan fills all 40 slots once and finishes arriving in 13–15 seconds.
- The new paths: a **sweep** (in high from the side, across and down, curling back up), a **plunge** (straight down beside the middle, a wide loop outward), a **zigzag** (back and forth across the screen) and a **swoop** (low in from the side, rising up the far edge). Each has a mirror image. Every path stays above the player's row, so enemies flying in never crash into your ship.
- While enemies are still arriving, the formation sways side to side. Once all are in place, it slowly expands and shrinks ("breathes").

### Attacks
- Enemies peel out of formation with a half-loop, then dive toward the player, weaving as they go (clawbugs weave widest).
- Divers fire aimed shots. Shot count, dive speed, bullet speed and attack frequency all rise with the stage number, capped at stage 24.
- **Overdrive (stages 25–36):** after stage 24 each stage adds a little more, then stops at stage 36 so it never becomes impossible:
  - enemy bullets get 3 speed faster per stage (221 at stage 24, at most 257 from stage 36)
  - **raiders**: extra clawbugs that fly in after the formation, in pairs 2.5 s apart, make one dive (one shot each) and fly off the bottom. 2 raiders from stage 25, 4 from 28, 6 from 31, 8 from 34. Shooting one scores 160, but you don't have to kill them to clear the stage. They never join the formation, never escort a warden, and don't take up the formation's own attack turns.
  - bonus stages get no raiders.
  - In the tests, stage 35 fired about 7–14% more shots in its first 40 s than stage 22 with the same layout (126–129 against 113–119). Most of the extra challenge is the faster bullets and the extra divers.
- Wardens can dive with up to 2 clawbug escorts, who fly in formation beside them.
- From stage 2 on, enemies still flying in can also shoot.
- Enemies that fly off the bottom of the screen reappear at the top and return to their slots.
- When 6 or fewer enemies are left, they attack almost nonstop.
- Enemies don't start new attacks while the player is dead or a rescue is under way.

### Tractor beam, capture and the two-ship fighter
- A warden can fly down and open a striped tractor beam for about 4 seconds.
- If your single ship sits inside the beam, it's pulled up, spinning, and held above the warden as a red captured ship. That counts as losing a life ("SHIP CAPTURED").
- Shoot that warden **while it's diving or flying back**: the captured ship flies down and docks beside yours, giving you **two ships at once**. They fire twice as many shots, but you also present a wider target. If one ship is hit, you keep the other.
- Shoot that warden **while it's in formation**: the captured ship turns hostile, takes the warden's slot and attacks you (500 points).
- Shoot the captured ship itself: it is destroyed and lost.
- If you die while the rescued ship is on its way down, it becomes a spare ship instead.
- Only one captured or turned ship can exist at a time, and the beam is never used against the two-ship fighter.

### Bonus stage (every 4th stage)
- 40 enemies fly through in 5 waves along showy paths and leave the screen. They don't shoot.
- Two bonus layouts take turns: stages 4, 12, 20… use the original three paths; stages 8, 16, 24… use a figure-eight sweep and a heart-shaped loop that leaves out the top.
- 100 points per hit, plus a bonus of 100 × hits at the end, or **10,000 for hitting all 40** ("PERFECT!").

### Player
- Ship moves at 92 px/s (in a 224 × 288 game area). Hold fire to shoot every 0.16 s, with at most 2 shots on screen at once (per ship).
- Start with 3 ships (1 playing + 2 spares). Extra ships at 20,000 points, then 90,000, 160,000 and so on (every 70,000).
- After you die, the next ship waits until no enemies are diving (8 seconds at most), then spawns with 1.5 s of blinking invulnerability.

### Presentation
- 224 × 288 portrait screen, scaled to the largest size that fits the window, drawn at 2–6× resolution to match so pixel art and text stay sharp.
- Starfield of colored, blinking stars that slows when you die.
- The stage banner names the wave plan under the stage number ("STAGE 5" over "ZIGZAG"); the mirrored version of a plan ends in II ("PINCER II"). Bonus stages keep their own banner.
- Explosions made of particles plus an expanding ring; big explosions for wardens and the player.
- Floating score pop-ups for warden kills and other big scores.
- Display along the top and bottom of the screen: 1UP score, HIGH SCORE, spare ships, and stage badges (flags for 1 and 5, a diamond for 10, a star for 50).
- Arcade-cabinet page: a thin pink marquee strip (VAULT, SOUND, FULL buttons), black bezel, CRT scanlines; touch buttons only on touch screens.


### Sound (all generated by Web Audio; there are no audio files)
Laser shot, enemy hit, warden hit and death, player explosion, dive whistle (limited to one per 0.6 s), beam warble, capture melody, rescue and docking jingles, extra-ship chime, stage and bonus-stage jingles, perfect-bonus fanfare, and an original start fanfare with a bass line. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W=224, H=288` (game size), `S` (render scale, set by `fit()`), `PY` (player's y position) |
| **pixel sprites** | `PAL` (color for each letter), `mk(rows, colorOverrides)` turns a list of strings into a sprite canvas. Sprites: `SHIP`, `JEL`, `CRB`, `BOS`, `BADGE`; `RED` and `HURT` are recolorings. `spr()` draws a sprite centered and rotated; `txt()` draws text. |
| **flight paths** | `spline()` turns control points into a smooth curve with its length; `at(path, distance)` returns a point on it. `RA`, `RC`, `RE`, `RG`, `RI`, `RK` are the entry shapes; `PATH` holds each one and its mirror image (`mir()`) under the letters A–L, and `MIRP` pairs each letter with its mirror. `PLANS` are the wave plans (each wave a list of `[path letter, 'slot slot …']`, a slot being type letter + column + row, e.g. `b30`), `planFor(stage)` picks the plan and whether it's mirrored. `over()`, `raidersFor()`, `bulletSpeed()` and `RAID_PATHS` set up overdrive after stage 24. `CR` are the bonus-stage shapes, `CP` their paths with mirrors, `CWS` the two bonus layouts. |
| **vault core** | The shared Retro Vault core, identical in every game (edit `tools/vault-core.js` at the top of the Retro Vault folder, never this copy), configured once as `const VC=vaultCore({...})`. It provides: the shared settings record (`retro-vault-settings`: the sound setting, shared with the lobby and every game), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`, 0–33 ms). |
| **sound** | `tone()`, `noise()`, `melody()` and the `SFX` object with one function per sound. |
| **game state** | `PTS` points table, global state variables, `P` (player), `form` (sway/breathe state), `slot(col,row)` (live formation position), `mkE()` (makes an enemy), `newGame()`, `nextStage()` (builds the stage from `planFor(stage)` plus any overdrive raiders, or from `CWS`/`types` on bonus stages, and sets `layout`, the plan's name, for the tests), `kill()`, `hit()`, `hurt()`, `startDive()`, `upE()` (each enemy's behavior, see below). |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. Sizing, full screen and the VAULT button come from the vault core. |
| **input** | Keyboard map `KM`, touch buttons via `hold()`, a tap on the canvas starts or unpauses. Keyboard and touch write `KB`, the controller writes `PAD`, and `frame()` combines them into `K` every frame. `edge` is true for one frame when fire is first pressed. |
| **update** | `world(dt)`: player, enemies, bullets, collisions, rescue, respawn, attack scheduling, stage clear. `update(dt)` switches between modes. |
| **controllers** | `pollPad()` calls `VC.poll()` every frame and combines every connected controller (`VC.anyPad()`, standard layout, radial dead zone 0.35, d-pad overrides the stick) into `PAD`: d-pad or left stick moves; A, X, Y, R1 or R2 fire (B too during play); B on the title goes back to the vault; Start starts or pauses; Select mutes (in the core). `rumble(ms, strength)` vibrates every connected controller. |
| **drawing** | `drawBeam()`, `hud()`, `title()`, `draw()` (clears the screen, calls `scene()`, then draws the controller message). |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC` for the shared core checks), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the Retro Vault lobby's live monitor: lines up under the nearest flying enemy and fires in bursts. It starts games and restarts them after game over. The core keeps it silent, ignores input and hides the page chrome; `saveHi()` saves nothing in preview mode. |
| loop | `frame()` uses `requestAnimationFrame` with `VC.dt(now)` (0–33 ms): it polls the controllers, runs `demo()` in preview mode, combines the inputs, updates and draws. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen portrait display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online (skipping the browser's own cache) and from the saved copy when offline. It looks in its own saved copy first and only clears its own old copies (`starswarm-…`), because it shares the site with the Retro Vault and the other games. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only starswarm`. Not needed by the game itself. |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from the player ship sprite by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `play` → `over` → `results` → `title`. `paused` is a separate flag that only applies during `play`.

### Enemy behavior (`e.state` in `upE`)
```
wait ─▶ path ─▶ toSlot ─▶ form ─▶ peel ─┬▶ dive ──(off bottom)──▶ return ─▶ form
                                        └▶ beamGo ─▶ beam ─┬▶ dive (no capture)
                                                           └▶ return (carrying the captured ship)
```
Bonus-stage enemies (`e.challenge`) are removed when their path ends. Overdrive raiders (`e.raider`) go `wait → path → peel → dive` and are removed when they fly off the bottom. Other enemy fields worth knowing: `captive` (carrying the player's ship), `capturing` (beam is pulling the ship up), `leader` and `off` (escort following a warden at an offset), `hadEsc` and `escKilled` (warden bonus), `fires` (y positions at which the enemy shoots).

### Player states (`P.state`)
`alive`, `captured` (being pulled up), `gone` (captured, waiting to respawn), `dead` (waiting to respawn). `P.dual` is true while flying two ships; the second ship is always 13 px to the right of `P.x`.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Entry speed / dive speed | `nextStage`: `eSpd=118+n*3; dSpd=105+n*4` | `n` = stage number, capped at 24 |
| Wave timing | `nextStage`: `lead+wi*2.1+j*.14` | 2.1 s between waves, 0.14 s between enemies |
| Attack interval | `world`: `Math.max(.45,2.1-stage*.1)` | 0.35 s when 6 or fewer enemies are left |
| Maximum enemies diving at once | `world`: `Math.min(2+(stage>>1),7)` | |
| Warden picked / beam chance | `world`: `Math.random()<.4`, `Math.random()<.6` | |
| Shots per dive | `startDive`: `.45+stage*.05`, `stage*.05` | |
| Enemy bullet speed | `bulletSpeed`: `125+Math.min(n,24)*4+over(n)*3` | 221 at stage 24, 257 from stage 36 |
| Overdrive (after stage 24) | `over(n)`, `OVER_CAP=12`, `raidersFor(n)=2*Math.ceil(over(n)/3)` | stops rising at stage 24 + 12 = 36; raise `OVER_CAP` to go further |
| Bonus-stage frequency | `nextStage`: `isChal=stage%4===0` | |
| Which wave plan | `planFor`: `PLANS[k%5]`, mirrored when `Math.floor(k/5)` is odd | `k` counts normal stages from 0 |
| Extra ships | `addScore` and `newGame` | 20,000, then every 70,000 |
| Starting spare ships | `newGame`: `lives=2` | |

### Adding things
- **New enemy type:** add a two-frame sprite (strings of palette letters, all rows the same length) to `SPR`, an entry in `PTS`, explosion colors in `boom()`, its weave settings in `startDive`, a letter for it in `TYPE`, and use it in `PLANS`.
- **New colors:** add a letter to `PAL`.
- **New entry path:** add control points next to `RA`…`RK` (keep every point above y 238), register it and its mirror in `PATH` and `MIRP`, and use its letter in `PLANS`.
- **New wave plan:** add an entry to `PLANS` that fills all 40 slots once. The layout checks in `tests/sim.js` confirm it does, that it arrives within 20 seconds and that its paths stay on screen.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js` at the top of the Retro Vault folder), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the vault-core checks, is the same in every game. **All 52 checks pass** (last run 2026-12-14; the suite ran 5 times in a row with every check passing):

| Check | Result |
|---|---|
| Soak test: a bot plays for 30 simulated minutes (≈27 games, reached stage 6, 1–6 bonus stages) with no runtime errors | PASS |
| Full cycle title → play → game over → results → title → new game repeats | PASS |
| Bonus stage (stage 4) is reached and completes | PASS |
| All 40 enemies reach formation (≈16.7 s after start, including the 3.6 s fanfare) | PASS |
| Layouts: all 5 wave plans fill the 40 formation slots exactly once, with the right enemy type in each | PASS |
| Layouts: stages 1–13 each bring 40 enemies, one per slot | PASS |
| Layouts: every layout is in formation within 20 s (slowest 14.7 s) | PASS |
| Layouts: entry paths stay on screen and above the player's row | PASS |
| Layouts: stage 1 keeps the classic opening | PASS |
| Layouts: the first 10 normal stages all use different layouts | PASS |
| Layouts: bonus stages take turns; at stages 4 and 8 all 40 fly through and leave (≈18.5 s) | PASS |
| Overdrive: raiders 0 / 2 / 4 / 6 / 8 / 8 / 8 at stages 24 / 25 / 28 / 31 / 34 / 36 / 60; bullet speed 221 / 224 / 257 / 257 at 24 / 25 / 36 / 60 (nothing rises after 36) | PASS |
| Overdrive: stage 25 brings 40 + 2 raiders, which dive once and leave without joining the formation | PASS |
| Overdrive: the formation still attacks as usual while raiders are around | PASS |
| Overdrive: stage 34 brings 8 raiders, each firing at most one shot, all gone by the end | PASS |
| Overdrive: enemy bullets fly at the stage's bullet speed (251 on stage 34) | PASS |
| Overdrive: a stage clears once the formation is gone, without shooting the raiders | PASS |
| Overdrive: bonus stages get no raiders | PASS |
| Overdrive: stage 35 fires no more than 1.6× the shots of stage 22 (same layout; measured about 1.1×) | PASS |
| A warden's tractor beam captures the player's ship | PASS |
| The next ship spawns after the capture | PASS |
| Shooting the diving warden frees the ship, which docks into the two-ship fighter | PASS |
| Controller: connecting shows CONTROLLER READY | PASS |
| Controller: Start begins a game from the title screen | PASS |
| Controller: d-pad left moves the ship | PASS |
| Controller: left stick moves the ship | PASS |
| Controller: small stick drift (0.2) is ignored | PASS |
| Controller: A button fires | PASS |
| Controller: Start pauses and resumes during play | PASS |
| Controller: Select / Share toggles sound | PASS |
| Controller: unplugging while holding a direction stops the ship | PASS |
| Controller: keyboard still works while a controller is connected | PASS |
| Vault core: M mutes, the setting is saved in the shared record (`retro-vault-settings`), and the next game starts muted | PASS |
| Vault core: Select on a controller unmutes and saves it | PASS |
| Vault core: two controllers are read separately (only controller 2 holds right) | PASS |
| Vault core: preview mode (`#preview`) starts playing by itself and ignores controllers | PASS |
| Vault core: preview mode saves nothing (no high score, no settings) | PASS |
| Vault core: the preview demo keeps playing for 5 minutes (about 88% of the time in play, restarting after game over) | PASS |
| Vault core: the preview demo scores points | PASS |
| Vault core: `#vault` turns on the vault button and the way back | PASS |
| Controls card (shared, 7 checks): rows for keyboard, controller and touch; shows by itself the first time with every keyboard control; the first key closes it and starts the game; not shown on the next visit; shown on pause (P TO PLAY ON) and hidden on resume; H pauses and shows it, H again plays on; a controller's Start pauses and switches it to controller buttons; never shown in preview mode | PASS |
| Score display (shared): with a 7-digit score and high score, both stay on screen and clear of all other text, on the title and in play  Before the 2026-12-14 fix the score was left-aligned and ran into the high score once it reached 5 digits; it is now right-aligned under 1UP and grows to the left. | PASS |
| Repeatable (shared): every run prints its seed, and the same seed plays the same 40-second demo twice, frame for frame | PASS |
| Wave names (new): every normal stage's banner shows its plan's name, mirrored plans end in II, bonus stages keep BONUS STAGE, and the longest name fits the screen | PASS |

The controller checks use a fake controller in the standard browser layout, not real hardware.

Moved to the shared vault core and the shared test harness on 2026-12-14 (Starswarm's tests used to patch the game's code to reach its state; they now use the same built-in test hook as every other game). The full suite then ran 3 times in a row with every check passing.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14):
- On emulated phone portrait (390 × 844) and landscape (844 × 390), a tablet (1024 × 768) and a desktop (1440 × 900), the screen fits the window. Touch buttons show only on the touch screens, don't cover the game and are big enough. Nothing scrolls sideways, a tap (or Space) starts the game, and there are no console errors.
- The preview demo runs in the lobby's live monitor, and `preview.png` was taken from it.

The full suite then ran 46 times in a row: one run reported a single failed check that couldn't be reproduced in the other 45 runs, so which check it was is unknown. If a check ever fails, rerun the suite and note which one.

**Varied wave layouts (2026-12-14):**
- **Found and fixed:** a flaky soak check, very likely the unexplained failure above. The simple test bot reaches a bonus stage in only about 1 game in 10, so roughly 1 soak in 16 never got there in 30 minutes and failed "bot reaches at least one bonus stage". It happened once in 5 runs here. Running the same bot 8 times on the old and the new version gave about the same results (stage 4 reached in 10.4% of games before, 9.1% after; stage 3 in 44% and 37%), so the new layouts aren't the cause. The soak now keeps playing, up to 90 simulated minutes, until a bonus stage is reached, rather than failing on bad luck.
- The new layout checks were shown to fail on a broken plan (a slot used twice) and on a path dipping into the player's row.

**Overdrive after stage 24 (2026-12-14):** the overdrive checks were shown to fail when the cap was raised and when raiders stayed instead of leaving. A headless-Chrome screenshot of stage 34 shows the formation attacking with raiders diving among them, drawn correctly.
- **Headless Chrome:** every entry path was drawn and looked at, and the plunge was widened after that review (its two mirror images overlapped). The game was also photographed mid-entry on stages 2 (PINCER), 3 (PLUNGE), 5 (ZIGZAG), 6 (SWOOP) and 8 (the new bonus layout), and each draws correctly.

Checked in a real Chrome window (desktop, served from localhost, 2026-12-13):
- Title screen and gameplay draw correctly: sprites, built-in font, starfield, top and bottom of the screen display; enemies fly in and form up; shooting scores; no console errors.
- The offline helper installs and saves all 7 files; the manifest and all icons load.
- With the local server stopped, reloading the page still opens the game from the saved copy.

Big-screen layout and Retro Vault (Chrome, 2026-12-13):
- In a 1440 × 722 window the game screen now fills the height (it was about 350 px wide; now about 510 px), touch buttons hidden, no console errors.
- Touch styles forced on in the desktop window: the ◀ ▶ buttons sit left of the screen and FIRE to the right.
- Opened from the vault lobby (locally and inside the claude.ai viewer): VAULT button shown, play works, back returns to the lobby with Starswarm highlighted.
- Offline helper fixed: it used to delete every other cache on the same site, which would have wiped the vault's and other games' offline copies. It now deletes only its own old versions; all three caches stay complete.

Also confirmed during development (by hand-written checks, not in the harness):
- A longer 40-minute soak run (32 games, best stage 10) had no errors.
- If the player dies while the rescued ship is coming down, it becomes a spare ship (lives went 1 → 2).
- Shooting a warden that carries a captured ship while it's in formation turns the ship hostile.
- Drawing code runs every frame without errors (against the fake canvas).

**Not yet tested** (the hands-on checklist is in the Retro Vault folder's `LATER.md`):
- A full play session by a person: difficulty, how the controls feel, and how the sounds feel. (The real-browser check above only covered loading, drawing and a few seconds of play.)
- A real physical controller (only the fake one in the harness), rumble, and whether a controller press alone is enough for the browser to start sound.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Controllers inside the claude.ai viewer.
- Touch controls on a real phone or tablet, and the page layout at different screen sizes.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Saving the high score in a real browser.
- A person playing past stage 10, including overdrive (stages 25–36): whether it feels a bit harder without being unfair. Only the test bot with an invincible ship has played those stages.
- A person playing the new wave layouts: whether some feel harder (PLUNGE brings the wardens first; ZIGZAG crosses the whole screen).

Run `node tests/sim.js` after any change. Each run prints its seed first; `SEED=<n> node tests/sim.js` replays that exact run (same bot moves, same enemies), so a failure that shows up once in 20 runs can be watched again. If you rename the internal variables the harness reads (`mode, stage, score, lives, shots, paused, muted, padMsg, P, E, rescue, stageT, startDive`) or the `function draw(){` line, update the hook in `boot()`.

---

## Future enhancements

**Gameplay**
- Speed up the opening formation (≈13 s of flying in is still on the slow side), or let early-arriving enemies start attacking before the last ones land.
- More wave plans for later stages (after stage 13 the 10 layouts repeat), or plans that mix shapes within one wave.
- More enemy types in later stages, for example ones that split in two, or a third enemy shape that joins wardens' dives.
- Wardens' escorts could follow the warden's exact path instead of trailing beside it.
- Captured ships could also shoot.
- Clawbugs could make a second loop near the bottom of a dive, and enemies a final "suicide" charge when few are left.
- A 2-player alternating mode (1UP / 2UP).
- Difficulty setting (easy / normal / hard) and adjustable starting ships.
- Continue screen on game over.

**Scoring and progress**
- Top-10 high-score table with 3-letter initials entry.
- Show bonus-stage hit count and the end-of-stage tally with a counting-up animation.
- Bigger score bonuses for shooting two-hit wardens while they dive with both escorts.

**Presentation**
- Demo/attract mode on the title screen (the game playing itself).
- Scrolling credits text and blinking "INSERT COIN"-style prompts.
- Warden hit flash and screen shake on player death.
- Optional CRT curvature/glow toggle.
- Background hum that speeds up as enemies are cleared.

**Controls and platforms**
- Button remapping screen for controllers, and support for a second controller.
- Drag-to-move on touch screens as an alternative to the buttons.
- Remappable keys.
- Volume slider instead of on/off.

**Code and testing**
- Split into `game.js`, `sprites.js`, `audio.js` once the file gets large.
- Add harness checks for the turned-ship case, extra-ship thresholds, pausing, and a bonus stage with all 40 hit.
