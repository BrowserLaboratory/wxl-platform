import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config, enableAutoUnmount } from '@vue/test-utils'
import { LOCALE_LANG } from '../../../.vitepress/locales'
import type { ChallengeData, ChallengeLists } from '../../../platform/shared/challenges.data'
import { mergeLocaleChallenges } from '../../../platform/shared/mergeChallenges'
import { SITE_ORIGIN } from '../../../.vitepress/challenge/shortLink'
import { MADE_UP_BASE } from '../../__helpers__/madeUpBase'
import { createI18n } from 'vue-i18n'
import en from '../../../.vitepress/theme/i18n/messages/en.json'
import zhTW from '../../../.vitepress/theme/i18n/messages/zh-TW.json'

/** A vue-i18n instance whose runtime locale is `locale`, for a case that sets it apart from the page's. */
function runtimeI18n(locale: 'en' | 'zh-TW') {
  return createI18n({ legacy: false, locale, messages: { en, 'zh-TW': zhTW }, missingWarn: false, fallbackWarn: false })
}

// T70/AC-C1: built from SITE_ORIGIN with plain string operations, not shortLinkDisplay, so this
// file tests the component's own output against the real origin.
const DISPLAY_ORIGIN = SITE_ORIGIN.replace(/^https:\/\//, '')

// The page's own locale, as VitePress resolves it from the page's relativePath.
// Mutable so a test can put the component on a zh-TW page while the vue-i18n runtime
// instance says something else — which is the only way to see which of the two the
// rendered strings actually follow.
const mockLocaleIndex = { value: 'root' as 'root' | 'zh-TW' | 'en' }
// The list page's own frontmatter and path, as VitePress's `useData` gives them (L24, L45). Reset to
// `{}` and `challenges.md` before every case, so a case that reads neither keeps its meaning.
const mockFrontmatter = { value: {} as Record<string, unknown> }
const mockPage = { value: { relativePath: 'challenges.md' } }
// Identity by default. The N04 cases make it prefix a non-root base, so a base wrongly added to
// the copied URL shows up there while every other case keeps today's hrefs.
const mockWithBase = vi.hoisted(() => ({ prefix: '' }))
vi.mock('vitepress', () => ({
  withBase: vi.fn((path: string) => `${mockWithBase.prefix}${path}`),
  // The list takes its locale from the page, not from the vue-i18n runtime:
  // the runtime instance starts at `en` and only reaches the right value after
  // hydration, so a zh-TW page would ship `/en/c/001` into its static HTML and
  // correct it to `/zh-TW/c/001` on hydration.
  useData: () => ({ localeIndex: mockLocaleIndex, frontmatter: mockFrontmatter, page: mockPage }),
}))

// The link mode, a build-time constant read through one module, set per test. Short mode by
// default so today's short-link cases keep their meaning; an undefined constant would mean page
// mode.
const mockMode = vi.hoisted(() => ({ value: 'short' as 'short' | 'page' }))
vi.mock('../../../.vitepress/theme/linkMode', () => ({ linkMode: () => mockMode.value }))

// `P` (D31): defaults to 'en', today's build, so every existing case below (which sets
// `mockLocaleIndex` directly assuming 'root' means English) keeps its meaning unchanged (T1).
// Cases that gain `P = zh-TW` expectations set this explicitly (A28, A32, BC14).
const mockPrimaryLocale = vi.hoisted(() => ({ value: 'en' as 'en' | 'zh-TW' }))
vi.mock('../../../.vitepress/theme/i18n/primaryLocale', () => ({ primaryLocale: () => mockPrimaryLocale.value }))

// Progress is read through the persistence layer, and the list is the only thing
// under test here. Mocked at that boundary so a test that is about markers is not
// also a test of IndexedDB — and so the read can be made to reject on demand, which
// is a state no object-store harness reaches reliably.
const mockListAllProgress = vi.fn(async () => [] as any[])
// The shared-machine gate consults this one, and the list's own tests reach it only
// through the gate. Default false: with the decision marker in place every existing case
// here takes the already-answered fast path and never asks.
const mockHasAnyStoredData = vi.fn(async () => false)
vi.mock('../../../.vitepress/theme/composables/useChallengePersistence', () => ({
  OBJECT_STORES: ['attack-sessions', 'pentest-notes', 'code-drafts', 'challenge-progress'] as const,
  useChallengePersistence: () => ({
    listAllProgress: mockListAllProgress,
    hasAnyStoredData: mockHasAnyStoredData,
  }),
}))

/** A stored progress row. `firstCompletedAt` non-null is the whole of "completed". */
function progress(slug: string, firstCompletedAt: number | null) {
  return { challengeSlug: slug, firstCompletedAt, lastAttemptAt: 1756000000000, attemptCount: 1 }
}

// Typed, not inferred. `difficulty: 'easy'` widens to `string` in a bare array
// literal, which does not satisfy ChallengeData's union — every `mount` that passes
// this fixture reports the same error, so the count grows with the number of mounts
// rather than with the number of mistakes.
const mockChallenges: ChallengeData[] = [
  { id: 1, number: 1, title: 'SQL Injection Demo', url: '/challenge/sqli-demo', locale: 'en', difficulty: 'easy', category: 'web' },
  { id: 2, number: 2, title: 'PHP File Inclusion Demo', url: '/challenge/php-demo', locale: 'en', difficulty: 'easy', category: 'web' },
  { id: 3, number: 3, title: 'Hard Challenge', url: '/challenge/hard', locale: 'en', difficulty: 'hard', category: 'web' },
]

// Spec 0008, S4: a list holding a borrowed entry, as the Traditional Chinese loader gives it.
const BORROWED: ChallengeData[] = [
  { id: 1, number: 1, title: '知的必要', url: '/zh-TW/challenge/door-is-open/', locale: 'zh-TW', difficulty: 'easy', category: 'web', description: '繁中摘要' },
  { id: 5, number: 5, title: 'PHP Check', url: '/challenge/v05-php-check/', locale: 'en', difficulty: 'hard', category: '綜合', description: 'Checks a PHP form', tags: ['php'] },
  { id: 6, title: 'Unnumbered', url: '/challenge/unnumbered/', locale: 'en', difficulty: 'easy', category: '綜合' },
]
// And the English list holding a challenge with only a Traditional Chinese brief (E3).
const CHINESE_ONLY: ChallengeData[] = [
  { id: 1, number: 1, title: 'Need to Know', url: '/challenge/door-is-open/', locale: 'en', difficulty: 'easy', category: 'web' },
  { id: 7, number: 7, title: '只有中文', url: '/zh-TW/challenge/zh-only/', locale: 'zh-TW', difficulty: 'mystery', category: 'General', description: '中文摘要' },
]

// S1-8/A32, under P = zh-TW (T = en): the same two fixtures, with URLs re-spelled for the
// flipped primary — an `en`-locale entry's URL now carries the `/en/` prefix (it is the
// translation tree), and a `zh-TW`-locale entry's URL has none (it is the primary tree).
const BORROWED_ZH: ChallengeData[] = [
  { id: 1, number: 1, title: '知的必要', url: '/challenge/door-is-open/', locale: 'zh-TW', difficulty: 'easy', category: 'web', description: '繁中摘要' },
  { id: 5, number: 5, title: 'PHP Check', url: '/en/challenge/v05-php-check/', locale: 'en', difficulty: 'hard', category: '綜合', description: 'Checks a PHP form', tags: ['php'] },
  { id: 6, title: 'Unnumbered', url: '/en/challenge/unnumbered/', locale: 'en', difficulty: 'easy', category: '綜合' },
]
const CHINESE_ONLY_ZH: ChallengeData[] = [
  { id: 1, number: 1, title: 'Need to Know', url: '/en/challenge/door-is-open/', locale: 'en', difficulty: 'easy', category: 'web' },
  { id: 7, number: 7, title: '只有中文', url: '/challenge/zh-only/', locale: 'zh-TW', difficulty: 'mystery', category: 'General', description: '中文摘要' },
]

/** A list as the loader's output: the same array under every locale, so whichever locale the page is in gets it. */
const listsOf = (list: ChallengeData[]): ChallengeLists => ({ en: list, 'zh-TW': list })

let ChallengeList: typeof import('../../../.vitepress/theme/components/ChallengeList.vue').default

// Unmounts what each case mounted: a copy control left mounted keeps its 2 s timer, which can fire after
// the test environment is gone and fail the whole run (T-0092).
enableAutoUnmount(afterEach)

beforeEach(async () => {
  sessionStorage.clear()
  sessionStorage.setItem('wxl-session-gate', 'decided')
  mockListAllProgress.mockReset()
  mockListAllProgress.mockResolvedValue([])
  mockHasAnyStoredData.mockReset()
  mockHasAnyStoredData.mockResolvedValue(false)
  // tests/setup.ts installs a zh-TW *runtime* instance globally. Leaving the page
  // locale at 'root' therefore keeps the two disagreeing, which is the state that
  // makes the page-locale assertions below mean something.
  mockLocaleIndex.value = 'root'
  mockFrontmatter.value = {}
  mockPage.value = { relativePath: 'challenges.md' }
  mockMode.value = 'short'
  mockWithBase.prefix = ''
  mockPrimaryLocale.value = 'en'
  const mod = await import('../../../.vitepress/theme/components/ChallengeList.vue')
  ChallengeList = mod.default
})

describe('ChallengeList', () => {
  it('renders a card for each challenge', async () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    // Switch to grid view (default is now list)
    await wrapper.find('[data-view-mode="grid"]').trigger('click')
    const cards = wrapper.findAll('[data-challenge-card]')
    expect(cards).toHaveLength(3)
  })

  it('renders challenge title in each card', () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    expect(wrapper.text()).toContain('SQL Injection Demo')
    expect(wrapper.text()).toContain('PHP File Inclusion Demo')
  })

  it('renders difficulty and category badges', () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    expect(wrapper.text()).toContain('easy')
    expect(wrapper.text()).toContain('web')
  })

  it('each card contains a link to the challenge page', async () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    // Switch to grid view (default is now list)
    await wrapper.find('[data-view-mode="grid"]').trigger('click')
    const links = wrapper.findAll('a[data-challenge-link]')
    expect(links).toHaveLength(3)
    const hrefs = links.map((l) => l.attributes('href'))
    expect(hrefs.some((h) => h?.includes('sqli-demo'))).toBe(true)
    expect(hrefs.some((h) => h?.includes('php-demo'))).toBe(true)
  })

  it('renders zero-padded id number for each card', () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    expect(wrapper.text()).toContain('#001')
    expect(wrapper.text()).toContain('#002')
    expect(wrapper.text()).toContain('#003')
  })

  it('applies semantic difficulty badge class for hard difficulty', () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    const hardBadge = wrapper.findAll('.ch-badge-hard')
    expect(hardBadge.length).toBeGreaterThan(0)
  })
})

