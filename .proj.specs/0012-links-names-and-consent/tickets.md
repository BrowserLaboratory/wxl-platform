# Tickets: 0012-links-names-and-consent

Stage 4's breakdown of spec 0012 revision 5 (2026-12-29). Every row of `traceability.md` is claimed by exactly one ticket; `review/check-matrix.py` compares the claims with the matrix (172 rows). Range, order and the point of
release are the committee's (`committee/decision.md`, D1): six tickets, and the release after the epic closes. T-0099 is the seventh, added by the thirteenth resolution on 2026-12-29 (`committee/session13/decision-13.md`); T-0100 is the eighth, added by the seventeenth on the same day (`committee/session17/decision-17.md`); T-0101 is the ninth, added by the twenty-first (`committee/session21/decision-21.md`).

## The breakdown

| Ticket | Title | Input | Blocked by | Rows |
|---|---|---|---|---|
| T-0093 | The glossary's corpus tests run only upstream | G3 | — | G1–G7 |
| T-0094 | A challenge whose name cannot work is refused or reported | F2 | — | N1–N24, N26–N48 |
| T-0095 | fork:init and the hook look before they write, and the preview says what it would do | F3 | T-0094 | L1–L34, P1–P12, X-1 |
| T-0096 | A new flask challenge runs, and the gate and the hook give one answer | F6 | T-0093, T-0094 | V1–V25, X-2, X-3 |
| T-0097 | What a tool prints from a file is escaped at every exit | F5 | T-0094, T-0095, T-0096 | E1–E20, N25, G8 |
| T-0098 | wxl-fork-init asks for the cost by itself and leaves a renamed range alone | F4 | T-0095, T-0097 | C1–C15, X-4 |
| T-0099 | An app or a flag stays inside the challenge | thirteenth resolution, V4, V11, V12 | T-0094, T-0096 | N49–N51 |
| T-0100 | The hook says when it cannot find its own stash entry | seventeenth resolution, F4, F5, F7; twenty-third, TQ25–TQ29 | T-0095 | L35 |
| T-0101 | A file that is written is not written through a link | twenty-first resolution, W1 | T-0099 | N52–N53 |

T-0096's edge to T-0093 is the committee's amendment of its D1 (`committee/session5/decision-5.md`, Q12): both edit `GLOSSARY.md` (`docs/agents/workflow.md`, stage 4).

## Order

T-0093 and T-0094 can start at once. After T-0094: T-0095 and T-0096 side by side. Then T-0097, then T-0098. T-0099 comes after T-0096 and before the epic closes; it shares files with T-0097, so the two do not run side by side. T-0100 comes after T-0095 and before the epic closes; it shares `scripts/pre-commit.sh` with T-0097, so those two do not run side by side either. T-0101 comes after T-0099 and before the epic closes; it shares `scripts/challenge-keygen.ts` with T-0097, so the two do not run side by side.

| File | Tickets, in order |
|---|---|
| `GLOSSARY.md` | T-0093, T-0096 |
| `README.md`, `README.en.md` | T-0094, T-0095, T-0100 |
| `scripts/create-challenge.ts` | T-0094, T-0096, T-0097 |
| `scripts/generate-redirects.ts` | T-0094, T-0095, then T-0097 and T-0100 |
| `scripts/challenge-validate.ts` | T-0094, T-0097, T-0099 |
| `scripts/create-translation.ts`, `challenge-numbers.ts` | T-0094, T-0097 |
| `scripts/challenge-keygen.ts` | T-0099, then T-0097 and T-0101, one after the other |
| `scripts/fork-init.ts` | T-0095, T-0097 |
| `scripts/pre-commit.sh` | T-0094, T-0095, then T-0097 and T-0100, one after the other |
| `scripts/challenge-analyze.ts` | T-0096, T-0097, T-0099 |
| `scripts/challenge-lint-staged.ts`, `challenge-verify.ts` | T-0094, T-0096, T-0097, T-0099 |
| `.vitepress/layout-error.ts` | T-0094, T-0097 |
| `tests/pre-commit-sh.test.ts` | T-0094, T-0095, T-0099 (one case), then T-0097 and T-0100. T-0096 puts V13 into a file of its own |
| `.github/workflows/quality-gates.yml` and the tests that pin it | T-0094 |
| the wxl-fork-init skill files | T-0098 |
| the wxl-verify and wxl-create skill files | T-0096 |

