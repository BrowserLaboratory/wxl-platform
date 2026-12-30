### 1. 投票：**A**
- **符合名詞表與 D18**：Node 的 `parseArgs` 訊息並非本專案撰寫，屬 relayed text（[traceability.md:45](file://.proj.specs/0012-links-names-and-consent/traceability.md#L45)、[traceability.md:72](file://.proj.specs/0012-links-names-and-consent/traceability.md#L72)），直接沿用既有 `relayedText`（[.vitepress/layout-error.ts:76-87](file://.vitepress/layout-error.ts#L76-L87)），且接在 `Error: ` 後與 X24 的版面檢查外來錯誤一致（[traceability.md:364](file://.proj.specs/0012-links-names-and-consent/traceability.md#L364)）。
- **兼顧 E19 與可讀性**：C 讓含換行引數偽造工具行，違反 E19（[traceability.md:629](file://.proj.specs/0012-links-names-and-consent/traceability.md#L629)）；B 把老師常遇到的三行 ambiguous 提示壓成含兩個 `\n` 的長單行，背離 R9 保留多行可讀性的理由（[traceability.md:94](file://.proj.specs/0012-links-names-and-consent/traceability.md#L94)）。
- **改動集中且不破單行相容**：A 與 B 同樣須改 T1 (9) 第 4 例（[create-translation-run.test.ts:360-363](file://tests/unit/scripts/create-translation-run.test.ts#L360-L363)）；由讀碼推論，單行 `parseArgs` 錯誤在無集合碼位時經 `relayedText` 逐位元組不變，兩指令只須在 `catch` 處區分自訂錯誤與 `parseArgs` 錯誤（[create-challenge.ts:361-377](file://scripts/create-challenge.ts#L361-L377)、[create-translation.ts:47-63](file://scripts/create-translation.ts#L47-L63)、[create-translation.ts:134-140](file://scripts/create-translation.ts#L134-L140)）。

### 2. 其他四個指令的檢查結果
- **`challenge:retype`（X13、X22）**：`parseRetypeArgs` 未接 `parseArgs` 錯誤（[challenge-retype.ts:74-85](file://scripts/challenge-retype.ts#L74-L85)），落入 `main` 最外層 `catch` 印堆疊並以 3 結束（[challenge-retype.ts:432-442](file://scripts/challenge-retype.ts#L432-L442)）；依 X13／X22 為 **relayed**（每行 `  | `）。
- **`challenge:verify`（X9、X10、X22）**：`parseVerifyArgs` 未接 `parseArgs` 錯誤（[challenge-verify.ts:135-147](file://scripts/challenge-verify.ts#L135-L147)），落入 `main` 最外層 `catch` 印堆疊並以 1 結束（[challenge-verify.ts:589-599](file://scripts/challenge-verify.ts#L589-L599)）；依 X10／X22 為 **relayed**（每行 `  | `），X9 僅列自訂引數值。
- **`redirects:generate`（X15、X22）**：`parseArgs` 位於 `try` 之前（[generate-redirects.ts:682-692](file://scripts/generate-redirects.ts#L682-L692)），X22 已明定其引數錯誤歸 X22（[traceability.md:380](file://.proj.specs/0012-links-names-and-consent/traceability.md#L380)），為 **relayed**（堆疊每行 `  | `）。
- **`fork:init`（X18）**：`parseForkInitArgs` 攔截全部 `ERR_PARSE_ARGS_*`，由 `rewrapParseArgsError` 改寫成自訂單行 `ForkInitArgError` 並以 `quotedForm` 跳脫（含 ambiguous 與未知格式備援，[fork-init.ts:413-446](file://scripts/fork-init.ts#L413-L446)、[fork-init.ts:580-588](file://scripts/fork-init.ts#L580-L588)），屬 X18 的 **quoted**（推論：未測實機，由分支與正規式判讀已宣告旗標皆純 ASCII）。
- **一致性與是否改列**：選 A 後，凡印出 Node 原文的五個指令一律為 **relayed**，唯一改寫訊息的 `fork:init` 為 **quoted**，無指令以 plain 或原文印出 Node 錯誤（印訊息／印堆疊／改寫的差異屬既有 CLI 設計）。**X9、X13、X15、X18、X22 皆不需修改**。

### 3. 選 A 要補的案例（三個）
1. **三行 ambiguous 錯誤**：`create:challenge --name --backend php`（新增）與 `create:translation --name --locale en`（更新 T1 (9) 第 4 例），驗證第 1 行接在 `Error: ` 後無標記、第 2–3 行皆以 `  | ` 開頭、後接用法行、exit 1、未寫檔。
2. **引數換行偽造行（E19）**：兩指令傳入含 LF 與方向／控制字元的未知選項（如 `--x\n[pre-commit] ✓ demo\u202e`），驗證第 2 行開頭必為 `  | `、無任何一行直接以 `[pre-commit] ✓` 開頭，且無集合內碼位外洩。
3. **自訂引數錯誤不誤折成轉送行**：兩指令傳入 `--name 'a\nb'`（`create:translation` 另帶 `--locale en`），驗證 `Invalid --name …` 維持單行（`create:challenge` 採 X1 plain、`create:translation` 採 X3 quoted，換行寫成 `\n` 而非拆出 `  | `）。

### 4. 規格要改的列與文字（[traceability.md](file://.proj.specs/0012-links-names-and-consent/traceability.md)）
- **Vocabulary `relayed text`**（L45）：舉例補 `Node's argument errors`（`…, git's stderr, Node's argument errors, an error's stack.`）。
- **X1**（L359）：Outside values 刪去 `Node's argument errors`，改為 `--name`, `--backend`, `--difficulty`; GI1–GI3's paths, sources and patterns; the paths and codes of WP1–WP5｜Form 維持 `plain`。
- **X23**（L361）：Outside values 改為 `Node's argument errors; keygen's output after it failed; GI2's text`｜Form 改為 `relayed, after Error: ; relayed; relayed`。
- **X4**（L363）：Outside values 刪去 `Node's argument errors; `，改為 `GI1–GI3's paths, sources and patterns`｜Form 維持 `plain`。
- **X24**（L364）：Outside values 開頭補 `Node's argument errors; `｜Form 開頭補 `relayed, after Error: ; `。
- **Overridden contracts**（L390–L436 補一列）：Contract `0011 T1 (9)'s fourth case in create-translation-run.test.ts (--name followed by a flag)`｜Was `Node's three-line parseArgs message printed as it is`｜Now `relayed text after Error: (lines 2–3 carry   | ) (X24)`。（E9 已含「the mark of relayed text」；[spec.en.md](file://.proj.specs/0012-links-names-and-consent/spec.en.md)／[spec.zh-TW.md](file://.proj.specs/0012-links-names-and-consent/spec.zh-TW.md) 未點名 X1／X4，內文不需改。）
