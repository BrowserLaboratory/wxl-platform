# T-0100：第 5 階段的量測

日期：2026-12-30，基準 `5ecbbde`，macOS，git 2.54.0，bash 3.2.57。**沒有量**：Linux 上的 git 與 hook、git 2.56.1、Windows。bash 5.2.37 只在容器裡量了第 6 節標明的兩項與 `printf %q`。
重跑：`bash measure-T-0100.sh`（只用 git，第 1、2、5～7 節的依據）；`measure-T-0100-hook.ts`（真的 hook，用法在檔頭）。「原型」是套了 `prototype-T-0100-hook.patch` 的拋棄式 clone，沒有進產品，訊息也不是定稿的字樣。標「推論」的沒有量過。

## 結論

| 要量的事 | 結果 |
|---|---|
| F5 的 index 部分 | 可行。`git ls-files -s` 在 stat 更新、`git status` 之後不變，index 檔案的位元組則會變 |
| F5 整體 | 可行，但**有一個盲點**：老師只改換行（LF 換成 CRLF 的 blob 之類）時，git 看不出 push 收走了，要再逐位元組比對備份 |
| 只暫存一個新的上層連結時讓 hook 被觸發 | **光觸發不會停下**，第二十次會議的推論不成立。`generate-redirects.ts --staged` 不檢查連結，回傳 0，commit 成立 |
| `--plain-form` 遇到不是 UTF-8 的輸入 | 印 U+FFFD、結束碼 0。改用會失敗的解碼後結束碼 1，hook 落到 `printf %q` |
| 不靠名稱刪 stash entry | **沒有**。但 `git stash drop` 會印出它刪了哪個 id，可以事後發現刪錯並放回 |
| `git commit -a` 的 `index.lock` | git 刪掉它之後三份紀錄都不同，印 HK9，即使什麼都沒收走；是預期中的誤報 |
| 這次執行的識別碼（第二十三次決議的條件 1） | 可行，沒有副作用；HK8、HK9、W9、README 都不用改字 |
| 沒有人要求、但量到的 | 別的程式在 push 之後也 stash 時，**現在的 hook 把那個 entry 當成自己的，套用並刪掉它** |

## 1. 紀錄（F5）

三份：`git diff --no-ext-diff --no-textconv --full-index`、`git ls-files -z --others --exclude-standard`、`git ls-files -s -z`。

| 狀態 | index 檔案的位元組 | 三份紀錄 |
|---|---|---|
| 只有 stat 變（`touch` 再 `git status`） | 不同 | 相同 |
| 有 stage 的內容，push 收走未 stage 的 | 不同 | 差異不同，index 相同 |
| push 什麼都沒收 | 不同 | 相同 |
| cached-only 的 `git rm`，push 以空 patch 停下 | — | 未追蹤清單、index 不同 |
| push 停在它的 `git add` 之後 | — | 三份都不同 |
| `GIT_INDEX_FILE` 指的檔案不見 | — | 三份都不同；三個指令的結束碼都是 0 |
| index 讀不到 | — | 第二份做不出來（結束碼 128） |

票的 Notes 列的漏判都看得出來：一直算改過的 CRLF 檔案旁邊的刪除；未追蹤的巢狀 repository 旁邊的刪除、權限、連結；刪除之後別的程式新增檔案。只有刪除、只有權限、只有連結的目標、只有未追蹤的檔案、二進位內容也都看得出來。`color.ui=always`、`diff.noprefix`、`diff.external`、`diff.renames`、`diff.submodule`、`core.quotePath`、`diff.context` 都不影響比較。

**盲點**：blob 是 CRLF、屬性是 `text eol=lf`、老師的檔案是 LF。push 把檔案寫回 CRLF，三份紀錄仍相同。原型在紀錄相同時再比對每個備份（先確認路徑是一般檔案、不是連結），這個狀態就印 HK9。

