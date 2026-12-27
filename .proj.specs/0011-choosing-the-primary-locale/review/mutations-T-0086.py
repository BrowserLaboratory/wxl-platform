#!/usr/bin/env python3
"""T-0086's mutations (test plan, "Mutations"): each one is applied to a temporary copy of what the test
file needs, seen to change the script, tested, and undone byte for byte. The checkout is only read. Four
copies work at the same time. Run from the repository root:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0086.py [id …]

"named" tests are the ones the plan says must turn red; a mutation counts only when all of them do.
"""
import json
import os
import queue
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

JOBS = 4
NEEDED = ['package.json', 'vitest.config.ts', 'scripts', '.vitepress', 'tests/setup.ts', 'tests/__mocks__', 'platform/public/_redirects']
SRC = 'scripts/create-translation.ts'
TEST = 'tests/unit/scripts/create-translation-run.test.ts'
CHECK = "    check = checkBrief(join(root, briefRel), primary, slug)\n"
TAKEN = "  if (isTaken(join(root, folderRel))) return refuse(taken)\n"
PASSED = "  if (!check.passed) return refuse(check.message)\n"
PRIMARY = "  if (locale === primary) return refuse(`${locale} is this range's primary locale; its brief is not a translation.`)\n"
DECL = "  if (isMissing(join(root, declarationRel))) return refuse(`Challenge \"${slug}\" not found: ${declarationRel}`)\n"
BRIEF = "  if (isMissing(join(root, briefRel))) return refuse(`Challenge \"${slug}\" has no primary-locale brief: ${briefRel}`)\n"
FOLDER = ("  const folderRel = `platform/${locale}/challenge/${slug}`\n"
          "  const taken = `Translation already exists: ${folderRel}`\n")
GAP = "rest.length === 0 || rest[0] === LF[0] ? '' : '\\n'"
FENCE = "source.indexOf('\\n---', 4) + 1"
JOINED = "  return Buffer.concat([head, Buffer.from(`\\n${note}\\n${gap}`), rest])\n"
LAYOUT = "    checkSourceLayout(join(root, 'platform'), primary)\n"
READ = "    primary = readPrimaryLocale(join(root, 'range.json'))\n"
WRITE = "    writeRedirects(root)\n"
DONE = "  out('✓ Regenerated platform/public/_redirects.\\n')\n"
FS = "import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'\n"
FS_MORE = "import { cpSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'\n"
NAME_CHECKS = """  if (!values.name) throw new Error('Missing required argument: --name <slug>')
  if (!SLUG_GRAMMAR.test(values.name)) {
    throw new Error(`Invalid --name ${JSON.stringify(values.name)}. Must be kebab-case (lowercase alphanumeric and hyphens only).`)
  }
"""
LOCALE_CHECKS = """  if (!values.locale) throw new Error('Missing required argument: --locale <code>')
  if (!isKnownLocale(values.locale)) {
    throw new Error(`Invalid --locale ${JSON.stringify(values.locale)}. Must be one of: ${LOCALES.join(', ')}.`)
  }
"""
PARSE = "  const { values } = parseArgs({ args: argv, options: { name: { type: 'string' }, locale: { type: 'string' } } })\n"
VALIDATE = ("import { checkBrief, type CheckResult }", "import { validateChallenge, type CheckResult }")
FROM_VALIDATE = ("    check = validateChallenge(root, slug).checks.find((c) => c.label === `brief (${primary})`) ?? "
                 "{ label: '', passed: %s, message: 'no brief entry' }\n")
FIRST_CATCH = "    mkdir(dirname(folder), { recursive: true })\n  } catch (e) {\n    return failed(e)\n"
LAST_CATCH = "    return codeOf(e) === 'EEXIST' ? refuse(taken) : failed(e)\n"
ENTRY = "  process.exitCode = run(process.argv.slice(2), { root: resolve(dirname(SCRIPT), '..') })\n"
NO_FILE = "return ['ENOTDIR', 'ENAMETOOLONG'].includes(codeOf(e))"
BOTH = ['P = zh-TW', 'P = en']
LINKS = ['L13 (26): _redirects is a link', 'L13 (26): _redirects is a dangling', 'L13 (26): _redirects is a folder',
         'L13 (26): platform/public is a link', 'L13 (26): platform/public is a dangling']

