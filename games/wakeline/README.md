# Wakeline

An original light-trail duel for 1 to 4 players, in the style of the early-1980s arcade games where every rider leaves a solid wall behind it. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music and arenas are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/wakeline/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`). It goes live there once it's pushed to GitHub.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 3 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Steer (each new direction is one turn) | WASD (player 1) or arrows (player 2) | D-pad or left stick | Arrow buttons, or swipe on the game screen |
| Boost (hold) | Space, Left Shift, Z, X or C (player 1); / , Right Shift or Enter (player 2) | A, X, Y, any shoulder or trigger (B too, during play) | BOOST (hold) |
| Join (on the join screen) | Space (WASD side) or Right Shift / slash (arrows side) | A | Tap |
| Match settings (join screen, the host only) | Up/down picks a row, left/right changes it | D-pad | — |
| Start / continue | Space or Enter (the host) | Start, or A for the host | Tap the screen or BOOST |
| Leave (join screen) | Esc goes back to the title | B | — |
| Pause / resume (shows the controls card) | P | Start (Options); A also resumes | ? button pauses; tap the screen to resume |
| Quit to the title while paused | Esc | B | — |
| Controls card (how to play) | H | Start (pauses and shows it) | ? button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus. When only one keyboard player has joined, both halves of the keyboard (and Enter) work for that player; a lone player can also use any controller and the touch controls at the same time.

**Turning:** a press of a direction is a turn, taken at the next cell. Up to three turns wait in line, so two quick presses (up, then left) make a tight U-turn into the next lane. Pressing straight back is ignored, so you can never turn into your own wake by accident. On a controller the stick works the same way: pushing it in a new direction is one turn; small drift is ignored.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. Its rows: STEER, BOOST (HOLD), QUIT WHEN PAUSED.

**Screen and buttons:** the game screen keeps its arcade shape (landscape, 320 x 240) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen hide the button. The on-screen buttons appear only on touch screens: the four arrows on the left and BOOST on the right in landscape, all below the game in portrait. The title screen shows the controls for whatever you're using. Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START OR A". The left stick ignores small drift (dead zone 0.35, and a turn needs a push past about two thirds). Up to four controllers each take their own rider. If the controller supports rumble, it shakes when you join, start a boost, crash or win a round. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Wakeline is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `wakeline-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **Install the whole Retro Vault** from https://austin-klein.github.io/retro-vault/ to get every game, this one included, in one app.

---

## Features

### Game flow
- **Title screen:** the WAKELINE logo over a live round between four computer riders (dimmed, silent), the rules in five lines (steer, boost, charge cells, grinding, cutting rivals off) with their points, the start prompt and the controls line for keyboard, controller or touch. Every connected controller can join.
- **Join screen ("WHO'S RIDING?"):** four slots. Each keyboard half, controller or the touch screen presses its boost or A to take the next free slot (P1 cyan, P2 orange, P3 lime, P4 violet). The first to join hosts: with two or more players the host sets **CPU RIDERS** (OFF, EASY, NORMAL, HARD: computer riders fill the empty slots), **ARENA** (TAKE TURNS, or one of the four) and **WINS NEEDED** (3, 5 or 7), then starts.
- **1 player: the ladder.** Match 1 is a duel against one computer rider; match 2 brings a second rival, match 3 on has three. First to 3 rounds takes a match. Each match you win makes the rivals sharper and the grid a little faster, and moves to the next arena. Lose a match and the game is over → results → the top-5 high-score table (vault core, `VC.scores.submit` at game over; one-player scores only).
- **2–4 players: a match.** First to the wins needed is champion → final standings (wins, rivals cut off, grind cells, crashes) → A or Space for a rematch with everyone still in, B or Esc to quit.
- **Every round:** the round number and arena name, a 3-2-1 countdown, GO!, then everyone rides. The last rider still moving wins the round. When every human has crashed, the computer riders finish the round at triple speed (FAST FORWARD).

### The riders
| Rider | Look | Starts | Colour |
|---|---|---|---|
| P1 | A hover-sled seen from above, white canopy, flickering orange exhaust | Left, heading right | Cyan |
| P2 | The same sled | Right, heading left (facing P1) | Orange |
| P3 | The same sled | Top, heading down | Lime |
| P4 | The same sled | Bottom, heading up | Violet |

Each sled has a soft glow, its exhaust flickers faster while boosting, and a crash flashes it white and bursts into sparks in its colours.

### Wakes
- Every rider leaves a wake: one 4-pixel cell of the arena grid per step, drawn as a bright line with a dim rim. Wakes, the arena's walls and the border are all solid. Touch one and you crash, including your own wake.
- A crashed rider's wake lingers for 1.1 seconds, flickering, then **dissolves**, opening that floor for everyone still riding.
- **Head-on:** two riders reaching the same cell at the same moment both crash, and neither gets in. If they were the last two, the round is a draw and nobody scores it.
- Everyone moves a cell at a time in lock-step (`ride()`), so crashes are fair at any speed.

