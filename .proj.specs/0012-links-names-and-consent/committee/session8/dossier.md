> 委員會第八次會議的紀錄，逐字收錄，內容沒有改動。提問見票檔 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md` 的「待委員會決定」（commit `f36f86b`）。

# Epic 0012 委員會：第八次會議（T-0093 的測試計畫與三題）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（共五位，各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0093 階段 1 的 commit（f36f86b）：調查、測試計畫與反方檢查已寫進票，測試與產品檔案都還沒改。**只讀檔、不改檔、不執行會寫入的指令、不連網；只讀目前資料夾底下的檔案（用相對路徑）。**

T-0093 要做的事（委員會第一次會議 D2 的決議）：`tests/unit/site/glossary.test.ts` 的兩個語料測試只在上游執行，其餘測試在老師的靶場照跑。

## 要讀的
- `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md`（全文：「Test plan (stage 5)」的 T1～T6、Comments 裡的調查與重現、「待委員會決定」的 Q1～Q3 與各自的選項、「反方檢查與處置」）
- `docs/reviews/test-plan-T-0093-challenge.md`（反方檢查原文）
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D1、S 節（特別是 S9：哪些測試只在上游執行）與矩陣 G1–G7
- `tests/unit/site/glossary.test.ts`、`tests/__helpers__/upstreamDecision.ts`、`tests/unit/scripts/upstream-guard.test.ts`、既有用法 `tests/unit/site/home-links.test.ts`、`GLOSSARY.md` 談語料的兩段

## 請交的回覆
台灣繁體中文，Markdown。

### Q1、### Q2、### Q3 各寫：
- **票**：<選項，照票檔列的代號或文字；或新選項>
- **理由**：2～4 句，含老師會遇到什麼、維護的代價。
- **證據**：你自己讀到的檔案與行號。
- **反對其他選項的最強理由**：1～2 句。

### 測試計畫的反例
這份計畫（T1～T6）是實作的依據，請替它找反例；找不到就寫「沒有找到」。至少回答：
1. 有沒有一種實作能讓 T1～T6 全部通過、卻不符合 D1 或 G1–G7（例如把整個檔案略過、或上游也略過）？
2. 「上游真的有執行那兩個測試」目前靠第 8 階段與 CI 的 `WXL_EXPECT_UPSTREAM` 證明，夠不夠？有沒有情況是上游 CI 綠、但那兩個測試其實被略過？
3. 假靶場（測試裡造的 range）會不會讀到真 repository 的內容而讓測試在老師的靶場得到不同結果（R21 的問題：這個 epic 新增的測試本身會不會在靶場無故變紅）？
4. 計畫說「沒有新增規則的列，也沒有改寫既有斷言的列」，成立嗎？
5. `GLOSSARY.md` 擬用的文字（票檔裡）有沒有與 D1 或詞彙表其他段落矛盾。
每一項附檔案與行號；推論請標明。

最後一節「其他」：票檔或計畫裡與 spec、前七次決議不符的地方，最多 3 項；沒有就寫「無」。只輸出回覆本身。
