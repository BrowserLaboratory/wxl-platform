---
id: T-0060
title: The Traditional Chinese challenge list's toolbar reads in Traditional Chinese
epic: 0008-missing-translation-fallback
status: done
blocked_by: []
pending_reason: "Seen in passing in T-0057's stage 8; the placeholder part has been recorded in ChallengeList.vue's comment since 2026-10-10, before epic 0008, with no ticket. A learner on the default-language list sees English controls. Opened as pending under the user's standing instruction of 2026-11-06; on 2026-11-06 the user chose to take it into the next epic, the primary locale (ADR-0008), whose stage 1 brings it into scope."
pending_evidence: "T-0057's stage 8 record, 'Seen in passing, outside this ticket' (zh-ui.cjs, headless Chromium; the same on https://wxl.browserlab.online and on stage8-t-0056). New observations, 2026-11-06: in the same run the dates read 2026年4月2日 while the placeholder and titles stay English; `curl -s https://wxl.browserlab.online/zh-TW/challenges | grep -o 'title=\"[^\"]*\"\\|placeholder=\"[^\"]*\"'` prints placeholder=\"Search challenges, descriptions, tags…\", title=\"Ascending\", title=\"Grid mode\". ChallengeList.vue:25-35 (git blame 2026-10-10) records the placeholder as measured on a real build."
pending_on: 2026-11-06
revisit_when: "When T-0079 (epic 0010) lands on main: the agent then sets this ticket to done after the merge, keeps pending_reason, pending_evidence, pending_on and revisit_when as history, and adds a Comments entry naming T-0079 and the date (spec 0010 D134)."
---

## Context

On `/zh-TW/challenges` the list's toolbar uses the runtime `$t`: the search box's placeholder, the
sort-direction button's title and the view-mode buttons' titles. The static HTML is built with the
runtime locale `en`, so it carries the English strings, and after hydration they stay English even
when the runtime locale is `zh-TW`; the dates, which are text, do follow it. For the placeholder the
cause is already recorded (`ChallengeList.vue:25-35`, measured on a real build): it is an element
prop, and Vue's hydration does not re-apply props. The sort-direction and view-mode `title`s are
likely the same, not yet confirmed. The mark,
the copy control and the short link already resolve at the page locale (`tp`), which is the
pattern spec 0008 uses for strings that must be right in the static HTML.

## Deliverable

The Traditional Chinese list's toolbar strings read in Traditional Chinese in the static HTML and
after hydration, and the English list's in English, whatever the stored value.

## Acceptance criteria

- [x] The `title` attributes are confirmed to share the placeholder's cause, or their own cause is recorded here
- [x] The toolbar's placeholder and titles resolve at the page locale, with a component test reading the SSR output of both lists
- [x] A site-smoke case checks one toolbar title on `/zh-TW/challenges` after hydration

## 給使用者（zh-TW）

繁中題目清單的工具列（搜尋框的提示文字、排序方向與檢視模式按鈕的說明）在 JavaScript 載入後仍是英文，日期則是繁中。搜尋框的部分 2026-10-10 就記錄在元件的註解裡，比 epic 0008 更早：Vue 在 hydration 時不會重新套用元素屬性。這張票先確認按鈕說明也是同一個原因，再讓工具列改用頁面語系的文字。

## Comments

### 2026-11-06 — the user's decision

Asked why the close-out's three tickets are pending, the user chose to take this one into the next
epic, the primary locale (ADR-0008); T-0058 and T-0059 stay pending. It stays `pending` until that
epic's stage 1: it has no spec rows of its own, and `todo` is set by `/to-tickets` from a spec.

### 2026-11-15 — replaced by T-0079

Spec 0010 (primary-locale layout) widens this ticket's scope to every list and home string (D44–D47,
rows L23–L33, L45, L46) and replaces it with **T-0079**, "Every Traditional Chinese list string is
right in static HTML and after hydration" (`.proj.tickets/0010-primary-locale-layout/`), as D55 and
D134 of `.proj.specs/0010-primary-locale-layout/traceability.md` state; approved with stage 4's
breakdown under the user's standing authorization of 2026-11-15. `revisit_when` now names T-0079.
This ticket stays `pending` (the user's decision of 2026-11-06) until T-0079 lands on `main`; then
the agent sets it to `done` after the merge, keeps the `pending_*` fields and `revisit_when` as
history, and adds a Comments entry naming T-0079 and the date.

### 2026-12-09 — replaced by T-0079, landed

T-0079 (epic 0010, `.proj.tickets/0010-primary-locale-layout/T-0079-list-strings-static-and-hydrated.md`) replaced
this ticket and widened it (D44, D47, D55): every list and home string is a page-locale string in the static HTML and
after hydration. It landed on `main` as `cf00fbd` (PR #97) on 2026-12-09. Per D134 this ticket is set to `done`;
`pending_reason`, `pending_evidence`, `pending_on` and `revisit_when` are kept as history. This ticket's first
criterion (the cause of the sort-direction and view-mode `title`s) is answered in T-0079's Comments, "stage 5 row 1";
the second is met by T-0079's L23 component tests (SSR of both lists); the third by `tests/site-smoke/list-strings.spec.ts`
(L33), which reads every toolbar title after hydration on the Traditional Chinese list, now at `/challenges` since
T-0077's switch. The three criteria are checked on that evidence.
