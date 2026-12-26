// T-0081 criterion 6, and 0011 U2 (in place of U143) and U4: `range.json` (bytes compared as
// `JSON.stringify(expected, null, 2) + '\n'`).

import { describe, it, expect } from 'vitest'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import {
  LB,
  NT,
  BASE_COMMIT,
  FIXED_COMMIT,
  recordFor,
  withMoveRun,
  buildMoveFixture,
  runMoveUpgrade,
  captureBefore,
  expectNW,
  cleanupMoveFixture,
} from './helpers/move-fixtures.mjs'
import { verifyGit } from './helpers/real-git.mjs'
import { recordingFs } from './helpers/fs-recorder.mjs'
import { failAt, fsError } from './helpers/fail-at.mjs'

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

describe('U143, as 0011 U2 replaces it (D14): a record with only primaryLocale', () => {
  it('{"primaryLocale":"en"}, no --from -> UP-E04, exit 1, nothing written', async () => {
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: { primaryLocale: 'en' } }, {}, async (fixture, result, before) => {
      expect(result.stderr).toBe(
        'UP-E04: this range does not record which upstream version it came from (range.json is missing or has no "upstream"), and no --from was given; pass --from <version> or --from <commit>.\n',
      )
      expect(result.stdout).toBe('')
      expect(result.exitCode).toBe(1)
      await expectNW(before, fixture, result.tmpRoot)
      expect(result.fetchArchive).not.toHaveBeenCalled()
    })
  })
})

describe('0011 U4: --from supplies the upstream version a record does not hold', () => {
  it('{"primaryLocale":"en"}, --from 3.0.0 -> exit 0; upstream added first, primaryLocale unchanged', async () => {
    const options = { range: NT, base: NT, target: NT, rangeJson: { primaryLocale: 'en' } }
    await withMoveRun(options, { argv: ['upgrade', '--from', '3.0.0'] }, async (fixture, result) => {
      expect(result.stderr).toBe('')
      expect(result.exitCode).toBe(0)
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])
      const bytes = await readFile(join(fixture.root, 'range.json'), 'utf8')
      expect(bytes).toBe(JSON.stringify({ upstream: recordFor(FIXED_COMMIT, '3.1.0').upstream, primaryLocale: 'en' }, null, 2) + '\n')
      const status = await verifyGit(['status', '--porcelain=v1', '--untracked-files=all'], { cwd: fixture.root, env: fixture.env })
      expect(status.stdout).toBe(' M range.json\n')
    })
  })
})

describe('U94: a write failure leaves the record alone', () => {
  it('fs.rename fails on the 2nd write of step 9 -> UP-E09 naming it, restore commands, range.json bytes unchanged', async () => {
    const fixture = await buildMoveFixture({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) })
    let tmpRoot
    try {
      const dest = join(fixture.root, 'platform', 'en', 'challenge', 's1', 'index.md')
      const rename = failAt('rename', (_n, args) => (args[1] === dest ? fsError('EIO', 'EIO: i/o error') : null))
      const { fs, calls } = recordingFs({ rename })
      const rangeBefore = await readFile(join(fixture.root, 'range.json'))
      const result = await runMoveUpgrade(fixture, { fs })
      tmpRoot = result.tmpRoot
      const seen = calls.filter((c) => c.method === 'rename' && String(c.args[1]).startsWith(fixture.root)).map((c) => c.args[1])
      expect(seen).toEqual([join(fixture.root, 'platform', 'challenge', 's1', 'challenge.yaml'), dest])
      expect(result.exitCode).toBe(1)
      expect(result.stderr.startsWith('UP-E09: applying the plan failed at "platform/en/challenge/s1/index.md":')).toBe(true)
      expect(result.stderr.trimEnd().endsWith('Run git checkout -- . && git clean -fd to restore it to HEAD.')).toBe(true)
      expect((await readFile(join(fixture.root, 'range.json'))).equals(rangeBefore)).toBe(true)
      const stray = (names) => names.filter((n) => n.includes('.create-wxl-upgrade-tmp-'))
      expect(stray(await readdir(join(fixture.root, 'platform', 'en', 'challenge', 's1')))).toEqual([])
      expect(stray(await readdir(fixture.root))).toEqual([])
      expect(result.leftovers).toEqual([])
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})

describe("U90: U-§1's range.json table (crossing run moving LR)", () => {
  const T = recordFor(FIXED_COMMIT, '3.1.0').upstream
  const FROM = ['upgrade', '--from', BASE_COMMIT]
  const R6_RECORDS = ['R6: range.json records "primaryLocale": "en"']
  const cases = [
    ['(1) no range.json, --from <BASE_COMMIT>', undefined, FROM, { upstream: T, primaryLocale: 'en' }, R6_RECORDS],
    ['(2) {upstream}', recordFor(BASE_COMMIT), undefined, { upstream: T, primaryLocale: 'en' }, R6_RECORDS],
    ['(3) {upstream, x: 1}', { ...recordFor(BASE_COMMIT), x: 1 }, undefined, { upstream: T, x: 1, primaryLocale: 'en' }, R6_RECORDS],
    ['(4) {x: 1}, --from <BASE_COMMIT>', { x: 1 }, FROM, { upstream: T, x: 1, primaryLocale: 'en' }, R6_RECORDS],
    ['(5) primaryLocale "zh-TW" before upstream', { primaryLocale: 'zh-TW', upstream: recordFor(BASE_COMMIT).upstream }, undefined, { primaryLocale: 'zh-TW', upstream: T }, []],
    ['(6) {upstream, primaryLocale: 5}', { ...recordFor(BASE_COMMIT), primaryLocale: 5 }, undefined, { upstream: T, primaryLocale: 5 }, []],
  ]
  for (const [title, rangeJson, argv, expected, r6Records] of cases) {
    it(title, async () => {
      const options = { range: LB, base: LB, target: NT }
      if (rangeJson !== undefined) options.rangeJson = rangeJson
      await withMoveRun(options, argv ? { argv } : {}, async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        const text = await readFile(join(fixture.root, 'range.json'), 'utf8')
        expect(text).toBe(JSON.stringify(expected, null, 2) + '\n')
        expect(Object.keys(JSON.parse(text))).toEqual(Object.keys(expected))
        expect(result.stdoutLines.filter((l) => l.startsWith('R6: range.json records'))).toEqual(r6Records)
      })
    })
  }
})

describe('U91: __proto__', () => {
  it('raw {"__proto__":{"a":1},"upstream":{...}} -> __proto__ kept as an own key, primaryLocale appended after upstream', async () => {
    const T = recordFor(FIXED_COMMIT, '3.1.0').upstream
    const rangeJson = JSON.parse('{"__proto__":{"a":1},"upstream":' + JSON.stringify(recordFor(BASE_COMMIT).upstream) + '}')
    expect(Object.keys(rangeJson)).toEqual(['__proto__', 'upstream'])
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      const raw = await readFile(join(fixture.root, 'range.json'), 'utf8')
      expect([...raw.matchAll(/^ {2}"([^"]+)":/gm)].map((m) => m[1])).toEqual(['__proto__', 'upstream', 'primaryLocale'])
      const parsed = JSON.parse(raw)
      expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(true)
      expect(Object.keys(parsed)).toEqual(['__proto__', 'upstream', 'primaryLocale'])
      expect(Object.getOwnPropertyDescriptor(parsed, '__proto__').value).toEqual({ a: 1 })
      expect(parsed.primaryLocale).toBe('en')
      const expected = JSON.parse('{"__proto__":{"a":1},"upstream":' + JSON.stringify(T) + ',"primaryLocale":"en"}')
      expect(raw).toBe(JSON.stringify(expected, null, 2) + '\n')
    })
  })
})

