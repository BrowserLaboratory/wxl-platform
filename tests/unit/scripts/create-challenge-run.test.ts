/**
 * Seam 0007-S4: create-challenge's exported entry, `run(argv, deps)`.
 *
 * Every test builds its own root under `os.tmpdir()` and hands the entry a stub
 * keygen runner. No test calls the entry with the repository root: there it
 * would rewrite the committed `_redirects` while the guard test
 * (`tests/unit/site/redirects-generated.test.ts`) runs in parallel.
 */
import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach } from 'vitest'
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  rmSync,
  existsSync,
  chmodSync,
  lstatSync,
  readlinkSync,
  symlinkSync,
} from 'node:fs'
import { platform, tmpdir } from 'node:os'
import { join, relative, resolve, sep } from 'node:path'
import { run, type KeygenResult } from '../../../scripts/create-challenge'
import { generateRedirects } from '../../../scripts/generate-redirects'
import { validateChallenge } from '../../../scripts/challenge-validate'
import { nextChallengeNumber } from '../../../scripts/challenge-numbers'
import { parse as parseYaml } from 'yaml'
import { checkSourceLayout } from '../../../.vitepress/source-layout'
import { askGit, type AskGit, type GitAnswer, type IgnoredPath, type RuleOwner } from '../../../scripts/ask-git'
import { NO_LINKS, makeLab, type Lab } from '../../__helpers__/rangeGit'
import type { Locale } from '../../../.vitepress/locales'

const REPO_ROOT = resolve(__dirname, '..', '..', '..')
const REAL_REDIRECTS = join(REPO_ROOT, 'platform', 'public', '_redirects')
const REDIRECTS = ['platform', 'public', '_redirects']

// ─── Fixture ────────────────────────────────────────────────────────────────

const roots: string[] = []
/** Every root the suite made, kept after cleanup for the afterAll check. */
const madeRoots: string[] = []

/** A challenge's declaration (`challenge.yaml`): the number lives here and nowhere else. */
function declaration(number?: number): string {
  const n = number === undefined ? '' : `number: ${number}\n`
  return `${n}difficulty: easy\ncategory: web\nbackend: flask\napp: app.py\n`
}

/** A brief: `title` and `layout` only (D74). */
function brief(title = 'Fixture'): string {
  return `---\ntitle: ${title}\nlayout: challenge\n---\n\n# ${title}\n`
}

function home(): string {
  return `---\ntitle: Home\n---\n\n# Home\n`
}

function put(root: string, rel: string, content: string): void {
  const p = join(root, rel)
  mkdirSync(join(p, '..'), { recursive: true })
  writeFileSync(p, content, 'utf-8')
}

/** Both locales' home pages: the layout check wants the primary's whichever `P` is. */
const HOMES: Record<string, string> = {
  'platform/zh-TW/index.md': home(),
  'platform/en/index.md': home(),
}

/**
 * door-is-open (1) in both locales and a retired challenge holding 2, so the
 * next challenge gets 3. `_redirects` is the generated content unless `seed`
 * says otherwise; `seed: null` leaves it out.
 */
const DEFAULT_TREE: Record<string, string> = {
  ...HOMES,
  'platform/challenge/door-is-open/challenge.yaml': declaration(1),
  'platform/zh-TW/challenge/door-is-open/index.md': brief('門是開的'),
  'platform/en/challenge/door-is-open/index.md': brief('Door Is Open'),
  '.archive/challenge/old/challenge.yaml': declaration(2),
}

function makeRoot(opts: { seed?: string | null; tree?: Record<string, string> } = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'wxl-create-run-'))
  roots.push(root)
  madeRoots.push(root)
  for (const [rel, content] of Object.entries(opts.tree ?? DEFAULT_TREE)) put(root, rel, content)
  mkdirSync(join(root, 'platform', 'public'), { recursive: true })
  if (opts.seed !== null) {
    writeFileSync(join(root, ...REDIRECTS), opts.seed ?? generateRedirects(root), 'utf-8')
  }
  return root
}

/** Every path under `root`, each mapped to its bytes or to a directory marker. */
function snapshot(root: string): Map<string, string> {
  const out = new Map<string, string>()
  const walk = (dir: string): void => {
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, d.name)
      const rel = relative(root, p).split(sep).join('/')
      if (d.isDirectory()) {
        out.set(rel, '<dir>')
        walk(p)
      } else {
        out.set(rel, readFileSync(p).toString('base64'))
      }
    }
  }
  walk(root)
  return out
}

/** Paths created, changed or removed between two snapshots. */
function changedPaths(before: Map<string, string>, after: Map<string, string>): string[] {
  const keys = new Set([...before.keys(), ...after.keys()])
  return [...keys].filter((k) => before.get(k) !== after.get(k)).sort()
}

function readRedirects(root: string): string {
  return readFileSync(join(root, ...REDIRECTS), 'utf-8')
}

interface Harness {
  deps: Parameters<typeof run>[1]
  calls: Array<[string, string]>
  out: () => string
  err: () => string
}

function harness(
  root: string,
  keygen: (slug: string, root: string) => KeygenResult = () => ({ ok: true, output: 'keygen: wrote flag\n' }),
): Harness {
  const calls: Array<[string, string]> = []
  let out = ''
  let err = ''
  return {
    calls,
    out: () => out,
    err: () => err,
    deps: {
      root,
      git: () => ({ state: 'clear' }),
      runKeygen: (slug, r) => {
        calls.push([slug, r])
        return keygen(slug, r)
      },
      stdout: (s) => { out += s },
      stderr: (s) => { err += s },
    },
  }
}

