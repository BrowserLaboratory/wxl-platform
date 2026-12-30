/**
 * challenge-validate.ts
 *
 * CLI tool that validates each challenge's name, declaration, briefs and directory, and asks git whether it
 * ignores any of its source files (0012 D3, D7).
 *
 * A challenge is `platform/challenge/<slug>/{challenge.yaml,src/}` plus one brief per locale at
 * `platform/<locale>/challenge/<slug>/index.md`. The command reads range.json, then checks the
 * source layout (PL-E07..PL-E10), then validates the declaration once and every brief that exists
 * in a listed locale; the primary locale's brief is required (VM10). Of a challenge with a reserved name only the
 * name is checked. No check reads through a symbolic link, which
 * the check `git` names; only a brief's `index.md` that is itself one is read as it always was (0007 H24). A file
 * that a check opens is asked first whether it is a regular one, so that no FIFO is waited for (0012 N51), and the
 * app and the flag are judged by the rule that content analysis and keygen use (0012 N49).
 *
 * Usage:
 *   pnpm challenge:validate              # validate all challenges
 *   pnpm challenge:validate door-is-open  # validate one challenge
 *
 * Exits with code 0 if all checks pass, 1 if any fail.
 */

import { readFileSync, readdirSync, existsSync, lstatSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseDocument, visit, isScalar, type Pair } from 'yaml'
import { readChallengeDeclaration, type DeclarationReason } from '../.vitepress/challenge/declaration.ts'
import {
  VALID_TOOLS,
  BRIEF_KEYS,
  validateChallengeDeclaration,
  validateChallengeBrief,
  type BackendType,
} from '../.vitepress/challenge/config.ts'
import { challengeNameFault, renameText, reservedNameText } from '../.vitepress/challenge/challengeName.ts'
import { readPrimaryLocale } from '../.vitepress/primary-locale.ts'
import { LOCALES, type Locale } from '../.vitepress/locales.ts'
import { checkSourceLayout } from '../.vitepress/source-layout.ts'
import { SiteLayoutError, errorText, plainForm, quotedForm, relayedText } from '../.vitepress/layout-error.ts'
import { NOT_THIS_RANGES, askGit, ignoredText, type AskGit, type GitAnswer } from './ask-git.ts'
import { declaredFiles, openedFileFault, scanSourceFiles, type DeclaredFile, type SourceRef } from './challenge-utils.ts'
import { parseFsIgnore } from './fsignore.ts'
import {
  isChallengeNumber,
  challengeFolderNames,
  collectChallengeNumbers,
  checkChallengeNumbers,
} from './challenge-numbers.ts'
import { MIN_FLAG_LENGTH, FLAG_VALUE_SHAPE } from './challenge-source-display.ts'

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CheckResult {
  label: string
  passed: boolean
  /** Ready to print: its outside values are escaped, and lines that come from elsewhere are marked (0012, D18). */
  message: string
}

export interface ValidationResult {
  slug: string
  checks: CheckResult[]
  allPassed: boolean
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function parseMd(content: string): { fmRaw: string; body: string } | null {
  const m = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) return null
  return { fmRaw: m[1], body: m[2] }
}

const BACKEND_EXT_MAP: Record<BackendType, { ext: string; lang: string }> = {
  flask: { ext: '.py', lang: 'Python' },
  fastapi: { ext: '.py', lang: 'Python' },
  php: { ext: '.php', lang: 'PHP' },
}

// ─── YAML parsing for validate's messages (D129) ───────────────────────────────────────────

const YAML_OPTIONS = { schema: 'core', merge: false, uniqueKeys: true, resolveKnownTags: false, logLevel: 'error' } as const

const NON_SCALAR_KEY_TEXT = 'a mapping key is not a scalar'

type YamlOutcome = { ok: true; value: unknown } | { ok: false; message: string }

/** `yaml`'s parse of `src` with the declaration reader's options (D129), reporting the first
 *  problem's text instead of the reader's bare reason. */
