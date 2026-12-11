---
id: T-0082
title: create-wxl's tests get a timeout that holds on the Windows runner
epic: 0010-primary-locale-layout
status: processing
blocked_by: []
---

## Context

The `fork-init-cross-os (windows-latest, 24)` job of `quality-gates.yml` runs `pnpm --dir create-wxl test`.
Each upgrade test builds git fixtures and spawns git many times, and on GitHub's Windows runner single tests
land near Vitest's default 5000 ms: a different handful times out on each failing run. Observed (parent,
`gh run view --log-failed`, 2026-12-11):

| Commit | Run | Timed-out tests |
|---|---|---|
| `ca9aba1` (main, before T-0081) | 48589408961 | 13, among them `upgrade-aliases.test.mjs` U68 (a), (b) |
| `00dd867` (main, T-0081) | 48702531402 | 4: `upgrade-move-mismatch` U42, `upgrade-move-record` U93 (a), (b), one more |
| `b225b85` (PR #107, documents only) | first attempt | 2: `upgrade-move-record` U92, U140 (5015 ms, 5001 ms); the rerun of the same commit passed |
| `18f3be4` (PR #107, documents only) | first attempt | 5: `upgrade-aliases` U69 (d), `upgrade-move-merge` U85, `upgrade-move-when` U13 case 1, two more |

Three of the last six runs on `main` failed this way. The failures predate T-0081 (`ca9aba1`) and T-0081's
205 new cases made the job slower (`upgrade-move-stops.test.mjs` alone takes 110 s there). No test fails on an
assertion; every failure is `Test timed out in 5000ms`. It blocks the close-out PR #107 and would block RP0 of
the next release, which needs the release commit's checks green.

This is test infrastructure: no spec row describes a timeout, and no product behaviour changes. Opened by the
parent under the user's standing authorization of 2026-12-08 (「授權：所有建議我都同意，權限都授權到兩個 epic
完成…每一項核准仍要列給我看」) and listed to the user; the epic's retrospective names it as candidate
WIN-TIMEOUT.

## Deliverable

`create-wxl/vitest.config.mjs` sets `testTimeout: 30_000`. Nothing else changes: no test is edited, skipped
or retried, so a test that hangs still fails, later.

## Test plan

| # | Check | Surface | Expected |
|---|---|---|---|
| TT1 | `pnpm --dir create-wxl test` locally | macOS terminal | Same pass, skip and fail counts as on `main` (the one known local failure, `run-git.test.mjs` "on win32, finds git.exe…", is unchanged) |
| TT2 | The Windows job on this ticket's PR head, three attempts of the same commit (the first run and two reruns) | GitHub Actions, `windows-latest` | All three pass; no `Test timed out` line |
| TT3 | The slowest single test in each attempt's log | GitHub Actions log | Reported, to show the margin under 30 000 ms |

No red-then-green unit test: the defect is a time limit on one runner, which a unit test cannot assert; TT2 is
the evidence, on the surface that runs it.

## Acceptance criteria

- [ ] TT1
- [ ] TT2
- [ ] TT3

## Comments
