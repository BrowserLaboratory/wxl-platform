> 委員會第三次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-2.md`](../questions-2.md)。

（以下 `T` 指 `.proj.specs/0012-links-names-and-consent/traceability.md`，`S` 指同資料夾的 `spec.en.md`。全部是讀檔得到的，沒有執行程式。）

### Q8
- **票**：A
- **理由**：`fork-init.ts` 已經用同一套做法保存語系清單：檔內留副本，由測試比對。這次照做，發布流程、`source.json` 與雜湊檢查都不用動。維護代價是改跳脫集合時要改三處，但 0012 之後這個集合很少會變，漏改也會被測試擋下。對老師沒有操作上的差別，`fork:init` 仍是單檔就能執行。附兩個條件：(1) 只複製引擎真的會用到的函式（引號形式、plain、relayed），引擎用不到的 name form 不必帶進來，E17 對 E15 的要求跟著縮小；(2) 比對要含 E4 的「每一個碼位」，不能只比幾個例子。
- **證據**：`scripts/fork-init.ts:96-98`（`LOCALES` 副本與理由）、`:88`（唯一的非 `node:` import）；`create-wxl/src/publish.mjs:229-235`（引擎單檔去型別）、`:242-252`（`engineSha256`）、`:434-435`（X8 比對雜湊）；`create-wxl/bin/create-wxl.mjs:87`（`bin` 直接載入引擎）；`create-wxl/src/run.mjs:43`（執行時核對引擎雜湊）；`.vitepress/layout-error.ts:26-43` 與 `create-wxl/src/text.mjs:60-78`（現有兩份）；0011 `traceability.md:69`（D8）、`:473`（F14）。
- **反對其他選項的最強理由**：B 為了幾十行純函式去改發布契約，而且引擎在核對雜湊之前就被 `bin` 載入，多一個相依檔就多一個要核對的檔。C 的失敗方式最糟：漏傳參數時不會報錯，只會安靜地印出原始控制字元；`parseForkInitArgs` 有二十幾個丟出錯誤的地方，都得帶著它。
- **題目有沒有錯漏**：有兩處，都不影響結論。
  1. B 的代價寫得偏高：打包程式已經會沿著 import 收集相依檔、改名並記錄雜湊（`create-wxl/src/publish.mjs:146-180`、`:253`），`layout-error` 也已隨產生器的副本一起出貨。真正的代價在引擎的契約與載入順序，不在「要新寫打包」。
  2. 「由測試比對三份」無法由單一測試做到：靶場沒有 `create-wxl/`（0011 D8 已寫明），所以根目錄的測試只能比 `fork-init.ts` 與 `layout-error.ts`，`text.mjs` 要在 create-wxl 自己的測試裡比。E17（T:479）只寫了前一半，E6（T:468）應註明在哪一個測試套件執行。

### Q9
- **票**：B
- **理由**：這是查看內容用的指令，README 的說明就是「列出一題的內容與設定」；把關的 L2 與 hook 直接呼叫函式，不看它的結束碼。改成 1 會讓「列出全部題目」因為其中一題有發現就算失敗，老師卻得不到新的保護。維持現狀也不必多改一個對外契約。附帶條件：檔頭第 14 行補一句「有 finding 時仍為 0，要當關卡請用 `challenge:verify`」。
- **證據**：`scripts/challenge-analyze.ts:14`（檔頭）、`:412-420`（驗證錯誤為 1）、`:425-438`（分析之後不設結束碼）；`scripts/challenge-verify.ts:313-319`（L2 呼叫函式）；`scripts/challenge-lint-staged.ts:110-115`（hook 呼叫函式）；`README.md:87`；`.github/` 內搜尋不到 `challenge:analyze`。
- **反對其他選項的最強理由**：A 會做出第三個看起來像關卡的指令，但它不跑 L1 的完整檢查、keygen 與 L3，結束碼 0 反而更容易被誤認為「題目可發布」。
- **題目有沒有錯漏**：有。
  1. 「驗證錯誤是 1，其餘是 0」不正確：`range.json` 不能用（`scripts/challenge-analyze.ts:14`、`:386-390`）與找不到題目（`:396-398`）也是 1。VA5（T:210）照抄了這個說法，應改成「與今天相同；finding 與 hint 都不影響結束碼」。
  2. `CONTRIBUTE.md:195` 寫 L2「delegates to `challenge:analyze`」，會讓人以為 L2 看的是這個指令的結束碼。X-2（T:512）改這一列時一併更正為「用同一個分析函式」。

### R9
- **票**：同意但要修改
- **理由**：保留換行是對的，但**會**讓檔案內容偽造出一行工具訊息，所以轉送文字的後續行需要固定前綴。
  - **偽造的途徑**：YAML 套件把出錯那一行（游標在行首時連同前一行）原樣放進訊息，前面沒有縮排，每行最多約 80 字元（`node_modules/yaml/dist/errors.js:28-31`、`:41-47`、`:55`）。`parseYamlStrict` 原封不動回傳（`scripts/challenge-validate.ts:83`），再由 `:117`、`:131` 接進訊息；hook 只在第一行前面加 `  - `（`scripts/challenge-lint-staged.ts:145-148`）。所以說明頁或 `challenge.yaml` 裡一行 `[pre-commit] ✓ demo`，只要讓解析錯誤落在那一行，就會從第 0 欄印出來，和 `:155` 真正的成功訊息一模一樣。它全是普通字元，跳脫集合攔不到。
  - **R9 的理由不成立**：T:86 說「被轉送輸出的工具自己會跳脫名稱」，但 YAML 套件不跳脫，它引用的也不是名稱，而是檔案內容。
  - **影響**：結束碼仍是失敗，不會因此放行 commit；被騙的是讀輸出的老師與 agent（TB2、TB3）。
- **修改**：
  1. Vocabulary 的 relayed text（T:37）改為：在 LF 切開，每一行用 plain form；**第一行接在工具自己的文字後面，之後每一行（含空行）前面加固定前綴 `  | `**。用看得見的前綴，不只用縮排，因為工具自己的清單本來就有縮排，只縮排仍可能偽造成 `  ✓ …` 這種檢查結果。
  2. 前綴只加在**外來文字**（YAML 套件、子行程的 stderr、stack）。本專案模組自己組成的多行訊息（例如 X4 裡產生器的訊息）維持原樣，但其中包住的 YAML 訊息在接入時就要加前綴。
  3. `--json`（X11）不加前綴，字串值維持原文，否則與「讀回來是未跳脫的原值」相衝；前綴在印給人看時才加。
  4. E7（T:469）改成「行數不變，第二行起都有前綴」；E8（T:470）加一例：錯誤落在內容為 `[pre-commit] ✓ demo` 的那一行，輸出不得有以它開頭的行；E9（T:471）與 AC-15 把這個前綴列為「本 spec 改變的文字」，否則逐位元組不變的要求會與它衝突。
  5. R9 的理由改寫為「前綴讓轉送的行認得出來」，刪掉「工具自己會跳脫」。

### R10
- **票**：同意但要修改
- **理由**：交給 Node 用同一個函式跳脫是對的，不必在 bash 另寫一份規則；但目前的寫法有三個缺口。
- **修改**：
  1. **形式互相矛盾**：R10（T:87）說用產生 W4 的 helper，那個 helper 走 `escapeName`，會連 `"` 與 `\` 一起跳脫（`scripts/generate-redirects.ts:587-589`、`:628`），是 name form；HK4（T:199）與 X21（T:290）卻寫 plain form。請寫明「同一個檔案裡的新選項，用 plain form」，不是沿用 W4 的句子函式。
  2. **新選項不可讀 `range.json` 或 index**：現有的 `--describe-untracked` 會先讀 index 的主語系（`scripts/generate-redirects.ts:678`），讀不到就整段失敗。HK3、HK4 都在 `finish` 的還原階段印出（`scripts/pre-commit.sh:368-424`），這時 index 可能已經不見，跳脫一個路徑不該依賴它。路徑以 NUL 分隔、一次交給 Node，不要逐條啟動。
  3. **HK3 不能省略路徑**：HK3 的 `<file>` 是老師找回舊版 `_redirects` 的唯一線索（T:198）；照 E16（T:478）「印出不含路徑的那一行」，備份等於遺失。Node 不能執行時，HK4 可以省略路徑；HK3 要印出仍找得到檔案的內容，例如固定文字「在暫存資料夾（`TMPDIR`，未設定則為 `/tmp`）底下的 `<資料夾名稱>/saved`」，其中資料夾名稱由 `mktemp` 的固定樣板產生，字元安全（`scripts/pre-commit.sh:238`）。另外要寫明這種情況不執行 `:422` 的 `rm -rf "$WORK"`。