export function parseYamlStrict(src: string): YamlOutcome {
  const doc = parseDocument(src, YAML_OPTIONS)
  const first = doc.errors[0] ?? doc.warnings[0]
  if (first) return { ok: false, message: first.message }
  let nonScalarKey = false
  visit(doc, {
    Pair(_, pair: Pair) {
      if (!isScalar(pair.key)) {
        nonScalarKey = true
        return visit.BREAK
      }
    },
  })
  if (nonScalarKey) return { ok: false, message: NON_SCALAR_KEY_TEXT }
  try {
    return { ok: true, value: doc.toJS({ maxAliasCount: 100 }) }
  } catch (err) {
    return { ok: false, message: (err as Error).message }
  }
}

function declarationFailureMessage(reason: DeclarationReason, slug: string, path: string): string {
  switch (reason) {
    case 'absent':
      return plainForm(`platform/challenge/${slug}/challenge.yaml not found`)
    case 'not-a-mapping':
      return 'challenge.yaml is not a YAML mapping'
    case 'multi-document':
      return 'challenge.yaml holds more than one YAML document'
    case 'invalid-yaml': {
      let detail = NON_SCALAR_KEY_TEXT
      try {
        const outcome = parseYamlStrict(readFileSync(path, 'utf-8'))
        if (!outcome.ok && outcome.message !== '') detail = outcome.message
      } catch {
        // the reader saw the file a moment ago; keep the fixed text
      }
      return `invalid YAML in challenge.yaml: ${relayedText(detail)}`
    }
  }
}

// ─── Brief checks (D74, VM6-VM9, VM14, VM15) ───────────────────────────────────────────────────

/** One brief's check, by its file; `create:translation` asks the same of the brief it copies. */
export function checkBrief(briefPath: string, locale: string, slug: string): CheckResult {
  const label = `brief (${locale})`
  const rel = `platform/${locale}/challenge/${slug}/index.md`
  const shown = plainForm(rel)
  const fault = openedFileFault(briefPath, rel)
  if (fault !== undefined) return { label, passed: false, message: fault }
  const parsed = parseMd(readFileSync(briefPath, 'utf-8'))
  if (!parsed) return { label, passed: false, message: `${shown}: no YAML frontmatter found` }
  const outcome = parseYamlStrict(parsed.fmRaw)
  if (!outcome.ok) return { label, passed: false, message: `${shown}: invalid YAML: ${relayedText(outcome.message)}` }
  if (outcome.value !== null && (typeof outcome.value !== 'object' || Array.isArray(outcome.value))) {
    return { label, passed: false, message: `${shown}: invalid YAML: the frontmatter is not a mapping` }
  }
  const frontmatter = (outcome.value ?? {}) as Record<string, unknown>
  const extra = Object.keys(frontmatter).filter((key) => !(BRIEF_KEYS as readonly string[]).includes(key))
  if (extra.length > 0) {
    return {
      label,
      passed: false,
      message: plainForm(`${rel} carries key(s) ${extra.join(', ')} that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/${slug}/challenge.yaml`),
    }
  }
  try {
    validateChallengeBrief(frontmatter)
  } catch (err) {
    return { label, passed: false, message: `${shown}: ${(err as Error).message}` }
  }
  return { label, passed: true, message: shown }
}

// ─── The source files and git's answer (0012 D7) ──────────────────────────────────────────────

/** What stands at `path`. `unknown`: it cannot be looked at, which is not "nothing there". */
export function stateOf(path: string): 'absent' | 'link' | 'there' | 'unknown' {
  try {
    const stats = lstatSync(path, { throwIfNoEntry: false })
    return stats === undefined ? 'absent' : stats.isSymbolicLink() ? 'link' : 'there'
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === 'ENOTDIR' ? 'absent' : 'unknown'
  }
}

interface SourceLook {
  /** The links that stand where the challenge's files should, relative to its folder, sorted. */
  links: string[]
  /** The files under `src/`, relative to it: the app, the flag, `.fsignore`, then the rest, sorted. */
  files: string[]
  /** Whether `src/.fsignore` is a link or stands behind one: then it is not read. */
  isIgnoreLinked: boolean
  /** Why `src/.fsignore` must not be opened, where it is no link. */
  ignoreFault?: string
}

export const byCodeUnit = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)

