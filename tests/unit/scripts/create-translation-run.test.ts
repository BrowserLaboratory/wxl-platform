/**
 * Seam 0011-S1: create-translation's exported entry, `run(argv, deps)`, and the command itself
 * (`.proj.specs/0011-choosing-the-primary-locale/traceability.md`, area T and L13).
 *
 * Every tree is built under `os.tmpdir()`; nothing here reads or writes the real `platform/`.
 * Expected texts are literals copied from the spec, never the script's own exports. A text that
 * belongs to Node or the file system is measured by making the same call.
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
import { spawnSync } from 'node:child_process'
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
  const status = run(argv, { root, stdout: (s) => { out += s }, stderr: (s) => { err += s }, ...injected })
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
  const check = validateChallenge(root, 'sample').checks.find((c) => c.label === 'brief (en)')
  expect(check).toEqual({ label: 'brief (en)', passed: true, message: briefOf('en') })
})

it('T7 (7): P = en: the new brief passes challenge:validate', () => {
  const root = makeRoot('en')
  expect(attempt(root, argvFor('zh-TW')).status).toBe(0)
  const check = validateChallenge(root, 'sample').checks.find((c) => c.label === 'brief (zh-TW)')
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
  /** A path whose mode is changed for the run only, and that mode. */
  mode?: [path: string, mode: number]
  skip?: boolean
}

/** Status 1, nothing on stdout, exactly `err` on stderr, and nothing written (NW). */
function refuses(name: string, c: Refusal): void {
  it.skipIf(c.skip === true || (c.mode !== undefined && NO_MODES))(name, () => {
    const P = c.P ?? 'zh-TW'
    const root = makeRoot(P, c.tree)
    c.prepare?.(root)
    const before = snapshot(root)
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
  err: `Error: ${parseMessage(['--name', '--locale', 'en'])}\n${USAGE}`,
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
