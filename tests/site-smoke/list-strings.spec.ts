import { test, expect, type Browser, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { localePath } from './localePath'
import { LOCALES, type Locale } from '../../.vitepress/locales.ts'

// 0010 L33, L46 (T-0079): on the test build (`WXL_SMOKE_PAGES=1 pnpm build`, served by `vitepress
// preview`), each list page and each home page shows its strings in its own locale in the HTML as
// served (JavaScript disabled) and after hydration, and the dates read the same in both states for a
// reader in UTC+8. That date check discriminates only when the build runs in UTC (`TZ=UTC`), as CI's
// site-smoke job sets; a build in UTC+8 passes it without testing D45. Every URL comes from `localePath` (D54) and every expected
// value from the string tables, the page's own frontmatter or the other state of the same page, never
// from a literal locale prefix or a literal string, so the same suite passes in a range whose
// primary locale is English (L-f).

const ROOT = process.cwd()

type Messages = {
  challenge_list: Record<string, string>
  home_content: Record<string, string>
}

/** The interface strings of a locale: the same JSON the theme renders from. */
const messages = (locale: Locale) =>
  JSON.parse(readFileSync(join(ROOT, `.vitepress/theme/i18n/messages/${locale}.json`), 'utf8')) as Messages

const otherOf = (locale: Locale): Locale => LOCALES.find((code) => code !== locale)!

/** A page's frontmatter, read with the `yaml` package from its source file under `platform/<locale>/`. */
function frontmatterOf(locale: Locale, file: string): Record<string, unknown> {
  const source = readFileSync(join(ROOT, 'platform', locale, file), 'utf8')
  const block = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  return (block ? parse(block[1]) : {}) as Record<string, unknown>
}

const baseURL = () => test.info().project.use.baseURL as string

/** A reader whose browser has JavaScript off: the HTML as served and nothing else. */
async function staticPage(browser: Browser) {
  const context = await browser.newContext({ baseURL: baseURL(), javaScriptEnabled: false })
  return { context, page: await context.newPage() }
}

/** A reader in the zone of the D45 defect (when the build runs in UTC, as CI's site-smoke job sets, this reader is UTC+8) who stored `locale`. */
async function hydratedPage(browser: Browser, locale: Locale) {
  const context = await browser.newContext({
    baseURL: baseURL(),
    timezoneId: 'Asia/Taipei',
    storageState: {
      cookies: [],
      origins: [{ origin: new URL(baseURL()).origin, localStorage: [{ name: 'wxl-locale', value: locale }] }],
    },
  })
  return { context, page: await context.newPage() }
}

/** As `missing-translation.spec.ts` waits: the app is mounted and the network has gone quiet. */
async function hydrated(page: Page) {
  await page.waitForFunction(() => Boolean((document.querySelector('#app') as { __vue_app__?: unknown } | null)?.__vue_app__))
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined)
}

const text = async (locator: ReturnType<Page['locator']>) => (await locator.first().textContent())?.trim() ?? null

/** What a list page shows: CS1-CS9 as texts and attributes, each read from its own element, plus the row dates. */
async function listSnapshot(page: Page) {
  const root = page.locator('div.max-w-screen-xl:has([data-list-count])')
  // The list's own header, whether it holds the h1, the subtitle, both or neither (a range may leave either out).
  const header = root.locator('header').first()
  const selects = root.locator('select')
  return {
    h1: (await header.locator('h1').count()) ? await text(header.locator('h1')) : null,
    subtitle: (await header.locator('p').count()) ? await text(header.locator('p')) : null,
    placeholder: await root.locator('input[type=text]').getAttribute('placeholder'),
    allDifficulties: await text(selects.nth(0).locator('option[value=""]')),
    allCategories: await text(selects.nth(1).locator('option[value=""]')),
    sortOptions: (await selects.nth(2).locator('option').allTextContents()).map((t) => t.trim()),
    sortDirTitle: await root.locator('[data-sort-dir]').getAttribute('title'),
    gridTitle: await root.locator('[data-view-mode="grid"]').getAttribute('title'),
    listTitle: await root.locator('[data-view-mode="list"]').getAttribute('title'),
    count: await text(root.locator('[data-list-count]')),
    rows: await root.locator('a.ch-list-row').count(),
    dates: (await root.locator('[data-row-date]').allTextContents()).map((t) => t.trim()),
  }
}

/** CS1-CS9 of `locale`'s list page: the frontmatter's heading and line, the table's strings, never the other table's. */
function expectListStrings(shot: Awaited<ReturnType<typeof listSnapshot>>, locale: Locale) {
  const own = messages(locale).challenge_list
  const foreign = messages(otherOf(locale)).challenge_list
  const fm = frontmatterOf(locale, 'challenges.md')
  // A range may leave the frontmatter title or subtitle out: then the element is absent, not empty.
  const given = (value: unknown) => (typeof value === 'string' && value !== '' ? value : null)
  expect(shot.h1).toBe(given(fm.title))
  expect(shot.subtitle).toBe(given(fm.subtitle))
  const strings: Array<[string | null, string, string]> = [
    [shot.placeholder, own.search_placeholder, foreign.search_placeholder],
    [shot.allDifficulties, own.all_difficulties, foreign.all_difficulties],
    [shot.allCategories, own.all_categories, foreign.all_categories],
    [shot.sortDirTitle, own.sort_dir_asc, foreign.sort_dir_asc],
    [shot.gridTitle, own.view_mode_grid, foreign.view_mode_grid],
    [shot.listTitle, own.view_mode_list, foreign.view_mode_list],
    [shot.count, `${shot.rows} ${own.count_suffix}`, foreign.count_suffix],
  ]
  ;(['id', 'difficulty', 'category', 'date'] as const).forEach((key, i) =>
    strings.push([shot.sortOptions[i], own[`sort_by_${key}`], foreign[`sort_by_${key}`]]),
  )
  expect(shot.sortOptions).toHaveLength(4)
  for (const [actual, expected, foreignValue] of strings) {
    expect(actual).toBe(expected)
    expect(actual).not.toContain(foreignValue)
  }
}

