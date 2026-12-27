# T-0088 第 6 階段審查原文：第 1 輪，塊 A，Spec

`harness-reviewer` 在 2026-12-27 對 `24f2536..53e0de2` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

# Spec 面向審查：T-0088 塊 A（`fork:init --primary-locale`）

## 範圍與做法

- 範圍：base 是 `24f2536`，HEAD 是 `53e0de2`，只包含已 commit 的變更（manifest 寫明工作區與 index 都是乾淨的），檔案是 `scripts/fork-init.ts` 與 `tests/unit/scripts/fork-init.test.ts`。
- 對照的依據：`spec-rows.md`、`traceability.md` rev 4.9，以及票卡的 Block A 測試計畫（A1–A24、MA1–MA50）與 Limits。
- 驗證方式：全部靠讀程式碼與推演。我手上沒有 shell，沒有執行任何測試或 mutation。
- 判定為塊 C 而不列為缺漏的部分（traceability C9／票卡 C4）：`treeError` 的註解（「only parseForkInitArgs throws」）、檔頭的 usage 與 Modes 說明、`:457` 的「--site-name validated last」。H1–H8 也不列。

## 結論摘要

沒有找到違反 spec 列的 high 或 medium 問題。以下各項都確認符合：
- 檢查順序：A1 → A9 → template → A2–A5 → A6 → A10 → A7 → A8 → A11。
- 寫入順序：其他檔案 → workflow → `range.json` → `_redirects`。
- A10 五列的編輯表、dry-run、失敗後重跑可以收斂、TB3 的界線。
- create-wxl 不受影響。

以下的發現都是 low，多數是測試覆蓋比計畫少，或是防禦深度上的缺口。

## 逐列對照（通過的）

