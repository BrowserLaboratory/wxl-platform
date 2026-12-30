以下為 `fa97546` 的唯讀判讀，未執行測試。「通過」指核准計畫。

證據簡稱：**矩陣**＝[traceability.md](.proj.specs/0012-links-names-and-consent/traceability.md)、**計畫**＝[test-plan-T-0097.md](docs/reviews/test-plan-T-0097.md)、**問題**＝[T-0097-questions.md](.proj.specs/0012-links-names-and-consent/review/T-0097-questions.md)。

| 題 | 票 | 理由 | 證據 |
|---|---|---|---|
| Q1 | **C** | HK4 說的是沒有還原或沒有動到的檔案，匿名訊息不足以讓老師定位後續處理對象；採逐條解碼與 `%q`，兼顧辨識與一次啟動 Node。Node 未啟動時仍沿用既定備援，不改 HK3、HK6、HK9。 | 矩陣:92、291；`scripts/pre-commit.sh:403–432、561–564` |
| Q2 | **A，但修正格式化邊界** | 接受依來源分類、不增加堆疊；**不接受兩個函式先格式化後，所有呼叫端都免判斷**：A11 接在同一行、W1 另起一行、CW-E16 整段 quoted，需求不同。另有 `--staged` 繞過這兩個函式；須保留原始原因、拒絕及結束碼，並維持打包可用的 import 結構。 | `scripts/fork-init.ts:1848、2100–2108`；`scripts/create-challenge.ts:469–476`；`scripts/generate-redirects.ts:724–740`；`create-wxl/src/run-shared.mjs:185–191`、`messages.mjs:450–451`、`publish.mjs:145–165`。重複格式化風險為**推論**。 |
| Q3 | **A，修正例外說明** | 由產生結果的一方標示來源，維持 TQ16-D。AF 等診斷確實已包含跳脫後的片段，但「`got:` 自 T-0099 起就是如此」不準確：`backend` 目前仍直接插值；本票新增的預先跳脫須明列，不能泛稱 reason 都是原值。 | `scripts/challenge-utils.ts:350–367`；`.vitepress/challenge/config.ts:79–80`；`scripts/challenge-verify.ts:349–358、556–565`；`committee/session14/decision-14.md:14、24` |
| Q4 | **納入 Z1～Z8；排除 Z9、Z10，補盤點** | 已自行搜尋 `console.*`、`process.std*.write`，YAML 呼叫仍是 14 個。另漏列兩處 LW1：元件直接印 `relativePath`，**推論** SSR 時會進終端機；它們不在凍結清單，列候選及 Not covered。keygen 的 `wasm-opt` 失敗警告已屬 X14，但 D10 未點名，應補測。 | 矩陣:343–355、378；`.vitepress/theme/components/HomeContent.vue:35–38`、`ChallengeList.vue:63–66`；`scripts/challenge-keygen.ts:452–455` |
| Q5 | **A** | 接受 X22 只印堆疊，發布說明也須說明不再展開 `cause`。Q2 的 message-only 出口另列例外，不能被統一 handler 改成堆疊。 | 矩陣:387；問題:51–53；`scripts/challenge-keygen.ts:739–740` |
| Q6 | **兩項列候選** | 循環 YAML 維持失敗，不新增診斷；應在原本會丟錯的呼叫點保持行為，不能把共用 helper 全改成丟錯。攔截 `wasm-tools` 自己的 stderr 另案處理。 | `.vitepress/layout-error.ts:26–33`；矩陣:623；`scripts/challenge-keygen.ts:482–490` |
| Q7 | **A，調整切點** | 可不拆票，但第三組目前尚未完成 B 所述的 X15～X20：D9、D16 還排在第五組，C3 又依賴產生器處理。先修正相依順序，才稱得上可交接切點。 | 問題:63–65；計畫:159–170。相依風險為**推論**。 |

