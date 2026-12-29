# T-0094：第九次會議要求回來問的兩件事

日期：2026-12-29。兩件都先在拋棄式 clone 裡用真的 `git commit` 與真的 hook 量過現況（`main` = `efd25c3`，macOS，git 2.54.0）。「加上檢查」指第 5 階段的粗略實作：名稱規則加上問 git，但**沒有**檢查 `src/` 裡每一個連結。名稱那一半不等這兩題。

## TQ9 題目已從 index 移除，資料夾還在磁碟上

hook 把刪除的路徑也交給驗證（`scripts/pre-commit.sh` 的 `ACMRD`），`challenge-lint-staged.ts` 用「資料夾在不在磁碟上」判斷題目是不是移除了。hook 的 stash 會收走一般的未追蹤檔案，但**不收被 git 忽略的檔案**。

| 情境 | 現況 | 加上檢查之後 |
|---|---|---|
| `dist`，`git rm -r --cached`，資料夾留著 | 通過，印 `✓ dist` | **拒絕**，NM4 |
| `logs`，同上 | 通過，印 `✓ logs` | **拒絕**，GI4 |
| 一般名稱，同上 | 通過，印 `(removed)`（stash 收走了資料夾） | 相同 |
| 一般題目 `git rm -r`，被忽略的 `src/__pycache__/x.pyc` 留著 | **拒絕**：`incomplete challenge (missing challenge.yaml)` | 相同 |

前兩列是這張票帶來的倒退：老師照訊息把題目移出版控，commit 反而被擋。第四列今天就有：刪掉一題的 commit 會被沒有版控的暫存檔擋下。

- **A. 看 index**：驗證前先問 index 裡還有沒有這一題的檔案（宣告資料夾或任何語系的說明頁）；都沒有就印 `(removed)`，不驗證。四列都通過。代價：hook 多一次 `git ls-files`；要在 `challenge-lint-staged.ts` 做，會改到 0007 的行為，第四列的結果也跟著改（多修一個既有問題）；測試裡不在 repository 的 `runLintStaged` 案例要能注入。
- **B. 只對保留名稱與被忽略的題目這樣做**。代價：同一種情況兩套規則，第四列仍然被擋。
- **C. 不處理**，README 寫「要連資料夾一起刪」。代價：老師的檔案可能只有這一份，叫人刪掉不安全。
- **建議 A**。commit 的內容以 index 為準，與產生器的 `--staged` 相同。

在答案回來之前，名稱那一半會讓第一列變成拒絕，計畫的 W1 列記著這件事。

## TQ10 既有的來源檔改成連結（git 的型別變更 `T`），以及「來源檔」的定義

### (a) hook

| stage 的內容 | hook 有沒有驗證這一題 |
|---|---|
| 只有一個來源檔 `T` 成連結 | **沒有**，commit 直接通過 |
| 一個 `T`，另一個來源檔 `M` | 有（因為 `M`） |
| 新增的連結 `A` | 有 |
| 說明頁 `T` 成連結 | 沒有（0007 H24 明文規定） |

所以做完 D7 之後，「只把 `src/` 裡的檔案換成連結」仍然會從 hook 溜過去，之後才被 `challenge:validate`、L1 或下一次改到這一題的 commit 擋下。

- **A. 只加宣告樹的 `T`**：`platform/challenge/` 底下的 `T` 也交給驗證，語系樹底下的不加，H24 不變。代價：`pre-commit.sh` 多一次 `git diff`；它的檔頭第 2 點與 0007 S-§ 對 `T` 的說法要改；既有的 `ACMRD` 指令維持原樣，所以 O5 那個比對指令的案例不必改，但新的指令要補一個失敗案例。
- **B. `ACMRD` 改成 `ACMRTD`**。代價：推翻 H24，要改它和 O5 的案例。
- **C. 不處理**，N33 寫明 `T` 不在 hook 的範圍。代價：D7 的承諾在 hook 有洞。
- **建議 A**。
- 改 `pre-commit.sh` 的還有 T-0095，它要等這張票，不會同時改。

### (b) 「來源檔」的定義

詞彙表說來源檔是「found by keygen's own scan … over a walk that uses `lstat` and goes into no link」。實際上 keygen 用的 `scanSrcDirectory` 是 `statSync`，**會**跟著連結走，外面的檔案會被打包（`measure-T-0094.md` 第 1 節）。

- **A. 改用詞**：「和 keygen 相同的排除規則，但另一次用 `lstat`、不進連結的走訪；沒有連結時，兩者得到同樣的檔案」。行為不變。TB1 已經寫明檢查失敗不會讓 `pnpm dev`、`pnpm build` 停止打包連結。
- **B. 讓 keygen 也不跟著連結**：打包結果會變；現在靠連結共用檔案的靶場，建置時會少檔案或失敗。代價：新的行為變更，spec 的「Out of Scope」明列「Keeping a linked file from being packed」不做，等於推翻它；還要改 `challenge-keygen.ts` 與它的測試。
- **建議 A**；B 若要做，另開票。
