# T-0087 第 6 階段 code review

兩個 `harness-reviewer`（`claude-opus-5-5`），範圍 `eb715c33e33c3cb3f89019d9a0b72cbbf6c9d59c`..`c60d5ef538816944433bfabcf7e53c24a2bac195`，2026-12-27。以下是原文，唯一的改動是把本機 worktree 的絕對路徑改成相對路徑。處置在 `code-review-T-0087-disposition.md`。

Spec 這一份是第二次派出的結果：第一次被模型的安全機制中止（`[reasoning_extraction]`，Request ID `req_011CiRi2Rnw14rC5X8cfyLhx`），沒有產出。經過見處置檔。

---

## T-0087 第 6 階段 code review：Standards 軸

範圍：base `eb715c3`…HEAD `c60d5ef`。我讀了 `product.diff`、`tests.diff`、`commits.txt`、`stat.txt`，並對照 worktree 裡的原始檔、測試輔助、票檔、`tdd-T-0087.md`、`mutations-T-0087.py`，以及你列的標準文件。我沒有 shell，所以下面沒有任何一項是實際執行測試得到的；凡寫「核對」的，都是讀檔與數算 diff 得到的。

**總結：** 沒有 high；medium 4 項（ST-1、ST-2、ST-11、ST-12），其餘是 low。主要問題有三類：
- 票檔紀錄的可重現性（ST-1、ST-2）。
- Windows／CI 上可能不穩的測試（ST-11、ST-12）。
- 幾處過時註解，以及測試的大量重複（重複列在氣味判斷）。

---

### 一、違反成文標準

**ST-1（medium，信心高）票檔 Coverage report 與 TDD 紀錄的驗證宣稱缺少重現指令或 commit**
- **位置：** 票檔 `.proj.tickets/0011-choosing-the-primary-locale/T-0087-create-wxl-asks-the-primary-locale.md:261-263`；`.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0087.md:3-6, 174-185`。
- **規則：** `docs/agents/workflow.md:118-121`（Ticket records）要求每一項「已驗證」的宣稱附上能重現它的指令，或是釘在某個 commit 上的 `path:line`。
- **證據：**
  - (a) 「`pnpm --dir create-wxl test`: 1,453 passed, 2 skipped, 47 files」有指令，但沒寫在哪個 commit 跑的。
  - (b) 「On the base commit … run on … `eb715c3`: 133 red, 429 green」有 commit，但沒有指令，也沒寫怎麼把新測試疊到舊程式上。
  - (c) 「a runner did it and wrote the log」：這個 runner 沒有 commit，每一案的紅綠紀錄無法重現。
  - (d) mutation 結果只寫「On the final code of stage 5」，沒有 SHA。
- **影響：** 第 6、7 階段和使用者無法重跑來核對這些數字，證據鏈斷在「我們說跑過」。

**ST-2（medium，信心高）test plan 第 35 列要求的檢查沒有留下紀錄**
- **位置：** 票檔 `:110`（第 35 列）；`tdd-T-0087.md` 全文；票檔 Coverage report `:243-263`。
- **規則：** 已核准的 test plan 第 35 列，加上 workflow.md 的 Ticket records。
- **證據：** 第 35 列要求三件事：每次改文件後跑根目錄四個測試檔（glossary、sentence-map、upstream-guard、toolchain-parity）；`pnpm test --run` 全套跑一次；跑 D23 的 `git diff --name-only … -- platform scripts .claude/skills .agents/skills`。我在 tdd 紀錄裡搜 `glossary.test`、`pnpm test --run`、`toolchain-parity`、`name-only`，一筆都沒有；Coverage report 只列了 create-wxl 套件的數字。
- **補充：** D23 那一項我從 `stat.txt` 核對過，確實沒有動到 `platform/`、`scripts/`，這個結論本身成立，只是缺紀錄。
- **影響：** 根目錄套件讀 README 與 GLOSSARY 的 pin（例如 Z1/Z2/E1/E2、upstream-guard）有沒有被這次改動打破，沒有證據；CI 的 `test` job 才會第一次看到。

**ST-3（low，信心中）「14 changed test files」與實際的 15 個不符**
- **位置：** `tdd-T-0087.md:176`。
- **證據：** `stat.txt` 列出 15 個改動的 `.test.mjs`：bin、engine-apply、failures、language、layout-move、pristine、run-git、run-no-setup、run-preflight、setup-questions、signals、upgrade-grammar、upgrade-record、upstream-config、write-scope。
- **影響：** 133+429 這組數字對應哪些檔案不明，可能漏跑一個檔（例如需要 `prepareDist` 的 bin），也可能只是筆誤。

