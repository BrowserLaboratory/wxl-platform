# T-0102：test plan（第 5 階段，第 4 版，照第一、二次決議改；2026-12-31 核准）

票：`.proj.tickets/maintenance/T-0102-hk9-names-this-run.md`（M1～M6）。
證據：[`measure-T-0102.md`](../../.proj.specs/0012-links-names-and-consent/review/measure-T-0102.md)。要決定的事：[`T-0102-questions.md`](../../.proj.specs/0012-links-names-and-consent/review/T-0102-questions.md)。決議：[`T-0102-committee-1.md`](T-0102-committee-1.md)、[`T-0102-committee-2.md`](T-0102-committee-2.md)。反方檢查與處置（對第 1 版）：[`test-plan-T-0102-challenge.md`](test-plan-T-0102-challenge.md)。

- **★ 新字樣**：這一列比對這張票新增、由委員會定稿的句子。
- **✎ 改寫既有測試**。
- **⛔ 會多擋**、**⚠ 刪改**：**這張票都是 0 列**。HK9 在同樣的狀態印，hook 做的事一樣。
- **先紅**：先看 *斜體* 的案例失敗，再寫最小實作。標「回歸」的一開始就是綠的，由寫明的 mutation 證明它會紅。
- **［P］** 直接執行 hook，假工具在 `PATH` 最前面；**［E］** 真的 `git commit`，假 `git` 放在 `GIT_EXEC_PATH`。

## 字樣（定稿）

### HK9

`<subject>` 是 `STASH_SUBJECT`（識別碼加固定字樣），`<head>` 是 `HEAD_ID`（完整的 id）。六行，一次印出：

```text
[pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too.
[pre-commit]   Before you change anything under platform/, look for this commit's stash entry, if there is one: first in git stash list, then among the commits that git fsck --no-reflogs lists (README.en.md has a line that filters them). Check each one with git show -s --format='%s%n%P%n%H' <id>, where a name such as stash@{0} will do for <id>. Take it for this commit's only if the first line ends with
[pre-commit]     <subject>
[pre-commit]   and the second line begins with
[pre-commit]     <head>
[pre-commit]   which is HEAD as the hook read it before the push; the second line lists the parents, the first one first. Leave every other one alone, whatever its date: it can be from an earlier run, another worktree or someone else's branch. Use git stash apply <id> only for the one where both are right, with the id on the third line for <id>: never with a name such as stash@{0}, which can come to mean another entry when something else stashes, and never without the <id>; it may fail or conflict, and does not bring back what was staged. There may be none, if the push took nothing.
```

兩種結尾接在最後一行，一個字都不改。

**每一句在每種狀態是否成立**

| 句子 | 狀態與判斷 |
|---|---|
| 開頭到 `may have changed too`、兩種結尾、`There may be none…` | 沒有改，照第十七、二十五次決議 |
| `look for this commit's stash entry, if there is one: first in…, then…` | entry 不存在（誤報、被別的程式刪掉）時也成立 |
| `README.en.md has a line that filters them` | 上游成立；老師改寫過自己的 README 時可能不成立，hook 不知道。PL-E08 已有同樣的寫法。要不要留是 Q3 |
| `a name such as stash@{0} will do for <id>` | 只說核對，實測成立（量測第 4 項）；套用要用印出的 id，見下一列 |
| `with the id on the third line…: never with a name such as stash@{0}, which can come to mean another entry` | 核對之後別的 worktree 又 stash 時，名稱會位移；id 不會（主席實測，A7） |
| `Take it for this commit's only if…` | 寫成指示。寫成事實（`It is this commit's only if…`）會在一種狀態不成立：`HEAD` 在 push 前被移動時，真正的 entry 上一代對不上（量測第 8 項）。只說「only if」，不說符合就一定是（第 7 項） |
| `which is HEAD as the hook read it before the push` | 每種狀態都成立：這個值就是那時讀的，讀不到就不會 push |
| `the second line lists the parents, the first one first` | `%P` 的定義。沒有上一代的 commit 第二行是空的，對不上，不套用 |
| `never without the <id>` | 省略時 git 套用清單最上面的那一個（opus 實測） |
| `it can be from an earlier run, another worktree or someone else's branch` | 「can」，沒有說是哪一種 |

**刪掉的**：`whose subject ends with "pre-commit: stash unstaged changes"`、`Earlier runs leave commits with that subject too`、`look at each one's date and changes with git show --format='%ci %s' <id>`、`only if you can tell that it is from this commit; otherwise leave it`。前兩句由完整的主旨與最後一段取代；日期由作者自己設定；「看內容」也不可靠，對合併的 commit，`git show` 不會列出未追蹤的檔案（第三個上一代）。

