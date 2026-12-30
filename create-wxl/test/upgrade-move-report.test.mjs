import { describe, it, expect } from 'vitest'
import { en, zhTW } from '../src/messages.mjs'
import { buildReport } from '../src/upgrade-report.mjs'

const COMMON = {
  toolVersion: '1.2.3',
  baseVersion: '1.0.0',
  baseCommit: 'a'.repeat(40),
  targetVersion: '1.1.0',
  targetCommit: 'b'.repeat(40),
  ops: [],
  attention: [],
  hasDeployWorkflow: false,
}
const report = (lang, extra = {}) => buildReport({ ...COMMON, lang2: lang, t2: lang === 'zh-TW' ? zhTW : en, ...extra })
const linesOf = (text) => text.split('\n').filter((line) => line !== '')
const withPrefix = (lines, prefix) => lines.filter((line) => line.startsWith(prefix))

describe('UP-E14 and UP-A16 texts (U105)', () => {
  it('range, target-exists: head, side word and sentence, en and zh-TW', () => {
    const args = { side: 'range', token: 'target-exists', path: 'platform/guide/a.md', to: 'platform/en/guide/a.md' }
    expect(en['UP-E14'](args)).toBe(
      'UP-E14: the range cannot be moved to the locale-folder layout (target-exists): "platform/guide/a.md"; "platform/en/guide/a.md" already exists. Move or delete it, commit, and run upgrade again.',
    )
    expect(zhTW['UP-E14'](args)).toBe(
      'UP-E14：靶場 無法搬到語系資料夾版面（target-exists）："platform/guide/a.md"；"platform/en/guide/a.md" 已經存在。請把它搬走或刪除、commit 之後再執行 upgrade。',
    )
  })

  it.each([
    [
      'symlink',
      'platform/guide/a.md',
      '; a symbolic link is in the way. Replace it with the files it points to, or remove it, commit, and run upgrade again.',
      '；路上有符號連結。請換成它指向的檔案或移除它、commit 之後再執行 upgrade。',
    ],
    [
      'ignored',
      'platform/guide/a.md',
      '; it is ignored, so the restore commands could not undo moving it. Track it with git add -f, or delete it, commit, and run upgrade again.',
      '；它被忽略，還原指令無法撤銷對它的搬移。請用 git add -f 納入追蹤或刪除它、commit 之後再執行 upgrade。',
    ],
    [
      'submodule',
      'platform/guide/a.md',
      '; it is a submodule or inside one, which the restore commands cannot undo. Move its pages out of the submodule, commit, and run upgrade again.',
      '；它是子模組或在子模組裡，還原指令無法復原。請把頁面移出子模組、commit 之後再執行 upgrade。',
    ],
    [
      'alias',
      'platform/guide/a.md',
      '; its name on disk differs from the name git tracks (letter case, Unicode form or a short name). Rename it with git mv to the tracked name, commit, and run upgrade again.',
      '；它在磁碟上的名稱和 git 追蹤的名稱不同（大小寫、Unicode 形式或短檔名）。請用 git mv 改成追蹤的名稱、commit 之後再執行 upgrade。',
    ],
    [
      'new-ignored',
      'platform/en/guide/a.md',
      '; the range\'s rules ignore this new path. Remove the rule (in a .gitignore, .git/info/exclude or core.excludesFile), commit, and run upgrade again.',
      '；靶場的規則會忽略這個新路徑。請移除這條規則（在某個 .gitignore、.git/info/exclude 或 core.excludesFile 裡）、commit 之後再執行 upgrade。',
    ],
    [
      'frontmatter',
      'platform/challenge/s1/index.md',
      '; its front matter cannot be split line by line into challenge.yaml. Start each top-level key on its own line at column 0, without anchors or aliases between keys, commit, and run upgrade again.',
      '；它的前置資料無法逐行拆成 challenge.yaml。請讓每個頂層鍵從第 0 欄自成一行、鍵與鍵之間不用錨點或別名，commit 之後再執行 upgrade。',
    ],
    [
      'orphan-brief',
      'platform/zh-TW/challenge/q/index.md',
      '; this translation brief has no English brief at platform/challenge/q/index.md and no platform/challenge/q/challenge.yaml. Add the English brief or delete the translation, commit, and run upgrade again.',
      '；這份翻譯說明頁沒有對應的英文說明頁 platform/challenge/q/index.md，也沒有 platform/challenge/q/challenge.yaml。請補上英文說明頁或刪除這份翻譯、commit 之後再執行 upgrade。',
    ],
    [
      'legacy-brief',
      'platform/challenge/x.md',
      '; this is the old single-file brief. Move it with git mv to platform/challenge/x/index.md, commit, and run upgrade again.',
      '；這是舊的單檔說明頁。請用 git mv 搬到 platform/challenge/x/index.md、commit 之後再執行 upgrade。',
    ],
  ])('%s range: en and zh-TW sentence', (token, path, enSentence, zhSentence) => {
    const args = { side: 'range', token, path }
    expect(en['UP-E14'](args)).toBe(`UP-E14: the range cannot be moved to the locale-folder layout (${token}): "${path}"` + enSentence)
    expect(zhTW['UP-E14'](args)).toBe(`UP-E14：靶場 無法搬到語系資料夾版面（${token}）："${path}"` + zhSentence)
  })

  it('0012 E8, E15: a direction mark in the slug or name, in every place that names it', () => {
    for (const table of [en, zhTW]) {
      const o = table['UP-E14']({ side: 'range', token: 'orphan-brief', path: 'platform/zh-TW/challenge/q\u202e"z/index.md' })
      const l = table['UP-E14']({ side: 'range', token: 'legacy-brief', path: 'platform/challenge/x\u202ez.md' })
      expect(o + l).not.toContain('\u202e')
      expect(o).toContain('platform/challenge/q\\u202e\\"z/challenge.yaml')
      expect(l).toContain('platform/challenge/x\\u202ez/index.md')
    }
  })

  it('a control character in the slug or name is escaped without quotes (E6)', () => {
    const orphan = { side: 'range', token: 'orphan-brief', path: 'platform/zh-TW/challenge/q\u001bz/index.md' }
    const legacy = { side: 'range', token: 'legacy-brief', path: 'platform/challenge/x\u001bz.md' }
    for (const table of [en, zhTW]) {
      const o = table['UP-E14'](orphan)
      const l = table['UP-E14'](legacy)
      expect(o).not.toContain('\u001b')
      expect(l).not.toContain('\u001b')
      expect(o).toContain('"platform/zh-TW/challenge/q\\u001bz/index.md"')
      expect(o).toContain('platform/challenge/q\\u001bz/index.md')
      expect(o).toContain('platform/challenge/q\\u001bz/challenge.yaml')
      expect(o).not.toContain('"platform/challenge/q')
      expect(l).toContain('"platform/challenge/x\\u001bz.md"')
      expect(l).toContain('platform/challenge/x\\u001bz/index.md')
      expect(l).not.toContain('"platform/challenge/x\\u001bz/index.md"')
    }
  })

  it('base: the head is followed only by the base remedy (frontmatter, orphan-brief, legacy-brief, target-exists), en and zh-TW', () => {
    const paths = {
      frontmatter: 'platform/challenge/s1/index.md',
      'orphan-brief': 'platform/zh-TW/challenge/x/index.md',
      'legacy-brief': 'platform/challenge/x.md',
      'target-exists': 'platform/guide/a.md',
    }
    for (const [token, path] of Object.entries(paths)) {
      const args = { side: 'base', token, path, to: 'platform/en/guide/a.md' }
      expect(en['UP-E14'](args)).toBe(
        `UP-E14: the base pristine range cannot be moved to the locale-folder layout (${token}): "${path}"; the base comes from --from <commit> or a commit that is not a release. Name a release with --from <version> and run upgrade again.`,
      )
      expect(zhTW['UP-E14'](args)).toBe(
        `UP-E14：base 原廠靶場 無法搬到語系資料夾版面（${token}）："${path}"；base 來自 --from <commit> 或不是發布版的 commit。請用 --from <version> 指定一個發布版，再執行 upgrade。`,
      )
      expect(en['UP-E14'](args)).not.toContain('already exists')
      expect(zhTW['UP-E14'](args)).not.toContain('已經存在')
    }
    expect(en['UP-E14']({ side: 'base', token: 'orphan-brief', path: 'platform/zh-TW/challenge/x/index.md' })).toBe(
      'UP-E14: the base pristine range cannot be moved to the locale-folder layout (orphan-brief): "platform/zh-TW/challenge/x/index.md"; the base comes from --from <commit> or a commit that is not a release. Name a release with --from <version> and run upgrade again.',
    )
  })

  it('target, target-layout, en and zh-TW', () => {
    const args = { side: 'target', token: 'target-layout', path: 'platform/challenge/s1/index.md' }
    expect(en['UP-E14'](args)).toBe(
      'UP-E14: the target cannot be moved to the locale-folder layout (target-layout): "platform/challenge/s1/index.md"; the target is in the old layout and this create-wxl upgrades only to the locale-folder layout. Unset CREATE_WXL_COMMIT.',
    )
    expect(zhTW['UP-E14'](args)).toBe(
      'UP-E14：target 無法搬到語系資料夾版面（target-layout）："platform/challenge/s1/index.md"；target 是舊版面，這個 create-wxl 只能升級到語系資料夾版面。請取消 CREATE_WXL_COMMIT。',
    )
  })

  it('UP-A16, en and zh-TW (ASCII colon)', () => {
    expect(en['UP-A16']()).toBe(
      "UP-A16: a translation brief's declaration differed from the English brief's; challenge.yaml holds the English brief's value, or no value where the English brief had none.",
    )
    expect(zhTW['UP-A16']()).toBe('UP-A16: 翻譯說明頁的題目宣告和英文說明頁不同；challenge.yaml 採用英文說明頁的值，英文說明頁沒有的鍵就不寫。')
    expect(zhTW['UP-A16']().startsWith('UP-A16: ')).toBe(true)
  })
})

