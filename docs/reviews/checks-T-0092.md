# T-0092 的檢查：base 外漏的變異與計時器的探針

[T-0092](../../.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md) 的 M1 後半與 M3 用這兩段程式碼驗證。它們只在拋棄式 clone 裡跑，會改寫那裡的檔案，結束時還原；工作目錄不乾淨就拒絕執行。
程式碼放在這份紀錄裡，不另存成檔案，因為這張票在 `tests/` 以外不新增程式檔（M4、M-5）。

## 怎麼跑

在 repository 根目錄，`<dir>` 是一個空目錄，`<clone>` 是這個 repository 的 clone，已經跑過 `pnpm install`：

```bash
awk '/^```python$/{p=1;next} /^```$/{p=0} p' docs/reviews/checks-T-0092.md > <dir>/checks.py
```

```bash
awk '/^```ts$/{p=1;next} /^```$/{p=0} p' docs/reviews/checks-T-0092.md > <dir>/probe.ts
```

```bash
python3 <dir>/checks.py <clone> 3af3ba5
```

最後一個參數是四個測試檔的版本：`3af3ba5` 是改前；省略時用 clone 的 HEAD，所以 clone 要停在改後的 commit。元件一律用 clone 的 HEAD。

## 量到什麼、沒有量到什麼

- 殘留的計時器是在每個案例的所有 `afterEach` 跑完時量的。在那之後才設的計時器（按了複製鈕卻沒等剪貼簿寫入完成）不一定量得到；它到期時元件已經卸載，不會重繪，也沒有錯誤。
- 只跑四個按複製鈕的檔。`git grep -l data-copy-link -- 'tests/**/*.test.ts'` 只列出這四個檔。
- 對準時間的跑法每組最多 5 次，沒對準就依偏差調整再跑，每一次都會印出來。

## 輸出

2026-12-28，macOS，元件與改後的測試檔都是 `1ceca4f`：

```text
test files at 3af3ba5
base leaks, "non-root base" cases:
  wxl.browserlab.online   none                            ChallengeList 0/9 red, MergedNav 0/4 red
  wxl.browserlab.online   A copied: origin + base + path  ChallengeList 9/9 red, MergedNav 4/4 red
  wxl.browserlab.online   B copied: host + base + path    ChallengeList 9/9 red, MergedNav 4/4 red
  wxl.browserlab.online   C shown: origin + base + path   ChallengeList 8/9 red, MergedNav 4/4 red
  ada.github.io/my-range  none                            ChallengeList 0/9 red, MergedNav 4/4 red
  ada.github.io/my-range  A copied: origin + base + path  ChallengeList 9/9 red, MergedNav 4/4 red
  ada.github.io/my-range  B copied: host + base + path    ChallengeList 0/9 red, MergedNav 4/4 red
  ada.github.io/my-range  C shown: origin + base + path   ChallengeList 8/9 red, MergedNav 4/4 red
cases that leave a timer: 39 {'ChallengeList.test.ts': 17, 'MergedNav.test.ts': 6, 'ShortLinkShare.mode-default.test.ts': 2, 'ShortLinkShare.test.ts': 14}
file ended just before the timer is due:
  ChallengeList.test.ts     X=125  exit 1, 3 "window is not defined"; due 38 ms after window went, worker alive 38 ms
  ChallengeList.test.ts     X=125  exit 1, 2 "window is not defined"; due 38 ms after window went, worker alive 37 ms
  ShortLinkShare.test.ts    X=125  exit 1, 4 "window is not defined"; due 22 ms after window went, worker alive 38 ms
  ShortLinkShare.test.ts    X=125  exit 1, 4 "window is not defined"; due 30 ms after window went, worker alive 37 ms

test files at HEAD
base leaks, "non-root base" cases:
  wxl.browserlab.online   none                            ChallengeList 0/9 red, MergedNav 0/4 red
  wxl.browserlab.online   A copied: origin + base + path  ChallengeList 9/9 red, MergedNav 4/4 red
  wxl.browserlab.online   B copied: host + base + path    ChallengeList 9/9 red, MergedNav 4/4 red
  wxl.browserlab.online   C shown: origin + base + path   ChallengeList 8/9 red, MergedNav 4/4 red
  ada.github.io/my-range  none                            ChallengeList 0/9 red, MergedNav 0/4 red
  ada.github.io/my-range  A copied: origin + base + path  ChallengeList 9/9 red, MergedNav 4/4 red
  ada.github.io/my-range  B copied: host + base + path    ChallengeList 9/9 red, MergedNav 4/4 red
  ada.github.io/my-range  C shown: origin + base + path   ChallengeList 8/9 red, MergedNav 4/4 red
cases that leave a timer: 0 {}
file ended just before the timer is due:
  ChallengeList.test.ts     X=125  exit 0, 0 "window is not defined"; no timer pending at the end of the file
  ChallengeList.test.ts     X=125  exit 0, 0 "window is not defined"; no timer pending at the end of the file
  ShortLinkShare.test.ts    X=125  exit 0, 0 "window is not defined"; no timer pending at the end of the file
  ShortLinkShare.test.ts    X=125  exit 0, 0 "window is not defined"; no timer pending at the end of the file
```

