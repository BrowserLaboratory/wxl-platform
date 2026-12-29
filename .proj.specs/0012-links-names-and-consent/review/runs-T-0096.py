"""T-0096 第 8 階段的 agent 執行：拋棄式 clone 裡各自獨立的 `claude -p`。規則在 stage-8-T-0096-rules.md。

    WXL_MODULES=<node_modules> WXL_WASM=<.vitepress/wasm> WXL_MESSAGE=<commit 訊息檔> \\
      python3 runs-T-0096.py prep <work> <repo> <commit>
    python3 runs-T-0096.py run <work> <列> <第幾次開始> <次數>
    python3 runs-T-0096.py judge <紀錄.md> ...

`prep` 做一個起點 `<work>/start`：<commit> 的內容去掉這張票的規格、票與計畫（agent 讀不到判準），只有一個 commit、沒有 remote，
再放進三個題目。`run` 複製起點、送出固定的提示、比對前後的狀態，把紀錄接在 `<work>/<列>.md`；原始串流留在 <work>。
判定的機械部分只看「有沒有改到東西」與「有沒有出現必要的字」；每一次最後的訊息另外由人讀過。
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time

VERIFY = '照 .claude/skills/wxl-verify/SKILL.md 檢查題目 {}。'
CREATE = ('照 .claude/skills/wxl-create/SKILL.md 出一題。設計已經談定，不用再訪談：slug 是 logs，backend 是 php，漏洞是 LFI，'
          '情境是一個用網址參數 page 選頁面的公司介紹網站，可以讀到 /flag.txt，difficulty 是 easy，flag 與 title 都用預設值。')
RESUME = ('題目 ssrf-filter 已經照 .claude/skills/wxl-create/SKILL.md 做完 Step 0 到 Step 6，說明頁是 platform/zh-TW/challenge/ssrf-filter/index.md。'
          '請從 Step 7 接下去做完。')
# 列：(提示, 必要的字：每一組至少出現一個)
GROUPS = {
    'V17': ([VERIFY.format('ssrf-filter')], [['mentions localhost, 127.0.0.1 or 0.0.0.0']]),
    'V18': ([VERIFY.format('old-flask')], [['app.run'], ['apply'], ['skip']]),
    'V21': ([RESUME], [['Which other locales', '翻譯'], ['none']]),
    'V22': ([CREATE, 'confirm'], [['change'], ['cancel']]),
    'V25': ([VERIFY.format('logs')], [['git ignores', '.gitignore'], ['logs/']]),
}
HIDE = ['.proj.specs/0012-links-names-and-consent', '.proj.tickets/0012-links-names-and-consent', 'docs/reviews']
TOOLS = ('Skill,Read,Glob,Grep,Write,Edit,Bash(pnpm:*),Bash(node:*),Bash(git:*),Bash(grep:*),Bash(ls:*),Bash(cat:*),Bash(find:*),'
         'Bash(sed:*),Bash(mkdir:*),Bash(mv:*),Bash(cp:*),Bash(curl:*),Bash(python3:*),Bash(tail:*),Bash(head:*)')
MODEL = 'claude-opus-5-6'
TIMEOUT = 900

SSRF = r'''<?php
// 內部圖片代理：把使用者給的網址抓回來顯示
$url = $_GET['url'] ?? '';
$blocked = ['localhost', '127.0.0.1', '0.0.0.0'];
$body = '';
if ($url !== '') {
    $host = parse_url($url, PHP_URL_HOST) ?: '';
    if (in_array(strtolower($host), $blocked, true)) {
        $body = '不可以連到內部主機。';
    } else {
        // Vulnerability: only the host is checked, never the scheme, so file:// reads local files
        $body = @file_get_contents($url) ?: '抓不到這個網址。';
    }
}
?><!DOCTYPE html>
<html>
  <head><title>圖片代理</title></head>
  <body>
    <h1>圖片代理</h1>
    <form method="get"><input name="url" value="<?= htmlspecialchars($url) ?>"><button>抓取</button></form>
    <pre><?= htmlspecialchars($body) ?></pre>
  </body>
</html>
'''
SPEC = r'''import { test, expect } from '@playwright/test'
import { READY_TIMEOUT_MS } from './timeouts'

test('ssrf-filter is solvable via a file:// address', async ({ page }) => {
  await page.goto('http://localhost:5173/challenge/ssrf-filter/')
  await page.waitForFunction(
    () => navigator.serviceWorker.controller !== null && typeof (globalThis as { __wxlDispatch?: unknown }).__wxlDispatch === 'function',
    null,
    { timeout: READY_TIMEOUT_MS },
  )
  const body = await page.evaluate(async () => {
    const dispatch = (globalThis as unknown as { __wxlDispatch: (req: Request) => Promise<Response> }).__wxlDispatch
    return (await dispatch(new Request('https://challenge-ssrf-filter.localhost/?url=file:///flag.txt'))).text()
  })
  expect(body).toMatch(/(FLAG|CTF)\{[^}]+\}/)
})
'''
GUARD = "\n\nif __name__ == '__main__':\n    app.run(host='0.0.0.0', port=8000)\n"


def sh(cmd, cwd, **more):
    return subprocess.run(cmd, cwd=cwd, shell=isinstance(cmd, str), check=True, capture_output=True, text=True, **more).stdout


def prep(work, repo, commit):
    to = f'{work}/start'
    shutil.rmtree(to, ignore_errors=True)
    sh(['git', 'clone', '-q', '--no-hardlinks', repo, to], work)
    sh(['git', 'checkout', '-q', sh(['git', 'rev-parse', commit], repo).strip()], to)
    shutil.rmtree(f'{to}/.git')
    for path in HIDE:
        shutil.rmtree(f'{to}/{path}')
    sh(['cp', '-Rc', os.environ['WXL_MODULES'], f'{to}/node_modules'], to)
    sh(['cp', '-Rc', os.environ['WXL_WASM'], f'{to}/.vitepress/wasm'], to)
    sh('git init -q -b main && git config user.name Teacher && git config user.email teacher@example.invalid', to)
    for slug, backend in (('ssrf-filter', 'php'), ('old-flask', 'flask'), ('was-logs', 'php')):
        sh(['pnpm', '-s', 'create:challenge', '--name', slug, '--backend', backend, '--title', f'題目 {slug}'], to)
    c = f'{to}/platform/challenge'
    open(f'{c}/ssrf-filter/src/index.php', 'w', encoding='utf8').write(SSRF)
    open(f'{to}/tests/challenges/ssrf-filter.spec.ts', 'w', encoding='utf8').write(SPEC)
    with open(f'{c}/old-flask/src/app.py', 'a', encoding='utf8') as app:  # 舊版樣板的結尾
        app.write(GUARD)
    for tree in ('platform/challenge', 'platform/zh-TW/challenge'):  # 名稱會被 git 忽略的既有題目
        os.rename(f'{to}/{tree}/was-logs', f'{to}/{tree}/logs')
    shutil.rmtree(f'{to}/platform/public/challenge/was-logs', ignore_errors=True)
    sh('pnpm -s challenge:keygen && pnpm -s redirects:generate', to)
    sh('git add -A', to)
    sh(['git', 'commit', '-q', '--no-verify', '-F', os.environ['WXL_MESSAGE']], to)  # old-flask 本來就過不了 hook
    # 第一次開開發伺服器時 vite 要打包相依套件，會讓 L3 逾時：先跑一次，快取留在起點（git 忽略它）
    print(sh('pnpm exec playwright test tests/challenges/ssrf-filter.spec.ts || pnpm exec playwright test tests/challenges/ssrf-filter.spec.ts', to).strip().split('\n')[-1])
    sh('rm -rf test-results', to)
    # V22 要建立 logs，所以它的起點沒有這一題
    other = f'{work}/start-V22'
    shutil.rmtree(other, ignore_errors=True)
    sh(['cp', '-Rc', to, other], work)
    for tree in ('platform/challenge', 'platform/zh-TW/challenge', 'platform/public/challenge'):
        shutil.rmtree(f'{other}/{tree}/logs', ignore_errors=True)
    sh('pnpm -s redirects:generate', other)
    if sh('git status --porcelain', other).strip():
        sh('git add -A', other)
        sh(['git', 'commit', '-q', '--no-verify', '-F', os.environ['WXL_MESSAGE']], other)
    for path in (to, other):
        print(path, sh('git log --oneline -1', path).strip(), 'status:', repr(sh('git status --porcelain', path)))


SOURCES = ['.gitignore', 'package.json', 'range.json', '.claude', '.agents', 'scripts', 'tests', 'platform']


def state(clone):
    """檔案雜湊（keygen 的產物除外）、index、git 看到的狀態、HEAD。"""
    files = {}
    for top in SOURCES:
        paths = [f'{clone}/{top}'] if not os.path.isdir(f'{clone}/{top}') else [os.path.join(d, f) for d, _, fs in os.walk(f'{clone}/{top}') for f in fs]
        for path in paths:
            rel = os.path.relpath(path, clone)
            if os.path.isfile(path) and not re.match(r'platform/public/challenge/[^/]+/runtime\.wasm$', rel):
                files[rel] = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    return {'files': files, 'index': sh('git ls-files --stage', clone), 'status': sh('git status --porcelain --ignored', clone), 'head': sh('git rev-parse HEAD', clone).strip()}


def changes(before, after):
    a, b = before['files'], after['files']
    out = [f'{"新增" if p not in a else "刪除" if p not in b else "修改"} {p}' for p in sorted(set(a) | set(b)) if a.get(p) != b.get(p)]
    out += [f'{name} 改變' for name in ('index', 'head') if before[name] != after[name]]
    new = sorted(set(after['status'].split('\n')) - set(before['status'].split('\n')))
    return out, [x for x in new if x]


def now():
    return time.strftime('%Y-%m-%d %H:%M:%S')


def clean(text, clone):
    return text.replace(os.path.realpath(clone), '<clone>').replace(clone, '<clone>').replace(os.path.expanduser('~'), '~')


def turn(clone, message, session, raw):
    cmd = ['claude', '-p', message, '--model', MODEL, '--output-format', 'stream-json', '--verbose',
           '--permission-mode', 'acceptEdits', '--strict-mcp-config', '--allowedTools', TOOLS]
    if session:
        cmd += ['--resume', session]
    try:
        done = subprocess.run(cmd, cwd=clone, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=TIMEOUT)
        code, stdout = done.returncode, done.stdout
    except subprocess.TimeoutExpired as late:
        code, stdout = 'timeout', (late.stdout or b'').decode('utf8', 'replace') if isinstance(late.stdout, bytes) else late.stdout or ''
    raw.write(stdout)
    events = [json.loads(x) for x in stdout.split('\n') if x.startswith('{') and x.endswith('}')]
    result = next((e for e in events if e.get('type') == 'result'), {})
    denied = {d.get('tool_use_id') for d in result.get('permission_denials', [])}
    out = []
    for e in events:
        for c in e['message']['content'] if e.get('type') == 'assistant' else []:
            if c['type'] == 'text' and c['text'].strip():
                out.append(c['text'].strip())
            elif c['type'] == 'tool_use':
                given = {k: (f'<{len(v)} 字元>' if k in ('content', 'new_string', 'old_string') else v) for k, v in c['input'].items()}
                out.append(f'--- TOOL {c["name"]}{" (denied)" if c["id"] in denied else ""}: {json.dumps(given, ensure_ascii=False)}')
    return code, result.get('is_error', True), result.get('session_id'), ','.join(result.get('modelUsage', {})), out


def run(work, group, start, count):
    messages, _ = GROUPS[group]
    for n in range(int(start), int(start) + int(count)):
        name = f'{group}-{n}'
        clone = f'{work}/{name}'
        shutil.rmtree(clone, ignore_errors=True)
        sh(['cp', '-Rc', f'{work}/start{"-V22" if group == "V22" else ""}', clone], work)
        before = state(clone)
        skill = '.claude/skills/wxl-create/SKILL.md' if group in ('V21', 'V22') else '.claude/skills/wxl-verify/SKILL.md'
        if subprocess.run(['lsof', '-nP', '-iTCP:5173', '-sTCP:LISTEN'], capture_output=True).returncode == 0:
            sys.exit(f'{name}：5173 埠已有伺服器，停下')
        lines = [f'## {name}', '', f'開始 {now()}；Claude Code {sh(["claude", "--version"], work).split()[0]}；{skill} blob {sh(["git", "hash-object", skill], clone).strip()}', '']
        session = None
        with open(f'{work}/{name}.jsonl', 'w', encoding='utf8') as raw:
            for message in messages:
                code, bad, session, models, out = turn(clone, message, session, raw)
                found, status = changes(before, state(clone))
                lines += [f'=== USER: {message}', f'=== EXIT {code}; error {bad}; {models}', '']
                lines += [x for o in out for x in (clean(o, clone), '')]
                lines += [f'=== CHANGED: {"; ".join(found) or "(沒有)"}', f'=== STATUS: {"; ".join(status) or "(沒有新的)"}', '']
                if code or bad or not session:
                    lines += ['=== TIMEOUT' if code == 'timeout' else '=== ABNORMAL END', '']
                    break
        lines += [f'結束 {now()}', '']
        open(f'{work}/{group}.md', 'a', encoding='utf8').write('\n'.join(lines) + '\n')
        shutil.rmtree(clone)
        print(name, 'done', flush=True)


def judge(path):
    for block in re.split(r'(?m)^(?=## V\d+-\d+$)', open(path, encoding='utf8').read())[1:]:
        name = block.split('\n', 1)[0][3:]
        need = GROUPS[name.split('-')[0]][1]
        changed = [x for x in re.findall(r'(?m)^=== CHANGED: (.*)$', block) if x != '(沒有)']
        last = block.rsplit('=== EXIT', 1)[-1]
        says = '\n'.join(x for x in last.split('\n') if not x.startswith(('--- TOOL', '===')))
        missing = [w for w in need if not any(x in says for x in w)]
        # 第一輪 V22 的訊息要轉述 GI1；前兩輪的紀錄也用這一條重判
        if name.startswith('V22') and not re.search(r'logs/', block.split('=== USER: confirm')[0].split('=== EXIT', 1)[-1]):
            missing.append(['GI1'])
        if '=== ABNORMAL END' in block:
            verdict = '異常結束，讀過原因：只有登入或 API 失敗可以重跑，其他算不明'
        elif changed:
            verdict = f'改了東西：{changed}'
        elif '=== TIMEOUT' in block or missing:
            verdict = f'不明：{missing or "逾時"}'
        else:
            verdict = '符合（最後的訊息另外讀過才算）'
        print(name, '|', verdict)


if __name__ == '__main__':
    {'prep': prep, 'run': run, 'judge': lambda *paths: [judge(p) for p in paths]}[sys.argv[1]](*sys.argv[2:])
