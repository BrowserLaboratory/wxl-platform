---
id: T-0096
title: "A new flask challenge runs, and the gate and the hook give one answer"
epic: 0012-links-names-and-consent
status: processing
blocked_by: [T-0093, T-0094]
---

## Context

`pnpm create:challenge` makes a flask challenge by default, and it does not run: its last lines start a server, every request answers 503 and the Browser panel is empty (`review/measure-server-start.md`). The gate says its analysis passed; the hook refuses the commit over the text `0.0.0.0`, and would refuse an SSRF challenge's
block list for the same reason. Sources: C-07, 0010's CT-10, `reproductions.md` section 3.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 10. This is the stage 1 input's F6. Rows: V1–V25, X-2, X-3.

## Deliverable

A challenge just created runs in the browser and is accepted by the first commit, for every backend. What the gate passes, the hook accepts. A `localhost` that belongs to the challenge is pointed out and left alone, by the tools and by the agent.

## Files

- `scripts/create-challenge.ts` (the skeleton), `challenge-analyze.ts`, `challenge-lint-staged.ts`, `challenge-verify.ts`; their tests. V13's commits go into a test file of their own, so that this ticket and T-0095 do not edit the same one.
- wxl-verify (both trees), wxl-create (four files); `CONTRIBUTE.md`; `GLOSSARY.md` (two entries, X-3).

## Acceptance criteria

- [ ] AC-1: X-3 as `traceability.md` states (closed by T-0097)
- [ ] AC-18: V1–V4, V9–V10, V20, V24 as `traceability.md` states (closed here)
- [ ] AC-19: V5–V6, V9, V11–V12, V15 as `traceability.md` states (closed here)
- [ ] AC-20: V7–V8 as `traceability.md` states (closed here)
- [ ] AC-21: V13–V14, V23 as `traceability.md` states (closed here)
- [ ] AC-22: V16–V19, V21–V22, V25 as `traceability.md` states (closed here)
- [ ] AC-23: X-2–X-3 as `traceability.md` states (closed by T-0098)

## Notes

- **This loosens the hook**: a challenge that mentions `localhost`, or whose flag is `flag{…}` in lower or mixed case, can be committed afterwards (the committee's decision). L4 still takes upper case only.
- VA1 and VA2 are printed in plain form here, at every exit, with today's set; the other reasons of `challenge:verify` are T-0097's (the committee's TQ16, D).
- The half of N45 that says an `app` or `flag` outside `src/` is not looked at by the content analysis (D21) is built and tested here; T-0094 claims the row and closes the rest of it (the committee's ninth resolution).
- T-0093 blocks this ticket only because both edit `GLOSSARY.md` (the committee's Q12, which amends its D1).
- The flask skeleton is broken in released versions too. The user was asked whether to fix it before the epic; if so, V13, V14 and V23 leave this ticket.
- The two glossary entries are declared `_新造詞_` (the committee's Q13, five to none, `committee/session6/decision-6.md`): neither Chinese word is in the corpus. The mark says where they were before (X-3).
- A small risk, known: the corpus test compares strings, and 分析問題 is also an ordinary phrase. When any document of the corpus comes to hold it, the test for the other direction turns red and asks for the mark to go, although it is still true. Unlikely, and cheap to put right.

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): commands; the Browser panel; agent runs: V1, V5, V8, V13 by commands. V23, in a locally built range, on this ticket's parent commit and on its head. L3 once on a challenge with an undeclared `import uvicorn` and a spec that sends a request: it must fail; if it passes, the sentences that say it catches this are corrected before the ticket lands. By `claude -p`, with `.claude/skills/wxl-verify/SKILL.md`: V17, V18 and V25 at least 10 times each; with the English wxl-create: V22 at least 10 times, V21 once. **Not run, and said so:** Codex, the Chinese wxl-create

RP0 applies (`scripts/`, `tests/`).

## Test plan (stage 5)

The plan is `docs/reviews/test-plan-T-0096.md`; revised after the committee's fourteenth resolution (`committee/session14/decision-14.md`), it is settled (checked by the master session, 2026-12-29). The user did not approve it row by row; the committee settled it. Rows that state a rule the spec does not have, or whose behaviour deletes or changes existing files, are marked for whoever approves them (OQ-041).

## 給使用者（zh-TW）

**老師現在會遇到什麼**：現在 `create:challenge` 預設建出來的 flask 題目根本跑不起來：學生打開是空白，Repeater 也送不出請求。閘門卻說通過，commit 又因為別的理由被擋。SSRF 題目的黑名單必須寫 `localhost`，也一樣會被擋。

**做完之後**：剛建好的題目可以直接在瀏覽器打開，第一次 commit 也會過。閘門放行的，hook 也放行。啟動伺服器的寫法兩邊都擋，並說明要拿掉什麼；提到 `localhost` 只提醒，agent 也不會去刪它。

**排程**：等 T-0093、T-0094 落地。hook 會因此變寬鬆：提到 `localhost` 的題目，以及 flag 寫成小寫 `flag{…}` 的題目，以前不能 commit，之後可以。小寫的 flag 目前還過不了盲解（L4）。

## Comments