describe('R3 with UP-A16 (U48)', () => {
  const A16 =
    "UP-A16: a translation brief's declaration differed from the English brief's; challenge.yaml holds the English brief's value, or no value where the English brief had none."
  it('sorted by path, then key; the key printed escaped', () => {
    const attention = [
      { code: 'UP-A16', path: 'platform/zh-TW/challenge/s1/index.md', key: 'number' },
      { code: 'UP-A16', path: 'platform/zh-TW/challenge/mine/index.md', key: 'tags' },
      { code: 'UP-A5', path: 'platform/zh-TW/challenge/p.txt' },
      { code: 'UP-A16', path: 'platform/zh-TW/challenge/mine/index.md', key: '\u001b[31mk' },
    ]
    const text = report('en', { attention })
    expect(withPrefix(linesOf(text), 'R3:')).toEqual([
      `R3: ${A16} "platform/zh-TW/challenge/mine/index.md" "\\u001b[31mk"`,
      `R3: ${A16} "platform/zh-TW/challenge/mine/index.md" "tags"`,
      'R3: UP-A5: the range deleted a file upstream changed; it stays deleted. "platform/zh-TW/challenge/p.txt"',
      `R3: ${A16} "platform/zh-TW/challenge/s1/index.md" "number"`,
    ])
    expect(text).not.toContain('\u001b')
  })

  it('UP-A12 stays last', () => {
    const attention = [
      { code: 'UP-A12' },
      { code: 'UP-A16', path: 'platform/zh-TW/challenge/s1/index.md', key: 'number' },
      { code: 'UP-A16', path: 'platform/zh-TW/challenge/mine/index.md', key: 'tags' },
    ]
    const r3 = withPrefix(linesOf(report('en', { attention })), 'R3:')
    expect(r3[r3.length - 1]).toBe(
      "R3: UP-A12: upstream changed files pnpm fork:init writes. After resolving every attention item, rerun pnpm fork:init with the range's original arguments; for a range with a deploy workflow, this also refreshes it.",
    )
  })
})

