# T-0088 test plan 的反方檢查（draft 1）

`harness-challenger` 在 2026-12-27 對 draft 1（base `a6307b5`）所寫的原文；唯一的改動是把本機 worktree 的絕對路徑改成相對路徑，並拿掉文末重複列出檔案路徑的清單。它的行號指 draft 1，那一稿沒有單獨 commit。處置在票 T-0088 的 Comments。

---

# T-0088 Test plan（stage 5 draft）反方檢查報告

受審檔：`.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md`（「Test plan (stage 5)」整節）。對照 spec：`.proj.specs/0011-choosing-the-primary-locale/traceability.md`。

整體結論：這份計畫密度很高、對 NW／byte-exact／guard+mutation 的鋪陳相當完整，多數「站得住」。我找不到能讓**塊 A／B 全綠**的單一錯誤實作；真正的弱點集中在（a）大量斷言仍未實跑、只在拋棄式原型上量過一部分，（b）塊 C 的語意靠人判、以及（c）幾個排序判準是計畫自行決定、spec 未明寫。以下逐項，含站得住的確認。

---

## P1 級

### 1. 中心主張「寫錯的實作會被抓到」目前多為未驗證的預測（信心高）
依據：票 388 行「沒有驗證的事」自承——沒跑完整兩套測試、`pnpm build`、Windows；A13「未追蹤題目」的 git 案例沒用原型跑過；「除了 MA35，mutation 都還沒執行」。而「6 of 1,899 turn red」「1,893 stay green」是在「丟棄式原型」上量的（票 245、340–353 行），不是真實實作。
後果：39+14 條 mutation 的「must turn red」、以及「guard 先綠、再被 mutation 打紅」這個核心保證，在本 draft 幾乎全是推測。這正是審查協定要「抓到寫錯實作」的那條保證。
定讞觀察：在原型上實跑 MA1–MA39、MB1–MB14（至少每條一次），並跑 `pnpm test --run` 與 `pnpm --dir create-wxl test` 取得真實紅/綠清單，對照票裡的 6 紅與「保持綠」兩表。

### 2. Reading 4／A16 的排序是計畫自定、spec 未明寫（信心中）
依據：spec `traceability.md` L12（437 行）只說 throws naming `redirectsFor`「before any write」；但票 264 行 Reading 4 寫「before any check, so also on a tree that has an error」，且 A16（票 95 行）邊界「on one with a tree error too」把它變成斷言。現行 `scripts/fork-init.ts` 第一個檢查是 A1 manifest（1175–1192 行，走 `treeError` **return**，不是 throw）。
後果：若實作把「缺 redirectsFor」的 throw 放在 A1 之後，碰到「樹有錯＋缺 redirectsFor」時會先回傳 A1 的 treeError 而非 throw，A16 會紅——但 spec 其實只要求「在任何寫入之前」，兩種順序都合 spec。這是計畫替 spec 補了一條順序，應作為 spec 勘誤確認，而不是用測試硬釘。
定讞觀察：向 spec 確認 L12 的 throw 是否必須早於 A1/A7/A10 這些 tree-error 檢查；若是，寫進 traceability。

### 3. MA26 →「B4」的對應存疑（信心中）
依據：票 134 行 MA26「A11 computed before A8 | 須打紅 A17; B4」。但 B4（票 168 行，H4）測的是 `--site-name` 下「P 自己的首頁缺 → 報 A7 不報 A11」，其樹沒有 `--origin`，不觸發 A8 檢查；spec 檢查序為 A10→A7→A8→A11（traceability 215–219 行），A7 本就早於 A8 與 A11。把 A11 移到 A8 前，不會改變「A7 先報」這件事，因此 MA26 碰不到 B4 的斷言。B4 真正的守門是 MB12（A11 before A7，票 192 行）。
後果：mutation→row 對映表有一處錯標；不致命（A17 仍抓 MA26，MB12 仍抓 B4），但說明這張對映表沒逐條實跑驗證過（呼應第 1 點）。
定讞觀察：實跑 MA26，確認 B4 是否真的轉紅；若否，從 MA26 的「Must turn red」移除 B4。

### 4. 計畫押在尚未回答的 Q1–Q4 上，B11／Reading 1／A11 深巢狀案例會隨答案翻轉（信心高）
依據：票 54 行自承「user has not confirmed … nor answered Q1–Q4」。Reading 1（票 261 行）與 B11（票 175 行）把 Q3 的「建議：停下」寫死成斷言（B11 的 first-red、MB13）；A11（票 90 行）把 Q4 的「接住 20,000 層巢狀」寫成條件案例；C16（票 226 行）整列只在 Q1=yes 才成立。原型實測也確認 Q3／Q4 現況（票 347、353 行）。
後果：若使用者選非建議選項，B11、MB13、A11 的那一案、C16、以及 4.9 版勘誤都要改。這些是「其實該由使用者決定」的事（呼應指示第 9 點），計畫有誠實標為 Not settled，但它們不是裝飾、是會改 row 形狀的 gate。
定讞觀察：取得 Q1–Q4 的答覆後再定稿這幾列。

