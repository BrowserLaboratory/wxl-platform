# Code review: T-0081 (stage 6)

Review surface: committed layer, base and merge-base `f44a364cb1e9a53c33564c85995765f978647716`, HEAD
`128bfaf520b945fae5cbd916053962119acdd7fb`, branch `tickets/T-0081/upgrade-moves-legacy-range`. The change is split
into three captured diffs by file group: source (`create-wxl/src`), tests (`create-wxl/test`) and docs and records
(GLOSSARY.md, README.md, README.en.md, traceability.md revision 2.9). The ticket file is excluded (it is the record,
not reviewed code).
Reviewers: `harness-reviewer` (Opus 5.5, high effort), read-only, tools limited to Read, Glob and Grep (no shell:
nothing was executed, so claims about test results are derived from reading, with the confidence each finding
states). Each axis was split by scope because of the size of the diff: Standards by file group (G1 source, G2 tests,
G3 docs and records), Spec by requirement area (A, B, C, D). Findings are verbatim (in Traditional Chinese, as the
reviewers wrote them); they are not merged or re-ranked across axes. Dispositions are in
`code-review-T-0081-disposition.md` and the ticket's "Stage 6 review" section.

## Counts

| Axis | Group | Findings | High | Medium | Low |
|---|---|---|---|---|---|
| Standards | G1 | 23 | 0 | 1 | 22 |
| Standards | G2 | 22 | 0 | 1 | 21 |
| Standards | G3 | 26 | 0 | 7 | 19 |
| Spec | A | 11 | 0 | 0 | 11 |
| Spec | B | 13 | 0 | 3 | 10 |
| Spec | C | 9 | 0 | 1 | 8 |
| Spec | D | 12 | 0 | 0 | 12 |
| **Standards total** | | **71** | **0** | **9** | **62** |
| **Spec total** | | **45** | **0** | **4** | **41** |

Worst issue per axis. Standards, G3-02: the README's pointer for a range already at the target version sends a
new-layout range to the manual steps whose step 7 writes `"primaryLocale": "en"`, which would change its root
locale (the result D105 avoids). Spec, B-04: on macOS a tracked page stored on disk with an NFD name is read by the
8a walk as untracked and stops the run with `alias`, although AC-47 says an NFD name causes no stop.

Total: 116. Medium in Standards: G1-SMELL-01, G2-01, G3-01, G3-02, G3-10, G3-15, G3-16, G3-17, G3-18. Medium in Spec: B-01, B-02, B-04, C-6.

Scope notes and coverage statements are the reviewers' own and sit under each group below.

## Standards

### Standards · G1 (23 findings: 0 high, 1 medium, 22 low)

Group: source, `create-wxl/src`

Coverage: 審查軸：Standards，群組 G1，範圍只限 create-wxl/src 的 7 個檔案（layout-move-range.mjs 新增；upgrade.mjs、merge-plan.mjs、merge-apply.mjs、upgrade-report.mjs、messages.mjs、layout-move.mjs 修改）。依據是 parent 提供的已 commit diff（/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0081-src.diff，base f44a364、HEAD 128bfaf），周邊程式碼則在 worktree /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081 的 HEAD 上閱讀。parent 說明 worktree 是乾淨的，我沒有另外驗證 git status，也沒有執行任何測試（這次可用的工具只有 Read、Glob、Grep，沒有 shell）。

對照的標準：AGENTS.md、docs/agents/language.md、docs/agents/workflow.md、GLOSSARY.md、docs/adr/0007–0009，以及 smell-baseline.md。create-wxl 沒有 linter 或 formatter 設定，所以沒有因行長等格式問題回報。CONTRIBUTE.md 沒有程式碼風格規範。

逐字核對過的項目，沒有發現問題：messages.mjs 的 UP-E14 開頭、三種 side word、10 個 token 句子、base remedy、UP-A16（中英兩版），以及 upgrade-report.mjs 的 R4 crossing／redirects 行、R6 的 count／move／declare／strip／primary-locale 行，都和 traceability.md:1556-1580 的 canonical sentences 一致。zh-TW 的 UP-A* 用 ASCII 冒號，UP-E14 用全形冒號，也都符合規格；zh-TW 用語符合台灣慣例與 GLOSSARY（搬家、題目宣告、原廠靶場、語系資料夾）。

G1-12 與 G1-13 是讀碼時順帶看到、屬於 Spec 軸的觀察，已標成跨軸，信心中低，交由 parent 和使用者決定要不要轉給 Spec 軸處理。test diff 與 docs diff（GLOSSARY、README、traceability）不在 G1 範圍內，沒有審查。

#### G1-01 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:39`
- Requirement: AGENTS.md「Language」：所有中文輸出一律用台灣繁體中文；docs/agents/language.md「Traditional Chinese means Taiwan usage」
- Summary: D139 遇到非一般檔案時，用寫死的英文字串 'not a regular file' 當 UP-E11 的 detail。zh-TW 執行時這段英文會原封不動嵌進中文訊息。
- Evidence: `if (!stat.isFile()) throw new PlanningError(path, 'not a regular file')`；zh-TW 的 UP-E11 是 `UP-E11：規劃合併時在 ${jsonValue(path)} 失敗：` + jsonValue(detail)（messages.mjs:526-527），實際印出 `UP-E11：規劃合併時在 "platform/guide/a.md" 失敗："not a regular file"`（ticket wave 9 第 15 列的 mutation 輸出可佐證）。其他 PlanningError 的 detail 都是作業系統的 err.message，只有這一句是本專案自己寫的文字。
- Impact: zh-TW 使用者會看到一段由本專案撰寫、卻沒有翻譯的英文，和「中文輸出一律台灣繁中」的規則不一致。不影響行為。
- Suggested fix: 改傳語言中立的 reason 代碼，例如 `{ reason: 'not-regular-file' }`，由 messages.mjs 依語言產生 detail；或在兩張表各補一句 UP-E11 的 detail 文字。

#### G1-02 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/messages.mjs:6-8`
- Requirement: traceability.md「Overridden contracts › Area U」（:1790-1793）：Codes 清單要擴充為含 UP-E14、UP-A16 的完整清單；AGENTS.md：詞彙、契約與描述它的文件同一次變更更新
- Summary: messages.mjs 檔頭描述兩張表涵蓋哪些 UP-* 代碼的註解沒更新，仍寫 UP-E01-E13、UP-A1-A15，漏了這次新增的 UP-E14 與 UP-A16。
- Evidence: 第 6-8 行：`Every UP-* text (0006's upgrade path: UP-E01-E13, UP-I01, UP-A1-A15) likewise begins with its code`。同一個 diff 已把 UP-A1 上方的註解改成「UP-A1-UP-A16」（:302），檔頭卻沒改。
- Impact: 維護者依檔頭判斷代碼範圍時會漏掉兩個代碼，契約描述也和程式碼不一致。
- Suggested fix: 改成 `UP-E01-E14, UP-I01, UP-A1-A16`（或乾脆不列範圍，只指向 upgrade-messages.test.mjs）。

#### G1-03 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade-report.mjs:1-7, 55-58`
- Requirement: traceability.md「Report, amended」（:1590-1597）與「Overridden contracts › Area U」（:1790：report R6、R4 的 crossing 行）
- Summary: report 模組的檔頭與 buildR4Lines 的說明還是舊契約：檔頭寫只印 R1-R5、R4「three conditional bullets」，沒提到 R6、R4 的 crossing 行和 redirects 行。buildR4Lines 的說明補了 crossing 行，但仍寫「three conditional bullets」，也沒寫 redirects 行（D120、U138）。
- Evidence: 第 1 行 `prints R1-R5, one per line`；第 4 行 `is a fixed body of next-steps advice plus three conditional bullets`；第 55-58 行 `plus three conditional bullets (...) T-0081 (U103): ... also gets the crossing line`。實際上第 90-92 行新增了 `if (crossing)` 的 redirects 行，第 171 行新增了 R6。
- Impact: 文件和實作不一致，之後修改 R4/R6 時容易被誤導。
- Suggested fix: 檔頭改成 R1-R6，R4 的條件項改為列出全部五項（D16、crossing、pnpm install、redirects、v* tag）。

#### G1-04 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-apply.mjs:62-67, 102-110`
- Requirement: traceability.md U-§4 step 9 與「range.json after the plan, amended」（:1477, :1599-1603）；契約說明要和函式簽章一致
- Summary: applyMerge 的 JSDoc 仍是 `applyMerge({ deps, guard, rangeRoot, ops, upstream })`，沒寫新參數 moveOps、appendPrimaryLocale，也沒寫回傳值多了 `primaryLocaleWritten`。writeRangeJson 的說明寫回傳 `{ ok: true }`，實際上可能回傳 `{ ok: true, primaryLocaleWritten: true }`。
- Evidence: 第 102 行 `/** applyMerge({ deps, guard, rangeRoot, ops, upstream }) -> { ok: true } on success`；第 111 行簽章是 `({ deps, guard, rangeRoot, ops, moveOps = [], appendPrimaryLocale = false, upstream })`；第 99 行 `return appended ? { ok: true, primaryLocaleWritten: true } : { ok: true }`；第 66 行 `Returns { ok: true }, or ...`。
- Impact: 呼叫端（upgrade.mjs:647、:711）依賴的欄位沒有文件記載。
- Suggested fix: 兩段 JSDoc 補上 moveOps、appendPrimaryLocale 的語意（D94 合併規則、D105 條件）與 primaryLocaleWritten 回傳欄位。

#### G1-05 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:11-14`
- Requirement: 契約說明要和函式簽章一致（同檔其他 JSDoc 都列完整參數）
- Summary: planRangeMove 的 JSDoc 簽章少了 realRangeRoot、baseDir、targetDir 三個參數；回傳值也沒寫非舊版面時的 `{ legacy: false, ops: [], mismatches: [] }`。
- Evidence: 第 11 行 `planRangeMove({ deps, guard, rangeRoot, tracked, submodulePaths })`；第 14 行實際簽章 `({ deps, guard, rangeRoot, realRangeRoot, baseDir, targetDir, tracked, submodulePaths })`。
- Impact: 文件不完整：baseDir、targetDir 是 RC3 P-4 摺疊比對（B′、T）的必要輸入，沒寫就看不出這個相依。
- Suggested fix: 補上三個參數與用途（P-9 的 realpath、P-4 的 B′/T），並列出三種回傳形狀。

#### G1-06 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:1-5`
- Requirement: traceability.md U-§4「Step order, amended」（:1470-1478）
- Summary: upgrade.mjs 檔頭仍寫「Step 7 ends by building both pristine ranges ... step 8 plans the merge」，沒反映 step 7 的結尾現在是 7a/7b、step 8 先跑 8a（搬家規劃與 RC1-RC6）。
- Evidence: 第 2-5 行 `Step 7 ends by building both pristine ranges (base, then target); step 8 plans the merge (merge-plan.mjs)`；實際 step 7 的結尾在第 510-569 行（7a/7b），8a 在第 578-603 行。389-392 行的步驟內註解有提到 7a/7b，檔頭沒改。
- Impact: 檔頭的步驟概述和實作不一致。
- Suggested fix: 檔頭補一句：step 7 結尾是 7a（target 版面檢查）與 7b（B→B′），step 8 先跑 8a（layout-move-range.mjs）。

#### G1-07 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-apply.mjs:13-14`
- Requirement: traceability.md D105（:164，range.json 的 primaryLocale）、D94（:153）、U-§4 step 9（:1477）：引用的決策編號要對得上內容
- Summary: 檔頭把「刪除清單含每個 move op 的 from；寫入清單含 move/declare 的 to 與 strip 的 path」標成 D105。但 D105 講的是 crossing run 才補 `primaryLocale: "en"`，刪除／寫入的組成出自 U-§4 step 9 與 D94。
- Evidence: `T-0081 (D105): deletions include every move op's from; writes include every move and declare op's to and every strip op's path; then range.json.`；D105 原文：`primaryLocale: "en" is appended only in a crossing run (B in the legacy layout) in which the teacher's range is moved`。
- Impact: 追溯錯誤：照編號去查的人找不到對應規則。這個專案很依賴決策編號，影響追溯鏈。
- Suggested fix: 改成 `T-0081 (U-§4 step 9, D94)`，D105 只留在 range.json 那段。

#### G1-08 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-apply.mjs:56`
- Requirement: traceability.md「range.json after the plan, amended」（:1601-1603）：append primaryLocale 時「defined as an own property, as buildRangeJson does for __proto__」；同檔 R-6 註解（:46-47）的慣例
- Summary: 規格要求用 buildRangeJson 對 __proto__ 的方式（defineProperty）把 primaryLocale 定義成 own property，實作卻用一般賦值 `next.primaryLocale = 'en'`，和同一個函式上面幾行的 defineProperty 慣例不一致。
- Evidence: 第 48-55 行對每個 key 都用 `Object.defineProperty(next, key, {...})`；第 56 行是 `if (appendPrimaryLocale) next.primaryLocale = 'en'`。
- Impact: `primaryLocale` 不是 `__proto__`，Object.prototype 也沒有這個名稱的 setter，所以結果相同，行為沒有差異。只是和規格的字面要求、同函式的慣例不一致。
- Suggested fix: 改用同一個 defineProperty 寫法，或在註解說明 primaryLocale 不需要特別處理的原因，讓規格和程式碼對得上。

#### G1-09 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:389-391, 510`
- Requirement: AGENTS.md：命名前先讀 GLOSSARY.md；GLOSSARY.md:440「legacy layout（舊版面）」
- Summary: 程式註解混用「old layout」與 GLOSSARY 的正式詞「legacy layout」（其他地方的註解與變數名稱用 legacy，例如 isLegacyPage、baseMove.legacy）。
- Evidence: 第 389 行 `7a (a target still in the old layout is UP-E14 ...)`；第 510 行 `a target still in the old layout stops the run`；第 708 行則寫 `B was in the legacy layout`。另外，對外的 `target-layout` 英文句（messages.mjs 的 UP_E14_SENTENCE）也用 `old layout`，不過那句是 traceability.md:1572 規定的 canonical 文字，不算實作問題，只順帶列出 spec 與 GLOSSARY 英文詞之間的落差。
- Impact: 同一個概念有兩種英文稱呼，讀者可能以為是兩件事。影響小。
- Suggested fix: 註解統一用 legacy layout。canonical 句子要不要改由使用者決定，因為那是 spec 的範圍。

#### G1-10 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/messages.mjs:210-218`
- Requirement: 註解要描述它所附的程式碼
- Summary: UP_E14_SIDE_WORD 上方的 JSDoc 寫「the side word and the token's sentence per language」，但它只附在 side word 這張表上；token 句子表 UP_E14_SENTENCE 在第 228 行，中間隔著 inPath、briefSlug、legacyName 與 UP_E14_BASE_REMEDY。說明「A side or token missing from a table renders as ''」講的其實是 upE14() 的行為（:259-264）。
- Evidence: 第 210-211 行的 doc，第 212 行 `const UP_E14_SIDE_WORD = {`，第 228 行 `const UP_E14_SENTENCE = {`。
- Impact: 註解放錯位置，降低可讀性。
- Suggested fix: 把「missing → ''」的說明移到 upE14() 上方，兩張表各寫一句自己的說明。

#### G1-11 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:546-568`
- Requirement: 既有慣例：run-shared.mjs:179-194 applyPristine「decision 6: a signal mid-step-9 stops before the next P-rule's write」；merge-apply.mjs 每次操作後都檢查 guard；0006「Signals」：after a signal no new file-system operation starts
- Summary: 7b 在 B 的暫存資料夾裡逐一 unlink 與 writeFile，迴圈內不檢查 guard，全部做完才在第 568 行 `guard.throwIfRaised()`。同一個程式庫裡其他寫入迴圈（extractEntries 的 shouldStop、applyPristine、applyMerge）都在每次操作之間檢查。
- Evidence: 第 547-561 行兩個 for 迴圈沒有呼叫 guard；第 568 行才 `guard.throwIfRaised()`。traceability 的 step 7 只寫「guard.throwIfRaised() after 7b」，所以照 spec 字面不算違反，但和 0006 的訊號慣例不一致。
- Impact: 收到訊號後還會繼續在暫存資料夾做若干檔案操作。影響只限 B 的暫存資料夾（隨後會被移除），不碰老師的靶場，所以影響低。
- Suggested fix: 每次 unlink／writeFile 之後加 `guard.throwIfRaised()`，和 applyPristine 一致；或在註解說明 7b 刻意只在結尾檢查。

#### G1-12 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:165-169, 191-207`
- Requirement: （跨軸觀察，屬 Spec 軸）traceability.md RC5（:1525）：`exists by lstat (any kind), or is tracked, or a parent inside the range exists and is not a directory`
- Summary: RC5 的實作（destinationBlocked）只有 lstat 存在與父層不是資料夾兩個子句，少了「or is tracked」；第 165-166 行的註解同樣漏掉這一條。
- Evidence: `// RC5: the destination exists by lstat (any kind), or a parent inside the range exists and is not a directory`；destinationBlocked 沒有查 tracked。rangeChecks 拿到了 tracked，但只用在 foldedGroups。
- Impact: 一個 tracked、但磁碟上已不存在的 `to` 不會得到 target-exists。不過 0006 step 4 的乾淨工作樹檢查應該會先擋下（tracked 但被刪除會是 UP-E03），實務上大概碰不到，是縱深防禦的缺口。信心中等：我沒有實際跑過這個情境。
- Suggested fix: 在 RC5 加上 `trackedSet.has(op.to)` 子句並更新註解，或在 spec／註解寫明這個子句由 step 4 保證、刻意不實作。

