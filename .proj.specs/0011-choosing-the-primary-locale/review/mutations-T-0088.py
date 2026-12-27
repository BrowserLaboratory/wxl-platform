#!/usr/bin/env python3
"""T-0088's mutations (test plan, blocks A and B; block C's are in mutations-docs-T-0088.py). POSIX only.

Each one is applied to a temporary copy of what git's index holds, so commit or stage first; the file is seen
to change, the tests run, and the copy is restored byte for byte. The checkout is only read. Run from the
repository root, with `node_modules` there and, for MA33 and MA35, `create-wxl/node_modules`:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0088.py [id ...]

`names` are parts of the test names the plan says must turn red; a mutation counts only when at least one
test matching each of them is red. Only the tests of spec 0011 in `fork-init.test.ts` run.
"""
import json
import os
import queue
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

JOBS = 4
ENGINE, GENERATOR = 'scripts/fork-init.ts', 'scripts/generate-redirects.ts'
TEST = 'tests/unit/scripts/fork-init.test.ts'
ONLY = r'F\d+: |L1\d: |H\d+: |order: |0004 T3|0011|rejects --rebrand with|T41 \(site|A7: '
LISTED = '  return (LOCALES as readonly unknown[]).includes(value)\n'
VALIDATE = "    if (primaryLocale !== undefined && !isListed(primaryLocale)) {\n"
SITE = "    const siteNameRaw = values['site-name']\n"
EDITED = 'rangeWrite = { next: editRangeJson(record, args.primaryLocale), raw: record.raw }'
NEXT = '    const next = withPrimaryLocale(raw, locale)\n'
FOUND = "    if (JSON.parse(raw.slice(found.start, found.end)) === locale) return raw\n"
OWN = "${ownLine === null ? ' ' : ownLine[0]}"
READ = '  const stat = lstatSync(path, { throwIfNoEntry: false })\n  if (stat === undefined) return null\n  if (!stat.isFile())'
PARSE = "    value = JSON.parse(bytes.toString('utf8'))\n"
NEWFILE = '        if (record === null) {\n'
WARN = '          warnings.push(\n            `${RANGE_JSON_REL} is new:'
TEXT = '          redirectsNext = utf8AsLatin1(redirectsFor!(root, args.primaryLocale))\n'
REFUSED = '          return treeError(`A11: ${REDIRECTS_REL}: ${(err as Error).message}`)\n'
CURRENT = "        if (existsSync(abs(REDIRECTS_REL))) redirectsRaw = readFileSync(abs(REDIRECTS_REL)).toString('latin1')\n"
W_RANGE = "        if (rangeWrite !== null) applyEdit(RANGE_JSON_REL, rangeWrite.next, rangeWrite.raw, 'latin1')\n"
W_REDIRECTS = "        if (redirectsNext !== null) applyEdit(REDIRECTS_REL, redirectsNext, redirectsRaw, 'latin1')\n"
LAST = '    writePrimaryLocale()\n\n'
GUARD = "  if (args.primaryLocale !== undefined && redirectsFor === undefined) {\n    throw new Error('runForkInit needs opts.redirectsFor when args.primaryLocale is given')\n  }\n"
LOAD = "      ;({ redirectsFor } = await import('./generate-redirects.ts'))\n"
SAME = '    if (next === prev) return\n'
DRY = '    if (args.dryRun) return\n    if (args.rebrand) {\n'
IMPORT = "import { parseArgs, isDeepStrictEqual } from 'node:util'\n"
LIST = "export const LOCALES = ['en', 'zh-TW'] as const\n"
A8 = '      // ── A8 (range address): --origin, or derived'
A9 = '    // ── A9 (base definition), both modes: read and validated here'
A1 = '  const pkgRaw = readIf(PKG_REL)\n'
TEMPLATE = '    let templateLf: string | null = null\n'
EARLY_A10 = '    if (args.primaryLocale !== undefined) readRangeJson(abs(RANGE_JSON_REL))\n'
LOCALE_NAMES = ['F2: not listed: EN', 'F2: not listed: zh-tw']


def block(text, start, end):
    i = text.index(start)
    return text[i:text.index(end, i)]


def moved(start, end, before):
    """Move the text from `start` up to `end` to just before `before`."""
    def change(text):
        part = block(text, start, end)
        rest = text.replace(part, '')
        assert rest.count(before) == 1, before
        return rest.replace(before, part + before)
    return change


