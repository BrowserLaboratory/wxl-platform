import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import en from '../../../.vitepress/theme/i18n/messages/en.json'
import zhTW from '../../../.vitepress/theme/i18n/messages/zh-TW.json'
import { LOCALE_LANG } from '../../../.vitepress/locales'
import type { ChallengeData, ChallengeLists } from '../../../platform/shared/challenges.data'
import { mergeLocaleChallenges } from '../../../platform/shared/mergeChallenges'

// The page's locale, as VitePress resolves it, set apart from the runtime locale in the cases that
// mount the component (spec 0008, E6: the mark follows the page).
const mockLocaleIndex = { value: 'root' as 'root' | 'zh-TW' | 'en' }
// The page's own path, as VitePress's `useData` gives it; LW1 names it (L45).
const mockPage = { value: { relativePath: 'challenges.md' } }
// Identity by default; the L22 case makes it prefix a non-root base.
const mockWithBase = vi.hoisted(() => ({ prefix: '' }))
vi.mock('vitepress', () => ({
  withBase: (path: string) => `${mockWithBase.prefix}${path}`,
  useData: () => ({ localeIndex: mockLocaleIndex, page: mockPage }),
}))

// `P` (D31): defaults to 'en', today's build, so every existing case below (which sets
// `mockLocaleIndex` directly assuming 'root' means English) keeps its meaning unchanged (T1).
// Cases that gain `P = zh-TW` expectations set this explicitly (A28, A32, BC14).
const mockPrimaryLocale = vi.hoisted(() => ({ value: 'en' as 'en' | 'zh-TW' }))
vi.mock('../../../.vitepress/theme/i18n/primaryLocale', () => ({ primaryLocale: () => mockPrimaryLocale.value }))

// Test the sorting and stats logic directly
function computeStats(challenges: ChallengeData[]) {
  const total = challenges.length
  const easy = challenges.filter(c => c.difficulty === 'easy').length
  const medium = challenges.filter(c => c.difficulty === 'medium').length
  const hard = challenges.filter(c => c.difficulty === 'hard').length
  const mystery = challenges.filter(c => !['easy','medium','hard'].includes(c.difficulty ?? '')).length
  return { total, easy, medium, hard, mystery }
}

function computeLatest(challenges: ChallengeData[], limit = 3): ChallengeData[] {
  return [...challenges]
    .filter(c => c.date)
    .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
    .slice(0, limit)
}

/** A list as the loader's output: the same array under every locale, so whichever locale the page is in gets it. */
const listsOf = (list: ChallengeData[]): ChallengeLists => ({ en: list, 'zh-TW': list })

const mockChallenges: ChallengeData[] = [
  { id: 1, title: 'SQLi', url: '/challenge/sqli', locale: 'en', difficulty: 'easy', category: 'web', date: '2025-03-01T00:00:00.000Z', tags: ['sql'], description: 'SQL injection challenge' },
  { id: 2, title: 'PHP LFI', url: '/challenge/php', locale: 'en', difficulty: 'medium', category: 'web', date: '2025-03-15T00:00:00.000Z', tags: ['lfi'], description: 'PHP file inclusion' },
  { id: 3, title: 'FastAPI IDOR', url: '/challenge/fastapi', locale: 'en', difficulty: 'easy', category: 'web', date: '2025-04-01T00:00:00.000Z', tags: ['idor'], description: 'IDOR challenge' },
  { id: 4, title: 'Mystery Box', url: '/challenge/mystery', locale: 'en', difficulty: 'mystery', category: 'web', date: undefined, tags: [], description: '' },
]

describe('HomeContent stats computation', () => {
  it('counts total challenges', () => {
    const stats = computeStats(mockChallenges)
    expect(stats.total).toBe(4)
  })

  it('counts easy challenges', () => {
    const stats = computeStats(mockChallenges)
    expect(stats.easy).toBe(2)
  })

  it('counts medium challenges', () => {
    const stats = computeStats(mockChallenges)
    expect(stats.medium).toBe(1)
  })

  it('counts hard challenges', () => {
    const stats = computeStats(mockChallenges)
    expect(stats.hard).toBe(0)
  })

  it('counts mystery challenges (non easy/medium/hard)', () => {
    const stats = computeStats(mockChallenges)
    expect(stats.mystery).toBe(1)
  })
})

