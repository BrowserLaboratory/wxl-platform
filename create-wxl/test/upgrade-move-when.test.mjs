import { describe, it, expect } from 'vitest'
import { readFile, symlink } from 'node:fs/promises'
import * as fsp from 'node:fs/promises'
import { join } from 'node:path'
import { planLayoutMove } from '../src/layout-move.mjs'
import {
  LB,
  NT,
  EN3,
  BASE_COMMIT,
  FIXED_COMMIT,
  recordFor,
  buildMoveFixture,
  runMoveUpgrade,
  captureBefore,
  expectNW,
  cleanupMoveFixture,
} from './helpers/move-fixtures.mjs'
import { verifyGit } from './helpers/real-git.mjs'
import { recordingFs } from './helpers/fs-recorder.mjs'

describe('fixtures guard (no row)', () => {
  it("planLayoutMove(LB)'s ops applied to LB give NT's platform/ files byte for byte", () => {
    const files = Object.entries(LB).map(([path, text]) => ({
      path,
      bytes: Buffer.from(text, 'utf8'),
      mode: 0o100644,
    }))
    const result = planLayoutMove({ files })
    expect(result.failures).toBeUndefined()
    expect(result.legacy).toBe(true)
    expect(result.mismatches).toEqual([])

    const tree = new Map(files.map((f) => [f.path, f.bytes]))
    for (const op of result.ops) if (op.kind === 'move') tree.delete(op.from)
    for (const op of result.ops) {
      if (op.kind === 'move' || op.kind === 'declare') tree.set(op.to, op.content)
      if (op.kind === 'strip') tree.set(op.path, op.content)
    }

    expect([...tree.keys()].sort()).toEqual([
      'platform/challenge/s1/challenge.yaml',
      'platform/challenge/s1/src/app.py',
      'platform/en/challenge/s1/index.md',
      'platform/en/guide/a.md',
      'platform/en/index.md',
      'platform/zh-TW/challenge/s1/index.md',
    ])
    for (const [path, text] of Object.entries(NT)) {
      expect(tree.get(path), path).toEqual(Buffer.from(text, 'utf8'))
    }

    expect(EN3).toEqual([
      'platform/en/challenge/s1/index.md',
      'platform/en/guide/a.md',
      'platform/en/index.md',
    ])
    const enTos = result.ops
      .filter((op) => op.kind === 'move' && op.to.startsWith('platform/en/'))
      .map((op) => op.to)
      .sort()
    expect(EN3).toEqual(enTos)
    for (const op of result.ops.filter((o) => o.kind === 'move')) expect(op.mode).toBe(0o100644)
  })
})

/** Runs one upgrade against a fresh fixture and always cleans it up. `check(fixture, result, before)`
 * holds the case's assertions. */
async function withRun(fixtureOptions, runOptions, check) {
  const fixture = await buildMoveFixture(fixtureOptions)
  let tmpRoot
  try {
    const before = await captureBefore(fixture)
    const result = await runMoveUpgrade(fixture, runOptions)
    tmpRoot = result.tmpRoot
    await check(fixture, result, before)
  } finally {
    await cleanupMoveFixture(fixture, tmpRoot)
  }
}

async function expectLegacyPagesEqualLB(fixture) {
  for (const path of ['platform/index.md', 'platform/guide/a.md', 'platform/challenge/s1/index.md']) {
    expect(await readFile(join(fixture.root, ...path.split('/')), 'utf8'), path).toBe(LB[path])
  }
}

