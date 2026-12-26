---
id: T-0084
title: "The redirects generator gives the file for a given locale, refuses links, and ships in create-wxl"
epic: 0011-choosing-the-primary-locale
status: todo
blocked_by: []
---

## Context

Nothing calls these parts yet, so they go first (0010's retrospective, item 3). `scripts/generate-redirects.ts`
always reads the primary locale from `range.json`, writes through symbolic links, and cannot run in a
fresh range because `yaml` is not installed there. The prototype behind D10 measured the packaged copy.

**Gate lifted: D10 is settled as option A** (the user, 2026-12-26; see Comments).

**Decisions to show the user, and have confirmed, before implementing:** D10 (settled: option A), D11, D12, D24.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4. L13's `create:translation` case is asserted in T-0086 and its fork:init case in T-0088, where those commands exist.

## Deliverable

`redirectsFor(root, primary)` returns the file's text without writing. It and `writeRedirects` refuse a
link (D24). `prepareDist` writes the type-stripped copy with its hashes, step 2 checks them, and the
publish check covers them. What create-wxl creates does not change yet.

## Files

`scripts/generate-redirects.ts`, `create-wxl/src/publish.mjs`, `create-wxl/src/run.mjs`, `create-wxl/bin/create-wxl.mjs`; tests: `redirects-generated.test.ts`, `create-challenge-run.test.ts`, `publish.test.mjs`, `run-preflight.test.mjs`, `create-wxl/test/helpers/deps.mjs`.

**Shares files with:** T-0087 (`run.mjs`, `helpers/deps.mjs`): ordered by `blocked_by`. None with T-0085, so the two can run at the same time.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-5: L1 (closed by T-0087)
- [ ] AC-6: L6–L9 (closed here)
- [ ] AC-18: L13 (closed here)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

No V row. Terminal, throwaway clone: `pnpm redirects:generate` with `platform/public/_redirects` as a link exits 1 and leaves the target alone; a create from the packed tarball gives the same files as before.

## 給使用者（zh-TW）

先做沒有人讀取的前置部分。轉址產生器多一個「給我主語系、回傳檔案內容」的函式，不再穿過符號連結寫檔，並隨 create-wxl 一起打包、核對雜湊。做完之後 `npm create wxl` 建出來的靶場還跟現在一樣。D10 已由使用者選定選項 A，不用再等。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-26 — D10 定案，解除等待

master session 問「D10 選 A 嗎？」（前文列出 A、B、C 三個選項與代價，A 為「create-wxl 與 fork:init 在同一次執行裡用同一個產生器重新產生」），使用者回答「選 A」。原句由 master session 轉述。
