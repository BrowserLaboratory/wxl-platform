# Code review: T-0080 (stage 6)

Review surface: committed layer, base and merge-base `7a4d6dab782e16096895f706c978b19b2ff5d723`, HEAD
`e02ad2f72656583c6dff21af2e1a47f645371bc4`, branch `tickets/T-0080/zh-tw-reference-page-and-completeness-test`; two commits
(`6e77755`, `e02ad2f`), one captured diff file for the whole change (1238 lines, 19 files). The worktree was clean, so no
pending or untracked layer was reviewed.
Reviewers: `harness-reviewer` (Opus 5.5, high effort), read-only, one axis each (Standards, Spec), given the captured
diff file and tools limited to Read, Glob and Grep (no shell: nothing was executed, so claims about test results are
derived from reading, with the confidence each finding states). Findings are verbatim (in Traditional Chinese, as the
reviewers wrote them); they are not merged or re-ranked across axes. Dispositions are in
`code-review-T-0080-disposition.md` and the ticket's "Stage 6 review" section.

## Counts

| Axis | Findings | High | Medium | Low | Worst issue |
|---|---|---|---|---|---|
| Standards | 24 (STD-1 to STD-16, SMELL-1 to SMELL-8) | 0 | 6 | 18 | STD-1: the new zh-TW reference page translates "flag attempts" as 「旗標嘗試」, a rendering GLOSSARY.md's `flag` entry marks as always wrong |
| Spec | 18 (F1 to F18) | 0 | 1 | 17 | F1: the same sentence (zh page line 23) uses the rendering GLOSSARY.md bans, so it reads as the administrator's boolean field or the panel's disabled value, not the English meaning |

Total: 42. Medium in Standards: STD-1, STD-2, STD-3, STD-7, STD-8, STD-11.

