> 委員會第六次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-5.md`](../questions-5.md)。

- **票**：A

- **理由**：`_新造詞_` 指中文名稱尚未出現在指定語料，兩個詞目前都符合，標記如實。老師執行指令時會看到英文 `Problems:`、`Hints:` 與 `hint:`；即使中文版 skill 採用中文名稱，也不會改變終端機輸出。A 保留 T-0095 與 T-0096 並行；上游日後若把詞寫進 README，須同步移除標記，測試會提醒。

- **證據**：`GLOSSARY.md:10-22`；`tests/unit/site/glossary.test.ts:159-185,316-342`；`.proj.specs/0012-links-names-and-consent/traceability.md:231-235,384-389,581-583`；`README.md:87-90`；`.proj.specs/0012-links-names-and-consent/tickets.md:19-37`。

- **反對其他選項的最強理由**：B 能讓老師在 README 看懂分類，但會讓兩張原可並行的票同改 README；C 則把指令用語放進協作流程指南，老師較難在需要時找到。

- **題目有沒有錯漏**：有。X-3 與 T-0096 的備註仍假定這兩詞會隨 `CONTRIBUTE.md` 和 skill 進入語料；`CONTRIBUTE.md` 的相關段落是英文，skill 也不在測試收集範圍。選 A 時須同步修正這兩處要求：`.proj.specs/0012-links-names-and-consent/traceability.md:583`、`.proj.tickets/0012-links-names-and-consent/T-0096-gate-and-hook-agree.md:40`；對照 `CONTRIBUTE.md:188-196`、`tests/unit/site/glossary.test.ts:159-185`。