# Retro Vault

An arcade of eight original browser games. Every game is one self-contained HTML file that plays with a keyboard, a game controller or a touch screen, online or offline, with nothing to download or install.

**▶ Play it: https://austin-klein.github.io/retro-vault-arcade/**

![The Retro Vault lobby: a neon wall of game boxes; the selected box plays a live demo of its game](docs/lobby.gif)

The lobby is a wall of arcade boxes. The selected box plays a live, silent demo of its game, a strip below gives the details and the high score, and an original chiptune loops in the background. Pick a game, play it, and come back to the lobby from inside any game.

## The games

<!-- GAMES:START -->
<!-- GAMES:END -->

![All eight games](docs/games.png)

Every name, sprite, sound effect, tune and line of text is original. The games play like golden-age arcade genres, but none of them copies a real game's look, characters or branding.

## What makes it work

- **One file per game.** Each game is a single HTML file of 51–83 KB, with its pixel font built in. Sprites are drawn from text strings and every sound is synthesized with the Web Audio API, so there are no image or audio files, no libraries and no build step. A game runs from a double-click, from any web host, or installed as an app.
- **One shared core.** The same block of code is copied into every game. It handles keyboard input, up to four controllers read separately, touch controls that appear only on touch screens, the shared sound setting, the on-screen controls card, screen scaling, full screen and the self-playing demo mode. A sync script checks that every copy is identical.
- **Plays offline, installs like an app.** A service worker keeps the lobby and every game. Its file list and version fingerprint are generated, so an installed copy updates whenever anything changes.
- **Local multiplayer.** Bumper Brawl and Cornered take up to four players and Endzone Rush two, on controllers or sharing one keyboard. A controller test page shows exactly what the games read from each connected controller.
- **Teaches itself.** The first time you open a game, a controls card shows only the controls for what you're holding (keyboard, controller or touch) and switches when you pick up something else. It never takes a button press away from the game.

![Cornered on a phone in landscape: a touch stick on the left, FIRE and ROLL buttons on the right](docs/phone.png)

## Testing

Nothing counts as done until the automated checks pass.

- **A test suite for every game (580 checks across the 8 games).** Each suite runs the game's real code in Node against a fake canvas, DOM, storage and clock. A bot plays it for 30 simulated minutes, and the suite checks the screen flow, keyboard and controller input, each game's signature mechanics, and that score text never overlaps other text, even at 7 digits.
- **Repeatable runs.** All randomness comes from one seed printed at the start of each run, so any failure can be replayed exactly.
- **Real-browser checks (117).** Headless Chrome, driven directly over the DevTools Protocol with no test framework, checks the lobby, the controller page (with fake controllers plugged in), offline play, and every game on emulated phones, a tablet and a desktop.
- **Tests as a tuning tool.** The suites measure the games as well as pass or fail them. They showed the first computer gunners in Cornered ending rounds in 1–3 seconds (now about 6–12), and kick returns in Endzone Rush going all the way 1 time in 6 (coverage was sped up after tuning over 64 kickoffs).

![The controller test page with two controllers connected](docs/controllers.png)

## How it was made

I designed and directed Retro Vault and built it with **Claude Code**, Anthropic's AI coding agent, which wrote the code. My part was the concept, the game design and feel, the rules every game must follow, the quality bar, and play-testing. For example, I found the first football game too fast and unclear, which led to a slower pace and the on-screen controls card that every game now has.

To make AI-written code dependable across a growing collection, I built a process around it:
- **A custom skill:** a written playbook that builds every new game the same way, with the shared template and core, a test suite, a README and a place in the lobby.
- **A documentation hook:** it stops the agent from finishing any change until the docs are updated to match.
- **Quality gates:** the sync script, the test suites and the browser checks must all pass, and screenshots are reviewed after any visual change.

This repository holds the playable build. The tests, tooling, playbook and documentation live in a private repository, and I'm happy to walk through them.

## Controls

| | Keyboard | Controller | Touch |
|---|---|---|---|
| Move | Arrows or WASD | D-pad or left stick | On-screen buttons |
| Fire / action | Space | A | FIRE |
| Pause and show controls | P or H | Start | ? button |
| Sound on/off | M | Select | SOUND |
| Back to the lobby (from a game's title screen) | Esc | B | VAULT |

## Credits

- Font: **Vault Pixel**, a renamed subset of Press Start 2P, used under the SIL Open Font License 1.1 (see [FONT-LICENSE.txt](FONT-LICENSE.txt)).
- Everything else, including the games, art, sound, music and code, is © 2026, all rights reserved. No license is granted to copy, modify or redistribute it.
