# T-0097 test plan（第 5 階段）

狀態：**定案（第 2 版）**，2026-12-30。委員會第二十六次決議核准（`committee/session26/decision-26.md`；使用者：「委員會核准即可」，OQ-041），八項條件已寫進各列，對照見「條件與列的對照」。
票：`.proj.tickets/0012-links-names-and-consent/T-0097-terminal-output-escaped.md`；列 E1～E20、N25、G8，AC-1、AC-4、AC-14～AC-17。規格第 15 版。量測：`review/measure-T-0097.md`；問題：`review/T-0097-questions.md`（下面的 Q1～Q7）；反方檢查：`test-plan-T-0097-challenge.md`。

**標記**：★ 規格沒有寫、要委員會決定的規則；✎ 改寫既有的測試。這張票不刪除任何檔案，不改變任何指令接受或拒絕什麼，唯一的例外是產生器新增的內部入口 `--relayed`（hook 轉送 git 的訊息用，X25）；結束碼只有 `--plain-form`（hook 內部用）照 Q1 有出入。

**先紅後綠**：每一列先寫*斜體*那一例。標「固定」的列今天就對，不會先紅，靠 mutation 證明抓得到。

## 介面

- **集合只在一處決定**：`.vitepress/layout-error.ts` 的一個正規式 `(?![\u200c\u200d])[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Cf}]`（旗標 `u`），每個 UTF-16 單位寫一個 `\uXXXX`。`text.mjs` 與 `fork-init.ts` 各一份，由逐碼位的測試保持相同。
- **轉送文字兩種**：`relayedText(text)` 接在工具自己的字後面，第一行沒有標記（已有）；`relayedLines(text)` 單獨成行，每一行都有標記。`errorText(err)` 是堆疊或 `String(err)` 的 `relayedLines`。三者的結果都不含結尾的 LF，由印的地方補一個；E7 比的是印出的位元組。
- **JSON**：`jsonLine(value)` 先 `JSON.stringify`，再把剩下的碼位寫成代碼。
- 以上都放在 `layout-error.ts`，不新增模組：產生器也要用，新增模組會改變 create-wxl 打包的清單。
- **錯誤的訊息**（條件 2）：`SiteLayoutError` 與產生器自己的錯誤帶著屬性 `isOwnText`。用屬性不用類別，`fork-init.ts` 與打包後的模組才認得出來，也不必多一個靜態 import。**沒有人在途中改寫 `message`**。印的地方二選一：`messageAfter(err)` 接在工具的字後面，`messageLines(err)` 另起一行；是自己的文字就照印，不是就用 `relayedText`、`relayedLines`。CW-E16 維持整段 quoted。
- **共用函式交回 `undefined`**（條件 7）：每個呼叫端照今天丟錯，用同一個小函式，不印 `undefined`。
- **在哪裡跳脫**：
  - 單一的值，在組句子時跳脫（`config.ts` 的 `got: …`、`invalid tools entry` 與 `source_visible` 的值、PL-E13～E18、`checkChallengeNumbers`）。plain form 套兩次結果相同，所以印的時候再套一次無妨；**quoted form 只能套一次**。
  - YAML 的訊息：`challenge:validate` 與 `checkBrief` 的 `message` 是「可以直接印的行」，在組句子時就用 `relayedText`，和 GI4 相同。`challenge:analyze` 的錯誤要給 `--json` 用，保留原文，印的時候才套 `relayedText`。
  - `runLintStaged` 的結果照舊是可以直接印的行。
- **`LayerOutcome`** 多一個內部欄位，說 `reason` 是轉送文字；`formatJson` 不輸出（Q3）。
- **create-wxl 進入點的備援**：只在其他模組載入失敗時走到，所以在 `bin/create-wxl.mjs` 裡自己跳脫，不 import。
- **`pad`**：先跳脫再補空白，沒有特殊字元時位元組不變。
- **不可以動的**：寫進檔案的 `JSON.stringify`（`range.json`、網站名稱、`SITE_ORIGIN`、`package.json`）。`fork-init.ts` 裡訊息用的有 21 處，逐一改，不用整檔取代。
- HK、GI、AF、IR、WP、NM、VA、W 各句的字樣一個字都不改。