ALWAYS_WRITTEN = [(SAME, '    if (next === prev && rel !== RANGE_JSON_REL && rel !== REDIRECTS_REL) return\n')]

# id -> (what, engine edits or a function, [names that must be red], options)
M = {
    'MA1': ("the default's copy is 'en'", [("DEFAULT_PRIMARY_LOCALE: Locale = 'zh-TW'", "DEFAULT_PRIMARY_LOCALE: Locale = 'en'")], ['F14: the engine\'s copy of the default']),
    'MA2': ('the list in another order', [(LIST, LIST.replace("'en', 'zh-TW'", "'zh-TW', 'en'"))], ["F14: the engine's copy of the locale list", 'F2: not listed: fr']),
    'MA2b': ('the list without zh-TW', [(LIST, LIST.replace("'en', 'zh-TW'", "'en'"))], ["F14: the engine's copy of the locale list", 'F1: --primary-locale zh-TW']),
    'MA3': ('letter case ignored', [(LISTED, LISTED.replace('(LOCALES as readonly unknown[]).includes(value)', 'LOCALES.some((l) => l.toLowerCase() === String(value).toLowerCase())'))], LOCALE_NAMES),
    'MA4': ('trimmed before it is compared', [(LISTED, LISTED.replace('.includes(value)', '.includes(String(value).trim())'))], ['F2: not listed: a space before', 'F2: not listed: a space after']),
    'MA5': ('the empty value taken as not given', [(VALIDATE, VALIDATE.replace('primaryLocale !== undefined', 'primaryLocale'))], ['F2: not listed: empty']),
    'MA6': ('first in the --rebrand list', lambda t: t.replace("        values['primary-locale'] !== undefined ? '--primary-locale' : null,\n", '').replace("        hostRaw !== undefined ? '--host' : null,\n", "        values['primary-locale'] !== undefined ? '--primary-locale' : null,\n        hostRaw !== undefined ? '--host' : null,\n"), ['rejects --rebrand with']),
    'MA7': ('validated before --site-name', moved('    // --primary-locale (spec 0011, D6): matched', '    return {\n      author: authorTrimmed', '    // --site-name (T40, then T41): validated after'), ['T41 (site-name']),
    'MA8': ('the whole file serialised again', [(NEXT, "    const next = utf8AsLatin1(JSON.stringify({ ...value, primaryLocale: locale }, null, 2) + '\\n')\n")], ['F7: tabs', 'F7: CRLF', 'F7: one line', 'F7: numbers keep', 'F7: four spaces, no final']),
    'MA9': ('the key added although it is there', [('  if (found !== null) {\n', '  if (found !== null && found.start < 0) {\n')], ['F7: decoy: repeated', 'F8: the value is null']),
    'MA10': ('the first of repeated keys edited', [('if (named) found = {', 'if (named && (found === null || found.start === valueStart)) found = {')], ['F7: decoy: repeated']),
    'MA11': ('a regular expression instead of the scan', [(NEXT, "    const next = /\"primaryLocale\"\\s*:/.test(raw) ? raw.replace(/(\"primaryLocale\"\\s*:\\s*)(\"[^\"]*\"|[^,}\\s]+)/, `$1\"${locale}\"`) : withPrimaryLocale(raw, locale)\n")], ['F7: decoy: nested', 'F7: decoy: repeated']),
    'MA11b': ('a regular expression that finds the look-alike and not the escaped key', [("named = JSON.parse(token) === 'primaryLocale'", "named = token === '\"primaryLocale\"'")], ['F7: the key written with an escape']),
    'MA12': ('the file decoded as UTF-8', [("return { raw: bytes.toString('latin1'),", "return { raw: utf8AsLatin1(bytes.toString('utf8')),")], ['F7: bytes that are not UTF-8']),
    'MA13': ('the line break always LF', [('    const eol = firstLineEnding(raw)\n', "    const eol = '\\n'\n"), (OWN, "${ownLine === null ? ' ' : ownLine[0].replace('\\r', '')}")], ['F7: CRLF', 'F7: no member, CRLF inside']),
    'MA14': ('the indentation always two spaces', [(OWN, "${ownLine === null ? ' ' : ownLine[0].replace(/[ \\t]*$/, '  ')}")], ['F7: tabs', 'F7: four spaces']),
    'MA15': ('an equal value rewritten', [(FOUND, '')], ['F9: already equal: the value written with an escape']),
    'MA16': ('absence decided by existsSync', [('  if (stat === undefined) return null\n', '  if (!existsSync(path)) return null\n')], ['F10: a dangling link']),
    'MA17': ('stat instead of lstat', [(READ, READ.replace('lstatSync', 'statSync'))], ['F10: a link to a valid file']),
    'MA18': ('a BOM stripped', [(PARSE, "    value = JSON.parse(bytes.toString('utf8').replace(/^\\uFEFF/, ''))\n")], ['F10: a BOM']),
    'MA19': ("the parser's message appended", [("  } catch {\n    throw new RangeJsonError('does not parse as JSON')", "  } catch (err) {\n    throw new RangeJsonError(`does not parse as JSON: ${(err as Error).message}`)")], ['F10: not JSON', 'F10: a comment']),
    'MA20': ('the default written without the flag', [(LAST, "    if (args.primaryLocale === undefined && !existsSync(abs(RANGE_JSON_REL))) applyEdit(RANGE_JSON_REL, '{}', null)\n" + LAST)], ['F11: without the flag, anchor mode', 'F11: without the flag, rebrand mode']),
    'MA21': ('range.json written before the generator is asked', [('        try {\n' + TEXT, '        applyEdit(RANGE_JSON_REL, rangeWrite!.next, rangeWrite!.raw, \'latin1\')\n        try {\n' + TEXT)], ['L11: a duplicate number', 'L11: no home page']),
    'MA22': ('the command line hands over generateRedirects', [(LOAD, "      const generator = await import('./generate-redirects.ts')\n      redirectsFor = (root) => generator.generateRedirects(root)\n")], ['L10: the command line, --exp', 'L10: the command line, tsx']),
    'MA23': ('a refusal swallowed', [(REFUSED, '          void err\n')], ['L11: a duplicate number', 'L13: _redirects is a link', 'L13: platform/public is a link']),
    'MA24': ('_redirects always written', [(CURRENT, '')], ['L10: already right', 'F13: the same command again']),
    'MA25': ('nothing done without platform/public', [(TEXT, TEXT + "          if (!existsSync(abs('platform/public'))) redirectsNext = null\n")], ['L10: no platform/public yet']),
    'MA26': ('A11 before A8', moved('      // ── A11 (`_redirects`', "      // The config's final content: read byte-preserving", A8), ['order: A8 before A11']),
    'MA27': ('the two files written in a dry run', [(LAST, "    if (args.dryRun && args.primaryLocale !== undefined) writeFileSync(abs(RANGE_JSON_REL), '{}')\n" + LAST)], ['F12: created', 'F12: edited']),
    'MA28': ('the two files before the workflow', [(LAST, ''), ('    // The tag-rule warning (traceability.md, "Tag-rule warning"): today', LAST + '    // The tag-rule warning (traceability.md, "Tag-rule warning"): today')], ['F15: writing range.json fails, no --host', 'F15: writing range.json fails, github-pages']),
    'MA29': ('_redirects before range.json', [(W_RANGE + W_REDIRECTS, W_REDIRECTS + W_RANGE)], ['F15: writing range.json fails', 'F15: writing platform/public/_redirects fails']),
    'MA30': ('a failing write not turned into the tree error', [('      throw new AnchorWriteError(rel, err as Error)\n', '      if (rel === RANGE_JSON_REL || rel === REDIRECTS_REL) throw err\n      throw new AnchorWriteError(rel, err as Error)\n')], ['F15: writing range.json fails', 'F15: writing platform/public/_redirects fails']),
    'MA31': ('a missing redirectsFor skipped', [(GUARD, ''), ('          redirectsNext = utf8AsLatin1(redirectsFor!(', '          if (redirectsFor !== undefined) redirectsNext = utf8AsLatin1(redirectsFor(')], ['L12: a primary locale without']),
    'MA32': ('redirectsFor called in every run', [('  const changedFiles: string[] = []\n  const warnings', "  redirectsFor?.(root, 'zh-TW')\n  const changedFiles: string[] = []\n  const warnings")], ['F11: without the flag, anchor mode', 'F11: without the flag, rebrand mode']),
    'MA33': ('the generator imported statically', [(IMPORT, IMPORT + "import { redirectsFor as generatedFor } from './generate-redirects.ts'\n"), (LOAD, '      redirectsFor = generatedFor\n')], ['F16: not loaded without the flag', 'writes source.json, an importable'], {'publish': True}),
    'MA34': ('the failing import not caught', [("      console.error(`✗ scripts/generate-redirects.ts could not be loaded: ${(err as Error).message}`)\n      process.exit(1)\n", '      throw err\n')], ['F16: the generator cannot be loaded']),
    'MA35': ('the locale list imported from the site', [(LIST, "import { LOCALES } from '../.vitepress/locales.ts'\nexport { LOCALES }\n")], ['writes source.json, an importable'], {'publish': True}),
    'MA36': ("D24's refusal removed from the generator", [('  checkSourceLayout(join(root, \'platform\'), primary)\n  refuseLinkedTarget(root)\n  return generateFor(', '  checkSourceLayout(join(root, \'platform\'), primary)\n  return generateFor(')], ['L13: _redirects is a link', 'L13: platform/public is a link'], {'file': GENERATOR}),
    'MA37': ('the warning whenever the flag is given', [(NEWFILE, "        warnings.push(`${RANGE_JSON_REL} is new`)\n" + NEWFILE)], ['F7: tabs', 'F8: the old value', 'F9: already equal: plain']),
    'MA37b': ('the warning whenever the file is edited', [(EDITED, EDITED + "\n          if (rangeWrite.next !== record.raw) warnings.push(`${RANGE_JSON_REL} changed`)")], ['F7: tabs', 'F8: the old value']),
    'MA38': ('the two files left out under cloudflare-pages', [(LAST, "    if (args.host !== 'cloudflare-pages') writePrimaryLocale()\n\n")], ['F15: writing range.json fails, cloudflare-pages']),
    'MA39': ('the home pages rewritten without --site-name', [(LAST, LAST + "    if (args.primaryLocale !== undefined) writeFileSync(abs('platform/en/index.md'), readFileSync(abs('platform/en/index.md'), 'utf8').replace('\"WXL\"', '\"me\"'))\n")], ['0004 T3']),
    'MA40': ('what git does not track left out', [(LOAD, "      const generator = await import('./generate-redirects.ts')\n      redirectsFor = (root, primary) => {\n        const tracked = generator.indexSlugs(root).get('declaration')!\n        const text = generator.redirectsFor(root, primary)\n        return text.split('\\n').filter((line) => tracked.has('draft') || !line.includes('/challenge/draft/')).join('\\n')\n      }\n")], ['L10: the command line, --exp', 'L10: the command line, tsx']),
    'MA41': ('a missing key taken as the default', [('          ' + EDITED, "          const recorded = Object.hasOwn(record.value, 'primaryLocale') ? record.value.primaryLocale : DEFAULT_PRIMARY_LOCALE\n          rangeWrite = { next: recorded === args.primaryLocale ? record.raw : editRangeJson(record, args.primaryLocale), raw: record.raw }")], ['F7: no such key and --primary-locale zh-TW', 'F7: no member, --primary-locale zh-TW']),
    'MA42': ('a warning that names the old value', [(EDITED, EDITED + "\n          if (Object.hasOwn(record.value, 'primaryLocale')) warnings.push(`A10: changes from ${JSON.stringify(record.value.primaryLocale)}`)")], ['F8: the old value is not printed']),
    'MA43': ('the refused value printed raw', [('got: ${JSON.stringify(primaryLocale)}`', 'got: "${primaryLocale}"`')], ['F2: not listed: a quote']),
    'MA44': ('the folder made in a dry run', [(DRY, DRY.replace('    if (args.dryRun) return\n', '    if (args.dryRun) {\n      mkdirSync(dirname(abs(rel)), { recursive: true })\n      return\n    }\n'))], ['F12: no platform/public yet']),
    'MA45': ('written although the bytes are equal', ALWAYS_WRITTEN, ['F9: already equal: plain', 'F13: the same command again']),
    'MA46': ('"not a regular file" tested as folder or link', [('  if (!stat.isFile())', '  if (stat.isDirectory() || stat.isSymbolicLink())')], ['F10: a FIFO']),
    'MA47': ('any primaryLocale … en taken as already equal', [('          ' + EDITED, '          rangeWrite = { next: /primaryLocale\\W+en\\b/.test(record.raw) ? record.raw : editRangeJson(record, args.primaryLocale), raw: record.raw }')], ['F7: decoy: nested', 'F7: decoy: inside __proto__', 'F7: decoy: repeated', 'F7: decoy: a string']),
    'MA48': ('A10 before the deploy template', [(TEMPLATE, EARLY_A10 + TEMPLATE)], ['order: the deploy template before A10']),
    'MA49': ('A10 before A1', [(A1, '  try {\n  ' + EARLY_A10 + '  } catch (err) {\n    return treeError((err as Error).message)\n  }\n' + A1)], ['order: A1 before A10']),
    'MA50': ('the stack running out not caught', [("  } catch {\n    // no JSON, or nested so deep", "  } catch (err) {\n    if (err instanceof RangeError) throw err\n    // no JSON, or nested so deep")], ['F10: nested too deep']),
}


