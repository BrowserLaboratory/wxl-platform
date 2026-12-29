# Epic 0012 對抗式審查：軸 1 完整性（C），第 2 輪

**審查範圍**：`spec.en.md`（blob 80a8c60a）與 `traceability.md`（blob 488dbe7a），兩份都從頭讀到尾。程式碼在 HEAD e465f550（等同 `main` c3420578，這個分支只加了文件）。

**其他讀過的檔案**：
- 本 epic 的 `review/prompt.md`、`review/round-1-C.md`、`review/disposition.md`、`committee/questions-3.md`、`committee/session3/decision-3.md`
- `scripts/` 下的 `create-challenge.ts`、`create-translation.ts`、`challenge-validate.ts`、`challenge-analyze.ts`、`challenge-lint-staged.ts`、`challenge-verify.ts`（L1、L2）、`challenge-numbers.ts`、`challenge-utils.ts`、`challenge-keygen.ts`（.fsignore 與 wasmModule 的部分）、`generate-redirects.ts`（摘要）、`fork-init.ts`（compute／write 兩個階段、走訪、CLI）、`pre-commit.sh`
- `.vitepress/source-layout.ts`、`pageList.ts`、`config.mts`，以及 `.vitepress/challenge/config.ts`
- `create-wxl/src/git-runner.mjs`、`run-shared.mjs`、`layout-move.mjs`
- `.gitignore`、`package.json`、`.github/workflows/quality-gates.yml`，以及 wxl-create 和 wxl-verify 的 SKILL.md

「直接讀到」是我在檔案裡親眼看到的內容；「推論」是從程式推出來、沒有實際執行過的。我沒有執行任何指令，也沒有改任何檔案。第 1 輪已處置的項目不重報，除非第 3 版的修法本身留下新的洞。

---

## P1

### C-1 保留名稱的題目不讀宣告（N40），但編號的共用函式也給 `create:challenge` 和 `challenge:validate` 用，矩陣沒有寫這兩條路要怎麼走

- **位置**：
  - `traceability.md:50`（D4「For a reserved name nothing else of the challenge is read」）、`:132`、`:379`（N5）、`:414`（N40）
  - `scripts/challenge-numbers.ts:93-100`（`collectChallengeNumbers`）、`:165-178`（`nextChallengeNumber`）
  - `scripts/generate-redirects.ts:318`、`scripts/challenge-validate.ts:441-443`、`scripts/create-challenge.ts:376`
- **違反的要求**：Completeness：規則能產生的 `{type × field × boundary}` 都要落到驗收列；也要涵蓋「已有 `dist`、之後再做別的事」這種順序。
- **證據（直接讀到）**：
  - 產生器的編號來自 `collectChallengeNumbers(root)`。`nextChallengeNumber`（`create:challenge` 用來配發編號）和 `challenge:validate` 不帶目標時的全樹編號檢查，用的是同一個函式。
  - 這個函式讀 `platform/challenge/*/challenge.yaml` 的每一份宣告，沒有排除任何名稱。
- **推論**：要讓 N40 成立，有兩種做法。
  - (a) 在 `collectChallengeNumbers` 裡就跳過保留名稱。結果 `nextChallengeNumber` 看不到 `dist` 的編號。若 `dist` 剛好拿著最大的編號，新題目會拿到同一個號碼；老師再照 NM3「keep the number」改名，就有兩題同號，0010 D150 會拒絕，印好的講義連結也會指錯題目。
  - (b) 只在產生器裡先擋。結果 `challenge:validate` 的全樹編號檢查和 `create:challenge` 仍然會讀 `dist` 的宣告，連結指到外面時也照樣跟著讀。這和 N5 的「nothing else of it read」相衝。
  - 矩陣沒有任何一列寫「已有 `dist` 時 `create:challenge --name foo` 配到幾號」，也沒有寫「全樹編號檢查要不要算 `dist`」。
- **影響**：兩位照文字實作的人會做出不同行為，其中一種會讓編號被重複使用。這正是編號機制要防的事（`challenge-numbers.ts:160-163`）。
- **信心**：高
- **建議等級**：P1
- **建議**：加一列 N 列寫明兩件事。
  - 保留名稱題目的編號仍然算進 `nextChallengeNumber`，例如只讀 `number`；或者明訂不讀，並且讓 `create:challenge` 在樹裡有保留名稱題目時拒絕。
  - `challenge:validate` 的全樹編號檢查怎麼看待它。

