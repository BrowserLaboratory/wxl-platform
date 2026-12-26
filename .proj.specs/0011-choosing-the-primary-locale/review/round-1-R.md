<!-- Round 1, axis R. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# 紅隊（R）軸，第 1 輪審查結果

審查範圍：`.proj.specs/0011-choosing-the-primary-locale/spec.en.md`（blob a8ce8df）、`traceability.md`（blob 1498f8a），都是工作樹版本；程式碼以 HEAD 6951273 為準。凍結 prompt 為同目錄的 `review/prompt.md`，依其 Depth 規則執行。標「直接讀到」的是我親自讀過的程式碼；標「推論」的是根據程式碼推導出來的結論。

---

**R-1：發布檢查證明不了非預設語系的新靶場第一次 CI 會過**
- 位置：traceability.md:36（D12）、:334（R9 / X7）；spec.en.md:55-56（US4）、:171-172（AC-6）。程式碼：`scripts/generate-redirects.ts:349-355`、`tests/unit/site/redirects.test.ts:103-108`、`scripts/challenge-validate.ts:340-344`
- 違反的要求：US4「無論選哪個語言，新靶場第一次 CI 都會過」，以及 AC-6「發布檢查會拒絕會產生錯誤檔案的套件或 release」。
- 證據：
  - 直接讀到：X7 對其他語系只檢查「`redirectsFor` 不 throw」。產生器遇到缺少主語系說明頁的挑戰不會 throw，`numericRules` 會 fallback 到第一個有說明頁的語系（generate-redirects.ts:354）。CI 的 `redirects.test.ts` 則把 `missing-primary` 當成錯誤，`challenge:validate` 也要求主語系說明頁存在。
  - 推論：上游的主語系是 zh-TW，`en` 只是翻譯，屬於選用。上游哪天新增一個只有 zh-TW 說明頁的示範挑戰，自己的 CI 會是綠的、X7 也會過；但之後每個用 `--primary-locale en` 建立的靶場，第一次 push CI 就會紅。目前四個挑戰都有 en 說明頁，所以問題還沒發生。
- 影響：US4 的保證沒有任何機制擋著；問題出現時只有 stage 8 的 V1 抓得到，而 V1 只測當下的 HEAD。
- 信心：中。要求等級：P1。
- 建議：X7 對每個非預設語系 `L` 加做 `briefFaults`（或 `validateChallenge`），假設 `P = L`、在 release archive 上跑，有 fault 就拒絕。

**R-2：「If D10 changes」列出的替換範圍不完整**
- 位置：traceability.md:70-71。
- 違反的要求：凍結 prompt 要求審查這份清單是否完整；清單本身寫「only these are replaced」。
- 證據（直接讀到）：以下內容只在選項 A（或 A/B）下成立，清單卻沒有列：
  - Trust boundaries 表的 TB1、TB2（traceability.md:288-289；spec.en.md:140-146）。選 B 時老師的機器上不跑產生器；選 C 時套件裡沒有新程式碼。
  - Seams 表的 0005-S1（`deps.redirects`、`packageDir`）、0004-S1（`redirectsFor?`）、0010-S24（traceability.md:77、81、82）。
  - Overridden contracts 中標了 D10 的列（:264、:265、:266 的 A11、:275）。
  - 檢查順序「A11 (`_redirects`) last」與寫入順序（:159-162）。
  - H4「reported, not A11」（:366）、F12「`range.json` and `_redirects` listed」（:354）、F13「write failure at `_redirects`」（:355）。
  - spec.en.md:203 的 Testing Decisions、:228-229 的 Further Notes，以及 traceability.md:445 的 ticket 拆分限制「`redirectsFor` first」。
- 影響：使用者改選 B 或 C 時，照清單只換掉 D11–D12、R1–R12、AC-5/6/9，剩下的威脅模型和列會互相矛盾。威脅模型尤其會描述一個不存在、或不一樣的攻擊面。
- 信心：高。要求等級：P1。
- 建議：把清單補成逐列枚舉，或在每個依賴 D10 的列、段落直接標上「(D10)」，清單改成「凡標 (D10) 者」。

