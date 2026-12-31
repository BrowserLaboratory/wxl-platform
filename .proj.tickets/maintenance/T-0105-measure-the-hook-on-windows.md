---
id: T-0105
title: Find out what the hook and the challenge commands do on Windows
epic: maintenance
status: todo
blocked_by: [T-0102, T-0103]
---

## Context

The pre-commit hook is bash; a teacher on Windows runs it with Git Bash. None of its looks for links, its copies or its way of putting changes back has ever run there, and
CI's Windows job runs only the test files it names (`.github/workflows/quality-gates.yml:349-362`), neither the hook's nor those of content analysis and L2. How
much this matters is not known. C-36 and C-39 of `.proj.specs/0012-links-names-and-consent/candidate-tickets.md`; sol's minority opinion at the fifteenth session.

The user chose on 2026-12-31 to open this one after the release, and to measure first (relayed by the master session: 「都照建議」). No rule changes here: what the measurements call for goes to
F6 of `.proj.specs/_discovery/0013-follow-ups-of-0012/stage-1-input.md` or to tickets of its own.

## Maintenance plan (the requirement)

- M1: on a real Windows, a runner of CI or a machine, with Git Bash: an ordinary commit of a challenge; a link and a junction at `platform/public` and `_redirects`; unstaged changes
  put back after a commit that passes and one that is refused; HK9. For each, what happened, with the output.
- M2: whether `pnpm`, `which`, `wasm-tools` and `git` start from Node there (C-37, C-39), from PowerShell and from Git Bash.
- M3: `tests/challenge-analyze.test.ts` and the tests of L2 run in CI's Windows job, or the record says which case cannot and why.
- M4: a table of what differs from macOS and Linux, each with what a teacher would see. No product file changes.

## Deliverable

A record that says what works on Windows, what does not and what is not known.

## Acceptance criteria

- [ ] M1
- [ ] M2
- [ ] M3
- [ ] M4

## Files

`.github/workflows/quality-gates.yml` and the tests that pin its steps, perhaps the test files of M3. No product file.

## Stage 8

- The measurements are the run. **RP0 (a)–(c) apply** (`.github/workflows/`, `tests/`).

## Before it starts

Where the Windows comes from: a runner of CI costs minutes and a workflow run by hand; a machine is the user's to provide.

## 給使用者（zh-TW）

**老師現在會遇到什麼**：不知道。hook 在 Windows 上從來沒有跑過，所以說不出它會不會弄丟檔案或擋錯東西。

**做完之後**：有一張表說明在 Windows 上哪些正常、哪些不正常、老師會看到什麼。這張只量測，不修；要修的另外開票。

**排程**：發布之後。開工前要先決定用 CI 的 Windows 機器，還是你提供一台。

## Comments

### 2026-12-31 — 開票

候選票 7 分成兩半：只量測、把既有測試加進 CI 的這一半不改規則，建成維護票；要改「從哪裡找程式」規則的 C-37、C-38 進 epic 0013 的 F6。等 T-0102、T-0103 做完再量，因為兩張都會改 hook。
