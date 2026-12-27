# T-0088 第 6 階段審查原文：第 3 輪，塊 C，Spec

`harness-reviewer` 在 2026-12-27 對 `9ee49ff..09911ce` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

# T-0088 Block C：Spec 面向審查報告

範圍：base `9ee49ff` 到 HEAD `09911ce`，共 1 個 commit。manifest 寫明工作樹與 index 都是乾淨的，沒有未追蹤檔案，所以範圍完整。

我只讀了檔案，沒有執行任何指令，所以 C3（K6）、C13、C15 都只能記為「存疑」。

## 結論

- **三種只能靠閱讀抓的錯，都沒有出現。**
  - `create:translation` 一律寫成要在「換主語系之前」用：skill `.claude/skills/wxl-fork-init/SKILL.md:54`，README.md:258，README.en.md:271。這和 `scripts/create-translation.ts:151` 的拒絕行為一致。
  - skill 不會一律帶 `--primary-locale`，只有使用者選了語系才帶，回覆 `none` 就不帶：`SKILL.md:41`、`:50`。
  - 沒有任何地方說 `fork:init` 會拒絕缺說明頁的靶場：README.md:269 明寫「`fork:init` 不檢查有沒有缺；缺的時候，pre-commit hook 會擋下」，skill `:55`、`:89-91` 也一致。
- **最值得處理的是 F1（medium）**：README 第 3 步和 skill Step 3 只叫人 commit `range.json` 與 `_redirects`，沒有提到第 1 步建立的說明頁。照字面做，hook 會擋下；接著照 skill 的補救步驟走，會陷入循環。

## 逐列判定（Block C C1–C17）

