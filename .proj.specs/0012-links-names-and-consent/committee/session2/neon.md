> 委員會第二次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-1.md`](../questions-1.md)。

### Q1
- **票**：A
- **理由**：實測已確認無論有沒有 `if __name__ == '__main__':` guard，在 flask/fastapi 題目的 app 檔呼叫 `app.run(` 或 `uvicorn.run(` 都會讓瀏覽器首頁回 503、Browser 面板一片空白，若不擋下，出題老師建好預設 flask 題目就會直接拿到壞題。把比對限縮在 `flask`/`fastapi` 的宣告 `app` 檔、以行首縮排後起頭比對，可避開註解與其他檔案裡的範例程式碼；未覆蓋的寫法（同列分號、其他檔案）則交由 L3 攻擊測試兜底，維護成本最低且不必引進 Python AST 解析器。
- **證據**：`review/measure-server-start.md:11-23`、`traceability.md:155-163`、`scripts/challenge-analyze.ts:55-64, :243-258`。
- **反對其他選項的最強理由**：B 對整個 `src/` 做全文比對會誤傷註解、HTML 模板與白箱教學文字，重演 D7 剛解決的 `localhost` 假陽性問題；C 只擋 `__main__` guard 底下會漏掉無 guard 的 `app.run()`（`v-bare` 實測一樣 503）。
- **題目或作者的建議有沒有錯漏**：有。第一，`questions-1.md:10` 漏提 A 的另一個已知誤擋——多行字串（例如 Python 三引號 HTML 模板）裡以 `app.run(` 開頭的行也會命中（`traceability.md:161-162` 有寫，但題目表漏列）。第二，`review/measure-server-start.md:19, :22, :247-260` 實測 `v-uvicorn` 時把 `import uvicorn` 寫在前面且未追 traceback，Pyodide 預設沒裝 `uvicorn`，503 很可能是 `ModuleNotFoundError` 而非 socket 失敗；雖不影響「不應在題目裡寫 `uvicorn.run(`」的結論，但證據理由應補記清楚。

### Q2
- **票**：A
- **理由**：`challenge:validate` 的檢查結構只有 `passed` 布林值，且 `challenge:verify` L1 只看 `allPassed` 並會略過所有通過項目的訊息；若只做提示，老師跑完 `challenge:verify` 與 CI 仍看到綠燈，題目推上去卻因被 git 忽略而從網站消失，正是 F2 要消除的狀態。讓被忽略的來源檔直接使 `git` 檢查失敗，能讓 `challenge:validate`、L1 與 hook 三處行為一致，同時維持不擋建置（`redirects:generate` 與 `pnpm build` 不問 git），實作只需新增一項 `CheckResult`。
- **證據**：`decision.md:53`（同意事項 3）、`scripts/challenge-validate.ts:43-52, :365, :441`、`scripts/challenge-verify.ts:289-297`、`scripts/challenge-lint-staged.ts:95-103`、`traceability.md:37, :178`。
- **反對其他選項的最強理由**：B 回傳結束碼 0，會讓 `challenge:verify` L1 靜默印出 `✓ L1 passed` 而吞掉提示，等同沒有把關。
- **題目或作者的建議有沒有錯漏**：有。`questions-1.md:11` 沒提到 pre-commit hook 的實作細節：`scripts/pre-commit.sh:489-504` 的 `git stash push --keep-index --include-untracked` 不會收起被 git 忽略的檔案，因此若已追蹤題目的 `src/` 裡留有被忽略且會被打包的檔案（如 `src/debug.log` 或 `src/.env`），修改該題其他檔案去 commit 時會被 hook 擋下；這本身是好事（避免本機 keygen 打包進 CI 沒有的檔案），但 `GI4`（`traceability.md:178`）應一併說明若該檔不應打包可加入 `src/.fsignore`，免得老師不知所措。

### Q3
- **票**：B
- **理由**：真實題目常在 `src/` 放模板、假設定檔或日誌（例如 LFI/日誌注入題的 `src/logs/access.log` 或 `src/.env`），這些檔在本機都會被 `scanSrcDirectory` 打包進 `runtime.wasm` 而讓本機 L2/L3 通過，推上 CI 卻因 `.gitignore` 被漏掉導致學生端壞掉。檢查集合直接對齊 keygen 實際打包的檔案（經 `DEFAULT_EXCLUDES` 與 `.fsignore` 過濾），就能消滅本機與 CI 產物落差，實作上只是重用既有的 `scanSrcDirectory` 與 `parseFsIgnore`。
- **證據**：`scripts/challenge-utils.ts:10-20, :62-107`、`scripts/challenge-keygen.ts:289-316, :619-634`、`.gitignore:17, :26-27`、`traceability.md:27, :384-385`。
- **反對其他選項的最強理由**：A 只檢查宣告、說明頁、app 與 flag，會完全放過 `src/.env`、`src/logs/...`、`src/*.log` 等會被打包進 WASM 卻進不了版控的相依檔。
- **題目或作者的建議有沒有錯漏**：有。`traceability.md:27` 定義「source files」只說 `every file under src/ that keygen packs`，漏掉兩個邊界：一是 `scripts/challenge-utils.ts:19` 把 `.fsignore` 列在 `DEFAULT_EXCLUDES` 裡，若 `src/.fsignore` 自己被老師的全域 ignore 規則忽略，`scanSrcDirectory` 不會回傳它（但 `scripts/challenge-keygen.ts:297-300` 有把它當成 tracked input）；二是 `challenge-keygen.ts:611-642` 直接依路徑讀 `app` 與 `flag`，且若 `.fsignore` 在 Check 7 解析失敗，掃描時也需退回不套用 `.fsignore` 或顯式納入 `app`、`flag`、`src/.fsignore`。

### Q4
- **票**：A
- **理由**：若老師的靶場已有強制追蹤或舊有的被忽略題目（例如 `logs`），執行 `create:translation` 時新寫出的 `platform/<locale>/challenge/logs/index.md` 尚未進 index，會被 `.gitignore` 忽略；此時工具卻照常更新 `_redirects` 指向該翻譯，導致 commit 時翻譯靜默遺失。重用和 `create:challenge` 相同的 git 檢查函式與 D8 邊界，只查那一個目標檔，實作代價極小且與 `create:challenge` 體驗一致。
- **證據**：`decision.md:43, :52`、`scripts/create-translation.ts:154-184`、`.gitignore:26`、`traceability.md:36, :381`。
- **反對其他選項的最強理由**：B 讓建立翻譯當場成功並寫入 `_redirects`，要拖到後續 `challenge:validate` 或 commit 失敗才發現該檔案進不了版控，徒增老師回頭清理骨架與 `_redirects` 的麻煩。
- **題目或作者的建議有沒有錯漏**：有。`traceability.md:381`（N26）只寫「After "already exists" and before the first write」，但 `scripts/create-translation.ts:163-184` 在 `isTaken` 之後、寫入之前還有讀主語系說明頁、`checkBrief` 與 `skeletonOf` 三個拒絕點；應明確定出 git 檢查排在 `skeletonOf` 之後（也就是寫入前最後一關，與 `traceability.md:379` N24 一致），避免主語系說明頁格式壞掉時仍先啟動 git。

### Q5
- **票**：A
- **理由**：無引號輸出（如 `challenge:analyze` 的題目標題、路徑清單）若改把 `"` 與 `\` 全轉成 `\"` 與 `\\`，含引號或反斜線的正常中文標題與訊息都會變形，直接違反第一次決議 D5「不含集合字元的訊息逐位元組不變」的驗收條件。未加引號處只跳脫 D5 集合字元、已加引號處沿用 JSON 字串跳脫、既有 `escapeName` 呼叫點維持不動，能同時守住終端機安全與既有輸出相容性。
- **證據**：`decision.md:40`（D5）、`scripts/generate-redirects.ts:570-577`、`tests/unit/site/redirects.test.ts:980`、`scripts/challenge-analyze.ts:288`、`traceability.md:30-31, :47, :271, :456`。
- **反對其他選項的最強理由**：B 會破壞所有含引號或反斜線的正常訊息，不僅違背 D5 的逐位元組不變承諾，還會讓老師讀到滿是反斜線的題目標題。
- **題目或作者的建議有沒有錯漏**：有。`questions-1.md:14` 的選項 A 寫「已經用 `escapeName` 的句子不動」，但 `traceability.md:30-31`（Vocabulary）與 `:271`（X15）完全沒列出 `escapeName` 這種「無引號但跳脫 `"` 與 `\`」的第三種形式，只把 X15 寫成 `quoted or plain as printed today`；實作時若照 `traceability.md` 把 `generate-redirects.ts:575` 改用 `plain form`，會直接弄壞 `tests/unit/site/redirects.test.ts:980`（以及未提及的同類函式 `create-wxl/src/messages.mjs:203` `inPath`）。

### Q6
- **票**：A
- **理由**：`create-wxl` 印出的可複製指令只經 `posixQuoteWord` 用單引號包起來，不會跳脫雙向控制符（如 U+202E）或行分隔符（U+2028）；若 `hasControlChar` 不跟著擴大，含 U+202E 的資料夾名稱或 setup 參數就會原樣印到終端機，造成視覺倒序偽裝並違反 D5 擴大跳脫集合的目的。讓 `hasControlChar` 同步改用同一份 D5 集合，維持不印指令並改印既有替代提示，改動極小且全系統語意一致。
- **證據**：`create-wxl/src/text.mjs:5-11, :80-83, :103-111`、`create-wxl/src/messages.mjs:112-131`、`traceability.md:49, :460`。
- **反對其他選項的最強理由**：B 允許原始 U+202E／U+2028／U+200B 直接出現在 `create-wxl` 印出的 `cd` 與 `pnpm fork:init` 指令裡，直接與 F5「每個出口都不印出集合內原始字元」自相矛盾。
- **題目或作者的建議有沒有錯漏**：有。`questions-1.md:15` 引用的行號 `create-wxl/src/messages.mjs:124`、`:132` 偏掉，實際使用 `hasControlChar` 的函式在 `create-wxl/src/messages.mjs:119-122`（`cdLineOrNotice`）與 `:127-131`（`forkInitLineOrNotice`），替代提示在 `:112-115`。

### Q7
- **票**：A
- **理由**：`wxl-create` 在 Step 7 會直接交棒給 `wxl-verify`；如果 F6 只改 `wxl-verify` 讓 `localhost` 變成不擋的 hint，卻留著 `wxl-create` 禁止 `localhost` 並要求進 auto-fix loop，老師用 `wxl-create` 出 SSRF 題目時，agent 會在同一次流程內收到互相衝突的指令而刪掉黑名單或誤判失敗。在 F6 一併修正四個檔案的成本低，能讓整條出題與驗證鏈口徑一致。
- **證據**：`.claude/skills/wxl-create/SKILL.md:86, :132, :169, :178, :254`、`.claude/skills/wxl-create/SKILL.zhTW.md:113-130, :160, :169, :232`、`.agents/skills/wxl-create/SKILL.md:132, :169, :178, :254`、`.agents/skills/wxl-create/SKILL.zhTW.md:160, :169, :232`、`traceability.md:54, :488`。
- **反對其他選項的最強理由**：B 另開候選票會讓 `wxl-create` 與 `wxl-verify` 在整個發布週期內彼此矛盾，且直接影響 SSRF 這類專案明列可出的題型。
- **題目或作者的建議有沒有錯漏**：有，且是重要遺漏。`questions-1.md:16` 與 `traceability.md:54, :488`（D25、V19）都只提到「驗收與反模式各一處」的兩句 `localhost`，漏掉兩件事：第一，四個檔案的 **Step 7**（`SKILL.md:169`、`SKILL.zhTW.md:160`）還寫著「exit status 0 且 stdout 有 L1/L2 warning（含寫死 localhost、flag 格式不符）→ 進 auto-fix loop」，且 **Step 8 第 1 點**（`SKILL.md:178`、`SKILL.zhTW.md:169`）把 clean gate 定義為「exit status 0 且無 L1/L2 警告」，這兩處若不一起改，會直接與 D24 衝突並讓含 `localhost` hint 的 SSRF 題目跳過翻譯詢問；第二，`SKILL.zhTW.md:113-130` 的 Step 3 本來就沒有英文版 `:132` 的 Verification 行，中文鏡像需同步補齊或對齊結構。

---

### R1
- **票**：同意
- **理由**：`traceability.md:33`（D3）涵蓋了所有建立（`create:challenge`、`create:translation`）、驗證（`challenge:validate`，連帶 L1 與 hook）與發布／短連結（`generate-redirects.ts`，連帶 `pnpm build`/`dev`/hook/`fork:init`/`create-wxl`）入口。未列入的 `challenge:keygen`、`challenge:analyze`、`challenge:retype` 確實不負責建立、核可或發布，且 `pnpm build`/`dev` 仍會經由 `redirects:generate` 擋下 `dist`（`package.json:27, :29`）。

### R2
- **票**：同意
- **理由**：把 A0 放在 A1–A11 之前並一次列出所有異常的固定路徑與上層資料夾（`traceability.md:38, :107-123, :182-184`），比逐檔報錯省去反覆重跑，也更嚴格落實零寫入承諾。舊訊息 A7 `could not be read`、A10 `is not a regular file` 與 A11 連結拒絕在 `fork:init` 改由 A0 接管（`traceability.md:287-291`），而 `scripts/generate-redirects.ts:328-336` 仍保留給其他呼叫端，邊界清楚。

### R3
- **票**：同意但要修改（補上暫存路徑在 `unreadable` 與 `unknown` 狀態下的行為與 FA0 文案，並對齊 D8／同意事項 5）
- **理由**：拒絕暫存路徑上的符號連結而非靜默 `unlink`（改寫 0004 T55，`scripts/fork-init.ts:624-644`），符合 ADR-0011 與第一次決議同意事項 5（`decision.md:55`）。但 `traceability.md:402-403`（L9、L10）與 `:184`（FA0 states）只區分「一般殘留檔」與「link／folder／irregular」，沒說暫存路徑是「不可讀的一般檔（`unreadable`）」或「`lstat` 失敗（`unknown`）」時要放行移除還是 A0 拒絕，和 `traceability.md:38`（D8：僅 `absent` 與 `readable` 放行）之間有模糊地帶，需明確收斂。

### R4
- **票**：同意但要修改（在 D19 明確列出所有受規範的檔案，並說明 `scripts/fork-init.ts:1227` 的 `logLevel: 'silent'` 維持不變）
- **理由**：實測證實不只 `parse()`，連 `parseDocument()` 後呼叫 `toJS()` 在遇到 collection key 時也會印警告，將 D19 涵蓋到所有 `parse`/`parseDocument`/`parseAllDocuments` 呼叫完全符合第一次決議 D6（`decision.md:41`）。但 `traceability.md:48`（D19）寫「in the listed files」卻沒附清單，實作容易漏掉 `scripts/challenge-analyze.ts:127`、`platform/shared/challenges.data.ts:48`、`scripts/challenge-keygen.ts:601`、`scripts/challenge-retype.ts:279`、`.vitepress/challenge/declaration.ts:74, :78`、`scripts/challenge-validate.ts:81`、`scripts/challenge-numbers.ts:53, :73` 與 `create-wxl/src/layout-move.mjs:109`；另 `scripts/fork-init.ts:1227` 已用 `'silent'`，應寫明保留或統一。

### R5
- **票**：同意
- **理由**：`challenge:verify --json` 在 L2 有 hint 時才加上 `"hints": string[]`（`traceability.md:212-215, :482`），與既有 L4 的選填欄位 `perAgent`／`aggregate`（`scripts/challenge-verify.ts:83-102, :520-532`）設計一致。無 hint 時不輸出該鍵可保既有輸出逐位元組相容，有 hint 時也能讓自動化工具與 agent 讀到提示。

### R6
- **票**：同意
- **理由**：`scripts/prose-audit/` 與 `scripts/verify-project.py` 是上游專案自己的維護工具，非老師靶場工具；而 git、pnpm、VitePress、Playwright、wasm-tools 未經本專案指令轉述的直接輸出本來就無法由本專案攔截跳脫（`traceability.md:280-281`）。明確寫出不涵蓋範圍，同時要求凡被本專案指令擷取轉述的 stderr 仍須跳脫（如 X2、X10、GI2、GI4），邊界務實且誠實。

### R7
- **票**：同意
- **理由**：`traceability.md:226`（Q-cost）列出換主語系最關鍵的三項代價（對齊 `README.md:283-295`），且只在「新舊主語系不同且已有題目」時單獨提問，符合第一次決議同意事項 8（`decision.md:58`）。答案字 `accept`／`none` 與後續的 `yes`（Q-write）、`delete`（Q-delete）、`run`（Q-run）互不重複，能有效防止 agent 拿前一題的同意代答這一題。

### R8
- **票**：同意
- **理由**：GitHub Pages（`scripts/templates/deploy.yml.template:102`）與 Cloudflare Pages（`README.md:379`）以及本機開發流程（`package.json:27, :29`）執行的都是包含 `redirects:generate` 的 `pnpm build`／`pnpm dev`，皆會拒絕 `dist`（`traceability.md:367` N12）。`pnpm docs:build` 只跑 VitePress 本身，且 `.vitepress/source-layout.ts:12-20` 與 `.vitepress/pageList.ts:7` 本就忽略 `dist`，不強行把題目命名規則塞進通用版面檢查是合理的取捨。

---

## 其他

1. **X21 漏掉 `scripts/pre-commit.sh` 兩處直接印出外部路徑 `$path`（與 D18、同意事項 10 不符）**：`traceability.md:277`（X21）宣稱 bash hook 印出的路徑全是常數或自己的暫存檔，但 `scripts/pre-commit.sh:258` 與 `:271` 直接把工作樹／index 裡的 `$path` 原樣 `echo` 到 stderr，未經跳脫，與 `traceability.md:47`（D18）及 `decision.md:60`（同意事項 10）衝突。
2. **D18／X15／E9 與既有 `escapeName` 自相矛盾**：`traceability.md:30-31`（Vocabulary）只定義 `plain form`（不跳脫 `"` 與 `\`）與 `quoted form`，`:271`（X15）把 redirects generator 歸入這兩種形式；但 `scripts/generate-redirects.ts:575` 的 `escapeName`（以及 `create-wxl/src/messages.mjs:203` 的 `inPath`）是不加引號卻跳脫 `"` 與 `\`，且 `tests/unit/site/redirects.test.ts:980` 明測這點。若照 `traceability.md:271` 改成 `plain`，會違反 `:456`（E9）並弄壞既有測試。
3. **D18 的「共用跳脫函式」與 `create-wxl` 單檔打包 `fork-init.ts` 的契約衝突**：`traceability.md:47`（D18）要求所有出口（含 `:274` X18 的 `fork:init`）共用跳脫函式，`:461`（E14）只提到 generator 與 escaping modules 的副本；但 `scripts/fork-init.ts:95` 與 `create-wxl/src/publish.mjs:214-219` 規定 `dist/fork-init.mjs` 是單檔 type-strip、只能靜態 import `node:*` 與 `yaml`。若讓 `fork-init.ts` 直接 import `.vitepress/layout-error.ts` 會讓 `create-wxl` 打包／驗證失敗；spec 須明定是改 `prepareDist` 一併打包相依檔，還是比照 `LOCALES` 在 `fork-init.ts` 保留一份由 E6 比對相等的副本。
4. **D19 提到「in the listed files」卻缺少那份清單**：`traceability.md:48`（D19）寫「Every `parse`, `parseDocument` and `parseAllDocuments` in the listed files passes `logLevel: 'error'`」，但全文沒有對應的 YAML 檔案清單；`traceability.md:256-279`（Exits）也沒點名 `.vitepress/challenge/declaration.ts:74, :78`、`scripts/challenge-numbers.ts:53, :73`、`platform/shared/challenges.data.ts:48`、`create-wxl/src/layout-move.mjs:109` 等實際呼叫點，容易造成實作遺漏。
5. **D25／V19 漏改 `wxl-create` 的 Step 7 與 Step 8 第 1 點，與 D21／D24 自相矛盾**：`traceability.md:54`（D25）與 `:488`（V19）只改 `wxl-create` 裡兩句 `localhost` 規則，卻留下 `.claude/skills/wxl-create/SKILL.md:169, :178` 與 `SKILL.zhTW.md:160, :169`（兩棵樹共四檔）裡「exit status 0 有 L1/L2 warning 進 auto-fix loop、不算 clean gate」的舊條文，與 `traceability.md:50, :53`（D21、D24）直接矛盾。
