# T-0094 測試計畫的反方檢查（原文）

`harness-challenger`，2026-12-29，唯讀。內容沒有改動，只把本機路徑換成 `<ROOT>`。它讀的是計畫的前一版，當時量測紀錄還沒寫完、也還沒有 TQ8。處置在票的 Comments。

---

T-0094 第 5 階段測試計畫的對抗性審查。工作目錄唯讀，未改任何檔案。我讀了：ticket（`.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md`）、questions（`review/T-0094-questions.md`）、`traceability.md`（指定全部區段）、ADR-0011、以及 scripts/create-challenge.ts、create-translation.ts、challenge-validate.ts、challenge-numbers.ts、challenge-utils.ts、challenge-lint-staged.ts、generate-redirects.ts、challenge-keygen.ts、.vitepress/source-layout.ts、pageList.ts、layout-error.ts、challenge/shortLink.ts、create-wxl/src/git-runner.mjs，與 review/ 下的量測證據（measure-git-answers.md、measure-ask-git.sh、measure-rule-source.sh、prototype-ask-git.mjs、prototype-rule-source.mjs、measure-find-git-win32.mjs）。

檔案路徑一律為絕對路徑時以 worktree 根 `<ROOT>/` 為前綴（下稱 <ROOT>）。

═══════════════════════════════════════
(a) 計畫本身的對抗性檢查
═══════════════════════════════════════

**A1 — 「source files = keygen 的掃描（lstat、不進連結）」與 keygen 實際行為矛盾；keygen 不在 Files 清單**　嚴重度 high｜信心 high
`traceability.md:33` 的 Vocabulary 把 source files 定義成「found by keygen's own scan … over a walk that uses lstat and goes into no link」。但 keygen 真正的掃描 `scanSrcDirectory`（<ROOT>/scripts/challenge-utils.ts:59-106）用的是 `statSync`（會跟隨連結、會走進連結資料夾），而且 `challenge-keygen.ts` 引入它（challenge-keygen.ts:27、316、651）。計畫的 G7 新增 `scanSourceFiles`（lstat、不進連結），只在「無連結的樹」上與 `scanSrcDirectory` 相同（G7 boundary）。結果：git 檢查看到的集合（lstat）≠ keygen 實際打包的集合（statSync、跟隨連結）。ticket Files（ticket 第 22 行）沒有列 `challenge-keygen.ts`，所以 keygen 打包行為不變、持續跟隨連結，與 Vocabulary 的描述不符。TB1 其實已承認「pnpm dev/build 不經 validation 就打包連結檔」這個洞，但 Vocabulary 的措辭（「keygen's own scan」）會誤導讀者以為 git 檢查涵蓋 keygen 打包的全部。
決定性觀察：確認 keygen 是否改用 `scanSourceFiles`（若改，`challenge-keygen.ts` 須入 Files 且「keygen 打包什麼」是行為變更要另外測）；若不改，Vocabulary 須改寫成「一個沿用 keygen 排除規則、但以 lstat/不進連結另行走訪的掃描」，不要宣稱等同 keygen 的掃描。

**A2 — N43「空的或壞掉的 .git → 以上層 repository 規則回答」對「壞掉的 .git 檔案」是錯的**　嚴重度 medium｜信心 high
`traceability.md:454` 的 N43：「a `.git` in the root that is empty or damaged, inside another repository's work tree → that repository's rules count」。但 measure-git-answers.md:7、13 明確量到：空的 `.git` 資料夾或壞掉的 `HEAD` 會往上用上層規則（exit 0）；**壞掉的 `.git` 檔案不會往上找，以 128 結束**，再依「Asking git」f 列特例（traceability.md:157，`fatal: not a git repository: ` + 根目錄 `.git` 是檔案）→ DM（GI2），與上層無關。所以 N43 的「empty or damaged」把行為不同的兩種情況混為一談：對壞掉的檔案，期望「上層規則 count」是錯的。
決定性觀察：N43 應拆開——空 `.git` 資料夾／壞 HEAD 用上層規則；壞掉的 `.git` 檔案一律 DM（即使有上層 repository）。對照 measure-git-answers.md 第 1 節 bad-file 列。