**大小**（80 MB 隨機內容）：`--binary` 2.6 秒、寫出 103 MB；`--full-index` 0.2 秒、195 位元組，內容的雜湊在 `index` 那一行，改一個位元組看得出來。委員量的是 `--binary`；第 1、2、3、5、6 節的全部狀態用兩種寫法各跑一次，同異與結束碼 81 行完全相同（`DIFF_FORM=--binary bash measure-T-0100.sh`）。

**第一份紀錄做不出來**：追蹤的檔案換成 FIFO 時 `git diff` 結束碼 128。這時 push 本來就會失敗（結束碼 1）。

## 2. 真的 hook

| push 之後的狀態 | 現在的 hook | 原型 |
|---|---|---|
| `refs/stash` 是亂碼、讀不到、不見 | **回傳 0，變更不在，沒有 hook 的訊息** | HK9，結束碼 1，`raw` 留著 |
| 之前沒有 stash，只有刪除 | 同上 | HK9，說沒有備份，暫存資料夾已刪 |
| 只有權限；巢狀 repository 旁邊的刪除；刪除後別的程式新增檔案 | 同上 | HK9 |
| 只改換行 | 同上 | HK9 |
| push 說成功而什麼都沒收 | 回傳 0 | 回傳 0，沒有訊息 |
| push 收走之後自己失敗（7） | 7，沒有 hook 的訊息 | 7，HK9 |
| push 自己失敗，什麼都沒收 | 7 | 7，沒有 HK9 |
| cached-only 的 `git rm`（空 patch）而且 `refs/stash` 壞掉 | 1，只有 git 的話 | 1，HK9 |
| `refs/stash` 指到不存在的物件 | 當成自己的，還原失敗，W9；W9 給的 `git stash apply <id>` 用不了 | HK9；`git fsck --no-reflogs` 找得到真的那一個 |
| 別的程式刪掉 hook 的 entry | 回傳 0，變更不在 | HK9 |
| **別的程式也 stash，它的在最上面** | **回傳 0，把別人的 entry 套用到工作目錄，再刪掉它；hook 自己的留在清單，沒有訊息** | HK9，兩個 entry 都在清單裡 |
| push 之前讀不到 `refs/stash`、push 失敗、之後又讀得到 | 把老師原有的 entry 當成自己的，套用到工作目錄，W9 說錯話 | push 的結束碼，什麼都沒變 |

最後兩列的原型作法是先確認 id 的四項條件，見第 8 節。只看「是不是 stash 的結構」擋不住這兩列，因為別人的 entry 也是。linked worktree 共用 `refs/stash`，所以別的 worktree 的 stash 也算「別的程式」（第 8 節實測）。

**`git commit -a`，SIGINT**：`index.lock` 在送訊號之前在、之後不在。entry 還沒存時，原型印 HK9 而檔案都在；entry 已存而且讀得到時，和現在一樣是 W9。

**refs/stash 在 push 之前就壞了**：push 自己以結束碼 1 停下，什麼都沒收，紀錄相同，所以沒有 HK9。指到不存在的物件時 push 成功並換掉它。

既有的 hook 測試在原型上：見第 7 節。

## 3. 上層連結

真的 `git commit`，`HEAD` 裡沒有那個資料夾，只暫存連結：

| 連結 | 現在 | 只加觸發 | 觸發，加上產生器檢查 index 裡的連結 |
|---|---|---|---|
| `platform/zh-TW/challenge`（連到裡面、外面、斷掉）、`platform/zh-TW` | 成立 | **成立**：產生器有執行，回傳 0 | 擋下，PL-E07 |
| `platform/challenge` | 成立 | 擋下，但理由是 W6c（說明頁沒有宣告），不是連結 | 擋下，PL-E07 |
| `platform/ja`（不在清單上） | 成立 | 成立 | 成立 |
| 之後只移除那個連結 | 成立 | 成立 | 成立 |

