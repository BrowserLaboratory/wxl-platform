### 表一：Q1～Q7 投票

| 題 | 票 | 理由 | 證據 |
|---|---|---|---|
| **Q1** | **C**（逐條解碼；非 UTF-8 那一條用 `%q` + ` (bash-quoted; paste it whole into bash or zsh)`） | HK4 報告的是「沒有放回去」（`restore_entry` 設 `result=1` 保留 stash）與「沒有移除」的檔案，只印 `A path under platform/` 會讓老師無法分辨是哪個檔案待處理。R10 已對 HK3／HK6／HK9 採用 `LC_ALL=C printf '%q'`，純 ASCII 不含跳脫集合碼位且可識別路徑，沿用 `keep_and_show` 寫法即可（Node 未啟動時維持 HK4 既有固定文字，與 E16 一致）。 | [pre-commit.sh:474-495](file://scripts/pre-commit.sh#L474-L495)、[pre-commit.sh:596-600](file://scripts/pre-commit.sh#L596-L600)、[traceability.md:145](file://.proj.specs/0012-links-names-and-consent/traceability.md#L145) |
| **Q2** | **A 原則，但改實作位置**（產生器只區分類別，**不在** `redirectsFor`/`writeRedirects` 出口預先跳脫） | 區分自有錯誤（`SiteLayoutError` 與新增 `RedirectsError`，放既有模組不改 `create-wxl` 打包清單）與外來錯誤、不加堆疊是對的；但在兩個出口先跳脫會造成四個錯：(1) `create-wxl` 的 `CW-E16` 與 `publish.mjs` X7 會對 `err.message` 再套 `jsonValue`，造成雙重跳脫並把 `  \| ` 寫進 JSON 字串；(2) `fork:init` A11 接在行中（不能在第一行加 `  \| `），而產生器 CLI、W1（`create:challenge`／`create:translation`）獨立成行（第一行必須加 `  \| `），出口無法兩邊都對；(3) `--staged`／`--describe-untracked`／主模式 `lstatSync`、`fork-init` 動態 `import` 失敗與 `create:translation` 版面檢查皆不經這兩個出口；(4) 重包成新 `Error` 會丟掉系統錯誤的 `code`／`cause`（推論：須由各印出端依錯誤類別決定照印、`relayedText` 或 `relayedLines`，`fork-init.ts` 因不能靜態 import，以 `err.name` 判斷，各指令結束碼維持不變）。 | [run-shared.mjs:170-180](file://create-wxl/src/run-shared.mjs#L170-L180)、[messages.mjs:397](file://create-wxl/src/messages.mjs#L397)、[publish.mjs:139-168,390](file://create-wxl/src/publish.mjs#L139-L168)、[generate-redirects.ts:697-741](file://scripts/generate-redirects.ts#L697-L741)、[fork-init.ts:96,1845-1849,2102-2116](file://scripts/fork-init.ts#L1845-L1849)、[create-challenge.ts:465-478](file://scripts/create-challenge.ts#L465-L478)、[create-translation.ts:151-156,224-232](file://scripts/create-translation.ts#L151-L156) |
| **Q3** | **A**（內部欄位標記轉送文字；**但要修正 JSON 例外的說法**） | 用內部欄位（`formatJson` 不輸出）區分轉送文字，同時保留 TQ16 的 L2 `analyze: ` 規則，比字串前綴可靠。但題目對 JSON 例外的說法不完全照實：(1) 預先跳脫的不只 AF1～AF8 路徑，還包括 AF1～AF8 的值與錯誤碼、IR1／IR2、L1／L2 `readPrimary` 的 PL-E05／PL-E06，以及 T-0097 落地後子行程（keygen、blind）自身已跳脫的 stderr；(2) `config.ts` 的 `got:`／`tools` 目前仍為原值，是 T-0097 才改成組句時跳脫，並非「T-0099 之後就是如此」。`slug`、`hints`、`perAgent[].flag` 讀回原值屬實。 | [challenge-verify.ts:278-300,348-350,419-427,554-568](file://scripts/challenge-verify.ts#L278-L300)、[primary-locale.ts:34,40](file://.vitepress/primary-locale.ts#L34-L40)、[challenge-utils.ts:175-232,357-370](file://scripts/challenge-utils.ts#L175-L232)、[config.ts:79,105,127](file://.vitepress/challenge/config.ts#L79-L127) |
| **Q4** | **同意建議**（納 Z1～Z8；Z9、Z10 寫明不含） | 逐檔核對所有 CLI 與 `console.*`／`process.std*.write`，凍結清單沒有漏掉其他指令或模組。Z1～Z6 為既定出口補字（Z4～Z6 依 Q2），Z7／Z8 各為一行改動（`aggregate-cross-agent.ts:56`、`config.mts:29`），納入划算；Z9 列候選、Z10（含 `publish.mjs:444`）進 Not covered。另有四處屬既有 X12／X14／X15 範圍內、非新 Z 列但 test plan 漏點名：`keygen` 的 `wasm-opt failed`、`Template WASM not found`、`Challenge not found`，`blind` 的 `WXL_VERIFY_KEEP_ARTEFACTS=1` 與清理失敗 `err.message`，以及 `generate-redirects` 的 `platform/public not found`。 | [package.json:24-39](file://package.json#L24-L39)、[aggregate-cross-agent.ts:56](file://scripts/wxl-solver/aggregate-cross-agent.ts#L56)、[config.mts:29](file://.vitepress/config.mts#L29)、[challenge-keygen.ts:449-450,865,882](file://scripts/challenge-keygen.ts#L449-L450)、[challenge-verify-blind.ts:338,347](file://scripts/challenge-verify-blind.ts#L338-L347)、[generate-redirects.ts:733](file://scripts/generate-redirects.ts#L733) |
| **Q5** | **A**（照規格 X22，寫進發布說明） | `code` 與路徑已在 Node `ErrnoException` 堆疊第一行；`challenge-keygen.ts` 包裝的錯誤也把內層訊息寫進外層 `message`。另訂 `[cause]` 展開規則會引入循環與非 Error 原因等新規格，不值得。 | [traceability.md:467](file://.proj.specs/0012-links-names-and-consent/traceability.md#L467)、[challenge-keygen.ts:713,809](file://scripts/challenge-keygen.ts#L713) |
| **Q6** | **同意建議**（維持現狀、兩項皆列候選） | 循環參考（`&a [*a]`）在 `jsonStringifyEscaped` 回傳 `undefined` 時，應照今天拋錯走 X22（而非印出誤導性的 `undefined`），而且這規則要同時守住四處 YAML 值序列化（不只是 `challenge-validate.ts:410`）。Z9（`wasm-tools` stderr）不含題目值，列候選合理。 | [layout-error.ts:24-36](file://.vitepress/layout-error.ts#L24-L36)、[challenge-validate.ts:410](file://scripts/challenge-validate.ts#L410)、[challenge-numbers.ts:214](file://scripts/challenge-numbers.ts#L214)、[config.ts:105](file://.vitepress/challenge/config.ts#L105)、[challenge-keygen.ts:569](file://scripts/challenge-keygen.ts#L569) |
| **Q7** | **A**（不拆票，依七組推進，保留第 3 組切點） | 機制單一，拆票會加倍審查與第 8 階段成本並拖慢 T-0098；保留第 3 組後的既有切點已足夠控管規模（推論：須依表二調整 commit 順序，讓 `RedirectsError` 在第 3 組前就緒）。 | [T-0097-terminal-output-escaped.md:38](file://.proj.tickets/0012-links-names-and-consent/T-0097-terminal-output-escaped.md#L38)、[T-0097-questions.md:57-65](file://.proj.specs/0012-links-names-and-consent/review/T-0097-questions.md#L57-L65) |

---

### 表二：test plan 標記列與兩項核准

| 項目 | 判定 | 要改什麼／備註 |
|---|---|---|
| **★ C3** | **要改** | 依 Q2 改由 `fork-init.ts` 在 A11（`:1848`）與動態 import 失敗（`:2107`）依錯誤類別判斷並用 `relayedText`；補斷言「多行 `EACCES` 第一行接在 `: ` 後沒有 `  \| `、第二行起有 `  \| `」；「寫入失敗」明確區分 A 模式 `AnchorWriteError` 與 B 模式（走 D15）。 |
| **★ D8** | **要改** | 補上 `writeRedirects` 失敗（`:228`）兩例：外來系統錯誤獨立成行每行含第一行都有 `  \| ` 且結束碼 2；產生器自有錯誤照印無 `  \| `。（版面檢查 `:154` 接在 `Error: ` 後用 `relayedText`。） |
| **★ D9**（★／✎） | **要改**（✎ 通過） | ★ 部分：CLI `:739` 外來錯誤用 `relayedLines`（第一行也有 `  \| `），補測不經 `writeRedirects` 的 `--staged` 系統錯誤與 `:733` 的 `platform/public not found`；並斷言 `redirectsFor` 拋出外來錯誤時保持原文與 `code`（不污染 `create-wxl` `CW-E16`）。✎ 部分通過。 |
| **★ D12**（★／✎） | **要改**（✎ 通過） | 補「`analyze errors:` 同時含非 YAML 路徑錯誤（`App file not found` 帶 LF → `\n`）與 YAML 多行錯誤（保留換行加 `  \| `）」及「缺 `<slug>`／`--help` 多行不變」。其餘 ★ 與 ✎ 通過。 |
| **★ D13** | **要改** | 依 Q3 補齊預先跳脫例外測試（PL-E05／E06、IR1／IR2、`config.ts` 值、keygen stderr）；對帶內部欄位的 L2／L3／L4 與 multi-runtime `perAgent`/`aggregate` 斷言嚴格鍵集合（無內部欄位漏出）；補 `blind`（Z7）到 `verify --json` 完整來回的 `perAgent[].flag`/`reason` 還原原值。 |
| **★ D16** | **通過** | Z8（`SITE_BASE`）納入合理。 |
| **★ E-1**（★／✎） | **通過** | 逐條解碼在 Q1 選 A 或 C 行為一致；小補：明確保留既有的「合法空路徑」案例為結束碼 0，與壞 UTF-8 結束碼 1 區分。 |
| **★ E-3** | **要改** | 依 Q1 選 C，改斷言壞 UTF-8 那一條印 `LC_ALL=C printf '%q'` 加 ` (bash-quoted; paste it whole into bash or zsh)`，其餘合法路徑維持 plain form，輸出無跳脫集合碼位。 |
| **✎ C1、D7、D15、E-4** | **通過** | 皆有量測或覆寫表依據。（D7 另隨 Q2 補測 `create:challenge` W1 遇外來錯誤的 `relayedLines` 與自有錯誤照印。） |
| **不由測試涵蓋** | **要改** | 補列兩項：(1) 與規格 Not covered 對齊，納入 `create-wxl/scripts/`（含 `publish.mjs`）、`scripts/prose-audit/`、`scripts/verify-project.py` 及 git／Playwright 未轉送輸出；(2) 明寫 E-3 的非 UTF-8 檔名在 macOS（APFS）走不到 HK4，僅由 Linux CI 涵蓋。 |
| **順序與 commit** | **要改** | 修正兩個切分相依錯誤：(1) **E-1 的 ✎ 不能整包放第 1 組**——只有 BOM 案例在第 1 組變紅，「fails and prints none」兩例要等到第 6 組改 `--plain-form` 才改，放第 1 組會讓中間 commit 變紅；(2) **Q2 的 `RedirectsError` 必須在第 3 組（C3）之前落地**（建議把 `RedirectsError` 定義放進第 1 組 `layout-error.ts` 並把 D9 移至第 3 組前，或將 `D9` 排在 `D7、D8` 與 `C3` 之前），否則第 3 組切點無法獨立通過。 |

**範圍**：36 列均屬於 T-0097（對應 E1–E20、N25、G8），無須移列候選的列；Z7、Z8 屬一行收口留在本票合理，Q6 兩項與 Z10 維持排除。

---

### 反例（最多六項）

1. **`redirectsFor`/`writeRedirects` 出口預先跳脫導致 `create-wxl` 雙重跳脫與行首／行中錯位（嚴重度：高）**
   - **出錯的寫法**：依 Q2 原建議 A，在 `redirectsFor`/`writeRedirects` catch 外來錯誤並以 `relayedText(err.message)`（或 `relayedLines`）改寫後重拋。
   - **守不住的列**：B1、B3、C3、D7、D8、D9。
   - **要補的案例**：(a) B1／B3 補 `writeShortLinks` 遇 `redirectsFor` 拋出含 `U+202E` 與 LF 的系統錯誤，斷言 `CW-E16` 只有單層 `\u202e` 且不含 `  \| `；(b) D7／D8 補 W1 遇多行系統錯誤（第一行起皆有 `  \| `，結束碼 2）與自有錯誤（無 `  \| `）；(c) C3 斷言 A11 多行系統錯誤第一行無 `  \| `、第二行起有 `  \| `；(d) D9 補 `--staged` 系統錯誤走 `:739` 有 `  \| `。

2. **HK4 批次輸出在迴圈提早返回時漏印，或覆蓋 `result=1` 誤刪老師的 stash（嚴重度：高）**
   - **出錯的寫法**：將 [pre-commit.sh:474-495](file://scripts/pre-commit.sh#L474-L495) 兩迴圈改為結尾批次呼叫 `--plain-form`，但未在 `:478`（寫 `$WORK/remove` 失敗）或 `:493`（`cp -p` 失敗）的 `|| return 1` 前沖出已收集行；或批次印出改寫了 `result`／`$?`，導致 `not put back` 發生後 `restore_entry` 仍回 0，進而執行 `dropped` 刪掉 stash entry。
   - **守不住的列**：E-2。
   - **要補的案例**：E-2 拆出兩例：(a) 第二迴圈第一檔 `behind_link`（`not put back`）、第二檔 `cp -p` 失敗，斷言印出第一檔 HK4、結束碼非 0、且 stash entry 仍保留（印出 W9）；(b) 單純 `not put back`（無 `cp` 失敗）時，斷言 stash entry 仍保留不被 drop；第一迴圈遇寫入 `$WORK/remove` 失敗前已收集的 `left alone` 亦同。

3. **對工具自己的多行訊息誤套 `plainForm`，或對已跳脫欄位重複套 `jsonStringifyEscaped`／`relayedText`（嚴重度：高）**
   - **出錯的寫法**：在輸出端直接寫 `console.error(plainForm(result.message))`（如 [challenge-retype.ts:427](file://scripts/challenge-retype.ts#L427) 的多行 `refused(faults)`、[fork-init.ts:2116](file://scripts/fork-init.ts#L2116) 的 `FA0`、[challenge-verify.ts:582](file://scripts/challenge-verify.ts#L582) 的 help），把工具自己的換行變成字面 `\n`；或對已跳脫的 `source_visible`/`source_files` 再包一層 `jsonStringifyEscaped`、或在 `create-translation.ts:195` 對 `checkBrief` 結果再套 `relayedText`。
   - **守不住的列**：C3、D3、D10、D11、D12。
   - **要補的案例**：(a) D11 補多條 WP 拒絕（含惡意 slug）與缺 `<slug>` help，逐位元組斷言行間為真正 LF；(b) D12 補缺 `<slug>`／`--help` 多行不變；(c) C2 補多條壞路徑的 `FA0` 經 CLI 輸出仍為多行；(d) D3（`source_visible`）與 D10（`source_files` 非陣列）輸入含 `"` 與 `U+202E` 的值，逐位元組斷言不出現雙重跳脫（`\\u202e`）。

4. **內部欄位漏進 `--json`，或 `blind` 在產出端預先跳脫破壞 `perAgent` 還原原值（嚴重度：中高）**
   - **出錯的寫法**：`formatJson`（[challenge-verify.ts:554-568](file://scripts/challenge-verify.ts#L554-L568)）用 `{ ...r }` 展開，或把內部標記塞進 `perAgent`／`aggregate`（`:563-564` 原樣複製）；或 `challenge-verify-blind.ts` 在 `runOneRuntime`／`compareToCanonical` 就對 `flag`/`reason` 套 `plainForm`，使 `--json` 讀回代碼而非原值。
   - **守不住的列**：D13。
   - **要補的案例**：D13 補：(a) L2（`analyze errors:`、keygen stderr）、L3（playwright stderr）、L4（單一與多 runtime）全部設內部欄位後，對每一層與 `perAgent`/`aggregate` 斷言 `Object.keys` 嚴格等於白名單；(b) multi-runtime 下 agent 回傳含 `U+009B`/`U+202E` 的 flag，經 `blind`（`WXL_VERIFY_BLIND_JSON=1`）再經 `verify --json`，斷言 JSON 位元組無跳脫集合碼位且 `JSON.parse` 還原 `perAgent[].flag` 與 `reason` 原值。

5. **`challenge:analyze` 與 L2 `analyze errors:` 把非 YAML 路徑裡的 LF 誤當轉送換行切斷（嚴重度：中高）**
   - **出錯的寫法**：[challenge-analyze.ts:476](file://scripts/challenge-analyze.ts#L476) 與 [challenge-verify.ts:349](file://scripts/challenge-verify.ts#L349) 把 `validateChallenge` 的所有錯誤一概套 `relayedText`，使不存在的 `app: "a\nb.py"` 產出的 `App file not found: .../src/a\nb.py` 被拆成兩行 `  \| b.py` 而非單行 `a\nb.py`（違反 X7／X9）。
   - **守不住的列**：D4、D12。
   - **要補的案例**：D4 與 D12 各補「宣告不存在且檔名含 LF 與 `U+202E` 的 `app`（`App file not found`）」，斷言路徑中 LF 印成字面 `\n`（不折行出 `  \| `），同時保留 YAML 多行解析錯誤的換行與 `  \| `。

6. **循環參考在 `challenge-validate` 以外三處靜默印出 `undefined`，與未點名的既有出口漏跳脫（嚴重度：中）**
   - **出錯的寫法**：只保護 [challenge-validate.ts:410](file://scripts/challenge-validate.ts#L410)，但在 [challenge-numbers.ts:214](file://scripts/challenge-numbers.ts#L214)、[config.ts:105](file://.vitepress/challenge/config.ts#L105)、[challenge-keygen.ts:569](file://scripts/challenge-keygen.ts#L569) 直接改用 `jsonStringifyEscaped` 而未處理 `undefined`；另外漏改 D9／D10／D14 未點名的 `Challenge not found`（`challenge-keygen.ts:882`）、`Template WASM not found`（`:865`）、`wasm-opt failed`（`:450`）、`platform/public not found`（`generate-redirects.ts:733`）與 `WXL_VERIFY_KEEP_ARTEFACTS=1`（`challenge-verify-blind.ts:338`）。
   - **守不住的列**：D3、D9、D10、D14。
   - **要補的案例**：(a) D3 補全樹編號 `number: &a [*a]` 與 `source_visible: &a [*a]`（D10 補 `source_files: &a [*a]`）皆拋錯走 X22、不印 `undefined`；(b) D9、D10、D14 補齊上述五處出口案例。

---

### 規格要改的句子（只列作者沒列到的）

1. **`Exits` 的 X2／X23**（[traceability.md:436-437](file://.proj.specs/0012-links-names-and-consent/traceability.md#L436-L437)）：作者在 Q2 漏了 X2——`create:challenge` 的 W1（`the redirects generator's message`）只在是產生器自有錯誤時為 `own lines`，遇到系統等外來錯誤時為 `relayed`（與 X24 對稱）。
2. **`Schemas` 的 `challenge:verify --json` 與 E12**（[traceability.md:308,539](file://.proj.specs/0012-links-names-and-consent/traceability.md#L308)）：把「the runners keep values as they are, and only the printing escapes」修正為準確敘述——`slug`、`hints`、`perAgent[].flag` 與 runner 原始訊息讀回原值；預先組句已跳脫的訊息（PL-E05／E06、AF1～AF8 的值／路徑／錯誤碼、IR1／IR2、`config.ts` 的驗證值）及本專案子行程（keygen、blind）自身已跳脫的 stderr，在 `reason` 裡維持其產出格式。
3. **`Exits` 的 X12**（[traceability.md:449](file://.proj.specs/0012-links-names-and-consent/traceability.md#L449)）：補上 `cleanupQuietly` 清理失敗時的系統錯誤訊息（`challenge-verify-blind.ts:347`）之形式（`plain` 或 `relayed`）。
4. **`Exits` 的 X7**（[traceability.md:443](file://.proj.specs/0012-links-names-and-consent/traceability.md#L443)）：明確寫出 `validation errors` 裡只有 YAML 解析錯誤為 `relayed`，路徑錯誤（`App/Flag file not found`、`src/ directory not found`）為 `plain`（LF 寫成 `\n`）。
5. **`Overridden contracts`**：補進 `0012 R10`（`--plain-form` 非 UTF-8 改為逐條解碼、且 `redirects.test.ts` 的 BOM 案例改為 `\ufeff`）、`0012 TQ16-D` 的舊測試期望值，以及 `write-path-commands.test.ts` U1 的堆疊前綴變更。

這份 test plan **補齊上述項目後即可定案**：(1) 依 Q1 選 C 更新 E-3 與第 0 組規格；(2) 依 Q2 改由各印出端判斷並補齊 C3、D7、D8、D9、B1／B3 的案例；(3) 依 Q3 修正 E12／Schemas 例外範圍並補齊 D13 的鍵集合與 multi-runtime 來回案例；(4) 依反例 2～6 補齊 E-2、D3、D4、D10、D11、D12、D14 的缺口；(5) 修正「不由測試涵蓋」與「順序與 commit」的兩處相依切分（E-1 的 ✎ 拆分，以及 `RedirectsError`／D9 移至 C3 之前）。