- **F1–F5**：`fork-init.ts:461-467` 是精確比對，放在最後驗證，訊息用 `JSON.stringify` 引號包起來。`:386` 的 T50 清單順序正確。測試把 15 個子集都改成精確比對，比原本的 `toContain` 更嚴格，也符合 F4。
- **F6**：`:1568-1573` 產生三行格式，警告字串與 spec 一字不差。
- **F7–F9**：`withPrimaryLocale`（`:1149-1194`）的推演結果：
  - 字串 token 是 unrolled 的寫法，不會發生回溯爆炸。
  - JSON.parse 接受過的文字裡，字串以外只有 ASCII。latin1 與 UTF-8 對 `"` 和 `\` 的切分一致，因為 WHATWG decoder 不會吞掉 ASCII byte，所以非 UTF-8 的位元組可以保留。
  - 重複的 key 取最後一個。用 `\u` 跳脫的 key 經 `JSON.parse(token)` 解碼後再比對。巢狀的 `primaryLocale` 只在 depth ≥ 2，不會被當成頂層的 key。
  - `__proto__`：JSON.parse 與 spread 都用 CreateDataProperty，所以 `__proto__` 會是自有屬性，`isDeepStrictEqual` 比對時有算進去。
  - 第 1 列（已經相等就不寫）、第 2 列（換掉值的第一個到最後一個位元組）、第 3／4 列（`\r?\n[ \t]*$` 判斷 key 是否獨佔一行）、第 5 列（`firstLineEnding`）都與表格相符。spec 的四個例子我都手推過，都對。
- **F10**：`readRangeJson`（`:1114-1129`）用 `lstat` 擋掉連結、資料夾、FIFO。`Buffer.toString('utf8')` 不會去掉 BOM，所以 BOM 會讓 parse 失敗。parse 錯誤一律換成固定訊息。深巢狀時比對爆 stack 會被 `:1138` 接住，回報「could not be edited」。
- **F11／L12 後半**：沒帶旗標時，A10、A11 都不會執行，`writePrimaryLocale` 維持 no-op，`redirectsFor` 也不會被呼叫。
- **F12**：`applyEdit` 先把檔案列入 `changedFiles`，看到 dry-run 就直接 return。`writeAnchorFile` 不會被叫到，所以不會建出 `platform/public/`。
- **F13／F15**：兩個檔案在 `:1821` 才寫，排在 workflow 之後。寫入失敗會走 `AnchorWriteError` 的 tree error，訊息要使用者重跑同一個指令。
- **F14**：根目錄 suite 的兩個測試都有比對順序。
- **F16**：`:1930-1938` 只在有旗標時才動態 import，失敗時印出 spec 的字串並以 exit 1 結束。檔案的 static import 只多了 `isDeepStrictEqual`，符合 D8。
- **L10／L11／L13**：訊息前綴是 `A11: platform/public/_redirects: `。D24 由產生器的 `refuseLinkedTarget` 負責，產生器的程式碼我讀過。
- **L12**：`:1229-1231` 的檢查在任何讀寫之前就 throw。
- **TB3**：沒有任何路徑會把 `range.json` 的內容印出來。沒有路徑跟著 `range.json` 的連結讀寫。寫入時是先寫 tmp 再 rename，hard link 不會被寫穿。寫出的內容由 `isDeepStrictEqual` 保證只多了這一個 key。
- **create-wxl**：
  - `questions.mjs:111` 的 `ENGINE_ARGV_ORDER` 不含 `primary-locale`，所以 `run.mjs:403` 拿到的 `setupArgs.primaryLocale` 一定是 undefined，不帶 `redirectsFor` 呼叫也不會 throw。
  - `publish.mjs:147-153` 的 `DYNAMIC_IMPORT` 檢查只套用在 redirects 的副本上。引擎裡的動態 import 在 `main` 中，import 引擎時不會執行。
  - type strip 只會遇到 `type`、`as const` 與型別註記，沒有 enum 或 parameter property。

## 發現（全部是 low）

1. **dry-run 對照的輸入比計畫少**
   - 依據：F12（「with an input of F10 or L11」）與計畫 A18（「every input of A11, two of A14, one of A15」，以及「the existing runRealAndDry helper gains redirectsFor and treeState」）。
   - 位置：`tests/unit/scripts/fork-init.test.ts:5621-5652`。
   - 證據：F10 的輸入只對照了 `{`、資料夾、`[]` 三種。連結、懸空連結、FIFO、BOM、空檔、尾逗號、註解、UTF-16、`5`、`null`、`"x"`、深巢狀都沒有 dry-run 對照。計畫說要擴充 `runRealAndDry`，實際上是另寫了 `dryRunAgrees`。
   - 影響：spec 的字面要求（至少一種輸入）有滿足，但比計畫少。如果 dry-run 在 lstat 或 parse 這段走了不同的路徑，現有測試抓不到。
   - 信心：高。

2. **F16 只在 `--experimental-strip-types` 下測**
   - 依據：F16 與 A23。
   - 位置：`fork-init.test.ts:5795-5818`，三個 F16 測試都用 `runCli`。
   - 證據：`pnpm fork:init` 實際用 tsx 執行（`package.json:37`）。A22 有測 tsx，A23 沒有。
   - 影響：tsx 下載入失敗時的 stderr 格式與 exit code 沒有被驗證。
   - 信心：中。

3. **產生器載入成功，但沒有 `redirectsFor` 這個 export 時，不會走 F16 的訊息**
   - 依據：F16（「when it cannot be loaded」）。
   - 位置：`scripts/fork-init.ts:1930-1940`。
   - 證據：`({ redirectsFor } = await import(...))` 拿到 undefined 也不會報錯，接著 `runForkInit` 依 L12 throw。因為 `main` 現在是 `void main()`，這會變成 unhandled rejection，印出 stack trace 後以 exit 1 結束。
   - 影響：範圍限於產生器被改過或版本落後的靶場。老師會看到一段 stack，而不是標準訊息。
   - 信心：中。這個情境算不算「cannot be loaded」，需要使用者判斷。

4. **A11 的 catch 把 `redirectsFor` 丟出的所有例外都包成 tree error**
   - 依據：L11 列的是產生器的拒絕。
   - 位置：`fork-init.ts:1653-1657`。
   - 證據：讀題目時的 EACCES，或產生器本身的 TypeError，也會變成 `A11: …`。如果丟出的不是 `Error`，訊息會是 `undefined`。
   - 影響：會遮蔽產生器的缺陷。不會因此寫入任何東西。
   - 信心：高（行為本身）。這算不算問題，需要判斷。

5. **D24 的防線完全交給呼叫端注入的函式**
   - 依據：D24、TB3。
   - 位置：`fork-init.ts:1658`（`existsSync` 與 `readFileSync` 都會跟著連結）、`:1690`（`writeAnchorFile` 會 `mkdir` 並在 `platform/public/` 下寫 tmp）。
   - 證據：用真正的產生器時已經先擋掉了。但如果呼叫端給的 `redirectsFor` 不檢查，`platform/public` 是連結時，會跟著連結讀取，tmp 加 rename 也會寫進連結指向的資料夾。
   - 影響：spec 本來就把拒絕放在 `redirectsFor` 裡，所以這不算違反。只是 S1 這個介面允許注入任意函式，引擎自己沒有第二道防線。
   - 信心：高。

6. **「range.json is new」警告會遺失，dry-run 下措辭也不準**
   - 依據：F6、F12。
   - 位置：`fork-init.ts:1570-1573`、`:1836-1838`。
   - 證據：如果第一次執行停在 `_redirects` 的寫入失敗，tree error 會丟掉所有警告；重跑時檔案已經存在，就不會再警告。另外，dry-run 也會叫使用者「commit it」，但檔案其實沒有建立。
   - 影響：老師可能忘了 commit。這已經記在票卡 Limits（Q2，使用者決定照 spec），我列出來是為了完整。dry-run 那一點與既有警告的作法一致。
   - 信心：高。

7. **幾個測試少了斷言**
   - 依據：F7（「parsing the result gives the old object with the key set」）、計畫 A9（「no warning names range.json」）、A13。
   - 位置與證據：
     - `fork-init.test.ts:5269`（`__proto__` 誘餌）：沒有比對 parse 後的物件、`changedFiles` 與警告。
     - `:5294`、`:5301`、`:5308`（F8 的 null、陣列、物件）：沒有斷言 exitCode 0，也沒有斷言「沒有提到 range.json 的警告」。
     - `:5498`（L10 already right）：沒有斷言 exitCode。
   - 影響：這幾個案例裡，如果實作多發了警告，或回了非 0 卻剛好沒寫檔，測試抓不到。
   - 信心：高。

8. **L10 的「untracked page folder」沒有測**
   - 依據：L10（「and so would an untracked page folder」）。
   - 位置：`fork-init.test.ts:5772` 只測了未追蹤的題目，而且 P 是 `en`。
   - 證據：P 是 `zh-TW` 時，舊位址區段會用到 `platform/zh-TW/` 下的頁面資料夾，這部分沒有案例。
   - 影響：這句話在 spec 裡可能只是說明而不是驗收點。實作與 `redirects:generate` 讀的是同一份工作樹，風險低。
   - 信心：低。不確定這句是不是必須驗證的要求。

9. **深巢狀案例的結果依環境而定**
   - 依據：A10 的「could not be edited」。
   - 位置：`fork-init.test.ts:5433`、`fork-init.ts:1134-1141`。
   - 證據：會不會被拒絕，取決於 `isDeepStrictEqual` 的遞迴深度與 stack 大小。同一個檔案可能在一個 OS 上被編輯、在另一個 OS 上被拒絕。如果將來 Node 改成迭代實作，這個測試會翻面。
   - 影響：spec rev 4.9 已接受「counts as not equal」，這裡只是記錄。
   - 信心：中。

10. **單獨的 CR 不算換行**
    - 依據：A10 編輯表第 3、5 列沒有定義什麼是「line break」。
    - 位置：`fork-init.ts:192`、`:563-566`。
    - 證據：實作只認 LF 與 CRLF。這和計畫的決定（「treated as shares its line」）一致。
    - 影響：只是記錄 spec 沒寫明的地方。
    - 信心：高。

11. **直接呼叫 `runForkInit` 時，引擎不驗證 `primaryLocale`**
    - 位置：`fork-init.ts:1229`、`:1566`、`:1652`。
    - 證據：直接傳 args 物件、繞過 parse 的呼叫端，可以傳 `rebrand` 加 `primaryLocale`（旗標會被默默忽略），或傳不在清單上的語系（會原樣寫進 `range.json`）。CLI 與 create-wxl 都不會走到這兩種情況。
    - 信心：高（行為本身）。

12. **`main` 改成 async**
    - 位置：`fork-init.ts:1916`、`:1965`。
    - 證據：原本 uncaught 的讀取錯誤（0004 T2）現在變成 unhandled rejection。exit code 一樣是 1，stderr 格式略有不同。
    - 影響：spec 沒有要求這點，我只是記錄行為改變。
    - 信心：中。

13. **註解措辭**
    - `fork-init.ts:1928-1929` 寫「create-wxl, which ships this file without the others」，但依 D8／D11，create-wxl 現在會在 `dist/redirects/` 裡帶產生器的副本，所以這句不精確。
    - `:1833` 的 catch 註解被併成一行過長的句子。
    - 只是外觀問題。

14. **TB3 的旁支（既有行為，不是這次的變更）**
    - rebrand 模式的 `residualHits` 會把 `range.json` 中含 `wxl` 的行文字放進回傳結果（`fork-init.ts:1477-1483`）。
    - CLI 只印檔名（`:1955-1958`）。這個旗標也不能和 `--rebrand` 一起用，所以不影響這次的範圍。

## 相關檔案

- scripts/fork-init.ts
- tests/unit/scripts/fork-init.test.ts
- scripts/generate-redirects.ts
- create-wxl/src/run.mjs
- create-wxl/src/questions.mjs
- create-wxl/src/publish.mjs
- .proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md
