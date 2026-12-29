import {
  mkdtempSync, writeFileSync, mkdirSync, rmSync, existsSync, cpSync, realpathSync, symlinkSync,
  chmodSync, readdirSync, readFileSync, renameSync,
} from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { tmpdir, platform } from 'node:os'
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest'
import {
  discoverChallenges,
  validateChallenge,
  analyzeChallenge,
  formatBytes,
  formatAnalysis,
  formatSummaryTable,
  type ChallengeFile,
  type AnalysisResult,
} from '../scripts/challenge-analyze'
import type { Locale } from '../.vitepress/locales'
import { KEEPS_FORMS, NO_LINKS, NO_MODES } from './__helpers__/rangeGit'
import { isolatedEnv } from './__helpers__/preCommitRepo'

// ─── Helpers ────────────────────────────────────────────────────────────────

const DEFAULT_DECLARATION = [
  'backend: fastapi',
  'app: app.py',
  'source_visible: false',
  'difficulty: easy',
  'category: web',
  'tags: [test]',
  '',
].join('\n')

/**
 * A challenge in the new layout under `root`: platform/challenge/<slug>/{challenge.yaml,src/}
 * and, where `briefs` names them, platform/<locale>/challenge/<slug>/index.md. `primary`
 * (default zh-TW) fixes the briefPath of the returned ChallengeFile. Without `briefs`, both
 * locales get a brief titled "<slug> Challenge".
 */
function createChallenge(
  root: string,
  slug: string,
  opts: {
    declaration?: string
    appContent?: string
    flagContent?: string
    extraFiles?: Record<string, string>
    briefs?: Partial<Record<Locale, string>>
    primary?: Locale
  } = {},
): ChallengeFile {
  const slugDir = join(root, 'platform', 'challenge', slug)
  const srcDir = join(slugDir, 'src')
  mkdirSync(srcDir, { recursive: true })

  writeFileSync(join(slugDir, 'challenge.yaml'), opts.declaration ?? DEFAULT_DECLARATION)
  writeFileSync(join(srcDir, 'app.py'), opts.appContent ?? 'from fastapi import FastAPI\napp = FastAPI()\n')
  writeFileSync(join(srcDir, 'flag.txt'), opts.flagContent ?? 'FLAG{test_flag_123}\n')

  for (const [name, content] of Object.entries(opts.extraFiles ?? {})) {
    mkdirSync(join(srcDir, ...name.split('/').slice(0, -1)), { recursive: true })
    writeFileSync(join(srcDir, name), content)
  }

  const briefs = opts.briefs ?? {
    'zh-TW': `---\ntitle: "${slug} Challenge"\n---\n`,
    en: `---\ntitle: "${slug} Challenge"\n---\n`,
  }
  for (const [locale, text] of Object.entries(briefs)) {
    mkdirSync(join(root, 'platform', locale, 'challenge', slug), { recursive: true })
    writeFileSync(join(root, 'platform', locale, 'challenge', slug, 'index.md'), text)
  }

  const primary = opts.primary ?? 'zh-TW'
  return {
    slug,
    declarationPath: join(slugDir, 'challenge.yaml'),
    briefPath: join(root, 'platform', primary, 'challenge', slug, 'index.md'),
  }
}

const srcOf = (ch: ChallengeFile): string => join(dirname(ch.declarationPath), 'src')

// ─── Tests ──────────────────────────────────────────────────────────────────

describe('discoverChallenges', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'analyze-discover-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  const declaration = (slug: string) => join(root, 'platform', 'challenge', slug, 'challenge.yaml')
  const brief = (locale: string, slug: string) => join(root, 'platform', locale, 'challenge', slug, 'index.md')

  /** Y69 (D73, D89): a challenge is a folder holding challenge.yaml; nothing else is one. */
  function makeTree(): void {
    for (const slug of ['a', 'b']) {
      mkdirSync(join(root, 'platform', 'challenge', slug), { recursive: true })
      writeFileSync(declaration(slug), 'backend: flask\napp: app.py\n')
    }
    mkdirSync(join(root, 'platform', 'challenge', 'only-src', 'src'), { recursive: true })
    writeFileSync(join(root, 'platform', 'challenge', 'flat.md'), '---\ntitle: Flat\nbackend: flask\napp: app.py\n---\n')
    mkdirSync(join(root, 'platform', 'zh-TW', 'challenge', 'brief-only'), { recursive: true })
    writeFileSync(brief('zh-TW', 'brief-only'), '---\ntitle: Brief only\n---\n')
  }

  it.each(['zh-TW', 'en'] as const)('Y69: lists the folders holding challenge.yaml, with the brief of %s', (primary) => {
    makeTree()
    const found = discoverChallenges(root, primary)
    expect([...found].sort((x, y) => x.slug.localeCompare(y.slug))).toEqual([
      { slug: 'a', declarationPath: declaration('a'), briefPath: brief(primary, 'a') },
      { slug: 'b', declarationPath: declaration('b'), briefPath: brief(primary, 'b') },
    ])
  })

  it('Y69: briefPath is returned even when the primary-locale brief does not exist', () => {
    makeTree()
    expect(existsSync(brief('en', 'a'))).toBe(false)
    expect(discoverChallenges(root, 'en', 'a')).toEqual([
      { slug: 'a', declarationPath: declaration('a'), briefPath: brief('en', 'a') },
    ])
  })

  it('Y69: a flat .md, a folder with only src/, and a brief with no folder are not challenges', () => {
    makeTree()
    const slugs = discoverChallenges(root, 'zh-TW').map((c) => c.slug)
    expect(slugs).not.toContain('flat')
    expect(slugs).not.toContain('only-src')
    expect(slugs).not.toContain('brief-only')
    expect(discoverChallenges(root, 'zh-TW', 'flat')).toEqual([])
    expect(discoverChallenges(root, 'zh-TW', 'only-src')).toEqual([])
    expect(discoverChallenges(root, 'zh-TW', 'brief-only')).toEqual([])
  })

  it('Y69: filters by target slug', () => {
    makeTree()
    expect(discoverChallenges(root, 'zh-TW', 'a')).toEqual([
      { slug: 'a', declarationPath: declaration('a'), briefPath: brief('zh-TW', 'a') },
    ])
  })

  it('Y69: returns an empty array when the root has no platform/challenge', () => {
    expect(discoverChallenges(root, 'zh-TW')).toEqual([])
    expect(discoverChallenges(join(root, 'nope'), 'zh-TW')).toEqual([])
  })

  it('Y69: returns an empty array when the target slug does not exist', () => {
    makeTree()
    expect(discoverChallenges(root, 'zh-TW', 'nonexistent')).toEqual([])
  })
})

