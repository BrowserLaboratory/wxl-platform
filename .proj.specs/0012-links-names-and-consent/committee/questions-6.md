# 給委員會的第六批問題

日期：2026-12-29。`main` = `c342057`；spec 是第 5 版。只有一題：第五次決議 R19 的判定方法，作者實測後多加了兩步，決議裡沒有。答案回來之前，草稿照建議寫，並標記「waits for the committee」；只影響「Asking git」、GI1、GI4 的結尾句，以及 N16、N21、N32。

**決議的原文**：「只有規則來自上層的 repository 時才建議把靶場做成自己的 repository（`git init`）；規則來自老師的全域忽略檔時，`git init` 沒有用……判定用『`git rev-parse --show-toplevel` 是不是靶場根目錄』，不是『來源在靶場外』」。

**相容的部分**：頂層就是靶場根目錄時，草稿絕不建議 `git init`，和決議相同。

**多出來的兩步**：
1. 頂層不是靶場根目錄時，再看規則檔換算後在不在靶場裡、是不是全域忽略檔。只有兩者都不是，才說「規則屬於上層」並建議 `git init`。
2. 來源是絕對路徑時，不直接當成全域忽略檔；先用同一次 `rev-parse` 多問的 `--git-common-dir`，認出 repository 自己的 `info/exclude`。

**實測**（git 2.54.0，macOS；表格與原始輸出在 `review/measure-git-answers.md`）：

| 情況 | 只看頂層會說 | 實際上 |
|---|---|---|
| 靶場在別人的 repository 裡，規則寫在靶場自己的 `.gitignore` | 規則屬於上層，去改上層或 `git init` | 規則在靶場裡；`git init` 之後仍然被忽略 |
| 同上，規則在全域忽略檔 | 同上 | `git init` 之後仍然被忽略 |
| 同上，規則在上層的 `.gitignore` | 同上 | 正確；`git init` 之後不再被忽略 |
| 靶場是 linked worktree、submodule 或用分離的 git 資料夾，規則在 repository 的 `info/exclude` | 不是上層；來源是絕對路徑，看起來像全域忽略檔 | 是這個 repository 自己的規則，老師的全域忽略檔裡沒有它 |

| # | 問題 | 選項與代價 | 建議 | 證據 |
|---|---|---|---|---|
| Q14 | 判斷忽略規則是誰的，要不要保留多出來的兩步？ | **A** 兩步都留：四種情況都說對；代價是規則比決議長，`rev-parse` 多一個參數（仍是一次呼叫），N16、N21 各多一種案例。**B** 只留第 1 步：規則短一點；代價是 linked worktree 等情況會叫老師去改自己的全域忽略檔，而規則不在那裡。訊息仍印出正確的檔案路徑。**C** 照決議的字面，只看頂層：最短；代價是上表前兩種情況的建議照做也沒有用，正是第五次會議要修掉的那種錯 | **A** | 上表；`traceability.md` 的「Paths in the answer」；`committee/session5/decision-5.md` 的 R19 (1) |
