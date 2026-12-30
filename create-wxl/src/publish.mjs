// "Package and publishing" (traceability.md 0005-S2): `prepareDist` carries the type-stripped
// engine, the type-stripped redirects generator (spec 0011, D11), the package source record and
// `LICENSE` into `dist/`; `checkPublish` (X1-X9) refuses a release that does not match upstream's
// pushed tag, and (X9, spec 0009) one that is not running in upstream's publish workflow for that tag.

import { rm, mkdir, readFile, readdir, writeFile, cp, mkdtemp } from 'node:fs/promises'
import * as fsp from 'node:fs/promises'
import { realpathSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { isDeepStrictEqual } from 'node:util'
import { parse as parseYaml } from 'yaml'
import { parseArchive, ArchiveParseError } from './archive.mjs'
import { checkEntryRules, ArchiveRuleError } from './archive-rules.mjs'
import { extractEntries } from './fsops.mjs'
import { applyChangelog, applyOpenQuestions, applyPackageJson, writeRangeJson, PristineError } from './pristine.mjs'
import { gitRevParseHead } from './publish-io.mjs'
import { jsonValue } from './text.mjs'

const GZIP_MAGIC_0 = 0x1f
const GZIP_MAGIC_1 = 0x8b

function looksGzip(buf) {
  return buf.length >= 2 && buf[0] === GZIP_MAGIC_0 && buf[1] === GZIP_MAGIC_1
}

/** A cache-busting dynamic import: the same `path` can be (re)written with different content
 * across a test file's several scenarios (`buildRelease`-style fixtures), and Node's ESM import
 * cache is keyed on the specifier string, not the file's mtime -- without a unique query string
 * each re-import after a rewrite would silently return the stale module. */
function importFresh(path) {
  const href = pathToFileURL(path).href
  const specifier = `${href}?t=${Date.now()}-${Math.random().toString(36).slice(2)}`
  return import(/* @vite-ignore */ specifier)
}

/** One short, human-readable line per check id (0005 traceability.md "Package and publishing"'s
 * own table; X9's from spec 0009 K13; X10 is `prepareDist`'s, spec 0011 L7), so a maintainer reading `prepare-dist.mjs`'s or
 * `check-publish.mjs`'s failure output does not have to go look the id up before knowing what
 * failed. */
export const CHECK_EXPLANATIONS = {
  D1: 'module.stripTypeScriptTypes is missing',
  X1: 'module.stripTypeScriptTypes is missing',
  X2: "create-wxl's version does not equal the root manifest's version, or is not exact",
  X3: 'no local tag v<version> exists at HEAD',
  X4: 'the working tree is not clean',
  X5: "create-wxl's yaml dependency is not an exact version equal to the lockfile's",
  X6: "the pushed tag on GitHub does not resolve to HEAD",
  X7: "the release's git archive fails an entry rule, a pristine (P1-P4) rule or the _redirects check",
  X8: 'dist/ or LICENSE does not match HEAD',
  X9: 'not running in the upstream publish workflow for this version',
  X10: 'the redirects generator has an import that dist/ cannot carry',
}

/** `checks` is always an array (even with one element, D1): every caller asserts
 * `expect(err.checks).toEqual([...])`. */
export class PublishError extends Error {
  constructor(checks, message) {
    super(message ?? checks.map((id) => `${id} (${CHECK_EXPLANATIONS[id] ?? 'see traceability.md'})`).join(', '))
    this.name = 'PublishError'
    this.checks = checks
  }
}

/** `root` is the create-wxl package directory; the repository root is always its parent (the
 * seam's own contract, traceability.md 0005-S2). */
function repoRootOf(root) {
  return resolve(root, '..')
}

/** The redirects generator (spec 0011, D11), whose copy and every module it reaches go to
 * `dist/redirects/`, at their repository paths with `.ts` replaced by `.mjs`. */
const REDIRECTS_SOURCE = 'scripts/generate-redirects.ts'

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const byCodeUnit = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

/** Space or comments between two tokens. */
const GAP = String.raw`(?:\s|\/\*(?:[^*]|\*(?!\/))*\*\/|\/\/[^\n]*\n)*`
/** Fails closed: `import(` in a comment or a string counts too. */
const DYNAMIC_IMPORT = new RegExp(String.raw`\bimport\b${GAP}\(`)

/** X10 (spec 0011 L7): the copy can carry only static imports of `node:*`, `yaml` and the repository's
 * own `.ts` files. */
function unpackableImport(path, what) {
  return new PublishError(['X10'], `X10 (${CHECK_EXPLANATIONS.X10}): ${jsonValue(path)}: ${what}`)
}

const READ_IMPORTS = `
  import { SourceTextModule } from 'node:vm'
  process.stdin.setEncoding('utf8')
  let input = ''
  for await (const chunk of process.stdin) input += chunk
  const imports = JSON.parse(input).map((text) => {
    const parsed = new SourceTextModule(text)
    return parsed.moduleRequests?.map((request) => request.specifier) ?? parsed.dependencySpecifiers
  })
  process.stdout.write(JSON.stringify(imports))
`

/** The specifiers each JavaScript text imports or re-exports from statically, as Node's own parser
 * reads them; nothing is run or resolved. In a child process, because the parser's class needs a flag. */
function staticImports(texts) {
  const args = ['--no-warnings', '--experimental-vm-modules', '--input-type=module', '-e', READ_IMPORTS]
  const child = spawnSync(process.execPath, args, { input: JSON.stringify(texts), encoding: 'utf8' })
  if (child.status !== 0) {
    throw new Error(`the redirects generator's imports could not be read: ${jsonValue(child.stderr ?? '')}`)
  }
  return JSON.parse(child.stdout).map((specifiers) => new Set(specifiers))
}

/** The repository path of the file Node would load for `specifier` in the module `path`, or `undefined`
 * when the import stays as it is (`node:*`, `yaml`). Throws X10 for any other, a link included: its file
 * may lie outside the repository, and its copy would not stand where the specifier points. */
function reachedModule(repoRoot, path, specifier) {
  if (specifier === 'yaml' || specifier.startsWith('node:')) return undefined
  const refusal = unpackableImport(path, jsonValue(specifier))
  if (!/^\.\.?\/.*\.ts$/.test(specifier)) throw refusal
  const url = new URL(specifier, pathToFileURL(join(repoRoot, path)))
  if (url.search !== '' || url.hash !== '') throw refusal
  let target
  let real
  try {
    target = relative(repoRoot, fileURLToPath(url))
    real = relative(realpathSync(repoRoot), realpathSync(fileURLToPath(url)))
  } catch {
    throw refusal // it does not exist
  }
  if (target !== real || target.startsWith('..') || isAbsolute(target)) throw refusal
  return target.split(sep).join('/')
}

const escapeRegExp = (text) => text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')
const toCopyName = (name) => name.replace(/\.ts$/, '.mjs')

/**
 * What `prepareDist` puts under `dist/redirects/`: path to bytes, in UTF-16 order of the paths.
 * Imports are read after type stripping, so a type-only import adds nothing. Throws X10 for an import
 * the copies cannot carry, and whatever reading or stripping a source throws; writes nothing.
 */
async function buildRedirectsCopies(repoRoot, module) {
  const copies = new Map() // source path -> { text, imports: the specifiers the copy must have }
  let pending = [REDIRECTS_SOURCE]
  while (pending.length > 0) {
    const texts = []
    for (const path of pending) {
      const source = await readFile(join(repoRoot, path), 'utf8')
      const text = module.stripTypeScriptTypes(source, { mode: 'strip' })
      if (DYNAMIC_IMPORT.test(text)) throw unpackableImport(path, 'a dynamic import()')
      texts.push(text)
    }
    const reached = new Set()
    for (const [i, specifiers] of staticImports(texts).entries()) {
      let text = texts[i]
      const imports = new Set()
      for (const specifier of specifiers) {
        const target = reachedModule(repoRoot, pending[i], specifier)
        imports.add(target === undefined ? specifier : toCopyName(specifier))
        if (target === undefined) continue
        reached.add(target)
        const quoted = new RegExp(String.raw`(\b(?:from|import)\b${GAP})(['"])${escapeRegExp(specifier)}\2`, 'g')
        text = text.replace(quoted, (_, head, quote) => `${head}${quote}${toCopyName(specifier)}${quote}`)
      }
      copies.set(pending[i], { text, imports })
    }
    pending = [...reached].filter((path) => !copies.has(path))
  }

  // The renaming is by pattern, so the parser has the last word on what the copies import.
  const entries = [...copies].sort(([a], [b]) => byCodeUnit(toCopyName(a), toCopyName(b)))
  for (const [i, found] of staticImports(entries.map(([, { text }]) => text)).entries()) {
    const [path, { imports }] = entries[i]
    if (!isDeepStrictEqual(found, imports)) throw unpackableImport(path, 'an import that cannot be renamed')
  }
  return new Map(entries.map(([path, { text }]) => [toCopyName(path), Buffer.from(text, 'utf8')]))
}

/** X8's part about `dist/redirects/` (spec 0011 L9): its files and `redirectsFiles` are exactly what
 * `prepareDist` gives for the sources in the working tree, which X4 has shown to be clean. */
async function assertRedirectsCopies({ root, repoRoot, module }) {
  const expected = await buildRedirectsCopies(repoRoot, module)
  const { redirectsFiles } = JSON.parse(await readFile(join(root, 'dist', 'source.json'), 'utf8'))
  const hashes = Object.fromEntries([...expected].map(([path, bytes]) => [path, sha256(bytes)]))
  if (!isDeepStrictEqual(redirectsFiles, hashes)) throw new Error('redirectsFiles mismatch')

  const dir = join(root, 'dist', 'redirects')
  const files = (await readdir(dir, { recursive: true, withFileTypes: true })).filter((entry) => !entry.isDirectory())
  if (files.length !== expected.size) throw new Error('dist/redirects/ holds other files')
  for (const [path, bytes] of expected) {
    if (!bytes.equals(await readFile(join(dir, path)))) throw new Error(`${path} mismatch`)
  }
}

/** X7's part about the short links (spec 0011 L9, D12), with the copies X8's part has just checked
 * (`importFresh` renews the module it names, not that module's own imports):
 * the release's committed `_redirects` is the generator's text for the default primary locale, which
 * create-wxl leaves as downloaded, and the generator accepts the release for every other locale. */
async function assertReleaseRedirects(root, releaseDir) {
  const copies = join(root, 'dist', 'redirects')
  const { redirectsFor } = await importFresh(join(copies, 'scripts', 'generate-redirects.mjs'))
  const { DEFAULT_PRIMARY_LOCALE, LOCALES } = await importFresh(join(copies, '.vitepress', 'locales.mjs'))
  const committed = await readFile(join(releaseDir, 'platform', 'public', '_redirects'))
  if (!committed.equals(Buffer.from(redirectsFor(releaseDir, DEFAULT_PRIMARY_LOCALE), 'utf8'))) {
    throw new Error('_redirects is not the default primary locale\'s')
  }
  for (const locale of LOCALES) redirectsFor(releaseDir, locale)
}

/**
 * "Package and publishing" steps 1-5: remove `dist/` and the package's own `LICENSE` copy first
 * (so a later step never leaves a stale one behind on failure); fail (D1) unless
 * `module.stripTypeScriptTypes` exists; write the type-stripped engine, the redirects generator's
 * copies, the package source record (`dist/source.json`) and the `LICENSE` copy.
 */
export async function prepareDist({ root, module }) {
  await rm(join(root, 'dist'), { recursive: true, force: true })
  await rm(join(root, 'LICENSE'), { force: true })

  if (typeof module?.stripTypeScriptTypes !== 'function') {
    throw new PublishError(['D1'])
  }

  const repoRoot = repoRootOf(root)
  const redirectsCopies = await buildRedirectsCopies(repoRoot, module) // before anything is written
  const enginePath = join(repoRoot, 'scripts', 'fork-init.ts')
  const engineSource = await readFile(enginePath, 'utf8')
  const strippedText = module.stripTypeScriptTypes(engineSource, { mode: 'strip' })
  const engineBytes = Buffer.from(strippedText.toString(), 'utf8')

  await mkdir(join(root, 'dist'), { recursive: true })
  await writeFile(join(root, 'dist', 'fork-init.mjs'), engineBytes)
  for (const [path, bytes] of redirectsCopies) {
    const target = join(root, 'dist', 'redirects', path)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, bytes)
  }

  const engineSha256 = sha256(engineBytes)
  const rootPkg = JSON.parse(await readFile(join(repoRoot, 'package.json'), 'utf8'))
  const commit = await gitRevParseHead(root)

  const engineModule = await importFresh(join(root, 'dist', 'fork-init.mjs'))

  const source = {
    repository: engineModule.UPSTREAM_SLUG,
    version: rootPkg.version,
    commit,
    engineSha256,
    redirectsFiles: Object.fromEntries([...redirectsCopies].map(([path, bytes]) => [path, sha256(bytes)])),
  }
  await writeFile(join(root, 'dist', 'source.json'), JSON.stringify(source, null, 2) + '\n')

  await cp(join(repoRoot, 'LICENSE'), join(root, 'LICENSE'))

  // S-23: callers can read this off the return value instead of importing the engine a second
  // time themselves (`buildRelease`'s own test helper does; `prepare-dist.mjs`/`check-publish.mjs`
  // run as separate processes and still need their own import).
  return { upstreamSlug: engineModule.UPSTREAM_SLUG }
}

