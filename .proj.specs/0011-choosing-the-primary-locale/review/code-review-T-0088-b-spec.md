# T-0088 第 6 階段審查原文：第 2 輪，塊 B，Spec

`harness-reviewer` 在 2026-12-27 對 `0361ed8..7edf513` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

## Spec 面向審查：T-0088 塊 B（base 0361ed8 → HEAD 7edf513）

**範圍與限制**
- 範圍照 manifest：只有已 commit 的變更，工作樹與 index 都是乾淨的。變更兩個檔案：`scripts/fork-init.ts`、`tests/unit/scripts/fork-init.test.ts`。
- 我只讀檔。**沒有跑任何測試**，結論都是讀程式碼推演出來的。
- 塊 C（文件、skill、檔頭說明）不算缺漏。下面有幾項只是提醒塊 C 要涵蓋到。

**結論**
- 沒找到 high 或 medium 的 spec 違反。
- 主語系的三個來源和優先順序、兩個旗標都帶、A10 的四種情況（第四種只在沒帶旗標時成立）、D25、懸空連結、讀不到的首頁、檢查順序、dry-run，程式都照 spec 做。
- 標準字串我逐字比對過，全部一致：D25、`is missing`、`could not be read (<code>)`、`"primaryLocale" must be one of: en, zh-TW`、H5 沿用的 A7 錯誤。
- 我原本懷疑「帶旗標時報 A7 不報 A11」的測試沒讓 A11 真的失敗。查了 `scripts/generate-redirects.ts:409-412`：`redirectsFor` 先跑 `checkSourceLayout`，它碰到缺 `platform/<P>/index.md` 會丟 PL-E10，碰到 `platform/index.md` 會丟 PL-E08。所以這幾個順序測試確實分得出先後，這個疑慮撤回。

---

### 發現

**1. `platform/` 本身沒有搜尋權限時，D25 的 `lstat` 沒被接住，直接丟出 Node 原生錯誤**
- 位置：`scripts/fork-init.ts:1605`
- 對照：H5、D9（rev 4.9）「在卻讀不到的首頁要回報 `A7: <path> could not be read (<code>)`，絕不說 missing」，以及 0004 T2。
- 證據：
  - 帶 `--site-name` 時，A7 先對 `platform/index.md` 呼叫 `lstatSync(..., { throwIfNoEntry: false })`，這行不在 try 裡。
  - `platform/` 的權限是 000 時，它丟 EACCES，最後從 `main().catch` 印出 stack（`fork-init.ts:2003-2005`）。create-wxl 這邊則把原始訊息（含絕對路徑）包成 CW-E12。
  - 在這之前，A6、A10 和文件錨點都不會碰 `platform/`。所以這個情況一定先撞到 D25，輪不到後面首頁迴圈裡的 try，也就拿不到 `could not be read (EACCES)`。
- 影響：老師看到的是 stack trace，不是 A7 的 tree error。H5 只講到「頁面所在資料夾沒權限」，祖父層 `platform/` 算不算這個情況，spec 沒有明講。
- 信心：中（行為確定，是否違反 spec 不確定）
- 嚴重度：low

**2. 懸空連結的認定：舊版面用 `lstat`，首頁用 `stat`，D25 的訊息對懸空連結或資料夾不完全屬實**
- 位置：`scripts/fork-init.ts:1605` 對照 `:1617`；測試 `tests/unit/scripts/fork-init.test.ts:367-371`
- 對照：D25「`platform/index.md` 存在時」、H6 的輸入列表、H5「懸空連結算不存在」。
- 證據：
  - `platform/index.md` 是懸空連結、資料夾或任何東西時都拒絕，訊息是「is outside the locale folders; move the range to the locale folders first」。
  - 首頁的懸空連結則算 missing。
  - H6 的 spec 列沒有寫懸空連結，這是 ticket 的 B6／MB14 自己定的。
