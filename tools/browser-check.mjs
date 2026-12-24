#!/usr/bin/env node
// Retro Vault browser checks: real Chrome (headless), driven over the DevTools Protocol. Nothing to install.
//
//   node tools/browser-check.mjs previews        take each game's lobby picture (games/<slug>/preview.png) from its demo
//   node tools/browser-check.mjs lobby           test the lobby: wall, previews, live demo, keys, settings, music, launch/return, offline
//   node tools/browser-check.mjs controllers     test the controller test page (controllers.html) with fake controllers
//   node tools/browser-check.mjs devices         every game, the lobby and the controller page on emulated phones, a tablet and a desktop
//   node tools/browser-check.mjs recovery        every game made to fail on purpose: the box that offers to start again
//   node tools/browser-check.mjs speed           how long each game's pictures take with the processor slowed down 6 times (--secs <n>)
//   node tools/browser-check.mjs all             devices + recovery + controllers + lobby (not speed: run that on a quiet computer)
//   node tools/browser-check.mjs pictures        remake the README's pictures in docs/ (games.png, phone.png, controllers.png, lobby.gif)
//   options: --shots <folder>  save a screenshot of every page checked     --only <slug,slug>  limit to some games
//            --at <slug>=<seconds>  when to take a preview picture (default: the game's previewAt, or 8 s into the demo)
//            --root <folder>  check another copy of the vault instead of this folder (the GitHub check uses _site/, the minified site)
//
// Serves the Retro Vault folder itself on 127.0.0.1 (a free port), starts Chrome with a throwaway profile, and cleans up.
// Chrome is found at the usual macOS/Linux/Windows places, or set CHROME=/path/to/chrome.
// What it cannot do: press buttons on a real controller, or feel a real phone. See LATER.md for that checklist.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const cmd = args[0] || 'all';
const opt = n => {
  const i = args.indexOf('--' + n);
  return i >= 0 ? args[i + 1] : null;
};
// --root <dir> checks another copy of the vault, such as the minified site from `npm run build` (_site/).
const ROOT = opt('root')
  ? path.resolve(opt('root'))
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = opt('shots');
const ONLY = opt('only') ? opt('only').split(',') : null;
const AT = Object.fromEntries(
  args
    .flatMap((a, i) => (a === '--at' ? [args[i + 1]] : []))
    .map(s => s.split('='))
    .map(([k, v]) => [k, +v])
);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const listJs = fs.readFileSync(path.join(ROOT, 'vault-games.js'), 'utf8');
const GAMES = JSON.parse(listJs.slice(listJs.indexOf('['), listJs.lastIndexOf(']') + 1)).filter(
  g => !ONLY || ONLY.includes(g.slug)
);
const SIZE = { portrait: [224, 288], landscape: [320, 240] };

let failed = 0;
const failures = []; // repeated at the end, so a failure in a long run can't scroll out of sight
const check = (ok, msg) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) {
    failed++;
    failures.push(msg);
  }
};

