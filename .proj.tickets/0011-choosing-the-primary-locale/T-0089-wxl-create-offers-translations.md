---
id: T-0089
title: "wxl-create offers translations and its menus take words"
epic: 0011-choosing-the-primary-locale
status: todo
blocked_by: [T-0086]
---

## Context

wxl-create has no step for translations (G6). Its Step 1 menus still answer with digits: T-0041, taken
whole here (R36).

**Decisions to show the user, and have confirmed, before implementing:** D19, D20.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4. After the merge, T-0041 becomes `done` with a comment naming this ticket. The sentence `sentence-map.test.ts` pins (E1, Z1) stays.

## Deliverable

A new Step 8, default none, after a clean gate; words instead of digits in every menu; the same in all four
files.

## Files

`.claude/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.agents/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.proj.tickets/0007-gh-pages-range-fixes/T-0041-wxl-create-menus-use-words.md`.

**Shares files with:** None. After T-0086 lands it can run at the same time as T-0087 or T-0088.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-15: K1–K4, K6 (closed by T-0088)
- [ ] AC-17: V6 (closed by T-0088)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V6: one Claude Code transcript in a throwaway clone.

## 給使用者（zh-TW）

wxl-create 在新題目通過閘門之後，會問要不要做翻譯，預設不要。所有選單改用文字回答，不用數字，四份檔案一致。T-0041 由這張票整張接手。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。
