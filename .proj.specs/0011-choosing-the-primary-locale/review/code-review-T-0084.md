<!-- 第 6 階段兩位 harness-reviewer 的回報原文，2026-12-27，審查 f2fc36f..60cc7af。除了這一行與兩個分隔標題，內容未改動。處置見 code-review-T-0084-disposition.md。 -->

# Standards

## T-0084 Standards 軸審查（HEAD `60cc7af`，base `f2fc36f`）

範圍：packet 的 code.diff、specs.diff、commits.txt，以及 worktree 內的 ticket 檔與周邊檔案。我沒有 shell，所以沒跑任何測試或 `git` 指令。

### 發現

**S-1　Ticket 紀錄裡的套件結果無法重現**
- 位置：`.proj.tickets/0011-choosing-the-primary-locale/T-0084-redirects-generator-for-a-given-locale.md:176-180`
- 規則：`docs/agents/workflow.md`「Ticket records」：每一項「已驗證」的主張都要附可重現的指令，或釘在具名 commit 的 `path:line`。
- 證據：
  - 「On Node 22.22.3 the three changed create-wxl files give 238 passed, and the three redirects and create-challenge files 280 passed. On Node 24 the latter with `tests/pre-commit-sh.test.ts` give 542 passed.」這段沒有附指令。
  - 「the three redirects and create-challenge files」沒說是哪三個檔；這張票只改了兩個根目錄測試檔。
  - 「The full root suite is in the stage 8 record」表示進入第 6 階段時，根目錄的完整套件還沒跑過。
- 影響：Node 22 與根目錄套件的結果沒辦法照紀錄重跑。根目錄套件是靶場也會跑的，在第 8 階段之前沒有完整證據。
- 信心：高；嚴重度：中。
- 建議：每一行都寫出實際指令（含檔案清單與 Node 版本），並在進第 6 階段前補跑一次 `pnpm test --run`。

**S-2　Mutation 紀錄無法重現**
- 位置：同一個 ticket，`:199-207` 與 `:208-419`
- 規則：同 S-1（Ticket records）；`docs/agents/platform-notes.md` 規定用 Python 套用 mutation。
- 證據：每一列只有標籤，例如 `c4 r11 replace every .ts' | create-wxl/src/publish.mjs | changed=True | …`。實際的替換字串（舊→新）與 Python 腳本都沒有記錄，也沒有 commit。
- 影響：只能相信「changed=True」，沒辦法照著重做，也沒辦法查替換是否真的打中預期的那一行。
- 信心：中；嚴重度：中。
- 建議：每列附上替換的 pattern 與替換文字，或把腳本放進 ticket 的程式碼區塊。

**S-3　偏離已核准的 test plan 與 `/tdd`，但沒有取得核准**
- 位置：ticket `:108` 對照 `:184-186`
- 規則：`AGENTS.md` 硬規則 2；`.claude/skills/tdd/SKILL.md`「One slice at a time」「Horizontal slicing」。
- 證據：
  - 計畫寫「Inside a cycle each case is still one test, then its code.」
  - 紀錄寫「**Deviation from `/tdd`:** inside a cycle, the cases of one table row were written together and run red together」。
  - 紀錄沒寫這項偏離經過誰核准。
- 影響：已核准的計畫與實際做法不一致。紅燈證據是一整批一起的（例如 cycle 6 一次 17 個 failed），沒辦法證明每個案例各自先紅。
- 信心：高；嚴重度：中。
- 建議：把偏離列給使用者裁示並記錄結果；或在 Comments 寫明經誰同意。

**S-4　L8 拆給 T-0087 的部分，T-0087 的票檔沒有承接**
- 位置：
  - `.proj.specs/0011-choosing-the-primary-locale/tickets.md:43`
  - `traceability.md` L8 列
  - ticket `:19`、`:511`
  - `T-0087-create-wxl-asks-the-primary-locale.md`：grep `L8|loadRedirects|CW-E16` 無結果
- 規則：`docs/agents/workflow.md` 第 4 階段：「A row that no ticket claims is a gap in the breakdown」。
- 證據：
  - tickets.md 寫「the import failing after the check (CW-E16), with `loadRedirects()`, in T-0087」。
  - T-0084 的 Comments 寫「T-0087 的票檔不在本票範圍，沒有改，需要由 master 補上 L8 的那一句」。
  - T-0087 的票檔目前完全沒提到這件事。
- 影響：CW-E16 與 `loadRedirects()` 的測試有可能在 T-0087 被漏掉。AC-6 在這裡勾了 `[x]`，但它的一部分還沒有任何票檔承接。
- 信心：高；嚴重度：中。
- 建議：補上 T-0087 的 Acceptance criteria、Files，並寫明 L8 的 CW-E16 子句。

**S-5　Ticket 正文與 Comments 的語言**
- 位置：ticket `:425-521`（整個 Comments 段是中文）
- 規則：`docs/agents/language.md`：「Ticket body | English」；`docs/agents/issue-tracker.md`：「Tickets are single-file and English-primary, with the one Traditional Chinese section」。
- 證據：例如「### 2026-12-26 — 階段 1：原型重新量測」以下的量測表與處置表都是中文。最近的 T-0083 Comments 是英文。
- 影響：違反雙受眾的切分規則，以英文工作的 agent 讀這些證據比較吃力。
- 信心：中（也可能是刻意轉述使用者原話）；嚴重度：低。
- 建議：Comments 改用英文，使用者原話保留中文引號。