const ARGV = ['--name', 'new-chall', '--backend', 'php']
const NEW_DIR = 'platform/challenge/new-chall'
/** The new challenge's brief, relative to the root, for primary locale `P`. */
const briefRel = (P: Locale): string => `platform/${P}/challenge/new-chall/index.md`
/** The files a php scaffold writes, relative to the root, brief first. */
const SCAFFOLD_FILES = (P: Locale): string[] => [
  briefRel(P),
  `${NEW_DIR}/challenge.yaml`,
  `${NEW_DIR}/src/index.php`,
  `${NEW_DIR}/src/flag.txt`,
]
/** Every path the scaffold creates under `root`, directories included. */
const SCAFFOLD = (P: Locale): string[] => [
  NEW_DIR,
  `${NEW_DIR}/src`,
  `platform/${P}/challenge/new-chall`,
  ...SCAFFOLD_FILES(P),
]
/** Bytes that differ from any generated content, so a rewrite would show. */
const SENTINEL = '# sentinel bytes, not the generated content\n'

/** The scaffold's four lines are all on stdout, the brief's first and the rest in scaffold order. */
function expectScaffoldBlockInOrder(out: string, P: Locale): void {
  const lines = SCAFFOLD_FILES(P).map((f) => `  ${f}\n`)
  const positions = lines.map((l) => out.indexOf(l))
  for (const [i, pos] of positions.entries()) expect(pos, lines[i]).toBeGreaterThanOrEqual(0)
  expect([...positions].sort((x, y) => x - y)).toEqual(positions)
}

function expectScaffold(root: string, P: Locale): void {
  for (const f of SCAFFOLD_FILES(P)) expect(existsSync(join(root, f))).toBe(true)
}

/** W1's listed substrings (traceability, messages table), besides the cause. */
function expectW1(stderr: string, P: Locale = 'zh-TW'): void {
  expect(stderr).toContain(`${NEW_DIR}/`)
  expect(stderr).toContain(briefRel(P))
  expect(stderr).toContain('platform/public/_redirects')
  expect(stderr).toContain('git commit')
}

afterEach(() => {
  while (roots.length > 0) rmSync(roots.pop()!, { recursive: true, force: true })
})

// ─── The real tree is never touched ──────────────────────────────────────────

let realBefore: Buffer | undefined
beforeAll(() => {
  realBefore = existsSync(REAL_REDIRECTS) ? readFileSync(REAL_REDIRECTS) : undefined
})
afterAll(() => {
  expect(madeRoots.length).toBeGreaterThan(0)
  for (const r of madeRoots) {
    expect(relative(tmpdir(), r).startsWith('..')).toBe(false)
    expect(relative(REPO_ROOT, r).startsWith('..')).toBe(true)
  }
  const realAfter = existsSync(REAL_REDIRECTS) ? readFileSync(REAL_REDIRECTS) : undefined
  expect(realAfter?.toString('base64')).toBe(realBefore?.toString('base64'))
})

// ─── C01, C02 ───────────────────────────────────────────────────────────────

describe('run: a successful run', () => {
  it('Y70 (no range.json): writes the zh-TW brief, challenge.yaml and src/, names the four on stdout, brief first', () => {
    const root = makeRoot()
    const before = snapshot(root)
    const h = harness(root, () => {
      // What the scaffold is at the moment keygen runs: the four files and three directories.
      atKeygen = changedPaths(before, snapshot(root))
      return { ok: true, output: 'keygen: wrote flag\n' }
    })
    let atKeygen: string[] = []

    const status = run(ARGV, h.deps)

    expect(status).toBe(0)
    expect(atKeygen).toEqual([...SCAFFOLD('zh-TW')].sort())
    expect(changedPaths(before, snapshot(root))).toEqual(
      [...SCAFFOLD('zh-TW'), 'platform/public/_redirects'].sort(),
    )
    expect(SCAFFOLD_FILES('zh-TW')).toEqual([
      'platform/zh-TW/challenge/new-chall/index.md',
      'platform/challenge/new-chall/challenge.yaml',
      'platform/challenge/new-chall/src/index.php',
      'platform/challenge/new-chall/src/flag.txt',
    ])
    expectScaffoldBlockInOrder(h.out(), 'zh-TW')
    const content = readRedirects(root)
    expect(content).toBe(generateRedirects(root))
    expect(content).toMatch(/^\/c\/003\s+\/challenge\/new-chall\/\s+302$/m)
    expect(content).toMatch(/^\/zh\/c\/001\s+\/challenge\/door-is-open\/\s+302$/m)
    expect(h.out()).toContain('platform/public/_redirects')
    expect(h.calls).toEqual([['new-chall', root]])
    expect(h.err()).not.toContain('pnpm challenge:keygen')
    expect(h.err()).not.toContain('git commit')
  })
})

describe('run: the primary locale (Y71, Y72)', () => {
  it('Y72 ({"primaryLocale":"en"}): the brief goes to platform/en/, nothing under platform/zh-TW/', () => {
    const root = makeRoot({ tree: { ...DEFAULT_TREE, 'range.json': '{"primaryLocale":"en"}' } })
    const before = snapshot(root)
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(0)

    const changed = changedPaths(before, snapshot(root))
    expect(changed).toEqual([...SCAFFOLD('en'), 'platform/public/_redirects'].sort())
    expect(changed.filter((p) => p.startsWith('platform/zh-TW/'))).toEqual([])
  })

  it('Y71 (range.json holds only "upstream"): as Y70', () => {
    const range = '{ "upstream": { "repo": "browserlab/wxl-platform", "version": "3.1.0" } }'
    const root = makeRoot({ tree: { ...DEFAULT_TREE, 'range.json': range } })
    const before = snapshot(root)
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(0)

    // range.json itself is not in the diff: nothing wrote it.
    expect(changedPaths(before, snapshot(root))).toEqual(
      [...SCAFFOLD('zh-TW'), 'platform/public/_redirects'].sort(),
    )
    const lines = SCAFFOLD_FILES('zh-TW').map((f) => `  ${f}\n`)
    for (const l of lines) expect(h.out()).toContain(l)
    expectScaffoldBlockInOrder(h.out(), 'zh-TW')
  })
})

