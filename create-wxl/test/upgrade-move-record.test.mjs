// T-0081 criterion 6: range.json of a run that is not crossing (bytes compared as
// `JSON.stringify(expected, null, 2) + '\n'`).

import { describe, it, expect } from 'vitest'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { NT, BASE_COMMIT, FIXED_COMMIT, recordFor, withMoveRun } from './helpers/move-fixtures.mjs'
import { verifyGit } from './helpers/real-git.mjs'

describe('U93: not a crossing run', () => {
  const cases = [
    ['(a) range.json absent, --from <BASE_COMMIT> -> {upstream: target} only', { argv: ['upgrade', '--from', BASE_COMMIT] }, undefined, '?? range.json\n'],
    ['(b) range.json {upstream} -> {upstream: target} only', { argv: ['upgrade'] }, recordFor(BASE_COMMIT), ' M range.json\n'],
  ]
  for (const [title, runOptions, rangeJson, porcelain] of cases) {
    it(title, async () => {
      const options = { range: NT, base: NT, target: NT }
      if (rangeJson !== undefined) options.rangeJson = rangeJson
      await withMoveRun(options, runOptions, async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        const bytes = await readFile(join(fixture.root, 'range.json'), 'utf8')
        expect(bytes).toBe(JSON.stringify(recordFor(FIXED_COMMIT, '3.1.0'), null, 2) + '\n')
        expect(Object.keys(JSON.parse(bytes))).toEqual(['upstream'])
        expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual([])
        expect(result.stdoutLines.filter((l) => l.startsWith('R4: run pnpm redirects:generate'))).toEqual([])
        const status = await verifyGit(['status', '--porcelain=v1', '--untracked-files=all'], { cwd: fixture.root, env: fixture.env })
        expect(status.stdout).toBe(porcelain)
      })
    })
  }
})
