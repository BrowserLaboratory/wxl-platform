> 委員會第七次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-6.md`](../questions-6.md)。

# 委員 opus：Q14 回覆

以下除標明「實測」者外，對 git 行為的說法都是推論；我只讀檔，沒有執行 git。`T` = `.proj.specs/0012-links-names-and-consent/traceability.md`，`M` = 同資料夾的 `review/measure-git-answers.md`，`D5` = `committee/session5/decision-5.md`，`Q6` = `committee/questions-6.md`。

## 票

**A**（兩步都留），附兩項不改判定結構的小修正：

1. T:161 的「compared by real path」寫明用作業系統的真實路徑（Node 的 `realpathSync.native`），在 Windows 上比較時不分大小寫。
2. T:161 補一段已知限制，內容見下表標「限制」的幾列。

## 理由

- R19 的目的是「只有 `git init` 有用時才建議它」；「只看頂層」是達成目的的手段，而實測證明這個手段不夠。A 改手段、保目的。
- 老師會看到：規則在靶場自己的 `.gitignore`，就請他改規則或換名稱；在上層，才提 `git init`；在全域忽略檔，就請他到那裡改。每一種照做都有用。
- 實作代價小：同一次 `rev-parse` 多一個參數，加上一個純函式（來源、頂層、共用 git 資料夾、靶場根目錄 → own／outer／global），可以用 `path.win32` 在任何機器上測。
- 測試代價是 N16、N21 各多一種案例。linked worktree 不是罕見情況，本專案的開發流程自己就會用。

## 證據

- 決議的目的與手段寫在同一列：D5:21。
- 靶場自己的規則在上層 repository 裡會印成 `range/.gitignore`，所以頂層不夠：M:108、M:113（實測）。
- `git init` 只對上層的規則有用，對 `own/`、`glob/` 無效：M:138–140（實測）。
- linked worktree、分離的 git 資料夾、submodule 的 `info/exclude` 是絕對路徑：M:123–126、M:129（實測）。
- 現行判定與三種結尾句：T:142、T:161、T:191（GI1）、T:194（GI4）；案例：T:414（N16）、T:419（N21）、T:430（N32）。

## 反對其他選項的最強理由

- **B**：會對 linked worktree 的老師說「規則在你自己的全域忽略檔」，同一則訊息卻印出 `…/.git/info/exclude`，自相矛盾。靶場在上層 repository 的 linked worktree 裡時（N21 的第二種），還會漏掉真正有用的 `git init`。
- **C**：讓老師在別人的 repository 裡多建一個 repository，題目卻仍被忽略（M:139–140）。這正是 R19 要修掉的錯。

## 實測表沒列到的情況（皆為推論）

| 情況 | 我認為會怎樣 | 處理 |
|---|---|---|
| 同一個檔案同時被上層的 `.gitignore` 與全域忽略檔忽略 | git 每個路徑只回報一條規則，資料夾的 `.gitignore` 優先，所以判成 outer 並建議 `git init`；照做後仍被全域規則忽略，再跑一次才會看到全域的說法 | **限制**。N21 第三種「with a global rule as well」請寫明是同一個檔案，還是不同檔案各中一條 |
| 家目錄是 repository，`core.excludesFile` 又指到它的 `~/.gitignore`，靶場在家目錄底下 | 同一份檔案有兩個身分；git 先以上層 `.gitignore` 回報，判成 outer，`git init` 之後仍被忽略。這是上一列最可能真的發生的樣子 | **限制**，在同一句點名 |
| `core.excludesFile` 指到靶場裡的檔案 | 絕對路徑，判成 global；不建議 `git init` 是對的。但路徑會印成靶場內的相對路徑，和「your own global ignore file」並列有點怪，檔案仍正確 | **限制** |
| `core.excludesFile` 寫在 repository 自己的 `.git/config`，用絕對路徑 | 判成 global，「your own global」不準確；若寫在上層的 repository，其實 `git init` 有用卻沒提。印出的檔案正確，到那裡改仍有效 | **限制** |
| `core.excludesFile` 是相對路徑 | git 印相對路徑（實測，M:130），被當成 repository 的規則；靶場在別人的 repository 裡時可能判成 outer | **限制**；M:130 已記，T:161 沒有，請搬過去 |
| 只設 `GIT_DIR`，指向上層的 `.git` | git 把目前資料夾當成工作目錄的頂層，所以頂層等於靶場根目錄，上層的 `.gitignore` 不會被讀；`info/exclude` 的規則會判成 own，不提 `git init` | **限制**；環境變數照傳是既定做法（T:159） |
| 設 `GIT_WORK_TREE` | 頂層是它指的資料夾。包含靶場時照常判定；不包含時 `check-ignore` 多半以 128 結束，走 f 列印 GI2 | **限制** |
| bare repository | 靶場若在沒有工作目錄的 bare repository 裡，`check-ignore` 說必須在工作目錄裡執行，以 128 結束，走 f 列；不會判錯規則的主人 | **限制**；bare 加 linked worktree 則和 N16 的 linked worktree 相同，不必另列 |
| 巢狀 submodule，靶場是最內層的根 | 共用 git 資料夾是 `…/modules/a/modules/b`，一樣認得出來，判成 own；外層 repository 的 `.gitignore` 不會套用 | 不必另列，與 submodule 同一條路徑 |
| 靶場在 submodule 底下的一層資料夾 | 頂層是 submodule 的根，規則在它的 `info/exclude`，判成 outer，建議 `git init`，正確 | 不必另列，等同 N21 的 linked worktree |
| Windows 的大小寫、磁碟代號與斜線 | git 印 `C:/…`，Node 給 `C:\…` 或 `c:\…`。用字串相等比較會把靶場根目錄認成別處，own 誤判成 outer，多出無效的 `git init` 建議 | **案例**：對判定函式用 `path.win32` 測 `C:/Range` 對 `c:\range` |
| Windows 的 `subst`、網路磁碟機，或 Cygwin 的 git 印 `/cygdrive/c/…` | 兩邊的真實路徑可能對不上，會誤判 | **限制** |
| 普通 repository 的 `.git/info/exclude` | 來源是相對路徑（實測，M:121），頂層等於靶場根目錄，判成 own，用一般的結尾句 | **已有案例**，N16（T:414） |

## 題目有沒有錯漏

有，都不影響投票：

1. **「原始輸出在 `review/measure-git-answers.md`」不完全成立**（Q6:13）。腳本與原始輸出（M:19–100）只涵蓋第一輪的五項；支撐 Q14 的三段補量（M:102–142）只有表格，沒有腳本和輸出。請補上，讓人能重跑。
2. **影響範圍漏了 N43**（Q6:3）。N43 的期望結果是「as N21」（T:441），會跟著變。
3. **N32 沒有涵蓋新增的兩步**（T:430）。它只有 outer 與 global 兩種規則。GI4 與 GI1 若共用同一個判定函式，在 N32 註明即可；若不共用，要補「靶場自己的規則，靶場在別人的 repository 裡」與「linked worktree 的 `info/exclude`」。
4. **選項 C 的描述略重**（Q6:18、Q6:24）。決議同一句也寫了全域忽略檔不建議 `git init`（D5:21），所以第二種情況的錯來自判定句，和決議自己的結論相衝。這表示決議內部不一致，更支持 A；定案時請明寫取代 D5:21 的「判定用……」那一句。
