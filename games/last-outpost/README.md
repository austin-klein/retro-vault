# Last Outpost

An original co-op base defense for 1 to 4 players, in the style of the top-down arcade shooters and wave-defense games where a team holds one spot against everything that comes. The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, the crew, the creatures, the outpost, the sounds and the music are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **Play online:** https://austin-klein.github.io/retro-vault/games/last-outpost/ , or pick it in the Retro Vault lobby: https://austin-klein.github.io/retro-vault/ (the same files are in `../`). It goes live there once it's pushed to GitHub.
- **Run tests:** `node tests/sim.js` from this folder. It takes about 6 seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| Move (any direction) | WASD (player 1) or arrows (player 2) | Left stick or d-pad | The stick (bottom left) |
| Fire (hold) | Space, J or Z (player 1); / , Numpad 0 or Right Ctrl (player 2) | A, right shoulder or right trigger | FIRE (hold) |
| Aim | You aim the way you move; aim help turns your shot onto a creature close to that line | Right stick (or the way you move) | The way you move, with aim help |
| Work: fix, build, reload, upgrade, revive (hold) | E, Left Shift, K or X (player 1); full stop, Right Shift, Numpad 1 or Enter (player 2) | X, Y, left shoulder or left trigger (B too, during play) | WORK (hold) |
| Join (on the crew screen) | Space (WASD side) or / (arrows side) | A | Tap |
| Computer crew (crew screen, the host only) | Left/right | D-pad left/right | — |
| Pick an upgrade (before waves 10, 15, 20…, the host only) | A/D or arrows, then Space (or / for an arrows-side host) | D-pad left/right, then A | Tap a card |
| Start / continue | Space or Enter (the host) | Start, or A for the host | Tap the screen or FIRE |
| Leave (crew screen) | Esc goes back to the title | B | — |
| Pause / resume (shows the controls card) | P | Start (Options); A also resumes | ? button pauses; tap the screen to resume |
| Quit to the title while paused | Esc | B | — |
| Controls card (how to play) | H | Start (pauses and shows it) | ? button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or report screen | B on the title or report screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus. When only one person plays, both halves of the keyboard, the touch controls and any controller all drive them at once.

**Working:** stand next to something and hold WORK. A label over it says what holding WORK does there and what it costs (green), or how much scrap it needs (red, NEED 15). While you work you stand still and don't shoot. Jobs that cost scrap fill a bar and are paid when they finish; if you keep holding WORK after a job finishes, the next paid job there doesn't start until you let go and press again, so scrap is never spent by accident. Two people working on the same thing finish it twice as fast.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. Its rows: MOVE, FIRE (HOLD), AIM (controller), FIX, BUILD, REVIVE (HOLD), PICK AN UPGRADE (HOST), QUIT WHEN PAUSED.

**Screen and buttons:** the game screen keeps its arcade shape (landscape, 320 x 240) and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen hide the button. The on-screen controls appear only on touch screens: the stick on the left and WORK and FIRE on the right in landscape, all below the game in portrait. The title screen shows the controls for whatever you're using. Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START OR A". The left stick ignores small drift (dead zone 0.35); the right stick aims once pushed past halfway. Up to four controllers each take their own crew member. If the controller supports rumble, it buzzes when you join and when you're hit. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

Last Outpost is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `last-outpost-v4`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **Install the whole Retro Vault** from https://austin-klein.github.io/retro-vault/ to get every game, this one included, in one app.

---

## Features

### Game flow
- **Title screen:** the LAST OUTPOST logo over the outpost (dimmed), the five creatures with what they do and their points, the jobs (shoot, fix walls, build turrets, revive friends, guard the core), the start prompt and the controls line for keyboard, controller or touch.
- **Crew screen ("WHO IS ON THE CREW?"):** four places. Each keyboard half, controller or the touch screen presses its fire button or A to take the next free place (P1 orange, P2 cyan, P3 pink, P4 lime). Empty places show the computer crew who will fill them. The first to join hosts and sets **COMPUTER CREW** with left/right: FILL (the default: computer crew take every empty place), 2, 1 or NONE. The host starts with Space, Enter or Start.
- **A game:** everyone starts round the core with 20 scrap and 7 seconds of build time (GET READY: HOLD WORK ON A PAD TO BUILD). Then the waves come, with build time between them (8 seconds, and 12 from wave 10 on, when the waves get big: time to revive, fix and upgrade), and a 30-second **regroup** with a new **unlock** before waves 10, 15, 20 and every fifth wave after (see below), forever, until the core is destroyed: OUTPOST LOST → the **outpost report** (waves held, creatures stopped, the team score, and each crew member's kills, fixes, builds and revives) → the top-5 high-score table.
- **The team's score goes in the high-score table** whatever the crew size (`VC.scores.submit` at game over; a game left from the pause menu doesn't count). After the report, A or Space goes back to the crew screen with everyone still in (2+ people) or to the title (1 person).

### The outpost
- A walled square in the middle of the moon field: **26 wall panels** (7 along the top and bottom, 6 down each side) between 4 solid corner posts, with the **reactor core** in the middle and floor plates inside.
- **The crew steps over the walls; the creatures can't.** They have to chew through a panel, or go round to a hole one of them has already made.
- **6 turret pads:** 4 inside the corners and 2 outside, to the west and east.
- **The ARMORY**, a weapons bench just above the core, where the team upgrades its blasters.
- **2 TESLA COIL pads** outside the top and bottom walls: dark until the regroup before wave 10, then marked in blinking blue (the banner says TESLA COIL PADS OPEN: TOP AND BOTTOM).
- **The core** has 100 health, shown by the ring round it and the CORE bar at the top. It turns yellow under half and red under a quarter, and the alarm sounds while something bites it; blinking red arrows at the core point to wherever creatures are biting it. Under a quarter, a heartbeat sounds (faster the lower it gets) and the screen's edges pulse red with it. When it reaches 0, the last second plays in slow motion (1.6 s at 30% speed, the light going out of the outpost; nobody can move), then OUTPOST LOST.

### The crew
| Player | Look | Starts | Colour |
|---|---|---|---|
| P1 | A crew member in a white moon suit with a helmet in their colour and a blue visor; drawn facing down, up and to the side, with a two-step walk, holding a blaster that points where they aim | North-west of the core | Orange |
| P2 | The same suit | South-east of the core | Cyan |
| P3 | The same suit | North-east of the core | Pink |
| P4 | The same suit | South-west of the core | Lime |

- Everyone has **5 hits** (the pips over their head) and is safe for 0.9 seconds after each hit. Standing next to the core heals a hit every 2.5 seconds.
- At 0 a crew member is **down**: lying on the floor with HELP over them. A crewmate holding WORK next to them revives them in 1.4 seconds with 3 hits (+200). Nobody comes? They get up by themselves after 12 seconds. Holding a wave also gets everyone up.
- People wear a little marker in their colour, and their name for the first seconds of a game, so everyone finds themselves among the computer crew.

### Shooting
- Hold FIRE: one shot every 0.2 seconds, flying 240 pixels a second for 0.6 seconds (about 144 pixels). Shots fly over the walls.
- **Blaster upgrades at the ARMORY:** hold WORK at the bench to upgrade **everyone's** blaster at once, one level at a time. Each level makes it hit harder; the gun changes colour, MK 3 and up fire bigger shots, and the bench shows the level as yellow pips. The upgrades are kept modest on purpose, so the late waves still get hard, just more gradually.

