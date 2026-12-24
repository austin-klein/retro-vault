# Retro Vault: instructions for Claude

An open-source (MIT) arcade of original browser games: a lobby (`index.html`), a controller test page (`controllers.html`) and one folder per game under `games/<slug>/`. [README.md](README.md) is the front page for players; [CONTRIBUTING.md](CONTRIBUTING.md) is the developer guide; [TESTING.md](TESTING.md) is the test log; [LATER.md](LATER.md) is the roadmap and the hands-on checklist.

## Ground rules
- **Every page is one light, self-contained HTML file.** It plays as it is, with no build step, and loads nothing from the internet (the site's minified copy is only a smaller download of the same page): the font is built in, sounds are synthesized with Web Audio and sprites are drawn from text. It must work from a double-click (`file://`), any web host, or an install. The built-in font is **Vault Pixel**, a renamed subset of Press Start 2P; its license, `FONT-LICENSE.txt`, goes wherever the vault goes. Never embed a font under its reserved original name.
- **Everything is original.** Games may play in a classic genre, but names, art, sound, music and wording are new, with no real brands, teams or players. **Never name the classic a game plays like, or its maker**, in the game, its README, `vault-games.js` or any doc meant for players: describe the genre instead (the sync warns if `like`/`likeYear` fields come back).
- **Shared frame, unique games.** Every game page carries an identical copy of `tools/vault-style.css`, the shared cabinet look (the font, the marquee strip and its buttons, the bezel and screen, the touch buttons, the phone/tablet/desktop layout), so the frame is changed in one place. Each game still looks like itself: right after that block comes the game's own look, with its palette (all 12 design tokens, colours of its own, never another game's) and anything only it has, and everything on the game screen (logo, cast, colours, sounds) is the game's alone. The sync warns if a game misses a token or uses another game's cabinet colours.
- **Keyboard, controller and touch all work everywhere.** Touch buttons appear only on touch screens. Every game teaches its controls with the shared controls card (drawn by the vault core from the `controls` rows in its `vaultCore({...})` call: first visit, pause, H or the ? button). A new or changed control means updating those rows too.
- **Shared settings live in one record**, `localStorage['retro-vault-settings']` (`muted`, `volume`, `calm`: reduced motion, `music`, `initials`: the last initials entered, and `seen`: which games have shown their first-time controls card). High scores have their own record, `retro-vault-scores`: a top-5 table with initials per game, kept by the vault core (`VC.scores`). Mute anywhere silences everything.
- **Every game respects reduced motion.** Blinks go through `VC.blink(...)` and screen shake through `VC.shake(...)`; a blink that tells the player something gets a steady stand-in when `VC.calm` is on.
- **Every game runs on the shared loop**, `VC.loop({ step, clear, draw })`, never its own `requestAnimationFrame`: steps are always 1/60 s, so games play the same on every screen, and the core recovers from errors. `draw` only paints; it never changes the game.
- **Code is formatted by Prettier** (settings in `.prettierrc.json`, what it skips in `.prettierignore`): after editing, run `npm run format` (once per computer, `npm install` gets the pinned Prettier and esbuild). The GitHub check fails if anything isn't formatted. Readable code lives in the repository; the public site serves a minified copy that `npm run build` makes (`_site/`), so players still get small downloads.
- **Build new games with the `arcade-game-builder` skill** (`.claude/skills/arcade-game-builder/`, the only copy). Follow its steps, including adding the game to the lobby (step 6b).

## Where things live
| Change | Edit | Then |
|---|---|---|
| Lobby | `index.html` | sync with `--seed`, `browser-check.mjs lobby` |
| Controller test page | `controllers.html` | sync with `--seed`, `browser-check.mjs controllers` |
| Game list | `vault-games.js` (strict JSON between the brackets) | sync |
| Shared code in every game | `tools/vault-core.js`, **never** the copy inside a game | sync with `--core`, bump each game's `sw.js` VERSION, `npm run format`, run its tests |
| Shared look (the cabinet frame) | `tools/vault-style.css`, **never** the copy inside a game | sync with `--core`, bump each game's `sw.js` VERSION, `npm run format`, check the games look right |
| One game's look | the section after `END VAULT STYLE` in its `index.html` (its palette and extras) | as for one game |
| One game | `games/<slug>/index.html` | bump `games/<slug>/sw.js` VERSION, `node tests/sim.js` in its folder, sync |
| Tests / browser checks | `tools/harness.js`, `tools/browser-check.mjs`, `tools/engine-check.mjs` (with `tools/webkit-driver.m`) | sync with `--seed` |
| Offline file list | nothing: the sync script writes `sw.js` FILES and VERSION | |
| Formatting, the minified site | `.prettierrc.json`, `.prettierignore`, `tools/build-site.mjs`, `package.json` (pinned versions) | `npm run format`, `npm run build`, `browser-check.mjs all --root _site` |

