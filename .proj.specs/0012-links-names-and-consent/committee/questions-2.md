# 給委員會的第二批問題（第 2 階段，第二次會議第三節的第 10、11 項）

日期：2026-12-29。`main` = `c342057`；spec 草稿是第 2 版。答案回來之前，草稿照建議寫，並標記「waits for the committee」。兩題都不會讓審查的對象明顯變動：矩陣裡只有 E17 與 V12 兩列跟著答案走。

| # | 問題 | 選項與代價 | 建議 | 證據 |
|---|---|---|---|---|
| Q8 | `scripts/fork-init.ts` 要用跳脫函式，但它是單檔出貨：create-wxl 把它去掉型別後放成 `dist/fork-init.mjs`，靜態 import 只能有 `node:*` 與 `yaml`。函式從哪裡來？ | **A** 在 `fork-init.ts` 留一份逐字的副本，由測試比對三份的輸出相同。做法和 `LOCALES` 一樣，發布流程不用改；代價是第三份副本，改規則時要改三處，漏改由測試抓到。**B** 改 create-wxl 的打包，把相依檔一起放進 `dist/`：只有兩份；代價是引擎不再是單檔，發布檢查（X7、X8、`engineSha256`）、`source.json` 的格式與 0005 的契約都要改，而且引擎是 `bin` 最先載入的檔，比產生器的副本更早。**C** 由呼叫的一方傳進去，像 `redirectsFor` 那樣：沒有副本；代價是引擎的每個入口都要多帶一個參數，解析參數時的錯誤（`parseForkInitArgs`）也要帶，漏傳就會印出原始字元 | **A** | `create-wxl/src/publish.mjs` 的 `prepareDist`（引擎單檔去型別）；`scripts/fork-init.ts` 的 `LOCALES` 註解與 0011 的 D8；0005 的 D10、「Package and publishing」 |
| Q9 | `challenge:analyze` 有發現（啟動伺服器）時，結束碼要不要改成 1？ | **A** 改成 1：和 `challenge:verify` 一致，只看結束碼的人也知道有問題；代價是改掉一個既有的對外行為，而且決議 D7 只談 verify 與 hook。**B** 維持現在：驗證錯誤是 1，其餘是 0；發現照樣印出來。代價是單獨用這個指令、又只看結束碼的人會漏掉，不過 L2 與 hook 都會擋 | **B**。這是查看用的指令，把關的是 L2 與 hook；CI 也沒有執行它 | `scripts/challenge-analyze.ts` 檔頭的「Exit code 0 on success, 1 on validation failure」；`.github/` 裡沒有 `challenge:analyze`；L2 與 hook 呼叫的是函式，不是這個指令 |