/**
 * Looks for the links before any check opens a file of `src/`, so that none reads or walks through one.
 * `app` and `flag` are the rule's answers: one that it refuses is no source file, but a link on its way is named.
 */
function lookAtSource(baseDir: string, app: SourceRef, flag: SourceRef): SourceLook {
  const srcDir = join(baseDir, 'src')
  if (stateOf(srcDir) === 'link') return { links: ['src'], files: [], isIgnoreLinked: true }

  const links = new Set<string>()
  const named: string[] = []
  for (const ref of [app, flag]) {
    if (ref.state === 'file') named.push(ref.name)
    else if (ref.state === 'refused' && ref.link !== undefined) links.add(ref.link)
  }
  const ignorePath = join(srcDir, '.fsignore')
  const ignoreState = stateOf(ignorePath)
  if (ignoreState === 'link') links.add('src/.fsignore')
  else if (ignoreState !== 'absent') named.push('.fsignore')

  const ignoreFault = ignoreState === 'link' ? undefined : openedFileFault(ignorePath, 'src/.fsignore')
  let isExcluded: ReturnType<typeof parseFsIgnore> | undefined
  if (named.includes('.fsignore') && ignoreFault === undefined) {
    try {
      isExcluded = parseFsIgnore(readFileSync(ignorePath, 'utf-8'))
    } catch {
      // Its own check says so; the built-in exclusions stay.
    }
  }
  const scan = scanSourceFiles(srcDir, isExcluded)
  for (const link of scan.links) links.add(`src/${link}`)
  return {
    links: [...links].sort(byCodeUnit),
    files: [...new Set([...named, ...scan.files.sort(byCodeUnit)])],
    isIgnoreLinked: ignoreState === 'link',
    ignoreFault,
  }
}

/** One link as GI4 names it. `path` is relative to the challenge's folder, or `platform/…` for a folder of its. */
const linkText = (path: string): string =>
  `${plainForm(path)} is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there`

/** The folder of a challenge in the declaration tree or a locale's, and every folder above it in the range, from the top. */
function foldersDownTo(tree: string, slug: string): string[] {
  const parts = `${tree}/${slug}`.split('/')
  return parts.map((_, i) => parts.slice(0, i + 1).join('/'))
}

/**
 * The folders of the challenge that are links (0012, TQ11), and those above them in the range (N50): on the way to the
 * declaration, and to a listed locale's brief, the first one. The range's own root and what is above it are not looked at.
 * `known` are paths the caller knows to be links although the disk may show a file there.
 */
function linkedFolders(root: string, slug: string, known: readonly string[]): string[] {
  const isLink = (folder: string): boolean => known.includes(folder) || stateOf(join(root, folder)) === 'link'
  const first = ['platform/challenge', ...LOCALES.map((locale) => `platform/${locale}/challenge`)].map((tree) => foldersDownTo(tree, slug).find(isLink))
  return [...new Set(first.filter((folder) => folder !== undefined))].sort(byCodeUnit)
}

/**
 * Whether the declaration stands behind a link: a folder on the way to it from the range's root, or `challenge.yaml`
 * itself. Asked before whether the file is there, because `existsSync` looks through the link.
 */
export function isDeclarationLinked(root: string, slug: string): boolean {
  const folders = foldersDownTo('platform/challenge', slug)
  return [...folders, `platform/challenge/${slug}/challenge.yaml`].some((path) => stateOf(join(root, path)) === 'link')
}

/** GI4 names at most this many paths, links and ignored files together. */
const NAMED_PATHS = 10