**A3 — P8 把 N41（基本編號）與 N47（D4 的 lstat 守門 + 保留/非保留差別讀取）當「一個行為」，跨三個 seam**　嚴重度 medium｜信心 medium
P8 的紅燈首案（斜體）是「7 最高、foo 拿 8」，完全不會觸發 D4 的 lstat 守門或「保留名 vs 其他名」差別讀取。但 N47 要求：`dist` 宣告是連結／FIFO／資料夾／mode 000／非 YAML／在連結資料夾裡時「left out，不報 has no number」。現況 `collectChallengeNumbers`→`slugsUnder`（challenge-numbers.ts:83-90）用 `d.isDirectory()`（會排除連結資料夾），而 `existsSync(challenge.yaml)` 會跟隨連結；`readChallengeNumber`（同檔 51-61）讀不到時回 undefined，接著 `checkChallengeNumbers` 會報「has no number」——正好違反 N47 的「不報」。要同時滿足 N47（保留名用 lstat 守門、讀不到就整個略過）與「Declarations under other names are read and reported as today」（interpretation 4 / D4），得讓編號對保留名與非保留名走不同讀法，複雜且易錯。P8 boundary 有列「other names are read as today」能抓住過度放寬，但把這麼多不同碼路當「一個行為」與 red-first 的「一 seam 一測」規則相悖，且單一變異測試可能在守門邏輯錯誤時仍通過。
決定性觀察：把 N47 的 lstat 守門行為獨立成自己的紅燈首案，不要與 N41 合併。

**A4 — interpretation 5（連結的保留名資料夾）：validate 的 discover 與 generator 的 name 收集會濾掉連結資料夾**　嚴重度 medium｜信心 medium
interpretation 5 要 `challenge:validate` 與產生器拒絕「`platform/<locale>/challenge/dist` 是連結」。但 validate 的 `discoverChallenges`→`directoryNames`（challenge-validate.ts:356-361）用 `d.isDirectory()`，連結資料夾不算 → 根本不會被 discover → 不會跑 name 檢查。產生器的名稱來源目前是 `collectChallengeNumbers`（濾 isDirectory）∪ `briefSlugs`（濾 isDirectory），同樣濾掉連結資料夾。要拒絕連結的保留名，必須新增一個「含連結資料夾」的名稱收集（ticket Notes 第 43、CR18 有提到產生器要「without that filter」），而且不能改動非保留名的 discover（否則破壞既有行為）。這是易錯的實作點，P4/P5 的 boundary（「a locale's dist folder a link」「the folder itself a link」）有涵蓋，但值得標記為「測試會過但實作易漏」的地雷。
決定性觀察：確認 validate 與 generator 的名稱收集對「保留名但資料夾是 symlink」會命中，且非保留名的行為不變（P4/P5 須各有一個 symlink-folder 斷言）。

**A5 — P1「both walks」：source-layout.ts 其實有三處硬寫保留名，mdFilesBeneath 易漏**　嚴重度 low｜信心 medium
保留名目前硬寫在三處：`source-layout.ts:17`（isExcluded）、`source-layout.ts:63`（mdFilesBeneath 自己的 `item.name === 'node_modules' || item.name === 'dist'`）、`pageList.ts:7`（NEVER_PAGES），外加 create-wxl 的 page predicate 複本。P1 boundary 說「a second reserved name … in both walks」。mdFilesBeneath 只在 B31（locale 資料夾下又有與 locale 同名的項目）才會走到，是很窄的路徑。若實作只把 isExcluded 與 NEVER_PAGES 接到新常數、忘了 mdFilesBeneath，B26 類既有測試仍會過（dist 照樣被排除），而第二個保留名在 mdFilesBeneath 不生效不會被現有測試抓到，除非 P1 明確對 mdFilesBeneath 下斷言。
決定性觀察：P1 要有一個案子讓第二個保留名經過 mdFilesBeneath（即 B31 路徑）而被排除。

**A6 — 計畫宣稱「no command of this ticket deletes or rewrites a file of a range」字面不成立**　嚴重度 low｜信心 high
ticket 第 56 行此句字面為假：`create:challenge`/`create:translation` 會寫 scaffold，且兩者都呼叫 `writeRedirects` 覆寫 `platform/public/_redirects`（create-challenge.ts:433、create-translation.ts:210）。語意上應是「本票新增的名稱規則／git 檢查的拒絕都發生在任何寫入之前」。措辭鬆散，可能讓審查者誤判。

