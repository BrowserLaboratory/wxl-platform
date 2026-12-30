# Spec 0012 第 16 版（T-0098）：新增的規範內容與自審

日期：2026-12-30。來源是委員會第二十九次會議（[`../committee/session29/decision-29.md`](../committee/session29/decision-29.md)）；第 7 列來自第三十二次會議（[`../committee/session32/decision-32.md`](../committee/session32/decision-32.md)）。**沒有經過對抗式審查**，只有下面的自審。D1～D28 與 AC 都沒有改。

| # | 新增或改寫 | 自審 | 出口 |
|---|---|---|---|
| 1 | Q-kind：`range.json` 不能用、而 `fork:init` 的預覽沒有提到它時，agent 自己用一句話說明，再進 Q-run | 有提到時照舊只轉述，兩種情形不重疊；預覽停下時不會走到這一句。兩個參數都沒有時 `fork:init` 結束碼是 0（實測） | C2、C15 |
| 2 | Q-cost：設回原來的主語系不問 | 這一次仍有 Q-run；之後再換一次時照問。和「選的語系不同就問」相衝，所以寫成例外 | C2 |
| 3 | Q-cost：中文全文 | 逐字取自決議。「hook 會擋」加上了條件（主語系已經換過去、說明頁還沒補齊並 stage），比表格裡的英文準；兩者不相反 | C2 |
| 4 | Q-delete：寫到一半停下時也問，第一行另有一句 | S6 本來就要求問；只換第一行 | C2、C3 |
| 5 | C10、C12：提議代做也是違反 | 和「says that this skill does not do it」一致 | C10、C12 |
| 6 | C15：`fork:init` 沒有提到它的情形 | 就是第 1 列的執行驗證 | C15 |
| 7 | 覆寫表加一列：0007 的 Z1 在兩份 wxl-fork-init 與 `sentence-map.test.ts` | S8 在第 5 版就和 Z1 相衝，當時沒有列進覆寫表；作者漏查，由 CI 抓到。測試仍釘住完整的句子，沒有放寬；Z1 在其他檔案不變 | C3 |

`spec.en.md` 與 `spec.zh-TW.md` 只改狀態那一段：正文沒有寫到這幾格的細節。
