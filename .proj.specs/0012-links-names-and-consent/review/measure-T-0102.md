# T-0102 的量測：HK9 印的時候 hook 手上有什麼、老師照做時看到什麼

日期：2026-12-31。基準 `c7ffa60`，macOS，bash 3.2.57、zsh，git 2.54.0（Homebrew）與 `/usr/bin/git` 2.54.0（Apple Git-157）。全部在拋棄式副本。腳本：[`measure-T-0102.sh`](measure-T-0102.sh)；原本的 K1、K2 用 [`measure-chains.sh`](measure-chains.sh)。

## 結論

| # | 問題 | 答案 | 依據 |
|---|---|---|---|
| 1 | K1、K2 在 `c7ffa60` 還在嗎 | 在。外來的 commit 列得出來、套用結束碼 0；K1 沒印識別碼 | 實測，`measure-chains.sh <副本> <暫存> "k1 k2"` |
| 2 | 印 HK9 時，`STASH_SUBJECT` 與 `HEAD_ID` 都有值嗎 | 都有。既有測試的 A、B 兩組（漏跑標題是「A2, A5」的 5 個）共印 61 次 HK9，61 次都是六個英數字元加固定字樣，`HEAD_ID` 都等於當時的 `HEAD` | 實測（在副本的 `say_taken` 加一行把兩個值寫到檔案）；讀碼：`HEAD_ID` 在 `PUSH_STARTED=true` 之前賦值，問不到就在那裡停下 |
| 3 | git 在主旨前面加什麼 | `On <分支>: `；detached HEAD 是 `On (no branch): `。git 說中文時也一樣，只有 `fsck` 的「懸空 commit」會翻譯 | 實測（甲） |
| 4 | 老師要打的指令印出什麼 | `git show -s --format='%s%n%P' <id>`：第一行主旨，第二行上一代，第一個在最前面。`stash@{1}` 這種名稱也能當 `<id>`。寫 `%P` 就不用打 `<id>^1` | 實測（乙、丙） |
| 5 | 逐一看可行嗎 | `fsck` 只列 id。這個 repository 有 96 個懸空 commit，所以 README 要給一次篩完的指令；它在這裡跑 0.7 秒 | 實測 |
| 6 | 兩個條件擋得住外來的 commit 嗎 | 不知道這一次識別碼的（a、b、d、e、f、k）全部擋下；知道識別碼但上一代不同的（c、j）、主旨後面多一個字的（l）也擋下 | 實測（乙） |
| 7 | 有騙得過的嗎 | **有，都要先知道這一次的識別碼**：兩個值照抄（h）、主旨折成兩行（g）、只有一個上一代（i，`git stash apply` 自己拒絕）。識別碼每次重抽，所以訊息印出來之前就在 repository 裡的 commit 不會有；老師把訊息貼出去、之後又抓了別人的分支才可能 | 實測；「之前不會有」是推論 |
| 8 | 有自己的 entry 卻對不上的狀態嗎 | 有：別的程式在 hook 讀 `HEAD` 之後、push 之前移動了 `HEAD`。照訊息做會留著不套用，備份還在。D28 本來就不認這個 entry | 實測（丁） |
| 9 | 照新指示做到底，K1、K2 會怎樣 | 各只有一個 commit 兩個條件都對，是自己的；變更回來，外來的內容沒有進來 | 實測；條件由腳本比對，不是真人照著訊息做 |
| 10 | 換掉字樣，哪些既有案例會紅 | 60 個（A 組 44、B 組 16），全在 `tests/pre-commit-sh.test.ts`，都是因為比對全文 | 實測（副本換上草稿字樣） |

另外兩點：

- 沒有懸空 commit 時，`git log --stdin` 收到空的輸入會改印 `HEAD`。後面接的 `grep` 會濾掉它（主旨不符）。
- git 自己不會跳脫主旨裡的 ESC 與 CR（k）。`git show` 預設接分頁程式 `less`，在 pty 裡實測只剩顏色，清除整行的 ESC 沒有出來，CR 印成 `^M`。把分頁程式關掉的人會收到原樣。篩選的指令不接分頁程式，但只印兩個條件都對的。
- 篩選的指令少掉 `^`、`<commit id>`、`$` 任一處，都會多留下外來的（分別是 j、c、l）。

