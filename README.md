# Retro Vault

Retro Vault is a home arcade of original browser games. Each game plays like a classic arcade game but has its own name, art, sound and style. Open `index.html` in this folder to get the lobby: a dark arcade wall with one box per game, each showing a picture of its game. The selected box plays a live, silent demo of its game, and a strip below it gives the details (what it plays like, players, controls, high score). An original chiptune loops in the lobby (MUSIC button to turn it off). Pick a game to play it, and come back to the lobby from inside any game. The **CONTROLLERS** button opens a controller test page that shows every connected controller, so you can check them before a multiplayer session.

Every game is **one light HTML file** (about 50–85 KB, font included) that plays anywhere: double-click it, put it on any web host, or install it. Nothing loads from the internet. The deferred work is listed in [LATER.md](LATER.md).

- **Play locally:** open `index.html` (the lobby) in any modern browser. Every game also works on its own; open `games/<game>/index.html`.
- **Hosted copy:** https://claude.ai/artifact/MfF8WvQDYPyfKbyis6YB5M (private to you until you share it). After you change any game or the lobby, republish the whole folder to update this copy.
- **On GitHub:** this whole folder is the **private** repository https://github.com/austin-klein/retro-vault. A separate **public** showcase, https://github.com/austin-klein/retro-vault-arcade, holds only the playable files plus a case-study README and pictures (for a resume). It is also the public playable site: **https://austin-klein.github.io/retro-vault-arcade/**, a real https address, so the vault can be installed on a phone and played offline from there. `python3 tools/export-showcase.py --push "what changed"` refreshes the showcase from this folder (see "How the folder is organized").
- **Add a game:** ask Claude to build one ("build me a game like Pac-Man"). The `arcade-game-builder` skill builds it in its own folder, adds it to the lobby and updates this file.
- **Working on the vault with Claude:** [CLAUDE.md](CLAUDE.md) holds the rules for the repository. A hook makes Claude update these docs in the same turn as every change (see "Keeping the docs alive" below).

## Games

<!-- GAMES:START -->
| Game | Plays like | Genre | Players | Folder | Tests | Added |
|---|---|---|---|---|---|---|
| [Starswarm](games/starswarm/) | Galaga (Namco, 1981) | Formation shooter | 1 | `games/starswarm/` | 52 checks pass (2026-12-15) | 2026-12-13 |
| [Hivefall](games/hivefall/) | Space Invaders (Taito, 1978) | Fixed shooter | 1 | `games/hivefall/` | 51 checks pass (2026-12-15) | 2026-12-13 |
| [Glowbug](games/glowbug/) | Pac-Man (Namco, 1980) | Maze chase | 1 | `games/glowbug/` | 84 checks pass (2026-12-15) | 2026-12-13 |
| [Lavaleap](games/lavaleap/) | Frogger (Konami, 1981) | Lane crossing | 1 | `games/lavaleap/` | 73 checks pass (2026-12-15) | 2026-12-13 |
| [Bumper Brawl](games/bumperbrawl/) | Bumper-car sumo (Original, 2026) | Party arena | 1-4 | `games/bumperbrawl/` | 92 checks pass (2026-12-15) | 2026-12-13 |
| [Endzone Rush](games/endzonerush/) | Tecmo Bowl (Tecmo, 1987) | Arcade football | 1-2 | `games/endzonerush/` | 84 checks pass (2026-12-15) | 2026-12-13 |
| [Shatterwall](games/shatterwall/) | Breakout and Arkanoid (Atari, 1976 / Taito, 1986) | Brick breaker | 1 | `games/shatterwall/` | 55 checks pass (2026-12-15) | 2026-12-14 |
| [Cornered](games/cornered/) | Top-down arena shootout (Original, 2026) | Arena shooter | 1-4 | `games/cornered/` | 89 checks pass (2026-12-15) | 2026-12-14 |
<!-- GAMES:END -->

Every game folder has its own `README.md` with its controls, features, code map, test results and future ideas.

---