# id, what it does, [(old, new)], names (parts of test names) that must turn red
M = [
    ('MT1', 'the paragraph of P', [('skeletonOf(source, SKELETON_NOTE[locale])', 'skeletonOf(source, SKELETON_NOTE[primary])')], ['T4 (1)', 'T4 (2)']),
    ('MT2', 'parent folders not made', [("    mkdir(dirname(folder), { recursive: true })\n", "    dirname(folder)\n")],
     [f'T4 (3): {p}: no platform/{l}' for p, l in (('P = zh-TW', 'en/ yet'), ('P = zh-TW', 'en/challenge/ yet'), ('P = en', 'zh-TW/ yet'), ('P = en', 'zh-TW/challenge/ yet'))]),
    ('MT3', 'regenerated before the write', [(WRITE, ''), ("  const folder = join(root, folderRel)\n", "  writeRedirects(root)\n  const folder = join(root, folderRel)\n")], ['T6 (4): P = zh-TW', 'T6 (4): P = en']),
    ('MT4', 'a further key, ja', [("SKELETON_NOTE: Record<Locale, string> = {\n", "SKELETON_NOTE: Record<string, string> = {\n  ja: 'x',\n")], ['T10 (5)']),
    ('MT5', 'read as UTF-8 text', [('source = readFileSync(join(root, briefRel))', "source = Buffer.from(readFileSync(join(root, briefRel), 'utf-8'))")], ['T5 (6h)', 'T5 (6i)']),
    ('MT6', 'fence counted in characters', [(FENCE, "source.toString('utf-8').indexOf('\\n---', 4) + 1")], ['T5 (6f)']),
    ('MT7', 'the last --- line', [(FENCE, "source.lastIndexOf('\\n---') + 1")], ['T5 (6g)']),
    ('MT8', 'the extra LF although the rest begins with one', [(GAP, "rest.length === 0 ? '' : '\\n'")], ['T4 (1)', 'T5 (6a)', 'T5 (6k)']),
    ('MT9', 'the extra LF although the rest is empty', [(GAP, "rest[0] === LF[0] ? '' : '\\n'")], ['T5 (6b)', 'T5 (6c)']),
    ('MT10', 'a final newline added', [(JOINED, JOINED.replace('rest])', "rest, rest.length > 0 && rest.at(-1) !== LF[0] ? LF : Buffer.alloc(0)])"))], ['T5 (6e)']),
    ('MT11', 'leading blank lines collapsed', [(JOINED, JOINED.replace('rest])', "Buffer.from(rest.toString('latin1').replace(/^\\n+/, '\\n'), 'latin1')])"))], ['T5 (6k)']),
    ('MT12', 'the paragraph above the opening fence', [(JOINED, "  return Buffer.concat([Buffer.from(`${note}\\n\\n${gap}`), head, rest])\n")], ['T7 (7): P = zh-TW', 'T7 (7): P = en']),
    ('MT13', 'the whole folder copied', [(FS, FS_MORE), ("skeleton, { flag: 'wx' })\n", "skeleton, { flag: 'wx' })\n    cpSync(dirname(join(root, briefRel)), folder, { recursive: true, force: false })\n")], ['T13 (8)']),
    ('MT14', 'relative links rewritten', [(JOINED, JOINED.replace('rest])', "Buffer.from(rest.toString('latin1').replaceAll('](./', '](/challenge/x/'), 'latin1')])"))], ['T13 (8)']),
    ('MT15', 'the name between plain quotes', [('Invalid --name ${JSON.stringify(values.name)}', 'Invalid --name "${values.name}"')], ['a quote in the name']),
    ('MT16', '"listed" asked with in', [('!isKnownLocale(values.locale)', '!(values.locale in SKELETON_NOTE)')], ['a name every object has']),
    ('MT17', 'the first of a repeated flag wins', [(PARSE, PARSE + "  if (argv.includes('--name')) values.name = argv[argv.indexOf('--name') + 1]\n  if (argv.includes('--locale')) values.locale = argv[argv.indexOf('--locale') + 1]\n")],
     ['two --name counts: Bad', 'two --name counts: sample', 'two --locale counts: fr', 'two --locale counts: en']),
    ('MT18', 'Error: before the PL line', [('err(e instanceof SiteLayoutError ? `${message}\\n` : `Error: ${message}\\n`)', 'err(`Error: ${message}\\n`)')], ['T1 (12)']),
    ('MT19', 'the layout checked for zh-TW', [(LAYOUT, LAYOUT.replace('primary)', "'zh-TW')"))], ['P = en: reason 4: no home page']),
    ('MT20', 'anything there counts as the file', [("?.isFile() !== true\n", " === undefined\n")], ['challenge.yaml is a folder', 'P = zh-TW: reason 7: index.md is a folder', 'P = en: reason 7: index.md is a folder']),
    ('MT21', 'the last folder made recursively', [("    mkdir(folder)\n", "    mkdir(folder, { recursive: true })\n")], ['T3 (18a)']),
    ('MT22', 'the file not opened exclusively', [("skeleton, { flag: 'wx' })", "skeleton, {})")], ['T3 (18b)']),
    ('MT23', 'the folder made before the brief is checked', [("  let source: Buffer\n", "  mkdir(join(root, folderRel), { recursive: true })\n  let source: Buffer\n"), ("    mkdir(folder)\n", "    mkdir(folder, { recursive: true })\n")], ['T1 (19)', 'T1 (20)']),
    ('MT24', 'the first line that is exactly ---', [(FENCE, "source.indexOf('\\n---\\n', 4) + 1")], ['T1 (20): P = zh-TW: reason 9: the closing fence: ----, with', 'T1 (20): P = en: reason 9: the closing fence: ----, with']),
    ('MT25a', 'from validateChallenge; a missing entry refuses', [VALIDATE, (CHECK, FROM_VALIDATE % 'false')], ['does not stop a good brief']),
    ('MT25b', 'from validateChallenge; a missing entry passes', [VALIDATE, (CHECK, FROM_VALIDATE % 'true')], ['does not hide a bad brief']),
    ('MT26.1-2', 'the name looked for before parseArgs', [(PARSE, "  if (!argv.includes('--name')) throw new Error('Missing required argument: --name <slug>')\n" + PARSE)], ['1 before 2']),
    ('MT26.2-3', 'swapped', [(NAME_CHECKS + LOCALE_CHECKS, LOCALE_CHECKS + NAME_CHECKS)], ['2 before 3']),
    ('MT26.3-4', 'range.json before the arguments', [("  let args: Args\n", "  try { readPrimaryLocale(join(root, 'range.json')) } catch (e) { err(`${(e as Error).message}\\n`); return 1 }\n  let args: Args\n")], ['3 before 4']),
    ('MT26.4-5', 'the primary locale before the layout', [(LAYOUT, "    if (locale === primary) { err(`Error: ${locale} is this range's primary locale; its brief is not a translation.\\n`); return 1 }\n" + LAYOUT)], ['4 before 5']),
    ('MT26.5-6', 'swapped', [(PRIMARY, ''), (DECL, DECL + PRIMARY)], ['5 before 6']),
    ('MT26.6-7', 'swapped', [(DECL, ''), (BRIEF, BRIEF + DECL)], ['6 before 7']),
    ('MT26.7-8', 'swapped', [(BRIEF, ''), (TAKEN, TAKEN + BRIEF)], ['7 before 8']),
    ('MT26.8-9', 'swapped', [(TAKEN, ''), (PASSED, PASSED + TAKEN)], ['8 before 9: a taken target and a bad brief']),
    ('MT26.in4', 'the layout before range.json', [(READ, "    checkSourceLayout(join(root, 'platform'), 'zh-TW')\n" + READ)], ['inside 4']),
    ('MT26.in9', 'the fence before the brief check', [(PASSED, "  if (skeletonOf(source, '') === undefined) return refuse(`${briefRel}: the line that ends the frontmatter must be exactly ---`)\n" + PASSED)], ['inside 9']),
    ('MT27', 'every EEXIST is reason 8', [(FIRST_CATCH, FIRST_CATCH.replace('return failed(e)', "return codeOf(e) === 'EEXIST' ? refuse(taken) : failed(e)"))], ['platform/en/challenge is a file']),
    ('MT28', 'only ENOENT accepted from the lstat of reason 8', [("!== undefined\n  } catch {\n    return false\n", "!== undefined\n  } catch (e) {\n    throw e\n")], ['platform/en/challenge is a file', 'platform/en is a file']),
    ('MT29', 'no unknown', [("?.code ?? 'unknown'", "?.code as string")], ['an error without a code']),
    ('MT30', 'the folder removed when the write fails', [(FS, FS_MORE), (LAST_CATCH, "    if (codeOf(e) !== 'EEXIST') rmSync(folder, { recursive: true, force: true })\n" + LAST_CATCH)], ['the disk fills', 'the file cannot be made']),
    ('MT31', 'regenerated after a failed write', [("  const failed = (e: unknown): number => {\n", "  const failed = (e: unknown): number => {\n    writeRedirects(root)\n")], ['the challenge folder cannot be made', 'the disk fills', 'the file cannot be made']),
    ('MT32', 'the fourth line printed too early', [(DONE, ''), ("  try {\n" + WRITE, DONE + "  try {\n" + WRITE)], ['T8 (25)', 'L13 (26)']),
    ('MT33', 'the skeleton removed when regenerating fails', [(FS, FS_MORE), ("  try {\n" + WRITE + "  } catch (e) {\n", "  try {\n" + WRITE + "  } catch (e) {\n    rmSync(folder, { recursive: true })\n")], ['T8 (25)', 'L13 (26)']),
    ('MT34', 'written without writeRedirects', [('import { writeRedirects }', 'import { generateRedirects }'), (WRITE, "    writeFileSync(join(root, 'platform/public/_redirects'), generateRedirects(root))\n")], LINKS),
    ('MT35', 'no exit status', [(ENTRY, ENTRY.replace('process.exitCode = ', ''))], ['exit status 1', 'exit status 2']),
    ('MT36', 'the root is the working directory', [(ENTRY, ENTRY.replace("resolve(dirname(SCRIPT), '..')", 'process.cwd()'))], ['exit status 0', 'exit status 1', 'exit status 2']),
    ('MT37', 'no lstat for reason 8', [(TAKEN, '')], ['8 before 9: a taken target and a bad brief', '8 before 9: a taken target and a brief that cannot']),
    ('MT38', 'only the target looked at for links', [(LAYOUT, "    if (lstatSync(join(root, `platform/${locale}/challenge/${slug}`), { throwIfNoEntry: false })?.isSymbolicLink()) checkSourceLayout(join(root, 'platform'), primary)\n")],
     [f'{p}: reason 4: {w} is a link' for p in BOTH for w in ('the challenge folder of the target locale', 'the folder of the target locale', 'the primary brief')]),
    ('MT39a', 'the usage codes written out', [("--locale ${LOCALES.join('|')}", '--locale en|zh-TW')], ['D15 (33)']),
    ('MT39b', "reason 3's codes written out", [("one of: ${LOCALES.join(', ')}", 'one of: en, zh-TW')], ['D15 (33)']),
    ('MT40', "the file system's message", [("has a primary-locale brief that could not be read (${codeOf(e)}): ${briefRel}`", "${(e as Error).message}`")], ['T14 (34)']),
    ('MT41', 'the brief read before the target is looked at', [(TAKEN, ''), (PASSED, TAKEN + PASSED)], ['8 before 9: a taken target and a brief that cannot']),
    ('MT42', 'any lstat error is "no file"', [(NO_FILE, "return true")], ['P = zh-TW: reason 9: the folder of the brief', 'P = en: reason 9: the folder of the brief']),
    # Beyond the plan: for cases that had no mutation of their own.
    ('MT43', 'no extra LF at all', [(GAP, "''")], ['T5 (6d)', 'T5 (6j)']),
    ('MT44', 'the fence searched from the start', [(FENCE, "source.indexOf('\\n---') + 1")], ['T5 (6l)']),
    ('MT45', 'ENOTDIR is not "no file"', [(NO_FILE, "return codeOf(e) === 'ENAMETOOLONG'")], ['a file where the challenge folder would be']),
    ('MT47', 'ENAMETOOLONG is not "no file"', [(NO_FILE, "return codeOf(e) === 'ENOTDIR'")], ['a slug longer than']),
    ('MT46', 'the usage line for every refusal', [("    err(`Error: ${reason}\\n`)\n", "    err(`Error: ${reason}\\n${USAGE}\\n`)\n")], ['T1 (14)', 'T12 (14)']),
]