const VERSION_RE = /^\d+\.\d+\.\d+$/

/** The root importer's (`.`) resolved version for `depName`, across all three dependency
 * sections (traceability.md X5: "the version the root importer resolves for `yaml`"), with
 * pnpm's own trailing `(peer@version...)` suffix stripped. */
function resolvedLockfileVersion(lockfileDoc, depName) {
  const importer = lockfileDoc?.importers?.['.']
  for (const section of ['dependencies', 'devDependencies', 'optionalDependencies']) {
    const entry = importer?.[section]?.[depName]
    if (entry?.version) return entry.version.replace(/\(.*\)$/, '')
  }
  return undefined
}

/**
 * `checkPublish` (run by `prepublishOnly` right after its own `prepareDist`, and by the publish
 * workflow's gate step): X1-X8 in order (0005 traceability.md "Package and publishing"), except that
 * X8's part about the redirects generator's copies comes before X7 (spec 0011 L9), then X9
 * (spec 0009 "The new X9": K1-K4 read from `env`, which production passes as `process.env`), each
 * check throwing `PublishError` naming only its own id on failure.
 */
export async function checkPublish({ root, module, runGit, archive, env }) {
  if (typeof module?.stripTypeScriptTypes !== 'function') {
    throw new PublishError(['X1'])
  }

  const repoRoot = repoRootOf(root)
  const v = JSON.parse(await readFile(join(repoRoot, 'package.json'), 'utf8')).version
  const createWxlPkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))

  if (!VERSION_RE.test(createWxlPkg.version) || createWxlPkg.version !== v) {
    throw new PublishError(['X2'])
  }

  // The engine import (needed below for `UPSTREAM_SLUG`, X6's URL and X7's archive prefix) is
  // itself an X8-shaped problem when it fails: a `dist/` that cannot even be imported does not
  // match `HEAD` (T-0025 stage 6/7 fix assignment section A, S-06/P-06).
  let engineModule
  try {
    engineModule = await importFresh(join(root, 'dist', 'fork-init.mjs'))
  } catch {
    throw new PublishError(['X8'])
  }
  const name = engineModule.UPSTREAM_SLUG.split('/')[1]

  // X3: a local tag `v<V>` exists and resolves (through `^{commit}`, so an annotated tag's own
  // object sha is dereferenced) to `HEAD`. `--verify --quiet`: without it, a missing ref makes
  // `git rev-parse` print the argument back on stdout with exit 0 instead of failing, and a
  // same-named branch could be matched instead of the tag. A `runGit` rejection, or `HEAD` itself
  // not resolving, is also X3: there is no commit to compare the tag against.
  let head
  try {
    const headResult = await runGit(['rev-parse', 'HEAD'], { cwd: root, env: process.env })
    if (headResult.code !== 0) throw new Error('git rev-parse HEAD failed')
    head = headResult.stdout.trim()

    const tagRevParse = await runGit(['rev-parse', '--verify', '--quiet', `refs/tags/v${v}^{commit}`], {
      cwd: root,
      env: process.env,
    })
    if (tagRevParse.code !== 0 || tagRevParse.stdout.trim() !== head) {
      throw new PublishError(['X3'])
    }
  } catch (err) {
    if (err instanceof PublishError) throw err
    throw new PublishError(['X3'])
  }

  // X4: the working tree is clean. `--untracked-files=all`: without it,
  // `status.showUntrackedFiles=no` would hide an untracked file from this check. `dist/` and
  // `LICENSE` are already excluded by `create-wxl/.gitignore`, so `prepareDist`'s own output
  // never shows up here. A rejection or a non-zero exit (e.g. a corrupt index) is itself X4: an
  // unreadable working tree is not a clean one.
  let status
  try {
    status = await runGit(['status', '--porcelain', '--untracked-files=all'], { cwd: root, env: process.env })
  } catch {
    throw new PublishError(['X4'])
  }
  if (status.code !== 0 || status.stdout !== '') {
    throw new PublishError(['X4'])
  }

  // X5: create-wxl's own `yaml` dependency is an exact version (no range operator), equal to the
  // version the root importer resolves for `yaml` in the root `pnpm-lock.yaml`.
  let yamlVersion, resolvedYamlVersion
  try {
    yamlVersion = createWxlPkg.dependencies?.yaml
    const lockfileDoc = parseYaml(await readFile(join(repoRoot, 'pnpm-lock.yaml'), 'utf8'), { logLevel: 'error' })
    resolvedYamlVersion = resolvedLockfileVersion(lockfileDoc, 'yaml')
  } catch {
    throw new PublishError(['X5'])
  }
  if (typeof yamlVersion !== 'string' || !VERSION_RE.test(yamlVersion) || yamlVersion !== resolvedYamlVersion) {
    throw new PublishError(['X5'])
  }

  // X6: the pushed tag `v<V>` (lightweight or annotated) resolves, on GitHub itself, to `HEAD`.
  // `ls-remote` prints one line per matched ref; an annotated tag's own `^{}` (dereferenced) line
  // is authoritative when present: the plain line can equal `HEAD` by coincidence and must not be
  // trusted on its own. A rejection or non-zero exit is also X6: the upstream state is unknown.
  let reportedSha
  try {
    const lsRemote = await runGit(
      ['ls-remote', `https://github.com/${engineModule.UPSTREAM_SLUG}.git`, `refs/tags/v${v}`, `refs/tags/v${v}^{}`],
      { cwd: root, env: process.env },
    )
    if (lsRemote.code !== 0) throw new Error('ls-remote failed')
    const lines = lsRemote.stdout
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '')
    const dereferenced = lines.find((line) => line.endsWith('^{}'))
    const plain = lines.find((line) => !line.endsWith('^{}'))
    reportedSha = (dereferenced ?? plain)?.split('\t')[0]
  } catch {
    throw new PublishError(['X6'])
  }
  if (reportedSha !== head) {
    throw new PublishError(['X6'])
  }

  // X8's part about the redirects generator's copies, here because X7 is about to use them (spec 0011
  // L9): in numeric order a missing copy would be reported as X7.
  try {
    await assertRedirectsCopies({ root, repoRoot, module })
  } catch (err) {
    throw new PublishError(['X8'], `X8 (dist/redirects/ does not match HEAD): ${jsonValue(err.message)}`)
  }

  // X7: the release's own `git archive` passes entry rules 1-5 (rule 2's comment equal to
  // `HEAD`) and the pristine rules P1-P4, and its `_redirects` is right (spec 0011 L9). `archive({ commit, name })` takes the commit and name
  // `checkPublish` already resolved, rather than re-deriving them itself. It returns the same
  // (uncompressed) bytes a real `git archive` without `--format=tar.gz` does; `parseArchive`
  // requires gzip, so this gzips first when the bytes are not already gzip-compressed. Any
  // failure in this block -- a parse error, a rule violation, a pristine-rule failure, or a git
  // failure inside `archive()` itself -- is X7: it is all part of validating the same archive.
  let archiveTmpDir
  try {
    const rawOrGzipped = await archive({ commit: head, name })
    const archiveBytes = Buffer.isBuffer(rawOrGzipped) ? rawOrGzipped : Buffer.from(rawOrGzipped)
    const gzipped = looksGzip(archiveBytes) ? archiveBytes : gzipSync(archiveBytes)
    const parsed = await parseArchive(gzipped)
    const validatedEntries = checkEntryRules(parsed, { commit: head })

    archiveTmpDir = await mkdtemp(join(tmpdir(), 'create-wxl-check-publish-'))
    await extractEntries({ fs: fsp }, validatedEntries, archiveTmpDir)
    await applyChangelog(fsp, archiveTmpDir)
    await applyOpenQuestions(fsp, archiveTmpDir)
    await applyPackageJson(fsp, archiveTmpDir)
    await writeRangeJson(fsp, archiveTmpDir, { repository: engineModule.UPSTREAM_SLUG, version: v, commit: head })
    await assertReleaseRedirects(root, archiveTmpDir)
  } catch (err) {
    throw new PublishError(['X7'], `X7 (${CHECK_EXPLANATIONS.X7}): ${jsonValue(err.message)}`)
  } finally {
    if (archiveTmpDir) await rm(archiveTmpDir, { recursive: true, force: true })
  }

  // The rest of X8: `dist/` and `LICENSE` are the ones matching `HEAD` -- `checkPublish` never rebuilds them
  // itself (that is `prepublishOnly`'s own `prepare-dist.mjs` step, run right before this). Any
  // failure reading or parsing these files, or `source.json` not being a plain object, is X8.
  try {
    const source = JSON.parse(await readFile(join(root, 'dist', 'source.json'), 'utf8'))
    if (source === null || typeof source !== 'object' || Array.isArray(source)) {
      throw new Error('source.json is not an object')
    }
    if (source.commit !== head) {
      throw new Error('commit mismatch')
    }
    const engineBytes = await readFile(join(root, 'dist', 'fork-init.mjs'))
    if (sha256(engineBytes) !== source.engineSha256) {
      throw new Error('engine hash mismatch')
    }
    const packageLicense = await readFile(join(root, 'LICENSE'))
    const rootLicense = await readFile(join(repoRoot, 'LICENSE'))
    if (!packageLicense.equals(rootLicense)) {
      throw new Error('LICENSE mismatch')
    }
  } catch {
    throw new PublishError(['X8'])
  }

  // X9 (spec 0009 "The new X9"): K1-K4, checked in order against the injected `env`; the first
  // that does not hold is the one named.
  const conditions = [
    { k: 'K1', variable: 'GITHUB_ACTIONS', holds: (value) => value === 'true', cause: 'GITHUB_ACTIONS is not "true"' },
    {
      k: 'K2',
      variable: 'GITHUB_REPOSITORY',
      holds: (value) => value === engineModule.UPSTREAM_SLUG,
      cause: 'GITHUB_REPOSITORY is not the upstream repository',
    },
    {
      k: 'K3',
      variable: 'GITHUB_WORKFLOW_REF',
      holds: (value) => value === `${engineModule.UPSTREAM_SLUG}/.github/workflows/publish-npm.yml@refs/tags/v${v}`,
      cause: "GITHUB_WORKFLOW_REF is not this version's publish workflow",
    },
    {
      k: 'K4',
      variable: 'ACTIONS_ID_TOKEN_REQUEST_URL',
      holds: (value) => value.trim() !== '',
      cause: 'ACTIONS_ID_TOKEN_REQUEST_URL is not set (the job needs id-token: write)',
    },
  ]
  for (const { k, variable, holds, cause } of conditions) {
    const value = ownString(env, variable)
    if (value === undefined || !holds(value)) {
      const saw = value === undefined ? 'unset' : JSON.stringify(value)
      throw new PublishError(
        ['X9'],
        `X9 (${k}: ${cause}; saw ${saw}). create-wxl is published only by the upstream repository's ` +
          `publish-npm.yml workflow when tag v${v} is pushed, and is then approved on npmjs.com.`,
      )
    }
  }
}

/** Spec 0009's X9 reads `env[variable]` only when it is an own string property: a missing,
 * non-object or array `env` counts as empty, an inherited or non-string value as unset. The value
 * is read once; a read that throws (a hostile getter or proxy) also counts as unset, so X9 still
 * fails with its own `PublishError`. */
function ownString(env, variable) {
  try {
    if (env === null || typeof env !== 'object' || Array.isArray(env) || !Object.hasOwn(env, variable)) return undefined
    const value = env[variable]
    return typeof value === 'string' ? value : undefined
  } catch {
    return undefined
  }
}