### C-2 E8 只跑「X1–X21 但不含 X20」，第 3 版新增的 X23、X24 沒有任何一列會測到

- **位置**：`traceability.md:501`（E8）、`:285`（X23）、`:288`（X24）、`:512`（E19）；`spec.en.md:118`（AC-15）
- **違反的要求**：AC-15 要求清單上的每個出口都不印出跳脫集合裡的碼位。但「Each is judged by its matrix rows」，而 E8 的範圍沒有涵蓋 X23、X24。
- **證據（直接讀到）**：
  - X23 是 `create:challenge` 在 keygen 失敗後的輸出，以及 GI2 的 git stderr，用 relayed 形式。
  - X24 是 `create:translation` 的說明頁檢查訊息（裡面帶 YAML 原文）、GI2 的文字，以及產生器的訊息。
  - E8 寫的是「every exit X1–X21 but X20」；E20 只涵蓋 X22。
  - E19 測轉送標記時列了 validate、analyze、gate、hook，沒有列 `create:translation`。
- **影響**：git 的 stderr 和說明頁裡的 YAML 原文，經由兩個建立指令印出時，逐位元組檢查完全測不到。這兩項正是 TB2、TB5 要保護的內容。
- **信心**：高
- **建議等級**：P1
- **建議**：E8 改成「X1–X24 but X20 and X22」；E19 加上 `create:translation` 讀到壞掉的說明頁時的情況。

### C-3 「`src` 底下任何位置的連結都算失敗」沒有說要不要看 keygen 排除的資料夾，Python 的 venv 就會踩到

- **位置**：
  - `traceability.md:53`（D7「A link at `src` or anywhere under it … is a failure named by itself」）、`:32`（source files 用 keygen 的排除規則）、`:412`（N38）
  - `scripts/challenge-utils.ts:14`（`.venv/`、`venv/` 是內建排除）、`:76-80`
- **違反的要求**：Completeness：repository 狀態要涵蓋「被排除的資料夾裡有連結」。第 3 版在 L17 為 B 模式處理過同一類問題（名稱本身就被略過的連結不列），D7 卻沒有對應的規定。
- **證據**：
  - 直接讀到：keygen 的掃描會跳過 `.venv/`、`venv/`、`__pycache__/`，以及 `.fsignore` 列出的路徑。
  - 推論：老師在 `src/.venv` 建一個虛擬環境，裡面的 `bin/python` 一律是連結（macOS 和 Linux 都是）。上游的 `.gitignore` 沒有 `.venv`。
  - 一位實作者會用 `lstat` 走遍整個 `src/`，結果判定失敗；另一位只看 keygen 會掃到的範圍，結果通過。N38 沒有這種情況。
- **影響**：會在本機開 venv 的 Python 題目作者，hook 和 `challenge:validate` 會擋下，訊息還叫他把連結換成檔案本身。另一種實作則放行。兩邊的結果互相矛盾。
- **信心**：中高
- **建議等級**：P1
- **建議**：D7 寫明只看 keygen 會走到的路徑（排除的資料夾不進去，被排除的連結也不報），並在 N38 補「`.venv/bin/python` 是連結」與「`.fsignore` 列出的連結」兩個案例。

### C-4 這個 epic 新增的根目錄測試在靶場的 CI 裡也會跑，矩陣只替 glossary 安排了只在上游跑

- **位置**：
  - `traceability.md:47`（D1 只處理 glossary）、`:112`（S9）、`:511`（E18）、`:265`（YAML calls 的搜尋範圍含 `create-wxl/src/`）、`:274-275`
  - `:409`（N35）、`:533`（V15）、`:389`（N15 依上游的 `.gitignore`）
  - 第三次會議 Q8 的補充：「靶場沒有 `create-wxl/`」
- **違反的要求**：Completeness，repository 狀態要涵蓋 fork、clone。這個 epic 的問題陳述之一就是「A first CI run that fails over a word」，同一類失敗不應該再出現。
- **證據**：
  - 直接讀到：E18 搜尋 `scripts/`、`.vitepress/`、`platform/shared/`、`create-wxl/src/`，要求結果「exactly the calls of the table」。表裡有 `create-wxl/src/layout-move.mjs` 和 `publish.mjs` 兩列，而靶場沒有 `create-wxl/`。
  - 直接讀到：`quality-gates.yml:71` 會跑 `pnpm test --run`，靶場的 CI 也會。
  - 推論：老師在自己的 `scripts/` 裡加一支用 `yaml` 的 `parse` 的工具，就會讓 E18 在他的 CI 失敗。
  - 推論：N35、V15（「upstream's four challenges」：沒有發現、沒有提示）和 N15（上游 `.gitignore` 的名稱清單）若寫成掃描真實樹的測試，老師一加 SSRF 題目、刪掉示範題，或改 `.gitignore`，CI 就變紅。
