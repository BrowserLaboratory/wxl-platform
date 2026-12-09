# Code review: T-0078 (stage 6)

Review surface: committed layer, base and merge-base `bba893ea6689267ff38c007065e149c661dcbdc7`, HEAD
`8b9626230296e7daf8edd3ff8b7632398629803e`, branch `tickets/T-0078/hook-cached-removal-and-untracked-tree`; two commits
(`68d0d1b`, `8b96262`), one captured diff file for the whole change. The worktree was clean, so no pending or
untracked layer was reviewed.
Reviewers: `harness-reviewer` (Opus 5.5, high effort), read-only, one axis each (Standards, Spec), given the captured
diff file and tools limited to Read, Glob and Grep (no shell: nothing was executed, so claims about git behaviour are
derived, with the confidence each finding states). Findings are verbatim; they are not merged or re-ranked across axes.
Dispositions are in `code-review-T-0078-disposition.md` and the ticket's "Stage 6 review" section.

## Counts

| Axis | Findings | High | Medium | Low | Worst issue |
|---|---|---|---|---|---|
| Standards | 21 (STD-1 to STD-13, SMELL-1 to SMELL-8) | 0 | 1 | 20 | STD-1: the hook's header point 7 says the hook writes no index entry under `platform/` and does not complete the push, which the new cached-only branch does |
| Spec | 16 (F1 to F16) | 0 | 1 | 15 | F1: the probe and remedy trigger is wider than S50 clause 3, so states other than a cached-only removal change from O5 to O2 without a test |

Total: 37.

