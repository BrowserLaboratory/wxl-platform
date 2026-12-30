# 第二十六次決議：T-0097 的量測、Q1～Q7 與 test plan

日期：2026-12-30。對象：`fa97546`。委員：主席、opus、astra、sol、neon，五位都有回覆，一輪。主席的模型是 Opus 5.6，可能和 opus 相同，兩票的獨立性較弱。沒有第二輪：七題的方向都一致，下面兩個分歧都是 4：1。

## 計票

| 題 | 決議 | 票 |
|---|---|---|
| **Q1** HK4 的壞檔名 | **C**：逐條解碼、只啟動一次 Node；解不開的那一條用 `LC_ALL=C printf '%q'` 加上 ` (bash-quoted; paste it whole into bash or zsh)`。Node 不能執行時維持定稿的 `A path under platform/` | C 5：0。opus 另主張連 Node 不能執行時也改用 `%q`（1：4，不採：那一句已定稿，改它要動四處規格） |
| **Q2** 只印 `message` 的地方 | **A，改做法**：產生器只標明「是不是我們寫的」，`message` 與原因保留原文；形式由印的地方決定：接在工具的字後面用 `relayedText`，另起一行用 `relayedLines`，CW-E16 維持整段 quoted。不加堆疊 | 5：0（四位委員各自指出原做法會讓 create-wxl 跳脫兩次；opus 實測） |
| **Q3** `reason` 與 JSON | **A**，修正例外的說法（條件 3） | 5：0 |
| **Q4** 清單的差異 | **Z1～Z8 納入，Z9、Z10 寫明不含**，加上條件 4 | 5：0。Z9 裡「`create:challenge` 轉印的那一份」sol 主張仍屬 X2、要在這張票處理（1：4，不採，見說明） |
| **Q5** 沒接住的錯誤 | **A** | 5：0 |
| **Q6** 順便發現的兩件事 | 照建議，列候選 | 5：0 |
| **Q7** 拆票 | **A，不拆**，切點不變 | 5：0 |

**test plan**：★ 8 列與 ✎ 7 列**核准**，連同下面的條件；委員會核准即算數（OQ-041）。三十六列都屬於這張票。

## 條件（寫進 test plan 第 2 版與規格第 15 版後就能實作，不必再送審）

1. **Q1 → E-1、E-2、E-3**
   - E-1：壞路徑在最後、連續兩條壞路徑，也要逐條對應；合法的空路徑結束碼 0。`$( )` 會吃掉結尾的空行。
   - E-2：每個迴圈結束就印，在下一步 git 之前。補：第二個迴圈先有 `not put back`、之後 `cp` 失敗：已收集的有印、W9 有印、**stash entry 還在**、結束碼不是 0；第一個迴圈收集之後 `git restore` 失敗時也有印；**一條 HK4 都沒有時**檔案照樣放回、entry 刪掉。最後一例在 bash 3.2 一定要跑：`set -u` 之下展開空陣列會中斷善後（主席重測成立）。
   - 不可以為了印出來而把 `|| return 1` 改成 `|| break`：迴圈的結束碼會變成 0（主席重測成立），hook 會以為還原成功而刪掉 entry。
   - E-3：期望值改成 `%q` 的寫法；組字的那一段另有不經檔案系統的案例，macOS 也會跑。
2. **Q2 → B1 或 B3、C3、D7、D8、D9、D15**
   - 用什麼判斷「我們寫的」由作者選，但動態 import 與打包後都要認得，而且 `fork-init.ts` 不新增靜態 import。產生器模組載入失敗也要能印。
   - 同一個多行的外來錯誤（內容第一行寫成 `[pre-commit] ✓ demo`、含 U+202E）分別經過：A11（第一行沒有標記）、W1、`create:translation` 的版面檢查（接在 `Error: ` 後）與產生器訊息（另起一行，每行都有標記）、產生器自己的 `catch`、CW-E16（只跳脫一次、沒有標記，中英各一）。我們自己的多行錯誤逐位元組不變。
   - 結束碼照今天：W1 與 `create:translation` 的產生器失敗是 2，其餘是 1。
   - `--staged` 不經過那兩個函式，也要有案例：stderr 有標記、stdout 沒有部分內容、結束碼 1。stdout 的 `_redirects` 是檔案內容，不套終端機的形式。
   - D15 寫明例外的範圍：只限產生器 `try` 以內的錯誤只印訊息；引數錯誤在 `try` 外面，照 X22。