### Boost and charge cells
- Hold boost to ride 1.75x faster. A full meter lasts 1.6 seconds of boost; it refills over 4 seconds, starting half a second after you let go. Each rider's meter is in the score strip (flashing yellow while it drains).
- **Charge cells**, a spinning diamond of light, appear on open floor away from every rider, 3 seconds into a round and 5 seconds after the last one was taken. Riding through one fills your boost meter at once.

### Grinding
- Riding right beside any wake (one cell away, either side) is a grind: white sparks fly off that side, and it scores 5 points a cell (1 player). Your own wake counts too, so tight spirals pay.

### Long rounds
- After 12 seconds the grid speeds up (SPEED UP): 1.5% faster every second, up to 1.5x at 45 seconds.
- After a minute the walls close in: the outermost ring of floor flashes red for 0.8 seconds, then turns to wall (crashing anyone riding on it), then the next ring, every 1.2 seconds, until someone crashes.

### Arenas
Four, all original layouts, each with every starting line clear and all the open floor connected:
- **OPEN GRID:** just the border.
- **FOUR POSTS:** four square posts near the corners.
- **LANES:** four long bars that make lanes above and below the middle.
- **THE RING:** a hollow square in the middle with a gap in each side.

### Computer riders
- A rider's brain (`cpuPick()`) runs once per cell. For straight on, left and right it counts the open floor it could still reach (a flood fill, up to a limit that grows with skill: about 190 cells for EASY, 370 for NORMAL, 550 for HARD), then prefers going straight, long clear runs, a nearby charge cell, and (when sharp) heading off the nearest rival. It steers away from a cell another rider could reach at the same moment.
- Weaker riders sometimes miss a turn they needed (17% of the time at EASY, 6% at NORMAL, under 1% at HARD) and wander more. They boost down long clear runs now and then.
- In a race between four skill levels over 13 background rounds, the sharpest rider won most and EASY never won.

### Scoring (1 player)
| Event | Points |
|---|---|
| Every cell ridden | 1 |
| Every cell ridden right beside a wake (grind) | 5 more |
| A rival crashes while you ride | 250 |
| A rival crashes into your wake (CUT OFF!) | 500 |
| A charge cell | 200 |
| Winning a round | 1,000 |
| Winning a match | 3,000 x the match number |

### Presentation
- 320 x 240 landscape screen: a dark grid floor, neon-edged walls, and the score strip on top (1UP score, your boost meter, the high score, the match number and every rider's round wins as pips; in a multiplayer match, each rider's name, pips and boost meter).
- Explosions and rings of sparks on a crash, sparks behind a boosting rider and off a grind, floating score pop-ups (CUT OFF!, CUT BY P2, HEAD-ON), a little screen shake on a crash, flashing 1UP.

### Sound (all generated by Web Audio; there are no audio files)
Turn blip (a different pitch per rider), boost whoosh, grind tick, crash, cut-off chime, charge cell chime, countdown beeps, GO, speed-up rise, closing-wall warning, round win, round lost, match win fanfare, join, leave and menu ticks, and an original start jingle. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (320 x 240), `S` (render scale), fonts, `rnd`, `clamp` |
| **pixel sprites** | `PAL`, `mk()`, the sled (`SLED`, two frames, recoloured per slot from `SLOTS`), the charge cell (`ORB`), `spr()`, `txt()`, `txtS()`, `circ()` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings, Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.rumble()`), the controls card and its **?** button, the high-score table (`VC.scores`), screen fitting, full screen, the vault link, preview mode and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound; `sfx()` plays rider sounds only in a real game, never behind the title. |
| **the arena grid** | `C` (4-pixel cells), `OY` (the score strip), `GW` x `GH` (80 x 55 cells), `grid` (0 empty, 1–4 a rider's wake, 9 wall), `link` (which neighbours each wake cell joins, so it draws as one line), `ARENAS`, `STARTS`, the drawing layers (`bgCv`, `wallCv`, one `trailCv` per rider, drawn a cell at a time), `paintWalls()`, `paintCell()`, `buildArena()` |
| **game state** | Tuning constants and points, `mode`, `phase`, `players` (who joined, with their input source), `roster` (this match's riders and their stats), `riders` (this round's), the join and leave functions, `beginMatch()`, `nextMatch()` (the ladder), `makeRider()`, `nextRound()`, `gameOver()`, `matchOver()`, `quit()`, pop-ups and particles |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. |
| **input** | Input sources `kA` (WASD + Space/Left Shift), `kB` (arrows + slash/Right Shift) and `p0`–`p3` (controllers); touch feeds `kA`. Key presses of directions become turns (`tA`, `tB`, `tT`); `readKeys()` builds each source's `{turns, boost}`; `srcIn()` and `soloIn()` hand them to a rider; `menuActs()` turns presses into join/start/back. The touch arrows and BOOST, and swiping on the screen. |
| **controllers** | `pollPads()` calls `VC.poll()` and maps each controller into `PADIN[index]`: a new d-pad or stick direction is one turn, A/X/Y/shoulders/triggers (and B during play) boost, B is back on menus, Start pauses. `buttons` in the `vaultCore({...})` call. |
| **computer riders** | `room()` (flood fill), `runLen()`, `cpuPick()` (the brain), `cpuSteer()` (picks a turn and decides when to boost) |
| **riding, crashing, wakes** | `inputFor()`, `speedOf()`, `turn()` (skips straight on and straight back), `ride()` (lock-step moves, head-ons), `advance()` (lays the wake, scores, grinding, charge cells), `crash()`, `dissolve()`, `placeOrb()`, `takeOrb()`, `closeRing()`, `hazards()` (speed-up, charge cells, closing walls) |
| **update** | `settle()` (particles, pop-ups, fading wakes), `attract()` (the title's background round), `world()` (countdown, riding, fast forward, round end), `checkEnd()`, `endRound()`, `resolve()`, `joinUpdate()`, `update()` |
| **drawing** | `drawField()`, `drawRider()`, `boostBar()`, `pips()`, `hud()`, `drawTitle()`, `drawJoin()`, `drawResults()`, `draw()`, `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` starts a 1-player game under `#preview` (the lobby's live monitor), where the computer-rider brain steers P1 too (`auto` in `makeRider()`), and starts a new one after the results. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, reads the keys and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (320 x 240), taken from the demo by `node tools/browser-check.mjs previews --only wakeline`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from P1's sled and a stretch of its wake by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` for a rematch). `paused` is a separate flag that only applies during `play`.