**ST-4（low，信心高）Coverage report 把 write-scope 的改寫算了兩次**
- **位置：** 票檔 `:254-255`。
- **證據：** 第 11–17 列的「17 rewritten」已經含 write-scope（setup-questions 15 + engine-apply 1 + write-scope 1）；第 18–25 列的「1 rewritten」又是同一個 write-scope 測試。改寫的不同測試共 26 個，表上加總是 27。
- **核對成立的部分：** 新案例總數 118 我逐檔數過：4+3+14+1+14+1+3+26+36+7+6+3 = 118，與宣稱相符；各列的新案例數（33、12、3、33、29、4、4）也都對得上。
- **影響：** 帳目小誤差。

**ST-5（low，信心高）票檔 Files 清單過時**
- **位置：** 票檔 `:29`。
- **證據：** diff 新增了 `create-wxl/test/helpers/create-run.mjs`，也改了 `helpers/bin-package.mjs`，兩者都不在 Files 清單裡。
- **影響：** 跨票檔案衝突的判斷（「Shares files with」）少了兩個檔。

**ST-6（low，信心中）test plan 第 14 列說要「取代」既有測試，實作卻是保留**
- **位置：** 票檔 `:89`；`create-wxl/test/setup-questions.test.mjs:587-611`（既有測試，只加了 `--primary-locale zh-TW`）與 `:1122` 附近（新的 W18 all six）。
- **證據：** 計畫寫「W18's six replace the existing "(every flag given)" test」；實作留下既有測試，又加了 W18，兩者驗證同一件事。這個偏離沒有記錄。
- **影響：** 測試重複；與核准的計畫不一致又沒有說明。

**ST-7（low，信心高）註解沒有隨改動更新**
- 規則：test plan「Comments in the code that stop being true, changed with their cycle」。下面四處不在計畫列的清單裡，所以漏了：
  - `create-wxl/src/questions.mjs:161-166`：askField 的說明還寫「(and, for `host`, mapped)」，現在 `primaryLocale` 也會對應（`:185-192`）。
  - `create-wxl/src/run.mjs:54-56`：run() 列的失敗路徑訊息「(CW-E09, CW-E11, CW-E14, CW-W05)」沒有新的 CW-E16。
  - `create-wxl/src/messages.mjs:1-8`：檔頭列舉的失敗路徑同樣沒有 CW-E16。
  - `create-wxl/src/run-shared.mjs:1-8`：檔頭說這裡是「steps 6-9 (0005) and the upgrade path's step 7 (0006) can call the same functions」，但新加的 `generateRedirects`（`:179-203`）只有建立靶場的路徑會用。
- **影響：** 讀者照註解找訊息或共用範圍時會漏掉 CW-E16。

**ST-8（low，信心中；目前不影響行為）註解寫「ASCII letter case」，程式卻用 Unicode 的 `toLowerCase`**
- **位置：** `create-wxl/src/questions.mjs:154-158`。
- **規則：** 註解要屬實，D2 也只說 ASCII 大小寫。
- **證據：** `mapPrimaryLocaleAnswer` 用 `String.prototype.toLowerCase()`，這是完整的 Unicode 對應。例如 U+212A KELVIN SIGN 會變成 ASCII 的 `k`。`en`、`zh-TW` 的字母都碰不到這種情況，W9 的 `én`、全形 `ＥＮ` 也測得出來。
- **影響：** 以後語系清單出現含 `k` 的代號（例如 `ko`）時，會接受非 ASCII 的答案，與 D2 不符；目前沒有影響。

**ST-9（low，信心高）改寫的既有測試用和程式相同的寫法算出期望的 range.json**
- **位置：** `create-wxl/test/run-no-setup.test.mjs:21`；`create-wxl/test/engine-apply.test.mjs:208-215`；`create-wxl/test/pristine.test.mjs` 的 `expectedRangeJsonTemplate`（把 `zh-TW` 寫死在 template 裡，那一段還算是字面值）。
- **規則：** 票檔 Conventions `:63`（Record「never with `JSON.stringify` of an object built as the code builds it」）；`.claude/skills/tdd/SKILL.md:31`（tautological）。
- **證據：** 期望值是 `JSON.stringify({ upstream: {...}, primaryLocale: 'zh-TW' }, null, 2) + '\n'`，與 `create-wxl/src/pristine.mjs:265-266` 的序列化完全相同。
- **緩和因素：** 測試裡的物件字面值固定了鍵的順序，MW9a 也被這些測試殺掉；新測試都改用 `recordText` 字面值。
- **影響：** 縮排或換行格式若和程式一起改壞，這幾個測試不會變紅。

