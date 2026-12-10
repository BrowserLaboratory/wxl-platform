// T-0081 criterion 5: the merge in a crossing run reads B' (B moved to the new layout). Every
// case asserts HEAD and the index unchanged.

import { describe, it, expect } from 'vitest'
import { readFile, lstat, readdir, chmod } from 'node:fs/promises'
import { join } from 'node:path'
import { LB, NT, BASE_COMMIT, recordFor, withMoveRun, buildMoveFixture, runMoveUpgrade, captureBefore, cleanupMoveFixture } from './helpers/move-fixtures.mjs'
import { skipModes } from './helpers/snapshot.mjs'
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

// Wave 4: the teacher's own range is moved (step 8a) and written in step 9.
const rootVerify = (fixture, args) => verifyGit(args, { cwd: fixture.root, env: fixture.env })
const exists = (path) => lstat(path).then(() => true, () => false)

describe('U71: teacher legacy, B legacy, T new, upstream page untouched', () => {
  it('U71: LR, LB, NT -> platform/en/guide/a.md equals t; R2 counts 0', async () => {
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), 'utf8')).toBe(NT['platform/en/guide/a.md'])
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

describe('U70: the teacher own legacy page', () => {
  it('U70 (1): LR plus platform/guide/mine.md -> moved, source gone, listed in R6', async () => {
    const range = { ...LB, 'platform/guide/mine.md': '# Mine\n' }
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'mine.md'), 'utf8')).toBe('# Mine\n')
      await expect(lstat(join(fixture.root, 'platform', 'guide', 'mine.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      const status = (await rootVerify(fixture, ['status', '--short', '--untracked-files=all'])).stdout.split('\n')
      expect(status).toContain(' D platform/guide/mine.md')
      expect(status).toContain('?? platform/en/guide/mine.md')
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect(result.stdoutLines).toContain('R6: "platform/guide/mine.md" -> "platform/en/guide/mine.md"')
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

describe('U83: emptied folders stay (D103)', () => {
  it("U83: U1's run leaves platform/guide/ in place, empty", async () => {
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readdir(join(fixture.root, 'platform', 'guide'))).toEqual([])
      for (const mode of ['normal', 'all']) {
        const status = await rootVerify(fixture, ['status', '--porcelain=v1', `--untracked-files=${mode}`])
        const underGuide = status.stdout.split('\n').filter((l) => l.includes('platform/guide'))
        expect(underGuide).toEqual([' D platform/guide/a.md'])
        expect(status.stdout.split('\n')).not.toContain('?? platform/guide/')
      }
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

describe('U73: the teacher edited a moved page', () => {
  it("U73 (1): the teacher's line 1 edit is kept at the destination; R2 counts 0", async () => {
    const teacher = '# A\n\nline 1 (teacher)\nline 2\nline 3\nline 4\nline 5\n'
    const range = { ...LB, 'platform/guide/a.md': teacher }
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), 'utf8')).toBe(teacher)
      await expect(lstat(join(fixture.root, 'platform', 'guide', 'a.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

describe('U149: the teacher own challenge, both briefs carrying declarations (C-5)', () => {
  it('U149: own challenge mine -> move, declare and strip are written in step 9', async () => {
    const range = {
      ...LB,
      'platform/challenge/mine/index.md': '---\ntitle: Mine\nlayout: challenge\nnumber: 9\nbackend: flask\n---\n\n# Mine\n\nbody\n',
      'platform/zh-TW/challenge/mine/index.md': '---\ntitle: 我的\nlayout: challenge\nnumber: 9\nbackend: flask\n---\n\n# 我的\n\n內文\n',
    }
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      const read = (...p) => readFile(join(fixture.root, ...p), 'utf8')
      expect(await read('platform', 'en', 'challenge', 'mine', 'index.md')).toBe('---\ntitle: Mine\nlayout: challenge\n---\n\n# Mine\n\nbody\n')
      expect(await read('platform', 'challenge', 'mine', 'challenge.yaml')).toBe('number: 9\nbackend: flask\n')
      const zh = await read('platform', 'zh-TW', 'challenge', 'mine', 'index.md')
      expect(zh).toBe('---\ntitle: 我的\nlayout: challenge\n---\n\n# 我的\n\n內文\n')
      expect(zh).not.toContain('number:')
      expect(zh).not.toContain('backend:')
      const status = (await rootVerify(fixture, ['status', '--short', '--untracked-files=all'])).stdout.split('\n')
      expect(status).toContain(' M platform/zh-TW/challenge/mine/index.md')
      expect(result.stdoutLines).toContain('R6: "platform/zh-TW/challenge/mine/index.md" (declaration removed)')
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

const T72 = '# A\n\nline 1\nline 2\nline 3 (upstream)\nline 4\nline 5\n'
const NT72 = { ...NT, 'platform/en/guide/a.md': T72 }

describe('U72: upstream page untouched in b-prime, t differs (0006 M5 at the destination)', () => {
  it('U72: T changes line 3 of platform/en/guide/a.md -> destination = t; R2 updated 1', async () => {
    await withMoveRun({ range: LB, base: LB, target: NT72, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), 'utf8')).toBe(T72)
      await expect(lstat(join(fixture.root, 'platform', 'guide', 'a.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 1 added 0 deleted 0')
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

describe('U102: R2 excludes moves', () => {
  it('U102: 12 moves and one M5 -> R2 updated 1 added 0 deleted 0, no R2 path line', async () => {
    const own = {}
    for (let i = 1; i <= 9; i++) own[`platform/own/p${i}.md`] = `# P${i}\n`
    await withMoveRun({ range: { ...LB, ...own }, base: LB, target: NT72, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdoutLines).toContain('R2: updated 1 added 0 deleted 0')
      expect(result.stdoutLines.filter((l) => /^R2: "/.test(l))).toEqual([])
      expect(result.stdoutLines.filter((l) => /^R6: "[^"]*" -> "[^"]*"$/.test(l))).toHaveLength(12)
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

// U32 (D102): modes. Skipped where the file system keeps no modes (Windows) or root ignores them.
describe.skipIf(skipModes)('U32: modes (skipped on win32 and as root: no per-file modes there)', () => {
  async function withModes(target, check) {
    const oldUmask = process.umask(0o022)
    const fixture = await buildMoveFixture({ range: LB, base: LB, target, rangeJson: recordFor(BASE_COMMIT) })
    let tmpRoot
    try {
      await chmod(join(fixture.root, 'platform', 'guide', 'a.md'), 0o755)
      await chmod(join(fixture.root, 'platform', 'index.md'), 0o644)
      await fixture.commit('modes')
      await chmod(join(fixture.root, 'platform', 'zh-TW', 'challenge', 's1', 'index.md'), 0o600)
      const before = await captureBefore(fixture)
      const result = await runMoveUpgrade(fixture)
      tmpRoot = result.tmpRoot
      await check(fixture, result, before)
    } finally {
      process.umask(oldUmask)
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  }
  const modeOf = async (fixture, ...p) => (await lstat(join(fixture.root, ...p))).mode & 0o777

  it("U32 (1): a moved file takes its source's mode; challenge.yaml is a plain new file; the stripped brief keeps 0600", async () => {
    await withModes(NT, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await modeOf(fixture, 'platform', 'en', 'index.md')).toBe(0o644)
      expect(await modeOf(fixture, 'platform', 'en', 'guide', 'a.md')).toBe(0o755)
      expect(await modeOf(fixture, 'platform', 'challenge', 's1', 'challenge.yaml')).toBe(0o644)
      expect(await modeOf(fixture, 'platform', 'zh-TW', 'challenge', 's1', 'index.md')).toBe(0o600)
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })

  it("U32 (2): T changes platform/en/guide/a.md (T's file 0644) -> the destination is still 0755", async () => {
    await withModes(NT72, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), 'utf8')).toBe(T72)
      expect(await modeOf(fixture, 'platform', 'en', 'guide', 'a.md')).toBe(0o755)
      expect(await modeOf(fixture, 'platform', 'zh-TW', 'challenge', 's1', 'index.md')).toBe(0o600)
    })
  })
})
