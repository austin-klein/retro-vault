# Retro Vault: instructions for Claude

A home arcade of original browser games: a lobby (`index.html`), a controller test page (`controllers.html`) and one folder per game under `games/<slug>/`. [README.md](README.md) is the full guide; [LATER.md](LATER.md) holds deferred work and the hands-on checklist.

## Ground rules
- **Every page is one light, self-contained HTML file.** It has no build step and loads nothing from the internet: the font is built in, sounds are synthesized with Web Audio and sprites are drawn from text. It must work from a double-click (`file://`), any web host, or an install. The built-in font is **Vault Pixel**, a renamed subset of Press Start 2P; its license, `FONT-LICENSE.txt`, goes wherever the vault goes. Never embed a font under its reserved original name.
- **Everything is original.** Games may play like a classic, but names, art, sound, music and wording are new, with no real brands, teams or players.
- **Keyboard, controller and touch all work everywhere.** Touch buttons appear only on touch screens. Every game teaches its controls with the shared controls card (drawn by the vault core from the `controls` rows in its `vaultCore({...})` call: first visit, pause, H or the ? button). A new or changed control means updating those rows too.
- **Shared settings live in one record**, `localStorage['retro-vault-settings']` (`muted`, `volume`, `music`, and `seen`: which games have shown their first-time controls card). Mute anywhere silences everything.
- **Build new games with the `arcade-game-builder` skill** (`.claude/skills/arcade-game-builder/`, the only copy). Follow its steps, including adding the game to the lobby (step 6b).

## Where things live
| Change | Edit | Then |
|---|---|---|
| Lobby | `index.html` | sync with `--seed`, `browser-check.mjs lobby` |
| Controller test page | `controllers.html` | sync with `--seed`, `browser-check.mjs controllers` |
| Game list | `vault-games.js` (strict JSON between the brackets) | sync |
| Shared code in every game | `tools/vault-core.js`, **never** the copy inside a game | sync with `--core`, bump each game's `sw.js` VERSION, run its tests |
| One game | `games/<slug>/index.html` | bump `games/<slug>/sw.js` VERSION, `node tests/sim.js` in its folder, sync |
| Tests / browser checks | `tools/harness.js`, `tools/browser-check.mjs` | sync with `--seed` |
| Offline file list | nothing: the sync script writes `sw.js` FILES and VERSION | |

## Commands (run from the vault folder)
```
python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py .           # check + rewrite sw.js and the README games table
python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py . --test    # same, and run every game's test suite
    --core  copy tools/vault-core.js into every game     --seed  refresh the skill's starter copies after lobby/tools changes
node tools/browser-check.mjs lobby|controllers|devices|previews|all          # headless Chrome checks (--shots <dir>, --only <slug>)
cd games/<slug> && node tests/sim.js                                           # one game's suite (prints its seed)
cd games/<slug> && SEED=<n> node tests/sim.js                                  # replay that exact run
python3 -m http.server 8790                                                    # play it served locally
python3 tools/export-showcase.py --push "what changed"                         # refresh the PUBLIC showcase repo (../retro-vault-arcade)
```
Fix every `ERROR` and `WARNING` the sync prints. A change is done when the sync is clean, the affected tests and browser checks pass, and you've looked at the screenshots when something visual changed.

## Keeping the docs alive
This is a living repository: **every change updates its documentation in the same turn.** That means everything a reader would need to know (new features, controls, files, commands, test results, what's still untested), not a changelog.

| If you changed… | Update |
|---|---|
| A feature, control, page or file anyone would use | `README.md`: intro, Controls table, folder table, "What has been tested" (with the date and the numbers) |
| Something from LATER.md | Remove it from `LATER.md` (it now lives in the README); add new deferred ideas and hands-on checks there |
| One game | That game's `README.md` (controls, code map, test results, future ideas) |
| How games are built or synced | `.claude/skills/arcade-game-builder/SKILL.md` (and its `references/` if the README template changes) |
| These rules, commands or the layout | This file |

Write in plain words for the user, who plays and directs but doesn't read code. Say what was checked by hand and what wasn't; never claim a real-device, real-controller or listening check that didn't happen.

**The docs hook:** `.claude/settings.json` runs `.claude/hooks/docs_check.py`. When a prompt arrives it fingerprints every file. When Claude tries to finish, if code or content changed but no `.md` file did, it stops Claude once with the list of changed files and asks for the docs to be updated (or for one line saying why none need it). Generated files (`sw.js`, `.vault-state.json`, pictures) and the README games table don't count. It also reminds you to run the sync when served files changed without `sw.js`, and to use `--seed` when the lobby or `tools/` changed.

## After changing what players see
- **Hosted copy:** republish the "Retro Vault" claude.ai artifact (see the README's top section and the skill's step 6b for which files go up), and the game's own artifact if one game changed.
- **GitHub:** this folder is the private repo `austin-klein/retro-vault` (commit and push when the user asks). The public showcase `austin-klein/retro-vault-arcade` (also the GitHub Pages site) gets only playable files plus `showcase/`: refresh it with `tools/export-showcase.py --push` once a change is finished and checked. It's public: nothing from `.claude/`, `tools/`, tests or docs goes there, and its README never names the classic games. New game → `showcase/README.md` needs no edit (the games table is generated), but update its numbers (checks, sizes) if they changed, and retake `showcase/docs/` pictures when the lobby changes a lot.
- **Memory:** user preferences and decisions go in Claude's memory, not in this file. Facts about the code belong in the docs above.
