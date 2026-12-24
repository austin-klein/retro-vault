# Driftfire

An original arcade survival shooter in the style of the 1980s vertical space shooters, where you fly anywhere on the screen and the goal is simply to last. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, ship and enemy sprites, sounds, music and level names are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/driftfire/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`).
- **Run tests:** `node tests/sim.js` from this folder. It takes about 5 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Fly (all four directions and diagonals) | Arrow keys or W A S D | D-pad or left stick | ◀ ▶ ▲ ▼ buttons |
| Fire (hold to keep firing) | Space, Z, X or Enter | A, X, Y, R1 or R2 (Cross, Square, Triangle); B (Circle) too during play | FIRE button |
| Start / continue | Space or Enter | Start (Options), or a fire button | Tap the screen or FIRE |
| Pause / resume (shows the controls card) | P | Start (Options); a fire button also resumes | **?** button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | **?** button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. Its rows are **MOVE** (arrows / d-pad or stick / the four arrow buttons) and **FIRE (HOLD)** (Space / A / FIRE).

**Screen and buttons:** the game screen keeps its arcade shape (portrait, 224 × 288) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen hide the button. The on-screen buttons appear only on touch screens: below the game in portrait and on either side in landscape. The title screen shows the controls for whatever you're using (keyboard, controller or touch). Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START". The left stick ignores small drift (dead zone 0.35). With several controllers connected, any of them plays. If the controller supports rumble, it shakes when your ship takes a hit and harder when it's destroyed. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Driftfire is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. The Retro Vault's own site already does this. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `driftfire-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).

---

## Features