describe('U92: an existing primaryLocale of any kind is kept', () => {
  const T = recordFor(FIXED_COMMIT, '3.1.0').upstream
  for (const [label, value] of [['null', null], ["'fr'", 'fr'], ['{}', {}]]) {
    it(`primaryLocale ${label} after upstream -> kept, no R6 primary-locale line`, async () => {
      await withMoveRun(
        { range: LB, base: LB, target: NT, rangeJson: { ...recordFor(BASE_COMMIT), primaryLocale: value } },
        {},
        async (fixture, result) => {
          expect(result.exitCode).toBe(0)
          const text = await readFile(join(fixture.root, 'range.json'), 'utf8')
          expect(text).toBe(JSON.stringify({ upstream: T, primaryLocale: value }, null, 2) + '\n')
          expect(Object.keys(JSON.parse(text))).toEqual(['upstream', 'primaryLocale'])
          expect(result.stdoutLines.filter((l) => l.startsWith('R6: range.json records'))).toEqual([])
          const r6 = result.stdoutLines.filter((l) => l.startsWith('R6:'))
          expect(r6[0]).toBe('R6: moved to the locale-folder layout: 5 paths')
          expect(r6).toHaveLength(6)
        },
      )
    })
  }
})

describe('U140: a kept zh-TW with an English-only own challenge', () => {
  it('range.json keeps zh-TW; no R3 line names mine; R6 lists the seven paths and no primary-locale line', async () => {
    const MINE = '---\ntitle: Mine\nlayout: challenge\nnumber: 9\nbackend: flask\n---\n\n# Mine\n\nbody\n'
    const T = recordFor(FIXED_COMMIT, '3.1.0').upstream
    await withMoveRun(
      {
        range: { ...LB, 'platform/challenge/mine/index.md': MINE },
        base: LB,
        target: NT,
        rangeJson: { primaryLocale: 'zh-TW', upstream: recordFor(BASE_COMMIT).upstream },
      },
      {},
      async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        const text = await readFile(join(fixture.root, 'range.json'), 'utf8')
        expect(text).toBe(JSON.stringify({ primaryLocale: 'zh-TW', upstream: T }, null, 2) + '\n')
        expect(result.stdoutLines.filter((l) => l.startsWith('R3:') && l.includes('mine'))).toEqual([])
        expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual([
          'R6: moved to the locale-folder layout: 7 paths',
          'R6: "platform/challenge/mine/index.md" -> "platform/en/challenge/mine/index.md"',
          'R6: "platform/challenge/mine/index.md" -> "platform/challenge/mine/challenge.yaml" (declaration)',
          'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
          'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)',
          'R6: "platform/guide/a.md" -> "platform/en/guide/a.md"',
          'R6: "platform/index.md" -> "platform/en/index.md"',
          'R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)',
        ])
        expect(await readFile(join(fixture.root, 'platform', 'en', 'challenge', 'mine', 'index.md'), 'utf8')).toBe(
          '---\ntitle: Mine\nlayout: challenge\n---\n\n# Mine\n\nbody\n',
        )
        await expect(readFile(join(fixture.root, 'platform', 'zh-TW', 'challenge', 'mine', 'index.md'))).rejects.toMatchObject({ code: 'ENOENT' })
      },
    )
  })
})
