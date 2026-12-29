> 委員會第六次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-5.md`](../questions-5.md)。

# Epic 0012 委員會：第六次會議（Q13）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（共五位，各自獨立作答）。你所在的資料夾是 repository 的唯讀副本（spec 第 4 版加六張票，ad61bb1）。**只讀檔、不改檔、不執行會寫入的指令、不連網；只讀目前資料夾底下的檔案（用相對路徑）。**

## Q13（spec 作者的原文）

**查證結果：成立。** 詞彙表的測試要求每個詞條的中文「在語料裡出現過，或標成新造詞」。語料是 `README.md`、`CONTRIBUTE.md`、`CLAUDE.md`、`AGENTS.md`、`docs/agents/guide.md`、`platform/` 底下的頁面與繁中介面字串。`CONTRIBUTE.md` 是英文文件，skill 不在語料裡，所以照第 4 版寫，上游的測試會紅。

| # | 問題 | 選項與代價 | 建議 | 證據 |
|---|---|---|---|---|
| Q13 | 「分析問題」「分析提醒」兩個詞條怎麼通過語料測試？ | **A** 標成新造詞：不用動別的文件；代價是另一個方向的測試規定新造詞不可以出現在語料裡，以後誰把這兩個詞寫進 README，就要同時拿掉標記，測試會提醒。**B** 寫進 `README.md` 的指令表（`challenge:analyze` 與 `challenge:verify` 兩列）：老師在 README 就看得到；代價是 T-0096 會和 T-0095 改同一個檔案，兩張不能再並行。**C** 寫進 `docs/agents/guide.md`：不和別的票相衝；代價是那份指南講協作流程，放指令的用語不自然 | **A** | `tests/unit/site/glossary.test.ts` 的 `CORPUS_ROOT_DOCS`、`collectCorpus` 與最後兩個測試；`GLOSSARY.md` 對 `_新造詞_` 的說明 |

背景：票 T-0096（F6，`.proj.tickets/` 底下）會在 `GLOSSARY.md` 加「分析問題」「分析提醒」兩個詞條（對應 `challenge:verify` 與 hook 印出的 finding 與 hint）。請讀 `GLOSSARY.md` 對 `_新造詞_` 的說明、`tests/unit/site/glossary.test.ts` 最後兩個測試與語料的定義、`README.md` 的指令表，以及 `.proj.specs/0012-links-names-and-consent/traceability.md` 的 G6、X-3 與票的相依（T-0095 與 T-0096 目前可以並行）。也請想：老師實際會在哪裡看到這兩個詞（終端機的輸出是英文還是中文？skill 的中文版？），詞條標成新造詞是否如實。

## 請交的回覆
台灣繁體中文，Markdown：
- **票**：A／B／C／新選項
- **理由**：2～4 句，含對老師的影響與對票的排程、維護的代價。
- **證據**：檔案與行號。
- **反對其他選項的最強理由**：1～2 句。
- **題目有沒有錯漏**：有就指出並附行號，沒有寫「無」。
只輸出回覆本身。