// A short link nobody can see is a short link nobody hands out. The list is
// where a teacher picks one, so it is where the link has to be readable and
// copyable — and copying must not take them off the page they were copying from.
describe('ChallengeList short links', () => {
  it('shows each row its own short link', () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    const links = wrapper.findAll('[data-short-link]').map((el) => el.text())
    expect(links).toContain(`${DISPLAY_ORIGIN}/en/c/001`)
    expect(links).toContain(`${DISPLAY_ORIGIN}/en/c/003`)
  })

  it('gives the Traditional Chinese list its own locale-coded links, whatever the runtime locale (0008 F2, F9)', () => {
    mockLocaleIndex.value = 'zh-TW'
    const wrapper = mount(ChallengeList, {
      props: { lists: listsOf(mockChallenges) },
      // The runtime locale is English, so only the page's locale can explain a zh-TW link.
      global: { plugins: [runtimeI18n('en')] },
    })
    const links = wrapper.findAll('[data-short-link]').map((el) => el.text())
    expect(links).toContain(`${DISPLAY_ORIGIN}/zh-TW/c/001`)
    expect(links.some((l) => l.includes('/zh/c/'))).toBe(false)
    expect(wrapper.find('[data-copy-link]').attributes('aria-label')).toBe(zhTW.short_link.copy_label)
  })

  it('does not navigate when the copy control is activated', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
      writable: true,
    })

    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    const row = wrapper.findAll('a').find((a) => a.find('[data-copy-link]').exists())
    expect(row).toBeDefined()

    // The row is an anchor and the button sits inside it. Only stopping
    // propagation keeps the click off the row; asserting on the button alone
    // would pass even if it bubbled.
    const onRowClick = vi.fn()
    row!.element.addEventListener('click', onRowClick)

    await row!.find('[data-copy-link]').trigger('click')

    expect(writeText).toHaveBeenCalledWith(`${SITE_ORIGIN}/en/c/001`)
    expect(onRowClick).not.toHaveBeenCalled()
  })
})

// D4, L17, L21 inside the list's row anchor: a plain primary click on the URL text is prevented and
// does not copy, so the row does not open; a click with a modifier key is not prevented, so the
// row's link opens as a link does; and a click on the rest of the row, its title, still opens it.
// The row anchor's own listener runs after the URL text's, reads the flag, and then stops
// happy-dom from following the link.
describe.each(['short', 'page'] as const)('ChallengeList URL text clicks in %s mode', (m) => {
  // Attached: the control listens on `window`, ahead of VitePress's router, so the event has to
  // reach it.
  const mounted: { unmount: () => void }[] = []
  beforeEach(() => {
    mockMode.value = m
  })
  afterEach(() => {
    while (mounted.length) mounted.pop()!.unmount()
  })

  function firstRow(localeIndex: 'root' | 'zh-TW') {
    mockLocaleIndex.value = localeIndex
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true, writable: true })
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) }, attachTo: document.body })
    mounted.push(wrapper)
    const row = wrapper.findAll('a.ch-list-row')[0]
    const seen: boolean[] = []
    row.element.addEventListener('click', (e) => { seen.push(e.defaultPrevented); e.preventDefault() })
    const click = (target: Element, init: MouseEventInit = {}) => {
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init }))
      return seen.at(-1)
    }
    return { row, writeText, click }
  }

  it.each(['root', 'zh-TW'] as const)('prevents a plain primary click on the first row\'s URL text, localeIndex %s (L17)', async (localeIndex) => {
    const { row, writeText, click } = firstRow(localeIndex)
    expect(click(row.find('[data-short-link]').element)).toBe(true)
    await flushPromises()
    expect(writeText).not.toHaveBeenCalled()
  })

  it.each(['root', 'zh-TW'] as const)('leaves a modifier click on the URL text to the row\'s link, localeIndex %s (L21)', async (localeIndex) => {
    const { row, writeText, click } = firstRow(localeIndex)
    for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }]) {
      expect(click(row.find('[data-short-link]').element, init), JSON.stringify(init)).toBe(false)
    }
    await flushPromises()
    expect(writeText).not.toHaveBeenCalled()
  })

  it.each(['root', 'zh-TW'] as const)('does not prevent a plain click on the row\'s title, localeIndex %s', (localeIndex) => {
    const { row, click } = firstRow(localeIndex)
    const title = row.findAll('span').find((s) => s.text() === mockChallenges[0].title)
    expect(title).toBeDefined()
    expect(click(title!.element)).toBe(false)
  })
})

// What each row's control is given (N01, N02): its number, the row slug, and the page's locale,
// which differs here from the runtime locale tests/setup.ts installs (zh-TW), for its text, and
// the entry's own locale for the page it opens (spec 0008, F6; these fixtures are English pages).
describe('ChallengeList copy controls', () => {
  it.each([
    ['root', 'en'],
    ['zh-TW', 'zh-TW'],
  ] as const)('pass number, row slug and page locale with localeIndex %s (N01, N02)', async (localeIndex, locale) => {
    mockLocaleIndex.value = localeIndex
    const { default: ShortLinkShare } = await import('../../../.vitepress/theme/components/ShortLinkShare.vue')
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    const controls = wrapper.findAllComponents(ShortLinkShare)

    expect(controls.map((c) => c.props())).toEqual([
      { number: 1, slug: 'sqli-demo', locale, entryLocale: 'en' },
      { number: 2, slug: 'php-demo', locale, entryLocale: 'en' },
      { number: 3, slug: 'hard', locale, entryLocale: 'en' },
    ])
  })
})

// N04: in page mode the copied URL is SITE_ORIGIN + the page's path, with no base added, even
// where withBase prefixes one (the row's own href does carry it). Expected values are built from
// SITE_ORIGIN with plain string operations (T70/AC-C1).
describe('ChallengeList in page mode with a non-root base (N04)', () => {
  beforeEach(() => {
    mockMode.value = 'page'
    mockWithBase.prefix = MADE_UP_BASE
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      value: { writeText: vi.fn(() => Promise.resolve()) },
      configurable: true,
      writable: true,
    })
  })

  async function copiedFrom(challenges: ChallengeData[], locale: 'root' | 'zh-TW' | 'en' = 'root') {
    mockLocaleIndex.value = locale
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(challenges) } })
    const row = wrapper.findAll('a.ch-list-row')[0]
    await row.find('[data-copy-link]').trigger('click')
    await flushPromises()
    const writeText = navigator.clipboard.writeText as ReturnType<typeof vi.fn>
    return { copied: writeText.mock.calls[0]?.[0], href: row.attributes('href'), shown: row.find('[data-short-link]').text() }
  }

  it.each(['/challenge/sqli-demo', '/challenge/sqli-demo/'])('copies the page URL for the fixture url %s', async (url) => {
    const { copied, href, shown } = await copiedFrom([{ id: 1, number: 1, title: 'SQL', url, locale: 'en', difficulty: 'easy', category: 'web' }])
    expect(copied).toBe(`${SITE_ORIGIN}/challenge/sqli-demo/`)
    expect(shown).toBe(`${DISPLAY_ORIGIN}/challenge/sqli-demo/`)
    expect(href).toBe(`${MADE_UP_BASE}${url}`)
  })

  it('copies the Traditional Chinese page URL from a zh-TW row', async () => {
    const { copied, href } = await copiedFrom(
      [{ id: 3, number: 3, title: '摘錄', url: '/zh-TW/challenge/selected-excerpts/', locale: 'zh-TW', difficulty: 'easy', category: 'web' }],
      'zh-TW',
    )
    expect(copied).toBe(`${SITE_ORIGIN}/zh-TW/challenge/selected-excerpts/`)
    expect(href).toBe(`${MADE_UP_BASE}/zh-TW/challenge/selected-excerpts/`)
  })

  // S54: the page URL follows P (D68): the primary locale's pages have no segment, the other
  // locale's carry theirs. (P, list's localeIndex, entry locale, entry url, copied path)
  it.each([
    ['en', 'root', 'zh-TW', '/zh-TW/challenge/zh-only/', '/zh-TW/challenge/zh-only/'],
    ['en', 'zh-TW', 'en', '/challenge/sqli-demo/', '/challenge/sqli-demo/'],
    ['zh-TW', 'en', 'zh-TW', '/challenge/zh-only/', '/challenge/zh-only/'],
    ['zh-TW', 'en', 'en', '/en/challenge/sqli-demo/', '/en/challenge/sqli-demo/'],
    ['zh-TW', 'root', 'zh-TW', '/challenge/zh-only/', '/challenge/zh-only/'],
    ['zh-TW', 'root', 'en', '/en/challenge/sqli-demo/', '/en/challenge/sqli-demo/'],
  ] as const)('P = %s, list %s, a %s entry: copies, shows and links %s (S54, D68)', async (P, index, entryLocale, url, path) => {
    mockPrimaryLocale.value = P
    const { copied, href, shown } = await copiedFrom(
      [{ id: 7, number: 7, title: 'Entry', url, locale: entryLocale, difficulty: 'easy', category: 'web' }],
      index,
    )
    expect(copied).toBe(`${SITE_ORIGIN}${path}`)
    expect(shown).toBe(`${DISPLAY_ORIGIN}${path}`)
    expect(href).toBe(`${MADE_UP_BASE}${url}`)
  })
})

// L22 (D7): an entry's `url` is base-less, and the component adds the site base exactly once, in
// the row of the list view and in the card of the grid view. The lists are the merge's own output
// (0010-S17), for either primary locale and either page.
describe.each(['en', 'zh-TW'] as const)('ChallengeList hrefs under P = %s (L22)', (P) => {
  const T = P === 'en' ? 'zh-TW' : 'en'
  const lists = mergeLocaleChallenges({
    briefs: ['door-is-open', 'staff-only'].flatMap((slug) =>
      ([P, T] as const).map((locale) => ({
        locale, slug, url: locale === P ? `/challenge/${slug}/` : `/${locale}/challenge/${slug}/`,
        frontmatter: { title: `${slug} in ${locale}`, description: 'd' },
      })),
    ),
    declarations: new Map([
      ['door-is-open', { ok: true, value: { number: 1, category: 'web' } }],
      ['staff-only', { ok: true, value: { number: 4, category: 'web' } }],
    ]),
    locales: ['en', 'zh-TW'],
    primary: P,
  })

  beforeEach(() => {
    mockWithBase.prefix = '/repo'
    mockPrimaryLocale.value = P
  })

  it.each([['the primary page', P], ['the translation page', T]] as const)('every row and card href on %s carries the base once', async (_name, page) => {
    mockLocaleIndex.value = page === P ? 'root' : page
    const wrapper = mount(ChallengeList, { props: { lists } })
    const expected = lists[page].map((entry) => `/repo${entry.url}`)
    expect(expected).toHaveLength(2)
    expect(wrapper.findAll('a.ch-list-row').map((a) => a.attributes('href'))).toEqual(expected)
    await wrapper.find('[data-view-mode="grid"]').trigger('click')
    expect(wrapper.findAll('[data-challenge-card]').map((a) => a.attributes('href'))).toEqual(expected)
  })
})

