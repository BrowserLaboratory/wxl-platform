import { describe, it, expect, afterEach } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pageListFromDir } from '../../../.vitepress/pageList'
import { UPSTREAM_SLUG } from '../../../scripts/fork-init'
import {
  upstreamOnlySkipReason,
  upstreamOnlyTitle,
  readManifest,
  isGitWorkTree,
  hasRootRangeJson,
} from '../../__helpers__/upstreamDecision'
import { LOCALES, type Locale } from '../../../.vitepress/locales'

// 0010-S23 (L40, L41, L42, D51, D52): the Traditional Chinese reference page keeps the English
// page's structure, and every upstream page exists in every listed locale. The helpers are
// test-local: the seam list for S23 names the pages and this file only.

interface Structure {
  /** Heading count per level (`{ 1: 1, 2: 2 }`). */
  headings: Record<number, number>
  /** Body-row count of each table, in document order (header and delimiter rows excluded). */
  tables: number[]
  /** Each fenced block as the exact string, fence lines and info string included. */
  fenced: string[]
  /** Every inline code span outside a fenced block, sorted, duplicates kept. */
  inlineCode: string[]
}

/** The text outside fenced blocks and inline code spans: what a translator actually writes. */
function withoutCode(text: string): string {
  return text.replace(/^(`{3,}|~{3,})[\s\S]*?^\1[^\n]*$/gm, '').replace(/`[^`\n]+`/g, '')
}

function markdownStructure(text: string): Structure {
  const headings: Record<number, number> = {}
  const fenced: string[] = []
  const tables: number[] = []
  const inlineCode: string[] = []
  let open: { marker: string; lines: string[] } | undefined
  let tableLines = 0
  const closeTable = (): void => {
    if (tableLines > 0) tables.push(Math.max(0, tableLines - 2))
    tableLines = 0
  }
  for (const line of text.split('\n')) {
    if (open) {
      open.lines.push(line)
      if (line.startsWith(open.marker)) {
        fenced.push(open.lines.join('\n'))
        open = undefined
      }
      continue
    }
    const fence = /^(`{3,}|~{3,})/.exec(line)
    if (fence) {
      closeTable()
      open = { marker: fence[1], lines: [line] }
      continue
    }
    const heading = /^(#{1,6})\s/.exec(line)
    if (heading) headings[heading[1].length] = (headings[heading[1].length] ?? 0) + 1
    inlineCode.push(...(line.match(/`[^`\n]+`/g) ?? []))
    if (line.trimStart().startsWith('|')) tableLines++
    else closeTable()
  }
  closeTable()
  return { headings, tables, fenced, inlineCode: inlineCode.sort() }
}

interface Miss {
  page: string
  locale: string
}

/**
 * L42, D52: for every page and every listed locale, the page has a version in that locale. An
 * entry is in the page-list spelling (`pageListFromDir`): the primary locale's pages carry no
 * prefix, every other listed locale's pages carry `/<code>/`. A segment counts as a prefix only
 * when it equals a listed code in full, so `/english/x` stays a primary page.
 */
function missingLocaleVersions(entries: readonly string[], primary: Locale, locales: readonly string[]): Miss[] {
  const present = new Map<string, Set<string>>()
  for (const entry of entries) {
    const segments = entry.slice(1).split('/')
    const prefixed = segments[0] !== primary && locales.includes(segments[0])
    const locale = prefixed ? segments[0] : primary
    const page = prefixed ? `/${segments.slice(1).join('/')}` : entry
    const has = present.get(page) ?? new Set<string>()
    has.add(locale)
    present.set(page, has)
  }
  const misses: Miss[] = []
  for (const [page, has] of present) {
    for (const locale of locales) if (!has.has(locale)) misses.push({ page, locale })
  }
  return misses.sort((a, b) => (a.page < b.page ? -1 : a.page > b.page ? 1 : a.locale < b.locale ? -1 : a.locale > b.locale ? 1 : 0))
}

/** One line per miss, naming the page and the locale. */
function completenessFailure(misses: readonly Miss[]): string {
  return misses.map((m) => `locale completeness: "${m.page}" has no ${m.locale} version`).join('\n')
}

const FENCE = '`'.repeat(3)

/** One page that has every kind of thing the comparison counts. */
const FIXTURE = [
  '# Title',
  '',
  'Intro with `a` and `b`.',
  '',
  '## Section',
  '',
  '| Field | Meaning |',
  '|---|---|',
  '| `x` | one |',
  '| `y` | two |',
  '',
  'Between.',
  '',
  '| H |',
  '|---|',
  '| r1 |',
  '',
  `${FENCE}js`,
  '# not a heading',
  '| not | a row |',
  '`not a span`',
  FENCE,
  '',
  '### Sub `a`',
  '',
].join('\n')

describe('L40: withoutCode leaves only translatable prose', () => {
  it('drops inline spans and fenced blocks, so CJK inside them is not counted', () => {
    const text = '# Title `台灣`\n\nBody `{"a":"台灣"}` text.\n\n```json\n{"z":"台灣"}\n```\n'
    expect(withoutCode(text)).not.toMatch(/[\u4e00-\u9fff]/)
    expect(withoutCode(text)).toContain('Body')
  })
})

describe('L40: markdownStructure tells two pages apart', () => {
  it('returns heading counts per level, body rows per table in document order, fenced blocks as exact strings, inline code spans as a sorted multiset', () => {
    const s = markdownStructure(FIXTURE)
    expect(s.headings).toEqual({ 1: 1, 2: 1, 3: 1 })
    expect(s.tables).toEqual([2, 1])
    expect(s.fenced).toEqual([`${FENCE}js\n# not a heading\n| not | a row |\n\`not a span\`\n${FENCE}`])
    expect(s.inlineCode).toEqual(['`a`', '`a`', '`b`', '`x`', '`y`'])
  })

  it('a ## turned into ### compares unequal', () => {
    expect(markdownStructure(FIXTURE.replace('## Section', '### Section'))).not.toEqual(markdownStructure(FIXTURE))
  })

  it('one table row removed', () => {
    expect(markdownStructure(FIXTURE.replace('| `y` | two |\n', ''))).not.toEqual(markdownStructure(FIXTURE))
  })

  it('a row moved from table 1 to table 2 (same total)', () => {
    const moved = FIXTURE.replace('| `y` | two |\n', '').replace('| r1 |\n', '| r1 |\n| `y` | two |\n')
    const a = markdownStructure(moved)
    const b = markdownStructure(FIXTURE)
    expect(a.tables.reduce((x, y) => x + y, 0)).toBe(b.tables.reduce((x, y) => x + y, 0))
    expect(a).not.toEqual(b)
  })

  it('one byte changed inside a fenced block', () => {
    expect(markdownStructure(FIXTURE.replace('# not a heading', '# not a headinG'))).not.toEqual(markdownStructure(FIXTURE))
  })

  it("a fenced block's info string changed", () => {
    expect(markdownStructure(FIXTURE.replace(`${FENCE}js`, `${FENCE}ts`))).not.toEqual(markdownStructure(FIXTURE))
  })

  it('one inline span changed (`full` to `Full`)', () => {
    const base = 'Use `full` here.\n'
    expect(markdownStructure(base.replace('`full`', '`Full`'))).not.toEqual(markdownStructure(base))
  })

  it('one inline span duplicated (multiset, not set)', () => {
    const base = 'Use `full` here.\n'
    expect(markdownStructure(`${base}And \`full\` again.\n`)).not.toEqual(markdownStructure(base))
  })

  it('a # line, a | line and a backtick span inside a fenced block count only as part of that block', () => {
    const s = markdownStructure(['text', FENCE, '# h', '| a |', '|---|', '| b |', '`c`', FENCE, ''].join('\n'))
    expect(s.headings).toEqual({})
    expect(s.tables).toEqual([])
    expect(s.inlineCode).toEqual([])
    expect(s.fenced).toEqual([[FENCE, '# h', '| a |', '|---|', '| b |', '`c`', FENCE].join('\n')])
  })
})

describe('L42: missingLocaleVersions', () => {
  it('["/", "/en/", "/en/reference/x"] with P = zh-TW gives [{ page: "/reference/x", locale: "zh-TW" }]', () => {
    expect(missingLocaleVersions(['/', '/en/', '/en/reference/x'], 'zh-TW', LOCALES)).toEqual([{ page: '/reference/x', locale: 'zh-TW' }])
  })

  it('["/", "/en/", "/guide/a"] with P = zh-TW gives [{ page: "/guide/a", locale: "en" }]', () => {
    expect(missingLocaleVersions(['/', '/en/', '/guide/a'], 'zh-TW', LOCALES)).toEqual([{ page: '/guide/a', locale: 'en' }])
  })

  it('P = en mirrors: ["/", "/zh-TW/", "/zh-TW/reference/x"] gives [{ page: "/reference/x", locale: "en" }]', () => {
    expect(missingLocaleVersions(['/', '/zh-TW/', '/zh-TW/reference/x'], 'en', LOCALES)).toEqual([{ page: '/reference/x', locale: 'en' }])
  })

  it('P = en mirrors: ["/", "/zh-TW/", "/guide/a"] gives [{ page: "/guide/a", locale: "zh-TW" }]', () => {
    expect(missingLocaleVersions(['/', '/zh-TW/', '/guide/a'], 'en', LOCALES)).toEqual([{ page: '/guide/a', locale: 'zh-TW' }])
  })

  it.each(['en', 'zh-TW'] as const)('a complete list gives [] (P = %s)', (primary) => {
    const other = primary === 'en' ? 'zh-TW' : 'en'
    expect(missingLocaleVersions(['/', `/${other}/`, '/guide/a', `/${other}/guide/a`], primary, LOCALES)).toEqual([])
  })

  it('two misses are both reported, sorted', () => {
    expect(missingLocaleVersions(['/', '/en/', '/guide/b', '/en/guide/a'], 'zh-TW', LOCALES)).toEqual([
      { page: '/guide/a', locale: 'zh-TW' },
      { page: '/guide/b', locale: 'en' },
    ])
  })

  it('a challenge brief (/challenge/s/) is a page like any other', () => {
    expect(missingLocaleVersions(['/', '/en/', '/challenge/s/'], 'zh-TW', LOCALES)).toEqual([{ page: '/challenge/s/', locale: 'en' }])
  })

  it('locales [en, zh-TW, ja]: a page without ja is reported', () => {
    expect(missingLocaleVersions(['/', '/en/', '/ja/', '/guide/a', '/en/guide/a'], 'zh-TW', ['en', 'zh-TW', 'ja'])).toEqual([
      { page: '/guide/a', locale: 'ja' },
    ])
  })

  it('/english/x is not a locale prefix', () => {
    expect(missingLocaleVersions(['/', '/en/', '/english/x'], 'zh-TW', LOCALES)).toEqual([{ page: '/english/x', locale: 'en' }])
  })

  it('the failure text holds one line per miss', () => {
    expect(
      completenessFailure([
        { page: '/guide/a', locale: 'zh-TW' },
        { page: '/guide/b', locale: 'en' },
      ]),
    ).toBe('locale completeness: "/guide/a" has no zh-TW version\nlocale completeness: "/guide/b" has no en version')
  })
})

// ─── the production page list, over a temporary tree ─────────────────────────────────────────

const cleanups: string[] = []
afterEach(() => {
  for (const dir of cleanups.splice(0)) rmSync(dir, { recursive: true, force: true })
})

/** A complete tree (both locales hold the home page, a guide page and a challenge brief) plus one
 *  smoke fixture page per locale, each without a counterpart (D49). Under os.tmpdir(), never the
 *  live tree. */
function fixtureTree(): string {
  const root = mkdtempSync(join(tmpdir(), 'locale-completeness-'))
  cleanups.push(root)
  const files = [
    ...LOCALES.flatMap((l) => [`${l}/index.md`, `${l}/guide/a.md`, `${l}/challenge/s/index.md`]),
    'en/smoke-fixtures/english-only.md',
    'zh-TW/smoke-fixtures/traditional-chinese-only.md',
  ]
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), `# ${file}\n`)
  }
  return root
}