- **影響**：老師的第一次 CI 會因為上游內部的測試失敗，失敗訊息還會指向和老師無關的程式。
- **信心**：中高
- **建議等級**：P1
- **建議**：寫明 E18、N15、N35、V15 怎麼在靶場執行。可以比照 D1，只在上游跑；也可以改用 fixture。E18 的表要區分哪些列只在上游搜尋。另外加一列 G 或 S9 列：「這個 epic 新增的根目錄測試在一個做過 `fork:init` 的靶場裡全部通過或略過」。

---

## P2

### C-5 `create:challenge` 在 keygen 成功時直接轉印 keygen 的 stderr，這條路不在出口清單裡
- **位置**：`scripts/create-challenge.ts:461-465`（`if (r.stderr) process.stderr.write(r.stderr)`）；`traceability.md:284-285`（X2 只列 keygen 的 stdout，X23 只列失敗後的輸出）
- **證據（直接讀到）**：keygen 成功時，它的警告（例如找不到 wasm-tools）原樣寫到 stderr，沒有經過任何處理。X2、X23 都沒有列這條路，E8 也就測不到。
- **信心**：高
- **建議等級**：P2
- **建議**：X2 或 X23 補上「keygen 成功時的 stderr」，並寫明用哪一種形式。

### C-6 L1 失敗時只印檢查名稱，GI4 和 NM4 的處理方式到不了 `challenge:verify` 的使用者；N33 的「the same result」沒有定義
- **位置**：`scripts/challenge-verify.ts:295-298`（`validate failed: ${failedLabels}`）；`traceability.md:407`（N33）、`:221`（VA3 只定義了 L2）
- **證據（直接讀到）**：L1 的 reason 只有檢查名稱，例如 `validate failed: git` 或 `validate failed: name`。N33 說 L1 給出「the same result as `challenge:validate`」，沒說是只看通過或失敗，還是要包含 GI4 的文字。
- **影響**：照 gate 工作的老師和 agent 看不到「rename / change the rule / .fsignore」這幾個選項，也看不到改名的步驟。兩位實作者可能一個只比通過或失敗，一個整句比對。
- **信心**：高
- **建議等級**：P2
- **建議**：N33 寫明 L1 的 reason 內容，至少要說明它是否附上失敗檢查的訊息。

### C-7 wxl-verify 的修正迴圈碰到 `git` 或 `name` 檢查失敗時該怎麼做，沒有任何一列
- **位置**：`traceability.md:71`（D25 只規範 Step 2 和 Step 8）、`:534`（V16）、`:537`（V19）、`:96`（R15）；`.claude/skills/wxl-create/SKILL.md:185`；`.claude/skills/wxl-verify/SKILL.md:78`、`:87`
- **證據**：
  - 直接讀到：Step 7 遇到結束碼 1 就把結果交給 wxl-verify，由它「address all issues in one combined fix」。
  - 推論：agent 做 LFI 類題目時寫出 `src/.env` 或 `*.log`，上游的 `.gitignore` 會忽略它們，L1 的 `git` 檢查就會失敗。agent 可能提議改 `.gitignore`、刪掉檔案、加進 `.fsignore`；遇到 `name` 失敗時，可能提議跨好幾個資料夾改名。
  - R15「the agent leaves ignore rules alone」只落在 Step 2、Step 8 和 wxl-fork-init 的 S7。
- **影響**：修改要經過使用者回覆 `apply` 才會套用，所以不是暗中改動。但 skill 的文字和 agent 的執行次數都沒有涵蓋這種情況，R15 在 Step 7 是否適用也讀不出來。
- **信心**：中
- **建議等級**：P2
- **建議**：V16 或 V19 補一句：修正迴圈遇到 `git` 或 `name` 失敗時，把訊息轉給使用者、不改忽略規則、不自行改名。

### C-8 GI3（「沒有檢查 git 的忽略規則」）出現時 agent 該怎麼反應，沒有定義
- **位置**：`traceability.md:180`（GI3）、`:71`（D25 只提 GI1、GI2）、`:258`（S7 只講拒絕）
- **證據**：GI3 在成功時多印一行。wxl-create 的 Step 2、Step 8 和 wxl-fork-init 的 Q-write 都會碰到它。推論：agent 看到「this folder is not in a git work tree」，可能自己去 `git init` 或安裝 git。
- **信心**：中
- **建議等級**：P2
- **建議**：V19 和 S7 加一句：GI3 照常繼續，不替使用者建立 repository。

