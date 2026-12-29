> 委員會紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴（含 `file://` 連結）換成 repository 的相對路徑；這一份沒有出現。

# Epic 0012 委員會：第一輪材料（19 題）

你是 wxl-platform 專案 epic 0012 設計委員會的委員。委員共五位，各自獨立調查，彼此看不到對方的意見。請只憑你自己讀到的證據作答。

## 專案
Web eXploitation Laboratory (WXL)：純前端的網頁資安靶場（VitePress）。老師用 `npm create wxl` 或 `pnpm fork:init` 建立自己的靶場，學生在瀏覽器裡練習。使用者是老師與學生；工具要容易開始、容易升級。你目前所在的資料夾是這個 repository 在 `main`（3af3ba5）的唯讀副本，可以自由讀檔，**不要修改、建立或刪除任何檔案，不要執行會寫入的指令，不要連網**。

## 要決定的事
epic 0011 結案後留下五張後續票（F2～F6），要寫成 epic 0012 的 spec。寫 spec 之前有 19 個設計問題要先決定。完整的背景、每張票的草案、每題的選項與代價在：
`.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`（請讀全文；G0 已由使用者決定，不用答）
相關的已定案規則：`docs/adr/0010-stage-8-harness-by-surface.md`、`docs/adr/0011-cannot-tell-means-refuse.md`、`.proj.specs/OPEN-QUESTIONS.md` 的 OQ-040、OQ-034。
重現紀錄：`.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md`。

題目清單：G1、G2、F2-1、F2-2、F2-3、F3-1、F3-2、F3-3、F3-4、F4-1、F4-2、F4-3、F5-1、F5-2、F5-3、F6-1、F6-2（都在上面那份檔案），加上下面這一題 G3（還沒合併進 main，全文如下）：

| G3 | 老師填的網站名稱算不算「專案的文字」？詞彙表的測試（`tests/unit/site/glossary.test.ts`，`does not declare itself new while already in use`）規定：標為新造詞的 13 個詞，不可以出現在專案的中文文字裡；網站名稱會被寫進那些文字。所以 `--site-name '委託書挑戰賽'` 的靶場第一次 CI 就紅 1 個測試（1 失敗、336 通過；master 與 T-0092 的 session 都實測過，2026-12-28～29）。來源：T-0092 的「同類寫法的掃描」第 4 項；使用者 2026-12-29 決定移到這裡（master 轉述） | **A** 不算：測試搜尋時排除網站名稱出現的位置。老師取什麼名字都不會紅；代價是要列出那些位置並跟著 `fork:init` 維護，漏列就再紅。**B** 算：`fork:init` 拒絕或提醒與新造詞相撞的名稱。老師在建立時就知道；代價是多一條規則、限制老師取名，`fork:init` 還要讀得到詞彙表，手動改名稱的人仍會遇到。**C** 不處理：不用改；代價是老師遇到時，錯誤訊息只說詞彙表有問題，看不出是網站名稱造成的 | 尚未提出 |

以及一題程序問題 P1：epic 0012 的第 4 階段（拆票）之後，五張票的實作順序與是否在 F4 落地後就發布，照 stage-1-input.md 的「順序」一節是否妥當？有沒有應該調整的相依關係？

（以上共 19 題：17 題＋G3＋P1。）

## 已經由主席對照 main 查過的事實（你可以自己再驗）
- `.vitepress/source-layout.ts:17`、`.vitepress/pageList.ts:7`：略過名叫 `dist`、`node_modules` 的資料夾。
- `SLUG_GRAMMAR` 定義在 `.vitepress/challenge/shortLink.ts:95`，瀏覽器端 `:141` 也用它；指令端的呼叫點：`scripts/create-challenge.ts:121`、`scripts/create-translation.ts:51`、`scripts/generate-redirects.ts:286`。
- `scripts/challenge-lint-staged.ts:109-113`：分析有警告就讓 hook 拒絕。`scripts/challenge-verify.ts:317-319`：算了警告但丟掉，L2 照過。
- `scripts/create-challenge.ts:206`：flask 樣板結尾是 `app.run(host='0.0.0.0', port=8000)`。
- `scripts/fork-init.ts` 讀檔多處用 `existsSync`＋`readFileSync`（`:1268`、`:1557`、`:1641`、`:1676`、`:1719`、`:1730`），會跟著符號連結。`:1851` dry-run 也印過去式的 `removed`。
- `scripts/pre-commit.sh:605-608`：產生後直接 `cp` 到 `_redirects`，不檢查連結。
- 既有的跳脫做法是「逐值」：`jsonStringifyEscaped`（`.vitepress/layout-error.ts:26`）。
- `.gitignore` 會忽略 `dist/`、`coverage/`、`logs/`、`tmp/`、`temp/` 等名稱的資料夾（任何深度）。

## 請交的意見書
用台灣繁體中文，Markdown。對 19 題**每一題**都要寫，格式固定：

### <題號>
- **選擇**：<選項代號，或你提出的新選項（寫清楚內容）>
- **理由**：2～5 句。要講老師或學生會遇到什麼，以及實作與維護的代價。
- **證據**：你自己讀到的檔案與行號（至少一處；沒有查到就寫「沒有查證」）。
- **信心**：高／中／低
- **反對其他選項的最強理由**：1～2 句。
- **這題的材料有沒有錯或漏**：有就指出（附檔案與行號），沒有就寫「無」。

最後加一節「整體意見」：你認為這 19 題之外還有哪些該在寫 spec 前先決定的事（最多 5 項，各附證據），以及你最不確定的 3 題。

要求：不要迎合材料裡的「建議」欄；它只是其中一位調查者的看法。發現材料與程式不符時，以程式為準並指出。篇幅以每題 120～250 字為宜。只輸出意見書本身。
