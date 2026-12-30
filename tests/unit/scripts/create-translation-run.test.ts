/**
 * Seam 0011-S1: create-translation's exported entry, `run(argv, deps)`, and the command itself
 * (`.proj.specs/0011-choosing-the-primary-locale/traceability.md`, area T and L13).
 *
 * Every tree is built under `os.tmpdir()`; nothing here reads or writes the real `platform/`.
 * Expected texts are literals copied from the spec or from the tool that prints them, never the
 * script's own exports. A text that belongs to Node or the file system is measured by making the
 * same call; T6 also compares the whole of `_redirects` with the generator, beside the literal rule.
 */
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { isolatedEnv } from '../../__helpers__/preCommitRepo'
import { makeLab } from '../../__helpers__/rangeGit'
import { askGit, type GitAnswer } from '../../../scripts/ask-git'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { run, SKELETON_NOTE } from '../../../scripts/create-translation'
import { generateRedirects } from '../../../scripts/generate-redirects'
import { validateChallenge } from '../../../scripts/challenge-validate'
import { checkSourceLayout } from '../../../.vitepress/source-layout'
import { LOCALES, type Locale } from '../../../.vitepress/locales'

const REPO_ROOT = resolve(__dirname, '..', '..', '..')
const REAL_REDIRECTS = join(REPO_ROOT, 'platform', 'public', '_redirects')
const REDIRECTS = 'platform/public/_redirects'
/** Bytes no generator writes, so a regeneration shows. */
const SENTINEL = '# sentinel bytes, not the generated content\n'

/** Mode bits stop neither root nor Windows. */
const NO_MODES = process.platform === 'win32' || process.getuid?.() === 0
const NO_LINKS = process.platform === 'win32'

const EN_NOTE =
  "> TODO: This page is not translated yet; the text below is the primary locale's. Translate the title, the description and the body, then delete this paragraph."
const ZH_NOTE = '> TODO：這一頁還沒有翻譯，下面是主語系的原文。翻好標題、摘要與內文之後，刪掉這一段。'
const USAGE = 'Usage: pnpm create:translation --name <slug> --locale en|zh-TW\n'

// ─── Fixture ────────────────────────────────────────────────────────────────

/** A file's content by its path; `null` is an empty folder, `undefined` leaves the path out. */
type Tree = Record<string, string | Buffer | null | undefined>

const HEAD = '---\ntitle: 門是開的\nlayout: challenge\ndescription: 一份委託。\n---\n'
const BODY = '\n# 門是開的\n\n內文。\n'
const HOME = '---\ntitle: Home\n---\n\n# Home\n'
const RANGE_EN = '{"primaryLocale":"en"}'
const declaration = (number: number): string =>
  `number: ${number}\ndifficulty: easy\ncategory: web\nbackend: flask\napp: app.py\n`

const other = (locale: Locale): Locale => (locale === 'en' ? 'zh-TW' : 'en')
const briefOf = (locale: Locale, slug = 'sample'): string => `platform/${locale}/challenge/${slug}/index.md`
const folderOf = (locale: Locale, slug = 'sample'): string => `platform/${locale}/challenge/${slug}`

/** `sample` (1) with a brief in `P` only; `other` (2) with both, so each locale has a challenge folder. */
function baseTree(P: Locale): Tree {
  return {
    'range.json': P === 'en' ? RANGE_EN : undefined,
    'platform/zh-TW/index.md': HOME,
    'platform/en/index.md': HOME,
    'platform/challenge/sample/challenge.yaml': declaration(1),
    'platform/challenge/sample/src/app.py': 'app\n',
    'platform/challenge/sample/src/flag.txt': 'FLAG{fixture_only_value}\n',
    [briefOf(P)]: HEAD + BODY,
    'platform/challenge/other/challenge.yaml': declaration(2),
    [briefOf('zh-TW', 'other')]: HEAD + BODY,
    [briefOf('en', 'other')]: HEAD + BODY,
    [REDIRECTS]: SENTINEL,
  }
}

const made: string[] = []
function tempDir(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'wxl-create-translation-')))
  made.push(dir)
  return dir
}

function put(root: string, tree: Tree): void {
  for (const [rel, content] of Object.entries(tree)) {
    if (content === undefined) continue
    const path = join(root, rel)
    mkdirSync(content === null ? path : dirname(path), { recursive: true })
    if (content !== null) writeFileSync(path, content)
  }
}

function makeRoot(P: Locale = 'zh-TW', tree: Tree = {}): string {
  const root = tempDir()
  put(root, { ...baseTree(P), ...tree })
  return root
}

/**
 * Every path under `root` with its type, mode, modification time and bytes. By `lstat`, so a link is
 * recorded, never followed. Take it before a case removes permissions and after they are back.
 */
function snapshot(root: string): Map<string, string> {
  const out = new Map<string, string>()
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      const stat = lstatSync(path)
      const what = stat.isSymbolicLink()
        ? `link ${readlinkSync(path)}`
        : stat.isDirectory()
          ? 'folder'
          : `file ${readFileSync(path).toString('base64')}`
      out.set(relative(root, path).split(sep).join('/'), `${stat.mode.toString(8)} ${stat.mtimeMs} ${what}`)
      if (stat.isDirectory()) walk(path)
    }
  }
  walk(root)
  return out
}

/** The paths `after` has and `before` has not. A changed file is not one of them. */
const newPaths = (before: Map<string, string>, after: Map<string, string>): string[] =>
  [...after.keys()].filter((path) => !before.has(path)).sort()

type Injected = Omit<Parameters<typeof run>[1], 'root' | 'stdout' | 'stderr'>
interface Outcome { status: number; out: string; err: string }

function attempt(root: string, argv: string[], injected: Injected = {}): Outcome {
  let out = ''
  let err = ''
  const status = run(argv, { root, git: () => ({ state: 'clear' }), stdout: (s) => { out += s }, stderr: (s) => { err += s }, ...injected })
  return { status, out, err }
}

const argvFor = (locale: string, slug = 'sample'): string[] => ['--name', slug, '--locale', locale]

const created = (locale: Locale, slug = 'sample'): string =>
  '✓ Translation skeleton created:\n' +
  `  platform/${locale}/challenge/${slug}/index.md\n` +
  `Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/${locale}/ fails the build, and an absolute one still opens the primary locale's page.\n`
const REGENERATED = '✓ Regenerated platform/public/_redirects.\n'

/** The message of the error `act` throws. */
function messageOf(act: () => unknown): string {
  try {
    act()
  } catch (e) {
    return (e as Error).message
  }
  throw new Error('expected an error')
}

const readTree = (root: string, rel: string): Buffer => readFileSync(join(root, rel))
/** The rule of `_redirects` whose source is `from`, as `[source, target, status]`. */
const rule = (text: string, from: string): string[] | undefined =>
  text.split('\n').map((line) => line.split(/\s+/)).find(([source]) => source === from)

afterEach(() => {
  while (made.length > 0) rmSync(made.pop()!, { recursive: true, force: true })
})

let realBefore: string | undefined
const realRedirects = (): string | undefined =>
  existsSync(REAL_REDIRECTS) ? readFileSync(REAL_REDIRECTS, 'base64') : undefined
beforeAll(() => { realBefore = realRedirects() })
afterAll(() => { expect(realRedirects()).toBe(realBefore) })

// ─── Rows 1–5: the skeleton (T4, T6, T10) ───────────────────────────────────

it('T4 (1): P = zh-TW, --locale en: the primary brief and the paragraph, byte for byte', () => {
  const root = makeRoot('zh-TW')
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('en'))
  expect({ status, err }).toEqual({ status: 0, err: '' })
  expect(readTree(root, briefOf('en')).toString('utf-8')).toBe(`${HEAD}\n${EN_NOTE}\n${BODY}`)
  expect(out.slice(0, created('en').length)).toBe(created('en'))
  const after = snapshot(root)
  expect(newPaths(before, after)).toEqual([folderOf('en'), briefOf('en')])
  expect(after.get(briefOf('zh-TW'))).toBe(before.get(briefOf('zh-TW')))
})

it('T4 (2): P = en, --locale zh-TW: the other direction', () => {
  const root = makeRoot('en')
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('zh-TW'))
  expect({ status, err }).toEqual({ status: 0, err: '' })
  expect(readTree(root, briefOf('zh-TW')).toString('utf-8')).toBe(`${HEAD}\n${ZH_NOTE}\n${BODY}`)
  expect(out.slice(0, created('zh-TW').length)).toBe(created('zh-TW'))
  const after = snapshot(root)
  expect(newPaths(before, after)).toEqual([folderOf('zh-TW'), briefOf('zh-TW')])
  expect(after.get(briefOf('en'))).toBe(before.get(briefOf('en')))
})

it('T4 (3): P = zh-TW: no platform/en/challenge/ yet', () => {
  const root = makeRoot('zh-TW', { [briefOf('en', 'other')]: undefined })
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('en'))
  expect({ status, err }).toEqual({ status: 0, err: '' })
  expect(readTree(root, briefOf('en')).toString('utf-8')).toBe(`${HEAD}\n${EN_NOTE}\n${BODY}`)
  expect(out.slice(0, created('en').length)).toBe(created('en'))
  const after = snapshot(root)
  expect(newPaths(before, after)).toEqual([`platform/en/challenge`, folderOf('en'), briefOf('en')])
  expect(after.get(briefOf('zh-TW'))).toBe(before.get(briefOf('zh-TW')))
})