## Controls (the same in every game)

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| **Lobby:** choose a game | ← → ↑ ↓ or WASD | D-pad or left stick (hold to keep moving) | Tap or click a box |
| **Lobby:** play | Enter or Space | A or Start | Tap or click a box |
| **Lobby:** music on/off (one setting, saved) | N | Y | MUSIC button |
| **Lobby:** controller test page | C | X | CONTROLLERS button |
| **Controller test page:** back to the lobby | Esc | hold Start + Select for a second | VAULT button |
| Move | Arrow keys or WASD | D-pad or left stick | On-screen arrow buttons |
| Fire | Space, Z or X | A / B / X / Y, R1 or R2 | FIRE button |
| Start / continue | Space or Enter | Start, or a fire button | Tap the screen |
| Pause (shows the controls card) | P (Esc also pauses) | Start | **?** button (top bar) |
| **How to play:** the controls card | H | Start (pauses and shows it) | **?** button (top bar) |
| Sound on/off (one setting for the lobby and every game) | M | Select | SOUND button |
| Full screen | F | — | FULL button |
| Back to the lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

**How to play (the controls card):** every game teaches its controls the same way. A card over the game screen lists them as keycaps beside plain words (for example `◀ ▶ MOVE`, `SPACE FIRE`), showing only the ones for what you're using right now: keyboard, controller or touch. It switches by itself when you pick up a controller or touch the screen. It appears:
- by itself on the title screen the **first time** you open each game (then never again on its own);
- whenever the game is **paused** (P, Start, or the **?** button on a touch screen), with "P TO PLAY ON";
- on **H** or the **?** button at any time.

It never gets in the way: it never takes a press away from the game. Any key, button or tap closes it and still does its usual job, so the press that closes the first-time card also starts the game. The card is drawn by the shared vault core from a short list each game gives (`controls` in its `vaultCore({...})` call), so every game looks and behaves alike. The title screen's one-line controls hint is still there too.

**On-screen buttons** appear only on touch screens (phones and tablets): below the game in portrait, and on either side of it in landscape, like a handheld console. On a computer they're hidden, so the game screen fills the window.

**Screen size:** each game keeps its arcade screen shape (taller than wide for the arcade shooters and maze games; Bumper Brawl and Endzone Rush are 4:3 landscape) and grows to the largest size that fits the window. The FULL button (or F) fills the whole monitor. The drawing resolution rises with the size, so the pixel art stays sharp.

**Controllers:** Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth controllers work in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until you press one of its buttons on the page. "CONTROLLER READY" then appears, and the hints change to controller buttons. After moving from the lobby to a game, the browser may need one more button press before the game sees the controller.

**Controller test page** (`controllers.html`, the CONTROLLERS button or C in the lobby): press a button on each controller and it gets its own card. Each card shows the controller's name and whether it uses the standard layout, a picture whose buttons light up, its sticks (with the dead zone) and triggers, and **GAMES SEE**, which is what the vault's games will read: the move direction and FIRE / BACK / START / SOUND. Each stick says whether it is inside the dead zone (games ignore it) or past it (games move). Let go of a stick: if it still says "games move", that stick drifts. A new controller buzzes once so you can tell which card is which. RUMBLE buttons (or L1 + R1 together) buzz that controller where the browser allows rumble. Controllers that don't use the standard layout get a raw list of every button and axis. The page is silent and saves nothing.

**Lobby music:** an original looping chiptune (16 bars, about 32 seconds a loop), synthesized as it plays, so it adds no file. Browsers don't allow sound before you interact, so it starts with your first key, click, tap or controller press. It fades out when you open a game or the controller page, pauses while the tab is hidden, and is silenced by the shared mute. Its own on/off switch is saved in the shared settings.

**Multiplayer:** Bumper Brawl plays 1–4 players on one screen. Each controller presses A on its join screen to take a slot, and two people can share the keyboard (WASD + Space, and arrows + Right Shift). Endzone Rush plays 1 player against a ladder of computer teams or 2 players head to head, the same way (one controller or keyboard half each). The other games are 1 player.

---

## Install on a device

The vault can be installed as an app with its own icon. It opens full screen and plays **every game offline**, so installing the vault once gives you all the games.

