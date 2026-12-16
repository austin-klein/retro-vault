# Hivefall

An original arcade fixed shooter in the style of late-1970s march-and-descend shooters like Space Invaders. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music, shield shapes and courier scoring table are all original designs, not copies of Space Invaders'. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **In the Retro Vault:** https://claude.ai/artifact/MfF8WvQDYPyfKbyis6YB5M (the lobby with every game; the same files are in `../`).
- **Hosted copy:** https://claude.ai/artifact/JcUeuCwTtQrnyceiE2dy81 (private to you until you share it). After editing the files, republish them to update this copy.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 3 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Move | ← → or A / D | D-pad or left stick | Round ◀ ▶ buttons |
| Fire (hold to fire again as soon as your shot is gone) | Space, Z, X, ↑ or W | A / B / X / Y (Cross, Circle, Square, Triangle), R1 or R2 | Orange FIRE button |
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

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears near the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START". The left stick ignores small drift (dead zone 0.35). With several controllers connected, any of them plays. If the controller supports rumble, it shakes when your tank is destroyed and harder when the hive lands. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Hivefall is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8792` in this folder and open http://localhost:8792.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (it's `hivefall-v6` now) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **The claude.ai hosted copy** plays in the browser, but its viewer doesn't allow the offline helper, so it can't be installed as an offline app from there. Whether controllers work inside that viewer hasn't been checked.

---

## Features

### Game flow
- Title screen: logo, points table with animated sprites, a four-line hint about the shields and the courier, the start prompt, the bonus-tank note and the controls.
- An original start fanfare with a bass line, then "WAVE n". The hive appears one alien at a time (about 1.4 s), and the march starts after 3 s on wave 1 and 1.4 s on later waves.
- Endless waves. Each wave starts one notch lower than the last (0, 8, 16, 20, 24, 24, 28, 28 px further down, then the cycle repeats) with fresh shields and an unbroken ground line.
- After the last tank is lost, or the hive lands: "GAME OVER" (plus "THE HIVE HAS LANDED" if it landed), then a results screen (shots fired, hits, accuracy, final score, wave reached), then back to the title.
- High score saved in the browser's `localStorage` under the key `hivefall-hi`. If storage is unavailable, the game still runs. The starting high score is 5000.

### The hive
| Alien (`type`) | Look | Rows | Points |
|---|---|---|---|
| Seer (`seer`) | Magenta floating eye-drone with antennae; its pupil glances side to side | top row (11) | 30 |
| Shellback (`shell`) | Teal domed beetle with yellow eyes and scuttling legs | 2 middle rows (22) | 20 |
| Stomper (`stomp`) | Lime mushroom-cap walker | 2 bottom rows (22) | 10 |
| Courier (`ufo`) | Orange winged bonus ship with chasing red lights, crossing the top | — | 50–300 |

Every alien has two animation frames and swaps frame each time it steps, so the hive ripples as it marches. A hit alien leaves a coloured burst for a quarter second.

### The march
- 55 aliens in an 11 × 5 grid, 16 px apart.
- **One alien moves per tick** (60 ticks per second), bottom-left first. A full step of the formation therefore takes 55 ticks (≈0.9 s) at full strength and speeds up as aliens are destroyed: 5 aliens step in 5 ticks, and the last one races across the screen.
- Each step moves 2 px sideways. When any alien touches an edge (4 px from the side), the next full pass steps everyone **down 8 px**, then the direction reverses.
- A three-beat march sound plays once per full step, so the beat speeds up with the hive.
- Hitting an alien freezes the march for 6 ticks.
- The march (and the bombing) pauses while your tank is down.
- Aliens that march into the shields erase the shield pixels they overlap.
- **Landing:** if any alien gets within reach of the tank's row, the hive has landed and the game ends immediately, no matter how many spare tanks are left.

### Bombs
| Bomb | Look | Speed | Behaviour |
|---|---|---|---|
| Pellet | Orange dotted column | 1.7 px/tick | Dropped from the column nearest the tank (aimed) |
| Spark | Cyan zigzag | 2.4 px/tick | Fast, from a random column |
| Drill | Yellow twisting bolt | 1.3 px/tick | Slow but **heavy**: it survives your shot (your shot is lost) and gouges bigger holes |

