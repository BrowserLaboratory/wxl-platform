# T-0094 第 7 階段：審查原文

2026-12-29，`harness-reviewer` 兩位，唯讀。內容沒有改動，只把本機路徑換成 `<ROOT>`。報告在 [`security-T-0094.md`](security-T-0094.md)。

---

# 候選（範圍 efd25c3..306e3c1）

# T-0094 安全審查：候選缺陷清單（candidate pass）

## 範圍
- Worktree：`<ROOT>`
- 分支 `tickets/T-0094/names-a-challenge-cannot-have`；base = merge-base = `efd25c329fb454fd724087f03d1f6ed3c8742a92`；HEAD = `306e3c1e0a15f9017d2efffc1efbc831f5ca0633`。
- 只看已 commit 的變更。依你的說明，沒有 pending 變更，也沒有相關的未追蹤檔案。
- Git 狀態全部取自你提供的封包（`.proj.handoffs/T-0094-review/` 內的 names.diff、git-product.diff、git-tests.diff、commits.txt）。我沒有執行任何指令，只用 Read／Grep 讀檔，所以下面每一項都是讀程式碼推論出來的，沒有實際重現。
- 依方法規定，我把每一個懷疑都列出來，包括方法說要略過的 DoS、hardening、舊有問題與 spec 已承認的限制。是不是誤報，我一律不判斷，留給獨立審查者。
- 嚴重度採上游方法的 High／Medium／Low，信心用 0–1 表示。

## 候選缺陷

### C1 hook 新增一處以裸名 `git` 啟動的呼叫：Windows 會先找目前資料夾，POSIX 會走 PATH 的相對項目
- **位置**：`scripts/challenge-lint-staged.ts:88`（`paths = indexPaths(root)` 這個預設參數）、`scripts/challenge-numbers.ts:57-58`（`execFileSync('git', ['ls-files', …], { cwd: root })`）
- **類別**：command execution／untrusted search path
- **攻擊者需要**：在靶場根目錄放一個 `git.com` 或 `git.exe`（可透過 PR、複製的資料夾或封存檔）。或者教師的 PATH 本來就有 `.`、`./node_modules/.bin` 這類相對項目，而攻擊者放了 `node_modules/.bin/git`。
- **資料流**：git commit → pre-commit.sh → `challenge-lint-staged.ts` → `runLintStaged()` 取預設值 `indexPaths(root)` → 以裸名執行 `git`。Windows 的 libuv 會先在 cwd（也就是靶場根目錄）找 `.com`、`.exe`，再找 PATH。
- **影響**：靶場裡的程式在教師機器上執行（RCE）。
- **證據**：askGit 為了 TB5 特地跳過根目錄、相對項目與範圍內的 realpath，`indexPaths` 卻沒有這些保護，也沒有 `-c core.fsmonitor=false`。TB5 自己寫了「nor has the hook's new use of the first of them」；`generate-redirects --staged` 也在同一個 hook 裡，本來就有同樣的暴露。這次是新增的觸發點，而且出現得更早。
- **嚴重度**：Medium（spec 已承認；新增的暴露幅度不大）
- **信心**：0.6（Windows 上 libuv 先搜尋 cwd 這點是推論，沒有實測）
- **建議修正**：`indexPaths` 與 `readIndexPrimaryLocale` 改用 `findGit()` 找到的絕對路徑，並加上 `-c core.fsmonitor=false`。

### C2 `src/.fsignore`（以及 flag）是 FIFO 時，validate、L1 與 hook 會無限期卡住
- **位置**：`scripts/challenge-validate.ts:199-205`（`lookAtSource` 只要狀態不是 `absent` 就呼叫 `readFileSync`）；舊有的同一問題在 `:449-451`（check 7）與 `:391`（flag）
- **類別**：DoS／irregular file
- **攻擊者需要**：一個含 FIFO 的封存檔或複製的資料夾。git 存不了 FIFO，所以 PR 做不到。
- **資料流**：`stateOf` 只分辨是不是 link，FIFO 會被歸為 `'there'` → 放進 `named` → `readFileSync` 一直等寫入端。這個讀取沒有逾時，10 秒的上限只套用在 git 呼叫。
- **影響**：`challenge:validate`、`challenge:verify` 的 L1、pre-commit hook 都卡住，hook 也就沒辦法收尾還原。
- **證據**：N2／N5 只對 `dist` 測了 FIFO，這條路沒測。
- **嚴重度**：Low
- **信心**：0.85
- **建議修正**：讀檔前先確認 `lstat` 是一般檔案；不是一般檔案就讓檢查失敗。

### C3 `src` 上層的 link 沒有偵測：hook 與 L1 會穿過 link 讀到範圍外
- **位置**：`scripts/challenge-validate.ts:183-185`（只用 lstat 看 `src` 本身）、`:301`（`challenge.yaml` 是透過上層路徑做 lstat）、`scripts/challenge-utils.ts:471-505`
- **類別**：path traversal／讀取範圍外的檔案
- **攻擊者需要**：讓 `platform/challenge/<slug>`（或 `platform/challenge`）成為指向範圍外的 link，並放進 index（PR 可以 commit symlink）。
- **資料流**：`runLintStaged`／L1 不跑 `checkSourceLayout`（CLI 才跑，PL-E07 只在 CLI 擋得住）→ `validateChallenge` 穿過 link 讀宣告（這部分是舊有的）→ 新的 `lookAtSource` 走遍 `<外部>/src` 整棵樹，並讀 `<外部>/src/.fsignore` → git 回 “beyond a symbolic link”，結果是 `failed`。
- **影響**：會列出並讀取範圍外的內容（.fsignore 的內容不印出），走訪沒有時間上限；失敗訊息轉述 git 的原文，沒有點名那個 link。D7 說「before any check opens a file … none reads or walks through one」，這裡沒有做到。最後結果是失敗，所以是安全方向的失敗（fail closed）。
- **嚴重度**：Low
- **信心**：0.6
- **建議修正**：從根目錄一路 lstat 到 src（`platform`、`platform/challenge`、`platform/challenge/<slug>`），遇到 link 就點名並停止。

