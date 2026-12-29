/**
 * 0012 TB5, N23: the three commands that ask git, as commands, with nothing replaced. The range's root holds a
 * program called git and is first on PATH, and the repository names a file system monitor; both leave a trace.
 * A control shows, in the same fixture, that both do when git is started without the protection. Not on
 * Windows, where a made-up git cannot be a script (the plan's "Not verified on Windows").
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { WINDOWS, makeLab, type Lab } from '../../__helpers__/rangeGit'
import { findGit } from '../../../scripts/ask-git'

const REPO_ROOT = resolve(__dirname, '..', '..', '..')
const BRIEF = '---\ntitle: T\nlayout: challenge\n---\n\n# T\n'

describe.skipIf(WINDOWS)('the commands start git safely', () => {
  let lab: Lab
  let root: string
  let env: NodeJS.ProcessEnv
  const at = (name: string): string => join(lab.base, name)

  beforeAll(() => {
    lab = makeLab()
    root = lab.repository('range')
    const sound = findGit({ env: process.env, root })!
    cpSync(join(REPO_ROOT, 'package.json'), join(root, 'package.json'))
    cpSync(join(REPO_ROOT, 'scripts'), join(root, 'scripts'), { recursive: true })
    cpSync(join(REPO_ROOT, '.vitepress'), join(root, '.vitepress'), {
      recursive: true,
      filter: (src) => !['dist', 'cache', 'wasm'].includes(relative(join(REPO_ROOT, '.vitepress'), src).split(sep)[0]),
    })
    symlinkSync(join(REPO_ROOT, 'node_modules'), join(root, 'node_modules'))
    lab.put({
      // What each command asks about is ignored, so that each makes the second call as well.
      'range/.gitignore': 'logs/\nplatform/en/challenge/\n.env\n',
      'range/platform/zh-TW/index.md': '# Home\n',
      'range/platform/en/index.md': '# Home\n',
      'range/platform/public/_redirects': '',
      'range/platform/challenge/sample/challenge.yaml': 'number: 1\nbackend: flask\napp: app.py\n',
      'range/platform/challenge/sample/src/app.py': 'from flask import Flask\n',
      'range/platform/challenge/sample/src/flag.txt': 'FLAG{long_enough}',
      'range/platform/challenge/sample/src/.env': 'x',
      'range/platform/zh-TW/challenge/sample/index.md': BRIEF,
    })
    lab.git('range', 'add', 'platform')
    lab.script('range/git', `touch ${JSON.stringify(at('ran-git-of-the-range'))}; exit 1`)
    lab.script('monitor', `touch ${JSON.stringify(at('ran-monitor'))}`)
    lab.git('range', 'config', 'core.fsmonitor', at('monitor'))
    // The sound git, outside the range, which writes down how it was called.
    lab.script('bin/git', `printf '%s\\n' "$*" >> ${JSON.stringify(at('calls'))}; exec ${JSON.stringify(sound)} "$@"`)
    env = { ...lab.env, PATH: `${root}:${at('bin')}:/usr/bin:/bin`, NODE_NO_WARNINGS: '1' }
  })
  afterAll(() => { lab.remove() })
  beforeEach(() => {
    for (const trace of ['ran-git-of-the-range', 'ran-monitor', 'calls']) rmSync(at(trace), { force: true })
  })

  it('control: without the protection both leave their trace', () => {
    spawnSync('git', ['check-ignore', 'logs/x'], { cwd: root, env })
    expect(existsSync(at('ran-git-of-the-range'))).toBe(true)
    spawnSync(at('bin/git'), ['check-ignore', 'logs/x'], { cwd: root, env })
    expect(existsSync(at('ran-monitor'))).toBe(true)
  })

  it.each([
    ['create-challenge.ts', ['--name', 'logs'], 'stderr', 'platform/challenge/logs/challenge.yaml (.gitignore:1: logs/)'],
    ['create-translation.ts', ['--name', 'sample', '--locale', 'en'], 'stderr', 'platform/en/challenge/sample/index.md (.gitignore:2: platform/en/challenge/)'],
    ['challenge-validate.ts', ['sample'], 'stdout', 'git ignores platform/challenge/sample/src/.env (.gitignore:3: .env)'],
  ] as const)('%s: the answer is the sound git’s, no trace, and both calls carry the option', (script, argv, stream, text) => {
    const res = spawnSync(process.execPath, ['--experimental-strip-types', join(root, 'scripts', script), ...argv], {
      cwd: root, env, encoding: 'utf8', timeout: 30_000,
    })
    expect(res[stream]).toContain(text)
    expect(res.status).toBe(1)
    expect(existsSync(at('ran-git-of-the-range'))).toBe(false)
    expect(existsSync(at('ran-monitor'))).toBe(false)
    expect(readFileSync(at('calls'), 'utf8')).toBe(
      '-c core.fsmonitor=false check-ignore -v -z --stdin\n-c core.fsmonitor=false rev-parse --show-toplevel --git-common-dir\n')
  }, 40_000)
})