**A7 — AC-4 標註「(closed by T-0097)」語意含混**　嚴重度 low｜信心 medium
ticket 第 31 行：「AC-4: N14–N24, N43, N48 … (closed by T-0097)」。但本票的 G1–G10 明確實作 N14–N24（除 N25）、N43、N48。其他 AC 都標「closed here」，唯 AC-4 標「closed by T-0097」。可解讀為「checkbox 要等 N25（T-0097）才打勾」，但也可能被誤讀成本票不負責 AC-4。建議比照 AC-2/3 的格式寫成「closed here except N25, which T-0097 closes」。

**A8 — P10：publish.test.mjs 打包模組清單變更「Not in the override table」，且 create-wxl 要打包哪些新模組未定**　嚴重度 medium｜信心 medium
P10（ticket 第 84 行）自承 publish.test.mjs 的「packed modules 清單多一行、兩個 import」這個既有測試變更「**Not in the override table**」——依 CLAUDE.md 規格方法論（追溯矩陣為單一真相、override 表列既有測試變更），這是 spec「Overridden contracts」的缺漏。更深的疑點：create-wxl 的 git 處理用的是 `git-runner.mjs`（create-wxl/src/git-runner.mjs），不是新的 `scripts/ask-git.ts`；ticket Notes 第 40 也說 git-runner 只加註解、規則不變。那 create-wxl 打包 create-challenge.ts 的複本時，到底要不要連 `ask-git.ts` 一起打包、還是改用 git-runner？「多兩個 import」是哪兩個（challengeName.ts + ask-git.ts？）未明確。N42 本身只測名稱規則（dist 被拒），但打包清單的變更牽涉 git 模組歸屬，計畫未釐清。
決定性觀察：釐清 create-wxl 的 create:challenge 複本是否呼叫 git 檢查（TB5 說 create-wxl 有較弱保護，暗示會問 git）；若會，用哪支 runner；據此定出要打包的新模組，並把 publish.test.mjs 的變更補進 Overridden contracts。

═══════════════════════════════════════
(b) TQ1–TQ7 與六個解讀
═══════════════════════════════════════

**B1 — TQ3 建議(2)「印 `git ended with exit status <n>`」沒有對應到 GI2 的固定字串，也沒進「Asking git」f 列**　嚴重度 medium｜信心 high
GI2（traceability.md:205）只把 `<<text>>` 內插 git 的 stderr；「Asking git」f 列（:157）說「with git's stderr or the error's code」，都沒有「結束碼不是 0/1 且 stderr 空白時印 `git ended with exit status <n>`」這一條。TQ3 建議(2)要新增此 fallback 文字。計畫 G4 雖標「★ TQ3」，但沒指出這需要**修改凍結的 GI2 字串 / f 列定義**。若委員會只採 TQ3 的碼邏輯而不改 GI2，exit 3 無 stderr 時會印出空的 reason（「git could not say … : ␊Nothing was written.」）。
決定性觀察：委員會採 TQ3 時須同步補 GI2/「Asking git」f 列的 exit-status fallback 文字，並在計畫的 canonical-strings 檢查裡 pin 它。

**B2 — TQ4 建議 A 依賴比對 git 的英文字串 `fatal: invalid gitfile format:`，跨 git 版本脆弱**　嚴重度 low-medium｜信心 medium
TQ4 建議把 `fatal: invalid gitfile format: ` 也判為 damaged（僅量於 git 2.54，measure-git-answers.md）。此判斷與既有 b/c/f 一樣靠比對 git 的精確英文（`LC_ALL=C` 擋了語系，擋不了版本改字）。這本身是已知的脆弱性（spec 多處寫「Measured with git 2.54」），但 N22「empty or damaged」把檔案與資料夾混在一起（見 A2）會放大誤判風險。
決定性觀察：把 DM 判斷集中在一處、以註解標明依賴的 git 版本與字串，並在 N22/f 列明確區分檔案 vs 資料夾。

**B3 — TQ1 的核心前提未實測（沒裝開發工具的 Mac 真實訊息與結束碼）**　嚴重度 medium｜信心 medium
TQ1 自承「推論，沒有實測：真的沒裝過開發工具的 Mac，訊息以 `xcode-select: ` 開頭，結束碼也是 1」（questions.md:9）。建議 A 的條件就是比對 stderr 以 `xcrun: error: ` 或 `xcode-select: ` 開頭。若真實機器的訊息字首或結束碼與推論不同，A 正好在它要幫的機器上失效（實測只用 `DEVELOPER_DIR=/nonexistent` 模擬 xcrun）。
決定性觀察：在真正缺少 Command Line Tools 的 Mac 上實跑，或檢查 libxcselect.dylib/xcode-select 的字串（measure-ask-git.sh F 節已有 `strings` 的起手式，但沒有真機無工具的輸出）。

