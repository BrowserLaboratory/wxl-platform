#!/usr/bin/env python3
"""T-0090's 17 mutations (test plan, "Mutations") on the finished code. Each is applied to a temporary copy,
seen to change it, checked, and undone. Nothing in the checkout is written but vitest's cache in node_modules/. From the repository root:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0090.py [id …]

MN…: the script, against create-translation-run.test.ts, four copies at a time. A mutation counts only
when every named case turns red. MS…: the skill, against checks-T-0089.py. Exit status 1 when one does not count.
"""
import importlib.util
import json
import os
import queue
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

JOBS = 4
NEEDED = ['package.json', 'vitest.config.ts', 'scripts', '.vitepress', 'tests/setup.ts', 'tests/__mocks__', 'platform/public/_redirects']
SRC, TEST = 'scripts/create-translation.ts', 'tests/unit/scripts/create-translation-run.test.ts'
ROOT = Path.cwd()
CODE = (ROOT / SRC).read_text(encoding='utf-8')

FS = "import { lstatSync,"
CATCH = "    if (codeOf(e) === 'ENOTDIR') return false\n    throw e\n"
LOOK = CODE[CODE.index("  try {\n    if (isTaken("):CODE.index("  let source: Buffer\n")]
SECOND = LOOK[LOOK.index("    return refuse(\n"):LOOK.index("    )\n") + 6]
TEXT = SECOND[SECOND.index("      `Could"):SECOND.rindex(",\n")]
CHECKED = "  if (!check.passed) return refuse(check.message)\n"
BRIEF = "  if (isMissing(join(root, briefRel))) return refuse(`Challenge \"${slug}\" has no primary-locale brief: ${briefRel}`)\n"
PARENTS = "    mkdir(dirname(folder), { recursive: true })\n  } catch (e) {\n    return failed(e)\n  }\n"
LAST = "    return codeOf(e) === 'EEXIST' ? refuse(taken) : failed(e)\n"

CLOSED = ['T15 (1)', 'T15 (2): P = zh-TW', 'T15 (2): P = en', 'T15 (3)', 'T15 (4): a link', 'T15 (4): a dangling link', 'T15 (5)', 'T15 (6)', 'T15 (7a)']
FILES = ['T9 (23): platform/en/challenge is a file', 'T9 (23): platform/en is a file']
MUTATIONS = {
    'MN1': ('an lstat error means "nothing there"', CLOSED, [(CATCH, "    return false\n")]),
    'MN2': ('the new text with status 3', CLOSED, [(SECOND, "    err('Error: ' +\n" + TEXT + " + '\\n')\n    return 3\n")]),
    'MN3': ("reason 8's first text for every refusal", CLOSED, [(SECOND, "    return refuse(taken)\n")]),
    'MN4': ('ENOTDIR refuses too', FILES, [(CATCH, "    throw e\n")]),
    'MN5': ('ENOENT refuses too', ['T4 (1)', 'T4 (2)', 'T4 (3): P = zh-TW: no platform/en/ yet'], [("lstatSync(path, { throwIfNoEntry: false }) !== undefined", "lstatSync(path) !== undefined")]),
    'MN6': ('only a name seen in the folder refuses', ['T15 (3)', 'T15 (5)', 'T15 (6)'], [(FS, "import { readdirSync, lstatSync,"), (CATCH, "    try { if (readdirSync(dirname(path)).includes(path.slice(dirname(path).length + 1))) throw new Error('seen') } catch (x) { if ((x as Error).message === 'seen') throw e }\n    return false\n")]),
    'MN7': ('a folder above that cannot be seen means "nothing there"', ['T15 (5)', 'T15 (6)'], [(FS, "import { existsSync, lstatSync,"), (CATCH, "    if (!existsSync(dirname(path))) return false\n" + CATCH)]),
    'MN8': ('only EACCES refuses', ['T15 (6)'], [(CATCH, "    if (codeOf(e) !== 'EACCES') return false\n    throw e\n")]),
    'MN9': ('EACCES written into the text', ['T15 (6)'], [("translation (${codeOf(e)})", "translation (EACCES)")]),
    'MN10': ('looked at after the parents are made', ['T15 (6)'], [(LOOK, ""), (PARENTS, PARENTS + LOOK)]),
    'MN11': ('looked at after the brief', ['T15 (7a)'], [(LOOK, ""), (CHECKED, CHECKED + LOOK)]),
    'MN12': ('looked at before reason 7', ['T15 (7b)'], [(BRIEF, ""), (LOOK, LOOK + BRIEF)]),
    'MN13': ("the file system's own message", CLOSED, [(SECOND, "    return refuse((e as Error).message)\n")]),
    'MN14': ('EEXIST no longer reason 8', ['T3 (18a)', 'T3 (18b)'], [(LAST, "    return failed(e)\n")]),
    'MN15': ('a folder that cannot be written into refuses as well', ['T9 (mode 0555)'], [(FS, "import { accessSync, existsSync, lstatSync,"), ("  try {\n    if (isTaken(", "  try {\n    if (existsSync(dirname(join(root, folderRel)))) accessSync(dirname(join(root, folderRel)), 2)\n    if (isTaken(")]),
}