### Round phases (`phase`, in `world()`)
```
count (3-2-1, 2.4 s) --> ride --(one rider or none left)--> end (2.6 s) --> next round / next match / game over / champion
                          |
                          +-- every human out, 2+ computer riders left: fast = true (triple speed)
```

### Rider states (`r.state`)
- `alive`: riding; `r.dir` is its heading (0 right, 1 down, 2 left, 3 up), `r.q` its waiting turns, `r.acc` progress to the next cell.
- `crash`: out of the round; `r.by` is what it hit (1–4 a rider's wake, 9 a wall, -1 head-on), `r.fadeT` counts down to its wake dissolving.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Riding speed (cells a second) | `SPD` | 12 |
| Boost multiplier, meter length, refill | `BOOST_X`, `BOOST_T`, `REFILL_T`, `REFILL_WAIT` | 1.75x, 1.6 s, 4 s, 0.5 s |
| Speed-up as a round goes on | `RAMP_AT`, `RAMP`, `RAMP_MAX` | from 12 s, +1.5% a second, up to +50% |
| Closing walls | `SHRINK_AT`, `SHRINK_EVERY`, `WARN`, `RINGS_MAX` | from 60 s, a ring every 1.2 s, 0.8 s warning, up to 24 rings |
| How long a crashed wake lingers | `FADE` | 1.1 s |
| Computer rider skill (EASY, NORMAL, HARD) | `CPUSK` | 0.25, 0.55, 0.85 |
| Ladder rivals | `nextMatch()`: `0.4 + 0.08 * (stage - 1)`, up to 0.95; `1 + Math.min(3, stage)` riders | sharper and more of them each match |
| Ladder grid speed | `speedOf()`: `1 + Math.min(0.2, 0.03 * (stage - 1))` | up to 20% faster |
| How far a computer rider looks | `cpuPick()`: `40 + sk * 600` open cells | 190 to 610 |
| Missed turns | `cpuPick()`: `(1 - sk) * (1 - sk) * 0.3` | 17% (EASY) to under 1% (HARD) |

### Adding things
- **New arena:** add `{ name, walls: [[x, y, width, height], ...] }` to `ARENAS` (cells, inside the border of 80 x 55). Keep every row and column in `STARTS` clear for at least 15 cells from each start; the arenas test checks that and that all the open floor is connected. Add 1 to the `arenaSet` wrap in `joinUpdate()` (`% 5`).
- **New colors:** add a letter to `PAL`; rider colours are in `SLOTS`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed (`sfx('name')` for rider events).

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 71 checks pass** (last run 2026-12-16):

| Check | Result |
|---|---|
| Soak: a bot rides the 1-player ladder for 30 simulated minutes on a fake controller's d-pad (deciding each cell with the computer-rider brain, boosting in bursts): no errors, games end and restart, every rider always sits on its own wake (2–4 games, about 40 rounds) | PASS |
| Soak: the bot wins rounds and matches (best game: 11 rounds won, reached match 4), grinds (6,000–8,700 grind cells), takes charge cells (12–19), boosts and cuts rivals off; rounds last a median of 40–42 s (shortest about 9–16 s, longest about 61–66 s) across all four arenas | PASS |
| Modes: title → join → play → over → results → title → join | PASS |
| Controller: connecting shows CONTROLLER READY; A opens the join screen with that controller in; Start begins a 1-player game; the d-pad turns; the stick turns; small drift (0.3) is ignored; holding A boosts and letting go stops; Start pauses and resumes; Select mutes; unplugging while boosting stops the boost; the keyboard still works | PASS |
| Solid wakes: riding into a rival's wake crashes you and credits the rival with the cut; turning back into your own wake crashes you; the arena wall crashes you | PASS |
| Turns: pressing straight back is ignored; two quick presses (up, left) make a tight U-turn into the next lane | PASS |
| Boost: 12 cells a second, 21 boosted; the meter runs dry after 1.6 s and refills slowly after you let go | PASS |
| Grinding: riding beside a wake scores 5 a cell on top of the cell itself (12 grind cells, +72 points in a second); none on open floor | PASS |
| Charge cells: riding through one fills the boost meter and scores 200; they appear by themselves on open floor clear of the riders | PASS |
| Rounds: the last rider moving wins; two riders reaching the same cell crash head-on without getting in, a draw when nobody else is left; a crashed wake lingers, then dissolves after 1.1 s while the round goes on | PASS |
| Long rounds: late in a round the grid speeds up (18 cells a second at 45 s); after a minute the outer ring flashes, then turns to wall and crashes a rider on it | PASS |
| Ladder: match 1 is a duel; 3 round wins take it (+6,765 with the cells ridden) and match 2 brings two rivals on FOUR POSTS; losing a match ends the game, then the results; with every human out, the round plays at triple speed | PASS |
| Computer riders: with a wall ahead and a 21-cell dead end on one side, every skill turns toward the open floor | PASS |
| Arenas: all 4 have every start line clear for 15 cells and their open floor connected | PASS |
| Multiplayer: two controllers start a 2-rider match; controller 2 turns only rider 2; Right Shift adds a second keyboard player; WASD and the arrows steer their own riders; only the host changes the settings on the join screen; 3 wins make a champion, then the standings, then A goes back to the join screen with everyone in | PASS |
| Vault core: the shared sound setting; two controllers read separately; preview mode plays by itself for 5 minutes, scores, ignores controllers and saves nothing; the controls card; the score display (a 7-digit score and high score stay clear of other text); high scores (an empty table, the initials box by keys and controller, the top 5, the game's own game overs handed to the table); repeatable runs; the vault link | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The suite passed 12 full runs, each with a different random seed (the last 6 after the final change to the tests) (replay any run with `SEED=<n> node tests/sim.js`). Three of the new checks were confirmed to fail on purpose-broken copies of the game (turning straight back allowed, no head-on rule, wakes that never dissolve); the head-on check was tightened after the first try showed it still passed without the rule.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-16): the preview picture (a duel with the cyan rider grinding along the orange wake and a charge cell in view); the lobby test with ten boxes; the device pass on a phone in portrait and landscape, a tablet and a desktop: the screen fits, the arrows and BOOST show only on touch screens and don't cover the screen, a tap starts the game, no console errors. Screenshots looked at: the title (over its background round), the controls card, the join screen with two keyboard players, a 4-rider match on fast forward, and the phone layouts.

Also measured during development (by hand-written scripts, not in the harness): the lobby preview (the computer steering P1) won about half its rounds in 10 minutes, with rounds of 12–54 s; in a race between four skill levels over 13 background rounds, the top skill won 7, HARD 2, NORMAL 3 and EASY none.

**Not yet tested:**
- A play session by a person: whether 12 cells a second is a good starting speed, whether the U-turn buffer feels right, whether NORMAL rivals are a fair first match, and how the sounds feel.
- A real couch match with 2–4 people: two players sharing one keyboard, real controllers (only fake ones in the harness) and rumble.
- Touch on a real phone or tablet: the arrow buttons, and whether swiping on the screen turns reliably.
- Actually installing it as an app from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in this game in a real browser (only the shared checks in Node).

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- More arenas, and arenas with gaps in the border that wrap around to the other side.
- Teams (2 against 2), where a teammate's wake doesn't crash you.
- A jump that hops one wake, on a long cooldown.
- More kinds of charge cell (a short shield, a wake that stays after you crash).

**Scoring and progress**
- Show the ladder's rival skill and the next arena between matches.

**Presentation**
- Background music during rounds (today: the start jingle and the round and match tunes only).
- A slow-motion replay of the crash that ended a round.

**Controls and platforms**
- Relative steering as an option (left and right buttons turn the rider, as some players prefer with one hand).