/** The check `git` (GI4), from the links and git's answer about the other source files. */
function gitCheck(links: readonly string[], answer: GitAnswer): CheckResult {
  const label = 'git'
  if (links.length === 0 && answer.state === 'clear') return { label, passed: true, message: 'git ignores none of its files' }
  if (links.length === 0 && answer.state === 'not checked') return { label, passed: true, message: `not checked: ${answer.reason}` }

  const ignored = answer.state === 'ignored' ? answer.ignored : []
  const namedLinks = links.slice(0, NAMED_PATHS)
  const namedFiles = ignored.slice(0, NAMED_PATHS - namedLinks.length)
  const parts = namedLinks.map(linkText)
  if (namedFiles.length > 0) parts.push(`git ignores ${namedFiles.map(ignoredText).join('; ')}`)
  const more = links.length + ignored.length - namedLinks.length - namedFiles.length
  if (more > 0) parts.push(`and ${more} more`)
  let message = parts.join('; ')

  if (answer.state === 'ignored') {
    const outer = ignored.some((x) => x.owner === 'outer')
    const global = ignored.find((x) => x.owner === 'global')
    const change = outer
      ? 'change the rule in the repository above, or make this folder a repository of its own (git init)'
      : global !== undefined ? `change the rule in ${plainForm(global.source)}` : 'change the rule'
    message +=
      '. Files git ignores are not in a commit, so the published site is built without them: rename the challenge, ' +
      `${change}, or, for a file under src/ the challenge does not need, name it in src/.fsignore`
    if (outer) message += '. git init settles only the rules from above: check again afterwards'
  }
  if (answer.state === 'failed') {
    message += `${message === '' ? '' : '; '}git could not say whether it ignores them: ${relayedText(answer.text)}`
    if (answer.foreign) message += `\n${NOT_THIS_RANGES}`
  }
  return { label, passed: false, message }
}

// ─── Core validation function ───────────────────────────────────────────────

/**
 * Validate a single challenge by its slug under `root`.
 *
 * @param root  The repository root (the directory holding `platform/`)
 * @param slug  The challenge's slug
 * @param primaryLocale  The primary locale P, when the caller has already read it (the hook reads it
 *                      from the index, D122); omitted, it is read from `range.json` in `root`
 * @param git   Asks git which files it ignores; `askGit` unless a test replaces it
 * @param indexLinks  Paths under `platform/` that git's index holds as links, from the hook: where `core.symlinks` is
 *                    false the disk has a regular file there
 * @returns     Validation result with individual check outcomes
 */
