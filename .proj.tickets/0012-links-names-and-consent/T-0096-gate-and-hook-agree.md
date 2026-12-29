---
id: T-0096
title: "A new flask challenge runs, and the gate and the hook give one answer"
epic: 0012-links-names-and-consent
status: done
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
- [x] AC-18: V1–V4, V9–V10, V20, V24 as `traceability.md` states (closed here)
- [x] AC-19: V5–V6, V9, V11–V12, V15 as `traceability.md` states (closed here)
- [x] AC-20: V7–V8 as `traceability.md` states (closed here)
- [x] AC-21: V13–V14, V23 as `traceability.md` states (closed here)
- [x] AC-22: V16–V19, V21–V22, V25 as `traceability.md` states (closed here)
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

## Coverage report (stage 5)

No coverage tool measures these scripts (`@vitest/coverage-v8` is not a dependency): **not measured**. In its place: the first case of every group was seen red, and 28 mutations were run in throwaway clones; 26 were caught at once, the other two after a case was added for each.

| Seam | Tests | Measured coverage | Rows, AC | Evidence that the tests can fail | Uncovered, and why |
|---|---|---|---|---|---|
| content analysis (A1–A7, A9) | `challenge-analyze` | not measured | V1–V8, V20, V24, N45's half; AC-6, AC-18–AC-20 | red; 17 mutations | an app whose name differs from the file's only in letter case, or holds a backslash, counts twice, as keygen packs it twice |
| `challenge:analyze` (A8) | `challenge-analyze`, the command on a fixture tree | not measured | V12; AC-19 | red; mutation: names not escaped | — |
| L2, `formatHuman`, `formatJson` (G1–G3) | `challenge-verify-L2`, `-L1`, `-json` | not measured | V1, V2, V5–V8, V11; AC-18–AC-20 | red; 4 mutations, among them "looks at the prefix and not at the layer" | the other reasons' escapes: T-0097 |
| the hook's lint (H1) | `challenge-lint-staged`, function and command | not measured | V1, V2, V5–V8; AC-18–AC-20 | red; 3 mutations | — |
| both sides, real commits (H2, H3) | `gate-hook-agree` | not measured | V9, V10; AC-18, AC-19 | mutation: a problem that does not stop the commit | Windows |
| skeletons, real commits (C1, C2) | `create-challenge`, `create-commit` | not measured | V13, V14; AC-21 | red (C1); mutation: the old skeleton back | the real keygen: stage 8. Windows |
| upstream's content, in upstream and in a range (U1, S1, R1) | `challenge-tools-upstream`, `challenge-tools-range` | not measured | V15, V16, V19; AC-19, AC-22 | S1 red; mutation: a skill read outside a case | whether an agent follows the words: stage 8 |
| glossary (D1) | `glossary` | not measured | X-3; AC-1, AC-23 | mutation: one declaration taken out | — |
| X-2 | none | — | X-2; AC-23 | — | read against the row at stage 6 |

**Windows**: CI's Windows job runs none of these files, so nothing here is verified there.

Whole root suite on `e5618fb`, before the review's fixes: 166 files, 8434 passed, 2 skipped (macOS). Later heads: CI, in the Comments.

## Records

- Stage 6: `.proj.specs/0012-links-names-and-consent/review/code-review-T-0096.md`, no high finding; what was fixed and what was not is at its end.
- Stage 7: `review/security-T-0096.md`, nothing to fix before the merge.
- Stage 8: `review/stage-8-T-0096.md`; rules committed before the first run: `review/stage-8-T-0096-rules.md`.

## 給使用者（zh-TW）

**老師現在會遇到什麼**：現在 `create:challenge` 預設建出來的 flask 題目根本跑不起來：學生打開是空白，Repeater 也送不出請求。閘門卻說通過，commit 又因為別的理由被擋。SSRF 題目的黑名單必須寫 `localhost`，也一樣會被擋。