describe('HomeContent latest challenges sorting', () => {
  it('returns latest 3 challenges sorted by date descending', () => {
    const latest = computeLatest(mockChallenges)
    expect(latest).toHaveLength(3)
    expect(latest[0].title).toBe('FastAPI IDOR')   // 2025-04-01 — most recent
    expect(latest[1].title).toBe('PHP LFI')         // 2025-03-15
    expect(latest[2].title).toBe('SQLi')             // 2025-03-01
  })

  it('excludes challenges without a date', () => {
    const latest = computeLatest(mockChallenges)
    expect(latest.find(c => c.title === 'Mystery Box')).toBeUndefined()
  })

  it('respects the limit parameter', () => {
    const latest = computeLatest(mockChallenges, 2)
    expect(latest).toHaveLength(2)
  })
})

// Spec 0008, E6, E7: the home page of a locale counts every challenge, and its latest-challenge
// card for a borrowed one carries the mark in the page's locale and the borrowed text's language.
describe('HomeContent with an untranslated challenge', () => {
  const HOME: ChallengeData[] = [
    { id: 1, number: 1, title: '知的必要', url: '/zh-TW/challenge/door-is-open/', locale: 'zh-TW', difficulty: 'easy', category: 'web', date: '2026-04-02', description: '繁中摘要' },
    { id: 2, number: 2, title: '限員工', url: '/zh-TW/challenge/staff-only/', locale: 'zh-TW', difficulty: 'medium', category: 'web', date: '2026-08-17', description: '另一題' },
    { id: 5, number: 5, title: 'PHP Check', url: '/challenge/v05-php-check/', locale: 'en', difficulty: 'hard', category: '綜合', date: '2026-11-04', description: 'Checks a PHP form' },
  ]
  const runtime = (locale: 'en' | 'zh-TW') =>
    createI18n({ legacy: false, locale, messages: { en, 'zh-TW': zhTW }, missingWarn: false, fallbackWarn: false })
  let HomeContent: typeof import('../../../.vitepress/theme/components/HomeContent.vue').default

  beforeEach(async () => {
    mockPrimaryLocale.value = 'en'
    HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
  })

  it('marks the borrowed newest card 只有英文 with lang="en", and links the English page (E6)', () => {
    mockLocaleIndex.value = 'zh-TW'
    const wrapper = mount(HomeContent, { props: { lists: listsOf(HOME) }, global: { plugins: [runtime('en')] } })
    const card = wrapper.findAll('a').find((a) => a.text().includes('PHP Check'))!
    expect(card.attributes('href')).toBe('/challenge/v05-php-check/')
    expect(card.get('[data-locale-mark]').text()).toBe('只有英文')
    expect(card.findAll('[lang="en"]').map((e) => e.text())).toEqual(expect.arrayContaining(['PHP Check', 'Checks a PHP form']))
    const translated = wrapper.findAll('a').find((a) => a.text().includes('限員工'))!
    expect(translated.find('[data-locale-mark]').exists()).toBe(false)
    expect(translated.find('[lang]').exists()).toBe(false)
  })

  // A28/A32, under P = zh-TW: the same Chinese-home scenario as above, reached via
  // `localeIndex = 'root'` (the primary-locale key) instead of the literal 'zh-TW' key — the
  // generalised pageLocaleOf must still resolve the page to zh-TW.
  it('marks the borrowed newest card 只有英文 under P = zh-TW, localeIndex root (A28, A32)', () => {
    mockPrimaryLocale.value = 'zh-TW'
    mockLocaleIndex.value = 'root'
    const wrapper = mount(HomeContent, { props: { lists: listsOf(HOME) }, global: { plugins: [runtime('en')] } })
    const card = wrapper.findAll('a').find((a) => a.text().includes('PHP Check'))!
    expect(card.get('[data-locale-mark]').text()).toBe('只有英文')
    const translated = wrapper.findAll('a').find((a) => a.text().includes('限員工'))!
    expect(translated.find('[data-locale-mark]').exists()).toBe(false)
    expect(translated.find('[lang]').exists()).toBe(false)
  })

  it('counts all four kinds of entry, borrowed ones included, in the total and their difficulty (E7)', () => {
    mockLocaleIndex.value = 'zh-TW'
    // AC-6's four: translated, English-only, Traditional Chinese-only, and one without a number.
    const four: ChallengeData[] = [
      HOME[0],
      HOME[2],
      { id: 7, number: 7, title: '只有中文', url: '/zh-TW/challenge/zh-only/', locale: 'zh-TW', difficulty: 'mystery', category: '綜合', date: '2026-07-07' },
      { id: 8, title: 'Unnumbered', url: '/challenge/unnumbered/', locale: 'en', difficulty: 'easy', category: '綜合', date: '2026-01-01' },
    ]
    const wrapper = mount(HomeContent, { props: { lists: listsOf(four) }, global: { plugins: [runtime('en')] } })
    const stat = (key: string) => wrapper.get(`[data-stat="${key}"]`).text()
    expect([stat('total'), stat('easy'), stat('medium'), stat('hard'), stat('mystery')]).toEqual(['4', '2', '0', '1', '1'])
  })

  it('names the other locale on the English home page (E6)', () => {
    mockLocaleIndex.value = 'root'
    const borrowed: ChallengeData = { id: 7, number: 7, title: '只有中文', url: '/zh-TW/challenge/zh-only/', locale: 'zh-TW', difficulty: 'mystery', category: 'General', date: '2026-11-04', description: '中文摘要' }
    const wrapper = mount(HomeContent, { props: { lists: listsOf([borrowed]) }, global: { plugins: [runtime('zh-TW')] } })
    expect(wrapper.get('[data-locale-mark]').text()).toBe('Traditional Chinese only')
    expect(wrapper.findAll('[lang="zh-TW"]').map((e) => e.text())).toEqual(expect.arrayContaining(['只有中文', '中文摘要']))
  })

  it('ships the mark in the HTML as served, in the page\'s locale with the runtime still English', async () => {
    mockLocaleIndex.value = 'zh-TW'
    const { createSSRApp, h } = await import('vue')
    const { renderToString } = await import('@vue/server-renderer')
    const app = createSSRApp({ render: () => h(HomeContent, { lists: listsOf(HOME) }) })
    app.use(runtime('en'))
    const html = await renderToString(app)
    expect(html).toContain('只有英文')
    expect(html).not.toContain('Traditional Chinese only')
  })
})

