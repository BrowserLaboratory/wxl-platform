# T-0100 送委員會的問題

> **已由委員會第二十三次會議決定**（[`committee/session23/decision-23.md`](../committee/session23/decision-23.md)）：TQ25 A 加這次執行的識別碼、TQ26 A、TQ27 A、TQ28 B、TQ29 照建議。下面是送審時的原稿。

日期：2026-12-30。事實的出處是 [`measure-T-0100.md`](measure-T-0100.md)（macOS、git 2.54.0、bash 3.2.57），test plan 是 [`docs/reviews/test-plan-T-0100.md`](../../../docs/reviews/test-plan-T-0100.md)，反方檢查在 [`docs/reviews/test-plan-T-0100-challenge.md`](../../../docs/reviews/test-plan-T-0100-challenge.md)。編號接在 TQ24 之後。

**沒有新的訊息字樣要定稿**：HK9 照抄（已用程式比對，規格裡的三段和第十七次決議逐字相同），其餘用既有的句子。只有 TQ27 選 B 時才需要一句新的，草稿附在那裡。

## TQ25：什麼樣的 id 才算 hook 自己的 entry

- **事實**：今天只看「`refs/stash` 變了」。別的程式（包含別的 worktree，`refs/stash` 是共用的）在 push 之後、hook 讀取之前也 stash 時，hook 把**它的** entry 套用到工作目錄再刪掉，自己的留在清單，回傳 0、沒有訊息（實測）。push 之前讀不到、之後又讀得到時，老師原有的 entry 也會被套用（實測）。
- **票的 Notes 有兩條互相衝突**：astra 要先確認物件存在而且是 stash 的結構；opus 說指到不存在的物件時「不是這個狀態」，照舊印 W9。做了前者，後者就會變成 HK9。實測 W9 在這裡給的 `git stash apply <id>` 用不了，HK9 的建議找得到真的那一個。
- **A**：確認三件事：是有兩個以上上一代的 commit、第一個上一代是現在的 `HEAD`、主旨以 hook 的字樣結尾。不符合就當作沒找到，往 HK9 的判斷走。
- **B**：只確認 stash 的結構。別人的 entry 也是 stash，上面兩種狀態照舊發生。
- **C**：不確認。
- **建議 A**。代價：別人剛好在那一刻 stash 時，原本會成立的 commit 改成停下並印 HK9（兩個 entry 都還在）。同一個 `HEAD` 上另一個 hook 的 entry 仍分不出來，列為已知限制。

## TQ26：只暫存一個新的上層連結時，由誰擋、說什麼

- **事實**：第二十次會議採用的推論（觸發就夠，產生器會以 PL-E07 停下）**不成立**：觸發之後產生器回傳 0，commit 成立（實測）。`platform/challenge` 只有在還有說明頁時才停，理由也不是連結。
- **A**：`generate-redirects.ts --staged` 檢查 index：`platform/challenge`、`platform/<L>`、`platform/<L>/challenge` 是連結就印既有的 PL-E07、結束碼 1。和 `challenge:validate`、build 的句子相同；驗證排在它前面，所以同時改到題目時仍是 GI4，N50 不變。
- **B**：在 hook 的第一次檢查用 HK1。比較早停下、bash 就能做；代價是同時改到題目時 GI4 也會變成 HK1，要改 T-0099 剛定的列與案例。
- **C**：不擋，把 N50 的句子留成已知限制。
- **建議 A**（原型做過，六種連結都量過）。代價：`HEAD` 裡早就有這種連結的靶場，之後每個會觸發 hook 的 commit 都會停下，不只是新增連結的那一個；那個靶場今天 `redirects:generate`、`docs:build` 就已經以 PL-E07 失敗（實測）。這個選項改兩處：hook 的觸發條件，與產生器的檢查；只做前者擋不住。只移除連結的 commit 照樣成立。

## TQ27：刪除之前的窗口