it('T4 (3): P = zh-TW: no platform/en/ yet', () => {
  const root = makeRoot('zh-TW', { [briefOf('en', 'other')]: undefined, 'platform/en/index.md': undefined })
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('en'))
  expect({ status, err }).toEqual({ status: 0, err: '' })
  expect(readTree(root, briefOf('en')).toString('utf-8')).toBe(`${HEAD}\n${EN_NOTE}\n${BODY}`)
  expect(out.slice(0, created('en').length)).toBe(created('en'))
  const after = snapshot(root)
  expect(newPaths(before, after)).toEqual(['platform/en', `platform/en/challenge`, folderOf('en'), briefOf('en')])
  expect(after.get(briefOf('zh-TW'))).toBe(before.get(briefOf('zh-TW')))
})

it('T4 (3): P = en: no platform/zh-TW/challenge/ yet', () => {
  const root = makeRoot('en', { [briefOf('zh-TW', 'other')]: undefined })
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('zh-TW'))
  expect({ status, err }).toEqual({ status: 0, err: '' })
  expect(readTree(root, briefOf('zh-TW')).toString('utf-8')).toBe(`${HEAD}\n${ZH_NOTE}\n${BODY}`)
  expect(out.slice(0, created('zh-TW').length)).toBe(created('zh-TW'))
  const after = snapshot(root)
  expect(newPaths(before, after)).toEqual([`platform/zh-TW/challenge`, folderOf('zh-TW'), briefOf('zh-TW')])
  expect(after.get(briefOf('en'))).toBe(before.get(briefOf('en')))
})

it('T4 (3): P = en: no platform/zh-TW/ yet', () => {
  const root = makeRoot('en', { [briefOf('zh-TW', 'other')]: undefined, 'platform/zh-TW/index.md': undefined })
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('zh-TW'))
  expect({ status, err }).toEqual({ status: 0, err: '' })
  expect(readTree(root, briefOf('zh-TW')).toString('utf-8')).toBe(`${HEAD}\n${ZH_NOTE}\n${BODY}`)
  expect(out.slice(0, created('zh-TW').length)).toBe(created('zh-TW'))
  const after = snapshot(root)
  expect(newPaths(before, after)).toEqual(['platform/zh-TW', `platform/zh-TW/challenge`, folderOf('zh-TW'), briefOf('zh-TW')])
  expect(after.get(briefOf('en'))).toBe(before.get(briefOf('en')))
})

it('T6 (4): P = zh-TW: /en/c/001 opens the new page, and stdout is whole', () => {
  const root = makeRoot('zh-TW')
  expect(rule(generateRedirects(root), '/en/c/001')).toEqual(['/en/c/001', '/challenge/sample/', '302'])
  expect(attempt(root, argvFor('en'))).toEqual({ status: 0, out: created('en') + REGENERATED, err: '' })
  const written = readTree(root, REDIRECTS).toString('utf-8')
  expect(rule(written, '/en/c/001')).toEqual(['/en/c/001', '/en/challenge/sample/', '302'])
  expect(written).toBe(generateRedirects(root))
})

it('T6 (4): P = en: /zh-TW/c/001 opens the new page, and stdout is whole', () => {
  const root = makeRoot('en')
  expect(rule(generateRedirects(root), '/zh-TW/c/001')).toEqual(['/zh-TW/c/001', '/challenge/sample/', '302'])
  expect(attempt(root, argvFor('zh-TW'))).toEqual({ status: 0, out: created('zh-TW') + REGENERATED, err: '' })
  const written = readTree(root, REDIRECTS).toString('utf-8')
  expect(rule(written, '/zh-TW/c/001')).toEqual(['/zh-TW/c/001', '/zh-TW/challenge/sample/', '302'])
  expect(written).toBe(generateRedirects(root))
})

it('T10 (5): there is a paragraph for every listed locale and no other', () => {
  expect(Object.keys(SKELETON_NOTE).sort()).toEqual([...LOCALES].sort())
})

// ─── Rows 6–8: the layout rule, the brief check, links (T5, T7, T13) ────────

/** A frontmatter with no `description`. */
const FM = '---\ntitle: T\nlayout: challenge\n---\n'

/** `source` as the zh-TW brief gives exactly `expected` in `en`; compared byte by byte, as latin1. */
function lays(name: string, source: string | Buffer, expected: string | Buffer): void {
  it(name, () => {
    const root = makeRoot('zh-TW', { [briefOf('zh-TW')]: source })
    expect(attempt(root, argvFor('en'))).toEqual({ status: 0, out: created('en') + REGENERATED, err: '' })
    expect(readTree(root, briefOf('en')).toString('latin1')).toBe(Buffer.from(expected).toString('latin1'))
    expect(readTree(root, briefOf('zh-TW')).equals(Buffer.from(source))).toBe(true)
  })
}

lays('T5 (6a): no description',
  FM + '\n# T\n',
  `${FM}\n${EN_NOTE}\n\n# T\n`)

lays('T5 (6b): no body',
  FM,
  `${FM}\n${EN_NOTE}\n`)

lays('T5 (6c): the closing fence ends the file without a newline',
  '---\ntitle: T\nlayout: challenge\n---',
  `${FM}\n${EN_NOTE}\n`)

lays('T5 (6d): text directly after the closing fence line',
  FM + '# T\n',
  `${FM}\n${EN_NOTE}\n\n# T\n`)

lays('T5 (6e): no final newline',
  FM + '\n# T',
  `${FM}\n${EN_NOTE}\n\n# T`)

lays('T5 (6f): non-ASCII title, description and body',
  `${HEAD}\n# 門是開的 🔓\n\né\n`,
  `${HEAD}\n${EN_NOTE}\n\n# 門是開的 🔓\n\né\n`)

lays('T5 (6g): a --- line in the body',
  FM + '\nbefore\n\n---\n\nafter\n',
  `${FM}\n${EN_NOTE}\n\nbefore\n\n---\n\nafter\n`)

lays('T5 (6h): a byte that is not UTF-8 in the body',
  Buffer.from(`${FM}\na\xffb\n`, 'latin1'),
  Buffer.from(`${FM}\n${EN_NOTE}\n\na\xffb\n`, 'latin1'))

lays('T5 (6i): a byte that is not UTF-8 in the title',
  Buffer.from('---\ntitle: a\xffb\nlayout: challenge\n---\n\n# T\n', 'latin1'),
  Buffer.from(`---\ntitle: a\xffb\nlayout: challenge\n---\n\n${EN_NOTE}\n\n# T\n`, 'latin1'))

lays('T5 (6j): the first line of the body is CRLF',
  FM + '\r\n# T\r\n',
  `${FM}\n${EN_NOTE}\n\n\r\n# T\r\n`)

lays('T5 (6k): two blank lines before the body',
  FM + '\n\n# T\n',
  `${FM}\n${EN_NOTE}\n\n\n# T\n`)

it('T7 (7): P = zh-TW: the new brief passes challenge:validate', () => {
  const root = makeRoot('zh-TW')
  expect(attempt(root, argvFor('en')).status).toBe(0)
  const check = validateChallenge(root, 'sample', undefined, () => ({ state: 'clear' })).checks.find((c) => c.label === 'brief (en)')
  expect(check).toEqual({ label: 'brief (en)', passed: true, message: briefOf('en') })
})

it('T7 (7): P = en: the new brief passes challenge:validate', () => {
  const root = makeRoot('en')
  expect(attempt(root, argvFor('zh-TW')).status).toBe(0)
  const check = validateChallenge(root, 'sample', undefined, () => ({ state: 'clear' })).checks.find((c) => c.label === 'brief (zh-TW)')
  expect(check).toEqual({ label: 'brief (zh-TW)', passed: true, message: briefOf('zh-TW') })
})

it('T13 (8): links stay as written, and only index.md is copied', () => {
  const links = '[notes](./notes.md) ![map](./map.png) [other](/challenge/other/)'
  const root = makeRoot('zh-TW', {
    [briefOf('zh-TW')]: `${FM}\n${links}\n`,
    'platform/zh-TW/challenge/sample/map.png': 'png bytes',
  })
  expect(attempt(root, argvFor('en')).status).toBe(0)
  expect(readTree(root, briefOf('en')).toString('utf-8')).toBe(`${FM}\n${EN_NOTE}\n\n${links}\n`)
  expect(readdirSync(join(root, folderOf('en')))).toEqual(['index.md'])
})

// ─── Refusals ───────────────────────────────────────────────────────────────

interface Refusal {
  P?: Locale
  tree?: Tree
  /** The arguments; by default the challenge `sample` and the locale that is not `P`. */
  argv?: string[]
  /** The whole of stderr, or how to measure it while the case's permissions hold. */
  err: string | ((root: string) => string)
  /** Links and other things a tree of files cannot say; runs before the first snapshot. */
  prepare?: (root: string) => void
  /** A path that becomes a link to a folder, or a file with a good brief, outside the root. */
  link?: [path: string, to: 'folder' | 'file']
  /** A path whose mode is changed for the run only, and that mode. */
  mode?: [path: string, mode: number]
  skip?: boolean
}

