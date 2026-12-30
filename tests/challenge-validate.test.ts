import {
  mkdtempSync, writeFileSync, mkdirSync, rmSync, cpSync, realpathSync, renameSync, symlinkSync, chmodSync, readdirSync, readFileSync,
} from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { dirname, join, resolve, relative, sep } from 'node:path'
import { tmpdir, platform } from 'node:os'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest'
import { validateChallenge as validateWith, discoverChallenges } from '../scripts/challenge-validate'
import { askGit, type AskGit, type GitAnswer, type IgnoredPath } from '../scripts/ask-git'
import { KEEPS_FORMS, NO_LINKS, NO_MODES, WINDOWS, makeLab, type Lab } from './__helpers__/rangeGit'
import {
  upstreamOnlySkipReason,
  upstreamOnlyTitle,
  readManifest,
  isGitWorkTree,
  hasRootRangeJson,
} from './__helpers__/upstreamDecision'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** These cases are not about git: it answers that nothing is ignored, unless a case says otherwise. */
const validateChallenge = (root: string, slug: string, primary?: Parameters<typeof validateWith>[2], git: AskGit = () => ({ state: 'clear' })) =>
  validateWith(root, slug, primary, git)

// ── Fixture tree (revision 2.3: every fixture lives in a temporary directory) ─────────────────
// `<root>/platform/challenge/<slug>/{challenge.yaml,src/}` and one brief per locale named in `briefs`,
// at `<root>/platform/<locale>/challenge/<slug>/index.md`. `range.json` only when `rangeJson` is given
// (no file: the primary locale is zh-TW).

interface Tree {
  rangeJson?: string
  slug?: string
  /** challenge.yaml text; `null` writes no file. */
  declaration?: string | null
  /** files under src/; `null` writes no src/ directory. */
  src?: Record<string, string> | null
  /** locale -> brief text. Defaults to a valid zh-TW brief. */
  briefs?: Record<string, string>
}

const VALID_DECLARATION = ['number: 1', 'backend: fastapi', 'app: app.py'].join('\n')

function brief(title = 'T'): string {
  return ['---', `title: ${title}`, 'layout: challenge', '---', '', `# ${title}`, ''].join('\n')
}

function writeTree(root: string, tree: Tree = {}): string {
  const slug = tree.slug ?? 'x'
  const dir = join(root, 'platform', 'challenge', slug)
  mkdirSync(dir, { recursive: true })
  if (tree.rangeJson !== undefined) writeFileSync(join(root, 'range.json'), tree.rangeJson)
  const declaration = tree.declaration === undefined ? VALID_DECLARATION : tree.declaration
  if (declaration !== null) writeFileSync(join(dir, 'challenge.yaml'), declaration)
  const src = tree.src === undefined ? { 'app.py': 'from fastapi import FastAPI', 'flag.txt': 'flag{test_case}' } : tree.src
  if (src !== null) {
    mkdirSync(join(dir, 'src'), { recursive: true })
    for (const [name, content] of Object.entries(src)) {
      mkdirSync(dirname(join(dir, 'src', name)), { recursive: true })
      writeFileSync(join(dir, 'src', name), content)
    }
  }
  const briefs = tree.briefs ?? { 'zh-TW': brief() }
  for (const [locale, content] of Object.entries(briefs)) {
    const briefDir = join(root, 'platform', locale, 'challenge', slug)
    mkdirSync(briefDir, { recursive: true })
    writeFileSync(join(briefDir, 'index.md'), content)
  }
  return dir
}

describe('validateChallenge', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'challenge-validate-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  // ── Per-folder tests (re-homed on the locale-folder layout, D149) ───────────────────────────

  describe('per-folder structure', () => {
    it('passes all checks for valid challenge', () => {
      writeTree(tmpDir, {
        slug: 'test-challenge',
        declaration: ['number: 1', 'backend: fastapi', 'app: app.py', 'source_visible: false'].join('\n'),
      })

      const result = validateChallenge(tmpDir, 'test-challenge')
      expect(result.slug).toBe('test-challenge')
      expect(result.allPassed).toBe(true)
      expect(result.checks.every(c => c.passed)).toBe(true)
    })

    it('fails when backend does not match app file extension', () => {
      writeTree(tmpDir, {
        slug: 'bad-ext',
        declaration: ['backend: flask', 'app: app.php', 'source_visible: false'].join('\n'),
        src: { 'app.php': '<?php echo "hello"; ?>', 'flag.txt': 'flag{test_case}' },
      })

      const result = validateChallenge(tmpDir, 'bad-ext')
      const backendCheck = result.checks.find(c => c.label === 'backend')
      expect(backendCheck?.passed).toBe(false)
      expect(backendCheck?.message).toContain('.py')
    })

    it('fails when app file does not exist', () => {
      writeTree(tmpDir, {
        slug: 'no-app',
        declaration: ['backend: fastapi', 'app: app.py', 'source_visible: false'].join('\n'),
        src: { 'flag.txt': 'flag{test_case}' },
      })

      const result = validateChallenge(tmpDir, 'no-app')
      const appCheck = result.checks.find(c => c.label === 'app')
      expect(appCheck?.passed).toBe(false)
      expect(appCheck?.message).toContain('not found')
    })

    it('fails when flag file does not exist', () => {
      writeTree(tmpDir, {
        slug: 'no-flag',
        declaration: ['backend: fastapi', 'app: app.py', 'source_visible: false'].join('\n'),
        src: { 'app.py': 'print("hello")' },
      })

      const result = validateChallenge(tmpDir, 'no-flag')
      const flagCheck = result.checks.find(c => c.label === 'flag')
      expect(flagCheck?.passed).toBe(false)
      expect(flagCheck?.message).toContain('not found')
    })

    // The white-box build redacts the displayed source by replacing the flag's content
    // wherever it occurs. A short flag makes that replace hit ordinary identifiers, and
    // the build refuses it; validation is where an author first hears about it.
    it('fails when the flag is shorter than the redaction minimum', () => {
      writeTree(tmpDir, {
        slug: 'short-flag',
        declaration: ['backend: fastapi', 'app: app.py'].join('\n'),
        src: { 'app.py': 'print("hello")', 'flag.txt': 'admin\n' },
      })

      const result = validateChallenge(tmpDir, 'short-flag')
      const lengthCheck = result.checks.find(c => c.label === 'flag-length')
      expect(lengthCheck?.passed).toBe(false)
      expect(lengthCheck?.message).toMatch(/5 characters/)
      expect(lengthCheck?.message).toMatch(/at least 12/)
      expect(result.allPassed).toBe(false)
    })

    it('measures the flag after trimming, so a trailing newline does not count', () => {
      writeTree(tmpDir, {
        slug: 'trimmed-flag',
        declaration: ['backend: fastapi', 'app: app.py'].join('\n'),
        // Eleven visible characters plus a newline: twelve bytes, eleven after trim.
        src: { 'app.py': 'print("hello")', 'flag.txt': 'flag{abcde}\n' },
      })

      const result = validateChallenge(tmpDir, 'trimmed-flag')
      const lengthCheck = result.checks.find(c => c.label === 'flag-length')
      expect(lengthCheck?.passed).toBe(false)
      expect(lengthCheck?.message).toMatch(/11 characters/)
    })

    it('fails when the flag is long enough but not FLAG{...}/CTF{...} shaped', () => {
      writeTree(tmpDir, {
        slug: 'unshaped-flag',
        declaration: ['backend: fastapi', 'app: app.py'].join('\n'),
        src: { 'app.py': 'print("hello")', 'flag.txt': 'return request\n' },
      })

      const result = validateChallenge(tmpDir, 'unshaped-flag')
      expect(result.checks.find(c => c.label === 'flag-length')?.passed).toBe(true)
      const shapeCheck = result.checks.find(c => c.label === 'flag-shape')
      expect(shapeCheck?.passed).toBe(false)
      expect(shapeCheck?.message).toMatch(/not FLAG/)
      expect(result.allPassed).toBe(false)
    })

    it('supports custom flag path', () => {
      writeTree(tmpDir, {
        slug: 'custom-flag',
        declaration: ['number: 1', 'backend: flask', 'app: app.py', 'flag: secrets/flag.txt', 'source_visible: false'].join('\n'),
        src: { 'app.py': 'from flask import Flask', 'secrets/flag.txt': 'flag{custom}' },
      })

      const result = validateChallenge(tmpDir, 'custom-flag')
      expect(result.allPassed).toBe(true)
      const flagCheck = result.checks.find(c => c.label === 'flag')
      expect(flagCheck?.passed).toBe(true)
      expect(flagCheck?.message).toContain('secrets/flag.txt')
    })

    it('detects invalid tools', () => {
      writeTree(tmpDir, {
        slug: 'bad-tools',
        declaration: ['backend: fastapi', 'app: app.py', 'source_visible: false', 'tools:', '  - browser', '  - hacker-tool'].join('\n'),
        src: { 'app.py': 'print("hello")', 'flag.txt': 'flag{test_case}' },
      })

      // validateChallengeDeclaration catches the invalid tool before any other check
      const result = validateChallenge(tmpDir, 'bad-tools')
      expect(result.allPassed).toBe(false)
    })

    it('lists tabs in canonical order, not the order the author wrote', () => {
      writeTree(tmpDir, {
        slug: 'author-order',
        declaration: ['backend: fastapi', 'app: app.py', 'tools: [code, network]'].join('\n'),
      })

      const toolsCheck = validateChallenge(tmpDir, 'author-order').checks.find(c => c.label === 'tools')
      expect(toolsCheck?.message).toBe('[browser, network, code]')
    })

    it('names the tabs the default yields when tools is absent', () => {
      writeTree(tmpDir, {
        slug: 'no-tools',
        declaration: ['backend: fastapi', 'app: app.py'].join('\n'),
      })

      const toolsCheck = validateChallenge(tmpDir, 'no-tools').checks.find(c => c.label === 'tools')
      expect(toolsCheck?.message).toBe(
        'not specified (default: browser, network, repeater, code)',
      )
    })

    // Regression for the branch VALID_TOOLS shrinking flipped: with `terminal` gone,
    // an explicit list of every remaining tool now satisfies `rendered.length ===
    // VALID_TOOLS.length`, so the reported message switches from the explicit tab list
    // to 'all enabled'. Before the shrink this input reported '[browser, network,
    // repeater, code]'. Pin the new branch so the flip cannot happen again unnoticed.
    it('reports an explicit full tool list as all enabled', () => {
      writeTree(tmpDir, {
        slug: 'all-tools',
        declaration: ['backend: fastapi', 'app: app.py', 'tools:', '  - browser', '  - network', '  - repeater', '  - code'].join('\n'),
      })

      const toolsCheck = validateChallenge(tmpDir, 'all-tools').checks.find(c => c.label === 'tools')
      expect(toolsCheck?.passed).toBe(true)
      expect(toolsCheck?.message).toBe('all enabled')
    })

    it('validates .fsignore when present', () => {
      writeTree(tmpDir, {
        slug: 'with-fsignore',
        declaration: ['number: 1', 'backend: flask', 'app: app.py', 'source_visible: false'].join('\n'),
        src: { 'app.py': 'from flask import Flask', 'flag.txt': 'flag{test_case}', '.fsignore': '*.log\n__pycache__/\n' },
      })

      const result = validateChallenge(tmpDir, 'with-fsignore')
      expect(result.allPassed).toBe(true)
      const fsCheck = result.checks.find(c => c.label === '.fsignore')
      expect(fsCheck?.passed).toBe(true)
      expect(fsCheck?.message).toContain('parseable')
    })

    it('reports .fsignore not present when absent', () => {
      writeTree(tmpDir, {
        slug: 'no-fsignore',
        declaration: ['backend: flask', 'app: app.py', 'source_visible: false'].join('\n'),
        src: { 'app.py': 'from flask import Flask', 'flag.txt': 'flag{test_case}' },
      })

      const result = validateChallenge(tmpDir, 'no-fsignore')
      const fsCheck = result.checks.find(c => c.label === '.fsignore')
      expect(fsCheck?.passed).toBe(true)
      expect(fsCheck?.message).toContain('not present')
    })

    it('handles PHP backend correctly', () => {
      writeTree(tmpDir, {
        slug: 'php-test',
        declaration: ['number: 1', 'backend: php', 'app: index.php', 'source_visible: false'].join('\n'),
        src: { 'index.php': '<?php echo "hello"; ?>', 'flag.txt': 'flag{php_test_1}' },
      })

      const result = validateChallenge(tmpDir, 'php-test')
      expect(result.allPassed).toBe(true)
      const backendCheck = result.checks.find(c => c.label === 'backend')
      expect(backendCheck?.message).toContain('PHP')
    })
  })

  // ── Y30: a challenge with its declaration and the primary brief passes ─────────────────────

  describe('Y30', () => {
    it.each([
      ['P=zh-TW (no range.json), D+Pb', undefined, ['zh-TW']],
      ['P=zh-TW (no range.json), D+Pb+Tb', undefined, ['zh-TW', 'en']],
      ['P=en, D+Pb', '{"primaryLocale":"en"}', ['en']],
      ['P=en, D+Pb+Tb', '{"primaryLocale":"en"}', ['en', 'zh-TW']],
    ])('%s -> allPassed', (_name, rangeJson, locales) => {
      writeTree(tmpDir, { rangeJson, briefs: Object.fromEntries(locales.map((l) => [l, brief()])) })
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks.filter((c) => !c.passed)).toEqual([])
      expect(result.allPassed).toBe(true)
    })
  })

  // ── Y1 (validate half): the four upstream challenges, as committed ─────────────────────────

  const upstreamSkip = upstreamOnlySkipReason(
    process.env.GITHUB_REPOSITORY,
    readManifest(REPO_ROOT),
    isGitWorkTree(REPO_ROOT),
    hasRootRangeJson(REPO_ROOT),
  )
  describe.skipIf(upstreamSkip !== undefined)(
    upstreamOnlyTitle('Y1 (validate half)', upstreamSkip),
    () => {
      it.each(['door-is-open', 'just-a-preview', 'selected-excerpts', 'staff-only'])(
        '%s passes every check on the real tree (read only)',
        (slug) => {
          const result = validateChallenge(REPO_ROOT, slug)
          expect(result.checks.filter((c) => !c.passed)).toEqual([])
          expect(result.allPassed).toBe(true)
        },
      )

      // Y22: each upstream brief, both locales
      it.each(['door-is-open', 'just-a-preview', 'selected-excerpts', 'staff-only'])(
        '%s: both briefs pass (read only)',
        (slug) => {
          const checks = validateChallenge(REPO_ROOT, slug).checks
          expect(checks.find((c) => c.label === 'brief (zh-TW)')?.passed).toBe(true)
          expect(checks.find((c) => c.label === 'brief (en)')?.passed).toBe(true)
        },
      )
    },
  )
})

