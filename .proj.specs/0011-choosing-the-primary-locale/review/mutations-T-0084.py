"""T-0084's mutation checks (test plan, column "Red"). Run it in a throwaway copy of the repository that has
`node_modules` in the root and in create-wxl:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0084.py [PART/PARTS]

For each mutation: replace the text, confirm the file changed, run the tests, expect them to fail, restore the
file and confirm it is the same as before. Exits 1 when a mutation survives. `1/4` runs every fourth one.
"""
import re
import subprocess
import sys

GEN = 'scripts/generate-redirects.ts'
PUB = 'create-wxl/src/publish.mjs'
RUN = 'create-wxl/src/run.mjs'
BIN = 'create-wxl/bin/create-wxl.mjs'
SITE = ['tests/unit/site/redirects-generated.test.ts', 'tests/unit/scripts/create-challenge-run.test.ts']


def site(pattern=None):
    return ('.', SITE, pattern)


def pub(pattern):
    return ('create-wxl', ['test/publish.test.mjs'], pattern)


STEP2 = ('create-wxl', ['test/run-preflight.test.mjs', 'test/bin.test.mjs'], "generator's cop|control \\(d\\)")
FOR = '  checkSourceLayout(join(root, \'platform\'), primary)\n  refuseLinkedTarget(root)\n  return generateFor(root, primary, {})\n'
WRITE = '  checkSourceLayout(join(root, \'platform\'), primary)\n  refuseLinkedTarget(root)\n  const content'
TARGET = "lstatSync(join(root, 'platform', 'public', '_redirects'), { throwIfNoEntry: false })"
PUBLIC = "lstatSync(join(root, 'platform', 'public'), { throwIfNoEntry: false })\n  if (publicDir"
COMPARE = "  if (!committed.equals(Buffer.from(redirectsFor(releaseDir, DEFAULT_PRIMARY_LOCALE), 'utf8'))) {"
FNAME = "process.getBuiltinModule('node:fs')"