| test plan 標記列／核准項目 | 決定 | 必要調整 |
|---|---|---|
| C1 ✎ | **通過** | 保持訊息與寫檔呼叫分開修改。 |
| C3 ★ | **要改** | 分別固定 A11 的同行轉送、PL-E07 自有多行文字、動態 import 失敗；不得依賴尚未載入的模組來格式化。 |
| D7 ✎ | **要改** | 假 `pnpm` 與 `--silent` 同改；補合法 `--title`、`--flag` 含集合字元時，寫入內容仍保留原值。 |
| D8 ★ | **要改** | 除版面檢查外，也固定產生器失敗時的整行標記、原始原因及 status 2。 |
| D9 ★✎ | **要改** | 補 `--staged` 的診斷路徑；並區分 stdout 的 `_redirects` 內容與 stderr 訊息。 |
| D12 ★✎ | **要改** | 明列 L2 `analyze errors:` 中「檔名含 LF」與「YAML 訊息含 LF」兩種來源；補 `--help`／缺 slug，防止工具自己的多行訊息被壓成 `\n`。TQ16-D 不變。 |
| D13 ★ | **要改** | 「沒有標記」改為「不新增標記」；補原文含 `  \| `、字面 `\u202e` 的往返。驗證實際產生結果的完整巢狀鍵集合，涵蓋 `perAgent`、`aggregate`；補 `got:` 例外。 |
| D15 ✎ | **要改** | 十一個指令的預期形式須區分 Q2 例外與 X22；不能一律要求堆疊。 |
| D16 ★ | **通過** | 核准增列 `SITE_BASE`；不把 LW1 順便納入。 |
| E-1 ★✎ | **通過** | 逐條解碼與空槽契約可採用；BOM 與非 UTF-8 案例分開安排 commit。 |
| E-3 ★ | **要改** | 改驗證 C 的 `%q` 與完整說明文字；補壞路徑在批次首、中、尾及連續出現。 |
| E-4 ✎ | **通過** | 保留既有 `%q` 備援、還原與結束碼斷言。 |
| 「不由測試涵蓋」 | **要改** | 加 LW1、發布工具。`wasm-tools` 排除須明確限於 Z9 的既定例外；不能連 X10 已接住的 stderr、X14 自行重印的錯誤也排除。 |
| commit 切法 | **要改** | E-1 的 BOM 隨第一組；兩個非 UTF-8 案例隨逐條解碼實作。產生器分類及 D9／D16 應在第三組切點前完成；B3 補打包後產生器錯誤案例。F3 固定使用本票開始前的基準。 |

**反例**：以下皆為讀碼推論，嚴重度指正確性與操作影響。

| 錯的寫法 | 守不住的列 | 要補的案例 | 嚴重度 |
|---|---|---|---|
| bash 用 `$()` 收整批結果，尾端空行消失；最後的壞路徑被誤認為「沒有回傳」，退回匿名訊息。 | E-1 的「好、壞、好」及 E-3 單一路徑不足以固定槽位。 | 好、壞；好、壞、壞；兩種 HK4 句子皆逐條對應原始位元組。 | 中 |
| 在 `redirectsFor` 改寫 `err.message` 成轉送文字，再交 CW-E16 做 quoted form；A11 也多出不該有的首行標記。 | C3、D8、D9 分開可過；B3 只測引擎參數拒絕。 | 打包後以非預設主語系觸發產生器的系統錯誤；比對 CW-E16 全文、原始原因及退出行為。 | 中 |
| 只包住 `redirectsFor`、`writeRedirects`，漏掉直接呼叫 `generateFor` 的 `--staged`。 | D9 未明列此分支；D15 不能代替 message-only 診斷測試。 | `--staged` 遇到含集合字元路徑的讀取錯誤：stderr 正確標記、stdout 無部分內容、status 1。 | 中 |
| 為滿足 JSON「沒有標記」，刪除 reason 中所有 `  \| `，或把既有字面 escape 還原。 | D13 的 YAML 換行與 AF 案例不含這種原文。 | 同時放入真正的 U+202E、字面 `\u202e`、原有標記；讀回必須各自相等。 | 中 |
| 修完所有 slug 前綴，卻保留 `wasm-opt failed (${detail})` 的原樣輸出。 | D10 的名稱前綴清單未涵蓋模板最佳化失敗。 | 含集合字元的工作路徑，假 `wasm-opt` 失敗；完整比對警告及既有繼續執行行為。 | 中 |
| 在 `validateArgs` 就跳脫回傳值，再把它交給 scaffold。終端機正確，題目標題或 flag 檔卻被永久改成代碼。 | C4 只保護 `fork:init`；D7 沒列這些寫入值。 | 合法名稱配含 U+00AD、U+202E 的 title／flag，核對產生檔案的原始值與位元組。 | **高** |

**作者尚未列到的規格補句：**

- X15：`--staged` 的診斷適用同一套來源分類；stdout 的 `_redirects` 是供寫檔使用的內容，不套終端機格式。
- X19／E9：CW-E16 保留既有 quoted 契約，不接收已加入終端機轉送標記的原因文字。
- E12／Schemas：不新增轉送標記，也不刪除原文既有標記或還原字面 escape；診斷片段的例外不授權預先格式化整段 reason。
- Not covered：列出兩處 LW1；不能將它們稱為 VitePress 自己產生的文字。

範圍上，現有 36 列沒有需要整列移出的項目，F2 的 G8 也明屬本票。循環 YAML 的新診斷、直接攔截 `wasm-tools`、LW1 強化留作候選；上述補例均限制在本票輸出契約及既有行為的保護。

**補齊 Q1-C、Q2 的各輸出形式、Q3 的 JSON 精確契約、漏測出口與 commit 相依順序後，這份 test plan 可以定案。**