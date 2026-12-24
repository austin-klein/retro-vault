# Fizztag

An original hot-potato tag party game for 1 to 4 players, in the style of the playground game and the arcade party games where everyone runs round one small screen. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, the Jellybobs, the fizz bottle, the pick-ups, the sounds, music and arenas are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/fizztag/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`). It goes live there once it's pushed to GitHub.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 15 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Run (any direction, diagonals too) | WASD (player 1) or arrows (player 2) | Left stick or d-pad (a small push walks slowly) | The stick (bottom left) |
| Dash | Space, Left Shift, Z, X or C (player 1); / , Right Shift, full stop, Right Ctrl, Numpad 0 or Enter (player 2) | A, X, Y, any shoulder or trigger (B too, during play) | DASH |
| Join (on the join screen) | Space (WASD side) or Right Shift / slash (arrows side) | A | Tap |
| Match settings (join screen, the host only) | Up/down picks a row, left/right changes it | D-pad | — |
| Start / continue | Space or Enter (the host) | Start, or A for the host | Tap the screen or DASH |
| Leave (join screen) | Esc goes back to the title | B | — |
| Pause / resume (shows the controls card) | P | Start (Options); A also resumes | ? button pauses; tap the screen to resume |
| Quit to the title while paused | Esc | B | — |
| Controls card (how to play) | H | Start (pauses and shows it) | ? button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus. When only one keyboard player has joined, both halves of the keyboard (and Enter) work for that player; a lone player can also use any controller and the touch controls at the same time.

**Running:** you run freely in any direction and slide along walls; running into the edge of a corner slides you round it. Your Jellybob speeds up and slows down quickly rather than stopping dead. **DASH** throws you forward in the way you're running (or facing, when standing still) for a moment, then needs 1.4 seconds to recharge; the bar on your side panel fills up and turns green when it's ready.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. Its rows: MOVE, DASH, QUIT WHEN PAUSED.

**Screen and buttons:** the game screen keeps its arcade shape (landscape, 320 x 240) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen hide the button. The on-screen controls appear only on touch screens: the stick on the left and DASH on the right in landscape, both below the game in portrait. The title screen shows the controls for whatever you're using. Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START OR A". The left stick ignores small drift (dead zone 0.35) and is analog: push it part way to walk slowly. Up to four controllers each take their own Jellybob. If the controller supports rumble, it buzzes when you join, dash, pass or catch the bottle, pop or win a round. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Fizztag is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `fizztag-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **Install the whole Retro Vault** from https://austin-klein.github.io/retro-vault/ to get every game, this one included, in one app.

---

## Features

### Game flow
- **Title screen:** the FIZZTAG logo over a live round between four computer players (dimmed, silent), the rules (bump to pass, close calls, outlasting a pop, winning a round, the two pick-ups, with their points), the start prompt and the controls line for keyboard, controller or touch. Every connected controller can join.
- **Join screen ("WHO'S PLAYING?"):** four slots. Each keyboard half, controller or the touch screen presses its dash button or A to take the next free slot (P1 cherry, P2 blue, P3 lemon, P4 lime). The first to join hosts: with two or more players the host sets **CPU PLAYERS** (OFF, EASY, NORMAL, HARD: computer players fill the empty corners), **ARENA** (TAKE TURNS, or one of the three) and **WINS NEEDED** (3, 5 or 7), then starts.
- **1 player: the ladder.** Match 1 is against two computer players; every match after against three. First to 3 rounds takes a match. Each match you win makes the rivals sharper and moves to the next arena. Lose a match and the game is over → results (bottles passed, close calls, pops outlasted, rounds won, the match reached, the score) → the top-5 high-score table (vault core, `VC.scores.submit` at game over; one-player scores only).
- **2–4 players: a match.** First to the wins needed is champion → final standings (wins, passes, close calls, times popped) → A or Space for a rematch with everyone still in, B or Esc to quit.
- **Every round:** the round number, the arena and who starts with the bottle, a 3-2-1 countdown, GO!, then everyone runs. When every human is out, the computer players finish the round at triple speed (FAST FORWARD).

### The Jellybobs
| Player | Look | Starts | Colour |
|---|---|---|---|
| P1 | A round jelly critter with big eyes, a little mouth and two stubby feet; drawn facing down, up and to the side, with a two-step hop | Top left | Cherry pink |
| P2 | The same critter | Bottom right | Blue raspberry |
| P3 | The same critter | Top right | Lemon |
| P4 | The same critter | Bottom left | Lime |

A popped Jellybob bursts in a spray of foam and floats away as a white ghost, leaving a foam puddle on the floor.