| # | 判定 | 依據 |
|---|---|---|
| C1 K5/D22 釘住的句子 | 成立 | `create-wxl/test/upstream-config.test.mjs:404-406` 改釘新句，並以 `not.toContain` 排除舊句；兩份 SKILL.md 的 `:102` 是新句，舊句已不在。兩棵 skill 的 blob 都是 `084ee17`，內容完全相同。 |
| C2 K5：skill 裡的參數 | 成立（附 F3、F4、F6） | 參數清單 `SKILL.md:41` 寫「使用者選了才帶」；兩句 `--rebrand` 拒絕清單 `:41`、`:57` 都列了四個參數；Step 3 在 `:68`，`:69` 提醒兩個檔案一起 commit；主語系只用語系代號回答，不編號（`:50`）；`:102` 那段改成指 `upstream`，仍然成立（另見 F12）。 |
| C3 K6 verify-project | 存疑 | 沒有執行。依 `scripts/verify-project.py:60-63`，frontmatter 的 description 仍在，應該不會因此失敗。 |
| C4 C9：引擎的檔頭與註解 | 成立（附 F11） | `scripts/fork-init.ts:15`（用法）；`:27-32`（`--primary-locale` 與 `--rebrand` 拒絕）；`:41-43`（A10、A11 只在帶參數時）；`:541-544`（`treeError`，`runForkInit` 也會 throw）；`:389-390`；`:470-475`（「validated last」）；`:1524-1528`（anchor 分支開頭）；`:1331-1332`（寫入順序）。G6 釘住的兩句還在（`:6-7`、`:49`）。`RANGE_JSON_REL` 的註解 `:749-750` 沒有更新。 |
| C5 C2「設定紀錄與主語系」 | 成立 | README.md:245-252，README.en.md:258-265：新靶場由 create-wxl 記、舊靶場由 `fork:init --primary-locale` 記；檔案不存在就建立只有這個 key 的檔案，存在就只改這個 key，`upstream` 不動；`--site-name` 只要求主語系的首頁；符號連結那一句與 UP-E04 那一句都在。兩份 README 已經沒有「兩個首頁」「until epic 0011」的字樣（grep 0 筆）。 |
| C6 C3「之後改主語系」 | 大致成立，有 F1 | 先補說明頁、趁舊主語系還記著（README.md:258），再用原參數加 `--dry-run` 跑 `fork:init`（:259），再 commit（:260）；代價各條都保留（:266-271）；沒有說 `fork:init` 會拒絕。但第 3 步只寫「這兩個檔案」，見 F1。 |
| C7 C4：fork 一節與指令表 | 成立 | 指令表 README.md:82、README.en.md:82；README.md:325「沒帶就不動」；`--rebrand` 拒絕句 README.md:336。「不保留任何狀態」仍然成立：沒帶參數就不寫 `range.json`（`fork-init.ts:1596-1609`）。 |
| C8 C11：第 7 步 | 成立（附 F9） | README.md:283、README.en.md:296 寫成另一種做法，不是唯一做法；第 7 步在第 1 步合併新版之後，可行。 |
| C9 C12 本票這一半 | 成立 | 新的 `fork:init` 句子（README.md:246、:259）都沒有要求 create-wxl 發布版。「4.0.0 之後」仍有 5 行：README.md:201、225、245、252、286。 |
| C10 兩份 README 同義 | 成立 | 逐段對照一致。唯一差異：README.md:259 多了「確認之後再正式執行」，無害。`npm create wxl` 一節沒有變動；沒有 `"upstream":`（grep 0 筆）。 |
| C11 C6 GLOSSARY | 成立（附 F10） | GLOSSARY.md:384 寫了誰寫什麼，「那道指令只寫這一項」；:370 說 fork 可以有不記上游版本的設定紀錄；:387 有【已為假的舊說法】那一行；「翻譯骨架」只出現一次（:431）；定義裡沒有數字、backtick 或檔名；U10 釘住的三句都還在（`upstream-config.test.mjs:426-435`）。 |
| C12 C7 OQ-020 | 成立 | `.proj.specs/OPEN-QUESTIONS.md:830-836`：fork:init 與 create-wxl 都會寫 `primaryLocale`；0005 R2 由本 spec 修訂；其他設定仍然開放。較早的更新沒有被改寫。 |
| C13 prose audit | 存疑 | 沒有執行。 |
| C14 D23 與檔案清單 | 成立 | manifest 列的 8 個檔案裡，沒有 `platform/`、`create-wxl/src/` 底下的檔案，也沒有其他 script。 |
| C15 讀這些文件的測試 | 存疑 | 沒有執行。 |
| C16 文字選單 | 成立 | `SKILL.md:32-39`：選單沒有編號，只接受 `A` 或 `B`，其他回覆（包括數字）再問一次。全檔都沒有 PAT1 的形狀。 |
| C17 不帶 agent 繞過 hook | 成立（附 F1、F5、F7） | `:51-54`：先讀 README，再趁舊主語系還記著建立說明頁並翻譯；`:55`：hook 擋下後先換回舊值，補好再換，並禁止用沒翻譯的說明頁充數；`:89-91`：Anti-patterns 禁止 `--no-verify` 並說明原因。 |

## 發現

**F1【medium，信心：中高】第 3 步沒提到要一起 commit 第 1 步建的說明頁；skill 的補救步驟會因此繞圈**
- 位置：README.md:260、README.en.md:273（「把這兩個檔案一起 commit」）；`SKILL.md:69`、`:55`。對應 spec 列 C3、K5。
- 依據：
  - `range.json` 是 hook 的觸發路徑（`scripts/pre-commit.sh:107`）。
  - `generate-redirects.ts --staged` 會用 index 裡記的新主語系，檢查**整個 index** 的說明頁（`scripts/generate-redirects.ts:36-45`、`:536-546`）。
  - 第 1 步建立的說明頁如果沒有 stage，hook 會以「the index holds no … brief」擋下（`:613`）。
- 影響：
  - 照字面只 stage 兩個檔案，commit 必定被擋。
  - 這時照 skill `:55`「設回舊主語系，做完上面幾件事」：`:53` 用工作樹判斷缺哪些說明頁，結果什麼都不缺；而 `create:translation` 會以「Translation already exists」拒絕（`scripts/create-translation.ts:161`）。agent 會在「換回去、再換一次」之間繞圈。
  - 其實真正的解法是 hook 自己 W6r 那句「If a part exists but is not staged yet, git add it」（`generate-redirects.ts:650`）。
- 建議：第 3 步與 skill Step 3 都改成「連同第 1 步的說明頁一起 commit」；`:55` 的補救前先檢查說明頁是否只是還沒 stage。

