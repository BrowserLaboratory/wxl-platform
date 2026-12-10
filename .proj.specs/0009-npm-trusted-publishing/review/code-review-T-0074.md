# Code review: T-0074 (stage 6)

Review surface: committed layer, base and merge-base `e3f4cd63094d81f4cf120e773675e254e418ad31`, HEAD
`76ccb7bb92b4fd46ea01c75baaf9712aef36490b`, branch `tickets/T-0074/unambiguous-sha-sources`; one commit (`76ccb7b`),
one captured diff file for the whole change. The worktree was clean, so no pending or untracked layer was reviewed.
Reviewers: `harness-reviewer` (Opus 5.5, high effort), read-only, one axis each (Standards, Spec), given the captured
diff file and tools limited to Read, Glob and Grep (no shell: nothing was executed, so claims about git behaviour and
test counts are derived by reading, with the confidence each finding states). Findings are verbatim; they are not
merged or re-ranked across axes. Dispositions are in `code-review-T-0074-disposition.md` and the ticket's "Stage 6
review" section.

## Counts

| Axis | Findings | High | Medium | Low | Worst issue |
|---|---|---|---|---|---|
| Standards | 20 (STD-01 to STD-14, SMELL-01 to SMELL-06) | 0 | 2 | 18 | STD-02: the coverage report's test counts do not match the test files and its own totals disagree (41 against the stated 40; 113 against 106) |
| Spec | 16 (SPEC-01 to SPEC-16) | 0 | 2 | 14 | SPEC-01: RP2 lost the sentence that overrides the user's general rule on `git push --tags` (U8) |

Total: 36.

