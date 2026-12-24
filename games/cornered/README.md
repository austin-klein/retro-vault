# Cornered

An original top-down arena shooter for 1 to 4 players, in the spirit of the bank-shot tank duels of late-1970s arcades and modern couch arena shooters. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music and maps are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/cornered/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`).
- **Run tests:** `node tests/sim.js` from this folder. It takes about 15 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Move (and aim the way you move) | WASD (player 1) or arrows (player 2) | Left stick or d-pad | The stick (push it most of the way) |
| Aim separately | — | Right stick (twin-stick: walk one way, shoot another) | — |
| Aim standing still | Hold Left Shift or X (player 1), Right Shift (player 2) while pressing a direction | — | A small push on the stick turns without walking |
| Fire (3 shots, then a reload) | Space or C (player 1), / or Enter (player 2) | A, X or either trigger | FIRE |
| Dodge-roll | E or Q (player 1), . or Right Alt (player 2) | B, Y or either shoulder | ROLL |
| Join (on the join screen) | Space (WASD side) or / (arrows side) | A | Tap |
| Start / continue | Space or Enter (the host) | Start, or A for the host | Tap the screen or FIRE |
| Leave (join screen) | — | B | — |
| Pause / resume (shows the controls card) | P | Start (Options); A also resumes | ? button pauses; tap the screen to resume |
| Quit to the title while paused | Esc | B | — |
| Controls card (how to play) | H | Start (pauses and shows it) | ? button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus. When only one keyboard player has joined, both halves of the keyboard (and Enter) work for that player. A lone player can also use any controller and the touch controls at the same time.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. Its rows: MOVE + AIM, AIM (controller), AIM STANDING STILL (keyboard and touch), FIRE (3, THEN RELOAD), DODGE-ROLL, QUIT WHEN PAUSED.

**Screen and buttons:** the game screen keeps its arcade shape (landscape) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The touch controls appear only on touch screens: a stick on the left and ROLL and FIRE on the right in landscape, all below the game in portrait. The title screen shows the controls for whatever you're using. Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** up to four controllers at once, each driving its own gunner. Any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up. The left stick ignores small drift (dead zone 0.35), the right stick ignores pushes under 0.3. If a controller supports rumble, it shakes when that player fires, rolls, joins or is knocked out, and when they win a round. Keyboard and touch keep working alongside.

---

## Install on a device

Cornered is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `cornered-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, but there's no app icon and no offline cache (not needed for a local file).

---

## Features

### Game flow
- **Title:** the CORNERED logo over a dimmed map with a gunner in each corner, the four rules (3 shots then a reload, shots bounce once, roll through fire, slow rounds close the walls in), the solo points, "1-4 PLAYERS: EVERY CONTROLLER JOINS" and a controls line for keyboard, controller or touch.
- **Join screen ("WHO'S PLAYING?"):** four cards. Space (WASD side), / (arrows side), A on any controller or a tap joins; B leaves. The host (P1's card) picks **CPU RIVALS** (OFF, EASY, NORMAL, HARD; a solo player can't pick OFF) and **MAP** (TAKE TURNS, NEON YARD, PRISM HALLS) with up/down and left/right, then starts.
- **1 player, the ladder:** you against three computer rivals in a match, first to 5 round wins. Win the match and the next one starts with sharper rivals (+0.06 skill each match, up to 0.97). Lose a match and it's game over → results → title. The score and the top-5 high-score table (3-letter initials, the vault core's `VC.scores`, saved in `retro-vault-scores`; new tables start empty) are for this mode.
- **2-4 players, a match:** everyone who joined, plus computer rivals in the empty corners if CPU RIVALS isn't OFF. First to 5 round wins is the champion → final standings (wins, KOs, accuracy, bank-shot KOs) → A for a rematch with everyone still joined, B to quit.
- **Each round:** everyone starts in a corner (P1 top-left, P2 bottom-right, P3 top-right, P4 bottom-left, so two players start in opposite corners), a ROUND banner with the map's name, a 3-2-1 countdown and GO!. One hit knocks a gunner out. The last one standing wins the round; if the last two go down together, or nobody wins in 100 seconds, it's a DRAW. With TAKE TURNS the maps alternate every round.
- **Fast forward:** when every human is out, the computer players finish the round at double speed ("FAST FORWARD" blinks at the bottom).