**F2【medium，信心：中】B 模式「主語系要另外用一次不帶 `--rebrand` 的執行來設定」（沒有要求卻加的內容）**
- 位置：`SKILL.md:57`。spec D6、K5 只要求寫出 `--rebrand` 會拒絕這個參數。
- 依據：這次另外的 A 模式執行要帶 `--author`、`--repo`，但 skill 沒說其他參數要帶什麼。
  - 不帶 `--host`：只要 workflow 不存在就會裝回 GitHub Pages workflow（README.md:336 的例外 (a)）。B 模式部署 Cloudflare Pages 的靶場，前面才剛手動刪掉它。
  - 帶 `--host`：會把 B 模式用 `--base` 寫死的 base 定義還原成上游那一行。
  - 另外也沒有提醒這次要先 `--dry-run`，也沒提到 README.md:262 的替代做法「自己編輯 `range.json`」。
- 影響：會套用使用者沒料到的其他設定。

**F3【low，信心：中】skill 沒有寫 A10 失敗的出路，agent 可能覆蓋 `range.json`**
- 位置：`SKILL.md` Step 1 到 Step 3。
- 依據：`fork-init.ts:1146` 的各種 A10 錯誤（does not parse as JSON、must be a JSON object、could not be edited; set "primaryLocale" by hand），skill 都沒提。唯一相關的保護是 `:102`「不要手動改掉 `upstream.repository`」。
- 影響：agent 可能為了讓指令通過而重寫整個檔案，弄丟 `upstream`，之後升級會停在 UP-E04。
- 補充：README.md:246 也沒說「帶 `--primary-locale` 時，不能用的 `range.json` 一樣會讓它停下」；這種情況只在 `--site-name` 那一條（:250）寫到。

**F4【low，信心：中高】產生器拒絕（A11）時沒有出路**
- 依據：`redirectsFor` 會先跑版面檢查（`generate-redirects.ts:409-412`）。新主語系沒有首頁時，`fork:init --primary-locale` 會以 A11／PL-E10 停下；其他情況還有舊版面、題號重複、符號連結。
- skill 完全沒提；README「之後改主語系」也沒說新主語系必須有首頁（README 允許刪掉翻譯語系的首頁）。PL-E10 的說明只在 README.md:303。

**F5【low，信心：中】`create:translation` 拒絕時沒有出路**
- 依據：資料夾已經存在但裡面沒有 `index.md`，會得到「Translation already exists」（`create-translation.ts:161`）；舊主語系沒有說明頁時也會拒絕（`:157`）；exit 2 表示 `_redirects` 沒有重新產生（`:198-205`）。
- skill `:53` 判斷缺不缺，看的是 `index.md` 存不存在，和這個指令的判斷不同。

**F6【low，信心：中】「目前記著的」在沒有 `range.json` 時意思不明**
- 位置：`SKILL.md:51`、`:54`。
- 沒有記錄時，實際的主語系是 `zh-TW`（README.md:243）。但「和目前記著的不同」可能被讀成「沒有記錄就算不同」；使用者選 `zh-TW` 時，agent 會白跑一次讀 README 與找說明頁的流程（結果是空的，所以無害）。
- 建議寫成「目前的主語系（沒記就是 `zh-TW`）」。

**F7【low，信心：中】繞過 hook 的禁令只點名 `--no-verify`**
- 位置：`SKILL.md:89`。
- 同義的 `git commit -n`、`-c core.hooksPath=…` 都沒涵蓋；`:91` 說「hook 擋下，是因為有題目缺主語系的說明頁」也太絕對，hook 還有其他擋下的原因。

**F8【low，信心：中】沒翻譯的說明頁只靠指示擋**
- 工具不會檢查 TODO 提示段落（scripts 裡沒有任何檢查 `SKELETON_NOTE` 的程式），hook 也會放行。要不要翻譯，完全靠 agent 照 `:54` 做；skill 也沒說翻譯要交給使用者確認，agent 可能自己翻、改到教學內容。
- 另外，`:54` 在 Step 2 的 dry-run 之前就會寫檔（說明頁與 `_redirects`），和 Step 2 的 Verification「工作樹尚未被改動」（`:63`）互相矛盾。

