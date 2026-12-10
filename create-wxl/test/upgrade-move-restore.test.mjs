// T-0081, area U: signals and restore around the move (U-§4 step 7, U123).

import { describe, it, expect, vi } from 'vitest'
import { EventEmitter } from 'node:events'
import { LB, NT, BASE_COMMIT, recordFor, withMoveRun, expectNW } from './helpers/move-fixtures.mjs'
import { makeSignalingCheckpoint } from './helpers/checkpoint-signal.mjs'
import { createSpawnGitRunner } from '../src/git-runner.mjs'
import { recordingFs } from './helpers/fs-recorder.mjs'
import { writeFile } from 'node:fs/promises'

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