**S-6　`create-wxl/test/helpers/deps.mjs` 每次載入都留下暫存資料夾**
- 位置：`create-wxl/test/helpers/deps.mjs:30-42`
- 規則：審查要點「leftovers in temporary folders」（測試品質）。
- 證據：`const DEFAULT_PACKAGE = makePackageDir()` 在模組載入時就 `mkdtempSync(join(tmpdir(), 'create-wxl-test-package-'))`，之後沒有任何地方刪除。vitest 每個測試檔各自載入一次 `deps.mjs`，所以每次執行都會留下好幾個資料夾，每個含兩個檔。
- 影響：本機的 tmpdir 會不斷累積；CI 不受影響。這沿用 `DEFAULT_HOME`（第 25 行）的既有模式，但多加了一份。
- 信心：高；嚴重度：低。
- 建議：用 `afterAll`、`globalSetup` 的 teardown 或 `process.on('exit')` 清掉；或改成在每個 `makeDeps` 呼叫端按需建立。

**S-7　實作超出已核准的計畫，計畫表沒有同步**
- 位置：
  - ticket `:83`（第 16 列）、`:81`（第 14 列）、`:145-146`（Notes 7）
  - `create-wxl/test/publish.test.mjs:369-370`
  - `create-wxl/src/publish.mjs:92-96,128-130`
- 規則：`.claude/skills/tdd/SKILL.md`「Test only at pre-agreed seams」；計畫是已核准的紀錄。
- 證據：
  - 第 16 列沒有「an import the walk cannot read」「a re-export the walk cannot read」這兩個案例，`UNREAD_IMPORT` 這個行為（`import { x /* (a note) */ } from 'tar'` → X10）在 L7 和計畫裡都找不到。
  - 紀錄 `:193`：「then 2 more, added because the first version let an import with a comment in its braces through」。
  - 第 14 列寫 `./only-types.ts`，測試用的是 `./more.ts`。
  - Notes 7 寫「a stub file」，`deps.mjs:33` 實際是兩個替身檔。
- 影響：比 spec 更嚴的拒絕條件沒有登記成對 L7 的讀法（不像 Notes 4c、4d 有登記），之後讀紀錄的人會以為計畫完整涵蓋了實作。
- 信心：中；嚴重度：低。
- 建議：在第 16 列補上這兩個案例，並把「無法讀取的 import 一律 X10」列進 Notes 4 的讀法。

**S-8　Cycle 3 的紅燈紀錄不完整**
- 位置：ticket `:191`
- 規則：Ticket records 要求紀錄為真。
- 證據：
  - 紀錄寫「rows 7–9: 11 failed; row 8's directory case was green already, from cycle 2」。
  - 但 cycle 2 的 `writeRedirects` 已經拒絕 `_redirects` 連結，所以第 8 列「`_redirects` a link」的指令案例在 cycle 3 開始時也應該已經是綠的。
  - 推算：第 7 列 4 案 × 2 個函式 = 8，加上第 8 列的 2 個 `platform/public` 案、第 9 列 1 案，正好是 11。這個數字只有在連結案例也已經是綠的時候才對得上。
- 影響：紀錄少寫了一個「一開始就綠」的案例，而且那一列沒有 mutation 證明它會紅。
- 信心：中；嚴重度：低。
- 建議：在紀錄補上這一點；或為它補一筆 mutation。

**S-9　候選票沒有依「Deferred decisions」登記**
- 位置：ticket `:521`
- 規則：`docs/agents/workflow.md`「Deferred decisions」：延後的事項要開成 `pending` 票或寫進 `.proj.specs/OPEN-QUESTIONS.md`，附理由、證據與重啟條件。
- 證據：「候選票（沒有開）：`dist/fork-init.mjs` 被改、`engineSha256` 也同步改時，`checkPublish` 抓不到。」
- 影響：一個已知的發佈檢查缺口只寫在一則 Comment 裡，很容易被遺忘。
- 信心：中；嚴重度：低。
- 建議：寫進 OPEN-QUESTIONS 或開一張 `pending` 票。

**S-10　「給使用者」段沒交代會影響使用者的後果**
- 位置：ticket `:421-423`
- 規則：`docs/agents/language.md`：這一段承載使用者實際要稽核的內容，也就是這張票做什麼、做完長什麼樣。
- 證據：這一段只寫「做完之後 `npm create wxl` 建出來的靶場還跟現在一樣」。它沒提到兩件事：
  - X7 現在會因為 `_redirects` 不符，或 `en` 的版面檢查失敗，而擋下 release。
  - D24 的代價：既有靶場若 `_redirects` 或 `platform/public` 是連結，`pnpm build` 會停下（Comments `:517` 有寫）。
- 影響：發 release 的人就是使用者，但這個新的擋版條件沒有出現在使用者會稽核的段落。
- 信心：中；嚴重度：低。
- 建議：補兩句說明這兩件事。

**S-11　程式碼註解沒有跟著變更更新**
- 位置與證據：
  - `scripts/generate-redirects.ts:21-24`：開頭說明寫「Full mode reads … `P` …, then checks the layout of `platform/` (D19), then writes the file」，少了 D24 的拒絕這一步，也沒提到新的 export `redirectsFor`。
  - 同檔 `:380-382`：「The layout check is `writeRedirects`'s」，現在 `redirectsFor` 也會做版面檢查。
  - `create-wxl/test/publish.test.mjs:1-2`：「`prepareDist` builds the type-stripped engine, the package source record and the `LICENSE` copy」，少了產生器副本。
- 規則：審查要點「這次變更讓別處的註解變錯」。
- 影響：讀者看到的流程說明不完整。
- 信心：高；嚴重度：低。
- 建議：三處各補一句。

**S-12　`importFresh` 的註解說的比它在這裡做到的多**
- 位置：`create-wxl/src/publish.mjs:30-38`，用在 `:157-158`
- 規則：審查要點「註解說得比程式碼多」。
- 證據：
  - 註解說加上唯一的 query string 可以避免「each re-import after a rewrite would silently return the stale module」。
  - 但對產生器副本來說，只有入口 `generate-redirects.mjs` 是新載入的；它相對 import 的 `./challenge-numbers.mjs`、`.vitepress/*.mjs` 仍以原本的 URL 留在快取裡。
  - `locales.mjs` 是另外用 `importFresh` 載入的，和產生器內部用的那一份是不同的模組實例。