describe('validateChallenge: declaration, brief and structure checks', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'challenge-validate-d-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  const declarationCheck = (slug = 'x') => validateChallenge(tmpDir, slug).checks.find((c) => c.label === 'declaration')

  // ── Y12 (validate half): a non-string app ───────────────────────────────────────────────────
  describe('Y12 (validate half)', () => {
    it.each([
      ['app: 3', 'app must be a string, got number'],
      ['app: true', 'app must be a string, got boolean'],
      ['app: []', 'app must be a string, got object'],
    ])('%s -> declaration fails with %s', (appLine, message) => {
      writeTree(tmpDir, { declaration: ['number: 1', 'backend: fastapi', appLine].join('\n') })
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks.find((c) => c.label === 'declaration')).toEqual({ label: 'declaration', passed: false, message })
      expect(result.checks.find((c) => c.label === 'backend')).toBeUndefined()
      expect(result.allPassed).toBe(false)
    })
  })

  // ── Y9 (validate half): backend absent / null ───────────────────────────────────────────────
  describe('Y9 (validate half)', () => {
    it.each([
      ['backend absent', ['app: app.py']],
      ['backend null', ['backend:', 'app: app.py']],
    ])('%s -> declaration fails', (_name, lines) => {
      writeTree(tmpDir, { declaration: lines.join('\n') })
      expect(declarationCheck()).toEqual({ label: 'declaration', passed: false, message: 'missing required field: backend' })
    })
  })

  // ── Y14 (validate half): brief keys in challenge.yaml (VM5) ─────────────────────────────────
  describe('Y14 (validate half)', () => {
    const base = ['backend: fastapi', 'app: app.py']
    it.each([
      ['title alone', ['title: T'], 'title'],
      ['description alone', ['description: D'], 'description'],
      ['layout alone', ['layout: challenge'], 'layout'],
      ['all three, in file order', ['layout: challenge', 'title: T', 'description: D'], 'layout, title, description'],
    ])('%s -> VM5', (_name, extra, keys) => {
      writeTree(tmpDir, { declaration: [...base, ...extra].join('\n') })
      expect(declarationCheck()).toEqual({
        label: 'declaration',
        passed: false,
        message: `challenge.yaml carries brief key(s) ${keys}; title, description and layout belong in each brief's frontmatter`,
      })
    })
  })

  // ── Y2 (validate half): no challenge.yaml (VM1), under both P ───────────────────────────────
  describe('Y2 (validate half)', () => {
    it.each([
      ['P=zh-TW (no range.json)', undefined, 'zh-TW'],
      ['P=en', '{"primaryLocale":"en"}', 'en'],
    ])('%s: src/ and no challenge.yaml -> one failed declaration check', (_name, rangeJson, locale) => {
      writeTree(tmpDir, { rangeJson, declaration: null, briefs: { [locale]: brief() } })
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks).toEqual([
        { label: 'name', passed: true, message: 'x' },
        { label: 'declaration', passed: false, message: 'platform/challenge/x/challenge.yaml not found' },
      ])
      expect(result.allPassed).toBe(false)
    })
  })

  // ── Y3 / Y6 (validate half): not a YAML mapping (VM2) ───────────────────────────────────────
  describe('Y3 (validate half)', () => {
    it.each([
      ['a 0 byte file', ''],
      ['a comments-only file', '# nothing here\n# still nothing\n'],
    ])('%s -> VM2', (_name, text) => {
      writeTree(tmpDir, { declaration: text })
      expect(declarationCheck()).toEqual({ label: 'declaration', passed: false, message: 'challenge.yaml is not a YAML mapping' })
    })
  })

  describe('Y6 (validate half)', () => {
    it.each([
      ['a sequence', '- a\n- b\n'],
      ['a string', 'hello\n'],
      ['a number', '7\n'],
      ['null', 'null\n'],
    ])('root is %s -> VM2', (_name, text) => {
      writeTree(tmpDir, { declaration: text })
      expect(declarationCheck()).toEqual({ label: 'declaration', passed: false, message: 'challenge.yaml is not a YAML mapping' })
    })
  })

  // ── Y5 (validate half): two documents (VM4) ─────────────────────────────────────────────────
  describe('Y5 (validate half)', () => {
    it('two mappings separated by --- -> VM4', () => {
      writeTree(tmpDir, { declaration: 'backend: fastapi\napp: app.py\n---\nbackend: flask\napp: app.py\n' })
      expect(declarationCheck()).toEqual({ label: 'declaration', passed: false, message: 'challenge.yaml holds more than one YAML document' })
    })

    it('contrast: a single document that opens with --- still passes the declaration check', () => {
      writeTree(tmpDir, { declaration: '---\nnumber: 1\nbackend: fastapi\napp: app.py\n' })
      expect(declarationCheck()?.passed).toBe(true)
    })
  })

  // ── Y4 (validate half): unparseable YAML (VM3) ──────────────────────────────────────────────
  describe('Y4 (validate half)', () => {
    it('backend: [flask -> VM3 with a non-empty parser message', () => {
      writeTree(tmpDir, { declaration: 'backend: [flask\napp: app.py\n' })
      const check = declarationCheck()
      expect(check?.passed).toBe(false)
      expect(check?.message).toMatch(/^invalid YAML in challenge\.yaml: ./)
    })
  })

  // ── Y13: the number check, now reading challenge.yaml ──────────────────────────────────────
  describe('Y13', () => {
    it('number absent -> the number check names challenge.yaml', () => {
      writeTree(tmpDir, { declaration: ['backend: fastapi', 'app: app.py'].join('\n') })
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks.find((c) => c.label === 'number')).toEqual({
        label: 'number',
        passed: false,
        message: 'no `number` in challenge.yaml; assign one greater than every number ever assigned',
      })
      expect(result.allPassed).toBe(false)
    })

    it.each([
      ['0', 'number 0'],
      ['-1', 'number -1'],
      ['1.5', 'number 1.5'],
      ['"7"', 'number "7"'],
      ['"007"', 'number "007"'],
    ])('number: %s -> %s is not an integer greater than zero', (value, text) => {
      writeTree(tmpDir, { declaration: [`number: ${value}`, 'backend: fastapi', 'app: app.py'].join('\n') })
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks.find((c) => c.label === 'number')).toEqual({
        label: 'number',
        passed: false,
        message: `${text} is not an integer greater than zero`,
      })
      expect(result.allPassed).toBe(false)
    })
  })

  // ── Y104: the number's upper bound ──────────────────────────────────────────────────────────
  describe('Y104', () => {
    it('Number.MAX_SAFE_INTEGER passes the number check', () => {
      writeTree(tmpDir, { declaration: ['number: 9007199254740991', 'backend: fastapi', 'app: app.py'].join('\n') })
      expect(validateChallenge(tmpDir, 'x').checks.find((c) => c.label === 'number')?.passed).toBe(true)
    })

    it.each(['1e21', '9007199254740992'])('number: %s fails with the existing message', (value) => {
      writeTree(tmpDir, { declaration: [`number: ${value}`, 'backend: fastapi', 'app: app.py'].join('\n') })
      const check = validateChallenge(tmpDir, 'x').checks.find((c) => c.label === 'number')
      expect(check?.passed).toBe(false)
      expect(check?.message).toContain('is not an integer greater than zero')
    })
  })

  // ── Y20 (validate half): the retired fields are passed through silently ────────────────────
  describe('Y20 (validate half)', () => {
    const LEGACY: Record<string, string> = {
      fs: 'fs:\n  /flag.txt: flag.txt',
      fs_key: 'fs_key: abc',
      fsKeyParts: 'fsKeyParts: [a, b]',
      encryptedFs: 'encryptedFs: x',
      flag_verifier: 'flag_verifier: h',
    }
    const base = ['number: 1', 'backend: fastapi', 'app: app.py']
    const mentions = (message: string) => /\bfs\b|fs_key|fsKeyParts|encryptedFs|flag_verifier/.test(message)

    it.each([...Object.keys(LEGACY).map((k) => [k, [LEGACY[k]]] as const), ['all five', Object.values(LEGACY)] as const])(
      '%s -> allPassed, no warning, no message names it',
      (_name, lines) => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        try {
          writeTree(tmpDir, { declaration: [...base, ...lines].join('\n') })
          const result = validateChallenge(tmpDir, 'x')
          expect(result.allPassed).toBe(true)
          expect(warn.mock.calls.filter((args) => args.some((a) => /fs/.test(String(a))))).toEqual([])
          expect(result.checks.filter((c) => mentions(c.message))).toEqual([])
        } finally {
          warn.mockRestore()
        }
      },
    )
  })

  // ── Y103: the structure check (VM13, D117) ──────────────────────────────────────────────────
  describe('Y103', () => {
    it('stray entries are listed, sorted, without a trailing slash, dot-names left out', () => {
      const dir = writeTree(tmpDir)
      writeFileSync(join(dir, 'diagram.png'), 'x')
      writeFileSync(join(dir, 'index.md'), 'x')
      mkdirSync(join(dir, 'notes'))
      writeFileSync(join(dir, '.DS_Store'), 'x')
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks.find((c) => c.label === 'structure')).toEqual({
        label: 'structure',
        passed: false,
        message: 'platform/challenge/x/ holds diagram.png, index.md, notes; a challenge directory holds only src/ and challenge.yaml',
      })
      expect(result.allPassed).toBe(false)
    })

    it('only .DS_Store, src/ and challenge.yaml -> the check passes', () => {
      const dir = writeTree(tmpDir)
      writeFileSync(join(dir, '.DS_Store'), 'x')
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks.find((c) => c.label === 'structure')?.passed).toBe(true)
      expect(result.allPassed).toBe(true)
    })
  })

  // ── Briefs (Y24-Y29, Y31): the `brief (<L>)` checks ─────────────────────────────────────────
  const OTHER: Record<string, string> = { 'zh-TW': 'en', en: 'zh-TW' }
  const P_CASES: [string, string | undefined, string][] = [
    ['P=zh-TW', undefined, 'zh-TW'],
    ['P=en', '{"primaryLocale":"en"}', 'en'],
  ]
  const briefWith = (lines: string[]) => ['---', 'title: T', 'layout: challenge', ...lines, '---', '', '# T', ''].join('\n')
  const vm6 = (locale: string, keys: string) =>
    `platform/${locale}/challenge/x/index.md carries key(s) ${keys} that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/x/challenge.yaml`
  const briefCheck = (locale: string) => validateChallenge(tmpDir, 'x').checks.find((c) => c.label === `brief (${locale})`)

  /** Both locales carry a brief; `faulty` replaces the text of the one in `faultyLocale`. */
  function writeBothBriefs(rangeJson: string | undefined, faultyLocale: string, faulty: string): void {
    const other = OTHER[faultyLocale]
    writeTree(tmpDir, { rangeJson, briefs: { [faultyLocale]: faulty, [other]: brief() } })
  }

  // Y24: a declaration key in a brief
  describe('Y24', () => {
    const KEYS: [string, string][] = [
      ['backend', 'backend: flask'],
      ['number', 'number: 3'],
      ['tools', 'tools: [code]'],
      ['wasmModule', 'wasmModule: /x.wasm'],
    ]
    for (const [pName, rangeJson, primary] of P_CASES) {
      for (const [where, locale] of [['primary brief', primary], ['translation brief', OTHER[primary]]] as const) {
        it.each(KEYS)(`${pName}, ${where}, key %s -> VM6, other checks unaffected`, (key, line) => {
          writeBothBriefs(rangeJson, locale, briefWith([line]))
          const result = validateChallenge(tmpDir, 'x')
          expect(result.checks.find((c) => c.label === `brief (${locale})`)).toEqual({
            label: `brief (${locale})`,
            passed: false,
            message: vm6(locale, key),
          })
          expect(result.checks.find((c) => c.label === 'declaration')?.passed).toBe(true)
          expect(result.checks.find((c) => c.label === `brief (${OTHER[locale]})`)?.passed).toBe(true)
        })
      }
    }

    it.each(P_CASES)('%s: number and backend together are listed in file order', (_n, rangeJson, primary) => {
      writeBothBriefs(rangeJson, primary, briefWith(['number: 3', 'backend: flask']))
      expect(briefCheck(primary)?.message).toBe(vm6(primary, 'number, backend'))
    })
  })

  // Y25: the set is closed
  describe('Y25', () => {
    it.each([['outline', 'outline: x'], ['id', 'id: 7'], ['fs', 'fs: {a: b}'], ['head', 'head: [a]']])(
      'key %s -> VM6, declaration still passes',
      (key, line) => {
        writeBothBriefs(undefined, 'zh-TW', briefWith([line]))
        const result = validateChallenge(tmpDir, 'x')
        expect(result.checks.find((c) => c.label === 'brief (zh-TW)')).toEqual({
          label: 'brief (zh-TW)',
          passed: false,
          message: vm6('zh-TW', key),
        })
        expect(result.checks.find((c) => c.label === 'declaration')?.passed).toBe(true)
      },
    )
  })

  // Y26: title is a non-empty string (VM7), through validateChallengeBrief
  describe('Y26', () => {
    const rawBrief = (lines: string[]) => ['---', ...lines, '---', '', '# T', ''].join('\n')
    it.each([
      ['absent', ['layout: challenge']],
      ['null', ['title:', 'layout: challenge']],
      ['empty string', ["title: ''", 'layout: challenge']],
      ['a number', ['title: 2048', 'layout: challenge']],
    ])('title %s -> VM7', (_name, lines) => {
      writeBothBriefs(undefined, 'zh-TW', rawBrief(lines))
      expect(briefCheck('zh-TW')).toEqual({
        label: 'brief (zh-TW)',
        passed: false,
        message: 'platform/zh-TW/challenge/x/index.md: title must be a non-empty string',
      })
    })
  })

  // Y27: layout must be `challenge` (VM8)
  describe('Y27', () => {
    it.each([
      ['absent', ['title: T']],
      ['doc', ['title: T', 'layout: doc']],
      ['Challenge', ['title: T', 'layout: Challenge']],
    ])('layout %s -> VM8', (_name, lines) => {
      writeBothBriefs(undefined, 'zh-TW', ['---', ...lines, '---', '', '# T', ''].join('\n'))
      expect(briefCheck('zh-TW')).toEqual({
        label: 'brief (zh-TW)',
        passed: false,
        message: 'platform/zh-TW/challenge/x/index.md: layout must be challenge',
      })
    })
  })

  // Y28: description, when present, is a string (VM9)
  describe('Y28', () => {
    it.each([['42', 'description: 42'], ['[a]', 'description: [a]']])('description: %s -> VM9', (_name, line) => {
      writeBothBriefs(undefined, 'zh-TW', briefWith([line]))
      expect(briefCheck('zh-TW')).toEqual({
        label: 'brief (zh-TW)',
        passed: false,
        message: 'platform/zh-TW/challenge/x/index.md: description must be a string',
      })
    })
  })

  // Y29: a brief with no frontmatter block, or with frontmatter that does not parse (VM14, VM15)
  describe('Y29', () => {
    it('no frontmatter block -> VM14', () => {
      writeBothBriefs(undefined, 'zh-TW', '# Title\n')
      expect(briefCheck('zh-TW')).toEqual({
        label: 'brief (zh-TW)',
        passed: false,
        message: 'platform/zh-TW/challenge/x/index.md: no YAML frontmatter found',
      })
    })

    it('unparseable frontmatter -> VM15 with a non-empty parser message', () => {
      writeBothBriefs(undefined, 'zh-TW', ['---', 'title: [x', 'layout: challenge', '---', '', '# T', ''].join('\n'))
      const check = briefCheck('zh-TW')
      expect(check?.passed).toBe(false)
      expect(check?.message).toMatch(/^platform\/zh-TW\/challenge\/x\/index\.md: invalid YAML: ./)
    })
  })

  // Y31: the primary brief is missing (VM10), under both P and with / without a translation
  describe('Y31', () => {
    for (const [pName, rangeJson, primary] of P_CASES) {
      it.each([['no translation brief', false], ['a translation brief present', true]])(
        `${pName}, %s -> brief (${primary}) fails with VM10`,
        (_name, withTranslation) => {
          writeTree(tmpDir, { rangeJson, briefs: withTranslation ? { [OTHER[primary]]: brief() } : {} })
          const result = validateChallenge(tmpDir, 'x')
          expect(result.checks.find((c) => c.label === `brief (${primary})`)).toEqual({
            label: `brief (${primary})`,
            passed: false,
            message: `platform/${primary}/challenge/x/index.md not found; every challenge has a brief in the primary locale (${primary})`,
          })
          if (withTranslation) {
            expect(result.checks.find((c) => c.label === `brief (${OTHER[primary]})`)?.passed).toBe(true)
          } else {
            expect(result.checks.find((c) => c.label === `brief (${OTHER[primary]})`)).toBeUndefined()
          }
          expect(result.allPassed).toBe(false)
        },
      )
    }
  })

  // Y37: the primary locale is read from range.json in each of its four states
  describe('Y37', () => {
    it.each([
      ['range.json absent', undefined, 'zh-TW'],
      ['range.json {} (no primaryLocale)', '{}', 'zh-TW'],
      ['primaryLocale en', '{"primaryLocale":"en"}', 'en'],
      ['primaryLocale zh-TW', '{"primaryLocale":"zh-TW"}', 'zh-TW'],
    ])('%s -> VM10 names the %s brief', (_name, rangeJson, primary) => {
      writeTree(tmpDir, { rangeJson, briefs: {} })
      const check = validateChallenge(tmpDir, 'x').checks.find((c) => c.label.startsWith('brief ('))
      expect(check).toEqual({
        label: `brief (${primary})`,
        passed: false,
        message: `platform/${primary}/challenge/x/index.md not found; every challenge has a brief in the primary locale (${primary})`,
      })
    })
  })

  // Y23: a brief with title and layout only passes
  describe('Y23 (validate half)', () => {
    it.each(P_CASES)('%s: title and layout only -> both briefs pass, allPassed', (_n, rangeJson, primary) => {
      writeTree(tmpDir, { rangeJson, briefs: { [primary]: briefWith([]), [OTHER[primary]]: briefWith([]) } })
      const result = validateChallenge(tmpDir, 'x')
      expect(result.checks.filter((c) => c.label.startsWith('brief (')).map((c) => c.passed)).toEqual([true, true])
      expect(result.allPassed).toBe(true)
    })
  })

  // Y19 (validate clause): unknown declaration keys pass through unmentioned
  describe('Y19 (validate clause)', () => {
    it('id, commands and author in challenge.yaml -> allPassed, no message names them', () => {
      writeTree(tmpDir, { declaration: [VALID_DECLARATION, 'id: 7', 'commands: []', 'author: x'].join('\n') })
      const result = validateChallenge(tmpDir, 'x')
      expect(result.allPassed).toBe(true)
      expect(result.checks.filter((c) => /\bid\b|commands|author/.test(c.message))).toEqual([])
    })
  })

  // Y112 (brief half): the brief is parsed with the declaration's options (D129)
  describe('Y112 (brief half)', () => {
    it('a brief key `<<` is an ordinary key, refused with VM6 naming it, with no warning written', () => {
      const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
      const emit = vi.spyOn(process, 'emitWarning').mockImplementation(() => {})
      try {
        writeBothBriefs(undefined, 'zh-TW', briefWith(['<<: {x: 1}']))
        expect(briefCheck('zh-TW')).toEqual({ label: 'brief (zh-TW)', passed: false, message: vm6('zh-TW', '<<') })
        expect(stderr).not.toHaveBeenCalled()
        expect(emit).not.toHaveBeenCalled()
      } finally {
        stderr.mockRestore()
        emit.mockRestore()
      }
    })

    it('title twice -> VM15, with no warning written', () => {
      const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
      const emit = vi.spyOn(process, 'emitWarning').mockImplementation(() => {})
      try {
        writeBothBriefs(undefined, 'zh-TW', ['---', 'title: A', 'title: B', 'layout: challenge', '---', '', '# T', ''].join('\n'))
        const check = briefCheck('zh-TW')
        expect(check?.passed).toBe(false)
        expect(check?.message).toMatch(/^platform\/zh-TW\/challenge\/x\/index\.md: invalid YAML: ./)
        expect(stderr).not.toHaveBeenCalled()
        expect(emit).not.toHaveBeenCalled()
      } finally {
        stderr.mockRestore()
        emit.mockRestore()
      }
    })
  })

})