const MOVE_OPS = [
  { kind: 'move', from: 'platform/index.md', to: 'platform/en/index.md' },
  { kind: 'declare', slug: 's1', from: 'platform/challenge/s1/index.md', to: 'platform/challenge/s1/challenge.yaml' },
  { kind: 'move', from: 'platform/challenge/s1/index.md', to: 'platform/en/challenge/s1/index.md' },
  { kind: 'strip', path: 'platform/zh-TW/challenge/s1/index.md' },
]
const afterR5 = (text) => {
  const lines = linesOf(text)
  return lines.slice(lines.findIndex((line) => line.startsWith('R5:')) + 1)
}

describe('R6 (U101)', () => {
  it('one line per move op, sorted by first path, move before declare, after R5', () => {
    expect(afterR5(report('en', { moveOps: MOVE_OPS }))).toEqual([
      'R6: moved to the locale-folder layout: 4 paths',
      'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
      'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)',
      'R6: "platform/index.md" -> "platform/en/index.md"',
      'R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)',
    ])
  })
})

describe('R6 and R3 escaping (U107)', () => {
  it('a newline in a destination and an escape in a key each stay on one line (U107)', () => {
    const text = report('en', {
      moveOps: [{ kind: 'move', from: 'platform/a\nb.md', to: 'platform/en/a\nb.md' }],
      attention: [{ code: 'UP-A16', path: 'platform/zh-TW/challenge/s1/index.md', key: '\u001b[31m' }],
    })
    const lines = linesOf(text)
    expect(withPrefix(lines, 'R6:')).toEqual(['R6: moved to the locale-folder layout: 1 paths', 'R6: "platform/a\\nb.md" -> "platform/en/a\\nb.md"'])
    expect(withPrefix(lines, 'R3:')[0].endsWith(' "\\u001b[31m"')).toBe(true)
    for (const line of lines) expect(line).toMatch(/^R[1-6]: /)
    expect(text).not.toContain('\u001b')
  })
})