// S53 (D48, A28): in short mode every numbered row has exactly one control, in the LIST's locale,
// whether its entry is translated or borrowed; an unnumbered row has none (0008 E10). The list's
// localeIndex is 'root' for the primary locale's list and the locale's own code for the other.
describe.each(['en', 'zh-TW'] as const)('ChallengeList short-mode controls by list locale and entry, P = %s (S53, A28)', (P) => {
  const entry = (locale: 'en' | 'zh-TW', n: number | undefined, slug: string, title: string): ChallengeData => ({
    id: n ?? 9, number: n, title, url: locale === P ? `/challenge/${slug}/` : `/${locale}/challenge/${slug}/`,
    locale, difficulty: 'easy', category: 'web',
  })

  describe.each(['en', 'zh-TW'] as const)('the %s list', (L) => {
    const other = L === 'en' ? 'zh-TW' : 'en'
    const list = [
      entry(L, 1, 'translated', 'Translated'),
      entry(other, 7, 'borrowed', 'Borrowed'),
      entry(L, undefined, 'plain', 'Plain'),
    ]
    const index = L === P ? 'root' : L

    beforeEach(() => {
      mockPrimaryLocale.value = P
      mockLocaleIndex.value = index
      mockMode.value = 'short'
    })

    it('renders one control per numbered row, in the list\'s locale, and none on the unnumbered row (mount)', async () => {
      const writeText = vi.fn(() => Promise.resolve())
      Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true, writable: true })
      const wrapper = mount(ChallengeList, { props: { lists: listsOf(list) } })
      const rows = wrapper.findAll('a.ch-list-row')
      // The row's text holds the range's address, which can hold a title: a repository named `Plain-CTF` (T-0092).
      const rowOf = (title: string) => rows.find((r) => r.text().replaceAll(DISPLAY_ORIGIN, '').includes(title))!
      for (const [title, n] of [['Translated', '001'], ['Borrowed', '007']]) {
        const row = rowOf(title)
        expect(row.findAll('[data-short-link]')).toHaveLength(1)
        expect(row.get('[data-short-link]').text()).toBe(`${DISPLAY_ORIGIN}/${L}/c/${n}`)
        await row.get('[data-copy-link]').trigger('click')
        await flushPromises()
        expect(writeText).toHaveBeenLastCalledWith(`${SITE_ORIGIN}/${L}/c/${n}`)
      }
      expect(rowOf('Plain').find('[data-short-link]').exists()).toBe(false)
      expect(rowOf('Plain').find('[data-copy-link]').exists()).toBe(false)
      expect(wrapper.findAll('[data-short-link]')).toHaveLength(2)
    })

    it('ships the same controls in the server-rendered HTML (renderToString)', async () => {
      const { createSSRApp, h } = await import('vue')
      const { renderToString } = await import('@vue/server-renderer')
      const app = createSSRApp({ render: () => h(ChallengeList, { lists: listsOf(list) }) })
      app.use(createI18n({
        legacy: false, locale: other, fallbackLocale: 'en', globalInjection: true,
        messages: { en, 'zh-TW': zhTW }, missingWarn: false, fallbackWarn: false,
      }))
      const html = await renderToString(app)
      expect(html).toContain(`${DISPLAY_ORIGIN}/${L}/c/001`)
      expect(html).toContain(`${DISPLAY_ORIGIN}/${L}/c/007`)
      expect(html).not.toContain(`/${other}/c/`)
      expect(html.match(/data-short-link/g)).toHaveLength(2)
    })
  })
})

// N05, N06: the #NNN badge and the grid view do not change with the mode.
describe.each(['short', 'page'] as const)('ChallengeList badge and grid in %s mode', (m) => {
  beforeEach(() => {
    mockMode.value = m
  })

  it('keeps the #NNN badge on every row (N05)', () => {
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    const badges = wrapper.findAll('a.ch-list-row').map((row) => row.find('span.font-mono').text())
    expect(badges).toEqual(['#001', '#002', '#003'])
  })

  it('renders no copy control in grid view (N06)', async () => {
    const { default: ShortLinkShare } = await import('../../../.vitepress/theme/components/ShortLinkShare.vue')
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    await wrapper.find('[data-view-mode="grid"]').trigger('click')
    expect(wrapper.findAll('[data-challenge-card]')).toHaveLength(3)
    expect(wrapper.find('[data-short-link]').exists()).toBe(false)
    expect(wrapper.findAllComponents(ShortLinkShare)).toHaveLength(0)
  })
})

// Progress written to the database and never drawn is progress only a teacher can
// read, out of an export file. These are the assertions that it reaches the learner.
//
// The fixture slugs come from the challenge URLs: the list keys progress by the slug
// segment of `url`, which is the same key `recordAttempt` writes under.
describe('ChallengeList completion markers', () => {
  async function mounted(records: any[] = [], props: Record<string, unknown> = {}) {
    mockListAllProgress.mockResolvedValue(records)
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges), ...props } })
    await flushPromises()
    return wrapper
  }

  const doneSlugsIn = (wrapper: any) =>
    wrapper.findAll('a').filter((a: any) => a.find('[data-challenge-done]').exists())
      .map((a: any) => a.attributes('href'))

  it('marks a completed challenge in list view', async () => {
    const wrapper = await mounted([progress('sqli-demo', 1756000000000)])
    expect(doneSlugsIn(wrapper)).toEqual(['/challenge/sqli-demo'])
  })

  it('marks a completed challenge in grid view', async () => {
    const wrapper = await mounted([progress('sqli-demo', 1756000000000)])
    await wrapper.find('[data-view-mode="grid"]').trigger('click')
    const cards = wrapper.findAll('[data-challenge-card]')
    expect(cards).toHaveLength(3)
    const marked = cards.filter((c: any) => c.find('[data-challenge-done]').exists())
    expect(marked.map((c: any) => c.attributes('href'))).toEqual(['/challenge/sqli-demo'])
  })

  // Attempts are not completion. A challenge opened seven times and never solved is a
  // challenge the learner has not solved, and a marker keyed off attempt activity would
  // tell them otherwise.
  it('does not mark a challenge that was attempted but never solved', async () => {
    const wrapper = await mounted([
      { challengeSlug: 'php-demo', firstCompletedAt: null, lastAttemptAt: 1756000009999, attemptCount: 7 },
    ])
    expect(doneSlugsIn(wrapper)).toEqual([])
  })

  it('gives the marker a text label', async () => {
    const wrapper = await mounted([progress('sqli-demo', 1756000000000)])
    expect(wrapper.get('[data-challenge-done]').text()).toContain('Solved')
  })

  // The same completion label also renders in the merged nav, which translates at the
  // page locale. Translated here against the vue-i18n runtime instead, the two would
  // say different words on the two surfaces of one zh-TW page — the runtime starts at
  // `en` and only catches up after hydration.
  //
  // The toolbar's own strings follow the page locale the same way (T-0060, fixed by T-0079);
  // the cases for them are the L23 ones below.
  it.each([
    ['root', 'Solved', 'Solved 1 of 3'],
    ['zh-TW', '已完成', '已完成 1 ／ 全部 3'],
  ] as const)('on a %s page the progress strings follow the page locale', async (pageLocale, badge, summary) => {
    mockLocaleIndex.value = pageLocale
    const wrapper = await mounted([progress('sqli-demo', 1756000000000)])
    expect(wrapper.get('[data-challenge-done]').text()).toContain(badge)
    expect(wrapper.get('[data-progress-summary]').text()).toBe(summary)
  })

  // D3, as rewritten. The first version of this reserved a fixed 68px slot on every row
  // and asserted only that the slot ELEMENT existed — deleting the width left it green
  // while the layout shift it was named after came back in full. The width was also the
  // defect: the title is the only shrinkable item on the line, so the reservation was
  // taken out of the title at every width, measured at 390px as 26.5px instead of
  // 102.5px, for every reader including one who has solved nothing.
  //
  // The rule now is placement, and these two assert it by structure: nothing is rendered
  // for an absent marker, and a present marker sits among the badges before the
  // auto-margined date that holds the row's free space.
  it('renders nothing at all for a challenge without a marker', async () => {
    const wrapper = await mounted([progress('sqli-demo', 1756000000000)])
    const unmarked = wrapper.findAll('a.ch-list-row')
      .filter(row => !row.find('[data-challenge-done]').exists())
    expect(unmarked.length).toBe(2)
    for (const row of unmarked) {
      expect(row.html()).not.toContain('data-challenge-done')
      expect(row.html()).not.toContain('min-w-[68px]')
    }
  })

  // Sibling order only. This asserts the marker is positioned where absorption CAN
  // happen — before the element that holds the row's free space — and it deliberately
  // does not claim absorption actually happens: happy-dom applies no stylesheet and
  // computes no layout, so there is no width at which this file could observe it. The
  // measurement that does is evidence/gates.txt G-E, which found that absorption stops
  // below ~430px and that the first version of this rule cost the title 75px.
  it('places the marker before the auto-margined date, inside the badge line', async () => {
    const wrapper = await mounted([progress('sqli-demo', 1756000000000)])
    const row = wrapper.findAll('a.ch-list-row')
      .find(r => r.find('[data-challenge-done]').exists())!
    const line = row.findAll('div')[0]
    const kids = Array.from(line.element.children) as HTMLElement[]
    const badgeAt = kids.findIndex(k => k.hasAttribute('data-challenge-done'))
    const autoAt = kids.findIndex(k => k.className.includes('ml-auto'))
    expect(badgeAt).toBeGreaterThan(-1)
    expect(autoAt).toBeGreaterThan(-1)
    // Before the auto margin: everything to its left keeps its position, and the free
    // space the auto margin holds is what absorbs the badge's width.
    expect(badgeAt).toBeLessThan(autoAt)
  })

  // A row with no marker must be byte-for-byte the row this component rendered before
  // completion existed. Anything rendered "just in case" fails this.
  it('renders an unmarked row identically with and without the feature having data', async () => {
    const withData = await mounted([progress('sqli-demo', 1756000000000)])
    const withoutData = await mounted([])
    const rowOf = (w: any, href: string) =>
      w.findAll('a.ch-list-row').find((r: any) => r.attributes('href') === href)!.html()
    expect(rowOf(withData, '/challenge/hard')).toBe(rowOf(withoutData, '/challenge/hard'))
  })

  // D2: the list is the surface where a per-challenge read would actually hurt — nine
  // queries today, one per challenge forever after. Measured: a mutation that turned
  // the single read into one read per challenge killed nothing in this file until this
  // assertion existed; the only call-count assertion was on the challenge page, which
  // renders one challenge and so cannot tell the two apart.
  it('reads the progress store once, not once per challenge', async () => {
    mockListAllProgress.mockResolvedValue([progress('sqli-demo', 1756000000000)])
    mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()
    expect(mockChallenges.length).toBeGreaterThan(1)
    expect(mockListAllProgress).toHaveBeenCalledTimes(1)
  })

  it('shows no marker before progress has been read', () => {
    mockListAllProgress.mockResolvedValue([progress('sqli-demo', 1756000000000)])
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    expect(wrapper.findAll('[data-challenge-done]')).toHaveLength(0)
  })

  // Progress decorates the entries the search, filter and sort state already chose. It
  // is not allowed to add one, remove one, or move one.
  it('does not change which challenges are rendered or their order', async () => {
    const before = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()
    const orderWithout = before.findAll('a.ch-list-row').map(a => a.attributes('href'))

    const after = await mounted([progress('sqli-demo', 1756000000000), progress('hard', 1756000001000)])
    expect(after.findAll('a.ch-list-row').map(a => a.attributes('href'))).toEqual(orderWithout)
  })
})

