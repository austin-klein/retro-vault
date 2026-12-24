# Endzone Rush

An original 7-on-7 arcade football game in the style of late-1980s arcade football: each side secretly calls one of four plays, a defense that guesses right gets a jump on the play, and the ball carrier mashes a button to break free of tacklers on a side-scrolling field. This is the **first version**: deliberately simple, with a list of later additions at the end. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, teams, sprites, sounds, music, playbook and screens are all original designs, with no real leagues, teams or players. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/endzonerush/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`).
- **Run tests:** `node tests/sim.js` from this folder. It takes about 5 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Move (run, cover, pick a play) | WASD or arrow keys (split between two players when both join, see below) | Left stick (analog) or d-pad | On-screen arrow buttons |
| ACTION: lock the held play, hike, throw, dive at the carrier, mash to break tackles | Space, Z or C; Enter also works for a lone keyboard player | A, X, R1 or R2 | A button |
| SWITCH: next receiver (QB before the throw), nearest defender (on defense), the kick page on 4th down | Left Shift, X or V | B, Y, L1 or L2 | B button |
| Join (join screen) | Space = WASD player, Right Shift or / = arrows player | A on each controller | Tap the screen |
| Kick off the game | The host's action key, or Enter | Start, or the host's A | Tap again |
| Leave (join screen) | Esc goes back to the title | B | — |
| Pause / resume (shows the controls card) | P (Esc also pauses) | Start; A also resumes | **?** button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | **?** button (top bar) |
| Quit the game | Esc while paused | B while paused | — |
| Sound on/off | M | Select (Share / View), any controller | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play:** the controls card, shared by every Retro Vault game, lists RUN, PICK A PLAY (WASD or arrows, stick, arrow buttons), ACTION (Space or /, A, A button), SWITCH (Shift or ., B, B button) and QUIT WHEN PAUSED (Esc, B). The title screen's own HOW TO PLAY page (it alternates with the title) still explains the plays, plus pause and sound, showing only the controls for what you're using (keyboard, controller or touch). It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button in the top bar. Any key, button or tap closes it and still does its usual job. Its rows are `controls` in the `vaultCore({...})` call.

The game pauses itself when the browser window loses focus.

**Help on screen:** a hint bar under the field always says what the buttons do at that moment ("HOLD A DIRECTION + SPACE TO CALL IT", "PRESS SPACE TO HIKE THE BALL", "SPACE: THROW TO RING  SHIFT: NEXT", "MASH SPACE TO BREAK FREE!", "TACKLE!  SPACE: DIVE  SHIFT: SWITCH"…), using the names of your own buttons (A/B on a controller or touch, Space/Shift or `/` and `.` on a keyboard). While you hold a direction on the play-call screen it describes that play. The title screen alternates with a HOW TO PLAY page, and the pause screen (P or Start) shows the full controls card. In a 2-player game the bar shows one line for each player.

**Calling a play:** the four plays sit on a cross (up, down, left, right). Hold a direction and press ACTION to lock it in. On 4th down the offense can press SWITCH to flip to the kick page (up = PUNT, down = FIELD GOAL, greyed out when the kick would be longer than 57 yards). In a 2-player game neither side sees the other's choice, and the highlighted card is hidden too, so the player next to you can't peek.

**Players and inputs:** every player owns one input: a controller, the left half of the keyboard (WASD + Space/Left Shift), the right half (arrows + Right Shift or `/` for ACTION, `.` or Right Ctrl for SWITCH, Numpad 0 also works), or the touch buttons (which count as the left half). Controllers are read separately, by their browser index, so each controller only ever moves its own team. When only one keyboard player has joined, the whole keyboard is theirs. In a 1-player game, every keyboard key, the touch buttons and any controller work together.

**Screen and buttons:** the game screen keeps its 4:3 landscape shape (320 × 240) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The on-screen buttons appear only on touch screens: below the game in portrait and on either side in landscape. The title screen shows the controls for whatever you're using.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide each controller until one of its buttons is pressed on the page; "CONTROLLER n READY" appears when it's picked up. The left stick ignores drift below 0.35. Each team's controller rumbles on its own: when you lock a play, get grabbed, break a tackle, intercept, or score. If a controller is unplugged mid-play, its player just stops; plug it back in and it moves again.

---

## Install on a device

Endzone Rush is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `endzonerush-v7`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, but there's no app icon and no offline cache (not needed for a local file).
- **The Retro Vault** installs every game at once, this one included (see `../README.md`).

---

## Features

### Game flow
- **Title:** logo, a little run-and-bounce animation, how to play, the scoring line and the controls for your input.
- **Join screen ("WHO'S PLAYING?"):** two slots, P1 BLAZE (red and gold) and P2 FROST (blue and silver). Whoever presses first is the host and plays BLAZE.
  - **One player joined:** the **1-player ladder** against computer teams.
  - **Two players joined:** **head to head**, BLAZE against FROST.
- **A game:** four quarters of 1:15 on the game clock (it runs only while the ball is live, minus 4 seconds after each tackle in bounds), halftime, and sudden-death **overtime** (next score wins) if it's tied. BLAZE receives the opening kickoff; the other team receives at halftime. Every half, every score and overtime starts with a **kickoff and return** (below).
- **Every play:** CALL (both sides pick) → line up in the formations for those calls, with both calls revealed in the score bar ("SHORT PASS VS SHORT GUESS - READ IT!"); the defense can switch defenders; the offense hikes with ACTION, or after 8 seconds; a computer offense hikes after 1.6 seconds → LIVE → a result banner (GAIN OF 7, FIRST DOWN!, SACKED!, INCOMPLETE, TOUCHDOWN!, PUNT 42 YARDS…) → next call. The blue line is the line of scrimmage and the yellow line the first-down marker.
- **The end:** in the ladder, a win gives a YOU WIN! banner and the next team; a loss or tie ends the run. In head to head, the final score shows, then the stats screen. The **stats screen** compares rushing and passing yards, completions, touchdowns, interceptions and sacks. A there is a rematch in head to head; B quits.
- **High scores** (1-player only): a top-5 table with 3-letter initials, shared with the lobby (the vault core's `VC.scores`, saved in `retro-vault-scores`): a top-5 score at game over opens the initials box (one-player scores only). New tables start empty, so the high score starts at 0.

### The playbook
| Direction | Play | What happens |
|---|---|---|
| Up | POWER (run) | Handoff at 0.3 s; the running back hits the middle behind the line |
| Down | SWEEP (run) | Quick pitch at 0.15 s; the back swings wide and turns upfield |
| Left | SHORT (pass) | The QB drops 3 yards; both receivers run slants and the back runs a flat route. The computer QB throws after 1.1–2.1 s |
| Right | DEEP (pass) | The QB drops 4 yards; both receivers run deep streaks, the back stays in to block. The computer QB throws after 2.1–3.3 s |
| 4th down, B page | PUNT / FIELD GOAL | Punts travel 36–47 yards (touchback into the end zone); field goals are good 96 % to 30 yards, 88 % to 40, 70 % to 50, 45 % beyond |

**Reading the play:** the defense picks one of the same four cards. If it matches the offense's call, the defense reacts at once, plays 12 % faster, sheds blocks twice as fast and picks off more passes. Against a wrong guess, defenders hesitate for 0.29–0.51 s. In testing, a typical POWER or SWEEP run (the median of 30) gained about 4 yards against a wrong guess and lost a fraction of a yard when the defense read it.

**Formations:** once both sides have locked their calls, each team lines up for its own call, so a formation never gives a play away.

| Offense call | Formation |
|---|---|
| POWER | Tight I-formation: QB under center, running back deep behind him, receivers in close |
| SWEEP | Running back offset toward the sweep side |
| SHORT | Shotgun, receivers in the slots, back beside the QB |
| DEEP | Shotgun, receivers split out wide, back stays in to block |
| PUNT / FIELD GOAL | Punter deep with gunners wide / everyone packed in tight |

| Defense guess | Formation |
|---|---|
| POWER | Linebacker and safety creep up into the box |
| SWEEP | Linebacker and safety shade toward the sweep side |
| SHORT | Cornerbacks press right on the receivers |
| DEEP | Cornerbacks back off and the safety drops very deep |

Cornerbacks always line up across from their receiver.

### On the field
- **Pace:** everything on the field (running, diving, the ball in flight) runs at 63 % of full arcade speed (`PACE`), and blocks, hesitations and the computer QB's timing are stretched to match, so plays are easier to follow.
- **7 per side.** Offense: QB, running back, two wide receivers and three linemen. Defense: three linemen, a linebacker, two cornerbacks (each shadowing one receiver) and a safety who stays deep.
- **Speeds and power** come from each role (receivers and backs are fastest, linemen strongest), multiplied by each team's ratings.
- **Blocks** last 1.1–2.4 s (longer when the blocker is stronger, about half as long when the defense read the play).
- **Tackling and breaking tackles:** a defender touching the carrier grabs them, and a meter appears. Each grab rolls the dice: **7 in 10 can be broken** (`BREAK_CHANCE`), the other 3 hold however fast you mash and you're down within a second. On a breakable grab, the strongest tackler pulls the meter down at full strength and each extra tackler at half, while every ACTION press pushes it up (`BREAK_EASE`). Fill it and the tacklers fall over (BROKE FREE!). Let it empty, or stay held for 1.4 s (`GRAB_TIME`), and the play is over. A diving tackle starts the meter lower. In testing, jamming the button (about 10 presses a second) broke free in about 0.4 s, even against two tacklers, and slow mashing against two got you tackled. Computer runners break about 1 grab in 25, a few more for the better teams.
- **Diving:** ACTION on defense dives about 8 yards toward the stick direction. A dive can't go through bodies: hitting any player on the other side except the ball carrier stuffs it (STUFFED), and the diver is down for 0.8 s. So you can dive around the edge or through a gap, but not through the line. Mashing ACTION while a blocker holds you sheds the block a little sooner (0.08 s a press).
- **Passing:** while the QB holds the ball behind the line, the target receiver blinks with a yellow ring and SWITCH cycles to the next one. ACTION throws, leading the receiver along their route. The receiver catches it about 93 % of the time when open and 68 % with a defender within 9 px. A defender near the landing spot may **intercept** (32 %, 55 % when the defense read the play) or knock it away. After a catch or an interception, you control the player with the ball.
- **Switching on defense:** SWITCH jumps to your defender nearest the ball. Before the snap, it steps through all seven.
- **Sidelines:** stepping out of bounds ends the play at that spot.

### Downs and scoring
| Event | Game points | Ladder score (1-player) |
|---|---|---|
| Touchdown | 6 + extra point (automatic, good 95 % of the time) | 600, +100 for the extra point |
| Field goal | 3 | 300 |
| Safety (carrier tackled in their own end zone) | 2 | 200 when your defense gets it |
| Yards gained on your plays | — | 10 a yard |
| Sack by your defense | — | 200 |
| Win | — | 3000 + 100 for each point of margin |

### Kickoffs and returns
- **Kickoffs:** after a touchdown, field goal or safety, at the start of each half and in overtime. The kicking team lines up on its own 35; the kick comes down deep, around the receiving team's 3 to 10. While it's in the air the coverage team runs down the field, the returner gets under it and six blockers drop back into a wall. The score bar reads KICKOFF until the ball comes down.
- **The return** is a live play: if you're receiving, you control the returner (run for the end zone, mash ACTION to break tackles); if you're kicking, you control a coverage player (ACTION dives, SWITCH picks the one nearest the ball). The ball is spotted where the returner goes down, 1st & 10 ("RETURN OF 24 YARDS"); stopped in his own end zone is a touchback to the 20. Kick coverage runs 20% faster than usual, so a long return takes some dodging: computer returns average about 25 yards and rarely go all the way.
- **Punt returns:** a punt that stays in the field of play is fielded by the deepest defender and returned the same way, with the punting team covering it. A punt into the end zone is still a touchback.
- Ladder score: 10 a yard for your returns, like any of your plays.

Four downs to gain 10 yards; falling short on 4th down gives the other team the ball at that spot. An interception in your own end zone is a touchback to your 20.

### The 1-player ladder
| Game | Opponent | Speed | Power | Skill |
|---|---|---|---|---|
| 1 | COMETS | 0.97 | 0.95 | 0.35 |
| 2 | BISON | 0.97 | 1.08 | 0.42 |
| 3 | FROST | 1.00 | 1.00 | 0.50 |
| 4 | STORM | 1.01 | 1.00 | 0.55 |
| 5 | OUTLAWS | 1.03 | 1.04 | 0.65 |
| 6 | MAMMOTHS | 1.04 | 1.12 | 0.78 |
| 7+ | the ladder repeats, each lap +0.03 speed and +0.1 skill (capped at 1.12 and 0.95) | | | |

Skill makes the computer guess your play more often, dive sooner and break more tackles. The computer offense calls plays by down and distance: more passes on long yardage, runs on short yardage, a field goal on 4th down within 47 yards, otherwise usually a punt.

### Presentation
- 320 × 240 landscape screen. A 120-yard field scrolls sideways under the ball: alternating 5-yard stripes, yard numbers, hash marks, team-coloured end zones with the team names, gold goalposts, and a crowd strip below the sideline.
- Players are 10 × 13 px pixel art in team colours with three skin tones, two-frame running animations, shadows, falling-over and diving poses, and a coloured arrow (pink for P1, cyan for P2) over the player you control.
- A tackle meter over a grabbed carrier, a crosshair where a pass will land, score pop-ups (CATCH, PICKED!, BROKE FREE!, READ IT!) and confetti in the team's colours after a touchdown.
- Top bar: both teams and scores, the quarter and game clock (flashing red under 10 seconds), down and distance, the ball's spot, and in 1-player mode 1UP, GAME n and HI.

### Sound (all generated by Web Audio; there are no audio files)
Hike call, whistle, tackle thud, throw, catch, incomplete, broken tackle, dive, kick, field goal good, no good, first down, interception, crowd roar, touchdown fanfare, end-of-quarter horn, menu tick, play locked, join, leave, win and lose tunes, and an original start jingle. Audio starts on the first key press, tap or button, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (320 × 240), render scale `S`, fonts, `rnd`, `clamp`, `hi` (set from `VC.scores.best()`) |
| **pixel sprites** | `PAL`, `mk()`, `PLR`/`PLR2` (two running frames, recoloured per team and skin tone by `teamSpr()`), `BALL`, `TEAMS` (colours and ratings), `LADDER`, `spr()`, `txt()`, `txtS()`, `box()` |
| **field, teams and the playbook** | `PACE` (overall speed), field geometry (`YD` = 6 px a yard, `FX0`/`FX1` goal lines, `TOP`/`BOT` sidelines, `QLEN` quarter length), `dirOf`/`goalX`/`ownGoal`/`ydsToGoal`/`spotTxt`, default formations `OFF`/`DEF`, per-call formations `OFORM`/`DFORM`, role speeds `SPD` and power `POW`, `PLAYS` (routes, handoff time, computer throw window, the description `d` shown in the hint bar) |
| **vault core** | The shared Retro Vault core, identical in every game (edit `tools/vault-core.js` at the top of the Retro Vault folder, never this copy), configured once as `const VC=vaultCore({...})`. It provides: the shared settings record (`retro-vault-settings`: the sound setting, shared with the lobby and every game), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`, 0–33 ms). |
| **sound** | `tone()`, `noise()`, `melody()` and `SFX` |
| **game state** | `mode`/`phase` variables, `T` (the two teams with points and stats), `openJoin`/`joinSrc`/`leaveSrc`, `beginMatch`, `startGame`, `setPoss`, `fdTarget`, `toBreak`, `toCall`, `addScore` |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch. Sizing, full screen and the VAULT button come from the vault core. |
| **input** | Keyboard sets `down_`/`pressed`, the two keyboard halves (`A_ACT`/`A_SW`, `B_ACT`/`B_SW`), touch `TB`, `readKeys()` builds `KIN.kA`/`kB`/`kM`, `srcIn()`, `soloIn()`, `inputOf(side)` gives `{x, y, act, sw, held}`, `menuActs()` |
| **controllers** | `pollPads()` maps the controllers the vault core reads (`VC.poll()`: every one separately, radial dead zone 0.35, d-pad overrides the stick, Select mutes) into `PADIN[index]` (edge-detected action/switch/back/start; the button map is `buttons` in the `vaultCore({...})` call). `rumble()` and `rumbleSide()` vibrate only that team's controller. |
| **players on the field** | `mkP()`, `lineUp()` (default or per-call formation), `moveTo()`, `moveDir()`, `snap()` (assigns routes and blocks), `startKick()`, `throwTo()` (leads the receiver), `routeVel()`, `openness()`, `receivers()`, `landBall()` (catch, interception or incompletion) |
| **computer brains** | `runDir()` (downfield, bending away from tacklers and sidelines), `pursueDir()`, `qbAI()` (reads the most open receiver), `playerAI()` (routes, blocking, coverage by role, pursuit, diving), `startDive()` |
| **the live play** | `live(dt)` (handoff, ball flight, human control and switching, every player's state), `engage()` (blocks), `release()`, `tackles()` (grab, meter, break free) |
| **ends of plays, scores, clock** | `result()`, `endPlay()` (yards, downs, turnovers, safeties, interceptions, stats), `touchdown()`, `finishKick()`, `afterPost()`, `endQuarter()`, `endGame()`, `quit()` |
| **play calling** | `cpuPick()`, `canPick()`, `callUpdate()`, `heldSlot()` |
| **update** | `update(dt)` (mode and phase switch, camera), `fx()`, `kickPos()`, `joinUpdate()` |
| **drawing** | `drawField()`, `drawPlayer()`, `drawBall()`, `hud()` (also the pre-snap reveal of both calls), `drawPanel()` (play cards), `drawControls()` (pause card), `drawHowTo()`, `drawTitle()`, `btn()` and `hint()` (what the buttons do now, per side), `drawHints()`, `drawJoin()`, `drawResults()`, `scene()`, `draw()` |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC` for the shared core checks), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the Retro Vault lobby's live monitor: a 1-player game with both teams run by the computer coaches and players. It starts games and restarts them after game over. The core keeps it silent, ignores input and hides the page chrome; the core saves no scores in preview mode. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, combines the inputs and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker). Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only endzonerush`. Not needed by the game itself. |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png`, made from a BLAZE player by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` for a rematch). `paused` is a separate flag during `play`. Inside `play`, `phase` runs:
```
break (banner) ─▶ call ─▶ pre ─▶ live ─────────────▶ post ─▶ call …
                               └▶ kick (punt or FG) ─┘
won (ladder win banner) ─▶ next game        post with the clock at 0 ─▶ endQuarter
```