**R-3：「預設語系就不重新產生」靠一個 Q14 自己推翻的前提**
- 位置：traceability.md:36（D12「The archive has no `range.json`」）、:317（Q14）、:328（R3）；spec.en.md:109-110。
- 證據：
  - 直接讀到：Q14 明確考慮了 archive 自帶 `range.json`（而且 `primaryLocale` 是別的值）的情況。
  - 推論：這種 archive 的 `_redirects` 是照另一個主語系產生的。照 R3，選 zh-TW 時 `redirectsFor` 不會被呼叫，`_redirects` 原樣保留，跟 P4 寫入的 `"primaryLocale": "zh-TW"` 對不上，CI 第一次就紅。另外，`CREATE_WXL_COMMIT` 指向比套件舊或新的 commit 時，套件內附的產生器和 archive 自己的產生器可能不同版，`en` 的輸出也可能和靶場 CI 比對的結果不一致。
- 影響：只發生在測試用的 override 路徑上；正式 release 有 X7 把關。
- 信心：中。要求等級：P2。
- 建議：一律執行 `redirectsFor`（成本約 10 ms），zh-TW 時比對 archive 原有的檔案，不一致就警告或改寫；或者明訂 Q14 的情況下也要重新產生。

**R-4：`range.json` 含無效 UTF-8 時，「保留其他位元組」的保證會被破壞，而且解析比對偵測不到**
- 位置：traceability.md:31（D7「every other byte stays」）、:248（型別摘要只列了 non-ASCII）、:349（F7）。程式碼：`scripts/fork-init.ts:1383-1389`（現有的 anchor 以 latin1 讀取，就是為了 T4）。
- 證據：
  - 直接讀到：spec 沒有規定編輯時用什麼方式解碼。
  - 推論：若以 utf8 讀寫，無效位元組會被換成 EF BF BD。解析比對兩邊看到的都是 U+FFFD，結果相同，所以通過。build 的 `readFileSync('utf8')` 也接受這種檔案，因此它不屬於 A10 的拒絕情況。
- 影響：靜默改動了檔案中其他位元組，違反 D7。
- 信心：中。要求等級：P2。
- 建議：比照 A6–A8，明訂以 Buffer 或 latin1 讀取、以原始位元組拼接；F7 加一個含無效 UTF-8 的 fixture。

**R-5：解析比對防護抓不到重複 key 與跳脫寫法的 key 造成的分歧**
- 位置：traceability.md:141（編輯表第 1 列）、:155（`edit` 錯誤）、:349（F7 的「a key written with `\u` escapes」）。
- 證據（推論）：遇到 `"\u0070rimaryLocale": "zh-TW"` 時，有兩種實作都說得通：
  - 以解碼後的名稱比對，取代原本的值；
  - 以原始文字比對，找不到成員，於是在最後追加 `"primaryLocale": "en"`。

  兩種結果用 `JSON.parse`（後者勝）解析都等於預期物件，防護都會通過，但位元組不同；第二種還會留下一個帶舊值的重複成員。表格沒有說「a member `primaryLocale`」是以解碼後名稱判斷。
- 影響：D7 的位元組保證和防護兩者之間有空隙，F7 的期望位元組會因實作而異。
- 信心：中。要求等級：P2。
- 建議：明訂成員名稱以解碼後比對；或防護另外要求「結果中頂層 `primaryLocale` 只出現一次」。

**R-6：`_redirects` 的寫入會穿過符號連結，trust boundary 的描述漏了這個寫入點**
- 位置：spec.en.md:152-153 與 traceability.md:294-295（「writes only under a listed locale's folder … after the layout check refused links」）；traceability.md:335-336（A11 的寫入方式沒有規定）。程式碼：`.vitepress/source-layout.ts:13`（`public/` 不在連結檢查範圍內）、`scripts/generate-redirects.ts:432-438`（`writeFileSync` 會跟隨連結）、`scripts/fork-init.ts:633-665`（T55 的 rename 會換掉檔案本身的連結，但 `platform/public` 是連結目錄時仍會跟隨）。對照 `scripts/pre-commit.sh:247-257`：hook 明確拒絕寫到連結後面。
- 證據：
  - 直接讀到：`create:translation` 的第二個寫入（重新產生 `_redirects`）不在 layout check 的連結防護範圍內。
  - 推論：能 commit 到靶場的人（例如學生的 PR、被汙染的上游 fork）放一個 `platform/public/_redirects -> ~/.zshrc`，老師執行 `create:translation` 或 `fork:init --primary-locale` 時，該檔案就會被覆寫成 redirects 的內容。