/* ---------- a tiny static server for the Retro Vault folder ---------- */
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.css': 'text/css',
  '.md': 'text/plain'
};
const sockets = new Set();
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/__blank') {
    // an empty page on the same address, for the pictures command to build on
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<!doctype html><title>blank</title>');
    return;
  }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (
    !f.startsWith(ROOT) ||
    f.includes(`${path.sep}.`) ||
    !fs.existsSync(f) ||
    fs.statSync(f).isDirectory()
  ) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, {
    'content-type': MIME[path.extname(f)] || 'application/octet-stream',
    'cache-control': 'no-store'
  });
  fs.createReadStream(f).pipe(res);
});
server.on('connection', s => {
  sockets.add(s);
  s.on('close', () => sockets.delete(s));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const stopServer = () =>
  new Promise(r => {
    server.close(r);
    for (const s of sockets) s.destroy();
  });

/* ---------- Chrome over the DevTools Protocol ---------- */
const CANDIDATES = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
].filter(Boolean);
const CHROME = CANDIDATES.find(p => fs.existsSync(p));
if (!CHROME) {
  console.log('SKIP no Chrome found (set CHROME=/path/to/chrome)');
  await stopServer();
  process.exit(0);
}
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-chrome-'));
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--autoplay-policy=no-user-gesture-required',
    '--hide-scrollbars',
    '--mute-audio',
    ...(process.env.CI ? ['--no-sandbox'] : []),
    'about:blank'
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] }
); // CI: Linux runners block Chrome's sandbox
const wsUrl = await new Promise((res, rej) => {
  let buf = '';
  const t = setTimeout(() => rej(new Error('Chrome did not start')), 20000);
  chrome.stderr.on('data', d => {
    buf += d;
    const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
    if (m) {
      clearTimeout(t);
      res(m[1]);
    }
  });
});
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let msgId = 0;
const pending = new Map(),
  listeners = new Set();
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { res, rej } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? rej(new Error(m.error.message)) : res(m.result);
  } else for (const f of listeners) f(m);
});
const send = (method, params = {}, sessionId) =>
  new Promise((res, rej) => {
    const id = ++msgId;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

async function cleanup() {
  try {
    ws.close();
  } catch (e) {}
  chrome.kill();
  await stopServer();
  try {
    fs.rmSync(profile, { recursive: true, force: true });
  } catch (e) {}
}

// Open a page in a fresh tab with a given screen. touch: emulate a touch screen (pointer:coarse).
// init: a script to run before the page's own scripts (for example fake controllers).
async function open(
  url,
  { width = 1280, height = 800, dpr = 1, touch = false, mobile = false, init = null } = {}
) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const P = { errors: [], targetId, sessionId };
  const s = (m, p) => send(m, p, sessionId);
  const onMsg = m => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown')
      P.errors.push(
        m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text
      );
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
      P.errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
    if (
      m.method === 'Log.entryAdded' &&
      m.params.entry.level === 'error' &&
      !/favicon/.test(m.params.entry.url || '')
    )
      P.errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Page.loadEventFired') P.loaded = true;
  };
  listeners.add(onMsg);
  await s('Page.enable');
  await s('Runtime.enable');
  await s('Log.enable');
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
  await s(
    'Emulation.setTouchEmulationEnabled',
    touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false }
  );
  await s('Emulation.setEmitTouchEventsForMouse', { enabled: touch });
  // Real controllers plugged into this computer must not press anything during a check: every page sees none,
  // unless the check plugs in fake ones (FAKE_PADS, added after this and replacing it).
  await s('Page.addScriptToEvaluateOnNewDocument', {
    source:
      'try{Object.defineProperty(Navigator.prototype,"getGamepads",{value:()=>[],configurable:true,writable:true})}catch(e){}'
  });
  if (init) await s('Page.addScriptToEvaluateOnNewDocument', { source: init });
  P.send = s;
  P.eval = async expr => {
    const r = await s('Runtime.evaluate', {
      expression: expr,
      awaitPromise: true,
      returnByValue: true
    });
    if (r.exceptionDetails)
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  P.go = async u => {
    P.loaded = false;
    await s('Page.navigate', { url: u });
    for (let i = 0; i < 200 && !P.loaded; i++) await sleep(50);
    await sleep(150);
  };
  P.reload = async () => {
    P.loaded = false;
    await s('Page.reload', {});
    for (let i = 0; i < 200 && !P.loaded; i++) await sleep(50);
    await sleep(150);
  };
  P.key = async (code, key = code) => {
    for (const type of ['keyDown', 'keyUp'])
      await s('Input.dispatchKeyEvent', {
        type,
        code,
        key,
        windowsVirtualKeyCode:
          {
            Enter: 13,
            Escape: 27,
            ArrowRight: 39,
            ArrowLeft: 37,
            ArrowDown: 40,
            ArrowUp: 38,
            KeyM: 77,
            KeyN: 78,
            KeyC: 67,
            Space: 32
          }[code] || 0
      });
  };
  P.tap = async (x, y) => {
    await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await sleep(60);
    await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  P.click = async (x, y) => {
    for (const type of ['mousePressed', 'mouseReleased'])
      await s('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  };
  P.shot = async file => {
    const { data } = await s('Page.captureScreenshot', { format: 'png' });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
  };
  P.close = async () => {
    listeners.delete(onMsg);
    await send('Target.closeTarget', { targetId });
  };
  await P.go(url);
  return P;
}

/* ---------- previews: each game's demo, photographed at its native size ---------- */
async function previews() {
  for (const g of GAMES) {
    const [w, h] = SIZE[g.screen] || SIZE.portrait;
    const P = await open(`${BASE}/games/${g.slug}/index.html#preview`, { width: w, height: h });
    await sleep((AT[g.slug] ?? g.previewAt ?? 8) * 1000); // previewAt in vault-games.js: a moment without a banner
    const file = path.join(ROOT, 'games', g.slug, 'preview.png');
    await P.shot(file);
    const kb = fs.statSync(file).size / 1024;
    check(
      P.errors.length === 0 && kb > 1,
      `previews: games/${g.slug}/preview.png ${w}x${h}, ${kb.toFixed(1)} KB${P.errors.length ? ' errors: ' + P.errors.join(' | ') : ''}`
    );
    await P.close();
  }
}

/* ---------- lobby test ---------- */
async function lobby() {
  const P = await open(`${BASE}/index.html`, { width: 1280, height: 800 });
  await sleep(600);
  const n = await P.eval(`document.querySelectorAll('a.box').length`);
  check(n === GAMES.length, `lobby: one box per game in vault-games.js (${n} of ${GAMES.length})`);
  const imgs = await P.eval(
    `Promise.all([...document.querySelectorAll('a.box img')].map(i=>i.complete?i:new Promise(r=>{i.onload=i.onerror=()=>r(i)}))).then(a=>a.map(i=>({src:i.getAttribute('src'),w:i.naturalWidth,cur:i.currentSrc})))`
  );
  check(
    imgs.every(i => i.w > 0 && /preview\.png$/.test(i.cur)),
    `lobby: every box shows its preview picture (${imgs.filter(i => /preview\.png$/.test(i.cur) && i.w).length} of ${imgs.length})`
  );
  const sizes = await P.eval(
    `[...document.querySelectorAll('a.box .mon')].map(m=>[m.offsetWidth,m.offsetHeight])`
  ); // before the selected box's zoom
  check(
    sizes.every(s => s[0] === sizes[0][0] && s[1] === sizes[0][1]),
    `lobby: every box is the same shape (${sizes[0].join('x')})`
  );
  const fits = await P.eval(
    `[...document.querySelectorAll('a.box img')].map(i=>{const r=i.getBoundingClientRect(),k=Math.min(r.width/i.naturalWidth,r.height/i.naturalHeight);return Math.round(i.naturalWidth*k)+'x'+Math.round(i.naturalHeight*k)+' in '+Math.round(r.width)+'x'+Math.round(r.height)})`
  );
  check(
    fits.length > 0,
    `lobby: pictures keep their shape inside the box (portrait ${fits[0]}${fits.length > 4 ? ', landscape ' + fits[fits.length - 1] : ''})`
  );
  check(
    (await P.eval(`document.querySelector('a.box.on')?.dataset.slug`)) === GAMES[0].slug,
    'lobby: the first game starts selected'
  );
  await sleep(1800);
  check(
    (await P.eval(`window.__vault.live`)) === `games/${GAMES[0].slug}/index.html#preview`,
    'lobby: the selected box runs the live demo (an iframe with #preview)'
  );
  check(
    (await P.eval(`document.querySelectorAll('iframe').length`)) === 1,
    'lobby: only one live demo runs at a time'
  );
  const demo = await P.eval(
    `(()=>{const f=document.querySelector('iframe');const d=f.contentDocument;return {pre:d.documentElement.classList.contains('vc-preview'),marq:getComputedStyle(d.querySelector('.marq')).display,cv:!!d.querySelector('canvas'),live:f.classList.contains('live')}})()`
  );
  check(
    demo.pre && demo.marq === 'none' && demo.cv && demo.live,
    `lobby: the demo hides the game's buttons and shows just the screen (${JSON.stringify(demo)})`
  );
  if (SHOTS) await P.shot(path.join(SHOTS, 'lobby-1280x800.png'));
  await P.key('ArrowRight');
  await sleep(1500);
  check(
    (await P.eval(`window.__vault.slug`)) === GAMES[1].slug &&
      (await P.eval(`window.__vault.live`)) === `games/${GAMES[1].slug}/index.html#preview`,
    'lobby: Right moves to the next game and its demo takes over'
  );
  check(
    (await P.eval(`document.getElementById('info').textContent`)).includes(
      GAMES[1].title.toUpperCase()
    ),
    'lobby: the details strip follows the selection'
  );
  const per = await P.eval(`window.__vault.perRow()`);
  await P.key('ArrowDown');
  await sleep(200);
  const afterDown = await P.eval(`window.__vault.sel`);
  check(
    afterDown === Math.min(GAMES.length - 1, 1 + per),
    `lobby: Down moves one row (${per} per row, now box ${afterDown + 1})`
  );
  await P.key('ArrowUp');
  await P.key('ArrowLeft');
  await sleep(1200);
  // lobby music: starts with the first key press, keeps playing, has its own switch in the shared settings.
  // Measured once the new demo has loaded: loading it can stall the page, and the music skips ahead after a stall
  // rather than play a burst of late notes, which made a 1-second count straight after the key press fail now and then.
  const m1 = await P.eval(`window.__vault.music`);
  await sleep(2000);
  const m2 = await P.eval(`window.__vault.music`);
  check(
    m1.on && m1.playing && m1.running && m2.steps >= m1.steps + 12,
    `lobby: the music starts after the first key press and keeps time (${m2.steps - m1.steps} sixteenth-note steps in 2 s at 120 BPM, 16 expected, bar ${m2.bar})`
  );
  await P.key('KeyN');
  await sleep(100);
  const m3 = await P.eval(`window.__vault.music`),
    rec0 = JSON.parse((await P.eval(`localStorage.getItem('retro-vault-settings')`)) || '{}');
  check(
    !m3.on &&
      !m3.playing &&
      rec0.music === false &&
      (await P.eval(`document.getElementById('mus').textContent`)) === 'MUSIC OFF',
    `lobby: N turns the music off and saves it in the shared settings (${JSON.stringify(rec0)})`
  );
  await P.key('KeyN');
  await sleep(100);
  check((await P.eval(`window.__vault.music`)).playing, 'lobby: N turns it back on');
  // volume and reduced motion: keys and the slider, saved in the shared settings
  await P.key('Minus', '-');
  await P.key('Minus', '-');
  await P.key('KeyR', 'r');
  await sleep(600);
  const vr = await P.eval(
    `({v:window.__vault.volume,c:window.__vault.calm,n:document.getElementById('vol').value,t:document.getElementById('mot').textContent,cls:document.documentElement.classList.contains('calm'),live:!!document.querySelector('iframe'),o:JSON.parse(localStorage.getItem('retro-vault-settings'))})`
  );
  check(
    vr.v === 0.8 && vr.n === '80' && vr.o.volume === 0.8,
    `lobby: - turns the volume down and saves it (${vr.o.volume}, slider at ${vr.n})`
  );
  check(
    vr.c && vr.cls && !vr.live && vr.o.calm === true && vr.t === 'MOTION REDUCED',
    'lobby: R reduces motion: saved, the lobby stands still and the live demo stops'
  );
  await P.key('KeyR', 'r');
  await sleep(600);
  check(
    await P.eval(`!window.__vault.calm&&!!document.querySelector('iframe')`),
    'lobby: R again brings the live demo back'
  );
  const sl = await P.eval(
    `(()=>{const e=document.getElementById('vol');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width*.5,r.top+r.height/2]})()`
  );
  await sleep(400);
  await P.click(sl[0], sl[1]);
  await sleep(100);
  check(
    await P.eval(
      `window.__vault.volume===0.5&&document.activeElement!==document.getElementById('vol')`
    ),
    'lobby: clicking the middle of the volume slider sets it to half, and the arrow keys stay with the games'
  );
  // shared sound setting: M in the lobby mutes every game
  await P.key('KeyM');
  await sleep(100);
  const rec = await P.eval(`localStorage.getItem('retro-vault-settings')`);
  check(
    JSON.parse(rec || '{}').muted === true &&
      (await P.eval(`document.getElementById('snd').textContent`)) === 'SOUND OFF',
    `lobby: M mutes and saves the shared setting (${rec})`
  );
  const m4 = await P.eval(`window.__vault.music`);
  check(m4.on && !m4.playing, 'lobby: muting also silences the music (its own switch stays on)');
  // launch, check the game got the setting, then come back
  await P.key('Enter');
  for (let i = 0; i < 60 && !(await P.eval('location.pathname')).includes(GAMES[0].slug); i++)
    await sleep(100);
  await sleep(500);
  check(
    (await P.eval('location.href')).endsWith(`/games/${GAMES[0].slug}/index.html#vault`),
    'lobby: Enter opens the selected game from the vault (#vault)'
  );
  check(
    (await P.eval(`document.getElementById('snd').textContent`)) === 'SOUND OFF' &&
      !(await P.eval(`document.getElementById('home').hidden`)),
    'lobby: the game starts muted (shared setting) and shows its VAULT button'
  );
  await P.key('KeyM');
  await sleep(100);
  await P.key('Escape');
  for (let i = 0; i < 60 && (await P.eval('location.pathname')).includes(GAMES[0].slug); i++)
    await sleep(100);
  await sleep(800);
  check(
    (await P.eval(`window.__vault && window.__vault.slug`)) === GAMES[0].slug,
    'lobby: Esc on the game title goes back to the lobby, same game selected'
  );
  check(
    (await P.eval(`document.getElementById('snd').textContent`)) === 'SOUND ON',
    'lobby: unmuting inside the game carries back to the lobby'
  );
  // the controller test page: C opens it, Esc comes back to the same game
  await P.key('ArrowRight');
  await sleep(200);
  const at = await P.eval(`window.__vault.slug`);
  await P.key('KeyC');
  for (let i = 0; i < 60 && !(await P.eval('location.pathname')).endsWith('controllers.html'); i++)
    await sleep(100);
  await sleep(300);
  check(
    (await P.eval('location.pathname+location.hash')) === `/controllers.html#${at}` &&
      (await P.eval(`document.getElementById('back').getAttribute('href')`)) === `index.html#${at}`,
    `lobby: C opens the controller test page, which knows the way back (#${at})`
  );
  await P.key('Escape');
  for (let i = 0; i < 60 && (await P.eval('location.pathname')).endsWith('controllers.html'); i++)
    await sleep(100);
  await sleep(600);
  check(
    (await P.eval(`window.__vault && window.__vault.slug`)) === at,
    'lobby: Esc on the controller page goes back to the lobby, same game selected'
  );
  // old mute key is moved into the shared record
  await P.eval(
    `localStorage.removeItem('retro-vault-settings');localStorage.setItem('retro-vault-muted','1')`
  );
  await P.reload();
  await sleep(300);
  check(
    await P.eval(
      `JSON.parse(localStorage.getItem('retro-vault-settings')).muted===true && localStorage.getItem('retro-vault-muted')===null`
    ),
    'lobby: an old saved mute (retro-vault-muted) moves into the shared settings'
  );
  await P.eval(`localStorage.setItem('retro-vault-settings','{"muted":false}')`);
  // the now-playing panel is docked to the bottom of the window, and the last row of games scrolls clear of it
  check(
    await P.eval(
      `(()=>{const r=document.getElementById('info').getBoundingClientRect();return r.height>40&&Math.abs(r.bottom-innerHeight)<2&&!!document.getElementById('play')})()`
    ),
    'lobby: the now-playing panel stays docked at the bottom of the window, with a PLAY button'
  );
  check(
    (await P.eval(`document.getElementById('info').textContent`)).includes('NO SCORES YET'),
    'lobby: a game nobody has played shows NO SCORES YET in the panel'
  );
  const lastSlug = GAMES[GAMES.length - 1].slug;
  await P.eval(
    `localStorage.setItem('retro-vault-scores',JSON.stringify({${JSON.stringify(lastSlug)}:[{n:'AKZ',s:48200},{n:'BOB',s:31000},{n:'CAT',s:9000},{n:'DAN',s:500}]}))`
  );
  for (let i = 0; i < GAMES.length; i++) await P.key('ArrowRight');
  await sleep(900);
  check(
    await P.eval(
      `(()=>{const li=[...document.querySelectorAll('#info .top li')].map(l=>l.textContent);return li.length===3&&li[0]==='1AKZ48200'&&li[2]==='3CAT9000'})()`
    ),
    'lobby: the panel lists the top three scores with initials from the shared table (retro-vault-scores)'
  );
  await P.eval(`localStorage.removeItem('retro-vault-scores')`);
  check(
    await P.eval(
      `(()=>{const b=document.querySelector('a.box.on').getBoundingClientRect(),p=document.getElementById('info').getBoundingClientRect();return window.__vault.sel===${GAMES.length - 1}&&b.bottom<=p.top+1&&document.getElementById('info').textContent.includes(${JSON.stringify(GAMES[GAMES.length - 1].title.toUpperCase())})})()`
    ),
    'lobby: the last game scrolls into view above the panel, and the panel shows it'
  );
  // narrow screen: two boxes a row
  await P.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await sleep(400);
  check(
    (await P.eval(`window.__vault.perRow()`)) === 2,
    'lobby: a phone-width screen shows two boxes a row'
  );
  const overflow = await P.eval(`document.documentElement.scrollWidth<=innerWidth+1`);
  check(overflow, 'lobby: nothing sticks out sideways on a phone-width screen');
  if (SHOTS) await P.shot(path.join(SHOTS, 'lobby-390x844.png'));
  await P.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false
  });
  // offline: the installed vault opens with the server gone
  const sw = await P.eval(`navigator.serviceWorker.ready.then(r=>!!r.active)`);
  check(sw, 'lobby: the offline helper installs');
  for (let i = 0; i < 100; i++) {
    const ok = await P.eval(`caches.keys().then(k=>k.some(n=>n.startsWith('retro-vault-')))`);
    if (ok) break;
    await sleep(100);
  }
  const cached = await P.eval(
    `caches.keys().then(async ks=>{const k=ks.find(n=>n.startsWith('retro-vault-'));const c=await caches.open(k);return (await c.keys()).map(r=>new URL(r.url).pathname)})`
  );
  const want = GAMES.map(g => `/games/${g.slug}/preview.png`).concat('/controllers.html');
  check(
    want.every(p => cached.includes(p)),
    `lobby: the vault keeps every preview picture and the controller page offline (${cached.length} files cached)`
  );
  if (P.errors.length) console.log('  console:', P.errors.join(' | '));
  check(P.errors.length === 0, 'lobby: no errors in the console');
  await stopServer();
  await P.reload();
  await sleep(800);
  const off = await P.eval(`document.querySelectorAll('a.box').length`).catch(() => 0);
  check(
    off === GAMES.length,
    `lobby: with the server stopped, the lobby still opens offline (${off} boxes)`
  );
  await P.close();
}

/* ---------- controller test page, with fake controllers ---------- */
// Replaces navigator.getGamepads before the page runs, so the checks can plug, press and unplug controllers.
const FAKE_PADS = `(()=>{window.__fake=[];window.__rumbles=[];
  navigator.getGamepads=()=>{const a=[null,null,null,null];for(const p of window.__fake)a[p.index]=p;return a};
  window.__plug=(index,o={})=>{const p={index,id:o.id||('Vault Test Pad '+(index+1)+' (STANDARD GAMEPAD Vendor: 0000 Product: 000'+index+')'),connected:true,
    mapping:o.mapping==null?'standard':o.mapping,timestamp:0,buttons:Array.from({length:o.buttons||17},()=>({pressed:false,value:0})),axes:new Array(o.axes||4).fill(0),
    vibrationActuator:o.noRumble?null:{playEffect:(t,e)=>{window.__rumbles.push([index,e.duration]);return Promise.resolve('complete')}}};window.__fake.push(p);return true};
  window.__unplug=i=>{window.__fake=window.__fake.filter(p=>p.index!==i);return true};
  window.__btn=(i,b,v)=>{window.__fake.find(p=>p.index===i).buttons[b]={pressed:v>.5,value:v};return true};
  window.__axes=(i,a)=>{const p=window.__fake.find(p=>p.index===i);a.forEach((v,k)=>p.axes[k]=v);return true};})()`;
async function controllers() {
  const P = await open(`${BASE}/controllers.html#${GAMES[2 % GAMES.length].slug}`, {
    width: 1280,
    height: 800,
    init: FAKE_PADS
  });
  await sleep(300);
  check(
    await P.eval(
      `!document.getElementById('wait').hidden && __pads.count===0 && document.getElementById('count').textContent==='0 CONNECTED'`
    ),
    'controllers: with none connected, it asks for a button press'
  );
  await P.eval(`__plug(0)`);
  await P.eval(`__plug(1)`);
  await sleep(200);
  const cards = await P.eval(`[...document.querySelectorAll('.card h2')].map(h=>h.textContent)`);
  check(
    cards.join() === 'CONTROLLER 1,CONTROLLER 2' &&
      (await P.eval(`document.getElementById('wait').hidden`)),
    `controllers: two controllers get a card each (${cards.join(', ')})`
  );
  check(
    (await P.eval(`__rumbles.length`)) >= 2,
    'controllers: each new controller buzzes once, to show which card is which'
  );
  const lit = (i, sel) =>
    P.eval(`!!__pads.card(${i}).querySelector('${sel}').classList.contains('on')`);
  await P.eval(`__btn(0,0,1)`);
  await sleep(80);
  check(
    (await lit(0, '[data-b="0"]')) &&
      !(await lit(1, '[data-b="0"]')) &&
      (await lit(0, '[data-act="FIRE"]')) &&
      !(await lit(1, '[data-act="FIRE"]')),
    'controllers: pressing A on controller 1 lights A and FIRE on its card only'
  );
  await P.eval(`__btn(0,0,0)`);
  await P.eval(`__btn(0,12,1)`);
  await sleep(80);
  check(
    (await P.eval(`__pads.card(0).querySelector('[data-move]').textContent`)) === 'MOVE: UP' &&
      (await lit(0, '[data-b="12"]')),
    'controllers: the d-pad lights up and shows as a move'
  );
  await P.eval(`__btn(0,12,0)`);
  await P.eval(`__axes(1,[1,0])`);
  await sleep(80);
  const st = await P.eval(
    `({cx:+__pads.card(1).querySelector('[data-s="0"]').getAttribute('cx'),move:__pads.card(1).querySelector('[data-move]').textContent,st:__pads.card(1).querySelector('.st').textContent})`
  );
  check(
    st.cx > 120 && st.move === 'MOVE: RIGHT' && /PAST/.test(st.st),
    `controllers: the left stick moves its dot and counts as a move past the dead zone (${JSON.stringify(st)})`
  );
  await P.eval(`__axes(1,[0.2,0])`);
  await sleep(80);
  const st2 = await P.eval(
    `({move:__pads.card(1).querySelector('[data-move]').textContent,st:__pads.card(1).querySelector('.st').textContent})`
  );
  check(
    st2.move === 'MOVE: NONE' && /INSIDE/.test(st2.st),
    `controllers: a small stick push stays inside the dead zone, as games read it (${st2.st})`
  );
  await P.eval(`__axes(1,[0,0])`);
  await P.eval(`__btn(0,7,0.5)`);
  await sleep(80);
  check(
    +(await P.eval(`__pads.card(0).querySelector('[data-t="7"]').getAttribute('height')`)) === 10,
    'controllers: a half-pressed trigger fills half way'
  );
  await P.eval(`__btn(0,7,0)`);
  const r0 = await P.eval(`__rumbles.length`);
  await P.eval(`__pads.card(0).querySelector('[data-rumble="1"]').click()`);
  await P.eval(`__btn(1,4,1)`);
  await P.eval(`__btn(1,5,1)`);
  await sleep(80);
  const rs = await P.eval(`__rumbles.slice(${r0})`);
  check(
    rs.some(r => r[0] === 0) && rs.some(r => r[0] === 1),
    `controllers: the RUMBLE button and L1 + R1 each buzz their own controller (${JSON.stringify(rs)})`
  );
  await P.eval(`__btn(1,4,0)`);
  await P.eval(`__btn(1,5,0)`);
  await P.eval(
    `__plug(2,{mapping:'',buttons:20,axes:6,noRumble:true,id:'Odd Stick (Vendor: 1234 Product: 5678)'})`
  );
  await sleep(120);
  const odd = await P.eval(
    `(()=>{const c=__pads.card(2);return {tag:c.querySelector('.tag').textContent,b:c.querySelectorAll('[data-rawb] span').length,a:c.querySelectorAll('[data-rawa] span').length,rumble:c.querySelector('.rumble').textContent}})()`
  );
  check(
    /NON-STANDARD/.test(odd.tag) && odd.b === 20 && odd.a === 6 && /NO RUMBLE/.test(odd.rumble),
    `controllers: an odd controller is flagged non-standard, with all ${odd.b} buttons and ${odd.a} axes listed`
  );
  await P.eval(`__btn(2,17,1)`);
  await sleep(80);
  check(
    await P.eval(
      `__pads.card(2).querySelectorAll('[data-rawb] span')[17].classList.contains('on')`
    ),
    'controllers: an extra button lights in the raw list'
  );
  if (SHOTS) await P.shot(path.join(SHOTS, 'controllers-1280x800.png'));
  await P.eval(`__unplug(1)`);
  await sleep(120);
  check(
    (await P.eval(`[...document.querySelectorAll('.card h2')].map(h=>h.textContent).join()`)) ===
      'CONTROLLER 1,CONTROLLER 3' &&
      (await P.eval(`document.getElementById('count').textContent`)) === '2 CONNECTED',
    'controllers: unplugging one removes only its card'
  );
  await P.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await sleep(300);
  check(
    await P.eval(`document.documentElement.scrollWidth<=innerWidth+1`),
    'controllers: nothing sticks out sideways on a phone-width screen'
  );
  if (SHOTS) await P.shot(path.join(SHOTS, 'controllers-390x844.png'));
  await P.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false
  });
  const back = `/index.html#${GAMES[2 % GAMES.length].slug}`;
  await P.eval(`__btn(0,8,1)`);
  await P.eval(`__btn(0,9,1)`);
  await sleep(400);
  check(
    (await P.eval('location.pathname+location.hash')).endsWith(
      'controllers.html#' + GAMES[2 % GAMES.length].slug
    ),
    'controllers: a short Start + Select press does not leave'
  );
  for (let i = 0; i < 40 && (await P.eval('location.pathname')).endsWith('controllers.html'); i++)
    await sleep(100);
  await sleep(300);
  check(
    (await P.eval('location.pathname+location.hash')) === back,
    `controllers: holding Start + Select goes back to the lobby (${back})`
  );
  if (P.errors.length) console.log('  console:', P.errors.join(' | '));
  check(P.errors.length === 0, 'controllers: no errors in the console');
  await P.close();
}