- 影響：目前每個 fixture 的路徑都不同，所以沒有實際影響。但如果在同一個 process 裡改寫副本後再檢查一次（正是註解描述的情境），用到的會是舊的相依模組。
- 信心：中；嚴重度：低。
- 建議：在呼叫端註明這個限制，或改用子行程來檢查。

**S-13　X7、X8 的原因訊息被吞掉**（判斷）
- 位置：`create-wxl/src/publish.mjs:142,146,148,161`（丟出錯誤）、`:344,370`（`catch {}`）
- 規則：沿用的前例是 T-0068「X9 names its cause」。這一點是我的判斷，不是硬性規則。
- 證據：`'redirectsFiles mismatch'`、`` `${path} mismatch` ``、`"_redirects is not the default primary locale's"` 這些訊息全部被 `catch {}` 丟掉。維護者只會看到「X7 (… or its _redirects is wrong)」，分不出是 archive 規則失敗，還是 `en` 樹報了 PL-E10。
- 影響：上游 `en` 樹出問題時，release 會被擋下，但看不到原因。舊的 X8 也是同樣寫法，算是沿用。
- 信心：中；嚴重度：低。
- 建議：比照 X9，把原因帶進 `PublishError` 的訊息。

**S-14　`buildRedirectsCopies` 的說明和實際行為不完全一致**
- 位置：`create-wxl/src/publish.mjs:105-109`；`:342-346`
- 規則：註解要與程式碼一致。
- 證據：
  - 說明寫「Throws X10; writes nothing」。
  - 在 `checkPublish` 裡，它丟出的 X10 會被改成 X8，而且沒有任何說明。
  - 在 `prepareDist` 裡，入口檔不存在（ENOENT）或 strip 時的語法錯誤會以一般錯誤丟出；`prepare-dist.mjs` 會把非 `PublishError` 原樣 rethrow。
- 影響：讀者會誤以為它只會丟 X10。
- 信心：中；嚴重度：低。
- 建議：補一句說明，或在 `checkPublish` 那一處加上註解。

**S-15　註解換行沒有照鄰近程式碼的寬度**（慣例）
- 位置：
  - `create-wxl/src/publish.mjs:3`（一行在「refuses a」就斷掉）
  - 同檔 `:41`、`:349`、`:376`（超過 100 欄）
  - `create-wxl/bin/create-wxl.mjs:10-11`（「… which this file never loads) lives」斷成短行）
- 規則：鄰近程式碼的註解大約在 100 欄換行；repo 沒有 formatter 設定。
- 影響：可讀性。
- 信心：高；嚴重度：低。
- 建議：重新換行。

**S-16　命名、重複與 seam 形狀**（判斷，Fowler 的 smell）
- Mysterious Name：`REDIRECTS_ENTRY` 在 `create-wxl/src/publish.mjs:76` 是 `'scripts/generate-redirects.ts'`，在 `create-wxl/src/run.mjs:18` 是 `'…mjs'`，同名但值不同。
- Shotgun Surgery、Duplicated Code：
  - 七個模組的清單寫了兩份：`create-wxl/test/helpers/publish-fixture.mjs:25-33` 的 `GENERATOR_SOURCES`，以及 `create-wxl/test/publish.test.mjs:190` 起的 `COPIES`。產生器每多一個 import，就要改兩處。
  - 新增了 `sha256` helper，但 X8 其餘部分（`publish.mjs:387-388`）仍然直接寫 `createHash(...)`。
- Data Clumps、seam 形狀不一致：
  - `bin` 傳給 `run` 的是 `engineFile`（檔案路徑）和 `packageDir`（套件根目錄），`run.mjs:46` 自己再接 `'dist','redirects'`。
  - `run.mjs:31-32` 的說明寫「under `deps.packageDir`」，但實際讀的是 `<packageDir>/dist/redirects/<path>`。
- 影響：維護成本。
- 信心：中；嚴重度：低。
- 建議：改名（例如 `REDIRECTS_SOURCE_ENTRY` / `REDIRECTS_COPY_ENTRY`）；只保留一份清單；兩個路徑用同一種形狀傳遞。

**S-17　測試的預期值不夠獨立**（判斷，tdd 的「Tautological」）
- 位置：`create-wxl/test/publish.test.mjs:224-232`；`tests/unit/site/redirects-generated.test.ts` 的 L1 測試
- 規則：`.claude/skills/tdd/SKILL.md`「Tautological」。
- 證據：
  - 第 11 列的預期值是用 `stripTypeScriptTypes` 加上 replace 重算出來的，和實作走的是同一條路；只有 specifier 清單是寫死的字面值。
  - L1 拿 `redirectsFor` 和 `generateRedirects` 比較，而兩者都只是包了 `generateFor` 的一層。
- 影響：`generateFor` 本身出錯時，這些測試仍然會綠。不過 L1 在 spec 裡本來就是這樣定義的，真正獨立的驗證是第 12 列。challenger 的 C-11 已處置為「不改」。
- 信心：低到中；嚴重度：低。
- 建議：保留現狀，但在第 11 列註明它只驗證改名，行為由第 12 列驗證。

**S-18　Spec 說「每個列出的語系」，測試把語系寫死**
- 位置：`create-wxl/test/publish.test.mjs:243`（`it.each(['en', 'zh-TW'])`）；`tests/unit/site/redirects-generated.test.ts:793`（`BOTH`）
- 規則：L1、L6 寫的是「for each listed locale」。
- 影響：語系清單變多時，這些測試會靜靜地不涵蓋新語系。G 檔已經 import 了 `LOCALES`。
- 信心：中；嚴重度：低。
- 建議：改成從 `LOCALES` 產生案例。