describe('U5/U6: UP-I01 at step 6 on a legacy range (D92)', () => {
  const upI01 = (commit) => `UP-I01: nothing to do; the range is already at version "3.1.0" (commit "${commit}").\n`

  it('U5: range.json version 3.1.0 = target version, commit BASE_COMMIT, no CREATE_WXL_COMMIT -> UP-I01, no download, nothing written', async () => {
    await withRun(
      { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT, '3.1.0') },
      {},
      async (fixture, result, before) => {
        expect(result.fetchArchive).not.toHaveBeenCalled()
        expect(result.stdout).toBe(upI01(BASE_COMMIT))
        expect(result.exitCode).toBe(0)
        await expectNW(before, fixture, result.tmpRoot)
        await expectLegacyPagesEqualLB(fixture)
      },
    )
  })

  it('U6 (range.json): upstream.commit = FIXED_COMMIT -> UP-I01, no download, nothing written', async () => {
    await withRun(
      { range: LB, base: LB, target: NT, rangeJson: recordFor(FIXED_COMMIT, '3.1.0') },
      {},
      async (fixture, result, before) => {
        expect(result.fetchArchive).not.toHaveBeenCalled()
        expect(result.stdout).toBe(upI01(FIXED_COMMIT))
        expect(result.exitCode).toBe(0)
        await expectNW(before, fixture, result.tmpRoot)
        await expectLegacyPagesEqualLB(fixture)
      },
    )
  })

  it('U6 (--from): LR without range.json, --from <FIXED_COMMIT> -> UP-I01, no download, nothing written', async () => {
    await withRun({ range: LB, base: LB, target: NT }, { argv: ['upgrade', '--from', FIXED_COMMIT] }, async (fixture, result, before) => {
      expect(result.fetchArchive).not.toHaveBeenCalled()
      expect(result.stdout).toBe(upI01(FIXED_COMMIT))
      expect(result.exitCode).toBe(0)
      await expectNW(before, fixture, result.tmpRoot)
      await expectLegacyPagesEqualLB(fixture)
    })
  })
})

describe('U7: step 7 repeated checks end the run before 7a', () => {
  const cases = [
    {
      version: '3.1.0',
      check(result) {
        expect(result.stdout).toBe(`UP-I01: nothing to do; the range is already at version "3.1.0" (commit "${BASE_COMMIT}").\n`)
        expect(result.exitCode).toBe(0)
      },
    },
    {
      version: '3.2.0',
      check(result) {
        expect(result.stderr).toContain(
          `UP-E07: the range's base version "3.2.0" is higher than the target version "3.1.0"; downgrading is not supported.`,
        )
        expect(result.exitCode).toBe(1)
      },
    },
    {
      version: '2.9.9',
      check(result) {
        expect(result.stderr.startsWith('UP-E10')).toBe(true)
        expect(result.exitCode).toBe(1)
      },
    },
  ]
  for (const { version, check } of cases) {
    it(`archive package.json version ${version}: ends at step 7's repeated checks, both archives downloaded, nothing written`, async () => {
      await withRun(
        { range: LB, base: LB, target: LB, basePackageVersion: version },
        { argv: ['upgrade', '--from', BASE_COMMIT] },
        async (fixture, result, before) => {
          check(result)
          expect(result.fetchArchive.mock.calls.length).toBe(2)
          await expectNW(before, fixture, result.tmpRoot)
          expect(result.stdout + result.stderr).not.toContain('UP-E14')
        },
      )
    })
  }
})

describe('U4: no move when the range, B and T are all in the new layout', () => {
  it('U4: B = T = range = NT -> no R6 line; R1-R5 as 0006 prints them', async () => {
    await withRun({ range: NT, base: NT, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdoutLines.some((l) => l.startsWith('R6:'))).toBe(false)
      const ids = result.stdoutLines.map((l) => /^(R\d):/.exec(l)?.[1]).filter((id) => id !== undefined)
      expect(ids.filter((id, i) => id !== ids[i - 1])).toEqual(['R1', 'R2', 'R4', 'R5'])
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      const status = await verifyGit(['status', '--porcelain'], { cwd: fixture.root, env: fixture.env })
      expect(status.stdout).toBe(' M range.json\n')
      expect(result.stderr).not.toContain('UP-E14')
    })
  })
})

