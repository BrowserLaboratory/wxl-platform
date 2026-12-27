#!/usr/bin/env python3
"""T-0087's mutations (test plan, "Mutations"). POSIX only. Each one is applied to a temporary copy of what
git's index holds, so commit or stage first, seen to change a file, tested, and undone byte for byte; the checkout is only read. Run from
the repository root, after both installs:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0087.py [id ...]

`names` are parts of the test names the plan says must turn red; a mutation counts only when at least one
test matching each of them is red. Every other red test is listed by number only.
"""
import json
import os
import queue
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

JOBS = 3
ARGV, QUESTIONS, RUN = 'create-wxl/src/argv.mjs', 'create-wxl/src/questions.mjs', 'create-wxl/src/run.mjs'
SHARED, PRISTINE, MESSAGES = 'create-wxl/src/run-shared.mjs', 'create-wxl/src/pristine.mjs', 'create-wxl/src/messages.mjs'
MOVE, BIN, ENGINE = 'create-wxl/src/layout-move.mjs', 'create-wxl/bin/create-wxl.mjs', 'scripts/fork-init.ts'
BODY = '  const body = { upstream: { repository, version, commit }, primaryLocale } // undefined is left out\n'
LISTED = "if (name === '--primary-locale' && !LOCALES.includes(value)) throw new ArgvError(value)"
CHOICE = "  let primaryLocale = parsed.flags['primary-locale'] ?? DEFAULT_PRIMARY_LOCALE\n"
STEP9 = '''  if (primaryLocale !== DEFAULT_PRIMARY_LOCALE) {
    if (!(await writeShortLinks({ io, deps, t2, guard, tmpDir, primaryLocale }))) return 1
  }
'''
MOVED = '  setTmpDir(null) // step 10 succeeded: the range stays on disk whatever happens from here on\n'
LOAD = "    const { redirectsFor } = await deps.loadRedirects()\n"
TEXT = '    text = redirectsFor(tmpDir, primaryLocale)\n'
RAISED = '    guard.throwIfRaised() // a signal already received wins over a failure found after\n'
E16 = "    await failWithCleanup(io, deps, tmpDir, t2['CW-E16']({ value: primaryLocale, message: err?.message ?? String(err) }))\n"
WRITE = '    await deps.fs.writeFile(path, text)\n'
FIRST_PASS = 'pass === 1 ? FIELD_ORDER.filter((field) => !(FIELD_FLAG_NAME[field] in flags)) : FIELD_ORDER'
PROCEED = "return { parsedArgs, argv, primaryLocale: current.primaryLocale }"
LOADER = "import(pathToFileURL(join(packageRoot, 'dist', 'redirects', 'scripts', 'generate-redirects.mjs')).href)"
ENGINE_IMPORT = "    engine = await import(pathToFileURL(join(packageRoot, 'dist', 'fork-init.mjs')).href)\n"
REFUSED = "locales: LOCALES }) + '\\n')\n        continue\n      }\n"
LINES = REFUSED + '      candidate = mapped\n'
PRISTINE_T, NO_SETUP, SETUP, FAIL = 'pristine', 'run-no-setup', 'setup-questions', 'failures'

