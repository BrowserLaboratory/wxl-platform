> 委員會第九次會議的紀錄，逐字收錄，內容沒有改動（原文沒有需要替換的本機路徑）。提問見 [`T-0094-questions.md`](../../review/T-0094-questions.md)。neon 因配額用完缺席。

# 委員 astra

**測試計畫應補正後再進實作。** 最明確的缺口是：hook 對檔案型別變更 `T` 不執行驗證，以及 N39 的解析失敗後掃描行為尚未寫成具體測試。

以下均為唯讀審查；沒有執行量測或測試。「可能全過」指依計畫明列的案例與斷言所作的推論，不代表已驗證尚未寫出的測試。

引文簡稱：

| 簡稱 | 檔案 |
|---|---|
| Q | `.proj.specs/0012-links-names-and-consent/review/T-0094-questions.md` |
| T | `.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md` |
| M | `.proj.specs/0012-links-names-and-consent/review/measure-T-0094.md` |
| X | `.proj.specs/0012-links-names-and-consent/traceability.md` |

## TQ1～TQ8

### TQ1：macOS 的 git 轉接程式失敗

- **票**：新選項 **A′**：採 A 的辨識條件，限 macOS；回傳 `not checked`，原因另訂為 `macOS's developer-tools launcher could not start git`。
- **理由**：老師不應在 git 根本沒有完成查詢時，看到「沒有忽略任何檔案」；但 `/usr/bin/git` 確實存在，也不宜說 `git was not found`。增加一個原因字串與集中判斷分支，維護代價小，也避免把設定錯誤說成「沒有安裝」。
- **證據**：Q:7–13；M:129–134；X:152–157；`docs/adr/0011-cannot-tell-means-refuse.md:10–13`。
- **題目有沒有錯漏**：有；實測證明的是指定的開發工具路徑不可用，不能當成真正未安裝開發工具的實機驗證，`xcode-select:` 分支仍須標明證據限制。

### TQ2：第一個 git 沒有執行權限

- **票**：**A**。
- **理由**：老師的 PATH 前面有不可執行的同名檔案時，應繼續找後面的可用 git，避免不必要的拒絕。沿用既有 runner 的檔案與執行權限檢查，新增成本低，也少維護一項刻意不同的行為。
- **證據**：Q:15–20；`create-wxl/src/git-runner.mjs:53–62`；X:144–148；M:111–112。
- **題目有沒有錯漏**：有；應寫明「沒有執行權限而略過」與「已選中但啟動失敗」不同，後者仍走 `failed`，不能一律繼續找下一個。

### TQ3：EPIPE、空白 stderr 與結束碼

- **票**：**建議案，加限定**：只有 `EPIPE` 與明確的非成功結束碼並存時，容許依該結束碼分類；逾時、訊號與其他啟動／傳輸錯誤仍保留各自優先處置。
- **理由**：這能消除老師因管線時機而隨機被拒絕的情況，又不會把不完整的成功答案當成可信結果。集中定義錯誤優先序及空白 stderr 的固定文字，比散落在 GI2、GI4 各自補救容易維護。
- **證據**：Q:24–29；M:31、124–128；X:153–157、205–207；`review/prototype-ask-git.mjs:22–35`，此處 `review/` 為 Q 所在資料夾。
- **題目有沒有錯漏**：有；「先看結束碼」太寬，必須避免被實作成忽略所有同時存在的錯誤，且應明定套用於哪一次 git 呼叫。

### TQ4：壞掉的 `.git` 檔案

- **票**：**A**，同步修正 N43，區分資料夾與檔案。
- **理由**：老師看到根目錄有 `.git`，需要知道 git 無法使用它；`invalid gitfile format` 應得到一致的 DM。保留權限錯誤與 FIFO 的原文，既提供具體原因，也避免擴張英文訊息比對清單。
- **證據**：Q:33–38；M:74–89；X:157、433、454；`.proj.specs/0012-links-names-and-consent/review/measure-git-answers.md:7、43–55`。
- **題目有沒有錯漏**：有；N22 的期望文字也須同步限定，不能仍概括寫成根目錄所有異常 `.git` 都印 DM。

