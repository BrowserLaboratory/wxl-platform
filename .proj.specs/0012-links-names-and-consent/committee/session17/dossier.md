# Epic 0012 委員會：第十七次會議（T-0095：新擬的訊息字樣、條件 4 的做法、推翻第三次會議的一句固定文字）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0095 的 draft PR #145（3d9203c）：規格第 10 版、test plan 第 3 版、第三版 hook 原型與量測，還沒有產品程式或測試。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

第十六次決議（`.proj.specs/0012-links-names-and-consent/committee/session16/decision-16.md`）要求作者重寫幾句說了 hook 不知道的事的訊息，並規定新擬的 canonical string 要先給委員會看過。這次只審這些。

## 先讀
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D11、HK1–HK9（canonical strings）、X21、R10、L31–L34、E16
- `.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md`（含條件 4 的量測）與最新的 `review/prototype-T-0095-hook*.patch`
- `docs/reviews/test-plan-T-0095.md`（第 3 版）的 B5–B11
- `docs/adr/0011-cannot-tell-means-refuse.md`
- 第三次會議的決議（`committee/session3/decision-3.md`）中關於 Node 不能啟動時固定文字的部分

## 要決定的事
1. **HK3、HK6、HK7、HK8、HK9 的字樣**（含各自的 `<state>`／`<what>` 清單與 HK9 的兩種結尾）：逐句判斷，在它會被印出的**每一個**狀態下，這句話是否只說 hook 知道的事、指示是否安全（老師照做不會弄丟東西）、有沒有兩句同時印出時互相矛盾。對每一句投「通過」或「要改」，要改的寫出哪幾個字、在哪個狀態下不成立、建議的字樣。
2. **條件 4 的做法**：push 之後找不到自己的 stash entry 時，改看變更還在不在工作目錄；不在就停下印 HK9，並指向 `git stash list` 與 `git fsck --no-reflogs`。通過／要改；請找它會判斷錯的狀態（例如變更只有刪除、只有權限、只有連結、與 index 相同、被別的程式同時改動）。
3. **Node 不能啟動時**：HK3、HK6、HK9 改成仍印絕對路徑，由 bash 的 `printf %q` 寫成 ASCII；這取代第三次會議定的固定文字（只印資料夾名稱）。通過／要改；請確認 `printf %q` 在 bash 3.2 與 5 對控制字元、非 ASCII、空白的輸出是否如規格所說，以及與 plain form 不同是否需要在訊息裡說明。
4. test plan 第 3 版的 B5–B11 有沒有哪一句新字樣沒有被全文比對到，或哪一個狀態沒有案例。

## 請交的回覆
台灣繁體中文，精簡。一張表：HK3、HK6、HK7、HK8、HK9、條件 4、Node 不能啟動各一列：**票**（通過／要改）、理由、證據（檔案行號，推論請標明）、要改時的建議字樣。然後第 4 項的清單（沒有就寫「沒有發現」）。最後一句：可以定案／改哪幾項之後可以。只輸出回覆本身。
