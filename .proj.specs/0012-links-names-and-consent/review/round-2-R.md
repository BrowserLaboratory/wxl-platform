# 第 3 階段對抗式審查，第 2 輪，第 4 軸：紅隊（R）

## 審查範圍

- 審查版本：`spec.en.md` 80a8c60a、`traceability.md` 488dbe7a，在 HEAD e465f55 的 worktree 上讀。程式碼等同 `main` c342057。
- 我照凍結的 prompt（`review/prompt.md`）的原文執行，兩份檔案都從頭讀到尾。對照讀過的文件：`review/round-1-R.md`、`review/disposition.md`、`committee/session3/decision-3.md`、`committee/questions-3.md`。
- 讀過的程式碼：`scripts/pre-commit.sh`（全檔）、`challenge-utils.ts`、`challenge-analyze.ts`、`challenge-lint-staged.ts`、`challenge-validate.ts`、`challenge-numbers.ts`、`create-challenge.ts`、`create-translation.ts`、`generate-redirects.ts`（380–460、480–711）、`fork-init.ts`（writeAnchorFile 與根目錄的判定）、`challenge-verify.ts`（各層的 runner）、`challenge-keygen.ts`（spawn 的部分）、`.vitepress/source-layout.ts`、`.vitepress/challenge/config.ts`、`create-wxl/src/git-runner.mjs`、`tests/__helpers__/upstreamDecision.ts`、`.gitignore`、`.github/workflows/quality-gates.yml`、`.github/workflows/release.yml`、`scripts/templates/deploy.yml.template`、`.claude/skills/wxl-fork-init/SKILL.md`。
- 我沒有執行任何指令。凡是標「推論」的地方都沒有實測。

---

### R-1　D11 只在「第二處檢查停下」時把 `_redirects` 放回；同一個狀態下，在其他時點停下照樣會遺失
- **位置**：traceability.md:57（D11）、:210（HK2）、:447（L26）；spec.en.md:75-76、:113（AC-10「an unstaged `_redirects` is never lost」）。程式碼 `scripts/pre-commit.sh:561-563`（stash push）、`:595-596`（驗證失敗就 exit）、`:605`（產生器拒絕就 exit）、`:382-384`（finish 只在 `WROTE=true` 時放回）、`:422`（`rm -rf "$WORK"`）
- **違反**：AC-10 的全稱承諾「never lost」；0007 D3（pre-commit.sh:58-61 的註解：每個出口上，工作目錄的 `_redirects` 都保有原本的位元組）
- **證據（直接讀到）**：
  - 第 1 輪實測過：index 裡 `platform/public` 是連結、工作目錄是資料夾時，stash push 本身就會刪掉工作目錄的 `_redirects`，stash 裡也沒有它。
  - 刪除發生在 push 的那一刻，也就是第二處檢查之前。push 之後、第二處檢查之前還有三種出口：驗證失敗（:596）、產生器以 W6 拒絕（:605）、訊號（例如驗證時按 Ctrl-C）。
  - 走這三種出口時 `WROTE=false`，finish 不放回 `$WORK/saved`，接著刪掉整個 `$WORK`。
  - D11 與 HK2 只規定「When it stops at the second」才放回；L26 也只測走到 HK2 的那一條路。
- **影響**：L26 的狀態加上一個驗證會失敗的已 stage 題目（或者在驗證中途中斷），老師沒 stage 的 `_redirects` 就無聲地消失，畫面上的訊息只講題目本身的錯。實作者照 D11 字面實作也能通過 L26，AC-10 卻不成立。
- **信心**：高（文字的缺口）、中（git 的行為；只沿用第 1 輪對 push 的實測，沒有另外量）
- **等級**：P1
- **建議**：二選一。
  - 改成「push 開始之後的每一個出口，只要 `WT_EXISTED=true`，都在 stash 還原之後檢查並放回」。
  - 更簡單的做法：在第一處檢查時就看 index。index 在 `platform`、`platform/public` 或 `_redirects` 的位置是連結或一般檔案（`git ls-files -s` 的 mode 為 120000 或 100644），而工作目錄是資料夾時，在 push 之前就以 HK1 拒絕。這樣 stash 根本沒有機會刪檔，R-3 也一併消失。
  - L26 補兩個變體：驗證失敗、驗證中途收到 SIGINT。