**ST-10（low，信心高；計畫刻意如此，列出供參考）`_redirects` 的期望值與受測程式出自同一個產生器**
- **位置：** `create-wxl/test/helpers/create-run.mjs:55-58`（`realRedirects` 呼叫 `scripts/generate-redirects.ts` 的 `generateRedirects`）；`create-wxl/test/helpers/deps.mjs:85`（單元測試的 `loadRedirects` 載入同一個 `.ts`）。
- **規則：** 使用者要求「期望值來自獨立來源」；tdd 的 anti-pattern。
- **證據：** `redirectsFor` 與 `generateRedirects` 最後都呼叫 `generateFor`（`scripts/generate-redirects.ts:385-413`）。
- **緩和因素：** 有 `expected !== realRedirects('zh-TW')` 的健全性檢查；MW19 被殺。
- **影響：** 這些斷言只驗證接線（有沒有用選的語系產生、寫到哪裡），不驗證內容。內容正確與否要靠 T-0084 的測試。

**ST-11（medium，信心中）真的 git commit 之後馬上走訪 `.git`，可能在 macOS 或 Windows CI 不穩定**
- **位置：** `create-wxl/test/run-git.test.mjs:771`（新的 L2）經由 `create-wxl/test/helpers/create-run.mjs:90`（`after: await snapshotTree(parent)`）。
- **規則：** `docs/agents/platform-notes.md:29-33`：git commit 可能觸發背景的 auto-maintenance；自己 spawn git 之後又走訪 `.git` 的 helper，也要關掉 `maintenance.auto` 與 `gc.auto`。
- **證據：**
  - 這個案例把程式自己的 `createSpawnGitRunner()` 交給 run。`create-wxl/src` 裡完全沒有 `maintenance`（只有 `test/helpers/real-git.mjs:17-23` 的 `verifyGit` 有關掉）。
  - `createRun` 回傳之前一律呼叫 `snapshotTree(parent)`，會走進 `range/.git`。`snapshot.mjs:31` 的 `lstat` 沒有 try/catch。
  - PR #76 就遇過 `maintenance.lock` 在走訪時出現又消失的 ENOENT。
- **相關、信心低：** bin 的新 L2（`create-wxl/test/bin.test.mjs` 的新 describe）讓子行程跑真的 git，再由 `onTestFinished` 刪除資料夾。若背景 maintenance 還沒結束，Windows 上可能 EBUSY（platform-notes.md:34-37）。
- **影響：** 偶發的紅燈。

**ST-12（medium，信心低）新案例落在每案 3 秒逾時的檔案裡，在 Windows CI 可能逾時**
- **位置：** `create-wxl/test/setup-questions.test.mjs:23` 與 `create-wxl/test/engine-apply.test.mjs:28`，兩個檔都設了 `vi.setConfig({ testTimeout: 3000 })`。
- **規則：** `create-wxl/vitest.config.mjs:7-9` 寫明 Windows runner 上單一測試接近 5 秒就會隨機逾時（T-0082）；test plan 也寫這些測試會在 windows-latest 跑。
- **證據：**
  - 新案例大多跑完整的建立流程，包含引擎；選 `en` 的還要載入並執行 `generate-redirects.ts`。
  - W9 的 10 個案例被拒後都答 `1`（`en`），每案都多跑一次產生器。
  - locale-list 那一案（`:1190`）做了 `vi.resetModules()`，重新 import 整個模組圖，又連跑 3 次。
  - engine-apply 的 W15、W17 也選 `en`。
- **影響：** 跨平台 CI 可能偶發逾時。我沒辦法實測，所以信心低。

**ST-13（low，信心高）locale-list 測試沒有斷言結束碼或 stderr**
- **位置：** `create-wxl/test/setup-questions.test.mjs:1190-1209`。
- **規則：** tdd tests.md「測可觀察的行為」。
- **證據：**
  - 三次 run 都只找 stdout 裡的行，不看 `exitCode` 或 `stderr`。計畫說這幾次應該停在摘要、印 CW-E15。
  - 如果印完摘要之後變成 CW-E14（bug），這個測試仍然是綠的。
  - `--primary-locale ja` 那一次也只檢查摘要那一行。
