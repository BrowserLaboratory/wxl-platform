import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { formatHuman, makeDefaultRunners, parseVerifyArgs, runVerify } from '../../../scripts/challenge-verify'
import { askGit } from '../../../scripts/ask-git'
import { buildFixture, cloneFixture, commit, git, read, removeRepo, write, type Fixture, type Repo } from '../../__helpers__/preCommitRepo'

// 0012 V9, V10: the gate and the hook print the same problems and hints for the same content. What is
// compared is what each prints: the gate's lines for people, and the hook's stderr in a real `git commit`.

const D = 'platform/challenge/door'
const repos: Repo[] = []
let base: Fixture
beforeAll(() => { base = buildFixture('en') })
afterAll(() => removeRepo(base))
afterEach(() => {
  for (const repo of repos.splice(0)) removeRepo(repo)
})
function fixture(files: Record<string, string> = {}): Repo {
  const repo = cloneFixture(base)
  repos.push(repo)
  for (const [path, content] of Object.entries(files)) write(repo, `${D}/${path}`, content)
  git(repo, ['add', '-A'])
  return repo
}

interface Said {
  status: number | null
  problems: string[]
  hints: string[]
}

/** L1 and L2 on what is on disk, with a keygen that only leaves its product. */
async function gate(repo: Repo): Promise<Said> {
  const product = 'platform/public/challenge/door/runtime.wasm'
  const spawn = (_cmd: string, args: string[]) => {
    if (args[0] === 'challenge:keygen') write(repo, product, 'wasm')
    return { status: 0, stdout: '', stderr: '' }
  }
  const runners = makeDefaultRunners({ projectRoot: repo.dir, spawn, git: (root, paths) => askGit(root, paths, { env: repo.env }) })
  const result = await runVerify(parseVerifyArgs(['door', '--layers', 'L1,L2']), runners)
  rmSync(join(repo.dir, 'platform/public/challenge'), { recursive: true, force: true })
  expect(result.results[0].status).toBe('pass')
  const lines = formatHuman(result)
  return { status: result.exitCode, problems: after(lines, '✗ L2 failed: analyze: '), hints: after(lines, '  hint: ') }
}

/** The hook, in a real commit of what is staged. */
function hook(repo: Repo): Said {
  const { status, stderr } = commit(repo, ['-m', 'change'])
  const lines = stderr.split('\n')
  expect(lines.filter((l) => l.startsWith('[pre-commit]') && l.includes('door'))).toEqual([`[pre-commit] ${status === 0 ? '✓' : '✗'} door`])
  return { status, problems: after(lines, '  - '), hints: after(lines, '  hint: ') }
}
const after = (lines: string[], start: string): string[] => lines.filter((l) => l.startsWith(start)).map((l) => l.slice(start.length))

const START = "app.run(host='0.0.0.0')\n"
const files = (said: Said): string[] => said.hints.map((hint) => hint.split(' mentions ')[0])

describe.skipIf(process.platform === 'win32')('0012 V9: the same content', () => {
  it.each([
    ['a problem and two hints, an excluded file beside them', { 'src/app.py': START, 'src/z.txt': 'localhost', 'src/notes.txt': 'localhost', 'src/.fsignore': 'notes.txt\n' }, 1, ['app.py', 'z.txt'], 1],
    ['hints alone', { 'src/b.txt': '127.0.0.1', 'src/Z.txt': 'localhost' }, 0, ['Z.txt', 'b.txt'], 0],
    ['nothing', { 'src/app.py': 'x = 1\n' }, 0, [], 0],
    ['a line feed and an escape character in the name of the app',
      { 'challenge.yaml': 'number: 2\nbackend: flask\napp: "a\\nb\\e.py"\n', 'src/a\nb\u001b.py': START }, 1, ['a\\nb\\u001b.py'], 1],
  ] as const)('%s', async (_label, content, problems, hints, status) => {
    const repo = fixture(content)
    const fromGate = await gate(repo)
    const fromHook = hook(repo)
    expect(fromHook).toEqual(fromGate)
    expect([fromGate.problems.length, files(fromGate), fromGate.status]).toEqual([problems, hints, status])
  }, 60_000)
})

describe.skipIf(process.platform === 'win32')('0012 V10: the gate judges the disk, the hook what is staged', () => {
  /** Stage `staged`, then put `disk` (null: no such file) in its place, and hold both answers and the bytes left behind. */
  async function apart(path: string, staged: string | null, disk: string | null, rest: Record<string, string> = {}): Promise<{ gate: Said; hook: Said }> {
    // Something of the challenge is staged in every case, so that the hook looks at it.
    const repo = fixture({ 'src/other.txt': 'x\n', ...rest, ...(staged === null ? {} : { [path]: staged }) })
    if (disk === null) rmSync(join(repo.dir, D, path))
    else write(repo, `${D}/${path}`, disk)
    const said = { gate: await gate(repo), hook: hook(repo) }
    expect(existsSync(join(repo.dir, D, path)) ? read(repo, `${D}/${path}`) : null).toBe(disk)
    return said
  }
  /** Both answers in full: the exit status, VA1 for a start in `app`, VA2 for the files named. */
  const says = (status: number, app: string | null, mentions: string[] = []): Said => ({
    status,
    problems: app === null ? [] : [
      `${app} line 1 calls app.run(…), which starts a server. A challenge runs inside the browser, where no server can start: ` +
      'if that line runs, the challenge does not. Remove the call, and the import of uvicorn if there is one.',
    ],
    hints: mentions.map((file) => `${file} mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; the app itself has no host to call.`),
  })

  it('a server start that is not staged, and one that only is', async () => {
    expect(await apart('src/app.py', 'x = 1\n', 'app.run()\n')).toEqual({ gate: says(1, 'app.py'), hook: says(0, null) })
    expect(await apart('src/app.py', 'app.run()\n', 'x = 1\n')).toEqual({ gate: says(0, null), hook: says(1, 'app.py') })
  }, 60_000)

  it('.fsignore: untracked, changed on disk either way', async () => {
    const rest = { 'src/notes.txt': 'localhost' }
    const seen = says(0, null, ['notes.txt'])
    const excluded = says(0, null)
    expect(await apart('src/.fsignore', null, 'notes.txt\n', rest)).toEqual({ gate: excluded, hook: seen })
    expect(await apart('src/.fsignore', '# nothing\n', 'notes.txt\n', rest)).toEqual({ gate: excluded, hook: seen })
    expect(await apart('src/.fsignore', 'notes.txt\n', '# nothing\n', rest)).toEqual({ gate: seen, hook: excluded })
  }, 60_000)

  it('challenge.yaml: the app it names', async () => {
    const yaml = (app: string): string => `number: 2\nbackend: flask\napp: ${app}\n`
    const said = await apart('challenge.yaml', yaml('app.py'), yaml('other.py'), { 'src/other.py': 'app.run()\n' })
    expect(said).toEqual({ gate: says(1, 'other.py'), hook: says(0, null) })
  }, 60_000)
})
