---
id: T-0085
title: "The upgrade says when the upstream version is not recorded, and that _redirects is regenerated"
epic: 0011-choosing-the-primary-locale
status: todo
blocked_by: []
---

## Context

A range whose `range.json` holds only `primaryLocale` gets UP-E06, "range.json is invalid", though the
file is valid (R25, G5). And an `en` range meets a merge conflict in `_redirects`, a generated file, as
soon as upstream adds a challenge; report R4 says so only in a crossing run.

**Decisions to show the user, and have confirmed, before implementing:** D13, D14.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4. It also carries the UP-E06 sentence of C11, the `upstream` sentence of C2 and C12's note where C5 and C11 need it. D13 does not depend on D10.

## Deliverable

UP-E04 covers a missing `range.json` and a missing `upstream`, with new texts. Report R4 gains its own
line when M12 handled `_redirects`. 0010 U143's test and the texts pinned for UP-E04 change with it.

## Files

`create-wxl/src/upgrade.mjs`, `create-wxl/src/upgrade-report.mjs`, `create-wxl/src/messages.mjs`, `README.md`, `README.en.md`; tests: `upgrade-base.test.mjs`, `upgrade-messages.test.mjs`, `upgrade-report.test.mjs`, `upgrade-move-report.test.mjs`.

**Shares files with:** T-0086, T-0087, T-0088 (READMEs), T-0087 (`messages.mjs`): ordered by `blocked_by`. None with T-0084.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-11: U1–U8 (closed here)
- [ ] AC-16: C5 (closed by T-0088)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

No V row of its own (V4 runs in T-0088). Terminal, packed tarball: `upgrade` in a range with `{"primaryLocale":"en"}` prints UP-E04 in both languages.

## 給使用者（zh-TW）

靶場的 `range.json` 只記了主語系時，升級現在會說檔案不合法。改成明說「沒有記下從哪一版上游建立，請用 `--from`」。兩邊都改過 `_redirects` 時，報告會多一行請老師重新產生，不要手動合併。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。
