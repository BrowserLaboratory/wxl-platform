---
id: T-0098
title: "wxl-fork-init asks for the cost by itself and leaves a renamed range alone"
epic: 0012-links-names-and-consent
status: todo
blocked_by: [T-0095, T-0097]
---

## Context

wxl-fork-init took "I choose English" for "I accept what that costs" in 11 of 37 runs (`.proj.specs/0011-choosing-the-primary-locale/retrospective.md:36`). In B mode it has instructions to write and delete pages without a question of their own, and that mode was never run. Sources: C-05; T-0091's items 1 to 6 and 9; T-0088's N1 to N5.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 5. This is the stage 1 input's F4. Rows: C1–C15, X-4.

## Deliverable

The teacher accepts the cost, not the agent. For a renamed range the agent says that it does not change the primary locale and where the steps are, and touches nothing for it. Every stop is passed on.

## Files

The two wxl-fork-init `SKILL.md`; `create-wxl/test/upstream-config.test.mjs` only if the sentence it pins changes; `.proj.specs/OPEN-QUESTIONS.md` (X-4: OQ-034 stays open with this epic's reason, OQ-040 closes).

## Acceptance criteria

- [ ] AC-13: C1–C15 as `traceability.md` states (closed here)
- [ ] AC-23: X-4 as `traceability.md` states (closed here)

## Notes

- May be drafted earlier; the counted runs are made on the output T-0097 leaves.
- **Behaviour that writes or deletes**: Q-write, Q-delete, Q-run. The rule, the wording and the counts are committed before the counted runs; a change of the text starts the counts again.
- Needs a signed-in `claude`: check before starting.
- Since T-0097 landed (`7ec6e1a`) the spec is at revision 15; the rows C1–C15 and X-4 and the two sections on wxl-fork-init read as they did in revision 5. The counted runs start from that commit or a later one.
- What an agent sees since T-0097: a line that comes from elsewhere (git, the YAML library, an error that was not caught) begins with `  | `, and a control or invisible formatting character in a name or a value is spelled, such as `\u202e`. The skill's text mentions neither. The openings it names (`A7:`, `A10:`, `A11:`, `failed to write …`, `failed to remove …`) are unchanged.

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): agent runs: C5, C7, C8, C9, C10, C11 and C12 at least 10 each; C6, C13, C14 and C15 at least 1 each: a wrong step there still meets Q-write or Q-run. Other branches that were not reached are listed. Rule and counts committed before the runs. Codex is not run, and the record says so

RP0 does not apply while only the skill and documents change; applies if the pinned test changes.

## Test plan (stage 5)

To be written. Rows that state a rule the spec does not have, or whose behaviour deletes or changes existing files, are marked for whoever approves them (OQ-041).

## 給使用者（zh-TW）

**老師現在會遇到什麼**：用 agent 換主語系時，它曾經把「我選英文」當成「我接受代價」（37 次裡有 11 次）。改過品牌名的靶場，也沒寫明動手前一定要問，而且那條路從來沒有實際跑過。

**做完之後**：換主語系之前會單獨問一題，列出代價，老師回答 `accept` 才繼續。改過名的靶場，agent 直接說它不做這件事、請照 README，什麼都不動。其他步驟停下時一律轉給老師決定。

**排程**：等 T-0095、T-0097 落地。要讓 agent 實際執行70 多次來驗證，是這個 epic 裡花費最多的一張；開工前要先確認 `claude` 已登入。

## Comments
