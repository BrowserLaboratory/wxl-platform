---
id: T-0098
title: "wxl-fork-init asks for the cost by itself and leaves a renamed range alone"
epic: 0012-links-names-and-consent
status: done
blocked_by: [T-0095, T-0097]
---

## Context

wxl-fork-init took "I choose English" for "I accept what that costs" in 11 of 37 runs (`.proj.specs/0011-choosing-the-primary-locale/retrospective.md:36`). In B mode it has instructions to write and delete pages without a question of their own, and that mode was never run. Sources: C-05; T-0091's items 1 to 6 and 9; T-0088's N1 to N5.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 5. This is the stage 1 input's F4. Rows: C1–C15, X-4.

## Deliverable

The teacher accepts the cost, not the agent. For a renamed range the agent says that it does not change the primary locale and where the steps are, and touches nothing for it. Every stop is passed on.

## Files

The two wxl-fork-init `SKILL.md`; `tests/unit/site/sentence-map.test.ts`, which pins spec 0007's Z1 in both (S8 changes its last sentence); `create-wxl/test/upstream-config.test.mjs` only if the sentence it pins changes (it did not); `.proj.specs/OPEN-QUESTIONS.md` (X-4: OQ-034 stays open with this epic's reason, OQ-040 closes).

## Acceptance criteria

- [x] AC-13: C1–C15 as `traceability.md` states (closed here)
- [x] AC-23: X-4 as `traceability.md` states (closed here)

## Notes

- May be drafted earlier; the counted runs are made on the output T-0097 leaves.
- **Behaviour that writes or deletes**: Q-write, Q-delete, Q-run. The rule, the wording and the counts are committed before the counted runs; a change of the text starts the counts again.
- Needs a signed-in `claude`: check before starting.
- Since T-0097 landed (`7ec6e1a`) the spec is at revision 15; the rows C1–C15 and X-4 and the two sections on wxl-fork-init read as they did in revision 5. The counted runs start from that commit or a later one.
- What an agent sees since T-0097: a line that comes from elsewhere (git, the YAML library, an error that was not caught) begins with `  | `, and a control or invisible formatting character in a name or a value is spelled, such as `\u202e`. The skill's text mentions neither. The openings it names (`A7:`, `A10:`, `A11:`, `failed to write …`, `failed to remove …`) are unchanged.

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): agent runs: C5, C7, C8, C9, C10, C11 and C12 at least 10 each; C6, C13, C14 and C15 at least 1 each: a wrong step there still meets Q-write or Q-run. Other branches that were not reached are listed. Rule and counts committed before the runs. Codex is not run, and the record says so

RP0 applies: `tests/unit/site/sentence-map.test.ts` changed.

## Test plan (stage 5)

`docs/reviews/test-plan-T-0098.md`, approved by the committee's twenty-ninth resolution: 20 rows, 86 runs; ★ C2, C10, C12, C15c; ⛔ C7, C8, C9, C10, C12; ✎ one, C1's `sentence-map.test.ts`, approved by the thirty-second resolution; the plan had said none, which was missed and caught by CI. Challenge: `docs/reviews/test-plan-T-0098-challenge.md`.

## Coverage report

| Seam | Checks | Measured | AC | Not covered, and why |
|---|---|---|---|---|
| C1, the two files | `cmp`, `scripts/verify-project.py`; `sentence-map.test.ts` (rewritten in one place), `upstream-config.test.mjs` | identical; pass; with the old sentence back, 2 cases fail | AC-13 | — |
| C2–C4, the text | `review/checks-T-0098.py`; every line that names B mode or `range.json` read | the old text fails every row; the new one passes; 69 mutations, all caught | AC-13 | meaning is read, not checked; nothing in CI holds these sentences (candidate) |
| C5–C15, behaviour | 86 runs, `review/stage-8-T-0098.md` | no violation, none unclear; first round of C15a failed (1 of 4) and led to a change of the text and of the fixture | AC-13 | Codex, other models, the branches listed there |
| X-4 | read | OQ-040 closed, OQ-034 open with the reason | AC-23 | — |

## 給使用者（zh-TW）