### R-2　來源檔清單沿用 keygen 的掃描，而那個掃描會跟著連結走：可能讀到範圍外，也可能卡死
- **位置**：traceability.md:32（「source files … found by keygen's own scan」）、:53（D7「nothing below it is given to git」）、:67（D21 的提示在「the files keygen packs」裡找）、:412（N38）、:222（VA4）。程式碼 `scripts/challenge-utils.ts:65-106`（`statSync` 會跟著連結，失敗一律靜默略過）、`scripts/challenge-analyze.ts:212-222`、`scripts/challenge-validate.ts:249-273`
- **違反**：使用者故事 4（「never read … a file outside my range」）；D7 本身的意圖
- **證據（直接讀到）**：
  - `scanSrcDirectory` 用 `statSync` 判斷是不是資料夾，所以會進入連結指向的資料夾。懸空的連結 `statSync` 失敗就被略過，這個掃描看不見它。committee 的 Q10 證據欄也是這麼寫的。
  - spec 要求「找出 `src/` 下任何位置的連結並點名，連結以下都不交給 git」。但 spec 沒有要求掃描本身不進入連結。
- **推論**：
  - (1) `src/a -> .` 加上 `src/b -> .` 兩個連結時，掃描的分支數是 2，要走到 ELOOP（macOS 約 32 層、Linux 40 層）才停，大約 2^32 個項目。結果是 `challenge:validate`、L1 和 hook 卡死；hook 原本只在分析那一步才會卡，現在驗證這一步先卡。
  - (2) 實作者如果沿用現有掃描再事後過濾，範圍外的資料夾已經先被列出來讀過了。
  - (3) 懸空的連結必須另寫掃描才找得到。
  - (4) 驗證的其他檢查不會因為 GI4 而停：flag-length 仍然以 `readFileSync` 讀穿 `src/flag.txt` 這個連結，並印出長度。
  - (5) `challenge:analyze` 用的是它自己的輕量驗證，`challenge:verify --layers L2` 則完全跳過 L1。兩者都會對沒驗證過的題目跑提示掃描與 Server start，所以 VA4「被驗證拒絕的題目不分析」只在 gate 的完整串接與 hook 裡成立。
- **影響**：一個 PR 或複製來的資料夾，只要在 `src/` 放兩個連結，就能讓老師的 commit 卡住，或讓驗證讀到範圍外的目錄。D7 想提供的保護因此不成立。
- **信心**：中高
- **等級**：P1
- **建議**：
  - 在名詞表或 D7 寫明：來源檔的走訪用 `lstat`，遇到連結就記下來、不進入；「keygen 會打包的檔案」以不含連結的樹來定義。
  - 提示掃描（D21）用同一個走訪。
  - 有連結時，flag-length 與 flag-shape 不讀那個路徑。
  - N38 補一列「兩個指向 `.` 的連結」，並設時間上限。

### R-3　stash 拿連結或檔案取代資料夾時，裡面被 git 忽略的檔案會被刪掉，而且救不回來
- **位置**：traceability.md:447（L26）、:210（HK2）；spec.en.md:113（AC-10）
- **推論**：
  - 第 1 輪的實測顯示，stash 用連結取代資料夾時，連沒被忽略、只是被 pathspec 排除的 `_redirects` 都會刪掉。
  - 被忽略的檔案不在 stash（`--include-untracked` 不收被忽略的檔案），也不在 `$WORK/raw`（只複製 MT 與 untracked 的檔案），所以同樣會被刪掉，之後也還原不了。例如 `platform/public/wasm/`（`.gitignore:74`），以及 `**/*.wasm`。
  - HK2 雖然拿掉了「Nothing was changed」那一句，但 L26 與 AC-10 列出工作目錄的預期狀態時，沒有提到這一點。