describe('U13: pages are not the cause of UP-A12', () => {
  const VITEPRESS = {
    '.vitepress/config.mts': 'export default {}\n',
    '.vitepress/challenge/shortLink.ts': 'export const x = 1\n',
  }
  it('case 1: B = T = range = NT plus equal .vitepress files -> no R6 line, no UP-A12 on any R3 line', async () => {
    const tree = { ...NT, ...VITEPRESS }
    await withRun({ range: tree, base: tree, target: tree, rangeJson: recordFor(BASE_COMMIT) }, {}, async (_fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdoutLines.some((l) => l.startsWith('R6:'))).toBe(false)
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:') && l.includes('UP-A12'))).toEqual([])
    })
  })

  it("case 2: only T's .vitepress/config.mts differs -> exactly one UP-A12 line, still no R6 line", async () => {
    const tree = { ...NT, ...VITEPRESS }
    const target = { ...tree, '.vitepress/config.mts': 'export default { changed: true }\n' }
    await withRun({ range: tree, base: tree, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (_fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdoutLines.some((l) => l.startsWith('R6:'))).toBe(false)
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:') && l.includes('UP-A12')).length).toBe(1)
    })
  })
})

describe('U10: a legacy target stops at 7a (D100)', () => {
  const LEGACY_COMMIT = 'a'.repeat(40)
  const E14 =
    'UP-E14: the target cannot be moved to the locale-folder layout (target-layout): "platform/challenge/s1/index.md"; ' +
    'the target is in the old layout and this create-wxl upgrades only to the locale-folder layout. Unset CREATE_WXL_COMMIT.'
  const combos = [
    ['B legacy, teacher legacy', LB, LB],
    ['B legacy, teacher new', LB, NT],
    ['B new, teacher legacy', NT, LB],
    ['B new, teacher new', NT, NT],
  ]
  it.each(combos)('%s: one UP-E14 line, CW-W04 before it, exit 1, nothing written, no temporary directory', async (_name, base, range) => {
    await withRun(
      { range, base, target: LB, rangeJson: recordFor(BASE_COMMIT) },
      { env: { CREATE_WXL_COMMIT: LEGACY_COMMIT } },
      async (fixture, result, before) => {
        const e14Lines = result.stderrLines.filter((l) => l.startsWith('UP-E14'))
        expect(e14Lines).toEqual([E14])
        const warnAt = result.stderrLines.findIndex((l) => l.startsWith('CW-W04'))
        expect(warnAt).toBeGreaterThanOrEqual(0)
        expect(warnAt).toBeLessThan(result.stderrLines.indexOf(E14))
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })
})

describe('U110/U111: anchors in a crossing run (D107)', () => {
  const VITEPRESS = {
    '.vitepress/config.mts': 'export default {}\n',
    '.vitepress/challenge/shortLink.ts': 'export const x = 1\n',
  }
  const CROSSING_LINE =
    'R4: this upgrade moved the range to the locale-folder layout, so UP-A12 is expected: rerun pnpm fork:init as it says'

  it("U110: U1's run with T's .vitepress/config.mts differing from B's -> exactly one UP-A12 line, last in R3; R4 holds the crossing line", async () => {
    const target = { ...NT, ...VITEPRESS, '.vitepress/config.mts': 'export default { changed: true }\n' }
    await withRun(
      { range: { ...LB, ...VITEPRESS }, base: { ...LB, ...VITEPRESS }, target, rangeJson: recordFor(BASE_COMMIT) },
      {},
      async (_fixture, result) => {
        expect(result.exitCode).toBe(0)
        const r3 = result.stdoutLines.filter((l) => l.startsWith('R3:'))
        const a12 = r3.filter((l) => l.includes('UP-A12'))
        expect(a12.length).toBe(1)
        expect(r3[r3.length - 1]).toBe(a12[0])
        const r4 = result.stdoutLines.filter((l) => l.startsWith('R4:'))
        expect(r4.filter((l) => l === CROSSING_LINE).length).toBe(1)
        const at = r4.indexOf(CROSSING_LINE)
        expect(at).toBeGreaterThan(
          r4.indexOf('R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items'),
        )
        expect(at).toBeLessThan(r4.indexOf('R4: build and test'))
      },
    )
  })

  it("U111: B = LB, T = NT (platform/en/index.md equal to B''s), every other anchor equal -> no UP-A12", async () => {
    await withRun(
      { range: { ...LB, ...VITEPRESS }, base: { ...LB, ...VITEPRESS }, target: { ...NT, ...VITEPRESS }, rangeJson: recordFor(BASE_COMMIT) },
      {},
      async (_fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(result.stdoutLines.filter((l) => l.includes('UP-A12'))).toEqual([])
        expect(result.stdoutLines).toContain(
          "R4: run pnpm redirects:generate, since _redirects follows the range's primary locale",
        )
      },
    )
  })
})

describe('U2: teacher new, B legacy, T new: only B is moved', () => {
  const targetRecord = recordFor(FIXED_COMMIT, '3.1.0')
  const COUNT_LINE = 'R6: moved to the locale-folder layout: 0 paths'

  async function expectOnlyRangeJsonChanged(fixture, result, expectedRecord, keys) {
    expect(result.exitCode).toBe(0)
    expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual([COUNT_LINE])
    const bytes = await readFile(join(fixture.root, 'range.json'), 'utf8')
    expect(bytes).toBe(JSON.stringify(expectedRecord, null, 2) + '\n')
    expect(Object.keys(JSON.parse(bytes))).toEqual(keys)
    const status = await verifyGit(['status', '--porcelain=v1', '--untracked-files=all'], { cwd: fixture.root, env: fixture.env })
    expect(status.stdout).toBe(' M range.json\n')
    expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
    expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])
    expect(result.stderr).not.toContain('UP-E14')
    expect(result.leftovers).toEqual([])
  }

  it('U2 (upstream only): R6 is exactly the count line with 0; range.json gains no primaryLocale; only range.json changes', async () => {
    await withRun({ range: NT, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      await expectOnlyRangeJsonChanged(fixture, result, targetRecord, ['upstream'])
    })
  })

  it('U2 (primaryLocale zh-TW recorded): R6 is exactly the count line with 0; primaryLocale stays zh-TW, last key', async () => {
    await withRun(
      { range: NT, base: LB, target: NT, rangeJson: { ...recordFor(BASE_COMMIT), primaryLocale: 'zh-TW' } },
      {},
      async (fixture, result) => {
        await expectOnlyRangeJsonChanged(fixture, result, { ...targetRecord, primaryLocale: 'zh-TW' }, ['upstream', 'primaryLocale'])
      },
    )
  })
})

