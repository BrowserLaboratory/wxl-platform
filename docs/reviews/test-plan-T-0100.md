# T-0100：test plan（第 5 階段，第 2 版，照第二十三次決議改；master 於 2026-12-30 核對定案）

票：`.proj.tickets/0012-links-names-and-consent/T-0100-hook-finds-its-stash-entry.md`（L35、AC-25）。
證據：[`measure-T-0100.md`](../../.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md)。問題：[`T-0100-questions.md`](../../.proj.specs/0012-links-names-and-consent/review/T-0100-questions.md)（TQ25～TQ29），答案在 [`decision-23.md`](../../.proj.specs/0012-links-names-and-consent/committee/session23/decision-23.md)。**這張票的邊界就是那份決議**，之後找到的新問題不在邊界內就進候選清單。

- **⚠ 刪改**：這一列會刪除、改寫或放回既有的檔案或 stash entry。
- **★ 新規則**：決議沒寫過、由這張票帶進來的規則。
- **⛔ 會多擋**：原本成功的 commit 會被擋下。
- **先紅**：每組先看 *斜體* 的第一個案例失敗，再寫最小實作。標「回歸」的一開始就是綠的，由寫明的 mutation 證明它會紅。
- **［P］** 直接執行 hook，假工具在 `PATH` 最前面；**［E］** 經由真的 `git commit`，假 `git` 放在 `GIT_EXEC_PATH`；**［C］** 真的 `git commit`，沒有假 `git`。
- 「17-F5」「19」「20」是第幾次決議交過來的事項，「23-n」是第二十三次決議的條件。
- mutation 之前先確認沒改時全綠，逐項結果列成清單。

共用：沿用 T-0095 的 `fakeTool`、`hookWith`、`commitWith`、快照與每例自己的 `TMPDIR`。每個案例都斷言假工具被呼叫的次數、訊息**全文**、結束碼、`_redirects`、index、`refs/stash`（清單或壞掉的 ref）與暫存資料夾。**⚠ 的列**（23-9）每例核對原檔的位元組與 mode、index、老師原有的 entry，不能只驗訊息與 stash 的數量。`commitWith` 改成比對假 `git` 收到的完整參數，不只比次數。`refs/stash` 壞掉的案例收尾前要把它修好，`afterEach` 才檢查得到老師原有的 entry。

主旨多了識別碼，所以 `tests/pre-commit-sh.test.ts` 的 `PUSH`、`preCommitRepo.ts` 的 `STASH_PUSH` 改寫成 `-m <run> pre-commit: …`，由 `fakeTool`、`gitWrapper` 把 `<run>` 當成任意六個字元；斷言不變（原型做過）。

