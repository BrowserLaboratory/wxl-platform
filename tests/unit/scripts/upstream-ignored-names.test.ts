/**
 * 0012 N14 and N15: the names upstream's own `.gitignore` takes from a challenge. Only upstream: a teacher may
 * change the file. The same behaviour runs everywhere on a fixture's rules in `create-challenge-run.test.ts`.
 * Runs on the Windows job as well, with git's own paths, so it holds no other case.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { copyFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { hasRootRangeJson, isGitWorkTree, readManifest, upstreamOnlySkipReason, upstreamOnlyTitle } from '../../__helpers__/upstreamDecision'
import { makeLab, type Lab } from '../../__helpers__/rangeGit'
import { run } from '../../../scripts/create-challenge'
import { askGit } from '../../../scripts/ask-git'

// These cases build repositories and start git many times; on GitHub's Windows runner single ones come near
// vitest's 5 s, and one went past it (T-0094; T-0082 did the same for create-wxl). A case that names a limit keeps it.
vi.setConfig({ testTimeout: 30_000 })

const REPO_ROOT = resolve(__dirname, '..', '..', '..')
const upstreamSkip = upstreamOnlySkipReason(
  process.env.GITHUB_REPOSITORY,
  readManifest(REPO_ROOT),
  isGitWorkTree(REPO_ROOT),
  hasRootRangeJson(REPO_ROOT),
)

describe.skipIf(upstreamSkip !== undefined)(upstreamOnlyTitle("a challenge named as upstream's .gitignore ignores", upstreamSkip), () => {
  let lab: Lab
  let root: string
  beforeEach(() => {
    lab = makeLab()
    root = lab.repository('range')
    copyFileSync(join(REPO_ROOT, '.gitignore'), join(root, '.gitignore'))
    lab.put({ 'range/platform/zh-TW/index.md': '# Home\n', 'range/platform/en/index.md': '# Home\n', 'range/platform/public/_redirects': '' })
  })
  afterEach(() => { lab.remove() })

  function create(name: string): { status: number; err: string } {
    let err = ''
    const status = run(['--name', name], {
      root, runKeygen: () => ({ ok: true, output: '' }), stdout: () => {}, stderr: (s) => { err += s },
      git: (r, paths) => askGit(r, paths, { env: lab.env }),
    })
    return { status, err }
  }

  it('N14: logs: the four files, with the rule and its line', () => {
    const { status, err } = create('logs')
    expect(err.split('\n')).toEqual([
      'Error: git ignores files this command would write, so they would never be committed:',
      '  platform/challenge/logs/challenge.yaml (.gitignore:26: logs/)',
      '  platform/challenge/logs/src/app.py (.gitignore:26: logs/)',
      '  platform/challenge/logs/src/flag.txt (.gitignore:26: logs/)',
      '  platform/zh-TW/challenge/logs/index.md (.gitignore:26: logs/)',
      'Change the rule, or, if it is about the name, choose another. Nothing was written.',
      '',
    ])
    expect(status).toBe(1)
    expect(existsSync(join(root, 'platform/challenge'))).toBe(false)
  })

  it.each(['audit-runs', 'coverage', 'graphify-out', 'logs', 'pkg', 'playwright-report', 'pyodide-cache', 'target', 'temp', 'test-results', 'tmp'])('N15: %s', (name) => {
    const { status, err } = create(name)
    expect(err).toMatch(new RegExp(`^Error: git ignores files .*\\n {2}platform/challenge/${name}/challenge\\.yaml \\(\\.gitignore:\\d+: ${name}/\\)\\n`))
    expect(status).toBe(1)
    expect(existsSync(join(root, 'platform/challenge'))).toBe(false)
  })
})
