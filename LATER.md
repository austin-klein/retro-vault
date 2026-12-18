# Later: deferred work for the Retro Vault

Things we decided to leave for later, so nothing gets lost. Roughly in the order we said we'd take them. When one is done, move it to the README, CONTRIBUTING.md or the game's README, log its checks in TESTING.md, and delete it here.

Ground rule for everything below: every game stays **one light HTML file that plays anywhere**. Each file has no downloads and no build step, and runs from a double-click, any web host or an install. New shared features go into the vault core (`tools/vault-core.js`), which is copied into each game.

---

## Next up

### 1. Reduce flashing
A setting in the shared settings record (`retro-vault-settings`, for example `calm: true`), with a toggle in the lobby and on each game's controls card (it already shows on pause). It would turn on by itself when the system asks for reduced motion, which the lobby already uses to turn off live demos. The core would offer the games a shared switch (for example `VC.calm`), and each game would:
- turn off screen shake (10 games use it, Fizztag the most)
- soften full-screen flashes to a gentle tint or nothing (7 games, mostly Glowbug, Bumper Brawl and Last Outpost)
- show blinking text, such as every game's PRESS START, as steady text

The careful part: some blinking tells the player something (a player blinking while briefly safe after a hit, Last Outpost's low-ammo turrets and broken walls, Fizztag's red warning before a pop). Those need a steady replacement, such as an outline or a colour change, not just stopping. Each game's suite would gain a check that calm mode turns these off. A core change, so every game's `sw.js` VERSION is bumped.

### 2. Standard difficulty settings
Easy / normal / hard in the shared settings record, with one meaning across games:
- how fast things move
- spare lives
- how smart the computer players are

Where things stand: the six party games (Bumper Brawl, Cornered, Wakeline, Fusefield, Skidway, Fizztag) already let you set the computer players to EASY, NORMAL or HARD for each match. The other eight have no setting and only get harder as you play. Their speed is spread across many settings, not one dial (only Endzone Rush has a single `PACE`), so each needs its own tuning, and every suite would run at each level. This is about twice the work of reduce flashing.

To decide before starting:
- **High scores:** a separate top-5 table for each difficulty, only Normal scores count, or one table with an E/N/H mark by each score?
- **Party games:** does the vault-wide setting just choose the starting computer level, which can still be changed for each match?
- **Where it's chosen:** the lobby's details strip only, or also on each title screen?

---

## Ideas from the arcade review

