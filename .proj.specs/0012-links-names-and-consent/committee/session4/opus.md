> 委員會第四次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-3.md`](../questions-3.md)。

# 委員 opus：第四次會議

只讀檔與搜尋，沒有執行 git 實測。標「推論」的是依 git 已知行為推得，沒有驗證。以下 `traceability.md`、`spec.en.md`、`disposition.md` 都在 `.proj.specs/0012-links-names-and-consent/`（後者在 `review/`）。

### Q10

- **票**：**A，加一項修正**：只擋 keygen 真的會用到的連結。已被內建排除或 `.fsignore` 排除的連結不算失敗；`src` 本身、`app`、`flag`、`src/.fsignore` 是連結時一律失敗，不受排除規則影響。
- **理由**：
  - 老師只要記一條規則（放檔案本身），訊息直接指名要改哪個路徑。實作只要在掃描時多看一次 `lstat`，不必解析目標再問一次 git。
  - B 說的「不誤傷」也不完全成立：Windows 上 git 設成不建立符號連結時，clone 下來的是一個內容為目標路徑的文字檔（推論），所以連到靶場內已進版控檔案的題目，換一台電腦仍可能壞掉。
  - 修正的原因：D7 寫「`src` 底下任何連結」都失敗，但 GI4 的理由是「what the challenge packs is not what git commits」。被排除的連結（例如 `src/venv` 連到虛擬環境）根本不打包，這句話對它不成立，而且和 Q3 決議的「套用與 keygen 相同的排除規則」不一致。
- **證據**：
  - `scripts/challenge-utils.ts:73-101`：`statSync` 跟著連結走，失敗就 `continue`；排除規則在 `:87-92`，內建清單在 `:10-19`（含 `venv/`、`.fsignore`）。
  - `scripts/challenge-keygen.ts:640-666`：`app` 與 `flag` 另外用 `readFileSync` 讀，不經排除規則，所以它們要單獨列。
  - `.vitepress/source-layout.ts:14、:50-52、:87-91`：排除判斷在連結判斷之前，所以 `src` 本身是連結也不會被 PL-E07 抓到。
  - `traceability.md:53`（D7）、`:181`（GI4）、`:412`（N38）、`:32`（source files 的定義）。
- **反對其他選項的最強理由**：
  - B：同一個連結會因目標的 git 狀態而時好時壞，老師很難理解，測試組合也多好幾倍。
  - C：保留了這個 epic 要消除的情況：檢查通過，網站上的內容卻不同。
- **題目有沒有錯漏**：有，兩處。
  1. `questions-3.md:7` 把「老師電腦上的檔案也會打包進本機的產物」只算成 C 的代價，但 **A 也擋不住**。`pnpm dev` 與 `pnpm build` 直接執行 keygen，不經 `challenge:validate`（`package.json:28、:30`），D7 也寫明建置不問 git。A 保證的是檢查會失敗，不是檔案不會被打包。請在 TB1 的「不保護」或「Out of Scope」寫一句。
  2. 沒有提到被排除的連結。請在 N38 補案例：`.fsignore` 排除的連結（通過）、`src/venv` 連到資料夾（通過）、`src/.fsignore` 是連結（失敗）、`.fsignore` 有列名的 `app` 或 `flag` 是連結（失敗）。懸空連結分不出是不是資料夾，請寫明當成檔案比對。

### R12

- **票**：同意但要修改
- **會不會擋到 D8 要放行的情況**：主要情況不會。
  - 沒有 git：a 列先成立，放行（`traceability.md:141`）。
  - 下載 ZIP、不在任何工作目錄：根目錄沒有 `.git`，走 b 列，放行（`:142`）。
  - c 列只擋「根目錄有 `.git`，但 git 不認得」的靶場（`:143`）。字面上它也算「不在工作目錄」，但老師顯然打算用 git，之後會 commit 失敗，現在擋是合理的。
- **修改**：
  1. b 列要求 stderr「begins」`fatal: not a git repository (or any`（`:142`）。git 若先印一行 `warning:`，或老師開了 `GIT_TRACE`，開頭就不符，會落到 f 列而拒絕，這才會誤擋 D8(a) 的老師（推論）。請改成「有一行以它開頭」。
  2. c 列只有在上層也沒有可用的 repository 時才會發生。根目錄的 `.git` 是空的或壞掉、而上層有正常的 repository 時，git 會往上找，用上層的規則回答 `clear` 或 `ignored`（推論）。N22 的「`.git` in the root is damaged or empty」（`:396`）要補上這個前提，並補一列寫明有上層 repository 時的結果。
- **理由**：以 git 的回答為準，解決了 R-6 指出的邏輯路徑、實體路徑與 ceiling 的分歧（`review/round-1-R.md:46-56`），比自己找 `.git` 可靠。

### R13

- **票**：同意但要修改
- **是不是新的安全邊界**：是。第一次會議的 D8 與同意事項 2 只決定要問 git，沒有談 git 從哪裡來、會執行什麼（`committee/decision.md:51、:58`）。TB5 自己也寫「New: these commands did not start git before」（`traceability.md:352`）。
- **該不該在這個 epic 做**：該。風險是這個 epic 讓 `create:*` 與 `challenge:validate` 開始啟動 git 才產生的，應該同時處理；做法已有前例，成本小。範圍只限這個新呼叫，不要順便改 `scripts/generate-redirects.ts:514` 與 `.vitepress/primary-locale.ts:77、:84` 既有的 `execFileSync('git', …)`，但 TB5 應寫明那幾處沒有這層保護。
- **Windows 上怎麼判定**：照 `create-wxl/src/git-runner.mjs`：
  - 環境變數名稱不分大小寫找 `PATH`（`:19-25`），以 `path.delimiter` 切開。
  - `path.isAbsolute` 為假的略過（`:46`）；取 `realpathSync.native` 後，等於靶場根目錄或在它底下的略過（`:30-34、:49-53`）。
  - 只找 `git.exe`（`:14`），所以不會執行 `git.cmd`、`git.bat`。
- **修改**：
  1. 「Asking git」把上面的規則寫出來：先取實體路徑、根目錄本身也算「inside」、Windows 只認 `git.exe`。Windows 上 `\foo` 這種沒有磁碟代號的路徑也會被 `isAbsolute` 判為絕對；加了引號的 PATH 項目則會被略過，結果是 GI3 而不是失敗。這兩點列為已知限制即可。
  2. 寫明程式放哪裡。靶場沒有 `create-wxl/`，不能 import 它；它的 `runGit` 又是非同步的（`git-runner.mjs:77-78`），而 `create:challenge` 的 `run` 是同步的（`scripts/create-challenge.ts:475`）。所以 `scripts/` 要有自己的一份路徑解析，並比照 D17 由測試比對兩份的結果。
  3. N23（`traceability.md:397`）補：`PATH` 上有一個連到靶場內的資料夾；Windows 上根目錄有 `git.exe`。Windows 的查找規則可用注入 `platform` 的方式測。

### R14

- **票**：同意但要修改
- **理由**：
  - README 已寫明用 `--rebrand` 改過名的靶場不能帶 `--primary-locale`（`README.md:260`），skill 跟著說是一致的，也符合第一次會議 D4 的精神。
  - 觸發條件只有「使用者自己說出來」（`traceability.md:246`、`disposition.md:151`）。老師不知道這件事要緊，就不會說；而 CLI 在 A 模式不擋（`review/round-1-C.md:160`），agent 會照樣執行。
- **修改**：不必自動偵測。在 Q-cost 的清單加一句「用 `--rebrand` 改過名的靶場不能這樣改，請回答 `none`，照 README 做」（`traceability.md:242`）。不多一題，老師在決定前一定會看到。

### R15

- **票**：同意但要修改
- **理由**：
  - 忽略規則可能是老師的全域設定，或刻意用來擋機密檔，agent 不該自行更動。方向正確。
  - 但規則只寫給 wxl-create 與 wxl-fork-init（D25 `:71`、S7 `:258`、V19 `:537`），**漏了最可能動手的 wxl-verify**。GI4 是 L1 的失敗，結束碼 1 會進自動修正，而那個迴圈要求一次提出所有問題的修正（`.claude/skills/wxl-verify/SKILL.md:44、:78-79`）。GI4 的文字又寫著「rename the challenge, change the rule」（`:181`），agent 很可能照著提議改 `.gitignore` 或改名。
- **修改**：
  1. D24 與 V16（`:70`、`:534`）加：`git` 檢查失敗時原樣轉給使用者，不提議改忽略規則、不改名、不用 `git add -f`；並加一次執行驗證。
  2. 寫明這是「agent 不主動改」。使用者看過訊息後明確要求改某一條規則時可以照做，否則字面上連使用者的指示都要拒絕。

### R16

- **票**：同意但要修改
- **理由**：fs 錯誤的訊息會帶原始路徑，今天多個指令直接 `console.error(err)`（`scripts/challenge-validate.ts:465`、`challenge-analyze.ts:446`、`fork-init.ts:2030`），不處理就是 AC-15 的漏洞。用入口的單一處理器是成本最低的做法。
- **修改**：X22 寫「every command of this list」（`traceability.md:306`），範圍過寬：
  1. 排除網站建置：X16 已說 VitePress 印的 stack 屬於 VitePress（`:300`）。
  2. 排除 create-wxl：它的入口已經把沒接住的錯誤印成 CW-E14（`create-wxl/bin/create-wxl.mjs:144-160`），那是自己的句子，不是轉送文字。它的值照 X19 的形式跳脫即可；`:156` 的備援路徑直接用 `JSON.stringify`，要一併改。
  3. 處理器只在直接執行時安裝，不在被 import 時安裝，因為 create-wxl 會載入 `fork-init.ts`。
  4. 寫明已知限制：處理器安裝之前的錯誤（模組載入失敗、語法錯誤）仍由 Node 自己印。

### 其他

1. **E8 漏掉兩個出口**。E8 說「every exit」，列的卻是 X1–X21（`traceability.md:501`）；第 3 版新增的 X23、X24（`:285`、`:288`）不在範圍內，而它們正是轉送 keygen 輸出、GI2 與 YAML 文字的地方。這和第一次會議同意事項 10「跑每個指令」、AC-15（`spec.en.md:118`）不符。請改成 X1–X24，扣除 X20 與由 E20 驗的 X22。
2. **上層資料夾的 `.git` 檔案壞掉時，兩列結果相反**。N20 說「below a folder with a damaged or empty `.git`」放行（`:394`）；N22 與 f 列說「a broken `.git` file」拒絕，沒有限定在根目錄（`:396`、`:146`）。`disposition.md:148` 的自審寫「上層壞掉時略過」，但實測（`disposition.md:22`）顯示壞掉的 `.git` 檔案訊息不同，會落到 f 列。請選一個；我建議維持 f 列的拒絕，把 N20 限定為「空的或壞掉的 `.git` 資料夾」，並更正自審那一句。
3. **測試接縫的數量不一致**。`spec.en.md:145` 寫「S1–S9」，矩陣有 S10（`traceability.md:113`），而 `challenge:analyze`、`retype`、`keygen` 的出口測試都靠它。請改成 S1–S10。