describe('U1 / U104 (run half): teacher legacy, B legacy, T new -> both moved', () => {
  const R6_LINES = [
    'R6: moved to the locale-folder layout: 5 paths',
    'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
    'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)',
    'R6: "platform/guide/a.md" -> "platform/en/guide/a.md"',
    'R6: "platform/index.md" -> "platform/en/index.md"',
    'R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)',
    'R6: range.json records "primaryLocale": "en"',
  ]

  it('U1: LR, LB, NT -> both moved; R6 lists the five paths and the primary-locale line', async () => {
    await withRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result, before) => {
      expect(result.exitCode).toBe(0)
      for (const path of [...EN3, 'platform/challenge/s1/challenge.yaml']) {
        expect(await readFile(join(fixture.root, ...path.split('/')), 'utf8'), path).toBe(NT[path])
      }
      for (const path of ['platform/index.md', 'platform/guide/a.md', 'platform/challenge/s1/index.md']) {
        await expect(readFile(join(fixture.root, ...path.split('/')))).rejects.toMatchObject({ code: 'ENOENT' })
      }
      expect(await readFile(join(fixture.root, 'platform', 'challenge', 's1', 'src', 'app.py'), 'utf8')).toBe(LB['platform/challenge/s1/src/app.py'])
      expect(result.stdoutLines.slice(-7)).toEqual(R6_LINES)
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual(R6_LINES)
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
      expect((await verifyGit(['diff', '--cached', '--name-only'], { cwd: fixture.root, env: fixture.env })).stdout).toBe('')
      expect((await verifyGit(['rev-parse', 'HEAD'], { cwd: fixture.root, env: fixture.env })).stdout).toBe(before.head)
      expect(result.leftovers).toEqual([])
    })
  })
})

