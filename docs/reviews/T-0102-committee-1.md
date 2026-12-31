# T-0102 委員會決議（第一次：test plan 與字樣）

日期：2026-12-31。委員：主席、opus（實測）、astra、sol。審的版本：`093f18e`。這張票還剩一次委員會（PR）。

## 一、題目

| 題 | 決議 | 票 |
|---|---|---|
| Q1 | A，兩個值各佔一行 | 四票 |
| Q2 | 草稿加兩處修改，見第二節 | 主席、opus 照草稿小改；astra、sol 要重排，不採，理由見第五節 |
| Q3 | A，但篩選指令換掉，HK9 提到 README 的那句留著 | 四票 |
| Q4 | A | 四票 |
| Q5 | A，README 第 2 步加一句說明「主旨對、id 不對」 | 四票 |
| Q6 | 同意，X21 一起改 | 四票 |

會多擋下的 0 列，刪改老師檔案的 0 列。D28 四條件、hook 停下的時機、AC 都不改。

## 二、HK9 定稿（六行，一次印出）

```text
[pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too.
[pre-commit]   Before you change anything under platform/, look for this commit's stash entry, if there is one: first in git stash list, then among the commits that git fsck --no-reflogs lists (README.en.md has a line that filters them). Check each one with git show -s --format='%s%n%P' <id>, where a name such as stash@{0} will do for <id>. Take it for this commit's only if the first line ends with
[pre-commit]     <subject>
[pre-commit]   and the second line begins with
[pre-commit]     <head>
[pre-commit]   which is HEAD as the hook read it before the push; the second line lists the parents, the first one first. Leave every other one alone, whatever its date: it can be from an earlier run, another worktree or someone else's branch. Use git stash apply <id>, never without the <id>, only for the one where both are right; it may fail or conflict, and does not bring back what was staged. There may be none, if the push took nothing.
```

`<subject>`、`<head>` 由 hook 換成值；`<id>` 照原樣印出。兩種結尾接在最後一行，一個字都不改。

## 三、README 定稿（HK9 那一項的第 1、2 步；其他不變）

指令放進程式碼區塊，兩份逐字相同，`SUBJECT` 不翻譯：

```sh
LC_ALL=C git fsck --no-reflogs | sed -n 's/^dangling commit //p' | git log --no-walk --stdin --format='%H %P %s' | LC_ALL=C grep -F ': SUBJECT'
```

`README.md`：

1. 訊息裡有兩個值各佔一行：這一次的 stash entry 的主旨（`pre-commit:` 前面是六個字元的識別碼），和一個 commit id。先執行 `git stash list`，找主旨結尾和它相同的 entry。沒有、第 2 步核對不對，或指令本身失敗時，再到 `git fsck --no-reflogs` 列出的 commit 裡找。它只列 id，可能有很多個，用這一行篩選（在 bash 或 zsh 執行，先把 `SUBJECT` 換成訊息裡的主旨，前後不要多出空白或換行；它可能先印出錯誤）：〔指令〕印出來的每一行，開頭是 id，接著是上一代，最後是主旨；能不能套用，看第 2 步。什麼都沒印，不代表變更不見了：先確認主旨換對了；還是沒有，而訊息有印出備份資料夾時，就看第 3 步。
2. 套用之前，用 `git show -s --format='%s%n%P' <id>` 核對（`<id>` 也可以是 `stash@{0}` 這種名稱）：第一行的結尾要和訊息裡的主旨相同，第二行的開頭（第一個上一代）要是訊息裡的 commit id。兩個都對，才執行 `git stash apply <id>`；不要省略 `<id>`，省略時 git 會套用清單最上面的那一個。有一個不對就不要動它：以前的 commit、別的 worktree，或你抓下來的別人的分支，都可能留下很像的 commit，日期也可以造假。主旨對而 commit id 不對時，可能是別的程式在 hook 執行時 commit 了：一樣不要套用；訊息有印出備份資料夾時照第 3 步取回檔案，刪除和連結要自己重做。找回來之前，先不要再抓別人的分支。

`README.en.md`:

