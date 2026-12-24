# Retro Vault

An open-source arcade of original browser games. Every game is a single HTML file that plays with a keyboard, a game controller or a touch screen, online or offline, with nothing to download or install. Play for the high score, or bring friends: Bumper Brawl, Cornered, Wakeline, Fusefield, Skidway and Fizztag take up to four players on one screen, Last Outpost puts up to four on the same team against endless waves, and Endzone Rush takes two.

**▶ Play it: https://austin-klein.github.io/retro-vault/**

![The Retro Vault lobby: a neon wall of game boxes; the selected box plays a live demo of its game](docs/lobby.gif)

The lobby is a wall of arcade boxes. The selected box plays a live, silent demo of its game, a now-playing panel docked to the bottom of the window shows its name, genre, a line about it, players, your high score, how to play and a PLAY button (it stays in view however many games the wall holds, and shrinks to a slim strip on phones), and an original chiptune loops in the background (MUSIC turns it off). Pick a game, play it, and come back to the lobby from inside any game. **CONTROLLERS** opens a test page that shows every connected controller, so you can check them before a multiplayer session.

## Games

<!-- GAMES:START -->
| Game | Genre | Players | About | Tests | Added |
|---|---|---|---|---|---|
| [Starswarm](games/starswarm/) | Formation shooter | 1 | Blast a swooping alien swarm. Let a Warden beam up your ship, then win it back for double fire. | 73 checks pass (2026-12-24) | 2026-12-13 |
| [Hivefall](games/hivefall/) | Fixed shooter | 1 | Hold the line behind crystal shields as the hive marches down. Count your shots: couriers pay more on some. | 72 checks pass (2026-12-24) | 2026-12-13 |
| [Glowbug](games/glowbug/) | Maze chase | 1 | Eat every glow seed in a night-garden maze while four spiders hunt you. Sunberries dazzle them so you can turn the tables. | 105 checks pass (2026-12-24) | 2026-12-13 |
| [Lavaleap](games/lavaleap/) | Lane crossing | 1 | Hop a frost newt through a busy volcano mine, then ride basalt slabs over a lava river to fill five cool caves before time runs out. | 94 checks pass (2026-12-24) | 2026-12-13 |
| [Bumper Brawl](games/bumperbrawl/) | Party arena | 1-4 | Ram glowing bumper cars off a crumbling neon platform. Solo against the CPU, or plug in up to four controllers and brawl. | 114 checks pass (2026-12-24) | 2026-12-13 |
| [Endzone Rush](games/endzonerush/) | Arcade football | 1-2 | Seven-on-seven gridiron: secretly call a play, guess the other side's, then throw, juke and mash free of tacklers. Climb the CPU ladder or go head to head. | 106 checks pass (2026-12-24) | 2026-12-13 |
| [Shatterwall](games/shatterwall/) | Brick breaker | 1 | Steer a skimmer, bounce a glowing spark into walls of crystal bricks and catch falling capsules for a wide skimmer, triple sparks, lasers and more. Ten hand-made walls, then round again faster. | 76 checks pass (2026-12-24) | 2026-12-14 |
| [Cornered](games/cornered/) | Arena shooter | 1-4 | One hit and you're out. Duck behind pillars, bank shots off the walls and roll through fire while the walls close in. Solo against the CPU, or up to four players. | 111 checks pass (2026-12-24) | 2026-12-14 |
| [Driftfire](games/driftfire/) | Survival space shooter | 1 | Fly anywhere on the screen through endless rocks and enemy ships, grab shields, rapid fire and multi-shot, and see how long you can last as every level gets harder. | 84 checks pass (2026-12-24) | 2026-12-15 |
| [Wakeline](games/wakeline/) | Light-trail duel | 1-4 | Your wake is a wall. Box rivals in, boost to cut them off and grind along the glow: the last rider moving wins the round. | 85 checks pass (2026-12-24) | 2026-12-16 |
| [Fusefield](games/fusefield/) | Bomb-maze battle | 1-4 | Drop fuse orbs that burst in a firework cross, blast crates for power-ups and trap your rivals: the last one standing wins the round. | 120 checks pass (2026-12-24) | 2026-12-16 |
| [Skidway](games/skidway/) | Top-down micro racer | 1-4 | Slide tiny cars round single-screen circuits, dodge the oil, hit the boost pads and bump rivals aside; grab bolts to upgrade your car between races. | 111 checks pass (2026-12-24) | 2026-12-16 |
| [Fizztag](games/fizztag/) | Hot-potato tag party | 1-4 | Pass the shaken-up fizz bottle by bumping into someone, and don't be holding it when it pops: dash to catch or escape, and be the last one in. | 116 checks pass (2026-12-24) | 2026-12-17 |
| [Last Outpost](games/last-outpost/) | Co-op base defense | 1-4 | Keep the reactor alive together: shoot the creatures, fix the walls, build and reload turrets and revive your crew through waves that never stop. | 178 checks pass (2026-12-24) | 2026-12-17 |
<!-- GAMES:END -->

