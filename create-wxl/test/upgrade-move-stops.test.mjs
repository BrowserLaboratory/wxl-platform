// T-0081, area U: the stops of step 7's moves (U-§4 steps 7a and 7b), run through
// `run(['upgrade'], io, deps)`. Every expected line is a literal from U-§4's canonical sentences.

import { describe, it, expect } from 'vitest'
import { LB, NT, BASE_COMMIT, withMoveRun, expectNW } from './helpers/move-fixtures.mjs'
import { recordingFs } from './helpers/fs-recorder.mjs'
import { failAt, fsError } from './helpers/fail-at.mjs'
import { jsonValue } from '../src/text.mjs'

const BASE_REMEDY =
  '; the base comes from --from <commit> or a commit that is not a release. Name a release with --from <version> and run upgrade again.'
const FROM_BASE = ['upgrade', '--from', BASE_COMMIT]

const e14Lines = (result) => result.stderrLines.filter((l) => l.startsWith('UP-E14'))

describe('U60: content tokens on the base side, at step 7', () => {
  it('(1) an unsplittable English brief in B', async () => {
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    expect(brief).not.toBe(LB['platform/challenge/s1/index.md'])
    await withMoveRun(
      { range: LB, base: { ...LB, 'platform/challenge/s1/index.md': brief }, target: NT },
      { argv: FROM_BASE },
      async (fixture, result, before) => {
        expect(e14Lines(result)).toEqual([
          'UP-E14: the base pristine range cannot be moved to the locale-folder layout (frontmatter): "platform/challenge/s1/index.md"' +
            BASE_REMEDY,
        ])
        expect(result.stderr).not.toContain('the range cannot')
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })
  const BASE_HEAD = 'UP-E14: the base pristine range cannot be moved to the locale-folder layout'
  async function expectBaseStop(base, line) {
    await withMoveRun({ range: LB, base, target: NT }, { argv: FROM_BASE }, async (fixture, result, before) => {
      expect(e14Lines(result)).toEqual([line])
      expect(result.stderr).not.toContain('already exists')
      expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
      await expectNW(before, fixture, result.tmpRoot)
    })
  }

  it('(2) an orphan zh-TW brief x in B: the line equals U-§4\'s example', async () => {
    await expectBaseStop(
      { ...LB, 'platform/zh-TW/challenge/x/index.md': '---\ntitle: 乙\nlayout: challenge\n---\n\n# 乙\n' },
      `${BASE_HEAD} (orphan-brief): "platform/zh-TW/challenge/x/index.md"${BASE_REMEDY}`,
    )
  })

  it('(3) a single-file brief platform/challenge/x.md in B', async () => {
    await expectBaseStop(
      { ...LB, 'platform/challenge/x.md': '# X\n' },
      `${BASE_HEAD} (legacy-brief): "platform/challenge/x.md"${BASE_REMEDY}`,
    )
  })

  it('(4) both platform/x.md and platform/en/x.md in B: target-exists names the source and holds no "already exists"', async () => {
    const line = `${BASE_HEAD} (target-exists): "platform/x.md"${BASE_REMEDY}`
    await expectBaseStop({ ...LB, 'platform/x.md': '# X\n', 'platform/en/x.md': '# X en\n' }, line)
  })
})

describe('U60 (fix round): base-side lines are sorted and one per (path, token), D96 and E2', () => {
  const line = (token, path) => `${'UP-E14: the base pristine range cannot be moved to the locale-folder layout'} (${token}): "${path}"${BASE_REMEDY}`

  it('(6) one English brief with both destinations in B: one target-exists line, not two', async () => {
    await withMoveRun(
      {
        range: LB,
        base: { ...LB, 'platform/en/challenge/s1/index.md': '# en\n', 'platform/challenge/s1/challenge.yaml': 'number: 1\n' },
        target: NT,
      },
      { argv: FROM_BASE },
      async (fixture, result, before) => {
        expect(e14Lines(result)).toEqual([line('target-exists', 'platform/challenge/s1/index.md')])
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })

  it('(7) failures of three tokens at three paths print sorted by path', async () => {
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    await withMoveRun(
      {
        range: LB,
        base: {
          ...LB,
          'platform/challenge/s1/index.md': brief,
          'platform/challenge/x.md': '# X\n',
          'platform/a.md': '# A\n',
          'platform/en/a.md': '# A en\n',
        },
        target: NT,
      },
      { argv: FROM_BASE },
      async (fixture, result, before) => {
        expect(e14Lines(result)).toEqual([
          line('target-exists', 'platform/a.md'),
          line('frontmatter', 'platform/challenge/s1/index.md'),
          line('legacy-brief', 'platform/challenge/x.md'),
        ])
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })
})

describe("U60 case 5: 7b's own write failure", () => {
  const slash = (p) => String(p).replace(/\\/g, '/')

  it("(5) a write inside B's temporary directory fails -> CW-E09 naming it", async () => {
    let failedPath
    let recorded
    const fs = (tmpRoot) => {
      const { fs: wrapped, calls } = recordingFs({
        writeFile: failAt('writeFile', (_n, args) => {
          const full = slash(args[0])
          if (full.startsWith(slash(tmpRoot)) && full.endsWith('/platform/en/only-b.md')) {
            failedPath = args[0]
            return fsError('EACCES')
          }
          return null
        }),
      })
      recorded = calls
      return wrapped
    }
    await withMoveRun(
      { range: LB, base: { ...LB, 'platform/only-b.md': '# only B\n' }, target: NT },
      { argv: FROM_BASE, fs },
      async (fixture, result, before) => {
        expect(failedPath).toBeDefined()
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        expect(result.stderrLines[0].startsWith('CW-E09: a file-system error at "')).toBe(true)
        expect(result.stderrLines[0]).toContain(jsonValue(failedPath))
        expect(result.stderr).not.toContain('UP-E14')
        expect(result.stderr).not.toContain('UP-E11')
        await expectNW(before, fixture, result.tmpRoot)

        // step 7: the deletes come before the writes
        const baseTmp = slash(failedPath).slice(0, -'/platform/en/only-b.md'.length)
        const failingAt = recorded.findIndex((c) => c.method === 'writeFile' && c.args[0] === failedPath)
        const unlinkedBefore = recorded
          .slice(0, failingAt)
          .filter((c) => c.method === 'unlink')
          .map((c) => slash(c.args[0]))
        for (const rest of ['platform/only-b.md', 'platform/index.md', 'platform/guide/a.md', 'platform/challenge/s1/index.md']) {
          expect(unlinkedBefore, rest).toContain(`${baseTmp}/${rest}`)
        }
      },
    )
  })
})