### The fizz bottle (the signature mechanic)
- One player holds the **fizz bottle**, carried above their head with a small marker in their colour. **Bump into anyone** and they have it. The holder runs 20% faster than everyone else, so they can catch up.
- The new holder is **caught out** for half a second (they flash and run at half speed) and **can't pass it straight back** to whoever gave it for 1.2 seconds; they can pass it to anyone else once the half second is up. The giver bounces away.
- The bottle **fizzes for a hidden time**: about 12 seconds for the first bottle of a round, about 2 seconds less for each one after (never under about 5). Bubbles rise from its cap; in its last 2.5 seconds it shakes hard, flashes red and ticks faster and faster.
- When it **pops**, its holder is out of the round. Everyone still in has outlasted it. After 1.4 seconds a **new bottle** goes to a random player still in, who first **shakes it up** for a second, standing still, which gives everyone else a head start.
- The last one in wins the round, called 0.8 seconds after the last pop. Because only one bottle is ever out, a round can't end in a draw, and it always ends (usually 20–40 seconds).

### Dash
A quick burst (170 pixels a second for 0.16 s, about three times running speed) in the way you're running, on a 1.4-second cooldown. The holder dashes to catch someone; everyone else dashes to get away. Walls stop a dash like anything else.

### Pick-ups
One turns up every 6–8 seconds (at most 2 at once) on open floor at least 40 pixels from everyone, bobbing on a little crate, and fades after 12 seconds (blinking for its last 3).
- **ZIP** (a yellow bolt): run 35% faster (and dash a little further) for 4 seconds.
- **BUBBLE** (a blue bubble): for 6 seconds, the next tag on you is blocked: the bubble bursts, the holder bounces off and has to wait half a second to try again.

