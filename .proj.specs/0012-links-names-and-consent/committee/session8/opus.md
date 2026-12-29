> 委員會第八次會議的紀錄，逐字收錄，內容沒有改動。提問見票檔 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md` 的「待委員會決定」（commit `f36f86b`）。

# 委員 opus：第八次會議回覆（T-0093）

只讀檔，沒有執行任何測試。標「推論」的是讀碼推得，沒有實測。以下「票」指 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md`，「矩陣」指 `.proj.specs/0012-links-names-and-consent/traceability.md`。

### Q1

- **票**：C（新檔案 `tests/unit/site/glossary-range.test.ts`），附三個條件：
  1. 修好 T1 與 T6 的矛盾（反例 1a）。
  2. 補一列「沒有 `GITHUB_REPOSITORY` 的上游」（反例 1b）。
  3. 票的 Files 補上這個檔案。
- **理由**：
  - 不加測試的話，日後有人拿掉 `skipIf`，上游 CI 仍是綠的，紅的是老師的第一次 CI，正是這張票要修的問題。
  - 維護代價是一個檔案、約 3 秒，不動任何既有斷言。
  - 假靶場的內容自己寫，老師改詞彙表、頁面或介面字串都影響不到它。
- **證據**：
  - 票第 127–130 行（選項與代價）。
  - `tests/unit/site/range-collection.test.ts:22-31`：它複製真實的 `.vitepress`、`platform`、`scripts`。第 60 行要求每個檔案都通過，所以放不下 T4、T5 這種「預期失敗」的案例。
  - 矩陣第 118 行（S9）：用 fixture 的案例到處都跑。
- **反對其他選項的最強理由**：A 把回歸留給老師發現。B 與混合法得把老師真正的 `GLOSSARY.md` 複製進去，老師寫壞詞彙表時會多紅一個不相干的檔案。

### Q2

- **票**：新選項 C，不用 `beforeAll`，改一行：`const corpus = CORPUS_SKIP === undefined ? collectCorpus() : ''`，不另加測試列。若委員會不想開新選項，我投 A。
- **理由**：
  - 這是 repository 已有的寫法，`source-layout.test.ts` 為同一個原因把讀檔放在同一個判斷後面，註解也寫明理由。
  - 靶場不再為了被略過的測試讀老師的每一頁，D1「其他測試在任何地方都執行」照字面成立。上游讀不到檔案時仍在載入時失敗。
  - 好處要老實說：有斷掉連結的靶場本來就另有 61 個測試失敗，老師感受不到差別。所以只值一行，不值得加測試。
- **證據**：
  - `tests/unit/site/source-layout.test.ts:89-93`（既有寫法與理由）。
  - `tests/unit/site/glossary.test.ts:317`（`collectCorpus()` 在 `describe` 內容裡）、`:168`（`statSync`）、`:177`（讀 `zh-TW.json`，沒有防護）。
  - 矩陣第 48 行（D1）；票第 121 行（另外 61 個失敗）。
- **反對其他選項的最強理由**：B 要改變數宣告又多一列測試，換到的行為和一行寫法相同。A 可以接受，但會留下一處與既有慣例不一致、也與 D1 字面不合的地方。

### Q3

- **票**：要做成測試，但**放在 `glossary-range.test.ts`，不放進 `glossary.test.ts`**，一樣用 `skipIf` 加 `upstreamOnlyTitle`。
- **理由**：
  - S9 把 G6 列為「各自標記、只在上游執行」的例子，預期它是測試。老師會改寫詞彙表，所以必須只在上游跑。
  - 放進 `glossary.test.ts` 會多出第三組只在上游執行的案例。這和 D1「這個檔案的其他測試到處都跑」、擬用文字的「兩個測試……其餘照跑」、T1 的「只略過語料案例」都相衝。換個檔案就全部解開，假靶場的詞彙表也不必帶那兩段文字。
  - 代價：以後改寫那兩段要保留那句話。只比對「只在上游自己的 repository 執行」這一小句，負擔很小。