## A. 認不出 entry 時停下（`tests/pre-commit-sh.test.ts`，seam S5）

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| A1 | push 之後 `refs/stash` 壞掉 | L35；AC-25 | ［E］*寫成亂碼*：HK9 全文（有備份的結尾），沒有 commit，`_redirects` 照 D11，`<folder>` 裡的備份與原檔位元組相同；［P］讀不到、不見；各跑「之前有 entry」「之前沒有」 | ⛔ |
| A2 | 三種漏判（17-F5） | L35；AC-25 | ［P］*一直算改過的 CRLF 檔案旁邊的刪除*；未追蹤的巢狀 repository（要有 commit，否則 push 自己失敗）旁邊的刪除，與權限加連結；刪除之後別的程式新增檔案。mutation：改成「還有沒有任何變更留著」。**repository 層級的設定**（23-8）：`core.autocrlf`（true、input）、`core.fileMode=false`、`core.quotePath=false`、`status.showUntrackedFiles=no` 各跑一次「一個改動、一個刪除、一個未追蹤的檔案」 | ⛔ |
| A3 | 三份紀錄各自必要 | L35；AC-25 | ［P］*只有未追蹤的檔案*（只有清單不同）；只有連結的目標（只有差異不同）；**只有 index 不同**：假 `git` 在 push 之後把 stage 的內容改掉。mutation：各拿掉一份 | ⛔ |
| A4 | 只改換行（TQ29-1） | L35；AC-25 | ［P］*blob 是 CRLF、屬性 `eol=lf`、老師的檔案是 LF*：HK9。備份比對，**三份紀錄都相同、確實走到這一步**：未追蹤的檔案被收走之後，別的程式在同一個路徑放一個連結，指到位元組相同的檔案：HK9；**備份清單不見**：HK9，用有備份的結尾，`raw` 留著。換成 FIFO 時 `git ls-files` 不會列它、或 `git diff` 先失敗，走不到備份比對，只斷言 10 秒內結束而且是 HK9。mutation：拿掉備份比對；拿掉連結的判斷；用清單判斷有沒有備份 | ★⛔ |
| A5 | 沒有收走就照走 | L35；AC-25 | 回歸：［P］push 說成功而什麼都沒收：照常完成、沒有訊息；［E］同一例 commit 成立；［P］只有 stat 變過（push 期間 `touch` 再 `git status`）：不算收走。23-8 的四個設定各跑一次。mutation：改成比 index 檔案的位元組；改成「沒有 entry 就停下」 | |
| A6 | 結尾與暫存資料夾 | L35；AC-25 | ［P］*只有刪除*：沒有備份的結尾，暫存資料夾已刪；只有權限：有備份的結尾，資料夾留著；連結加一般檔案：有備份，備份裡沒有連結；`TMPDIR` 含控制字元；Node 不能啟動時 `<folder>` 照 R10 印 | ⛔ |
| A7 | 結束碼與中途訊號 | L35；AC-25 | ［P］*push 收走之後自己回傳 7，`refs/stash` 壞掉*：7，HK9；push 回傳 7 而什麼都沒收：7，沒有 HK9（回歸）；cached-only 的 `git rm`（空 patch）：push 的結束碼、git 的話、HK9；push 期間 SIGINT、SIGTERM、SIGHUP、SIGQUIT 而 `refs/stash` 讀不到：130、143、129、131，HK9；讀 `refs/stash` 回 128（既有的假 `git` 案例）：128，HK9 | |
| A8 | `git commit -a` 的 `index.lock` | L35；AC-25 | ［E］*push 還沒存 entry 時對整組送 SIGINT*：git 刪掉 `index.lock`，HK9 是誤報，檔案都在；entry 已存而且讀得到：仍是 W9（回歸） | |
| A9 | 和 HK3 同時出現 | L35；AC-25 | ［P］*HK9，而且 `_redirects` 沒放回*：先 HK9 再 HK3，同一個暫存資料夾裡 `raw`、`saved` 都在；沒有備份而有 HK3：資料夾因 HK3 留著，HK9 仍說沒有備份 | |
| A10 | 第一份紀錄（17-F5、TQ29-3） | L35；AC-25 | ［P］*三個指令各自以 128 失敗*：結束碼 128，沒有 push、沒有 HK9、什麼都沒改；紀錄檔開不了（那裡先放一個同名資料夾；磁碟滿沒有另外造）：結束碼 1，其餘一樣；第二份的三個指令各自失敗：HK9；寫紀錄途中的訊號：沒有 HK9。mutation：先登記「已開始 push」再寫紀錄。訊號由假 `git` 在那次 `git diff` 之後送給 hook。目前找不到「紀錄做不出來而 push 會成功」的實例，⛔ 是保守標的 | ★⛔ |
| A11 | 只判斷一次 | L35；AC-25 | ［P］*push 什麼都沒收，之後驗證期間別的程式改了 `platform/` 的檔案，驗證拒絕*：沒有 HK9。之後別的程式 stash：它的 entry 不被認領；**push 什麼都沒收、比較途中 SIGINT**：130，沒有 HK9（23-4）；push 什麼都沒收，而別的程式在兩份紀錄之間改檔：HK9，是已知的誤報。mutation：`finish` 重新判斷；一開始就設成「被收走」 | |
| A12 | 照訊息做，找得回來 | L35；AC-25 | ［E］*之前有兩個同主旨、已刪除的 entry*：`git stash list` 空白；`git fsck --no-reflogs` 列出三個；`git show --format='%ci %s'` 的日期與改動分得出這一次的；`git stash apply <id>` 之後未 stage 的檔案逐位元組回來 | |