### R11
- **票**：同意（不列為 finding，留給 L3），文字小修
- **理由**：第二次會議 Q1 決定的是「以 `app.run(` 或 `uvicorn.run(` 開頭的呼叫」（`committee/session2/decision-2.md:11`），量測只要求反映在診斷文字，VA1 已經寫了「連 import 一起拿掉」。`import uvicorn` 失敗的原因是套件沒有載入（`review/measure-server-start.md:34-40`），任何沒宣告的套件都會這樣壞；只擋 uvicorn 是在規則裡開一個特例，而且宣告了 `packages: [uvicorn]` 之後 import 就會成功（同檔 `:38`、`:41`），擋它會誤傷。真要處理，應另開一條「import 了沒宣告的套件」的檢查，不屬於這個 epic。
- **修改**：「L3 fails」（T:88、`S:154`）要補上前提。hook 不跑 L3，所以這種題目**可以 commit**，要到 `challenge:verify` 或 `pnpm test:challenges`（上游 CI：`.github/workflows/quality-gates.yml:305`）才會被抓到。量到的也只是首頁 503，沒有真的跑過 L3，請寫成「預期由 L3 抓到」，或在 F6 的第 8 階段補跑一次。

### 其他
1. **既有的 `dist` 題目，建立指令沒有說怎麼改名**：D4（T:47）與 AC-3（`S:102`）說 D3 的**每一個**入口都會拒絕既有的 `dist` 並說明怎麼改名，D3（T:46）的入口包含 `create:translation`；但 NM2（T:161）只有 NM1，NM3（T:162）只接在 `challenge:validate` 與產生器後面。替既有 `dist` 題目加翻譯的老師看不到改名方法。請讓 `create:translation` 在宣告已存在時也附上 NM3，或把 D4 與 AC-3 限縮到驗證器與產生器。
2. **finding 與 hint 同時出現時，hook 的輸出沒有定義**：V6（T:490）要求兩邊都印出 finding 與 hint，但 VA4（T:209）只在 `✓ <slug>` 後面定義 hint，`✗ <slug>` 底下只有 VA1。AC-19 與 D22 要求兩邊印相同的行，請在 VA4 補上 `✗` 底下 hint 的位置。
3. **VA5 的結束碼描述與「維持今天」矛盾**：D21（T:64）說維持原狀，VA5（T:210）卻寫「1 for a validation error, else 0」，漏了 `range.json` 不能用與找不到題目這兩種也是 1 的情況（見 Q9）。