3. **Q3 → D12、D13**
   - 「沒有標記」改成「gate 自己不加標記，也不刪除原文裡已有的標記或代碼」。補一例：keygen 的 stderr 已有標記與代碼。
   - 例外照實寫：組句子時已寫成代碼的值（AF、IR、PL-E05／E06、這張票起的 `got:` 等），以及子行程自己印出的代碼與標記。問題檔寫的「T-0099 之後就是如此」對 `got: <backend>` 不成立（`config.ts:80` 現在是原值），改掉。
   - 內部欄位只放在 `LayerOutcome`，不放進 `perAgent`、`aggregate`（`formatJson` 會整個照抄）。D13 對每一層與這兩個巢狀物件比對完整的鍵，多 agent 的 `flag` 與 `reason` 讀回原值。
   - D4、D12：`App file not found` 的檔名含 LF 時印成 `\n`，不折成轉送的行；同一次有 YAML 的多行錯誤時，那幾行仍有標記。
4. **Q4 → 盤點**
   - 已在既有出口裡、但 test plan 沒點名的，補進 D9、D10、D14：`wasm-opt failed (…)`、`Template WASM not found`、`Challenge not found`、`platform/public not found`、`WXL_VERIFY_KEEP_ARTEFACTS=1` 那一行。
   - 「Not covered」加：`wasm-tools` 自己印的行（直接印的與經 `create:challenge` 轉印的都寫明）；`create-wxl/scripts/` 的發布工具；git 直接印到終端機的 stderr；瀏覽器端的 `console`，含 LW1 兩處（`HomeContent.vue:35`、`ChallengeList.vue:63`，建置時可能印到終端機，沒有量）；skill 附的工具。`wasm-tools` 與 LW1 同時列候選。
   - X12 補清理失敗的系統訊息；X2 的 W1 寫明自己的與外來的錯誤形式不同。
5. **寫進檔案的值不可以變成代碼 → D7、D10、D11、B 組**：`create:challenge` 的 `--title`、`--flag`；`challenge:retype` 的 `--category`、`--tags`；keygen 的 `wasmModule`；create-wxl 的網站名稱。畫面是代碼，檔案是原字元。這是委員認為最嚴重的一種寫錯方式，現在的 C4 只守 `fork:init`。
6. **工具自己的多行訊息維持多行 → C2、D11、D12**：`challenge:retype` 一次拒絕多條路徑、`fork:init` 的 FA0、`challenge:verify --help`。`source_visible` 與 `source_files` 含 `"` 與 U+202E 時只跳脫一次。
7. **指回自己的值**：共用函式交回 `undefined` 的每個呼叫端都照今天丟錯，不印 `undefined`（`challenge-validate.ts:410`、`challenge-numbers.ts:214`、`config.ts:105`、`challenge-keygen.ts:569`）。今天的行為先量再寫期望值。
8. **commit 順序**
   - Q2 的分類放進第 1 組；D9、D16 移到第 3 組之前，切點才能自己成立。CW-E16 的案例和分類同一個 commit。
   - E-1 的 ✎ 分開：BOM 那一例隨第 1 組，不是 UTF-8 的兩例隨逐條解碼。
   - F3 的基準固定是 `d179364`。

## 說明

- **Z9 的少數意見**：成功的 keygen 輸出裡，`create:challenge` 分不出哪幾行是 `wasm-tools` 印的；要分開只能改 keygen 去接住它，那是 Q6 第 2 件，會改變 keygen 直接執行時的輸出。內容是工具的說明與暫存路徑，不含題目的值（作者讀碼）。所以寫明不保護並列候選。sol 指出的是事實，「Not covered」要連轉印的那一份一起寫。
- **範圍**：條件都是這張票已有的列的邊界或寫錯時的保護，沒有新增出口（Z7、Z8 除外）或新的訊息字樣。neon 提到的低風險案例沒有逐一列為條件，作者可以在同一列順手涵蓋。
- **實測與推論**：opus 實測 Q1 的 bash 片段（不是完整的 hook）、Q2 的結束碼、原因、打包與跳脫兩次。主席重測了 `break` 的結束碼與 bash 3.2 的空陣列。其餘是讀碼；作者採用前先在自己的環境確認，不成立就回報，不要照寫。
- **做不完時**：第 3 組結束時評估；若剩下的做不完，停下回報，不自行拆。清單外的既有測試變紅，也先回報再改。
