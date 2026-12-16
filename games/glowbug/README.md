# Glowbug

An original arcade maze chase in the style of 1980s maze games like Pac-Man. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music, maze layout, interlude and on-screen wording are all original designs, not copies of Pac-Man's. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **In the Retro Vault:** https://claude.ai/artifact/MfF8WvQDYPyfKbyis6YB5M (the lobby with every game; the same files are in `../`).
- **Hosted copy:** https://claude.ai/artifact/PBGfc5xWa1Akcv6MPatnGM (private to you until you share it). After editing the files, republish them to update this copy.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 2 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Steer (held, tapped or swiped; taken at the next opening) | Arrow keys or WASD | D-pad or left stick | Swipe on the screen, or the ▲ ◀ ▼ ▶ buttons |
| Start / continue | Space or Enter | Start (Options), or A / B / X / Y | Tap the screen |
| Pause / resume (shows the controls card) | P (Esc also pauses) | Start (Options); a face button also resumes | **?** button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | **?** button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play:** the controls card, shared by every Retro Vault game, lists STEER (arrow keys, d-pad or stick, swipe), plus pause and sound, showing only the controls for what you're using (keyboard, controller or touch). It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button in the top bar. Any key, button or tap closes it and still does its usual job. Its rows are `controls` in the `vaultCore({...})` call.

The glowbug keeps flying in its direction until it meets a hedge. A direction you press (even a quick tap), hold or swipe is remembered and taken at the next opening; the opposite direction turns you around at once. There is no fire button. The game pauses itself when the browser window loses focus.