有這種連結的靶場，`pnpm redirects:generate`（`pnpm build` 的一步）、`docs:build`、`challenge:validate` 今天就各以 PL-E07、結束碼 1 停下（實測 `platform/en/challenge`）。

`platform` 本身是連結時，底下的檔案在同一個 commit 都成了刪除，hook 本來就會觸發，由 HK1 停下（讀碼）。

## 4. `--plain-form`

`ok NUL a\377b NUL`：現在印 `ok`、`a` 加 U+FFFD 加 `b`，結束碼 0。改成 `TextDecoder('utf-8', { fatal: true, ignoreBOM: true })`：什麼都不印，結束碼 1。開頭的 BOM 兩者都照印；少了 `ignoreBOM` 會吃掉它（推論，由 test plan 的案例守住）。bash 3.2 的 `printf %q` 在 C 語系把 `\377` 寫成 `$'…\377…'`。APFS 不能建立這種名稱的資料夾（`Illegal byte sequence`），所以經由 hook 的案例只能在 Linux 跑。CI 的 Ubuntu 上，`mktemp` 自己就拒絕（`template contains invalid UTF-8`），hook 在第一步停下、什麼都沒改；GNU 的 `mktemp`（Debian 的容器）接受。

一次給很多路徑時，一個解不開就全部失敗。HK3、HK6、HK9 每次只給一個；T-0097 要一次給全部，請它留意。

## 5. 刪除 stash entry

| 方法 | 結果 |
|---|---|
| `git stash drop <id>` | 拒絕：`is not a stash reference` |
| `git reflog delete <id>` | 拒絕：`not a reflog` |
| `git update-ref refs/stash <上一個> <自己的>` | 會比對舊值，但清單反而多一行，自己的 entry 還在 |
| `git update-ref -d refs/stash <自己的>` | 整個清單都不見，老師的也是 |
| 用 `update-ref --stdin` 的交易鎖住 `refs/stash`，同時 `drop` | `drop` 拿不到鎖而失敗 |
| `git stash drop stash@{0}`（不加 `--quiet`） | 印出 `Dropped stash@{0} (<id>)`；`git stash store -m <主旨> <id>` 可以把刪錯的放回最上面 |

真的 hook，最後一次確認與 `drop` 之間別的程式 stash：它的 entry 不見、hook 的留著、回傳 0、沒有訊息，現在與原型都一樣。這個窗口大約是啟動一個 git 行程的時間（在這台機器約 10 毫秒）。

## 6. 善後中沒被看見的失敗（現在的 hook）

| 狀態 | 結果 |
|---|---|
| 還原時 `cp -p` 失敗 | W9，entry 留著（保護有效，缺案例） |
| 還原時 `$WORK/copied` 不見 | **回傳 0，entry 已刪，檔案停在 git 轉換過的 LF** |
| 還原時 `$WORK/deleted` 不見 | **回傳 0，entry 已刪，老師刪掉的檔案又出現** |
| 還原的子行程收到 SIGINT | 不受影響；拿掉 `finish` 的 `trap ''` 後還原失敗、印 W9，所以這個案例分得出來 |
| `look_at_index` 的 here-string 寫不出暫存檔 | `trap '' XFSZ; ulimit -f 0` 造得出來，bash 3.2 的 `\|\| exit 1` 有接住。bash 5.2 的 here-string 不寫暫存檔，同樣的造法不會失敗 |

astra 的推論成立。

**同一類、沒有人列出的**：bash 3.2（macOS 內建）在 `set -e` 之下，`while … done < 檔案` 開不了檔時**不會停下**；bash 5.2 會停。善後在 `set +e` 之下，兩種 bash 都不會停（讀碼）。push 之前與驗證之前的清單也是這種寫法：

