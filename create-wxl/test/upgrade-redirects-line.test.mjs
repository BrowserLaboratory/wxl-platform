// 0011 U5-U8 (D13): report R4's line on `platform/public/_redirects`, printed when merge row M12
// handled that file in a run that is not crossing. The merge inputs are texts, not the generator's
// output: only the row they reach matters here. Every expected line is a literal copied from 0011's
// "Canonical strings", or from 0006 and 0010, their tickets included.

import { describe, it, expect } from 'vitest'
import { lstat, mkdir, readFile, symlink } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { LB, NT, BASE_COMMIT, recordFor, withMoveRun } from './helpers/move-fixtures.mjs'
import { verifyGit } from './helpers/real-git.mjs'

const P = 'platform/public/_redirects'
const HEAD_RULES = '# rules\n/c/001 /a/ 302\n/c/002 /b/ 302\n'
const SLUG_RULE = '\n/c/:slug /challenge/:slug/ 302\n'
const OLD_RULE = '\n/zh-TW/guide/* /guide/:splat 302\n'
const ADDED_UPSTREAM = '/c/003 /d/ 302\n'
const ADDED_IN_RANGE = '/zh-TW/mine/* /mine/:splat 302\n'

const RB = HEAD_RULES + SLUG_RULE + OLD_RULE
const RT = HEAD_RULES + ADDED_UPSTREAM + SLUG_RULE + OLD_RULE
/** Merges with RB and RT cleanly. */
const RO1 = RB + ADDED_IN_RANGE
/** Conflicts with RB and RT: the range changes rules 001 and 002 and drops the last one; upstream
 * inserts 003 right after 002. */
const RO2 = '# rules\n/c/001 /zh-TW/a/ 302\n/c/002 /zh-TW/b/ 302\n' + SLUG_RULE
const MERGED = RT + ADDED_IN_RANGE

const NEW = {
  en: 'R4: once every other conflict is resolved, run pnpm redirects:generate to settle platform/public/_redirects; it is a generated file, so do not merge it by hand',
  'zh-TW':
    'R4: 其他衝突都處理完之後，執行 pnpm redirects:generate 來處理 platform/public/_redirects；它是自動產生的檔案，請不要手動合併',
}
const R4 = {
  en: {
    status: 'R4: run git status and git diff',
    resolve: 'R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items',
    base:
      'R4: in a conflict block, the section after ||||||| is the text of the base version in R1; if that base is not the version the range came from, run the R5 commands first',
    install: 'R4: run pnpm install',
    build: 'R4: build and test',
    commit: 'R4: commit',
  },
  'zh-TW': {
    status: 'R4: 執行 git status 與 git diff',
    resolve: 'R4: 處理上面的衝突標記（搜尋 <<<<<<<）與其他注意項目',
    base: 'R4: 衝突區塊裡 ||||||| 之後的段落是 R1 所列 base 版本的內容；如果這個 base 不是靶場原本所依據的版本，請先執行 R5 的指令',
    install: 'R4: 執行 pnpm install',
    build: 'R4: build 並測試',
    commit: 'R4: commit',
  },
}
const LANGS = ['en', 'zh-TW']

