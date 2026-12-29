> 委員會第十一次會議的紀錄，逐字收錄，內容沒有改動。提問見票檔 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md` 的 Q4、Q5（commit `caf859d`）。

委員：astra。以下為唯讀靜態核對；新增反例均為推論，未執行測試或變異。

引用簡稱：`票檔` 指 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md`；`矩陣` 指 `.proj.specs/0012-links-names-and-consent/traceability.md`；`決議八` 指同一 spec 目錄下的 `committee/session8/decision-8.md`。兩份 glossary 測試均位於 `tests/unit/site/`。

### Q4

- **票**：A，兩列都補。
- **理由**：目前 T2、T3 的非上游 manifest 或 `range.json`，會掩蓋呼叫端傳錯參數的問題；T4、T4b 的正常上游形狀也抓不到這兩種錯法。既有 helper 測試只能證明「收到正確參數時判斷正確」，不能證明 `glossary.test.ts` 接對參數。增加兩次子 Vitest 執行的成本可以接受，但 T3b 必須確認真的不在任何 Git 工作目錄內。
- **證據**：`票檔:236–244、252`；`glossary-range.test.ts:56–60、170–175、198–204`；`tests/unit/scripts/upstream-guard.test.ts:559–576`；`tests/__helpers__/upstreamDecision.ts:26–31`。
- **反對另一個選項的最強理由**：B 所承認的「只漏呼叫端傳參」就足以讓老師的 CI 或本機測試變紅，不能以 helper 已有測試代替。

### Q5

- **票**：A，由下一次修訂 spec 的票補記。
- **理由**：TB1 以「本 epic 以前的呼叫」界定不保護範圍，字面上確實漏掉這次新增的兩個測試呼叫端。TB5 與 R13 的保護範圍是指定的產品命令，不能讓讀者自行推定它們也保護測試判斷。補記這個文件落差即可，不必因此擴大本票的 helper 修改範圍。
- **證據**：`矩陣:94、384、388`；`glossary.test.ts:325`；`glossary-range.test.ts:214`；`tests/__helpers__/upstreamDecision.ts:37–40`；`.proj.specs/0012-links-names-and-consent/review/security-T-0093.md:208–223`。
- **反對另一個選項的最強理由**：既有做法沒有新增可利用風險，不代表可以保留已知不完整的保護範圍說明。

### 實作有沒有照第八次決議做到

| 項目 | 核對結果 |
|---|---|
| Q1：新增自動測試檔 | **做到**：新檔已有靶場、fork、上游案例，票的 Files 也已補入。（`決議八:13`；`票檔:22`；`glossary-range.test.ts:165–210`） |
| Q2：略過時不讀語料，上游讀不到仍失敗 | **做到**：條件式只有在沒有略過理由時才呼叫 `collectCorpus()`，T7 分別檢查靶場正常載入與上游讀檔失敗。（`決議八:14、17`；`glossary.test.ts:325–330`；`glossary-range.test.ts:190–194、206–210`） |
| Q3：文字檢查放新檔、只在上游、只比短句 | **做到**：T6 在新檔獨立套用略過條件與理由，兩段各比對去除空白後的短句。（`決議八:15、19`；`glossary-range.test.ts:213–226`） |
| 修正 1：T6 移出，解除與「其餘照跑」的矛盾 | **做到**：原檔其他三組測試沒有略過條件，只有最後的語料組使用 `skipIf`，T6 位於新檔。（`決議八:23`；`glossary.test.ts:217–327`；`glossary-range.test.ts:213–226`） |
| 修正 2：T4 改成真正上游形狀，拆出 T4b | **部分做到**：虛構上游名稱、沒有 `range.json`、實際執行 `git init`、有／沒有環境變數兩列，以及零略過、恰好兩個失敗都已做到，但「工作目錄答案寫死」只抓到 `false`，`true` 仍漏掉。（`決議八:24`；`glossary-range.test.ts:20、58–60、87–92、103–105、156–162、198–204`；`票檔:209–223`） |
| 修正 3：不能拿 `WXL_EXPECT_UPSTREAM` 當執行證據 | **做到，限紀錄核對**：票已明確排除這種證明，並記錄真正上游在有／沒有 `GITHUB_REPOSITORY` 時，兩方向分別為 53、13 個通過且零略過；本次未獨立重跑或核對原始 JSON。（`決議八:25`；`票檔:67、299–304`） |
| 修正 4：假樹降低耦合、清環境、使用虛構名稱 | **做到**：只複製兩份指定檔案，自寫只有 `include` 的設定，沒有複製 setup／mocks，清除 `VITEST*`、`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`，另清 `GIT_*`，再由各列設定環境。（`決議八:26`；`glossary-range.test.ts:16、20、73–104、128、171、199`） |
| 修正 5：T6、T7 標新增規則，原語料斷言不變 | **做到**：計畫已分別標示固定措辭與 Q2 新規則，兩個語料測試的名稱、資料與斷言未改也有原文審查確認。（`決議八:27`；`票檔:59–60`；`glossary.test.ts:332–355`；`docs/reviews/code-review-T-0093.md:260–267`） |
| 修正 6：GLOSSARY 三處文字修正 | **做到**：第二段接在結構斷言之後，以「上面這些檢查裡」指涉，第一段限定為這兩個測試不失敗並說明新造詞指上游文字，第二段也明說兩方向只在上游、其餘照跑。（`決議八:28`；`GLOSSARY.md:25–26、51–56`） |

### 還有沒有十個案例全綠，卻不符合 D1 或 G1–G7 的寫法

