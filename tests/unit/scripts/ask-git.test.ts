/**
 * Asking git (spec 0012, "Asking git", D5-D7, TB5): N16, N18-N23, N43 and N48 at the module's own seam.
 * Runs on the Windows job too. A made-up git is a shell script, which the rule does not take on Windows, so
 * those cases are skipped there; so are links and modes where the machine cannot make them.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { spawnSync } from 'node:child_process'
import { chmodSync, copyFileSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { delimiter, dirname, join, posix, win32 } from 'node:path'
import { NO_LINKS, NO_MODES, WINDOWS, makeLab, type Lab } from '../../__helpers__/rangeGit'
import { askGit, findGit, whoseRule, type AskOptions, type GitAnswer, type RuleSource } from '../../../scripts/ask-git'

// These cases build repositories and start git many times; on GitHub's Windows runner single ones come near
// vitest's 5 s, and one went past it (T-0094; T-0082 did the same for create-wxl). A case that names a limit keeps it.
vi.setConfig({ testTimeout: 30_000 })

let lab: Lab
beforeEach(() => { lab = makeLab() })
afterEach(() => { lab.remove() })

const SOUND_GIT = findGit({ env: process.env, root: join(__dirname, 'nowhere') })!
const ask = (folder: string, paths: string[], options: AskOptions = {}): GitAnswer =>
  askGit(join(lab.base, folder), paths, { env: lab.env, ...options })
/** Each ignored path as `path <- source:line owner`. */
const told = (answer: GitAnswer): string[] | GitAnswer =>
  answer.state === 'ignored' ? answer.ignored.map((x) => `${x.path} <- ${x.source}:${x.line} ${x.owner}`) : answer
const CLEAR = { state: 'clear' }
const NO_REPOSITORY = { state: 'not checked', reason: 'git says this folder is in no repository' }
const NOT_FILE = { state: 'failed', text: 'the .git in this folder is not a repository git can use; check its permissions or repair it' }
const DM = { state: 'failed', text: 'the .git in this folder is not a repository git can use; repair or remove it' }

// ─── G2: which git (N23) ─────────────────────────────────────────────────────

describe('findGit, on this machine', () => {
  const program = WINDOWS ? 'git.exe' : 'git'
  /** `PATH` with these entries first and the sound git's folder last. */
  const found = (...entries: string[]): string | undefined =>
    findGit({ env: { PATH: [...entries, dirname(SOUND_GIT)].join(delimiter) }, root: join(lab.base, 'range') })
  const decoy = (path: string): void => {
    mkdirSync(dirname(join(lab.base, path)), { recursive: true })
    copyFileSync(process.execPath, join(lab.base, path))
    chmodSync(join(lab.base, path), 0o755)
  }

  it("the range's root first on PATH: the sound git", () => {
    decoy(`range/${program}`)
    expect(found(join(lab.base, 'range'))).toBe(SOUND_GIT)
    // Control: the same file outside the range is taken.
    decoy(`tools/${program}`)
    expect(found(join(lab.base, 'tools'))).toBe(join(lab.base, 'tools', program))
  })

  it.each(['', '.', './', 'bin', '..'])('the entry %j is skipped', (entry) => {
    expect(found(entry)).toBe(SOUND_GIT)
  })

  it('a folder below the root, and one that does not exist', () => {
    decoy(`range/bin/${program}`)
    expect(found(join(lab.base, 'range', 'bin'), join(lab.base, 'nowhere'))).toBe(SOUND_GIT)
  })

  it('a folder called like the program is no program', () => {
    mkdirSync(join(lab.base, 'tools', program), { recursive: true })
    expect(found(join(lab.base, 'tools'))).toBe(SOUND_GIT)
  })

  it('a folder beside the range whose name begins like it is outside', () => {
    decoy(`range-2/${program}`)
    expect(found(join(lab.base, 'range-2'))).toBe(join(lab.base, 'range-2', program))
  })

  it('no PATH, and nothing on it', () => {
    expect(findGit({ env: {}, root: lab.base })).toBeUndefined()
    expect(findGit({ env: { PATH: join(lab.base, 'nowhere') }, root: lab.base })).toBeUndefined()
  })

  it.skipIf(WINDOWS)('PATH counts before a Path that comes first and names nothing; without it, Path does', () => {
    expect(findGit({ env: { Path: '/nowhere', PATH: dirname(SOUND_GIT) }, root: lab.base })).toBe(SOUND_GIT)
    expect(findGit({ env: { Path: dirname(SOUND_GIT) }, root: lab.base })).toBe(SOUND_GIT)
  })

  it.skipIf(NO_MODES)('a git without execute permission is skipped', () => {
    decoy('tools/git')
    chmodSync(join(lab.base, 'tools/git'), 0o644)
    expect(found(join(lab.base, 'tools'))).toBe(SOUND_GIT)
  })

  it.skipIf(WINDOWS)('a folder, and a git, that are links into the range', () => {
    decoy('range/bin/git')
    lab.link(join(lab.base, 'range/bin'), 'linked')
    lab.link(join(lab.base, 'range/bin/git'), 'tools/git')
    expect(found(join(lab.base, 'linked'), join(lab.base, 'tools'))).toBe(SOUND_GIT)
  })

  it.skipIf(WINDOWS)('the range itself reached through a link', () => {
    decoy('range/git')
    lab.link(join(lab.base, 'range'), 'way-in')
    const env = { PATH: [join(lab.base, 'range'), dirname(SOUND_GIT)].join(delimiter) }
    expect(findGit({ env, root: join(lab.base, 'way-in') })).toBe(SOUND_GIT)
  })

  it.runIf(WINDOWS)('Windows: a junction into the range', async () => {
    const { symlinkSync } = await import('node:fs')
    decoy('range/bin/git.exe')
    symlinkSync(join(lab.base, 'range', 'bin'), join(lab.base, 'junction'), 'junction')
    expect(found(join(lab.base, 'junction'))).toBe(SOUND_GIT)
  })

  it("a program in the range's root is not started: the answer is the sound git's", () => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': 'logs/\n' })
    decoy(`range/${program}`)
    const env = { ...lab.env, PATH: [join(lab.base, 'range'), dirname(SOUND_GIT)].join(delimiter) }
    for (const key of Object.keys(env)) if (key !== 'PATH' && key.toUpperCase() === 'PATH') delete env[key]
    expect(told(ask('range', ['logs/x'], { env }))).toEqual(['logs/x <- .gitignore:1 own'])
  })
})