describe('discoverChallenges', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'discover-test-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  const writeDeclaration = (slug: string) => {
    mkdirSync(join(tmpDir, 'platform', 'challenge', slug), { recursive: true })
    writeFileSync(join(tmpDir, 'platform', 'challenge', slug, 'challenge.yaml'), 'backend: fastapi\napp: app.py\n')
  }
  const writeBriefFile = (locale: string, slug: string, file = 'index.md') => {
    mkdirSync(join(tmpDir, 'platform', locale, 'challenge', slug), { recursive: true })
    writeFileSync(join(tmpDir, 'platform', locale, 'challenge', slug, file), file.endsWith('.md') ? brief() : 'x')
  }

  it('discovers per-folder challenges', () => {
    writeDeclaration('challenge-b')
    writeDeclaration('challenge-a')

    expect(discoverChallenges(tmpDir)).toEqual(['challenge-a', 'challenge-b'])
  })

  it('filters by target slug (per-folder)', () => {
    writeDeclaration('alpha')
    writeDeclaration('beta')

    expect(discoverChallenges(tmpDir, 'alpha')).toEqual(['alpha'])
  })

  it('returns empty for non-existent directory', () => {
    expect(discoverChallenges(join(tmpDir, 'nonexistent'))).toEqual([])
  })

  // Y32: a challenge with no challenge directory is still found, through its brief(s), and reported
  describe('Y32', () => {
    it.each([
      ['only the primary brief', ['zh-TW']],
      ['only a translation brief', ['en']],
      ['both briefs', ['zh-TW', 'en']],
    ])('%s, no challenge directory -> discovered, declaration check fails with VM1', (_name, locales) => {
      for (const locale of locales) writeBriefFile(locale, 'x')
      expect(discoverChallenges(tmpDir)).toContain('x')
      expect(validateChallenge(tmpDir, 'x').checks).toEqual([
        { label: 'name', passed: true, message: 'x' },
        { label: 'declaration', passed: false, message: 'platform/challenge/x/challenge.yaml not found' },
      ])
    })
  })

  // Y111 (validate clause): only a brief folder's index.md makes a slug (D127)
  describe('Y111 (validate clause)', () => {
    it('hints.md beside index.md, a folder with no index.md and a folder with only notes.md', () => {
      writeDeclaration('s')
      writeBriefFile('zh-TW', 's')
      writeBriefFile('zh-TW', 's', 'hints.md')
      writeBriefFile('zh-TW', 't', 'diagram.png')
      writeBriefFile('zh-TW', 'u', 'notes.md')

      expect(discoverChallenges(tmpDir)).toEqual(['s'])
      expect(discoverChallenges(tmpDir, 't')).toEqual([])
      expect(discoverChallenges(tmpDir, 'u')).toEqual([])
    })
  })

  // Y33: only listed locales count
  describe('Y33', () => {
    it('a brief under platform/ja/ is not a challenge', () => {
      writeBriefFile('ja', 'x')
      expect(discoverChallenges(tmpDir)).toEqual([])
    })
  })
})

