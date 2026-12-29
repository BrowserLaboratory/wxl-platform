# T-0095 第 5 階段：要委員會決定的問題

**已由第十五次會議回答**（[`decision-15.md`](../committee/session15/decision-15.md)）：TQ1 採新的 E 案，TQ2～TQ8 照建議，附更正與條件。之後的兩題在 [`T-0095-questions-2.md`](T-0095-questions-2.md)。

日期：2026-12-29，基準 `0c064f3`。證據在 [`measure-T-0095.md`](measure-T-0095.md)。計畫（`docs/reviews/test-plan-T-0095.md`）先照「建議」寫，定案前不實作。

## TQ1 驗證期間 `_redirects` 被別的程式改過時，要不要蓋回舊版

- **規格**：D11 說從 stash 開始的每個失敗出口都把 commit 前的版本放回，只有「已經是那些內容」才不動。
- **事實（實測）**：stash 之後、hook 寫入之前，若有別的程式（編輯器存檔、`pnpm dev`）把新內容存進 `_redirects`，然後驗證拒絕：現在的 hook 留著新內容；照 D11 字面做的原型蓋成舊版，新內容沒有備份，也沒有訊息。這段時間是驗證加產生的時間。
- **選項**：A. hook 自己還沒寫入時，只在檔案**不在**的時候放回；已經寫入之後照 D11 一律放回。L31 列的案例都是「stash 弄丟了」，不受影響（原型 27 個狀態只有這一個結果不同）。B. 照字面。代價：這個 epic 會新增一種資料遺失。C. 照字面放回，但先把現在的內容另存並印出位置。代價：多一段訊息與一條規則。
- **建議 A**。剩下的窗口：hook 寫入之後、`git add` 結束之前的修改仍會被蓋掉，和現在相同。

## TQ2 HK5 刪不掉時的狀態字樣

- **事實（實測）**：commit 前沒有 `_redirects`，寫入後 `platform/public` 不可寫、`git add` 又失敗時，路徑本身沒有問題，但刪不掉。HK5 的 `<state>` 沒有適用的字樣；HK3 有 `could not be written`。
- **選項**：A. 加 `could not be removed`。B. 沿用 `could not be written`。
- **建議 A**。

## TQ3 第一次檢查看 index 時，要不要管工作目錄有沒有那個資料夾

- **規格**：D11 與 L26 只說「工作目錄是資料夾，index 是連結或檔案」。
- **事實（實測）**：工作目錄**沒有** `platform/public`、index 裡是連結時，stash 會把連結放進工作目錄。照字面做，hook 要跑完 stash、驗證與產生，才在第二次檢查以 HK2 停下。
- **選項**：A. index 裡是連結或檔案就由 HK1 停下，不管工作目錄。B. 照字面，留給 HK2。
- **建議 A**：更早停、什麼都沒動，程式也少一個條件。
- 附帶：index 是 gitlink 時不另外寫訊息，git 自己會拒絕，實測什麼都沒少。

## TQ4 L6 與 L8 對「根目錄不能搜尋」的說法不一致

- L6：根目錄沒有搜尋權限時，A0「names every fixed path of the run」。L8：上層資料夾看不到時只列那個資料夾一次，底下不看。根目錄不能搜尋時，`.vitepress`、`platform` 這些資料夾本身就看不到，兩句不能同時成立。
- **選項**：A. 照 L8：根目錄的檔案與它們的暫存路徑各列一次，其他的列最上層的資料夾。L6 的句子改成「每個固定路徑，或它上面第一個看不到的資料夾」。B. 照 L6：這種情況例外，逐一列出每個檔案。
- **建議 A**。

## TQ5 FL1 的資料放在哪裡，預覽要不要換時態

- 「Schemas」只說 `ForkInitResult` 多一個 `actions`，但 FL1 由命令列印出，需要引擎交出連結清單。
- **建議**：加 `skippedLinks: string[]`（排序，沒有就是空陣列）。預覽也印同一句 `were not followed`：預覽的走訪確實沒有跟隨連結，句子是真的，時態表也沒有列它。create-wxl 不讀這個欄位。

## TQ6 HK1 與另外兩個「什麼都不改」的拒絕的先後

- 規格沒寫。hook 在動手前還有兩個拒絕：W8（`git commit <path>`）與 O6（第一個 commit 有沒 stage 的檔案）。
- **建議**：W8 → HK1 → O6。W8 說的是這種 commit 形式不能用，與檔案無關；O6 會叫老師把 `platform/` 底下全部 stage，若那裡有連結，照做就把連結也 stage 進去，所以 HK1 要在它前面。

## TQ7 覆寫表要補的既有契約

規格的覆寫表沒有列，但實測一定會變：

| 測試 | 為什麼變 | 建議 |
|---|---|---|
| 0011 F15（6 個） | 用「暫存路徑是資料夾」造出寫入失敗，現在由 A0 先擋（R3） | 契約不變。改由測試傳入的 `redirectsFor` 在第一次檢查之後才放上那個資料夾，Windows 也照跑 |
| 「an uncaught failure ends the command with exit 1」 | 用「README 是資料夾」造出沒接住的例外 | 契約不變。改成產生器沒有匯出 `redirectsFor` |
| 0004 T2 的「a doc-anchor path that is a directory makes runForkInit throw」 | 那是 A0 | 改成 A0；仍要證明什麼都沒寫 |
| 0011 F12（2 個）、H2 by flag（2 個） | 預覽與執行的警告時態不同（D13），與 0004 T56 同一件事 | 比對時只換那一句 |
| 0011 L10 命令列（2 個） | 清單格式（D13），與 0004 T58 同一件事 | 期望值換成新格式 |

**建議**：照上表改，並補進覆寫表。

## TQ8 已知限制，請確認可以接受

1. 靶場本來沒有 `platform/public/` 時，hook 失敗後會留下它建立的空資料夾。現在就是這樣，git 看不到空資料夾。
2. `git add` 執行中被訊號打斷、但已經寫進 index 時，工作目錄放回舊版，index 是產生的版本。現在就是這樣，沒有內容遺失。
3. Windows：hook 的三次檢查沒有在 Windows 上測；CI 的 Windows job 不跑 hook 的測試。`fork:init` 的 A0 在 Windows 上只測資料夾、junction 與檔案，不測檔案連結、FIFO 與權限。
4. 放回時的「看完」到 `cp` 之間若有人換上連結，仍會寫穿。這是 TB1 已寫的「檢查與使用之間」，三次使用都一樣。
5. HK3 留下的備份不會自動清掉，README 會寫怎麼取回與刪除。