// ─── Y73 ────────────────────────────────────────────────────────────────────

describe('run: an unusable range.json (Y73, R19)', () => {
  // The same six faults and first lines as challenge-validate.test.ts's Y36.
  const CASES: [string, (root: string) => void, string][] = [
    [
      'PL-E01 (range.json is a directory)',
      (root) => mkdirSync(join(root, 'range.json')),
      'PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.',
    ],
    ['PL-E03 (not JSON)', (root) => writeFileSync(join(root, 'range.json'), '{'), 'PL-E03: range.json is not valid JSON.'],
    ['PL-E04 (not an object)', (root) => writeFileSync(join(root, 'range.json'), '[]'), 'PL-E04: range.json does not hold a JSON object.'],
    [
      'PL-E05 (primaryLocale not a string)',
      (root) => writeFileSync(join(root, 'range.json'), '{"primaryLocale":7}'),
      'PL-E05: "primaryLocale" in range.json is not a string: 7.',
    ],
    [
      'PL-E06 (primaryLocale not on the list)',
      (root) => writeFileSync(join(root, 'range.json'), '{"primaryLocale":"ja"}'),
      'PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.',
    ],
  ]

  it.each(CASES)('%s: status 1, the PL line first, nothing written', (_name, breakRange, firstLine) => {
    const root = makeRoot({ seed: SENTINEL })
    breakRange(root)
    const before = snapshot(root)
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(1)
    expect(h.err().split('\n')[0]).toBe(firstLine)
    expect(snapshot(root)).toEqual(before)
    expect(readRedirects(root)).toBe(SENTINEL)
    expect(h.calls).toEqual([])
  })

  it.skipIf(platform() === 'win32' || process.getuid?.() === 0)(
    'PL-E02 (mode 000): status 1, the PL line first, nothing written',
    () => {
      const root = makeRoot({ seed: SENTINEL })
      writeFileSync(join(root, 'range.json'), '{}')
      const before = snapshot(root)
      chmodSync(join(root, 'range.json'), 0o000)
      const h = harness(root)
      let status: number
      try {
        status = run(ARGV, h.deps)
      } finally {
        chmodSync(join(root, 'range.json'), 0o644)
      }
      const after = snapshot(root)
      expect(status).toBe(1)
      expect(after).toEqual(before)
      expect(h.err().split('\n')[0]).toBe('PL-E02: range.json could not be read (EACCES).')
      expect(after.get('range.json')).toBe(Buffer.from('{}').toString('base64'))
      expect([...after.keys()].filter((k) => k.includes('new-chall'))).toEqual([])
      expect(readRedirects(root)).toBe(SENTINEL)
      expect(h.calls).toEqual([])
    },
  )
})

// ─── C08 ────────────────────────────────────────────────────────────────────

describe('run: _redirects that differ from the generated content', () => {
  // The fixture's generated content before the run, read off a throwaway root
  // so each case can seed its own variant.
  const generatedFor = (): string => generateRedirects(makeRoot())

  it.each([
    ['a stale file (the /c/001 line removed)', () =>
      generatedFor().split('\n').filter((l) => !l.startsWith('/c/001 ')).join('\n')],
    ['a hand edit (an extra line appended)', () =>
      `${generatedFor()}/c/999  /challenge/hand-edit/  302\n`],
    ['no file at all', () => null],
  ])('replaces %s with the generated content', (_label, seedOf) => {
    const seed = seedOf()
    const root = makeRoot({ seed })
    if (seed !== null) expect(readRedirects(root)).not.toBe(generateRedirects(root))
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(0)
    expect(readRedirects(root)).toBe(generateRedirects(root))
  })
})

// ─── C03 ────────────────────────────────────────────────────────────────────

describe('run: keygen fails after the scaffold was written', () => {
  const KEYGEN_OUTPUT = 'keygen: wasm runtime missing (stub output)'

  it.each([
    ['reports failure', (): KeygenResult => ({ ok: false, output: KEYGEN_OUTPUT })],
    ['throws', (): KeygenResult => { throw new Error(KEYGEN_OUTPUT) }],
  ])('ends with status 3 and W2 when the runner %s', (_label, keygen) => {
    const root = makeRoot({ seed: SENTINEL })
    const h = harness(root, keygen)

    expect(run(ARGV, h.deps)).toBe(3)
    expect(h.err()).toContain(KEYGEN_OUTPUT)
    expect(h.err()).toContain(`${NEW_DIR}/`)
    expect(h.err()).toContain(briefRel('zh-TW'))
    expect(h.err()).toContain('pnpm challenge:keygen new-chall')
    expect(readRedirects(root)).toBe(SENTINEL)
    expectScaffold(root, 'zh-TW')
    expect(h.calls).toHaveLength(1)
  })

  it('Y84: with P = en, W2 names the English brief', () => {
    const root = makeRoot({ seed: SENTINEL, tree: { ...DEFAULT_TREE, 'range.json': '{"primaryLocale":"en"}' } })
    const h = harness(root, () => ({ ok: false, output: KEYGEN_OUTPUT }))

    expect(run(ARGV, h.deps)).toBe(3)
    expect(h.err()).toContain(KEYGEN_OUTPUT)
    expect(h.err()).toContain(`${NEW_DIR}/`)
    expect(h.err()).toContain(briefRel('en'))
    expect(h.err()).toContain('pnpm challenge:keygen new-chall')
    expect(h.err()).not.toContain(briefRel('zh-TW'))
    expectScaffold(root, 'en')
  })
})