export function validateChallenge(
  root: string,
  slug: string,
  primaryLocale?: Locale,
  git: AskGit = askGit,
  indexLinks: readonly string[] = [],
): ValidationResult {
  const baseDir = join(root, 'platform', 'challenge', slug)
  const checks: CheckResult[] = []

  // ── Check 0: the name (0012 D3) ─────────────────────────────────────────
  // A reserved name ends it here (D4): nothing of such a challenge is read, a link in its place included.
  const nameFault = challengeNameFault(slug)
  if (nameFault === 'reserved') {
    checks.push({ label: 'name', passed: false, message: reservedNameText(slug) + renameText(slug) })
    return { slug, checks, allPassed: false }
  }
  checks.push(
    nameFault === undefined
      ? { label: 'name', passed: true, message: slug }
      : {
          label: 'name',
          passed: false,
          message: `${quotedForm(slug)} is not a valid slug: lowercase letters, digits and hyphens only, and no hyphen at either end`,
        },
  )

  // A declaration behind a link is not read, so the links are all that can be said (0012 D7, TQ11).
  const folderLinks = linkedFolders(root, slug, indexLinks)
  const isFolderLinked = foldersDownTo('platform/challenge', slug).some((folder) => folderLinks.includes(folder))
  if (isFolderLinked || isDeclarationLinked(root, slug)) {
    const links = isFolderLinked ? folderLinks : ['challenge.yaml', ...folderLinks]
    checks.push(gitCheck(links, { state: 'clear' }))
    return { slug, checks, allPassed: false }
  }

  // ── Check 1: the declaration is read ────────────────────────────────────
  const declarationFault = openedFileFault(join(baseDir, 'challenge.yaml'), 'challenge.yaml')
  if (declarationFault !== undefined) {
    checks.push({ label: 'declaration', passed: false, message: declarationFault })
    return { slug, checks, allPassed: false }
  }
  const declaration = readChallengeDeclaration(root, slug)
  if (!declaration.ok) {
    checks.push({ label: 'declaration', passed: false, message: declarationFailureMessage(declaration.reason, slug, declaration.path) })
    return { slug, checks, allPassed: false }
  }
  let fm: Record<string, unknown>
  try {
    validateChallengeDeclaration(declaration.value)
    fm = declaration.value
  } catch (err) {
    // The reader's own sentences are one line, escaped. The system's, of a value that holds itself, names the keys on the
    // way, which are the file's (0012 E19).
    checks.push({ label: 'declaration', passed: false, message: relayedText((err as Error).message) })
    return { slug, checks, allPassed: false }
  }
  checks.push({ label: 'declaration', passed: true, message: 'valid challenge.yaml with required keys' })

  // ── Check 2b: Challenge number present and shaped ───────────────────────
  // The number (from challenge.yaml) is what a printed handout names, so it is checked on
  // every challenge rather than only on the ones a redirect rule happens to cover.
  // Uniqueness across challenges is not visible from a single declaration; it runs once
  // over the whole tree in main().
  const numberValue = fm.number
  if (isChallengeNumber(numberValue)) {
    checks.push({ label: 'number', passed: true, message: `number ${numberValue}` })
  } else if (numberValue === undefined) {
    checks.push({
      label: 'number',
      passed: false,
      message: 'no `number` in challenge.yaml; assign one greater than every number ever assigned',
    })
  } else {
    checks.push({
      label: 'number',
      passed: false,
      message: `number ${quotedForm(numberValue)} is not an integer greater than zero`,
    })
  }

  const backend = fm.backend as BackendType
  const app = fm.app as string
  const srcDir = join(baseDir, 'src')
  const files = declaredFiles(fm, srcDir)
  const source = lookAtSource(baseDir, files.app.at, files.flag.at)

  // ── Check 3: Backend matches app file type ──────────────────────────────
  const expected = BACKEND_EXT_MAP[backend]
  if (expected && app.endsWith(expected.ext)) {
    checks.push({
      label: 'backend',
      passed: true,
      message: `${backend} \u2192 ${plainForm(app)} (${expected.lang})`,
    })
  } else if (expected) {
    checks.push({
      label: 'backend',
      passed: false,
      message: `${backend} expects ${expected.ext} file, got ${plainForm(app)}`,
    })
  }

  // ── Checks 4 and 5: the app and the flag are files of src/ (0012 N49) ───
  const refCheck = (label: string, { ref, at }: DeclaredFile): CheckResult => {
    if (at.state === 'refused') return { label, passed: false, message: at.reason }
    return at.state === 'file' ? { label, passed: true, message: plainForm(`src/${ref} exists`) } : { label, passed: false, message: plainForm(`src/${ref} not found`) }
  }
  checks.push(refCheck('app', files.app), refCheck('flag', files.flag))

  // ── Check 5b: Flag content is long enough to redact by value ────────────
  // The white-box build replaces every occurrence of the flag's trimmed content in the
  // displayed source. Below MIN_FLAG_LENGTH that replace is as likely to hit ordinary
  // identifiers as the flag, and the build refuses; this check says so before the build.
  // Applied to every challenge, white-box or not, so a flag stays usable if the
  // challenge is later switched to white-box.
  if (files.flag.at.state === 'file') {
    const flagValue = readFileSync(files.flag.at.path, 'utf-8').trim()
    const flagLength = flagValue.length
    if (flagLength >= MIN_FLAG_LENGTH) {
      checks.push({ label: 'flag-length', passed: true, message: `flag is ${flagLength} characters` })
    } else {
      checks.push({
        label: 'flag-length',
        passed: false,
        message: `flag is ${flagLength} characters; must be at least ${MIN_FLAG_LENGTH} so the white-box display copy can redact it by value`,
      })
    }
    // ── Check 5c: Flag is FLAG{...}/CTF{...} shaped ────────────────────────
    // Length alone lets `return request` through, and that string occurs in source. The
    // shape is what keeps the value criterion's substring replace off ordinary code.
    if (FLAG_VALUE_SHAPE.test(flagValue)) {
      checks.push({ label: 'flag-shape', passed: true, message: 'flag is FLAG{...}/CTF{...} shaped' })
    } else {
      checks.push({
        label: 'flag-shape',
        passed: false,
        message: 'flag is not FLAG{...} or CTF{...} shaped (one token, no braces or whitespace in the body); the white-box display copy cannot redact it by value',
      })
    }
  }

  // ── Check 6: tools values valid ─────────────────────────────────────────
  if (fm.tools !== undefined) {
    const tools = fm.tools as string[]
    const invalid = tools.filter((t) => !(VALID_TOOLS as readonly string[]).includes(t))
    if (invalid.length > 0) {
      checks.push({
        label: 'tools',
        passed: false,
        message: `invalid tool(s): ${plainForm(invalid.join(', '))}`,
      })
    } else {
      // Show the tabs that actually render, so the injected browser is visible.
      // Word it the same way challenge:analyze does — the two must not drift.
      const rendered = VALID_TOOLS.filter((t) => t === 'browser' || tools.includes(t))
      checks.push({
        label: 'tools',
        passed: true,
        message: rendered.length === VALID_TOOLS.length ? 'all enabled' : `[${rendered.join(', ')}]`,
      })
    }
  } else {
    checks.push({
      label: 'tools',
      passed: true,
      message: 'not specified (default: browser, network, repeater, code)',
    })
  }

  // ── Check 7: .fsignore parseable ────────────────────────────────────────
  // One that is a link, or behind one, is not read, and nothing is said of it here.
  const fsIgnorePath = join(srcDir, '.fsignore')
  if (source.isIgnoreLinked) {
    // the check `git` names the link
  } else if (source.ignoreFault !== undefined) {
    checks.push({ label: '.fsignore', passed: false, message: source.ignoreFault })
  } else if (existsSync(fsIgnorePath)) {
    try {
      const content = readFileSync(fsIgnorePath, 'utf-8')
      parseFsIgnore(content)
      checks.push({ label: '.fsignore', passed: true, message: 'valid and parseable' })
    } catch (err) {
      checks.push({
        label: '.fsignore',
        passed: false,
        message: `parse error: ${plainForm((err as Error).message)}`,
      })
    }
  } else {
    checks.push({ label: '.fsignore', passed: true, message: 'not present (using defaults)' })
  }

  // ── Check 8: the challenge directory holds only src/ and challenge.yaml (D117) ──
  const stray = readdirSync(baseDir)
    .filter((name) => name !== 'src' && name !== 'challenge.yaml' && !name.startsWith('.'))
    .sort()
  if (stray.length > 0) {
    checks.push({
      label: 'structure',
      passed: false,
      message: plainForm(`platform/challenge/${slug}/ holds ${stray.join(', ')}; a challenge directory holds only src/ and challenge.yaml`),
    })
  } else {
    checks.push({ label: 'structure', passed: true, message: 'only src/ and challenge.yaml' })
  }

  // ── Check 8b: git (0012 D7) ─────────────────────────────────────────────
  // A brief behind a linked folder is not looked at: git cannot answer for it, and the folder is named.
  const isLinkedFolder = (locale: Locale): boolean => foldersDownTo(`platform/${locale}/challenge`, slug).some((folder) => folderLinks.includes(folder))
  const briefs = LOCALES.filter((locale) => !isLinkedFolder(locale))
    .map((locale) => `platform/${locale}/challenge/${slug}/index.md`)
    .filter((rel) => existsSync(join(root, rel)))
  const asked = [`platform/challenge/${slug}/challenge.yaml`, ...briefs, ...source.files.map((rel) => `platform/challenge/${slug}/src/${rel}`)]
  checks.push(gitCheck([...folderLinks, ...source.links], git(root, asked)))

  // ── Check 9: the briefs, primary locale first ───────────────────────────
  const primary = primaryLocale ?? readPrimaryLocale(join(root, 'range.json'))
  for (const locale of [primary, ...LOCALES.filter((l) => l !== primary)]) {
    if (isLinkedFolder(locale)) continue // the check `git` names it
    const briefPath = join(root, 'platform', locale, 'challenge', slug, 'index.md')
    // One that cannot be checked is not "not found"; `existsSync` would say so of a link to itself.
    if (existsSync(briefPath) || openedFileFault(briefPath, briefPath) !== undefined) {
      checks.push(checkBrief(briefPath, locale, slug))
    } else if (locale === primary) {
      checks.push({
        label: `brief (${locale})`,
        passed: false,
        message: `${plainForm(`platform/${locale}/challenge/${slug}/index.md`)} not found; every challenge has a brief in the primary locale (${locale})`,
      })
    }
  }

  const allPassed = checks.every((c) => c.passed)
  return { slug, checks, allPassed }
}