**B4 — TQ1 建議 A 把 xcrun 情況對應到 a 列 reason「git was not found」，語意不實**　嚴重度 low-medium｜信心 medium
a 列固定 reason 是「git was not found」，但此時 git 確實在 PATH（`/usr/bin/git`），只是背後工具沒裝。老師 `which git` 看得到卻被告知「找不到 git」，易混淆；也與 D5「not checked says what git said」略有張力。可考慮給此情況一個不同的 reason。
決定性觀察：委員會決定 reason 文字時納入此點。

**B5 — TQ6（GI4 的 SD 換行再印）在 G8 的 boundary 沒有明確斷言**　嚴重度 low-medium｜信心 medium
TQ6 要 GI4 的 SD 比照 GI2 先換行再印（否則 SD 緊貼在 git 要老師「不要執行」的指令後面像是 git 說的）。計畫 G8 標「★ TQ6」，但 G8 的 boundary 清單（P97/traceability 的 G8 行）未明列「斷言 GI4 的 SD 自成一行」；G8 要能走到 SD 需經 N32→N22 的「untrusted owner above」案。
決定性觀察：G8 要有一個案子斷言 GI4 失敗文字裡 SD 起始於 relayed git 文字之後的新行。

**B6 — TQ7 的代價敘述一面倒：只列「拆票(B)」的成本，不列「不拆(A)」的成本**　嚴重度 medium｜信心 medium
questions.md:49 只說 B 要「第 6～8 階段與 RP0 各做兩次、後面三票多等一張」。沒提 A 的成本：單一票 47 列、20 個測試組（P1–P10、G1–G10）、兩個差異很大的子系統（名稱規則 vs 問 git），對 red-first「一 seam 一測一最小實作」壓力大、stage-6 審查負擔重、合併風險高，且逼近 hard rule 3「P0 殘存→epic 太大要拆」的邊界（master/sub 記憶也說「一票一個 sub」）。建議「成本是否公允」這題應補列 A 的下行風險再給建議。

**B7 — TQ2/TQ5 會改凍結的「Which git」文字，須維持「三個差別」的敘述正確**　嚴重度 low｜信心 medium
TQ2 建議 A 把「is a file」改成「executable file」（已確認 create-wxl 的 git-runner.mjs:57-58 用 `statSync().isFile()`+`accessSync(X_OK)`，所以 A 讓兩份規則在此點相同）。TQ5 讓 scripts 在非 Windows 也先取精確 `PATH`、再不分大小寫（create-wxl 非 Windows 只讀精確 `env.PATH`，git-runner.mjs:20）。這些都動到「Which git」（traceability.md:144-147）列的「三個差別」。採 A/建議時差別仍是三個；但若改採 TQ2 的 B（照字面保留「is a file」），差別會變四個，註解須同步。計畫照建議(A)走，一致，但要在實作時確保兩支規則的差異註解與這些 TQ 的結果對齊。

**解讀 1–6**：1（app/flag 在連結資料夾下→指名連結、不交 git）、2（宣告有但不存在的 app/flag 不交 git）、5（連結的保留名資料夾也算、照 A4）、6（名稱規則排在 hook「incomplete challenge」之前、只限保留名）——與程式碼一致可行：
- 解讀 6 已核對 `runLintStaged`（challenge-lint-staged.ts:81-87）：現況 `dist` 無 challenge.yaml 會先得「incomplete challenge (missing challenge.yaml)」；要讓保留名先得 NM4，須在每個 slug 迴圈最前面插入名稱規則，且只對保留名短路（`Foo` 無 yaml 仍走今天的「incomplete」）。P7 boundary 有涵蓋，合理。
- 解讀 3（可讀但無 number 的 dist 照報「has no number」）與 D4「reserved 名其他檢查不跑」分屬 per-challenge 與 tree-wide 兩層，不矛盾，但屬委員會該確認的新解讀（P8 標 ★）。

═══════════════════════════════════════
(c) 推論／證據檢查
═══════════════════════════════════════

