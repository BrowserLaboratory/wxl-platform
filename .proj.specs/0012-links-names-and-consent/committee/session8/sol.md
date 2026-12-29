> 委員會第八次會議的紀錄，逐字收錄，內容沒有改動。提問見票檔 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md` 的「待委員會決定」（commit `f36f86b`）。

### Q1

- **票**：C。
- **理由**：自行建立的假靶場能驗證靶場略過、上游執行，以及其他測試照跑；老師改寫頁面或詞彙表時，這組驗證不會因此變紅。若日後有人移除 `skipIf`，自動測試能先於老師的第一次 CI 發現。維護代價是新增票檔 `Files` 以外的測試檔、約 20 行相近的準備程式與約 3 秒執行時間。
- **證據**：`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:20-22,48-56,125-130`；`tests/unit/site/range-collection.test.ts:20-35,44-67`。
- **反對其他選項的最強理由**：A 留下「上游 CI 綠、老師 CI 才紅」的回歸缺口。B 或混合法若沿用複製真實內容的測試樹，會把老師的修改帶進驗證；若另造受控樹，則仍須負擔 C 的主要準備工作。

### Q2

- **票**：B，將 `collectCorpus()` 移進 `beforeAll`，並新增對應測試。
- **理由**：`skipIf` 略過案例時仍會執行 `describe` 內容；目前語料在收集階段讀取，老師頁面的斷連結能使整個檔案載入失敗，連結構與格式測試也跑不到。B 讓這些測試繼續執行，即使該斷連結仍會使其他測試檔失敗。據票內原型，維護代價約三行程式碼及一個須標為新增規則的測試。
- **證據**：`tests/unit/site/glossary.test.ts:165-177,316-317`；`tests/unit/site/range-collection.test.ts:7-10`；`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:102,115-121,132-135`；`.proj.specs/0012-links-names-and-consent/traceability.md:48`。
- **反對其他選項的最強理由**：A 的理由是壞連結本來就會使其他四個檔案失敗，這項修改無法讓整套 CI 轉綠；但 D1 仍要求本檔的其他測試照跑，其他失敗不能替它提供例外。

### Q3

- **票**：要做 T6；T6 自身須只在上游執行，並將新增的文字斷言明列於計畫。
- **理由**：G6 要求詞彙表的兩段各自說明執行範圍，分段檢查能抓到只改其中一段的遺漏。T6 略過老師的靶場，老師改寫自己的詞彙表不會因此多一項 CI 失敗。維護代價是上游正常改寫句子或段落開頭時，也可能需要同步修改測試。
- **證據**：`.proj.specs/0012-links-names-and-consent/traceability.md:118,403-405`；`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:57,137-142`。
- **反對其他選項的最強理由**：不做 T6 可避免鎖住散文措辭，但兩段文字日後漏改時，就只剩人工審閱能發現。

### 測試計畫的反例

1. **T1～T6 全過，仍可能違反 D1／G1。** 票建議的 Q2-A 保留收集階段的 `collectCorpus()`；假靶場的頁面正常，六列可過，但真靶場若有斷連結，本檔會在 `skipIf` 生效前載入失敗，其他測試根本沒執行。**推論**：另一個錯誤實作若把傳入 `upstreamOnlySkipReason` 的 `isWorkTree` 固定為 `false`，假靶場各列結果仍相同，T4 又由環境變數強制判為上游；未設定該變數的真正上游 clone 卻會被判成 fork。證據：`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:48-56,102,115-116`；`tests/unit/site/glossary.test.ts:165-177,316-317`；`tests/__helpers__/upstreamDecision.ts:26-31`；`.proj.specs/0012-links-names-and-consent/traceability.md:48,399`。

2. **`WXL_EXPECT_UPSTREAM` 不足以證明兩個測試真的執行。** 它只核對「這棵樹是否上游」的判定，沒有核對語料案例的執行狀態。**推論反例**：若 `skipIf` 條件額外加入 `entries.length > 3`，三詞條假靶場的 T1～T6 仍可過，真上游的 53 詞條語料案例卻被略過，CI 仍可能綠；現有標題掃描也只檢查 `upstreamOnlyTitle` 的形式。第 8 階段若確實核對上游的案例數及零略過，**當次**能抓到；它不是日後 CI 的自動保證。證據：`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:48,64,80`；`tests/unit/scripts/upstream-guard.test.ts:647-692,1104-1111`；`.github/workflows/quality-gates.yml:19-23,70-71`。

3. **修訂後的假靶場，未找到會直接讀取老師語料內容的路徑。** 計畫改為自行寫入詞彙表、頁面、介面字串、manifest 與 `fork-init.ts`；`glossary.test.ts` 以假樹為根讀取它們，`tests/setup.ts` 所需的介面字串也在其中。此結論以實作確實遵守複製清單為前提；它仍連到目前的 `node_modules`，所以沒有消除依賴版本的耦合。反方報告所指複製真實 `.vitepress`／`scripts` 的問題屬第 1 版，票已修正。證據：`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:48,158-159`；`docs/reviews/test-plan-T-0093-challenge.md:45-56`；`tests/unit/site/glossary.test.ts:175-181,199-200`；`tests/setup.ts:1-4`；`tests/__helpers__/upstreamDecision.ts:14`。

4. **「沒有新增規則的列」不完全成立；「沒有改寫既有斷言」按計畫可成立。** T6 新增要求兩段都含固定字句、並以固定開頭切段的文字斷言；G6 只要求說明上游限定，沒有指定這個句型，因此同義改寫也可能變紅。票承諾保留原兩個語料測試的名稱、表格及斷言，但目前尚未實作，不能把承諾當成已驗證結果；若採 Q2-B，亦須新增一列並如實標記。證據：`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:41,45,57,132-135`；`.proj.specs/0012-links-names-and-consent/traceability.md:404`。

5. **擬用文字沒有直接說反 D1，但與詞彙表現文有語意張力。** 第二句已明說「兩個測試」，修正了第 1 版被指出的含糊處。**推論**：現文稱 `_新造詞_` 的中文名未在包含 `platform/` 頁面的語料中出現；擬句又說老師可在那些頁面使用標成新造詞的字。老師照做後，複製到靶場的詞彙表會保留一項字面上不再成立的宣告；「可以用任何詞」也容易被讀成正式用語不再有約束。宜把新句限定為「不會因此觸發靶場或 fork 的這兩個上游語料測試」。證據：`GLOSSARY.md:10-11,17-24,49-52`；`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:139-142,163`；`tests/unit/site/glossary.test.ts:329-340`。

### 其他

- **目前建議的 Q2-A 與既定驗收不符**：票已重現斷連結使本檔顯示 `no tests`，卻仍建議保留收集階段讀取；D1 與 AC-1 要求其餘詞彙測試在靶場照跑。證據：`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:102,115-116,132-135`；`.proj.specs/0012-links-names-and-consent/traceability.md:48`；`.proj.specs/0012-links-names-and-consent/spec.en.md:106`。