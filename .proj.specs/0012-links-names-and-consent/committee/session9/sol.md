> 委員會第九次會議的紀錄，逐字收錄，內容沒有改動（原文沒有需要替換的本機路徑）。提問見 [`T-0094-questions.md`](../../review/T-0094-questions.md)。neon 因配額用完缺席。

行號簡寫：`Q`＝`.proj.specs/0012-links-names-and-consent/review/T-0094-questions.md`；`M`＝同資料夾的 `measure-T-0094.md`；`T`＝`.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md`；`R`＝`.proj.specs/0012-links-names-and-consent/traceability.md`。以下是唯讀檢查；我沒有重跑會建立暫存檔的量測腳本。

## TQ1～TQ8

### TQ1

- **票**：新選項 A′。採 A 的判定，但限於選中的程式是 Apple `/usr/bin/git`；GI3 的 reason 另訂為 `macOS git launcher could not use developer tools`。
- **理由**：老師不會在 git 轉接程式失敗時看到錯誤的「沒有忽略」，也不會明明找得到 `/usr/bin/git` 卻被告知「找不到 git」。代價是維護一個 macOS 特例與新固定字串。
- **證據**：`Q:7-13`、`M:129-130`、`review/measure-ask-git.sh:48-49`、`R:152-155`、`docs/adr/0011-command-path-states.md:10-13`。
- **題目有沒有錯漏**：`xcode-select: ` 的字首和結束碼尚未在真正缺少開發工具的 Mac 上量到（`Q:9`）。

### TQ2

- **票**：A。
- **理由**：略過無執行權限的第一個候選程式，可讓老師使用 `PATH` 後面正常的 git；也符合現有 create-wxl runner 的做法。非 Windows 多一項執行權限檢查，維護成本小於長期保留第四項規則差異。
- **證據**：`Q:17-20`、`R:144-148`、`create-wxl/src/git-runner.mjs:53-62`、`M:111`。
- **題目有沒有錯漏**：無。

### TQ3

- **票**：採建議，並把優先序寫明：逾時、訊號、`EPIPE` 且結束碼為 0／1 先判失敗；`EPIPE` 且結束碼為 128 時依 git 的 stderr 判 b、c 或 f；其他非 0／1 且 stderr 空白時用 `git ended with exit status <n>`。
- **理由**：老師不應因 git 已明確回答「不在 repository」卻同時發生 `EPIPE` 而被隨機拒絕；git 沒讀完輸入時也不能宣稱檢查完成。實作要多一個明確的結果判定順序，GI2、GI4 與 f 列須同步維護字串。
- **證據**：`Q:24-29`、`M:31,105-109,124-128`、`review/measure-ask-git.sh:45-47`、`R:153-157,205-207`。
- **題目有沒有錯漏**：「先看結束碼」不足以描述逾時、訊號和 `EPIPE`＋0／1 的優先序；440／20 次只有摘要，沒有逐次原始紀錄（`Q:25-28`、`M:31`）。

### TQ4

- **票**：A，並依問題所述同步修正 N43。
- **理由**：老師遇到根目錄格式壞掉的 `.git` 檔案，應得到可處理的 DM；不能被指去檢查其實沒有採用的上層規則。代價是集中維護一個依賴 git 英文訊息的特例，並明確區分檔案、資料夾及其他狀態。
- **證據**：`Q:33-38`、`M:74-84,89`、`R:153-157,433,454`、`review/measure-git-answers.md:43-69`。
- **題目有沒有錯漏**：無。

### TQ5

- **票**：採建議，精確的 `PATH` 優先。
- **理由**：老師同時帶有 `PATH`、`Path` 時，不會因物件列舉順序而偶然找不到 git。只需固定取值順序與一個回歸案例，維護代價很低。
- **證據**：`Q:40-43`、`M:141-142`、`review/measure-ask-git.sh:54-55`、`review/prototype-ask-git.mjs:6-8`。
- **題目有沒有錯漏**：「Windows 行為不變」只對一般 Windows 環境成立；若注入的環境物件同時含兩種鍵名，結果也會改變（`Q:42-43`、`create-wxl/src/git-runner.mjs:17-25`）。

### TQ6

- **票**：採建議，先換行再印 SD。
- **理由**：老師能分辨 git 的原文和工具自己的警語，不會把 SD 看成 git 建議指令的一部分。實作只需固定換行位置，並以完整 GI4 輸出斷言維護。
- **證據**：`Q:45-48`、`R:40,205,207`、`M:97-98`、`T:98,156`。
- **題目有沒有錯漏**：無。

### TQ7