- Bombs come in the order pellet → spark → drill, always from the lowest alien in a column.
- At most 2 bombs on screen in wave 1, 3 from wave 2.
- The time between bombs shrinks with each wave (capped at wave 10) and when 10 or fewer aliens are left. Bombs fall 35% faster when 8 or fewer are left, and 3% faster each wave (capped at wave 10).
- Your shot can destroy a pellet or spark it meets head-on.
- Bombs that reach the ground burn a 3 px hole in the ground line.
- After a new tank arrives, no bomb is dropped for at least 1.5 s.

### Crystal shields
- Four shields, each a 24 × 14 pixel crystal with a tapered top, a V-shaped notch underneath and two-tone diagonal facets.
- Your shots chip them from below and bombs chip them from above. Each hit removes a ragged round chunk: radius 2 for shots and pellet/spark bombs, radius 3 for drills.
- Aliens marching through them erase them.
- Rebuilt at the start of every wave.

### The courier
- Appears about every 20–26 seconds while 6 or more aliens remain and your tank is alive. It enters from the left or right depending on whether your shot count is even or odd, and crosses at 45 px/s with a two-tone siren.
- **Hidden scoring:** its value depends on how many shots you've fired in the game. It cycles 100, 50, 150, 100, 50, 100, **300**, 50, 150, 100, 50, 150. Hitting it with your **7th shot, then every 12th after that (19th, 31st…), scores 300**. The title screen only hints at this ("COURIERS PAY MORE ON CERTAIN SHOTS. COUNT!").

### Player
- Hover-tank "Lancer" moving at 75 px/s across a 224 × 288 screen.
- One shot in the air at a time, travelling 300 px/s. Holding fire shoots again as soon as the previous shot is gone.
- Start with 3 tanks (1 playing + 2 spares). One bonus tank at 2000 points.
- After being hit, the next tank arrives after 2.2 s at the centre.

### Presentation
- 224 × 288 portrait screen, scaled to the largest size that fits the window, drawn at 2–6× resolution to match so pixel art and text stay sharp.
- Slowly drifting, twinkling starfield and a dim ringed planet behind the hive.
- Teal ground line that bombs burn holes in.
- **End-of-wave tally:** when a wave is cleared, a panel shows WAVE n CLEAR, that wave's accuracy counting up (with a tick sound per step) and the couriers you hit. The next wave starts 3.4 seconds after the last alien falls (`TALLY_END`).
- **Screen shake** when the hive lands (about a second) and a short one when your tank is hit.
- **Shield sparkles:** every hit on a crystal shield chips off little glinting bits in the shield colours (`sparkle`).
- Explosions made of particles (with an expanding ring for big ones), floating score for courier hits and "BONUS TANK".
- Display along the top and bottom of the screen: blinking 1UP and score, HIGH SCORE, spare tanks, "WAVE n".
- Arcade-cabinet page: a thin orange marquee strip (VAULT, SOUND, FULL buttons), teal cabinet, CRT scanlines; touch buttons only on touch screens.