- **影響：** 斷言比計畫描述的弱。

**ST-14（low，信心中）mutation 腳本的可攜性與穩健性**
- **位置：** `.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0087.py:144-165`。
- **證據：**
  - `cp -Rc`／`cp -a` 與 `node_modules/.bin/vitest` 只能在 POSIX 上用，Windows 不行。
  - `subprocess.run(timeout=240)` 逾時會丟出 `TimeoutExpired`，沒有接住，整批中止。vitest 沒寫出報告時，`json.load` 會 FileNotFoundError。
  - `json.load(open(...))` 沒有關檔。
  - `git checkout-index -a` 複製的是 index，不是 HEAD：有 staged 變更時，結果反映的是 index。
  - JOBS=3 會同時複製三份 repo 加 node_modules。記憶裡記過磁碟曾只剩約 12 GiB。
- **影響：** 換平台或環境不乾淨時，重現性下降。判定邏輯（每個檔都要變過、點名的測試都要紅）本身是保守的。

**ST-15（low，信心中；判斷題）部分案例實際上是先寫好、後加入的**
- **位置：** `tdd-T-0087.md:14-44`；票檔 `:261-262`。
- **規則：** `.claude/skills/tdd/SKILL.md:32`（horizontal slicing）。
- **證據：** 「The cases of a cycle were drafted together beforehand」。W2 的 12 案有 11 案、W3 全部、W4 的 3 案，加入時已經是綠的，在迴圈裡沒有看過它們變紅。
- **緩和因素：** 在 base commit 上全部是紅的，報告也已經老實寫出來。
- **影響：** 對過程的忠實度打折，但對結果有補強證據。

**ST-16（low，信心高）票檔 Context 沒有更新**
- **位置：** 票檔 `:15`。
- **證據：** 還寫「Decisions to show the user, and have confirmed, before implementing」；Comments `:449-458` 已經記錄使用者確認過了。
- **影響：** 只讀 Context 的人會以為還在等確認。

**ST-17（low，信心中）`pristine.mjs` 的註解讀起來自相矛盾**
- **位置：** `create-wxl/src/pristine.mjs:259-260`。
- **證據：** 「`primaryLocale` is not part of P4 … a pristine range has none」寫在 P4 的 `writeRangeJson` 上，而這個函式在拿到值時就會寫入它。意思要和 Reading 3 一起讀才通。
- **影響：** 可讀性。

**ST-18（low，nit）新增的註解與文字行超出周圍的換行寬度**
- **位置：** `create-wxl/bin/create-wxl.mjs:8`、`create-wxl/src/run-shared.mjs:207`、`create-wxl/src/questions.mjs:132`、`README.md:77, 79`。
- **說明：** repo 沒有 formatter 設定，只是和周圍約 100 欄的寫法不一致。

---

### 二、氣味（判斷題，依 smell-baseline，另列）

**SM-1 Duplicated Code（medium-low）測試裡大量幾乎相同的案例**
- **位置：**
  - `create-wxl/test/upgrade-record.test.mjs:208-275`：W16 三案，每案約 20 行，只差 `primaryLocale`。
  - `create-wxl/test/setup-questions.test.mjs`：W8 7 案（`:955` 起）、W9 10 案（`:1004` 起）、L3 5 案（`:1213` 起）。
  - `create-wxl/test/pristine.test.mjs`：L2 3 案（`:416` 附近）、L3 2 案。
  - `create-wxl/test/failures.test.mjs:511` 起 L4 的前 4 案。
  - `create-wxl/test/engine-apply.test.mjs` 的 W15 兩案各自組一次 fixture。
- **對照的既有寫法：** `create-wxl/test/bin.test.mjs:81-82` 的 S-28 註解「as one table instead of three near-identical it.each blocks」，`run-preflight` 也用 `it.each`。
- **其他重複：**
  - `REQUIRED` 在 `create-wxl/test/run-preflight.test.mjs:425` 又定義了一次，與 `helpers/create-run.mjs:21` 相同。
  - S7 的字面值在 `setup-questions.test.mjs:32`、`:1305-1308` 附近與 `signals.test.mjs` 新的 describe 裡各寫一次。
- **影響：** 以後改文字或流程要改十幾個地方。

