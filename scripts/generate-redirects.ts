/**
 * generate-redirects.ts
 *
 * Produces `platform/public/_redirects` from the challenge tree.
 *
 * Usage:
 *   pnpm redirects:generate           # rewrite platform/public/_redirects
 *   node --experimental-strip-types scripts/generate-redirects.ts --staged --root <top level>
 *                                     # print the staged snapshot's file (the pre-commit hook)
 *   node --experimental-strip-types scripts/generate-redirects.ts --describe-untracked <file> --root <top level>
 *                                     # print the hook's W4a/W4b lines for the folders listed in <file>
 *   node --experimental-strip-types scripts/generate-redirects.ts --challenge-trees
 *                                     # print the hook's trigger paths, one per line (internal)
 *   printf '%s\0' <path>... | node --experimental-strip-types scripts/generate-redirects.ts --plain-form
 *                                     # print the paths on stdin in plain form, one per line (internal)
 *   node --experimental-strip-types scripts/generate-redirects.ts --relayed < <file>
 *                                     # print git's text with a mark in front of each line (internal)
 *
 * The file used to be hand-edited. Nothing then kept it in step with the
 * challenge tree, and its contents are a public commitment — the paths in it
 * are printed on handouts. Generating it makes the tree the single source, and
 * `tests/unit/site/redirects-generated.test.ts` fails when the committed file
 * and the tree disagree.
 *
 * Full mode reads the primary locale `P` from `range.json` first (D123), then checks the
 * layout of `platform/` (D19), refuses a `_redirects` that is a link or behind one (spec 0011, D24),
 * then writes the file; `redirectsFor` gives the same text for a given `P` without writing; every challenge's rules follow D58 from
 * its declaration `platform/challenge/<slug>/challenge.yaml` and its briefs
 * `platform/<locale>/challenge/<slug>/index.md`.
 *
 * When `P = zh-TW` the file ends with the old-address section (D154), derived from the top-level
 * pages and folders of pages of `platform/zh-TW/`: `/zh-TW/` to `/`, one static rule per page
 * `<name>.md` other than `index.md`, and one `/zh-TW/<dir>/*` rule per folder that holds a page,
 * sorted by the rule's source in UTF-16 code units. Every target begins with a literal name, never
 * with text from the request, so the section is safe by construction (SR-1). No rule is written
 * for a name outside `^[A-Za-z0-9][A-Za-z0-9._-]*$`, for `c` and `smoke-fixtures`, or for a folder
 * that the page predicate of `.vitepress/source-layout.ts` excludes (a dot-prefixed name,
 * `node_modules`, `dist`). When `P = en` the section is absent.
 *
 * `--staged` is how `scripts/pre-commit.sh` regenerates the file, on every commit that carries a
 * change at a watched path. It decides what exists from the index alone: `git ls-files` for the
 * paths (`indexTrees`) and the index's `range.json` for `P` (`readIndexPrimaryLocale`, D67, D114).
 * The working tree, in which the hook has put the staged snapshot under `platform/`, supplies only
 * the declaration contents; ignored directories stay on disk, so a file counts only when git's index
 * lists it. The old-address section's entries are the index's paths under `platform/zh-TW/`, never
 * the tree's. First, a link in the index at a folder above the challenges stops it with PL-E07, in the build's
 * words (0012 N50). Then the briefs the index holds are checked (`briefFaults`, D64): a fault prints one
 * `[pre-commit] ✗ …` line each (W6a-W6d) and the remedy once (W6r) to stderr, exits 1 and writes
 * nothing to stdout. Otherwise the file goes to stdout; the hook writes and stages it only once
 * generation succeeded.
 *
 * `--describe-untracked <file>` words the hook's W4a and W4b for the untracked folders the hook
 * listed in <file> (NUL separated); `--challenge-trees` lists the paths the hook watches. `--plain-form`
 * escapes paths for the hook's messages (0012 R10): each ends with a NUL, a last one without it counts too.
 * Where one is not UTF-8 its line is empty and the call fails at its end. `--relayed` marks and escapes git's text for
 * the hook (0012 X25). Both read neither `range.json` nor the index, which may be gone when the hook puts things back.
 */

