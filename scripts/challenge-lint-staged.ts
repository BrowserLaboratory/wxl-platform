/**
 * challenge-lint-staged.ts
 *
 * Called by scripts/pre-commit.sh with the staged paths under the challenge trees that its ACMRD
 * filter selects, and the type changes under platform/challenge/ (0012 D7). Those under platform/challenge/
 * (the declaration tree) and platform/<L>/challenge/<slug>/index.md for each listed locale L
 * (the briefs) name a challenge; so does a folder of either tree that is itself a link in the index. Derives the affected slugs, runs the full validator
 * (challenge-validate.ts) and analyzer (challenge-analyze.ts) on each, and exits with code 1
 * when validation or the analysis finds a problem (blocking the commit). A hint of the analysis is printed
 * and blocks nothing; `challenge:verify` prints the same ones and judges the same way (0012 D22). The primary locale is read from the index's
 * range.json, not the working tree (D122); an unusable one ends the run with its PL line.
 *
 * Usage (from scripts/pre-commit.sh), from the repository root:
 *   node --experimental-strip-types scripts/challenge-lint-staged.ts <file1> <file2> ...
 */

import { join } from 'node:path'
import { existsSync } from 'node:fs'
import {
  discoverChallenges,
  validateChallenge as analyzeValidate,
  analyzeChallenge,
} from './challenge-analyze.ts'
import { isDeclarationLinked, validateChallenge as fullValidate } from './challenge-validate.ts'
import { askGit, type AskGit } from './ask-git.ts'
import { indexLinks, indexPaths } from './challenge-numbers.ts'
import { challengeNameFault } from '../.vitepress/challenge/challengeName.ts'
import { LOCALES } from '../.vitepress/locales.ts'
import { errorText, plainForm, SiteLayoutError } from '../.vitepress/layout-error.ts'
import { readIndexPrimaryLocale } from '../.vitepress/primary-locale.ts'

// ─── Slug derivation ────────────────────────────────────────────────────────

/**
 * Extract unique challenge slugs from a list of file paths (Y88, D122).
 *
 * Supports:
 *   - Declaration tree: platform/challenge/<slug>/...      -> slug
 *   - Brief:            platform/<L>/challenge/<slug>/index.md -> slug, for L in `locales` only (D127)
 *
 * Paths are matched anchored on a path segment, after backslash normalisation. Anything else
 * (an unlisted locale, a flat platform/challenge/<slug>.md, a guide page) is ignored.
 */
export function deriveSlugs(filePaths: string[], locales: readonly string[]): string[] {
  const slugs = new Set<string>()
  const escaped = locales.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const declaration = /(?:^|\/)platform\/challenge\/([^/]+)\/./
  const brief = new RegExp(`(?:^|/)platform/(?:${escaped.join('|')})/challenge/([^/]+)/index\\.md$`)

  for (const filePath of filePaths) {
    const normalised = filePath.replace(/\\/g, '/')
    const match = declaration.exec(normalised) ?? (locales.length > 0 ? brief.exec(normalised) : null)
    if (match) slugs.add(match[1])
  }

  return [...slugs]
}

/** The challenge whose own folder `path` is, in the declaration tree or a listed locale's; undefined for any other path. */
function folderSlug(path: string): string | undefined {
  const parts = path.split('/')
  if (parts[0] !== 'platform') return undefined
  if (parts.length === 3 && parts[1] === 'challenge') return parts[2]
  return parts.length === 4 && parts[2] === 'challenge' && (LOCALES as readonly string[]).includes(parts[1]) ? parts[3] : undefined
}

/**
 * The staged paths that are a challenge's own folder and a link in the index (0012, TQ11). `deriveSlugs` cannot
 * tell them from a file such as `platform/challenge/s.md`; the index's mode can. git is asked only when a staged
 * path has that place. A deleted link is not in the index, so it is none of them.
 */
export function stagedLinkFolders(root: string, staged: readonly string[], links: (root: string) => string[] = indexLinks): string[] {
  const candidates = staged.filter((path) => folderSlug(path) !== undefined)
  if (candidates.length === 0) return []
  const inIndex = new Set(links(root))
  return candidates.filter((path) => inIndex.has(path))
}

// ─── Core validation logic ──────────────────────────────────────────────────

export interface LintStagedResult {
  hasErrors: boolean
  /** Lines ready to print, as those of `hints`: the analysis's in plain form, validation's as it composed them. */
  errors: Array<{ slug: string; messages: string[] }>
  /** What the analysis points out without refusing anything; absent when there is nothing. */
  hints?: Array<{ slug: string; messages: string[] }>
}

/**
 * Whether `paths`, the index's, hold anything of the challenge (0012, TQ9): its folder or a brief, or a
 * link in the place of either folder, which the index lists as one path. The disk is not asked: a file git
 * ignores stays there after the challenge is gone. A retired copy and an unlisted locale do not count.
 */
function isInIndex(slug: string, paths: readonly string[]): boolean {
  const folder = `platform/challenge/${slug}`
  const briefs = LOCALES.flatMap((l) => [`platform/${l}/challenge/${slug}`, `platform/${l}/challenge/${slug}/index.md`])
  return paths.some((path) => path === folder || path.startsWith(`${folder}/`) || briefs.includes(path))
}