describe('ChallengeList progress summary', () => {
  async function summaryOf(records: any[], challenges = mockChallenges) {
    mockListAllProgress.mockResolvedValue(records)
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(challenges) } })
    await flushPromises()
    return { wrapper, text: wrapper.get('[data-progress-summary]').text() }
  }

  it('reports how many of the received challenges are completed', async () => {
    const { text } = await summaryOf([progress('sqli-demo', 1), progress('hard', 2)])
    expect(text).toContain('2')
    expect(text).toContain('3')
  })

  it('reports zero completed for a learner with no progress', async () => {
    const { text } = await summaryOf([])
    expect(text).toBe('Solved 0 of 3')
  })

  // The distinction the summary exists on: an empty map before any read means "nobody
  // looked yet", an empty map after one means "there is nothing". Only the second may be
  // stated as a number.
  it('shows no summary at all until a read has come back', () => {
    mockListAllProgress.mockReturnValue(new Promise(() => {}))
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    expect(wrapper.find('[data-progress-summary]').exists()).toBe(false)
  })

  it('shows a read error instead of a summary after failure', async () => {
    mockListAllProgress.mockRejectedValue(new Error('blocked'))
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()
    expect(wrapper.find('[data-progress-summary]').exists()).toBe(false)
    expect(wrapper.get('[data-progress-error]').text()).toContain('Unable to read')
  })

  // D7: the total is what the learner has to get through, not what the search box is
  // currently showing them. Typing must not appear to change how much they have done.
  it('does not change either number when the reader searches', async () => {
    const { wrapper, text } = await summaryOf([progress('sqli-demo', 1), progress('hard', 2)])
    // Fake timers before the keystroke, not after: the list debounces the query by
    // 300ms, and a timer scheduled under real timers is not one `advanceTimersByTime`
    // can reach. Installed the wrong way round this test filters nothing and then
    // passes, which is the failure it exists to rule out.
    vi.useFakeTimers()
    try {
      await wrapper.find('input[type="text"]').setValue('Hard')
      vi.advanceTimersByTime(400)
      await flushPromises()
      expect(wrapper.findAll('a.ch-list-row').length).toBeLessThan(3)
      expect(wrapper.get('[data-progress-summary]').text()).toBe(text)
    } finally {
      vi.useRealTimers()
    }
  })

  // A retired or renamed challenge leaves its progress row behind. Counted, it would
  // push the completed count past the total — "solved 4 of 3".
  it('ignores progress for a challenge that is no longer listed', async () => {
    const { text } = await summaryOf([
      progress('sqli-demo', 1), progress('hard', 2), progress('retired-long-ago', 3),
    ])
    expect(text).toContain('2')
    // English form. The first version searched for the zh-TW '3 ／ 3', but this helper
    // always mounts at page locale 'root', so the fullwidth separator could never appear
    // and the assertion could never fail for any value of the counts.
    expect(text).toBe('Solved 2 of 3')
  })
})

// D5: nothing is being lost here. The challenge page's persistence warning exists
// because writes failing means the learner's notes are not being saved; a missing
// decoration on a working list page is not that, and an alarm on a working page is
// its own defect.
describe('ChallengeList when progress cannot be read', () => {
  async function afterRejection() {
    mockListAllProgress.mockRejectedValue(new Error('challenge-tools is blocked by another tab'))
    const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()
    return wrapper
  }

  it('renders every challenge without a marker', async () => {
    const wrapper = await afterRejection()
    expect(wrapper.findAll('a.ch-list-row')).toHaveLength(3)
    expect(wrapper.findAll('[data-challenge-done]')).toHaveLength(0)
  })

  it('explains read failure without claiming zero completed', async () => {
    const wrapper = await afterRejection()
    expect(wrapper.find('[data-progress-summary]').exists()).toBe(false)
    expect(wrapper.get('[data-progress-error]').text()).toContain('Unable to read')
  })

  it('distinguishes unreadable progress from a successful empty read', async () => {
    mockListAllProgress.mockResolvedValue([])
    const ok = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()

    const failed = await afterRejection()
    expect(ok.find('[data-progress-error]').exists()).toBe(false)
    expect(ok.get('[data-progress-summary]').text()).toContain('0')
    expect(failed.get('[data-progress-error]').text()).toContain('Unable to read')
  })

  it('shows a read alert independently of write warnings', async () => {
    const wrapper = await afterRejection()
    expect(wrapper.findAll('[data-progress-error]')).toHaveLength(1)
    expect(wrapper.findAll('[data-persistence-warning]')).toHaveLength(0)
  })
})

// D1's other half, checked against a real server render rather than against a
// pre-mount snapshot in a browser-shaped environment.
//
// This matters because the two are not the same claim. `mount()` without flushing
// shows that markers are absent for a tick; `renderToString` shows what actually
// ships in the HTML file, where there is no mount, no hydration, and no visitor
// whose progress could be known. The static list is the same file for every reader,
// so a marker in it would be some other learner's answer.
describe('ChallengeList server rendering', () => {
  /** The list rendered on the server; the runtime locale can be set apart from the page's. */
  async function ssr(challenges: ChallengeData[] = mockChallenges, runtime: 'en' | 'zh-TW' = 'zh-TW') {
    const { createSSRApp, h } = await import('vue')
    const { renderToString } = await import('@vue/server-renderer')
    const app = createSSRApp({ render: () => h(ChallengeList, { lists: listsOf(challenges) }) })
    app.use(createI18n({
      legacy: false, locale: runtime, fallbackLocale: 'en', globalInjection: true,
      messages: { en, 'zh-TW': zhTW }, missingWarn: false, fallbackWarn: false,
    }))
    return await renderToString(app)
  }

  it('ships the mark of a borrowed entry in the page\'s locale, whatever the runtime locale (0008 E6)', async () => {
    mockLocaleIndex.value = 'zh-TW'
    const html = await ssr(BORROWED, 'en')
    expect(html).toContain('只有英文')
    expect(html).not.toContain('Traditional Chinese only')
    expect(html).toMatch(/lang="en"[^>]*>PHP Check</)
  })

  it('ships the English list\'s mark in the page\'s locale with a Traditional Chinese runtime (0008 E6)', async () => {
    mockLocaleIndex.value = 'root'
    const html = await ssr(CHINESE_ONLY, 'zh-TW')
    expect(html).toContain('Traditional Chinese only')
    expect(html).not.toContain('只有英文')
  })

  // B3-9/A32, under P = zh-TW (T = en): the same two SSR properties, mirrored.
  it('under P = zh-TW, ships the mark of a borrowed entry in the page\'s locale, whatever the runtime locale (A28, A32, 0008 E6)', async () => {
    mockPrimaryLocale.value = 'zh-TW'
    // The "Chinese list" under this P is localeIndex 'root' (the primary tree, zh-TW's own) —
    // matching the mounted-component mirror's own comment above (A32) — not 'en' (the English
    // list), where PHP Check would be native, not borrowed.
    mockLocaleIndex.value = 'root'
    const html = await ssr(BORROWED_ZH, 'en')
    expect(html).toContain('只有英文')
    expect(html).not.toContain('Traditional Chinese only')
    expect(html).toMatch(/lang="en"[^>]*>PHP Check</)
    // A28's link half, the row's real requirement, not a fixture echo: `pageLocale` (localeIndex
    // 'root' + P = zh-TW) is 'zh-TW', so the copy control's short link (`shortLinkPath`, not
    // the page-mode URL, which `challengePagePath` gives, D68) is `/zh-TW/c/005` — not the fixture's own
    // `c.url`, which the anchor's `href` merely echoes and this case does not test.
    expect(html).toContain(`${DISPLAY_ORIGIN}/zh-TW/c/005`)
  })

  it('under P = zh-TW, ships the English list\'s mark in the page\'s locale with a Traditional Chinese runtime (A28, A32, 0008 E6)', async () => {
    mockPrimaryLocale.value = 'zh-TW'
    // The "English list" under this P is localeIndex 'en', not 'root'.
    mockLocaleIndex.value = 'en'
    const html = await ssr(CHINESE_ONLY_ZH, 'zh-TW')
    expect(html).toContain('Traditional Chinese only')
    expect(html).not.toContain('只有英文')
  })

  it('ships no completion marker, even for a challenge that is completed', async () => {
    mockListAllProgress.mockResolvedValue([progress('sqli-demo', 1756000000000)])
    const html = await ssr()
    expect(html).toContain('SQL Injection Demo')
    // Keyed on the badge's class, not on its label. The label string also appears in
    // the explanatory comment the server renderer emits verbatim, so a substring test
    // on the words fails for the wrong reason. (An earlier version of this comment gave
    // the progress summary as the reason; that was true before the summary was gated on
    // the read settling, and the very next test in this block now asserts the opposite.)
    expect(html).not.toContain('ch-badge-done')
  })

  it('reads no storage during the render', async () => {
    mockListAllProgress.mockResolvedValue([progress('sqli-demo', 1756000000000)])
    await ssr()
    expect(mockListAllProgress).not.toHaveBeenCalled()
  })

  // The total is knowable on the server — it is the prop's length — but the completed
  // half is not, so the pair is not shipped at all. An earlier version shipped
  // "Solved 0 of 3": a claim about a visitor the build has never met, permanent for a
  // no-JS reader and for a crawler, and false for anyone who had solved something.
  it('ships no progress summary at all', async () => {
    mockListAllProgress.mockResolvedValue([progress('sqli-demo', 1756000000000), progress('hard', 1)])
    const html = await ssr()
    // Comments stripped first: Vue's server renderer emits template comments verbatim,
    // and the comment above this element explains itself using the very words the
    // assertion looks for. Checking raw HTML fails on the explanation, not on a render.
    // The range's address goes too: each numbered row ships it, and a repository can be named `CTF-Solved` (T-0092).
    const rendered = html.replace(/<!--[\s\S]*?-->/g, '').replaceAll(DISPLAY_ORIGIN, '')
    expect(rendered).not.toContain('data-progress-summary')
    expect(rendered).not.toContain('Solved')
    expect(rendered).not.toContain('已完成')
  })
})