import { writeFileSync, existsSync, lstatSync, statSync, readdirSync, readFileSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import {
  challengeFolderNames,
  collectChallengeNumbers,
  checkChallengeNumbers,
  indexLinks,
  indexPaths,
  padChallengeNumber,
  isChallengeNumber,
} from './challenge-numbers.ts'
import { challengePagePath, SLUG_GRAMMAR } from '../.vitepress/challenge/shortLink.ts'
import { challengeNameFault, renameText, reservedNameText } from '../.vitepress/challenge/challengeName.ts'
import { DEFAULT_PRIMARY_LOCALE, LOCALES, LOCALE_ENGLISH_NAMES, type Locale } from '../.vitepress/locales.ts'
import { readIndexPrimaryLocale, readPrimaryLocale } from '../.vitepress/primary-locale.ts'
import { checkSourceLayout, classifySourcePath, legacyPageLine, linkedPathsError } from '../.vitepress/source-layout.ts'
import { errorText, jsonStringifyEscaped, messageLines, ownTextError, plainForm, relayedLines } from '../.vitepress/layout-error.ts'

/**
 * A short-link form: the rule source prefix and the locale whose page it opens. `null` is the
 * primary locale (`/c/` opens the primary locale's page, whichever locale that is).
 */
export interface Form {
  prefix: string
  locale: Locale | null
}

/**
 * The short-link forms, in the order each challenge's rules are written (D57): `/c/`, then
 * `/<L>/c/` for each locale `L` of the list in list order, the legacy alias `/zh/c/` written
 * immediately before `/zh-TW/c/`. `/en/c/` and `/zh-TW/c/` are what the copy control gives;
 * `/c/` and `/zh/c/`, given out before spec 0008, are kept so links already handed out keep
 * opening. The order does not depend on `P`, so switching `P` changes targets only.
 */
const FORMS: ReadonlyArray<Form> = [
  { prefix: '/c/', locale: null },
  ...LOCALES.flatMap((locale): Form[] => [
    ...(locale === 'zh-TW' ? [{ prefix: '/zh/c/', locale }] : []),
    { prefix: `/${locale}/c/`, locale },
  ]),
]

const STATUS = '302'

/** Cloudflare Pages' limit on static redirect rules (K1). */
const STATIC_RULE_LIMIT = 2000

/** The old-address section's first rule: `/zh-TW/` goes to the root (D60, D154). */
const OLD_ADDRESS_HOME: [string, string] = ['/zh-TW/', '/']

/**
 * A top-level name that gets an old-address rule: inside this grammar, so the target's first
 * segment is a literal that cannot carry `:`, `*`, `/` or `\\` (D154).
 */
const OLD_ADDRESS_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/

/**
 * Names that never get one: `c` is the short-link namespace (`/zh-TW/c/` belongs to the rules above
 * it), and `smoke-fixtures` is the reserved folder of the smoke fixtures (D49). `.vitepress/pageList.ts`
 * spells the second too, but cannot be loaded here: it imports `./theme/i18n/pages` without an
 * extension, which `node --experimental-strip-types` does not resolve.
 */
const OLD_ADDRESS_RESERVED: ReadonlySet<string> = new Set(['c', 'smoke-fixtures'])

/** UTF-16 code unit order (D154). */
const byCodeUnit = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)

/**
 * The old-address rules of a primary-locale folder `platform/zh-TW/` (D154), sorted by the rule's
 * source string in UTF-16 code units. `pagePaths` are the folder's `.md` paths relative to it.
 */
function oldAddressRules(pagePaths: readonly string[]): Array<[string, string]> {
  const rules = new Map<string, string>([OLD_ADDRESS_HOME])
  for (const path of pagePaths) {
    // A page is what the layout check calls a page of a locale folder (D116).
    if (classifySourcePath(`zh-TW/${path}`, 'zh-TW') !== 'locale-page') continue
    const parts = path.split('/')
    const name = parts.length === 1 ? parts[0].replace(/\.md$/, '') : parts[0]
    if (!OLD_ADDRESS_NAME.test(name) || OLD_ADDRESS_RESERVED.has(name)) continue
    if (parts.length === 1) {
      if (parts[0] === 'index.md') continue
      rules.set(`/zh-TW/${name}`, `/${name}`)
    } else {
      rules.set(`/zh-TW/${name}/*`, `/${name}/:splat`)
    }
  }
  return [...rules].sort(([a], [b]) => byCodeUnit(a, b))
}

/**
 * Every `.md` path under `platform/zh-TW/`, relative to it. A symbolic link is not followed, but one
 * named `.md` counts as a page, as the same path does in git's index, whatever its mode (D154).
 */
function primaryPagePaths(root: string): string[] {
  const out: string[] = []
  const walk = (dir: string, rel: string): void => {
    if (!existsSync(dir)) return
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const childRel = rel === '' ? item.name : `${rel}/${item.name}`
      if (item.isDirectory()) walk(join(dir, item.name), childRel)
      else if ((item.isFile() || item.isSymbolicLink()) && item.name.endsWith('.md')) out.push(childRel)
    }
  }
  walk(join(root, 'platform', 'zh-TW'), '')
  return out
}

/** Wrap prose into `# ` comment lines that read back, joined by one space, as the same text. */
function commentLines(text: string, width = 78): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    if (line !== '' && `# ${line} ${word}`.length > width) {
      lines.push(`# ${line}`)
      line = word
    } else {
      line = line === '' ? word : `${line} ${word}`
    }
  }
  if (line !== '') lines.push(`# ${line}`)
  return lines
}

