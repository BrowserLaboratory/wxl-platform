#!/usr/bin/env python3
"""T-0104 的量測。在拋棄式副本裡跑真的 pnpm 指令；不呼叫模型（`claude`、`codex` 是假的，只印出 FAKE_FLAG）。

用法：WXL_MODULES=<node_modules> WXL_WASM=<.vitepress/wasm> python3 -I docs/reviews/measure-T-0104.py <工作資料夾> <步驟…>
步驟：prep layers blind edges after playwright mutations（playwright 要用 5173 埠，先確認它是空的）
"""
import os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

REPO = subprocess.run(['git', 'rev-parse', '--show-toplevel'], cwd=os.path.dirname(os.path.abspath(__file__)), capture_output=True, text=True, check=True).stdout.strip()
WORK = os.path.abspath(sys.argv[1])
R, C = f'{WORK}/range', f'{WORK}/range/platform/challenge/'
ENV = {**os.environ, 'LC_ALL': 'en_US.UTF-8'}
FLAGS = {
    'up': 'FLAG{upper_case}', 'low': 'flag{lower_case}', 'mix': 'Ctf{mixed_case}', 'cjk': 'flag{中文旗標也可以喔}',
    'blank': 'FLAG{with blank}', 'brace': 'FLAG{open{brace}', 'tab': 'FLAG{a\ttab_in}', 'nbsp': 'FLAG{no\u00a0break}',
    'short': 'flag{a}', 'noshape': 'secret-value-1', 'other': 'flag{other_name}',
    'css': 'flag{lower_css_case}', 'amp': 'flag{a&b<c_long}',
}


def sh(*cmd, env=ENV, cwd=None):
    return subprocess.run(cmd, cwd=cwd or R, env=env, capture_output=True, text=True)


