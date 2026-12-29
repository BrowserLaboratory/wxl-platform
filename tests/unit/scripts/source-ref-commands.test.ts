// Spec 0012 N49, N51 (AC-24) on the commands themselves, in a copy of the tooling: validation, content analysis,
// `challenge:verify --layers L2` and keygen refuse in the same words, before anything is read. Every run that could
// meet a FIFO has a time limit, and one that waits ends with no exit status, which fails its case whatever was printed.
// Keygen needs the output of `pnpm wasm:build` (.vitepress/wasm/, ignored by git): in a worktree without it `beforeAll`
// fails and says so, as for challenge-keygen.test.ts (docs/agents/platform-notes.md). CI builds it first.
import { execFileSync, spawnSync } from 'node:child_process'
import {
  cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { KEEPS_FORMS, makeLab, type Lab } from '../../__helpers__/rangeGit'
import { buildFixture, cloneFixture, commit, git, removeRepo, snapshot, write, type Fixture } from '../../__helpers__/preCommitRepo'

const REPO_ROOT = resolve(import.meta.dirname, '../../..')
const WAITING = 10_000
const INSIDE = (example: string, kind = 'a file') => `Name ${kind} inside the challenge's own src/ folder, by its path from there, such as ${example}.`
const IR1 = (file: string) => `${file} is not, and does not lead to, a regular file. Put a regular file there.`

describe.skipIf(process.platform === 'win32')('0012 N49, N51: the commands', () => {
  let lab: Lab
  let root: string
  let env: NodeJS.ProcessEnv

  beforeAll(() => {
    lab = makeLab('wxl-source-ref-cmd-')
    root = join(lab.base, 'range')
    mkdirSync(root)
    for (const rel of ['package.json', 'scripts', '.vitepress']) {
      cpSync(join(REPO_ROOT, rel), join(root, rel), {
        recursive: true,
        filter: (path) => !['dist', 'cache'].includes(relative(join(REPO_ROOT, '.vitepress'), path).split(sep)[0]),
      })
    }
    symlinkSync(join(REPO_ROOT, 'node_modules'), join(root, 'node_modules'))
    // L2 starts keygen by the name pnpm: this one only leaves a mark.
    lab.script('bin/pnpm', `touch ${JSON.stringify(join(lab.base, 'keygen-started'))}`)
    env = { ...lab.env, NODE_NO_WARNINGS: '1' }
    for (const key of Object.keys(env)) if (/^(LC_(?!MESSAGES)|LANG|WXL_|GITHUB_|NODE_OPTIONS$)/.test(key)) delete env[key]
    // The first run of keygen prepares the template; no later one is timed with that.
    challenge('first')
    home()
    if (!existsSync(join(root, '.vitepress/wasm/virtual-fs/virtual_fs_bg.wasm'))) throw new Error('.vitepress/wasm/ is missing: run `pnpm wasm:build` first')
    expect(keygen(['first'], 120_000).status).toBe(0)
    rmSync(join(root, 'platform'), { recursive: true })
  }, 180_000)
  afterAll(() => lab.remove())
  beforeEach(() => home())
  afterEach(() => {
    for (const path of [join(root, 'platform'), join(lab.base, 'outside'), join(lab.base, 'keygen-started')]) rmSync(path, { recursive: true, force: true })
  })

  const at = (rel: string): string => join(root, 'platform/challenge', rel)
  function put(path: string, text: string): void {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  }
  const home = (): void => put(join(root, 'platform/zh-TW/index.md'), '# Home\n')
  function challenge(slug: string, refs = 'app: app.py\n', number = 1): void {
    put(at(`${slug}/challenge.yaml`), `number: ${number}\nbackend: flask\ndifficulty: easy\n${refs}`)
    put(at(`${slug}/src/app.py`), 'x = 1\n')
    put(at(`${slug}/src/flag.txt`), 'FLAG{long_enough}\n')
    put(join(root, `platform/zh-TW/challenge/${slug}/index.md`), '---\ntitle: T\nlayout: challenge\n---\n')
  }
  const fifo = (path: string): void => {
    rmSync(path, { force: true })
    lab.fifo(relative(lab.base, path))
  }
  const outside = (name: string): string => join(lab.base, 'outside', name)

  interface Ran { status: number | null; lines: string[] }
  function node(args: string[], timeout: number): Ran {
    const r = spawnSync(process.execPath, args, { cwd: root, env, encoding: 'utf8', timeout, killSignal: 'SIGKILL' })
    return { status: r.status, lines: `${r.stdout}${r.stderr}`.split('\n') }
  }
  const script = (name: string, args: string[], timeout = WAITING): Ran => node(['--experimental-strip-types', `scripts/${name}.ts`, ...args], timeout)
  const validate = (args = ['x']): Ran => script('challenge-validate', args)
  const analyze = (args = ['x']): Ran => script('challenge-analyze', args)
  const keygen = (args = ['x'], timeout = WAITING): Ran => script('challenge-keygen', args, timeout)
  const l2 = (): Ran => layer('L2')
  const layer = (name: string): Ran => {
    env.PATH = `${join(lab.base, 'bin')}:${process.env.PATH}`
    try {
      return node([join(REPO_ROOT, 'node_modules/tsx/dist/cli.mjs'), 'scripts/challenge-verify.ts', 'x', '--layers', name], WAITING)
    } finally {
      env.PATH = process.env.PATH
    }
  }
  /** Every entry of `platform/` with its type and, for a file, its bytes; a FIFO is not opened. */
  function tree(dir = join(root, 'platform')): string[] {
    return readdirSync(dir).sort().flatMap((name) => {
      const path = join(dir, name)
      const stats = lstatSync(path)
      if (stats.isDirectory()) return tree(path)
      return [`${relative(root, path)} ${stats.isFile() ? readFileSync(path).toString('base64') : stats.isFIFO() ? 'FIFO' : 'link'}`]
    })
  }
  /** What keygen left from an earlier build: a module that is newer than everything it was built from. */
  function built(slug = 'x'): void {
    const wasm = join(root, `platform/public/challenge/${slug}/runtime.wasm`)
    put(wasm, 'an earlier module')
    const yaml = at(`${slug}/challenge.yaml`)
    if (lstatSync(yaml).isFile()) writeFileSync(yaml, `${readFileSync(yaml, 'utf8')}wasmModule: /challenge/${slug}/runtime.wasm\n`)
    utimesSync(wasm, new Date(Date.now() + 60_000), new Date(Date.now() + 60_000))
  }

  /** All four refuse `x` in these words, and keygen changes nothing, whether or not a newer module is there. */
  function refusedByAll(key: string, reason: string, validation: { key: string; reason: string } = { key, reason }): void {
    const v = validate()
    expect([v.status, v.lines.filter((l) => l.startsWith(`  \u2717 ${validation.key}: `))]).toEqual([1, [`  \u2717 ${validation.key}: ${validation.reason}`]])
    const a = analyze()
    expect([a.status, a.lines.filter((l) => l.startsWith('    - '))]).toEqual([1, [`    - ${reason}`]])
    const g = l2()
    expect([g.status, g.lines.filter((l) => l.includes('L2 failed'))]).toEqual([1, [`\u2717 L2 failed: analyze errors: ${reason}`]])
    expect(existsSync(join(lab.base, 'keygen-started'))).toBe(false)
  }
  function keygenRefuses(reasons: string[], args = ['x']): void {
    const before = tree()
    const k = keygen(args)
    // `--force` prepares the template again first; what it says of that depends on the machine's tools.
    expect([k.status, k.lines.filter((l) => l !== '' && !/^\[(prep|warn)\] /.test(l))]).toEqual([1, reasons.map((r) => `[x] ${r}`)])
    expect(tree()).toEqual(before)
  }

  // ── U1, K1: the same words at every entry ─────────────────────────────────
  const cases: Array<[string, string, () => void, string]> = [
    ['an app outside src/', 'app', () => {
      challenge('x', `app: ../../../../../outside/s.py\n`)
      put(outside('s.py'), 'SECRET = 1\n')
    }, `app in challenge.yaml leads out of src/: "../../../../../outside/s.py". ${INSIDE('app.py')}`],
    ['a flag outside src/', 'flag', () => {
      challenge('x', 'app: app.py\nflag: ../../../../../outside/f\n')
      put(outside('f'), 'FLAG{of_the_machine}')
    }, `flag in challenge.yaml leads out of src/: "../../../../../outside/f". ${INSIDE('flag.txt')}`],
    ['a linked app', 'app', () => {
      challenge('x')
      put(outside('s.py'), 'SECRET = 1\n')
      rmSync(at('x/src/app.py'))
      symlinkSync(outside('s.py'), at('x/src/app.py'))
    }, 'app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.'],
    ['a linked flag.txt that no declaration names', 'flag', () => {
      challenge('x')
      put(outside('f'), 'FLAG{long_enough}')
      rmSync(at('x/src/flag.txt'))
      symlinkSync(outside('f'), at('x/src/flag.txt'))
    }, 'flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.'],
    ['a linked app that leads to a FIFO', 'app', () => {
      challenge('x')
      lab.fifo('outside/pipe')
      rmSync(at('x/src/app.py'))
      symlinkSync(outside('pipe'), at('x/src/app.py'))
    }, 'app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.'],
    ['a linked flag that leads to a FIFO', 'flag', () => {
      challenge('x', 'app: app.py\nflag: flag.txt\n')
      lab.fifo('outside/pipe')
      rmSync(at('x/src/flag.txt'))
      symlinkSync(outside('pipe'), at('x/src/flag.txt'))
    }, 'flag in challenge.yaml goes through a symbolic link: src/flag.txt. Put the file or folder itself there.'],
    ['another letter case', 'app', () => challenge('x', 'app: App.py\n'),
      'app in challenge.yaml is "App.py", but the file in src/ is named "app.py": upper and lower case differ, and on some systems those are two names. Write "app.py" in challenge.yaml.'],
    ['an app that is a FIFO', 'app', () => { challenge('x'); fifo(at('x/src/app.py')) },
      `app in challenge.yaml names src/app.py, which is not a regular file. ${INSIDE('app.py', 'a regular file')}`],
    ['a flag that is a FIFO', 'flag', () => { challenge('x', 'app: app.py\nflag: flag.txt\n'); fifo(at('x/src/flag.txt')) },
      `flag in challenge.yaml names src/flag.txt, which is not a regular file. ${INSIDE('flag.txt', 'a regular file')}`],
    ['.fsignore a FIFO', '.fsignore', () => { challenge('x'); fifo(at('x/src/.fsignore')) }, IR1('src/.fsignore')],
    ['.fsignore a folder', '.fsignore', () => { challenge('x'); mkdirSync(at('x/src/.fsignore')) }, IR1('src/.fsignore')],
    ['challenge.yaml a FIFO', 'declaration', () => { challenge('x'); fifo(at('x/challenge.yaml')) }, IR1('challenge.yaml')],
  ]
  it.each(cases)('%s: refused by all', (_name, key, make, reason) => {
    make()
    refusedByAll(key, reason)
    keygenRefuses([reason])
    built()
    keygenRefuses([reason])
    keygenRefuses([reason], ['--force', 'x'])
  }, 120_000)

  it('a link in the place of .fsignore: validation names the link, the others what it leads to', () => {
    const LINK = 'src/.fsignore is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there'
    for (const make of [() => lab.fifo('outside/rules'), () => mkdirSync(outside('rules'), { recursive: true })]) {
      challenge('x')
      make()
      symlinkSync(outside('rules'), at('x/src/.fsignore'))
      refusedByAll('.fsignore', IR1('src/.fsignore'), { key: 'git', reason: LINK })
      keygenRefuses([IR1('src/.fsignore')])
      rmSync(join(lab.base, 'outside'), { recursive: true })
      rmSync(at('x'), { recursive: true })
    }
  }, 120_000)

  it('the primary brief a FIFO: refused by those that read it; keygen reads none', () => {
    challenge('x')
    fifo(join(root, 'platform/zh-TW/challenge/x/index.md'))
    const reason = IR1('platform/zh-TW/challenge/x/index.md')
    refusedByAll('brief (zh-TW)', reason)
    expect(keygen().status).toBe(0)
  }, 60_000)

  // L1 has no layout check, so it gets as far as these; the reason it gives is the name of the check.
  it.each([
    ['a brief that leads to a FIFO', 'brief (zh-TW)', (): void => {
      const brief = join(root, 'platform/zh-TW/challenge/x/index.md')
      lab.fifo('outside/brief')
      rmSync(brief)
      symlinkSync(outside('brief'), brief)
    }],
    ['a FIFO as the declaration, behind a linked platform/challenge', 'git', (): void => {
      fifo(at('x/challenge.yaml'))
      mkdirSync(outside(''), { recursive: true })
      renameSync(join(root, 'platform/challenge'), outside('moved'))
      symlinkSync(outside('moved'), join(root, 'platform/challenge'))
    }],
    ['a FIFO as the brief, behind a linked platform/zh-TW/challenge', 'git', (): void => {
      fifo(join(root, 'platform/zh-TW/challenge/x/index.md'))
      mkdirSync(outside(''), { recursive: true })
      renameSync(join(root, 'platform/zh-TW/challenge'), outside('moved'))
      symlinkSync(outside('moved'), join(root, 'platform/zh-TW/challenge'))
    }],
  ])('L1 does not wait: %s', (_name, check, make) => {
    challenge('x')
    make()
    const { status, lines } = layer('L1')
    expect([status, lines.filter((l) => l.includes('L1 failed'))]).toEqual([1, [`\u2717 L1 failed: validate failed: ${check}`]])
  }, 60_000)

  it('the whole tree: the numbering does not wait for a declaration that is a FIFO, and does not say it has no number', () => {
    challenge('w')
    challenge('x', undefined, 2)
    fifo(at('x/challenge.yaml'))
    const { status, lines } = validate([])
    expect([status, lines.filter((l) => l.startsWith('  \u2717'))]).toEqual([1, [
      `  \u2717 declaration: ${IR1('challenge.yaml')}`,
    ]])
  }, 60_000)

  // ── What is not there stays today's, and is final ──────────────────────────
  /** Whether this file system takes `STRASSE` for `stra\u00dfe`, asked of a probe: only then can a second look at the disk go wrong. */
  function takesForOne(): boolean {
    put(outside('stra\u00dfe'), '')
    return existsSync(outside('STRASSE'))
  }
  it.each([['app', 'app: STRASSE.py\n', 'py'], ['flag', 'app: app.py\nflag: STRASSE.txt\n', 'txt']])(
    '%s: a name that only the file system takes for the file: not found at every entry, and nothing is packed', (key, refs, ending) => {
      challenge('x', refs)
      // The file it would be taken for is a link out of the range.
      put(outside('secret'), 'FLAG{of_the_machine}')
      symlinkSync(outside('secret'), at(`x/src/stra\u00dfe.${ending}`))
      expect(existsSync(at(`x/src/STRASSE.${ending}`))).toBe(takesForOne())
      built()
      // The declaration is newer than the module, so that keygen gets as far as the file.
      utimesSync(at('x/challenge.yaml'), new Date(Date.now() + 120_000), new Date(Date.now() + 120_000))
      const before = tree()
      const v = validate().lines
      expect(v).toContain(`  \u2717 ${key}: src/STRASSE.${ending} not found`)
      if (key === 'flag') expect(v.filter((l) => l.includes('flag-'))).toEqual([])
      const path = join(realpathSync(root), `platform/challenge/x/src/STRASSE.${ending}`)
      expect(analyze().lines).toContain(`    - ${key === 'app' ? 'App' : 'Flag'} file not found: ${path}`)
      const k = keygen()
      expect([k.status, k.lines]).toEqual([0, expect.arrayContaining([`[skip] x: ${key} file not found: ${path}`])])
      expect(tree()).toEqual(before)
    }, 60_000)

  // ── K1: keygen alone ───────────────────────────────────────────────────────
  it('an app and a flag, both refused: two lines', () => {
    challenge('x', 'app: /a.py\nflag: C:f.txt\n')
    const AF1 = (key: string, value: string, example: string) => `${key} in challenge.yaml is an absolute path or begins with a drive letter: "${value}". ${INSIDE(example)}`
    keygenRefuses([AF1('app', '/a.py', 'app.py'), AF1('flag', 'C:f.txt', 'flag.txt')])
  }, 60_000)

  it.each([['a FIFO as the declaration', (): void => fifo(at('x/challenge.yaml')), IR1('challenge.yaml')],
    ['an app that is refused', (): void => challenge('x', 'app: ..\n'), `app in challenge.yaml leads out of src/: "..". ${INSIDE('app.py')}`]])(
    '%s: the challenge before it is done, none after it is touched', (_name, make, reason) => {
      challenge('a', undefined, 2)
      challenge('x')
      challenge('z', undefined, 3)
      make()
      const { status, lines } = keygen([], 60_000)
      expect([status, lines.filter((l) => /^\[(done\] {2}|skip\] |x\] |z\] )/.test(l))]).toEqual([1, ['[done]  a', `[x] ${reason}`]])
      expect(readdirSync(join(root, 'platform/public/challenge'))).toEqual(['a'])
      expect(readFileSync(at('z/challenge.yaml'), 'utf8')).not.toContain('wasmModule')
    }, 90_000)

  for (const [name, refs, disk, flag] of [
    ['./app.py', 'app: ./app.py\n', 'app.py', 'flag.txt'],
    ['the other Unicode form', 'app: "caf\\u00e9.py"\nflag: "cl\\u00e9.txt"\n', 'cafe\u0301.py', 'cle\u0301.txt'],
  ]) {
    it.skipIf(disk !== 'app.py' && !KEEPS_FORMS)(`${name}: built, with the app packed once`, () => {
      challenge('x', refs)
      if (disk !== 'app.py') renameSync(at('x/src/app.py'), at(`x/src/${disk}`))
      if (flag !== 'flag.txt') renameSync(at('x/src/flag.txt'), at(`x/src/${flag}`))
      const { status, lines } = keygen(['x'], 60_000)
      expect([status, lines.find((l) => l.includes('payload:'))]).toEqual([0, expect.stringMatching(/, 2 entries$/)])
    }, 90_000)
  }

  it('an empty `flag:` is one that was omitted', () => {
    challenge('x', 'app: app.py\nflag:\n')
    rmSync(at('x/src/flag.txt'))
    symlinkSync('nowhere', at('x/src/flag.txt'))
    keygenRefuses(['flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.'])
  }, 60_000)

  it('a linked .fsignore with rules, and one that leads nowhere, are taken as before', () => {
    challenge('x')
    put(at('x/src/notes.txt'), 'n')
    put(outside('rules'), 'notes.txt\n')
    symlinkSync(outside('rules'), at('x/src/.fsignore'))
    const entries = (): string | undefined => keygen(['--force', 'x'], 60_000).lines.find((l) => l.includes('payload:'))
    expect(entries()).toMatch(/, 2 entries$/)
    rmSync(outside('rules'))
    expect(entries()).toMatch(/, 3 entries$/)
  }, 90_000)
})