describe('findGit, with the path functions of Windows', () => {
  const SOUND = 'D:\\git\\git.exe'
  const files = [SOUND, 'C:\\range\\git.exe', 'C:\\range\\sub\\git.exe', '\\\\host\\share\\git.exe', '\\tools\\git.exe', 'C:\\Program Files\\Git\\cmd\\git.exe', 'F:\\linked\\git.exe', 'G:\\into\\git.exe']
    .map((f) => f.toLowerCase())
  const links: Record<string, string> = { 'g:\\into': 'C:\\range\\bin', 'f:\\linked\\git.exe': 'C:\\range\\git.exe' }
  const found = (env: NodeJS.ProcessEnv): string | undefined =>
    findGit({
      env,
      root: 'c:\\range',
      platform: 'win32',
      path: win32,
      isProgram: (f) => files.includes(f.toLowerCase()),
      realPath: (f) => links[f.toLowerCase()] ?? f,
    })

  it.each(['', '.', 'C:\\range', 'C:/Range', 'c:\\RANGE\\sub', '\\tools', '/tools', 'C:tools', 'tools', '"C:\\Program Files\\Git\\cmd"', 'E:\\only-git-cmd', 'G:\\into', 'F:\\linked'])(
    '%j is skipped', (entry) => {
      expect(found({ Path: `${entry};D:\\git` })).toBe(SOUND)
    })

  it.each([['\\\\host\\share', '\\\\host\\share\\git.exe'], ['D:\\git', SOUND], ['D:/git', SOUND]])('%j is taken', (entry, program) => {
    expect(found({ Path: `${entry};C:\\Program Files\\Git\\cmd` })).toBe(program)
  })

  it('the variable in any letter case', () => {
    expect(found({ pAtH: 'D:\\git' })).toBe(SOUND)
  })
})

// ─── G3: whose rule it is (N48) ──────────────────────────────────────────────