#### G1-13 · low · confidence low

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:30-41`
- Requirement: （跨軸觀察，屬 Spec 軸）D139（traceability.md:198, :1498-1502）：`A page path that is a symbolic link, or has one as a parent inside the range, is not read and fails symlink`
- Summary: 讀取迴圈只對頁面本身做 lstat 判斷 isSymbolicLink。如果父層（例如 platform/guide）是符號連結，lstat 會穿過父層連結回報一般檔案，接著 readFile 會讀到連結指向的內容；RC1（hasSymlinkInPath）要到 planLayoutMove 之後才會標記 symlink。
- Evidence: 第 32 行 `const stat = await at(path, () => deps.fs.lstat(full))`，第 35 行只有 `if (stat.isSymbolicLink())`，沒有呼叫 `hasSymlinkInPath`；讀取在第 40 行。
- Impact: 父層連結的情況下，頁面會在 D139 不允許的時機被讀取（可能讀到靶場外的檔案），但結果仍會因為 RC1 而停下，不會寫入。git 對 tracked 路徑的父層換成連結通常會在 step 4 報成變更（UP-E03），所以多半碰不到。信心低：我沒有驗證 step 4 對這種 typechange 的實際行為。
- Suggested fix: 讀取前先跑 `hasSymlinkInPath(deps.fs, rangeRoot, path)`，命中就記 symlink 並跳過讀取，與 D139 字面一致。

#### G1-SMELL-01 · medium · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-apply.mjs:114,128-130; merge-plan.mjs:404-407; layout-move-range.mjs:143,162,180; upgrade.mjs:538-544; upgrade-report.mjs:107-114`
- Requirement: Smell baseline：Repeated Switches／Shotgun Surgery（判斷性質）
- Summary: 「move op 寫入哪個路徑、刪除哪個路徑」這個概念在五個檔案裡各自用 `op.kind === 'strip' ? op.path : op.to`、`op.kind === 'move' || op.kind === 'declare'` 判斷，至少重複七次。
- Evidence: 例：merge-apply.mjs:114 `moveOps.filter((op) => op.kind === 'move' || op.kind === 'declare').map((op) => op.to)`；merge-plan.mjs:405-406 `if (op.kind === 'move' || op.kind === 'declare') movedContent.set(op.to, ...) else if (op.kind === 'strip') movedContent.set(op.path, ...)`；layout-move-range.mjs:143 `op.kind === 'strip' ? [op.path] : [op.from, op.to]`；upgrade.mjs:541 `path: op.kind === 'strip' ? op.path : op.to`。
- Impact: 以後新增一種 op kind，或改 strip 的欄位名稱，要同步修改五個檔案，漏改一處就會造成 B′ 與範圍兩側的套用不一致。
- Suggested fix: 在 layout-move.mjs 匯出 `writtenPath(op)`、`deletedPath(op)` 之類的小函式，各處共用。

#### G1-SMELL-02 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:174-189, 209-218; merge-plan.mjs:214-222, 400, 420-426`
- Requirement: Smell baseline：Duplicated Code（判斷性質）
- Summary: (1) existsByLstat 和 merge-plan.mjs 的 existsOnDisk 幾乎一樣（ENOENT／ENOTDIR 視為不存在）；(2) foldedGroups 重寫了 planMerge 的 P-4 分組邏輯（`path.normalize('NFC').toLowerCase()`），還用了同一個名稱；(3) baseDir、targetDir 被 listFilesRecursive 走了兩次（layout-move-range.mjs:177-178 一次，planMerge:400 又一次）。
- Evidence: layout-move-range.mjs:211-217 `await deps.fs.lstat(full); return true ... if (err?.code === 'ENOENT' || err?.code === 'ENOTDIR') return false`，對照 merge-plan.mjs:214-221；layout-move-range.mjs:184 `const key = path.normalize('NFC').toLowerCase()`，對照 merge-plan.mjs:423。
- Impact: P-4 的摺疊規則日後若調整（例如改用 Unicode case folding），兩處容易不同步，RC3 和 P-4 的判定就會分歧；重複走訪會增加 I/O。
- Suggested fix: 把 fold key 與分組抽成 merge-plan.mjs 的共用函式；把 base／target 清單算一次後傳給兩邊。

#### G1-SMELL-03 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:122,545; upgrade-report.mjs:41,109; merge-apply.mjs:122,144`
- Requirement: Smell baseline：Duplicated Code（判斷性質）
- Summary: UTF-16 字串比較器在這次 diff 裡被重新定義或內嵌了多次，寫法還不一樣（有的會回傳 0，有的不會）。
- Evidence: upgrade.mjs:122 `const utf16 = (a, b) => (a < b ? -1 : a > b ? 1 : 0)`；upgrade-report.mjs:41 `const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0)`；upgrade-report.mjs:109 內嵌 `first(a) < first(b) ? -1 : ...`；upgrade.mjs:545 內嵌；merge-apply.mjs:122、144 `(a < b ? -1 : 1)`。
- Impact: 規格多處要求「UTF-16 順序」，散落的實作讓人難以一眼確認每處都一致。目前行為正確。
- Suggested fix: 在 text.mjs 匯出一個 `compareUtf16`，各處共用。

#### G1-SMELL-04 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:533-569`
- Requirement: Smell baseline：Duplicated Code／Divergent Change（判斷性質）
- Summary: 7b 在 runUpgradeBody 裡內嵌一套小型的 move op 套用（排序後刪除 from、再依路徑寫入、自己決定 mode），和 merge-apply.mjs 對 moveOps 的處理平行存在。協調用的 upgrade.mjs 因此多了檔案系統操作的細節。同一段裡錯誤標記的寫法也不一致：unlink 用 `.catch((err) => { throw tagReportPath(err, full) })`，寫入用 try/catch。
- Evidence: 第 538-545 行自行組 fromPaths 與 writes；第 549-551 行 `.catch(...)`；第 555-560 行 try/catch。
- Impact: runUpgradeBody 原本就很長，再加上套用細節後更難讀；B′ 與範圍兩側的套用規則（mode、順序）分在兩處，日後容易出現差異。
- Suggested fix: 把 7b 的套用抽成一個函式（例如 layout-move-range.mjs 或新模組的 `applyMoveInDir`），錯誤標記統一用 try/catch。

#### G1-SMELL-05 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:51; messages.mjs:218; merge-apply.mjs:43 vs 68`
- Requirement: Smell baseline：Mysterious Name（判斷性質）
- Summary: (1) `at(path, fn)` 的作用是把錯誤轉成 PlanningError，名稱看不出來，還容易和 Array.prototype.at 混淆；(2) `inPath` 的意思是「用 jsonValue 跳脫但去掉引號、嵌進路徑裡」，名稱不直觀；(3) `appendPrimaryLocale` 在 writeRangeJson（:68，意思是「可以補」）和 buildRangeJson（:43，意思是「確定要補」，呼叫端傳的是 `appended`）語意不同，名稱卻相同。
- Evidence: `async function at(path, fn) { try { return await fn() } catch (err) { ... throw new PlanningError(path, ...) } }`；`const inPath = (value) => jsonValue(value).slice(1, -1)`；merge-apply.mjs:79-80 `appended = appendPrimaryLocale && !hasOwn(...)`，接著 `buildRangeJson(current, upstream, appended)`。
- Impact: 降低可讀性；第 (3) 點可能讓人誤以為 buildRangeJson 自己會檢查是否已有這個 key。
- Suggested fix: 改名為 `asPlanningFailure`／`unquotedJsonValue`，buildRangeJson 的參數改叫 `withPrimaryLocale`。

#### G1-SMELL-06 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:647, 709-711; upgrade-report.mjs:105, 117`
- Requirement: Smell baseline：Duplicated Code（同一個領域判斷有兩種寫法）（判斷性質）
- Summary: 「老師的靶場有沒有被搬」這個判斷有兩種寫法：applyMerge 用 `rangeMove.legacy`，report 用 `moveOps.length > 0`。R6 的 primary-locale 行又重複檢查了 `primaryLocaleWritten` 已經隱含的 `crossing && moveOps.length > 0`。
- Evidence: upgrade.mjs:647 `appendPrimaryLocale: baseMove.legacy && rangeMove.legacy`；upgrade-report.mjs:117 `if (crossing && moveOps.length > 0 && primaryLocaleWritten)`。
- Impact: 目前兩種寫法等價（legacy 為 true 時一定有 ops），但這個等價關係是隱含的。日後 planLayoutMove 若可能回傳 legacy 為 true 但 ops 是空的，兩處就會分歧。
- Suggested fix: 在 upgrade.mjs 算一次 `rangeMoved`，傳給 applyMerge 與 buildReport；R6 只看 primaryLocaleWritten。

#### G1-SMELL-07 · low · confidence low

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:692-703`
- Requirement: Smell baseline：Feature Envy（判斷性質）
- Summary: 判斷 UP-A16「是不是新引入的 mismatch」的邏輯寫在協調層 upgrade.mjs，直接取用 layout-move 的 mismatch 紀錄欄位（brief、key、enValue、value），還為此把 deepEqual 從 layout-move.mjs 匯出。
- Evidence: `!baseMove.mismatches.some((b) => b.brief === m.brief && b.key === m.key && deepEqual(b.enValue, m.enValue) && deepEqual(b.value, m.value))`。
- Impact: mismatch 的資料形狀變動時，要同時改 layout-move.mjs 與 upgrade.mjs；這段邏輯也不容易單獨做單元測試。
- Suggested fix: 在 layout-move.mjs 提供 `introducedMismatches(rangeMismatches, baseMismatches)`，upgrade.mjs 只負責轉成 attention 項目。

#### G1-SMELL-08 · low · confidence low

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:14, 139; merge-plan.mjs:399; upgrade.mjs:582-619`
- Requirement: Smell baseline：Data Clumps（判斷性質）
- Summary: `{ deps, guard, rangeRoot, realRangeRoot, baseDir, targetDir, tracked, submodulePaths }` 這組欄位在 planRangeMove → rangeChecks，以及 planMerge 之間反覆整組傳遞，upgrade.mjs 也把它組了兩次。
- Evidence: upgrade.mjs:582-591 與 :606-619 幾乎組了同一組參數；rangeChecks 的簽章再加上 ops。
- Impact: 新增一項共用輸入時，要同步改多個簽章和呼叫點。
- Suggested fix: 組一個 planning context 物件（例如 `{ rangeRoot, realRangeRoot, baseDir, targetDir, tracked, submodulePaths }`）共用。

#### G1-SMELL-09 · low · confidence low

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:526, 543`
- Requirement: Smell baseline 以外的可讀性判斷：運算子優先順序沒有加括號
- Summary: 位元 AND、邏輯 AND 和三元運算混用卻沒有括號，正確與否要靠讀者記住優先順序。mode 還先轉成 0o100755／0o100644，之後再轉回 0o755／0o644，轉了兩次。
- Evidence: 第 526 行 `mode: e.mode & 0o111 ? 0o100755 : 0o100644`；第 543 行 `mode: op.kind === 'move' && op.mode & 0o111 ? 0o755 : 0o644`。
- Impact: 目前行為正確（& 的優先順序高於 && 和 ?:），但不好檢查，修改時容易出錯。
- Suggested fix: 加括號，例如 `(e.mode & 0o111) !== 0 ? ...`；或直接保留原始的權限位元。

#### G1-SMELL-10 · low · confidence low

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-plan.mjs:93,132,158,243; layout-move-range.mjs:9`
- Requirement: Smell baseline：Divergent Change（判斷性質）
- Summary: merge-plan.mjs 把 listFilesRecursive、hasSymlinkInPath、hasNameAlias、isUnderSubmodule 四個原本私有的檢查函式改成 export，加上原本就有的 PlanningError，layout-move-range.mjs 共從它匯入五個名稱。merge-plan.mjs 因此同時是「三方合併規劃」和「P-3／P-8／P-9 檔案系統檢查函式庫」。
- Evidence: layout-move-range.mjs:9 `import { PlanningError, hasNameAlias, hasSymlinkInPath, isUnderSubmodule, listFilesRecursive } from './merge-plan.mjs'`。
- Impact: 日後為了合併規劃修改這些 helper 時，可能沒注意到會影響 RC1-RC3。共用本身符合 spec「P-3's test」「P-8's test」「P-9's test」的意圖，所以只算低度提醒。
- Suggested fix: 考慮把 P-3、P-8、P-9 的檢查函式搬到獨立模組（例如 range-checks.mjs），兩邊都從那裡匯入。

### Standards · G2 (22 findings: 0 high, 1 medium, 21 low)

Group: tests, `create-wxl/test`

Coverage: 審查範圍：只看 STANDARDS 軸，群組 G2。從頭到尾讀完 /private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0081-test.diff（3917 行），涵蓋七個 upgrade-move-*.test.mjs、helpers/move-fixtures.mjs、兩份 selected-excerpts fixture，以及 upgrade-aliases、upgrade-messages、upgrade-report 三處修改。行號都換算到 HEAD 128bfaf 的工作樹檔案，並抽查過幾處（merge:37、stops:142、when:380、stops 的 skipIf 位置、aliases 的標題）。

依據的標準：AGENTS.md、docs/agents/language.md、workflow.md、runtime.md、review.md、GLOSSARY.md（靶場、搬家、語系、說明頁、題目宣告等條目）、ADR-0007／0009、smell-baseline，以及 T-0081 計畫的 Conventions and fixtures（ticket:157-164）、U85 列（ticket:251）和 U69 的契約修改紀錄（ticket:490）。

已核對、沒有發現問題的項目：
- upgrade-aliases 把 platform/ 改成 docs/ 是計畫核准的契約修改（ticket:327、490）。
- upgrade-report 的 31 個代碼計數正確（E01–E14 共 14、I01 共 1、A1–A16 共 16）。
- UP-A16 的 zh-TW 用 ASCII 冒號，和既有的 UP-A13–A15 一致。
- 從 helper 匯入 scripts/fork-init.ts 是既有慣例。
- 測試裡的中文用語都是台灣用法；selected-excerpts fixture 是 v3.1.1 的逐字拷貝，不審它的措辭。
- create-wxl 沒有 prettier／eslint，所以排版和未用變數都列成發現，沒有視為工具已經處理。

沒做的事：
- 沒有跑任何 vitest。G2-01 在 Windows CI 上是否真的失敗沒有實測，信心度是中。
- 沒審 src 和 docs 的 diff（屬 G1 及其他群組）。G2-13 的根源在 spec／src，這裡列出只因為測試把那些字串釘住了。
- 測試對 spec 的對應完整度屬 SPEC 軸，只順帶記下檔頭不實（G2-06、G2-10）。ticket 覆蓋率表和檔案歸屬不符的問題，ticket:896-910 已經記錄，這裡不重複。

SMELL- 開頭的項目都是判斷性質的啟發式意見，優先序低於專案文件寫明的規則。

#### G2-01 · medium · confidence 中（違反約定為高；Windows CI 上是否真的失敗未實測）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-when.test.mjs:375-380`
- Requirement: T-0081 test plan › Conventions and fixtures（ticket:164）：「Symbolic-link, FIFO and mode cases are skipped on win32 … with the reason」
- Summary: 「8a (fix round)」這個案例建立並 commit 一個符號連結 platform/en/link.md，卻沒有 skipIf(process.platform === 'win32')。
- Evidence: `await symlink('nowhere.md', join(fixture.root, 'platform', 'en', 'link.md'))` 外層是一般的 `describe(...)`／`it(...)`，沒有任何 skip；同一批其他連結案例（stops:482、687、690、748、777、873、911）都有 skipIf win32。ticket:155 記錄 CI `fork-init-cross-os` 有 windows-latest 這條 leg。
- Impact: 在 Windows 上，fs.symlink 需要權限，而 git 的 core.symlinks 預設關閉，案例可能拋錯，也可能在 index 存成一般檔案，讓「不讀任何 platform/ 頁面」的斷言測到不同形狀。後果是跨 OS CI 可能紅燈，或者案例變成驗不到它要驗的東西。
- Suggested fix: 改成 `it.skipIf(process.platform === 'win32')(...)`，並比照 upgrade-links 寫上原因（例如 // Needs a symbolic link: skipped on Windows）。

#### G2-02 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:482, 687, 690, 748, 777, 911, 1192`
- Requirement: T-0081 Conventions（ticket:164）：win32 skip 要「with the reason」；既有慣例是 upgrade-aliases.test.mjs:229 的「// Needs a symbolic link: skipped on Windows」
- Summary: 多個 skipIf(win32) 沒有寫明原因。
- Evidence: `describe.skipIf(process.platform === 'win32')('U51: symbolic links', ...)`、U144 (3)/(3b)/(6)/(7)、U52、U154 (c) mkfifo 都只有條件，標題和註解都沒寫原因。對照組：U59 (E6) 在標題寫了「a file name cannot hold 0x1b on win32」，U32 也寫了「skipped on win32 and as root: no per-file modes there」。
- Impact: 在 Windows 報告上看不出為何略過。以後如果有人想讓它在 Windows 上跑，無從判斷略過是刻意的還是遺漏。
- Suggested fix: 每個 skipIf 加一行原因註解，或把原因寫進標題（例如「(needs a symbolic link)」「(mkfifo is POSIX-only)」）。

#### G2-03 · low · confidence 高（違反事實）；中（是否算違規，因為 U85 列要求「verbatim」）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-merge.test.mjs:11, 541-549`
- Requirement: T-0081 Conventions（ticket:162）：「Every expected stderr and stdout line is a literal in the test … none is built by calling `messages.mjs`」；ADR-0007 的理由同源（拿 message 檔比對，錯的句子也會過）
- Summary: U85 的 R3 期望行是呼叫 `en['UP-A2']()` 等 message 表函式組出來的，不是字面量。
- Evidence: `import { en } from '../src/messages.mjs'`；`` `R3: ${en['UP-A2']()} ${jsonValue('m11-binary.bin')}` `` 一路到 `en['UP-A12']()`。計畫的 U85 列（ticket:251）要求「Every assertion of upgrade-merge.test.mjs:95-177 holds verbatim」，因此是照搬 0006 U17 的寫法。
- Impact: 這幾行的文字只是用 message 表自己驗自己：UP-A1–A6、A12 的句子改錯了不會讓 U85 變紅。這和計畫的 Conventions 互相衝突，而計畫沒有寫明 U85 是例外。
- Suggested fix: 在 ticket 註明 U85 是 Conventions 的例外（verbatim 優先）；不然就把這七行改成字面量。

#### G2-04 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-report.test.mjs:146-160, 171`
- Requirement: T-0081 Conventions（ticket:162）：期望行要是字面量，不得由 messages.mjs 組出（計畫 ticket:270 允許 unit 列「call buildReport and the tables directly」）
- Summary: R3 排序測試（U48 unit）的期望行用 `const A16 = en['UP-A16']()` 組字串；「UP-A12 stays last」用 `'R3: ' + en['UP-A12']()`。
- Evidence: `` `R3: ${A16} "platform/zh-TW/challenge/mine/index.md" "\\u001b[31mk"` ``、`expect(r3[r3.length - 1]).toBe('R3: ' + en['UP-A12']())`
- Impact: UP-A16 的文字另有 U105 案例（:137）用字面量釘住，所以影響有限。UP-A12 的文字在本檔沒有獨立的字面量，這一案只驗得到排序，驗不到內容。
- Suggested fix: 改成字面量，或者在註解說明這兩案只驗排序、文字由別的案例負責。