T-0095 and T-0096 share no file, test files included.

## Rows with parts in more than one ticket

The claiming ticket closes the row; the others ship the part their behaviour needs.

| Row | Claimed by | Parts elsewhere |
|---|---|---|
| G8 | T-0097 | every ticket that adds or changes a root test runs it for its own |
| X-1 | T-0095 | names, git and `docs:build` in T-0094 |
| X-3 | T-0096 | G6's paragraphs in T-0093 |
| N25 | T-0097 | GI1–GI4 in plain form with today's set in T-0094 |
| N45 | T-0094 | "not looked at by D21" in T-0096, whose content analysis is what looks |
| E7, E19 | T-0097 | relayed text for GI2 and GI4 in T-0094 |
| E8 | T-0097 | VA1 and VA2 in plain form with today's set in T-0096, L2's reason that begins with `analyze: ` included |
| E16 | T-0097 | HK3 through Node in T-0095 |
| E17 | T-0097 | the plain form in `fork-init.ts`, and its comparison, in T-0095 |

## Acceptance criteria

| AC | Closed by | Rows per ticket |
|---|---|---|
| AC-1 | T-0097 | T-0093: G1–G7; T-0096: X-3; T-0097: G8 |
| AC-2 | T-0094 | T-0094: N1–N4 |
| AC-3 | T-0094 | T-0094: N2, N5–N13, N40–N42, N47 |
| AC-4 | T-0097 | T-0094: N14–N24, N43, N48; T-0097: N25 |
| AC-5 | T-0094 | T-0094: N26, N36–N37 |
| AC-6 | T-0094 | T-0094: N27–N35, N38–N39, N44–N46 |
| AC-7 | T-0095 | T-0095: L1–L16, L20, L30 |
| AC-8 | T-0095 | T-0095: L17–L18 |
| AC-9 | T-0095 | T-0095: L19 |
| AC-10 | T-0095 | T-0095: L21–L29, L31–L34 |
| AC-11 | T-0095 | T-0095: P1–P8, P11–P12 |
| AC-12 | T-0095 | T-0095: P9–P10 |
| AC-13 | T-0098 | T-0098: C1–C15 |
| AC-14 | T-0097 | T-0097: N25, E1–E7, E15, E17 |
| AC-15 | T-0097 | T-0097: E8–E9, E12, E16, E19–E20 |
| AC-16 | T-0097 | T-0097: E10–E11, E18 |
| AC-17 | T-0097 | T-0097: E13–E14 |
| AC-18 | T-0096 | T-0096: V1–V4, V9–V10, V20, V24 |
| AC-19 | T-0096 | T-0096: V5–V6, V9, V11–V12, V15 |
| AC-20 | T-0096 | T-0096: V7–V8 |
| AC-21 | T-0096 | T-0096: V13–V14, V23 |
| AC-22 | T-0096 | T-0096: V16–V19, V21–V22, V25 |
| AC-23 | T-0098 | T-0095: X-1; T-0096: X-2–X-3; T-0098: X-4 |
| AC-24 | T-0099 | T-0099: N49–N51 |
| AC-25 | T-0100 | T-0100: L35 |
| AC-26 | T-0101 | T-0101: N52–N53 |

## RP0 and stage 8

RP0 applies to T-0093 to T-0097, to T-0099 to T-0101, and to T-0098 only if the test that pins a sentence of the skill changes. Stage 8 per ticket: `traceability.md`, "Stage 8".

## Candidate tickets for the close-out

Collected in `candidate-tickets.md`, which takes over the list in `review/disposition-round-2.md`, "列為候選票". create-wxl's rule for finding git is listed to the user when the epic closes, with the minority's reason (the committee's Q11).

## Pending tickets looked at

| Ticket | Result |
|---|---|
| T-0040 | its `revisit_when` is met, because T-0094 and T-0096 touch `create:challenge`. Stays `pending` (the committee's fifth resolution): the part that writes is not touched, and a new exit status needs rows of its own. Noted in the ticket |
| T-0064 | stays `todo`, outside this epic: it is about the hooks path of create-wxl's first commit |