### Player states (`p.st`)
```
set ──(snap)──▶ act ──(touches a blocker)──▶ eng ──(time)──▶ act
                act ──(ACTION / computer dive)──▶ dive ──▶ down ──(0.6 s)──▶ act
 carrier: act ──(touched by a defender)──▶ grab ──(meter full)──▶ act (tacklers go down)
                                           grab ──(meter empty or 2.6 s)──▶ play over
```
The ball (`ball.st`) is `held` (by `ball.h`) or `air` (with a landing spot `tx`, `ty` and an intended receiver `to`).

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Overall speed | `PACE` | 0.63 (1 = full arcade speed) |
| Quarter length | `QLEN` | 75 game seconds |
| Team ratings | `TEAMS` | `spd`, `pow`, `sk` per team |
| Ladder lap boost | `startGame`: `opp.sk+c*.1`, `opp.spd+c*.03` | +0.1 skill, +0.03 speed |
| How often the computer defense reads your play | `cpuPick`: `.1+.25*sk` (on top of a random guess) | 19–34 % |
| Hesitation against a wrong guess | `snap`: `.32` / `.18`, divided by `PACE` | seconds |
| Read-it bonus | `spdK` (1.12), `engage` hold × 0.5, interception 55 % vs 32 % | |
| Breaking tackles | `BREAK_CHANCE`, `BREAK_EASE`, `GRAB_TIME` | 0.7 of grabs can be broken; ease 1.25 (higher = easier; each press adds `0.12 × BREAK_EASE`, tacklers pull `(strongest + half of each other) × 0.7 / (carrier's power × BREAK_EASE)` a second); a breakable grab lasts at most 1.4 s, an unbreakable one 1 s |
| Computer runners breaking tackles | `tackles`: `.02+.08*skillOf(...)` of breakable grabs | about 3 % of grabs for an average team |
| Shedding a block by mashing | `live`: `me.t-=.08` | 0.08 s a press |
| Field goal odds | `startKick` | 96/88/70/45 % |

