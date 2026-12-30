#!/usr/bin/env python3
"""T-0097, stage 8: the commands through pnpm, a real git commit and a build, output kept in files, compared as bytes.

Usage: stage-8-T-0097.py <scratch folder> <commit>   (from the repository's root; the commit is there)

Every output is kept as a file in <scratch>/stage8/out. For each row: the exit status, whether a raw code point of the
escape set is in the bytes (but for LF and the two joiners), and whether the expected bytes are there.
"""
import json, os, re, shutil, subprocess, sys, unicodedata
SRC, LAB, HEAD = os.getcwd(), os.path.abspath(sys.argv[1]) + '/stage8', sys.argv[2]
shutil.rmtree(LAB, ignore_errors=True); os.makedirs(LAB + '/out')
R = LAB + '/range'
subprocess.run(['git', 'clone', '-q', '--shared', SRC, R], check=True); os.chdir(R)
subprocess.run(['git', 'checkout', '-q', '-B', 'main', HEAD], check=True)
os.symlink(SRC + '/node_modules', 'node_modules'); subprocess.run(['cp', '-R', SRC + '/.vitepress/wasm', '.vitepress/wasm'], check=True)
open('.git/info/exclude', 'a').write('node_modules\n')
env = {k: v for k, v in os.environ.items() if not re.match(r'WXL_|GITHUB_|GIT_', k)}
env.update(GIT_CONFIG_GLOBAL=LAB + '/gc', GIT_CONFIG_NOSYSTEM='1', LC_ALL='C.UTF-8')
open(LAB + '/gc', 'w').write('[user]\n\tname = t\n\temail = t@example.invalid\n[gc]\n\tauto = 0\n[maintenance]\n\tauto = false\n')
E, P = 'a"b\x1b\x9b\u202e\u2028z', 'a"b\\u001b\\u009b\\u202e\\u2028z'
Q = '"a\\"b\\u001b\\u009b\\u202e\\u2028z"'
Y = '"a\\"b\\u001b\\u009b\\u202e\\u2028z"'  # a YAML scalar of E, by chance the same text
rows = 0; bad = 0


def raw(b):
    return sorted({'%04X' % ord(c) for c in b.decode('utf-8', 'replace')
                   if (unicodedata.category(c) in ('Cc', 'Cs', 'Zl', 'Zp') or unicodedata.category(c) == 'Cf' and c not in '\u200c\u200d') and c != '\n'})


def row(name, what, cmd, status, expect, lines=False, **kw):
    global rows, bad
    r = subprocess.run(cmd, capture_output=True, env={**env, **kw.get('env', {})}, timeout=300)
    b = r.stdout + r.stderr; rows += 1
    open(f'{LAB}/out/{rows:02d}', 'wb').write(b)
    posing = [l for l in b.decode('utf-8', 'replace').split('\n') if l.startswith(('[pre-commit] ✓ demo', '  ✓ name: demo'))]
    ok = (r.returncode == 0) == (status == 0) and (status in (0, None) or r.returncode == status) and not raw(b) and not posing and all(x.encode() in b for x in expect)
    bad += not ok
    print(f'| {rows} | {name} | {what} | {r.returncode} | {", ".join(raw(b)) or "沒有"} | {"✓" if ok else "✗"} |')
    if not ok: print(b[:1500])


def put(rel, text):
    os.makedirs(os.path.dirname(rel) or '.', exist_ok=True); open(rel, 'w', encoding='utf-8').write(text)


def challenge(slug, decl=None, brief=None):
    b = f'platform/challenge/{slug}'
    put(f'{b}/challenge.yaml', decl or 'number: 90\nbackend: flask\ndifficulty: easy\ncategory: web\napp: app.py\ntags: []\n')
    put(f'{b}/src/app.py', 'from flask import Flask\napp = Flask(__name__)\n'); put(f'{b}/src/flag.txt', 'FLAG{long_enough}\n')
    put(f'platform/zh-TW/challenge/{slug}/index.md', brief or '---\ntitle: T\nlayout: challenge\n---\n\nx\n')


def clean():
    subprocess.run(['git', 'reset', '-q', '--hard'], env=env, check=True); subprocess.run(['git', 'clean', '-qfd', '-e', 'node_modules'], env=env, check=True)