## Standards
### Standards (20 findings: 0 high, 2 medium, 18 low)
Coverage and limits (the reviewer's own statement, verbatim):

~~~~text
審查軸：只看 STANDARDS。範圍是 base e3f4cd63094d81f4cf120e773675e254e418ad31 到 HEAD 76ccb7bb92b4fd46ea01c75baaf9712aef36490b 之間、只含已 commit 的 diff，共一個 commit（76ccb7b）。這個 session 沒有 shell，所以 git 結果是讀 parent 擷取的 /private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0074.diff 與 /private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/t0074.log，自己沒有跑任何 git 或 vitest 指令。HEAD 的檔案內容直接讀 worktree /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074 下的檔案。STD-02 的測試數，是逐一數原始碼裡的 it／it.each case 得出的，不是執行結果。

依據的標準：AGENTS.md、docs/agents/language.md、GLOSSARY.md、docs/agents/workflow.md、docs/agents/issue-tracker.md、docs/agents/review.md、ADR-0002、ADR-0003，以及 smell-baseline。

已檢查、沒有發現問題的部分：
- spec.zh-TW.md 的台灣用語，以及它和 spec.en.md 的逐段對應：revision 3.2 的每個段落都有翻到，沒有發現大陸用語。
- `synced_from_sha` 是 d7140230b4f…，和 diff 中 spec.en.md 新 blob 的短雜湊 d714023 一致；完整的 hash-object 沒辦法自己重算。
- 兩張 ticket 的 zh-TW 段落用語。
- docs/agents/release.md 維持英文。
- commit 訊息格式（🔒 security: …，台灣繁中，帶 ticket id）。
- 新 spec 文字沒有把行號寫進 traceability。

沒有審查的部分：
- 第二軸 Spec 是否符合需求，以及測試邏輯的正確性：例如 TP-12 的 trim 句位置檢查，在句子不存在時是否仍可能誤通過；`codeSpans` 在原始文字上不跨行，可能漏掉被換行切開的 `^…$` span。這兩點屬於正確性，留給 spec 軸或第 7 階段。
- lint 與 prose-audit 已有工具負責的檢查，一律跳過。

STD-01 的判定取決於使用者的「都照建議」是否涵蓋草稿開放項目「agent 只收單獨的 40 碼…」。草稿原文不在這次範圍內，需要 parent 或使用者裁決。
~~~~

#### STD-01 · medium · confidence medium-low（需視使用者的「都照建議」是否涵蓋草稿的開放項目而定）
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:199-204、:315-316；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/traceability.md:77（D15）
- Requirement: docs/agents/workflow.md:123-125 Standing authorization：新的或變更的 spec 決定，要先以簡短決定摘要給使用者看並確認，才能實作（即使在常設授權下）
- Summary: D15 在使用者確認之後又被實質擴充為「SHA 訊息」規則（SHA 必須單獨一則訊息、其他任何內容一律拒絕、tag 名稱與來源要分開寄），這項變更在實作後才「列給使用者看」，而不是實作前確認。
- Evidence: 使用者確認時的摘要（ticket :165-166）只寫「strips only leading and trailing space, tab, CR and LF and accepts exactly 40 lowercase hex digits, otherwise stops」。之後 :199-204 寫「D15, RP2, the vocabulary and S8-09 gain the SHA message. ... it adds no D-number. It does ask the user to send the tag name and the source in messages other than the SHA message.」第 5 階段結束時 :315 才記「Listed to the user on 2026-12-10: at RP2 the SHA comes in a message of its own ...」：這是告知，不是確認。
- Impact: 這改變了使用者在 RP2 的操作方式（訊息格式、拒絕條件），屬於 AC-9／S8-09 會判定的行為。未經確認就實作，會讓使用者在發布時碰到沒同意過的拒絕規則；決定紀錄鏈也會出現缺口。
- Suggested fix: 在 PR 合併前，請使用者明確確認「SHA 訊息」規則，並把原話引進 Comments；或說明草稿開放項目的原文就是這條規則，附上出處。

#### STD-02 · medium · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:289、:291、:292、:293、:300-301
- Requirement: AGENTS.md hard rule 2（ticket 結案時要有 coverage report table）；docs/agents/workflow.md:113「Now the numbers are real」與 :118-121（ticket 紀錄裡的驗證主張要可重現）
- Summary: Coverage report 的測試數與實際測試檔不符，表內加總也自相矛盾。
- Evidence: publish-npm.test.ts 的 ancestry describe 裡，W12 只有 3 個 case（:236 的 it.each 有 3 列），W14 只有 2 個（:285、:291），但報告寫「16 W12 tests」「15 W14-named tests」；2+16+8+15=41，和自己寫的總數 40 對不上。release-docs.test.mjs 的 SH05 有 9 個 case（one g、inner space、inner LF、0x、URL、HEAD、main、version tag、empty），報告寫 8；TP-06 實際 17 個，報告寫 16。TP-07 有 5 個 build-from-file guard（vertical tab／form feed、without tab、unknown name、^…$ span、widened pattern），報告寫 4；實際 21 個，報告寫 20。既有測試實際是 34 個（1+22+8+1+2），報告寫「43 existing」；16+20+7+5+17+5+43=113≠106。
- Impact: Hard rule 2 的 coverage 表是 ticket 結案證據。數字錯了，讀者沒辦法用它判斷每個 seam 實際被幾個測試覆蓋，第 6 階段的判定也會建立在錯誤資料上。
- Suggested fix: 用 `vitest run --reporter=verbose` 重新數每個 seam 的測試（不要用名稱子字串分組，W12-W14 的 describe 名稱和 W7 的 13 個 case 會被誤算進去），並修正各列與總數。

#### STD-03 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:288-298
- Requirement: docs/agents/workflow.md:113-116：結案時的 coverage report table「Now the numbers are real」，欄位為 Measured coverage
- Summary: 每一列的 Measured coverage 都是「not measured (no coverage provider installed)」，表格沒有任何實測數字。
- Evidence: 例如 :288「| WF: 2 W6 tests | not measured (no coverage provider installed) |」，其他各列都相同。
- Impact: 文件要求的量測欄位整欄空白。這裡被測的對象大多是 YAML 與 Markdown，實際影響有限，但是否接受「不量測」應該由使用者決定，而不是默認。
- Suggested fix: 安裝 coverage provider 量測 publish-npm.test.ts 與 release-docs.test.mjs 觸及的程式碼；或在報告中說明被測對象是文件與設定檔、行覆蓋率不適用，並請使用者確認。

#### STD-04 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:275、:306-308、:317-318
- Requirement: docs/agents/workflow.md:118-121：第 5 到第 8 階段 ticket 紀錄裡每個「已驗證」的主張，都要附可重現的指令，或釘在具名 commit 上的 path:line
- Summary: 有幾個驗證主張沒有附可重現的指令或證據位置。
- Evidence: :275「the same five files, run in the main checkout (branch `main`, which has the built WASM), pass, 224 of 224」：沒有指令，也沒有 commit。:306「two independent Opus 5.5 reviewers ... found no P0 or P1 (15 P2, left for stage 6)」：沒有報告路徑。:317-318「`actions/checkout` with `fetch-depth: 0` fetches every branch, so `refs/remotes/origin/main` exists there (the old step's `origin/main` resolved in the 3.1.1 run for the same reason)」：沒有 run id 或 log 出處，而這是「新的第 5 步在 runner 上會通過」的依據。
- Impact: 這些主張無法被第三方重現。最後一項尤其直接影響下一次 tag 的 F2 風險判斷。
- Suggested fix: 分別補上：在 main 執行的指令與 commit；兩份審查報告的存放路徑；3.1.1 那次 run 的 id，以及第 5 步 log 裡顯示 ref 存在的那一行。

#### STD-05 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:45-46
- Requirement: docs/agents/language.md:13（Ticket body drives implementation）；docs/agents/workflow.md:49-52（traceability 是單一真相來源，避免「修 A 漏 B」）
- Summary: Ticket 的 Deliverable 沒有跟著 revision 3.2 更新，仍寫舊的 step 5 指令與舊的測試編號，和 D17／W6／W13 矛盾。
- Evidence: :45-46「W6, W12 and the agent's RP2 check: `git merge-base --is-ancestor HEAD refs/remotes/origin/main` (and `<SHA>` for the agent), with the W12 test covering a same-named tag.」但 D17／W6 規定的指令是 `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main`；同名 ref 的測試是 W13，不是 W12。
- Impact: 後續讀者（例如第 7 階段或下一張發布 ticket）若以 Deliverable 為準，會漏掉 `show-ref --verify` 這一段，也就是 W14 那個副作用的修正。
- Suggested fix: 把 Deliverable 改成 D17 的完整指令，並把「W12 test covering a same-named tag」改為 W13（必要時加上 W14）。

#### STD-06 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:5-10、:162
- Requirement: docs/agents/issue-tracker.md:87-95 與 ADR-0002：`pending_reason`／`pending_evidence`／`pending_on`／`revisit_when` 是設定 `pending` 時附帶的結構化理由
- Summary: status 已改為 `review`，但 frontmatter 仍保留整組 `pending_*` 與 `revisit_when`；`revisit_when` 的文字也已和現況不符。
- Evidence: frontmatter 是 `status: review`，同時有 `pending_reason`、`pending_on: 2026-11-14`，以及 `revisit_when: "... so RP2 must not start while this ticket is pending."`。:162 寫「The `pending_*` fields stay as history; status is `processing`.」
- Impact: 讀取 frontmatter 的查詢或工具可能把它誤判為暫停中的票。「while this ticket is pending」原本的意思是「這張票落地前不得開始 RP2」，在 `review` 狀態下字面上已不成立。
- Suggested fix: 把 `pending_*` 歷史移到 Comments，從 frontmatter 移除；或把 `revisit_when` 改寫成「RP2 不得在本票 done 之前開始」。

#### STD-07 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/OPEN-QUESTIONS.md:1110
- Requirement: traceability.md D16 與 RP5 (c)：npm 沒顯示 ref，或沒顯示 40 碼 commit，任一成立就不核准（F3）
- Summary: OQ-027 新增的日期註記把 D16 的拒絕條件寫成「兩者都沒顯示」，漏掉「有 commit 但沒有 ref」這種情況。
- Evidence: 「A page that shows neither, or shows no commit in all 40 digits, is rejected by F3」。D16 原文是「If npm shows no ref, or no commit in all 40 digits, the version fails RP5 and F3 applies」。
- Impact: 下一次發布時若有人參照 OQ-027，可能把「只顯示 commit、沒顯示 ref」的頁面當成可以核准。
- Suggested fix: 改為「A page that shows no ref, or no commit in all 40 digits, is rejected by F3」。

#### STD-08 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:100-101、:111、:359
- Requirement: traceability.md seam 0009-S5（revision 3.2）：「The test uses no other trim and no pattern literal of its own」
- Summary: 程式註解宣稱測試不含 pattern 字面值，但檔案定義了 `PATTERN_SPAN = '^[0-9a-f]{40}$'`，TP-11 清單裡也有同一個字面值。這些字面值只拿來做 R2 的相等檢查，沒有用來組規則，所以實際行為符合 seam 的意圖，但註解的說法不精確。
- Evidence: :100-101「The test holds no pattern literal and no trim of its own」；:111「const PATTERN_SPAN = '^[0-9a-f]{40}$'」；:359「'^[0-9a-f]{40}$',」。
- Impact: 審查者可能依註解誤判 seam 合規，或反過來把合法的 R2 檢查當成違規。
- Suggested fix: 把註解改為「the rule is built only from the file; the literal below is used only to check R2's required span, never to judge a message」。

#### STD-09 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/tests/unit/workflows/publish-npm.test.ts:8；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:1-5；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.github/workflows/publish-npm.yml:3-4
- Requirement: traceability 是單一真相來源，註解指向的 spec 編號要隨 revision 更新（workflow.md:49-55 的同步精神）
- Summary: 三個檔案的檔頭註解沒有反映 revision 3.2：publish-npm.test.ts 仍寫「(W1-W8) and W12」，但 :175 的 describe 已涵蓋 W12-W14；release-docs.test.mjs 的檔頭只描述行檢查與字串檢查，沒有提到 SH 規則與暫時 repo；publish-npm.yml 的檔頭只寫 U7，沒有寫 D17。
- Evidence: publish-npm.test.ts:8「Spec 0009 D3, "The workflow" (W1-W8) and W12 (0009-S2)」；publish-npm.yml:3-4「it checks the tagged commit is on `main` (U7)」。
- Impact: 影響小，只是註解導覽過時。
- Suggested fix: 檔頭補上 W13、W14、D17 與 SH01-SH10。

#### STD-10 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/traceability.md:117-118（Vocabulary 新增列）；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/GLOSSARY.md
- Requirement: AGENTS.md「Domain vocabulary lives in GLOSSARY.md ... update it in the same change that adds or changes a term」
- Summary: 新增的術語「later release ticket」（之後的發布 ticket）與「SHA message」（SHA 訊息）只寫進 spec 的 vocabulary，沒有進 GLOSSARY.md。
- Evidence: traceability Vocabulary 新增「| later release ticket | ... |」「| SHA message | ... |」；GLOSSARY.md 搜尋「release ticket」「SHA」「staged」都沒有結果。
- Impact: GLOSSARY 的語料範圍不含 docs/agents/release.md，原有的「release ticket」也不在 GLOSSARY，所以這可能是刻意的慣例。列出來讓使用者決定發布流程術語是否需要進 GLOSSARY。
- Suggested fix: 若判定發布流程詞彙屬於領域詞彙，就在 GLOSSARY 補上兩個詞條（含中文正式用語）；否則在 GLOSSARY 或 language/domain 文件寫明「發布流程詞彙放在 spec vocabulary」的例外。

#### STD-11 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/traceability.md:116-117（release ticket／later release ticket）；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/docs/agents/release.md:9-13
- Requirement: AGENTS.md：命名前先讀詞彙表；同一個詞只能有一個意思（GLOSSARY 的競爭寫法原則）
- Summary: 「release ticket」有兩個定義：spec 詞彙表是「the epic's last ticket, the first CI release (U4)」，release.md 是「the epic or maintenance ticket that bumps the version」。新的「later release ticket」疊在這兩個定義上，詞彙表條目又引用 release.md 的說法，使衝突延伸進這次的 diff。
- Evidence: traceability Vocabulary「| release ticket | The epic's last ticket, the first CI release (U4) |」，新列「| later release ticket | ... (an epic's last ticket or a maintenance ticket, as `docs/agents/release.md` says) |」；release.md:9-11「A release ticket is the epic or maintenance ticket that bumps the version ... A later release ticket is one after epic 0009's close.」
- Impact: 讀 release.md 的 agent 會把任何調版號的票都當成「release ticket」，而 spec 的 AC-7／O3 (b) 只指第一張。新的 AC-9 和 O3 (d) 的適用對象需要靠上下文推斷。
- Suggested fix: 在 release.md 明確區分 epic 0009 的「release ticket」（AC-7）與「later release ticket」（AC-9），或讓詞彙表與 release.md 採用同一個定義。

#### STD-12 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/traceability.md:303（K12）、:54（U7）；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/helpers/publish-fixture.mjs:191
- Requirement: D17：「Each check against `main` that this spec defines names `refs/remotes/origin/main`」（範圍限兩個檢查）
- Summary: K12 列與 fixture 註解仍用短名 `origin/main` 描述 CI checkout 形狀。D17 的範圍只限兩個檢查，所以這不算違規，但 spec 內部用語不一致。
- Evidence: K12「a full clone detached at `v<V>` with `origin/main` present」；publish-fixture.mjs:191「so `origin/main` and the tags come」。自檢表 :438 卻寫 K12 cases verify `refs/remotes/origin/main`。
- Impact: 影響小。讀者可能以為 K12 驗的是短名解析。
- Suggested fix: 把 K12 的文字改成 `refs/remotes/origin/main`，與自檢表的說法一致。

#### STD-13 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/traceability.md:16-23、Self-check (revision 3.2)
- Requirement: AGENTS.md hard rule 3 與 ADR-0003（凍結 prompt、四軸、兩輪上限）；review.md:53-56（修訂新增的內容要先自審）
- Summary: Revision 3.2 在兩輪上限後新增了大量規範表面（D15–D17、AC-9、W13–W14、SH01–SH10、S8-09–S8-12、R2 的十七個字串）。審查方式是兩位非四軸的 reviewer、一輪修訂、一次重檢，再加自檢，沒有走凍結 prompt 的四軸審查。依 3.1 的先例與 review.md，這在規則允許範圍內；列出來是為了涵蓋完整。
- Evidence: ticket :163-164「two independent Opus 5.5 reviewers, one revision round, re-check」；traceability :16-23「self-checked below」。
- Impact: 新表面沒有經過 Completeness 與 Verifiability 兩軸的固定標尺檢查，例如 AC-9 的「quoted whole」能不能無歧義判定。
- Suggested fix: 不需要改。若使用者希望，可對 AC-9 與 SH 列補一次四軸中的 Verifiability 審查。

#### STD-14 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/docs/agents/release.md:86、:198；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:282
- Requirement: 沒有成文規則（repo 沒有 editorconfig／markdownlint）；只是和周圍約 100 欄換行的一致性
- Summary: 新改的行明顯超出檔案慣用的換行寬度。
- Evidence: release.md:86「first requires `refs/remotes/origin/main` to exist) and the publish gate, then `npm stage publish` stages create-wxl `<V>` on npm.」（約 130 欄）；:198 約 125 欄；release-docs.test.mjs:282 的 env 物件寫成一行，約 230 欄。
- Impact: 純風格，影響 diff 可讀性。
- Suggested fix: 依周圍慣例重新換行。