describe('validateChallenge', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'analyze-validate-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  it('returns no errors for a valid challenge', () => {
    const ch = createChallenge(tmpDir, 'valid-chall')
    expect(validateChallenge(ch)).toEqual([])
  })

  it('Y68: reports a missing challenge.yaml as exactly that', () => {
    const slugDir = join(tmpDir, 'platform', 'challenge', 'no-decl')
    mkdirSync(join(slugDir, 'src'), { recursive: true })
    expect(validateChallenge({
      slug: 'no-decl',
      declarationPath: join(slugDir, 'challenge.yaml'),
      briefPath: join(tmpDir, 'platform', 'zh-TW', 'challenge', 'no-decl', 'index.md'),
    })).toEqual(['No challenge.yaml found'])
  })

  it('Y68: reports YAML that does not parse as one error naming challenge.yaml', () => {
    const ch = createChallenge(tmpDir, 'bad-yaml', { declaration: 'backend: [flask\n' })
    const errors = validateChallenge(ch)
    expect(errors).toHaveLength(1)
    expect(errors[0].startsWith('Invalid YAML in challenge.yaml: ')).toBe(true)
    // The parser's own wording is not pinned (as for Y4); it must say something.
    expect(errors[0].slice('Invalid YAML in challenge.yaml: '.length).length).toBeGreaterThan(0)
  })

  const alias = (name: string, n: number) => `[${Array(n).fill(`*${name}`).join(', ')}]`
  it.each([
    ['an alias with no anchor', 'x: *nowhere\n'],
    ['an alias expansion over the limit', `a: &a [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]\nb: &b ${alias('a', 10)}\nc: &c ${alias('b', 10)}\nd: ${alias('c', 10)}\n`],
    ['a !!timestamp tag', 'd: !!timestamp 2001-01-01\n'],
    ['a !!set tag', 'tags: !!set {a: null}\n'],
    ['a !!merge tag', '!!merge x: {k: v}\n'],
    ['a mapping key that is not a scalar', '? [a]\n: 1\n'],
    ['an unresolved local tag', 'x: !foo bar\n'],
  ])('Y68 (D129): %s is invalid YAML, reported without a warning or a throw', (_name, extra) => {
    const ch = createChallenge(tmpDir, 'odd-yaml', { declaration: `backend: flask\napp: app.py\n${extra}` })
    const emitWarning = vi.spyOn(process, 'emitWarning').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
    let errors: string[] = []
    let emitted = -1
    try {
      errors = validateChallenge(ch)
    } finally {
      emitted = emitWarning.mock.calls.length + warn.mock.calls.length + stderr.mock.calls.length
      emitWarning.mockRestore()
      warn.mockRestore()
      stderr.mockRestore()
    }
    expect(errors).toHaveLength(1)
    expect(errors[0].startsWith('Invalid YAML in challenge.yaml: ')).toBe(true)
    expect(errors[0].slice('Invalid YAML in challenge.yaml: '.length).length).toBeGreaterThan(0)
    expect(emitted).toBe(0)
  })

  it('Y68: reports a file with several documents as invalid YAML, not as a half-read mapping', () => {
    const ch = createChallenge(tmpDir, 'two-docs', { declaration: 'backend: flask\napp: app.py\n---\nbackend: php\n' })
    const errors = validateChallenge(ch)
    expect(errors).toHaveLength(1)
    expect(errors[0].startsWith('Invalid YAML in challenge.yaml: ')).toBe(true)
  })

  it.each([
    ['an empty file', ''],
    ['a file holding only a comment', '# nothing here\n'],
    ['a scalar root', 'just text\n'],
  ])('Y68: %s keeps the existing "challenge config must be an object"', (_label, declaration) => {
    const ch = createChallenge(tmpDir, 'not-a-mapping', { declaration })
    expect(validateChallenge(ch)).toEqual(['challenge config must be an object'])
  })

  it('reports error when required fields are missing', () => {
    const ch = createChallenge(tmpDir, 'missing-fields', { declaration: 'difficulty: easy\n' })
    expect(validateChallenge(ch)).toEqual(['missing required field: backend'])
  })

  it('reports error when src/ directory is missing', () => {
    const slugDir = join(tmpDir, 'platform', 'challenge', 'no-src')
    mkdirSync(slugDir, { recursive: true })
    writeFileSync(join(slugDir, 'challenge.yaml'), 'backend: flask\napp: app.py\n')
    expect(validateChallenge({
      slug: 'no-src',
      declarationPath: join(slugDir, 'challenge.yaml'),
      briefPath: join(tmpDir, 'platform', 'zh-TW', 'challenge', 'no-src', 'index.md'),
    })).toEqual([`src/ directory not found: ${join(slugDir, 'src')}`])
  })

  it('reports error when app file is missing', () => {
    const ch = createChallenge(tmpDir, 'no-app', { declaration: 'backend: flask\napp: app.py\n' })
    const appPath = join(tmpDir, 'platform', 'challenge', 'no-app', 'src', 'app.py')
    rmSync(appPath)
    expect(validateChallenge(ch)).toEqual([`App file not found: ${appPath}`])
  })

  it('reports error when flag file is missing', () => {
    const ch = createChallenge(tmpDir, 'no-flag', { declaration: 'backend: flask\napp: app.py\n' })
    const flagPath = join(tmpDir, 'platform', 'challenge', 'no-flag', 'src', 'flag.txt')
    rmSync(flagPath)
    expect(validateChallenge(ch)).toEqual([`Flag file not found: ${flagPath}`])
  })

  // ── 0012 N49, N51: refused by the rule validation and keygen use, before anything is read ──
  const INSIDE = (example: string) => `Name a file inside the challenge's own src/ folder, by its path from there, such as ${example}.`
  const IR1 = (file: string) => `${file} is not, and does not lead to, a regular file. Put a regular file there.`

  it('N49: an app and a flag outside src/, files that are there, are refused in the words of the rule', () => {
    const ch = createChallenge(tmpDir, 'out', { declaration: 'backend: flask\napp: ../../../outside.py\nflag: ../../../outside.txt\n' })
    for (const name of ['outside.py', 'outside.txt']) writeFileSync(join(tmpDir, 'platform', name), 'x')
    expect(validateChallenge(ch)).toEqual([
      `app in challenge.yaml leads out of src/: "../../../outside.py". ${INSIDE('app.py')}`,
      `flag in challenge.yaml leads out of src/: "../../../outside.txt". ${INSIDE('flag.txt')}`,
    ])
  })

  it.skipIf(NO_LINKS)('N49: a linked app, and a linked flag.txt that no declaration names', () => {
    const ch = createChallenge(tmpDir, 'linked', { declaration: 'backend: flask\napp: app.py\n' })
    for (const name of ['app.py', 'flag.txt']) {
      rmSync(join(srcOf(ch), name))
      writeFileSync(join(tmpDir, name), 'x')
      symlinkSync(join(tmpDir, name), join(srcOf(ch), name))
    }
    expect(validateChallenge(ch)).toEqual([
      'app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.',
      'flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.',
    ])
  })

  it.skipIf(NO_LINKS)('N49: src itself a link, to a folder and to nothing: the link is said, as at the other entries', () => {
    const ch = createChallenge(tmpDir, 'srclink', { declaration: 'backend: flask\napp: app.py\nflag: flag.txt\n' })
    const linked = ['app', 'flag'].map((key) => `${key} in challenge.yaml goes through a symbolic link: src. Put the file or folder itself there.`)
    renameSync(srcOf(ch), join(tmpDir, 'moved'))
    symlinkSync(join(tmpDir, 'moved'), srcOf(ch))
    expect(validateChallenge(ch)).toEqual(linked)
    rmSync(srcOf(ch))
    symlinkSync(join(tmpDir, 'nowhere'), srcOf(ch))
    expect(validateChallenge(ch)).toEqual(linked)
  })

  it('N49: with no src/ at all, what the string alone says is said, and then that src/ is missing', () => {
    const ch = createChallenge(tmpDir, 'nosrc', { declaration: 'backend: flask\napp: ../x.py\nflag: C:f\n' })
    rmSync(srcOf(ch), { recursive: true })
    expect(validateChallenge(ch)).toEqual([
      `app in challenge.yaml leads out of src/: "../x.py". ${INSIDE('app.py')}`,
      `flag in challenge.yaml is an absolute path or begins with a drive letter: "C:f". ${INSIDE('flag.txt')}`,
      `src/ directory not found: ${srcOf(ch)}`,
    ])
  })

  it('N51: a folder in the place of a file that the analysis opens', () => {
    const ch = createChallenge(tmpDir, 'folders', { declaration: 'backend: flask\napp: app.py\n' })
    mkdirSync(join(srcOf(ch), '.fsignore'))
    expect(validateChallenge(ch)).toEqual([IR1('src/.fsignore')])
    rmSync(ch.briefPath)
    mkdirSync(ch.briefPath)
    expect(validateChallenge(ch)).toEqual([IR1('platform/zh-TW/challenge/folders/index.md'), IR1('src/.fsignore')])
    rmSync(ch.declarationPath)
    mkdirSync(ch.declarationPath)
    expect(validateChallenge(ch)).toEqual([IR1('challenge.yaml')])
  })

  it.skipIf(NO_LINKS)('N51: a linked .fsignore is used, or refused for what it leads to; a dangling one counts as absent', () => {
    const files = { 'notes.txt': 'localhost' }
    const declaration = 'backend: flask\napp: app.py\n'
    const ch = createChallenge(tmpDir, 'ignore', { declaration, extraFiles: files })
    const at = join(srcOf(ch), '.fsignore')
    writeFileSync(join(tmpDir, 'rules'), 'notes.txt\n')
    symlinkSync(join(tmpDir, 'rules'), at)
    expect(validateChallenge(ch)).toEqual([])
    expect(analyzeChallenge(ch).hints).toEqual([])
    rmSync(at)
    symlinkSync(join(tmpDir, 'nowhere'), at)
    expect(validateChallenge(ch)).toEqual([])
    expect(analyzeChallenge(ch).hints).toHaveLength(1)
    rmSync(at)
    symlinkSync(tmpDir, at)
    expect(validateChallenge(ch)).toEqual([IR1('src/.fsignore')])
    rmSync(at)
    symlinkSync('.fsignore', at)
    expect(validateChallenge(ch)).toEqual([
      'src/.fsignore could not be checked: the system answered ELOOP. It was not read. Put that right, then run the command again.',
    ])
  })

  it('N51: a primary brief that is not there is no fault: the slug is the title', () => {
    const ch = createChallenge(tmpDir, 'nobrief', { declaration: 'backend: flask\napp: app.py\n' })
    rmSync(ch.briefPath)
    expect(validateChallenge(ch)).toEqual([])
    expect(analyzeChallenge(ch).title).toBe('nobrief')
  })
})

