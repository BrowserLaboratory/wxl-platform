> 委員會第四次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-3.md`](../questions-3.md)。

### Q10

- **票**：A
- **理由**：統一禁止 `src` 本身及 `src/` 底下所有符號連結（資料夾、檔案、懸空連結），規則只有一條，與站點既有版面檢查（PL-E07）及 `fork:init`／hook 的「不穿過連結」原則一致。對老師而言，本機打包進 `runtime.wasm` 的內容永遠等同於 git commit 的實體檔案，不會再遇到本機跑得過、推上網站卻內容不同或把本機外部檔案打包進去的情況；唯一代價是連到同靶場內已追蹤檔案時也要改放實體檔，但原本上游題目就沒有任何連結，且跨平台（如 Windows 預設 `core.symlinks=false`）本來就不保證這類連結可用。實作與維護上只需在掃描 `src/` 時以 `lstat` 檢查並回報，不需處理目標解析、循環連結與二次查詢 git，代價最低。
- **證據**：
  - `scripts/challenge-utils.ts:10-18, 30-33, 74-96`（`scanSrcDirectory` 用 `statSync` 會跟著連結走、懸空連結在 `catch` 靜靜略過；另設 `DEFAULT_EXCLUDES` 與 `isExcluded` 排除清單）
  - `scripts/challenge-keygen.ts:575-605`（直接以 `existsSync`/`readFileSync` 讀取 `appPath`、`.fsignore`、`flagPath`，會跟著檔案連結打包目標內容）
  - `.vitepress/source-layout.ts:14, 49-51, 86-90, 132`（`isExcludedDir` 在判斷 `isSymbolicLink()` 之前就略過 `challenge/<slug>/src`，故 `src` 本身是連結時 PL-E07 抓不到）
  - `.proj.specs/0012-links-names-and-consent/review/disposition.md:20`（實測 `src` 為連結時 `git check-ignore` 回 `is beyond a symbolic link`、結束碼 128）
  - `.proj.specs/0012-links-names-and-consent/traceability.md:53, 181, 412`（D7、GI4、N38）
- **反對其他選項的最強理由**：反對 B，是因為連到同靶場內已追蹤檔案的 symlink 在 Windows（預設 `core.symlinks=false`）checkout 出來只是純文字路徑檔，B 為了放行一個不可攜的邊緣用法，卻要額外承擔目標解析、循環連結與對目標重問 git 的規則與測試成本。反對 C，是因為 `scripts/challenge-keygen.ts:580, 591, 605` 同樣會把檔案連結指向的外部檔案打包進 `runtime.wasm`，只擋連結資料夾會讓本 epic 要解決的「本機通過、網站不同且讀穿靶場外檔案」漏洞繼續存在。
- **題目有沒有錯漏**：有兩處疏漏：
  1. 題目與現行草稿（`traceability.md:32, 53, 181, 412`）未釐清「被內建排除（`scripts/challenge-utils.ts:10-18`，特別是本機測試常見、內部充滿系統 symlink 的 `.venv/` 與 `venv/`）或被 `src/.fsignore` 排除的路徑上的連結」算不算失敗——若不套用相同排除規則，老師本機在 `src/` 建一個 `.venv/` 就會被 GI4 誤擋；反之 `.fsignore` 本身（在 `DEFAULT_EXCLUDES` 裡，`scripts/challenge-utils.ts:17`）及 `app`／`flag`（即使列進 `.fsignore` 仍會被 keygen 讀取，`scripts/challenge-keygen.ts:575-605`、`traceability.md:403` N29）若是連結則必須擋下，規則應明確寫清（且 `matchesGlob` 對尾斜線目錄規則看 `isDir`，`scripts/challenge-utils.ts:32-33`，用 `lstat` 檢查連結時要留意）。
  2. 選項 A 的代價說「連到同一個靶場裡、已進版控的檔案時，其實能正常運作」，在 Windows 預設關閉 symlink 時並不成立（git 會還原成存著目標路徑字串的一般檔案），且題幹「keygen 打包的是連結指到的內容」對懸空連結不成立（`scripts/challenge-utils.ts:77-79` 會靜靜略過，不打包任何內容；證據欄雖有註記，題幹寫法略為概括）。

---

### R12

- **票**：同意但要修改（明定檢查根目錄 `.git` 時使用 `lstat`，且除 `ENOENT` 以外的 `lstat` 錯誤一律歸入 c／`failed`，符合 ADR-0011「無法判斷即拒絕」）。
- **理由**：不會擋到第一次會議 D8（`committee/decision.md:51`）本來要放行的老師：沒有安裝 git 會在步驟 a 直接回 `not checked`（`traceability.md:141`），不在任何工作目錄的靶場（例如下載封存檔或 `--no-setup`）根目錄不會有 `.git`，因此收到 git 的 128 `fatal: not a git repository (or any…` 時會落入步驟 b 並放行，連上層有壞 `.git` 或碰到檔案系統邊界／`GIT_CEILING_DIRECTORIES` 也不會再誤擋（`traceability.md:142`、`review/disposition.md:19`）。只有靶場自己的根目錄確實存在 `.git`（例如壞掉的 `.git` 資料夾或損毀的 `HEAD`）時才走步驟 c 報 `failed`（`traceability.md:143`），那屬於 D8(b) 的「工作目錄內但 git 失敗」而非「無工作目錄」。但 `traceability.md:142-143` 只寫「nothing/something named `.git` stands in the root」，若改用 `existsSync` 會漏判懸空 `.git` 連結與權限錯誤，應明定以 `lstat` 檢查並對非 `ENOENT` 錯誤 fail-closed。

---

### R13

- **票**：同意但要修改（在 `traceability.md:136-137` 明定 Windows 上「PATH 上的絕對路徑」判定規則，並補強 `create-wxl/src/git-runner.mjs` 尚未處理的兩個 Windows 邊界）。
- **理由**：這確實是第一次會議未展開討論的安全邊界，但它是本 epic 的 D5–D7 把原本不呼叫 git 的三個指令變成會啟動 git 所**新引入的攻擊面**（`traceability.md:352` TB5、`review/round-1-R.md:83-92` R-7），因此**應該在這個 epic 內一起收口**，否則會直接破壞使用者故事 4 與 TB1（`spec.en.md:48`、`traceability.md:348`）對「別人準備的資料夾（含 PR）」的承諾，且成本極低（一個 `-c core.fsmonitor=false` 旗標加上現成路徑解析模式）。Windows 上判定「PATH 上的絕對路徑」須注意四點：(1) 環境變數名稱不分大小寫找 `PATH`/`Path`、以 `;` 切分，執行檔只認 `git.exe`（避免 `shell: false` 無法啟動 `.cmd`/`.bat`）並以 `realpathSync.native` 與 `isSameOrUnder`（含跨磁碟機的 `!isAbsolute(rel)` 檢查）排除靶場內目錄（`create-wxl/src/git-runner.mjs:13-64`）；(2) `path.win32.isAbsolute` 會把沒有磁碟代號、相對於目前磁碟根目錄的 `\foo` 或 `/foo` 判成 `true`，應改要求含磁碟代號（`^[A-Za-z]:[\\/]`）或 UNC 前綴（`^\\\\`）；(3) Windows 的 `PATH` 項目常帶雙引號（如 `"C:\Program Files\Git\cmd"`），`git-runner.mjs:47` 目前未去引號會導致 `isAbsolute` 誤判為 `false` 而跳過，應先去除成對前後雙引號再判定。

---

### R14

- **票**：同意但要修改（把 `traceability.md:246` 拆開或改寫措辭，使其在 A 模式遇到「使用者表示先前改過名的靶場」時不說「in B mode」也不說「goes on with the rebrand」）。
- **理由**：`README.md:174` 原本就明文排除用 `--rebrand` 改過名的靶場使用 `--primary-locale`，`spec.en.md:37, 52` 也已寫出對已改名靶場不換主語系，採「由使用者說明觸發、不做脆弱的自動偵測」（`review/disposition.md:151`、`traceability.md:60, 487`）既補齊 C-15 缺口又延續第一次會議 D4（`committee/decision.md:47`）。但 `traceability.md:246` 把兩種情境併在同一列，寫成「says that this skill does not do it in B mode… and goes on with the rebrand or stops」，與 C12（`traceability.md:487`，在 A 模式操作已改名靶場）的實際對話情境不符，應改為指明「不替 B 模式或曾用 `--rebrand` 改過名的靶場更改主語系」，並區分 B 模式可繼續 rebrand、A 模式則停止或改只處理其他設定。

---

### R15

- **票**：同意但要修改（一併涵蓋 `wxl-verify` 的 D24／V16：當 L1 因 GI4 失敗時，agent 同樣不得修改忽略規則，而是交由使用者處理）。
- **理由**：GI1 與 GI4 都包含「change the rule」的建議（`traceability.md:178, 181`），忽略規則屬於整個 repository 甚至老師本機全域設定（`.gitignore`、`.git/info/exclude`、`core.excludesFile`），若不禁止，agent 可能越權修改全域或整庫規則（`review/round-1-C.md:57-70, 152-156`），因此在 `wxl-create`（D25、V19、V22）與 `wxl-fork-init`（S7）明確禁止非常合理（`traceability.md:71, 258, 537, 540`）。然而 `wxl-verify` 的自動修正迴圈（`.claude/skills/wxl-verify/SKILL.md:71-83`）在 L1 也會觸發 `challenge:validate` 的 GI4，目前 R15 與 D24／V16（`traceability.md:70, 95, 534`）漏列了它，應補齊以免三個 skill 對同一條原則出現破口。

---

### R16

- **票**：同意但要修改（將 X22 的對象限縮為本 repository 的 Node CLI 指令，排除已有 0005 `CW-E14` 契約的 `create-wxl`、以及 VitePress 與 bash；另明定印到 stderr 並以 `err.stack ?? String(err)` 處理非 `Error` 例外）。
- **理由**：目前 `scripts/challenge-validate.ts:465`、`scripts/challenge-analyze.ts:446`、`scripts/challenge-lint-staged.ts:168`、`scripts/challenge-keygen.ts:855`、`scripts/fork-init.ts:2031` 直接 `console.error(err)`，而 `scripts/create-challenge.ts:475`、`scripts/create-translation.ts:225`、`scripts/challenge-verify-blind.ts:390` 甚至沒有頂層 catch，未攔截例外確實會把含控制字元的路徑原樣印出（`review/round-1-R.md:122-128` R-13），在各指令入口統一以 relayed text 印出很值得做。但 `traceability.md:306`（X22）寫「every command of this list」涵蓋了同表的 `create-wxl`（X19–X20，`traceability.md:303-304`）、網站建置（X16，`traceability.md:300`）與 bash hook（X21，`traceability.md:305`）——其中 `create-wxl` 在 0005 已有獨立的 `CW-E14` 雙語單行引號契約（`create-wxl/bin/create-wxl.mjs:148-159`、`create-wxl/src/run.mjs:170-177`、`create-wxl/src/upgrade.mjs:730-740`、`create-wxl/src/messages.mjs:407-409, 587-589`），並不印 stack，且 `bin/create-wxl.mjs:156` 的極端 fallback 改用跳脫字面即可，若硬套 X22 會默默推翻 0005 契約；同時 E20（`traceability.md:513`）也應對應寫清要測的指令集合。

---

### 其他

1. **`E8` 漏列第 3 版新增的 `X23`、`X24`**（`traceability.md:285, 288, 501`）：第 3 版依 C-1（`review/disposition.md:23`）在 Exits 表補入 `X23`（`create:challenge` 的 keygen 失敗輸出與 GI2）與 `X24`（`create:translation` 的 brief YAML 錯誤與 GI2），但 `E8`（`traceability.md:501`）仍寫 `every exit X1–X21 but X20`，編號大於 21 的 `X23`、`X24` 因而被排除在 E8 的位元組測試之外。
2. **「無可讀宣告時的來源檔集合」與 `validateChallenge` 提早 return 及 `N5` 矛盾**（`traceability.md:32, 379`；`scripts/challenge-validate.ts:166-179`）：名詞表為 C-5（`review/disposition.md:27`）補上「Without a readable declaration: the briefs that exist, and `challenge.yaml` when it is there」，但現行 `validateChallenge` 在讀不到宣告或宣告驗證失敗時於 `:171`、`:178` 立即 `return`，不會繼續執行 `git` 檢查；第 3 版既沒有在 D7 或「Overridden contracts」改掉這個提早 return，也沒有新增無宣告時跑 `git` 檢查的矩陣列，`N5`（`traceability.md:379`）對 `Foo` 仍寫「the other checks run as they do today」，導致該條定義成為死規格或未宣告的行為變更。
3. **`spec.en.md:87` 與第三次會議 R9 自相矛盾，且 `spec.en.md:145` 漏同步 `S10`**（`spec.en.md:86-87, 145`；`traceability.md:39, 113, 502`；`committee/session3/decision-3.md:13`）：`spec.en.md:86-87` 才剛寫完轉送文字每行加 `  | `，緊接下一句（`:87`）仍寫「A message without such a character does not change by a byte」，與第三次會議 R9 要求把前綴列為刻意改變的輸出（`traceability.md:502` E9 已補上例外）直接衝突；同檔 `:145` 也仍寫 `No new seam is needed (S1–S9)`，漏了第 3 版新增的 `S10`（`traceability.md:113`）。
