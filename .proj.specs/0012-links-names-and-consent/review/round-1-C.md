# Epic 0012 對抗式審查：軸 1 完整性（C），第 1 輪

審查版本：`spec.en.md` 5306f765、`traceability.md` a8d206c6；程式碼在 HEAD 65c2a20（= `main` c342057）。兩份檔案我都從頭讀完。另外讀了 committee 的 `decision.md`、`session2/decision-2.md`、`questions-2.md`，以及矩陣列提到的程式碼：`scripts/create-challenge.ts`、`create-translation.ts`、`generate-redirects.ts`、`challenge-numbers.ts`、`challenge-validate.ts`、`challenge-analyze.ts`、`challenge-lint-staged.ts`、`challenge-utils.ts`、`challenge-verify.ts`（L1/L2 與輸出）、`fork-init.ts`（寫入、走訪、CLI 輸出）、`pre-commit.sh`、`.vitepress/source-layout.ts`、`pageList.ts`、`config.mts`、`create-wxl/src/run.mjs`、`publish.mjs`、`layout-move.mjs`、`tests/__helpers__/upstreamDecision.ts`、`.gitignore`、`package.json`、`.github/workflows`，以及 wxl-create / wxl-fork-init 的 SKILL.md。

下面的「直接讀到」指我在檔案裡看到的內容，「推論」指從程式行為推出、沒有實際執行過的部分。我沒有執行任何指令。

---

## P1

### C-1 凍結的出口清單沒有收進這個 epic 新加的 git 輸出值，以及 L2 的提示與發現
- **位置**：`traceability.md:268-290`（X1、X3、X5、X8、X9），對照 `:165-168`（GI1–GI4）、`:206-209`（VA1–VA4）、`:470`（E8）、`:374`（N25）
- **違反的要求**：Completeness：規則能產生的每個 `{type × field × boundary}` 都要落到驗收條件。D18 規定每個外來值在印出的地方跳脫；E8 只測清單裡列出的外來值。
- **證據（直接讀到）**：
  - X1 只列 `--name`、`--backend`、`--difficulty` 與 Node 的參數錯誤；X3、X4 也沒有 git。
  - X5（`challenge:validate`）列出 slug、宣告的鍵與值、`app`、`flag`、工具名稱、多出的檔名、`.fsignore` 錯誤，同樣沒有 git。
  - GI1–GI4 會印出幾種從外面來的值：
    - git 回報的 `<source>`，可能是老師全域忽略檔的絕對路徑；
    - `<pattern>`；
    - GI2 與 GI4 的 `<<text>>`，也就是 git 的 stderr。
  - N25 只替 `create:*` 的路徑與 pattern 寫了「plain form」。GI4 走 `challenge:validate`，再經 X8 進到 hook；GI2 與 GI4 的 relayed text 都不在任何出口裡。
  - X9（`challenge:verify`）沒有列 L2 新增的 VA2 `<file>`，也沒有列 VA1 的 `<app>`（這是宣告裡的值）。
- **影響**：E8 照「清單上每個出口的每個外來值」跑，測不到 git 的 pattern、來源路徑與 stderr，也測不到 verify 的提示。這正是 TB5 那一句要保護的內容（`traceability.md:328` 寫了「GI2 and GI4 print git's text and rules」）。
- **信心**：高
- **建議等級**：P1
- **建議**：X1、X3 補上 GI1–GI3 的 `<path>`、`<source>`、`<pattern>`（plain form）和 GI2 的 `<<text>>`（relayed）；X5 補上 GI4 的同一組值；X9 補上 VA1 的 `<app>` 與 VA2 的 `<file>`，`--json` 部分由 X11 涵蓋。