- **影響**：多半是可以重建的產物，但這是沒有記錄下來的刪除。
- **信心**：中低
- **等級**：P2
- **建議**：採用 R-1 的第二種建議（push 之前就拒絕），或把這一點寫進 TB1 的「不保護」。

### R-4　保留名稱「其他一律不讀」與全樹編號檢查、配號互相牴觸
- **位置**：traceability.md:50（D4「For a reserved name nothing else of the challenge is read」）、:379（N5「nothing else of it read」）、:175（NM3「keep the number」）。程式碼 `scripts/challenge-numbers.ts:83-100, 165-179`、`scripts/challenge-validate.ts:441-454`、`.vitepress/source-layout.ts:17`（版面檢查排除 `dist`，所以 PL-E07 永遠不會點名那裡的連結）
- **證據（直接讀到）**：`collectChallengeNumbers` 用 `existsSync`／`readFileSync` 讀 `platform/challenge/dist/challenge.yaml`，碰到連結也會讀穿。兩處都會讀到它：`challenge:validate` 不帶 slug 時的全樹編號檢查，以及 `create:challenge` 的 `nextChallengeNumber`。讀到的值用 `JSON.stringify` 印出（`has number …`）。
- **影響**：兩個方向都有問題。
  - 照現狀：N5 的「什麼都不讀」不成立，而且會讀穿連結。
  - 實作者為了符合 D4，把保留名稱排除在編號之外：`create:challenge` 就可能把 `dist` 的號碼配給新題目。照 NM3 改名之後兩題同號，`dist` 已經發出去的編號短連結就會打架。
- **信心**：中
- **等級**：P2
- **建議**：寫明編號仍然計入保留名稱的資料夾，但只有 `lstat` 確認是真資料夾裡的一般檔案時才讀它的宣告；N5 的「nothing else of it read」限定在逐題的檢查。

### R-5　「git 不從範圍內取」只套用在新增的 check-ignore；同一批指令與 hook 啟動的其他子程序，在 Windows 上仍會先找範圍內的同名檔
- **位置**：traceability.md:93（R13）、:398（N23）、:348（TB1 的「不保護」）、:352（TB5）。程式碼 `scripts/generate-redirects.ts:513-516`（hook 的 `--staged` 用 `execFileSync('git', …, { cwd: root })`）、`scripts/create-challenge.ts:459-468`（`spawnSync('pnpm …', { shell: true, cwd: root })`）、`scripts/challenge-keygen.ts:362, 420, 439`（以裸名執行 `which`、`wasm-tools`、`wasm-opt`）
- **推論（libuv 與 cmd.exe 的已知行為，未實測）**：Windows 上，libuv 的 `search_path` 和 cmd.exe 都會先找子程序的 cwd，也就是範圍根目錄。PR 只要在根目錄加一個 `git.exe` 或 `pnpm.cmd`，不必改 `scripts/` 或 `package.json`，老師在 Windows 上一 commit，hook 跑產生器時就會執行它。CI 的 matrix 有 Windows，CONTRIBUTE.md:317 也列了 Windows。
- **影響**：這是既有的面，但 TB1 的「不保護」只列了能改 `scripts/`、`package.json` 的人；TB5 與 N23 讓人以為 git 的取得方式已經強化過了。
- **信心**：中
- **等級**：P2
- **建議**：把 R13 的取得方式擴大到這些指令與 hook 啟動的每一個子程序（至少產生器的 `git`）；或者在 TB1 寫明「Windows 上以裸名執行的子程序，會先找範圍根目錄」。

