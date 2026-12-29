---
id: T-0099
title: "An app or a flag stays inside the challenge"
epic: 0012-links-names-and-consent
status: done
blocked_by: [T-0094, T-0096]
---

## Context

A declaration's `app` and `flag` may point anywhere: `app: ../../../secret.py`, or an absolute path. Validation only looks whether the file is there, and keygen packs it into the challenge's public WASM, so a pull request could publish a file of the machine that builds it. L1 and the hook follow a link at `platform/challenge`, because they have no layout check, and validation waits for ever where `.fsignore` or the flag is a FIFO. None of the three is new; T-0094's security review and the committee's review of its pull request found them.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 12; the committee's thirteenth resolution, V4, V11 and V12 (`committee/session13/decision-13.md`, condition 7), and its twentieth (`committee/session20/decision-20.md`: TQ17–TQ24, the texts and twelve conditions). Rows: N49–N51.

## Deliverable

A challenge whose app or flag is not a regular file under its own `src/` is refused with the reason, by every tool that would read it, before it is read. Validation never reads behind a linked folder and never waits.

## Files

- One rule for both references, used by `scripts/challenge-validate.ts`, `challenge-analyze.ts` and `challenge-keygen.ts`; `.vitepress/challenge/config.ts` if the rule belongs to the declaration; `challenge-verify.ts` or `challenge-lint-staged.ts` for the folders above a challenge; their tests.
- `traceability.md` and both spec files (N45, "source files", the known limits of N33); README, if it says where an app may be.

## Acceptance criteria

- [x] AC-24: N49–N51 as `traceability.md` states (closed here)

## Notes

