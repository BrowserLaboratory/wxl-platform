// T-0081, area U: signals and restore around the move (U-§4 step 7, U123).

import { describe, it, expect, vi } from 'vitest'
import { EventEmitter } from 'node:events'
import {
  LB,
  NT,
  EN3,
  BASE_COMMIT,
  recordFor,
  archiveEntries,
  withMoveRun,
  expectNW,
  buildMoveFixture,
  runMoveUpgrade,
  cleanupMoveFixture,
} from './helpers/move-fixtures.mjs'
import { makeSignalingCheckpoint } from './helpers/checkpoint-signal.mjs'
import { createSpawnGitRunner } from '../src/git-runner.mjs'
import { recordingFs } from './helpers/fs-recorder.mjs'
import { writeFile, readFile, lstat, readdir, mkdir, unlink } from 'node:fs/promises'
import { join, basename } from 'node:path'
import { buildUpgradeFixtures } from './helpers/upgrade-fixtures.mjs'
import { snapshotTree } from './helpers/snapshot.mjs'
import { verifyGit } from './helpers/real-git.mjs'
import { runRestoreCommands, expectRestoreLine } from './helpers/restore.mjs'
import { failAt, fsError } from './helpers/fail-at.mjs'

const FROM_BASE = ['upgrade', '--from', BASE_COMMIT]
const slash = (p) => String(p).replace(/\\/g, '/')

describe('U123: signals before step 9 in a crossing run', () => {
  it("(1) SIGINT from makeSignalingCheckpoint(signals, 'step-8')", async () => {
    const signals = new EventEmitter()
    const checkpoint = makeSignalingCheckpoint(signals, 'step-8')
    await withMoveRun(
      { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) },
      { signals, checkpoint },
      async (fixture, result, before) => {
        expect(result.exitCode).toBe(130)
        await expectNW(before, fixture, result.tmpRoot)
        for (const id of ['UP-E09', 'UP-E11', 'UP-E14']) expect(result.stderr).not.toContain(id)
        const names = result.deps.checkpoint.mock.calls.map(([name]) => name)
        expect(names).toContain('step-8')
        expect(names).not.toContain('step-9')
        expect(result.stdout).toBe('')
      },
    )
  })

  it("(2) SIGINT raised during 7b, at the write of platform/en/only-b.md inside B's temporary directory", async () => {
    const signals = new EventEmitter()
    const runGit = vi.fn(createSpawnGitRunner())
    let gitCallsAtSignal
    const fs = (tmpRoot) =>
      recordingFs({
        writeFile: async (path, ...rest) => {
          const result = await writeFile(path, ...rest)
          const full = slash(path)
          if (full.startsWith(slash(tmpRoot)) && full.endsWith('/platform/en/only-b.md')) {
            gitCallsAtSignal = runGit.mock.calls.length
            signals.emit('SIGINT')
          }
          return result
        },
      }).fs
    await withMoveRun(
      { range: LB, base: { ...LB, 'platform/only-b.md': '# only B\n' }, target: NT },
      { argv: FROM_BASE, signals, runGit, fs },
      async (fixture, result, before) => {
        expect(result.exitCode).toBe(130)
        await expectNW(before, fixture, result.tmpRoot)
        for (const id of ['UP-E09', 'UP-E11', 'UP-E14']) expect(result.stderr).not.toContain(id)
        expect(gitCallsAtSignal).toBeDefined()
        expect(runGit.mock.calls.length).toBe(gitCallsAtSignal)
        expect(result.deps.checkpoint.mock.calls.map(([name]) => name)).not.toContain('step-8')
      },
    )
  })
})

// Wave 10: R5's commands after a crossing run, and after a run stopped in step 9 (AC-52).
const ALL_BRANCHES = [
  'P2-both-absent',
  'P2-both-equal',
  'M4-both-absent',
  'M4-both-equal',
  'M5-updated',
  'M5-added',
  'M6',
  'M7',
  'M8',
  'M9',
  'M10',
  'M11',
  'M12-clean',
  'M12-conflict',
  'teacher-owned',
]
const T72 = '# A\n\nline 1\nline 2\nline 3 (upstream)\nline 4\nline 5\n'
const NT72 = { ...NT, 'platform/en/guide/a.md': T72 }
const git = (fixture, args) => verifyGit(args, { cwd: fixture.root, env: fixture.env })
const CHALLENGE_YAML = 'platform/challenge/s1/challenge.yaml'
const gone = (fixture, rel) =>
  lstat(join(fixture.root, ...rel.split('/'))).then(
    () => false,
    (err) => (err?.code === 'ENOENT' ? true : Promise.reject(err)),
  )

