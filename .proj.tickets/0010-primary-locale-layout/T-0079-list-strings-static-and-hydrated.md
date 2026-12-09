---
id: T-0079
title: Every Traditional Chinese list string is right in static HTML and after hydration
epic: 0010-primary-locale-layout
status: done
blocked_by: []
---

## Context

T-0060 (epic 0008, `pending`) found that the Traditional Chinese challenge list's toolbar stays
English in the static HTML and after hydration: the placeholder and the button titles use the
runtime `$t`, the static HTML is built with the runtime locale `en`, and Vue's hydration does not
re-apply element props. On 2026-11-06 the user took it into this epic; spec 0010 widens it (D44) and
this ticket replaces it (D55, D134). After T-0077 the primary locale is Traditional Chinese, so the
same defect reaches the page a learner sees at `/challenges` and the home page at `/` (D47).

The widened scope: every string of `ChallengeList` that is not data is a page-locale string or comes
from the list page's own frontmatter (`title`, and a new `subtitle` key, not `description`, so the
site-level `<meta name="description">` stays, L46); `HomeContent`'s strings are page-locale strings
(D47); both components format dates with the page locale's tag in UTC (D45); the difficulty literals
and declared values stay as written (D46); a missing `lists` prop renders an empty list and warns
once per component instance (LW1, D40, D131). The canonical table is L-§4.4.

**Files shared with T-0080.** This ticket and T-0080 are not ordered (both are blocked only by
T-0077), so they must not change the same file (workflow, stage 4). This ticket's built-site checks
(L33 and L46) go in the new `tests/site-smoke/list-strings.spec.ts`, which `playwright.site.config.ts`
already matches; it does not edit `tests/site-smoke/site-smoke.spec.ts` (T-0080's B71 and L41
checks), `GLOSSARY.md` (T-0077 writes LH3; T-0081 edits it for U135) or `platform/zh-TW/guide/notes.md`.
If stage 5 finds that a file of T-0080's must change here, stop and ask the user to order the two
tickets.

It needs the `lists` prop and `pageLocaleOf` from T-0077 (T6). T-0077 already makes the components
read `lists[pageLocaleOf(…)]`; this ticket makes their strings and dates follow the same page locale
and claims L23 with them. D55 named L18–L33 for the replacement; L18–L22 belong to the loader and
the merge, which T1 puts in T-0077, so this ticket carries L23–L33 as T6 states.