## B. 哪個 entry 是自己的（TQ25）

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| B1 | 別的程式的 entry 在最上面 | L35；AC-25 | ［P］*push 之後別的程式 stash*：HK9，兩個 entry 都還在，它的內容沒有套用到工作目錄；**另一個 linked worktree，同一個 `HEAD`**（23-1）：主旨是沒有識別碼的那一句、是另一個識別碼，各一例，stash 的是這邊沒動過的檔案；［E］同一例；在 `finish` 裡（中途訊號之後）認領時也一樣 | ⚠★⛔ |
| B2 | 其他不是自己的 id | L35；AC-25 | ［P］*`refs/stash` 指到不存在的物件*：HK9，不是 W9；**各只違反一項**（23-2）：和 push 之前的 id 相同而其餘三項成立（固定的假 `mktemp`）；只有一個上一代，它是 `HEAD`，主旨相符；第二個上一代才是 `HEAD`；主旨相符的字樣在內文最後一行；沒有識別碼。push 之前讀不到、push 失敗、之後又讀得到，最上面是老師的 entry、是**同一個 `HEAD` 的舊 hook entry**：push 的結束碼，entry 沒有套用也沒有刪掉；自己的被別的程式刪掉：HK9。mutation：四項條件各拿掉一個，加上跨行比對主旨（原型上已確認各只讓對應的案例變） | ⚠★⛔ |
| B3 | 是自己的 | — | 回歸：既有的 stash 案例全過；主旨前面的分支名稱含空白以外的特殊字元、detached HEAD（`On (no branch): …`）、`--amend`、進行中的 merge、只有刪除（沒有第三個上一代） | |
| B4 | 刪除前的窗口（TQ27 選 A） | TB1 | 不加案例；TB1 的句子改成「找過，沒有不靠名稱的方法」 | |

## C. 沒被看見的失敗（第十九次交過來的四處，加 23-5 的回歸）

push 與驗證之前的同類失敗（TQ28）不在這張票，列高優先候選。

| # | 測什麼 | 案例與邊界 | 標記 |
|---|---|---|---|
| C1 | 放回原始位元組的 `cp -p` | 回歸：［P］假 `cp` 只在來源是 `raw/` 時失敗：W9，entry 留著，結束碼 1。mutation：拿掉 `\|\| return 1` | ⚠ |
| C2 | `$WORK/copied`、`$WORK/deleted` 開不了 | ［P］*還原途中 `copied` 不見*：W9，entry 留著；`deleted` 不見：同樣，老師刪掉的檔案沒有無聲地回來 | ⚠⛔ |
| C3 | 看 index 的迴圈 | 回歸：`trap '' XFSZ; ulimit -f 0` 之下以 bash 3.2 執行：停下，什麼都沒改。只有 macOS 的 bash 3.2 造得出來（bash 5.2 不寫暫存檔，實測），所以 CI 的 Linux 守不住這一條；略過時計數。mutation：拿掉 `\|\| exit 1` | |
| C4 | `restore_mode` 不跟連結 | 回歸：［P］假 `ls` 在看 `_redirects` 之前把它換成連到外面的連結：HK3 的權限那一句，外面檔案的權限沒變。mutation：拿掉那一行 | ⚠ |
| C5 | `finish` 的 `trap ''` | 回歸：［P］還原的子行程對自己送 SIGINT：照常還原、刪除，結束碼 0。mutation：拿掉 `trap ''`（已確認會紅） | ⚠ |
| C6 | 備份的 `cp -p` 失敗（23-5） | 回歸：［P］假 `cp` 在目的地是 `raw/` 時只寫出一個位元組就失敗：結束碼 1，push 沒有執行，原檔位元組與 mode 沒變，沒有多的 entry。mutation：在那個迴圈後面接 `\|\| exit 1`（決議的警告） | ⚠ |

## D. `--plain-form`（K3；`tests/unit/site/redirects.test.ts`）

| # | 案例與邊界 |
|---|---|
| D1 | *一個路徑含 `\377`*：結束碼 1、stdout 空白；好的路徑在前、壞的在後：什麼都不印；開頭的 BOM 照印（mutation：拿掉 `ignoreBOM`）；既有的案例不變 |
| D2 | Linux 限定［P］：`TMPDIR` 含 `\377`：HK3、HK6、HK9 印 `printf %q` 的形式加註，貼回 bash 是那個檔案。macOS 建不出這種名稱，略過並計數；CI 的 Linux 不可略過 |

## E. 上層連結（TQ26；hook 與 `redirects.test.ts`）

