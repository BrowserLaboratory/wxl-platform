1. **投 A。** Node 的 `parseArgs` 訊息屬外來文字；[名詞表與 D18](.proj.specs/0012-links-names-and-consent/traceability.md:36) 要求這類錯誤訊息以 relayed text 印出，但 X1、X4 目前寫成 plain；兩個指令也都直接印出未標記的訊息（[challenge](scripts/create-challenge.ts:335)、[translation](scripts/create-translation.ts:139)）。**推論：**A 保留 Node 三行提示的閱讀方式，並讓後兩行有標記，符合 [E19](.proj.specs/0012-links-names-and-consent/traceability.md:639)；C 容許偽裝工具訊息。B 也能阻止偽裝，但會把提示壓成一行。

2. **其他指令：**`challenge:retype`、`challenge:verify` 的 Node parser 錯誤走外層 stack，依 X22 轉送；各自組成的引數錯誤仍依 X13、X9（[retype](scripts/challenge-retype.ts:430)、[verify](scripts/challenge-verify.ts:587)）。`redirects:generate` 在 `try` 之前解析引數，錯誤屬 X22，X15 管 `try` 內的錯誤（[程式](scripts/generate-redirects.ts:682)、[X22](.proj.specs/0012-links-names-and-consent/traceability.md:387)）。`fork:init` 把 `ERR_PARSE_ARGS_*` 改寫成自己的 `ForkInitArgError`，依 X18 印出；其他未處理錯誤才走 X22（[程式](scripts/fork-init.ts:542)）。**推論：**選 A 後，各指令按「外來訊息／自行組成的訊息」分流一致；X9、X13、X15、X18、X22 不必改。

3. **補三個案例：**

   - 兩個 `create:*` 的 `--name --locale` 類型錯誤：首行接 `Error: `，其餘兩行各有 `  | `；更新 [T1 (9)](tests/unit/scripts/create-translation-run.test.ts:430)。
   - 未知選項含 LF 與假的 `[pre-commit] ✓ demo`：假訊息只能出現在帶 `  | ` 的續行。
   - 自行組成的 `Invalid --name` 含 LF：仍用 plain，不因共用 `catch` 而被轉送。

4. **規格文字：**[X1、X4](.proj.specs/0012-links-names-and-consent/traceability.md:363) 將「Node's argument errors」從 plain 拆出，改寫為「relayed text，接在 `Error: ` 後；第一行不加標記，後續行加 `  | `；用法說明維持工具自己的行」。D18 的無 stack 錯誤例子補列 `create:challenge`；E19 的輸入補列兩個 `create:*` 的含 LF 假工具行，預期該行前有 `  | `。既有名詞定義及 E8、E9 已涵蓋此形式，無須改列。