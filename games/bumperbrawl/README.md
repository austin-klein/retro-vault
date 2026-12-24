# Bumper Brawl

An original party arena game for 1 to 4 players, in the spirit of couch "sumo" games where you push rivals out of a ring, played with glowing bumper cars on a floating neon platform that crumbles away under them. Unlike the other Retro Vault cabinets, it isn't modelled on one classic arcade game; it is a new design that keeps the vault's arcade look, controls and structure. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music and arenas are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/bumperbrawl/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`).
- **Run tests:** `node tests/sim.js` from this folder. It takes about 60 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Drive | WASD or arrow keys (split between two players when both join, see below) | Left stick (analog) or d-pad | On-screen arrow buttons |
| Dash (ram) | Space, Left Shift, Z, X or C; Enter also dashes for a lone keyboard player | A, X, Y, any shoulder or trigger; B also dashes during play | DASH button |
| Join (join screen) | Space = WASD player, Right Shift or / = arrows player | A on each controller | Tap the screen |
| Start the match | The host's dash key, or Enter | Start, or the host's A | Tap again |
| Leave (join screen) | Esc goes back to the title | B | — |
| Match settings (host only) | Host's up/down picks a row, left/right changes it | Host's d-pad or stick | — |
| Pause / resume (shows the controls card) | P (Esc also pauses) | Start; A also resumes | **?** button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | **?** button (top bar) |
| Quit the match | Esc while paused | B while paused | — |
| Sound on/off | M | Select (Share / View), any controller | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play:** the controls card, shared by every Retro Vault game, lists DRIVE (WASD or arrows, stick, arrow buttons), DASH (Space or /, A, DASH button) and QUIT WHEN PAUSED (Esc, B), plus pause and sound, showing only the controls for what you're using (keyboard, controller or touch). It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button in the top bar. Any key, button or tap closes it and still does its usual job. Its rows are `controls` in the `vaultCore({...})` call.

The game pauses itself when the browser window loses focus.

**Players and inputs:** every player owns one input: a controller, the left half of the keyboard (WASD + Space/Left Shift), the right half (arrows + Right Shift, `/`, `.`, Numpad 0 or Right Ctrl), or the touch buttons (which count as the left half). Up to four controllers are read separately, by their browser index, so each controller only ever drives its own car. When only one keyboard player has joined, the whole keyboard drives that car. In a 1-player game, every keyboard key, the touch buttons and any controller drive the one car together.

**Screen and buttons:** the game screen keeps its 4:3 landscape shape (320 × 240) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The on-screen buttons appear only on touch screens: below the game in portrait and on either side in landscape. The title screen shows the controls for whatever you're using.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide each controller until one of its buttons is pressed on the page; "CONTROLLER n READY" appears when it's picked up. The left stick ignores drift below 0.35. Each controller rumbles on its own: when its car dashes, bumps, hits a bumper post, picks up a power-up, gets shocked, falls, or wins. If a controller is unplugged mid-match, its car just coasts; plug it back in and it drives again.

---

## Install on a device

Bumper Brawl is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `bumperbrawl-v3`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, but there's no app icon and no offline cache (not needed for a local file).
- **The Retro Vault** installs every game at once, this one included (see `../README.md`).

---

## Features

### Game flow
- **Title:** logo, an attract animation of four cars circling a mini platform, the six power-ups, and the controls for your input.
- **Join screen ("WHO'S PLAYING?"):** four slots, P1–P4, in pink, cyan, yellow and green. Whoever presses first is the host. Each new input that presses its dash/A joins the next free slot; B leaves and frees the slot. Joined players can honk with their dash button while they wait.
  - **One player joined:** GAUNTLET (1-player arcade mode).
  - **Two or more:** a match. The host sets **CPU RIVALS** (OFF / EASY / NORMAL / HARD; computer cars fill every empty slot), **WINS NEEDED** (3, 5 or 7) and the **GAME**: BRAWL (last car on the floor) or HILL (king of the hill, below).
- **Every round:** a banner with the round or stage and the arena name, name tags over each car, a 3-2-1-GO countdown (cars are frozen until GO), then the fight. The last car still on the floor wins. The floor keeps crumbling, so every round ends.
- **Brawl:** the round winner gets a pip in the top bar. If the last cars fall together, it's a DRAW and nobody scores. First to the target is crowned CHAMPION, then the FINAL STANDINGS (wins, KOs, falls, dashes). A on the standings is a **rematch** with the same players and settings; B quits.
- **Gauntlet:** stages against computer cars. Falling off costs a car and replays the stage. Game over leads to the results (dashes, big rams, knockouts, stage reached, final score) and back to the title. High scores: a top-5 table with 3-letter initials, shared with the lobby (the vault core's `VC.scores`, saved in `retro-vault-scores`): a top-5 score at game over opens the initials box (one-player scores only). New tables start empty, so the high score starts at 0.

### Gauntlet stages
| Stage | Rivals | Skill | Arena extras |
|---|---|---|---|
| 1 | 1 computer car | 0.25 | — |
| 2 | 2 | 0.32 | — |
| 3 | 2 | 0.39 | bumper posts from here on |
| 4, 8, 12… | **PIN PARTY bonus**: 8 pins in a ring, 20 seconds, no crumbling | — | falling here costs nothing |
| 5–7 | 3 | +0.07 a stage, capped at 0.95 | blinking tiles on even stages from 6 |

The arenas cycle through all five layouts. The crumbling starts sooner on later stages (8 seconds of grace, shrinking to 4).

### Arenas
| Arena | Shape | Bumper posts |
|---|---|---|
| NEON DISC | round, about 220 tiles | 4 on the diagonals |
| HALO RING | round with a hole in the middle | 4 on the ring |
| CROSSROADS | a plus sign with long arms | 4 around the centre |
| FOUR ISLES | four 5 × 5 islands and a centre plaza, joined by one-tile bridges | 1 in the centre |
| RUBY DIAMOND | a wide diamond | 4 |

- **Crumbling:** after the grace period, tiles crack (flashing, shaking, 1.1 seconds, still safe to stand on) and then drop away, from the outside in with some randomness. The rate starts at about one arena per 120 seconds and speeds up every second, so an untouched arena is gone in under a minute.
- **Bumper posts** throw a car back at 110 px/s or more and ring. A post vanishes when its tile falls.
- **Blinking tiles** (purple checker band): solid for 4 seconds, flash pink for 1, then gone for 2, on a 7-second loop.

### Ramming and falling
- Cars are circles (radius 6.5 px) that slide like on ice. Driving thrust 175 px/s², friction 1.7 per second, so top speed is about 100 px/s. The heading follows your stick.
- **Dash:** +150 px/s burst toward the stick (or straight ahead), capped at 220 px/s, 1-second cooldown, shown as a small bar under human cars. For 0.28 seconds a dashing car counts 1.6 × as heavy.
- **Collisions** are elastic (bounciness 0.8) plus a small extra kick. A dash ram sends a car about three times faster than a plain bump.
- **Falling:** when a car's centre is over a missing tile, it falls (spin, shrink, whistle). The last car to touch it in the previous 4 seconds gets the **KO**.

### Power-ups
Six kinds. One appears every 6–9 seconds on solid floor (at most 2 at once). Each lasts 14 seconds or until its tile falls.

| Power-up | Effect |
|---|---|
| HEAVY | 6 seconds at 4 × weight (big car with a steel ring): rams barely move you |
| SHOCK | blasts every car within 80 px away from you, and counts as touching them |
| WOOZY | everyone else's steering is reversed for 4.5 seconds (stars spin over their heads) |
| TURBO | 6 seconds of faster driving and a 0.35-second dash cooldown (flame trail) |
| MAGNET | 5 seconds of pulling every rival within 110 px toward you (red rings shrink in around your car), so you can ram them |
| SHIELD | the next time you'd fall off, you bounce back onto the floor instead ("SAVED!"); lasts 12 seconds or one save (a spinning hexagon around your car) |

### King of the hill (2–4 players)
Pick **GAME: HILL** on the join screen. A glowing circle marks the middle of the arena. Hold it **alone** to fill your bar under your name in the top bar; two or more cars in it means nobody scores. The first to **10 seconds** in all wins the round, and rounds count toward WINS NEEDED as usual. The floor doesn't crumble in this mode, and a car that falls off comes back on its starting spot 1.5 seconds later (its hill time is kept). It's played on the three arenas with a solid middle: NEON DISC, CROSSROADS and RUBY DIAMOND. Computer drivers head for the middle and ram whoever is holding it.

### Computer drivers
Skill 0–1 sets how quickly they react (0.5 down to 0.12 seconds), how far ahead they check for the edge, how much their aim wobbles, how eagerly they dash, and whether they counter-steer against their own slide. Each decision is one of these:
- **retreat** to the deepest safe floor when a fall looks close
- **pow**: grab a nearby power-up
- **flank**: get between a rival and the middle of the arena
- **charge** to push the rival outward, dashing when close if the landing spot is safe

They find their way over safe tiles with a short breadth-first path (no cutting corners over gaps), which matters on FOUR ISLES. In the Gauntlet they prefer to go after you, but they also fight each other.

### Scoring (Gauntlet only)
| Event | Points |
|---|---|
| Your KO on a computer car | 500 |
| Big ram (closing speed over 70 px/s) | 10 |
| Power-up picked up | 100 |
| Stage clear | 1000 + 20 for every second under 50 |
| Pin knocked off (bonus stage) | 300; all 8 = +3000 PERFECT |

You start with 2 spare cars. A bonus car comes at 20,000 and 60,000, then every 40,000.

### Presentation
- 320 × 240 landscape screen, with a dark void of drifting specks and slow rings below the platform.
- Floor tiles in each arena's own colours, with a lit edge, a 3-D lip on the front edges, and a glowing, pulsing rim around the platform.
- Cars are 14 × 12 px pixel art with blinking headlights, rotated to their heading, with shadows. Bumps flash both cars white.
- Sparks on impact, screen shake on big hits, a burst when a car falls, dash and turbo trails, and score or KO pop-ups.
- Brawl top bar: each player's name and win pips. Gauntlet top bar: 1UP, HIGH SCORE, STAGE and spare cars.

### Sound (all generated by Web Audio; there are no audio files)
Bump (louder and brighter the harder the hit), dash, fall whistle, tile crack, crumble, bumper ping, power-up pickup, shock blast, woozy wobble, heavy thud, turbo rise, countdown beeps, GO, menu tick, join (a different chord per slot), leave, honk (a different horn per slot), round win, round lose, champion fanfare, bonus car, next stage, and an original start jingle. Audio starts on the first key press, tap or button, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (320 × 240), render scale `S`, fonts, `rnd`, `clamp`, `hi` (set from `VC.scores.best()`) |
| **pixel sprites** | `PAL`, `mk()`, `CAR`/`CAR2` (recoloured per slot from `SLOTS`), `PIN`, `ICON` (power-ups), `spr(img,x,y,rot,scale)`, `txt()`, `txtS()`, `circ()` |
| **arenas** | Grid constants (`COLS` 21, `ROWS` 17, `T` 12 px tiles, origin `OX`/`OY`, centre `CX`/`CY`), `ARENAS` (shape test, spawns `sp`, bumpers `bp`, colours), `buildArena()`, `tileAt()`, `standable()`, `safeAt()`, `calcDepth()` (distance to the nearest unsafe tile, giving the `core` list), `nearestCore()` |
| **vault core** | The shared Retro Vault core, identical in every game (edit `tools/vault-core.js` at the top of the Retro Vault folder, never this copy), configured once as `const VC=vaultCore({...})`. It provides: the shared settings record (`retro-vault-settings`: the sound setting, shared with the lobby and every game), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`, 0–33 ms). |
| **sound** | `tone()`, `noise()`, `melody()` and `SFX` |
| **game state** | Physics constants (`ACC`, `DRAG`, `DASH`, `DCAP`, `REST`, `VMAX`), mode/phase variables, `players` (joined humans) and `roster` (players plus computer fill, with stats), `openJoin`/`joinSrc`/`leaveSrc`, `beginMatch`, `makeCar`, `nextStage`/`setupSolo`, `nextRound`, `startRound`, `gameOver`, `matchOver`, `addScore` |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. Sizing, full screen and the VAULT button come from the vault core. |
| **input** | Keyboard sets `down`/`pressed`, the two keyboard halves `A_DASH`/`B_DASH`, touch `TB`, `readKeys()` builds `KIN.kA`/`kB`/`kM` (merged), `srcIn(src)` gives one player's `{x, y, dash}`, `menuActs()` lists the `[source, fire/start/back]` presses for menus |
| **controllers** | `pollPads()` maps the controllers the vault core reads (`VC.poll()`: every one separately, radial dead zone 0.35, d-pad overrides the stick, Select mutes) into `PADIN[index]` (edge-detected fire/back/start; the button map is `buttons` in the `vaultCore({...})` call). `rumble(src, ms, strength)` vibrates only that player's controller. |
| **computer drivers** | `steer()`, `clearLine()`, `waypoint()` (breadth-first path over safe tiles), `go()`, `cpuThink()` |
| **cars, collisions, power-ups** | `mass()`, `rad()`, `inputFor()`, `soloIn()`, `drive()`, `collide()` (car-car and bumpers), `startFall()` (KO credit), `POW`, `spawnPow()`, `applyPow()`, `updatePows()` |
| **update** | `crumble()`, `world(dt)` (countdown, tiles, cars, collisions, falls, particles), `checkEnd()`, `endRound()`, `resolve()`, `joinUpdate()`, `update(dt)` (mode switch) |
| **drawing** | `drawBG()`, `drawArena()`, `drawCar()`, `hud()`, `drawTitle()`, `drawJoin()`, `drawResults()`, `scene()`, `draw()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC` for the shared core checks), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the Retro Vault lobby's live monitor: a 1-player game in which the computer-driver logic (`cpuThink`) also steers the player's car (see `inputFor`). It starts games and restarts them after game over. The core keeps it silent, ignores input and hides the page chrome; the core saves no scores in preview mode. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, combines the inputs and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker). Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only bumperbrawl`. Not needed by the game itself. |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png`, made from P1's car by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` for a rematch). `paused` is a separate flag during `play`. Inside `play`, `phase` is `count` → `fight` → `end`, once per round or stage.