/* ---------- device pass: emulated screens ---------- */
const DEVICES = [
  { name: 'phone portrait', width: 390, height: 844, dpr: 3, touch: true, mobile: true },
  { name: 'phone landscape', width: 844, height: 390, dpr: 3, touch: true, mobile: true },
  { name: 'tablet', width: 1024, height: 768, dpr: 2, touch: true, mobile: true },
  { name: 'desktop', width: 1440, height: 900, dpr: 1, touch: false, mobile: false }
];
async function devices() {
  for (const d of DEVICES) {
    for (const g of GAMES) {
      const P = await open(`${BASE}/games/${g.slug}/index.html`, d);
      await sleep(500);
      const r =
        await P.eval(`(()=>{const c=document.querySelector('canvas').getBoundingClientRect(),vw=innerWidth,vh=innerHeight;
        const btns=[...document.querySelectorAll('.pad button,.fire,.btns button')].filter(b=>getComputedStyle(b).display!=='none'&&b.offsetParent).map(b=>b.getBoundingClientRect());
        const hit=btns.some(b=>b.left<c.right-2&&b.right>c.left+2&&b.top<c.bottom-2&&b.bottom>c.top+2);
        const off=btns.some(b=>b.left<-1||b.top<-1||b.right>vw+1||b.bottom>vh+1);
        return {coarse:matchMedia('(pointer:coarse)').matches,cw:Math.round(c.width),ch:Math.round(c.height),inside:c.left>=-1&&c.top>=-1&&c.right<=vw+1&&c.bottom<=vh+1,share:+(c.width*c.height/(vw*vh)).toFixed(2),btns:btns.length,hit,off,small:btns.some(b=>b.width<40||b.height<40),sx:document.documentElement.scrollWidth>vw+1}})()`);
      const okTouch = d.touch
        ? r.coarse && r.btns > 0 && !r.hit && !r.off && !r.small
        : r.btns === 0;
      const ok = r.inside && !r.sx && okTouch && r.share > (d.touch ? 0.12 : 0.25);
      check(
        ok,
        `devices: ${g.slug} on ${d.name} ${d.width}x${d.height}: screen ${r.cw}x${r.ch} (${Math.round(r.share * 100)}% of the window)${d.touch ? `, ${r.btns} touch buttons${r.hit ? ' COVER THE SCREEN' : ''}${r.off ? ' OFF SCREEN' : ''}${r.small ? ' TOO SMALL' : ''}` : ''}${r.inside ? '' : ', SCREEN CUT OFF'}${r.sx ? ', SIDEWAYS SCROLL' : ''}`
      );
      // the first-time controls card: everything fits, and a tap on its volume slider or motion button sets them
      // without closing it
      const box = `(q=>{const b=document.querySelector(q).getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.left,b.top,b.right,b.bottom]})`;
      const k = await P.eval(
        `(()=>{const c=document.querySelector('.vc-card'),b=c.getBoundingClientRect(),i=[...c.querySelectorAll('h2,.vc-g>*,.vc-s em,.vc-o>*,.vc-f')].map(e=>e.getBoundingClientRect());return {up:!c.hidden,fits:i.every(r=>r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1)}})()`
      );
      if (SHOTS) await P.shot(path.join(SHOTS, `card-${g.slug}-${d.name.replace(' ', '-')}.png`));
      const hit = d.touch ? P.tap : P.click;
      for (const q of ['.vc-o input', '.vc-o button']) {
        const b = await P.eval(`${box}('${q}')`);
        await hit(b[0], b[1]);
        await sleep(120);
      }
      const set = await P.eval(
        `({o:JSON.parse(localStorage.getItem('retro-vault-settings')),up:!document.querySelector('.vc-card').hidden})`
      );
      check(
        k.up && k.fits && set.up && set.o.volume === 0.5 && set.o.calm === true,
        `devices: ${g.slug} on ${d.name}: the controls card fits${k.fits ? '' : ' NOT'}, its slider sets the volume (${set.o.volume}) and its button the motion (${set.o.calm ? 'reduced' : 'full'}) without closing it`
      );
      await P.eval(
        `localStorage.removeItem('retro-vault-settings');dispatchEvent(new StorageEvent('storage',{key:'retro-vault-settings'}))` // the next device is a first visit again
      );
      // a tap (or click) starts the game; let it run a few seconds
      const c = await P.eval(
        `(()=>{const c=document.querySelector('canvas').getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/12]})()` // near the top, clear of the card's slider
      );
      if (d.touch) await P.tap(c[0], c[1]);
      else await P.key('Space', ' ');
      await sleep(1200);
      const closed = await P.eval(`document.querySelector('.vc-card').hidden`);
      if (d.touch) await P.tap(c[0], c[1]);
      else await P.key('Space', ' ');
      await sleep(2500);
      if (SHOTS) await P.shot(path.join(SHOTS, `${g.slug}-${d.name.replace(' ', '-')}.png`));
      check(
        closed && P.errors.length === 0,
        `devices: ${g.slug} on ${d.name}: ${closed ? '' : 'THE CARD DID NOT CLOSE, '}starts and runs with no console errors${P.errors.length ? ': ' + P.errors.join(' | ') : ''}`
      );
      await P.close();
    }
    const C = await open(`${BASE}/controllers.html`, { ...d, init: FAKE_PADS });
    await C.eval(`__plug(0)`);
    await C.eval(`__plug(1)`);
    await sleep(400);
    const cr = await C.eval(
      `({sx:document.documentElement.scrollWidth>innerWidth+1,cards:__pads.count,w:Math.round(document.querySelector('.card').getBoundingClientRect().width)})`
    );
    if (SHOTS) await C.shot(path.join(SHOTS, `controllers-${d.name.replace(' ', '-')}.png`));
    check(
      !cr.sx && cr.cards === 2 && C.errors.length === 0,
      `devices: controller page on ${d.name}: ${cr.cards} cards ${cr.w} px wide, no sideways scroll${C.errors.length ? ', errors: ' + C.errors.join(' | ') : ''}`
    );
    await C.close();
    const L = await open(`${BASE}/index.html`, d);
    await sleep(1500);
    const lr = await L.eval(
      `({sx:document.documentElement.scrollWidth>innerWidth+1,per:window.__vault.perRow(),live:!!document.querySelector('iframe')})`
    );
    if (SHOTS) await L.shot(path.join(SHOTS, `lobby-${d.name.replace(' ', '-')}.png`));
    check(
      !lr.sx && L.errors.length === 0,
      `devices: lobby on ${d.name}: ${lr.per} boxes a row, live demo ${lr.live ? 'on' : 'off'}, no sideways scroll${L.errors.length ? ', errors: ' + L.errors.join(' | ') : ''}`
    );
    await L.close();
  }
}