**S-19　新的 bin 測試的名稱與斷言**
- 位置：`create-wxl/test/bin.test.mjs:144-164`
- 規則：測試品質，避免空洞的主張。
- 證據：
  - 「missing」的兩個案例名稱也寫了「and it is not loaded」，但檔案不存在時這件事本來就無從觀察。
  - 這組測試沒有像同檔第一組那樣檢查 cwd 與 `dist/` 沒被寫入。
- 影響：測試名稱說的比斷言多；L8 的「nothing written」在這裡沒有驗證，只在 R 檔驗證。
- 信心：中；嚴重度：低。
- 建議：調整名稱，或補上 `distSnapshot` 與 cwd 的檢查。

**S-20　測試寫法在可攜性與一致性上的小問題**
- `tests/unit/scripts/create-challenge-run.test.ts:480-483`：C09 用執行期的 `ctx.skip`。同一個 diff 的其他測試用的是 `it.skipIf`，而這個條件在收集測試時就能算出來，風格不一致。另外原本的 C09 在 Windows 上也有效，現在 Windows 沒有寫入失敗的測試（coverage report 有寫明）。
- `tests/unit/site/redirects-generated.test.ts:878`：`WINDOWS` 的註解只說「a link to a file needs a privilege there」，但它也略過了資料夾連結的案例，而那些用 junction 不需要權限也能測。
- `tests/unit/site/redirects-generated.test.ts:929`：`writeFile(root, '../real', …)` 把 `'../real'` 當成「`platform/` 底下的資料夾」傳入，藉此逃出 `platform/`，寫法讓意圖變得模糊（判斷，Mysterious Name）。
- `create-wxl/test/publish.test.mjs` 約第 288 行的 npm pack 測試：在 Windows 上 `shell: true` 又傳 args 陣列，Node 24 會出 DEP0190 警告；測試也依賴 PATH 上有 `npm`，以及只在 npm 10、11 量過的點開頭資料夾打包行為。
- 信心：中到低；嚴重度：低。

**S-21　Spec 凍結後的 4.1、4.2 版改了規則，但沒有自審紀錄**
- 位置：`.proj.specs/0011-choosing-the-primary-locale/traceability.md:12-14`；L7 到 L9 列（`:412-414`）
- 規則：`docs/agents/review.md`「revisions that add new specification surface must be self-checked」；`docs/agents/issue-tracker.md`「Specs freeze after review」；全域規則 5（加保證類修法要做副作用檢查）。
- 證據：
  - 4.1 改了 X8 與 X7 的順序（覆寫了 0005 的「X1–X8 in order」）。
  - 4.2 新增「X8 比對內容」與「X10 從嚴」兩條規則。
  - 這些都標成「errata」，但找不到任何互斥或副作用檢查的紀錄。
- 影響：新加的規範表面沒有經過審查。順序變更的核准，也是由 master 轉述的。
- 信心：中；嚴重度：低。
- 建議：在 traceability 補一段自審紀錄；或把 4.2 改稱為規則修訂，而不是勘誤。

**S-22　Test plan 核准的紀錄**
- 位置：ticket `:48-49`；`:505`
- 規則：`AGENTS.md` 硬規則 2（test plan 由使用者核准）。常設授權的原話是「每一項核准仍要列給我看」。
- 證據：
  - 「approved by the master session … the user has not read this table」。
  - 紀錄沒有寫這張表已經列給使用者看。
- 影響：常設授權有一個附帶條件（列給使用者看），紀錄裡看不出這個條件有沒有做到。依你的記憶，常設授權包含 test plan，所以這一點可能已經被涵蓋。
- 信心：低；嚴重度：低。
- 建議：補一行說明何時、如何列給使用者看。

**S-23　Ticket 的小紀錄問題**
- `:19`：寫「Spec … revision 4」，但已經是 4.2；`tickets.md:3` 也一樣。
- `:37`：「- [x] AC-5: L1 (closed by T-0087)」：把由其他票關閉的 AC 也勾起來，語意不清楚。
- 規則：Ticket records 要求紀錄為真；`docs/agents/workflow.md` 第 6 階段的進入條件。
- 信心：中；嚴重度：低。
- 建議：版本號改成 4.2；AC-5 改成註記「L1 done here」，或維持不勾。

**S-24　Challenger 原文檔的語言、位置與行號**
- 位置：`.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0084-challenge.md:66,106,107`，以及全文的行號引用
- 規則：
  - `docs/agents/language.md`（台灣用語）與 `AGENTS.md`「Correct inconsistent source wording before presenting it」。
  - `docs/agents/issue-tracker.md` 的版面配置：`review/` 底下只列 `prompt.md`、`round-*.md`。
  - Ticket records 要求行號釘在具名 commit。
- 證據：
  - 用了「硬編碼漂移」「硬編碼期望」，台灣慣用的是「寫死」，ticket 本身也寫「寫死」。
  - 票層級的審查證據放進了凍結的 spec 資料夾。
  - 「第 266–286 行」這類引用沒有寫是哪個 commit 的。
- 影響：不符用語規則；行號對照 HEAD 已經失準。
- 信心：中；嚴重度：低。
- 建議：用語改成「寫死」，頂端註記改寫標明 base `f2fc36f`；檔案位置是否改放 ticket 旁邊，請使用者裁示。

**S-25　Import 掃描器的 fail-closed 誤判與「repo 內」的判定**（判斷）
- 位置：`create-wxl/src/publish.mjs:81-97,118,122`
- 證據：
  - `DYNAMIC_IMPORT` 會比對含註解的文字，所以 doc comment 裡出現 `import(` 就會被判 X10。
  - 註解裡若在 `}` 之後接著出現 `import … from 'x'`，也會被當成真的 import。
  - `existsSync` 會跟隨連結，所以 repo 內一個指向 repo 外的連結，會通過「lies outside the repository」的檢查。
