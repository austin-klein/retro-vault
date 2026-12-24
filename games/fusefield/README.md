# Fusefield

An original bomb-maze battle for 1 to 4 players, in the style of the late-1980s and early-1990s games where everyone drops timed bombs in a grid of blocks and the last one standing wins. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, the Fuselings, the fuse orbs, the sounds, music and yards are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/fusefield/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`). It goes live there once it's pushed to GitHub.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 4 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Walk | WASD (player 1) or arrows (player 2) | D-pad or left stick | Arrow buttons (hold) |
| Drop a fuse orb | Space, Left Shift, Z, X or C (player 1); / , Right Shift, full stop, Right Ctrl, Numpad 0 or Enter (player 2) | A, X, Y, any shoulder or trigger (B too, during play) | DROP |
| Join (on the join screen) | Space (WASD side) or Right Shift / slash (arrows side) | A | Tap |
| Match settings (join screen, the host only) | Up/down picks a row, left/right changes it | D-pad | — |
| Start / continue | Space or Enter (the host) | Start, or A for the host | Tap the screen or DROP |
| Leave (join screen) | Esc goes back to the title | B | — |
| Pause / resume (shows the controls card) | P | Start (Options); A also resumes | ? button pauses; tap the screen to resume |
| Quit to the title while paused | Esc | B | — |
| Controls card (how to play) | H | Start (pauses and shows it) | ? button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus. When only one keyboard player has joined, both halves of the keyboard (and Enter) work for that player; a lone player can also use any controller and the touch controls at the same time.

**Walking:** players walk tile to tile and always finish the step they've started, so a tap is one tile and holding keeps walking. Hold two directions and the newest one is taken at the next corner (if that way is blocked, you keep going the other way). Pressing straight back turns you round at once, even mid-step. Orbs block the way, except the one you've just dropped and are walking off.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. Its rows: MOVE, DROP A FUSE ORB, QUIT WHEN PAUSED.

**Screen and buttons:** the game screen keeps its arcade shape (landscape, 320 x 240) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen hide the button. The on-screen buttons appear only on touch screens: the four arrows on the left and DROP on the right in landscape, all below the game in portrait. The title screen shows the controls for whatever you're using. Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START OR A". The left stick ignores small drift (dead zone 0.35, and a step needs a push past half way). Up to four controllers each take their own Fuseling. If the controller supports rumble, it shakes when you join, get knocked out or win a round. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Fusefield is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `fusefield-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **Install the whole Retro Vault** from https://austin-klein.github.io/retro-vault/ to get every game, this one included, in one app.

---

## Features

### Game flow
- **Title screen:** the FUSEFIELD logo over a live round between four computer players (dimmed, silent), the rules (orbs burst in a cross; the three power-ups, crates and knockouts with their points), the start prompt and the controls line for keyboard, controller or touch. Every connected controller can join.
- **Join screen ("WHO'S PLAYING?"):** four slots. Each keyboard half, controller or the touch screen presses its drop button or A to take the next free slot (P1 orange, P2 blue, P3 pink, P4 green). The first to join hosts: with two or more players the host sets **CPU PLAYERS** (OFF, EASY, NORMAL, HARD: computer players fill the empty corners), **YARD** (TAKE TURNS, or one of the three) and **WINS NEEDED** (3, 5 or 7), then starts.
- **1 player: the ladder.** Match 1 is against two computer players; every match after against three. First to 3 rounds takes a match. Each match you win makes the rivals sharper and moves to the next yard. Lose a match and the game is over → results (crates broken, power-ups, knockouts, rounds won, the match reached, the score) → the top-5 high-score table (vault core, `VC.scores.submit` at game over; one-player scores only).
- **2–4 players: a match.** First to the wins needed is champion → final standings (wins, knockouts, crates, times knocked out) → A or Space for a rematch with everyone still in, B or Esc to quit.
- **Every round:** the round number and yard name, a 3-2-1 countdown, GO!, then everyone plays. Everyone starts in a corner with one orb and a blast of 2 tiles. The last one standing wins the round, called 0.7 seconds after the last knockout so that two going out together is a draw (nobody scores it). When every human is out, the computer players finish the round at triple speed (FAST FORWARD).

