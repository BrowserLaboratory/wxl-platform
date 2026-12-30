// 0005-S1 (the `bin`), C67/AC-23: a broken package (`dist/` missing or inconsistent) makes the
// real `bin` print CW-E13 in the environment's language and exit 1, writing nothing -- but an
// argument error still comes first (AC-2), and the hash check itself happens inside `run`'s own
// step 2 (ticket Comments, "increment plan confirmed"). Deviation from the approved test plan
// table (recorded in that same comment): this file is `.mjs`, not `.ts` -- vitest's `include`
// (`vitest.config.mjs:6`) only collects `test/**/*.test.mjs`.

import { describe, it, expect, afterEach, onTestFinished } from 'vitest'
import { spawn } from 'node:child_process'
import { readdir, rm, writeFile, appendFile, readFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { en, zhTW } from '../src/messages.mjs'
import { makeBinPackage } from './helpers/bin-package.mjs'
import { makeTmpRoot } from './helpers/tmp.mjs'
import { buildArchive } from './helpers/archive.mjs'
import { makeQuietGitHome } from './helpers/git-home.mjs'
import { REDIRECTS_FIXTURE } from './helpers/fixtures.mjs'
import { realRedirects, recordText, REQUIRED, tmpFor } from './helpers/create-run.mjs'

/** P-05/S-13: the package's OWN `dist/` must be untouched by a broken run, not only the cwd --
 * `null` means `dist/` itself does not exist (the (a) scenario breaks it that way on purpose). */
async function distSnapshot(distPath) {
  let found
  try {
    found = await readdir(distPath, { recursive: true, withFileTypes: true })
  } catch {
    return null
  }
  const entries = []
  for (const entry of found) {
    if (entry.isDirectory()) continue
    const path = join(entry.parentPath, entry.name)
    entries.push({ path, sha256: createHash('sha256').update(await readFile(path)).digest('hex') })
  }
  return entries.sort((a, b) => (a.path < b.path ? -1 : 1))
}

const BIN_SOURCE_PATH = fileURLToPath(new URL('../bin/create-wxl.mjs', import.meta.url))

const GENERATOR_COPY = 'redirects/scripts/generate-redirects.mjs'
const MESSAGES_BY_LANG = { en, 'zh-TW': zhTW }

function envFor(langValue) {
  const env = { PATH: process.env.PATH, HOME: process.env.HOME ?? '' }
  if (process.platform === 'win32' && process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot
  if (langValue !== undefined) env.LANG = langValue
  return env
}

function spawnBin(binPath, argv, { cwd, env, nodeArgs = [] }) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [...nodeArgs, binPath, ...argv], { cwd, env })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => {
      stdout += chunk
    })
    child.stderr.on('data', (chunk) => {
      stderr += chunk
    })
    child.on('error', reject)
    child.on('close', (code) => resolvePromise({ code, stdout, stderr }))
  })
}

const packages = []
async function getPackage(prefix) {
  const pkg = await makeBinPackage(prefix)
  packages.push(pkg)
  return pkg
}

afterEach(async () => {
  while (packages.length > 0) {
    await packages.pop().cleanup()
  }
})

