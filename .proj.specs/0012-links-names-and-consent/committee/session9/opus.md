> 委員會第九次會議的紀錄，逐字收錄，內容沒有改動（原文沒有需要替換的本機路徑）。提問見 [`T-0094-questions.md`](../../review/T-0094-questions.md)。neon 因配額用完缺席。

# 委員 opus：第九次會議回覆（T-0094）

路徑縮寫：`票` = `.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md`；`trace` = `.proj.specs/0012-links-names-and-consent/traceability.md`；`量測`、`問題`、`原型` = 同一 spec 的 `review/measure-T-0094.md`、`review/T-0094-questions.md`、`review/prototype-ask-git.mjs`。我只讀檔，沒有執行 git 或測試；沒有行號支持的行為都標「推論」。

## TQ1～TQ8

### TQ1 macOS 沒有開發工具
- **票**：A，加兩個修正。(1) 這條規則必須排在 TQ3 (3) 的 `EPIPE` 之前。(2) 原因不要印 `git was not found`，另寫一句，例如 `git did not run: macOS could not use its developer tools`。
- **理由**：不改的話，沒裝 git 的 Mac 會把「沒有查」說成「沒有忽略」，老師之後才發現題目沒進版控。轉接程式很可能不讀 stdin 就以 1 結束（推論），這正好也是 TQ3 (3) 的條件；順序沒寫死，負載高時老師會隨機被拒絕。規則是因為找到了 `/usr/bin/git` 並執行它才成立的，說「找不到」與事實不符；代價只是多一個固定字串。
- **證據**：`trace:155`（結束碼 1 一律 `clear`）、`量測:130`（結束碼 1、stdout 0、`xcrun: error:`）、`原型:25`（結束碼 1 同時有 `EPIPE` 時回傳失敗）、`docs/adr/0011*`「never one that claims to know more」。
- **題目有沒有錯漏**：有。沒有寫與 TQ3 (3) 的先後；G4（`票:94`）把兩者列成分開的案例，沒有「轉接程式加 `EPIPE`」這一格。

### TQ2 沒有執行權限的 `git`
- **票**：A
- **理由**：shell 會跳過這種檔案，老師在終端機裡 `git` 是好的，卻被建立指令拒絕，很難自己查出原因。實作只多一次 `accessSync(X_OK)`，還少一個要寫進註解的差別。
- **證據**：`create-wxl/src/git-runner.mjs:57-58`、`量測:111`（`EACCES`）、`trace:144-147`。
- **題目有沒有錯漏**：無。

### TQ3 三種結束方式
- **票**：同意建議，加兩個修正：(1) 完整順序寫進表裡：逾時 → 訊號 → 啟動錯誤 → TQ1 的轉接程式 → 結束碼 0／1 同時有 `EPIPE` 算 `failed` → 其餘照結束碼。(2) 明定輸出上限（`maxBuffer`）。
- **理由**：隨機拒絕是老師最無法處理的錯誤，先看結束碼可以消除它。Node 的 `spawnSync` 預設輸出上限約 1 MiB，超過時會結束子行程（推論）；keygen 的內建排除沒有 `node_modules/`，而 `.gitignore` 有，所以題目的 `src/` 裡放了一份 `node_modules` 就可能超過，老師會看到「被訊號結束」，不是「被忽略」。
- **證據**：`量測:31`、`量測:127-128`、`原型:20`（原型自己設了 64 MiB，但規格和計畫都沒寫）、`scripts/challenge-utils.ts:10-19`、`.gitignore:4`、`trace:142`、`trace:157`。
- **題目有沒有錯漏**：有，漏了輸出上限這第四種結束方式。

### TQ4 根目錄的 `.git` 是壞掉的檔案
- **票**：A，同時改 N43（只指資料夾；壞掉的檔案 → DM）。
- **理由**：對老師來說「內容不對的 `.git` 檔案」和「指到不存在位置的 `.git` 檔案」要做的事相同：修好或移走。沒有權限與 FIFO 保留 git 的原文是對的，因為 DM 會蓋掉真正的原因。
- **證據**：`量測:76-82`、`trace:157`、`trace:433`、`trace:454`、`review/measure-git-answers.md:7`、`:52-55`。
- **題目有沒有錯漏**：小漏。`gitdir:` 後面空白的檔案，git 可能給另一句訊息（推論，沒有量）。沒對到時照印原文，仍然安全，請列為已知限制。

