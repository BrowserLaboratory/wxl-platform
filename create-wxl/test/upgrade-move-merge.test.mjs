// T-0081 criterion 5: the merge in a crossing run reads B' (B moved to the new layout). Every
// case asserts HEAD and the index unchanged.

import { describe, it, expect } from 'vitest'
import { readFile, lstat, readdir, chmod, mkdir, writeFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { LB, NT, BASE_COMMIT, recordFor, archiveEntries, withMoveRun, buildMoveFixture, runMoveUpgrade, captureBefore, cleanupMoveFixture } from './helpers/move-fixtures.mjs'
import { skipModes } from './helpers/snapshot.mjs'
import { verifyGit } from './helpers/real-git.mjs'
import { buildUpgradeFixtures } from './helpers/upgrade-fixtures.mjs'
import { en } from '../src/messages.mjs'
import { jsonValue } from '../src/text.mjs'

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
    await withModes(NT72, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), 'utf8')).toBe(T72)
      expect(await modeOf(fixture, 'platform', 'en', 'guide', 'a.md')).toBe(0o755)
      expect(await modeOf(fixture, 'platform', 'zh-TW', 'challenge', 's1', 'index.md')).toBe(0o600)
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

// Wave 5: the merge table at a destination (D94).
const without = (tree, ...paths) => Object.fromEntries(Object.entries(tree).filter(([k]) => !paths.includes(k)))

