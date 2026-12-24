# README template

Use this exact structure for every game's `README.md`: same sections, same order, same table styles. Lines in `<angle brackets>` are instructions; replace them with real content. Delete subsections that don't apply to the genre (for example "Bonus stage"), but keep every `##` section.

The worked example is `games/starswarm/README.md` in the Retro Vault folder, if it exists.

---

~~~~markdown
# <Title>

An original arcade <genre> in the style of <decade> <genre description>. (Never name the classic game or its maker.) The whole game lives in one file, `index.html`, which contains the HTML, CSS, JavaScript and the Vault Pixel font (a renamed Latin subset of Press Start 2P, SIL Open Font License; see the vault's `FONT-LICENSE.txt`), so it needs no network once loaded. It has no build step and no dependencies. A few small extra files (`manifest.webmanifest`, `sw.js`, `icons/`) let it be installed as an app that works offline.

The name, sprites, sounds, music and <levels/mazes/paths> are all original designs. Keep it that way when you extend it.

- **Play locally:** open `index.html` in any modern browser.
- **In the Retro Vault:** <vault link> (the lobby with every game; the same files are in `../`).   <omit the link if the vault isn't published>
- **Hosted copy:** <link> (private to you until you share it). After editing the file, republish it to update this copy.   <omit this bullet if not published>
- **Run tests:** `node tests/sim.js` from this folder. It takes about <N> seconds and needs Node only.
- **Install on a device:** see [Install on a device](#install-on-a-device) below.

---

## Controls

| Action | Keyboard | Controller | Touch / mouse |
|---|---|---|---|
| <Move> | <keys> | D-pad or left stick | <buttons> |
| <Fire / Jump / …> | <keys> | <A / B / X / Y (Cross, Circle, Square, Triangle), R1 or R2> | <button> |
| Start / continue | Space or Enter | Start (Options), or a fire button | Tap the screen or FIRE |
| Pause / resume (shows the controls card) | P | Start (Options); a fire button also resumes | ? button pauses; tap the screen to resume |
| Controls card (how to play) | H | Start (pauses and shows it) | ? button (top bar) |
| Sound on/off | M | Select (Share / View) | SOUND ON/OFF button |
| Full screen | F | — | FULL button (top right) |
| Back to the Retro Vault lobby | Esc on the title or results screen | B on the title or results screen | VAULT button (top left) |

The game pauses itself when the browser window loses focus.

**How to play:** the controls card (shared by every Retro Vault game) lists these controls for whatever you're using: keyboard, controller or touch. It shows by itself on the title screen the first time you open the game, whenever the game is paused, and on H or the **?** button. Any key, button or tap closes it and still does its usual job. <List this game's card rows, from `controls` in the `vaultCore({...})` call.>

**Screen and buttons:** the game screen keeps its arcade shape and grows to the largest size that fits the window, and the drawing resolution rises with it, so the pixel art stays sharp. The FULL button (or F) fills the whole monitor; hosts that block full screen, such as the claude.ai viewer, hide the button. The on-screen buttons appear only on touch screens: below the game in portrait and on either side in landscape. The title screen shows the controls for whatever you're using (keyboard, controller or touch). Esc during play pauses.

**Retro Vault:** opened from the Retro Vault lobby (`../../index.html`), the game shows a VAULT button and accepts Esc/B on the title screen to go back. Opened on its own, that button stays hidden. See `../README.md`.

**Controllers:** any controller the browser supports works: Xbox, PlayStation, Switch Pro, 8BitDo and most USB/Bluetooth pads, in Chrome, Edge, Firefox and Safari. For privacy, browsers hide a controller until one of its buttons is pressed on the page; "CONTROLLER READY" appears at the bottom of the screen when it's picked up, and the title prompt changes to "PRESS START". The left stick ignores small drift (dead zone 0.35). With several controllers connected, any of them plays. If the controller supports rumble, it shakes when <events>. Keyboard and touch keep working alongside the controller. USB arcade sticks that act as keyboards work as keyboards.

---

## Install on a device

<Title> is a web app that can be installed: it gets its own icon, opens full screen and plays offline.

1. **Host the folder** on any https web host (GitHub Pages and Netlify are free) by uploading `index.html`, `manifest.webmanifest`, `sw.js` and the `icons/` folder together. For a quick local try-out, run `python3 -m http.server 8791` in this folder and open http://localhost:8791.
2. **Open the hosted link once while online**, then install it:
   - **iPhone / iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu ⋮ → Install app (or Add to Home screen).
   - **Mac / Windows / Linux (Chrome or Edge):** the install icon at the right of the address bar, or menu → Cast, save and share → Install page as app.
3. It now runs offline. After you change any file, change `VERSION` in `sw.js` (for example `<slug>-v2`) and upload again; installed copies update the next time they're opened online.

Other ways:
- **Just copy `index.html`** to a computer and open it: everything works, including offline, but there's no app icon and no offline cache (not needed for a local file).
- **The claude.ai hosted copy** plays in the browser, but its viewer doesn't allow the offline helper, so it can't be installed as an offline app from there. <Say whether controllers were checked inside that viewer.>   <omit if not published>

---

## Features

### Game flow
- <title screen contents, start fanfare, stage banner, stage structure, bonus rounds, game over → results → title, the top-5 high-score table (vault core, `VC.scores.submit` at game over)>

### <Enemies / Characters / Hazards>
| <Name> (`<code type>`) | Look | <Hits / Behaviour> | Points |
|---|---|---|---|
| <…> | <…> | <…> | <…> |

<One line on animation.>

### <One subsection per core system, e.g. Formation, Maze, Attacks, Power-ups>
- <specific behaviour with real numbers>

### <Signature mechanic, e.g. "Tractor beam, capture and the two-ship fighter">
- <every rule and edge case, as the code actually does it>

### <Bonus stage / special rounds, if any>
- <…>

### Player
- <speed in px/s and screen size, fire rate, shot limit, starting lives, extra life thresholds, respawn rules>

### Presentation
- <screen size and orientation, background, explosions, pop-ups, top and bottom of screen display, cabinet page>

### Sound (all generated by Web Audio; there are no audio files)
<Comma-separated list of every sound event.> Audio starts on the first key press or tap, because browsers block sound before user input.

---

## How the code is organized (`index.html`)

The script is in one `<script>` block at the end of `<body>`, wrapped in `{ … }`, and divided by `/* ---------- name ---------- */` comment headers:

| Section | What's there |
|---|---|
| top constants | <W, H, S, …> |
| **pixel sprites** | <PAL, mk(), sprite names, spr(), txt()> |
| **<paths / maze / level data>** | <…> |
| **vault core** | The shared Retro Vault core (identical in every game; edit `tools/vault-core.js`, never this copy), configured as `const VC=vaultCore({...})`. Shared settings (`retro-vault-settings`: sound on/off), Web Audio `tone()`/`noise()`/`melody()`, every controller read separately (`VC.poll()`, `VC.pads`, `VC.anyPad()`, `VC.rumble()`), the controls card and its **?** button (`controls`, `paused`, `pause` in the call; `VC.help()`), screen fitting (`VC.fit()`, render scale `S` 2–6), full screen, the vault link (`fromVault`, `goVault()`), preview mode (`#preview`) and the frame clock (`VC.dt()`). |
| **sound** | The `SFX` object, one function per sound, built from the core's `tone`/`noise`/`melody`. |
| **game state** | <key variables and functions> |
| **screen size and cabinet buttons** | `ctlLine()` picks the title-screen controls line for keyboard, controller or touch (sizing, full screen and the VAULT button come from the core). |
| **input** | Keyboard map `KM`, touch buttons via `hold()`, a tap on the canvas starts or unpauses. Keyboard and touch write `KB`, the controller writes `PAD`, and the loop's `step` combines them into `K` every frame. `edge` is true for one frame when fire is first pressed. |
| **controllers** | `pollPad()` calls `VC.poll()` every frame and maps the controllers (standard layout: buttons 12–15 d-pad, 0–3 face, 4–7 shoulders/triggers, 8 select mutes, 9 start; left stick with a 0.35 radial dead zone) into `PAD`, and handles Start/back presses. The button map is `buttons` in the `vaultCore({...})` call. `rumble(ms, strength)` vibrates if supported. <Note any genre-specific remapping, or per-player controllers.> |
| **update** | <world(dt) responsibilities>; `update(dt)` switches between modes. |
| **drawing** | <draw functions> |
| **test hook** | `globalThis.__TEST__.api` (starting with `vc:VC`), used only by `tests/sim.js`; does nothing in a browser. |
| **preview demo** | `demo()` plays the game by itself under `#preview`, the lobby's live monitor: <how it plays>. The core keeps it silent, ignores input and saves nothing. |
| loop | `VC.loop({ step, clear, draw })`. A step is always 1/60 of a second, whatever the screen: `step` polls the controllers, runs `demo()` in preview mode, combines inputs into `K` and updates; `clear` forgets that step's presses; `draw` paints. The core skips a step that throws, and offers a restart if it keeps happening. |
| **offline install** | `VC.registerSW()` registers `sw.js` when the page is served over http(s); skipped for a local file and in preview mode, refused quietly in viewers that forbid it. |

Other files:

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, icons, full-screen <portrait/landscape> display and colours used when the game is installed. |
| `sw.js` | Offline helper (service worker): saves every file on first visit; the page itself is fetched fresh when online and from the saved copy when offline. Change `VERSION` after editing any file. |
| `preview.png` | The game's picture in the Retro Vault lobby (native size), taken from the demo by `node tools/browser-check.mjs previews --only <slug>`. |
| `tests/sim.js` | The tests, on the shared harness `tools/harness.js` (at the top of the Retro Vault folder). |
| `icons/` | `icon-192.png`, `icon-512.png`, `maskable-512.png` (Android round masks), `apple-touch-icon.png` (180 px). Made from the <sprite> by the arcade-game-builder skill's `scripts/make_icons.py`. |

### Game modes
`mode` is one of `title` → `play` → `over` → `results` → `title`. `paused` is a separate flag that only applies during `play`.

### <Entity> behavior (`<field>` in `<function>`)
```
<ASCII diagram of entity states and transitions>
```
<Other entity fields worth knowing.>

### Player states (`P.state`)
<list of states and what they mean>

### Difficulty settings (search for these)
| What | Where | Current value |
|---|---|---|
| <…> | <function: `exact expression`> | <…> |

### Adding things
- **New <enemy/level/…>:** <exact steps>
- **New colors:** add a letter to `PAL`.
- **New sound:** add a function to `SFX` built from `tone`/`noise`/`melody`, and call it where needed.

---

## What has been tested

Tested with `tests/sim.js` on the shared harness (`tools/harness.js`), which runs the game's actual script in Node with a fake canvas, DOM, storage and clock, and drives it with simulated key presses and fake controllers. The last block, the shared vault-core checks, is the same in every game. **<All N checks pass / N of M pass>** (last run <YYYY-MM-DD>):

| Check | Result |
|---|---|
| <check, with numbers such as games played or best stage> | PASS |
| Controller: <each controller check> | PASS |

The controller checks use a fake controller in the standard browser layout, not real hardware. <Say how many times the suite was run in a row, and report any failure that couldn't be reproduced.>

Checked in headless Chrome by `tools/browser-check.mjs` (<date>): <the lobby test; the device pass on phone portrait/landscape, tablet and desktop: screen fits, touch buttons placement, a tap starts the game, no console errors>.

Checked in a real <browser> window (<desktop/phone>, served from localhost, <date>):   <omit if no browser check was done>
- <what was seen: title, gameplay, layout, console errors>
- <offline helper active, files saved, manifest and icons load>
- <reload with the server stopped still opens the game>

Also confirmed during development (by hand-written checks, not in the harness):
- <…>

**Not yet tested:**
- <If no real-browser check was done: how it looks and plays in a real browser.>
- A full play session by a person: difficulty, how the controls feel, and how the sounds feel.
- A real physical controller (only the fake one in the harness), rumble, and whether a controller press alone is enough for the browser to start sound.
- Actually installing it as an app on a phone, tablet or computer from an https host.
- Touch controls on a real phone or tablet, and the page layout at different screen sizes.
- Sound output (the harness has no audio; the `SFX` calls do nothing there).
- Entering initials and the top-5 table in a real browser.
- <stages beyond what the bot reached, other gaps>

Run `node tests/sim.js` after any change. If you rename state variables, update the test hook at the bottom of `index.html` to match.

---

## Future enhancements

**Gameplay**
- <tuning issues found during testing first, then features of the original that were left out, then new ideas>

**Scoring and progress**
- <…>

**Presentation**
- <…>

**Controls and platforms**
- <button remapping screen, a second controller, drag-to-move, remappable keys, volume…>

**Code and testing**
- <seeded random numbers, more harness checks, a real-browser visual check…>
~~~~