// L22 (D7): a latest-challenge card's `url` is base-less and the component adds the site base exactly
// once. The lists are the merge's own output (0010-S17), for either primary locale and either page.
describe.each(['en', 'zh-TW'] as const)('HomeContent hrefs under P = %s (L22)', (P) => {
  const T = P === 'en' ? 'zh-TW' : 'en'
  const runtime = (locale: 'en' | 'zh-TW') =>
    createI18n({ legacy: false, locale, messages: { en, 'zh-TW': zhTW }, missingWarn: false, fallbackWarn: false })
  const lists = mergeLocaleChallenges({
    briefs: ['door-is-open', 'staff-only'].flatMap((slug) =>
      ([P, T] as const).map((locale) => ({
        locale, slug, url: locale === P ? `/challenge/${slug}/` : `/${locale}/challenge/${slug}/`,
        frontmatter: { title: `${slug} in ${locale}`, description: 'd' },
      })),
    ),
    declarations: new Map([
      ['door-is-open', { ok: true, value: { number: 1, category: 'web', date: '2026-04-02' } }],
      ['staff-only', { ok: true, value: { number: 4, category: 'web', date: '2026-08-17' } }],
    ]),
    locales: ['en', 'zh-TW'],
    primary: P,
  })

  beforeEach(() => {
    mockWithBase.prefix = '/repo'
    mockPrimaryLocale.value = P
  })

  it.each([['the primary page', P], ['the translation page', T]] as const)('every latest card href on %s carries the base once', async (_name, page) => {
    mockLocaleIndex.value = (page === P ? 'root' : page) as 'root' | 'zh-TW'
    const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
    const wrapper = mount(HomeContent, { props: { lists }, global: { plugins: [runtime('en')] } })
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    // Latest first: staff-only (2026-08-17), then door-is-open (2026-04-02).
    expect(hrefs).toEqual(lists[page].slice().reverse().map((entry) => `/repo${entry.url}`))
    mockWithBase.prefix = ''
  })
})