**C1 — questions 檔引用的證據檔 `measure-T-0094.md` 不存在**　嚴重度 medium｜信心 high
`review/T-0094-questions.md:3`：「證據在 [`measure-T-0094.md`](measure-T-0094.md)，可用 `bash measure-ask-git.sh` 重跑」。但 review/ 下**沒有** `measure-T-0094.md`（我用 Glob 確認）。真正的證據散在 `measure-ask-git.sh`、`measure-git-answers.md`、`measure-rule-source.sh`、`prototype-ask-git.mjs`、`prototype-rule-source.mjs`、`measure-find-git-win32.mjs`。此外 TQ3 的統計「既有測試裡 440 次有 20 次（EPIPE）」（questions.md:23）在 `measure-ask-git.sh` 裡找不到對應量測（F 節只測 100/1000/5000/20000 路徑與 200KB 案），缺可追溯來源。
決定性觀察：把 questions 檔的證據連結改指向實際存在的檔；補上「440/20」統計的量測腳本或移除該數字。

**C2 — 已核實支持 TQ2 的事實主張**：create-wxl 的 git-runner.mjs 確實以 `accessSync(candidate, X_OK)`（:58）＋`statSync().isFile()`（:57）找 git；findPathValue（:19-25）非 Windows 只讀 `env.PATH` 精確名、Windows 不分大小寫。與 TQ2/TQ5 的敘述一致。

**C3 — 已核實 whose-rule / git 答案的量測**：prototype-rule-source.mjs 的分類邏輯與 measure-rule-source.sh 第 1–14 節、measure-git-answers 補量表一致（含相對 core.excludesFile→own、.git 連結→own、linked worktree 用 common git dir 認 info/exclude、`realpathSync.native` 還原大小寫）。prototype-ask-git.mjs 的 b/c/f 分支與 measure 輸出一致（b/c 前綴 `fatal: not a git repository (or any`、f 特例 `fatal: not a git repository: `＋根目錄 `.git` 是檔案）。這些推論站得住腳。

═══════════════════════════════════════
矩陣 47 列的覆蓋核對
═══════════════════════════════════════
逐列對照（N1–N24、N26–N48，不含 N25）每列都至少被一個計畫組涵蓋：
N1(P2) N2(P3) N3(P1,P2) N4(P1,P2) N5(P4) N6(P5) N7(P7) N8(P7) N9(P6) N10(P6) N11(P1) N12(明示「Not by a unit test」+stage8) N13(P9 unit+stage8) N14(G5,G10) N15(G5) N16(G4,G5,連 whose-rule G3) N17(G5) N18(G4,G5) N19(G5) N20(G5) N21(G3,G4,G5) N22(G4,G5) N23(G2,G10) N24(G5) N26(G6) N27(G8) N28(G8) N29(G8) N30(G7,G8) N31(G8，屬 N27–N32) N32(G8) N33(G9) N34(G9) N35(G9) N36(G6) N37(G6) N38(G7,G8) N39(G7,G8) N40(P5) N41(P8) N42(P10) N43(G4,G5) N44(G7,G8) N45(G8，屬 N44–N46) N46(G8) N47(P8) N48(G3,G10)。

**找到覆蓋成立、未見問題的列（含子句）**：N1、N3、N4、N7、N8、N9、N10、N11、N12、N13、N15、N17、N18、N19、N20、N26、N28、N29、N30、N31、N33、N34、N35、N36、N37、N39、N42、N44、N45、N46 的各子句都在對應組的 boundary 內找到對應（例如 N46 的四種截斷數在 G8「the four counts of N46」、N17 的單檔在 G5「one file only」、N18 的 `!` 在 G4「taken back by !」、N36 的「今天各種拒絕＋被忽略目標、git 不啟動」在 G6）。

**覆蓋有疑慮的列（見上）**：N41/N47（A3）、N43（A2）、N5（A4 連結發現）、N6/N40（A4 名稱收集濾連結）、N22（A2/B2 檔案 vs 資料夾、B1 exit-status 文字）、N32（B5 GI4 的 SD 換行）。

補充（流程面、信心 medium-low）：TQ1–TQ7 有五項動到已凍結的 spec 表面（「Asking git」d/f 列、「Which git」、GI2、GI4），屬第 3 階段兩輪審查之後再加的規範內容；traceability.md:44 也記錄第五、七次會議已多次在審查後加改 N 列。依 CLAUDE.md 守則 2/4（新增規範先自審、凍結標尺），這類審查後累積的規範內容是流程風險，建議委員會定案後對受影響的 canonical strings 做一次自審再進實作。
