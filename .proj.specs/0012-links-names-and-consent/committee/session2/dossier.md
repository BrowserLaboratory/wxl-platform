> 委員會第二次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-1.md`](../questions-1.md)。

# Epic 0012 委員會：第二次會議（spec 階段的 7 題與 8 項新增內容）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（共五位，各自獨立作答，彼此看不到對方）。你所在的資料夾是 repository 的唯讀副本，內容是 spec 草稿所在的 commit（014cd12）。**只讀檔、不改檔、不執行會寫入的指令、不連網。**

背景：委員會第一次會議的決議在 `.proj.specs/0012-links-names-and-consent/committee/decision.md`（請先讀）。spec 作者照決議起草時遇到決議沒涵蓋、或照字面做會互相衝突的地方，提了 7 題（Q1～Q7）；另外有 8 項決議沒寫、但規格需要的內容（R1～R8），請你逐項確認或反對。

要讀的檔案：
- `.proj.specs/0012-links-names-and-consent/committee/questions-1.md`：Q1～Q7 的選項、代價、作者的建議與證據。
- `.proj.specs/0012-links-names-and-consent/review/measure-server-start.md`：作者的實測（剛建好的 flask 題目首頁回 503；`app.run(`、`uvicorn.run(` 會壞，註解與 `localhost` 字串不會）。
- `.proj.specs/0012-links-names-and-consent/traceability.md`：「Decisions the resolution does not hold」一節列出 R1～R8，各指向 D 列、矩陣列或章節（D3、D8、D19、L9、L10、N12、「Schemas」「Exits」「Questions of wxl-fork-init」）。請讀到它指的內容再判斷。
- 需要時自行讀 `scripts/`、`.vitepress/`、`create-wxl/src/`、兩棵 skill 樹查證。

## 請交的回覆
台灣繁體中文，Markdown。

對 Q1～Q7 每題：
### Q<n>
- **票**：<選項代號，或你提出的新選項（寫清楚）>
- **理由**：2～4 句，講老師或學生會遇到什麼，以及實作與維護的代價。
- **證據**：你自己讀到的檔案與行號。
- **反對其他選項的最強理由**：1～2 句。
- **題目或作者的建議有沒有錯漏**：有就指出並附行號，沒有寫「無」。

對 R1～R8 每項：
### R<n>
- **票**：同意／反對／同意但要修改（寫出修改）
- **理由**：1～3 句，附你讀到的行號。

最後一節「其他」：spec 草稿（traceability.md）裡你認為與第一次決議不符、或自相矛盾的地方，最多 5 項，各附行號；沒有就寫「無」。

不要迎合作者的「建議」欄。只輸出回覆本身。