for (const L of LOCALES) {
  const path = localePath(L, 'challenges')

  test(`serves CS1–CS9 in the list locale with JavaScript disabled: ${path}`, async ({ browser }) => {
    const { context, page } = await staticPage(browser)
    try {
      await page.goto(path)
      const shot = await listSnapshot(page)
      expect(shot.rows, 'the list has rows').toBeGreaterThan(0)
      expectListStrings(shot, L)
    } finally {
      await context.close()
    }
  })

  test(`shows the same CS1–CS9 and dates after hydration: ${path}`, async ({ browser }) => {
    const served = await staticPage(browser)
    const reader = await hydratedPage(browser, L)
    try {
      await served.page.goto(path)
      const before = await listSnapshot(served.page)
      await reader.page.goto(path)
      await hydrated(reader.page)
      const after = await listSnapshot(reader.page)
      expectListStrings(after, L)
      expect(after.dates.length, 'the list has dated rows').toBeGreaterThan(0)
      // When the build runs in UTC, as CI's site-smoke job sets, and this reader is UTC+8, a zone-dependent date reads another day here.
      expect(after.dates).toEqual(before.dates)
      expect(after).toEqual(before)
    } finally {
      await served.context.close()
      await reader.context.close()
    }
  })
}

/** CH1: every `home_content` string of `locale`, none of the other table's, and the latest cards' dates. */
async function homeSnapshot(page: Page, locale: Locale) {
  const wrapper = page.locator('.home-content-wrapper')
  await expect(wrapper).toBeVisible()
  const own = messages(locale).home_content
  const foreign = messages(otherOf(locale)).home_content
  expect(Object.keys(own)).toHaveLength(12)
  for (const key of Object.keys(own)) {
    await expect(wrapper, `home_content.${key}`).toContainText(own[key])
    await expect(wrapper, `home_content.${key} (not the other table's)`).not.toContainText(foreign[key])
  }
  return (await wrapper.locator('[data-home-date]').allTextContents()).map((t) => t.trim())
}

for (const L of LOCALES) {
  const path = localePath(L)

  test(`shows CH1 in the home locale in both states: ${path}`, async ({ browser }) => {
    const served = await staticPage(browser)
    const reader = await hydratedPage(browser, L)
    try {
      await served.page.goto(path)
      const before = await homeSnapshot(served.page, L)
      await reader.page.goto(path)
      await hydrated(reader.page)
      const after = await homeSnapshot(reader.page, L)
      expect(before.length, 'the home has latest cards').toBeGreaterThan(0)
      expect(after).toEqual(before)
    } finally {
      await served.context.close()
      await reader.context.close()
    }
  })

  // L46: `subtitle` is its own key. The page's `<meta name="description">` stays the site's.
  test(`keeps the site description in <meta name="description"> and the subtitle only in header p: ${L}`, () => {
    const dist = (url: string) => readFileSync(join(ROOT, '.vitepress/dist', url.replace(/^\//, '').replace(/\/$/, '/index').replace(/^$/, 'index') + '.html'), 'utf8')
    const metaDescriptions = (html: string) => [...html.matchAll(/<meta\s+name="description"\s+content="([^"]*)"/g)].map((m) => m[1])
    const raw = frontmatterOf(L, 'challenges.md').subtitle
    // A range may leave the subtitle out (L24, D44): the description checks still run, the subtitle ones do not.
    const subtitle = typeof raw === 'string' && raw !== '' ? raw : null
    expect(frontmatterOf(L, 'index.md').description, 'the home page has no description of its own').toBeUndefined()

    const list = dist(localePath(L, 'challenges'))
    const home = dist(localePath(L))
    const siteDescription = metaDescriptions(home)
    expect(siteDescription).toHaveLength(1)
    expect(metaDescriptions(list)).toEqual(siteDescription)
    if (subtitle === null) return
    expect(siteDescription[0]).not.toBe(subtitle)
    const metaContents = [...list.matchAll(/<meta\b[^>]*\bcontent="([^"]*)"/g)].map((m) => m[1])
    for (const content of metaContents) expect(content).not.toContain(subtitle)
    // Once in the whole page, and that once is the text of the header's `p`.
    const occurrences = list.split(subtitle).length - 1
    expect(occurrences).toBe(1)
    expect(list).toMatch(new RegExp(`<header[^>]*>[\\s\\S]*?<p[^>]*>${subtitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</p>`))
  })
}