describe('R6 primary-locale line (U104)', () => {
  it.each([
    [true, true, true],
    [true, true, false],
    [true, false, true],
    [true, false, false],
    [false, true, true],
    [false, true, false],
    [false, false, true],
    [false, false, false],
  ])('crossing %s, teacher moved %s, own key absent %s', (crossing, moved, absent) => {
    const moveOps = moved ? [{ kind: 'move', from: 'platform/index.md', to: 'platform/en/index.md' }] : []
    const lines = linesOf(report('en', { crossing, moveOps, primaryLocaleWritten: absent }))
    const r6 = withPrefix(lines, 'R6:')
    if (crossing && moved && absent) {
      expect(lines[lines.length - 1]).toBe('R6: range.json records "primaryLocale": "en"')
      expect(r6[0]).toBe('R6: moved to the locale-folder layout: 1 paths')
    } else {
      expect(lines.some((line) => line.startsWith('R6: range.json'))).toBe(false)
    }
  })
})

describe('R4 crossing line (U103)', () => {
  const CROSSING_LINE = 'R4: this upgrade moved the range to the locale-folder layout, so UP-A12 is expected: rerun pnpm fork:init as it says'
  const OPS = [{ path: 'package.json', action: 'write', existedBefore: true }]
  it.each([
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ])('crossing %s, R3 holds UP-A12 %s', (crossing, a12) => {
    const attention = [{ code: 'UP-A1', path: 'a.txt' }, ...(a12 ? [{ code: 'UP-A12' }] : [])]
    const r4 = withPrefix(linesOf(report('en', { crossing, ops: OPS, attention })), 'R4:')
    if (crossing && a12) {
      expect(r4.filter((line) => line === CROSSING_LINE)).toHaveLength(1)
      const at = r4.indexOf(CROSSING_LINE)
      expect(r4[at - 1]).toBe(
        'R4: in a conflict block, the section after ||||||| is the text of the base version in R1; if that base is not the version the range came from, run the R5 commands first',
      )
      expect(r4[at + 1]).toBe('R4: run pnpm install')
    } else {
      expect(r4).not.toContain(CROSSING_LINE)
    }
  })
})