// ─── C04, C06, C07 ──────────────────────────────────────────────────────────

describe('run: the generator refuses the tree after keygen', () => {
  it.each([
    ['C04: two challenges hold one number', {
      ...HOMES,
      'platform/challenge/a/challenge.yaml': declaration(1),
      'platform/zh-TW/challenge/a/index.md': brief('A'),
      'platform/challenge/b/challenge.yaml': declaration(1),
      'platform/zh-TW/challenge/b/index.md': brief('B'),
    }],
    ['C06: a challenge.yaml carries no number', {
      ...DEFAULT_TREE,
      'platform/challenge/draft/challenge.yaml': declaration(undefined),
    }],
    ['C07: a brief has no declaration, so no number', {
      ...DEFAULT_TREE,
      'platform/zh-TW/challenge/orphan/index.md': brief('Orphan'),
    }],
  ])('%s: status 2 with W1, nothing else touched', (_label, tree) => {
    const root = makeRoot({ seed: SENTINEL, tree })
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(2)

    let refusal = ''
    try {
      generateRedirects(root)
    } catch (e) {
      refusal = (e as Error).message
    }
    expect(refusal).not.toBe('')
    expect(h.err()).toContain(refusal)
    expectW1(h.err())
    expect(readRedirects(root)).toBe(SENTINEL)
    expectScaffold(root, 'zh-TW')
    expect(h.calls).toHaveLength(1)
  })
})

describe('run: the generator refuses the tree after keygen, P = en (Y84)', () => {
  it('Y84: W1 names the English brief', () => {
    const root = makeRoot({
      seed: SENTINEL,
      tree: {
        ...DEFAULT_TREE,
        'range.json': '{"primaryLocale":"en"}',
        'platform/challenge/draft/challenge.yaml': declaration(undefined),
      },
    })
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(2)
    let refusal = ''
    try {
      generateRedirects(root)
    } catch (e) {
      refusal = (e as Error).message
    }
    expect(refusal).not.toBe('')
    expect(h.err()).toContain(refusal)
    expectW1(h.err(), 'en')
    expect(h.err()).not.toContain(briefRel('zh-TW'))
    expect(readRedirects(root)).toBe(SENTINEL)
    expectScaffold(root, 'en')
  })
})

// ─── C09 ────────────────────────────────────────────────────────────────────

describe('run: _redirects cannot be written', () => {
  // A directory was C09's fixture; D24 (spec 0011) refuses one before the write, so the write's own
  // error is shown with a file that cannot be opened for writing.
  it('ends with status 2 and W1 carrying the write error', (ctx) => {
    if (process.platform === 'win32' || process.getuid?.() === 0) {
      return ctx.skip('mode 0444 does not stop a write here')
    }
    const root = makeRoot({ seed: SENTINEL })
    const target = join(root, ...REDIRECTS)
    chmodSync(target, 0o444)
    // Measured on this platform, not hard-coded: the error writing that path gives.
    let writeError = ''
    try {
      writeFileSync(target, 'x', 'utf-8')
    } catch (e) {
      writeError = (e as Error).message
    }
    expect(writeError).not.toBe('')
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(2)
    expect(h.err()).toContain(writeError)
    expectW1(h.err())
    expect(readRedirects(root)).toBe(SENTINEL)
    expectScaffold(root, 'zh-TW')
  })
})

// ─── Spec 0011 L13 ──────────────────────────────────────────────────────────

describe('run: _redirects is not a regular file, or platform/public no folder (0011 L13, D24; 0012 N52)', () => {
  const NOT_A_FILE = 'redirects: platform/public/_redirects is not a regular file'

  it.skipIf(process.platform === 'win32')('a link: status 2, W1 with the refusal, the target unchanged', () => {
    const root = makeRoot({ seed: null })
    const outside = join(root, 'outside.txt')
    const link = join(root, ...REDIRECTS)
    writeFileSync(outside, SENTINEL)
    symlinkSync(outside, link)
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(2)
    expect(h.err()).toContain(NOT_A_FILE)
    expectW1(h.err())
    expect(lstatSync(link).isSymbolicLink()).toBe(true)
    expect(readlinkSync(link)).toBe(outside)
    expect(readFileSync(outside, 'utf-8')).toBe(SENTINEL)
    expectScaffold(root, 'zh-TW')
  })

  it('a directory: status 2, W1 with the refusal, the directory unchanged', () => {
    const root = makeRoot({ seed: null })
    const target = join(root, ...REDIRECTS)
    mkdirSync(target)
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(2)
    expect(h.err()).toContain(NOT_A_FILE)
    expectW1(h.err())
    expect(readdirSync(target)).toEqual([])
    expectScaffold(root, 'zh-TW')
  })

  it.skipIf(process.platform === 'win32')('platform/public a link: status 1, nothing written, keygen not started (0012 N52)', () => {
    const root = makeRoot({ seed: null })
    const link = join(root, 'platform', 'public')
    const real = join(root, 'real')
    rmSync(link, { recursive: true })
    mkdirSync(real)
    writeFileSync(join(real, '_redirects'), SENTINEL)
    symlinkSync(real, link)
    const h = harness(root)
    h.deps.git = () => { throw new Error('git is asked after the paths') }

    expect(run(ARGV, h.deps)).toBe(1)
    expect(h.err()).toBe(
      'Error: platform/public is a symbolic link, and this command does not write through it. Put the file or folder itself there, then run the command again.\nNothing was written.\n',
    )
    expect([h.out(), h.calls]).toEqual(['', []])
    expect(lstatSync(link).isSymbolicLink()).toBe(true)
    expect(readlinkSync(link)).toBe(real)
    expect(readdirSync(real)).toEqual(['_redirects'])
    expect(readFileSync(join(real, '_redirects'), 'utf-8')).toBe(SENTINEL)
    expect(SCAFFOLD('zh-TW').filter((path) => existsSync(join(root, path)))).toEqual([])
  })
})

