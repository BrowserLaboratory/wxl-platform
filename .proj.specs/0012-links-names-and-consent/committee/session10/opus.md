> 委員會第十次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`T-0094-questions-2.md`](../../review/T-0094-questions-2.md)。neon 因配額用完缺席。

> 只讀檔，沒有執行任何東西。標「推論」的是從程式碼推得、沒有實測的。路徑縮寫：`票` = T-0094 票檔，`trace` = 0012 的 `traceability.md`，`決議` = `decision-9.md`，`Q2` = `T-0094-questions-2.md`。

### TQ9
- **票**：A，加三個條件：(1) 路徑清單照下面的「要看哪些路徑」；(2) index 裡還有這一題時，**一律**進驗證，不可再走現有的 `(removed)` 分支；(3) 沿用產生器的 `indexPaths()`，不另寫一次 git 呼叫。
- **理由**：不做的話，老師照 NM4／GI4 的意思把題目移出版控，commit 反而被擋，剩下的出路只有刪掉可能是唯一一份的檔案。hook 其餘部分（產生器的 `--staged`）已經以 index 為準，A 只是讓驗證跟上。0007 的結果不受影響，要改的是 0010 的 Y89。實作很小，測試的代價比題目寫的大（見「錯漏」）。A 只讓 commit 通過：`dist` 資料夾還在磁碟上時，本機的 `pnpm build` 仍會被 NM5 擋（trace N6、N12），README 要寫清楚。
- **證據**：`scripts/challenge-lint-staged.ts:80-92`（用 `existsSync` 判斷移除）；`scripts/pre-commit.sh:588-597`（`ACMRD`）、`:529`、`:561`（`--exclude-standard`、`--include-untracked`，都不收被忽略的檔案）；`scripts/generate-redirects.ts:513-516`（`indexPaths`）；0010 `traceability.md:2437`（Y89）；`tests/pre-commit-sh.test.ts:1306-1320`（既有的 cached-only 移除案例，A 之下仍成立）。
- **反對其他選項的最強理由**：B 讓同一個動作依名稱有兩種結果，第四列「刪掉一題卻被 `.pyc` 擋下」也還在。C 等於叫老師刪掉沒有備份的檔案。
- **題目有沒有錯漏**：有三處。(1)「不在 repository 的案例要能注入」不準確：fixture 有 `git init`，但題目檔案**沒有 `git add`**（`tests/challenge-lint-staged.test.ts:73-76`，只有 `range.json` 會 add）。改成 A 之後，直接呼叫 `runLintStaged` 的案例多半會變成 `(removed)`；要讓 fixture 把題目 stage 起來，或注入 index 路徑，不能只處理「不在 repository」的情況。(2) 被改到的既有契約是 0010 Y89，不只 0007；覆寫表要加一列。(3) 沒提到下面「資料夾本身是連結」的漏擋。

**要看哪些路徑**（任一條符合就算還在）：

| 路徑 | 說明 |
|---|---|
| `platform/challenge/<slug>` 本身，或它底下任何檔案 | 不能只看 `challenge.yaml`：只刪宣告、`src/` 還在時，要維持 LS1（`tests/pre-commit-sh.test.ts:317`） |
| 清單上每個語系的 `platform/<L>/challenge/<slug>/index.md`，或 `platform/<L>/challenge/<slug>` 本身 | 只有 `index.md` 算說明頁（D127，`challenge-lint-staged.ts:38`）；其他留下的 `.md`、圖片不算 |
| **不看** `.archive/challenge/<slug>/` | 搬到那裡就是下架（`challenge-numbers.ts:34`、0007 H39）；算進去會讓每次下架都被擋 |
| **不看** 清單以外的語系 | 與 Y88、Y89 的 `ja` 案例一致 |

- 要包含「本身」：整個資料夾換成連結時，index 裡是一筆 `platform/challenge/<slug>`，後面沒有斜線。沿用 `deriveSlugs` 的樣式（要求後面還有路徑，`:46`）會認不出來，印 `(removed)` 放行。主語系說明頁還在時會被第二列接住；說明頁資料夾也換成連結時就全漏（推論）。
- 用字串比對 `ls-files -z` 的結果，不要把 slug 當 pathspec，免得 `*`、`[` 被當成萬用字元。

**index 裡有、磁碟上沒有**：一般情況不會漏，因為 `stash push --keep-index` 會把工作目錄還原成 index 的內容。例外是 `skip-worktree` 或 sparse checkout：git 不把缺檔列為差異，現在的 `else if (fullDiscover(...).length === 0)` 就會印 `(removed)` 放行（推論；今天就有）。只在前面加一段 index 判斷而留著這個分支，漏洞會留下來，所以條件 (2) 要做：index 還有就交給驗證，讓它報 `challenge.yaml not found`。補兩個案例：注入「index 有、磁碟沒有」要拒絕；宣告與說明頁資料夾都換成連結時，不可以印 `(removed)`。

