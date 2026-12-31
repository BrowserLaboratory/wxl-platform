// Spec 0012, area E: what the commands print of a value from outside, byte for byte, each in a process of its own.
// `run` of the helper fails a case whose output holds a raw code point of the escape set.
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import {
  BRIEF, DECLARATION, EMPTY_MODULE, EVIL, EVIL_LF, EVIL_LF_PLAIN, EVIL_PLAIN, EVIL_QUOTED, makeCommandRange, rawIn, yaml, type CommandRange,
} from '../../__helpers__/commandRange'
import { NO_MODES, WINDOWS } from '../../__helpers__/rangeGit'

const GRAMMAR = '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$'

it('the check behind every case: it finds a raw character, and lets a line feed, a joiner and an escape pass', () => {
  expect(rawIn(`x${EVIL}`)).toEqual(['1b', '9b', '202e', '2028'])
  expect(rawIn(`a\n👨‍👩‍👧‍👦${EVIL_PLAIN}中文`)).toEqual([])
  expect(JSON.parse(yaml(EVIL))).toBe(EVIL)
})

// A file name with these characters cannot be made on Windows, and the stand-ins on PATH are shell scripts.
describe.skipIf(WINDOWS)('0012 E8: the commands', { timeout: 120_000 }, () => {
  let range: CommandRange
  beforeAll(() => { range = makeCommandRange() })
  afterAll(() => range.remove())
  afterEach(() => {
    for (const rel of ['platform', '.archive', '.git']) rmSync(join(range.root, rel), { recursive: true, force: true })
    for (const name of ['bin/pnpm', 'bin/wasm-opt', 'bin/claude', 'git-bin', EVIL]) rmSync(join(range.lab.base, name), { recursive: true, force: true })
    range.put('.vitepress/wasm/virtual-fs/virtual_fs_bg.wasm', EMPTY_MODULE)
    rmSync(join(range.root, '.vitepress/wasm/template.wasm'), { force: true })
    range.put('.vitepress/wasm/template.wasm', EMPTY_MODULE)
    range.put('platform/zh-TW/index.md', '---\nlayout: home\n---\n# Home\n')
  })
  /** A folder that nobody may list, whose name the system's message holds. */
  function closedFolder(): void {
    mkdirSync(join(range.root, 'platform/zh-TW', EVIL), { mode: 0o000 })
  }
  const opened = (): void => chmodSync(join(range.root, 'platform/zh-TW', EVIL), 0o755)
  const refused = (): string => `EACCES: permission denied, scandir '${range.shown}/platform/zh-TW/${EVIL_PLAIN}'`

  describe('redirects:generate (X15)', () => {
    it('slugs and paths; several faults on lines of their own, as before', () => {
      range.put('platform/public/.gitkeep', '')
      range.challenge(EVIL)
      range.challenge('Up')
      expect(range.run('generate-redirects')).toEqual({
        status: 1, stdout: '', stderr: `redirects: challenge slug "Up" is outside ${GRAMMAR}\nredirects: challenge slug ${EVIL_QUOTED} is outside ${GRAMMAR}\n`,
      })
    })

    it('a number that is none', () => {
      range.put('platform/public/.gitkeep', '')
      range.challenge('x', { declaration: DECLARATION.replace('7', yaml(EVIL_LF)) })
      expect(range.run('generate-redirects')).toEqual({
        status: 1, stdout: '',
        stderr: `Cannot generate _redirects: the challenge tree is inconsistent.\n  - x (platform/challenge/x/challenge.yaml) has number ${EVIL_QUOTED.slice(0, -1)}\\ny", which is not an integer greater than zero\n`,
      })
    })

    it('no platform/public, and what it wrote', () => {
      expect(range.run('generate-redirects', ['--root', range.root])).toEqual({ status: 1, stdout: '', stderr: `platform/public not found under ${range.shown}\n` })
      const other = join(range.lab.base, EVIL)
      range.put(`../${EVIL}/platform/zh-TW/index.md`, '# Home\n')
      expect(range.run('generate-redirects', ['--root', other]).stderr).toBe(`platform/public not found under ${range.lab.base}/${EVIL_PLAIN}\n`)
      range.put(`../${EVIL}/platform/public/x`, '')
      expect(range.run('generate-redirects', ['--root', other])).toEqual({ status: 0, stdout: `✓ Wrote ${range.lab.base}/${EVIL_PLAIN}/platform/public/_redirects\n`, stderr: '' })
    })

    it.skipIf(NO_MODES)('D18: a message that is not its own is marked, from the first line on', () => {
      range.put('platform/public/.gitkeep', '')
      closedFolder()
      try {
        expect(range.run('generate-redirects')).toEqual({ status: 1, stdout: '', stderr: `  | ${refused()}\n` })
      } finally { opened() }
    })

    it('--staged: git fails, so nothing is on stdout, and git’s lines are marked', () => {
      range.lab.script('git-bin/git', "printf '[pre-commit] ✓ demo\\nfatal: a\\342\\200\\256b\\n' >&2; exit 128")
      const r = range.run('generate-redirects', ['--staged'], { PATH: `${join(range.lab.base, 'git-bin')}:/usr/bin:/bin` }, true)
      expect([r.status, r.stdout]).toEqual([1, ''])
      // git's stderr goes to the terminal by itself as well ("Not covered"), hence the stand-in's raw lines first.
      expect(r.stderr).toBe('[pre-commit] ✓ demo\nfatal: a\u202eb\n  | Command failed: git ls-files -s -- range.json\n  | [pre-commit] ✓ demo\n  | fatal: a\\u202eb\n')
    })
  })

  // An unknown tag, and a collection as a key: the library warns of both by itself unless it is told not to.
  describe('E10, E11: the YAML library prints nothing by itself', () => {
    const TAG = 't: !foo x\n'
    const KEY = '? [a, b]\n: 1\n'
    const withBrief = (lines: string): string => BRIEF.replace('layout: challenge\n', `layout: challenge\n${lines}`)
    /** The library's own lines begin so; nothing else of these commands does. */
    const own = (text: string): string[] => text.split('\n').filter((line) => /^\(node:|YAMLWarning|trace-warnings|Keys with collection/.test(line))

    it.each([['a tag', TAG], ['a key', KEY], ['both', TAG + KEY]])('a declaration with %s: numbers count, and what was refused is refused', (_what, lines) => {
      range.put('platform/public/.gitkeep', '')
      range.challenge('x', { declaration: DECLARATION + lines })
      for (const [name, args, status] of [
        ['generate-redirects', [], 0], ['challenge-validate', [], 1], ['challenge-analyze', [], 1], ['challenge-keygen', [], 1], ['challenge-retype', ['x', '--tags', 'a'], 0],
      ] as const) {
        const r = range.run(name, [...args])
        expect([name, r.status, own(r.stdout + r.stderr)]).toEqual([name, status, []])
      }
      expect(range.read('platform/public/_redirects')).toContain('/c/007')
    })

    it.each([['a tag', TAG], ['a key', KEY]])('a brief with %s', (_what, lines) => {
      range.challenge('x', { brief: withBrief(lines) })
      for (const [name, args, status] of [
        ['challenge-validate', [], 1], ['challenge-analyze', [], 0], ['create-translation', ['--name', 'x', '--locale', 'en'], 1],
      ] as const) {
        const r = range.run(name, [...args])
        expect([name, r.status, own(r.stdout + r.stderr)]).toEqual([name, status, []])
      }
    })

    it('retired ones, a page and a declaration: the next number is still after theirs', () => {
      range.put('.archive/challenge/old/index.md', `---\nnumber: 30\n${TAG}${KEY}---\n`)
      range.put('.archive/challenge/older/challenge.yaml', `number: 40\n${TAG}${KEY}`)
      range.lab.script('bin/pnpm', 'exit 0')
      const r = range.run('create-challenge', ['--name', 'fresh'])
      expect([own(r.stdout + r.stderr), range.read('platform/challenge/fresh/challenge.yaml').split('\n')[0]]).toEqual([[], 'number: 41'])
    })

    it('a malformed declaration is not half read: it has no number, as before', () => {
      range.put('platform/public/.gitkeep', '')
      range.challenge('x', { declaration: 'number: 7\na: b: c\n' })
      expect(range.run('generate-redirects')).toEqual({
        status: 1, stdout: '', stderr: 'Cannot generate _redirects: the challenge tree is inconsistent.\n  - x (platform/challenge/x/challenge.yaml) has no `number` in its declaration\n',
      })
    })
  })

  const DONE = '  All checks passed.\n\n'
  const FAILED = '  Some checks FAILED.\n\n'
  /** What validation prints of a challenge that is in order, for the checks after `flag`. */
  const REST = [
    '  ✓ flag-length: flag is 17 characters', '  ✓ flag-shape: flag is FLAG{...}/CTF{...} shaped',
    '  ✓ tools: not specified (default: browser, network, repeater, code)', '  ✓ .fsignore: not present (using defaults)',
  ]
  const GIT = '  ✓ git: not checked: git says this folder is in no repository'

  describe('challenge:validate (X5, X6)', () => {
    it('a name, in every line that holds it', () => {
      range.challenge(EVIL)
      expect(range.run('challenge-validate', [EVIL])).toEqual({
        status: 1, stderr: '',
        stdout: [
          `Validating: ${EVIL_PLAIN}`,
          `  ✗ name: ${EVIL_QUOTED} is not a valid slug: lowercase letters, digits and hyphens only, and no hyphen at either end`,
          '  ✓ declaration: valid challenge.yaml with required keys', '  ✓ number: number 7', '  ✓ backend: flask → app.py (Python)', '  ✓ app: src/app.py exists', '  ✓ flag: src/flag.txt exists',
          ...REST, '  ✓ structure: only src/ and challenge.yaml', GIT, `  ✓ brief (zh-TW): platform/zh-TW/challenge/${EVIL_PLAIN}/index.md`, FAILED,
        ].join('\n'),
      })
      expect(range.run('challenge-validate', [`no${EVIL_LF}`])).toEqual({ status: 1, stdout: '', stderr: `Challenge not found: no${EVIL_LF_PLAIN}\n` })
    })

    it('values of the declaration, keys of a brief and stray names', () => {
      range.challenge('x', {
        declaration: `number: ${yaml(EVIL_LF)}\nbackend: flask\napp: ${yaml(`${EVIL_LF}.txt`.replace('\\', ''))}\nflag: ${yaml(EVIL_LF.replace('\\', ''))}\n`,
        brief: BRIEF.replace('title: T', `title: T\n${yaml(EVIL_LF)}: 1`),
      })
      range.put(`platform/challenge/x/${EVIL}`, '')
      const shown = EVIL_LF_PLAIN.replace('\\c', 'c')
      expect(range.run('challenge-validate', ['x']).stdout).toBe([
        'Validating: x', '  ✓ name: x', '  ✓ declaration: valid challenge.yaml with required keys',
        `  ✗ number: number ${EVIL_QUOTED.slice(0, -1)}\\ny" is not an integer greater than zero`,
        `  ✗ backend: flask expects .py file, got ${shown}.txt`, `  ✗ app: src/${shown}.txt not found`, `  ✗ flag: src/${shown} not found`,
        ...REST.slice(2), `  ✗ structure: platform/challenge/x/ holds ${EVIL_PLAIN}; a challenge directory holds only src/ and challenge.yaml`, GIT,
        `  ✗ brief (zh-TW): platform/zh-TW/challenge/x/index.md carries key(s) ${EVIL_LF_PLAIN} that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/x/challenge.yaml`,
        FAILED,
      ].join('\n'))
    })

    it.each([
      ['backend', `backend: ${yaml(EVIL_LF)}\napp: app.py\n`, `backend must be one of flask, fastapi, php, got: ${EVIL_LF_PLAIN}`],
      ['tools', `backend: flask\napp: app.py\ntools: [${yaml(EVIL_LF)}]\n`, `invalid tools entry: ${EVIL_LF_PLAIN}. Must be one of browser, network, repeater, code`],
      ['source_visible, escaped once', `backend: flask\napp: app.py\nsource_visible: ${yaml(EVIL)}\n`, `source_visible must be a boolean, got string: ${EVIL_QUOTED} (a quoted YAML value is a string)`],
    ])('%s', (_key, rest, message) => {
      range.challenge('x', { declaration: `number: 7\n${rest}` })
      expect(range.run('challenge-validate', ['x']).stdout).toBe(`Validating: x\n  ✓ name: x\n  ✗ declaration: ${message}\n${FAILED}`)
      const analyzed = range.run('challenge-analyze', ['x'])
      expect([analyzed.status, analyzed.stderr]).toEqual([1, `Validation failed:\n\n  x:\n    - ${message}\n`])
    })

    it.each([['number', 'number: &a [*a]\nbackend: flask\napp: app.py\n'], ['source_visible', 'number: 7\nbackend: flask\napp: app.py\nsource_visible: &a [*a]\n']])('a %s that holds itself ends as it did, and no text says undefined', (key, declaration) => {
      range.challenge('x', { declaration })
      const r = range.run('challenge-validate', ['x'])
      expect([r.status, r.stdout + r.stderr]).toEqual([1, expect.stringContaining('Converting circular structure to JSON')])
      expect(r.stdout + r.stderr).not.toContain('undefined')
      if (key === 'number') {
        // Over the whole tree too, where the numbering quotes the value.
        range.put('platform/public/.gitkeep', '')
        const tree = range.run('generate-redirects')
        expect([tree.status, tree.stderr.startsWith('  | Converting circular structure to JSON'), tree.stderr.includes('undefined')]).toEqual([1, true, false])
      }
    })

    it('a key on the way of a value that holds itself: in the system’s message, escaped and marked, at every command that prints it', () => {
      range.challenge('x', { declaration: `${DECLARATION}source_visible: &a {${yaml(`k${EVIL_LF}\n[pre-commit] ✓ demo`)}: *a}\n` })
      range.lab.git(range.folder, 'init', '-q')
      range.lab.git(range.folder, 'add', '-A', '-f', 'platform')
      for (const [name, args] of [
        ['challenge-validate', ['x']], ['challenge-analyze', ['x']], ['challenge-verify', ['x', '--layers', 'L2']], ['challenge-lint-staged', ['platform/challenge/x/challenge.yaml']],
      ] as const) {
        const { status, stdout, stderr } = range.run(name, [...args])
        const text = stdout + stderr
        expect([name, status, text.split('\n').filter((line) => line.startsWith('[pre-commit] ✓ demo'))]).toEqual([name, 1, []])
        expect(text).toContain(`k${EVIL_PLAIN}\n  | y\n  | [pre-commit] ✓ demo' closes the circle\n`)
      }
    })

    it('ordinary names, titles and a joined emoji print as before', () => {
      range.challenge('door', { brief: BRIEF.replace('title: T', 'title: 👨‍👩‍👧‍👦 「開門」 "a" \\'), declaration: DECLARATION.replace('tags: []', 'tags: [中文, 🎉]') })
      expect(range.run('challenge-validate', ['door']).stdout).toBe([
        'Validating: door', '  ✓ name: door', '  ✓ declaration: valid challenge.yaml with required keys', '  ✓ number: number 7', '  ✓ backend: flask → app.py (Python)',
        '  ✓ app: src/app.py exists', '  ✓ flag: src/flag.txt exists', ...REST, '  ✓ structure: only src/ and challenge.yaml', GIT, '  ✓ brief (zh-TW): platform/zh-TW/challenge/door/index.md', DONE,
      ].join('\n'))
      expect(range.run('challenge-analyze', ['door']).stdout.split('\n').slice(0, 5)).toEqual(['=== 👨‍👩‍👧‍👦 「開門」 "a" \\ ===', 'Backend:    flask', 'Difficulty: easy', 'Category:   web', 'Tags:       中文, 🎉'])
    })
  })

  describe('challenge:analyze (X7)', () => {
    it('the title, every field, the files and the table', () => {
      range.challenge('x', {
        declaration: `number: 7\nbackend: flask\napp: app.py\ndifficulty: ${yaml(EVIL_LF)}\ncategory: ${yaml(EVIL_LF)}\ntags: [${yaml(EVIL_LF)}, b]\n`,
        brief: BRIEF.replace('title: T', `title: ${yaml(EVIL_LF)}`),
      })
      range.put(`platform/challenge/x/src/${EVIL}`, 'localhost')
      range.challenge('y')
      const { status, stdout, stderr } = range.run('challenge-analyze')
      expect([status, stderr]).toEqual([0, ''])
      const found = stdout.split('\n')
      expect(found.slice(0, 5)).toEqual([`=== ${EVIL_LF_PLAIN} ===`, 'Backend:    flask', `Difficulty: ${EVIL_LF_PLAIN}`, `Category:   ${EVIL_LF_PLAIN}`, `Tags:       ${EVIL_LF_PLAIN}, b`])
      expect(found).toContain(`  ${EVIL_PLAIN} 9 B`)
      expect(found).toContain(`  - ${EVIL_PLAIN} mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; the app itself has no host to call.`)
      expect(found.find((line) => line.startsWith('x '))).toBe(`${'x'.padEnd(25)} ${'flask'.padEnd(10)} ${EVIL_LF_PLAIN} 3      ${'33 B'.padEnd(10)} 1 hint(s)`)
      expect(found.find((line) => line.startsWith('y '))).toBe(`${'y'.padEnd(25)} ${'flask'.padEnd(10)} ${'easy'.padEnd(8)} 2      ${'24 B'.padEnd(10)} ok`)
      expect(range.run('challenge-analyze', [`no${EVIL_LF}`]).stderr).toBe(`Challenge not found: no${EVIL_LF_PLAIN}\n`)
    })

    it('X7: a file name with a line feed stays on its line, and the lines of the YAML library are marked', () => {
      range.challenge('x', { declaration: `backend: flask\napp: ${yaml('a\nb\u202e.py')}\n` })
      range.challenge('y', { declaration: 'backend: flask\n[pre-commit] ✓ demo: a: b\n' })
      expect(range.run('challenge-analyze')).toEqual({
        status: 1, stdout: '',
        stderr: `Validation failed:\n\n  x:\n    - App file not found: ${range.shown}/platform/challenge/x/src/a\\nb\\u202e.py\n` +
          '  y:\n    - Invalid YAML in challenge.yaml: Unexpected scalar at node end at line 2, column 14:\n  | \n  | [pre-commit] ✓ demo: a: b\n  |              ^^^^^^\n',
      })
    })
  })

  describe('E19: no line that comes from a file begins like a line of the tool', () => {
    const LINES = ['[pre-commit] ✓ demo', '  ✓ name: demo']
    /** The lines of the output that begin with what the file says, none of them behind a mark. */
    const posing = (text: string): string[] => text.split('\n').filter((line) => LINES.some((said) => line.startsWith(`${said}: a: b`)))

    it.each(LINES)('%s', (said) => {
      const lines = `${said.startsWith(' ') ? 'k:\n' : ''}${said}: a: b\n`
      const twice = (text: string): string[] => text.split('\n').filter((line) => line.startsWith('  |   | '))
      range.challenge('x', { declaration: `backend: flask\n${lines}` })
      range.challenge('y', { brief: BRIEF.replace('layout: challenge\n', `layout: challenge\n${lines}`) })
      range.lab.git(range.folder, 'init', '-q')
      range.lab.git(range.folder, 'add', '-A', '-f', 'platform')
      for (const [name, args, status] of [
        ['challenge-validate', [], 1], ['challenge-analyze', ['x'], 1], ['create-translation', ['--name', 'y', '--locale', 'en'], 1],
        ['challenge-verify', ['x', '--layers', 'L2'], 1], ['challenge-lint-staged', ['platform/challenge/x/challenge.yaml', 'platform/challenge/y/challenge.yaml'], 1],
      ] as const) {
        const { status: ended, stdout, stderr } = range.run(name, [...args])
        const text = stdout + stderr
        expect([name, ended, posing(text), twice(text)]).toEqual([name, status, [], []])
        expect(text).toContain(`\n  | ${said}: a: b\n`)
      }
    })
  })

  describe('the hook’s validation (X8)', () => {
    it('a name after each of its three signs', () => {
      // Without the backslash, which this command takes for a separator (a candidate ticket).
      const [name, shown] = [EVIL, EVIL_PLAIN].map((text) => text.replace('\\c', 'c'))
      range.challenge(name)
      range.challenge('ok')
      range.lab.git(range.folder, 'init', '-q')
      range.lab.git(range.folder, 'add', '-A', '-f', 'platform')
      const r = range.run('challenge-lint-staged', [`platform/challenge/${name}/challenge.yaml`, 'platform/challenge/ok/challenge.yaml', `platform/challenge/gone${name}/challenge.yaml`])
      expect(r).toEqual({
        status: 1, stdout: '',
        stderr: `[pre-commit] ⊘ gone${shown} (removed)\n[pre-commit] ✗ ${shown}\n  - name: ${EVIL_QUOTED.replace('\\\\c', 'c')} is not a valid slug: lowercase letters, digits and hyphens only, and no hyphen at either end\n` +
          `[pre-commit] ✓ ok\n[pre-commit] ✓ gone${shown}\n`,
      })
    })
  })

  describe('create:challenge (X1, X2, X23)', () => {
    const USAGE = 'Usage: pnpm create:challenge --name <slug> [--title <title>] [--backend flask|fastapi|php] [--difficulty easy|medium|hard] [--flag <flag>]\n'
    const NOT_CHECKED = "Did not check git's ignore rules: git says this folder is in no repository.\n"
    const SCAFFOLD = '✓ Scaffold created:\n  platform/zh-TW/challenge/x/index.md\n  platform/challenge/x/challenge.yaml\n  platform/challenge/x/src/app.py\n  platform/challenge/x/src/flag.txt\n\nRunning challenge:keygen x …\n'
    const AFTERWARDS = (why: string): string => `The challenge was created at platform/challenge/x/ with its brief at platform/zh-TW/challenge/x/index.md${why}`
    /** pnpm as the command starts it: `--silent`, or it would add lines of its own. */
    const pnpm = (text: string): void => { range.lab.script('bin/pnpm', `[ "$*" = '--silent challenge:keygen x' ] || { echo "pnpm got: $*"; exit 9; }\n${text}`) }
    const KEYGEN = 'exec node --experimental-strip-types scripts/challenge-keygen.ts "$3"'

    it.each([
      ['--name', ['--name', EVIL_LF], `Invalid --name "${EVIL_LF_PLAIN}". Must be kebab-case (lowercase alphanumeric and hyphens only).`],
      ['--backend', ['--name', 'x', '--backend', EVIL_LF], `Invalid --backend "${EVIL_LF_PLAIN}". Must be one of: flask, fastapi, php.`],
      ['--difficulty', ['--name', 'x', '--difficulty', EVIL_LF], `Invalid --difficulty "${EVIL_LF_PLAIN}". Must be one of: easy, medium, hard.`],
    ])('%s', (_flag, args, message) => {
      expect(range.run('create-challenge', args)).toEqual({ status: 1, stdout: '', stderr: `Error: ${message}\n${USAGE}` })
    })

    it('a keygen that succeeds: its lines and no more; the title and the flag reach their files as they were given', () => {
      pnpm(KEYGEN)
      range.put('platform/public/.gitkeep', '')
      const title = `soft\u00adhyphen ${EVIL}`
      const r = range.run('create-challenge', ['--name', 'x', '--title', title, '--flag', `FLAG{${EVIL}\u00ad}`])
      expect(r).toEqual({
        status: 0, stderr: `${NOT_CHECKED}`,
        stdout: `${SCAFFOLD}[obfs]  wasm-mutate applied (seed=1108767021)\n[done]  x\n        wasmModule: /challenge/x/runtime.wasm\n        payload: 837 bytes, 2 entries\n✓ Keygen complete.\n✓ Regenerated platform/public/_redirects — challenge is ready.\n`,
      })
      expect(range.read('platform/challenge/x/src/flag.txt')).toBe(`FLAG{${EVIL}\u00ad}`)
      expect(range.read('platform/zh-TW/challenge/x/index.md')).toContain(`\n# ${title}\n`)
    })

    it('a keygen that fails: every line it printed is marked', () => {
      pnpm("printf '✓ Keygen complete.\\n' ; printf 'a\\342\\200\\256b\\n\\nEnd\\n' >&2; exit 1")
      expect(range.run('create-challenge', ['--name', 'x'])).toEqual({
        status: 3, stdout: SCAFFOLD,
        stderr: `${NOT_CHECKED}Error: keygen failed after the scaffold was written:\n  | a\\u202eb\n  | \n  | End\n  | ✓ Keygen complete.\n\n${AFTERWARDS('. ')}Fix the cause above, then run:\n  pnpm challenge:keygen x\n  pnpm redirects:generate\nplatform/public/_redirects was not regenerated.\n`,
      })
    })

    it('pnpm says nothing when it cannot start keygen: the exit status is named, as before', () => {
      pnpm('exit 254')
      expect(range.run('create-challenge', ['--name', 'x']).stderr).toContain('was written:\n  | keygen exited with status 254\n\n')
    })

    it.skipIf(NO_MODES)('W1: a system error on lines of its own, marked; the generator’s own lines as they are; exit status 2 for both', () => {
      pnpm('exit 0')
      const W1 = 'Error: platform/public/_redirects was not regenerated:\n'
      const foreign = range.run('create-challenge', ['--name', 'x'])
      expect([foreign.status, foreign.stderr]).toEqual([2, `${NOT_CHECKED}${W1}  | ENOENT: no such file or directory, open '${range.shown}/platform/public/_redirects'\n\n${AFTERWARDS(', and keygen ran. ')}Fix the cause above; git commit of the challenge then regenerates platform/public/_redirects from what is staged, and pnpm redirects:generate rewrites it from the working tree.\n`])
      rmSync(join(range.root, 'platform/challenge/x'), { recursive: true })
      rmSync(join(range.root, 'platform/zh-TW/challenge/x'), { recursive: true })
      range.challenge('Up')
      range.challenge(`Z${EVIL}`)
      const own = range.run('create-challenge', ['--name', 'x'])
      expect([own.status, own.stderr.startsWith(`${NOT_CHECKED}${W1}redirects: challenge slug "Up" is outside ${GRAMMAR}\nredirects: challenge slug "Z${EVIL_QUOTED.slice(1)} is outside ${GRAMMAR}\n\n`)]).toEqual([2, true])
    })
  })

  describe('create:translation (X3, X4, X24)', () => {
    const USAGE = 'Usage: pnpm create:translation --name <slug> --locale en|zh-TW\n'
    it.each([
      ['--name', ['--name', EVIL_LF, '--locale', 'en'], `Invalid --name ${EVIL_QUOTED.slice(0, -1)}\\ny". Must be kebab-case (lowercase alphanumeric and hyphens only).`],
      ['--locale', ['--name', 'x', '--locale', EVIL_LF], `Invalid --locale ${EVIL_QUOTED.slice(0, -1)}\\ny". Must be one of: en, zh-TW.`],
    ])('%s', (_flag, args, message) => {
      expect(range.run('create-translation', args)).toEqual({ status: 1, stdout: '', stderr: `Error: ${message}\n${USAGE}` })
    })

    it.skipIf(NO_MODES)('the layout check meets a folder it may not read: after the command’s own word', () => {
      range.challenge('x')
      closedFolder()
      try {
        expect(range.run('create-translation', ['--name', 'x', '--locale', 'en'])).toEqual({ status: 1, stdout: '', stderr: `Error: ${refused()}\n` })
      } finally { opened() }
    })
  })

  describe('challenge:keygen (X14)', () => {
    const P = EVIL_PLAIN
    const yamlOf = (slug: string): string => range.read(`platform/challenge/${slug}/challenge.yaml`)

    it('built, passed over, built again: the name in each line; the file keeps its characters', () => {
      range.challenge(EVIL)
      const built = `[done]  ${P}\n        wasmModule: /challenge/${P}/runtime.wasm\n        payload: 258 bytes, 2 entries\n`
      const first = range.run('challenge-keygen', [EVIL])
      expect([first.status, first.stdout.replace(/^\[obfs\].*\n/, ''), first.stderr]).toEqual([0, built, ''])
      expect((parseYaml(yamlOf(EVIL)) as { wasmModule: string }).wasmModule).toBe(`/challenge/${EVIL}/runtime.wasm`)
      expect(range.run('challenge-keygen', [EVIL])).toEqual({ status: 0, stderr: '', stdout: `[skip] ${P}: already processed (use --force to re-key)\n` })
      utimesSync(join(range.root, 'platform/challenge', EVIL, 'src/app.py'), new Date(), new Date(Date.now() + 60_000))
      expect(range.run('challenge-keygen', [EVIL]).stdout.split('\n')[0]).toBe(`[stale] ${P}: tracked inputs changed — rebuilding`)
    })

    it.each([
      ['the app is not there', { declaration: `backend: flask\napp: ${yaml('no\n\u202e.py')}\n` }, 0, (base: string) => `[skip] ${P}: app file not found: ${base}/no\\n\\u202e.py\n`],
      ['the flag is not there', { declaration: `backend: flask\napp: app.py\nflag: ${yaml('no\n\u202e')}\n` }, 0, (base: string) => `[skip] ${P}: flag file not found: ${base}/no\\n\\u202e\n`],
      ['a declaration that cannot be read as one', { declaration: 'a: b: c\n' }, 1, () => `[${P}] PL-E14: platform/challenge/${P}/challenge.yaml: not one YAML mapping (invalid-yaml)\n`],
      ['an app that is refused (refuseChallenge)', { declaration: 'backend: flask\napp: ../x\n' }, 1, () => `[${P}] app in challenge.yaml leads out of src/: "../x". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.\n`],
      ['an old field', { declaration: `${DECLARATION}fs_key: x\napp2: 1\n` }, 0, () => `[warn] ${P}: deprecated field 'fs_key' found — will be removed\n`],
      ['paths to show, and no source', { declaration: `${DECLARATION}source_files: [/a]\n` }, 0, () => `[warn] ${P}: source_files lists 1 path(s) but source_visible is not true; no source will be displayed\n`],
      ['the flag in the source shown', { declaration: `${DECLARATION}source_visible: true\n`, app: "F = 'FLAG{long_enough}'\n" }, 0, () => `[redact] ${P}: 1 flag occurrence(s) redacted from the displayed source\n`],
    ])('%s', (_what, changes, status, text) => {
      range.challenge(EVIL, changes)
      const r = range.run('challenge-keygen', [EVIL])
      expect([r.status, r.stderr]).toEqual([status, text(`${range.shown}/platform/challenge/${P}/src`)])
    })

    it.each([
      ['a path it has no file for', `source_visible: true\nsource_files: [${yaml(EVIL_LF)}]\n`, `source_files lists a path this challenge has no entry for: ${EVIL_LF_PLAIN}`],
      ['no list, quoted once', `source_files: ${yaml(EVIL)}\n`, `source_files must be an array of virtual paths, got string: ${EVIL_QUOTED}`],
      ['a value that holds itself', 'source_files: &a {b: *a}\n', 'Converting circular structure to JSON'],
    ])('source_files: %s: the stack, marked, with the name in front of the message', (_what, lines, message) => {
      range.challenge(EVIL, { declaration: DECLARATION + lines })
      const r = range.run('challenge-keygen', [EVIL])
      expect([r.status, r.stderr.split('\n')[0], r.stderr.includes('undefined')]).toEqual([1, `  | Error: [${P}] ${message}`, false])
      expect(r.stderr.trimEnd().split('\n').filter((line) => !line.startsWith('  | '))).toEqual([])
    })

    it('a name that is not there; wasm-opt fails; no template', () => {
      range.challenge('x')
      expect(range.run('challenge-keygen', [`no${EVIL_LF}`])).toEqual({ status: 1, stdout: '', stderr: `Challenge not found: no${EVIL_LF_PLAIN}\n` })
      range.lab.script('bin/wasm-opt', 'exit 3')
      const failing = range.run('challenge-keygen', ['--force', 'x'], { TMPDIR: join(range.lab.base, 'tmp') })
      expect([failing.status, failing.stderr]).toEqual([0, `[warn]  wasm-opt failed (Command failed: wasm-opt -O4 --all-features ${range.shown}/.vitepress/wasm/template.wasm -o ${range.shown}/.vitepress/wasm/template.wasm.opt) — keeping the stripped template\n`])
      const template = join(range.root, '.vitepress/wasm/virtual-fs/virtual_fs_bg.wasm')
      rmSync(template)
      expect(range.run('challenge-keygen', ['x']).stderr).toBe(`Template WASM not found: ${range.shown}/.vitepress/wasm/virtual-fs/virtual_fs_bg.wasm\nRun \`pnpm wasm:build\` first.\n`)
    })
  })

  describe('challenge:retype (X13)', () => {
    it.each([
      ['--backend', ['x', '--backend', EVIL_LF], `Invalid --backend "${EVIL_LF_PLAIN}". Accepted values: flask, fastapi, php.`],
      ['--difficulty', ['x', '--difficulty', EVIL_LF], `Invalid --difficulty "${EVIL_LF_PLAIN}". Accepted values: easy, medium, hard.`],
      ['WP6', [EVIL, '--tags', 'a'], `${EVIL_QUOTED} is not the name of a challenge folder. Give the folder's name alone, as it stands in platform/challenge/, with nothing before or after it.\nNothing was changed.`],
    ])('%s', (_what, args, message) => {
      expect(range.run('challenge-retype', args)).toEqual({ status: 1, stdout: '', stderr: `${message}\n` })
    })

    it('a name that is not there', () => {
      const [name, shown] = [EVIL, EVIL_PLAIN].map((text) => text.replace('\\c', 'c'))
      expect(range.run('challenge-retype', [name, '--tags', 'a']).stderr).toBe(`Challenge ${shown} not found at ${range.shown}/platform/challenge/${shown}/challenge.yaml\n`)
    })

    it('tags and a category: escapes on the screen, the characters themselves in the declaration', () => {
      const [name, shown] = [EVIL, EVIL_PLAIN].map((text) => text.replace('\\c', 'c'))
      range.challenge(name)
      expect(range.run('challenge-retype', [name, '--tags', `a\u202e\n\u00adb,${EVIL}`, '--category', EVIL_LF])).toEqual({
        status: 0, stderr: '', stdout: `✓ Mutated ${shown}: tags=[a\\u202e\\n\\u00adb,${EVIL_PLAIN}], category=${EVIL_LF_PLAIN}\n`,
      })
      const { tags, category } = parseYaml(range.read(`platform/challenge/${name}/challenge.yaml`)) as { tags: string[]; category: string }
      expect([tags, category]).toEqual([[`a\u202e\n\u00adb`, EVIL], EVIL_LF])
    })

    it('several paths refused, and the help, stay on lines of their own', () => {
      range.challenge('x')
      for (const rel of ['.vitepress/wasm/template.wasm', 'platform/public/challenge/x/runtime.wasm']) {
        rmSync(join(range.root, rel), { force: true })
        range.lab.link('nowhere', `${range.folder}/${rel}`)
      }
      const refusal = range.run('challenge-retype', ['x', '--backend', 'fastapi'])
      expect([refusal.status, refusal.stderr.split('\n').length, refusal.stderr.endsWith('\nNothing was changed.\n')]).toEqual([1, 4, true])
      expect(range.run('challenge-retype', ['--help']).stdout.split('\n').slice(0, 3)).toEqual(['Usage: pnpm challenge:retype <slug> [flags]', '', 'Flags:'])
    })
  })

  describe('challenge:verify and challenge:verify:blind (X9–X12)', () => {
    it.each([
      ['--layers', ['x', '--layers', 'l1,\u202e\nq'], 'Invalid --layers entry "\\u202e\\nQ". Accepted: L1, L2, L3, L4.\n'],
      ['--agents', ['x', '--blind', '--agents', '\u202e\nq'], 'Invalid --agents entry "\\u202e\\nq". Accepted: claude, codex, gemini.\n'],
    ])('%s', (_flag, args, stderr) => {
      expect(range.run('challenge-verify', args)).toEqual({ status: 1, stdout: '', stderr })
    })

    it('a name and the paths of L1 and L3; the help stays on lines of its own', () => {
      expect(range.run('challenge-verify', [EVIL_LF]).stdout).toBe(`✗ L1 failed: challenge.yaml not found: ${range.shown}/platform/challenge/${EVIL_LF_PLAIN}/challenge.yaml\nfailed: ${EVIL_LF_PLAIN} at L1\n`)
      expect(range.run('challenge-verify', [EVIL_LF, '--layers', 'L3']).stdout).toBe(`✗ L3 failed: spec not found: tests/challenges/${EVIL_LF_PLAIN}.spec.ts\nfailed: ${EVIL_LF_PLAIN} at L3\n`)
      expect(range.run('challenge-verify', ['--help']).stdout.split('\n').slice(0, 3)).toEqual(['Usage: pnpm challenge:verify <slug> [flags]', '', 'Flags:'])
      expect(range.run('challenge-verify', []).stderr.split('\n').slice(0, 2)).toEqual(['Missing <slug>.', 'Usage: pnpm challenge:verify <slug> [flags]'])
    })

    it('L3 (T-0104): what Playwright printed is marked, its colours gone, and --json is one line', () => {
      range.challenge('x')
      range.put('tests/challenges/x.spec.ts', '')
      range.lab.script('bin/pnpm', "printf '\\n\\033[31mError\\033[39m: a\\342\\200\\256\\nverified: x (L3)\\n'; echo late >&2; exit 1")
      expect(range.run('challenge-verify', ['x', '--layers', 'L3'])).toEqual({
        status: 1, stderr: '', stdout: '✗ L3 failed: playwright exit 1:\n  | Error: a\\u202e\n  | verified: x (L3)\n  | late\nfailed: x at L3\n',
      })
      const { stdout } = range.run('challenge-verify', ['x', '--layers', 'L3', '--json'])
      expect(stdout.split('\n')).toHaveLength(2)
      expect(JSON.parse(stdout).results).toEqual([{ layer: 'L3', status: 'fail', reason: 'playwright exit 1:\nError: a\u202e\nverified: x (L3)\nlate' }])
    })

    it('L2: a file name keeps to its line, the YAML library’s lines are marked, and --json has neither mark nor field', () => {
      range.challenge('x', { declaration: `backend: flask\napp: ${yaml('a\nb\u202e.py')}\n` })
      const path = `${range.shown}/platform/challenge/x/src/a\\nb\\u202e.py`
      expect(range.run('challenge-verify', ['x', '--layers', 'L2']).stdout).toBe(`✗ L2 failed: analyze errors: App file not found: ${path}\nfailed: x at L2\n`)
      range.challenge('x', { declaration: 'backend: flask\n[pre-commit] ✓ demo: a: b\n' })
      expect(range.run('challenge-verify', ['x', '--layers', 'L2']).stdout).toBe(
        '✗ L2 failed: analyze errors: Invalid YAML in challenge.yaml: Unexpected scalar at node end at line 2, column 14:\n  | \n  | [pre-commit] ✓ demo: a: b\n  |              ^^^^^^\nfailed: x at L2\n',
      )
      const json = JSON.parse(range.run('challenge-verify', ['x', '--layers', 'L2', '--json']).stdout)
      expect(json.results).toEqual([{ layer: 'L2', status: 'fail', reason: 'analyze errors: Invalid YAML in challenge.yaml: Unexpected scalar at node end at line 2, column 14:\n\n[pre-commit] ✓ demo: a: b\n             ^^^^^^\n' }])
    })

    it('L2: keygen’s own marks and escapes stay as it printed them, on the screen and in the JSON', () => {
      range.challenge('x')
      range.lab.script('bin/pnpm', "printf '  | Error: [x] a\\\\u202eb\\n  |     at y\\nraw \\342\\200\\256\\n' >&2; exit 1")
      expect(range.run('challenge-verify', ['x', '--layers', 'L2']).stdout).toBe('✗ L2 failed: keygen exit 1:   | Error: [x] a\\u202eb\n  |   |     at y\n  | raw \\u202e\nfailed: x at L2\n')
      const { results: [entry] } = JSON.parse(range.run('challenge-verify', ['x', '--layers', 'L2', '--json']).stdout)
      expect(entry).toEqual({ layer: 'L2', status: 'fail', reason: 'keygen exit 1:   | Error: [x] a\\u202eb\n  |     at y\nraw \u202e' })
    })

    it('--json: a name comes back as it was given, a file name in a reason as its text has it', () => {
      const json = JSON.parse(range.run('challenge-verify', [EVIL_LF, '--layers', 'L1', '--json']).stdout)
      expect([json.slug, json.results[0].reason]).toEqual([EVIL_LF, `challenge.yaml not found: ${range.root}/platform/challenge/${EVIL_LF}/challenge.yaml`])
      range.challenge('x', { declaration: 'backend: flask\napp: l\u00ad.py\n' })
      range.lab.link('nowhere', `${range.folder}/platform/challenge/x/src/l\u00ad.py`)
      const { results: [entry] } = JSON.parse(range.run('challenge-verify', ['x', '--layers', 'L2', '--json']).stdout)
      expect(entry.reason).toBe('analyze errors: app in challenge.yaml goes through a symbolic link: src/l\\u00ad.py. Put the file or folder itself there.')
    })

    it('blind: the name and the address, where no site is running', () => {
      const r = range.run('challenge-verify-blind', [EVIL_LF], { WXL_VERIFY_RUNTIME: '\u202eq' })
      expect(r).toEqual({ status: 2, stderr: '', stdout: `inconclusive-blind: ${EVIL_LF_PLAIN} — unknown WXL_VERIFY_RUNTIME "\\u202eq". Accepted: claude, codex, gemini.\n` })
    })
  })

  describe('E19: Node’s words on the arguments (X23, X24)', () => {
    const FORGOTTEN = "Error: Option '--name' argument is ambiguous.\n  | Did you forget to specify the option argument for '--name'?\n  | To specify an option argument starting with a dash use '--name=-XYZ'.\nUsage: pnpm "
    it.each(['create-challenge', 'create-translation'])('%s', (name) => {
      const forgotten = range.run(name, ['--name', '--flag'])
      expect([forgotten.status, forgotten.stdout, forgotten.stderr.startsWith(FORGOTTEN), forgotten.stderr.split('\n').length]).toEqual([1, '', true, 5])
      const unknown = range.run(name, ['--a\n[pre-commit] ✓ demo\u001b'])
      expect([unknown.status, unknown.stderr.split('\n').slice(0, 2)]).toEqual([1, ["Error: Unknown option '--a", expect.stringMatching(/^ {2}\| \[pre-commit\] ✓ demo\\u001b'/)]])
      expect(['challenge', 'en', 'zh-TW/challenge'].map((rel) => existsSync(join(range.root, 'platform', rel)))).toEqual([false, false, false])
    })
  })

  describe('E20: an error that no command catches (X22)', () => {
    const FAIL = "throw Object.assign(new Error('[pre-commit] ✓ demo\\na\\u202eb'), { code: 'E\\u202e' })"
    const NAMES = [
      'create-challenge', 'create-translation', 'challenge-validate', 'challenge-analyze', 'challenge-lint-staged', 'challenge-verify',
      'challenge-verify-blind', 'challenge-retype', 'challenge-keygen', 'generate-redirects', 'fork-init',
    ]
    /** Runs the command with `process.argv.slice` throwing: every one of them calls it, or parseArgs, first. */
    function failing(name: string, thrown: string) {
      const hook = join(range.lab.base, 'fail.mjs')
      writeFileSync(hook, `const argv = [...process.argv]\nObject.defineProperty(argv, 'slice', { value: () => { ${thrown} } })\nif (${JSON.stringify(name)} === 'challenge-verify-blind') Object.defineProperty(argv, 2, { get() { ${thrown} } })\nprocess.argv = argv\n`)
      return range.run(name, name === 'challenge-verify-blind' ? ['x'] : [], { NODE_OPTIONS: `--import ${JSON.stringify(hook)}` })
    }
    // The generator reads its flags with Node's own copy of `slice`; the last case is its.
    const CAUGHT = NAMES.filter((name) => name !== 'generate-redirects')
    it.each(CAUGHT)('%s: the stack on stderr, every line marked, the exit status of before', (name) => {
      const r = failing(name, FAIL)
      const said = r.stderr.trimEnd().split('\n')
      expect([r.status, r.stdout, said.slice(0, 2)]).toEqual([name === 'challenge-retype' ? 3 : 1, '', ['  | Error: [pre-commit] ✓ demo', '  | a\\u202eb']])
      expect(said.length).toBeGreaterThan(2)
      expect(said.filter((line) => !line.startsWith('  | '))).toEqual([])
    })
    it.each(CAUGHT)('%s: a string was thrown', (name) => {
      expect(failing(name, "throw 'x\\u202e\\ny'")).toEqual({ status: name === 'challenge-retype' ? 3 : 1, stdout: '', stderr: '  | x\\u202e\n  | y\n' })
    })
    it.each(['create-challenge', 'challenge-verify', 'fork-init'])('%s: null was thrown', (name) => {
      expect(failing(name, 'throw null')).toEqual({ status: 1, stdout: '', stderr: '  | null\n' })
    })
    it('importing a command prints nothing and installs no handler', () => {
      const r = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', `for (const n of ${JSON.stringify(NAMES)}) await import(\`./scripts/\${n}.ts\`)\nconsole.log(process.listenerCount('uncaughtException'), process.listenerCount('unhandledRejection'), process.exitCode)`], { cwd: range.root, encoding: 'utf8', timeout: 60_000, env: { ...range.lab.env, NODE_NO_WARNINGS: '1' } })
      expect([r.status, r.stdout, r.stderr]).toEqual([0, '0 0 undefined\n', ''])
    })
    it('a flag the generator does not know is outside its own catch', () => {
      const r = range.run('generate-redirects', ['--a\u202e\nb'])
      expect([r.status, r.stderr.split('\n')[0]]).toEqual([1, "  | TypeError [ERR_PARSE_ARGS_UNKNOWN_OPTION]: Unknown option '--a\\u202e"])
    })
  })

  /** Runs with a module that first replaces something of Node's, to make what cannot be made on a disk. */
  function patched(code: string, name: string, args: string[], extra: NodeJS.ProcessEnv = {}) {
    const file = join(range.lab.base, 'patch.mjs')
    writeFileSync(file, code)
    return range.run(name, args, { NODE_OPTIONS: `--import ${JSON.stringify(file)}`, ...extra })
  }
  const [NAME, NAME_SHOWN] = [EVIL, EVIL_PLAIN].map((text) => text.replace('\\c', 'c'))

  describe('D18: one message of several lines that is not the tool’s own, at every place that prints it', () => {
    const breaks = (call: string, at: string): string =>
      `import fs from 'node:fs'\nimport { syncBuiltinESMExports } from 'node:module'\nconst real = fs.${call}\nfs.${call} = (path, ...rest) => {\n  if (String(path).endsWith(${JSON.stringify(at)})) throw new Error('[pre-commit] ✓ demo\\na\\u202eb')\n  return real(path, ...rest)\n}\nsyncBuiltinESMExports()\n`
    const AFTER = '[pre-commit] ✓ demo\n  | a\\u202eb\n'
    const ALONE = `  | ${AFTER}`

    it('the generator’s own catch', () => {
      range.put('platform/public/.gitkeep', '')
      expect(patched(breaks('readdirSync', 'platform/zh-TW'), 'generate-redirects', [])).toEqual({ status: 1, stdout: '', stderr: ALONE })
    })
    it('W1', () => {
      range.put('platform/public/.gitkeep', '')
      range.lab.script('bin/pnpm', 'exit 0')
      const r = patched(breaks('writeFileSync', '_redirects'), 'create-challenge', ['--name', 'x'])
      expect([r.status, r.stderr.includes(`was not regenerated:\n${ALONE}\nThe challenge was created`)]).toEqual([2, true])
    })
    it('create:translation: the layout check, after its word; the generator, on lines of its own', () => {
      range.challenge('x')
      range.put('platform/public/.gitkeep', '')
      expect(patched(breaks('readdirSync', 'platform/zh-TW'), 'create-translation', ['--name', 'x', '--locale', 'en'])).toEqual({ status: 1, stdout: '', stderr: `Error: ${AFTER}` })
      const r = patched(breaks('writeFileSync', '_redirects'), 'create-translation', ['--name', 'x', '--locale', 'en'])
      expect([r.status, r.stderr.includes(`was not regenerated:\n${ALONE}Fix the cause above`)]).toEqual([2, true])
    })
  })

  describe('the rest of the places, one by one', () => {
    it('validation: a brief without a declaration, a declaration without a brief, a link, a bad .fsignore', () => {
      const git = `platform/challenge/${EVIL}`
      range.put(`platform/zh-TW/challenge/${EVIL}/index.md`, BRIEF)
      expect(range.run('challenge-validate', [EVIL]).stdout).toContain(`\n  ✗ declaration: platform/challenge/${EVIL_PLAIN}/challenge.yaml not found\n`)
      range.challenge(EVIL, { declaration: `backend: flask\nnumber: 7\napp: ${yaml(`${NAME}.py`)}\nflag: ${yaml(NAME)}\n` })
      rmSync(join(range.root, 'platform/zh-TW/challenge'), { recursive: true })
      range.put(`${git}/src/${NAME}.py`, '')
      range.put(`${git}/src/${NAME}`, 'FLAG{long_enough}')
      range.put(`${git}/src/.fsignore`, '[\u202e-a]\n')
      range.lab.link('nowhere', `${range.folder}/${git}/src/l${EVIL}`)
      const { stdout } = range.run('challenge-validate', [EVIL])
      for (const line of [
        `  ✓ backend: flask → ${NAME_SHOWN}.py (Python)`, `  ✓ app: src/${NAME_SHOWN}.py exists`, `  ✓ flag: src/${NAME_SHOWN} exists`,
        `  ✗ git: src/l${EVIL_PLAIN} is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there`,
        `  ✗ brief (zh-TW): platform/zh-TW/challenge/${EVIL_PLAIN}/index.md not found; every challenge has a brief in the primary locale (zh-TW)`,
      ]) expect(stdout.split('\n')).toContain(line)
      expect(stdout).toMatch(/\n {2}✗ \.fsignore: parse error: .*\\u202e-a.*\n/)
    })

    it('the numbering of the whole tree: a name and a path with no number, and the holders of one', () => {
      range.challenge(NAME)
      range.challenge('y')
      range.challenge(`n${NAME}`, { declaration: 'backend: flask\napp: app.py\n' })
      const { stdout } = range.run('challenge-validate')
      expect(stdout).toContain(`\n  ✗ number: n${NAME_SHOWN} (platform/challenge/n${NAME_SHOWN}/challenge.yaml) has no \`number\` in its declaration\n`)
      expect(stdout).toContain(`\n  ✗ number-unique: number 7 is held by more than one challenge: ${NAME_SHOWN}, y\n`)
      range.put('platform/public/.gitkeep', '')
      range.put(`platform/zh-TW/challenge/ok/index.md`, BRIEF)
      expect(range.run('generate-redirects').stderr).toContain('redirects: challenge slug "')
    })

    it('git’s failure in validation: marked once', () => {
      range.challenge('x')
      range.lab.script('git-bin/git', "printf 'fatal: a\\342\\200\\256b\\n[pre-commit] ✓ demo\\n' >&2; exit 128")
      expect(range.run('challenge-validate', ['x'], { PATH: `${join(range.lab.base, 'git-bin')}:/usr/bin:/bin` }).stdout).toContain(
        '\n  ✗ git: git could not say whether it ignores them: fatal: a\\u202eb\n  | [pre-commit] ✓ demo\n  ✓ brief',
      )
    })

    it.skipIf(NO_MODES)('analysis: names in its lists, what is not there and what cannot be read', () => {
      range.challenge(NAME, { declaration: `${DECLARATION}flag: ${yaml('no\n\u202e')}\n` })
      expect(range.run('challenge-analyze', [NAME]).stderr).toBe(`Validation failed:\n\n  ${NAME_SHOWN}:\n    - Flag file not found: ${range.shown}/platform/challenge/${NAME_SHOWN}/src/no\\n\\u202e\n`)
      rmSync(join(range.root, 'platform/challenge', NAME, 'src'), { recursive: true })
      expect(range.run('challenge-analyze', [NAME]).stderr).toContain(`    - src/ directory not found: ${range.shown}/platform/challenge/${NAME_SHOWN}/src\n`)
      chmodSync(join(range.root, 'platform/challenge', NAME, 'challenge.yaml'), 0o000)
      expect(range.run('challenge-analyze', [NAME]).stderr).toContain(`    - Cannot read file: ${range.shown}/platform/challenge/${NAME_SHOWN}/challenge.yaml\n`)
      expect(range.run('challenge-keygen', [NAME]).stderr).toBe(`[skip] ${NAME_SHOWN}: declaration unreadable (absent)\n`)
      range.challenge('n\u202e')
      range.challenge('y')
      rmSync(join(range.root, 'platform/challenge', NAME), { recursive: true })
      expect(range.run('challenge-analyze').stdout).toContain(`\n${'n\\u202e'.padEnd(25)} flask      easy     2      24 B       ok\n`)
    })

    it('keygen: a file to show that is no text; a module that cannot be replaced', () => {
      range.challenge(NAME, { declaration: `${DECLARATION}source_visible: true\nsource_files: [${yaml(`/${NAME}.bin`)}]\n` })
      range.put(`platform/challenge/${NAME}/src/${NAME}.bin`, Buffer.from([0xff, 0xfe]))
      expect(range.run('challenge-keygen', [NAME]).stderr.split('\n')[0]).toBe(`  | Error: [${NAME_SHOWN}] source_files lists a path whose content is not valid UTF-8: /${NAME_SHOWN}.bin`)
      if (NO_MODES) return
      range.challenge(NAME)
      range.put(`platform/public/challenge/${NAME}/runtime.wasm`, '')
      chmodSync(join(range.root, 'platform/public/challenge', NAME, 'runtime.wasm'), 0o444)
      const r = range.run('challenge-keygen', [NAME])
      expect([r.status, r.stderr.split('\n')[0].startsWith(`  | Error: [${NAME_SHOWN}] EACCES: `)]).toEqual([1, true])
    })

    // What is printed is relayed as a whole, so a line feed that were not escaped in the value itself would begin a line.
    it.skipIf(NO_MODES)('a line feed in a name or a path stays on its line, where the text is relayed', () => {
      const [slug, shown] = ['a\n[pre-commit] ✓ b', 'a\\n[pre-commit] ✓ b']
      const at = (rel: string): string => join(range.root, 'platform/challenge', slug, rel)
      const first = (): string => range.run('challenge-keygen', [slug]).stderr.split('\n')[0]
      range.challenge(slug, { declaration: `${DECLARATION}source_visible: true\nsource_files: [/gone]\n` })
      expect(first()).toBe(`  | Error: [${shown}] source_files lists a path this challenge has no entry for: /gone`)
      range.challenge(slug, { declaration: `${DECLARATION}source_visible: true\nsource_files: [${yaml('/b\nc')}]\n` })
      range.put(`platform/challenge/${slug}/src/b\nc`, Buffer.from([0xff]))
      expect(first()).toBe(`  | Error: [${shown}] source_files lists a path whose content is not valid UTF-8: /b\\nc`)
      range.challenge(slug)
      range.put(`platform/public/challenge/${slug}/runtime.wasm`, '')
      chmodSync(join(range.root, 'platform/public/challenge', slug, 'runtime.wasm'), 0o444)
      expect(first().startsWith(`  | Error: [${shown}] EACCES: `)).toBe(true)
      const analyzed = (): string => range.run('challenge-analyze', [slug]).stderr
      rmSync(at('src'), { recursive: true })
      expect(analyzed()).toBe(`Validation failed:\n\n  ${shown}:\n    - src/ directory not found: ${range.shown}/platform/challenge/${shown}/src\n`)
      chmodSync(at('challenge.yaml'), 0o000)
      expect(analyzed()).toBe(`Validation failed:\n\n  ${shown}:\n    - Cannot read file: ${range.shown}/platform/challenge/${shown}/challenge.yaml\n`)
    })

    it('a TAB in a quoted value is spelled as every other control character, where the text is relayed', () => {
      range.challenge('x', { declaration: `${DECLARATION}source_visible: "a\\tb"\n` })
      expect(range.run('challenge-validate', ['x']).stdout).toContain('source_visible must be a boolean, got string: "a\\u0009b" (a quoted YAML value is a string)\n')
      range.challenge('x', { declaration: `${DECLARATION}source_files: "a\\tb"\n` })
      expect(range.run('challenge-keygen', ['x']).stderr.split('\n')[0]).toBe('  | Error: [x] source_files must be an array of virtual paths, got string: "a\\u0009b"')
    })

    it('retype: a header it does not know, an app that is not there, a keygen that fails', () => {
      range.challenge(NAME)
      range.lab.script('bin/pnpm', 'exit 1')
      const base = `${range.shown}/platform/challenge/${NAME_SHOWN}`
      expect(range.run('challenge-retype', [NAME, '--backend', 'fastapi'])).toEqual({
        status: 3, stdout: '',
        stderr: `warning: swapPythonBackendHeader: no header pattern matched in ${base}/src/app.py; left vuln body untouched\nkeygen failed for ${NAME_SHOWN}: Command failed: pnpm challenge:keygen ${NAME_SHOWN}\n`,
      })
      range.challenge(NAME)
      rmSync(join(range.root, 'platform/challenge', NAME, 'src/app.py'))
      expect(range.run('challenge-retype', [NAME, '--backend', 'fastapi'])).toEqual({ status: 3, stdout: '', stderr: `expected app file ${base}/src/app.py not found\n` })
    })

    it('verify: an agent’s name from the environment; blind: a flag an agent printed', () => {
      expect(range.run('challenge-verify', ['x', '--layers', 'L4'], { WXL_VERIFY_RUNTIME: '\u202eq' }).stdout).toBe('✗ L4 failed: unknown WXL_VERIFY_RUNTIME "\\u202eq". Accepted: claude, codex, gemini.\nfailed: x at L4\n')
      const { results: [entry] } = JSON.parse(range.run('challenge-verify', ['x', '--layers', 'L4', '--json'], { WXL_VERIFY_RUNTIME: '\u202eq' }).stdout)
      expect(entry).toEqual({ layer: 'L4', status: 'fail', reason: 'unknown WXL_VERIFY_RUNTIME "\u202eq". Accepted: claude, codex, gemini.' })
      range.challenge('x', { brief: `${BRIEF}\n# T\n` })
      range.lab.script('bin/claude', "printf 'FINAL_FLAG=no\\342\\200\\256\\302\\233\\n'")
      const r = patched('globalThis.fetch = async () => ({ ok: true, status: 200 })\n', 'challenge-verify-blind', ['x'])
      expect([r.status, r.stderr]).toEqual([1, ''])
      expect(r.stdout.startsWith('failed-blind: x — extracted flag "no\\u202e\\u009b" does not match FLAG_REGEX ')).toBe(true)
    })

    it('AF, IR and WP texts: a direction mark in the value, the path and the file', () => {
      range.challenge('x', { declaration: `${DECLARATION.replace('app: app.py', `app: ${yaml('/a\u202e')}`)}` })
      const said = (): string => range.run('challenge-keygen', ['x']).stderr
      expect(said()).toContain('[x] app in challenge.yaml is an absolute path or begins with a drive letter: "/a\\u202e". ')
      range.challenge(NAME)
      rmSync(join(range.root, 'platform/zh-TW/challenge', NAME, 'index.md'))
      mkdirSync(join(range.root, 'platform/zh-TW/challenge', NAME, 'index.md'))
      expect(range.run('challenge-validate', [NAME]).stdout).toContain(`  ✗ brief (zh-TW): platform/zh-TW/challenge/${NAME_SHOWN}/index.md is not, and does not lead to, a regular file. Put a regular file there.\n`)
    })
  })
})