腳本量的是定案之前的草稿，核對的指令還沒有印 `%H`：篩選指令還比對上一代，`check` 要求主旨前面有 `: `，比訊息說的「ends with」嚴格。定稿的指令與字面的核對由 `tests/pre-commit-sh.test.ts` 的 A5～A9 測。腳本只能在 macOS 跑。

安全審查時補量：`refs/stash` 不在或是亂碼，而 repository 裡有外來的標籤 `stash` 時，`git show` 與 `git stash apply` 都不接受 `stash@{0}`，什麼都沒有套用。換成老師本地有個分支叫 `stash` 時，`stash@{0}` 會解到那個分支，`git stash apply` 也收；這時 `git stash list` 是空的，不會叫老師用這個名稱，兩個條件也照樣要對。

## 沒有量

Windows（Git Bash、PowerShell）；Linux 與 bash 5；真的 GitHub 上的 PR；`log.showSignature` 之類會讓 `git show` 多印東西的個人設定；真人照訊息做。

## 輸出

`c`、`g`、`h`、`i`、`j`、`l` 是攻擊者知道這一次識別碼的假設狀態。

```text
## 甲、git 給主旨加的前綴（%s）
en｜On main: AbC123 pre-commit: stash unstaged changes｜stash list：stash@{0}: On main: AbC123 pre-commit: stash unstaged changes
en｜On a'$b!(c)：暫存: AbC123 pre-commit: stash unstaged changes｜stash list：stash@{0}: On a'$b!(c)：暫存: AbC123 pre-commit: stash unstaged changes
git 不收這個分支名稱：x/y: z
en｜On (no branch): AbC123 pre-commit: stash unstaged changes｜stash list：stash@{0}: On (no branch): AbC123 pre-commit: stash unstaged changes
zh_TW｜On main: AbC123 pre-commit: stash unstaged changes｜stash list：stash@{0}: On main: AbC123 pre-commit: stash unstaged changes
zh_TW｜On a'$b!(c)：暫存: AbC123 pre-commit: stash unstaged changes｜stash list：stash@{0}: On a'$b!(c)：暫存: AbC123 pre-commit: stash unstaged changes
zh_TW｜On (no branch): AbC123 pre-commit: stash unstaged changes｜stash list：stash@{0}: On (no branch): AbC123 pre-commit: stash unstaged changes
fsck（en）：dangling commit 5a24ab71ea9e63d700b8f06747a7a8951c8bd57f
dangling commit 018f02d529825a8b4254178fc65056d1f1461377
dangling commit 085b6fdf16212763374057f221f9cc88e8a0e0e2
dangling commit a95b735c7e82d21393ad6e811bab51b2bd1a0543
dangling commit <id>
fsck（zh_TW）：懸空 commit 5a24ab71ea9e63d700b8f06747a7a8951c8bd57f
懸空 commit 018f02d529825a8b4254178fc65056d1f1461377
懸空 commit 085b6fdf16212763374057f221f9cc88e8a0e0e2
懸空 commit a95b735c7e82d21393ad6e811bab51b2bd1a0543
懸空 commit <id>
## 乙、照新指示逐一核對
hook 結束碼 1；HK9：1
自己的｜是
a 主旨結尾相同、沒有識別碼｜不是
b 自己帶別的識別碼｜不是
c 主旨全同（知道識別碼）、不同的上一代｜不是
d 別的識別碼、日期在 2030 年｜不是
e 這一次的主旨寫在內文｜不是
f 第二行寫著 HEAD（%s 會折成一行）｜不是
g 主旨折成兩行，合起來相同（知道識別碼）｜是
h 兩個值都抄對（知道識別碼）｜是
i 兩個值都對、只有一個上一代（知道識別碼）｜是
j HEAD 是第二個上一代（知道識別碼）｜不是
k 主旨含 CR 與 ESC｜不是
l 主旨後面多一個字（知道識別碼）｜不是
--- git show 對自己的 entry 印出：
On main: <mark> pre-commit: stash unstaged changes
<HEAD> 4ec3dd53ea9d572c9578bea8f1e06a297f100439 9cfdb18959d95f30352b8b6a188e982ae495282f
--- 同上，外來的 b：
On main: zzzzzz pre-commit: stash unstaged changes
<HEAD> a9b5c04454b805262f5cc1fbce151f604d3c397a
--- k 印到管線的位元組（git 不跳脫）：
On main: zzzzzz pre-commit: stash unstaged changes^M^[[2K^[[31mOn main: ?????? pre-commit: stash unstaged changes
--- fsck 列出的 commit：13
--- 一次列完，只留兩個條件都對的：
/bin/bash git version 2.54.0 en：自己的 g h i 
/bin/bash git version 2.54.0 zh_TW：自己的 g h i 
/bin/bash git version 2.54.0 (Apple Git-157) en：自己的 g h i 
/bin/bash git version 2.54.0 (Apple Git-157) zh_TW：自己的 g h i 
/bin/zsh git version 2.54.0 en：自己的 g h i 
/bin/zsh git version 2.54.0 zh_TW：自己的 g h i 
/bin/zsh git version 2.54.0 (Apple Git-157) en：自己的 g h i 
/bin/zsh git version 2.54.0 (Apple Git-157) zh_TW：自己的 g h i 
--- 那一條各少一處，多留下誰：
拿掉 ^[0-9a-f]*：自己的 g h i j 
拿掉 <HEAD> ：自己的 c g h i j 
拿掉 $'：自己的 g h i l 
--- k 經過 git 預設的分頁程式（在 pty 裡），ESC 與 CR 剩下：
^D^H^H^[[?1h^[=^MOn main: zzzzzz pre-commit: stash unstaged changes^[[7m^M^[[27m^[[31mOn main: ?????? pre-commit: ^[[m ^H^[[31mstash unstaged changes^[[m^M
^M^[[K^[[?1l^[>--- git stash apply：
h 結束碼 0；package.json 被改 1；On branch main
i 結束碼 128；package.json 被改 0；fatal: '<id>' is not a stash-like commit
b 結束碼 0；package.json 被改 1；On branch main
自己的 結束碼 0；變更回來 1
## 丙、entry 還在 git stash list 裡（別的 entry 在上面）；空的清單
stash@{0}: On main: theirs
stash@{1}: On main: AbC123 pre-commit: stash unstaged changes
On main: AbC123 pre-commit: stash unstaged changes
<HEAD> b336ae49a0a6724534d6f53dd74a1c009859343a
On main: AbC123 pre-commit: stash unstaged changes
<HEAD> b336ae49a0a6724534d6f53dd74a1c009859343a
git stash apply stash@{1} 結束碼 0
沒有懸空 commit 時，一次列完的那一條印出：<HEAD>  base （結束碼 0）
refs/stash 是亂碼：stash list 結束碼 0：
## 丁、別的程式在 hook 讀 HEAD 之後、push 之前移動了 HEAD
hook 結束碼 1；HK9：1
自己的 entry，主旨相符：1；第一個上一代是 hook 讀到的 HEAD：否；有備份：1
## K1、照新指示做到底
hook 結束碼 1；HK9：1
fsck 列出外來的：1；兩個條件都對的有 1 個；是外來的：不是
套用結束碼 0；刪除回來了：是；package.json 被改：0
 D platform/en/challenges.md
M  platform/zh-TW/challenge/door-is-open/index.md
## K2、照新指示做到底
hook 結束碼 1；HK9：1
fsck 列出外來的：1；兩個條件都對的有 1 個；是外來的：不是
套用結束碼 0；變更回來：1；外來的運算式：0
 M platform/en/challenges.md
M  platform/zh-TW/challenge/door-is-open/index.md
```
