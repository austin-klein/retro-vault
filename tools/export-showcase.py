#!/usr/bin/env python3
"""Copy the playable Retro Vault into the public showcase repository.

    python3 tools/export-showcase.py                       # refresh ../retro-vault-arcade
    python3 tools/export-showcase.py --push "message"      # ...then commit and push it
    python3 tools/export-showcase.py <folder> [--push "message"]

The showcase gets only what players download anyway: the lobby, the controller page, every game
(exactly the files sw.js lists for offline play, plus each game's own sw.js), FONT-LICENSE.txt,
and the case-study README and pictures from showcase/. Tests, tools, the skill and the docs stay private.
The README's games table is filled in from vault-games.js (title, genre, players, pitch; never the
classic a game plays like). Everything in the target folder except .git is replaced on each run.
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
msg = None
if '--push' in args:
    i = args.index('--push'); msg = args[i + 1] if i + 1 < len(args) else 'Update the arcade'; del args[i:i + 2]
target = os.path.abspath(args[0] if args else os.path.join(ROOT, '..', 'retro-vault-arcade'))

if target == ROOT or target.startswith(ROOT + os.sep):
    sys.exit('the showcase folder must be outside the Retro Vault folder')
if not os.path.isdir(target):
    sys.exit(f'no folder {target}: clone the showcase repository there first')
if os.listdir(target) and not os.path.isdir(os.path.join(target, '.git')):
    sys.exit(f'{target} is not empty and not a git repository; refusing to replace its contents')

# what players get: the offline list in sw.js (written by vault_sync.py), plus the helpers themselves
sw = open(os.path.join(ROOT, 'sw.js')).read()
block = re.search(r'// FILES:START\n(.*?)// FILES:END', sw, re.S)
if not block:
    sys.exit('sw.js has no FILES:START/FILES:END list; run vault_sync.py first')
files = [f[2:] for f in re.findall(r"'(\./[^']*)'", block.group(1)) if f != './']
lst = open(os.path.join(ROOT, 'vault-games.js')).read()
games = json.loads(lst[lst.index('['):lst.rindex(']') + 1])
files += ['sw.js', 'FONT-LICENSE.txt'] + [f'games/{g["slug"]}/sw.js' for g in games]

for name in os.listdir(target):  # start clean, so a removed file can't linger
    if name == '.git':
        continue
    p = os.path.join(target, name)
    shutil.rmtree(p) if os.path.isdir(p) and not os.path.islink(p) else os.remove(p)

for f in files:
    src = os.path.join(ROOT, f)
    if not os.path.isfile(src):
        sys.exit(f'missing {f}; run vault_sync.py and fix its errors first')
    os.makedirs(os.path.dirname(os.path.join(target, f)) or target, exist_ok=True)
    shutil.copy2(src, os.path.join(target, f))
shutil.copytree(os.path.join(ROOT, 'showcase', 'docs'), os.path.join(target, 'docs'))
open(os.path.join(target, '.nojekyll'), 'w').close()  # GitHub Pages: serve the files as they are

readme = open(os.path.join(ROOT, 'showcase', 'README.md')).read()
rows = ['| Game | Genre | Players | About |', '|---|---|---|---|'] + [
    f'| **[{g["title"]}](games/{g["slug"]}/)** | {g["genre"]} | {g["players"]} | {g["pitch"]} |' for g in games]
readme, n = re.subn(r'<!-- GAMES:START -->.*?<!-- GAMES:END -->',
                    lambda _: '<!-- GAMES:START -->\n' + '\n'.join(rows) + '\n<!-- GAMES:END -->', readme, flags=re.S)
if n != 1:
    sys.exit('showcase/README.md needs <!-- GAMES:START --> and <!-- GAMES:END --> markers')
open(os.path.join(target, 'README.md'), 'w').write(readme)
print(f'showcase: {len(files)} playable files, {len(games)} games, README and pictures -> {target}')

if msg:
    git = lambda *a: subprocess.run(['git', '-C', target, *a], check=True)
    git('add', '-A')
    if subprocess.run(['git', '-C', target, 'diff', '--cached', '--quiet']).returncode == 0:
        print('showcase: nothing changed, nothing to push')
    else:
        git('commit', '-q', '-m', msg)
        git('push', '-q')
        print('showcase: committed and pushed')
