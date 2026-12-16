#!/usr/bin/env python3
"""Keep the Retro Vault (the arcade lobby in the vault folder) in step with its games.

Usage:
    python3 vault_sync.py <vault-folder> [--test] [--core] [--seed] [--strict]

What it does:
  1. Reads <vault-folder>/vault-games.js and checks every entry: required fields, and that the
     game's folder (games/<slug>/) has index.html, manifest.webmanifest, sw.js and its icons, and that its page
     supports the vault's Back button (the `#vault` hook from the arcade template).
  2. Warns when a game's files changed since the last sync but the VERSION in its own sw.js did
     not (installed copies of that game would not update).
  3. Rewrites the FILES list and VERSION in <vault-folder>/sw.js so the installed vault keeps an
     offline copy of the lobby, the controller test page (controllers.html) and every game. VERSION is a fingerprint of all those files.
  4. Rewrites the games table in <vault-folder>/README.md between <!-- GAMES:START --> and
     <!-- GAMES:END -->.
  5. Checks the shared vault core: every game carries an identical copy of <vault-folder>/tools/vault-core.js
     between the VAULT CORE markers, configured with the version from its own sw.js (kept in step automatically),
     plus a preview demo (#preview) and the shared test harness. It also keeps each entry's "version" in
     vault-games.js equal to the game's sw.js VERSION.
  6. Warns when the skill's starter copies (assets/vault/: lobby, tools) differ from the live ones.
  With --test it also runs each game's `node tests/sim.js` and records the result in the table
  (without --test the previous results are kept).
  With --strict any WARNING also fails the run (exit 1), as the GitHub check does.
  With --core it first copies tools/vault-core.js into every game (then bump each game's sw.js VERSION).
  With --seed it copies the live lobby files (index.html, controllers.html, manifest) and tools/ back into the skill's
  assets/vault/ starter set.

Exit code 1 if any error was found. Standard library only.
"""
import hashlib, json, os, re, subprocess, sys, datetime

REQUIRED = ['slug', 'title', 'genre', 'players', 'screen', 'pitch', 'controls', 'hiKey', 'hiDefault', 'colors', 'added', 'version']
CORE_START, CORE_END = '/* ==== VAULT CORE', '/* ==== END VAULT CORE ==== */'
SEED = ['index.html', 'controllers.html', 'manifest.webmanifest', 'FONT-LICENSE.txt', 'tools/vault-core.js', 'tools/harness.js', 'tools/browser-check.mjs']
SKILL_VAULT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'vault')


def core_block(html):
    a = html.find(CORE_START)
    b = html.find(CORE_END)
    return (a, b + len(CORE_END)) if a >= 0 and b > a else None
