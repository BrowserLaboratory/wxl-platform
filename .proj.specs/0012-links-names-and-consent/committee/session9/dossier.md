> 委員會第九次會議的紀錄，逐字收錄，內容沒有改動（原文沒有需要替換的本機路徑）。提問見 [`T-0094-questions.md`](../../review/T-0094-questions.md)。neon 因配額用完缺席。

# Epic 0012 委員會：第九次會議（T-0094 的測試計畫、TQ1～TQ8 與七個解讀）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0094 階段 1 的 commit（8926139）：調查、原型量測、測試計畫與反方檢查已寫好，產品程式與測試都還沒改。**只讀檔、不改檔、不執行會寫入的指令、不連網；只讀目前資料夾底下的檔案（用相對路徑）。**

T-0094 要做的事：題目名稱的共用檢查（`dist` 等保留名稱）、建立與驗證時問 git 有沒有忽略會進版控的檔案、題目 `src/` 底下的連結。後面三張票都等它。spec 裡這張票用到的部分（「Asking git」「Paths in the answer」、R12、R13、R18～R20、Q14 相關的列）沒有經過對抗式審查。

## 要讀的
- `.proj.specs/0012-links-names-and-consent/review/T-0094-questions.md`（全文：TQ1～TQ8 與「解讀，不同意才需要決議」的 1～7）
- `.proj.specs/0012-links-names-and-consent/review/measure-T-0094.md`（重現與量測）、同資料夾的 `measure-ask-git.sh`、`measure-find-git-win32.mjs`
- `.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md`（測試計畫：21 組行為對 47 列矩陣；標 ★ 的是新增規則；反方檢查的處置）
- `.proj.specs/0012-links-names-and-consent/review/T-0094-challenger.md`（反方檢查原文）
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D2–D7、「Asking git」「Paths in the answer」、NM 與 GI 系列的標準字串、矩陣 N 區、覆寫表、TB5
- 需要時讀 `scripts/`、`.vitepress/`、`create-wxl/src/git-runner.mjs`、`tests/` 查證

## 請交的回覆
台灣繁體中文，Markdown。

### TQ1～TQ8 各寫：
- **票**：<選項代號，或新選項（寫清楚）>
- **理由**：2～3 句，含老師會遇到什麼、實作與維護的代價。
- **證據**：你自己讀到的檔案與行號。
- **題目有沒有錯漏**：一句；沒有寫「無」。

### 七個解讀
逐條寫「同意」或「不同意＋理由與行號」。

### 測試計畫的反例
這份計畫是實作的依據，請替它找反例；找不到就寫「沒有找到」。至少回答：
1. 47 列矩陣有沒有哪一列在計畫裡其實沒有對到會失敗的測試（只是掛名）。
2. 有沒有一種實作能讓計畫的測試全過、卻違反 D2–D7、ADR-0011（讀不到、無法判斷、是連結就拒絕；訊息不宣稱自己不知道的事）或 TB5（不執行靶場裡的 git、不執行 repository 設定的 fsmonitor）。
3. 問 git 的函式用注入（假的 git 回答）測，與真的 git 行為之間有沒有落差沒有被任何一列用真的 git 補上。
4. 新增的測試有沒有會在老師的靶場無故變紅的（依賴上游自己的 `.gitignore`、題目、路徑、或機器上 git 的版本與設定）；哪些該標成只在上游執行。
5. Windows：計畫靠 `path.win32` 注入加 CI 的 Windows job。哪些規則在 CI 的 Windows job 也測不到（例如沒有真的把 `git.exe` 放進靶場）。
6. 計畫標示「會改寫既有斷言的只有 Y2、Y32、T15 與 `publish.test.mjs` 的清單」「沒有任何一列會刪除檔案」，成立嗎。
每一項附檔案與行號；推論請標明。

最後一節「其他」：票檔、問題或計畫裡與 spec、前八次決議不符的地方，最多 4 項；沒有就寫「無」。只輸出回覆本身。
