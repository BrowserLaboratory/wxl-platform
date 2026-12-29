**票：E**

**理由**
1. E 直接消除了 A 在實測中暴露的兩條無聲遺失舊版路徑（不必 stash 的 HK2；stash 弄丟資料夾後別的程式新建 `_redirects` 再被驗證拒絕），滿足「舊版與新版都不得無聲消失」的不變式。
2. 相較於 C，E 在 `WROTE=false` 時把別的程式剛存的新版留在工作目錄，不反過來覆寫使用者或 `pnpm dev` 剛存的檔（`WT_EXISTED=false` 時也不會把新建的 `_redirects` 刪掉移去 `/tmp`）；而且舊備份在開跑前就已寫進 `$WORK/saved`，出口不需第二次寫檔，少了 C 另存失敗的分支。
3. 規格附帶需補一項：`WROTE=false` 且 `_redirects` 位元組不同時走 HK3，需要一個專屬的 `<state>` 字樣（例如 `changed while the hook was running`），現有 FA0 狀態與 `could not be written` 都不適用。

**E 的不變式在各失敗出口有沒有守不住的地方**
- **訊號**：除規格已排除的 SIGKILL／斷電，以及 E 明示接受的 `WROTE=true`→`cp`（及 `cp`→`git add` 結束前）窗口外（此窗口若同時有新版，`WT_EXISTED=true` 會被舊版蓋掉、`WT_EXISTED=false` 會被 `rm -f` 刪掉，接受此窗口），還有一處既有 shell 極窄競爭：一般 `exit` 進入 `finish`、尚未執行第一行 `trap '' INT TERM HUP` 前收到訊號，會直接跳 `on_signal` 中斷 `finish`。驗證／產生期間（含無 stash）的 INT／TERM／HUP 只要拿掉下方閘門都守得住。
- **`set -e`**：原型 `finish` 的閘門 `[ "$PUSH_STARTED" = true ] || [ "$WROTE" = true ]` **守不住**——凡是不必 stash 且在 `WROTE=true` 之前因 `set -e` 或拒絕結束（`git ls-files`、`git diff`、驗證、產生器、HK2、`mkdir -p`），都會跳過 `put_back` 直接 `rm -rf "$WORK"`。必須改成 `[ "$STAGED" = false ] && { [ "$WT_EXISTED" = true ] || [ "$WROTE