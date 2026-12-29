> 委員會第二次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-1.md`](../questions-1.md)。

# 委員 opus 的回覆（第二次會議）

只讀檔，沒有執行專案的指令或測試。標「推論」的地方是從檔案推得，沒有實測。未寫路徑的 `traceability.md`、`questions-1.md`、`measure-server-start.md`、`decision.md` 都在 `.proj.specs/0012-links-names-and-consent/` 底下。

### Q1
- **票**：新選項 **A＋**。以 A 為底（只看宣告的 app 檔、只限 flask 與 fastapi、整行註解不中），加兩點：
  1. 同一行的 guard 也要抓：`if __name__ == '__main__': app.run(...)`（單雙引號都算，冒號後可先有 `import uvicorn;` 這種以分號結尾的敘述）。其他條件（`if x: app.run()`）照舊列為已知限制。
  2. 定稿前補量一題「fastapi 樣板只加 `import uvicorn`、不呼叫 `run`」。若一樣 503，`import uvicorn` 也要擋，或至少 VA1 要叫人連 import 一起拿掉。
- **理由**：單行 guard 是老師從網路範例貼上很常見的寫法，而 `__main__` guard 已量到擋不住。照 A 的樣式，gate 與 hook 都會放行一個首頁 503 的題目。多一段樣式的成本很低，誤擋時刪掉那一行即可，因為 runtime 直接呼叫全域的 `app`，題目不需要自己啟動伺服器。
- **證據**：`traceability.md:139` 的樣式要求行首就是 `app` 或 `uvicorn`；`:458`（V4）明列 `if x: app.run()` 不中；`measure-server-start.md:11、:19、:21`；`.vitepress/theme/composables/usePythonRuntime.ts:205`（整份 app 直接執行）、`:232、:266、:309`（之後由橋接呼叫 `app`）。
- **反對其他選項的最強理由**：B 會讓註解與教材文字擋下 commit，等於把剛決議拿掉的 `localhost` 問題換個字串再做一次。C 放過沒有 guard 的 `app.run()`，而 `v-bare` 已量到它會壞。
- **題目或作者的建議有沒有錯漏**：有三處。
  - 量測表把 `v-otherguard` 與 `v-uvicorn` 寫成單行（`measure-server-start.md:17、:19`）。若實際就是單行，A 的樣式兩個都抓不到，`questions-1.md:9` 說「`v-otherguard` 不會壞但 A 會擋」就不成立；若實際是多行，表要改寫清楚。
  - `v-uvicorn` 的 503 可能不是 `uvicorn.run(` 造成的（推論）：載入的套件清單裡沒有 uvicorn（`measure-server-start.md:257-258`），traceback 停在執行 app 程式碼那一層（`:248`），而且沒有像 flask 那樣印出伺服器啟動的 log。更像是 `import uvicorn` 就失敗。作者自己寫「原因沒有再追」（`:22`），但 `traceability.md:142-143` 與 `spec.en.md:88` 已寫成「量到 `uvicorn.run(` 會弄壞題目」。
  - 若上一點成立，VA1 只說「Remove the call」（`traceability.md:199`），老師刪掉呼叫、留下 import，gate 通過而題目仍然是壞的。

### Q2
- **票**：**A**（失敗），附帶修改訊息：GI4 要寫出怎麼處理（改名、改忽略規則，或把不該打包的檔案寫進 `.fsignore`）。
- **理由**：老師看到「All checks passed」就會去發短連結，上課時學生打開是 404；這正是 F2 要消滅的情況。L1 與 hook 都用 `passed` 判定，做成「通過但有提示」要多一種檢查狀態。代價落在刻意留在本機的草稿：整批檢查會失敗，該題的 `challenge:verify` 也過不了 L1。
- **證據**：`scripts/challenge-validate.ts:350、:430-434、:456`；`scripts/challenge-verify.ts:295-298`；`scripts/challenge-lint-staged.ts:95-104`。CI 是乾淨的 checkout，不會有被忽略的本機草稿（`.github/workflows/quality-gates.yml:117`）。
- **反對其他選項的最強理由**：B 的結束碼是 0，只看結束碼的人、agent 與 L1 都會得到「可以發布」的結論。
- **題目或作者的建議有沒有錯漏**：有。「草稿可以用單題檢查避開」漏了代價：指定單題時不跑整棵樹的編號檢查（`scripts/challenge-validate.ts:437-441`）。有草稿的老師得看整批輸出，不能只看結束碼。這一句要寫進 README。

### Q3
- **票**：**B**，再補兩點：`src/.fsignore` 存在時也算來源檔；`src/` 裡有符號連結資料夾時，先指名那個連結，不要把連結底下的路徑交給 git。
- **理由**：`debug.log`、`.env` 這類檔案會打包進老師本機的題目，CI 建置的網站卻沒有，結果是「我這裡解得開、學生解不開」。成本只有一次目錄走訪，而且函式已經有了。
- **證據**：`scripts/challenge-utils.ts:59-107`；`scripts/challenge-keygen.ts:309-316`；`.gitignore:17、:27`（`.env`、`*.log`），兩者都不在內建排除清單（`scripts/challenge-utils.ts:10-19`）。
- **反對其他選項的最強理由**：A 只保證四種檔案。題目用到的樣板、資料檔被忽略時，仍然是「檢查全過，網站上是壞的」。
- **題目或作者的建議有沒有錯漏**：有。
  - `scanSrcDirectory` 單獨不決定打包什麼，keygen 還會傳入 `.fsignore` 的規則（`scripts/challenge-keygen.ts:316`）；分析器呼叫時沒有傳（`scripts/challenge-analyze.ts:214`）。照抄分析器的呼叫會誤報 N30 的情況。詞彙表 `traceability.md:29` 寫對了，題目沒有寫。
  - `.fsignore` 決定打包內容，自己卻在排除清單裡（`scripts/challenge-utils.ts:18`），所以不在 `traceability.md:29` 的來源檔定義內。它被忽略時，本機與 CI 會打包出不同的內容。
  - 走訪用 `statSync`，會跟著連結走（`scripts/challenge-utils.ts:77`）。`git check-ignore` 對連結底下的路徑會以錯誤結束（依我對 git 的了解，未實測），整題會落到 `failed`，老師只看到一句 git 的原文。

### Q4
- **票**：**A**，但 GI1 的最後一句要依指令分開寫。
- **理由**：建立翻譯是老師花時間的起點，寫完才知道不會進版控，代價最大。這裡只多查一個路徑，共用同一個函式。
- **證據**：`scripts/create-translation.ts:157-172`（已經有一串寫入前的拒絕，插得進去）、`:194-201`（第一次寫入）；`scripts/generate-redirects.ts:638-640`（未追蹤的翻譯會提示，但被忽略的資料夾不列出，見 `scripts/pre-commit.sh:463-464`）。
- **反對其他選項的最強理由**：B 讓 `create:challenge` 與 `create:translation` 對同一個名稱給不同答案，而被忽略的翻譯連 hook 的 W4 都不會提到。
- **題目或作者的建議有沒有錯漏**：有。`traceability.md:159` 的 GI1 對 `create:*` 共用「Choose another name, or change the rule.」。翻譯的名稱是既有題目的 slug，老師不能「換一個名稱」。`create:translation` 應該說「改忽略規則，或把題目的宣告資料夾與各語系說明頁一起改名」。

### Q5
- **票**：**A**。
- **理由**：D5 的驗收條件是「不含這個集合的訊息逐位元組不變」，只有 A 做得到。標題裡的引號很常見，老師看到多出來的反斜線會以為檔案被改壞。檔名真的叫 `\u202e` 六個字的歧義極少見，而且只影響顯示。
- **證據**：`decision.md:48`；`scripts/generate-redirects.ts:582-589`（`escapeName` 是 JSON 跳脫去掉外側引號，`"` 與 `\` 都會變）；`scripts/challenge-analyze.ts:304`（標題直接印出）。
- **反對其他選項的最強理由**：B 要放寬剛以 5：0 通過的驗收條件，而且會改動大量正常訊息，讓「沒改到別的輸出」無法用位元組比對證明。
- **題目或作者的建議有沒有錯漏**：無。

### Q6
- **票**：**A**，並修改替代說明的用詞。
- **理由**：不改的話，老師複製的指令看起來和實際貼上的不一樣，而且違反「出口不印原始字元」。老師的資料夾名稱幾乎不會有這些字元，誤傷很小；U+200D 已排除，表情符號不受影響。
- **證據**：`create-wxl/src/text.mjs:107-112`；`create-wxl/src/messages.mjs:115-135`。
- **反對其他選項的最強理由**：B 讓「每個出口」多一個例外，而且例外正好是要人複製到 shell 的那一行。
- **題目或作者的建議有沒有錯漏**：有。現有說明寫「這個值含控制字元」（`create-wxl/src/messages.mjs:117-118`），對 U+200B、U+00AD、U+202E 並不準確，`traceability.md:448`（E13）卻要求沿用「today's notice」。建議改成「含控制字元或看不見的格式字元」，並把這兩句列進「Canonical strings」與「Overridden contracts」。

### Q7
- **票**：**A**，範圍要擴大：除了 `localhost` 那兩處，wxl-create 裡把「結束碼 0 但有警告」當成不 clean 的句子也要一起改。
- **理由**：只改 `localhost` 兩句，SSRF 題目仍會卡住。提示會一直印出來，wxl-create 就判定 gate 不 clean，把題目送進自動修正，再略過翻譯。四個檔案本來就要改，同一張票處理最省。
- **證據**：`.claude/skills/wxl-create/SKILL.md:132、:254-256`（作者指出的兩處）；`:185`（結束碼 0 加 L1/L2 warning，例如寫死 localhost，就進自動修正）；`:194` 與 `SKILL.zhTW.md:174`（stdout 有 L1 或 L2 警告就不算 clean，略過翻譯）；`SKILL.zhTW.md:165`。
- **反對其他選項的最強理由**：B 會讓兩個 skill 對同一個輸出給相反的指示，而 wxl-create 把判斷交給 wxl-verify，agent 會同時讀到兩套說法。
- **題目或作者的建議有沒有錯漏**：有。
  - 「驗收與反模式各一處，中英、兩棵樹」不正確：中文版只有反模式一處（`SKILL.zhTW.md:232-233`），驗收那一句沒有對應的中文。中英不同步也要處理。
  - 漏了上面的 `:185`、`:194`、`:165`、`:174`。D25 與 V19（`traceability.md:66、:473`）只寫「two sentences」，照做會和 D24（`:65`）衝突。
  - 建議文字「只有在它不是題目的一部分時才拿掉」仍然邀請 agent 去拿掉。D25 的寫法（不要啟動伺服器，題目自己的主機名稱不要動）比較好。

### R1
- **票**：同意
- **理由**：`challenge:verify` 的 L1 直接呼叫 `challenge:validate` 的函式（`scripts/challenge-verify.ts:295`），已經涵蓋。`pnpm build` 雖然先跑 keygen，下一步的 `redirects:generate` 就會停（`package.json:30`），所以 keygen 不當入口不會讓 `dist` 發布出去。

### R2
- **票**：同意
- **理由**：一次列出所有壞路徑，老師不必修一個跑一次。現在的 A7（`scripts/fork-init.ts:1640-1644`）與未捕捉的讀取失敗（`:1555-1556` 的註解）說法各不相同，統一是必要的。「缺少檔案」仍由 A1、A6 等處理，界線清楚（`traceability.md:49、:370`）。

### R3
- **票**：同意但要修改：補上「暫存路徑是讀不到的一般檔案」與「狀態不明」兩種情況。
- **理由**：同意事項 5 明寫暫存路徑也適用「不是不存在或讀得到的一般檔案就停下」（`decision.md:61`），所以拒絕連結是照決議，不是新增。但 L9 只寫「a regular file left over」、L10 只寫連結、資料夾與其他非一般檔案（`traceability.md:378-379`），FA0 的暫存路徑文字也只有這幾種（`:169`）。照決議字面，讀不到的殘留檔要停下。

### R4
- **票**：同意但要修改：列出檔案清單，並寫明已經是 `silent` 的那一處怎麼辦。
- **理由**：我在主 checkout 的套件裡讀到 `toJS()` 確實會依 `logLevel` 印警告（`node_modules/yaml/dist/nodes/addPairToJSMap.js:57`）。但 D19 說「in the listed files」（`traceability.md:60`），文件裡沒有這份清單；我找到的呼叫在 `scripts/challenge-analyze.ts:136`、`challenge-retype.ts:274`、`challenge-keygen.ts:613`、`challenge-validate.ts:81`、`.vitepress/challenge/declaration.ts:71、:75`、`platform/shared/challenges.data.ts:47`、`create-wxl/src/layout-move.mjs:109`、`scripts/fork-init.ts:808、:1105`。最後一處現在是 `silent`，照字面會被改成 `error`；應寫成「`error` 或 `silent`」。

### R5
- **票**：同意
- **理由**：D7 要求兩邊都完整印出 `localhost`，用 `--json` 的人也要看得到。今天 L2 算完分析就把結果丟掉（`scripts/challenge-verify.ts:317-319`），只在有提示時加欄位，不影響既有的讀取者。

### R6
- **票**：同意
- **理由**：`scripts/prose-audit/` 與 `verify-project.py` 是維護本 repository 的工具，git、VitePress、pnpm 的輸出也不由我們控制。界線寫得夠清楚：被我們的指令轉印時仍要跳脫（`traceability.md:271-272`），例如 keygen 的 stderr（`scripts/challenge-verify.ts:327`）。

### R7
- **票**：同意但要修改：代價清單補一條「`fork:init` 不檢查有沒有缺說明頁」，並附 README 章節名稱。
- **理由**：`accept` 與既有的 `yes`、`run`、`delete` 都不同，不會被當成前面某題的回覆，選得好。三條代價和 README 相符（`README.md:268-271`），但 `README.md:271` 另外寫明 `fork:init` 不檢查缺漏，老師若以為工具會把關，就會在 commit 時才被擋。

### R8
- **票**：同意
- **理由**：GitHub Pages 的範本跑 `pnpm build`（`scripts/templates/deploy.yml.template:103`），README 教的完整建置也是（`README.md:178`）。上游 CI 單獨跑 `docs:build`，但前一步是 `challenge:validate`（`.github/workflows/quality-gates.yml:117-120`、`release.yml:79-82`），`dist` 會先被擋下。

## 其他

1. **V7 的例子與程式碼矛盾**：`traceability.md:461` 說 `flag{abc}` 與 `Ctf{a}` 兩邊都通過，還加註「longer than the minimum length」；`:290` 也說 `flag{abc}` 通過。實際上它們是 9 與 6 個字元，下限是 12（`scripts/challenge-source-display.ts:38`），會被 L1 的 `flag-length` 擋下（`scripts/challenge-validate.ts:252-259`）。例子要換成夠長的小寫 flag。
2. **V10 要求的輸出沒有標準字串**：`traceability.md:464` 說 gate 與 hook「each says what it read」，但 VA1～VA5（`:199-203`）沒有這種文字，V11（`:465`）又要求 `--json` 其餘逐位元組不變。要嘛補字串，要嘛刪掉這半句。
3. **`challenge:analyze` 的結束碼改變沒有列入 R**：VA5（`traceability.md:203`）讓它在有 finding 時結束碼為 1，今天有警告仍是 0（`scripts/challenge-analyze.ts:423-438`）。決議 D7 只談 verify 與 hook，所以這是新增的規範內容，R1～R8 與「Overridden contracts」都沒有列。我贊成改，但要列出來。
4. **D24 與 D25 不一致**：D24 說提示不會讓 agent 改檔、結束碼 0 只有一個意思（`traceability.md:65`），D25 與 V19 卻只改 wxl-create 的兩句（`:66、:473`），留下「有警告就不 clean」的舊規則（見 Q7）。
5. **`uvicorn.run(` 的量測結論寫得比證據強**：`traceability.md:142-143` 與 `spec.en.md:88` 當成已量到的事實，但量測紀錄自己說原因沒有追（`measure-server-start.md:22`），也沒有排除是 import 失敗（見 Q1）。