**SM-2 Mysterious Name（low-medium）同一個函式名，兩種意思**
- **證據：** `create-wxl/src/run-shared.mjs:181` 的 `generateRedirects`（收 deps，寫檔，回傳 boolean）與 `scripts/generate-redirects.ts:385` 的 `generateRedirects`（讀 range.json，回傳文字）同名，契約完全不同。
- **影響：** `run.mjs:14` 匯入的是前者，`helpers/create-run.mjs:9` 匯入的是後者；MW33 也得用別名繞開。建議改成 `writeShortLinks` 這類名字。

**SM-3 Divergent Change／放錯位置（low）語系常數放在 `layout-move.mjs`**
- **證據：** `LOCALES` 與 `DEFAULT_PRIMARY_LOCALE` 在 `create-wxl/src/layout-move.mjs`，這是一個需要 `yaml` 的版面轉換模組。結果：
  - `argv.mjs:5` 與 `questions.mjs:8` 為了一個常數去 import 版面轉換模組。
  - `messages.mjs:187-188` 因為不能 import 它，只好把清單當欄位傳進來。
  - `questions.mjs:172` 每一題的 prompt 都要多傳 `{ current, locales }`。
- **建議：** 抽出一個沒有依賴的 `locales.mjs`，就能消掉這些繞路。D112 與 D8 只要求「字面複製並測試相等」，沒有指定要放在哪個檔。

**SM-4 Duplicated Code／Repeated Switches（low）**
- 預設值規則 `flags['primary-locale'] ?? DEFAULT_PRIMARY_LOCALE` 寫了兩次：`create-wxl/src/run.mjs:256` 與 `create-wxl/src/questions.mjs:259`。
- `askField` 每加一題就多一個 `if (field === …)` 分支（`questions.mjs:185-201`）；改成每題一個 mapper 的表會比較好擴充。

---

### 三、核對過、沒有發現的項目

- **台灣用語：** 新的 zh-TW 訊息（S7、S7-INVALID、S6-PRIMARY-LOCALE、CW-E16）、README.md、GLOSSARY、票檔的「給使用者」與 Comments 我都讀過，沒有中國大陸用語。訊息逐字等於 `traceability.md:224-227` 的 Canonical strings。`test-plan-T-0087-challenge.md` 的「定讞觀察」用詞偏法律語感，但那是 challenger 原文照錄。
- **GLOSSARY 格式：** 新句子沒有數字、反引號或檔名，用的詞與「主語系」「語系」詞條一致。
- **README 中英對照：** C1 的問題順序、`--primary-locale`、`en`/`zh-TW`、「4.0.0 之後」的句子，兩份 README 都對得上。
- **註解屬實：** `bin/create-wxl.mjs:8` 與 `:105-107`、`layout-move.mjs:1-5`、`messages.mjs:187-188`（messages.mjs 的依賴鏈確實沒有 yaml）、`run.mjs:325`。
- **Node 22 相容：** `--import` 搭配 file URL、`Array.prototype.at`、`Object.hasOwn`、`onTestFinished` 都沒問題。
- **Windows：**
  - 路徑都用 `join` 組，比對都用 `endsWith(join(...))`。
  - 預期的錯誤碼（ENOENT）在各平台一致，沒有依賴 ENOTDIR。
  - spawned bin 的 stub 用 `pathToFileURL(stub).href`。
  - 程式設了 `GIT_CONFIG_NOSYSTEM`，所以 runner 的 autocrlf 不會影響 blob 比對。
- **恆真斷言：** 沒有找到。MW 腳本會先確認每個檔都被改到，再要求點名的測試都紅；L3 的 `not.toHaveBeenCalledWith('step-9-redirects')` 和 `loadRedirects` 的斷言部分重複，但不是恆真。
- **test plan 一致性：** 各案的答案序列（W11 被拒的那一案、engine-apply 三輪、EOF 計數、write-scope）逐一數過，與題目順序相符。

### 相關檔案

- .proj.tickets/0011-choosing-the-primary-locale/T-0087-create-wxl-asks-the-primary-locale.md
- .proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0087.md
- .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0087.py
- create-wxl/src/questions.mjs
- create-wxl/src/run-shared.mjs
- create-wxl/src/run.mjs
- create-wxl/src/messages.mjs
- create-wxl/src/pristine.mjs
- create-wxl/test/helpers/create-run.mjs
- create-wxl/test/helpers/snapshot.mjs
- create-wxl/test/run-git.test.mjs
- create-wxl/test/setup-questions.test.mjs
- create-wxl/test/upgrade-record.test.mjs
- docs/agents/platform-notes.md
- docs/agents/workflow.md