// ─── 0010-S19 (T-0079): page-locale home strings, static and mounted ─────────────────────────────
type Lang = 'en' | 'zh-TW'
const tables: Record<Lang, typeof en> = { en, 'zh-TW': zhTW }
const otherOf = (l: Lang): Lang => (l === 'en' ? 'zh-TW' : 'en')
const runtimeI18n = (locale: Lang) =>
  createI18n({ legacy: false, locale, messages: { en, 'zh-TW': zhTW }, missingWarn: false, fallbackWarn: false })

/**
 * The unit fixture for L23 and L26-L31: `mergeLocaleChallenges` output for `alpha`, `bravo` and
 * `charlie` (a brief in both locales) plus `delta` (a primary brief only, so it is borrowed into the
 * other list). Numbers 10 / 30 / 40 / 20; dates as the test plan gives them; titles `<slug> (<locale>)`.
 */
function TWO_LISTS(P: Lang, deltaInBoth = false): ChallengeLists {
  const T = otherOf(P)
  const urlOf = (locale: Lang, slug: string) => (locale === P ? `/challenge/${slug}/` : `/${locale}/challenge/${slug}/`)
  const briefs = ['alpha', 'bravo', 'charlie', 'delta'].flatMap((slug) =>
    ([P, T] as const)
      .filter((locale) => slug !== 'delta' || deltaInBoth || locale === P)
      .map((locale) => ({ locale, slug, url: urlOf(locale, slug), frontmatter: { title: `${slug} (${locale})`, description: `${slug} summary (${locale})` } })),
  )
  return mergeLocaleChallenges({
    briefs,
    declarations: new Map<string, any>([
      ['alpha', { ok: true, value: { number: 10, category: 'web', difficulty: 'easy', date: '2026-04-02' } }],
      ['bravo', { ok: true, value: { number: 30, category: 'web', difficulty: 'medium', date: '2026-08-17T16:21:14.557Z' } }],
      ['charlie', { ok: true, value: { number: 40, category: '綜合', difficulty: 'hard' } }],
      ['delta', { ok: true, value: { number: 20, category: 'web', difficulty: 'mystery', date: '2026-11-04' } }],
    ]),
    locales: ['en', 'zh-TW'],
    primary: P,
  })
}

/** The four (P, localeIndex) combinations of L23 and the page locale each gives (runtime = the other). */
const COMBOS = [
  ['zh-TW', 'root', 'zh-TW'],
  ['zh-TW', 'en', 'en'],
  ['en', 'root', 'en'],
  ['en', 'zh-TW', 'zh-TW'],
] as const

/**
 * Mount with exactly one vue-i18n plugin. `tests/setup.ts` installs a global one, and a second one
 * makes Vue warn "already been registered" twice, which a case counting `console.warn` calls cannot have.
 */
async function mountAlone(props: Record<string, unknown>, runtime: Lang) {
  const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
  const saved = config.global.plugins
  config.global.plugins = []
  try {
    return mount(HomeContent, { props, global: { plugins: [runtimeI18n(runtime)] } })
  } finally {
    config.global.plugins = saved
  }
}

