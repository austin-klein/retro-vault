# Contributing to Retro Vault

Retro Vault is open source (MIT), and new games, fixes and ideas are welcome. This guide covers the rules every game follows, how the folder fits together, and the checks a change must pass. The roadmap and open ideas are in [LATER.md](LATER.md).

## Ground rules
- **One light, self-contained HTML file per game.** No build step, no libraries and nothing loaded from the internet: the font is built in, sprites are drawn from text strings and sounds are synthesized with Web Audio. It must work from a double-click (`file://`), any web host, or an install. `npm run build` prints every page's size, readable and minified, and what a player actually downloads.
- **Everything original.** A game can play in a classic genre, but its name, art, sound, music and wording must be new, with no real brands, teams or players, and the game, its README and the game list never name the classic it plays like.
- **Keyboard, controller and touch all work everywhere.** Touch buttons appear only on touch screens, and every game lists its controls for the shared controls card.
- **Every change keeps the checks green** and updates the docs it affects (see "Keeping the docs alive").

## Adding a game
1. Copy the starter template, `.claude/skills/arcade-game-builder/assets/template.html`, into `games/<slug>/index.html`. It already carries the shared vault core, the font, the cabinet page and the test hook. `.claude/skills/arcade-game-builder/SKILL.md` is the full step-by-step guide (it's written for Claude Code, which can follow it to build a game, but it reads fine for people too).
2. Give it `manifest.webmanifest`, `sw.js`, `icons/` (`scripts/make_icons.py` in the skill draws them), a `tests/sim.js` on the shared harness, and a `README.md` in the layout of `references/readme-template.md`.
3. Add its entry to `vault-games.js`, take its lobby picture with `node tools/browser-check.mjs previews --only <slug>`, and run the checks below.

With [Claude Code](https://claude.com/claude-code), ask for "a new Retro Vault game in the style of <a genre>": the `arcade-game-builder` skill does all of the above, and the docs hook keeps the docs current.

## How the folder is organized

| Path | What it is |
|---|---|
| `index.html` | The Retro Vault lobby: neon sign, a wall of identical boxes (portrait games show as a narrower screen in the middle of the box), a live demo in the selected box, the now-playing panel docked to the bottom of the window (`showInfo()`; the page's bottom padding follows its height through `--dock`), keyboard/controller/touch selection, the looping lobby music, install button. Built from `vault-games.js`, so adding a game needs no change here. |
| `controllers.html` | The controller test page: one card per connected controller (buttons, sticks, triggers, rumble, what games see). One self-contained file, works offline. |
| `CLAUDE.md` | Rules for Claude when working on the vault: ground rules, where to edit what, commands, and which docs to update after each kind of change. |
| `.claude/settings.json`, `.claude/hooks/docs_check.py` | The docs hook: after any turn that changed code or content but no documentation, Claude is stopped once and asked to update the docs. |
| `vault-games.js` | **The game list.** One entry per game: folder name (`slug`), title, genre, players, screen shape, a one-line pitch, controls for keys/controller/touch, its high-score storage key, colours, the date it was added and its version (filled in by the sync script). |
| `tools/vault-core.js` | **The shared vault core**: one block of code copied into every game (sound, the shared settings record, every controller read separately, the how-to-play controls card and its **?** button, the volume and reduced-motion settings on that card, screen fitting, full screen, the vault link, preview mode, and the game loop, which keeps every game at the same pace on any screen and recovers from errors). Edit it here, then copy it into the games with the sync script's `--core`. |
| `tools/vault-style.css` | **The shared look**: the cabinet frame copied into every game's styles (the font, the marquee strip and its buttons, the bezel and screen, the touch buttons, the layouts for phones, tablets and desktops), with the list of design tokens each game sets. Edit it here, then copy it into the games with the sync script's `--core`. |
| `tools/harness.js` | The shared test harness every game's `tests/sim.js` uses, plus the vault-core checks that run in every suite, including the same demo at seven screen speeds and 25 games of rough handling. |
| `tools/browser-check.mjs` | Real-Chrome checks (headless, nothing to install): takes the preview pictures and the README's pictures, tests the lobby, runs every game on emulated phones, a tablet and a desktop, makes every game fail on purpose (`recovery`) and times every game on a slowed-down processor (`speed`). The pages it opens can't see controllers plugged into the computer (only the fake ones a check plugs in), so a real controller left connected can't press anything mid-check. |
| `tools/engine-check.mjs`, `tools/webkit-driver.m` | The same short checks in the other browser engines: `webkit` (Safari's engine, on a Mac, through a small window program built with `clang` when it runs) and `firefox`. Nothing to install beyond Firefox itself; a missing engine is skipped and says so. |
| `README.md`, `CONTRIBUTING.md`, `TESTING.md` | The front page; this guide; the test log (where things stand, then a few lines per change; each game's details are in its own README). |
| `LATER.md` | The roadmap: everything deferred, plus the hands-on checklist for real controllers and phones. |
| `LICENSE`, `FONT-LICENSE.txt` | MIT for everything except the font; the SIL Open Font License for the built-in font (see "Licenses" below). |
| `.github/workflows/checks.yml` | The GitHub check that runs on every push and pull request (see "Checks"). |
| `docs/` | Pictures for the README: the lobby GIF, every game, a phone, the controller page. `node tools/browser-check.mjs pictures` remakes all four (the game grid from each game's `preview.png`, so retake those first if a game's look changed). |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. |
| `package.json`, `package-lock.json` | Developer tools only, pinned to exact versions: Prettier (formatting), esbuild (minifying the site) and commitlint (commit messages). `npm install` once; the games and tests never need them. |
| `.commitlintrc.json`, `.githooks/commit-msg` | Commit-message rules (Conventional Commits) and the git hook that checks each message as you commit. `npm install` switches the hook on. |
| `.prettierrc.json`, `.prettierignore` | How code is formatted, and what Prettier leaves alone (the docs, the files the sync writes, the strict-JSON game list). |
| `tools/build-site.mjs` | `npm run build`: copies the vault into `_site/` with every page's code minified, and prints the sizes. The GitHub check publishes `_site/`. |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installing the vault as an app and playing offline. `sw.js` keeps a copy of the lobby and every game. Its file list and version are written by the sync script; don't edit them by hand. |
| `.vault-state.json` | Notes for the sync script (a fingerprint of each game), used to warn when a game changed but its own version wasn't bumped. Keep it in git, so the warning works on any copy. |
| `.gitignore` | Files git should never save: the Mac's `.DS_Store` folder files, Claude Code's personal `settings.local.json`, Python caches, `node_modules/` and the built `_site/`. |
| `games/<game>/` | One folder per game: `index.html` (the whole game), `manifest.webmanifest`, `sw.js`, `icons/`, `preview.png` (its picture in the lobby), `tests/sim.js`, `README.md`. |
| `.claude/skills/arcade-game-builder/` | The skill that builds new games. This is its only copy. |

### How a game links to the lobby
- The lobby opens a game as `games/<game>/index.html#vault`. Seeing `#vault`, the game shows its **VAULT** button and accepts Esc/B as "back". Opened any other way (on its own, or installed alone), the game hides the button.
- Going back opens `index.html#<game>`, so the lobby highlights the game you just played.
- High scores: every game has a **top-5 table with 3-letter initials**, run by the vault core (`VC.scores`) and saved in one browser record, `retro-vault-scores` (`{<game>: [{n: 'ABC', s: 12345}, ...]}`). At game over a game calls `VC.scores.submit(score)` (one-player scores only, except in a co-op game such as Last Outpost, where the whole team shares one score and it counts whatever the crew size; a game left from the pause menu doesn't count). If the score makes the top 5, the core opens the initials box over the game screen a moment later and holds the game still (`VC.dt` returns 0, and key and controller presses go to the box) until the initials are saved and the table has been shown. The game's on-screen high score is `VC.scores.best()`, 0 for a new table. The lobby's now-playing panel shows the top 3 (or NO SCORES YET). The last initials entered are remembered in the shared settings (`initials`). Scores stay on the device and browser they were made on.
- Settings are shared: one record, `retro-vault-settings`, holds the sound setting (`muted`, `volume` from 0 to 1) for the lobby and every game, reduced motion (`calm`; while it's missing, the device's own reduce-motion setting decides), the lobby music switch (`music`), the last initials entered for a high score (`initials`), and which games have already shown their first-time controls card (`seen`, one entry per game). Mute anywhere and everything is muted, including the music, even in another open tab.
- The lobby's live demo opens the selected game as `games/<game>/index.html#preview`: the game plays itself, silent, ignoring controllers, saving nothing and showing only its screen. Only one demo runs at a time; the other boxes show `preview.png`. With reduced motion on, the lobby shows the pictures only.
- **Reduced motion:** games never blink or shake the screen by themselves. They use the core: `VC.blink(clock * 2)` (true and false in turn, always true when calm), `!VC.blink(...)` for a flash that should disappear when calm, and `VC.shake(ctx, px)`. A blink that tells the player something needs a steady stand-in when `VC.calm` is on (a colour, or half see-through). The sync warns about a game that skips these, and every suite checks that the shake stops and blinking text holds still.

## Checks <a id="checks"></a>
After adding a game or changing any file, run these from the vault folder (Python 3 and Node 22 or newer; the browser checks also need Chrome or Chromium):

```
python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py . --test
node tools/browser-check.mjs lobby
```

**Only what changed is retested.** `--test` runs a game's suite only if something its tests depend on changed since that suite last passed: the game's `index.html`, its `tests/sim.js`, or the shared `tools/harness.js`. Change two games and only those two run; change the shared core (which is copied into every page) or the harness and every game runs. The sync prints which suites ran and which were skipped, and keeps each skipped game's last result in the README table. The fingerprints live in `.vault-state.json`. `--test-all` runs every suite anyway, and `--test=<slug>,<slug>` runs just the games you name.

(`node tools/browser-check.mjs all` runs the device pass, the recovery check, the controller page and the lobby together. `speed` runs by itself on a quiet computer, since other work spoils its timing. After a change to the core or the layout, also run `node tools/engine-check.mjs all`. If any check fails, the last lines list every failed check by name, so a failure early in a long run can't scroll out of sight.) Every game's test run prints its **seed** first; `SEED=<n> node tests/sim.js` in that game's folder replays that exact run, so a rare failure can be watched again. A rough-handling failure prints a `ROUGH_SEED=<n>` that replays that one game; `ROUGH=2000 node tests/sim.js` plays 2,000 of them. When a suite fails under the sync (or the GitHub check), the sync prints that run's seed and its failing checks. A check must not depend on luck: if a soak waits for something to happen by chance, let the soak play on until it does (Shatterwall's soak shows how). The sync checks:
- every `vault-games.js` entry has its folder, page, manifest, offline helper and icons
- each game page supports the VAULT back button and uses its listed high-score key
- no game folder is missing from the list
- no game's files changed without its own `sw.js` version being bumped
- every game carries the same vault core as `tools/vault-core.js`, has a preview demo, lists its controls for the how-to-play card, draws its blinks and screen shake through the core, runs its loop through `VC.loop`, and uses the shared test harness

Then it rewrites the vault's offline file list (the lobby, the controller page and every game, including every preview picture) and version in `sw.js` and updates the games table in the README. Changed the core? Run it with `--core` to copy `tools/vault-core.js` into every game. After a game changes how it looks, retake its picture with `node tools/browser-check.mjs previews --only <game>`. With `--test` it also runs the suites of the games that changed and records the results in the table. After changing the lobby, the controller page or `tools/`, run it with `--seed` so the skill's starter copies match.

**The GitHub check** (`.github/workflows/checks.yml`) runs on every push and pull request: the commit-message check (every new commit), the formatting check (`npm run format:check`), the sync with `--test-all --strict` (every suite, every time, and any WARNING fails), a check that the generated `sw.js` and `vault-games.js` were committed, `node tools/browser-check.mjs all` on the pages as they are, then `npm run build` and the same browser checks on the minified copy (`--root _site`). The checks in Safari's engine and Firefox (`tools/engine-check.mjs`) are run by hand on a Mac, not on GitHub: its small, shared Macs are too slow to judge a game fairly. A pull request needs it green. On a push to `main` it then publishes the minified copy to GitHub Pages.

**Readable code, small downloads.** The repository keeps readable, Prettier-formatted code. The site serves a minified copy, about half the size of the formatted page; `npm run build` prints each page's sizes before and after, and the compressed size a player downloads. Minifying keeps comments marked `/*! … */`, such as the font credit at the top of each page's styles.

## Commit messages
Every commit message follows [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, for example `feat(driftfire): add comets`, `fix(sync): skip the built site`, `docs: explain the shared styles`.
- **Types:** `feat` (something new players or contributors can use), `fix` (a bug), `docs`, `style` (formatting only), `refactor` (same behaviour, better code), `perf`, `test`, `build` (tools, packages, the site build), `ci` (the GitHub check), `chore`, `revert`.
- **Scope** (optional): the game's folder name, or `lobby`, `controllers`, `core`, `sync`, `skill`, `tools`.
- **Summary:** lower case, no full stop, up to about 70 characters. Explain the why in the body, wrapped at 100 characters.

commitlint checks it (settings in `.commitlintrc.json`): on your computer when you commit (the `.githooks/commit-msg` hook, switched on by `npm install`), and in the GitHub check for every pushed commit and pull request.

## Keeping the docs alive
Every change updates its documentation in the same turn: the README, `CONTRIBUTING.md`, `TESTING.md`, `LATER.md`, the game's own README, `CLAUDE.md` or the skill's `SKILL.md`, whichever the change affects. `CLAUDE.md` has the table of which doc covers what. A Claude Code hook enforces it. When you send Claude a message, the hook fingerprints every file. When Claude tries to finish, if code or content changed but no `.md` file did, Claude is stopped once, shown the changed files, and asked to update the docs or say why none need it. Generated files (`sw.js`, `.vault-state.json`, pictures) and the README's games table don't count. To see or turn off the hook, type `/hooks` in Claude Code.

## Shared conventions

Every game is built from the same template (the skill's `assets/template.html`), so they all share:
- One self-contained `index.html`: pixel-art sprites drawn from text, sounds synthesized with Web Audio, the Vault Pixel font built in (a renamed subset of Press Start 2P, SIL Open Font License: see [FONT-LICENSE.txt](FONT-LICENSE.txt)). No downloads, no build step.
- The shared vault core, copied into each game (never loaded from outside it, so each game still works on its own) and checked by the sync script so every copy stays identical.
- A preview demo: under `#preview` the game plays itself for the lobby.
- **Shared frame, unique games.** Every game page carries an identical copy of `tools/vault-style.css`, the shared cabinet look (the font, the marquee strip and its buttons, the bezel and screen, the touch buttons, the phone/tablet/desktop layout), so the frame is changed in one place. Each game still looks like itself: right after that block comes the game's own look, with its palette (all 12 design tokens, colours of its own, never another game's) and anything only it has, and everything on the game screen (logo, cast, colours, sounds) is the game's alone. The sync warns if a game misses a token or uses another game's cabinet colours. A game's own look sits in its `index.html` right after `/* ==== END VAULT STYLE ==== */`: a `:root` with its tokens (`--bg`, `--ink`, `--cab`, `--edge`, `--marq`, `--title`, `--shadow`, `--btn`, `--btnS`, `--fire`, `--fireS`, `--focus`; what each one colours is listed at the top of `tools/vault-style.css`), then its extras: a landscape screen size, extra touch buttons (Endzone Rush, Cornered), a different pad layout (Glowbug, Lavaleap). Extras may override the shared frame there, but a change every game should get goes into `tools/vault-style.css`.
- **Code is formatted by Prettier** (settings in `.prettierrc.json`, what it skips in `.prettierignore`): after editing, run `npm run format` (once per computer, `npm install` gets the pinned Prettier and esbuild). The GitHub check fails if anything isn't formatted. Readable code lives in the repository; the public site serves a minified copy that `npm run build` makes (`_site/`), so players still get small downloads.
- A cabinet page: a thin marquee strip with VAULT / ? / SOUND / FULL buttons, then the game screen at the largest size that keeps its shape.
- The same controls, controller layout and pause, mute and full-screen keys, and the same how-to-play controls card.
- **One loop, one pace.** `VC.loop({ step, clear, draw })`: every step moves the game by 1/60 of a second whatever the screen, and `draw` only paints. A game never asks for frames itself. The core skips a step or picture that throws an error, and offers a restart if it keeps happening.
- **A controller that vanishes** (flat battery, pulled cable) pauses the game if somebody was playing with it (the core does this), and gives up its place on a join screen.
- Title → play → game over → results → title screens, and the shared top-5 high-score table (`VC.scores.submit(score)` at game over).
- A headless test suite (`node tests/sim.js`) on the shared harness that runs the real game in Node: a bot plays it for 30 simulated minutes, and the suite checks the screen flow, the controller and the game's signature mechanics. Every suite ends with the same vault-core checks: the shared sound setting, two controllers read separately, the high-score table and initials box (keys, controller, top 5 only, ties, the game held still), the preview demo (plays, keeps playing, scores, saves nothing) and the vault link.
- Original names, art, sound and wording, and no names of real games, makers, brands, leagues, teams or players anywhere: describe a game by its genre. (Bumper Brawl and Cornered are original designs. Bumper Brawl, Endzone Rush, Cornered, Wakeline, Fusefield, Skidway, Fizztag and Last Outpost add a join screen between the title and play. Endzone Rush uses only made-up teams, never real leagues, teams or players.)

## Licenses
- Everything in this repository is under the [MIT License](LICENSE), except the built-in font.
- The font, **Vault Pixel**, is a renamed Latin subset of Press Start 2P under the SIL Open Font License 1.1 ([FONT-LICENSE.txt](FONT-LICENSE.txt)). Keep that file with any copy of the games. If you change fonts, embed only fonts whose license allows it, and rename a subset if its license reserves the original name.