**有，另外找到以下兩種。這些是未執行的變異推論，目前實作沒有這些錯誤。**

1. **非語料案例不再註冊，仍可全綠。**  
   例如把「每個詞條必須有中文名與定義」改成只在上游註冊，在靶場直接不建立案例，而非註冊為 skipped。略過清單不會增加，仍有其他成功案例，T5 的數字與重複詞失敗也不變，所以十案仍可全綠，卻違反 D1「其他測試到處執行」。目前只要求成功數大於零；三種狀態的總數檢查，無法發現根本沒有註冊的案例。  
   **證據**：`矩陣:48`；`glossary.test.ts:275–289`；`glossary-range.test.ts:138–162、178–187`。

2. **把 Git 工作目錄內的靶場誤認成 fork，仍可全綠。**  
   現有 RANGE 固定 `workTree:false`，沒有涵蓋「有 `range.json` 且位於 Git 工作目錄」的組合。若呼叫端第四個參數誤寫成 `hasRootRangeJson(ROOT) && !isGitWorkTree(ROOT)`，在暫存位置不屬於 Git 工作目錄的環境，現有十案結果不變；真正位於 Git 工作目錄、manifest 已改成老師 repository 的靶場，卻會顯示 fork 理由，違反 G2／G3 的 range 理由要求。擬新增的 T2b、T3b 也沒有涵蓋此組合，而 helper 測試抓不到呼叫端傳錯參數。  
   **證據**：`矩陣:400–401`；`glossary-range.test.ts:56–60`；`glossary.test.ts:325`；`tests/__helpers__/upstreamDecision.ts:78–81`；`tests/unit/scripts/upstream-guard.test.ts:579–605`；`票檔:238–243`。

另有**已揭露、已接受的 G1 限制**：假詞彙表只有三個詞條，將語料案例資料表截成前三條仍能通過這十案，卻漏掉真實詞彙表的其餘詞條；第八次決議把這部分交給第 8 階段的案例數紀錄。（`glossary-range.test.ts:29–49`；`glossary.test.ts:332、346`；`決議八:25`；`票檔:67、303–304`）

### 十個案例本身會不會無故變紅

**有環境造成誤紅的可能。** 老師正常修改頁面、介面字串或詞彙表，不會流入八個假樹案例；T6 的兩個案例在靶場本來就應略過，票內也記錄為「8 通過、2 略過」。（`glossary-range.test.ts:85–101、213–226`；`票檔:309`）

| 面向 | 判斷與證據 |
|---|---|
| Git 與設定 | **有條件會紅，靜態推論。** 沒有 Git 時，T3、T4、T4b、T7 上游仍會在初始化失敗；改善錯誤訊息沒有移除此依賴。清掉 `GIT_*` 也不等於隔離 Git 設定：`HOME` 等仍保留，原本用來隔離設定的 `GIT_CONFIG_GLOBAL` 反而被清掉；實際影響取決於機器設定，本次未驗證特定設定反例。（`glossary-range.test.ts:73–79、103–105`） |
| 暫存資料夾位置 | **現行 RANGE 不會只因祖先有 Git repository 就必然變紅。** 不過 `workTree:false` 只表示不做 `git init`，不保證 `rev-parse` 回傳 false；現行 RANGE 靠老師的 manifest 與 `range.json` 維持略過，但未來 T3b 不能只靠這個旗標建立「非工作目錄」前提。（`glossary-range.test.ts:56、82、87、92、103–106`；`tests/__helpers__/upstreamDecision.ts:37–40`） |
| `node_modules` 連結 | **共用依賴，不是完全隔離。** 子程序使用真正的 Vitest 與連結過去的依賴；若檔案系統無法建立連結便會失敗。已加入 `--no-cache`、清理前先解除連結，不應重報為尚未修正的 results cache 問題；Windows 行為仍未驗證。（`glossary-range.test.ts:65–67、83、124–128`；`票檔:265、268、329`） |
| 執行時間 | **慢機器可能誤紅，未實測。** 子 Vitest 已有 50 秒限制，不能再說完全沒有 timeout；但固定預算仍可能因負載到期，而且 `git init` 與父程序判斷上游所用的 `rev-parse` 沒有 timeout，同步呼叫不能靠外層測試 timer 保證中止。（`glossary-range.test.ts:104、128、168、214`；`tests/__helpers__/upstreamDecision.ts:38`） |
| 繼承的 Node 環境 | **有具體誤紅途徑，靜態推論。** `NODE_OPTIONS` 若指定相對路徑的 `--require`，父程序在 repository 根目錄能載入，子程序切到暫存根目錄後卻可能找不到，於 Vitest 啟動前失敗而沒有 report；因此「`glossary.test.ts` 不讀它」不足以排除影響，讀取者是 Node。（`glossary-range.test.ts:73–79、125–135`；對照 `票檔:270`、`docs/reviews/code-review-T-0093.md:113–120`） |

### 其他

1. **T7 證明的是讀不到頁面不會阻止其餘案例，不足以單獨證明完全沒有讀頁面。** 若日後改成仍讀語料、只在非上游吞掉讀檔錯誤，T7 可能繼續通過，卻違反第八次決議；目前「確實不讀」的直接證據是條件式本身。（推論；`決議八:17`；`glossary.test.ts:330`；`glossary-range.test.ts:190–209`）
2. **第 8 階段不能概括成靶場整套一次全綠。** 票內記錄的是整套曾有逾時，失敗案例後來分別重跑通過，且沒有 glossary 失敗；Windows、真正靶場 CI 與 G8 的其餘條件仍有明列的驗證邊界。（`票檔:315–321、329`）