**Decisions to confirm before implementing:** D44 (the `subtitle` key, from the self-check), D45,
D47, D131. D134 (T-0060's status) is confirmed with this breakdown and applied when this ticket
lands.

Spec: `spec.en.md` revision 2, AC-22, AC-26, AC-57; `traceability.md` revision 2, D44–D47, D55,
D131, D134, L-§4.4, constraint T6, "Overridden contracts › Area L" (the toolbar, dates and home-string
rows, LW1 in the prop row, LH1–LH5); T-0060.

## Deliverable

`/challenges`, `/en/challenges`, `/` and `/en/` show every list and home string of L-§4.4 in the
page's locale in the static HTML and after hydration, under either primary locale and whatever the
stored preference; dates read the same in every time zone; a page passing the old `challenges` prop
gets an empty list and one LW1 warning per component instance.

## Acceptance criteria

- [x] L23: for each (`P`, `localeIndex`) of the four, with the runtime locale the other one, the
  component renders `lists[pageLocale]` and CS3–CS10 and CH1 in the page locale, in SSR and after
  mount (AC-22)
- [x] L24, L25: CS1 and CS2 from the list page's `title` and `subtitle`; CS10 in static HTML and
  after filtering to zero (AC-22)
- [x] L26: dates are the UTC calendar day in the page locale's tag in three time zones (AC-22)
- [x] L27, L28: borrowed entries' mark and `lang` in static HTML; none in the primary list (AC-22)
- [x] L30, L31: home counts and latest cards over `lists[pageLocale]`; search, filters, sort and the
  solved badge on borrowed entries (AC-22)
- [x] L32, L45: a missing prop or a missing locale key renders an empty list without throwing; LW1
  once per component instance, only for a missing prop (AC-22)
- [x] L33: `tests/site-smoke/list-strings.spec.ts` on the upstream test build, JavaScript disabled and after
  hydration, for both lists and both home pages; paths from D54's helper (AC-22)
- [x] L46: the list pages' `<meta name="description">` is the site's description and the subtitle
  only in `header p`, checked in `list-strings.spec.ts` (AC-22)
- [x] L44: stage 6 confirms LH1–LH5 on the epic's diff, in both languages where a passage has two;
  this ticket writes LH1's list-title row removal; T-0077 wrote LH1's difficulty-badge clause, LH2,
  LH3 and LH4, the passages the switch made false; LH5's sentence on the renamed prop is release-note
  input, which the close-out collects with B89 (AC-26)
  (stage 6, 2026-12-09: LH1–LH4 confirmed, with F10's correction to LH1's badge passage; LH5 is deferred to the
  close-out with B89, see "Stage 6 review")
- [x] T-0060's first criterion: the cause of the sort-direction and view-mode `title`s (the
  placeholder's, or their own) is recorded in Comments at stage 5
- [x] "Overridden contracts › Area L": the toolbar row, the dates row, the home-strings row and LW1 in
  the prop row change only as stated
- [x] VL1–VL9 (AC-57), as below (re-checked 2026-12-09 after the parent closed VL4, see Comments)
- [x] After landing, T-0060 is set to `done` after the merge, its `pending_*` fields and
  `revisit_when` kept as history, with a Comments entry naming this ticket and the date (D134)

## Stage 8

Its rows reach VL1, VL2, VL4 and VL9, and it claims the VL table (AC-57). Area L's last ticket (T8)
is whichever of this ticket and T-0080 (L40–L42) lands second, so the table runs in full twice at
most: this ticket runs VL1–VL9 in full in any case, and if T-0080 lands after it, T-0080 runs them
in full again. Here: VL1 by `curl -s` and VL2–VL4 in the Browser panel on F-1 `stage8/T-0079`'s
Cloudflare Pages preview; VL5 on a temporary GitHub Pages range from F-1's head; VL6 in the terminal
on the ticket branch and against F-1's preview; VL7 and VL8 on `pnpm docs:dev` in a scratch clone
(F-6), terminal and Browser panel; VL9 by `curl -s` and in the Browser panel on F-2
`stage8/T-0079-en`. Challenge pages are opened with the Browser panel open. Pushing the branches, creating the temporary
range and deleting them each need the user's approval first.

## 給使用者（zh-TW）

取代 T-0060，範圍放寬（D44、D47）：題目清單上不是資料的每一段文字——標題、副標、搜尋框提示、篩選與排序選項、排序方向與檢視模式按鈕的說明、筆數、沒有結果時的訊息——以及首頁的文字，在 JavaScript 載入前的 HTML 與載入後都用這一頁的語系。清單標題與副標改由 `challenges.md` 的前置資料 `title` 與 `subtitle` 提供（不用 `description`，以免蓋掉網站的 meta description）。日期改用頁面語系、以 UTC 計日，各時區看到同一天。仍傳舊 `challenges` 屬性的頁面會得到空清單，並在每個元件實例警告一次。T-0077 切換後主語系變成繁中，這個問題會直接出現在 `/challenges` 與首頁上，所以要在這個 epic 修掉。這張票和 T-0080 沒有先後順序，所以不改同一個檔案：清單的建置後檢查放在新的 `list-strings.spec.ts`，不碰 T-0080 會改的 `site-smoke.spec.ts`。第 8 階段把 VL1–VL9 全部跑一次；如果 T-0080 比這張票晚合併，T-0080 會再全部跑一次。這張票落地後，T-0060 依 D134 改為 `done`。要確認的決策：D44、D45、D47、D131。

## Test plan (stage 5)

Drafted against `origin/main` at `0d277fa` (T-0077 landed, #95) and `traceability.md` revision 2.6. Columns follow `docs/agents/workflow.md` stage 5. Conventions as in T-0077's plan: "Both P" means the case runs with `P = en` and `P = zh-TW`, set by the existing `vi.mock` of `.vitepress/theme/i18n/primaryLocale` (`mockPrimaryLocale`), never by the client module's fallback (D31) or an environment variable (D21). "The four combinations" are L23's (`P`, `localeIndex`) → page locale, each with the vue-i18n runtime locale set to the *other* locale:

| P | `localeIndex` | page locale | runtime |
|---|---|---|---|
| zh-TW | `'root'` | zh-TW | en |
| zh-TW | `'en'` | en | zh-TW |
| en | `'root'` | en | zh-TW |
| en | `'zh-TW'` | zh-TW | en |

"Table value" means `messages[<page locale>][key]` read from `.vitepress/theme/i18n/messages/{en,zh-TW}.json`; every assertion also checks that the element does not contain the other table's value (L-§4.4: every pair differs). Checks are scoped to the element, never to the whole page, because `/challenges` hrefs and `count_suffix` share words. No case here is upstream-only (D124): every expectation comes from `P` (D54's `localePath`), the string tables, or the list page's own frontmatter, so the same suite passes in a range whose `P = en`.

`TWO_LISTS(P)` is the unit fixture for L23 and L26–L31. It is `mergeLocaleChallenges` output (0010-S17) for slugs `alpha`, `bravo` and `charlie` with briefs in both locales, plus `delta` with a primary brief only (so it is borrowed into `T`). Titles are `<slug> (<locale>)`. Numbers are `alpha 10`, `delta 20`, `bravo 30`, `charlie 40`, so the borrowed row sorts into the middle by ID. Dates are `alpha 2026-04-02`, `bravo 2026-08-17T16:21:14.557Z`, `charlie null` and `delta 2026-11-04`. `lists[P]` and `lists[T]` then differ in titles and marks, so a component that renders the wrong list fails.

Values the tests read from the tables (shown here for the reviewer; the tests do not copy them as literals):

| # | Key | en | zh-TW |
|---|---|---|---|
| CS1 | frontmatter `title` | `Challenges` | `挑戰` |
| CS2 | frontmatter `subtitle` (new, D44) | `Choose a challenge to begin` | `選一道題目開始` |
| CS3 | `search_placeholder` | `Search challenges, descriptions, tags…` | `搜尋題目、描述、標籤…` |
| CS4 | `all_difficulties` | `All difficulties` | `所有難度` |
| CS5 | `all_categories` | `All categories` | `所有類別` |
| CS6 | `sort_by_id/difficulty/category/date` | `Sort: ID` … `Sort: Date` | `排序：ID` … `排序：日期` |
| CS7 | `sort_dir_asc` / `sort_dir_desc` | `Ascending` / `Descending` | `升冪` / `降冪` |
| CS8 | `view_mode_grid` / `view_mode_list` | `Grid mode` / `List mode` | `格線模式` / `列表模式` |
| CS9 | `count_suffix` | `challenges` | `道挑戰` |
| CS10 | `empty_state` | `No challenges match your filters. Try adjusting your search or filters.` | `找不到符合條件的題目，請調整搜尋或篩選條件。` |
| CS11/CH3 | date, D45 | `Aug 17, 2026`, `Apr 2, 2026` | `2026年8月17日`, `2026年4月2日` |
| CH1 | `home_content.{about_heading, about_paragraph, stats_heading, stats_total_label, latest_heading, quick_start_heading, step1_title, step1_desc, step2_title, step2_desc, step3_title, step3_desc}` | `About WXL`, `Platform Statistics`, `Latest Challenges`, … | `關於 WXL`, `平台統計`, `最新題目`, … |

LW1's exact text, with `<C>` = `ChallengeList` or `HomeContent`:
`<C>: the "lists" prop is missing on challenges.md; pass :lists="data" from ../shared/challenges.data.ts (the "challenges" prop was renamed to "lists").`

### Unit and smoke rows

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S19 hydration harness (`createSSRApp` + `renderToString` with SSR runtime `en` → `container.innerHTML` → `createSSRApp(...).use(i18n hydrate runtime).mount(container)`, happy-dom) | T-0060 AC 1: the cause of the CS7/CS8 `title`s is recorded before the first red test. This is a characterization run on unchanged `0d277fa` code, reproducing T-0060's real case (built with runtime `en`, read with runtime `zh-TW` on a zh-TW page): after hydration, the `placeholder`, both view `title`s and the sort-direction `title` keep the SSR (runtime `en`) value and a `[Vue warn]: Hydration attribute mismatch` is logged, while the CS4 option text is patched to the zh-TW value | Stage 5 first step, run as a scratch case in `tests/unit/components/ChallengeList.test.ts`. The command and its output go in Comments ("T-0060's first criterion"). The case is then kept as the hydrate column of the L23 row below | T-0060 AC 1 / record states "same cause as the placeholder (element prop, not re-applied on hydration)" or names the cause found | Page zh-TW (`P = zh-TW`, `'root'`), SSR runtime `en`, **hydrate runtime `zh-TW` (the page locale)**, so the two runtimes differ and the mismatch is observable (Vue 3.5 hydration patches text children but not `title`/`placeholder`). Recorded with `pnpm vitest run tests/unit/components/ChallengeList.test.ts -t "<case name>"` and the commit |
| 0010-S19 `ChallengeList` SSR (existing `ssr()` helper in "ChallengeList server rendering", extended to take `P`, `localeIndex`, runtime) | L23: static HTML renders `lists[pageLocale]` and CS3–CS9 in the page locale | `ChallengeList.test.ts`, new `describe.each` over the four combinations | AC-22 / L23: the `[data-row-title]` texts equal `lists[pageLocale].map(e => e.title)` in order. Exact attribute or text for CS3 (`input[type=text]` `placeholder`), CS4 (first `select` `option[value=""]`), CS5 (second `select` `option[value=""]`), CS6 (third `select`'s four options, in order), CS7 (`title` = `sort_dir_asc`), CS8 (both view buttons' `title`) and CS9 (count `span` = `` `${n} ${count_suffix}` ``). Each equals the table value and does not contain the other table's value | `TWO_LISTS(P)`; initial state (asc, list view). Fails today: `$t` follows the runtime |
| 0010-S19 `ChallengeList` mount | L23 after mount, and the CS7 state change | same, `describe.each` four combinations, `global.plugins: [runtimeI18n(other)]` | AC-22 / L23: the same assertions as the SSR row. After clicking the sort-direction button, `title` equals `sort_dir_desc`'s value; after clicking it again, `sort_dir_asc`'s. CS10 after filtering to zero is covered by the L25 row | Runtime the other locale in every case |
| 0010-S19 hydration harness (kept from row 1) | L23 "static HTML and hydrated page show the same text": hydration changes nothing | same, `describe.each` four combinations | AC-22 / L23: after hydration, CS3–CS9 in the DOM equal the page-locale table values, and `console.warn` receives no call containing `Hydration` | SSR runtime `en` (the build's), hydrate runtime `zh-TW` in every combination, so the two runtimes always differ: on page zh-TW this is T-0060's case (hydrate runtime = page locale), on page en the hydrate runtime is the other locale (open item L-c) |
| 0010-S19 `HomeContent` SSR and mount | L23 for the home page: `lists[pageLocale]` and CH1 | `tests/unit/components/HomeContent.test.ts`, new `describe.each` four combinations, SSR (new `ssr()` helper, as in the existing "ships the mark…" case) and mount | AC-22 / L23: the latest-card titles are the three newest dated entries of `lists[pageLocale]`, in date-descending order. For each of the 12 CH1 keys, the element's text equals the page-locale table value and does not contain the other's (`h2`s, `[data-stat="total"]`'s label, step `h3`/`p`) | `TWO_LISTS(P)`, which has 3 dated entries, so `latest_heading` renders |
| 0010-S19 `ChallengeList` SSR, CS1 | L24 `title`: the `h1` comes from the list page's frontmatter | `ChallengeList.test.ts`. The `vitepress` mock's `useData` gains `frontmatter` (a mutable ref) and `page` (`{ relativePath }`) | AC-22 / L24: `title: '挑戰'` → exactly one `h1` with text `挑戰`. `''`, absent and `42` → no `h1` | Each cell with `subtitle` a string. Both page locales. The literal `Challenges` never appears unless the frontmatter says so |
| 0010-S19 `ChallengeList` SSR, CS2 | L24 `subtitle`, never `description` | same | AC-22 / L24: `subtitle: '選一道題目開始'` → `header p` text equals it. `''`, absent and `['x']` (non-string) → no `header p`. With `description: 'D'` and no `subtitle` there is no `header p`, and `D` does not occur in the HTML (C-1) | Each cell with `title` a string. The literal `Choose a challenge to begin` is gone from the component (checked by PAT in the L44 row) |
| 0010-S19 `ChallengeList` SSR + mount, CS10 | L25: the empty state is page-locale in static HTML and after filtering | `ChallengeList.test.ts`, four combinations | AC-22 / L25: SSR with `{ en: [], 'zh-TW': [] }` → the empty-state `p` equals `empty_state`'s value, and the count is `0 <count_suffix>`. Mount with `TWO_LISTS(P)`, `vi.useFakeTimers()`, `setValue('zzzz-no-match')`, `advanceTimersByTime(300)` → the same text | Before 300 ms the list is still shown (299 ms: rows present) |
| 0010-S19 `ChallengeList` dates | L26: the UTC calendar day in the page locale's tag, the same in every zone | `ChallengeList.test.ts`, `it.each` over `TZ` ∈ {`UTC`, `Asia/Taipei`, `America/Los_Angeles`} × page locale {en, zh-TW} × SSR/mount, list view and grid view (mount) | AC-22 / L26: the date text of `bravo` and `alpha` equals `new Intl.DateTimeFormat(tag, {year:'numeric', month:'short', day:'numeric', timeZone:'UTC'}).format(new Date(d))`, with `tag` = `en-US` / `zh-TW` (`Aug 17, 2026` / `2026年8月17日`; `Apr 2, 2026` / `2026年4月2日`). The three zones give one value. `charlie` (null) shows no date | `vi.stubEnv('TZ', zone)` with a guard asserting the zone took effect: `new Date('2026-08-17T16:21:14.557Z').getDate()` is 18 in Taipei, and `new Date('2026-04-02').getDate()` is 1 in Los Angeles (open item L-d). Runtime the other locale, so a `locale.value` tag fails |
| 0010-S19 `HomeContent` dates | L26/CH3 on latest cards | `HomeContent.test.ts`, same zone × page-locale × SSR/mount table | AC-22 / L26: the card dates equal the same computed values | Same guard |
| 0010-S19 `ChallengeList` and `HomeContent` SSR, borrowed entries | L27: the mark and `lang = P` in static HTML in list `T`; none on rows that are not borrowed | `ChallengeList.test.ts` "server rendering" and `HomeContent.test.ts`, both P | AC-22 / L27: on page `T`, `delta`'s `[data-locale-mark]` text equals `messages[T].missing_translation.mark` (`Traditional Chinese only` / `只有英文`). Its title and description carry `lang="<P>"`. Rows and cards for `alpha`–`charlie` have no mark and no `[lang]`. The grid view is checked by mount after clicking the grid button | `TWO_LISTS(P)`. List view in SSR, grid by mount, home latest card in SSR |
| 0010-S19 list `P` | L28: the primary list has no mark and no `lang` | same, both P, SSR and mount | AC-22 / L28: on page `P`, no `[data-locale-mark]` and no `[lang]` inside any `a.ch-list-row`, card or home card | `TWO_LISTS(P)[P]` and an upstream-shaped merge (every slug in both locales) |
| 0010-S19 `HomeContent` mount | L30: counts over `lists[pageLocale]`, equal in every locale; the latest 3 include borrowed entries | `HomeContent.test.ts`, both P | AC-22 / L30: on one `TWO_LISTS(P)` value, `[data-stat]` `total/easy/medium/hard/mystery` are equal on page `P` and page `T`. On page `T` the latest cards are `delta`, `bravo`, `alpha` in that order (`delta` borrowed, `charlie` undated excluded) | A list with fewer than 3 dated entries → that many cards |
| 0010-S19 `ChallengeList` mount, existing E8/E9 cases + progress keys | L31: search, filters and the solved badge on borrowed entries, with the new URL shapes | `ChallengeList.test.ts` "with an untranslated entry" (existing E8, E9, both P variants) and "progress keys" | AC-22 / L31: the existing cases pass. New `it.each` over `/challenge/s`, `/challenge/s/`, `/en/challenge/s`, `/en/challenge/s/` (and `/zh-TW/…` under `P = en`): stored progress `s` → `[data-challenge-done]` on that row | Both P. E8's count assertion changes from the runtime value to the page-locale value (flipped-test list, below) |
| 0010-S19 `ChallengeList` mount, sort on borrowed entries (new) | L31 sort: a list `T` holding the borrowed `delta` sorts like any other list | `ChallengeList.test.ts` "with an untranslated entry", new `it.each` over sort field {`id`, `date`} × direction {asc, desc}, both P, page `T` | AC-22 / L31: `[data-row-title]` order (by slug) equals the fixture's expected order. ID asc `alpha, delta, bravo, charlie`; ID desc `charlie, bravo, delta, alpha`. Date asc `charlie, alpha, bravo, delta`; Date desc `delta, bravo, alpha, charlie`. `delta`'s row still carries its mark after each sort | `TWO_LISTS(P)[T]` (numbers put `delta` in the middle by ID; `charlie`'s null date sorts as 0). Sort set through the third `select` (`setValue`) and the direction button selected by `data-sort-dir` (L-b), not by its text. Behaviour is unchanged, so these pass on `0d277fa` (characterization) and must stay green |
| 0010-S19 `ChallengeList` and `HomeContent` mount | L32: a missing prop or a missing locale key gives an empty list and does not throw; `{}` does not warn | both test files, both page locales | AC-22 / L32: no prop, `{}` and `{ [other]: [...] }` (the page locale's key absent) do not throw. ChallengeList: count `0 <count_suffix>` (page locale) and the empty state shown. HomeContent: `[data-stat="total"]` `0`, no latest section. For `{}` and the missing-key case `console.warn` is not called at all | `console.warn` spied on with `vi.spyOn`; total call count asserted (open item L-a) |
| 0010-S19 LW1, `ChallengeList` | L45 / D131: the old prop renders an empty list; one warning per component instance, naming the page | `ChallengeList.test.ts`, `relativePath` mocked to `challenges.md` | AC-22 / L45: SSR and mount with the old prop only (`{ challenges: <non-empty, e.g. TWO_LISTS(P)[P]> }`, no `lists`) → count `0 <count_suffix>` (page locale), the empty state shown, and no `[data-row-title]` (no compat fallback to `attrs.challenges`, D40). `console.warn` called exactly once with LW1's text (`<C>` = `ChallengeList`). Mount, then a forced re-render (`await wrapper.setProps` on an unrelated attr, or `vm.$forceUpdate()` + `nextTick`) → still exactly one call. Two instances in one app → exactly two calls. No throw | Total `console.warn` calls equal the LW1 calls (no Vue "Missing required prop" warning; L-a) |
| 0010-S19 LW1, `HomeContent` | L45 for the home page | `HomeContent.test.ts` | AC-22 / L45: as the row above, with `<C>` = `HomeContent`, and with a non-empty `challenges` attr: `[data-stat="total"]` `0` and no latest section | `relativePath` `challenges.md` as L45 states; one extra cell with `index.md` checks that the path is read, not fixed (L-h) |
| 0010-S19 SSR | CS12/CH2 (D46): the difficulty literals and declared values stay as written in both page locales | `ChallengeList.test.ts`, `HomeContent.test.ts`, both page locales | "Overridden contracts › Area L" stay unchanged: the difficulty `select`'s options 2–5 are `Easy`, `Medium`, `Hard`, `Mystery`. Badges print the declared `difficulty`/`category` (`easy`, `web`, `綜合`). The category options are the declared values. The home stat labels are `Easy`…`Mystery` | Page zh-TW with runtime en, and the reverse |
| 0010-S8 `tests/site-smoke/list-strings.spec.ts` (new), JavaScript disabled | L33 static half: CS1–CS9 in the served HTML for both lists | new file; context `{ javaScriptEnabled: false }`; for each `L` of `LOCALES`, `page.goto(localePath(L, 'challenges'))` | AC-22 / L33: the `h1` equals `L`'s `challenges.md` frontmatter `title`, read with the `yaml` package from `platform/<L>/challenges.md`. The `header p` equals its `subtitle`. CS3–CS9 equal `messages[L]` values, scoped per element, and do not contain the other table's | Paths from `localePath` (D54), never a literal `/zh-TW`. Runs on the CI test build (`WXL_SMOKE_PAGES=1`). Not upstream-only (L-f) |
| 0010-S8 `list-strings.spec.ts`, hydrated | L33 hydrated half and date identity | same file; context with `wxl-locale` = `L` (the list's own locale, so no cold-load redirect), `timezoneId: 'Asia/Taipei'`; wait as `missing-translation.spec.ts`'s `hydrated()` does (`#app.__vue_app__` + `networkidle`) | AC-22 / L33: CS1–CS9 equal the static half's values. The array of every row's date text equals the static half's array (the build is UTC and the reader UTC+8, so the D45 defect would show on `staff-only`) | `/challenges` stored `P`; `/<T>/challenges` stored `T` |
| 0010-S8 `list-strings.spec.ts`, homes | L33 for `/` and `/en/` (any `P`: `localePath(L)`) | same file, both states | AC-22 / L33: inside `.home-content-wrapper`, every CH1 value of `messages[L]` is present and none of the other table's. The latest-card dates are identical in both states | Static half has JavaScript disabled; hydrated half stores `L`, Taipei zone |
| 0010-S8 `list-strings.spec.ts`, built HTML | L46: `<meta name="description">` stays the site's; the subtitle appears only in `header p` | same file, reading `.vitepress/dist/<localePath(L,'challenges')>.html` with `readFileSync` (as B44's case does) | AC-22 / L46: exactly one `<meta name="description">`, whose `content` equals the home page's (`<localePath(L)>index.html`, whose frontmatter has no `description`; precondition asserted) and is not the subtitle. No `meta` `content` contains the subtitle. The subtitle occurs once in the HTML, as the text of `header p` | Both list pages (L-e) |
| Source checks + stage 6 reading | L44: this ticket writes LH1's list-title row removal; stage 6 confirms LH1–LH5 | `platform/{en,zh-TW}/guide/troubleshooting.md` line 215 rows removed. A PAT is run and recorded: `git grep -n "Choose a challenge to begin" -- platform .vitepress` prints only `platform/en/challenges.md`'s `subtitle:` line | AC-26 / L44: the PAT output is recorded at stage 5 close. Stage 6 confirms each H row on the epic diff in both languages. LH5 is noted as release-note input for the close-out (with B89) | `upstream-equality.test.ts` already lists both `troubleshooting.md` (LH1) and both `challenges.md` (D44): it must stay green unchanged |
| Comment and record updates | "Overridden contracts › Area L": the toolbar, dates, home-strings and prop/LW1 rows change only as stated | `ChallengeList.vue`'s `tp` comment block (the paragraph ending "it is not fixed here" rewritten: the toolbar is now on `tp`), `HomeContent.vue`, `formatDate` in both, and the existing test comments that state the defect (`ChallengeList.test.ts` ~531–532, `toGrid`'s comment ~967) | Stage 6 reads the diff: nothing else in either component changes behaviour. The flipped-test list below is complete | `tests/setup.ts` unchanged |
| Ticket records | D134: after landing, T-0060 is set to `done` | `.proj.tickets/0008-missing-translation-fallback/T-0060-…md` after the merge | T-0060 frontmatter `status: done`. `pending_*` and `revisit_when` are kept. A Comments entry names T-0079 and the date | Applied only after the merge, not on the ticket branch |

**Existing tests whose expected value flips** (this follows from CS8/CS9 moving from the runtime locale to the page locale, under the "Overridden contracts › Area L" toolbar row; each diff may change only the locale of the expected string, which stage 6 checks):

- `ChallengeList.test.ts:132, 152, 392, 472, 503`: `button[title="格線模式"]`. Page `en` with the zh-TW runtime from `tests/setup.ts`, so after the fix the title is `Grid mode`. Replaced by a lookup of the page-locale value (or the `data-view-mode="grid"` hook, L-b).
- `ChallengeList.test.ts:966–969`: `toGrid`. Its comment "follows the runtime locale" becomes false. The two-title lookup may stay.
- `ChallengeList.test.ts:1101` (0008 E8): `` `3 ${en.challenge_list.count_suffix}` `` on page zh-TW with runtime en becomes `zhTW.challenge_list.count_suffix`.

### Stage 8 rows (AC-57; not unit tests)

The ticket's rows reach VL1, VL2, VL4 and VL9. It claims the VL table, so it runs VL1–VL9 in full (T8). Pushing the branches, creating the temporary range and deleting them each need the user's approval first. Challenge pages are opened with the Browser panel open.

| Row | Surface | Fixture | Checks (rows) |
|---|---|---|---|
| VL1 | Terminal, `curl -s` | F-1 `stage8/T-0079` Cloudflare Pages preview (`P = zh-TW`) | `/challenges`: `<h1>` `挑戰`, `header p` `選一道題目開始`, CS3–CS9 zh-TW values, every text recorded. `/en/challenges`: the English values. `/` and `/en/`: CH1 per locale (L33). This closes T-0077's stage 8 observation that `/challenges` still served `Challenges` / `Choose a challenge to begin` (CS1, CS2, L24; `review/stage8-T-0077.md`, V-B3) |
| VL2 | Browser panel | F-1 | Stored `zh-TW` / `en`. After hydration, list and grid views match VL1's texts and dates exactly. `/en/challenges` shows `zh-only` with the `Traditional Chinese only` mark and `lang="zh-TW"`; `/challenges` shows no mark (L26, L27, L28, L33) |
| VL3 | Browser panel | F-1 | `/en/challenges` stored `en`: `zh-only`'s copy text is `wxl.browserlab.online/en/c/999`. Clicking the row lands on `/challenge/zh-only/` (Browser panel open), area A's line on that page is in English (its text is the en table's value, not the zh-TW one), and stored stays `en`. The `/en/c/999` request itself belongs to V-S3, not this row |
| VL4 | Browser panel | F-1 | `/challenges` stored `zh-TW`: type `zzzz-no-match` → `找不到符合條件的題目，請調整搜尋或篩選條件。` (L25). `/` vs `/en/`: stats equal; `zh-only` first among the latest cards, marked only on `/en/` (L30) |
| VL5 | Browser panel | F-3 temporary GitHub Pages range from F-1's head (base `/<repo>/`) | `/<repo>/en/challenges` stored `en`: row `href`s carry `/<repo>/` once. Page-mode copy text is `SITE_ORIGIN` + the entry URL |
| VL6 | Terminal | Ticket branch, F-1 | `pnpm docs:build` then L36's check passes. `WXL_SMOKE_PAGES=1 pnpm docs:build` then the check fails. `/en/smoke-fixtures/english-only` on F-1 shows `.NotFound` |
| VL7 | Terminal + Browser panel | F-6 scratch clone, `pnpm docs:dev` | Changing `difficulty: hard` in `door-is-open/challenge.yaml` shows badge `hard` on reload. A new zh-TW brief title shows on reload. Both are reverted and `git status --short` is empty |
| VL8 | Terminal + Browser panel | F-6, dev server | `pnpm test:challenges` passes. `http://localhost:5173/challenge/door-is-open/` with nothing stored: path unchanged, `<html lang="zh-TW">`, title 知的必要 |
| VL9 | `curl -s` + Browser panel | F-2 `stage8/T-0079-en` (`P = en`) | `/zh-TW/challenges` (stored `zh-TW`): `en-only` #998 with the `只有英文` mark and `lang="en"`. `/challenges` (stored `en`): English, no marks. CS1–CS9 per locale in both the `curl` output and after hydration (L23, L27, L33) |

### Open items

- **L-a**: Vue's dev-mode "Missing required prop" warning would make LW1's exact-count assertion count two calls. Proposed: declare `lists?: ChallengeLists` (optional) and assert the total number of `console.warn` calls.
- **L-b**: Add test hooks so selectors do not depend on the text under test: `data-sort-dir`, `data-view-mode="grid|list"`, `data-row-date`, `data-card-date`, `data-home-date`, `data-list-count`. This is markup only.
- **L-c**: The hydration-harness rows go beyond L23's stated "SSR and mount". They are kept because they reproduce T-0060's actual cause (SSR runtime `en`, hydrate runtime `zh-TW`, so the two always differ). Drop them if the reviewer prefers SSR + mount only.
- **L-d**: The zone change uses `vi.stubEnv('TZ', …)` in the default `forks` pool, with a guard assertion that the zone took effect. If it does not take effect, spawn one vitest run per zone.
- **L-e**: L46's "site description" is taken from the same locale's home page HTML instead of importing `config.mts` into Playwright.
- **L-f**: L33 and L46 are not upstream-only. Their expectations come from `P`, the tables and the page frontmatter.
- **L-h**: HomeContent's LW1 uses `challenges.md` as L45 states, plus one `index.md` cell.
- **No T-0080 files**: no row needs `tests/site-smoke/site-smoke.spec.ts`, `GLOSSARY.md` or `platform/zh-TW/guide/notes.md`.

### Revision 2 changes (one round, four findings)

| Finding | Change | Source |
|---|---|---|
| P1 L31 sort | New row: ID/Date × asc/desc on `TWO_LISTS(P)[T]`; fixture gains numbers so `delta` sorts mid-list | traceability.md:2099; `ChallengeList.vue:190–211` (id uses `number`, null date = 0) |
| P1 VL3 | Adds "area A's line in English" after the click | traceability.md:2732 |
| P1 hydration row 1 | Hydrate runtime `zh-TW` (page locale); row 4 uses SSR `en` / hydrate `zh-TW` in all four combinations | T-0060 Context (built `en`, read `zh-TW`) |
| P1 L45 old prop | Non-empty `challenges` attr now asserts empty count, empty state, no rows; HomeContent total `0`, no latest section | spec.en.md AC-22; traceability L45 "Empty list as L32" |

## Stage 6 review

Records: [code-review-T-0079.md](../../.proj.specs/0010-primary-locale-layout/review/code-review-T-0079.md) (the findings,
verbatim) and [code-review-T-0079-disposition.md](../../.proj.specs/0010-primary-locale-layout/review/code-review-T-0079-disposition.md)
(one row per finding). Surface: committed layer, base `bba893e`, HEAD `ed83a69`; two `harness-reviewer` axes
(Standards, Spec), Read, Glob and Grep only, no shell. 28 findings (16 Standards: 2 medium, 14 low; 12 Spec: all
low). One fix round, then a read-only check of the fixed items.

| Disposition | Findings |
|---|---|
| fixed in this ticket | 9 (STD-1, STD-2, STD-6, STD-8, F1, F6, F7, F10, F11; F1 = STD-6, F6 = STD-1, F11 = STD-2) |
| decided under the standing authorization | 6 (STD-3, STD-4, STD-5, F2, F5, F12) |
| another step | 3 (F3, F4, STD-7) |
| quality-only cleanup, not this ticket | 10 (STD-9, F8, F9, SMELL-1 to SMELL-7) |

- **Open after the check.** STD-8 carries two P1 items from the check, both in `tests/site-smoke/list-strings.spec.ts`
  (`header:has(h1)` hides the subtitle of a page with no title; the L46 case still requires a string subtitle at :189).
  F11's P2 (the L46 mutation was red at that precondition, not at the meta-description assertions) closes with the
  second. Both must be fixed, with a mutation that keeps `subtitle` and adds `description:` with the same text, before
  the ticket moves to stage 7's close and stage 8. The check's other P2 items (the spec file-header comment and
  AGENTS.md do not name `TZ=UTC`; the `LOCALE_LANG` equality test passes by construction; a double import in
  `HomeContent.vue`; "written" repeated in the English guide sentence) are quality-only.
- **STD-4 clarified.** The Context sentence "not ordered" is outdated: `tickets.md`, "Open items for the user", item 5
  leaves the two tickets unordered only until stage 5 finds a shared file; none was found, and T-0080 lands after
  this ticket. The Comments line "This ticket must land before the next `v*` tag (T-0080 depends on it)" is right.
- **STD-5.** `bba893e` is the base. `git diff --stat 0d277fa bba893e` is empty: the trees are identical, so the plan's
  line numbers hold on both.
- **STD-7, note for B88 / L-O3.** The zh-TW list h1 now shows the frontmatter title 挑戰 (GLOSSARY's avoided term);
  a ticket that changes the term changes `platform/zh-TW/challenges.md`'s `title` with it.
- **F3 and F4, release-note input for B89.** List pages need frontmatter `title` and `subtitle` (not `description`);
  a missing `title` means no h1. LH5 is confirmed at the close-out, with B89.
- **L44 result.** LH1–LH4 confirmed on the epic's diff, in both languages where a passage has two. Correction to
  LH1's badge passage (F10): the badge prints the value written in the challenge declaration, as written, in both
  interface languages, and the challenges that ship with WXL write it in lowercase English
  (`platform/en/guide/index.md` and `platform/zh-TW/guide/index.md`, step 3; prose-audit PASS; the check found no P0/P1).
  LH5 is deferred to the close-out with B89 (F4).

## Stage 7 security review

Record: [security-T-0079.md](../../.proj.specs/0010-primary-locale-layout/review/security-T-0079.md) (in Traditional
Chinese). Two candidates, both about LW1's `console.warn` printing the page's `relativePath` unescaped (control
characters, format specifiers); both judged false positives by independent reviewers. **Zero confirmed findings.**
One low documentation observation (not a security defect): spec TB2's "Does not protect" column does not list LW1 among
the messages that print names bare; for the close-out. The review read HEAD `ed83a69`, before the fix round; the fix
round adds a constant locale-to-tag table, a CI environment variable and text, with no new data flow.

## Stage 8 end-to-end

Report (Traditional Chinese, with VL1's and VL9's CS strings inline):
`.proj.specs/0010-primary-locale-layout/review/stage8-T-0079.md`. Ticket HEAD under test `3ed6831`, 2026-12-09.
Fixtures: F-1 `3ed6831` + `a022f18`, F-2 `3ed6831` + `a28c3ec`, F-3 `CXPhoenix/wxl-e2e-0010-t0079` (created
with the user's approval, packed at `a022f18`, Deploy run `48223997090`), F-6 scratch clones deleted.

| Row | Surface | Result | Independent check |
|---|---|---|---|
| VL1 | terminal `curl -s`, F-1 | pass | agrees |
| VL2 | Browser panel, F-1, list and grid | pass | agrees |
| VL3 | Browser panel, F-1, `/en/challenges` then challenge page | pass | agrees |
| VL4 | Browser panel, F-1 | pass | agrees |
| VL5 | F-3 GitHub Pages range, Browser panel + `curl -s` | pass | agrees |
| VL6 | terminal, F-6 builds + F-1 request | pass | agrees |
| VL7 | terminal + Browser panel, F-6 `docs:dev` | pass | agrees (deviations in the report) |
| VL8 | `pnpm test:challenges` + Browser panel, F-6 | pass | agrees (deviations in the report) |
| VL9 | `curl -s` + Browser panel, F-2 | pass | agrees |

First run: no row failed and no checker disagreed. Evidence gaps and observations are listed in the report, each marked
for the parent's disposition.

Rerun (2026-12-09, no code changes) of VL3–VL8 to close the first run's gaps; evidence
`/private/tmp/claude-501/s/892895132392/scratchpad/s8-t0079/ev2`, section 「重跑（依獨立複核的缺口）」 of the report:

| Row | Rerun | Independent check |
|---|---|---|
| VL3 | pass (pointer click, stored `en` set and read back) | agrees |
| VL4 | pass on behaviour (empty state, stats, latest cards, mark only on `/en/`) | **disagrees**: `/en/` was read with stored `en`, not the row's `zh-TW`; zh-TW grep run after the fact; `eval --stdin` without exit code; no HEAD in the log |
| VL5 | pass (F-3, stored `en`, provenance recorded) | agrees (no link from F-3's content to `a022f18`) |
| VL6 | pass (builds exit 0; PAT4 exit 0 then 1; F-1 404 and `.NotFound` seen) | agrees |
| VL7 | pass (stored `zh-TW`, one edit at a time, server never restarted) | agrees |
| VL8 | pass on a cold start (4 passed; first cold run needed `pnpm challenge:keygen`) | agrees |

VL1, VL2 and VL9 were not rerun. VL4 was then re-run by the parent with stored `zh-TW` on `/en/` and holds (Comments, "stage 8 VL4 closed"); the "VL1–VL9 (AC-57)" criterion is checked.
F-3 also showed interface strings in mixed languages under a base (existing OQ-030, candidate for a separate ticket).
Spec defect found: VL6's Expected cites L34 where L36 is meant. F-6 recipe lacks `pnpm challenge:keygen`.

## Comments

### 2026-12-09 (parent, new session; standing authorization renewed)

- The user, in chat on 2026-12-08, quoted: 「授權：所有建議我都同意，權限都授權到兩個 epic 完成，範圍照 .proj.handoffs/2026-11-15-0034-primary-locale-epics.md 的「已核准的決定與授權」。每一項核准仍要列給我看。executor 要我決定的事，請在票的 Comments 引用我這段話並寫明範圍。」
- Scope: this ticket's stages 5–9, and the decisions an executor would otherwise refer to the user inside them,
  provided the decision follows the approved test plan, the spec and the agent's recommendation, and is listed to the
  user. Epic 0011 comes after the release (the user's answer the same day: 「排在推版之後」).
- Not in scope, still stopped for the user in person: creating or deleting a GitHub repository, including stage 8's temporary ranges; pushing the stage 8 fixture branches (`stage8/T-0079`, `stage8/T-0079-en`) and deleting them afterwards; any release (`v*` tag); RP2; RP5; any step that needs the user's npm login.
- Test plan (stage 5) drafted against `bba893e`, reviewed by two independent Opus 5.5 reviewers on a frozen rubric
  (coverage and correctness), revised once, re-checked; approved under the authorization above and listed to the user.
  The drafter's sequencing note ("after the release") misread the user's answer, which placed epic 0011, not this ticket, after the release; the parent removed it. This ticket must land before the next `v*` tag (T-0080 depends on it).
- Decisions confirmed under the same authorization and listed to the user: D44, D45, D47 and D131 (D134 is applied when this ticket lands).

### 2026-12-09 (executor, stage 5 row 1: T-0060's first criterion)

Characterization on unchanged code (HEAD `a8ee80c`, which carries `0d277fa`'s component code), run before any production change. Surface: Vitest + happy-dom (`createSSRApp` + `renderToString` with SSR runtime `en`, then `createSSRApp(...).mount(container)` with runtime `zh-TW`, zh-TW page with `P = zh-TW`, `localeIndex 'root'`); this is a unit-level harness, not the Browser panel.

Command: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/unit/components/ChallengeList.test.ts -t "characterizes T-0060"` → `Tests 1 passed | 95 skipped (96)` (green on first run, as expected for a characterization).

What it shows after hydration:

- `placeholder` stays `Search challenges, descriptions, tags…` (the SSR runtime-`en` value); the grid, list and sort-direction `title`s stay `Grid mode` / `List mode` / `Ascending`.
- Vue logs `[Vue warn]: Hydration attribute mismatch` for the three `title`s (`rendered on server: title="Ascending"`, `expected on client: title="升冪"`, and the same for the two view buttons). It logs none for the `placeholder`, but the value is equally unchanged.
- Text children are patched: the CS4 option reads `所有難度` after hydration, and Vue logs `Hydration text content mismatch` for the options, the count and the dates.

Cause: the same as the placeholder's. The sort-direction and view-mode `title`s are element props rendered from the runtime `$t`; the static HTML is built with runtime `en`, and Vue's hydration does not re-apply element props, so they keep the build's value for good. No different cause was found. Fix path: translate them at the page locale (`tp`), which is row 2.

### 2026-12-09 (executor, stage 5 row 24: L44 PAT)

Authority: the user's standing authorization quoted above, scope "this ticket's stages 5–9"; the executor applied the approved test plan only.

`git grep -n "Choose a challenge to begin" -- platform .vitepress`

- Before: `platform/en/guide/troubleshooting.md:215`, `platform/zh-TW/guide/troubleshooting.md:215` (the list-title row); `ChallengeList.vue`'s literal was already removed by row 7 when this was first run.
- After the removal of both rows (nothing else in either file changed): `platform/en/challenges.md:3:subtitle: Choose a challenge to begin`. Only that line.
- `tests/unit/site/upstream-equality.test.ts` rerun unchanged: green.

### 2026-12-09 (executor, stage 5)

Authority: the user's standing authorization quoted above (scope: this ticket's stages 5-9). The executor applied the approved test plan only; no commit, push, stash or checkout was made. Surface: Vitest + happy-dom for rows 1-19, 25; Playwright against a `WXL_SMOKE_PAGES=1` build for rows 20-23; `git grep` for row 24. None of it is the Browser panel; VL1-VL9 are stage 8.

**Rows done:** 1-25. **Row 26** (T-0060 to `done`, D134) is not done on the branch: the plan applies it only after the merge, so the parent does it then.

**Red failure line per row** (from the executor's red log; "green" rows name the mutation check the plan asks for):

| Row | Result |
|---|---|
| 1 | Characterization, green as planned (see the entry above). Vue logs `Hydration attribute mismatch` for the three `title`s; props are not re-applied on hydration |
| 2 | red: `expected 'Search challenges, descriptions, tags…' to be '搜尋題目、描述、標籤…'` (and the mirror on en pages) |
| 3 | green on first run (row 2's `tp` switch is the render path for SSR and mount). Mutation: `sort_dir` title reverted to `$t` gives `expected 'Ascending' to be '升冪'` (4 fails); restored |
| 4 | red: `expected [ …(3) ] to deeply equal []` (3 `Hydration text content mismatch` warns, one per dated row) |
| 5 | red: `expected 'About WXL' to be '關於 WXL'` (and the mirror); the latest-title assertion passed first, as the plan said |
| 6 | red: `expected 'Challenges' to be '挑戰'`; for `''`/absent/`42`: `expected [ <h1> ] to have a length of +0 but got 1` |
| 7 | red: `expected 'Choose a challenge to begin' to be '選一道題目開始'`; for `''`/absent/`['x']`: `expected [ <p> ] to have a length of +0 but got 1` |
| 8 | red: `expected 'No challenges match your filters. Try…' to be '找不到符合條件的題目，請調整搜尋或篩選條件。'` (and the mirror) |
| 9 | red: Asia/Taipei `expected 'Aug 18, 2026' to be 'Aug 17, 2026'`; America/Los_Angeles `expected 'Apr 1, 2026' to be 'Apr 2, 2026'`; UTC stayed green |
| 10 | red: `expected [ '2026年11月4日', '2026年8月17日', …(1) ] to deeply equal [ 'Nov 4, 2026', 'Aug 17, 2026', …(1) ]` |
| 11 | green on first run (behaviour since T-0077). Mutation `isBorrowed = false`: 12 cases red |
| 12 | green on first run (existing behaviour). Mutation `isBorrowed = true`: 9 cases red |
| 13 | green on first run (T-0077 behaviour). Mutation (lists key read from `primaryLocale()`): `expected [ 'delta (en)', 'bravo (en)', …] to deeply equal [ 'delta (en)', 'bravo (zh-TW)', …]` |
| 14 | green on first run (characterization: `slugOf` takes the last path segment); 12 cells, 6 URL shapes x both P |
| 15 | green on first run (characterization); 8 cells |
| 16 | green on first run in the final form (the first attempt failed on the `i18n-t already registered` warning, 7 calls, fixed in the test by `mountAlone`, not in production code) |
| 17 | red: `expected "warn" to be called with arguments: [ 'ChallengeList: the "lists" prop is missing on challenges.md; … ' ]`; two-instance case `expected [] to have a length of 2 but got +0` |
| 18 | red: same for `HomeContent` |
| 19 | green on first run (guard). Mutation routing the Easy option through `tp`: 8 cases red |
| 20 | red: `challenges.md frontmatter subtitle — Expected: Any<String> Received: undefined` (precondition, before the frontmatter edit) |
| 21 | red at the same precondition on the first build; green after the edit. Mutation: `timeZone` removed and the build run under `TZ=UTC` turned tests 2 and 4 red; restored |
| 22 | green on first run (rows 5 and 10 had fixed `HomeContent` before the smoke build) |
| 23 | red at the same precondition on the first build; green after the edit. Mutation: `subtitle` renamed to `description` is red, but combined with the date mutation, so not an isolated check |
| 24 | PAT: before, `troubleshooting.md:215` in both languages; after, only `platform/en/challenges.md:3`. `upstream-equality.test.ts` green (entry above) |
| 25 | no new test (comment updates); the two test files and the components, site and i18n folders rerun green |

**Targeted commands** (prefix `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`):

- `pnpm vitest run tests/unit/components/ChallengeList.test.ts tests/unit/components/HomeContent.test.ts` (254 passed at the last full run)
- `pnpm vitest run tests/unit/components tests/unit/site tests/unit/i18n` (50 files, 3358 passed)
- `pnpm vitest run tests/unit/site/upstream-equality.test.ts tests/unit/site/challenge-data-loaders.test.ts tests/unit/i18n/page-locale-of.test.ts` (3 files, 99 passed)
- `WXL_SMOKE_PAGES=1 pnpm docs:build`, then `pnpm test:smoke -- tests/site-smoke/list-strings.spec.ts`: first build 6 failed, 2 passed (the homes), all 6 at the subtitle precondition; after the frontmatter edit and rebuild 8 passed
- Full checks: root vitest 154 files / 7410 passed; `WXL_SMOKE_PAGES=1` build + `pnpm test:smoke` 120 passed (includes `list-strings.spec.ts`); `pnpm --dir create-wxl test` 890 passed, 1 skipped

**Executor's notes on plan wording** (clarifications; each row keeps its intent, no row was dropped, shrunk or replaced):

- Row 1: the characterization case was deleted when row 4 replaced it, as the plan says, so the `-t "characterizes T-0060"` command in the entry above no longer runs against HEAD. It ran on `a8ee80c` before any production change.
- Row 2: the plan says row texts equal `lists[pageLocale].map(title)` "in order". The default sort is by number ascending (alpha, delta, bravo, charlie), not slug order, so the tests compare against the list sorted by number (`byNumber`). The same fixture, the same assertion on texts.
- Row 7: `D` cannot be asserted absent from the HTML (the letter occurs in `ID` and other words). The test uses the distinctive value `D-ONLY-IN-THE-DESCRIPTION`. Same intent: the description is never printed.
- Row 9: the list row always keeps its date span (empty for `charlie`) for the right-aligned layout. The test asserts `[data-row-date]` exists with empty text for `charlie` in list view and no element in grid view. This is how "charlie shows no date" is checked; no production change.
- Rows 16-18: the case that counts `console.warn` mounts through a `mountAlone` helper (clears `config.global.plugins`) so the global i18n plugin from `tests/setup.ts` adds no `already registered` warnings. Test-only; no production change.
- Row 21 / L33: this machine is in Asia/Taipei, so a build made here without `TZ=UTC` does not give the plan's "build UTC, reader UTC+8" difference, and the date-identity smoke case cannot go red there. It does discriminate when the build runs under `TZ=UTC` (verified). The CI and stage 8 builds should run in UTC (they normally do); to be stated in the stage 8 fixture notes.
- Production changes beyond the plan's list: none. `ChallengeList.vue`: CS3-CS10 on `tp`; hooks `data-sort-dir`, `data-view-mode`, `data-list-count`, `data-row-date`, `data-card-date` (L-b); `h1` and subtitle from frontmatter; `formatDate` with the page-locale tag and `timeZone: 'UTC'`; `lists` optional with one LW1 warning in setup (L-a); the unused runtime locale dropped. `HomeContent.vue`: the 12 CH1 strings on `tp`, the date as above, `data-home-date`, LW1. Both `challenges.md` gain `subtitle`; both `troubleshooting.md` lose the list-title row. Existing tests changed only in the locale of the expected string (five view-mode lookups now `[data-view-mode="grid"]`, E8's count `zhTW.challenge_list.count_suffix`, stale comments).
- Build artefacts (`.vitepress/wasm`, `.vitepress/dist`, `test-results`) are gitignored and absent from `git status`.

#### Coverage report (hard rule 2, at the close of this ticket's stage 5)

Commands: root `pnpm test --run` (154 files, 7410 passed), `WXL_SMOKE_PAGES=1` build + `pnpm test:smoke` (120 passed), `pnpm --dir create-wxl test` (890 passed, 1 skipped). Per-file counts: `pnpm vitest run <file>` for the unit files (with the env prefix above) and `npx playwright test --list -c playwright.site.config.ts tests/site-smoke/list-strings.spec.ts` for the smoke file. Row ids follow the rows of "Test plan (stage 5)" and the executor's numbering above. VL rows are stage 8 and are not unit tests.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0010-S19 hydration harness (rows 1, 4) | `tests/unit/components/ChallengeList.test.ts`, 189 tests in the file (was 95; the hydration cases are inside) | not measured (no coverage provider installed) | AC-22 / L23; T-0060's first criterion | none; row 1's case was replaced by row 4 as planned |
| 0010-S19 `ChallengeList` SSR and mount, four combinations (rows 2, 3, 8) | `ChallengeList.test.ts` (same file, 189) | not measured | AC-22 / L23, L25 | none |
| 0010-S19 `ChallengeList` CS1, CS2 (rows 6, 7) | `ChallengeList.test.ts` (same file, 189) | not measured | AC-22 / L24 | none |
| 0010-S19 dates (rows 9, 10) | `ChallengeList.test.ts` (189) and `tests/unit/components/HomeContent.test.ts`, 65 tests in the file (was 17) | not measured | AC-22 / L26 | none |
| 0010-S19 `HomeContent` SSR and mount (rows 5, 13) | `HomeContent.test.ts` (65) | not measured | AC-22 / L23, L30 | none |
| 0010-S19 borrowed entries and marks (rows 11, 12) | `ChallengeList.test.ts` (189), `HomeContent.test.ts` (65) | not measured | AC-22 / L27, L28 | none |
| 0010-S19 progress keys and sort on borrowed entries (rows 14, 15) | `ChallengeList.test.ts` (189) | not measured | AC-22 / L31 | none |
| 0010-S19 L32 and LW1 (rows 16-18) | `ChallengeList.test.ts` (189), `HomeContent.test.ts` (65) | not measured | AC-22 / L32, L45 | none |
| 0010-S19 literals CS12/CH2 (row 19) | `ChallengeList.test.ts` (189), `HomeContent.test.ts` (65) | not measured | AC-22 / D46, "Overridden contracts" Area L | none |
| 0010-S8 `tests/site-smoke/list-strings.spec.ts` (rows 20-23) | `list-strings.spec.ts`, 8 tests (static half x2 lists, hydrated half x2 lists, homes x2, meta description x2 locales) | not measured | AC-22 / L33, L46 | none in the file; the Taipei-zone date case discriminates only on a UTC build (see row 21 note) |
| Source checks and PAT (row 24) | `git grep` output recorded above; `tests/unit/site/upstream-equality.test.ts` unchanged and green (part of the 154-file run) | not measured | AC-26 / L44 | stage 6 confirms LH1-LH5 on the epic diff |
| Comment and record updates (row 25) | no new test; the components, site and i18n folders rerun green (50 files, 3358 passed) | not measured | "Overridden contracts › Area L" | stage 6 reads the diff |
| Ticket records (row 26) | none | not measured | D134 / T-0060 `done` | applied by the parent after the merge, not on this branch |
| VL1-VL9 | no unit | not measured | AC-57 | stage 8 on the previews (VL3, VL5-VL9 need the user's approval for pushing and for any temporary range) |

### 2026-12-09 (parent, stage 6 and 7 dispositions; 依使用者授權核准)

- The dispositions of `code-review-T-0079-disposition.md` were made by the parent under the user's standing
  authorization (quoted in the first Comments entry above, 2026-12-08) and are listed to the user. The decisions and
  the open items are in "Stage 6 review" and "Stage 7 security review".
- Fix-round commands and results (executor; surface: Vitest + happy-dom for the unit rows, the built site under
  Playwright for the smoke rows; not the Browser panel):

| Command | Result |
|---|---|
| `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/unit/i18n/locales.test.ts` (before the helper existed) | red: 3 failed, 9 passed |
| the same env prefix, `pnpm vitest run tests/unit/components/ChallengeList.test.ts tests/unit/components/HomeContent.test.ts tests/unit/i18n tests/unit/site` | 29 files, 2839 passed |
| `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`, then `pnpm test:smoke -- tests/site-smoke/list-strings.spec.ts` | 8 passed |
| timeZone mutation: `sed` removes `timeZone: 'UTC'` from both components' `formatDate`, same `TZ=UTC` build, same smoke file | 4 failed (hydration cases `/en/challenges` and `/challenges`, home cases `/en/` and `/`), 4 passed; restored from copies, rebuilt, 8 passed |
| L46 mutation: `cp platform/en/challenges.md` aside; `sed -i '' 's/^subtitle:/description:/' platform/en/challenges.md`; `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`; the same smoke file | 1 failed (the L46 case for en, at the frontmatter-subtitle precondition), 7 passed; file restored, rebuilt, 8 passed |
| `python3 scripts/prose-audit/run.py platform/en/guide/index.md platform/zh-TW/guide/index.md` | verdict PASS (exit 0) |
| final: same env prefix, `pnpm vitest run tests/unit/components/ChallengeList.test.ts tests/unit/components/HomeContent.test.ts tests/unit/i18n` | 14 files, 1649 passed |
| final: same env prefix, `pnpm test --run` | 154 files, 7413 passed |
| final: `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`; `pnpm test:smoke -- tests/site-smoke/list-strings.spec.ts` | 8 passed |

- Corrections to the stage 5 entry (the entry itself is left as written; these commands are the reproduction its
  "(verified)" claims lacked): the TZ note and row 21 are the timeZone mutation above, which turns **four** cases red
  (the entry says tests 2 and 4; the executor's run counts the two hydration cases and the two home cases); row 23's
  "not an isolated check" is superseded by the isolated L46 mutation above. Because STD-8 made the list cases skip
  the h1 and subtitle assertions when the frontmatter value is missing, that rename now turns only the L46 case red,
  by design, and at its precondition rather than at the meta-description assertions (F11's open P2).
- Known state: the worktree holds the 12 modified files of the fix round, uncommitted, and the gitignored
  `TZ=UTC WXL_SMOKE_PAGES=1` build.

### 2026-12-09 (parent, after the stage 6 fix check: three P1 closed by the parent; 依使用者授權核准)

The fix check left three P1 (one fix round only, so the parent applied them directly, under the user's standing
authorization quoted above, and listed them to the user):

- STD-8, half 1: `listSnapshot` located the header as `header:has(h1)`, so a list page with a subtitle and no title
  read the subtitle as absent. Now `root.locator('header').first()` (`tests/site-smoke/list-strings.spec.ts:70`).
- STD-8, half 2: the L46 case required a non-empty subtitle. Now an absent subtitle (L24, D44) still runs the
  `<meta name="description">` checks and skips only the subtitle checks.
- STD-2 / F11: reproducing commands, run in this worktree on 2026-12-09 (prefix
  `E="GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true"`; each step is
  `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build && env $E pnpm test:smoke -- tests/site-smoke/list-strings.spec.ts`):
  - baseline: 8 passed;
  - `sed -i '' '/^title:/d' platform/en/challenges.md`: 8 passed (h1 absent, subtitle shown); restored;
  - `sed -i '' '/^subtitle:/d' platform/en/challenges.md`: 8 passed (subtitle absent); restored;
  - L46 alone, the stronger mutation the check asked for: keep `subtitle` and add
    `description: Choose a challenge to begin` to `platform/en/challenges.md`: 1 failed (case 6, the L46 case for
    `en`, at the meta-description equality), 7 passed; restored, rebuilt: 8 passed. This replaces row 23's
    "not an isolated check".
  - Row 21 and the TZ note's "(verified)": the fix round's mutation (both components' `formatDate` without
    `timeZone: 'UTC'`, same `TZ=UTC` build) gave 4 failed (the hydration cases for `/en/challenges` and
    `/challenges`, the home cases for `/en/` and `/`), 4 passed; restored: 8 passed. Row 21's "tests 2 and 4 red"
    predates the home cases' date check and is superseded by this count.
- Also closed (P2 from the check): the spec file's header comment now states the date check discriminates only
  when the build runs in UTC.

### 2026-12-09 (parent, stage 8 external actions approved by the user in person)

- Listed to the user: (1) push `stage8/T-0079` and `stage8/T-0079-en`, later `stage8/T-0078` and `stage8/T-0078-en`;
  (2) create two public temporary GitHub Pages ranges `CXPhoenix/wxl-e2e-0010-t0079` and
  `CXPhoenix/wxl-e2e-0010-t0078` from F-1's head with the packed create-wxl tarball, as T-0077's F-3; (3) delete the
  four branches and two repositories once verification is done. The user, in chat on 2026-12-09: 「同意，照做」.
- Done so far: F-1 `stage8/T-0079` = `3ed6831` + `a022f18`, F-2 `stage8/T-0079-en` = `3ed6831` + `a28c3ec` (fixture
  files taken from T-0077's `010f23b` and `b5496ee`; `_redirects` regenerated by the hook), both pushed. F-3: create-wxl
  packed at `a022f18` (`dist/source.json` commit `a022f182406f375563b2eabca4e0c6378d926b7a`), range made with
  `CREATE_WXL_COMMIT=a022f18… npx --yes --package <tarball> create-wxl wxl-e2e-0010-t0079 --author 'Stage Eight'
  --repo CXPhoenix/wxl-e2e-0010-t0079 --host github-pages --site-name 'Stage Eight Range' </dev/null` (commit
  `0f8c4f6`, no `create-wxl/`, `range.json` without `primaryLocale`), repository created public, Pages source set to
  GitHub Actions, pushed, deployed by `gh workflow run deploy.yml` (run 48223997090).

### 2026-12-09 (parent, stage 8 VL4 closed)

The stage 8 rerun's checker disagreed only on VL4's procedure (`/en/` read with stored `en`, the row says `zh-TW`). The
parent re-ran that half with stored `zh-TW`, every step logged with its exit code (scratchpad
`s8-t0079/ev3/VL4-en-stored-zhTW.log` and `.png`): F-1 = `a022f18` (`git ls-remote`, Cloudflare check run head_sha);
path stays `/en/`, `lang="en-US"`, stored becomes `en` (A5); stats 5/4/1/0/0 as on `/`; `zh-only` first among latest
cards with mark `Traditional Chinese only`, the other two unmarked. VL4 holds; VL1–VL9 all pass; the AC-57 criterion is
checked. Details and two notes for the close-out (VL6's L34 citation; F-6 needs `pnpm challenge:keygen`) are in
`review/stage8-T-0079.md`.

### 2026-12-09 (parent, landing)

Landed on `main` as `cf00fbd` (squash of PR #97, merged by the parent under the user's standing authorization on
2026-12-09T04:27:00Z). PR #97's head `5900f68` passed all 10 checks (`gh pr checks 97`); `main`'s tree at `cf00fbd`
equals `5900f68`'s (`git diff --stat 5900f68 cf00fbd` prints nothing), and Quality Gates run 48228562991 on `cf00fbd`
is `success`. T-0060 is set to `done` with its `pending_*` fields and `revisit_when` kept as history (D134). Status set
to `done`. Stage 8's fixture branches and F-3 are deleted together with T-0078's, after its stage 8 (the user's
approval of 2026-12-09 covers both).
