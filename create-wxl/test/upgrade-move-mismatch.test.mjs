// T-0081 criterion 3 (B = LB and T = NT unless stated): a mismatch found in B's own briefs is not
// reported.

import { describe, it, expect } from 'vitest'
import { LB, NT, BASE_COMMIT, recordFor, withMoveRun } from './helpers/move-fixtures.mjs'
import { planLayoutMove } from '../src/layout-move.mjs'

describe("U49: B's own mismatch is not reported", () => {
  it("U2's shape with B's zh-TW brief declaring tags: [ z ] -> no UP-A16 line", async () => {
    const zhBrief =
      '---\ntitle: 甲\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ z ]\n---\n' + '\n# 甲\n\n內文 1\n內文 2\n內文 3\n'
    const base = { ...LB, 'platform/zh-TW/challenge/s1/index.md': zhBrief }
    // Guard: B really holds a mismatch, so the absence below is not vacuous.
    const files = Object.entries(base).map(([path, text]) => ({ path, bytes: Buffer.from(text, 'utf8'), mode: 0o100644 }))
    const plan = planLayoutMove({ files })
    expect(plan.failures).toBeUndefined()
    expect(plan.mismatches).toEqual([
      { brief: 'platform/zh-TW/challenge/s1/index.md', key: 'tags', enValue: ['a', 'b'], value: ['z'] },
    ])

    await withMoveRun({ range: NT, base, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (_fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdout + result.stderr).not.toContain('UP-A16')
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual(['R6: moved to the locale-folder layout: 0 paths'])
    })
  })
})