// ─── Discovery ──────────────────────────────────────────────────────────────

/**
 * Discover every challenge slug: each directory under `platform/challenge/` together with each
 * directory under a listed locale's `platform/<locale>/challenge/` (D86), so a brief without a
 * declaration and a declaration without a brief are both reported. A link counts under a reserved
 * name only (0012 D4), and is not followed.
 *
 * @param root    The repository root
 * @param target  Optional slug to filter to a single challenge
 * @returns       Sorted, de-duplicated slugs
 */
export function discoverChallenges(root: string, target?: string): string[] {
  const slugs = new Set<string>(challengeFolderNames(join(root, 'platform', 'challenge')))
  for (const locale of LOCALES) {
    // D127: a brief is a folder's index.md; any other entry there makes no slug.
    for (const name of challengeFolderNames(join(root, 'platform', locale, 'challenge'), 'index.md')) slugs.add(name)
  }
  return [...slugs].filter((slug) => !target || slug === target).sort()
}

// ─── CLI output ─────────────────────────────────────────────────────────────

function printResult(result: ValidationResult): void {
  console.log(`Validating: ${plainForm(result.slug)}`)
  for (const check of result.checks) {
    const icon = check.passed ? '\u2713' : '\u2717'
    console.log(`  ${icon} ${check.label}: ${check.message}`)
  }
  if (result.allPassed) {
    console.log('  All checks passed.')
  } else {
    console.log('  Some checks FAILED.')
  }
  console.log()
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const target = args.find((a) => !a.startsWith('-'))

  const __filename = fileURLToPath(import.meta.url)
  const __dirname = dirname(__filename)
  const root = resolve(__dirname, '..')

  // D19, D123: range.json is read first; a fault in it, or in the layout, stops the command before
  // anything is validated, with the error's own text (no class name, no stack).
  try {
    const primary = readPrimaryLocale(join(root, 'range.json'))
    // D19: then the layout check, so a legacy-layout page is named before any challenge is.
    checkSourceLayout(join(root, 'platform'), primary)
  } catch (err) {
    if (err instanceof SiteLayoutError) {
      console.error(err.message)
      process.exit(1)
    }
    throw err
  }

  const slugs = discoverChallenges(root, target)

  if (slugs.length === 0) {
    console.error(target ? `Challenge not found: ${plainForm(target)}` : 'No challenge files found')
    process.exit(1)
  }

  let allPassed = true
  for (const slug of slugs) {
    const result = validateChallenge(root, slug)
    printResult(result)
    if (!result.allPassed) allPassed = false
  }

  // ── Tree-wide numbering ─────────────────────────────────────────────────
  // Runs on a full validation only. Filtered to one challenge, the collected
  // set is one page and both cross-challenge checks would pass vacuously —
  // a green that says nothing.
  if (!target) {
    console.log('Validating: challenge numbering')
    // Of a declaration that was not read its own check has said why; that it has no number is not known.
    const numbering = checkChallengeNumbers(collectChallengeNumbers(root).filter((entry) => !entry.isUnread))
    for (const check of numbering) {
      console.log(`  ${check.passed ? '\u2713' : '\u2717'} ${check.label}: ${check.message}`)
    }
    if (numbering.every((c) => c.passed)) {
      console.log('  All checks passed.')
    } else {
      console.log('  Some checks FAILED.')
      allPassed = false
    }
    console.log()
  }

  process.exit(allPassed ? 0 : 1)
}

// Only run main when executed directly (not when imported for testing)
const isDirectRun = process.argv[1] && (
  process.argv[1].endsWith('challenge-validate.ts') ||
  process.argv[1].endsWith('challenge-validate.js')
)
if (isDirectRun) {
  main().catch((err) => { console.error(errorText(err)); process.exit(1) })
}