**做完之後**：剛建好的題目可以直接在瀏覽器打開，第一次 commit 也會過。閘門放行的，hook 也放行。啟動伺服器的寫法兩邊都擋，並說明要拿掉什麼；提到 `localhost` 只提醒，agent 也不會去刪它。

**排程**：等 T-0093、T-0094 落地。hook 會因此變寬鬆：提到 `localhost` 的題目，以及 flag 寫成小寫 `flag{…}` 的題目，以前不能 commit，之後可以。小寫的 flag 目前還過不了盲解（L4）。

## Comments

### 2026-12-29 — 第 5 到第 8 階段

- 階段 1 的計畫由委員會第十四次會議決定，master 核對後定案；使用者沒有逐列核准。
- 第 6 階段沒有高嚴重度的發現；修了讀不了的檔案會讓檢查中斷、wxl-verify 重跑後的說明等。第 7 階段沒有合併前要修的。
- 第 8 階段更正了規格的 V23，也因 V25 第一輪不通過而改了 wxl-verify 的文字，用到它的各列整組重跑後通過。
- AC-1、AC-23 由 T-0097、T-0098 收尾，這張票的部分（X-2、X-3）已完成。N45 的後半（AC-6）也已完成並有測試。
- 規格第 10 版的版號和 T-0095 的分支相同；後合併的那一張要改成第 11 版（master 通知）。

### 2026-12-29 — 第十八次會議

- PR 的五項待決事項都有決議（`committee/session18/decision-18.md`）。wxl-create 加上兩條規則，V22 與 V21 依變嚴的判準重跑，都符合。
- 委員指出的六個 mutation，五個在這裡重現為存活，另一個的替換處不同；各補了測試。新增與補上的 12 個 mutation 都會被抓到。
- `.fsignore` 是 FIFO、`app` 路徑的同一性，交給 T-0099。
- test plan 的標記列由委員會定案，使用者沒有逐列核准；這一題由 master 交給使用者。

### 2026-12-29 — 落地

- **合併**：[PR #143](https://github.com/BrowserLaboratory/wxl-platform/pull/143) 以 squash 合併到 `main`，commit `68b79e5830e8c7632919e3076bbdcf706573bdff`，時間 2026-12-29T11:01:48Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `a415f90f5692a66a5a2dad0f8d40f9a8a6a1d56a`，它的 tree 與 `68b79e5` 的 tree 都是 `e6d653b8504e9b041770a93c2ea671a8c1708016`（`git rev-parse a415f90^{tree} 68b79e5^{tree}`）。
- **CI，也是 RP0 (c)**：`a415f90` 的 10 項檢查全部通過（Quality Gates 是 run 52498421436）。`test` 是 166 個檔案、8434 通過、9 略過、0 失敗。Windows job 不含這張票的測試檔。合併後 `main` 的那次 CI（run 52506507540）寫這段時還在跑。
- **master 的獨立核對**（master session 轉述）：在 `a415f90` 跑十個相關測試檔，289 個通過；十二種自寫的 mutation 全部變紅。瀏覽器與 agent 執行沒有重跑。
- **test plan 的核准方式，使用者的答覆**（由 master session 轉述）。問題：「epic 0012 的 test plan 裡，新規則列與改寫既有測試的列由委員會核准、只給你列號與數量，這樣可以嗎，還是要逐列給你看過才算數？」使用者 2026-12-29 的原話：「委員會核准即可」。也記在 OQ-041。
- **AC-1、AC-23 保持未勾**：這張票的部分（X-2、X-3）已完成，同一條的其他列由 T-0097、T-0098 收尾。N45 的後半（AC-6）已完成。
- **接下去的事**：T-0097 與 T-0099 不再被這張票擋住；T-0099 接手 `.fsignore` 是 FIFO、`app` 路徑的同一性兩項。候選事項與發布說明要寫的事在 `candidate-tickets.md`。
- 票改為 `done`。