- 影響：可破壞靶場外的檔案（內容固定，不會造成程式碼執行）。`redirects:generate`、`create:challenge`、`pnpm build` 本來就有這個問題，本 epic 新增了兩個會這樣寫入的命令，而且 spec 的描述是錯的。
- 信心：中。要求等級：P2。
- 建議：TB 的描述補上 `_redirects` 這個寫入點；`create:translation` 與 A11 寫入前，用 lstat 拒絕 `platform/public` 或 `_redirects` 是連結的情況（與 hook 的 `behind_link` 一致）；A11 明訂走 T55 的 tmp + rename。

**R-7：D17「從不碰現有翻譯」的保證沒有在寫入時強制**
- 位置：traceability.md:41（D17）、:208（reason 8：lstat）、:193（status 3 的訊息）。
- 證據（推論）：reason 8 檢查和實際寫入之間有空窗。若用 `mkdir -p` 加一般的 `writeFile`，這段期間另一個程序（另一個 agent session、編輯器）建立的 `index.md` 會被覆寫。status 3 的訊息還會叫使用者刪掉該資料夾，可能刪到別人的內容。
- 影響：機率低；但這是 spec 明說的保證，在這種執行順序下不成立。
- 信心：中。要求等級：P2。
- 建議：最後一層資料夾用非 recursive 的 `mkdir`（EEXIST 視為 reason 8，status 1），檔案用 `flag: 'wx'` 寫入。

**R-8：重新產生時讀的是工作樹，CI 和 hook 讀的是 index**
- 位置：traceability.md:335-336（R10/R11）、:395（T6）、:436（V3「no further change」）。程式碼：`scripts/generate-redirects.ts:253-261`、:316-319（完整模式會讀進未追蹤或被忽略的資料夾）、`scripts/pre-commit.sh:40-47`。
- 證據（推論）：
  - (a) 一個被 ignore 或未追蹤的半成品挑戰（號碼重複、缺 declaration）會讓 A11 拒絕。照 R11，整次 `fork:init` 什麼都不寫，連 `--site-name`、`--host` 的部分也一起失敗。但那個半成品根本不會進到 CI。
  - (b) A11 和 `create:translation` 寫出的 `_redirects` 會包含未追蹤的挑戰。如果在沒有 hook 的情況下 commit（沒裝 hook、`--no-verify`、略過 hook 的 GUI），CI 會紅，production 的規則也會指向沒有部署的頁面。
- 影響：V3 的期望只在乾淨的 clone 裡成立；平常的工作樹會出現誤拒，或寫出跟 commit 內容不一致的檔案。
- 信心：中。要求等級：P2。
- 建議：在 git 工作樹內時，A11 改以 index 的 slug 當 `includeSlug`；或把這個差異寫進 README 與 R11 的期望。

**R-9：K4 對 status 2 的處置假設 commit 一定會修好 `_redirects`**
- 位置：traceability.md:407（K4「2 show it and go on, the commit regenerates the file」）。
- 證據（推論）：status 2 代表工作樹不一致。如果原因出在已追蹤的檔案，hook 的 `--staged` 產生器也會拒絕、commit 會被擋；如果 hook 沒裝，commit 不會重新產生。Skill 卻已經「go on」去翻譯和 validate 了。
- 影響：agent 繼續往下做，後面才在 commit 時失敗，或留下過期的 `_redirects`。
- 信心：中低。要求等級：P2。
- 建議：status 2 時把產生器的訊息交給使用者，並要求 commit 前先讓 `pnpm redirects:generate` 成功。