// ─── 0012 N5: the name of a challenge ────────────────────────────────────────

const NM4_DIST =
  '"dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, change the old name inside that spec, and keep the number: numbered short links keep pointing at the challenge, links that carry the old name do not.'
const NM4_GRAMMAR = ' is not a valid slug: lowercase letters, digits and hyphens only, and no hyphen at either end'

describe('the check `name` (0012 D3, D4)', () => {
  let root: string
  let outside: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'challenge-name-'))
    outside = mkdtempSync(join(tmpdir(), 'challenge-name-out-'))
  })
  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
    rmSync(outside, { recursive: true, force: true })
  })

  const DIST_ONLY = { slug: 'dist', checks: [{ label: 'name', passed: false, message: NM4_DIST }], allPassed: false }

  it('dist with a sound declaration: `name` fails and no other check runs', () => {
    writeTree(root, { slug: 'dist' })
    expect(validateChallenge(root, 'dist')).toEqual(DIST_ONLY)
  })

  it('dist named only by a brief', () => {
    writeTree(root, { slug: 'dist' })
    rmSync(join(root, 'platform/challenge'), { recursive: true })
    expect(discoverChallenges(root)).toEqual(['dist'])
    expect(validateChallenge(root, 'dist')).toEqual(DIST_ONLY)
  })

  it('a valid name passes first, with its slug as the message', () => {
    writeTree(root)
    expect(validateChallenge(root, 'x').checks.slice(0, 2).map((c) => [c.label, c.passed, c.message])).toEqual([
      ['name', true, 'x'],
      ['declaration', true, 'valid challenge.yaml with required keys'],
    ])
  })

  it('Foo fails `name`, and the other checks run as today', () => {
    writeTree(root, { slug: 'Foo' })
    const { checks, allPassed } = validateChallenge(root, 'Foo')
    expect(checks[0]).toEqual({ label: 'name', passed: false, message: `"Foo"${NM4_GRAMMAR}` })
    expect(checks.map((c) => c.label)).toEqual(expect.arrayContaining(['declaration', 'number', 'app', 'flag', 'structure', 'brief (zh-TW)']))
    expect(checks.slice(1).every((c) => c.passed)).toBe(true)
    expect(allPassed).toBe(false)
  })

  it('a name with a line feed is quoted', () => {
    writeTree(root, { slug: 'a\nb' })
    expect(validateChallenge(root, 'a\nb').checks[0].message).toBe(`"a\\nb"${NM4_GRAMMAR}`)
  })

  it.skipIf(NO_LINKS).each([
    ['a link to a folder', 'platform/challenge/dist', true],
    ['a dangling link', 'platform/challenge/dist', false],
    ["a locale's folder, a link", 'platform/en/challenge/dist', true],
    ["a locale's folder, a dangling link", 'platform/en/challenge/dist', false],
  ])('%s called dist is discovered, whatever is behind it', (_name, rel, there) => {
    writeTree(root)
    mkdirSync(dirname(join(root, rel)), { recursive: true })
    symlinkSync(there ? outside : join(outside, 'nowhere'), join(root, rel))
    expect(discoverChallenges(root)).toEqual(['dist', 'x'])
    expect(validateChallenge(root, 'dist')).toEqual(DIST_ONLY)
  })

  it.skipIf(NO_LINKS)('a folder of a locale called dist is a challenge only with an index.md (D127), a dangling one included', () => {
    writeTree(root)
    const folder = join(root, 'platform/en/challenge/dist')
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, 'notes.md'), 'notes')
    expect(discoverChallenges(root)).toEqual(['x'])
    symlinkSync(join(outside, 'nowhere'), join(folder, 'index.md'))
    expect(discoverChallenges(root)).toEqual(['dist', 'x'])
  })

  it.skipIf(NO_LINKS)('a linked folder of another name is as little a challenge as before', () => {
    writeTree(root)
    for (const name of ['logs', 'node_modules']) symlinkSync(outside, join(root, 'platform/challenge', name))
    expect(discoverChallenges(root)).toEqual(['x'])
  })
})

// ─── 0012 D7: the check `git` ────────────────────────────────────────────────

const LINK = ' is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there'
const WHY = (change = 'change the rule') =>
  `. Files git ignores are not in a commit, so the published site is built without them: rename the challenge, ${change}, or, for a file under src/ the challenge does not need, name it in src/.fsignore`
const OUTER_WHY = `${WHY('change the rule in the repository above, or make this folder a repository of its own (git init)')}. git init settles only the rules from above: check again afterwards`
const PASSED = { label: 'git', passed: true, message: 'git ignores none of its files' }
const gitCheck = (result: { checks: Array<{ label: string }> }) => result.checks.find((c) => c.label === 'git')

