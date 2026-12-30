# Spec 0012 第 15 版（T-0097）：新增的規範內容與自審

日期：2026-12-30。來源是委員會第二十六次會議（[`../committee/session26/decision-26.md`](../committee/session26/decision-26.md)）、第二十七次會議（[`../committee/session27/decision-27.md`](../committee/session27/decision-27.md)）與審查 PR 的第二十八次會議（[`../committee/session28/decision-28.md`](../committee/session28/decision-28.md)）。**沒有經過對抗式審查**，列在 PR 描述裡。

| # | 新增或改寫 | 自審 | 出口 |
|---|---|---|---|
| 1 | R10：`--plain-form` 逐條解碼，解不開的印空行、最後失敗 | 合法的空路徑也是空行，但不算失敗；git 不會給空路徑，所以 hook 不必分辨。HK3、HK6、HK9 每次一條，結果不變 | R10、E-1 |
| 2 | R10、HK4、X21：不是 UTF-8 的那一條用 `%q` 加既有的尾句 | 和「Node 不能執行時用固定文字」分得開：前者有一個空行，後者那一行不存在 | HK4、E16 |
| 3 | HK4：同一個迴圈的行一起印，在下一次呼叫 git 之前 | 行的先後可能和今天不同，已列進 E9 的例外 | HK4、E9 |
| 4 | D18：錯誤用 `isOwnText` 標明是不是自己的文字，途中不改寫 `message` | 和「own lines」的定義一致；和 X22 相衝的只有產生器自己的 `catch`，X22 寫了例外與範圍 | D18、X2、X15、X18、X22、X24 |
| 5 | X19：CW-E16 拿到原文，只 quoted 一次 | 和 D18 一致，create-wxl 不用改 | X19 |
| 6 | D18：寫進檔案的值不跳脫 | 今天就是如此，寫明是為了擋住寫錯的做法 | D18 |
| 7 | X10 收 `analyze errors: `；Schemas、E12 說明 `reason` | 和 TQ16 不衝突：`analyze: ` 開頭的仍是 X9。「讀回原值」的例外逐一列出 | X10、E12、Schemas |
| 8 | Exits 補字：X1、X11、X12、X13、X14、X17、X18 | 都是現有的出口；只有 X11 的 `blind` 與 X17 的 `SITE_BASE` 是新列入的 | Exits |
| 9 | Not covered 補五項 | 每一項都寫明是誰印的 | Exits |
| 10 | 覆寫表三列 | T-0096、T-0100、T-0101 的案例；0010、0005、0004 的早就在表上 | "Overridden contracts" |
| 11 | X1、X4 的「Node's argument errors」移到 X23、X24，改成轉送文字；D18、E19 補例子 | 名詞表本來就把不是這個 repository 寫的訊息定為轉送文字，plain 是寫漏。自己寫的引數訊息不變 | X23、X24、E19 |
| 12 | 覆寫表再補四列的內容：COPIES、N49、T8 兩例、T1 (9) | 核准後追加的 ✎，5 案。前四案由主席依第二十六次決議核准，沒有另開委員會；最後一案是第二十七次決議 | "Overridden contracts" |
| 13 | TB2 點名集合以外看不見的字元 | 第二十八次決議的定稿，逐字照抄。只說明限制，集合不變；`spec.en.md`、`spec.zh-TW.md` 的 TB2 沒有列出限制的明細，不用同步 | TB2 |
| 14 | E9 的例外加上 A8 的舊網址 | 只有非 ASCII 的舊值不同；ASCII 的逐位元組相同，由既有案例比對 | E9、E8 |

## 決議沒有逐字寫到、作者的讀法

1. 決議引用的幾個行號和現在的程式不同。實際位置是 `challenge-validate.ts:381`、`challenge-numbers.ts:208`、`config.ts:108`、`challenge-keygen.ts:575`，就是決議說的那四處。
2. 「一條 HK4 都沒有」的案例用檔案收集路徑，不用陣列，bash 3.2 的問題就不會出現；案例仍照決議保留。
3. 決議條件 5 要求 create-wxl 的網站名稱含 U+00AD 時寫入原字元。**前提不成立**（實測）：引擎拒絕所有格式字元。改測「拒絕時印代碼」與「👨‍👩‍👧‍👦 照原樣寫入」。
4. A8 的舊網址含非 ASCII 字元時，原本把 UTF-8 的位元組當成 latin1 印出（亂碼，實測）。E8 要求印得出是哪個值，所以改成印原本的文字。**第二十八次會議接受**，已列進 E9 的例外（上面第 14 列）。
5. 產生器的 `--relayed`（X25 用）是新的內部入口，和 `--plain-form` 同類，規格只寫「through Node」。**第二十八次會議接受。**