- 影響：前兩項是 fail-closed，只會讓維護者困惑；最後一項讓 L7 的「在 repo 外」有個漏洞。
- 信心：中；嚴重度：低。
- 建議：在註解裡寫明這些限制；改用 `lstat` 加 `realpath` 判斷是否在 repo 內。

**S-26　Commit 類型**（不確定）
- 位置：commits.txt 的 `f7b25fd`、`0aa8211`（「🐛 fix」）
- 規則：`CONTRIBUTE.md` 的 commit 類型：`fix` 用於 Bug fix。
- 證據：D24 在 spec 裡是新的決策（「D24 | new」），test plan 也把它當成新行為。
- 信心：低；嚴重度：低。
- 建議：可以考慮用 `feat`；不改也行。

### 統計
共 26 項：高嚴重度 0、中 4（S-1 到 S-4）、低 22。其中屬於判斷或 smell 的有 S-13、S-15、S-16、S-17、S-25。

### 最嚴重的一項
S-4：L8 的 CW-E16 與 `loadRedirects()` 已經移給 T-0087，但 T-0087 的票檔完全沒有承接，T-0084 卻把 AC-6 勾為完成。這是追溯鏈上真正的缺口。S-1 與 S-3（紀錄無法重現、偏離已核准計畫卻沒有核准）緊跟在後。

### 沒有涵蓋的部分
- 沒有 shell，所以沒有跑任何測試，也沒有在 Windows、Node 22 或 ranges 上實測。
- 沒有用 `git hash-object` 算出完整的 40 字元雜湊。目前只確認到：
  - `spec.zh-TW.md` 的 `synced_from_sha` 開頭 `1e1ff3f` 與 diff 裡 `spec.en.md` 新 blob 的縮寫一致，舊值 `af3c6ab` 也和舊 blob 一致。
  - 中文狀態行與英文內容對得上。
- 只看了最終的 diff，沒有逐一 `git show` 每個 cycle 的 commit 去比對紅燈紀錄。
- 沒有核對 coverage report 寫的 1298、238、280、542 這些數字。
- T-0087 的票檔只用 grep 查過。
- 正確性、安全性與需求符合度屬於其他審查軸，只在順帶看到時列出（S-12、S-25）。

# Spec

# T-0084 Spec 軸審查（base `f2fc36f` → HEAD `60cc7af`，只看已 commit 的內容）

範圍：packet 的 code.diff、specs.diff、commits.txt，以及 worktree 裡的 ticket、traceability 第 4.2 版、tickets.md、spec.en.md，還有 0005／0007／0009 的相關段落。我沒有執行任何測試或 regex，下面的推論都是靜態追 regex 與程式碼得來的。

## 發現

### P-1　import 走訪會放行不允許的 import：靜態 import 前面是一個跨行、而且從程式碼中間開始的區塊註解
- **需求**：L7（traceability.md:415）寫「`prepareDist` when a reached module imports anything but `node:*`, `yaml` or a relative `.ts` file … throws `PublishError` with … `X10`」。`publish.mjs:92` 的註解也宣稱「What is left … refused, never shipped」。
- **位置**：`create-wxl/src/publish.mjs:84`（`START`）、`:88-91`（`STATIC_IMPORT`）、`:93-96`（`UNREAD_IMPORT`）、`:128`
- **證據**：`START` 只認「行首」或「`;`、`}` 之後」。行首的 `GAP` 吃不掉一行開頭的 `*/`。合法的 ES module 範例如下：
  ```js
  export const q = 1 /* note
  */ import 'tar'
  ```
  跨行的區塊註解算作換行，ASI 成立，所以這段語法合法。第 2 行開頭是 `*/`，`STATIC_IMPORT` 和 `UNREAD_IMPORT` 都比對不到，`DYNAMIC_IMPORT` 也不會比對到。結果是 X10 不觸發，副本照原樣帶著 `import 'tar'`。另一個例子是用字串當匯出名稱的轉出：`export { "}" as x } from 'tar'`。`STATIC` 遇到引號就停；`UNREAD` 的 `\{[^}]*\}` 會停在字串裡的 `}`，後面不是 `from`，所以也比對不到。這個例子同樣放行。
- **影響**：
  - 對 L7：`tar` 與 `yaml` 的子路徑會被放行。這兩個都是 create-wxl 本身就裝的套件，X7 匯入副本時也能解析，所以 release 會過。L7「only `node:*`、`yaml`」的保證被打破。
  - 對 L6：如果被藏起來的是相對 `.ts`，走訪不會把它收進副本，也不會改寫成 `.mjs`。副本在 X7 匯入時會失敗，回報的是 X7 而不是 X10。結果是 fail-closed，但 id 不對。
- **信心**：regex 的推演為高；`"}"` 的例子要看 `stripTypeScriptTypes` 是否接受 ES2022 的字串匯出名，這部分為中。
- **嚴重度**：中（守門有破洞；實務上要有不常見的排版才會觸發）
- **建議**：改用真正的 tokenizer 或 parser（例如 `node:module` 的 `findPackageJSON` 這類 API 不夠；可以考慮用 amaro／swc 的 AST，或寫一個只追蹤註解、字串、模板邊界的輕量掃描器），而不是在整份文字上跑 regex。至少讓 `START` 也接受「區塊註解結束之後」。兩個反例都要補成 X10 的測試案例。

