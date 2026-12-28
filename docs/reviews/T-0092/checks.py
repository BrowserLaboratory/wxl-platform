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
os.chdir(sys.argv[1])
REF = sys.argv[2] if len(sys.argv) > 2 else 'HEAD'
UNIT = 'tests/unit/components/'
FILES = [UNIT + f + '.test.ts' for f in ('ChallengeList', 'MergedNav', 'ShortLinkShare', 'ShortLinkShare.mode-default')]
SHARE, LINK, CONFIG = '.vitepress/theme/components/ShortLinkShare.vue', '.vitepress/challenge/shortLink.ts', 'vitest.probe.config.ts'
show = lambda ref, path: subprocess.check_output(['git', 'show', f'{ref}:{path}'], text=True)


def once(text, old, new):
    assert text.count(old) == 1, (text.count(old), old)
    return text.replace(old, new)


def vitest(*args, **env):
    return subprocess.run(['npx', 'vitest', 'run', *args], capture_output=True, text=True, env={**os.environ, **env})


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


for f in FILES:
    Path(f).write_text(show(REF, f))
print(f'test files at {REF}\nbase leaks, "non-root base" cases:')
mutations()
timers()
