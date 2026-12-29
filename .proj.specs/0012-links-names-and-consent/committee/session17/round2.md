# Epic 0012 委員會：第十七次會議第二輪（定稿表決，字樣的最後一輪）

你是 wxl-platform 專案 epic 0012 設計委員會的委員。你所在的資料夾是 repository 的唯讀副本（T-0095 的 draft PR，3d9203c）。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

第一輪結果：HK6 五票通過。主席第一輪全投通過，四位委員找到實質問題，主席改票。下面是主席把各委員建議合併後的**定稿**。這是字樣的最後一輪：每一項投「同意」或「不同意」；不同意請給**最小的**替換字樣（一句以內）。多數決定案，之後不再為字樣開會，由作者照定稿寫進規格。每句前面都有 `[pre-commit] `。

## 定稿

**F1　HK3 分成三句**
- 一般（`<state>` 是 FA0 的狀態、`could not be written`、`was changed while the hook ran`）：維持 ` ✗ <path> <state>, so the version of _redirects from before this commit was not put back; it is kept at <file>.`
- 比不出來：` ✗ platform/public/_redirects could not be compared with the hook's copy, so the hook could not confirm that the version from before this commit is in place; its copy is kept at <file>.`（astra、sol）
- 權限補不回去：` ✗ platform/public/_redirects has the bytes it had before this commit, but could not be given its permissions back; a copy that has them is kept at <file>.`（opus、neon）

**F2　HK7**：結尾改成 `so it stopped before writing the generated _redirects.`（sol）；規格的附帶規則改成「HK3 follows as D11 says」（opus、astra）。

**F3　HK8**（沒有 `✗`，結束碼不變）：
` The hook could not remove stash entry <id>, which it made for your unstaged changes under platform/ other than platform/public/_redirects. Those are back in the working tree, so you do not need the entry. To remove it, find the name beside that id with git stash list --format='%gd %H', then run git stash drop with that name right away: without a name git removes the newest entry, and the names shift when an entry is added. If the listing fails or does not show that id, leave it; nothing needs to be done.`（astra、sol、neon 的顧慮：清單失敗不等於不存在、名稱會移位）

**F4　HK9**（opus 的全文，開頭依 astra 改成 started）：
` ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything under platform/, look for an entry whose subject ends with "<hook 實際用的 stash 主旨>": first in git stash list, then among the commits that git fsck --no-reflogs lists. Earlier runs leave commits with that subject too, so look at the dates with git show -s --format='%ci %s' <id>, and take one only if it is from this commit; git stash apply <id> puts it back. There may be none, if the push took nothing.`
- 有備份時接：` The hook's copies of the regular files among those changes are in <folder>; nothing else, such as a link or a deletion, is among them.`
- 沒有備份時接：` The hook has no copies of them: none of them left a regular file to copy.`（這時不留暫存資料夾，除非 HK3 需要它）
- 理由（opus 實測）：`git fsck --no-reflogs` 會列出每一個丟掉過的 stash，hook 每次成功都丟一個、主旨相同；非英文介面不印 `dangling`；push 什麼都沒收時也會印 HK9；只刪了一般檔案時原句「there was no regular file among them」不成立。

**F5　條件 4 的判斷方式**：push 之前與之後各記一份「工作目錄相對於 index 的完整差異（含刪除、權限、連結目標）＋未追蹤清單＋ index 的內容」，找不到自己的 entry 時**只要前後不同就算被收走**，停下印 HK9；比不出來也停下。另外（astra）：把一個 id 當成自己的 entry 之前，確認那個物件存在而且是 stash 的結構；比對備份之前先確認路徑仍是一般檔案（neon：不可穿過連結或卡在 FIFO）。opus 實測它的版本（`git diff --no-ext-diff --no-textconv --binary` 加未追蹤清單）把兩種漏判都變成 HK9、結束碼 1，正常情形仍回 0；index 的部分沒有人量過，作者實作前要量。

**F6　Node 不能啟動時**：照作者的做法印絕對路徑（`printf %q`；opus 實測 bash 3.2.57 與 5.2.37 對空白、控制字元、中文、U+202E 的輸出相同、全是 ASCII，貼回 bash、zsh 都還原成原路徑），在路徑後加註 ` (bash-quoted; paste it whole into bash or zsh)`（astra、sol、neon）。規格 R10 寫明 `%q` 也跳脫空白與 shell 特殊字元，並註明取代第三次會議的固定文字。

**F7　範圍（主席提出）**：HK9 與 F5 處理的是「`refs/stash` 壞掉或 hook 認不出自己的 entry」。這不是這張票原本的範圍（連結與 `_redirects`），是第十五次決議條件 3 帶進來的；現在的 hook 在這個狀態下就會默默留下 entry 或弄丟變更。兩個選項：
- **K**：留在 T-0095，照 F4、F5 做。代價：這張票已經三輪 test plan、規格三次修訂，hook 的善後越寫越大。
- **S**：F4、F5 移到 epic 0012 的一張新票（排在 T-0095 之後、epic 結案之前），T-0095 在這個狀態維持現在的行為並寫進已知限制；HK8（drop 失敗）留在 T-0095。代價：兩張票之間這個缺口還在（和今天一樣）；新票要再動 `pre-commit.sh`。

## 請交的回覆
台灣繁體中文，精簡。一張表：F1～F7 各一列：**票**（同意／不同意；F7 投 K 或 S）、一句理由、不同意時的最小替換字樣。只輸出回覆本身。