Each game folder has its own README: controls, features, how the code is laid out, test results and ideas for the future.

![Every game in the vault, as each one looks mid-game](docs/games.png)

Every name, sprite, sound effect, tune and line of text is original. The games play in golden-age arcade genres, but none of them copies a real game's look, characters or branding.

## What makes it work

- **One file per game.** Each game is a single HTML file, written as readable, formatted code, with its pixel font built in. The website serves a minified copy, so each game is a small download. Sprites are drawn from text strings and every sound is synthesized with the Web Audio API, so there are no image or audio files, no libraries and no build step. A game runs from a double-click, from any web host, or installed as an app.
- **One shared core.** The same block of code is copied into every game. It handles keyboard input, up to four controllers read separately, touch controls that appear only on touch screens, the shared sound setting, the on-screen controls card, screen scaling, full screen and the self-playing demo. A shared style does the same for the cabinet frame around each game (marquee, buttons, screen, touch layout), while every game keeps its own colours and look. A sync script checks that every copy is identical.
- **Plays offline, installs like an app.** A service worker keeps the lobby and every game. Its file list and version fingerprint are generated, so an installed copy updates whenever anything changes.
- **Local multiplayer.** Bumper Brawl, Cornered, Wakeline, Fusefield, Skidway and Fizztag take up to four players, and Endzone Rush two, on controllers or sharing one keyboard.
- **Co-op.** In Last Outpost up to four players hold one base together, shooting, fixing walls, building turrets and reviving each other, with computer crew filling any empty places. Every fifth wave from wave 10 the team gets 30 seconds to regroup and the host picks a new unlock (mines, a heavy cannon, a core shield, a medic station, then team bonuses); three bosses take turns, tesla coils and spiked walls join the defenses, an armory upgrades the whole team's blasters, and turrets and walls that need attention blink. The team's score goes in the high-score table, whatever the crew size.
- **Teaches itself.** The first time you open a game, a controls card shows the controls for what you're holding (keyboard, controller or touch) and switches when you pick up something else. The same card sets the volume and reduced motion.
- **The same on every screen.** Games keep one pace on slow laptops, ordinary monitors and fast 120 or 144 Hz screens.
- **Hard to break.** If a controller's battery dies mid-game, the game pauses and waits. If a game ever hits an error, it carries on, or offers to restart, instead of freezing. Saved scores are kept.
- **Easy on the eyes.** One switch, MOTION REDUCED, turns off screen shake and flashing in every game. Until you choose, it follows your device's own reduce-motion setting.

![Cornered on a phone in landscape: a touch stick on the left, FIRE and ROLL buttons on the right](docs/phone.png)

## Controls (the same in every game)

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| **Lobby:** choose a game | ← → ↑ ↓ or WASD | D-pad or left stick (hold to keep moving) | Tap or click a box |
| **Lobby:** play | Enter or Space | A or Start | Tap or click a box |
| **Lobby:** music on/off (one setting, saved) | N | Y | MUSIC button |
| **Lobby:** volume | − and + | LB and RB | VOLUME slider |
| **Lobby:** reduced motion on/off | R | LT | MOTION button |
| **Lobby:** controller test page | C | X | CONTROLLERS button |
| **Controller test page:** back to the lobby | Esc | hold Start + Select for a second | VAULT button |
| Move | Arrow keys or WASD | D-pad or left stick | On-screen arrow buttons |
| Fire | Space, Z or X | A / B / X / Y, R1 or R2 | FIRE button |
| Start / continue | Space or Enter | Start, or a fire button | Tap the screen |
| Pause (shows the controls card) | P (Esc also pauses) | Start | **?** button (top bar) |
| **How to play:** the controls card | H | Start (pauses and shows it) | **?** button (top bar) |
| Sound on/off (one setting for the lobby and every game) | M | Select | SOUND button |
| Volume (one setting for the lobby and every game) | − and + at any time | D-pad left/right on the controls card | VOLUME slider on the controls card |
| Reduced motion (one setting for the lobby and every game) | R on the controls card | Y on the controls card | MOTION button on the controls card |
| Full screen | F | — | FULL button |
| Back to the lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play (the controls card):** every game teaches its controls the same way. A card over the game screen lists them as keycaps beside plain words (for example `◀ ▶ MOVE`, `SPACE FIRE`), showing only the ones for what you're using right now: keyboard, controller or touch. It switches by itself when you pick up a controller or touch the screen. It appears:
- by itself on the title screen the **first time** you open each game (then never again on its own);
- whenever the game is **paused** (P, Start, or the **?** button on a touch screen), with "P TO PLAY ON";
- on **H** or the **?** button at any time.