- **證據**：矩陣第 118 行（S9）、第 48 行（D1）、第 404 行（G6）；票第 52、55、57、142 行。
- **反對其他選項的最強理由**：不做測試的話，G6 只剩人工讀，而 T-0096 接著就要改同一份 `GLOSSARY.md`（`tickets.md` 第 17 行），那句話被改掉也不會有人發現。

### 測試計畫的反例

**1. 有沒有一種實作能讓 T1～T6 全過、卻不符合 D1 或 G1–G7？**

有一個（1b）。另外計畫本身有一處自相矛盾（1a），要先修。

- **1a. T1 與 T6 不能同時成立。**
  - T1 要求「剛好只有語料 `describe` 的案例被略過，其他每個案例都通過」（票第 52 行）。T6 又在同一個檔案加一個用同樣 `skipIf` 的 `describe`（票第 57 行），它在靶場也會被略過。
  - 照票第 60 行的順序，T6 一加進去，T1 就變紅。實作者只能當場放寬 T1，而 T1 正是防止「多略過」的那一列。
  - 修法：採用 Q3 的換檔案；或把 T1 的預期寫成「語料案例加 T6 的案例」。
- **1b. 上游在本機被略過，T1～T6 全綠。**
  - 例如把 `readManifest(ROOT)` 誤寫成 `undefined`，或把 `ROOT` 算錯。沒有 `GITHUB_REPOSITORY` 時，判斷要靠 manifest、git 工作目錄與 `range.json`（`tests/__helpers__/upstreamDecision.ts:26-31`），這時上游本機會略過兩個語料測試，不符合 G1。
  - T1～T3、T5 本來就預期略過。T4 設了 `GITHUB_REPOSITORY`，走不到這條路。T6 用同一個條件，會跟著安靜略過。CI 也設了這個變數，所以也是綠的。
  - 只有第 8 階段那一次手動執行抓得到，之後的回歸沒有人看。
  - 修法，加一列 T4b：同一棵假樹拿掉 `range.json`，manifest 指向假樹自己的 `UPSTREAM_SLUG`，執行 `git init`，不設 `GITHUB_REPOSITORY`；預期和 T4 一樣，沒有略過、剛好兩個失敗。
- **沒有問題的錯法**：
  - 整個檔案略過：T1 要求其他案例通過且數量大於零，擋得住。
  - 上游用 `describe.skip`：T4 擋得住。
  - 對其他 `describe` 也加 `skipIf`：T1、T5 擋得住。
- **已揭露的缺口**：只檢查一部分詞條的實作，三條詞的假詞彙表抓不到，只有第 8 階段的 337 能證明（票第 64 行）。既有的 `it.each(entries…)` 不改，風險低，可以接受。

**2. 「上游真的有執行」目前的證明夠不夠？**

加上 T4 與 T4b 就夠；只靠第 8 階段與 `WXL_EXPECT_UPSTREAM` 不夠。

- `WXL_EXPECT_UPSTREAM` 比的是 `upstream-guard.test.ts` 自己算的 `REAL_DECISION`（`tests/unit/scripts/upstream-guard.test.ts:1020`、`:1107-1111`），不看 `glossary.test.ts` 的條件，也不看有沒有案例被略過。
- 會出現「上游 CI 綠、但兩個測試被略過」的情況：
  - `glossary.test.ts` 被改成 `describe.skip` 或條件寫反。守門測試照樣通過；這是 T4 必須存在的理由。
  - 上游 repository 改名或搬到別的組織，卻沒有同步改常數（推論）。`quality-gates.yml:23` 比的是寫死的名稱，結果變成 `false`；`UPSTREAM_SLUG` 也對不上，判斷也是 `false`；兩邊一致，守門通過，**所有**只在上游執行的測試一起安靜略過。這是既有機制的共同缺口，不該由這張票修，建議記一筆。
- 票第 64 行說 CI log 會顯示沒有略過數，那是合併前由人看一次的證據，不是持續的守門。

**3. 假靶場會不會讀到真 repository 的內容，在老師的靶場無故變紅（R21）？**

詞彙表、頁面、介面字串、`package.json` 與 `scripts/` 都不會。S9 列舉的日常客製（矩陣第 118 行）影響不到結果。剩下的風險在複製來的檔案（票第 48 行）：