### C-2 `src/` 本身是連結、`src/` 底下有連到檔案的連結或懸空連結，矩陣都沒有列
- **位置**：`traceability.md:30`（source files）、`:50`（D7）、`:387`（N38）；程式碼 `.vitepress/source-layout.ts:14`、`:87-91`，`scripts/challenge-utils.ts:75-80`
- **違反的要求**：Completeness，涵蓋 repository 狀態（連結、懸空連結）。
- **證據**：
  - 直接讀到：`isExcludedDir('challenge/x/src')` 檢查的是 `challenge/x/src/x`，符合 `^challenge\/[^/]+\/src\/`，所以在判斷連結之前就 `continue` 了。結果 `platform/challenge/<slug>/src` 是連結時，layout check（PL-E07）不會攔。
  - 直接讀到：keygen 的 `scanSrcDirectory` 用 `statSync`，會跟著連結走；懸空連結則在 `catch` 裡默默跳過。
  - D7 自己就說「git cannot answer for a path behind a link」。N38 只列了「src/ 底下的連結資料夾」。
  - 推論：`src` 本身是連結時，交給 `git check-ignore` 的每條路徑都在連結後面，git 會以「beyond a symbolic link」結束，結束碼 128，結果變成 `failed`，而且 GI4 印出的是 git 的訊息，不是「指出那個連結」。
  - 矩陣也沒寫：`src/` 底下連到檔案的連結（git commit 的是連結本身，keygen 打包的卻是目標的內容），以及懸空連結，各該得到什麼。
- **影響**：兩位實作者可能一個「指名 `src`」，一個「回報 git 失敗」；懸空連結與連到檔案的連結也各做各的。
- **信心**：中（`src` 是連結時 git 的結束碼是推論）
- **建議等級**：P1
- **建議**：N38 擴成四種情況：`src` 本身是連結、連到資料夾、連到檔案、懸空連結，各寫上期望的 GI4 文字。

### C-3 V6 要求 hook 同時印出發現與提示，VA4 卻沒有「✗ 加上提示」的標準字串
- **位置**：`traceability.md:209`（VA4）、`:490`（V6）；`spec.en.md:98`（「a row's expected text is the canonical string, compared whole」）
- **違反的要求**：矩陣列的期望要能對到標準字串。
- **證據（直接讀到）**：
  - VA4 只寫了兩種：「`[pre-commit] ✗ <slug>` 加 `  - ` + VA1」，以及「`[pre-commit] ✓ <slug>` 後面接 `  hint: ` + VA2」。
  - V6 寫的是「a finding and a hint together → both printed on both sides」。
  - `challenge-lint-staged.ts:111-115` 有警告時把訊息放進 `errors` 後就 `continue`，失敗時印的是 ✗ 區塊。✗ 區塊裡提示要放在哪裡、用 `  - ` 還是 `  hint: `、排在發現之前還是之後，都沒有定義。
- **影響**：V6 在 hook 那一側無法「整句比對」。V9 要求兩邊順序相同，也就跟著判斷不了。
- **信心**：高
- **建議等級**：P1
- **建議**：VA4 加上一種形式：`✗ <slug>`、`  - ` + VA1，再接 `  hint: ` + VA2。

### C-4 GI1、GI2 的新拒絕碰到 wxl-create 現有的分支，矩陣沒有對應的列
- **位置**：`traceability.md:503`（V19）、`:165-166`；`.claude/skills/wxl-create/SKILL.md:108`、`:206`
- **違反的要求**：Completeness，涵蓋 skill 對新增結束原因的反應（S8）。
- **證據（直接讀到）**：
  - wxl-create Step 2 寫著「Exit status 1: nothing was written; the error names an existing slug or an invalid argument … On `change`, re-ask the parameter the error names」。這個 epic 之後，結束碼 1 多了兩種原因：
    - GI1（git 會忽略，訊息建議「change the rule」）；
    - GI2（git 自己失敗，重問 slug 也沒有用）。
  - Step 8 item 4 執行 `create:translation`，也會碰到 GI1、GI2；GI3 則是在成功時多印一行。
  - V19 只涵蓋 Step 3、Step 7、Step 8 對伺服器與提示的說法。
  - 推論：照 GI1 的「change the rule」，agent 可能自己去改 `.gitignore`。
- **影響**：agent 可能自己改忽略規則，或對 GI2 一直重問 slug。stage 8 也沒有任何一列會測到。
- **信心**：中
- **建議等級**：P1
- **建議**：加一列 V 或 C：wxl-create 碰到 GI1、GI2 時把訊息原樣轉給使用者，不改 `.gitignore`，GI2 不重問 slug；GI3 照常繼續。兩棵樹都要。

---

## P2