const upgrade = (lang) => ({ argv: ['upgrade', '--lang', lang] })
const linesOf = (result, id) => result.stdoutLines.filter((line) => line.startsWith(id))
/** R3 as `[code, path]` pairs. */
const attentionOf = (result) => linesOf(result, 'R3:').map((line) => [/^R3: (UP-A\d+)/.exec(line)[1], JSON.parse(/ ("[^"]*")$/.exec(line)[1])])
const textAt = (fixture, path) => readFile(join(fixture.root, ...path.split('/')), 'utf8')

describe('U5: not crossing, a clean merge of _redirects', () => {
  it.each(LANGS)('%s: the line, once, between pnpm install and build and test', async (lang) => {
    const LOCK = 'pnpm-lock.yaml'
    await withMoveRun(
      {
        range: { ...NT, [P]: RO1, [LOCK]: 'v1\n' },
        base: { ...NT, [P]: RB, [LOCK]: 'v1\n' },
        target: { ...NT, [P]: RT, [LOCK]: 'v2\n' },
        rangeJson: recordFor(BASE_COMMIT),
      },
      upgrade(lang),
      async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(await textAt(fixture, P)).toBe(MERGED)
        expect(linesOf(result, 'R3:')).toEqual([])
        const { status, resolve, install, build, commit } = R4[lang]
        expect(linesOf(result, 'R4:')).toEqual([status, resolve, install, NEW[lang], build, commit])
      },
    )
  })

  it('a range that moves a stray page is still not crossing: the new line, not the crossing one', async () => {
    await withMoveRun(
      {
        range: { ...NT, [P]: RO1, 'platform/guide/mine.md': '# Mine\n' },
        base: { ...NT, [P]: RB },
        target: { ...NT, [P]: RT },
        rangeJson: recordFor(BASE_COMMIT),
      },
      upgrade('en'),
      async (_fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(linesOf(result, 'R6:')).toEqual([
          'R6: moved to the locale-folder layout: 1 paths',
          'R6: "platform/guide/mine.md" -> "platform/en/guide/mine.md"',
        ])
        expect(result.stdoutLines.filter((line) => line.includes('redirects:generate'))).toEqual([NEW.en])
      },
    )
  })
})

describe('U6: not crossing, the merge of _redirects conflicts', () => {
  it.each(LANGS)('%s: UP-A1 for the file as before, and the line', async (lang) => {
    await withMoveRun(
      { range: { ...NT, [P]: RO2 }, base: { ...NT, [P]: RB }, target: { ...NT, [P]: RT }, rangeJson: recordFor(BASE_COMMIT) },
      upgrade(lang),
      async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(attentionOf(result)).toEqual([['UP-A1', P]])
        expect(await textAt(fixture, P)).toContain('<<<<<<< range\n')
        const { status, resolve, base, build, commit } = R4[lang]
        expect(linesOf(result, 'R4:')).toEqual([status, resolve, base, NEW[lang], build, commit])
      },
    )
  })
})

describe('U7: not crossing, any other row for _redirects -> no line', () => {
  const BINARY = RT + '\0'
  /** `o`, `b` and `t` are the file in the range, the base and the target; `null` is absent. `after`
   * is the file once the run is done, `r2` the counts and `r3` the attention items. `other` is a
   * second `_redirects`, at the root; `extra` adds files to the range; `tracked` says whether git
   * tracks the file (by default, when the range has it); `prepare` changes the built range. */
  const CASES = [
    ['(a) changed by nobody', { o: RB, b: RB, t: RB, after: RB, r2: [0, 0, 0], r3: [] }],
    ['(b) changed only by the range', { o: RO1, b: RB, t: RB, after: RO1, r2: [0, 0, 0], r3: [] }],
    ['(c) changed only by upstream (M5)', { o: RB, b: RB, t: RT, after: RT, r2: [1, 0, 0], r3: [] }],
    ['(d) changed to the same bytes (M4)', { o: RT, b: RB, t: RT, after: RT, r2: [0, 0, 0], r3: [] }],
    ['(e) deleted by the range (M7)', { o: null, b: RB, t: RT, after: null, r2: [0, 0, 0], r3: [['UP-A5', P]] }],
    ['(f) deleted by upstream, changed by the range (M8)', { o: RO1, b: RB, t: null, after: RO1, r2: [0, 0, 0], r3: [['UP-A3', P]] }],
    ['(g) absent from the base, different on both (M9)', { o: RO1, b: null, t: RT, after: RO1, r2: [0, 0, 0], r3: [['UP-A4', P]] }],
    ['(h) deleted by upstream, unchanged in the range (M6)', { o: RB, b: RB, t: null, after: null, r2: [0, 0, 1], r3: [] }],
    ['(i) added by upstream (M5)', { o: null, b: null, t: RT, after: RT, r2: [0, 1, 0], r3: [] }],
    ['(j) binary in the target (M11)', { o: RO1, b: RB, t: BINARY, after: RO1, r2: [0, 0, 0], r3: [['UP-A2', P]] }],
    [
      '(k) another file named _redirects conflicts (M12 elsewhere)',
      { o: RB, b: RB, t: RT, after: RT, r2: [1, 0, 0], r3: [['UP-A1', '_redirects']], other: { o: RO2, b: RB, t: RT } },
    ],
    [
      '(m) untracked and ignored (P-5)',
      { o: RO1, b: RB, t: RT, after: RO1, r2: [0, 0, 0], r3: [['UP-A9', P]], tracked: false, extra: { '.gitignore': `*.local\n/${P}\n` } },
    ],
  ]
  const tree = (text, otherText) => ({ ...NT, ...(text === null ? {} : { [P]: text }), ...(otherText === undefined ? {} : { _redirects: otherText }) })
  const inArchive = (entries) => entries.find((entry) => entry.path === P)?.content ?? null

  async function runCase({ o, b, t, other, extra, prepare, tracked = o !== null }, check) {
    await withMoveRun(
      {
        range: { ...tree(o, other?.o), ...extra },
        base: tree(b, other?.b),
        target: tree(t, other?.t),
        rangeJson: recordFor(BASE_COMMIT),
        // The fixture is what the case says: a run that prints no line cannot tell on its own.
        prepare: async (fixture) => {
          if (prepare !== undefined) await prepare(fixture)
          expect(inArchive(fixture.baseEntries)).toBe(b)
          expect(inArchive(fixture.targetEntries)).toBe(t)
          const listed = await verifyGit(['ls-files', '--', P], { cwd: fixture.root, env: fixture.env })
          expect(listed.stdout).toBe(tracked ? `${P}\n` : '')
        },
      },
      upgrade('en'),
      async (fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(result.stdoutLines.filter((line) => line.includes('redirects:generate'))).toEqual([])
        await check(fixture, result)
      },
    )
  }

  it.each(CASES)('%s', async (_label, spec) => {
    await runCase(spec, async (fixture, result) => {
      const [updated, added, deleted] = spec.r2
      expect(linesOf(result, 'R2:')[0]).toBe(`R2: updated ${updated} added ${added} deleted ${deleted}`)
      expect(attentionOf(result)).toEqual(spec.r3)
      expect(await textAt(fixture, P).catch((err) => (err.code === 'ENOENT' ? null : Promise.reject(err)))).toBe(spec.after)
    })
  })

  // Spec 0006 Testing Decisions: tests needing symbolic links are skipped on Windows.
  it.skipIf(process.platform === 'win32')('(l) a tracked symbolic link (P-3)', async () => {
    const link = (fixture) => join(fixture.root, ...P.split('/'))
    const prepare = async (fixture) => {
      await mkdir(dirname(link(fixture)), { recursive: true })
      await symlink('../../README.md', link(fixture))
      await fixture.commit('a link')
    }
    await runCase({ o: null, b: RB, t: RT, prepare, tracked: true }, async (fixture, result) => {
      expect(attentionOf(result)).toEqual([['UP-A7', P]])
      expect((await lstat(link(fixture))).isSymbolicLink()).toBe(true)
    })
  })
})

describe('U8: crossing, M12 on _redirects -> the crossing line alone (0010 D120)', () => {
  const CROSSING = {
    en: "R4: run pnpm redirects:generate, since _redirects follows the range's primary locale",
    'zh-TW': 'R4: 執行 pnpm redirects:generate，因為 _redirects 依靶場的主語系產生',
  }
  function expectCrossingLineAlone(result, lang) {
    expect(result.exitCode).toBe(0)
    expect(result.stdoutLines.filter((line) => line.includes('redirects:generate'))).toEqual([CROSSING[lang]])
    const r4 = linesOf(result, 'R4:')
    expect(r4[r4.indexOf(CROSSING[lang]) + 1]).toBe(R4[lang].build)
  }

  it.each([
    ['clean', 'en', RO1, []],
    ['conflicting', 'en', RO2, [['UP-A1', P]]],
    ['conflicting', 'zh-TW', RO2, [['UP-A1', P]]],
  ])('a moved range, %s, %s', async (_label, lang, o, r3) => {
    await withMoveRun(
      { range: { ...LB, [P]: o }, base: { ...LB, [P]: RB }, target: { ...NT, [P]: RT }, rangeJson: recordFor(BASE_COMMIT) },
      upgrade(lang),
      async (fixture, result) => {
        expectCrossingLineAlone(result, lang)
        if (r3.length === 0) expect(await textAt(fixture, P)).toBe(MERGED) // both sides' rules: M12 ran
        expect(attentionOf(result)).toEqual(r3)
      },
    )
  })

  it('a range already in the new layout, so nothing moves', async () => {
    await withMoveRun(
      { range: { ...NT, [P]: RO1 }, base: { ...LB, [P]: RB }, target: { ...NT, [P]: RT }, rangeJson: recordFor(BASE_COMMIT) },
      upgrade('en'),
      async (fixture, result) => {
        expectCrossingLineAlone(result, 'en')
        expect(linesOf(result, 'R6:')).toEqual(['R6: moved to the locale-folder layout: 0 paths'])
        expect(await textAt(fixture, P)).toBe(MERGED)
        expect(linesOf(result, 'R3:')).toEqual([])
      },
    )
  })
})