// ─── C05 ────────────────────────────────────────────────────────────────────

describe('run: an invalid argument or an existing slug', () => {
  it.each([
    ['no arguments', []],
    ['an upper-case name', ['--name', 'My-Chall']],
    ['a name with an underscore', ['--name', 'a_b']],
    ['an unknown backend', ['--name', 'x', '--backend', 'django']],
    ['an unknown difficulty', ['--name', 'x', '--difficulty', 'insane']],
    ['an unknown option', ['--nmae', 'x']],
    ['a positional argument', ['--name', 'x', 'extra']],
    ['an existing per-folder slug', ['--name', 'door-is-open'],
      'Error: Challenge "door-is-open" already exists: platform/challenge/door-is-open/\n'],
  ] as Array<[string, string[], string?]>)('%s ends with status 1 before any file is written', (_label, argv, exactErr) => {
    const root = makeRoot({
      seed: '# not the generated content\n',
    })
    const before = snapshot(root)
    const h = harness(root)

    expect(run(argv, h.deps)).toBe(1)
    expect(snapshot(root)).toEqual(before)
    expect(h.calls).toEqual([])
    expect(h.err()).toMatch(/^Error:/)
    if (exactErr !== undefined) expect(h.err().startsWith(exactErr)).toBe(true)
  })
})

// ─── Y83, Y75, Y85 ──────────────────────────────────────────────────────────

describe('run: what the scaffold is (Y83, Y75, Y85)', () => {
  const treeFor = (P: Locale): Record<string, string> =>
    P === 'en' ? { ...DEFAULT_TREE, 'range.json': '{"primaryLocale":"en"}' } : DEFAULT_TREE

  it.each<Locale>(['zh-TW', 'en'])('Y83: the scaffold validates (P = %s)', (P) => {
    const root = makeRoot({ tree: treeFor(P) })
    const h = harness(root)

    expect(run(ARGV, h.deps)).toBe(0)

    const result = validateChallenge(root, 'new-chall', undefined, () => ({ state: 'clear' }))
    const failed = result.checks.filter((c) => !c.passed).map((c) => `${c.label}: ${c.message}`)
    expect(failed).toEqual([])
    expect(result.allPassed).toBe(true)
  })

  it('Y75: wasmModule lands last after keygen', () => {
    const root = makeRoot()
    const yamlPath = join(root, NEW_DIR, 'challenge.yaml')
    let beforeKeygen: string[] = []
    const h = harness(root, () => {
      beforeKeygen = Object.keys(parseYaml(readFileSync(yamlPath, 'utf-8')) as object)
      // What the real keygen does: it appends the key after the last one.
      writeFileSync(yamlPath, `${readFileSync(yamlPath, 'utf-8')}wasmModule: /challenge/new-chall/runtime.wasm\n`)
      return { ok: true, output: 'keygen: wrote flag\n' }
    })

    const status = run(ARGV, h.deps)

    // The content assertions come first so a fault in them is not hidden behind the status.
    expect(beforeKeygen).toEqual(['number', 'difficulty', 'category', 'backend', 'app', 'packages', 'date', 'tags'])
    expect(Object.keys(parseYaml(readFileSync(yamlPath, 'utf-8')) as object)).toEqual([...beforeKeygen, 'wasmModule'])
    expect(status).toBe(0)
  })

  it('Y85: the written number is nextChallengeNumber(root), a retired declaration included', () => {
    const root = makeRoot({ tree: { ...DEFAULT_TREE, '.archive/challenge/old/challenge.yaml': declaration(7) } })
    const expected = nextChallengeNumber(root)
    expect(expected).toBe(8)
    const h = harness(root)

    const status = run(ARGV, h.deps)

    const written = parseYaml(readFileSync(join(root, NEW_DIR, 'challenge.yaml'), 'utf-8')) as { number: number }
    expect(written.number).toBe(expected)
    expect(status).toBe(0)
  })
})

// ─── Y80, Y81, Y111 ─────────────────────────────────────────────────────────

