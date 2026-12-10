# Code review dispositions: T-0078 (stage 6)

One row per finding of `code-review-T-0078.md`. Every finding was checked against HEAD `8b96262` and classed by one
fixed rule, the same as T-0077's: fixed in this ticket when (a) production behaviour or an exact message differs from
a spec row, (b) a test or tool fails or asserts the wrong thing in a range or a fork, (c) an approved test-plan row is
not covered or its test cannot fail, (d) a shipped document, skill, message or comment says something false or
contradicts its governing row, or (e) a documented repository standard is breached. Smells, duplication, naming and
hardening beyond a row are quality-only cleanup, which `docs/agents/workflow.md` keeps as a separate optional task.
Stage 6 had one fix round; a checker then read only the fixed items.

Dispositions were made by the parent session under the user's standing authorization (quoted in the ticket's
Comments, 2026-12-09) and listed to the user. The decisions on findings that needed one are in the ticket's
"Stage 6 review" section and in traceability revision 2.7.

## Counts

| Disposition | Findings |
|---|---|
| fixed in this ticket | 20 (STD-1 to STD-8, STD-10, STD-11, F1, F4, F5, F6, F8, F12 to F16; F10's comment half is also fixed) |
| decided under the standing authorization | 5 (STD-9, STD-12, F2, F3, F9) |
| another ticket or step | 3 (F7, F10 behaviour half, F11) |
| quality-only cleanup, not this ticket | 9 (STD-13, SMELL-1 to SMELL-8) |

Total: 37. No finding was refuted: every one describes behaviour that exists at HEAD. The Spec axis found
no requirement of AC 1 to AC 4 unmet; AC 5 and AC 6 belong to stages 8 and 9.

## After the checker

The checker read the fixed items only and left two P1 and three P2 items. The parent closed both P1 and two of the P2
directly (one fix round only); commands and results are in the ticket's Comments entry "2026-12-09 (parent, after the
stage 6 fix check: two P1 closed by the parent)".

| Item | Level | Outcome |
|---|---|---|
| F6 | P1 | Closed: the two cases run with `GIT_ENGLISH`; the checker's mutation turns all 4 red. |
| STD-10 | P1 | Closed: M1–M4 each with the exact edit, the command and its result. |
| STD-10 | P2 | Closed: the "Red today" count reads 4 failed, 2 passed. |
| F8 | P2 | Closed: traceability's D140 and B-T2 rows now match revision 2.7. |
| STD-2 | P2 | Left as is (quality-only): `unprefixedLines` runs in `expectCachedOnlyRemoval` only; git prints nothing for the remedy's form. |

## Standards

