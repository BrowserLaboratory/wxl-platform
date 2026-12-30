**證據縮寫**：T＝[traceability.md](.proj.specs/0012-links-names-and-consent/traceability.md)、M＝[量測](.proj.specs/0012-links-names-and-consent/review/measure-T-0097.md)、Q＝[問題](.proj.specs/0012-links-names-and-consent/review/T-0097-questions.md)、P＝[test plan](docs/reviews/test-plan-T-0097.md)；`T:92` 表示該檔第 92 行。

## 表一：Q1～Q7

| 題 | 票 | 理由 | 證據 |
|---|---|---|---|
| Q1 | **C** | HK4 的「沒有放回去」或「沒有動」若只剩固定文字，老師無法辨認要檢查哪個檔案。逐條解碼仍可只啟動一次 Node；失敗的那條沿用 R10 已定的 `%q` 寫法。 | T:92,291；M:68–76。識別檔案的必要性為**推論**。 |
| Q2 | **A，修正做法** | 在產生器出口**標示錯誤來源、保留原始原因**，到實際印出處才依 own、relayed 或 quoted 排版一次。若先改寫 `.message`，打包後 create-wxl 的 CW-E16 會再用 `jsonValue` 跳脫；動態載入失敗也到不了產生器出口。 | [generate-redirects.ts:437](scripts/generate-redirects.ts:437)、[run-shared.mjs:182](create-wxl/src/run-shared.mjs:182)、[messages.mjs:450](create-wxl/src/messages.mjs:450)、[publish.mjs:145](create-wxl/src/publish.mjs:145)。雙重跳脫為**推論**。 |
| Q3 | **A** | 由產生 `reason` 的位置標記來源，保留 TQ16-D。JSON 的 `reason` 通常讀回原文；AF 等訊息在組句時已把值寫成代碼，不能宣稱一律讀回原值。 | T:309,629；Q:34–38；[decision-14.md:14](.proj.specs/0012-links-names-and-consent/committee/session14/decision-14.md:14)。 |
| Q4 | **Z1～Z8 納入；Z10 排除；Z9 區分路徑** | 自行搜尋 `console.*`、`process.std*.write` 後，未找到第十一處凍結清單差異。`wasm-tools` 直接印出的行可列限制；但其 stderr 被 `create:challenge` 捕捉後轉印時，已是 X2 的轉送路徑，不能整類排除。 | M:110–127；[create-challenge.ts:489](scripts/create-challenge.ts:489)。後一項為**推論**。 |
| Q5 | **A** | 照 X22 印堆疊並標記，發布說明明載結構化欄位與 Node 原始碼框不再出現；維持既有結束碼。 | T:387；M:44–53。 |
| Q6 | **照建議** | 循環 `number` 維持今天的失敗，不印錯誤的 `undefined` 訊息；新訊息與 `wasm-tools` 直接輸出另列候選。Q4 所述的**轉印**仍屬本票。 | Q:55–58；M:55,108。 |
| Q7 | **A** | 一張票可沿既定組別交接；第三組後若需拆票，再按出口切點回報。每個 commit 的綠燈須按實際相依關係安排。 | Q:60–65；P:155–170。 |

## 表二：test plan

| 標記列／核准事項 | 判定 | 要改的地方 |
|---|---|---|
| ★ C3、D8 | 通過 | 依 Q2 的「分類與排版分開」實作，核對原有結束碼。 |
| ★／✎ D9 | **要改** | 補 `--staged` 繞過兩個產生器出口的案例，並與打包後 CW-E16 的錯誤案例銜接。 |
| ★／✎ D12 | 通過 | 保留 L2 `analyze: ` 的 TQ16-D 判斷。 |
| ★ D13 | **要改** | 除頂層外，遞迴檢查 `perAgent`、`aggregate` 不含內部來源欄位；維持 AF 值讀回是代碼的明示例外。 |
| ★ D16 | 通過 | `SITE_BASE` 案例屬建置訊息出口。 |
| ★／✎ E-1 | 通過 | 採 C 時，Node 對壞路徑仍印空行、最後回傳 1。 |
| ★ E-3 | **要改** | 壞路徑那一條改驗 `%q`、既有註記及可辨認的完整路徑；Node 無法啟動才驗固定文字。 |
| ✎ C1、D15、E-4 | 通過 | 依列出的既有案例改寫。 |
| ✎ D7 | **要改** | 假 `pnpm` 的 `--silent` 改寫可核准；另補成功 keygen 轉印外部 stderr 的案例。 |
| **不由測試涵蓋** | **要改** | 把 `wasm-tools` **直接**輸出與經 X2 **轉印**分開；補列 `create-wxl/scripts/` 的上游發布工具（M:124–125；P:143–149）。 |
| **commit 切法** | **要改** | 打包後 CW-E16 案例要與產生器來源分類同一個綠燈切點；F3 前後對照明訂票前基準 `fa97546`，避免誤比最後一個 commit 的父節點（P:100,155–170）。 |

36 列均有本票的 E1～E20、N25 或 G8 依據；沒有整列須移往候選。候選僅限 Q6 的新訊息及外部工具**直接**輸出（T:614–637；Q:55–58）。

## test plan 全過仍可能漏掉的反例

| 錯的寫法 | 守不住的列 | 要補的案例 | 嚴重度 |
|---|---|---|---|
| 產生器先把錯誤 `.message` 做成轉送文字，CW-E16 再 `jsonValue`，使代碼與換行被跳脫兩次。 | B3、D9 | 打包後、非預設主語系的產生器錯誤：比對完整訊息、原始原因與結束碼。 | 高 |
| 成功的 keygen 混入 `wasm-tools` stderr，`create:challenge` 將它當 own lines 原樣轉印。 | D7 | 假外部工具印含 U+202E、偽裝成功行的兩行 stderr；同時驗 keygen 自己的行照舊。 | 高 |
| HK4 在第一個迴圈收集 `left alone` 後，兩迴圈之間的 git 步驟失敗，尚未沖印已收集的行。 | E-2 的籠統「中途失敗」 | 第一個迴圈有待報路徑，隨後讓 `git restore` 失敗；驗訊息、還原狀態與結束碼。 | 高 |
| JSON 只排除 `LayerOutcome` 頂層內部欄位，卻由 `perAgent` 或 `aggregate` 傳出。 | D13 | 多 agent 的 `--json` 遞迴檢查鍵，並讀回巢狀的 `flag`、`reason`。 | 高 |
| 共用錯誤處理把 W1、翻譯產生器或 CW-E16 一律改回傳 1，輸出測試仍全綠。 | C3、D8、D9 | 分別驗原有 2、2、1 的結束碼與保留原因。 | 高 |
| 把終端機跳脫函式也用於 create-wxl 寫入設定，終端機正確而檔案位元組已變。 | C4 只守 `fork:init` | 以允許的含 U+00AD 網站名稱打包建立靶場，比對寫入的 `range.json` 原值。 | 高 |

**作者清單外仍須改的規格句子**：D18 與 X19 要說明「錯誤來源在產生器標記，原始 `message` 留到各輸出端排版；CW-E16 只做一次 quoted form，載入失敗另處理」；E9 要列出 HK4 壞位元組的 `%q` 與批次後可能改變的訊息順序；TB2 的無效 UTF-8 限制要註明 R10 的 `%q` 例外。這些都在本票終端機輸出範圍內。

本次為單一唯讀讀碼意見；平行子代理未能啟動，也未執行測試。**這份 test plan 補妥 Q1 的 C、Q2 的打包輸出邊界、Q4 的轉印路徑、表二的案例與基準後可以定案。**