1. **Host this whole folder** (everything except `.claude/` and `tools/`) on any https web host. GitHub Pages and Netlify are free: upload the folder as it is. For a quick try on your own computer, run `python3 -m http.server 8790` in this folder and open http://localhost:8790.
2. **Open the hosted link once while online,** then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** the INSTALL button in the lobby, or menu ⋮ → Install app.
   - **Mac / Windows / Linux (Chrome or Edge):** the INSTALL button in the lobby, or the install icon at the right of the address bar.
3. It now works offline. Updates arrive the next time it's opened online.

**Other ways:**
- **Copy the folder** to any computer and open `index.html`. Everything works except installing; no internet is needed.
- **The claude.ai hosted copy** plays in the browser, including moving between the lobby and the games. Its viewer doesn't allow the offline helper or full screen, so it can't be installed as an app from there.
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

## How the folder is organized

| Path | What it is |
|---|---|
| `index.html` | The Retro Vault lobby: neon sign, a wall of identical boxes (portrait games show as a narrower screen in the middle of the box), a live demo in the selected box, a details strip, keyboard/controller/touch selection, the looping lobby music, install button. Built from `vault-games.js`, so adding a game needs no change here. |
| `controllers.html` | The controller test page: one card per connected controller (buttons, sticks, triggers, rumble, what games see). One self-contained file, works offline. |
| `CLAUDE.md` | Rules for Claude when working on the vault: ground rules, where to edit what, commands, and which docs to update after each kind of change. |
| `.claude/settings.json`, `.claude/hooks/docs_check.py` | The docs hook: after any turn that changed code or content but no documentation, Claude is stopped once and asked to update the docs. |
| `vault-games.js` | **The game list.** One entry per game: folder name (`slug`), title, the classic it plays like and its year, genre, players, screen shape, a one-line pitch, controls for keys/controller/touch, its high-score storage key, colours, the date it was added and its version (filled in by the sync script). |
| `tools/vault-core.js` | **The shared vault core**: one block of code copied into every game (sound, the shared settings record, every controller read separately, the how-to-play controls card and its **?** button, screen fitting, full screen, the vault link, preview mode, the frame clock). Edit it here, then copy it into the games with the sync script's `--core`. |
| `tools/harness.js` | The shared test harness every game's `tests/sim.js` uses, plus the vault-core checks that run in every suite. |
| `tools/browser-check.mjs` | Real-Chrome checks (headless, nothing to install): takes the preview pictures, tests the lobby, and runs every game on emulated phones, a tablet and a desktop. The pages it opens can't see controllers plugged into the computer (only the fake ones a check plugs in), so a real controller left connected can't press anything mid-check. |
| `LATER.md` | Everything deferred, plus the hands-on checklist for real controllers and phones. |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installing the vault as an app and playing offline. `sw.js` keeps a copy of the lobby and every game. Its file list and version are written by the sync script; don't edit them by hand. |
| `.vault-state.json` | Notes for the sync script (a fingerprint of each game), used to warn when a game changed but its own version wasn't bumped. Keep it in git, so the warning works on any copy. |
| `showcase/` | The public showcase's source: its case-study `README.md` (the games table is filled in from `vault-games.js` on export, without the classic each game plays like) and `docs/` pictures (the lobby GIF, all eight games, a phone, the controller page). |
| `tools/export-showcase.py` | Copies the playable files (exactly what `sw.js` lists, plus the offline helpers and `FONT-LICENSE.txt`) and `showcase/` into the showcase repository's folder (default `../retro-vault-arcade`, next to this one), replacing everything there but `.git`. With `--push "message"` it also commits and pushes. Tests, tools, the skill and these docs never go public. |
| `FONT-LICENSE.txt` | The license for the built-in font, **Vault Pixel**: a renamed subset of Press Start 2P under the SIL Open Font License. It must go wherever the vault goes (hosting, copies, git). |
| `.gitignore` | Files git should never save: the Mac's `.DS_Store` folder files, Claude Code's personal `settings.local.json`, Python caches. |
| `games/<game>/` | One folder per game: `index.html` (the whole game), `manifest.webmanifest`, `sw.js`, `icons/`, `preview.png` (its picture in the lobby), `tests/sim.js`, `README.md`. |
| `.claude/skills/arcade-game-builder/` | The skill that builds new games. This is its only copy. |