### The Fuselings
| Player | Look | Starts | Colour |
|---|---|---|---|
| P1 | A round critter with a lit fuse on its head, big eyes, two little feet; drawn facing down, up and to the side, with a two-step walk | Top left | Orange |
| P2 | The same critter | Bottom right | Blue |
| P3 | The same critter | Top right | Pink |
| P4 | The same critter | Bottom left | Green |

A knocked-out Fuseling flashes white and bursts into sparks in its colours.

### Fuse orbs and blasts
- Drop an orb on the tile you're standing on (the one you're more than halfway into while walking). After a 2.4-second fuse (it swells and its spark flickers faster near the end) it bursts into a **firework cross**: flames run out in all four directions as far as your blast reaches, and burn for about half a second.
- Flames stop at **stone posts** (which never break) and at the **first crate** in each direction (which breaks). Anyone standing in the flames is knocked out, including you.
- A blast that reaches another orb sets it off at once: **chain reactions** can sweep the yard.
- Orbs are solid: nobody can walk through one, except off the one they've just dropped. You can have only as many orbs out as you're allowed (1 to start); you get each one back when it bursts.

### Crates and power-ups
- About 70% of the open floor starts as crates; the start corners are always clear. 13 crates in each yard hide a power-up: 5 **ANOTHER ORB** (one more orb out at once, up to 8), 5 **A LONGER BLAST** (one more tile, up to 8) and 3 **MORE SPEED** (walk faster, up to 5 times).
- The blast that uncovers a power-up never burns it (nor does another blast right behind it); a later blast does. Walk over a power-up to take it. Each player's orbs, blast length and speed are on their side panel.

### The finale
After 70 seconds the FINALE begins: firework strikes land on or next to a player, each marked by a shrinking ring for a second before it bursts in a small cross. They come faster and faster (every 1.1 s, down to every 0.3 s) until the round ends.

### Yards
Three original layouts, each 15 x 13 tiles, mirrored left to right and top to bottom, with every open tile connected and clear start corners:
- **COURTYARD:** a stone post on every other tile.
- **LANTERN ROW:** short walls and an open middle.
- **THE PLAZA:** a ring of posts around an open plaza.

### Computer players
- The brain (`cpuPlan()`) builds a **danger map** first: when a flame will reach each tile, from every orb (chains included), every marked finale strike and every flame burning now. If it stands where a blast will reach, it runs to the nearest safe tile (passing through a tile that will burn only if it gets past in time). If an orb here would hit a crate or a rival, and it could still get clear in time, it drops one. Otherwise it walks, on safe tiles only, to the most useful spot: a power-up, a tile beside crates, a tile in line with a rival, and closer to the nearest rival.
- Weaker players think more slowly (every 0.1 s at HARD to about 0.3 s at EASY), sometimes ignore a blast that's still far off, drop orbs less eagerly and are pulled toward rivals less.
- Measured: in 4 minutes of background rounds (skill 0.7) they drop about 300 orbs and knock themselves out 0–4 times; a HARD player alone in an open yard knocks out a player who stands still in about 8 seconds.

### Scoring (1 player)
| Event | Points |
|---|---|
| A crate broken by your blast | 10 |
| A power-up | 50 |
| Knocking out a rival | 500 |
| Winning a round | 1,000 |
| Winning a match | 3,000 x the match number |

### Presentation
- 320 x 240 landscape screen: the yard (grass floor, mossy stone posts, wooden crates with a painted spark) in the middle, a side panel per player (name, a live Fuseling or OUT, round wins as pips, orbs, blast and speed), and the score strip on top (1UP score, high score, the match and the round clock; in a multiplayer match the round number and the wins needed).
- Flames in three bands (orange, yellow, white) that thin as they burn out, sparks and a ring on a knockout, crate splinters, glints on a power-up, floating pop-ups (ORB+, FLAME+, SPEED+, KO!, KO BY P2, OOPS!), a little screen shake on each blast, flashing 1UP.