| # | 測什麼 | 案例與邊界 | 標記 |
|---|---|---|---|
| E1 | 只暫存一個新的上層連結 | ［C］*`platform/zh-TW/challenge`*：沒有 commit，PL-E07 指名它，工作目錄、index、stash 不變；`platform/zh-TW`、`platform/challenge`；連到裡面、外面、斷掉；由檔案變成連結；由別處搬來的連結（25-5）；外面的檔案沒變；`core.symlinks=false`；磁碟上那裡是真的資料夾、裡面有被忽略的檔案：檔案還在（第 7 階段補） | ★⛔ |
| E2 | 不該擋的 | 回歸：［C］**單獨新增、單獨修改說明頁，刪除一個題目，清理時只刪掉那個連結**（23-3），以及「移除連結加一個合法的題目改動」（確實走到 `--staged`）；不在清單上的 `platform/ja`；那裡是一般檔案（磁碟上是真的資料夾，被忽略的檔案要還在）、是 submodule（別的題目有沒暫存的壞宣告）（25-1）；`platform/` 底下新增一般檔案（不改 `_redirects`）；編輯既有的說明頁不啟動 Node（既有案例）；只改 `README.md` 的 commit 不啟動 Node。mutation：觸發條件改成任何 `platform/` 底下的改動 | |
| E3 | 同時改到題目 | 回歸：T-0099 的 GI4 案例不變；連結早就在 `HEAD` 裡：commit 改別的題目時是 GI4（N50），只改 `_redirects` 時是 PL-E07。同時新增不在清單上的頁面與一個上層連結：PL-E07（預篩命中時也要看） | ⛔ |
| E4 | 產生器 | `--staged` 對三層各一：結束碼 1、stdout 空白、不只一個時排序；index 有多筆 stage 時只列一次；同時有連結與 W6 的錯誤：只印 PL-E07。句子由 `source-layout.ts` 匯出，和版面檢查是同一份；完整模式不變 | ★ |
| E5 | git 呼叫次數（23-7，不量時間） | 用假 `git`、假 `node` 數：只改 `README.md`：比今天最多多一次 git，Node 0 次；找到自己的 entry 時 `--full-index` 的 diff 只有一次。mutation：把連結的判斷移到預篩之前；找到 entry 也做第二份 | |

## F. 文件與規格

- 規格（第 13 版）已隨這一版改好，自審在 `review/disposition-revision-13.md`：D11、D28、HK9 的說明、R10、X21、E16、X-1、L35、N50、TB1、第 8 階段、覆寫表兩列。HK9 的字樣沒有動。
- README 兩份：HK9 之後怎麼做（先不要動 `platform/`、兩個地方找、怎麼認出這一次的、`git stash list` 報錯時接著查 `git fsck`、`raw` 資料夾、之後刪掉它），上層連結會停下。
- `pre-commit.sh` 檔頭：觸發條件、第 6、7 點、認領 entry 的說明。

## 既有測試

原型（第 2 版，含識別碼）上 `tests/pre-commit-sh.test.ts` 的 438 個案例全部通過，只改了上面說的兩個常數，沒有要改寫的斷言。`redirects.test.ts` 與 `redirects-generated.test.ts` 的 187 個也是。

## 第 8 階段

推上去的 head 的拋棄式 clone，macOS，真的 `git commit`；Linux 由 CI。造法：`GIT_EXEC_PATH` 裡的 `git` 比對完整參數，留下被呼叫過的標記。

- L35：push 之後 `refs/stash` 是亂碼、讀不到：HK9，照訊息做到變更逐位元組回來；只有刪除；另一個 worktree 的 entry 在最上面；`commit -a` 加 SIGINT；和 HK3 同時出現。
- N50：只暫存上層連結；移除它。C2 的兩種狀態。RP0。

## 不由測試涵蓋

Windows 的 hook；Linux（bash 5）上的 C3；刪除前的窗口（TB1）；標了 `assume-unchanged` 的檔案內容會消失（現在就有，D11，列候選）；TQ28 的五處；整個暫存資料夾在執行中不見時，HK9 會說沒有備份；大的文字檔會讓紀錄變大（opus 實測約 80 MB 改部分行：1.2 秒、11.5 MB）；SIGKILL 與斷電。`skip-worktree`、sparse checkout 沒有事，submodule 裡未 commit 的改動 push 收不到、也不誤報（都是 opus 在 macOS、git 2.54.0 實測，沒有寫成案例）。

## 順序

共用工具與兩個常數 → D1 → C2 → C1、C3～C6 → A1～A6 → B → A7～A12 → E → D2 → 文件。每組至少一個 commit。
