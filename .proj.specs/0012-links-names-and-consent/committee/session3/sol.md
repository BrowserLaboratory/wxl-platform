> 委員會第三次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 33 處。提問見 [`questions-2.md`](../questions-2.md)。

### Q8

- **票**：A。
- **理由**：保留 `fork-init.ts` 的單檔出貨方式，老師使用 `pnpm fork:init` 與 `npm create wxl` 的流程都不必改。第三份函式增加同步維護成本，須以相同輸入比對輸出，並檢查打包後的引擎。
- **證據**：[fork-init.ts:94–98](../../../../scripts/fork-init.ts:94)、[publish.mjs:227–255](../../../../create-wxl/src/publish.mjs:227)、[0011 traceability.md:69](../../../../.proj.specs/0011-choosing-the-primary-locale/traceability.md:69)。
- **反對其他選項的最強理由**：B 會改動引擎最先載入的檔案及套件來源驗證，代價不只發布檢查；C 讓早期參數錯誤也依賴呼叫方傳入函式，漏傳可能印出原始字元。[bin/create-wxl.mjs:78–87](../../../../create-wxl/bin/create-wxl.mjs:78)、[run.mjs:32–50](../../../../create-wxl/src/run.mjs:32)、[fork-init.ts:320–359](../../../../scripts/fork-init.ts:320)。
- **題目有沒有錯漏**：有。教師取得的靶場不含 `create-wxl/`，根測試不能靜態 import 第三份函式；應依現有 upstream-only 測試做法安排比對，並由套件測試檢查打包實物。B 的代價也須列入執行期的 `engineSha256` 驗證。[.gitattributes:6](../../../../.gitattributes:6)、[layout-error.test.ts:13–32](../../../../tests/unit/site/layout-error.test.ts:13)、[run.mjs:32–50](../../../../create-wxl/src/run.mjs:32)。

### Q9

- **票**：B。
- **理由**：`challenge:analyze` 現在是列出內容與設定的查看指令；分析完成時維持結束碼 0，可保留老師既有的使用方式。L2 與 hook 應依共用分析函式阻擋 finding，但老師若只執行 `challenge:analyze`、只看結束碼，仍會漏看印出的發現。
- **證據**：[README.md:86–89](../../../../README.md:86)、[challenge-analyze.ts:10–15](../../../../scripts/challenge-analyze.ts:10)、[challenge-analyze.ts:401–438](../../../../scripts/challenge-analyze.ts:401)、[decision.md:50](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:50)。
- **反對其他選項的最強理由**：A 改變既有結束碼契約；若 CI 沒有執行這個指令，單改結束碼也不會增加 CI 的阻擋能力。
- **題目有沒有錯漏**：有。「L2 與 hook 都會擋」只在實際執行 L2 或觸發 hook 時成立；目前品質與 release workflow 沒有執行分析指令或 L2 閘門。此外，`challenge:analyze` 的結束碼 0 不等於完整驗證通過。[quality-gates.yml:113–120](../../../../.github/workflows/quality-gates.yml:113)、[quality-gates.yml:299–305](../../../../.github/workflows/quality-gates.yml:299)、[release.yml:69–82](../../../../.github/workflows/release.yml:69)、[challenge-analyze.ts:148–185](../../../../scripts/challenge-analyze.ts:148)。

### R9

- **票**：同意但要修改：保留轉送文字的 LF，並讓**每一行**帶固定的來源前綴，例如 `  | `；尾端 LF 仍須保留。將前綴寫入 Vocabulary、E7、E8 與相關標準字串，加入偽造 `[pre-commit] ✓` 訊息的測試。
- **理由**：會有偽造空間；名稱已跳脫，不能保證 YAML 引文或子程序輸出的後續行不會看起來像工具自己的訊息。現有驗證輸出只在整則訊息前加狀態文字，換行後沒有固定標記；逐行標記能讓老師辨認來源，同時保留診斷所需的行距。[traceability.md:33–37](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:33)、[traceability.md:469–470](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:469)、[challenge-validate.ts:385–390](../../../../scripts/challenge-validate.ts:385)。

### R10

- **票**：同意但要修改：新增供 hook 使用的 **plain form** 句子產生入口；Node 無法執行時，印出明定的不含路徑文字，且不得讓顯示失敗妨礙復原。
- **理由**：現有產生器的 `escapeName` 會額外跳脫引號與反斜線，屬於 **name form**，與 HK4、X21 指定的 plain form 不同，不能直接拿來組 HK4。HK3 涉及保留備份的暫存路徑；省略路徑時仍須明確告知老師備份已保留。[generate-redirects.ts:582–589](../../../../scripts/generate-redirects.ts:582)、[traceability.md:34–36](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:34)、[traceability.md:198–199](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:198)、[traceability.md:290](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:290)。

### R11

- **票**：同意但要修改：`import uvicorn` 不一律列為 finding；把「L3 會抓到」改成有條件的敘述，並補驗收。
- **理由**：補量證實**未宣告套件**的 import-only 題目回應 503；宣告套件的樣本同時呼叫 `uvicorn.run`，不能據此斷定單獨 import 也會壞。維持委員會只偵測呼叫的規則可以避免擴大靜態誤擋，但目前 L3 只看題目自訂 Playwright 測試的結束碼，未保證測試會斷言 Browser 回應；應要求這類題目的 L3 測試實際發出請求，或加入固定的回應健全性檢查。[measure-server-start.md:32–42](../../../../.proj.specs/0012-links-names-and-consent/review/measure-server-start.md:32)、[challenge-verify.ts:346–363](../../../../scripts/challenge-verify.ts:346)、[measure-server-start.md:283–293](../../../../.proj.specs/0012-links-names-and-consent/review/measure-server-start.md:283)。

### 其他

1. spec 說每個「不是 absent 或 readable」的路徑都由 A0 拒絕，但上層資料夾的合法狀態包含 `folder`；應分開敘述檔案與資料夾。[spec.en.md:70–72](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:70)、[traceability.md:22](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:22)、[traceability.md:402](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:402)。
2. Solution 把 hook 也寫成「寫入前一次列出所有壞路徑」，但決議要求在使用 `_redirects` 的三個時點檢查，包含寫入後才發現連結的情況；該承諾應限於 `fork:init` 的 A0。[spec.en.md:34–35](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:34)、[traceability.md:54](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:54)、[traceability.md:421–422](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:421)。