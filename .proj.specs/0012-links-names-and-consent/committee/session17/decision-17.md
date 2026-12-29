# Epic 0012 委員會決議：第十七次會議（T-0095：新擬的訊息字樣定稿、stash 認不出來的狀態移到新票）

日期：2026-12-29。材料：T-0095 的 draft PR #145（`3d9203c`）。

**出席**：第一輪主席（Fable）、opus、astra、sol、neon 五位；第二輪主席、opus、astra、sol 四位。neon 第二輪沒有輸出：它的行程已結束，紀錄是讀檔權限在非互動模式被擋下（主席等到行程結束才計票）。opus 第一輪實測（真的 git、bash 3.2.57，`printf %q` 另在 bash 5.2.37 測過）；其餘讀碼。

**主席改票**：主席第一輪對五句都投通過。四位委員找到實質問題（其中一項 opus 實測會無聲弄丟變更），主席第二輪改為提出合併各委員建議的定稿。

| 項 | 決議 | 票 |
|---|---|---|
| **HK6** | 照作者的字樣 | 第一輪 5：0 |
| **F1** HK3 分成三句 | 照定稿 | 4：0 |
| **F2** HK7 | 照定稿 | 4：0 |
| **F3** HK8 | 照定稿 | 4：0 |
| **F4** HK9 | 照定稿，最後一句照 astra、sol 的替換改弱（見下） | 同意 2（主席、opus）：不同意 2（astra、sol）；兩位的替換都只把說法改弱、彼此相容，主席併入 |
| **F5** 找不到 entry 時的判斷方式 | 照定稿：push 前後的完整差異不同就算被收走 | 4：0 |
| **F6** Node 不能啟動時 | 印絕對路徑（`printf %q`）並加註 | 4：0 |
| **F7** 範圍 | **S**：F4、F5（認不出自己的 stash entry、HK9）移到 epic 0012 的新票；T-0095 在這個狀態維持現在的行為並寫進已知限制 | S 3（主席、opus、astra）：K 1（sol） |

## 定稿全文（每句前面都有 `[pre-commit] `；作者照抄進規格，不再自行改寫）

**HK3**
- 一般（`<state>`：FA0 的狀態、`could not be written`、`was changed while the hook ran`）：` ✗ <path> <state>, so the version of _redirects from before this commit was not put back; it is kept at <file>.`
- 比不出來：` ✗ platform/public/_redirects could not be compared with the hook's copy, so the hook could not confirm that the version from before this commit is in place; its copy is kept at <file>.`
- 權限補不回去：` ✗ platform/public/_redirects has the bytes it had before this commit, but could not be given its permissions back; a copy that has them is kept at <file>.`

**HK6**（`<what>`：`was changed while the hook ran`、`appeared while the hook ran`、`could not be compared with the hook's copy`）：` ✗ platform/public/_redirects <what>; the hook saved what it found there, and that copy is kept at <file>.`

**HK7**：` ✗ platform/public/_redirects <what>, and the hook could not save what it found there, so it stopped before writing the generated _redirects.` 規格的附帶規則寫「HK3 follows as D11 says」。

**HK8**（沒有 `✗`，結束碼不變）：` The hook could not remove stash entry <id>, which it made for your unstaged changes under platform/ other than platform/public/_redirects. Those are back in the working tree, so you do not need the entry. To remove it, find the name beside that id with git stash list --format='%gd %H', then run git stash drop with that name right away: without a name git removes the newest entry, and the names shift when an entry is added. If the listing fails or does not show that id, leave it; nothing needs to be done.`

**HK9（交給新票，T-0095 不實作）**：` ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything under platform/, look for an entry whose subject ends with "<hook 實際用的 stash 主旨>": first in git stash list, then among the commits that git fsck --no-reflogs lists. Earlier runs leave commits with that subject too, so look at each one's date and changes with git show --format='%ci %s' <id>, and use git stash apply <id> only if you can tell that it is from this commit; otherwise leave it. git stash apply may fail or conflict, and does not bring back what was staged. There may be none, if the push took nothing.`
- 有備份時接：` The hook's copies of the regular files among those changes are in <folder>; nothing else, such as a link or a deletion, is among them.`
- 沒有備份時接：` The hook has no copies of them: none of them left a regular file to copy.`

**Node 不能啟動時**：HK3、HK6 的路徑由 `printf %q` 印成絕對路徑，路徑之後、句點或分號之前加 ` (bash-quoted; paste it whole into bash or zsh)`。規格 R10 寫明 `%q` 也跳脫空白與 shell 特殊字元，並註明這取代第三次會議定的固定文字（只印資料夾名稱）。B10 在 `LC_ALL` 是 UTF-8 時也跑一次，路徑用含空白、中文、ESC、引號與反斜線的 `TMPDIR`，並驗證貼回後逐位元組還原。