// The build hands this component `/challenge/door-is-open/`; the recorder writes under
// `door-is-open`. If the two disagree the markers are simply never shown, and every
// assertion above still passes because the fixtures agree with each other.
describe('ChallengeList progress keys', () => {
  it('matches a stored slug against the trailing-slash URL the build emits', async () => {
    mockListAllProgress.mockResolvedValue([progress('door-is-open', 1756000000000)])
    const wrapper = mount(ChallengeList, {
      props: {
        lists: listsOf([
          { id: 1, number: 1, title: 'The Door Is Open', url: '/challenge/door-is-open/', locale: 'en', difficulty: 'easy', category: 'web' },
          { id: 2, number: 2, title: 'Staff Only', url: '/challenge/staff-only/', locale: 'en', difficulty: 'easy', category: 'web' },
        ] as ChallengeData[]),
      },
    })
    await flushPromises()
    const marked = wrapper.findAll('a.ch-list-row')
      .filter(a => a.find('[data-challenge-done]').exists())
      .map(a => a.attributes('href'))
    expect(marked).toEqual(['/challenge/door-is-open/'])
  })

  // L31: the solved badge keys on the last path segment, so every URL shape the merge emits (with or
  // without a locale segment, with or without the trailing slash) resolves to the stored slug.
  describe.each(['en', 'zh-TW'] as const)('under P = %s', (P) => {
    beforeEach(() => {
      mockPrimaryLocale.value = P
    })

    it.each(['/challenge/s', '/challenge/s/', '/en/challenge/s', '/en/challenge/s/', '/zh-TW/challenge/s', '/zh-TW/challenge/s/'])(
      'shows the solved badge on the row of %s (L31)',
      async (url) => {
        mockListAllProgress.mockResolvedValue([progress('s', 1756000000000)])
        const wrapper = mount(ChallengeList, {
          props: { lists: listsOf([
            { id: 1, number: 1, title: 'Solved one', url, locale: P, difficulty: 'easy', category: 'web' },
            { id: 2, number: 2, title: 'Other', url: '/challenge/other/', locale: P, difficulty: 'easy', category: 'web' },
          ] as ChallengeData[]) },
        })
        await flushPromises()
        const marked = wrapper.findAll('a.ch-list-row').filter((a) => a.find('[data-challenge-done]').exists()).map((a) => a.attributes('href'))
        expect(marked).toEqual([url])
      },
    )
  })
})


it('retries progress after a failure and renders the recovered completion count', async () => {
  mockListAllProgress.mockRejectedValueOnce(new Error('blocked'))
  const wrapper = mount(ChallengeList, { props: { lists: listsOf(mockChallenges) } })
  await flushPromises()
  mockListAllProgress.mockResolvedValue([{ challengeSlug: 'sqli-demo', firstCompletedAt: 1 }])
  await wrapper.get('[data-progress-retry]').trigger('click')
  await flushPromises()
  expect(wrapper.find('[data-progress-error]').exists()).toBe(false)
  expect(wrapper.get('[data-progress-summary]').text()).toContain('1')
  expect(mockListAllProgress).toHaveBeenCalledTimes(2)
})

/**
 * What this page says while progress is withheld.
 *
 * Progress is released by the shared-machine decision, and that decision is now asked for
 * on the challenge pages only — so a learner who lands here first is not asked, and the
 * pair of numbers has nothing to report. Leaving the place blank tells them nothing: the
 * numbers are not merely late, they are waiting on something the learner has to do, and
 * doing it is one click away.
 *
 * Two withheld states and they are not the same. While the check is still running the
 * numbers can appear on the next tick, and an instruction to go and open a challenge would
 * be withdrawn as soon as it was read. Only once the check has settled on "there is
 * something here and nobody has answered for it" is there anything to instruct.
 *
 * The gate's module state outlives a test file — it is module-level by design, because one
 * browser session asks one question — so each case here resets the modules and drives the
 * real gate rather than stubbing the answer.
 */