describe('whoseRule', () => {
  const src = (root: string, top: string, common: string, source: string, absolute = false): RuleSource => ({ root, top, common, source, absolute })

  it.each([
    ['row 2: the top is the range', 'own', src('/r', '/r', '/r/.git', '/r/.gitignore')],
    ['row 2: a relative core.excludesFile that leads out of it', 'own', src('/d', '/d', '/d/.git', '/outside.ignore')],
    ['row 2: its .git is a link out of it', 'own', src('/f', '/f', '/f.git', '/f.git/info/exclude')],
    ['row 1: an absolute file', 'global', src('/a/range', '/a', '/a/.git', '/g.ignore', true)],
    ['row 1: an absolute file, the top being the range', 'global', src('/r', '/r', '/r/.git', '/g.ignore', true)],
    ['row 1 does not take an absolute info/exclude: a linked worktree', 'own', src('/cw', '/cw', '/c/.git', '/c/.git/info/exclude', true)],
    ['row 3: a folder below a linked worktree', 'outer', src('/cw/range', '/cw', '/c/.git', '/c/.git/info/exclude', true)],
    ['row 3: info/exclude above', 'outer', src('/a/range', '/a', '/a/.git', '/a/.git/info/exclude')],
    ['row 3: .gitignore above', 'outer', src('/a/range', '/a', '/a/.git', '/a/.gitignore')],
    ['row 3: a folder whose name begins like the range', 'outer', src('/a/range', '/a', '/a/.git', '/a/range-2/.gitignore')],
    ["row 4: the range's own file in someone else's repository", 'own', src('/a/range', '/a', '/a/.git', '/a/range/sub/.gitignore')],
  ] as const)('%s: %s', (_name, owner, source) => {
    expect(whoseRule(source, posix)).toBe(owner)
  })

  it.each([
    ['another letter case and slash', 'own', src('c:\\range', 'C:/Range', 'C:/Range/.git', 'C:/Range/.gitignore')],
    ['the same for the common git folder', 'own', src('C:\\cw', 'C:/cw', 'C:/C/.git', 'c:\\c\\.git\\info\\exclude', true)],
    ["the range's own in another repository", 'own', src('c:\\a\\range', 'C:/A', 'C:/A/.git', 'C:\\A\\Range\\.gitignore')],
    ['above', 'outer', src('c:\\a\\range', 'C:/A', 'C:/A/.git', 'C:/A/.gitignore')],
    ['a global file on another drive', 'global', src('C:\\range', 'C:/range', 'C:/range/.git', 'D:/g.ignore', true)],
    ['a relative source on another drive than the range', 'outer', src('C:\\a\\range', 'C:/a', 'C:/a/.git', 'D:/x/.gitignore')],
    ['UNC with both slashes', 'own', src('\\\\Host\\share\\range', '//host/share/range', '//host/share/range/.git', '//host/share/range/.gitignore')],
  ] as const)('Windows: %s: %s', (_name, owner, source) => {
    expect(whoseRule(source, win32)).toBe(owner)
  })
})

// ─── G4a: rows a to e, and whose rule it is, by the real git ─────────────────