/**
 * The file's header. The capacity sentences are computed from the form list (D61; K1–K3): F forms
 * take F static rules per numbered challenge and F dynamic slug rules; the old-address rules of
 * `P = zh-TW` add one dynamic rule per top-level folder of pages and one static rule per top-level
 * page and for `/zh-TW/` itself (D154). That count follows the tree, so K3 says so without a number.
 */
export function redirectsHeader(primary: Locale, forms: ReadonlyArray<Form> = FORMS): string {
  const f = forms.length
  const n = Math.floor(STATIC_RULE_LIMIT / f)
  const k1 = `Cloudflare Pages allows 2,000 static and 100 dynamic rules. Every numbered challenge takes one static rule per short-link form, ${f} in all, so a range holds at most ${n} numbered challenges.`
  const k2 = primary === 'zh-TW'
    ? `The slug links take ${f} dynamic rules, and old /zh-TW/ addresses take one more dynamic rule for each top-level folder of pages and one static rule for each top-level page and for /zh-TW/ itself.`
    : `The slug links take ${f} dynamic rules.`
  const syntax = [
    '# Cloudflare Pages redirect rules. This file is copied verbatim to the site root',
    '# by VitePress (everything under platform/public/ lands in .vitepress/dist/).',
    '#',
    '# It has no effect under `pnpm dev` — the VitePress dev server does not read it.',
    '# Test it with `pnpm pages:dev`, which serves the built output through the same',
    '# Pages runtime that production uses.',
    '#',
  ]
  const generated = [
    '#',
    '# `platform/public/_redirects` is generated from the challenges; do not edit it',
    '# by hand. `pnpm create:challenge` and the pre-commit hook regenerate it when',
    '# challenges change. Commit it together with them: GitHub Pages does not read',
    '# it, but CI checks that it matches the challenges. If CI reports it stale, run',
    '# `pnpm redirects:generate` and commit the result.',
    '#',
    '# `pnpm build` rewrites it too. The CI check is',
    '# tests/unit/site/redirects-generated.test.ts.',
  ]
  return [
    ...syntax,
    ...commentLines(
      `Syntax: <from> <to> <status>. \`:name\` captures one path segment and is substituted on the right. First matching rule wins, so put specific rules above general ones. ${k1} ${k2}`,
    ),
    ...generated,
  ].join('\n')
}

/** The numbered section's comment (K4), with `P`'s name filled in, then the order paragraph. */
function numericSection(primary: Locale, forms: ReadonlyArray<Form> = FORMS): string {
  const k4 = `Numbered short links, ${forms.length} per challenge. A number is assigned once and never reused, so a link printed on a handout keeps pointing at the same challenge even after the challenge is renamed. The copy control gives each locale's own form, /en/c/NNN and /zh-TW/c/NNN; /c/NNN, which opens the primary locale's page, and /zh/c/NNN are kept so links already handed out keep opening. A locale's rules open the ${LOCALE_ENGLISH_NAMES[primary]} page, the primary locale's, while the challenge has no page in that locale, or, for a challenge without a primary-locale page, the first locale's page that exists.`
  return [
    ...commentLines(k4),
    '#',
    '# These come first on purpose: Cloudflare takes the first match and `/c/:slug`',
    '# matches any single segment, a number included. A numeric rule placed after it',
    '# would never run, and nothing about that would be visible at deploy time.',
  ].join('\n')
}

const PARAMETERISED_SECTION = `# Slug short links for classroom use — students can be given /en/c/<slug> or
# /zh-TW/c/<slug> to type or paste rather than the full /challenge/<slug>/ path;
# /c/<slug> and /zh/c/<slug> keep working. Parameterised, so they follow a
# rename; the numbered rules above are what survives one.`

/** K5: the old-address section's comment, written only when `P = zh-TW`; it says what the rules are (D154). */
const OLD_ADDRESS_SECTION = commentLines(
  "Addresses under /zh-TW/ from when Traditional Chinese was a translation. This range's primary locale is Traditional Chinese, so its pages are at the root: /zh-TW/ goes to /, each top-level page /zh-TW/<name> goes to /<name>, and each top-level folder of pages /zh-TW/<folder>/<path> goes to /<folder>/<path>. Every target begins with a fixed name, never with text from the request. The folder c is left out: /zh-TW/c/ belongs to the short links above. An address no rule covers is handled by the not-found page.",
).join('\n')

interface NumericRule {
  number: number
  from: string
  to: string
}

/** The tree names `includeSlug` is asked about: a challenge declaration, or a locale's brief tree. */
export type IncludeTree = 'declaration' | Locale