describe('the check `git` (0012 D7), the real git', () => {
  let lab: Lab
  let root: string
  beforeEach(() => {
    lab = makeLab()
    root = lab.repository('range')
  })
  afterEach(() => { lab.remove() })
  const git: AskGit = (r, paths) => askGit(r, paths, { env: lab.env })
  const check = (slug: string) => gitCheck(validateWith(root, slug, 'zh-TW', git))
  const failed = (message: string) => ({ label: 'git', passed: false, message })

  it('N27: an untracked challenge called logs, and N28: the same one added with -f', () => {
    writeTree(root, { slug: 'logs', briefs: { en: brief(), 'zh-TW': brief() } })
    lab.put({ 'range/.gitignore': 'logs/\n' })
    const rule = '(.gitignore:1: logs/)'
    expect(check('logs')).toEqual(failed(
      `git ignores platform/challenge/logs/challenge.yaml ${rule}; platform/en/challenge/logs/index.md ${rule}; platform/zh-TW/challenge/logs/index.md ${rule}; platform/challenge/logs/src/app.py ${rule}; platform/challenge/logs/src/flag.txt ${rule}${WHY()}`,
    ))
    expect(validateWith(root, 'logs', 'zh-TW', git).allPassed).toBe(false)
    lab.git('range', 'add', '-f', '.')
    expect(check('logs')).toEqual(PASSED)
  })

  it('N29: ignored files that keygen packs, in a tracked challenge; N30: those it does not pack', () => {
    writeTree(root)
    lab.put({ 'range/.gitignore': '.env\n*.log\n__pycache__/\n*.wasm\n*.txt\n.fsignore\n' })
    lab.git('range', 'add', '-f', '.')
    lab.put({
      'range/platform/challenge/x/src/__pycache__/a.pyc': '',
      'range/platform/public/challenge/x/runtime.wasm': '',
      'range/platform/challenge/x/src/skipped.log': '',
      'range/platform/challenge/x/src/.fsignore': 'skipped.log\n',
    })
    lab.git('range', 'add', '-f', 'platform/challenge/x/src/.fsignore')
    expect(check('x')).toEqual(PASSED)
    lab.put({ 'range/platform/challenge/x/src/sub/.env': '', 'range/platform/challenge/x/src/debug.log': '' })
    expect(check('x')).toEqual(failed(
      `git ignores platform/challenge/x/src/debug.log (.gitignore:2: *.log); platform/challenge/x/src/sub/.env (.gitignore:1: .env)${WHY()}`))
  })

  it('N29: an ignored .fsignore, app and flag, which .fsignore names; N31: an ignored translation', () => {
    writeTree(root, { src: { 'app.py': '', 'flag.txt': 'FLAG{long_enough}', '.fsignore': 'app.py\nflag.txt\n' }, briefs: { 'zh-TW': brief(), en: brief() } })
    lab.put({ 'range/.gitignore': 'app.py\nflag.txt\n.fsignore\nplatform/en/\n' })
    const at = 'platform/challenge/x/src'
    expect(check('x')).toEqual(failed(
      `git ignores platform/en/challenge/x/index.md (.gitignore:4: platform/en/); ${at}/app.py (.gitignore:1: app.py); ${at}/flag.txt (.gitignore:2: flag.txt); ${at}/.fsignore (.gitignore:3: .fsignore)${WHY()}`))
  })

  it('N39: an .fsignore that cannot be parsed fails its own check, and the built-in exclusions stay', async () => {
    writeTree(root, { src: { 'app.py': '', 'flag.txt': 'FLAG{long_enough}', '.fsignore': '[z-a]\n', 'debug.log': '', '__pycache__/x.pyc': '' } })
    lab.put({ 'range/.gitignore': '*.log\n__pycache__/\n' })
    const result = validateWith(root, 'x', 'zh-TW', git)
    expect(result.checks.find((c) => c.label === '.fsignore')).toMatchObject({ passed: false, message: expect.stringMatching(/^parse error: /) })
    expect(gitCheck(result)).toEqual(failed(`git ignores platform/challenge/x/src/debug.log (.gitignore:1: *.log)${WHY()}`))
  })

  it('N46: twelve ignored files: the first ten, in order', () => {
    const names = Array.from({ length: 12 }, (_, i) => `d${String(i).padStart(2, '0')}.log`)
    writeTree(root, { src: { 'app.py': '', 'flag.txt': 'FLAG{long_enough}', ...Object.fromEntries(names.map((n) => [n, ''])) } })
    lab.put({ 'range/.gitignore': '*.log\n' })
    const named = names.slice(0, 10).map((n) => `platform/challenge/x/src/${n} (.gitignore:1: *.log)`).join('; ')
    expect(check('x')).toEqual(failed(`git ignores ${named}; and 2 more${WHY()}`))
  })
})

// 0012 N35. Only upstream: a teacher's challenges are not known here.
const N35_SKIP = upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(REPO_ROOT), isGitWorkTree(REPO_ROOT), hasRootRangeJson(REPO_ROOT))
it.skipIf(N35_SKIP !== undefined)(upstreamOnlyTitle('N35: every check of the command passes for the four challenges, in a fresh clone', N35_SKIP), () => {
  const lab = makeLab()
  try {
    lab.git('.', 'clone', '-q', '--shared', REPO_ROOT, 'clone')
    symlinkSync(join(REPO_ROOT, 'node_modules'), join(lab.base, 'clone/node_modules'), 'junction')
    const res = spawnSync(process.execPath, ['--experimental-strip-types', join(lab.base, 'clone/scripts/challenge-validate.ts')], {
      cwd: join(lab.base, 'clone'), encoding: 'utf8', timeout: 30_000, env: { ...lab.env, NODE_NO_WARNINGS: '1' },
    })
    expect(res.stdout.match(/^ {2}\u2713 git: git ignores none of its files$/gm)).toHaveLength(4)
    expect(res.stdout).not.toContain('\u2717')
    expect(res.status, res.stderr).toBe(0)
  } finally {
    lab.remove()
  }
}, 60_000)

