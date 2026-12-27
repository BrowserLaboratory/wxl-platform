# T-0088 第 6 階段審查原文：第 4 輪，整體，Standards

`harness-reviewer` 在 2026-12-27 對 `a6307b5..ce9f7d0` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

## T-0088 全票審查，Standards 面向

範圍：manifest 列的 9 個檔案，base `a6307b5`..HEAD `ce9f7d0`。manifest 寫明 working tree 與 index 都是乾淨的，也沒有未追蹤檔案，所以範圍只有已 commit 的內容。我只讀檔，沒有執行任何測試或指令；凡是說到「會紅、會綠」的地方，都是讀程式推出來的。

結果：沒有 high，medium 1 項，其他都是 low。`code-review-T-0088.md` 列為「不改」的項目（V10、V12、V16、V17、V21、S1、S4、S5、F9、F18、F21、F23 等），除非下面寫了新的理由，否則沒有再報。

### 一、`scripts/fork-init.ts`：檔頭、註解與程式是否一致

**1. `scripts/fork-init.ts:2002`，註解不實（與 `treeError` 的說明互相矛盾）。low，信心高**
- 註解：「`// A tree error: nothing was written, and no warning collected before it is printed.`」
- `treeError` 的說明（543–558）寫的是：T55 寫入失敗時，已經寫入的檔案會留在磁碟上。F15 正好是這種情況：deploy workflow 已經寫了，`range.json` 或 `_redirects` 才失敗。
- 這次把 A10、A11 刻意放到最後才寫，這句「nothing was written」就更容易誤導下一個讀的人。這行是舊的，但和這次的設計直接衝突。

**2. `scripts/fork-init.ts:1737-1741` 對 `1334-1336`，同一件事有兩種說法。low，信心高**
- 寫入階段的註解只列了 config → manifest → home pages、short link → doc anchors，沒有 A10、A11。
- 「A10、A11 最後寫，排在 deploy workflow 之後」只寫在 1334 的 `writePrimaryLocale` 宣告旁。實際寫入的位置在 1747–1750 和 1880。
- 只讀寫入階段那段的人，看不出 `range.json` 會晚於 workflow 才寫。

**3. `scripts/fork-init.ts:1527-1531`，同一段裡自相矛盾，而且有歧義。low，信心中**
- 開頭說「`A mode: only the identity anchors (A1–A9, traceability.md) and the workflow`」，同一段後面又加上 A10、A11。
- 「`A10 (`range.json`, which --site-name alone reads)`」裡的 alone 可以讀成「只有 `--site-name` 會讀它」。實際上 `--primary-locale` 也會讀並且編輯它。
- 1530 這行約 130 字元，比全檔慣用的約 100 字元寬度長。

**4. `scripts/fork-init.ts:15`，語系清單的第三份寫死副本。low，信心中**
- `[--primary-locale en|zh-TW]` 寫死了清單。F14 只比對 `LOCALES` 常數和 `.vitepress/locales.ts`，管不到檔頭這行。
- 上游之後要加 `ja`（epic 規劃已有）時，這是一處會被漏改、也不會有測試轉紅的地方。

**5. `scripts/fork-init.ts:543-550`，`treeError` 的說明列舉不完整。low，信心中**
- 「`The manifest check (A1) below and, in anchor mode, a write failure partway through (T55) both return one of these.`」
- 實際上 A6～A8、A10、A11，以及 D25 的舊版面錯誤，也都回傳 `treeError`。前半句這次改了，這一句沒有跟上。

**6. `scripts/fork-init.ts:65-69`，Exit codes 沒有涵蓋新的 `main().catch`。low，信心中**
- `main().catch(…)` 讓任何未捕捉的錯誤固定以 1 結束，例如 T2 的讀取失敗、只帶 `--site-name` 而 `range.json` 沒有權限。
- 檔頭只列了參數錯誤、tree error 和產生器載入失敗。

**7. `scripts/fork-init.ts:102-110`，Mysterious Name／排列順序。low，信心低**
- `isListed` 夾在 `RedirectsFor` 和 `DEFAULT_PRIMARY_LOCALE` 之間。
- `DEFAULT_PRIMARY_LOCALE` 的 JSDoc 寫「`the same copy`」，要往上跳過兩個宣告，才知道指的是 `LOCALES` 那份副本。