describe('ChallengeList while the shared-machine choice is unanswered', () => {
  async function mountWith({ answered }: { answered: boolean }) {
    vi.resetModules()
    sessionStorage.clear()
    // Something is stored, and this browser session has not been asked about it.
    mockHasAnyStoredData.mockResolvedValue(true)
    const gate = await import('../../../.vitepress/theme/composables/useSessionGate')
    if (answered) await gate.useSessionGate().evaluate()
    const mod = await import('../../../.vitepress/theme/components/ChallengeList.vue')
    const wrapper = mount(mod.default, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()
    return wrapper
  }

  it('tells the learner what to do once the check has settled', async () => {
    const wrapper = await mountWith({ answered: true })
    expect(wrapper.find('[data-progress-summary]').exists()).toBe(false)
    expect(wrapper.get('[data-progress-blocked]').text()).toContain('challenge')
  })

  it('claims no completed count and no total', async () => {
    const wrapper = await mountWith({ answered: true })
    const text = wrapper.get('[data-progress-blocked]').text()
    // Not "Solved 0 of 3": a number here would be a statement about a learner this page
    // has not been allowed to look up.
    expect(text).not.toMatch(/\d/)
    expect(wrapper.findAll('[data-challenge-done]')).toHaveLength(0)
  })

  it('says nothing while the check is still running', async () => {
    const wrapper = await mountWith({ answered: false })
    expect(wrapper.find('[data-progress-blocked]').exists()).toBe(false)
    expect(wrapper.find('[data-progress-summary]').exists()).toBe(false)
  })

  it('shows the numbers, not the message, once the choice has been answered', async () => {
    vi.resetModules()
    sessionStorage.clear()
    mockHasAnyStoredData.mockResolvedValue(true)
    const gate = await import('../../../.vitepress/theme/composables/useSessionGate')
    const g = gate.useSessionGate()
    await g.evaluate()
    await g.keepExistingData()
    const mod = await import('../../../.vitepress/theme/components/ChallengeList.vue')
    const wrapper = mount(mod.default, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()

    expect(wrapper.find('[data-progress-blocked]').exists()).toBe(false)
    expect(wrapper.get('[data-progress-summary]').text()).toContain('0')
  })

  it('lets a read failure outrank the message', async () => {
    // Access was granted and the read then rejected. The failure is about this device and
    // has a retry; telling the learner to go and answer a question they have already
    // answered would send them somewhere that fixes nothing.
    vi.resetModules()
    sessionStorage.clear()
    sessionStorage.setItem('wxl-session-gate', 'decided')
    mockListAllProgress.mockRejectedValue(new Error('challenge-tools is blocked by another tab'))
    const mod = await import('../../../.vitepress/theme/components/ChallengeList.vue')
    const wrapper = mount(mod.default, { props: { lists: listsOf(mockChallenges) } })
    await flushPromises()

    expect(wrapper.get('[data-progress-error]').exists()).toBe(true)
    expect(wrapper.find('[data-progress-blocked]').exists()).toBe(false)
  })
})

// Spec 0008, E2, E3, E6, E8–E10, F3, F6, F10: an entry borrowed from the other locale carries the
// mark named in the page's locale and its own language, opens the page it has, and gives the
// list's short link or that page's URL. The runtime locale is set apart from the page's, so only
// the page's locale can explain the mark.
describe('ChallengeList with an untranslated entry', () => {
  // Both match the text without the range's address, which a row shows and which can hold a title: a
  // repository named `Unnumbered` (T-0092). A card shows no address today.
  const rowOf = (wrapper: ReturnType<typeof mount>, title: string) =>
    wrapper.findAll('a.ch-list-row').find((r) => r.text().replaceAll(DISPLAY_ORIGIN, '').includes(title))!
  const cardOf = (wrapper: ReturnType<typeof mount>, title: string) =>
    wrapper.findAll('[data-challenge-card]').find((r) => r.text().replaceAll(DISPLAY_ORIGIN, '').includes(title))!
  async function toGrid(wrapper: ReturnType<typeof mount>) {
    // The button's title follows the page's locale (CS8), which these cases set apart from the runtime's;
    // either table's value finds it.
    const titles = [en.challenge_list.view_mode_grid, zhTW.challenge_list.view_mode_grid]
    await wrapper.findAll('button').find((b) => titles.includes(b.attributes('title') ?? ''))!.trigger('click')
  }
  const mountList = (challenges: ChallengeData[], page: 'root' | 'zh-TW' | 'en', runtime: 'en' | 'zh-TW') => {
    mockLocaleIndex.value = page
    return mount(ChallengeList, { props: { lists: listsOf(challenges) }, global: { plugins: [runtimeI18n(runtime)] } })
  }

  it('marks a borrowed entry 只有英文 in list and grid view, with lang="en", and opens the English page (E2, E6)', async () => {
    const wrapper = mountList(BORROWED, 'zh-TW', 'en')
    const row = rowOf(wrapper, 'PHP Check')
    expect(row.get('[data-locale-mark]').text()).toBe('只有英文')
    expect(row.get('[data-row-title]').attributes('lang')).toBe('en')
    expect(row.findAll('[lang="en"]').map((e) => e.text())).toContain('Checks a PHP form')
    expect(row.attributes('href')).toBe('/challenge/v05-php-check/')
    await toGrid(wrapper)
    const card = cardOf(wrapper, 'PHP Check')
    expect(card.get('[data-locale-mark]').text()).toBe('只有英文')
    expect(card.findAll('[lang="en"]').map((e) => e.text())).toEqual(expect.arrayContaining(['PHP Check', 'Checks a PHP form']))
  })

  it('puts no mark and no lang on a translated entry', async () => {
    const wrapper = mountList(BORROWED, 'zh-TW', 'en')
    const row = rowOf(wrapper, '知的必要')
    expect(row.find('[data-locale-mark]').exists()).toBe(false)
    expect(row.find('[lang]').exists()).toBe(false)
  })

  it('gives the list\'s short link in short mode and the English page in page mode, its texts in zh-TW (F3, F6, F10)', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true, writable: true })
    mockMode.value = 'short'
    let row = rowOf(mountList(BORROWED, 'zh-TW', 'en'), 'PHP Check')
    expect(row.get('[data-short-link]').text()).toBe(`${DISPLAY_ORIGIN}/zh-TW/c/005`)
    expect(row.get('[data-copy-link]').attributes('aria-label')).toBe(zhTW.short_link.copy_label)
    await row.get('[data-copy-link]').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith(`${SITE_ORIGIN}/zh-TW/c/005`)
    expect(row.get('[data-copy-status]').text()).toBe(zhTW.short_link.copied)
    mockMode.value = 'page'
    row = rowOf(mountList(BORROWED, 'zh-TW', 'en'), 'PHP Check')
    expect(row.get('[data-short-link]').text()).toBe(`${DISPLAY_ORIGIN}/challenge/v05-php-check/`)
    mockMode.value = 'short'
  })

  it('gives an unnumbered borrowed entry no short link in either mode (E10)', () => {
    for (const mode of ['short', 'page'] as const) {
      mockMode.value = mode
      expect(rowOf(mountList(BORROWED, 'zh-TW', 'en'), 'Unnumbered').find('[data-short-link]').exists()).toBe(false)
    }
    mockMode.value = 'short'
  })

  it('marks a Traditional Chinese-only entry in the English list, gives it /en/c/007 in short mode, and its page in page mode (E3, S53, D48)', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true, writable: true })
    mockMode.value = 'short'
    const row = rowOf(mountList(CHINESE_ONLY, 'root', 'zh-TW'), '只有中文')
    expect(row.get('[data-locale-mark]').text()).toBe('Traditional Chinese only')
    expect(row.get('[data-row-title]').attributes('lang')).toBe('zh-TW')
    expect(row.findAll('[lang="zh-TW"]').map((e) => e.text())).toContain('中文摘要')
    expect(row.findAll('[data-short-link]')).toHaveLength(1)
    expect(row.get('[data-short-link]').text()).toBe(`${DISPLAY_ORIGIN}/en/c/007`)
    await row.get('[data-copy-link]').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith(`${SITE_ORIGIN}/en/c/007`)
    mockMode.value = 'page'
    expect(rowOf(mountList(CHINESE_ONLY, 'root', 'zh-TW'), '只有中文').get('[data-short-link]').text())
      .toBe(`${DISPLAY_ORIGIN}/zh-TW/challenge/zh-only/`)
    mockMode.value = 'short'
  })

  it('marks a Traditional Chinese-only entry in the English list\'s grid view too (E3, E6)', async () => {
    const wrapper = mountList(CHINESE_ONLY, 'root', 'zh-TW')
    await toGrid(wrapper)
    expect(cardOf(wrapper, '只有中文').get('[data-locale-mark]').text()).toBe('Traditional Chinese only')
  })

  // S1-8/A32, under P = zh-TW (T = en): representative mirrors of the two marking properties
  // above, both P × localeIndex {'root', T's code}.
  it('under P = zh-TW, marks a borrowed entry 只有英文 in list and grid view, with lang="en", and opens the English page (A32, E2, E6)', async () => {
    mockPrimaryLocale.value = 'zh-TW'
    // The "Chinese list" under this P is localeIndex 'root' (the primary tree, zh-TW's own),
    // not 'en' — mounting at 'en' would put the entry's own locale on its own list page,
    // where it is native, not borrowed.
    const wrapper = mountList(BORROWED_ZH, 'root', 'en')
    const row = rowOf(wrapper, 'PHP Check')
    expect(row.get('[data-locale-mark]').text()).toBe('只有英文')
    expect(row.get('[data-row-title]').attributes('lang')).toBe('en')
    expect(row.findAll('[lang="en"]').map((e) => e.text())).toContain('Checks a PHP form')
    // A28's link half, the row's real requirement, not a fixture echo: same reasoning as the
    // SSR mirror above — `pageLocale` is 'zh-TW' here (localeIndex 'root' + P = zh-TW), so the
    // copy control's short link is `/zh-TW/c/005`, not the fixture's own `c.url` (which `href`
    // only echoes and is not computed from `primaryLocale()` at all).
    expect(row.get('[data-short-link]').text()).toBe(`${DISPLAY_ORIGIN}/zh-TW/c/005`)
    await toGrid(wrapper)
    const card = cardOf(wrapper, 'PHP Check')
    expect(card.get('[data-locale-mark]').text()).toBe('只有英文')
    expect(card.findAll('[lang="en"]').map((e) => e.text())).toEqual(expect.arrayContaining(['PHP Check', 'Checks a PHP form']))
  })

  it('under P = zh-TW, marks a Traditional Chinese-only entry in the English list, gives it /en/c/007 in short mode, and its page in page mode (A32, E3, S53, S54, D48)', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true, writable: true })
    mockMode.value = 'short'
    mockPrimaryLocale.value = 'zh-TW'
    // The "English list" under this P is localeIndex 'en', not 'root' (which is zh-TW, the
    // primary, here).
    const row = rowOf(mountList(CHINESE_ONLY_ZH, 'en', 'zh-TW'), '只有中文')
    expect(row.get('[data-locale-mark]').text()).toBe('Traditional Chinese only')
    expect(row.get('[data-row-title]').attributes('lang')).toBe('zh-TW')
    expect(row.findAll('[lang="zh-TW"]').map((e) => e.text())).toContain('中文摘要')
    expect(row.findAll('[data-short-link]')).toHaveLength(1)
    expect(row.get('[data-short-link]').text()).toBe(`${DISPLAY_ORIGIN}/en/c/007`)
    await row.get('[data-copy-link]').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith(`${SITE_ORIGIN}/en/c/007`)
    // Page mode: the entry is zh-TW's, the primary locale's, so its page has no locale segment (D68).
    mockMode.value = 'page'
    expect(rowOf(mountList(CHINESE_ONLY_ZH, 'en', 'zh-TW'), '只有中文').get('[data-short-link]').text())
      .toBe(`${DISPLAY_ORIGIN}/challenge/zh-only/`)
    mockMode.value = 'short'
  })

  it('under P = zh-TW, marks a Traditional Chinese-only entry in the English list\'s grid view too (A32, E3, E6)', async () => {
    mockPrimaryLocale.value = 'zh-TW'
    const wrapper = mountList(CHINESE_ONLY_ZH, 'en', 'zh-TW')
    await toGrid(wrapper)
    expect(cardOf(wrapper, '只有中文').get('[data-locale-mark]').text()).toBe('Traditional Chinese only')
  })

  it('finds a borrowed entry by its English title and summary, and keeps it under its filters and counts (E8)', async () => {
    const wrapper = mountList(BORROWED, 'zh-TW', 'en')
    expect(wrapper.text()).toContain(`3 ${zhTW.challenge_list.count_suffix}`)
    const search = wrapper.get('input[type="text"]')
    // The list debounces the query by 300 ms; fake timers before the keystroke, as above.
    vi.useFakeTimers()
    try {
      for (const q of ['php check', 'checks a php']) {
        await search.setValue(q)
        vi.advanceTimersByTime(300)
        await flushPromises()
        expect(wrapper.findAll('a.ch-list-row').map((r) => r.text())).toEqual([expect.stringContaining('PHP Check')])
      }
      await search.setValue('')
      vi.advanceTimersByTime(300)
      await flushPromises()
    } finally {
      vi.useRealTimers()
    }
    const [difficulty, category] = wrapper.findAll('select')
    await difficulty.setValue('hard')
    await category.setValue('綜合')
    expect(wrapper.findAll('a.ch-list-row').map((r) => r.text())).toEqual([expect.stringContaining('PHP Check')])
  })

  it('shows the solved badge on a borrowed entry by its slug, in list and grid view, and counts it (E9)', async () => {
    mockListAllProgress.mockResolvedValue([progress('v05-php-check', 1756000000000)])
    const wrapper = mountList(BORROWED, 'zh-TW', 'en')
    await flushPromises()
    expect(rowOf(wrapper, 'PHP Check').find('[data-challenge-done]').exists()).toBe(true)
    expect(wrapper.text()).toContain(zhTW.challenge_progress.progress_summary.replace('{completed}', '1').replace('{total}', '3'))
    await toGrid(wrapper)
    expect(cardOf(wrapper, 'PHP Check').find('[data-challenge-done]').exists()).toBe(true)
  })
})

// ─── 0010-S19 (T-0079): page-locale list strings, static and hydrated ────────────────────────────
type Lang = 'en' | 'zh-TW'
const tables: Record<Lang, typeof en> = { en, 'zh-TW': zhTW }
const otherOf = (l: Lang): Lang => (l === 'en' ? 'zh-TW' : 'en')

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

/** SSR with the build's runtime, then hydrate the HTML with a runtime of its own; `console.warn` is spied. */
async function ssrAndHydrate(lists: ChallengeLists | undefined, ssrRuntime: Lang, hydrateRuntime: Lang) {
  const { createSSRApp, h } = await import('vue')
  const { renderToString } = await import('@vue/server-renderer')
  const make = (runtime: Lang) => {
    const app = createSSRApp({ render: () => h(ChallengeList, { lists }) })
    app.use(runtimeI18n(runtime))
    return app
  }
  const html = await renderToString(make(ssrRuntime))
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  make(hydrateRuntime).mount(container)
  await flushPromises()
  return { html, container, warn }
}

/**
 * Mount with exactly one vue-i18n plugin. `tests/setup.ts` installs a global one, and a second one
 * makes Vue warn "already been registered" twice, which a case counting `console.warn` calls cannot have.
 */
function mountAlone(props: Record<string, unknown>, runtime: Lang) {
  const saved = config.global.plugins
  config.global.plugins = []
  try {
    return mount(ChallengeList, { props, global: { plugins: [runtimeI18n(runtime)] } })
  } finally {
    config.global.plugins = saved
  }
}

/** The list server-rendered with the given runtime locale, parsed into a detached container. */
async function ssrContainer(lists: ChallengeLists | undefined, runtime: Lang) {
  const { createSSRApp, h } = await import('vue')
  const { renderToString } = await import('@vue/server-renderer')
  const app = createSSRApp({ render: () => h(ChallengeList, { lists }) })
  app.use(runtimeI18n(runtime))
  const html = await renderToString(app)
  const container = document.createElement('div')
  container.innerHTML = html
  return { html, container }
}

/** `actual` is the page's table value and holds nothing of the other table's (L-§4.4: every pair differs). */
function expectPageValue(actual: string | null | undefined, page: Lang, read: (t: typeof en) => string) {
  expect(actual).toBe(read(tables[page]))
  expect(actual).not.toContain(read(tables[otherOf(page)]))
}