- **事實**：沒有不靠名稱的刪法（五種都試過）。但 `git stash drop` 會印出它刪了哪個 id，事後看得出刪錯，`git stash store` 可以放回。窗口大約是啟動一個 git 行程的時間（約 10 毫秒）。
- **A**：照第十九次決議的「沒有就維持限制」，留在 TB1。
- **B**：刪錯就放回，然後照 HK8 說自己的沒刪掉。代價：靠解析 git 的輸出；放回的 entry 會排到最上面；放回也失敗時要一句新的訊息，草稿：`[pre-commit] ✗ The hook ran git stash drop for its own stash entry, but git removed <id> instead, which something else had just stashed, and the hook could not put it back. To put it back, run: git stash store <id>`
- **建議 A**。第十九次決議已經說過沒有辦法時就維持限制，而 B 要多一段機制和一句訊息。**反對的理由也要看**：TQ25 的 A 只處理 push 之後認錯的那一個窗口，這是另一個；worktree 共用 `refs/stash`，本專案又常有幾個 session 同時工作，遇到時別人的 entry 會無聲消失。實際發生的頻率沒有量。

## TQ28：同一類失敗，push 之前與驗證之前也有

- **事實**：第十九次交過來的是善後中 `$WORK/deleted`、`$WORK/copied` 開不了的情形，實測成立。同樣的寫法在前面還有幾處：bash 3.2（macOS 內建）的 `set -e` 不會因為 `done < 檔案` 開不了而停下，bash 5.2 會（都是實測）。`validate` 不見時**跳過驗證、回傳 0**；`to-copy` 不見時沒有備份、回傳 0（都是實測）。要有人在執行中刪掉暫存資料夾裡的檔案才會發生。
- **A**：在這張票一併補上 `|| exit 1`（`untracked-dirs`、`tree-files`、`deleted-all`、`to-copy`、`validate` 五處）。這超出 Notes 列的範圍。
- **B**：只做善後的兩處，其餘列候選票。
- **建議 A**：同一種寫法，每處一個條件，拆開反而要再動一次同一個檔案。這是範圍問題，所以請委員會決定；修法還沒有做過原型，只確認了問題存在。

## TQ29：F5 的三個實作細節

F5 的判斷方式不變，這三點是決議沒寫、或和決議的字面不同的。

1. **多比一次備份**。老師只改換行時，三份紀錄看不出 push 收走了（實測）。**建議**紀錄相同時再逐位元組比對每個備份，先確認路徑是一般檔案。neon 的那條提醒在這裡用得上。
2. **`--full-index` 取代 `--binary`**。全部狀態用兩種寫法各跑一次，結果相同；內容改一個位元組也看得出來；80 MB 的檔案是 0.2 秒、195 位元組，`--binary` 是 2.6 秒、103 MB。**建議**用 `--full-index`。
3. **第一份紀錄做不出來時**。**A**：在 push 之前停下，結束碼與訊息是 git 的，什麼都沒動（和現在其他 git 指令失敗相同）。**B**：照走，之後找不到 entry 就當作無法比較、印 HK9。**建議 A**：這時停下最安全，也不會在 push 本來就失敗時多印一句 HK9。目前找到的實例（追蹤的檔案換成 FIFO）今天 push 也會失敗，所以沒有發現會多擋的 commit。

## 範圍

作者認為**不必拆票**：Notes 交過來的每一項都量過，也都在 test plan 裡，程式改動集中在 `scripts/pre-commit.sh` 的 stash 前後與善後，加上 `generate-redirects.ts` 的兩小處。TQ26 選 B、TQ27 選 B 才會明顯變大。

## 建議列為已知限制的（請一併決定）

- 同一個 `HEAD` 上另一個 hook 同時執行時，它的 entry 分不出來（TQ25 的 A）。
- `git commit -a` 被中斷而 `index.lock` 已被 git 刪掉、entry 又還沒存時，HK9 是誤報（F5 已接受，寫明預期）。
- push 期間別的程式改了 `platform/` 底下的檔案，而 hook 又找不到 entry 時，也會印 HK9；訊息本來就說「may be missing」。
- 沒有登記在 git 眼裡的變更看不到：`assume-unchanged`、`skip-worktree` 的檔案（推論，沒有量）。
- `refs/stash` 指到不存在的物件時，HK9 要老師先跑的 `git stash list` 會以錯誤停下，下一步的 `git fsck` 才找得到（字樣已定案，不建議改）。
- 暫存資料夾的名稱不是 UTF-8 的案例只在 Linux 的 CI 跑，macOS 建不出來。
