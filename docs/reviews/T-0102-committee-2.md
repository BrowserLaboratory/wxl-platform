# T-0102 委員會決議（第二次：PR #160，最後一次）

日期：2026-12-31。委員：主席（實際執行）、astra、sol。審的版本：`433a09b`。

## 決議
1. **`stash@{0}` 會位移：採乙**。astra、sol 投乙並列為必修；主席原本投甲，改投乙。甲的「馬上套用」只縮短空窗；乙用核對時印出的 id 套用，核對與套用一定是同一個 commit。這個空窗是這張票新加的建議造成的，所以在這張修。
2. **C2（不再看變更內容）**：不做，TB1 已列。
3. 實作與第一次決議、規格第 17 版一致（三人都確認）。
4. **A10 補強**：刪掉 README「兩個都對」的說明時，現在的斷言仍會過（astra、sol 讀碼）。一起補。

## 定稿
**HK9 第 2 行**，指令換成：`git show -s --format='%s%n%P%n%H' <id>`，其餘不變。

**HK9 第 6 行**，從 `Use git stash apply` 到 `what was staged.` 換成：
`Use git stash apply <id> only for the one where both are right, with the id on the third line for <id>: never with a name such as stash@{0}, which can come to mean another entry when something else stashes, and never without the <id>; it may fail or conflict, and does not bring back what was staged.`

**README.md 第 2 步**：核對指令換成 `git show -s --format='%s%n%P%n%H' <id>`；「兩個都對……最上面的那一個。」換成：
兩個都對，才執行 `git stash apply <id>`，`<id>` 用第三行印出的 id：不要用 `stash@{0}` 這種名稱，核對之後別的 worktree 又 stash 時，它會指到別的 entry；也不要省略 `<id>`，省略時 git 會套用清單最上面的那一個。

**README.en.md step 2**：同一個指令；`Run … top of the list.` 換成：
Run `git stash apply <id>` only when both are right, with the id on the third line for `<id>`: never with a name such as `stash@{0}`, which comes to mean another entry when another worktree stashes in between, and never leave out the `<id>`: git then applies the entry on top of the list.

## 測試與規格
- **A7**：先更新 `advice()`，讓它取出新字樣的套用指令。核對 `stash@{1}` 之後記下第三行的完整 id，套用前再放一個別人的 entry，確認名稱已經位移，再用記下的 id 套用；變更回來，自己的與別人的 entry 都還在。mutation：只改成用核對時的名稱套用，由還原狀態的斷言變紅，不是由擷取失敗變紅。
- **A10**：兩份 README 的第 2 步都要斷言新的 `git show` 指令，以及四件事：第一行的主旨、第二行的第一個上一代、兩個都對才套用、用第三行的 id。保留既有的篩選指令與不可省略 `<id>`。mutation：中英文各刪一項，每次都要變紅。
- 規格仍是第 17 版：HK9 與 L35、X-1 跟著改；`disposition-revision-17.md` 加一列。
- 第 8 階段 K1、K2 在新的 head 重跑。
- 沒有會多擋下的列，沒有刪改檔案的列。

## 主席的獨立核對（`433a09b`，macOS）
HK9 相關的 102 個案例全過；自己設計的 9 種 mutation 全部抓到；定稿字樣逐字相同。

## 逐句比對
sol 比對定稿：README 中英文沒有問題；A7、A10 的說明兩處，都採。主席另用拋棄式 repository 實測：核對後再 stash，`stash@{0}` 已指到別的 entry，用第三行的 id 套用，變更仍正確回來。