## 隔離

- **一份共用的惡意值**：`a"b\c`、U+001B、U+009B、U+202E、U+2028，不轉送的出口另加 LF。檔名案例在 Windows 具名略過；引數與檔案內容的案例到處都跑。
- **每個出口三個斷言**：整段輸出逐位元組相同（不是 `toContain`）；輸出裡除了 LF 沒有集合裡的碼位；同一個指令給一般的值時，整段輸出和今天相同。第二項由一個共用的檢查函式做，它自己也有案例證明抓得到。
- 指令一律在子行程跑，用 `makeLab` 或既有的夾具，stdout 與 stderr 分開收成 `Buffer`。環境清掉 `GIT_*`、`LC_*`、`NODE_OPTIONS`、`WXL_*`。
- 需要 `.vitepress/wasm/` 的案例照 `source-ref-commands.test.ts`：沒有時 `beforeAll` 失敗並說明。
- 夾具用自己造的題目，不用上游的（S9）；只有 D1 搜尋真的程式碼，走 `upstreamOnlySkipReason`。

## 測試

### A 組：集合與形式

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| A1 | `layout-error` | 集合正確 | `layout-error.test.ts` | E1～E4；AC-14 | *U+202E、U+2028、U+00AD、U+FEFF*；E1 全部；E2 兩個單位、讀得回來；E3 全部不變，英格蘭旗的標籤字元會變；逐碼位和執行測試的 Node 的分類比對。Mutation：漏掉 Cf、漏掉 Zl、兩個例外拿掉一個、超出基本平面寫成五位數 | |
| A2 | 同上 | 三種形式 | 同上 | E5、E15 | *name form 的 `a"b\c` 加 U+202E*；`他說 "hi" \ x` 的 plain 不變、quoted 照今天；plain 套兩次相同 | |
| A3 | 同上 | 轉送文字 | 同上 | E7 | *單獨成行時第一行也有標記*；一行、三行（中間空行）、CRLF、單獨的 CR、結尾 LF、TAB、空字串；`x\n` 得到 `  \| x\n` | |
| A4 | `text.mjs` | 和網站模組逐碼位相同 | `create-wxl/test/escaping.test.mjs` | E6 | *U+202E*；字串、數字、陣列、物件、BigInt；`jsonValue` 與 `jsonStringifyEscaped` 對每個字串相同 | |
| A5 | `fork-init.ts` 的副本 | quoted、plain、兩種轉送文字都和網站模組相同 | `fork-init.test.ts` | E17 | *quoted 的 U+202E*；逐碼位；E1～E3、E5、E7；仍只 import `node:*` 與 `yaml` | |

### B 組：create-wxl

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| B1 | `run()` 與進入點 | 印出的值都跳脫 | `escaping.test.mjs`、`bin.test.mjs` | E8、X19；AC-15 | *CW-E02 的引數含 U+202E*；`inPath` 的 UP-E14；引擎的警告；**進入點的備援文字**（載入 `messages.mjs` 失敗）；**CW-E16 收到外來的多行錯誤：只跳脫一次、沒有標記，中英各一**（和 Q2 的分類同一個 commit）；`--site-name` 含 U+00AD 時被引擎拒絕或寫入原字元，照今天 | |
| B2 | 可複製的指令 | 帶有集合裡的碼位時不印，CX1 全文，中英各一 | `escaping.test.mjs`、`language.test.mjs` | E13；AC-17 | *資料夾含 U+202E*；設定引數含 U+200B、U+001B、落單的 surrogate；**含 U+200D、中文、引號時照印** | |
| B3 | 打包後的內容 | 是這個 commit 的模組，引擎會跳脫 E1 | `publish.test.mjs` | E14；AC-17 | *打包後的引擎拒絕含 U+202E 的 `--author`，訊息是代碼*；打包後的產生器丟出的 `SiteLayoutError` 仍帶 `isOwnText`，外來錯誤的 `message` 與 `code` 是原樣 | |