describe('U90 case 5 / U92 (fix round): a recorded primaryLocale is never overwritten (D105, B3)', () => {
  const targetUpstream = recordFor(FIXED_COMMIT, '3.1.0').upstream
  const CASES = [
    ['"zh-TW"', 'zh-TW'],
    ['null', null],
    ['"fr"', 'fr'],
    ['{}', {}],
  ]
  for (const [label, value] of CASES) {
    it(`U1's run with "primaryLocale": ${label} recorded -> value kept, key order kept, no R6 primary-locale line`, async () => {
      const rangeJson = { primaryLocale: value, upstream: recordFor(BASE_COMMIT).upstream }
      await withRun({ range: LB, base: LB, target: NT, rangeJson }, {}, async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        const bytes = await readFile(join(fixture.root, 'range.json'), 'utf8')
        expect(bytes).toBe(JSON.stringify({ primaryLocale: value, upstream: targetUpstream }, null, 2) + '\n')
        expect(Object.keys(JSON.parse(bytes))).toEqual(['primaryLocale', 'upstream'])
        expect(result.stdoutLines.filter((l) => l.startsWith('R6: range.json records'))).toEqual([])
        expect(result.stdoutLines.filter((l) => l.startsWith('R6:')).length).toBe(6)
      })
    })
  }
})