- **票**：A。
- **理由**：老師要等名稱檢查和 git 檢查都完成才得到這張票的承諾；拆票不縮短後三張票的等待。兩段各自完成測試並分開審 diff，能控制單票 47 列的審查負擔，但若 git 段重做，名稱段仍須一起等待交付。
- **證據**：`Q:50-55`、`T:73-100,123`、`R:412-459`。
- **題目有沒有錯漏**：A 的「兩段 commit」宜說成兩段工作與審查；票檔允許每組一個以上的 commit，並非恰好兩個（`Q:53`、`T:123`）。

### TQ8

- **票**：A。
- **理由**：S2 的連結只在未 stage 的工作目錄，hook 驗證的是 stash 之後的 index 內容；讓這次 commit 被拒絕會無故擋住老師原本可提交的檔案。保留 S2 並新增 index 內連結的拒絕案例，實作範圍與維護成本都較小。
- **證據**：`Q:59-63`、`M:58,66`、`tests/pre-commit-sh.test.ts:2682-2710`、`R:444,365`。
- **題目有沒有錯漏**：無。

## 七個解讀

1. **同意**。指名連結本身且不把其下路徑交給 git，符合 D7；實測 git 對連結下的路徑回覆 `beyond a symbolic link`。證據：`Q:67`、`R:54`、`M:91`。
2. **同意**。不存在的 app／flag 已由既有檢查指出；沒有實際檔案可作為本次的 source file。證據：`Q:68`、`scripts/challenge-validate.ts:224-241`、`R:33,54`。
3. **同意**。可讀、可解析但缺 `number` 的宣告仍進入全樹編號檢查；D4 排除的是無法安全讀取或解析的宣告，不是缺欄位者。證據：`Q:69`、`R:51`、`scripts/challenge-numbers.ts:107-120`。
4. **同意**。D4 指現役題目；`.archive/` 的退役編號已有獨立讀取流程。證據：`Q:70`、`R:51`、`scripts/challenge-numbers.ts:156-178`。
5. **同意**。連結形式的保留名稱仍須被發現並拒絕；現有 `directoryNames` 會濾掉連結，所以實作必須改發現名稱的路徑。證據：`Q:71`、`R:51`、`scripts/challenge-validate.ts:356-380`。
6. **同意**。保留名稱須先回 NM4；其他名稱的「incomplete challenge」處理維持原順序。證據：`Q:72`、`R:50-51`、`scripts/challenge-lint-staged.ts:78-95`。
7. **同意**。create-wxl 打包的是 redirects generator 及其靜態匯入；新 `challengeName.ts` 若成為該依賴鏈的一部分，就須更新手寫清單與 fixture，`ask-git.ts` 不在該鏈上。證據：`Q:73`、`T:85`、`create-wxl/src/publish.mjs:75-77,93-106`、`create-wxl/test/publish.test.mjs:189-206`、`create-wxl/test/helpers/publish-fixture.mjs:24-33`。

## 測試計畫的反例

1. **有掛名列。** N15 要逐一驗 11 個名稱，但 G5 的具體案例只有 `logs`，其餘十個沒有可見的失敗案例（`R:426`、`T:95`）。N34 要驗 `redirects:generate` **和** `pnpm build` 遇到被忽略題目都繼續；G9 只列前者，階段 8 清單也沒列 N34（`R:445`、`T:48,99`）。N39 的「`.fsignore` 無法解析仍用內建排除規則掃描」沒有出現在 G7 或 G8 的邊界條件；「被 git 忽略的 `.fsignore`」是另一件事（`R:450`、`T:97-98`）。N43 要驗根目錄空／壞 `.git` **資料夾**位於正常上層 repository 內；G4 只明列「上層的空／壞 `.git`」和「根目錄的壞 `.git` 檔案」，不是此情境（`R:454`、`T:94`、`M:89`）。**推論**：N16、N21、N32、N33 的多個子情境也未在各組邊界逐一對上失敗斷言，單靠 Rows 欄不能證明完整覆蓋（`R:427,432,443-444`、`T:93-99`）。

2. **存在全過仍違規的實作。** **推論**：若保留名編號先做完整宣告驗證，P8a 的正常 `dist` 和 P8b 的不可讀／壞 YAML 都可照計畫通過；但一份 YAML 可解析、`number: 7` 正確而 `backend` 無效的 `dist` 會被錯誤略過，使 7 被重用，違反 D4「只取 `number`」（`R:51`、`T:82-83`、第五次決議 `committee/session5/decision-5.md:20`）。另依目前 TQ1 建議直接印 `git was not found`，測試可以通過，卻對實際存在的 `/usr/bin/git` 作出不實陳述（`Q:7-13`、`M:129-130`、`docs/adr/0011-command-path-states.md:10-13`）。**推論**：G2 若只驗獨立的 `findGit` 與 fsmonitor 案例，而未斷言 `askGit` 的實際呼叫鏈使用它們，產品仍可能以裸 `git` 啟動、執行靶場內程式或 repository 的 fsmonitor；G4 在安全 `PATH` 的真 repository 仍會過。計畫須把同一個 `askGit` 呼叫放進受污染 `PATH` 與 fsmonitor fixture 驗（`T:92,94`、`R:142-148,388`）。