describe('analyzeChallenge', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'analyze-analysis-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  it('returns correct metadata for a valid challenge', () => {
    const ch = createChallenge(tmpDir, 'test-chall', {
      declaration: [
        'backend: fastapi',
        'app: app.py',
        'source_visible: false',
        'difficulty: medium',
        'category: web',
        'tags: [sqli, fastapi]',
        '',
      ].join('\n'),
      briefs: { 'zh-TW': '---\ntitle: "Test Challenge"\n---\n' },
    })

    const result = analyzeChallenge(ch)

    expect(result.title).toBe('Test Challenge')
    expect(result.backend).toBe('fastapi')
    expect(result.difficulty).toBe('medium')
    expect(result.category).toBe('web')
    expect(result.tags).toEqual(['sqli', 'fastapi'])
  })

  // Y66 (D89): the title is the primary-locale brief's; everything else comes from challenge.yaml.
  it.each([
    ['zh-TW', '知的必要'],
    ['en', 'Need to Know'],
  ] as const)('Y66: with primary %s the title is %s, the rest comes from challenge.yaml', (primary, title) => {
    const root = join(tmpDir, primary)
    createChallenge(root, 'door', {
      declaration: [
        'backend: flask',
        'app: app.py',
        'difficulty: hard',
        'category: crypto',
        'tags: [a, b]',
        'tools: [code]',
        '',
      ].join('\n'),
      briefs: {
        'zh-TW': '---\ntitle: 知的必要\n---\n',
        en: '---\ntitle: Need to Know\n---\n',
      },
    })

    const result = analyzeChallenge(discoverChallenges(root, primary, 'door')[0])

    expect(result.title).toBe(title)
    expect(result.backend).toBe('flask')
    expect(result.difficulty).toBe('hard')
    expect(result.category).toBe('crypto')
    expect(result.tags).toEqual(['a', 'b'])
    expect(result.toolsSummary).toBe('browser, code')
    expect(formatAnalysis(result).split('\n')[0]).toBe(`=== ${title} ===`)
  })

  // Y67 (D89): "as today when title is absent" — the slug stands in for a title that cannot be read.
  it.each([
    ['only the other locale has a brief', { en: '---\ntitle: Need to Know\n---\n' }],
    ['the brief has no title key', { 'zh-TW': '---\ndescription: no title here\n---\n' }],
  ] as const)('Y67: the title is the slug when %s', (_label, briefs) => {
    const ch = createChallenge(tmpDir, 'door', { briefs, primary: 'zh-TW' })

    const result = analyzeChallenge(ch)

    expect(result.title).toBe('door')
    expect(formatAnalysis(result).split('\n')[0]).toBe('=== door ===')
  })

  it('counts files and sizes correctly', () => {
    const ch = createChallenge(tmpDir, 'size-test', {
      appContent: 'x'.repeat(100),
      flagContent: 'FLAG{test}\n',
    })

    const result = analyzeChallenge(ch)

    expect(result.totalFiles).toBe(2) // app.py + flag.txt
    expect(result.totalSizeBytes).toBeGreaterThan(0)
    // Estimated WASM is ~4x plaintext
    expect(result.estimatedWasmBytes).toBe(Math.ceil(result.totalSizeBytes * 4))
  })

  it('includes extra files in analysis', () => {
    const ch = createChallenge(tmpDir, 'extra-files', {
      extraFiles: {
        'templates/index.html': '<html>test</html>',
        'config.json': '{"key":"value"}',
      },
    })

    const result = analyzeChallenge(ch)

    expect(result.totalFiles).toBe(4) // app.py + flag.txt + index.html + config.json
    const names = result.files.map((f) => f.name).sort()
    expect(names).toContain('app.py')
    expect(names).toContain('flag.txt')
    expect(names).toContain('config.json')
    expect(names).toContain('templates/index.html')
  })

  // ── A server start (V1-V4, V20, V24) ──

  /** VA1, written out. */
  const va1 = (app: string, line: number, call: string): string =>
    `${app} line ${line} calls ${call}…), which starts a server. A challenge runs inside the browser, where no server can start: ` +
    'if that line runs, the challenge does not. Remove the call, and the import of uvicorn if there is one.'
  const declare = (backend: string, app = 'app.py'): string => `backend: ${backend}\napp: ${app}\ndifficulty: easy\n`
  /** The analysis of one challenge whose app holds `appContent`. */
  function analyzed(appContent: string, declaration = declare('flask'), extraFiles: Record<string, string> = {}): AnalysisResult {
    rmSync(join(tmpDir, 'platform'), { recursive: true, force: true })
    return analyzeChallenge(createChallenge(tmpDir, 's', { declaration, appContent, extraFiles }))
  }

  it('V1: the skeleton of released versions: app.run on the line after the guard', () => {
    const app = "from flask import Flask\napp = Flask(__name__)\n\nif __name__ == '__main__':\n    app.run(host='0.0.0.0', port=8000)\n"
    expect(analyzed(app).problems).toEqual([va1('app.py', 5, 'app.run(')])
  })

  it.each([
    ['on the guard\'s own line, single quotes', "if __name__ == '__main__': app.run()", 'app.run('],
    ['on the guard\'s own line, double quotes', 'if __name__ == "__main__": app.run()', 'app.run('],
    ['without the guard', 'app.run()', 'app.run('],
    ['indented by tabs', '\t\tapp.run()', 'app.run('],
    ['a space before the parenthesis', 'app.run ()', 'app.run('],
    ['uvicorn', 'uvicorn.run(app)', 'uvicorn.run('],
    ['uvicorn, imported on the guard\'s line', 'if __name__ == "__main__": import uvicorn; uvicorn.run(app)', 'uvicorn.run('],
  ])('V1, V2: %s, for either backend', (_label, line, call) => {
    for (const backend of ['flask', 'fastapi']) {
      expect(analyzed(`x = 1\n${line}\n`, declare(backend)).problems).toEqual([va1('app.py', 2, call)])
    }
  })

  it('V1: one problem, for the first line that matches', () => {
    expect(analyzed('x = 1\nuvicorn.run(app)\napp.run()\n').problems).toEqual([va1('app.py', 2, 'uvicorn.run(')])
  })

  it.each([
    ['CRLF', 'a = 1\r\nb = 2\r\napp.run()\r\n', 3],
    ['CR alone', 'a = 1\rb = 2\rapp.run()\r', 3],
    ['a byte-order mark', '\ufeffapp.run()\n', 1],
  ])('V24: %s', (_label, app, line) => {
    expect(analyzed(app).problems).toEqual([va1('app.py', line, 'app.run(')])
  })

  it.each(['server.py', 'server.txt'])('V1: the declaration names the file, whatever it is called: %s', (name) => {
    expect(analyzed('x = 1\n', declare('flask', name), { [name]: 'app.run()\n' }).problems).toEqual([va1(name, 1, 'app.run(')])
  })

  it.each([
    ['a comment', '# app.run()'],
    ['a comment after the guard', "if __name__ == '__main__': # app.run()"],
    ['another object', 'myapp.run()'],
    ['subprocess', 'subprocess.run(["id"])'],
    ['asyncio', 'asyncio.run(main())'],
    ['no call', 'f = app.run'],
    ['no call at the start of a line', 'app.run'],
    ['behind another condition on its line', 'if x: app.run()'],
    ['an import alone', 'import uvicorn'],
    ['an import and a call on one line', 'import uvicorn; uvicorn.run(app)'],
    ['a # in a string before the call', "if __name__ == '__main__': print('#'); app.run()"],
    ['on the line after the guard, behind an import', "if __name__ == '__main__':\n    import uvicorn; uvicorn.run(app)"],
    ['after U+2028 in a comment', '# x\u2028app.run()'],
    ['quotes that do not pair', `if __name__ == '__main__": app.run()`],
  ])('V3, V4: no problem: %s', (_label, line) => {
    expect(analyzed(`x = 1\n${line}\n`).problems).toEqual([])
  })

  it('V4: no problem in another file, nor in a php challenge', () => {
    expect(analyzed('x = 1\n', declare('flask'), { 'helper.py': 'app.run()\n' }).problems).toEqual([])
    expect(analyzed('x = 1\n', declare('php', 'x.py'), { 'x.py': 'app.run()\n' }).problems).toEqual([])
  })

  it.each([
    ['a line of a multi-line string', 'HELP = """\napp.run()\n"""\n', 2],
    ['under a condition that never holds', "if __name__ == 'nope':\n    app.run()\n", 2],
    ['a string on the guard\'s line (TQ15)', 'x = 1\nif __name__ == \'__main__\': print("; app.run(")\n', 2],
  ])('V20: a problem although nothing starts, a known limit: %s', (_label, app, line) => {
    expect(analyzed(app).problems).toEqual([va1('app.py', line, 'app.run(')])
  })

  // ── A mention of the local host (V5, V6) ──

  /** VA2, written out. */
  const va2 = (file: string): string =>
    `${file} mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; the app itself has no host to call.`

  it.each(['localhost', 'LOCALHOST', '127.0.0.1', '0.0.0.0'])('V5: %s in the app is a hint and no problem', (host) => {
    const result = analyzed(`BLOCK = ['${host}']\n`)
    expect(result.hints).toEqual([va2('app.py')])
    expect(result.problems).toEqual([])
  })

  it('V5: only the addresses themselves, anywhere in the file', () => {
    expect(analyzed("A = '127x0y0z1 0x0y0z0'\n").hints).toEqual([])
    expect(analyzed(`${'#'.repeat(70_000)}\n${'x = 1\n'.repeat(20_000)}H = 'localhost'\n`).hints).toEqual([va2('app.py')])
  })

  it('V5: one hint per file, sorted by UTF-16 code unit, also in a folder and in a file that is not text', () => {
    const result = analyzed('A = "localhost 127.0.0.1 0.0.0.0"\n', declare('flask'), {
      'a.txt': 'localhost', 'Z.txt': '127.0.0.1', 'templates/x.html': '0.0.0.0', 'templates-old.txt': 'localhost', 'none.txt': 'example.com',
    })
    // `-` sorts before `/`: a walk that visits sorted names gives the folder's file first.
    expect(result.hints).toEqual(['Z.txt', 'a.txt', 'app.py', 'templates-old.txt', 'templates/x.html'].map(va2))
    writeFileSync(join(tmpDir, 'platform/challenge/s/src/none.txt'), Buffer.from([0xff, 0xfe, 0x00, ...Buffer.from('localhost'), 0x80]))
    const again = analyzeChallenge(discoverChallenges(tmpDir, 'zh-TW', 's')[0])
    expect(again.hints).toContain(va2('none.txt'))
  })

  it('V6: a problem and a hint for the same file', () => {
    const result = analyzed("app.run(host='0.0.0.0')\n")
    expect(result.problems).toEqual([va1('app.py', 1, 'app.run(')])
    expect(result.hints).toEqual([va2('app.py')])
  })

  // ── What is analysed: the files keygen packs (D21, TQ13) ──

  /** The names, and that the two sums count those files and no other. */
  function packed(result: AnalysisResult): string[] {
    const bytes = result.files.reduce((sum, file) => sum + file.sizeBytes, 0)
    expect(result.files.every((file) => file.sizeBytes > 0)).toBe(true)
    expect([result.totalFiles, result.totalSizeBytes, result.estimatedWasmBytes]).toEqual([result.files.length, bytes, bytes * 4])
    return result.files.map((file) => file.name).sort()
  }

  it('V5: a file .fsignore names is not packed: no hint, not in the list, not in the sums', () => {
    const result = analyzed('x = 1\n', declare('flask'), {
      '.fsignore': 'notes.txt\ndocs/\n', 'notes.txt': 'localhost', 'docs/a.txt': 'localhost', 'venv/b.txt': 'localhost',
    })
    expect(result.hints).toEqual([])
    expect(packed(result)).toEqual(['app.py', 'flag.txt'])
  })

  it.each(['app.py', './app.py'])('V5: the app is packed whatever .fsignore says, and counts once (app: %s)', (app) => {
    const result = analyzed("app.run(host='localhost')\n", declare('flask', app), { '.fsignore': 'app.py\n' })
    expect(result.problems).toEqual([va1(app, 1, 'app.run(')])
    expect(result.hints).toEqual([va2('app.py')])
    expect(packed(result)).toEqual(['app.py', 'flag.txt'])
  })

  it('V5: an app that is not excluded counts once too', () => {
    expect(packed(analyzed('x = 1\n', declare('flask', './app.py')))).toEqual(['app.py', 'flag.txt'])
  })

  it('V5: a .fsignore that cannot be parsed counts as absent', () => {
    const result = analyzed('x = 1\n', declare('flask'), { '.fsignore': '[z-a]\n', 'notes.txt': 'localhost', 'venv/b.txt': 'localhost' })
    expect(result.hints).toEqual([va2('notes.txt')])
  })

  it('N49 (was N45): called by itself, with an app that points outside src/: nothing is looked at', () => {
    for (const app of ['../../../outside.py', '../src-old/app.py', join(tmpDir, 'platform', 'outside.py')]) {
      const ch = createChallenge(tmpDir, 'out', { declaration: declare('flask', JSON.stringify(app)), appContent: 'x = 1\n' })
      mkdirSync(join(tmpDir, 'platform/challenge/out/src-old'), { recursive: true })
      for (const path of ['platform/outside.py', 'platform/challenge/out/src-old/app.py']) writeFileSync(join(tmpDir, path), "app.run(host='localhost')\n")
      const result = analyzeChallenge(ch)
      expect([result.problems, result.hints, packed(result)]).toEqual([[], [], []])
    }
  })

  it.skipIf(NO_LINKS)('N49: called by itself, with an app or a flag that is a link: what it leads to is not read, by the scan either', () => {
    for (const [key, name] of [['app', 'app.py'], ['flag', 'flag.txt']]) {
      const ch = createChallenge(tmpDir, `by-itself-${key}`, { declaration: declare('flask'), extraFiles: { 'notes.txt': 'localhost' } })
      writeFileSync(join(tmpDir, name), "app.run(host='localhost')\n")
      rmSync(join(srcOf(ch), name))
      symlinkSync(join(tmpDir, name), join(srcOf(ch), name))
      const result = analyzeChallenge(ch)
      expect([result.problems, result.hints, packed(result)]).toEqual([[], [], []])
    }
  })

  it.skipIf(!KEEPS_FORMS)('N49: an app in the other Unicode form than on the disk is one file, under the name of the disk', () => {
    const disk = 'cafe\u0301.py'
    const ch = createChallenge(tmpDir, 'forms', { declaration: declare('flask', '"caf\\u00e9.py"'), extraFiles: { [disk]: 'app.run()\n' } })
    expect(validateChallenge(ch)).toEqual([])
    const result = analyzeChallenge(ch)
    expect(packed(result)).toEqual(['app.py', disk, 'flag.txt'])
    expect(result.problems).toEqual([va1('caf\u00e9.py', 1, 'app.run(')])
  })

  it.skipIf(process.platform === 'win32')('TQ19: of a file whose name holds a backslash and one in a folder, the one that mentions localhost is named', () => {
    expect(analyzed('x = 1\n', declare('flask'), { 'a\\b.txt': 'localhost', 'a/b.txt': '-' }).hints).toEqual([va2('a\\b.txt')])
    expect(analyzed('x = 1\n', declare('flask'), { 'a\\b.txt': '-', 'a/b.txt': 'localhost' }).hints).toEqual([va2('a/b.txt')])
  })

  it.skipIf(process.platform === 'win32')('TQ19: a file whose name holds a backslash is listed by its name', () => {
    expect(packed(analyzed('x = 1\n', declare('flask'), { 'a\\b.txt': '1', 'a/b.txt': '2' }))).toEqual(['a/b.txt', 'a\\b.txt', 'app.py', 'flag.txt'])
  })

  it('N45: an app that is inside src/ by a longer way is looked at; a folder is not read', () => {
    expect(analyzed('app.run()\n', declare('flask', 'sub/../app.py')).problems).toEqual([va1('sub/../app.py', 1, 'app.run(')])
    const folder = analyzed('x = 1\n', declare('flask', 'd.py'), { 'd.py/x.txt': 'app.run()\n' })
    expect(folder.problems).toEqual([])
    expect(packed(folder)).toEqual([])
  })

  it.skipIf(NO_MODES)('V5: a file that cannot be read is passed over, the app included', () => {
    const files = { 'closed.txt': 'localhost', 'open.txt': 'localhost' }
    const ch = createChallenge(tmpDir, 'closed', { declaration: declare('flask'), appContent: 'app.run()\n', extraFiles: files })
    const src = join(dirname(ch.declarationPath), 'src')
    for (const name of ['closed.txt', 'app.py']) chmodSync(join(src, name), 0o000)
    const result = analyzeChallenge(ch)
    expect([result.problems, result.hints]).toEqual([[], [va2('open.txt')]])
  })

  it.skipIf(NO_LINKS)('V5 (TQ14): links are followed, as keygen follows them', () => {
    const ch = createChallenge(tmpDir, 'linked', {})
    mkdirSync(join(tmpDir, 'elsewhere'))
    for (const name of ['f.txt', 'g.txt']) writeFileSync(join(tmpDir, 'elsewhere', name), 'localhost')
    symlinkSync(join(tmpDir, 'elsewhere/f.txt'), join(dirname(ch.declarationPath), 'src/one.txt'))
    symlinkSync(join(tmpDir, 'elsewhere'), join(dirname(ch.declarationPath), 'src/dir'), 'dir')
    expect(analyzeChallenge(ch).hints).toEqual(['dir/f.txt', 'dir/g.txt', 'one.txt'].map(va2))
  })

  it.each(['this-is-not-a-flag', 'flag{abcdefgh}', 'Ctf{abcdefgh}', 'FLAG{abcd efgh}', 'FLAG{abcd{efgh}}', 'secret-value-1'])(
    'V7, V8: the analysis says nothing of the flag: %s', (flagContent) => {
      const result = analyzeChallenge(createChallenge(tmpDir, 'f', { flagContent }))
      expect([result.problems, result.hints]).toEqual([[], []])
    })

  it('reports the injected browser for a list that omits it', () => {
    const ch = createChallenge(tmpDir, 'code-only-tools', {
      declaration: ['backend: flask', 'app: app.py', 'tools: [code]', ''].join('\n'),
    })

    expect(analyzeChallenge(ch).toolsSummary).toBe('browser, code')
  })

  it('does not call a duplicate-padded list "all enabled"', () => {
    const ch = createChallenge(tmpDir, 'dup-tools', {
      declaration: ['backend: flask', 'app: app.py', 'tools: [code, code, code, code, code]', ''].join('\n'),
    })

    expect(analyzeChallenge(ch).toolsSummary).toBe('browser, code')
  })

  it('lists tabs in canonical order, not the order the author wrote', () => {
    const ch = createChallenge(tmpDir, 'author-order', {
      declaration: ['backend: flask', 'app: app.py', 'tools: [code, network]', ''].join('\n'),
    })

    expect(analyzeChallenge(ch).toolsSummary).toBe('browser, network, code')
  })

  it('reports browser alone for an empty tools array', () => {
    const ch = createChallenge(tmpDir, 'empty-tools', {
      declaration: ['backend: flask', 'app: app.py', 'tools: []', ''].join('\n'),
    })

    expect(analyzeChallenge(ch).toolsSummary).toBe('browser')
  })

  it('names the tabs the default actually yields when tools is not set', () => {
    const ch = createChallenge(tmpDir, 'default-tools')

    expect(analyzeChallenge(ch).toolsSummary).toBe('browser, network, repeater, code (default)')
  })

  it('reports specific tools when set', () => {
    const ch = createChallenge(tmpDir, 'specific-tools', {
      declaration: ['backend: flask', 'app: app.py', 'source_visible: false', 'tools: [browser, code]', ''].join('\n'),
    })

    expect(analyzeChallenge(ch).toolsSummary).toBe('browser, code')
  })
})

