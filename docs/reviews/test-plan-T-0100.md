# T-0100：test plan（第 5 階段，第 1 版，等委員會定案）

票：`.proj.tickets/0012-links-names-and-consent/T-0100-hook-finds-its-stash-entry.md`（L35、AC-25）。
證據：[`measure-T-0100.md`](../../.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md)。問題：[`T-0100-questions.md`](../../.proj.specs/0012-links-names-and-consent/review/T-0100-questions.md)（TQ25～TQ29）。**這一版照各題的建議寫**；決議不同時，標了題號的列要改。

- **⚠ 刪改**：這一列會刪除、改寫或放回既有的檔案或 stash entry。
- **★ 新規則**：決議沒寫過、由這張票帶進來的規則。
- **⛔ 會多擋**：原本成功的 commit 會被擋下。
- **先紅**：每組先看 *斜體* 的第一個案例失敗，再寫最小實作。標「回歸」的一開始就是綠的，由寫明的 mutation 證明它會紅。
- **［P］** 直接執行 hook，假工具在 `PATH` 最前面；**［E］** 經由真的 `git commit`，假 `git` 放在 `GIT_EXEC_PATH`；**［C］** 真的 `git commit`，沒有假 `git`。
- 「17-F5」「19」「20」是第幾次決議交過來的事項。

共用：沿用 T-0095 的 `fakeTool`、`hookWith`、`commitWith`、快照與每例自己的 `TMPDIR`。每個案例都斷言假工具被呼叫的次數、訊息**全文**、結束碼、`_redirects`、index、`refs/stash`（清單或壞掉的 ref）與暫存資料夾。`refs/stash` 壞掉的案例收尾前要把它修好，`afterEach` 才檢查得到老師原有的 entry。

## A. 認不出 entry 時停下（`tests/pre-commit-sh.test.ts`，seam S5）

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| A1 | push 之後 `refs/stash` 壞掉 | L35；AC-25 | ［E］*寫成亂碼*：HK9 全文（有備份的結尾），沒有 commit，`_redirects` 照 D11，`<folder>` 裡的備份與原檔位元組相同；［P］讀不到、不見；各跑「之前有 entry」「之前沒有」 | ⛔ |
| A2 | 三種漏判（17-F5） | L35；AC-25 | ［P］*一直算改過的 CRLF 檔案旁邊的刪除*；未追蹤的巢狀 repository（要有 commit，否則 push 自己失敗）旁邊的刪除，與權限加連結；刪除之後別的程式新增檔案。mutation：改成「還有沒有任何變更留著」 | ⛔ |
| A3 | 三份紀錄各自必要 | L35；AC-25 | ［P］*只有未追蹤的檔案*（只有清單不同）；只有連結的目標（只有差異不同）；**只有 index 不同**：假 `git` 在 push 之後把 stage 的內容改掉。mutation：各拿掉一份 | ⛔ |
| A4 | 只改換行（TQ29-1） | L35；AC-25 | ［P］*blob 是 CRLF、屬性 `eol=lf`、老師的檔案是 LF*：HK9。備份比對：路徑換成連結（不跟過去）、換成 FIFO（10 秒內結束）都算不同。mutation：拿掉備份比對；拿掉一般檔案的判斷 | ★⛔ |
| A5 | 沒有收走就照走 | L35；AC-25 | 回歸：［P］push 說成功而什麼都沒收：照常完成、沒有訊息；［E］同一例 commit 成立；［P］只有 stat 變過（push 期間 `touch` 再 `git status`）：不算收走。mutation：改成比 index 檔案的位元組；改成「沒有 entry 就停下」 | |
| A6 | 結尾與暫存資料夾 | L35；AC-25 | ［P］*只有刪除*：沒有備份的結尾，暫存資料夾已刪；只有權限：有備份的結尾，資料夾留著；連結加一般檔案：有備份，備份裡沒有連結；`TMPDIR` 含控制字元；Node 不能啟動時 `<folder>` 照 R10 印 | ⛔ |
| A7 | 結束碼與中途訊號 | L35；AC-25 | ［P］*push 收走之後自己回傳 7，`refs/stash` 壞掉*：7，HK9；push 回傳 7 而什麼都沒收：7，沒有 HK9（回歸）；cached-only 的 `git rm`（空 patch）：push 的結束碼、git 的話、HK9；push 期間 SIGINT、SIGTERM、SIGHUP、SIGQUIT 而 `refs/stash` 讀不到：130、143、129、131，HK9；讀 `refs/stash` 回 128（既有的假 `git` 案例）：128，HK9 | |
| A8 | `git commit -a` 的 `index.lock` | L35；AC-25 | ［E］*push 還沒存 entry 時對整組送 SIGINT*：git 刪掉 `index.lock`，HK9 是誤報，檔案都在；entry 已存而且讀得到：仍是 W9（回歸） | |
| A9 | 和 HK3 同時出現 | L35；AC-25 | ［P］*HK9，而且 `_redirects` 沒放回*：先 HK9 再 HK3，同一個暫存資料夾裡 `raw`、`saved` 都在；沒有備份而有 HK3：資料夾因 HK3 留著，HK9 仍說沒有備份 | |
| A10 | 第一份紀錄（17-F5、TQ29-3） | L35；AC-25 | ［P］*那次 `git diff` 失敗*：git 的結束碼，沒有 push、沒有 HK9、什麼都沒改；第二份做不出來：當成收走，HK9；寫紀錄途中的訊號：沒有 HK9。mutation：先登記「已開始 push」再寫紀錄。訊號由假 `git` 在那次 `git diff` 之後送給 hook。目前找不到「紀錄做不出來而 push 會成功」的實例，⛔ 是保守標的 | ★⛔ |
| A11 | 只判斷一次 | L35；AC-25 | ［P］*push 什麼都沒收，之後驗證期間別的程式改了 `platform/` 的檔案，驗證拒絕*：沒有 HK9。mutation：`finish` 重新判斷 | |
| A12 | 照訊息做，找得回來 | L35；AC-25 | ［E］*之前有兩個同主旨、已刪除的 entry*：`git stash list` 空白；`git fsck --no-reflogs` 列出三個；`git show --format='%ci %s'` 的日期與改動分得出這一次的；`git stash apply <id>` 之後未 stage 的檔案逐位元組回來 | |