| Level | Damage a shot | Range | Cost |
|---|---|---|---|
| MK 1 (start) | 1 | 144 px | |
| MK 2 | 1.15 | 144 px | 50 scrap |
| MK 3 | 1.3 | 156 px | 90 scrap |
| MK 4 | 1.45 | 156 px | 140 scrap |
| MK 5 | 1.6 | 168 px | 200 scrap |

- **Aim help** (keyboard and touch, which can only aim the way you move): a shot turns onto the creature nearest the aim line, within about 30 degrees and 140 pixels. The right stick aims exactly, with no help.
- **Supply pods** fall from the sky outside the walls, with a shadow that grows as they come down. Walk over one to take it before it fades (15 seconds):

| Pod | What it does | Chance |
|---|---|---|
| **RAPID** | Fire nearly twice as fast for 12 seconds | 20% |
| **SPREAD** | Three shots at once for 12 seconds | 20% |
| **SCRAP** | +15 for the team | 25% |
| **FREEZE** | Every creature moves (and chews, bites and spits) at half speed for 6 seconds; they turn pale blue | 10% |
| **BUBBLE** | A ring round you that soaks your next 3 hits | 12% |
| **PIERCE** | Your shots go through every creature in a line for 12 seconds (white shots with a pale trail) | 13% |

- **When pods come:** the first of each wave lands 4–7 seconds in, then one every 21–31 seconds, or every 5–7 seconds from wave 10 on (about two a wave there, against one in earlier waves). Bigger crews get a few more: 1/12 more often for each crew member past the first (a quarter more with four). None come once less than 30% of the wave is left (still to come or on the field), so a pod never lands just as a wave ends.
- **The build time stops the clocks:** powers don't wear off and pods on the ground don't fade between waves, so a power taken late in a wave lasts into the next one.

### Work (the signature mechanic)
Scrap is the team's money: one bank, shown at the top right. Creatures drop it when stopped (1 for a SKITTER or DARTWING, 2 for a SPITTER, 4 for a CRUSHER, 20 for a CRAGMAW); it pulls towards anyone within 26 pixels and fades after 20 seconds. Each held wave adds 6 + the wave number, and a boss wave **25 more**. When a wave is held, any scrap still lying out flies into the core and counts, so none is wasted at the end of a wave.

| Job (hold WORK next to it) | Time | Cost |
|---|---|---|
| Fix a damaged wall panel | 16 health a second | free |
| Rebuild a broken panel | 1 s | 3 scrap |
| Make a full panel **steel** (60 health instead of 30) | 1.5 s | 8 scrap |
| Put **spikes** on a full steel panel (75 health; whatever chews it takes 0.6 x the wave's toughness in damage a second, so a SKITTER dies in a few seconds) | 1.5 s | 12 scrap |
| Build a **tesla coil** on a coil pad (from the regroup before wave 10) | 2 s | 30 scrap |
| Build a turret on an empty pad | 1.6 s | 15 scrap |
| Reload a turret or coil under 60% ammo | 0.8 s | 4 scrap |
| Upgrade a turret (level 2, level 3) | 2 s | 20, then 30 scrap |
| Fix a damaged turret | 20 health a second | free |
| Fix the core | 8 health a second | 1 scrap for every 4 health |
| Revive a downed crewmate | 1.4 s (0.7 s with the MEDIC STATION built) | free |
| Unlocked: plant a **shock mine** on open ground outside the walls | 0.8 s | 4 scrap |
| Unlocked: upgrade a level 3 turret to a **heavy cannon** (level 4) | 2 s | 40 scrap |
| Unlocked: charge the **core shield** (at the core, when it's whole or there's no scrap) | 10 shield a second, up to 60 | free |
| Unlocked: build the **medic station** below the core | 2 s | 20 scrap |
| Upgrade the team's blasters at the **ARMORY** (MK 2 to MK 5) | 2 s | 50 / 90 / 140 / 200 scrap |

Every job's time counts once for each person working on it, so two do it in half the time (and QUICK HANDS makes everyone 25% faster for each time it's taken). Work left half done drains back over a few seconds. A mine is planted only when WORK is pressed standing still, so running with WORK held and stopping never spends scrap on one; it shows MINE 4 over you when you stand outside the walls with nothing else to work on.

### Turrets and tesla coils
| Level | Range | Fires every | Damage | Ammo |
|---|---|---|---|---|
| 1 | 72 px | 0.6 s | 1 | 40 |
| 2 | 86 px | 0.45 s | 1 | 50 |
| 3 | 100 px | 0.35 s | 2 | 60 |
| 4: HEAVY CANNON (unlocked) | 104 px | 1.3 s | a shell that bursts over everything within 20 px: 1.7 x how tough the wave's creatures are | 30 |

A turret aims at the nearest creature in range (flyers first), shows its ammo (yellow, blinking under a quarter, red when empty: NO AMMO) and health (green) under it and its level as pips, and stops shooting when it runs dry. Acid can wreck it (30 health); a wrecked turret leaves an empty pad to build on again.

A **tesla coil** (one level, on the two coil pads) zaps the nearest creature within 70 px once a second for 1.5 damage, and the zap jumps on to the next creature within 32 px, up to 3 in all, flyers included. It holds 30 zaps, is reloaded and fixed like a turret, and can be wrecked by acid the same way.

### The creatures
| Creature | Points | What it does |
|---|---|---|
| **SKITTER** (purple, six legs) | 20 | Fast (28 px/s), 3 health. Goes for the core, chews walls (4 a second), and chases any crew member who comes within 34 pixels. |
| **SPITTER** (green, one big eye) | 40 | 4 health. Stops 76 pixels from the core (or closer to a crew member or turret it picks) and spits acid every 2.2 s. Acid hits the first thing in its way: a wall panel (6), a turret (6), a crew member (1 hit) or the core (4). It only stops to spit once it's on the screen. |
| **CRUSHER** (brown, armoured) | 100 | Slow (12 px/s), 14 health, chews walls at 10 a second, bites the core hard. |
| **DARTWING** (blue, winged) | 60 | 2 health. Flies over the walls in a weaving line and bursts on the core (6) or on whoever it touches (1 hit to everyone within 18 px). |
| **CRAGMAW** (red, twice the size) | 2,000 | A boss (waves 5, 20, 35…). 60 health, chews walls at 18 a second, and brings 2 SKITTERs every 6 seconds. |
| **SKYREAVER** (crimson wings, twice the size) | 2,000 | A boss (waves 10, 25, 40…). 45 health. Flies over the walls (mines don't touch it), circles the outpost 78 px out, spits a big blob of acid (1.5 times a SPITTER's) at the nearest turret or the core every 2.1 s, and brings 2 DARTWINGs every 10 seconds. |
| **SPLITBACK** (teal, twice the size) | 2,000 | A boss (waves 15, 30, 45…). 80 health, faster than the CRAGMAW (11 px/s), chews walls at 18 a second; when stopped it splits into 10 SKITTERs. |

