**票：D。** T-0096 可依 VA3 新增的 `analyze: ` 前綴，僅在 L2 的 `formatHuman` 對 VA1 套用 `plainForm`；這是根據各種 L2 理由前綴所作的**推論**，應以測試固定。跳脫只發生在人類可讀輸出，JSON 仍取原始 `reason`；T-0097 再以完整的 X9、X10 處理取代這個特例，不會重複跳脫。現有 `plainForm` 確實不跳脫 U+202E；完整集合由 T-0097 實作，因此 A、C、D 若不提前搬移該工作，T-0096 都須明訂這項暫時限制。

**證據：**`traceability.md:69,198,253-257,328-329,591`；`scripts/challenge-verify.ts:317-344,509-519,542-550`；`.vitepress/layout-error.ts:16-21,40-55`；`T-0097-terminal-output-escaped.md:20-31`。

**須同步修訂：**

- **T-0096 票檔** `T-0096-gate-and-hook-agree.md:28-29`：明列 L2 的 VA1 人類可讀輸出在本票跳脫、JSON 保留原值；測試計畫 `test-plan-T-0096.md:31-35` 加上 VA1 輸出比對，並將 U+202E 的跳脫期待留給 T-0097。
- **T-0097 票檔** `T-0097-terminal-output-escaped.md:22-24,30-31`：註明擴充跳脫集合、接手 X9 其餘輸出及 X10，並以完整處理取代 T-0096 的特例。
- **規格與分工表** `traceability.md:198,255,264,326-329,591`：寫清暫時集合、VA1 的輸出邊界、JSON 原值與 X7–X9 的分票責任；X10 仍屬 T-0097。同步更新 `spec.en.md:86-90,123-124`、`spec.zh-TW.md:60,87-88` 及 `tickets.md:13-14,51-56,77-82`。