### C 組：`fork:init`

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| C1 | `parseForkInitArgs` | 21 處引號都用共用形式 | `fork-init.test.ts` | E8、X18；AC-15 | *`--author` 含 U+202E*；每個旗標、不認得的旗標、多出的引數、`--base`、`--rebrand` | ✎ 兩個案例（U+2028、U+2029 與 U+007F 等的期望值） |
| C2 | 指令的輸出 | 檔名與舊值 | 同上 | E8、X18 | *B 模式的兩份檔名清單*；A9 的舊行、A8 的舊值、FL1、動作清單；**A0 列出多條路徑時仍是多行** | |
| C3 | 指令的輸出 | 別人寫的訊息當轉送文字，我們寫的照印 | 同上 | E8、X18、E19 | *A11 帶多行的外來錯誤：第一行沒有標記，第二行起有*；A11 帶 PL-E07 的多行清單時逐位元組不變；產生器載入失敗；寫入失敗 | ★ Q2 |
| C4 | 寫出的檔案 | 位元組不變（固定） | 同上 | E9 | `--site-name` 用 👨‍👩‍👧‍👦、引號、中文；`--description` 含 U+00AD；A8、A10。Mutation：寫入的 `JSON.stringify` 也換成共用函式 | |

### D 組：題目的指令、產生器與網站

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| D1 | 程式碼搜尋 | 恰好是表上的 14 個呼叫，每個都有 `logLevel`，`parse` 沒有用 `silent` | `yaml-calls.test.ts`（新） | E18；AC-16 | 只在上游跑。換個名稱 import 也認得；程式多一個呼叫、少一個選項時要紅（對暫存的檔案測） | |
| D2 | 各指令 | YAML 套件不自己印，該拒絕的照樣拒絕 | `yaml-output.test.ts`（新） | E10、E11；AC-16 | *`redirects:generate` 遇到不認得的標籤*；集合當鍵；宣告、說明頁、已下架的舊頁與舊宣告；壞掉的 YAML；指令：validate、analyze、keygen、retype、`create:*`、產生器、hook、清單載入 | |
| D3 | `challenge:validate` | 每個值 | `terminal-output.test.ts`（新） | E8、X5、X6；AC-15 | *`backend` 的值*；名稱、`app`、`flag`、`tools`、鍵、多出來的檔名、`.fsignore` 的錯誤（條件 6：`source_visible` 含 `"` 與 U+202E 時只跳脫一次）、`number`、`Challenge not found`、編號的兩句；沒有兩層標記；`number`（單題與整棵樹）、`source_visible` 指回自己時照今天丟錯，不印 `undefined` | |
| D4 | `challenge:analyze` | 每個值，表格對齊 | 同上 | E8、X7 | *標題與檔名*；五個欄位、摘要表、`App file not found` 的路徑；**標題是 👨‍👩‍👧‍👦 時不變**；沒有兩層標記；**`App file not found` 的檔名含 LF 時是 `\n`，同一次有 YAML 多行錯誤時那幾行有標記** | |
| D5 | hook 的驗證 | 名稱的三個符號，其他同 D3、D4 | `challenge-lint-staged.test.ts` | E8、X8 | *`✓`*、`✗`、`⊘` | |
| D6 | validate、analyze、`create:translation`、閘門、hook | 沒有一行的開頭像工具自己的行 | `terminal-output.test.ts` | E19；AC-15 | *宣告裡寫 `[pre-commit] ✓ demo: a: b`*；`  ✓ name: demo`；說明頁；GI4 既有的標記沒有變成兩層 | |
| D7 | `create:challenge` | 引數；keygen 的輸出 | `create-challenge-run.test.ts` | E8、X1、X2、X23 | *`--backend`*、`--name`、不認得的選項；keygen 失敗：每一行有標記；成功：原樣、沒有 pnpm 的行；keygen 沒啟動時用既有的字樣；**`--title`、`--flag` 含集合裡的字元：檔案裡是原字元**；W1 遇到外來的多行錯誤：每行都有標記，結束碼 2；自己的多行錯誤逐位元組不變 | ✎ `write-path-commands` 的假 `pnpm` 要認得 `--silent` |
| D8 | `create:translation` | 引數；說明頁的 YAML；產生器的訊息 | `create-translation-run.test.ts` | E8、X3、X4、X24 | *`--locale` 含 U+202E*；版面檢查遇到系統錯誤（接在 `Error: ` 後，結束碼 1）；產生器遇到外來錯誤（另起一行，每行有標記，結束碼 2）；自己的多行錯誤不變 | ★ Q2（後三例） |
| D9 | 產生器 | slug、路徑、`number`；我們的錯誤與別人的錯誤 | `redirects.test.ts` | E8、X15 | *slug 含 U+202E*；`✓ Wrote` 的路徑；`EACCES`：另起一行、有標記；多個錯誤的清單逐位元組不變；**`--staged` 遇到 git 的錯誤：stderr 有標記、stdout 是空的、結束碼 1**；`platform/public not found`；`redirectsFor` 丟出的外來錯誤保有原本的 `message` 與 `code` | ★ Q2；✎「a name without control characters …」的 `a\u202eb`（規格已列） |
| D10 | `challenge:keygen` | **每一處名稱前綴**與路徑 | `challenge-keygen-output.test.ts`（新） | E8、X14 | 資料夾名稱含惡意值：*`[done]`*、`[skip]` 四種、`[stale]`、`[warn]` 兩種、`[redact]`、`[<slug>] PL-E14`、`refuseChallenge`、`wasmModule:`、丟出的兩種 `[<slug>] …`、`source_files` 的路徑與不是陣列時的值（只跳脫一次；指回自己時照今天丟錯）、`wasm-opt failed (…)`、`Template WASM not found`、`Challenge not found`；**`wasmModule` 寫進宣告的是原字元**。Mutation：每一處各自改回原樣，**包含 `refuseChallenge`** | |
| D11 | `challenge:retype` | 名稱、值、路徑、警告 | `challenge-retype-errors.test.ts` | E8、X13 | *`--category`*、`--tags`、`--backend`、找不到、WP6、keygen 失敗；**`--category`、`--tags` 寫進宣告的是原字元**；一次拒絕多條路徑時仍是多行 | |
| D12 | `formatHuman` | plain 與轉送文字各在該在的地方 | `challenge-verify-L2.test.ts`、`-L1`、`-L4-*` | E8、X9、X10 | *L2 keygen 的三行 stderr*；`analyze errors:` 帶 YAML；路徑裡的 LF 是 `\n`；L4 以 `analyze: ` 開頭的 stderr 仍是轉送；L4 `inconclusive` 的多行理由；L2 `analyze: ` 仍是 plain；cross-agent 的 `flag` 與理由；`--layers`、`--agents`；**`analyze errors:` 同時有含 LF 的檔名與 YAML 多行錯誤**；`--help` 與缺 slug 時仍是多行 | ★ Q3；✎「TQ16 …」後半的三個期望值 |
| D13 | `--json` | 合法、讀得回原值、gate 自己不加標記、沒有內部欄位 | `challenge-verify-json.test.ts` | E12、X11；AC-15 | *`slug` 含 U+009B*；`hints`、`flag`；`reason` 的 YAML 換行；`reason` 含 AF 訊息時，讀回來的路徑是代碼（Q3 的例外）；**keygen 的 stderr 已有標記與代碼：照原樣留著**；每一層、`perAgent` 與 `aggregate` 都比對完整的鍵；多 agent 的 `flag`、`reason` 讀回原值；`blind` 的那一行 JSON，而且閘門仍讀得懂 | ★ Q3、Q4（Z7） |
| D14 | `challenge:verify:blind` | 名稱、理由、資料夾 | `challenge-verify-blind-orchestration.test.ts` | E8、X12 | *理由帶 agent 印的 flag*；清理失敗的警告（系統訊息是轉送文字）；`WXL_VERIFY_KEEP_ARTEFACTS=1` 那一行 | |
| D15 | 各指令的最外層 | 沒接住的錯誤 | `uncaught-errors.test.ts`（新） | E20、X22；AC-15 | 十一個指令各一：*`create:challenge` 遇到讀寫錯誤*；丟字串；丟 `null`；**產生器：`try` 以內的只印訊息（D9），引數錯誤在外面，照 X22**；沒有 Node 的原始碼框；結束碼照今天（retype 3，其餘 1）；`fork-init.ts` 被 import 時不裝任何處理 | ✎ `write-path-commands` 的 U1 |
| D16 | 網站建置的訊息 | PL-E01～E18、清單載入、`SITE_BASE` | `source-layout`、`challenge/plugin`、`home-links`、`config-base` 等既有檔 | E8、X16、X17 | *PL-E15 的鍵*；PL-E13、E14、E16～E18 的路徑；`SITE_BASE` 含 U+202E | ★ Q4（只有 `SITE_BASE`） |