### TQ5 同時有 `PATH` 與 `Path`
- **票**：同意建議。
- **理由**：macOS、Linux 上 shell 用的是 `PATH`，取到 `Path` 會讓有 git 的老師得到「沒有檢查」。先找完全相同的名稱只多一行。
- **證據**：`量測:141-142`、`原型:7`、`create-wxl/src/git-runner.mjs:19-25`。
- **題目有沒有錯漏**：無。「不分大小寫地找」這個差別仍在，註解要照定案後的內容寫（`trace:146-147`）。

### TQ6 SD 的位置
- **票**：同意建議，SD 自成一行。
- **理由**：SD 的內容是「不要照上面那句做」，黏在 git 的指令後面會被當成 git 的話。relayed text 的 `  | ` 記號就是為了區分誰在說話，換行才有作用。
- **證據**：`trace:40`、`trace:205`（GI2 的最後一行）、`trace:207`（GI4 只寫 after git's text）、`量測:97-98`。
- **題目有沒有錯漏**：無。

### TQ7 要不要拆票
- **票**：A
- **理由**：兩半改同一批檔案，拆開會讓 RP0 與第 6～8 階段各跑兩次，老師拿到的時間不會提早。條件是名稱那一半的 commit 要能獨立通過全部測試，之後要改成 B 才拆得開。
- **證據**：`票:22`、`票:50`、`票:123`；列數 17＋30＝47 我核對過（`trace:412-459`）。
- **題目有沒有錯漏**：無。

### TQ8 覆寫表的 S2
- **票**：A
- **理由**：S2 stage 的是真的檔案，連結只在工作目錄，這次 commit 的內容沒有問題，擋下它是誤擋。連結在 index 裡的案例才對應 D7。
- **證據**：`tests/pre-commit-sh.test.ts:2682` 起（先 `stageChallenge`，之後才換成連結）、`scripts/pre-commit.sh:561`（驗證前先 stash，含未追蹤的檔案）、`scripts/pre-commit.sh:595`、`量測:66`、`trace:365`。
- **題目有沒有錯漏**：無。補充：被 git **忽略**的連結不會進 stash，驗證仍會看到並拒絕，與 D7 一致（推論）。

## 七個解讀

1. **同意**，但要補：`flag-length`、`flag-shape` 也不能經過連結資料夾讀 flag，見「反例」第 2 題 (a)。
2. **同意**。`scripts/challenge-validate.ts:226-241` 已經會說不存在。
3. **同意**。`trace:51` 只免除不是一般檔案、讀不到、不能解析的宣告。
4. **同意**。`scripts/challenge-numbers.ts:30-34`：退役題目不驗證，編號仍保留。
5. **同意**。要寫明：看到連結就算數，不要經過連結去找 `index.md`；今天的 `scripts/challenge-validate.ts:377` 與 `scripts/generate-redirects.ts:273` 都會跟隨連結。
6. **同意排序**，但要補「從 index 移除、資料夾還在」的情況，見「反例」第 2 題 (b)。
7. **同意**。`create-wxl/test/publish.test.mjs:191-206` 是手寫的清單，`:222` 是完全相等的比對。

## 測試計畫的反例

### 1. 只是掛名的列
有。以下各列在「Rows」欄出現，但「Boundary conditions」沒有會失敗的案例：

| 列 | 缺什麼 | 行號 |
|---|---|---|
| N43 | 主要行為是「根目錄的 `.git` 是空資料夾或 `HEAD` 壞掉，上層正常 → 用上層的規則」。G4 只列了相反的例子（壞掉的**檔案** → DM）；G5 只掛列號 | `trace:454`；`票:94-95` |
| N34 | `pnpm build` 那一半沒有單元測試，也不在「Not by a unit test」與第 8 階段的清單裡 | `trace:445`；`票:48`、`票:99`、`票:117` |
| N33 | L1 那一半只寫了測試檔名，沒有案例；「L1 的原因只列檢查名稱」也沒有斷言 | `trace:444`；`票:99` |
| N39 | 「`.fsignore` 不能解析，掃描改用內建排除繼續」沒有列在 G7、G8 | `trace:450`；`票:97-98` |
| N16、N21 (b)(d) | linked worktree、巢狀 submodule、相對的 `core.excludesFile`、「一個檔案上層、另一個自己」都沒有列出。G3 只餵純函式，不能證明 git 真的這樣印 | `trace:427`、`trace:432`；`票:93-95` |

