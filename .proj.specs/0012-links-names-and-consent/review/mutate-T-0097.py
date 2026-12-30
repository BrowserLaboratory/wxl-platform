#!/usr/bin/env python3
"""T-0097: breaks the code one place at a time and names the test that turns red.

Usage: mutate-T-0097.py <scratch folder> [first] [last]   (run from the repository's root, tree committed)

The first part of the list is made from the code: every call that escapes or relays a value is replaced by the bare
value. The second part is written by hand. Four throwaway clones work at once; each mutation is checked to have
changed the file. A mutation that no test catches is printed as SURVIVED.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from queue import Queue

ROOT = os.getcwd()
OUT = os.path.abspath(sys.argv[1])
FORMS = {
    'plainForm': 'String', 'relayedText': 'String', 'relayedLines': 'String', 'quotedForm': 'JSON.stringify', 'jsonStringifyEscaped': 'JSON.stringify',
    'jsonLine': 'JSON.stringify', 'messageAfter': '((e: any) => e?.message ?? String(e))', 'messageLines': '((e: any) => e?.message ?? String(e))',
    'errorText': '((e: any) => e?.stack ?? String(e))',
}
S = 'tests/unit/scripts/'
OUTPUT = [S + 'terminal-output.test.ts']
TESTS = {
    'scripts/fork-init.ts': [S + 'fork-init.test.ts', S + 'terminal-output.test.ts', '-t', '0012|argument rules|old values'],
    'scripts/ask-git.ts': [S + 'create-challenge-run.test.ts', S + 'ask-git.test.ts'],
    'scripts/challenge-utils.ts': [S + 'source-ref.test.ts', S + 'write-path.test.ts'] + OUTPUT,
    'scripts/challenge-validate.ts': OUTPUT + ['tests/challenge-validate.test.ts'],
    'scripts/challenge-verify-blind.ts': OUTPUT + [S + 'challenge-verify-blind-cleanup.test.ts'],
    'scripts/challenge-verify.ts': OUTPUT + [S + 'challenge-verify-L2.test.ts', S + 'challenge-verify-json.test.ts', S + 'challenge-verify-L3.test.ts', S + 'challenge-verify-L4-dispatch.test.ts'],
    'scripts/wxl-solver/aggregate-cross-agent.ts': [S + 'wxl-solver'],
    'scripts/challenge-source-display.ts': OUTPUT + [S + 'challenge-source-display.test.ts'],
    'scripts/create-challenge.ts': OUTPUT + [S + 'create-challenge-run.test.ts'],
    'scripts/create-translation.ts': OUTPUT + [S + 'create-translation-run.test.ts'],
    'scripts/generate-redirects.ts': OUTPUT + ['tests/unit/site/redirects.test.ts'],
    'scripts/challenge-analyze.ts': OUTPUT + ['tests/challenge-analyze.test.ts'],
    'scripts/challenge-lint-staged.ts': OUTPUT + ['tests/challenge-lint-staged.test.ts'],
    '.vitepress/challenge/plugin.ts': ['tests/unit/challenge/plugin.test.ts'],
    '.vitepress/challenge/declaration.ts': ['tests/unit/challenge/plugin.test.ts'],
    '.vitepress/config.mts': ['tests/unit/site/config-base.test.ts'],
    '.vitepress/primary-locale.ts': ['tests/unit/site/primary-locale.test.ts'],
    '.vitepress/home-links.ts': ['tests/unit/site/home-links.test.ts'],
    '.vitepress/primary-folder-links.ts': ['tests/unit/site/primary-folder-links.test.ts'],
    '.vitepress/source-layout.ts': ['tests/unit/site/source-layout.test.ts'],
}
FILES = [f for f in subprocess.check_output(['git', 'ls-files', 'scripts', '.vitepress'], text=True).split('\n')
         if re.search(r'\.(ts|mts)$', f) and f != '.vitepress/layout-error.ts']


# No value from outside can reach these places with a character of the set, or the value is escaped again further out.
EQUIVALENT = {
    '`PL-E12: ${jsonStringifyEscaped(page)}': 'the page is a home page, a fixed path; the value is the other call on the line, and is caught',
    '`PL-E11: ${jsonStringifyEscaped(page)}': 'markdown-it has percent-encoded the link; the page is the other call on the line, and is caught',
    '`source_visible must be a boolean': 'escaped again where it is printed, since the fix of C1; that it throws has a case',
    '`Cannot read file:': 'escaped again where it is printed; it only differs for a line feed in a folder name',
    '`src/ directory not found:': 'as above',
    'throw new VerifyArgError(plainForm(err.message), 1)': 'escaped again where it is printed',
    '`PL-E10: the primary locale': 'a listed locale',
    'plainForm(result.backend)': 'validated: one of three words', 'plainForm(r.backend)': 'validated: one of three words',
    'invalid tool(s):': 'the declaration was refused before', "fault === 'reserved'": 'the one reserved name, `dist`',
    "err(`Error: ${plainForm((e as Error).message)}\\n`)": 'the name is inside the grammar by then',
    'could not be written (${plainForm(codeOf(e))})': "the system's code", '(${plainForm(codeOf(e))})': "the system's code",
    'could not be read (${plainForm((err as': "the system's code", 'plainForm((cause as NodeJS': "the system's code",
    'const errorCode =': "the system's code",
    '--origin must have no path': 'inside the grammar of an address by then', 'disallowed character ${quotedForm(ch)}': 'the character rule before it refuses every character of the set',
    'invalid arguments: ${quotedForm(message)}': "only if Node changes its messages", '--rebrand name must not contain': 'inside the grammar by then',
    '...[...bad.keys()].sort()': 'fixed paths', 'to ${quotedForm(finalOrigin)': 'an address inside the grammar; the other call on the line is caught',
    'equals challenge ${name}': 'digits only', 'has no declaration ${declaration}, so no number': 'the names are inside the grammar by then',
    "throw new Error(`[${plainForm(slug)}] ${detail}`": 'escaped again with the stack', 'source_files must be an array of virtual paths': 'escaped again with the stack; that it throws has a case',
    'source_files lists a path': 'a line feed aside, escaped again with the stack',
}


def generated():
    for file in FILES:
        text = open(file).read()
        for m in re.finditer(r'(?<![\w.])(' + '|'.join(FORMS) + r')\(', text):
            line = text[text.rfind('\n', 0, m.start()) + 1:text.find('\n', m.start())]
            if re.match(r'\s*(export )?function |\s*\*|\s*//|import ', line):
                continue
            n = text.count('\n', 0, m.start()) + 1
            yield (f'{file}:{n} {m[1]}: {line.strip()[:90]}', file, m.start(1), m[1], FORMS[m[1]], TESTS.get(file, OUTPUT))


HOOK = ['tests/pre-commit-sh.test.ts', '-t', 'HK4|X25|the places it prints']
LE, LT = '.vitepress/layout-error.ts', ['tests/unit/site/layout-error.test.ts']
SET = r'[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Cf}]'
CW = 'create-wxl:'
HAND = [
    ('the set without format characters', LE, SET, SET.replace(r'\p{Cf}', ''), LT),
    ('the set without the line separator', LE, SET, SET.replace(r'\p{Zl}', ''), LT),
    ('the set without lone surrogates', LE, SET, SET.replace(r'\p{Cs}', ''), LT),
    ('U+200D is escaped too', LE, r'(?![\u200c\u200d])', r'(?![\u200c])', LT),
    ('five digits beyond the basic plane', LE, 'text.replace(ESCAPE_SET, unitsEscaped)', "text.replace(ESCAPE_SET, (c) => `\\\\u${c.codePointAt(0)!.toString(16).padStart(4, '0')}`)", LT),
    ('fork-init keeps the old set', 'scripts/fork-init.ts', SET, r'[\p{Cc}\p{Cs}]', [S + 'fork-init.test.ts', '-t', 'E17']),
    ('text.mjs keeps the old set', 'create-wxl/src/text.mjs', SET, r'[\p{Cc}\p{Cs}]', [CW, 'test/escaping.test.mjs']),
    ('the bin fallback keeps JSON.stringify', 'create-wxl/bin/create-wxl.mjs', r'[\p{Cc}\p{Zl}\p{Zp}\p{Cf}]', r'[\x00]', [CW, 'test/bin.test.mjs']),
    ('the notice has its old words', 'create-wxl/src/messages.mjs', ' or invisible formatting characters', '', [CW, 'test/escaping.test.mjs']),
    ('the first line of relayed lines has no mark', LE, ".map((line) => MARK + plainForm(line)).join('\\n')", ".map((line, i) => (i === 0 ? '' : MARK) + plainForm(line)).join('\\n')", LT),
    ('every message counts as own text', LE, '.isOwnText === true }', '.isOwnText !== 1 }', LT + OUTPUT),
    ('no message counts as own text', LE, '.isOwnText === true }', '.isOwnText === 1 }', LT + OUTPUT),
    ('fork-init: no message is own text', 'scripts/fork-init.ts', '.isOwnText === true ?', '.isOwnText === 1 ?', [S + 'fork-init.test.ts', '-t', 'D18|E17']),
    ("the generator's errors are not marked as own", LE, "'isOwnText', { value: true }", "'isOwnText', { value: false }", OUTPUT),
    ('a value that holds itself prints undefined', LE, '  if (quoted !== undefined) return quoted\n', '  return quoted as string\n', LT + OUTPUT),
    ('site name written escaped', 'scripts/fork-init.ts', 'utf8AsLatin1(JSON.stringify(args.siteName!))', 'utf8AsLatin1(JSON.stringify(plainForm(args.siteName!)).replace(/"/g, "\'"))', [S + 'fork-init.test.ts', '-t', 'E9|site-name']),
    ('the title is escaped where the arguments are read', 'scripts/create-challenge.ts', 'const title = args.title\n', 'const title = args.title && plainForm(args.title)\n', OUTPUT),
    ('the flag is escaped where the arguments are read', 'scripts/create-challenge.ts', 'const flag = args.flag ??', 'const flag = (args.flag && plainForm(args.flag)) ??', OUTPUT),
    ('retype writes the escaped category', 'scripts/challenge-retype.ts', "doc.set('category', args.category)", "doc.set('category', plainForm(args.category))", OUTPUT),
    ('retype writes the escaped tags', 'scripts/challenge-retype.ts', "doc.set('tags', args.tags)", "doc.set('tags', args.tags.map(plainForm))", OUTPUT),
    ('keygen writes the escaped wasmModule', 'scripts/challenge-keygen.ts', "doc.set('wasmModule', `/challenge/${slug}/", "doc.set('wasmModule', `/challenge/${plainForm(slug)}/", OUTPUT),
    ('parse is silent, so a malformed declaration is half read', 'scripts/challenge-numbers.ts', "parseYaml(text ?? '', { logLevel: 'error' })", "parseYaml(text ?? '', { logLevel: 'silent' })", OUTPUT),
    ('the brief title: no logLevel', 'scripts/challenge-analyze.ts', "parsed.fmRaw, { logLevel: 'error' }", 'parsed.fmRaw', OUTPUT),
    ('the list loader: no logLevel', 'platform/shared/challenges.data.ts', ", logLevel: 'error'", '', ['tests/unit/site/challenge-data-loaders.test.ts']),
    ('retired pages: no logLevel', 'scripts/challenge-numbers.ts', "parseYaml(m[1], { logLevel: 'error' })", 'parseYaml(m[1])', OUTPUT),
    ('pnpm without --silent', 'scripts/create-challenge.ts', 'pnpm --silent challenge', 'pnpm challenge', OUTPUT),
    ('isRelayed reaches the JSON', 'scripts/challenge-verify.ts', 'if (r.perAgent) entry.perAgent', '(entry as any).isRelayed = r.isRelayed; if (r.perAgent) entry.perAgent', [S + 'challenge-verify-json.test.ts']),
    ('analyze errors: is a value, not relayed', 'scripts/challenge-verify.ts', "${contentErrors.join('; ')}`, isRelayed: true }", "${contentErrors.join('; ')}` }", OUTPUT),
    ('retype ends an uncaught error with 1', 'scripts/challenge-retype.ts', 'console.error(errorText(err))\n    process.exit(3)', 'console.error(errorText(err))\n    process.exit(1)', OUTPUT),
    ('create:challenge ends an uncaught error with 0', 'scripts/create-challenge.ts', 'console.error(errorText(err))\n    process.exitCode = 1', 'console.error(errorText(err))\n    process.exitCode = 0', OUTPUT),
    ('--plain-form stops at the first bad path', 'scripts/generate-redirects.ts', '          process.exitCode = 1\n        }', '          process.exitCode = 1\n          break\n        }', ['tests/unit/site/redirects.test.ts']),
    ('--plain-form does not fail for a bad path', 'scripts/generate-redirects.ts', '          process.exitCode = 1\n        }', '        }', ['tests/unit/site/redirects.test.ts']),
    ('hook: a failed copy ends the loop with 0', 'scripts/pre-commit.sh', '    cp -p -- "$WORK/raw/$path" "$path" || return 1\n  done', '    cp -p -- "$WORK/raw/$path" "$path" || break\n  done', HOOK),
    ('hook: a path not put back counts as put back', 'scripts/pre-commit.sh', '      result=1\n      continue', '      continue', HOOK),
    ('hook: nothing is said when the copies fail', 'scripts/pre-commit.sh', '  put_copies || result=1\n', '  put_copies || return 1\n', HOOK),
    ('hook: the first loop is said at the end', 'scripts/pre-commit.sh', '  say_skipped "$LEFT_ALONE"\n', '', HOOK),
    ('hook: said only when Node succeeds', 'scripts/pre-commit.sh', '2>/dev/null || :\n  [ -r "$forms" ]', '2>/dev/null || return 0\n  [ -r "$forms" ]', HOOK),
    ('hook: a bad path gets the fixed text', 'scripts/pre-commit.sh', '      shown=$(bash_quoted "$path")', "      shown='A path under platform/'", HOOK),
    ('hook: the list is not emptied after a loop', 'scripts/pre-commit.sh', '  rm -f -- "$WORK/skipped"\n', '', HOOK),
    ("hook: git's message as it is", 'scripts/pre-commit.sh', 'relay "$WORK/push-err"', 'cat "$WORK/push-err" >&2', HOOK),
    ('hook: a path as it is', 'scripts/pre-commit.sh', '  ( plain_forms < "$WORK/skipped" > "$forms" )', "  ( tr '\\0' '\\n' < \"$WORK/skipped\" > \"$forms\" )", HOOK),
]


def clone(i):
    path = f'{OUT}/mutate-{i}'
    subprocess.run(['rm', '-rf', path], check=True)
    subprocess.run(['git', 'clone', '-q', '--shared', ROOT, path], check=True)
    subprocess.run(['git', '-C', path, 'remote', 'set-url', 'origin', 'https://github.com/BrowserLaboratory/wxl-platform.git'], check=True)
    os.symlink(f'{ROOT}/node_modules', f'{path}/node_modules')
    os.symlink(f'{ROOT}/create-wxl/node_modules', f'{path}/create-wxl/node_modules')
    subprocess.run(['cp', '-R', f'{ROOT}/.vitepress/wasm', f'{path}/.vitepress/wasm'], check=True)
    return path


def line_of(text, m):
    return text[text.rfind('\n', 0, m[2]) + 1:text.find('\n', m[2])]


def run(job):
    n, m = job
    path = free.get()
    try:
        if len(m) == 6:
            what, file, at, old, new, tests = m
            text = open(f'{path}/{file}').read()
            assert text.startswith(old, at)
            changed = text[:at] + new + text[at + len(old):]
        else:
            what, file, old, new, tests = m
            text = open(f'{path}/{file}').read()
            if text.count(old) < 1:
                return n, what, 'NOT APPLIED', ''
            changed = text.replace(old, new, 1)
        assert changed != text
        open(f'{path}/{file}', 'w').write(changed)
        cwd = path
        if tests[0] == CW:
            tests, cwd = tests[1:], f'{path}/create-wxl'
        out = f'{OUT}/mutate-{n}.json'
        try:
            subprocess.run([f'{cwd}/node_modules/.bin/vitest', 'run', *tests, '--bail', '1', '--maxWorkers', '2', '--reporter=json', f'--outputFile={out}'],
                           cwd=cwd, capture_output=True, timeout=400)
            report = json.load(open(out))
            red = [a['fullName'] for t in report['testResults'] for a in t['assertionResults'] if a['status'] == 'failed'] or \
                  [t['name'].split('/')[-1] + ' does not load' for t in report['testResults'] if t['status'] == 'failed']
        except subprocess.TimeoutExpired:
            red = ['(time limit)']
        finally:
            open(f'{path}/{file}', 'w').write(text)
            if os.path.exists(out): os.remove(out)
        why = next((why for part, why in EQUIVALENT.items() if part in line_of(text, m)), '') if len(m) == 6 else ''
        return n, what, 'red' if red else 'equivalent' if why else 'SURVIVED', red[0] if red else why
    finally:
        free.put(path)


jobs = list(enumerate([*generated(), *HAND], 1))
first, last = (int(x) for x in (sys.argv[2:4] or (1, len(jobs))))
jobs = [j for j in jobs if first <= j[0] <= last]
free = Queue()
for i in range(4):
    free.put(clone(i))
with ThreadPoolExecutor(4) as pool:
    for n, what, state, test in pool.map(run, jobs):
        print(f'| {n} | {what.replace("|", chr(92) + "|")} | {state} | {test[:140].replace("|", chr(92) + "|")} |', flush=True)
for i in range(4):
    subprocess.run(['rm', '-rf', f'{OUT}/mutate-{i}'])