describe('run: a collision (Y80, Y81)', () => {
  /** Runs with `tree` added to the default one; checks status 1, the exact CC1 line, nothing changed. */
  function expectCollision(argv: string[], extra: Record<string, string>, collided: string, slug: string): void {
    const root = makeRoot({ seed: SENTINEL, tree: { ...DEFAULT_TREE, ...extra } })
    const before = snapshot(root)
    const h = harness(root)

    expect(run(argv, h.deps)).toBe(1)
    expect(h.err()).toBe(`Error: Challenge "${slug}" already exists: ${collided}\n`)
    expect(snapshot(root)).toEqual(before)
    expect(h.calls).toEqual([])
  }

  it.each([
    ['only src/', {
      [`${NEW_DIR}/src/index.php`]: SENTINEL,
      [`${NEW_DIR}/src/flag.txt`]: SENTINEL,
    }],
    ['only challenge.yaml', { [`${NEW_DIR}/challenge.yaml`]: declaration(9) }],
    ['both', {
      [`${NEW_DIR}/challenge.yaml`]: declaration(9),
      [`${NEW_DIR}/src/index.php`]: SENTINEL,
      [`${NEW_DIR}/src/flag.txt`]: SENTINEL,
    }],
  ])('Y80: an existing challenge directory with %s collides', (_label, extra) => {
    expectCollision(ARGV, extra, `${NEW_DIR}/`, 'new-chall')
  })

  it.each<[Locale, Locale]>([
    ['zh-TW', 'zh-TW'],
    ['zh-TW', 'en'],
    ['en', 'en'],
    ['en', 'zh-TW'],
  ])('Y81: with P = %s, platform/%s/challenge/new-chall/ collides', (P, L) => {
    const range = P === 'en' ? { 'range.json': '{"primaryLocale":"en"}' } : {}
    expectCollision(
      ARGV,
      { ...range, [`platform/${L}/challenge/new-chall/index.md`]: brief('Existing') },
      `platform/${L}/challenge/new-chall/`,
      'new-chall',
    )
  })

  it('Y111: --name t collides with a brief folder that has no index.md', () => {
    expectCollision(
      ['--name', 't'],
      { 'platform/zh-TW/challenge/t/diagram.png': 'png bytes' },
      'platform/zh-TW/challenge/t/',
      't',
    )
  })
})

// ─── Y105 ───────────────────────────────────────────────────────────────────

describe('run: a tree in the legacy layout (Y105, D82, D19)', () => {
  it.each([
    ['platform/index.md is present', ARGV, { 'platform/index.md': home() }, 'platform/index.md'],
    ['a flat platform/challenge/legacy.md stops at PL-E08', ['--name', 'legacy'],
      { 'platform/challenge/legacy.md': brief('Legacy') }, 'platform/challenge/legacy.md'],
  ])('%s: refused with PL-E08 before anything is written', (_label, argv, extra, listed) => {
    const root = makeRoot({ seed: SENTINEL, tree: { ...DEFAULT_TREE, ...extra } })
    const before = snapshot(root)
    const h = harness(root)
    let refusal = ''
    try {
      checkSourceLayout(join(root, 'platform'), 'zh-TW')
    } catch (e) {
      refusal = (e as Error).message
    }
    expect(refusal.split('\n')[0]).toMatch(/^PL-E08:/)
    expect(refusal.split('\n')[1]).toBe(`  "${listed}"`)

    expect(run(argv, h.deps)).toBe(1)
    expect(h.err().split('\n').slice(0, 2)).toEqual(refusal.split('\n').slice(0, 2))
    expect(snapshot(root)).toEqual(before)
    expect(h.calls).toEqual([])
  })
})

// ─── 0012, area N: what git ignores ─────────────────────────────────────────

const GI1_HEAD = 'Error: git ignores files this command would write, so they would never be committed:\n'
const LAST = {
  own: 'Change the rule, or, if it is about the name, choose another. Nothing was written.\n',
  outer: 'The rule belongs to the repository above this folder: change it there, or make this folder a repository of its own (git init). That settles only the rules from above: run the command again afterwards. Nothing was written.\n',
  global: (source: string) => `The rule is in ${source}: change it there, or choose another name. Nothing was written.\n`,
}
/** What `create:challenge --name <slug>` writes, in the order it asks about it. */
const written = (slug: string, app = 'app.py'): string[] => [
  `platform/challenge/${slug}/challenge.yaml`,
  `platform/challenge/${slug}/src/${app}`,
  `platform/challenge/${slug}/src/flag.txt`,
  `platform/zh-TW/challenge/${slug}/index.md`,
]

describe('run: the real git (0012 N16-N18, N20, N21, N43)', () => {
  let lab: Lab
  beforeEach(() => { lab = makeLab() })
  afterEach(() => { lab.remove() })

  /** Run in `folder`, which gets the default tree; what is said, and whether anything there changed. */
  function create(folder: string, name: string): { status: number; err: string; changed: boolean } {
    const root = join(lab.base, folder)
    if (!existsSync(join(root, 'platform'))) {
      lab.put(Object.fromEntries(Object.entries({ ...DEFAULT_TREE, 'platform/public/_redirects': SENTINEL }).map(([p, t]) => [`${folder}/${p}`, t])))
    }
    const before = snapshot(root)
    const h = harness(root)
    const status = run(['--name', name], { ...h.deps, git: (r, paths) => askGit(r, paths, { env: lab.env }) })
    return { status, err: h.err(), changed: changedPaths(before, snapshot(root)).length > 0 }
  }
  const refusal = (paths: string[], rule: string, last: string) =>
    ({ status: 1, err: GI1_HEAD + paths.map((p) => `  ${p} (${rule})\n`).join('') + last, changed: false })

  it('N14: a name that a rule ignores: every file with the rule, nothing written', () => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': '# logs\nlogs/\n' })
    expect(create('range', 'logs')).toEqual(refusal(written('logs'), '.gitignore:2: logs/', LAST.own))
  })

  it('N17: a rule about one file', () => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': 'flag.txt\n' })
    expect(create('range', 'x')).toEqual(refusal([written('x')[2]], '.gitignore:1: flag.txt', LAST.own))
  })

  it('N18, N20: a rule taken back; no repository', () => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': 'logs/\n!logs/\n' })
    expect(create('range', 'logs')).toEqual({ status: 0, err: '', changed: true })
    expect(create('plain', 'logs')).toEqual({ status: 0, err: "Did not check git's ignore rules: git says this folder is in no repository.\n", changed: true })
  })

  it('N16: a global rule names its file; info/exclude of a linked worktree is the range\'s own', () => {
    lab.repository('main')
    lab.git('main', 'commit', '-q', '--allow-empty', '-m', 'x')
    lab.git('main', 'worktree', 'add', '-q', join(lab.base, 'range'))
    lab.put({ 'global.ignore': 'glob/\n', 'main/.git/info/exclude': 'ex/\n' })
    const global = join(lab.base, 'global.ignore')
    expect(create('range', 'glob')).toEqual(refusal(written('glob'), `${global}:1: glob/`, LAST.global(global)))
    expect(create('range', 'ex')).toEqual(refusal(written('ex'), `${join(lab.base, 'main/.git/info/exclude')}:1: ex/`, LAST.own))
  })

  it('N21, N43: a rule from the repository above; the same with an empty .git; after git init the global rule is left', () => {
    lab.repository('up')
    lab.put({ 'up/.gitignore': 'both/\n', 'global.ignore': 'both/\n' })
    const outer = refusal(written('both'), `${join(lab.base, 'up/.gitignore')}:1: both/`, LAST.outer)
    expect(create('up/range', 'both')).toEqual(outer)
    mkdirSync(join(lab.base, 'up/range/.git'))
    expect(create('up/range', 'both')).toEqual(outer)
    lab.repository('up/range')
    const global = join(lab.base, 'global.ignore')
    expect(create('up/range', 'both')).toEqual(refusal(written('both'), `${global}:1: both/`, LAST.global(global)))
  })
})