### The gunners
| Who | Look | Notes |
|---|---|---|
| P1 / YOU | Pink | Player 1, or you in the ladder |
| P2 / CPU2 | Cyan | |
| P3 / CPU3 | Yellow | |
| P4 / CPU4 | Green | |

A round helmet seen from above with a pale visor and a short barrel, turned to face its aim. Little feet step while walking; a rolling gunner spins and leaves a trail. Three dots under each gunner show the shots left, or a yellow bar while reloading. Human players get a short dotted sight line, and in a match a colour arrow above their head.

### Shooting
- **3 shots, then a reload:** `AMMO=3` shots, at most one every 0.17 s. The third shot starts a 1.1 s reload (`RELOAD`). A part-used clip tops back up after 1.6 s without shooting (`TOPUP`). Firing on empty clicks.
- **Fast but visible:** bullets fly at 165 px/s (`BSPD`), so crossing the whole 304-px arena takes almost 2 seconds. Each is a bright square with a short trail in its shooter's colour, and turns yellow once it has bounced.
- **One hit:** a bullet within 5.5 px of a gunner's centre knocks them out (`HITR`).
- **Walls and pillars block bullets.**
- **One bounce:** the first wall a bullet hits bounces it (the face it hits decides the new direction; a corner sends it straight back). The second wall stops it. This makes **bank shots** round corners possible, and they score double.
- **Bank shots can backfire:** your own bullet can't hit you until it has bounced, but after that it can, so firing point-blank into a wall knocks you out ("OOPS!").

### Dodge-roll
- A quick dive: 0.26 s at 170 px/s, about 45 px (three times as far as walking in the same time), in the direction you're moving, or the way you're aiming if you're standing still.
- **No bullet can hit you mid-roll.** You can't fire while rolling.
- 1.3 s cooldown (`ROLL_CD`).

### Closing walls
- From 30 seconds into a round (`CLOSE_AT`), every 4 seconds (`CLOSE_EVERY`) the next ring of floor flashes red for 1.5 s (`WARN`), then fills in with glowing orange-edged wall. The first time, a banner says THE WALLS ARE CLOSING IN, HEAD FOR THE MIDDLE.
- A gunner still standing in a ring when it fills in is **CRUSHED** (knocked out, no one gets the KO). Bullets inside it vanish.
- The walls stop after 7 rings (`CLOSE_MAX`), leaving a middle box of about 12 x 8 tiles with cover still in it, so the last fighters can't hide forever.

### Maps
The arena is 38 x 24 tiles of 8 px. Each map is drawn as its top-left quarter and mirrored both ways, so every corner start is exactly as fair as the others. Every floor tile can be reached and there are no one-tile squeezes.
- **NEON YARD** (cyan): open ground with scattered pillars, an L-shaped wall guarding each corner start, wall stubs that cut the long lanes along the top, bottom and sides, and two tall pillars in the middle with a gap between them.
- **PRISM HALLS** (magenta): each start sits in a walled room with two doorways; long halls run along the top and bottom, with L-shaped walls, long side walls and a square pillar dead centre. More corners to peek round and more bank-shot angles.

### Computer rivals
Skill 0 to 1: EASY 0.3, NORMAL 0.6, HARD 0.9. Two or three times a second each one decides to:
- **head for the middle** when the walls are about to close (HARD and NORMAL start earlier),
- **take cover** when reloading in the open (the nearest tile within 7 steps the rival can't see; not EASY),
- **shoot** a rival it can see: after a short reaction time (0.25 to 1 s), turning at a limited speed, with aim error that shrinks with skill and leading a moving target more the better it is; NORMAL and HARD strafe sideways while shooting,
- **bank a shot** off a wall at a rival it can't see (NORMAL and HARD sometimes; it tries 72 angles along the bullet's real path),
- or **hunt**: follow the shortest walking path toward the nearest rival.

They also **dodge**: a bullet heading their way, if they notice it (EASY about half the time, HARD about nine in ten), makes them side-step or roll out of its path after a reaction time. They hold fire for about a second after GO, and they pick the nearest target, human or computer. A rival stuck against a wall side-steps randomly.

### Scoring (1 player)
| Event | Points |
|---|---|
| Knock out a rival | 200 |
| Knock out a rival with a bank shot | 400 |
| Win a round | 500 |
| Win a match | 3000 x match number |