/** Status 1, nothing on stdout, exactly `err` on stderr, and nothing written (NW), behind a link either. */
function refuses(name: string, c: Refusal): void {
  it.skipIf(c.skip === true || (c.mode !== undefined && NO_MODES) || (c.link !== undefined && NO_LINKS))(name, () => {
    const P = c.P ?? 'zh-TW'
    const root = makeRoot(P, c.tree)
    c.prepare?.(root)
    const outside = tempDir()
    put(outside, { 'folder/kept.txt': 'kept\n', file: HEAD + BODY })
    if (c.link !== undefined) {
      const at = join(root, c.link[0])
      mkdirSync(dirname(at), { recursive: true })
      symlinkSync(join(outside, c.link[1]), at)
    }
    const before = snapshot(root)
    const outsideBefore = snapshot(outside)
    const restricted = c.mode === undefined ? undefined : join(root, c.mode[0])
    const normal = restricted === undefined ? 0 : lstatSync(restricted).mode & 0o777
    let outcome: Outcome
    let err: string
    if (restricted !== undefined) chmodSync(restricted, c.mode![1])
    try {
      outcome = attempt(root, c.argv ?? argvFor(other(P)))
      err = typeof c.err === 'string' ? c.err : c.err(root)
    } finally {
      if (restricted !== undefined) chmodSync(restricted, normal)
    }
    expect(outcome).toEqual({ status: 1, out: '', err })
    expect(snapshot(root)).toEqual(before)
    expect(snapshot(outside)).toEqual(outsideBefore)
  })
}

// ─── Rows 9–11, 33: the arguments (T1, reasons 1 to 3; D15) ─────────────────

/** Node's own message for `argv`, which is reason 1's text. */
const parseMessage = (argv: string[]): string =>
  messageOf(() => parseArgs({ args: argv, options: { name: { type: 'string' }, locale: { type: 'string' } } }))

refuses('T1 (9): reason 1: an unknown flag', {
  argv: ['--nope', '--name', 'sample', '--locale', 'en'],
  err: `Error: ${parseMessage(['--nope', '--name', 'sample', '--locale', 'en'])}\n${USAGE}`,
})

refuses('T1 (9): reason 1: a positional argument', {
  argv: ['extra', '--name', 'sample', '--locale', 'en'],
  err: `Error: ${parseMessage(['extra', '--name', 'sample', '--locale', 'en'])}\n${USAGE}`,
})

refuses('T1 (9): reason 1: --name without a value', {
  argv: ['--locale', 'en', '--name'],
  err: `Error: ${parseMessage(['--locale', 'en', '--name'])}\n${USAGE}`,
})

refuses('T1 (9): reason 1: --name followed by a flag', {
  argv: ['--name', '--locale', 'en'],
  // Node's three lines are not the tool's own: the later ones are marked (0012, X24).
  err: `Error: ${parseMessage(['--name', '--locale', 'en']).replaceAll('\n', '\n  | ')}\n${USAGE}`,
})

refuses('T1 (10): reason 2: no --name', {
  argv: ['--locale', 'en'],
  err: `Error: Missing required argument: --name <slug>\n${USAGE}`,
})

refuses('T1 (10): reason 2: --name= (empty)', {
  argv: ['--name=', '--locale', 'en'],
  err: `Error: Missing required argument: --name <slug>\n${USAGE}`,
})

refuses('T1 (10): reason 2: --name Bad', {
  argv: argvFor('en', 'Bad'),
  err: `Error: Invalid --name "Bad". Must be kebab-case (lowercase alphanumeric and hyphens only).\n${USAGE}`,
})

refuses('T1 (10): reason 2: --name a_b', {
  argv: argvFor('en', 'a_b'),
  err: `Error: Invalid --name "a_b". Must be kebab-case (lowercase alphanumeric and hyphens only).\n${USAGE}`,
})

refuses('T1 (10): reason 2: --name ../en', {
  argv: argvFor('en', '../en'),
  err: `Error: Invalid --name "../en". Must be kebab-case (lowercase alphanumeric and hyphens only).\n${USAGE}`,
})

refuses('T1 (10): reason 2: a quote in the name is escaped', {
  argv: argvFor('en', 'a"b'),
  err: `Error: Invalid --name "a\\"b". Must be kebab-case (lowercase alphanumeric and hyphens only).\n${USAGE}`,
})

it('T1 (10): the last of two --name counts: Bad, then sample', () => {
  const root = makeRoot()
  expect(attempt(root, ['--name', 'Bad', '--name', 'sample', '--locale', 'en'])).toEqual({ status: 0, out: created('en') + REGENERATED, err: '' })
})

refuses('T1 (10): the last of two --name counts: sample, then Bad', {
  argv: ['--name', 'sample', '--name', 'Bad', '--locale', 'en'],
  err: `Error: Invalid --name "Bad". Must be kebab-case (lowercase alphanumeric and hyphens only).\n${USAGE}`,
})

refuses('T1 (11): reason 3: no --locale', {
  argv: ['--name', 'sample'],
  err: `Error: Missing required argument: --locale <code>\n${USAGE}`,
})

refuses('T1 (11): reason 3: --locale= (empty)', {
  argv: ['--name', 'sample', '--locale='],
  err: `Error: Missing required argument: --locale <code>\n${USAGE}`,
})

refuses('T1 (11): reason 3: --locale fr', {
  argv: argvFor('fr'),
  err: `Error: Invalid --locale "fr". Must be one of: en, zh-TW.\n${USAGE}`,
})

refuses('T1 (11): reason 3: --locale EN', {
  argv: argvFor('EN'),
  err: `Error: Invalid --locale "EN". Must be one of: en, zh-TW.\n${USAGE}`,
})

refuses('T1 (11): reason 3: --locale zh-tw', {
  argv: argvFor('zh-tw'),
  err: `Error: Invalid --locale "zh-tw". Must be one of: en, zh-TW.\n${USAGE}`,
})

refuses('T1 (11): reason 3: a padded code', {
  argv: argvFor(' en'),
  err: `Error: Invalid --locale " en". Must be one of: en, zh-TW.\n${USAGE}`,
})

refuses('T1 (11): reason 3: a name every object has', {
  argv: argvFor('toString'),
  err: `Error: Invalid --locale "toString". Must be one of: en, zh-TW.\n${USAGE}`,
})

it('T1 (11): the last of two --locale counts: fr, then en', () => {
  const root = makeRoot()
  expect(attempt(root, ['--name', 'sample', '--locale', 'fr', '--locale', 'en'])).toEqual({ status: 0, out: created('en') + REGENERATED, err: '' })
})

refuses('T1 (11): the last of two --locale counts: en, then fr', {
  argv: ['--name', 'sample', '--locale', 'en', '--locale', 'fr'],
  err: `Error: Invalid --locale "fr". Must be one of: en, zh-TW.\n${USAGE}`,
})

it('D15 (33): the codes in the usage line and in reason 3 come from the locale list', async () => {
  vi.resetModules()
  vi.doMock('../../../.vitepress/locales', async (original) => ({
    ...(await original<object>()),
    LOCALES: ['en', 'zh-TW', 'ja'],
  }))
  try {
    const fresh = await import('../../../scripts/create-translation')
    let err = ''
    const status = fresh.run(argvFor('fr'), { root: makeRoot(), stderr: (s) => { err += s } })
    expect({ status, err }).toEqual({
      status: 1,
      err:
        'Error: Invalid --locale "fr". Must be one of: en, zh-TW, ja.\n' +
        'Usage: pnpm create:translation --name <slug> --locale en|zh-TW|ja\n',
    })
  } finally {
    vi.doUnmock('../../../.vitepress/locales')
    vi.resetModules()
  }
})

// ─── Rows 12–14: range.json, the layout, the primary locale (T1, T12) ───────

refuses('T1 (12): reason 4: range.json is a folder', {
  tree: { 'range.json': null },
  err: 'PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.\n',
})

refuses('T1 (12): reason 4: range.json is a link', {
  link: ['range.json', 'file'],
  err: 'PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.\n',
})

refuses('T1 (12): reason 4: range.json cannot be read', {
  tree: { 'range.json': '{}' },
  mode: ['range.json', 0o000],
  err: 'PL-E02: range.json could not be read (EACCES).\n',
})

refuses('T1 (12): reason 4: range.json: not JSON', {
  tree: { 'range.json': '{' },
  err: 'PL-E03: range.json is not valid JSON.\n',
})

refuses('T1 (12): reason 4: range.json: not an object', {
  tree: { 'range.json': '[]' },
  err: 'PL-E04: range.json does not hold a JSON object.\n',
})

refuses('T1 (12): reason 4: range.json: a primaryLocale that is not a string', {
  tree: { 'range.json': '{"primaryLocale":7}' },
  err: 'PL-E05: "primaryLocale" in range.json is not a string: 7.\n',
})

refuses('T1 (12): reason 4: range.json: a primaryLocale that is not listed', {
  tree: { 'range.json': '{"primaryLocale":"ja"}' },
  err: 'PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.\n',
})

