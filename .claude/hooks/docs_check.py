#!/usr/bin/env python3
"""Keep the Retro Vault's documentation alive (Claude Code hook; see CLAUDE.md, "Keeping the docs alive").

    docs_check.py snapshot   UserPromptSubmit: remember a fingerprint of every file in the vault
    docs_check.py check      Stop: if this turn changed code or content but no documentation (.md) file,
                             stop Claude once and ask it to update the docs (or say why none need it)

It blocks at most once per turn: the Stop event's stop_hook_active flag is true on the second try.
Generated files (sw.js, .vault-state.json, pictures) and the games table that vault_sync.py rewrites
in README.md don't count either way. Snapshots live in the system temp folder, one per session.
Standard library only. Any problem: it exits quietly and never gets in the way.
"""
import hashlib, json, os, re, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SKIP_DIRS = {'.git', 'node_modules', '__pycache__', '_site'}  # _site: the built site (npm run build)
SKIP_FILES = {'.DS_Store'}
GENERATED = {'sw.js', '.vault-state.json'}           # rewritten by vault_sync.py
QUIET_EXT = {'.png', '.jpg', '.gif', '.webp', '.ico'}  # pictures, icons, previews
STATE = os.path.join(tempfile.gettempdir(), 'retro-vault-docs-check')


def fingerprint():
    out = {}
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            if f in SKIP_FILES:
                continue
            p = os.path.join(d, f)
            rel = os.path.relpath(p, ROOT)
            try:
                data = open(p, 'rb').read()
            except OSError:
                continue
            if rel == 'README.md':  # the games table is rewritten by the sync script on every run
                data = re.sub(rb'<!-- GAMES:START -->.*?<!-- GAMES:END -->', b'', data, flags=re.S)
            out[rel] = hashlib.sha1(data).hexdigest()
    return out


def state_file(payload):
    sid = re.sub(r'[^A-Za-z0-9_-]', '', str(payload.get('session_id') or 'default'))[:80] or 'default'
    return os.path.join(STATE, sid + '.json')


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    try:
        payload = json.load(sys.stdin)
    except ValueError:
        payload = {}
    path = state_file(payload)

    if mode == 'snapshot':
        os.makedirs(STATE, exist_ok=True)
        json.dump(fingerprint(), open(path, 'w'))
        return

    if mode != 'check' or payload.get('stop_hook_active'):
        return
    try:
        before = json.load(open(path))
    except (OSError, ValueError):
        return
    now = fingerprint()
    changed = sorted(p for p in set(before) | set(now) if before.get(p) != now.get(p))
    docs = [p for p in changed if p.lower().endswith('.md')]
    content = [p for p in changed if p not in docs and os.path.basename(p) not in GENERATED
               and os.path.splitext(p)[1].lower() not in QUIET_EXT]
    if not content or docs:
        return

    shown = content[:15] + ([f'... and {len(content) - 15} more'] if len(content) > 15 else [])
    notes = []
    served = [p for p in content if p.endswith(('.html', '.js', '.webmanifest')) and not p.startswith(('tools/', '.claude/')) and '/tests/' not in p]
    if served and 'sw.js' not in changed:
        notes.append('Served files changed but the vault sw.js did not: run '
                     '`python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py .` (and bump a changed game\'s own sw.js VERSION).')
    if any(p.startswith('tools/') or p in ('index.html', 'controllers.html') for p in content):
        notes.append('The lobby or tools/ changed: run vault_sync.py with --seed so the skill\'s starter copies match.')
    reason = ('Docs check (CLAUDE.md, "Keeping the docs alive"): this turn changed ' + str(len(content)) +
              ' file(s) but no documentation:\n  - ' + '\n  - '.join(shown) +
              '\nBefore finishing, update every doc these changes affect: README.md (features, controls, folder table, '
              'what has been tested), LATER.md (remove what is done, add what was deferred), the game\'s own README.md, '
              'CLAUDE.md (rules and commands), and .claude/skills/arcade-game-builder/SKILL.md if the build process changed. '
              'If truly no doc needs to change, say why in one line and stop.' + ('\n' + '\n'.join(notes) if notes else ''))
    print(json.dumps({'decision': 'block', 'reason': reason}))


if __name__ == '__main__':
    try:
        main()
    except Exception:
        pass  # a broken check must never stop work