#### G2-05 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:14, 28-49, 1100; upgrade-move-merge.test.mjs:12`
- Requirement: T-0081 Conventions（ticket:162）：期望行由 U-§4 的標準句寫成字面量
- Summary: stops 檔的 `E14()` 與 UP_E11 期望行用 production 的 `jsonValue`（src/text.mjs）替路徑加引號和跳脫；mismatch 檔的 `a16` 則用 `JSON.stringify`，兩檔做法不一致。
- Evidence: `import { jsonValue } from '../src/text.mjs'`；`const E14 = (token, path, to) => `${RANGE_HEAD} (${token}): ${jsonValue(path)}${RANGE_SENTENCES[token](to)}``；`` const UP_E11 = `UP-E11: planning the merge failed at ${jsonValue(PAGE)}: ... ` ``
- Impact: 這裡測的正是 E6 的跳脫契約，期望值卻部分由被測函式算出：jsonValue 的跳脫退化時，用到 E14() 的案例不會發現。只有 U59 (E6) 那一案寫了跳脫後的字面量。
- Suggested fix: 一般路徑改用 `JSON.stringify` 或直接寫字面量，和 mismatch 檔的 a16 一致；jsonValue 只留給它自己的單元測試。

#### G2-06 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-merge.test.mjs:1-2, 192-199`
- Requirement: 檔頭宣稱「Every case asserts HEAD and the index unchanged.」（Criterion 5 計畫 ticket:232 也這樣寫）
- Summary: U32 (2) 沒有檢查 HEAD 與 index，和檔頭的全稱說法不符。
- Evidence: `it("U32 (2): T changes platform/en/guide/a.md ...", async () => { await withModes(NT72, async (fixture, result) => { ... modeOf ... }) })` 只斷言 exitCode、內容和兩個 mode，沒有 `rev-parse HEAD`，也沒有 `diff --cached`；U32 (1) 則有。
- Impact: 檔頭這句話不是真的，讀者會以為所有案例都守住 HEAD 和 index 不變。實際風險低，因為 U32 (1) 有同樣的 fixture。
- Suggested fix: U32 (2) 補上 `expectHeadAndIndex`，或把檔頭改成只描述 Criterion 5 的案例。

#### G2-07 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:142`
- Requirement: 程式碼排版一致性（create-wxl 沒有 prettier/eslint，沒有工具會擋）
- Summary: `expectBaseStop` 裡有一行縮排多了兩格。
- Evidence: `      expect(result.stderr).not.toContain('UP-E09')\n        expect(result.exitCode).toBe(1)\n      await expectNW(...)`
- Impact: 純外觀問題，不影響行為，但會讓人誤以為那行在別的區塊裡。
- Suggested fix: 縮排對齊成 6 格。

#### G2-08 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-merge.test.mjs:37`
- Requirement: 不留無用程式碼（沒有 linter 會擋）
- Summary: `exists` helper 定義了，但整個檔案都沒用到。
- Evidence: `const exists = (path) => lstat(path).then(() => true, () => false)`；在本檔 grep `exists(` 只找到這一行定義。
- Impact: 死碼。而且它把所有錯誤都當成「不存在」，以後有人拿來用會遮住 EACCES 之類的錯誤。
- Suggested fix: 刪掉。

#### G2-09 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-mismatch.test.mjs:14; upgrade-move-stops.test.mjs:26, 35`
- Requirement: workflow.md Stage 2：「name the function, component or test, not a line number. Lines move…」（原文規範的是規格指向程式碼的方向；這裡是反方向，理由相同）
- Summary: 測試註解用行號指向 traceability.md。
- Evidence: `// U-§4 (traceability.md:1446, :1573): one UP-A16 line, typed from the spec.`；`typed from traceability.md U-§4 (1560-1570)`；`typed from traceability.md U-§4 (1566)`。目前 HEAD 的 1446、1562–1573 行內容相符，但這個 diff 本身就改了 traceability.md。
- Impact: traceability.md 下次修訂後，這些行號會悄悄失準，卻還是讀起來像現況。
- Suggested fix: 改用章節和列名稱（例如「U-§4 canonical sentences, UP-A16 row」），不要寫行號。

#### G2-10 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-mismatch.test.mjs:1-2`
- Requirement: 註解要準確描述檔案內容
- Summary: 檔頭只說「a mismatch found in B's own briefs is not reported」，但檔內大半案例（U41、U42、U44、U46、U48）驗的是會被回報的 mismatch。
- Evidence: `// T-0081 criterion 3 (B = LB and T = NT unless stated): a mismatch found in B's own briefs is not reported.`
- Impact: 會讓讀者誤會這個檔案的範圍。
- Suggested fix: 改寫成「criterion 3: which declaration mismatches become UP-A16 lines, and B's own are not reported」。

#### G2-11 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/helpers/move-fixtures.mjs:33, 185; upgrade-move-merge.test.mjs:35, 202; upgrade-move-stops.test.mjs:26, 35, 51, 720, 775, 937; upgrade-move-restore.test.mjs:82`
- Requirement: 註解應描述程式碼本身，不寫開發過程的時序（AGENTS.md 把 ticket 當作證據鏈，程式碼註解不必重複它）
- Summary: 多處註解寫的是 ticket 內部的 wave／fix round／審查編號。
- Evidence: `// Run support (wave 2)`、`// Wave 8: prepare(fixture) adds …`、`// Wave 4: the teacher's own range is moved`、`// Wave 9 helpers (the plan's increment 0).`、`// Fix round (wave 8): …`、`// RV2-16: …`、`// Wave 10: R5's commands …`
- Impact: 合併到 main 之後，「wave 8」「RV2-16」對讀者沒有意義，得回去翻 ticket 才看得懂。
- Suggested fix: 刪掉 wave 字樣，只留下描述行為的部分；需要追溯時引用 U 列編號就好。

#### G2-12 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-merge.test.mjs:51, 101, 250`
- Requirement: GLOSSARY.md「teacher（老師）」；命名要清楚
- Summary: 測試標題寫「the teacher own legacy page」「the teacher own challenge」「teacher-own legacy page」，所有格缺了 's，也和同檔的「teacher's edit」寫法不一致。
- Evidence: `describe('U70: the teacher own legacy page', …)`、`describe('U149: the teacher own challenge, …')`
- Impact: 只是英文措辭問題，影響很小。
- Suggested fix: 改成「the teacher's own …」。

#### G2-13 · low · confidence 中（屬 spec／src 層，G2 只是把它釘住）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-report.test.mjs:26, 82, 116, 132, 302-309; upgrade-move-stops.test.mjs:340, 362-364`
- Requirement: AGENTS.md：「Read GLOSSARY.md before naming anything in … an interface string … update it in the same change that adds or changes a term」；language.md 台灣用語與排版
- Summary: 測試釘住的介面字串用了 GLOSSARY 沒有收錄的新詞「語系資料夾版面」／「locale-folder layout」（GLOSSARY 只有「語系資料夾」和「舊版面」）。zh-TW 開頭「靶場 無法搬到…」在兩個中文詞之間夾了一個半形空白，另外「base 原廠靶場」「target 是舊版面」中英混排。
- Evidence: `'UP-E14：靶場 無法搬到語系資料夾版面（target-exists）：…'`、`'R6: 搬到語系資料夾版面：4 個路徑'`、`'UP-E14：target 無法搬到語系資料夾版面（target-layout）：…'`。traceability.md:1560 定義為 `UP-E14：<side> 無法搬到語系資料夾版面（<token>）：<path>`，所以測試和規格一致。在 GLOSSARY.md grep「語系資料夾版面|locale-folder layout」沒有結果。
- Impact: 使用者在升級報告會看到一個未經詞彙表裁決的新詞，以及「靶場 無法」這種不自然的空白。根源在 spec 和 src（G1），測試只是照抄。
- Suggested fix: 交給使用者裁決：要嘛在 GLOSSARY 的「搬家／舊版面」條目補上「語系資料夾版面」的對應詞，要嘛在 spec 改用既有詞（例如「無法搬家」）；空白要不要留也由 spec 決定，測試再跟著改。

#### SMELL-G2-14 · low · confidence 高（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-merge.test.mjs:471-507; upgrade-move-restore.test.mjs:83-127`
- Requirement: Smell baseline：Duplicated Code
- Summary: U85 的 fixture 建構（ALL_BRANCHES、LB 加上 mine.md 寫入並 commit、addNew 推進 base/targetEntries）在 merge 檔內嵌一份，在 restore 檔又以 `buildU85Fixture` 寫了一份。T72／NT72 也在兩檔各定義一次。
- Evidence: merge:492-507 的 `const range = { ...LB, 'platform/guide/mine.md': '# Mine\n' } … addNew(fixture.targetEntries, NT72)`，和 restore:111-127 的 `buildU85Fixture()` 幾乎逐行相同；`const T72 = …` 分別在 merge:126 和 restore:100。ALL_BRANCHES 原本就在 upgrade-merge、upgrade-report、upgrade-restore 各有一份，這次是第 4、5 份。
- Impact: U85 的 fixture 要改時得兩邊同步改，漏改的話 U120 會在和 U85 不同的 fixture 上驗還原。
- Suggested fix: 把 `buildU85Fixture`、`T72`、`NT72` 移到 helpers/move-fixtures.mjs 匯出（這是新 helper，不算修改既有 helper）。

#### SMELL-G2-15 · low · confidence 高（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-when.test.mjs:69-80`
- Requirement: Smell baseline：Duplicated Code
- Summary: when 檔自訂的 `withRun` 和 helper 匯出的 `withMoveRun` 幾乎完全相同，只少了 `prepare`。
- Evidence: `async function withRun(fixtureOptions, runOptions, check) { const fixture = await buildMoveFixture(fixtureOptions) … await cleanupMoveFixture(fixture, tmpRoot) }`
- Impact: 兩份清理邏輯要分別維護；其他檔用 withMoveRun，這個檔用 withRun，讀者得確認兩者是否等價。
- Suggested fix: 直接改用 `withMoveRun`。

#### SMELL-G2-16 · low · confidence 高（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-merge.test.mjs:27-28, 45-46, 63-64, 80-81, 95-96, 120-121, 137-138, 152-153, 187-188, 245-248`
- Requirement: Smell baseline：Duplicated Code
- Summary: `expectHeadAndIndex` 到第 245 行才定義，之前的十來個案例都內嵌同樣兩行 HEAD／index 斷言。
- Evidence: `expect((await rootVerify(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)` 加上 `expect((await rootVerify(fixture, ['diff', '--cached', '--name-only'])).stdout).toBe('')`，在 helper 定義前重複出現。
- Impact: 同一個不變量有兩種寫法，以後要加強檢查時（例如再比 index 內容）很容易漏改前半段。
- Suggested fix: 把 helper 移到檔案頂端，讓所有案例共用。

#### SMELL-G2-17 · low · confidence 高（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:119, 188, 378, 1009, 1168, 1311; 511, 824, 860, 1296; 106`
- Requirement: Smell baseline：Duplicated Code／Data Clumps
- Summary: 幾種 fixture 片段在 stops 檔重複出現：「沒有結尾 fence 的 s1 說明頁」那行 `.replace(...)` 寫了 6 次；`{ 'platform/zh-TW/challenge/s1/index.md': ZH_S1, ...LB_NO_ZH } = LB` 解構了 4 次；`{ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }` 在定義 `LR`（:106）之前之後都還有幾十處逐字展開。
- Evidence: `LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')` 重複 6 次，其中 5 次還跟著一行 `expect(brief).not.toBe(...)`。
- Impact: fixture 定義分散，改 LB 時要逐處確認。同一個概念（SC2 失敗的說明頁、沒有 zh-TW 的 LB、LR 選項組）沒有名字。
- Suggested fix: 在檔頭定義 `UNFENCED_S1`、`LB_NO_ZH`、`ZH_BRIEF`，所有 `{ range: LB, base: LB, target: NT, rangeJson: … }` 一律改用 `LR`。

#### SMELL-G2-18 · low · confidence 中（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:81-95, 217; upgrade-move-restore.test.mjs:30; upgrade-move-mismatch.test.mjs:28, 129-140`
- Requirement: Smell baseline：Duplicated Code
- Summary: 有幾段小工具重複實作：`isCaseInsensitive` 從 upgrade-aliases 複製過來（註解自己也承認）；`slash` 在 restore 和 stops 各定義一次；mismatch 的 U49 內嵌一份 files 映射，和同檔後面定義的 `toFiles` 相同；`transformed` 套用 ops 的邏輯和 when 檔的 fixtures guard 重複。
- Evidence: `/** Probes the temporary volume … (a copy of upgrade-aliases.test.mjs's probe, which that file does not export)`；`const slash = (p) => String(p).replace(/\\/g, '/')` 出現兩次；mismatch:28 的 `Object.entries(base).map(([path, text]) => ({ path, bytes: Buffer.from(text, 'utf8'), mode: 0o100644 }))` 和 :129 的 `toFiles` 相同。
- Impact: 維護成本上升。大小寫探測的邏輯分兩處存在，以後可能出現兩種判準。
- Suggested fix: 把 `isCaseInsensitive`、`slash`、`toFiles`／`applyOps` 放進 helpers/move-fixtures.mjs（新檔）匯出。

#### SMELL-G2-19 · low · confidence 中（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:48-49, 391, 395; upgrade-move-when.test.mjs:214`
- Requirement: Smell baseline：Mysterious Name
- Summary: `E14(token, path, to)` 的第三個參數叫 `to`，但 orphan-brief／legacy-brief 用它傳 slug 或 name。docstring 只寫「`target-exists` names `to`」。另外 when 檔把字串常數也取名 `E14`，和 stops 檔的函式同名但型別不同。
- Evidence: `E14('orphan-brief', 'platform/zh-TW/challenge/q/index.md', 'q')`、`E14('legacy-brief', 'platform/challenge/x.md', 'x')`；when:214 `const E14 = 'UP-E14: the target cannot …'`
- Impact: 讀的人會以為 'q' 是目的地路徑；跨檔閱讀時，同一個名字指的是不同東西。
- Suggested fix: 參數改名為 `arg`（或 `toOrName`），docstring 列出每個 token 的第三參數意義；when 檔改名為 `TARGET_LAYOUT_LINE`。

#### SMELL-G2-20 · low · confidence 中（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-merge.test.mjs:126, 516; upgrade-move-restore.test.mjs:100, 172; upgrade-move-mismatch.test.mjs:12; upgrade-move-stops.test.mjs:1069; upgrade-move-when.test.mjs:425`
- Requirement: Smell baseline：Mysterious Name／Middle Man
- Summary: 幾個名字只說得出數量或來源列號，說不出意圖：`T72`、`NT72`、`SX`、`FOUR`、`SEVEN`、`six`。merge:516 的 `const ioHelper = { stdoutText: result.stdout }` 只是為了讓照搬的 0006 斷言能跑而包的一層假物件。
- Evidence: `const T72 = '# A\n\nline 1\nline 2\nline 3 (upstream)\n…'`、`const SX = fileURLToPath(...)`、`const FOUR = [E14('alias', …) ×4]`、`const SEVEN = [ …R6 lines ]`、`const six = [CHALLENGE_YAML, …]`、`const ioHelper = { stdoutText: result.stdout }`
- Impact: 要回頭查 U72 或算元素個數才知道用途；ioHelper 讓人誤以為是 makeIo 的物件。
- Suggested fix: 改成描述意圖的名字（`GUIDE_EDITED_BY_UPSTREAM`、`NT_GUIDE_EDITED`、`SELECTED_EXCERPTS_DIR`、`FOLD_COLLISION_LINES`、`U1_R6_LINES`、`WRITTEN_BY_RUN`），ioHelper 直接改用 `result.stdout`。

#### SMELL-G2-21 · low · confidence 中（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/helpers/move-fixtures.mjs:33-49, 156, 167`
- Requirement: Smell baseline（可讀性）；錯誤處理不吞例外
- Summary: helper 的 import 放在檔案中段（第 36–49 行，排在 LB/NT/EN3 匯出之後）。`captureBefore` 和 `expectNW` 讀 range.json 時用 `.catch(() => null)` 吞掉所有錯誤，不只 ENOENT。
- Evidence: `// Run support (wave 2) …` 之後才 `import { vi, expect } from 'vitest'`；`rangeJson: await readFile(join(fixture.root, 'range.json')).catch(() => null)`
- Impact: ESM 雖然會 hoist import，但讀者很難一眼看出依賴。前後都拿到 EACCES 時兩邊都是 null，NW 斷言會假性通過。
- Suggested fix: import 移到檔頭；catch 改成只把 ENOENT 轉成 null，其他錯誤 rethrow（restore 檔的 `gone` 已經這樣寫）。

#### SMELL-G2-22 · low · confidence 低（判斷性質）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:431-463, 482-587, 652, 794`
- Requirement: Smell baseline（可讀性）
- Summary: 案例在檔內的順序和編號不一致：U58 是 (1)、(3)、(2)；U51 是 (4)、(5)、(3)、(2)、(6)、(1)、(4b)。`untracked` helper 在 :794 才定義，卻在 :652 的 U144 closure 裡先用到（執行時沒問題）。
- Evidence: `it('(1) rule platform/en/ …')`、`it('(3) rule platform/en/index.md only in core.excludesFile')`、`it('(2) rule *.yaml …')`；`const untracked = async (fixture, path, text = …)` 位於 U53 之前、U144 之後。
- Impact: 對照計畫列時不好找案例，helper 的定義位置也讓人誤以為有先後依賴。
- Suggested fix: 照編號排序，共用 helper 集中到檔頭。

### Standards · G3 (26 findings: 0 high, 7 medium, 19 low)

Group: docs and records

Coverage: 審查範圍：G3（文件與紀錄），STANDARDS 軸。讀了 /private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0081-docs.diff（GLOSSARY.md、README.md、README.en.md、traceability.md revision 2.9），也在 worktree HEAD 讀了周邊內容：GLOSSARY 設定紀錄、搬家、主語系；README 的升級、設定紀錄、搬到語系資料夾三節；traceability 的 D91/D92/D104–D106/D120、U-§4 step 8、Discovery、RC1–RC6、erratum、Codes、canonical sentences、U63、U135、U137、Revision 2.7–2.9；spec.en.md 的狀態段與 AC-46–AC-50。另外讀了票的全文（test plan、erratum、各 wave 的 Comments、兩則 parent 決定、suite step、coverage 表、stage 5 close），對照 workflow.md 的「Ticket records」與 stage 5/6 gate、language.md、GLOSSARY-FORMAT.md 和 smell-baseline。為了確認 README 的 R4 敘述，讀了 create-wxl/src/upgrade-report.mjs:55-119 的實際條件。src 與 test 的 diff 不在這一組的範圍，沒有審。沒有執行任何測試，只有讀檔與 grep，沒有修改任何檔案。範圍外但順帶看到、未列為 finding 的一點：upgrade-report.mjs:84-85 的 R4 crossing 文字寫「this upgrade moved the range…」，但 crossing 而老師靶場沒有搬家（U2）時也可能印出，建議交給 G1/G2 判斷。G3-15 涉及使用者是否真的同意 draft 3 的 erratum 句子，需要使用者本人裁決。