### Car states (`c.state`)
```
drive ──(centre over a missing tile)──▶ fall ──(1 s)──▶ out
```
`c.ctrl` says who drives it: a source id (`kA`, `kB`, `p0`–`p3`), `cpu` or `pin`. Timers: `dashT`, `dashCd`, `heavyT`, `woozyT`, `turboT`, `lastHit`/`lastHitT` (KO credit), `flash`.

### Computer driver modes (`c.ai.mode`)
```
           fall looks close
 any ─────────────────────────▶ retreat
 flank ──(lined up with rival and middle)──▶ charge ──(close, safe)──▶ dash
 power-up nearer than any rival ──▶ pow        no rivals left ──▶ idle
```

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Gauntlet rivals | `setupSolo`: `stage===1?1:stage<5?2:3` | 1, 2, then 3 |
| Gauntlet skill | `setupSolo`: `.25+.07*(stage-1)` | capped at 0.95 |
| Brawl computer skill | `CPUSK` | EASY 0.3, NORMAL 0.6, HARD 0.92 |
| Crumble grace | `crumble`: `solo?Math.max(4,8-stage*.25):7` | 4–8 s |
| Crumble rate | `crumble`: `order.length/120*(1+t/14)` | tiles per second |
| Dash | `DASH`, `DCAP`, `dashCd` | 150, 220 px/s, 1 s |
| Heavy weight | `mass()`: `heavyT>0?4:1` | 4 × |