def put(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(text if isinstance(text, bytes) else text.encode())


def prep():
    os.makedirs(WORK, exist_ok=True)
    sh('git', 'checkout-index', '-a', f'--prefix={R}/', cwd=REPO)
    sh('cp', '-Rc', os.environ['WXL_MODULES'], f'{R}/node_modules')
    sh('cp', '-Rc', os.environ['WXL_WASM'], f'{R}/.vitepress/wasm')
    sh('git', 'init', '-q', '-b', 'main')
    sh('git', 'config', 'user.name', 'T'), sh('git', 'config', 'user.email', 't@example.invalid')
    sh('git', 'config', 'core.hooksPath', '.git/hooks'), sh('node_modules/.bin/simple-git-hooks')
    sh('git', 'add', '-A'), sh('git', 'commit', '-qnm', 'start')
    for slug, flag in FLAGS.items():  # 依序：每一題都要拿下一個編號
        print(slug, ascii(flag), 'create:challenge', sh('pnpm', '-s', 'create:challenge', '--name', slug, '--backend', 'flask', '--title', slug, '--flag', flag).returncode)
    os.rename(C + 'other/src/flag.txt', C + 'other/src/secret.txt')
    put(C + 'other/challenge.yaml', open(C + 'other/challenge.yaml').read() + 'flag: secret.txt\n')
    page = 'from flask import Flask\nimport html\napp = Flask(__name__)\n@app.route("/")\ndef i():\n    return '
    put(C + 'css/src/app.py', page + '"<style>.flag{color:red}</style><p class=flag>no exploit here</p>"\n')
    put(C + 'amp/src/app.py', page + '"<p>" + html.escape(open("/flag.txt").read().strip()) + "</p>"\n')
    for slug in ('other', 'css', 'amp'):
        sh('pnpm', '-s', 'challenge:keygen', slug, '--force')
    put(f'{WORK}/bin/claude', '#!/bin/sh\nprintf "chatter\\nFINAL_FLAG=%s\\n" "$FAKE_FLAG"\n')
    shutil.copy(f'{WORK}/bin/claude', f'{WORK}/bin/codex')
    os.chmod(f'{WORK}/bin/claude', 0o755), os.chmod(f'{WORK}/bin/codex', 0o755)
    put(f'{WORK}/patch.mjs', 'const f = globalThis.fetch; globalThis.fetch = async (u, ...a) => String(u).includes("localhost:5173") ? { ok: true, status: 200 } : f(u, ...a)\n')


def layers():
    """L1 與 L2，每一題。"""
    def one(slug):
        said = [sh('pnpm', '-s', 'challenge:verify', slug, '--layers', layer).stdout.split('\n')[0] for layer in ('L1', 'L2')]
        return slug, said
    with ThreadPoolExecutor(4) as pool:
        for slug, said in pool.map(one, FLAGS):
            print(slug, *map(ascii, said), sep=' | ')


def solved(slug, flag, *cmd):
    env = {**ENV, 'PATH': f'{WORK}/bin:' + os.environ['PATH'], 'FAKE_FLAG': flag, 'NODE_OPTIONS': f'--import {WORK}/patch.mjs'}
    r = sh('pnpm', '-s', *cmd, env=env)
    return r.returncode, ascii(r.stdout.strip().split('\n')[0][:330])


def blind():
    """L4，解題者答對 flag：單獨執行、經過 challenge:verify、兩個 agent 加 --json。"""
    def one(slug):
        return (slug, solved(slug, FLAGS[slug], 'challenge:verify:blind', slug), solved(slug, FLAGS[slug], 'challenge:verify', slug, '--blind', '--layers', 'L4'),
                solved(slug, FLAGS[slug], 'challenge:verify', slug, '--blind', '--agents', 'claude,codex', '--layers', 'L4', '--json'))
    with ThreadPoolExecutor(4) as pool:
        for row in pool.map(one, FLAGS):
            print(*row, sep='\n   ')


def edges():
    """L4 與 L1，大寫 flag 的檔案寫法、連結、檔名、宣告不能用。"""
    flag, decl, good = C + 'up/src/flag.txt', C + 'up/challenge.yaml', FLAGS['up']
    raw, declared = open(flag, 'rb').read(), open(decl, 'rb').read()

    def both(label, slug='up', answer=good):
        r = sh('pnpm', '-s', 'challenge:validate', slug)
        print(label, solved(slug, answer, 'challenge:verify:blind', slug), 'L1', r.returncode, sep=' | ')
    for label, tail in (('LF', b'\n'), ('CRLF', b'\r\n'), ('LF LF', b'\n\n'), ('blank after', b' ')):
        put(flag, raw + tail), both(label)
    put(flag, b' ' + raw), both('blank before')
    put(flag, raw)
    os.rename(flag, C + 'up/src/real.txt'), os.symlink('real.txt', flag), both('a link')
    os.remove(flag), os.rename(C + 'up/src/real.txt', C + 'up/src/Flag.txt'), both('Flag.txt on disk')
    os.rename(C + 'up/src/Flag.txt', flag)
    put(C + 'other/src/flag.txt', 'FLAG{stale_value}')
    both('declared secret.txt, stale flag.txt, right answer', 'other', FLAGS['other']), both('the same, the stale answer', 'other', 'FLAG{stale_value}')
    os.remove(C + 'other/src/flag.txt')
    os.remove(decl), both('no challenge.yaml')
    put(decl, declared + b'a: b: c\n'), both('broken challenge.yaml')
    put(decl, declared), put(flag, raw)


def after():
    """challenge:retype，然後真的 commit 與 hook。"""
    sh('git', 'add', '-A'), sh('git', 'commit', '-qnm', 'made')
    for slug in FLAGS:
        r = sh('pnpm', '-s', 'challenge:retype', slug, '--difficulty', 'hard')
        sh('git', 'add', '-A')
        c = sh('git', 'commit', '-m', 'x')
        print(slug, 'retype', r.returncode, 'commit', c.returncode, [line.strip()[:60] for line in (c.stdout + c.stderr).split('\n') if '- flag-' in line])
        sh('git', 'commit', '-qnm', 'x')


OLD, OLD_LOOSE = r'/^(FLAG|CTF)\{[^}]+\}$/', r'/(FLAG|CTF)\{[^}]+\}/'
NEW, NEW_LOOSE = r'/^(FLAG|CTF)\{[^{}\s]+\}$/i', r'/(FLAG|CTF)\{[^{}\s]+\}/i'


def spec(slug, check, more=''):
    return f'''import {{ readFileSync }} from 'node:fs'
import {{ test, expect }} from '@playwright/test'
import {{ READY_TIMEOUT_MS }} from './timeouts'
const FLAG = readFileSync(new URL('../../platform/challenge/{slug}/src/flag.txt', import.meta.url), 'utf8').trim()
test('{slug} is solvable via /', async ({{ page }}) => {{
  await page.goto('http://localhost:5173/challenge/{slug}/')
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null && typeof (globalThis as {{ __wxlDispatch?: unknown }}).__wxlDispatch === 'function', null, {{ timeout: READY_TIMEOUT_MS }})
  const body = await page.evaluate(async () => {{
    const dispatch = (globalThis as unknown as {{ __wxlDispatch: (req: Request) => Promise<Response> }}).__wxlDispatch
    return (await dispatch(new Request('https://challenge-{slug}.localhost/'))).text()
  }})
  {more}
  expect(body).{check}
}})
'''


def playwright():
    """L3，真的 Playwright 與 Chromium。"""
    def write(name, text):
        put(f'{R}/tests/challenges/{name}.spec.ts', text)
    template = open(f'{R}/.claude/skills/wxl-create/templates/exploit-spec.ts.tmpl').read()

    def filled(regex):
        text = template
        for key, value in {'SLUG': 'up', 'BASE_URL': 'http://localhost:5173/challenge/up/', 'EXPLOIT_PATH': '/', 'EXPLOIT_PAYLOAD': '', 'FLAG_REGEX': regex}.items():
            text = text.replace('{{' + key + '}}', value)
        return text
    match, exact = 'toMatch({})'.format, 'toContain(FLAG)'
    write('m-template-as-written', filled(r'^(FLAG|CTF)\\{[^}]+\\}$')), write('m-template-loose', filled(OLD_LOOSE[1:-1]))
    write('m-up-old', spec('up', match(OLD))), write('m-low-new', spec('low', match(NEW)))
    write('m-low-old-loose', spec('low', match(OLD_LOOSE)))
    for slug in ('up', 'low', 'mix', 'css', 'amp'):
        write(f'm-{slug}-new-loose', spec(slug, match(NEW_LOOSE)))
    for slug in ('up', 'low', 'css', 'amp'):
        write(f'm-{slug}-exact', spec(slug, exact))
    write('low', spec('low', match(OLD_LOOSE)))
    write('big', spec('up', match('/NEVER/'), "expect(Array.from({ length: 40000 }, (_, i) => `line ${i} and some more text`).join('\\n')).toMatch(/NEVER/)"))
    r = sh('pnpm', 'exec', 'playwright', 'test', 'tests/challenges/m-', '--workers=3')
    print(*sorted(line.strip().split('›')[1].strip()[17:] + ' ' + line.strip()[0] for line in r.stdout.split('\n') if line.strip()[:1] in '✓✘' and '›' in line), sep='\n')
    r = sh('pnpm', 'exec', 'playwright', 'test', 'tests/challenges/low.spec.ts', env={**ENV, 'FORCE_COLOR': '0'})
    print('failing, FORCE_COLOR=0: exit', r.returncode, 'stdout', len(r.stdout), 'stderr', len(r.stderr), 'ESC in stdout', r.stdout.count('\x1b'))
    for slug in ('low', 'big'):
        print('challenge:verify', slug, ascii(sh('pnpm', '-s', 'challenge:verify', slug, '--layers', 'L3').stdout))
    put(f'{R}/range.json', '{')
    r = sh('pnpm', 'exec', 'playwright', 'test', 'tests/challenges/low.spec.ts')
    print('no dev server: stdout', ascii(r.stdout), 'stderr lines', r.stderr.count('\n'), 'line 3', ascii(r.stderr.split('\n')[2]))
    os.remove(f'{R}/range.json')


def mutations():
    """C-16：L2 的測試抓不抓得到換了題目或模組。"""
    path = f'{R}/scripts/challenge-verify.ts'
    text = open(path).read()
    for label, old, new in (('none', 'wasmPath', 'wasmPath'), ('keygen for another challenge', "['challenge:keygen', slug]", "['challenge:keygen', 'other']"),
                            ('validate another module', "['validate', wasmPath]", "['validate', '/dev/null']")):
        assert old in text
        put(path, text.replace(old, new))
        r = sh('pnpm', 'exec', 'vitest', 'run', 'tests/unit/scripts/challenge-verify-L2.test.ts')
        print(label, 'exit', r.returncode)
    put(path, text)


for step in sys.argv[2:]:
    print(f'== {step}', flush=True)
    globals()[step]()