---

## T-0087 Code review（Spec 軸）報告

**範圍**：我讀了 spec-packet 裡的 product.diff、tests.diff、requirements.md、test-plan.md，也讀了 worktree 內相關的檔案：`create-wxl/src` 的 run、run-shared、argv、questions、messages、pristine、upgrade、merge-apply，`create-wxl/bin/create-wxl.mjs`，`create-wxl/test/helpers/*`，`scripts/generate-redirects.ts`，`.vitepress/locales.ts`，README.md、README.en.md、GLOSSARY.md，以及 0011 的 traceability.md 與 tickets.md。base 是 eb715c3，HEAD 是 c60d5ef。

**沒有核對到的部分**：
- 我只有 Read、Grep、Glob，沒有 shell，所以沒有跑測試、沒有跑 prose-audit（row 34）和 C12 snippet。「測試全綠」是照 diff 推定的，不是我實際驗證的結果。
- diff 是否包含 pending 與 untracked 的變更，我無法自行確認，以 parent 提供的兩份 diff 為準。

**結論**：五項檢查裡沒有找到 high 或 medium 的缺漏或不符。
- 需求每一列的行為都做到了：D1–D5、D8 中 create-wxl 的那一半、D11、D12，以及 W1–W18、L2–L5、L8 最後一款、F14。
- 四個標準字串（S7、S7-INVALID、S6-PRIMARY-LOCALE、CW-E16）的中英文都逐字相符。traceability.md:220 定義 `<v>` 是 jsonValue、`<cur>` 是原值，實作也是這樣處理。
- README 與 GLOSSARY 的新敘述都屬實。
- 下面列的都是 low 等級，或我不確定的項目。

### 發現

**SP-1**
- 需求列：D2「its code in any ASCII letter case」
- 位置：`create-wxl/src/questions.mjs:156-159`
- 證據：`mapPrimaryLocaleAnswer` 用 `toLowerCase()` 比對，這是 Unicode 規則，不限 ASCII。例如 U+212A KELVIN SIGN 會轉成 `k`。
- 影響：目前清單只有 `en`、`zh-TW`，碰不到這個問題。但清單以後加入含 `k` 的語系代號（例如 `ko`）時，非 ASCII 的答案會被接受，違反 D2。row 13 的 `én`、`ＥＮ` 擋不到這種情況。
- 判定：不符（潛在）
- 嚴重度：low；信心：medium
- 最小修法：只轉換 A–Z，例如 `s.replace(/[A-Z]/g, c => c.toLowerCase())`。或者先確認答案是 `/^[\x20-\x7e]*$/` 再比對。

**SP-2**
- 需求列：Overridden contracts「`upstream`, then `primaryLocale`, added after P4; P4 … do not change (D3, D5)」
- 位置：`create-wxl/src/pristine.mjs:99-103`、`create-wxl/src/run.mjs:320`
- 證據：
  - `primaryLocale` 是在 P4 自己的 `writeRangeJson` 裡寫入的，不是 P4 之後的另一步。
  - JSDoc 寫「`primaryLocale` is not part of P4」，但這支被標為 P4 的函式實際上會寫它。
- 影響：行為符合 D5（upgrade 與 publish 都不帶這個值），而且 test plan 的 Reading 3 已經核准這種做法。只是字面上和「added after P4」不同，註解讀起來也自相矛盾。
- 判定：不符（字面）
- 嚴重度：low；信心：low（已有核准的 Reading）
- 最小修法：JSDoc 改成「P4 writes `upstream`; the create path's caller may add `primaryLocale` in the same write (Reading 3)」。

**SP-3**
- 需求列：「Comments in the code that stop being true」
- 位置：`create-wxl/src/questions.mjs:161-166`
- 證據：askField 的 JSDoc 寫「a non-empty answer is trimmed, then validated (and, for `host`, mapped)」，但 S7 現在也會被 map 成清單上的拼法。
- 影響：註解不再完整。
- 判定：不符（註解）
- 嚴重度：low；信心：high
- 最小修法：改成「for `host` and `primaryLocale`, mapped」。

