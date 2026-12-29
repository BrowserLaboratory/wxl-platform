> 委員會第七次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-6.md`](../questions-6.md)。

**票**：**A**。保留兩步，並修正下述判定前提與測試缺口。

**理由**：老師應看到實際生效的規則檔、行號與適用建議：靶場自己的 `.gitignore` 不應引導他去改上層，repository 自己的 `info/exclude` 也不應說成老師的全域忽略檔。紀錄顯示，`git init` 對靶場自己的規則與全域規則都無效，因此這兩步是在落實 R19 的目的。實作仍是一次 `check-ignore` 加必要時一次 `rev-parse`，增加的是一個參數、額外輸出的解析與實體路徑比對；測試除了 N16、N21，也應讓 N32 驗到相同分類，並補純全域與混合來源案例。

**證據**：以下檔案路徑均相對於 `.proj.specs/0012-links-names-and-consent/`。

- `committee/session5/decision-5.md:21`：R19 要求區分上層與全域來源，並讓 GI4 採相同說法。
- `review/measure-git-answers.md:108`、`:113`：靶場自己的 `.gitignore` 即使處於上層 repository 內，也不能只靠頂層位置判定歸屬。
- `review/measure-git-answers.md:123`、`:125`、`:126`、`:129`：linked worktree、分離 git 資料夾與 submodule 的 `info/exclude` 可以是絕對路徑。
- `review/measure-git-answers.md:138`、`:139`、`:140`：建立 repository 後，上層規則不再生效，但靶場自己的規則與全域規則仍生效。
- `traceability.md:142`、`:161`：呼叫次數與分類規則；`:191`、`:194` 是 GI1／GI4；`:414`、`:419`、`:430` 是 N16／N21／N32。

**反對其他選項的最強理由**：B 即使印對檔案路徑，仍會把 repository 的規則說成老師的全域設定，讓指示與證據互相矛盾。C 則保留了已由紀錄證明無效的 `git init` 建議，不能只為縮短規則而接受。

**還有沒有實測表沒列到、會讓這套判定說錯的情況**：有；以下明確區分推論與既有紀錄，本次未重新實測。

| 情況 | 判斷與處置 |
|---|---|
| `core.excludesFile` 以絕對路徑指向靶場內 | **推論**：依目前規則仍應判為 `global`，只是顯示成相對路徑；若設定來自 repository 的設定檔，稱為「老師自己的全域忽略檔」仍不精確，應列案例並避免僅憑來源路徑斷言設定歸屬。 |
| `core.excludesFile=../outside.ignore` | **推論**：即使頂層等於靶場根目錄，`:161` 仍可能將它判為 `outer` 並建議 `git init`；應補案例，且將相對來源的歸屬辨識列為已知限制，無法確認時只指向具體規則檔。 |
| `GIT_DIR`／`GIT_WORK_TREE` | **推論**：環境沿用時，Git 可能持續選取指定的 repository，老師執行 `git init` 未必能改變此選擇；應列案例，並明定這種環境覆寫下的建議限制（`traceability.md:159`）。 |
| bare repository，且未另指定 work tree | **推論**：Git 應拒絕需要 work tree 的查詢，依 `:157` 走 `failed`，而非歸類為上層或全域；應補失敗案例。 |
| 巢狀 submodule | **推論**：只要使用 Git 回傳的最內層頂層與 common dir，增加巢狀層數不應改變 `info/exclude` 的辨識；應補一個代表案例，目前紀錄只有單層（量測文件 `:126`）。 |
| Windows 路徑大小寫、磁碟代號與 UNC | **推論**：若實體路徑比較仍混用不同表示法，可能誤判相同目錄或 `info/exclude`；應列 Windows 分類案例，現有 N23 與 Windows 驗收主要針對尋找執行檔，不能代替此項驗證（`traceability.md:421`、`:597`）。 |
| 普通 repository 的 `.git/info/exclude` | **已有實測，非推論**：來源相對於 repository 頂層，common dir 則相對於執行目錄，現有規則能辨識為自身規則；量測文件 `:121`、`:122` 與 N16 已涵蓋，保留即可。 |
| 同一次結果混合 `outer` 與 `own`／`global` | **推論**：個別分類即使正確，GI1／GI4 優先採上層結尾仍會過度概括，`git init` 不會解除其他來源的忽略；應列混合案例，讓結尾明說建議只處理上層規則（`traceability.md:191`、`:194`、`:419`）。 |

**題目有沒有錯漏**：有。

1. **「頂層等於靶場根目錄時絕不建議 `git init`」尚未寫成完整規則。** `committee/questions-6.md:7` 作此保證，但 `traceability.md:161` 對非 `info/exclude` 的相對來源，只看換算後是否在靶場外；應明定所有 `outer` 判定都必須先滿足「頂層不同」。上述 `../outside.ignore` 是推論反例，相對來源本身則已記錄於量測文件 `:130`。

2. **相對 `core.excludesFile` 的限制沒有進入主規格。** 量測文件 `:112` 的「一律是絕對路徑」與 `:130` 的相對路徑例外不一致；`traceability.md:161` 應限定說法並載明限制。

3. **案例仍缺明確區分。** N21（`traceability.md:419`）列了上層規則與全域規則並存，卻未明列「頂層不同、只有全域規則」；N32（`:430`）也應明說上層、全域分別命中與混合命中的預期結尾。

4. **「表格與原始輸出」的描述不精確。** `committee/questions-6.md:13` 如此宣稱，但量測文件從 `:102` 起的補量只有摘要表與敘述，未附這組完整命令及逐次原始輸出；`:36` 起的原始輸出屬於前面的其他量測。