describe('formatBytes', () => {
  it('formats bytes under 1KB', () => {
    expect(formatBytes(500)).toBe('500 B')
    expect(formatBytes(0)).toBe('0 B')
  })

  it('formats bytes as KB', () => {
    expect(formatBytes(1024)).toBe('1.00 KB')
    expect(formatBytes(1536)).toBe('1.50 KB')
    expect(formatBytes(10240)).toBe('10.00 KB')
  })
})

describe('formatAnalysis', () => {
  it('produces expected output structure', () => {
    const result: AnalysisResult = {
      slug: 'test-chall',
      title: 'Test Challenge',
      backend: 'fastapi',
      difficulty: 'easy',
      category: 'web',
      tags: ['test', 'demo'],
      files: [
        { name: 'app.py', sizeBytes: 1200 },
        { name: 'flag.txt', sizeBytes: 30 },
      ],
      totalFiles: 2,
      totalSizeBytes: 1230,
      estimatedWasmBytes: 4920,
      toolsSummary: 'browser, network, repeater, code (default)',
      problems: [],
      hints: [],
    }

    const output = formatAnalysis(result)

    expect(output).toContain('=== Test Challenge ===')
    expect(output).toContain('Backend:    fastapi')
    expect(output).toContain('Difficulty: easy')
    expect(output).toContain('Category:   web')
    expect(output).toContain('Tags:       test, demo')
    expect(output).toContain('app.py')
    expect(output).toContain('flag.txt')
    expect(output).toContain('Total:  2 files')
    expect(output).toContain('Est. WASM payload:')
    expect(output).toContain('Tools:    browser, network, repeater, code (default)')
    expect(output.endsWith('\n\nProblems:\n  (none)\n\nHints:\n  (none)')).toBe(true)
  })

  it('V12: shows problems and hints, names in plain form', () => {
    const result: AnalysisResult = {
      slug: 'warn-chall',
      title: 'Warn Challenge',
      backend: 'flask',
      difficulty: 'hard',
      category: 'web',
      tags: [],
      files: [],
      totalFiles: 0,
      totalSizeBytes: 0,
      estimatedWasmBytes: 0,
      toolsSummary: 'browser, network, repeater, code (default)',
      problems: ['a\nb.py starts'],
      hints: ['c\u001b.txt mentions', 'd.txt mentions'],
    }

    const output = formatAnalysis(result)

    expect(output.endsWith('\n\nProblems:\n  - a\\nb.py starts\n\nHints:\n  - c\\u001b.txt mentions\n  - d.txt mentions')).toBe(true)
  })
})