describe('R4 redirects line (U138)', () => {
  const OPS = [{ path: 'package.json', action: 'write', existedBefore: true }]
  const TEXT = {
    en: ["R4: run pnpm redirects:generate, since _redirects follows the range's primary locale", 'R4: build and test', 'R4: run pnpm install'],
    'zh-TW': ['R4: 執行 pnpm redirects:generate，因為 _redirects 依靶場的主語系產生', 'R4: build 並測試', 'R4: 執行 pnpm install'],
  }
  it.each(['en', 'zh-TW'])('crossing: the line sits directly before build and test, %s', (lang) => {
    const [redirects, build, install] = TEXT[lang]
    const r4 = withPrefix(linesOf(report(lang, { crossing: true, attention: [], ops: OPS })), 'R4:')
    expect(r4.filter((line) => line === redirects)).toHaveLength(1)
    const at = r4.indexOf(redirects)
    expect(r4[at + 1]).toBe(build)
    expect(r4[at - 1]).toBe(install)
  })
  it.each([
    ['en', { crossing: false }],
    ['en', {}],
    ['zh-TW', { crossing: false }],
    ['zh-TW', {}],
  ])('not crossing: no redirects line, %s %j', (lang, extra) => {
    const r4 = withPrefix(linesOf(report(lang, { ...extra, attention: [], ops: OPS })), 'R4:')
    expect(r4).not.toContain(TEXT[lang][0])
  })
})

describe('report sentences, en and zh-TW (U105)', () => {
  const OPTS = { crossing: true, attention: [{ code: 'UP-A12' }], moveOps: MOVE_OPS, primaryLocaleWritten: true }
  it('en', () => {
    const lines = linesOf(report('en', OPTS))
    expect(withPrefix(lines, 'R4:')).toContain('R4: this upgrade moved the range to the locale-folder layout, so UP-A12 is expected: rerun pnpm fork:init as it says')
    expect(withPrefix(lines, 'R4:')).toContain("R4: run pnpm redirects:generate, since _redirects follows the range's primary locale")
    expect(withPrefix(lines, 'R6:')).toEqual([
      'R6: moved to the locale-folder layout: 4 paths',
      'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
      'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)',
      'R6: "platform/index.md" -> "platform/en/index.md"',
      'R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)',
      'R6: range.json records "primaryLocale": "en"',
    ])
  })
  it('zh-TW', () => {
    const lines = linesOf(report('zh-TW', OPTS))
    expect(withPrefix(lines, 'R4:')).toContain('R4: 這次升級把靶場搬到語系資料夾版面，所以出現 UP-A12 是預期的：請照它的說明重新執行 pnpm fork:init')
    expect(withPrefix(lines, 'R4:')).toContain('R4: 執行 pnpm redirects:generate，因為 _redirects 依靶場的主語系產生')
    expect(withPrefix(lines, 'R6:')).toEqual([
      'R6: 搬到語系資料夾版面：4 個路徑',
      'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
      'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml"（題目宣告）',
      'R6: "platform/index.md" -> "platform/en/index.md"',
      'R6: "platform/zh-TW/challenge/s1/index.md"（移除題目宣告）',
      'R6: range.json 記下 "primaryLocale": "en"',
    ])
  })
})

describe('R6 count line of a crossing run with no move op (U-§4 report R6)', () => {
  it.each([
    ['en', 'R6: moved to the locale-folder layout: 0 paths'],
    ['zh-TW', 'R6: 搬到語系資料夾版面：0 個路徑'],
  ])('%s: crossing, no moveOps -> only the count line with 0', (lang, line) => {
    expect(afterR5(report(lang, { crossing: true, moveOps: [] }))).toEqual([line])
  })

  it('not crossing, no moveOps -> no R6 line', () => {
    expect(withPrefix(linesOf(report('en', { crossing: false, moveOps: [] })), 'R6:')).toEqual([])
  })
})