#### G3-01 · medium · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:220; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:227`
- Requirement: U137：「no sentence contradicts D91–D106 or D120」；D106：「report R4 gains one line in a crossing run whose report R3 holds UP-A12」
- Summary: README 說從舊版面的上游版本升級時「報告的 R4 多兩行」，沒有附條件。但 D106 規定，UP-A12 那一行只在 R3 有 UP-A12 時才出現，所以 README 與 D106 矛盾。
- Evidence: README.md:220「從舊版面的上游版本升級時，報告的 R4 多兩行：出現 UP-A12 是預期的…另外執行 `pnpm redirects:generate`」；README.en.md:227「the report's R4 adds two lines」。實作在 create-wxl/src/upgrade-report.mjs:81 `if (crossing && attention.some((item) => item.code === 'UP-A12'))`，只有 :90 的 redirects 行是每次 crossing 都會印。U103 的測試也釘住（crossing true、UP-A12 false）時不印。wave 11 fix round 修了兩個矛盾，這一個沒有抓到；那份 nine-item checklist 本身也看不出矛盾（ticket:817-818）。
- Impact: 老師在沒有 UP-A12 的 crossing run 只會看到一行 R4，和 README 對不上，可能以為升級漏了步驟。stage 6 的 U137 判定（不得與 D106 矛盾）不成立。
- Suggested fix: 兩種語言都改成：R4 一定多一行 `pnpm redirects:generate`；報告注意項目有 UP-A12 時，再多一行說明 UP-A12 是預期的。

#### G3-02 · medium · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:219, :259, :267; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:226, :268, :276`
- Requirement: U137：不得與 D91–D106 矛盾；D105 對新版面靶場不寫 en 的理由；README 同一節前後一致
- Summary: D92 那一條要已是目標版本的靶場「照下面『搬到語系資料夾』一節自己搬」，但那一節的第 7 步要老師加上 `"primaryLocale": "en"`。已是目標版本、還留著舊版面頁面的典型情況，是新版面的靶場裡留了零星頁面，照做會把根網址從 zh-TW 換成 en。這和同一段第 5 條（主語系維持不變），以及 D105 的理由（「writing en would change its root locale」）相反。另外，那一節開頭把適用對象限定為「不是用 npm create wxl 建立、也沒有用 range:upgrade 升級的靶場」，涵蓋不到這條 pointer 指過去的靶場。
- Evidence: README.md:219「已經是目標版本的靶場…再照下面「搬到語系資料夾」一節自己搬」；README.md:267「在 `range.json` 加上 `"primaryLocale": "en"`…讓英文維持在根網址」；README.md:223「主語系維持不變，沒有記的話就是 `zh-TW`」；README.md:259「不是用 `npm create wxl` 建立、也沒有用 `pnpm range:upgrade` 升級的靶場」。traceability.md:164 D105「that range already builds under the new layout with its recorded value or R17's zh-TW, and writing `en` would change its root locale」。
- Impact: 新版面靶場的老師照 pointer 做完全部 8 步，會在不知情下改掉根語系（D105 刻意避開的結果），也會白做第 1 步「先合併新版」。
- Suggested fix: pointer 改成只要求第 2、3 步（必要時加第 6 步），並註明新版面靶場不必加 `primaryLocale`；或在「搬到語系資料夾」一節開頭說明，已是目標版本的靶場要跳過哪些步驟。

#### G3-03 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:223; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:230`
- Requirement: U137：「a range moved in a run that is not crossing keeps its primary locale (`zh-TW` when none is recorded)… (U9, U151, C-13)」
- Summary: 第 5 條的括號把「不是從舊版面升級卻搬了家」說成只有「新版面的靶場裡還留著舊版面的頁面」。U9 的情況（整個靶場都是舊版面，但 `--from` 指錯、指到新版面的 commit）也屬於這一類，括號把它排除了。
- Evidence: README.md:223「不是從舊版面的上游版本升級、卻搬了家的靶場（新版面的靶場裡還留著舊版面的頁面）」。ticket:177 U9 的 fixture 是「teacher wholly legacy」，`--from <commit>` 的 archive 是 NT，結果沒有記 `primaryLocale`。
- Impact: `--from` 指錯的舊版面老師，搬家後根網址從英文變成繁中，README 的說明卻像在講另一種靶場，老師不容易對上自己的情況。
- Suggested fix: 括號改成舉例（「例如…」），或補上「`--from` 指到新版面的上游版本時也一樣」。

#### G3-04 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:223; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:230`
- Requirement: U137 / U140：只有主語系不是 en 時，只有英文說明頁的題目才需要補主語系的說明頁
- Summary: 「搬進來的英文說明頁同樣要補上那個語系的說明頁」是無條件的說法。靶場已經記下 `primaryLocale: en` 時，英文說明頁就是主語系那一份，不必補。另外，這句說「說明頁要補說明頁」，對象寫錯了，要補的對象是題目。
- Evidence: README.en.md:230「so an English brief the move takes in also needs a brief in that locale」；README.md:223「搬進來的英文說明頁同樣要補上那個語系的說明頁」。第 4 條（README.md:222）有寫「它是別的語系時」這個條件，第 5 條沒有。
- Impact: 已記 en 的新版面靶場老師可能去寫不必要的翻譯。影響小。
- Suggested fix: 加上條件「主語系不是 `en` 時」，主詞改成「那道題目」。

#### G3-05 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:227, :228, :230`
- Requirement: language.md：README.en.md 是 README.md 的英文對應版；D91 / D105：crossing 指 B 是舊版面，與版本或 release 無關
- Summary: 英文版寫「old-layout upstream release」，中文版寫「舊版面的上游版本」，兩邊不同步。而且 crossing 的判斷看的是 B 的內容，B 可以來自 `--from <commit>`（U8），不一定是 release。
- Evidence: README.en.md:228「the upgrade is from an old-layout upstream release」；README.md:221「從舊版面的上游版本升級」。ticket:176 U8 有一個 case 是 `--from <BASE_COMMIT>`。GLOSSARY 另外把「上游發布過的版本」定義為有 tag 的版本（GLOSSARY.md:384），所以「release」容易被讀成這個比較窄的意思。
- Impact: 英文讀者可能以為只有正式 release 才算，和中文版、規格的意思不一致。
- Suggested fix: 英文改成「an old-layout upstream version」，或用「the upstream version you upgrade from is on the old layout」。

#### G3-06 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:219; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:226`
- Requirement: D92（traceability.md:151）
- Summary: D92 那一條只寫「已經是目標版本」。D92 的實際條件是：版本相同而且沒有設 CREATE_WXL_COMMIT，或 base commit 等於 target commit。版本相同但設了 CREATE_WXL_COMMIT 的靶場還是會升級、搬家。
- Evidence: traceability.md:151「a range whose base and target versions are equal without `CREATE_WXL_COMMIT`, or whose base commit equals the target commit, is not moved」；README 只寫「已經是目標版本的靶場不會升級」。
- Impact: 說法簡化，一般老師不會用 CREATE_WXL_COMMIT，影響小。
- Suggested fix: 可以不改，或補一句「（同一個 commit）」。

#### G3-07 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:219`
- Requirement: language.md：台灣繁體中文，語句通順
- Summary: 中文句子主詞錯位：「建置會以 PL-E08 指出這些頁面，再照下面…一節自己搬」，讀起來像是建置自己去搬。
- Evidence: README.md:219 原文如上；英文版（README.en.md:226）有明確主詞「and you move them」。
- Impact: 可讀性小問題。
- Suggested fix: 改成「…建置會以 PL-E08 指出這些頁面，請照下面「搬到語系資料夾」一節自己搬。」

#### G3-08 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/GLOSSARY.md:384, :446`
- Requirement: .claude/skills/domain-modeling/GLOSSARY-FORMAT.md:28「Keep definitions tight. One or two sentences max. Define what it IS, not what it does.」；GLOSSARY.md:33「上游格式明文要求詞彙表不放實作細節」
- Summary: 兩個詞條都加了行為規則（升級在什麼條件下記 en），定義因此更長。這違反 GLOSSARY-FORMAT 的「定義一兩句、寫它是什麼而不是它做什麼」。句子是 U135 / D105 指定的，但格式上的違反仍然存在。
- Evidence: 設定紀錄（:384）現在約 8 句；搬家（:446）新增「從舊版面的上游版本升級而搬家、而且還沒記主語系的靶場，升級會把主語系記成英文。」，屬於升級行為的描述。
- Impact: 詞彙表變成第二份行為規格，規則一改就要同步（見 SMELL-G3-01）。
- Suggested fix: 要保留 U135 的話，可以把行為句移到 `_Avoid_`【易混】的寫法，或由使用者決定接受這個例外並記錄下來。

#### G3-09 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/GLOSSARY.md:384`
- Requirement: language.md 台灣繁中語句；GLOSSARY 本身的用語精確
- Summary: 設定紀錄新句「…的靶場，會記成英文」的主詞是靶場，字面上變成「靶場被記成英文」，沒有說出記的是主語系。搬家詞條同一件事寫成「升級會把主語系記成英文」，比較清楚。
- Evidence: GLOSSARY.md:384「從舊版面的上游版本升級而搬家、而且還沒有記主語系的靶場，會記成英文」。這是 D105 / U135 逐字指定的句子（traceability.md:164、:2641）。
- Impact: 用語不精確。因為是規格逐字指定，要改就得連 D105 / U135 一起改。
- Suggested fix: 交給使用者決定是否在規格與 GLOSSARY 一起改成「主語系會記成英文」。

#### G3-10 · medium · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/traceability.md:2545`
- Requirement: traceability 作為單一真相來源；revision 2.9 說「Three passages are edited in place」，卻漏了這一列
- Summary: 矩陣列 U63 還寫「`git check-ignore` of RC4/RC6 exiting 128」。但 E3 (b) 已規定 RC4 在 move op 的路徑上永遠不成立、也不呼叫 git，實際的呼叫點是 walk、D125、RC6（票的 U63 已改成六個 case）。revision 2.9 只就地改了 U57，U63 沒改。
- Evidence: traceability.md:2545「| U63 | `git check-ignore` of RC4/RC6 exiting 128; …」；traceability.md:1540 E3 (b)「on a move op's path RC4 and RC3's third clause are never true and make no git call」；ticket:392「U63 | Six cases: RC6's call…, the walk's call…, D125's call」。
- Impact: 矩陣列描述的觸發點已經不存在，之後依矩陣寫測試或審查的人會被誤導。
- Suggested fix: 把 U63 的 cell 改成「`git check-ignore` of the walk, D125 or RC6 exiting 128…」，並寫進 revision 2.9 的就地修改清單。

#### G3-11 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/traceability.md:1476, :1487, :1523, :1524, :1556, :3634-3636; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/spec.en.md:3, :741`
- Requirement: 全域守則 3「建立追溯矩陣作單一真相來源…一次消滅『修 A 漏 B』」；spec.en.md 由 traceability 派生（先例：code-review-T-0077.md:2849-2856 SPEC-A-38 抓過同一類的版本不同步）
- Summary: erratum 2.9 刻意保留了與它矛盾的規範文字，只靠一段 note 要讀者「read them with this note」。保留的有：step 8 的「on every path a move op deletes or writes」、Discovery 的「token `ignored`」、RC3 第三子句、RC4 的適用範圍、Canonical sentences 標題的「`<…>` is `jsonValue`」。spec.en.md 的狀態仍是 revision 2.5，AC-47 的「one UP-E14 line per failure」也沒有註明 E1 的限縮。
- Evidence: traceability.md:1487「A regular file that is a page and not tracked is ignored…: token `ignored`」與 E3（:1540）不一致；:3634-3636「are not reworded; read them with this note (E1, E3)」；spec.en.md:3「Status: revision 2.5 (2026-11-17)」。
- Impact: 只讀規範段落、沒有讀到 erratum 的人會得到錯的規則，以後修訂時也容易出現修 A 漏 B。
- Suggested fix: 在那些段落就地加上指向 E1 / E3 / E6 的註記，或直接改寫；spec.en.md 的狀態段補上 2.6–2.9。

#### G3-12 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/traceability.md:1538, :1540, :1541`
- Requirement: workflow.md「Ticket records」要求 path:line 釘到具名 commit；規格文字要能自己成立
- Summary: erratum 表是從票的 test plan 逐字搬過來的，所以規格裡留著票的草稿標記（「**Draft 3**」、「Draft 3 completes draft 2's…」），也留著「X becomes Y」的修改指令。指令裡的行號已經過時：E3 (c) 寫的「`traceability.md:1541-1542`」，現在指向 E4 列本身，CW-E14 那句實際在 :1552-1554。
- Evidence: traceability.md:1540「(c) The CW-E14 sentence (`traceability.md:1541-1542`) becomes: …」，對照 :1541 是 E4 列、:1552 是 CW-E14 句。:1538「**Draft 3**」。
- Impact: 讀規格的人看不懂草稿編號指什麼，過時的行號也會讓人找錯地方。
- Suggested fix: 刪掉草稿標記；(a)、(c) 改寫成「已就地修改（見 revision 2.9）」或釘到 revision 2.8 的 commit。

#### G3-13 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/traceability.md:3625, :3636-3637`
- Requirement: workflow.md「Ticket records」／核准證據鏈要正確
- Summary: Revision 2.9 的標題日期是 2026-12-10，並寫「Approved with the T-0081 test plan under the standing authorization quoted in that ticket's Comments (2026-12-10 entry)」。但 E6 是 2026-12-11 由 parent 在另一則 Comments 決定的，不在 2026-12-10 那一則裡，所以出處記錄不正確。
- Evidence: ticket:438-454「### 2026-12-11 (parent, decision on wave 1's plan…) … E6, added to erratum 2.9」；traceability.md:3625「## Revision 2.9 (2026-12-10, T-0081 stage 5)」。
- Impact: 之後追溯 E6 的核准來源，會被指到錯的那一則紀錄。
- Suggested fix: revision note 分開寫：E1–E5 引 2026-12-10 那一則，E6 引 2026-12-11 那一則。

#### G3-14 · low · confidence low

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/traceability.md:3627; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:443-449`
- Requirement: workflow.md「Standing authorization」：「A new or changed spec decision (a new D-number) is shown to the user… and confirmed before it is implemented」
- Summary: Revision 2.9 自稱「Wording only; no new decision」，但 E1、E4 會改變可觀察的輸出：E4 讓 U51 case 4 從六行變三行；E1 讓同時有內容失敗與路徑失敗的老師要跑兩次。E6 改了 canonical sentence 的輸出格式，由 parent 自己決定，只是列給使用者看，沒有請使用者確認。
- Evidence: ticket:119 E4 的說明「without this rule… (six lines in U51 case 4, not three)」；ticket:443「Decision, following the planner's recommendation, under the user's standing authorization… listed to the user: E6」。先例：revision 2.7（traceability.md:3606）也把類似的 escape 改動歸為 wording only。
- Impact: 一個實質會改行為的修訂被標成措辭修正，使用者可能因此沒注意到要確認。
- Suggested fix: revision note 改寫成「clarifications that change observable output (E1, E4, E6)」，並請使用者確認 E6。

#### G3-15 · medium · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:103, :108, :356, :410-416`
- Requirement: workflow.md「Ticket records」：每一項驗證或核准的主張要有可重現的依據；review.md「Adjudication: The user adjudicates」
- Summary: test plan 開頭寫「after the user confirmed erratum 2.9 in person twice」，但 Comments 的紀錄是：draft 3 新增的句子（E3 (a)–(c)、E4 的 finality）只有一個回覆「痛一」，是 parent 自己解讀成「同意」。open item 1 也還寫著「Proposed: the user approves these sentences」。核准紀錄寫的比證據強。
- Evidence: ticket:103「Approved (2026-12-10): draft 3… after the user confirmed erratum 2.9 in person twice」；ticket:413-416「The user's reply… verbatim: 「痛一」. The parent read it as 「同意」…; if the user corrects it, the rows that depend on the erratum… are re-planned」；ticket:108「the added sentences are marked **Draft 3** in the table and are open item 1」。
- Impact: U50、U51、U54、U55、U57、U61、U63、U153 都建立在這次核准上。如果使用者其實沒有同意，這些列都要重新規劃。
- Suggested fix: 把 :103 改成如實描述（E1–E5 由「都照建議」確認；draft 3 的新增是依 parent 對「痛一」的解讀），並在 stage 6 請使用者明確確認一次。

#### G3-16 · medium · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:791-804, :825`
- Requirement: workflow.md「Ticket records」：「every claim in a ticket record that something was verified carries a command that reproduces it, or a `path:line` pinned to a named commit」
- Summary: wave 11 對 U135、U137 的 red/green 驗證只靠 scratchpad 裡的 `glossary-check.py`、`readme-check.py`。這兩個腳本不在 repo 裡，內容也沒記進票，所以「18 of 18 PASS」這類主張無法重現。基準量測「glossary + sentence-map 344 passed」也沒附指令。
- Evidence: ticket:792「Surface: scratch scripts (outside the repo, scratchpad)」；:795「scratch `glossary-check.py` printed `FAIL rec(1) sentence`…」；:800「scratch `readme-check.py` nine-item checklist per language, 18 of 18 `FAIL`」；:825「`readme-check.py` 18 of 18 PASS」。
- Impact: stage 6 無法重現 U135、U137 的檢查。而且 G3-01 顯示這份 checklist 抓不到矛盾，卻被當成通過的證據。
- Suggested fix: 把兩個腳本的檢查項目（或對應的 grep 指令）逐條寫進票，或改用 repo 內可執行的指令。

#### G3-17 · medium · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:859-875 (對照 :893-910)`
- Requirement: AGENTS.md hard rule 2 與 workflow.md stage 5 Gate：「coverage report table produced before stage 6」；Ticket records 要求紀錄正確
- Summary: coverage report 表有多項已知錯誤，但表本身沒修，只在 close entry 列了一份延到 stage 6 的更正清單。錯誤包括：when 列列了不在該檔的 U123、U60；多列的 AC 欄缺 AC-50、AC-52；U135/U137 列與 B88/B89 列的 AC 寫錯；root-suite 列引了 AC-23；aliases 列、messages 列的歸屬不對；Seam 欄和 plan 的不一致。
- Evidence: ticket:861 when 列「(U1-U10, U13, U151; U100, U110, U111, U123, U124, U60 cases 1-5)」；:872「AC-23」；:875「AC-54, AC-10」；:896-907 是 reviewer 逐條指出的錯誤，標明「to be applied in the stage 6 fix round」。
- Impact: gate 形式上達成了，但表的內容不可靠，stage 6 以後讀表的人會被誤導。
- Suggested fix: 在 stage 6 fix round 依 :896-910 逐列修正，修正前不要把這張表當成證據引用。