It also has the **volume** and **reduced motion** settings along the bottom. Changing them keeps the card open.

It never gets in the way: any other key, button or tap closes it and still does its usual job, so the press that closes the first-time card also starts the game. The card is drawn by the shared vault core from a short list each game gives (`controls` in its `vaultCore({...})` call), so every game looks and behaves alike. The title screen's one-line controls hint is still there too.

**Reduced motion:** MOTION REDUCED stops screen shake, flashing and blinking text in every game, and the lobby shows still pictures instead of live demos. Blinks that tell you something become steady signs: a bottle about to pop stays red, a turret with no ammo stays red, and a pick-up about to vanish (or your ship while it's briefly safe after a hit) turns see-through. Explosions and moving things stay, since they are the game. If your device is set to reduce motion, this is on from the start; your own choice in the vault wins.

**Volume:** one level for the lobby, its music and every game, in steps of 10. Turned down to 0 is the same as sound off, and turning it up switches the sound back on.

**On-screen buttons** appear only on touch screens (phones and tablets): below the game in portrait, and on either side of it in landscape, like a handheld console. On a computer they're hidden, so the game screen fills the window.

**Screen size:** each game keeps its arcade screen shape (taller than wide for the arcade shooters and maze games; Bumper Brawl, Endzone Rush, Cornered, Wakeline, Fusefield, Skidway, Fizztag and Last Outpost are 4:3 landscape) and grows to the largest size that fits the window. The FULL button (or F) fills the whole monitor. The drawing resolution rises with the size, so the pixel art stays sharp.

**Controllers:** Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth controllers work in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until you press one of its buttons on the page. "CONTROLLER READY" then appears, and the hints change to controller buttons. After moving from the lobby to a game, the browser may need one more button press before the game sees the controller. Games rumble the controller (Chrome and Edge); each buzz is stopped on purpose when it ends, and leaving or switching away from a game stops it too, so a controller can't be left buzzing. If the controller you're playing with disconnects, the game pauses.

**Controller test page** (`controllers.html`, the CONTROLLERS button or C in the lobby): press a button on each controller and it gets its own card. Each card shows the controller's name and whether it uses the standard layout, a picture whose buttons light up, its sticks (with the dead zone) and triggers, and **GAMES SEE**, which is what the vault's games will read: the move direction and FIRE / BACK / START / SOUND. Each stick says whether it is inside the dead zone (games ignore it) or past it (games move). Let go of a stick: if it still says "games move", that stick drifts. A new controller buzzes once so you can tell which card is which. RUMBLE buttons (or L1 + R1 together) buzz that controller where the browser allows rumble. Controllers that don't use the standard layout get a raw list of every button and axis. The page is silent and saves nothing.

**Lobby music:** an original looping chiptune (16 bars, about 32 seconds a loop), synthesized as it plays, so it adds no file. Browsers don't allow sound before you interact, so it starts with your first key, click, tap or controller press. It fades out when you open a game or the controller page, pauses while the tab is hidden, and is silenced by the shared mute. Its own on/off switch is saved in the shared settings.

**Multiplayer:** Bumper Brawl, Cornered, Wakeline, Fusefield, Skidway and Fizztag play 1–4 players on one screen. Each controller presses A on its join screen to take a slot, and two people can share the keyboard (WASD + Space, and arrows + Right Shift); computer players can fill the empty slots. Last Outpost plays 1–4 players on the same side, joined the same way, with computer crew in every empty place (the host can choose fewer). Endzone Rush plays 1 player against a ladder of computer teams or 2 players head to head, the same way (one controller or keyboard half each). The other games are 1 player.

![The controller test page with two controllers connected](docs/controllers.png)

---

## Install on a device

The vault can be installed as an app with its own icon. It opens full screen and plays **every game offline**, so installing the vault once gives you all the games.

1. **Open https://austin-klein.github.io/retro-vault/ once while online,** then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** the INSTALL button in the lobby, or menu ⋮ → Install app.
   - **Mac / Windows / Linux (Chrome or Edge):** the INSTALL button in the lobby, or the install icon at the right of the address bar.
2. It now works offline. Updates arrive the next time it's opened online.

**Other ways:**
- **Copy the folder** to any computer and open `index.html`. Everything works except installing; no internet is needed.
- **Host your own copy:** the folder works as it is on any https host. On GitHub, fork this repository and turn on Pages with Settings → Pages → Source: **GitHub Actions**; the included check then tests and publishes a minified copy on every push to `main`. (Pages set to deploy from the `main` branch also works: it serves the readable pages as they are.) For a quick try on your own computer, run `python3 -m http.server 8790` in this folder and open http://localhost:8790.
- **Install a single game:** each game folder can also be hosted and installed on its own (see that game's README).

### Playing on a TV
The games themselves are light. A check in headless Chrome on 2026-12-14 found every game's demo needed under 1 ms of work per frame at a steady 60 frames a second, at laptop and TV sizes. A delay seen only on the TV comes from the trip to the TV, not from the games:
- **AirPlay mirroring** turns the screen into a video, sends it over Wi-Fi and decodes it on the TV. That adds about a tenth to a quarter of a second between pressing a button and seeing it, which you notice in fast games.
- **For the least delay,** use an HDMI cable from the computer to the TV (practically no delay) and turn on the TV's **Game Mode**, which skips the TV's own picture processing.
- **If you stay on AirPlay:**
  - keep the computer close to the Wi-Fi router
  - use the 5 GHz network, and give the Apple TV a wired network cable if it has one
  - close other apps that use the network
  - plug the controller into the computer, not the TV

---

## Testing

Nothing counts as done until the automated checks pass, and GitHub runs them on every push and pull request.

- **A test suite for every game** (the table above has each game's count of checks). Each suite runs the game's real code in Node against a fake canvas, DOM, storage and clock. A bot plays it for 30 simulated minutes, and the suite checks the screen flow, keyboard and controller input, each game's signature mechanics, and that score text never overlaps other text, even at 7 digits.
- **Only what changed is retested.** Locally, a game's suite runs again only when its page, its tests or the shared test code changed, so editing one game doesn't mean waiting for all of them. GitHub still runs every suite on every push, and runs the browser checks again on the minified copy before publishing it.
- **Rough handling.** Every suite also plays short games of random presses, controllers pulled out mid-press, stalled screens and damaged saves, and plays the same demo at seven screen speeds to check it comes out identical.
- **Repeatable runs.** All randomness comes from one seed printed at the start of each run, so any failure can be replayed exactly with `SEED=<n> node tests/sim.js`.
- **Real-browser checks.** Headless Chrome, driven directly over the DevTools Protocol with no test framework, checks the lobby, the controller page (with fake controllers plugged in), offline play, and every game on emulated phones, a tablet and a desktop. Shorter checks, run by hand on a Mac, cover Safari's engine and Firefox.
- **Tests as a tuning tool.** The suites measure the games as well as pass or fail them. They showed the first computer gunners in Cornered ending rounds in 1–3 seconds (now about 6–12), and kick returns in Endzone Rush going all the way 1 time in 6 (kick coverage was sped up after tuning over 64 kickoffs).

The full test log is in [TESTING.md](TESTING.md). What automated checks can't cover (real controllers, real phones, listening) is the hands-on checklist in [LATER.md](LATER.md).

## How it's built

Retro Vault is built with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding agent, which writes the code. A human designer directs it: the concept, the game design and feel, the rules every game follows, the quality bar, and play-testing. For example, the first football game was too fast and unclear in play-testing, which led to a slower pace and the on-screen controls card every game now has.

The repository includes the process that keeps AI-written code dependable, so anyone using Claude Code gets it too:
- **[CLAUDE.md](CLAUDE.md):** the project's rules: where to edit what, the commands, and which docs each kind of change must update.
- **The `arcade-game-builder` skill** (`.claude/skills/`): a playbook that builds every new game the same way, with the shared template and core, a test suite, a README and a place in the lobby.
- **A docs hook** (`.claude/hooks/`): it stops the agent from finishing a change until the docs are updated to match.
- **Quality gates:** the sync script, the test suites and the browser checks must all pass, and screenshots are reviewed after any visual change.

## Contributing

New games, fixes and ideas are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers the ground rules, how the folder fits together, how to add a game and how to run the checks. The roadmap is [LATER.md](LATER.md).

## License

[MIT](LICENSE). The built-in font, **Vault Pixel**, is a renamed subset of Press Start 2P under the SIL Open Font License 1.1 ([FONT-LICENSE.txt](FONT-LICENSE.txt)).