### Arenas
Three original layouts, each 15 x 13 tiles, mirrored left to right and top to bottom, with every floor tile connected, open start corners and no dead ends (every floor tile has at least two ways out, so there's always somewhere to run):
- **SODA SHOP:** pink-and-cream checkered floor, mint counters in four corner brackets and one in the middle.
- **ROOFTOP:** slate tiles at night with a grid of chimneys.
- **BOARDWALK:** wooden planks, two long benches, and side rails round a centre bar.

### Computer players
- **With the bottle** (`brain()`, `steer()`): it chases the rival it can reach soonest by walking distance (one with a BUBBLE counts as further away, and it skips the one it can't pass back to), heads straight at them once in sight (leading a moving target a little) and dashes when close.
- **Without it:** it looks at every floor tile within about 6 tiles' walk and picks one far from the holder that it can reach well before the holder can, preferring open floor and avoiding dead ends; when the holder closes in within sight, it also runs directly away and dashes. With no bottle about, or the holder far away, it fetches a pick-up within reach.
- Weaker players think more slowly (every 0.12–0.18 s at the sharpest to about 0.4–0.5 s at EASY), pick less well, lead less and dash less often. A player that keeps pushing into a wall without moving wiggles free.
- Measured: four computer players (skill 0.7) pass each bottle about 2.2 times on average, the first pass about 5 seconds after it appears (including the shake-up); a NORMAL player with the bottle catches a player who stands still in about 3 seconds; a sharp one keeps away from a player chasing it straight for at least 3 seconds.

### Scoring (1 player)
| Event | Points |
|---|---|
| Passing the bottle | 100 |
| A close call: passing it in its last second | +250 more |
| A rival pops while you're still in | 300 |
| A pick-up | 50 |
| Winning a round | 1,000 |
| Winning a match | 3,000 x the match number |

### Presentation
- 320 x 240 landscape screen: the arena in the middle (painted once into its own picture when it's built), a side panel per player (name, a live Jellybob with the bottle above it if they hold it, or OUT; round wins as pips; IT! flashing or RUN!; the dash meter; ZIP and BUBBLE icons while they last), and the score strip on top (1UP score, high score, the match and which bottle of the round it is; in a multiplayer match the round number and the wins needed).
- A shaking, bubbling bottle that flashes red near the end, a dash after-image and kicked-up crumbs, speed lines with ZIP, a ring for BUBBLE, a foam burst and a little screen shake on a pop, floating pop-ups (PASS +100, CLOSE CALL!, SURVIVED +300, BLOCKED!, P2 POPS!), a banner for each new bottle (P3 HAS THE FIZZ!), flashing 1UP.

### Sound (all generated by Web Audio; there are no audio files)
Pass "boing", close-call chime, dash whoosh, bubble block, bottle fizz, the warning ticks, the shake-up, the pop, pick-up chime, countdown beeps, GO, round win, round lost, match win fanfare, join, leave and menu ticks, and an original start jingle. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (320 x 240), `S` (render scale), fonts, `rnd`, `clamp` |
| **pixel sprites** | `PAL`, `mk()`, the Jellybob (`BODY`, `FEET`, recoloured per slot from `SLOTS`), the bottle (`BOTTLE_ROWS`, a normal and a red-hot version), the pick-up icons (`ICONS`), `SPR`, `spr()`, `txt()`, `txtS()`, `circ()` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings, Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.rumble()`), the controls card and its **?** button, the high-score table (`VC.scores`), screen fitting, full screen, the vault link, preview mode and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound; `sfx()` plays arena sounds only in a real game, never behind the title. |
| **the arenas** | `T` (16-pixel tiles), `AX`/`AY` (where the arena sits), `GW` x `GH` (15 x 13), `ARENAS` (the layouts as text, with their colours), `SPAWN`, `grid` (0 floor, 1 wall), `paintArena()`, `buildArena()`, `cellAt()`, `wallAt()`, `boxHit()` (a body's 9 x 9 box against walls), `los()` and `fatClear()` (clear straight lines) |
| **game state** | Tuning constants and points, `fizzLen()`, `mode`, `phase`, `fizz` (holder, time left, pops this round, the wait for the next bottle), `players` (who joined, with their input source), `roster` (this match's players and their stats), `units` (this round's Jellybobs), the join and leave functions, `fillCpu()`, `beginMatch()`, `nextMatch()` (the ladder), `makeUnit()`, `nextRound()`, `gameOver()`, `matchOver()`, `quit()`, pop-ups, `foam()` and `bits()` |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. |
| **input** | Input sources `kA` (WASD + Space/Left Shift/Z/X/C), `kB` (arrows + slash/Right Shift/full stop/Numpad 0/Right Ctrl, and Enter during play) and `p0`–`p3` (controllers); touch (the stick `TS` and DASH) feeds `kA`. `readKeys()` builds each source's `{mx, my, dash}`; `srcIn()` and `soloIn()` hand them to a player; `menuActs()` turns presses into join/start/back; `menuMoves` are new direction presses for the join screen. |
| **controllers** | `pollPads()` calls `VC.poll()` and maps each controller into `PADIN[index]`: the stick or d-pad gives `mx, my` (analog), A/X/Y/shoulders/triggers (and B during play) dash, B is back on menus, Start pauses, `moved` is a newly pressed direction. `buttons` in the `vaultCore({...})` call. |
| **running, dashing and bumping** | `slide()`, `moveUnit()` and `nudge()` (walls one axis at a time, sliding round corners), `moveBy()` (2-pixel steps), `speedOf()`, `control()` (one player's frame: timers, dash, speeding up and slowing down, knock-backs, getting unstuck), `bodies()` (pushing apart), `tags()`, `kick()`, `passTo()`, `block()`, `give()`, `fizzStep()`, `popBottle()`, `knockOut()`, `itemStep()`, `take()` |
| **computer players** | `field()` (walking distance from a tile to every floor tile, 8 ways), `pathDir()` (which way to go down a field), `open4()`, `brain()` (a plan: chase, flee or go to a spot), `steer()` (the plan as this frame's input), `cpuThink()`, `inputFor()` |
| **update** | `settle()` (particles, pop-ups), `ride()` (one frame of play), `attract()` (the title's background round), `world()` (countdown, play, fast forward, round end), `checkEnd()`, `endRound()`, `resolve()`, `joinUpdate()`, `update()` |
| **drawing** | `drawArena()`, `drawBob()`, `pips()`, `panel()`, `hud()`, `drawTitle()`, `drawJoin()`, `drawResults()`, `draw()`, `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` starts a 1-player game under `#preview` (the lobby's live monitor), where the computer-player brain moves P1 too (`auto` in `makeUnit()`), and starts a new one after the results. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, reads the keys and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (320 x 240), taken from the demo by `node tools/browser-check.mjs previews --only fizztag`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from P1's Jellybob with the bottle on its head by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` for a rematch). `paused` is a separate flag that only applies during `play`.

### Round phases (`phase`, in `world()`)
```
count (3-2-1, 2.4 s; the first holder is named) --> ride --(one player left, 0.8 s later)--> end (2.6 s) --> next round / next match / game over / champion
                                                      |
                                                      +-- bottle pops: holder out; 1.4 s later a new, shorter bottle goes to someone still in
                                                      +-- every human out, 2+ computer players left: fast = true (triple speed)
```

### The bottle (`fizz`, in `fizzStep()`)
- `fizz.holder` set: `fizz.t` counts down; under `WARN` it ticks and flashes; at 0, `popBottle()`.
- `fizz.holder` empty (just popped): `fizz.gap` counts down `POP_GAP`, then `give(someone, true)` with `fizzLen(fizz.n)` seconds and a shake-up.

### Player states (`u.state`)
- `alive`: running; `u.x, u.y` in pixels, `u.vx, u.vy` its running speed, `u.kx, u.ky` a knock-back that fades. Timers: `dashT`/`dashCd` (dash and its recharge), `catchT` (just caught the bottle), `backT` with `backFrom` (can't pass back to them), `passCd` (bounced off a bubble), `shakeT` (shaking a fresh bottle), `zipT`, `shieldT`.
- `out`: popped for the rest of the round.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Running speed (pixels a second) | `RUN`, `HOLD_K`, `ZIP_K`, `ACCEL` | 56; the holder x1.2; ZIP x1.35; speeds up at 12 |
| Dash | `DASH_V`, `DASH_T`, `DASH_CD` | 170 px/s for 0.16 s, every 1.4 s |
| Passing | `TOUCH`, `CATCH`, `NO_BACK`, `KICK` | within 11.5 px; caught out 0.5 s; no pass back for 1.2 s; bounce 130 |
| How long a bottle fizzes | `fizzLen()` | 12 s, 2 s less each bottle, at least 5 (± about 1) |
| Warnings and gaps | `WARN`, `SHAKE_T`, `POP_GAP`, `END_WAIT` | flashes for the last 2.5 s; 1 s shake-up; 1.4 s to the next bottle; 0.8 s to call the round |
| Pick-ups | `ITEM_EVERY`, `ITEM_MAX`, `ITEM_LIFE`, `ZIP_T`, `BUBBLE_T` | every 6–8 s, 2 at once, last 12 s; ZIP 4 s; BUBBLE 6 s |
| Computer player skill (EASY, NORMAL, HARD) | `CPUSK` | 0.25, 0.55, 0.85 |
| Ladder rivals | `nextMatch()`: `0.35 + 0.1 * (stage - 1)`, up to 0.95; 2 rivals in match 1, then 3 | sharper each match |
| How often they think | `cpuThink()`: `0.12` (holding) or `0.18` + `(1 - skill) * 0.35` s | |
| How eagerly they dash | `brain()`: `0.25 + 0.65 * skill` chasing, `0.2 + 0.7 * skill` fleeing; `steer()`: chasing within `30 + 18 * skill` px | |

### Adding things
- **New arena:** add `{ name, floor: [two colours], dot, top, side, trim, rows: [...] }` to `ARENAS`: 13 rows of 15 characters, `#` wall, `.` floor. Keep the border all wall, the start tiles (`SPAWN`) and the tiles beside them open, the layout mirrored both ways, and no dead ends; the arenas test checks all that and that every floor tile is connected. Add 1 to the `arenaSet` wrap in `joinUpdate()` (`% 4`).
- **New pick-up:** add an icon to `ICONS`, a name to `ITEM_N`, its effect to `take()` (and a timer to `makeUnit()` and `control()`), how it's chosen in `itemStep()`, and teach the computer players about it in `brain()` if it changes how they should play.
- **New colors:** add a letter to `PAL`; player colours are in `SLOTS`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed (`sfx('name')` for arena events).

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 102 checks pass** (last run 2026-12-17):

| Check | Result |
|---|---|
| Soak: a bot plays the 1-player ladder for 30 simulated minutes on a fake controller's stick (moving with the computer-player brain, pressing A to dash): no errors, nobody ever ends up inside a wall, only players still in hold the bottle, and no computer player stands stuck in one spot for 8 seconds while a bottle is about (3–8 games, 54–60 rounds) | PASS |
| Soak: the bot wins rounds and matches (reached match 2–6), plays all three arenas, passes the bottle 70–89 times (4–12 close calls), dashes 225–287 times, takes 32–67 pick-ups and outlasts 67–98 pops; the bottle changes hands 258–299 times in all; rounds last a median of 25–34 s (22–37 s) | PASS |
| Modes: title → join → play (someone starts with the bottle) → three lost rounds → game over (the score goes in the top-5 table) → results → title → a new game from 0 | PASS |
| Controller: connecting shows CONTROLLER READY; A opens the join screen with that controller in; Start begins a 1-player game; the stick runs; the d-pad runs; small drift (0.3) is ignored; A dashes; Start pauses and resumes; Select mutes; unplugging while running stops the player; the keyboard still works | PASS |
| Passing: running into a rival hands them the bottle (+100); the new holder is caught out and the giver bounces away; it can't go straight back, but can go to anyone else, and back after 1.2 s; passing it in its last second is a close call (+350 in all) | PASS |
| The pop: the first bottle of a round fizzes 11–13.5 s; when it pops the holder is out, everyone still in outlasted it (+300 for you); 1.4 s later a shorter bottle goes to someone still in, who shakes it up standing still; the last one in wins the round a moment later (+1,000); when you pop, the rest of the round plays at triple speed; bottles get shorter and never go under 4 s | PASS |
| Dash and speed: running is 56 px/s; a dash covers 35 px where running covers 12; it needs 1.4 s to recharge; the holder runs 20% faster; walls stop even a dash | PASS |
| Pick-ups: ZIP is taken by running over it (+50), runs 35% faster and wears off after 4 s; BUBBLE blocks one tag and bursts, and the next tag gets through; new ones turn up on their own, away from everyone | PASS |
| Ladder: three round wins take match 1 (3 x 1,000 + a 3,000 match bonus); match 2 has three sharper rivals on ROOFTOP, from round 1 with no wins | PASS |
| Arenas: all 3 are 15 x 13, walled, mirrored both ways, all their floor tiles connected, open start corners, no dead ends; building one fills in its walls | PASS |
| Computer players: on the title, four of them pass each bottle about 2.0–2.5 times, the first pass 4.5–5.4 s after it appears; one with the bottle catches a player who stands still (in about 3 s); a sharp one keeps away from a player chasing it straight for 3 s (3 of 3 tries) | PASS |
| Multiplayer: two controllers start a 2-player match; each controller moves and dashes only its own player; B dashes during play; four controllers fill all four corners; A joins and B leaves on the join screen; the host changes the settings with the d-pad; computer players fill empty corners and the chosen arena is played; first to 3 takes the match, never counts for high scores, ends on the standings, and A goes back to the join screen with everyone in; two keyboard players (the arrows and Right Shift drive only player 2) | PASS |
| Vault core: the shared sound setting; two controllers read separately; preview mode plays by itself for 5 minutes, scores, ignores controllers and saves nothing; the controls card; the score display (a 7-digit score and high score stay clear of other text); high scores (an empty table, the initials box by keys and controller, the top 5, the game's own game overs handed to the table); repeatable runs; the vault link | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The final version passed 7 full runs with different random seeds (replay any run with `SEED=<n> node tests/sim.js`). Four checks were confirmed to fail when the rule they test is broken: the arenas check failed on the first BOARDWALK (it had a one-tile pocket inside its side benches, now redrawn), and purpose-broken copies with no "can't pass straight back" rule, a pop that knocks nobody out, and a BUBBLE that never blocks each failed their checks. One check was loosened for a timing reason, not a game one: the new-bottle check read the timer up to 0.3 s after the bottle was handed out.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-17): the preview picture (a 3-player round in the SODA SHOP, the yellow player holding the bottle); the lobby test with thirteen boxes; the device pass on a phone in portrait and landscape, a tablet and a desktop: the screen fits, the stick and DASH show only on touch screens and don't cover the screen, a tap starts the game, no console errors. Screenshots looked at: the preview, the phone upright and on its side, the desktop, and the app icon.

Also measured during development (by hand-written scripts, not in the harness): the lobby preview (the computer moving P1 at skill 0.7 against the ladder's rivals) played one game for 10 minutes and reached match 4, with rounds of 23–36 s. The holder first ran 12% faster; computer players then passed each bottle only about 1.8 times, with the first pass after about 6 s, so the holder was made 20% faster and dashes from a little further away (now about 2.2 passes a bottle, the first after about 5 s).

**Not yet tested:**
- A play session by a person: whether the running speed, the 20% holder boost, the dash and the 12-second first bottle feel right, whether the hidden timer is fair enough with its warning, and how the sounds feel.
- A real couch match with 2–4 people: two players sharing one keyboard, real controllers (only fake ones in the harness), the analog stick and rumble.
- Touch on a real phone or tablet: the stick and DASH.
- Actually installing it as an app from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in this game in a real browser (only the shared checks in Node).

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- More pick-ups: a sticky puddle you leave behind, a decoy bottle, ice that freezes the fizz for a few seconds.
- Teams (2 against 2): pass only to the other team, and a team is out when both have popped.
- A "two bottles" party mode for 4 players.
- More arenas, including one with slippery floor or moving tables.

**Scoring and progress**
- Show the ladder's rival skill and the next arena between matches.

**Presentation**
- Background music during rounds (today: the start jingle and the round and match tunes only).
- A soda-fountain splash across the arena when the last bottle of a round pops.

**Controls and platforms**
- An option to show the bottle's time left as a number, for younger players.