### C-5 `challenge:validate` 讀不到宣告時，`name` 與 `git` 兩個檢查怎麼做沒有定義
- **位置**：`traceability.md:354`（N5「the other checks still run」）、`:30`；程式碼 `scripts/challenge-validate.ts:168-172`
- **證據**：
  - 直接讀到：宣告讀取失敗時，`validateChallenge` 會提早 return。
  - N5 裡「one named only by a brief」這種情況沒有宣告，「the other checks still run」跟這個提早 return 衝突。
  - source files 的定義靠宣告裡的 `app` 與 `flag`；沒有宣告時，要交給 git 的檔案集合沒有定義。
- **影響**：有人會把 `name` 放在宣告檢查之前，有人放在之後；`git` 檢查有人照跑，有人跳過。
- **信心**：中
- **建議等級**：P2
- **建議**：寫明 `name` 永遠是第一個檢查；沒有宣告時，`git` 檢查只問存在的說明頁。

### C-6 刪除 deploy.yml 時，旁邊遺留的暫存檔怎麼處理沒有寫
- **位置**：`traceability.md:404`（L9）、`:439`（P11）；程式碼 `fork-init.ts:1844-1846`
- **證據**：L9 只寫了「寫入它的檔案」與「保持原樣」兩種情況。`--host cloudflare-pages` 刪除 `deploy.yml` 時用的是 `unlinkSync`，不經過暫存路徑；這時旁邊可讀的 `deploy.yml.fork-init-tmp` 留不留、動作清單列不列，都沒有規定。
- **信心**：高
- **建議等級**：P2

### C-7 暫存路徑壞掉、但它的檔案這次不會寫入時，要不要拒絕沒有寫清楚
- **位置**：`traceability.md:116`（各語系首頁的暫存路徑「yes」）、`:407`（L12）、`:51`
- **證據**：
  - 直接讀到：`--site-name` 時，翻譯語系的首頁不存在就 `continue`（`fork-init.ts:1646`），根本不寫。
  - 但 D8 對每個固定路徑都會檢查它的暫存路徑。這時 `platform/en/index.md.fork-init-tmp` 是連結，要不要以 A0 拒絕？L12 的「a bad path this run does not use」有沒有包含這種情況，讀不出來。
  - 檔案內容不變（`next === prev`）時的暫存路徑也有同樣的問題。
- **信心**：中
- **建議等級**：P2

### C-8 B 模式走訪時，本身名稱就在排除清單上的連結要不要列進 FL1
- **位置**：`traceability.md:417`（L17「Links in folders the walk leaves out are not listed」）；程式碼 `fork-init.ts:1956-1975`
- **證據（直接讀到）**：`EXCLUDED_DIRS` 與 `EXCLUDED_FILE` 只在 `isDirectory()` 和 `isFile()` 的分支裡比對名稱。頂層的 `node_modules` 或 `pnpm-lock.yaml` 本身是連結時，會掉到「連結」這一類。L17 只排除了「被排除的資料夾裡面的」連結，沒有處理「本身就是被排除名稱」的連結。
- **信心**：中
- **建議等級**：P2

### C-9 「產生器讀的東西由 layout check 涵蓋」這句話，對排除的 slug 資料夾不成立
- **位置**：`traceability.md:120-121`、`:352`（N2「nothing outside read into the range」）；程式碼 `generate-redirects.ts:318`、`:328`，`challenge-numbers.ts:87`、`:97`，`source-layout.ts:15-18`
- **證據**：
  - 直接讀到：`collectChallengeNumbers` 在 `slugFaults` 之前就讀了每個 `platform/challenge/<slug>/challenge.yaml`。
  - layout check 跳過名稱以 `.` 開頭、`dist`、`node_modules` 的資料夾。
  - 推論：`platform/challenge/dist/challenge.yaml` 是連結時，產生器（以及 `fork:init --primary-locale`）會先跟著連結讀進來，之後才以 NM5 拒絕。只讀不寫，內容也不會印出。
- **信心**：中
- **建議等級**：P2
- **建議**：改寫第 120 行的說法，或加一列 N/L 列寫明期望。

