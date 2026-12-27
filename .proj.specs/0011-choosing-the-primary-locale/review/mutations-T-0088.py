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
ONLY = r'F\d+: |L1\d: |H\d+: |order: |0004 T3|0011|D6, D9|H2, H4|0010 U1|rejects --rebrand with|T41 \(site|A7: '
LISTED = '  return (LOCALES as readonly unknown[]).includes(value)\n'
VALIDATE = "    if (primaryLocale !== undefined && !isListed(primaryLocale)) {\n"
SITE = "    const siteNameRaw = values['site-name']\n"
EDITED = 'rangeWrite = { next: editRangeJson(record, args.primaryLocale), raw: record.raw }'
NEXT = '    const next = withPrimaryLocale(raw, locale)\n'
FOUND = "    if (JSON.parse(raw.slice(found.start, found.end)) === locale) return raw\n"
OWN = "${ownLine === null ? ' ' : ownLine[0]}"
READ = '  const stat = lstatSync(path, { throwIfNoEntry: false })\n  if (stat === undefined) return null\n  if (!stat.isFile())'
PARSE = "    value = JSON.parse(bytes.toString('utf8'))\n"
NEWFILE = '        const record = readRangeJson(abs(RANGE_JSON_REL))\n'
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


SKIP = '          if (raw === null) {\n'
CONTINUE = "            if (locale !== primary) continue // a translation's: there is nothing to rename\n"
NEEDED = CONTINUE + '            return treeError(`A7: ${file} is missing`)\n'
PRIMARY = '      let primary = args.primaryLocale ?? DEFAULT_PRIMARY_LOCALE\n'
BEATS = """      if (args.primaryLocale !== undefined && args.siteName !== undefined) {
        const old = readRangeJson(abs(RANGE_JSON_REL))
        if (old !== null && isListed(old.value.primaryLocale)) primary = old.value.primaryLocale
      }
"""
ONLY_READ = """      if (args.primaryLocale !== undefined || args.siteName !== undefined) {
        const record = readRangeJson(abs(RANGE_JSON_REL))
"""
OLD = '        if (lstatSync(abs(LEGACY_HOME_REL), { throwIfNoEntry: false }) !== undefined) {\n'
# Tests of create-wxl's own suite, which runs this engine.
PUBLISH = ['publish', '-t', 'an importable fork-init']
CREATE = ['engine-apply', '-t', 'W17']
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
    'MA33': ('the generator imported statically', [(IMPORT, IMPORT + "import { redirectsFor as generatedFor } from './generate-redirects.ts'\n"), (LOAD, '      redirectsFor = generatedFor\n')], ['F16: not loaded without the flag', 'writes source.json, an importable'], {'create': PUBLISH}),
    'MA34': ('the failing import not caught', [("      console.error(`✗ scripts/generate-redirects.ts could not be loaded: ${(err as Error).message}`)\n      process.exit(1)\n", '      throw err\n')], ['F16: the generator cannot be loaded']),
    'MA35': ('the locale list imported from the site', [(LIST, "import { LOCALES } from '../.vitepress/locales.ts'\nexport { LOCALES }\n")], ['writes source.json, an importable'], {'create': PUBLISH}),
    'MA36': ("D24's refusal removed from the generator", [('  checkSourceLayout(join(root, \'platform\'), primary)\n  refuseLinkedTarget(root)\n  return generateFor(', '  checkSourceLayout(join(root, \'platform\'), primary)\n  return generateFor(')], ['L13: _redirects is a link', 'L13: platform/public is a link'], {'file': GENERATOR}),
    'MA37': ('the warning whenever the flag is given', [(NEWFILE, "        if (args.primaryLocale !== undefined) warnings.push(`${RANGE_JSON_REL} is new`)\n" + NEWFILE)], ['F7: tabs', 'F8: the old value', 'F9: already equal: plain']),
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
    # ── block B
    'MB1': ('only the primary page renamed', [(SKIP, SKIP.replace('raw === null', 'raw === null || locale !== primary')), (NEEDED, "            if (raw === null && locale === primary) return treeError(`A7: ${file} is missing`)\n            continue\n")], ['H1: both home pages, no range.json']),
    'MB1b': ("only the English page renamed (T-0087's MW32 on today's engine)", [('        for (const locale of LOCALES) {\n          const file = homeRel(locale)\n', "        for (const locale of ['en'] as const) {\n          const file = homeRel(locale)\n")], ['H1: both home pages, no range.json', 'W17: --primary-locale en with a site name'], {'create': CREATE}),
    'MB2': ('the record beats the flag', [(PRIMARY, PRIMARY + BEATS)], ['H4: en by flag against the record', "H4: by flag against the record, the old primary's page", 'D6, D9: both flags: the record says zh-TW, whose page is gone']),
    'MB3': ('the record not read for the primary locale', [('        if (record !== null) primary = recordedPrimaryLocale(record)\n', '')], ['H2 (0010 U145)', 'H2: by record', 'H4: en by record']),
    'MB4': ('a skipped page named in a warning', [(CONTINUE, CONTINUE.replace('continue //', '{ warnings.push(`${file} is missing`); continue } //'))], ['H2: by record', 'H3: by record']),
    'MB5': ("a missing translation's page created", [(CONTINUE, CONTINUE.replace('continue //', '{ homeWrites.push({ file, next: "---\\n---\\n", raw: "" }); continue } //'))], ['H2: by record', 'H3: by record']),
    'MB6': ("an unusable translation's page skipped", [("          if (candidates.length !== 1) {\n            return treeError(`A7:", "          if (candidates.length !== 1 && locale !== primary) continue\n          if (candidates.length !== 1) {\n            return treeError(`A7:")], ["H5: a translation's page is broken"]),
    'MB7': ("the old layout only when the primary page is missing", [(OLD, OLD.replace('!== undefined) {', "!== undefined && !existsSync(abs(`platform/${primary}/index.md`))) {"))], ['H6: with both locale pages']),
    'MB8': ('the old layout refused in every run', [("      // ── A7 (home-page hero name), whenever", "      if (existsSync(abs('platform/index.md'))) return treeError('A7: platform/index.md is outside')\n      // ── A7 (home-page hero name), whenever")], ['H8: neither flag: the old layout']),
    'MB9': ('an unusable record taken as the default', [(ONLY_READ, ONLY_READ.replace('readRangeJson(abs(RANGE_JSON_REL))', "(() => { try { return readRangeJson(abs(RANGE_JSON_REL)) } catch { return null } })()"))], ['H7: not JSON', 'H7: a folder']),
    'MB10': ('an unlisted recorded value taken as the default', [("  if (!isListed(value.primaryLocale)) throw new RangeJsonError(", "  if (!isListed(value.primaryLocale)) return DEFAULT_PRIMARY_LOCALE\n  if (value === null) throw new RangeJsonError(")], ['H7: a recorded number', 'H7: recorded: fr']),
    'MB11': ('range.json read in every run', [(ONLY_READ, ONLY_READ.replace('if (args.primaryLocale !== undefined || args.siteName !== undefined) {', '{'))], ['H8: neither flag: range.json']),
    'MB12': ('A11 before A7', moved('      // ── A11 (`_redirects`', "      // The config's final content: read byte-preserving", '      // ── A7 (home-page hero name), whenever'), ['H4: en by flag, not A11', 'order: the old layout before A11']),
    'MB13': ('existsSync for the home pages', [('if (statSync(abs(file), { throwIfNoEntry: false }) !== undefined)', 'if (existsSync(abs(file)))')], ["H5: a home page's folder may not be searched: zh-TW", "H5: a home page's folder may not be searched: en"]),
    'MB14': ('existsSync for platform/index.md', [('if (lstatSync(abs(LEGACY_HOME_REL), { throwIfNoEntry: false }) !== undefined)', 'if (existsSync(abs(LEGACY_HOME_REL)))')], ['H6: a dangling link']),
    'MB15': ("A10's fourth case whenever --site-name is given", [('          ' + EDITED, '          if (args.siteName !== undefined) recordedPrimaryLocale(record)\n          ' + EDITED)], ['D6, D9: both flags: an unlisted record is repaired']),
    'MB16': ('A10 before A6', moved('      // ── A10 (`range.json`, spec 0011 D6-D7, D9)', '      // ── A7 (home-page hero name), whenever', '      // ── A6 (site title), whenever'), ['order: A6 before A10']),
    'MB17': ('the old layout after "is missing"', lambda t: (lambda part: t.replace(part, '').replace("      // ── A8 (range address): --origin, or derived", '      if (args.siteName !== undefined) {\n' + part + "      }\n      // ── A8 (range address): --origin, or derived"))(block(t, '        // D25: said by name', '        const newNameLiteral')), ['order: the old layout before a missing home page', 'H6: alone']),
    'MB18': ('the old layout after A8', lambda t: (lambda part: t.replace(part, '').replace("      // ── A11 (`_redirects`", '      if (args.siteName !== undefined) {\n' + part + "      }\n      // ── A11 (`_redirects`"))(block(t, '        // D25: said by name', '        const newNameLiteral')), ['order: the old layout before A8']),
    'MB19': ('with the flag, A7 before A10', [("      let rangeWrite: { next", "      if (args.primaryLocale !== undefined && args.siteName !== undefined && !existsSync(abs(`platform/${args.primaryLocale}/index.md`))) {\n        return treeError(`A7: platform/${args.primaryLocale}/index.md is missing`)\n      }\n      let rangeWrite: { next")], ['order: A10 before a missing home page, with the flag']),
    'MB20': ('no D25 in a dry run', [(OLD, OLD.replace('if (lstat', 'if (!args.dryRun && lstat'))], ['H6: alone']),
    'MB20b': ('no A10 in a dry run', [(ONLY_READ, ONLY_READ.replace('args.siteName !== undefined', '(args.siteName !== undefined && !args.dryRun)'))], ['H7: not JSON', 'H2: by record']),
    'MB20c': ('both home pages required in a dry run', [(CONTINUE, CONTINUE.replace(') continue', ' && !args.dryRun) continue'))], ['H2: by record', 'H3: by record']),
    'MB21': ('lstat for the home pages', [('if (statSync(abs(file), { throwIfNoEntry: false }) !== undefined)', 'if (lstatSync(abs(file), { throwIfNoEntry: false }) !== undefined)')], ['H2, H4: a dangling link']),
    'MB22': ('the record read with a regular expression', [("  if (!Object.hasOwn(value, 'primaryLocale')) return DEFAULT_PRIMARY_LOCALE\n", "  const first = /\"primaryLocale\"\\s*:\\s*(\"[^\"]*\")/.exec(raw)\n  if (first !== null) value = { primaryLocale: JSON.parse(first[1]) }\n  if (!Object.hasOwn(value, 'primaryLocale')) return DEFAULT_PRIMARY_LOCALE\n"), ('function recordedPrimaryLocale({ value }: RangeJson)', 'function recordedPrimaryLocale({ raw, value }: RangeJson)')], ['H3: a nested primaryLocale', 'H3: of a repeated key']),
}


def apply(change, text):
    if callable(change):
        return change(text)
    for old, new in change:
        assert text.count(old) == 1, (text.count(old), old)
        text = text.replace(old, new)
    return text


def run_tests(copy, create=None):
    out = os.path.join(copy, 'report.json')
    if create:
        where, command = os.path.join(copy, 'create-wxl'), create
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
            red, passed = run_tests(copy)
            if options.get('create') and red is not None:
                more, _ = run_tests(copy, options['create'])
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
        red, passed = run_tests(copy)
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