describe('the check `git` (0012 D7), what is said', () => {
  let root: string
  let asked: string[][]
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'challenge-git-'))
    asked = []
  })
  afterEach(() => { rmSync(root, { recursive: true, force: true }) })
  const src = (name: string): string => join(root, 'platform/challenge/x/src', name)
  const validated = (answer: GitAnswer = { state: 'clear' }) =>
    validateWith(root, 'x', 'zh-TW', (_r, paths) => { asked.push([...paths]); return answer })
  const said = (answer?: GitAnswer) => gitCheck(validated(answer))
  const rule = (path: string, owner: IgnoredPath['owner'] = 'own', source = '.gitignore'): IgnoredPath => ({ path, source, line: '1', pattern: 'p', owner })

  it('stands after `structure` and before the briefs, and asks once, in the order declaration, briefs, app, flag, .fsignore, the rest', () => {
    writeTree(root, { src: { 'b.txt': '', 'a/z.txt': '', 'app.py': '', 'flag.txt': 'FLAG{long_enough}', '.fsignore': '' }, briefs: { 'zh-TW': brief(), en: brief() } })
    const labels = validated().checks.map((c) => c.label)
    expect(labels.slice(labels.indexOf('structure'), labels.indexOf('structure') + 3)).toEqual(['structure', 'git', 'brief (zh-TW)'])
    const at = 'platform/challenge/x'
    expect(asked).toEqual([[`${at}/challenge.yaml`, 'platform/en/challenge/x/index.md', 'platform/zh-TW/challenge/x/index.md', `${at}/src/app.py`, `${at}/src/flag.txt`, `${at}/src/.fsignore`, `${at}/src/a/z.txt`, `${at}/src/b.txt`]])
  })

  it.each(['git was not found', 'git says this folder is in no repository', 'git did not run, because macOS cannot use its developer tools'])('N32: not checked passes and says so: %s', (reason) => {
    writeTree(root)
    expect(said({ state: 'not checked', reason })).toEqual({ label: 'git', passed: true, message: `not checked: ${reason}` })
  })

  it.each([
    ['the git folder', { state: 'failed', text: 'the .git in this folder is not a repository git can use; repair or remove it' }],
    ['a signal', { state: 'failed', text: 'git was ended by SIGKILL' }],
    ['no answer', { state: 'failed', text: 'git did not answer within 10 seconds; run the command again' }],
    ['nothing said', { state: 'failed', text: 'git ended with exit status 3' }],
    ['too much output', { state: 'failed', text: "git's answer is longer than 64 MiB" }],
    ['EPIPE', { state: 'failed', text: 'EPIPE' }],
    ['an answer that could not be read', { state: 'failed', text: "git's answer could not be read" }],
    ['a bare repository', { state: 'failed', text: 'fatal: this operation must be run in a work tree' }],
  ] as Array<[string, Extract<GitAnswer, { state: 'failed' }>]>)('N32: a failure fails the check: %s', (_name, answer) => {
    writeTree(root)
    expect(said(answer)).toEqual({ label: 'git', passed: false, message: `git could not say whether it ignores them: ${answer.text}` })
  })

  it("N32: another owner's repository above: git's lines marked, and the advice on a line of its own", () => {
    writeTree(root)
    expect(said({ state: 'failed', foreign: true, text: 'fatal: dubious\n\tgit config --add safe.directory /up' })).toEqual({
      label: 'git',
      passed: false,
      message: "git could not say whether it ignores them: fatal: dubious\n  | \\u0009git config --add safe.directory /up\nThat repository is not this range's: do not mark it as safe for this. Make this folder a repository of its own (git init).",
    })
  })

  it.each([
    ['a rule from above, together with others', [rule('a', 'global', '/g'), rule('b', 'outer', '/up/.gitignore')], `git ignores a (/g:1: p); b (/up/.gitignore:1: p)${OUTER_WHY}`],
    ['0012 N25: a direction mark in each part', [rule('a\u202e', 'global', '/g\u2028')], `git ignores a\\u202e (/g\\u2028:1: p)${WHY('change the rule in /g\\u2028')}`],
    ['a global rule', [rule('a', 'global', '/g')], `git ignores a (/g:1: p)${WHY('change the rule in /g')}`],
    ['a rule from above alone', [rule('a', 'outer', '/up/.gitignore')], `git ignores a (/up/.gitignore:1: p)${OUTER_WHY}`],
    ["the range's own rule in someone else's repository", [rule('a', 'own', 'sub/.gitignore')], `git ignores a (sub/.gitignore:1: p)${WHY()}`],
  ] as Array<[string, IgnoredPath[], string]>)('N32: %s', (_name, ignored, message) => {
    writeTree(root)
    expect(said({ state: 'ignored', ignored })).toEqual({ label: 'git', passed: false, message })
  })

  it.skipIf(NO_LINKS)('N38: links are named first, sorted, and fail whatever git says', () => {
    writeTree(root)
    symlinkSync('nowhere', src('z'))
    symlinkSync('.', src('a'))
    const links = `src/a${LINK}; src/z${LINK}`
    expect(said()).toEqual({ label: 'git', passed: false, message: links })
    expect(said({ state: 'not checked', reason: 'git was not found' })).toEqual({ label: 'git', passed: false, message: links })
    expect(said({ state: 'ignored', ignored: [rule('p')] })).toEqual({ label: 'git', passed: false, message: `${links}; git ignores p (.gitignore:1: p)${WHY()}` })
    expect(said({ state: 'failed', text: 'EIO' })).toEqual({ label: 'git', passed: false, message: `${links}; git could not say whether it ignores them: EIO` })
    expect(asked[0]).toEqual(['platform/challenge/x/challenge.yaml', 'platform/zh-TW/challenge/x/index.md', 'platform/challenge/x/src/app.py', 'platform/challenge/x/src/flag.txt'])
  })

  it.skipIf(NO_LINKS).each([
    ['ten links', 10, 0, '', ''],
    ['five links and five ignored files', 5, 5, '', WHY()],
    ['eleven links', 11, 0, '; and 1 more', ''],
    ['six links and six ignored files', 6, 6, '; and 2 more', WHY()],
    ['eleven links and one ignored file', 11, 1, '; and 2 more', WHY()],
  ])('N46: %s: ten named', (_name, links, files, more, why) => {
    writeTree(root)
    const linked = Array.from({ length: links }, (_, i) => `l${String(i).padStart(2, '0')}`)
    for (const name of linked) symlinkSync('nowhere', src(name))
    const ignored = Array.from({ length: files }, (_, i) => rule(`f${i}`))
    const namedLinks = linked.slice(0, 10).map((l) => `src/${l}${LINK}`).join('; ')
    const namedFiles = ignored.slice(0, Math.max(0, 10 - links)).map((x) => `${x.path} (.gitignore:1: p)`).join('; ')
    const message = namedLinks + (namedFiles === '' ? '' : `; git ignores ${namedFiles}`) + more + why
    expect(said(files === 0 ? { state: 'clear' } : { state: 'ignored', ignored })).toEqual({ label: 'git', passed: false, message })
  })

  it.skipIf(NO_LINKS)('N38: src itself a link: named alone, and nothing below it is asked about', () => {
    writeTree(root)
    const outside = join(root, 'moved')
    renameSync(join(root, 'platform/challenge/x/src'), outside)
    symlinkSync(outside, join(root, 'platform/challenge/x/src'))
    const result = validated()
    expect(gitCheck(result)).toEqual({ label: 'git', passed: false, message: `src${LINK}` })
    expect(asked).toEqual([['platform/challenge/x/challenge.yaml', 'platform/zh-TW/challenge/x/index.md']])
    expect(result.checks.map((c) => c.label)).not.toEqual(expect.arrayContaining(['flag-length']))
  })

  it.skipIf(NO_LINKS).each([
    ['the app', 'app.py'], ['the flag', 'flag.txt'], ['.fsignore', '.fsignore'],
  ])('N38: %s a link, also when .fsignore names it', (_name, file) => {
    writeTree(root, { src: { 'app.py': '', 'flag.txt': 'FLAG{long_enough}', ...(file === '.fsignore' ? {} : { '.fsignore': `${file}\n` }) } })
    writeFileSync(join(root, 'target'), 'FLAG{long_enough}')
    rmSync(src(file), { force: true })
    symlinkSync(join(root, 'target'), src(file))
    expect(said()).toEqual({ label: 'git', passed: false, message: `src/${file}${LINK}` })
    expect(asked[0]).not.toContain(`platform/challenge/x/src/${file}`)
  })

  it.skipIf(NO_LINKS)('an app and a flag below a linked folder: the folder is named, once, also when .fsignore leaves it out', () => {
    writeTree(root, { declaration: 'number: 1\nbackend: fastapi\napp: sub/app.py\nflag: sub/flag.txt\n', src: { '.fsignore': 'sub\n' } })
    mkdirSync(join(root, 'elsewhere'))
    writeFileSync(join(root, 'elsewhere/app.py'), '')
    writeFileSync(join(root, 'elsewhere/flag.txt'), 'short')
    symlinkSync(join(root, 'elsewhere'), src('sub'))
    const result = validated()
    expect(gitCheck(result)).toEqual({ label: 'git', passed: false, message: `src/sub${LINK}` })
    expect(asked[0].filter((p) => p.includes('/sub'))).toEqual([])
    expect(result.checks.map((c) => c.label)).not.toContain('flag-length')
  })

  // ── 0012 N49 (it takes the place of N45), N51 ─────────────────────────────
  const INSIDE = (example: string) => `Name a file inside the challenge's own src/ folder, by its path from there, such as ${example}.`
  const IR1 = (file: string) => `${file} is not, and does not lead to, a regular file. Put a regular file there.`
  const of = (checks: Array<{ label: string; passed: boolean; message: string }>, ...labels: string[]) => checks.filter((c) => labels.includes(c.label))
  const LINKED = (key: string, path: string) => `${key} goes through a symbolic link: ${path}. Put the file or folder itself there.`

  it('N49: an app and a flag outside src/ fail in the words of the rule, are not read or asked about, and the other checks run', () => {
    writeTree(root, { declaration: 'number: 1\nbackend: fastapi\napp: ../../app.py\nflag: ../../flag.txt\n', src: { 'other.txt': '' } })
    writeFileSync(join(root, 'platform/challenge/app.py'), '')
    writeFileSync(join(root, 'platform/challenge/flag.txt'), 'short')
    const result = validated()
    expect(asked).toEqual([['platform/challenge/x/challenge.yaml', 'platform/zh-TW/challenge/x/index.md', 'platform/challenge/x/src/other.txt']])
    expect(gitCheck(result)).toEqual(PASSED)
    expect(of(result.checks, 'app', 'flag', 'flag-length', 'flag-shape')).toEqual([
      { label: 'app', passed: false, message: `app in challenge.yaml leads out of src/: "../../app.py". ${INSIDE('app.py')}` },
      { label: 'flag', passed: false, message: `flag in challenge.yaml leads out of src/: "../../flag.txt". ${INSIDE('flag.txt')}` },
    ])
    expect(result.checks.map((c) => c.label)).toEqual(['name', 'declaration', 'number', 'backend', 'app', 'flag', 'tools', '.fsignore', 'structure', 'git', 'brief (zh-TW)'])
  })

  it('N49: a folder as the app; a folder and an empty value as the flag, which used to throw', () => {
    writeTree(root, { declaration: 'number: 1\nbackend: fastapi\napp: d.py\n', src: { 'd.py/x': '', 'flag.txt/x': '' } })
    const regular = (example: string) => INSIDE(example).replace('a file', 'a regular file')
    expect(of(validated().checks, 'app', 'flag', 'flag-length').map((c) => c.message)).toEqual([
      `app in challenge.yaml names src/d.py, which is not a regular file. ${regular('app.py')}`,
      `flag, which defaults to "flag.txt" when omitted from challenge.yaml, names src/flag.txt, which is not a regular file. ${regular('flag.txt')}`,
    ])
    writeTree(root, { declaration: 'number: 1\nbackend: fastapi\napp: app.py\nflag: ""\n', src: { 'app.py': '' } })
    expect(of(validated().checks, 'flag', 'flag-length').map((c) => c.message)).toEqual([`flag in challenge.yaml does not end with a file name: "". ${INSIDE('flag.txt')}`])
  })

  it.skipIf(NO_LINKS)('N49, TQ23: a linked app is named by `app` and by `git`', () => {
    writeTree(root, { src: { 'flag.txt': 'FLAG{long_enough}', 'real.py': '' } })
    symlinkSync('real.py', src('app.py'))
    const { checks } = validated()
    expect(of(checks, 'app', 'git')).toEqual([
      { label: 'app', passed: false, message: LINKED('app in challenge.yaml', 'src/app.py') },
      { label: 'git', passed: false, message: `src/app.py${LINK}` },
    ])
  })

  it.skipIf(!KEEPS_FORMS)('N49: an app and a flag in the other Unicode form than on the disk: read, and git is asked about the name on the disk alone', () => {
    const [app, flag] = ['cafe\u0301.py', 'cafe\u0301.txt']
    writeTree(root, { declaration: 'number: 1\nbackend: fastapi\napp: "caf\\u00e9.py"\nflag: "caf\\u00e9.txt"\n', src: { [app]: '', [flag]: 'FLAG{long_enough}' } })
    const result = validated()
    expect(result.checks.filter((c) => !c.passed)).toEqual([])
    expect(of(result.checks, 'flag-length')).toEqual([{ label: 'flag-length', passed: true, message: 'flag is 17 characters' }])
    expect(asked[0].slice(2)).toEqual([`platform/challenge/x/src/${app}`, `platform/challenge/x/src/${flag}`])
  })

  it('N51: a folder in the place of a file that validation opens', () => {
    writeTree(root, { src: { 'app.py': '', 'flag.txt': 'FLAG{long_enough}', '.fsignore/x': '' }, briefs: { 'zh-TW': brief() } })
    mkdirSync(join(root, 'platform/en/challenge/x/index.md'), { recursive: true })
    expect(validated().checks.filter((c) => !c.passed)).toEqual([
      { label: '.fsignore', passed: false, message: IR1('src/.fsignore') },
      { label: 'brief (en)', passed: false, message: IR1('platform/en/challenge/x/index.md') },
    ])
    rmSync(join(root, 'platform/challenge/x/challenge.yaml'))
    mkdirSync(join(root, 'platform/challenge/x/challenge.yaml'))
    expect(validated().checks.slice(1)).toEqual([{ label: 'declaration', passed: false, message: IR1('challenge.yaml') }])
  })

  it.skipIf(NO_LINKS)('N51: a brief that is a link to itself cannot be checked', () => {
    writeTree(root, { briefs: {} })
    mkdirSync(join(root, 'platform/zh-TW/challenge/x'), { recursive: true })
    symlinkSync('index.md', join(root, 'platform/zh-TW/challenge/x/index.md'))
    expect(of(validated().checks, 'brief (zh-TW)')[0].message).toBe(
      'platform/zh-TW/challenge/x/index.md could not be checked: the system answered ELOOP. It was not read. Put that right, then run the command again.',
    )
  })

  it.skipIf(NO_MODES)('N51: a .fsignore that cannot be read is said as before', () => {
    writeTree(root, { src: { 'app.py': '', 'flag.txt': 'FLAG{long_enough}', '.fsignore': '' } })
    chmodSync(src('.fsignore'), 0o000)
    expect(of(validated().checks, '.fsignore')[0].message).toMatch(/^parse error: EACCES/)
  })

  it('an app that is not there is not asked about', () => {
    writeTree(root, { src: { 'flag.txt': 'FLAG{long_enough}' } })
    const result = validated()
    expect(asked[0]).not.toContain('platform/challenge/x/src/app.py')
    expect(gitCheck(result)).toEqual(PASSED)
    expect(result.checks.find((c) => c.label === 'app')).toMatchObject({ passed: false })
  })

  it.skipIf(NO_MODES)('N49: one that cannot be looked at is refused as such, and not asked about: that is not "not there"', () => {
    writeTree(root, { declaration: 'number: 1\nbackend: fastapi\napp: closed/app.py\n', src: { 'closed/app.py': '', 'flag.txt': 'FLAG{long_enough}' } })
    chmodSync(src('closed'), 0o000)
    try {
      expect(of(validated().checks, 'app')[0].message).toBe(
        'app in challenge.yaml could not be checked: the system answered EACCES for src/closed. It was not read. Put that right, then run the command again.',
      )
      expect(asked[0]).not.toContain('platform/challenge/x/src/closed/app.py')
    } finally {
      chmodSync(src('closed'), 0o755)
    }
  })

  it.skipIf(NO_LINKS)('an app and a flag that are dangling links are named, and ten links with a failed git keep both parts', () => {
    writeTree(root, { src: {} })
    for (const name of ['app.py', 'flag.txt']) symlinkSync('nowhere', src(name))
    expect(said()).toEqual({ label: 'git', passed: false, message: `src/app.py${LINK}; src/flag.txt${LINK}` })
    for (let i = 0; i < 8; i++) symlinkSync('nowhere', src(`l${i}`))
    const message = said({ state: 'failed', text: 'EIO' })!.message
    expect(message.split('is a symbolic link')).toHaveLength(11)
    expect(message.endsWith(`src/l7${LINK}; git could not say whether it ignores them: EIO`)).toBe(true)
  })

  // ── TQ11: the challenge's own folders ─────────────────────────────────────
  /** Move `rel` out of the tree and put a link to it in its place. */
  const linkAway = (rel: string): void => {
    const away = join(root, `away-${rel.replaceAll('/', '-')}`)
    renameSync(join(root, rel), away)
    symlinkSync(away, join(root, rel))
  }

  it.skipIf(NO_LINKS)('TQ11: the declaration folder a link: `name` and `git` only, a linked brief folder named with it, git not asked', () => {
    writeTree(root, { briefs: { 'zh-TW': brief(), en: brief() } })
    linkAway('platform/challenge/x')
    expect(validated().checks).toEqual([
      { label: 'name', passed: true, message: 'x' },
      { label: 'git', passed: false, message: `platform/challenge/x${LINK}` },
    ])
    linkAway('platform/en/challenge/x')
    expect(said()).toEqual({ label: 'git', passed: false, message: `platform/challenge/x${LINK}; platform/en/challenge/x${LINK}` })
    expect(asked).toEqual([])
  })

  it.skipIf(NO_LINKS)('TQ11: challenge.yaml and a brief folder, both links, are named together', () => {
    writeTree(root, { briefs: { 'zh-TW': brief(), en: brief() } })
    linkAway('platform/challenge/x/challenge.yaml')
    linkAway('platform/en/challenge/x')
    expect(said()).toEqual({ label: 'git', passed: false, message: `challenge.yaml${LINK}; platform/en/challenge/x${LINK}` })
  })

  it.skipIf(NO_LINKS).each(['en', 'zh-TW'])('TQ11: the brief folder of %s a link: named, its brief neither read nor asked about, the rest as ever', (locale) => {
    writeTree(root, { briefs: { 'zh-TW': 'no frontmatter', en: 'no frontmatter' } })
    linkAway(`platform/${locale}/challenge/x`)
    const { checks } = validated()
    expect(gitCheck({ checks })).toEqual({ label: 'git', passed: false, message: `platform/${locale}/challenge/x${LINK}` })
    const other = locale === 'en' ? 'zh-TW' : 'en'
    expect(checks.map((c) => c.label).filter((l) => l.startsWith('brief'))).toEqual([`brief (${other})`])
    expect(asked[0]).not.toContain(`platform/${locale}/challenge/x/index.md`)
    expect(checks.map((c) => c.label)).toEqual(expect.arrayContaining(['declaration', 'app', 'flag-length', 'structure']))
  })

  it.skipIf(NO_LINKS)('TQ11: dist, both folders links: its own text alone', () => {
    writeTree(root, { slug: 'dist' })
    linkAway('platform/challenge/dist')
    linkAway('platform/zh-TW/challenge/dist')
    expect(validateWith(root, 'dist', 'zh-TW', () => { throw new Error('asked') }).checks).toEqual([{ label: 'name', passed: false, message: NM4_DIST }])
  })

  // ── N50: a folder above the challenge ─────────────────────────────────────
  it.skipIf(NO_LINKS).each(['platform', 'platform/challenge'])('N50: %s a link: `name` and `git` only, with no git too, and git is not asked', (folder) => {
    writeTree(root)
    linkAway(folder)
    expect(validated({ state: 'not checked', reason: 'git was not found' }).checks).toEqual([
      { label: 'name', passed: true, message: 'x' },
      { label: 'git', passed: false, message: `${folder}${LINK}` },
    ])
    expect(asked).toEqual([])
  })

  it.skipIf(NO_LINKS).each([
    ['platform/zh-TW', 'zh-TW', 'en'], ['platform/zh-TW/challenge', 'zh-TW', 'en'], ['platform/en', 'en', 'zh-TW'], ['platform/en/challenge', 'en', 'zh-TW'],
  ])('N50: %s a link: named, the briefs behind it neither read nor asked about', (folder, locale, other) => {
    writeTree(root, { briefs: { 'zh-TW': 'no frontmatter', en: 'no frontmatter' } })
    linkAway(folder)
    const { checks } = validated({ state: 'not checked', reason: 'git was not found' })
    expect(gitCheck({ checks })).toEqual({ label: 'git', passed: false, message: `${folder}${LINK}` })
    expect(checks.map((c) => c.label).filter((l) => l.startsWith('brief'))).toEqual([`brief (${other})`])
    expect(asked[0]).not.toContain(`platform/${locale}/challenge/x/index.md`)
  })

  it.skipIf(NO_LINKS)('N50: behind a linked platform/challenge a reserved name has its own text alone', () => {
    writeTree(root, { slug: 'dist' })
    linkAway('platform/challenge')
    expect(validateWith(root, 'dist', 'zh-TW', () => { throw new Error('asked') }).checks).toEqual([{ label: 'name', passed: false, message: NM4_DIST }])
  })

  it.skipIf(NO_LINKS)('N50: a link behind a link: the outer one alone is named; the challenge need not be there', () => {
    writeTree(root)
    linkAway('platform/challenge/x')
    linkAway('platform/challenge')
    expect(said()).toEqual({ label: 'git', passed: false, message: `platform/challenge${LINK}` })
    expect(validateWith(root, 'nowhere', 'zh-TW', () => ({ state: 'clear' })).checks.at(-1)).toEqual({ label: 'git', passed: false, message: `platform/challenge${LINK}` })
  })

  it.skipIf(NO_LINKS)("N50: the range's own root, and a folder above it, may be links", () => {
    const range = join(root, 'real/up/range')
    writeTree(range, { src: { 'app.py': '', 'flag.txt': 'FLAG{long_enough}' } })
    symlinkSync(join(root, 'real/up'), join(root, 'up'))
    symlinkSync(join(root, 'up/range'), join(root, 'linked'))
    for (const at of [join(root, 'up/range'), join(root, 'linked')]) {
      expect(validateWith(at, 'x', 'zh-TW', () => ({ state: 'clear' })).checks.filter((c) => !c.passed)).toEqual([])
    }
  })

  it('as today, nothing after a declaration that cannot be used: git is not asked', () => {
    writeTree(root, { declaration: 'x: [' })
    expect(validated().checks.map((c) => c.label)).toEqual(['name', 'declaration'])
    expect(asked).toEqual([])
  })
})

