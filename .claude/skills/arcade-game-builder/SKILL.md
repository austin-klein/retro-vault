---
name: arcade-game-builder
description: Build an original, fully playable browser arcade game (one HTML/JavaScript file) that plays like a classic arcade game the user names — Galaga, Space Invaders, Pac-Man, Donkey Kong, Asteroids, Frogger, Centipede, Breakout, Defender, Dig Dug, Q*bert and so on — with brand-new name, pixel art, sounds, music and cabinet styling, game-controller support, install-as-an-offline-app files, a headless Node test harness and a README in a fixed layout, then adds it as a cabinet in the Retro Vault arcade lobby of the user's Retro Vault folder. Use this skill whenever the user asks to build, make, recreate, remake or clone an arcade or retro game, says "a game like X" or "X in the browser", gives a half-remembered arcade title, or wants another game in their Retro Vault folder or Retro Vault, even if they don't say "arcade" or "original".
---

# Arcade game builder

Turns "build me <classic arcade game>" into a finished folder:

```
<vault-folder>/games/<slug>/
├── index.html              the whole game: HTML + CSS + JS + built-in font, no build step
├── manifest.webmanifest    app install: name, icons, full-screen display
├── sw.js                   app install: offline helper (service worker)
├── icons/                  icon-192, icon-512, maskable-512, apple-touch-icon (PNG)
├── preview.png             the game's picture in the lobby, taken from its own demo (tools/browser-check.mjs)
├── tests/sim.js            headless tests (node tests/sim.js), on the shared harness in tools/harness.js
└── README.md               controls, install steps, features, code map, what was tested, future ideas
```

