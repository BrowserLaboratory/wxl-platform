> 委員會第六次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-5.md`](../questions-5.md)。

**票**：A。

**理由**：`_新造詞_` 宣告的是中文名稱尚未出現在指定語料，這兩詞符合；標記旁應註明語料外的出處與用途。依第 4 版，老師在終端機仍看到英文訊息，中文名稱供詞彙表與預定更新的中文版 skill 對照，代價是 README 暫時沒有這組中英說明。A 保留 T-0095、T-0096 並行，將來上游語料採用這兩詞時，再同步移除標記。G6 落地後，老師自己的 fork 會略過兩項語料測試，不必承擔相同的維護負擔。

**證據**：

- 定義與測試：`GLOSSARY.md:17–22`；`tests/unit/site/glossary.test.ts:159–184、319–340`。指定語料內查無這兩詞，skills 不在收集範圍。
- 輸出與中文出處：`.proj.specs/0012-links-names-and-consent/traceability.md:176、231–235` 明定英文訊息；`spec.zh-TW.md:62` 已使用兩個中文名稱。目前 `.agents/skills/wxl-create/SKILL.zhTW.md:165、174` 仍使用 warning／警告，更新尚未交付。
- 排程：`.proj.specs/0012-links-names-and-consent/tickets.md:12–21、25–37、47`，兩票目前不共用檔案，G6 由 T-0093 處理；`docs/agents/workflow.md:90–91` 要求同檔案的票依序落地。
- 老師入口：`README.md:87–89` 是兩個指令的說明列；`docs/agents/guide.md:18–42` 主要介紹 skills 與協作方式。
- 上游範圍：`.proj.specs/0012-links-names-and-consent/traceability.md:384–389`，上游保留兩項測試，fork／靶場略過。

**反對其他選項的最強理由**：B 確實能讓老師更早看到中文對照，但依現行同檔案排程規則，會為這個用語缺口增加兩票的等待關係。C 將指令結果的詞義放進協作指南，讀者不容易在需要判讀輸出時找到。

**題目有沒有錯漏**：有。

- 背景的 `finding` 應改為 `problem`：規格已明確區分分析問題與審查 finding，見 `.proj.specs/0012-links-names-and-consent/traceability.md:31、34、583`。
- A 的「不用動別的文件」只能指不必新增對外文件內容；仍須修正 X-3 與票內「中文詞會出現在 `CONTRIBUTE.md`」的承諾，否則驗收要求互相矛盾。見 `.proj.specs/0012-links-names-and-consent/traceability.md:583`、`.proj.tickets/0012-links-names-and-consent/T-0096-gate-and-hook-agree.md:40`。