### Presentation
- 320 x 240 landscape. The top 38 px is the score area: in the ladder, 1UP (flashing) and the score right-aligned under it, HIGH SCORE in the middle, the match number and map name on the right, and a row of the four players with five round-win dots each. In a match, each player's name and dots, with the map and round number underneath.
- Each map has its own floor, grid and neon wall-edge colours (the edges pulse). Closed rings are dark red with orange edges.
- Explosions of sparks and a ring on a knockout, muzzle sparks, bounce sparks, screen shake, floating pop-ups (200, BANK 400, KO, BANK SHOT, CRUSHED, OOPS!), names over each gunner during the countdown, round banners, CHAMPION! with the winner spinning, GAME OVER with who took the match.
- The cabinet: a hot magenta marquee with a cyan logo, a pink-edged bezel and scanlines.

### Sound (all generated by Web Audio; there are no audio files)
A shot (pitched per player), a bounce ping, a fizz when a bullet stops, an empty click, a reload chirp, the roll whoosh, the knockout blast, the crush, the closing-wall warning beeps and the slam when a ring fills in, countdown beeps and GO, join chimes (one per slot), a "hey" on the join screen, leave, round won and round lost tunes, the match-won tune, the champion fanfare and an original start jingle. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W=320, H=240`, render scale `S`, fonts, `rnd`, `clamp`, `angDiff`, `hi` (set from `VC.scores.best()`) |
| **pixel sprites** | `PAL`, `mk()`, `GUNNER` (one sprite, recoloured per slot in `SLOTS`), `SPR`, `sprO()` (draw with an origin and rotation), `txt()`, `txtS()`, `circ()` |
| **maps** | Arena size (`C, R, T, OX, OY`), `MAPS` (name, colours, top-left quarter `q`), `SPAWN`, `RING` (distance from the outer wall, for closing), `buildMap()`, `cellAt()`, `wallAt()`, `tileC()`, `boxHit()` (a 7 x 7 body against walls), `los()` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings (`retro-vault-settings`: sound on/off), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.rumble()`), the controls card and its **?** button (`controls`, `paused`, `pause` in the call; `VC.help()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound, built from the core's `tone`/`noise`/`melody`. |
| **game state** | Tuning constants (see below), `mode`, `phase`, `players` (join screen), `roster` (match players with stats), `units` (gunners in the arena), `bullets`, `parts`, `pops`; `openJoin()`, `joinSrc()`, `leaveSrc()`, `beginMatch()`, `nextMatch()` (ladder), `makeUnit()`, `nextRound()`, `matchOver()`, `gameOver()`, `quit()`, `addScore()` |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch (sizing, full screen and the VAULT button come from the core). |
| **input** | Keyboard sets `A_*` (WASD side) and `B_*` (arrows side); `readKeys()` builds `KIN.kA`, `KIN.kB` and the merged `KIN.kM`. The touch stick writes `TS` (a push under 55% means "aim standing still"); FIRE and ROLL set one-frame flags. `srcIn()` gives a player's input by source; `soloIn()` merges everything for a lone player; `menuActs()` lists this frame's join/start/back presses. |
| **controllers** | `pollPads()` calls `VC.poll()` and fills `PADIN[index]`: left stick or d-pad moves, right stick (axes 2 and 3) aims, `fire` (buttons 0, 2, 6, 7), `roll` (1, 3, 4, 5), `back` (1), `start`. The button map is `buttons` in the `vaultCore({...})` call. `rumble(src, ms, strength)` shakes only that player's controller. |
| **gunners** | `moveUnit()` (one axis at a time, `nudge()` slides you round corner edges), `control()` (reload, aim, roll, walk, fire), `fire()`, `bulletsStep()` (2-px steps, one bounce, hits), `ko()` |
| **closing walls** | `closing(dt)`: warning, filling a ring, crushing whoever is in it |
| **computer players** | `field()` (walking distance to a tile), `pathDir()`, `fatClear()`, `centerField()`, `coverCell()`, `traceShot()` and `bankFind()` (bank-shot search), `decide()` (picks a plan), `cpuThink()` (dodging, aiming, firing every frame), `inputFor()` |
| **update** | `tick()` (one step of the arena), `world(dt)` (countdown, fast forward, particles, round end), `checkEnd()`, `endRound()`, `resolve()`, `joinUpdate()`; `update(dt)` switches between modes. |
| **drawing** | `drawArena()`, `drawUnit()`, `drawBullets()`, `hud()`, `pips()`, `drawTitle()`, `drawJoin()`, `drawResults()`, `draw()`, `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the lobby's live monitor: a 1-player ladder in which the computer-player logic also steers P1 (skill 0.8). The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, reads the keys and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (320 x 240), taken from the demo by `node tools/browser-check.mjs previews --only cornered`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from the P1 gunner by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` for a rematch). `paused` is a separate flag that only applies during `play`. Inside `play`, `phase` is `count` (3-2-1) → `fight` → `end` (the round banner, 2.6 s) → the next round's `count`.

### Computer player plans (`u.ai.mode`, set in `decide()`)
```
            walls about to close ──> center ──(safe)──┐
                                                      v
 hunt ──(rival in sight)──> shoot ──(clip empty)──> cover / wait ──(reloaded)──> hunt
   │                          ^
   └──(no sight line, a one-bounce path)──> bank ──(fired)──> wait
 any plan: a noticed bullet on course ──> side-step or roll (dodgeT), then back to the plan
```

### Gunner states (`u.state`)
`alive`, or `dead` (knocked out or crushed; it stays dead until the next round).

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Walk speed | `SPD` | 58 px/s |
| Bullet speed | `BSPD` | 165 px/s |
| Shots per clip, reload, top-up | `AMMO`, `RELOAD`, `TOPUP` | 3, 1.1 s, 1.6 s |
| Roll | `ROLL_T`, `ROLL_SPD`, `ROLL_CD` | 0.26 s, 170 px/s, 1.3 s cooldown |
| Closing walls | `CLOSE_AT`, `CLOSE_EVERY`, `WARN`, `CLOSE_MAX` | 30 s, 4 s, 1.5 s, 7 rings |
| Round time limit | `TIME_UP` | 100 s (a draw) |
| Rounds to win a match | `WIN_N` | 5 |
| Computer skill levels | `CPUSK` | 0, 0.3, 0.6, 0.9 |
| Ladder: rivals get sharper | `nextMatch()`: `+.06*(stage-1)` | up to 0.97 |
| Reaction before first shot | `decide()`: `ai.react=.75-.55*sk+rnd(0,.25)` | 0.25–1 s |
| Aim error | `decide()`: `ai.err=rnd(-1,1)*((1-sk)*.25+.05)` | ±0.22 rad EASY, ±0.075 HARD |
| Time between shots | `cpuThink()`: `ai.fireW=rnd(.1,.3)+(.7-.55*sk)` | |
| Chance to notice a bullet | `cpuThink()`: `.25+.7*sk` | 46% EASY, 88% HARD |
| Hold fire after GO | `makeUnit()`: `fireW:1.3-.6*skill` | 0.8–1.1 s |

### Adding things
- **New map:** add an entry to `MAPS` with a name, its five colours and a 19 x 12 top-left quarter (`#` wall, `.` floor; row 0 and column 0 are the outer wall). Keep the corner tiles at `SPAWN` (column 2, row 2) open, avoid one-tile gaps, and leave some cover inside the middle box (rows 8–11, columns 13–18 of the quarter). Add its name to `MAPN` so the join screen can pick it. The `maps` test checks every map in `MAPS` automatically.
- **New colours:** add a letter to `PAL`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 89 checks pass** (last run 2026-12-14):

| Check | Result |
|---|---|
| Soak: a bot plays the 1-player ladder for 30 simulated minutes on a fake controller (left stick, right stick, A, B, driven by the computer-player brain): no errors, games end and restart (5 games, 154 rounds) | PASS |
| Soak: the bot scores knockouts and wins rounds (counted over its best game since 2026-12-16; it used to read only the game in progress when the soak ended, which failed once when that game had just started), both maps come up, rounds last a median of 7 s (longest 16 s) | PASS |
| Modes: title → join → play → over → results → title → join | PASS |
| Controller: connecting shows CONTROLLER READY; Start opens the join screen and starts a solo game; left stick walks and aims; d-pad walks; drift ignored; right stick aims without moving; walking one way while aiming another; A and the right trigger fire; B rolls 45 px; the roll cooldown; a shoulder rolls; Start pauses, A resumes; unplugging mid-move stops the gunner; the keyboard still works | PASS |
| Keyboard: S walks and aims down; Left Shift + D turns without moving; two keys aim diagonally; Space fires; E rolls; WASD and arrows join as two players, each moves only their own gunner, / fires only for the arrows player | PASS |
| One hit: a single shot knocks a rival out (+200); the last one standing wins the round (+500); the next round starts with everyone back in their corners | PASS |
| Walls stop a shot between two gunners; a bullet bounces off the first wall and stops at the second | PASS |
| Bank shot: a banked shot knocks out a rival you can't see (+400); your own shot fired into a wall comes back and knocks you out | PASS |
| Ammo: three shots, then nothing until the 1.1 s reload; a part-used clip tops up after 1.6 s | PASS |
| Roll: 45 px in 0.26 s (walking covers 15 px); a bullet passes through a rolling gunner but hits one standing still | PASS |
| Closing walls: the outer ring flashes at 30 s and crushes a gunner standing in it; a round where nobody moves still ends (a draw at 31 s); the walls stop at ring 7, leaving 76 floor tiles and 20 tiles of cover in the middle | PASS |
| Maps: both mirrored both ways, every floor tile reachable (692 and 696), spawns clear, no one-tile squeezes, the two layouts differ | PASS |
| Computer rivals: HARD knocks out a player who stands still (1.6–3.3 s); rivals dodge a shot from 70 px, HARD far more than EASY (90% vs 45% in the last run); 10 minutes of computer-only matches: 63 rounds, all end (median 7 s, longest 20 s), 56 bank-shot KOs, HARD beat EASY 58 rounds to 5 | PASS |
| Couch play: 2 and 4 controllers each drive and fire only their own gunner; join and leave on the join screen; 5 round wins make a champion, then the standings, then A goes back to the join screen with everyone still in; with every human out, the round plays at double speed | PASS |
| Vault core: the shared sound setting (M and Select, saved and read by the next game); two controllers read separately; preview mode plays by itself for 5 minutes, scores, ignores controllers and saves nothing; the controls card (first visit, every keyboard and controller control, pause, H, controller buttons); the score display (a 7-digit score and high score stay clear of other text); repeatable runs; the vault link | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The suite passed 5 runs in a row after the last change, each with a different random seed (replay any run with `SEED=<n> node tests/sim.js`).

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14): the lobby test (the Cornered box, its picture and live demo); the device pass on a phone in portrait (390 x 844) and landscape (844 x 390), a tablet and a desktop: the screen fits, the stick and the FIRE and ROLL buttons show only on touch screens and don't cover the screen, a tap starts the game, no console errors. Screenshots of the title, a fight, the closing walls, the join screen and the phone layouts were looked at.