**8. `scripts/fork-init.ts:904`，只用一次的抽象（Speculative Generality，屬判斷題）。low，信心中**
- `const homeRel = (locale: Locale) => …` 只在 1635 用一次。
- 測試檔另有一個同義的 `homeOf`（測試檔 5870），兩邊名字還不一樣。

**9. `scripts/fork-init.ts:1597` 對 `1709-1710`，Data Clumps（判斷題，可能與 S3 重疊）。low，信心低**
- 「待寫入的檔案」在同一個函式裡有兩種寫法：`rangeWrite` 是 `{ next, raw }` 物件，`_redirects` 卻拆成 `redirectsRaw`、`redirectsNext` 兩個 `let`；`homeWrites` 和 `docWrites` 又是第三種形狀 `{file,next,raw}`。
- 影響只是要多讀幾處。如果審查紀錄裡的 S3 指的就是這件事，請略過。

**10. `scripts/fork-init.ts:1605-1608`，`--dry-run` 時也會推出「is new」的警告。low，信心中**
- dry-run 什麼都沒寫，卻印出「`range.json is new: commit it, …`」。讀者可能以為檔案已經建立了。
- `dryRunAgrees` 要求兩種執行的 warnings 相同，所以這是被釘住的行為。報出來讓使用者判斷是否接受。這和 Q2（警告會遺失）是不同的問題。

**11. `scripts/fork-init.ts:579`、`1639`，排版。low，信心高**
- `firstLineEnding` 的 JSDoc 改寫之後斷行不自然，第一行過長。1639 也約 125 字元。
- repo 沒有 formatter 設定，純屬一致性。

### 二、`tests/unit/scripts/fork-init.test.ts`

**12. `fork-init.test.ts:5659-5669` 與 `expectRefusal`（5129）功能重疊（Duplicated Code）。low，信心高**
- `dryRunAgrees(…, 1)` 的六個拒絕案例（not JSON、range.json 是資料夾、不是物件、編號重複、缺首頁、`_redirects` 是資料夾），在 F10、L11、L13 已經用 `expectRefusal` 跑過一般與 `--dry-run` 兩種。
- 結果是每個案例多建兩棵 fixture、多跑兩次引擎，卻沒有多驗到東西。

**13. 同一張 A10 錯誤表，用兩種寫法寫了兩次（Duplicated Code）。low，信心高**
- F10 是逐一寫成 `it`（5387–5445），H7 是 `refusesRecord` factory（6009–6056）。輸入幾乎一樣，只差 argv。
- 同一批內還有其他重複：
  - `recordOf`（5873）已經存在，F7 的兩個 `edits(…)`（5232、5234）仍然把同一段 create-wxl 紀錄的 JSON 手寫了兩次。
  - `SITE_NAME`（5869）和既有的 `SITE_NAME_ARGS` 並存。
  - `treeState`／`treeBytes`（5093）和既有的 `snapshotTree`＋`pinMtimes`（81–97）是兩套樹快照 helper；塊 B 改寫的 H2、H3、H6 命令列案例用舊的，其他新案例用新的。
- 影響：日後修改 A10 的訊息要改好幾處，讀者也要比對兩種快照的差別（mode、連結有沒有跟隨）。

**14. 同一列的案例散在三批裡。low，信心高**
- H2 在 5914、5920、6215；H4 在 5946–5960、6226–6228；H8 在 6064、6084、6230；H5 在 5969–5982、6175–6213、6240。
- 塊 B 的修正被接在檔尾，沒有放回各列原本的位置，要逐列確認覆蓋率時得翻整個檔案。

**15. 寫死的語系清單，會讓加了語系的樹假紅。low，信心中**
- `refusesLocale` 用 `toBe('… must be one of: en, zh-TW, …')`（5165）；`UNLISTED`（6015）和 F16（5838）也寫死。
- F14 本來就會要求副本一致，但加了語系、兩份副本也都改好之後，這幾個案例還是會紅。
- 同一個函式在 5166 又用 `LOCALES.join(', ')` 斷言一次，第二個斷言是多餘的。
- 適用的情況：上游的 ja epic，或在 `.vitepress/locales.ts` 加了語系的老師靶場（檔案開頭寫明「Ranges run this file too」）。