**和已定稿的寫法對照**：值不放引號裡、各佔一行，讓老師在一長段文字裡找得到、可以整行選取。同一則訊息的後續行用 `[pre-commit]   ` 開頭，是 W8、O6 與 W9 第二行的既有寫法；不會和轉送行的 `  | ` 混淆。指令不加反引號，和 HK8、W9 相同。

### README（兩份的「commit 題目」、HK9 那一項的第 1、2 步；第 3～5 步不變）

````markdown
  1. 訊息裡有兩個值各佔一行：這一次的 stash entry 的主旨（`pre-commit:` 前面是六個字元的識別碼），和一個 commit id。先執行 `git stash list`，找主旨結尾和它相同的 entry。沒有、第 2 步核對不對，或指令本身失敗時，再到 `git fsck --no-reflogs` 列出的 commit 裡找。它只列 id，可能有很多個，用這一行篩選（在 bash 或 zsh 執行，先把 `SUBJECT` 換成訊息裡的主旨，前後不要多出空白或換行；它可能先印出錯誤）：

     ```sh
     LC_ALL=C git fsck --no-reflogs | sed -n 's/^dangling commit //p' | git log --no-walk --stdin --format='%H %P %s' | LC_ALL=C grep -F ': SUBJECT'
     ```

     印出來的每一行，開頭是 id，接著是上一代，最後是主旨；能不能套用，看第 2 步。什麼都沒印，不代表變更不見了：先確認主旨換對了；還是沒有，而訊息有印出備份資料夾時，就看第 3 步。
  2. 套用之前，用 `git show -s --format='%s%n%P%n%H' <id>` 核對（`<id>` 也可以是 `stash@{0}` 這種名稱）：第一行的結尾要和訊息裡的主旨相同，第二行的開頭（第一個上一代）要是訊息裡的 commit id。兩個都對，才執行 `git stash apply <id>`，`<id>` 用第三行印出的 id：不要用 `stash@{0}` 這種名稱，核對之後別的 worktree 又 stash 時，它會指到別的 entry；也不要省略 `<id>`，省略時 git 會套用清單最上面的那一個。有一個不對就不要動它：以前的 commit、別的 worktree，或你抓下來的別人的分支，都可能留下很像的 commit，日期也可以造假。主旨對而 commit id 不對時，可能是別的程式在 hook 執行時 commit 了：一樣不要套用；訊息有印出備份資料夾時照第 3 步取回檔案，刪除和連結要自己重做。找回來之前，先不要再抓別人的分支。
````

````markdown
  1. Two values in the message stand on lines of their own: the subject of this commit's stash entry, with a mark of six characters in front of `pre-commit:`, and a commit id. Run `git stash list` and look for an entry whose subject ends the same way. When there is none, when step 2 rules it out, or when the command itself fails, look among the commits that `git fsck --no-reflogs` lists. It lists ids only, and there can be many, so filter them with this line (in bash or zsh, with the message's subject in place of `SUBJECT`, and no space or line break added; it may print an error first):

     ```sh
     LC_ALL=C git fsck --no-reflogs | sed -n 's/^dangling commit //p' | git log --no-walk --stdin --format='%H %P %s' | LC_ALL=C grep -F ': SUBJECT'
     ```

     Each line it prints has the id, then the parents, then the subject; step 2 tells whether you may apply it. When it prints nothing, your changes are not necessarily gone: check that you put the subject in correctly, and if there is still nothing and the message names a folder of copies, go to step 3.
  2. Before you apply it, check it with `git show -s --format='%s%n%P%n%H' <id>` (a name such as `stash@{0}` will do for `<id>`): the first line has to end with the message's subject, and the second has to begin with the message's commit id, which is the first parent. Run `git stash apply <id>` only when both are right, with the id on the third line for `<id>`: never with a name such as `stash@{0}`, which comes to mean another entry when another worktree stashes in between, and never leave out the `<id>`: git then applies the entry on top of the list. Leave it alone when either is not right: earlier commits, other worktrees and branches you fetched from someone else can leave commits that look much the same, and a date can be made up. When the subject is right and the commit id is not, another program may have committed while the hook ran: leave that one alone too; when the message names a folder of copies, take the files back as in step 3, and redo deletions and links by hand. Until you have your changes back, fetch nobody else's branch.
````

刪掉的：用備份資料夾的名稱認識別碼（M3）、看日期與內容。篩選指令只比對主旨：第 1 版的指令也比對上一代，在缺一個 commit 物件、big5 加中文分支、`HEAD` 被移動時，自己的 entry 也不印（opus 實測）。上一代改由第 2 步核對。

## 案例（`tests/pre-commit-sh.test.ts`，seam S5）

