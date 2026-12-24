#!/usr/bin/env node
// The same quick checks in the other two browser engines, since browser-check.mjs only uses Chrome:
//   node tools/engine-check.mjs webkit     Safari's engine (needs a Mac; builds tools/webkit-driver.m with clang)
//   node tools/engine-check.mjs firefox    Firefox (found at the usual places, or set FIREFOX=/path/to/firefox)
//   node tools/engine-check.mjs all        both; an engine this computer doesn't have is skipped and says so
//   options: --shots <folder>  save a picture of every page     --only <slug,slug>  limit to some games
//            --root <folder>  check another copy of the vault (such as _site/, the minified site)
//            --need  fail instead of skipping when the engine isn't there (for scripts)
// For every game: it opens without errors, the font loads, the screen and the controls card fit a phone and a desktop,
// keys start and play it, the demo runs at full pace, and settings are saved. Then the lobby and the controller page.
// It is Safari's engine on a Mac, not an iPhone: touch, Add to Home Screen and sound on a phone still need a real one.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2),
  which = args[0] || 'all',
  opt = n => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : null),
  HERE = path.dirname(fileURLToPath(import.meta.url)),
  ROOT = path.resolve(opt('root') || path.join(HERE, '..')),
  SHOTS = opt('shots') && path.resolve(opt('shots')),
  ONLY = opt('only') && opt('only').split(','),
  // Pages checked at the same time: fewer on a small computer (GitHub's Macs have 3 cores and no graphics chip), where
  // several at once would slow each other down and be blamed on the games.
  LANES = Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2))),
  sleep = ms => new Promise(r => setTimeout(r, ms));
const list = fs.readFileSync(path.join(ROOT, 'vault-games.js'), 'utf8'),
  ALL = JSON.parse(list.slice(list.indexOf('['), list.lastIndexOf(']') + 1)),
  GAMES = ALL.filter(g => !ONLY || ONLY.includes(g.slug));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-engine-'));
// No answer in 20 seconds is a failure, not a wait.
const answer = (waiting, n, what, res, rej) => {
  const t = setTimeout(() => {
    waiting.delete(n);
    rej(new Error('no answer to ' + what));
  }, 20000);
  waiting.set(n, { res: v => (clearTimeout(t), res(v)), rej: e => (clearTimeout(t), rej(e)) });
};
const failures = [];
const check = (ok, msg) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures.push(msg);
};

/* ---------- a tiny static server for the vault ---------- */
const MIME = { html: 'text/html', js: 'text/javascript', png: 'image/png', css: 'text/css' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory())
    return r.writeHead(404).end();
  r.writeHead(200, {
    'content-type': MIME[path.extname(f).slice(1)] || 'application/octet-stream'
  });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// Runs before each page's own code: remember every error, and see no real controllers.
const INIT = `window.__errs=[];addEventListener('error',e=>__errs.push(String(e.message||'could not load '+(e.target&&e.target.src))),true);
addEventListener('unhandledrejection',e=>__errs.push('promise: '+e.reason));
{const c=console.error;console.error=(...a)=>{__errs.push(a.join(' '));c.apply(console,a)}}
try{Object.defineProperty(Navigator.prototype,'getGamepads',{value:()=>[],configurable:true})}catch(e){}
window.__frames=0;{const f=()=>{__frames++;requestAnimationFrame(f)};requestAnimationFrame(f)}
window.__key=(code,type)=>dispatchEvent(new KeyboardEvent(type,{code,key:code,bubbles:true,cancelable:true}));`;

