> 委員會第五次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-4.md`](../questions-4.md)。

# Epic 0012 委員會：第五次會議的補充題（T-0040）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（共五位，各自獨立作答）。你所在的資料夾是 repository 的唯讀副本（spec 第 4 版，e401218）。**只讀檔、不改檔、不執行會寫入的指令、不連網。**

## 題目
票 T-0040（`.proj.tickets/0007-gh-pages-range-fixes/T-0040-scaffold-write-failure-status.md`）：`create:challenge` 寫到一半失敗時沒有自己的結束碼。它的狀態是 `pending`，是使用者 2026-10-24 決定延後的；`revisit_when` 是「有 epic 再次改到 `create:challenge`，或有老師回報寫了一半的題目資料夾」。epic 0012 的 F2（拒絕保留名稱、問 git）與 F6（拿掉 flask 樣板的啟動區塊）都會改 `create:challenge`，所以重新檢視的條件成立了。epic 0011 也遇過一次，當時維持 pending（0011 的 D21）。

| 選項 | 代價 |
|---|---|
| **A** 維持 `pending`，補記這次看過 | 磁碟滿了這類情況，仍會留下寫了一半的題目，結束碼 1 卻說沒寫 |
| **B** 併進 epic 0012 改 `create:challenge` 的那張票 | 要新增一種結束碼與訊息，spec 沒有寫，也沒有經過對抗式審查（兩輪上限已用完） |

請讀 T-0040 的票檔、`scripts/create-challenge.ts` 的寫入段落，以及 epic 0012 的 `traceability.md` 裡 F2 新增的寫入前檢查（問 git、名稱規則）會不會改變「寫到一半」的情況，再作答。也請考慮 ADR-0011（`docs/adr/0011-cannot-tell-means-refuse.md`）與同一個 epic 裡 `create:translation` 已有的結束碼 3（寫到一半）。

## 請交的回覆
台灣繁體中文，Markdown：
- **票**：A／B／新選項
- **理由**：2～4 句，含對老師的影響與代價。
- **證據**：檔案與行號。
- **反對另一個選項的最強理由**：1～2 句。
- **epic 0012 的改動會不會讓這個缺口變大或變小**：一句，附行號。
只輸出回覆本身。