describe('L42: the production page list excludes the smoke fixtures (D49)', () => {
  it.each(['en', 'zh-TW'] as const)('P = %s: a complete tree with fixture pages has no miss', (primary) => {
    const root = fixtureTree()
    expect(missingLocaleVersions(pageListFromDir(root, primary), primary, LOCALES)).toEqual([])
  })

  it.each(['en', 'zh-TW'] as const)('P = %s: with { smokePages: true } both fixture pages are reported', (primary) => {
    const root = fixtureTree()
    expect(missingLocaleVersions(pageListFromDir(root, primary, { smokePages: true }), primary, LOCALES)).toEqual([
      { page: '/smoke-fixtures/english-only', locale: 'zh-TW' },
      { page: '/smoke-fixtures/traditional-chinese-only', locale: 'en' },
    ])
  })
})

// ─── the skip half (U139): a range or a fork skips without reading the tree ───────────────────

/** The entry point of the real-tree case, as `upstream-equality.test.ts`'s `loadEquality` is for
 *  its own: with a skip reason (a range or a fork) it returns `{ skip }` before touching the
 *  directory; without one it reads the tree for `primary`. */
function loadCompleteness(srcDir: string, primary: Locale, skipReason: string | undefined): { skip: string } | { misses: Miss[] } {
  if (skipReason !== undefined) return { skip: skipReason }
  return { misses: missingLocaleVersions(pageListFromDir(srcDir, primary), primary, LOCALES) }
}