/* ---------- the engines: each gives open(url, w, h), eval(body of an async function), shot(file), close() ---------- */
async function webkit() {
  const exe = path.join(TMP, 'webkit-driver');
  if (!fs.existsSync(exe))
    execFileSync('clang', [
      '-fobjc-arc',
      ...['-framework', 'Cocoa', '-framework', 'WebKit'],
      path.join(HERE, 'webkit-driver.m'),
      ...['-o', exe]
    ]);
  const p = spawn(exe, { stdio: ['pipe', 'pipe', 'inherit'] }),
    waiting = new Map();
  let n = 0;
  createInterface({ input: p.stdout }).on('line', l => {
    const m = JSON.parse(l),
      w = waiting.get(m.id);
    waiting.delete(m.id);
    if (w) m.error ? w.rej(new Error(m.error)) : w.res(m.value);
  });
  p.on('exit', () => waiting.forEach(w => w.rej(new Error('the WebKit window closed'))));
  const send = o =>
    new Promise((res, rej) => {
      answer(waiting, ++n, o.cmd, res, rej);
      p.stdin.write(JSON.stringify({ id: n, ...o }) + '\n');
    });
  return {
    open: (url, w, h) => send({ cmd: 'open', url, w, h, init: INIT }),
    eval: async js =>
      JSON.parse(
        await send({
          cmd: 'eval',
          js: `const v=await(async()=>{${js}})();return JSON.stringify(v??null)`
        })
      ),
    shot: file => send({ cmd: 'shot', file }),
    close: async () => p.stdin.end()
  };
}
const FIREFOX = [
  process.env.FIREFOX,
  '/Applications/Firefox.app/Contents/MacOS/firefox',
  '/usr/bin/firefox',
  '/snap/bin/firefox',
  'C:\\Program Files\\Mozilla Firefox\\firefox.exe'
].find(p => p && fs.existsSync(p));
async function firefox() {
  const profile = fs.mkdtempSync(path.join(TMP, 'firefox-'));
  fs.writeFileSync(
    path.join(profile, 'user.js'),
    'user_pref("media.autoplay.default",0);user_pref("media.autoplay.blocking_policy",0);user_pref("media.volume_scale","0.0");user_pref("datareporting.policy.dataSubmissionEnabled",false);user_pref("app.update.enabled",false);'
  );
  const p = spawn(
    FIREFOX,
    ['--headless', '--no-remote', '--remote-debugging-port=0', '--profile', profile],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  const url = await new Promise((res, rej) => {
    let b = '';
    const t = setTimeout(() => rej(new Error('Firefox did not start: ' + b.slice(-300))), 40000);
    p.stderr.on('data', d => {
      b += d;
      const m = b.match(/WebDriver BiDi listening on (ws:\/\/\S+)/);
      if (m) {
        clearTimeout(t);
        res(m[1]);
      }
    });
  });
  const ws = new WebSocket(url + '/session'),
    waiting = new Map();
  let n = 0;
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = () => j(new Error('could not connect to Firefox'));
  });
  ws.onmessage = e => {
    const m = JSON.parse(e.data),
      w = waiting.get(m.id);
    waiting.delete(m.id);
    if (w) m.type === 'error' ? w.rej(new Error(m.message)) : w.res(m.result);
  };
  const send = (method, params) =>
    new Promise((res, rej) => {
      answer(waiting, ++n, method, res, rej);
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  await send('session.new', { capabilities: {} });
  await send('script.addPreloadScript', { functionDeclaration: `()=>{${INIT}}` });
  let context = null;
  return {
    open: async (url, width, height) => {
      const old = context;
      context = (await send('browsingContext.create', { type: 'tab' })).context;
      if (old) await send('browsingContext.close', { context: old });
      await send('browsingContext.setViewport', { context, viewport: { width, height } });
      await send('browsingContext.navigate', { context, url, wait: 'complete' });
    },
    eval: async js => {
      const r = await send('script.evaluate', {
        expression: `(async()=>{const v=await(async()=>{${js}})();return JSON.stringify(v??null)})()`,
        target: { context },
        awaitPromise: true
      });
      if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
      return JSON.parse(r.result.value);
    },
    shot: async file =>
      fs.writeFileSync(
        file,
        Buffer.from((await send('browsingContext.captureScreenshot', { context })).data, 'base64')
      ),
    close: async () => {
      ws.close();
      p.kill();
      await new Promise(r => (p.exitCode !== null ? r() : p.on('exit', r)));
    }
  };
}

/* ---------- the checks ---------- */
const PICTURE = `const s=document.querySelector('canvas').toDataURL();let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h`;
const errs = `return [...__errs,...[...document.querySelectorAll('iframe')].flatMap(f=>f.contentWindow.__errs||[])]`;
const press = async (B, code) => {
  await B.eval(`__key('${code}','keydown')`);
  await sleep(70);
  await B.eval(`__key('${code}','keyup')`);
};
// Wait for something on the page, up to 10 seconds (a slow computer needs longer to load the lobby's demo).
const until = async (B, js) => {
  for (let i = 0; i < 50; i++) {
    if (await B.eval(js)) return true;
    await sleep(200);
  }
  return false;
};
const shot = (B, name) => SHOTS && B.shot(path.join(SHOTS, name + '.png'));
async function game(B, engine, g) {
  const url = `${BASE}/games/${g.slug}/index.html`,
    bad = [];
  for (const [name, w, h] of [
    ['phone', 390, 844],
    ['desktop', 1280, 800]
  ]) {
    await B.open(url, w, h);
    await sleep(500);
    const r = await B.eval(
      `const c=document.querySelector('canvas').getBoundingClientRect(),k=document.querySelector('.vc-card'),b=k.getBoundingClientRect();
       const i=[...k.querySelectorAll('h2,.vc-g>*,.vc-s em,.vc-o>*,.vc-f')].map(e=>e.getBoundingClientRect());
       return {screen:c.left>=-1&&c.top>=-1&&c.right<=innerWidth+1&&c.bottom<=innerHeight+1&&c.width>150,card:!k.hidden,fits:i.every(r=>r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1),
         font:[...document.fonts].some(f=>/Vault Pixel/.test(f.family)&&f.status==='loaded'),seen:!!(JSON.parse(localStorage.getItem('retro-vault-settings')||'{}').seen||{})['${g.slug}']}`
    );
    await shot(B, `${engine}-${g.slug}-${name}`);
    for (const k in r) if (!r[k]) bad.push(`${name}: ${k}`);
    if (name === 'phone') await B.eval(`localStorage.removeItem('retro-vault-settings')`); // show the card again
  }
  // play: start it with the keyboard, then move and fire for a few seconds
  await press(B, 'Space');
  await sleep(700);
  await press(B, 'Space');
  const moves = [
    'ArrowLeft',
    'ArrowUp',
    'ArrowRight',
    'ArrowDown',
    'Space',
    'KeyA',
    'KeyD',
    'KeyE'
  ];
  for (let i = 0; i < 24; i++) await press(B, moves[(i * 5) % moves.length]);
  if (!(await B.eval(`return document.querySelector('.vc-card').hidden`)))
    bad.push('the controls card did not close');
  const a = await B.eval(PICTURE);
  await sleep(600);
  if (a === (await B.eval(PICTURE))) bad.push('the picture stands still');
  await shot(B, `${engine}-${g.slug}-play`);
  const e1 = await B.eval(errs);
  // the demo, timed
  await B.open(url + '#preview', 390, 844);
  await sleep(1000);
  const p0 = await B.eval(PICTURE),
    f0 = await B.eval(`return [__frames,performance.now()]`);
  await sleep(3000);
  const f1 = await B.eval(`return [__frames,performance.now()]`),
    fps = ((f1[0] - f0[0]) * 1000) / (f1[1] - f0[1]);
  if (p0 === (await B.eval(PICTURE))) bad.push('the demo stands still');
  const all = [...e1, ...(await B.eval(errs))];
  if (all.length) bad.push('errors: ' + [...new Set(all)].slice(0, 3).join(' | '));
  if (fps < 15) bad.push('too slow'); // games keep their pace down to 15 pictures a second

  check(
    !bad.length,
    `${engine}: ${g.slug} opens, fits, plays with keys and runs its demo (${fps.toFixed(0)} pictures a second)${bad.length ? ' BUT ' + bad.join('; ') : ''}`
  );
}
async function pages(B, engine) {
  await B.open(`${BASE}/index.html`, 1280, 800);
  await until(B, `return !!document.querySelector('iframe')`);
  const l = await B.eval(
    `return {n:document.querySelectorAll('a.box').length,pics:[...document.querySelectorAll('a.box img')].every(i=>i.naturalWidth>0),live:!!document.querySelector('iframe')}`
  );
  await press(B, 'ArrowRight');
  await press(B, 'Minus');
  // A computer without any sound output (GitHub's Linux machines) can't start sound for any page. Ask a plain sound
  // context first: if that can't run either, the music can't be judged here, and the line below says so.
  await B.eval(`window.__probe=new AudioContext();__probe.resume().catch(()=>{})`);
  await until(B, `return __vault.music.running&&!!__vault.live`);
  const sound = await B.eval(`return __probe.state==='running'`);
  const m = await B.eval(
    `return {sel:__vault.slug,v:JSON.parse(localStorage.getItem('retro-vault-settings')).volume,music:__vault.music.running,live:__vault.live}`
  );
  await shot(B, `${engine}-lobby`);
  const e = await B.eval(errs);
  check(
    l.n === ALL.length &&
      l.pics &&
      l.live &&
      m.sel === ALL[1].slug &&
      m.v === 0.9 &&
      m.live &&
      (m.music || !sound),
    `${engine}: the lobby shows ${l.n} games with pictures and a live demo; keys move and set the volume; ${sound ? 'music plays' : 'NO SOUND OUTPUT HERE, so the music was not checked'} (${JSON.stringify(m)})`
  );
  await press(B, 'Enter');
  await sleep(1500);
  const went = await B.eval(`return location.pathname+location.hash`);
  check(
    went === `/games/${ALL[1].slug}/index.html#vault`,
    `${engine}: Enter opens the selected game (${went})`
  );
  await B.open(`${BASE}/controllers.html`, 390, 844);
  await sleep(500);
  const c = await B.eval(
    `return {wait:!document.getElementById('wait').hidden,wide:document.documentElement.scrollWidth>innerWidth+1}`
  );
  await shot(B, `${engine}-controllers`);
  const e2 = [...e, ...(await B.eval(errs))];
  check(c.wait && !c.wide, `${engine}: the controller page opens and fits a phone`);
  check(!e2.length, `${engine}: no errors on the lobby or controller page ${e2.join(' | ')}`);
}

const ENGINES = {
  webkit: [webkit, process.platform === 'darwin', 'it needs a Mac'],
  firefox: [firefox, !!FIREFOX, 'Firefox was not found (set FIREFOX=/path/to/firefox)']
};
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
try {
  for (const [name, [start, there, why]] of Object.entries(ENGINES)) {
    if (which !== 'all' && which !== name) continue;
    if (!there) {
      if (args.includes('--need')) check(false, `${name}: ${why}`);
      else console.log(`SKIP ${name}: ${why}`);
      continue;
    }
    const jobs = [...GAMES.map(g => B => game(B, name, g)), ...(ONLY ? [] : [B => pages(B, name)])];
    const lanes = [];
    for (let i = 0; i < Math.min(LANES, jobs.length); i++) lanes.push(await start());
    await Promise.all(
      lanes.map(async B => {
        while (jobs.length)
          await jobs
            .shift()(B)
            .catch(e => check(false, `${name}: stopped: ${e.message}`));
        await B.close();
      })
    );
  }
} catch (e) {
  check(false, 'runtime error: ' + e.stack);
}
server.close();
server.closeAllConnections();
fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(
  failures.length
    ? `\n${failures.length} check(s) failed:\n` + failures.map(m => '  FAIL ' + m).join('\n')
    : '\nAll checks passed'
);
process.exit(failures.length ? 1 : 0);