### How a game links to the lobby
- The lobby opens a game as `games/<game>/index.html#vault`. Seeing `#vault`, the game shows its **VAULT** button and accepts Esc/B as "back". Opened any other way (on its own, or installed alone), the game hides the button.
- Going back opens `index.html#<game>`, so the lobby highlights the game you just played.
- High scores are saved by each game in the browser (`localStorage`, key `<game>-hi`). The lobby reads the same key to show the selected game's **HIGH SCORE** (the game's starting high score until you beat it).
- Settings are shared: one record, `retro-vault-settings`, holds the sound setting (`muted`, `volume`) for the lobby and every game, the lobby music switch (`music`), and which games have already shown their first-time controls card (`seen`, one entry per game). Mute anywhere and everything is muted, including the music, even in another open tab.
- The lobby's live demo opens the selected game as `games/<game>/index.html#preview`: the game plays itself, silent, ignoring controllers, saving nothing and showing only its screen. Only one demo runs at a time; the other boxes show `preview.png`. Systems set to reduce motion get the pictures only.

### Keeping everything in step
After adding a game or changing any file, run:

```
python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py . --test
node tools/browser-check.mjs lobby
```

(`node tools/browser-check.mjs all` runs the lobby, the controller page and the device pass together. If any check fails, the last lines list every failed check by name, so a failure early in a long run can't scroll out of sight.) Every game's test run prints its **seed** first; `SEED=<n> node tests/sim.js` in that game's folder replays that exact run, so a rare failure can be watched again. The sync checks:
- every `vault-games.js` entry has its folder, page, manifest, offline helper and icons
- each game page supports the VAULT back button and uses its listed high-score key
- no game folder is missing from the list
- no game's files changed without its own `sw.js` version being bumped
- every game carries the same vault core as `tools/vault-core.js`, has a preview demo, lists its controls for the how-to-play card, and uses the shared test harness

Then it rewrites the vault's offline file list (the lobby, the controller page and every game, including every preview picture) and version in `sw.js` and updates the games table above. Changed the core? Run it with `--core` to copy `tools/vault-core.js` into every game. After a game changes how it looks, retake its picture with `node tools/browser-check.mjs previews --only <game>`. With `--test` it also runs every game's test suite and records the results in the table. After changing the lobby, the controller page or `tools/`, run it with `--seed` so the skill's starter copies match.

### Keeping the docs alive
Every change updates its documentation in the same turn: this README, `LATER.md`, the game's own README, `CLAUDE.md` or the skill's `SKILL.md`, whichever the change affects. `CLAUDE.md` has the table of which doc covers what. A Claude Code hook enforces it. When you send Claude a message, the hook fingerprints every file. When Claude tries to finish, if code or content changed but no `.md` file did, Claude is stopped once, shown the changed files, and asked to update the docs or say why none need it. Generated files (`sw.js`, `.vault-state.json`, pictures) and the games table above don't count. To see or turn off the hook, type `/hooks` in Claude Code.

---

## Shared conventions

Every game is built from the same template (the skill's `assets/template.html`), so they all share:
- One self-contained `index.html`: pixel-art sprites drawn from text, sounds synthesized with Web Audio, the Vault Pixel font built in (a renamed subset of Press Start 2P, SIL Open Font License: see [FONT-LICENSE.txt](FONT-LICENSE.txt)). No downloads, no build step.
- The shared vault core, copied into each game (never loaded from outside it, so each game still works on its own) and checked by the sync script so all eight copies stay identical.
- A preview demo: under `#preview` the game plays itself for the lobby.
- A cabinet page: a thin marquee strip with VAULT / ? / SOUND / FULL buttons, then the game screen at the largest size that keeps its shape.
- The same controls, controller layout and pause, mute and full-screen keys, and the same how-to-play controls card.
- Title → play → game over → results → title screens, and a high score saved in the browser.
- A headless test suite (`node tests/sim.js`) on the shared harness that runs the real game in Node: a bot plays it for 30 simulated minutes, and the suite checks the screen flow, the controller and the game's signature mechanics. Every suite ends with the same vault-core checks: the shared sound setting, two controllers read separately, the preview demo (plays, keeps playing, scores, saves nothing) and the vault link.
- Original names, art, sound and wording. Only the way the game plays comes from the classic. (Bumper Brawl is an original design rather than one modelled on a single classic. Bumper Brawl and Endzone Rush add a join screen between the title and play. Endzone Rush uses only made-up teams, never real leagues, teams or players.)

## What has been tested

- **Each game:** its own test suite (see the table above and each game's README).
- **The lobby:** `node tools/browser-check.mjs lobby` (headless Chrome). See "Arcade wall and shared core" below.
- **The controller test page:** `node tools/browser-check.mjs controllers` (headless Chrome with fake controllers).
- **Devices:** `node tools/browser-check.mjs devices`: every game, the lobby and the controller page on emulated phones, a tablet and a desktop.

### On GitHub (2026-12-15)
- **Private repository** `austin-klein/retro-vault` holds this whole folder (first commit: version 1, 129 files). **Public showcase** `austin-klein/retro-vault-arcade` holds the playable files, the case-study README and four pictures, exported by `tools/export-showcase.py`. Before it went public, every showcase file was scanned: no personal names, emails or folder paths (only code comments naming the private tools). Its README names no classic games; the lobby's details strip still says what each game plays like. Commits use GitHub's private noreply address, not a personal email.
- **The live site** (https://austin-klein.github.io/retro-vault-arcade/) was checked in headless Chrome over https: all 8 boxes and their pictures show, the font loads, the offline helper installs and keeps all 65 files, Enter opens the selected game from the lobby, and no page errors. Eleven files fetched from the site matched the pushed files byte for byte. A screenshot of the live lobby was looked at.
- **Not checked:** installing from the live site on a real phone, and playing it offline there (now possible: see the hands-on checklist in LATER.md).

### Version 1 clean-up before git (2026-12-15)
- **Font renamed and licensed:** every page carried a trimmed copy of the Press Start 2P font under its own name, which its license reserves for the unchanged font. The built-in copy is now called **Vault Pixel** (only the name changed; a font tool confirmed the letters and character map are identical) and `FONT-LICENSE.txt` carries the original copyright and the full license. All 11 pages (lobby, controller page, 8 games, the new-game template) use the same copy. Screenshots of the lobby, the controller page and Endzone Rush were looked at and match the earlier ones.
- **Endzone Rush:** the ball-possession dot no longer gets cut off at the screen's right edge (see its README).
- **Privacy:** the skill's instructions no longer contain the computer's home-folder path (which included the owner's name); no file in the vault does now.
- **Git ready:** a `.gitignore` (skips the Mac's `.DS_Store` files, which were deleted) and the decision to keep `.vault-state.json` in git.
- **Tests:** every suite passes (580 checks: Starswarm 52, Hivefall 51, Glowbug 84, Lavaleap 73, Bumper Brawl 92, Endzone Rush 84, Shatterwall 55, Cornered 89). `node tools/browser-check.mjs all` now runs 117 checks (lobby 29, controller page 16, devices 72). It failed one check once, in the first of ten full runs today; that run's list of failures had scrolled away, so which check it was is unknown. The nine full runs after it all passed: seven before the font change and two after it, with screenshots, like the run that failed. The browser checks now repeat every failed check's name at the end, so the next one can't be missed.
- **Hosted copy republished** with the changed files and `FONT-LICENSE.txt`. The lobby also got a short search description (a `claude:search` tag) that claude.ai uses to find it; the lobby checks pass with it.
- **Not checked:** the font on a real phone or tablet; nothing played by hand.

### Cornered added (2026-12-14)
- **Cornered**, the eighth game (an original top-down arena shooter for 1–4 players), passes its own 89 checks, 5 runs in a row after the last change (see its README). It joined the lobby: the sync passes with 8 games, and the lobby test passes with it as the eighth box.
- **The device pass** for Cornered passed on phone portrait and landscape, tablet and desktop. Screenshots were looked at: the stick and FIRE/ROLL buttons sit beside the screen in landscape and below it in portrait, and the lobby shows its box and picture.
- **Tuning found by the tests:** the first computer players were far too deadly (rounds between them lasted 1–3 seconds). They now react before their first shot, aim less exactly, wait longer between shots, hold fire just after GO and notice only some bullets (EASY about half, HARD about nine in ten). Bullets were slowed from 190 to 165 px/s. Rounds between computer players now last about 6–12 seconds. The map test also caught three one-tile squeezes (fixed).
- **Endzone Rush test change:** while running every suite, Endzone Rush failed one shared check once, "the preview demo scores points". The demo was playing normally; it had gone 5 minutes without a touchdown or field goal, which happens in about 1 run in 30. The check now counts the demo's arcade score (yards and scores), the same measure every other game uses, and passes.

### Game features batch (2026-12-14)
- **Starswarm:** the stage banner names the wave plan ("STAGE 5" over "ZIGZAG"; mirrored plans end in II).
- **Hivefall:** an end-of-wave tally (accuracy counting up, couriers hit), screen shake when the hive lands, sparkling chips off the crystal shields.
- **Glowbug:** two new gardens (three in all, taking turns every three levels) and cornering (a turn pressed just before a junction cuts the corner).
- **Bumper Brawl:** MAGNET and SHIELD power-ups (six in all), and a **king of the hill** mode for 2–4 players (GAME: HILL on the join screen).
- **Endzone Rush:** kickoffs and kick returns at the start of each half, after every score and in overtime, and punt returns.
- **Repeatable test runs:** the shared harness now draws every random number from one seed (printed at the top of each run), and a new shared check plays the same demo twice from the same seed and gets the same game. Two Shatterwall runs with `SEED=4242` printed identical results.
- **What the repeated runs caught:** each changed suite was run 4–5 times. Computer kick returns went all the way 1 time in 6; tracing them showed coverage players chasing a faster returner from behind and never touching him, so kick coverage now runs 20% faster (tuned on 64 kickoffs per setting: returns now average about 25 yards and touchdowns are rare). In King of the Hill, one run's computer drivers kept falling off FOUR ISLES's tiny middle island; replaying that run from its seed confirmed it, so the mode now skips FOUR ISLES as well as HALO RING.
- **Results:** all seven suites pass: Starswarm 52 checks, Hivefall 51, Glowbug 84, Lavaleap 73, Bumper Brawl 92, Endzone Rush 84, Shatterwall 55. Bumper Brawl and Endzone Rush passed 4 runs in a row after the tuning, Starswarm and Glowbug 4 of 4, Hivefall 3 of 3. `node tools/browser-check.mjs all` passed all 109 checks. Screenshots of every new feature were looked at: Starswarm's wave name, Hivefall's tally and shield sparkles, Glowbug's second and third gardens, Bumper Brawl's title, join screen and hill, and Endzone Rush's kickoff and return. They led to one fix: the score bar now reads KICKOFF during a kickoff.

### Score display fix (2026-12-14)
- **The problem:** in Starswarm, Glowbug and Shatterwall the score was written left-to-right from a fixed spot, so once it reached 5 digits it ran into the centred high score. It is now right-aligned under **1UP** (the classic arcade layout) and grows to the left, toward the screen edge. The starter template had the same layout and is fixed too, so new games start right.
- **A new shared check in every suite** sets a 7-digit score and high score, records every piece of text the game draws on the title screen and in play, and fails if either number overlaps other text or runs off the screen. It failed in exactly those three games before the fix and passes in all seven after it (the other four already kept the numbers apart).
- Screenshots of Starswarm, Glowbug and Shatterwall with 8,765,430 and 9,876,540 were looked at: the two numbers sit apart with a clear gap; a small score sits under 1UP.
- `node tools/browser-check.mjs all` still passes all 109 checks; the three lobby pictures were retaken.

### Shatterwall and the controls card (2026-12-14)
- **Shatterwall**, the seventh game (a brick breaker), passes its own 53 checks (see its README), ran 9 times in a row clean during the build, and joined the lobby: the sync passes with 7 games and 58 offline files, and the lobby test passes with it as the seventh box.
- **Controls card, in every game's suite (7 new shared checks each, 49 in all):** every game lists its controls for keyboard, controller and touch; the card shows by itself on the title the first time a game opens, with every keyboard control; the first key both closes it and starts the game; the next visit opens straight to the title; pausing shows it ("P TO PLAY ON") and resuming hides it; H pauses and shows it during play, and H again plays on; with a controller, Start pauses and the card switches to controller buttons; preview mode never shows it. Each check was shown to fail on deliberately broken code first (a key that didn't close it, a card that ignored the controller, no first-time card, no card on pause, H ignored).
- **`node tools/browser-check.mjs all`: 109 checks pass, twice in a row** (lobby 29, controller page 16, devices 64 with the seventh game).
- **Screenshots looked at:** the card in Shatterwall (first-time, paused, controller and touch versions), Endzone Rush and Bumper Brawl (landscape, the most rows), and Lavaleap on a narrow 360 px phone; the **?** button fits the top bar on phones. They led to a nearly solid card background (the title text showed through) and a two-column layout that never wraps keycaps.
- **Found while checking:** a real Xbox controller connected to this computer was visible to the headless checks, and a press on it launched a game in the middle of a lobby check. The checks now hide real controllers from every page they open.
- **Not checked:** the card on a real phone or tablet, with a real controller, and with a screen reader.

### Lobby music and controller test page (headless Chrome, 2026-12-14)
`node tools/browser-check.mjs all`: 101 checks pass (lobby 29, controller page 16, devices 56).
- **Lobby music:**
  - it starts after the first key press and keeps time (8 sixteenth-note steps a second at 120 BPM)
  - N turns it off and saves `music: false` in the shared settings, and N turns it back on
  - muting silences it while its own switch stays on
  - no console errors
- **Controller page (fake controllers plugged in by the check):**
  - with none connected, it asks for a button press
  - two controllers get a card each, and each new one buzzes once
  - A on controller 1 lights A and FIRE on its card only
  - the d-pad lights up and shows as a move
  - the stick dot moves; past the dead zone it counts as a move, and a small push stays inside it
  - a half-pressed trigger fills half way
  - the RUMBLE button and L1 + R1 each buzz their own controller
  - a non-standard controller is flagged, with its 20 buttons and 6 axes listed and an extra button lighting up
  - unplugging removes only that card
  - nothing scrolls sideways on a phone
  - a short Start + Select press stays on the page, and holding them goes back to the lobby with the same game selected
  - no console errors
- **Lobby ↔ controller page:** C opens it, and Esc comes back to the same game. The offline helper now saves 51 files, including the controller page.
- **Devices:** the controller page with two controllers fits phone portrait and landscape, a tablet and a desktop with no sideways scroll; screenshots looked right.
- **Not checked:** listening to the music (headless Chrome is muted), and the page with real controllers.

### Arcade wall and shared core (headless Chrome, 2026-12-14)
- **Lobby test, 23 checks pass:**
  - one identical box per game, each with its picture
  - the first box plays its live demo; only one demo runs; the demo shows just the game screen
  - Right moves to the next box and its demo takes over; the details strip follows; Down moves a row
  - M mutes, and the game opened next starts muted; unmuting in the game carries back
  - Enter launches with `#vault`; Esc on the game's title returns to the same box
  - the old `retro-vault-muted` key moves into the shared settings
  - a phone-width screen shows 2 boxes a row with no sideways scroll
  - the offline helper caches all 50 files including every picture, and with the server stopped the lobby still opens
  - no console errors
- **Device pass, 52 checks pass:** each of the 6 games on these screens:
  - phone portrait 390 × 844 and landscape 844 × 390
  - tablet 1024 × 768 (touch)
  - desktop 1440 × 900

  Every screen fits the window. Touch buttons show only on touch screens, don't cover the game and are at least 40 px. Nothing scrolls sideways, a tap (or Space) starts the game, and there are no console errors. The lobby passes on all four screens.
- **Preview pictures:** taken from each game's own demo at native size (224 × 288 or 320 × 240), 3–15 KB each.
- **Size:** adding the shared core grew each game by 5–7 KB; the largest (Endzone Rush) is 72 KB.

### Earlier lobby checks (real Chrome window, 2026-12-14, before the arcade wall)

### Retro Vault checks (Chrome, 2026-12-14)
- **Lobby (old cabinet row):** the sign, cabinets, icons and high scores drew correctly; ← → moved the highlight; Enter or a click launched the game; no console errors.
- **Lobby ↔ game:** the game opens with its VAULT button; VAULT or Esc on the title screen returns to the lobby with that game highlighted. Works when served locally and inside the claude.ai viewer.
- **Bigger screen:** in a 1440 × 778 window Hivefall's screen went from about 350 × 450 px to 540 × 695 px, drawn at 5× resolution on a high-density display so pixels stay sharp. Touch buttons are hidden on the desktop.
- **Touch layouts** (touch styles forced on, in phone-sized frames): 390 × 700 portrait has the screen at full width with the buttons below; 844 × 390 landscape has the buttons either side.
- **Offline:** the vault's offline helper saves all 20 files and each game's helper saves its 7. With the server stopped, the lobby opens and a game launches and plays. This found and fixed a bug where each game's helper deleted every other cache on the site.
- **Full screen:** the claude.ai viewer blocks it, so the FULL button hides itself there. It hasn't been tried on a real host yet.
- **Sync script:** `vault_sync.py --test` passes: 6 games, 44 offline files, every test suite passes.
- **Glowbug added (2026-12-13):** the new cabinet launches it, Esc returns to the lobby with it highlighted, and with the server stopped the lobby and Glowbug still play. That check found and fixed a stale-update problem: each offline helper now always asks the server for the page when online, and skips the browser's own cache when saving a new version.
- **Lavaleap added (2026-12-13):** the new cabinet launches it, Esc returns to the lobby with it highlighted, and with the server stopped the lobby, Lavaleap and Glowbug still play. That check found and fixed an offline mix-up: a game's offline helper could find the vault's older saved copy of its page before its own. Every offline helper now looks in its own saved copy first.

- **Bumper Brawl added (2026-12-13):** the new cabinet appears and launches it with the VAULT button showing; the title, join screen (two keyboard players) and a 4-car brawl draw and play correctly; its offline helper saves its 7 files, and with the server stopped the game still opens at the latest version. That check found and fixed a first-frame timing bug that left the screen blank.

- **Endzone Rush added (2026-12-13):** the sixth cabinet appears below the first row and launches the game with the VAULT button showing; the title, join screen, play-call panels, a pass, the 4th-down kick page and a punt draw correctly; Esc goes back to the lobby with it selected; with the server stopped the game opens at its latest version and the lobby still loads.

**Not yet tested** (the hands-on checklist is in [LATER.md](LATER.md)):
- Real controllers: several at once in Bumper Brawl, two in Endzone Rush, one in the lobby and when moving between lobby and games, rumble
- Real phones and tablets (only emulated so far): touch feel, Add to Home Screen, how warm the phone gets with a live demo running
- Installing from a real https host
- The live demo inside the claude.ai viewer (the pictures are the fallback if the viewer blocks it)
- Sound output, including the lobby music (no check can hear it)
- The controller test page with real controllers, and real rumble
- The how-to-play card with a real controller and on a real phone (the **?** button, tap to close)
- Shatterwall played by a person: drag-to-move on a real touch screen, how long walls take, the sounds
- Cornered played by people: aiming by moving on the keyboard, the touch stick, whether NORMAL is a fair default, a real 2–4 player match with controllers
- The new features played by people: King of the Hill with friends, kick returns by hand, Glowbug's cornering feel, the new gardens' difficulty, the new sounds (Hivefall's tally tick, Bumper Brawl's magnet and shield)

## Future ideas

All deferred work and ideas now live in [LATER.md](LATER.md).