**16. 沒有固定 mtime 的「沒有改寫」案例，在 mtime 粗略的檔案系統上可能假綠。low，信心低**
- `L10: already right`（5512）、`F13: the same command again`（5672）、`doesBoth` 的第二次執行，都是剛寫完檔案就比 mtime，沒有像 F9 那樣先 `utimesSync(FIXED_PAST)`。
- 在 1–2 秒精度的檔案系統上（FAT、部分網路磁碟），即使重寫了相同內容，mtime 也看不出來。
- 這些案例同時斷言了 `changedFiles`，所以只有「是不是真的寫了」這一面會假綠。

**17. `fork-init.test.ts:5694`，註解說得太滿。low，信心低**
- 「`a folder at <rel>.fork-init-tmp, which the engine cannot unlink on any system`」。
- macOS 的 unlink(2) 手冊寫的是「非 super-user 對目錄回 EPERM」。以 root 在 macOS 跑時是否一定失敗，我不確定。Linux 是 EISDIR，Windows 是 EPERM，這兩種沒問題。

**18. `fork-init.test.ts:5232`，案例名稱的撇號不一致。low，信心高**
- `'create-wxl’s record without the key'` 用了彎撇號，全檔其他地方都是直撇號（`the engine's copy`）。
- 用 `-t` 選這個案例時容易打不中。

我另外核對過、沒有問題的部分：
- Windows：junction 案例、`NO_LINKS` 與 `NO_MODES` 的跳過條件、EISDIR、`runCliWithTsx` 不走 `.cmd`。
- root：權限案例會跳過。
- umask：比較只在同一個行程內做，或已經去掉 mode。
- Node 22：type stripping 下的新語法、`filterExperimentalWarnings`。
- git 隔離：`isolatedGit` 帶了 `maintenance.auto=false` 與 `gc.auto=0`，符合 platform-notes。

整檔執行時間：新增約 10 次子行程（FIFO 1 次、L10 命令列 3 次並各帶 3 次 git、F16 4 次、uncaught 1 次），都有給 20–60 秒的 timeout。其餘案例只是多建 fixture，沒有看到明顯拖長的單一案例。比較耗時的是 #12 的重複，和 F13 的「either of the two files done」，後者建 5 棵 fixture、跑 5 次。沒有寫 timeout 的頂層案例用的是 vitest 預設的 5 秒，在 Windows CI 上 F13、F15、H8 這種會建 5～9 棵 fixture 的案例最接近上限。這一點信心低。

### 三、文件、skill 與程式之間

**19. 兩份 `wxl-fork-init/SKILL.md:74`，A11 的例子與程式不符，而且沒有 A7 的出路。medium，信心高**
- 原文：「CLI 停下，訊息以 `A11:` 開頭：短連結產生不出來，例如新主語系沒有首頁、…、頁面還在舊版面…」
- 程式的順序是 A10 → A7 → A8 → A11（`fork-init.ts:1595-1718`）。只要同時帶了 `--site-name`（A 模式常見），「新主語系沒有首頁」報的是 `A7: platform/<P>/index.md is missing`，對應 spec 的 H4「With the flag, A7 is reported, not A11」；「頁面還在舊版面」報的是 D25 的 `A7: platform/index.md is outside the locale folders…`。
- 「出錯時」只列了 `A10:` 和 `A11:` 兩種，代理遇到 `A7:` 時沒有對應的指示。
- 建議：把這兩個例子改成「沒帶 `--site-name` 時」，或補一條 `A7:` 的出路。

**20. README.en.md:259、273，README.md:246、260，「原本的全部參數」對 create-wxl 建的靶場沒有定義。low，信心中**
- 原文：「Pass all of the range's original flags」／「帶上靶場原本的全部參數」。
- create-wxl 是在內部呼叫引擎，參數來自互動問答（`create-wxl/src/questions.mjs:111` 的 `ENGINE_ARGV_ORDER`）。這類老師從來沒有打過 `fork:init` 的參數。
- 新的理由：審查紀錄 F2 處理的是「只提必要參數」，沒有處理「這類靶場的原本參數是什麼」。可以補一句：對應當初 `npm create wxl` 的回答，也就是 `--author`、`--repo`、`--host`、`--origin`、`--site-name`。
- UP-A12 的訊息（`create-wxl/src/messages.mjs:348`）也用「original arguments」，用語一致，只是同樣沒有定義。

