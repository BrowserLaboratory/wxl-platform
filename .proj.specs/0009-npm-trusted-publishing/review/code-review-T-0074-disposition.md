# Code review dispositions: T-0074 (stage 6)

One row per finding of `code-review-T-0074.md`. Every finding was checked against HEAD `76ccb7b` and classed by one
fixed rule, the same as T-0077's: fixed in this ticket when (a) production behaviour or an exact message differs from
a spec row, (b) a test or tool fails or asserts the wrong thing in a range or a fork, (c) an approved test-plan row is
not covered or its test cannot fail, (d) a shipped document, skill, message or comment says something false or
contradicts its governing row, or (e) a documented repository standard is breached. Smells, duplication, naming and
hardening beyond a row are quality-only cleanup, which `docs/agents/workflow.md` keeps as a separate optional task.
Stage 6 had one fix round; a checker then read only the fixed items. The fix round is in the worktree and is not
committed yet.

Dispositions were made by the parent session under the user's standing authorization (as in the epic's other
tickets) and listed to the user, with one exception: STD-01 and SPEC-12 concern a rule the user has been told twice
as information but has not confirmed as a decision, so they are put to the user in person (see below). This ticket's
change is wording, pinned strings that already follow from D15, D16 and D17, tests and records; no new D-number was
added and nothing D15, D16 or D17 require was changed.

## Counts

| Disposition | Findings |
|---|---|
| fixed in this ticket | 24 (STD-02, STD-04, STD-05, STD-06, STD-07, STD-08, STD-09, STD-14, SPEC-01 to SPEC-11, SPEC-13 to SPEC-16, SMELL-01; SPEC-04 and SPEC-15 are the same defects as STD-02 and STD-06) |
| put to the user in person, not decided by the parent | 2 (STD-01, SPEC-12) |
| decided under the standing authorization | 5 (STD-03, STD-10, STD-11, STD-12, STD-13) |
| quality-only cleanup, not this ticket | 5 (SMELL-02 to SMELL-06) |

Total: 36. No finding was refuted: every one describes something that exists at HEAD. The Spec axis found no
requirement of AC-1 to AC-7 unmet; AC-8 (S8-08) and AC-9 (S8-09 to S8-12) belong to stage 8 and a later release ticket.

## After the checker

The checker read the fixed items only and left three P1. The parent closed them directly (one fix round only): SPEC-06
(the prose and the pattern are now pinned as one string; widening either half alone fails, shown by two mutations),
and SPEC-02 and STD-04 (the review files they cite exist in this change). Commands and results: the ticket's Comments
entry "2026-12-10 (parent, after the stage 6 fix check: three P1 closed; stage 8 RP0 (a) and (b))". Left as
quality-only from the check's P2: W14 (b) has no `bash -e -c` case; the all-at-once SH07 case uses the annotated tag;
T-0075's zh-TW section does not yet name the new hand-over line; a few new lines exceed the usual width; the test
plan's TP-03–TP-05 rows do not mention the added `bash -e -c` cases. STD-01 / SPEC-12 (the "SHA message" rule): the user answered
in chat on 2026-12-10 (the ticket's Comments quote the reply and the parent's reading of it); closed on that answer.

## Put to the user in person

STD-01 and SPEC-12 are one question. D15's "SHA message" rule (the SHA arrives in a message of its own; anything else
in that message makes the agent refuse it; the tag name and the source go in other messages) was written after the
user's 「都照建議」 on the draft's open items, and was told to the user twice on 2026-12-10 as information, not put as
a decision. `docs/agents/workflow.md` (the standing authorization paragraph) asks that a new or changed spec decision
be shown to the user as a short decision summary and confirmed before it is implemented, even under that
authorization. The parent asks the user to confirm the rule before the pull request merges and records the answer in
the ticket's Comments. Until then the rule stays as written. The same finding covers D16's sentence that the next
patch waits for RP5 (c)'s revision (SPEC-12's second half).

## Standards