/** The home server-rendered with the given runtime locale, parsed into a detached container. */
async function ssrContainer(lists: ChallengeLists | undefined, runtime: Lang) {
  const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
  const { createSSRApp, h } = await import('vue')
  const { renderToString } = await import('@vue/server-renderer')
  const app = createSSRApp({ render: () => h(HomeContent, { lists }) })
  app.use(runtimeI18n(runtime))
  const html = await renderToString(app)
  const container = document.createElement('div')
  container.innerHTML = html
  return { html, container }
}

/** The three newest dated entries of a list, newest first. */
const latestOf = (list: ChallengeData[]) =>
  list.filter((c) => c.date).sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime()).slice(0, 3)

/** CH1: each of the 12 `home_content` strings sits in its own element, in the page's locale. */
function expectHomeStrings(root: ParentNode, page: Lang) {
  const h = tables[page].home_content
  const o = tables[otherOf(page)].home_content
  const sections = [...root.querySelectorAll('section')]
  expect(sections).toHaveLength(4)
  const [about, stats, latest, steps] = sections
  const text = (el: Element | null | undefined) => (el?.textContent ?? '').trim()
  const pairs: Array<[string, string, string]> = [
    [text(about.querySelector('h2')), h.about_heading, o.about_heading],
    [text(about.querySelector('p')), h.about_paragraph, o.about_paragraph],
    [text(stats.querySelector('h2')), h.stats_heading, o.stats_heading],
    [text(stats.querySelector('[data-stat="total"]')!.nextElementSibling), h.stats_total_label, o.stats_total_label],
    [text(latest.querySelector('h2')), h.latest_heading, o.latest_heading],
    [text(steps.querySelector('h2')), h.quick_start_heading, o.quick_start_heading],
  ]
  const h3 = [...steps.querySelectorAll('h3')]
  const p = [...steps.querySelectorAll('p')]
  expect(h3).toHaveLength(3)
  expect(p).toHaveLength(3)
  pairs.push(
    [text(h3[0]), h.step1_title, o.step1_title], [text(p[0]), h.step1_desc, o.step1_desc],
    [text(h3[1]), h.step2_title, o.step2_title], [text(p[1]), h.step2_desc, o.step2_desc],
    [text(h3[2]), h.step3_title, o.step3_title], [text(p[2]), h.step3_desc, o.step3_desc],
  )
  expect(pairs).toHaveLength(12)
  for (const [actual, expected, otherValue] of pairs) {
    expect(actual).toBe(expected)
    expect(actual).not.toContain(otherValue)
  }
}

describe.each(COMBOS)('HomeContent page-locale strings, P=%s localeIndex=%s (L23)', (P, localeIndex, page) => {
  const other = otherOf(page)
  const lists = TWO_LISTS(P)
  const latestTitles = latestOf(lists[page]).map((c) => c.title)

  beforeEach(() => {
    mockPrimaryLocale.value = P
    mockLocaleIndex.value = localeIndex as 'root' | 'zh-TW'
  })

  it('server-renders the latest titles of lists[pageLocale] and CH1 in the page locale', async () => {
    const { container } = await ssrContainer(lists, other)
    expect([...container.querySelectorAll('section a span.font-semibold')].map((e) => e.textContent)).toEqual(latestTitles)
    expectHomeStrings(container, page)
  })

  it('mounts the latest titles of lists[pageLocale] and CH1 in the page locale', async () => {
    const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
    const wrapper = mount(HomeContent, { props: { lists }, global: { plugins: [runtimeI18n(other)] } })
    expect(wrapper.findAll('section a span.font-semibold').map((e) => e.text())).toEqual(latestTitles)
    expectHomeStrings(wrapper.element, page)
  })
})

// L26 / CH3 (D45): a latest card's date is the UTC calendar day in the page locale's tag, whatever the
// reader's zone and the runtime locale.
const ZONES = ['UTC', 'Asia/Taipei', 'America/Los_Angeles'] as const
const utcDay = (tag: string, date: string) =>
  new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(date))