**R-10：TB1 說的「checked before use」和現有的載入方式不一致；記錄裡模組的集合也沒有在執行時檢查**
- 位置：spec.en.md:140-142；traceability.md:77（`deps.redirects`）、:288、:333（R8）。程式碼：`create-wxl/bin/create-wxl.mjs:84-91`（engine 在 step 2 之前就被 import）、`create-wxl/src/run.mjs:107`。
- 證據：
  - 直接讀到：bin 先 import engine，雜湊是之後在 `run()` 的 step 2 才比對。
  - 推論：產生器若同樣以 `deps.redirects` 預先注入，7 個模組的頂層程式碼會在驗證之前執行，而被雜湊的位元組是 import 之後再讀一次的（TOCTOU）。另外，R8 沒有要求 `redirectsFiles` 的 key 集合等於 import 圖實際用到的模組；記錄少一項時，那個模組就沒被驗證到（X8 只在發布時檢查）。
- 影響：TB1 的威脅模型只涵蓋檔案損毀，所以影響低；但 spec 的說法比實際的保證強。
- 信心：中。要求等級：P2。
- 建議：明訂只在 `P ≠ default` 時、step 2 驗證之後才延遲 import；step 2 檢查記錄的 key 集合等於套件內寫死的清單。

**R-11：只想改語系，也得重跑整個 anchor mode，身分 anchor 會被改寫**
- 位置：spec.en.md:37-39、:57-60（US5、US6）；traceability.md:417（C3「rerunning `fork:init` with its original arguments」）。程式碼：`scripts/fork-init.ts:340-351`（`--author`、`--repo` 必填）、:1207-1212、:1382-1404。
- 證據：
  - 直接讀到：`--primary-locale` 屬於 anchor mode，每次執行都會改寫 A1–A5（package.json 的 `author`、`repository`、`bugs`、`homepage`，以及 README、CONTRIBUTE 裡的 anchor）。
  - 推論：老師只想改語系時，必須正確地重新給出原本的身分參數，但專案裡沒有任何地方記錄原本的參數。打錯一個字或換了 `--repo`，就會靜默改寫身分。
- 影響：一個看起來只改「一個 key」的操作，順帶修改了身分 anchor，而且不是有意設計的。
- 信心：中。要求等級：P2。
- 建議：C3 與 wxl-fork-init 都要求先跑 `--dry-run` 確認變更清單只有 `range.json` 與 `_redirects`。

**R-12：骨架版面在某些情況下，TODO 引用區塊會吞掉內文第一段**
- 位置：traceability.md:230-231（版面規則）、:392（T5）。
- 證據（推論）：規則是「closing fence line、LF、段落、LF、其餘內容」。如果原文在 closing fence 的下一行直接接段落文字或自訂元件（HTML block type 7 不能中斷段落），依 CommonMark 的 lazy continuation，那一行會併進 `> TODO` 引用區塊。T5 沒有這個情況（只有「closing fence 之後沒有換行」）。
- 影響：翻譯前的預覽變形；作者刪掉 TODO 那一行時也可能誤判範圍。現有說明頁在 fence 後都有空行，所以出現機率低。
- 信心：中。要求等級：P2。
- 建議：其餘內容不是以空行開頭時，段落之後多補一個 LF；T5 加一個 fixture。

**R-13（有意為之，記錄用）：已 commit 但還沒翻譯的骨架，會取代平台原本的「缺翻譯」體驗**
- 位置：traceability.md:438（V5「the list no longer marks the challenge」）、spec.en.md:220（不拒絕發布帶 TODO 的骨架）。
- 證據：
  - 直接讀到：spec 刻意接受這個結果（V5、Out of Scope）。
  - 推論：骨架建立後，`/en/c/NNN` 不再 fallback 到主語系，缺翻譯提示也不再出現。學習者會在 en 的介面裡看到主語系原文，以及一段寫給作者的 TODO 指示。
- 影響：屬於有意的取捨，列出來給使用者確認。
- 信心：高。要求等級：P2。

