---
id: T-0080
title: The Traditional Chinese reference page and the completeness test
epic: 0010-primary-locale-layout
status: done
blocked_by: []
---

## Context

Upstream has one page without a Traditional Chinese version, the attack-log export-format
reference. Before this epic it was the English-only subject of `missing-translation.spec.ts`; T-0077
gives that role to the smoke fixture pages (D49), so the page can now be translated (D51) and a guard
can keep upstream complete (D52). Both land in or after the switch, never before (T5): without the
fixtures, translating the page would leave the missing-translation suite with no English-only
subject.

- **The page** (D51): `platform/zh-TW/reference/attack-log-export-format.md` keeps every heading,
  every table row, every fenced block byte for byte and every inline code span of the English page;
  only prose is translated. The agent drafts it; the user reviews the prose at stage 6.
- **The link** (D16): `platform/zh-TW/guide/notes.md` then links to it with the same-folder form
  `../reference/attack-log-export-format.md`, replacing T-0077's interim plain-text mention (T-0077
  removes the old link because no link to the English page builds under both primaries: B72, B74).
  Every relative link upstream then stays inside its locale folder. B71's plugin half (no PL-E11 for
  a same-folder link, both primaries) tests T-0077's link plugin (0010-S6), which exists when this
  ticket starts.
- **The guard** (D52): an upstream-only unit test, decided by `tests/__helpers__/upstreamDecision.ts`
  (D124), fails when a page of the production page list (fixture pages excluded) lacks a version in
  any listed locale; in a range it reports skipped, since translations there are optional.

**Files shared with T-0079.** The two tickets are not ordered, so they must not change the same
file (workflow, stage 4). This ticket's built-site checks (B71, L41) go in
`tests/site-smoke/site-smoke.spec.ts`; T-0079's go in its new `list-strings.spec.ts`. This ticket
does not edit `ChallengeList.vue`, `HomeContent.vue`, the string tables, the list pages,
`guide/troubleshooting.md` or `GLOSSARY.md`. If stage 5 finds that a file of T-0079's must change
here, stop and ask the user to order the two tickets.

**Decisions to confirm before implementing:** D52. (D16 and D51 are stage 1 decisions, realised.)

Spec: `spec.en.md` revision 2, AC-8, AC-24, AC-55, AC-61; `traceability.md` revision 2, D16, D51,
D52, D124, constraint T5, "Overridden contracts › Area L" (the one-page-without-a-translation row);
the claim table in `tickets.md`.

## Deliverable

Every upstream page exists in both locales; the Traditional Chinese notes page's export-format link
opens the Traditional Chinese reference page under either primary locale; a new upstream page
without a translation fails the unit suite on upstream and is skipped in a range.

## Acceptance criteria

- [x] L40: the two reference pages have the same number of headings per level, the same table row
  count per table, byte-identical fenced blocks and the same multiset of inline code spans;
  upstream-only; stage 6 records the user's review of the prose (AC-24)
- [x] L41, B78: `zh-TW/guide/notes.md` holds `](../reference/attack-log-export-format.md)` and no
  `../../`; on the test build its `href` is the Traditional Chinese reference page's URL, checked in
  `site-smoke.spec.ts` (AC-24, AC-8)