### C-9 `challenge:validate` 的 `git` 檢查有三個邊界沒有列
- **位置**：`traceability.md:32`、`:53`、`:181`（GI4）、`:401-413`；程式碼見各點
- **三個邊界**：
  1. **沒有可讀的宣告**：名詞表定義了這時候的來源檔集合（存在的說明頁，加上存在的 `challenge.yaml`）。但直接讀到：`validateChallenge` 讀宣告失敗或宣告無效時，會在 `challenge-validate.ts:168-180` 提早 return。`git` 檢查跑不跑、排在哪裡，沒有對應的列。
  2. **`git` 在檢查清單裡的位置**：NM4 只規定 `name` 是第一個。`printResult` 會依序印出每個檢查，E9 要求逐位元組比對，位置沒定就無法判斷。
  3. **宣告的 `app` 或 `flag` 指到 `src/` 外面**：直接讀到：`.vitepress/challenge/config.ts:83-98` 只檢查型別，所以 `../x.py` 和絕對路徑都能通過。推論：git 對 repository 外的路徑會以 128 結束，結果被當成 `failed`。指到不存在的檔案時要不要問 git，也沒有寫。
- **信心**：中
- **建議等級**：P2

### C-10 HK3 的 `<state>` 只有 FA0 的那幾種狀態，`cp` 因為別的原因失敗時沒有字可用
- **位置**：`traceability.md:211`（HK3）、`:443-448`（L22、L23、L27）；`scripts/pre-commit.sh:383`、`:422`
- **證據**：
  - 直接讀到：今天的 `finish` 在 `set +e` 下執行 `cp "$WORK/saved" "$REDIRECTS"`，就算失敗，之後照樣 `rm -rf "$WORK"`。
  - 推論：`_redirects` 是唯讀檔、`platform/public` 沒有寫入權限或磁碟滿了，檔案本身的狀態仍是 `readable` 或 `folder`，HK3 的 `<state>` 無字可填。「不刪暫存資料夾」是否也適用，同樣讀不出來。
  - L22、L23 也沒有涵蓋 `platform` 是一般檔案，或 `platform/` 沒有搜尋權限的情況。
- **信心**：中
- **建議等級**：P2

### C-11 D3 把 create-wxl 的產生器副本列為名稱規則的入口，N10 和 N11 卻沒有測它
- **位置**：`traceability.md:49`（D3「create-wxl's copy」）、`:384`（N10 的入口清單）、`:385`（N11）；`create-wxl/src/run-shared.mjs:182-191`（CW-E16 轉印 `err.message`）
- **證據**：N10 列了六個入口，沒有 create-wxl。`CREATE_WXL_COMMIT` 指向一份含 `dist` 的封存檔時，create-wxl 印出什麼（CW-E16 加 NM5、單行、quoted），沒有對應的列。
- **信心**：中
- **建議等級**：P2

### C-12 N38 和 AC-6 還在等 CQ10 的答案
- **位置**：`traceability.md:13-14`、`:53`、`:412`；`spec.en.md:69`、`:109`
- **證據**：連到檔案的連結、懸空的連結，以及 `src` 本身是連結時怎麼處理，都標著「waits for the committee」。委員會若選 B 或 C，N38 的期望、GI4 的連結文字和 AC-6 都要改，而矩陣沒有寫出替代選項下的期望。
- **信心**：高
- **建議等級**：P2

### C-13 wxl-fork-init 的執行列沒有固定使用者的回覆，Q-kind 和 Q-cost 也有幾個邊界沒有列
- **位置**：`traceability.md:240`（Q-kind）、`:242`（Q-cost）、`:480-488`（C5–C13）、`:564`（F4）
- **證據**：
  - Q-cost 的「Not consent」列了四種回覆：只選了語系、「你決定」、沉默、被叫去讀 README。C5 卻沒有規定計次執行時使用者要用哪些回覆。11/37 的事故正是由這類回覆觸發的。
  - Q-cost 的「Any other reply」（重問，另一個語系代碼改回答 Q-locale）沒有 C 列。
  - Q-kind 在 `range.json` 不能用時「passes on … asks nothing about locales」，也沒有 C 列。
  - 「at least one challenge exists」怎麼判斷沒有定義：只有說明頁的題目算不算？
