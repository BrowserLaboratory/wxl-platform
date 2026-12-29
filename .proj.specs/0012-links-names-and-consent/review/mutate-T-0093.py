"""T-0093: which rows of glossary-range.test.ts go red when one place of glossary.test.ts is changed.

Run from the repository root: python3 -I .proj.specs/0012-links-names-and-consent/review/mutate-T-0093.py
Each mutation is run in a temporary copy of the files it needs, three at a time; the checkout is not
touched. T6 reads the real GLOSSARY.md and is skipped in a copy.
"""
import os, re, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.getcwd()
P = 'tests/unit/site/glossary.test.ts'
COPIED = [P, 'tests/unit/site/glossary-range.test.ts', 'tests/__helpers__/upstreamDecision.ts', 'package.json', 'GLOSSARY.md']
TREES = ['scripts', '.vitepress']  # upstreamDecision.ts imports scripts/fork-init.ts, which imports .vitepress/*
SOURCE = open(P, encoding='utf-8', newline='').read()

COND = "upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(ROOT), isGitWorkTree(ROOT), hasRootRangeJson(ROOT))"
TITLE = "'Chinese terms are backed by the corpus or declared as coined'"
DECL = "describe.skipIf(CORPUS_SKIP !== undefined)(upstreamOnlyTitle(" + TITLE + ", CORPUS_SKIP), () => {"
READ = "CORPUS_SKIP === undefined ? collectCorpus() : ''"
IN_USE = "  it.each(entries.map(e => [e.term, e]))('%s is in use or declares itself new'"
DEFINITIONS = "describe('definitions carry no implementation fact'"
FORMED = "describe('every entry is well formed'"
ROOT_LINE = "const ROOT = resolve(__dirname, '../../..')\n"


def cond(a, b):
    return [(COND, COND.replace(a, b))]


MUTATIONS = [
    ('M-none: nothing changed', []),
    ('M0 plain describe, as before this ticket', [(DECL, 'describe(' + TITLE + ', () => {')]),
    ('M1 manifest read from the wrong place', cond('readManifest(ROOT)', "readManifest(join(ROOT, 'tests'))")),
    ('M2 work tree hard-coded to false', cond('isGitWorkTree(ROOT)', 'false')),
    ('M3 also skips where there is no range.json', [(COND, COND + " ?? (hasRootRangeJson(ROOT) ? undefined : 'x')")]),
    ('M4 any GITHUB_REPOSITORY counts as upstream', [(COND, 'process.env.GITHUB_REPOSITORY ? undefined : ' + COND)]),
    ('M5 asks only for range.json', [(COND, "hasRootRangeJson(ROOT) ? 'not upstream: this tree has its own range.json (a range)' : undefined")]),
    ('M6 describe.skip', [(DECL, DECL.replace('describe.skipIf(CORPUS_SKIP !== undefined)', 'describe.skip'))]),
    ('M7 ignores GITHUB_REPOSITORY', cond('process.env.GITHUB_REPOSITORY', 'undefined')),
    ('M8 skips the definitions suite too', [(DEFINITIONS, DEFINITIONS.replace('describe(', 'describe.skipIf(CORPUS_SKIP !== undefined)(')), ('const CORPUS_SKIP = ' + COND + '\n', ''), (ROOT_LINE, ROOT_LINE + 'const CORPUS_SKIP = ' + COND + '\n')]),
    ('M9 reads the corpus everywhere', [(READ, 'collectCorpus()')]),
    ('M10 title without the reason', [('upstreamOnlyTitle(' + TITLE + ', CORPUS_SKIP)', TITLE)]),
    ('M11 never reads the corpus', [(READ, "''")]),
    ('M12 swallows an unreadable file upstream', [(READ, "(() => { try { return " + READ + " } catch { return '' } })()")]),
    ('M13 one direction skipped', [(IN_USE, IN_USE.replace('it.each', 'it.skip.each'))]),
    ('M14 work tree hard-coded to true', cond('isGitWorkTree(ROOT)', 'true')),
    ('M15 a suite not registered outside upstream', [(FORMED, 'if (' + COND + ' === undefined) ' + FORMED)]),
    ('M16 range.json looked up wrongly in a work tree', cond('hasRootRangeJson(ROOT)', 'hasRootRangeJson(ROOT) && !isGitWorkTree(ROOT)')),
]


def run(mutation):
    name, edits = mutation
    text = SOURCE
    for old, new in edits:
        assert text.count(old) == 1, (name, text.count(old), old)
        text = text.replace(old, new)
    copy = tempfile.mkdtemp(prefix='wxl-mutate-')
    try:
        for tree in TREES:
            shutil.copytree(tree, os.path.join(copy, tree), ignore=shutil.ignore_patterns('cache', 'dist', 'wasm'))
        for path in COPIED:
            os.makedirs(os.path.dirname(os.path.join(copy, path)), exist_ok=True)
            shutil.copyfile(path, os.path.join(copy, path))
        with open(os.path.join(copy, P), 'w', encoding='utf-8', newline='') as f:
            f.write(text)
        with open(os.path.join(copy, 'vitest.config.ts'), 'w') as f:
            f.write("export default { test: { include: ['tests/**/*.test.ts'] } }\n")
        os.symlink(os.path.join(ROOT, 'node_modules'), os.path.join(copy, 'node_modules'))
        out = subprocess.run(
            ['node', os.path.join(ROOT, 'node_modules/vitest/vitest.mjs'), 'run', '--no-cache', '--reporter=verbose', 'tests/unit/site/glossary-range.test.ts'],
            cwd=copy, capture_output=True, text=True, encoding='utf-8').stdout
    finally:
        shutil.rmtree(copy)
    red = []
    for line in re.findall(r'^\s*× .*$', out, re.M):
        row = re.search(r' > (T\w+) \(', line).group(1)
        red.append(row + (' upstream' if 'tests upstream' in line else ' range') if row == 'T7' else row)
    total = re.search(r'Tests .*', out)
    return f"{name}: red {red} | {total.group(0) if total else out[-400:]}"


with ThreadPoolExecutor(3) as pool:
    for line in pool.map(run, MUTATIONS):
        print(line, flush=True)