#### G3-18 · medium · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:859-875 (對照 :174, :177, :180, :265, :359)`
- Requirement: 已核准的 test plan open item 4 與 U5/U6 列；AGENTS.md hard rule 2
- Summary: 核准的 plan 要求 coverage 表做兩件事，表裡都沒有：(1) 為 U9、U151、U140 的 VM10 / hook 子句引用 Y31（tests/challenge-validate.test.ts）與 S76 (b)；(2) 記下 U5、U6 在實作前就會通過（它們釘的是 D92 的順序）。close entry 的 reviewer 更正清單也沒提到這兩項。
- Evidence: ticket:359「the VM10 consequence is cited from Y31 (`tests/challenge-validate.test.ts:679-710`) and S76 (b) in the coverage table」；ticket:174「Expected to pass before the implementation… Recorded as such in the coverage table」。coverage 表 :859-875 沒有出現 Y31、S76 或 U5/U6 首次即綠。目前 Y31 在 tests/challenge-validate.test.ts:680。
- Impact: VM10 子句的證據鏈斷掉，plan 自己承諾的紀錄也沒有兌現。
- Suggested fix: 在 when 列與 record 列的「Uncovered, and why」欄補上 Y31（:680）、S76 (b)（tests/pre-commit-sh.test.ts:1914）的引用（釘到 commit），並註明 U5、U6 首次即綠的原因。

#### G3-19 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:861-875`
- Requirement: workflow.md stage 5：「When the ticket closes — the coverage report table. Now the numbers are real.」
- Summary: coverage 表每一列的「Measured coverage」都寫「not measured (no coverage provider installed)」。workflow 對這張表的期待是「Now the numbers are real」。
- Evidence: ticket:861「not measured (no coverage provider installed)」。repo 與 create-wxl 的 package.json 都沒有 coverage 相關設定（grep 無結果）。其他票也大量寫 not measured（例如 T-0077 有 40 處），是既有先例。
- Impact: 「Measured coverage」欄一直是空的，hard rule 2 的量測意義沒有達到。
- Suggested fix: 由使用者決定要不要加 @vitest/coverage-v8，或在 workflow 正式寫明 create-wxl 不量 coverage。

#### G3-20 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:5, :76, :81`
- Requirement: workflow.md stage 6 Entry：「every acceptance criterion the implementation meets is checked in the ticket file」
- Summary: status 已經是 review，但 U135、U137 的勾選框和 Overridden contracts 那一條都沒勾，而 wave 11 已經實作了文件與註解，contract 的測試部分也已經達成。
- Evidence: ticket:76「- [ ] U135, U137」；:81「- [ ] "Overridden contracts › Area U"…」；:890「Left open: U135 and U137 and the contract row's comment half (stage 6 reading)… Status set to `review`」。
- Impact: 進入條件的判讀有灰色地帶：plan 把這幾條定義成 stage 6 才驗證，所以影響小。
- Suggested fix: 在票裡明寫這三條是刻意留到 stage 6 才勾，或把 contract 的測試部分拆成另一條並勾選。

#### G3-21 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:524, :597, :609, :716`
- Requirement: workflow.md「Ticket records」：「a `path:line` pinned to a named commit」
- Summary: 幾則紀錄的 path:line 沒有釘到 commit，或指令被省略。wave 7 的 fixture 來源寫成「`git show v3.1.1:...`」，路徑省略了；wave 6 的「`tests/challenge-validate.test.ts:680-711`, re-measured」和 wave 9 的「`traceability.md:1566`」都沒有 commit。另外 wave 3 fix round 的標題沒有日期，和其他標題格式不一致。
- Evidence: ticket:609「from `git show v3.1.1:...`」；:597「(`tests/challenge-validate.test.ts:680-711`, re-measured)」（plan :265 寫的是 :679-710，兩處不一致）；:716「typed from `traceability.md:1566`」；:524「### (executor, stage 5, wave 3, fix round)」。
- Impact: fixture 的來源無法重現，行號也可能隨檔案變動失效。
- Suggested fix: 補上完整的 `git show v3.1.1:platform/challenge/selected-excerpts/index.md` 等路徑與 commit，wave 3 fix round 補上日期。

#### G3-22 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:495, :505, :516, :570, :627, :676`
- Requirement: ticket:402 使用者授權原文「每一項核准仍要列給我看」；workflow.md Standing authorization
- Summary: executor 列出的實作決定（wave 2 的 7b strip mode、unlink 失敗的標記）以及 plan 以外新增的 case（「the parent may drop it」）都沒有記錄 parent 或使用者的處置。standing authorization 要求每一項核准都要列給使用者看。
- Evidence: ticket:495「Decisions in the code (listed for the parent). (1) The 7b apply writes a strip with mode 0o644…」；:516「If the parent prefers no additions, drop the describe…」；:627「the parent may drop it」。close entry（:877-910）只在 :910 提到三個 plan 沒有的 case，沒有處置。
- Impact: plan 外的決定和測試沒有核准紀錄，證據鏈不完整。
- Suggested fix: stage 6 補一則 Comments，逐項寫出保留或刪除，並列給使用者。

#### G3-23 · low · confidence high

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:43-44, :99, :112`
- Requirement: language.md：zh-TW 段落承載使用者要審的意圖，與英文本文在同一次編輯中同步
- Summary: 票的內文沒有跟上 revision 2.9：Spec 行仍寫「revision 2」；erratum 標題仍是「proposed text」，但已經套用。zh-TW 段落沒有提到 erratum 2.9 對使用者可見的代價（E1：同時有兩類失敗要跑兩次），英文版「Decisions to confirm」裡 base-side UP-E14 那一項也沒有對應的中文。
- Evidence: ticket:43「Spec: `spec.en.md` revision 2… `traceability.md` revision 2」；:112「### Erratum 2.9 (proposed text…)」；:39-41 列了「the base-side UP-E14 lines without the token's sentence」，:99 中文段落的決策清單只到 D142。
- Impact: 使用者審中文段落時，看不到 erratum 帶來的行為代價。
- Suggested fix: 更新 Spec 行與 erratum 標題；中文段落補一句 E1 的代價，並補上 base-side 那一項決策。

#### G3-24 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:438, :699`
- Requirement: language.md：Ticket body 用 English，只有 `## 給使用者（zh-TW）` 段落用繁中
- Summary: 英文票本文的 Comments 標題夾了中文「依使用者授權核准」。
- Evidence: ticket:438「### 2026-12-11 (parent, decision on wave 1's plan needs_user: …; 依使用者授權核准)」；:699 同樣。
- Impact: 語言分工不一致，影響很小。
- Suggested fix: 改成「approved under the user's standing authorization」。

#### SMELL-G3-01 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/GLOSSARY.md:384, :446; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:221; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:228`
- Requirement: smell-baseline：Duplicated Code、Shotgun Surgery（啟發式，文件規則優先）
- Summary: 判斷式 smell（Duplicated Code / Shotgun Surgery）：D105 的三個條件同時寫在 GLOSSARY 兩個詞條、兩份 README、ticket 與 traceability，規則一改就要改六處。
- Evidence: GLOSSARY.md:384 與 :446 是幾乎相同的兩句；README.md:221「三件事同時成立…」；traceability.md:164 D105 與 :2641 U135 又各寫一次。
- Impact: 之後修訂容易漏改其中一處（G3-01 就是 README 與 D106 不同步的實例）。
- Suggested fix: GLOSSARY 其中一個詞條改成指向另一個詞條，或接受重複並在 D105 列出所有要同步的位置。

#### SMELL-G3-02 · low · confidence medium

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/traceability.md:1534-1543; /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:112-120`
- Requirement: smell-baseline：Duplicated Code
- Summary: 判斷式 smell（Duplicated Code）：E1–E5 的全文同時存在 ticket 的 plan 表與 traceability 的 erratum 表（E6 只在 traceability 與 Comments），兩份可能各自漂移。
- Evidence: ticket:116-120 與 traceability.md:1538-1542 逐字相同，連「**Draft 3**」標記都一樣。
- Impact: 之後只改其中一份，兩邊就會不一致。
- Suggested fix: ticket 的表改成指向 traceability 的 erratum，只保留「Why」與「Checked against」兩欄。

## Spec

### Spec · A (11 findings: 0 high, 0 medium, 11 low)

Group: when the move happens (U1-U10, U13, U151, U100-U108, U138, U64, U110, U111)

Coverage: 審查範圍是 SPEC 軸 group A：U1–U10、U13、U151、U100–U108、U138、U64、U110、U111，以及 D100、D106、D109、D120。對照的是 AC-44、AC-47（target-layout）、AC-49、AC-50、AC-51。

讀過的材料：
- 三份 diff：/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0081-src.diff、t0081-test.diff、t0081-docs.diff
- HEAD worktree 的原始碼：create-wxl/src/upgrade.mjs（step 6–10）、upgrade-report.mjs、merge-plan.mjs（planMerge 與 ANCHOR_PATHS）、layout-move.mjs（planLayoutMove）、run-shared.mjs
- traceability.md 的 U-§1、U-§4、D91–D125 與 Overridden contracts › Area U
- spec.en.md 的 AC-44–AC-54
- ticket 的 test plan（criterion 1、7、8）、coverage report 與 stage 5 close

逐列核對 production 路徑的結論：
- U1–U10、U13、U151、U100–U108、U110、U111、U138、U64：實作行為都符合 spec，沒有找到錯誤實作。具體包括 7a 在重複檢查之後、7b 之前；crossing 等於 baseMove.legacy；D105 的 append 條件是 baseMove.legacy && rangeMove.legacy 且沒有 own key；R6 的排序、計數與 primary-locale 行；R2 不計入搬家；R4 crossing 行與 redirects 行的位置；ANCHOR_PATHS 在 B′ 與 T 上比較；UP-E14 與 UP-A16 的中英文句子；UP_ARGS。
- D109：確認沒有新增 UP-I02，PL-E08 指向 README 的「Moving to the locale folders」與「搬到語系資料夾」段落，兩段都存在。

提出的 findings 都是 low：測試覆蓋與 seam 的差距（A-1、A-2、A-6、A-7）、spec 措辭問題（A-3、A-4）、過時註解（A-5）、README 與條件式 R4 行的落差（A-8）、schema 分岔（A-9），以及兩個低信心的邊界情況（A-10、A-11）。

沒有做的事：
- 這個環境沒有 shell 工具，所以沒有執行任何 vitest，測試結果都引用 ticket 的記錄（create-wxl 1088 passed、1 known failure）。
- upgrade-aliases.test.mjs 的 U69 fixture 改動、upgrade-report.test.mjs 的 code 清單改動，都已列在 Overridden contracts（traceability.md:1792、1797），不算 finding。
- U135、U137（GLOSSARY、README）不屬於本組，只在 A-8 順帶提到 README 的 R4 描述。

#### A-1 · low · confidence 高

- Where: `create-wxl/test/upgrade-move-when.test.mjs（t0081-test.diff:3522-3535）；ticket T-0081:173`
- Requirement: U4 / AC-44：0010-S44「the report equals the expected report of 0006's existing test for the same fixture (reused unchanged)」
- Summary: U4 的 run 測試沒有拿 0006 既有測試的預期報告逐字比對，只檢查 R 編號序列（R1、R2、R4、R5）、`R2: updated 0 added 0 deleted 0` 與 git status。
- Evidence: 測試只有 `expect(ids...).toEqual(['R1','R2','R4','R5'])` 與 `toContain('R2: updated 0 added 0 deleted 0')`。ticket:173 改成由 unit 層的 `upgrade-report.test.mjs`「report text (U26)」維持綠燈來滿足這一句，fixture 和 0006 的 run fixture 不是同一份。
- Impact: 非搬家的 run 若 R3/R4 文字有細微退化（例如 R4 多一行或排序改變），U4 的 run 測試抓不到，只能靠 unit 測試間接保證。這個替代做法已在 test plan 核准，這裡只標示 spec seam 與實作之間的落差。
- Suggested fix: 在 U4 的 run 中，把整份 stdout 和同一 fixture 下 0006 的預期報告做相等比對，或在 traceability 記錄這項替代。

#### A-2 · low · confidence 中

- Where: `create-wxl/test/upgrade-move-when.test.mjs U9（t0081-test.diff:3831-3862）、U151（t0081-test.diff:3864-3883）`
- Requirement: U9、U151 / AC-49：「afterwards `pnpm challenge:validate s2` fails VM10 at `platform/zh-TW/challenge/s2/index.md`」
- Summary: 兩列 seam 要求的 VM10 子句，沒有在升級後的樹上實際跑 validate，只引用另一份 fixture 的 Y31 測試（tests/challenge-validate.test.ts:679-710）。
- Evidence: U151 測試只驗證 R6 行、challenge.yaml 與英文說明頁的位元組、range.json，以及 zh-TW 說明頁不存在。ticket:177、180 寫「VM10 clause: as U9 (Y31 …)」。
- Impact: 「搬家後由 validate 告知缺主語系說明頁」只在不同的樹形上證明過。若 create-wxl 產生的 challenge.yaml 或說明頁形狀和 Y31 的 fixture 不同，這條保護是否真的觸發，沒有端到端的證據。
- Suggested fix: 可以在 stage 8（V-U 系列）或 root suite 補一個案例：對 U151 升級後的樹跑 `challenge:validate s2`，或在 coverage 表明確記錄「以 Y31 代證」。

#### A-3 · low · confidence 高

- Where: `.proj.specs/0010-primary-locale-layout/traceability.md:2483（U151）；create-wxl/test/upgrade-move-when.test.mjs（t0081-test.diff:3877）`
- Requirement: U151 seam「`range.json` unchanged」對照 AC-49「writes 0006's result」
- Summary: U151 的 seam 寫 `range.json` unchanged，但 0006 的規則在每次完成的升級都會改寫 `upstream`。實作與測試都是 `upstream` 換成 target、不加 `primaryLocale`，和 seam 字面不一致（spec 措辭問題，實作本身符合 AC-49）。
- Evidence: 測試 `expect(await read('range.json')).toBe(JSON.stringify(recordFor(FIXED_COMMIT, '3.1.0'), …))`，git status 也顯示 ` M range.json`。ticket:180 已改寫為「only `upstream` changes」。
- Impact: 之後讀 spec 的人可能把 `upstream` 的更新誤判成缺陷，或寫出錯誤的斷言。
- Suggested fix: 把 traceability U151 的 seam 改成「`range.json` gains no `primaryLocale` (only `upstream` changes)」。

#### A-4 · low · confidence 高

- Where: `create-wxl/src/upgrade-report.mjs:110；traceability.md:1576`
- Requirement: U-§4 canonical sentence「report R6 count: `R6: moved to the locale-folder layout: <n> paths`」
- Summary: n = 1 時英文輸出是「1 paths」，文法不對。實作照 spec 的 canonical sentence 逐字產生，所以問題出在 spec，不是實作偏離。
- Evidence: U3 測試期待 `'R6: moved to the locale-folder layout: 1 paths'`（t0081-test.diff:3814），U107 也一樣（:1596）。
- Impact: 老師看到的英文報告有文法錯誤，屬於介面文字品質問題。
- Suggested fix: 若要修，需經使用者核准後改 spec 句型（例如 `path(s)`，或依 n 選用單複數），並同步更新測試。

#### A-5 · low · confidence 高

- Where: `create-wxl/src/upgrade-report.mjs:1-7、:55-58；create-wxl/src/upgrade.mjs:389-392`
- Requirement: Overridden contracts › Area U（AC-10 列：`buildReport`、`buildR4Lines` 的註解須反映 R6 與 R4 新行）
- Summary: 有幾段註解已經過時：(1) upgrade-report.mjs 檔頭仍寫「prints R1-R5」，R4 仍寫「three conditional bullets」，沒提到 R6 和兩條新的條件行；(2) buildR4Lines 的 JSDoc 開頭仍是「plus three conditional bullets」，只在後面補一句 crossing line，redirects 行沒提；(3) upgrade.mjs:389-392 說 7a/7b「come after the repeated checks above」，但重複檢查在這段註解的下方（:458）。
- Evidence: upgrade-report.mjs:1「prints R1-R5, one per line」；:55-56「plus three conditional bullets」；upgrade.mjs:391-392「Both come after the repeated checks above and before step 8」。
- Impact: 維護者照註解理解報告結構會被誤導；stage 6 的 contract 閱讀列也會卡在這裡。
- Suggested fix: 更新檔頭與 JSDoc：列出 R6、crossing 行與 redirects 行。upgrade.mjs 的註解改成「below」，或把它移到 7a 前面。

#### A-6 · low · confidence 高

- Where: `create-wxl/test/upgrade-move-stops.test.mjs U64（t0081-test.diff:2349-2384）`
- Requirement: U64 / AC-50：「U50 and U61, run with `--lang zh-TW`: zh-TW sentences, same tokens and paths」
- Summary: zh-TW 的 run 測試只跑 U50 case 1 和 U61 case 1，U50 case 2–5、U61 case 2（frontmatter/legacy-brief，E1）沒有 zh-TW 的 run 驗證。
- Evidence: describe('U64…') 只有兩個 it：「U50 case 1 with --lang zh-TW」與「U61 case 1 with --lang zh-TW」。ticket:224 也只列這兩個 case。
- Impact: 缺的 token 句子由 U105 的 unit 測試逐字比對，所以文字本身有保障。但 run 路徑下 zh-TW 的排序和側別字（例如多行 target-exists 排序）只由兩個 case 代表。
- Suggested fix: 可以接受（已核准範圍），或補上 U61 case 2 的 zh-TW 版本，涵蓋 E1 的雙行輸出。

#### A-7 · low · confidence 中

- Where: `create-wxl/test/upgrade-move-when.test.mjs U2（t0081-test.diff:3636-3669）；create-wxl/src/upgrade-report.mjs:90-92`
- Requirement: D120 / U138 / AC-50：redirects 行「in every crossing run」，包含老師的靶場沒有搬家的 crossing run
- Summary: crossing 但老師的靶場沒有搬家的 run（U2 的形狀）沒有在 run 層斷言 R4 redirects 行存在；只有 unit（U138）和 U111（老師有搬家）覆蓋。
- Evidence: U2 的 expectOnlyRangeJsonChanged 只檢查 R6、range.json、git status、R2、R3、UP-E14 與 leftovers，沒有檢查 R4。
- Impact: 如果之後有人把 redirects 行的條件改成「crossing && moveOps.length > 0」，U2 的 run 測試不會變紅。依 D120，U2 這種情況仍應印出這一行（雖然它的理由「moved range records en」在 U2 並不成立）。
- Suggested fix: 在 U2 補上 `toContain("R4: run pnpm redirects:generate, since _redirects follows the range's primary locale")`，或在 spec 說明 U2 這種情況印出這一行是刻意的。

#### A-8 · low · confidence 中

- Where: `README.en.md:227（t0081-docs.diff:106）；README.md:220（t0081-docs.diff:125）；create-wxl/src/upgrade-report.mjs:81`
- Requirement: D106 / D120 / U-§4 report R4：crossing 行只在「crossing run and report R3 holds UP-A12」時出現
- Summary: README 寫「When the upgrade is from an old-layout upstream release, the report's R4 adds two lines」，沒寫 crossing 行只在 R3 有 UP-A12 時才出現。實作照 spec 加了條件，所以 README 說得比實作寬。
- Evidence: upgrade-report.mjs:81 `if (crossing && attention.some((item) => item.code === 'UP-A12'))`；U111（t0081-test.diff:3621-3633）就是一個 crossing run 只有 redirects 行、沒有 crossing 行的案例。
- Impact: 依 D107，真實上游的 crossing run 幾乎一定有 UP-A12，所以實務上影響小；但 fork 或錨點檔案相同的情況下，老師會只看到一行，和 README 說的不同。
- Suggested fix: README 兩個語言版本都改成「R4 adds a line saying UP-A12 is expected when R3 lists it, and a line to run pnpm redirects:generate」之類的說法（U137 屬於另一組，請一併確認）。

#### A-9 · low · confidence 中

- Where: `create-wxl/src/upgrade-report.mjs:107、:113；create-wxl/src/layout-move.mjs:353-359；traceability.md:1350、:1369`
- Requirement: U-§1 move op schema：`{ kind: 'declare', slug, to, content }`（沒有 `from`）；U101 R6 排序「by its first path」
- Summary: R6 的排序與 declare 行都讀 `op.from`，但 U-§1 的 MoveOp schema 沒有定義 declare op 有 `from`。目前靠 planLayoutMove（T-0076）額外帶的欄位才能運作，schema 和實作已經分岔。
- Evidence: buildR6Lines：`const first = (op) => (op.kind === 'strip' ? op.path : op.from)`，declare 行 `${jsonValue(op.from)} -> …`；layout-move.mjs:358 `from: f.path`；U101 的 unit 測試自己在 MOVE_OPS 帶了 `from`（t0081-test.diff:1568）。
- Impact: 若有人照 spec schema 產生 declare op（沒有 `from`），R6 會印出未定義的來源，排序也會錯，而且沒有測試能從 schema 端抓到。
- Suggested fix: 在 traceability U-§1 的 MoveOp 加上 declare 的 `from`（brief path），或讓 report 從 slug 推回 `platform/challenge/<slug>/index.md`。

#### A-10 · low · confidence 低

- Where: `create-wxl/src/upgrade.mjs:512-515`
- Requirement: D100 / U10 / AC-47：「if T is in the legacy layout → UP-E14 target-layout」（legacy layout = tree holds at least one legacy page）
- Summary: 7a 只看 T archive 中 `kind === 'file'` 的 entry；T 若有一個 symlink 形式的舊版面頁面，不會被當成 legacy。
- Evidence: `targetEntries.filter((e) => e.kind === 'file' && isLegacyPage(e.rest))`。
- Impact: 只有 CREATE_WXL_COMMIT 指向異常 commit 時才可能發生，實務風險很低；這時會繼續往下合併，可能留下舊頁面。
- Suggested fix: 可接受；若要嚴格，對 symlink entry 也用 isLegacyPage 判斷，或在 spec 註明 T 只看一般檔案。

#### A-11 · low · confidence 低

- Where: `create-wxl/src/layout-move-range.mjs:20-27；create-wxl/src/upgrade.mjs:578-603`
- Requirement: D106 / AC-50「reports of runs without a move are unchanged」；U4「every existing upgrade-*.test.mjs case passes unchanged」
- Summary: 8a 的 disk walk 與 gitlink 掃描在每次升級都會執行，包括 B、T、老師都在新版面的 run。新版面靶場在 `platform/` 舊版面位置有一個被忽略的 .md 或 .md symlink 時，原本會照常完成的 run 現在會以 UP-E14 停下。這是 U-§4 Discovery 最後一點（U51 (6)、U53 (5)）要求的行為，不是偏離，但它改變了「沒有搬家的 run 不變」的外在行為。
- Evidence: planRangeMove 第一行 `const walked = await walkFailures(...)`，在 trackedLegacy 判斷之前就執行；`if (!trackedLegacy) return { failures: discovery }`。
- Impact: 老師若習慣在 `platform/` 放被忽略的草稿 .md，升級後會被擋下。這符合 spec 的意圖，但 README 的升級段沒有提到這種情況。
- Suggested fix: 不需改程式；可以考慮在 README 的升級段補一句「被忽略的頁面也會讓升級停下」，或確認 U-O5 的取捨仍然成立。

### Spec · B (13 findings: 0 high, 3 medium, 10 low)

Group: UP-E14 stops and the range and base checks (U50-U63, U144, U148, U153, U154)

Coverage: 審查範圍是 SPEC 軸 group B：U50–U63、U144、U148、U153、U154（AC-47），加上 D96、D125、D139、D142 與 erratum 2.9 E1–E6。我在 worktree 的 HEAD 128bfaf 上讀了生產程式：layout-move-range.mjs、layout-move.mjs、upgrade.mjs 的 step 7a/7b/8a、messages.mjs 的 UP-E14、merge-plan.mjs 的 hasSymlinkInPath/hasNameAlias/readIndex、git-named.mjs、run-shared.mjs，也讀了 upgrade-move-stops.test.mjs 與 move-fixtures.mjs，並對照 ticket（含 E6 與 U154 (c) 兩項 parent 決定）、traceability U-§4、D96/D125/D139/D142、AC-47。這次只能讀檔，沒有 shell，所以沒有執行任何 vitest；B-04、B-05 的 git 和檔案系統行為是推論，沒有實測。

已核對、沒有問題的項目：
- side 順序是 7a → 7b → 8a，失敗的 side 直接結束執行（7a 在 upgrade.mjs:512-520，7b 在 524-532，8a 在 7b 之後）。
- 排序先比路徑（UTF-16）、再比 token 順序，每個 (path, token) 只印一行；E2 取第一個 `to`（writeUpE14Lines）。
- en 和 zh-TW 的 head、side 詞、10 個 token 句子、base remedy，都跟 traceability.md:1560-1572 逐字相符；E6 的 inPath 寫法也正確。
- E1：transform 失敗就不跑 RC。E3：walk 只對一般檔案呼叫一次 check-ignore，結果是 ignored 或 alias。E4：RC1 final，跳過 RC2/3/5/6；D125 的連結子句 final；D139 的連結頁面不交給 transform。E5：每行指名被檢查的路徑。
- D142：8a 的讀取錯誤由 at() 轉成 UP-E11，git 錯誤以 CW-E14 往外拋，已收集的 UP-E14 不會印出。7b 的寫入錯誤是 CW-E09。
- 每個停止點都在 step 9 之前，並且都會清掉暫存目錄。
- traceability 中 erratum E1–E6 的轉錄與三處就地修改，跟 ticket 一致。

不在範圍內：report、merge、range.json、restore，以及 U137 README 的內容。

#### B-01 · medium · confidence 高（程式路徑直接可見）；是否違反規格屬中等，因為 E3 (a) 的字面跟 declared-slug 判斷的需求有衝突

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:24-29；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move.mjs:406-412`
- Requirement: traceability.md:1378-1381（E3 (a) 改寫後：靶場側 0010-S45 的輸入是「every tracked path under platform/ that 8a read from disk by path (D139)」，而且「是否 tracked、ignored、是連結或 gitlink」由 RC1–RC6 判斷，不交給 transform）；E4、E5（traceability.md:1541-1542）
- Summary: 8a 把每一個 tracked、在 platform/ 底下的非頁面路徑也放進 planLayoutMove 的 files。這些路徑沒有讀過，bytes 是空的，mode 也是寫死的 0o100644。結果是 transform 自己拿 tracked 集合判斷 target-exists，跟 E3 (a) 說的「只有 8a 讀過的路徑」不一致。
- Evidence: layout-move-range.mjs:27-29 的 `if (!isPage(path)) { files.push({ path, bytes: Buffer.alloc(0), mode: 0o100644 }); continue }`，檔頭註解也寫「the others are listed by path only」。layout-move.mjs:406-411 用 `existingPaths = new Set(files.map(f => f.path))` 判斷 target-exists。實例：`platform/challenge/s1/challenge.yaml` 是 tracked 的符號連結或 gitlink 時，transform 回傳 target-exists（path 是英文說明頁，to 是 challenge.yaml），接著依 E1 跳過所有範圍檢查。照 E4 和 E5，應該是 RC1 判定宣告檔為 symlink 而且是 final，印一行 symlink、指名 challenge.yaml。
- Impact: 宣告檔路徑上有連結或 gitlink 時，印出的 token 和路徑都不對，叫老師「搬走或刪除」，而不是「路上有符號連結」。同時這個 target-exists 會經由 E1 把其他路徑的 RC 結果一起壓掉。沒有任何測試涵蓋這種情況。
- Suggested fix: 交給使用者裁決：要嘛照 E3 (a) 只把讀過的頁面交給 transform，declared-slug 另外用 tracked 集合判斷；要嘛修訂 E3 (a)，明訂非頁面也是輸入，並補一條宣告檔是連結或 gitlink 時的規則和測試。

