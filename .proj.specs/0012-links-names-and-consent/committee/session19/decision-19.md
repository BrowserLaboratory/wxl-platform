# Epic 0012 委員會決議：第十九次會議（T-0095 的 PR #145：四項已知限制、合併前的審查）

日期：2026-12-29。材料：PR #145（`4e05eda`，已轉 ready）。

**出席**：主席（Fable）、opus、astra、sol 四位，一輪。neon 沒有輸出（行程結束後檔案仍是 0 位元組），缺席。opus 在拋棄式 clone 與暫存 repository 實測（macOS、git 2.54.0、bash 3.2.57）；astra、sol 只讀碼，它們的後果與 mutation 判斷是推論。

| 項 | 決議 | 票 |
|---|---|---|
| **K1** 寫到一半失敗時 `actions` 是空的 | 接受為已知限制；規格的 Schemas 補一句「寫到一半失敗時也是空的，不表示沒有寫過」 | 3：1（主席原本要求改；命令列在失敗時不印清單、訊息指名寫不進去的檔案，沒有說錯話，主席接受多數） |
| **K2** 權限有 `S`、`T` 位元時補不回去 | 接受為已知限制 | 4：0 |
| **K3** `TMPDIR` 不是合法 UTF-8 時印出的備份路徑不對 | **交給 T-0100** | opus、主席：T-0100；astra：接受（TB2 已排除非 UTF-8 的路徑）；sol：在這張票修。主席取中間 |
| **K4** 檢查後 `_redirects` 換成 FIFO 時 hook 卡住 | 接受為已知限制；TB1 補上 FIFO；「只能用 SIGKILL」要更正 | 3：1（sol 要求另開票） |
| **合併** | 完成下面「合併前」的幾項後可以合併；其餘交給 T-0100 | opus：現在就可以合併；astra、sol：修完才可以。主席把便宜而且屬於這個 PR 新增內容的項目留在合併前，其餘移到 T-0100 |

## 合併前要完成（都是文字與測試，產品程式只有一處一行）

1. **文字**：TB1 補上 FIFO（檢查與緊接的 `cmp`／`cp` 之間換上的 FIFO，和連結同一類）；K4 的描述照 opus 的實測改準（寫入前那一次比較卡住時，對整組送 SIGINT 就以 130 結束並印 HK3、留備份；只有善後中的比較不理 INT、QUIT、TERM，這時把 SIGKILL 送給 `cmp` 即可，hook 會自己做完並印「could not be compared」）。Schemas 補 K1 那一句。`review/security-T-0095.md` 的 C5 把 FIFO 寫成「已接受（TB1）」，改成依本決議。`review/disposition-revision-10.md` 仍稱 W4 的 Node 失敗不擋 commit、HK9 留在本票（sol），改準。
2. **刪 stash entry 的承諾改窄**（opus、astra、sol 一致）：刪除之前確實重新比對了 id（opus 實測：拿掉再確認那一行，「someone stashes between…」變紅）。但再確認之後、`git stash drop` 之前仍有極短的窗口，會刪到別人的 entry 而且沒有訊息；`git stash drop` 不接受 id，消不掉，main 也有同樣的窗口。`scripts/pre-commit.sh` 那一段註解的「never any other entry」改成如實的說法，並寫進 TB1（不要只留在安全審查的紀錄）。
3. **這個 PR 新增、卻沒有測試守住的保護**：`f218dcb` 在 `restore_entry` 建立清單失敗時的返回保護（`scripts/pre-commit.sh:364` 附近）沒有失敗注入的案例；opus 實測把 `|| return 1` 改成 `|| :`，相關的 32 個案例全過。補一例。同一段的 `printf >> "$WORK/remove"` 失敗沒有人看（opus 低、astra 高）：加上檢查（一行），並在同一例涵蓋。
4. **測試的斷言補強**：
   - `tests/pre-commit-sh.test.ts:4535-4543` 建了假 git，卻只斷言假 chmod 被呼叫（astra）：照第十五次決議條件 4 補上假 git 被呼叫的斷言。
   - 輸出失敗的案例（約 `:4902-4918`）只比暫存資料夾的數量，沒有核對裡面 `saved`／`replaced` 的內容（astra）：補上逐位元組的斷言。這是「兩版都不得無聲消失」的核心。
   - 新版備份的 `cp -p` 只核對了內容、沒有核對 mode（sol）：補上。
   - FIFO 的快照仍記了 `mtimeMs`（sol；第十五次決議條件 5 說只記型別與 mode）：改掉，或說明為什麼需要。
5. **請實測 sol 推論的兩個 `fork:init` mutation**：把 `renameSync` 改成直接截斷原檔寫入；拿掉 `writeAnchorFile` 的 `chmodSync`。存活就各補一例，不存活就在回報裡寫明是哪個案例抓到。
6. **規格版號**：PR #143（T-0096）會先合併。它合併後 master 會通知；屆時 rebase、把這張票的修訂改成第 11 版、重跑 `check-matrix`。

## 交給 T-0100（請在這個 PR 把它們寫進 T-0100 票檔的 Notes）

- **K3**：`--plain-form` 遇到不是合法 UTF-8 的輸入時印出替代字元而且結束碼 0（opus 實測），所以不會落到 `printf %q`。修法的方向（opus，推論、沒有實作）：解不開就失敗，自動落到已有的備援。
- **還原 stash 的那一段，失敗沒有被看見的地方**（這張票之前就有）：`scripts/pre-commit.sh:384` 還原原始位元組的 `cp -p … || return 1` 拿掉後 133 個案例全過（opus 實測）；後果是複製失敗仍算還原成功、entry 被刪、commit 成立，老師的檔案停在 git 轉換過的版本（讀碼）。`:275` 的 `|| exit 1` 拿掉後 10 個案例全過。`restore_mode` 不跟連結的那一行拿掉後 28 個案例全過。開啟 `$WORK/deleted`、`$WORK/copied` 失敗可能被後面的 `return` 蓋成成功（astra，推論）。拿掉 `finish` 開頭的 `trap ''` 也存活（opus 實測）。T-0100 動這一段時一併補測試與檢查。
- **drop 之前的窗口**（條件 2）：T-0100 評估有沒有不靠名稱的刪法；沒有就維持已知限制。

## 主席的說明

- 三位委員都確認：第十七次決議的定稿字樣逐字進了程式（opus 用程式比對），HK9 與 `taken` 已整組拿掉，只剩一處指向 T-0100 的註解。沒有找到 TB1 以外會寫到或刪到靶場外的路徑，也沒有無故擋下 commit 的路徑。
- astra 把「善後的清單讀寫失敗沒有檢查」列為高，opus 列為低：兩位讀的是同一段，差別在發生的機率（磁碟剛好在那一刻滿）。主席的處置：這個 PR 新增的那一行在合併前補上檢查與案例；這張票之前就有的部分交給 T-0100，它本來就要重寫同一段。
- 重審之後只有作者看過的程式改動是 `f218dcb` 的三處（`drop_entry`、`restore_entry`、`perform`）。opus 與 astra 都讀了，沒有要退回的。
- 沒有人驗證：Linux、bash 5、Windows 上的 hook；CI 的 Linux job 有跑 hook 的測試，Windows 沒有（第十五次決議已接受）。
- 這張票的 test plan 標記列同樣由委員會定案、使用者沒有逐列核准；sol 在第十八次會議提出的程序問題已交給使用者，答覆之前不合併。
- 定案程序：作者完成「合併前」六項後回報 head 與各項結果；主席獨立核對後合併，不再開會，除非出現新的設計選擇。