describe('run: what is said of git\'s answer (0012 GI1-GI3)', () => {
  const rule = (path: string, owner: RuleOwner, source: string): IgnoredPath => ({ path, owner, source, line: '3', pattern: 'x/' })
  function answered(answer: GitAnswer, argv = ['--name', 'new-chall', '--backend', 'php']) {
    const root = makeRoot({ seed: SENTINEL })
    const before = snapshot(root)
    const h = harness(root)
    const asked: string[][] = []
    const git: AskGit = (r, paths) => {
      expect(r).toBe(root)
      // GI3 comes before the first write.
      expect(snapshot(root)).toEqual(before)
      asked.push([...paths])
      return answer
    }
    const status = run(argv, { ...h.deps, git })
    return { status, err: h.err(), asked, unchanged: changedPaths(before, snapshot(root)).length === 0 }
  }

  it.each([
    ['outer wins over global and own', [rule('a', 'own', '.gitignore'), rule('b', 'global', '/g'), rule('c', 'outer', '/up/.gitignore')], LAST.outer],
    ['global wins over own', [rule('a', 'own', '.gitignore'), rule('b', 'global', '/g')], LAST.global('/g')],
    ['own', [rule('a', 'own', '.gitignore')], LAST.own],
  ] as Array<[string, IgnoredPath[], string]>)('GI1, the last line once: %s', (_name, ignored, last) => {
    const lines = ignored.map((x) => `  ${x.path} (${x.source}:3: x/)\n`).join('')
    expect(answered({ state: 'ignored', ignored })).toEqual({ status: 1, err: GI1_HEAD + lines + last, asked: [written('new-chall', 'index.php')], unchanged: true })
  })

  it('names, sources and patterns are in plain form', () => {
    const ignored = [{ path: 'a\nb', source: '/g\u001b', line: '1', pattern: '"\t"', owner: 'global' as const }]
    expect(answered({ state: 'ignored', ignored }).err).toBe(`${GI1_HEAD}  a\\nb (/g\\u001b:1: "\\u0009")\n${LAST.global('/g\\u001b')}`)
  })

  it('0012 N25: direction marks, separators and format characters too', () => {
    const ignored = [{ path: 'a\u202eb', source: '/g\u2028', line: '1', pattern: '*\u00ad\u200b', owner: 'global' as const }]
    expect(answered({ state: 'ignored', ignored }).err).toBe(`${GI1_HEAD}  a\\u202eb (/g\\u2028:1: *\\u00ad\\u200b)\n${LAST.global('/g\\u2028')}`)
    expect(answered({ state: 'failed', text: 'fatal: a\u202e\n[pre-commit] ✓ demo' }).err).toBe('Error: git could not say whether it ignores the files this command would write: fatal: a\\u202e\n  | [pre-commit] ✓ demo\nNothing was written.\n')
  })

  const GI2 = 'Error: git could not say whether it ignores the files this command would write: '
  it.each([
    ['one line', { state: 'failed', text: 'git was ended by SIGTERM' }, `${GI2}git was ended by SIGTERM\nNothing was written.\n`],
    ['the git folder', { state: 'failed', text: 'the .git in this folder is not a repository git can use; repair or remove it' }, `${GI2}the .git in this folder is not a repository git can use; repair or remove it\nNothing was written.\n`],
    ['no answer', { state: 'failed', text: 'git did not answer within 10 seconds; run the command again' }, `${GI2}git did not answer within 10 seconds; run the command again\nNothing was written.\n`],
    ['several lines', { state: 'failed', text: 'fatal: a\n\n\tb', foreign: false }, `${GI2}fatal: a\n  | \n  | \\u0009b\nNothing was written.\n`],
    ["another owner's repository above", { state: 'failed', text: 'fatal: dubious\n\tsafe.directory /up', foreign: true },
      `${GI2}fatal: dubious\n  | \\u0009safe.directory /up\nThat repository is not this range's: do not mark it as safe for this. Make this folder a repository of its own (git init). Nothing was written.\n`],
  ] as Array<[string, GitAnswer, string]>)('GI2: %s', (_name, answer, err) => {
    expect(answered(answer)).toMatchObject({ status: 1, err, unchanged: true })
  })

  it.each(['git was not found', 'git says this folder is in no repository', 'git did not run, because macOS cannot use its developer tools'])(
    'GI3: %s: one line on stderr, and the challenge is created', (reason) => {
      expect(answered({ state: 'not checked', reason })).toMatchObject({ status: 0, err: `Did not check git's ignore rules: ${reason}.\n`, unchanged: false })
    })

  // N24: arguments and the name, range.json, layout, collision, git, number, writing
  it.each([
    ['an argument', ['--name', 'x', '--backend', 'cobol'], {}],
    ['the name', ['--name', 'dist'], {}],
    ['range.json', ['--name', 'x'], { 'range.json': '{' }],
    ['the layout', ['--name', 'x'], { 'platform/index.md': home() }],
    ['a collision', ['--name', 'door-is-open'], {}],
  ] as Array<[string, string[], Record<string, string>]>)('N24: a fault in %s is the one reported, and git is not started', (_name, argv, extra) => {
    const root = makeRoot({ seed: SENTINEL, tree: { ...DEFAULT_TREE, ...extra } })
    const h = harness(root)
    let calls = 0
    expect(run(argv, { ...h.deps, git: () => { calls++; return { state: 'failed', text: 'GIT' } } })).toBe(1)
    expect(calls).toBe(0)
    expect(h.err()).not.toContain('GIT')
  })
})

