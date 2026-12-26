---
id: T-0086
title: "pnpm create:translation starts a translation of a challenge"
epic: 0011-choosing-the-primary-locale
status: todo
blocked_by: [T-0084, T-0085]
---

## Context

`create:challenge` writes only the primary-locale brief since 0010 (G6). Nothing starts a translation.

**Decisions to show the user, and have confirmed, before implementing:** D15, D16, D17, D18, D21.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4. It also carries C4's `create:translation` row, C6's 翻譯骨架 entry and L13's `create:translation` case. `create-challenge.ts` is not edited, so T-0040 stays pending (D21). It needs T-0084 only for D24, which stays under every option of D10.

## Deliverable

`pnpm create:translation --name <slug> --locale <code>` writes the skeleton, regenerates `_redirects`,
and never touches an existing translation.

## Files

`scripts/create-translation.ts` (new), `package.json`, `README.md`, `README.en.md`, `GLOSSARY.md`, `CONTRIBUTE.md`, `docs/agents/challenge-pipeline.md`; tests: `tests/unit/scripts/create-translation-run.test.ts` (new).

**Shares files with:** T-0085, T-0087, T-0088 (READMEs), T-0087, T-0088 (`GLOSSARY.md`): ordered by `blocked_by`.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-12: T4–T7, T10–T11, T13 (closed here)
- [ ] AC-13: T1–T3, T12 (closed here)
- [ ] AC-14: T8–T9 (closed here)
- [ ] AC-16: C8 (closed by T-0088)
- [ ] AC-17: V5 (closed by T-0088)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V5: a locally built clone, agent-browser, with the challenge page's Browser panel open. It builds the site, so it needs the Rust toolchain.

## 給使用者（zh-TW）

新增一道指令，替既有題目的翻譯開頭：複製主語系說明頁到另一個語系的資料夾，加一段「還沒翻譯」的說明，並重新產生短連結。已經有翻譯時一定拒絕，不會覆寫。T-0040 不收，因為沒有共用 `create:challenge` 的寫入。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。