## Standards
### Standards (24 findings: 0 high, 6 medium, 18 low)
Coverage and limits (the reviewer's own statement, verbatim):

~~~~text
審查軸：只看 STANDARDS。範圍是 base 7a4d6dab782e16096895f706c978b19b2ff5d723 到 HEAD e02ad2f72656583c6dff21af2e1a47f645371bc4 的已 commit diff，內容取自 parent 存好的 /private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0080.diff（共 1238 行，已全部讀完）和 t0080.log（2 個 commit）。我手上沒有 shell，沒有執行任何 git 指令或 vitest，所以 worktree 是否乾淨沿用 parent 的說法。

依據的標準：AGENTS.md、docs/agents/language.md、GLOSSARY.md（全文中與本 diff 相關的詞條）、docs/adr/0002 與 0008、docs/agents/workflow.md stage 5、docs/agents/issue-tracker.md，以及 /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.claude/skills/code-review/references/smell-baseline.md。AC 對照查的是 traceability.md:2966-2980 和 spec.en.md:616。

依指示沒有檢查已由工具負責的項目：大陸用語交給 prose-audit，所以「時間戳」「字碼點」這類用詞不另列；lint 也不檢查。

STD-16 屬於正確性問題，不在 standards 軸內，只為完整涵蓋而記錄。

STD-1 和 STD-6 指出的用語，在既有的 zh-TW/guide/notes.md 也有，屬於語料本來就不一致；這次 diff 只是把它複製到新頁面。

STD-12 牽涉到 T-0078 收尾時 status 沒有改成 done，這屬於另一張票的流程。

我沒有評論翻譯品質本身；依 D51 和 L40，散文要等第 6 階段由使用者審。
~~~~

#### STD-1 · medium · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:23
- Requirement: AGENTS.md「Read GLOSSARY.md before naming anything in ... a document」；GLOSSARY.md flag 詞條 `_Avoid_: 【舊義／已被挪用】旗標——翻譯 flag 時用它必錯`
- Summary: 新的繁中參考頁把 "flag attempts" 譯成「旗標嘗試」，用了詞彙表明文禁用的譯法。
- Evidence: 第 23 行：「請求、標頭、程式碼、筆記、旗標嘗試與草稿都會保留。」英文原文第 23 行為 `flag attempts`。GLOSSARY flag 詞條的正式用語是「flag」。既有的 zh-TW/guide/notes.md:102 也這樣寫，所以這是把既有的違規再複製一次，不是第一次出現。
- Impact: 對外頁面又多一處詞彙表判定「必錯」的用語，「旗標」在本 repo 另指管理者布林欄位與面板的停用值，學習者會混淆；也讓日後統一用語的範圍變大。
- Suggested fix: 改成「flag 嘗試」（或「提交 flag 的嘗試」）。notes.md:102 的同一問題另開項目處理，或在第 6 階段一併請使用者裁決。

#### STD-2 · medium · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:13
- Requirement: GLOSSARY.md slug 詞條：正式用語「slug（題目 slug）」，`_Avoid_: challenge id、challenge name、題目代號`
- Summary: 把 `challenge` 欄位說明裡的 "Slug" 譯成「代號」，用了詞彙表禁用的別名。
- Evidence: 第 13 行：「| `challenge` | 代號、標題，以及可取得的題目說明、難度、分類與後端 |」。英文第 13 行為 "Slug, title and available challenge description/..."。
- Impact: 讀者會以為這是題目的身分（永久編號）或某種 ID，但 slug 會跟著改名變動，詞彙表特別立這條就是要避免這種誤讀。
- Suggested fix: 改成「題目 slug、標題，以及……」。

#### STD-3 · medium · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:3
- Requirement: AGENTS.md「Read GLOSSARY.md before naming anything ...; update it in the same change that adds or changes a term」；GLOSSARY traffic log 詞條 `_Avoid_: 封包紀錄——沒有封包層，這裡只有請求與回應`
- Summary: 新頁面用「封包」稱呼匯出的 package，共 9 處（第 3、19、35、39、41 行）。這個中文名沒有詞條，而且和詞彙表為了「沒有封包層」而禁用的「封包」撞名；同一個概念在 notes.md 裡叫「匯出檔」或「檔案」。
- Evidence: 第 3 行「Markdown 內含相同的邏輯封包」、第 19 行「涵蓋除了這個欄位以外的整個封包」、第 41 行「封包絕不包含……」；zh-TW/guide/notes.md:108、:144 用的是「匯出檔」「一個檔案沒辦法既包含關於它自己的紀錄」。
- Impact: 對外語料多了一個沒登記的詞，同一件事在兩頁用不同的字；「封包」也容易讓人聯想到網路層的封包，而詞彙表明說這裡沒有封包層。
- Suggested fix: 改用 notes.md 已經在用的「匯出檔」（邏輯上的內容可說「匯出內容」）；如果決定保留「封包」，就在同一個 change 裡補上 GLOSSARY 詞條，並寫明和網路封包的區別。

#### STD-4 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:41
- Requirement: GLOSSARY site-wide clear 詞條：正式用語「全站清除」，`_Avoid_: 整機清除、整台機器的清除——同一台電腦上的其他瀏覽器不受影響，範圍說錯了`
- Summary: 「清除裝置上全部已存的作答內容」把清除範圍講成整台裝置，正好是詞彙表說「範圍說錯了」的那種讀法。英文原文 "on a device" 本身就有這個問題，譯文照搬了。
- Evidence: 第 41 行：「清除裝置上全部已存的作答內容會一併移除它的痕跡」。英文第 41 行："clearing all stored work on a device removes its traces"。
- Impact: 學習者可能以為痕跡跟著整台裝置走；實際上只限本站在這個瀏覽器裡存的資料。
- Suggested fix: 改成「全站清除會一併移除它的痕跡」；英文版是否也要修，交給使用者決定（D51 要求兩頁結構相同，但散文可以不同）。

#### STD-5 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:13
- Requirement: GLOSSARY engagement brief／brief page 詞條 `_Avoid_: 題目說明／challenge description——那指版面左欄那一塊區域`
- Summary: 把 "challenge description" 譯成「題目說明」。詞彙表把這四個字保留給版面左欄的區域，不能當成某段內容的名字；這個匯出欄位到底指左欄區域還是說明頁內文，從這次 diff 看不出來。
- Evidence: 第 13 行「可取得的題目說明、難度、分類與後端」。
- Impact: 可能和「說明頁」或「委託書」混淆，但用法也可能是對的，屬於模糊地帶。
- Suggested fix: 確認欄位實際存的是什麼：存摘要就寫「題目摘要」，存說明頁內文就寫「說明頁內文」；或在第 6 階段的散文審查中列給使用者看。

#### STD-6 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:23
- Requirement: GLOSSARY pentest notes 詞條 `_Avoid_: 裸用「筆記」`；activity trace 詞條的正式用語是「活動痕跡」
- Summary: 內容政策段落單獨用「筆記」，第 41 行也單獨用「痕跡」，沒有帶前綴。
- Evidence: 第 23 行「請求、標頭、程式碼、筆記、旗標嘗試與草稿」；第 41 行「描述『產生它的那次匯出』的痕跡」「那筆痕跡」。不過 notes.md:140、:144 也有單獨用「痕跡」的寫法，筆記頁已經有「## 活動痕跡」作為上下文。
- Impact: 影響小：上下文足以消除歧義，但和詞彙表的要求不一致。
- Suggested fix: 第一次出現時寫成「滲透筆記」「活動痕跡」，之後可以簡稱。

#### STD-7 · medium · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:312
- Requirement: AGENTS.md hard rule 2（coverage report table）；workflow.md stage 5 的 coverage table 欄位「Acceptance criterion」必須能回溯到 traceability；traceability.md:2972-2976 的 AC 對照表
- Summary: coverage report table 有兩列的驗收標準編號對錯了：D154 那列寫 AC-26，L38 那列寫 AC-24。
- Evidence: 第 312 行「| D154 redirect rule and `_redirects` | ... | AC-26 / D154 |」，但 traceability.md:2972 的 AC-26 只對到 L44（T-0079）；S24／S30（舊網址規則）分屬 AC-29、AC-30（traceability.md:2975-2976；spec.en.md:616 AC-29 也寫明 old-address section）。第 313 行「Regression T5, D49, L38 | ... | AC-24 / L38」，但 traceability.md:2969 的 AC-23 才是 L34–L39，AC-24 只有 L40–L42。
- Impact: 證據鏈指向錯誤的 AC：收尾時依 AC 對帳會把 D154 算成 T-0079 的 AC，AC-29／AC-30 和 AC-23 則看起來沒有這張票的覆蓋。
- Suggested fix: D154 那列改成「AC-29, AC-30 / S24, S30, D154」，L38 那列改成「AC-23 / L38」。

#### STD-8 · medium · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:306
- Requirement: workflow.md:113-115「When the ticket closes — the coverage report table. Now the numbers are real.」（Measured coverage 欄）
- Summary: coverage report table 的 Measured coverage 欄每一列都是 "not measured"，理由寫「no coverage provider installed」。workflow 要的是實際量測值，表格只列了測試數。
- Evidence: 第 306 行「| not measured (no coverage provider installed) |」，之後各列也都是「not measured」。
- Impact: hard rule 2 的第二張表實質上沒有提供覆蓋量測，第 6 階段無法用數字判斷新邏輯（markdownStructure、missingLocaleVersions、宣告掃描）有沒有分支沒走到。
- Suggested fix: 用 vitest `--coverage`（裝 @vitest/coverage-v8 需要使用者核准）量 tests/__helpers__/upstreamDecision.ts，並列出測試檔內 helper 的分支數；如果決定不量，就在 Comments 記錄這個偏離，並請使用者確認。

#### STD-9 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:314
- Requirement: workflow.md stage 5「Ticket records」：每一筆已驗證的主張都要能重現
- Summary: coverage table 的 S-§4.1 列寫「traceability.md revision 2.7」，但這次 diff 新增的是 revision 2.8（traceability.md:3601），Comments 第 325 行也寫 2.8。
- Evidence: 第 314 行「| S-§4.1 matrix revision | diff reading, `traceability.md` revision 2.7 |」；traceability.md 新增的標題是「## Revision 2.8 (2026-12-10, T-0080 stage 5)」。
- Impact: 第 6 階段依這列去讀 revision 2.7（那是 T-0078 的修訂），會讀錯版本。
- Suggested fix: 改成 revision 2.8。

#### STD-10 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:311
- Requirement: workflow.md stage 5 coverage table 應逐 seam 對應 test plan 的列
- Summary: coverage table 和 test plan 的列對不起來：test plan 的「0010-S6 primaryFolderLinks B71 plugin half」與「content (grep) L41, B78」兩列在 coverage table 裡沒有自己的列；primary-folder-links.test.ts 被併進 D154 那列；D124 列寫 upstreamDecision.ts「(no tests of its own)」，但 upstream-guard.test.ts 有三個 upstreamOnlyTitle 的單元測試；列出的宣告檔也少了 redirects.test.ts 和 locale-completeness.test.ts。
- Evidence: 第 312 行把 `tests/unit/site/primary-folder-links.test.ts (21)` 放在 D154 列；第 311 行「`tests/__helpers__/upstreamDecision.ts` (no tests of its own)」，但 diff 中 upstream-guard.test.ts:638、:642、:695 就是在測 upstreamOnlyTitle。
- Impact: B71 的 plugin half（AC-8）在 coverage 表上看起來被歸到 D154，追溯會混淆。
- Suggested fix: 新增 S6 B71 plugin half 與 L41/B78 content grep 兩列；修正 D124 列的描述和檔案清單。

#### STD-11 · medium · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:85
- Requirement: language.md「The single embedded `## 給使用者（zh-TW）` section carries what the user actually audits ... it is edited in the same pass」
- Summary: 這次在同一個檔案裡改了範圍（新增一條正式站的轉址規則、title helper 動到約 10 個既有測試檔、改成 T-0078 先合併），給使用者的繁中段落卻沒有更新，內容已經過期。
- Evidence: 第 85 行仍寫「這張票和 T-0079 沒有先後順序，所以不改同一個檔案」，但 Comments 記錄 T-0079 已在 cf00fbd 合併、T-0078 先合併，blocked_by 也清空了；段落沒有提到 `/zh-TW/reference/*  /reference/:splat  302` 這條新增的正式 redirect（D154 的結果），也沒有提到 traceability revision 2.8。英文 Context（第 31 行「Files shared with T-0079. The two tickets are not ordered」）同樣過期。
- Impact: 使用者靠這一段稽核意圖，會漏看這張票讓正式站多一條公開 302 規則，也會漏看它改了其他票的測試檔。
- Suggested fix: 更新繁中段落與 Context：說明 T-0078、T-0079 已合併；新增的轉址規則；所有 D124 宣告改用 upstreamOnlyTitle；traceability 2.8。

#### STD-12 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:6
- Requirement: issue-tracker.md:84「Blocking is computed. A ticket is blocked when any id in blocked_by is not yet done」；ADR-0002；本票 test plan 的 Entry condition（「T-0078 is added to this ticket's blocked_by」）
- Summary: test plan 寫的是把 T-0078 加進 blocked_by，實際做法卻是清空 blocked_by。在這個 worktree 裡 T-0078 的 status 仍是 `review`（T-0078-hook-cached-removal-and-untracked-tree.md:5），所以照計畫加進去的話，這張票會被算成 blocked。清空之後，順序關係的紀錄和這個不一致都看不到了。
- Evidence: diff 把 frontmatter 改成 `blocked_by: []`；Comments 說「`blocked_by` is emptied because T-0077, T-0079 and T-0078 have all landed」；但 T-0078 檔案的 `status: review`，依 issue-tracker.md:80，`done` 要在 merge 後由 agent 設定。
- Impact: 這是 T-0078 收尾沒做完（status 沒改成 done）。這張票自己用文字宣稱「已合併」，繞過了用邊推導的 blocked 狀態，造成兩個真相。
- Suggested fix: 把 T-0078 的 status 補成 done（在 T-0078 自己的流程裡處理），並在本票保留順序邊（例如 `blocked_by: [T-0077, T-0078, T-0079]`），或在 Comments 註明這是偏離計畫的做法。

#### STD-13 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:321
- Requirement: workflow.md:118-121「every claim in a ticket record that something was verified carries a command that reproduces it, or a path:line pinned to a named commit」；runtime.md／CLAUDE.md「The parent captures Git diffs and saves reports」
- Summary: close-of-stage-5 的紀錄宣稱有「two independent coverage/correctness reviewers and one translation reviewer」「one P1 ... re-checked resolved」「22 P2 left for stage 6」，卻沒有附上報告路徑或任何可重現的來源；這 22 個 P2 在 diff 裡也找不到記錄的位置。另外「The same suite passed 890 on this machine on 2026-12-09」「T-0079's run showed 890 passed」也沒有指向任何紀錄。
- Evidence: 第 320-322 行；同一段裡其他主張都有附命令。
- Impact: 第 6 階段無法核對這 22 個 P2 是什麼、處置是否完整，證據鏈在這裡斷掉。
- Suggested fix: 把各審查報告存到 `.proj.specs/0010-primary-locale-layout/review/`（或票的附錄），並在這裡引用路徑；P2 至少要列出 id 與一句話摘要。

#### STD-14 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:187
- Requirement: AGENTS.md hard rule 2「A test plan table before the first test is written, which the user approves」；workflow.md:123-125 standing authorization
- Summary: test plan 是依常設授權由 parent 核准，不是使用者本人核准。workflow 允許常設授權，所以多半不算違規；但那段授權引文只寫「範圍照 .proj.handoffs/... 的『已核准的決定與授權』」，而 handoff 是 gitignored 的本機檔，這次 diff 裡無法確認範圍確實涵蓋 T-0080 的 test plan 核准。
- Evidence: 第 180-189 行的 Comments 引文與 scope 說明。
- Impact: 若授權範圍沒有涵蓋，等於 hard rule 2 的閘門沒有經過使用者本人。
- Suggested fix: 在 Comments 中逐字引用 handoff 裡涵蓋 T-0080 stage 5 test plan 的那一條，或請使用者在第 6 階段追認。

#### STD-15 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/site-smoke/site-smoke.spec.ts:14
- Requirement: 程式碼註解須與行為一致（B93 的 stage-6 grep 依賴這段清單）
- Summary: UPSTREAM_DECISION_INPUTS 的 doc comment 列出哪些 upstream-only 列使用它（B48、B59、B70、B81、B79、Y39），但這次新增的兩個 case（B71；L41、B78）也用了它，註解沒有更新。
- Evidence: 第 14-17 行「The upstream-only rows B48, B59, B70 (smoke half), both B81 cases, B79 and the Y39 existence case call the helper directly with these」；新增的 :269-274 和 :290-295 都用 UPSTREAM_DECISION_INPUTS 呼叫 upstreamOnlySkipReason。
- Impact: 註解列舉過期，B93 的 grep 審查會漏掉新增的列。
- Suggested fix: 在清單補上 B71 與 L41／B78，或改寫成不列舉的說法。

#### STD-16 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/site/locale-completeness.test.ts:50
- Requirement: L40：fenced blocks byte-identical（AC-24）；這條是正確性問題，不屬於 standards 軸，記下以求涵蓋
- Summary: markdownStructure 用 `line.startsWith(open.marker)` 判斷 fenced block 結束。區塊內一行以相同 fence 開頭、還帶 info string 的內容（例如 ```js）會被誤判為結束；CommonMark 的結束 fence 不能帶 info string，長度也要 ≥ 開頭的 fence。
- Evidence: 第 50 行 `if (line.startsWith(open.marker)) {`。
- Impact: 目前英文頁沒有 fenced block，所以實際上不會觸發；但 L40 宣稱「byte-identical fenced blocks」的檢查在邊界情況下可能切錯區塊。
- Suggested fix: 改成 `new RegExp('^' + marker[0] + '{' + marker.length + ',}\\s*$').test(line)`，並補一個區塊內含 ```js 行的 fixture。

#### SMELL-1 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/site/config-base.test.ts:229
- Requirement: Smell baseline：Duplicated Code／Data Clumps／Shotgun Surgery（判斷）
- Summary: 同一組 4 個參數的呼叫 `upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(ROOT), isGitWorkTree(ROOT), hasRootRangeJson(ROOT))` 在這次 diff 被複製到各檔，各自取一個常數名（REAL_TREE_SKIP、REWRITES_SKIP、TITLE_SKIP、B70_SKIP、Y1_SKIP、C001_SKIP、OLD_ADDRESS_SKIP、REAL_SKIP）；之後還得配一次 upstreamOnlyTitle，再靠 upstream-guard 的原始碼掃描強制大家這樣寫。新增一個 D124 宣告要同時寫對三處。
- Evidence: config-base.test.ts:229、:331、:417；redirects.test.ts:501、:512；home-links.test.ts 的 B70_SKIP；declaration.test.ts 的 Y1_SKIP；locale-completeness.test.ts:323-328。例如 `const REWRITES_SKIP = upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(REPO_ROOT), isGitWorkTree(REPO_ROOT), hasRootRangeJson(REPO_ROOT))`。site-smoke.spec.ts:270-274、:291-295 也再複製一次 4 行的 skipReason 區塊。
- Impact: 一個概念（這棵樹的 D124 判定）散在十幾處；同一個 seam 再改一次，就要全部再改一遍。
- Suggested fix: 在 tests/__helpers__/upstreamDecision.ts 提供 `realTreeSkipReason(root)`（vitest 檔用）；skip 條件與 title 包成一個 helper，例如 `upstreamOnly(describe, title, reason)`。D124 的單一宣告點不變。

#### SMELL-2 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/site/locale-completeness.test.ts:295
- Requirement: Smell baseline：Speculative Generality／Middle Man（判斷）
- Summary: loadCompleteness 的 skip 分支只有「skip half」的測試會走到；真正的 real-tree case 一律傳 `undefined`，由外層 `describe.skipIf` 負責略過，還得補一行「unreachable」的 throw。所以 skip half 測的是一個只為了被測而存在的分支，證明不了 real-tree case 在 range 或 fork 裡確實不讀樹。
- Evidence: `function loadCompleteness(srcDir, primary, skipReason) { if (skipReason !== undefined) return { skip: skipReason } ... }`（:295-298）；`const result = loadCompleteness(join(ROOT, 'platform'), primary, undefined)` 與 `if ('skip' in result) throw new Error('unreachable: no skip reason was given')`（:336-337）。
- Impact: L42 的「reports skipped」那一半是由外層的 `describe.skipIf(REAL_SKIP !== undefined)` 和 Comments 裡的 fork run 保證的，這個函式沒有實際貢獻，讀者可能誤以為它就是 gate。
- Suggested fix: 讓 real-tree case 直接呼叫 `loadCompleteness(..., REAL_SKIP)` 並依回傳值分支，或刪掉 loadCompleteness 和它的 skip 測試，改以 fork run 的紀錄作為證據。

#### SMELL-3 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/scripts/upstream-guard.test.ts:653
- Requirement: Smell baseline：Primitive Obsession（判斷；以字串處理代替語法分析）
- Summary: 「every vitest D124 declaration ...」用手寫的括號深度計數器掃原始碼，不理會字串、註解與 template literal 裡的括號；條件式只要有 `')'` 字面值、註解掉的 skipIf，或用其他寫法（例如 `test.skipIf`、`describe.skipIf` 換行到別的位置）就會誤判或漏判。
- Evidence: `for (let i = open; i < src.length; i++) { if (src[i] === '(') depth++ else if (src[i] === ')' && --depth === 0) { close = i; break } }`（:674-683）；它也只認 `describe|it` 兩種，`test.skipIf` 不在內。另外 `close === -1` 時 `src.slice(open + 1, -1)` 會吃到檔尾，沒有防呆。
- Impact: 守門測試可能出現假綠燈或假紅燈；Open item 6 已經預告「If the source scan proves brittle」。
- Suggested fix: 改用 TypeScript compiler API（`ts.createSourceFile`）找出 CallExpression，或至少把 `test.skipIf` 納入、處理 `close === -1`，並加一個含字串括號的 fixture。

#### SMELL-4 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/site/primary-folder-links.test.ts:146
- Requirement: Smell baseline：Data Clumps／Primitive Obsession（判斷）
- Summary: B71 的 CASES 是 7 個字串組成的位置 tuple，欄位意義只寫在註解裡，回呼裡還有 `_locale`、`_x` 這類佔位參數。
- Evidence: `// [primary, page locale, relativePath, source, page URL, ../reference/x.md target, ./network target]` 與 `async (primary, _locale, relativePath, source, url, _x, expected) =>`（:160）。
- Impact: 欄位順序很容易填錯，讀起來也吃力。
- Suggested fix: 改成物件陣列（`{ primary, pageLocale, relativePath, source, url, refTarget, networkTarget }`），並用 `it.each` 的 `$primary` 格式化標題。

#### SMELL-5 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/site/locale-completeness.test.ts:301
- Requirement: Smell baseline：Duplicated Code（判斷）
- Summary: `upstreamManifest`／`forkManifest` fixture 和 upstream-guard.test.ts 既有的 `upstreamManifest` 重複定義。
- Evidence: `const upstreamManifest = { repository: { url: `git+https://github.com/${UPSTREAM_SLUG}.git` } }`（:301）；upstream-guard.test.ts:642、:695 也用同名 fixture。
- Impact: manifest 的形狀改變時要改兩處。
- Suggested fix: 移到 tests/__helpers__/upstreamDecision.ts 或另一個共用 fixture 模組。

#### SMELL-6 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/tests/site-smoke/site-smoke.spec.ts:285
- Requirement: Smell baseline：Repeated Switches（判斷）
- Summary: 內聯的 locale→html lang 對照 `locale === 'en' ? 'en-US' : locale`，這個對照很可能在 VitePress 設定或其他測試裡也有一份。
- Evidence: `new RegExp(`<html[^>]*\\slang="${locale === 'en' ? 'en-US' : locale}"`)`（diff 中 site-smoke.spec.ts 新增的第 285 行）。
- Impact: 再加一個語系（例如 ja）時要找出每一處三元式來改。
- Suggested fix: 從 .vitepress 的 locale 設定匯入 lang 對照，或在 tests/site-smoke/localePath.ts 提供 `htmlLang(locale)`。

#### SMELL-7 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/scripts/upstream-guard.test.ts:695
- Requirement: Smell baseline：結構可讀性（判斷，不屬 Fowler 清單）
- Summary: 三個 upstreamOnlyTitle 單元案例被掃描測試切開：undefined 與 range 兩案在 :638、:642，fork 案在掃描之後的 :695。
- Evidence: `it('upstreamOnlyTitle appends the fork reason', ...)` 放在 `it('every vitest D124 declaration passes its title through upstreamOnlyTitle', ...)` 之後。
- Impact: 讀者容易以為 fork 案漏測，維護時也不好對照。
- Suggested fix: 把 fork 案移到 range 案後面。

#### SMELL-8 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:171
- Requirement: Smell baseline：Mysterious Name（判斷；文件編號）
- Summary: test plan 的 Open items 第 5 項只寫「(as 4; numbering in the rows above refers to this item)」，是一個空殼編號，Comments 還另外補了一條 erratum 解釋。
- Evidence: 「5. *(as 4; numbering in the rows above refers to this item)*」，以及 Comments「Plan erratum: the L40 row's "open item 5" means the item ... (listed as 4).」
- Impact: 讀者要在兩處之間來回對照才能理解，編號不可靠。
- Suggested fix: 讓 L40 列直接引用 open item 4，並刪掉第 5 項的空殼。

## Spec
### Spec (18 findings: 0 high, 1 medium, 17 low)
Coverage and limits (the reviewer's own statement, verbatim):

~~~~text
我只審了 SPEC 這一軸，共 18 條 findings：1 條 medium，其餘都是 low。沒有發現被禁改的檔案遭到修改，L38 也照樣成立。

**最需要處理的一條（F1，medium）：** 繁中參考頁第 23 行把「flag attempts」譯成「旗標嘗試」。`GLOSSARY.md:94` 明寫翻譯 flag 時用「旗標」必錯。既有的 `platform/zh-TW/guide/notes.md:102` 也有同一個詞，這次是照抄。

**檢查範圍：** 讀了 `/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0080.diff`（19 個檔，只有已 commit 的變更，7a4d6da...e02ad2f）與 commit 清單 `/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0080.log`。依需要讀了票、`traceability.md`（D16、D51、D52、D124、D154、B71、B78、B93、L38、L40–L42、T5、S-§4.1、revision 2.7／2.8、Overridden contracts › Area L 及開頭說明、AC 對照表）、`spec.en.md` 的 AC-8、AC-24、AC-55、AC-61、`GLOSSARY.md` 相關條目、英文參考頁、`.vitepress/pageList.ts`、`tests/unit/i18n/locales.test.ts`、`_redirects` 全檔。

**我沒有 shell，所以沒有跑 vitest，也沒有跑 git grep。** L38 是用 Grep 工具搜 `tests/site-smoke` 確認的：沒有任何 `attack-log-export-format` 字面。12 個 D124 宣告是用 Grep 列出 `skipIf(` 逐一核對的。

**禁改檔案：** diff 的檔案清單裡沒有 `ChallengeList.vue`、`HomeContent.vue`、`.vitepress/theme/i18n/messages/*`、任何 `platform/*/challenges.md` 或 `platform/*/index.md`、`guide/troubleshooting.md`、`GLOSSARY.md`、`tests/site-smoke/list-strings.spec.ts`。`platform/en/guide/notes.md` 也沒改。0008 的規格檔沒動，所以「Overridden contracts › Area L」只照它寫的方式變更。

**其他確認無誤的項目：**
- `_redirects` 只多一行 `/zh-TW/reference/*`，排在 `/zh-TW/guide/*` 之後。
- `traceability.md` 正好改三個 hunk：:1200 的資料夾清單、:1212 規則區塊加的那一行、revision 2.8。
- `platform/` 底下已經沒有 `](../../` 連結（D16 成立）。

**繁中參考頁的結構：** 和英文頁逐行對應，同樣 41 行：h1 一個、h2 兩個、表格 13 列、沒有 fenced block，行內程式碼看起來和英文一致。81 個 span 我沒有逐一計數，依據是 executor 記錄的 L40 綠燈。

**語意與英文有出入的句子：** F1（旗標）、F2（代號）、F3（「裝置」的範圍）、F5（panel-view recording）、F6（「內建」縮窄了範圍）、F4（表格標題列沒翻，和 plan 的 open item 4 不一致）。其餘句子我逐句對照過，意思和英文一致。

散文的最終判斷由使用者在第 6 階段做；L40 與 V-B 表還沒完成，屬於預期中的進度（F18）。
~~~~

#### F1 · medium · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:23
- Requirement: AGENTS.md「Read GLOSSARY.md before naming anything in ... a document」；GLOSSARY.md:94 flag 條目的 _Avoid_「旗標——這個中文詞在本 repo 已經被兩個別的東西佔走……翻譯 flag 時用它必錯」；D51「only prose is translated」（譯文要和英文同義）
- Summary: 內容政策段把英文的「flag attempts」譯成「旗標嘗試」，用了詞彙表明文禁止的譯法。
- Evidence: zh:23「請求、標頭、程式碼、筆記、旗標嘗試與草稿都會保留。」對照 en:23「Requests, headers, code, notes, flag attempts and drafts remain.」GLOSSARY.md:94 寫明翻譯 flag 時用「旗標」必錯。既有的 platform/zh-TW/guide/notes.md:102 也寫「旗標嘗試」，這次是照抄既有用字，不是新造。
- Impact: 依詞彙表，這個詞會被讀成題目敘事裡的管理者布林欄位，或面板收到的停用布林值，偏離英文原意。prose audit 沒有攔到。
- Suggested fix: 改成「flag 嘗試」，並在第 6 階段的散文審查中提出給使用者看。notes.md:102 的同一個詞屬於另一個議題，這張票不必處理。

#### F2 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:13
- Requirement: GLOSSARY.md:75-77 slug 條目的 _Avoid_：challenge id、challenge name、題目代號
- Summary: 表格 `challenge` 列的「Slug」譯成「代號」，貼近詞彙表要避免的「題目代號」。
- Evidence: zh:13「代號、標題，以及可取得的題目說明、難度、分類與後端」對照 en:13「Slug, title and available challenge description/difficulty/category/backend」。
- Impact: 讀者可能把它當成題目的永久編號或 challenge id；詞彙表特別區分 slug（會跟著改名走）與身分（永久編號）。
- Suggested fix: 改成「slug」或「題目 slug」，第 6 階段交使用者決定。

#### F3 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:41
- Requirement: GLOSSARY.md:228-230 全站清除（範圍是這個瀏覽器）與其 _Avoid_「整機清除、整台機器的清除——同一台電腦上的其他瀏覽器不受影響，範圍說錯了」
- Summary: 「clearing all stored work on a device」譯成「清除裝置上全部已存的作答內容」，範圍寫成「裝置」，和詞彙表對全站清除範圍的定義不一致。不過英文原文本來就寫 device，譯文是忠實的。
- Evidence: zh:41「清除裝置上全部已存的作答內容會一併移除它的痕跡」；en:41「clearing all stored work on a device removes its traces」。
- Impact: 繁中讀者可能誤以為同一台電腦上其他瀏覽器的資料也會被清掉。這是英文原文本身的用詞問題，翻譯照實帶了過來。
- Suggested fix: 第 6 階段請使用者決定：要照英文直譯，還是改用「全站清除」並註明範圍是這個瀏覽器（改後就和英文不完全同義）。

#### F4 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:5
- Requirement: 票 Test plan › Open items 4（ticket:170）「translate heading text, the table's header cells and the "Meaning" cells」；Comments（ticket:208）「headings and the table's "Meaning" cells translated, inline code and "Field" cells kept」
- Summary: 表格標題列 `| Field | Meaning |` 保留英文沒有翻。核准的 plan open item 4 明寫要翻 header cells；Comments 的決定只說翻「Meaning cells」、保留「Field cells」，對標題列沒有說清楚。實作選了不翻。
- Evidence: zh:5 `| Field | Meaning |` 與 en:5 逐字相同。ticket:170 的 open item 4 列了「the table's header cells」。
- Impact: 繁中頁上留了兩個英文欄位標題，和核准 plan 的文字不一致。L40 的「is a translation」檢查會濾掉表格列，所以測試抓不到（見 F8）。
- Suggested fix: 照 open item 4 把標題列譯成「欄位 | 意義」（不影響 L40 的結構比對），或在第 6 階段散文審查中把標題列明確列出給使用者裁示。

#### F5 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:25
- Requirement: D51「only prose is translated」（譯文要和英文同義）
- Summary: 「This export policy does not introduce panel-view recording.」譯成「這項匯出政策不會新增面板檢視的記錄。」意思有偏移。
- Evidence: 英文的意思是：這項政策沒有引入「記錄面板檢視」這個功能。中文「不會新增面板檢視的記錄」比較容易讀成「不會多寫幾筆面板檢視紀錄」。
- Impact: 讀者可能以為面板檢視本來就會被記錄，只是匯出時不再增加。
- Suggested fix: 改成類似「這項匯出政策並不會因此開始記錄面板檢視。」，第 6 階段交使用者審。

#### F6 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/platform/zh-TW/reference/attack-log-export-format.md:37
- Requirement: D51「only prose is translated」（譯文要和英文同義）
- Summary: 「arbitrary language-specific JSON serializers may differ」譯成「各程式語言內建的 JSON 序列化器可能產生不同結果」，把「任意的、各語言特有的」縮窄成「內建的」。
- Evidence: en:37「arbitrary language-specific JSON serializers may differ」；zh:37「各程式語言內建的 JSON 序列化器可能產生不同結果」。
- Impact: 讀者可能以為只要不用內建序列化器（例如改用第三方函式庫）就沒問題；英文的警告範圍比較廣。
- Suggested fix: 改成「任何程式語言各自的 JSON 序列化器都可能產生不同結果」。

#### F7 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/tests/unit/site/locale-completeness.test.ts:295
- Requirement: L42「with isUpstreamDecision false it reports skipped」；plan 的 S23 skip half 列（ticket:118）
- Summary: 「skip half」測的是測試檔自己定義的 `loadCompleteness`，但真實樹的 L42 宣告（:334-341）呼叫它時一律傳 `undefined`，實際上是靠 `describe.skipIf(REAL_SKIP !== undefined)` 略過。所以 :300-318 的 skip 測試只證明一個測試內 helper 的 `if` 分支，並沒有證明真實宣告在 range 或 fork 中會略過。
- Evidence: `function loadCompleteness(...) { if (skipReason !== undefined) return { skip: skipReason } ... }`（:295-298）；真實宣告 `loadCompleteness(join(ROOT, 'platform'), primary, undefined)`（:336）。
- Impact: L42 的「略過」這一半，實際證據是 Comments 記錄的那次 fork 執行（`GITHUB_REPOSITORY=someone/else ... --reporter=verbose`，28 passed、6 skipped），單元測試本身是同義反覆。V-B7 會在 range 中再觀察一次。
- Suggested fix: 讓真實宣告改走 `loadCompleteness(..., REAL_SKIP)`，或在 coverage table 註明 skip 這一半由 fork 執行紀錄與 V-B7 佐證、單元測試只涵蓋 helper。

#### F8 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/tests/unit/site/locale-completeness.test.ts:365
- Requirement: plan L40 real-file 列的 Boundary「The Traditional Chinese text differs from the English text and holds CJK characters」
- Summary: 「is a translation」只要求 h1 與一般段落含 CJK；開頭是 `|`（表格列）或 `\d+. `（有序清單項）的區塊都被濾掉。所以表格的 Meaning 欄或清單項若留著英文，測試照樣會過。
- Evidence: `.filter((b) => /^[^#|\s]/.test(b.trim()) && !/^\d+\. /.test(b.trim()))`；標題列 `| Field | Meaning |` 目前就是英文（F4），測試仍然綠燈。
- Impact: 14 個表格儲存格與 5 個清單項是否真的翻譯，只能靠第 6 階段人工審查。
- Suggested fix: 可接受（plan 沒有要求逐格檢查）；或者擴充成每個表格列與清單項的 withoutCode 結果都要含 CJK。

#### F9 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/tests/unit/site/locale-completeness.test.ts:50
- Requirement: L40「same number of headings per level, the same table row count per table, byte-identical fenced blocks」
- Summary: `markdownStructure` 的解析比 CommonMark 窄：結束 fence 用 `line.startsWith(open.marker)` 判斷（:50），區塊內一行 "```js" 也會被當成結束，也不要求結束 fence 不帶 info string；表格只認以 `|` 開頭的行（:65），GFM 允許的無前導 `|` 表格不算；標題正則 `^(#{1,6})\s`（:62）不認最多 3 格縮排的標題，也不認 setext 標題。
- Evidence: `if (line.startsWith(open.marker))`；`if (line.trimStart().startsWith('|')) tableLines++`；`/^(#{1,6})\s/`。
- Impact: 目前的英文頁沒有 fence、表格有前導 `|`，所以這次結果正確。日後英文頁如果改寫，比較可能少數或多數。
- Suggested fix: 記錄成已知限制，或改用 markdown-it 的 token 計數。

#### F10 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/tests/site-smoke/site-smoke.spec.ts:285
- Requirement: D45／D8：語系的 lang 從唯一來源（`LOCALE_LANG`、`localesConfig`）讀取
- Summary: B71 smoke case 把 lang 對照寫死成 `locale === 'en' ? 'en-US' : locale`，沒有讀 `.vitepress/locales` 的 `LOCALE_LANG`。
- Evidence: `new RegExp(`<html[^>]*\\slang="${locale === 'en' ? 'en-US' : locale}"`)`
- Impact: 多了一份語系到 lang 的對照；加入第三個語系或 lang 改變時，這個 case 會給出錯誤的期望值。
- Suggested fix: import `LOCALE_LANG`，改成 `LOCALE_LANG[locale]`。

#### F11 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/tests/site-smoke/site-smoke.spec.ts:311
- Requirement: plan L41 smoke 列「the missing-translation line is absent」
- Summary: 「沒有缺翻譯提示行」的斷言緊接在 h1 檢查之後，沒有等 hydration。提示行是在 client 端掛載後才渲染的，所以 `toHaveCount(0)` 可能在提示行出現之前就通過，變成空斷言。
- Evidence: `await expect(page.locator('h1')).toHaveText(h1)` 之後直接 `await expect(page.locator('[data-missing-translation]')).toHaveCount(0)`；T-0077 的 code review（code-review-T-0077.md:3175）對同類斷言提過 hydration 等待的問題。
- Impact: 這個 case 的「沒有提示行」不一定有偵測力；實際行為還會由 V-B3 在 preview 上觀察。
- Suggested fix: 先等 hydration（例如沿用既有的 `hydrated(page)` helper），再斷言數量為 0。

#### F12 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:312
- Requirement: Hard rule 2 的 coverage report table（AC 對應要正確）；traceability.md:2969-2976 的 AC 對照表
- Summary: coverage report 有幾處寫錯：(a) :314「S-§4.1 matrix revision | diff reading, traceability.md revision 2.7」，實際是 revision 2.8；(b) :312 D154 列標成「AC-26 / D154」，但 AC-26 對應的是 L44，D154／S24 屬於 AC-29（S22–S27）；(c) :313 regression 列標成「AC-24 / L38」，但 L38 屬於 AC-23（L34–L39）；(d) B71 plugin half 的 `primary-folder-links.test.ts` 被放在 D154 列（:312），B71 列（:309）只列 site-smoke，和 plan「recorded as such in the coverage table」（ticket:120）不符。
- Evidence: traceability.md:2969「AC-23 | L | L34–L39」、:2972「AC-26 | L | L44」、:2975「AC-29 | S | S22–S27」；traceability.md:3601「## Revision 2.8」。
- Impact: 證據鏈的對照錯誤，stage 6 或 close-out 依 AC 回查時會找錯列。
- Suggested fix: 把四處改正：revision 2.8；D154 對應 AC-29；L38 對應 AC-23；primary-folder-links.test.ts 移到 B71 列。

#### F13 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:126
- Requirement: plan regression 列「`pnpm test --run` green with `upstream-equality.test.ts` unchanged」
- Summary: plan 前後矛盾：regression 列說 upstream-equality.test.ts 不改，但同一份 plan 的 test declarations 列（ticket:125、:108）要求包住它 :281 的宣告。diff 確實改了這個檔（:282 加上 upstreamOnlyTitle）。本意應該是 EXCEPTIONS 不動，而 EXCEPTIONS 也確實沒動。
- Evidence: diff `tests/unit/site/upstream-equality.test.ts` @@ -278,7 +279,7 @@ 把標題包進 `upstreamOnlyTitle`，EXCEPTIONS 沒有變更。
- Impact: 照字面核對 regression 列會判定不通過；實質上沒有問題。
- Suggested fix: 在 Comments 記一則 erratum：regression 列的「unchanged」指 EXCEPTIONS 與比對內容不變。

#### F14 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.specs/0010-primary-locale-layout/traceability.md:183
- Requirement: D124「a vitest row passes the reason to `it.skipIf` or `describe.skipIf`」
- Summary: 這次把 10 個 D124 宣告從 `skipIf(reason)` 改成 `skipIf(X !== undefined)`，理由改放在標題（upstreamOnlyTitle）。D124 的字面寫的是把理由傳給 skipIf，實作和規範文字不一致，revision 2.8 也沒有提到。
- Evidence: 例如 config-base.test.ts:226-227 `const REAL_TREE_SKIP = upstreamOnlySkipReason(...)`、`describe.skipIf(REAL_TREE_SKIP !== undefined)(upstreamOnlyTitle(..., REAL_TREE_SKIP), ...)`；redirects.test.ts:501-502、:512-513 同樣寫法。
- Impact: 行為上更好（理由真的會顯示），B93 的 git grep 也照樣成立；但規範文字與實作脫節，stage 6 照 D124 逐字核對時會有歧義。
- Suggested fix: 在 traceability 的 revision 2.8（或下一版）補一句：vitest 列以 upstreamOnlyTitle 把理由放進標題，skipIf 只收布林值。

#### F15 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/tests/unit/scripts/upstream-guard.test.ts:672
- Requirement: plan test declarations 列「Every describe.skipIf / it.skipIf whose condition comes from upstreamOnlySkipReason passes its title through upstreamOnlyTitle」；AC-61
- Summary: source scan 的涵蓋範圍有缺口：只掃 `tests/**/*.test.ts`（:661-662），不含 `.spec.ts` 與 create-wxl 的 `.mjs`；只認 `describe.skipIf(` / `it.skipIf(`（:673），`test.skipIf`、`runIf`、`ctx.skip` 形式的 D124 宣告會漏掉；變數名稱只認 `const|let X = upstreamOnlySkipReason(`（:672），像 `const X = cond ? upstreamOnlySkipReason(...) : undefined` 這種間接賦值也認不出來。
- Evidence: `/\b(?:const|let)\s+(\w+)\s*=\s*upstreamOnlySkipReason\(/g`；`/\b(?:describe|it)\.skipIf\(/g`；`entry.name.endsWith('.test.ts')`。
- Impact: 日後用其他寫法新增 D124 宣告時，scan 不會報錯，理由就不會顯示在標題上。目前的 12 個宣告都抓得到。
- Suggested fix: 記成已知限制，或擴充成 `(describe|it|test)\.(skipIf|runIf)`，並另外報出有呼叫 upstreamOnlySkipReason、但沒被歸成宣告的位置。

#### F16 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.specs/0010-primary-locale-layout/traceability.md:1619
- Requirement: Overridden contracts 開頭：「stage 6 checks that the diff changes nothing else in them and that every other test the diff changes is named here」
- Summary: diff 改了 9 個既有測試檔的 D124 宣告標題（config-base、home-links、layout-error、source-layout、upstream-equality、declaration、challenge-keygen、challenge-validate、redirects），也改了 redirects.test.ts:513 的期望值（第五條規則）。Overridden contracts 都沒有列出這些檔案；它們的依據是 plan 的 AC-61 列與 S-§4.1 revision 2.8。
- Evidence: diff 檔案清單；traceability.md:1674-1690 Area L 沒有這些測試檔。
- Impact: 照 :1619 的字面做 stage 6 核對，會發現「測試有改、卻沒列名」的缺口。標題在上游不變、契約也沒變，實質影響很小。
- Suggested fix: stage 6 裁示時說明：標題包裝屬於 AC-61／B93 的新增行為，不是覆寫契約；redirects 的期望值依據 revision 2.8。或在 revision 註記中列出這些檔案。

#### F17 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/platform/public/_redirects:76
- Requirement: plan Open items 2（ticket:168）「S-§4.1 revision and the new public redirect (needs the user)」；D154
- Summary: production 的 `_redirects` 多了一條 `/zh-TW/reference/*  /reference/:splat  302`。這是 D154 依構造自動產生的規則，但 `/zh-TW/reference/…` 在舊版面從來沒有存在過，所以它其實不是在接「舊網址」。plan 原本把這一項標成 needs the user，後來改在常設授權下決定，並「listed to the user」。
- Evidence: `_redirects:76`；ticket Comments（:205-209）「Decided with the plan, listed to the user: ... the extra production rule」；ticket:168。
- Impact: production 可見的行為變了：`/zh-TW/reference/<x>` 原本會落到 not-found 頁（D28 會剝掉前綴），現在改成 302。規則安全、目標固定。主要疑點在核准是否該由使用者親自給。
- Suggested fix: 在第 6 階段把這條規則與它的來由（D154 自動產生）再列給使用者確認一次。

#### F18 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080/.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:52
- Requirement: L40「stage 6 records the user's review of the prose」；AC-55／AC-61（V-B1–V-B7）
- Summary: 部分完成（符合預期）：L40 還沒勾，因為使用者的散文審查尚未進行，也還沒有「## Stage 6 review › Prose review」紀錄；V-B1–V-B7 與 VL1–VL9 尚未執行。AC-24 的 L40、AC-8 的 P = en 建置半邊（V-B2／V-B4）、AC-55、AC-61 的 V-B7 都還沒閉合。
- Evidence: ticket:52 `- [ ] L40`、:64 `- [ ] V-B1–V-B7`；coverage report（:316）註明 stage 8。
- Impact: 這張票目前不能視為完成 AC-8、AC-24、AC-55、AC-61；status 標為 review 和目前所在的 stage 6 一致。
- Suggested fix: 第 6 階段補上散文審查紀錄，內容要含 F1–F6 與 F4 的標題列；第 8 階段再跑 V 表。
