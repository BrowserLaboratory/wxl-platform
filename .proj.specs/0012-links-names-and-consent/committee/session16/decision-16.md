# Epic 0012 委員會決議：第十六次會議（T-0095 的 TQ9、TQ10，以及第十五次決議的落實）

日期：2026-12-29。材料：T-0095 的 draft PR #145（`317b8d0`）：規格第 10 版、test plan 第 2 版、第二版原型與量測。

**出席**：主席（Fable）、opus、astra、sol、neon 五位，一輪。這一次委員都只讀碼；引用的實測是作者的（`review/measure-T-0095.md` 第 5 節）。

**更正第十五次決議的出席紀錄**：neon 第二輪有回覆，投 E。主席計票時它的檔案還是 0 位元組，之後才寫完，所以決議誤記為缺席。TQ1 第二輪是 **5：0**。neon 那一輪另外推論出「善後剛開始就收到訊號」的縫隙，作者實測成立，就是這次的 TQ10。

| 項 | 決議 | 票 |
|---|---|---|
| **TQ9** 只有 `git stash drop` 失敗 | **A**：印 HK8，結束碼不變，commit 成立 | 5：0 |
| **TQ10** 善後剛開始就收到訊號 | **A**：`on_signal` 發現善後已開始就返回，讓它做完 | 5：0 |
| **落實檢查** | test plan 第 2 版與規格第 10 版照下面條件改完後定案 | — |

## 定案前要改（條件）

1. **比不出來不等於改過**（opus、astra、sol、neon 四位各自指出）：D11 把「無法比較」（`cmp` 出錯）當成不同來保留備份，這是對的；但 HK3、HK6、HK7 這時只有 `was changed while the hook ran` 可用，hook 其實不知道檔案有沒有被改。給「比不出來」一個自己的狀態字樣，HK6、HK7 要有對應的說法；B7、B8 各補一例「位元組其實相同、比較卻失敗」，比對全文。neon 另指出：本來沒有 `_redirects`、執行期間被新建時，`was changed` 也不準（是新出現的檔案）；另存的旗標設在真的寫入之前，中間停下時 HK6 不可說 `before writing its own`（推論，請作者對照自己的實作）。
2. **HK8 的指示與範圍**（opus、astra、neon）：不帶參數的 `git stash drop` 刪的是最上面的一個，不一定是 hook 的那個 `<id>`，而且 `drop` 不接受 commit id。改成指名怎麼找到它再刪（例如先用 `git stash list --format='%gd %H'` 找到這個 id，再 `git stash drop stash@{n}`）；B9 補一例「hook 的 entry 不在最上面」。「unstaged changes under platform/ are back」要排除 `_redirects`（後面可能接著 HK3 說它沒放回）；補 HK8 與 HK3 同時出現的案例。TQ9 採 A 之後 commit 是成立的，HK8 不該用拒絕 commit 的 `✗` 開頭（neon）；字樣由作者擬定。
3. **「只補權限」那一步失敗**（opus、astra、sol）：原型在內容相同、權限不同時用 `cp -p` 整份重寫，失敗被吞掉後回報成功，備份就刪了；磁碟滿時檔案可能變空（推論）。這也違反 D11「內容相同的檔案不再寫入，只改權限」。規格寫明只改權限、不重寫內容，失敗時走 HK3 並保留備份；B6 補這一例。
4. **`refs/stash` 壞掉時不一定走到 HK9**（opus，推論）：現在以結束碼分辨，1 當成「沒有 stash」，大於 1 才算讀不到；作者的案例用假 git 回 128。真的 git 遇到壞掉或讀不到的 ref 可能回 1，entry 就默默留下。B9 加一例用真的 git、push 之後讓 `refs/stash` 壞掉或讀不到；若回 1，至少在「push 之前有 entry、之後卻是空的」與「push 成功卻認不出 entry」時走 HK9。sol 另指出：已取得 entry 之後 `git stash list` 失敗，與讀不到 `refs/stash` 要分開，HK8 對 entry 的狀態不可說得太確定。**請先實測真的 git 的結束碼再定做法。**
5. **HK9 說得太滿**（opus、astra、sol、neon）：「The hook's copies of those files」只包含一般檔案，連結不複製、刪除也不在裡面，而且在 `raw/` 子資料夾。改成如實的說法，免得老師以為有全部的備份而刪掉 stash；B9 補含連結的案例。neon：push 中途停下時 index 也可能受影響，HK9 不可只提未 stage 的變動（推論）。
6. **允許多一個 stash entry 的清單**（opus、astra、sol、neon）：共用工具那一列只列 B6「放不回去」與 B9 三種，漏了決議條件 3 的「index 不見」，以及 push 中途停下、改到 repository 自己的 index 時現有 hook 也會留 entry（`scripts/pre-commit.sh:414-417`）。L31 的句子一併改。B9 的兩種失敗逐項寫出對 `_redirects`、index、結束碼的斷言。
7. **Node 不能啟動時的路徑**（sol）：HK3、HK6 這時只印資料夾名稱，B10 還把它列為預期，和第十五次決議條件 1 的「絕對路徑」不一致。固定文字也要帶絕對路徑；B10 補 HK9（路徑與 Node 失敗時的文字），並補上漏掉的 ⚠。規格 E16 補 HK6、HK9。
8. **假 git 的案例寫明走哪一條**（neon、opus）：B5～B11 逐例寫明是直接執行 hook（`PATH`）還是經由真的 `git commit`（`GIT_EXEC_PATH`）；B8「都通過、commit 成立」、B9 的 TQ9 案例、B11 的 `index.lock` 必須經由真的 `git commit`。B6「真的 `git stash push` 弄丟」要斷言留下的是連結、目標沒變。第 8 階段的 L31、L33 寫明在 `git commit` 底下怎麼造。放在 `GIT_EXEC_PATH` 的假 git 也可能收到 git 自己呼叫的子指令（opus，推論）：計次時比對完整參數。
9. **TQ10 的案例**（opus）：INT、TERM、HUP、QUIT 各跑一次；`kill` 沒有插進 hook 的副本時，案例要失敗。
10. **小修**：A4 的 FIFO 案例寫明帶 `--primary-locale`（否則 `_redirects` 不是固定路徑，不會有 A0）；A5 涵蓋 B 模式全部固定路徑的暫存路徑（`.vitepress/config.mts`、`deploy.yml` 的也要）；`--plain-form`「最後一筆沒有 NUL 也照印、空輸入什麼都不印」寫進規格 R10；X-1 與 test plan D 區補 HK6、HK9 留下的東西怎麼取回與刪除；票檔 Notes 同步 TQ1 的 E 案，Stage 8 同步 Linux 零略過與 `GIT_EXEC_PATH`。

## 主席的說明

- 條件 1、2、5 是同一類：新訊息說了 hook 不知道的事（ADR-0011）。這幾句是第十五次決議要作者「擬定」的，沒有經過任何審查就進了規格第 10 版；四位委員各自抓到。之後凡是新擬的 canonical string，都要先給委員會看過字樣再定案——**這次改完的 HK3、HK6～HK9 全文請列在回報裡**，主席核對時會逐句看。
- 條件 4 的做法取決於真的 git 的行為，委員只有推論；先量再定。
- **規格版號**：T-0096 的分支也把規格升到「第 10 版」，改同一批檔案。先合併的沒事；後合併的那一張要 rebase、把自己的修訂改成第 11 版並重跑 `check-matrix`。兩張票都已收到這一句。
- 定案程序：改完後回報 head、改了哪些列、HK 字樣全文與條件 4 的量測；主席核對後回覆定案，不必再開會，除非出現新的設計選擇。