describe('U76: upstream deleted a page, teacher untouched (0006 M6 at the destination)', () => {
  it('U76: T without platform/en/guide/a.md -> neither path exists; R2 deleted 1 naming the destination; R6 still lists the move', async () => {
    const target = without(NT, 'platform/en/guide/a.md')
    await withMoveRun({ range: LB, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      await expect(lstat(join(fixture.root, 'platform', 'guide', 'a.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      await expect(lstat(join(fixture.root, 'platform', 'en', 'guide', 'a.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 1')
      expect(result.stdoutLines.filter((l) => /^R2: "/.test(l))).toEqual(['R2: "platform/en/guide/a.md"'])
      expect(result.stdoutLines).toContain('R6: "platform/guide/a.md" -> "platform/en/guide/a.md"')
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])
      const status = (await rootVerify(fixture, ['status', '--short', '--untracked-files=all'])).stdout.split('\n')
      expect(status).toContain(' D platform/guide/a.md')
      expect(status.filter((l) => l.includes('platform/en/guide/a.md'))).toEqual([])
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

describe('M6 at a stripped brief (addition, D94)', () => {
  it('T without platform/zh-TW/challenge/s1/index.md, teacher untouched -> the brief is deleted, not rewritten', async () => {
    const target = without(NT, 'platform/zh-TW/challenge/s1/index.md')
    await withMoveRun({ range: LB, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      await expect(lstat(join(fixture.root, 'platform', 'zh-TW', 'challenge', 's1', 'index.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 1')
      expect(result.stdoutLines.filter((l) => /^R2: "/.test(l))).toEqual(['R2: "platform/zh-TW/challenge/s1/index.md"'])
      const status = (await rootVerify(fixture, ['status', '--short', '--untracked-files=all'])).stdout.split('\n')
      expect(status).toContain(' D platform/zh-TW/challenge/s1/index.md')
      expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
    })
  })
})

const GUIDE_DEST = ['platform', 'en', 'guide', 'a.md']
const GUIDE_SRC = ['platform', 'guide', 'a.md']
const readAt = (fixture, parts) => readFile(join(fixture.root, ...parts), 'utf8')
const r3Of = (result) => result.stdoutLines.filter((l) => l.startsWith('R3:'))
async function expectHeadAndIndex(fixture, before) {
  expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
  expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')
}

describe("U70 (2): upstream adds a page at the destination of a teacher-own legacy page (0006 M9)", () => {
  it('U70 (2): destination = the move op content, one UP-A4 line, R2 counts 0, R6 lists the move', async () => {
    const range = { ...LB, 'platform/guide/mine.md': '# Mine\n' }
    const target = { ...NT, 'platform/en/guide/mine.md': '# Upstream\n' }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readAt(fixture, ['platform', 'en', 'guide', 'mine.md'])).toBe('# Mine\n')
      await expect(lstat(join(fixture.root, 'platform', 'guide', 'mine.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(r3Of(result)).toEqual([
        'R3: UP-A4: upstream added a file where the range already has a different one; the range\'s own version was kept. "platform/en/guide/mine.md"',
      ])
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect(result.stdoutLines.filter((l) => /^R2: "/.test(l))).toEqual([])
      expect(result.stdoutLines).toContain('R6: "platform/guide/mine.md" -> "platform/en/guide/mine.md"')
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U73 (2): teacher and upstream made the same edit (0006 M4 at the destination)', () => {
  it('U73 (2): destination = that content; source gone; R2 0/0/0; no R3 line names the path', async () => {
    const same = '# A\n\nline 1\nline 2\nline 3 (same)\nline 4\nline 5\n'
    const range = { ...LB, 'platform/guide/a.md': same }
    const target = { ...NT, 'platform/en/guide/a.md': same }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readAt(fixture, GUIDE_DEST)).toBe('# A\n\nline 1\nline 2\nline 3 (same)\nline 4\nline 5\n')
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect(r3Of(result).filter((l) => l.includes('platform/en/guide/a.md'))).toEqual([])
      expect(r3Of(result).filter((l) => l.includes('platform/guide/a.md'))).toEqual([])
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U74: edits on different lines of a moved page (0006 M12 clean)', () => {
  it('U74: platform/challenges.md -> destination holds both changes; R2 updated 1; no UP-A1', async () => {
    const page = (imp, last) => `# Challenges\n\nimport ${imp}\n\nline A\nline B\n${last}\n`
    const base = { ...LB, 'platform/challenges.md': page('./shared/challenges.data.ts', 'line C') }
    const range = { ...LB, 'platform/challenges.md': page('./shared/challenges.data.ts', 'line C (teacher)') }
    const target = { ...NT, 'platform/en/challenges.md': page('../shared/challenges.data.ts', 'line C') }
    await withMoveRun({ range, base, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readAt(fixture, ['platform', 'en', 'challenges.md'])).toBe(
        '# Challenges\n\nimport ../shared/challenges.data.ts\n\nline A\nline B\nline C (teacher)\n',
      )
      await expect(lstat(join(fixture.root, 'platform', 'challenges.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 1 added 0 deleted 0')
      expect(result.stdoutLines.filter((l) => /\bUP-A1\b/.test(l))).toEqual([])
      expect(r3Of(result)).toEqual([])
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U75: overlapping edits; a binary page', () => {
  it('U75 (1): both sides change line 3 differently -> conflict markers with the three labels; UP-A1 names the destination', async () => {
    const range = { ...LB, 'platform/guide/a.md': '# A\n\nline 1\nline 2\nline 3 (teacher)\nline 4\nline 5\n' }
    const target = { ...NT, 'platform/en/guide/a.md': '# A\n\nline 1\nline 2\nline 3 (upstream)\nline 4\nline 5\n' }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      const text = await readAt(fixture, GUIDE_DEST)
      const lines = text.split('\n')
      for (const marker of ['<<<<<<< range', '||||||| 3.0.0', '=======', '>>>>>>> 3.1.0']) {
        expect(lines.filter((l) => l === marker)).toHaveLength(1)
      }
      expect(lines).toContain('line 3 (teacher)')
      expect(lines).toContain('line 3 (upstream)')
      expect(r3Of(result)).toEqual([
        'R3: UP-A1: a conflict was written, marked with three labels (range, the base version, the target version). "platform/en/guide/a.md"',
      ])
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
      await expectHeadAndIndex(fixture, before)
    })
  })

  it('U75 (2): the teacher page holds a NUL byte, T changes line 3 -> destination = the teacher bytes; one UP-A2 line naming the destination; source gone', async () => {
    const range = { ...LB, 'platform/guide/a.md': '# A\n\n\u0000bin\n' }
    const target = { ...NT, 'platform/en/guide/a.md': '# A\n\nline 1\nline 2\nline 3 (upstream)\nline 4\nline 5\n' }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, ...GUIDE_DEST))).toEqual(Buffer.from('# A\n\n\u0000bin\n'))
      expect(r3Of(result)).toEqual([
        'R3: UP-A2: a binary file changed on both sides; the range\'s own version was kept. "platform/en/guide/a.md"',
      ])
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U77: upstream deleted a page the teacher edited (0006 M8 at the destination)', () => {
  it('U77: destination = the teacher bytes; UP-A3 names the destination', async () => {
    const range = { ...LB, 'platform/guide/a.md': '# A\n\nline 1 (teacher)\nline 2\nline 3\nline 4\nline 5\n' }
    const target = without(NT, 'platform/en/guide/a.md')
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readAt(fixture, GUIDE_DEST)).toBe('# A\n\nline 1 (teacher)\nline 2\nline 3\nline 4\nline 5\n')
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(r3Of(result)).toEqual([
        'R3: UP-A3: upstream deleted a file the range changed; the range\'s own version was kept. "platform/en/guide/a.md"',
      ])
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect(result.stdoutLines.filter((l) => /^R2: "/.test(l))).toEqual([])
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U78: the teacher deleted a page upstream changed (0006 M7 at the destination)', () => {
  it('U78: destination absent; UP-A5 names the destination; no move op for the path', async () => {
    const range = without(LB, 'platform/guide/a.md')
    const target = { ...NT, 'platform/en/guide/a.md': '# A\n\nline 1\nline 2\nline 3 (upstream)\nline 4\nline 5\n' }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      await expect(lstat(join(fixture.root, ...GUIDE_DEST))).rejects.toMatchObject({ code: 'ENOENT' })
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(r3Of(result)).toEqual([
        'R3: UP-A5: the range deleted a file upstream changed; it stays deleted. "platform/en/guide/a.md"',
      ])
      const r6 = result.stdoutLines.filter((l) => l.startsWith('R6:'))
      expect(r6.filter((l) => l.includes('guide/a.md'))).toEqual([])
      expect(r6).toContain('R6: moved to the locale-folder layout: 4 paths')
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U79: challenge.yaml merges line by line', () => {
  it('U79: teacher tags [ a, c ], upstream adds hint: x first -> both in challenge.yaml; no UP-A1', async () => {
    const range = { ...LB, 'platform/challenge/s1/index.md': LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]', 'tags: [ a, c ]') }
    const target = { ...NT, 'platform/challenge/s1/challenge.yaml': 'hint: x\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n' }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readAt(fixture, ['platform', 'challenge', 's1', 'challenge.yaml'])).toBe('hint: x\nnumber: 1\nbackend: flask\ntags: [ a, c ]\n')
      expect(result.stdoutLines.filter((l) => /\bUP-A1\b/.test(l))).toEqual([])
      expect(result.stdoutLines).toContain('R2: updated 1 added 0 deleted 0')
      expect(result.stdoutLines).toContain('R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)')
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U80: a stripped zh-TW brief merges at its own path', () => {
  it('U80: teacher edits 內文 1, T edits 內文 3 -> both changes, no declaration key; R2 updated 1', async () => {
    const zh = 'platform/zh-TW/challenge/s1/index.md'
    const range = { ...LB, [zh]: LB[zh].replace('內文 1', '內文 1（老師）') }
    const target = { ...NT, [zh]: NT[zh].replace('內文 3', '內文 3（上游）') }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      const brief = await readAt(fixture, zh.split('/'))
      expect(brief).toBe('---\ntitle: 甲\nlayout: challenge\n---\n\n# 甲\n\n內文 1（老師）\n內文 2\n內文 3（上游）\n')
      for (const key of ['number:', 'backend:', 'tags:']) expect(brief).not.toContain(key)
      expect(result.stdoutLines).toContain('R2: updated 1 added 0 deleted 0')
      expect(result.stdoutLines.filter((l) => /\bUP-A1\b/.test(l))).toEqual([])
      const status = (await rootVerify(fixture, ['status', '--short', '--untracked-files=all'])).stdout.split('\n')
      expect(status).toContain(` M ${zh}`)
      expect(result.stdoutLines).toContain(`R6: "${zh}" (declaration removed)`)
      await expectHeadAndIndex(fixture, before)
    })
  })
})

describe('U82: a teacher ignored file under platform/en/', () => {
  it('U82: platform/en/notes.local stays byte-identical; the ignored list is the same before and after', async () => {
    const fixture = await buildMoveFixture({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) })
    let tmpRoot
    try {
      await mkdir(join(fixture.root, 'platform', 'en'), { recursive: true })
      await writeFile(join(fixture.root, 'platform', 'en', 'notes.local'), 'mine\n')
      const ignored = async () => (await rootVerify(fixture, ['ls-files', '--others', '--ignored', '--exclude-standard'])).stdout
      const ignoredBefore = await ignored()
      expect(ignoredBefore).toBe('platform/en/notes.local\nscratch.local\n')
      const before = await captureBefore(fixture)
      const result = await runMoveUpgrade(fixture)
      tmpRoot = result.tmpRoot
      expect(result.exitCode).toBe(0)
      expect(result.stderr).not.toContain('UP-E14')
      expect(await readAt(fixture, ['platform', 'en', 'notes.local'])).toBe('mine\n')
      expect(await ignored()).toBe(ignoredBefore)
      for (const path of ['platform/en/index.md', 'platform/en/guide/a.md', 'platform/en/challenge/s1/index.md']) {
        expect(await readAt(fixture, path.split('/'))).toBe(NT[path])
      }
      await expectHeadAndIndex(fixture, before)
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})

describe('U84: CRLF page against LF b-prime', () => {
  const crlf = LB['platform/guide/a.md'].replace(/\n/g, '\r\n')
  const range = { ...LB, 'platform/guide/a.md': crlf }
  it('U84 (1): T equal to B-prime -> P-2, the destination keeps the CRLF bytes', async () => {
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, ...GUIDE_DEST))).toEqual(Buffer.from(crlf))
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect(r3Of(result)).toEqual([])
      await expectHeadAndIndex(fixture, before)
    })
  })
  it('U84 (2): T changes one line -> 0006 M5, destination = t', async () => {
    const target = { ...NT, 'platform/en/guide/a.md': '# A\n\nline 1\nline 2\nline 3 (upstream)\nline 4\nline 5\n' }
    await withMoveRun({ range, base: LB, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      expect(await readAt(fixture, GUIDE_DEST)).toBe('# A\n\nline 1\nline 2\nline 3 (upstream)\nline 4\nline 5\n')
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 1 added 0 deleted 0')
      expect(r3Of(result)).toEqual([])
      await expectHeadAndIndex(fixture, before)
    })
  })
})

// U85: 0006 U17's fixture (ALL_BRANCHES as in upgrade-merge.test.mjs) with legacy pages added.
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
const readOptional = (path) => readFile(path).catch((err) => (err?.code === 'ENOENT' ? null : Promise.reject(err)))

describe('U85: 0006 U17 fixture with legacy pages', () => {
  it('U85: every 0006 branch ends as its row states, with the pages moved', async () => {
    const fixture = await buildUpgradeFixtures({ branches: ALL_BRANCHES, rangeJson: recordFor(BASE_COMMIT) })
    let tmpRoot
    try {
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

      const beforeHead = await verifyGit(['rev-parse', 'HEAD'], { cwd: fixture.root, env: fixture.env })
      const scratchBefore = await readFile(join(fixture.root, 'scratch.local'))
      const teacherOwnedPath = join(fixture.root, 'teacher-owned.txt')
      const teacherOwnedBefore = { content: await readFile(teacherOwnedPath), mtimeMs: (await stat(teacherOwnedPath)).mtimeMs }

      const result = await runMoveUpgrade(fixture)
      tmpRoot = result.tmpRoot
      const ioHelper = { stdoutText: result.stdout }
      expect(result.exitCode).toBe(0)

      // 0006 U17, verbatim.
      expect((await readFile(join(fixture.root, 'p2-shared.txt'))).toString()).toBe("teacher's own edit of shared text\n")
      expect(await readOptional(join(fixture.root, 'm4-was-deleted.txt'))).toBeNull()
      expect((await readFile(join(fixture.root, 'm4-equal-content.txt'))).toString()).toBe('identical content\n')
      expect((await readFile(join(fixture.root, 'README.md'))).toString()).toBe(
        '# wxl\n\nA pristine range fixture, updated by upstream.\n',
      )
      expect((await readFile(join(fixture.root, 'assets', 'new-file.txt'))).toString()).toBe('new upstream file\n')
      expect(await readOptional(join(fixture.root, 'm6-upstream-removed.txt'))).toBeNull()
      expect(await readOptional(join(fixture.root, 'm7-teacher-deleted.txt'))).toBeNull()
      expect((await readFile(join(fixture.root, 'm8-teacher-edited.txt'))).toString()).toBe("teacher's own change\n")
      expect((await readFile(join(fixture.root, 'm9-new-both-sides.txt'))).toString()).toBe('teacher added this\n')
      expect((await readFile(join(fixture.root, 'pnpm-lock.yaml'))).toString()).toBe('lockfile v1 target\n')
      expect(await readFile(join(fixture.root, 'm11-binary.bin'))).toEqual(Buffer.from([0, 1, 2, 3, 4, 0, 7]))
      expect((await readFile(join(fixture.root, 'm12-clean.txt'))).toString()).toBe('o-line1\nline2\nt-line3\nline4\nline5\n')
      expect((await readFile(join(fixture.root, 'm12-conflict.txt'))).toString()).toContain('<<<<<<<')
      expect(await readFile(teacherOwnedPath)).toEqual(teacherOwnedBefore.content)
      expect((await stat(teacherOwnedPath)).mtimeMs).toBe(teacherOwnedBefore.mtimeMs)

      // The plan's one change: the page at platform/en/guide/a.md is 0006 M5 (T72), so R2 says 3 updated.
      expect(ioHelper.stdoutText).toMatch(/^R2: updated 3 added 1 deleted 1$/m)
      const r3Lines = ioHelper.stdoutText.split('\n').filter((line) => line.startsWith('R3:'))
      expect(r3Lines.slice(0, 6)).toEqual([
        `R3: ${en['UP-A2']()} ${jsonValue('m11-binary.bin')}`,
        `R3: ${en['UP-A1']()} ${jsonValue('m12-conflict.txt')}`,
        `R3: ${en['UP-A5']()} ${jsonValue('m7-teacher-deleted.txt')}`,
        `R3: ${en['UP-A3']()} ${jsonValue('m8-teacher-edited.txt')}`,
        `R3: ${en['UP-A4']()} ${jsonValue('m9-new-both-sides.txt')}`,
        `R3: ${en['UP-A6']()} ${jsonValue('pnpm-lock.yaml')}`,
      ])
      expect(r3Lines.slice(6)).toEqual([`R3: ${en['UP-A12']()}`])

      const afterHead = await verifyGit(['rev-parse', 'HEAD'], { cwd: fixture.root, env: fixture.env })
      expect(afterHead.stdout).toBe(beforeHead.stdout)
      const diffCached = await verifyGit(['diff', '--cached', '--name-only'], { cwd: fixture.root, env: fixture.env })
      expect(diffCached.stdout).toBe('')
      expect(await readFile(join(fixture.root, 'scratch.local'))).toEqual(scratchBefore)
      expect(result.leftovers).toEqual([])

      // U70 (1), U71, U72.
      expect(await readAt(fixture, ['platform', 'en', 'guide', 'mine.md'])).toBe('# Mine\n')
      await expect(lstat(join(fixture.root, 'platform', 'guide', 'mine.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      const status = (await rootVerify(fixture, ['status', '--short', '--untracked-files=all'])).stdout.split('\n')
      expect(status).toContain(' D platform/guide/mine.md')
      expect(status).toContain('?? platform/en/guide/mine.md')
      expect(result.stdoutLines).toContain('R6: "platform/guide/mine.md" -> "platform/en/guide/mine.md"')
      expect(await readAt(fixture, ['platform', 'en', 'index.md'])).toBe(NT['platform/en/index.md'])
      expect(await readAt(fixture, ['platform', 'en', 'challenge', 's1', 'index.md'])).toBe(NT['platform/en/challenge/s1/index.md'])
      expect(await readAt(fixture, GUIDE_DEST)).toBe(T72)
      await expect(lstat(join(fixture.root, ...GUIDE_SRC))).rejects.toMatchObject({ code: 'ENOENT' })
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})