### Adding things
- **New arena:** add an entry to `ARENAS` (shape function on tile coordinates x −10..10, y −8..8, four spawn tiles, bumper tiles, colours). The `arenas` test checks that its floor is connected and its spawns are clear.
- **New power-up:** add it to `POW` and `ICON`, give it a case in `applyPow()`, and draw any effect in `drawCar()`.
- **New colours:** add a letter to `PAL`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js` at the top of the Retro Vault folder), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock (the canvas rejects negative circle sizes like a real browser), and drives it with simulated key presses and fake controllers. The last block, the vault-core checks, is the same in every game. **All 92 checks pass** (last run 2026-12-14):

| Check | Result |
|---|---|
| Soak: a bot plays the Gauntlet for 30 simulated minutes with the real keyboard path (about 30 games, best stage 6–9, bonus stage reached) | PASS |
| Mode cycle: title → join → play → over → results → title → join | PASS |
| Controller: connect message; Start opens the join screen, then starts a solo game; d-pad and stick drive; 0.2 drift ignored; A and B dash; Start pauses and resumes; Select mutes; unplugging mid-press stops the car; the keyboard works alongside | PASS |
| Four controllers: join as P1–P4; B leaves and frees the slot; rejoining takes it back; any player's Start begins; each controller drives and dashes only its own car; unplugging and replugging mid-match | PASS |
| Split keyboard: Space and Right Shift join two players; Enter starts with NORMAL computer cars filling the slots; WASD, arrows, Space and Right Shift each affect only their own car | PASS |
| Settings: only the host changes CPU RIVALS and WINS NEEDED; CPU OFF gives a 1-on-1 | PASS |
| Match flow: three round wins crown the champion, then the standings, then A for a rematch with the same players | PASS |
| Crumbling: tiles fall during a round, and a round with two idle players still ends (15–30 s) | PASS |
| Ramming: a dash ram launches about 3 × harder than a bump (220 vs 74 px/s); a HEAVY car takes 96 px/s from the same ram | PASS |
| Knockouts: a car rammed over the edge falls, the rammer gets the KO and 500, last car standing clears the stage, stage 2 has two rivals | PASS |
| Lives: falling costs a car and replays the stage; a bonus car at 20,000 | PASS |
| Power-ups: SHOCK blast, WOOZY reversed steering, TURBO fast dash, HEAVY timer, spawning on solid floor | PASS |
| Bumper posts on stage 3 bounce you back; stage 4 is the PIN PARTY with 8 pins at 300 each, ending after 20 s | PASS |
| Arenas: all 5 layouts have connected floors, spawns on solid tiles, no shared spawns, no posts on spawns | PASS |
| Computer drivers (stage 5 FOUR ISLES and stage 7 NEON DISC, 12 rounds): they knock an idle player off within 30 s every time and seldom drive off by themselves (0–3 in 36 car-rounds; the limit is 9) | PASS |
| Couch soak: four fake controllers mashing randomly for 10 minutes, 9–14 matches finished | PASS |
| Vault core: M mutes, the setting is saved in the shared record (`retro-vault-settings`), and the next game starts muted | PASS |
| Vault core: Select on a controller unmutes and saves it | PASS |
| Vault core: two controllers are read separately (only controller 2 holds right) | PASS |
| Vault core: preview mode (`#preview`) starts playing by itself and ignores controllers | PASS |
| Vault core: preview mode saves nothing (no high score, no settings) | PASS |
| Vault core: the preview demo keeps playing for 5 minutes (about 91% of the time in play, restarting after game over) | PASS |
| Vault core: the preview demo scores points | PASS |
| Vault core: `#vault` turns on the vault button and the way back | PASS |
| Controls card (shared, 7 checks): rows for keyboard, controller and touch; shows by itself the first time with every keyboard control; the first key closes it and starts the game; not shown on the next visit; shown on pause (P TO PLAY ON) and hidden on resume; H pauses and shows it, H again plays on; a controller's Start pauses and switches it to controller buttons; never shown in preview mode | PASS |
| Score display (shared): with a 7-digit score and high score, both stay on screen and clear of all other text, on the title and in play | PASS |
| Repeatable (shared): every run prints its seed, and the same seed plays the same 40-second demo twice, frame for frame | PASS |
| MAGNET and SHIELD (new): a rival 70 px away is pulled in; a shielded car driven off the edge bounces back onto the floor, but only once | PASS |
| King of the hill (new): the host picks HILL; round on an arena with a solid middle; two cars in the circle score nothing; a car pushed off comes back 1.5 s later; holding it alone 10 s wins the round; the floor doesn't crumble; computer drivers spend most of the time fighting over the middle (12-19 s of 20 across 24 seeds) | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The suite was run 9 times in a row after the last change with no failures.