# id -> (what, [(file, old, new), ...], [test files], [names that must be red])
M = {
    'MW1': ("the default's copy is 'en'", [(MOVE, "DEFAULT_PRIMARY_LOCALE = 'zh-TW'", "DEFAULT_PRIMARY_LOCALE = 'en'")],
            ['layout-move', PRISTINE_T, NO_SETUP], ['DEFAULT_PRIMARY_LOCALE equals', 'W6: no --primary-locale, no --lang', 'W13: --no-setup']),
    'MW2': ('letter case ignored in the flag', [(ARGV, '!LOCALES.includes(value)', '!LOCALES.some((l) => l.toLowerCase() === value.toLowerCase())')],
            ['run-preflight'], ['not listed: EN, space', 'not listed: EN, =', 'not listed: zh-tw, space', 'not listed: zh-tw, =']),
    'MW3': ('the flag trimmed', [(ARGV, '!LOCALES.includes(value)', '!LOCALES.includes(value.trim())')],
            ['run-preflight'], ['a space before, space', 'a space before, =', 'a space after, space', 'a space after, =']),
    'MW4': ('the flag first in the conflict list', [(ARGV, "['author', 'repo', 'host', 'origin', 'site-name', 'primary-locale']", "['primary-locale', 'author', 'repo', 'host', 'origin', 'site-name']")],
            ['run-preflight'], ['W4: with an older setup flag']),
    'MW5': ('not create-only', [(ARGV, '        createOnlyFlagsSeen.push(name)\n      }', "        if (name !== '--primary-locale') createOnlyFlagsSeen.push(name)\n      }")],
            ['upgrade-grammar'], ['W5: after upgrade', 'W5: before upgrade', 'W5: = form, after', 'W5: = form, before']),
    'MW6': ('the default from the message language', [(RUN, "?? DEFAULT_PRIMARY_LOCALE\n", "?? lang2\n")],
            [PRISTINE_T, NO_SETUP], ['W6: no --primary-locale, no --lang', '--lang en: still the default', 'W13: --no-setup --lang en']),
    'MW7': ('the key only when it is not the default', [(PRISTINE, BODY, BODY.replace(', primaryLocale }', ", ...(primaryLocale === 'zh-TW' ? {} : { primaryLocale }) }"))],
            [PRISTINE_T, NO_SETUP], ['W6: no --primary-locale, no --lang', 'W1: --primary-locale zh-TW', 'W13: --no-setup']),
    'MW8': ('the generator run for --no-setup', [(RUN, '  if (primaryLocale !== DEFAULT_PRIMARY_LOCALE) {\n', '  if (parsed.noSetup || primaryLocale !== DEFAULT_PRIMARY_LOCALE) {\n')],
            [NO_SETUP], ['W13: --no-setup']),
    'MW9a': ('primaryLocale before upstream', [(PRISTINE, '{ upstream: { repository, version, commit }, primaryLocale }', '{ primaryLocale, upstream: { repository, version, commit } }')],
             [PRISTINE_T], ['W6: no --primary-locale, no --lang', 'W1: --primary-locale en', "W14: the archive's range.json", 'P4 archive with its own']),
    'MW9b': ("the archive's own value kept", [(PRISTINE, BODY, "  let own\n  try {\n    own = JSON.parse(await fs.readFile(path, 'utf8')).primaryLocale\n  } catch {}\n" + BODY.replace(', primaryLocale }', ', primaryLocale: own ?? primaryLocale }'))],
             [PRISTINE_T], ["W14: the archive's range.json", 'P4 archive with its own']),
    'MW10': ('the default inside writeRangeJson', [(PRISTINE, 'commit, primaryLocale }) {', "commit, primaryLocale = 'zh-TW' }) {")],
             ['upgrade-record'], ['W16: the range records en', 'W16: the range records zh-TW', 'W16: the range records none']),
    'MW11': ('a typed code not mapped to its spelling', [(QUESTIONS, LINES, REFUSED + '      candidate = /^\\d$/.test(trimmed) ? mapped : trimmed\n')],
             [SETUP], ['W8: the answer EN is en', 'W8: the answer zh-tw is zh-TW']),
    'MW12': ('only the flag reaches the record', [(QUESTIONS, PROCEED, "return { parsedArgs, argv, primaryLocale: flags['primary-locale'] ?? DEFAULT_PRIMARY_LOCALE }")],
             [SETUP], ['W8: the answer 1 is en', 'W11: after the summary n, S7 shows en, typed']),
    'MW13': ('- clears the answer', [(QUESTIONS, "field === 'origin' || field === 'siteName'\n", "field === 'origin' || field === 'siteName' || field === 'primaryLocale'\n"), (QUESTIONS, "if (field === 'primaryLocale' && trimmed !== '') {", "if (field === 'primaryLocale' && trimmed !== '' && trimmed !== '-') {")],
             [SETUP], ['W9: the answer - is refused']),
    'MW14': ('S7 asked although the flag was given', [(QUESTIONS, FIRST_PASS, FIRST_PASS.replace('!(FIELD_FLAG_NAME[field] in flags)', "field === 'primaryLocale' || !(FIELD_FLAG_NAME[field] in flags)"))],
             [SETUP], ['W10: with --primary-locale en', 'W18: all six given']),
    'MW15': ('the second pass starts from the default', [(QUESTIONS, "      if (classification === 'second-pass') {\n        pass = 2\n", "      if (classification === 'second-pass') {\n        pass = 2\n        current.primaryLocale = DEFAULT_PRIMARY_LOCALE\n")],
             [SETUP], ['S7 shows en, typed before', 'S7 shows en, from the flag']),
    'MW16': ("the flag beats the second pass's answer", [(QUESTIONS, PROCEED, "return { parsedArgs, argv, primaryLocale: flags['primary-locale'] ?? current.primaryLocale }")],
             [SETUP], ['W11: an answer in the second pass', 'L3: the flag en, then 2']),
    'MW17': ('end of input at S7 taken as Enter', [(QUESTIONS, '    const raw = await questioner.ask()\n    const trimmed', "    const raw = await questioner.ask().catch((err) => {\n      if (field === 'primaryLocale' && err instanceof QuestionEofError) return ''\n      throw err\n    })\n    const trimmed")],
             [SETUP], ['W12: input ends at S7 in the first', 'W12: input ends at S7 in the second']),
    'MW18': ('the options written out', [(MESSAGES, "locales.map((code, i) => `${i + 1}) ${code}`).join('  ')", "(locales, '1) en  2) zh-TW')")],
             [SETUP], ['take their numbers and codes from the locale list']),
    'MW19': ('the text for the default locale', [(SHARED, TEXT, "    text = redirectsFor(tmpDir, 'zh-TW')\n")],
             [PRISTINE_T, 'run-git', 'bin'], ['L2: --primary-locale en: the generated file', 'L2: the first commit holds', 'L2: --primary-locale en, from a package']),
    'MW20': ('regenerated after the first commit', [(RUN, STEP9, ''), (RUN, "  deps.checkpoint('step-13')\n", STEP9.replace('tmpDir,', 'tmpDir: target,') + "  deps.checkpoint('step-13')\n")],
             [PRISTINE_T, 'run-git'], ['L2: --primary-locale en: the generated file', 'L2: the first commit holds']),
    'MW21': ('the generator always run', [(RUN, '  if (primaryLocale !== DEFAULT_PRIMARY_LOCALE) {\n', '  if (true) {\n')],
             [PRISTINE_T, SETUP, NO_SETUP], ['L3: zh-TW by default', 'L3: zh-TW by --primary-locale', 'L3: Enter', 'L3: the answer 2', 'W13: --no-setup']),
    'MW22': ('written at the target after the move', [(RUN, STEP9, ''), (RUN, MOVED, MOVED + STEP9.replace('tmpDir,', 'tmpDir: target,'))],
             [PRISTINE_T, 'write-scope'], ['L2: --primary-locale en: the generated file', 'a full interactive run writes']),
    'MW23': ('a refusal swallowed', [(SHARED, E16 + '    return false\n', '    return true\n')],
             [FAIL, 'bin'], ['L4: a number held twice', 'L8: the import fails: an error ->', 'L8: the copy cannot be imported']),
    'MW24': ('the temporary folder kept after CW-E16', [(SHARED, E16, E16.replace('await failWithCleanup(io, deps, tmpDir, ', 'io.stderr.write(').replace('}))', "}) + '\\n')"))],
             [FAIL], ['L4: a number held twice', 'L8: the import fails: an error ->']),
    'MW25': ('the import outside the try', [(SHARED, '  let text\n  try {\n' + LOAD, LOAD[2:] + '  let text\n  try {\n')],
             [FAIL], ['L8: the import fails: an error ->', 'L8: the import fails: an error whose', 'L8: the import fails: a rejection']),
    'MW26': ('a failed write reported as CW-E16', [(SHARED, "t2['CW-E09']({ path, detail: err.message }))\n    return false\n  }\n  return true\n}\n\n/** P1-P4", "t2['CW-E16']({ value: primaryLocale, message: err.message }))\n    return false\n  }\n  return true\n}\n\n/** P1-P4")],
             [FAIL], ['L5: writing the file fails', 'L5: an archive without platform/public']),
    'MW27': ('no check for a signal before the write', [(SHARED, "  deps.checkpoint('step-9-redirects')\n  guard.throwIfRaised()\n", "  deps.checkpoint('step-9-redirects')\n")],
             ['signals'], ['L5: SIGINT at step-9-redirects', 'L5: SIGTERM at step-9-redirects']),
    'MW28': ('a failed import reported after a signal', [(SHARED, RAISED, '    if (err instanceof SignalAbort) throw err\n')],
             ['signals'], ['which then fails: no CW-E16']),
    'MW29': ('the copy imported by its path', [(BIN, LOADER, "import(join(packageRoot, 'dist', 'redirects', 'scripts', 'generate-redirects.mjs'))")],
             ['bin'], ['L2: --primary-locale en, from a package']),
    'MW30': ('the copy loaded at start', [(BIN, ENGINE_IMPORT, ENGINE_IMPORT + '    await ' + LOADER + '\n')],
             ['bin'], ['D12: the same package creates a zh-TW range']),
    'MW31': ("in the engine's argv", [(QUESTIONS, "const ENGINE_ARGV_ORDER = ['author', 'repo', 'host', 'origin', 'site-name']", "const ENGINE_ARGV_ORDER = ['author', 'repo', 'host', 'origin', 'site-name', 'primary-locale']")],
             ['engine-apply', 'signals'], ['W15: CW-E12 after --primary-locale en', 'W15: CW-E12 after the answer 1', 'W15: a signal at step 11']),
    'MW32': ("the engine's A7 rewrites only the English page", None, ['engine-apply'], ['W17: --primary-locale en with a site name']),
    'MW33': ('generateRedirects instead of redirectsFor', [(SHARED, LOAD, "    const { generateRedirects: generate } = await deps.loadRedirects()\n"), (SHARED, TEXT, '    text = generate(tmpDir)\n')],
             [FAIL], ['L4: no English home page', 'L4: the old layout']),
    'MW34': ('messages follow the chosen locale', [(RUN, '  const lang2 = selectLanguage(deps, parsed.lang)\n', "  const lang2 = selectLanguage(deps, parsed.lang ?? parsed.flags['primary-locale'])\n")],
             [PRISTINE_T], ['LANG=zh_TW.UTF-8, --primary-locale en', 'LANG=en_US.UTF-8, --primary-locale zh-TW']),
    'MW35': ('a locale-aware comparison', [(QUESTIONS, 'lower(trimmed) === lower(code)', "trimmed.localeCompare(code, undefined, { sensitivity: 'base' }) === 0")],
             [SETUP], ['the answer e with an accent, n', 'the answer full-width EN']),
    'MW36': ("the summary prints the flag's value", [(QUESTIONS, "t['S6-PRIMARY-LOCALE']({ value: current.primaryLocale })", "t['S6-PRIMARY-LOCALE']({ value: current.flag ?? current.primaryLocale })"), (QUESTIONS, "    primaryLocale: flags['primary-locale'] ?? DEFAULT_PRIMARY_LOCALE,\n", "    primaryLocale: flags['primary-locale'] ?? DEFAULT_PRIMARY_LOCALE,\n    flag: flags['primary-locale'],\n")],
             [SETUP], ['W11: an answer in the second pass']),
    'MW37': ('loaded right after the arguments', [(RUN, '  const overrideRaw = deps.env.CREATE_WXL_COMMIT\n', "  if (parsed.flags['primary-locale'] === 'en') await deps.loadRedirects()\n  const overrideRaw = deps.env.CREATE_WXL_COMMIT\n")],
             ['bin'], ['D11: an altered copy is not loaded']),
    'MW38': ('no check between loading and generating', [(SHARED, LOAD + '    guard.throwIfRaised()\n', LOAD)],
             ['signals'], ['the tree is not read']),
    'MW39': ('S7 asked after the engine check', [(QUESTIONS, '      current[field] = await askField(io, t, questioner, field, current)\n    }\n', "      if (field !== 'primaryLocale') current[field] = await askField(io, t, questioner, field, current)\n    }\n"), (QUESTIONS, '    for (;;) {\n      printSummary(', "    if (fields.includes('primaryLocale')) current.primaryLocale = await askField(io, t, questioner, 'primaryLocale', current)\n\n    for (;;) {\n      printSummary(")],
             [SETUP], ['W11: a rejected repository']),
    'MW40': ('the typed answer decides', [(QUESTIONS, LINES, LINES + '      current.typed = trimmed === String(LOCALES.indexOf(mapped) + 1) ? mapped : raw\n'), (QUESTIONS, PROCEED, 'return { parsedArgs, argv, primaryLocale: current.primaryLocale, typed: current.typed }'), (RUN, CHOICE, CHOICE + '  let typed\n'), (RUN, 'argv: setupArgv, primaryLocale } =', 'argv: setupArgv, primaryLocale, typed } ='), (RUN, '  if (primaryLocale !== DEFAULT_PRIMARY_LOCALE) {\n', '  if ((typed ?? primaryLocale) !== DEFAULT_PRIMARY_LOCALE) {\n')],
             [SETUP], ['L3: the answer zh-tw', 'L3: the answer zh-TW with spaces']),
    'MW41': ('a coded error from the generator is CW-E09', [(SHARED, E16, "    if (isFileSystemError(err)) {\n      await failWithCleanup(io, deps, tmpDir, t2['CW-E09']({ path: tmpDir, detail: err.message }))\n      return false\n    }\n" + E16)],
             [FAIL], ['L4: no platform folder', 'L4: an error with a file-system code']),
    'MW42': ('letter case ignored beyond ASCII (added at stage 6)', [(QUESTIONS, 'text.replace(/[A-Z]/g, (letter) => letter.toLowerCase())', 'text.toLowerCase()')],
             [SETUP], ['only ASCII letter case is ignored']),
}