/* ---------- pictures: remake the README's pictures in docs/ ---------- */
// docs/games.png  every game's preview picture (games/<slug>/preview.png) at 2x, portrait games first
// docs/phone.png  a game on an emulated phone in landscape, with its touch buttons (PHONE_GAME)
// docs/controllers.png  the controller test page with two fake controllers
// docs/lobby.gif  the lobby stepping through a few games' live demos, encoded by a small GIF writer in Chrome
const PHONE_GAME = 'cornered';
async function pictures() {
  const DOCS = path.join(ROOT, 'docs');
  const save = (file, b64) => {
    fs.writeFileSync(path.join(DOCS, file), Buffer.from(b64, 'base64'));
    const kb = fs.statSync(path.join(DOCS, file)).size / 1024;
    check(kb > 5, `pictures: docs/${file} ${kb.toFixed(0)} KB`);
  };
  const snap = async (P, clip) =>
    (await P.send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip } : {}) })).data;

  // every game, at twice its native size (whole pixels stay sharp)
  const port = GAMES.filter(g => g.screen !== 'landscape');
  const land = GAMES.filter(g => g.screen === 'landscape');
  const G = await open(`${BASE}/__blank`, { width: 3000, height: 2000 });
  const box = await G.eval(`(async()=>{
    const B=${JSON.stringify(BASE)},rows=[${JSON.stringify(port.map(g => g.slug))},${JSON.stringify(land.map(g => g.slug))}];
    document.body.style.cssText='margin:0;background:#14112a';
    const W=document.createElement('div');W.style.cssText='display:inline-flex;flex-direction:column;align-items:center;gap:24px;padding:24px';
    document.body.append(W);
    for(const slugs of rows){const per=slugs.length>6?Math.ceil(slugs.length/Math.ceil(slugs.length/5)):slugs.length;
      for(let i=0;i<slugs.length;i+=per){const R=document.createElement('div');R.style.cssText='display:flex;gap:24px';
        for(const s of slugs.slice(i,i+per)){const im=new Image();im.src=B+'/games/'+s+'/preview.png';
          await im.decode();im.style.cssText='image-rendering:pixelated;width:'+im.naturalWidth*2+'px;height:'+im.naturalHeight*2+'px';R.append(im)}
        W.append(R)}}
    const r=W.getBoundingClientRect();return {width:Math.ceil(r.width),height:Math.ceil(r.height)}})()`);
  save('games.png', await snap(G, { x: 0, y: 0, ...box, scale: 1 }));
  await G.close();

  // a phone in landscape: start the game with a tap, like a player would
  const ph = { width: 844, height: 390, dpr: 1.5, touch: true, mobile: true };
  const P = await open(`${BASE}/games/${PHONE_GAME}/index.html`, ph);
  await sleep(500);
  const c = await P.eval(
    `(()=>{const c=document.querySelector('canvas').getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2]})()`
  );
  await P.tap(c[0], c[1]);
  await sleep(1200);
  await P.tap(c[0], c[1]);
  await sleep(2600);
  save('phone.png', await snap(P));
  await P.close();

  // the controller test page with two controllers
  const C = await open(`${BASE}/controllers.html`, { width: 1440, height: 900, init: FAKE_PADS });
  await C.eval(`__plug(0)`);
  await C.eval(`__plug(1)`);
  await sleep(600);
  save('controllers.png', await snap(C));
  await C.close();

  // the lobby: a 1280x720 window shrunk to 800x450 (the top two rows), stepping right through three live demos
  const L = await open(`${BASE}/index.html`, { width: 1280, height: 720 });
  await sleep(2500);
  const frames = [];
  let t = Date.now();
  const grab = async ms => {
    for (const end = Date.now() + ms; Date.now() < end;) {
      const f = await snap(L, { x: 0, y: 0, width: 1280, height: 720, scale: 0.625 });
      const now = Date.now();
      if (frames.length) frames[frames.length - 1].ms = now - t;
      frames.push({ f, ms: 100 });
      t = now;
      await sleep(Math.max(0, 90 - (Date.now() - now)));
    }
  };
  for (let i = 0; i < 3; i++) {
    await grab(3200);
    await L.key('ArrowRight');
  }
  await grab(3200);
  await L.close();
  const E = await open(`${BASE}/__blank`, { width: 200, height: 200 });
  await E.eval(GIF_WRITER);
  for (const { f, ms } of frames) await E.eval(`__gif.add(${JSON.stringify(f)},${ms})`);
  save('lobby.gif', await E.eval(`__gif.finish()`));
  check(frames.length > 40, `pictures: the lobby GIF has ${frames.length} frames`);
  await E.close();
}