export interface GenerateOptions {
  /**
   * Which files to include, asked once per file with its slug and the tree it sits in: the
   * challenge declaration (`declaration`) or a locale's brief (`en`, `zh-TW`, … the locale
   * list's codes). Defaults to all of them.
   *
   * Two callers restrict it, both to what git tracks:
   *
   * - The guard test that compares the committed file with freshly generated
   *   content. Like the hook it counts only the files git's index lists (D67), so a directory
   *   that is untracked or ignored in the working tree does not change the comparison.
   * - The pre-commit hook (`--staged`) passes the index slugs: a file counts only when it is
   *   in the index, and the primary locale comes from the index's `range.json` (D67). A brief left
   *   out this way re-points its locale's rules at the primary locale's page (D58). On a clean
   *   checkout, as in CI, both give the same file.
   */
  includeSlug?: (slug: string, tree: string) => boolean
}

/** The slugs under `platform/<locale>/challenge/` whose folder holds an `index.md` file (D127). */
function briefSlugs(root: string, locale: Locale): string[] {
  const dir = join(root, 'platform', locale, 'challenge')
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .filter((d) => {
      try {
        return statSync(join(dir, d.name, 'index.md')).isFile()
      } catch {
        return false
      }
    })
    .map((d) => d.name)
    .sort()
}

/** D150 and 0012 D3: the slug lines (outside the grammar, reserved, or equal to another challenge's padded number), UTF-16 sorted. */
function slugFaults(names: ReadonlySet<string>, numbers: ReadonlyMap<string, number>): string[] {
  const faults: string[] = []
  for (const name of names) {
    const fault = challengeNameFault(name)
    if (fault === 'reserved') {
      faults.push(`redirects: challenge slug "${name}" is refused: ${reservedNameText(name)}${renameText(name)}`)
    }
    if (fault === 'grammar') {
      faults.push(`redirects: challenge slug ${jsonStringifyEscaped(name)} is outside ${SLUG_GRAMMAR.source}`)
    }
  }
  const padded = new Map<string, string>()
  for (const [slug, number] of numbers) padded.set(padChallengeNumber(number), slug)
  for (const name of names) {
    if (!/^[0-9]+$/.test(name)) continue
    const holder = padded.get(name)
    if (holder !== undefined && holder !== name) {
      faults.push(`redirects: challenge slug ${jsonStringifyEscaped(name)} equals challenge ${name}'s padded number`)
    }
  }
  return faults.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
}

/**
 * The reserved names challenges have (0012 D4), taken from the folders before and apart from any
 * declaration: `collectChallengeNumbers` and `briefSlugs` leave links out, and a link called `dist`
 * is refused like a folder.
 */
function reservedNames(root: string, include: (slug: string, tree: IncludeTree) => boolean): string[] {
  const trees: Array<[IncludeTree, string, string]> = [
    ['declaration', join(root, 'platform', 'challenge'), 'challenge.yaml'],
    ...LOCALES.map((locale): [IncludeTree, string, string] => [locale, join(root, 'platform', locale, 'challenge'), 'index.md']),
  ]
  return trees.flatMap(([tree, dir, file]) =>
    challengeFolderNames(dir, file).filter((name) => challengeNameFault(name) === 'reserved' && include(name, tree)),
  )
}

/**
 * The numeric rules the tree calls for, ordered by number, then the form order.
 *
 * A challenge is its declaration `platform/challenge/<slug>/challenge.yaml`, which carries the
 * number; its briefs `platform/<L>/challenge/<slug>/index.md` are pages and are never read for
 * a number. A challenge with at least one included brief gets one rule per form, for a form of
 * locale `L` at `L`'s page when its brief is included, otherwise at the primary locale's page
 * `P` when that brief is included, otherwise at the first locale of the list whose brief is
 * included (D58). A rule never targets a page known not to exist. Adding or deleting a
 * translation, or leaving its directory untracked or ignored, re-points rules; it never adds or
 * removes them. A challenge with no included brief gets none.
 *
 * A brief with no included declaration has no number: that is a number fault (D64 b).
 */