# (test plan row, what the mutation does, file, old text, new text, tests)
MUTATIONS = [
    ('1', 'reads range.json instead of using P', GEN, FOR, FOR.replace('(root, primary, {})', "(root, readPrimaryLocale(join(root, 'range.json')), {})"), site('L1')),
    ('2', 'writes the file', GEN, FOR, FOR.replace('  return generateFor(root, primary, {})', "  const text = generateFor(root, primary, {})\n  if (existsSync(join(root, 'platform', 'public'))) writeFileSync(join(root, 'platform', 'public', '_redirects'), text)\n  return text"), site('L1')),
    ('2', 'makes platform/public', GEN, FOR, f"  {FNAME}.mkdirSync(join(root, 'platform', 'public'), {{ recursive: true }})\n" + FOR, site('L1')),
    ('3', 'checks the recorded locale', GEN, FOR, FOR.replace("'platform'), primary)", "'platform'), readPrimaryLocale(join(root, 'range.json')))"), site('D11')),
    ('3', 'no layout check', GEN, FOR, FOR.split('\n', 1)[1], site('D11')),
    ('4, 5', 'stat for _redirects', GEN, TARGET, TARGET.replace('lstatSync', 'statSync'), site('link|regular file')),
    ('4', 'existsSync first for _redirects', GEN, f'  const target = {TARGET}', f"  if (!existsSync(join(root, 'platform', 'public', '_redirects'))) return\n  const target = {TARGET}", site('link')),
    ('6', 'swallows the write error', GEN, "  writeFileSync(target, content, 'utf-8')", "  try { writeFileSync(target, content, 'utf-8') } catch {}", site('cannot be written')),
    ('7, 8, 9', 'checks only _redirects', GEN, "  if (!publicDir.isDirectory()) throw new Error('redirects: platform/public is not a directory')\n", '', site('link')),
    ('7', "D24 before the layout check, writeRedirects", GEN, WRITE, '  refuseLinkedTarget(root)\n' + WRITE, site('link')),
    ('7', "D24 before the layout check, redirectsFor", GEN, FOR, '  refuseLinkedTarget(root)\n' + FOR, site('link')),
    ('8', 'the command asks existsSync', GEN, "if (lstatSync(join(root, 'platform', 'public'), { throwIfNoEntry: false }) === undefined) {", "if (!existsSync(join(root, 'platform', 'public'))) {", site('command')),
    ('4, 5, 8', 'no _redirects check', GEN, '  if (target !== undefined && !target.isFile()) {', '  if (false) {', site('link|regular file')),
    ('10', 'the check sits in generateFor', GEN, '  const numeric = numericRules(root, primary, options)\n', '  refuseLinkedTarget(root)\n  const numeric = numericRules(root, primary, options)\n', site('writes nothing')),
    ('11', "every .ts' is renamed", PUB, "Buffer.from(text, 'utf8')]))", "Buffer.from(text.replaceAll(\".ts'\", \".mjs'\"), 'utf8')]))", pub('L6')),
    ('11', 'dist/ is not removed first', PUB, "  await rm(join(root, 'dist'), { recursive: true, force: true })\n  await rm(join(root, 'LICENSE')", "  await rm(join(root, 'LICENSE')", pub('L6')),
    ('12', 'one specifier keeps .ts, the parser check gone too', PUB, "        text = text.replace(quoted, (_, head, quote) =>", "        if (!specifier.includes('locales')) text = text.replace(quoted, (_, head, quote) =>", pub('L6')),
    ('13', 'stat for platform/public', GEN, PUBLIC, PUBLIC.replace('lstatSync', 'statSync'), pub('refuses a linked')),
    ('14', 'reads the unstripped source', PUB, "    for (const [i, specifiers] of staticImports(texts).entries()) {", "    for (const [i, specifiers] of staticImports(texts).entries()) {\n      for (const m of (await readFile(join(repoRoot, pending[i]), 'utf8')).matchAll(/^import type .* from '(.*)'/gm)) specifiers.add(m[1])", pub('L6, L7')),
    ('14', 're-exports are not renamed', PUB, '(\\b(?:from|import)\\b${GAP})', '(^import [^\'"]*from ${GAP})', pub('L6, L7')),
    ('15', 'the manifest packs dist/*.mjs only', 'create-wxl/package.json', '"dist", "LICENSE"', '"dist/*.mjs", "LICENSE"', pub('npm pack')),
    ('16', 'dist/ is made before the walk', PUB, '  const redirectsCopies = await buildRedirectsCopies(repoRoot, module) // before anything is written\n', "  await mkdir(join(root, 'dist'), { recursive: true })\n  const redirectsCopies = await buildRedirectsCopies(repoRoot, module)\n", pub('X10')),
    ('16', 'any package is allowed', PUB, "  if (specifier === 'yaml' ||", "  if (!specifier.startsWith('.') ||", pub('X10')),
    ('16', 'subpaths of yaml are allowed', PUB, "  if (specifier === 'yaml' ||", "  if (specifier.startsWith('yaml') ||", pub('X10')),
    ('25', 'existence is not checked', PUB, '    throw refusal // it does not exist\n', "    return `scripts/${specifier.slice(2)}`\n", pub('X10')),
    ('25', 'the repository boundary is not checked', PUB, " || target.startsWith('..') || isAbsolute(target)", '', pub('X10')),
    ('25', 'a link is followed', PUB, 'target !== real || ', '', pub('X10')),
    ('stage 7', "X7's message is not escaped", PUB, 'X7 (${CHECK_EXPLANATIONS.X7}): ${jsonValue(err.message)}', 'X7 (${CHECK_EXPLANATIONS.X7}): ${err.message}', pub('escapes')),
    ('25', 'dynamic imports are allowed', PUB, "      if (DYNAMIC_IMPORT.test(text)) throw unpackableImport(path, 'a dynamic import()')\n", '', pub('X10')),
    ('17', 'only the generator is checked', RUN, 'of Object.entries(files)) {', 'of [[REDIRECTS_COPY, files[REDIRECTS_COPY]]]) {', STEP2),
    ('17', 'the generator need not be recorded', RUN, ' || !Object.hasOwn(files, REDIRECTS_COPY)', '', STEP2),
    ('18', 'upgrade does not check', RUN, '  if (!(await validateSourceRecord(deps))) {', "  if (parsed.mode !== 'upgrade' && !(await validateSourceRecord(deps))) {", STEP2),
    ('18', '--no-setup does not check', RUN, '  if (!(await validateSourceRecord(deps))) {', '  if (!parsed.noSetup && !(await validateSourceRecord(deps))) {', STEP2),
    ('19', 'the bin loads the copy beside the engine', BIN, "'dist', 'fork-init.mjs')).href)\n", "'dist', 'fork-init.mjs')).href)\n    await import(pathToFileURL(join(packageRoot, 'dist', 'redirects', 'scripts', 'generate-redirects.mjs')).href)\n", STEP2),
    ('19', 'the bin gives no packageDir', BIN, '    packageDir: packageRoot,\n', '', STEP2),
    ('20, 24', 'the record is compared with the files only', PUB, '  const expected = await buildRedirectsCopies(repoRoot, module)\n', "  const recorded = JSON.parse(await readFile(join(root, 'dist', 'source.json'), 'utf8')).redirectsFiles\n  const expected = new Map(await Promise.all(Object.keys(recorded).map(async (path) => [path, await readFile(join(root, 'dist', 'redirects', path))])))\n", pub('X8:')),
    ('20', 'extra files are not noticed', PUB, "  if (files.length !== expected.size) throw new Error('dist/redirects/ holds other files')\n", '', pub('X8:')),
    ('20', 'the files are not read', PUB, '    if (!bytes.equals(await readFile(join(dir, path)))) throw new Error(`${path} mismatch`)\n', '', pub('X8:')),
    ('20', "X8's part does not run before X7", PUB, '    await assertRedirectsCopies({ root, repoRoot, module })\n', '', pub('X8:')),
    ('21', "the default locale's error skips the check", PUB, COMPARE, "  let text\n  try {\n    text = redirectsFor(releaseDir, DEFAULT_PRIMARY_LOCALE)\n  } catch {\n    return\n  }\n  if (!committed.equals(Buffer.from(text, 'utf8'))) {", pub('X7:')),
    ('22', 'only the default locale is checked', PUB, '  for (const locale of LOCALES) redirectsFor(releaseDir, locale)\n', '', pub('X7:')),
    ('23', 'compared with the text for en', PUB, "redirectsFor(releaseDir, DEFAULT_PRIMARY_LOCALE), 'utf8'", "redirectsFor(releaseDir, 'en'), 'utf8'", pub('all hold|K12')),
]