describe('bin', () => {
  // S-28: the three ways dist/ can be broken, each × both languages, as one table instead of
  // three near-identical `it.each` blocks.
  it.each([
    ['dist/ removed entirely', 'LANG=zh_TW.UTF-8', 'zh_TW.UTF-8', 'zh-TW', (pkg) => rm(pkg.distPath, { recursive: true, force: true })],
    ['dist/ removed entirely', 'LANG=en_US', 'en_US', 'en', (pkg) => rm(pkg.distPath, { recursive: true, force: true })],
    [
      'dist/fork-init.mjs altered (hash mismatch, via run step 2)',
      'LANG=zh_TW.UTF-8',
      'zh_TW.UTF-8',
      'zh-TW',
      (pkg) => appendFile(join(pkg.distPath, 'fork-init.mjs'), '\n// a legal, but hash-breaking, comment\n'),
    ],
    [
      'dist/fork-init.mjs altered (hash mismatch, via run step 2)',
      'LANG=en_US',
      'en_US',
      'en',
      (pkg) => appendFile(join(pkg.distPath, 'fork-init.mjs'), '\n// a legal, but hash-breaking, comment\n'),
    ],
    [
      "dist/fork-init.mjs has a syntax error (import fails, bin's own catch)",
      'LANG=zh_TW.UTF-8',
      'zh_TW.UTF-8',
      'zh-TW',
      (pkg) => writeFile(join(pkg.distPath, 'fork-init.mjs'), 'export const BROKEN = (\n'),
    ],
    [
      "dist/fork-init.mjs has a syntax error (import fails, bin's own catch)",
      'LANG=en_US',
      'en_US',
      'en',
      (pkg) => writeFile(join(pkg.distPath, 'fork-init.mjs'), 'export const BROKEN = (\n'),
    ],
  ])('%s (%s) -> CW-E13', async (_label, _langLabel, langValue, expectedLang, breakDist) => {
    const pkg = await getPackage()
    await breakDist(pkg)
    const distBefore = await distSnapshot(pkg.distPath)

    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      const before = await readdir(cwd)
      const result = await spawnBin(pkg.binPath, ['s8', '--no-setup'], { cwd, env: envFor(langValue) })

      expect(result.code).toBe(1)
      expect(result.stdout).toBe('')
      const expectedText = MESSAGES_BY_LANG[expectedLang]['CW-E13']() + '\n'
      expect(result.stderr).toBe(expectedText)
      expect(result.stderr.startsWith('CW-E13')).toBe(true)
      expect(result.stderr).toContain('npm create wxl@latest')

      const after = await readdir(cwd)
      expect(after).toEqual(before)
      expect(after).not.toContain('s8')
      expect(after.some((name) => name.startsWith('.create-wxl-'))).toBe(false)

      // P-05/S-13: the package's own dist/ is untouched too -- "nothing written" covers both
      // sides, not only the cwd.
      const distAfter = await distSnapshot(pkg.distPath)
      expect(distAfter).toEqual(distBefore)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  // The folder's name is in Node's message for the module that is not there.
  it.skipIf(process.platform === 'win32')('0012 X19: the fallback of CW-E14, where even the messages cannot be loaded, is escaped too', async () => {
    const pkg = await getPackage('create-wxl\u202e\u2028\u009b-')
    await rm(join(pkg.packageDir, 'src/messages.mjs'))
    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      const result = await spawnBin(pkg.binPath, ['s8', '--no-setup'], { cwd, env: envFor('en_US') })
      expect([result.code, result.stdout]).toEqual([1, ''])
      expect(result.stderr).toMatch(/^CW-E14: an unexpected error happened: "Cannot find module .*\\u202e\\u2028\\u009b-.*"\.\n$/)
      expect(result.stderr).not.toMatch(/[\u202e\u2028\u009b]/)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('0012 E14: the packed engine and generator carry this commit’s forms and say which messages are their own', async () => {
    const pkg = await getPackage()
    const engine = await import(pathToFileURL(join(pkg.distPath, 'fork-init.mjs')).href)
    const listed = ['\u0000', '\n', '\u001b', '\u007f', '\u009b', '\u2028', '\u2029', '\u00ad', '\u061c', '\u200b', '\u200e', '\u202e', '\u2066', '\ufeff', '\ud800', '\u{e0001}']
    for (const ch of listed) expect(engine.plainForm(ch)).toMatch(/^(\\n|\\u[0-9a-f]{4}(\\u[0-9a-f]{4})?)$/)
    expect(engine.plainForm('\u200c\u200d👨‍👩‍👧‍👦')).toBe('\u200c\u200d👨‍👩‍👧‍👦')
    const { redirectsFor } = await import(pathToFileURL(join(pkg.distPath, GENERATOR_COPY)).href)
    const thrown = (root) => { try { redirectsFor(root, 'en') } catch (err) { return err } }
    const root = await makeTmpRoot('create-wxl-own-text-')
    try {
      // Nothing there: the system's error, as it was thrown.
      const foreign = thrown(join(root, 'a\u202eb'))
      expect([foreign.isOwnText, foreign.code, foreign.message.includes('a\u202eb')]).toEqual([undefined, 'ENOENT', true])
      await mkdir(join(root, 'platform'))
      const own = thrown(root)
      expect([own.isOwnText, own.message.startsWith('PL-E10')]).toEqual([true, true])
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('0012 E14: the packed engine refuses an author with a direction mark, whose message holds no raw one', async () => {
    const pkg = await getPackage()
    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      const result = await spawnBin(pkg.binPath, ['s8', '--author', 'a\u202eb', '--repo', 'o/r', '--host', 'github-pages'], { cwd, env: envFor('en_US') })
      expect([result.code, result.stdout]).toEqual([1, ''])
      // The engine's message is quoted once more by CW-E06, as every message it gives.
      expect(result.stderr).toBe('CW-E06: the engine rejected the answers: "--author rejected (disallowed character U+202E), got: \\"a\\\\u202eb\\"".\n')
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  // Spec 0011 L8. The argv is control (d)'s: were the check missing, the run would stop at CW-E04
  // instead of going on to the download.
  it.each([
    ['altered, saying so when it is loaded', 'zh_TW.UTF-8', 'zh-TW', (path) => appendFile(path, "\nprocess.stderr.write('LOADED')\n")],
    ['altered, saying so when it is loaded', 'en_US', 'en', (path) => appendFile(path, "\nprocess.stderr.write('LOADED')\n")],
    ['missing', 'zh_TW.UTF-8', 'zh-TW', (path) => rm(path)],
    ['missing', 'en_US', 'en', (path) => rm(path)],
  ])("the redirects generator's copy %s (LANG=%s) -> CW-E13 and nothing else", async (_label, langValue, expectedLang, breakCopy) => {
    const pkg = await getPackage()
    await breakCopy(join(pkg.distPath, GENERATOR_COPY))

    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      await writeFile(join(cwd, 'already-here'), 'x')
      const result = await spawnBin(pkg.binPath, ['already-here'], { cwd, env: envFor(langValue) })

      expect(result.stderr).toBe(MESSAGES_BY_LANG[expectedLang]['CW-E13']() + '\n')
      expect(result.stdout).toBe('')
      expect(result.code).toBe(1)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('control (d): dist/ intact, target an existing file -> CW-E04, not CW-E13, no network', async () => {
    const pkg = await getPackage()

    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      await writeFile(join(cwd, 'already-here'), 'x')
      const result = await spawnBin(pkg.binPath, ['already-here'], { cwd, env: envFor('en_US') })

      expect(result.stderr.startsWith('CW-E04')).toBe(true)
      expect(result.stderr.startsWith('CW-E13')).toBe(false)
      expect(result.code).toBe(1)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('control (e): dist/ removed AND --bogus -> CW-E02, argument errors come before CW-E13', async () => {
    const pkg = await getPackage()
    await rm(pkg.distPath, { recursive: true, force: true })

    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      const result = await spawnBin(pkg.binPath, ['s8', '--no-setup', '--bogus'], { cwd, env: envFor('en_US') })

      expect(result.stderr.startsWith('CW-E02')).toBe(true)
      expect(result.stderr.startsWith('CW-E13')).toBe(false)
      expect(result.code).toBe(1)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it.each([
    ['dist/ removed entirely', async (pkg) => rm(pkg.distPath, { recursive: true, force: true })],
    ['dist/fork-init.mjs has a syntax error', async (pkg) => writeFile(join(pkg.distPath, 'fork-init.mjs'), 'export const BROKEN = (\n')],
  ])('control (f): %s, LANG=zh_TW.UTF-8 with --lang en still prints CW-E13 in zh-TW', async (_label, breakDist) => {
    const pkg = await getPackage()
    await breakDist(pkg)

    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      const result = await spawnBin(pkg.binPath, ['s8', '--no-setup', '--lang', 'en'], { cwd, env: envFor('zh_TW.UTF-8') })

      expect(result.stderr).toBe(zhTW['CW-E13']() + '\n')
      expect(result.code).toBe(1)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  // Stage 6/7 fix assignment section A (ticket's "increment plan confirmed" comment; traceability
  // 0005-S1's own dependency list for the bin).
  it('passes signals: process (the seam\'s own dependency) rather than re-emitting from its own process.on handlers', async () => {
    const source = await readFile(BIN_SOURCE_PATH, 'utf8')
    // The bug this replaces: `process.on(name, () => signals.emit(name))` for a private
    // EventEmitter, registered before `run()` (and its guard) exists -- which both suppresses
    // Node's own default SIGINT/SIGTERM/SIGHUP termination during steps 1-2 and leaves no
    // listener behind to receive the signal once it happens.
    expect(source).not.toMatch(/process\.on\(\s*name/)
    expect(source).not.toMatch(/new EventEmitter\(\)/)
    expect(source).toMatch(/signals:\s*process\b/)
  })

  // 0006 decision (1) (ticket Comments, "increment plan: user decisions"): the bin passes
  // `deps.tmpRoot = os.tmpdir()`, read through the bin's own dynamic-import convention (step 1
  // must run before any project-local module loads), not a static import.
  it("passes deps.tmpRoot from node:os's tmpdir(), via a dynamic import like its other post-version-check imports", async () => {
    const source = await readFile(BIN_SOURCE_PATH, 'utf8')
    expect(source).toMatch(/\{\s*tmpdir\s*\}\s*=\s*await import\(\s*['"]node:os['"]\s*\)/)
    expect(source).toMatch(/tmpRoot:\s*tmpdir\(\)/)
  })

  it('main() is wrapped in a .catch that prints CW-E14 and sets exitCode, instead of leaving an outer error unhandled', async () => {
    const source = await readFile(BIN_SOURCE_PATH, 'utf8')
    expect(source).toMatch(/main\(\)\s*\.catch\(/)
  })

  it('a broken package.json (outside run()) still prints CW-E14 and exits 1, not a raw stack trace', async () => {
    const pkg = await getPackage()
    await writeFile(join(pkg.packageDir, 'package.json'), '{ not json')

    const cwd = await makeTmpRoot('create-wxl-bin-cwd-')
    try {
      const result = await spawnBin(pkg.binPath, ['s8', '--no-setup'], { cwd, env: envFor('en_US') })

      expect(result.code).toBe(1)
      expect(result.stderr.startsWith('CW-E14')).toBe(true)
      expect(result.stdout).toBe('')
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('the too-old-Node report reuses node-version.mjs, language.mjs and messages.mjs instead of duplicating their logic', async () => {
    const source = await readFile(BIN_SOURCE_PATH, 'utf8')
    // The minimum version and the CW-E01 text live in exactly one place each (node-version.mjs,
    // messages.mjs) -- not re-typed here, where only one copy could get updated and the two
    // would silently disagree.
    expect(source).toMatch(/import\(\s*['"]\.\.\/src\/node-version\.mjs['"]\s*\)/)
    expect(source).toMatch(/import\(\s*['"]\.\.\/src\/messages\.mjs['"]\s*\)/)
    expect(source).toMatch(/messages\[lang\]\[['"]CW-E01['"]\]/)
    // The language choice reuses language.mjs's own rule (LC_ALL/LC_MESSAGES/LANG, then Intl's
    // locale), rather than a hand-rolled fallback that stops at 'en'.
    expect(source).toMatch(/import\(\s*['"]\.\.\/src\/language\.mjs['"]\s*\)/)
    expect(source).toMatch(/selectLanguage\(/)
  })
})

describe('the packed redirects generator, loaded by the real bin (spec 0011 L2, L8, D11, D12)', () => {
  /** Runs the bin on RF's archive. The stub takes the place of `fetch`: codeload's address gives the
   * archive, any other throws, and nothing reaches the network. */
  async function create(pkg, primaryLocale) {
    const work = await tmpFor('create-wxl-bin-work-')
    const { repository, version, commit } = JSON.parse(await readFile(join(pkg.distPath, 'source.json'), 'utf8'))
    const archive = join(work, 'archive.tgz')
    await writeFile(archive, buildArchive(REDIRECTS_FIXTURE, { comment: commit, repoName: repository.split('/')[1], commit }))
    const stub = join(work, 'stub-fetch.mjs')
    await writeFile(
      stub,
      `import { readFileSync } from 'node:fs'
globalThis.fetch = async (url) => {
  if (url !== ${JSON.stringify(`https://codeload.github.com/${repository}/tar.gz/${commit}`)}) throw new Error('no network: ' + url)
  return { status: 200, arrayBuffer: async () => new Uint8Array(readFileSync(${JSON.stringify(archive)})).buffer }
}
`,
    )
    const home = await makeQuietGitHome()
    onTestFinished(() => rm(home, { recursive: true, force: true }))
    const cwd = join(work, 'cwd')
    await mkdir(cwd)
    const result = await spawnBin(pkg.binPath, ['range', ...REQUIRED, '--primary-locale', primaryLocale], {
      cwd,
      env: { ...envFor('en_US.UTF-8'), HOME: home },
      nodeArgs: ['--import', pathToFileURL(stub).href],
    })
    return { ...result, cwd, record: { version, commit }, read: (path) => readFile(join(cwd, 'range', path), 'utf8') }
  }

  /** Changes the generator's copy; `renewHash` also changes its entry in the package source record. */
  async function changeCopy(pkg, prefix, { renewHash }) {
    const copy = join(pkg.distPath, GENERATOR_COPY)
    const text = prefix + (await readFile(copy, 'utf8'))
    await writeFile(copy, text)
    if (!renewHash) return
    const recordFile = join(pkg.distPath, 'source.json')
    const record = JSON.parse(await readFile(recordFile, 'utf8'))
    record.redirectsFiles['scripts/generate-redirects.mjs'] = createHash('sha256').update(text).digest('hex')
    await writeFile(recordFile, JSON.stringify(record))
  }

  it('L2: --primary-locale en, from a package folder whose name holds a space, # and %', async () => {
    const pkg = await getPackage('create wxl#bin%41-')
    const result = await create(pkg, 'en')
    expect(result.stderr).toBe('')
    expect(result.code).toBe(0)
    expect(await result.read('platform/public/_redirects')).toBe(await realRedirects('en'))
    expect(await result.read('range.json')).toBe(recordText('en', result.record))
  })

  it('L8: the copy cannot be imported and its hash is right -> CW-E16, nothing left', async () => {
    const pkg = await getPackage()
    await changeCopy(pkg, "import 'not-installed-wxl'\n", { renewHash: true })
    const result = await create(pkg, 'en')
    expect(result.stderr.startsWith(
      "CW-E16: the short links could not be generated for the primary locale \"en\": \"Cannot find package 'not-installed-wxl'",
    )).toBe(true)
    expect(result.stdout).toBe('')
    expect(result.code).toBe(1)
    expect(await readdir(result.cwd)).toEqual([])
  })

  it('D12: the same package creates a zh-TW range: the copy is not loaded', async () => {
    const pkg = await getPackage()
    await changeCopy(pkg, "import 'not-installed-wxl'\n", { renewHash: true })
    const result = await create(pkg, 'zh-TW')
    expect(result.stderr).toBe('')
    expect(result.code).toBe(0)
    expect(await result.read('range.json')).toBe(recordText('zh-TW', result.record))
  })

  it('D11: an altered copy is not loaded before step 2 has checked it, en included', async () => {
    const pkg = await getPackage()
    await changeCopy(pkg, "process.stderr.write('LOADED')\n", { renewHash: false })
    const result = await create(pkg, 'en')
    expect(result.stderr).toBe('CW-E13: the create-wxl package is broken. Retry with npm create wxl@latest.\n')
    expect(result.stdout).toBe('')
    expect(result.code).toBe(1)
    expect(await readdir(result.cwd)).toEqual([])
  })
})