// A small GIF writer that runs in a page: one shared 255-colour palette (median cut over every frame),
// each frame after the first stores only the box that changed, with unchanged pixels see-through.
const GIF_WRITER = `window.__gif=(()=>{const F=[];let W=0,H=0;
  const add=async(b64,ms)=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();
    W=im.naturalWidth;H=im.naturalHeight;const c=new OffscreenCanvas(W,H),x=c.getContext('2d');x.drawImage(im,0,0);
    F.push({px:x.getImageData(0,0,W,H).data,ms});return F.length};
  const key=(d,i)=>((d[i]>>3)<<10)|((d[i+1]>>3)<<5)|(d[i+2]>>3);
  function palette(){const hist=new Uint32Array(32768);for(const f of F)for(let i=0;i<f.px.length;i+=4)hist[key(f.px,i)]++;
    let boxes=[[...hist.keys()].filter(k=>hist[k])];
    const ch=(k,a)=>(k>>(10-5*a))&31;
    while(boxes.length<255){let bi=-1,best=0,axis=0;
      boxes.forEach((b,i)=>{if(b.length<2)return;for(let a=0;a<3;a++){let lo=31,hi=0,n=0;for(const k of b){const v=ch(k,a);if(v<lo)lo=v;if(v>hi)hi=v;n+=hist[k]}
        const s=(hi-lo)*Math.sqrt(n);if(s>best){best=s;bi=i;axis=a}}});
      if(bi<0)break;const b=boxes[bi].sort((p,q)=>ch(p,axis)-ch(q,axis));
      let tot=0;for(const k of b)tot+=hist[k];let acc=0,m=0;for(;m<b.length-1;m++){acc+=hist[b[m]];if(acc*2>=tot)break}
      boxes.splice(bi,1,b.slice(0,m+1),b.slice(m+1))}
    return boxes.map(b=>{let r=0,g=0,bl=0,n=0;for(const k of b){const w=hist[k];r+=ch(k,0)*w;g+=ch(k,1)*w;bl+=ch(k,2)*w;n+=w}
      return [r,g,bl].map(v=>Math.min(255,Math.round(v/n*255/31)))})}
  function lzw(idx,out){const clear=256,eoi=257;let size=9,next=258,cur=0,nb=0;const d=new Map(),bytes=[];
    const emit=c=>{cur|=c<<nb;nb+=size;while(nb>=8){bytes.push(cur&255);cur>>>=8;nb-=8}};
    emit(clear);let p=idx[0];
    for(let i=1;i<idx.length;i++){const k=idx[i],kk=p*256+k,v=d.get(kk);if(v!==undefined){p=v;continue}
      emit(p);if(next<4096){d.set(kk,next++);if(next>(1<<size)&&size<12)size++}else{emit(clear);d.clear();size=9;next=258}p=k}
    emit(p);emit(eoi);if(nb>0)bytes.push(cur&255);
    out.push(8);for(let i=0;i<bytes.length;i+=255){const s=bytes.slice(i,i+255);out.push(s.length,...s)}out.push(0)}
  function finish(){const pal=palette(),N=pal.length,T=255,map=new Int16Array(32768).fill(-1);
    const near=k=>{if(map[k]>=0)return map[k];const r=(k>>10)*255/31,g=((k>>5)&31)*255/31,b=(k&31)*255/31;let bi=0,bd=1e9;
      pal.forEach((c,i)=>{const e=(c[0]-r)**2*2+(c[1]-g)**2*4+(c[2]-b)**2*3;if(e<bd){bd=e;bi=i}});return map[k]=bi};
    const o=[...'GIF89a'].map(c=>c.charCodeAt(0)),u16=v=>[v&255,v>>8];
    o.push(...u16(W),...u16(H),0xf7,0,0);for(let i=0;i<256;i++)o.push(...(pal[i]||[0,0,0]));
    o.push(0x21,0xff,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);
    let prev=null;
    for(const f of F){const q=new Uint8Array(W*H);for(let i=0;i<W*H;i++)q[i]=near(key(f.px,i*4));
      let x0=0,y0=0,x1=W-1,y1=H-1;
      if(prev){x0=W;y0=H;x1=-1;y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(q[y*W+x]!==prev[y*W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
        if(x1<0){x0=y0=x1=y1=0}}
      const w=x1-x0+1,h=y1-y0+1,idx=new Uint8Array(w*h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y+y0)*W+x+x0;idx[y*w+x]=prev&&q[i]===prev[i]?T:q[i]}
      o.push(0x21,0xf9,4,(1<<2)|1,...u16(Math.max(2,Math.round(f.ms/10))),T,0);
      o.push(0x2c,...u16(x0),...u16(y0),...u16(w),...u16(h),0);lzw(idx,o);prev=q}
    o.push(0x3b);let s='';const a=new Uint8Array(o);for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));
    return btoa(s)}
  return {add,finish}})();true`;

