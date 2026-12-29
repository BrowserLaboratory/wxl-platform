---
id: T-0093
title: "The glossary's corpus tests run only upstream"
epic: 0012-links-names-and-consent
status: todo
blocked_by: []
---

## Context

A range named 「委託書挑戰賽」, or a page that uses one of the glossary's coined terms, fails one test of `tests/unit/site/glossary.test.ts` in its first CI run, and the message tells the teacher to edit upstream's
`GLOSSARY.md`. The rule is about upstream's own prose. Found by T-0092 (its scan, item 4) and measured there: one failed, 336 passed.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 5. This is the stage 1 input's G3. Rows: G1–G7.

## Deliverable

A teacher may use any word in the range's name and pages without a red CI run. Upstream's own CI goes on checking the glossary.

## Files

`tests/unit/site/glossary.test.ts`, `GLOSSARY.md` (the two paragraphs of G6).

## Acceptance criteria

- [ ] AC-1: G1–G7 as `traceability.md` states (closed by T-0097)

## Notes

- Uses `upstreamOnlySkipReason` and `upstreamOnlyTitle` as they are.
- G8, the whole suite in a range, is closed by T-0097, the last ticket that adds tests; run it here too for what this ticket changes.

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): the root suite in a range, in a terminal: G2, G3, G7 and G8 on a range made by `fork:init` with `--site-name` and `--primary-locale`, so that it has a `range.json`; G1 upstream. **Not covered:** a real range's CI, which would need a repository made for it

RP0 applies (`tests/`).

## Test plan (stage 5)

To be written. Rows that state a rule the spec does not have, or whose behaviour deletes or changes existing files, are marked for whoever approves them (OQ-041).

## 給使用者（zh-TW）

**老師現在會遇到什麼**：老師的靶場名稱或說明頁裡，只要用到詞彙表標為新造詞的詞（例如「委託書」「一次嘗試」），第一次 CI 就會紅，訊息還叫老師去改上游的詞彙表。這張讓那兩個檢查只在上游執行。

**做完之後**：老師取什麼名字、寫什麼字，CI 都不會因為詞彙表變紅；學生看不到差別。詞彙表的其他檢查照跑。

**排程**：不用等別的票，可以最先做。

## Comments