### Sound (all generated by Web Audio; there are no audio files)
Orb drop, blast, crate crack, power-up chime, knockout, "oops" (your own blast), finale fanfare and strike whistle, countdown beeps, GO, round win, round lost, match win fanfare, join, leave and menu ticks, and an original start jingle. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (320 x 240), `S` (render scale), fonts, `rnd`, `clamp` |
| **pixel sprites** | `PAL`, `mk()`, the Fuseling (`TOP`, `FACE`, `FEET`, recoloured per slot from `SLOTS`), the orb (`ORB_ROWS`), the power-up icons (`ICONS`), `SPR`, `spr()`, `txt()`, `txtS()`, `circ()` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings, Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.rumble()`), the controls card and its **?** button, the high-score table (`VC.scores`), screen fitting, full screen, the vault link, preview mode and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound; `sfx()` plays yard sounds only in a real game, never behind the title. |
| **the yard** | `T` (16-pixel tiles), `AX`/`AY` (where the yard sits), `GW` x `GH` (15 x 13), `grid` (0 floor, 1 stone, 2 crate), `hidden` (power-ups under crates), `item` (power-ups on the floor), `orbAt`, `flameT`/`flameBits`/`flameBy` (burning tiles), `MAPS` (the yards as text), `SPAWN`, the tile pictures (`IMG`), `buildMap()` |
| **game state** | Tuning constants and points, `mode`, `phase`, `players` (who joined, with their input source), `roster` (this match's players and their stats), `riders` (this round's Fuselings), the join and leave functions, `fillCpu()`, `beginMatch()`, `nextMatch()` (the ladder), `makeRider()`, `nextRound()`, `gameOver()`, `matchOver()`, `quit()`, pop-ups and particles |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. |
| **input** | Input sources `kA` (WASD + Space/Left Shift), `kB` (arrows + slash/Right Shift) and `p0`–`p3` (controllers); touch feeds `kA`. Held directions are kept newest first (`hA`, `hB`, `hT`); `readKeys()` builds each source's `{dirs, drop}`; `srcIn()` and `soloIn()` hand them to a player; `menuActs()` turns presses into join/start/back. The touch arrows and DROP. |
| **controllers** | `pollPads()` calls `VC.poll()` and maps each controller into `PADIN[index]`: the d-pad or stick gives directions (the stronger one first), A/X/Y/shoulders/triggers (and B during play) drop, B is back on menus, Start pauses. `buttons` in the `vaultCore({...})` call. |
| **orbs, blasts and power-ups** | `walkable()`, `tileOf()`, `speedOf()`, `drop()`, `blastTiles()` (where a blast would reach), `blast()`, `breakCrate()`, `explode()`, `takeItem()`, `knockOut()`, `posOf()` |
| **computer players** | `buildDanger()` (the danger map), `search()` (breadth-first over safe or safely passable tiles), `firstStep()`, `hitsFrom()`, `cpuPlan()` (the brain), `cpuThink()` |
| **walking** | `inputFor()`, `walk()` (tile-to-tile steps, turning round mid-step, picking up power-ups), `ride()` (everyone's moves, fuses, flames, knockouts), `hazards()` (the finale's strikes) |
| **update** | `settle()` (particles, pop-ups), `attract()` (the title's background round), `world()` (countdown, play, fast forward, round end), `checkEnd()`, `endRound()`, `resolve()`, `joinUpdate()`, `update()` |
| **drawing** | `drawYard()`, `drawFlames()`, `drawLing()`, `pips()`, `panel()`, `hud()`, `drawTitle()`, `drawJoin()`, `drawResults()`, `draw()`, `scene()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` starts a 1-player game under `#preview` (the lobby's live monitor), where the computer-player brain moves P1 too (`auto` in `makeRider()`), and starts a new one after the results. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, reads the keys and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (320 x 240), taken from the demo by `node tools/browser-check.mjs previews --only fusefield`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from P1's Fuseling by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` for a rematch). `paused` is a separate flag that only applies during `play`.

### Round phases (`phase`, in `world()`)
```
count (3-2-1, 2.4 s) --> ride --(one player or none left, 0.7 s later)--> end (2.6 s) --> next round / next match / game over / champion
                          |
                          +-- after 70 s: the finale (firework strikes)
                          +-- every human out, 2+ computer players left: fast = true (triple speed)
```