## Commands (run from the vault folder)
```
python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py .           # check + rewrite sw.js and the README games table
python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py . --test    # same, and run the suites of games that changed since they last passed
    --test-all  every game's suite     --test=<slug>,<slug>  just those games
    --core  copy tools/vault-core.js into every game     --seed  refresh the skill's starter copies after lobby/tools changes
    --strict  warnings fail too (what the GitHub check runs: --test-all --strict)
node tools/browser-check.mjs lobby|controllers|devices|recovery|speed|previews|all   # headless Chrome checks (--shots <dir>, --only <slug>)
node tools/browser-check.mjs pictures                                          # remake the README's pictures in docs/ after a visible change
cd games/<slug> && node tests/sim.js                                           # one game's suite (prints its seed)
node tools/engine-check.mjs webkit|firefox|all                                 # short checks in Safari's engine (on a Mac) and Firefox
cd games/<slug> && ROUGH=2000 node tests/sim.js                                # 2,000 games of rough handling (ROUGH_SEED=<n> replays one)
cd games/<slug> && SEED=<n> node tests/sim.js                                  # replay that exact run
python3 -m http.server 8790                                                    # play it served locally
npm install                                                                    # once: the pinned Prettier, esbuild and commitlint, and turns on the commit-message hook
npm run format                                                                 # format the code (npm run format:check only checks)
npm run build                                                                  # the minified site in _site/ (what GitHub publishes)
```
Fix every `ERROR` and `WARNING` the sync prints. A change is done when the sync is clean, the affected tests and browser checks pass, and you've looked at the screenshots when something visual changed.

## Keeping the docs alive
This is a living repository: **every change updates its documentation in the same turn.** That means everything a reader would need to know (new features, controls, files, commands, test results, what's still untested), not a changelog.

| If you changed… | Update |
|---|---|
| A feature, control or page players would notice | `README.md`: intro, features, Controls, install. Don't hand-write totals or sizes that drift: the sync keeps each game's check count in the games table, and `npm run build` prints sizes |
| A file, folder, command, convention or check | `CONTRIBUTING.md`: folder table, how things link, Checks, shared conventions |
| Anything tested | `TESTING.md`: a short dated entry at the top of the log (2–4 lines: what was checked, what it found, what wasn't checked), and its "Where things stand" section if that changed. Not a change log: what changed is in git, a game's details in its README |
| Something from LATER.md | Remove it from `LATER.md` (it now lives in the README or CONTRIBUTING); add new deferred ideas and hands-on checks there |
| One game | That game's `README.md` (controls, code map, test results, future ideas) |
| How games are built or synced | `.claude/skills/arcade-game-builder/SKILL.md` (and its `references/` if the README template changes) |
| These rules, commands or the layout | This file |

Write in plain words: the maintainer plays and directs but doesn't read code, and the README is for players. Keep the public docs neutral (no personal details). Say what was checked by hand and what wasn't; never claim a real-device, real-controller or listening check that didn't happen.

**The docs hook:** `.claude/settings.json` runs `.claude/hooks/docs_check.py`. When a prompt arrives it fingerprints every file. When Claude tries to finish, if code or content changed but no `.md` file did, it stops Claude once with the list of changed files and asks for the docs to be updated (or for one line saying why none need it). Generated files (`sw.js`, `.vault-state.json`, pictures) and the README games table don't count. It also reminds you to run the sync when served files changed without `sw.js`, and to use `--seed` when the lobby or `tools/` changed.

## Publishing
- **GitHub:** this folder is the public, open-source repository `austin-klein/retro-vault` (MIT; the font keeps its own license). Commit and push when the user asks. Every push and pull request runs the GitHub check (`.github/workflows/checks.yml`: the sync with `--test --strict`, generated files committed, browser checks; a separate job runs the engine checks and doesn't hold up publishing); keep it green.
- **The playable site** is https://austin-klein.github.io/retro-vault/. On every push to `main`, the GitHub check builds the minified copy (`npm run build`), runs the browser checks on it, and publishes it to GitHub Pages (Pages setting: Source: GitHub Actions). It updates a few minutes after a push, once the check is green; after a change players will see, open it and check it.
- **Never commit** personal details, secrets or `.claude/settings.local.json`. Commits use GitHub's noreply address (set in this repository's git config).
- **Commit messages follow Conventional Commits** (`type(scope): summary`, such as `feat(driftfire): add comets`; types and scopes are listed in CONTRIBUTING.md). commitlint checks them in the `commit-msg` hook and in the GitHub check, so a message that doesn't fit is refused.
- **Memory:** user preferences and decisions go in Claude's memory, not in this file. Facts about the code belong in the docs above.