def read(path):
    with open(path, encoding='utf8') as f:
        return f.read()


def write(path, text):
    with open(path, 'w', encoding='utf8') as f:
        f.write(text)


def make_copy():
    root = os.path.realpath(tempfile.mkdtemp(prefix='wxl-mutation-'))
    subprocess.run(['git', 'checkout-index', '-a', f'--prefix={root}/'], check=True)
    for path in ('node_modules', 'create-wxl/node_modules'):
        clone = ['cp', '-Rc'] if sys.platform == 'darwin' else ['cp', '-a']
        subprocess.run([*clone, path, f'{root}/{path}'], check=True)
    return root


def run_tests(root, files, tag):
    report = os.path.join(root, f'{tag}.json')
    try:
        subprocess.run(['node_modules/.bin/vitest', 'run', *[f'test/{f}.test.mjs' for f in files], '--reporter=json', f'--outputFile={report}'],
                       cwd=f'{root}/create-wxl', capture_output=True, timeout=240)
        results = json.loads(read(report))['testResults']
    except (subprocess.TimeoutExpired, OSError) as err:
        return [], 0, f'NO RESULT: {type(err).__name__}'
    red, total = [], 0
    for suite in results:
        if suite['status'] == 'failed' and not suite['assertionResults']:
            red.append('SUITE ' + suite['name'])
        for case in suite['assertionResults']:
            total += 1
            if case['status'] == 'failed':
                red.append(case['fullName'])
    return red, total, ''