function numericRules(root: string, primary: Locale, options: GenerateOptions = {}): NumericRule[] {
  const include = options.includeSlug ?? (() => true)
  const entries = collectChallengeNumbers(root).filter((e) => include(e.slug, 'declaration'))
  const briefs = new Map<Locale, Set<string>>(
    LOCALES.map((locale) => [locale, new Set(briefSlugs(root, locale).filter((slug) => include(slug, locale)))]),
  )

  // D150, after the primary locale and before any number fault.
  const names = new Set<string>(entries.map((e) => e.slug))
  for (const set of briefs.values()) for (const slug of set) names.add(slug)
  for (const name of reservedNames(root, include)) names.add(name)
  const numbers = new Map<string, number>()
  for (const e of entries) if (isChallengeNumber(e.value)) numbers.set(e.slug, e.value)
  const slugLines = slugFaults(names, numbers)
  if (slugLines.length > 0) throw ownTextError(slugLines.join('\n'))

  const failures = checkChallengeNumbers(entries).filter((c) => !c.passed).map((c) => c.message)
  const declared = new Set(entries.map((e) => e.slug))
  for (const slug of [...names].sort()) {
    if (declared.has(slug)) continue
    for (const locale of LOCALES) {
      if (briefs.get(locale)?.has(slug)) {
        const brief = ['platform', locale, 'challenge', slug, 'index.md'].join('/')
        const declaration = ['platform', 'challenge', slug, 'challenge.yaml'].join('/')
        failures.push(plainForm(`${slug} (${brief}) has no declaration ${declaration}, so no number`))
      }
    }
  }
  if (failures.length > 0) {
    throw ownTextError(
      'Cannot generate _redirects: the challenge tree is inconsistent.\n' +
        failures.map((f) => `  - ${f}`).join('\n'),
    )
  }

  const rules: NumericRule[] = []
  for (const entry of entries) {
    if (!isChallengeNumber(entry.value)) continue // unreachable: checked above
    const slug = entry.slug
    const has = (locale: Locale) => briefs.get(locale)?.has(slug) ?? false
    const fallback = has(primary) ? primary : LOCALES.find(has)
    if (fallback === undefined) continue
    const padded = padChallengeNumber(entry.value)
    for (const form of FORMS) {
      const locale = form.locale ?? primary
      rules.push({
        number: entry.value,
        from: `${form.prefix}${padded}`,
        to: challengePagePath(slug, has(locale) ? locale : fallback, primary),
      })
    }
  }

  // By number; within a number the form order above, which `sort` keeps. Stable, so a
  // regeneration produces no spurious diff.
  return rules.sort((a, b) => a.number - b.number)
}

/** Lay the three fields out in columns, the way the hand-written file did. */
function formatRules(rows: ReadonlyArray<[string, string]>): string[] {
  const fromWidth = Math.max(...rows.map(([from]) => from.length))
  const toWidth = Math.max(...rows.map(([, to]) => to.length))
  return rows.map(([from, to]) => `${from.padEnd(fromWidth)}  ${to.padEnd(toWidth)}  ${STATUS}`)
}

/**
 * The complete contents of `platform/public/_redirects` for a given repository root. `P` is read
 * first, before any challenge (D123). The layout check is `writeRedirects`'s and
 * `redirectsFor`'s: this function is also called on index snapshots and by guards (D19).
 */
export function generateRedirects(root: string, options: GenerateOptions = {}): string {
  return generateFor(root, readPrimaryLocale(join(root, 'range.json')), options)
}

/**
 * D24 (spec 0011): the file is never written through a link, so `platform/public` must be a directory
 * and `_redirects` in it a regular file, both looked at with `lstat`, unless they do not exist. The
 * layout check does not look inside `platform/public/`.
 */
function refuseLinkedTarget(root: string): void {
  const publicDir = lstatSync(join(root, 'platform', 'public'), { throwIfNoEntry: false })
  if (publicDir === undefined) return
  if (!publicDir.isDirectory()) throw ownTextError('redirects: platform/public is not a directory')
  const target = lstatSync(join(root, 'platform', 'public', '_redirects'), { throwIfNoEntry: false })
  if (target !== undefined && !target.isFile()) {
    throw ownTextError('redirects: platform/public/_redirects is not a regular file')
  }
}

/**
 * The complete contents of `platform/public/_redirects` for the primary locale `primary`, without
 * reading `range.json` and without writing (spec 0011, D11): fork:init asks before it writes
 * `range.json`. The layout check runs first and D24's refusal second, as in `writeRedirects`.
 */
export function redirectsFor(root: string, primary: Locale): string {
  checkSourceLayout(join(root, 'platform'), primary)
  refuseLinkedTarget(root)
  return generateFor(root, primary, {})
}

/**
 * `generateRedirects` for a primary locale the caller has read: the full mode reads it from the
 * working tree's `range.json`, `--staged` from the index's (D67, D114). Internal: `redirectsFor` is
 * the export that takes the locale.
 */
function generateFor(
  root: string,
  primary: Locale,
  options: GenerateOptions,
  pagePaths?: readonly string[],
): string {
  const numeric = numericRules(root, primary, options)
  // Slug rules: one per form, after every numbered rule, at the form locale's page (D59). A slug
  // rule cannot know whether the page exists; the site's not-found handling takes a missing one.
  const parameterised: Array<[string, string]> = FORMS.map((form) => [
    `${form.prefix}:slug`,
    challengePagePath(':slug', form.locale ?? primary, primary),
  ])
  const oldAddress = primary === 'zh-TW'
  const oldAddressRows = oldAddress ? oldAddressRules(pagePaths ?? primaryPagePaths(root)) : []
  const rows: Array<[string, string]> = [
    ...numeric.map((r) => [r.from, r.to] as [string, string]),
    ...parameterised,
    ...oldAddressRows,
  ]
  const lines = formatRules(rows)
  const numericLines = lines.slice(0, numeric.length)
  const parameterisedLines = lines.slice(numeric.length, numeric.length + parameterised.length)
  const oldAddressLines = lines.slice(numeric.length + parameterised.length)

  const blocks = [redirectsHeader(primary), '']
  if (numericLines.length > 0) blocks.push(numericSection(primary), ...numericLines, '')
  blocks.push(PARAMETERISED_SECTION, ...parameterisedLines, '')
  if (oldAddress) blocks.push(OLD_ADDRESS_SECTION, ...oldAddressLines, '')
  return blocks.join('\n')
}

