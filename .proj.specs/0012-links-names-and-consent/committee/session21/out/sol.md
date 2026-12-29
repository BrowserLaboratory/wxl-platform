| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| W1 | **epic 0012 另開票，結案前完成** | 既有的中度問題已在合併基準實測：keygen 寫入 `runtime.wasm` 時會沿連結覆寫靶場外檔案。 | `scripts/challenge-keygen.ts:766–785`；`review/security-T-0099.md:9` |
| L1 | **接受，但修正規格文字** | hook 的 `git stash` 先擋下 commit；實際訊息並非 IR1。 | `scripts/pre-commit.sh:758–760`；`review/stage-8-T-0099.md:16–18` |
| L2 | **接受** | mode 000 仍以錯誤結束，未放行檔案；診斷品質維持既有缺口。 | `scripts/challenge-utils.ts:281–290`；`scripts/challenge-validate.ts:420–422` |
| L3 | **epic 0012 另開票** | 單跑 `docs:build` 會直接讀宣告，FIFO 仍可能使它等待。 | `package.json:20`；`.vitepress/challenge/declaration.ts:63–67` |
| L4 | **在這個 PR 修** | 未讀到 FIFO 內容，卻斷言宣告「沒有 `number`」。 | `scripts/challenge-numbers.ts:76–85,190–194`；`tests/unit/scripts/source-ref-commands.test.ts:211–220` |
| L5 | **接受** | 化簡後確有檔名，符合第二十次決議的 AF3 界線。 | `decision-20.md:9,28`；`scripts/challenge-utils.ts:191–195` |
| L6 | **接受** | 決議限定磁碟名稱用於開檔、去重及交給 git；補句只容許文字與標籤保留宣告寫法。hook 不輸出通過項，未見同一錯誤在 gate 與 hook 出現不同字樣。 | `decision-20.md:10`；`traceability.md:236`；`scripts/challenge-lint-staged.ts:144–157` |

**W1 寫入點補查：**keygen 的樣板輸出在備援 `copyFileSync` 路徑也未檢查連結；保留名稱題目的 `challenge.yaml` 寫回另有連結風險，兩者應納入新票（讀碼推論；`scripts/challenge-keygen.ts:408–445,588–595,778–785`、`.vitepress/source-layout.ts:13–20`）。`create:challenge` 會接著呼叫 keygen（`scripts/create-challenge.ts:426–430`）。`generate-redirects`、`create:translation`、`fork:init` 的直接寫入未找到同型的穩定連結缺口（`scripts/generate-redirects.ts:420–427,487–493`；`scripts/create-translation.ts:209–216`；`scripts/fork-init.ts:1370–1381,2060–2083`）。

**R1**
- **中｜`scripts/challenge-analyze.ts:235–240,268–305`：**直接呼叫 `analyzeChallenge()` 只判 `app`、未判 `flag`，且 `app` 被拒後仍掃描；掃描會跟隨連結並讀取檔案（`scripts/challenge-utils.ts:75–101`）。這違反 D21 與 A1 的直接呼叫要求（`traceability.md:68`；`docs/reviews/test-plan-T-0099.md:49`）。指令入口目前會先驗證。其餘指定的字樣、G12 順序、三入口共用規則、`[skip]` 前判斷及條件 1～9，未發現問題。

**R2**
- **中｜同 R1、W1：**兩者均是 TB1 競態以外的穩定連結讀寫問題；處置分別為本 PR 修與 epic 新票。
- **低｜`traceability.md:504`：**N51 對 hook 的 IR1 承諾未列 L1 的已追蹤 FIFO 例外；實測先由 `git stash` 擋下（`review/stage-8-T-0099.md:16–18`）。L4 的不確定訊息亦如表中所列。

**R3**
- **中｜`review/code-review-T-0099.md:3,49`：**審查快照 `f68500d` 與重排後 `722437f` 的程式、測試相同；其後 `b887ba4` 重構三個入口並補測，未再獨立審查。審查紀錄 commit `756f32f` 之後的 `67df4c1`、`5b1eb19` 只改文件。讀取差異未見須退回的確定 regression，仍須補增量獨立審查。

**R4**
- **高｜`scripts/challenge-utils.ts:75–101`：**若 mutation 保留正確顯示路徑、卻把反斜線當分隔符重算實際開檔路徑，現有案例只比顯示路徑，可能漏掉讀取排除檔或 `src/` 外檔案（推論；`tests/challenge-utils.test.ts:215–224`）。
- **高｜`scripts/challenge-utils.ts:204–240`：**若 mutation 在 NFC／NFD 別名符合時略過連結檢查，現有 Unicode 一般檔案例與連結案例沒有交叉測這種情況（推論；`tests/unit/scripts/source-ref.test.ts:105–127,213–244`）。這兩項未實際執行 mutation；「31 種皆抓到」只證明已試的項目，紀錄沒有逐項清單（`T-0099-app-and-flag-stay-inside.md:49–51`）。

**PR #147 在本 PR 修正 R1、L4 與 N51 文字、補上 R4 的交叉斷言並完成增量獨立審查後可以合併；W1 與 L3 須另開票，在 epic 0012 結案前完成。**