**Screen and buttons:** the game screen keeps its arcade shape and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The on-screen buttons appear only on touch screens: a four-way pad centred below the game in portrait, and beside it in landscape. The title screen shows the controls for whatever you're using (keyboard, controller or touch).

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" (with its number) appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START". The left stick ignores small drift (dead zone 0.35). With several controllers connected, any of them plays. If the controller supports rumble, it shakes when a spider catches you. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Glowbug is a web app that can be installed: it gets its own icon, opens full screen and plays offline. Installing the **Retro Vault** instead (see `../README.md`) gives you every game at once.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (it's `glowbug-v3` now) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **The claude.ai hosted copy** plays in the browser, but its viewer doesn't allow the offline helper or full screen, so it can't be installed as an offline app from there. Controllers haven't been checked inside that viewer.

---

## Features

### Game flow
- Title screen: GLOWBUG logo, a glowbug flying back and forth, the four spiders with their names and natures, the points table (seed 10, sunberry 50, dazzled spiders 200–1600), two hint lines, the start prompt, the extra-bug note and the controls.
- An original start tune with a bass line while "GET SET!" shows (4.3 s); later lives and levels start after 2 s.
- Endless levels. Each one refills the same maze; speeds, dazzle time, spider release and Snapper's hunger change with the level (see the difficulty table).
- After levels 2, 5, 9 and 13: an 8-second **interlude**, an original skit in which Snapper chases the glowbug, the glowbug flares, and Snapper flees and ends up hanging in its own web ("ALL TANGLED UP!").
- Losing the last glowbug: "GAME OVER", then a results screen (glow seeds, spiders eaten, treats, final score, level reached), then back to the title.
- High score saved in the browser's `localStorage` under the key `glowbug-hi` (starting high score 10000). If storage is unavailable, the game still runs.

### The spiders
| Spider (index in `G`) | Look | How it hunts (chase phase) | Scatter corner |
|---|---|---|---|
| Snapper (0) | Rose-red, chevron marking | Straight at the glowbug's tile | Top right |
| Lurk (1) | Teal, striped | 4 tiles ahead of the glowbug, to cut it off | Top left |
| Tangle (2) | Violet, spotted | Takes the point 2 tiles ahead of the glowbug and doubles the line from Snapper to it, so it closes in from the other side | Bottom right |
| Mope (3) | Sandy tan, sleepy eyelids | Chases while more than 8 tiles away; once closer, loses interest and wanders to its corner | Bottom left |

Each spider has two leg frames and eyes that look where it's heading. Dazzled spiders turn dark blue with a wobbly mouth and flash white for their last 2 seconds; eaten spiders become a spinning silk web ball.

### The maze
- **Three gardens** take turns, three levels each: levels 1–3 the green garden, 4–6 the blue garden, 7–9 the violet garden, then round again (`mazeFor`). All are original layouts of 28 × 31 tiles of 8 px, mirror-symmetrical, with 4 sunberries each and 246, 260 and 268 glow seeds. They share the burrow and the rows around it, so the spiders, treats and tunnel work the same everywhere.
- The **burrow** (the spiders' home) sits in the middle with a silk gate on top. The glowbug can't pass the gate.
- **Tunnel:** the row through the middle of the maze runs off both edges. Leaving one side brings you in on the other. Spiders slow to about half speed in the tunnel.
- Checked by the tests for every garden: every seed reachable, no dead ends, every corridor one tile wide, symmetrical.

### Scatter and chase
- The spiders alternate between **scatter** (each heads for its own corner) and **chase** (each uses its own target). Level 1: scatter 7 s, chase 20 s, scatter 7 s, chase 20 s, scatter 5 s, chase 20 s, scatter 5 s, then chase for good. Levels 2–4 and 5+ have shorter final scatters (see `phases()`).
- At each switch, every roaming spider turns straight around.
- At each tile centre a spider picks the open direction (never straight back) whose next tile is closest to its target, preferring up, left, down, right on ties.

### Sunberries and dazzled spiders
- Eating a sunberry (50 points) **dazzles every spider**, including those still in the burrow, for 6 s on level 1, getting shorter on later levels (`FRIGHT`), down to none from level 17 except level 18. Roaming spiders turn around at once.
- Dazzled spiders wander randomly and move at about two-thirds of normal speed.
- Eating dazzled spiders scores **200, 400, 800, then 1600** for each sunberry; the count restarts with every sunberry. The game pauses for 0.6 s while the score shows.
- An eaten spider becomes a web ball, rolls home at double speed, drops through the gate, recovers and comes straight back out.

### Leaving the burrow
- Snapper starts outside. On level 1, Lurk leaves at once, Tangle after 30 seeds and Mope after 60 more; on level 2 Mope waits for 50; from level 3 they all leave at once.
- If you stop eating seeds for 4 s (3 s from level 5), the next spider comes out anyway.
- After you lose a life, they come out after 7, 17 and 32 seeds instead.

### Snapper gets hungry
- When few seeds are left, Snapper speeds up (by 5% of full speed, then 10%) and chases even during scatter: at 20 and then 10 seeds left on levels 1–2, rising to 60 and 30 seeds on later levels (`hungry1()`, `hungry2()`).

### Garden treats
- After the 70th and 170th seed of a level, a treat appears just below the burrow for 9–10 s.
- Acorn 100 (level 1), raspberry 300 (2), toadstool 500 (3–4), pinecone 700 (5–6), honeycomb 1000 (7–8), dewdrop 2000 (9–10), lantern 3000 (11–12), moonstone 5000 (13+).
- The bottom-right corner shows the treats of the last 7 levels.

### Player
- The glowbug moves at 61 px/s on level 1 (68 on levels 2–4, 76 from level 5), a little faster while spiders are dazzled, on a 224 × 288 screen.
- **Cornering:** a turn pressed up to 3 px before (or just after) a junction is taken at once, and the glowbug cuts the corner diagonally, sliding back onto the path a few frames later (`cornerTurn`, `slide`). Fast play feels smooth, and it's a little quicker round corners than the spiders, who never cut them.
- Start with 3 glowbugs (1 playing + 2 spares). One **extra bug** at 10000 points.
- Caught by a spider: the glowbug fades out in sparks, then a spare starts from the middle again after 2.4 s. Eaten seeds stay eaten.

### Presentation
- 224 × 288 portrait screen, scaled to the largest size that fits the window, drawn at 2–6× resolution to match so pixel art and text stay sharp.
- Hedges drawn once into an offscreen image with leafy speckles and lit/shaded edges; the burrow is blue-grey stone with a silk gate. The maze flashes white when cleared.
- The glowbug has a pulsing glow halo and flapping wings. Sunberries blink. Sparks when a spider is eaten, a treat is eaten or the glowbug is caught; a ring when a sunberry is eaten.
- Floating scores for spiders, treats and "EXTRA BUG". Blinking 1UP and score, HIGH SCORE, spare glowbugs and recent treats at the bottom.
- Cabinet page: a thin violet marquee strip (VAULT, SOUND, FULL buttons) over a deep green cabinet; touch buttons only on touch screens.

### Sound (all generated by Web Audio; there are no audio files)
Two-note seed chirps, sunberry arpeggio, a soft background pulse that rises in pitch and speeds up as the maze empties, a woozy pulse while spiders are dazzled, quick ticks while a web ball rolls home, spider eaten, treat eaten, caught, extra bug, maze cleared, the interlude's flare and boing, and an original start tune with a bass line. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W=224, H=288`, `S` (render scale, set by `fit()`), `TICK=1/60`, `TS=8` (tile size), `MW=28, MH=31` (maze size), `OY=24` (maze top), `V=76` (full speed in px/s), `TUN=14` (tunnel row), `DX/DY/ROT` (directions 0 up, 1 left, 2 down, 3 right) |
| **the maze** | `MAZE` strings (`#` hedge, `.` seed, `o` sunberry, space open, `-` gate, `H` burrow), `cell()`, `open()`, `tx()/ty()` (pixel → tile), `cxOf()/cyOf()` (tile → centre), `dots` and `fillDots()` |
| **pixel sprites** | `mk()`, `BUG` (glowbug), `SPI` + `MARKS` (spiders), `CAST` (names, colours, corners, burrow spots), `WEB`, `BERRY`, `TREATS`, `SPR`, `spr()`, `txt()`, `renderMaze()` → `MAZE_IMG` / `MAZE_FLASH` |
| **vault core** | The shared Retro Vault core, identical in every game (edit `tools/vault-core.js` at the top of the Retro Vault folder, never this copy), configured once as `const VC=vaultCore({...})`. It provides: the shared settings record (`retro-vault-settings`: the sound setting, shared with the lobby and every game), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`, 0–33 ms). |
| **sound** | `tone()`, `noise()`, `melody()` and the `SFX` object with one function per sound. |
| **game state** | `mode`, `act` (inside a game: `ready`, `go`, `dead`, `clear`, `inter`), `level`, `phaseI/phaseT`, `fright`, `chain`, `freeze`, `treat`, `P` (glowbug), `G` (spiders); level tables `spd()`, `FRIGHT`, `phases()`, `houseLimit()`, `hungry1/2()`, `treatFor()`; `newGame()`, `nextLevel()`, `resetActors()`, `killPlayer()`, `addScore()` |
| **movement on the tile grid** | `move(e, dist, turn)` walks an actor along corridor centre lines and calls `turn` at each tile centre; `playerTurn()`, `playerStep()` |
| **the spiders** | `target(g)` (each spider's target tile), `ghostSpeed(g)`, `ghostTurn(g)`, `ghostStep(g)`, `releaseCheck()` |
| **eating, power, treats** | `eatAt(c, r)`, `power()`, `collide()` |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. Sizing, full screen and the VAULT button come from the vault core. |
| **input** | Keyboard map `KM`, touch pad via `hold()`, swipes on the canvas, a tap starts or unpauses. Keyboard and touch write `KB`, the controller writes `PAD`, and `frame()` combines them into `K` every frame. `tapWant` remembers a tap or swipe that came and went between frames. `edge` is true for one frame when a start button is first pressed. |
| **controllers** | `pollPad()` calls `VC.poll()` every frame and combines every connected controller (`VC.anyPad()`, standard layout, radial dead zone 0.35, d-pad overrides the stick) into `PAD`: d-pad or left stick steers; the face buttons start the game and resume from pause; B on the title goes back to the vault; Start starts or pauses; Select mutes (in the core). `rumble(ms, strength)` vibrates every connected controller. |
| **update** | `play(dt)`: dazzle and phase timers, burrow release, glowbug, collisions, spiders, treat, background sound. `world(dt)` runs the `act` sequence (ready → go → dead/clear → interlude). `update(dt)` switches between modes and runs `world` in fixed 1/60 s ticks. |
| **drawing** | `bugAt()`, `spiderAt()`, `hud()`, `title()`, `results()`, `interlude(t)`, `draw()` and `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC` for the shared core checks), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the Retro Vault lobby's live monitor: searches the maze (breadth first) for the nearest seed or dazzled spider, treating tiles near a dangerous spider as blocked. It starts games and restarts them after game over. The core keeps it silent, ignores input and hides the page chrome; `saveHi()` saves nothing in preview mode. |
| loop | `frame()` uses `requestAnimationFrame` with `VC.dt(now)` (0–33 ms): it polls the controllers, runs `demo()` in preview mode, combines the inputs, updates and draws. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen portrait display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. It looks in its own saved copy first and only clears its own old copies (`glowbug-…`), because it shares the site with the Retro Vault and the other games. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only glowbug`. Not needed by the game itself. |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from the glowbug sprite by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `play` → `over` → `results` → `title`. `paused` is a separate flag that only applies during `play`. Inside `play`, `act` runs `ready` → `go` → `dead` (back to `ready`, or game over) or `clear` → (`inter` after levels 2, 5, 9, 13) → next level's `ready`.

### Spider behavior (`g.state` in `ghostStep`)
```
house ──(seed count or idle timer: releaseCheck)──▶ leave ──(through the gate)──▶ roam
roam ──(touched while dazzled)──▶ eaten (web ball, heads for the tile above the gate)
eaten ──(reaches it)──▶ enter (drops into the burrow) ──▶ leave ──▶ roam
roam: scatter/chase targets from target(); g.fright = dazzled (random turns, slower)
```
Spider fields: `i` (which spider), `x`, `y`, `dir`, `state`, `fright`, `anim`, `bob` (bobbing in the burrow), `hideT` (hidden while its score shows).

### Player states (`P.state`)
`alive` or `dead` (fading out; `P.t` counts up). `P.dir` is the current direction, `P.want` the queued one, `P.moving` is false while stopped at a hedge.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Speeds by level | `spd(n)` | glowbug 0.8 / 0.9 / 1.0 × 76 px/s; spiders 0.75 / 0.85 / 0.95; dazzled 0.5–0.6; tunnel 0.4–0.5 |
| Dazzle time | `FRIGHT` | 6, 5, 4, 3, 2.5, 5, 2, 2, 1.5, 4, 2, 1.5, 1, 3, 1, 1, 0, 1 s; 0 after level 18 |
| Scatter/chase timing | `phases(n)` | level 1: 7/20/7/20/5/20/5/forever |
| Burrow release | `houseLimit(n)`, `releaseCheck`: `level<5?4:3` | 0/0/30/60 seeds on level 1; idle 4 s |
| Snapper's hunger | `hungry1()` | 20 seeds left on levels 1–2, +10 every 2 levels, max 60 |
| Spider points | `collide`: `200<<chain` | 200, 400, 800, 1600 |
| Treat timing | `eatAt`: `dotsEaten===70||dotsEaten===170`, `rnd(9,10)` | after 70 and 170 seeds, for 9–10 s |
| Interludes | `INTER` | after levels 2, 5, 9, 13 |
| Extra life | `addScore` | once, at 10000 |
| Starting spares | `newGame`: `lives=2` | |

### Adding things
- **New maze:** replace the `MAZE` strings (keep 28 × 31, the burrow at rows 12–16 columns 10–17, the gate at row 12 columns 13–14, the tunnel on row 14). Run the tests: the maze checks confirm it's fair.
- **New spider:** add a `CAST` entry, a `MARKS` pattern, a branch in `target()` and an entry in `houseLimit()`.
- **New treat:** add to `TREATS` (sprite rows, colours, points) and extend `treatFor()`.
- **New colors:** add a letter to a sprite's colour map (or `PAL`).
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js` at the top of the Retro Vault folder), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the vault-core checks, is the same in every game. **All 84 checks pass** (last run 2026-12-14):

| Check | Result |
|---|---|
| Soak test: a path-finding bot (heads for the nearest seed, avoids spiders, chases dazzled ones) plays 30 simulated minutes with no runtime errors (10–15 games, best level 4–5, 17–23 mazes cleared per run) | PASS |
| Games end and new ones start; the bot clears at least one maze | PASS |
| Full cycle title → play → game over → results → title → new game | PASS |
| Maze: all 250 seeds and sunberries reachable; no dead ends; every corridor one tile wide; symmetrical, tunnel open at both edges | PASS |
| Sunberry: dazzles every spider (including those in the burrow), roaming spiders turn around, worth 50, wears off after 6 s on level 1 | PASS |
| Eating dazzled spiders scores 200, 400, 800, 1600; an eaten spider becomes a web ball, rolls home, recovers and comes back out | PASS |
| Targeting: Snapper aims at the glowbug, Lurk 4 tiles ahead, Tangle at the mirrored point, Mope chases from afar and retreats when close; four different scatter corners | PASS |
| Scatter → chase after 7 s, and spiders reverse at the switch | PASS |
| Eating the last seed starts level 2 with a full maze; an interlude plays between levels 2 and 3 | PASS |
| Tunnel wraps the glowbug to the other side; spiders slow in the tunnel (30 vs 57 px/s) | PASS |
| A treat appears after the 70th seed and scores 100 on level 1 | PASS |
| A spider catching the glowbug costs a life and a spare starts again | PASS |
| The glowbug stops at hedges and can't pass the burrow gate | PASS |
| Burrow release: Lurk leaves at once, Tangle waits until its 30th seed | PASS |
| Snapper speeds up at 20 and then 10 seeds left | PASS |
| One extra bug at 10000, and only one | PASS |
| A quick key tap between two frames still queues the turn | PASS |
| Controller: connecting shows CONTROLLER READY; Start begins a game; the glowbug sets off after GET SET | PASS |
| Controller: d-pad right turns it around; left stick turns it back; small stick drift (0.2) is ignored; d-pad up queues a turn | PASS |
| Controller: Start pauses and resumes; Select toggles sound; unplugging while holding a direction releases it; keyboard still works alongside | PASS |
| Vault core: M mutes, the setting is saved in the shared record (`retro-vault-settings`), and the next game starts muted | PASS |
| Vault core: Select on a controller unmutes and saves it | PASS |
| Vault core: two controllers are read separately (only controller 2 holds right) | PASS |
| Vault core: preview mode (`#preview`) starts playing by itself and ignores controllers | PASS |
| Vault core: preview mode saves nothing (no high score, no settings) | PASS |
| Vault core: the preview demo keeps playing for 5 minutes (about 96% of the time in play, restarting after game over) | PASS |
| Vault core: the preview demo scores points | PASS |
| Vault core: `#vault` turns on the vault button and the way back | PASS |
| Controls card (shared, 7 checks): rows for keyboard, controller and touch; shows by itself the first time with every keyboard control; the first key closes it and starts the game; not shown on the next visit; shown on pause (P TO PLAY ON) and hidden on resume; H pauses and shows it, H again plays on; a controller's Start pauses and switches it to controller buttons; never shown in preview mode | PASS |
| Score display (shared): with a 7-digit score and high score, both stay on screen and clear of all other text, on the title and in play  Before the 2026-12-14 fix the score was left-aligned and ran into the high score once it reached 5 digits; it is now right-aligned under 1UP and grows to the left. | PASS |
| Repeatable (shared): every run prints its seed, and the same seed plays the same 40-second demo twice, frame for frame | PASS |
| Gardens (new): levels 1-3, 4-6 and 7-9 use their own maze, then round again; each maze passes the reachability, dead-end, corridor-width and symmetry checks | PASS |
| Cornering (new): a turn pressed 3 px before a junction is taken at once and cuts across, back on the centre line a few frames later; also just after the junction; never into a hedge | PASS |

The controller checks use a fake controller in the standard browser layout, not real hardware. After the last code change the full suite ran 5 times in a row with every check passing (and 5 times before the tap fix, also all passing).

Moved to the shared vault core and the shared test harness on 2026-12-14. The full suite then ran 3 times in a row with every check passing.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14):
- On emulated phone portrait (390 × 844) and landscape (844 × 390), a tablet (1024 × 768) and a desktop (1440 × 900), the screen fits the window. Touch buttons show only on the touch screens, don't cover the game and are big enough. Nothing scrolls sideways, a tap (or Space) starts the game, and there are no console errors.
- The preview demo runs in the lobby's live monitor, and `preview.png` was taken from it.

Checked in a real Chrome window (desktop, served from localhost, 2026-12-13):
- Launched from the Retro Vault lobby (the new Glowbug cabinet shows its icon, pitch and high score). Title screen and gameplay draw correctly: hedges, burrow and gate, seeds, sunberries, spiders, glow halo, spare glowbugs, treat icon. No console errors.
- Steering with single key taps through the maze; Snapper caught the glowbug and a spare started.
- Touch layouts (touch styles forced on, phone-sized frames): 390 × 700 portrait has a centred four-way pad below the screen; 844 × 390 landscape has the pad beside it.
- The offline helper saves all 7 files, alongside the vault's 26 and the other games' 7 each; the manifest and icons load.
- With the local server stopped, the lobby and Glowbug still open and play.

Fixed during the real-browser check:
- A quick tap of an arrow key could come and go between two frames and be missed, so the glowbug sat at a junction. Taps, touch-button presses and swipes now queue the turn directly (`tapWant`).
- The offline helper could be handed a stale page by the browser's own cache, so an update didn't show up. It now always checks with the server when online and skips the browser cache when saving a new version. The same fix went into Starswarm, Hivefall, the vault and the skill's templates.

**Not yet tested** (the hands-on checklist is in the Retro Vault folder's `LATER.md`):
- A full play session by a person: difficulty, how the controls feel (especially swipes), and how the sounds feel.
- A real physical controller (only the fake one in the harness), rumble, and whether a controller press alone is enough for the browser to start sound.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Touch controls and swipes on a real phone or tablet.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Saving the high score in a real browser.
- Levels past 5 (the bot's best), the later interludes, and the levels where the dazzle time drops to 0.
- The interlude has only been checked by the tests (it runs and ends), not watched in a browser.

Run `node tests/sim.js` after any change. Each run prints its seed first; `SEED=<n> node tests/sim.js` replays that exact run (same bot moves, same enemies), so a failure that shows up once in 20 runs can be watched again. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- A few tiles near the burrow where spiders can't turn upward, giving players safe routes to learn.
- A fourth garden, or gardens with moving hedges in later rounds.
- Different interlude skits (now one skit with the same story each time).
- Two-player alternating mode.

**Scoring and progress**
- Top-10 high-score table with 3-letter initials.
- An end-of-level tally (time, spiders eaten, treats).

**Presentation**
- Fireflies drifting over the hedges as background life; a moon that moves across the night sky over the levels.
- Short animation when a spider leaves the burrow (the gate's silk parting).

**Controls and platforms**
- Button remapping screen for controllers, and support for a second controller.
- Adjustable swipe sensitivity; an option to hide the on-screen pad and use swipes only.
- Volume slider instead of on/off.

**Code and testing**
- Harness checks for the dazzle flash timing, the idle release timer and the global release counts after losing a life.
- Watch every interlude and a level 10+ maze in a real browser.