### R-6　範圍外層有一個擁有者不受信任的 repository 時，GI2 會轉出 git 的建議，叫老師把那個陌生的 repository 加進 safe.directory
- **位置**：traceability.md:146（f：「an owner git does not trust」→ `failed`）、:179（GI2 轉述 git 的 stderr）、:92（R12：只有範圍自己根目錄的 `.git` 才算數）；D25（agent 轉述 GI2）
- **推論**：這正是 CVE-2022-24765 的情境。共用的 Windows 教室電腦上有別人建立的 `C:\.git`；老師剛解壓縮的範圍沒有自己的 `.git`（照 b 應該略過）。git 卻以 dubious ownership 結束，落入 f，於是拒絕，並轉述 git 的提示 `git config --global --add safe.directory 'C:/'`。老師或 agent 照做，就關掉了 git 對那個陌生 repository 的保護，之後在 C: 上沒有自己 repository 的地方執行的 git 指令，都會套用那份設定。本專案自己的呼叫有 `core.fsmonitor=false` 仍然安全，但別的工具不見得。
- **影響**：工具的拒絕把老師推向放寬 git 的安全機制；這也和 R12「只有根目錄自己的 `.git` 才把狀況變成失敗」的邏輯不一致。
- **信心**：中（需要本機的攻擊者）
- **等級**：P2
- **建議**：根目錄沒有 `.git`、git 卻以 128 結束時，不論訊息是什麼都歸到 `not checked`；或者 GI2 在這種情況下加一句固定說明：不要替不是自己的 repository 加 safe.directory。

### R-7　兩種情境下，GI1 與 GI2 給的補救方式是錯的
- **位置**：traceability.md:178（GI1）、:395（N21）、:143（c）、:179（GI2）
- **證據與推論**：
  - (a) 範圍放在外層 repository 的工作目錄裡，而外層把它忽略了。常見的是 `$HOME` 是 dotfiles repository，`.gitignore` 寫 `*`，老師把 ZIP 解在 `~/Downloads`。N21 把結果定為 GI1，這是刻意的；但 GI1 的補救「Change the rule, or … choose another」等於叫老師去改自己 dotfiles 的規則。真正的解法是把範圍變成自己的 repository（`git init`），訊息卻沒提。
  - (b) c 的情況（根目錄有空的或壞掉的 `.git`）：GI2 轉述的 git 原文是「not a git repository」，工具卻因此拒絕。「Canonical strings」裡沒有任何一句說明是根目錄的 `.git` 壞了。別人準備好的資料夾只要放一個空的 `.git`，就能讓 `create:*` 一直拒絕，而老師看不出原因。
- **信心**：高（文字）
- **等級**：P2
- **建議**：GI1 在「規則的來源不在這個範圍裡」時加上「or make this folder its own repository (git init)」；c 的情況另給一句固定的文字，點出根目錄的 `.git`。

### R-8　GI4 會把編輯器與作業系統留下的檔案變成 hook 的拒絕，而且一次可能列出上千個路徑
- **位置**：traceability.md:181（GI4）、:403-404（N29、N30）；程式碼 `scripts/challenge-utils.ts:10-19`（DEFAULT_EXCLUDES）、`.gitignore:34-49, 93-96, 4`
- **證據（直接讀到）**：以下是 `.gitignore` 忽略、keygen 卻照樣打包的項目：`.vscode/`、`.idea/`、`._*`（macOS 在 exFAT 與 USB 隨身碟上會自動產生）、`Desktop.ini`、`ehthumbs.db`、`*.local`、`.cache/`、`node_modules/`。
- **影響**：老師用 VS Code 打開 `src/`，產生了 `src/.vscode/settings.json`，之後每一次碰到這一題的 commit 都會被 hook 擋下。`src/static/node_modules/` 則會讓 GI4 把每一個檔案以 `; ` 接成一行印出來。差異本身是真的（本機的 `runtime.wasm` 會把這些檔案打包進去），但會擋 commit 這一點不是刻意的。
- **信心**：中
- **等級**：P2
- **建議**：讓 keygen 的 DEFAULT_EXCLUDES 涵蓋這些作業系統與編輯器的項目；GI4 對同一個資料夾的大量路徑合併成一條，或者設上限。

