# Retro Vault

Retro Vault is a home arcade of original browser games. Each game plays in a classic arcade genre but has its own name, art, sound and style. Open `index.html` in this folder to get the lobby, a row of arcade cabinets. Pick one to play it, and come back to the lobby from inside any game.

- **Play locally:** open `index.html` (the lobby) in any modern browser. Every game also works on its own; open its folder's `index.html`.
- **Hosted copy:** <hosted link, or remove this bullet> (private to you until you share it). After you change any game or the lobby, republish the whole folder to update this copy.
- **Add a game:** ask Claude to build one ("build me a game like Pac-Man"). The `arcade-game-builder` skill builds it in its own folder, adds it to the lobby and updates this file.

## Games

<!-- GAMES:START -->
<!-- GAMES:END -->

Every game folder has its own `README.md` with its controls, features, code map, test results and future ideas.

---

## Controls (the same in every game)

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| **Lobby:** choose a game | ← → ↑ ↓ or WASD | D-pad or left stick (hold to keep moving) | Tap or click a cabinet |
| **Lobby:** play | Enter or Space | A or Start | Tap or click a cabinet |
| Move | Arrow keys or WASD | D-pad or left stick | On-screen arrow buttons |
| Fire | Space, Z or X | A / B / X / Y, R1 or R2 | FIRE button |
| Start / continue | Space or Enter | Start, or a fire button | Tap the screen |
| Pause | P (Esc also pauses) | Start | — (the game pauses when you switch away) |
| Sound on/off | M | Select | SOUND button |
| Full screen | F | — | FULL button |
| Back to the lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**On-screen buttons** appear only on touch screens (phones and tablets): below the game in portrait, and on either side of it in landscape, like a handheld console. On a computer they're hidden, so the game screen fills the window.

**Screen size:** each game keeps its arcade screen shape (taller than wide for these first two) and grows to the largest size that fits the window. The FULL button (or F) fills the whole monitor. The drawing resolution rises with the size, so the pixel art stays sharp.

**Controllers:** Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth controllers work in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until you press one of its buttons on the page. "CONTROLLER READY" then appears, and the hints change to controller buttons. After moving from the lobby to a game, the browser may need one more button press before the game sees the controller.

---

## Install on a device

The vault can be installed as an app with its own icon. It opens full screen and plays **every game offline**, so installing the vault once gives you all the games.

1. **Host this whole folder** (everything except `.claude/`) on any https web host. GitHub Pages and Netlify are free: upload the folder as it is. For a quick try on your own computer, run `python3 -m http.server 8790` in this folder and open http://localhost:8790.
2. **Open the hosted link once while online,** then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** the INSTALL button in the lobby, or menu ⋮ → Install app.
   - **Mac / Windows / Linux (Chrome or Edge):** the INSTALL button in the lobby, or the install icon at the right of the address bar.
3. It now works offline. Updates arrive the next time it's opened online.

**Other ways:**
- **Copy the folder** to any computer and open `index.html`. Everything works except installing; no internet is needed.
- **The claude.ai hosted copy** plays in the browser, including moving between the lobby and the games. Its viewer doesn't allow the offline helper or full screen, so it can't be installed as an app from there.
- **Install a single game:** each game folder can also be hosted and installed on its own (see that game's README).

---

## How the folder is organized

| Path | What it is |
|---|---|
| `index.html` | The Retro Vault lobby: neon sign, a dark wall of identical boxes (each with the game's picture; the selected one plays a live demo), a details strip, keyboard/controller/touch selection, a looping original tune (MUSIC button), install button. Built from `vault-games.js`, so adding a game needs no change here. |
| `controllers.html` | The controller test page (CONTROLLERS in the lobby): one card per connected controller with its buttons, sticks, triggers, rumble and what the games read from it. |
| `vault-games.js` | **The game list.** One entry per game: folder name (`slug`), title, genre, a one-line pitch, its high-score storage key, cabinet colours and the date it was added. |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installing the vault as an app and playing offline. `sw.js` keeps a copy of the lobby and every game. Its file list and version are written by the sync script; don't edit them by hand. |
| `.vault-state.json` | Notes for the sync script (a fingerprint of each game), used to warn when a game changed but its own version wasn't bumped. |
| `games/<game>/` | One folder per game: `index.html` (the whole game), `manifest.webmanifest`, `sw.js`, `icons/`, `tests/sim.js`, `README.md`. |
| `.claude/skills/arcade-game-builder/` | The skill that builds new games. This is its only copy. |
| `tools/` | The shared vault core (`vault-core.js`, copied into every game), the shared test harness (`harness.js`) and the real-Chrome checks (`browser-check.mjs`). |
| `LATER.md` | Deferred work and the hands-on checklist for real controllers and phones. |

### How a game links to the lobby
- The lobby opens a game as `games/<game>/index.html#vault`. Seeing `#vault`, the game shows its **VAULT** button and accepts Esc/B as "back". Opened any other way (on its own, or installed alone), the game hides the button.
- Going back opens `index.html#<game>`, so the lobby highlights the game you just played.
- High scores are saved by each game in the browser (`localStorage`, key `<game>-hi`). The lobby reads the same key to show each cabinet's **HIGH SCORE** (the game's starting high score until you beat it).

### Keeping everything in step
After adding a game or changing any file, run:

```
python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py . --test
node tools/browser-check.mjs lobby
```

It checks:
- every `vault-games.js` entry has its folder, page, manifest, offline helper and icons
- each game page supports the VAULT back button and uses its listed high-score key
- no game folder is missing from the list
- no game's files changed without its own `sw.js` version being bumped

Then it rewrites the vault's offline file list and version in `sw.js` and updates the games table above. With `--test` it also runs the test suites of the games that changed since they last passed (`--test-all` runs every one) and records the results in the table.

---

## Shared conventions

Every game is built from the same template (the skill's `assets/template.html`), so they all share:
- One self-contained `index.html`: pixel-art sprites drawn from text, sounds synthesized with Web Audio, the Vault Pixel font built in (a renamed subset of Press Start 2P, SIL Open Font License: see [FONT-LICENSE.txt](FONT-LICENSE.txt)). No downloads, no build step.
- A cabinet page: a thin marquee strip with VAULT / SOUND / FULL buttons, then the game screen at the largest size that keeps its shape.
- The same controls, controller layout and pause, mute and full-screen keys.
- Title → play → game over → results → title screens, and a high score saved in the browser.
- A headless test suite (`node tests/sim.js`) that runs the real game in Node: a bot plays it for 30 simulated minutes, and the suite checks the screen flow, the controller and the game's signature mechanics.
- Original names, art, sound and wording. Only the way the game plays comes from the classic.

## What has been tested

- **Each game:** its own test suite (see the table above and each game's README).
- **The lobby and the games' new big-screen layout:** checked in a real Chrome window. See "Retro Vault checks" below.

### Retro Vault checks (<browser>, <date>)
<What was checked in a real browser when the vault was set up: lobby, launching and returning, offline.>

**Not yet tested:**
- A real controller in the lobby and when moving between lobby and games
- Real phones and tablets: touch buttons in portrait and landscape, Add to Home Screen
- Installing from a real https host
- The lobby layout with many games (<n> so far, plus the "coming soon" cabinet)

## Future ideas

- **Attract mode:** the lobby plays a short demo of the highlighted game after a minute without input.
- A shared top-10 high-score board with 3-letter initials, shown in the lobby.
- Sort and filter cabinets by genre once there are more games; a "last played" marker.
- Lobby music (an original looping tune), with its own mute.
- Controller button remapping that every game shares.