describe('formatSummaryTable', () => {
  it('produces a summary table', () => {
    const results: AnalysisResult[] = [
      {
        slug: 'chall-a',
        title: 'Challenge A',
        backend: 'flask',
        difficulty: 'easy',
        category: 'web',
        tags: [],
        files: [],
        totalFiles: 2,
        totalSizeBytes: 1024,
        estimatedWasmBytes: 4096,
        toolsSummary: 'browser, network, repeater, code (default)',
        problems: [],
        hints: [],
      },
      {
        slug: 'chall-b',
        title: 'Challenge B',
        backend: 'fastapi',
        difficulty: 'hard',
        category: 'web',
        tags: [],
        files: [],
        totalFiles: 5,
        totalSizeBytes: 5120,
        estimatedWasmBytes: 20480,
        toolsSummary: 'browser, code',
        problems: ['p'],
        hints: ['h1', 'h2'],
      },
    ]

    const output = formatSummaryTable(results)

    expect(output).toContain('=== Summary ===')
    expect(output).toContain('chall-a')
    expect(output).toContain('chall-b')
    expect(output).toContain('flask')
    expect(output).toContain('fastapi')
    const rows = output.split('\n')
    expect(rows.find((l) => l.startsWith('Slug'))).toMatch(/ Analysis$/)
    expect(rows.find((l) => l.startsWith('chall-a'))).toMatch(/ ok$/)
    expect(rows.find((l) => l.startsWith('chall-b'))).toMatch(/ 1 problem\(s\), 2 hint\(s\)$/)
    const only = (problems: string[], hints: string[]) => formatSummaryTable([{ ...results[0], problems, hints }]).split('\n')
    expect(only(['p'], []).find((l) => l.startsWith('chall-a'))).toMatch(/ KB +1 problem\(s\)$/)
    expect(only([], ['h']).find((l) => l.startsWith('chall-a'))).toMatch(/ KB +1 hint\(s\)$/)
    expect(output).toContain('Total challenges: 2')
  })
})

