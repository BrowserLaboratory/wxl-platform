#!/usr/bin/env python3
"""Stage 8 of T-0099: the real commands, through pnpm, and a real `git commit`, on N49-N51 in a throwaway clone.

usage: stage-8-T-0099.py <clone with node_modules and .vitepress/wasm> <group>...   (groups: outside link disk fifo above)
Every command has 20 seconds; one that waits is printed as WAITS. The clone is put back before each case.
"""
import os, shutil, subprocess, sys

R = os.path.abspath(sys.argv[1]); T = R + '-tmp'; os.makedirs(T + '/home', exist_ok=True)
C = R + '/platform/challenge/door-is-open'
DROP = ('GIT_', 'LC_', 'LANG', 'WXL_', 'GITHUB_', 'NODE_OPTIONS')
env = {k: v for k, v in os.environ.items() if not k.startswith(DROP)}
env.update(HOME=T + '/home', XDG_CONFIG_HOME=T + '/home/x', GIT_CONFIG_NOSYSTEM='1', GIT_CONFIG_GLOBAL=T + '/home/gc', NODE_NO_WARNINGS='1')
open(T + '/home/gc', 'w').write('[user]\n name = t\n email = t@example.invalid\n[gc]\n auto = 0\n[maintenance]\n auto = false\n')

def run(*cmd, limit=20):
    try:
        r = subprocess.run(cmd, cwd=R, env=env, capture_output=True, text=True, timeout=limit, stdin=subprocess.DEVNULL)
        return r.returncode, r.stdout + r.stderr
    except subprocess.TimeoutExpired:
        return 'WAITS', ''
def git(*a): return run('git', *a)[1].strip()
HEAD = git('rev-parse', 'HEAD')
def reset():
    for rel in ('platform', 'platform/challenge', 'platform/en', 'platform/en/challenge', 'platform/zh-TW', 'platform/challenge/door-is-open/src'):
        if os.path.islink(f'{R}/{rel}'): os.unlink(f'{R}/{rel}')
    git('reset', '-q', '--hard', HEAD); git('clean', '-fdxq', 'platform')
    shutil.rmtree(T + '/out', ignore_errors=True); os.makedirs(T + '/out')
    left = git('status', '--porcelain'); assert left == '', left
def put(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'w').write(text)
def declare(app='app.py', extra=''):
    p = C + '/challenge.yaml'; t = open(p).read(); assert 'app: app.py\n' in t
    open(p, 'w').write(t.replace('app: app.py\n', f'app: {app}\n{extra}'))
def fifo(path):
    if os.path.lexists(path): os.unlink(path)
    os.mkfifo(path)
def away(rel):
    a = T + '/out/' + rel.replace('/', '-'); os.rename(f'{R}/{rel}', a); os.symlink(a, f'{R}/{rel}')
def replace(path, target): os.unlink(path); os.symlink(target, path)

up = '../../../../../' + os.path.basename(T) + '/out/'
def outside(): put(T + '/out/s.py', 'SECRET = "of this machine"\n')
G = {
 'outside': {
  'app: ../ to a file that is there': lambda: (outside(), declare(up + 's.py')),
  'app: absolute': lambda: (outside(), declare(T + '/out/s.py')),
  'flag: ../ to a file that is there': lambda: (put(T + '/out/f', 'FLAG{of_this_machine}'), declare(extra=f'flag: {up}f\n')),
 },
 'link': {
  'app a link out of the range': lambda: (outside(), replace(C + '/src/app.py', T + '/out/s.py')),
  'src a link': lambda: away('platform/challenge/door-is-open/src'),
  'flag.txt a link, not declared': lambda: (put(T + '/out/f', 'FLAG{of_this_machine}'), replace(C + '/src/flag.txt', T + '/out/f')),
 },
 'disk': {
  'app a folder': lambda: (put(C + '/src/d.py/x', ''), declare('d.py')),
  'app: App.py': lambda: declare('App.py'),
  'app with a backslash': lambda: (put(C + '/src/a\\b.py', 'x = 1\n'), declare('"a\\\\b.py"')),
 },
 'fifo': {
  'app a FIFO': lambda: fifo(C + '/src/app.py'),
  'flag a FIFO': lambda: fifo(C + '/src/flag.txt'),
  '.fsignore a FIFO': lambda: fifo(C + '/src/.fsignore'),
  'challenge.yaml a FIFO': lambda: fifo(C + '/challenge.yaml'),
 },
 'above': {
  'platform/challenge a link': lambda: away('platform/challenge'),
  'platform/en/challenge a link': lambda: away('platform/en/challenge'),
  'platform a link': lambda: away('platform'),
 },
}
S = 'door-is-open'
TOOLS = [
 ('validate', ['pnpm', '-s', 'challenge:validate', S]), ('analyze', ['pnpm', '-s', 'challenge:analyze', S]),
 ('verify L1', ['pnpm', '-s', 'challenge:verify', S, '--layers', 'L1']), ('verify L2', ['pnpm', '-s', 'challenge:verify', S, '--layers', 'L2']),
 ('keygen', ['pnpm', '-s', 'challenge:keygen', S]),
]
def said(out):
    keep = [l.strip() for l in out.splitlines() if any(w in l for w in ('\u2717', '    - ', '  - ', '[door-is-open]', 'PL-E07', 'platform/', 'symbolic', 'Error'))]
    keep = [l for l in keep if not l.startswith('\u2713')]
    return [l.replace(T, '<tmp>').replace(R, '<clone>')[:230] for l in keep][:3]
def modules(): return git('ls-files', '-o', 'platform/public')
for group in sys.argv[2:]:
    for name, make in G[group].items():
        print(f'\n### {name}', flush=True)
        for tool, cmd in TOOLS:
            reset(); make(); code, out = run(*cmd)
            print(f'- {tool}: exit {code}; new module: {"yes" if modules() else "no"}', *[f'    {l}' for l in said(out)], sep='\n', flush=True)
        # A real commit of the case with everything git can stage, or with a changed file where it can stage none of it.
        reset(); make(); git('add', '-A', 'platform')
        if git('diff', '--cached', '--name-only') == '':
            put(C + '/src/new.txt', 'x\n'); git('add', 'platform/challenge/door-is-open/src/new.txt')
        before = (git('ls-files', '-s'), git('stash', 'list'))
        code, out = run('git', 'commit', '-m', 'x')
        same = (git('ls-files', '-s'), git('stash', 'list')) == before
        print(f'- git commit: exit {code}; new commit: {"no" if git("rev-parse", "HEAD") == HEAD else "YES"}; index and stash unchanged: {same}', *[f'    {l}' for l in said(out)], sep='\n', flush=True)
reset()