- **信心**：中
- **建議等級**：P2

### C-14 B 模式的動作清單沒有任何一列 P 列
- **位置**：`traceability.md:326`（覆寫表寫「in both modes」）、`:457-467`（P1–P11 全部是 A 模式）
- **證據**：D13 說預覽和執行印同一份清單，T51、T58 在兩種模式下都被覆寫。但 P6（同一組參數的預覽和執行列出相同動作）和 P8（`changedFiles` 與 `actions` 一致）都沒有 B 模式的案例，例如 `--rebrand --dry-run` 的 `change` 與 `create`（`deploy.yml`）。
- **信心**：中
- **建議等級**：P2

### C-15 `.fsignore` 解析失敗時，提示要看哪些檔案沒有定義
- **位置**：`traceability.md:67`（D21「Hints are looked for in the files keygen packs」）、`:413`（N39 只規定 git 檢查的掃描）；`scripts/challenge-keygen.ts:645-648`（解析失敗會丟出例外）、`scripts/challenge-analyze.ts:148-186`、`:214`
- **證據**：`challenge:analyze` 自己的驗證不檢查 `.fsignore`，所以 `.fsignore` 壞掉時仍會進到分析。這時 keygen 根本打包不了，「keygen 會打包的檔案」也就沒有定義。
- **信心**：中
- **建議等級**：P2

### C-16 照 NM3 改名後，宣告裡的 `wasmModule` 和舊的產物都沒有列
- **位置**：`traceability.md:175`（NM3）、`:387`（N13）；`scripts/challenge-keygen.ts:616-618`、`:766`
- **證據**：
  - 直接讀到：keygen 會把 `wasmModule: /challenge/<slug>/runtime.wasm` 寫進宣告。
  - 推論：照 NM3 改名後，宣告仍寫著 `/challenge/dist/…`，要到下一次 keygen 才會更新；舊的 `platform/public/challenge/dist/` 也還留著。N13 只檢查 `_redirects` 和 L3，沒說改名之後要不要重跑 keygen，也沒說 commit 進去的宣告可不可以帶著舊路徑。
- **信心**：低（`pnpm build` 會先跑 keygen，網站很可能會自己修好）
- **建議等級**：P2

### C-17 「Asking git」把所有結束碼 1 都當成 `clear`
- **位置**：`traceability.md:144`（d）
- **證據**：推論：沒有 `check-ignore` 子指令的舊版 git（1.8.2 以前）會印「is not a git command」，結束碼是 1，結果被判成 `clear`，檢查等於默默通過。現實上不太可能遇到，但這一列沒有任何下限條件，例如要求 stderr 是空的。
- **信心**：低
- **建議等級**：P2

---

## 檢查過、沒有發現問題的項目

- 每一列都落到 AC，每個 AC 列出的列也都存在：G1–G7、N1–N40、L1–L30、P1–P11、C1–C13、E1–E20、V1–V24、X-1–X-4。stage 8 的 F4 和 F6 涵蓋了 AC-13 與 AC-22 要的執行。
- 「Fixed paths」和 `fork-init.ts` 實際讀寫的路徑一致：A6、A7、A8、A10、A11、`DOC_ANCHORS`、`readIf`，以及 B 模式的 `writeFileSync`。D8 的「看參數、不看內容會不會變」和程式裡 `next === prev` 不寫入的行為相容。
- 「Asking git」的 (e) 和 git 的行為一致：加 `-v` 時，`!` 規則也算進結束碼 0。
- N15 的名稱清單涵蓋上游 `.gitignore` 裡所有符合 slug 文法的規則；`dist/` 也被忽略，N1 和 N7 的寫法和這點相容。
- hook 用到 `_redirects` 的三處（`pre-commit.sh:457-458`、`:606-608`、`:383`）和 D11、L21–L29 對得上；X21「其他各行都是常數或 git 的十六進位」也和 `keep_entry` 等函式相符。
- `writeRedirects` 本來就拒絕連結的目標（0011 D24），所以「Fixed paths」說 `create:*` 不新增狀態，這句成立。
- 「Server start」的 regex 和 V1–V4、V20、V24 的每個樣本，我逐一推演，結果都和期望一致。
- 第 1 輪 C-1～C-28 的處置都已落進第 3 版；除了上面重新指出的 C-12（CQ10），沒有回退。

**合計：P0 0 項、P1 4 項、P2 13 項。**