def apply(change, text):
    if callable(change):
        return change(text)
    for old, new in change:
        assert text.count(old) == 1, (text.count(old), old)
        text = text.replace(old, new)
    return text


def run_tests(copy, publish):
    out = os.path.join(copy, 'report.json')
    if publish:
        where, command = os.path.join(copy, 'create-wxl'), ['publish', '-t', 'an importable fork-init']
    else:
        where, command = copy, [TEST, '-t', ONLY]
    if os.path.exists(out):
        os.remove(out)
    env = {k: v for k, v in os.environ.items() if k not in ('GITHUB_REPOSITORY', 'WXL_EXPECT_UPSTREAM')}
    done = subprocess.run(['node_modules/.bin/vitest', 'run', *command, '--reporter=json', f'--outputFile={out}'],
                          cwd=where, env=env, capture_output=True, text=True)
    if not os.path.exists(out):
        return None, done.stderr[-400:]
    report = json.load(open(out))
    cases = [case for file in report['testResults'] for case in file['assertionResults']]
    if not any(case['status'] in ('passed', 'failed') for case in cases):
        return None, 'no test ran: ' + str(report['testResults'][0].get('message'))[:300]
    return [case['fullName'] for case in cases if case['status'] == 'failed'], len([c for c in cases if c['status'] == 'passed'])