Also confirmed during development (by hand-written checks, not in the harness):
- The first version's computer players were far too deadly (bots-only rounds lasted 1–3 seconds). They now react before their first shot, aim less exactly, wait longer between shots and only notice some bullets, and bullets were slowed from 190 to 165 px/s. Rounds between computer players now last about 6–12 s.
- A player who stands still survives about 2–4 s against NORMAL rivals and often 10 s or more against EASY ones.

**Not yet tested:**
- A full play session by a person: how the controls feel (keyboard aiming by moving, Shift to aim, the touch stick's small-push aiming), whether NORMAL is a fair default for a first game, whether 165 px/s bullets are dodgeable by eye, and how the sounds feel.
- A real couch match with 2–4 people: two players sharing one keyboard, and real controllers (only fake ones in the harness), the right stick and triggers on real pads, and rumble.
- Touch controls on a real phone or tablet.
- Actually installing it as an app from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in a real browser (only the shared checks in Node and the lobby's browser check have run).

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- More maps (the user's plan: start with two, add more later). See "Adding things" above.
- A mode where knocked-out players come back (first to N knockouts) for longer, wilder rounds.
- Pick-ups in the middle of the map (a fourth shot, a faster roll, a shield for one hit).
- Teams (2 against 2).

**Scoring and progress**
- A high-score table with initials.
- Show the ladder's rival skill level between matches.

**Presentation**
- Background music during rounds (today: the start jingle, round and match tunes only).
- A short replay of the winning shot.

**Controls and platforms**
- Keyboard aiming with the mouse for a single player.
- Remappable keys.