describe('L42: a range or a fork skips without reading the tree', () => {
  const upstreamManifest = { repository: { url: `git+https://github.com/${UPSTREAM_SLUG}.git` } }
  const forkManifest = { repository: { url: 'git+https://github.com/someone/else.git' } }
  const missing = join(tmpdir(), 'locale-completeness-no-such-dir')

  it.each([
    ['a range', upstreamOnlySkipReason(undefined, upstreamManifest, true, true)],
    ['a fork', upstreamOnlySkipReason(undefined, forkManifest, true, false)],
  ])('loadCompleteness(<no such directory>, reason) returns { skip: reason } and does not throw (%s)', (_label, reason) => {
    expect(reason).toBeTypeOf('string')
    for (const primary of ['en', 'zh-TW'] as const) {
      expect(loadCompleteness(missing, primary, reason)).toEqual({ skip: reason })
    }
  })

  it.each(['en', 'zh-TW'] as const)('reason undefined: reads the tree (P = %s)', (primary) => {
    expect(loadCompleteness(fixtureTree(), primary, undefined)).toEqual({ misses: [] })
  })
})

// ─── the real tree (upstream-only, D124) ──────────────────────────────────────────────────────

const ROOT = join(__dirname, '../../..')
const REAL_SKIP = upstreamOnlySkipReason(
  process.env.GITHUB_REPOSITORY,
  readManifest(ROOT),
  isGitWorkTree(ROOT),
  hasRootRangeJson(ROOT),
)