### P-2　走訪會誤拒：註解、字串、屬性名稱會觸發 X10
- **需求**：L7 寫「or uses a dynamic `import()`」，重點是「使用」。test plan 第 16 列的對照組是「a comment holding `from 'tar'` pass」，代表註解不算 import。
- **位置**：`publish.mjs:97`、`:118`（`DYNAMIC_IMPORT` 掃的是整份文字）、`:93-96`、`:128`
- **證據**（假設以下內容加進任何一個會被走訪到的模組）：
  - `// T-0087 loads this with import() after step 2` 會得到 X10「a dynamic import()」。原因是 `\bimport\b` 也會比對到註解與字串裡的字。
  - `foo.import(x)` 或物件方法簡寫 `import() {}` 會得到 X10。
  - `// order; import type lines vanish` 也會得到 X10「an import that cannot be read」。註解裡的 `;` 被當成 `START`，`UNREAD` 就比對到了。
  - 物件字面值裡，行首的屬性鍵 `  import: 1,` 會得到 X10「cannot be read」。
- **影響**：
  - 合法來源會被擋下，`prepareDist`／`prepublishOnly`／publish workflow 都會停住。
  - 錯誤訊息只有檔名、沒有行號。
  - 上游 CI 的 publish 測試會複製真正的來源，所以通常在 CI 就會先紅，不會拖到 release 才發現。
- **信心**：高
- **嚴重度**：低
- **建議**：和 P-1 一起改成先跳過註解與字串再判斷。至少補「註解提到 `import()`」與「屬性鍵 `import`」兩個對照組。

### P-3　`STATIC_IMPORT` 會改寫註解或模板字串裡長得像 import 的文字，還可能多收副本
- **需求**：L6 寫「holds exactly the generator and the modules it reaches through relative imports … `.ts` specifiers rewritten」。
- **位置**：`publish.mjs:119-127`
- **證據**：
  - 區塊註解裡沒有 `*` 前綴的一行 `import { a } from './more.ts'`，會被當成 import：`more.ts` 會被收進 `dist/redirects/`，註解文字也被改成 `.mjs`。
  - 如果檔案不存在，就會誤報 X10（`'./gone.ts'`）。
  - 模板字串裡某一行以 `import … from './x.ts'` 開頭時，字串內容會被改掉，副本的行為就和原始碼不同。
- **影響**：L6 的「exactly」可能被違反，「only specifiers rewritten」也可能被違反。第 11 列的測試只在目前這 7 個檔案上成立。
- **信心**：中
- **嚴重度**：低
- **建議**：和 P-1、P-2 同一個修法。

### P-4　「an import that cannot be read」比 L7 和第 4.2 版的決定更嚴，而且沒有記錄
- **需求**：L7 第 4.2 版只把三種情況加嚴：不存在、在 repository 外、動態 `import()`。使用者 2026-12-27 決定的「X10 從嚴」，在 ticket Comments 的 Q-B 也是指這三種。
- **位置**：`publish.mjs:128-130`；測試在 `create-wxl/test/publish.test.mjs:369-370`
- **證據**：合法、而且指向存在的相對 `.ts` 的 import，也會被拒，例如：
  - `import { x /* (note) */ } from './more.ts'`
  - `import { "a-b" as ab } from './more.ts'`

  這兩個在 L7 的允許範圍內，卻得到 X10。coverage report 也寫了「then 2 more, added because the first version let an import with a comment in its braces through」：這兩個案例不在核准的第 16、25 列裡。
- **影響**：spec 與程式碼不一致。核准過的 test plan 之外，新增了規則和測試。
- **信心**：高
- **嚴重度**：低
- **建議**：二選一。第一，在 L7 補一句「the walk refuses an import it cannot read」（等於再出一版勘誤）。第二，修好 P-1，讓它能讀這些寫法。

### P-5　不是 import 的載入方式能繞過 X10；`import =` 回報的不是 X10
- **需求**：L7 的 import 限制；D8、D11 的意思是副本只靠 `node:*` 與 `yaml`。
- **位置**：`publish.mjs:110-134`
- **證據**：
  - `import { createRequire } from 'node:module'` 再接 `createRequire(import.meta.url)('tar')`，會放行。`process.getBuiltinModule('fs')` 也會放行。
  - `import x = require('tar')` 這種 TS 語法，strip 模式下應該會丟出不支援語法的錯誤（我沒有實測）。`prepareDist` 收到的是一般 `Error`，不是 X10。
- **影響**：守門只看 import 語法，不看實際的相依。
- **信心**：中
- **嚴重度**：低
- **建議**：在 L7 或 Notes 寫明 X10 只管 ES import 語法；或者把 `createRequire`、`getBuiltinModule` 也列為 X10。

### P-6　X8 比對的是工作樹，不是 `HEAD`；X4 有看不到的地方
- **需求**：
  - L9 寫「differs from what `prepareDist` writes at `HEAD`」。
  - TB1 寫「compares … with `HEAD`」。
  - `publish.mjs:136-137` 的註解寫「which X4 has shown to be `HEAD`'s」。
- **位置**：`publish.mjs:138-139`、`:291-299`
- **證據**：X4 用的是 `git status --porcelain --untracked-files=all`，以下兩種情況它看不到：
  - 來源檔設了 `git update-index --skip-worktree`（或 `--assume-unchanged`）之後再修改。
  - 被走訪到、但是被 ignore 的未追蹤 `.ts`（例如某個 `.vitepress/cache/x.ts`）。

  遇到這兩種情況，`prepareDist` 與 X8 會一致地使用非 `HEAD` 的內容，X8 照樣通過。
- **影響**：publish workflow 用的是全新 checkout，所以實務影響小。但 L9 和 TB1 的字面「at `HEAD`」，在本機執行時並不成立。
- **信心**：中
- **嚴重度**：低
- **建議**：改用 `git show HEAD:<path>` 讀來源；或在 TB1、L9 寫明「the working tree, which X4 shows clean」。

### P-7　步驟 2 不要求來源紀錄涵蓋所有模組；key 也可以指到 `dist/redirects/` 外面
- **需求**：
  - TB1 寫「Its bytes are hashed in the package source record and checked in step 2」。
  - L8 只要求「without `scripts/generate-redirects.mjs`」時回 CW-E13。