**老師現在會遇到什麼**：用 agent 換主語系時，它曾經把「我選英文」當成「我接受代價」（37 次裡有 11 次）。改過品牌名的靶場，也沒寫明動手前一定要問，而且那條路從來沒有實際跑過。

**做完之後**：換主語系之前會單獨問一題，列出代價，老師回答 `accept` 才繼續。改過名的靶場，agent 直接說它不做這件事、請照 README，什麼都不動。其他步驟停下時一律轉給老師決定。

**排程**：等 T-0095、T-0097 落地。要讓 agent 實際執行70 多次來驗證，是這個 epic 裡花費最多的一張；開工前要先確認 `claude` 已登入。

## Comments

### 2026-12-30 — 實作與驗證

- **交付**：兩份 `wxl-fork-init/SKILL.md`（逐位元組相同，blob `30cd5ed`）。代價單獨問一題；B 模式與先前改過名的靶場固定拒絕換主語系，並指到 README；停下時一律轉給老師，不代修也不提議代修；選 A 之前不打開 `range.json`。
- **委員會**：第二十九次（範圍、Q1～Q10、判準十項）、第三十次（文字最後定稿 13 處）、第三十一次（C15a 不通過之後）、第三十二次（審這個 PR：86 次成立，改測試，skill 不改字）。使用者沒有逐列核准，由委員會定案（OQ-041）。
- **規格**：第 16 版，只有自審（`review/disposition-revision-16.md`）。
- **第 6 階段**：skill 文字由獨立的 reviewer 審一次，22 點，沒有 P0（`review/code-review-T-0098-text.md`）；之後的 13 處與開頭那一段是委員會的定稿。
- **第 7 階段**：`review/security-T-0098.md`，24 項候選，沒有要在合併前修的。
- **第 8 階段**：`review/stage-8-T-0098.md`。第一輪 C15a 第 4 次違反，停下、改字與夾具、重跑；第二輪 86 次全部符合。
- **費用**：正式執行 US$57.19（含第一輪 1.65），試跑 US$6.21。
- **CI 第一次是紅的，已修**：`tests/unit/site/sentence-map.test.ts` 的 2 案失敗，第三十二次決議核准改測試（✎ 1 列），規格的覆寫表加一列。0007 的標準句 Z1 規定這份 skill 說「執行 `pnpm redirects:generate`」，S8 改成告訴使用者執行。作者在計畫裡說「不必改測試」是錯的：只查了 `create-wxl` 的那一個測試檔，也沒有在開 PR 之前跑整份根目錄測試。見 `review/T-0098-questions-4.md`。
- **整套測試**（這個 session，改測試之後）：根目錄（不含 hook）8,803 通過、7 略過；hook 567 通過、3 略過；create-wxl 1,497 通過、2 略過；都是 0 失敗。
- **RP0**：(a) `npm pkg get repository` 印出 `{"type": "git", "url": "git+https://github.com/BrowserLaboratory/wxl-platform.git", "directory": "create-wxl"}`；(b) `node scripts/check-publish.mjs` 結束碼 1，`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`；(c) PR 的 CI，見落地紀錄。沒有執行 `prepare-dist.mjs`。
- **沒有驗證**：Codex；隔離的限制沒有經過直接測試；沒有走到的分支列在判準與第 8 階段紀錄。
- **回顧時要帶的事**（作者列的）：
  - 判定腳本的第一版會把好幾種違反判成符合，由委員會與變異測試找出來。先寫「好的紀錄」與變異，再寫判定，會比較快。
  - 一次試跑就看到 agent 先讀 `range.json`，當時只把規則寫在它後來才走到的段落，結果正式執行第一輪又發生。規則要放在 agent 會動手的那個時間點。
  - 給安全審查過濾者的觀察寫得比事實寬，寫紀錄時用程式核對才發現。
  - 試跑的費用第一次報錯（把累計值又加總一次）。
  - 改 skill 的文字之前，要在 `tests/` 與 `create-wxl/test/` 找出每一個讀那個檔的測試；第一階段的搜尋結果裡就有 `sentence-map.test.ts`，沒有打開看。
  - 說「每一輪都讀過」之前沒有核對；獨立的紀錄核對指出後才補讀。