### Adding things
- **New play:** add an entry to `PLAYS`, a formation to `OFORM` (and `DFORM` if the defense can guess it) (routes as `[yards-ish px downfield, y offset]`) and a card slot in `drawPanel()`/`heldSlot()`. With more than four plays per side, the call screen needs pages, as the kick page does.
- **New team:** add it to `TEAMS` and its index to `LADDER`.
- **New colours:** add a letter to `PAL`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js` at the top of the Retro Vault folder), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the vault-core checks, is the same in every game. **All 84 checks pass** (last run 2026-12-14):

| Check | Result |
|---|---|
| Soak: a bot plays the 1-player ladder for 30 simulated minutes through the real keyboard path (4 games, about 250 plays, reaching game 4–5) | PASS |
| Every kind of play result happens during the soak: gains, losses, incompletions, sacks, interceptions, touchdowns, punts, good and missed field goals | PASS |
| Mode cycle: title → join → play → over → results → title → join | PASS |
| Controller: connect message; Start opens the join screen, then starts a game; hold up + A calls POWER; A hikes; d-pad and stick run; 0.2 drift ignored; Start pauses and resumes; Select mutes; unplugging mid-run stops the player; the keyboard works alongside | PASS |
| Two controllers: each joins its own slot; P1 locks a play and the game waits for P2; defense B picks a defender before the snap; offense A hikes, B cycles the receiver, A throws; controller 2 moves only its own player | PASS |
| Split keyboard: Space and Right Shift join two players; Enter kicks off; each half calls its own play | PASS |
| Reading the play: a typical run (median of 30) gains about 4 yards against a wrong guess and loses a fraction of a yard when the defense reads it | PASS |
| Breaking tackles: jamming A breaks a one-on-one tackle; not mashing gets the runner down in under 1.5 s; over 40 grabs, jamming breaks 65–80 % (target 70 %) in about 0.4 s, no grab lasts over 1.5 s, and the unbreakable ones end within a second; jamming breaks every breakable grab by two tacklers; slow mashing against two gets you tackled | PASS |
| Diving at the line: a defender lined up behind the center, holding toward the QB and mashing dive from the snap, never gets through to the QB (6 of 6 stopped, at most about 8 px past the center). The same check against the old code fails: the dive went 22 px past the center and sacked the QB in about 0.2 s | PASS |
| Passing: the marked receiver catches it and becomes yours; a defender under the throw can intercept and the defense takes over | PASS |
| Downs: four incompletions turn the ball over; reaching the yellow line gives a first down | PASS |
| Scoring: touchdown + extra point, then the other team gets the ball; 600–700 ladder points; a safety; 4th-down 37-yard field goals (13 or more of 20 good, usually 16–18); a 97-yard field goal can't be called; a punt goes 30–50 yards and changes possession | PASS |
| Clock: quarters change after the play that runs out the clock; halftime switches possession; a tie goes to overtime; the first overtime score wins | PASS |
| Ladder: a win scores 3000 + 100 per point of margin and brings the next team (BISON); a loss ends the run | PASS |
| Formations: every offensive call and defensive guess, for both teams, from either goal line, lines up inside the field; each call has its own line-up; DEEP spreads the receivers and guessing DEEP backs the cornerbacks off; cornerbacks line up across from their receivers | PASS |
| Hint bar: shows the right text on the call screen, while holding a direction, at the line-up, while passing and on defense, with keyboard key names; the action runs below full speed | PASS |
| Computer vs computer: full games finish with football-like scores (for example 20-7, 21-7, 14-7) | PASS |
| Two-player soak: two fake controllers pressing randomly for 16 simulated minutes, no errors, at least one full game finished | PASS |
| Vault core: M mutes, the setting is saved in the shared record (`retro-vault-settings`), and the next game starts muted | PASS |
| Vault core: Select on a controller unmutes and saves it | PASS |
| Vault core: two controllers are read separately (only controller 2 holds right) | PASS |
| Vault core: preview mode (`#preview`) starts playing by itself and ignores controllers | PASS |
| Vault core: preview mode saves nothing (no high score, no settings) | PASS |
| Vault core: the preview demo keeps playing for 5 minutes (about 100% of the time in play, restarting after game over) | PASS |
| Vault core: the preview demo scores points (its arcade score for yards and scores; until 2026-12-14 this counted only touchdowns and field goals, and failed about 1 run in 30 when the demo went 5 minutes without one) | PASS |
| Vault core: `#vault` turns on the vault button and the way back | PASS |
| Controls card (shared, 7 checks): rows for keyboard, controller and touch; shows by itself the first time with every keyboard control; the first key closes it and starts the game; not shown on the next visit; shown on pause (P TO PLAY ON) and hidden on resume; H pauses and shows it, H again plays on; a controller's Start pauses and switches it to controller buttons; never shown in preview mode | PASS |
| Score display (shared): with a 7-digit score and high score, both stay on screen and clear of all other text, on the title and in play | PASS |
| Repeatable (shared): every run prints its seed, and the same seed plays the same 40-second demo twice, frame for frame | PASS |
| Kickoffs (new): FROST kicks off to BLAZE to open the game, 7 a side; the kick lands deep; you control the returner; with an open field he can go all the way; the scoring team kicks off next; 16 computer returns average 25-29 yards with almost no touchdowns | PASS |
| Punt returns (new): a punt flies 30-50 yards and FROST's deepest player runs it back | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The suite was run 10 times in a row after the last change with no failures.

