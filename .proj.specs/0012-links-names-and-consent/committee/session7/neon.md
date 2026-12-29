> 委員會第七次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-6.md`](../questions-6.md)。

- **票**：A（兩步都留；並請修正下方指出的 `traceability.md` 草稿與 N21 錯漏）

- **理由**：每個 WXL 靶場本來就內建自己的 `.gitignore`（含 `logs/`、`temp/` 等規則），老師若把靶場放在課程 repository 裡，只看頂層會叫老師執行根本無效的 `git init`；兩步都留才能讓老師在四種實測情況下都看到正確的規則歸屬與有效建議，不會被叫去改不存在的全域忽略檔，也不會照做 `git init` 後依然被擋。實作上只需在原本那一次 `git rev-parse` 多傳 `--git-common-dir`（不增加子行程呼叫次數）與數行路徑歸類邏輯，測試只需在 N16、N21 補齊對應情境與 Windows 路徑歸類單元測試，代價極小且完全可控。

- **證據**：
  - `.proj.specs/0012-links-names-and-consent/committee/session5/decision-5.md` 第 21 行（R19 (1)）
  - `.proj.specs/0012-links-names-and-consent/traceability.md` 第 142、161 行（「Asking git」與「Paths in the answer」）、第 191 行（GI1）、第 194 行（GI4）、第 414 行（N16）、第 419 行（N21）、第 430 行（N32）
  - `.proj.specs/0012-links-names-and-consent/review/measure-git-answers.md` 第 102–142 行（來源標示、分離 git 資料夾與 `git init` 實測）

- **反對其他選項的最強理由**：選項 C 在「靶場位於上層 repository 內，規則卻在靶場自己的 `.gitignore` 或全域忽略檔」時，會建議老師執行 `git init`，照做後檔案仍然被忽略，直接違背第五次會議 R19 避免給無效建議的初衷。選項 B 在 linked worktree、submodule 或 `--separate-git-dir` 下會把該 repository 自己的 `info/exclude` 說成老師的全域忽略檔（上層為 linked worktree 時還會漏建議 `git init`），而補上第 2 步只需同一次 `rev-parse` 多一個參數，省這點程式碼完全不划算。

- **還有沒有實測表沒列到、會讓這套判定說錯的情況**：
  - **`core.excludesFile` 指到靶場裡的檔案（或設在本地／上層 `.git/config`、系統 `/etc/gitconfig`，或寫成相對路徑）**：（推論）若以絕對路徑指向靶場內檔案，規則會被判成 `global` 卻依顯示規則印成相對路徑，且若 `core.excludesFile` 是寫在上層 `.git/config` 而非全域設定，`git init` 其實有效卻不會建議；寫成相對路徑則會被當成 repository 規則並在 `top !== root` 時換算錯基準。應列為**已知限制**（補記進 `traceability.md` 第 161 行）。
  - **`GIT_DIR`／`GIT_WORK_TREE` 環境變數**：（推論）因環境變數會透傳給 git（`traceability.md` 第 159 行），若呼叫者設了指向外部的 `GIT_DIR`／`GIT_WORK_TREE`，可能讓 `check-ignore` 或 `rev-parse` 失敗，或就算建議老師 `git init` 也會因環境變數優先而無效。應列為**已知限制**（不可主動清除環境變數，因 hook 依賴透傳）。
  - **bare repository**：（推論）在 bare repository 內沒有工作目錄，`git check-ignore`（或 `rev-parse --show-toplevel`）會以結束碼 128 失敗並落入 `Asking git` 表的 (f) `failed`，不會誤判成 `global` 或 `outer`，但老師看到的是 git 錯誤而非「不在 repository 裡」。應列為**已知限制**。
  - **巢狀的 submodule**：（推論）在巢狀 submodule 根目錄或其子目錄執行時，`--show-toplevel` 與 `--git-common-dir` 會正確指到最內層 submodule 的工作目錄與 `.git/modules/<外>/modules/<內>`，這套兩步判定會說對，僅在 `.git` 檔損毀時走 (f) `failed`。其機制與單層 submodule 相同，不須另增規則，記為**已知限制**即可（若 N16／N21 已有 linked worktree 測到絕對路徑 `info/exclude` 路徑歸類）。
  - **Windows 的路徑大小寫與磁碟代號**：（推論）Git for Windows 常印出正斜線或不同大小寫的磁碟代號（如 `C:/...` vs `c:\...`），若只做區分大小寫的字串或 `realpathSync`（非 `.native`）比對，會讓 `top === root` 或 `commonDir/info/exclude` 誤判，把正常 Windows 靶場自己的規則說成 `outer` 或 `global`。應列為**案例**（比照 N23 用 `path.win32` 測路徑歸類並要求 Windows 上規範化大小寫與分隔符，同時在 CI Windows job 實測）。
  - **規則來自 `.git/info/exclude` 而靶場是普通 repository**：（推論）此時 `source` 是相對路徑 `.git/info/exclude` 且 `top === root`，判定會正確歸為 `own` 並印出 `.git/info/exclude`（不會說錯）；但實作對相對路徑也須先用 `commonDir/info/exclude` 辨識，否則若 `.git` 是指向靶場外的符號連結，經 `realpath` 換算會掉進「靶場外」而被誤判成 `outer`。普通 repository 情況已在 N16（第 414 行）與實測表第 121 行涵蓋，保留為**案例**（`.git` 為符號連結則列為**已知限制**）。
  - **頂層就是靶場根目錄，但靶場內的 `.gitignore` 是指向靶場外的符號連結**：（推論）依 `traceability.md` 第 161 行現行字面，`any other` 分支沒檢查 `top !== root` 且全用 `realpath` 比對，會把靶場自己的符號連結 `.gitignore` 誤判成 `outer` 並叫已有 `.git` 的靶場去執行 `git init`。應直接修掉草稿條件（見下方錯漏），並可列為**已知限制**或補一個邊界**案例**。

- **題目有沒有錯漏**：有。
  1. **`questions-6.md` 第 7、10 行與 `traceability.md` 第 161 行不一致**：題目第 7 行宣稱「頂層就是靶場根目錄時，草稿絕不建議 `git init`，和決議相同」，第 10 行也寫「頂層不是靶場根目錄時，再看規則檔換算後在不在靶場裡」；但 `traceability.md` 第 161 行只對 `info/exclude` 加了 `when the top is not the range's root`，對 `any other` 分支漏了這個前提（只寫 `when its source, taken from the top, lies outside the range` 且以 real path 比對），導致 `top === root` 時若 `.gitignore` 是指向靶場外的符號連結仍會被判成 `outer`。建議把 `top !== root` 提到整個 `outer` 判定的最前面。
  2. **`traceability.md` 第 419 行（N21）與 `questions-6.md` 第 18、24 行有矛盾／漏測**：N21 輸入寫 `its .gitignore, or its .git/info/exclude…, the second also in a linked worktree of it; there with a global rule as well; only the range's own .gitignore`，預期欄寫 `the last line for an outer rule, in the first three; the usual one… in the last`。若 `there with a global rule as well` 指的是「在別人的 repository 裡、規則只在全域忽略檔」（即題目第 18 行表格第二列），那預期欄錯寫成 outer 結尾句（應是 global 結尾句）；若指的是「上層規則與全域規則同時命中」，則題目第 18 行「同上，規則在全域忽略檔」在 N21 裡根本沒有對應案例。此外 N21 實際新增的也不止題目第 24 行寫的「一種案例」。
  3. **`questions-6.md` 第 3 行提到影響 N32，但 `traceability.md` 第 430 行（N32）並未補入第 1、2 步的新案例**（只寫了 `ignored by an outer and by a global rule`）；若判定邏輯統一在 N16、N21 覆蓋而 N32 只驗 GI4 接線，應寫清楚，否則 N32 也需補齊。
  4. **`review/measure-git-answers.md` 第 130 行的已知限制未帶入 `traceability.md` 第 161 行**：實測檔已記下 `core.excludesFile` 寫成相對路徑時會被當成 repository 的規則，但 `traceability.md` 的「Paths in the answer」未記錄。