describe('8a (fix round): a range with no legacy page reads no page (U-§4 step 8 "if any", D139)', () => {
  // Needs a symbolic link: skipped on Windows.
  it.skipIf(process.platform === 'win32')('a new-layout range with a tracked dangling link platform/en/link.md -> exit 0, no readFile of any platform/ page, no R6 move line', async () => {
    const fixture = await buildMoveFixture({ range: NT, base: NT, target: NT, rangeJson: recordFor(BASE_COMMIT) })
    let tmpRoot
    try {
      await symlink('nowhere.md', join(fixture.root, 'platform', 'en', 'link.md'))
      await fixture.commit('a link page')
      const reads = []
      const { fs } = recordingFs({
        readFile: async (...args) => {
          reads.push(String(args[0]))
          return fsp.readFile(...args)
        },
      })
      const result = await runMoveUpgrade(fixture, { fs })
      tmpRoot = result.tmpRoot
      expect(result.exitCode).toBe(0)
      expect(result.stderr).not.toContain('CW-E14')
      expect(reads.filter((path) => path.startsWith(join(fixture.root, 'platform')))).toEqual([])
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual([]) // not crossing, no move: no R6 block (buildR6Lines)
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})

describe('U100: line order in a moved run', () => {
  it("U100: U1's run with one conflict -> ids in order R1, R2, R3, R4, R5, R6; the count equals the R6 path lines", async () => {
    const base = { ...LB, 'notes.txt': 'l1\nbase\nl3\n' }
    const range = { ...LB, 'notes.txt': 'l1\nteacher\nl3\n' }
    const target = { ...NT, 'notes.txt': 'l1\nupstream\nl3\n' }
    await withRun({ range, base, target, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      for (const line of result.stdoutLines) expect(line).toMatch(/^R[1-6]: /)
      const ids = result.stdoutLines.map((l) => l.slice(0, 2)).filter((id, i, all) => i === 0 || id !== all[i - 1])
      expect(ids).toEqual(['R1', 'R2', 'R3', 'R4', 'R5', 'R6'])
      const r3 = result.stdoutLines.filter((l) => l.startsWith('R3:'))
      expect(r3).toHaveLength(1)
      expect(r3[0]).toContain('UP-A1')
      expect(r3[0]).toContain('"notes.txt"')
      const r6 = result.stdoutLines.filter((l) => l.startsWith('R6:'))
      expect(r6[0]).toBe('R6: moved to the locale-folder layout: 5 paths')
      expect(r6.at(-1)).toBe('R6: range.json records "primaryLocale": "en"')
      expect(r6.length - 2).toBe(5)
    })
  })
})

describe('U8: the base form does not decide the move', () => {
  const T = recordFor(FIXED_COMMIT, '3.1.0').upstream
  const SEVEN = [
    'R6: moved to the locale-folder layout: 5 paths',
    'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
    'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)',
    'R6: "platform/guide/a.md" -> "platform/en/guide/a.md"',
    'R6: "platform/index.md" -> "platform/en/index.md"',
    'R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)',
    'R6: range.json records "primaryLocale": "en"',
  ]
  const cases = [
    ['(a) no range.json, --from 3.0.0', undefined, ['upgrade', '--from', '3.0.0']],
    ['(b) no range.json, --from <BASE_COMMIT>', undefined, ['upgrade', '--from', BASE_COMMIT]],
    ['(c) range.json names 3.0.0, no --from', recordFor(BASE_COMMIT), undefined],
  ]
  for (const [title, rangeJson, argv] of cases) {
    it(title, async () => {
      const options = { range: LB, base: LB, target: NT }
      if (rangeJson !== undefined) options.rangeJson = rangeJson
      await withRun(options, argv ? { argv } : {}, async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual(SEVEN)
        const text = await readFile(join(fixture.root, 'range.json'), 'utf8')
        expect(text).toBe(JSON.stringify({ upstream: T, primaryLocale: 'en' }, null, 2) + '\n')
        expect(Object.keys(JSON.parse(text))).toEqual(['upstream', 'primaryLocale'])
        expect(Object.keys(JSON.parse(text)).at(-1)).toBe('primaryLocale')
      })
    })
  }
})

describe('U3: teacher legacy (one stray page), B new, T new: not a crossing run', () => {
  it('the stray page moves; the zh-TW brief of a declared slug is untouched; no primaryLocale; no crossing R4 line', async () => {
    const BRIEF = '---\ntitle: 甲\nlayout: challenge\nnumber: 1\n---\n\n# 甲\n\n內文 1\n內文 2\n內文 3\n'
    const range = { ...NT, 'platform/guide/mine.md': '# Mine\n', 'platform/zh-TW/challenge/s1/index.md': BRIEF }
    await withRun({ range, base: NT, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(await readFile(join(fixture.root, 'platform', 'en', 'guide', 'mine.md'), 'utf8')).toBe('# Mine\n')
      await expect(readFile(join(fixture.root, 'platform', 'guide', 'mine.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual([
        'R6: moved to the locale-folder layout: 1 paths',
        'R6: "platform/guide/mine.md" -> "platform/en/guide/mine.md"',
      ])
      expect(result.stdoutLines.filter((l) => l.includes('(declaration)') || l.includes('(declaration removed)'))).toEqual([])
      expect(result.stdout + result.stderr).not.toContain('UP-E14')
      expect(result.stdoutLines.filter((l) => l.startsWith('R4: this upgrade moved'))).toEqual([])
      expect(result.stdoutLines.filter((l) => l.startsWith('R4: run pnpm redirects:generate'))).toEqual([])
      expect(await readFile(join(fixture.root, 'range.json'), 'utf8')).toBe(JSON.stringify(recordFor(FIXED_COMMIT, '3.1.0'), null, 2) + '\n')
      expect(await readFile(join(fixture.root, 'platform', 'zh-TW', 'challenge', 's1', 'index.md'), 'utf8')).toBe(BRIEF)
      const status = await verifyGit(['status', '--porcelain=v1', '--untracked-files=all'], { cwd: fixture.root, env: fixture.env })
      expect(status.stdout).toBe(' D platform/guide/mine.md\n M range.json\n?? platform/en/guide/mine.md\n')
    })
  })
})

const S2_LEGACY = '---\ntitle: S2\nlayout: challenge\nnumber: 2\nbackend: flask\n---\nbody\n'

describe('U9: a wrong --from naming a new-layout commit; the teacher wholly legacy', () => {
  it('the move op content stands over NT; no primaryLocale; no crossing R4 line', async () => {
    const range = { ...LB, 'platform/challenge/s2/index.md': S2_LEGACY }
    await withRun({ range, base: NT, target: NT }, { argv: ['upgrade', '--from', BASE_COMMIT] }, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual([
        'R6: moved to the locale-folder layout: 7 paths',
        'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
        'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)',
        'R6: "platform/challenge/s2/index.md" -> "platform/en/challenge/s2/index.md"',
        'R6: "platform/challenge/s2/index.md" -> "platform/challenge/s2/challenge.yaml" (declaration)',
        'R6: "platform/guide/a.md" -> "platform/en/guide/a.md"',
        'R6: "platform/index.md" -> "platform/en/index.md"',
        'R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)',
      ])
      expect(result.stdoutLines.filter((l) => l.startsWith('R4: this upgrade moved'))).toEqual([])
      expect(result.stdoutLines.filter((l) => l.startsWith('R4: run pnpm redirects:generate'))).toEqual([])
      expect(await readFile(join(fixture.root, 'range.json'), 'utf8')).toBe(JSON.stringify({ upstream: recordFor(FIXED_COMMIT, '3.1.0').upstream }, null, 2) + '\n')
      const read = (path) => readFile(join(fixture.root, ...path.split('/')), 'utf8')
      for (const path of [...EN3, 'platform/challenge/s1/challenge.yaml', 'platform/zh-TW/challenge/s1/index.md']) {
        expect(await read(path), path).toBe(NT[path])
      }
      expect(await read('platform/challenge/s2/challenge.yaml')).toBe('number: 2\nbackend: flask\n')
      expect(await read('platform/en/challenge/s2/index.md')).toBe('---\ntitle: S2\nlayout: challenge\n---\nbody\n')
      for (const path of ['platform/index.md', 'platform/guide/a.md', 'platform/challenge/s1/index.md', 'platform/challenge/s2/index.md']) {
        await expect(read(path)).rejects.toMatchObject({ code: 'ENOENT' })
      }
      await expect(read('platform/zh-TW/challenge/s2/index.md')).rejects.toMatchObject({ code: 'ENOENT' })
      expect(result.stdoutLines).toContain('R2: updated 0 added 0 deleted 0')
    })
  })
})

describe('U151: a new-layout range (P = zh-TW) with one stray legacy English brief', () => {
  it('the brief moves and declares; no strip line; no primaryLocale', async () => {
    await withRun({ range: { ...NT, 'platform/challenge/s2/index.md': S2_LEGACY }, base: NT, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual([
        'R6: moved to the locale-folder layout: 2 paths',
        'R6: "platform/challenge/s2/index.md" -> "platform/en/challenge/s2/index.md"',
        'R6: "platform/challenge/s2/index.md" -> "platform/challenge/s2/challenge.yaml" (declaration)',
      ])
      const read = (path) => readFile(join(fixture.root, ...path.split('/')), 'utf8')
      expect(await read('platform/challenge/s2/challenge.yaml')).toBe('number: 2\nbackend: flask\n')
      expect(await read('platform/en/challenge/s2/index.md')).toBe('---\ntitle: S2\nlayout: challenge\n---\nbody\n')
      await expect(read('platform/challenge/s2/index.md')).rejects.toMatchObject({ code: 'ENOENT' })
      expect(await read('range.json')).toBe(JSON.stringify(recordFor(FIXED_COMMIT, '3.1.0'), null, 2) + '\n')
      await expect(read('platform/zh-TW/challenge/s2/index.md')).rejects.toMatchObject({ code: 'ENOENT' })
      const status = await verifyGit(['status', '--porcelain=v1', '--untracked-files=all'], { cwd: fixture.root, env: fixture.env })
      expect(status.stdout).toBe(' D platform/challenge/s2/index.md\n M range.json\n?? platform/challenge/s2/challenge.yaml\n?? platform/en/challenge/s2/index.md\n')
    })
  })
})
