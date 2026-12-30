/**
 * challenge-numbers.ts
 *
 * A challenge's number: how it is read out of the tree, what makes one valid,
 * and what the next one is.
 *
 * The number is the identifier a printed handout names. A slug is what a
 * challenge is *called* and follows a rename; the number is what it *is* and
 * does not. Everything here exists to keep that promise: the number is written
 * down in the challenge's declaration, `challenge.yaml` (D62), never derived from an ordering, and never reused.
 *
 * Beside it stand the two ways of asking which challenges there are, which the generator, validation and the
 * hook share: by the folders on disk (`challengeFolderNames`) and by git's index (`indexPaths`,
 * and `indexLinks` for the links in it).
 */

import { readFileSync, readdirSync, existsSync, lstatSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { parse as parseYaml } from 'yaml'
import {
  NUMBER_PAD_WIDTH,
  isChallengeNumber,
  padChallengeNumber,
} from '../.vitepress/challenge/shortLink.ts'
import { challengeNameFault } from '../.vitepress/challenge/challengeName.ts'
import { plainForm, quotedForm } from '../.vitepress/layout-error.ts'

// Re-exported so callers walking the tree get the number helpers from one
// import. The definitions live in `.vitepress/challenge/` because the site
// needs them too and cannot import anything that touches `node:fs`.
export { NUMBER_PAD_WIDTH, isChallengeNumber, padChallengeNumber }

/** Where a live challenge's declaration lives: `platform/challenge/<slug>/challenge.yaml`. */
const LIVE_TREE: string[] = ['platform', 'challenge']

/**
 * Retired challenges. They are not validated, but their numbers stay reserved (D63): a retired
 * folder holds a declaration, a legacy `index.md` page from before the split layout, or both.
 */
export const RETIRED_TREE: string[] = ['.archive', 'challenge']

export interface ChallengeNumberEntry {
  slug: string
  /** Whatever the declaration carried, unvalidated — `undefined` when the key is absent or the file unreadable. */
  value: unknown
  /** The declaration was not read, so nothing is known of its number. */
  isUnread?: true
  /** Repo-relative path of the declaration the value came from, for error messages. */
  path: string
}

export interface NumberCheckResult {
  label: string
  passed: boolean
  message: string
}

/**
 * Every path `git ls-files -z -- platform/` lists in `root`'s repository, read once. git runs in
 * `root` with the caller's environment, so inside a hook it reads the index git handed it.
 * Here, not in the generator, because the hook's validation asks it too (0012, TQ9).
 */
export function indexPaths(root: string): string[] {
  const out = execFileSync('git', ['ls-files', '-z', '--', 'platform/'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return out.split('\0').filter((p) => p !== '')
}

/**
 * The paths under `platform/` that git's index holds as symbolic links (mode 120000). The index is asked, not the
 * disk: where `core.symlinks` is false, as is common on Windows, the disk has a regular file there.
 */
export function indexLinks(root: string): string[] {
  const out = execFileSync('git', ['ls-files', '-s', '-z', '--', 'platform/'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return out.split('\0').filter((record) => record.startsWith('120000 ')).map((record) => record.slice(record.indexOf('\t') + 1))
}

/** The `number` of one challenge declaration (`challenge.yaml`), unvalidated. */
export function readChallengeNumber(yamlPath: string): unknown {
  return numberIn(textOf(yamlPath))
}

/** The text of a declaration; undefined when it is no regular file, which is asked first because reading a FIFO waits (0012 N51), or cannot be read. */
function textOf(yamlPath: string): string | undefined {
  try {
    return statSync(yamlPath).isFile() ? readFileSync(yamlPath, 'utf-8') : undefined
  } catch {
    return undefined
  }
}

/** The `number` in a declaration's text. A malformed one carries none; the number fault names the file. */
function numberIn(text: string | undefined): unknown {
  let doc: unknown
  try {
    doc = parseYaml(text ?? '', { logLevel: 'error' })
  } catch {
    return undefined
  }
  if (typeof doc !== 'object' || doc === null) return undefined
  return (doc as Record<string, unknown>).number
}

/**
 * The `number` frontmatter value of an old-layout retired page, the legacy read of D63: the move
 * to the split layout does not touch `.archive/`, so a page there still carries its number in
 * frontmatter. That is why this read stays (D63).
 */
function readLegacyRetiredNumber(mdPath: string): unknown {
  const raw = readFileSync(mdPath, 'utf-8')
  const m = raw.match(/^---\n([\s\S]*?)\n---/)
  if (!m) return undefined
  let fm: unknown
  try {
    fm = parseYaml(m[1], { logLevel: 'error' })
  } catch {
    return undefined
  }
  if (typeof fm !== 'object' || fm === null) return undefined
  return (fm as Record<string, unknown>).number
}

/**
 * The names of the challenge folders directly under `dir`, those that hold `file` when it is given.
 * A link to a folder is no challenge folder, except under a reserved name (0012 D4): the layout check
 * does not look at such a name, so a link there counts, whatever is behind it, and the name is refused.
 */
export function challengeFolderNames(dir: string, file?: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => {
      const reserved = isReserved(d.name)
      if (reserved && d.isSymbolicLink()) return true
      if (!d.isDirectory()) return false
      if (file === undefined) return true
      const path = join(dir, d.name, file)
      return reserved ? isThere(path) : existsSync(path)
    })
    .map((d) => d.name)
}

const isReserved = (name: string): boolean => challengeNameFault(name) === 'reserved'

/** Whether anything is at `path`, a dangling link and what cannot be looked at included. */
function isThere(path: string): boolean {
  try {
    return lstatSync(path, { throwIfNoEntry: false }) !== undefined
  } catch {
    return true
  }
}

/** The challenge directories under one tree that hold `file`, in directory order. */
function slugsUnder(dir: string, file: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .filter((d) => existsSync(join(dir, d.name, file)))
    .map((d) => d.name)
    .sort()
}

/**
 * The `number` of a challenge with a reserved name (0012 D4), or no entry: its declaration must be a regular
 * file, not a link, that can be read and parsed. Its folder is a real one: `slugsUnder` takes no link.
 */
function lentNumber(yamlPath: string): [value: unknown] | [] {
  try {
    if (!lstatSync(yamlPath).isFile()) return []
    const doc: unknown = parseYaml(readFileSync(yamlPath, 'utf-8'), { logLevel: 'error' })
    return [typeof doc === 'object' && doc !== null ? (doc as Record<string, unknown>).number : undefined]
  } catch {
    return []
  }
}

/**
 * Every live challenge's number: one entry per declaration file. Briefs are not read. A challenge with
 * a reserved name is refused everywhere, but its number counts, so that no new challenge takes it before
 * the rename; where its declaration cannot lend one it is left out, and not reported as without a number.
 */
export function collectChallengeNumbers(root: string): ChallengeNumberEntry[] {
  const dir = join(root, ...LIVE_TREE)
  return slugsUnder(dir, 'challenge.yaml').flatMap((slug) => {
    const yamlPath = join(dir, slug, 'challenge.yaml')
    const path = [...LIVE_TREE, slug, 'challenge.yaml'].join('/')
    if (isReserved(slug)) return lentNumber(yamlPath).map((value) => ({ slug, value, path }))
    const text = textOf(yamlPath)
    return [{ slug, value: numberIn(text), ...(text === undefined ? { isUnread: true as const } : {}), path }]
  })
}

/**
 * The numbering faults, checked over a whole tree: presence and shape per
 * declaration, and uniqueness, which no single declaration shows, which is why
 * this takes the collected set rather than one path.
 */
export function checkChallengeNumbers(entries: ChallengeNumberEntry[]): NumberCheckResult[] {
  const results: NumberCheckResult[] = []

  // ── Presence and shape, one message per offending declaration ──────────────────
  const malformed = entries.filter((e) => !isChallengeNumber(e.value))
  if (malformed.length === 0) {
    results.push({ label: 'number', passed: true, message: `${entries.length} declaration(s) carry an integer number` })
  } else {
    for (const e of malformed) {
      const what = e.value === undefined
        ? 'has no `number` in its declaration'
        : `has number ${quotedForm(e.value)}, which is not an integer greater than zero`
      results.push({ label: 'number', passed: false, message: `${plainForm(e.slug)} (${plainForm(e.path)}) ${what}` })
    }
  }

  const bySlug = new Map<string, ChallengeNumberEntry[]>()
  for (const e of entries) {
    const list = bySlug.get(e.slug) ?? []
    list.push(e)
    bySlug.set(e.slug, list)
  }

  // ── Uniqueness across challenges ────────────────────────────────────────
  // Grouped by slug first: one challenge holds one number, however many entries name it.
  const slugOf = new Map<number, string[]>()
  for (const [slug, list] of bySlug) {
    const value = list.find((e) => isChallengeNumber(e.value))?.value
    if (!isChallengeNumber(value)) continue
    const holders = slugOf.get(value) ?? []
    holders.push(slug)
    slugOf.set(value, holders)
  }
  const duplicated = [...slugOf.entries()].filter(([, holders]) => holders.length > 1)
  if (duplicated.length === 0) {
    results.push({ label: 'number-unique', passed: true, message: 'every challenge number is held by one challenge' })
  } else {
    for (const [value, holders] of duplicated) {
      results.push({
        label: 'number-unique',
        passed: false,
        message: `number ${value} is held by more than one challenge: ${plainForm(holders.sort().join(', '))}`,
      })
    }
  }

  return results
}

/**
 * The number to assign to the next challenge: one greater than every number
 * ever assigned, retired challenges included.
 *
 * Retired numbers stay in range on purpose (D63: a retired folder's declaration and its legacy
 * page both count). Reissuing one would send a link
 * already printed on a handout to a different challenge — the exact failure
 * numbering exists to prevent.
 */
export function nextChallengeNumber(root: string): number {
  const live = collectChallengeNumbers(root)
  const retiredDir = join(root, ...RETIRED_TREE)
  // A retired folder counts both shapes it can hold: a declaration and a legacy page.
  const retired: unknown[] = [
    ...slugsUnder(retiredDir, 'challenge.yaml').map((slug) =>
      readChallengeNumber(join(retiredDir, slug, 'challenge.yaml')),
    ),
    ...slugsUnder(retiredDir, 'index.md').map((slug) =>
      readLegacyRetiredNumber(join(retiredDir, slug, 'index.md')),
    ),
  ]
  const assigned = [...live.map((e) => e.value), ...retired].filter(isChallengeNumber)
  return assigned.length === 0 ? 1 : Math.max(...assigned) + 1
}