| # | 測什麼 | 需求 | 案例與邊界 | 標記 |
|---|---|---|---|---|
| A1 | 全文與兩個值 | M1、M2、M5 | *`HK9`、`HK9_TEXT`、`expectHK9` 改成新字樣*。`HK9(...)` 回傳六行，`<subject>`、`<head>` 由測試自己算：`HEAD` 在 hook 執行後讀（印 HK9 的那一次沒有 commit，所以相同；`HEAD` 真的移動的 A3 用執行前的值）；識別碼取自假 `git` 記下的 `-m` 原文，不取自訊息；`calls()` 會把它換成 `<run>`，所以直接讀假 `git` 的紀錄檔。涵蓋有、無備份，各種結束碼與訊號，和 HK3 同時出現。60 個既有案例跟著改，**除了 HK9 的文字，其他斷言一個都不動**（M5）。mutation：`$STASH_SUBJECT` 改成 `$STASH_WORDS` | ★✎ |
| A2 | 訊息的值就是 entry 的值 | M1、M2 | *`expectHK9` 在 `refs/stash` 修好之後，用訊息裡的指令問最上面的 entry*：第一行以 `<subject>` 結尾，第二行以 `<head>` 開頭。有備份時，原本用資料夾名稱比對識別碼的斷言保留。mutation：`%P` 改成 `%p` | ★✎ |
| A3 | 印的是 push 之前讀到的 `HEAD` | M1 | *假 `git` 在 push 前移動 `HEAD`*：`<head>` 是原來的，照訊息做時自己的 entry 不算符合、沒有套用，備份在。mutation：印的時候才問 `HEAD` | ★ |
| A4 | 主旨前面的分支名稱 | M1、M2 | 回歸，［E］分支名稱含 shell 字元與中文、detached HEAD，各印一次 HK9，照訊息找得到自己的 | ★ |
| A5 | 照訊息做到底 | M4 | *［E］改寫既有的 A12*：只用訊息裡的文字。兩個值、`git show` 那條指令都從訊息取出，對 `git fsck` 列出的**每個** commit（含外來的）實際執行，再照訊息的字面看輸出：第一行以 `<subject>` 結尾、第二行以 `<head>` 開頭；只有兩個都對的套用。最後工作目錄逐位元組、逐權限和 commit 之前相同。同時放進九種外來的 commit，每一種都要先確認 `fsck` 列得出來：主旨結尾相同而沒有識別碼；別的識別碼；主旨全同、不同的上一代；別的識別碼、日期 2030 年；這一次的主旨寫在內文；第二行寫著 `HEAD`；`HEAD` 是第二個上一代；主旨含 CR 與 ESC；主旨後面多一個字。mutation：判斷各拿掉一個條件，每次都要有外來的混進來 | ★✎ |
| A6 | K1、K2 的形狀 | M4 | ［E］*由另一個 repository 抓下來的分支，抓完刪掉*；K1：這次只有刪除、沒有備份，外來的改 `package.json`；K2：外來的只改說明頁、日期 2030 年。照訊息做：變更（刪除）回來，外來的內容沒有進來 | ★ |
| A7 | 還在 `git stash list` 裡 | M4 | ［P］*別的程式的 entry 在最上面*（B1 的狀態）：照訊息對 `stash@{0}`、`stash@{1}` 各問一次，只有 `stash@{1}` 符合，記下第三行的 id；套用之前再放一個別人的 entry，確認名稱已經位移，再用記下的 id 套用：變更回來，自己的與別人的 entry 都還在。mutation：改用核對時的名稱套用，由還原狀態的斷言變紅 | ★ |
| A8 | 沒有自己的 entry | M4 | ［P］*push 什麼都沒收而印了 HK9，repository 裡有外來的*：沒有一個符合，什麼都不套用，檔案都在 | ★ |
| A9 | README 的篩選指令 | M3、M4 | *在 A5 的 repository 執行，`SUBJECT` 換成訊息裡的主旨*：印出自己的；沒有識別碼、識別碼不同的不印；主旨全同而上一代不同的會印，由第 2 步擋下。另五個案例：缺一個 commit 物件；`i18n.logOutputEncoding=big5` 加中文分支名稱（自己設 UTF-8 語系）；`HEAD` 在 push 前被移動（印得出來，第 2 步判為不套用；寫在 A3 的測試裡）；`SUBJECT` 沒換（不印）；`fsck` 沒有列出 commit（`git log` 改讀 `HEAD`，篩選後不印）。code review 補：git 說中文（守住第一個 `LC_ALL=C`）。mutation：拿掉第一個 `LC_ALL=C`；`^dangling commit` 換回 `.* commit`；拿掉第二個 `LC_ALL=C`；主旨改成固定字樣 | ★ |
| A10 | README 兩份寫的就是測過的指令 | M3 | *兩份的篩選指令逐字相同，就是 A9 執行的那一行；第 2 步都有 `git show` 那一條、第一行的主旨、第二行的第一個上一代、兩個都對才套用、用第三行的 id、不要省略 `<id>`（mutation：中英文各刪一項，每次都要變紅）；HK9 那一項裡沒有 `wxl-pre-commit.`、沒有 `%ci`*。只在上游執行（`realUpstreamDecision`，和 `sentence-map.test.ts` 相同），因為靶場會改寫自己的 README | ★ |

