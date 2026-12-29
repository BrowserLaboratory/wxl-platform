> 委員會第三次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 51 處。提問見 [`questions-2.md`](../questions-2.md)。

### Q8

- **票**：**A**
- **理由**：跳脫函式只有數十行純邏輯且規則極少變動，在 [scripts/fork-init.ts](../../../../scripts/fork-init.ts) 保留逐字副本並以單元測試比對三份實作輸出一致，完全沿用 `LOCALES` 的既有做法，實作與維護成本最低。發布流程、`dist/source.json` 格式、create-wxl 完整性檢查與 0005 契約都不必動。對老師而言，不論透過 `npm create wxl` 或 `pnpm fork:init` 都能獲得一致的終端跳脫保護，也不會引入額外的打包與載入風險。
- **證據**：
  - [create-wxl/src/publish.mjs:215-253](../../../../create-wxl/src/publish.mjs#L215-L253)（`prepareDist` 將 `scripts/fork-init.ts` 單檔去型別輸出為 `dist/fork-init.mjs`，並寫入單一 `engineSha256`）
  - [create-wxl/bin/create-wxl.mjs:72-95](../../../../create-wxl/bin/create-wxl.mjs#L72-L95)、[create-wxl/src/run.mjs:33-50](../../../../create-wxl/src/run.mjs#L33-L50)（`bin` 在 step 2 驗雜湊前就動態載入 `dist/fork-init.mjs`，`validateSourceRecord` 以單檔 `deps.engineFile` 核對 `source.engineSha256`）
  - [scripts/fork-init.ts:96-103](../../../../scripts/fork-init.ts#L96-L103)、[scripts/fork-init.ts:248-277](../../../../scripts/fork-init.ts#L248-L277)（`LOCALES` 已採用逐字副本加測試比對的模式，且 `validateCharacterRuleValue` 已內建同一組 Unicode 類別判斷）
  - [create-wxl/src/text.mjs:18-41](../../../../create-wxl/src/text.mjs#L18-L41)、[.vitepress/layout-error.ts:15-43](../../../../.vitepress/layout-error.ts#L15-L43)（現有兩份跳脫實作都小巧無外部相依）
- **反對其他選項的最強理由**：選項 B 為了幾十行純函式就破壞引擎單檔打包、`source.json` 結構、`checkPublish`（X8）與 `validateSourceRecord` 的既有契約，改動與回歸面遠大於收益。選項 C 要修改 `parseForkInitArgs` 與 `runForkInit` 的既有公開介面（0004-S1／0005-S1），且參數若可省略就可能因漏傳而印出原始控制字元，違背 fail-closed 原則。
- **題目有沒有錯漏**：有兩處小誤：
  1. 選項 B 說發布檢查「X7、X8、`engineSha256`」都要改，但 [create-wxl/src/publish.mjs:395-419](../../../../create-wxl/src/publish.mjs#L395-L419) 的 **X7** 只驗證 `git archive`、P1–P4 與 `assertReleaseRedirects`（使用 `dist/redirects/`），並不檢查 `dist/fork-init.mjs` 或 `engineSha256`；受影響的是 **X8**（[create-wxl/src/publish.mjs:277-284](../../../../create-wxl/src/publish.mjs#L277-L284)、[create-wxl/src/publish.mjs:421-438](../../../../create-wxl/src/publish.mjs#L421-L438)）與 `create-wxl/src/run.mjs:33-50` 的 `validateSourceRecord`。
  2. 選項 B 稱引擎是 `bin`「最先載入的檔」，實際上 [create-wxl/bin/create-wxl.mjs:72-95](../../../../create-wxl/bin/create-wxl.mjs#L72-L95) 會先載入 `../src/run.mjs` 與 `../src/git-runner.mjs`，`dist/fork-init.mjs` 是 `dist/` 裡最先載入的檔（早於 step 2 雜湊驗證與 step 9 才載入的 `loadRedirects`，[create-wxl/bin/create-wxl.mjs:106-109](../../../../create-wxl/bin/create-wxl.mjs#L106-L109)）。另證據欄寫「0005 的 D10」，實際上該規則記錄在 [create-wxl/src/text.mjs:18](../../../../create-wxl/src/text.mjs#L18) 的註解，不在 [.proj.specs/0005-create-wxl/traceability.md:30-42](../../../../.proj.specs/0005-create-wxl/traceability.md#L30-L42) 的決議表裡。

---

### Q9

- **票**：**B**
- **理由**：`pnpm challenge:analyze` 的定位是查看題目內容與設定的檢視指令，而非閘門；維持驗證失敗回傳 1、分析結果一律印出並回傳 0，可保留既有的對外 CLI 契約與單元測試，實作與維護成本最低。真正把關的 `challenge:verify` L2 與 pre-commit hook 都是直接呼叫 `analyzeChallenge()` 函式而非執行這個 CLI，兩邊都會確實擋下 finding。對老師而言，執行 `challenge:analyze` 檢視全部題目時仍能一次看到每題的 `Findings:`、`Hints:` 與彙整表，不必擔心某題有 finding 就中斷既有腳本或改變習慣。
- **證據**：
  - [scripts/challenge-analyze.ts:14](../../../../scripts/challenge-analyze.ts#L14)、[scripts/challenge-analyze.ts:384-438](../../../../scripts/challenge-analyze.ts#L384-L438)（CLI 只在 `range.json` 不可用、找不到題目或 `validateChallenge` 失敗時 `process.exit(1)`，分析完畢結束碼為 0）
  - [scripts/challenge-verify.ts:32-36](../../../../scripts/challenge-verify.ts#L32-L36)、[scripts/challenge-verify.ts:304-312](../../../../scripts/challenge-verify.ts#L304-L312)、[scripts/challenge-lint-staged.ts:20-24](../../../../scripts/challenge-lint-staged.ts#L20-L24)、[scripts/challenge-lint-staged.ts:111-120](../../../../scripts/challenge-lint-staged.ts#L111-L120)（L2 與 hook 皆直接 import 函式）
  - [README.md:83](../../../../README.md#L83)（將 `pnpm challenge:analyze` 定義為「列出一題的內容與設定」）、[.github/workflows/quality-gates.yml](../../../../.github/workflows/quality-gates.yml)、[.github/workflows/release.yml](../../../../.github/workflows/release.yml)（CI 均未執行 `challenge:analyze`）
  - [.proj.specs/0012-links-names-and-consent/committee/decision.md:50](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md#L50)（D7 僅規範 verify 與 hook）
- **反對其他選項的最強理由**：選項 A 改動了一個既有對外指令的結束碼語意，超出 D7 僅要求 verify 與 hook 一致的決議範圍，對 CI 與閘門都沒有增加任何防護。
- **題目有沒有錯漏**：有輕微漏引：[scripts/challenge-analyze.ts:14](../../../../scripts/challenge-analyze.ts#L14) 的完整原文是 `Exit code 0 on success, 1 on validation failure or an unusable range.json.`，且 [scripts/challenge-analyze.ts:397-400](../../../../scripts/challenge-analyze.ts#L397-L400) 在找不到題目（`challenges.length === 0`）時同樣以 1 結束。

---

### R9

- **票**：**同意但要修改**：(1) 保留換行僅限轉送文字，但每一個續行（換行後的第 2 行起，或整個轉送區塊的每一行）必須加上固定的非空縮排／前綴（例如 `    | `），不得從第 0 欄開始；(2) 修正 R9 的理由，拿掉「被轉送輸出的工具自己會跳脫名稱，名稱無法在那裡多加一行」這句不符事實的說法。
- **理由**：會偽造訊息，而且需要固定前綴或縮排。`yaml` 套件的錯誤訊息會直接引用 `challenge.yaml` 或說明頁 frontmatter 的多行原文（[scripts/challenge-validate.ts:68-73](../../../../scripts/challenge-validate.ts#L68-L73)），加上 `challenge-validate.ts:402`、`challenge-lint-staged.ts:153`、`challenge-verify.ts:513` 都只在第一行加前綴，保留 LF 而不加續行前綴會讓靶場檔案內容從第 0 欄印出 `[pre-commit] ✓ <slug>` 或 `verified: ...` 偽造工具狀態行。此外 X6／X10／X14 轉送的包含 `yaml`、`wasm-tools`、`playwright` 與 `err.stack`（[.proj.specs/0012-links-names-and-consent/traceability.md:275, 279, 283](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L275)），它們並非「會自己跳脫名稱的工具」，因此續行加固定縮排／前綴才能兼顧程式碼框與 stack 的可讀性及防偽造邊界（同步更新 `traceability.md:37, 86, 469-470`）。

---

### R10

- **票**：**同意但要修改**：(1) 在「Canonical strings」補上 Node 無法啟動時 **HK3** 與 **HK4** 不印路徑的確切標準句子（目前兩列皆缺）；(2) R10 的指向補上 **HK3**（不只 HK4），並明寫產生器為此新增的入口使用 **plain form**，而非 W4 現有 `untrackedLines` 呼叫的 `escapeName`（name form）。
- **理由**：把 hook 裡的外部路徑交由 `scripts/generate-redirects.ts` 產生整句並直接輸出到 stderr，比在 bash 裡實作 Unicode 跳脫或用 `$(...)` 承接安全（避免尾端換行被吃掉），且 Node 無法啟動時不印路徑符合 fail-closed 原則（[scripts/pre-commit.sh:276, 289, 621](../../../../scripts/pre-commit.sh#L276)）。但 W4 的現有 helper（[scripts/generate-redirects.ts:572, 603-611](../../../../scripts/generate-redirects.ts#L572)）用的是會跳脫 `"` 與 `\` 的 `escapeName`（name form），與 X21、HK4、E16 要求的 plain form（[.proj.specs/0012-links-names-and-consent/traceability.md:202, 290, 478](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L202)）不同；而且 E16 與 X21 都涵蓋 HK3 的 `<file>`（含 `TMPDIR`），卻未定義 Node 無法啟動時 HK3 與 HK4 實際應印出的無路徑文字（[traceability.md:87, 201-202, 478](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L87)）。

---

### R11

- **票**：**同意**
- **理由**：`import uvicorn` 單獨出現不該列為 finding，應留給 L3 處理。補量已證明 `import uvicorn` 失敗的原因是 `ModuleNotFoundError`（未宣告進 `packages` 的套件載入錯誤），一旦宣告進 `packages` 該 import 就會成功，真正與瀏覽器執行環境本質不相容的是啟動伺服器的 `uvicorn.run(` 呼叫（[.proj.specs/0012-links-names-and-consent/review/measure-server-start.md:33-46](../../../../.proj.specs/0012-links-names-and-consent/review/measure-server-start.md#L33-L46)）。VA1 已經明確指示連同 `import uvicorn` 一併移除（[.proj.specs/0012-links-names-and-consent/traceability.md:209](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L209)），涵蓋了常見的成對寫法；單獨殘留的 `import uvicorn` 交由 L3 抓出，能守住 D7／Q1 只抓伺服器啟動呼叫的界線，避免靜態分析膨脹成 Python import 語法檢查（[traceability.md:88, 147-150, 488](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L88)）。

---

### 其他

1. **凍結的「Exits」清單漏列 git 忽略規則與 stderr 輸出，且 X7 對 YAML 驗證錯誤的分類與 X6 矛盾**：[.proj.specs/0012-links-names-and-consent/traceability.md:266](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L266) 宣告 Exits 清單已凍結，但 `X1`–`X6`（[traceability.md:270-275](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L270-L275)）全未列出 `GI1`、`GI2`、`GI4`（[traceability.md:165-168](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L165-L168)）印出的 git `<source>`、`<pattern>` 與 stderr `<<text>>`，與 `N25`（[traceability.md:374](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L374)）及 `TB5`（[traceability.md:328](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L328)）矛盾；同時 `X7`（[traceability.md:276](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L276)）把 `challenge:analyze` 的 `validation errors` 歸為 `plain`，但 [scripts/challenge-analyze.ts:121-122](../../../../scripts/challenge-analyze.ts#L121-L122) 透過 `parseYamlStrict` 回報的是多行 YAML 訊息，與 `X6`（[traceability.md:275](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L275)）將 `YAML messages` 歸為 `relayed` 衝突。
2. **VA4 未定義「同時有 finding 與 hint」時 hook 的輸出格式，與 V6、D22 矛盾**：`VA4`（[.proj.specs/0012-links-names-and-consent/traceability.md:212](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L212)）只寫了 `[pre-commit] ✗ <slug>` 搭配 `  - ` + VA1，以及 `[pre-commit] ✓ <slug>` 之後印 `  hint: ` + VA2，漏掉失敗分支（`✗`）同時有 hint 時如何印出；這與 `V6`（[traceability.md:490](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L490)）要求兩邊都要同時印出 finding 與 hint 及 `D22`（[traceability.md:65](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L65)）不一致（對照 `VA3` 與 `Schemas`，[traceability.md:211, 220](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L211) 都有涵蓋失敗時的 hint）。
3. **NM1～NM5 寫死字面 `"dist"`，與 D2、N11 的「單一保留名稱常數」自相矛盾**：`D2`（[.proj.specs/0012-links-names-and-consent/traceability.md:45](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L45)）與 `N11`（[traceability.md:360](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L360)）要求把新名稱加入共用常數時三個地方都要拒絕，但 `NM1`、`NM2`、`NM3`、`NM5`（[traceability.md:160-164](../../../../.proj.specs/0012-links-names-and-consent/traceability.md#L160-L164)）全部寫死 `"dist"` 與 `platform/challenge/dist/` 而非 `<"slug">`／`<slug>`；若照標準字串逐字實作，新增進常數的保留名稱被拒絕時會印出錯誤的 `"dist"`。