3. **注入與真 git 之間仍有落差。** G5 至少有 `logs/` 的真 git 整合案例，但 G6 四種答案主要靠 runner 注入；既有兩個真正執行 `create:translation` 的 T11 案例改到 repository 裡，仍只證明一般成功／失敗輸出，未明列「真 git 忽略待建立的 brief」並確認原樣拒寫（`T:95-96`、`M:61`、`R:437-448`）。**推論**：若翻譯命令把 brief 的相對路徑或 cwd 傳錯，假的 `ignored` 回答仍可讓 G6 通過。G3 的規則歸屬是純函式測試；N16 的 linked worktree、巢狀 submodule 等 git 真正印出的 source/top/common 組合，也沒有在 G4／G5 明列逐一整合（`T:93-95`、`R:161-174,427`）。

4. **上游限定與機器依賴。** N14、N15 依賴上游 `.gitignore` 的內容與行號，N35 依賴上游四題，票檔標為只在上游執行是對的；使用 fixture 規則的 G5 案例應繼續在老師的靶場跑（`R:118,425-426,446`、`T:95,99,113`、`.gitignore:26,60`）。**推論**：G10 若硬釘上游 Windows job 的步驟文字，也該上游限定，否則老師調整自己的 workflow 會無故變紅（`T:100`、`.github/workflows/quality-gates.yml:307-353`、`committee/session5/decision-5.md:23`）。G4 的真 git 英文錯誤、`safe.directory`、全域忽略設定可能隨 git 版本或機器設定變動；這不是標上游限定就能解決，應像量測腳本隔離設定，並區分固定字串測試與真 git 語意測試（`T:94`、`M:3`、`review/measure-ask-git.sh:4-5`、`review/measure-rule-source.sh:8-12`）。

5. **Windows job 的邊界。** `path.win32` 加假的 `isFile`、`realpath` 能驗路徑規則，但量測已明說沒有 Windows 實機驗證；把同一測試搬到 Windows CI，仍不等於真的把 `git.exe`、其連結或指向靶場的資料夾放進 `PATH` 再啟動（`M:3,43`、`review/measure-find-git-win32.mjs:1-7`、`T:92,100`）。N48 的純函式也驗不到 Windows 原生 `realpathSync.native` 對大小寫、UNC、junction 的實際回傳；N14 的一般忽略案例不會補上這些，Windows 無權建立連結時還會略過部分案例（`R:148,459`、`T:100,115`）。因此 Windows job 符合第五次決議的最低要求，但不能宣稱已驗過「靶場內 `git.exe` 絕不執行」（`committee/session5/decision-5.md:30`、`R:388`）。

6. **既有斷言與刪檔的說法須限縮。** 就計畫明列的「改寫既有斷言」而言，Y2／Y32、三個 T15 案例及 `publish.test.mjs` 的 COPIES 清單有依據；S2 實測不必改。但既有 fixture、共用 harness 和 workflow 測試仍會編修或加斷言，不能說只有那幾個測試檔會動（`T:77-85,95-100`、`M:60-66`、`create-wxl/test/publish.test.mjs:189-206`）。「本票**新增的拒絕檢查**不刪老師檔案」成立；「沒有任何一列會刪除檔案」若逐字包括 P10 執行的 `prepareDist` 就不成立：它先移除 create-wxl 的 `dist/` 和 `LICENSE`，P10 現有測試還特意放一個 stale 檔來驗移除（`T:56,85`、`create-wxl/src/publish.mjs:214-221`、`create-wxl/test/publish.test.mjs:208-223`）。

## 其他

1. `source files` 定義說是「keygen's own scan」且用 `lstat`、不進連結；實際 keygen 沿用的 `scanSrcDirectory` 用 `statSync`，會跟隨連結。票檔對反方 A1 的「不改」留下錯誤的規格描述；應改詞義，或另立 keygen 行為變更（`R:33`、`scripts/challenge-utils.ts:59-106`、`scripts/challenge-keygen.ts:27,316,651`、`T:144`）。

2. G8 指定 git 檢查顯示在 `structure` 後，又要求連到 FIFO 的 flag 不被開啟；現有 `flag-length`、`flag-shape` 讀取發生在 `structure` 前。實作可先做連結預檢、稍後才放入 git 檢查結果，但計畫應寫明這個順序，並讓 FIFO 案例有獨立行程時限，避免測試卡住（`R:54,207`、`T:98`、`scripts/challenge-validate.ts:243-270,321-335`）。