共 10 列：★ 10 列（A4 是回歸）、✎ 3 列、⛔ 0、⚠ 0。

## 既有測試

用草稿字樣在副本跑過，**60 個案例會紅**，全在 `tests/pre-commit-sh.test.ts`，都是因為比對 HK9 全文：

| 組 | 會紅的案例 | 數 |
|---|---|---|
| A（L35） | A1 全部 7、A2 全部 4、「A2, A5」的設定 5、A3 全部 4 | 20 |
| | A4 全部 5、A6 全部 5、A7 中的 7、A8 中印 HK9 的 1、A9 全部 2 | 20 |
| | A10 第二份紀錄的 3、A11 誤報的 1 | 4 |
| B（D28） | B1、B2 的結構反例 12、另一個 worktree 3、自己的 entry 被別的程式刪掉 1 | 16 |

- 另外要改寫：A12（不會紅，但它測的是「看日期」的舊建議）。
- 不改：D2（只在 Linux 執行，只看備份的位置），已打開確認。
- 印 HK9 的案例有的把 `hookLines(run)` 比成一個元素的陣列，改成展開 `HK9(...)` 回傳的六行。
- `create-wxl/test/` 沒有測試提到 HK9。

讀 README 的測試都打開看過，沒有一個釘住這一段：`sentence-map.test.ts`（E1、E2、Z1、Z2）、`toolchain-parity.test.ts`（`cargo install wasm-pack`）、`glossary.test.ts`（整份當語料，只問詞有沒有出現過）、`create-wxl/test/upstream-config.test.mjs`（`npm create wxl` 兩節）。`fork-init.test.ts`、`upstream-guard.test.ts` 用自己造的 README。

## 規格第 17 版要改的格子（M6，落地時同一個 PR）

| 格子 | 改成 |
|---|---|
| `traceability.md` HK9 | 定稿字樣逐字；`<subject>`、`<head>` 的意思；兩種結尾不變 |
| D28 | 加一句：HK9 印出其中兩個條件的值，即主旨與第一個上一代；四個條件裡的兩個 |
| L35 | 輸入加上：外來的 commit，主旨結尾相同；期望加上：HK9 指名這一次的主旨與 `HEAD`。已知限制加上：`HEAD` 在 push 前被移動時，自己的 entry 不符合第二個條件，照訊息會被留著；備份裡沒有刪除與連結，那些要老師重做 |
| X-1 | HK9 之後：兩個條件都對才套用；只比對主旨的篩選指令（票沒有預期，來自 Q3）；沒有印出不代表變更不見了 |
| TB1「不保護」 | 老師套用了兩個條件不符的 commit；以及知道這一次的識別碼之後才做（或識別碼碰巧相同），而且上一代也相同的 commit |
| **X21（票沒列）** | HK9 多印 `<subject>`、`<head>`：前者是 `mktemp` 產生的英數字元加常數，後者是 git 的十六進位，不必跳脫 |
| 修訂說明（兩份）、`spec.zh-TW.md` 的 `synced_from_sha` 與狀態行 | 第 17 版 |

D28 的四個條件、hook 停下的時機、AC 都不改。`pre-commit.sh` 裡說明 `STASH_WORDS` 與 `say_taken` 的註解跟著改。

## 第 8 階段

推上去的 head 的拋棄式 clone，macOS，真的 `git commit`：K1、K2 照新訊息與 README 做到底，在 bash 3.2 與 zsh 各貼一次篩選指令；T-0100 的 L35 再跑一次。RP0 (a)～(c)。

## 不由測試涵蓋

Windows 與 PowerShell（`sed`、`grep` 不在；README 寫明用 bash 或 zsh）；知道識別碼之後才做的外來 commit（量測 g、h，兩個條件都對）；老師實際讀訊息時會不會看漏；代替老師 commit 的 agent（票的 Out of scope）；`log.showSignature` 等會讓 `git show` 多印東西的設定；git 沒有中文翻譯時（CI 多半如此）第一個 `LC_ALL=C`，沒有 UTF-8 語系時第二個（兩者在作者的 macOS 上都親眼看過變紅）。

## 順序

A1、A2（同一個 commit，60 個案例一起轉綠）→ A3 → A4 → A5、A9 → A6 → A7 → A8 → README 與 A10 → 規格。