### C-10 保留名稱的常數還有第四份副本，N11 卻寫「one source」；NM1、NM2 也把 `dist` 寫死了
- **位置**：`traceability.md:45`（D2）、`:360`（N11）、`:160-161`；程式碼 `create-wxl/src/layout-move.mjs:24`、`source-layout.ts:17`、`pageList.ts:7`
- **證據**：
  - 直接讀到：create-wxl 的 `isLegacyPage` 是 source-layout 的逐字副本（U136），也寫死了 `node_modules`、`dist`。
  - N11 說「a name added to it is refused and skipped by all three」，沒有把 create-wxl 這份副本算進去。
  - NM1、NM2 的字面寫死了 `"dist"`。常數裡加了新名稱時，訊息該怎麼寫沒有定義。
- **信心**：高
- **建議等級**：P2

### C-11 「YAML calls」的搜尋範圍與比對對象沒有定義，也沒有對應的矩陣列
- **位置**：`traceability.md:250-262`
- **證據（直接讀到）**：
  - `scripts/create-challenge.ts:281`、`:288` 用了 `yaml` 的 `stringify`，沒有帶 `logLevel`。
  - `create-wxl/test/publish.test.mjs:16` 與 `upstream-config.test.mjs:12` 用了 `parse`。
  - 表格說「A test searches again and fails for one that is not here or passes no logLevel」，沒說搜哪些目錄、算不算 `stringify`。這個搜尋測試也沒有對應的矩陣列或 AC（AC-16 只列 E10、E11）。
- **信心**：高
- **建議等級**：P2

### C-12 「Asking git」的 a 步只看 `.git` 在不在，沒有考慮 git 自己的探索界線
- **位置**：`traceability.md:129-137`、`:371`（N22）
- **證據**：
  - 推論：設了 `GIT_CEILING_DIRECTORIES` 或跨了檔案系統邊界，或上層有一個無效的 `.git`（例如原 repository 已刪除的 worktree `.git` 檔）時，git 會回答「not a git repository」，結束碼 128，結果變成 `failed`，`create:*` 一律拒絕。
  - 但 committee D8(a) 說的是「不在任何 git 工作目錄就略過並印一行」。矩陣沒有這種狀態的列。
- **信心**：中
- **建議等級**：P2

### C-13 GI1 的補救說法沒有涵蓋 N21（外層 repository 的規則）
- **位置**：`traceability.md:165`、`:370`
- **證據**：N21 寫的是「that repository's rules count」，例如 dotfiles 類的 `~/.git` 搭配 `*` 規則。這時 GI1 只建議「Choose another name, or change the rule」，真正的解法（替靶場自己 `git init`）沒有寫。矩陣也沒有這種情況下期望輸出的列。
- **信心**：中
- **建議等級**：P2

### C-14 G 區缺「上游的 clone」與「CI 上的靶場」兩種狀態
- **位置**：`traceability.md:339-344`；程式碼 `tests/__helpers__/upstreamDecision.ts:20-32`
- **證據**：
  - 直接讀到：判斷規則是：manifest 指向上游、是 git work tree、又沒有 `range.json`，就算 upstream。
  - 照這個規則，一份還沒跑 `fork:init` 的上游 clone 會被當成 upstream，在本機跑語料測試、因此失敗；矩陣沒有寫這是預期行為。
  - 問題陳述講的是「第一次 CI」，但 G 區沒有任何一列設定 `GITHUB_REPOSITORY=<老師的 repo>`；stage 8 的 G3 也只在終端機跑。
- **信心**：中
- **建議等級**：P2

### C-15 「改過名的靶場」在 A 模式換主語系，沒有列
- **位置**：`spec.en.md:37`、`:52`（user story 8）；`traceability.md:57`（D14）、`:456`（C10）
- **證據**：
  - spec 說 skill「does not change it at all for a renamed range」。但 D14 與 C10 只處理「這次是 B 模式」。
  - 一個先前已經 `--rebrand` 過的靶場，這次選 A 並換主語系時該怎麼做，矩陣沒有列。直接讀到：CLI 在 A 模式不擋已改名的靶場。
- **信心**：中
- **建議等級**：P2