- **Bosses** take turns leading every fifth wave, CRAGMAW, SKYREAVER, SPLITBACK and round again. Each has more health each time (half the growth of the other creatures) and is scaled to the crew size, and holding a boss wave tops the core up by 25 and gives 25 extra scrap. The regroup names the next one (A SKYREAVER LEADS WAVE 10).

- Creatures walk straight at the core. A wall panel in the way is **chewed** until it breaks, unless a hole is already within about three panels on that side: then they go round to the hole and through it. Once in, they bite the core.
- Creatures push each other apart, so packs spread along the wall instead of stacking on one spot. One that's wedged still for 2 seconds sidesteps.
- Claws hurt a crew member they touch (1 hit, 2 for a CRUSHER, 3 for a ground boss).

### Waves
- Waves never stop. How hard a wave is is its **level** (`level()`): the wave number up to wave 10; then only half a step a wave through wave 14 (10.5, 11, 11.5, 12), so the team can settle in; a step up to 13 at wave 15; and from there 3 steps every five waves, most of it as a jump after each regroup (wave 19: 14.6, wave 20: 16, wave 25: 19).
- A wave of level *L* has 6 + 4*L* creatures (up to 140), at 0.45, 0.65, 0.85 or 1 times that for a crew of 1, 2, 3 or 4. They come out of the edges in **packs** of 2 + *L*/2 (up to 9) every 3.2 seconds at first, down to every second, with up to 10 + 3*L* on the field at once (up to 60).
- Each level makes creatures tougher (health x 1 + 0.15 per level, up to x6) and a little faster (up to +60%). SPITTERs join from wave 2, CRUSHERs from wave 3, DARTWINGs from wave 4, and a CRAGMAW leads every fifth wave.
- **Where from:** wave 1 comes from the west or the east; waves 2–3 from one side, 4–6 from two, 7–14 from three, then from all four from wave 15. Red arrows on those edges blink in the last 4 seconds of build time and as the wave starts, and the banner names them (WAVE 4 FROM THE NORTH + SOUTH).

### Regroups and unlocks
- **Before waves 10, 15, 20 and every fifth wave after** (each one a CRAGMAW wave), the game stops and the host picks an **upgrade** from two cards: left/right and fire, d-pad and A, or a tap on a card. Only the host's keys or controller pick (when one person plays, any of them). Everything waits while the cards are up; the lobby demo picks by itself.
- Then comes a **30-second regroup**: REGROUP and the seconds left at the top, and A CRAGMAW LEADS WAVE 15 under it. It can't be skipped. The downed are already up (holding a wave gets everyone up), and a banner names what was unlocked and how to use it.
- **The four unlocks** come first, two at a time, chosen from those not yet taken (so what's passed over comes back next time):

| Unlock | What it does |
|---|---|
| **SHOCK MINES** | Hold WORK on open ground outside the walls to plant a mine (4 scrap; up to 10 at once, 14 px apart, clear of the pads). Armed after half a second; the first creature on the ground to step on it sets it off: everything within 26 px takes 6 x how tough the wave's creatures are (a pack of SKITTERs and SPITTERs goes down, a CRUSHER is badly hurt). It never hurts the crew. |
| **HEAVY CANNON** | Turrets can be upgraded to level 4 (40 scrap): a slower shell that bursts over a whole group (see the turret table). |
| **CORE SHIELD** | Hold WORK at the core when it's whole (or there's no scrap to fix it) to charge a shield of up to 60, 10 a second for each person charging. Everything that would hurt the core hits the shield first. A pale ring round the core and a line under the CORE bar show it. |
| **MEDIC STATION** | A marked spot appears below the core; build it there (20 scrap, 2 s). Standing near it (26 px) heals a hit every second (the core alone: every 2.5 s), and revives take half the time (0.7 s). |

- **After the four big ones**, the last one is offered against a team bonus, then the two bonuses: **TOUGH SUITS** (everyone can take one more hit, up to 3 times: 8 hits) and **QUICK HANDS** (everyone fixes, builds and revives 25% faster, up to 4 times).

### Computer crew
Each computer crew member has a role (`ROLES`, given in order to the computer places):
- **FIXER:** takes any job going: fixes and tops up walls, turrets and the core, rebuilds broken panels, builds and reloads turrets, upgrades, makes walls steel when there's scrap to spare.
- **GUARD:** stands between the core and the most dangerous creature and shoots; does urgent jobs (a broken wall, an empty turret, a badly hurt core), and smaller ones when nothing is near.
- **HUNTER:** ranges further out to stop creatures early, picks up scrap and supply pods.
- All of them: the nearest one comes to revive a downed crewmate; they go back to the core to heal at 2 hits; they keep out of claws' reach unless the job can't wait; they don't all pile onto the same job.
- They aim with a small error (about 6 degrees either way) and shoot from up to 120 pixels away.
- **The ARMORY:** they upgrade the blasters once the waves call for it and there's the scrap (MK 2 from wave 5, MK 3 from wave 10, MK 4 from 15, MK 5 from 20).
- **Unlocks:** they build the medic station as soon as there's the scrap, charge the core shield (most of all in the build time), upgrade turrets to cannons, and plant mines on the sides the creatures are coming from (or will come from next) at 12 marked spots just outside the walls. Hurt ones heal at the medic station once it's built.
- Measured: a full computer crew (the lobby demo) reaches wave 17–32 (median about 22; a game to wave 18 takes about 10 minutes); a computer crew member reaches a downed person and revives them in 2.5–3.3 seconds.

### Scoring (the team's score)
| Event | Points |
|---|---|
| SKITTER / SPITTER / CRUSHER / DARTWING / a boss stopped | 20 / 40 / 100 / 60 / 2,000 |
| Each scrap picked up | 10 |
| Every 10 health of repairs | 10 |
| Rebuild / reload / steel / build / upgrade | 50 / 30 / 80 / 100 / 150 |
| Planting a mine / building the medic station / spikes / a tesla coil / a blaster upgrade | 20 / 150 / 100 / 120 / 150 |
| **SOLID DEFENSE:** a wave held with no wall broken (from wave 10) | 500 |
| **NO ONE DOWN:** a wave held with nobody downed (from wave 10) | 250 |
| Reviving a crewmate | 200 |
| Holding a wave | 300 x the wave number |