### R-9　`app` 與 `flag` 的路徑沒有限定在 `src/` 底下
- **位置**：traceability.md:32（「the app and the flag it names」）、:152（Server start 讀 `app` 指名的檔案）；程式碼 `.vitepress/challenge/config.ts:83-97`（只檢查型別）、`scripts/challenge-validate.ts:225, 235`（`resolve(baseDir, 'src', app)`）
- **推論**：
  - `flag: ../../../../../x` 這類值會進入來源檔清單交給 git，git 以 128 回答「outside repository」，結果是 `failed`，而 GI4 給的理由是錯的。
  - 沒有 git 時是 `not checked`，檢查通過；Server start 接著會讀範圍外的 `app`。
- **信心**：中
- **等級**：P2
- **建議**：驗證另立一條規則：`app` 與 `flag` 必須落在 `src/` 底下、不含 `..`；沒通過時不交給 git，也不分析。

### R-10　agent 自己讀檔，繞過了 `fork:init` 的 A0
- **位置**：traceability.md:240（Q-kind：目前的主語系是 `range.json` 記錄的值）、:254（S3）；spec.en.md:136（TB3）；`.claude/skills/wxl-fork-init/SKILL.md:61`
- **證據（直接讀到）**：skill 要 agent 在執行 `fork:init` 之前，先自己讀 `range.json` 的 `primaryLocale`。
- **推論**：別人準備好的資料夾裡，`range.json` 如果是連到範圍外的連結（例如連到 `~/.aws/credentials`），agent 的讀檔工具會跟著連結讀，內容進入 agent 的 context，也就送到模型服務那一端。翻譯時讀取說明頁也是同樣的情況。A0 只保護 `fork:init` 自己。
- **信心**：中
- **等級**：P2
- **建議**：Q-kind 改成先跑 `fork:init --dry-run`（A0 會先拒絕連結），或要求先確認是一般檔案再讀；S3 補一句「連結不讀」；TB3 的「不保護」補上這一點。

### R-11　AC-15 與 R9 宣稱「轉述的行不會被當成工具自己的行」，終端機自動換行可以讓它不成立
- **位置**：spec.en.md:118（AC-15 最後一句）、traceability.md:89（R9）、:39；TB2（:349）已經列了「how a terminal draws what is left」
- **推論**：沒有長度上限的值，例如 VA1 的 `<app>`、X10 轉述的 Playwright code frame、GI1 的 pattern，可以用空白補到一行的寬度，讓終端機換行之後，下一個視覺列從 `[pre-commit] ✓ demo` 開始。E19 驗的是位元組，所以照樣會通過。
- **信心**：中
- **等級**：P2
- **建議**：AC-15 那一句改成以位元組為準，和 E19 一致，並指向 TB2 的殘餘風險。

### R-12　X2 把 keygen 的 stdout 當成「own lines」，實際上那是 pnpm 的輸出；keygen 成功時的 stderr 則不在任何一列
- **位置**：traceability.md:284（X2）、:285（X23）、:40（own lines）；程式碼 `scripts/create-challenge.ts:459-468`
- **證據（直接讀到）**：`runKeygenCli` 透過 shell 執行 `pnpm challenge:keygen`。成功時 stdout 原封不動交給 `out`，stderr 用 `process.stderr.write(r.stderr)` 原樣寫出。
- **推論**：
  - stdout 裡還有 pnpm 自己的標頭（含範圍路徑、`package.json` 的 name 與 version）和 pnpm 的警告，不是本專案模組組出來的文字。
  - 範圍路徑含 U+001B 時，E8 在 X1、X2 上不會通過；或者實作者只好自己去跳脫 pnpm 的輸出。
  - 成功時的 stderr 不在凍結的出口清單裡。
- **信心**：中
- **等級**：P2
- **建議**：子程序的整段輸出都以 relayed text 處理（或用 `pnpm --silent` 去掉標頭）；成功時的 stderr 補進 X2 或 X23。