| Finding | Severity | Where | Disposition | Outcome |
|---|---|---|---|---|
| STD-1 | medium | `scripts/pre-commit.sh:89-91` | fixed in this ticket ((d)) | Header point 7 of `scripts/pre-commit.sh` now states the S50 clause 3 exception. Checker: yes. |
| STD-2 | low | `scripts/pre-commit.sh:567` | fixed in this ticket ((d)) | `--quiet` added to the remedy checkout; `unprefixedLines()` asserts no stderr line without `[pre-commit] `. First-run green (git 2.54.0 prints nothing for that form either way); mutation check: a stray `echo stray >&2` after the remedy fails 4 tests. Checker: yes for the fix; P2: the assertion runs only in `expectCachedOnlyRemoval` (4 tests), not in the whole-challenge, F1, plain `git commit` and `git commit -a` cases. Low risk; recorded. |
| STD-3 | low | `scripts/pre-commit.sh:545` | fixed in this ticket ((d)) | The "every other push" sentence now states the real condition (the hook does not check that the failure was the empty patch). Checker: yes. |
| STD-4 | low | `scripts/pre-commit.sh:540-541` | fixed in this ticket ((d)) | The throwaway-index sentence now says the push's own `git add` is replayed there. Checker: yes. |
| STD-5 | low | `scripts/pre-commit.sh:482-483` | fixed in this ticket ((d)) | The expansion trigger now reads "no file under a locale's brief tree `platform/<L>/challenge/` is tracked". Checker: yes. |
| STD-6 | low | `.proj.tickets/0010-primary-locale-layout/T-0078-hook-cach...` | fixed in this ticket ((d)) | Context item 3, Deliverable and the zh-TW paragraph of the ticket say W4 and W6 names are escaped. Checker: yes. |
| STD-7 | low | `.proj.tickets/0010-primary-locale-layout/T-0078-hook-cach...` | fixed in this ticket ((d)) | The plan base is "drafted on `bba893e`"; the diff `0d277fa..bba893e` is empty (same tree), recorded as such. Checker: yes (with F13). |
| STD-8 | low | `.proj.tickets/0010-primary-locale-layout/T-0078-hook-cach...` | fixed in this ticket ((d)) | The coverage note now says that entry changed no AC or status and that the parent moved status to review and checked ACs 1-4 in `8b96262`. Checker: yes. |
| STD-9 | low | `.proj.tickets/0010-primary-locale-layout/T-0078-hook-cach...` | decided under the standing authorization | Coverage stays "not measured" (no `@vitest/coverage-*` package installed), as in earlier tickets; the mutation checks stand in for line coverage on rows 1 to 5. Installing a provider or changing `docs/agents/workflow.md` is a process question, not this ticket. |
| STD-10 | low | `.proj.tickets/0010-primary-locale-layout/T-0078-hook-cach...` | fixed in this ticket ((d)) | The ticket's Comments entry now holds reproducing commands. Checker: PARTLY, a P1 stays open: the stage 5 mutations "an escapeName that also escapes non-ASCII" and "skipping escapeName for the primary locale's tree" still have no command (the entry calls them one-line edits), and the stage 6 stray-line and F6 claims have no exact command or placement (the hook has two `if [ "$EMPTY_PATCH" = true ]` lines). Also a P2: the "Red today" count says 6 failed, 2 passed; the checker measured 4 failed, 2 passed (the red result holds). Open; see "Open after the checker". |
| STD-11 | low | `tests/pre-commit-sh.test.ts:1084-1088` | fixed in this ticket ((d)) | The symbolic-link sub-case is its own `it.skipIf(process.platform === 'win32')` with the reason in the title and a comment. Checker: yes. |
| STD-12 | low | `commit 8b9626230296e7daf8edd3ff8b7632398629803e 的 subject` | decided under the standing authorization | The wording is in the branch commit message `8b96262`. The squash commit message is written anew with `tw-emoji-commit` at landing and uses 語系資料夾. |
| STD-13 | low | `scripts/generate-redirects.ts:589-591` | quality-only cleanup, not this ticket | JSDoc line width of `untrackedLines`; not a standard in a written rule. |
| SMELL-1 | low | `tests/pre-commit-sh.test.ts:1201` | quality-only cleanup, not this ticket | Duplicate expression that `rulesAfterUntracking` already holds. |
| SMELL-2 | low | `tests/pre-commit-sh.test.ts:1133-1138` | quality-only cleanup, not this ticket | The W4a/W4b sentences are repeated across helpers. |
| SMELL-3 | low | `tests/pre-commit-sh.test.ts:1143-1151` | quality-only cleanup, not this ticket | Naming: `refusedByFilesystem` has a side effect. |
| SMELL-4 | low | `scripts/pre-commit.sh:496-505` | quality-only cleanup, not this ticket | Naming: global `rest` against `REST`. |
| SMELL-5 | low | `scripts/pre-commit.sh:554-558` | quality-only cleanup, not this ticket | The stash push command is written twice. |
| SMELL-6 | low | `tests/unit/site/redirects.test.ts:972-986` | quality-only cleanup, not this ticket | Duplicated loop body in `redirects.test.ts`. |
| SMELL-7 | low | `tests/pre-commit-sh.test.ts:1101-1102` | quality-only cleanup, not this ticket | A regex asserted twice when P = en. |
| SMELL-8 | low | `tests/pre-commit-sh.test.ts:1206` | quality-only cleanup, not this ticket | Mixed template literal and `+` in one array. |

## Spec