### TQ5：PATH 與 Path 同時存在

- **票**：**採建議**：先取精確名稱 `PATH`，不存在才找其他大小寫。
- **理由**：老師明確設定的 PATH 不應因環境物件的插入順序而失效。實作只增加明確優先序，但測試應涵蓋兩種插入順序，避免修正只對範例有效。
- **證據**：Q:40–43；M:141–142；`.proj.specs/0012-links-names-and-consent/review/prototype-ask-git.mjs:7–8`；`create-wxl/src/git-runner.mjs:19–24`。
- **題目有沒有錯漏**：有；必須區分「不存在」與「存在但為空字串」，精確 `PATH=''` 不應退回 `Path`。

### TQ6：GI4 的 SD 換行

- **票**：**採建議**。
- **理由**：老師應能分辨 git 的原文與工具自己的處置建議，尤其兩者對 `safe.directory` 的方向不同。固定換行並比對完整輸出即可，實作與維護成本很低。
- **證據**：Q:45–48；X:40、205–207；T:98；M:97–98。
- **題目有沒有錯漏**：無。

### TQ7：是否拆票

- **票**：**A**；解讀為兩段實作與審查，各段可有多個 commit。
- **理由**：兩部分共用入口，後續三票也需要完整結果，現在拆票增加交付與整合成本，未直接解決漏測。維持一票的前提是兩段各有可核對的覆蓋證據，git 部分尤其不能只靠列號宣告完成。
- **證據**：Q:50–55；T:75–100、123；X:49–54。
- **題目有沒有錯漏**：有；Q 的「兩段 commit」與 T:123「每組一個以上 commit」應統一為兩段審查，避免被理解成只能有兩個 commit。

### TQ8：S2 是否應改成拒絕

- **票**：新選項 **A＋**：保留 S2、移除錯誤覆寫列；新增「新增連結」及「既有來源檔變成連結」兩類 index 案例，後者另對齊 hook 契約。
- **理由**：老師沒有要 commit 的工作目錄變更，不應因此擋下正常 commit，S2 原本保護的還原行為應保留。但只寫「連結在 index」不足以保證驗證會跑到；補型別變更案例會增加 hook 範圍釐清與既有測試維護成本。
- **證據**：`tests/pre-commit-sh.test.ts:2682–2698`；`scripts/pre-commit.sh:29–32、588–596`；Q:59–63；T:99。
- **題目有沒有錯漏**：有；Q:61「連結在 index 裡就會照 D7 拒絕」說得過滿，現有驗證清單排除了型別變更 `T`。

## 七個解讀

1. **同意。** app／flag 的祖先是連結時，應指名第一個連結，不能把其下路徑交給 git；排除規則不能豁免宣告明確使用的 app／flag。證據：Q:67；X:33、54；第四次決議 `.proj.specs/0012-links-names-and-consent/committee/session4/decision-4.md:9`。

2. **同意。** 但「不存在」須是已確認的不存在，不能把 `existsSync()` 的否定答案直接等同 `ENOENT`，也不能先吞掉懸空連結或無法判斷的狀態。證據：Q:68；X:24、54；`scripts/challenge-validate.ts:224–240`。

3. **同意。** 可以解析、只是沒有 `number`，不屬 D4 的整筆略過條件；全樹編號檢查與單題只跑 `name` 是不同層次。證據：Q:69；X:51；`scripts/challenge-numbers.ts:107–119`。

4. **同意。** 這次 D4 的安全讀取例外限現役題目；退休題目的編號保留與舊格式讀取維持既有契約。證據：Q:70；`scripts/challenge-numbers.ts:27–34、63–79`；T:83。

5. **同意。** 保留名稱的拒絕不能依賴是否成功走進資料夾，否則連結名稱會從 discovery 消失。證據：Q:71；X:51；`scripts/challenge-validate.ts:356–377`；T:78–79。

