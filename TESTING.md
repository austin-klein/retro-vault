# What has been tested

The test log for Retro Vault, newest first. How the checks work and how to run them is in [CONTRIBUTING.md](CONTRIBUTING.md#checks); the hands-on checklist (real controllers, real phones, listening) is in [LATER.md](LATER.md).

## The checks
- **Each game:** its own test suite (see the games table in the [README](README.md) and each game's README).
- **The lobby:** `node tools/browser-check.mjs lobby` (headless Chrome). See "Arcade wall and shared core" below.
- **The controller test page:** `node tools/browser-check.mjs controllers` (headless Chrome with fake controllers).
- **Devices:** `node tools/browser-check.mjs devices`: every game, the lobby and the controller page on emulated phones, a tablet and a desktop.

## Log

### Fizztag, the thirteenth game (2026-12-17)
- **Fizztag** (an original hot-potato tag party game for 1–4 players: Jellybobs pass a shaken-up fizz bottle by bumping into each other; whoever holds it when it pops is out, and a new, shorter bottle goes to someone still in; a dash on a cooldown, ZIP and BUBBLE pick-ups, three arenas, a 1-player ladder of matches against computer players, and a join screen for 2–4 players with computer players filling empty corners) passes its own **102 checks**, 7 full runs with different seeds on the final version. Details in its README. It was first suggested as "Hot Fuse" and renamed so it isn't confused with Fusefield.
- **Checks confirmed to catch bugs:** the arenas check failed on the first BOARDWALK, which had a one-tile pocket inside its side benches (redrawn with a centre bar); purpose-broken copies with no "can't pass straight back" rule, a pop that knocks nobody out, and a BUBBLE that never blocks each failed their checks as they should.
- **Tuning from the measurements:** with the holder 12% faster, four computer players passed each bottle only about 1.8 times, the first pass after about 6 s; the holder is now 20% faster and dashes from a little further away (about 2.2 passes a bottle, the first after about 5 s, the 1-second shake-up included). Rounds last a median of 25–34 s.
- **Test set-ups fixed on the way** (the game was right): the unplug check compared positions exactly while the player was still coasting to a stop, and the new-bottle check read the timer up to 0.3 s after the bottle was handed out.
- **All suites:** 1,091 checks across the thirteen games (the 989 before, plus Fizztag's 102). The sync ran only Fizztag's suite (the twelve others were unchanged since they last passed).
- **Browser checks:** the preview picture (taken from the demo, looked at), `node tools/browser-check.mjs lobby` (all pass, thirteen boxes, 100 files kept offline), the device pass for Fizztag (phone upright and on its side, tablet, desktop), and the full `browser-check.mjs all` run (all 161 pass). Screenshots looked at: the preview, the phone upright and on its side, the desktop, and the app icon.
- **Size:** 135 KB of readable code; about 28.5 KB to download once minified (measured directly, as for Wakeline).
- **Not checked:** Fizztag played by people (speeds, the dash, whether the hidden timer feels fair), real controllers and the analog stick, a real phone with the touch stick, sound, entering initials in this game in a real browser, and installing it from the site.

### Skidway, the twelfth game (2026-12-16)
- **Skidway** (an original top-down micro racer for 1–4 players: tiny cars slide round four single-screen circuits, with grass that slows you, oil slicks, boost pads, tyre barriers you bounce off and cars that bump; bolts on the track upgrade your car's top speed, grip and acceleration; a 1-player series where you must qualify race after race, with passes for a retry, and a 2–4 player cup with computer drivers filling empty places) passes its own **97 checks**, 8 full runs with different seeds on the final version. Details in its README.
- **Checks confirmed to catch bugs:** three signature checks were run against purpose-broken copies (tyres that never slide, a lap counter that lets a car skip ahead, barriers you can drive through) and failed as they should.
- **Tracks checked before the game was written:** each circuit's separate parts are at least 48 pixels apart (closest: HARBOR HAIRPIN, 51), so no car can jump across, and every track fits under the score strip; HARBOR HAIRPIN's hairpin was spread out and SNAKE RUN redrawn to get there. The tracks test now checks this, and that all the road and grass is connected.
- **Tuning from the measurements:** at first a sharp computer driver lapped only half a second faster than a weak one, because sharper drivers also braked harder for bends, so the series barely got harder. Sharper drivers now drive faster and brake less (a 0.9 driver laps about 2.5 s faster than a 0.3 one on every track), and in the series the rival cars get upgrades of their own every two races. Before that the test bot won every race for 30 minutes (33 races); now it reaches race 8–9, where only a win goes through, and games last about 10 minutes. Races last 43–59 s (median about 50 s). The bolts got a dark outline after the first screenshots, as they were hard to see on the road.
- **Test set-ups fixed on the way** (the game was right): the first grass and top-speed checks started too close to a bend; the drift check now measures how fast a slide dies away instead of a fixed value; "frozen" computer cars in the tests were skipped entirely, so a bumped car never moved; they now take no input but still roll and get shoved.
- **All suites:** 989 checks across the twelve games (the 892 before, plus Skidway's 97). The sync ran only Skidway's suite (the eleven others were unchanged since they last passed).
- **Browser checks:** the preview picture (taken from the demo, looked at), `node tools/browser-check.mjs lobby` (all pass, twelve boxes, 93 files kept offline), and the device pass for Skidway (8 checks: phone upright and on its side, tablet, desktop). Screenshots looked at: the title over its background race, the join screen with two keyboard players, the race banner and start lights, the phone on its side, and the icon (the tyres were lightened to show on the dark background). The full `browser-check.mjs all` run wasn't repeated locally (155 checks with the new game); the GitHub check runs it on the push.
- **Size:** 137 KB of readable code; about 29 KB to download once minified (measured directly, as for Wakeline).
- **Not checked:** Skidway played by people (speed, steering, sliding, the series' pace), real controllers and analog steering on a real stick, a real phone, sound (the engine note especially), entering initials in this game in a real browser, and installing it from the site.

### Fusefield, the eleventh game (2026-12-16)
- **Fusefield** (an original bomb-maze battle for 1–4 players: Fuselings drop fuse orbs that burst in a firework cross, break crates, set off other orbs and knock out anyone in the flames; crates hide power-ups for more orbs, longer blasts and speed; the last one standing wins the round, and after 70 seconds firework strikes land near the players; a 1-player ladder of matches against computer players, and a join screen for 2–4 players with computer players filling empty corners) passes its own **106 checks**, 7 full runs in a row with different seeds on the final version, and about 30 more during the build. Details in its README.
- **Checks confirmed to catch bugs:** three signature checks were run against purpose-broken copies (no chain reactions, blasts that run on past crates, a power-up burned by a second blast right behind the one that uncovered it) and failed as they should. The last needed a new check: the first power-up test passed without the rule, because the blast that breaks a crate always stops there.
- **Fixed on the way:** slower computer players only counted down their thinking delay while standing still, so once walking they kept going the same way, even into their own blast (many knockouts in the first 15 seconds of a round); and nothing pulled a computer player toward a rival far away, so a HARD player alone with an idle player in an open yard sometimes took a minute or never got there (now about 8 seconds). The soak bot only pressed drop while standing still and so barely dropped; it now drops mid-step as a player would. Several test set-ups were wrong while the game was right (players finish the step they've started, so letting go on arrival carries them a tile further; the score table stores entries as `{n, s}`; one check started beside a stone post).
- **Tuning from the measurements:** the finale moved from 75 to 70 seconds and its strikes speed up faster (down to one every 0.3 s), so rounds with a very careful player still end; the lobby preview's rounds last a median of about 62 s, and the test bot's (which dodges perfectly) 72–78 s. Computer players knock themselves out 0–4 times in about 300 orbs.
- **All suites:** 892 checks across the eleven games (the 786 before, plus Fusefield's 106). The sync ran only Fusefield's suite (the ten others were unchanged since they last passed).
- **Browser checks:** the preview picture (taken from the demo, looked at), `node tools/browser-check.mjs lobby` (all pass, eleven boxes, 86 files kept offline), and the device pass for Fusefield (8 checks: phone upright and on its side, tablet, desktop). Screenshots looked at: the title over its background round, the controls card, the join screen with one and two keyboard players, blasts and pop-ups in the preview, the desktop and the phone on its side; the orb icon on the side panels was lightened after the first look. The full `browser-check.mjs all` run wasn't repeated locally (146 checks with the new game); the GitHub check runs it on the push.
- **Size:** 129 KB of readable code; about 27 KB to download once minified (measured directly, as for Wakeline).
- **Not checked:** Fusefield played by people (walking speed, the fuse, tile-to-tile walking, a fair first match), real controllers, a real phone, sound, entering initials in this game in a real browser, and installing it from the site.

### Wakeline, the tenth game (2026-12-16)
- **Wakeline** (an original light-trail duel for 1–4 players: every rider leaves a solid wake, touch any wall and you crash, the last rider moving wins the round; boost, grinding beside wakes, charge cells, wakes that dissolve when their rider crashes, a 1-player ladder of matches against computer riders, and a join screen for 2–4 players with computer riders filling empty slots) passes its own **71 checks**, 12 full runs with different seeds (the last 6 after the final change to the tests). Details in its README.
- **Checks confirmed to catch bugs:** three of its signature checks were run against purpose-broken copies (turning straight back allowed, no head-on rule, wakes that never dissolve) and failed as they should. The head-on check passed without the rule at first, because the two riders then crash into each other's wake one step later with the same result; it now also checks that neither enters the shared cell.
- **Two test set-ups fixed on the way** (the game was right): the own-wake check turned before the rider had laid any wake, and the draw check started its clock during the 3-2-1 countdown. The charge-cell check was moved to a clear lane after a broken-copy run showed an early crash could end the round before a charge cell appeared.
- **Tuning from the measurements:** the computer riders first turned about one cell in four in open floor (too twitchy); the random part of their choice was cut so they now turn every couple of seconds, and the pull toward charge cells and rivals was raised so it decides between equally safe turns. Rounds between computer riders last a median of about 40 s; in a race of four skill levels the sharpest won most and EASY never won.
- **All suites:** 786 checks across the ten games (the 715 before, plus Wakeline's 71). The sync ran only Wakeline's suite (the nine others were unchanged since they last passed).
- **Browser checks:** the preview picture (taken from the demo, looked at), `node tools/browser-check.mjs lobby` (all pass, ten boxes, 79 files kept offline), and the device pass for Wakeline (8 checks: phone upright and on its side, tablet, desktop). Screenshots looked at: the title over its background round, the controls card, the join screen with two keyboard players, a 4-rider match on fast forward, and the phone layouts. The full `browser-check.mjs all` run wasn't repeated locally (137 checks with the new game); the GitHub check runs it on the push.
- **Size:** 118 KB of readable code; about 26 KB to download once minified (measured directly: the site build only copies files git tracks, so it picks Wakeline up after the commit).
- **Not checked:** Wakeline played by people (speed, the U-turn feel, a fair first match), real controllers, a real phone (the arrow buttons and swiping), sound, entering initials in this game in a real browser, and installing it from the site.

### High-score tables with initials (2026-12-16)
- **What changed:** every game has a top-5 table with 3-letter initials, run by the vault core (`VC.scores`) and saved in one browser record, `retro-vault-scores`, which the lobby's now-playing panel also reads (top three, or NO SCORES YET; just the best score on a phone). A top-5 score at game over opens the initials box over the game screen in the game's own colours: type the letters or use up/down (keyboard or controller), or tap the arrows and OK. Then the table shows. Only one-player scores count, a game left from the pause menu doesn't, and the last initials are remembered. Every table started empty and the old `<game>-hi` scores were dropped (the maintainer's choice), so each game's high score starts at 0. `hiKey`/`hiDefault` left `vault-games.js`; the sync now warns if they come back or a game still has `HI_KEY`/`saveHi`. Each game changed in about three lines; every `sw.js` VERSION was bumped.
- **Checked:** all nine suites pass, **715 checks** (Starswarm 60, Hivefall 59, Glowbug 92, Lavaleap 81, Bumper Brawl 100, Endzone Rush 92, Shatterwall 63, Cornered 97, Driftfire 71), eight new shared checks in each: a new table is empty; the box opens a moment after a top-5 score; keys enter initials and the game never sees those presses; Enter saves and remembers them; a press closes the table and the game carries on; a controller enters them; only the top 5 are kept and a tie goes below the older score; and the game's own tests hand game overs to the table. Removing the key-blocking line made two of them fail. The harness enters initials by itself for the older tests (`initials: 'manual'` turns that off). Lobby browser check 33 (two new: NO SCORES YET, and the top three with initials). Device pass for the lobby and Driftfire. Screenshots in real Chrome of the box in Starswarm (desktop), Cornered (the table) and Glowbug (phone), and of the lobby panel on desktop and phone.
- **Two test fixes on the way:** Cornered's soak check read only the game in progress when the soak ended and failed once when that game had just started; it now uses the bot's best game. The new "game overs reach the table" check first counted only scores that made the top 5, which Endzone Rush's bot sometimes never does in 30 minutes (it doesn't lose); it now counts every game over handed to the table.
- **Not checked:** a real person entering initials on a real keyboard, controller or phone, sound, and the box in the other six games (the same shared code and style, in their own colours).

### The lobby's now-playing panel (2026-12-16)
- **What changed:** the details strip under the wall of games (small 8–9 px text, below the fold on a 1280×720 screen with nine games) is now a panel docked to the bottom of the window, in the selected game's colours: name, genre and a two-line description, then players, high score, how to play (one line per control) and a PLAY button. The version number is gone, and ENTER/A PLAY moved from the footer hints onto the panel. Medium screens put the stats under the name; a phone on its side gets one slim line, and a phone held upright gets the name over players and high score with PLAY beside them.
- **Checked:** the lobby browser check (31, two of them new: the panel stays docked with its PLAY button, and the last game scrolls clear of it and shows in it) and the device pass for the lobby and Starswarm; screenshots looked over at 1280×720, 1440×900, 820×1000, a phone upright and on its side, and a tablet. Sync and formatting clean.
- **Not checked:** the game suites (no game changed), the full device pass for every game, and a real phone or real mouse hover; that's for the maintainer's look before committing.

### Shared style, unique games (2026-12-15)
- **What changed:** the cabinet frame every game shared by copy-and-paste (about 270 lines of styles each, from the template) is now `tools/vault-style.css`, copied into every game between `VAULT STYLE` markers like the core. Each game keeps its own look right after it: its 12 design tokens and its extras (landscape screen size for Bumper Brawl, Endzone Rush and Cornered; Endzone Rush's two action buttons; Cornered's stick and FIRE/ROLL buttons; Glowbug's and Lavaleap's centred pad; Shatterwall's smaller LAUNCH label). Every game's `sw.js` VERSION was bumped.
- **Checked:** the sync is clean (every copy matches, every game sets all 12 tokens, no two games share cabinet colours), and it reported an error when one game's copy was edited on purpose. A rule-by-rule comparison of each game's final styles, before and after: eight games are identical; Cornered only gains shared rules for the arrow pad and FIRE button it doesn't have (its stick container gets grid settings it ignores, because it's shown as a block), and no value it uses changed. Formatting check passes.
- **Checked by eye:** the maintainer looked over the games after the change and they look right. The test suites and browser checks were not run locally for this change; the GitHub check runs all of them on the push.

### Commit messages checked (2026-12-15)
- **commitlint 21.3.0** with the Conventional Commits rules (`.commitlintrc.json`): the `commit-msg` hook in `.githooks/` (switched on by `npm install`) refused a message with no type ("Bad message": 2 problems) and accepted `feat: test`. `npm run lint:commits` passes on the unpushed commits; the one unpushed commit with an older-style message was reworded first (nothing pushed was changed). The GitHub check now lints every new commit on push and in pull requests (not yet run on GitHub).

### Changed-only testing and readable code (2026-12-15)
- **Changed-only testing:** `vault_sync.py --test` now runs a game's suite only when its `index.html`, its `tests/sim.js` or the shared `tools/harness.js` changed since that suite last passed. Tried three ways: after formatting (every page changed) it ran all 9 suites; straight after, it ran none (0.1 seconds); with one line added to Hivefall's test file, it ran only Hivefall. `--test-all` runs every suite and is what the GitHub check now uses; `--test=<slug>,<slug>` runs just those games.
- **Readable code:** the whole repository's code (every page's markup, scripts and styles, the test suites, `tools/`, the skill's template) is formatted by Prettier 3.10.3 with the settings in `.prettierrc.json`, pinned in `package.json` with esbuild 0.28.2. No behaviour was changed by hand. The sync now compares each game's copy of the core and its other code snippets ignoring spacing, so formatting can't trip them. Every game's `sw.js` VERSION was bumped.
- **Minified site:** `npm run build` (`tools/build-site.mjs`) makes `_site/` with every page's scripts and styles minified by esbuild; the font credit comment is kept. Measured download sizes (compressed, as GitHub Pages sends them) for the 9 games: 249 KB for the original compact code, 271 KB formatted, 211 KB minified (19.6–29.7 KB per game). GitHub now publishes `_site/` after the checks pass.
- **After formatting:** every suite passes (643 checks). `node tools/browser-check.mjs all --root _site` passes all 125 checks on the minified copy (two runs), and all 125 pass on the formatted pages as they are. The preview pictures were not retaken (the games behave the same).
- **Not checked:** playing the formatted or minified games by hand in a real browser (the automated checks cover starting, playing, the demos and the device layouts); the new publishing workflow on GitHub (it runs on the next push, after the Pages setting is switched to GitHub Actions).

### Driftfire, the ninth game (2026-12-15)
- **Driftfire** (an original survival space shooter: fly in all four directions through endless rocks and enemy ships, grab shield, rapid-fire, multi-shot and repair capsules, last as long as you can) passes its own 63 checks, 5 runs in a row plus several more during the build. Two of its new checks were confirmed to fail on purpose-broken code. Details in its README.
- **Tuning from the tests:** the first version was far too easy at the top and far too generous with power-ups (the bot survived 30 minutes to level 46 and lost 1 hull point, and was shielded half the time). After tuning, the bot (re-planning every 8 frames, noticing bullets only when close) lasts 11–15 minutes, levels 17–24, and power-ups come about 2.4 a minute.
- **All suites:** the strict sync with every suite passes: 643 checks (the 580 before, plus Driftfire's 63).
- **Browser checks:** `node tools/browser-check.mjs all` passes all 125 checks (8 more device checks for the new game), two full runs, plus the lobby checks on their own after the fix below. Screenshots looked at: Driftfire's preview picture, title, controls card, phone and desktop layouts, and levels 6 and 9 in play; the new `docs/games.png` with all nine games.
- **The rare browser-check failure, found:** the lobby check "the music starts after the first key press and keeps time" failed once in this session (4 notes counted in a second instead of 6 or more). It was measuring right after an arrow key, while the lobby loads the next game's live demo; that load can stall the page, and the music skips ahead after a stall rather than playing a burst of late notes. The check now waits for the demo to load and counts over 2 seconds (16 notes expected, 12 required). It has passed in every run since.
- **Game READMEs:** the eight older game READMEs still linked to the retired claude.ai copies ("private to you"); they now link to the public site.
- **Not checked:** Driftfire played by a person (difficulty for people, especially levels 1–8, and how it feels), on a real phone, with a real controller, or with sound. `docs/lobby.gif` still shows the lobby with eight games.

### Open source on GitHub (2026-12-15)
- **Open source:** the repository `austin-klein/retro-vault` is public under the MIT License (the font keeps its SIL Open Font License), with a player-facing README, `CONTRIBUTING.md` for developers and this test log. Before it went public, every file and the whole git history were scanned: no personal names, emails or folder paths, and every commit uses GitHub's noreply address.
- **No more "plays like":** the lobby's details strip shows the genre where it named the classic (a screenshot of the strip was looked at: "STARSWARM · FORMATION SHOOTER", with the genre no longer repeated in the tags), `vault-games.js` dropped its `like`/`likeYear` fields, the README games table shows each game's pitch instead, and the game READMEs describe their genre. The sync now warns if those fields come back. No game, README or player-facing page names a classic game or its maker.
- **The GitHub check** (`.github/workflows/checks.yml`) runs on every push and pull request: the sync with `--test --strict` (warnings fail too), a check that generated files were committed, and the browser checks (with `--no-sandbox`, which GitHub's Linux machines need).
- **Locally:** the strict sync with every suite passes (580 checks, same counts as before), and `node tools/browser-check.mjs all` passes all 117 checks.
- **Live:** the repository is public and GitHub shows its license as MIT. GitHub Pages serves the site at https://austin-klein.github.io/retro-vault/. In headless Chrome over https: all 8 boxes and pictures, the font loads, the offline helper keeps all 65 files, Enter opens a game, no page errors. Six files fetched from the site matched the repository byte for byte.
- **The GitHub check's first runs:** one passed every step (strict sync with all suites, generated files, browser checks). The other failed one Shatterwall check by bad luck. Running Shatterwall's suite 300 times with fixed seeds found 2 such runs: a bot that never lost in 30 minutes, and a run with no triple spark. The soak now plays on until both have happened (see Shatterwall's README), and both seeds pass. The sync now prints a failing suite's seed and failed checks, so any later failure can be replayed.
- **Other suites, the same way (stopped early to spare the computer):** Starswarm, Hivefall, Glowbug and Lavaleap 60 seeded runs each and Bumper Brawl 32, with no failures. Endzone Rush and Cornered weren't swept.
- **Not checked:** the site on a real phone; nothing played by hand.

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