| Finding | Severity | Where | Disposition | Outcome |
|---|---|---|---|---|
| STD-01 | medium | `T-0074` Comments, `traceability.md:77` (D15) | put to the user in person | The "SHA message" rule; see "Put to the user in person". Not decided by the parent. |
| STD-02 | medium | `T-0074` coverage report | fixed in this ticket ((d)) | The coverage table was recounted from the verbose output of both files: `publish-npm.test.ts` 48 = 25 + 2 + 6 + 12 + 3, `release-docs.test.mjs` 117 = 34 + 17 + 22 + 7 + 7 + 25 + 5. Checker: yes for the numbers; the P2 about the unrun ChallengeLayout/keygen files is listed above. |
| STD-03 | low | `T-0074` coverage report | decided under the standing authorization | Coverage stays "not measured" (no coverage provider installed), as in earlier tickets; the mutation and red checks stand in for line coverage. Installing a provider or changing `workflow.md` is a process question, not this ticket. |
| STD-04 | low | `T-0074` Comments | fixed in this ticket ((d)) | The record lines carry the exact command and result: the main commit `e3f4cd63`, the five-file command, the 3.1.1 run `43432514515` quoted (the log shows the fetch of `main` to `origin/main` and the step `git merge-base --is-ancestor HEAD origin/main` under `bash -e`, and does not show D17's `show-ref` or an exit code), and stage 5's reviewers' findings stated as not saved. Checker: PARTLY, P1 closed by this step's files, P2 (finder mutation without a command) left. |
| STD-05 | low | `T-0074` Deliverable | fixed in this ticket ((d)) | The Deliverable shows D17's command and W13 and W14. Checker: yes. |
| STD-06 | low | `T-0074` frontmatter | fixed in this ticket ((d)) | `pending_*` and `revisit_when` left the frontmatter and sit in a Comments entry "Pending history", with their values. Checker: yes. |
| STD-07 | low | `OPEN-QUESTIONS.md:1110` | fixed in this ticket ((d)) | OQ-027's note says "no ref, or no commit in all 40 digits". Checker: yes. |
| STD-08 | low | `release-docs.test.mjs:100-101, 111, 359` | fixed in this ticket ((d)) | The comment says the literal is used only to check R2's span, not to build the rule. Checker: yes. |
| STD-09 | low | the headers of `publish-npm.test.ts`, `release-docs.test.mjs`, `publish-npm.yml` | fixed in this ticket ((d)) | Headers now name W12 to W14, the SH rule and temporary repositories, and D17. Checker: yes. |
| STD-10 | low | `traceability.md:117-118`, `GLOSSARY.md` | decided under the standing authorization | "Later release ticket" and "SHA message" are procedure terms of spec 0009's own vocabulary table, not domain terms for `GLOSSARY.md`. |
| STD-11 | low | `traceability.md:116-117`, `release.md:9-13` | decided under the standing authorization | The two definitions of "release ticket" predate this ticket; noted for T-0075's revision 3.3. |
| STD-12 | low | `traceability.md:303` (K12), `publish-fixture.mjs:191` | decided under the standing authorization | K12's short name `origin/main` describes the checkout shape (what a runner's fetch produces); it is outside D17's two checks, so it is not a breach. |
| STD-13 | low | `traceability.md:16-23` | decided under the standing authorization | Revision 3.2 was reviewed as 3.1 was: a ticket-scoped revision with two reviewers, one revision round and a re-check, not a stage 3 round. Stated here for the user to see. |
| STD-14 | low | `release.md:86, :198`, `release-docs.test.mjs:282` | fixed in this ticket ((d)) | The changed lines of `release.md` are rewrapped (only the unavoidable ancestry code-span line is long). Checker: yes for `release.md`; P2 for other new lines, listed above. |
| SMELL-01 | low | `release-docs.test.mjs:13-14` | fixed in this ticket ((e)) | `import { join } from 'node:path'`. Checker: yes (with SPEC-16). |
| SMELL-02 | low | `release-docs.test.mjs:111, 359; 371, 390; 156, 191, 254` | quality-only cleanup, not this ticket | Duplicated literals and the repeated `beforeAll`. |
| SMELL-03 | low | `publish-npm.test.ts:223-233, 245-266`, `release-docs.test.mjs:280-300, 341-346` | quality-only cleanup, not this ticket | Two temporary-repository helpers and two same-named-ref lists. |
| SMELL-04 | low | D17's command in eight places | quality-only cleanup, not this ticket | The word-for-word pin is the spec's design (R2); not a defect. |
| SMELL-05 | low | `release-docs.test.mjs:280-293` | quality-only cleanup, not this ticket | Short helper names `sh`, `ok`, `fill`, `cmd`. |
| SMELL-06 | low | `release-docs.test.mjs:329-338`, `publish-npm.test.ts:281-283` | quality-only cleanup, not this ticket | Shared mutable state between SH06 and SH07; W14's `beforeAll` and `afterAll` depend on order. |