def make_copy(root):
    copy = tempfile.mkdtemp(prefix='mutations-T-0088-')
    subprocess.run(['git', 'checkout-index', '-a', f'--prefix={copy}/'], cwd=root, check=True)
    os.symlink(os.path.join(root, 'node_modules'), os.path.join(copy, 'node_modules'))
    deps = os.path.join(root, 'create-wxl', 'node_modules')
    if os.path.isdir(deps):
        os.symlink(deps, os.path.join(copy, 'create-wxl', 'node_modules'))
    return copy


def main():
    root = os.getcwd()
    wanted = sys.argv[1:] or list(M)
    copies = queue.Queue()
    made = [make_copy(root) for _ in range(min(JOBS, len(wanted)))]
    for copy in made:
        copies.put(copy)

    def one(name):
        what, change, names, *rest = M[name]
        options = rest[0] if rest else {}
        copy = copies.get()
        try:
            path = os.path.join(copy, options.get('file', ENGINE))
            before = open(path, encoding='utf8').read()
            after = apply(change, before)
            assert after != before, name
            open(path, 'w', encoding='utf8').write(after)
            red, passed = run_tests(copy, False)
            if options.get('publish') and red is not None:
                more, _ = run_tests(copy, True)
                red += more if more is not None else []
            open(path, 'w', encoding='utf8').write(before)
        finally:
            copies.put(copy)
        if red is None:
            return False, f'{name}: BROKEN RUN ({what}): {passed}'
        missing = [part for part in names if not any(part in test for test in red)]
        verdict = 'red' if red and not missing else 'SURVIVED' if not red else 'NOT AS PLANNED'
        return verdict == 'red', f'{name}: {verdict}: {len(red)} red, {passed} green ({what})' + (f'; missing {missing}' if missing else '')

    try:
        copy = copies.get()
        red, passed = run_tests(copy, False)
        copies.put(copy)
        print(f'unchanged: {red if red is None else len(red)} red, {passed} green', flush=True)
        if red is None or red:
            return 1
        with ThreadPoolExecutor(JOBS) as pool:
            results = []
            for ok, line in pool.map(one, wanted):
                print(line, flush=True)
                results.append(ok)
        print(f'{sum(results)} of {len(results)} as planned')
        return 0 if all(results) else 1
    finally:
        for copy in made:
            shutil.rmtree(copy, ignore_errors=True)


raise SystemExit(main())