### Player states (`r.state`)
- `alive`: playing; `r.x, r.y` is its tile, and while `r.moving` it steps toward `r.tx, r.ty` (`r.prog` from 0 to 1). `r.maxOrbs`, `r.range` and `r.speed` are its power-ups, `r.placed` its orbs out.
- `out`: knocked out for the rest of the round.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Walking speed (tiles a second) | `WALK`, `STEP` | 3.6, +0.6 per speed power-up (up to 5) |
| Fuse, flame time, chain delay | `FUSE`, `FLAME`, `CHAIN` | 2.4 s, 0.55 s, 0.08 s |
| Starting orbs and blast | `makeRider()`: `maxOrbs`, `range` | 1 orb, 2 tiles (up to `MAX_ORBS` 8, `MAX_RANGE` 8) |
| Crates and power-ups | `buildMap()`: `fill`, the list of hidden power-ups | 70% of open floor; 5 orb, 5 flame, 3 speed |
| The finale | `FINALE_AT`, `STRIKE_WARN`, `hazards()`: `1.1 - 0.08 * strikesDone`, at least 0.3 | from 70 s, 1 s warning, strikes every 1.1 s down to 0.3 s |
| Calling a round | `END_WAIT` | 0.7 s after the last knockout |
| Computer player skill (EASY, NORMAL, HARD) | `CPUSK` | 0.25, 0.55, 0.85 |
| Ladder rivals | `nextMatch()`: `0.35 + 0.1 * (stage - 1)`, up to 0.95; 2 rivals in match 1, then 3 | sharper each match |
| How eagerly they drop | `cpuPlan()`: `0.5 + 0.5 * sk` beside a rival, `0.35 + 0.5 * sk` beside crates | |
| How hard they hunt | `cpuPlan()`: `0.3 + 0.5 * sk` per tile closer to the nearest rival | |
| How often they think | `cpuThink()`: `0.05 + (1 - sk) * 0.3` s | 0.1 s (HARD) to 0.28 s (EASY) |

### Adding things
- **New yard:** add `{ name, rows: [...] }` to `MAPS`: 13 rows of 15 characters, `#` stone, `.` floor that may get a crate, `o` floor kept clear. Keep the border all stone, the start corners (`SPAWN`) and the tile beside each clear (`o`), and the layout mirrored; the yards test checks all that and that every open tile is connected. Add 1 to the `mapSet` wrap in `joinUpdate()` (`% 4`).
- **New power-up:** add an icon to `ICONS`, a name to `ITEM_N`, its effect to `takeItem()`, and its number to the hidden list in `buildMap()`; teach the computer players about it in `cpuPlan()` if it changes how they should play.
- **New colors:** add a letter to `PAL`; player colours are in `SLOTS`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed (`sfx('name')` for yard events).

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 106 checks pass** (last run 2026-12-16):