## Spec

| Finding | Severity | Where | Disposition | Outcome |
|---|---|---|---|---|
| SPEC-01 | medium | `release.md:79-80` | fixed in this ticket ((d)) | RP2 again says the agent must never `git push --tags`, whatever a general rule says (U8); R2 and the TP-11 test pin it. Red first: 7 of the 8 new string cases fail on the committed `release.md`. Checker: yes. |
| SPEC-02 | medium | `T-0075` | fixed in this ticket ((d)) | T-0075's Deliverable and acceptance criterion gain the `gh` read-path item (citing `traceability.md:427`, C1 and C2); the line reference is now `spec.en.md:251-252`. Checker: PARTLY, P1 closed by this step's `security-T-0074.md`, P2 left. |
| SPEC-03 | low | `OPEN-QUESTIONS.md:1110` | fixed in this ticket ((d)) | Same edit as STD-07. Checker: yes. |
| SPEC-04 | low | `T-0074` coverage report | fixed in this ticket ((d)) | Same defect and edit as STD-02. |
| SPEC-05 | low | `release.md:81-83, 112-116, 10-13` | fixed in this ticket ((d)) | RP2 names S8-09's four items, RP5 names S8-10 and S8-11's F3 cases, the intro names S8-12; R2 and the test pin the added phrases together (red first). Checker: yes; P2 stale count in `traceability.md:436`. |
| SPEC-06 | low | `release.md:66-67` | fixed in this ticket ((d)) | The prose half is in R2 and in the test as a string; the 40 to 41 mutation fails 1, passes 116. **Checker: no, P1 open** (see "After the checker"). |
| SPEC-07 | low | `spec.en.md:182-183` | fixed in this ticket ((d)) | `spec.en.md` says "checks whether"; `spec.zh-TW.md` already did. Checker: yes. |
| SPEC-08 | low | `spec.en.md:212-213`, `release.md:10-13` | fixed in this ticket ((d)) | The intro names the PR merge after stages 6 to 7 and the evidence rule. Checker: yes (with SPEC-05). |
| SPEC-09 | low | `spec.en.md:233` | fixed in this ticket ((d)) | B1 names the user's own 40-digit comparison (D16); the zh-TW B1 is mirrored; `synced_from_sha` is `f414a22c5337ac0ca270b619db59428df2c01ec6`, equal to `git hash-object` of `spec.en.md`. Checker: yes; P2 on the wording difference and the line width. |
| SPEC-10 | low | `release.md:85-86, 196-198` | fixed in this ticket ((d)) | RP3's text is back to the main wording; the changed lines are rewrapped. Checker: yes. |
| SPEC-11 | low | `T-0075:25` | fixed in this ticket ((d)) | The reference reads `spec.en.md:251-252`. Checker: yes. |
| SPEC-12 | low | `T-0074` Comments | put to the user in person | Same question as STD-01; see "Put to the user in person". |
| SPEC-13 | low | `publish-npm.test.ts:223-234` | fixed in this ticket ((c)) | Eight `bash -e -c` cases (W12 three, W13 four, W14 one, skipped without bash). Mutation check: step 5 and `STEP5` with `HEAD origin/main` fail 7, pass 41. Checker: yes; P2 for W14 (b). |
| SPEC-14 | low | `release-docs.test.mjs:304-308, 194-204, 341-354` | fixed in this ticket ((c)) | A leading-CRLF case (SH08), all same-named refs at once (SH07), and a finder that fails on none or two spans (`found 2`). Checker: yes; P2 for the lightweight tag. |
| SPEC-15 | low | `T-0074:5-10` | fixed in this ticket ((d)) | Same defect and edit as STD-06. |
| SPEC-16 | low | `release-docs.test.mjs:13-14` | fixed in this ticket ((e)) | Same edit as SMELL-01. |