/**
 * Rewrite `platform/public/_redirects` (the full mode; the CLI, `create:challenge` and
 * `create:translation` go through it).
 *
 * `P` is read first, then the layout check runs on `platform/` (D19, D123), then a linked or
 * otherwise irregular target is refused (spec 0011, D24); generation then
 * throws on an inconsistent tree, so a refusal leaves whatever was on disk untouched rather
 * than writing a partial file.
 */
export function writeRedirects(root: string, options: GenerateOptions = {}): string {
  const primary = readPrimaryLocale(join(root, 'range.json'))
  checkSourceLayout(join(root, 'platform'), primary)
  refuseLinkedTarget(root)
  const content = generateRedirects(root, options)
  const target = join(root, 'platform', 'public', '_redirects')
  writeFileSync(target, content, 'utf-8')
  return target
}

export type Slug = string

/** What the index holds, sorted into the trees the brief check reads (S-§4.7). */
export interface IndexTrees {
  /** `declaration` ← `platform/challenge/<slug>/challenge.yaml`; `<L>` ← `platform/<L>/challenge/<slug>/index.md`. */
  slugs: Map<'declaration' | Locale, Set<Slug>>
  /** Index paths under `platform/challenge/` that `classifySourcePath` calls `outside`, UTF-16 sorted. */
  legacyPaths: string[]
}

/** Sort the repository-relative paths `git ls-files -z` prints into `IndexTrees` (S-§4.7). */
export function indexTrees(paths: readonly string[]): IndexTrees {
  const slugs = new Map<'declaration' | Locale, Set<Slug>>([
    ['declaration', new Set<Slug>()],
    ...LOCALES.map((locale): ['declaration' | Locale, Set<Slug>] => [locale, new Set<Slug>()]),
  ])
  const legacyPaths: string[] = []
  for (const path of paths) {
    const parts = path.split('/')
    if (parts[0] !== 'platform') continue
    if (parts.length === 4 && parts[1] === 'challenge' && parts[3] === 'challenge.yaml') {
      slugs.get('declaration')?.add(parts[2])
    }
    const locale = LOCALES.find((l) => l === parts[1])
    if (locale !== undefined && parts.length === 5 && parts[2] === 'challenge' && parts[4] === 'index.md') {
      slugs.get(locale)?.add(parts[3])
    }
    if (
      parts[1] === 'challenge' &&
      classifySourcePath(parts.slice(1).join('/'), DEFAULT_PRIMARY_LOCALE) === 'outside'
    ) {
      legacyPaths.push(path)
    }
  }
  legacyPaths.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  return { slugs, legacyPaths }
}

/**
 * The index slugs of `root`'s repository, per tree (`declaration` and each locale), the input of
 * the brief-fault check (D64) and of the `--staged` mode's `includeSlug` (D67).
 */
export function indexSlugs(root: string): Map<'declaration' | Locale, Set<Slug>> {
  return indexTrees(indexPaths(root)).slugs
}

/** A brief fault (S-§4.7). `present` and `missing` are repository-relative paths. */
export type BriefFault =
  | { kind: 'missing-primary'; slug: Slug; present: string; missing: string }
  | { kind: 'missing-declaration'; slug: Slug; present: string; missing: string }
  | { kind: 'old-layout'; slug: Slug; present: string; missing: null }

const briefPath = (locale: Locale, slug: Slug): string => ['platform', locale, 'challenge', slug, 'index.md'].join('/')
const declarationPath = (slug: Slug): string => ['platform', 'challenge', slug, 'challenge.yaml'].join('/')

/** The faults of the index's briefs under primary locale `primary` (D64). */
export function briefFaults(trees: IndexTrees, primary: Locale): BriefFault[] {
  const faults: BriefFault[] = []
  const has = (locale: Locale, slug: Slug) => trees.slugs.get(locale)?.has(slug) ?? false
  const slugs = new Set<Slug>()
  for (const set of trees.slugs.values()) for (const slug of set) slugs.add(slug)
  for (const slug of slugs) {
    const first = LOCALES.find((locale) => has(locale, slug))
    if (!has(primary, slug)) {
      const present = first !== undefined ? briefPath(first, slug) : declarationPath(slug)
      faults.push({ kind: 'missing-primary', slug, present, missing: briefPath(primary, slug) })
    }
    if (!(trees.slugs.get('declaration')?.has(slug) ?? false)) {
      for (const locale of LOCALES) {
        if (!has(locale, slug)) continue
        faults.push({
          kind: 'missing-declaration',
          slug,
          present: briefPath(locale, slug),
          missing: declarationPath(slug),
        })
      }
    }
  }
  for (const present of trees.legacyPaths) {
    const parts = present.split('/')
    const slug = parts.length === 3 ? parts[2].replace(/\.md$/, '') : parts[2]
    faults.push({ kind: 'old-layout', slug, present, missing: null })
  }
  // D64's order: slug, then kind (W6a/W6b missing-primary, W6c missing-declaration, W6d old-layout),
  // then present, each by UTF-16 code unit.
  const rank = { 'missing-primary': 0, 'missing-declaration': 1, 'old-layout': 2 } as const
  const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
  return faults.sort(
    (a, b) => cmp(a.slug, b.slug) || rank[a.kind] - rank[b.kind] || cmp(a.present, b.present),
  )
}