/**
 * Run full validation + analysis on a list of challenge slugs.
 *
 * @param root          The repository root (the directory holding `platform/`)
 * @param slugs          Challenge slugs to validate
 * @param paths          The index's paths under `platform/`; read from git unless a test gives them
 * @param git            Asks git which files it ignores; `askGit` unless a test replaces it
 * @param linkFolders    What `stagedLinkFolders` found; their challenges are validated beside `slugs`
 * @returns              Result with hasErrors flag and per-slug error details
 */
export function runLintStaged(
  root: string,
  slugs: string[],
  paths: readonly string[] = indexPaths(root),
  git: AskGit = askGit,
  linkFolders: readonly string[] = [],
): LintStagedResult {
  const challengesDir = join(root, 'platform', 'challenge')
  // D122/D123: P is read once, from the index, before any slug is looked at
  const primary = readIndexPrimaryLocale(root)
  const result: LintStagedResult = { hasErrors: false, errors: [] }

  for (const slug of new Set([...slugs, ...linkFolders.map((path) => folderSlug(path) as string)])) {
    // ── Step 1: Full validation (challenge-validate.ts) ────
    const slugDir = join(challengesDir, slug)
    if (!isInIndex(slug, paths)) {
      // The index holds nothing of it any more: the whole challenge is removed, skip validation
      console.error(`[pre-commit] ⊘ ${plainForm(slug)} (removed)`)
      continue
    }
    // A reserved name goes to validation whatever its folder holds, a missing challenge.yaml included (0012 D4).
    const reserved = challengeNameFault(slug) === 'reserved'
    // Asked before `existsSync`, which looks through a link: one behind a link is validation's to name.
    const isLinked = linkFolders.includes(`platform/challenge/${slug}`) || isDeclarationLinked(root, slug)
    if (!reserved && !isLinked && existsSync(slugDir)) {
      // LS1: the directory exists but holds no challenge.yaml
      if (!existsSync(join(slugDir, 'challenge.yaml'))) {
        result.hasErrors = true
        result.errors.push({ slug, messages: ['incomplete challenge (missing challenge.yaml)'] })
        continue
      }
    }
    // (A brief without a directory goes to validation, which reports it as VM1.)

    const fullResult = fullValidate(root, slug, primary, git, linkFolders)
    const messages = fullResult.checks.filter((c) => !c.passed).map((c) => `${c.label}: ${c.message}`)
    if (messages.length > 0) {
      result.hasErrors = true
      result.errors.push({ slug, messages })
      continue
    }

    // ── Step 2: Analysis (challenge-analyze.ts) ───────────────────────
    const challenges = discoverChallenges(root, primary, slug)
    if (challenges.length === 0) continue

    // The names in these texts are the challenge's own, hence plain form.
    const { problems, hints } = analyzeChallenge(challenges[0])
    if (problems.length > 0) {
      result.hasErrors = true
      result.errors.push({ slug, messages: problems.map(plainForm) })
    }
    if (hints.length > 0) (result.hints ??= []).push({ slug, messages: hints.map(plainForm) })
  }

  return result
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const stagedFiles = process.argv.slice(2)
  // Use cwd — pre-commit hooks always run from the repo root
  const root = process.cwd()
  const linkFolders = stagedLinkFolders(root, stagedFiles)
  const slugs = [...new Set([...deriveSlugs(stagedFiles, LOCALES), ...linkFolders.map((path) => folderSlug(path) as string)])]

  if (slugs.length === 0) {
    process.exit(0)
  }

  let result: LintStagedResult
  try {
    result = runLintStaged(root, slugs, undefined, undefined, linkFolders)
  } catch (err) {
    // An unusable range.json ends the run with its PL line alone (D114, D123)
    if (err instanceof SiteLayoutError) {
      console.error(err.message)
      process.exit(1)
    }
    throw err
  }

  const printHints = (slug: string): void => {
    for (const { messages } of (result.hints ?? []).filter((h) => h.slug === slug)) {
      for (const msg of messages) console.error(`  hint: ${msg}`)
    }
  }

  for (const err of result.errors) {
    console.error(`[pre-commit] ✗ ${plainForm(err.slug)}`)
    for (const msg of err.messages) {
      console.error(`  - ${msg}`)
    }
    printHints(err.slug)
  }

  // Print success for slugs without errors
  const errorSlugs = new Set(result.errors.map((e) => e.slug))
  for (const slug of slugs) {
    if (!errorSlugs.has(slug)) {
      console.error(`[pre-commit] ✓ ${plainForm(slug)}`)
      printHints(slug)
    }
  }

  process.exit(result.hasErrors ? 1 : 0)
}

// Only run main when executed directly
const isDirectRun = process.argv[1] && (
  process.argv[1].endsWith('challenge-lint-staged.ts') ||
  process.argv[1].endsWith('challenge-lint-staged.js')
)
if (isDirectRun) {
  main().catch((err) => { console.error(errorText(err)); process.exit(1) })
}