- `vitest.config.ts`、`tests/setup.ts` 與 `tests/__mocks__` 其實不需要。`glossary.test.ts` 只 import `vitest` 與 `node:*`（第 1–3 行），加上這次要用的 `upstreamDecision.ts`；它不用 Vue，也不用 i18n。
- 複製它們反而多了耦合（推論）：老師或日後的票在 `vitest.config.ts` 多 import 一個本地檔案，或在 `tests/setup.ts`（第 3–4 行）多載入一個語系的字串，假靶場就會載入失敗，T1～T5 全紅。
- 修法：由測試自己寫一份只有 `include` 的 `vitest.config.ts`，不複製 setup 與 mocks。複製的只剩 `glossary.test.ts` 與 `upstreamDecision.ts`，介面字串也只需要 `zh-TW.json`。
- 子程序的環境要照 `range-collection.test.ts:48-51` 清掉 `VITEST*`、`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`，再由各列自己設。計畫只在部分列提到 `GITHUB_REPOSITORY`，沒有寫清除；漏掉的話，T1、T3 在 CI 裡會沿用外層的值，測到的是另一種情況。
- 假的 `UPSTREAM_SLUG` 要用虛構名稱：`upstream-guard.test.ts:10-13` 說明不在保留清單上的檔案不能寫出上游的名稱。

**4. 「沒有新增規則的列，也沒有改寫既有斷言的列」成立嗎？**

- **沒有改寫既有斷言**：成立。兩個測試的名稱、資料與斷言不動，只改 `describe` 的宣告（票第 45 行）。但語料規則在靶場從「會擋」變成「不擋」是刻意的行為改變，已由 D1 核准，記在矩陣第 369、375 行。
- **沒有新增規則**：T1～T5 成立，都對得到 G1–G5、G7。T6 有一點勉強：G6 要求文字「說明這件事」，T6 則要求固定的一句話，以後改寫那兩段都受它約束，票第 137 行自己也把這點列為代價。建議標成「yes（固定措辭）」。委員會正在審 Q3，程序上不會漏掉。
- 補上 T4b 也不是新規則，它屬於 G1。

**5. `GLOSSARY.md` 擬用的文字有沒有矛盾？**

意思與 D1 相符，有三處要調：

- **第二句的「其中」接錯地方。** 那一段的結尾是「用中文數字寫的計數它完全看不見……『NOT CAUGHT』那一段」（`GLOSSARY.md:51-52`）。接在後面，「其中」會被讀成指那個洞。建議插在第 50 行「同一個詞不得出現兩次）。」之後，或改成「上面這些檢查裡，拿語料比對的兩個測試……」。
- **「其餘在靶場與 fork 也照跑」只有在 T6 不放進 `glossary.test.ts` 時才完全屬實**，見 Q3。
- **「靶場與 fork」並列和詞彙表有一點距離。** `GLOSSARY.md:348` 說分叉只是建立靶場的一種方式。spec 的 AC-1 也這樣並列（`spec.zh-TW.md:70`），可以保留；要更準確可寫「靶場（包括 fork 來的）」。

第一句「可以用任何詞，包括這裡標成新造詞的」和第 17 行「`_新造詞_` 表示這個中文名不在語料範圍內出現過」沒有衝突，它正好說明那個宣告只對上游的文字負責。

### 其他

1. **票的 Files 與計畫不符。** 票第 22 行只列兩個檔案，計畫要新增第三個。委員會若通過 C，票要補上；`tickets.md` 的檔案順序表不用改，因為沒有別的票會動新檔案。
2. **票第 41 行說「標成新規則或改寫的列送委員會」，表裡卻沒有任何一列這樣標。** T6 標「no」，同時又以 Q3 送審。請把 T6 的標記改成與送審的事實一致。
3. **D1 的字面與 T6 目前的位置不符。** 矩陣第 48 行寫「這個檔案的其他測試到處都跑」，T6 放在 `glossary.test.ts` 就是例外。換檔案即可，不必改 spec。