### C4 brief 是 link 時，GI4 不點名，check `git` 仍顯示通過
- **位置**：`scripts/challenge-validate.ts:480-482`（`existsSync` 會跟著 link）、`:487-489`（`checkBrief` 穿過 link 讀檔，這部分是舊有的）
- **類別**：check 誤判通過／讀取範圍外的檔案
- **攻擊者需要**：一個 PR 新增 `platform/<locale>/challenge/<slug>/index.md`，內容是指向範圍外的 symlink。
- **資料流**：brief 路徑本身就是 link，git 照一般路徑回答 → `clear` → 訊息是「git ignores none of its files」；同時 `checkBrief` 讀到範圍外的檔案，YAML 錯誤的 code frame 可能把那些內容印出來。
- **影響**：check 名不符實；可能把範圍外檔案的片段印到終端機。D7 的 link 清單沒有 brief，但 Vocabulary 的 source files 包含 brief。
- **嚴重度**：Low
- **信心**：0.5
- **建議修正**：brief 也用 lstat 判斷，是 link 就點名，並且不讀。

### C5 新增的 `lendsNumber` 呼叫 YAML `parse` 時沒帶 `logLevel`（D19）
- **位置**：`scripts/challenge-numbers.ts:141`
- **類別**：未跳脫的輸出／TB2
- **攻擊者需要**：`platform/challenge/dist/challenge.yaml` 含會觸發 warning 的內容，例如 unresolved tag。
- **資料流**：yaml 的 `parse()` 預設會用 process.emitWarning 或 console 自行印出 warning，內容裡的 tag 文字來自檔案。`dist` 會被 parse 兩次（`lendsNumber` 加上 `readChallengeNumber`），所以會印兩次。
- **影響**：檔案裡的文字原樣出現在終端機。spec 的「YAML calls」表寫 challenge-numbers 只有兩次 `parse`，現在是三次，E18 的搜尋也會多抓到一處。
- **嚴重度**：Low
- **信心**：0.5（yaml 會不會把 %-escape 解成控制字元、warning 會不會印出，都沒有驗證）
- **建議修正**：傳入 `{ logLevel: 'error' }`，或只 parse 一次、重用結果。

### C6 跳脫範圍比 spec 的 escape set 窄
- **位置**：`.vitepress/layout-error.ts:16-18`、`:41-47`；用到的地方包括 `plainForm`／`relayedText` 經過的 GI1、GI2、GI4（`scripts/ask-git.ts:266-267`、`:282`，以及 `challenge-validate.ts` 的 `gitCheck`）
- **類別**：終端機輸出偽裝
- **攻擊者需要**：檔名、`.gitignore` pattern 或 git stderr 裡含 Cf／Zl／Zp 字元，例如 U+202E、U+2028。
- **資料流**：目前只跳脫 C0、DEL、C1 與 lone surrogate，其他字元原樣印出。
- **影響**：在支援 bidi 的終端機上，顯示的順序會被重排。程式註解寫明要等 T-0097 才擴大範圍。
- **嚴重度**：Low
- **信心**：0.7（缺口確定存在；實際影響依終端機而定）
- **建議修正**：由 T-0097 補上，或在本票先擴大 `isControlCodePoint`。

### C7 用「某一行開頭」比對 git stderr，可以被路徑名稱偽造
- **位置**：`scripts/ask-git.ts:192`、`:205`、`:224-226`、`:230`、`:233-238`
- **類別**：check 誤判／判斷被操縱
- **攻擊者需要**：讓 git 在訊息裡未加引號地印出一個含 LF 的路徑。例如在 PR 裡 commit 一個 symlink 形式的 `.gitignore`，放在名稱含「LF + `xcrun: error: `」或「LF + `fatal: not a git repository (or any`」的資料夾裡，git 會警告 “unable to access … Too many levels of symbolic links”。
- **資料流**：`hasLine` 只要任何一行開頭符合就成立。
  - macOS 上 exit 1 加上偽造的那一行 → `not checked`。原本的 `clear` 也算通過，攻擊者沒有實際收穫。
  - root 沒有 `.git`（靶場位於外層 repo 裡）、exit 128，fatal 訊息裡帶著我們送出的路徑（例如 submodule 內的檔名）→ 被當成 row b 的 `not checked`，顯示通過，但 git 其實是失敗的。
  - `damaged`／`foreign` 的分類被偽造 → 只改變建議文字。
- **影響**：在少見的情境下，check 誤判為通過；其餘只影響訊息。
- **嚴重度**：Low
- **信心**：0.35
- **建議修正**：只比對第一行或最後一行，或要求整段 stderr 符合預期格式；row b 再用另一次 rev-parse 確認。

### C8 GI1／GI4 的 `line` 欄位沒有經過 `plainForm`
- **位置**：`scripts/ask-git.ts:266-267`
- **類別**：未跳脫的輸出
- **攻擊者需要**：讓 `-z` 輸出的欄位錯位。依目前的格式做不到。
- **影響**：完全依賴 git 只印數字這個假設。
- **嚴重度**：Low
- **信心**：0.2
- **建議修正**：驗證 `/^\d+$/`，或一樣套用 `plainForm`。