GAME_FILES = ['index.html', 'manifest.webmanifest']
ICONS = ['icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png']


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    run_tests = '--test' in sys.argv
    copy_core = '--core' in sys.argv
    seed = '--seed' in sys.argv
    if len(args) != 1:
        print(__doc__)
        sys.exit(2)
    root = os.path.abspath(os.path.expanduser(args[0]))
    errors, warnings = [], []

    # 1. read and check the game list
    src = open(os.path.join(root, 'vault-games.js')).read()
    m = re.search(r'window\.VAULT_GAMES\s*=\s*(\[.*\])\s*;', src, re.S)
    if not m:
        sys.exit('vault-games.js: could not find "window.VAULT_GAMES = [ ... ];"')
    try:
        games = json.loads(m.group(1))
    except json.JSONDecodeError as e:
        sys.exit(f'vault-games.js is not strict JSON between the brackets: {e}')
    core_path = os.path.join(root, 'tools', 'vault-core.js')
    core = open(core_path, encoding='utf-8').read().strip() if os.path.isfile(core_path) else None
    if core is None:
        errors.append('tools/vault-core.js is missing (copy tools/ from the skill\'s assets/vault/)')
    list_changed = False
    seen = set()
    for g in games:
        slug = g.get('slug', '?')
        for k in REQUIRED:
            if k not in g:
                errors.append(f'{slug}: missing "{k}" in vault-games.js')
        for k in ('like', 'likeYear'):
            if k in g:
                warnings.append(f'{slug}: remove "{k}" from vault-games.js (the vault never names the classic a game plays like)')
        if slug in seen:
            errors.append(f'{slug}: listed twice')
        seen.add(slug)
        folder = os.path.join(root, 'games', slug)
        for f in GAME_FILES + ['sw.js'] + ['icons/' + i for i in ICONS]:
            if not os.path.isfile(os.path.join(folder, f)):
                errors.append(f'{slug}: missing games/{slug}/{f}')
        if g.get('screen') not in ('portrait', 'landscape'):
            errors.append(f'{slug}: "screen" must be "portrait" (224x288) or "landscape" (320x240)')
        if not isinstance(g.get('controls'), dict) or not all(g['controls'].get(k) for k in ('keys', 'pad', 'touch')):
            errors.append(f'{slug}: "controls" needs "keys", "pad" and "touch" descriptions')
        page = os.path.join(folder, 'index.html')
        swp = os.path.join(folder, 'sw.js')
        sw_ver = ''
        if os.path.isfile(swp):
            mv = re.search(r"const VERSION = '([^']+)'", open(swp).read())
            sw_ver = mv.group(1) if mv else ''
        if sw_ver and g.get('version') != sw_ver:
            g['version'] = sw_ver
            src = re.sub(r'("slug": "%s",.*?"version": ")[^"]*(")' % re.escape(slug), lambda mm: mm.group(1) + sw_ver + mm.group(2), src, count=1, flags=re.S)
            list_changed = True
        if os.path.isfile(page):
            html = open(page, encoding='utf-8').read()
            blk = core_block(html)
            if not blk:
                errors.append(f'{slug}: index.html has no shared vault core (VAULT CORE markers); see the skill\'s template')
            elif core is not None:
                if copy_core and html[blk[0]:blk[1]] != core:
                    html = html[:blk[0]] + core + html[blk[1]:]
                    print(f'core copied into games/{slug}/index.html (bump games/{slug}/sw.js VERSION)')
                elif html[blk[0]:blk[1]] != core:
                    errors.append(f'{slug}: its vault core differs from tools/vault-core.js; edit tools/vault-core.js and run with --core')
            fixed = re.sub(r"(vaultCore\(\{slug:SLUG,version:')[^']*(')", lambda mm: mm.group(1) + sw_ver + mm.group(2), html, count=1)
            if sw_ver and fixed != html or (blk and copy_core):
                open(page, 'w', encoding='utf-8').write(fixed)
                html = fixed
            if blk and "vaultCore({slug:SLUG,version:'" not in html:
                errors.append(f'{slug}: configure the core as  const VC=vaultCore({{slug:SLUG,version:\'...\',...}})')
            if 'function demo(' not in html or 'if(VC.preview)demo()' not in html:
                warnings.append(f'{slug}: no preview demo (function demo() called as if(VC.preview)demo() in the frame loop); its lobby box will only show a still picture')
            if 'if(VC.preview)return;' not in html.split('const saveHi')[1][:80] if 'const saveHi' in html else True:
                warnings.append(f'{slug}: saveHi() should start with if(VC.preview)return; so the demo never saves a high score')
            if ' controls:[[' not in html or 'paused:()=>' not in html or 'pause:on=>' not in html:
                warnings.append(f'{slug}: the vaultCore({{...}}) call needs controls:[[...]] rows and paused:/pause: so the how-to-play card can list its controls and show on pause')
            if 'globalThis.__TEST__.api={vc:VC' not in html:
                warnings.append(f'{slug}: test hook should start  globalThis.__TEST__.api={{vc:VC, ...}}  (the shared core checks need it)')
        sim = os.path.join(folder, 'tests', 'sim.js')
        if os.path.isfile(sim) and "require('../../../tools/harness')" not in open(sim).read():
            warnings.append(f'{slug}: tests/sim.js does not use the shared harness (tools/harness.js)')
        if not os.path.isfile(os.path.join(folder, 'preview.png')):
            warnings.append(f'{slug}: no preview.png for its lobby box; run  node tools/browser-check.mjs previews --only {slug}')
            if 'fromVault' not in html:
                warnings.append(f'{slug}: index.html has no Retro Vault back button (fromVault); copy it from the arcade template')
            if g.get('hiKey') and g['hiKey'] not in html:
                warnings.append(f'{slug}: hiKey "{g["hiKey"]}" does not appear in index.html, so the lobby cannot show its high score')
    gdir = os.path.join(root, 'games')
    for d in sorted(os.listdir(gdir)) if os.path.isdir(gdir) else []:
        if os.path.isfile(os.path.join(gdir, d, 'index.html')) and os.path.isfile(os.path.join(gdir, d, 'sw.js')) and d not in seen:
            warnings.append(f'games/{d}/ looks like a game but is not in vault-games.js')
    for d in sorted(os.listdir(root)):
        if os.path.isfile(os.path.join(root, d, 'index.html')) and os.path.isfile(os.path.join(root, d, 'sw.js')):
            warnings.append(f'{d}/ looks like a game at the top level; games belong in games/{d}/')

    if list_changed:
        open(os.path.join(root, 'vault-games.js'), 'w').write(src)
        print('vault-games.js: version fields updated from each game\'s sw.js')

    # 2. game sw.js VERSION bumped when its files changed?
    state_path = os.path.join(root, '.vault-state.json')
    try:
        state = json.load(open(state_path))
    except (OSError, ValueError):
        state = {}
    new_state = {}
    for g in games:
        folder = os.path.join(root, 'games', g['slug'])
        h = hashlib.sha1()
        for f in GAME_FILES + ['icons/' + i for i in ICONS]:
            p = os.path.join(folder, f)
            if os.path.isfile(p):
                h.update(open(p, 'rb').read())
        sw = os.path.join(folder, 'sw.js')
        ver = ''
        if os.path.isfile(sw):
            sw_src = open(sw).read()
            mv = re.search(r"const VERSION = '([^']+)'", sw_src)
            ver = mv.group(1) if mv else ''
            if f"k.startsWith('{g['slug']}-')" not in sw_src:
                errors.append(f'games/{g["slug"]}/sw.js deletes caches that are not its own (other games and the vault share the site); '
                              f"filter with k.startsWith('{g['slug']}-') as in the skill's assets/pwa/sw.js")
            if ver and not ver.startswith(g['slug'] + '-'):
                errors.append(f'games/{g["slug"]}/sw.js VERSION "{ver}" must start with "{g["slug"]}-"')
        new_state[g['slug']] = {'hash': h.hexdigest(), 'version': ver}
        old = state.get(g['slug'])
        if old and old['hash'] != h.hexdigest() and old['version'] == ver:
            warnings.append(f'{g["slug"]}: files changed but games/{g["slug"]}/sw.js VERSION is still "{ver}"; bump it so installed copies update')

    # 3. vault sw.js: offline file list + fingerprint
    files = ['./', './index.html', './controllers.html', './vault-games.js', './manifest.webmanifest'] + ['./icons/' + i for i in ICONS]
    for g in games:
        files += [f'./games/{g["slug"]}/' + f for f in GAME_FILES] + [f'./games/{g["slug"]}/icons/' + i for i in ICONS]
        if os.path.isfile(os.path.join(root, 'games', g['slug'], 'preview.png')):
            files.append(f'./games/{g["slug"]}/preview.png')
    h = hashlib.sha1()
    for f in files:
        p = os.path.join(root, f[2:]) if f != './' else None
        if p and os.path.isfile(p):
            h.update(f.encode() + open(p, 'rb').read())
        elif p:
            errors.append(f'missing {f[2:]}')
    sw_path = os.path.join(root, 'sw.js')
    sw = open(sw_path).read()
    listing = '\n'.join(f"  '{f}'," for f in files)
    sw, n1 = re.subn(r'  // FILES:START\n.*?  // FILES:END', lambda _: f'  // FILES:START\n{listing}\n  // FILES:END', sw, flags=re.S)
    sw, n2 = re.subn(r"const VERSION = '[^']*';", f"const VERSION = 'retro-vault-{h.hexdigest()[:10]}';", sw)
    if n1 != 1 or n2 != 1:
        errors.append('sw.js: FILES:START/FILES:END markers or the VERSION line are missing')
    else:
        open(sw_path, 'w').write(sw)

    # 4. README games table
    readme_path = os.path.join(root, 'README.md')
    if os.path.isfile(readme_path):
        readme = open(readme_path).read()
        old_tests = {}
        for line in readme.splitlines():
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            mm = re.match(r'\[[^\]]+\]\((?:games/)?([^/)]+)/\)', cells[0]) if len(cells) in (6, 7) else None
            if mm:
                old_tests[mm.group(1)] = cells[-2]
        rows = ['| Game | Genre | Players | About | Tests | Added |', '|---|---|---|---|---|---|']
        for g in games:
            status = old_tests.get(g['slug'], 'not run').strip()
            if run_tests:
                status = run_suite(root, g['slug'])
                if status.startswith('FAILED'):
                    errors.append(f'{g["slug"]}: tests {status}')
            link = g.get('url')
            title = f'[{g["title"]}](games/{g["slug"]}/)' + (f' ([play]({link}))' if link else '')
            rows.append(f'| {title} | {g["genre"]} | {g.get("players", "1")} | {g.get("pitch", "")} | {status} | {g["added"]} |')
        table = '\n'.join(rows)
        readme, n = re.subn(r'<!-- GAMES:START -->.*?<!-- GAMES:END -->',
                            lambda _: f'<!-- GAMES:START -->\n{table}\n<!-- GAMES:END -->', readme, flags=re.S)
        if n != 1:
            warnings.append('README.md has no <!-- GAMES:START --> / <!-- GAMES:END --> markers; table not updated')
        else:
            open(readme_path, 'w').write(readme)
    else:
        warnings.append('no README.md in the vault folder')

    # 6. the skill's starter copies of the lobby and tools
    if os.path.isdir(SKILL_VAULT):
        for f in SEED:
            live, starter = os.path.join(root, f), os.path.join(SKILL_VAULT, f)
            if not os.path.isfile(live):
                continue
            same = os.path.isfile(starter) and open(live, 'rb').read() == open(starter, 'rb').read()
            if seed and not same:
                os.makedirs(os.path.dirname(starter), exist_ok=True)
                open(starter, 'wb').write(open(live, 'rb').read())
                print(f'starter copy updated: assets/vault/{f}')
            elif not same:
                warnings.append(f'the skill\'s starter copy assets/vault/{f} differs from the live {f}; run with --seed to refresh it')

        tpl = os.path.join(SKILL_VAULT, '..', 'template.html')
        if core is not None and os.path.isfile(tpl):
            th = open(tpl, encoding='utf-8').read()
            tb = core_block(th)
            if tb and th[tb[0]:tb[1]] != core:
                if seed:
                    open(tpl, 'w', encoding='utf-8').write(th[:tb[0]] + core + th[tb[1]:])
                    print('starter copy updated: the vault core inside assets/template.html')
                else:
                    warnings.append('the vault core inside the skill\'s assets/template.html differs from tools/vault-core.js; run with --seed')

    if not errors:
        json.dump(new_state, open(state_path, 'w'), indent=1)
    for w in warnings:
        print('WARNING', w)
    for e in errors:
        print('ERROR', e)
    print(f'{len(games)} games, {len(files)} offline files, vault VERSION retro-vault-{h.hexdigest()[:10]}'
          + (' -- OK' if not errors else f' -- {len(errors)} error(s)'))
    sys.exit(1 if errors or ('--strict' in sys.argv and warnings) else 0)  # --strict: warnings fail too (used by the GitHub check)