/** U85's construction: 0006 U17's fixture plus the legacy pages, LB archived as the base, NT72 as the target. */
async function buildU85Fixture() {
  const fixture = await buildUpgradeFixtures({ branches: ALL_BRANCHES, rangeJson: recordFor(BASE_COMMIT) })
  const range = { ...LB, 'platform/guide/mine.md': '# Mine\n' }
  for (const [path, content] of Object.entries(range)) {
    const full = join(fixture.root, ...path.split('/'))
    await mkdir(join(full, '..'), { recursive: true })
    await writeFile(full, content)
  }
  await fixture.commit('legacy pages')
  const addNew = (entries, tree) => {
    const have = new Set(entries.map((e) => e.path))
    for (const e of archiveEntries(tree)) if (!have.has(e.path)) entries.push(e)
  }
  addNew(fixture.baseEntries, LB)
  addNew(fixture.targetEntries, NT72)
  return fixture
}

async function captureHead(fixture) {
  const head = (await git(fixture, ['rev-parse', 'HEAD'])).stdout
  const tracked = (await git(fixture, ['ls-files'])).stdout.split('\n').filter(Boolean)
  const trackedBytes = {}
  for (const path of tracked) trackedBytes[path] = await readFile(join(fixture.root, ...path.split('/')))
  const ignored = (await git(fixture, ['ls-files', '--others', '--ignored', '--exclude-standard'])).stdout.split('\n').filter(Boolean)
  const ignoredBytes = {}
  for (const path of ignored) ignoredBytes[path] = await readFile(join(fixture.root, ...path.split('/')))
  const snap = await snapshotTree(fixture.root)
  const tree = Object.fromEntries(
    Object.entries(snap)
      .filter(([k]) => k !== '.' && k !== '.git' && !k.startsWith('.git/'))
      .map(([k, v]) => [k, { type: v.type, contentHash: v.contentHash }]),
  )
  return { head, tracked, trackedBytes, ignored, ignoredBytes, tree }
}

