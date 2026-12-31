---
id: T-0104
title: A flag the hook accepts also passes the later checks
epic: maintenance
status: processing
blocked_by: []
---

## Context

Since epic 0012 a challenge whose flag is written `flag{…}` or `Ctf{…}` can be committed: `FLAG_VALUE_SHAPE`
(`scripts/challenge-source-display.ts:51`) is the only rule on a flag's format (spec 0012, D21). Two later steps still have a rule of their own, and three things beside
them keep the author from seeing why a check failed. Line numbers are those of `89c63b2`.

| Candidate | What the author meets | Where | Checked how |
|---|---|---|---|
| C-12 | the blind solve (L4) finds the flag and still fails | `scripts/challenge-verify-blind.ts:57`, `:230`; the prompt shows the same pattern (`:77`) | measured, M6 of `measure-close-out.md` |
| C-13 | the exploit spec that wxl-create writes fails at L3 | `.claude/skills/wxl-create/SKILL.md:175`, its Chinese version, the Codex copies | read |
| C-14 | the blind solve reads `src/flag.txt`, whatever the declaration's `flag` says | `scripts/wxl-solver/extract-flag.ts:81-85` | read |
| C-15 | L3 says `see stdout`, and stdout is not printed | `scripts/challenge-verify.ts:373-384` | read |
| C-16 | nothing; L2's test looks at the commands' names only, not at the challenge and the module | `tests/unit/scripts/challenge-verify-L2.test.ts` | read |

They are C-12 to C-16 of `.proj.specs/0012-links-names-and-consent/candidate-tickets.md`. The user chose on 2026-12-31 to have them before the next release
(relayed by the master session: 「都照建議」).

No rule changes: D21 already names the one rule. Spec 0012's V7 and its "Other notes" describe today's L4 and call it a candidate; when
this lands, this ticket is what supersedes those two sentences.

## Maintenance plan (the requirement)

- M1: L4 judges a flag's format by `FLAG_VALUE_SHAPE`. A pattern that a caller passes (`flagRegex`) works as today. The prompt tells the solver the same rule.
- M2: the exploit spec that wxl-create writes has no pattern of its own: it compares the response with the trimmed content of the declared flag file, so it
  takes whatever `FLAG_VALUE_SHAPE` takes. The template reaches the challenge. (Changed on 2026-12-31, `docs/reviews/T-0104-committee-1.md`, Q1 and Q2.)
- M3: the blind solve takes its canonical answer from the file the declaration names, by the same function as the other tools (N49).
- M4: when Playwright fails, L3's reason or output shows Playwright's own words from stdout, as relayed text; `--json` stays one JSON document.
- M5: L2's test fails when keygen is started for another challenge or `wasm-tools validate` is given another module.
- M6: a challenge with an upper-case flag gives the same result as today at every layer. A flag that holds a blank already fails at L1.
  Exceptions: L4 reads the declared flag file (B5) and trims its content (B9), and the rows marked ⛔.

## Deliverable

A challenge with a lower-case flag goes from `create:challenge` to a blind solve without failing for its letters.

## Acceptance criteria

- [ ] M1
- [ ] M2
- [ ] M3
- [ ] M4
- [ ] M5
- [ ] M6

## Files

`scripts/challenge-verify-blind.ts`, `scripts/wxl-solver/extract-flag.ts`, `scripts/challenge-verify.ts`, the wxl-create skill files in both trees, and their tests. Before the plan is
settled, search `tests/` for what reads the skill files; `challenge-retype-spec-sync.test.ts` and `terminal-output.test.ts` name the pattern today. Shares no file with T-0102 and T-0103.

## Stage 8

- **Surface** (ADR-0010): commands in a terminal on a throwaway clone, L3 with a real Playwright run, passing and failing. For the skill, an agent makes one lower-case challenge and its
  exploit spec, once: no step that writes without asking changes, so the ten runs of ADR-0010 are not needed.
- L4 needs a real blind solve; when none is run, the record says so.
- **RP0 (a)–(c) apply**.

## Test plan

Settled at stage 5. No row is expected to stop what succeeds today, or to delete or change a teacher's files; one that does goes to the user first (OQ-041).

## Out of scope

- Whether a page or a declaration holds the flag (OQ-034).

## 給使用者（zh-TW）

**老師現在會遇到什麼**：flag 寫成小寫的 `flag{…}` 時，commit 會過，但後面兩關會失敗：用 agent 寫的解題測試，以及盲解。flag 放在 `flag.txt` 以外的檔名時，盲解也會說找不到答案。解題測試失敗時，訊息只叫你去看輸出，輸出卻沒有印出來。

**做完之後**：flag 不會再因為寫成小寫，卡在解題測試或盲解；盲解會讀題目宣告的 flag 檔；解題測試失敗時會印出輸出，太長時省略中間。flag 檔前後的空白和換行，盲解不再計較，所以有些以前失敗的題目會通過。另外有幾種少見的寫法，單獨跑盲解時以前會過、以後不會過（列在 test plan）。學生看不到差別。

**排程**：排在下一次發布之前，不用等別的票，可以和 T-0102 同時做。

## Comments

### 2026-12-31 — 開票

候選票 3 整張建成維護票：flag 的格式只有一條規則，這是 0012 已經定的（D21），這張只是讓後面幾關照著做。