6. **同意。** 只提前保留名稱的處置，並保留整題已刪除時的 `(removed)` 分支；不能在迴圈最前面不分狀態地拒絕 `dist`。證據：Q:72；T:81；`scripts/challenge-lint-staged.ts:78–95`。

7. **同意。** 打包的是產生器及其相依模組，新增名稱模組須進清單；沒有理由因此打包 `ask-git.ts`。證據：Q:73；T:85；`create-wxl/test/publish.test.mjs:189–232`。

## 測試計畫的反例

### 1. 47 列是否有掛名覆蓋？

**有。至少下列子句尚未對到明確、會抓到反例的測試。**

| 矩陣列 | 計畫缺口與反例 |
|---|---|
| **N39** | G7、G8 都掛上 N39，但沒有明列「`.fsignore` 解析失敗，同時存在被 git 忽略、內建規則不排除的來源檔」。**推論**：實作在解析失敗後直接停止掃描，仍可能通過其餘案例，卻漏報該檔案。須同時斷言 `.fsignore` 失敗及 `git` 仍按內建排除規則檢查。證據：X:450；T:97–98。 |
| **N32** | 要求 `not checked` 及 N22 的每種失敗都映射成 GI4；G8 明列的是無 git 與連結併存、SD 等案例，沒有完整列出純 `not checked`、DM、訊號、逾時、第二次查詢失敗的驗證結果。G4 的分類與 G5 的 GI2 通過，不能證明 GI4 的轉接正確。證據：X:433、443；T:94–98。 |
| **N33** | G9 列出 L1 測試檔，但 boundary 主要是 hook，沒有寫明 L1 對 N27–N32、N38 的結果，以及 reason 必須仍是失敗檢查名稱。**推論**：L1 忽略 `git` 這一項，或錯把 GI4 全文當 reason，其他入口仍可正常。證據：X:444；T:99；`tests/unit/scripts/challenge-verify-L1.test.ts:80–90`。 |
| **N34** | G9 只明列 `redirects:generate` 繼續；第八階段清單也未列「被忽略題目的 `pnpm build`」。**推論**：只在 build 加上 git 拒絕，generator 測試仍全過。證據：X:445；T:48、99、117。 |

另有一個紅燈設計問題：P8a 首案「最高編號 7，下一題拿 8」本來就是既有行為；不能把它自然會在舊版失敗當成事實。應標成保留行為的回歸測試，並指定能證明其辨識力的變異。證據：T:58、82；`scripts/challenge-numbers.ts:93–99`。

### 2. 能否全部通過，卻違反 D2–D7、ADR-0011 或 TB5？

**有以下具體推論。**

**第一，hook 只測新增連結，漏掉既有檔案的型別變更。**  
G9 可以用新增的連結檔案完成「連結在 index」案例；這會進 `A` 清單。但既有來源檔改成連結屬 `T`，目前 `ACMRD` 清單不會送入驗證；若沒有其他使該題進入驗證的變更，D7 就沒有機會執行。這不是要求 hook 檢查未 stage 的內容，而是要釐清 N33 對已 stage 型別變更的承諾。

證據：T:99；X:54、444、449；`scripts/pre-commit.sh:29–32、588–605`。

**第二，先讀連結，再回報拒絕。**  
**推論**：實作保留目前讀 `.fsignore` 的順序，讀完後才把連結列入 GI4；若測試只使用可正常讀取的連結目標並檢查最終訊息，仍可能通過。G8 明列了 linked flag 後面的 FIFO，卻沒有替 linked `.fsignore` 明列同等的「未開啟」觀察；應增加讀取監測或受限時限的案例。

證據：X:54；T:98、110；`scripts/challenge-validate.ts:303–315`；`docs/adr/0011-cannot-tell-means-refuse.md:10–13`。