**21. commit 的順序：README 與 skill 說法不同。low，信心中**
- README.en.md:274、README.md:261 寫「Commit everything together」／「一起 commit」。
- `SKILL.md:68` 寫「要在同一個 commit，或先 commit 說明頁」。
- `SKILL.md:89` 的 Step 3 Verification 又只說「一起 commit」。
- 同一份 skill 裡就有兩種說法，和 README 也只部分相同。

**22. README.en.md:263、README.md:250，fork-init.ts:24-25，翻譯語系首頁的錯誤情況沒寫。low，信心中**
- 三處都只寫翻譯語系的首頁「有就改、沒有就略過」，沒寫「有、但沒有可改的 hero name 或讀不到時，整次執行會停下」（H5，`fork-init.ts:1640-1655`）。
- 老師刪掉翻譯首頁的 hero name 之後，會預期它被略過，結果卻是停下。

**23. README.md:250，措辭有歧義。low，信心中**
- 「翻譯語系的首頁有的話，上面的靶場名稱會一起改」：「上面」可以讀成「前面提到的」，也可以讀成「頁面上的」。
- 建議改成「那一頁的靶場名稱」。

**24. `SKILL.md:132`、README.md:350、README.en.md:363，`_redirects` 由誰重新產生，說法沒跟上。low，信心高**
- 原文：「`pnpm create:challenge` 與 pre-commit hook 會在題目變動時重新產生它」。
- 這張票之後，`fork:init --primary-locale` 也會重新產生它，`create:translation` 在前一張票已經會了。這是舊句子，但這次的變更讓它少列了一個寫入者，而且同一份檔案的 Step 3 已經寫了 fork:init 會產生它。

**25. `SKILL.md:72-75`，「出錯時」少了兩種情況。low，信心中**
- 沒有 `platform/public/` 本身是連結的情況（README.en.md:265 有寫）。
- 沒有寫入失敗訊息 `failed to write … ; run the same command again` 的處理（F15）。
- 後者的訊息本身已經說明怎麼做，影響很小。

**26. `SKILL.md:61-66`，用在既有靶場換主語系時，沒提醒要帶齊原本的參數。low，信心中**
- skill 的 Step 1 是以「新 fork」來收集參數的。拿這份 skill 在既有靶場換主語系時，skill 本身沒有提醒「帶齊靶場原本的全部參數，否則沒帶 `--host` 會裝回 GitHub Pages workflow」，README.en.md:259、273 有寫。
- Step 2 的 dry-run 能補救一部分。

**27. `.proj.specs/OPEN-QUESTIONS.md:831`，斷行不一致。low，信心高**
- 這一行約 140 字元，前後段落都在約 100 字元處斷行。

**28. 範圍外，僅供參考：UP-A12 的檔案清單不含 A10、A11。low，信心低**
- `create-wxl/src/merge-plan.mjs:42` 與 `messages.mjs:343-348` 說 UP-A12 涵蓋「fork:init 寫的九個錨點檔案」。fork:init 現在帶 `--primary-locale` 時還會寫 `range.json` 和 `_redirects`。
- 這兩個檔案目前分別由 R4、R6 處理，所以我判斷不是缺陷，只是「fork:init 寫哪些檔案」又多了一處不同的說法。

**用語：** 新增的中文（兩份 README、GLOSSARY、兩份 skill）我逐句看過，沒有發現中國大陸用語或簡體字。「落地」（`SKILL.md:81`）是舊句子，不在這次的範圍。GLOSSARY 的「改寫身分的指令」「設定紀錄」用法與 README、程式一致；`_Avoid_` 引用的舊句與 T-0081 紀錄裡 4.0.0 的原句相符。OQ-020 說 create-wxl 在每個建立的靶場都記下主語系，對照 `create-wxl/src/run.mjs:256、320`，`--no-setup` 也會記成 `zh-TW`，說法屬實。

### 相關檔案
- scripts/fork-init.ts
- tests/unit/scripts/fork-init.test.ts
- .claude/skills/wxl-fork-init/SKILL.md（與 .agents/skills/wxl-fork-init/SKILL.md 內容相同，blob 都是 7d1eadc）
- README.md
- README.en.md
- .proj.specs/OPEN-QUESTIONS.md
- create-wxl/src/messages.mjs（#28，範圍外）