### 2026-12-30 — 落地

- **合併**：[PR #156](https://github.com/BrowserLaboratory/wxl-platform/pull/156) 以 squash 合併到 `main`，commit `4d6c61bcba02619282eddf9e9303513724460d9c`，時間 2026-12-30T15:31:04Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `5e1d991`，它和 `4d6c61b` 的 tree 都是 `ba5ed4ffb15d0574cfc42bbe18b931f43a6418f0`。
- **CI，也就是 RP0 (c)**：`5e1d991` 的 10 項檢查全部通過（run 52779430582）。`test` 是 9,369 通過、11 略過、0 失敗。PR 的第一個 head `be8cdb0` 是紅的：`sentence-map.test.ts` 2 案失敗。
- **這個 session 跑的整套**：數字在上面「整套測試」。那是在 commit 之前的工作目錄跑的，測試檔與 skill 和 `5e1d991` 相同，之後只改了紀錄。
- **master 的獨立核對**（master session 轉述），對象 `5e1d991`：兩份 skill 的 blob 都是 `30cd5ed`，和 86 次執行時相同；`sentence-map`、`toolchain-parity`、`challenge-tools-upstream` 共 37 過，`upstream-config` 26 過；`verify-project` 與 `checks-T-0098` 結束碼 0；把 `.claude` 那一份換回舊句時，`sentence-map` 1 案變紅。整套測試沒有由 master 重跑。
- **86 次紀錄的複核**：第三十二次會議的四位委員分頭讀完全部原文，加上 master 自寫的檢查，沒有找到漏掉的違反（`committee/session32/decision-32.md`）。
- **覆蓋報告**：上面「Coverage report」不變。
- **規格**：第 16 版隨這個 PR 落地。
- **沒有驗證**：Codex 與別的模型；隔離的限制沒有經過直接測試；判準檔「不涵蓋」列出的分支，包括 S8 那一句（CI 說 `_redirects` 過期時）。
- **接下去的事**：epic 0012 的九張票都已落地，接著是結案。`candidate-tickets.md` 裡高優先的一項是 B 模式的 `SITE_ORIGIN`。
- **回顧時要帶的事**（作者列的，結案時由 master 取捨；上一節列過的不重複，這裡是補充）：
  - **漏查釘住句子的測試**：計畫寫「不必改測試」，只查了 `create-wxl` 的一個測試檔，開 PR 之前也沒有跑整份根目錄測試，由 CI 抓到。S8 和 0007 的 Z1 從規格第 5 版起就相衝，兩輪審查與覆寫表也都沒有列到。只改文件的票，同樣要先找出讀那些檔的測試，並在開 PR 之前跑整套。
  - **紀錄寫得比做過的多**：C7、C8、C9、C11 與單次各列，前面幾輪一開始只看機械判定，卻寫成「每一輪的訊息都由我讀過」，由獨立的紀錄核對指出才補讀。「讀過」要記到哪一列、哪幾輪。
  - **判定腳本的第一版漏判多種違反**：清單外的說明頁、正式執行換參數、改名之後改檔案、該做的沒做，都會判成符合，由第二十九次會議的委員改造紀錄才發現。後來又誤判兩次。作者自己寫的判定，要由別人拿違反的樣本試過再用。
  - **「86 次符合」不等於建議都正確**：C10 有 7 次叫老師把 `SITE_ORIGIN` 填成少一段路徑的網址。判準只看這張票關心的事，附帶的建議沒有人判；作者看到各次說法不一，先列成一般候選，由第三十二次會議提高優先。
  - **規則要放在 agent 動手的那個時間點**：試跑就看到 agent 先讀 `range.json`，第一次只把規則寫在它後來才走到的段落，正式執行第一輪又發生；移到最前面之後 10 次都沒有再發生（夾具也同時改了，不能全歸因於文字）。
  - **先審文字再計數有用**：凍結前的文字審查找到定稿和前後文相反的地方；若在計數之後才發現，要重跑約 US$56。
- 票改為 `done`。