Moved to the shared vault core and the shared test harness on 2026-12-14. The full suite then ran 3 times in a row with every check passing.

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-14):
- On emulated phone portrait (390 × 844) and landscape (844 × 390), a tablet (1024 × 768) and a desktop (1440 × 900), the screen fits the window. Touch buttons show only on the touch screens, don't cover the game and are big enough. Nothing scrolls sideways, a tap (or Space) starts the game, and there are no console errors.
- The preview demo runs in the lobby's live monitor, and `preview.png` was taken from it.

**Score bar fix (2026-12-15):** the yellow dot that marks which team has the ball sat 2–4 pixels from the screen's edge, where the rounded screen corner cut it off (it showed as a stray speck after COMETS). Both team names moved 4 pixels in and each dot now sits in its own margin, with the same gap on both sides. All 84 checks pass, including the shared check that keeps scores clear of other text; a desktop screenshot was looked at (the dot shows whole, with a gap after the name) and the lobby picture was retaken.

**Changes from the first play session (2026-12-13):** the user found the first version too fast and unclear, and noticed every play lined up the same way. In response:
- the action was slowed to 70 % (`PACE`), and then, after another try, 10 % more, to 63 %;
- the hint bar, the HOW TO PLAY page and the pause controls card were added;
- each call got its own formation, with both calls revealed before the snap;
- a defense that reads the play now sheds blocks half as fast instead of a third, so a read pass play is less of an instant sack.

