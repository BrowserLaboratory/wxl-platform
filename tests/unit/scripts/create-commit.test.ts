import { afterEach, describe, expect, it } from 'vitest'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { run } from '../../../scripts/create-challenge'
import { askGit } from '../../../scripts/ask-git'
import { buildFirstCommitFixture, buildFixture, commit, git, removeRepo, type Repo } from '../../__helpers__/preCommitRepo'

// 0012 V13: a challenge just created is accepted by the first `git commit`, through this checkout's real
// hook. keygen is not run: its product is not committed, and the real one is stage 8's.

const repos: Repo[] = []
const dirs: string[] = []
const savedXdg = process.env.XDG_CONFIG_HOME
afterEach(() => {
  for (const repo of repos.splice(0)) removeRepo(repo)
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
  if (savedXdg === undefined) delete process.env.XDG_CONFIG_HOME
  else process.env.XDG_CONFIG_HOME = savedXdg
})

/** Creates `fresh` in `repo`; git is asked in the fixture's environment, never in this machine's. */
function create(repo: Repo, backend: string): { status: number; err: string } {
  let err = ''
  const status = run(['--name', 'fresh', '--backend', backend], {
    root: repo.dir,
    runKeygen: () => ({ ok: true, output: '' }),
    git: (root, paths) => askGit(root, paths, { env: repo.env }),
    stdout: () => {},
    stderr: (text) => { err += text },
  })
  return { status, err }
}

function expectCommitted(repo: Repo, backend: string): void {
  repos.push(repo)
  expect(create(repo, backend)).toEqual({ status: 0, err: '' })
  git(repo, ['add', '-A'])
  const done = commit(repo, ['-m', 'a new challenge'])
  expect(done.stderr).toContain('[pre-commit] ✓ fresh\n')
  expect(done.stderr).not.toContain('hint:')
  expect(done.status).toBe(0)
  const app = backend === 'php' ? 'index.php' : 'app.py'
  const files = git(repo, ['ls-tree', '-r', '--name-only', 'HEAD']).split('\n')
  for (const file of ['challenge.yaml', `src/${app}`, 'src/flag.txt']) expect(files).toContain(`platform/challenge/fresh/${file}`)
  expect(files).toContain(`platform/${repo.primary}/challenge/fresh/index.md`)
}

describe.skipIf(process.platform === 'win32')('0012 V13: create:challenge, git add, git commit', () => {
  it.each(['flask', 'fastapi', 'php'])('%s, in a range with commits', (backend) => {
    expectCommitted(buildFixture('zh-TW'), backend)
  }, 60_000)

  it.each(['flask', 'fastapi', 'php'])('%s, as the first commit of the repository', (backend) => {
    expectCommitted(buildFirstCommitFixture(), backend)
  }, 60_000)

  // Holds the isolation of this file: without `git` injected above, this machine's configuration would answer.
  it('the same on a machine whose own git configuration ignores flag.txt', () => {
    const xdg = mkdtempSync(join(tmpdir(), 'wxl-xdg-'))
    dirs.push(xdg)
    mkdirSync(join(xdg, 'git'))
    writeFileSync(join(xdg, 'git/ignore'), 'flag.txt\n')
    process.env.XDG_CONFIG_HOME = xdg
    expectCommitted(buildFixture('en'), 'flask')
  }, 60_000)
})