describe.each(['en', 'zh-TW'] as const)('HomeContent dates, page %s (L26, CH3)', (page) => {
  const tag = LOCALE_LANG[page]
  const lists = TWO_LISTS(page)
  const expected = latestOf(lists[page]).map((c) => utcDay(tag, c.date!))

  beforeEach(() => {
    mockPrimaryLocale.value = page
    mockLocaleIndex.value = 'root'
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it.each(ZONES)('prints the UTC day on every latest card, server-rendered and mounted, TZ %s', async (zone) => {
    vi.stubEnv('TZ', zone)
    // The guard: the zone took effect (open item L-d), or the cases below prove nothing.
    if (zone === 'Asia/Taipei') expect(new Date('2026-08-17T16:21:14.557Z').getDate()).toBe(18)
    if (zone === 'America/Los_Angeles') expect(new Date('2026-04-02').getDate()).toBe(1)
    expect(expected).toEqual(page === 'en' ? ['Nov 4, 2026', 'Aug 17, 2026', 'Apr 2, 2026'] : ['2026年11月4日', '2026年8月17日', '2026年4月2日'])

    const { container } = await ssrContainer(lists, otherOf(page))
    expect([...container.querySelectorAll('[data-home-date]')].map((e) => e.textContent)).toEqual(expected)

    const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
    const wrapper = mount(HomeContent, { props: { lists }, global: { plugins: [runtimeI18n(otherOf(page))] } })
    expect(wrapper.findAll('[data-home-date]').map((e) => e.text())).toEqual(expected)
  })
})

// L27, L28 (0008 E6): on the home page of locale T the latest card of the borrowed entry carries the
// mark in T's words and its title and summary carry `lang = P`; no card of P's home does, and neither
// does an upstream-shaped list in which every challenge has both briefs.
describe.each(['en', 'zh-TW'] as const)('HomeContent borrowed latest cards, P = %s (L27, L28)', (P) => {
  const T = otherOf(P)
  const cardOf = (root: ParentNode, slug: string) =>
    [...root.querySelectorAll('section a')].find((a) => a.textContent!.includes(`${slug} (`))!
  const expectNative = (card: Element) => {
    expect(card.querySelector('[data-locale-mark]')).toBeNull()
    expect(card.querySelector('[lang]')).toBeNull()
  }

  beforeEach(() => {
    mockPrimaryLocale.value = P
  })

  it('marks the borrowed card in the static HTML of home T and leaves the other cards plain', async () => {
    mockLocaleIndex.value = T as 'zh-TW' | 'en'
    const { container } = await ssrContainer(TWO_LISTS(P), P)
    const delta = cardOf(container, 'delta')
    expect(delta.querySelector('[data-locale-mark]')!.textContent).toBe(tables[T].missing_translation.mark)
    const langs = [...delta.querySelectorAll('[lang]')]
    expect(langs.map((e) => e.getAttribute('lang'))).toEqual([P, P])
    expect(langs.map((e) => e.textContent!.trim())).toEqual([`delta (${P})`, `delta summary (${P})`])
    for (const slug of ['alpha', 'bravo']) expectNative(cardOf(container, slug))
  })

  it.each([['with a borrowed entry', false], ['upstream-shaped, every slug in both locales', true]] as const)(
    'puts no mark and no lang on any latest card of home P, %s, server-rendered and mounted',
    async (_name, deltaInBoth) => {
      mockLocaleIndex.value = 'root'
      const lists = TWO_LISTS(P, deltaInBoth)
      const { container } = await ssrContainer(lists, T)
      expect(container.querySelectorAll('section a')).toHaveLength(3)
      for (const slug of ['alpha', 'bravo', 'delta']) expectNative(cardOf(container, slug))
      const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
      const wrapper = mount(HomeContent, { props: { lists }, global: { plugins: [runtimeI18n(T)] } })
      expect(wrapper.findAll('section a')).toHaveLength(3)
      for (const slug of ['alpha', 'bravo', 'delta']) expectNative(cardOf(wrapper.element, slug))
    },
  )
})

// L30: the counts are over `lists[pageLocale]` and are equal in every locale (the borrowed entry is in
// both lists); the latest three come from the same list, borrowed entries included, undated ones never.
describe.each(['en', 'zh-TW'] as const)('HomeContent counts and latest cards, P = %s (L30)', (P) => {
  const T = otherOf(P)
  const lists = TWO_LISTS(P)
  const statsOf = (root: ParentNode) =>
    ['total', 'easy', 'medium', 'hard', 'mystery'].map((k) => root.querySelector(`[data-stat="${k}"]`)!.textContent!.trim())

  beforeEach(() => {
    mockPrimaryLocale.value = P
  })

  it('counts the same on page P and on page T, and lists delta, bravo, alpha first on both', async () => {
    const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
    const seen = {} as Record<Lang, { stats: string[]; titles: string[] }>
    for (const page of [P, T]) {
      mockLocaleIndex.value = (page === P ? 'root' : page) as 'root' | 'zh-TW' | 'en'
      const wrapper = mount(HomeContent, { props: { lists }, global: { plugins: [runtimeI18n(otherOf(page))] } })
      seen[page] = {
        stats: statsOf(wrapper.element),
        titles: wrapper.findAll('section a span.font-semibold').map((e) => e.text()),
      }
    }
    expect(seen[P].stats).toEqual(['4', '1', '1', '1', '1'])
    expect(seen[T].stats).toEqual(seen[P].stats)
    expect(seen[P].titles).toEqual([`delta (${P})`, `bravo (${P})`, `alpha (${P})`])
    expect(seen[T].titles).toEqual([`delta (${P})`, `bravo (${T})`, `alpha (${T})`])
  })

  it.each([['one', ['alpha', 'charlie'], 1], ['two', ['alpha', 'bravo', 'charlie'], 2]] as const)(
    'shows only as many latest cards as there are dated entries: %s',
    async (_name, slugs, cards) => {
      mockLocaleIndex.value = T as 'zh-TW' | 'en'
      const few: ChallengeLists = {
        en: lists.en.filter((c) => slugs.some((s) => c.title.startsWith(`${s} (`))),
        'zh-TW': lists['zh-TW'].filter((c) => slugs.some((s) => c.title.startsWith(`${s} (`))),
      }
      const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
      const wrapper = mount(HomeContent, { props: { lists: few }, global: { plugins: [runtimeI18n(P)] } })
      expect(wrapper.findAll('section a')).toHaveLength(cards)
      expect(wrapper.find('[data-stat="total"]').text()).toBe(String(slugs.length))
    },
  )
})

// L32: a missing prop, an empty `lists` and a `lists` without the page locale's key render a zero total
// and no latest section, and do not throw. `{}` and the missing key warn about nothing.
describe.each(['en', 'zh-TW'] as const)('HomeContent with no list for the page, page %s (L32)', (page) => {
  const other = otherOf(page)
  afterEach(() => {
    vi.restoreAllMocks()
  })
  beforeEach(() => {
    mockPrimaryLocale.value = page
    mockLocaleIndex.value = 'root'
  })

  function expectEmpty(root: ParentNode) {
    expect(root.querySelector('[data-stat="total"]')!.textContent!.trim()).toBe('0')
    expect(root.querySelectorAll('section')).toHaveLength(3)
    expect(root.querySelector('section a')).toBeNull()
  }

  it.each([
    ['no prop', undefined, false],
    ['an empty object', {}, true],
    ['the other locale only', { [other]: TWO_LISTS(page)[other] }, true],
  ] as const)('renders a zero total and no latest section for %s, in SSR and after mount', async (_name, lists, silent) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = await ssrContainer(lists as ChallengeLists | undefined, other)
    expectEmpty(container)
    const wrapper = await mountAlone({ lists }, other)
    expectEmpty(wrapper.element)
    if (silent) expect(warn).not.toHaveBeenCalled()
  })
})

// L45 / D131 (LW1) for the home page: the old `challenges` prop renders a zero total and no latest
// section, no fallback to it, and one warning per instance naming the page. `challenges.md` is the
// path L45 states; a case with `index.md` shows the path is read, not fixed (L-h).
const LW1 = (component: string, path = 'challenges.md') =>
  `${component}: the "lists" prop is missing on ${path}; pass :lists="data" from ../shared/challenges.data.ts (the "challenges" prop was renamed to "lists").`

describe.each(['en', 'zh-TW'] as const)('HomeContent with the old prop, page %s (LW1)', (page) => {
  const other = otherOf(page)
  const old = { challenges: TWO_LISTS(page)[page] }
  afterEach(() => {
    vi.restoreAllMocks()
  })
  beforeEach(() => {
    mockPrimaryLocale.value = page
    mockLocaleIndex.value = 'root'
    mockPage.value = { relativePath: 'challenges.md' }
  })

  function expectEmpty(root: ParentNode) {
    expect(root.querySelector('[data-stat="total"]')!.textContent!.trim()).toBe('0')
    expect(root.querySelector('section a')).toBeNull()
    expect(root.querySelectorAll('section')).toHaveLength(3)
  }

  it('server-renders a zero total and no latest section, and warns exactly once, with LW1', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
    const { createSSRApp, h } = await import('vue')
    const { renderToString } = await import('@vue/server-renderer')
    const app = createSSRApp({ render: () => h(HomeContent as any, old) })
    app.use(runtimeI18n(other))
    const container = document.createElement('div')
    container.innerHTML = await renderToString(app)
    expectEmpty(container)
    expect(warn).toHaveBeenCalledWith(LW1('HomeContent'))
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('mounts a zero total and warns once, however often it re-renders', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = await mountAlone(old, other)
    expectEmpty(wrapper.element)
    expect(warn).toHaveBeenCalledWith(LW1('HomeContent'))
    expect(warn).toHaveBeenCalledTimes(1)
    wrapper.vm.$forceUpdate()
    await wrapper.vm.$nextTick()
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('warns once per instance: two instances in one app give two warnings, and nothing else warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const HomeContent = (await import('../../../.vitepress/theme/components/HomeContent.vue')).default
    const { createApp, h } = await import('vue')
    const app = createApp({ render: () => [h(HomeContent as any, old), h(HomeContent as any, old)] })
    app.use(runtimeI18n(other))
    app.mount(document.createElement('div'))
    expect(warn.mock.calls.filter((c) => c[0] === LW1('HomeContent'))).toHaveLength(2)
    expect(warn).toHaveBeenCalledTimes(2)
  })

  it('names the page it is on', async () => {
    mockPage.value = { relativePath: 'index.md' }
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await mountAlone(old, other)
    expect(warn).toHaveBeenCalledWith(LW1('HomeContent', 'index.md'))
  })
})

// CH2 / D46: the stat labels for the four difficulties are literals, not page-locale strings.
describe.each(COMBOS)('HomeContent literals, P=%s localeIndex=%s (CH2)', (P, localeIndex, page) => {
  const lists = TWO_LISTS(P)
  beforeEach(() => {
    mockPrimaryLocale.value = P
    mockLocaleIndex.value = localeIndex as 'root' | 'zh-TW'
  })

  const labelsOf = (root: ParentNode) =>
    ['easy', 'medium', 'hard', 'mystery'].map((k) => root.querySelector(`[data-stat="${k}"]`)!.nextElementSibling!.textContent!.trim())

  it.each([['en'], ['zh-TW']] as const)('keeps Easy, Medium, Hard and Mystery with runtime %s, server-rendered and mounted', async (runtime) => {
    const { container } = await ssrContainer(lists, runtime)
    expect(labelsOf(container)).toEqual(['Easy', 'Medium', 'Hard', 'Mystery'])
    const wrapper = await mountAlone({ lists }, runtime)
    expect(labelsOf(wrapper.element)).toEqual(['Easy', 'Medium', 'Hard', 'Mystery'])
    // The latest cards' badges print the declared difficulty.
    expect(wrapper.findAll('section a').map((a) => a.find('[class*="ch-badge"]').text())).toEqual(
      latestOf(lists[page]).map((c) => c.difficulty),
    )
  })
})