- **位置**：`create-wxl/src/run.mjs:43-48`
- **證據**：
  - `redirectsFiles: { "scripts/generate-redirects.mjs": "<正確雜湊>" }` 能通過步驟 2，但被竄改的 `.vitepress/locales.mjs` 不會被檢查。這個檔案等 T-0087 加上載入之後就會執行。
  - key 寫成 `"../fork-init.mjs"` 時，`join` 會跑到 `dist/` 外面去讀檔。
- **影響**：程式完全照 L8 的字面實作，問題在 spec：L8 與 TB1「its bytes」的意思不一致。X8 在發布時能確保紀錄完整，所以只有「發布後 `source.json` 與某個檔案同時損壞」才會碰到。
- **信心**：高
- **嚴重度**：低
- **建議**：在 L8 補兩點：「紀錄的 key 必須在 `dist/redirects/` 底下」，以及「key 的集合等於實際檔案集合」（或至少涵蓋 `locales.mjs`）。

### P-8　key 的排序沒有任何地方檢查
- **需求**：「Schema: `source.json`」寫「Keys are sorted by UTF-16 code unit」。
- **位置**：`publish.mjs:142`（`isDeepStrictEqual` 不看 key 順序）、`run.mjs:44-47`
- **證據**：`source.json` 的 `redirectsFiles` 打亂順序之後，X8 與步驟 2 都會通過。`prepareDist` 寫出時有排序，第 11 列也測了。
- **影響**：schema 有一條規範沒有守門。L8、L9 的列裡也沒有要求，所以不違反任何一列。
- **信心**：高
- **嚴重度**：低
- **建議**：在 X8 比對 `Object.keys` 的順序；或者在 schema 註明順序只是 `prepareDist` 的輸出性質。

### P-9　X8 的副本檢查把失敗原因吞掉了；走訪的 X10 被改報成 X8
- **需求**：0005 定的 `CHECK_EXPLANATIONS` 目的，是讓 maintainer 不必去查 id 就知道錯在哪。
- **位置**：`publish.mjs:342-346`
- **證據**：`assertRedirectsCopies` 內部的錯誤訊息（`'redirectsFiles mismatch'`、`'<path> mismatch'`、`'dist/redirects/ holds other files'`），以及 `buildRedirectsCopies` 丟出的 X10，都被 `catch {}` 吞掉，換成 `X8 (dist/ or LICENSE does not match HEAD)`。
- **影響**：maintainer 看不出是哪個副本、還是紀錄出了問題。行為符合 L9。
- **信心**：高
- **嚴重度**：低
- **建議**：用 `new PublishError(['X8'], ...)` 帶上原因；或者在 X8 的說明文字裡提到 `dist/redirects/`。

### P-10　X7 的新檢查沒有在真正的上游樹上自動跑過；副本等價性測試用的樹比 L1 的窄
- **需求**：
  - D12 寫「The publish check proves … the generator accepts the release for every other listed locale」。
  - L6 寫「importing the result and calling `redirectsFor` for each listed locale equals L1」。
- **位置**：
  - `create-wxl/test/helpers/publish-fixture.mjs:37-46`（`PLATFORM_FILES`）
  - `publish.test.mjs:243`
  - ticket Notes 9（只是提議，還沒排進任何地方）
- **證據**：
  - fixture 沒有「只有 en 的 challenge」，也沒有 `platform/zh-TW/<page>.md` 這種頂層頁面（舊網址的單頁規則）。L1 的 G 測試有這兩種，但用的是 `.ts`，不是副本。
  - 對真正的 `git archive HEAD` 跑 `redirectsFor('en')` 的這一半，要等到第一個 release tag 才會第一次執行。
- **影響**：如果上游的 `en` 版面有問題，會直接卡住那次 release。
- **信心**：高
- **嚴重度**：低
- **建議**：fixture 補上述兩種樹；把 Notes 9 正式排進 stage 8，或加一個 CI 測試在真正的樹上跑副本。

### P-11　實際測試與核准計畫有落差
- **需求**：
  - test plan 寫「Inside a cycle each case is still one test, then its code」。
  - 第 21 列的 mutation 是「catch the default's error and skip the comparison」。
  - 第 8 列寫「the target is unchanged」。
- **位置**：
  - ticket 的「Red, then green」與「Mutations」
  - `tests/unit/site/redirects-generated.test.ts` 新增的「`_redirects` a directory: exit 1」案例（diff 第 1402-1408 行）
- **證據**：
  - coverage report 自己承認偏離 `/tdd`：同一列的案例是一起寫、一起轉紅的。
  - 第 21 列原本計畫的 mutation 存活下來，改用另一個 mutation 才轉紅（已記錄）。
  - 第 2 列「makes the folder」第一次 mutation 無效，事後重做。
  - 第 8 列的目錄案例沒有斷言目標沒被改。
- **影響**：證據鏈和核准計畫不完全一致。這些都是 ticket 自己揭露的。
- **信心**：高
- **嚴重度**：低
- **建議**：請 master 或使用者裁示要不要接受；第 8 列的目錄案例補 `readdirSync(target)` 為空的斷言。

### P-12　D24 的全稱句沒有在 spec 記下它的殘餘
- **需求**：D24 寫「`_redirects` is never written through a link」。TB 表的「What it does not protect」只記了 pre-commit hook 的殘餘。
- **位置**：`scripts/generate-redirects.ts:393-401`、`:459-467`
- **證據**：檢查與寫入之間的競態（TOCTOU），以及 hard link（`lstat` 看起來是一般檔案），都只記在 ticket Notes 5，spec 沒寫。
- **影響**：只讀 spec 的人會以為保證是絕對的。
- **信心**：高
- **嚴重度**：低
- **建議**：在 D24 或 TB 的殘餘欄補一句。