…and adds it to the **Retro Vault**, the arcade lobby at the top of the Retro Vault folder. See step 6b. The lobby is:
- `index.html`, a dark wall of identical boxes; the selected box plays the game's live demo, and an original tune loops (its `music` switch is in the shared settings)
- `controllers.html`, the controller test page: one card per connected controller (it reads the core's default button map; nothing to change when a game is added)
- `vault-games.js`, the game list
- its own install files
- a `README.md` listing every game
- `LATER.md`, the list of deferred work
- `CLAUDE.md`, the repository rules, including keeping the docs up to date in the same turn (a Stop hook in `.claude/settings.json` checks it)
- `tools/`: the shared vault core, the test harness and the browser checks

This skill lives inside the Retro Vault folder, at `<vault-folder>/.claude/skills/arcade-game-builder/`. There is only one copy.

## Keep every game one light file that plays anywhere

The user wants every game to stay a single HTML file. It should open from a double-click, any web host, a phone or an installed app, and stay small.
- Everything a game needs is inside its `index.html`, including the font and the shared vault core.
- Nothing is fetched at run time and there is no build step.
- The shared code is **copied into** each game, never loaded from a separate file, so a game still works when copied out of the folder on its own.
- `npm run build` prints every page's size, readable, minified and as downloaded (the built-in font is about 6 KB of it). Check it when adding features: a game well past the others is a sign to trim.

## The shared vault core

Every game carries an identical copy of `<vault-folder>/tools/vault-core.js` between the `/* ==== VAULT CORE` markers, near the top of its script. The game configures the copy once:

```js
const VC=vaultCore({slug:SLUG,version:'<slug>-v1',W,H,canvas:cv,setScale:s=>{S=s;cv.width=W*S;cv.height=H*S},
 controls:[['MOVE','◀|▶','D-PAD|STICK','◀|▶'],['FIRE','SPACE','A','FIRE']],   // the controls card: [what it does, keyboard, controller, touch]
 paused:()=>paused,pause:on=>{if(mode!=='play')return false;paused=on;return true},
 buttons:{fire:[0,2,3,5,7],back:[1]}});   // action name -> controller buttons
const {initAudio,tone,noise,melody,toggleMute,goVault,toggleFS,fromVault,touch}=VC;
```

What the core gives every game:

| Area | What it does |
|---|---|
| Shared settings | One record, `localStorage['retro-vault-settings']` (`{muted, volume, calm, music, seen}`), read by the lobby and every game and kept in step across tabs. Muting anywhere mutes everywhere; `VC.saveSettings({...})` adds settings later. |
| Sound | `initAudio`, `tone`, `noise`, `melody`, `toggleMute`. The SOUND button and Select are wired up. Sound is silent when muted and in preview mode. |
| Controllers | `VC.poll()` once a frame reads **every** controller separately into `VC.pads[index]`: `x, y` (radial deadzone 0.35, d-pad overrides the stick), `l r u d`, and `held`/`hit` per action from `buttons`. Select always mutes. `VC.anyPad()` merges them for 1-player games. `VC.rumble(src or null, ms, strength)` (up to 1 s; calling it every frame is fine: a buzz no stronger than the one running is skipped, each buzz ends with an explicit stop, and leaving or hiding the page calls `VC.stopRumble()`). `VC.padMsg`/`VC.padMsgTxt` show "CONTROLLER 2 READY". |
| Reduced motion | `VC.calm` is on when the player (or, until they choose, their device) asks for less motion. Draw every blink with `VC.blink(clock * 2)` (always true when calm; `!VC.blink(...)` for a flash that should vanish) and every screen shake with `VC.shake(ctx, px)`. A blink that carries meaning (safe after a hit, about to expire, a warning) needs a steady stand-in when calm: a colour, or half see-through. |
| Screen | `VC.fit()` sizes the screen to the window and sets the render scale through `setScale`. Full screen is `VC.toggleFS()`; the button hides where the host refuses it. `VC.touch` reports a touch screen. |
| Vault link | `VC.fromVault` (opened as `#vault`), the VAULT button, and `VC.goVault()`. |
| Preview mode | `#preview` is the lobby's live monitor. The core hides the page chrome, ignores controllers, stays silent and saves nothing. The game's `demo()` plays. |
| Game loop | `VC.loop({ step, clear, draw })`; a game never calls `requestAnimationFrame` itself (the sync warns). `step(dt)` reads input and updates, always by 1/60 s, so the game is the same on a 30, 60 or 144 Hz screen and counting steps is safe; `clear()` forgets the step's one-off presses (`edge`, `pressed`); `draw()` only paints and must not change the game. An error in one step or picture is skipped (`VC.errors`); if it goes on for half a second, a box offers a restart. |
| High scores | A top-5 table per game with 3-letter initials, in one browser record (`retro-vault-scores`) that the lobby also reads. `VC.scores.submit(score)` at game over: a score that makes the table opens the initials box over the game screen (type or up/down, a controller, or taps), holding the game still (steps get `dt` 0, and key and controller presses go to the box), then shows the table. `VC.scores.best()` is the game's high score (0 for a new table); `list()`, `qualifies()`, `add()` and `entry` are there for tests. The harness enters initials by itself unless a test boots with `initials: 'manual'`. |
| Offline | `VC.registerSW()` registers the offline helper over http(s) and skips it in preview mode. |
| How to play | The controls card over the game screen, drawn from `controls` (rows of `[what it does, keyboard, controller, touch]`; `'|'` separates keycaps, `◀ ▶ ▲ ▼` draw arrows, `''` leaves a row out for that input). It lists only the controls for what's in use (`VC.input`: `keys`, `pad` or `touch`, switching by itself). It shows by itself on the title the first time a game is opened (`seen` in the shared settings), whenever `paused()` is true, and on H or the **?** button the core adds to the top bar (`pause(true)` during play). A settings row sets the volume (- and +, d-pad left/right, slider) and reduced motion (R, Y, button); those presses stay on the card. Any other input closes it and still reaches the game. `VC.card` has its state for tests. |

**The shared style.** The same way, every game's `<style>` starts with an identical copy of `<vault-folder>/tools/vault-style.css` between the `/* ==== VAULT STYLE` markers: the cabinet frame (built-in font, marquee strip, buttons, bezel and screen, touch buttons, layouts for phones, tablets and desktops). The game's own look comes right after `/* ==== END VAULT STYLE ==== */`: a `:root` setting all 12 design tokens (listed with what they colour at the top of `tools/vault-style.css`) and anything only this game has (a landscape screen size, extra touch buttons, a different pad layout). **The user wants each game to look unique and be its own**: shared frame, never a shared palette. Pick colours of its own for every token (the sync warns if a token is missing or the cabinet colours match another game's), and everything on the game screen stays the game's own design.

Rules:
- **Never edit the core or the shared style inside a game.** Edit `tools/vault-style.css` the same way as the core below (`--core` copies both). Edit `tools/vault-core.js`, then run `vault_sync.py <vault-folder> --core` to copy it into every game, and bump each game's `sw.js` VERSION. `vault_sync.py` reports any game whose copy differs.
- Keep the game's own input model on top of the core:
  - 1-player games map `VC.anyPad()` into their `PAD` and `edge`, as in the template.
  - Multiplayer games map `VC.pads[index]` into their per-player inputs, as Bumper Brawl and Endzone Rush do.
- Keep the shared conventions:
  - D-pad or stick moves.
  - A is the main action; other face buttons and shoulders are extras.
  - B goes back or leaves on menus.
  - Start starts or pauses; Select mutes.
  - P pauses, M mutes, F is full screen, Esc goes back.

The reference build is **Starswarm**, a Galaga-style game. If the Retro Vault folder's `games/starswarm/` exists, skim its `README.md` and `index.html` before you start: it shows the finish line (how complete the game is, how the README reads, how the tests check the signature mechanic).

## Why the game must be original

The user wants a game that *plays* like the classic. They don't want a copy of it, and copying would cause problems for them. Game mechanics (rules, controls, how enemies behave, scoring structure) are free to reuse. The expression is not, and it belongs to the original's owners:

- the name and logo
- characters, sprites and art
- music and sound effects
- maze and level layouts
- exact on-screen wording

So reproduce the feel and the rules, and invent everything you can see or hear:

- **New title** that doesn't contain the original's name (no "Pac-Something", no "Galaga 2"). The user's own made-up name is fine unless it embeds the original's name. If it does, explain why and suggest alternatives.
- **New cast**: different creatures/vehicles with your own pixel designs and colours. Don't recolour or trace the originals.
- **New sounds and music**: compose your own short melodies and use synthesized effects. Never transcribe the original's tunes.
- **New layouts**: design your own mazes, levels and flight paths that create the same kind of challenge.
- **New wording**: write your own on-screen text. Generic arcade words (1UP, HIGH SCORE, GAME OVER, READY, STAGE) are fine. Distinctive phrases from the original are not.

Say this briefly to the user when you start, as in: "I'll build an original game that plays like X, with its own name, art and sound." If the user insists on an exact copy (the original's name, its exact sprites or its music), decline that part and offer the original-art version.

## Workflow

### 1. Identify the game
Work out which arcade game the user means, then say it back in one or two sentences, naming the year and maker and the key mechanics.

If the name is ambiguous, misremembered or blended (for example "Space Invaders Galactica" could be Space Invaders, Galaxian or Galaga), list the likely candidates with a one-line description of how each plays, and ask which one. Don't build until you know. If the name is clear, go straight to step 2.

### 2. Break down the mechanics
Write a short breakdown for yourself; it becomes the README's Features section:
- core loop (what the player does every second)
- the player's controls and limits (speed, shots on screen, lives)
- enemy/hazard types and how each behaves
- level/stage structure, difficulty curve, bonus rounds
- scoring table, extra lives
- **signature mechanics**: the 1–3 things that make this game *this game*, such as the tractor beam in Galaga, power pellets in Pac-Man, or wrap-around inertia in Asteroids. These get forced-scenario tests in step 5.

`references/genre-notes.md` lists what to capture and test for common arcade genres. Read the section for this game's genre.

### 3. Design the original version
Pick:
- a title
- a slug (lowercase-hyphen folder name)
- a cast with names and point values
- a palette of about 10 colours for the game screen
- the cabinet colours: the 12 design tokens of the game's own look (`--bg`, `--ink`, `--cab`, `--edge`, `--marq`, `--title`, `--shadow`, `--btn`, `--btnS`, `--fire`, `--fireS`, `--focus`), different from every other game's
- the screen size: portrait 224×288 for vertical games, landscape 256×224 or 320×240 for horizontal ones

Give the cast personality: distinct silhouettes, two-frame animations, readable at small size.

### 4. Build `index.html`
Copy `assets/template.html` to `<vault-folder>/games/<slug>/index.html` and fill in every `GAME:` marker. The template already includes:
- the big-screen cabinet page: a thin marquee strip (VAULT, SOUND and FULL buttons), then the game screen at the largest size that keeps its shape. `fit()` resizes it with the window and raises the render scale `S` (2–6) so pixels stay sharp; always draw through `spr()`/`txt()`/`ctx` scaled by `S`, never assume `S=3`. On-screen touch buttons appear only on touch screens: below the screen in portrait, either side in landscape.
- full screen (F key / FULL button, hidden where the host refuses it) and a touch-aware controls line on the title screen (`ctlLine()`)
- the **Retro Vault** hooks: opened as `index.html#vault` from the lobby, the game shows a VAULT button and Esc/B on the title screen goes back (`fromVault`, `goVault()`). Set `SLUG` to the folder name; it's already wired.
- the string-to-sprite maker `mk()`
- Web Audio `tone`/`noise`/`melody` helpers
- keyboard and touch input
- title → play → over → results screens
- the high score: `hi` starts at 0 and is set from `VC.scores.best()` once the core is set up; at game over, `VC.scores.submit(score)` hands the score to the core's top-5 table (one-player scores only; in a co-op game the team's shared score counts, as in Last Outpost)
- the Vault Pixel font built in (a renamed subset of Press Start 2P, so its license allows it; the vault's `FONT-LICENSE.txt` credits it), so nothing loads from the network
- **the shared vault core** (see above), configured once. It covers controllers (`pollPad()` maps `VC.anyPad()` into `PAD`), sound, settings, screen fitting, full screen, the vault link, preview mode and the game loop. Keyboard and touch write `KB`, the controller writes `PAD`, and game code reads only the combined `K`.
- a starter **preview demo**, `demo()`
- the app-install tags and offline-helper registration
- the test hook, which starts with `vc:VC` so the shared core checks can read the core

Keep those conventions so every game in the folder works and is tested the same way.

The Retro Vault folder is the folder that holds this skill's `.claude/`. Otherwise, use the current working directory.

What "fully working" means here (Starswarm is the bar):
- Title screen with the game's own logo text, a points table and how to play.
- A start fanfare, a stage banner, endless stages with rising difficulty (capped so it stays playable), and bonus rounds if the genre has them.
- Every signature mechanic, implemented, not stubbed.
- Lives, extra life thresholds, game over → results (shots/hits/accuracy or a genre-appropriate stat) → title.
- Explosions and particles, floating score pop-ups, a starfield or background animation, flashing 1UP, stage indicator.
- A distinct synthesized sound for every event, plus an original start jingle. Audio starts on the first key press or tap.
- Keyboard, a game controller and on-screen touch buttons, P to pause, M to mute, auto-pause on blur. If the genre needs other controller buttons (separate jump and fire, or twin-stick aiming), add action names to `buttons` in the `vaultCore({...})` call and read them in `pollPad()`. Keep the default mapping otherwise so every game in the folder feels the same.
- The controls taught on screen, the standard way: fill in `controls` in the `vaultCore({...})` call (every action the player needs, short words, the real keys, controller buttons and touch gestures) and the core's controls card does the rest. Keep the title's one-line controls hint (`ctlLine()`) too. Games with many or changing controls can add a live hint bar, as Endzone Rush does. `vault_sync.py` warns if `controls`, `paused` or `pause` is missing.
- **A preview demo**, `demo()`, called as `if(VC.preview)demo();` in the loop's `step`. Under `#preview` the game plays itself in the lobby's live monitor. It usually reuses the tests' soak bot, writing `PAD` (or the game's move queue) instead of pressing keys. It must:
  - start games from the title by itself
  - restart after game over
  - play well enough to look good

  The core never opens the initials box or saves a score in preview mode.
- No external assets: sprites come from pixel strings and sounds are synthesized. The font is built in too (Vault Pixel, already in the template); never load a web font or swap in another font without renaming it under its license.

Write the code to be read, in the vault's Prettier style (`.prettierrc.json`: two-space indents, one statement per line, single quotes, lines up to 100 characters), and run `npm run format` from the vault folder when the game is written (`npm install` once first). Keep sprite rows one per line so the pixel art shows in the code; the published site is minified, so readable code costs players nothing. Keep the structure simple: data in arrays, one function per entity behaviour, and entity states as strings (`'enter'`, `'idle'`, `'attack'`…). That keeps the README's state diagram honest and the test hook simple.

### 4b. Add the app-install files
These let the user install the game on a phone, tablet or computer with its own icon, full screen and offline play.
1. Copy `assets/pwa/manifest.webmanifest` and `assets/pwa/sw.js` into the game folder and fill in the `{{…}}` placeholders. `theme_color` matches the `--cab` colour and the `theme-color` meta tag; `background_color` matches `--bg`; `orientation` is portrait or landscape to match the screen.
2. Make the icons from the player's sprite:
   ```
   python3 <vault-folder>/.claude/skills/arcade-game-builder/scripts/make_icons.py spec.json
   ```
   `spec.json` holds `rows` (the sprite strings from index.html), `palette` (only the letters it uses), `bg`, optional `stars` (a list of star colours, such as `["#ffffff","#3fd8ff"]`) and `out` (`games/<slug>/icons`). The script writes all four PNGs and needs only the Python standard library. Look at `icons/icon-512.png` afterwards to check it reads well.
3. If you add or rename files, list them in `FILES` in `sw.js`. Whenever any file changes later, bump `VERSION` in `sw.js` so installed copies update. The README says so too.
4. Keep `VERSION` starting with `<slug>-` and keep the template's cache filter (`k.startsWith('<slug>-')`). Every game and the Retro Vault share one website, so a helper that deleted all other caches would wipe their offline copies. `vault_sync.py` reports this as an error.

### 5. Test it
Copy `assets/sim-template.js` to `games/<slug>/tests/sim.js`. Every game's tests use the shared harness, `<vault-folder>/tools/harness.js` (`require('../../tools/harness').forGame(...)`).
- The harness runs the real game script in Node with a stubbed canvas, DOM, storage and clock, and drives it through the `__TEST__` hook at the bottom of `index.html`.
- `G.key`/`G.tap` press keys, `G.step`/`G.secs` run frames, `G.plug(i)` adds a fake controller and `G.press(pad, button)` presses one of its buttons. `boot({ hz: 120 })` runs it on a faster screen. An error the core catches still fails the test.
- Make sure the hook exposes everything the tests need: state variables, plus functions for forcing scenarios.

Then write these checks:

1. **Soak**: a simple bot plays for 30+ simulated minutes with no runtime errors.
2. **Mode cycle**: title → play → game over → results → title repeats.
3. **Controller**: the template's checks use a fake controller. They cover:
   - connecting, and Start beginning a game
   - d-pad and stick movement, and ignoring small stick drift
   - firing, pausing and muting
   - unplugging mid-press
   - the keyboard still working alongside the controller

   Adjust them only if the genre maps the controller differently.
4. **Progress**: the bot clears at least one stage (and reaches a bonus round if there is one).
5. **Signature mechanics**: one forced-scenario check each. Set up the situation directly through the hook (as Starswarm forces a boss into a beam dive, steers under it, then shoots it to test the rescue). Assert the outcome.
6. **Shared core checks**: the template's last line, `coreChecks(...)`, is the same for every game. It covers:
   - the shared sound setting (M and Select, saved and read by the next game)
   - volume and reduced motion: set from the card by keys and controller, saved, and following the device until the player chooses; when calm the screen never shakes and no text blinks
   - two controllers read separately
   - preview mode: plays by itself, keeps playing for 5 minutes, scores, ignores controllers, saves nothing, shows no controls card
   - the controls card: rows for keyboard, controller and touch; shown the first time on the title with every keyboard control; the first key closes it and starts the game; not shown on the next visit; shown on pause and hidden on resume; H pauses and shows it; a controller switches it to controller buttons
   - the score display: a 7-digit score and high score stay on screen and never overlap other text (keep the score right-aligned under 1UP, as the template does)
   - high scores: a new table is empty (high score 0); a top-5 score opens the initials box after a moment; keys and a controller enter initials and the game never sees those presses; they're saved in `retro-vault-scores` and remembered; only the top 5 are kept, a tie goes below the older score; and the game's own tests hand at least one game over to the table (so call `VC.scores.submit(score)` at game over, and have a test reach game over in a 1-player game)
   - repeatable runs: the same seed plays the same demo twice
   - the vault link
7. Anything else that would be embarrassing if broken, such as an extra life at the threshold or a level layout with no unreachable areas.

Run `node tests/sim.js` and fix the game until every check passes. The harness draws every random number from one seed and prints it first; `SEED=<n> node tests/sim.js` replays that exact run, so replay a rare failure with its seed instead of guessing. (Tuning knobs passed to the game for an experiment can't go through `globalThis`: each game gets its own.) When a check fails, debug it the way we did with Starswarm: print entity state counts over time to see what's stuck, rather than guessing. A test that fails because of randomness should retry the scenario a few times (see the template) rather than being loosened until it passes. A new check must fail on the broken code before you trust it: make sure the check fails without your fix.

Run the suite several times (for example 5 runs in a loop): random play can hide a flaky check, and a check that fails once in 20 runs is still a problem.

Also check tuning the tests reveal: a slow intro, a mechanic that almost never triggers, or a difficulty spike. Fix those and say what you changed.

### 5b. Check it in a real browser
`tools/browser-check.mjs` drives the real Chrome, headless, over the DevTools Protocol (Node only, nothing to install). It serves the Retro Vault folder on a free local port and cleans up after itself.
```
node tools/browser-check.mjs previews --only <slug>   # take games/<slug>/preview.png from the demo
node tools/browser-check.mjs lobby                    # lobby test (with offline)
node tools/browser-check.mjs controllers              # controller test page, with fake controllers
node tools/browser-check.mjs devices --only <slug> --shots <scratch-folder>   # phones, tablet, desktop
node tools/browser-check.mjs pictures                 # remake the README's pictures in docs/ (game grid, phone, controllers, lobby GIF)
```
1. **Preview picture.**
   - Take it, then look at it. It should show the game being played, not a banner or a title card.
   - If it caught a banner, set `"previewAt"` (seconds into the demo) in the game's `vault-games.js` entry and take it again.
   - Pictures are native size (224×288 or 320×240) and a few KB each.
2. **Lobby test.** It checks:
   - one identical box per game, each with its picture
   - the selected box running the live demo
   - arrow keys and the now-playing panel (docked at the bottom, the last game scrolls clear of it)
   - the shared mute setting carrying into a game and back
   - Enter to launch, Esc to return to the same box
   - the old mute key being migrated
   - the phone layout
   - the offline helper caching every picture
   - the lobby opening with the server stopped
3. **Device pass.** Every game on a phone (portrait and landscape), a tablet and a desktop. It checks:
   - the screen fits, and touch buttons show only on touch screens, don't cover the screen and are big enough
   - no sideways scroll
   - a tap starts the game
   - no console errors

   Look at the screenshots in `--shots`.
4. If Claude in Chrome is available, playing a little by hand is still worth it, for feel. Serve the whole Retro Vault folder on an unusual port (for example `python3 -m http.server 8791 --bind 127.0.0.1` in the background) and stop only that server afterwards.
5. These checks can't press real controller buttons or use a real phone. Those checks stay on the manual list in `LATER.md`.

Record what you checked in the game's README (the full detail) and in the vault's test log (`TESTING.md` where it exists, otherwise the README's tested section). A `TESTING.md` entry is short: 2–4 lines on what was checked, what it found and what wasn't checked; it is not a change log.

### 6. Publish (if possible)
If the game joins a Retro Vault that has its own playable site (its `CLAUDE.md` says so, as the open-source vault on GitHub Pages does), skip this step: the game goes live with the vault. Otherwise, if this session has a tool that publishes HTML pages (for example the claude-artifacts `publish_files` tool), follow its guide and publish the game with its title. Publish all the files: `index.html`, `manifest.webmanifest`, `sw.js` and `icons/*`. Put the resulting link in the README. Hosted viewers like claude.ai don't allow the offline helper, so the README's install section points the user to their own https hosting (GitHub Pages or Netlify) for installing. If no publishing tool is available, skip this step; opening the file locally is enough.

### 6b. Add it to the Retro Vault
The Retro Vault folder has an arcade lobby, the Retro Vault (`<vault-folder>/index.html`). Every new game joins it.
1. If the Retro Vault folder has no `vault-games.js` yet, copy everything in `assets/vault/` into the Retro Vault folder first. That gives you the lobby, the controller test page, its install files and icons, `tools/`, the main `README.md` and `FONT-LICENSE.txt` (the built-in font's license, which must travel with the vault).
2. Add an entry for the game to `vault-games.js`. It must stay strict JSON between the brackets. Fields:
   - `slug`, `title`
   - `genre`, a short genre, without the player count
   - `players`, as "1", "1-2" or "1-4"
   - `screen`, "portrait" or "landscape"
   - `pitch`, one sentence in your own words

   Never name the classic the game plays like, or its maker, in the game list, the lobby, the game or its README: the vault is open source and stands on its own designs. Describe the genre instead ("an early-1980s formation shooter").
   - `controls`, with `keys`, `pad` and `touch`: one short line each, shown in the lobby's now-playing panel (split at commas into one line each, so keep them short)
   - `colors`, with `marquee`, `cabinet` and `title` from the game's `--marq`, `--cab` and `--title`
   - `added`, today's date
   - `version`, which `vault_sync.py` fills in from the game's `sw.js`
   - optional `previewAt`, the seconds into the demo for its picture
3. Take its preview picture (step 5b), then run:
   ```
   python3 <vault-folder>/.claude/skills/arcade-game-builder/scripts/vault_sync.py <vault-folder> --test
   ```
   It checks:
   - every entry and the files each game needs
   - that the vault core copy matches `tools/vault-core.js`, and its version matches `sw.js` (filled in automatically)
   - the preview demo, the high-score guard, the test hook and the shared harness
   - each game's offline helper

   It also:
   - rewrites the vault's `sw.js` (offline file list, including every `preview.png`, and version)
   - rewrites the games table in the main README, after running the test suites of the games that changed since they last passed (the new game's always runs; `--test-all` runs them all, as the GitHub check does)

   Fix anything it reports as `ERROR` or `WARNING`. Other options:
   - `--core`: copy a changed `tools/vault-core.js` into every game
   - `--seed`: refresh this skill's starter copies, `assets/vault/` and the core inside `assets/template.html`, after changing the lobby or `tools/`
4. Run `node tools/browser-check.mjs lobby`.
5. The sync fills in the README's games table (with each game's check count). Run `node tools/browser-check.mjs pictures` so the README's pictures include the new game. Don't add hand-kept totals or sizes to the docs; add a dated entry to `TESTING.md` (or the README's tested section, in a vault without one). Put anything deferred in `LATER.md`.
6. If the vault is a git repository with a playable site (GitHub Pages), the site updates when the change is committed and pushed. Commit and push only when the user asks; the vault's `CLAUDE.md` says how it is published.

### 7. Write `README.md`
Follow `references/readme-template.md` exactly: same sections, same order, same table styles. Fill every section with real details from the build: actual numbers, function names, the date and result of the last test run. The "What has been tested" section must be honest:
- list what passed, with numbers (games played, best stage)
- list what you confirmed by hand
- list what has **not** been tested. A real-browser visual check, real touch devices, audio output and saved high scores always belong in that list unless someone actually checked them.

### 8. Report to the user
Keep it short. Cover:
- the game's name and what it's based on
- the link and the file path, and the Retro Vault link (the game is now a cabinet there)
- how to put it on a device (the README's Install on a device section)
- a few lines on the signature mechanics
- the controls, including the controller
- the test result in plain words
- anything not yet checked, such as how it looks in a real browser
- any tuning you did