### TQ10(a)
- **票**：A
- **理由**：老師最可能的動作就是只把一個檔案換成連結；不補，第一次 commit 會通過，之後才在 CI 或下一次改同一題時被擋。只加 `platform/challenge/`，0007 H24 與 O5 的案例都不動。反方向也有好處：把連結換回一般檔案同樣是 `T`，修好之後會當場驗證。代價是多一次 `git diff` 與一個失敗案例。
- **證據**：`scripts/pre-commit.sh:31-32`（檔頭寫明 `T` 不驗證）、`:588`；0007 `traceability.md:216`（P6）、`:288`、`:442`（H24）；`tests/pre-commit-sh.test.ts:688-706`（H24 只管說明頁）、`:2961`（O5 比對整條 `ACMRD` 指令）。
- **反對其他選項的最強理由**：B 為了宣告樹的問題，推翻一條明文規定而且有測試的說明頁規則。C 讓 D7「連結就是失敗」在 hook 失效，而 hook 是老師唯一一定會經過的檢查。
- **題目有沒有錯漏**：有。`challenge.yaml` 自己變成連結時，A 會把它交給驗證，但 D7 與 GI4 列的連結位置（trace:54、:212）不含宣告檔，讀取器會跟著連結讀（`declaration.ts:67`），所以仍會通過；要補規則或列為已知限制。另外，要改的文字除了檔頭第 2 點，還有 0007 `traceability.md:216`、`:288` 與中英 spec（`spec.en.md:130`、`spec.zh-TW.md:111`），0012 覆寫表要加一列。

### TQ10(b)
- **票**：A，用詞再補一句。
- **理由**：這是規格文字與現況不符，不是行為要改。老師端沒有差別：有連結時 `git` 檢查已經失敗並指名，沒有連結時兩種走訪得到同樣的檔案。不碰 0007，也不用改 keygen 的測試。補的一句是：**排除規則的「是不是資料夾」對連結要看目標的種類，懸空的當成檔案**。只寫「用 `lstat`」的話，連到資料夾的 `src/venv` 會被當成檔案，不符合只比對資料夾的 `venv/`，N44 就會失敗。
- **證據**：`scripts/challenge-utils.ts:77`（`statSync`）、`:14`、`:35`（`venv/` 只比對資料夾）；`scripts/challenge-keygen.ts:316`、`:651`；trace:33、:54（只寫了懸空的情況）、N44（:460）；`spec.en.md:162`（Out of Scope）。
- **反對其他選項的最強理由**：B 推翻 spec 明列不做的事，靠連結共用檔案的靶場升級後會少打包檔案，學生那邊才發現。
- **題目有沒有錯漏**：有，沒寫上面「連結的種類」這一點；另外，出錯的是 trace:33 的名詞表，不是 `GLOSSARY.md`，「詞彙表」容易看錯。

### 修訂後的計畫有沒有照第九次決議做到

**六類修正**

| 類 | 結果 | 說明 |
|---|---|---|
| 1 掛名的列 | 部分做到 | 多數列有會失敗的案例（逐列見下表）；N33 的 L1 與 hook 只抽了幾種 |
| 2 全過卻違規 | 做到 | (a) G8a（票:106）；(b) W1、W2（票:89、110）；(c) G6t（票:104）；(d) P8a（票:84）；(e) G4b、G4c（票:99-100） |
| 3 假 git 與真 git | 做到 | 有「real git」「child」標記（票:60）；`GIT_INDEX_FILE` 與「不是 Apple 的警告」在 G4a（票:98）；`create:translation` 用真 git 在 G6（票:103）；時限可注入（票:68） |
| 4 老師的機器 | 部分做到 | 通則寫了（票:126），但有兩個既有測試檔套不到，見下面第 4 點 |
| 5 Windows | 部分做到 | 真的 `git.exe`、junction、獨立小檔、未驗證清單都有（票:96、102、111、128-130）；略過清單漏了 G6t |
| 6 兩句自述 | 做到 | 票:56 |

**五處同步**

| 處 | 結果 | 說明 |
|---|---|---|
| 1 票的 Files | 做到 | 票:22 加了 `challenge-lint-staged.ts`，票:25 寫明 S2 不改。但 `tickets.md:31` 的共用檔案表沒有跟著加 T-0094；TQ10(a) 選 A 時 `:30` 的 `pre-commit.sh` 也要加 |
| 2 N45 的後半 | 做到 | 票:39、188；`tickets.md:50`；T-0096 票:38 |
| 3 spec 各處 | 做到 | trace:144-147、150-162、210-212、435、438、449、459、370、382。N33（:449）的理由有一句不成立，見下一節 |
| 4 來源檔的定義 | 部分做到 | trace:33 只標「等委員會」，符合決議允許的做法，等 TQ10(b) |
| 5 連結預檢的順序 | 做到 | 票:106「before the first check that reads `src/`」，結果印在 `structure` 之後 |

