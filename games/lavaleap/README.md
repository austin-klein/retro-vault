# Lavaleap

An original arcade lane-crossing game in the style of 1980s lane-crossing games. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, setting, sprites, sounds, music, lane layout and on-screen wording are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/lavaleap/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`).
- **Run tests:** `node tests/sim.js` from this folder. It takes about 4 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Hop (one press = one hop; hold to keep hopping) | Arrow keys or WASD | D-pad or left stick | Tap the screen to hop forward, swipe to hop any way, or the ▲ ◀ ▼ ▶ buttons |
| Start / continue | Space or Enter | Start (Options), or A / B / X / Y | Tap the screen |
| Pause / resume (shows the controls card) | P (Esc also pauses) | Start (Options); a face button also resumes | **?** button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | **?** button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play:** the controls card, shared by every Retro Vault game, lists HOP (arrow keys, d-pad or stick, swipe) and, on touch screens, HOP FORWARD (tap), plus pause and sound, showing only the controls for what you're using (keyboard, controller or touch). It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button in the top bar. Any key, button or tap closes it and still does its usual job. Its rows are `controls` in the `vaultCore({...})` call.

Each new press is one hop, even a very quick tap. Holding a direction keeps hopping, about three hops a second. The newt can't hop down off the start ledge or sideways off the screen. There is no fire button. The game pauses itself when the browser window loses focus.

**Screen and buttons:** the game screen keeps its arcade shape and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The on-screen buttons appear only on touch screens: a four-way pad centred below the game in portrait, and beside it in landscape. The title screen shows the controls for whatever you're using (keyboard, controller or touch).

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" (with its number) appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START". The left stick ignores small drift (dead zone 0.35). With several controllers connected, any of them plays. If the controller supports rumble, it shakes when the newt is lost. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Lavaleap is a web app that can be installed: it gets its own icon, opens full screen and plays offline. Installing the **Retro Vault** instead (see `../README.md`) gives you every game at once.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (it's `lavaleap-v2` now) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).

---

## Features

### Game flow
- Title screen: LAVALEAP logo, "CROSS THE VOLCANO", a hopping newt, the score table (hop 10, cave 50, ember crystal 200, pup 200, all five caves 1000, time bonus), two hint lines, the start prompt, the extra-newt note and the controls.
- An original start tune with a bass line while the "LEVEL 1  GET SET!" banner shows (3.6 s); later newts start after 1 s and later levels after 2 s.
- Each level: get a newt into each of the five caves at the top. Fill all five and the next level starts with empty caves and faster lanes. Levels are endless; speeds stop rising at level 9.
- Losing the last newt: "GAME OVER", then a results screen (hops, caves filled, crystals, pups saved, final score, level reached), then back to the title.
- High scores: a top-5 table with 3-letter initials, shared with the lobby (the vault core's `VC.scores`, saved in `retro-vault-scores`): a top-5 score at game over opens the initials box (one-player scores only). New tables start empty, so the high score starts at 0.

### The screen, bottom to top
| Rows | What's there |
|---|---|
| Start ledge (row 12) | Safe. Every newt starts here, in the middle. |
| The mine (rows 11–7) | Five rail lanes of traffic. Touching anything is fatal, even in mid-hop. |
| Middle ledge (row 6) | Safe, except for the scorpion from level 2. |
| The lava river (rows 5–1) | Fatal to touch. Ride the slabs and crust plates across. |
| Cave wall (row 0) | Five caves. Hop into a free one; the rock between them is fatal. |

### Mine traffic
| Row | Hazard | Look | Direction, level-1 speed |
|---|---|---|---|
| 11 | Boulders (3) | Rolling grey rocks | Left, 22 px/s |
| 10 | Ore carts (3; 4 from level 3) | Rusty carts heaped with gold ore | Right, 30 px/s |
| 9 | Drill rigs (2; 3 from level 4) | Yellow rigs with a spinning drill | Left, 40 px/s |
| 8 | Steam crawler (1) | A small copper engine puffing steam, the fast one | Right, 78 px/s |
| 7 | Ore trains (2) | An engine pulling two glowing ore cars, 48 px long | Left, 32 px/s |

### The lava river
| Row | Platform | Direction, level-1 speed |
|---|---|---|
| 5 | Crust plates in threes (4 groups; one sinks, two from level 4) | Left, 24 px/s |
| 4 | Short basalt slabs, 40 px (3), where the lost pup rides | Right, 22 px/s |
| 3 | Crust plates in pairs (4 groups; one sinks, two from level 3) | Left, 34 px/s |
| 2 | Long basalt slabs, 88 px (3; 72 px from level 5) | Right, 44 px/s |
| 1 | Medium basalt slabs, 56 px (3; 48 px from level 5) | Left, 30 px/s |

- **Riding:** a newt on a platform moves with it, and a sideways hop on a platform keeps the platform's drift.
- **Lava:** landing or standing where there's no platform is fatal. So is being carried off the edge of the screen.
- **Sinking crusts:** a sinking group runs on a 5-second cycle: solid for 3 s, cracking (glowing cracks, shaking) for 0.8 s, under the lava for 1 s, then rising. Standing on it while it's under is fatal. Every crust row always keeps at least two groups that never sink.

### Caves, crystals and lava eels
- A cave counts if the newt lands within 8 px of its centre. A full cave, or the wall between caves, is fatal.
- Filling a cave scores 50 plus **10 for every half second left on the timer**, and a new newt starts at the bottom with a full timer. Filling all five scores 1000 more and ends the level.
- **Ember crystals** appear in a free cave every 5–9 s and stay 6 s, flashing for their last 1.5 s. Fill that cave while the crystal is there for +200.
- **Lava eels** (from level 2): every 3–6 s an eel's eyes glow in a free cave for 1.2 s (still safe), then its head comes out for 2.4 s. Hopping in while it's out is fatal.

### The lost pup
- A pink baby newt turns up every 8–14 s on a short slab in row 4 and wanders back and forth on it.
- Touch it while riding that row to pick it up. It rides on your newt's back; bring it into any cave for +200. If your newt is lost, so is the pup.

### The scorpion
- From level 2, a scorpion crawls across the middle ledge every 3–7 s, from a random side. Touching it is fatal.

### Player
- One hop = one row (16 px) or 16 px sideways, taking 0.12 s. Holding a direction repeats every 0.3 s.
- The timer is 40 s on level 1, 2 s less each level, never below 30 s. Running out is fatal; the bar turns yellow at half and red at a fifth, and ticks in the last 8 s.
- 10 points for every hop onto a row this newt hasn't reached yet.
- Start with 4 newts (1 playing + 3 spares). One **extra newt** at 10000 points.
- Lost newts: squashed flat by traffic or the scorpion; charred in a puff of steam by lava, the edge, the wall, an eel or the timer. A spare starts after 1.6 s; the lanes keep moving.

### Presentation
- 224 × 288 portrait screen, scaled to the largest size that fits the window, drawn at 2–6× resolution to match so pixel art and text stay sharp.
- A volcano rim with stalactites, a cave wall, a flowing lava river (shimmering streaks drift with the current), rail tracks with sleepers, and basalt ledges, drawn once into an offscreen image except the lava. Embers drift up the screen.
- Newts sit facing out of filled caves and wiggle when the level is cleared. Floating scores, sparks, a 1UP/score/HIGH SCORE/LEVEL display, spare newts and the timer bar.
- Cabinet page: a thin dark-red marquee strip (VAULT, SOUND, FULL buttons) over a deep red-brown cabinet; touch buttons only on touch screens.

### Sound (all generated by Web Audio; there are no audio files)
Hop blip, cave fanfare, crystal chime and crystal appearing, pup chirp, sizzle (lava) and squash (traffic) with falling tunes, extra newt, level clear, timer ticks, a looping bass line with lava blubs during play, and an original start tune with a bass line. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W=224, H=288`, `S` (render scale, set by `fit()`), `TICK=1/60`, `RH=16` (row height), `OY=40` (top of row 0), `START=12`, `LEDGE=6`, `HOP=.12`, `REPEAT=.18`, `SINK=5`, `CAVEX` (cave centres), `rowY()`, `isLava()`, `isMine()` |
| **lanes** | `LANE_DEFS` (one entry per moving row), `speedMult()`, `laneSpec()` (per-level changes), `buildLanes()`, `xOf()` (an object's left edge now or `dt` seconds ahead), `sinkState()`, `platAt()`, `hitAt()` |
| **pixel sprites** | `mk()`, `NEWT` (two frames), `PUP`, `CART`, `DRILL`, `CRAWL`, `ENGINE`, `SCORP`, `EEL`, `CRYSTAL`, `CRUST`, `BOULDER` (made in code), `SPR`, `spr()` (with rotation and mirror), `txt()`, `renderBG()` → `BG` |
| **vault core** | The shared Retro Vault core, identical in every game (edit `tools/vault-core.js` at the top of the Retro Vault folder, never this copy), configured once as `const VC=vaultCore({...})`. It provides: the shared settings record (`retro-vault-settings`: the sound setting, shared with the lobby and every game), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`, 0–33 ms). |
| **sound** | `tone()`, `noise()`, `melody()`, the `SFX` object with one function per sound, and `BASS` (the play loop). |
| **game state** | `mode`, `act` (inside a game: `ready`, `go`, `dead`, `clear`), `level`, `LT` (lane clock), `timeLeft`, `caves`, `crystal`, `eel`, `scorp`, `pup`, `P` (the newt), `stats`; `timeMax()`, `newGame()`, `nextLevel()`, `newNewt()`, `addScore()`, `die(cause)` |
| **the newt** | `hop(d)`, `land()`, `playerStep()` (hop motion, riding, input), `hazards()` |
| **caves, crystals, eels** | `reachCave()`, `cavesStep()`, `freeCaves()` |
| **scorpion and lost pup** | `scorpStep()`, `scorpHit()`, `pupStep()`, `pupX()` |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. Sizing, full screen and the VAULT button come from the vault core. |
| **input** | Keyboard map `KM`, touch pad via `hold()`, taps and swipes on the canvas. Keyboard and touch write `KB`, the controller writes `PAD`, and the loop's `step` combines them into `K` every frame. `tapWant` holds the next hop from a key press, button press, tap or swipe, so a press that comes and goes between frames still counts. `edge` is true for one frame when a start button is first pressed. |
| **controllers** | `pollPad()` calls `VC.poll()` every frame and combines every connected controller (`VC.anyPad()`, standard layout, radial dead zone 0.35, d-pad overrides the stick) into `PAD`: each new d-pad or stick push is one hop (`tapWant`), holding repeats; the face buttons start the game and resume from pause; B on the title goes back to the vault; Start starts or pauses; Select mutes (in the core). `rumble(ms, strength)` vibrates every connected controller. |
| **update** | `lanesStep()` moves every lane; `play(dt)`: timer, caves, scorpion, pup, newt, hazards, music; `world(dt)` runs the `act` sequence; `update(dt)` switches between modes and runs `world` in fixed 1/60 s ticks. |
| **drawing** | `drawLava()`, `drawSlab()`, `drawCrust()`, `drawObj()`, `drawCaves()`, `drawNewt()`, `hud()`, `title()`, `results()`, `drawEmbers()`, `banner()`, `draw()`, `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC` for the shared core checks), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the Retro Vault lobby's live monitor: looks ahead before every hop (mine traffic, platforms, sinking crusts, the scorpion and its own drift) and only hops where it stays safe. It starts games and restarts them after game over. The core keeps it silent, ignores input and hides the page chrome; the core saves no scores in preview mode. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, combines the inputs and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen portrait display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online (skipping the browser's own cache) and from the saved copy when offline. It looks in its own saved copy first and only clears its own old copies (`lavaleap-…`), because it shares the site with the Retro Vault and the other games. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only lavaleap`. Not needed by the game itself. |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from the newt sprite by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `play` → `over` → `results` → `title`. `paused` is a separate flag that only applies during `play`. Inside `play`, `act` runs `ready` → `go` → `dead` (back to `ready`, or game over) or `clear` → next level's `ready`.

### Newt behavior (`P.state`, `P.hop` in `playerStep`)
```
alive, sitting ──(press)──▶ hopping (P.hop counts down 0.12 s) ──▶ land():
   row 0 ──▶ reachCave(): fill a cave (new newt at the bottom) | wall / taken / eel ──▶ dead
   lava row with no platform ──▶ dead ('lava')
   otherwise ──▶ alive, sitting (riding if on a platform)
alive ──(traffic, scorpion, lava, edge, timer)──▶ dead ──(1.6 s)──▶ new newt, or game over
last cave filled ──▶ home (hidden) while act = 'clear'
```
Other newt fields: `row`, `dir`, `best` (furthest row this newt reached, for the 10-point hops), `carry` (drift during a sideways hop on a platform), `pup`, `cause` (why it was lost).

### Lane objects (`lanes[row].objs`)
Each object has `p` (its place on the lane's loop of length `L`), `w`, `k` (kind), `sink` and `ph` (its sinking phase). `xOf()` turns `p` into a screen x, so the bot and the tests can predict any object's position ahead of time.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Lane layout and speeds | `LANE_DEFS` | see the tables above |
| Speed rise per level | `speedMult()` | +10% per level, at most +75% |
| Extra vehicles, more sinkers, shorter slabs | `laneSpec()` | from levels 3, 4 and 5 |
| Timer | `timeMax()` | `Math.max(30,42-2*level)` s |
| Sinking cycle | `sinkState()` | solid 3 s, cracking 0.8 s, under 1 s, rising 0.2 s |
| Hop time and hold repeat | `HOP`, `REPEAT` | 0.12 s, 0.18 s after landing |
| Lava eels | `cavesStep`: `level<2` | from level 2; peek 1.2 s, out 2.4 s, every 3–6 s |
| Scorpion | `scorpStep`, `scorpV()` | from level 2, 16 px/s × `speedMult` |
| Crystal / pup timing | `cavesStep`, `pupStep` | crystal every 5–9 s for 6 s; pup every 8–14 s |
| Cave bonus | `reachCave` | 50 + 10 per half second left; crystal and pup +200 each; all five +1000 |
| Extra life | `addScore` | once, at 10000 |
| Starting spares | `newGame`: `lives=3` | |

### Adding things
- **New lane or hazard:** add an entry to `LANE_DEFS`, a sprite to `SPR`, and a branch in `drawObj()`. Mine rows use `hitAt()`; lava rows use `platAt()`. Run the tests: the lane checks catch overlaps and gaps that are too wide or too narrow.
- **New level rule:** add a line to `laneSpec()`.
- **New colors:** add a letter to a sprite's colour map (or `PAL`).
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js` at the top of the Retro Vault folder), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the vault-core checks, is the same in every game. **All 73 checks pass** (last run 2026-12-14):

| Check | Result |
|---|---|
| Soak test: a look-ahead bot (predicts traffic, platforms, sinking crusts and the scorpion before each hop) plays 30 simulated minutes with no runtime errors (9–11 games, best level 4–6, 19–23 levels cleared per run) | PASS |
| Games end and new ones start; the bot fills all five caves at least once | PASS |
| Full cycle title → play → game over → results → title → new game | PASS |
| Lanes, levels 1–15: vehicles never overlap and always leave at least 52 px; no lava gap wider than 66 px; every lava row keeps two platforms that never sink; speeds stop at +75% | PASS |
| Riding: a slab carries the newt at its own speed, and a sideways hop keeps the drift | PASS |
| Lava: standing in lava, riding off the screen edge, and a sinking crust going under are all fatal; a crust that doesn't sink stays safe; one sinking group per crust row on level 1 | PASS |
| Traffic: an ore cart hits the newt; an empty row is safe; the newt can be hit in mid-hop | PASS |
| Caves: filling one scores 10 + 50 + the time bonus and starts a new newt with a full timer; the wall and a full cave are fatal; the fifth cave gives +1000 and starts level 2 with empty caves; an ember crystal adds 200 | PASS |
| Lava eels: none on level 1; fatal when out; safe while only peeking; they appear on level 2 | PASS |
| Lost pup: picked up by touching it, +200 when brought home, lost with the newt, turns up within 30 s | PASS |
| Scorpion: none on level 1; on level 2 it crawls along the ledge and stings | PASS |
| Timer: running out costs the newt; the spare starts at the bottom with a full timer | PASS |
| Scoring: 10 points only for rows not reached before; no hopping down off the start ledge; sideways hops stop at the edge | PASS |
| One extra newt at 10000, and only one; lanes 40% faster on level 5 | PASS |
| A quick key tap between two frames still makes a hop | PASS |
| Controller: connecting shows CONTROLLER READY; Start begins a game; play begins after GET SET | PASS |
| Controller: d-pad up hops forward; left stick hops 16 px left; small stick drift (0.2) is ignored; holding the d-pad keeps hopping (4 hops in 1 s) | PASS |
| Controller: Start pauses and resumes; Select toggles sound; unplugging while holding a direction releases it; keyboard still works alongside | PASS |
| Vault core: M mutes, the setting is saved in the shared record (`retro-vault-settings`), and the next game starts muted | PASS |
| Vault core: Select on a controller unmutes and saves it | PASS |
| Vault core: two controllers are read separately (only controller 2 holds right) | PASS |
| Vault core: preview mode (`#preview`) starts playing by itself and ignores controllers | PASS |
| Vault core: preview mode saves nothing (no high score, no settings) | PASS |
| Vault core: the preview demo keeps playing for 5 minutes (about 98% of the time in play, restarting after game over) | PASS |
| Vault core: the preview demo scores points | PASS |
| Vault core: `#vault` turns on the vault button and the way back | PASS |
| Controls card (shared, 7 checks): rows for keyboard, controller and touch; shows by itself the first time with every keyboard control; the first key closes it and starts the game; not shown on the next visit; shown on pause (P TO PLAY ON) and hidden on resume; H pauses and shows it, H again plays on; a controller's Start pauses and switches it to controller buttons; never shown in preview mode | PASS |
| Score display (shared): with a 7-digit score and high score, both stay on screen and clear of all other text, on the title and in play | PASS |
| Repeatable (shared): every run prints its seed, and the same seed plays the same 40-second demo twice, frame for frame | PASS |

The controller checks use a fake controller in the standard browser layout, not real hardware. The full suite ran 5 times in a row with every check passing, and once more in the vault sync. Over a 30-minute bot run, almost every lost newt was lava (35 of 36) and none ran out of time, so the timer isn't too tight.

Moved to the shared vault core and the shared test harness on 2026-12-14. The full suite then ran 3 times in a row with every check passing.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14):
- On emulated phone portrait (390 × 844) and landscape (844 × 390), a tablet (1024 × 768) and a desktop (1440 × 900), the screen fits the window. Touch buttons show only on the touch screens, don't cover the game and are big enough. Nothing scrolls sideways, a tap (or Space) starts the game, and there are no console errors.
- The preview demo runs in the lobby's live monitor, and `preview.png` was taken from it.

Checked in a real Chrome window (desktop, served from localhost, 2026-12-13):
- Launched from the Retro Vault lobby (the new Lavaleap cabinet shows its icon, pitch and high score). Title screen and gameplay draw correctly: volcano rim, caves, flowing lava, slabs, crust plates, all five kinds of mine traffic, spare newts, timer bar. No console errors.
- Hopping with the arrow keys, scoring 10 per new row, and a drill rig squashing the newt.
- Esc on the title screen returns to the lobby with Lavaleap highlighted.
- Touch layouts (touch styles forced on, phone-sized frames): 390 × 700 portrait has a centred four-way pad below the screen; 844 × 390 landscape has the pad beside it.
- The offline helper saves all 7 files, alongside the vault's 32; the manifest and icons load. With the local server stopped, the lobby, Lavaleap and Glowbug still open and play.

Fixed during the real-browser check:
- "GET SET!" was drawn on top of the newt on the start ledge; it's now part of the LEVEL banner on the middle ledge.
- With the server stopped, Lavaleap opened an older copy of itself: the offline helper's fallback searched every saved copy on the site, and the vault's older copy of the same page was found first. Every offline helper now looks in its own saved copy first. The same fix went into Starswarm, Hivefall, Glowbug, the vault and the skill's templates.

**Not yet tested** (the hands-on checklist is in the Retro Vault folder's `LATER.md`):
- A full play session by a person: difficulty, how the hopping feels, and how the sounds and music feel.
- A real physical controller (only the fake one in the harness), rumble, and whether a controller press alone is enough for the browser to start sound.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Touch controls, taps and swipes on a real phone or tablet.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in a real browser (only the shared checks in Node and the lobby's browser check have run).
- Levels past 6 (the bot's best), and the eels, scorpion, crystals and pup in a browser (they've only been checked by the tests).

Run `node tests/sim.js` after any change. Each run prints its seed first; `SEED=<n> node tests/sim.js` replays that exact run (same bot moves, same enemies), so a failure that shows up once in 20 runs can be watched again. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- A lava serpent that slides along the long slabs (fatal to its head), and a magma fish that leaps out of row 3 now and then.
- Diagonal hops with a stick, as an option.
- A two-player alternating mode.
- A "night shift" variant every few levels with darker lanes lit only by the carts' lamps.

**Scoring and progress**
- Top-10 high-score table with 3-letter initials.
- An end-of-level tally showing the time bonus for each cave.

**Presentation**
- A short animation of the newt cooling off in its cave, and steam rising off the lava when a crust sinks.
- Sparks under the train wheels and dust behind the boulders.

**Controls and platforms**
- Button remapping screen for controllers, and support for a second controller.
- An option to turn hold-to-repeat off.
- Volume slider instead of on/off.

**Code and testing**
- Harness checks for the timer warning, the crystal timing and every death animation.
- Watch a level 7+ game, the eels and the scorpion in a real browser.