#### SMELL-01 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:13-14
- Requirement: Smell baseline: Middle Man / Mysterious Name（judgment call）
- Summary: 把 `join` 改名匯入成 `pathJoin`，再立刻用 `const join = pathJoin` 轉回原名。這一層別名沒有任何作用，而且在 import 區塊中間夾了一個非 import 敘述。
- Evidence: `import { join as pathJoin } from 'node:path'\nconst join = pathJoin\nimport { UPSTREAM_SLUG } from '../../scripts/fork-init.ts'`
- Impact: 讀者會去找改名的理由（例如名稱衝突），但其實不存在；import 順序也變得不整齊。
- Suggested fix: 還原為 `import { join } from 'node:path'`。

#### SMELL-02 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:111 與 :359；:371 與 :390；:156、:191、:254
- Requirement: Smell baseline: Duplicated Code（judgment call）
- Summary: 同一個字面值與設定程式碼在檔案裡重複出現：pattern 字面值已經有 `PATTERN_SPAN` 常數，TP-11 清單又寫一次；trim 句子在 TP-11 清單與 TP-12 的 `const sentence` 各寫一次；三個 describe 各自用一樣的 `beforeAll(async () => { rule = buildRule(await read(RELEASE)) })`。
- Evidence: `const PATTERN_SPAN = '^[0-9a-f]{40}$'` 與清單中的 `'^[0-9a-f]{40}$',`；`const sentence = "removes space, tab, carriage return and line feed characters from the two ends of the user's whole message, and nothing else"` 與 TP-11 清單同一字串。
- Impact: R2 字串一改就得同步多處，漏改會讓兩個測試對同一條規則給出不同結論。
- Suggested fix: 抽出 `TRIM_SENTENCE` 常數，在 TP-11 清單引用 `PATTERN_SPAN` 與 `TRIM_SENTENCE`；三個 beforeAll 合併成一個模組層級的 `ruleFromFile()` 快取。