Later the same day the user found two more problems, and both were fixed:
- a human defender could mash dive at the snap and lunge straight through the line to the quarterback; dives are now stopped by any blocker;
- breaking a tackle with a second tackler arriving was close to impossible; extra tacklers now count at half strength, there's a `BREAK_EASE` setting (1.25), and you're held for up to 3 s instead of 2.6.

Then, at the user's request, breaking tackles became a dice roll with shorter grabs: about 70 % of grabs can be broken by jamming the button, the other 30 % hold, and no grab lasts more than about a second. Computer runners, which before this never broke a tackle, now break about 3 % of grabs. A test at 7 % tripled the scoring between computer teams, so it was kept low. Two even computer teams score about 12–15 points each. The test bot now mashes at a human 7.5 presses a second instead of 20.

After the slowdown, two even computer teams still scored 10–20 points a game (about 3 yards a run and 7.6 a pass).

**Tuning done from the tests:**
- Between two equal computer teams, 16 test games averaged about 3 yards a run and 6 a pass, with 2–5 touchdowns a game. That felt right, so the playbook was left alone.
- The bot (which runs like a sharp human) beat the first two ladder teams by 30+ points, so COMETS and BISON were made slightly quicker.

Checked in a real Chrome window (desktop, served from localhost, 2026-12-13):
- The Endzone Rush cabinet appears in the Retro Vault lobby, and arrow keys + Enter open the game with the VAULT button showing; Esc on the title goes back to the lobby with this cabinet selected.
- After the slowdown: the HOW TO PLAY page, the hint bar describing a held play, the pre-snap reveal ("SHORT PASS VS SHORT GUESS - READ IT!"), the DEEP and SHORT formations, the hint during a run, and the pause controls card. The first how-to layout ran off the right edge and the reveal banner covered a wide receiver; both were fixed.
- Title screen, join screen, the play-call panels, a sack, a pass knocked away, the 4th-down kick page (with the long field goal greyed out), and a punt flight with the camera following the ball. No console errors.
- This check found the bottom play card overlapping the "DIR + SPACE" hint. Fixed by tightening the card spacing.
- Touch layouts at 390 × 700 (portrait: buttons below) and 844 × 390 (landscape: d-pad left, A and B right), with the touch-only styles forced on.
- The offline helper is active, its cache holds all 7 files, the manifest and icons load, and the vault's cache is complete. With the server stopped, reloading opened the latest version, and the lobby still loaded.