/* ---------- recovery: when a game's code keeps failing, a box offers to start it again ---------- */
async function recovery() {
  for (const g of GAMES)
    for (const d of [DEVICES[0], DEVICES[3]]) {
      const P = await open(`${BASE}/games/${g.slug}/index.html`, d);
      await sleep(400);
      if (d.touch) await P.tap(d.width / 2, d.height * 0.2);
      else await P.key('Space', ' ');
      await sleep(300);
      const quiet = P.errors.length;
      await P.eval(
        `window.__born=1;CanvasRenderingContext2D.prototype.fillRect=()=>{throw new Error('test: drawing broke')}`
      );
      await sleep(1900); // half a second of failures, then the moment in which presses don't count
      const r = await P.eval(
        `(()=>{const e=document.querySelector('.vc-err');if(!e)return {};const b=e.getBoundingClientRect(),k=[...e.children].map(x=>x.getBoundingClientRect());return {up:true,text:e.textContent,fits:k.every(r=>r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1)}})()`
      );
      if (SHOTS) await P.shot(path.join(SHOTS, `stuck-${g.slug}-${d.name.replace(' ', '-')}.png`));
      const c = await P.eval(
        `(()=>{const b=document.querySelector('canvas').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})()`
      );
      if (d.touch) await P.tap(c[0], c[1]);
      else await P.key('Space', ' ');
      await sleep(900);
      const again = await P.eval(`!window.__born&&!document.querySelector('.vc-err')`);
      check(
        quiet === 0 && r.up && r.fits && /drawing broke/.test(r.text) && again,
        `recovery: ${g.slug} on ${d.name}: a game that keeps failing shows a box that fits, and a ${d.touch ? 'tap' : 'key'} starts it again${r.up ? '' : ' (NO BOX)'}${r.up && !r.fits ? ' (CUT OFF)' : ''}${again ? '' : ' (DID NOT RESTART)'}`
      );
      await P.close();
    }
}

