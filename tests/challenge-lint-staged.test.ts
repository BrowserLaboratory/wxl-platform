import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync, symlinkSync } from 'node:fs'
import { NO_LINKS } from './__helpers__/rangeGit'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { deriveSlugs, runLintStaged as lintWith, stagedLinkFolders } from '../scripts/challenge-lint-staged'
import { LOCALES } from '../.vitepress/locales'
import { SiteLayoutError } from '../.vitepress/layout-error'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// ── Fixture repository (revision 2.3: every fixture lives in a temporary directory) ─────────────
// A git repository under os.tmpdir() holding `platform/challenge/<slug>/{challenge.yaml,src/}` and
// one brief per locale named in `briefs`. The child environment carries no inherited GIT_* variable.

function gitEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {}
  for (const [k, v] of Object.entries(process.env)) if (!k.startsWith('GIT_')) env[k] = v
  return env
}

function git(root: string, ...args: string[]): string {
  const r = spawnSync('git', args, { cwd: root, env: gitEnv(), encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr}`)
  return r.stdout
}

// `runLintStaged` reads the index with the environment of this process: nothing of a hook that runs the tests.
for (const key of Object.keys(process.env)) if (key.startsWith('GIT_')) delete process.env[key]

/** These cases are not about git's ignore rules: git answers that nothing is ignored. */
const runLintStaged = (root: string, slugs: string[], paths?: string[], linkFolders?: string[]) =>
  lintWith(root, slugs, paths, () => ({ state: 'clear' }), linkFolders)

function brief(title = 'T'): string {
  return ['---', `title: ${title}`, 'layout: challenge', '---', '', `# ${title}`, ''].join('\n')
}

const VALID_DECLARATION = ['number: 1', 'backend: flask', 'app: app.py'].join('\n')

/** VA1 and VA2 (spec 0012), written out. */
const va1 = (app: string, line: number, call: string): string =>
  `${app} line ${line} calls ${call}…), which starts a server. A challenge runs inside the browser, where no server can start: ` +
  'if that line runs, the challenge does not. Remove the call, and the import of uvicorn if there is one.'
const va2 = (file: string): string =>
  `${file} mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; the app itself has no host to call.`

interface Chall {
  slug?: string
  /** challenge.yaml text; null writes no file (and no src/). */
  declaration?: string | null
  src?: Record<string, string> | null
  /** false creates no challenge directory at all. */
  directory?: boolean
  /** locale -> brief text; default one zh-TW brief. */
  briefs?: Record<string, string>
}

function writeChallenge(root: string, c: Chall = {}): void {
  const slug = c.slug ?? 's'
  const dir = join(root, 'platform', 'challenge', slug)
  if (c.directory !== false) {
    mkdirSync(dir, { recursive: true })
    const declaration = c.declaration === undefined ? VALID_DECLARATION : c.declaration
    if (declaration !== null) writeFileSync(join(dir, 'challenge.yaml'), declaration)
    const src = c.src === undefined ? { 'app.py': 'from flask import Flask', 'flag.txt': 'FLAG{test_case}' } : c.src
    if (src !== null) {
      for (const [name, content] of Object.entries(src)) {
        mkdirSync(dirname(join(dir, 'src', name)), { recursive: true })
        writeFileSync(join(dir, 'src', name), content)
      }
    }
  }
  for (const [locale, content] of Object.entries(c.briefs ?? { 'zh-TW': brief() })) {
    const briefDir = join(root, 'platform', locale, 'challenge', slug)
    mkdirSync(briefDir, { recursive: true })
    writeFileSync(join(briefDir, 'index.md'), content)
  }
}

/** A repository whose index holds the challenge: the hook goes by the index (0012, TQ9). */
function makeRepo(root: string, c: Chall = {}): void {
  git(root, 'init', '-q')
  writeChallenge(root, c)
  git(root, 'add', '-A', '-f', '.')
}

// Y88 (D122, D127): which staged paths name a challenge. Every input is tried relative, absolute
// and backslashed.
const FORMS: Array<[string, (p: string) => string]> = [
  ['relative', (p) => p],
  ['absolute', (p) => `/Users/dev/project/${p}`],
  ['backslash', (p) => `C:\\project\\${p.replace(/\//g, '\\')}`],
]
const Y88_TABLE: Array<[string, string[]]> = [
  ['platform/challenge/s/challenge.yaml', ['s']],
  ['platform/challenge/s/src/app.py', ['s']],
  ['platform/zh-TW/challenge/s/index.md', ['s']],
  ['platform/en/challenge/s/index.md', ['s']],
  ['platform/ja/challenge/s/index.md', []],
  ['platform/challenge/s.md', []],
  ['platform/en/guide/x.md', []],
]

describe('deriveSlugs', () => {
  describe('Y88: the staged path table', () => {
    for (const [formName, form] of FORMS) {
      it.each(Y88_TABLE)(`${formName}: %s`, (path, expected) => {
        expect(deriveSlugs([form(path)], LOCALES)).toEqual(expected)
      })
    }
  })

  it('only index.md is a brief (Y111, D127)', () => {
    expect(deriveSlugs([
      'platform/zh-TW/challenge/s/index.md',
      'platform/zh-TW/challenge/s/hints.md',
      'platform/zh-TW/challenge/t/diagram.png',
      'platform/zh-TW/challenge/u/notes.md',
    ], LOCALES)).toEqual(['s'])
    for (const path of [
      'platform/zh-TW/challenge/s/hints.md',
      'platform/zh-TW/challenge/t/diagram.png',
      'platform/zh-TW/challenge/u/notes.md',
    ]) {
      expect(deriveSlugs([path], LOCALES), path).toEqual([])
    }
  })

  it('deduplicates multiple files in the same challenge', () => {
    const result = deriveSlugs([
      'platform/zh-TW/challenge/sqli-demo/index.md',
      'platform/challenge/sqli-demo/src/app.py',
    ], LOCALES)
    expect(result).toEqual(['sqli-demo'])
  })

  it('derives slugs from multiple challenges', () => {
    const result = deriveSlugs([
      'platform/challenge/sqli-demo/src/app.py',
      'platform/en/challenge/php-demo/index.md',
    ], LOCALES)
    expect(result).toEqual(expect.arrayContaining(['sqli-demo', 'php-demo']))
    expect(result).toHaveLength(2)
  })

  it('returns empty array for non-challenge files', () => {
    expect(deriveSlugs(['scripts/foo.ts', 'README.md', 'package.json'], LOCALES)).toEqual([])
  })

  it('returns empty for empty input', () => {
    expect(deriveSlugs([], LOCALES)).toEqual([])
  })

  it('ignores files directly under platform/challenge/ (.gitkeep)', () => {
    expect(deriveSlugs(['platform/challenge/.gitkeep'], LOCALES)).toEqual([])
  })
})

describe('runLintStaged', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'lint-staged-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  it('catches backend/app extension mismatch (full validator check)', () => {
    // This check only exists in challenge-validate.ts, not in challenge-analyze.ts.
    makeRepo(tmpDir, {
      slug: 'bad-ext',
      declaration: ['number: 1', 'backend: flask', 'app: app.php'].join('\n'),
      src: { 'app.php': '<?php echo "hi"; ?>', 'flag.txt': 'FLAG{test_case}' },
    })

    const result = runLintStaged(tmpDir, ['bad-ext'])
    expect(result.hasErrors).toBe(true)
    expect(result.errors[0].messages.some((m) => m.startsWith('backend:'))).toBe(true)
  })

  it('passes when challenge is fully valid', () => {
    makeRepo(tmpDir, { slug: 'good-chall' })

    const result = runLintStaged(tmpDir, ['good-chall'])
    expect(result.hasErrors).toBe(false)
    expect(result.errors).toEqual([])
  })

  // Y69 (5b's P2): the analysis step looks the challenge up through discoverChallenges(root, P, slug);
  // before this, a stale signature found nothing and the step was skipped without a word.
  it.each([
    ['zh-TW (no range.json in the index)', undefined, { 'zh-TW': brief() }],
    ['en (range.json in the index)', '{"primaryLocale":"en"}', { en: brief() }],
  ] as const)('Y69, V5 (0012): a mention of localhost is a hint and stops nothing, P = %s', (_label, range, briefs) => {
    makeRepo(tmpDir, {
      briefs,
      src: { 'app.py': 'import requests\nrequests.get("http://127.0.0.1:8000")', 'flag.txt': 'FLAG{test_case}' },
    })
    if (range !== undefined) {
      writeFileSync(join(tmpDir, 'range.json'), range)
      git(tmpDir, 'add', 'range.json')
    }

    const result = runLintStaged(tmpDir, ['s'])
    expect(result).toEqual({ hasErrors: false, errors: [], hints: [{ slug: 's', messages: [va2('app.py')] }] })
  })

  it('V1, V6 (0012): a server start stops the commit, with the hints beside it', () => {
    makeRepo(tmpDir, { src: { 'app.py': "app.run(host='0.0.0.0')\n", 'flag.txt': 'FLAG{test_case}' } })
    expect(runLintStaged(tmpDir, ['s'])).toEqual({
      hasErrors: true,
      errors: [{ slug: 's', messages: [va1('app.py', 1, 'app.run(')] }],
      hints: [{ slug: 's', messages: [va2('app.py')] }],
    })
  })

  it('V5 (0012): a challenge that validation refuses is not analysed', () => {
    makeRepo(tmpDir, { src: { 'app.py': "H = 'localhost'\napp.run()\n", 'flag.txt': 'short' } })
    const result = runLintStaged(tmpDir, ['s'])
    expect(result.errors[0].messages.map((m) => m.split(':')[0])).toEqual(['flag-length', 'flag-shape'])
    expect(result.hints).toBeUndefined()
  })

  it.each(['flag{abcdefgh}', 'Ctf{abcdefgh}'])('V7 (0012): the flag %s passes', (flag) => {
    makeRepo(tmpDir, { src: { 'app.py': 'x = 1\n', 'flag.txt': flag } })
    expect(runLintStaged(tmpDir, ['s'])).toEqual({ hasErrors: false, errors: [] })
  })

  it.each(['FLAG{abcd efgh}', 'FLAG{abcd{efgh}}', 'secret-value-1'])('V8 (0012): the flag %s fails validation alone, in its own words', (flag) => {
    makeRepo(tmpDir, { src: { 'app.py': 'x = 1\n', 'flag.txt': flag } })
    expect(runLintStaged(tmpDir, ['s']).errors).toEqual([{ slug: 's', messages: [
      'flag-shape: flag is not FLAG{...} or CTF{...} shaped (one token, no braces or whitespace in the body); the white-box display copy cannot redact it by value',
    ] }])
  })

  it('catches invalid tools values (full validator check)', () => {
    makeRepo(tmpDir, {
      slug: 'bad-tools',
      declaration: ['number: 1', 'backend: flask', 'app: app.py', 'tools:', '  - browser', '  - nonexistent-tool'].join('\n'),
    })

    const result = runLintStaged(tmpDir, ['bad-tools'])
    expect(result.hasErrors).toBe(true)
    expect(result.errors[0].messages.some((m) => m.startsWith('declaration:') || m.startsWith('tools:'))).toBe(true)
  })

  describe('Y89: what a slug without a complete challenge reports', () => {
    const LS1 = 'incomplete challenge (missing challenge.yaml)'

    it.each([
      ['src/ only', {}],
      ['with a zh-TW brief', { briefs: { 'zh-TW': brief() } }],
    ] as Array<[string, Chall]>)('LS1: a challenge directory without challenge.yaml (%s)', (_name, extra) => {
      makeRepo(tmpDir, { declaration: null, briefs: {}, ...extra })
      expect(runLintStaged(tmpDir, ['s'])).toEqual({
        hasErrors: true,
        errors: [{ slug: 's', messages: [LS1] }],
      })
    })

    // 0012 TQ9: the index says whether a challenge is still there.
    describe('a challenge the index holds, or does not', () => {
      const removed = (slugs: string[], paths?: string[]): { errors: unknown[]; said: unknown[] } => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
        try {
          return { errors: runLintStaged(tmpDir, slugs, paths).errors, said: spy.mock.calls.flat() }
        } finally {
          spy.mockRestore()
        }
      }

      it.each(['dist', 's'])('%s, whole on disk and gone from the index, is removed', (slug) => {
        makeRepo(tmpDir, { slug })
        git(tmpDir, 'rm', '-r', '-q', '--cached', '.')
        expect(removed([slug])).toEqual({ errors: [], said: [`[pre-commit] ⊘ ${slug} (removed)`] })
      })

      it('what a retired challenge, an unlisted locale or a longer name holds does not count', () => {
        makeRepo(tmpDir)
        const others = ['.archive/challenge/s/challenge.yaml', 'platform/ja/challenge/s/index.md', 'platform/challenge/s-2/challenge.yaml', 'platform/en/challenge/s/hints.md']
        expect(removed(['s'], others)).toEqual({ errors: [], said: ['[pre-commit] ⊘ s (removed)'] })
      })

      it.each([
        ['one file under src/', 'platform/challenge/s/src/app.py'],
        ['the declaration folder itself, a link', 'platform/challenge/s'],
        ['a translation', 'platform/en/challenge/s/index.md'],
        ["a locale's folder itself, a link", 'platform/zh-TW/challenge/s'],
      ])('held in the index and missing on disk, it is refused: %s', (_name, path) => {
        makeRepo(tmpDir, { directory: false, briefs: {} })
        const { errors, said } = removed(['s'], [path])
        expect(errors).toEqual([{ slug: 's', messages: [
          'declaration: platform/challenge/s/challenge.yaml not found',
        ] }])
        expect(said).toEqual([])
      })
    })

    // 0012 TQ11: a challenge's own folder that is a link.
    describe('a folder that is a link in the index', () => {
      const LINK = ' is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there'

      it('is found by its place and its mode, and git is asked only for such a place', () => {
        const staged = ['platform/challenge/a', 'platform/en/challenge/b', 'platform/challenge/s.md', 'platform/ja/challenge/c', 'platform/challenge/gone', 'platform/challenge/a/src/x', '.archive/challenge/d']
        const links = ['platform/challenge/a', 'platform/en/challenge/b', 'platform/ja/challenge/c', 'platform/challenge/a/src/x']
        expect(stagedLinkFolders(tmpDir, staged, () => links)).toEqual(['platform/challenge/a', 'platform/en/challenge/b'])
        const never = (): string[] => { throw new Error('asked') }
        expect(stagedLinkFolders(tmpDir, ['platform/challenge/a/src/x', 'platform/zh-TW/challenge/a/index.md', 'README.md'], never)).toEqual([])
      })

      it('where the disk has a regular file in its place (core.symlinks false), it is refused all the same', () => {
        makeRepo(tmpDir)
        mkdirSync(join(tmpDir, 'platform/en/challenge'), { recursive: true })
        writeFileSync(join(tmpDir, 'platform/en/challenge/s'), '/outside')
        const link = 'platform/en/challenge/s'
        expect(runLintStaged(tmpDir, [], [link, 'platform/challenge/s/challenge.yaml'], [link])).toEqual({
          hasErrors: true, errors: [{ slug: 's', messages: [`git: ${link}${LINK}`] }],
        })
        // The declaration folder: said to be a link, not to lack a declaration.
        writeFileSync(join(tmpDir, 'platform/challenge/t'), '/outside')
        expect(runLintStaged(tmpDir, [], ['platform/challenge/t'], ['platform/challenge/t']).errors).toEqual([
          { slug: 't', messages: [`git: platform/challenge/t${LINK}`] },
        ])
      })

      it('there, a link counts among the ten that are named', () => {
        makeRepo(tmpDir)
        const link = 'platform/en/challenge/s'
        mkdirSync(join(tmpDir, 'platform/en/challenge'), { recursive: true })
        writeFileSync(join(tmpDir, link), '/outside')
        const ignored = Array.from({ length: 12 }, (_, i) => ({ path: `f${i}`, source: '.gitignore', line: '1', pattern: 'p', owner: 'own' as const }))
        const { errors } = lintWith(tmpDir, [], [link, 'platform/challenge/s/challenge.yaml'], () => ({ state: 'ignored', ignored }), [link])
        const [message] = errors[0].messages
        expect(errors[0].messages).toHaveLength(1)
        expect(message.startsWith(`git: ${link}${LINK}; git ignores f0 (`)).toBe(true)
        expect(message.match(/ is a symbolic link| \(\.gitignore:1: p\)/g)).toHaveLength(10)
        expect(message).toContain('f8 (.gitignore:1: p); and 3 more. Files git ignores')
      })

      it.skipIf(NO_LINKS)('there, for the declaration folder, together with a brief folder that the disk shows as a link', () => {
        mkdirSync(join(tmpDir, 'platform/challenge'), { recursive: true })
        mkdirSync(join(tmpDir, 'platform/en/challenge'), { recursive: true })
        git(tmpDir, 'init', '-q')
        writeFileSync(join(tmpDir, 'platform/challenge/s'), '/outside')
        symlinkSync('/outside', join(tmpDir, 'platform/en/challenge/s'))
        const both = ['platform/en/challenge/s', 'platform/challenge/s']
        expect(runLintStaged(tmpDir, [], both, both).errors).toEqual([
          { slug: 's', messages: [`git: platform/challenge/s${LINK}; platform/en/challenge/s${LINK}`] },
        ])
        // Also when only the hidden one is staged.
        expect(runLintStaged(tmpDir, [], both, ['platform/challenge/s']).errors[0].messages).toEqual([
          `git: platform/challenge/s${LINK}; platform/en/challenge/s${LINK}`,
        ])
      })

      it('there, for the primary locale: the brief is not called missing', () => {
        makeRepo(tmpDir)
        const link = 'platform/zh-TW/challenge/s'
        rmSync(join(tmpDir, link), { recursive: true })
        writeFileSync(join(tmpDir, link), '/outside')
        expect(runLintStaged(tmpDir, [], [link, 'platform/challenge/s/challenge.yaml'], [link]).errors).toEqual([
          { slug: 's', messages: [`git: ${link}${LINK}`] },
        ])
      })

      it('there, one check `git`, the link first; and nothing of it where the declaration cannot be used', () => {
        makeRepo(tmpDir)
        mkdirSync(join(tmpDir, 'platform/en/challenge'), { recursive: true })
        const link = 'platform/en/challenge/s'
        writeFileSync(join(tmpDir, link), '/outside')
        const ignoring = () => ({ state: 'ignored' as const, ignored: [{ path: 'p', source: '.gitignore', line: '1', pattern: 'p', owner: 'own' as const }] })
        const paths = [link, 'platform/challenge/s/challenge.yaml']
        const { errors } = lintWith(tmpDir, [], paths, ignoring, [link])
        expect(errors[0].messages).toHaveLength(1)
        expect(errors[0].messages[0]).toMatch(/^git: platform\/en\/challenge\/s is a symbolic link, .* itself there; git ignores p \(\.gitignore:1: p\)\./)
        writeFileSync(join(tmpDir, 'platform/challenge/s/challenge.yaml'), 'x: [')
        expect(runLintStaged(tmpDir, [], paths, [link]).errors[0].messages.map((m) => m.split(':')[0])).toEqual(['declaration'])
      })
    })

    // 0012 N7: the name comes before "incomplete challenge", for a reserved name only.
    it.each([['src/ only', { briefs: {} }], ['only a brief', { directory: false }]] as Array<[string, Chall]>)(
      'dist is refused by its name (%s)', (_name, extra) => {
        makeRepo(tmpDir, { slug: 'dist', declaration: null, ...extra })
        const { errors } = runLintStaged(tmpDir, ['dist'])
        expect(errors.map((e) => e.messages.length)).toEqual([1])
        expect(errors[0].messages[0]).toMatch(/^name: "dist" is reserved: the site never builds a page/)
      })

    it('Foo without challenge.yaml keeps LS1, and a removed dist is skipped', () => {
      makeRepo(tmpDir, { slug: 'Foo', declaration: null, briefs: {} })
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      try {
        expect(runLintStaged(tmpDir, ['Foo', 'dist'])).toEqual({ hasErrors: true, errors: [{ slug: 'Foo', messages: [LS1] }] })
        expect(spy.mock.calls).toEqual([['[pre-commit] ⊘ dist (removed)']])
      } finally {
        spy.mockRestore()
      }
    })

    it.each([
      ['nothing at all', {}],
      ['a ja brief, which does not count', { briefs: { ja: brief() } }],
    ] as Array<[string, Chall]>)('a removed challenge is skipped (%s)', (_name, extra) => {
      makeRepo(tmpDir, { directory: false, briefs: {}, ...extra })
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      try {
        const result = runLintStaged(tmpDir, ['s'])
        expect(result.hasErrors).toBe(false)
        expect(result.errors).toEqual([])
        expect(spy.mock.calls).toEqual([['[pre-commit] ⊘ s (removed)']])
      } finally {
        spy.mockRestore()
      }
    })

    it.each([
      ['only the zh-TW brief', { zh: true }],
      ['only the en brief (a translation under P=zh-TW)', { zh: false }],
    ])('VM1: a brief whose slug has no challenge directory (%s)', (_name, { zh }) => {
      makeRepo(tmpDir, { directory: false, briefs: { [zh ? 'zh-TW' : 'en']: brief() } })
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      try {
        const result = runLintStaged(tmpDir, ['s'])
        expect(result.hasErrors).toBe(true)
        expect(result.errors).toEqual([
          { slug: 's', messages: ['declaration: platform/challenge/s/challenge.yaml not found'] },
        ])
        expect(spy.mock.calls.flat().join('\n')).not.toContain('(removed)')
      } finally {
        spy.mockRestore()
      }
    })
  })

  describe('D122: P is read from the index', () => {
    const englishOnly: Chall = { briefs: { en: brief() } }

    it('D122: P comes from the index', () => {
      makeRepo(tmpDir, englishOnly)
      const range = join(tmpDir, 'range.json')
      writeFileSync(range, '{"primaryLocale":"en"}')
      git(tmpDir, 'add', 'range.json')
      writeFileSync(range, '{"primaryLocale":"zh-TW"}')

      const result = runLintStaged(tmpDir, ['s'])
      expect(result.errors).toEqual([])
      expect(result.hasErrors).toBe(false)
      expect(readFileSync(range, 'utf8')).toBe('{"primaryLocale":"zh-TW"}')
    })

    it('D122: an untracked range.json is not read', () => {
      makeRepo(tmpDir, englishOnly)
      writeFileSync(join(tmpDir, 'range.json'), '{"primaryLocale":"en"}')

      const result = runLintStaged(tmpDir, ['s'])
      expect(result.hasErrors).toBe(true)
      expect(result.errors).toEqual([
        {
          slug: 's',
          messages: [
            'brief (zh-TW): platform/zh-TW/challenge/s/index.md not found; every challenge has a brief in the primary locale (zh-TW)',
          ],
        },
      ])
    })
  })

  describe('D122 + D114 + D123: an unusable range.json in the index', () => {
    const PL_E01 =
      'PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.'
    const stageText = (root: string, text: string): void => {
      writeFileSync(join(root, 'range.json'), text)
      git(root, 'add', 'range.json')
    }
    const stageEntry = (root: string, mode: string, sha: string): void => {
      git(root, 'update-index', '--add', '--cacheinfo', `${mode},${sha},range.json`)
    }
    const UNKNOWN_SHA = 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef'

    const cells: Array<[string, string, string, (root: string) => void]> = [
      ['`{`', 'PL-E03', 'PL-E03: range.json is not valid JSON.', (r) => stageText(r, '{')],
      ['`[]`', 'PL-E04', 'PL-E04: range.json does not hold a JSON object.', (r) => stageText(r, '[]')],
      [
        'primaryLocale 1',
        'PL-E05',
        'PL-E05: "primaryLocale" in range.json is not a string: 1.',
        (r) => stageText(r, '{"primaryLocale":1}'),
      ],
      [
        'primaryLocale ja',
        'PL-E06',
        'PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.',
        (r) => stageText(r, '{"primaryLocale":"ja"}'),
      ],
      [
        'a symbolic link (120000)',
        'PL-E01',
        PL_E01,
        (r) => {
          writeFileSync(join(r, 'target.json'), '{')
          symlinkSync('target.json', join(r, 'range.json'))
          git(r, 'add', 'range.json')
        },
      ],
      ['a gitlink (160000)', 'PL-E01', PL_E01, (r) => stageEntry(r, '160000', UNKNOWN_SHA)],
      [
        'a regular entry whose blob is missing',
        'PL-E02',
        'PL-E02: range.json could not be read (unknown).',
        (r) => stageEntry(r, '100644', UNKNOWN_SHA),
      ],
    ]

    it.each(cells)('D122: unusable range.json in the index: %s', (_name, code, line, stage) => {
      // The slug's declaration is deliberately invalid: had any challenge been processed it would report.
      makeRepo(tmpDir, { declaration: 'backend: nope' })
      stage(tmpDir)
      // The working tree holds a valid range.json in every cell (a symbolic link is replaced).
      rmSync(join(tmpDir, 'range.json'), { force: true })
      writeFileSync(join(tmpDir, 'range.json'), '{"primaryLocale":"zh-TW"}')
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      try {
        let thrown: unknown
        try {
          runLintStaged(tmpDir, ['s'])
        } catch (err) {
          thrown = err
        }
        expect(thrown).toBeInstanceOf(SiteLayoutError)
        expect((thrown as SiteLayoutError).code).toBe(code)
        expect((thrown as SiteLayoutError).message.split('\n')[0]).toBe(line)
        expect(spy).not.toHaveBeenCalled()
      } finally {
        spy.mockRestore()
      }
    })
  })
})