refuses('T1 (12): P = zh-TW: reason 4: the target folder is a link', {
  link: ['platform/en/challenge/sample', 'folder'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/en/challenge/sample"\n',
})

refuses('T1 (12): P = zh-TW: reason 4: the challenge folder of the target locale is a link', {
  tree: { [briefOf('en', 'other')]: undefined },
  prepare: (root) => rmSync(join(root, 'platform/en/challenge'), { recursive: true, force: true }),
  link: ['platform/en/challenge', 'folder'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/en/challenge"\n',
})

refuses('T1 (12): P = zh-TW: reason 4: the folder of the target locale is a link', {
  tree: { [briefOf('en', 'other')]: undefined, 'platform/en/index.md': undefined },
  prepare: (root) => rmSync(join(root, 'platform/en'), { recursive: true, force: true }),
  link: ['platform/en', 'folder'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/en"\n',
})

refuses('T1 (12): P = zh-TW: reason 4: the primary brief is a link', {
  tree: { [briefOf('zh-TW')]: undefined },
  link: ['platform/zh-TW/challenge/sample/index.md', 'file'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/zh-TW/challenge/sample/index.md"\n',
})

refuses('T1 (12): P = zh-TW: reason 4: a page outside the locale folders', {
  tree: { 'platform/guide.md': '# Guide\n' },
  err: 'PL-E08: these pages are outside the locale folders. Every page lives in platform/<locale>/ for a locale on the locale list (en, zh-TW); a range on the old layout moves its pages as README.en.md describes in "Moving to the locale folders" (README.md: 「搬到語系資料夾」):\n' +
    '  "platform/guide.md"\n',
})

refuses('T1 (12): P = zh-TW: reason 4: an entry named like a locale', {
  tree: { 'platform/en/en': null },
  err: 'PL-E09: these entries of a locale folder are named like a locale on the locale list (en, zh-TW); their URLs would collide with that locale\'s prefix:\n' +
    '  "platform/en/en/"\n',
})

refuses('T1 (12): P = zh-TW: reason 4: no home page for the primary locale', {
  tree: { 'platform/zh-TW/index.md': undefined },
  err: 'PL-E10: the primary locale zh-TW has no home page: "platform/zh-TW/index.md" is missing.\n',
})

refuses('T1 (12): P = en: reason 4: the target folder is a link', {
  P: 'en',
  link: ['platform/zh-TW/challenge/sample', 'folder'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/zh-TW/challenge/sample"\n',
})

refuses('T1 (12): P = en: reason 4: the challenge folder of the target locale is a link', {
  P: 'en',
  tree: { [briefOf('zh-TW', 'other')]: undefined },
  prepare: (root) => rmSync(join(root, 'platform/zh-TW/challenge'), { recursive: true, force: true }),
  link: ['platform/zh-TW/challenge', 'folder'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/zh-TW/challenge"\n',
})

refuses('T1 (12): P = en: reason 4: the folder of the target locale is a link', {
  P: 'en',
  tree: { [briefOf('zh-TW', 'other')]: undefined, 'platform/zh-TW/index.md': undefined },
  prepare: (root) => rmSync(join(root, 'platform/zh-TW'), { recursive: true, force: true }),
  link: ['platform/zh-TW', 'folder'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/zh-TW"\n',
})

refuses('T1 (12): P = en: reason 4: the primary brief is a link', {
  P: 'en',
  tree: { [briefOf('en')]: undefined },
  link: ['platform/en/challenge/sample/index.md', 'file'],
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/en/challenge/sample/index.md"\n',
})

refuses('T1 (12): P = en: reason 4: a page outside the locale folders', {
  P: 'en',
  tree: { 'platform/guide.md': '# Guide\n' },
  err: 'PL-E08: these pages are outside the locale folders. Every page lives in platform/<locale>/ for a locale on the locale list (en, zh-TW); a range on the old layout moves its pages as README.en.md describes in "Moving to the locale folders" (README.md: 「搬到語系資料夾」):\n' +
    '  "platform/guide.md"\n',
})

refuses('T1 (12): P = en: reason 4: an entry named like a locale', {
  P: 'en',
  tree: { 'platform/zh-TW/en': null },
  err: 'PL-E09: these entries of a locale folder are named like a locale on the locale list (en, zh-TW); their URLs would collide with that locale\'s prefix:\n' +
    '  "platform/zh-TW/en/"\n',
})

refuses('T1 (12): P = en: reason 4: no home page for the primary locale', {
  P: 'en',
  tree: { 'platform/en/index.md': undefined },
  err: 'PL-E10: the primary locale en has no home page: "platform/en/index.md" is missing.\n',
})

refuses('T1 (13): reason 4: no platform/', {
  prepare: (root) => rmSync(join(root, 'platform'), { recursive: true }),
  err: (root) => `Error: ${messageOf(() => lstatSync(join(root, 'platform')))}\n`,
})

refuses('T1 (13): reason 4: platform is a file', {
  prepare: (root) => {
    rmSync(join(root, 'platform'), { recursive: true })
    writeFileSync(join(root, 'platform'), 'a file\n')
  },
  err: (root) => `Error: ${messageOf(() => readdirSync(join(root, 'platform'), { withFileTypes: true }))}\n`,
})

refuses('T1 (13): reason 4: a folder below platform/ cannot be read', {
  tree: { 'platform/en/shut': null },
  mode: ['platform/en/shut', 0o000],
  err: (root) => `Error: ${messageOf(() => readdirSync(join(root, 'platform/en/shut'), { withFileTypes: true }))}\n`,
})

refuses('T1 (14): P = zh-TW: reason 5: --locale zh-TW', {
  argv: argvFor('zh-TW'),
  err: "Error: zh-TW is this range's primary locale; its brief is not a translation.\n",
})

refuses('T1 (14): P = en: reason 5: --locale en', {
  P: 'en',
  argv: argvFor('en'),
  err: "Error: en is this range's primary locale; its brief is not a translation.\n",
})

refuses('T12 (14): a range changed from zh-TW to en: --locale en', {
  P: 'en',
  tree: { [briefOf('en')]: undefined, [briefOf('zh-TW')]: HEAD + BODY },
  argv: argvFor('en'),
  err: "Error: en is this range's primary locale; its brief is not a translation.\n",
})

// ─── Rows 15–18: what must be there, and what must not (T1, T3, T12) ────────

refuses('T1 (15): reason 6: an unknown slug', {
  argv: argvFor('en', 'nowhere'),
  err: 'Error: Challenge "nowhere" not found: platform/challenge/nowhere/challenge.yaml\n',
})

refuses('T1 (15): reason 6: a challenge folder without challenge.yaml', {
  tree: { 'platform/challenge/bare/src/app.py': 'app\n', [briefOf('zh-TW', 'bare')]: HEAD + BODY },
  argv: argvFor('en', 'bare'),
  err: 'Error: Challenge "bare" not found: platform/challenge/bare/challenge.yaml\n',
})

refuses('T1 (15): reason 6: challenge.yaml is a folder', {
  tree: { 'platform/challenge/odd/challenge.yaml': null, [briefOf('zh-TW', 'odd')]: HEAD + BODY },
  argv: argvFor('en', 'odd'),
  err: 'Error: Challenge "odd" not found: platform/challenge/odd/challenge.yaml\n',
})

refuses('T1 (15): reason 6: a retired challenge', {
  tree: { '.archive/challenge/old/challenge.yaml': declaration(3) },
  argv: argvFor('en', 'old'),
  err: 'Error: Challenge "old" not found: platform/challenge/old/challenge.yaml\n',
})

refuses('T1 (15): reason 6: a file where the challenge folder would be', {
  tree: { 'platform/challenge/flat': 'a file\n' },
  argv: argvFor('en', 'flat'),
  err: 'Error: Challenge "flat" not found: platform/challenge/flat/challenge.yaml\n',
})

refuses('T1 (16): P = zh-TW: reason 7: no folder', {
  tree: { [briefOf('zh-TW')]: undefined },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/zh-TW/challenge/sample/index.md\n',
})

refuses('T1 (16): P = zh-TW: reason 7: a folder without index.md', {
  tree: { [briefOf('zh-TW')]: undefined, [folderOf('zh-TW')]: null },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/zh-TW/challenge/sample/index.md\n',
})

refuses('T1 (16): P = zh-TW: reason 7: index.md is a folder', {
  tree: { [briefOf('zh-TW')]: null },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/zh-TW/challenge/sample/index.md\n',
})

refuses('T1 (16): P = en: reason 7: no folder', {
  P: 'en',
  tree: { [briefOf('en')]: undefined },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/en/challenge/sample/index.md\n',
})

refuses('T1 (16): P = en: reason 7: a folder without index.md', {
  P: 'en',
  tree: { [briefOf('en')]: undefined, [folderOf('en')]: null },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/en/challenge/sample/index.md\n',
})

refuses('T1 (16): P = en: reason 7: index.md is a folder', {
  P: 'en',
  tree: { [briefOf('en')]: null },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/en/challenge/sample/index.md\n',
})

refuses('T12 (16): a range changed from zh-TW to en: --locale zh-TW, whose brief exists', {
  P: 'en',
  tree: { [briefOf('en')]: undefined, [briefOf('zh-TW')]: HEAD + BODY },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/en/challenge/sample/index.md\n',
})

refuses('T3 (17): reason 8: a translation', {
  tree: { [briefOf('en')]: 'mine\n' },
  err: 'Error: Translation already exists: platform/en/challenge/sample\n',
})

refuses('T3 (17): reason 8: an empty folder', {
  tree: { [folderOf('en')]: null },
  err: 'Error: Translation already exists: platform/en/challenge/sample\n',
})

refuses('T3 (17): reason 8: a folder with only an image', {
  tree: { [`${folderOf('en')}/map.png`]: 'png bytes' },
  err: 'Error: Translation already exists: platform/en/challenge/sample\n',
})

refuses('T3 (17): reason 8: a file at the path of the folder', {
  tree: { [folderOf('en')]: 'a file\n' },
  err: 'Error: Translation already exists: platform/en/challenge/sample\n',
})

refuses('T3 (17): P = en: reason 8: a translation', {
  P: 'en',
  tree: { [briefOf('zh-TW')]: 'mine\n' },
  err: 'Error: Translation already exists: platform/zh-TW/challenge/sample\n',
})

it('T3 (18a): the folder appears before it is made: its content stays and nothing is written into it', () => {
  const root = makeRoot()
  const writeFile = vi.fn()
  const outcome = attempt(root, argvFor('en'), {
    mkdir: (path, options) => {
      if (path === join(root, folderOf('en'))) put(root, { [briefOf('en')]: 'theirs\n' })
      return mkdirSync(path, options)
    },
    writeFile,
  })
  expect(outcome).toEqual({ status: 1, out: '', err: 'Error: Translation already exists: platform/en/challenge/sample\n' })
  // The call itself is the behaviour: a folder that is not this run's must not be written into (D17).
  expect(writeFile).not.toHaveBeenCalled()
  expect(readTree(root, briefOf('en')).toString()).toBe('theirs\n')
  expect(readTree(root, REDIRECTS).toString()).toBe(SENTINEL)
})

it('T3 (18b): index.md appears before it is written: its bytes stay', () => {
  const root = makeRoot()
  const outcome = attempt(root, argvFor('en'), {
    writeFile: (path, data, options) => {
      writeFileSync(path, 'theirs\n')
      writeFileSync(path, data, options)
    },
  })
  expect(outcome).toEqual({ status: 1, out: '', err: 'Error: Translation already exists: platform/en/challenge/sample\n' })
  expect(readTree(root, briefOf('en')).toString()).toBe('theirs\n')
  expect(readTree(root, REDIRECTS).toString()).toBe(SENTINEL)
})

// ─── Rows 19–21, 34: the primary brief must be good (T1, T14, D16) ──────────

/** An opening fence and two keys, without the closing fence. */
const OPEN = '---\ntitle: T\nlayout: challenge\n'

refuses('T1 (19): P = zh-TW: reason 9: CRLF line ends', {
  tree: { [briefOf('zh-TW')]: (OPEN + '---\n\n# T\n').replaceAll('\n', '\r\n') },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = zh-TW: reason 9: a byte order mark', {
  tree: { [briefOf('zh-TW')]: `\ufeff${FM}\n# T\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = zh-TW: reason 9: an empty file', {
  tree: { [briefOf('zh-TW')]: '' },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = zh-TW: reason 9: a closing fence right after the opening one', {
  tree: { [briefOf('zh-TW')]: '---\n---\n\n# T\n' },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = zh-TW: reason 9: an empty frontmatter', {
  tree: { [briefOf('zh-TW')]: '---\n\n---\n\n# T\n' },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: title must be a non-empty string\n',
})

refuses('T1 (19): P = zh-TW: reason 9: an extra key', {
  tree: { [briefOf('zh-TW')]: `${OPEN}number: 1\n---\n\n# T\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md carries key(s) number that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/sample/challenge.yaml\n',
})

refuses('T1 (19): P = en: reason 9: CRLF line ends', {
  P: 'en',
  tree: { [briefOf('en')]: (OPEN + '---\n\n# T\n').replaceAll('\n', '\r\n') },
  err: 'Error: platform/en/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = en: reason 9: a byte order mark', {
  P: 'en',
  tree: { [briefOf('en')]: `\ufeff${FM}\n# T\n` },
  err: 'Error: platform/en/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = en: reason 9: an empty file', {
  P: 'en',
  tree: { [briefOf('en')]: '' },
  err: 'Error: platform/en/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = en: reason 9: a closing fence right after the opening one', {
  P: 'en',
  tree: { [briefOf('en')]: '---\n---\n\n# T\n' },
  err: 'Error: platform/en/challenge/sample/index.md: no YAML frontmatter found\n',
})

refuses('T1 (19): P = en: reason 9: an empty frontmatter', {
  P: 'en',
  tree: { [briefOf('en')]: '---\n\n---\n\n# T\n' },
  err: 'Error: platform/en/challenge/sample/index.md: title must be a non-empty string\n',
})

refuses('T1 (19): P = en: reason 9: an extra key', {
  P: 'en',
  tree: { [briefOf('en')]: `${OPEN}number: 1\n---\n\n# T\n` },
  err: 'Error: platform/en/challenge/sample/index.md carries key(s) number that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/sample/challenge.yaml\n',
})

refuses('T1 (20): P = zh-TW: reason 9: the closing fence: ----', {
  tree: { [briefOf('zh-TW')]: `${OPEN}----\n\n# T\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = zh-TW: reason 9: the closing fence: a trailing space', {
  tree: { [briefOf('zh-TW')]: `${OPEN}--- \n\n# T\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = zh-TW: reason 9: the closing fence: text joined to it', {
  tree: { [briefOf('zh-TW')]: `${OPEN}---x\n\n# T\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = zh-TW: reason 9: the closing fence: CRLF after it', {
  tree: { [briefOf('zh-TW')]: `${OPEN}---\r\n\n# T\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = zh-TW: reason 9: the closing fence: ----, with a true fence further down', {
  tree: { [briefOf('zh-TW')]: `${OPEN}----\n\n# T\n---\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = en: reason 9: the closing fence: ----', {
  P: 'en',
  tree: { [briefOf('en')]: `${OPEN}----\n\n# T\n` },
  err: 'Error: platform/en/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = en: reason 9: the closing fence: a trailing space', {
  P: 'en',
  tree: { [briefOf('en')]: `${OPEN}--- \n\n# T\n` },
  err: 'Error: platform/en/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = en: reason 9: the closing fence: text joined to it', {
  P: 'en',
  tree: { [briefOf('en')]: `${OPEN}---x\n\n# T\n` },
  err: 'Error: platform/en/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = en: reason 9: the closing fence: CRLF after it', {
  P: 'en',
  tree: { [briefOf('en')]: `${OPEN}---\r\n\n# T\n` },
  err: 'Error: platform/en/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

refuses('T1 (20): P = en: reason 9: the closing fence: ----, with a true fence further down', {
  P: 'en',
  tree: { [briefOf('en')]: `${OPEN}----\n\n# T\n---\n` },
  err: 'Error: platform/en/challenge/sample/index.md: the line that ends the frontmatter must be exactly ---\n',
})

lays('T5 (6l): a YAML document marker right after the opening fence is not the closing fence',
  '---\n' + FM + '\n# T\n',
  `---\n${FM}\n${EN_NOTE}\n\n# T\n`)

it('D16 (21): a declaration without backend does not stop a good brief', () => {
  const root = makeRoot('zh-TW', { 'platform/challenge/sample/challenge.yaml': 'number: 1\n' })
  expect(attempt(root, argvFor('en'))).toEqual({ status: 0, out: created('en') + REGENERATED, err: '' })
})

refuses('D16 (21): a declaration without backend does not hide a bad brief', {
  tree: {
    'platform/challenge/sample/challenge.yaml': 'number: 1\n',
    [briefOf('zh-TW')]: `${OPEN}number: 1\n---\n\n# T\n`,
  },
  err: 'Error: platform/zh-TW/challenge/sample/index.md carries key(s) number that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/sample/challenge.yaml\n',
})

refuses('T14 (34): P = zh-TW: reason 9: the brief cannot be read', {
  mode: [briefOf('zh-TW'), 0o000],
  err: 'Error: Challenge "sample" has a primary-locale brief that could not be read (EACCES): platform/zh-TW/challenge/sample/index.md\n',
})

refuses('T14 (34): P = zh-TW: reason 9: the folder of the brief can be listed and not looked into', {
  mode: [folderOf('zh-TW'), 0o444],
  err: 'Error: Challenge "sample" has a primary-locale brief that could not be read (EACCES): platform/zh-TW/challenge/sample/index.md\n',
})

refuses('T14 (34): P = en: reason 9: the brief cannot be read', {
  P: 'en',
  mode: [briefOf('en'), 0o000],
  err: 'Error: Challenge "sample" has a primary-locale brief that could not be read (EACCES): platform/en/challenge/sample/index.md\n',
})

refuses('T14 (34): P = en: reason 9: the folder of the brief can be listed and not looked into', {
  P: 'en',
  mode: [folderOf('en'), 0o444],
  err: 'Error: Challenge "sample" has a primary-locale brief that could not be read (EACCES): platform/en/challenge/sample/index.md\n',
})

// ─── Row 22: the order of the reasons (T2) ──────────────────────────────────

refuses('T2 (22): 1 before 2: an unknown flag and no --name', {
  argv: ['--nope', '--locale', 'en'],
  err: `Error: ${parseMessage(['--nope', '--locale', 'en'])}\n${USAGE}`,
})

refuses('T2 (22): 2 before 3: no --name and --locale fr', {
  argv: ['--locale', 'fr'],
  err: `Error: Missing required argument: --name <slug>\n${USAGE}`,
})

refuses('T2 (22): 3 before 4: --locale fr and a broken range.json', {
  tree: { 'range.json': '{' },
  argv: argvFor('fr'),
  err: `Error: Invalid --locale "fr". Must be one of: en, zh-TW.\n${USAGE}`,
})

refuses('T2 (22): 4 before 5: a locale folder that is a link and the primary locale', {
  link: ['platform/en/challenge/sample', 'folder'],
  argv: argvFor('zh-TW'),
  err: 'PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:\n' +
    '  "platform/en/challenge/sample"\n',
})

refuses('T2 (22): 5 before 6: the primary locale and an unknown slug', {
  argv: argvFor('zh-TW', 'nowhere'),
  err: "Error: zh-TW is this range's primary locale; its brief is not a translation.\n",
})

refuses('T2 (22): 6 before 7: neither a declaration nor a primary brief', {
  argv: argvFor('en', 'nowhere'),
  err: 'Error: Challenge "nowhere" not found: platform/challenge/nowhere/challenge.yaml\n',
})

refuses('T2 (22): 7 before 8: no primary brief and a taken target', {
  tree: { [briefOf('zh-TW')]: undefined, [briefOf('en')]: 'mine\n' },
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/zh-TW/challenge/sample/index.md\n',
})

refuses('T2 (22): 8 before 9: a taken target and a bad brief', {
  tree: { [briefOf('zh-TW')]: '', [briefOf('en')]: 'mine\n' },
  err: 'Error: Translation already exists: platform/en/challenge/sample\n',
})

refuses('T2 (22): 8 before 9: a taken target and a brief that cannot be read', {
  tree: { [briefOf('en')]: 'mine\n' },
  mode: [briefOf('zh-TW'), 0o000],
  err: 'Error: Translation already exists: platform/en/challenge/sample\n',
})

refuses('T2 (22): 4 before 9: a broken range.json and a brief that cannot be read', {
  tree: { 'range.json': '{' },
  mode: [briefOf('zh-TW'), 0o000],
  err: 'PL-E03: range.json is not valid JSON.\n',
})

refuses('T2 (22): inside 4: a broken range.json and a page outside the locale folders', {
  tree: { 'range.json': '{', 'platform/guide.md': '# Guide\n' },
  err: 'PL-E03: range.json is not valid JSON.\n',
})

refuses('T2 (22): inside 9: an extra key and a ---- fence', {
  tree: { [briefOf('zh-TW')]: `${OPEN}number: 1\n----\n\n# T\n` },
  err: 'Error: platform/zh-TW/challenge/sample/index.md carries key(s) number that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/sample/challenge.yaml\n',
})

// ─── Rows 23, 24: the skeleton cannot be written (T9) ───────────────────────

const notWritten = (locale: Locale, code: string): string =>
  `Error: platform/${locale}/challenge/sample/index.md could not be written (${code}). If platform/${locale}/challenge/sample/ exists now, this run made it: delete it, fix the cause and run the command again.\n`
const injectedError = (code?: string): Error => Object.assign(new Error('injected'), code === undefined ? {} : { code })

it('T9 (23): the challenge folder cannot be made', () => {
  const root = makeRoot()
  const before = snapshot(root)
  const outcome = attempt(root, argvFor('en'), {
    mkdir: (path, options) => {
      if (path === join(root, folderOf('en'))) throw injectedError('EACCES')
      return mkdirSync(path, options)
    },
  })
  expect(outcome).toEqual({ status: 3, out: '', err: notWritten('en', 'EACCES') })
  expect(snapshot(root)).toEqual(before)
})

it('T9 (23): the folder above it cannot be made', () => {
  const root = makeRoot()
  const before = snapshot(root)
  const outcome = attempt(root, argvFor('en'), {
    mkdir: (path, options) => {
      if (path === join(root, 'platform/en/challenge')) throw injectedError('EACCES')
      return mkdirSync(path, options)
    },
  })
  expect(outcome).toEqual({ status: 3, out: '', err: notWritten('en', 'EACCES') })
  expect(snapshot(root)).toEqual(before)
})

it('T9 (23): an error without a code is unknown', () => {
  const root = makeRoot()
  const before = snapshot(root)
  const outcome = attempt(root, argvFor('en'), {
    mkdir: (path, options) => {
      if (path === join(root, folderOf('en'))) throw injectedError()
      return mkdirSync(path, options)
    },
  })
  expect(outcome).toEqual({ status: 3, out: '', err: notWritten('en', 'unknown') })
  expect(snapshot(root)).toEqual(before)
})

it('T9 (23): platform/en/challenge is a file', () => {
  const root = makeRoot('zh-TW', { [briefOf('en', 'other')]: undefined, 'platform/en/challenge': 'a file\n' })
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('en'))
  expect({ status, out }).toEqual({ status: 3, out: '' })
  expect([notWritten('en', 'EEXIST'), notWritten('en', 'ENOTDIR')]).toContain(err)
  expect(snapshot(root)).toEqual(before)
})

it('T9 (23): platform/en is a file', () => {
  const root = makeRoot('zh-TW', {
    [briefOf('en', 'other')]: undefined,
    'platform/en/index.md': undefined,
    'platform/en': 'a file\n',
  })
  const before = snapshot(root)
  const { status, out, err } = attempt(root, argvFor('en'))
  expect({ status, out }).toEqual({ status: 3, out: '' })
  expect([notWritten('en', 'EEXIST'), notWritten('en', 'ENOTDIR')]).toContain(err)
  expect(snapshot(root)).toEqual(before)
})

it('T9 (24): the disk fills after half the bytes: the half stays', () => {
  const root = makeRoot()
  const outcome = attempt(root, argvFor('en'), {
    writeFile: (path, data, options) => {
      writeFileSync(path, data.subarray(0, 40), options)
      throw injectedError('ENOSPC')
    },
  })
  expect(outcome).toEqual({ status: 3, out: '', err: notWritten('en', 'ENOSPC') })
  expect(readdirSync(join(root, folderOf('en')))).toEqual(['index.md'])
  expect(readTree(root, REDIRECTS).toString()).toBe(SENTINEL)
  // D17 accepts it: what a stopped run left counts as an existing translation.
  expect(attempt(root, argvFor('en'))).toEqual({
    status: 1,
    out: '',
    err: 'Error: Translation already exists: platform/en/challenge/sample\n',
  })
})

it('T9 (24): the file cannot be made: the empty folder stays', () => {
  const root = makeRoot()
  const outcome = attempt(root, argvFor('en'), {
    writeFile: (path, data, options) => {
      throw injectedError('EACCES')
    },
  })
  expect(outcome).toEqual({ status: 3, out: '', err: notWritten('en', 'EACCES') })
  expect(readdirSync(join(root, folderOf('en')))).toEqual([])
  expect(readTree(root, REDIRECTS).toString()).toBe(SENTINEL)
  // D17 accepts it: what a stopped run left counts as an existing translation.
  expect(attempt(root, argvFor('en'))).toEqual({
    status: 1,
    out: '',
    err: 'Error: Translation already exists: platform/en/challenge/sample\n',
  })
})

// ─── Rows 25, 26: written, but _redirects is not regenerated (T8, L13) ──────

interface Behind {
  P?: Locale
  tree?: Tree
  prepare?: (root: string, outside: string) => void
  mode?: [path: string, mode: number]
  /** What stopped the generator, or how to measure it while the case's permissions hold. */
  message: string | ((root: string) => string)
  links?: boolean
}

const noNumber = (slug: string): string =>
  'Cannot generate _redirects: the challenge tree is inconsistent.\n' +
  `  - ${slug} (platform/challenge/${slug}/challenge.yaml) has no \`number\` in its declaration`

/** Status 2: the skeleton is there, and nothing else in the tree or outside it changed. */
function leavesRedirects(name: string, c: Behind): void {
  it.skipIf((c.mode !== undefined && NO_MODES) || (c.links === true && NO_LINKS))(name, () => {
    const P = c.P ?? 'zh-TW'
    const L = other(P)
    const root = makeRoot(P, c.tree)
    const outside = tempDir()
    put(outside, { file: 'kept\n', 'folder/_redirects': 'kept\n' })
    c.prepare?.(root, outside)
    const before = snapshot(root)
    const outsideBefore = snapshot(outside)
    let outcome: Outcome
    let message: string
    const normal = c.mode === undefined ? 0 : lstatSync(join(root, c.mode[0])).mode & 0o777
    if (c.mode !== undefined) chmodSync(join(root, c.mode[0]), c.mode[1])
    try {
      outcome = attempt(root, argvFor(L))
      message = typeof c.message === 'string' ? c.message : c.message(root)
    } finally {
      if (c.mode !== undefined) chmodSync(join(root, c.mode[0]), normal)
    }
    expect(outcome).toEqual({
      status: 2,
      out: created(L),
      err: `Error: platform/public/_redirects was not regenerated:\n${message}\nFix the cause above, then run pnpm redirects:generate before you commit.\n`,
    })
    const note = L === 'en' ? EN_NOTE : ZH_NOTE
    expect(readTree(root, briefOf(L)).toString('utf-8')).toBe(`${HEAD}\n${note}\n${BODY}`)
    const after = snapshot(root)
    expect(newPaths(before, after)).toEqual([folderOf(L), briefOf(L)])
    // The folder the new one stands in may get a new time, or keep it where the clock is coarse.
    const parent = `platform/${L}/challenge`
    expect([...before.keys()].filter((path) => path !== parent && after.get(path) !== before.get(path))).toEqual([])
    expect(snapshot(outside)).toEqual(outsideBefore)
  })
}

leavesRedirects('T8 (25): P = zh-TW: another challenge has no number', {
  tree: { 'platform/challenge/draft/challenge.yaml': 'difficulty: easy\n' },
  message: noNumber('draft'),
})

leavesRedirects('T8 (25): P = en: another challenge has no number', {
  P: 'en',
  tree: { 'platform/challenge/draft/challenge.yaml': 'difficulty: easy\n' },
  message: noNumber('draft'),
})

leavesRedirects('T8 (25): _redirects cannot be opened for writing', {
  mode: [REDIRECTS, 0o444],
  message: (root) => `  | ${messageOf(() => writeFileSync(join(root, REDIRECTS), 'x'))}`, // the system's words (0012, D18)
})

leavesRedirects('T8 (25): there is no platform/public/', {
  prepare: (root) => rmSync(join(root, 'platform/public'), { recursive: true }),
  message: (root) => `  | ${messageOf(() => writeFileSync(join(root, REDIRECTS), 'x'))}`, // the system's words (0012, D18)
})

leavesRedirects('D16 (21): a declaration that is not YAML: the brief is copied, the generator refuses', {
  tree: { 'platform/challenge/sample/challenge.yaml': 'number: [\n' },
  message: noNumber('sample'),
})

leavesRedirects('L13 (26): _redirects is a link to a file outside platform/', {
  prepare: (root, outside) => {
    rmSync(join(root, 'platform/public/_redirects'), { recursive: true })
    symlinkSync(join(outside, 'file'), join(root, 'platform/public/_redirects'))
  },
  links: true,
  message: 'redirects: platform/public/_redirects is not a regular file',
})

leavesRedirects('L13 (26): _redirects is a dangling link', {
  prepare: (root, outside) => {
    rmSync(join(root, 'platform/public/_redirects'), { recursive: true })
    symlinkSync(join(outside, 'nothing'), join(root, 'platform/public/_redirects'))
  },
  links: true,
  message: 'redirects: platform/public/_redirects is not a regular file',
})

leavesRedirects('L13 (26): _redirects is a folder', {
  tree: { [REDIRECTS]: null },
  message: 'redirects: platform/public/_redirects is not a regular file',
})

leavesRedirects('L13 (26): platform/public is a link to a folder that holds _redirects', {
  prepare: (root, outside) => {
    rmSync(join(root, 'platform/public'), { recursive: true })
    symlinkSync(join(outside, 'folder'), join(root, 'platform/public'))
  },
  links: true,
  message: 'redirects: platform/public is not a directory',
})

leavesRedirects('L13 (26): platform/public is a dangling link', {
  prepare: (root, outside) => {
    rmSync(join(root, 'platform/public'), { recursive: true })
    symlinkSync(join(outside, 'nothing'), join(root, 'platform/public'))
  },
  links: true,
  message: 'redirects: platform/public is not a directory',
})

// ─── Rows 27, 28: the command (T11) ─────────────────────────────────────────

it('T11 (27): package.json has the script', () => {
  const { scripts } = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf-8')) as { scripts: Record<string, string> }
  expect(scripts['create:translation']).toBe('node --experimental-strip-types scripts/create-translation.ts')
})

/**
 * The command itself, in a copy of what it needs, run from a third, empty folder: its root is where
 * the script is, not where it is called from. `tempDir` gives real paths, which the script's
 * direct-run check compares.
 */
function commandCopy(tree: Tree = {}): string {
  const copy = makeRoot('zh-TW', tree)
  cpSync(join(REPO_ROOT, 'package.json'), join(copy, 'package.json'))
  cpSync(join(REPO_ROOT, 'scripts'), join(copy, 'scripts'), { recursive: true })
  cpSync(join(REPO_ROOT, '.vitepress'), join(copy, '.vitepress'), {
    recursive: true,
    filter: (src) => !['dist', 'cache'].includes(relative(join(REPO_ROOT, '.vitepress'), src).split(sep)[0]),
  })
  symlinkSync(join(REPO_ROOT, 'node_modules'), join(copy, 'node_modules'), 'junction')
  // A repository, so that git has an answer and nothing is said of it.
  const init = spawnSync('git', ['init', '-q'], { cwd: copy, env: commandEnv(), encoding: 'utf-8' })
  expect(init.status, init.stderr).toBe(0)
  return copy
}

/** Nothing of the machine's git configuration, or of a hook that runs the tests, reaches the command. */
const commandEnv = (): NodeJS.ProcessEnv => {
  const env = isolatedEnv(tempDir())
  return { ...env, XDG_CONFIG_HOME: env.HOME, NODE_NO_WARNINGS: '1' }
}

function command(copy: string, argv: string[], timeout?: number): Outcome {
  const cwd = tempDir()
  const result = spawnSync(
    process.execPath,
    ['--experimental-strip-types', join(copy, 'scripts', 'create-translation.ts'), ...argv],
    { cwd, encoding: 'utf-8', timeout, env: commandEnv() },
  )
  expect(readdirSync(cwd)).toEqual([])
  return { status: result.status ?? -1, out: result.stdout, err: result.stderr }
}

it('T11 (28): the command: exit status 0, on stdout', () => {
  const copy = commandCopy()
  expect(command(copy, argvFor('en'))).toEqual({ status: 0, out: created('en') + REGENERATED, err: '' })
  expect(existsSync(join(copy, briefOf('en')))).toBe(true)
}, 60_000)

it('T11 (28): the command: exit status 1, on stderr', () => {
  const copy = commandCopy()
  expect(command(copy, argvFor('en')).status).toBe(0)
  // The same command again.
  expect(command(copy, argvFor('en'))).toEqual({
    status: 1,
    out: '',
    err: 'Error: Translation already exists: platform/en/challenge/sample\n',
  })
}, 60_000)

it('T11 (28): the command: exit status 2, on both', () => {
  expect(command(commandCopy({ [REDIRECTS]: null }), argvFor('en'))).toEqual({
    status: 2,
    out: created('en'),
    err: 'Error: platform/public/_redirects was not regenerated:\nredirects: platform/public/_redirects is not a regular file\nFix the cause above, then run pnpm redirects:generate before you commit.\n',
  })
}, 60_000)

// ─── Added after the code review (P-1, P-4) ─────────────────────────────────

refuses('T1 (15): reason 6: a slug longer than a file name can be', {
  argv: argvFor('en', 'a'.repeat(300)),
  err: `Error: Challenge "${'a'.repeat(300)}" not found: platform/challenge/${'a'.repeat(300)}/challenge.yaml\n`,
})

refuses('T1 (13): reason 4: the folder of the primary brief cannot be listed', {
  mode: [folderOf('zh-TW'), 0o000],
  err: (root) => `Error: ${messageOf(() => readdirSync(join(root, folderOf('zh-TW')), { withFileTypes: true }))}\n`,
})

// ─── T15: the target cannot be looked at (reason 8's second text), and T9's border with it ───

const unclear = (locale: Locale, slug = 'sample', code = 'EACCES'): string =>
  `Error: Could not check for an existing translation (${code}): platform/${locale}/challenge/${slug}. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.\n`
/** `other`'s translation would stop the layout check first (reason 4), so these trees leave it out. */
const EMPTY_EN: Tree = { [briefOf('en', 'other')]: undefined, 'platform/en/challenge': null }
/** 0012 NM2 with NM3: `dist` is refused by its name, before anything is looked at. */
const RESERVED = `Error: Invalid --name "dist". "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, change the old name inside that spec, and keep the number: numbered short links keep pointing at the challenge, links that carry the old name do not.\nUsage: pnpm create:translation --name <slug> --locale en|zh-TW\n`
/** The layout check skips a folder named `dist`, so a translation or a link there got as far as T15 until 0012. */
const DIST: Tree = {
  ...EMPTY_EN,
  'platform/challenge/dist/challenge.yaml': declaration(3),
  [briefOf('zh-TW', 'dist')]: HEAD + BODY,
}

refuses('N2: dist, with an existing translation in a folder that can be listed and not entered', {
  tree: { ...DIST, [briefOf('en', 'dist')]: 'mine\n' },
  argv: argvFor('en', 'dist'),
  mode: ['platform/en/challenge', 0o444],
  err: RESERVED,
})

refuses('T15 (2): P = zh-TW: a file at the target', {
  tree: { [briefOf('en', 'other')]: undefined, [folderOf('en')]: 'mine\n' },
  mode: ['platform/en/challenge', 0o444],
  err: unclear('en'),
})

refuses('T15 (2): P = en: a file at the target', {
  P: 'en',
  tree: { [briefOf('zh-TW', 'other')]: undefined, [folderOf('zh-TW')]: 'mine\n' },
  mode: ['platform/zh-TW/challenge', 0o444],
  err: unclear('zh-TW'),
})

refuses('T15 (3): nothing at the target, which cannot be told either', {
  tree: EMPTY_EN,
  mode: ['platform/en/challenge', 0o444],
  err: unclear('en'),
})

refuses('N2: dist, with a link at the target', {
  tree: DIST,
  argv: argvFor('en', 'dist'),
  link: [folderOf('en', 'dist'), 'folder'],
  mode: ['platform/en/challenge', 0o444],
  err: RESERVED,
})

refuses('N2: dist, with a dangling link at the target', {
  skip: NO_LINKS,
  tree: DIST,
  argv: argvFor('en', 'dist'),
  prepare: (root) => symlinkSync(join(root, 'nowhere'), join(root, folderOf('en', 'dist'))),
  mode: ['platform/en/challenge', 0o444],
  err: RESERVED,
})

refuses('T15 (5): the folder of the locale is the closed one, and has no challenge/', {
  tree: { [briefOf('en', 'other')]: undefined },
  mode: ['platform/en', 0o444],
  err: unclear('en'),
})

it('T15 (6): an error that is not a missing permission is not "nothing there", and no folder is made', async () => {
  const root = makeRoot('zh-TW', { [briefOf('en', 'other')]: undefined, 'platform/en/index.md': undefined })
  const before = snapshot(root)
  vi.resetModules()
  vi.doMock('node:fs', async (original) => {
    const real = await original<typeof import('node:fs')>()
    const lstat = (path: string, options?: object): unknown => {
      if (path === join(root, folderOf('en'))) throw injectedError('EIO')
      return real.lstatSync(path, options)
    }
    return { ...real, default: { ...real, lstatSync: lstat }, lstatSync: lstat }
  })
  try {
    const fresh = await import('../../../scripts/create-translation')
    let out = ''
    let err = ''
    const status = fresh.run(argvFor('en'), { root, stdout: (s) => { out += s }, stderr: (s) => { err += s } })
    expect({ status, out, err }).toEqual({ status: 1, out: '', err: unclear('en', 'sample', 'EIO') })
  } finally {
    vi.doUnmock('node:fs')
    vi.resetModules()
  }
  expect(existsSync(join(root, 'platform/en'))).toBe(false)
  expect(snapshot(root)).toEqual(before)
})

refuses('T15 (7a): before reason 9: the target cannot be looked at and the brief is empty', {
  tree: { ...EMPTY_EN, [briefOf('zh-TW')]: '' },
  mode: ['platform/en/challenge', 0o444],
  err: unclear('en'),
})

refuses('T15 (7b): after reason 7: the target cannot be looked at and there is no primary brief', {
  tree: { ...EMPTY_EN, [briefOf('zh-TW')]: undefined },
  mode: ['platform/en/challenge', 0o444],
  err: 'Error: Challenge "sample" has no primary-locale brief: platform/zh-TW/challenge/sample/index.md\n',
})

it.skipIf(NO_MODES)('T9 (mode 0555): a folder that can be entered and not written into is status 3', () => {
  const root = makeRoot('zh-TW', EMPTY_EN)
  const before = snapshot(root)
  const folder = join(root, 'platform/en/challenge')
  const normal = lstatSync(folder).mode & 0o7777
  let outcome: Outcome
  chmodSync(folder, 0o555)
  try {
    outcome = attempt(root, argvFor('en'))
  } finally {
    chmodSync(folder, normal)
  }
  expect(outcome).toEqual({ status: 3, out: '', err: notWritten('en', 'EACCES') })
  expect(snapshot(root)).toEqual(before)
})

// ─── 0012 N2: a name the challenge cannot have ───────────────────────────────

refuses('N2: dist, its declaration there', { tree: DIST, argv: argvFor('en', 'dist'), err: RESERVED })
refuses('N2: dist, no declaration', { argv: argvFor('en', 'dist'), err: RESERVED })
refuses('N2: dist comes before an unusable range.json', { tree: { 'range.json': '{' }, argv: argvFor('en', 'dist'), err: RESERVED })

it.skipIf(NO_LINKS || process.platform === 'win32')('N2: the primary brief folder is a link to a folder outside: its FIFO is not opened', () => {
  const copy = commandCopy({ 'platform/challenge/dist/challenge.yaml': declaration(3) })
  const outside = tempDir()
  execFileSync('mkfifo', [join(outside, 'index.md')])
  symlinkSync(outside, join(copy, folderOf('zh-TW', 'dist')))
  // A command that opened the FIFO would wait for a writer, and be ended with status null (-1 here).
  expect(command(copy, argvFor('en', 'dist'), 10_000)).toEqual({ status: 1, out: '', err: RESERVED })
}, 60_000)

// ─── 0012 N26, N36, N37: what git ignores ────────────────────────────────────

const TRANSLATION_GI1 = 'Error: git ignores files this command would write, so they would never be committed:\n'
const TRANSLATION_LAST = "Change the rule, or rename the challenge: its declaration folder and every locale's brief folder together. Nothing was written.\n"

it('N26: the real git ignores the brief to write: GI1 with its own last line, nothing written; N37: only that brief is asked about', () => {
  const lab = makeLab()
  try {
    const root = makeRoot('zh-TW')
    const git = (r: string, paths: readonly string[]): GitAnswer => askGit(r, paths, { env: lab.env })
    expect(spawnSync('git', ['init', '-q'], { cwd: root, env: lab.env }).status).toBe(0)
    writeFileSync(join(root, '.gitignore'), 'en/challenge/\n')
    writeFileSync(join(root, 'platform/.gitignore'), '/en/challenge/sample/\n')
    const before = snapshot(root)
    expect(attempt(root, argvFor('en'), { git })).toEqual({
      status: 1, out: '', err: `${TRANSLATION_GI1}  ${briefOf('en')} (platform/.gitignore:1: /en/challenge/sample/)\n${TRANSLATION_LAST}`,
    })
    expect(snapshot(root)).toEqual(before)
    writeFileSync(join(root, 'platform/.gitignore'), '/challenge/\n')
    expect(attempt(root, argvFor('en'), { git })).toEqual({ status: 0, out: created('en') + REGENERATED, err: '' })
  } finally {
    lab.remove()
  }
})

const IGNORED = (owner: 'own' | 'outer' | 'global'): GitAnswer =>
  ({ state: 'ignored', ignored: [{ path: briefOf('en'), source: '/g', line: '1', pattern: 'x', owner }] })

it.each([
  ['a global rule', IGNORED('global'), 1, `${TRANSLATION_GI1}  ${briefOf('en')} (/g:1: x)\nThe rule is in /g: change it there, or rename the challenge. Nothing was written.\n`],
  ['a rule from above', IGNORED('outer'), 1, `${TRANSLATION_GI1}  ${briefOf('en')} (/g:1: x)\nThe rule belongs to the repository above this folder: change it there, or make this folder a repository of its own (git init). That settles only the rules from above: run the command again afterwards. Nothing was written.\n`],
  ['a failure', { state: 'failed', text: 'EIO' }, 1, 'Error: git could not say whether it ignores the files this command would write: EIO\nNothing was written.\n'],
  ['no git', { state: 'not checked', reason: 'git was not found' }, 0, "Did not check git's ignore rules: git was not found.\n"],
] as Array<[string, GitAnswer, number, string]>)('N26: %s', (_name, answer, status, err) => {
  const root = makeRoot('zh-TW')
  const before = snapshot(root)
  const asked: Array<readonly string[]> = []
  const got = attempt(root, argvFor('en'), { git: (_r, paths) => { asked.push(paths); return answer } })
  expect(got).toMatchObject({ status, err })
  expect(asked).toEqual([[briefOf('en')]])
  if (status === 1) expect(snapshot(root)).toEqual(before)
})

it.each([
  ['the arguments', {}, ['--name', 'sample']],
  ['the name', {}, argvFor('en', 'dist')],
  ['range.json', { 'range.json': '{' }, argvFor('en')],
  ['the layout', { 'platform/index.md': '# x\n' }, argvFor('en')],
  ['the primary locale as target', {}, argvFor('zh-TW')],
  ['no declaration', {}, argvFor('en', 'nowhere')],
  ['no primary brief', { [briefOf('zh-TW')]: undefined }, argvFor('en')],
  ['a translation that exists', { [briefOf('en')]: 'mine\n' }, argvFor('en')],
  ['a brief that is faulty', { [briefOf('zh-TW')]: 'no frontmatter\n' }, argvFor('en')],
  ['the end of the frontmatter', { [briefOf('zh-TW')]: '---\ntitle: T\nlayout: challenge\n--- \n\n---\n' }, argvFor('en')],
] as Array<[string, Tree, string[]]>)("N36: today's refusal comes first, and git is not started: %s", (_name, tree, argv) => {
  let calls = 0
  const got = attempt(makeRoot('zh-TW', tree), argv, { git: () => { calls++; return IGNORED('own') } })
  expect(got.status).toBe(1)
  expect(got.err).not.toContain('git ignores')
  expect(calls).toBe(0)
})

it.skipIf(NO_MODES)("N36: the same where a target cannot be looked at, and a brief cannot be read", () => {
  for (const [tree, path, mode] of [[EMPTY_EN, 'platform/en/challenge', 0o444], [{}, briefOf('zh-TW'), 0o000]] as Array<[Tree, string, number]>) {
    const root = makeRoot('zh-TW', tree)
    let calls = 0
    chmodSync(join(root, path), mode)
    try {
      expect(attempt(root, argvFor('en'), { git: () => { calls++; return IGNORED('own') } }).status).toBe(1)
    } finally {
      chmodSync(join(root, path), 0o755)
    }
    expect(calls).toBe(0)
  }
})