### C9 `src/` 底下的巢狀 repository：check 顯示通過，但這些檔案不會進 commit
- **位置**：`scripts/challenge-utils.ts:10-19`（`.git/` 只排除資料夾）、`:471-505`；`scripts/ask-git.ts:189`
- **類別**：check 誤判通過（完整性）
- **攻擊者需要**：封存檔或複製的資料夾裡，`src/sub/.git` 是資料夾或檔案。PR 做不到。
- **資料流**：scan 列出 `src/sub/*` → check-ignore 回 `clear`（spec 有量測）→ `git add` 只會加入 gitlink 或 embedded repo，而 keygen 照樣打包這些檔案。如果 `.git` 是檔案，它不在排除清單裡，會被 keygen 打包，內容含 `gitdir:` 的本機路徑。
- **影響**：網站上的題目和本機版本不一致，GI4 卻寫「git ignores none of its files」。spec 的已知限制有列出前半段。
- **嚴重度**：Low
- **信心**：0.7
- **建議修正**：scan 碰到含 `.git` 的資料夾時，列為需要點名的問題。

### C10 指向 src 外的 app／flag（N45）：check 顯示通過，keygen 卻打包範圍外的檔案
- **位置**：`scripts/challenge-validate.ts:194-196`、`:366-371`；`.vitepress/challenge/config.ts:83-97`（只檢查型別）
- **類別**：check 誤判通過／打包範圍外的檔案（舊有）
- **攻擊者需要**：一個 PR 把 `app` 改成 `../../../../../../<某路徑>.py`。
- **資料流**：`insideSrc` 回傳 undefined，所以不問 git；check 4 的 `existsSync` 通過；keygen 依 `resolve(srcDir, app)` 讀取並打包。
- **影響**：本機的 `pnpm dev`／`pnpm build` 會把範圍外的檔案打包進 WASM；GI4 顯示通過。spec 是刻意做此決定。
- **嚴重度**：Low
- **信心**：0.6
- **建議修正**：app／flag 不在 src 內就判失敗。

### C11 GI2 轉述 git 的 `safe.directory` 建議，而這個 `.git` 是靶場自己的
- **位置**：`scripts/ask-git.ts:230`（`foreign` 只在 root 沒有 `.git` 時成立）、`:282`
- **類別**：社交工程／信任一份惡意設定
- **攻擊者需要**：封存檔內的 `.git` 擁有者和教師不同（例如以 root 身分加 `-p` 解開）。
- **資料流**：git 的 stderr 含 `git config --global --add safe.directory '<root>'`；只加上 `  | ` 標記轉述出來，沒有 SD 那一句提醒。
- **影響**：教師照著貼上之後，之後任何一般的 git 指令都會套用惡意設定，例如 `core.fsmonitor`，造成 RCE。
- **嚴重度**：Low
- **信心**：0.35
- **建議修正**：只要 stderr 提到 safe.directory，一律附上警示：先確認這個 `.git` 的來源。

### C12 惡意 repository 設定指定的路徑，Node 會在 git 結束後再做一次 realpath，不受時間限制
- **位置**：`scripts/ask-git.ts:253-260`（對 `source`／`top`／`common` 呼叫 `realpathSync.native`）
- **類別**：DoS／網路存取（NTLM 雜湊洩漏、autofs）
- **攻擊者需要**：封存檔裡的 `.git/config` 設定 `core.excludesFile`，指向 UNC `\\host\share\x` 或 `/net/host/…`，而且那份規則確實命中我們詢問的路徑。
- **資料流**：git 讀取那個路徑（TB5 已接受，其他 git 指令也一樣會讀）→ Node 再 realpath 一次，這一步在 10 秒限制之外。
- **影響**：額外一次 SMB 或 NFS 連線，可能卡住。另外 `include.path`、`core.excludesFile` 若指向 FIFO 或 `/dev/tty`，git 會等到 10 秒被 SIGKILL。
- **嚴重度**：Low
- **信心**：0.45
- **建議修正**：只對範圍內或 top 底下的 source 做 realpath，其他情況改用字面比對。

### C13 git 呼叫之外沒有時間上限；`pointsToFolder` 會 stat 每個 link 的目標
- **位置**：`scripts/challenge-utils.ts:471-513`；`scripts/ask-git.ts:189`（stdin 一次送出所有路徑）
- **類別**：DoS／網路存取
- **攻擊者需要**：一個很大的 `src`（`node_modules` 不在 DEFAULT_EXCLUDES 裡）；或 PR commit 一個 symlink 指向 `/net/<攻擊者主機>/…`（macOS）或 UNC（Windows）。
- **資料流**：走訪本身沒有上限；`statSync(link)` 會觸發 autofs 或 SMB，讓教師的機器對外連線。keygen 本來就會 stat 每個檔案（舊有），這次是 validate 與 hook 也開始這樣做。
- **影響**：卡住；洩漏教師的 IP；Windows 上可能洩漏 NTLM 雜湊。
- **嚴重度**：Low
- **信心**：0.4
- **建議修正**：stat 之前先檢查 link 目標是不是相對路徑而且在 src 內；走訪加上總時間上限。