def main():
    part, parts = (int(n) for n in (sys.argv[1] if len(sys.argv) > 1 else '1/1').split('/'))
    survived = 0
    for row, label, path, old, new, (cwd, files, pattern) in MUTATIONS[part - 1 :: parts]:
        with open(path, 'rb') as handle:
            before = handle.read()
        text = before.decode('utf8')
        assert text.count(old) == 1, (label, text.count(old))
        command = ['node', 'node_modules/vitest/vitest.mjs', 'run', *files] + (['-t', pattern] if pattern else [])
        try:
            with open(path, 'w', encoding='utf8', newline='') as handle:
                handle.write(text.replace(old, new))
            with open(path, 'rb') as handle:
                changed = handle.read() != before
            run = subprocess.run(command, cwd=cwd, capture_output=True, text=True)
        finally:
            with open(path, 'wb') as handle:
                handle.write(before)
        out = re.sub(r'\x1b\[[0-9;]*m', '', run.stdout + run.stderr)
        tests = ' '.join(re.findall(r'^ +Tests +(.*)$', out, re.M))
        red = changed and run.returncode != 0 and 'failed' in tests
        survived += not red
        first = next(iter(re.findall(r'^((?:\w*Error): .*)$', out, re.M)), '')[:140]
        print(f"{'red' if red else 'SURVIVED'} | row {row} | {label} | {path} | {tests} | {first}", flush=True)
    sys.exit(1 if survived else 0)


main()