**SP-4**
- 需求列：Overridden contracts「0005 Step order, step 9, and the CW-E09 row (D10)」
- 位置：`create-wxl/src/messages.mjs:5-6`、`create-wxl/src/run.mjs:53-57`
- 證據：
  - messages.mjs 開頭列出的 failure paths 只有「CW-E09, CW-E11, CW-E14, CW-W05」，沒有新加的 CW-E16。
  - run.mjs 的 `run` JSDoc 寫「the full set of failure-path messages (CW-E09, CW-E11, CW-E14, CW-W05)」，也漏了 CW-E16。
- 影響：寫著「full set」的註解變成不實。
- 判定：不實（註解）
- 嚴重度：low；信心：high
- 最小修法：兩處都補上 CW-E16。

**SP-5**
- 需求列：C6，以及 0010 U135（設定紀錄的句子）
- 位置：`GLOSSARY.md:384`
- 證據：U135 在 stage 6 用 grep 要求的句子「其他情況的主語系由老師自己記進去」，被改成「其他已經建好的靶場，主語系由老師自己記進去」。舊句在本票之後確實不再為真，所以改寫是必要的。但 0011 的 Overridden contracts 沒有列出 U135 被覆寫。
- 影響：日後若有人照 0010 U135 的 grep 重驗，會得到 0 筆。證據鏈缺了這一環。
- 判定：缺少（契約記錄）
- 嚴重度：low；信心：medium
- 最小修法：在 0011 的 Overridden contracts 補一列「0010 U135 的第二句 → C6 的新句」。

**SP-6**
- 需求列：C1 與 C12（README 敘述是否屬實）
- 位置：`README.md:194`、`README.en.md:196`
- 證據：README 寫「不想互動回答，也可以直接帶齊參數」／「pass every flag directly」，下面的範例沒有 `--primary-locale`，接著的段落才介紹它是可選的。
- 影響：「every flag」和範例之間有小小的落差。讀者可能以為範例已經帶齊所有旗標。
- 判定：不實（輕微）
- 嚴重度：low；信心：low
- 最小修法：改成「帶齊必要參數」／「pass the required flags」，或在範例裡加上 `--primary-locale en`。

**SP-7**
- 需求列：test plan Conventions「Record … never with `JSON.stringify` of an object built as the code builds it」
- 位置：`create-wxl/test/run-no-setup.test.mjs:20-22`、`create-wxl/test/engine-apply.test.mjs:208-216`
- 證據：這兩處改寫過的既有測試，仍然用 `JSON.stringify({ upstream, primaryLocale: 'zh-TW' }, null, 2) + '\n'` 產生期望值，和程式的寫法相同，沒有用字面範本（`recordText`）。
- 影響：鍵的順序仍然驗得到。但格式和程式用的是同一套方法，如果兩邊一起錯，這兩個測試抓不到。
- 判定：不符（測試慣例）
- 嚴重度：low；信心：high
- 最小修法：改用 `recordText('zh-TW', { commit })`。

**SP-8**
- 需求列：test plan row 8 的 boundary「the override `CREATE_WXL_COMMIT` unset, empty and set」
- 位置：`create-wxl/test/run-no-setup.test.mjs:229-254`
- 證據：
  - 新加的 W13 測試用 RF，只涵蓋 unset 與 set。
  - empty 只出現在既有的 tracer（`:43-46`），而 tracer 用的是 PRISTINE_FIXTURE，沒有 `_redirects`，也沒有斷言「not loaded」。
- 影響：empty override 加上 `_redirects` 是哨兵值、而且不載入產生器，這個組合沒有測試。
- 判定：缺少（boundary）
- 嚴重度：low；信心：medium
- 最小修法：在 W13 加一案，帶 `CREATE_WXL_COMMIT: ''`。

**SP-9**
- 需求列：test plan row 15 的 boundary「reached by the summary's `n` and by an engine rejection; `en` typed in the first pass, and from the flag」
- 位置：`create-wxl/test/setup-questions.test.mjs:1130-1160`
- 證據：已有三種組合：n＋手打、n＋旗標、engine rejection＋手打。缺 engine rejection＋旗標（例如 `--primary-locale en --repo bad`）。
- 影響：row 的文字是否要求完整的組合矩陣有歧義，所以這一案可能不算缺漏。
- 判定：缺少（可能）
- 嚴重度：low；信心：low
- 最小修法：補一案 `[--primary-locale en, --repo bad]`，斷言第二輪的 S7 顯示 `en`。

