---
id: T-0088
title: "pnpm fork:init sets the primary locale and needs only its home page"
epic: 0011-choosing-the-primary-locale
status: todo
blocked_by: [T-0084, T-0087]
---

## Context

fork:init cannot set the primary locale (G3), and `--site-name` fails once a translation's home page is
deleted, although the build allows that (G4; 0010 U145, U152, U-O8).

**Gate lifted: D10 is settled as option A** (the user, 2026-12-26; see Comments).

**Decisions to show the user, and have confirmed, before implementing:** D6, D7, D8 (engine half), D9, D10 (settled: option A), D11, D22, D25.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4. 0010's tests for U114, U145 and U152 change (see Overridden contracts). As the last ticket that edits the READMEs it closes the rows its predecessors began (C2, C4, C6, C10, C11). It asserts L13's fork:init case.

## Deliverable

`--primary-locale` creates `range.json` or sets its one key, byte for byte, and regenerates `_redirects`.
`--site-name` needs only the primary locale's home page and refuses the old layout by name.

## Files

`scripts/fork-init.ts`, `.claude/skills/wxl-fork-init/SKILL.md`, `.agents/skills/wxl-fork-init/SKILL.md`, `README.md`, `README.en.md`, `GLOSSARY.md`, `.proj.specs/OPEN-QUESTIONS.md`; tests: `fork-init.test.ts`, `upstream-config.test.mjs`.

**Shares files with:** T-0085, T-0086, T-0087 (READMEs, `GLOSSARY.md`, `upstream-config.test.mjs`): ordered by `blocked_by`. None with T-0089.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-4: F14 (closed here)
- [ ] AC-7: F1–F5 (closed here)
- [ ] AC-8: F6–F13, F15 (closed here)
- [ ] AC-9: L10–L12, F16 (closed here)
- [ ] AC-10: H1–H8 (closed here)
- [ ] AC-15: K5 (closed here)
- [ ] AC-16: C2–C4, C6–C7, C9–C11 (closed here)
- [ ] AC-17: V3–V4 (closed here)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V3, V4: throwaway clones after `pnpm install`, with the hook present; the locally packed tarball for V4. Terminal.

## 給使用者（zh-TW）

`pnpm fork:init --primary-locale` 會建立 `range.json` 或只改其中那一個 key，其他位元組不動，並重新產生短連結。刪掉翻譯首頁的靶場也能用 `--site-name` 改名；還在舊版面的靶場會被明確拒絕。D10 已由使用者選定選項 A，不用再等。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-26 — D10 定案，解除等待

master session 問「D10 選 A 嗎？」（前文列出 A、B、C 三個選項與代價，A 為「create-wxl 與 fork:init 在同一次執行裡用同一個產生器重新產生」），使用者回答「選 A」。原句由 master session 轉述。