#### SMELL-03 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/tests/unit/workflows/publish-npm.test.ts:223-233、:245-266；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:280-300、:341-346
- Requirement: Smell baseline: Duplicated Code / Data Clumps（judgment call）
- Summary: 兩個測試檔各自實作暫時 git repo 的輔助函式（env 清理、commit、update-ref），也各自維護一份內容相同的「同名 ref」清單 `[label, create, remove]`。兩邊執行指令的方式還不一樣：publish-npm.test.ts 自己用 ` && ` 和空白切開逐段執行，release-docs.test.mjs 則交給 `sh -c`。
- Evidence: publish-npm.test.ts:227「for (const part of run!.split(' && ')) { const [cmd, ...args] = part.split(' ') ...」；release-docs.test.mjs:285「spawnSync('sh', ['-c', command], ...)」。兩份清單都列出 lightweight tag、annotated tag、branch、`refs/tags/refs/remotes/origin/main`。
- Impact: W13 與 SH07 的情境清單可能各自漂移。自製的 `&&` 解析器和 GitHub runner 的 bash 語意不同，例如指令含引號時會切錯；目前有 `expect(run).toBe(STEP5)` 擋住，但兩檔的語意基準不一致。
- Suggested fix: 把同名 ref 清單與暫時 repo helper 放到共用模組（release-docs 已經從 `../../scripts` 匯入，跨目錄引用可行），並統一用同一種執行模型。

#### SMELL-04 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.github/workflows/publish-npm.yml:51；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/tests/unit/workflows/publish-npm.test.ts:45；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:310、:363；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/docs/agents/release.md（RP2）；traceability.md D17／W6／listing／RP2／R2
- Requirement: Smell baseline: Shotgun Surgery（judgment call；逐字釘死是 spec 刻意的設計）
- Summary: D17 的指令字串逐字出現在至少八個地方（workflow、兩個測試檔、release.md、traceability 的 D17／W6／listing／RP2／R2、spec.en）。
- Evidence: `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main` 與 `<SHA>` 版本分散在上列各檔。
- Impact: 以後只要改一次指令（例如加 `--quiet`），就得同步改很多檔；這次 ticket 的 Deliverable 就漏改了（見 STD-05）。
- Suggested fix: 不一定要改，這是 spec 刻意的逐字釘選。可以讓 publish-npm.test.ts 的 STEP5 從 traceability 讀取，或至少在 D17 列出所有逐字出現的位置清單。

#### SMELL-05 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:280-293
- Requirement: Smell baseline: Mysterious Name（judgment call）
- Summary: 輔助函式命名過短：`sh`、`ok`、`fill`、`cmd`。其中 `ok` 實際是「執行，非 0 就丟例外，並回傳 stdout」，名稱看不出來。`A`／`X` 沿用 SH06 的 spec 用語，可以接受。
- Evidence: `const ok = (command) => { const r = sh(command); if (r.code !== 0) throw ...; return r.stdout }`；`const fill = (command, sha) => command.replaceAll('<SHA>', sha).replaceAll('<V>', FULL_VERSION)`
- Impact: 可讀性稍差。
- Suggested fix: 改名為 `runOrThrow`、`fillPlaceholders`、`rp2Commands` 等。

#### SMELL-06 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:329-338；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/tests/unit/workflows/publish-npm.test.ts:281-283
- Requirement: 不在 Fowler baseline 內，屬判斷性觀察：測試之間共用可變狀態（順序耦合）
- Summary: SH06 在共用的暫時 repo 建立 `refs/tags/<A 的 7 碼>`、`refs/tags/<A 的 40 碼>` 與 `v3.2.1`，之後都沒有刪除，所以後面的 SH07 各個 case 都在這些額外 ref 存在的情況下執行。publish-npm.test.ts 的 W14 也在 beforeAll 刪掉 REMOTE_REF、在 afterAll 才補回，依賴 describe 的執行順序。
- Evidence: SH06：`ok(`git update-ref refs/tags/${A.slice(0, 7)} ${X}`)`、`ok(fill(cmd.tag, A))`，沒有對應的移除；SH07 用 try/finally 只移除自己建立的 ref。
- Impact: SH07 測到的不是 spec 描述的「只有 W13 (a)–(d) 存在」的 repo；單獨執行 SH07 或調換順序時，結果的前提會不同。
- Suggested fix: 讓 SH06 在 finally 裡刪掉自己建立的 tag，或每個 case 各自建立 repo。

## Spec
### Spec (16 findings: 0 high, 2 medium, 14 low)
Coverage and limits (the reviewer's own statement, verbatim):

~~~~text
範圍：只看 SPEC 軸。依任務提供的 base e3f4cd6 和 HEAD 76ccb7b（單一 commit），讀取 scratchpad 中擷取的 diff 與 commit log，加上 worktree 內的相關檔案：traceability.md、spec.en.md、spec.zh-TW.md、release.md、publish-npm.yml、兩個測試檔、OPEN-QUESTIONS.md、T-0074、T-0075、chain-analysis.md、workflow.md、issue-tracker.md。任務寫明 worktree 是乾淨的，只審 committed 內容，沒有 pending 或 untracked 變更需要納入。

限制：這個 session 只有 Read、Glob、Grep，沒有 shell。所以沒有跑 vitest，也沒有自己算 git hash-object。synced_from_sha 是用 diff 的 index 行比對：spec.en.md 新 blob 是 d714023，和 zh-TW 標記 d7140230b4f00240f3c812e581f88bc5aa60db9a 一致，parent 量到的值也是這個。SPEC-04 的測試數是我讀原始碼手動數的。

已確認沒有問題的項目：
- traceability、spec.en、spec.zh-TW 都是 revision 3.2，改動段落的中英文內容一致（除了 SPEC-07 的 that/whether 差異）。
- release.md 的 RP2、RP5 和 traceability 一致；F2 一致；「later release ticket」三句話都在，R2 的十七個字串都在。
- release.md 只有一個 `^…$` code span，「 characters from the two ends」只出現一次，沒有第二條 trim 句。prose 版的 pattern 沒被釘住，見 SPEC-06。
- release.md 沒有 `git log origin/main`、`at least one field`，也沒有短名 `origin/main`。
- OQ-027 有 dated note，但措辭有缺漏，見 SPEC-03。
- T-0075 是 blocked_by [T-0074]，Deliverable、AC 標題、zh-TW 段都寫 revision 3.3，沒有吸收 isolation、R-3、MN3 的範圍。release.md 的 RP5 (c) 保留了 npm logout 那句，沒有修改。但 `gh` 路徑的交接沒有落在 T-0075，見 SPEC-02。
- W06、W12–W14、SH01–SH10 都有對應測試。

刻意排除：chain-analysis.md:108 仍寫「revision 3.2 兩張票共用」，這是 ticket 已聲明保留的歷史審查紀錄，沒有列為 finding。AC-8/S8-08 和 AC-9 依設計留到 stage 8 或之後的發布 ticket，沒有列為缺漏。
~~~~

#### SPEC-01 · medium · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/docs/agents/release.md:79-80
- Requirement: spec.en.md「The tag.」要求 "It never uses `git push --tags`, overriding the user's general rule in this repository"。traceability.md:55 的 U8 規定 RP2 在本 repo 優先於使用者一般規則。traceability.md:365-366（revision 3 self-check）寫明 "R2 puts the sentence in `release.md`, which is where an agent reads the procedure"。
- Summary: 這次 RP2 改寫成 traceability 的句子時，release.md 原本那句明確覆寫使用者一般規則的話被刪掉了。原文是「In this repository the agent must never `git push --tags`, whatever a general rule says (U8)」，現在只剩「never `git push --tags` (U8)」。
- Evidence: diff 中舊 release.md 的 RP2（captured diff 第 1317-1319 行）有 "In this repository the agent must never `git push --tags`, whatever a general rule says (U8)"。新的 release.md:79-80 只寫 "pushes it alone with `git push origin v<V>`, never `git push --tags` (U8)"。用 Grep 搜 docs/、AGENTS.md、CONTRIBUTE.md 的 "general rule"，release.md 已經沒有命中。使用者全域 CLAUDE.md 的 Release 規則明寫「建立並推送 tag（`git tag` + `git push --tags`）」，chain-analysis.md:83 的 G4/BB-7 也把「依使用者全域規則 `git push --tags`」列為已知路徑。
- Impact: agent 照 release.md 執行時，文件裡已經沒有「本 repo 覆寫全域規則」這句話，可能照全域規則用 `git push --tags`，一次推出多個 tag，正好違反 U8 和 one-tag-at-a-time。R2 的字串檢查只釘住 `never \`git push --tags\``，所以測試抓不到這個退步。
- Suggested fix: 在 release.md 的 RP2 補回「in this repository, whatever a general rule says」這類覆寫句，並考慮在 R2 加一條字串檢查把它釘住。

#### SPEC-02 · medium · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:37-57
- Requirement: traceability.md:425 "D15 | B4 ... Not closed and not claimed: `gh` in a shared account is within the agent's reach. Whether the `gh` path stays is T-0075's"；traceability.md:450-451 "Not closed: `gh` in an account the agent shares (T-0075)"。
- Summary: revision 3.2 的 self-check 把「`gh` 這條讀取路徑是否保留」明確交給 T-0075，但 T-0075 這次被修改後，Deliverable 和 Acceptance criteria 都沒有這一項，交接會落空。
- Evidence: T-0075 的 Deliverable（37-48 行）只列 npm sign-in 隔離、R-3、D11/MN3 措辭；AC（50-57 行）只有三項，都沒有提到 `gh pr view` 和 `gh run view` 這條路徑。T-0075 的 Comments 寫「Nothing else in this ticket was changed」。D15 和 D16 現在都把 `gh pr view <n> --json mergeCommit` 和 `gh run view <run-id> --json headSha` 列為合格來源（release.md:62、99）。
- Impact: 使用者和 agent 共用同一個 macOS 帳號時，`gh` 的 binary、設定和認證都在 agent 能碰到的範圍（chain-analysis B4）。如果 T-0075 開工時沒有人回頭讀 self-check，這個已宣告但沒關閉的缺口就沒有票承接，S-1 的「terminal 來源可被 agent 竄改」會換成 `gh` 的形式留下來。
- Suggested fix: 在 T-0075 的 Deliverable 或 AC 加一項：在 revision 3.3 決定 `gh` 路徑要保留、限制還是移除。或在 T-0075 的 Context 引用 traceability.md:425。

#### SPEC-03 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/OPEN-QUESTIONS.md:1110
- Requirement: traceability.md D16（第 78 行）："If npm shows no ref, or no commit in all 40 digits, the version fails RP5 and F3 applies"；release.md:107-109 也寫 "no ref, or no commit in all 40 digits"；S8-11 (a)「no ref shown」是獨立的一種情況。
- Summary: OQ-027 的 2026-12-10 dated note 對 D16 的描述不完整。它寫「A page that shows neither, or shows no commit in all 40 digits, is rejected by F3」，漏掉了「有 commit 但沒有 ref」的情況。
- Evidence: OPEN-QUESTIONS.md:1110 "A page that shows neither, or shows no commit in all 40 digits, is rejected by F3"。照字面，「neither」是 ref 和 commit 都沒有；顯示完整 commit 但沒有 ref 的頁面不在這句的退回範圍內。
- Impact: 下一次發布時，如果有人把 OQ-027 當參考，可能把「只顯示 commit、沒有 ref」誤判成不必退回，和 D16、RP5 (c) 矛盾。
- Suggested fix: 改成「A page that shows no ref, or no commit in all 40 digits, ...」，和 D16 的措辭一致。

#### SPEC-04 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:289-301
- Requirement: AGENTS.md hard rule 2（coverage report table）；docs/agents/workflow.md:118-121（ticket record 的驗證主張必須能重現）。
- Summary: coverage report 表（hard rule 2）的測試數和原始碼對不起來，有幾列重複計算或算錯。
- Evidence: 我手動數 tests/unit/workflows/publish-npm.test.ts：W12 是 3 個 it.each，W13 是 4×2=8，W14 是 2。表上寫「16 W12 tests」「15 W14-named tests」，看起來是把 describe 名稱「W12-W14」底下的 13 個測試同時算進 W12 和 W14；各列加起來 2+16+8+15=41，也超過檔案總數 40。release-docs.test.mjs 方面：SH05 有 9 個案例（one g、inner space、inner LF、0x、URL、HEAD、main、版本 tag、empty），所以這列是 17 不是 16；trim 那組有 5 個 build-from-file guard（vertical tab/form feed、少了 tab、表外名稱、沒有 `^…$` span、widened pattern），所以是 21 不是 20；既有測試是 23+9+2=34，不是「43 existing」。正確合計 72+34=106，和回報的 106 passed 一致，但表上 16+20+7+5+17+5+43=113 對不上。（我手上沒有 shell，沒有實際跑 vitest，以上是讀原始碼數出來的。）
- Impact: 這張表是結案證據，數字錯誤會讓後續稽核誤判覆蓋範圍。實際覆蓋沒有缺口。
- Suggested fix: 依實際測試名稱重算，並附上可重現的指令（例如 vitest --reporter=verbose 的輸出摘錄）。

#### SPEC-05 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/docs/agents/release.md:81-83, 112-116, 10-13
- Requirement: traceability.md:342-345：S8-09 (2) 要記錄 `git rev-parse refs/tags/v<V>^{commit}` 的輸出，(4) 沒有被拒絕的訊息時要寫 "none refused"；S8-10 要記錄 run 的 commit「and its source」，以及「The report says the user compared them before approving」；S8-11 遇到 F3 by D16 時要寫出 (a)–(d) 中是哪一種；S8-12 沒有成功時要記錄 exit code。
- Summary: release.md 是之後的發布 ticket 實際照著做的程序，但它沒有寫出 AC-9 判定時需要的幾項紀錄內容，agent 照 release.md 做完可能還是過不了 AC-9。
- Evidence: release.md 的 RP2 只要求紀錄「quotes the SHA message whole, ... the user's message naming the source ..., each message the agent refused, with the reason」。RP5 只要求「quotes the user's report of the run's commit and of the entry's ref and commit」。release.md:11-13 只說「how step 5 ... concluded」。上面 S8 列出的這些項目在 release.md 都沒有出現，R2 也沒有釘住。
- Impact: 之後的發布 ticket 如果只依 release.md 行事，可能漏記 run commit 的來源或「核准前已比對」這類只能在當下取得的證據，AC-9 就無法達成，而且事後補不回來。這比較像 spec 本身的缺口（traceability 沒要求 release.md 寫這些），不是這次實作偏離規格。
- Suggested fix: 在 release.md 的 RP2、RP5 補上 S8-09 到 S8-12 要求的紀錄欄位，或由使用者裁定這部分由 traceability 承擔就好。

#### SPEC-06 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/docs/agents/release.md:66-67
- Requirement: AC-6（spec.en.md）"`release.md` states one acceptance rule for the SHA message, one trim and one pattern"；R2（traceability.md:283）"One rule only"；D15 把 prose 定為規則本體，pattern 只是 shorthand。
- Summary: 接受規則在 release.md 裡其實寫了兩次：一次是 prose「exactly 40 characters, each one of `0-9` or `a-f`」，一次是 pattern `^[0-9a-f]{40}$`。R2 和測試只釘住 pattern 和 trim 句，prose 那一半沒有被釘住，也沒有參與 buildRule。
- Evidence: release-docs.test.mjs:136-148 的 buildRule 只從 `^…$` code span 取 pattern。TP-11 的十七個字串裡沒有 "exactly 40 characters, each one of"。之後如果有人把 prose 改成例如「`0-9` or `a-f` or `A-F`」，pattern 和 prose 會互相矛盾，所有測試仍會通過。
- Impact: 這正是本次要檢查的「第二條未釘住的 pattern」：目前內容一致，但這段規則文字將來被改動時沒有測試保護。self-check（traceability.md:419）也只承認 trim 有這個限制，沒有提到 prose pattern。
- Suggested fix: 在 R2 加釘 "exactly 40 characters, each one of `0-9` or `a-f`"，或在 self-check 明列這個限制，交給 stage 6 人工閱讀。

#### SPEC-07 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/spec.en.md:182-183
- Requirement: docs/agents/language.md 雙語同步要求；ticket Comments（T-0074:199 之後）「D16 and RP5 say the agent 'checks whether RP2's SHA appears in' ... so that the check is not read as taking a SHA out of a longer text (D15)」。
- Summary: spec.en 寫「the agent checks that the confirmed SHA appears in it as each commit」，traceability 的 D16 和 RP5、release.md:115 以及 zh-TW:111 都寫「checks whether」/「是否」。en 和 zh 在這段的語意不完全相同。
- Evidence: spec.en.md:182-183 是 "the agent checks that the confirmed SHA appears in it as each commit"；spec.zh-TW.md:111 是「agent 核對確認過的 SHA 是否就是回報裡的那兩個 commit」；traceability D16 是 "checks whether RP2's SHA appears in it"。
- Impact: 「checks that」可以讀成「確保」，和 ticket 刻意改用「whether」的理由（避免被讀成從報告裡擷取 SHA）不一致。實際影響小。
- Suggested fix: spec.en.md 改成「checks whether」，再重新計算 synced_from_sha。

#### SPEC-08 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/spec.en.md:212-213
- Requirement: spec.en.md「Later release tickets (revision 3.2)」那一段；traceability.md:441-445 只要求 release.md 寫三件事。
- Summary: spec.en 說「`release.md` says the same where it defines the release ticket」，但 release.md:10-13 只寫了三件事（stage 8 是 AC-9、狀態、step 5 紀錄），沒有寫「PR 在第 6～7 階段之後合併」，也沒有寫「證據規則同樣適用」。
- Evidence: release.md:10-13 是 "A later release ticket is one after epic 0009's close. Three things hold for it: its stage 8 is AC-9; it is `review` from stage 6, ...; and its record notes ... how step 5 ... concluded"，沒有 PR 合併順序，也沒有 user's report 的證據規則。
- Impact: spec 和 traceability 對 release.md 應該寫多少內容說法不一致，stage 6 判讀時會有歧義。
- Suggested fix: 把 spec.en（和 zh-TW）改成「`release.md` states the stage 8, the statuses and the step 5 note」，或在 release.md 補上另外兩項。

#### SPEC-09 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.specs/0009-npm-trusted-publishing/spec.en.md:233
- Requirement: D16（traceability.md:78）；chain-analysis S-1 直接引用 B1 這句，說明它在正常操作下會失效。
- Summary: spec 的 B1「The commit comparison against the confirmed SHA is what catches this」沒有跟著 D16 補上「由使用者本人、40 碼」，release.md:227-229 卻補了（over all 40 digits, by the user）。spec 和 release.md 對同一個控制項的描述不一致。
- Evidence: spec.en.md:233（zh-TW:146 以下的 B1 段同樣沒改）沿用 revision 3.1 的句子；release.md:227-229 已經改寫。
- Impact: B1 是 S-1 串連分析引用的那句話，沒有同步會讓威脅模型看起來還允許 7 碼或由 agent 比對。屬於措辭層級的問題。
- Suggested fix: B1 改成「The user's own 40-digit comparison of the run's commit and the staged entry's commit against the confirmed SHA (D16)」，en 和 zh 同步修改。

#### SPEC-10 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/docs/agents/release.md:85-86, 196-198
- Requirement: traceability.md RP3 列（沒有修改）；T-0074 test plan 的 coverage notes「What each green changes」只列了 line 8、release-ticket 定義、RP0 (c)、RP2、RP5、F2 和最後一節。
- Summary: RP3 新增「(step 5, which first requires `refs/remotes/origin/main` to exist)」。traceability 的 RP3 列沒有這段，test plan「What each green changes」也沒列 RP3，屬於沒有被要求的範圍。另外，這兩處新寫的行明顯超過檔案其他地方約 100 欄的換行寬度。
- Evidence: release.md:86 "first requires `refs/remotes/origin/main` to exist) and the publish gate, then `npm stage publish` stages create-wxl `<V>` on npm." 是一整行超長；release.md:198 "`refs/remotes/origin/main`, a workflow defect). Do not re-run. A new code ticket fixes it, and the fix ships as the next patch." 也超寬。執行者的 Comments 有提到 RP3，但 plan 沒有列。
- Impact: 內容本身正確、無害，但 release.md 和 traceability RP3 的文字出現落差，排版也不一致。
- Suggested fix: 二擇一：traceability RP3 補上同樣的說明，或從 release.md 拿掉。這兩行重新換行。

#### SPEC-11 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:25
- Requirement: docs/agents/workflow.md:118-121（path:line 必須對應到指名的 commit）；T-0075 的 Comments 說除了 revision 編號之外沒有其他修改。
- Summary: T-0075 的 Context 引用 `spec.en.md:206-207`（threat model 排除 admin）。revision 3.2 在 spec.en.md 新增了不少行，這個行號已經不對，現在的位置大約是 spec.en.md:250-251。
- Evidence: spec.en.md:250-251 是 "**Outside the threat model:** GitHub, npm and their OIDC issuance; ... anyone with admin rights on the repository or the npm account."；舊的 206-207 現在落在「Timing and ticket states」段。
- Impact: T-0075 開工時讀者會被導到錯的位置。
- Suggested fix: 改成 `spec.en.md:250-251`，或註明「at revision 3.1」。

#### SPEC-12 · low · confidence low
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:199-206, 315-316
- Requirement: docs/agents/workflow.md:123-125 "A new or changed spec decision ... is shown to the user as a short decision summary and confirmed before it is implemented, even under that authorization."
- Summary: 「SHA message」的定義（單獨一則訊息、tag 名稱和來源要另外傳），以及 D16 的「下一個 patch 要等 RP5 (c) 修訂後才能打 tag」，看起來是在使用者回覆「都照建議」之後才加進 D15/D16 的內容。前者記錄為 stage 5 結束後才 listed to the user，而不是在實作前確認。
- Evidence: T-0074:199-206 "Changes from the reviewed draft: D15, RP2, the vocabulary and S8-09 gain the SHA message ... it adds no D-number"；T-0074:315-316 "Listed to the user on 2026-12-10: at RP2 the SHA comes in a message of its own ..."（寫在 close of stage 5）。T-0074:168 摘要的 D16 只寫 "if npm does not show the ref or the full commit, that version is rejected by F3"，沒有提到「next patch 要等 RP5 (c) 修訂」，而這個代價可能造成發布凍結。
- Impact: 不確定：ticket 主張這屬於草稿裡已經列出的 open item，使用者的「都照建議」已經涵蓋。如果不算涵蓋，就是改動過的決定內容沒有在實作前取得確認。交給使用者裁定。
- Suggested fix: 請使用者明確確認 SHA message 的規則，以及 D16「下一個 patch 等修訂」這個代價，並把確認引述記入 Comments。

#### SPEC-13 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/tests/unit/workflows/publish-npm.test.ts:223-234
- Requirement: traceability W12/W13/W14："step 5's `run`, executed as the workflow spells it"。
- Summary: W12–W14 的測試沒有透過 shell 執行 step 5，而是把 run 字串依 ' && ' 拆開，再用 spawnSync('git', …) 逐段執行、模擬 && 的語意。GitHub 實際是用 bash -e 執行。
- Evidence: runStep5At 用 `run!.split(' && ')` 拆字串，對每段呼叫 `git(...args)`。release-docs.test.mjs 的 SH06/SH07 則是用 `spawnSync('sh', ['-c', command])`，兩邊的做法不一致。
- Impact: 目前有 `expect(run).toBe(STEP5)` 先檢查字串完全相符，所以風險很小。但這不算字面意義上的「as the workflow spells it」；如果將來 step 加了引號或管線，這種模擬會失準。
- Suggested fix: 改成用 `bash -e -c` 執行整串 run，和 GitHub 的預設 shell 一致。

#### SPEC-14 · low · confidence medium
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:304-308, 194-204, 341-354
- Requirement: SH06/SH07（「RP2's commands as `release.md` spells them」）；SH08「at either end or both: ... a carriage return and line feed」。
- Summary: 測試在 SH 列邊界上的幾個小缺口：(1) RP2 指令的 find 只取第一個符合前綴的 code span（hits[0]），release.md 如果另外寫了一條前綴相同但內容不同的指令，那條不會被執行到；(2) SH08 只測了尾端的 CRLF，沒有測開頭的 CRLF；(3) SH07 是一次只放一個同名 ref，沒有測 W13 (a)–(d) 同時存在的情況。
- Evidence: `return hits[0]`；SH08 的案例只有 `${SHA}\r\n`，以及 several 案例中前端的 ` \t\r\n `（含 CR、LF，但不是單獨的開頭 CRLF）；SH07 在 it.each 裡逐一建立再刪除。
- Impact: 小。release.md 目前每個前綴只有一個 span，現況正確。
- Suggested fix: find 改成在前綴命中超過一個時直接失敗；補一個開頭 CRLF 的案例；視需要加一個四個同名 ref 同時存在的案例。

#### SPEC-15 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/.proj.tickets/0009-npm-trusted-publishing/T-0074-unambiguous-sha-sources.md:5-10
- Requirement: docs/agents/issue-tracker.md:87-95：這些欄位是在設成 `pending` 時附上的。
- Summary: status 已經是 review，frontmatter 仍保留 pending_reason、pending_evidence、pending_on、revisit_when。revisit_when 寫的是「RP2 must not start while this ticket is pending」。
- Evidence: T-0074:162 寫 "The `pending_*` fields stay as history"，是刻意保留。
- Impact: 只是資訊性問題。依 frontmatter 篩選 pending 原因的檢視可能把它誤列進去；這是刻意的決定，交給使用者判斷是否接受。
- Suggested fix: 二擇一：移到 Comments 保存歷史，或在 issue-tracker.md 註明保留這些欄位是允許的。

#### SPEC-16 · low · confidence high
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074/create-wxl/test/release-docs.test.mjs:13-14
- Requirement: 程式碼可讀性（不屬於 spec 要求）。
- Summary: `import { join as pathJoin } from 'node:path'` 之後接著 `const join = pathJoin`，再下一行又是 import。寫法多此一舉，import 也夾在敘述句中間。
- Evidence: 第 13-15 行。
- Impact: 沒有功能影響，只是 nit。
- Suggested fix: 還原成 `import { join } from 'node:path'`。