### P-13　勘誤與文字過時
- **需求**：AGENTS.md 規則 3（traceability 是唯一真相）以及 ticket 自己的敘述。
- **證據**：
  - ticket 第 19 行寫「`traceability.md`, revision 4」，但實際依據是 4.2。
  - ticket 第 37 行的 AC-5 打了 `[x]`，但同一行寫「closed by T-0087」，容易誤讀成已關閉。
  - `generate-redirects.ts:381-382` 寫「The layout check is `writeRedirects`'s」，現在 `redirectsFor` 也會做版面檢查。
  - traceability.md:74 的「20,696 gzipped」重現不出來（C-13 只記錄、沒有修正）。
- **信心**：高
- **嚴重度**：低
- **建議**：一起修正，數字可以改成量級寫法。

### P-14　計畫外的範圍（無害，列出備查）
- **證據**：
  - `CHECK_EXPLANATIONS.X7` 的文字改了（`publish.mjs:63`），沒有任何 spec 規定。
  - stage 5 challenger 的原文放在 stage 3 用的 `review/` 資料夾。
  - `helpers/deps.mjs:42` 的 `DEFAULT_PACKAGE` 暫存資料夾從來不清，和 `DEFAULT_HOME` 是同一個寫法。
- **信心**：高
- **嚴重度**：低
- **建議**：接受即可，或在 ticket 註明。

### P-15　「Overridden contracts」沒列出 0009 D5 與「The new X9」那句
- **需求**：0009 traceability.md 第 68 行 D5 寫「X1–X8 are unchanged」；第 131 行寫「checks X1–X8 as 0005 specifies, then X9」。
- **位置**：0011 traceability.md:337（只列 0005）
- **證據**：X7、X8 的內容改了，執行順序也改了（X8 的一部分移到 X7 之前），但 0009 的這兩句沒有被標成被覆寫。
- **影響**：0009 是引用 0005 的定義，所以算間接涵蓋。字面上仍然有矛盾。
- **信心**：中
- **嚴重度**：低
- **建議**：在 (D10) 那一列補上「0009 D5、The new X9 的首句」。

## 統計

共 15 項：中 1 項（P-1），低 14 項。沒有高。

**最嚴重的一項**：P-1。用合法的 ES module 寫法（例如前面接一個跨行、從程式碼中間開始的區塊註解），不允許的 import 能逃過 X10 被打包。這是 L7 唯一被實際突破的地方；同一套 regex 走訪也造成 P-2 到 P-4 的誤拒、誤改與未記錄的加嚴。

## 本票認領的列與相關契約

| 列／項目 | 實作 | 測試 | 狀態 |
|---|---|---|---|
| L1 | `redirectsFor`（`generate-redirects.ts:408-412`） | G：8 個測試，含不寫入、版面檢查先做 | 符合 |
| L6 | `buildRedirectsCopies`、`prepareDist` | P：13 個測試，含 npm pack、副本執行、Windows junction | 符合；P-3、P-10 |
| L7 | X10（含 4.2 加嚴的三種） | P：21 個測試 | 大致符合；P-1 放行、P-2／P-4 誤拒、P-5 |
| L8 | `validateSourceRecord` | R：13 個、B：4 個 | 本票部分符合；CW-E16／`loadRedirects` 屬 T-0087；P-7 |
| L9 | X8 的副本部分排在 X7 前、X7 的 `_redirects` | X8：8 個、X7：5 個，加上既有的通過案例 | 符合；P-6、P-8、P-9、P-10 |
| L13 | `refuseLinkedTarget`、命令列改用 `lstat` | G：24 個、CC：3 個 | writeRedirects、redirectsFor、命令列、create:challenge 符合；create:translation（T-0086）與 fork:init（T-0088）不在本票；P-12 |
| D11、D12、D24 | 已實作 | 已測 | 符合；D24 見 P-12 |
| D23 | 沒有改到 `platform/` | — | 符合 |
| Canonical strings（D24 兩句） | 逐字相符 | 已斷言 | 符合 |
| Schema `source.json` | 欄位與排序都對 | 已測 | 排序沒有守門（P-8） |
| Overridden contracts | (D10) 與 0007 C09 兩列 | C09 改用唯讀檔測試 | 符合；P-15 |
| TB1 | 雜湊與步驟 2 | 已測 | P-6、P-7 |
| TB2 | 產生器不寫入 | 第 2 列 | 符合 |
| 0005（步驟順序、CW-E13、Package and publishing） | 步驟 2 的位置不變 | 既有測試全綠 | 符合 |
| 0007（create:challenge 的狀態、W1） | 狀態 2，W1 帶 D24 的文字 | CC | 符合 |
| 0009 X9 | 仍然最後檢查 | K 系列 | 符合；文字見 P-15 |

## 沒有涵蓋的部分

- 沒有執行任何測試或 regex。P-1、P-2、P-5 的反例都是靜態推演，沒有實測；`stripTypeScriptTypes` 對 `import =` 和字串匯出名的處理也沒驗證。
- 沒有驗證 Windows 與以 root 執行時的行為。
- 沒有讀 T-0086、T-0087、T-0088 的票檔，也沒有讀 `create-challenge.ts`、`bin-package.mjs`、`pristine.mjs`。
- 沒有逐一核對 `redirects-generated.test.ts` 裡本來就有的案例，也沒有跑 `npm pack`。

**相關檔案**
- /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d/create-wxl/src/publish.mjs
- /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d/create-wxl/src/run.mjs
- /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d/scripts/generate-redirects.ts
- /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d/create-wxl/test/publish.test.mjs
- /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d/create-wxl/test/helpers/publish-fixture.mjs
- /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d/.proj.specs/0011-choosing-the-primary-locale/traceability.md
- /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d/.proj.tickets/0011-choosing-the-primary-locale/T-0084-redirects-generator-for-a-given-locale.md
