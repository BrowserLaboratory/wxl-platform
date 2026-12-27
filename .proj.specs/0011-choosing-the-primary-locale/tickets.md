# Tickets: 0011-choosing-the-primary-locale

Stage 4's breakdown of spec 0011 revision 4, approved under the user's standing authorization and to be
listed for the user by the master session. Every row of `traceability.md` is claimed by exactly one
ticket; a script compared the claims with the acceptance criteria index.

## The breakdown

| Ticket | Title | Blocked by | Rows |
|---|---|---|---|
| T-0084 | The redirects generator gives the file for a given locale, refuses links, and ships in create-wxl | — | L1, L6–L9, L13 |
| T-0085 | The upgrade says when the upstream version is not recorded, and that _redirects is regenerated | — | U1–U8, C5 |
| T-0086 | pnpm create:translation starts a translation of a challenge | T-0084, T-0085 | T1–T14, C8, V5 |
| T-0087 | npm create wxl asks for the primary locale and records it | T-0084, T-0085, T-0086 | W1–W18, L2–L5, C1, C12, V1, V2 |
| T-0088 | pnpm fork:init sets the primary locale and needs only its home page | T-0084, T-0087 | F1–F16, H1–H8, L10–L12, K5, C2–C4, C6, C7, C9–C11, V3, V4 |
| T-0089 | wxl-create offers translations and its menus take words | T-0086 | K1–K4, K6, V6 |
| T-0090 | create:translation refuses when it cannot tell whether a translation exists | T-0086, T-0089 | T15 |
| T-0091 | wxl-fork-init asks for the missing briefs by itself, and the READMEs name the right prefix | T-0088 | K5 and C3 as revision 4.11 has them |

T-0090 was added on 2026-12-27, after the other six had landed, for the user's choice of option A on T-0086's SEC-6 (revision 4.10).

T-0091 was added the same day, for the two findings of the skill runs of T-0088 (revision 4.11).

**Gate lifted (2026-12-26).** The user chose option A for D10 (asked 「D10 選 A 嗎？」, answered 「選 A」), so T-0084,
T-0087 and T-0088 wait only for their `blocked_by`.

## Order and shared files

`docs/agents/workflow.md` (stage 4): tickets that edit the same file start only after the earlier one
lands, so `blocked_by` holds file order as well as dependency.

| File | Tickets, in order |
|---|---|
| `README.md`, `README.en.md` | T-0085, T-0086, T-0087, T-0088, T-0091 |
| the two wxl-fork-init skill files | T-0088, T-0091 |
| `GLOSSARY.md` | T-0086, T-0087, T-0088 |
| `create-wxl/src/run.mjs`, `create-wxl/test/helpers/deps.mjs` | T-0084, T-0087 |
| `create-wxl/src/messages.mjs` | T-0085, T-0087 |
| `create-wxl/test/upstream-config.test.mjs` | T-0087, T-0088 |
| `scripts/create-translation.ts`, `tests/unit/scripts/create-translation-run.test.ts` | T-0086, T-0090 |
| the four wxl-create skill files | T-0089, T-0090 |

With at most two sessions: T-0084 with T-0085; then T-0086 alone; then T-0089 with T-0087; then T-0088,
which may also overlap T-0089.

## Rows with parts in more than one ticket

The claiming ticket closes the row; the others ship the part their behaviour needs.

| Row | Claimed by | Parts elsewhere |
|---|---|---|
| L8 | T-0084 | the import failing after the check (CW-E16), with `loadRedirects()`, in T-0087 (revision 4.1) |
| L13 | T-0084 | `create:translation` in T-0086; fork:init in T-0088 |
| F14 | T-0088 | create-wxl's copy in T-0087 |
| C2 | T-0088 | the `upstream` sentence in T-0085; create-wxl's flag in T-0087 |
| C4 | T-0088 | the `create:translation` row in T-0086 |
| C6 | T-0088 | 翻譯骨架 in T-0086; create-wxl's sentences in T-0087 |
| C10 | T-0088 | every ticket runs the audit on what it changes |
| C11 | T-0088 | the UP-E06 sentence in T-0085 |
| C12 | T-0087 | T-0085's own sentences |
| K6 | T-0089 | T-0088 runs it for the two wxl-fork-init files |
| T9 | T-0086 | its case of a folder that cannot be written into, in T-0090 (revision 4.10) |
| K1, K4 | T-0089 | one sentence of Step 8 item 4 in T-0090 (its question 5) |
| K5, C3 | T-0088 | what revision 4.11 changes, in T-0091 |

## Acceptance criteria

T-0088 and T-0089 can land in either order; the later one closes AC-15 and AC-17.

| AC | Closed by | Rows per ticket |
|---|---|---|
| AC-1 | T-0087 | T-0087: W1–W5 |
| AC-2 | T-0087 | T-0087: W7–W12, W18 |
| AC-3 | T-0087 | T-0087: W6, W13–W17 |
| AC-4 | T-0088 | T-0088: F14 |
| AC-5 | T-0087 | T-0084: L1; T-0087: L2–L5 |
| AC-6 | T-0084 | T-0084: L6–L9 |
| AC-7 | T-0088 | T-0088: F1–F5 |
| AC-8 | T-0088 | T-0088: F6–F13, F15 |
| AC-9 | T-0088 | T-0088: L10–L12, F16 |
| AC-10 | T-0088 | T-0088: H1–H8 |
| AC-11 | T-0085 | T-0085: U1–U8 |
| AC-12 | T-0086 | T-0086: T4–T7, T10–T11, T13 |
| AC-13 | T-0090 | T-0086: T1–T3, T12, T14; T-0090: T15 (revision 4.10) |
| AC-14 | T-0090 | T-0086: T8–T9; T-0090: T9's case of revision 4.10 |
| AC-15 | T-0088 | T-0089: K1–K4, K6; T-0088: K5; T-0090: one sentence under K4 |
| AC-16 | T-0088 | T-0085: C5; T-0086: C8; T-0087: C1, C12; T-0088: C2–C4, C6–C7, C9–C11 |
| AC-17 | T-0088 | T-0086: V5; T-0089: V6; T-0087: V1–V2; T-0088: V3–V4 |
| AC-18 | T-0084 | T-0084: L13 |

Revision 4.10 adds T15 and a case of T9 after T-0086 closed its rows: T-0090 closes what was added, and AC-13 and AC-14 with it. T-0088 closed AC-15;
T-0090 changes one sentence under K4 and checks that K1 and K4 still hold.

## Pending tickets looked at

| Ticket | Result |
|---|---|
| T-0041 | taken whole by T-0089 (R36, D20); stays `pending` until that merge |
| T-0040 | stays `pending` (D21): `create:translation` has its own single write and `create-challenge.ts` is not edited |