### C-16 wxl-fork-init 的 Q-write 流程碰到 `create:translation` 的 GI 拒絕，沒有列
- **位置**：`traceability.md:230`、`:245`（S7 只有 `A0`–`A11`）、`:457`（C11）
- **證據**：Q-write 之後由 agent 執行 `create:translation`，這個 epic 讓它多了 GI1、GI2 的拒絕和 GI3 那一行。S7 與 C11 只講 `fork:init` 的停止代號，GI1 的「change the rule」可能被 agent 自己照做。
- **信心**：中
- **建議等級**：P2

### C-17 Q-cost 的 `none` 分支和「目前的主語系」的邊界沒有列
- **位置**：`traceability.md:229`、`:451-452`
- **證據**：
  - 沒有一列 C 列寫到「`none` → 不帶 `--primary-locale`、其他設定照樣進到 Q-run」。stage 8 只用「every other branch at least 1」概括。
  - `range.json` 不存在（預設 `zh-TW`）、或讀不到時，「目前的主語系」怎麼算，也沒有對應的列。
- **信心**：中
- **建議等級**：P2

### C-18 跳脫集合的幾個邊界沒有列：TAB、emoji 的 tag 序列、非 UTF-8 檔名
- **位置**：`traceability.md:463-469`（E1–E7）、`spec.en.md:82-83`
- **證據**：
  - **TAB**：U+0009 屬於 Cc，YAML 錯誤的程式碼片段裡的 TAB 會變成 `\u0009`，讓插入符號的對齊跑掉。E1、E7 都沒有列 TAB。
  - **emoji 的 tag 序列**：例如英格蘭旗 🏴 用的是 U+E0067 這類 tag 字元，屬於 Cf，會被跳脫。但 spec 第 82 行說保留兩個 joiner 是「that ordinary text and emoji need」，E3 也只列了 ZWJ 組合的 emoji。
  - **非 UTF-8 檔名**：Linux 上 Node 讀到這種檔名會換成 U+FFFD，不在集合裡。user story 12 說老師要能找到那個檔案，但這種名稱印出來已經和實際檔名不同。
  - 以上三者都沒有對應的列。
- **信心**：中
- **建議等級**：P2

### C-19 跳脫集合依賴的 Unicode 版本沒有寫
- **位置**：`traceability.md:466`（E4「the Node that runs the test」）、`:479`（E17）
- **證據**：集合可以用執行期的 `\p{Cf}` 實作，也可以用靜態表。用執行期，不同版本的 Node 印出的位元組不同；用靜態表，新版 Node 可能讓 E4 失敗。根目錄要求 Node >= 22.6，create-wxl 的版本範圍另外定，矩陣沒有寫該選哪一種、用哪個 Unicode 版本。
- **信心**：低
- **建議等級**：P2

### C-20 「Server start」的「一行」怎麼切沒有定義
- **位置**：`traceability.md:141-150`
- **證據**：沒說只切 LF，還是 CR 也算換行，也沒說行首的 BOM 怎麼處理。Python 把單獨的 CR 也當換行，只用 CR 的檔案會變成一整行，`^` 抓不到後面的呼叫。V1 也沒有 CRLF 或 CR 的樣本。
- **信心**：中
- **建議等級**：P2

### C-21 提示看哪些檔案沒有定義
- **位置**：`traceability.md:64`（D21「a file under `src/`」）、`:489`（V5）；程式碼 `challenge-analyze.ts:214`、`:243-258`
- **證據**：
  - 直接讀到：分析器呼叫 `scanSrcDirectory` 時沒有傳 `.fsignore`。
  - source files 用的是 keygen 的排除規則，提示卻沒說是否也照這個規則。被 `.fsignore` 排除、不會打包的檔案要不要提示，矩陣沒有列。
  - 二進位檔裡剛好有 `localhost` 字串時會不會提示，也沒有列。
- **信心**：中
- **建議等級**：P2

### C-22 X9 沒有列印出的絕對路徑（靶場根目錄）
- **位置**：`traceability.md:278-279`；程式碼 `challenge-verify.ts:293`、`:333`
- **證據（直接讀到）**：L1、L2 的 reason 裡有 `challenge.yaml not found: ${declarationPath}` 和 `runtime.wasm not produced at ${wasmPath}`，這兩個絕對路徑都包含資料夾名稱，是外來值。X12 列了「the work folder」，X9 和 X10 沒有。
- **信心**：高
- **建議等級**：P2