// ─── The CLI on a fixture tree (Y108; Y-q2: a temp copy, never the live tree) ──────────────
//
// `main` reads range.json first (D123), then discovers the challenges with P. Each case runs the
// real script, with --experimental-strip-types, in a copy of package.json, scripts/ and .vitepress/
// under os.tmpdir() whose node_modules is a symlink to the live one.

const LIVE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function copyToolingForAnalyze(): string {
  const copy = mkdtempSync(join(realpathSync(tmpdir()), 'wxl-analyze-fixture-'))
  const skip = [resolve(LIVE_ROOT, '.vitepress', 'dist'), resolve(LIVE_ROOT, '.vitepress', 'cache')]
  for (const rel of ['package.json', 'scripts', '.vitepress']) {
    cpSync(resolve(LIVE_ROOT, rel), resolve(copy, rel), {
      recursive: true,
      filter: (src) => !skip.some((d) => src === d || src.startsWith(`${d}/`)),
    })
  }
  symlinkSync(resolve(LIVE_ROOT, 'node_modules'), resolve(copy, 'node_modules'), 'dir')
  return copy
}

describe('challenge-analyze CLI on a fixture tree (temp copy)', () => {
  let root: string
  beforeAll(() => {
    root = copyToolingForAnalyze()
  })
  afterAll(() => {
    rmSync(root, { recursive: true, force: true })
  })
  afterEach(() => {
    rmSync(resolve(root, 'platform'), { recursive: true, force: true })
    rmSync(resolve(root, 'range.json'), { recursive: true, force: true })
  })

  const rangeJson = () => resolve(root, 'range.json')

  function run(args: string[]): { status: number; stdout: string; stderr: string } {
    const r = spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/challenge-analyze.ts', ...args], {
      cwd: root,
      encoding: 'utf-8',
      env: { ...process.env, NODE_NO_WARNINGS: '1' },
    })
    return { status: r.status ?? -1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' }
  }

  function writeDoor(): void {
    createChallenge(root, 'door', {
      declaration: 'backend: flask\napp: app.py\ndifficulty: easy\n',
      briefs: {
        'zh-TW': '---\ntitle: 知的必要\n---\n',
        en: '---\ntitle: Need to Know\n---\n',
      },
    })
  }

  function snapshotPlatform(): Record<string, string> {
    const out: Record<string, string> = {}
    for (const d of readdirSync(resolve(root, 'platform'), { recursive: true, withFileTypes: true })) {
      if (!d.isFile()) continue
      const path = resolve(d.parentPath, d.name)
      out[path] = readFileSync(path).toString('base64')
    }
    return out
  }

  it('Y108 (a): with no range.json the title comes from the zh-TW brief', () => {
    writeDoor()
    const r = run(['door'])
    expect(r.status).toBe(0)
    expect(r.stdout).toContain('=== 知的必要 ===')
    expect(r.stdout).not.toContain('Need to Know')
  }, 60_000)

  it('Y108 (b): with {"primaryLocale":"en"} the title comes from the en brief', () => {
    writeFileSync(rangeJson(), '{"primaryLocale":"en"}')
    writeDoor()
    const r = run(['door'])
    expect(r.status).toBe(0)
    expect(r.stdout).toContain('=== Need to Know ===')
    expect(r.stdout).not.toContain('知的必要')
  }, 60_000)

  it.each([
    ['a problem', "app.run(host='localhost')\n", ['Problems:', '  - app.py line 1 calls app.run(…), which', '', 'Hints:', '  - app.py mentions localhost']],
    ['a hint', "H = 'localhost'\n", ['Problems:', '  (none)', '', 'Hints:', '  - app.py mentions localhost']],
    ['neither', 'x = 1\n', ['Problems:', '  (none)', '', 'Hints:', '  (none)']],
  ])('V12: %s: printed, and exit status 0', (_label, appContent, tail) => {
    createChallenge(root, 'door', { declaration: 'backend: flask\napp: app.py\ndifficulty: easy\n', appContent })
    const r = run(['door'])
    expect([r.status, r.stderr]).toEqual([0, ''])
    const lines = r.stdout.trimEnd().split('\n').slice(-tail.length)
    tail.forEach((start, i) => expect(start.startsWith('  - ') ? lines[i].startsWith(start) : lines[i] === start).toBe(true))
  }, 60_000)

  it.skipIf(platform() === 'win32')('V12 (TQ16): the name of the app is printed in plain form', () => {
    const name = 'a\nb\u001b.py'
    createChallenge(root, 'door', { declaration: `backend: flask\napp: ${JSON.stringify(name)}\ndifficulty: easy\n`, extraFiles: { [name]: "app.run(host='localhost')\n" } })
    const r = run(['door'])
    expect(r.status).toBe(0)
    expect(r.stdout.split('Problems:\n')[1]).toMatch(/^ {2}- a\\nb\\u001b\.py line 1 calls app\.run\(…\), .*\n\nHints:\n {2}- a\\nb\\u001b\.py mentions /)
  }, 60_000)

  it.skipIf(platform() === 'win32')('N49 (was N45): an app outside src/ is refused before it is opened: one that is a FIFO keeps nothing waiting', () => {
    createChallenge(root, 'door', { declaration: 'backend: flask\napp: ../../../pipe.py\ndifficulty: easy\n' })
    expect(spawnSync('mkfifo', [resolve(root, 'platform/pipe.py')]).status).toBe(0)
    const r = spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/challenge-analyze.ts', 'door'], { cwd: root, encoding: 'utf-8', timeout: 10_000, env: { ...isolatedEnv(root), NODE_OPTIONS: '', NODE_NO_WARNINGS: '1' } })
    expect([r.signal, r.status, r.stdout]).toEqual([null, 1, ''])
    expect(r.stderr).toContain('    - app in challenge.yaml leads out of src/: "../../../pipe.py". Name a file ')
  }, 60_000)

  it('V12: a validation error still ends with 1, whatever the analysis would say', () => {
    writeDoor()
    rmSync(resolve(root, 'platform/challenge/door/src/flag.txt'))
    expect(run(['door']).status).toBe(1)
  }, 60_000)

  // The text is `.vitepress/primary-locale.ts`'s own (5a's Y36 table, as in keygen's RANGE_FAULTS).
  const RANGE_FAULTS: Array<[string, (path: string) => void, string]> = [
    ['PL-E01 range.json is a folder', (p) => mkdirSync(p), 'PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.'],
    ['PL-E03 not valid JSON', (p) => writeFileSync(p, '{'), 'PL-E03: range.json is not valid JSON.'],
    ['PL-E04 not an object', (p) => writeFileSync(p, '[]'), 'PL-E04: range.json does not hold a JSON object.'],
    ['PL-E05 not a string', (p) => writeFileSync(p, '{"primaryLocale":7}'), 'PL-E05: "primaryLocale" in range.json is not a string: 7.'],
    ['PL-E06 not on the list', (p) => writeFileSync(p, '{"primaryLocale":"ja"}'), 'PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.'],
  ]
  const E02: [string, (path: string) => void, string] = [
    'PL-E02 mode 000',
    (p) => { writeFileSync(p, '{}'); chmodSync(p, 0o000) },
    'PL-E02: range.json could not be read (EACCES).',
  ]

  function expectStopped(make: (path: string) => void, line: string): void {
    writeDoor()
    make(rangeJson())
    const before = snapshotPlatform()
    const r = run(['door'])
    expect(r.status).toBe(1)
    expect(r.stderr.split('\n')[0]).toBe(line)
    expect(r.stdout).not.toContain('===')
    expect(snapshotPlatform()).toEqual(before)
  }

  it.each(RANGE_FAULTS)('Y108 (c): %s stops the run before any challenge is analyzed', (_label, make, line) => {
    expectStopped(make, line)
  }, 60_000)

  it.skipIf(platform() === 'win32' || process.getuid?.() === 0)('Y108 (c): PL-E02 mode 000 stops the run before any challenge is analyzed', () => {
    expectStopped(E02[1], E02[2])
  }, 60_000)
})
