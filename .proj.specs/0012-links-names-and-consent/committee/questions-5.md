# 給委員會的第五批問題

日期：2026-12-29。`main` = `c342057`；spec 是第 5 版。只有一題，來自第五次會議 Q12 裡 neon 指出的問題。答案回來之前，草稿照建議寫，並標記「waits for the committee」；只影響 X-3 一列與 T-0096。

**查證結果：成立。** 詞彙表的測試要求每個詞條的中文「在語料裡出現過，或標成新造詞」。語料是 `README.md`、`CONTRIBUTE.md`、`CLAUDE.md`、`AGENTS.md`、`docs/agents/guide.md`、`platform/` 底下的頁面與繁中介面字串。`CONTRIBUTE.md` 是英文文件，skill 不在語料裡，所以照第 4 版寫，上游的測試會紅。

| # | 問題 | 選項與代價 | 建議 | 證據 |
|---|---|---|---|---|
| Q13 | 「分析問題」「分析提醒」兩個詞條怎麼通過語料測試？ | **A** 標成新造詞：不用動別的文件；代價是另一個方向的測試規定新造詞不可以出現在語料裡，以後誰把這兩個詞寫進 README，就要同時拿掉標記，測試會提醒。**B** 寫進 `README.md` 的指令表（`challenge:analyze` 與 `challenge:verify` 兩列）：老師在 README 就看得到；代價是 T-0096 會和 T-0095 改同一個檔案，兩張不能再並行。**C** 寫進 `docs/agents/guide.md`：不和別的票相衝；代價是那份指南講協作流程，放指令的用語不自然 | **A** | `tests/unit/site/glossary.test.ts` 的 `CORPUS_ROOT_DOCS`、`collectCorpus` 與最後兩個測試；`GLOSSARY.md` 對 `_新造詞_` 的說明 |
