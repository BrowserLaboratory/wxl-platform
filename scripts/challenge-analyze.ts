/**
 * challenge-analyze.ts
 *
 * CLI tool for challenge validation + content analysis.
 *
 * A challenge is a folder under platform/challenge/ holding challenge.yaml; its title is the
 * primary-locale brief's (platform/<P>/challenge/<slug>/index.md). P comes from range.json at the
 * repository root, which is read first: an unusable one ends the run with its PL line.
 *
 * Usage:
 *   pnpm challenge:analyze              # analyze all challenges
 *   pnpm challenge:analyze door-is-open # analyze one challenge
 *
 * Exit status 1 for a validation error, an unusable range.json, no challenge found or an uncaught error.
 * When the analysis ends the status is 0, whatever it found: problems and hints are only printed here.
 * The gate that refuses a problem is `pnpm challenge:verify`, and the pre-commit hook does too.
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { resolve, dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseDocument } from 'yaml'
import { VALID_TOOLS, validateChallengeDeclaration, type ChallengeDeclaration } from '../.vitepress/challenge/config.ts'
import { declaredFiles, openedFileFault, scanSrcDirectory } from './challenge-utils.ts'
import { byCodeUnit, parseYamlStrict, stateOf } from './challenge-validate.ts'
import { parseFsIgnore } from './fsignore.ts'
import type { Locale } from '../.vitepress/locales.ts'
import { readPrimaryLocale } from '../.vitepress/primary-locale.ts'
import { errorText, plainForm, relayedText, SiteLayoutError } from '../.vitepress/layout-error.ts'

// ─── Types ──────────────────────────────────────────────────────────────────

export interface FileInfo {
  name: string
  sizeBytes: number
}

export interface AnalysisResult {
  slug: string
  title: string
  backend: string
  difficulty: string
  category: string
  tags: string[]
  files: FileInfo[]
  totalFiles: number
  totalSizeBytes: number
  estimatedWasmBytes: number
  toolsSummary: string
  /** What keeps the challenge from running: the gate and the hook refuse it. */
  problems: string[]
  /** What may be on purpose: the gate and the hook print it and refuse nothing. */
  hints: string[]
}

export interface ValidationError {
  slug: string
  errors: string[]
}

// ─── Constants ──────────────────────────────────────────────────────────────

/** A mention of the local host; it may belong to the challenge, as an SSRF block list does. */
const LOCAL_HOST = /localhost|127\.0\.0\.1|0\.0\.0\.0/i

/**
 * A line that starts a server ("Server start", spec 0012): `app.run(` or `uvicorn.run(` as the line's first
 * code, or on the line of the `__main__` guard. For one line, never for a whole text: `[^#;]` would cross lines.
 */