def make_copy(parent, n):
    copy = Path(parent, str(n))
    for name in NEEDED + [TEST]:
        source = ROOT / name
        if not source.exists():
            continue
        (copy / name).parent.mkdir(parents=True, exist_ok=True)
        if source.is_dir():
            shutil.copytree(source, copy / name, ignore=shutil.ignore_patterns('cache', 'dist', 'wasm'))
        else:
            shutil.copy2(source, copy / name)
    os.symlink(ROOT / 'node_modules', copy / 'node_modules')
    return copy


def tests(copy):
    """(passed, names of the red cases)"""
    out = copy / 'result.json'
    out.unlink(missing_ok=True)
    subprocess.run(['node_modules/.bin/vitest', 'run', TEST, '--reporter=json', f'--outputFile={out}'], cwd=copy, capture_output=True)
    cases = [a for f in json.loads(out.read_text())['testResults'] for a in f['assertionResults']]
    return sum(c['status'] == 'passed' for c in cases), [c['title'] for c in cases if c['status'] == 'failed']


def mutate(name, copies):
    what, named, changes = MUTATIONS[name]
    code = CODE
    for old, new in changes:
        assert code.count(old) == 1, (name, old)
        code = code.replace(old, new)
    assert code != CODE
    copy = copies.get()
    try:
        (copy / SRC).write_text(code, encoding='utf-8')
        passed, red = tests(copy)
    finally:
        (copy / SRC).write_text(CODE, encoding='utf-8')
        copies.put(copy)
    missed = [n for n in named if not any(r.startswith(n) for r in red)]
    # A script that does not load turns everything red and proves nothing.
    ok = not missed and passed > 0
    others = [r for r in red if not any(r.startswith(n) for n in named)]
    return ok, f"{name} {what}: {'ok' if ok else 'NOT OK ' + str(missed)}; {len(red)} red, {passed} green; named: {len(named)}; also: {'; '.join(others[:6]) or 'none'}{' …' if len(others) > 6 else ''}"


def skill():
    spec = importlib.util.spec_from_file_location('m89', Path(__file__).with_name('checks-T-0089.py'))
    checks = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(checks)
    checks.LIST_TRACKED = False
    git_dir = checks.git('rev-parse', '--absolute-git-dir').decode().strip()
    for name, what, code, trees, old, new in (
        ('MS1', 'the sentence changed in one tree only', 'A11', ['.agents'], 'on that word alone', 'on that text alone'),
        ('MS2', 'a word of Step 4 changed', 'A9', ['.agents', '.claude'], 'Localise the wording;', 'Localize the wording;'),
    ):
        with tempfile.TemporaryDirectory() as tmp:
            for tree in ('.agents', '.claude'):
                shutil.copytree(ROOT / tree / 'skills/wxl-create', Path(tmp, tree, 'skills/wxl-create'))
            os.environ['GIT_DIR'] = git_dir
            os.chdir(tmp)
            try:
                clean = checks.check('')
                for tree in trees:
                    p = Path(tree, 'skills/wxl-create/SKILL.md')
                    text = p.read_text(encoding='utf-8')
                    assert text.count(old) == 1, (name, old)
                    p.write_text(text.replace(old, new), encoding='utf-8')
                found = sorted({line.split()[1] for line in checks.check('')})
            finally:
                os.chdir(ROOT)
                del os.environ['GIT_DIR']
        yield clean == [] and found == [code], f'{name} {what}: unchanged {len(clean)} findings; changed: {" ".join(found) or "none"}'


def main(ids):
    ids = ids or [*MUTATIONS, 'MS']
    if unknown := [i for i in ids if i not in MUTATIONS and i != 'MS']:
        raise SystemExit(f'no such mutation: {unknown}')
    results = []
    with tempfile.TemporaryDirectory() as parent:
        copies = queue.Queue()
        made = [make_copy(os.path.realpath(parent), n) for n in range(JOBS)]
        passed, red = tests(made[0])
        print(f'unchanged: {passed} green, {len(red)} red')
        if red or not passed:
            return 1
        for copy in made:
            copies.put(copy)
        with ThreadPoolExecutor(JOBS) as pool:
            for ok, line in pool.map(lambda n: mutate(n, copies), [i for i in ids if i in MUTATIONS]):
                print(line)
                results.append(ok)
    if 'MS' in ids:
        for ok, line in skill():
            print(line)
            results.append(ok)
    print(f'{sum(results)} of {len(results)} count')
    return 0 if all(results) else 1


if __name__ == '__main__':
    raise SystemExit(main(sys.argv[1:]))
