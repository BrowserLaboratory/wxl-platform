// T-0081 criterion 5: the merge in a crossing run reads B' (B moved to the new layout). Every
// case asserts HEAD and the index unchanged.

import { describe, it, expect } from 'vitest'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { LB, NT, BASE_COMMIT, recordFor, withMoveRun } from './helpers/move-fixtures.mjs'
import { verifyGit } from './helpers/real-git.mjs'

describe('U81: B legacy, teacher new', () => {
  it("the teacher's edit of line 1 and T's edit of line 5 in platform/en/guide/a.md both land; no UP-A1; R6 count line 0 paths", async () => {
    const range = { ...NT, 'platform/en/guide/a.md': '# A\n\nline 1 (teacher)\nline 2\nline 3\nline 4\nline 5\n' }
    const target = { ...NT, 'platform/en/guide/a.md': '# A\n\nline 1\nline 2\nline 3\nline 4\nline 5 (upstream)\n' }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), 'utf8')).toBe(
        '# A\n\nline 1 (teacher)\nline 2\nline 3\nline 4\nline 5 (upstream)\n',
      )
      expect(result.stdoutLines.filter((l) => /\bUP-A1\b/.test(l))).toEqual([])
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual(['R6: moved to the locale-folder layout: 0 paths'])
      expect(result.stdoutLines).toContain('R2: updated 1 added 0 deleted 0')
      expect((await verifyGit(['rev-parse', 'HEAD'], { cwd: fixture.root, env: fixture.env })).stdout).toBe(before.head)
      expect((await verifyGit(['diff', '--cached', '--name-only'], { cwd: fixture.root, env: fixture.env })).stdout).toBe('')
      const status = await verifyGit(['status', '--porcelain=v1', '--untracked-files=all'], { cwd: fixture.root, env: fixture.env })
      expect(status.stdout).toBe(' M platform/en/guide/a.md\n M range.json\n')
    })
  })
})