// ─── The command, run on a temporary copy of the repository (revision 2.3) ──────────────────────
// The copy holds package.json, scripts/ and .vitepress/ (not dist/ or cache/), with node_modules
// linked to the live one. platform/ and range.json are never copied from the live tree: each case
// writes its own fixture, so no expectation depends on upstream content (D54).

describe('challenge:validate CLI (temp copy)', () => {
  let copy: string
  let lab: Lab

  beforeAll(() => {
    lab = makeLab()
    copy = mkdtempSync(join(realpathSync(tmpdir()), 'challenge-validate-cli-'))
    cpSync(join(REPO_ROOT, 'package.json'), join(copy, 'package.json'))
    cpSync(join(REPO_ROOT, 'scripts'), join(copy, 'scripts'), { recursive: true })
    cpSync(join(REPO_ROOT, '.vitepress'), join(copy, '.vitepress'), {
      recursive: true,
      filter: (src) => {
        const rel = relative(join(REPO_ROOT, '.vitepress'), src).split(sep)[0]
        return rel !== 'dist' && rel !== 'cache'
      },
    })
    symlinkSync(join(REPO_ROOT, 'node_modules'), join(copy, 'node_modules'))
  })

  afterAll(() => {
    lab.remove()
    rmSync(copy, { recursive: true, force: true })
  })

  afterEach(() => {
    rmSync(join(copy, 'platform'), { recursive: true, force: true })
    rmSync(join(copy, 'range.json'), { recursive: true, force: true })
  })

  let timeout = 60_000
  const run = (...args: string[]) => {
    const res = spawnSync(process.execPath, ['--experimental-strip-types', join(copy, 'scripts', 'challenge-validate.ts'), ...args], {
      cwd: copy,
      encoding: 'utf8',
      timeout,
      env: { ...lab.env, NODE_NO_WARNINGS: '1' },
    })
    return { status: res.status, stdout: res.stdout, stderr: res.stderr, firstErrLine: res.stderr.split('\n')[0] }
  }

  /** A valid challenge `door-is-open` with its primary brief, and the primary home page. */
  const validFixture = (rangeJson?: string, primary = 'zh-TW') => {
    writeTree(copy, { rangeJson, slug: 'door-is-open', briefs: { [primary]: brief() } })
    writeFileSync(join(copy, 'platform', primary, 'index.md'), '# Home\n')
  }

  const PL_E08_FIRST_LINE =
    'PL-E08: these pages are outside the locale folders. Every page lives in platform/<locale>/ for a locale on the locale list (en, zh-TW); a range on the old layout moves its pages as README.en.md describes in "Moving to the locale folders" (README.md: 「搬到語系資料夾」):'

  const snapshot = (dir: string): Record<string, string> => {
    const out: Record<string, string> = {}
    const walk = (d: string) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const full = join(d, e.name)
        if (e.isDirectory()) walk(full)
        else out[relative(dir, full)] = readFileSync(full, 'utf8')
      }
    }
    walk(dir)
    return out
  }

  // 0012 N5
  it.skipIf(process.platform === 'win32')('N5: dist, a link to a folder outside whose challenge.yaml is a FIFO: exit 1 with NM4, and it does not wait', () => {
    validFixture()
    const outside = mkdtempSync(join(tmpdir(), 'challenge-name-fifo-'))
    try {
      execFileSync('mkfifo', [join(outside, 'challenge.yaml')])
      symlinkSync(outside, join(copy, 'platform/challenge/dist'))
      const res = run()
      expect(res.stdout).toContain(`Validating: dist\n  \u2717 name: ${NM4_DIST}\n  Some checks FAILED.\n`)
      expect(res.stdout).toContain('Validating: door-is-open\n  \u2713 name: door-is-open\n')
      expect(res.status).toBe(1)
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })

  describe('0012 N41, N47: the numbering over the whole tree', () => {
    const DIST_YAML = () => join(copy, 'platform/challenge/dist/challenge.yaml')
    beforeEach(() => {
      validFixture()
      writeTree(copy, { slug: 'dist' })
    })

    it('N41: two challenges with one number are both named, dist one of them', () => {
      expect(run().stdout).toContain('\u2717 number-unique: number 1 is held by more than one challenge: dist, door-is-open')
    })

    const states: Array<[string, boolean, () => void]> = [
      ['a link', !NO_LINKS, () => { rmSync(DIST_YAML()); symlinkSync(join(copy, 'platform/challenge/door-is-open/challenge.yaml'), DIST_YAML()) }],
      ['in a linked folder', !NO_LINKS, () => {
        rmSync(join(copy, 'platform/challenge/dist'), { recursive: true })
        symlinkSync(join(copy, 'platform/challenge/door-is-open'), join(copy, 'platform/challenge/dist'))
      }],
      ['unreadable', !NO_MODES, () => { chmodSync(DIST_YAML(), 0o000) }],
      ['not YAML', true, () => { writeFileSync(DIST_YAML(), 'number: 1\nx: [') }],
    ]
    for (const [name, possible, put] of states) {
      it.skipIf(!possible)(`N47: ${name}: left out, and not reported as without a number`, () => {
        put()
        const res = run()
        expect(res.status).toBe(1)
        expect(res.stdout).toContain('\u2713 number: 1 declaration(s) carry an integer number')
        expect(res.stdout).toContain('\u2713 number-unique')
      })
    }
  })

  // 0012 G8a: no check opens what is behind a link. The FIFO makes a reader wait; the command is then ended after
  // ten seconds with status null, which fails the case whatever it printed before.
  describe.skipIf(WINDOWS)('N38: a FIFO behind a link is not opened', () => {
    beforeAll(() => { timeout = 10_000 })
    afterAll(() => { timeout = 60_000 })
    const at = (rel: string): string => join(copy, 'platform/challenge/x', rel)
    const cases: Array<[string, string, () => void]> = [
      ['src a link, flag.txt behind it', `src${LINK}`, () => {
        rmSync(at('src/flag.txt'))
        execFileSync('mkfifo', [at('src/flag.txt')])
        renameSync(at('src'), join(lab.base, 'src-1'))
        symlinkSync(join(lab.base, 'src-1'), at('src'))
      }],
      ['src a link, .fsignore behind it', `src${LINK}`, () => {
        execFileSync('mkfifo', [at('src/.fsignore')])
        renameSync(at('src'), join(lab.base, 'src-2'))
        symlinkSync(join(lab.base, 'src-2'), at('src'))
      }],
      ['src/.fsignore a link', `src/.fsignore${LINK}`, () => {
        lab.fifo('fifo-3')
        symlinkSync(join(lab.base, 'fifo-3'), at('src/.fsignore'))
      }],
      ['the flag a link', `src/flag.txt${LINK}`, () => {
        lab.fifo('fifo-4')
        rmSync(at('src/flag.txt'))
        symlinkSync(join(lab.base, 'fifo-4'), at('src/flag.txt'))
      }],
      ['the app and the flag below a linked folder', `src/sub${LINK}`, () => {
        lab.fifo('sub-5/flag.txt')
        lab.fifo('sub-5/app.py')
        writeFileSync(at('challenge.yaml'), 'number: 1\nbackend: fastapi\napp: sub/app.py\nflag: sub/flag.txt\n')
        symlinkSync(join(lab.base, 'sub-5'), at('src/sub'))
      }],
    ]
    it.each(cases)('%s', (_name, message, put) => {
      writeTree(copy)
      writeFileSync(join(copy, 'platform/zh-TW/index.md'), '# Home\n')
      put()
      const res = run('x')
      expect(res.status).toBe(1)
      expect(res.stdout).toContain(`  \u2717 git: ${message}\n`)
    }, 20_000)

    // The command's layout check stops at such a link first (PL-E07); L1 and the hook have no layout check.
    it('challenge.yaml a link: `name` and `git` only', () => {
      writeTree(copy)
      writeFileSync(join(copy, 'platform/zh-TW/index.md'), '# Home\n')
      lab.fifo('fifo-6')
      rmSync(at('challenge.yaml'))
      symlinkSync(join(lab.base, 'fifo-6'), at('challenge.yaml'))
      const script = `import { validateChallenge } from ${JSON.stringify(join(copy, 'scripts/challenge-validate.ts'))}; console.log(JSON.stringify(validateChallenge(${JSON.stringify(copy)}, 'x').checks))`
      const res = spawnSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], {
        cwd: copy, encoding: 'utf8', timeout: 10_000, env: { ...lab.env, NODE_NO_WARNINGS: '1' },
      })
      expect(res.status, res.stderr).toBe(0)
      expect(JSON.parse(res.stdout)).toEqual([
        { label: 'name', passed: true, message: 'x' },
        { label: 'git', passed: false, message: `challenge.yaml${LINK}` },
      ])
      expect(run('x').stderr).toMatch(/^PL-E07: .*\n {2}"platform\/challenge\/x\/challenge\.yaml"\n$/s)
    }, 20_000)
  })

  // Y35
  describe('Y35', () => {
    it('(a) a slug found by its challenge directory -> exit 0, reported', () => {
      validFixture()
      const res = run('door-is-open')
      expect(res.stdout).toContain('Validating: door-is-open')
      expect(res.stdout).toContain('All checks passed.')
      expect(res.status).toBe(0)
    })

    it('(b) a slug found only by its brief -> VM1, exit 1, not "Challenge not found"', () => {
      mkdirSync(join(copy, 'platform', 'zh-TW', 'challenge', 'only-brief'), { recursive: true })
      writeFileSync(join(copy, 'platform', 'zh-TW', 'challenge', 'only-brief', 'index.md'), brief())
      writeFileSync(join(copy, 'platform', 'zh-TW', 'index.md'), '# Home\n')
      const res = run('only-brief')
      expect(res.stdout).toContain('Validating: only-brief')
      expect(res.stdout).toContain('platform/challenge/only-brief/challenge.yaml not found')
      expect(res.status).toBe(1)
      expect(res.stderr).not.toContain('Challenge not found')
    })

    it('(c) an unknown slug -> "Challenge not found", exit 1', () => {
      validFixture()
      const res = run('nope')
      expect(res.stderr).toContain('Challenge not found: nope')
      expect(res.status).toBe(1)
    })

    it('(d) the copy is isolated from the live tree', () => {
      const realCopy = realpathSync(copy)
      expect(realCopy.startsWith(realpathSync(tmpdir()))).toBe(true)
      expect(relative(realpathSync(REPO_ROOT), realCopy).startsWith('..')).toBe(true)
    })
  })

  // Y36: R19, the six range.json faults stop the command before anything is validated
  describe('Y36', () => {
    const CASES: [string, (dir: string) => void, string][] = [
      [
        'PL-E01 (range.json is a directory)',
        (dir) => mkdirSync(join(dir, 'range.json')),
        'PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.',
      ],
      ['PL-E03 (not JSON)', (dir) => writeFileSync(join(dir, 'range.json'), '{'), 'PL-E03: range.json is not valid JSON.'],
      ['PL-E04 (not an object)', (dir) => writeFileSync(join(dir, 'range.json'), '[]'), 'PL-E04: range.json does not hold a JSON object.'],
      [
        'PL-E05 (primaryLocale not a string)',
        (dir) => writeFileSync(join(dir, 'range.json'), '{"primaryLocale":7}'),
        'PL-E05: "primaryLocale" in range.json is not a string: 7.',
      ],
      [
        'PL-E06 (primaryLocale not on the list)',
        (dir) => writeFileSync(join(dir, 'range.json'), '{"primaryLocale":"ja"}'),
        'PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.',
      ],
    ]

    it.each(CASES)('%s -> first stderr line is the PL line, nothing validated', (_name, breakRange, firstLine) => {
      validFixture()
      rmSync(join(copy, 'range.json'), { force: true })
      breakRange(copy)
      const res = run()
      expect(res.status).toBe(1)
      expect(res.firstErrLine).toBe(firstLine)
      expect(res.stdout).not.toContain('Validating:')
      expect(res.stdout).not.toContain('\u2713')
      expect(res.stdout).not.toContain('\u2717')
    })

    it.skipIf(platform() === 'win32' || process.getuid?.() === 0)('PL-E02 (mode 000) -> first stderr line is the PL line, nothing validated', () => {
      validFixture()
      writeFileSync(join(copy, 'range.json'), '{}')
      chmodSync(join(copy, 'range.json'), 0o000)
      try {
        const res = run()
        expect(res.status).toBe(1)
        expect(res.firstErrLine).toBe('PL-E02: range.json could not be read (EACCES).')
        expect(res.stdout).not.toContain('Validating:')
        expect(res.stdout).not.toContain('\u2713')
        expect(res.stdout).not.toContain('\u2717')
      } finally {
        chmodSync(join(copy, 'range.json'), 0o644)
      }
    })
  })

  // B38 (validate half): the layout check runs first, after range.json is read
  describe('B38 (validate half)', () => {
    const legacyFixture = (rangeJson?: string) => {
      validFixture(rangeJson)
      writeFileSync(join(copy, 'platform', 'index.md'), '# Old home\n')
      mkdirSync(join(copy, 'platform', 'guide'), { recursive: true })
      writeFileSync(join(copy, 'platform', 'guide', 'x.md'), '# Old guide\n')
    }

    it('old layout -> PL-E08 with the pages, nothing validated, nothing written', () => {
      legacyFixture()
      const before = snapshot(join(copy, 'platform'))
      const res = run()
      expect(res.status).not.toBe(0)
      expect(res.stderr.split('\n').slice(0, 3)).toEqual([PL_E08_FIRST_LINE, '  "platform/guide/x.md"', '  "platform/index.md"'])
      expect(res.stdout).not.toContain('\u2713')
      expect(res.stdout).not.toContain('\u2717')
      expect(res.stdout).not.toContain('Validating:')
      expect(snapshot(join(copy, 'platform'))).toEqual(before)
    })

    it('old layout and a broken range.json -> PL-E03 first, not PL-E08', () => {
      legacyFixture('{')
      const res = run()
      expect(res.status).not.toBe(0)
      expect(res.firstErrLine).toBe('PL-E03: range.json is not valid JSON.')
    })
  })

  // Y34: the three legacy shapes, with and without a slug
  describe('Y34', () => {
    const SHAPES: [string, string, string][] = [
      ['platform/challenge/<slug>/index.md', 'door-is-open/index.md', 'platform/challenge/door-is-open/index.md'],
      ['platform/challenge/<slug>/notes.md', 'door-is-open/notes.md', 'platform/challenge/door-is-open/notes.md'],
      ['a flat platform/challenge/old.md', 'old.md', 'platform/challenge/old.md'],
    ]
    for (const [name, file, listed] of SHAPES) {
      it.each([['no slug', []], ['slug door-is-open', ['door-is-open']]])(`${name}, %s -> PL-E08 naming the file`, (_n, args) => {
        validFixture()
        writeFileSync(join(copy, 'platform', 'challenge', file), '# legacy\n')
        const res = run(...args)
        expect(res.status).toBe(1)
        expect(res.stderr.split('\n').slice(0, 2)).toEqual([PL_E08_FIRST_LINE, `  "${listed}"`])
        expect(res.stdout).not.toContain('\u2713')
        expect(res.stdout).not.toContain('\u2717')
      })
    }

    it('only platform/challenge/<slug>/src/README.md -> not a legacy page, exit 0', () => {
      validFixture()
      writeFileSync(join(copy, 'platform', 'challenge', 'door-is-open', 'src', 'README.md'), '# src readme\n')
      expect(run('door-is-open').status).toBe(0)
    })
  })
})