### Presentation
- 320 x 240 landscape screen: the moon field with craters (painted once into its own picture), the outpost, the score strip on top (TEAM score, the CORE bar, HIGH SCORE, the wave and the scrap bank; once unlocked, the shield's charge and the mines out of 10, between HIGH SCORE and the wave).
- **Things that need doing blink:** a turret's or coil's yellow ammo bar blinks under a quarter full; an empty one turns red and blinks, with NO AMMO and one soft beep when it runs dry. A broken wall panel blinks red so the gap stands out.
- Wall panels crack as they're damaged and flash when hit; steel panels are pale blue; broken ones leave rubble. Spiked panels have white spikes on their outer side. Turrets turn to aim and flash when they fire. A tesla coil is a column with blue rings and a glowing ball on top; its zap is a jagged white line from creature to creature. Creatures flash white when hit; CRUSHERs and bosses show a health bar. DARTWINGs cast a shadow.
- Explosions with a ring, sparks while working, green bits when healing, scrap glinting on the ground, falling supply pods with a shadow, a little screen shake when walls break or the core goes, floating pop-ups (BUILD +100, REVIVED +200, NO AMMO, TURRET LOST, DOWN!), a banner for each wave (WAVE 6 FROM THE WEST + EAST, WAVE 6 HELD with SOLID DEFENSE +500  NO ONE DOWN +250 under it when earned, CRAGMAW!).
- The title shows the creatures, with the three bosses taking turns on its last line.
- The **outpost report** gives a star (and a yellow number) to the team's top shooter, fixer and reviver, ties sharing it (MVP: TOP SHOOTER, FIXER AND REVIVER).
- The upgrade cards (PICK AN UPGRADE: each card with its name, a picture, what it does and its cost, the host's card lit in yellow), the REGROUP countdown, and a banner for each unlock (NEW: SHOCK MINES, HOLD WORK OUTSIDE THE WALLS). Mines are dark discs whose light blinks once armed; cannons are purple with a thick barrel and fire round shells that burst in an orange ring; the shield is a pale blue ring round the core that flashes white when hit; the medic station is a white box with a green cross and a soft green ring.

### Sound (all generated by Web Audio; there are no audio files)
Blaster and turret shots, hits, a creature stopped, a big one stopped, wall chewing, a wall breaking, work ticks, build, upgrade, reload, a fix finished, scrap pick-up, "need more scrap", hurt, down, revive, heal, the core alarm, the wave horn, the wave-held tune, a pod's whistle and landing, power-up, acid spit and splat, a DARTWING burst, a boss's roar, a cannon shell, the shield taking a hit, an unlock fanfare, a turret running dry, a tesla zap, a FREEZE chime, the perfect-wave tune, the core's heartbeat, the core failing (the last stand), the outpost lost, join, leave and menu ticks, and an original start jingle. Sounds that can happen many times a frame (shots, chewing, scrap) are limited to one every short while. Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | `W`, `H` (320 x 240), `S` (render scale), fonts, `rnd`, `clamp` |
| **pixel sprites** | `PAL`, `mk()`, the crew suit (`SUIT` down/up/side, `LEGS`, recoloured per place from `CREW`), the creatures (`BUGS`, two frames each; the bosses are recoloured creatures drawn twice the size: the CRAGMAW from the CRUSHER, the SKYREAVER from the DARTWING, the SPLITBACK from the SKITTER), `SPR.star` (the report's MVP star), the pod icons (`ICONS`), `SPR`, `spr()`, `txt()`, `txtS()`, `circ()` |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings, Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.rumble()`), the controls card and its **?** button, the high-score table (`VC.scores`), screen fitting, full screen, the vault link, preview mode and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound; `sfx()` plays game sounds only in a real game; `once()` limits a sound to one every short while. |
| **tuning** | Every number worth changing (see below), `NEED` (job times), the points, `KIND` (the creatures; `boss: true` and a `warn` line for the bosses), `BOSSES`, `bossFor()` and `isBoss()` (which boss leads a wave), `POD_ODDS` (how often each pod drops), `UNLOCKS` (each unlock's name, card text and banner line) and `BIG` (the four big ones). |
| **the outpost** | `CX`/`CY` (the core), `IN` (the inside), `POSTS`, `PADS`, `COILS` (the two tesla coil pads, which join `pads` with `coil: true`), `armory` (the bench above the core), `HOME`, `NORM` (outward from each side), `core` (with its `shield`), `medic` (the MEDIC STATION's spot), `MINE_SPOTS` (where the computer crew plants mines), `buildBase()` (walls and pads), `rectD()`, `blocker()` (what stops a creature) |
| **game state** | `mode`, `phase`, the lists (`bugs`, `shots`, `acid`, `scraps`, `pods`, `parts`, `pops`), `wave`, `scrap`, the crew screen's `players`, `roster` (everyone with their stats), `waveBroke`/`waveDown` (for the perfect-wave bonuses), `freezeT`, `gunLv` (the team's blaster level), `beatAt` (the core's last heartbeat), `lastT` (the last-stand slow motion), `units` (the crew on the field), `beginMatch()`, `newGame()`, `makeUnit()`, `quit()`, `add()`, pop-ups, `bits()`, `boom()` |
| **input** | Input sources `kA` (WASD + fire/work keys), `kB` (arrows + fire/work keys, and Enter) and `p0`–`p3` (controllers); touch (the stick `TS`, FIRE and WORK held in `TB`) feeds `kA`. `readKeys()` builds each source's `{mx, my, ax, ay, fire, work}`; `srcIn()` and `soloIn()` hand them to a crew member; `menuActs()` turns presses into join/start/back; `menuMoves` are new direction presses for the crew screen. |
| **controllers** | `pollPads()` calls `VC.poll()` and maps each controller into `PADIN[index]`: the left stick or d-pad moves, the right stick aims (`ax, ay`), `fire` and `work` held, B is back on menus and works during play, Start pauses. `buttons` in the `vaultCore({...})` call. |
| **the crew** | `crewStep()` (one crew member's frame: timers, healing, work, moving, aiming, firing, pods), `shoot()` (with aim help), `hurt()` (a BUBBLE soaks the hit first), `getUp()`, `takePod()` (all six pods) |
| **work** | `jobOf()` (what WORK does at something now), `reachOf()`, `jobAt()` (the job within reach), `label()`, `doWork()` (one frame of work; the `lock` after a finished job), `finish()`, `decayWork()`; `ammoMax()`, `coilsOpen()`; for the unlocks, `maxLv()`, `hpMax()`, `workK()`, `reviveNeed()` and `mineOk()` (where a mine may go) |
| **waves** | `level()` (how hard a wave is), `hpScale()`, `spScale()`, `pickSides()`, `pickKind()`, `edgeSpot()`, `crewK()`, `startWave()`, `waveClear()` (the boss scrap, the perfect-wave bonuses from wave 10, and before a regroup, the offer), `regroupNext()`, `breakLen()`, `offer()` (the two cards), `unlock()`, `waveStep()` (spawning packs and the CRAGMAW, pods), `dropPod()` |
| **creatures** | `spawnBug()`, `nearestCrew()`, `nearestTurret()`, `nearestWall()`, `gapNear()`, `meetWall()` (chew, or go round to a hole), `damageWall()`, `hitCore()` (through the shield), `wreck()`, `skyStep()` (the SKYREAVER), `spitAt()` (with a power for the SKYREAVER's big blobs), `bugStep()` (one creature's frame), `glideStep()`, `blast()`, `spitAt()`, `acidStep()`, `hitBug()`, `killBug()` |
| **turrets, shots, scrap and the rest** | `turretStep()` (and cannon shells), `dry()` (NO AMMO), `coilStep()` (a tesla zap and its jumps), `burst()` (a shell or a mine going off), `shotStep()`, `mineStep()`, `scrapStep()` (and scrap flying in when a wave is held), `podStep()`, `spread()` (creatures pushing apart), `claws()`, `lose()`, `world()` (FREEZE, the heartbeat, starting the last stand) |
| **the computer crew** | `threatDist()`, `nearestHelper()`, `jobList()` (every job worth doing, its value and where to stand), `pickTarget()`, `plan()` (revive, heal, job, pick-ups or fight, by role), `cpuThink()` (the plan as this frame's input), `inputFor()` |
| **screens** | `joinUpdate()`, `choiceUpdate()` (the host picking an unlock; the game waits), `update()` (the last stand runs the world at 30% speed, then `lose()`) |
| **drawing** | `paintGround()`, `drawBase()` (walls, posts, turrets, the core, the ARMORY bench), `drawCrew()`, `drawBug()`, `drawSides()` (the arrows), the core-under-attack arrows in `drawBase()`, `padBars()` (ammo, blinking when low, and health), `drawCoil()`, `drawPrompts()` (WORK labels and progress bars), `drawIcon()` and `drawChoice()` (the upgrade cards; `CARD_X`, `CARD_Y`, `CARD_W`, `CARD_H` also tell a tap which card it hit), `hud()` (with the shield and mine counts), `drawTitle()`, `drawJoin()`, `mvpBest()` and `drawResults()` (the MVP stars), `draw()`, `scene()` (the heartbeat's red edges, the last stand) |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` starts a game with a full computer crew under `#preview` (the lobby's live monitor), where the computer brain drives P1 too (`auto` in `makeUnit()`), and starts a new one 2.5 seconds after the outpost falls. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, reads the keys and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen landscape display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (320 x 240), taken 82 seconds into the demo (`previewAt` in `vault-games.js`) by `node tools/browser-check.mjs previews --only last-outpost`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from P1's crew member by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `join` → `play` → `over` → `results` → `title` (or back to `join` with everyone in). `paused` is a separate flag that only applies during `play`.

### Wave phases (`phase`, in `waveStep()`)
```
break (build time: 7 s before wave 1, 8 s after, 12 s from wave 10; 30 s before waves 10, 15, 20...) --> fight (packs come out of the chosen edges; a boss 3 s in on every fifth wave: CRAGMAW, SKYREAVER, SPLITBACK in turn)
   ^                                                     |
   +------- wave held: +300 x wave, +4 + wave scrap, ----+-- nothing left to come and nothing on the field
            the downed get up, next wave's sides picked;
            before waves 10, 15, 20...: `choice` (two cards) until the host picks, then the 30 s regroup
the core reaches 0 at any time --> 1.6 s of slow motion --> over (OUTPOST LOST, score to the table) --> results after 4 s
```

### Creature states (`b.state`, in `bugStep()`)
- `walk`: heading for the core (or `b.via`, the two points through a hole, or a crew member for a SKITTER).
- `chew`: stopped at `b.wall`, taking its health down.
- `bite`: at the core, taking its health down.
- `spit`: a SPITTER in range, spitting every 2.2 s.
- DARTWINGs have no states: `glideStep()` flies them straight in and `blast()` ends them.

### Crew states (`u.state`)
- `ok`: moving; `u.x, u.y` in pixels, `u.vx, u.vy` its speed, `u.aim` the aim angle. Timers: `hurtT` (safe after a hit), `fireCd`, `healT`, `rapidT`, `spreadT`. `u.near` is the job within reach, `u.working` whether they worked this frame, `u.lock` a finished job's lock.
- `down`: on the floor; `downT` counts to 12 s; `pr` is the revive progress.

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| Crew | `RUN`, `HP_MAX`, `HURT_T`, `DOWN_T`, `REVIVE_HP`, `HEAL_R`, `HEAL_T` | 62 px/s; 5 hits; 0.9 s safe; up by themselves after 12 s; revived with 3; heals within 28 px of the core, a hit every 2.5 s |
| Shooting | `SHOT_CD`, `RAPID_CD`, `SHOT_V`, `SHOT_L`, `ASSIST`, `ASSIST_R` | every 0.2 s (0.09 with RAPID); 240 px/s for 0.6 s; aim help within 0.55 rad and 140 px |
| The ARMORY | `GUN_DMG`, `GUN_L`, `GUN_COST`, `GUN_COL`, `NEED.gun` | damage 1, 1.15, 1.3, 1.45, 1.6; shots fly 0.6, 0.6, 0.65, 0.65, 0.7 s; 50, 90, 140, 200 scrap; 2 s a level |
| Walls and the core | `WALL_HP`, `CORE_MAX`, `FIX_WALL`, `FIX_CORE`, `CORE_PER_SCRAP`, `SPIKE_COST`, `SPIKE_DMG`, `CORE_LOW` | 30, steel 60, spiked 75; 100; fixing 16 and 8 a second; 4 core health a scrap; spikes 12 scrap, 0.6 x toughness a second; the heartbeat under 25% |
| Tesla coils | `COILS`, `COIL_COST`, `COIL_R`, `COIL_JUMP`, `COIL_CD`, `COIL_DMG`, `COIL_AMMO` | 2 pads (top, bottom) from the regroup before wave 10; 30 scrap; 70 px; jumps 32 px, 3 creatures; every 1 s; 1.5 each; 30 zaps |
| Alerts | `LOW_AMMO` | ammo bars blink under 25% |
| Bonuses and the last stand | `PERFECT_FROM`, `PERFECT_PTS`, `SAFE_PTS`, `SLOW_T`, `SLOW_K` | from wave 10: +500 no wall broken, +250 nobody downed; 1.6 s at 30% speed |
| Turrets | `T_HP`, `T_COST`, `T_RANGE`, `T_CD`, `T_DMG`, `T_AMMO`, `RELOAD_COST` | see the turret table above |
| Job times | `NEED` | revive 1.4, rebuild 1, steel 1.5, spikes 1.5, build 1.6, coil 2, reload 0.8, upgrade 2, blaster upgrade 2 s |
| Scrap | `START_SCRAP`, `REBUILD_COST`, `STEEL_COST`, `POD_SCRAP`, `SCRAP_LIFE`, `SCRAP_PULL`, `WAVE_SCRAP`, `BOSS_SCRAP` | 20 to start; 3; 8; 15; scrap fades after 20 s and pulls in from 26 px; a held wave gives 6 + its number, a boss wave 25 more |
| Build time | `FIRST_BREAK`, `BREAK_T`, `BREAK_LATE`, `LATE_WAVE`, `GRACE_T` | 7 s, then 8 s; 12 s after wave 10 and every wave after it; 30 s before waves 10, 15, 20… |
| How hard late waves get | `level()`: `LATE_GROW`, `STEP_UP`, `BLOCK_UP`, `BLOCK_GROW` | half a step a wave through wave 14; one step up at 15; then 3 steps every five waves (0.4 a wave and the rest as a jump after each regroup) |
| Unlocks | `MINE_COST`, `MINE_MAX`, `MINE_R`, `MINE_DMG`; `CANNON_R`, `CANNON_DMG`, `T_*[4]`; `SHIELD_MAX`, `SHIELD_RATE`; `MEDIC_COST`, `MEDIC_R`, `MEDIC_T`; `TOUGH_MAX`, `QUICK_MAX` | 4 scrap, 10 at once, 26 px, 6 x toughness; 20 px, 1.7 x toughness; 60, 10 a second; 20 scrap, 26 px, a hit a second; +3 hits, +100% work at most |
| Pods | `POD_FIRST`, `POD_EVERY`, `POD_EVERY_LATE`, `POD_UNTIL`, `POD_LIFE`, `POWER_T`, `POD_CREW`, `POD_ODDS`, `FREEZE_T`, `BUBBLE_HITS` | 1/12 more often for each crew member past the first; odds 20/20/25/10/12/13 in 100; FREEZE 6 s; BUBBLE 3 hits; the first 4–7 s into a wave; then every 21–31 s, or 5–7 s from wave 10; none once under 30% of the wave is left; 15 s on the ground; powers last 12 s (neither counts down in the build time) |
| Creatures | `KIND` | see the creature table above |
| Wave size and pace | `startWave()`, `waveStep()`, `crewK()` | 6 + 4 per level (x 0.45/0.65/0.85/1 for 1–4 crew); packs of 2 + level/2 every 3.2 s down to 1 s; up to 10 + 3 per level on the field |
| Toughness | `hpScale()`, `spScale()` | health +15% a level (up to x6), speed +3.5% a level (up to +60%); bosses get half the health growth |
| Bosses | `KIND.boss`, `KIND.sky`, `KIND.split`, `SKY_R`, `SKY_SPIT`, `SKY_ACID`, `SKY_BRING`, `SPLIT_N` | CRAGMAW 60 health; SKYREAVER 45, circling 78 px out, a 1.5x blob every 2.1 s, 2 DARTWINGs every 10 s; SPLITBACK 80, 11 px/s, splits into 10 SKITTERs |
| Computer crew | `plan()` (`want`), `jobList()` values (the ARMORY 45 when the wave calls for it, coils 34, spikes 12 from wave 6, the cannon upgrade 20), `cpuThink()` | GUARD does jobs worth 52 (15 when no creature is within 110 px of the core), HUNTER 66 (30); aim error ±0.1 rad; shoots within 120 px |

### Adding things
- **New creature:** add its sprite to `BUGS`, its numbers to `KIND`, a weight in `pickKind()` (from which wave), its behaviour in `bugStep()` if it does something new, a line on the title (`drawTitle()`), and how the computer crew should rank it in `pickTarget()`.
- **New job:** add it to `jobOf()` (and `NEED` if it takes time and costs scrap), its effect to `finish()` or `doWork()`, a word to `label()`, points to `JOB_PTS`, and a value in `jobList()` so the computer crew does it.
- **New unlock:** add it to `UNLOCKS` (name, up to 7 card lines of 16 letters or fewer, the banner tip) and to `BIG` or the bonus list in `offer()`, its effect where it applies (a new job: see above; set up anything it needs in `unlock()`), a picture in `drawIcon()`, and teach the computer crew in `jobList()`.
- **New pod:** add an icon to `ICONS`, its effect to `takePod()`, and its odds to `POD_ODDS`.
- **New boss:** give it `boss: true`, a `warn` line and its numbers in `KIND`, a sprite in `SPR.bug`, add it to `BOSSES`, and give it its own step (as `skyStep()`) or behaviour in `bugStep()`/`killBug()` if it does something new.
- **New colors:** add a letter to `PAL`; crew colours are in `CREW`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it with `sfx('name')`.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **All 164 checks pass** (last run 2026-12-17):

| Check | Result |
|---|---|
| Soak: a full computer crew (the computer brain drives P1 too and picks the unlocks) plays for 30 simulated minutes: no errors, 2–3 games, waves reached 14–24; every unlock taken gets used (5–6 taken a run); they build TESLA COILS in every game past wave 12 and spiked walls in most games; every wave ends (the longest 33–53 s); the crew fixes (723–889 repairs in the finished games), builds (149–204), gets downed (24–37 times) and revived (17–36); up to 39–52 creatures at once; the scrap bank never piles up (at most 180–335) | PASS |
| Modes: title → crew screen → play (you + 3 computer crew, 20 scrap, build time) → OUTPOST LOST → report → title, twice; wave 1 comes after 7 s from the west or east; P pauses (creatures stand still) and plays on; Esc while paused quits with no score in the table | PASS |
| Controls: D runs right at about 62 px/s and aims that way; the aim follows the way you run; holding Space fires 10 shots in 2 s; aim help turns a shot onto a creature 0.45 rad off the aim but not one 1.2 rad off; shots stop a SKITTER, which counts, scores 20 and drops scrap; walking over scrap adds it to the bank (+10) | PASS |
| Work: a damaged wall is fixed at 16 a second and stops at full; holding on after a fix spends no scrap; you stand still while working; a broken wall is rebuilt in 1 s for 3; a full one turns steel (60) for 8; too little scrap builds nothing and spends nothing; a turret is built in 1.6 s for 15 and counts for the builder; an empty turret is reloaded in 0.8 s for 4; upgrades to level 2 (20) and 3 (30), and nothing more after that; a job left half done drains away; the core is fixed for 1 scrap per 4 health, and not with no scrap | PASS |
| Teamwork: two people join on one keyboard; two working together build a turret in half the time; a downed crewmate is revived in 1.4 s with 3 hits (+200); alone, they get up after 12 s; a downed crew member can't move or shoot; the arrows move player 2 only | PASS |
| Health: claws take a hit, then 0.9 s safe; the core heals a hit every 2.5 s, nowhere else; RAPID nearly doubles the fire rate; SPREAD fires 3 shots; SCRAP adds 15; powers hold through the build time and wear off after 12 s of a wave | PASS |
| Pods: the first of a wave lands 4–7 s in; from wave 10 they come more often (a minute of wave 4: 2–3, of wave 12: 9–11); none once 30% or less of the wave is left; a pod on the ground waits through the build time | PASS |
| Creatures: a SKITTER stops at the wall and chews it, breaks it, walks through and bites the core; the next one goes round to that hole instead of chewing; a SPITTER spits from 76 px away and its acid hits the wall in between; a SPITTER walks onto the screen before it spits; a DARTWING flies over the walls and bursts on the core; a turret shoots what's in range, stops when empty, and acid can wreck it; a SKITTER chases a crew member close by; 26 panels and 4 posts close the outpost (0 ways in out of 120 tried) | PASS |
| Waves: a held wave gives 300 x its number and 6 + its number in scrap (and no perfect-wave bonus before wave 10), and the downed get up; the next comes after 8 s, or 12 s after wave 10; waves get bigger and tougher (wave 2: 6 creatures of 3 health, wave 9: 19 of 7, wave 19: 37 of 11, for one person); later waves come from 1, 2, 3 sides, and all 4 from wave 15; how hard waves 9–15, 19, 20 and 25 are (9, 10, 10.5, 11, 11.5, 12, 13, 14.6, 16, 19); wave 5 brings a CRAGMAW, which brings SKITTERs, and holding it tops the core up by 25; the core at 0 ends the game and the team score goes in the table | PASS |
| Regroups: after wave 9 the host gets two different unlock cards; the game waits while they pick; D and A move between the cards and Space picks; then 30 s before wave 10, and pressing Space, Enter or E doesn't skip it; waves 10–14 keep 12 s with no pick; before wave 15 the cards come again without what's taken; later offers (the last big one or TOUGH SUITS, then TOUGH SUITS or QUICK HANDS, then only QUICK HANDS once TOUGH SUITS is full); with two controllers only the host's d-pad and A pick; the lobby demo picks by itself | PASS |
| Unlocks: SHOCK MINES (none before; WORK outside plants one for 4 scrap, holding on plants no more; none from running with WORK held and stopping, none inside the walls; a creature stepping on one sets it off, the blast takes out what's close and hurts a CRUSHER, not one 44 px away, never the crew); HEAVY CANNON (a level 3 turret goes to 4 for 40, and couldn't before; one shell hits a group of three); CORE SHIELD (20 in 2 s at the whole core; a damaged core is fixed first; bites hit the shield, not the core); MEDIC STATION (built in 2 s for 20; heals a hit a second; revives take 0.7 s); TOUGH SUITS (a sixth hit); QUICK HANDS (a turret in 1.28 s); two people charge the shield twice as fast; in a regroup the computer crew builds the medic station, charges the shield and plants mines only on the sides coming next | PASS |
| Later additions: spikes on a full steel wall (75 health, 12 scrap, the top upgrade); a SKITTER chewing spikes dies within 8 s, one chewing steel doesn't; the 2 TESLA COIL pads are closed at wave 3 and open in the regroup before wave 10; a coil for 30 scrap; one zap hits 3 creatures close together and not a fourth further off; a coil runs dry (NO AMMO), reloads and has no upgrade; FREEZE halves every creature's speed for 6 s; BUBBLE soaks 3 hits; a PIERCE shot hits 3 creatures in a line (a plain shot 1); all six pods drop (600 drops); a crew of four gets pods about 1.25 times as often; the top bar shows the shield (45) and mines (2/10) once unlocked; SOLID DEFENSE +500 and NO ONE DOWN +250 (only the second with a wall broken); the heartbeat under 25%, faster lower down (7 beats in 6 s at 20, 11 at 4, none at 50); the last stand (1.6 s at 30% speed, nobody moves, then OUTPOST LOST); the report's MVP stars (ties shared, nobody starred for 0); the bosses take turns (CRAGMAW, SKYREAVER, SPLITBACK, CRAGMAW at waves 5–20), grow the same way, and the regroup names the next; the SKYREAVER circles 78 px out, spits acid, brings DARTWINGs and flies over mines; a SPLITBACK splits into 10 SKITTERs; the perfect-wave bonuses start at wave 10 (nothing at wave 2); a boss wave held gives 25 extra scrap; scrap still lying out when a wave is held flies in to the bank; the ARMORY takes everyone's blaster from MK 1 to MK 5 (50, 90, 140, 200 scrap; damage 1 to 1.6), then has nothing more to do; the computer crew upgrades the blasters | PASS |
| Computer crew: they build a turret in the first build time (3 of 3 games), fix a damaged wall and rebuild a broken one, reload an empty turret, fix the core, come and revive you (in 2.5–3.3 s) and stop a CRUSHER | PASS |
| Controller: A joins, Start begins; the d-pad and stick run, small drift (0.3) doesn't; the right stick aims; holding A fires; holding X builds; B works during play; Start pauses and A plays on; Select mutes; unplugging mid-run stops the player; the keyboard still works | PASS |
| Multiplayer: two controllers join and two computer crew fill the rest; each controller moves only its own crew member; any controller pauses; after the report A goes back to the crew screen with the same people; the host sets the computer crew (2 people + 1); B leaves the crew screen; four controllers make a crew of four people | PASS |
| Vault core: the shared sound setting; two controllers read separately; preview mode plays by itself for 5 minutes, scores, ignores controllers and saves nothing; the controls card; the score display (a 7-digit score and high score stay clear of other text); high scores (an empty table, the initials box by keys and controller, the top 5, the game's own game overs handed to the table); repeatable runs; the vault link | PASS |

The controller checks use fake controllers in the standard browser layout, not real hardware. The final version passed 6 full runs in a row with different random seeds (replay any run with `SEED=<n> node tests/sim.js`). Purpose-broken copies were each caught: walls that don't stop creatures (4 checks failed), two workers no faster than one (the teamwork check), reviving that doesn't work (4 checks), a computer crew that never does jobs (5 checks), a SPITTER allowed to spit from off the screen (its check), the first version's timing (powers wearing off in the build time, the old 8-second build time after wave 10, and pods with no early or late rule: 3 checks), mines that do no damage, a shield that blocks nothing, any player able to pick an unlock, and a game that keeps running while the cards are up (each failed its check); for the later additions, spikes that do no damage, a zap that doesn't jump, no perfect-wave bonus, and no slow motion; and for the armory round, blasters that don't get stronger, perfect bonuses from wave 1, no boss scrap, and scrap that doesn't fly in (each failed its check).

A fix to the soak itself (2026-12-17): while the initials box is open the game clock stands still, so the soak counted each game over twice, the second time with nothing recorded. The soak numbers in this README before that date (such as "8–12 games") were doubled; each game is now counted once.

The soak found two real problems, both fixed: a SPITTER could stop just past the screen's edge in reach of the outer east turret and spit from there, where nobody could see or shoot it, so the wave never ended (now it only stops to spit on the screen); and the fixer left walls a little damaged when they were far away (it now takes any job going).

Checked in headless Chrome by `tools/browser-check.mjs` (2026-12-17): the preview picture (wave 4, six turrets up, creatures coming from the south and a crew member out east); the lobby test with fourteen boxes; the device pass on a phone in portrait and landscape, a tablet and a desktop: the screen fits, the stick, WORK and FIRE show only on touch screens and don't cover the screen, a tap starts the game, no console errors. Screenshots looked at: the preview, the phone upright and on its side, the desktop, the app icon, and (taken separately in headless Chrome) the title, the crew screen with two keyboard players, a game in progress at wave 7, the initials box over OUTPOST LOST, and the outpost report. Those screenshots led to three fixes: a title line that ran past its box, the report's BUILDS and REVIVES columns running together, and the player marker (it wasn't clear which crew member was you). For the later additions (2026-12-17, taken the same way): a busy wave 12 (low and empty turrets and a coil blinking, broken panels outlined in red, spiked walls, the arrows at the core, the shield and mine counts, a BUBBLE, FREEZE's blue tint), the three bosses together, the last stand, the report with MVP stars, and the title. They led to three fixes: the longer boss names ran into the title's description column, its boss line then crowded the points, and the shield count sat too close to HIGH SCORE. For the regroups and unlocks (taken the same way): the upgrade cards, the REGROUP countdown, and a wave 15 with every unlock in play; the cards first showed the WAVE 9 HELD banner and then the countdown faintly behind them, so both now wait until the pick is made.

Also measured during development (by hand-written scripts, not in the harness), with the computer brain playing every place:
- The first version was far too easy: a full crew held 30 waves without a wall ever breaking. Waves were made much bigger and tougher, turrets slower with less ammo (so reloading matters), and the computer crew's aim less perfect.
- Creatures then came one or two at a time and were picked off before reaching the walls, so nothing needed fixing until a sudden collapse; they now come in packs. The second CRAGMAW (wave 10) and the core bites were a cliff and were softened.
- A crew of 1 or 2 met the first CRAGMAW at full strength and lost at wave 5–7; waves and the CRAGMAW are now scaled to the crew size. Now: alone with no computer crew, waves 7–10; two people, waves 9–10; a full crew, waves 10–14. Walls start taking damage around wave 4, break from about wave 8, and the core comes under attack from about wave 10.
- After the first play session (2026-12-17): waves past 10 felt too intense to catch up between them, and pods landing late in a wave were wasted. The build time after wave 10 went from 8 to 12 s, pods come about twice a wave from wave 10 (from about once), the first pod of each wave lands 4–7 s in and none come in the last 30% of a wave, and powers and pods stop counting down in the build time. The first try at "not near the end" counted only creatures still to come; measured over 7 computer-crew games, late waves still got one pod each, because in big waves the creatures are all out within about 9 seconds, so it now counts creatures still on the field too. A full computer crew went from wave 10–14 (median 12) to 10–15 (median 13–14).
- After the second session (2026-12-17): with one person and three computer crew, waves 13–14 were close to impossible. Waves 11–14 now grow by half a step each, wave 15 steps up, and from there each regroup is followed by a jump; four sides only from wave 15; the 30-second regroups and the unlocks were added. Measured with a full computer crew (6–12 games each step): the first version (late waves 0.6 steps a wave, a cannon shell of 2.5 every second) reached waves 14–46, one crew still going after 25 minutes, mostly because crews with six cannons ran away with it; steeper late waves (0.8 a wave) and a much weaker cannon brought it to 12–18 (median 17), with a wall right after wave 15; 0.6 a wave again with the cannon in between gave 16–28 (median 19), but crews that took the cannon reached 23–28 against 16–19 for the rest; the final tuning (cannon 1.7 every 1.3 s with 30 shells, mines 4 scrap and 6 damage, shield 60) reaches 13–22 (median 18). Crews that took the cannon still do a little better (15–22) than those that didn't (13–19). A person alone with no computer crew reaches waves 7–10 (median 7) and two people 8–13 (median 9), as before, so small crews rarely see the first unlock.
- After the third round of ideas (2026-12-17: spikes, tesla coils, three new pods, more pods for bigger crews, two new bosses): measured over 12 games with a full computer crew, the extra help took the crew from wave 18 to 22 (16–27), so the tesla coil was toned down (a zap every 1 s for 1.5, from every 0.8 s for 2), bringing it back to 13–28 (median 18). Each boss was measured on its own (8–10 games leading every fifth wave): at first the SKYREAVER cost the core 55–99 on waves 20–25, against 5–62 for the CRAGMAW, mostly through the DARTWINGs it brought, and the SPLITBACK barely scratched it; now the SKYREAVER spits less often and weaker and brings DARTWINGs every 10 s (was 7), and the SPLITBACK has 80 health (was 70), moves and chews faster and splits into 10 (was 8). On wave 20 they now cost the core 44 (CRAGMAW), 56 (SKYREAVER) and 68 (SPLITBACK) on average, small samples. The computer crew once took the HEAVY CANNON and never built one before losing, because coils now compete for scrap; the cannon upgrade now matters more to them.
- After the third play session (2026-12-17): the perfect-wave bonuses came too easily in the first waves, scrap ran short, and around waves 18–22 everything fell apart at once. The cause of the collapse: creatures keep getting tougher (+15% health a level) while the blaster never changed. So: the bonuses start at wave 10; a boss wave gives 25 extra scrap; scrap lasts 20 s on the ground (was 14), pulls in from 26 px (was 20), flies in by itself when a wave is held, and a held wave gives 2 more; and the new ARMORY upgrades everyone's blaster. The first armory (up to 3 damage and faster fire) let a full computer crew reach wave 42 on average, so it was cut back to 1.6 damage at MK 5. Measured over 12 games each with a full computer crew: before, waves 14–28 (median 17–20 in two batches), with the core going from no damage to heavy damage in a wave or two; now 19–34 (median 25), with the core starting to take damage around wave 19 and the losses spread out over the next 15 waves.

**Not yet tested:**
- A play session by people: whether the pace, the waves, aim help, the work labels and the scrap prices feel right and fun, whether the jobs are clear without reading the README, and how the sounds feel.
- A real couch game with 2–4 people: two players sharing one keyboard, real controllers (only fake ones in the harness), the right stick and rumble.
- Touch on a real phone or tablet: the stick, holding FIRE and WORK at once.
- The armory round in real play: whether people now have enough scrap, whether the blaster upgrades feel worth their price, and whether waves 18–25 now get hard gradually rather than all at once (measured only with the computer crew).
- The later additions in real play: whether the blinking turrets and walls, the arrows at the core, the heartbeat and the slow motion help or distract; whether the three bosses feel equally hard to people (only measured with the computer crew); how the tesla coils, spikes and the new pods feel; the new sounds.
- Actually installing it as an app from an https host.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in this game in a real browser (only the shared checks in Node, and one headless screenshot of the box).

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- Special waves now and then: a SWARM (only SKITTERs), a SIEGE (only CRUSHERs) or an AIR RAID (only DARTWINGs), announced by the banner.
- A blackout: the power fails mid-wave and turrets go dark until someone holds WORK at the core.
- A supply crate that lands far outside the walls and has to be carried back slowly while the team covers the carrier.
- Carry a downed crewmate to the medic station instead of reviving them under fire.
- More pods: OVERCHARGE (every turret fires twice as fast for 10 s) and MAGNET (pulls all scrap on the screen to you).
- More defenses: a flak turret that only shoots flyers, a decoy beacon that pulls creatures away for a few seconds, and a core pulse (20 scrap, a long cooldown) that blasts every creature next to the core.
- More unlocks: a slowing beam, a repair drone that patches walls by itself, a second medic station.
- Let smaller crews reach the first regroup more often (today a person alone usually falls at waves 7–10), for example a regroup at wave 5 when one or two people play with no computer crew.
- Let every player vote on the unlock instead of only the host.
- More creatures: a burrower that comes up inside the walls, a healer that mends other creatures.
- Choose a starting wave (1, 5 or 10) for teams who already know the game.
- Show each crew member's role (FIXER, GUARD, HUNTER) on the crew screen, and let the host swap them.

**Scoring and progress**
- A one-line wave report in the build time (WALLS 3 BROKEN · TURRETS 2 EMPTY · CORE 80%), a to-do list for the break.
- Show the wave reached next to each score in the high-score table (4330 · WAVE 18).
- Show the crew size next to each score in the high-score table, so a solo run and a crew of four can be told apart.

**Presentation**
- Background music during waves (today: the start jingle and the wave tunes only).
- A minimap arrow when a pod lands far away.
- A ring round a downed crewmate that shrinks over their 12 seconds, so you can see how urgent a revive is.
- A golden SKITTER now and then, worth 500 and 10 scrap if caught before it runs off the far edge.
- Streak pop-ups (STREAK x5 +50) for stopping creatures quickly without getting hit.
- Scrap left on the ground at a wave's end drifts into the bank instead of fading.
- An AMMO CRATE pod that tops up every turret halfway.
- A HELP HERE ping: double-tap WORK on open ground to drop a marker the team and the computer crew come to.
- Arrows at the screen's edge pointing to the last 3 creatures of a wave, so a dragging wave ends sooner.
- Short callouts over the computer crew (RELOADING, FIXING, ON MY WAY, NEED SCRAP), so people can see what they're doing and fill the gaps.
- Icons in the build time showing which creatures the next wave brings.

**Controls and platforms**
- An option to turn aim help off, for players who want to aim exactly with the keyboard.