### Sound (all generated by Web Audio; there are no audio files)
Cannon shot, alien hit, shield chip, bomb hitting the ground, shot meeting a bomb, the three-beat march, courier siren, courier hit, tank destroyed, bonus tank, wave start jingle, hive-landed drone, and an original start fanfare with a bass line. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W=224, H=288` (game size), `S` (render scale, set by `fit()`), `PY` (tank row), `GY` (ground line), `SHY` (top of the shields), `TICK=1/60`, `SHW`/`SHH` (shield size) |
| **pixel sprites** | `PAL`, `mk()`, sprites `TANK`, `SEER`, `SHELL`, `STOMP`, `COURIER`, `POP`, `BOMB`; `TYPES` (points, half-width, colour per alien) and `BTYPE` (speed, colour, chunk size, heavy) tables; `spr()`, `txt()` |
| **crystal shields** | `shieldMask()` builds the bitmap, `makeShield()`, `paintShield()` redraws a damaged shield, `hitShield(x,y)`, `erode()`, `eraseShields(alien)` |
| **vault core** | The shared Retro Vault core, identical in every game (edit `tools/vault-core.js` at the top of the Retro Vault folder, never this copy), configured once as `const VC=vaultCore({...})`. It provides: the shared settings record (`retro-vault-settings`: the sound setting, shared with the lobby and every game), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`, 0–33 ms). |
| **sound** | `tone()`, `noise()`, `melody()`, the `MARCH` notes and the `SFX` object with one function per sound |
| **game state** | `ROWS`, `START` (wave start heights), `UFO_PTS` (courier table), state variables, `P` (tank), `E` (aliens, bottom-left first), `EB` (bombs), `shot`, `ufo`, `shields`, `GROUND`; `newGame()`, `nextStage()`, `gameOver()`, `addScore()`, `killPlayer()`, `invade()`, `killInv()`, `spawnCourier()`, `hitUfo()` |
| **the march** | `marchTick()` moves one alien per tick, `endPass()` plays the beat and handles the step down and reversal, `dropBomb()` |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. Sizing, full screen and the VAULT button come from the vault core. |
| **input** | Keyboard map `KM`, touch buttons via `hold_()`, a tap on the canvas starts or unpauses. Keyboard and touch write `KB`, the controller writes `PAD`, and `frame()` combines them into `K` every frame. `edge_` is true for one frame when fire is first pressed. |
| **controllers** | `pollPad()` calls `VC.poll()` every frame and combines every connected controller (`VC.anyPad()`, standard layout, radial dead zone 0.35, d-pad overrides the stick) into `PAD`: d-pad or left stick moves left/right; A, X, Y, R1 or R2 fire (B too during play); B on the title goes back to the vault; Start starts or pauses; Select mutes (in the core). `rumble(ms, strength)` vibrates every connected controller. |
| **update** | `world(dt)`: tank, firing, the march, bombs, courier, shot collisions (shields, aliens, courier, bombs, top of screen), bomb collisions (shields, tank, ground), respawn, wave clear. `update(dt)` switches between modes and runs `world` in fixed 1/60 s ticks. |
| **drawing** | `backdrop()` (stars and planet), `hud()`, `title()`, `results()`, `draw()` (clears the screen, calls `scene()`, then draws the controller message) |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC` for the shared core checks), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the Retro Vault lobby's live monitor: dodges bombs falling close above the tank, otherwise lines up under the nearest bottom-row alien (or the courier) and fires whenever no shot is in the air. It starts games and restarts them after game over. The core keeps it silent, ignores input and hides the page chrome; `saveHi()` saves nothing in preview mode. |
| loop | `frame()` uses `requestAnimationFrame` with `VC.dt(now)` (0–33 ms): it polls the controllers, runs `demo()` in preview mode, combines the inputs, updates and draws. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen portrait display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online (skipping the browser's own cache) and from the saved copy when offline. It looks in its own saved copy first and only clears its own old copies (`hivefall-…`), because it shares the site with the Retro Vault and the other games. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only hivefall`. Not needed by the game itself. |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from the Lancer tank sprite by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `play` → `over` → `results` → `title`. `paused` is a separate flag that only applies during `play`.

### Alien march (`marchTick` / `endPass`)
```
each tick: move alien E[mi] 2 px sideways (or 8 px down on a drop pass), flip its frame
           touched an edge? ──▶ remember it
           overlaps shields? ──▶ erase those pixels
           reached the tank row? ──▶ invade(): game over
end of a full pass (endPass):
  was a drop pass ──▶ reverse direction
  an edge was touched ──▶ next pass is a drop pass
  play one march beat
```
Alien fields: `type`, `col`, `row`, `x`, `y`, `fr` (animation frame), `dead`, `hw` (half-width for hits). Bombs: `x`, `y`, `type`, `v` (speed per tick), `t`, `dead`.