def one(ident, copies):
    what, edits, files, names = M[ident]
    root = copies.get()
    try:
        if edits is None:
            edits = [engine_edit(root)]
        before = {path: read(f'{root}/{path}') for path, _, _ in edits}
        for path, old, new in edits:
            text = read(f'{root}/{path}')
            if text.count(old) != 1:
                return ident, what, f'NOT APPLIED: {path} holds the text {text.count(old)} times', []
            write(f'{root}/{path}', text.replace(old, new))
        changed = all(read(f'{root}/{path}') != text for path, text in before.items())
        red, total, problem = run_tests(root, files, ident)
        for path, text in before.items():
            write(f'{root}/{path}', text)
        missing = [name for name in names if not any(name in test for test in red)]
        if problem:
            return ident, what, problem, []
        verdict = 'KILLED' if changed and not missing else 'SURVIVED'
        return ident, what, f'{verdict}; {len(red)} of {total} red', missing
    finally:
        copies.put(root)


def engine_edit(root):
    """MW32: the engine is another ticket's file, changed only in the copy."""
    text = read(f'{root}/{ENGINE}')
    old = "'platform/en/index.md', 'platform/zh-TW/index.md'"
    assert old in text, 'the engine no longer lists both home pages this way'
    return ENGINE, old, "'platform/en/index.md'"


def main():
    wanted = sys.argv[1:] or list(M)
    copies = queue.Queue()
    roots = [make_copy() for _ in range(min(JOBS, len(wanted)))]
    try:
        for root in roots:
            copies.put(root)
        files = sorted({f for ident in wanted for f in M[ident][2]})
        red, total, problem = run_tests(roots[0], files, 'control')
        print(f'control, nothing changed: {problem or f"{len(red)} of {total} red"}', flush=True)
        bad = len(red) + bool(problem)
        with ThreadPoolExecutor(JOBS) as pool:
            for ident, what, verdict, missing in pool.map(lambda i: one(i, copies), wanted):
                print(f'| {ident} | {what} | {verdict} |' + (f' not red: {missing}' if missing else ''), flush=True)
                bad += not verdict.startswith('KILLED')
        sys.exit(1 if bad else 0)
    finally:
        for root in roots:
            shutil.rmtree(root, ignore_errors=True)


main()