### C-23 被覆寫的契約漏了 0004 T58，摘要句的時態也沒有列進表裡
- **位置**：`traceability.md:178-190`、`:295-318`；`.proj.specs/0004-stateless-engine/traceability.md:257`；程式碼 `fork-init.ts:1927-1931`、`:2012-2013`
- **證據**：
  - 直接讀到：0004 T58 規定 stdout 依序是 message、`Changed files:`、每條路徑各占一行。新的預覽標題和 `  change  <path>` 的行格式都改掉了這個契約，但「Overridden contracts」與「Checked and not changed」都沒有提到。
  - 摘要句 `dry-run: N file(s) would change` 在刪除時也說「change」，句子表沒有涵蓋。
  - 和 K 軸重疊。
- **信心**：中
- **建議等級**：P2

### C-24 create-wxl 碰到 A0 時的輸出沒有列
- **位置**：`traceability.md:420`（L20 只寫全新靶場不會出 A0）；程式碼 `create-wxl/src/run.mjs:399-410`
- **證據**：
  - 直接讀到：引擎的 tree error 經 CW-E12 印出 `result.message`。
  - 推論：FA0 是多行文字，經 `jsonValue` 這一類處理後，換行可能變成字面的 `\n`。
  - 封存檔裡不會有連結（`archive-rules.mjs:30`），但權限造成的 `unreadable` 或 `unknown` 仍然可能出現。
- **信心**：低
- **建議等級**：P2

### C-25 `create:challenge` 會寫出 `_redirects`，卻沒有問 git
- **位置**：`traceability.md:48`（D5）、`:165`（GI1「files this command would write」）
- **證據**：直接讀到：`create-challenge.ts:433` 會寫 `platform/public/_redirects`，這個檔案也必須 commit，但 D5 的四個檔案不包含它。老師的規則忽略它時，CI 的 stale 檢查就會失敗，矩陣沒有列。
- **信心**：低
- **建議等級**：P2

### C-26 B 模式會改寫先前 A 模式中斷留下的 `*.fork-init-tmp`
- **位置**：`traceability.md:24`、`:417`；程式碼 `fork-init.ts:736-747`、`:1500-1518`
- **證據**：直接讀到：B 模式的走訪沒有排除 `*.fork-init-tmp`，可讀的遺留檔會被當成文字檔做 slug 替換。這是「A 跑到一半，接著跑 B」的順序，矩陣沒有列。
- **信心**：中
- **建議等級**：P2

### C-27 N36 少了幾種拒絕；NM4 與 X5 用的形式不一致
- **位置**：`traceability.md:385`（N36）、`:163`（NM4）、`:274`（X5）
- **證據**：
  - N36 沒有列 `range.json` 錯誤、layout 錯誤，也沒有列「locale 就是主語系」這個拒絕；這三種直接讀到都在 `create-translation.ts:141-155`。
  - NM4 的 grammar 分支用 quoted form（`<"slug">`），X5 卻說 slug 用 plain form。
- **信心**：中
- **建議等級**：P2

### C-28 有兩列的期望還在等 committee 回覆
- **位置**：`traceability.md:479`（E17）、`:496`（V12）、`:60`、`:64`
- **證據**：Q8、Q9 若沒照建議定案，E17 與 V12 的期望都要改，AC-14、AC-19 也跟著動，而且沒有寫出替代選項下的期望。
- **信心**：高
- **建議等級**：P2

---

## 檢查過、沒有發現問題的項目
- 每一列都落到 AC，每個 AC 列出的列也都存在：G1–G6、N1–N39、L1–L28、P1–P11、C1–C11、E1–E17、V1–V21、X-1–X-4。
- D1–D27 每一項都有對應的列。
- 「Fixed paths」和 `fork-init.ts` 實際讀寫的固定路徑一致。
- 「YAML calls」列出的檔案與次數和搜尋結果一致；問題只在 C-11 說的範圍。
- N15 列的名稱涵蓋了 `.gitignore` 裡所有符合 slug 文法的規則。
- hook 三處用到 `_redirects` 的地方（`pre-commit.sh:383`、`:457-460`、`:606-609`）和 L21–L28 對得上。

**合計：P0 0 項、P1 4 項、P2 24 項。**