- **Play counts and "last played":** count plays per game and show "last played" and "most played" in the details strip; maybe a "recently played" sort.
- **Genre sorting and filters:** once there are more games. The `genre`, `players` and `screen` fields are already in `vault-games.js`.
- **Attract mode on the title screens:** after a minute on its title screen, each game runs its own preview demo with a "DEMO" label. The `demo()` functions already exist.
- **Live hint bars:** Endzone Rush shows what each button does right now in a bar under the field. The controls card now covers the basics everywhere; a hint bar would mostly help games with modes where the buttons change meaning (Shatterwall's lasers, for example).
- **Controls card extras:** a line of game tips under the controls (Endzone Rush keeps its own how-to page on the title for now); a setting to show the card on every game start; the lobby's details strip could reuse each game's `controls` rows instead of its own one-line `controls` text in `vault-games.js`.
- **Controller remapping:** let players change the button map, stored in the shared settings and applied by the core (`buttons` already maps actions to buttons).
- **Volume slider:** the shared settings record already has `volume` (the core and the lobby apply it, music included); it only needs a control.
- **Music in the games:** the lobby music switch (`music` in the shared settings) could also turn off each game's own jingles and tunes.
- **Controller page extras:** per-controller remapping (see above) could be set up from its cards, and each game's own button map (`buttons` in its `vaultCore` call) could be shown instead of the default one.
- **Version label on screen:** each game knows its version (`VC.version`) and the lobby shows it. A small label on the game's title screen would help when checking that a device has the latest copy.
- **Per-game notes in each README** already list each game's own future ideas (more plays and teams for Endzone Rush, more arenas for Bumper Brawl, more maps for Cornered, teams and a wake-hopping jump for Wakeline, orb kicks and a remote fuse for Fusefield, more tracks and a time trial for Skidway, teams and more pick-ups for Fizztag, new things to build and new creatures for Last Outpost, and so on).

---

## Hands-on checklist (what automated checks can't do)

`node tools/browser-check.mjs all` checks the lobby, the live demos, offline play and every game on emulated phones, a tablet and a desktop. It cannot use real hardware. Next time a controller or phone is handy:

**Real controller session** (about 45 minutes; Chrome or Edge, so rumble works). Work down in order: each step relies on the one before. Tick a box when it works; when something feels off, write a word or two after it (which controller, which game, what happened). Two controllers cover most of it; steps 6 and 7 want three or four if you have them.

Done so far (2026-12-18, the maintainer): several games with one controller against the computer. The controller works well and the button mapping feels right. Rumble sometimes stayed on after a buzz; that was fixed the same day (see TESTING.md), so step 3 rechecks it.

*1. The controller test page* (CONTROLLERS in the lobby, about 5 minutes)
- [ ] Each controller gets its own card and buzzes once when it connects.
- [ ] Every button and both sticks light up on the right card, and only on that card.
- [ ] RUMBLE SOFT and RUMBLE STRONG shake the right controller.
- [ ] Let go of the sticks: each says "inside the dead zone". (Try a cheap or off-brand controller here too, if you have one: does its left stick drift past it?)
- [ ] Holding Start + Select goes back to the lobby.

*2. The lobby*
- [ ] The d-pad and stick move between boxes; A starts the selected game.
- [ ] Select mutes, Y turns the music on and off, X opens the controller test page.
- [ ] Going into a game: does it see the controller straight away, or only after one button press?

*3. One single-player game* (Starswarm or Shatterwall)
- [ ] The first-time controls card shows controller buttons, and the first press both closes it and starts.
- [ ] Start pauses and shows the card; Start again carries on.
- [ ] B on the title screen goes back to the vault.
- [ ] Rumble when you're hit, and it stops each time. Play a few minutes, pause, and quit to the lobby mid-buzz: the controller must never stay buzzing (it sometimes did before the 2026-12-18 fix).
- [ ] Shatterwall: does the analog stick give fine control of the skimmer?

*4. Endzone Rush with 2 controllers*
- [ ] Each side controls only its own team; B switches players during play.

*5. Cornered with 2 controllers*
- [ ] Each controller drives only its own gunner; the right stick aims; the triggers fire; rumble on a hit.

*6. The party games with 2, then 3–4 controllers.* In every one: each controller joins its own slot and moves only its own player, Start pauses, and rumble works.
- [ ] Bumper Brawl: each drives only its own car.
- [ ] Wakeline: a d-pad press is exactly one turn (no double turns from a bouncy d-pad or a stick pushed diagonally); holding A boosts; rumble on a crash.
- [ ] Fusefield: a quick d-pad tap is exactly one tile; A drops an orb mid-step on the tile you're mostly on; rumble on a knockout.
- [ ] Skidway: the stick steers gently or hard by how far it's pushed; A is gas, B brakes and then reverses; rumble on a bump and at the finish.
- [ ] Fizztag: a part push on the stick walks slowly; A dashes; rumble on a pass, a catch and a pop.

*7. Last Outpost with 2–4 controllers*
- [ ] Each controller joins its own place and moves only its own crew member; rumble on joining and on a hit.
- [ ] The right stick aims exactly; holding A fires and holding X works while moving.
- [ ] Picking an upgrade card: only the host's d-pad and A choose.

Afterwards: tell Claude what you wrote down. Fixes go into the games, and the session goes into TESTING.md as its first real-controller entry.

**Real phones and tablets**
- [ ] iPhone (Safari) and Android (Chrome): touch buttons in portrait and landscape, a tap starts each game, the SOUND button works, sound starts after the first tap.
- [ ] The lobby on a phone: tapping a box launches it; the live demo plays; the phone doesn't get warm or slow with it running.
- [ ] Add to Home Screen from the real https site (https://austin-klein.github.io/retro-vault/); play offline in airplane mode.
- [ ] The sound setting carries between the lobby and games on the phone.
- [ ] The controls card on a phone: the **?** button fits the top bar and pauses; the card is readable; a tap closes it (and resumes).
- [ ] Shatterwall: dragging on the screen moves the skimmer smoothly; a quick tap launches without jerking the skimmer.
- [ ] Wakeline on a phone: do the four arrow buttons keep up with quick U-turns? Does a swipe on the screen turn reliably, and never scroll or zoom the page?
- [ ] Fusefield on a phone: are the arrow buttons comfortable for tile-to-tile walking while holding a direction, and is DROP easy to hit while walking?
- [ ] Skidway on a phone: can you steer with the arrow buttons while holding GAS with the other thumb, and is ▼ easy to find for reversing out of a barrier?
- [ ] Fizztag on a phone: does the touch stick give good control for dodging round counters, and is DASH easy to hit while steering?
- [ ] Last Outpost on a phone: can you move with the stick while holding FIRE, and switch to holding WORK, with one thumb? Are the WORK labels over walls and pads readable on a small screen?
- [ ] Cornered on a phone: does the stick feel right? Is a small push (turn without walking) easy to hit on purpose? Are FIRE and ROLL easy to reach with the thumb?

**Other**
- [ ] High-score tables (2026-12-16): get a top-5 score in a few games and enter initials with the keyboard, a controller and a phone; check the box looks right in each game's colours, that the table then shows, and that the lobby panel lists the top three. Later idea: show the table on each title screen between demos.
- [ ] The live demo inside the claude.ai viewer (if the viewer blocks it, the box keeps showing its picture).
- [ ] Full screen on the real https site (the claude.ai viewer blocks it).
- [ ] King of the Hill with 2–4 people: is 10 seconds a good target? Is the middle too easy to camp in?
- [ ] Endzone Rush kick returns by hand: is it fun to run one back, and can a person break long returns too often (computer returns average about 25 yards)?
- [ ] Cornered played by people: is NORMAL a fair first game (a player who stands still lasts about 2–4 seconds)? Can you dodge 165 px/s bullets by eye? Does aiming by moving feel good on the keyboard, and is Shift-to-aim easy to find? Two players on one keyboard: comfortable, or too cramped? Do the walls close in too soon (30 s)?
- [ ] Wakeline played by people: is 12 cells a second a good starting speed? Do two quick presses for a U-turn feel natural? Is a NORMAL duel a fair first match, and does the 1-player ladder (a duel, then 2 rivals, then 3) ramp up well? Two players on one keyboard: comfortable? Are rounds a good length (the computer's take about 40 s)?
- [ ] Fusefield played by people: do 3.6 tiles a second and a 2.4-second fuse feel right? Is tile-to-tile walking responsive enough, or is free movement wanted? Are match 1's two rivals a fair start, and does the finale at 70 s end rounds at a good moment (the computer's rounds take about 60–75 s)? Four people on one screen: is it easy to tell who's who?
- [ ] Skidway played by people: do the speed, steering and sliding feel right (top speed 88, slides that die away in about a quarter second)? Are the barrier bounces fair? Does the series ramp up at a good pace (the test bot reaches race 8–9, where only a win goes through)? Does the engine note get tiring over a 50-second race? Four cars on one screen: is it easy to tell which is yours?
- [ ] Fizztag played by people: do the running speed (56), the holder's 20% boost and the dash feel right? Is a hidden fizz timer with a 2.5-second red warning fair, or should the time left show? Is the 1-second shake-up a long enough head start? Are match 1's two rivals a fair start (rounds take about 25–35 s)? Four people on one screen: is it easy to see who has the bottle?
- [ ] Last Outpost played by people: is the first wave gentle enough to learn the jobs, and do waves 4–8 get busy enough that everyone has something to do? Are the WORK labels and NEED prices clear without reading the README? Is aim help on the keyboard helpful or too sticky? Do scrap prices feel right (a full computer crew falls around wave 13–22)? From wave 10, is 12 seconds of build time enough to revive, fix and upgrade, and do about two pods a wave feel right? Are waves 11–14 now fair with one person and three computer crew, and is the step up at wave 15 a challenge rather than a wall? Is the 30-second regroup the right length (it can't be skipped yet)? Are the four unlocks and two bonuses clear from their cards and banners, and does each feel worth picking? Picking a card by keyboard, a real controller (only the host's d-pad and A) and a tap on a phone (the tap can't be tested in the harness). A person alone usually falls at waves 7–10 and two at 8–13, so small crews rarely reach the first unlock: is that fine, or should they get a regroup sooner? The later additions: do the blinking low-ammo turrets and broken walls, the red arrows at the core, the heartbeat and the last-stand slow motion help or get in the way? Do the three bosses (CRAGMAW, SKYREAVER, SPLITBACK) feel about equally hard? Are the tesla coils, spiked walls and the FREEZE, BUBBLE and PIERCE pods worth it, and are there enough pods with four people? Are the MVP stars and the perfect-wave bonuses fun? After the armory round: is there enough scrap now, are the blaster upgrades worth their price, and do waves 18–25 get hard gradually instead of all at once? With 2–4 people: does working together on one job (twice as fast) and reviving feel rewarding, and do the computer crew help without getting in the way? Is a team score in the high-score table, with no crew size shown, fine?
- [ ] Glowbug: does cornering feel smoother? Are the blue and violet gardens fair at levels 4–9?
- [ ] Driftfire played by people: how long does a first game last (aim: a few minutes)? Do weavers at level 2 and brutes at level 3 come too soon? Are comet warnings long enough to react to? Are power-ups too rare or too common (about one every 15–30 seconds)? Does the bottom hull bar read clearly?
- [ ] Driftfire on a phone: are four arrow buttons plus FIRE comfortable for flying in every direction, or would drag-to-fly be better?
- [ ] Play Shatterwall for a while: do walls take too long (the bot needs 1–5 minutes each)? Do the capsules come often enough?
- [ ] Listening: every game's sounds (Shatterwall's brick notes climb with the rows), the lobby's move/start sounds, and the lobby music (is it pleasant on a loop, too loud next to the sound effects, does it fade out cleanly when a game opens?).
