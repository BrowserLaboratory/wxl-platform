> 委員會第三次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-2.md`](../questions-2.md)。

# Epic 0012 委員會：第三次會議（Q8、Q9 與 R9～R11）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（共五位，各自獨立作答，彼此看不到對方）。你所在的資料夾是 repository 的唯讀副本，內容是 spec 第 2 版的 commit（65c2a20）。**只讀檔、不改檔、不執行會寫入的指令、不連網。**

前兩次會議的決議在 `.proj.specs/0012-links-names-and-consent/committee/`（`decision.md`、`decision-2.md`；若第二份不在該資料夾，以 `traceability.md` 的內容為準）。spec 作者這次問兩題，並請委員會確認三項新增的規範內容。

## 兩題（全文）

| # | 問題 | 選項與代價 | 建議 | 證據 |
|---|---|---|---|---|
| Q8 | `scripts/fork-init.ts` 要用跳脫函式，但它是單檔出貨：create-wxl 把它去掉型別後放成 `dist/fork-init.mjs`，靜態 import 只能有 `node:*` 與 `yaml`。函式從哪裡來？ | **A** 在 `fork-init.ts` 留一份逐字的副本，由測試比對三份的輸出相同。做法和 `LOCALES` 一樣，發布流程不用改；代價是第三份副本，改規則時要改三處，漏改由測試抓到。**B** 改 create-wxl 的打包，把相依檔一起放進 `dist/`：只有兩份；代價是引擎不再是單檔，發布檢查（X7、X8、`engineSha256`）、`source.json` 的格式與 0005 的契約都要改，而且引擎是 `bin` 最先載入的檔，比產生器的副本更早。**C** 由呼叫的一方傳進去，像 `redirectsFor` 那樣：沒有副本；代價是引擎的每個入口都要多帶一個參數，解析參數時的錯誤（`parseForkInitArgs`）也要帶，漏傳就會印出原始字元 | **A** | `create-wxl/src/publish.mjs` 的 `prepareDist`（引擎單檔去型別）；`scripts/fork-init.ts` 的 `LOCALES` 註解與 0011 的 D8；0005 的 D10、「Package and publishing」 |
| Q9 | `challenge:analyze` 有發現（啟動伺服器）時，結束碼要不要改成 1？ | **A** 改成 1：和 `challenge:verify` 一致，只看結束碼的人也知道有問題；代價是改掉一個既有的對外行為，而且決議 D7 只談 verify 與 hook。**B** 維持現在：驗證錯誤是 1，其餘是 0；發現照樣印出來。代價是單獨用這個指令、又只看結束碼的人會漏掉，不過 L2 與 hook 都會擋 | **B**。這是查看用的指令，把關的是 L2 與 hook；CI 也沒有執行它 | `scripts/challenge-analyze.ts` 檔頭的「Exit code 0 on success, 1 on validation failure」；`.github/` 裡沒有 `challenge:analyze`；L2 與 hook 呼叫的是函式，不是這個指令 |

## 三項新增內容
在 `.proj.specs/0012-links-names-and-consent/traceability.md` 的「Decisions the resolution does not hold」：
- R9：轉送的外來文字（例如 YAML 套件帶程式碼框的訊息、被轉印的 stack）保留它的換行；理由是被轉送輸出的工具自己會跳脫名稱，名稱無法在那裡多加一行。指向 Vocabulary、E7、E8。
- R10：hook 自己印出的路徑改經產生器裡已有的 helper 產生句子；Node 不能執行時，那一行不印路徑。指向 X21、HK4。
- R11：只有 `import uvicorn`、沒有呼叫 `run` 的題目一樣會壞（作者補量：503，`ModuleNotFoundError`；把 uvicorn 宣告進 packages 之後 `uvicorn.run` 仍 503，event loop 已在執行），但它**不列為 finding**：委員會的規則管的是呼叫。列為已知限制，由 L3 抓到。指向「Server start」與 V4。量測在 `.proj.specs/0012-links-names-and-consent/review/measure-server-start.md`。
請讀到它們指的列與章節再判斷，需要時自行讀 `scripts/`、`.vitepress/`、`create-wxl/src/` 查證。

## 請交的回覆
台灣繁體中文，Markdown。

### Q8、### Q9 各寫：
- **票**：<選項代號或新選項>
- **理由**：2～4 句，含實作與維護的代價，以及對老師的影響。
- **證據**：你自己讀到的檔案與行號。
- **反對其他選項的最強理由**：1～2 句。
- **題目有沒有錯漏**：有就指出並附行號，沒有寫「無」。

### R9、### R10、### R11 各寫：
- **票**：同意／反對／同意但要修改（寫出修改）
- **理由**：1～3 句，附行號。R9 請特別回答：被轉送的文字若含有來自靶場檔案的內容（例如 YAML 錯誤訊息引用的那一行），保留換行會不會讓檔案內容在終端機上偽造出一行像是工具自己印的訊息；需不需要讓每一行轉送的文字帶固定的前綴或縮排。R11 請回答：`import uvicorn` 該不該也列為 finding，還是留給 L3。

最後一節「其他」：spec 第 2 版裡你認為與前兩次決議不符或自相矛盾的地方，最多 3 項，各附行號；沒有就寫「無」。只輸出回覆本身。