// ─── The hook's brief-fault lines (S-§4.5: W6a–W6d, W6r) ───────────────────────

/** The locale a brief path `platform/<L>/challenge/<slug>/index.md` sits under. */
function localeOfBrief(path: string): Locale {
  const locale = LOCALES.find((l) => l === path.split('/')[1])
  if (locale === undefined) throw new Error(`not a brief path: ${path}`)
  return locale
}

/**
 * A path or folder name as the hook prints it (S50, TB-S4): D140's `jsonStringifyEscaped` without its
 * two quotes. A control character, `"` and `\` are written as escapes, so a name can never move the
 * cursor, split a line or pass for an escape of its own; every other name prints unchanged.
 */
function escapeName(s: string): string {
  return (jsonStringifyEscaped(s) as string).slice(1, -1)
}

/**
 * One fault as the hook prints it (W6a–W6d), without the hook's `[pre-commit] ` prefix. Every path in
 * the line is escaped (`escapeName`); the build log's PL-E08 text is not (D113, outside S50).
 */
export function briefFaultLine(fault: BriefFault, primary: Locale): string {
  const names = LOCALE_ENGLISH_NAMES
  // `an` before a vowel letter, `a` otherwise (D151).
  const kind = (path: string): string => {
    const name = names[localeOfBrief(path)]
    return `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`
  }
  const tail = 'so CI would fail this commit.'
  if (fault.kind === 'old-layout') return `✗ ${legacyPageLine(escapeName(fault.present))}`
  if (fault.kind === 'missing-declaration') {
    const dir = escapeName(fault.present.slice(0, -'index.md'.length))
    return `✗ ${dir} is ${kind(fault.present)} brief, but the index holds no challenge declaration ${escapeName(fault.missing)}, ${tail}`
  }
  const primaryBrief = `${names[primary]} brief ${escapeName(fault.missing)}, the primary locale's`
  if (fault.present.endsWith('challenge.yaml')) {
    return `✗ ${escapeName(fault.present)} declares a challenge, but the index holds no ${primaryBrief}, ${tail}`
  }
  const dir = escapeName(fault.present.slice(0, -'index.md'.length))
  return `✗ ${dir} is ${kind(fault.present)} brief, but the index holds no ${primaryBrief}, ${tail}`
}

/**
 * W4a and W4b (S-§4.5, 0010-S28): one hook line for each untracked folder directly under a challenge
 * tree, without the hook's `[pre-commit] ` prefix. `dirs` are repository-relative paths ending in
 * `/`; each is printed escaped (`escapeName`). The declaration folder and the primary locale's brief
 * folder are left out of the file (W4a); another locale's brief folder is not used, and its short links open the primary locale's
 * page (W4b). A path that is no such folder, or whose locale is not on the list, gets no line.
 */
export function untrackedLines(dirs: readonly string[], primary: Locale): string[] {
  const lines: string[] = []
  const include = 'To include it, git add it and commit again.'
  for (const raw of dirs) {
    if (!raw.endsWith('/')) continue
    const dir = escapeName(raw)
    const parts = raw.replace(/\/$/, '').split('/')
    if (parts[0] !== 'platform') continue
    if (parts.length === 3 && parts[1] === 'challenge') {
      lines.push(`${dir} is untracked, so _redirects leaves it out. ${include}`)
      continue
    }
    const locale = LOCALES.find((l) => l === parts[1])
    if (locale === undefined || parts.length !== 4 || parts[2] !== 'challenge') continue
    lines.push(
      locale === primary
        ? `${dir} is untracked, so _redirects leaves it out. ${include}`
        : `${dir} is untracked, so _redirects does not use it: its challenge's ${LOCALE_ENGLISH_NAMES[locale]} short links open the ${LOCALE_ENGLISH_NAMES[primary]} page, if there is one. ${include}`,
    )
  }
  return lines
}