**第三，Windows 的查找函式正確，實際啟動卻沒有使用其結果。**  
**推論**：`findGit` 通過所有注入案例，但 Windows 啟動分支仍用裸名稱 `git`；沒有靶場內同名程式的 N14，也可能通過。這違反 TB5，而目前的 Windows 案例沒有明確封住這個函式與啟動之間的缺口，詳見第 5 項。

證據：X:144–148、388；T:92、100；`.proj.specs/0012-links-names-and-consent/review/measure-find-git-win32.mjs:2–7`。

### 3. 注入回答與真 git 之間，有沒有未補上的落差？

**有；G4 已承諾使用真 repository，不能說整份計畫都只測假的 git，但下列連接處仍不明確。**

- **Q14 的輸入整理。** G3 測的是已經整理好的真實路徑；N48 通過不能證明呼叫端正確解析相對 source、common git directory，或真的使用 `realpathSync.native`。G4 的 boundary 沒有逐項列出 N16 的 linked worktree、巢狀 submodule、相對 `core.excludesFile`；第八階段雖列 N16，仍應明定這些真 git 案例要比對最終 GI1 與來源路徑。證據：X:161–174、427、459；T:48、93–95；`.proj.specs/0012-links-names-and-consent/review/prototype-rule-source.mjs:3–4`。

- **hook 的 index 環境。** G9 的一般 `add -f` 不能證明新 runner 保留 `GIT_INDEX_FILE`。**推論**：清掉該變數的實作，在一般 index 通過，換成 hook 實際使用的另一個 index 時，可能把該 index 已追蹤的檔案說成被忽略；須加上兩份 index 狀態不同的真 git 案例。證據：X:159；T:99；`scripts/pre-commit.sh:168–177`。

- **正常 git 的 stderr 警告。** TQ1 明確拒絕「有 stderr 就失敗」，但 G4 沒有明列真 git「結束碼 1、stdout 空白、stderr 有非 Apple 警告」仍為 `clear` 的案例。這應成為防止過度攔截的負例。證據：Q:10；T:94；`.proj.specs/0012-links-names-and-consent/review/measure-rule-source.sh:50–51`。

- **fsmonitor 的辨識力。** 除了「沒有留下痕跡」，測試應證明同一 fixture 在未停用時確實會留下痕跡，並檢查兩次 git 呼叫都帶保護參數。既有量測已有正、反對照，可移植成測試；不能只把一次 `no trace` 當成充分證據。證據：T:92；X:142；`.proj.specs/0012-links-names-and-consent/review/measure-git-answers.md:32–33、92–99`。

### 4. 是否會在老師的靶場無故變紅？哪些只在上游執行？

**已有正確分類，但仍須補兩種保護。**

- **N14、N15、N35 只在上游執行，分類正確。** 上游 `.gitignore` 的規則、行號與四題清單不是老師必須保留的內容；fixture 版本仍應在所有靶場執行。證據：T:113；X:425–426、446；第五次決議 `.proj.specs/0012-links-names-and-consent/committee/session5/decision-5.md:23`。

- **G10 若新增的是上游 Windows job 的精確內容斷言，該新增案例也應標上游專用。** 老師調整或移除這個上游專用 job，不應讓新增的產品測試變紅；`findGit`、`whoseRule` 的通用 fixture 測試則繼續執行。證據：T:100、113；`.github/workflows/quality-gates.yml:307–327`；上述第五次決議第 23 行。

- **`commandCopy` 變成 repository 還不夠隔離機器設定。** 它目前繼承 `process.env`；老師的全域忽略規則或外層 hook 的 `GIT_*`，仍可能改變預期的空 stderr。須在測試 harness 隔離設定，再逐案加入測試所需的環境；這不是把測試改成上游專用就能解決。證據：T:96；`tests/unit/scripts/create-translation-run.test.ts:1307–1325、1330–1352`；可參照 `tests/__helpers__/preCommitRepo.ts:112–121`。

- **git 版本差異也不能靠上游標記解決。** 目前量測只有 macOS、git 2.54.0；英文前綴、權限、符號連結與錯誤文字的測試，應區分產品分類契約、外部工具差異及機器無法建立的狀態。T:115 已承諾記錄部分 skip，但尚未定義 git 版本相容範圍。證據：M:3；T:94、115、153。