describe('challenge-lint-staged command', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'lint-staged-cmd-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  // The script takes its root from the working directory, so nothing of the live tree is read or written.
  function run(...paths: string[]) {
    // The hook asks git what it ignores: nothing of this machine's own configuration may answer.
    const isolated = { HOME: tmpDir, XDG_CONFIG_HOME: join(tmpDir, 'xdg'), GIT_CONFIG_GLOBAL: join(tmpDir, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1' }
    const env = { ...gitEnv(), ...isolated, NODE_NO_WARNINGS: '1' }
    return spawnSync(
      process.execPath,
      ['--experimental-strip-types', join(REPO_ROOT, 'scripts', 'challenge-lint-staged.ts'), ...paths],
      { cwd: tmpDir, env, encoding: 'utf8' },
    )
  }

  const stageRange = (text: string): void => {
    writeFileSync(join(tmpDir, 'range.json'), text)
    git(tmpDir, 'add', 'range.json')
  }

  it('passes a valid English-only challenge when the index range.json names en', () => {
    makeRepo(tmpDir, { briefs: { en: brief() } })
    stageRange('{"primaryLocale":"en"}')
    const r = run('platform/en/challenge/s/index.md')
    expect(r.stderr).toBe('[pre-commit] ✓ s\n')
    expect(r.status).toBe(0)
  })

  it('V5 (0012): a hint alone: printed after the challenge, exit status 0', () => {
    makeRepo(tmpDir, { src: { 'app.py': 'x = 1\n', 'flag.txt': 'FLAG{test_case}', 'b.txt': 'localhost', 'a.txt': '127.0.0.1' } })
    const r = run('platform/challenge/s/src/app.py')
    expect(r.stderr).toBe(`[pre-commit] ✓ s\n  hint: ${va2('a.txt')}\n  hint: ${va2('b.txt')}\n`)
    expect(r.status).toBe(0)
  })

  it('V1, V6 (0012): two challenges, one that starts a server: each with its own hint, exit status 1', () => {
    makeRepo(tmpDir, { src: { 'app.py': "app.run(host='0.0.0.0')\n", 'flag.txt': 'FLAG{test_case}' } })
    writeChallenge(tmpDir, { slug: 'ok', src: { 'app.py': "H = 'localhost'\n", 'flag.txt': 'FLAG{test_case}' } })
    git(tmpDir, 'add', '-A', '-f', '.')
    const r = run('platform/challenge/s/src/app.py', 'platform/challenge/ok/src/app.py')
    expect(r.stderr).toBe(
      `[pre-commit] ✗ s\n  - ${va1('app.py', 1, 'app.run(')}\n  hint: ${va2('app.py')}\n[pre-commit] ✓ ok\n  hint: ${va2('app.py')}\n`,
    )
    expect(r.status).toBe(1)
  })

  it.skipIf(process.platform === 'win32')('TQ16 (0012): the app\'s name is printed in plain form', () => {
    const name = 'a\nb\u001b.py'
    makeRepo(tmpDir, {
      declaration: `number: 1\nbackend: flask\napp: ${JSON.stringify(name)}`,
      src: { [name]: "app.run(host='localhost')\n", 'flag.txt': 'FLAG{test_case}' },
    })
    const r = run('platform/challenge/s/challenge.yaml')
    expect(r.stderr).toBe(`[pre-commit] ✗ s\n  - ${va1('a\\nb\\u001b.py', 1, 'app.run(')}\n  hint: ${va2('a\\nb\\u001b.py')}\n`)
  })

  it('ignores a brief in a locale that is not on the list', () => {
    makeRepo(tmpDir, { directory: false, briefs: { ja: brief() } })
    const r = run('platform/ja/challenge/s/index.md')
    expect(r.status).toBe(0)
    expect(r.stderr).toBe('')
  })

  it('prints the PL line alone, with no class name or stack, and exits 1', () => {
    makeRepo(tmpDir)
    stageRange('{')
    const r = run('platform/zh-TW/challenge/s/index.md')
    expect(r.status).toBe(1)
    expect(r.stderr.split('\n')[0]).toBe('PL-E03: range.json is not valid JSON.')
    expect(r.stderr).not.toContain('[pre-commit]')
    expect(r.stderr).not.toContain('SiteLayoutError')
    expect(r.stderr).not.toContain('    at ')
  })

  it('reports a challenge directory without challenge.yaml', () => {
    makeRepo(tmpDir, { declaration: null })
    const r = run('platform/challenge/s/src/app.py')
    expect(r.status).toBe(1)
    expect(r.stderr).toBe('[pre-commit] ✗ s\n  - incomplete challenge (missing challenge.yaml)\n')
  })
})