**SP-10**
- 需求列：test plan row 29 的 boundary「`en` by flag and by answer」（同時適用 CW-E12 與 CW-W05）
- 位置：`create-wxl/test/signals.test.mjs:972-985`
- 證據：CW-E12 的「旗標」與「答案」兩種來源都有測試（engine-apply），但 CW-W05 只測了旗標這一種。
- 影響：CW-W05 的列印與 setupArgv 共用同一條路徑，風險很低。
- 判定：缺少（可能）
- 嚴重度：low；信心：low
- 最小修法：補一案互動回答 `1`、在 step-11 送 signal。

**SP-11**
- 需求列：test plan row 14「W18's six replace the existing "(every flag given)" test」
- 位置：`create-wxl/test/setup-questions.test.mjs:584`
- 證據：既有的「(every flag given)」測試沒有被取代，而是保留下來並加上 `--primary-locale zh-TW`，另外又新增一個 W18「all six」測試。
- 影響：名稱再度屬實，涵蓋也還在，只是和核准的計畫做法不同，兩個測試有部分重複。
- 判定：不符（計畫做法）
- 嚴重度：low；信心：high
- 最小修法：維持現狀，並在票上記錄這個偏離；或刪掉其中一個。

**SP-12**
- 需求列：test plan row 11「stdout up to and including S6, compared whole」
- 位置：`create-wxl/test/setup-questions.test.mjs:883-884`
- 證據：
  - `upToApply` 的註解寫「The lines up to and including the last summary's own question」，但實作 `slice(0, lastIndexOf(APPLY))…slice(0, -1)` 不包含 S6 那一行。
  - S6 那一行實際上只是隱含地被驗到：如果找不到，`lastIndexOf` 會回 -1，比對就會失敗。
- 影響：註解不實。涵蓋大致還在。
- 判定：不實（註解）
- 嚴重度：low；信心：high
- 最小修法：註解改成「up to, not including」；或回傳值也包含 APPLY 那一行。

### 逐項確認（無發現）

1. **行為**：
   - argv 只接受清單上的值，完全相符才算；不符時 CW-E02 會指出那個值。和 `--no-setup` 衝突時，照清單順序指出較早的旗標；`upgrade` 會拒絕這個旗標。
   - 非互動模式、`--no-setup`、互動模式都會寫入 `primaryLocale`，沒有選時是 zh-TW。
   - engine argv、CW-E12、CW-W05 都不帶這個值。
   - upgrade 與 publish 呼叫 `writeRangeJson` 時不帶 `primaryLocale`（`upgrade.mjs:485,509`、`publish.mjs:415`）。
   - 只有非預設語系才會產生短連結：先載入，載入後檢查 signal，再呼叫 `redirectsFor`，失敗時是 CW-E16；接著是 checkpoint `step-9-redirects`、signal 檢查、寫檔，寫檔失敗時是 CW-E09。
   - bin 以 file URL 載入 `dist/redirects/scripts/generate-redirects.mjs`，而且只在 step 2 檢查過雜湊之後才載入。
   - 沒有找到多做的行為。
2. **Boundary**：35 列裡，除了 SP-8 到 SP-10，每一列列出的 boundary 都找得到對應的測試。
3. **標準字串**：逐字相符，詳見上方「結論」。
4. **README 與 GLOSSARY**：
   - C1 的題目順序與 `range.json` 會記錄主語系的說法屬實。
   - C12 的「4.0.0 之後」句子在兩份 README、兩個段落都有，並說明了原因。
   - 「epic 0011」那句已經被取代。
   - GLOSSARY 的「建立靶場的指令同時記下老師選的主語系，老師沒有選就記繁體中文」屬實，被釘住的句子都還在。
5. **Overridden contracts 中屬於本票的註解**：`layout-move.mjs` 的第一段註解（改成 D8 的理由）、bin 開頭、questions.mjs 與 messages.mjs 的 S1-S7、run-shared.mjs 與 pristine.mjs 關於 P4 的註解都已經改了。遺漏的是 SP-3、SP-4。

### 相關檔案
- create-wxl/src/questions.mjs
- create-wxl/src/messages.mjs
- create-wxl/src/run.mjs
- create-wxl/src/pristine.mjs
- GLOSSARY.md
- README.md
- README.en.md
- create-wxl/test/run-no-setup.test.mjs
- create-wxl/test/engine-apply.test.mjs
- create-wxl/test/setup-questions.test.mjs
- create-wxl/test/signals.test.mjs
