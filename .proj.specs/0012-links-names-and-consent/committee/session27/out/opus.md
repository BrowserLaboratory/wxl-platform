（下文「規格」＝`.proj.specs/0012-links-names-and-consent/traceability.md`。「實測」＝Node v24.22.3 上用 `node -e` 只呼叫 `parseArgs`；沒有執行專案的指令或測試，指令的輸出由讀程式碼推得。）

## 1. 票：A
- **規格的上位條文本來就是 A，X1、X4 是寫漏。** D18（65 行）：印錯誤訊息而不印 stack 的出口，明列 `create:translation`，自己的訊息照印，「any other message is relayed text … after the tool's own words」。名詞表（40 行）把 relayed text 定義成「這個 repository 沒有寫的文字」，Node 的訊息正是。`create:challenge` 沒列在那個括號裡，但 `catch` 同一形狀（`create-challenge.ts` 與 `create-translation.ts:143` 都是 `Error: ${message}\n${USAGE}`），同法處理是推論。
- **B 違反 E9（629 行）。** `--name --locale ja` 的外來值沒有跳脫集合裡的字元，輸出應該與以前逐位元組相同；例外清單有「the mark of relayed text」，沒有「換行變成 `\n`」。B 也把 Node 給老師的提示擠成一行。
- **C 違反 E8（628 行），也違反 relayed text 的目的**（「no line of it can pass for a line of the tool」）。實測：`--x<LF>[pre-commit] ok` 與位置引數 `p<LF>[pre-commit] ok` 都讓訊息的第二行以 `[pre-commit]` 開頭。E19（639 行）字面上只管 `challenge.yaml` 與說明頁，所以 C 不算違反 E19 的字面。
- 風險低：這種引數是使用者自己打的。選 A 主要是為了規則一致，代價只有兩個標記。

## 2. 其他指令（以選 A 為前提）
| 指令 | 引數錯誤走到哪裡 | 規格的形式 | 要改列嗎 |
|---|---|---|---|
| `challenge:retype` | Node 的錯不是 `RetypeArgError`，落到最外層 `catch` 印 stack，exit 3（`challenge-retype.ts:439`） | X13「the error's stack」、X22：relayed，自成一段，每行有標記 | 否 |
| `challenge:verify` | 同上，exit 1（`challenge-verify.ts:596`）；X9 只管自己的 `--agents`、`--layers` 訊息 | X10 的 `err.stack`、X22：relayed | 否 |
| `redirects:generate` | `parseArgs` 在 `try` 之前（`generate-redirects.ts:683`），沒有人接 | X22 末段已寫明「its argument errors … are this row's」：relayed；X15 不適用 | 否 |
| `fork:init` | 每個 Node 錯誤都改寫成自己的一行訊息（`fork-init.ts:364`） | X18：quoted，沒有 Node 的原文 | 否 |

- 選 A 之後，凡是印出 Node 原文的指令都是 relayed；差別只在前兩個建立指令接在 `Error: ` 後且沒有 stack，其他三個印整個 stack。`fork:init` 不印原文，不算例外。選 B 則只有兩個建立指令是 plain。
- 實測：允許位置引數時（retype、verify），未知旗標的訊息多一段「To specify a positional argument…」，仍可含換行；stack 開頭就帶著整段訊息，所以要逐行標記整個 stack，不能只處理第一行。
- retype、verify 把打錯旗標當成未接住的錯誤（印 stack、retype 還是 exit 3），對老師不友善，但那是今天的行為，不屬於這張票，不改。
- `challenge:validate`、`analyze`、`keygen`、`verify:blind` 直接讀 `process.argv`，沒有這種錯誤。

## 3. 要補的案例
1. `create:translation --name --locale en`（改 T1 (9) 第 430 行那一則）：期望值寫成字面的三行，第二、三行以 `  | ` 開頭，用法說明沒有標記。其他用 `parseMessage` 的一行案例不變。
2. `create:challenge --name --backend flask`：同樣三行，接著原本的用法說明，exit 1，沒有寫入任何檔案。
3. 兩個建立指令各跑一次 `--x<LF>[pre-commit] ✓ demo<U+001B>`：沒有一行以 `[pre-commit]` 開頭，第二行是 `  | [pre-commit] ✓ demo\u001b'`。

實作提醒：兩處 `catch` 用現有的 `messageAfter`（`layout-error.ts:100`），自己寫的引數錯誤標 `isOwnText`；值要在組訊息時就跳脫（X1 plain、X3 quoted）。不要整段 `plainForm`，也不要靠訊息文字判斷是誰寫的。

## 4. 規格要改的列
- **X1**：來源欄刪去「Node's argument errors; 」，形式仍是 plain。
- **X23**（`create:challenge` 的 relayed 列）：來源改為「keygen's output after it failed; GI2's text; Node's argument errors」；形式改為「relayed; the argument errors after `Error: `」。
- **X4**：來源欄刪去「Node's argument errors; 」，形式仍是 plain。
- **X24**：來源欄末尾加「; Node's argument errors」；形式欄末尾加「; relayed, after `Error: `」。
- **D18** 的括號：`create:translation` 後加「, `create:challenge`'s argument errors」。
- **E19**：輸入欄加「; an argument of `create:challenge` and `create:translation` with a line feed before that text」，指令欄加 `create:challenge`；期望值不變。
- X9、X10、X13、X15、X18、X22、E8、E9 不改。0011 的 T1 理由 1（「Node's `parseArgs` message」）講的是內容，也不必改。