### R-13　新增的 git 呼叫沒有時間上限
- **位置**：traceability.md:134-148（Asking git）、:352（TB5「the same as for any git command there」）
- **推論**：複製來的資料夾（tar 會保留 FIFO）裡，任何一層的 `.gitignore` 是 FIFO，或 repository 設定的 `include` 或 `core.excludesFile` 指向 FIFO，git 開檔時就會停住。結果是 `create:*`、`validate` 和 hook 卡死。這些指令以前不是 git 指令，所以「same as any git command」對老師來說是新的行為。
- **信心**：中低
- **等級**：P2
- **建議**：設一個時間上限，逾時歸到 f（`failed`）；或者在 TB5 寫明。

### R-14　跳脫集合沒有涵蓋未指派的碼位，而且依賴執行中那個 Node 的 Unicode 版本
- **位置**：traceability.md:34、:63（D17）、:497（E4）
- **推論**：
  - 老師的 Node 若比較舊，某個碼位在它的 Unicode 表裡是 Cn（未指派），在終端機較新的表裡卻是格式字元，這個碼位就會原樣印出。
  - 隱形的 Mn 字元（例如 U+034F）也不在集合裡；這一點 TB2 的 look-alike 已經涵蓋大半。
- **信心**：低
- **等級**：P2
- **建議**：記錄成殘餘風險；或者把 Cn 也算進集合（E3 的 U+FFFE 就要隨之改寫）。

---

### 查過、判定屬刻意的後果（不另列 finding）

- **localhost 放寬**：hook 對 localhost 的放寬、移除 FLAG_PATTERN，spec.en.md:169 與覆寫表都明寫了。順帶一提，現在的 `challenge:analyze` 會把格式不符的 flag 檔內容整段印出（`challenge-analyze.ts:237`）；`flag:` 指向範圍外時，這會洩漏範圍外的內容。D21 拿掉這條規則，這個洩漏也跟著消失。
- **`dist` 擋住整個建置**：一個 `dist` 的說明頁資料夾或宣告，會讓 `pnpm build`、`pnpm dev` 整個拒絕，`create:*` 以狀態 2 結束（N6、N12、D3）。`.gitignore:9` 的 `dist/` 讓它通常只存在本機，所以 hook 不受影響（N8）。
- **丟出 git 提示的路徑**：GI2 轉述的 git 提示指令裡有範圍路徑，可能被貼進 shell。TB5 的句子已經涵蓋（OQ-040 已定案）。
- **Server start 的 regex**：沒有 ReDoS 的疑慮（`[^#;]*;` 的分界是確定的）；誤判與漏判列在 known limits、V4、V20。
- **`check-ignore` 不會依設定執行程式**：關掉 fsmonitor 之後，我推論 `check-ignore` 不會依 repository 設定執行任何程式（不用 pager、不跑 hook、不 gc）；`-c` 的優先序高於 `GIT_CONFIG_*`。
- **規則與檔案內容的回顯**：`core.excludesFile` 可以指向任何檔案，但只有吻合路徑的規則才會被印出，洩漏的實際意義很低。
- **R3 的暫存路徑**：可讀的殘留檔、或暫存路徑上的連結，都要等先前的 `fork:init` 留下，或有人以 `git add -f` 帶進來；拒絕是合理的。
- **A0 不檢查寫入權限**：資料夾沒有寫入權限時，失敗仍會在寫到一半時發生；D10 明寫維持 0004 T55。
- **HK3 留下的暫存資料夾**：保留整個暫存資料夾是第 1 輪 R-4 的處置；`mktemp -d` 的權限是 0700。
- **mark 與 JSON 輸出**：relayed text 的標記 `  | ` 無法從單行的 plain form 偽造；`--json` 不加標記，讀回來就是原值。
- **create-wxl 的 git**：從絕對 PATH 經 realpath 找 git，Windows 上只找 `git.exe`；這個做法本身沒有問題。

**合計：P0 0 項、P1 2 項（R-1、R-2）、P2 12 項。**