#### B-02 · medium · confidence 高（行為）；中（這是規格內部的矛盾，需要使用者裁決）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:42-46；traceability.md:1528-1529、1538（E1）`
- Requirement: D96（traceability.md:155，first side 的每一條失敗路徑都要印出）；U-§4 traceability.md:1528 說靶場側 0010-S45 的 content token 只有 frontmatter、orphan-brief、legacy-brief，target-exists 只列在 base 側；RC5 已經涵蓋「is tracked」
- Summary: 靶場側如果有 tracked 的目的地頁面（例如 platform/en/guide/a.md），因為它是 8a 讀過的頁面，transform 會回傳 target-exists。E1 於是不跑 RC1–RC6，同一次執行中其他路徑的範圍失敗都不會印出。規格把靶場側的 target-exists 定義成 RC5 的 token，不是 transform 的 content token，所以「transform 失敗就跳過 RC」這條會吃掉本來該由 RC5 報、而且不該觸發 E1 的情況。
- Evidence: layout-move-range.mjs:44 `const checks = plan.failures === undefined ? await rangeChecks(...) : []`。U50 (1)（upgrade-move-stops.test.mjs:271-278）的那一行其實是 transform 產生的，不是 RC5。組合情境：U50 (1) 加上 U58 (2) 的 `*.yaml` 排除規則，照 RC 的讀法應該是兩行（target-exists、new-ignored challenge.yaml），實作只印一行。沒有測試涵蓋。
- Impact: 老師要多跑一輪才看得到第二種失敗，違反 D96 對 token 執行列「一次列出全部」的保證。
- Suggested fix: 讓使用者在兩者中擇一：(a) 靶場側 transform 回傳的 target-exists 不觸發 E1，或者靶場側不由 transform 判斷 target-exists，改交給 RC5；(b) 在 E1 明訂 target-exists 也算 content failure，並更新 traceability.md:1528。

#### B-03 · low · confidence 高（程式）；中（影響僅限 step 4 之後的競態）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:32-40`
- Requirement: D139（traceability.md:198：「A page path that is a symbolic link, or has one as a parent inside the range, is not read and fails symlink」）；Discovery「Reading (D139)」（traceability.md:1498-1500）；E4「a symbolic link at the page path or above it」
- Summary: 讀取迴圈只對頁面路徑本身做 lstat，看 isSymbolicLink()，沒有檢查父目錄有沒有連結。lstat 不會跟隨最後一段，但會跟隨前面的路徑段，所以 step 4 之後如果父目錄被換成連結，頁面就會穿過連結被讀到（可能是靶場外的檔案）。
- Evidence: 程式是 `const stat = await at(path, () => deps.fs.lstat(full)); if (stat.isSymbolicLink()) {...}; if (!stat.isFile()) throw ...; readFile(full)`，沒有呼叫 hasSymlinkInPath。後果有兩種：(1) 連結指向的同名檔是 FIFO 時，結果是 UP-E11 而不是 symlink；(2) 讀到靶場外的內容而產生 content failure 時，E1 會跳過 RC1，最後印出 frontmatter 之類的 token，而不是 symlink。U154 (a) 只模擬了頁面本身是連結的情況。
- Impact: D139 想防的 TOCTOU 只防了一半，可能讀到靶場外的檔案（不會寫入）。Trust boundaries B4 把「其他程序在執行中改靶場」列為模型外，所以嚴重度低。
- Suggested fix: 讀取前先用 at() 包住 hasSymlinkInPath(deps.fs, rangeRoot, path)，命中就推 symlink 並 continue；再補一個父目錄 lstat 回報連結的包裝 fs 測試。

#### B-04 · medium · confidence 中（沒實際執行；依 APFS 保留正規化形式、git 在 macOS 預設 core.precomposeunicode=true 的行為推論）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:73-89`
- Requirement: AC-47（spec.en.md:744：「a dangling non-page link, an NFD name and the excluded areas cause no stop」）；U56 (2)；RC3 的 P-9 以 NFC 正規化後比較（merge-plan.mjs:189）
- Summary: 磁碟 walk 拿 readdir 回傳的名稱跟 tracked 清單做字面比對（trackedSet.has(path)），沒有做 NFC 正規化。在 macOS 上，名稱以 NFD 形式存在磁碟、git 以 NFC 追蹤（git status 乾淨）的頁面，會被 walk 當成未追蹤；check-ignore 回答 not ignored，依 E3 就成了 alias 而停下。RC3 自己用 NFC 比較會判定不停，兩邊結論互相矛盾。
- Evidence: 程式是 `const names = (await at(dir, () => deps.fs.readdir(...))).sort()` 加上 `else if (stat.isFile() && isPage(path) && !trackedSet.has(path)) { const ignored = await isIgnoredPath(...); failures.push({ token: ignored ? 'ignored' : 'alias', path }) }`。U56 (2)（upgrade-move-stops.test.mjs:969-980）只包裝了 realpath，沒有包裝 readdir，測不到 walk 這條路徑；0006 U69 的 NFC 案例已經移出 platform/。
- Impact: 在 macOS 上，檔名以 NFD 存放的老師頁面（例如從其他工具複製過來的 café.md）會被擋下，AC-47 明文要求不能停。
- Suggested fix: walk 比對 tracked 時兩邊都先做 NFC 正規化（或比照 P-9 的規則），再補一個以 NFD 名稱實際建檔、只在 darwin 執行的測試。

#### B-05 · low · confidence 中（plan 實測 check-ignore --no-index 對 submodule 內的路徑 exit 1；我沒有執行）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:83-89；traceability.md:1483-1489`
- Requirement: Discovery 的 walk 規則（只跳過排除區與語系資料夾）與「step 4 left no other untracked file」這個前提；D96 每條失敗一行；E3
- Summary: walk 會走進 platform/ 底下（非排除區）的 submodule 工作樹。submodule 裡的 .md 對上層 repo 來說是未追蹤檔，check-ignore --no-index 回 exit 1，於是依 E3 被判成 alias，跟 gitlink 掃描的 submodule 行一起印出。萬一 git 回 128，就會變成 CW-E14。這是規格的漏洞：walk 規則沒有說要跳過 gitlink。
- Evidence: 程式是 `} else if (stat.isDirectory()) { if (!isExcluded(`${path}/`)) await walk(path) }`，沒有排除 submodulePaths。U54 (1) 的 submodule 只有 kept.txt（upgrade-move-stops.test.mjs:595、609-615），測不到這條路徑。
- Impact: 多出誤導的 alias 行，叫老師「用 git mv 改成追蹤的名稱」。
- Suggested fix: walk 跳過 submodulePaths（以及它們底下的路徑），並在 U54 (1) 的 submodule 裡加一個 README.md 當作案例；規格的 Discovery 也一併補上這句。

#### B-06 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:165-169、191-207`
- Requirement: RC5（traceability.md:1525：exists by lstat (any kind), or is tracked, or a parent inside the range exists and is not a directory）；E4 提到 RC5 的「is tracked」
- Summary: destinationBlocked 只實作了 lstat 子句和父目錄子句，沒有「is tracked」子句，註解自己也寫「RC5's two clauses」。目前 tracked 的目的地是由 transform 的 target-exists 擋下（見 B-01、B-02），所以這個缺口暫時沒有表現出來；一旦依 B-01 或 B-02 修正，tracked 但磁碟上不存在的 `to` 就不會被 RC5 擋下。
- Evidence: rangeChecks 沒有傳 tracked 給 destinationBlocked；第 191 行註解是「RC5's two clauses」。
- Impact: 潛在缺口；跟 B-01、B-02 的修法連動。
- Suggested fix: RC5 加上 trackedSet.has(op.to) 子句。

#### B-07 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:175-181`
- Requirement: U-§4 Codes added（traceability.md:1552：UP-E11 的條件也涵蓋 8a 的讀取或 lstat 錯誤）；D142
- Summary: RC3 的 P-4 集合在 8a 內用 listFilesRecursive 讀 B′ 與 T，沒有經過 at() 包裝，讀取錯誤會以原始錯誤拋出，最後變成 CW-E14 的 unexpected error，而不是 UP-E11（或 step 7 的 CW-E09）。覆蓋率表已經把它列為沒有任何列釘住的呼叫點；其他 at() 呼叫點（walk 對 platform 的 readdir/lstat、連結的 stat、D125 的 hasSymlinkInPath 和 existsByLstat、RC1、RC5）也都沒有測試。
- Evidence: 程式 `...(await listFilesRecursive(deps.fs, baseDir)), ...(await listFilesRecursive(deps.fs, targetDir))` 沒有包 at()；ticket 的 wave 9 第 11 列與 Coverage report 的 stops 列都寫明這些呼叫點沒有被測試釘住。
- Impact: 錯誤碼跟規格不一致（機率低）；at() 包裝點沒有回歸保護。
- Suggested fix: 決定 B′/T 的讀取錯誤要算 UP-E11 還是 CW-E09 並據此包裝，再為各個 at() 呼叫點補至少一個 failAt 案例。