| Finding | Severity | Where | Disposition | Outcome |
|---|---|---|---|---|
| F1 | medium | `scripts/pre-commit.sh:546-569` | fixed in this ticket ((c)) | Two new cases, both P, for the states F1 names: (a) a staged edit whose working-tree content was reverted to HEAD's, (b) a file git-added then deleted from the working tree. Both give O2 with the index holding the staged content and the working tree unchanged; on main's hook (`18fd7a1`) both exit 1 with git's `No valid patches` (O5). The remedy needed no change. Checker: no data loss and no wrong index or working tree in seven further states (force-added ignored file, mode-only change, real `git commit`, and others). One pre-existing edge, not introduced here: an intent-to-add file deleted from the working tree combined with a cached-only brief removal ends in W9 with exit 1 and the entry kept, on main and on HEAD alike. |
| F2 | low | `scripts/pre-commit.sh:547-549` | decided under the standing authorization | The probe's blobs are acceptable: the same objects the stash writes, local, unreachable after the entry is dropped, pruned by gc. The cost (re-hashing `platform/` without stat data) is accepted; a probe on a copy of the real index is a later optimisation. |
| F3 | low | `scripts/pre-commit.sh:536-545, 547-548` | decided under the standing authorization | A probe failure is a new early failure point that ends before the push with git's own error and changes nothing. Accepted. |
| F4 | low | `scripts/pre-commit.sh:554-573` | fixed in this ticket ((c)) | Same fix as STD-2: `--quiet` and the stderr assertion. First-run green, recorded with the mutation check above. |
| F5 | low | `tests/pre-commit-sh.test.ts:3372-3374` | fixed in this ticket ((c)) | New case "H45: W4b for each brief under a wholly untracked locale folder", under `/bin/bash`, both P. Mutation check: the expansion's `*/index.md` case changed to `*/xindex.md` makes the 2 H45 cases fail. Checker: yes. |
| F6 | low | `tests/pre-commit-sh.test.ts:1220` | fixed in this ticket ((c)) | `GIT_ENGLISH = {LC_ALL:'C'}` passed to `expectCachedOnlyRemoval`, the plain `git commit` case and the three new F1/F16 cases. Checker: PARTLY, a P1 stays open: two cached-only cases still call `runHook(repo)` without it ("a cached-only removal of the whole challenge" and "a cached-only removal of door's primary brief alone is refused with VM10"; en and zh-TW each, 4 tests). Both reach the EMPTY_PATCH state, but their `No valid patches` assertion cannot fail under a non-English git locale (checker mutation: 12 failed and 6 passed under the zh git locale; the 4 become red with `LC_ALL=C`). The ticket's F6 bullet ("the cached-only runs set `LC_ALL=C`") is not true for them. Open; see "Open after the checker". |
| F7 | low | `scripts/challenge-lint-staged.ts:90,145,155` | another ticket or step | Other hook lines still print names raw (the validator's `✗`, `⊘`, `✓` lines and the `restore_entry` symbolic-link messages). That is outside TB-S4, which names W4 and W6 only. Input for the epic's chain analysis; same candidates as security C1, C2 and C4. |
| F8 | low | `.proj.specs/0010-primary-locale-layout/traceability.md:32...` | fixed in this ticket ((d)) | `traceability.md` passages at the D140 check, the B95/B-T2 check and the TB-S4 row now say W4 and W6 names are escaped since this ticket and other hook lines print names raw; "Revision 2.7 (2026-12-09, T-0078 stage 6)" appended, wording only. Checker: the three passages and the note are correct; P2: two more passages say the hook prints names raw, the B-T2 row (line 1798) and the D140 decision row (line 199, "T-0058 item 3 if taken"). They were outside F8's cited scope. Open; see "Open after the checker". |
| F9 | low | `scripts/generate-redirects.ts:557-559` | decided under the standing authorization | Quote and backslash escaping in `escapeName` was approved as S50-q1; the same function as D140. Recorded in traceability revision 2.7. |
| F10 | low | `scripts/pre-commit.sh:486, 494` | another ticket or step | The comment half is fixed (STD-5 and the `platform/challenge/` comment now says it holds only while a file under `platform/challenge/` is in the index; checker: yes). The behaviour half, a fully untracked `platform/challenge/` gets no W4a line, is the same class as T-0058 item 2 on the declaration tree (security C7). Candidate ticket, listed at close-out. |
| F11 | low | `scripts/pre-commit.sh:546-569` | another ticket or step | Residual O5 variants: untrack-and-ignore (`git rm -r --cached X` then ignore X) and sparse checkout. Neither is a regression (both ended in O5 before). Recorded as known limits. |
| F12 | low | `.proj.tickets/0010-primary-locale-layout/T-0078-hook-cach...` | fixed in this ticket ((b)) | The fixture gitconfig has `maintenance.auto = false` and `gc.auto = 0`. The targeted vitest command was run three times, 330/330 each time, no ENOTEMPTY. Checker: yes. |
| F13 | low | `.proj.tickets/0010-primary-locale-layout/T-0078-hook-cach...` | fixed in this ticket ((d)) | Plan base and the status/AC wording unified (with STD-7, STD-8). Checker: yes. |
| F14 | low | `tests/pre-commit-sh.test.ts:797-798, 1101` | fixed in this ticket ((c)) | Row 1 compares whole lines with `w4bLine`, as row 2 does; the unused `occurrences()` and `w4EnglishPage()` helpers were removed. Checker: yes. |
| F15 | low | `tests/unit/site/redirects.test.ts:940-944` | fixed in this ticket ((b)) | `redirects.test.ts` spawns `process.execPath`. Checker: yes. |
| F16 | low | `tests/pre-commit-sh.test.ts:1244-1308` | fixed in this ticket ((c)) | New case: `git commit -a` after a cached-only removal, both P: exit 0, committed `_redirects` equals the expected one, the brief stays on disk, no O5 text. First-run green (no fix needed); on main's hook it fails with O5, so it guards the change. Checker: yes. |