### E 組：hook

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| E-1 | `--plain-form` | 一條一條解碼 | `redirects.test.ts` | R10、E16 | *好、壞、好：第二行是空的，結束碼 1*；好、壞、壞；只有一條而且壞；合法的空路徑：結束碼 0；空輸入；最後一條沒有 NUL | ★ Q1；✎ 三個案例（BOM、「fails and prints none」兩例） |
| E-2 | HK4，真的 hook | 兩句全文，plain form | `pre-commit-sh.test.ts` | E16、X21；AC-15 | ［P］*檔名含惡意值、`"` 與 `\`，`left alone`*；`not put back`；63 條路徑只啟動一次 Node（核准時寫 200 個，實際的案例是 63 條）；Node 不能執行時是固定文字；**第一個迴圈收集之後 `git restore` 失敗：有印**；**第二個迴圈先有 `not put back`、之後 `cp` 失敗：有印、W9 有印、entry 還在、結束碼不是 0**；**一條 HK4 都沒有：檔案放回、entry 刪掉（bash 3.2 一定要跑）**；Node 不讀輸入就結束時沒有多出別的行；印不出去時還原與結束碼不變；`GIT_INDEX_FILE` 的檔案不見 | |
| E-3 | HK4，不是 UTF-8 | 只有那一條用 `%q` 加既有的尾句，其他條是 plain form | 同上 | E16 | 真的 hook 只在 Linux，其他平台具名略過；**組字的那一段另有不經檔案系統的案例，macOS 也跑**：壞的在開頭、中間、結尾、連續兩條；貼回 bash 得到原本的位元組 | ★ Q1 |
| E-4 | HK3、HK6、HK9 | 更大的集合，其餘不變 | 同上 | E16、X21 | *`TMPDIR` 含 U+202E* | ✎「TMPDIR holds a control character」 |
| E-5 | X25 | git 的訊息是轉送文字 | 同上 | E8、X25 | *假的 `git` 印兩行，其中一行像 hook 的成功訊息*；Node 不能執行時是定稿的那一句；git 什麼都沒說時不多印一行；結束碼是 git 的 | |

### F 組：收尾

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| F1 | GI1～GI4 | 更大的集合帶到規則、來源與路徑 | `create-challenge-run.test.ts`、`challenge-validate.test.ts` | N25；AC-4、AC-14 | *規則含 U+202E*；GI2 的 git 訊息；GI4 的全域規則 | |
| F2 | 整份根目錄測試，在靶場裡 | 這個 epic 新增或改動的測試都不失敗 | 腳本與紀錄，不是新測試檔 | G8；AC-1 | G8 列的六種改動都做：自己的題目（含 `localhost`）、少一題、改 `.gitignore`、skill、`GLOSSARY.md`、自己呼叫 `parse` 的腳本；略過的列出原因 | |
| F3 | 前後對照 | 一般的值逐位元組不變，例外只有 E9 列的 | `review/compare-T-0097.py` | E9；AC-15 | 量測腳本的指令改用一般的值，在 `d179364` 與 head 各跑一次；差異逐條對到 E9 | |

**合計 36 列。**

- ★ 8 列：C3、D8、D9、D12、D13、D16、E-1、E-3。
- ✎ 7 列：C1、D7、D9、D12、D15、E-1、E-4，一共改寫 9 個既有案例與 1 個假工具。清單來自一份不完整的原型；之後若有清單外的既有測試變紅，先回報再改。
- **核准後追加的 ✎，5 個既有案例**：`publish.test.mjs` 的 COPIES 補一個 import；`challenge-verify-L2.test.ts` 的 N49 補 `isRelayed`；`create-translation-run.test.ts` 的 T8 (25) 兩例補標記（以上由主席依第二十六次決議核准，沒有另開委員會）；同一檔的 T1 (9) 後兩行補標記（第二十七次決議）。
- **放在哪個檔案**：D2～D11、D15 的指令案例集中在 `terminal-output.test.ts`，用 `tests/__helpers__/commandRange.ts` 造靶場，沒有照表分成多個新檔。
- **條件 5 的網站名稱**：引擎拒絕所有格式字元（實測），所以 U+00AD 不可能寫入；改測拒絕時印代碼、家庭 emoji 照原樣寫入。

## 交接事項的對照

| 來源 | 內容 | 列 |
|---|---|---|
| `measure-T-0100.md` 第 4 節、`disposition-revision-13.md` 第 5 列、security-T-0095 C1 | HK4、一批路徑 | E-1～E-3 |
| 票檔 Notes、security-T-0101 C6、C7、C8 | keygen 前綴、`refuseChallenge`、retype | D10、D11 |
| security-T-0094 C6 | 集合的範圍 | A1 |
| security-T-0094 C16、disposition-T-0094 S12 | hook 印的名稱 | D5 |
| security-T-0095 C10、C11 | 方向字元；`fork:init` 三處 | A1、C1、C2 |
| security-T-0096 F6 | `--json` | D13 |
| security-T-0096 F7、code-review-T-0096 B-2 | `challenge:analyze` | D4 |
| security-T-0096 F8 | verify、hook、`err.stack` | D5、D12、D15 |
| security-T-0096 F16、security-T-0099 C8、security-T-0101 C13 | 集合不含方向字元 | A1 |
| security-T-0099 C7 | 舊訊息裡的 `app`、`flag` | D3、D4、D10 |
| `code-review-T-0094.md`:35 | YAML 清單補第三個呼叫 | 已在規格的表裡；D1 |
| T-0096 的 TQ16-D | VA1、VA2 與其餘 X9、X10 | D12 |

## Mutation（從使用者會打的指令列）

每一種先確認沒改時全綠，用 Python 套用並確認檔案真的變了。

- 集合：少一類、少一個例外、三份只改兩份。
- 每個出口：拿掉那一處的跳脫。清單由第 8 節盤點的位置產生，不由測試列產生。使用者打的指令：`create:challenge --name`、`create:translation`、`challenge:validate`（全部與單題）、`challenge:analyze`（全部與單題）、`challenge:verify`（四層、`--json`、`--blind`）、`challenge:retype`、`challenge:keygen`（有無 `--force`）、`redirects:generate`、`fork:init`（A、B 模式，預覽與執行）、`git commit`。
- 形式用錯：plain 換成轉送、轉送換成 plain、quoted 套兩次、標記少在第一行、標記套兩層。
- 控制流程：`errorText` 沒有改結束碼；HK4 只在 Node 成功時印；`--silent` 拿掉；`parse` 用了 `silent`；內部欄位漏進 JSON。

## 既有靶場會看到的改變

1. 檔名、標題、宣告的值裡有控制、方向或看不見的字元時，印成 `\u202e` 這種樣子。一般的中文、引號與 emoji 不變；英格蘭等三面以標籤字元拼成的旗幟會變成代碼。
2. YAML 的錯誤訊息、git 的訊息、沒接住的錯誤，後續每一行前面多 `  | `。
3. 沒接住的錯誤不再印 `{ code, path }` 與原始碼那一行（Q5）。
4. `create:challenge` 不再印 pnpm 的兩行。
5. YAML 套件的 `(node:…)` 警告不再出現。
6. create-wxl 對更多種字元不印可複製的指令。
7. 沒有任何指令因此拒絕以前接受的東西。

## 條件與列的對照

| 條件 | 列 |
|---|---|
| 1 HK4 | E-1、E-2、E-3 |
| 2 錯誤的來源 | A 組的函式、B1、B3、C3、D7、D8、D9、D15 |
| 3 `reason` 與 JSON | D4、D12、D13；`T-0097-questions.md` 的更正 |
| 4 盤點 | D9、D10、D14；規格的 Exits 與 Not covered；`candidate-tickets.md` |
| 5 寫進檔案的值 | B1、C4、D7、D10、D11 |
| 6 工具自己的多行訊息、只跳脫一次 | C2、D3、D10、D11、D12 |
| 7 指回自己的值 | D3、D10 |
| 8 commit 順序 | 「順序與 commit」、F3 |

## 不由測試涵蓋

- 規格「Not covered」列的：VitePress 在 PL 錯誤外面印的堆疊、pnpm 自己印的指令列、`wasm-tools` 自己印的行（直接印的與經 `create:challenge` 轉印的）、git 直接印到終端機的 stderr、上游的發布工具、skill 附的工具、瀏覽器端的 `console`。
- 不是 UTF-8 的檔名在 macOS 走不到 HK4，真的 hook 案例只由 Linux 的 CI 涵蓋。
- 很長的一行被終端機折行後的樣子；看起來相同的字母（TB2）。
- hook 在 Windows 上的行為；控制字元檔名在 Windows 上建不出來。
- 較舊的 Node 不認得的新格式字元（集合問的是執行中的 Node）。
- 覆蓋率不會證明「沒有漏掉的出口」：靠量測 8 的盤點與 mutation，不是靠自動檢查。

## 第 8 階段

拋棄式 clone，輸出存成檔案後比位元組：E8 的每個出口、E10、E13（打包後的 create-wxl）、`challenge:analyze` 印出標題裡的 👨‍👩‍👧‍👦。`git commit` 用真的 commit 跑 E-2、E-4、D6。F3 的前後對照。`pnpm build` 一次，看 PL-E15 的那一行。

## 順序與 commit

| 組 | 內容 | commit |
|---|---|---|
| 0 | 規格第 15 版（中英），依第二十六次決議；自審在 `review/disposition-revision-15.md` | 1 個 docs |
| 1 | A1～A5；Q2 的分類與 B1 的 CW-E16；E-1 的 BOM 那一例、E-4、D9 的 `a\u202eb` | 1～2 個：三份集合一起，中間不能不同步 |
| 2 | B1～B3 | 1 個 |
| 3 | D9、D16，然後 C1～C4 | 3 個。**Q7 的切點**：X15～X20 到這裡完成 |
| 4 | D1、D2 | 1 個：YAML |
| 5 | D3～D6；D7、D8；D10、D11；D12～D14；D15 | 5 個；每個 commit 之前先跑它碰到的測試檔，全綠才 commit（還沒量過能不能這樣切） |
| 6 | E-1（不是 UTF-8 的兩例隨逐條解碼）、E-2、E-3、E-5 | 1～2 個 |
| 7 | F1～F3、票檔、發布說明 | 1～2 個 |

第 1 組的 A5 只加函式與比對，不改 `fork:init` 的 21 個呼叫端；那些和 C1 的 ✎ 一起在第 3 組。

A 組一改，已經用共用函式的出口會同時變，所以 D9、E-4 的 ✎ 與 E-1 的 BOM 那一例要和第 1 組在同一個 commit，免得中間是紅的。D7 的假 `pnpm` 和 `--silent` 同一個 commit。