/** CS3-CS9 on the toolbar of a rendered list, each scoped to its own element. */
function expectToolbar(root: ParentNode, page: Lang, count: number, sortDir: 'asc' | 'desc' = 'asc') {
  const text = (el: Element | null | undefined) => el?.textContent ?? null
  expectPageValue(root.querySelector('input[type=text]')!.getAttribute('placeholder'), page, (t) => t.challenge_list.search_placeholder)
  const [difficulty, category, sort] = [...root.querySelectorAll('select')]
  expectPageValue(text(difficulty.querySelector('option[value=""]')), page, (t) => t.challenge_list.all_difficulties)
  expectPageValue(text(category.querySelector('option[value=""]')), page, (t) => t.challenge_list.all_categories)
  const sortKeys = ['id', 'difficulty', 'category', 'date'] as const
  const options = [...sort.querySelectorAll('option')]
  expect(options).toHaveLength(4)
  options.forEach((o, i) => expectPageValue(text(o), page, (t) => t.challenge_list[`sort_by_${sortKeys[i]}` as const]))
  expectPageValue(
    root.querySelector('[data-sort-dir]')!.getAttribute('title'), page,
    (t) => (sortDir === 'asc' ? t.challenge_list.sort_dir_asc : t.challenge_list.sort_dir_desc),
  )
  expectPageValue(root.querySelector('[data-view-mode="grid"]')!.getAttribute('title'), page, (t) => t.challenge_list.view_mode_grid)
  expectPageValue(root.querySelector('[data-view-mode="list"]')!.getAttribute('title'), page, (t) => t.challenge_list.view_mode_list)
  const countText = text(root.querySelector('[data-list-count]'))
  expect(countText).toBe(`${count} ${tables[page].challenge_list.count_suffix}`)
  expect(countText).not.toContain(tables[otherOf(page)].challenge_list.count_suffix)
}

/** The list in the order the page shows it first: sort by ID (the declared number) ascending. */
const byNumber = (list: ChallengeData[]) => [...list].sort((a, b) => (a.number ?? 0) - (b.number ?? 0))

describe.each(COMBOS)('ChallengeList page-locale strings, P=%s localeIndex=%s (L23)', (P, localeIndex, page) => {
  const other = otherOf(page)
  const lists = TWO_LISTS(P)

  beforeEach(() => {
    mockPrimaryLocale.value = P
    mockLocaleIndex.value = localeIndex
  })

  it('server-renders lists[pageLocale] and CS3–CS9 in the page locale', async () => {
    const { container } = await ssrContainer(lists, other)
    expect([...container.querySelectorAll('[data-row-title]')].map((e) => e.textContent)).toEqual(byNumber(lists[page]).map((e) => e.title))
    expectToolbar(container, page, lists[page].length)
  })

  it('mounts lists[pageLocale] and CS3–CS9 in the page locale; the sort-direction title follows its state', async () => {
    const wrapper = mount(ChallengeList, { props: { lists }, global: { plugins: [runtimeI18n(other)] } })
    expect(wrapper.findAll('[data-row-title]').map((e) => e.text())).toEqual(byNumber(lists[page]).map((e) => e.title))
    expectToolbar(wrapper.element, page, lists[page].length)
    await wrapper.get('[data-sort-dir]').trigger('click')
    expect(wrapper.get('[data-sort-dir]').attributes('data-sort-dir')).toBe('desc')
    expectToolbar(wrapper.element, page, lists[page].length, 'desc')
    await wrapper.get('[data-sort-dir]').trigger('click')
    expectToolbar(wrapper.element, page, lists[page].length, 'asc')
  })

  // L25 (CS10): the empty state is a page-locale string in the static HTML and after filtering to zero.
  it('server-renders the empty state and a zero count in the page locale (CS10)', async () => {
    const { container } = await ssrContainer({ en: [], 'zh-TW': [] }, other)
    expectPageValue(container.querySelector('.py-20 p')!.textContent, page, (t) => t.challenge_list.empty_state)
    expect(container.querySelectorAll('[data-row-title]')).toHaveLength(0)
    expectPageValue(container.querySelector('[data-list-count]')!.textContent, page, (t) => `0 ${t.challenge_list.count_suffix}`)
  })

  it('shows the empty state in the page locale once the search has filtered to zero, after the 300 ms debounce (CS10)', async () => {
    vi.useFakeTimers()
    try {
      const wrapper = mount(ChallengeList, { props: { lists }, global: { plugins: [runtimeI18n(other)] } })
      await wrapper.get('input[type="text"]').setValue('zzzz-no-match')
      vi.advanceTimersByTime(299)
      await flushPromises()
      expect(wrapper.findAll('[data-row-title]')).toHaveLength(lists[page].length)
      expect(wrapper.find('.py-20').exists()).toBe(false)
      vi.advanceTimersByTime(1)
      await flushPromises()
      expect(wrapper.findAll('[data-row-title]')).toHaveLength(0)
      expectPageValue(wrapper.get('.py-20 p').text(), page, (t) => t.challenge_list.empty_state)
      expectPageValue(wrapper.get('[data-list-count]').text(), page, (t) => `0 ${t.challenge_list.count_suffix}`)
    } finally {
      vi.useRealTimers()
    }
  })

  // T-0060's own case on a zh-TW page (built with runtime en, read with runtime zh-TW), and the same
  // pair on an English page, where the hydrate runtime is the other locale (L-c).
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('hydrates without changing CS3–CS9 and logs no Hydration warning', async () => {
    const { container, warn } = await ssrAndHydrate(lists, 'en', 'zh-TW')
    expect(warn.mock.calls.map((c) => String(c[0])).filter((m) => m.includes('Hydration'))).toEqual([])
    expect(warn).not.toHaveBeenCalled()
    expect([...container.querySelectorAll('[data-row-title]')].map((e) => e.textContent)).toEqual(byNumber(lists[page]).map((e) => e.title))
    expectToolbar(container, page, lists[page].length)
  })
})

// L24 (D44): the list's heading and its line under it come from the list page's own frontmatter,
// `title` and `subtitle`, and only when they are non-empty strings. Never `description`, which
// stays the site's `<meta name="description">` (L46).
const ABSENT = Symbol('absent')
const fmOf = (entries: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(entries).filter(([, v]) => v !== ABSENT))

describe.each(['en', 'zh-TW'] as const)('ChallengeList heading and subtitle from frontmatter, page %s (L24)', (page) => {
  beforeEach(() => {
    mockPrimaryLocale.value = page
    mockLocaleIndex.value = 'root'
  })

  it.each([
    ['a string', '挑戰', 1],
    ['empty', '', 0],
    ['absent', ABSENT, 0],
    ['a number', 42, 0],
  ] as const)('renders the h1 from the list page\'s frontmatter title: %s (L24)', async (_name, title, count) => {
    mockFrontmatter.value = fmOf({ title, subtitle: '選一道題目開始' })
    const { container } = await ssrContainer(TWO_LISTS(page), otherOf(page))
    const h1s = [...container.querySelectorAll('h1')]
    expect(h1s).toHaveLength(count)
    if (count) expect(h1s[0].textContent).toBe(title)
    expect(container.innerHTML).not.toContain('>Challenges<')
  })

  it.each([
    ['a string', '選一道題目開始', 1],
    ['empty', '', 0],
    ['absent', ABSENT, 0],
    ['an array', ['x'], 0],
  ] as const)('renders the line under the heading from the list page\'s frontmatter subtitle: %s (L24)', async (_name, subtitle, count) => {
    mockFrontmatter.value = fmOf({ title: '挑戰', subtitle })
    const { container } = await ssrContainer(TWO_LISTS(page), otherOf(page))
    const lines = [...container.querySelectorAll('header p')]
    expect(lines).toHaveLength(count)
    if (count) expect(lines[0].textContent).toBe(subtitle)
    expect(container.innerHTML).not.toContain('Choose a challenge to begin')
  })

  // C-1: `description` is the site's meta description; the list page never prints it.
  it('never prints the frontmatter description in place of a subtitle (L24, C-1)', async () => {
    mockFrontmatter.value = { title: '挑戰', description: 'D-ONLY-IN-THE-DESCRIPTION' }
    const { container, html } = await ssrContainer(TWO_LISTS(page), otherOf(page))
    expect(container.querySelector('header p')).toBeNull()
    expect(html).not.toContain('D-ONLY-IN-THE-DESCRIPTION')
  })
})

// L26 (D45): a date is the UTC calendar day in the page locale's tag, whatever the reader's zone and
// the runtime locale. The build runs in UTC and the reader's browser does not, so a zone-dependent
// format ships one day and hydrates to another.
const ZONES = ['UTC', 'Asia/Taipei', 'America/Los_Angeles'] as const
const utcDay = (tag: string, date: string) =>
  new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(date))