#### B-08 · low · confidence 低（規格本身有歧義）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:24-39`
- Requirement: Discovery 的 Gitlinks（traceability.md:1490-1491，gitlink → submodule）與 D139（目錄 → UP-E11）
- Summary: 如果 gitlink 的路徑剛好長得像頁面（例如 submodule 叫 platform/notes.md），讀取迴圈 lstat 會看到目錄，直接拋 PlanningError('not a regular file')，結果是 UP-E11，submodule 行不會印出。規格對這種情況兩種讀法都說得通。
- Evidence: 讀取迴圈只用 isPage(path) 判斷，沒有先排除 submodulePaths。
- Impact: 這種罕見情境下，錯誤碼和補救建議不準確。
- Suggested fix: 讀取迴圈跳過 submodulePaths，交給 gitlink 掃描或 RC2 處理；或在規格裡明訂以 UP-E11 為準。

#### B-09 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/layout-move-range.mjs:39`
- Requirement: 雙語輸出（U64、language.md）；D139 只規定 UP-E11 要指名路徑，沒有規定細節文字
- Summary: D139 非一般檔案的 UP-E11 細節是寫死的英文 'not a regular file'，在 --lang zh-TW 時會原樣出現在繁體中文訊息裡。不過 0006 的 UP-E11 細節本來就是英文的 fs 錯誤訊息。
- Evidence: 程式 `throw new PlanningError(path, 'not a regular file')`；U154 (b) 只比對了訊息開頭。
- Impact: 純外觀問題。
- Suggested fix: 可以接受，或為這個細節加上 zh-TW 對照。

#### B-10 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-when.test.mjs:212-238；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:510-532`
- Requirement: D96：side 的檢查順序是 target (7a)、base (7b)、range (8a)，先失敗的 side 就結束執行
- Summary: 生產程式的順序是對的（7a 在 upgrade.mjs:512-520，7b 在 524-532），但沒有測試釘住「7a 先於 7b」。U10 的四種組合裡 B 都是合法的 LB 或 NT，7b 不會失敗，就算把 7a、7b 對調，測試也照樣通過。U148 只釘住了 base 先於 range。
- Evidence: U10 的 combos 是 LB/LB、LB/NT、NT/LB、NT/NT，沒有「T 是舊版面、同時 B 會讓 7b 失敗」的案例。
- Impact: 順序退化時沒有回歸保護。
- Suggested fix: 補一個 T 是舊版面、B 帶 orphan 的案例，斷言只有一行 target-layout、沒有 base 行。

#### B-11 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:1076-1080`
- Requirement: U57（AC-47）
- Summary: U57 的計畫案例需要區分大小寫的檔案系統，在本機一律 skip，從沒看過它 red 或 green，只能等 CI 的 ubuntu 執行。本機跑的是 local model 的替代案例。Ticket 已經揭露這點。
- Evidence: 程式 `if (await isCaseInsensitive()) ctx.skip(...)`；Comments wave 9 第 9 列、close entry 都寫明。
- Impact: 分支推上去之前，U57 實際上沒有被驗證。
- Suggested fix: stage 8 或 PR 時確認 CI 的 ubuntu 執行有跑到並通過這個案例。

#### B-12 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/.proj.specs/0010-primary-locale-layout/traceability.md:2545`
- Requirement: E3 (b)、(c)（RC4 在 op 路徑上不呼叫 git；CW-E14 涵蓋的是 walk、D125、RC6 這三處的呼叫）
- Summary: matrix 的 U63 格子還寫著「git check-ignore of RC4/RC6 exiting 128」，沒有跟著 E3 改成 walk、D125、RC6。Revision 2.9 的說明只提到 Step 8 和 Discovery 兩處沒有重寫，沒提到這一格。
- Evidence: traceability.md:2545 的 U63 列；revision 2.9 說明在 traceability.md 文末。
- Impact: 文件跟實作、測試（U63 (a)–(f)）不同步。
- Suggested fix: 把 U63 格子改成「walk、D125、RC6 的 check-ignore」，或在 revision 說明裡一併註明。

#### B-13 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-stops.test.mjs:14、49`
- Requirement: Test plan Conventions：每一行期望輸出都要在測試裡寫成完整字面值，不能呼叫 messages.mjs 來組
- Summary: E14 helper 用的是從 ../src/text.mjs 匯入的生產端 jsonValue 來產生期望字串（不是 messages.mjs，但仍然是生產端的程式碼）。對一般 ASCII 路徑結果相同，但 jsonValue 如果退化，期望值會跟著一起變。
- Evidence: 程式 `import { jsonValue } from '../src/text.mjs'`，以及 `const E14 = (token, path, to) => `${RANGE_HEAD} (${token}): ${jsonValue(path)}...``。
- Impact: 跳脫規則的獨立驗證變弱（E6 的案例另有字面值斷言，影響有限）。
- Suggested fix: 一般路徑的期望值直接寫成雙引號字面值。

### Spec · C (9 findings: 0 high, 1 medium, 8 low)

Group: destinations, modes, mismatches (U70-U85, U149, U32, U40-U49)

Coverage: 審查範圍是 group C：U70–U85、U149、U32（AC-48，D102 mode）、U40–U46、U48、U49（AC-46、AC-50）、0006 M5–M12 與 P-2 套用到搬家路徑，以及「既有 upgrade-*.test.mjs case 不變」這條契約。讀過的檔案：/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0081-src.diff 全文，以及 /private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0081-test.diff 中的 helpers/move-fixtures.mjs、upgrade-aliases／upgrade-messages／upgrade-report 的修改、upgrade-move-merge.test.mjs 全文、upgrade-move-mismatch.test.mjs 全文、upgrade-move-report.test.mjs 的 U48 單元測試。HEAD 上另外讀了 merge-plan.mjs（pre-check、classify、planMerge、parent check）、merge-apply.mjs（write／delete loop）、upgrade.mjs:600-716、layout-move.mjs:300-420，以及 traceability.md 的 D94、D101–D104、U-§1 vocabulary（o′、introduced mismatch）、Step order amended、Overridden contracts › Area U、U32／U40–U49／U70–U85／U149 各列，spec.en.md 的 AC-45–AC-51；ticket 讀了測試計畫的 Criterion 2、3、5、契約列、wave 0–7 與 11 的 Comments，以及 stage 5 close。

對照結果：U32、U40–U46、U48、U49、U70–U85、U149 每一列在正式程式碼裡都有對應的實作（o′ 透過 movedContent；8c 的合併在 applyMerge 的 writeMap 完成，merge 寫入只換掉 content、保留 move 的 mode；M6 在 destination 不 unlink；introduced 過濾比對 brief、key 與 deepEqual 的值對；R3 先依 path 再依 key 排序並 escape），也都有測試。沒找到實作偏離規格列的問題，以上 findings 都是低嚴重度的偏離、覆蓋缺口、註解問題或規格模糊處；C-6 是唯一可能讓老師看到錯誤 UP-A16 的情況，信心低，需要使用者裁決語意。

限制：這個環境沒有 shell，所以沒有執行任何 vitest，「既有 case 全數通過」只能依 ticket 裡 suite step 的紀錄（1088 passed）與 diff 判讀。沒辦法用 git 確認 worktree 乾淨、確認沒有未追蹤檔，也沒辦法比對 test/fixtures/layout-move/selected-excerpts/ 兩個檔案的位元組是否等於 `git show v3.1.1:…`。docs diff（GLOSSARY、README、traceability）不屬於 group C，沒有細讀。8a 的 discovery 與 RC1–RC6、7a／7b、range.json 與 R6 文字屬於其他 group，只在影響本組的範圍內讀過。

#### C-1 · low · confidence high（不可達的判斷）；偏離本身為 high

- Where: `create-wxl/src/merge-plan.mjs:403-407, :525`
- Requirement: U-§1 o′ 定義；D94「only o is read through the move plan (o′)」
- Summary: o′ 在 move op 的 `from` 路徑上沒有依 U-§1 定義讀成「不存在」，仍然從磁碟讀 o。
- Evidence: traceability.md:1351 定義 o′：「absent when p is a move op's `from`」。planMerge 的 movedContent 只登錄 move/declare 的 `to` 與 strip 的 `path`（merge-plan.mjs:403-407），`from` 仍走 `readFileOrNull`（:525）。目前碰不到，原因有三：`from` 一定是舊版面頁面；7b 之後 B′ 沒有舊版面頁面（upgrade.mjs:524-557）；7a 讓 T 不含舊版面頁面（upgrade.mjs:512-520），而 archive 只收 file/dir（archive-rules.mjs:150-154）。所以 b′ 與 t 都不存在，P-2（merge-plan.mjs:455）會在讀 o 之前就略過這個路徑。
- Impact: 目前沒有可觀察的行為差異。日後如果 7a 的判斷放寬，或 T 在 `from` 路徑上有檔案，merge 會拿磁碟上老師原本的頁面當 o，而不是 spec 規定的「不存在」，可能在已排入刪除的 `from` 上又寫回檔案。
- Suggested fix: 在 movedContent 為每個 move op 的 `from` 登錄 null，或加註解說明為什麼碰不到，並補一個 guard 測試。

#### C-2 · low · confidence high

- Where: `create-wxl/test/upgrade-move-merge.test.mjs:159-201（U32）；create-wxl/src/merge-apply.mjs:128, :180`
- Requirement: D102；AC-48「moved files keep their mode」；U32
- Summary: U32 只驗了 0644 與 0755 兩種來源 mode，攔不到「只搬執行位元」的錯誤實作；D102 要求的是整組權限位元（& 0o777）。
- Evidence: D102（traceability.md:161）：「A moved file takes its source's permission bits (`lstat` mode & 0o777)」。U32 (1)/(2) 的來源只有 0o644 與 0o755。如果 applyMerge 改成 `op.mode & 0o111 ? 0o755 : 0o644`（7b 在 upgrade.mjs:543 給 B′ 用的正是這種寫法），U32 兩個 case 仍然全綠。正式實作（merge-apply.mjs:128 `op.mode & 0o777`，:180 `chmod(tmp, op.mode)`）目前是對的。
- Impact: 只是測試保護不足，目前行為正確。日後有人把 move 寫入的 mode 處理「統一」成 7b 的寫法，0o600、0o640、0o664 這類來源 mode 就會被默默改掉，D102 失效，卻沒有測試會失敗。
- Suggested fix: U32 加一個 case，來源 mode 用 0o640 或 0o600，並斷言目的地是同一個值。

#### C-3 · low · confidence high

- Where: `create-wxl/src/merge-apply.mjs:1-14（檔頭）、:102-110（applyMerge JSDoc）`
- Requirement: Overridden contracts › Area U「Step 9」列（C-5、D105）與「0006 M5」列（D102）；契約 reading row
- Summary: merge-apply.mjs 的檔頭與 JSDoc 沒有完整寫出「Overridden contracts › Area U」的 Now 欄：決策編號標錯、缺 D102 的說明、函式簽名過時。
- Evidence: 契約列（traceability.md:1784）的 Now 欄是：刪除與寫入清單出自 C-5，`range.json` 依 D105。檔頭卻寫「T-0081 (D105): deletions include every move op's `from`; writes include …」，把 D105 掛在 step 9 的刪除與寫入清單上。檔頭第 3-7 行講 M5 mode 的段落也沒提搬家目的地改取來源 mode（D102，:180 的 `chmod(tmp, op.mode)`）。JSDoc 仍寫 `applyMerge({ deps, guard, rangeRoot, ops, upstream }) -> { ok: true }`，缺 `moveOps`、`appendPrimaryLocale`，也沒寫會回傳 `primaryLocaleWritten`。
- Impact: 只是文件與註解問題。stage 6 的 reading row 要求每則註解寫出 Now 欄；決策編號錯了，之後追溯時會指到錯的決策。
- Suggested fix: 檔頭改成「T-0081 (U-§4 step 9, C-5) … then `range.json` (D105 append)」，補一句 D102（move 目的地取來源的 `mode & 0o777`）；JSDoc 補上新參數與回傳欄位。

#### C-4 · low · confidence medium

- Where: `create-wxl/test/upgrade-move-merge.test.mjs:225-248（'M6 at a stripped brief (addition, D94)'）；create-wxl/src/merge-apply.mjs:132-136`
- Requirement: AC-48、D94；ticket 契約列「Added: exactly …」（檔案範圍內允許，但沒有對應列）
- Summary: 計畫外新增的測試把「strip 路徑遇到 0006 M6 時刪除翻譯說明頁」這個解讀固定下來了，但 traceability 沒有對應的列。
- Evidence: D94（traceability.md:153）只寫「an 0006 M6 at a destination drops the move op's write and adds no disk delete」；strip 的 `path` 不是 destination。wave 5 的 Comments 自己記錄了這是 addition（「the parent may drop the describe」），stage 5 收尾的 reviewer 也指出計畫沒有這列。實作在 merge-apply.mjs:135 對每個 merge delete 都 `writeMap.delete`，strip 路徑的 unlink 保留下來。
- Impact: 這個行為可以從「a merge op at the same path replaces it」推出來，算合理。但它是規範沒有明寫、只由測試固定的行為；之後 spec 若改寫 D94，這個測試和實作可能跟 spec 互相矛盾，追溯表上也找不到出處。
- Suggested fix: 請使用者裁決：在 traceability 補一列（或在 D94 補一句「strip path 的 M6 會刪除磁碟上的翻譯說明頁」），或移除這個 describe。

#### C-5 · low · confidence medium

- Where: `create-wxl/src/merge-apply.mjs:132-143；create-wxl/src/merge-plan.mjs:262-277（classify）`
- Requirement: AC-48「each destination ending as 0006's row for it says」；D94
- Summary: D94 在每條路徑上各自套 0006 的列，英文說明頁的目的地和 `challenge.yaml` 可能落在不同的列，結果留下一份沒有題目宣告的說明頁，或一份沒有說明頁的 `challenge.yaml`。沒有任何列覆蓋這種混合結果。
- Evidence: 例 1：上游在 T 刪掉題目 s，老師只改了英文說明頁內文。英文目的地是 o′≢b′、t 不存在，走 M8（UP-A3，保留）；declare 的 o′≡b′、t 不存在，走 M6，`challenge.yaml` 不寫入（merge-apply.mjs:135）。結果是 `platform/en/challenge/s/index.md` 存在，卻沒有 `challenge.yaml`。例 2 反過來：老師只改了宣告，結果留下孤立的 `challenge.yaml`。U76–U78 只驗單一路徑。
- Impact: 這是照 D94 字面推出來的結果，不算實作偏離 spec。但升級後的靶場可能過不了 build 或 validate，老師在報告裡只看得到 UP-A3，看不出題目宣告被拿掉了。
- Suggested fix: 請使用者決定：接受（在 README 或 R4 說明 UP-A3 之後要自行補宣告），或新增規則把同一題目的 move 與 declare 綁在一起處理；兩種都應補一列測試。

#### C-6 · medium · confidence low

- Where: `create-wxl/src/upgrade.mjs:692-702`
- Requirement: AC-46；D104；U-§1「introduced mismatch」
- Summary: 「introduced mismatch」的過濾只跟 `baseMove.mismatches` 比對。不是 crossing run 卻搬了老師的靶場時（B 已是新版面，例如 U9 那種給錯 `--from`），上游自己的 `selected-excerpts` `source_files` 不一致會被當成老師造成的，報成 UP-A16。
- Evidence: B 是新版面時，`planLayoutMove(B)` 回傳 `mismatches: []`（layout-move.mjs:314-316），所以過濾器不會排除任何一筆。D104（traceability.md:163）寫「for selected-excerpts the base's own `source_files` mismatch is not reported」；vocabulary（:1353）寫「B, before its transform, does not hold the same mismatch: B has no English brief or no L brief for s …」。新版面 B 有沒有「English brief／L brief 的 pair」，原文沒定義。U9、U151 的 fixture 都沒有 selected-excerpts，也沒有翻譯說明頁的不一致，這種情況完全沒測到。
- Impact: 老師用 v3.0.0 建的靶場在 U9 情境下，會多看到一行不是自己造成的 UP-A16，跟 AC-46「exactly for introduced mismatches」的意思可能衝突。
- Suggested fix: 請使用者裁決 B 為新版面時的語意。如果要排除上游自己的不一致，可以在 B 不是舊版面時，改用 T 或 B 的 challenge.yaml 與翻譯說明頁組出 pair 來比對；無論結論如何，都補一列 run 測試（U9 形狀加 selected-excerpts）。

#### C-7 · low · confidence low

- Where: `create-wxl/src/upgrade.mjs:692-702；create-wxl/src/upgrade-report.mjs（buildR6Lines）`
- Requirement: AC-46、AC-50（報告內容）；D104
- Summary: 翻譯說明頁之後被 0006 M6 刪掉時（上游刪了那份翻譯，或整個題目），R3 仍然列出它的 UP-A16，R6 也仍然列出「(declaration removed)」，指向一個執行後已經不存在的檔案。
- Evidence: UP-A16 的 attention 直接取自 `rangeMove.mismatches`，沒有參考 merge 的結果。merge-apply.mjs:135 會丟掉 strip 的寫入，並刪除該檔（見 C-4 的測試）。spec 對這種組合沒有說明（U76 只說 R6 仍然列出 move）。
- Impact: 報告會讓老師去找一個已經被刪掉的翻譯說明頁；資訊雖不算錯，但會誤導。
- Suggested fix: 請使用者決定是否接受；若接受，在 traceability 或 README 註明。

#### C-8 · low · confidence medium

- Where: `create-wxl/src/merge-plan.mjs:361-382, :399-401；create-wxl/src/upgrade.mjs:578`
- Requirement: Overridden contracts › Area U「Step 8」列（只寫 8a 先跑、讀 B′/o′）；ticket 契約列「change only as stated」
- Summary: `readIndex` 拆出來之後，0006 原本「B、T 的列舉與兩個 ls-files 呼叫一起 settle、依陣列順序取第一個 rejection」的行為改變了。
- Evidence: 改之前，planMerge 用一個 settleAll 包住四個呼叫：listFilesRecursive(B)、listFilesRecursive(T)、ls-files -z、ls-files -s -z，等全部 settle 後才丟出第一個 rejection。改之後，`readIndex` 先執行兩個 git 呼叫（upgrade.mjs:578），接著跑 8a，最後 planMerge 才列舉 B′ 與 T。B 列舉和 ls-files 同時失敗時，回報的錯誤從 B 列舉的錯誤變成 ls-files 的 CW-E14；而且 8a 的 RC3（layout-move-range.mjs:184-185）會先列舉一次 B′／T，原始錯誤以 CW-E14 冒出。
- Impact: 只差在兩種失敗同時發生時先回報哪一個。現有 `upgrade-ignored.test.mjs` 的 ls-files 測試仍然通過。「Overridden contracts」沒有列這項變更，所以算是契約表外的變動。
- Suggested fix: 在 planMerge 或 readIndex 的註解記下這個先後順序的改變，或在 Overridden contracts 補一句；不改行為也可以，但要記錄下來。