// ─── H1: the hook, in a real `git commit` ────────────────────────────────────

describe.skipIf(process.platform === 'win32')('0012 N49–N51: a real commit', () => {
  const LINKED = ' is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there'
  const APP = 'platform/challenge/door/src/app.py'
  let base: Fixture
  let repo: Fixture
  beforeAll(() => { base = buildFixture('en') })
  afterAll(() => removeRepo(base))
  beforeEach(() => { repo = cloneFixture(base) })
  afterEach(() => removeRepo(repo))

  /** Put a link in the place of `folder`, whose content moves out of the repository. */
  function linkAway(folder: string): void {
    const away = join(repo.base, `away-${folder.replaceAll('/', '-')}`)
    renameSync(join(repo.dir, folder), away)
    symlinkSync(away, join(repo.dir, folder))
  }
  /** Commit what is staged: no commit is made, and the index, the files and the stash are what they were. */
  function refused(): string {
    const [head, before] = [git(repo, ['rev-parse', 'HEAD']), snapshot(repo)]
    const run = commit(repo, ['-m', 'change'])
    expect(run.status, run.stderr).toBe(1)
    expect([git(repo, ['rev-parse', 'HEAD']), snapshot(repo)]).toEqual([head, before])
    return run.stderr
  }

  it.each([
    ['platform/challenge', ['door', 'test-chall']], ['platform/zh-TW/challenge', ['door']], ['platform/zh-TW', ['door']],
  ])('N50: %s a link in the index, staged with the files it takes the place of: named for each challenge', (folder, slugs) => {
    linkAway(folder)
    git(repo, ['add', '-A', 'platform'])
    const said = refused()
    for (const slug of slugs) expect(said).toContain(`[pre-commit] \u2717 ${slug}\n  - git: ${folder}${LINKED}\n`)
  }, 60_000)

  it('N50: a link that HEAD holds already, and a changed app', () => {
    linkAway('platform/zh-TW/challenge')
    git(repo, ['add', '-A', 'platform'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'linked'])
    write(repo, APP, 'x = 2\n')
    git(repo, ['add', APP])
    expect(refused()).toContain(`[pre-commit] \u2717 door\n  - git: platform/zh-TW/challenge${LINKED}\n`)
  }, 60_000)

  it("N50, a known limit: the link on the disk only: git's own stash stops the commit, in git's words", () => {
    write(repo, APP, 'x = 2\n')
    git(repo, ['add', APP])
    linkAway('platform/zh-TW/challenge')
    const said = refused()
    expect(said).toContain('is beyond a symbolic link')
    expect(said).not.toContain('[pre-commit] ')
  }, 60_000)

  it('N50: behind the link a folder of the challenge with no declaration: the link is named, not a missing file', () => {
    linkAway('platform/challenge')
    rmSync(join(repo.dir, 'platform/challenge/door/challenge.yaml'))
    git(repo, ['add', '-A', 'platform'])
    const said = refused()
    expect(said).toContain(`[pre-commit] \u2717 door\n  - git: platform/challenge${LINKED}\n`)
    expect(said).not.toContain('incomplete challenge')
  }, 60_000)

  it('N49: an app outside src/, in the words of the rule', () => {
    write(repo, 'platform/secret.py', 'SECRET = 1\n')
    write(repo, 'platform/challenge/door/challenge.yaml', 'number: 2\nbackend: flask\napp: ../../../secret.py\n')
    git(repo, ['add', '-A', 'platform'])
    expect(refused()).toContain(`  - app: app in challenge.yaml leads out of src/: "../../../secret.py". ${INSIDE('app.py')}\n`)
  }, 60_000)

  it('N51: .fsignore a FIFO: named, and the commit does not wait', () => {
    write(repo, APP, 'x = 2\n')
    git(repo, ['add', APP])
    execFileSync('mkfifo', [join(repo.dir, 'platform/challenge/door/src/.fsignore')])
    const [head, before] = [git(repo, ['rev-parse', 'HEAD']), snapshot(repo)]
    const run = spawnSync('git', ['commit', '-m', 'change'], { cwd: repo.dir, env: repo.env, encoding: 'utf8', timeout: 20_000 })
    expect([run.status, run.stderr]).toEqual([1, expect.stringContaining(`  - .fsignore: ${IR1('src/.fsignore')}\n`)])
    expect([git(repo, ['rev-parse', 'HEAD']), snapshot(repo)]).toEqual([head, before])
  }, 60_000)
})
