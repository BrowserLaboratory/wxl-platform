#!/usr/bin/env python3
"""T-0101, stage 8: the commands as a teacher types them, with the real wasm-tools and wasm-opt, on N52 and N53.

usage: stage-8-T-0101.py <lab> [<regular expression: the cases whose name it matches>]
<lab>/range is a throwaway clone of the head with node_modules/ and .vitepress/wasm/ in it. Everything outside the range
that a case touches is in <lab>/outside. WASM_OPT names the folder that holds wasm-opt.
"""
import hashlib, os, re, shutil, stat, subprocess, sys

B = os.path.realpath(sys.argv[1]); SRC = f'{B}/range'; R = f'{B}/r'; O = f'{B}/outside'
SLUG = 'door-is-open'; M = f'platform/public/challenge/{SLUG}/runtime.wasm'; T = '.vitepress/wasm/template.wasm'
Y = f'platform/challenge/{SLUG}/challenge.yaml'; A = f'platform/challenge/{SLUG}/src/app.py'
env = {k: v for k, v in os.environ.items() if not k.startswith(('GIT_', 'LC_', 'WXL_', 'GITHUB_')) and k != 'NODE_OPTIONS'}
env.update(PATH=os.environ['WASM_OPT'] + ':' + env['PATH'], NODE_NO_WARNINGS='1')

def snap(root):
    out = {}
    for folder, folders, files in os.walk(root):
        if 'node_modules' in folders: folders.remove('node_modules')
        if folder == root and '.git' in folders: folders.remove('.git')
        for name in folders + files:
            path = os.path.join(folder, name); s = os.lstat(path)
            held = os.readlink(path) if stat.S_ISLNK(s.st_mode) else hashlib.sha256(open(path, 'rb').read()).hexdigest() if stat.S_ISREG(s.st_mode) else ''
            out[os.path.relpath(path, root)] = (oct(s.st_mode), s.st_ino, s.st_mtime_ns, held)
    return out
def fresh():
    for path in (R, O): shutil.rmtree(path, ignore_errors=True)
    subprocess.run(['cp', '-Rc', SRC, R], check=True); os.makedirs(f'{O}/folder')
    with open(f'{O}/file', 'w') as f: f.write('OUTSIDE\n')