### Player states (`P.state`)
`alive` or `dead` (waiting 2.2 s to respawn, or for game over when no spares are left or the hive has landed).

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| March step | `marchTick`: `e.x+=mdx` (`mdx=2`), `e.y+=8` | 2 px sideways, 8 px down |
| Freeze after a hit | `killInv`: `freeze=6` | 6 ticks |
| Wave start heights | `START` | 0, 8, 16, 20, 24, 24, 28, 28 px lower |
| Bomb interval | `world`: `Math.max(.35,1.15-(Math.min(stage,10)-1)*.07)*rnd(.7,1.3)` | × 0.7 when 10 or fewer aliens are left |
| Bombs on screen | `world`: `stage===1?2:3` | |
| Bomb speeds | `BTYPE` and `dropBomb`: `mul` | ×1.35 with 8 or fewer aliens, +3% per wave up to wave 10 |
| Bomb pause after a new tank | respawn in `world`: `bombT=Math.max(bombT,1.5)` | 1.5 s |
| Courier timer | `ufoT=rnd(20,26)`; needs 6+ aliens | 20–26 s |
| Courier values | `UFO_PTS` | 300 on the 7th shot, then every 12th |
| Tank speed | `world`: `75*dt` | 75 px/s |
| Bonus tank | `addScore` | once, at 2000 |
| Starting spare tanks | `newGame`: `lives=2` | |