N12 與 N13 的建置部分有明說改在第 8 階段做，不算掛名。

### 2. 測試全過卻違反規則的實作
有，依重要性排列：

- **(a) 經過連結讀 flag（違反 D7）**。實作只用 `lstat(flag)` 判斷「flag 本身是不是連結」，G8 的「linked flag 後面的 FIFO 不會被打開」會通過。但 `src` 是連結，或 `flag: sub/flag.txt` 而 `sub` 是連結時，`readFileSync` 仍會讀到靶場外的檔案（`scripts/challenge-validate.ts:235-250`）。`src/.fsignore` 在 `src` 是連結時相同（`:304-308`）。D7 是「no check reads or walks through it」（`trace:54`）。G8 只列了「app below a linked folder」（`票:98`）。**請加三個案例**：`src` 是連結而 `flag.txt` 是 FIFO；`src` 是連結而 `.fsignore` 是 FIFO；flag 在連結資料夾底下而且是 FIFO。
- **(b) 擋下移除 `dist` 的 commit（與 N8 不符，推論）**。`git rm -r --cached` 之後，`dist` 只剩工作目錄，依 N8 應該通過。但 hook 把刪除的路徑也交給驗證（`scripts/pre-commit.sh:588` 的 `ACMRD`），被忽略的資料夾仍在磁碟上，`scripts/challenge-lint-staged.ts:81` 只看資料夾在不在，於是印 NM4。P7 的「only in the working tree」與「a removed `dist`」（`票:81`）都碰不到這一格。`logs` 這類名稱會因 GI4 遇到同樣的事。請加案例並定出期望結果；我建議 index 裡已經沒有該題任何檔案時視為 `(removed)`。
- **(c) 指令沒有接上安全的啟動方式（違反 TB5）**。G2 只測 `ask-git.ts`。若指令的預設 runner 直接啟動名為 `git` 的程式，G2 與所有注入 runner 的測試都會過，連 N14 用真的 git 也會過。請對 `create:challenge`、`create:translation`、`challenge:validate` 各做一個不注入的命令列案例：靶場根目錄放會留下痕跡的 `git`，`PATH` 以它開頭，再設定會留下痕跡的 `core.fsmonitor`。
- **(d) 忘了設輸出上限**：見 TQ3。請加一個被忽略路徑輸出超過 1 MiB 的案例。
- **(e) 轉接程式加 `EPIPE`**：見 TQ1。

### 3. 假的 git 與真的 git 之間的落差
有。

- 計畫沒有標明 G5、G6、G8 哪些案例用真的 git（`票:95-98`）。請寫明至少這些要用真的：N14、N15、N16 的 linked worktree 與 submodule、N21 (a)～(d)、N28、N29、N43。
- 注入「已經分類好的答案」會跳過 NUL 欄位解析、詢問順序與來源路徑換算。GI1 的「照詢問順序」、GI4 的「前十個」（`trace:204`、`trace:207`）至少要各有一個真的 git 案例。
- `askGit(root, paths, runner?)`（`票:66`）沒有時限與環境的參數。逾時案例只能真的等十秒，或只用假的回答測，後者測不到「忽略 TERM」與「子行程還握著 pipe」。請加上可注入的時限，用假的可執行檔跑真的 `spawnSync`，如 `measure-ask-git.sh` 的 D 節。
- 轉接程式、`EPIPE`、訊號、逾時不必用真的 git，用真的子行程就夠。

### 4. 在老師的靶場無故變紅
上游內容的部分標示正確：N14、N15（真的 `.gitignore`）與 N35 只在上游執行（`票:113`）。「P1 的第二個保留名稱」與 G5 的一般案例用 fixture，應該到處執行。風險在機器：