- [x] B71: a same-folder relative link resolves inside the page's locale for both primaries; on the
  built upstream site `dist/guide/notes.html` links to `/reference/attack-log-export-format` and
  `dist/en/guide/notes.html` to `/en/reference/attack-log-export-format` (AC-8, which this ticket
  closes; B72–B77 and B79 are T-0077's)
- [x] L42: the completeness test passes on upstream, reports skipped when `isUpstreamDecision` is
  false, and fails naming the page and locale on a fixture page list missing one translation (AC-24)
- [x] V-B1–V-B7 (AC-55, and AC-61 with T-0077's B93), as below
- [x] "Overridden contracts › Area L": the row "Upstream has one page without a Traditional Chinese
  version" changes only as stated

## Stage 8

Its rows reach V-B3 and V-B4 (B71: the link opens the Traditional Chinese reference page), and it
claims the V-B table (AC-55, AC-61). Area B's rows are also in T-0077 and in T-0081 (B88, B89, which
move to whichever ticket of the epic lands last, tickets.md "Open items", 2), and this ticket is not
ordered against T-0081, so area B's last ticket (T8) is whichever of this ticket and the holder of
B88 and B89 lands second. No V-B row reaches B88 or B89 (V-U5 cites B89, and runs in T-0081); this
ticket runs the V-B table in full in any case, and if the holder of B88 and B89 lands after it, that
ticket runs it in full again. Here: V-B1, V-B2, V-B5 and V-B6 in the terminal on scratch copies (F-6),
V-B6 also in the Browser panel; V-B3 in the Browser panel on F-1 `stage8/T-0080`'s Cloudflare Pages
preview; V-B4 on a temporary GitHub Pages range created from F-1's head and redeployed with
`{"primaryLocale":"en"}`; V-B7 in the terminal on a scratch clone of F-2 `stage8/T-0080-en`. If this
ticket lands after T-0079, it also runs VL1–VL9 in full, as T-0079's Stage 8 lists them. Pushing the
branches, creating the temporary range and deleting them each need the user's approval first.

## 給使用者（zh-TW）

上游唯一沒有繁中版的頁面是攻擊紀錄匯出格式的參考頁。T-0077 讓 smoke 測試改用專用的測試頁之後，這一頁就可以翻譯了（D51）：標題、表格列、程式碼區塊與行內程式碼都和英文版一模一樣，只翻散文；初稿由 agent 寫，第 6 階段請你審。繁中 `notes.md` 補回連結，用同一個語系資料夾裡的寫法指向這一頁，取代 T-0077 暫時只寫頁名、不加連結的文字。另外新增一個只在上游執行的測試（D52）：上游任何一頁缺了某個語系的版本就失敗，老師的靶場裡則略過。

這張票實作時多了三件事。第一，新增 `platform/zh-TW/reference/` 資料夾後，依 D154 正式站的 `_redirects` 會多一條轉址規則 `/zh-TW/reference/*  /reference/:splat  302`，`redirects.test.ts` 的預期與 traceability 的 S-§4.1 一併改成五條（revision 2.8）。第二，所有只在上游執行的 vitest 測試，現在把略過的理由寫進測試標題（`upstreamOnlyTitle`），因為 vitest 只會從標題顯示略過的理由；D124 的判斷規則不變。第三，T-0078 已先合併進 main（`7a4d6da`），本票從那裡切出，所以 `blocked_by` 已清空。第 8 階段要把 V-B1–V-B7 全部重跑；建置區還有 T-0081 帶的 epic 收尾兩列（B88、B89），如果帶著它們的那張票比這張晚合併，那張票會再全部跑一次。這張票和 T-0079 沒有先後順序，所以不改同一個檔案：連結的建置後檢查放在 `site-smoke.spec.ts`。要確認的決策：D52。

## Test plan (stage 5)

Revision 2 of this plan (2026-12-10), after one review round. Drafted against `origin/main` at `ad26d76` (T-0077 landed in #95, T-0079 in #97 as `cf00fbd`) and `traceability.md` revision 2.6. Columns follow `docs/agents/workflow.md` stage 5; conventions as in T-0077's plan. "Both P" means the case runs with `P = en` and `P = zh-TW`, set by an argument or a fixture tree's own `range.json`, never by the client fallback (D31) or an environment variable (D21). "Upstream-only" means declared through `upstreamOnlySkipReason` of `tests/__helpers__/upstreamDecision.ts` (D124, B93). Real-tree expectations that are not upstream-only come from `P` through `localePath` (D54).

### Entry condition: T-0078 and T-0080 must be ordered first

This ticket and T-0078 change the same two files and are not ordered (`T-0078`: `status: review`, `blocked_by: [T-0077]`; `T-0080`: `blocked_by: [T-0077, T-0079]`; the 2026-11-15 decision ordered only T-0079, T-0080, T-0081).

- `tests/unit/site/redirects.test.ts`: T-0078's branch (`9777272`) changes lines 1-5 and appends 100 lines after 912. This ticket must change the expected list at `:513-521` (D154 row below) and, for the title helper, the declarations at `:501` and `:513`. Dropping the title helper from this file would not remove the overlap, because the D154 change is forced by adding `platform/zh-TW/reference/`.
- `.proj.specs/0010-primary-locale-layout/traceability.md`: T-0078's branch takes it to revision 2.7; this ticket must revise S-§4.1 (D154 row below).

By workflow stage 4 ("Tickets that change the same file in turn are merged into one, or ordered") no test is written and no file is edited until the user orders the two tickets (open item 1). Proposed order: T-0078 first (it is at stage 6-7), T-0080's frontmatter gains `T-0078` in `blocked_by`, and the ticket branch is cut from `main` after T-0078 lands. The rows below hold under either order; line numbers and the red baseline are re-measured on the `main` the branch is cut from, and the S-§4.1 revision takes the next free revision number.

### Facts measured on `ad26d76`

- `platform/zh-TW/` holds `challenge/`, `challenges.md`, `guide/`, `index.md`, `smoke-fixtures/`; no `reference/`. `platform/en/reference/` holds exactly one page, `attack-log-export-format.md`: headings `{h1: 1, h2: 2}`, one table (header, delimiter, 13 body rows), **zero fenced blocks**, 81 inline code spans (66 distinct, by `` `[^`\n]+` ``), five ordered-list items, no frontmatter.
- `platform/zh-TW/guide/notes.md:158` ends with T-0077's interim text `詳細演算法見「公開匯出格式」參考頁。`; `platform/en/guide/notes.md:158` ends with `See the [public export format](../reference/attack-log-export-format.md).`
- VitePress writes the built link relative: `.vitepress/dist/en/guide/notes.html` holds `href="./../reference/attack-log-export-format"`. B71's "links to `/reference/…`" is asserted on the href resolved against the page's URL.
- `tests/unit/site/upstream-equality.test.ts:234-245` already lists `platform/zh-TW/guide/notes.md` (D16) and `platform/zh-TW/reference/attack-log-export-format.md` (D51) in `EXCEPTIONS`; no edit there.
- **D154.** `scripts/generate-redirects.ts:119-134` (`oldAddressRules`) writes one rule `/zh-TW/<dir>/*  /<dir>/:splat` for every top-level folder of `platform/zh-TW/` that holds a page. `platform/public/_redirects` ends with four old-address rules (`/zh-TW/`, `/zh-TW/challenge/*`, `/zh-TW/challenges`, `/zh-TW/guide/*`); `redirects.test.ts:513-521` (upstream-only) expects exactly those four; `traceability.md:1200-1212` (S-§4.1) names the four folders and writes the four rules out. Adding `platform/zh-TW/reference/attack-log-export-format.md` adds a fifth rule, `/zh-TW/reference/*  /reference/:splat  302`, between `/zh-TW/guide/*` and the end (UTF-16 order). The pre-commit hook regenerates `_redirects` when a page under a listed locale is added (`scripts/pre-commit.sh:6-7`), and `redirects-generated.test.ts` fails on a stale file.
- **L38.** `traceability.md:2107` expects `git grep -n "attack-log-export-format" -- tests/site-smoke` to print nothing; it prints nothing today.
- `GITHUB_REPOSITORY=someone/else npx vitest run tests/unit/site/redirects.test.ts tests/challenge-validate.test.ts`: the default reporter prints only `10 skipped`; `--reporter=verbose` prints the reason only for the two declarations that put it in the title (`tests/challenge-validate.test.ts:306`, `tests/unit/scripts/challenge-keygen.test.ts:1812`). Ten D124 vitest declarations show no reason: `config-base.test.ts:226, 329, 416`; `home-links.test.ts:171`; `source-layout.test.ts:94`; `layout-error.test.ts:31`; `upstream-equality.test.ts:281`; `redirects.test.ts:501, 513`; `tests/unit/challenge/declaration.test.ts:337`. T-0078's branch adds no D124 declaration.

### Unit and smoke rows

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S23, pure `markdownStructure(text)` (test-local, name at `/tdd`) | L40: the comparison itself can fail | `tests/unit/site/locale-completeness.test.ts` (new); fixture strings, runs everywhere | AC-24 / L40. Returns heading counts per level, body-row count per table in document order, the fenced blocks as exact strings, the inline code spans as a sorted multiset. Each of these makes two fixtures compare unequal: one `##` turned into `###`; one table row removed; a row moved from table 1 to table 2 (same total); one byte changed inside a fenced block; a fenced block's info string changed; one inline span changed (`` `full` `` to `` `Full` ``); one inline span duplicated (multiset, not set) | A `#` line, a `\|` line and a backtick span inside a fenced block count only as part of that block. Needed because the real English page has no fenced block, so the real-file row cannot prove that clause |
| 0010-S23 | L40: the Traditional Chinese reference page exists with the English page's structure | same file; real files; upstream-only | AC-24 / L40, D51. `platform/zh-TW/reference/attack-log-export-format.md` exists; `markdownStructure(zh)` `toEqual` `markdownStructure(en)`. The English side is pinned so an empty result cannot pass: headings `{1: 1, 2: 2}`, tables `[13]`, fenced `[]`, 81 inline spans. Red before the page exists | The Traditional Chinese text differs from the English text and holds CJK characters (a byte copy would satisfy the structure). Heading text and table cells are compared by count only (open item 4). Prose is not asserted: stage 6 |
| 0010-S23, pure `missingLocaleVersions(entries, primary, locales)` (name at `/tdd`) | L42: a page list missing one translation fails naming the page and the locale | same file; fixture lists, runs everywhere; both P | AC-24 / L42, D52. `['/', '/en/', '/en/reference/x']` with `P = zh-TW` gives `[{ page: '/reference/x', locale: 'zh-TW' }]`; `['/', '/en/', '/guide/a']` gives `[{ page: '/guide/a', locale: 'en' }]`; the mirrored lists under `P = en` give the same pages with `/zh-TW/` as the prefixed side; a complete list gives `[]`. The failure text holds one line per miss, `locale completeness: "<page>" has no <locale> version` (proposed wording; the row fixes only that page and locale are named) | Two misses are both reported, sorted. A challenge brief (`/challenge/s/`) is a page like any other. `locales = ['en', 'zh-TW', 'ja']`: a page without `ja` is reported ("any listed locale"). A segment that only starts like a code (`/english/x`) is not a locale prefix |
| 0010-S23 + `.vitepress/pageList.ts` | L42: the production predicate, so fixture pages are excluded | same file; temporary tree under `os.tmpdir()` | D52, D49. A complete tree plus `en/smoke-fixtures/english-only.md` and `zh-TW/smoke-fixtures/traditional-chinese-only.md`: `missingLocaleVersions(pageListFromDir(root, P), P, LOCALES)` is `[]`; with `{ smokePages: true }` it reports both fixture pages, which shows the predicate is what excludes them | Both P |
| 0010-S23 | L42: passes on upstream; skipped where the decision is false | same file; real tree; upstream-only | AC-24 / L42. Real tree: for each P, `missingLocaleVersions(pageListFromDir('platform', P), P, LOCALES)` is `[]`. Red before the page exists: `"/reference/attack-log-export-format" has no zh-TW version`. Skip half, as `upstream-equality.test.ts`'s `loadEquality` does (U139): the entry point called with the reason for a range (`upstreamOnlySkipReason(undefined, upstreamManifest, true, true)`) and for a fork returns `{ skip: reason }` without reading the tree (a missing directory does not throw) | The declaration uses the title helper of the B93 row below. Recorded once for the coverage table: `GITHUB_REPOSITORY=someone/else pnpm vitest run tests/unit/site/locale-completeness.test.ts --reporter=verbose` exits 0 and prints `↓ … [skipped: not upstream: this tree is not the upstream repository (a fork)]`; the fixture cases still run |
| content (grep) | L41, B78: the notes page's link | same file; real file; upstream-only | AC-24, AC-8. `platform/zh-TW/guide/notes.md` holds `](../reference/attack-log-export-format.md)` exactly once and holds no `../../`; it no longer holds `「公開匯出格式」參考頁`. Red today | `platform/en/guide/notes.md` is unchanged (`git diff origin/main -- platform/en/guide/notes.md` empty, stage 6) |
| 0010-S6 `primaryFolderLinks(md, primary)` | B71, plugin half: a same-folder relative link is not PL-E11 | `tests/unit/site/primary-folder-links.test.ts` (new describe) | AC-8 / B71. Rendering does not throw and the href resolves inside the page's locale: `../reference/x.md` from `zh-TW/guide/notes.md` gives `/reference/x` under `P = zh-TW` (`relativePath` `guide/notes.md`) and `/zh-TW/reference/x` under `P = en`; from `en/guide/notes.md` gives `/en/reference/x` under `P = zh-TW` and `/reference/x` under `P = en`; `./network` from each page stays beside it | Both P × both page locales, eight cases. `env` as VitePress sets it, `cleanUrls: true`; resolved with `new URL(href, 'http://a.com/<page URL>')` as B73's case does. Expected to pass at once (the plugin is T-0077's): the row adds missing coverage and is recorded as such in the coverage table |
| 0010-S20 `oldAddressRules`, real tree (D154, S-§4.1) | The new top-level folder `platform/zh-TW/reference/` gets its old-address rule, and the committed file carries it | `tests/unit/site/redirects.test.ts:513-521` (upstream-only; expected list edited, no new case); `platform/public/_redirects` regenerated by the hook, or by `pnpm redirects:generate`, and committed with the page | S-§4.1, D154. The old-address rules of the real file equal, in this order: `/zh-TW/ → /`, `/zh-TW/challenge/* → /challenge/:splat`, `/zh-TW/challenges → /challenges`, `/zh-TW/guide/* → /guide/:splat`, `/zh-TW/reference/* → /reference/:splat`, all 302. Red-green order at `/tdd`: the expected list is extended first (red: four rules on file), then the page is added and the file regenerated (green). `redirects-generated.test.ts` (stale check) passes on the committed file. `git diff origin/main...HEAD -- platform/public/_redirects` shows exactly one added line and no other change | The existing cases "does not hide one rule behind a more general one" and "admits no rule that is neither…" stay green unchanged (`/zh-TW/reference/*` shadows nothing after it and has the folder shape). Dynamic-rule count goes from 6 to 7, far under Cloudflare's 100. Under `P = en` the section is absent (S24, existing case). Fixture expectations that spell `/zh-TW/guide/*` (`pre-commit-sh.test.ts:185, 3562`; `redirects-generated.test.ts:546-584`; `redirects.test.ts:624`) build their own trees and are not edited; confirmed by the full run in the regression row |
| 0010-S8, built files | B71, smoke half: the built upstream links | `tests/site-smoke/site-smoke.spec.ts`; upstream-only; test build | AC-8 / B71. The page name `<ref>` is derived at run time: the one `.md` file of `platform/en/reference/` (the case first asserts there is exactly one, so an empty or grown folder fails loudly instead of passing). In `<main>` of `dist/guide/notes.html` exactly one href ends with `reference/<ref>` and `new URL(href, 'http://x/guide/notes').pathname` is `/reference/<ref>`; in `dist/en/guide/notes.html`, against `/en/guide/notes`, it is `/en/reference/<ref>`. `dist/reference/<ref>.html` has `lang="zh-TW"` and `dist/en/reference/<ref>.html` `lang="en-US"`. Red today: the Traditional Chinese notes page has no such href | The literal page name does not enter `tests/site-smoke`, so L38's grep keeps holding (regression row). Scoped to `mainContent` (the sidebar repeats link text). `test.skip(skipReason !== undefined, skipReason ?? '')` with `UPSTREAM_DECISION_INPUTS`. "VitePress's check applies": the build that produced `dist` passed its dead-link check |
| 0010-S8, rendered page | L41, B78 smoke half: the link opens the Traditional Chinese reference page | `site-smoke.spec.ts`; upstream-only; test build | AC-24 / L41. Stored `zh-TW`; open `localePath('zh-TW', 'guide/notes')`; the one `main a` whose href ends with `reference/<ref>` (same run-time `<ref>`) is clicked; the path becomes `localePath('zh-TW', 'reference/' + ref)` with no `.html`; `<html lang="zh-TW">`; the `h1` text equals the first `# ` line of `platform/zh-TW/reference/<ref>.md`; the missing-translation line is absent | URLs through `localePath` only (D54). The `h1` is read from the source file so a prose change at stage 6 does not break the test. Under `P = en` the same page pair is observed by V-B2 and V-B4 (this case is skipped in a range) |
| test helper | AC-61, D124: a vitest D124 row shows the decision's reason | `tests/unit/scripts/upstream-guard.test.ts` ("D124 upstream-only skip reason (B93)" describe); `tests/__helpers__/upstreamDecision.ts` | A pure `upstreamOnlyTitle(title, reason)` (name at `/tdd`) returns `title` for `undefined`, `X [skipped: not upstream: this tree has its own range.json (a range)]` for the range reason and `X [skipped: not upstream: this tree is not the upstream repository (a fork)]` for the fork reason (exact strings, the form `challenge-validate.test.ts:306` already prints) | The helper imports nothing from vitest: Playwright specs import the same module |
| test declarations | AC-61, D124: every vitest D124 declaration uses the title helper | same describe: a source scan over `tests/**/*.test.ts`; the ten declarations listed above, the two already titled, and this ticket's new ones | Every `describe.skipIf` / `it.skipIf` whose condition comes from `upstreamOnlySkipReason` passes its title through `upstreamOnlyTitle`; the scan lists file and line of any that does not. Red today: it names the ten declarations. Removing the wrapper from one makes it fail again (mutation recorded) | Includes `redirects.test.ts:501, 513`, which is allowed only once the entry condition is met (the file is then this ticket's in turn). `skipIf(platform() === 'win32')` and `skipIf(!canRun)` are not D124 rows. `sentence-map.test.ts:82` and `fork-init.test.ts:4271` gate with `realUpstreamDecision` for 0004/0007 rows and are left alone (open item 5). Playwright rows already pass the reason to `test.skip` |
| regression | T5, D49, L38: translating the page leaves the suites that used it whole | existing tests, no new case | `pnpm test --run` green with `upstream-equality.test.ts` unchanged and with the D154 row's one edited expectation; on `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`, `pnpm test:smoke` green, including `missing-translation.spec.ts` (its subjects are the smoke fixtures) and "the page list spelling matches the pages VitePress published". `git grep -n "attack-log-export-format" -- tests/site-smoke` prints nothing (L38, unchanged; recorded in the coverage table) | If `/tdd` finds a fixture-tree test that reads the real `platform/zh-TW/` and counts old-address rules, it is reported, not silently edited |

### Stage 6 rows (no unit test)

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| D51 prose | L40: the user reviews the translation | ticket, "## Stage 6 review" › "Prose review (D51, L40)" | The entry records: the date; the reviewed blob (`git rev-parse HEAD:platform/zh-TW/reference/attack-log-export-format.md`); what the user was shown (every English paragraph, heading, list item and table "Meaning" cell beside its translation); the user's verdict quoted in their own words; each requested change with the commit that applied it; the L40 unit file re-run after the last change, with its result. The L40 criterion is ticked only when the entry exists | A change after the verdict records a new blob and a new verdict. Headings and table cells are shown explicitly (open item 4). The notes page's one changed sentence is shown in the same entry |
| D124 / B93 | the new real-tree tests are upstream-only through the helper | `git grep -n "upstreamOnlySkipReason" -- tests/unit/site/locale-completeness.test.ts tests/site-smoke/site-smoke.spec.ts` | Each of L40, L41, B78, L42's real-tree case and B71's smoke case is declared through the helper; the fixture cases are not gated | — |
| S-§4.1 (matrix revision) | the matrix says what the tree now holds | diff reading of `traceability.md` | `traceability.md:1200` names `reference/` among the folders of upstream's `platform/zh-TW/`, and the written-out block gains `/zh-TW/reference/*  /reference/:splat        302` as its last line; the revision header records the change, citing D154 and D51; nothing else in the file changes (`git diff --stat` shows one file, the three hunks) | Made only after the user approves it (open item 2). No D-number: D154 already fixes the rule; the block is its illustration on upstream's tree. L38 is not edited |
| Overridden contracts › Area L | the row "Upstream has one page without a Traditional Chinese version" changes only as stated | diff reading | `git diff origin/main...HEAD -- .proj.specs/0008-*` is empty (the row says "no edit needed; recorded here") | The OQ-023 history is not edited |
| T5; file ownership against every unlanded ticket | order and file ownership | `git merge-base --is-ancestor 18fd7a1 HEAD`, `… cf00fbd HEAD`, and `… <T-0078's squash commit> HEAD` (or, if the user orders T-0080 first, T-0078's ticket records the mirror check); `git diff --name-only origin/main...HEAD`; for every ticket of the epic that is not `done`, `git diff --name-only origin/main...<its branch>` | All `is-ancestor` checks exit 0. This ticket's diff names none of T-0079's files (`ChallengeList.vue`, `HomeContent.vue`, `.vitepress/theme/i18n/messages/*`, `platform/*/challenges.md`, `platform/*/index.md`, `platform/*/guide/troubleshooting.md`, `GLOSSARY.md`, `tests/site-smoke/list-strings.spec.ts`). Its intersection with the diff of every unlanded, unordered ticket is empty. Against T-0078 (`scripts/generate-redirects.ts`, `scripts/pre-commit.sh`, `tests/__helpers__/preCommitRepo.ts`, `tests/pre-commit-sh.test.ts`, `tests/unit/site/redirects.test.ts`, `traceability.md`) the only shared names are `redirects.test.ts` and `traceability.md`, and only because the two tickets are ordered | T-0081 is ordered after this ticket (`blocked_by` T-0080). A non-empty intersection with an unordered ticket stops the ticket and goes to the user |

### Stage 8 rows (AC-55, AC-61, AC-57; not unit tests)

Fixtures as `traceability.md` "Fixtures and surfaces (D119)" defines them. F-1 is `stage8/T-0080` (ticket branch plus `zh-only` #999, `platform/en/stage8-en-only.md`, `platform/public/zh-TW/stage8.txt`; `P = zh-TW`; Cloudflare Pages preview, base `/`). F-2 is `stage8/T-0080-en` (`range.json` `{"primaryLocale":"en"}`, `en-only` #998). F-3 is a temporary GitHub Pages range packed from F-1's head: first deploy `P = zh-TW`, second deploy `P = en` with `zh-only` deleted. F-6 is a scratch clone of the ticket branch, never pushed, one per group, deleted afterwards. Pushing F-1 and F-2, creating F-3 and deleting all three each need the user's approval first.

Carried from the earlier stage 8 records: every log starts with `git rev-parse HEAD` and a dump showing `GITHUB_REPOSITORY`, `WXL_EXPECT_UPSTREAM` and `CI` unset; a cold F-6 clone runs `pnpm challenge:keygen` before `pnpm test:challenges`; every smoke build is `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`; clones, builds and full suites run one at a time (disk space is checked before each group; the T-0077 run hit `ENOSPC`); challenge pages are opened with the page's Browser tab loaded (hard rule 4); each browser request starts from cleared `localStorage`, `sessionStorage` and IndexedDB, with the stored value set and read back.

| Row | Surface | Fixture | Checks (rows) |
|---|---|---|---|
| V-B1 | Terminal: `pnpm docs:build` (also `docs:dev`, `docs:preview` for PL-E08) | F-6, one copy per case | PL-E01–PL-E14, PL-E17, PL-E18: non-zero exit, the canonical first line, one PL code only, listed paths for list codes. PL-E11 is made by replacing this ticket's new link in `zh-TW/guide/notes.md` with `../../en/reference/attack-log-export-format.md` under `P = en`; with the rule disabled, exit 0. B74 by restoring `../../reference/attack-log-export-format.md`: under `en` exit 0 and the href opens the English page; under `zh-TW` non-zero with VitePress's dead-link report |
| V-B2 | Terminal: `pnpm docs:build` | F-6 copy with `{"primaryLocale":"en"}` | Files follow the `en` column; `dist/index.html` `lang="en-US"`, `dist/zh-TW/index.html` `lang="zh-TW"`; hero hrefs per the home-page-links table. Added for L41 under `P = en`: `dist/zh-TW/reference/attack-log-export-format.html` exists with `lang="zh-TW"`, and the link in `dist/zh-TW/guide/notes.html` resolves to `/zh-TW/reference/attack-log-export-format`. Added for D154: `dist/_redirects` holds no `/zh-TW/reference/*` line (no old-address section under `P = en`) |
| V-B3 | Browser panel; one `curl -sI` | F-1 preview | Stored `zh-TW`: `/` is the Traditional Chinese home; both hero buttons reach `/challenges` and `/guide/`; on `/guide/notes` the export-format link opens `/reference/attack-log-export-format`, `<html lang="zh-TW">`, the translated `h1`, no missing-translation line (closes T-0077's record that the page named the reference with no link). Stored `en`: `/en/` buttons reach `/en/challenges` and `/en/guide/`; the nav title on `/en/guide/notes` returns to `/en/`; `/en/challenge/door-is-open/` renders the English brief and the challenge loads in the Browser tab (B61, B70, B71, B81). Added for D154: `curl -sI <preview>/zh-TW/reference/attack-log-export-format` answers 302 with `Location: /reference/attack-log-export-format` |
| V-B4 | Browser panel | F-3, second deploy (`P = en`, base `/<repo>/`) | V-B3 mirrored with prefixes and stored values swapped: on `/<repo>/zh-TW/guide/notes` the link opens `/<repo>/zh-TW/reference/attack-log-export-format` in Traditional Chinese; every href carries `/<repo>/` once (B61, B70, B71) |
| V-B5 | Terminal: `pnpm build` | Fork-shaped copy in the F-6 scratch area: the tree at `65de8c0` plus this epic's `.vitepress/`, `scripts/`, `platform/shared/`, `package.json` and HEAD's `pnpm-lock.yaml` (T-0077's approved deviation) | Non-zero exit; stderr holds PL-E08's first line with the old-layout pages and the README pointer; no other PL line; nothing printed between `wasm:build` and that line (B37, B38) |
| V-B6 | Terminal and Browser panel: `pnpm docs:dev` | F-6 | `/guide/python` Traditional Chinese and `/en/guide/python` English; after writing `{"primaryLocale":"en"}` and reloading, `/guide/python` is still Traditional Chinese; after a restart `/guide/python` is English and `/zh-TW/guide/python` Traditional Chinese. `range.json` content and the server PID printed at each step (B15, B49) |
| V-B7 | Terminal | Scratch clone of F-2 | `pnpm install && pnpm test --run` with `--reporter=default --reporter=json --outputFile=<scratch>/vitest.json` (or `--reporter=verbose`), then `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build && pnpm test:smoke`: both pass. Every skipped vitest case that belongs to a D124 declaration carries `[skipped: not upstream: this tree has its own range.json (a range)]` in its full name, the completeness test and `redirects.test.ts`'s two among them; every skipped Playwright case prints the same reason, the two new `site-smoke.spec.ts` cases among them; the URLs the smoke suite derives are `P = en`'s. Counts recorded beside T-0077's (7082 passed, 74 skipped; 103 passed, 9 skipped) (B93, D54, D124) |
| VL1 | Terminal: `curl -s` | F-1 preview | `/challenges`, `/en/challenges`, `/`, `/en/`: CS1–CS9 and CH1 per locale, every text recorded (L33) |
| VL2 | Browser panel | F-1 | Stored `zh-TW` / `en`; list and grid match VL1's texts and dates after hydration; `/en/challenges` shows `zh-only` with `Traditional Chinese only` and `lang="zh-TW"`; `/challenges` shows no mark (L26, L27, L28, L33) |
| VL3 | Browser panel | F-1 | `/en/challenges`, stored `en`: copy text `wxl.browserlab.online/en/c/999`; a pointer click on the row lands on `/challenge/zh-only/`, the line in English, stored still `en` |
| VL4 | Browser panel | F-1 | Stored `zh-TW` on every read, `/en/` included: `zzzz-no-match` gives `找不到符合條件的題目，請調整搜尋或篩選條件。`; stats equal on `/` and `/en/`; `zh-only` first among the latest cards, marked only on `/en/` (L25, L30) |
| VL5 | Browser panel and `curl -s` | F-3, first deploy (`P = zh-TW`) | `/<repo>/en/challenges`, stored `en`: row hrefs carry `/<repo>/` once; page-mode copy text is `SITE_ORIGIN` plus the entry URL (L22, S54). The log records `CREATE_WXL_COMMIT` and the tarball hash so the range is tied to F-1's head |
| VL6 | Terminal; one request | F-6 builds; F-1 preview | `pnpm docs:build` then PAT4 exit 0; `WXL_SMOKE_PAGES=1 pnpm docs:build` then PAT4 exit 1; `/en/smoke-fixtures/english-only` on F-1 is the 404 page with `.NotFound` (L36; the matrix cites L34, an erratum for close-out) |
| VL7 | Terminal and Browser panel: `pnpm docs:dev` | F-6 | Stored `zh-TW`, one edit at a time, no restart: `difficulty: hard` shows badge `hard` on reload; a new zh-TW brief title shows on reload; after reverting, `git status --short` is empty (L21) |
| VL8 | Terminal and Browser panel: dev server | F-6, cold, after `pnpm challenge:keygen` | `pnpm test:challenges` passes; `/challenge/door-is-open/` with nothing stored: path unchanged, `<html lang="zh-TW">`, title 知的必要, the Browser tab loads the app (L43) |
| VL9 | `curl -s` and Browser panel | F-2 preview (`P = en`) | `/zh-TW/challenges` (stored `zh-TW`): `en-only` #998 with `只有英文` and `lang="en"`; `/challenges` (stored `en`): English, no marks; CS1–CS9 per locale in the `curl` output and after hydration (L23, L27, L33) |

V-B1–V-B7 and VL1–VL9 run in full here: this ticket lands after T-0079, and it runs the V-B table whether or not T-0081 runs it again. Each group is run by an executor and judged by a second agent from the raw log; the report goes to `.proj.specs/0010-primary-locale-layout/review/stage8-T-0080.md`.

### Open items

1. **Order T-0078 and T-0080 (needs the user).** Both change `tests/unit/site/redirects.test.ts` and `traceability.md`. Proposed: T-0078 first; `T-0078` is added to this ticket's `blocked_by`; the branch is cut after T-0078 lands. Nothing is written before the decision.
2. **S-§4.1 revision and the new public redirect (needs the user).** The new folder adds `/zh-TW/reference/*  /reference/:splat  302` to production's `_redirects` by D154, and the S-§4.1 block is revised to match. Proposed: accept both; the alternative (keeping the page out of a top-level folder) contradicts D51's path.
3. **L38's grep stays as written.** The two smoke cases read the page name from `platform/en/reference/` at run time, so the literal never enters `tests/site-smoke`. No erratum.
4. **Heading and table-cell text.** D51 says the page "keeps every heading, every table row"; L40 compares by count. Proposed: translate heading text, the table's header cells and the "Meaning" cells, keep every inline code span and the "Field" cells, and show the headings to the user in the stage 6 prose review. The tests pass under either reading.
5. **Where the skip reason shows.** vitest prints a skipped case's title only under `--reporter=verbose` or in the JSON report, so V-B7 uses one of them. The title helper changes ten declarations in seven of T-0077's test files and adds one exported string function; D124's one declaration point is unchanged. The two older `realUpstreamDecision` gates are not D124 rows and are left as they are. If the source scan proves brittle at `/tdd`, it falls back to B93's stage 6 `git grep`.
7. **V-B2 and V-B3 each gain observations** (the link and reference page under `P = en`; the D154 redirect present on F-1 and absent under `P = en`).
8. **F-1 fails the completeness test by design** (`stage8-en-only`, `zh-only`); Quality Gates do not run on `stage8/*`. One run of the completeness file on an F-1 clone is recorded as an extra observation, not a V row.
9. **Fenced blocks.** The English page has none; the fixture row carries that clause.

### Changes in this revision

| Changed claim | Source |
|---|---|
| T-0078 and T-0080 share two files and are unordered; entry condition added | `git diff --name-only origin/main...9777272`; ticket frontmatter; `workflow.md` stage 4 |
| Adding the page adds a fifth old-address rule; new D154 row, `_redirects` diff, S-§4.1 revision (the earlier plan's "`pnpm test --run` green" was wrong as written) | `scripts/generate-redirects.ts:119-134`; `redirects.test.ts:513-521`; `traceability.md:1200-1212` |
| Smoke cases derive the page name at run time; L38 unchanged (the earlier plan proposed an erratum) | `traceability.md:2107` |
| File-ownership row covers every unlanded ticket, T-0078's files listed | T-0078 branch diff |

## Stage 6 review

Reviewed on 2026-12-10 with the project `code-review` skill. Full findings:
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0080.md`; one disposition per finding:
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0080-disposition.md`.

**Surface.** Committed layer, base and merge-base `7a4d6da`, HEAD `e02ad2f` (branch
`tickets/T-0080/zh-tw-reference-page-and-completeness-test`): two commits, one captured diff (19 files); this ticket
file excluded as the record. Entry: `status: review`; L40 stays unchecked (see "Prose review"); AC V-B1 to V-B7 waits
for stage 8.

**Method.** `harness-reviewer` (Opus 5.5, high), read-only, Read/Glob/Grep only, one axis each (Standards, Spec). Every
finding was classed by the fixed rule stated at the top of the disposition file (the same as T-0077's and T-0078's).
One fix round followed; a checker then read only the fixed items.

**Counts.** 42 findings: Standards 24 (0 high, 6 medium, 18 low), Spec 18 (0 high, 1 medium, 17 low). Dispositions:
25 fixed in this ticket, 6 decided under the standing authorization (STD-5, STD-8, STD-14, F16, F17, F18), 2 another
step (F7, SMELL-2: stage 8 V-B7 observes the real skip on F-2), 9 quality-only cleanup not taken (STD-16, F9, F15,
SMELL-1, SMELL-3 to SMELL-7).

**The worst issue on each axis.** Standards, STD-1: the new page translated "flag attempts" as 「旗標嘗試」, which
GLOSSARY.md's `flag` entry bans. Spec, F1: the same sentence.

**What was fixed.** The page's terms per GLOSSARY.md (「flag 嘗試」, 「題目 slug」, 「匯出檔」 for the nine places that
said 「封包」, 「全站清除」, 「滲透筆記」, 「活動痕跡」), the translated table header `| 欄位 | 意義 |`, and two reworded
sentences (F5, F6); a CJK check for every Meaning cell and ordered-list item in the completeness test (F8); the
smoke case reads `LOCALE_LANG`, waits for hydration before the missing-translation count, and its comment names B71
and L41/B78 (F10, F11, STD-15); traceability revision 2.8 and the D124 row (F14); this ticket's coverage rows, user
paragraph, blocked_by comment, open items and erratum (STD-7, 9, 10, 11, 12, 13, F12, F13, SMELL-8).

**Open after the checker (listed to the user).** Two P1 items, neither closed: STD-13 (the stage 5 close line points to
`.proj.handoffs/orchestrator/t0078-t0080/` for the reviewers' reports and the P2 list, which that directory does not
hold, and which exists only in the main checkout), and the F8 fix-round record (results without a `vitest run` command
line). P2: `匯出檔` now names both the file and the logical package; the F8 check skips the table header row, so F4's
translation is unguarded; no red run recorded for F11's hydration wait; F14's D124 row lacks a revision marker and the
S-§4.1 stage 6 row's "three hunks" is now four; the zh-TW paragraph and the English Context line still say T-0079 has no
order; coverage line 297 has no path:line; the open items read 1, 2, 3, 4, 5, 7, 8, 9. T-0078's own `status: review`
was not changed. Details in the disposition file's "After the checker".

### Prose review

Reviewed by the user on 2026-12-10. The parent gave the user a side-by-side file (every English heading, paragraph,
table row and list item above its translation, 29 blocks, plus the one changed sentence of
`platform/zh-TW/guide/notes.md`), built from commit `3ed2be8`: page blob `c5f56cf90bd61c983194a836e835e5844dd07080`
(`git rev-parse 3ed2be8:platform/zh-TW/reference/attack-log-export-format.md`). The parent pointed out three places to
look at (「全站清除」 for "clearing all stored work on a device"; 「匯出檔」 against 「匯出內容」; `traces` as
「活動痕跡」 and thinned as 「精簡模式」) and asked whether the translation can stand or what to change. The user's
verdict, in their own words, answering that question together with two others: 「三件都同意」. No change was requested.
L40's structural test at that commit: `pnpm vitest run tests/unit/site/locale-completeness.test.ts` → 35 passed
(parent, 2026-12-10). L40 is checked.

## Stage 7 security review

Reviewed on 2026-12-10 with the project `security-review` skill (`.claude/skills/security-review/SKILL.md`). Report:
`.proj.specs/0010-primary-locale-layout/review/security-T-0080.md` (zh-TW).

- Surface: base `7a4d6da`, HEAD `e02ad2f`; the committed layer is the whole review.
- Method: one candidate reviewer listed 7 candidates (C1 to C7) without judging them; each candidate then went to its
  own independent reviewer for false-positive validation. All `harness-reviewer`, read-only; nothing was executed.
- Result: **0 confirmed, 7 rejected as false positives.** The one runtime surface is the new `_redirects` line
  `/zh-TW/reference/*  /reference/:splat  302`; its target starts with the literal `/reference/`, the same shape as
  the existing guide and challenge rules.
- Residual note for stage 8 (not a defect): S61, the open-redirect gate, lists splat inputs for `/zh-TW/guide/…` only.
  This ticket's stage 8 adds an extra observation with S61-style inputs against `/zh-TW/reference/…`, recorded, not
  judged.
- This is not a claim that the whole project is secure.

## Stage 8 end-to-end

Report (Traditional Chinese, with the raw V-B1, V-B7, S61-style and completeness output inline):
`.proj.specs/0010-primary-locale-layout/review/stage8-T-0080.md`. Ticket HEAD under test `2aaaf12`, 2026-12-10.
Fixtures: F-1 `stage8/T-0080` = `2aaaf12` + `334febc` (Cloudflare success 2026-12-10T13:57:34Z), F-2 `stage8/T-0080-en` =
`2aaaf12` + `67f729d` (13:59:56Z), F-3 `CXPhoenix/wxl-e2e-0010-t0080` (created with the user's approval of 2026-12-10,
packed at `334febc`; first deploy `f2efef6`, run `48560686692`, P = zh-TW; second deploy `3a1dbcc`, run `48576835147`,
`primaryLocale` en, `zh-only` removed), the F-6 scratch clones deleted. Browser rows ran in agent-browser sessions
(real Chromium), not the host Browser panel. Every row had an independent check; "behaviour" and "procedure" are the
checker's two verdicts (procedure = `agrees`).

| Row | Surface | Result | Independent check (behaviour / procedure) |
|---|---|---|---|
| V-B1, 18 rows (PL-E01 to PL-E14, E17, E18, B74 under en and zh-TW) | terminal, `docs:build` (and `docs:dev`, `docs:preview` for PL-E08), F-6 copies | pass | holds / agrees |
| V-B2 | terminal, P = en `docs:build`, `dist` listing | pass | holds / agrees |
| V-B3 | agent-browser + `curl -sI`, F-1 | pass | holds / **disagrees** (the in-page Browser tab was never clicked; app loaded only because Browser is the default tab) |
| V-B4 (provenance, steps 1a to 6, base-once) | agent-browser, F-3 second deploy | pass | holds / provenance, step 5 and base-once **disagree** (log gaps); steps 1a, 1b, 2, 3a, 3b, 4, 6 agree |
| V-B5 | terminal, `pnpm build`, fork-shaped copy | pass | holds / **disagrees** (the overlay does not delete files that `2aaaf12` removed) |
| V-B6 | terminal + agent-browser, `docs:dev`, F-6 | pass | holds / agrees |
| V-B7 | terminal, F-2 clone: vitest 7312 passed, 80 skipped, 0 failed (59 titles carry the skip reason); smoke 111 passed, 11 skipped | pass | holds / **disagrees** (see report) |
| VL1 | terminal, `curl -s`, F-1 | pass | holds / agrees |
| VL2 | agent-browser, F-1 | pass | holds / agrees |
| VL3 | agent-browser, F-1, stored en | pass | holds / agrees |
| VL4 | agent-browser, F-1 | pass | holds / agrees |
| VL5 | agent-browser + `curl -s`, F-3 first deploy | pass | holds / **disagrees** (no `CREATE_WXL_COMMIT` or tarball hash; selected-excerpts copy text not in the evidence) |
| VL6, 4 cases | terminal + agent-browser, F-6 and F-1 | pass | holds / agrees |
| VL7 | terminal + agent-browser, `docs:dev` | pass | holds / agrees |
| VL8 | terminal + agent-browser | pass | holds / agrees |
| VL9, static half and 6 hydration cases | `curl -s` and agent-browser, F-2 | pass | holds / agrees |
| Extra A (S61-style gate on `/zh-TW/reference/*`, 23 inputs, 0 off-origin) | terminal, F-1 | pass | holds / agrees (three prose mismatches) |
| Extra B (D154: `/zh-TW/reference/attack-log-export-format` 302 to `/reference/…`) | terminal, F-1 | pass | holds / agrees |
| Extra C (completeness test on F-1: 2 failed, 33 passed, by design, names page and locale) | terminal, F-1 clone | pass | holds / **disagrees** (paraphrased commands, env check not shown) |
| Extra D (B71 under a base, P = zh-TW, stored en) | agent-browser, F-3 first deploy | **FAIL** | per the original wording it does not hold; the behaviour is correct (A3 redirects `/guide/notes` to `/en/guide/notes`); the FAIL came from the parent's own instruction expecting the wrong page / **disagrees** |
| Extra E (the same, stored zh-TW) | agent-browser, F-3 first deploy | pass | holds / **disagrees** (log-wide gaps only) |

The "V-B1–V-B7 (AC-55, and AC-61 with T-0077's B93)" criterion is **not** checked here: one FAIL (Extra D, a wrong
expectation in the instruction, not a defect), ten procedure disagreements and 102 evidence gaps are listed in the
report, each marked for the parent's disposition. The parent decides after its dispositions.

## Comments

### 2026-12-10 (parent; standing authorization, ordering and plan approval)

- The user, in chat on 2026-12-08, quoted: 「授權：所有建議我都同意，權限都授權到兩個 epic 完成，範圍照 .proj.handoffs/2026-11-15-0034-primary-locale-epics.md 的「已核准的決定與授權」。每一項核准仍要列給我看。executor 要我決定的事，請在票的 Comments 引用我這段話並寫明範圍。」 On 2026-12-10: 「可以繼續」.
- Scope: this ticket's stages 5–9 and the decisions an executor would otherwise refer to the user inside them, provided
  the decision follows the approved test plan, the spec and the agent's recommendation, and is listed to the user.
- Not in scope, still stopped for the user in person: this ticket's stage 8 external actions (pushing `stage8/T-0080`
  and `stage8/T-0080-en`, creating the temporary range and its two deploys, deleting them), asked on 2026-12-10 and
  not yet answered; the user's own review of the Traditional Chinese prose at stage 6 (D51, L40); any release (`v*`
  tag); RP2; RP5; any step that needs the user's npm login.
- Test plan (stage 5): drafted against `ad26d76`, reviewed by two independent Opus 5.5 reviewers on a frozen rubric,
  revised once, re-checked (no P0 or P1 left); approved under the authorization above and listed to the user on
  2026-12-10.
- The plan's "Entry condition" is met, decided under the same authorization as the plan recommended and listed to the
  user: **T-0078 first.** T-0078 landed on `main` as `7a4d6da` (#99) on 2026-12-10 and this branch is cut from it, so
  `tests/unit/site/redirects.test.ts` and `traceability.md` (revision 2.7) are changed in turn, not concurrently.
  `blocked_by` is emptied because T-0077, T-0079 and T-0078 have all landed. Line numbers in the plan were measured on
  `ad26d76`; re-measure on `7a4d6da` before each row. The plan's status note for T-0078 read its branch, not `main`.
- Decided with the plan, listed to the user: D52 as written; the extra production rule
  `/zh-TW/reference/*  /reference/:splat  302` that follows from D154 once `platform/zh-TW/reference/` exists, with the
  `redirects.test.ts` expectation and traceability S-§4.1 revised from four rules to five under the next revision
  number (no new D-number); headings and the table's "Meaning" cells translated, inline code and "Field" cells kept
  (the user may reverse this in the stage 6 prose review).
- Plan erratum, resolved at stage 6: the L40 row's "open item 5" meant the item on what "every heading, every table row" keeps. The rows now cite open item 4 and the empty item 5 is removed (the old item 6 is item 5).

### 2026-12-10 (executor, stage 5)

Implemented the approved test plan on `7a4d6da`, one row at a time, red then green, under the standing authorization
above. Nothing was committed; the parent commits. Surface for every line below: Node (vitest) or the built static
site served by `playwright.site.config.ts` (Chromium); no challenge page was opened. Environment for every targeted
run: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`.

Red log, by plan row:

| Row | Test | First failure line |
|---|---|---|
| test helper | `upstream-guard.test.ts` "upstreamOnlyTitle …" (three cases) | `TypeError: upstreamOnlyTitle is not a function` |
| test declarations | "every vitest D124 declaration passes its title through upstreamOnlyTitle" | `expected [ …(12) ] to deeply equal []`; lists `challenge-validate.test.ts:306`, `declaration.test.ts:337`, `challenge-keygen.test.ts:1812`, `config-base.test.ts:226, 329, 416`, `home-links.test.ts:171`, `layout-error.test.ts:31`, `redirects.test.ts:501, 513`, `source-layout.test.ts:94`, `upstream-equality.test.ts:281` (12, not 10: the two already-titled declarations write the string inline, not through the helper; line numbers equal the plan's) |
| S23 `markdownStructure` | `locale-completeness.test.ts` L40 cases (a)–(i), stub returning empty fields | (a) `expected {} to deeply equal { '1': 1, '2': 1, '3': 1 }`; (b)–(h) `expected … not to deeply equal …`; (i) `expected [] to deeply equal [ Array(1) ]` (fenced column). Implemented in three steps (fences and headings, tables, inline spans); after each step only the cases of that column turned green |
| S23 `missingLocaleVersions` | nine failing cases of 'L42: missingLocaleVersions' | `expected [] to deeply equal [ { page: '/reference/x', … } ]` and the same shape for the others; failure text case `expected '' to be 'locale completeness: "/guide/a" has no zh-TW version\n…'`. The two "complete list" cases (P = en, P = zh-TW) were green on the stub; proved by a mutation (one version removed from the list): `expected [ { page: '/guide/a', … } ] to deeply equal []` |
| S23 + `pageList.ts` (Both P) | 'the production page list excludes the smoke fixtures (D49)', four cases | green on first run, as the plan says: `pageListFromDir`'s exclusion is T-0077's; no production change. Mutation (production call with `{ smokePages: true }`): `expected [ { …(2) }, { …(2) } ] to deeply equal []`, both P |
| S23 skip half | 'a range or a fork skips without reading the tree' | `Error: ENOENT: no such file or directory, scandir '…/locale-completeness-no-such-dir'` (range and fork) |
| S6 B71 plugin half | `primary-folder-links.test.ts` eight cases (two describe rows x four combinations) | green on first run, as the plan says (T-0077's plugin; coverage added). Mutation (one expectation set to the other locale's path): `expected '/zh-TW/reference/x' to be '/en/reference/x'` |
| S20 D154 | `redirects.test.ts` "gives the old-address section the rules the spec writes out (S-§4.1, D154)", fifth rule added to the expectation | `expected [ …(4) ] to deeply equal [ …(5) ]` (missing `/zh-TW/reference/*`) |
| S23 L42 real tree | 'L42: every upstream page exists in every listed locale (D52)', P = en and P = zh-TW | `locale completeness: "/reference/attack-log-export-format" has no zh-TW version` (both P) |
| S23 L40 real files | 'L40: the Traditional Chinese reference page keeps the English page's structure (D51)' | first red, before the page existed: `expected false to be true` (existence) and `ENOENT: no such file or directory, open '…/platform/zh-TW/reference/attack-log-export-format.md'`; the English side was pinned green (`{1: 1, 2: 2}`, `[13]`, `[]`, 81 spans). Second red, with the byte copy of the English page in place: `expected '# Attack log export format, version 2…' not to be '# Attack log export format, version 2…'` (structure equal, not a translation) |
| content grep L41, B78 | 'the Traditional Chinese notes page links to the reference page inside its own folder' | `expected [ Array(1) ] to have a length of 2 but got 1` (link count 0 against the interim text) |
| D154 regenerate | `redirects-generated.test.ts` with the page added and `_redirects` not yet regenerated | `is byte-identical to what the challenge tree generates` failed (stale file); `redirects.test.ts` D154 case stayed red |
| S8 built files, B71 | `site-smoke.spec.ts` "the notes pages link to their own locale's reference page (B71, upstream-only)" on a build with the page and without the notes link | `/guide/notes must link to the reference page exactly once` / `Expected length: 1, Received length: 0` (the English side already held) |
| S8 rendered page, L41, B78 | `site-smoke.spec.ts` "the Traditional Chinese notes page's export-format link opens the Traditional Chinese reference page …" on the same build | `locator('main a[href$="reference/<ref>"]')` `Expected: 1 Received: 0` (toHaveCount) |

Greens: L42 and L40 turned green with the page (the translation then satisfied the "differs and holds CJK" case); D154
and `redirects-generated.test.ts` turned green after `pnpm redirects:generate` (one added line,
`/zh-TW/reference/*  /reference/:splat                 302`, after `/zh-TW/guide/*`); L41/B78 and both smoke cases turned
green after the one-sentence change in `platform/zh-TW/guide/notes.md`
(`詳細演算法見[公開匯出格式](../reference/attack-log-export-format.md)參考頁。`) and a second
`TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`.

Other records:

- Mutation for the declarations scan: removing the wrapper at `redirects.test.ts:513` made it fail with
  `"tests/unit/site/redirects.test.ts:513"` as the only entry; restored, it passed.
- Fork run: `GITHUB_REPOSITORY=someone/else pnpm vitest run tests/unit/site/redirects.test.ts tests/challenge-validate.test.ts --reporter=verbose`
  prints `… [skipped: not upstream: this tree is not the upstream repository (a fork)]` in the skipped titles, and
  `GITHUB_REPOSITORY=someone/else pnpm vitest run tests/unit/site/locale-completeness.test.ts --reporter=verbose`
  exits 0 (`28 passed | 6 skipped`; the fixture cases run, the real-tree cases are skipped with the reason).
- Prose audit: `python3 scripts/prose-audit/run.py platform/zh-TW/reference/attack-log-export-format.md platform/zh-TW/guide/notes.md`
  gave PASS. The first run blocked on `通過` (mainland vocabulary); the sentence now says 檢查合格. L40 is not ticked:
  the prose goes to the user at stage 6.
- Traceability: `.proj.specs/0010-primary-locale-layout/traceability.md` revision 2.8 adds `reference/` to S-§4.1's
  folder list and the fifth rule to its written-out block; nothing else changed.
- Notes for stage 6: `git diff 7a4d6da -- platform/en/guide/notes.md` is empty; `git grep -n "attack-log-export-format" -- tests/site-smoke`
  prints nothing (L38); `git grep -n "upstreamOnlySkipReason" -- tests/unit/site/locale-completeness.test.ts tests/site-smoke/site-smoke.spec.ts`
  shows the new real-tree and smoke cases declared through the helper.
- Small deviation from the plan's wording: `loadCompleteness(srcDir, primary, skipReason)` takes the primary locale as
  its second argument and returns `{ skip }` or `{ misses }` for that one P, so "Both P" is an `it.each` over `en` and
  `zh-TW` in the tests (the plan's text left the shape of the result open between one P and both).

Targeted commands (all green at the end):

- `pnpm vitest run tests/unit/site/locale-completeness.test.ts tests/unit/site/redirects.test.ts tests/unit/site/redirects-generated.test.ts tests/unit/site/upstream-equality.test.ts tests/unit/site/primary-folder-links.test.ts tests/unit/scripts/upstream-guard.test.ts tests/unit/site/config-base.test.ts tests/unit/site/home-links.test.ts tests/unit/site/source-layout.test.ts tests/unit/site/layout-error.test.ts tests/unit/challenge/declaration.test.ts tests/challenge-validate.test.ts tests/unit/scripts/challenge-keygen.test.ts`: 13 files, 1138 tests passed.
- `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`, then `npx playwright test --config playwright.site.config.ts tests/site-smoke/site-smoke.spec.ts tests/site-smoke/missing-translation.spec.ts` (the script form `pnpm test:smoke -- <file>` did not narrow the run, so the whole smoke suite ran in the first red run): 99 passed in the final run.
- The full suite has not been run; it is a later step.

### 2026-12-10 (executor, stage 5, fix round)

Finding (P1, L40 real files): the CJK half of "is a translation" matched the English page's own `"台灣"` inside a code
span, so a byte copy with one changed character passed. Fixed in `tests/unit/site/locale-completeness.test.ts` only;
no production change, the page is untouched. A `withoutCode` helper removes fenced blocks and inline code spans; the case
now pins that the English page has no CJK outside code, and requires CJK in the zh h1 and in every prose paragraph.
Surface: Node (vitest). Environment: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`.

- Red (helper stubbed to return its input): `pnpm vitest run tests/unit/site/locale-completeness.test.ts` gave
  `expected '# Title `台灣`\n\nBody …' not to match /[一-鿿]/` (new helper case) and
  `expected '# Attack log export format, version 2…' not to match /[一-鿿]/` (English page pin); 2 failed.
- Green: same command, 35 passed.
- Mutation: zh page replaced by the English page with the h1 changed to `version 3`: `expected '# Attack log export
  format, version 3' to match /[一-鿿]/`; page restored, 35 passed.

### 2026-12-10 (parent's suite step, stage 5 full checks)

Run in the worktree, no production or test file changed. Surface: Node (vitest), Playwright against the built `dist` (Chromium), terminal. Env prefix: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`. Disk before: `df -h /System/Volumes/Data` 43 GiB available.

| Command | Exit | Result |
|---|---|---|
| `pnpm test --run` | 0 | 155 files, 7505 passed |
| `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build` | 0 | build complete |
| `pnpm test:smoke` (first run) | 1 | 120 passed, 2 failed: `code-panel-platform.spec.ts:76` and `:198`, both at `openCodePanel` line 33 (`[data-run]` not enabled within `BOOT_TIMEOUT`, a Pyodide boot timeout; not ENOSPC) |
| `pnpm test:smoke -- tests/site-smoke/code-panel-platform.spec.ts` (rerun of that file) | 0 | 9 passed, including both earlier failures; recorded as a load-dependent boot flake, the file is untouched by this ticket |
| `pnpm --dir create-wxl install --frozen-lockfile && pnpm --dir create-wxl test` | 1 | 889 passed, 1 skipped, 1 failed: `test/run-git.test.mjs` "on win32, finds git.exe through a case-insensitive Path variable" (`expected null to be +0`, `result.code` null). Reproduced alone; `git diff main --stat -- create-wxl` is empty, so the failure is outside this branch's changes and is reported, not fixed. T-0079's run showed 890 passed, 1 skipped with no failure, so it is environment-dependent on this machine today |
| `python3 scripts/prose-audit/run.py platform/zh-TW/reference/attack-log-export-format.md platform/zh-TW/guide/notes.md` | 0 | verdict PASS; reference page 0 blocking, 0 advisory; notes 0 blocking, 1 advisory |
| `git grep -n "attack-log-export-format" -- tests/site-smoke` (L38) | 1 | prints nothing, as required |

#### Coverage report (hard rule 2, at the close of this ticket's stage 5)

Commands: root `pnpm test --run` (155 files, 7505 passed), `WXL_SMOKE_PAGES=1` build + `pnpm test:smoke` (120 passed, 2 flaked and passed on rerun, see above), `pnpm --dir create-wxl test` (one unrelated failure, see above). Per-file counts: `npx vitest run <file>` with the env prefix for each changed unit file; `npx playwright test --list -c playwright.site.config.ts tests/site-smoke/site-smoke.spec.ts` for the smoke file (62 tests, two of them new). Row ids follow "Test plan (stage 5)". V-B and VL rows are stage 8; the prose review is stage 6.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0010-S23 `markdownStructure` comparison (L40, fixtures) | `tests/unit/site/locale-completeness.test.ts`, 35 tests in the file (new; fixture cases not gated) | not measured (no coverage provider installed) | AC-24 / L40 | none |
| 0010-S23 real reference pages (L40) | `locale-completeness.test.ts` (35), upstream-only through `upstreamOnlySkipReason` | not measured | AC-24 / L40, D51 | the translation's prose quality: stage 6 (L40 stays unticked until the prose review entry exists) |
| 0010-S23 L42 real-tree completeness | `locale-completeness.test.ts` (35) | not measured | AC-24 / L42 | none |
| 0010-S8 notes link, built files (B71) | `tests/site-smoke/site-smoke.spec.ts`, 62 tests in the file (2 new), upstream-only | not measured | AC-8 / B71 | none |
| 0010-S6 `primaryFolderLinks`, B71 plugin half (coverage added; green on first run, the plugin is T-0077's) | `tests/unit/site/primary-folder-links.test.ts` (21), eight cases | not measured | AC-8 / B71 | none |
| content grep L41, B78 | `tests/unit/site/locale-completeness.test.ts` (35), upstream-only | not measured | AC-24 / L41, B78 | none |
| 0010-S8 link opens the Traditional Chinese page (L41, B78) | `site-smoke.spec.ts` (62) | not measured | AC-24 / L41 | V-B3 and V-B4 observe the same pair on the previews: stage 8 |
| D124 helper and its declarations | `tests/__helpers__/upstreamDecision.ts`: `upstreamOnlyTitle` is tested in `tests/unit/scripts/upstream-guard.test.ts` (123: three cases for the helper, one source scan); declarations wrapped through it in `tests/challenge-validate.test.ts` (137), `tests/unit/challenge/declaration.test.ts` (31), `tests/unit/scripts/challenge-keygen.test.ts` (118), `tests/unit/site/config-base.test.ts` (140), `tests/unit/site/home-links.test.ts` (52), `tests/unit/site/layout-error.test.ts` (20), `tests/unit/site/source-layout.test.ts` (188), `tests/unit/site/upstream-equality.test.ts` (71), `tests/unit/site/redirects.test.ts` (68) and `tests/unit/site/locale-completeness.test.ts` (35) | not measured | AC-61 / B93, D124 | none |
| D154 redirect rule and `_redirects` | `tests/unit/site/redirects.test.ts` (68), `tests/unit/site/redirects-generated.test.ts` | not measured | AC-29, AC-30 / S24, S30, D154 | the live 302: V-B3 on the preview, stage 8 |
| Regression T5, D49, L38 | existing suites green in the 155-file run; `git grep` above prints nothing; `upstream-equality.test.ts` (71) green with `EXCEPTIONS` unchanged (see the erratum in Comments) | not measured | AC-23 / L38 | none |
| S-§4.1 matrix revision | diff reading, `traceability.md` revision 2.8 | not measured | spec §4.1 | stage 6 reads the diff |
| D51 prose | no unit; prose audit PASS (exit 0) | not measured | AC-24 / L40 | the user's review at stage 6; L40 not ticked |
| V-B1-V-B7, VL1-VL9 | no unit | not measured | AC-55, AC-61, AC-57 | stage 8 |

### 2026-12-10 (parent, close of stage 5)

- Stage 5 done: 16 increments, two independent coverage/correctness reviewers and one translation reviewer (Opus 5.5),
  one fix round (one P1: the CJK check could not fail on English text; fixed test-only, re-checked resolved), 22 P2
  left for stage 6. The three reviewers' findings (all 23, with the fix report and the re-check) are kept in the MAIN checkout at
  `.proj.handoffs/orchestrator/t0078-t0080/t0080-stage5-findings.json`, which is local only (gitignored, not in
  history, not in this worktree); the P2 items were not carried into stage 6 one by one: stage 6's two-axis review
  read the same diff afresh (`review/code-review-T-0080.md`). Status set to `review`; L41/B78, B71, L42 and the Overridden-contracts criterion are checked. L40
  stays unchecked until the user's prose review at stage 6; V-B1–V-B7 are stage 8.
- Two failures in the full checks, neither from this branch:
  - `pnpm test:smoke`, first full run: `code-panel-platform.spec.ts:76` and `:198` timed out waiting for Pyodide to
    boot; the file alone then passed 9 of 9. Recorded as a flake of that spec (untouched here).
  - create-wxl `test/run-git.test.mjs` "on win32, finds git.exe through a case-insensitive Path variable":
    `result.code` is `null` (the copied git binary is killed by a signal). The parent reproduced it on `main`
    (`e3f4cd6`) in the main checkout on 2026-12-10: `pnpm vitest run test/run-git.test.mjs` → 1 failed, 29 passed.
    The same suite passed 890 on this machine on 2026-12-09 (T-0079's Comments, "Full checks": `pnpm --dir create-wxl test` 890 passed, 1 skipped), and `create-wxl/` has no diff against `main`
    (`git diff main --stat -- create-wxl` prints nothing), so it comes from this session's host environment after
    the desktop app restarted, not from the code. CI's `fork-init-cross-os` jobs run the create-wxl tests on the PR.
- `blocked_by` was emptied instead of gaining `T-0078` (the plan's proposal) because T-0078 had already landed on
  `main` before this branch was cut: `git log --oneline -1 7a4d6da` prints
  `7a4d6da 🐛 fix: pre-commit hook 處理只移出 index 的翻譯目錄、列出整個未追蹤的語系資料夾，並跳脫名稱的控制字元（T-0078） (#99)`.
  A blocker that has landed is not an open edge. This is a deviation from the plan's wording, not from its intent.
- Erratum on the plan's regression row: "`upstream-equality.test.ts` unchanged" meant its `EXCEPTIONS` and the comparison
  unchanged. The file itself changes by the title wrapper required by the test declarations row:
  `git diff main -- tests/unit/site/upstream-equality.test.ts` shows only the `upstreamOnlyTitle` import and the wrapped
  declaration at `:281`.
- Executor's stated deviations, accepted under the standing authorization: `loadCompleteness` handles one P per call
  with an `it.each` over both; the source scan names 12 declarations, not 10 (two wrote the reason inline and now go
  through the helper with byte-identical titles); traceability's S-§4.1 revision is 2.8.

### 2026-12-10 (executor, stage 6 fix round: dispositions "fixed in this ticket")

Surface for every line: Node (vitest) and the built static site in Chromium; no challenge page was opened. Env prefix for
the runs: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`. Nothing was committed.

- Translation of `platform/zh-TW/reference/attack-log-export-format.md` per GLOSSARY.md (flag 嘗試, 題目 slug, 匯出檔,
  全站清除, 滲透筆記, 活動痕跡, translated table header `| 欄位 | 意義 |`, two sentences reworded). `python3 scripts/prose-audit/run.py
  platform/zh-TW/reference/attack-log-export-format.md` gave `verdict: PASS (exit 0)`.
- F8: `locale-completeness.test.ts` "is a translation" now also requires CJK in every table Meaning cell and ordered-list
  item that has prose outside inline code (a cell that is only code, `SHA-256`, is exempt). Mutations, each red then
  restored: the `policy.mode` Meaning cell set to English gave `Tests  1 failed | 34 passed (35)`; list item 1 set to
  English gave `Tests  1 failed | 34 passed (35)`; restored page: `Tests  35 passed (35)`.
- F10, F11, STD-15: `site-smoke.spec.ts` reads `LOCALE_LANG` from `.vitepress/locales.ts`, waits for hydration before the
  missing-translation count, and its `UPSTREAM_DECISION_INPUTS` comment names B71 and L41/B78.
  `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build` exit 0, then `pnpm test:smoke -- tests/site-smoke/site-smoke.spec.ts` ran the whole suite's
  site-smoke file: `62 passed (2.5m)`, exit 0.
- F14: traceability revision 2.8 and the D124 row now say the vitest declarations pass a boolean to `skipIf` and carry the
  reason in the title through `upstreamOnlyTitle`.
- Ticket records corrected (coverage table rows, user paragraph, comments, open items).

### 2026-12-10 (parent, stage 6 and 7 dispositions; 依使用者授權核准)

- Records written: `.proj.specs/0010-primary-locale-layout/review/code-review-T-0080.md`,
  `code-review-T-0080-disposition.md` and `security-T-0080.md`, and the "Stage 6 review" and "Stage 7 security review"
  sections of this ticket. Dispositions follow the fixed rule (a) to (e); the six decided under the standing
  authorization are listed to the user (STD-5, STD-8, STD-14, F16, F17, F18). No code was changed in this step.
- Surface for every command below: Node (vitest) and the built static site in Chromium; no challenge page was opened.
  Env prefix: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`. Nothing was
  committed; the only staged file is the platform page.
- Fix round, as reported by the executor and read back by the checker:
  - `python3 scripts/prose-audit/run.py platform/zh-TW/reference/attack-log-export-format.md`: `verdict: PASS (exit 0)`,
    0 blocking, 0 advisory.
  - `pnpm vitest run tests/unit/site/locale-completeness.test.ts` (executor's runs; the report names the file, not the
    whole command line): unmutated 35 passed; a Meaning cell set to English, 1 failed, 34 passed; an ordered-list item
    set to English, 1 failed, 34 passed; restored, 35 passed. The checker replayed both mutations on in-memory copies
    (base: 13 cells, 5 items, 0 bad; each mutation: 1 bad; header reverted to English: 0 bad).
  - `pnpm vitest run tests/unit/site/locale-completeness.test.ts tests/unit/site/upstream-equality.test.ts` with the
    prefix: executor, 35 passed and 71 passed; re-run by the parent for this entry: `Test Files  2 passed (2)`,
    `Tests  106 passed (106)`.
  - `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build`: exit 0; then `pnpm test:smoke -- tests/site-smoke/site-smoke.spec.ts` with the
    prefix: 62 passed, exit 0 (this ran the one file `site-smoke.spec.ts`, not the whole smoke suite).
  - `pnpm vitest run tests/unit/site tests/unit/scripts/upstream-guard.test.ts` with the prefix: 17 files, 1363 tests
    passed (executor and checker).
  - `pnpm test --run` with the prefix: 155 files, 7505 tests passed, exit 0 (executor and checker).
  - Checker: `grep -c '封包\|旗標\|代號' platform/zh-TW/reference/attack-log-export-format.md` gives 0;
    `git diff -- platform` is empty (the index matches the tree).
- Not closed (see "Stage 6 review" and the disposition file's "After the checker"): the STD-13 pointer to
  `.proj.handoffs/orchestrator/t0078-t0080/` (P1, the directory holds no T-0080 stage 5 report or P2 list; it exists
  only in the main checkout) and the F8 record's missing command line (P1; the command is the second bullet above).
  The ticket's stage 5 close line and the executor's fix-round entry are history and were not rewritten here.
- Still waiting for the user: the prose review of the zh-TW reference page (L40), shown again with the changed
  sentences; and, from the executor, T-0078's own status (`review` in this worktree), which the dispositions did not
  cover. The two test files and the spec and ticket files changed only in the working tree (not staged), because
  `git add` was allowed for `platform/` files only.

### 2026-12-10 (parent, after the stage 6 fix check: two P1 closed by the parent; 依使用者授權核准)

The fix check left two P1, both on this record (one fix round only, so the parent closed them directly, under the
user's standing authorization quoted above, and listed them to the user):

- STD-13's pointer named a file that did not exist. The stage 5 findings are now saved at
  `.proj.handoffs/orchestrator/t0078-t0080/t0080-stage5-findings.json` in the main checkout (local only), and the
  stage 5 close entry says so; stage 6's findings are beside it as `t0080-review.json` and, verbatim, in
  `review/code-review-T-0080.md`.
- F8's mutation results lacked their command. Each is: edit the page, then
  `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/unit/site/locale-completeness.test.ts`.
  Re-run by the parent on 2026-12-10: base `35 passed`; the `policy.mode` row's Meaning cell set to
  `` `full` or `thinned` `` → `1 failed | 34 passed`; list item 1 set to the English sentence → `1 failed | 34 passed`;
  restored → `35 passed`.
- From the check's P2, also applied: the `integrity.checksum` row and step 5 now say 「整份匯出內容」/「完整匯出內容」
  instead of 「匯出檔」, because the checksum covers the logical package, not a Markdown file around it (the page's
  last paragraph says so), and 「完整匯出檔」 read like 「完整模式」.

### 2026-12-10 (parent, the user's three approvals in person)

The parent asked three things in one message: (1) whether the translation can stand; (2) deleting T-0078's and
T-0079's four `stage8/*` branches and the repositories `CXPhoenix/wxl-e2e-0010-t0078` and
`CXPhoenix/wxl-e2e-0010-t0079` (stated as irreversible); (3) this ticket's stage 8 external actions: push
`stage8/T-0080` and `stage8/T-0080-en`, create the public `CXPhoenix/wxl-e2e-0010-t0080` and deploy it twice, delete
all three afterwards. The user, in chat on 2026-12-10: 「三件都同意」.

### 2026-12-10 (parent, stage 8 result and dispositions; 依使用者授權核准)

V-B1–V-B7 and VL1–VL9 ran on F-1, F-2, F-3 (both deploys) and scratch clones, each group checked by an independent
Opus 5.5 reviewer from the raw evidence. Behaviour holds on every row; no product defect was found. The one recorded
FAIL was an extra observation whose expectation the parent had written wrongly (stored `en` on a `P = zh-TW` range
correctly moves `/guide/notes` to `/en/guide/notes`, A3); it held when redone with the stored value of the page's own
locale. One invalid check (a regular expression that could not match the missing-translation line) was redone by the
parent with the `[data-missing-translation]` selector, with a control showing the selector finds the line where one
exists (`ev/parent/V-B4-step5-missing-line.log`, quoted in the report). The checkers' other disagreements and their 102
gaps are procedural (logs without HEAD or environment, paraphrased commands, screenshots that cannot tell cases apart);
each is disposed in `review/stage8-T-0080.md`, "parent 的處置", none needs a rerun. Seven errata of matrix wording and
stage 8 recipes go to the epic close-out. The extra gate for the new rule passed: no off-origin `Location` for the
S61 input shapes under `/zh-TW/reference/`. The V-B criterion (AC-55, AC-61) is checked; VL1–VL9 (AC-57) ran in full
again here, as T8 asks of area L's last ticket.

### 2026-12-10 (parent, landing)

Landed on `main` as `d6656e2` (squash of PR #101, merged by the parent under the user's standing authorization on
2026-12-10T15:36:29Z). PR #101's head `6186866` passed all 10 checks (`gh pr checks 101`); `main`'s tree at `d6656e2`
equals `6186866`'s (`git diff --stat 6186866 d6656e2` prints nothing). Status set to `done`. After landing, under the
user's approval of 2026-12-10 (「三件都同意」): `stage8/T-0080` and `stage8/T-0080-en` are deleted on `origin` and
locally (`git ls-remote origin 'refs/heads/stage8/*'` prints nothing). The temporary range
`CXPhoenix/wxl-e2e-0010-t0080` is NOT yet deleted: the parent's `gh` token lacks the `delete_repo` scope
(`gh repo delete` answered "This API operation needs the \"delete_repo\" scope"), so the user deletes it, with
`wxl-e2e-0010-t0078` and `wxl-e2e-0010-t0079`, or grants the scope.

### 2026-12-11 (parent, epic close-out)

Close-out correction, 2026-12-11. The text above stays as written. These statements in this record are stale or wrong:

1. The S-§4.1 stage 6 row says "the three hunks" (Stage 6 rows). The revision has four.
2. The Context paragraph "Files shared with T-0079" (and the zh-TW section's matching sentence) says the two tickets are not ordered. T-0079 landed first (`cf00fbd`), then T-0078 (`7a4d6da`), then this ticket (`d6656e2`).
3. The open items are numbered 1 to 5, 7, 8, 9. There is no item 6.
4. Open items 1 and 2 still say "(needs the user)". Both were decided on 2026-12-10 under the standing authorization and listed to the user: T-0078 first, and the extra rule `/zh-TW/reference/*  /reference/:splat  302` accepted, with S-§4.1 revised from four rules to five (traceability revision 2.8; see the 2026-12-10 parent entry).
5. The F13 erratum cites `tests/unit/site/upstream-equality.test.ts:281`. The declaration is at `:282` on `main`.
6. Open item 5 says the title helper changes ten declarations in seven test files. On `main` at `2d0d7a6`, `git grep -l upstreamOnlyTitle -- tests` lists 12 files (the helper included) and `git grep -n upstreamOnlyTitle -- tests` prints 37 lines.
7. The quoted authorization line in the 2026-12-10 parent entry carries no path:line.