1. Two values in the message stand on lines of their own: the subject of this commit's stash entry, with a mark of six characters in front of `pre-commit:`, and a commit id. Run `git stash list` and look for an entry whose subject ends the same way. When there is none, when step 2 rules it out, or when the command itself fails, look among the commits that `git fsck --no-reflogs` lists. It lists ids only, and there can be many, so filter them with this line (in bash or zsh, with the message's subject in place of `SUBJECT`, and no space or line break added; it may print an error first): 〔指令〕Each line it prints has the id, then the parents, then the subject; step 2 tells whether you may apply it. When it prints nothing, your changes are not necessarily gone: check that you put the subject in correctly, and if there is still nothing and the message names a folder of copies, go to step 3.
2. Before you apply it, check it with `git show -s --format='%s%n%P' <id>` (a name such as `stash@{0}` will do for `<id>`): the first line has to end with the message's subject, and the second has to begin with the message's commit id, which is the first parent. Run `git stash apply <id>` only when both are right, and never leave out the `<id>`: git then applies the entry on top of the list. Leave it alone when either is not right: earlier commits, other worktrees and branches you fetched from someone else can leave commits that look much the same, and a date can be made up. When the subject is right and the commit id is not, another program may have committed while the hook ran: leave that one alone too; when the message names a folder of copies, take the files back as in step 3, and redo deletions and links by hand. Until you have your changes back, fetch nobody else's branch.

## 四、test plan：核准，照下面改

- **A1、A3**：跟著六行與新句子改；test plan 裡寫「五行」的地方（字樣草稿、A1、「既有測試」）都改成六行。
- **A2**：新增用訊息問 entry 的斷言；有備份時，原本用資料夾名稱比對識別碼的斷言**保留**。這樣「除了 HK9 的文字，其他斷言一個都不動」沒有例外（M5）。
- **A5**：不變，它量的是第 2 步。A12 改寫時保留逐位元組與權限的檢查。
- **A9**：改測新指令，`SUBJECT` 換成訊息裡的主旨。印出自己的；沒有識別碼、識別碼不同的不印；主旨全同而上一代不同的會印，交給第 2 步擋下。另加五個案例：缺一個 commit 物件；`i18n.logOutputEncoding=big5` 加中文分支名稱；`HEAD` 在 push 前被移動（照樣印得出來，第 2 步判為不套用）；`SUBJECT` 沒換（不印）；`fsck` 沒有列出 commit（`git log` 會改讀 `HEAD`；案例的 `HEAD` 主旨沒有識別碼，所以不印）。mutation：`^dangling commit` 換回 `.* commit`、拿掉第二個 `LC_ALL=C`、主旨改成固定字樣。測試環境會清掉 `LANG` 與 `LC_*`，big5 的案例要自己設一個 UTF-8 語系，並親眼看到拿掉第二個 `LC_ALL=C` 時變紅；做不到就寫進「不由測試涵蓋」。原稿「只印出自己的那一行」由這一條取代。
- **A10**：兩份的篩選指令逐字相同，就是 A9 執行的那一行；第 2 步都有不要省略 `<id>`。
- 總數仍是 10 列：★10、✎3、⛔0、⚠0。

規格第 17 版：test plan 所列的格子照改，另外：
- D28 寫明印出來的是四個條件裡的兩個。
- X-1 寫新指令，並寫明沒有印出不代表變更不見了。
- TB1「不保護」：知道這一次的識別碼之後才做（或識別碼碰巧相同），而且上一代也相同的 commit。

## 五、不採的意見

| 意見 | 理由 |
|---|---|
| astra、sol：重排 HK9，把指示移到第一行，改寫多數句子 | 指示現在自成一行，已經看得到。第一行與結尾是前幾次定稿；搜尋與核對的句子是這次的草稿，已逐句檢查過各種狀態，重寫就要重新檢查 |
| sol：`cat -v`、`--no-pager`、逐筆 `git show` 的迴圈；astra：`--no-notes`、`log.showSignature=false` | opus 在所測的設定下核對得到 hook 自己的 entry（它沒有簽章）。有簽章的外來 commit 在 `log.showSignature` 之下會先多印一行，結果是對不上、不套用；外來的 commit 要騙過，主旨都得先有這一次的識別碼，屬於 Q4 的殘留 |
| sol：先前的指令在空清單時會印 `HEAD` | 事實成立；`HEAD` 的主旨沒有這一次的識別碼，篩選後不印。收成 A9 的案例 |
| opus：留用 `<主旨>`／`<subject>` 並提醒刪角括號 | 改用沒有角括號的 `SUBJECT`（astra、sol 的做法），這種錯誤就不會發生 |
| astra：A1 測輸出讀取端關閉 | 不是這張票的改動 |
| 比對人（sol）：HK9 提到 README 的那句改成「如果你的 README 還有」 | Q3 已經決定保留，PL-E08 是同樣的寫法 |

## 六、逐句比對

定稿由 sol 逐句比對，提出九項：採七項（stash entry 的主旨、第 2 步核對不過時繼續找、沒有備份資料夾時不叫人看備份、六行、A9 的兩處說明、兩個理由的寫法），不採一項（上表最後一列），一項原稿已寫（空清單，補清楚）。採納後的句子由主席再讀過一次，沒有再送委員。