---

## P2 級

### 5. 塊 C 的 MC6/MC7/MC8 由「nothing」守門——語意正確性全靠 stage-6 人讀（信心高，屬設計）
依據：票 237–239 行明列 MC6（`create:translation` after the change）、MC7（skill always passes the flag）、MC8（fork:init said to refuse a missing brief）的「Caught by」＝**nothing**，註「C's reading」。`checks-T-0088.py` 只看字詞（檔首註解第 7 行自承）。
後果：一份字面上通過所有 grep/checks、但語意寫錯的文件能全綠。這是塊 C 作為「verification plan」的本質限制，計畫誠實標示，但代表 C 的正確性沒有自動化兜底。
定讞觀察：接受 stage-6 reviewer 的 Read 是 C 的唯一語意守門，並在交付時明確點名這三條須人工覆核。

### 6. 多條 spec row 的文件內容在 a6307b5 已由前票寫好——「新增」字樣過時，實作若照字面會踩既有禁則（信心高）
依據：`GLOSSARY.md` 430–433 行 `翻譯骨架` 條目**已存在**；`README.md` 85 行、`README.en.md` 85 行已有 `create:translation` 列；`README.en.md` 203–208、258、262、289 行已描述 `--primary-locale`／create-wxl「release after 4.0.0」／UP-E04。
後果：票 C6 轉述 spec 的「new entry 翻譯骨架」若被實作者照字面再加一次，會觸發 `tests/unit/site/glossary.test.ts`「names each term once」（251–263 行）轉紅。計畫的 C11 reading（票 221 行「翻譯骨架 stays after 說明頁」）其實已把它當成既存，所以**計畫內部是安全的**；但票的 AC/matrix 用語誤導。
定讞觀察：定稿時把 C6 的動作明確寫成「改既有 設定紀錄 定義、不得重加 翻譯骨架」。

### 7. GLOSSARY 的「no digit/backtick/file-path」規則會約束 C6 的 設定紀錄 改寫（信心高，計畫已點名）
依據：`glossary.test.ts` 304–313 行的 file-path 規則會抓任何以 `.json/.ts/...` 結尾的 token，故定義裡**不能**出現 `range.json`；295–302 行禁反引號；286–293 行禁數字。現行 設定紀錄（GLOSSARY 384 行）用「建立靶場的指令」「升級」這類迂迴寫法避開。
後果：C6 要表達「fork:init only the primary locale」必須用散文式措辭，且 C11 的 grep 要把「主語系由老師自己記進去」改掉（現在 384 行確為 1 處，票 C11「now 1」✓）。計畫的 C11 reading 已明列「no digit, backtick or file name in a definition」，屬「站得住但要小心」。
定讞觀察：確認改寫後的 設定紀錄 仍通過 glossary.test（無反引號/檔名/數字）。