const SERVER_START =
  /^[ \t]*(?:if[ \t]+__name__[ \t]*==[ \t]*(["'])__main__\1[ \t]*:(?:[^#;]*;)*[ \t]*)?(app|uvicorn)\.run[ \t]*\(/

// ─── Frontmatter helpers ────────────────────────────────────────────────────

function parseMd(content: string): { fmRaw: string; body: string } | null {
  const m = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) return null
  return { fmRaw: m[1], body: m[2] }
}

// ─── Challenge discovery ────────────────────────────────────────────────────

export interface ChallengeFile {
  slug: string
  /** platform/challenge/<slug>/challenge.yaml: the declaration (D73). */
  declarationPath: string
  /** platform/<primary>/challenge/<slug>/index.md: the primary-locale brief; it may not exist. */
  briefPath: string
}

/**
 * Discover the challenges under `root` (Y69, D89): every folder of `platform/challenge/` that
 * holds a `challenge.yaml`. A flat .md, a folder with only src/, or a brief with no folder is not
 * a challenge. `briefPath` is the primary locale's brief and is returned whether or not it exists.
 */
export function discoverChallenges(root: string, primary: Locale, targetSlug?: string): ChallengeFile[] {
  const challengesDir = join(root, 'platform', 'challenge')
  if (!existsSync(challengesDir)) return []

  return readdirSync(challengesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .filter((d) => existsSync(join(challengesDir, d.name, 'challenge.yaml')))
    .filter((d) => !targetSlug || d.name === targetSlug)
    .map((d) => ({
      slug: d.name,
      declarationPath: join(challengesDir, d.name, 'challenge.yaml'),
      briefPath: join(root, 'platform', primary, 'challenge', d.name, 'index.md'),
    }))
}

// ─── Declaration ────────────────────────────────────────────────────────────

// The declaration is parsed by `challenge:validate`'s parser (D79, D129), so both tools reject the same files.

/**
 * Read challenge.yaml as a whole file (D73). Absent and unparsable files come back as the
 * error text validateChallenge reports (Y68); a root that is not a mapping is left to
 * validateChallengeDeclaration. A file with several documents is unparsable (the parser says so).
 */
function readDeclaration(declarationPath: string): { value: unknown } | { error: string } {
  const fault = openedFileFault(declarationPath, 'challenge.yaml')
  if (fault !== undefined) return { error: fault }
  let raw: string
  try {
    raw = readFileSync(declarationPath, 'utf-8')
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return { error: 'No challenge.yaml found' }
    return { error: `Cannot read file: ${plainForm(declarationPath)}` }
  }
  const parsed = parseYamlStrict(raw)
  if (!parsed.ok) return { error: `Invalid YAML in challenge.yaml: ${parsed.message}` }
  return { value: parsed.value }
}

/** The brief's string `title`, or undefined when the brief is no regular file, unreadable, has no frontmatter or no such key (Y67). */
function readBriefTitle(briefPath: string): string | undefined {
  if (openedFileFault(briefPath, briefPath) !== undefined) return undefined
  let raw: string
  try {
    raw = readFileSync(briefPath, 'utf-8')
  } catch {
    return undefined
  }
  const parsed = parseMd(raw)
  if (!parsed) return undefined
  const doc = parseDocument(parsed.fmRaw, { logLevel: 'error' })
  if (doc.errors.length > 0) return undefined
  const title = (doc.toJS() as Record<string, unknown> | null)?.title
  return typeof title === 'string' ? title : undefined
}

// ─── Validation ─────────────────────────────────────────────────────────────

/**
 * Validate a single challenge. Returns an array of error messages. A value in one is in plain form; the YAML
 * library's text, which may hold lines of the file, is as it came, and whoever prints it relays it (0012, D18).
 * Empty array means the challenge is valid.
 */
export function validateChallenge(challenge: ChallengeFile): string[] {
  const errors: string[] = []

  const read = readDeclaration(challenge.declarationPath)
  if ('error' in read) {
    errors.push(read.error)
    return errors
  }

  let declaration: ChallengeDeclaration
  try {
    declaration = validateChallengeDeclaration(read.value)
  } catch (e) {
    errors.push((e as Error).message)
    return errors
  }

  const baseDir = dirname(challenge.declarationPath)
  const briefName = relative(resolve(baseDir, '..', '..', '..'), challenge.briefPath).split(sep).join('/')
  const briefFault = openedFileFault(challenge.briefPath, briefName)
  if (briefFault !== undefined) errors.push(briefFault)

  const srcDir = resolve(baseDir, 'src')
  // By `lstat`: a link that leads nowhere is not a missing src/, and the rule names it. Without src/ only what the
  // string alone says is said of the two, as at the other entries, and one sentence stands for "not found".
  const isMissing = stateOf(srcDir) === 'absent'
  const { app, flag } = declaredFiles(declaration, srcDir)
  if (app.at.state === 'refused') errors.push(app.at.reason)
  else if (app.at.state === 'absent' && !isMissing) errors.push(`App file not found: ${plainForm(resolve(srcDir, app.ref))}`)
  if (flag.at.state === 'refused') errors.push(flag.at.reason)
  else if (flag.at.state === 'absent' && !isMissing) errors.push(`Flag file not found: ${plainForm(resolve(srcDir, flag.ref))}`)
  if (isMissing) {
    errors.push(`src/ directory not found: ${plainForm(srcDir)}`)
    return errors
  }

  const ignoreFault = openedFileFault(join(srcDir, '.fsignore'), 'src/.fsignore')
  if (ignoreFault !== undefined) errors.push(ignoreFault)

  return errors
}

// ─── What the analysis says (spec 0012, VA1 and VA2) ────────────────────────

/** VA1 for the first line of the app that starts a server, or undefined. */
function serverStart(app: string, text: string): string | undefined {
  // Python ends a line at LF, CRLF and CR, and drops a byte-order mark.
  const lines = text.replace(/^\ufeff/, '').split(/\r\n|\r|\n/)
  for (const [i, line] of lines.entries()) {
    const match = SERVER_START.exec(line)
    if (match === null) continue
    return (
      `${app} line ${i + 1} calls ${match[2]}.run(…), which starts a server. A challenge runs inside the browser, ` +
      'where no server can start: if that line runs, the challenge does not. Remove the call, and the import of uvicorn if there is one.'
    )
  }
  return undefined
}

/** VA2. `file` is relative to `src/`. */
function localHostHint(file: string): string {
  return (
    `${file} mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; ` +
    'the app itself has no host to call.'
  )
}

interface PackedFiles {
  /** Every file keygen packs, once, by its path relative to `src/`. */
  files: { name: string; path: string }[]
  /** The app, when the rule accepts it. */
  appPath: string | undefined
}

/**
 * The files keygen packs (0012 D21): what its scan of `src/` leaves, and the app, which it packs whatever
 * the exclusions say, under the name the disk has. Links are followed, as in keygen's scan; so where the rule refuses the
 * app or the flag, or `.fsignore` must not be opened, keygen packs nothing and nothing is scanned (N49, N51).
 */
function packedFiles(srcDir: string, { app: { at: app }, flag: { at: flag } }: ReturnType<typeof declaredFiles>): PackedFiles {
  if (app.state === 'refused' || flag.state === 'refused' || openedFileFault(join(srcDir, '.fsignore'), 'src/.fsignore') !== undefined) {
    return { files: [], appPath: undefined }
  }
  const files = scanSrcDirectory(srcDir, readFsIgnore(srcDir)).map((f) => ({ name: f.virtualPath.slice(1), path: f.absolutePath }))
  if (app.state !== 'file') return { files, appPath: undefined }
  const { name, path } = app
  if (!files.some((f) => f.name === name)) files.push({ name, path })
  return { files, appPath: path }
}

/** The text of a file; empty when it cannot be read: the analysis passes over it, and in the gate keygen reports it. */
function readText(path: string): string {
  try {
    return readFileSync(path, 'utf-8')
  } catch {
    return ''
  }
}

/** The exclusions of `src/.fsignore`. Without one, or with one that cannot be used, the built-in ones stay; validation reports the latter. */
function readFsIgnore(srcDir: string): ReturnType<typeof parseFsIgnore> | undefined {
  try {
    return parseFsIgnore(readFileSync(join(srcDir, '.fsignore'), 'utf-8'))
  } catch {
    return undefined
  }
}

// ─── Analysis ───────────────────────────────────────────────────────────────

/**
 * Analyze a single challenge. Assumes validation has already passed; of one that it would refuse for its app, its flag
 * or `.fsignore`, no file is read and none is listed.
 */
export function analyzeChallenge(challenge: ChallengeFile): AnalysisResult {
  const read = readDeclaration(challenge.declarationPath)
  if ('error' in read) throw new Error(read.error)
  const fm = read.value as Record<string, unknown>

  // Y66 (D89): the title is the primary-locale brief's; the rest comes from challenge.yaml.
  const title = readBriefTitle(challenge.briefPath) ?? challenge.slug
  const backend = String(fm.backend ?? 'unknown')
  const difficulty = String(fm.difficulty ?? 'unset')
  const category = String(fm.category ?? 'unset')
  const tags = Array.isArray(fm.tags) ? (fm.tags as string[]) : []

  const baseDir = dirname(challenge.declarationPath)

  // ─── Collect files ─────────────────────────────────────────────────

  const srcDir = resolve(baseDir, 'src')
  const declared = declaredFiles(fm, srcDir)
  const packed = packedFiles(srcDir, declared)
  const files: FileInfo[] = packed.files.map(({ name, path }) => ({ name, sizeBytes: statSync(path).size }))

  const totalFiles = files.length
  const totalSizeBytes = files.reduce((sum, f) => sum + f.sizeBytes, 0)
  // AES-GCM overhead: 12 bytes IV + 16 bytes auth tag per file, plus ~4x for WASM structure
  const estimatedWasmBytes = Math.ceil(totalSizeBytes * 4)

  // ─── What it says ─────────────────────────────────────────────────

  const problems: string[] = []
  if (packed.appPath !== undefined && (backend === 'flask' || backend === 'fastapi')) {
    const problem = serverStart(declared.app.ref, readText(packed.appPath))
    if (problem !== undefined) problems.push(problem)
  }
  const hints = packed.files
    .filter(({ path }) => LOCAL_HOST.test(readText(path)))
    .map(({ name }) => name)
    .sort(byCodeUnit)
    .map(localHostHint)

  // ─── Tools summary ────────────────────────────────────────────────

  let toolsSummary: string
  if (fm.tools === undefined) {
    // Spell out the default set rather than calling it "all", so the reader sees
    // which tabs render without cross-referencing VALID_TOOLS.
    toolsSummary = 'browser, network, repeater, code (default)'
  } else if (Array.isArray(fm.tools)) {
    // Report the tabs that actually render, so the injected browser shows up.
    // Compare by content, not length — a duplicate-padded list is not "all".
    const rendered = VALID_TOOLS.filter(t => t === 'browser' || (fm.tools as string[]).includes(t))
    toolsSummary = rendered.length === VALID_TOOLS.length ? 'all enabled' : rendered.join(', ')
  } else {
    toolsSummary = 'unknown'
  }


  return {
    slug: challenge.slug,
    title,
    backend,
    difficulty,
    category,
    tags,
    files,
    totalFiles,
    totalSizeBytes,
    estimatedWasmBytes,
    toolsSummary,
    problems,
    hints,
  }
}

// ─── Formatting helpers ─────────────────────────────────────────────────────

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  return `${kb.toFixed(2)} KB`
}

/** One line each, or `(none)`. A file's name is the challenge's, so the text is printed in plain form. */
function listed(texts: string[]): string[] {
  return texts.length === 0 ? ['  (none)'] : texts.map((text) => `  - ${plainForm(text)}`)
}

export function formatAnalysis(result: AnalysisResult): string {
  const lines: string[] = []

  lines.push(`=== ${plainForm(result.title)} ===`)
  lines.push(`Backend:    ${plainForm(result.backend)}`)
  lines.push(`Difficulty: ${plainForm(result.difficulty)}`)
  lines.push(`Category:   ${plainForm(result.category)}`)
  lines.push(`Tags:       ${result.tags.length > 0 ? plainForm(result.tags.join(', ')) : '(none)'}`)
  lines.push('')

  lines.push('Files in src/:')
  for (const f of result.files) {
    const size = formatBytes(f.sizeBytes)
    lines.push(`  ${plainForm(f.name).padEnd(16)} ${size}`)
  }
  lines.push('  ' + '\u2500'.repeat(19))
  lines.push(`  Total:  ${result.totalFiles} files, ${formatBytes(result.totalSizeBytes)}`)
  lines.push(`  Est. WASM payload: ~${formatBytes(result.estimatedWasmBytes)} (encrypted)`)
  lines.push('')

  lines.push(`Tools:    ${result.toolsSummary}`)
  lines.push('')

  lines.push('Problems:', ...listed(result.problems), '', 'Hints:', ...listed(result.hints))

  return lines.join('\n')
}

export function formatSummaryTable(results: AnalysisResult[]): string {
  const lines: string[] = []

  lines.push('')
  lines.push('=== Summary ===')
  lines.push('')

  const header = [
    'Slug'.padEnd(25),
    'Backend'.padEnd(10),
    'Diff'.padEnd(8),
    'Files'.padEnd(6),
    'Size'.padEnd(10),
    'Analysis',
  ].join(' ')
  lines.push(header)
  lines.push('\u2500'.repeat(header.length))

  for (const r of results) {
    const row = [
      plainForm(r.slug).padEnd(25),
      plainForm(r.backend).padEnd(10),
      plainForm(r.difficulty).padEnd(8),
      String(r.totalFiles).padEnd(6),
      formatBytes(r.totalSizeBytes).padEnd(10),
      [
        ...(r.problems.length > 0 ? [`${r.problems.length} problem(s)`] : []),
        ...(r.hints.length > 0 ? [`${r.hints.length} hint(s)`] : []),
      ].join(', ') || 'ok',
    ].join(' ')
    lines.push(row)
  }

  lines.push('')
  lines.push(`Total challenges: ${results.length}`)

  return lines.join('\n')
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const target = args.find((a) => !a.startsWith('-'))

  const __filename = fileURLToPath(import.meta.url)
  const __dirname = dirname(__filename)
  const root = resolve(__dirname, '..')

  // D123: range.json is read before anything else; an unusable one ends the run with its PL line.
  let primary: Locale
  try {
    primary = readPrimaryLocale(join(root, 'range.json'))
  } catch (err) {
    if (err instanceof SiteLayoutError) {
      console.error(err.message)
      process.exit(1)
    }
    throw err
  }

  const challenges = discoverChallenges(root, primary, target)

  if (challenges.length === 0) {
    console.error(target ? `Challenge not found: ${plainForm(target)}` : 'No challenge files found')
    process.exit(1)
  }

  // ─── Step 1: Validate all ─────────────────────────────────────────

  const validationErrors: ValidationError[] = []

  for (const ch of challenges) {
    const errors = validateChallenge(ch)
    if (errors.length > 0) {
      validationErrors.push({ slug: ch.slug, errors })
    }
  }

  if (validationErrors.length > 0) {
    console.error('Validation failed:\n')
    for (const v of validationErrors) {
      console.error(`  ${plainForm(v.slug)}:`)
      for (const e of v.errors) {
        console.error(`    - ${relayedText(e)}`)
      }
    }
    process.exit(1)
  }

  // ─── Step 2: Analyze ──────────────────────────────────────────────

  const results: AnalysisResult[] = []

  for (const ch of challenges) {
    const result = analyzeChallenge(ch)
    results.push(result)
    console.log(formatAnalysis(result))
    if (challenges.length > 1) console.log('')
  }

  // Summary table when analyzing multiple
  if (results.length > 1) {
    console.log(formatSummaryTable(results))
  }
}

// Only run main when executed directly (not when imported for testing)
const isDirectRun = process.argv[1] && (
  process.argv[1].endsWith('challenge-analyze.ts') ||
  process.argv[1].endsWith('challenge-analyze.js')
)
if (isDirectRun) {
  main().catch((err) => { console.error(errorText(err)); process.exit(1) })
}
