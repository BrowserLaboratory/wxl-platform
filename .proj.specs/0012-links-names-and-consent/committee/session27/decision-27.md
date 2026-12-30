# 第二十七次決議：Node 的引數錯誤用哪一種形式（T-0097）

日期：2026-12-30。對象：`adff5f6`。委員：主席、opus、astra、sol、neon，五位都有回覆，一輪。主席的模型是 Opus 5.6，可能和 opus 相同，兩票的獨立性較弱。

**決議：A，5：0。** `create:challenge` 與 `create:translation` 印 Node 的引數錯誤時用轉送文字，接在 `Error: ` 後：第一行不變，之後每行前面有 `  | `。用法說明維持工具自己的行。我們自己寫的引數訊息不變（`create:challenge` 是 plain，`create:translation` 的值是 quoted）。

理由：D18 與名詞表本來就把「不是這個 repository 寫的訊息」定為轉送文字，X1、X4 的 plain 是寫漏。B 讓沒有特殊字元的一般錯誤也變樣，違反 E9（opus）；C 讓引數裡的換行做出一行假的工具訊息。

## 要做的事

1. **案例**：
   - 兩個建立指令各一：`--name` 後面忘了給值，三行全文、用法說明沒有標記、結束碼 1、什麼都沒寫。`create-translation-run.test.ts` 的 T1 (9) 那一則改期望值（✎，核准）。
   - 兩個建立指令各一：未知選項含 LF、`[pre-commit] ✓ demo` 與 U+001B：沒有一行以 `[pre-commit]` 開頭。
   - 自己寫的 `Invalid --name …` 含 LF 時仍是一行。
2. **怎麼分辨**：看錯誤是不是我們標明的，不看訊息的文字。
3. **規格**：X1、X4 刪去「Node's argument errors」，移到 X23、X24，形式寫「relayed, after `Error: `」；D18 的例子加上 `create:challenge` 的引數錯誤；E19 的輸入加上這兩個指令含換行的引數；覆寫表補 T1 (9)。

## 其他指令（四位委員讀碼，結論相同）

`challenge:retype`、`challenge:verify`、`redirects:generate` 的引數錯誤走 X22 的堆疊，已是轉送文字；`fork:init` 改寫成自己的訊息，依 X18 是 quoted。都不必改。前三個把打錯的旗標當成沒接住的錯誤印堆疊，對老師不友善，是今天的行為，不屬於這張票。