describe('askGit, the real git', () => {
  it('row a: no git on PATH', () => {
    expect(ask('.', ['x'], { env: { PATH: '' } })).toEqual({ state: 'not checked', reason: 'git was not found' })
  })

  it('row b: no repository, also with a trace on stderr', () => {
    lab.put({ 'range/x': '' })
    expect(ask('range', ['logs/x'])).toEqual(NO_REPOSITORY)
    expect(ask('range', ['logs/x'], { env: { ...lab.env, GIT_TRACE2: '1' } })).toEqual(NO_REPOSITORY)
  })

  it('row b: below a folder whose .git is empty, or has a damaged HEAD', () => {
    mkdirSync(join(lab.base, 'up/.git'), { recursive: true })
    lab.put({ 'up/range/x': '' })
    expect(ask('up/range', ['logs/x'])).toEqual(NO_REPOSITORY)
    lab.repository('up2')
    lab.put({ 'up2/.git/HEAD': 'garbage\n', 'up2/range/x': '' })
    expect(ask('up2/range', ['logs/x'])).toEqual(NO_REPOSITORY)
  })

  it('row d: nothing ignored', () => {
    lab.repository('range')
    expect(ask('range', ['logs/x', 'ok'])).toEqual(CLEAR)
  })

  it.skipIf(NO_LINKS)("row d: exit status 1 with a warning of git's own on stderr", (ctx) => {
    lab.repository('range')
    lab.put({ 'elsewhere.ignore': 'logs/\n' })
    lab.link(join(lab.base, 'elsewhere.ignore'), 'range/.gitignore')
    // The state itself: git warns, and ends with 1.
    const r = spawnSync(SOUND_GIT, ['check-ignore', 'logs/x'], { cwd: join(lab.base, 'range'), env: lab.env, encoding: 'utf8' })
    if (r.status !== 1 || r.stderr === '') return ctx.skip('this git reads a linked .gitignore')
    expect(ask('range', ['logs/x'])).toEqual(CLEAR)
  })

  it('row e: ignored, in the order asked, with odd names', () => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': '# x\n*.log\n\\!x\n' })
    const names = WINDOWS ? ['b.log', '中 文.log', '!x'] : ['b.log', 'a\nb.log', 'a"b.log', '中 文.log', '!x']
    const answer = ask('range', ['ok', ...names])
    expect(answer.state === 'ignored' && answer.ignored.map((x) => [x.path, x.line, x.pattern])).toEqual(
      names.map((n) => [n, n === '!x' ? '3' : '2', n === '!x' ? '\\!x' : '*.log']))
  })

  it('row e: a rule that a later one takes back, for one path of two', () => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': '**/logs/*\n!**/logs/x\n' })
    expect(ask('range', ['a/logs/x'])).toEqual(CLEAR)
    expect(told(ask('range', ['a/logs/x', 'a/logs/y']))).toEqual(['a/logs/y <- .gitignore:1 own'])
  })

  // A known limit, held here so that a git that answers otherwise is noticed: names are patterns to `check-ignore`.
  it.skipIf(WINDOWS)('a name that reads as a pattern for a tracked file is taken for tracked', () => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': '*.log\n', 'range/s/app.log': '', 'range/s/*.log': '' })
    lab.git('range', 'add', '-f', 's/app.log')
    expect(told(ask('range', ['s/b.log']))).toEqual(['s/b.log <- .gitignore:1 own'])
    expect(ask('range', ['s/*.log'])).toEqual(CLEAR)
  })

  it('a tracked file is not ignored, and the index is the one the environment names', () => {
    lab.repository('range')
    lab.put({ 'range/logs/x': '', 'range/.gitignore': 'logs/\n' })
    expect(told(ask('range', ['logs/x']))).toEqual(['logs/x <- .gitignore:1 own'])
    // A second index holds the file, as the one git hands a hook may; the first does not.
    const env = { ...lab.env, GIT_INDEX_FILE: join(lab.base, 'range/.git/second') }
    const added = spawnSync(SOUND_GIT, ['add', '-f', 'logs/x'], { cwd: join(lab.base, 'range'), env })
    expect(added.status).toBe(0)
    expect(ask('range', ['logs/x'], { env })).toEqual(CLEAR)
    expect(told(ask('range', ['logs/x']))).toEqual(['logs/x <- .gitignore:1 own'])
  })

  describe('N16: the range is the top of its repository', () => {
    it('a global file, info/exclude, a nested .gitignore, a relative core.excludesFile out of the range', () => {
      lab.repository('range')
      lab.put({ 'global.ignore': 'glob/\n', 'range/.git/info/exclude': 'ex/\n', 'range/sub/.gitignore': 'nest/\n', 'outside.ignore': 'rel/\n' })
      expect(told(ask('range', ['glob/x', 'ex/x', 'sub/nest/x']))).toEqual([
        `glob/x <- ${join(lab.base, 'global.ignore')}:1 global`,
        'ex/x <- .git/info/exclude:1 own',
        'sub/nest/x <- sub/.gitignore:1 own',
      ])
      lab.git('range', 'config', 'core.excludesFile', '../outside.ignore')
      expect(told(ask('range', ['rel/x']))).toEqual([`rel/x <- ${join(lab.base, 'outside.ignore')}:1 own`])
    })

    it('info/exclude, the range a linked worktree', () => {
      lab.repository('main')
      lab.git('main', 'commit', '-q', '--allow-empty', '-m', 'x')
      lab.git('main', 'worktree', 'add', '-q', join(lab.base, 'range'))
      lab.put({ 'main/.git/info/exclude': 'ex/\n' })
      expect(told(ask('range', ['ex/x']))).toEqual([`ex/x <- ${join(lab.base, 'main/.git/info/exclude')}:1 own`])
    })

    it('info/exclude, the range the innermost of two nested submodules', () => {
      for (const name of ['inner', 'middle', 'outer']) {
        lab.repository(name)
        lab.git(name, 'commit', '-q', '--allow-empty', '-m', 'x')
      }
      lab.git('middle', 'submodule', '--quiet', 'add', join(lab.base, 'inner'), 'b')
      lab.git('middle', 'commit', '-qm', 's')
      lab.git('outer', 'submodule', '--quiet', 'add', join(lab.base, 'middle'), 'a')
      lab.git('outer', 'submodule', '--quiet', 'update', '--init', '--recursive')
      const exclude = 'outer/.git/modules/a/modules/b/info/exclude'
      lab.put({ [exclude]: 'ex/\n' })
      expect(told(ask('outer/a/b', ['ex/x']))).toEqual([`ex/x <- ${join(lab.base, exclude)}:1 own`])
    })
  })

  describe("N21: the range inside another repository's work tree", () => {
    beforeEach(() => {
      lab.repository('up')
      lab.put({ 'up/.gitignore': 'up/\n', 'up/.git/info/exclude': 'ex/\n', 'global.ignore': 'glob/\nup/\n', 'up/range/.gitignore': 'own/\n' })
    })
    const above = (file: string): string => join(lab.base, 'up', file)

    it('(a) to (f): each rule is named with its owner', () => {
      expect(told(ask('up/range', ['up/x', 'ex/x', 'glob/x', 'own/x']))).toEqual([
        `up/x <- ${above('.gitignore')}:1 outer`,
        `ex/x <- ${above('.git/info/exclude')}:1 outer`,
        `glob/x <- ${join(lab.base, 'global.ignore')}:1 global`,
        'own/x <- .gitignore:1 own',
      ])
    })

    it('(b) in a linked worktree of it', () => {
      lab.git('up', 'commit', '-q', '--allow-empty', '-m', 'x')
      lab.git('up', 'worktree', 'add', '-q', join(lab.base, 'wt'))
      lab.put({ 'wt/range/x': '' })
      expect(told(ask('wt/range', ['ex/x']))).toEqual([`ex/x <- ${above('.git/info/exclude')}:1 outer`])
    })

    it('(c) after git init in the range the global rule on the same file is left', () => {
      lab.repository('up/range')
      expect(told(ask('up/range', ['up/x']))).toEqual([`up/x <- ${join(lab.base, 'global.ignore')}:2 global`])
    })

    it.each(['an empty .git folder', 'a .git with a damaged HEAD'])("N43: %s in the root: the rules above count", (kind) => {
      if (kind === 'an empty .git folder') mkdirSync(above('range/.git'))
      else {
        lab.repository('up/range')
        lab.put({ 'up/range/.git/HEAD': 'garbage\n' })
      }
      expect(told(ask('up/range', ['up/x', 'own/x']))).toEqual([`up/x <- ${above('.gitignore')}:1 outer`, 'own/x <- .gitignore:1 own'])
    })

    it.each([['gitdir: /nonexistent/x\n'], ['junk\n'], ['']])('N43: a damaged .git file in the root (%j): DM, and the rules above are not asked', (text) => {
      lab.put({ 'up/range/.git': text })
      expect(ask('up/range', ['up/x'])).toEqual(DM)
    })
  })

  // ─── G4b, the part the real git can show (N22) ───────────────────────────

  it('row c: an empty .git folder and a damaged HEAD in the root, nothing above', () => {
    mkdirSync(join(lab.base, 'range/.git'), { recursive: true })
    expect(ask('range', ['x'])).toEqual(NOT_FILE)
    lab.repository('range2')
    lab.put({ 'range2/.git/HEAD': 'garbage\n' })
    expect(ask('range2', ['x'])).toEqual(NOT_FILE)
  })

  // 13th resolution, V7: it may be sound, so nobody is told to remove it.
  it.skipIf(NO_MODES)('row c: a sound .git folder that may not be read', () => {
    lab.repository('range')
    chmodSync(join(lab.base, 'range/.git'), 0o000)
    try {
      expect(ask('range', ['x'])).toEqual(NOT_FILE)
    } finally {
      chmodSync(join(lab.base, 'range/.git'), 0o755)
    }
  })

  it('row f: a broken .git file in the root, nothing above', () => {
    lab.put({ 'range/.git': 'gitdir: /nonexistent/x\n' })
    expect(ask('range', ['x'])).toEqual(DM)
  })

  it.skipIf(NO_LINKS)('row c: .git a dangling link', () => {
    lab.link(join(lab.base, 'nowhere'), 'range/.git')
    expect(ask('range', ['x'])).toEqual(NOT_FILE)
  })

  it('row c: lstat of .git fails in another way than "not there"', () => {
    lab.put({ 'range/x': '' })
    const lstat = (): never => { throw Object.assign(new Error('EIO'), { code: 'EIO' }) }
    expect(ask('range', ['x'], { lstat })).toEqual({
      state: 'failed',
      text: 'the .git in this folder could not be looked at (EIO): fatal: not a git repository (or any of the parent directories): .git',
      foreign: false,
    })
  })

  // 13th resolution, V8: with GIT_DIR git does not look at this folder's .git.
  it('GIT_DIR names a repository that is not there: git’s own words, whatever .git is', () => {
    lab.repository('main')
    lab.git('main', 'commit', '-q', '--allow-empty', '-m', 'x')
    lab.git('main', 'worktree', 'add', '-q', join(lab.base, 'range'))
    for (const folder of ['range', 'main']) {
      const answer = ask(folder, ['x'], { env: { ...lab.env, GIT_DIR: join(lab.base, 'nowhere') } })
      expect(answer).toMatchObject({ state: 'failed', foreign: false, text: expect.stringMatching(/^fatal: not a git repository: .*nowhere/) })
    }
  })

  // V9: check-ignore refuses every one of them, and the hook drops them too.
  it.each(['LITERAL', 'GLOB', 'NOGLOB', 'ICASE'])('GIT_%s_PATHSPECS in the environment changes nothing', (kind) => {
    lab.repository('range')
    lab.put({ 'range/.gitignore': 'logs/\n' })
    const env = { ...lab.env, [`GIT_${kind}_PATHSPECS`]: '1' }
    expect(told(ask('range', ['logs/x'], { env }))).toEqual(['logs/x <- .gitignore:1 own'])
    expect(ask('range', ['ok'], { env })).toEqual(CLEAR)
  })

  // V10: what a command gets that names no limit.
  it('without options both calls get ten seconds, 64 MiB and SIGKILL', () => {
    lab.repository('range')
    const limits: unknown[] = []
    const spawn = ((_git: string, args: string[], options: Record<string, unknown>) => {
      limits.push([args.includes('rev-parse'), options.timeout, options.maxBuffer, options.killSignal])
      const stdout = args.includes('rev-parse') ? `${lab.base}/range\n.git\n` : ['.gitignore', '1', 'logs/', 'logs/x', ''].join('\0')
      return { status: 0, signal: null, stdout: Buffer.from(stdout), stderr: Buffer.alloc(0) }
    }) as unknown as AskOptions['spawn']
    expect(ask('range', ['logs/x'], { spawn }).state).toBe('ignored')
    expect(limits).toEqual([[false, 10_000, 67_108_864, 'SIGKILL'], [true, 10_000, 67_108_864, 'SIGKILL']])
  })

  it("row f: a broken .git file above the range is not the range's to repair", () => {
    lab.put({ 'up/.git': 'gitdir: /nonexistent/x\n', 'up/range/x': '' })
    const answer = ask('up/range', ['x'])
    expect(answer).toMatchObject({ state: 'failed', foreign: false })
    expect(answer.state === 'failed' && answer.text).toMatch(/^fatal: (not a git repository|gitfile does not point to a valid repository): /)
  })

  it('row f: a folder in a bare repository, and a global configuration that cannot be read', () => {
    mkdirSync(join(lab.base, 'bare'))
    lab.git('bare', 'init', '-q', '--bare')
    mkdirSync(join(lab.base, 'bare/range'))
    expect(ask('bare/range', ['x'])).toMatchObject({ state: 'failed', text: expect.stringMatching(/^fatal: .*work tree/) })
    lab.repository('range')
    lab.put({ broken: '[bad\n' })
    const env = { ...lab.env, GIT_CONFIG_GLOBAL: join(lab.base, 'broken') }
    expect(ask('range', ['x'], { env })).toMatchObject({ state: 'failed', text: expect.stringMatching(/^fatal: /) })
  })

  it('row f: an owner git does not trust, in the root and above it', (ctx) => {
    lab.repository('up')
    lab.put({ 'up/range/x': '' })
    const env = { ...lab.env, GIT_TEST_ASSUME_DIFFERENT_OWNER: '1' }
    const probe = spawnSync(SOUND_GIT, ['status'], { cwd: join(lab.base, 'up'), env, encoding: 'utf8' })
    if (!probe.stderr.includes('safe.directory')) return ctx.skip('this git does not compare owners')
    expect(ask('up', ['x'], { env })).toMatchObject({ state: 'failed', foreign: false, text: expect.stringContaining('safe.directory') })
    expect(ask('up/range', ['x'], { env })).toMatchObject({ state: 'failed', foreign: true, text: expect.stringContaining('safe.directory') })
  })

  it("the machine's own ignore files do not reach a test, whichever way they are named", () => {
    lab.repository('range')
    lab.put({ 'mine/git/ignore': 'logs/\n', 'mine/.config/git/ignore': 'logs/\n' })
    // Controls: with git's own default for `core.excludesFile`, each of the two places does reach the answer.
    const bare = { ...lab.env, GIT_CONFIG_GLOBAL: join(lab.base, 'no-such-file') }
    expect(told(ask('range', ['logs/x'], { env: { ...bare, XDG_CONFIG_HOME: join(lab.base, 'mine') } }))).toHaveLength(1)
    const { XDG_CONFIG_HOME: _xdg, ...homeOnly } = bare
    expect(told(ask('range', ['logs/x'], { env: { ...homeOnly, HOME: join(lab.base, 'mine') } }))).toHaveLength(1)
    const saved = { XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME, HOME: process.env.HOME }
    Object.assign(process.env, { XDG_CONFIG_HOME: join(lab.base, 'mine'), HOME: join(lab.base, 'mine') })
    const inner = makeLab()
    try {
      inner.repository('range')
      expect(askGit(join(inner.base, 'range'), ['logs/x'], { env: inner.env })).toEqual(CLEAR)
      // Nor with both folders pointed at them: the empty `core.excludesFile` is enough as well.
      const mine = join(lab.base, 'mine')
      expect(askGit(join(inner.base, 'range'), ['logs/x'], { env: { ...inner.env, HOME: mine, XDG_CONFIG_HOME: mine } })).toEqual(CLEAR)
      // Without the file that names an empty `core.excludesFile`, the home folder of its own is enough.
      expect(askGit(join(inner.base, 'range'), ['logs/x'], { env: { ...inner.env, GIT_CONFIG_GLOBAL: join(inner.base, 'no-such-file') } })).toEqual(CLEAR)
    } finally {
      inner.remove()
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key]
        else process.env[key] = value
      }
    }
  })
})

// ─── G4b and G4c: how a call can end, by real processes ──────────────────────

describe.skipIf(WINDOWS)('askGit, a made-up git', () => {
  /** Ask with `text` as the whole of the script that stands for git. */
  const made = (text: string, options: AskOptions = {}, paths = ['logs/x']): GitAnswer => {
    lab.script('bin/git', text)
    const env = { ...lab.env, PATH: `${join(lab.base, 'bin')}:/usr/bin:/bin` }
    return ask('range', paths, { env, ...options })
  }
  /** More input than a pipe holds, so that a git that does not read it leaves EPIPE behind. */
  const MANY = Array.from({ length: 20_000 }, (_, i) => `platform/challenge/x/src/some/folder/file-${i}`)
  const TIMEOUT_TEXT = { state: 'failed', text: 'git did not answer within 10 seconds; run the command again' }

  beforeEach(() => { lab.repository('range') })

  it('EPIPE with 128: the exit status and stderr decide, row b', () => {
    rmSync(join(lab.base, 'range/.git'), { recursive: true })
    const text = 'echo "fatal: not a git repository (or any of the parent directories): .git" >&2; exit 128'
    expect(made(text, {}, MANY)).toEqual(NO_REPOSITORY)
    // The same for certain, whatever the machine's timing.
    const spawn = (() => ({ status: 128, signal: null, error: Object.assign(new Error(), { code: 'EPIPE' }), stdout: Buffer.alloc(0), stderr: Buffer.from('fatal: not a git repository (or any of the parent directories): .git\n') })) as unknown as AskOptions['spawn']
    expect(ask('range', ['x'], { spawn })).toEqual(NO_REPOSITORY)
  })

  it.each([0, 1])('EPIPE with %i: the answer is not whole', (status) => {
    expect(made(`exit ${status}`, {}, MANY)).toEqual({ state: 'failed', text: 'EPIPE' })
  })

  it('no answer in time, with and without text on stderr', () => {
    expect(made('exec sleep 30', { timeLimit: 300 })).toEqual(TIMEOUT_TEXT)
    expect(made('echo partial >&2; exec sleep 30', { timeLimit: 300 })).toEqual(TIMEOUT_TEXT)
  })

  it('one that ignores SIGTERM, and whose own child holds the pipe: ended in time all the same', () => {
    const start = performance.now()
    expect(made("trap '' TERM; sleep 8; sleep 8", { timeLimit: 300 })).toEqual(TIMEOUT_TEXT)
    expect(performance.now() - start).toBeLessThan(5_000)
  }, 20_000)

  it('the words of row b with another exit status are a failure like any other', () => {
    rmSync(join(lab.base, 'range/.git'), { recursive: true })
    const words = 'fatal: not a git repository (or any of the parent directories): .git'
    expect(made(`cat >/dev/null; echo "${words}" >&2; exit 2`)).toEqual({ state: 'failed', text: words, foreign: false })
  })

  it.each([['nothing', ''], ['a record that is not whole', "printf '.gitignore\\0001\\000logs/\\000'"], ['text without NULs', 'echo .gitignore:1:logs/']])(
    'exit status 0 with %s: the answer could not be read, which is not `clear`', (_name, print) => {
      expect(made(`cat >/dev/null; ${print}; exit 0`.replace('; ;', ';'))).toEqual({ state: 'failed', text: "git's answer could not be read" })
    })

  it('ended by a signal', () => {
    expect(made('kill -TERM $$')).toEqual({ state: 'failed', text: 'git was ended by SIGTERM' })
  })

  it('exit status 3 without a word, and one that cannot be started', () => {
    expect(made('exit 3')).toEqual({ state: 'failed', text: 'git ended with exit status 3' })
    // An interpreter that is not there: every system refuses to start it, where some run a file without `#!` by a shell.
    writeFileSync(join(lab.base, 'bin/git'), '#!/nonexistent/interpreter\n')
    const env = { ...lab.env, PATH: join(lab.base, 'bin') }
    expect(ask('range', ['x'], { env })).toEqual({ state: 'failed', text: 'ENOENT' })
  })

  /** Records for `count` paths of about 60 bytes, as `check-ignore -v -z` writes them. */
  const LONG = (count: number): string => `head -c 0 >/dev/null; cat >/dev/null
case "$*" in *rev-parse*) exec ${JSON.stringify(SOUND_GIT)} "$@";; esac
i=0; while [ $i -lt ${count} ]; do printf '.gitignore\\0001\\000node_modules/\\000%s\\000' "src/node_modules/a-package-with-a-long-name/lib/file-$i.js"; i=$((i+1)); done`

  it('more than 1 MiB of output is read, and more than the limit is a failure that says so', () => {
    const answer = made(LONG(16_000))
    expect(answer.state === 'ignored' && answer.ignored.length).toBe(16_000)
    expect(made(LONG(16_000), { maxOutput: 1024 * 1024 })).toEqual({ state: 'failed', text: "git's answer is longer than 64 MiB" })
  }, 30_000)

  // git 2.54 says the first two, git 2.56 the third for the first one's state (seen on CI, all three systems).
  it.each(['not a git repository: (null)', 'invalid gitfile format: /r/.git', 'gitfile does not point to a valid repository: /r/.git'])(
    'a damaged .git file in the root, in the words "%s": DM; the same words without such a file are passed on', (words) => {
      const script = `cat >/dev/null; echo "fatal: ${words}" >&2; exit 128`
      expect(made(script)).toEqual({ state: 'failed', text: `fatal: ${words}`, foreign: false })
      rmSync(join(lab.base, 'range/.git'), { recursive: true })
      lab.put({ 'range/.git': 'gitdir: /nonexistent/x\n' })
      expect(made(script)).toEqual(DM)
    })

  it.each([
    ['hangs', 'exec sleep 30', TIMEOUT_TEXT.text],
    ['ends with 1 without a word', 'exit 1', 'git ended with exit status 1'],
    ['prints an answer and ends with 1', 'echo /a; echo .git; exit 1', 'git ended with exit status 1'],
    ['ends with 3 without a word', 'exit 3', 'git ended with exit status 3'],
    ['ends with 128', 'echo "fatal: something" >&2; exit 128', 'fatal: something'],
    ['ends with 0 and prints nothing', 'exit 0', 'git ended with exit status 0'],
  ])('a rev-parse that %s is a failure, never `clear`', (_name, end, text) => {
    lab.put({ 'range/.gitignore': 'logs/\n' })
    const script = `case "$*" in *rev-parse*) ${end};; esac; exec ${JSON.stringify(SOUND_GIT)} "$@"`
    expect(made(script, { timeLimit: 2_000 })).toMatchObject({ state: 'failed', text })
  }, 15_000)

  it('at most two calls, both without the file system monitor, and one when nothing is ignored', () => {
    const log = join(lab.base, 'calls')
    const script = `printf '%s\\n' "$*" >> ${JSON.stringify(log)}; exec ${JSON.stringify(SOUND_GIT)} "$@"`
    made(script)
    expect(readFileSync(log, 'utf8')).toBe('-c core.fsmonitor=false check-ignore -v -z --stdin\n')
    renameSync(log, `${log}-1`)
    lab.put({ 'range/.gitignore': 'logs/\n' })
    made(script)
    expect(readFileSync(log, 'utf8')).toBe(
      '-c core.fsmonitor=false check-ignore -v -z --stdin\n-c core.fsmonitor=false rev-parse --show-toplevel --git-common-dir\n')
  })

  describe("row g: Apple's stand-in", () => {
    const NOT_RUN = { state: 'not checked', reason: 'git did not run, because macOS cannot use its developer tools' }
    const XCRUN = 'echo "xcrun: error: invalid active developer path" >&2; exit 1'
    const darwin: AskOptions = { platform: 'darwin' }

    it('exit status 1, nothing on stdout, and its message', () => {
      expect(made(XCRUN, darwin)).toEqual(NOT_RUN)
    })
    it('the message of a Mac that never had the tools', () => {
      expect(made('echo "xcode-select: note: No developer tools were found, requesting install." >&2; exit 1', darwin)).toEqual(NOT_RUN)
    })
    it('together with EPIPE', () => {
      expect(made(XCRUN, darwin, MANY)).toEqual(NOT_RUN)
    })
    it('on Linux the same words mean nothing, and another warning on a Mac does not either', () => {
      expect(made(`cat >/dev/null; ${XCRUN}`, { platform: 'linux' })).toEqual(CLEAR)
      expect(made('cat >/dev/null; echo "warning: something else" >&2; exit 1', darwin)).toEqual(CLEAR)
    })
  })
})