## F7 選 S 的條件（opus 提出，主席採納）

1. **整組移走，不留半套**：原型的 `taken`、push 之後那一行、`finish` 的 HK9 分支都不進 T-0095。留著已知會漏判的版本，等於讓規格宣稱做不到的保證（opus 實測：只要有一個變更留得下來，被收走的刪除、權限、連結就看不出來，hook 回傳 0、沒有訊息）。
2. **規格同步改窄**：D11 的「hook 的 stash entry 不會默默留下（HK8、HK9）」改成只講 HK8；R10、E16、X-1、test plan 的 B9、B10 拿掉 HK9。已知限制如實寫出後果：push 之後認不出自己的 entry 時，commit 可能照樣成立，老師未 stage 的變更不在工作目錄，也沒有訊息；這和今天的 hook 相同。
3. **取代關係**：第十五次決議條件 3 的「讀不到 `refs/stash`」部分、第十六次決議條件 4 與條件 5，改由新票處理。HK8（drop 失敗，TQ9）留在 T-0095。
4. **新票**（下一個編號，epic 0012，排在 T-0095 之後、epic 結案之前；請作者在這個 PR 加票檔與 `tickets.md` 的列）：帶著 F4 的定稿與 F5 的判斷方式開票，字樣不再開會。F5 給實作者的提醒（opus，讀碼與推論，實作前要量）：index 比內容（`git ls-files -s` 這一類），不比 index 檔案的位元組；push 前的那一份要在登記「已開始 push」之前完整寫好；`git commit -a` 的 `index.lock` 被 git 刪掉時前後必然不同，會印 HK9，是安全的誤報，要有案例寫明預期。astra：把一個 id 當成自己的 entry 之前確認物件存在而且是 stash 的結構。neon：比對備份前確認路徑仍是一般檔案。「有沒有備份」兩種結尾與暫存資料夾的去留照定稿。新票會再動 `scripts/pre-commit.sh`，不可與 T-0095 同時進行。
5. `refs/stash` 指向不存在的物件時不受影響：hook 會把它當成自己的 entry，還原失敗後印 W9（opus，讀碼推論）。

## test plan 定案前要補的案例（第一輪第 4 項，去掉屬於新票的）

- B8：HK7 的 `appeared while the hook ran`（本來沒有、另存失敗；只有 HK7、沒有 HK3）；「第一次比較失敗、善後比較成功且相同，因此沒有 HK3」；HK6 接在 HK5 之後。
- B5、B9：HK3、HK5 在第二、三次檢查的 `is not a folder`、`is not a regular file`、`could not be read` 全文；「看不到」分清 HK3（本來有）與 HK5（本來沒有），並依 L29 標明有、無 stash。
- B6：權限補不回去的案例改成 HK3 的新句子。
- B9：HK8 加上 `git commit -a` 的 `index.lock` 被 push 改過、接著 drop 失敗（HK8 加非 0 結束碼）；「清單裡沒有它」的造法與斷言要一致（刪 reflog 時改用 `git rev-parse refs/stash` 斷言）。
- 屬於新票的（條件 4 的三種漏判、HK9 的各種結尾、同主旨的舊 commit、push 自己失敗或中途訊號、HK9 與 HK3 同時出現）寫進新票的 Notes。

## 主席的說明

- sol 對 F7 的少數意見：這是已知可能弄丟變更的狀態，應在 T-0095 一併處理。多數的理由是它今天就存在、不是 T-0095 造成的，而且 F5 的 index 部分還沒有人量過；新票列為 epic 結案的前置，缺口不會帶出這個 epic。
- 新增一張票改變了拆票。主席依使用者「epic 0012 的問題都由委員會決定」的指示定案，並明確列給使用者看（和 T-0099 相同的處理）。
- 這張票的 test plan 已經三版、規格修訂三次。回顧要記：第十五次決議的條件 3 是主席採納委員的反例後加的，沒有先估它對範圍的影響；訊息字樣交給作者「擬定」而沒有先審，多花了兩次會議。之後新增條件前先問「這在不在這張票的範圍」，新訊息由委員會給定稿。
- 定案程序：作者照本決議改規格與 test plan（HK 字樣照抄）、加新票，回報 head 與改了哪些列；主席核對字樣逐字相同後回覆定案，不再開會，除非出現新的設計選擇。