/** W6r, printed once after the fault lines: how a challenge is deleted, renamed or retired. */
const BRIEF_FAULT_REMEDY = [
  '  A challenge is platform/challenge/<slug>/ and its briefs under platform/<locale>/challenge/<slug>/: delete, rename or retire them together.',
  '  To retire one, move platform/challenge/<slug>/ to .archive/challenge/<slug>/ and delete its briefs in the same commit (git rm -r platform/<locale>/challenge/<slug>/).',
  '  If a part exists but is not staged yet, git add it. Nothing was changed.',
]

// ─── Main ───────────────────────────────────────────────────────────────────

const __filename_ = fileURLToPath(import.meta.url)
const isDirectRun = process.argv[1] && (
  process.argv[1].endsWith('generate-redirects.ts') ||
  process.argv[1].endsWith('generate-redirects.js')
)
/** The command line's flags. One it does not know ends the run as an uncaught error does (0012, X22). */
function flagsGiven() {
  try {
    return parseArgs({
      options: {
        staged: { type: 'boolean' },
        root: { type: 'string' },
        'describe-untracked': { type: 'string' },
        'challenge-trees': { type: 'boolean' },
        'plain-form': { type: 'boolean' },
        relayed: { type: 'boolean' },
      },
    }).values
  } catch (err) {
    console.error(errorText(err))
    process.exit(1)
  }
}
if (isDirectRun) {
  const values = flagsGiven()
  const root = values.root !== undefined ? resolve(values.root) : resolve(dirname(__filename_), '..')
  try {
    if (values['challenge-trees']) {
      // The hook's trigger paths (S-q6): the declaration tree and each listed locale's brief tree.
      const trees = [['platform', 'challenge'], ...LOCALES.map((locale) => ['platform', locale, 'challenge'])]
      for (const tree of trees) console.log(`${tree.join('/')}/`)
    } else if (values['describe-untracked'] !== undefined) {
      // The hook's list of untracked folders, NUL separated; P is the index's (D114).
      const dirs = readFileSync(values['describe-untracked'], 'utf8').split('\0').filter((d) => d !== '')
      for (const line of untrackedLines(dirs, readIndexPrimaryLocale(root))) console.error(`[pre-commit] ${line}`)
    } else if (values['plain-form']) {
      // One line for each path. One that is not UTF-8 is an empty line, and the call then fails at its end: U+FFFD
      // would name another place (0012, R10).
      const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
      const input = readFileSync(0)
      let printed = ''
      for (let from = 0; from < input.length; ) {
        const nul = input.indexOf(0, from)
        const end = nul === -1 ? input.length : nul
        try {
          printed += plainForm(decoder.decode(input.subarray(from, end)))
        } catch {
          process.exitCode = 1
        }
        printed += '\n'
        from = end + 1
      }
      process.stdout.write(printed)
    } else if (values.relayed) {
      // git's own text, for the hook (0012, X25).
      console.log(relayedLines(readFileSync(0, 'utf8')))
    } else if (values.staged) {
      const primary = readIndexPrimaryLocale(root)
      // A folder above the challenges that is a link in the index holds none of their files there, so nothing below
      // would see it; the build refuses it with the same words (0012 N50). These few paths, not the whole layout.
      const above = ['platform/challenge', ...LOCALES.flatMap((locale) => [`platform/${locale}`, `platform/${locale}/challenge`])]
      const links = new Set(indexLinks(root))
      const linked = above.filter((path) => links.has(path))
      if (linked.length > 0) throw linkedPathsError(linked)
      const paths = indexPaths(root)
      const trees = indexTrees(paths)
      const faults = briefFaults(trees, primary)
      if (faults.length > 0) {
        for (const fault of faults) console.error(`[pre-commit] ${briefFaultLine(fault, primary)}`)
        for (const line of BRIEF_FAULT_REMEDY) console.error(`[pre-commit] ${line}`)
        process.exit(1)
      }
      // The old-address section's entries are the index's too (D154): `platform/zh-TW/`'s paths in
      // git's index, never the tree, where an untracked or ignored folder may sit.
      const prefix = 'platform/zh-TW/'
      const pagePaths = paths.filter((p) => p.startsWith(prefix)).map((p) => p.slice(prefix.length))
      process.stdout.write(
        generateFor(root, primary, { includeSlug: (slug, locale) => trees.slugs.get(locale)?.has(slug) ?? false }, pagePaths),
      )
    } else {
      // The primary locale is read first (D123): a range.json fault is the first stderr line.
      readPrimaryLocale(join(root, 'range.json'))
      // `lstat`, so a dangling link is not taken for a missing folder: `writeRedirects` refuses it (D24).
      if (lstatSync(join(root, 'platform', 'public'), { throwIfNoEntry: false }) === undefined) {
        console.error(`platform/public not found under ${plainForm(root)}`)
        process.exit(1)
      }
      const target = writeRedirects(root)
      console.log(`✓ Wrote ${plainForm(target)}`)
    }
  } catch (err) {
    // The message without a stack (0012, X15): as it is where this file or the layout check composed it, else marked.
    console.error(messageLines(err))
    process.exit(1)
  }
}