- 影響：懸空連結或資料夾並沒有頁面可搬，「move the range」這個指示不完全屬實。好在 build 對這兩種情況本來就會用 PL-E07 或 PL-E08 拒絕，實際傷害很小。這是 spec 語意上的空白，值得請使用者確認「存在」是用 lstat 判斷。
- 信心：中低
- 嚴重度：low

**3. A7 依 `LOCALES` 的固定順序（先 `en`）檢查首頁，不是主語系優先**
- 位置：`scripts/fork-init.ts:1612`
- 對照：H4（主語系首頁缺少要報 `A7: platform/<P>/index.md is missing`）。
- 證據：P 是 `zh-TW`、它的首頁缺少，同時 `en` 首頁壞掉或讀不到時，會先報 `en` 的錯，不報「zh-TW is missing」。
- 影響：spec 沒規定首頁之間誰先報，所以不算違反。但老師修完一個錯才看到第二個。H4 沒有測這個組合。
- 信心：高（行為）、低（是否違反 spec）
- 嚴重度：low

**4. 測試涵蓋：有幾個 ticket 列出的邊界沒有對應案例**

斷言本身都是對著 spec 的期望寫的，不是照抄實作現況。缺的是下面幾格：
- **B2（H2）懸空連結**：ticket 要求「P = en，zh-TW 頁是懸空連結」。`fork-init.test.ts:285-293` 只測了 `en` 是懸空連結、P = zh-TW（其實是 H3），再改紀錄去測 H4。H2 方向沒測，成功的那一段也沒跑 dry-run。
- **B4（H4）**：ticket 要求「每個 P × 旗標／紀錄／預設 × 另一頁在或不在」。`:311-325` 缺「zh-TW by record、兩頁都缺」和「en by flag、兩頁都缺」。
- **B8（H8）**：ticket 要求用 B7 的全部輸入。`:429-444` 只放了 5 種，缺：空檔、懸空連結、指向有效檔案的連結、`"fr"`、`null`、`"EN"`。
- **H5**：只測了資料夾權限 000 和路徑上是資料夾，沒測「頁面檔案本身是 000」。spec 的例子只列這兩種，所以這項影響最小。
- 信心：高
- 嚴重度：low

**5. 程式內註解已經和新行為不符（提醒塊 C）**
- 位置：`scripts/fork-init.ts:1513-1517`、`:1522-1525`、`:1538-1540`
- 證據：
  - 1513-1517 還寫「A10 只在 `--primary-locale` 時」，但現在 `--site-name` 也會讀 A10。
  - 1522-1525 和 1538-1540 寫「T2 只管檔案不存在」「和其他錨點檔一樣不接讀取失敗」，但首頁現在是例外（D9 的 `could not be read`）。
- 塊 C 的 C4 列了「the start of the anchor branch」，大概涵蓋 1513-1525。1538-1540 那段不在 C4 的清單裡，建議補進去。
- 嚴重度：low（資訊）

**6. README 目前寫的已經不成立（提醒塊 C）**
- 位置：`README.en.md:261`（README.md 對應段落一樣）
- 證據：還寫「重跑 `fork:init --site-name` 必須保留兩份首頁，因為 fork:init 仍要求兩份」。塊 C 的 C5（D4）會處理，在那之前這個分支上的文件是錯的。
- 嚴重度：low（資訊）

**7. create-wxl 建立靶場的流程：沒有回歸**
- 證據：
  - `create-wxl/src/questions.mjs:111` 的 `ENGINE_ARGV_ORDER` 不傳 `--primary-locale`。
  - `run.mjs:320` 在第 9 步寫好帶 `upstream` 和 `primaryLocale` 的紀錄，第 11 步（`run.mjs:403`）才呼叫引擎，而且不傳 `redirectsFor`。
  - 所以引擎走「讀紀錄」這條路，旗標沒帶，Block A 那個「缺 `redirectsFor` 就丟例外」的條件不會成立。
  - `create-wxl/test/engine-apply.test.mjs:24` 直接 import `scripts/fork-init.ts`，W17（`:330-336`）用真的引擎守住「兩份首頁都改名」。W15 的 CW-E12 來自 A9，A9 在 A10 之前，所以讀 range.json 不影響它。
  - create-wxl 測試裡沒有斷言舊訊息 `A7: ... is missing` 的地方。