### 5. Windows job 仍測不到哪些規則？

**把相同注入測試搬到 Windows 執行，不會自動變成原生整合測試。**

| 規則 | 目前仍缺的證據 |
|---|---|
| 不執行靶場內的 `git.exe` | 真正存在靶場根目錄的可觀察測試程式，以及產品命令確實沒有啟動它；假 `isFile` 無法證明啟動端用了絕對路徑。 |
| PATH 資料夾或選中程式連回靶場 | 原生 junction／symbolic link 的解析與啟動結果；權限不足而 skip 時，此項就是未覆蓋。 |
| UNC、其他磁碟及大小寫／分隔符 | `path.win32` 能驗證比較邏輯，不能驗證實際 UNC 存取、真實路徑取得與 git 的輸出；目前 N14 也沒有承諾這些環境。 |
| 停用 fsmonitor | 真 Windows fixture 中可執行的 monitor、正對照及產品呼叫的負對照；不能以 Unix shell 測試程式的案例代替。 |

證據：T:92–100、115；M:43；`.proj.specs/0012-links-names-and-consent/review/measure-find-git-win32.mjs:2–7`；X:144–148、163、174。

其中 `subst`、映射網路磁碟機與 Cygwin 已列為已知限制，不應因 Windows job 綠燈就改稱已支援。

### 6. 「只改四類既有斷言」及「沒有任何一列刪除檔案」成立嗎？

**前者尚不能成立為封閉清單；後者按字面不成立。**

**既有斷言：**

目前量測支持 Y2、Y32、T15 的已知改寫，S2 保留也有證據；但量測沒有執行 `fork-init` 與 create-wxl 的測試，不能據此保證清單完整。fixture 增補模組或注入 `clear` 不等於改寫斷言，這點應分開記錄。證據：M:54–66；T:77–85、95–100。

更具體地說，若補上前述 `T` 型別變更的拒絕，可能需要調整既有的 ACMRD 命令比對；若直接把所有 `T` 納入，還會碰到 H24 明確要求 brief 型別變更不進驗證的契約。必須先決定精確範圍，才能宣布只改四類。證據：`tests/pre-commit-sh.test.ts:688–704、2951–2973`。

**刪除檔案：**

P10 要求 CW-E16 後「nothing left」，既有實作是在產生器拒絕後刪除這次建立的暫存資料夾，確實會刪除其中檔案；這不是誤刪老師既有檔案，但足以反駁「沒有任何一列刪除檔案」的字面。證據：T:56、85；`create-wxl/src/run-shared.mjs:19–29、182–191`。

建議改成：

> 新增的名稱與 git 檢查不刪除老師既有檔案，也不代為改名或修改忽略規則；既有建立、hook、打包與暫存清理流程仍可能寫入或刪除其管理的檔案。

## 其他

1. **A1 的處置只解決實作方向，沒有消除 spec 的文字矛盾。** 不改 keygen 符合 TB1 的既定限制；但 Vocabulary 仍說是「keygen 自己以 `lstat`、不進連結的掃描」，實際 keygen 使用的是會跟隨連結的 `statSync` 掃描。應修正定義為「沿用 keygen 排除規則的獨立掃描」，不必擴大本票去改 keygen。證據：T:97、144；X:33、384；`scripts/challenge-utils.ts:65–96`；`scripts/challenge-keygen.ts:650–656`。

2. **Files 清單漏了落實解讀 6 所需的入口。** `runLintStaged` 在呼叫完整驗證前就回報 `incomplete challenge`，僅改 `challenge-validate.ts` 無法讓保留名稱先被處置；應補列 `scripts/challenge-lint-staged.ts`。若再處理型別變更，也須明列 `scripts/pre-commit.sh` 及受影響契約。證據：T:22–25、81；`scripts/challenge-lint-staged.ts:78–95`；`scripts/pre-commit.sh:588–596`。