### C14 Windows 有些 PATH 寫法會讓「是否在範圍內」比對失效
- **位置**：`scripts/ask-git.ts:83-89`、`:120-123`
- **類別**：untrusted search path
- **攻擊者需要**：PATH 裡有 `\\?\C:\range\bin`、`\\localhost\C$\range\…`、subst 或對應的網路磁碟機（環境變數屬於受信任的範圍）。
- **資料流**：這些寫法都符合 regex；如果 realpath 正規化之後形式不同，`path.win32.relative` 會回傳絕對路徑，被當成範圍外，於是啟動範圍內的 `git.exe`。
- **嚴重度**：Low
- **信心**：0.3（spec 的已知限制列了 subst 與網路磁碟機）
- **建議修正**：比對前先把 `\\?\` 前綴和 UNC 正規化。

### C15 找到 git 和啟動 git 之間有時間差
- **位置**：`scripts/ask-git.ts:88-89`、`:163`
- **類別**：TOCTOU
- **攻擊者需要**：一個同時執行、而且對範圍外有寫入權的程序。這超出威脅模型。
- **資料流**：檢查的是 realpath，啟動用的卻是還沒解析過的 `program` 路徑。
- **嚴重度**：Low
- **信心**：0.1
- **建議修正**：直接啟動 realpath 解析後的路徑。

### C16 hook 與 validate 輸出 slug 時沒有跳脫
- **位置**：`scripts/challenge-lint-staged.ts:101`、`:165`、`:175`；`scripts/challenge-validate.ts:527`
- **類別**：終端機輸出偽裝
- **攻擊者需要**：PR 裡有資料夾名稱含 ESC／CR／LF，例如 `platform/challenge/<ESC…>/x`。
- **資料流**：`deriveSlugs` 或目錄名稱原樣放進 `` `[pre-commit] ⊘ ${slug} (removed)` `` 這類輸出。本票的 `isInIndex` 與新的 T 清單改變了哪些 slug 會走到這些輸出行。
- **影響**：可以偽造一行看起來像 `[pre-commit] ✓` 的輸出。這幾行都是舊有的；是否屬於 T-0097 的 Exits 清單，我無法確定。
- **嚴重度**：Low
- **信心**：0.7
- **建議修正**：改用 `plainForm(slug)`。

### C17 pre-commit 第二份清單只涵蓋 `platform/challenge/`
- **位置**：`scripts/pre-commit.sh:589-590`
- **類別**：驗證缺口
- **影響**：brief 變成 link（T）時不會被驗證（0007 H24 有意如此）。generator 讀的是 index 裡的 link 文字；之後 `pnpm build` 的 PL-E07 應該會擋下。實際影響很小。
- **嚴重度**：Low
- **信心**：0.3

### C18 `indexPaths` 使用 execFileSync 預設的 1 MiB maxBuffer
- **位置**：`scripts/challenge-numbers.ts:58`
- **類別**：可用性
- **攻擊者需要**：一個 PR 在 `platform/` 底下加入大量檔案。
- **資料流**：ENOBUFS → runLintStaged 拋出例外 → 印出 stack，commit 被拒。這在 `--staged` 是舊有的，現在在 hook 裡更早發生。
- **嚴重度**：Low
- **信心**：0.6
- **建議修正**：和 askGit 一樣設 64 MiB 上限並加上逾時。

### C19 `app`／`flag` 裡的 NUL 會把 git 的 stdin 切成多個路徑
- **位置**：`scripts/challenge-validate.ts:194-199`（遇到 NUL 時 `lstat` 拋出 ERR_INVALID_ARG_VALUE，被歸為 `'unknown'`，仍放進 `named`）、`scripts/ask-git.ts:189`
- **類別**：參數注入（git stdin）
- **影響**：git 會被額外詢問一個攻擊者指定、相對於根目錄的路徑。這只會多出失敗；app check 本來就會失敗，沒有讓 check 誤判通過的效果。
- **嚴重度**：Low
- **信心**：0.4
- **建議修正**：含 NUL 的 ref 直接拒絕；送出前過濾掉含 NUL 的路徑。

### C20 keygen 與新 scan 對 POSIX 上含反斜線的檔名處理不一致
- **位置**：`scripts/challenge-utils.ts:85`（keygen 用 `split(/[\\/]/)`）對照 `:486`（新 scan 用 `prefix + name`）
- **類別**：check 誤判（完整性）
- **攻擊者需要**：檔名含 `\`，再加上特定的 `.fsignore` 規則。
- **影響**：兩邊判定排除的結果可能不同。我推估 DEFAULT_EXCLUDES 只會讓新 scan 問得比較多（安全方向）；`.fsignore` 規則有沒有反方向的情況，我沒有查 `fsignore.ts`。
- **嚴重度**：Low
- **信心**：0.25

## 檢查過的內容
- 封包的三份 diff（names、git-product，git-tests 只看結構與 ask-git 相關標題）與 commits.txt。
- 原始檔：`scripts/ask-git.ts`（全檔）、`scripts/challenge-validate.ts`（150–560 行）、`scripts/challenge-utils.ts`、`scripts/challenge-lint-staged.ts`、`scripts/challenge-numbers.ts`（50–170 行）、`scripts/pre-commit.sh`（96–155、440–620 行）、`scripts/challenge-verify.ts` 的 L1、`.vitepress/layout-error.ts`、`.vitepress/source-layout.ts` 的 link 處理、`.vitepress/challenge/config.ts` 的 app／flag 型別檢查、keygen 的 `.fsignore` 讀取與 scan、package.json 的 scripts。
- 文件：SKILL.md、upstream-security-review.md、review.md、ADR-0005、ADR-0011，以及 traceability 的 Vocabulary、D1–D27、R1–R21、「Asking git」、Canonical strings（NM／GI）、「YAML calls」、Trust boundaries 與 Area N。
- 推論為沒有問題、未列為候選的部分：
  - check-ignore 與 rev-parse 不執行 pager（stdout 不是 tty）、hooks、filter／textconv、credential、alias，也不讀 `.gitattributes`。
  - `-c core.fsmonitor=false` 的優先權高於 repository 設定與 `GIT_CONFIG_COUNT`。
  - 在 `LC_ALL=C` 下 `LANGUAGE` 會被忽略。
  - relayed text 對 CR 與 ESC 都有跳脫。
  - 保留名稱 `dist` 的 link 在 challengeFolderNames 與 reservedNames 裡不會被讀取。
  - `lendsNumber` 會用 lstat 排除 link 與 FIFO。
  - hook 第二份清單以 NUL 分隔，沒有注入問題。

## 沒有檢查的內容
- 沒有執行或重現任何東西。libuv 在 Windows 的搜尋順序、yaml 的 warning 行為、git 2.54 在各種錯誤情況下的訊息，都是推論。
- 沒有查 `fsignore.ts` 的解析細節，也沒有查 `challenge-analyze.ts` 在 hook 第二步是否穿過 link 讀檔（不在本票 diff 內）。
- 沒有細看 `generate-redirects.ts` 全檔與 `readIndexPrimaryLocale`。
- 除了 ask-git 相關標題，沒有逐一審查測試檔。測試依方法不列為缺陷。
- 沒有做相依套件掃描。
- 跨票的串連分析屬於 epic 結案步驟，不在本次範圍。
- 依 ADR-0005：本票沒有碰到題目本身的 `src/` 應用程式，所以沒有「刻意設計的弱點」需要排除。

---

# 獨立檢查（到 c3fd447）

# T-0094 安全審查：獨立的第二輪（誤報篩選與 round 2 複查）

## 範圍
- Worktree：`<ROOT>`
- Base `efd25c329fb454fd724087f03d1f6ed3c8742a92`，HEAD `c3fd447ad3018d09ebf6395915476913018fc3ca`。依你的說明沒有 pending 變更。Git 狀態取自封包，我自己沒有執行 Git。
- 讀過的材料：
  - `.proj.handoffs/T-0094-review/security-candidates.md` 與 `round2.diff`。
  - `scripts/ask-git.ts` 全檔。
  - `scripts/challenge-validate.ts` 1–600 行、`scripts/challenge-lint-staged.ts` 全檔、`scripts/challenge-utils.ts` 1–165 行、`scripts/challenge-numbers.ts` 14–183 行。
  - `scripts/pre-commit.sh` 570–614 行、`.vitepress/layout-error.ts`、`.vitepress/primary-locale.ts` 的 git 呼叫。
  - keygen 讀 app 與 flag 的程式（`scripts/challenge-keygen.ts:628-666`），以及 `.vitepress/challenge/config.ts` 的型別檢查。
  - 方法與政策文件：SKILL.md、upstream 方法、review.md。
  - traceability 的 Vocabulary、D1–D27、「Asking git」及其 Known limits、YAML calls、Exits、Overridden contracts、Trust boundaries。
  - 票 T-0094 與 T-0097。
- 每一項都是讀程式碼推論出來的，沒有重現。下文的「信心」是我對該項判定的信心。要列進報告，看的是缺陷本身的嚴重度與信心。

## 第一部分：C1–C20 的判定

| # | 判定 | 修正後嚴重度 | 信心 |
|---|---|---|---|
| C1 | 成立，但 spec 已接受；而且是既有的暴露 | Low（本票）；放在 Windows 整體看是 Medium | 0.85 |
| C2 | 成立，屬於既有行為，票的狀態表也已接受；依方法屬 DoS，排除 | Low | 0.85 |
| C3 | 成立，仍未處理；結果偏向失敗（fail closed） | Low | 0.6 |
| C4 | 成立，spec 已接受 | Low | 0.75 |
| C5 | 已修正 | — | 0.9 |
| C6 | 成立，票已明訂交給 T-0097 | Low | 0.9 |
| C7 | 範圍已縮小，剩下的部分 spec 已接受 | Low | 0.7 |
| C8 | 誤報 | — | 0.85 |
| C9 | 成立，spec 已接受；`.git` 檔被打包是既有行為 | Low | 0.75 |
| C10 | 成立，比本票更早就存在，spec 已接受 | Low（本票） | 0.8 |
| C11 | 誤報（不是本票新增的暴露） | Low | 0.7 |
| C12 | 誤報（DoS，加上 TB5） | Low | 0.75 |
| C13 | 部分成立，和 keygen 現有行為相同 | Low | 0.6 |
| C14 | 誤報（環境變數屬於受信任的輸入，而且列在已知限制） | — | 0.85 |
| C15 | 誤報（超出威脅模型） | — | 0.9 |
| C16 | 成立，比本票更早就存在，交給 T-0097；依方法屬 log spoofing，排除 | Low | 0.85 |
| C17 | 成立，spec 已接受 | Low | 0.8 |
| C18 | 已修正 | — | 0.9 |
| C19 | 已修正 | — | 0.85 |
| C20 | 已修正 | — | 0.8 |

### 各項理由

**C1：hook 新增的 bare-name `git`，以及 Windows 會先找 cwd**
- `indexPaths` 和 round 2 新增的 `indexLinks` 都是 `execFileSync('git', …)`，沒有加 `core.fsmonitor=false`（`scripts/challenge-numbers.ts:61`、`:70`）。
- 但同一個行程在 base 就已經這樣呼叫 git：`runLintStaged` 會先執行 `readIndexPrimaryLocale`（`scripts/challenge-lint-staged.ts:115`，對應 `.vitepress/primary-locale.ts:77`、`:84`）。另外，hook 每次 commit 都會執行 `generate-redirects.ts --staged`（`scripts/pre-commit.sh:607`），它用的也是同一個 `indexPaths`。
- 所以 cwd 裡的 `git.exe` 在 base 就會被啟動，本票沒有讓暴露變大。
- spec 有明文接受：
  - TB5（`traceability.md:399`）："The older calls, in the generator's `--staged` and in reading the index's `range.json`, have neither protection, nor has the hook's new use of the first of them, …, nor the one beside it, which asks the index for links when a staged path is a challenge's own folder"。
  - TB1（`:395`）："on Windows, a program in the range's root with the name of one that a script starts by its bare name (`pnpm`, and git in the calls older than this epic), which may be found there first"。
- fsmonitor 那一面：能改 `.git/config` 的人，`git commit` 本身就會跑 fsmonitor 和 hooks。
- 「libuv 會先找 cwd」這點我沒有實測，信心約 0.65；但它不影響「不是本票新增」這個結論。

**C2：FIFO 讓讀取卡住**
- `lookAtSource` 只要狀態不是 `absent`，就讀 `.fsignore`（`scripts/challenge-validate.ts:201`、`:205-207`）。`stateOf` 會把 FIFO 歸為 `there`（`:161-168`）。
- 票的 ADR-0011 表（`T-0094-names-a-challenge-cannot-have.md:122-123`）把 `src/.fsignore` 與 flag 都寫成 "a FIFO still waits, as today"。
- 依方法屬 DoS，排除。

**C3：`src` 上層的 link**
- `linkedFolders` 與 `isDeclarationLinked` 只用 lstat 看最後一段（`scripts/challenge-validate.ts:237-250`）。
- 所以 `platform/challenge`、`platform/<L>/challenge` 或 `platform` 是 link 時，L1 與 hook 都沒有 layout check：
  - 宣告會穿過 link 讀到範圍外（既有行為）；
  - `lookAtSource` 會走訪 link 背後的 `src` 並讀 `.fsignore`（`:207`、`:212`，這部分是新的）。
- git 會因為路徑「beyond a symbolic link」以 128 結束，結果是 `failed`，偏向失敗。
- 但沒有 git 時，答案是 `not checked`，整個 L1 會穿過 link 全部通過。
- D7 的 link 清單沒有列出上層資料夾，所以不算違反 D7，屬於 spec 沒有涵蓋的範圍。
- 我另外看到一點：hook 裡如果把整個 `platform/challenge` 換成一個 link：
  - 底下的路徑都是 D，`isInIndex` 為假（`scripts/challenge-lint-staged.ts:90-94`），每一題都印 `(removed)`；
  - `folderSlug` 只認三段或四段的路徑（`:59-64`），所以這個 link 不會被點名；
  - commit 會成立。這是老師自己造成的情況，Low。

**C4：brief 本身是 link**
- D7（`traceability.md:54`）："A brief's `index.md` that is itself a link is not among them (0007 H24; the layout check stops it)"。
- 不過 L1 與 hook 沒有 layout check，所以 `existsSync` 與 `checkBrief` 仍會穿過 link 讀檔（`scripts/challenge-validate.ts:505-507`、`:516-517`），這部分是既有行為。

**C5（已修正）**
- `lentNumber` 現在帶 `{ logLevel: 'error' }`（`scripts/challenge-numbers.ts:153`）。
- 保留名稱只 parse 一次，不再呼叫 `readChallengeNumber`（`:169`）。

**C6：跳脫範圍比 spec 窄**
- 目前的範圍見 `.vitepress/layout-error.ts:16-18`、`:40-48`。
- 票 T-0094 的 Files 第 23 行："the plain form and relayed text are added here **with today's escape set** …; T-0097 widens the set"。
- 依方法屬 log spoofing，排除。

**C7：比對 git 訊息的行首**
- round 2 後，`saysNoRepository` 要求 exit 128（`scripts/ask-git.ts:228`），`damaged` 要求 128（`:234`），row g 要求 exit 1 而且 stdout 為空（`:245-246`）。
- 剩下的情況已列在 Known limits（`traceability.md:181`）："git's words are looked for at the start of any line, so a name with a line feed in it could imitate them"。
- 我推演了一條可利用的路徑：
  - 要讓 check 誤判通過，git 必須以 128 結束，訊息裡帶著攻擊者的名稱，而且根目錄沒有 `.git`。
  - 可是 `--stdin` 是逐一處理路徑的，第一個出錯的路徑通常是 `platform/challenge/<slug>/challenge.yaml`。slug 帶 LF 時，`name` 檢查就先失敗了。
  - 走 submodule 那條路時，根目錄有 `.git`，結果是 DM（failed）。
  - 所以實際上做不到「誤判通過」。

**C8：誤報**
- `recordsOf` 現在要求結尾是 NUL，而且欄位數是 4 的倍數（`scripts/ask-git.ts:251-261`）。
- git 的 `-z -v` 輸出裡，source、pattern 都以 `%s` 印出，不可能含 NUL；line 是十進位整數。欄位不會錯位。

**C9：`src/` 底下的巢狀 repository**
- Known limits（`traceability.md:181`）："a repository inside `src/` that is not in the index is `clear`, though only a gitlink would be committed (measured)"。
- `.git` 是檔案時，DEFAULT_EXCLUDES 的 `.git/` 只排除資料夾（`scripts/challenge-utils.ts:17`），所以 keygen 會打包它。這是 keygen 既有的行為，不在本票的 diff 裡。

**C10：app 或 flag 指向 `src` 外**
- Vocabulary 的 source files（`traceability.md:33`）："An `app` or `flag` that points outside `src/` is not one of them and is not read by the new checks"，見 N45。
- `insideSrc` 回傳 undefined（`scripts/challenge-validate.ts:225-229`）。
- keygen 會用 `resolve(srcDir, appRef/flagRef)` 讀檔（`scripts/challenge-keygen.ts:635-640`、`:661-666`），config 只檢查型別（`.vitepress/challenge/config.ts:83-97`），這些都是既有行為。
- 建議記到 epic 結案的串連分析：一個 PR 的 `flag` 指到 CI 機器上的檔案時，CI 建置會把它打包進公開的 WASM。這個路徑比本票更早就存在。

**C11：GI2 轉述 `safe.directory` 建議**
- 範圍自己的 `.git` 擁有者和老師不同時，建議文字本來就是 git 對任何指令都會印的，本票只是轉述（`scripts/ask-git.ts:238`）。
- TB5："what else git does with a repository's configuration is the same as for any git command there"。
- 不是新的暴露。

**C12：realpath 不受時間限制**
- `ignoredPath` 的 realpath（`scripts/ask-git.ts:263-271`）只碰 git 剛剛已經讀過的路徑。
- 屬於 DoS 或網路存取的放大，依方法排除。

**C13：stat 每個 link 的目標**
- `pointsToFolder` 會跟著 link 做 stat（`scripts/challenge-utils.ts:143`、`:158-164`），這在 validate、L1、hook 是新的。
- 但 keygen 的 `scanSrcDirectory` 本來就對每一項做 `statSync`（`:77`），`pnpm dev` 與 `pnpm build` 都會跑到，所以暴露和既有的相同。
- Windows 上 UNC 目標導致 NTLM 外洩，需要 symlink 已被實際建立出來（開發者模式加上 `core.symlinks`），屬推測。

**C14：誤報**
- PATH 屬於受信任的環境（方法的 precedent 3）。
- Known limits 列有 "`subst`, mapped network drives … may not compare equal"（`traceability.md:181`）。

**C15：誤報**
- 需要一個同時執行、對範圍外有寫入權的程序。

**C16：slug 輸出沒有跳脫**
- 未跳脫的輸出在 `scripts/challenge-lint-staged.ts:123`、`:192`、`:202`，以及 `scripts/challenge-validate.ts:555`，都是既有的行。
- Exits 的 X8（`traceability.md:327`）把 slug 歸給 T-0097。
- round 2 讓連結資料夾的 slug 也會走到這幾行，類別不變。

**C17：第二份清單只涵蓋 `platform/challenge/`**
- Overridden contracts（`traceability.md:375`）："one under `platform/challenge/` is; one of a brief is not (H24 stands)"。
- 另見下面的 N3：這個限制在 round 2 有一個新的副作用。

**C18（已修正）**：maxBuffer 已改為 64 MiB（`scripts/challenge-numbers.ts:61`、`:70`）。

**C19（已修正）**：含 NUL 的 ref 會被當成在 src 外，不送給 git（`scripts/challenge-validate.ts:228`）。

**C20（已修正）**：比對前把 `\` 換成 `/`（`scripts/challenge-utils.ts:137`、`:147`），和 keygen 的 `split(/[\\/]/)`（`:85`）一致。送給 git 的仍是原始名稱，這是正確的。

## 第二部分：round 2 與 ask-git.ts 的新懷疑

### N1　hook 對新加入的 link 資料夾用 `existsSync`，會跟著 link 走
- 位置：`scripts/challenge-lint-staged.ts:118`、`:127`
- 類別：跟著 link 碰到網路路徑
- 嚴重度與信心：Low，0.35
- 攻擊者需要：老師 stage 並 commit 一個 `platform/challenge/<x>` 的 link，目標是 `\\host\share` 或 `/net/host/…`，例如來自別人給的資料夾。Windows 上還要 symlink 被實際建立出來。
- 資料流：
  - round 2 把 `linkFolders` 的 slug 放進迴圈；
  - `existsSync(slugDir)` 會 stat 目標；
  - `isDeclarationLinked` 雖然用 lstat，但它排在 `&&` 的後面。
  - 在 round 2 之前，`deriveSlugs` 對單獨新增的 link 資料夾不會產生 slug，所以這一步是新的。
- 影響：
  - 對外連線：Windows 上可能送出 NTLM 認證，macOS 會觸發 autofs 掛載。
  - FIFO 不會造成卡住，因為 stat 不會開檔。
  - D7 寫的是 "no check reads or walks through"，stat 不算讀取或走訪，所以不算違反字面要求。
- 修正：改用 `stateOf(slugDir) === 'there'`（lstat），或把 `isDeclarationLinked` 的判斷移到 `existsSync` 前面。

### N2　`core.symlinks=false` 時，`src` 底下的 link 與 `challenge.yaml` 的 link 看不見
- 位置：`scripts/challenge-lint-staged.ts:139-144`（只補資料夾）、`scripts/challenge-utils.ts:141-150`、`scripts/challenge-validate.ts:161-168`
- 類別：check 誤判通過（完整性）
- 嚴重度與信心：Low，0.55
- 攻擊者需要：沒有外部攻擊者，是老師在 Windows 上自己 commit。index 裡本來就有一個 mode 120000 的 link，例如從 PR 合併進來的。老師改了那個小檔案（也就是 link 的目標文字）之後 `git add`。依 git 文件，這時 mode 會保留 120000。
- 資料流：
  - 狀態是 M，被 ACMRD 選中，hook 驗證這一題；
  - 掃描用 lstat 看到的是一般檔案，所以不會被當成 link 點名；
  - git 回答 `clear`，check 通過。
- 影響：
  - 同一個 commit 在 Linux 上會被擋，在 Windows 上會通過。
  - CI 在 Linux 上 checkout 時會建立真的 link，keygen 跟著 link 打包範圍外的內容。
  - TQ11 只把 index 判斷補在「題目自己的資料夾」。
  - `challenge.yaml` 的情況多半會因為 YAML 不是 mapping 而失敗，結果偏向失敗。
- 修正：對 staged 路徑中、index 裡是 120000 的每一個 `platform/challenge/<slug>/…`，也用 `indexLinks` 的結果點名。

### N3　說明頁的資料夾經由 type change（T）變成 link，hook 看不到
- 位置：`scripts/pre-commit.sh:588-590`、`scripts/challenge-lint-staged.ts:71-76`
- 類別：check 誤判通過
- 嚴重度與信心：Low，0.5
- 攻擊者需要：同樣沒有外部攻擊者。`platform/<L>/challenge/<slug>` 先以一般檔案進到 index，`folderSlug` 認得這個位置，但它不是 link，所以 commit 會成立。之後把它換成指向資料夾的 link 再 commit。
- 資料流：
  - 一般檔案變成 link，git 報告的狀態是 T；
  - T 只對 `platform/challenge/` 列出；
  - locale tree 的這個路徑不在清單裡，`stagedLinkFolders` 根本拿不到它，hook 不會驗證；
  - 已有 link 改目標是 M，有被涵蓋。
- 影響：TQ11 想擋的「連結形式的說明頁資料夾」可以進到 commit，`pnpm build` 的 PL-E07 之後應該會擋下。
- 修正：第二份清單也對各 locale tree 列出 T；或者只把位置是 `platform/<L>/challenge/<slug>` 的 T 交給 `stagedLinkFolders`。這樣做會不會和 H24 衝突，需要另外確認。

### N4　`check-ignore` 把輸入當成 pathspec，名稱含 glob 字元時可能誤答 `clear`
- 位置：`scripts/ask-git.ts:190`
- 類別：check 誤判通過（完整性）
- 嚴重度與信心：Low，0.4（依我記得的 git 原始碼推論，沒有實測）
- 攻擊者需要：`src/` 裡有一個未追蹤、而且被忽略的檔案，名稱含 `*`、`?`、`[`，或在 POSIX 上含 `\`；同時這個名稱當成 glob 時，會吻合 index 裡某個已追蹤的路徑。例如 `.gitignore` 有 `*.log`，`app.log` 已用 `add -f` 加入，另外有一個名叫 `*.log` 的檔案。
- 資料流：
  - `check-ignore` 用 `find_pathspecs_matching_against_index` 標記 `seen`；
  - 這一步是 glob 比對，被標記的 pathspec 會被當成「已追蹤、不算忽略」而略過；
  - 結果是 exit 1，也就是 `clear`。
- 影響：GI4 寫「git ignores none of its files」，但那個檔案不會進 commit。沒有機密性方面的影響。
- 修正：呼叫時加上 `--literal-pathspecs`（例如 `git --literal-pathspecs -c core.fsmonitor=false check-ignore …`），或在傳給 git 的 env 加上 `GIT_LITERAL_PATHSPECS=1`。

### N5　partial clone 加上 skip-worktree 的 `.gitignore`，可能讓 `check-ignore` 去 lazy fetch
- 位置：`scripts/ask-git.ts:163-173`
- 類別：依 repository 設定執行指令
- 嚴重度與信心：Low，0.2（推測）
- 攻擊者需要：一個封存檔裡的 `.git/config` 設好 promisor remote 與 transport 相關設定，並且有一個 skip-worktree 的 `.gitignore`，它的 blob 不在本機。
- 資料流：
  - git 讀 skip-worktree 的 ignore 檔時，會從 index 讀 blob；
  - blob 不在本機時會觸發 lazy fetch，這次 fetch 會套用 repository 的設定。
- 影響：`core.fsmonitor=false` 擋不住這一條。但 TB5 已接受 "what else git does with a repository's configuration is the same as for any git command there"，而且同一個 repository 的 `git status` 本來就會跑 fsmonitor。
- 修正（hardening）：在傳給 git 的 env 加上 `GIT_NO_LAZY_FETCH=1`。

### ask-git.ts 整體複查：沒有發現問題的部分
- 啟動方式：spawn 不經 shell，路徑以 NUL 分隔、從 stdin 送入，沒有參數注入。所有路徑都以 `platform/` 開頭，不會觸發 `:` 開頭的 pathspec magic。
- round 2 的判斷順序：
  - EPIPE 優先；
  - exit 1 才算 `clear`；
  - exit 0 而輸出不完整時算 `failed`；
  - `!` pattern 的過濾正確：`\!x` 不會被誤濾，因為 git 輸出的 pattern 字串保留反斜線。
- `-z` 的輸出不會被路徑裡的 LF 影響。`ls-files -s -z` 取第一個 TAB 之後的部分當路徑，做法正確。staged 路徑與 index 路徑來源相同，可以直接比對。
- 外來文字都經過 `plainForm` 或 `relayedText`，CR、ESC、C1 都有跳脫。`ignoredText` 的 `line` 只會是數字（見 C8）。

## 可以列進報告的項目
依方法的門檻（HIGH 或 MEDIUM，而且信心至少 0.8）：**沒有任何一項**。
- C1 放在 Windows 整體看是 Medium，但 spec 的 TB1、TB5 明文接受，而且 base 在同一個 hook 行程就已經以 bare name 啟動 git（`.vitepress/primary-locale.ts:77`、`scripts/pre-commit.sh:607`），不是本票新增的缺陷。
- 其餘都是 Low、已修正、誤報，或已被 spec、票接受。

建議記到 epic 結案的串連分析（不阻擋本票）：
- C10：外部 PR 經由 app 或 flag 讓 CI 打包範圍外的檔案。
- C1：Windows 以 bare name 啟動程式。
- N2、N3：link 檢查在 Windows 與 type change 上的缺口。

## 沒有檢查的內容
- 沒有執行或重現任何東西。以下都是推論：libuv 在 Windows 的搜尋順序、git 2.54 的 pathspec 與 `seen` 行為、lazy fetch、`core.symlinks=false` 時保留 mode 的行為。
- `create-challenge.ts` 與 `create-translation.ts` 問 git 的完整流程：round 2 只改了它們的檔頭說明，我沒有重讀。
- `generate-redirects.ts` 全檔、`challenge-keygen.ts` 全檔、`fsignore.ts`、`source-layout.ts`（PL-E07 實際擋哪些 link）、`challenge-analyze.ts`。
- 測試檔：依方法不列為缺陷，只看了結構。
- create-wxl（round 2 只改註解與一個測試）、CI workflow 的實際權限、相依套件掃描、Windows 上 DLL 搜尋順序之類的系統層面問題。
- 依 ADR-0005：本票沒有碰到題目本身的 `src/` 應用程式，所以沒有「刻意設計的弱點」需要排除。