| Check | Result |
|---|---|
| Soak: a bot plays the 1-player ladder for 30 simulated minutes on a fake controller's d-pad (moving with the computer-player brain, dropping mid-step as a player would): no errors, nobody ever stands inside a post or crate, and every player's orbs out always add up (1–4 games, 21–26 rounds) | PASS |
| Soak: the bot wins rounds and matches (reached match 2–3), plays more than one yard, breaks 117–165 crates, takes 11–24 power-ups and drops 146–245 orbs; chain reactions happen in play; rounds last a median of 72–78 s (shortest about 25–40 s) | PASS |
| Modes: title → join → play → three lost rounds → game over (the score goes in the top-5 table) → results → title → a new game from 0 | PASS |
| Controller: connecting shows CONTROLLER READY; A opens the join screen with that controller in; Start begins a 1-player game; the d-pad walks; the stick walks; small drift (0.3) is ignored; A drops an orb; Start pauses and resumes; Select mutes; unplugging while walking stops the player; the keyboard still works | PASS |
| The cross blast: nothing happens before the fuse runs out; the orb bursts 2 tiles each way and no further; the orb goes back to its owner; the flames burn out; a blast breaks the first crate in its way and stops there; stone posts stop it and never break | PASS |
| Chain reactions: a blast reaching a second orb sets it off at once (within a frame or two), with its own blast | PASS |
| Knockouts: a rival in your blast is out (+500); your own orb knocks you out for no points; two players going out in one blast is a draw that nobody scores, and the next round starts; the last one standing wins the round | PASS |
| Orbs in the way: you can walk off the orb you just dropped; with one orb allowed, a second waits; an orb blocks the way back; more orbs allowed means more out at once | PASS |
| Power-ups: breaking a crate uncovers its power-up and that blast doesn't burn it, nor does a second blast right behind it; a crate is worth 10; walking over a flame power-up makes the blast longer (+50); an orb power-up allows one more orb; a speed power-up walks 8 tiles in 115 frames instead of 134; a later blast burns a power-up on the floor | PASS |
| The finale: it begins at 70 s; strikes are marked on or next to a player and burst there after their warning; a round where nobody moves still ends | PASS |
| Ladder: three round wins take match 1 (3 x 1,000 + a 3,000 match bonus); match 2 has three sharper rivals on LANTERN ROW, from round 1 with no wins | PASS |
| Yards: all 3 are 15 x 13, walled, mirrored, all their open tiles connected, with clear start corners; crates fill the yard but never the corners | PASS |
| Computer players: in 4 minutes of background rounds they drop about 300 orbs and knock themselves out 0–4 times; a HARD player alone with an idle player in an open yard knocks them out (in about 8 s); with every human out, the round plays at triple speed | PASS |
| Multiplayer: two controllers start a 2-player match; each controller moves and drops for only its own player; B drops during play; four controllers fill all four corners; A joins and B leaves on the join screen; the host changes the settings with the d-pad; computer players fill empty corners and the chosen yard is played; first to 3 takes the match, never counts for high scores, ends on the standings, and A goes back to the join screen with everyone in; two keyboard players (the arrows and Right Shift drive only player 2) | PASS |
| Vault core: the shared sound setting; two controllers read separately; preview mode plays by itself for 5 minutes, scores, ignores controllers and saves nothing; the controls card; the score display (a 7-digit score and high score stay clear of other text); high scores (an empty table, the initials box by keys and controller, the top 5, the game's own game overs handed to the table); repeatable runs; the vault link | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The final version passed 7 full runs in a row, each with a different random seed, and about 30 more during the build (replay any run with `SEED=<n> node tests/sim.js`). Three of the signature checks were confirmed to fail on purpose-broken copies of the game (no chain reactions, blasts that run on past crates, a power-up burned by a blast right behind the one that uncovered it); the last needed its own new check, because the first version of the power-up test passed without the rule.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-16): the preview picture (a 3-player match on COURTYARD with orbs down and an ORB+ pop-up); the lobby test with eleven boxes; the device pass on a phone in portrait and landscape, a tablet and a desktop: the screen fits, the arrows and DROP show only on touch screens and don't cover the screen, a tap starts the game, no console errors. Screenshots looked at: the title (over its background round), the controls card, the join screen with one and two keyboard players, blasts and pop-ups in the preview, the desktop and the phone on its side.

Also measured during development (by hand-written scripts, not in the harness): the lobby preview (the computer moving P1 at skill 0.7 against the ladder's rivals) won about half its rounds over 10 minutes, with rounds of 37–94 s (median about 62 s).

**Not yet tested:**
- A play session by a person: whether 3.6 tiles a second and a 2.4-second fuse feel right, whether tile-to-tile walking feels responsive enough, whether match 1's rivals are a fair start, and how the sounds feel.
- A real couch match with 2–4 people: two players sharing one keyboard, real controllers (only fake ones in the harness) and rumble.
- Touch on a real phone or tablet: holding the arrow buttons and DROP.
- Actually installing it as an app from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in this game in a real browser (only the shared checks in Node).

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- More power-ups: a kick that sends an orb sliding, a remote fuse you set off yourself, a shield for one blast.
- Teams (2 against 2), where a teammate's blast doesn't knock you out.
- A knocked-out player coming back as a ghost who can throw one orb from the edge of the yard.
- More yards, including ones with tiles that slide you along.

**Scoring and progress**
- Show the ladder's rival skill and the next yard between matches.

**Presentation**
- Background music during rounds (today: the start jingle and the round and match tunes only).
- A burst of fireworks in the sky above the yard for a round win.

**Controls and platforms**
- Free movement (stopping between tiles, sliding round corners) as an option, for players who prefer it to tile-to-tile steps.
