---
id: T-0087
title: "npm create wxl asks for the primary locale and records it"
epic: 0011-choosing-the-primary-locale
status: todo
blocked_by: [T-0084, T-0085, T-0086]
---

## Context

Every range create-wxl makes starts in Traditional Chinese, and its `range.json` does not say so (G2).

**Gate lifted: D10 is settled as option A** (the user, 2026-12-26; see Comments).

**Decisions to show the user, and have confirmed, before implementing:** D1, D2, D3, D4, D5, D8 (create-wxl half), D10 (settled: option A), D12.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4. It also carries create-wxl's half of F14, the create-wxl flag in C2 and create-wxl's sentences in C6.

## Deliverable

One more question, `--primary-locale`, and `primaryLocale` in every created range's `range.json`. A range
created with `en` has the matching `_redirects` in its first commit.

## Files

`create-wxl/src/argv.mjs`, `questions.mjs`, `run.mjs`, `pristine.mjs`, `run-shared.mjs`, `messages.mjs`, `layout-move.mjs`, `README.md`, `README.en.md`, `GLOSSARY.md`; tests: `setup-questions`, `pristine`, `run-*`, `write-scope`, `engine-apply`, `layout-move`, `messages`, `upstream-config` (`.test.mjs`).

**Shares files with:** T-0084 (`run.mjs`), T-0085 (`messages.mjs`, READMEs), T-0086 and T-0088 (READMEs, `GLOSSARY.md`), T-0088 (`upstream-config.test.mjs`): ordered by `blocked_by`. None with T-0089.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-1: W1–W5 (closed here)
- [ ] AC-2: W7–W12, W18 (closed here)
- [ ] AC-3: W6, W13–W17 (closed here)
- [ ] AC-5: L2–L5 (closed here)
- [ ] AC-16: C1, C12 (closed by T-0088)
- [ ] AC-17: V1–V2 (closed by T-0088)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V1, V2: the locally packed tarball with `CREATE_WXL_COMMIT` naming the ticket's pushed HEAD; terminal through a pseudo-terminal, and agent-browser for V1's page. V1 needs the Rust toolchain.

## 給使用者（zh-TW）

`npm create wxl` 多問一題主語系，也接受 `--primary-locale`，預設繁體中文，一律記進 `range.json`。選英文時，第一個 commit 的短連結檔就已經相符，第一次 CI 不會紅。D10 已由使用者選定選項 A，不用再等。老師要等下一個發布版本才用得到。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-26 — D10 定案，解除等待

master session 問「D10 選 A 嗎？」（前文列出 A、B、C 三個選項與代價，A 為「create-wxl 與 fork:init 在同一次執行裡用同一個產生器重新產生」），使用者回答「選 A」。原句由 master session 轉述。
