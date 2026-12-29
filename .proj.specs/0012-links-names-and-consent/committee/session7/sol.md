> 委員會第七次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-6.md`](../questions-6.md)。

**票：A。**

**理由：** 老師遇到靶場自己的 `.gitignore` 時，應看到修改該規則的建議；只有規則屬於上層 repository 時，才應看到 `git init`。保留第 2 步也能避免把 linked worktree 的 `info/exclude` 說成老師的全域忽略檔。實作只需在既有的一次 `rev-parse` 加入 `--git-common-dir` 並判斷來源路徑；測試則須補足 N16、N21，以及 GI4 在 N32 的對應訊息。

**證據：**

- R19 的原判準與建議：`.proj.specs/0012-links-names-and-consent/committee/session5/decision-5.md:21`。
- 草稿的呼叫、來源分類與訊息：`.proj.specs/0012-links-names-and-consent/traceability.md:142`、`:161`、`:191-194`；案例：`:414`、`:419`、`:430`。
- 來源路徑及 `git init` 前後的實測：`.proj.specs/0012-links-names-and-consent/review/measure-git-answers.md:104-130`、`:132-142`。

**反對其他選項的最強理由：** B 會把 linked worktree 等情況的 repository `info/exclude` 說成全域忽略檔，讓老師找錯設定來源。C 會對靶場自己的規則及全域規則建議 `git init`，但實測顯示兩者之後仍會忽略檔案。

**實測表未列的情況：**

- **推論；列為案例：** 若上層 repository 的本地 `core.excludesFile` 以絕對路徑指向靶場內檔案，A 會稱它為全域規則，但新建 repository 可能不再沿用該本地設定。
- **推論；列為案例：** 若繼承的 `GIT_DIR`／`GIT_WORK_TREE` 指向另一個工作樹，兩次 git 查詢可能一致地回答錯誤的 repository；此時 `git init` 也不會修正環境變數。
- **推論；列為已知限制：** bare repository 沒有工作樹，`check-ignore` 或 `--show-toplevel` 預期會失敗，應呈現 GI2／GI4 的失敗訊息，不應推定規則屬於上層。
- **推論；列為案例：** 巢狀 submodule 根目錄應以其自己的頂層及共用 git 資料夾辨認 `info/exclude`；靶場若位於該 submodule 的更深處，該規則才屬於上層。
- **推論；列為案例：** Windows 若未妥善處理路徑大小寫、磁碟代號與 UNC 路徑，自己的規則可能被判成上層規則；目前 N23 的 Windows 案例只驗證 git 程式的尋找。
- **推論；列為案例（N16 已列，應保留）：** 普通 repository 根目錄的 `.git/info/exclude` 應判為自己的規則，顯示一般修改建議，不建議 `git init`。
- **推論；列為案例：** 同一路徑若同時符合上層與全域規則，移除上層規則的影響後仍可能被全域規則忽略，因此應驗證 `git init` 建議後是否還需重新檢查。

**題目有沒有錯漏：** 有。草稿把「絕對路徑且不是共用 `info/exclude`」直接稱為全域規則，但來源路徑本身不能證明 `core.excludesFile` 設定來自全域還是 repository 本地設定（`traceability.md:161`；相對路徑特例見 `review/measure-git-answers.md:130`）。N32 也尚未明列上層與全域規則各自應驗證的 GI4 結尾句（`traceability.md:430`）。