Moved to the shared vault core and the shared test harness on 2026-12-14. The full suite then ran 3 times in a row with every check passing.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14):
- On emulated phone portrait (390 × 844) and landscape (844 × 390), a tablet (1024 × 768) and a desktop (1440 × 900), the screen fits the window. Touch buttons show only on the touch screens, don't cover the game and are big enough. Nothing scrolls sideways, a tap (or Space) starts the game, and there are no console errors.
- The preview demo runs in the lobby's live monitor, and `preview.png` was taken from it.

Checked in a real Chrome window (desktop, served from localhost, 2026-12-13):
- The Bumper Brawl cabinet appears in the Retro Vault lobby, and arrow keys + Enter open the game with the VAULT button showing.
- Title screen, join screen with two keyboard players (WASD host + arrows), and a 4-car brawl with two computer cars on RUBY DIAMOND: countdown, bumper posts, crumbling edge tiles, a power-up, and computer cars knocking cars off.
- This check found a bug the test harness couldn't see: the first animation frame can carry a timestamp from before the script started, which made a background ring's size negative and stopped drawing. Fixed (the time step is clamped to 0–33 ms), and the harness now fakes both cases so it would catch it again.
- The offline helper is active, its cache holds all 7 files, and the manifest and icons load. With the server stopped, reloading still opened the game, at the latest version.