**F9【low，信心：中】README 第 7 步沒有提醒 `--dry-run`**
- 位置：README.md:283、README.en.md:296。
- 「之後改主語系」的第 2 步（:259）有提醒，第 7 步沒有；直接 fork、從沒跑過 `fork:init` 的靶場，也沒有所謂「原本的參數」，第一次跑會改寫身分欄位。

**F10【low，信心：中】GLOSSARY 的範圍與用語**
- GLOSSARY.md:384「其他已經建好的靶場，由改寫身分的指令替老師記下主語系」：
  - 範圍讀起來只限其他靶場，但 `fork:init` 也能改 create-wxl 靶場的主語系；
  - 「替老師記下」容易被讀成會自動記。
- 「改寫身分的指令」不是詞彙表裡定義過的詞（:370、:384、:387 都用到）。

**F11【low，信心：高】引擎註解沒有跟上**
- `fork-init.ts:749-750` 的 `RANGE_JSON_REL` 註解仍寫「create-wxl's setup record」，而且只講 rebrand 模式；這一行在 Block C 的 Read 清單裡。
- 檔頭的 Exit codes（`:64-67`）沒有涵蓋 F16（產生器載入失敗時 exit 1）與 L12 的 throw。

**F12【low，信心：中】`SKILL.md:102`「所以它的上游 slug…都會出現」默認 `range.json` 有 `upstream`**
- `fork:init` 建立的 `range.json` 沒有 `upstream`，也就沒有上游 slug；這句話在這種靶場上只是不精確，沒有誤導到會出事。

**F13【low，信心：低】換回舊主語系時，原本沒有的 `range.json` 會被建立**
- `:55` 的補救做法會建立一份 `{"primaryLocale":"zh-TW"}`，行為上和沒有檔案相同，但這份紀錄不是使用者選的；用 `git restore` 或刪掉未追蹤的 `range.json` 更乾淨。
- skill 也沒說換回去之前要不要先問使用者。

**F14【low，信心：中】使用者的回覆有兩種沒有分支**
- 讀完 README 後不接受代價（`:52`）：沒寫要改回 `none`，還是停下。
- 之後改主語系卻不知道原本的參數：沒有處理。

**F15【low，信心：高】skill 把語系清單寫死成 `en`、`zh-TW`（`:50`）**
- 語系清單擴充時，skill 會跟著過時。

## 問題 1–4 摘要

- **1. 照 skill 做會不會出事**
  - 跳過 hook：只禁止了 `--no-verify`（F7）。
  - 放沒翻譯的說明頁：只靠指示擋（F8）。
  - 覆蓋 `range.json`：CLI 本身只改一個 key，但 A10 失敗時 skill 沒有指引（F3）。
  - 沒選卻改主語系：不會發生。唯一例外是 F13 那種「換回去」的情況。
  - 沒料到的其他參數：F2 與 F9。
- **2. 每種回覆與失敗有沒有出路**
  - 選單回覆與主語系回覆：都有出路。
  - 使用者不接受代價：沒有（F14）。
  - 產生器拒絕：沒有（F4）。
  - `range.json` 不能用：沒有（F3）。
  - hook 擋下：有，但把「說明頁沒 stage」誤當成「缺說明頁」（F1）。
- **3. README 三步驟能不能照做**
  - 第 1 步可行（`create-translation.ts:139-161`）。
  - 第 2 步可行，前提是新主語系有首頁（F4）。
  - 第 3 步照字面做會被 hook 擋下（F1，`pre-commit.sh:107`、`:605`）。
- **4. 沒有要求卻做的事**
  - F2 的 B 模式補充句。
  - `:54` 加的 `pnpm challenge:validate <slug>`，無害。
  - README.md:250 的 D25 句子，正確。

## 相關檔案

- .claude/skills/wxl-fork-init/SKILL.md（與 `.agents/skills/wxl-fork-init/SKILL.md` 內容相同）
- README.md
- README.en.md
- GLOSSARY.md
- scripts/fork-init.ts
- scripts/create-translation.ts
- scripts/pre-commit.sh
- scripts/generate-redirects.ts
- .proj.specs/OPEN-QUESTIONS.md
- create-wxl/test/upstream-config.test.mjs