- First look for ranges that use such a path on purpose. Upstream's four challenges have `app: app.py` and no `flag` (2026-12-29).
- N45 is T-0094's row and says that such a file is left alone; its other half ("not looked at by D21") is T-0096's. This ticket rewrites the row. T-0094's sentence `git ignores none of its files` is then no longer too wide for such a challenge.
- For the folders above a challenge: calling `checkSourceLayout` from L1 would make today's L1 tests meet PL-E10, because their fixtures have no home page (neon, by reading).
- With git, L1 fails today at such a link with git's own words; without git it passes (opus, measured). A FIFO at `src/.fsignore` or at the flag blocks `readFileSync` on the merge base `efd25c3` too (opus, measured).
- From T-0096 (the committee's eighteenth resolution, `committee/session18/decision-18.md`, Q5a and Q5c): N51 has to cover `challenge:analyze` and `--layers L2` run by itself, which do not pass through L1 and now read `src/.fsignore`; one that is a FIFO keeps them waiting.
- From the same: one path has one spelling. On a file system that ignores letter case, `app: App.py` for `app.py` is analysed and packed twice; so is an `app` whose name holds a backslash (measured). An ordinary file `a\b.txt` is counted once and printed as `a/b.txt`, which does not exist (measured); beside a real `a/b.txt` the sets of the analysis and of keygen differ (astra, by reading).
- Shares files with T-0097: not side by side. Whichever comes second prints the other's texts escaped.

- `tests/pre-commit-sh.test.ts` has one case to rewrite (the twentieth resolution, condition 12). A commit that stages only a new link above the challenges is T-0100's (condition 11).
- For the release notes: the list in the test plan, `challenge:keygen <slug> --force` for a challenge that used a link among it.

## Stage 8

Commands in a terminal, on a throwaway clone: `challenge:validate`, `challenge:verify`, `challenge:keygen`, `pnpm build` and a real `git commit` on N49–N51, every FIFO case with a time limit; one built page of an ordinary challenge with its Browser panel open. RP0 applies (`scripts/`, `tests/`).

## Test plan (stage 5)

[`docs/reviews/test-plan-T-0099.md`](../../docs/reviews/test-plan-T-0099.md), settled on 2026-12-29 by the committee's twentieth resolution on TQ17–TQ24 ([`review/T-0099-questions.md`](../../.proj.specs/0012-links-names-and-consent/review/T-0099-questions.md)); the master session compared the texts. Measurements: [`review/measure-T-0099.md`](../../.proj.specs/0012-links-names-and-consent/review/measure-T-0099.md).

## Coverage report (stage 5)

Statement coverage was not measured. 45 mutations were tried on `2febd1a`, each listed with the case that noticed it in `.proj.specs/0012-links-names-and-consent/review/mutations-T-0099.md`; it also corrects an earlier claim that 31 were noticed. The numbers below are those of that list.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| the rule, the string (R1) | `tests/unit/scripts/source-ref.test.ts` | not measured | N49; AC-24 | red first; 1–5, 31 |
| the rule, the disk (R2, R3) | the same | not measured | N49; AC-24 | a FIFO is tested at the commands, not here (no such case may run in the test's own process); red first; 6–12, 32 |
| the two scans (R4) | `tests/challenge-utils.test.ts` | not measured | the ticket's Notes, D21 | red first; 33. Windows has no such name |
| validation (V1, V3) | `tests/challenge-validate.test.ts`, `challenge-verify-L1` | not measured | N45, N49–N51; AC-24 | red first; 13–19 |
| content analysis (A1) | `tests/challenge-analyze.test.ts` | not measured | N45, N49, N51; AC-24 | red first; 20–24, 35–37 |
| the commands: validation, analysis, L1, L2, keygen (V2, L1, K1, U1) | `tests/unit/scripts/source-ref-commands.test.ts`, `challenge-verify-L2` | not measured | N49–N51; AC-24 | red first where today does not wait; 25–30, 34, 38–45. The plan put V2 and K1 into the older files; one file runs them all with one time limit |
| the hook, real commits (H1) | `source-ref-commands`, one case of `tests/pre-commit-sh.test.ts` | not measured | N49–N51; AC-24 | red first; 46; a tracked file that became a FIFO is stopped by the hook's own `git stash` (stage 8) |
| the Windows job (P1) | `source-ref.test.ts` on windows-latest, pinned by `upstream-only-jobs.test.ts` | not measured | N49 | validation, analysis, keygen and the hook on Windows |

Not covered by any test: what the test plan lists under 「不由測試涵蓋」.

## Records

- Stage 6: `.proj.specs/0012-links-names-and-consent/review/code-review-T-0099.md`, 34 findings, each with what was done.
- Stage 7: `review/security-T-0099.md`; no defect in the new code. What keygen writes through a link is T-0101; three older ones are in `candidate-tickets.md`.
- Stage 8: `review/stage-8-T-0099.md`, with its script.

## 給使用者（zh-TW）

**現在會遇到什麼**：題目宣告裡的 `app` 和 `flag` 可以寫成題目資料夾以外的路徑。別人送來的 PR 可以藉此把建置機器上的檔案打包進公開的網站。另外，有些特殊的檔案或連結會讓檢查卡住，或讀到題目以外的地方。

**做完之後**：`app` 和 `flag` 只能是題目自己 `src/` 裡的一般檔案，否則檢查、分析與打包都會拒絕並說明原因。一般的題目不受影響。

**排程**：在 T-0096 之後、epic 結案之前。

## Comments

**2026-12-29，第 5 到第 8 階段**：test plan 由委員會第二十次會議定案。規格是第 12 版。過程中的三件事：`fork:init` 的測試在 CI 上紅過一次，因為產生器多引用了一個模組，已改掉；code review 找到「`src` 是斷掉的連結時，內容分析的說法和其他入口不同」，已修；安全審查找到 keygen 會沿著 `platform/public/` 的連結覆寫靶場外的檔案，這是以前就有的，不在 N49–N51 內，交委員會決定。

**2026-12-29，第二十一次會議之後**：照決議條件 1～8 修正（`2febd1a` 與其後的文件）；沿著連結寫出去的問題另開 T-0101。修正之後把第 8 階段的 96 次指令全部重跑，輸出相同；`pnpm build` 與頁面沒有重跑，見 `review/stage-8-T-0099.md`。

**2026-12-29**：由委員會第十三次會議決定在 epic 0012 內另開（V4 為 5：0，V11、V12 併入為 4：1），master 轉述。

### 2026-12-29 — 落地

- **合併**：[PR #147](https://github.com/BrowserLaboratory/wxl-platform/pull/147) 以 squash 合併到 `main`，commit `04129862fac3dfb73791445e4c3ad188f7b56047`，時間 2026-12-29T13:52:23Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `e7389c3`，它的 tree 與 `0412986` 的 tree 都是 `e9a3ebb911bab46b66613531a2aaad8981ab12de`（`git rev-parse e7389c3^{tree} 0412986^{tree}`）。
- **CI**：`e7389c3` 的 10 項檢查全部通過（Quality Gates 是 run 52532365444）。`test` 是 8904 通過、10 略過、0 失敗；其中 `source-ref.test.ts` 55 例略過 1 例（Windows 短檔名），依檔案系統決定跑不跑的大小寫與 NFC／NFD 案例共 10 例，全部在 Linux 執行。Windows job 的 `source-ref.test.ts` 跑 49 例、略過 6 例，沒有跑驗證、分析、keygen 與 hook 的測試。
- **master 的獨立核對**（master session 轉述）：在 `e7389c3`（macOS、APFS）跑八個相關測試檔，530 過、4 略過；`sourceRef` 對 `x\0y/../flag.txt` 回 absent；`2febd1a` 的程式 diff 逐行讀過，沒有要退回的，`2febd1a` 因此不再是沒有人看過。五種自寫的 mutation 四種變紅；第五種「keygen 用宣告的寫法開 `flag`」在 macOS 沒有變紅，和 `review/mutations-T-0099.md` 第 41 項的說明一致，沒有人在真的 Linux 上跑過這個 mutation。第 8 階段與 Windows 沒有由 master 驗證。
- **接下去的事**：T-0101（寫出去的檔案不經連結寫到靶場外）不再被擋住，和 T-0097 不同時進行。只暫存一個新的上層連結的 commit 由 T-0100 處理。候選事項與發布說明要寫的事在 `candidate-tickets.md`。
- **回顧時要帶的事**（結案用；由 master 指定）：
  - 第一次回報的「31 種 mutation 都被抓到」有五項證據不成立：變紅的是 N35，而它在做 mutation 的複本裡，不改程式也會失敗。重跑後四項有別的案例抓到，一項在 macOS 上其實會存活。之後的規則是：先確認沒有改壞時全綠，再套 mutation，並記下是哪一個案例變紅。
  - 訊息字樣先由作者擬好、送委員會定稿，十句改了七句；原因是說了工具不知道的事，或指示會誤導。
  - 安全審查與委員會各找到一批以前就有的寫入問題：安全審查找到 keygen 的模組與宣告，委員會找到範本與 `challenge:retype`。兩批合起來成為 T-0101。
- 票改為 `done`。