Also confirmed during development (by hand-written checks, not in the harness):
- Logging the computer cars' state before each fall they caused themselves showed that most happened while flanking or charging across FOUR ISLES gaps. That led to the path-finding in `waypoint()`, which brought those falls down from 13 to 9 in 90 car-rounds. Stage 5 on narrow bridges is the hardest case; occasional spills there are intended.

**Not yet tested** (the hands-on checklist is in the Retro Vault folder's `LATER.md`):
- A full play session by people: difficulty, how ice steering and dashing feel, round length, and whether HARD computer cars are fun.
- Real physical controllers, especially several at once, rumble on each, and whether a controller press alone is enough for the browser to start sound.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Touch controls on a real phone or tablet, and the touch layouts (only the desktop layout was looked at).
- Sound output (the harness has no audio).
- Entering initials and the top-5 table in a real browser (only the shared checks in Node and the lobby's browser check have run).
- Gauntlet stages beyond about 9.

Run `node tests/sim.js` after any change. Each run prints its seed first; `SEED=<n> node tests/sim.js` replays that exact run (same bot moves, same enemies), so a failure that shows up once in 20 runs can be watched again. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- Tune with real players: the dash strength, the crumble speed and the HARD skill are first guesses.
- More arena types: a spinning platform, a tilting seesaw, conveyor tiles, and holes that open and close in patterns.
- Team mode (2 vs 2) and a "last lap" sudden death.

**Scoring and progress**
- Brawl awards (most KOs, longest survivor, biggest ram) on the standings screen.
- Persistent per-slot records across sessions.

**Presentation**
- Car skins chosen on the join screen; a winner's victory lap; crowd sounds; background music.

**Controls and platforms**
- **Online play** (players on other devices joining over the network): a separate project, needing a small server or WebRTC.
- Remappable keys, and a third keyboard player on the numeric keypad.

**Code and testing**
- A real-browser check of the touch layouts.