- 建議：create-wxl 有自己的 lockfile，root 的 `pnpm test` 跑不到這些測試，請在 HEAD 上另外跑 `pnpm --dir create-wxl test`。我沒跑。
- 信心：高
- 嚴重度：none

**8. 升級後依 UP-A12 重跑 `pnpm fork:init`：行為有變，但是預期中的取捨**
- 位置：`README.en.md:233-234`；ticket 第 397 行（D25 的代價）
- 證據：
  - 新版面靶場若還留著零星的 `platform/index.md`，以前兩份首頁都在時重跑 `--site-name` 會成功，現在被 D25 擋下。
  - 但 build 本來就會用 PL-E08 拒絕這種靶場，所以能 build 的靶場不受影響。
  - `range.json` 是連結或值不在清單上時，現在重跑也會停，這和 build 的 PL-E01、PL-E05、PL-E06 一致，符合 D9 的理由。
  - README 第 233 行說留著零星舊頁的靶場可以跳過 step 7，但沒提重跑 fork:init 會被 D25 擋。塊 C 寫 C5 到 C8 時可以考慮補一句。
- 信心：高
- 嚴重度：low

**9. 指向有效檔案的首頁符號連結：fork:init 和 build 的認定不同**
- 位置：`scripts/fork-init.ts:1617` 對照 `.vitepress/source-layout.ts:117-123`
- 證據：fork:init 用 `stat` 會跟隨連結去讀並改名。build 的 `hasPrimaryHome` 用 `lstat`，而且 PL-E07 會拒絕連結。spec 明確選了 `stat`（MB21），寫入會穿過連結則是既有行為，不在塊 B 範圍。
- 嚴重度：low（資訊）

---

### 逐列對照

| 列 | 程式 | 測試 |
|---|---|---|
| H1 | 符合（`:1583-1587`、`:1612-1638`） | 旗標 en、紀錄 en／zh-TW、無檔、只有 `upstream`：都有（`:220-258`） |
| H2 | 符合 | 紀錄、旗標、整個資料夾刪掉、CLI 版的 U145；懸空連結方向缺（發現 4） |
| H3 | 符合；巢狀 key 和重複 key 依 JSON 語意處理 | 有，含 U152 改寫 |
| H4 | 符合；帶旗標時 A7 早於 A11 | 有；部分組合缺（發現 4） |
| H5 | 符合；`code ?? 'unknown'` | 兩頁、資料夾權限 000、路徑是資料夾；A7_CASES 跑兩頁 |
| H6 / D25 | 符合，訊息逐字一致 | 單獨、含 zh-TW 頁、含兩頁、紀錄 en、懸空連結、U114 兩案；dry-run 由 `expectRefusal` 涵蓋 |
| H7 | 符合四種情況；不印出值（TB3） | 有 |
| H8 | 符合（`:1584` 的條件） | 有；輸入不完整（發現 4） |
| 檢查順序 | A6 → A10 → D25 → is missing → A8 → A11 | 有 |
| 兩個旗標都帶 | 主語系取旗標；不在清單的紀錄值會被修好 | `doesBoth` 7 案，含 dry-run 和重跑 |

**沒有要求卻做了的事**：沒找到。沒帶 `--site-name` 的執行：只帶 `--primary-locale` 時 A10 的路徑和改寫前一樣，兩個都沒帶時完全不讀 `range.json`。

**相關檔案**
- scripts/fork-init.ts
- tests/unit/scripts/fork-init.test.ts
- scripts/generate-redirects.ts
- .vitepress/source-layout.ts
- create-wxl/src/run.mjs
- create-wxl/src/questions.mjs
- create-wxl/test/engine-apply.test.mjs
- README.en.md