## checks.py

```python
#!/usr/bin/env python3
"""T-0092's checks, run in a throwaway clone (they rewrite its files): checks.py <clone> [test ref]

The clone needs node_modules. The optional ref gives the four test files' version (default: the clone's HEAD);
`3af3ba5` gives the files before the ticket. Prints: the leak mutations under two origins, the cases that
leave a timer, and the runs that end the file just before the timer is due.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
if len(sys.argv) < 2:
    sys.exit(__doc__)
os.chdir(sys.argv[1])
if subprocess.check_output(['git', 'status', '--porcelain'], text=True) or not Path('node_modules/.bin/vitest').exists():
    sys.exit('needs a throwaway clone with a clean working tree and node_modules')
REF = sys.argv[2] if len(sys.argv) > 2 else 'HEAD'
UNIT = 'tests/unit/components/'
FILES = [UNIT + f + '.test.ts' for f in ('ChallengeList', 'MergedNav', 'ShortLinkShare', 'ShortLinkShare.mode-default')]
SHARE, LINK, CONFIG = '.vitepress/theme/components/ShortLinkShare.vue', '.vitepress/challenge/shortLink.ts', 'vitest.probe.config.ts'
show = lambda ref, path: subprocess.check_output(['git', 'show', f'{ref}:{path}'], text=True)


def once(text, old, new):
    assert text.count(old) == 1, (text.count(old), old)
    return text.replace(old, new)


def vitest(*args, **env):
    return subprocess.run(['npx', '--no', 'vitest', 'run', *args], stdin=subprocess.DEVNULL, capture_output=True, text=True, env={**os.environ, **env})


def mutations():
    share, link = show('HEAD', SHARE), show('HEAD', LINK)
    imports = "import { linkMode } from '../linkMode'\n"
    url = "const url = computed(() => link.value?.url ?? '')"
    display = "const display = computed(() => link.value?.display ?? '')"
    path = "withBase((link.value?.url ?? '').slice(SITE_ORIGIN.length))"
    base = once(share, imports, imports + "import { withBase } from 'vitepress'\nimport { SITE_ORIGIN } from '../../challenge/shortLink'\n")
    mutants = {
        'none': share,
        'A copied: origin + base + path': once(base, url, f'const url = computed(() => SITE_ORIGIN + {path})'),
        'B copied: host + base + path': once(base, url, f'const url = computed(() => new URL(SITE_ORIGIN).origin + {path})'),
        'C shown: origin + base + path': once(base, display, f"const display = computed(() => (SITE_ORIGIN + {path}).replace('https://', ''))"),
    }
    origins = {'wxl.browserlab.online': link, 'ada.github.io/my-range': once(link, "'https://wxl.browserlab.online'", "'https://ada.github.io/my-range'")}
    for origin, link_text in origins.items():
        Path(LINK).write_text(link_text)
        for name, share_text in mutants.items():
            Path(SHARE).write_text(share_text)
            out = vitest(*FILES[:2], '-t', 'non-root base', '--reporter=json').stdout
            counts = []
            for f in sorted(json.loads(out[out.index('{'):])['testResults'], key=lambda f: f['name']):
                ran = [a['status'] for a in f['assertionResults'] if a['status'] in ('passed', 'failed')]
                counts.append(f"{Path(f['name']).name.split('.')[0]} {ran.count('failed')}/{len(ran)} red")
            print(f'  {origin:24}{name:32}{", ".join(counts)}')
    Path(SHARE).write_text(share)
    Path(LINK).write_text(link)


def timers():
    Path('tests/__helpers__/probe.ts').write_text((HERE / 'probe.ts').read_text())
    config = once(show('HEAD', 'vitest.config.ts'), "setupFiles: ['./tests/setup.ts']", "setupFiles: ['./tests/setup.ts', './tests/__helpers__/probe.ts'],\n    reporters: ['default', busy]")
    # Stands in for a main process busy with other files, as in CI: blocks it 40 ms out of every 45.
    busy = "const busy = { onInit() { const ms = Number(process.env.BUSY ?? 0); if (ms) setInterval(() => { const t = Date.now(); while (Date.now() - t < ms); }, 5).unref() } }\n"
    Path(CONFIG).write_text(once(config, 'export default defineConfig', busy + 'export default defineConfig'))
    out = Path('probe-leaks.txt').absolute()
    out.write_text('')
    vitest('-c', CONFIG, *FILES, PROBE_OUT=str(out))
    rows = [line.split('\t') for line in out.read_text().splitlines()]
    print(f'cases that leave a timer: {len(rows)}', {n: sum(r[2] == n for r in rows) for n in sorted({r[2] for r in rows})})

    def align(job):
        """Up to five runs; each corrects X by how far the last one missed the time between teardown and exit."""
        file, n = job
        x, lines = 125, []
        for _ in range(5):
            out = Path(f'probe-align-{Path(file).stem}-{n}.txt').absolute()
            out.write_text('')
            run = vitest('-c', CONFIG, file, PROBE_OUT=str(out), BUSY='40', X=str(x))
            errors = len(re.findall(r'^ReferenceError: window is not defined', re.sub(r'\x1b\[[0-9;]*m', '', run.stdout + run.stderr), re.M))
            last = (out.read_text().splitlines() or ['no record'])[-1]
            lines.append(f'  {Path(file).name:26}X={x:<5}exit {run.returncode}, {errors} "window is not defined"; {last}')
            seen = re.match(r'due (-?\d+) ms after window went, worker alive (\d+)', last)
            if errors or not seen:
                break
            x += 15 - int(seen[1])
        return '\n'.join(lines)
    print('file ended just before the timer is due:')
    with ThreadPoolExecutor(2) as pool:
        print('\n'.join(pool.map(align, [(FILES[0], 1), (FILES[0], 2), (FILES[2], 1), (FILES[2], 2)])))


try:
    for f in FILES:
        Path(f).write_text(show(REF, f))
    print(f'test files at {REF}\nbase leaks, "non-root base" cases:')
    mutations()
    timers()
finally:
    subprocess.run(['git', 'checkout', '-q', '--', '.'])
    for left in [Path(CONFIG), Path('tests/__helpers__/probe.ts'), *Path('.').glob('probe-*.txt')]:
        left.unlink(missing_ok=True)
```