/** U120's check: R5's commands, each exit 0, give HEAD back. */
async function expectRestored(fixture, captured, gonePaths) {
  await runRestoreCommands({ cwd: fixture.root, env: fixture.env })
  expect((await git(fixture, ['status', '--porcelain=v1', '--untracked-files=all'])).stdout).toBe('')
  expect((await git(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(captured.head)
  for (const path of captured.tracked) {
    expect((await readFile(join(fixture.root, ...path.split('/')))).equals(captured.trackedBytes[path]), path).toBe(true)
  }
  const after = await captureHead(fixture)
  expect(after.tree).toEqual(captured.tree)
  expect(after.ignored).toEqual(captured.ignored)
  for (const path of captured.ignored) expect(after.ignoredBytes[path].equals(captured.ignoredBytes[path]), path).toBe(true)
  for (const rel of gonePaths) expect(await gone(fixture, rel), rel).toBe(true)
}

describe('U120: R5 commands after U85 run', () => {
  it('U120: git checkout -- . then git clean -fd, each exit 0, give HEAD back: porcelain empty, every file equals HEAD, ignored file byte-identical, no destination and no challenge.yaml left', async () => {
    const fixture = await buildU85Fixture()
    let tmpRoot
    try {
      const captured = await captureHead(fixture)
      const result = await runMoveUpgrade(fixture)
      tmpRoot = result.tmpRoot
      expect(result.exitCode).toBe(0)
      expect(result.stdout).toContain('R5: to undo the whole upgrade before making other changes, run git checkout -- . && git clean -fd')
      expect(result.stdout).toContain('R2: updated 3 added 1 deleted 1')
      const six = [
        CHALLENGE_YAML,
        'platform/en/challenge/s1/index.md',
        'platform/en/guide/a.md',
        'platform/en/index.md',
        'platform/en/guide/mine.md',
        'assets/new-file.txt',
      ]
      for (const rel of six) expect(await gone(fixture, rel), rel).toBe(false)
      await expectRestored(fixture, captured, [...six, 'platform/en'])
      expect(result.leftovers).toEqual([])
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})

const underRoot = (fixture, calls) =>
  calls.filter((c) => typeof c.args[0] === 'string' && slash(c.args[0]).startsWith(slash(fixture.root) + '/'))

describe('U121: the first destination write fails', () => {
  it('U121: fs.rename fails on the first write of step 9, after every from was unlinked -> UP-E09 naming platform/challenge/s1/challenge.yaml with the restore line, exit 1; then U120 check passes', async () => {
    const fixture = await buildMoveFixture({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) })
    let tmpRoot
    try {
      const dest = join(fixture.root, 'platform', 'challenge', 's1', 'challenge.yaml')
      const rename = failAt('rename', (_n, args) => (args[1] === dest ? fsError('EIO', 'EIO: i/o error') : null))
      const { fs, calls } = recordingFs({ rename })
      const captured = await captureHead(fixture)
      const zhBrief = join(fixture.root, 'platform', 'zh-TW', 'challenge', 's1', 'index.md')
      const zhBefore = await readFile(zhBrief)
      const rangeBefore = await readFile(join(fixture.root, 'range.json'))
      const result = await runMoveUpgrade(fixture, { fs })
      tmpRoot = result.tmpRoot

      // Every from is unlinked first (sorted); then exactly one destination is started: its parent
      // directory, its temporary file, the one rename (which fails) and the temporary file's unlink.
      const tmpName = (c) => basename(String(c.args[0])).startsWith('.create-wxl-upgrade-tmp-')
      const writes = underRoot(fixture, calls)
      expect(writes.map((c) => c.method)).toEqual(['unlink', 'unlink', 'unlink', 'mkdir', 'writeFile', 'rename', 'unlink'])
      expect(writes.slice(0, 3).map((c) => c.args[0])).toEqual([
        join(fixture.root, 'platform', 'challenge', 's1', 'index.md'),
        join(fixture.root, 'platform', 'guide', 'a.md'),
        join(fixture.root, 'platform', 'index.md'),
      ])
      expect(writes[3].args[0]).toBe(join(fixture.root, 'platform', 'challenge', 's1'))
      expect(tmpName(writes[4])).toBe(true)
      expect(writes[5].args[1]).toBe(dest)
      expect(writes[5].args[0]).toBe(writes[4].args[0])
      expect(writes[6].args[0]).toBe(writes[4].args[0])
      expect(result.exitCode).toBe(1)
      expect(result.stdout).toBe('')
      expect(result.stderrLines).toHaveLength(1)
      expect(result.stderr.startsWith('UP-E09: applying the plan failed at "platform/challenge/s1/challenge.yaml":')).toBe(true)
      expect(result.stderr).toContain('EIO: i/o error')
      expect(result.stderr.trimEnd().endsWith('Run git checkout -- . && git clean -fd to restore it to HEAD.')).toBe(true)
      expectRestoreLine(result.stderr)

      for (const rel of ['platform/challenge/s1/index.md', 'platform/guide/a.md', 'platform/index.md', CHALLENGE_YAML, ...EN3]) {
        expect(await gone(fixture, rel), rel).toBe(true)
      }
      expect((await readFile(zhBrief)).equals(zhBefore)).toBe(true)
      expect((await readFile(join(fixture.root, 'range.json'))).equals(rangeBefore)).toBe(true)
      const stray = (names) => names.filter((n) => n.includes('.create-wxl-upgrade-tmp-'))
      expect(stray(await readdir(join(fixture.root, 'platform', 'challenge', 's1')))).toEqual([])
      expect(stray(await readdir(fixture.root))).toEqual([])
      expect(result.leftovers).toEqual([])
      expect((await git(fixture, ['status', '--porcelain=v1', '--untracked-files=all'])).stdout).toBe(
        ' D platform/challenge/s1/index.md\n D platform/guide/a.md\n D platform/index.md\n',
      )
      await expectRestored(fixture, captured, [CHALLENGE_YAML, ...EN3, 'platform/en'])
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})

describe('U122: SIGTERM between deletions and writes', () => {
  it('U122: SIGTERM raised after the last unlink of step 9 -> UP-E09 with the signal, exit 130, no write started; then U120 check passes', async () => {
    const fixture = await buildMoveFixture({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) })
    let tmpRoot
    try {
      const signals = new EventEmitter()
      const last = join(fixture.root, 'platform', 'index.md')
      const { fs, calls } = recordingFs({
        unlink: async (path, ...rest) => {
          const result = await unlink(path, ...rest)
          if (path === last) signals.emit('SIGTERM')
          return result
        },
      })
      const captured = await captureHead(fixture)
      const rangeBefore = await readFile(join(fixture.root, 'range.json'))
      const result = await runMoveUpgrade(fixture, { fs, signals })
      tmpRoot = result.tmpRoot

      expect(result.stderr).toBe(
        'UP-E09: a signal ("SIGTERM") stopped the upgrade while applying the plan; the range may be partially changed. Run git checkout -- . && git clean -fd to restore it to HEAD.\n',
      )
      expect(result.exitCode).toBe(130)
      expect(result.stdout).toBe('')
      expect(underRoot(fixture, calls).map((c) => [c.method, c.args[0]])).toEqual([
        ['unlink', join(fixture.root, 'platform', 'challenge', 's1', 'index.md')],
        ['unlink', join(fixture.root, 'platform', 'guide', 'a.md')],
        ['unlink', last],
      ])
      for (const rel of ['platform/challenge/s1/index.md', 'platform/guide/a.md', 'platform/index.md', CHALLENGE_YAML, ...EN3]) {
        expect(await gone(fixture, rel), rel).toBe(true)
      }
      expect((await readFile(join(fixture.root, 'range.json'))).equals(rangeBefore)).toBe(true)
      expect(result.leftovers).toEqual([])
      await expectRestored(fixture, captured, [CHALLENGE_YAML, ...EN3, 'platform/en'])
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})