describe.each(['en', 'zh-TW'] as const)('ChallengeList dates, page %s (L26)', (page) => {
  const tag = LOCALE_LANG[page]
  const lists = TWO_LISTS(page)

  beforeEach(() => {
    mockPrimaryLocale.value = page
    mockLocaleIndex.value = 'root'
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  /**
   * Each entry's date element: its text is the UTC day, and an undated entry (charlie) shows none. The
   * list row keeps an empty date element for its right-aligned layout; the grid card renders no element.
   */
  function expectDates(root: ParentNode, itemSelector: string, dateAttr: string) {
    const items = [...root.querySelectorAll(itemSelector)]
    expect(items).toHaveLength(lists[page].length)
    for (const entry of lists[page]) {
      const item = items.find((el) => el.textContent!.includes(entry.title))!
      const date = item.querySelector(`[${dateAttr}]`)
      if (entry.date) expect(date?.textContent).toBe(utcDay(tag, entry.date))
      else if (dateAttr === 'data-row-date') expect(date?.textContent).toBe('')
      else expect(date).toBeNull()
    }
  }

  it.each(ZONES)('prints the UTC day in list and grid view, server-rendered and mounted, TZ %s', async (zone) => {
    vi.stubEnv('TZ', zone)
    // The guard: the zone took effect (open item L-d), or the cases below prove nothing.
    if (zone === 'Asia/Taipei') expect(new Date('2026-08-17T16:21:14.557Z').getDate()).toBe(18)
    if (zone === 'America/Los_Angeles') expect(new Date('2026-04-02').getDate()).toBe(1)
    expect(utcDay(tag, '2026-08-17T16:21:14.557Z')).toBe(page === 'en' ? 'Aug 17, 2026' : '2026年8月17日')
    expect(utcDay(tag, '2026-04-02')).toBe(page === 'en' ? 'Apr 2, 2026' : '2026年4月2日')

    const { container } = await ssrContainer(lists, otherOf(page))
    expectDates(container, 'a.ch-list-row', 'data-row-date')

    const wrapper = mount(ChallengeList, { props: { lists }, global: { plugins: [runtimeI18n(otherOf(page))] } })
    expectDates(wrapper.element, 'a.ch-list-row', 'data-row-date')
    await wrapper.get('[data-view-mode="grid"]').trigger('click')
    expectDates(wrapper.element, '[data-challenge-card]', 'data-card-date')
  })
})

// L27, L28 (0008 E6): an entry borrowed from the primary locale carries the mark in the page's locale
// and the borrowed text's `lang` in the static HTML and after mount; no entry of the primary list does,
// and neither does a list in which every challenge has both briefs (an upstream-shaped merge).
describe.each(['en', 'zh-TW'] as const)('ChallengeList borrowed entries and marks, P = %s (L27, L28)', (P) => {
  const T = otherOf(P)
  const rowOf = (root: ParentNode, slug: string) =>
    [...root.querySelectorAll('a.ch-list-row')].find((r) => r.textContent!.includes(`${slug} (`))!
  const cardOf = (root: ParentNode, slug: string) =>
    [...root.querySelectorAll('[data-challenge-card]')].find((r) => r.textContent!.includes(`${slug} (`))!

  beforeEach(() => {
    mockPrimaryLocale.value = P
  })

  /** `delta`, borrowed into page T's list from P: the mark in T's words, title and summary in `lang = P`. */
  function expectBorrowed(item: Element) {
    expect(item.querySelector('[data-locale-mark]')!.textContent).toBe(tables[T].missing_translation.mark)
    const langs = [...item.querySelectorAll('[lang]')]
    expect(langs.map((e) => e.getAttribute('lang'))).toEqual([P, P])
    expect(langs.map((e) => e.textContent!.trim())).toEqual([`delta (${P})`, `delta summary (${P})`])
  }
  function expectNative(item: Element) {
    expect(item.querySelector('[data-locale-mark]')).toBeNull()
    expect(item.querySelector('[lang]')).toBeNull()
  }

  it('marks the borrowed row in the static HTML of list T and leaves the other rows plain', async () => {
    mockLocaleIndex.value = T as 'zh-TW' | 'en'
    const { container } = await ssrContainer(TWO_LISTS(P), P)
    expectBorrowed(rowOf(container, 'delta'))
    for (const slug of ['alpha', 'bravo', 'charlie']) expectNative(rowOf(container, slug))
  })

  it('marks the borrowed card in the grid view of list T after mount and leaves the other cards plain', async () => {
    mockLocaleIndex.value = T as 'zh-TW' | 'en'
    const wrapper = mount(ChallengeList, { props: { lists: TWO_LISTS(P) }, global: { plugins: [runtimeI18n(P)] } })
    expectBorrowed(rowOf(wrapper.element, 'delta'))
    await wrapper.get('[data-view-mode="grid"]').trigger('click')
    expectBorrowed(cardOf(wrapper.element, 'delta'))
    for (const slug of ['alpha', 'bravo', 'charlie']) expectNative(cardOf(wrapper.element, slug))
  })

  it.each([['with a borrowed entry', false], ['upstream-shaped, every slug in both locales', true]] as const)(
    'puts no mark and no lang anywhere in the primary list, %s',
    async (_name, deltaInBoth) => {
      mockLocaleIndex.value = 'root'
      const lists = TWO_LISTS(P, deltaInBoth)
      const slugs = ['alpha', 'bravo', 'charlie', 'delta']
      const { container } = await ssrContainer(lists, T)
      expect(container.querySelectorAll('a.ch-list-row')).toHaveLength(4)
      for (const slug of slugs) expectNative(rowOf(container, slug))
      expect(container.querySelector('[data-locale-mark]')).toBeNull()
      const wrapper = mount(ChallengeList, { props: { lists }, global: { plugins: [runtimeI18n(T)] } })
      for (const slug of slugs) expectNative(rowOf(wrapper.element, slug))
      await wrapper.get('[data-view-mode="grid"]').trigger('click')
      for (const slug of slugs) expectNative(cardOf(wrapper.element, slug))
      expect(wrapper.find('[data-locale-mark]').exists()).toBe(false)
    },
  )
})

// L31 sort: list T holds the borrowed `delta` (number 20, between alpha 10 and bravo 30) and sorts like
// any other list; `charlie`'s null date sorts as 0.
describe.each(['en', 'zh-TW'] as const)('ChallengeList sort with a borrowed entry, P = %s (L31)', (P) => {
  const T = otherOf(P)
  beforeEach(() => {
    mockPrimaryLocale.value = P
    mockLocaleIndex.value = T as 'zh-TW' | 'en'
  })

  it.each([
    ['id', 'asc', ['alpha', 'delta', 'bravo', 'charlie']],
    ['id', 'desc', ['charlie', 'bravo', 'delta', 'alpha']],
    ['date', 'asc', ['charlie', 'alpha', 'bravo', 'delta']],
    ['date', 'desc', ['delta', 'bravo', 'alpha', 'charlie']],
  ] as const)('sorts by %s %s and keeps the borrowed mark', async (field, dir, order) => {
    const wrapper = mount(ChallengeList, { props: { lists: TWO_LISTS(P) }, global: { plugins: [runtimeI18n(P)] } })
    await wrapper.findAll('select')[2].setValue(field)
    if (dir === 'desc') await wrapper.get('[data-sort-dir]').trigger('click')
    expect(wrapper.get('[data-sort-dir]').attributes('data-sort-dir')).toBe(dir)
    expect(wrapper.findAll('[data-row-title]').map((e) => e.text().split(' ')[0])).toEqual(order)
    const delta = wrapper.findAll('a.ch-list-row').find((r) => r.text().includes('delta ('))!
    expect(delta.get('[data-locale-mark]').text()).toBe(tables[T].missing_translation.mark)
  })
})

// L32: a missing prop, an empty `lists` and a `lists` without the page locale's key all render an empty
// list in the page locale and do not throw. `{}` and the missing key are valid input and warn about
// nothing. (The missing prop's own warning is LW1's, L45, below.)
describe.each(['en', 'zh-TW'] as const)('ChallengeList with no list for the page, page %s (L32)', (page) => {
  const other = otherOf(page)
  afterEach(() => {
    vi.restoreAllMocks()
  })
  beforeEach(() => {
    mockPrimaryLocale.value = page
    mockLocaleIndex.value = 'root'
  })

  function expectEmpty(root: ParentNode) {
    expect(root.querySelectorAll('[data-row-title]')).toHaveLength(0)
    expectPageValue(root.querySelector('[data-list-count]')!.textContent, page, (t) => `0 ${t.challenge_list.count_suffix}`)
    expectPageValue(root.querySelector('.py-20 p')!.textContent, page, (t) => t.challenge_list.empty_state)
  }

  it.each([
    ['no prop', undefined, false],
    ['an empty object', {}, true],
    ['the other locale only', { [other]: TWO_LISTS(page)[other] }, true],
  ] as const)('renders the empty list in the page locale for %s, in SSR and after mount', async (_name, lists, silent) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = await ssrContainer(lists as ChallengeLists | undefined, other)
    expectEmpty(container)
    const wrapper = mountAlone({ lists }, other)
    expectEmpty(wrapper.element)
    if (silent) expect(warn).not.toHaveBeenCalled()
  })
})

// L45 / D131 (LW1): a page that still passes the old `challenges` prop gets an empty list, no fallback
// to it, and one warning per component instance that names the page and the rename. Only a missing
// prop warns (`{}` and a missing locale key are L32's, silent). The prop is optional so Vue's own
// "Missing required prop" warning does not make the count two (L-a).
const LW1 = (component: string, path = 'challenges.md') =>
  `${component}: the "lists" prop is missing on ${path}; pass :lists="data" from ../shared/challenges.data.ts (the "challenges" prop was renamed to "lists").`

describe.each(['en', 'zh-TW'] as const)('ChallengeList with the old prop, page %s (LW1)', (page) => {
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
    expect(root.querySelectorAll('[data-row-title]')).toHaveLength(0)
    expectPageValue(root.querySelector('[data-list-count]')!.textContent, page, (t) => `0 ${t.challenge_list.count_suffix}`)
    expectPageValue(root.querySelector('.py-20 p')!.textContent, page, (t) => t.challenge_list.empty_state)
  }

  it('server-renders an empty list and warns exactly once, with LW1', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { createSSRApp, h } = await import('vue')
    const { renderToString } = await import('@vue/server-renderer')
    const app = createSSRApp({ render: () => h(ChallengeList as any, old) })
    app.use(runtimeI18n(other))
    const container = document.createElement('div')
    container.innerHTML = await renderToString(app)
    expectEmpty(container)
    expect(warn).toHaveBeenCalledWith(LW1('ChallengeList'))
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('mounts an empty list and warns once, however often it re-renders', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mountAlone(old, other)
    expectEmpty(wrapper.element)
    expect(warn).toHaveBeenCalledWith(LW1('ChallengeList'))
    expect(warn).toHaveBeenCalledTimes(1)
    wrapper.vm.$forceUpdate()
    await wrapper.vm.$nextTick()
    await wrapper.get('[data-sort-dir]').trigger('click')
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('warns once per instance: two instances in one app give two warnings, and nothing else warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { createApp, h } = await import('vue')
    const app = createApp({ render: () => [h(ChallengeList as any, old), h(ChallengeList as any, old)] })
    app.use(runtimeI18n(other))
    app.mount(document.createElement('div'))
    expect(warn.mock.calls.filter((c) => c[0] === LW1('ChallengeList'))).toHaveLength(2)
    expect(warn).toHaveBeenCalledTimes(2)
  })

  it('names the page it is on', async () => {
    mockPage.value = { relativePath: 'en/challenges.md' }
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mountAlone(old, other)
    expect(warn).toHaveBeenCalledWith(LW1('ChallengeList', 'en/challenges.md'))
  })
})

// CS12 / D46: the difficulty labels and the declared values are not page-locale strings. They stay as
// written in both page locales and under either runtime locale.
describe.each(COMBOS)('ChallengeList literals and declared values, P=%s localeIndex=%s (CS12)', (P, localeIndex, page) => {
  const lists = TWO_LISTS(P)
  beforeEach(() => {
    mockPrimaryLocale.value = P
    mockLocaleIndex.value = localeIndex
  })

  function expectLiterals(root: ParentNode) {
    const [difficulty, category] = [...root.querySelectorAll('select')]
    expect([...difficulty.querySelectorAll('option')].slice(1).map((o) => o.textContent)).toEqual(['Easy', 'Medium', 'Hard', 'Mystery'])
    expect([...category.querySelectorAll('option')].slice(1).map((o) => o.textContent)).toEqual([...new Set(lists[page].map((c) => c.category))])
    expect([...category.querySelectorAll('option')].slice(1).map((o) => o.textContent)).toEqual(['web', '綜合'])
    for (const entry of lists[page]) {
      const row = [...root.querySelectorAll('a.ch-list-row')].find((r) => r.textContent!.includes(entry.title))!
      const badges = [...row.querySelectorAll('[class*="ch-badge"]')].map((b) => b.textContent)
      expect(badges).toEqual(expect.arrayContaining([entry.difficulty, entry.category]))
    }
  }

  it.each([['en'], ['zh-TW']] as const)('keeps them as written with runtime %s, server-rendered and mounted', async (runtime) => {
    const { container } = await ssrContainer(lists, runtime)
    expectLiterals(container)
    expectLiterals(mount(ChallengeList, { props: { lists }, global: { plugins: [runtimeI18n(runtime)] } }).element)
  })
})