### Adding things
- **New alien type:** add a two-frame sprite to the sprites section, an entry in `TYPES` (points, half-width, colour), register it in `SPR`, and use it in `ROWS`.
- **New bomb type:** add frames to `BOMB`, an entry in `BTYPE`, and add its name to the order list in `dropBomb()`.
- **New colors:** add a letter to `PAL`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js` at the top of the Retro Vault folder), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the vault-core checks, is the same in every game. **All 51 checks pass** (last run 2026-12-14):

| Check | Result |
|---|---|
| Soak test: a bot that dodges bombs and aims at the nearest column plays for 30 simulated minutes (4–6 games per run, best wave 5–8) with no runtime errors | PASS |
| Games end and new ones start | PASS |
| The bot clears at least one wave | PASS |
| Full cycle title → play → game over → results → title → new game | PASS |
| March: a full step takes 55 ticks with 55 aliens and 5 ticks with 5 aliens (speeds up as the hive thins) | PASS |
| March: reaching the edge steps the hive down 8 px and reverses direction | PASS |
| Shields: a shot from below chips a shield | PASS |
| Shields: a bomb from above chips a shield | PASS |
| Shields: aliens marching through erase them | PASS |
| Landing: aliens reaching the ground end the game at once, even with spare tanks left | PASS |
| Courier: hit with the 7th shot scores 300 | PASS |
| Courier: hit with the 1st shot scores 100 | PASS |
| Only one shot can be in the air at a time | PASS |
| A bomb on the tank destroys it | PASS |
| The next tank arrives and a spare is used | PASS |
| Bombs that reach the ground burn holes in it | PASS |
| One bonus tank at 2000 points, and only one | PASS |
| Clearing the hive starts wave 2 one row lower with fresh shields | PASS |
| Controller: connecting shows CONTROLLER READY | PASS |
| Controller: Start begins a game from the title screen | PASS |
| Controller: d-pad left moves the tank | PASS |
| Controller: left stick moves the tank | PASS |
| Controller: small stick drift (0.2) is ignored | PASS |
| Controller: A button fires | PASS |
| Controller: Start pauses and resumes during play | PASS |
| Controller: Select / Share toggles sound | PASS |
| Controller: unplugging while holding a direction stops the tank | PASS |
| Controller: keyboard still works while a controller is connected | PASS |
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
| End-of-wave tally (new): counts the wave's accuracy (7 hits from 8 shots = 88%) and couriers, counts up on screen, and the next wave starts after 3.4 s | PASS |
| Effects (new): a shield hit throws off sparkling chips; the screen shakes when the hive lands and settles within a second | PASS |

The controller checks use a fake controller in the standard browser layout, not real hardware. The landing check was flaky in its first version (failed 4 of 5 runs, because the test's tank kept getting bombed before the hive landed). The test now gives the tank plenty of spares. Since that fix the full suite has run 16 times in a row with every check passing, the last 7 after the final game changes.

Moved to the shared vault core and the shared test harness on 2026-12-14. The full suite then ran 3 times in a row with every check passing.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14):
- On emulated phone portrait (390 × 844) and landscape (844 × 390), a tablet (1024 × 768) and a desktop (1440 × 900), the screen fits the window. Touch buttons show only on the touch screens, don't cover the game and are big enough. Nothing scrolls sideways, a tap (or Space) starts the game, and there are no console errors.
- The preview demo runs in the lobby's live monitor, and `preview.png` was taken from it.

Checked in a real Chrome window (desktop, served from localhost, 2026-12-14):
- Title screen and gameplay draw correctly: sprites, built-in font, shields, ground line, planet backdrop, top and bottom of the screen display; no console errors.
- Big-screen layout (2026-12-13): in a 1440 × 778 window the game screen is 540 × 695 px (it was about 350 × 450), with sharp pixels (render scale 5 on a high-density display). Touch layouts checked by forcing the touch-screen styles in phone-sized frames: 390 × 700 portrait (screen full width, buttons below) and 844 × 390 landscape (buttons either side).
- The offline helper installs and saves all 7 files; the manifest and all icons load.
- With the local server stopped, reloading the page still opens the game from the saved copy.
- Retro Vault (2026-12-13): launched from the lobby locally and inside the claude.ai viewer; VAULT button and Esc return to the lobby with Hivefall highlighted; with the server stopped, the lobby and Hivefall still open and play.
- Offline helper fixed: it used to delete every other cache on the same site (the vault's and other games'). It now deletes only its own old versions.

Also confirmed during development (by hand-written checks, not in the harness):
- In 10 minutes of bot play the courier appeared 14 times (about 1.4 per minute), and the bot reached wave 8.

Tuning done after testing:
- A tank standing still was destroyed three times in about 9 seconds, because the aimed bomb landed the moment each new tank arrived. New tanks now get 1.5 s before the next bomb.
- In short windows the old control panel's help text wrapped and pushed the SOUND button off screen. Replaced by the big-screen layout: controls are shown on the title screen, and the touch buttons only appear on touch screens.

**Not yet tested** (the hands-on checklist is in the Retro Vault folder's `LATER.md`):
- A full play session by a person: difficulty, how the controls feel, and how the sounds feel. (The real-browser check only covered loading, drawing and a few seconds of play.)
- A real physical controller (only the fake one in the harness), rumble, and whether a controller press alone is enough for the browser to start sound.
- Touch controls on a real phone or tablet, and the page layout on phone screens.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Saving the high score in a real browser.
- Waves past 8, where the start-height cycle repeats and difficulty stops increasing at wave 10.

Run `node tests/sim.js` after any change. Each run prints its seed first; `SEED=<n> node tests/sim.js` replays that exact run (same bot moves, same enemies), so a failure that shows up once in 20 runs can be watched again. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- The opening is slow by design (about 2 px per second of drift at full strength, as in the classic). Consider a faster first wave on an "easy start" setting if it feels sluggish in play.
- Let the last alien move faster in one direction than the other, for a less predictable finish.
- Have aliens' shots cancel each other or bounce off shield edges for more variety.
- Two-player alternating mode (1UP / 2UP), each with their own shields.
- Difficulty setting (easy / normal / hard) and adjustable starting tanks.

**Scoring and progress**
- Top-10 high-score table with 3-letter initials entry.
- A small hint flash when the next shot would be a 300-point courier shot, as an optional assist.

**Presentation**
- Demo/attract mode on the title screen.
- A short landing animation when the hive lands (the screen already shakes).
- Optional CRT curvature/glow toggle.

**Controls and platforms**
- Button remapping screen for controllers, and support for a second controller.
- Drag-to-move on touch screens as an alternative to the buttons.
- Remappable keys.
- Volume slider instead of on/off.

**Code and testing**
- Harness checks for the drill bomb surviving a shot, the bomb pause after a new tank arrives, and pausing during the march.
- A visual check on a real phone.