| 狀態 | 現在的 hook |
|---|---|
| push 之前 `to-copy` 不見 | 回傳 0，沒有備份，檔案停在 git 轉換過的 LF |
| 驗證之前 `validate` 不見，stage 的題目少了 `flag.txt` | **回傳 0，那一題沒有驗證** |

這些檔案是同一個 shell 剛寫好的，要有人在執行中刪掉暫存資料夾裡的東西才會發生。

## 7. 既有測試

`tests/pre-commit-sh.test.ts` 的 438 個案例在兩版原型上都全部通過（macOS，拆開跑，各份聯集涵蓋整個檔案）。第 2 版含識別碼與四項條件，測試只改兩個常數。第 6 節的修正不在內。

## 8. 第二十三次決議之後補量的

**識別碼**：stash 的主旨改成 `<暫存資料夾名稱的隨機六字> pre-commit: stash unstaged changes`。`git stash list` 顯示 `On main: zkWW3s pre-commit: stash unstaged changes`。

| 引用 stash 的地方 | 還成立嗎 |
|---|---|
| HK9 的「subject ends with "pre-commit: stash unstaged changes"」 | 成立，仍是結尾 |
| HK8、W9 三種 | 成立，只用 id，不引用主旨 |
| README 兩份 | 成立，沒有引用主旨 |
| 測試的兩個常數 | 要改，識別碼每次不同；改法在 test plan |

| 狀態 | 現在的 hook | 原型第 2 版 |
|---|---|---|
| 另一個 linked worktree，同 `HEAD`，主旨沒有識別碼 | **它的檔案寫進這邊的工作目錄**，W9 | HK9，兩個 entry 都在，工作目錄沒有它的檔案 |
| 同上，另一次執行的識別碼 | 同上 | 同上 |
| 同 `HEAD` 的舊 hook entry，push 之前讀不到、push 失敗、之後讀得到 | **套用它的內容並刪掉它**，沒有訊息 | push 的結束碼，entry 還在，什麼都沒套用 |
| 各只違反一項：一個上一代；第二個上一代才是 `HEAD`；相符的字樣在內文最後一行；沒有識別碼 | — | 都是 HK9 |

mutation（原型上先確認沒改時的結果）：拿掉結構、拿掉上一代、把主旨改成跨行比對，各只讓對應的那一例改變；拿掉識別碼讓兩個 worktree 的例子、舊 entry 與「沒有識別碼」四例改變；整個拿掉主旨的條件時，主旨與識別碼有關的例子都改變。

| 其他條件 | 結果 |
|---|---|
| push 什麼都沒收，比較途中 SIGINT | 130，沒有 HK9 |
| 第一份紀錄的 `git ls-files -s` 以 128 失敗 | 結束碼 128，push 沒有執行，什麼都沒變 |
| 備份的 `cp -p` 寫出一個位元組就失敗 | 現在與原型都是結束碼 1，原檔沒變，沒有多的 entry |
| 標了 `assume-unchanged` 的檔案改過，另有一個未暫存的變更 | 現在與原型都回傳 0、沒有訊息，那個檔案變回 `HEAD` 的內容（和 opus 的實測相同） |
| `core.autocrlf` true 與 input、`core.fileMode=false`、`status.showUntrackedFiles=no` | 沒動時紀錄相同，收走時不同 |
| git 呼叫次數，現在 → 原型 | 只改 `README.md`：2 → 3，Node 0 次；觸發、沒有要 stash 的：24 → 26；有要 stash 的：39 → 46，`--full-index` 的 diff 只有一次 |

## HK9 的建議走得通嗎

`refs/stash` 是亂碼、之前有兩個同主旨而已刪除的 entry：`git stash list` 是空的、結束碼 0；`git fsck --no-reflogs` 列出三個，順序不照時間；`git show --format='%ci %s'` 的日期與改動分得出這一次的；`git stash apply <id>` 取得回內容。`refs/stash` 指到不存在的物件時 `git stash list` 以錯誤停下，`git fsck` 仍列出它。