**R-14：Step 8 只對譯稿套用 Step 4 item 6，沒有套用「不得透露工具、難度、類別」的審查**
- 位置：traceability.md:407（K4「Step 4 item 6 is the rule for the translation」），對照 spec.en.md:130「translated under Step 4's existing rule」。程式碼：`.claude/skills/wxl-create/SKILL.md:150`（item 6）、:154（逐句審查不得透露工具、難度、類別）。
- 證據：
  - 直接讀到：spec 與 traceability 的措辭範圍不同。
  - 推論：譯稿是在 Step 7 的 gate（含 L4 blind 測試）之後才產生的，可以加入原文刻意不說的提示，而且沒有任何檢查會抓到。
- 影響：給學習者的提示可能經由翻譯洩漏。
- 信心：中。要求等級：P2。
- 建議：K4 要求 Step 4 的 Verification 第三點也適用於譯稿。

**R-15：wxl-fork-init 沒有規定 `--primary-locale` 只在使用者指定時才傳**
- 位置：traceability.md:408（K5）。
- 證據（推論）：agent 若把所有參數都填上，例如預設傳 `--primary-locale zh-TW`，每個 fork 都會被建立 `range.json`。後果包括：0005 C62 判斷是否為上游的結果翻轉、A11 依工作樹重新產生 `_redirects`（見 R-8）。
- 信心：中低。要求等級：P2。
- 建議：K5 加上「使用者沒有選語系就省略」。

**R-16：A11 中斷時，tmp 檔可能留在 `platform/public/`**
- 位置：traceability.md:162（寫入順序）；程式碼：`scripts/fork-init.ts:633-665`、`.gitignore:133`。
- 證據（推論）：如果在 write 和 rename 之間被 kill，會留下 `platform/public/_redirects.fork-init-tmp`。它被 gitignore，不會進 CI 部署；但本機執行 `pnpm build` 或 `pages:dev` 時，會原樣複製到 dist，以 `/_redirects.fork-init-tmp` 對外提供。
- 影響：內容本來就是公開的，影響可忽略。
- 信心：低。要求等級：P2。

**R-17：`create:translation` 的 reason 1 原樣輸出 `parseArgs` 的訊息，沒有跳脫**
- 位置：traceability.md:201。
- 證據（推論）：Node 的 unknown option 訊息會原封不動帶出 argv 中的控制字元，可以影響終端機顯示。`fork:init` 的同類訊息有用 `JSON.stringify` 處理（`scripts/fork-init.ts:287-303`）。
- 影響：argv 是使用者或 agent 自己提供的，風險很低。
- 信心：中。要求等級：P2。
- 建議：比照 `fork:init` 重新包裝訊息並跳脫旗標名稱。

---

**另外檢查過、沒有發現問題的項目：**
- archive 的符號連結與硬連結：`archive-rules.mjs` 拒收。
- P4 寫入 `range.json`、step 11 engine 讀取紀錄的順序：`run.mjs`、`pristine.mjs:99-104`。
- CW-E12 與 CW-W05 的指令不帶 `--primary-locale`：D4 在所有重跑路徑下都收斂。
- A10 的 lstat 拒絕連結；`__proto__` 與巢狀 key 的情況，防護會擋下錯誤的實作。
- UP-E04 只判斷自有屬性（own key）。
- S7 與 S7-INVALID 的值有經過 `jsonValue` 跳脫。
- `create:translation` 的 slug 與語系文法，加上 layout check，涵蓋 `platform/<L>`、`platform/<P>/challenge/<slug>` 的連結。
- `yaml` 版本兩邊同樣固定為 2.9.0。
- hook 會把 `range.json` 列為監看路徑。

**總計：P0 0 項、P1 2 項（R-1、R-2）、P2 15 項（R-3 到 R-17）。**

相關檔案（絕對路徑）：
- .proj.specs/0011-choosing-the-primary-locale/spec.en.md
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- scripts/generate-redirects.ts
- scripts/fork-init.ts
- .vitepress/source-layout.ts
- create-wxl/bin/create-wxl.mjs
- create-wxl/src/run.mjs
- scripts/pre-commit.sh
- tests/unit/site/redirects.test.ts
- .claude/skills/wxl-create/SKILL.md