#### C-9 · low · confidence high

- Where: `create-wxl/test/upgrade-report.test.mjs:404（test diff 3892-3893）`
- Requirement: ticket 最後一條 AC：every existing `upgrade-*.test.mjs` case passes unchanged except the named fixtures
- Summary: 既有測試除了 codes 清單，標題也一起改了（「24 codes (E01-E11, I01, A1-A12)」改成「31 codes (E01-E14, I01, A1-A16)」）。
- Evidence: ticket 契約列寫「the '24 codes' case lists every code including UP-E12–UP-E14 and UP-A13–UP-A16」；Overridden contracts（traceability.md:1792）寫「Updated to the full list」。改標題是跟著清單改的自然結果，計數也對（14+1+16=31）。其他兩個既有檔案的修改都在範圍內：upgrade-aliases 只改了 U69 (b)/(e) 的路徑，`NFC_NAME` 只有 (b) 用到；upgrade-messages 只在 UP_ARGS 加了 UP-E14 與 UP-A16。
- Impact: 幾乎沒有影響；列出來是為了讓「每個既有 case 都沒改」這項驗收有完整的紀錄。
- Suggested fix: 在 stage 6 的處置表記一筆「標題隨清單更新」即可。

### Spec · D (12 findings: 0 high, 0 medium, 12 low)

Group: `range.json`, restore, signals, GLOSSARY, README, contract comments (U90-U94, U140, U143, U120-U124, U135, U137)

Coverage: 審查範圍：group D（U90–U94、U140、U143、U120–U124、U135、U137，以及 Area U 契約列的註解部分）。base 為 f44a364，HEAD 為 128bfaf，在 worktree /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081 內讀 HEAD 的檔案，三份 diff 也都讀過。我這邊只有 Read／Grep／Glob，沒有 shell，所以沒有跑 vitest 或 glossary.test.ts。測試通不通過，依據的是 ticket 的 wave 11 和 stage 5 suite 紀錄，不是我驗證的結果。

逐項結論（確認 = production 路徑和測試都符合；行號是 HEAD 的檔案行號）：

- U90 確認：merge-apply.mjs:43-60、:79。U-§1 表的六種情況都符合，測試在 upgrade-move-record.test.mjs:86-111。
- U91 確認：merge-apply.mjs:48-56，`__proto__` 保持 own key，`primaryLocale` 排最後；測試在同檔 :113-131。形式上的落差見 D-5。
- U92 確認：merge-apply.mjs:79 用 own-key 判斷，null／'fr'／{} 都保留；測試 :133-153。
- U93 確認：upgrade.mjs:647，B 不是舊版面時 append 為 false；測試 :24-45。
- U94 確認：merge-apply.mjs:194，range.json 在所有寫入之後才寫，失敗會提早 return；測試 :59-84。
- U140：程式和報告部分確認（測試 :155-189，R6 不印 record 行的判斷在 upgrade-report.mjs:117）。VM10／hook 是引用其他測試，沒有在這裡跑，見 D-9。README 的說明見 U137。
- U143 確認：0006 的 J4 先擋下，不會下載；測試 :47-57。
- U120 確認：upgrade-move-restore.test.mjs:161-187。測試用 U85 fixture 加上 scratch.local 這個被忽略的檔案，驗了 porcelain 為空、每個檔案等於 HEAD、目的路徑和 challenge.yaml 都消失。
- U121 確認：同檔 :192-247，所有 from 都 unlink 之後，第一個 rename 失敗得到 UP-E09，接著還原檢查通過。
- U122 確認：同檔 :249-288，SIGTERM 得到 UP-E09，exit 130；guard 在 merge-apply 每次 delete 之後檢查。
- U123 確認：同檔 :32-80，包含 step-8 checkpoint 和 7b 寫入時兩種情況。B′ 目錄被移除是由 expectNW 的 tmpRoot 殘留檢查涵蓋。
- U124 確認：upgrade.mjs 的 7a（:516-519）、7b、8a 每條 UP-E14 路徑都會呼叫 cleanupTmpDirs。測試靠 expectNW 涵蓋（U10、U60、U50 case 1）；8a 停下時 merge-inputs 目錄還沒建立。
- U135 確認：GLOSSARY.md:384（設定紀錄）一字不差包含「從舊版面的上游版本升級而搬家、而且還沒有記主語系的靶場，會記成英文」，舊句「主語系目前由老師自己記進去」已改成「其他情況的主語系由老師自己記進去」。GLOSSARY.md:446（搬家）有一句同時包含「從舊版面的上游版本升級」「搬家」「還沒記主語系」。兩個條目都沒有說「所有搬了家的靶場都記 en」。glossary.test.ts 我沒有跑。
- U137：README.en.md:224-230、README.md:217-223 九項都有，兩種語言都有；指向「Moving to the locale folders」（README.en.md:266）和「搬到語系資料夾」（README.md:257）的標題確實存在。用語和是否互相矛盾的問題見 D-1 到 D-4（全部 low）。
- 契約列的註解部分：planMerge JSDoc 確認（merge-plan.mjs:384-398，o′ 的細節見 D-10）；M5 註解確認（:539-541）；merge-apply 檔頭確認（:13-14）；step 7 註解部分確認，見 D-6；buildRangeJson 註解確認（merge-apply.mjs:37-42）；messages.mjs UP-A1 上方的註解確認（:302-306，小瑕疵見 D-11）。契約列以外的既有註解有被改動，見 D-8；applyMerge 的 JSDoc 過時，見 D-7。

不在這次範圍：U1–U85、U100–U116、U130–U154 的其他列，以及 7b、8a 的檢查邏輯（RC1–RC6、mismatch 判定），這些都只是順帶讀過，沒有評等。

#### D-1 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:227, :228, :230（對照 README.md:220, :221, :223）`
- Requirement: U137／AC-54：「no sentence contradicts D91–D106」；V-7 兩種語言內容一致；D91（「--from <version> / --from <commit> alike」）；U-§1 crossing run 的定義是「B 在舊版面」
- Summary: 英文 README 把條件寫成「old-layout upstream *release*」，但實作只看 B 的內容（upgrade.mjs:647 `appendPrimaryLocale: baseMove.legacy && rangeMove.legacy`，upgrade.mjs:709 `crossing: baseMove.legacy`），所以 base 是 `--from <commit>`、而且不是發布版的舊版面 commit 時，也會寫入 `primaryLocale: "en"`、也會印 R4 的兩行。照英文 README 的字面讀，這種情況反而落在第五點（「not from an old-layout release … keeps its primary locale」），跟實際行為相反。中文版寫的是「上游版本」，沒有限定是發布版，兩種語言的範圍因此不一樣。
- Evidence: README.en.md:228 "only when three things hold: the upgrade is from an old-layout upstream release, …"；README.md:221 「從舊版面的上游版本升級」；U90 第 (1)、(4) 例用 `--from <BASE_COMMIT>` 也寫入 en（upgrade-move-record.test.mjs:91–94）。
- Impact: 老師如果用 `--from <commit>` 從非發布版的舊版面 commit 升級，看英文 README 會以為主語系不會被記成 en；而且英文和中文 README 講的不是同一件事。
- Suggested fix: 英文改成「from an old-layout upstream version」（或直接說「when the base is on the old layout」），和中文的「上游版本」對齊。

#### D-2 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:249（對照 README.md:240）`
- Requirement: D105（升級在 crossing 且搬了老師靶場時寫入 `primaryLocale: "en"`）；U137「no sentence contradicts D91–D106」
- Summary: 設定紀錄那一節還寫著「Until epic 0011 no tool does this for you: a teacher chooses the primary locale by editing the file.」，但這張 ticket 之後，升級在 D105 的三個條件都成立時就會替老師記下 `en`。英文版的「no tool does this」跟 D105 直接衝突。中文版寫的是「老師要改主語系，就自己編輯」，講的是「改」，衝突比較小。這句不在這次 diff 裡（既有文字），也不在升級那一節，所以照 U137 的字面範圍可能不算；為了涵蓋完整還是列出來。
- Evidence: README.en.md:249；merge-apply.mjs:79 在符合條件時 append `primaryLocale`。
- Impact: 英文讀者會以為沒有任何工具會動到 primaryLocale，跟升級的實際行為不一致。
- Suggested fix: 改成「Apart from the upgrade's one case above, no tool …」，或是換成中文版「改主語系」的語意。

#### D-3 · low · confidence 低

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:227；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:220`
- Requirement: U-§4「report R4」：crossing 那一行只在 crossing run「而且」R3 有 UP-A12 時才出現（U103）；redirects 那一行則是每個 crossing run 都有
- Summary: README 說「the report's R4 adds two lines」，沒有附條件。實作（upgrade-report.mjs buildR4Lines）的 crossing 行需要 `attention` 裡有 UP-A12。Further Notes 說 crossing run 一定會報 UP-A12，實務上差異不大，但嚴格來說 README 漏了這個條件。
- Evidence: upgrade-report.mjs 的 `if (crossing && attention.some((item) => item.code === 'UP-A12'))`；U103 的 (yes, no) 組合只印 redirects 那一行。
- Impact: 幾乎沒有影響：只有在 B′ 和 T 的 anchor 全部相同這種人工情境（例如 U111）下，README 和實際輸出才會不一樣。
- Suggested fix: 可以不改；要精確的話就補上「(the first only when R3 lists UP-A12)」。

#### D-4 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.en.md:224；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/README.md:217`
- Requirement: U-§1「the transform」：翻譯說明頁只保留 kept groups（拿掉「所有」宣告 group）；UP-A16 文字「no value where the English brief had none」
- Summary: README 寫「removes those keys from the translation briefs」／「從翻譯說明頁刪掉同樣的 key」，意思是只刪英文說明頁有的那些 key。實際上 strip 會把翻譯說明頁所有非 title/description/layout 的 key 都拿掉，英文說明頁沒有的 key 也一樣。同一段後面的 UP-A16 說明有補到一部分，但「those／同樣的」這個說法不準確。
- Evidence: README.en.md:224「removes those keys」；README.md:217「刪掉同樣的 key」；U-§1 transform「rewrites it with only its kept groups」。
- Impact: 老師可能以為翻譯說明頁上英文沒有的宣告 key 會被留下。
- Suggested fix: 改成「removes every declaration key from the translation briefs」／「從翻譯說明頁刪掉所有題目宣告的 key」。

#### D-5 · low · confidence 高（形式不同），低（實際影響）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-apply.mjs:56, :59`
- Requirement: traceability U-§4「`range.json` after the plan, amended」：append `primaryLocale` 時「defined as an own property, as `buildRangeJson` does for `__proto__`」
- Summary: 有 `upstream` 的分支用 `next.primaryLocale = 'en'` 直接賦值，沒有 `upstream` 的分支用物件字面值展開，都沒有照規格的寫法用 `Object.defineProperty`。正常情況下結果相同（都是 own、enumerable，也是最後一個 key），U90／U91 也通過，但實作方式和規格文字不一致。
- Evidence: merge-apply.mjs:56 `if (appendPrimaryLocale) next.primaryLocale = 'en'`；同檔 :49 對其他 key 用的是 `defineProperty`。
- Impact: 除非 `Object.prototype` 被汙染、出現 `primaryLocale` 的 setter，否則不會有差別。
- Suggested fix: 改用 `Object.defineProperty(next, 'primaryLocale', {value:'en', enumerable:true, writable:true, configurable:true})`；不改的話就請使用者裁定這樣算符合規格。

#### D-6 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/upgrade.mjs:389-392`
- Requirement: Overridden contracts › Area U，第 2 列（`runUpgradeBody` 的 step 7 註解）Now 欄：「7a (`target-layout`) and 7b (B's transform) after both pristine ranges are built」
- Summary: 新加的註解寫「Both come after the repeated checks above and before step 8」。但 repeated checks 在這段註解的「下方」（upgrade.mjs:437-459；上一段既有註解本身也寫「(below)」）。另外，註解沒有照 Now 欄說明 7a／7b 是在「兩個 pristine range 都建好之後」才執行（實際程式在 :510 之後，也就是 applyPristine 之後）。ticket wave 11 寫「(f) step 7 comment already at its Now column, left」，這個判斷不完全成立。
- Evidence: upgrade.mjs:386-387「repeating step 6's checks … (below)」；:391-392「Both come after the repeated checks above」；7a 在 :510。
- Impact: 只影響註解的準確度，維護的人可能誤判 7a／7b 的位置。
- Suggested fix: 改成「after both pristine ranges are built (below), and before step 8」。

#### D-7 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-apply.mjs:102-111`
- Requirement: Overridden contracts › Area U 第 4 列（merge-apply 的 step 9 契約，包含 D105）；註解要和行為一致
- Summary: 檔頭註解已經更新，但 `applyMerge` 的 JSDoc 還寫 `applyMerge({ deps, guard, rangeRoot, ops, upstream }) -> { ok: true }`，沒有提到新加的 `moveOps`、`appendPrimaryLocale`，也沒有提到回傳值的 `primaryLocaleWritten`。upgrade.mjs:711 依賴這個欄位決定要不要印 R6 的 primary-locale 行。
- Evidence: merge-apply.mjs:102 的 JSDoc 對照 :111 的簽章，以及 :99 的回傳。
- Impact: 只影響文件：讀 JSDoc 的人不會知道 D105 的旗標和回報欄位。
- Suggested fix: 在 JSDoc 補上 `moveOps`、`appendPrimaryLocale` 和 `{ ok: true, primaryLocaleWritten?: true }`。

#### D-8 · low · confidence 中

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-plan.mjs:358-364`
- Requirement: Overridden contracts › Area U 開頭：「Each changes only as stated; stage 6 rejects a change to any other test or comment.」
- Summary: 既有的 D10 註解「the plain `ls-files -z` call below」被改成「the plain `ls-files -z` call」，另外新增了 `readIndex` 的 JSDoc。這是把 index 呼叫抽成 `readIndex` 帶來的連帶修改，但不在 Area U 契約表列出的註解裡。照規則字面，stage 6 應該拒絕，或由使用者裁定。
- Evidence: src diff 第 442-444 行（`-  // the plain `ls-files -z` call below` → `+  // the plain `ls-files -z` call`）。
- Impact: 程序面的問題：契約表沒有記錄這次既有註解的修改。
- Suggested fix: 請使用者裁定要接受（並在 disposition 記一筆），還是在契約表補一列。

#### D-9 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/test/upgrade-move-record.test.mjs:155-189（U140）`
- Requirement: U140（Level: run）：「`pnpm challenge:validate <slug>` fails VM10 at `platform/zh-TW/challenge/<slug>/index.md` and the hook refuses its next commit (D64)」
- Summary: U140 的測試驗了 range.json 保留 zh-TW、R3 沒有提到 mine、R6 有七行而且沒有 record 行、mine 的 zh-TW 說明頁不存在。但沒有在這個升級後的樹上實際跑 VM10 和 hook，只引用了 Y31（tests/challenge-validate.test.ts:680-711）和 S76 (b)（tests/pre-commit-sh.test.ts:1914）。這是測試計畫 open item 4 已核准的做法；照 row 的字面算部分涵蓋。
- Evidence: ticket 第 265 列、第 359 行（open item 4）、第 597 行「Coverage cites Y31 … not run」。
- Impact: VM10／hook 的結果是推論出來的，沒有在升級產出的樹上端對端驗證；風險低，因為 validate 只看檔案樹。
- Suggested fix: 可以不改（計畫已核准）。如果要補，可以在根目錄測試裡用 U140 產出的樹形狀跑一次 challenge:validate。

#### D-10 · low · confidence 中（描述不完整），低（影響）

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-plan.mjs:395-397, :525`
- Requirement: U-§1 o′：「the move op's content when a move op writes p; absent when p is a move op's `from`; otherwise o」；Area U 第 3 列（planMerge JSDoc）
- Summary: JSDoc 和實作都只處理「move op 寫入的路徑 → 用 op 的內容」，沒有處理「`from` 路徑 → o′ 視為不存在」。`from` 路徑上的 o 還是從磁碟讀。因為 B′／T 在 `from` 上都不存在，兩種讀法分類出來的結果一樣（都是不做任何動作），所以只算 JSDoc 對 o′ 的描述不完整；契約 Now 欄（「the merge reads B′ and o′」）本身有寫到。
- Evidence: merge-plan.mjs:525 `o = movedContent.has(path) ? movedContent.get(path) : await readFileOrNull(...)`；movedContent 只放了 to／strip path。
- Impact: 目前看不出行為上的差異；以後如果 merge 表依 o 存不存在多加分支，可能會跟規格分歧。
- Suggested fix: 在 JSDoc 補一句「a move op's `from` reads as present on disk; equivalent here because B′ and T lack it」，或者在程式裡把 from 當成 null 處理。

#### D-11 · low · confidence 高

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/messages.mjs:302-306`
- Requirement: Area U「UP-A* texts take no fields」那一列（messages.mjs 在 UP-A1 上方的註解）
- Summary: 註解內容符合契約：UP-A16 不收欄位，R3 另外印 path 和 key。小瑕疵：註解寫「T-0027 increment 1 (… UP-A1-UP-A16; T-0081 added UP-A16)」，等於把 UP-A13–UP-A15 也算成 T-0027 加的（實際上是後來的 ticket）；第 304 行明顯超出其他註解行的寬度。
- Evidence: messages.mjs:302-304。
- Impact: 純註解，影響可以忽略。
- Suggested fix: 改成「UP-A1–UP-A12 (T-0027), later A13–A15, A16 (T-0081)」，並把那一行斷開。

#### D-12 · low · confidence 低

- Where: `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/GLOSSARY.md:384, :446；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081/create-wxl/src/merge-apply.mjs:79`
- Requirement: D105／AC-49「exactly when it had no such own key; an existing value of any kind is kept」；U135 第三個條件「還沒有記主語系」
- Summary: GLOSSARY 寫「還沒有記主語系」，實作和 AC-49 判斷的是「有沒有 own key」：`"primaryLocale": null`、`5`、`{}` 都算已經記了（U92）。英文 README 寫「has no `primaryLocale` yet」比較準。GLOSSARY 的說法可能讓人以為無效的值（例如 null）也會被補成 en。U135 指定的就是這組字面，所以這只算記錄，不算違反規格。
- Evidence: merge-apply.mjs:79 `!Object.prototype.hasOwnProperty.call(current, 'primaryLocale')`；U92 測試 null／'fr'／{} 都保留。
- Impact: 很小，只是詞彙解讀上的模糊。
- Suggested fix: 不用改（U135 指定了這組字面）；如果要更精確，可以在設定紀錄補一句「已經有 primaryLocale 這個 key（不論值對不對）就不改」。