## Standards
### Standards (21 findings: 0 high, 1 medium, 20 low)
Coverage and limits (the reviewer's own statement, verbatim):

~~~~text
審查軸：只審 STANDARDS。範圍是 bba893ea…8b962623 這兩個已 commit 的變更（diff 在 /private/tmp/claude-501/s/892895132392/scratchpad/t0078.diff，commit 清單在 /private/tmp/claude-501/s/892895132392/scratchpad/t0078.log）。依任務說明，worktree 是乾淨的，不需要另外看 pending 或 untracked 的變更。我讀過的標準文件：AGENTS.md、docs/agents/language.md、review.md、issue-tracker.md、workflow.md（stage 5/6）、claude-orchestration.md、GLOSSARY.md、ADR 清單（逐條看過與語系資料夾相關的 0008），以及 smell-baseline.md。另外讀了 scripts/pre-commit.sh 的完整前段與新增段落、scripts/generate-redirects.ts:540-620，以及新增的測試段落。限制：這次可用的工具只有 Read/Glob/Grep，沒有 shell，所以沒有跑 vitest，也沒有用 git 驗證 STD-2（`git checkout <tree> -- <paths>` 會不會印出 `Updated N paths`）和 STD-7（0d277fa 與 bba893e 的關係），這兩項的信心度已標成中。lint 和 prose-audit 已經檢查的項目沒有重複檢查。spec 符合度（例如測試案例和 test plan 逐列是否一致）屬於另一個審查軸，這次只報到牽涉文件標準的部分（STD-11）。spec 和 traceability 裡「the hook's lines keep raw names (TB-S4)」這類舊敘述（traceability.md:3288、3384）不在這次 diff 內，所以沒有列成 finding，交由 parent 判斷要不要提給使用者。
~~~~

#### STD-1 · medium · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:89-91（對照 :566-569）
- Requirement: 程式碼註解要和行為一致；hook 開頭的說明是 0007 O2/O5/O7 契約的唯一敘述（AGENTS.md「Verify against the surface…」；這次修改自己也同步更新了第 1 點，第 7 點卻沒更新）
- Summary: 開頭註解第 7 點還寫著 hook 不寫 platform/ 底下的 index、也不復原 push 的動作，但新的 cached-only 分支正是在做這件事。
- Evidence: 第 89-91 行：`Besides _redirects the hook writes no index entry under platform/ and does not undo its push's, so it runs none of these commands itself.`；第 567 行新增 `git checkout --no-overlay "$OWN_ENTRY^2" -- "${REST[@]}"`。帶 tree-ish 的 checkout 會改寫 index，也會改寫 working tree，也就是把 push 的 `git add` 復原。第 1 點（26-28 行）有更新，第 7 點沒有。
- Impact: 之後維護 hook 的人會依第 7 點的保證推論 W9 與 index_as_stashed 的行為，跟實際程式對不起來；同一份標頭兩處說法互相矛盾。
- Suggested fix: 第 7 點補一句例外：S50 clause 3 的空 patch 狀態下，hook 會自己補做 git 沒做完的 `checkout --no-overlay <entry>^2`；或改寫成「除了這一步之外」。

#### STD-2 · low · confidence 中（無法在本環境執行 git 驗證輸出）
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:567
- Requirement: hook 的慣例：呼叫 git 時一律加 `--quiet`（stash push 第 555/557 行、restore 第 281 行、stash drop 第 300 行），終端機只出現帶 `[pre-commit] ` 前綴的訊息
- Summary: 新增的 `git checkout --no-overlay "$OWN_ENTRY^2" -- ...` 沒有加 `-q`/`--quiet`。git 2.22 起，`git checkout <tree> -- <paths>` 會在 stderr 印出 `Updated N paths from <id>`（`git restore` 不會）。
- Evidence: `git checkout --no-overlay "$OWN_ENTRY^2" -- "${REST[@]}"`；cached-only 的測試（tests/pre-commit-sh.test.ts 的 expectCachedOnlyRemoval）只斷言 stderr 不含 O5_TEXT 與 W3，沒有限制多出來的 git 行。
- Impact: O2 成功的 commit 可能多印一行沒有前綴的 git 訊息（在中文 locale 的 git 下是翻譯過的文字），跟 hook 其他路徑的輸出不一致，測試也抓不到。
- Suggested fix: 加 `--quiet`，或比照 restore_entry 改用 `git restore --quiet --source=... --staged --worktree --no-overlay`；並在 cached-only 案例斷言 stderr 只有預期的行。

#### STD-3 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:545（對照 :554-569）
- Requirement: 註解要準確描述行為
- Summary: 註解說 `Every other push, and every other failure, is what it was.`，但實作沒有確認失敗原因真的是 `No valid patches in input`：只要 EMPTY_PATCH=true、entry 已存、而且 index 在 REST 下等於 HEAD，任何失敗都會被當成空 patch 吞掉；同一狀態下 push 成功時，stderr 也整個被丟掉。
- Evidence: 第 566 行的條件是 `[ "$pushed" -ne 0 ] && [ "$EMPTY_PATCH" = true ] && [ -n "$OWN_ENTRY" ] && git diff-index --quiet --cached HEAD -- ...`，沒有讀 `$WORK/push-err` 的內容；第 555 行是 `2> "$WORK/push-err"`，只有在 pushed≠0 時才 cat 出來。
- Impact: 註解的全稱保證比實際寬。在這個狀態下，若 push 因別的原因失敗（例如 checkout 階段的錯誤），會被當成成功繼續跑，錯誤訊息也看不到。
- Suggested fix: 把註解改成實際的條件；或比對 push-err 是否含 git 的空 patch 訊息（要注意 git 的 i18n），不符時照原本的方式失敗。

#### STD-4 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:540-541
- Requirement: 註解要準確描述行為
- Summary: 註解寫 `The push is run on a throwaway index first to see that state`，但在 throwaway index 上跑的不是 push，而是 `read-tree HEAD`、`add -A` 加 `diff-index`。
- Evidence: 第 547-549 行：`GIT_INDEX_FILE="$WORK/probe-index" git read-tree HEAD` / `... git -c core.safecrlf=false add -A -- "${REST[@]}"` / `... git diff-index --quiet --cached HEAD -- ...`
- Impact: 讀者會以為 stash push 跑了兩次（可能留下兩個 entry），誤解 OWN_ENTRY 的判斷。
- Suggested fix: 改成「The push's own `git add` is replayed on a throwaway index first」之類的寫法。

#### STD-5 · low · confidence 中高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:482-483
- Requirement: 註解要準確描述行為
- Summary: 註解說展開的觸發條件是「When no file of a locale's folder is tracked」，但 ls-files 的 pathspec 是 TREES（`platform/<L>/challenge/`）。只要 challenge 樹底下沒有被追蹤的檔案，git 就會把整棵樹收成一筆，即使同一個語系資料夾裡的文章頁面有被追蹤也一樣。實際條件比註解寬。
- Evidence: 第 467 行：`git ls-files -z --others --exclude-standard --directory --no-empty-directory -- "${TREES[@]}"`；第 494 行比對的是 `[ "$path" = "$tree" ]`。
- Impact: 行為是對的，但註解把條件講窄了，之後的人可能誤以為「頁面有追蹤、說明頁全未追蹤」的情況不會展開。
- Suggested fix: 改成「When no file under a locale's brief tree platform/<L>/challenge/ is tracked」。

#### STD-6 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md:23-25, 39-41, 68
- Requirement: docs/agents/language.md「Why tickets are not dual-file」：`## 給使用者（zh-TW）` 承載使用者稽核的「這張票做什麼、做完長什麼樣」，要在同一次修改裡一起改；issue-tracker.md 的 Deliverable 段落
- Summary: test plan revision 2 把範圍擴大到 W6a–W6d 的名稱也要跳脫（briefFaultLine），但票的 Context 第 3 點、Deliverable 和 zh-TW 段落都還只寫 W4。
- Evidence: Deliverable：`W4 prints control characters in a directory name escaped.`；zh-TW：「三是 W4 會把目錄名稱裡的控制字元原樣印到終端機」；程式碼在 scripts/generate-redirects.ts:573-583 也改了 W6 的輸出。
- Impact: 使用者照 zh-TW 段落稽核時，看不到 W6 錯誤訊息的輸出也變了。
- Suggested fix: 在 Deliverable 與 zh-TW 段落補上「W4 與 W6 印出的名稱都會跳脫控制字元」。

#### STD-7 · low · confidence 中（本環境無 shell，無法用 git 確認 0d277fa 與 bba893e 的關係）
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md:72 與 :145
- Requirement: docs/agents/workflow.md:118-121 Ticket records：比對較早的 commit 時要釘在具名的 commit 上，紀錄要能重現
- Summary: 同一份票對 test plan 起草的 commit 有兩種說法。
- Evidence: 第 72 行：「It was drafted at `0d277fa`, which is `origin/main` (`18fd7a1`, T-0077's squash) plus ticket-record commits.」；第 145 行：「Test plan (stage 5) drafted against `bba893e`」。
- Impact: 計畫裡的 `path:line` 引用（例如 `tests/pre-commit-sh.test.ts:1753-1757`、`scripts/generate-redirects.ts:468-472`）要對哪個 commit 讀，會不明確。
- Suggested fix: 統一成一個 commit id，或註明兩者的關係。

#### STD-8 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md:226（對照 :5, :45-53）
- Requirement: workflow.md:118 Ticket records 的主張要可驗證、不互相矛盾
- Summary: coverage report 的備註寫 `No AC checkbox or status was changed.`，但同一個 commit（8b96262）把 status 從 processing 改成 review，也勾了 4 個 AC。
- Evidence: diff 第 9-10 行 `-status: todo` / `+status: review`；第 18-30 行有四個 `- [ ]` 變成 `- [x]`。
- Impact: 紀錄自己說沒改，但實際改了，追溯誰在什麼時候勾 AC 會混亂。
- Suggested fix: 改成「this entry changed no AC checkbox or status; the stage 6 entry move (status review, ACs 1–4 checked) is in commit …」，或另寫一條 Comments 記錄是誰勾的。

#### STD-9 · low · confidence 高（行為本身）；中（是否構成違規：專案已有大量前例）
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md:217-226
- Requirement: docs/agents/workflow.md:113「When the ticket closes — the coverage report table. Now the numbers are real.」
- Summary: coverage report 的 Measured coverage 欄每一列都是 `not measured (no coverage provider installed)`，改用 mutation check 代替。
- Evidence: `| not measured (no coverage provider installed) |`；package.json 沒有任何 coverage 相關設定。另外，在 .proj.tickets 裡搜尋 `not measured`，共 51 個檔案有出現，是既有慣例。
- Impact: 工作流程文件要求的是實際數字，目前一直沒有落實；hard rule 2 的第二張表格只有形式。
- Suggested fix: 記錄成流程層級的待決議題（裝 @vitest/coverage-v8，或修改 workflow.md 的字面要求），不必只在這張票處理。

#### STD-10 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md:96, 169-178
- Requirement: workflow.md:118-119：每個「驗證過」的主張都要附可重現的指令，或釘在具名 commit 的 path:line
- Summary: 有幾個驗證主張只有文字描述，沒有可重現的指令或 patch：「Red today … (reproduced with git 2.54.0)」，以及好幾個 mutation check（例如 `const dir = raw`、`EMPTY_PATCH=false forced`、`git ls-files without -z, read -r`）。
- Evidence: 第 96 行 `**Red today.** Git lists platform/<T>/challenge/, untracked_tree_child drops it, and no W4 line is printed (reproduced with git 2.54.0).`；紅燈紀錄表格裡的 mutation 欄只有描述，沒有對應指令。
- Impact: 之後的審查者要自己推敲怎麼重現紅燈。
- Suggested fix: 每個 mutation 附上一行 sed/patch 或 `-t` 指令。

#### STD-11 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1084-1088
- Requirement: 已核准的 test plan 第 1 列 Boundary conditions：「a symbolically linked index.md (skipped on Windows, with the reason)」
- Summary: 在 Windows 上，symlink 這個子情境是靜默略過的，沒有附上原因。
- Evidence: `const symlinks = process.platform !== 'win32'` / `if (symlinks) { mkdirSync(...); symlinkSync(...) }`：沒有 ctx.skip，也沒有寫出原因。
- Impact: 在 Windows 上，這個邊界條件會以綠燈出現但其實沒測，報告裡看不出來。
- Suggested fix: 把 symlink 拆成獨立的 it，用 `it.skipIf(process.platform === 'win32')` 或 ctx.skip 附上原因。

#### STD-12 · low · confidence 中
- Where: commit 8b9626230296e7daf8edd3ff8b7632398629803e 的 subject（/private/tmp/claude-501/s/892895132392/scratchpad/t0078.log:1）
- Requirement: GLOSSARY.md「locale folder（語系資料夾）」_Avoid_：語言資料夾、語系目錄；language.md 的台灣用語（資料夾）
- Summary: commit message 用了「只移出 index 的翻譯目錄」，同一句裡又用了正式詞「語系資料夾」，用詞不一致，而且「翻譯目錄」接近詞彙表避用的「語系目錄」。
- Evidence: `🐛 fix: pre-commit hook 處理只移出 index 的翻譯目錄、列出整個未追蹤的語系資料夾，並跳脫目錄名稱的控制字元（T-0078）`
- Impact: 影響小。squash 合併時，PR/commit 描述會由 /tw-emoji-* 技巧重新產生，屆時可以順便修正。
- Suggested fix: squash message 改成「翻譯說明頁資料夾」或「翻譯的說明頁」。

#### STD-13 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/generate-redirects.ts:589-591
- Requirement: 檔內的註解換行慣例（其他行大約在 100 欄換行）
- Summary: untrackedLines 的 JSDoc 重新換行後，有一行明顯過長（約 130 欄），前後行的寬度不一致。
- Evidence: ` * folder are left out of the file (W4a); another locale's brief folder is not used, and its short links open the primary locale's`
- Impact: 純排版問題，可讀性略差。
- Suggested fix: 重新把這段換行成跟其他行一樣的寬度。

#### SMELL-1 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1201
- Requirement: Duplicated Code（smell baseline，判斷題）
- Summary: 同一次修改才新增 `rulesAfterUntracking(P)` helper（第 1061 行），case (b) 卻把一模一樣的運算式整段內嵌一次。
- Evidence: `expect(rulesOf(expected)).toEqual(P === 'en' ? [...TEST_CHALL_RULES, ...DOOR_RULES_AT_ENGLISH, ...PARAMETERISED_RULES] : [...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES_AT_PRIMARY, ...ZH_PARAMETERISED_RULES])`
- Impact: 之後規則清單一改，兩處可能不同步。
- Suggested fix: 改成 `toEqual(rulesAfterUntracking(P))`。

#### SMELL-2 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1133-1138；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/unit/site/redirects.test.ts:919-920, 951-953
- Requirement: Duplicated Code（判斷題）
- Summary: W4a/W4b 的完整句子在測試裡出現三份：既有的 `w4LeftOut`/`w4Opens`（pre-commit-sh.test.ts:789-799）、新增的 `w4aLine`/`w4bLine`，以及 redirects.test.ts 的 `W4A`/`W4B`。redirects.test.ts 還另外手寫 `NAME` 對照表（與 LOCALE_ENGLISH_NAMES 重複），以及 `T` 的三元運算（與 OTHER 重複）。
- Evidence: `const w4bLine = (dir, L, P) => `[pre-commit] ${dir} is untracked, so _redirects does not use it: its challenge's ${LOCALE_ENGLISH_NAMES[L]} short links open ...``；`const NAME: Record<Primary, string> = { en: 'English', 'zh-TW': 'Traditional Chinese' }`；`const T: Primary = P === 'en' ? 'zh-TW' : 'en'`
- Impact: S-§4.5 的句子一改，要同步改三處以上（Shotgun Surgery 的前兆）。另一方面，字面寫死也有「不拿 production 當 oracle」的好處，所以這是取捨。
- Suggested fix: 在同一個檔案內，讓 w4Opens/w4LeftOut 由 w4bLine/w4aLine 衍生（逸出後加上錨點），或反過來；跨檔的部分可接受，但請在註解說明為什麼刻意寫成字面值。

#### SMELL-3 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1143-1151
- Requirement: Mysterious Name（判斷題）
- Summary: `refusedByFilesystem` 讀起來像查詢，實際上會在 repo 裡建立檔案（有副作用），而且呼叫端是靠這個副作用完成 setup。
- Evidence: `/** Create `dir/<file>` in the repository; true when the filesystem refused the name. */ function refusedByFilesystem(dir: string, file: string): boolean { try { write(repo, ...)`；呼叫端：`if (refusedByFilesystem(esc, 'index.md') || ...) ctx.skip(...)`
- Impact: 讀測試時，很容易漏看這行其實建立了 fixture。另外 `||` 短路時，後面的檔案不會建立（不過那時候已經 skip 了）。
- Suggested fix: 改名為 `tryWrite`/`writeOrRefused`，或拆成「建立」與「判斷是否 skip」兩步。

#### SMELL-4 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:496-505
- Requirement: Mysterious Name（判斷題）
- Summary: 新的頂層全域變數 `rest`，跟同一支腳本的關鍵陣列 `REST`（stash 的 pathspec）只差大小寫；`file`、`brief`、`tree` 也都是沒有 local 的全域變數，`tree` 在第 141 行已經用過。
- Evidence: `brief=${file%index.md}` / `rest=${brief#"$tree"}` / `case ${rest%/} in */*) continue ;; esac`
- Impact: bash 區分大小寫，所以不會出錯，但閱讀與 grep `REST` 時容易混淆。
- Suggested fix: 改名為 `below_tree` 或 `slug_part`，或把這段包進函式並用 local 變數。

#### SMELL-5 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:554-558
- Requirement: Duplicated Code（判斷題）
- Summary: stash push 的完整指令寫了兩份，兩份只差 stderr 是否導向檔案。
- Evidence: `if [ "$EMPTY_PATCH" = true ]; then git -c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m "pre-commit: stash unstaged changes" -- "${REST[@]}" 2> "$WORK/push-err" || pushed=$? else git -c core.safecrlf=false stash push ... || pushed=$? fi`
- Impact: 之後改 push 參數時，可能只改到其中一份。
- Suggested fix: 抽成函式 `push_stash()`，在 EMPTY_PATCH 分支呼叫 `push_stash 2> "$WORK/push-err"`。

#### SMELL-6 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/unit/site/redirects.test.ts:972-986
- Requirement: Duplicated Code（判斷題）
- Summary: 兩段完全相同的迴圈主體（ESCAPES 表一段、引號/反斜線一段），而且每一輪都重複呼叫 `trees(raw)`、`trees(esc)` 三次再用索引取值，可讀性差。
- Evidence: `for (const [i, [, line]] of trees(raw).entries()) { dirs.push(trees(raw)[i][0]); expected.push(line(trees(esc)[i][0])) }`（兩處）
- Impact: 難讀，之後也容易只改到一處。
- Suggested fix: 把兩張表合成一個 `[raw, esc][]` 陣列，用一個迴圈跑；可用 `trees(raw).forEach(([d, line], i) => { dirs.push(d); expected.push(line(trees(esc)[i][0])) })`，或用 zip 寫法。

#### SMELL-7 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1101-1102
- Requirement: Duplicated Code（重複斷言，判斷題）
- Summary: P = en 時，`w4EnglishPage(dir)` 就等於 `w4Opens(dir, 'zh-TW', 'en')`，跟前一行的 `w4Opens(dir, T, P)` 是同一個 regex，等於同一件事斷言了兩次。
- Evidence: `expect(occurrences(run.stderr, w4Opens(dir, T, P)), dir).toBe(1)` / `if (P === 'en') expect(occurrences(run.stderr, w4EnglishPage(dir)), dir).toBe(1)`；第 802-804 行：`function w4EnglishPage(dir) { return w4Opens(dir, 'zh-TW', 'en') }`
- Impact: 沒有多驗證任何東西，只會讓人以為這裡另外檢查了「今天的句子」。
- Suggested fix: 刪掉第二行，或在註解說明它刻意對應 test plan 的 `w4EnglishPage` 文字。

#### SMELL-8 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1206
- Requirement: 一致性（判斷題）
- Summary: 同一個陣列裡混用 template literal 和 `+` 串接。
- Evidence: ``[`platform/${T}/challenge/ `, `platform/${T}/ `, 'p\\n', 'q/', `platform/${T}/challenge/x/`, 'platform/' + T + '/challenge/r/']``
- Impact: 純風格問題。
- Suggested fix: 改成 `` `platform/${T}/challenge/r/` ``。

## Spec
### Spec (16 findings: 0 high, 1 medium, 15 low)
Coverage and limits (the reviewer's own statement, verbatim):

~~~~text
審查軸是 SPEC。我讀了以下資料：scratchpad 的 diff（共 829 行，已全部讀完）和 commit log（68d0d1b、8b96262）；worktree 中的 scripts/pre-commit.sh 全文、generate-redirects.ts 的相關段落、.vitepress/layout-error.ts（jsonStringifyEscaped）、challenge-lint-staged.ts；tests/__helpers__/preCommitRepo.ts 的 fixture；pre-commit-sh.test.ts 的 W4/W6 helper 與 H45 區塊；T-0078 票全文；spec.en.md 的 AC-32 與 TB6；traceability.md 的 S50、W4a/W4b、W6a–W6d、TB-S4、D69、D72、D140，以及互斥檢查。

我手上只有 Read、Grep、Glob，沒有 shell，所以沒有執行 vitest，也沒有執行任何 git 指令。F1、F2、F4、F11、F12 是依 git 2.54 stash、read-tree、checkout 的已知內部行為推導出來的，沒有實際重現，各項的信心已分別標明。

逐條對照：
- AC 1（整個未追蹤語系資料夾，每個 brief 印一行 W4b，兩個 P）：已實作也已測試。
- AC 2（控制字元跳脫，W4a/W4b/W6a–W6d，包含整個未追蹤資料夾的情況）：已實作也已測試。
- AC 3（cached-only removal 得到 O2、規則指向 primary 頁面，兩個 P，加上真實 commit 與 bash 3.2）：已實作也已測試。
- AC 4：diff 只改了 0008 G3 的註解，其他沒有動到既有的 `it`。但 F1 指出有 S50 範圍外、沒有測試的結果變更。
- AC 5（V-S1–V-S7，第 8 階段）與 AC 6（T-0058 的紀錄，第 9 階段）尚未執行，符合目前所在的階段，不列為 finding。

指派要求評估的 probe 物件寫入：結論是可以接受，理由見 F2。寫入的 blob 和 stash push 自己會寫的是同一組，只留在本機、不會被 push，entry drop 後就成為 unreachable、由 gc 清理；代價是效能（重新雜湊整個 platform/），另有建議的替代做法。

Git 範圍：只看 committed 的 base…HEAD。依指派說明，worktree 是乾淨的，沒有 pending 或未追蹤的變更需要另外納入。
~~~~

#### F1 · medium · confidence 中（依 git 2.54 stash push 帶 pathspec 的步驟推導：add → diff-index HEAD → apply -R；未實際執行）
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:546-569
- Requirement: T-0078 AC 4（hook 其他拒絕與結果不變）；S50 第 3 子句只要求 cached-only removal
- Summary: probe 與補救的觸發條件是「HEAD 加上 platform/ 底下的整個工作樹等於 HEAD」，範圍比 S50 的 cached-only removal 大。至少還有兩種原本結束在 O5 的狀態，現在會走補救、變成 O2，但沒有任何測試覆蓋：(a) 已 stage 某檔的修改，之後把工作樹的內容手動改回 HEAD 版本；(b) git add 一個新檔後又從工作樹刪掉它（index 有、工作樹沒有、HEAD 沒有）。(b) 還會和 `$WORK/deleted` 的清單邏輯交互：checkout ^2 先把檔案寫回，restore 後再刪除。
- Evidence: rest_dirty 只看工作樹與 index 的差異或未追蹤檔；EMPTY_PATCH 只比較 probe（HEAD 加工作樹）與 HEAD。在 (a)、(b) 兩種狀態下，git 的 add 會讓 index 等於 HEAD，patch 是空的，apply 失敗，接著第 566 行的條件成立，就執行 checkout。現有 252 個 PC 案例沒有一個是這兩種狀態單獨出現。
- Impact: 結果大概是改善（commit 出 staged snapshot），但這是 AC 4 範圍外、沒有測試的結果變更。萬一 (b) 的 deleted 清單交互有錯，工作樹可能多留或少刪檔案。
- Suggested fix: 把 (a)、(b) 各補一個 PC 案例（兩個 P 都跑），斷言 O2 且所有檔案逐 byte 相同。或者在票裡記錄這是刻意擴大的範圍，請使用者確認。

#### F2 · low · confidence 中高（git read-tree 產生的 index 項目沒有 stat 資料，所以 add -A 會重新雜湊每個 tracked 檔；這是 git 已知的機制）
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:547-549
- Requirement: Charter：學習者的工作留在本機、容易使用；指派要求評估 probe 寫入物件資料庫是否可接受
- Summary: 評估結論：寫入 blob 本身可以接受。probe 寫入的 blob（未追蹤檔與未 stage 的修改）基本上和緊接著的 stash push 自己寫入的 worktree 樹及 untracked 樹（^3）是同一組；它們留在本機、不會被 push，entry 被 drop 之後就成為 unreachable，會由 gc 依 gc.pruneExpire（預設兩週）清掉。沒有新增 stash 原本沒有的外洩面。代價有三：(1) probe index 從 `read-tree HEAD` 建立、沒有 stat 資料，所以每次觸發且 rest_dirty 時，`add -A` 都會重新讀取並雜湊 platform/ 底下所有 tracked 檔，並 freshen 既有物件；(2) 大型未追蹤檔（影片、圖片）會被雜湊兩次；clean filter（例如 LFS）也會跑兩次；(3) 若 probe 的 add 中途失敗、push 沒有開始，會留下 loose 物件。
- Evidence: pre-commit.sh:547 `GIT_INDEX_FILE="$WORK/probe-index" git read-tree HEAD`；:548 `git -c core.safecrlf=false add -A -- "${REST[@]}"`。只要 rest_dirty 成立就無條件執行，不限 cached-only 的情況。
- Impact: platform/ 越大，每次 commit 的延遲越明顯；物件資料庫暫時多出 loose 物件。沒有資料外洩或正確性問題。
- Suggested fix: 改成把真正的 index（$GIT_INDEX_FILE，或 `git rev-parse --git-path index`）複製成 probe-index，再執行 `add -A -- REST` 和 `diff-index --cached HEAD`。這樣可以沿用 stat 快取，也和 stash push 自己在真 index 上的 add 完全等價。或者先用 `git diff --quiet HEAD -- REST` 加上檢查 `ls-files --others` 是否有輸出做便宜的預檢，只在可能是空 patch 時才跑 probe。

#### F3 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:536-545, 547-548
- Requirement: T-0078 AC 4；hook 註解自稱「Every other push, and every other failure, is what it was」
- Summary: push 之前多了一個新的失敗點，也可能多出新的 stderr 輸出。probe 的 read-tree 或 add 失敗時（無法讀取的檔案、缺少 required filter 等），會在 `set -e` 下以 git 的錯誤結束，此時 PUSH_STARTED=false；以前是由 stash push 自己失敗。platform/ 底下若有未追蹤的內嵌 git repo，`git add -A` 會印出 embedded repository 的 warning/hint，而且現在會印兩次（probe 一次、push 內部的 add 一次）。
- Evidence: probe 的兩行沒有 `|| …` 保護，失敗就直接結束；第 544-545 行的註解說其他 push 都和以前一樣。
- Impact: 多數情況結果相同（失敗前什麼都沒改），但錯誤訊息的來源和次數不同。註解的全稱敘述不精確。
- Suggested fix: 把註解改成「probe 本身的失敗會在 push 前結束、什麼都不改」；必要時讓 probe 的 add 加上 `-c advice.addEmbeddedRepo=false`，或把它的 stderr 導向 /dev/null。

#### F4 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:554-573
- Requirement: O5/W9 的診斷訊息（0007 O5）
- Summary: EMPTY_PATCH=true 時，push 的 stderr 一律寫進 push-err。(1) push 成功時（例如將來的 git 修正了空 patch），git 的 warning 會被吞掉；(2) 走補救時，若第 567 行的 `git checkout --no-overlay` 失敗，`set -e` 會直接結束，push-err（git 原本的 `No valid patches` 訊息）不會印出，使用者只看到 checkout 的錯誤和 W9。另外，第 567 行沒有加 `-q`；在某些 git 版本或寫法下，`checkout <tree> -- <paths>` 可能印出「Updated N paths from …」（信心低：帶 `--` 時通常不印）。
- Evidence: 第 571 行只在 `pushed -ne 0` 而且走到該行時才 `cat push-err`；第 567 行沒有錯誤處理，也沒有 `-q`。
- Impact: 少數失敗路徑上的診斷資訊不完整；O2 時可能多一行 git 的輸出（不確定）。
- Suggested fix: 補救的 checkout 加上 `-q`，失敗時先印出 push-err 再結束；push 成功時若 push-err 不是空的也印出來。

#### F5 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:3372-3374；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:488-507
- Requirement: H45（hook 也在 macOS /bin/bash 3.2 下執行）；S50 第 1、2 子句
- Summary: 新增的展開迴圈（巢狀 `read -r -d ''`、`${file#"$tree"}`、迴圈內的 `case … continue`）在 bash 3.2 下的輸出沒有被驗證。H45 只新增了 cached-only removal 的案例；這個案例雖然會讓展開迴圈在 3.2 下執行（platform/<T>/ 整個未追蹤），但沒有強制 W3，所以 W4 不會印出，untracked-list 的內容也沒被斷言。
- Evidence: expectCachedOnlyRemoval 斷言 `not.toMatch(W3)`，所以 W4 不會出現；H45 describe 裡沒有任何強制 W3、檢查 W4 的案例。
- Impact: 如果 bash 3.2 在展開時的行為不同（例如參數展開的引號語意），整個未追蹤語系資料夾的 W4 在 macOS 上可能少列或錯列，而測試抓不到。
- Suggested fix: 在 H45 describe 加一個案例：用 `/bin/bash` 跑第 1 列（或第 2 列 (b)）的 setup，強制 W3，斷言 W4b 的完整行。

#### F6 · low · confidence 高（executor 的紅燈紀錄顯示 git 輸出了中文訊息）
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1220；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/__helpers__/preCommitRepo.ts（isolatedEnv 沒有設定 LC_ALL/LANG）
- Requirement: test plan 第 5 列「Not printed」
- Summary: O5_TEXT 裡的 `'No valid patches'` 會隨 locale 改變。測試環境沒有固定 `LC_ALL=C`，executor 的紅燈輸出是「錯誤: 輸入沒有有效的修補檔內容」，所以在這種環境下，這一項否定斷言永遠成立，沒有檢查作用。
- Evidence: 票 Comments 第 5 列紅燈：stderr 是 `錯誤: 輸入沒有有效的修補檔內容（傳入「--allow-empty」允許此行為）`；在 tests/__helpers__ 中 grep LC_ALL/LANG，沒有任何結果。
- Impact: 偵測 O5 主要靠 hook 自己的 `stash entry` 等字串，所以影響有限；但 git 原文這一層防護在非英文環境下失效。
- Suggested fix: 在 runHook/commit 的環境加上 `LC_ALL=C`（或 `LANGUAGE=C`），或改用與 locale 無關的判斷（例如 exit status 加上 stash list）。

#### F7 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/challenge-lint-staged.ts:90,145,155；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:273,286
- Requirement: spec.en.md:410 TB6（「without T-0058, names with control characters reach the hook's terminal raw」）對照 traceability.md:1837 TB-S4（只限 W4、W6）
- Summary: T-0058 採用之後，W4 與 W6 都已經跳脫，但 hook 的終端機仍會印出原樣的名稱：驗證器的 `[pre-commit] ✗ <slug>`、`⊘ <slug> (removed)`、`✓ <slug>`，以及 restore_entry 的 symlink 跳過訊息 `$path: left alone…`、`not put back…`。TB-S4 把範圍限定在 W4/W6，所以這張票沒有違反 TB-S4；但 TB6 的反面意思（採用 T-0058 後名稱不再原樣進入終端機）只部分成立。
- Evidence: challenge-lint-staged.ts:145 `console.error(`[pre-commit] ✗ ${err.slug}`)`；pre-commit.sh:273 `echo "[pre-commit] $path: left alone…"`。teacher stage 一個名稱含 ESC 的宣告資料夾時，驗證器會在 W6 之前原樣印出 slug。
- Impact: 控制字元仍可能經由驗證器的輸出抵達 teacher 的終端機；這個信任邊界只關了一部分。
- Suggested fix: 若要符合 TB6 的字面意思，請在驗證器與 restore 訊息也套用 escapeName；或是在 spec 或 coverage report 記錄這是 TB-S4 範圍外的剩餘風險，並讓 TB6 的措辭與 TB-S4 一致。

#### F8 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.specs/0010-primary-locale-layout/traceability.md:3288, 3384-3385, 1837
- Requirement: 追溯矩陣作為單一真相來源；D140 互斥檢查
- Summary: spec 的文字已經和實作不一致。D140 的互斥檢查寫「the hook's lines keep raw names (TB-S4)」；B95/B-T2 的檢查寫「Bare names … sit beside the hook's raw names (TB-S4, T-0058); nothing claims otherwise any more」；TB-S4 寫「As today the names are printed as they are」。實作現在讓 W4/W6 透過 D140 的函式跳脫名稱。
- Evidence: traceability.md:3288、3384-3385、1837 的原文；generate-redirects.ts:557-559、573、598。
- Impact: 之後的 reviewer 或 agent 可能依照過時的 spec 判斷 hook 名稱應該保持原樣。
- Suggested fix: 在 epic close-out（或這張票）時更新這三處：註明 T-0058 已採用，W4/W6 以 escapeName（D140 去掉引號）印出。

#### F9 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/generate-redirects.ts:557-559
- Requirement: row S50／AC-32 只要求「control character printed escaped」
- Summary: escapeName 除了控制字元，也把 `"` 和 `\` 跳脫成 `\"` 和 `\\`，所以名稱含引號或反斜線的 W4/W6 行和以前不同。這個選擇已在 S50-q1 依常設授權核准，但超出 spec 字面要求，屬於非 spec 要求的範圍。
- Evidence: jsonStringifyEscaped 會保留 JSON 對 `"`、`\` 的跳脫；redirects.test.ts 的 `['q"r','q\\"r']`、`['s\\t','s\\\\t']` 案例斷言了這個行為。
- Impact: 名稱含 `"` 或 `\` 的資料夾，W4/W6 文字會改變（這種名稱違反 slug 文法，實際上很少見）。
- Suggested fix: 維持現狀，但在 spec（S-§4.5 或 TB-S4）記錄 S50-q1 的格式決定，讓規範層有依據。

#### F10 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:486, 494
- Requirement: W4a（S-§4.5）；T-0058 第 2 項（整棵樹未追蹤時 W4 什麼都不列）
- Summary: 註解說「platform/challenge/ is no brief tree: git lists the declaration folders inside it」，但這只在 index 裡至少有一個 platform/challenge/ 底下的檔案時成立。如果 index 裡完全沒有 platform/challenge/ 的檔案（例如由 range.json 或 page 觸發的 range），git 會把整個 `platform/challenge/` 收合成一行列出，而第 494 行把它排除在展開之外，結果 W4a 什麼都不列。這和 T-0058 第 2 項是同一種缺陷，只是發生在宣告樹。
- Evidence: 第 494 行 `[ "$tree" != platform/challenge/ ] || continue`；ls-files 的 --directory 會把完全未追蹤的目錄收合成一行。
- Impact: 情境很少見，W4a 會少列未追蹤的宣告資料夾；註解也會誤導。
- Suggested fix: 修正註解，或讓 platform/challenge/ 被收合列出時，也展開成 `<tree><slug>/`（深度 1 的資料夾）。

#### F11 · low · confidence 低
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/scripts/pre-commit.sh:546-569
- Requirement: S50 第 3 子句的變體
- Summary: 剩下的變體仍會結束在 O5：(1) `git rm -r --cached X` 之後把 X 加進 .gitignore（「取消追蹤並忽略」的常見做法）。probe 從 HEAD 建立，X 在 probe 裡是 tracked，所以判定為空 patch；但真正 push 時的 add 不會加入被忽略的 X，patch 不是空的，apply -R 會因為 X 已存在於工作樹而失敗。補救條件（真 index 等於 HEAD）不成立，結果是 O5，和以前一樣。(2) sparse checkout 下 probe 沒有 skip-worktree 位元，會把 cone 外的檔案看成刪除，修正因此不生效。兩者都不是回歸。
- Evidence: 推導自 probe 以 HEAD 為基底（:547），而 stash 的 add 以真 index 為基底。
- Impact: teacher 在這些變體下仍會遇到 T-0058 第 1 項的症狀。
- Suggested fix: 記錄為已知限制；若採用 F2 的「複製真 index」probe，(1) 也會被正確判定為非空 patch（結果不變，但判斷一致）。

#### F12 · low · confidence 低中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md:208；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1251
- Requirement: coverage report 的可信度（hard rule 2）
- Summary: 新的真實 commit 案例出現過一次 `ENOTEMPTY` teardown 失敗，被記為一次性 race，但沒有找出根因。一個合理的來源是 `git commit` 結束後以 detached 方式執行的 auto maintenance（會在 .git/objects 建立 maintenance.lock 等檔案），剛好與 rmSync 同時進行。fixture 的 gitconfig 沒有關閉 `maintenance.auto`。
- Evidence: 票第 208 行；preCommitRepo.ts:202 的 gitconfig 只有 user 與 init。
- Impact: CI 可能間歇失敗。
- Suggested fix: 在 fixture 的 gitconfig 加上 `[maintenance] auto = false`（以及 `[gc] auto = 0`），或讓 removeRepo 重試。

#### F13 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md:5, 45-53, 72, 145, 226
- Requirement: 票的紀錄是證據鏈（AGENTS.md：.proj.tickets 是 evidence chain）
- Summary: 票的紀錄自相矛盾：(1) 第 72 行說 test plan 在 `0d277fa` 起草，第 145 行說「drafted against `bba893e`」；(2) 第 226 行說「No AC checkbox or status was changed」，但同一個 commit 把 status 改成 review，並勾選了 AC 1-4。
- Evidence: diff 的第 10 行（`status: review`）、第 19-29 行（`[x]`），對照票第 226 行。
- Impact: 稽核時無法確定是哪個 commit、由誰勾選了 AC。
- Suggested fix: 統一起草基準的 commit；把第 226 行改成只描述 parent 那一步，或註明勾選與改 status 是由哪一步、哪一個角色做的。

#### F14 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:797-798, 1101
- Requirement: test plan 前言：「Each is matched with PC's anchored patterns … never by a substring」，並且是含 `[pre-commit] ` 前綴的完整行
- Summary: 第 1 列用 w4Opens 計數，但 w4Opens 只錨定行尾（`$`），沒有錨定行首，也不含 `[pre-commit] ` 前綴。像 `…foo/platform/en/challenge/door/ is untracked…` 這樣的行也會被算進去。第 2 列已經改用完整行相等比較，第 1 列沒有。
- Evidence: w4Opens 的 RegExp 以 `${escapeRe(dir)} is untracked…\.$` 開頭，沒有 `^\[pre-commit\] `。
- Impact: 有 `w4Lines(...).toHaveLength(2)` 補強，實際風險低；但不符合 plan 描述的比對方式。
- Suggested fix: 第 1 列改用 w4bLine 做完整行相等比較，和第 2 列一致。

#### F15 · low · confidence 中
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/unit/site/redirects.test.ts:940-944
- Requirement: test plan 第 3 列（spawn node --experimental-strip-types）
- Summary: RT 從 PATH 找 `'node'` 來 spawn，而同一份測試套件的 PC 用 `process.execPath`。若 PATH 上的 node 與 vitest 使用的版本不同（例如沒有 strip-types），結果會不一致。
- Evidence: `spawnSync('node', ['--experimental-strip-types', …])`；對照 pre-commit-sh.test.ts:3404 的 `process.execPath`。
- Impact: 在 node 版本混雜的環境中可能誤判。
- Suggested fix: 改用 `process.execPath`。

#### F16 · low · confidence 高
- Where: /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078/tests/pre-commit-sh.test.ts:1244-1308
- Requirement: S50 第 3 子句；hook 的 ON_LOCK 路徑（`-a`/`-i`/`-p`）
- Summary: cached-only removal 只測了 `runHook` 和不帶參數的 `git commit`，沒測 index.lock 路徑，例如 `git commit -a`。補救用的 `git diff-index --cached` 與 `checkout --no-overlay` 在那條路徑上會作用在 index.lock 上。
- Evidence: 新增的 describe 只有一個 `commit(repo, ['-q','-m',…])`。
- Impact: `commit -a` 搭配 cached-only removal 的結果沒有被驗證；推導上應該可行。
- Suggested fix: 加一個 `commit(repo, ['-a','-q','-m',…])` 的案例，或在 coverage report 記錄這條路徑沒有覆蓋。