def make_copy():
    """What the test file needs, in a folder of its own; `node_modules` is linked."""
    copy = os.path.realpath(tempfile.mkdtemp(prefix='wxl-mutation-'))
    for rel in NEEDED + [TEST]:
        to = os.path.join(copy, rel)
        os.makedirs(os.path.dirname(to), exist_ok=True)
        if os.path.isdir(rel):
            shutil.copytree(rel, to, ignore=lambda d, names: [n for n in names if d == '.vitepress' and n in ('dist', 'cache')])
        else:
            shutil.copy(rel, to)
    os.symlink(os.path.realpath('node_modules'), os.path.join(copy, 'node_modules'))
    return copy


def tests(copy):
    out = os.path.join(copy, 'report.json')
    subprocess.run(['node', 'node_modules/vitest/vitest.mjs', 'run', TEST, '--reporter=json', f'--outputFile={out}'], cwd=copy, capture_output=True, check=False)
    with open(out, encoding='utf-8') as f:
        report = json.load(f)
    os.remove(out)
    return {a['title']: a for r in report['testResults'] for a in r['assertionResults']}


def mutate(copy, original, base, mutation):
    ident, what, edits, named = mutation
    path = os.path.join(copy, SRC)
    text = original
    for old, new in edits:
        assert text.count(old) == 1, (ident, text.count(old), old)
        text = text.replace(old, new)
    assert text != original, ident
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    result = tests(copy)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(original)
    red = [t for t, a in result.items() if a['status'] == 'failed']
    # A named part must match a test, and every test it matches must be red.
    green = [n for n in named if not [t for t in base if n in t]] + [t for n in named for t in base if n in t and t not in red]
    ok = len(result) == len(base) and bool(red) and not green
    first = result[red[0]]['failureMessages'][0].split('\n')[0][:110] if red else ''
    line = f"{'red ' if ok else 'BAD '} {ident} | {what} | {len(red)} of {len(result)} failed | named: {'all red' if not green else f'STILL GREEN {green}'} | {first}"
    return ok, line


def main():
    wanted = sys.argv[1:]
    with open(SRC, encoding='utf-8') as f:
        original = f.read()
    chosen = [m for m in M if not wanted or m[0] in wanted]
    with ThreadPoolExecutor(JOBS) as pool:
        copies = list(pool.map(lambda _: make_copy(), range(JOBS)))
        try:
            base = tests(copies[0])
            assert base and not [t for t, a in base.items() if a['status'] == 'failed'], 'the unmutated file must be green'
            assert len([t for t in base if 'T1 (12)' in t]) == 21, 'MT18 names the whole of row 12'
            print(f'unmutated: {len(base)} passed')
            free = queue.Queue()
            for copy in copies:
                free.put(copy)

            def work(mutation):
                copy = free.get()
                try:
                    return mutate(copy, original, base, mutation)
                finally:
                    free.put(copy)

            results = list(pool.map(work, chosen))
        finally:
            for copy in copies:
                shutil.rmtree(copy)
    for _, line in results:
        print(line)
    bad = len([1 for ok, _ in results if not ok])
    with open(SRC, encoding='utf-8') as f:
        assert f.read() == original
    print(f'{len(chosen) - bad}/{len(chosen)} as planned; {SRC} in the checkout untouched')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