- **沒有寫要隔離 git 設定**。老師的全域忽略檔若有 `.env`、`logs/` 或 `*.txt`，「建立成功」「`clear`」「來源是哪個檔案」的案例會變紅。請規定用真的 git 的測試都用 `tests/__helpers__/preCommitRepo.ts:113-122` 的 `isolatedEnv`（去掉 `GIT_*`、固定全域設定、不讀系統設定）。`init` 的範本資料夾也由此隔離。
- **`commandCopy` 會先變紅**：`create-translation-run.test.ts:1300` 起的 `command` 傳的是整個 `process.env`。計畫把它改成 repository（`票:96`）之後就受全域忽略檔影響，要一起換成隔離的環境。
- **暫存資料夾本身在某個 repository 裡**時，N20 與「沒有 repository」的案例會變成用上層規則。請在 fixture 設 `GIT_CEILING_DIRECTORIES`，N21 除外。
- **既有的 `challenge-validate.test.ts`** 不注入 runner，例如 `:291-296` 要求所有檢查通過，之後每個案例都會問真的 git。請給它預設的 `clear`，只有 G8 的指定案例用真的。
- **git 的版本**：訊息只在 2.54 量過（`量測:3`）。「不信任的擁有者」靠 `GIT_TEST_ASSUME_DIFFERENT_OWNER`，較舊的 git 沒有這項檢查（推論）。測試應先探測，做不出該狀態就略過並計數；FIFO、權限的案例不要寫死 git 的整句英文。
- 這些靠機器狀態的案例不必標成只在上游，隔離加探測就夠。

### 5. CI 的 Windows job 也測不到的規則
- **真的 `git.exe` 放在靶場根目錄**：N23 的 Windows 案例全是 `path.win32` 加注入（`票:92`、`量測:43`）。可以補真的：把 `process.execPath` 複製成根目錄的 `git.exe`，`PATH` 以根目錄開頭，斷言啟動的是另一個。
- **假 git 的案例**：量測用的是 bash 腳本，而規則在 Windows 只認 `git.exe`（`trace:145`）。逾時、訊號、`EPIPE`、`rev-parse` 失敗在 Windows 會整批做不出來。`票:115` 的略過清單只有連結、權限與 FIFO，**漏了這一類**。
- **逾時後能不能準時返回**：Git for Windows 的 `cmd\git.exe` 是外層程式，結束它之後子行程可能還握著 pipe（推論）。`量測:40` 只在 macOS 成立，請列為 Windows 未驗證。
- **連結、junction 進靶場的 `PATH` 項目**：沒有建立連結的權限時會略過；junction 不需要該權限（推論），可以用它補。
- UNC、`\tools`、`C:tools`、另一個磁碟、`subst` 只有注入，沒有實機。
- **G10 把 N14 的整個測試檔放上 Windows**（`票:100`）。`create-challenge-run.test.ts` 有 45 個既有案例（`量測:59`），今天的 Windows job 只跑兩個檔與 create-wxl 的測試（`.github/workflows/quality-gates.yml:349-353`），沒有證據說它們在那裡會過。建議把 N14 放進自己的小檔，或用 `-t` 只跑它。

### 6. 「會改寫既有斷言的只有……」與「不刪除檔案」
- **改寫既有斷言**：就讀到的與跑過的部分成立。Y2 兩個、Y32 三個（`tests/challenge-validate.test.ts:397`、`:824`）；T15 只有用 `dist` 的三個，不是全部（`create-translation-run.test.ts:1380`、`:1406`、`:1414`）；`publish.test.mjs:191-206`。新增 CI 步驟不會動到既有斷言，只要步驟名稱與先後不變（`create-wxl/test/upstream-config.test.mjs:151-170`）。**保留**：`fork-init.test.ts` 與 create-wxl 的測試沒有跑過（`量測:64`），所以這是推論；請在名稱那一半完成時先跑這兩組。
- **不刪除檔案**：成立。計畫新增的只有讀取與拒絕（`票:56`），沒有任何一列刪除靶場或 repository 的檔案。

## 其他

1. **票的 Files 與計畫不符**：`票:25` 仍寫要改 `tests/pre-commit-sh.test.ts` 的 S2，G9 與 TQ8 說不改。`票:22` 沒有列 `scripts/challenge-lint-staged.ts`，但解讀 6 一定要改它（`scripts/challenge-lint-staged.ts:81-87`）。
2. **N45 有一半不屬於這張票**：「not looked at by D21」要等 T-0096 的內容分析才存在（`trace:456`、`trace:68`），AC-6 卻寫「closed here」（`票:33`）。T-0096 的列是 V1–V25，沒有 N45，這一半目前沒有人負責。
3. **定案後要同步的規範不只問題檔點名的幾處**：「Which git」（TQ2、TQ5）、d 與 f 列（TQ1、TQ3、TQ4）、GI2、GI3、GI4、N19、N22、N33、N43，以及覆寫表的 S2 與 `publish.test.mjs` 兩列。N19 要加上「macOS 的轉接程式」這個輸入，否則 TQ1 沒有矩陣列可以對應。