### 8. 兩條被釘住的句子（引擎 header 英文句 vs skill 中文句）易混（信心中，計畫已處理）
依據：`create-wxl/test/upstream-config.test.mjs` 399 行釘引擎 header 英文句「range.json (create-wxl's setup record) is never rewritten in B mode」——此句 D13/C9 要求**保留**（checks D13）；404 行釘 skill 舊中文句「…（create-wxl 建立靶場時寫入的設定紀錄）是例外：兩種模式都不會改寫它」——此句 D22/D12/K5 要求**改成**「…（設定紀錄）的 `upstream` 是例外…」。
後果：實作者若改錯那一句即連鎖打紅 U9。計畫把「U9 (T-0019) 因文件改動轉紅」列入（票 255 行）且 C1「changed before the skill files」順序正確，屬站得住；僅提示兩句不可混。
定讞觀察：diff 後確認 399 行英文句未動、404 行中文句已換成帶 `upstream` 的新句。

### 9. AC-4／F14「closed here」與 A1 只測引擎半邊不完全一致（信心中）
依據：票 35、80 行——AC-4 標「F14 (closed here)」，但 A1 註「create-wxl's half is T-0087's」。F14（matrix 457 行）要求引擎與 create-wxl 兩份都等於 `.vitepress/locales.ts`。
後果：F14 的 create-wxl 半邊在 T-0087（blocker）裡，落地時確實覆蓋，但嚴格說本票自身測試沒「closed」整條 F14。低風險。
定讞觀察：確認 T-0087 已含 create-wxl copy 的 F14 測試，否則把那半邊補進本票或改 AC 措辭。

### 10. AC-16 的 closed-list 與塊 C 覆蓋範圍不齊（信心中）
依據：票 41 行 AC-16 列「C2–C4, C6–C7, C9–C11」，未列 C12；但塊 C 的 row C9（票 219 行）處理「C12, this ticket's part」，row C12（票 222 行）處理 matrix C7（OQ-020）。matrix AC-16 index（traceability 580 行）＝C1–C12。
後果：C12 在塊 C 有做、卻不在 AC-16 的 closed-list；屬帳目不齊，低嚴重度。
定讞觀察：把 AC-16 的 closed-list 與塊 C 實際覆蓋對齊。

### 11. A13 的「git repository＋未追蹤題目」案例，git 性其實無關且未驗（信心中）
依據：A13 邊界（票 92 行）。但 `redirectsFor`→`generateRedirects`（`scripts/generate-redirects.ts` 385–413 行）full mode 讀**工作樹**、不讀 git index（index 只有 `--staged` 用），故未追蹤檔本就會被納入，與 git 狀態無關。票 388 行也自承此案例沒用原型跑過。
後果：此 row 想證「fork:init 用工作樹（含未追蹤）」沒錯，但「做成 git repo 且題目未追蹤」這個設定對輸出無影響，測不出額外東西，且未驗。
定讞觀察：實跑該案例，確認斷言確實依賴工作樹內容而非 git。

---

## 站得住的確認（已逐一查證）

- **塊 C「Red now」（a6307b5 時 D1–D14 fail、G1–G4 pass）**：以實檔核對 D1（README 238 節無單行同時含 fork:init 與 --primary-locale）、D2（`沒有工具代勞` 在 README 246、253 行，故現 fail）、D3（248 行只說「兩個語系的首頁」，無「主語系首頁」）、D4（248 行命中 `兩個語系的首頁`）、D6/D8/D9（表列與 fork 段現無 --primary-locale）、G2（249 行同句含 upstream 與 UP-E04，現 pass）、G3（兩份 README 皆無 UP-E06，現 pass）皆與票一致。成立。
- **既有測試 6 紅**：`tests/unit/scripts/fork-init.test.ts` 的 `A7_CASES` 之 `['file does not exist', null]`（1850 行）在 P=zh-TW 下對 `platform/en/index.md` 轉紅（D9 下 en 翻譯缺頁應跳過→exit 0，而該迴圈斷言 exit 1，1880 行），對 `platform/zh-TW/index.md` 則仍紅（主語系缺頁）維持綠；「only one home page is broken」（1888 行，刪 en、斷言 exit 1）會變 exit 0 轉紅；U114×2、U145、U152（4956–4992 行）。合計 6，且 T56「missing platform/zh-TW/index.md」（4457 行，P=zh-TW）維持不變——與票 243–255 行完全一致。成立。
- **`.fork-init-tmp` 資料夾擋寫**：`writeAnchorFile`（`scripts/fork-init.ts` 633–665 行）對殘留 tmp 先 `lstatSync` 再 `unlinkSync`；放資料夾會讓 `unlinkSync` 丟錯並上拋成 `AnchorWriteError`→treeError，不靠權限、root 也成立。成立。
- **snapshotTree vs NW**：現有 `snapshotTree`（56–88 行）只走 `isFile()`、不含資料夾與連結；票 70 行自行引入 `treeState`（`lstat`、含空資料夾與連結）並說明差異，正確。成立。
- **參數列順序與錯誤文字**：F2 canonical（traceability 236 行）與票 A3 完全一致；F3/F4/F5 的順序（rebrand 衝突早於值檢查、--primary-locale 最後驗）與 `parseForkInitArgs`（305–462 行）結構相容；MA6/MA7 可達。成立。
- **MA21/MA22/MA24/MA32/MA36 可達性**：A14「range.json included in NW」靠 redirectsFor 在 compute 階段 throw（generate-redirects 329/343/397/401 行）、A12「redirectsFor never called」、A13「bytes change only」、A15 靠 `refuseLinkedTarget`（generate-redirects 394–402 行）等皆對得上。成立。
- **C16/PAT1**：`wxl-fork-init/SKILL.md` 34–35 行確為 `1) A`、`2) B`，PAT1 現會各印兩行，與票一致（Q1-gated）。成立。
- **__proto__ 記錄案（B7）**：`parsePrimaryLocale`（`.vitepress/primary-locale.ts` 29 行）用 `hasOwnProperty`，`{"__proto__":{"primaryLocale":"fr"}}`→default；fork:init 自實作的 A10 記錄讀取須比照，B7 邊界可直接抓到讀錯。成立。

備註：我只讀檔、未改檔；無 Bash 工具可用，故 checks 腳本與既有測試的紅/綠是以閱讀原始碼推得，未實跑（第 1 點已把實跑列為定讞觀察）。
