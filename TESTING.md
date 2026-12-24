# What has been tested

The honest record of what has been checked, and what hasn't. The top section is where things stand now; the log below keeps a few lines per change, newest first. Each game's own README has its detailed test results; what changed in each step is in the git history. How the checks work and how to run them is in [CONTRIBUTING.md](CONTRIBUTING.md#checks); the hands-on checklist (real controllers, real phones, listening) is in [LATER.md](LATER.md).

## Where things stand (2026-12-24)

**Checked automatically on every push** (the GitHub check):

- Every game's own test suite: a bot plays it for 30 simulated minutes, plus the shared core checks (sound setting, controllers read separately, rumble, the controls card, high scores, volume and reduced motion, score text that never overlaps, preview mode, repeatable seeds, the same game at seven screen speeds, recovery from errors, vanished controllers, 25 games of rough handling). The README's games table has each game's count.
- The lobby, the controller test page (with fake controllers), offline play, and every game on emulated phones, a tablet and a desktop, in headless Chrome, on the pages as they are and on the minified site.

**Checked automatically, but only when run on a Mac:** short checks of every game, the lobby and the controller page in Safari's engine and Firefox (`tools/engine-check.mjs`; both last passed on 2026-12-24).

**Checked by hand:**

- One real controller in several games against the computer (the maintainer, 2026-12-18): works well, the button mapping feels right. Rumble sometimes stayed on; fixed the same day, and that fix still needs a recheck on the real controller.
- Last Outpost played in three sessions by the maintainer, which led to its pacing changes (2026-12-17).
- The games looked over by the maintainer after the shared-style change (2026-12-15).
- The live site in headless Chrome over https (2026-12-15); the lobby and games in a real Chrome window and in the claude.ai viewer (2026-12-14).

**Never checked yet:**

- A real 120 or 144 Hz screen, and a really slow computer or phone.
- Two or more real controllers at once, in any game.
- Real phones and tablets: touch feel, Add to Home Screen, offline in airplane mode, how warm a phone gets with a live demo.
- Listening: every game's sounds and the lobby music (no check can hear them).
- Reduced motion and the volume slider used by people, on a real phone or with a real controller.
- Full screen on the real site; a real person entering initials.
- Most games played by people for pace and fairness (the questions per game are in LATER.md).

## Log

### A sounder core: pace, recovery, other browsers, rough handling, speed (2026-12-24)

- **Pace:** before, a screen drawing 20 pictures a second played every game at about two-thirds speed. Now one seeded demo ends up identical, to the last number, at 15, 30, 60, 75, 120, 144 and 240.
- **Recovery:** every game was made to fail on purpose (phone and desktop): short faults are skipped, and a lasting one shows a box that fits and restarts. Purpose-broken copies of the loop fail the checks.
- **Safari's engine** (WebKit on a Mac, not an iPhone): all 14 games, the lobby and the controller page pass. It found the controls card cut off in small windows with a keyboard (Endzone Rush, Cornered, Last Outpost); the card now shrinks to fit.
- **Firefox** (162, on a Mac): all 14 games, the lobby and the controller page pass, on the pages as they are and on the minified site.
- **Rough handling:** 28,000 random games (2,000 each) with no failure. Writing it found that a vanished controller kept its seat on the join screens and didn't pause play; both fixed.
- **Speed:** with the processor slowed 6 times and no graphics chip, Wakeline took 33.5 ms a picture (16.7 is the limit), Skidway 18, Fusefield 16 and Lavaleap 15.4. Painting their layers together brought them to 9.5, 9.5, 9.9 and 14.5, with the pictures compared pixel by pixel. All 14 are now under the limit.
- **On GitHub:** the engine checks failed there because of the machines, not the games (its Mac managed 4 to 42 pictures a second with four pages open, and Firefox's music never started), so they stay local.
- **Not checked:** real phones, real controllers, real fast screens.

### Reduced motion and the volume slider (2026-12-23)

- **Checked:** five new shared checks in every suite (keys and a controller set both from the controls card, the device's own setting is followed, no shake and no blinking text when reduced); all 14 suites pass. New browser checks: the lobby's keys and slider, and in every game on four screen sizes that the card still fits and its slider and button work without closing it. Screenshots of the card, the lobby and some reduced-motion demos were looked at.
- **Found:** the controller page check can fail when several browser checks run at once; alone it passes, on this version and the one before.
- **Not checked:** the automated check covers shake and text; blinking pictures were changed one by one but only partly looked at in play. Also no real phone, real controller or listening.

### Rumble no longer gets stuck (2026-12-18)

- **Found by hand:** with one real controller, rumble sometimes stayed on after a buzz. Likely cause: games can ask for a buzz every frame, and some controllers miss the final stop; leaving a page mid-buzz can skip it too.
- **Fix (shared core, all 14 games):** a buzz no stronger than the one running is skipped, every buzz ends with an explicit stop, and leaving or hiding the page stops all rumble.
- **Checked:** two new shared checks in every suite (asked every frame for a second: 12 buzzes one after another, then a stop; a stronger buzz takes over and leaving stops it). All 14 suites and `browser-check.mjs all` pass.
- **Not checked:** the fix on a real controller.

### README pictures by one command; fewer hand-kept numbers (2026-12-18)

- **Checked:** `browser-check.mjs pictures` remakes all four README pictures; all were looked at, and the lobby GIF was decoded frame by frame. The lobby and controller checks pass.
- **Not checked:** how the GIF looks on GitHub until the next push.

### Last Outpost tuning, three rounds (2026-12-17)

- **Checked:** after each of the maintainer's play sessions (build time and pods; regroups, unlocks and gentler waves 11–14; alerts, bonuses, new defenses and bosses; the armory and more scrap), its suite passed 6–8 runs in a row and caught purpose-broken copies of each addition. A full computer crew was measured over 7–12 games each round (now median wave 25), with screenshots looked at.
- **Fixed on the way:** the soak counted each game over twice while the initials box held the clock still.
- **Not checked:** how the pacing, unlocks, bosses and new sounds feel to people; picking a card on a real controller or phone.

### Last Outpost, the fourteenth game (2026-12-17)

- **Checked:** its suite passed 9 full runs with different seeds; purpose-broken copies (walls that don't stop creatures, no teamwork, no reviving) failed as they should. Browser checks pass on every screen.
- **Fixed on the way:** a SPITTER could spit from just off the screen, so a wave never ended; holding WORK chained into paid jobs by accident.
- **Not checked:** people playing it, real controllers, a real phone, sound.

### Fizztag, Skidway, Fusefield and Wakeline, games ten to thirteen (2026-12-16 and 17)

- **Checked:** each suite passed 7–12 full runs with different seeds, and purpose-broken copies of each game's signature rules failed as they should. Computer players were tuned from measurements (round lengths, how sharp each level is). Each game's details are in its README.
- **Not checked:** people playing them, real controllers (Skidway's analog steering especially), real phones, sound.

### High-score tables with initials (2026-12-16)

- **Checked:** eight new shared checks in every suite (the box opens after a top-5 score, keys and controllers enter initials, the game never sees those presses, only the top 5 are kept). The lobby panel shows the top three. Screenshots in real Chrome of the box on desktop and phone.
- **Not checked:** a real person entering initials on a keyboard, controller or phone.

### The lobby's now-playing panel (2026-12-16)

- **Checked:** the lobby browser check (two new checks) and screenshots at six screen sizes, phones included.
- **Not checked:** a real phone or real mouse hover.

### Shared style, unique games (2026-12-15)

- **Checked:** the sync catches an edited copy of the shared style; a rule-by-rule comparison showed no game's look changed. The maintainer looked over the games afterwards.

### Commit messages, changed-only testing, readable code (2026-12-15)

- **Checked:** the commit-message hook refuses a message with no type. The sync reruns only the suites whose game or tests changed. After Prettier formatting and minifying, every suite and every browser check passes on both copies.

### Driftfire, the ninth game (2026-12-15)

- **Checked:** its suite passed 5 runs in a row; the first version was far too easy and was tuned until the bot lasts 11–15 minutes.
- **Fixed on the way:** a rare lobby-music check failure: it measured while the next game's demo was loading, which can stall the page. It now waits for the demo.
- **Not checked:** people playing it, a real phone, sound.

### Open source on GitHub (2026-12-15)

- **Checked:** every file and the whole git history scanned for personal details before going public; no page names a classic game. The live site works over https, and files fetched from it match the repository byte for byte.
- **Fixed on the way:** a Shatterwall check that could fail by luck (found by running its suite 300 times with fixed seeds). The sync now prints a failing suite's seed.

### Version 1 clean-up (2026-12-15)

- **Checked:** the built-in font renamed to Vault Pixel; a font tool confirmed only the name changed. Every suite and browser check passes. The browser checks now repeat every failed check's name at the end.

### Cornered, game features and the score display (2026-12-14)

- **Checked:** Cornered's suite passed 5 runs in a row; its computer players were far too deadly at first and were tuned. New features in five games were looked at in screenshots. A new shared check catches score text overlapping other text; it failed in three games before their fix.
- **Fixed on the way:** computer kick returns in Endzone Rush scored too often; FOUR ISLES was dropped from King of the Hill after a seeded replay.

### Shatterwall and the controls card (2026-12-14)

- **Checked:** seven shared controls-card checks in every suite, each shown to fail on broken code first; screenshots on desktop and a narrow phone.
- **Found:** a real controller plugged into the computer could press buttons during a headless check. The checks now hide real controllers.
- **Not checked:** the card on a real phone, with a real controller, or with a screen reader.

### The lobby, offline play and the controller test page (2026-12-13 and 14)

- **Checked:** the lobby wall, live demos, launching and returning, the shared sound setting, offline play with the server stopped, the controller test page with fake controllers, and every game on emulated phones, a tablet and a desktop. Also in a real Chrome window and in the claude.ai viewer.
- **Fixed on the way:** each game's offline helper deleted every other cache on the site; offline helpers could serve an older saved page; a first-frame timing bug left Bumper Brawl's screen blank.
- **Not checked:** listening to the music; the controller test page with real controllers.