// ─── 0012 N1, N3, N4: the name rule ─────────────────────────────────────────

const USAGE_LINE =
  'Usage: pnpm create:challenge --name <slug> [--title <title>] ' +
  '[--backend flask|fastapi|php] [--difficulty easy|medium|hard] [--flag <flag>]\n'

describe('run: the number of a challenge called dist (0012 N41, N47)', () => {
  const numberOf = (put: (root: string) => void): unknown => {
    const root = makeRoot({ seed: null })
    put(root)
    run(['--name', 'foo'], harness(root).deps)
    return parseYaml(readFileSync(join(root, 'platform/challenge/foo/challenge.yaml'), 'utf-8')).number
  }
  it('N41: 7, the highest: foo gets 8', () => {
    expect(numberOf((root) => put(root, 'platform/challenge/dist/challenge.yaml', declaration(7)))).toBe(8)
  })
  const YAML = 'platform/challenge/dist/challenge.yaml'
  it.skipIf(NO_LINKS)('N47: a link, or in a linked folder: foo gets one more than the highest that was read', () => {
    expect(numberOf((root) => {
      put(root, 'elsewhere/challenge.yaml', declaration(7))
      mkdirSync(join(root, 'platform/challenge/dist'), { recursive: true })
      symlinkSync(join(root, 'elsewhere/challenge.yaml'), join(root, YAML))
    })).toBe(3)
    expect(numberOf((root) => {
      put(root, 'elsewhere/challenge.yaml', declaration(7))
      symlinkSync(join(root, 'elsewhere'), join(root, 'platform/challenge/dist'))
    })).toBe(3)
  })
  it.skipIf(platform() === 'win32' || process.getuid?.() === 0)('N47: the same for one that may not be read', () => {
    expect(numberOf((root) => { put(root, YAML, declaration(7)); chmodSync(join(root, YAML), 0o000) })).toBe(3)
  })
  it('N47: the same for one that is not YAML', () => {
    expect(numberOf((root) => put(root, YAML, `${declaration(7)}x: [`))).toBe(3)
  })
})

describe('run: a name the challenge cannot have (0012 D2)', () => {
  it('N1: dist is refused with NM2, nothing is written and keygen does not run', () => {
    const root = makeRoot({ seed: SENTINEL })
    const before = snapshot(root)
    const h = harness(root)
    expect(run(['--name', 'dist'], h.deps)).toBe(1)
    expect(h.err()).toBe(
      `Error: Invalid --name "dist". "dist" is reserved: the site never builds a page from a folder with that name.\n${USAGE_LINE}`,
    )
    expect(h.out()).toBe('')
    expect(h.calls).toEqual([])
    expect(snapshot(root)).toEqual(before)
  })

  it('N1: before a range.json that cannot be used', () => {
    const root = makeRoot({ seed: SENTINEL, tree: { ...DEFAULT_TREE, 'range.json': '{' } })
    const h = harness(root)
    expect(run(['--name', 'dist'], h.deps)).toBe(1)
    expect(h.err()).toMatch(/^Error: Invalid --name "dist"\. "dist" is reserved/)
  })

  it.each(['Dist', 'node_modules'])('N3, N4: %s keeps the message of the grammar', (name) => {
    const root = makeRoot({ seed: SENTINEL })
    const before = snapshot(root)
    const h = harness(root)
    expect(run(['--name', name], h.deps)).toBe(1)
    expect(h.err()).toBe(
      `Error: Invalid --name "${name}". Must be kebab-case (lowercase alphanumeric and hyphens only).\n${USAGE_LINE}`,
    )
    expect(snapshot(root)).toEqual(before)
  })

  it.each(['dist-1', 'a-dist', 'distx', 'build', 'out'])('N3: %s is created', (name) => {
    const root = makeRoot()
    const h = harness(root)
    expect(run(['--name', name], h.deps)).toBe(0)
    expect(existsSync(join(root, 'platform/challenge', name, 'challenge.yaml'))).toBe(true)
  })
})