def remove(rel):
    path = f'{R}/{rel}'
    if os.path.islink(path) or os.path.isfile(path): os.unlink(path)
    elif os.path.isdir(path): shutil.rmtree(path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
def link(rel, target): remove(rel); os.symlink(target, f'{R}/{rel}')
def out(rel): os.makedirs(f'{R}/{rel}', exist_ok=True) if not os.path.lexists(f'{R}/{rel}') else None; os.rename(f'{R}/{rel}', f'{O}/moved'); os.symlink(f'{O}/moved', f'{R}/{rel}')
def fifo(rel): remove(rel); os.mkfifo(f'{R}/{rel}')
def dist(): shutil.copytree(f'{R}/platform/challenge/{SLUG}', f'{R}/platform/challenge/dist')

KEYGEN = ['challenge:keygen']; FORCE = ['challenge:keygen', '--force']
CREATE = ['create:challenge', '--name', 'stage-eight', '--backend', 'flask', '--difficulty', 'easy']
HARD = ['challenge:retype', SLUG, '--difficulty', 'hard']; FLASK = ['challenge:retype', SLUG, '--backend', 'flask']
NEW = 'platform/public/challenge/stage-eight/runtime.wasm'
P = 'platform/public'
cases = [
    ('N52', 'no link (control)', lambda: None, KEYGEN, 0, ''),
    ('N52', 'runtime.wasm -> file outside', lambda: link(M, f'{O}/file'), KEYGEN, 1, f'[{SLUG}] {M} is a symbolic link'),
    ('N52', 'runtime.wasm -> name not there', lambda: link(M, f'{O}/new'), KEYGEN, 1, f'[{SLUG}] {M} is a symbolic link'),
    ('N52', 'the public folder -> empty folder', lambda: link(os.path.dirname(M), f'{O}/folder'), KEYGEN, 1, f'[{SLUG}] {os.path.dirname(M)} is a symbolic link'),
    ('N52', 'platform/public/challenge -> empty folder', lambda: link(f'{P}/challenge', f'{O}/folder'), KEYGEN, 1, f'{P}/challenge is a symbolic link'),
    ('N52', 'platform/public moved outside', lambda: out(P), KEYGEN, 1, f'{P} is a symbolic link'),
    ('N52', 'runtime.wasm a FIFO', lambda: fifo(M), KEYGEN, 1, f'{M} is not a regular file'),
    ('N52', 'template.wasm -> file outside', lambda: link(T, f'{O}/file'), FORCE, 1, f'{T} is a symbolic link'),
    ('N52', 'template.wasm.opt -> file outside', lambda: link(T + '.opt', f'{O}/file'), FORCE, 1, f'{T}.opt is a symbolic link'),
    ('N52', 'template.wasm a FIFO', lambda: fifo(T), KEYGEN, 1, f'{T} is not a regular file'),
    ('N52', '.vitepress/wasm -> empty folder', lambda: link('.vitepress/wasm', f'{O}/folder'), KEYGEN, 1, '.vitepress/wasm is a symbolic link'),
    ('N52', 'runtime.wasm -> file outside, by name and --force', lambda: link(M, f'{O}/file'), FORCE + [SLUG], 1, f'[{SLUG}] {M} is a symbolic link'),
    ('N52', 'virtual-fs -> empty folder', lambda: link('.vitepress/wasm/virtual-fs', f'{O}/folder'), KEYGEN, 1, '.vitepress/wasm/virtual-fs is a symbolic link'),
    ('N52', 'asgi-bridge -> empty folder, virtual-fs missing', lambda: (remove('.vitepress/wasm/virtual-fs'), link('.vitepress/wasm/asgi-bridge', f'{O}/folder')), KEYGEN, 1, '.vitepress/wasm/asgi-bridge is a symbolic link'),
    ('N52', 'dist: challenge.yaml moved outside', lambda: (dist(), out('platform/challenge/dist/challenge.yaml')), KEYGEN, 1, '[dist] platform/challenge/dist/challenge.yaml is a symbolic link'),
    ('N52', 'dist: challenge.yaml -> nothing', lambda: (dist(), link('platform/challenge/dist/challenge.yaml', f'{O}/gone')), KEYGEN, 1, '[dist] platform/challenge/dist/challenge.yaml is a symbolic link'),
    ('N52', 'create: no link (control)', lambda: None, CREATE, 0, ''),
    ('N52', 'create: runtime.wasm -> file outside', lambda: link(NEW, f'{O}/file'), CREATE, 1, f'Error: {NEW} is a symbolic link'),
    ('N52', 'create: platform/public moved outside', lambda: out(P), CREATE, 1, f'Error: {P} is a symbolic link'),
    ('N52', 'create: template.wasm.opt -> file outside', lambda: link(T + '.opt', f'{O}/file'), CREATE, 1, f'Error: {T}.opt is a symbolic link'),
    ('N53', 'retype: no link (control)', lambda: None, FLASK, 0, ''),
    ('N53', 'retype --difficulty: challenge.yaml moved outside', lambda: out(Y), HARD, 1, f'{Y} is a symbolic link'),
    ('N53', 'retype --backend: src/app.py moved outside', lambda: out(A), FLASK, 1, f'{A} is a symbolic link'),
    ('N53', 'retype --backend: src moved outside', lambda: out(os.path.dirname(A)), FLASK, 1, f'{os.path.dirname(A)} is a symbolic link'),
    ('N53', "retype: the challenge's folder moved outside", lambda: out(os.path.dirname(Y)), HARD, 1, f'{os.path.dirname(Y)} is a symbolic link'),
    ('N53', 'retype --backend: runtime.wasm -> file outside', lambda: link(M, f'{O}/file'), FLASK, 1, f'{M} is a symbolic link'),
    ('N53', 'retype: challenge.yaml a FIFO', lambda: fifo(Y), HARD, 1, 'challenge.yaml is not, and does not lead to, a regular file'),
    ('N53', 'retype --backend: src/app.py a FIFO', lambda: fifo(A), FLASK, 1, 'src/app.py is not, and does not lead to, a regular file'),
    ('N53', 'retype ../../../outside/folder', lambda: shutil.copy(f'{R}/{Y}', f'{O}/folder/challenge.yaml'), ['challenge:retype', '../../../outside/folder', '--difficulty', 'hard'], 1, 'is not the name of a challenge folder'),
]
bad = 0
print('| 列 | 狀態 | 指令 | 結束碼 | 靶場外 | 靶場裡 | 那一句 |\n|---|---|---|---|---|---|---|')
cases = [case for case in cases if len(sys.argv) < 3 or re.search(sys.argv[2], case[1])]
for row, name, make, command, status, words in cases:
    fresh(); make(); before = snap(R), snap(O)
    try:
        r = subprocess.run(['pnpm', *command], cwd=R, env=env, capture_output=True, text=True, timeout=20); code, text = r.returncode, r.stdout + r.stderr
    except subprocess.TimeoutExpired: code, text = 'WAITED', ''
    same = snap(O) == before[1]; after = snap(R)
    changed = sorted(k for k in set(before[0]) | set(after) if before[0].get(k, ('',) * 4)[3:] != after.get(k, ('',) * 4)[3:] or (k in before[0]) != (k in after))
    ends = {'create:challenge': 'Nothing was written.', 'challenge:retype': 'Nothing was changed.'}.get(command[0])
    # A control has to change something; of a refusal nothing in the range may differ but what keygen did before the refused
    # challenge: here the refused one is the first, or its name is `dist`, and what differs is not its own.
    refused = SLUG if 'dist' not in name else 'dist'
    kept = bool(changed) if status == 0 else not [k for k in changed if refused in k.split('/')] and (command[0] == 'challenge:keygen' or not changed)
    good = code == status and same and kept and words in text and 'wasm:build' not in text and (status == 0 or ends is None or ends in text)
    bad += not good
    print(f"| {row} | {name} | `{' '.join(command[:1] + command[2:])[:48]}` | {code} | {'不變' if same else '**變了**'} | {len(changed)} 項不同 | {'✓' if good else '**✗** ' + text[-300:]} |", flush=True)
print(f'\n{len(cases)} cases, {bad} bad')
sys.exit(bad != 0)