**Not yet tested** (the hands-on checklist is in the Retro Vault folder's `LATER.md`):
- A full game played by people: how hard the ladder is, how quickly a human QB gets sacked (about 1.5–2 s), whether the defense feels fun to control, whether 63 % speed is right, and game length (about 9–13 minutes at this pace).
- Real physical controllers, two at once, rumble on each, and whether a controller press alone is enough for the browser to start sound.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Touch controls on a real phone or tablet (the layouts were only looked at in a desktop browser).
- Sound output (the harness has no audio).
- Entering initials and the top-5 table in a real browser (only the shared checks in Node and the lobby's browser check have run).
- Ladder laps beyond game 6.

Run `node tests/sim.js` after any change. Each run prints its seed first; `SEED=<n> node tests/sim.js` replays that exact run (same bot moves, same enemies), so a failure that shows up once in 20 runs can be watched again. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

This first version is kept simple on purpose. These are the features to add next, roughly in order:

**Gameplay**
- **A bigger playbook:** 8 plays per team chosen from a larger book, and different books for different teams, with play art drawn on the cards.
- **Team picker:** choose from all seven teams in 1-player and head-to-head games, each with its own ratings and playbook.
- **Star players:** named fictional players with their own speed, power, hands and tackling, plus a fatigue or "condition" system that changes from game to game.
- **Extra point or 2-point try** as a real play, instead of the automatic kick.
- **Onside kicks, timeouts, a two-minute warning** and a running clock that stops on incompletions and out of bounds.
- **Penalties** (offside, holding) and fumbles.
- **Audibles:** change the play at the line after seeing the defense.

**Modes**
- **Season mode:** a short schedule against all the teams, standings, playoffs and a championship game, saved with a password or in `localStorage`.
- **2 vs 2 co-op** with four controllers (one player as QB and runner, one as a receiver or defender each).
- A quick-game length setting (1, 2 or 3 minute quarters) and difficulty presets for head-to-head with a handicap.
- **Online play** (players on other devices over the network): a separate project, needing a small server or WebRTC.

**Presentation**
- Cutscenes: an original touchdown dance, a sack close-up and a kick through the posts.
- A play-by-play ticker, a halftime stats screen, and stadium themes (day, night, snow, rain).
- Background music between plays, a crowd that cheers on big gains, and a referee sprite.

**Learning the game**
- A short practice mode: run each play once against no defense, with arrows showing the routes.
- A speed setting on the join screen (slow, normal, arcade) instead of one fixed `PACE`.
- Route lines drawn on the play cards.

**Code and testing**
- A smarter computer QB that scrambles and throws the ball away.
- Real-controller and real-device checks.