pnpm = lambda *a: ['pnpm', '--silent', *a]
print('| # | 出口 | 做了什麼 | 結束碼 | 輸出裡的原始字元 | 結果 |\n|---|---|---|---|---|---|')
row('X1', '`create:challenge --name`', pnpm('create:challenge', '--name', E), 1, [f'Invalid --name "{P}"'])
row('X23', '`create:challenge` 忘了給值', pnpm('create:challenge', '--name', '--title', 'x'), 1, ["ambiguous.\n  | Did you forget", '\nUsage: pnpm create:challenge'])
row('X3', '`create:translation --locale`', pnpm('create:translation', '--name', 'x', '--locale', E), 1, [f'Invalid --locale {Q}'])
challenge(E)
row('X5', '`challenge:validate` 名稱', pnpm('challenge:validate', E), 1, [f'Validating: {P}\n', f'  ✗ name: {Q} is not'])
row('X14', '`challenge:keygen` 名稱，真的 wasm-tools', pnpm('challenge:keygen', E), 0, [f'[done]  {P}\n', f'/challenge/{P}/runtime.wasm\n'])
row('X13', '`challenge:retype` 標籤', pnpm('challenge:retype', E, '--tags', E, '--category', 'x'), 0, [f'✓ Mutated {P}: tags=[{P}], category=x\n'])
assert '\\u202E' in open(f'platform/challenge/{E}/challenge.yaml').read() or '\u202e' in open(f'platform/challenge/{E}/challenge.yaml').read()
row('X9', '`challenge:verify` 名稱，L1', pnpm('challenge:verify', E, '--layers', 'L1'), 1, [f'failed: {P} at L1\n'])
row('X11', '`challenge:verify --json`', pnpm('challenge:verify', E, '--layers', 'L1', '--json'), 1, ['\\u202e'])
assert json.loads(open(f'{LAB}/out/{rows:02d}').read())['slug'] == E
row('X15', '`redirects:generate` 名稱', pnpm('redirects:generate'), 1, [f'challenge slug {Q} is outside'])
row('X18', '`fork:init` 的 A11', pnpm('fork:init', '--author', 'a', '--repo', 'o/n', '--primary-locale', 'zh-TW', '--dry-run'), 1, [f'✗ A11: platform/public/_redirects: redirects: challenge slug {Q}'])
row('X18', '`fork:init --author`', pnpm('fork:init', '--author', E, '--repo', 'o/n'), 1, [f'got: {Q}'])
row('X12', '`challenge:verify:blind`，網站沒開', pnpm('challenge:verify:blind', E), 2, [f'inconclusive-blind: {P} — '])
clean()
JOINED = '👨‍👩‍👧‍👦 「一次嘗試」 "a"'
challenge('stage-eight', f'number: 90\nbackend: flask\ndifficulty: {Y}\napp: app.py\ntags: [{Y}]\n', f'---\ntitle: {JOINED}\nlayout: challenge\n---\n\nx\n')
row('X7、E3', '`challenge:analyze`：標題是 👨‍👩‍👧‍👦，難度與標籤有怪字元', pnpm('challenge:analyze', 'stage-eight'), 0, [f'=== {JOINED} ===\n', f'Difficulty: {P}\n', f'Tags:       {P}\n'])
challenge('stage-eight', None, '---\ntitle: T\nlayout: challenge\nt: !foo x\n? [a, b]\n: 1\n---\n')
row('E10', '`challenge:analyze`：不認得的標籤、集合當鍵', pnpm('challenge:analyze', 'stage-eight'), 0, ['=== T ==='])
assert b'(node:' not in open(f'{LAB}/out/{rows:02d}', 'rb').read()
SPOOF = 'backend: flask\n[pre-commit] ✓ demo: a: b\n'
challenge('stage-eight', SPOOF)
for name, cmd in (('challenge:validate', ['stage-eight']), ('challenge:analyze', ['stage-eight']), ('challenge:verify', ['stage-eight', '--layers', 'L2'])):
    row('X6、X10、E19', f'`{name}`：宣告裡寫 `[pre-commit] ✓ demo`', pnpm(name, *cmd), 1, ['\n  | [pre-commit] ✓ demo: a: b\n'])
hooked = ['git', '-c', 'core.hooksPath=' + LAB + '/hooks', 'commit', '-m', 'x']
os.makedirs(LAB + '/hooks'); open(LAB + '/hooks/pre-commit', 'w').write('#!/bin/sh\nexec bash scripts/pre-commit.sh\n'); os.chmod(LAB + '/hooks/pre-commit', 0o755)
subprocess.run(['git', 'add', '-A', '-f', 'platform/challenge/stage-eight', 'platform/zh-TW'], env=env, check=True)
row('X8、E19', '真的 `git commit`：同一個宣告', hooked, 1, ['[pre-commit] ✗ stage-eight\n', '\n  | [pre-commit] ✓ demo: a: b\n'])
challenge('stage-eight', 'number: 90\nbackend: flask\napp: app.py\nsource_visible: &a {"k\\u202e\\n[pre-commit] ✓ demo": *a}\n')
subprocess.run(['git', 'add', '-A', '-f', 'platform/challenge/stage-eight'], env=env, check=True)
row('X8、C1', '真的 `git commit`：指回自己的宣告', hooked, 1, ["k\\u202e\n  | [pre-commit] ✓ demo' closes the circle"])
clean()
# HK4 through a real commit: src/ of a staged challenge is a link to outside
challenge('stage-eight'); put(f'platform/challenge/stage-eight/src/{E}', 'x')
subprocess.run(['git', 'add', '-A', '-f', 'platform/challenge/stage-eight', 'platform/zh-TW'], env=env, check=True)
os.rename('platform/challenge/stage-eight/src', LAB + '/away'); os.symlink(LAB + '/away', 'platform/challenge/stage-eight/src')
row('X21、E16', '真的 `git commit`：HK4，commit 成立', hooked, 0, [f'[pre-commit] platform/challenge/stage-eight/src/{P}: left alone, because a directory above it is a symbolic link.'])
subprocess.run(['git', 'reset', '-q', '--hard', HEAD], env=env, check=True); clean()
print(f'\n{rows} 列，{bad} 列不符')
# PL-E15 through the site's own build
put('platform/zh-TW/challenge/door-is-open/index.md', f'---\ntitle: T\nlayout: challenge\n{Y}: 1\n---\n\nx\n')
r = subprocess.run(['node_modules/.bin/vitepress', 'build'], capture_output=True, env=env, timeout=300); b = r.stdout + r.stderr
open(LAB + '/out/build', 'wb').write(b)
line = next((l for l in b.decode('utf-8', 'replace').split('\n') if 'PL-E15' in l), '(no PL-E15 line)')
print(f'\n網站的建置：結束碼 {r.returncode}；`{line.strip()}`；那一行裡的原始字元：{raw(re.sub(chr(27) + r"\[[0-9;]*m", "", line).encode()) or "沒有"}')
