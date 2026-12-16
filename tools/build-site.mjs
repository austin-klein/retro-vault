#!/usr/bin/env node
// Builds the public site: a copy of the vault in _site/ with every page's code minified, so players download less.
//
//   npm run build          (or: node tools/build-site.mjs)
//
// The code in this repository stays readable (formatted by Prettier); this copy is only for the website.
// Every page plays as it is, so nothing here is needed to play, test or share the games: it only makes the
// downloads smaller. GitHub runs it before publishing (.github/workflows/checks.yml), checks the result in
// headless Chrome, then publishes _site/ to GitHub Pages.
//
// What it does:
//   - copies every file git tracks, except the developer-only ones (.claude/, .github/, .githooks/, the npm, Prettier and commitlint files)
//   - in every .html file, minifies each inline <script> and <style> with esbuild (comments marked /*! … */,
//     such as the font credit, are kept). Every other file is copied byte for byte, so sw.js versions don't change.
//   - prints each page's size before and after, and the compressed size a player actually downloads.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const SKIP = [
  /^\.claude\//,
  /^\.github\//,
  /^package(-lock)?\.json$/,
  /^\.prettier/,
  /^\.gitignore$/,
  /^\.githooks\//,
  /^\.commitlintrc\.json$/,
  /^\.vault-state\.json$/
];

const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT })
  .toString()
  .split('\0')
  .filter(f => f && !SKIP.some(r => r.test(f)) && fs.existsSync(path.join(ROOT, f)));

const minify = (code, loader) =>
  transformSync(code, { loader, minify: true, legalComments: 'inline' }).code.trim();
const gz = s => zlib.gzipSync(s, { level: 6 }).length;
const kb = n => (n / 1024).toFixed(1).padStart(6) + ' KB';

fs.rmSync(OUT, { recursive: true, force: true });
let before = 0,
  after = 0,
  gzBefore = 0,
  gzAfter = 0;
const rows = [];
for (const f of files) {
  const src = path.join(ROOT, f),
    dst = path.join(OUT, f);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (!f.endsWith('.html')) {
    fs.copyFileSync(src, dst);
    continue;
  }
  const html = fs.readFileSync(src, 'utf8');
  const out = html
    // only inline scripts (a <script src=...> has attributes and is left alone); () => keeps any $ in the code as it is
    .replace(/<script>([\s\S]*?)<\/script>/g, (_, c) => '<script>' + minify(c, 'js') + '</script>')
    .replace(/<style>([\s\S]*?)<\/style>/g, (_, c) => '<style>' + minify(c, 'css') + '</style>');
  fs.writeFileSync(dst, out);
  before += html.length;
  after += out.length;
  gzBefore += gz(html);
  gzAfter += gz(out);
  rows.push(
    `${f.padEnd(32)} ${kb(html.length)} -> ${kb(out.length)}   download ${kb(gz(html))} -> ${kb(gz(out))}`
  );
}
console.log(rows.join('\n'));
console.log(
  `\n${files.length} files in _site/. Pages: ${kb(before)} -> ${kb(after)} on disk, ` +
    `${kb(gzBefore)} -> ${kb(gzAfter)} to download (compressed, as GitHub Pages sends them).`
);