### Game flow
- Title screen: the DRIFTFIRE logo, "SURVIVE THE DRIFT", a points table with every enemy animating, the four power-up capsules, the bonus-hull rule and the controls line. The first visit also shows the controls card.
- A start fanfare, then the **LEVEL 1 / OUTER BELT** banner. The first rock arrives about a second after the banner fades, so the opening is gentle.
- There's no end and no waves to clear: rocks and enemies keep coming down at you, and you survive as long as you can. Every **40 seconds survived** is a new level, with a banner, a level name and a bonus of 250 × the level you finished. There are ten level names (OUTER BELT, EMBER SHOAL, GLASS DRIFT, IRON CLOUD, STORM REEF, ASH WAKE, VIOLET DEEP, THE NARROWS, CINDER RUN, LAST LIGHT), then they repeat with "II".
- Losing your last hull point ends the game (there are no spare ships): GAME OVER → results (time survived, level reached, enemies downed, rocks broken, accuracy, final score) → title. High scores: a top-5 table with 3-letter initials, shared with the lobby (the vault core's `VC.scores`, saved in `retro-vault-scores`): a top-5 score at game over opens the initials box (one-player scores only). New tables start empty, so the high score starts at 0.

### Rocks and enemies
| Name (`e.k`) | Look | Hits / behaviour | Hull it costs if it hits you | Points |
|---|---|---|---|---|
| Rock (`rock`) | Big tumbling grey or rust-brown asteroid | 3 hits. Drifts down at a slight angle and bounces off the side walls. Breaks into 2 small rocks that fly apart | 2 | 50 |
| Small rock (`rocklet`) | Small tumbling asteroid | 1 hit | 1 | 20 |
| Dart (`dart`) | Red arrowhead fighter, turned to face where it's going | 1 hit. Dives straight at where you were when it appeared. From level 5 some come in pairs (threes from level 9); from level 6 they curve toward you early in the dive | 1 | 100 |
| Weaver (`weaver`, from level 2) | Purple winged ship | 2 hits. Sweeps side to side on its way down and drops shots straight down | 1 | 150 |
| Seeker (`seeker`, from level 4) | Spiky orange mine with a red core | 3 hits. Steers toward you for 10 seconds, then gives up and falls away | 1 | 250 |
| Brute (`brute`, from level 3) | Big green gunship with a white eye | 8 hits. Comes down to the top of the screen, sways for 12 seconds firing aimed 3-way spreads (5-way from level 8), then leaves. Only one at a time. About half drop a power-up | 2 (and ramming it costs it 3 of its hit points) | 500 |
| Comet (`comet`, from level 6) | White-hot streak with an orange tail | Can't be shot. A red lane and a flashing arrow mark where it will fall, 0.85 seconds before it does; move out of the lane | 2 | — |

Darts, weavers, seekers and brutes flap or flicker in two frames; rocks tumble in quarter turns; anything you hit but don't destroy flickers.

### Power-ups
Capsules with a letter drift down with a gentle wobble. Fly into one to collect it (+100 points).
- **S Shield** (blue): a ring around the ship that absorbs the next **3 hits**, for up to 15 seconds.
- **R Rapid fire** (orange): fires twice as fast (about 12 shots a second) for 10 seconds.
- **M Multi-shot** (green): every shot becomes a fan of 3 for 10 seconds.
- **+ Repair** (pink): restores 1 hull point (up to the maximum of 8).
- Where they come from: one arrives on its own every 24–34 seconds (the first after 12–18). Downed enemies can drop one too (about half of brutes, 1 in 25 of other ships), but only if no capsule has come for 8 seconds or more, and a drop resets the timed capsule, so power-ups stay a treat: about one every 15–30 seconds.
- Which one: shield 22%, rapid fire 34%, multi-shot 34%, repair 10%. With 2 hull points or fewer, repair turns up much more often.
- The bottom bar shows each power-up that's running, with a bar that runs down.

### Health, score and levels
- **Hull:** you start with 5 hull points (out of a maximum of 8), shown as green squares at the bottom left; they flash red at 2 or fewer. A hit costs 1 or 2 (see the table), shakes the screen, flashes the ship red and gives 1.4 seconds of blinking safety.
- **Survival score:** 10 points for every second you stay alive, on top of points for everything you shoot down. The clock (TIME, top right) runs only while you're flying.
- **Bonus hull:** +1 hull point at 20,000 points, then at 60,000 and every 60,000 after that.
- **Difficulty** rises smoothly through each level and from one level to the next, and stops rising after level 20 so late levels stay playable:
  - rocks come more often (every 1.45 seconds at the start, about 0.3 at level 20);
  - darts come more often and faster, then in squads, then curving;
  - weavers (level 2), brutes (level 3), seekers (level 4) and comets (level 6) join in;
  - everything moves faster, and enemies fire faster with faster shots;
  - at most 40 rocks and ships are on screen at once.

### Player
- The ship (the Kestrel: white and cyan with blue wings and twin engines) flies at 96 pixels a second in all eight directions (diagonals aren't faster), anywhere between the score line and the bottom bar.
- Shots travel at 260 pixels a second, about 6 a second while fire is held (12 with rapid fire). There's no limit on shots on screen.
- One life: the game ends when the hull runs out.

### Presentation
- Portrait screen, 224 × 288. A three-layer starfield scrolls down and speeds up as the levels rise; it slows almost to a stop when your ship is destroyed.
- Explosions with sparks and a ring, a big blast when a brute or your ship goes, engine sparks behind the ship, score pop-ups, screen shake on hits.
- Top line: 1UP and score (flashing), HIGH SCORE, TIME. Bottom bar: hull squares, running power-ups, LV.
- Cabinet page in navy with an ember-orange marquee and a yellow logo.

### Sound (all generated by Web Audio; there are no audio files)
Single shot, multi-shot, a tick when a hit doesn't destroy, big rock breaking, small rock crumbling, enemy down, brute down, enemy fire, comet whoosh, hull hit, shield absorbing a hit, power-up, repair, bonus hull, level up, ship destroyed, and an original start fanfare. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (224 × 288), render scale `S`, fonts, `rnd`, `clamp`, `hi` (set from `VC.scores.best()`) |
| **pixel sprites** | `PAL`, `mk()`, `ROWS` (hero, rock, rocklet, dart, weaver, brute, seeker), the capsule maker `capRows()` with `GLYPH` letters and `POW` colours and names, brown rock and red "hurt" recolours, `spr()`, `txt()` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings (`retro-vault-settings`: sound on/off), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), the controls card and its **?** button (`controls`, `paused`, `pause` in the call; `VC.help()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound, built from the core's `tone`/`noise`/`melody`. |
| **game state** | `LEVEL_LEN`, `MAXH`, `START_HULL`, `SPEED`, the play area (`XMIN`…`YMAX`), `SECTORS` (level names), `KIND` (size, hit points, points and hull cost of each thing), the state variables, `P` (the ship), the lists `ents` (rocks, enemies, capsules, comet warnings), `pb` (your shots), `eb` (enemy shots), `parts`, `pops`; `timers` (one countdown per kind of arrival), `spawned` and `got` (counts for the tests). Functions: `newGame()`, `nextLevel()`, `gameOver()`, `addScore()` (bonus hull), `diff()` (the difficulty number), `spawn()`, `dropCap()`, `spawner()` (what arrives when). |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch (sizing, full screen and the VAULT button come from the core). |
| **input** | Keyboard map `KM`, touch buttons via `hold()`, a tap on the canvas starts or unpauses. Keyboard and touch write `KB`, the controller writes `PAD`, and the loop's `step` combines them into `K` every frame. `edge` is true for one frame when fire is first pressed. |
| **controllers** | `pollPad()` calls `VC.poll()` every frame and maps the controllers (standard layout: buttons 12–15 d-pad, 0–3 face, 4–7 shoulders/triggers, 8 select mutes, 9 start; left stick with a 0.35 radial dead zone) into `PAD`, and handles Start/back presses. The d-pad and stick drive both axes. The button map is `buttons` in the `vaultCore({...})` call. `rumble(ms, strength)` vibrates if supported. |
| **the player** | `fire()` (single or 3-way, normal or rapid rate), `hurt()` (shield first, then hull, safety time), `die()`, `collect()` (power-ups), `kill()` (points, rock splitting, drops), `luckyDrop()` (the shared power-up clock) |
| **update** | `aimShot()`, `moveEnt()` (one behaviour per kind), `world(dt)` (survival clock and score, level timer, flight, firing, spawning, moving, every collision, clean-up); `update(dt)` switches between modes. |
| **the bot** | `plan()`: scores nine moves (the eight directions and staying put) by how close they pass to every rock, ship and nearby bullet over the next third of a second, prefers capsules and lining up under a target, and fires when something is above. Used by the lobby demo and the tests. |
| **drawing** | `hud()`, `title()`, `results()`, `draw()`, `scene()` (comet lanes and tails, capsules, sprites, bullets, shield ring, particles, banners, pause) |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the lobby's live monitor: it starts games, follows `plan()` (re-planning every 8 frames, about a person's reaction time) and restarts after game over. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, combines inputs into `K` and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen portrait display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken 55 seconds into the demo (level 2) by `node tools/browser-check.mjs previews --only driftfire`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from the ship sprite by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `play` → `over` → `results` → `title`. `paused` is a separate flag that only applies during `play`.

### Entity behaviour (`e.k` and `e.st` in `moveEnt()`)
```
rock ──shot 3 times──▶ 2 × rocklet          dart: straight dive (curves early from level 6)
weaver: sine sweep + drops shots              seeker: homes for 10 s ──▶ falls away
brute:  in ──reaches y 56──▶ hold (sway, fire spreads, 12 s) ──▶ out (leaves downward)
warn ──0.85 s──▶ comet (falls fast down the marked lane, can't be shot)
cap: drifts down with a wobble ──touch──▶ collect()
```
Every entity has `x, y, vx, vy, hp, t` (its age) and is removed when destroyed or off screen. `e.flash` makes it flicker after a hit.

### Player states (`P.state`)
- `alive`: flying. `P.inv` > 0 is the blinking safety time after a hit; `P.shield` (hits left) with `P.shieldT`, `P.rapidT` and `P.multiT` are the running power-ups; `P.cd` is the time until the next shot.
- `dead`: the ship has exploded; after 2.4 seconds the game moves to `over`.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Level length | `LEVEL_LEN` | 40 seconds |
| Difficulty number | `diff()`: `Math.min(level,20)-1+Math.min(1,levelT/LEVEL_LEN)` | 0 at the start, +1 a level, capped at level 20 |
| Rock rate | `spawner()`: `Math.max(.3,1.45-d*.075)` | every 1.45 s → 0.3 s (±30%) |
| Dart rate and speed | `spawner()`: `Math.max(.6,3.4-d*.16)`, `v=78+d*4` | every 3.4 s → 0.6 s; 78 → 154 px/s |
| Dart squads | `spawner()`: `level>=5&&Math.random()<.25+d*.025` | pairs from level 5, threes from level 9 |
| Weaver / brute / seeker / comet rates | `spawner()` | every 5 → 1.2 s, 19 → 8 s, 10 → 2.6 s, 8 → 2.3 s (each ±30%) |
| General speed-up | `spawner()`: `sp=1+d*.05` | up to almost double |
| Enemy shot speed | `moveEnt()`: `bv=85+d*3` | 85 → 142 px/s |
| Ship speed | `SPEED` | 96 px/s |
| Fire rate | `fire()`: `P.cd=P.rapidT>0?.085:.17` | 0.17 s, 0.085 s with rapid fire |
| Starting and maximum hull | `START_HULL`, `MAXH` | 5, 8 |
| Bonus hull | `addScore()`: `nextHull` | 20,000, 60,000, then every 60,000 |
| Power-up timing | `spawner()` and `luckyDrop()` | every 24–34 s; drops only after 8 s without one |
| Power-up lengths | `collect()` | shield 3 hits / 15 s, rapid 10 s, multi 10 s |

### Adding things
- **New enemy:** add its sprite rows to `ROWS`, an entry to `KIND` (size, hit points, points, hull cost), its colours to `COLS`, a timer in `timers` and `resetTimers()`, a spawn rule in `spawner()` (with the level it starts at), its movement in `moveEnt()`, and a row on the title screen in `title()`.
- **New power-up:** add a letter to `GLYPH`, a colour and name to `POW`, its effect in `collect()`, its odds in `dropCap()`, and (if it runs for a time) a timer on `P` and a slot in `hud()`.
- **New colors:** add a letter to `PAL`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 63 checks pass** (last run 2026-12-15):

| Check | Result |
|---|---|
| Soak: 30 simulated minutes with the game's own bot reacting every 8 frames; no runtime errors (3 games, best level 20, longest run 13:15). If no game has ended by 30 minutes, it plays on, 5 minutes at a time, up to 50 | PASS |
| Soak: games end and restart; the bot clears at least two levels | PASS |
| Soak: every power-up turns up and is collected in normal play, at about 2.4 a minute (the check requires under 4.5) | PASS |
| Soak: every rock and enemy type, and comets, appear in normal play | PASS |
| Modes: title → play → over → results → title → play; a new game starts with 5 hull, 0:00 and level 1 | PASS |
| Four-way flight: up, down, left and right all move the ship, it stops at every edge, and diagonals aren't faster (48.1 vs 48.0 px in half a second) | PASS |
| Health: a dart costs 1 hull and a big rock 2; the blinking safety time stops a second hit straight after; losing the last point ends the game | PASS |
| Shooting: a big rock takes 3 hits and breaks into 2 small rocks; one shot downs a dart for 100; a brute takes 8 hits (20 brutes) | PASS |
| Drops: about half of brutes drop a power-up (12 of 20); right after a power-up, no more drop for a while (0 of 10) | PASS |
| Shield: a capsule gives a 3-hit shield, the 4th hit costs hull, and an unused shield fades after 15 seconds | PASS |
| Rapid fire about doubles the fire rate (11 → 20 shots in 2 seconds) and wears off after 10 seconds; multi-shot fires 3 shots in a fan | PASS |
| Repair restores 1 hull and never goes above 8; 20,000 points adds 1 hull | PASS |
| Survival: the clock runs while flying and every second scores 10; the clock stops while paused | PASS |
| Levels: every 40 seconds is a new level with a banner and a bonus; level 10 sends about three times as much as level 1 (18 → 59 arrivals in 30 seconds); weavers, brutes, seekers and comets join in later levels; difficulty stops rising after level 20 | PASS |
| Comets: the lane is marked first, shots pass through, a hit costs 2 hull, and moving out of the lane dodges it | PASS |
| Controller: connecting shows CONTROLLER READY; Start begins a game; d-pad left and up, stick right and down move the ship; small stick drift is ignored; A fires; Start pauses and resumes; Select mutes; unplugging mid-move stops the ship; the keyboard still works alongside | PASS |
| Vault core: shared sound setting (M and Select), two controllers read separately, the preview demo plays by itself for 5 minutes, scores and saves nothing, the controls card (first visit, pause, H, controller buttons), a 7-digit score and high score stay clear of other text, the same seed plays the same demo twice, and the vault link | PASS |

The controller checks use a fake controller in the standard browser layout, not real hardware. The suite was run 5 times in a row plus several more times during the build, all passing. Two of the new checks were confirmed to fail on purpose-broken code: removing the shared power-up clock (5.5 power-ups a minute) and letting shots hit comets.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-15): the lobby test with 9 boxes, including offline; the preview picture; and the device pass on phone portrait and landscape, tablet and desktop (the screen fits, touch buttons only on touch screens and clear of the screen, a tap starts the game, no console errors). The screenshots of the title, the controls card, the phone and desktop layouts, and levels 6 and 9 in play were looked at.

Tuning done during the build (from the bot's results):
- The first version was far too easy at the top: the bot survived 30 minutes, reached level 46 and lost 1 hull point. Rocks and darts now come faster at higher levels, darts come in squads and curve, brutes fire wider, and comets (which can't be shot) were added.
- Power-ups were far too common (33 shields in 10 minutes; the bot was shielded half the time). They now share one clock: one every 15–30 seconds.
- Bonus hull came every 25,000 points, which at high levels outpaced the damage; it's now 20,000, 60,000, then every 60,000.
- The bot now reacts every 8 frames and only notices bullets within 70 pixels, so it plays more like a person. It lasts 11–15 minutes (levels 17–24); people will usually go down much sooner.

**Not yet tested:**
- A full play session by a person: whether the difficulty curve feels right (especially levels 1–8), how the controls feel, and how the sounds feel.
- A real physical controller (only the fake one in the harness), rumble, and whether a controller press alone is enough for the browser to start sound.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Touch controls on a real phone or tablet.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in a real browser (only the shared checks in Node and the lobby's browser check have run).

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- Tune levels 1–8 from real play: how long a first-time player lasts, and whether weavers at level 2 come too soon.
- A smart bomb or screen-clearing pickup for emergencies.
- A boss every 5 levels: a big mothership that has to be taken apart piece by piece.
- Drag-to-fly on touch screens (the ship follows your finger) as an option next to the arrow buttons.

**Scoring and progress**
- A best-time record next to the high score.
- A score multiplier for long runs without being hit.

**Presentation**
- Background music that builds with the level.
- A distant planet or nebula that changes with each level name.

**Controls and platforms**
- Analog stick speed (push further to fly faster).
- Button remapping and a volume slider.

**Code and testing**
- A play-tester bot that's deliberately clumsier, to measure how long a typical person might last.