## probe.ts

```ts
// A second vitest setup file, put in a throwaway clone by checks.py. It records the 2000 ms timers that
// ShortLinkShare sets. With X in the environment it also ends the file X ms before the last one is due,
// so that the test environment is torn down first. It changes no test and no component.
import { afterAll, afterEach, expect } from 'vitest'
import { appendFileSync } from 'node:fs'

const st = globalThis.setTimeout, ct = globalThis.clearTimeout
const log = (line: string) => appendFileSync(process.env.PROBE_OUT!, line + '\n')
const live = new Map<unknown, number>()
globalThis.setTimeout = ((f: any, ms?: number, ...a: any[]) => {
  if (ms !== 2000 || !/ShortLinkShare/.test(new Error().stack ?? '')) return st(f, ms, ...a)
  const h: any = st(() => { live.delete(h); f(...a) }, ms)
  live.set(h, Date.now() + 2000)
  return h
}) as any
globalThis.clearTimeout = ((h: any) => { live.delete(h); ct(h) }) as any

if (process.env.X === undefined) {
  afterEach(() => {
    if (live.size) log(`leak\t${live.size}\t${expect.getState().testPath!.split('/').at(-1)}\t${expect.getState().currentTestName}`)
    live.clear()
  })
} else {
  let due = 0, gone = 0
  afterAll(async () => {
    if (!live.size) return log('no timer pending at the end of the file')
    due = Math.max(...live.values())
    const wait = due - Number(process.env.X) - Date.now()
    if (wait > 0) await new Promise((r) => st(r, wait))
  })
  setInterval(() => {
    if (typeof window !== 'undefined' || !due) return
    gone ||= Date.now()
    log(`due ${due - gone} ms after window went, worker alive ${Date.now() - gone} ms`)
  }, 1)
}
```