def run_suite(root, slug):
    sim = os.path.join(root, 'games', slug, 'tests', 'sim.js')
    if not os.path.isfile(sim):
        return 'no tests'
    try:
        r = subprocess.run(['node', 'tests/sim.js'], cwd=os.path.join(root, 'games', slug), capture_output=True, text=True, timeout=600)
    except (OSError, subprocess.TimeoutExpired) as e:
        return f'FAILED to run ({e.__class__.__name__})'
    passed = len(re.findall(r'^PASS', r.stdout, re.M))
    failed = len(re.findall(r'^FAIL', r.stdout, re.M))
    day = datetime.date.today().isoformat()
    if r.returncode == 0 and not failed:
        return f'{passed} checks pass ({day})'
    # show what failed and the seed, so the run can be replayed (SEED=<n> node tests/sim.js)
    seed = re.search(r'^seed \d+.*$', r.stdout, re.M)
    print(f'--- {slug}: {seed.group(0) if seed else "no seed printed"}')
    for line in [l for l in r.stdout.splitlines() if l.startswith('FAIL')][:10] or (r.stderr or r.stdout).strip().splitlines()[-10:]:
        print(f'--- {slug}: {line}')
    return f'FAILED {failed} of {passed + failed} ({day})'


if __name__ == '__main__':
    main()