## B. 哪個 entry 是自己的（TQ25）

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| B1 | 別的程式的 entry 在最上面 | L35；AC-25 | ［P］*push 之後別的程式 stash*：HK9，兩個 entry 都還在，它的內容沒有套用到工作目錄；［E］同一例；在 `finish` 裡（中途訊號之後）認領時也一樣 | ⚠★⛔ |
| B2 | 其他不是自己的 id | L35；AC-25 | ［P］*`refs/stash` 指到不存在的物件*：HK9，不是 W9；一般的 commit；主旨相同而第一個上一代不是 `HEAD`；push 之前讀不到、push 失敗、之後又讀得到：push 的結束碼、老師的 entry 沒有套用；自己的被別的程式刪掉：HK9。mutation：三個條件各拿掉一個 | ⚠★⛔ |
| B3 | 是自己的 | — | 回歸：既有的 stash 案例全過；主旨前面的分支名稱含空白以外的特殊字元、detached HEAD（`On (no branch): …`）、只有刪除（沒有第三個上一代） | |
| B4 | 刪除前的窗口（TQ27 選 A） | TB1 | 不加案例；TB1 的句子改成「找過，沒有不靠名稱的方法」 | |

## C. 沒被看見的失敗（第十九次交過來的四處，加 TQ28）

| # | 測什麼 | 案例與邊界 | 標記 |
|---|---|---|---|
| C1 | 放回原始位元組的 `cp -p` | 回歸：［P］假 `cp` 只在來源是 `raw/` 時失敗：W9，entry 留著，結束碼 1。mutation：拿掉 `\|\| return 1` | ⚠ |
| C2 | `$WORK/copied`、`$WORK/deleted` 開不了 | ［P］*還原途中 `copied` 不見*：W9，entry 留著；`deleted` 不見：同樣，老師刪掉的檔案沒有無聲地回來 | ⚠⛔ |
| C3 | 看 index 的迴圈 | 回歸：`trap '' XFSZ; ulimit -f 0` 之下以 bash 3.2 執行：停下，什麼都沒改。只有 macOS 的 bash 3.2 造得出來（bash 5.2 不寫暫存檔，實測），所以 CI 的 Linux 守不住這一條；略過時計數。mutation：拿掉 `\|\| exit 1` | |
| C4 | `restore_mode` 不跟連結 | 回歸：［P］假 `ls` 在看 `_redirects` 之前把它換成連到外面的連結：HK3 的權限那一句，外面檔案的權限沒變。mutation：拿掉那一行 | ⚠ |
| C5 | `finish` 的 `trap ''` | 回歸：［P］還原的子行程對自己送 SIGINT：照常還原、刪除，結束碼 0。mutation：拿掉 `trap ''`（已確認會紅） | ⚠ |
| C6 | 前面的清單（TQ28） | ［P］*`validate` 不見，stage 的題目不合格*：停下，不是通過；`to-copy`、`deleted-all`、`untracked-dirs`、`tree-files` 不見：停下，在 push 之前、什麼都沒收。在 bash 3.2 上先紅；bash 5.2 本來就會停，在那裡是回歸 | ★⛔ |