**特別看的五點**

1. **安全啟動（票:104）**：做到。寫明「as a command，nothing injected」，三個指令都有，也有對照組與兩次呼叫的參數檢查。建議再寫清楚：三個指令的 fixture 都要讓 git 回答 `ignored`，否則第二次呼叫 `rev-parse` 不會發生，「both calls」就沒有驗到。
2. **經過連結讀檔（票:106）**：做到。決議要的四種都用 FIFO 加獨立行程、10 秒上限，不是只看訊息。
3. **掛名的列**：

| 列 | 結果 |
|---|---|
| N43 | 做到：資料夾在 G4a、G5，壞掉的檔案在 G4b（票:98、99、101） |
| N34 | 做到：`redirects:generate` 在 G9，`pnpm build` 移到第 8 階段（票:108、132） |
| N33 | **部分做到**：L1 只有未追蹤、`add -f`、連結；hook 只有 `src/.env`、`add -f`、連結。hook 沒有 N30（不打包的忽略檔要通過）與 N31（被忽略的翻譯）（票:108） |
| N39 | 做到：與被忽略的檔案並存，兩個檢查都失敗（票:107） |
| N15 | 做到：11 個名稱逐一寫出（票:102） |
| N32 | 大致做到：三種「沒有檢查」與主要的失敗都有；「N22 的每一種」還缺 bare、`EPIPE`、輸出過長（票:107） |
| N16、N21 | 做到：linked worktree、巢狀 submodule、相對的 `core.excludesFile`、(a)–(f) 都用真 git（票:98） |

4. **git 設定的隔離**：**沒有涵蓋每一個**。票:126 說每一個案例都用 `isolatedEnv`，但 `challenge-lint-staged.test.ts` 在測試行程內呼叫 `runLintStaged(root, slugs)`，`challenge-verify-L1.test.ts` 經過 `makeDefaultRunners({ projectRoot })`。兩者之後都會用 `process.env` 問真的 git，而計畫只給 `validateChallenge` 加了可注入的參數（票:71），只給 `challenge-validate.test.ts` 預設回答（票:107）。老師的全域忽略檔若有 `*.txt`，前者會無故變紅（推論）；後者的 fixture 不在 repository 裡，通常只得到「沒有檢查」，但暫存資料夾在某個 repository 底下時同樣會受影響。要讓兩個入口也能傳入 runner 或環境，並寫進計畫。
5. **Windows**：部分做到。略過清單只列「child」案例（票:128），但 G6t 的 trace git 與 recording git 也是 shell 腳本，沒有標「child」，Windows 上同樣做不出來；加進略過清單，並在未驗證清單寫明「三個指令的層級在 Windows 沒有驗證」。

### 第 6 版沒有經過對抗式審查的內容
1. **第 9 項（N33 的連結以 index 為準）**：`disposition-revision-6.md:15`、trace:449。理由「stash 會收走只在工作目錄的連結」不是全稱成立：stash 不收**被忽略的**檔案，所以被忽略的連結（例如 `src/.env` 連到外面）會留在磁碟上，hook 會拒絕。這和 TQ9 是同一個機制。拒絕本身合理，但規格要改成「沒有被忽略的連結」，並補這個案例。
2. **第 5 項（可執行的檔案、`PATH` 優先）**：`disposition-revision-6.md:11`、trace:439。出口寫 N23，但 N23 沒有「沒有執行權限的 `git`」，也沒有「`PATH` 與 `Path` 並存」，只有計畫 G2（票:96）有。規則是安全邊界的一部分，矩陣要補，否則這兩條沒有驗收出口。
3. **第 4 項（g 列）**：`disposition-revision-6.md:10`、trace:162。它靠比對 Apple 的英文前綴，而真的沒裝工具的 Mac 沒有量過（作者自己標了推論）。前綴不同時會落回 d 列，靜靜地說「沒有忽略」。至少要列進 trace:179 的已知限制（那裡現在只提 git 的英文訊息）。

### 其他
1. **W1 可以放進名稱那一半**：沿用 `indexPaths()` 就不必等第二半的 `ask-git.ts`，名稱那一半也不會帶著 `dist` 的倒退落地。它是用名稱直接啟動 git 的舊式呼叫，TB5（trace:393）列舉「older calls」的句子要把 hook 的這一次加進去。
2. **覆寫表要補兩列**：0010 Y89（TQ9）、0007 P6 與 `:288` 的「`T` 不驗證」（TQ10(a)）。
3. **其餘名稱那一半可以照計畫開工**：沒有發現需要推翻方向的問題，上面都是補案例與改文字。