const EN_PAGE = join(ROOT, 'platform/en/reference/attack-log-export-format.md')
const ZH_PAGE = join(ROOT, 'platform/zh-TW/reference/attack-log-export-format.md')
const ZH_NOTES = join(ROOT, 'platform/zh-TW/guide/notes.md')

describe.skipIf(REAL_SKIP !== undefined)(upstreamOnlyTitle('L42: every upstream page exists in every listed locale (D52)', REAL_SKIP), () => {
  it.each(['en', 'zh-TW'] as const)('P = %s: no page lacks a version', (primary) => {
    const result = loadCompleteness(join(ROOT, 'platform'), primary, undefined)
    if ('skip' in result) throw new Error('unreachable: no skip reason was given')
    expect(completenessFailure(result.misses)).toBe('')
    expect(result.misses).toEqual([])
  })
})

describe.skipIf(REAL_SKIP !== undefined)(
  upstreamOnlyTitle("L40: the Traditional Chinese reference page keeps the English page's structure (D51)", REAL_SKIP),
  () => {
    it('the English page is pinned, so an empty result cannot pass', () => {
      const en = markdownStructure(readFileSync(EN_PAGE, 'utf8'))
      expect(en.headings).toEqual({ 1: 1, 2: 2 })
      expect(en.tables).toEqual([13])
      expect(en.fenced).toEqual([])
      expect(en.inlineCode).toHaveLength(81)
    })

    it('exists, and has the English page\'s structure', () => {
      expect(existsSync(ZH_PAGE)).toBe(true)
      expect(markdownStructure(readFileSync(ZH_PAGE, 'utf8'))).toEqual(markdownStructure(readFileSync(EN_PAGE, 'utf8')))
    })

    it('is a translation: its text differs from the English text and holds CJK characters', () => {
      const zh = readFileSync(ZH_PAGE, 'utf8')
      expect(zh).not.toBe(readFileSync(EN_PAGE, 'utf8'))
      expect(withoutCode(readFileSync(EN_PAGE, 'utf8'))).not.toMatch(/[\u4e00-\u9fff]/)
      const h1 = /^# .*$/m.exec(zh)?.[0] ?? ''
      expect(withoutCode(h1)).toMatch(/[\u4e00-\u9fff]/)
      const paragraphs = withoutCode(zh).split(/\n{2,}/).filter((b) => /^[^#|\s]/.test(b.trim()) && !/^\d+\. /.test(b.trim()))
      expect(paragraphs.length).toBeGreaterThan(0)
      for (const p of paragraphs) expect(p).toMatch(/[\u4e00-\u9fff]/)
      // Table Meaning cells and ordered-list items are prose too: each holds CJK outside inline code.
      const lines = zh.split('\n')
      const meaningCells = lines
        .filter((l) => l.trimStart().startsWith('|'))
        .slice(2)
        .map((l) => l.split(/(?<!\\)\|/).slice(2, -1).join('|'))
      const listItems = lines.filter((l) => /^\d+\. /.test(l))
      expect(meaningCells.length).toBeGreaterThan(0)
      expect(listItems.length).toBeGreaterThan(0)
      // A cell that is only inline code (`SHA-256`) has nothing to translate; any other cell must.
      for (const c of [...meaningCells, ...listItems]) {
        const prose = withoutCode(c)
        if (/[A-Za-z\u4e00-\u9fff]/.test(prose.replace(/^\d+\. /, ''))) expect(prose).toMatch(/[\u4e00-\u9fff]/)
      }
    })
  },
)

describe.skipIf(REAL_SKIP !== undefined)(
  upstreamOnlyTitle('L41, B78: the Traditional Chinese notes page links to the reference page inside its own folder', REAL_SKIP),
  () => {
    it('holds the same-folder link exactly once, no ../../, and no interim text', () => {
      const notes = readFileSync(ZH_NOTES, 'utf8')
      expect(notes.split('](../reference/attack-log-export-format.md)')).toHaveLength(2)
      expect(notes).not.toContain('../../')
      expect(notes).not.toContain('「公開匯出格式」參考頁')
    })
  },
)