/* ---------- speed: how much work each picture takes on a slow phone ---------- */
// Runs each game's demo on a phone-sized screen with the processor slowed down 6 times, and times all the work for each
// picture: moving everything, drawing it and painting the pixels, with no graphics chip to help (a real phone has one,
// so this is harsher). 60 pictures a second leaves 16.7 ms for each.
const SLOW = 6;
const TIMER = `(()=>{const r=window.requestAnimationFrame.bind(window),g=HTMLCanvasElement.prototype.getContext;let screen=null;
  HTMLCanvasElement.prototype.getContext=function(k,o){const c=g.call(this,k,{...o,willReadFrequently:true});if(this.isConnected)screen=c;return c};
  window.__work=[];window.__at=[];
  window.requestAnimationFrame=f=>r(t=>{const a=performance.now();f(t);if(screen)screen.getImageData(0,0,1,1);window.__work.push(performance.now()-a);window.__at.push(t)})})()`;
async function speed() {
  const secs = +(opt('secs') || 12);
  for (const g of GAMES) {
    const P = await open(`${BASE}/games/${g.slug}/index.html#preview`, {
      ...DEVICES[g.screen === 'landscape' ? 1 : 0],
      init: TIMER
    });
    await P.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
    await sleep(2000); // loading and warming up
    await P.eval(`window.__work.length=window.__at.length=0`);
    await sleep(secs * 1000);
    const r = await P.eval(
      `(()=>{const w=[...__work].sort((a,b)=>a-b),q=p=>w[Math.min(w.length-1,Math.floor(w.length*p))],t=__at;return {n:w.length,mid:q(.5),p95:q(.95),max:w[w.length-1],fps:(t.length-1)/((t[t.length-1]-t[0])/1000)}})()`
    );
    check(
      r.n > 20 && r.p95 < 16.7,
      `speed: ${g.slug} with the processor ${SLOW} times slower: ${r.mid.toFixed(1)} ms per picture, 95% under ${r.p95.toFixed(1)} ms (16.7 is the limit), worst ${r.max.toFixed(1)} ms, ${r.fps.toFixed(0)} pictures a second`
    );
    if (SHOTS) await P.shot(path.join(SHOTS, `speed-${g.slug}.png`));
    await P.close();
  }
}

try {
  if (cmd === 'pictures') await pictures();
  else if (cmd === 'previews') await previews();
  else if (cmd === 'lobby') await lobby();
  else if (cmd === 'controllers') await controllers();
  else if (cmd === 'devices') await devices();
  else if (cmd === 'recovery') await recovery();
  else if (cmd === 'speed') await speed();
  else if (cmd === 'all') {
    await devices();
    await recovery();
    await controllers();
    await lobby();
  } // the lobby test stops the server, so it goes last
  else {
    console.log(
      'usage: node tools/browser-check.mjs previews|lobby|controllers|devices|recovery|speed|all|pictures [--shots dir] [--only slug,slug] [--at slug=secs]'
    );
  }
} catch (e) {
  check(false, 'runtime error: ' + e.stack);
}
await cleanup();
console.log(
  failed
    ? `\n${failed} check(s) failed:\n` + failures.map(m => '  FAIL ' + m).join('\n')
    : '\nAll checks passed'
);
process.exit(failed ? 1 : 0);
