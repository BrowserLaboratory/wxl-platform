---
id: T-0092
title: A new range's first CI run does not fail for a reason the teacher did not cause
epic: maintenance
status: todo
blocked_by: []
---

## Context

Two defects in the root test suite, which every range takes with it, turn a range's CI red although nothing is wrong
with the range. They are C-01 and C-02 of `.proj.specs/0011-choosing-the-primary-locale/candidate-tickets.md`. The user chose on
2026-12-28 to open this ticket and to land it before the next release (relayed by the master session; the user's words:
「都照建議」). Line numbers below are those of `340ca8c`.

**C-01, always.** `tests/unit/components/MergedNav.test.ts:670` and `:718` use `/my-range` as a made-up base and assert that the
copied address does not contain it. When the teacher's repository name contains `my-range`, the range's own address contains it, so four
tests fail on the first run. 4.0.0 has this too. Sources: `T-0087:507` and `:542`,
`.proj.specs/0011-choosing-the-primary-locale/review/stage8-T-0087.md:34-48`.

Reproduced again on 2026-12-28, in a throwaway clone of `340ca8c` on macOS:
`pnpm fork:init --author Ada --repo ada/my-range --host github-pages` (exit status 0), then
`npx vitest run tests/unit/components/MergedNav.test.ts` → `4 failed | 70 passed (74)`. The output of a second run, at `fe51d93`, is
in `.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md`, section 4.

**C-02, sometimes.** The `test` job fails with two uncaught `ReferenceError: window is not defined` and no failed test. It has happened twice in two
days, on pull requests that touch none of the files involved:

| Run | Commit | Pull request |
|---|---|---|
| 52054105257, first attempt, job 160951738281 | `68a13a2` | #119 (T-0086); the rerun of the same commit passed |
| 52225588557, job 161501334523 | `cf01a6d` | #133, documents only; 7,925 tests passed |

Both stacks end in `.vitepress/theme/components/ShortLinkShare.vue:77` ← `:165`, a re-render, and vitest names
`tests/unit/components/ChallengeList.test.ts` as the file that was running. **Inferred, never reproduced locally:** a case clicks the copy control and
does not unmount, so the timer that takes "copied" back fires after the test environment is gone; the component clears that timer when it
unmounts (`ShortLinkShare.vue:128`). Sources: `T-0086:472` and `:479-483`.

No spec covers either: no product behaviour changes. As with T-0028, the requirement is the plan below.

## Maintenance plan (the requirement)

- M1: the root suite passes in a range whose repository name contains `my-range`, and the four tests still fail when the base leaks into the
  copied address.
- M2: no other test in the root suite depends on the range's repository name not containing a made-up base. `git grep -n my-range -- tests` at
  `340ca8c` names two more files, `ChallengeList.test.ts` and `shortLink.test.ts`; they are read, and changed only if they can fail in the same way.
- M3: no test leaves a `ShortLinkShare` timer running after its case ends. The failure is first produced on purpose, so that the
  fix answers the real cause; if it cannot be produced, the ticket says so and the cause stays marked as inferred.
- M4: no file outside `tests/` changes. If M3 shows a defect in the component itself, stop and ask the user.

## Deliverable

A teacher who names the repository `my-range` gets a green first CI run. A pull request that touches no component no longer
turns red because of a timer.

## Acceptance criteria

- [ ] M1
- [ ] M2
- [ ] M3
- [ ] M4

## Files

`tests/unit/components/MergedNav.test.ts`, `tests/unit/components/ChallengeList.test.ts`; perhaps other test files that click the copy control.
Shares no file with the drafts of epic 0012 (`.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`), so it can
go first or beside them.

## Stage 8

- **Surface** (ADR-0010, the row for what a configured range serves, narrowed): a range made by `fork:init` with `--repo <owner>/my-range`,
  in a throwaway clone, running the root suite in a terminal. No page changes, so no browser.
- **RP0 (a)–(c) apply**: `tests/` changes. For C-02 one green CI run proves nothing, because the failure is rare; the evidence is M3's
  red run made on purpose.

## Test plan

To be written at stage 5. No row is expected to state a new rule or to cover behaviour that deletes or changes files, the two kinds that OQ-041 sends to
the user; if one appears, the user sees it first.

## Out of scope

- The other cold-start failures in 0010's `T0079-10-cold-start-flakes` (`.proj.specs/0010-primary-locale-layout/retrospective.md:133`): `ECONNREFUSED`
  noise, Pyodide's start timing out, the smoke test reusing an old server.

## 給使用者（zh-TW）

**老師會看到什麼**：現在，老師把 repository 取名叫 `my-range`（或名稱裡有這幾個字），新靶場的第一次 CI 一定紅 4 個測試，和老師做的事無關。另外還有一種偶發的紅燈：所有測試都通過，CI 卻說失敗，重跑就好。做完之後，這兩種都不會再出現。學生看不到任何差別。

**怎麼做**：只改測試，不改產品程式。第一種已經重現過兩次；第二種只在 CI 上看過兩次，原因是讀錯誤訊息推論的，所以要先故意讓它發生，再修。

**排程**：排在下一次發布之前，不用等別的票。

## Comments

### 2026-12-28 — 開票

- 使用者決定開六張票，這是第一張（master session 轉述，原句「都照建議」）。只有這一張不需要新的規則，所以提議直接建成維護票，其餘五張先進 epic 0012 的第 1 階段。使用者 2026-12-28 直接在開票的 session 回答：問「六張票要照這個分法建檔嗎？」，答「照建議分」。理由在 `.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`。
- 上面 C-01 的重現是開票的 session 在 2026-12-28 做的；C-02 沒有重現。