## D. `--plain-form`（K3；`tests/unit/scripts/redirects.test.ts`）

| # | 案例與邊界 |
|---|---|
| D1 | *一個路徑含 `\377`*：結束碼 1、stdout 空白；好的路徑在前、壞的在後：什麼都不印；開頭的 BOM 照印（mutation：拿掉 `ignoreBOM`）；既有的案例不變 |
| D2 | Linux 限定［P］：`TMPDIR` 含 `\377`：HK3、HK6、HK9 印 `printf %q` 的形式加註，貼回 bash 是那個檔案。macOS 建不出這種名稱，略過並計數；CI 的 Linux 不可略過 |

## E. 上層連結（TQ26；hook 與 `redirects.test.ts`）

| # | 測什麼 | 案例與邊界 | 標記 |
|---|---|---|---|
| E1 | 只暫存一個新的上層連結 | ［C］*`platform/zh-TW/challenge`*：沒有 commit，PL-E07 指名它，工作目錄、index、stash 不變；`platform/zh-TW`、`platform/challenge`；連到裡面、外面、斷掉；外面的檔案沒變；`core.symlinks=false` | ★⛔ |
| E2 | 不該擋的 | 回歸：［C］只移除連結的 commit；不在清單上的 `platform/ja`；`platform/` 底下新增一般檔案（不改 `_redirects`）；編輯既有的說明頁不啟動 Node（既有案例）；只改 `README.md` 的 commit 不啟動 Node。mutation：觸發條件改成任何 `platform/` 底下的改動 | |
| E3 | 同時改到題目 | 回歸：T-0099 的 GI4 案例不變；連結早就在 `HEAD` 裡，commit 只改 `_redirects`：PL-E07 | ⛔ |
| E4 | 產生器 | `--staged` 對三層各一：結束碼 1、stdout 空白、不只一個時排序；完整模式不變 | |

## F. 文件與規格（決議之後，稱「下一版」）

- 規格：D11 的「Not covered」拿掉認不出 entry 的一段；D28 補 TQ25、TQ29；HK9 拿掉「T-0100, not T-0095」；R10、X21、E16、X-1 加 HK9；L35 補 B1、B2；N50 的「passes the hook until T-0100」改成 PL-E07；TB1 照 TQ27；覆寫表與「沒有經過對抗式審查的規範內容」；中英 spec、`tickets.md` 同步；票的 Notes 裡「指到不存在的物件時印 W9」照 TQ25 改掉。HK9 的字樣照抄，不改。
- README 兩份：HK9 之後怎麼做（先不要動 `platform/`、兩個地方找、怎麼認出這一次的、`raw` 資料夾、之後刪掉它），上層連結會停下。
- `pre-commit.sh` 檔頭：觸發條件、第 6、7 點、認領 entry 的說明。

## 既有測試

原型上 `tests/pre-commit-sh.test.ts` 的 438 個案例全部通過，沒有要改寫的斷言。`redirects.test.ts` 與 `redirects-generated.test.ts` 的 187 個也是。

## 第 8 階段

推上去的 head 的拋棄式 clone，macOS，真的 `git commit`；Linux 由 CI。造法：`GIT_EXEC_PATH` 裡的 `git` 比對完整參數，留下被呼叫過的標記。

- L35：push 之後 `refs/stash` 是亂碼、讀不到：HK9，照訊息做到變更逐位元組回來；只有刪除；別的程式的 entry 在最上面；`commit -a` 加 SIGINT；和 HK3 同時出現。
- N50：只暫存上層連結；移除它。C2 的兩種狀態。RP0。

## 不由測試涵蓋

Windows 的 hook；Linux（bash 5）上的 C3；刪除前的窗口（TB1）；同一個 `HEAD` 上同時執行的另一個 hook；`assume-unchanged`、`skip-worktree` 的檔案；SIGKILL 與斷電。

## 順序

D1 → C2、C6 → C1、C3～C5 → A1～A6 → B → A7～A12 → E → D2 → 文件。每組至少一個 commit。
