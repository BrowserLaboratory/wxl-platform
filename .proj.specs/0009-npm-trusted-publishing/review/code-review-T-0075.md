# Code review：T-0075（第 6 階段）

## 範圍

- 審查的是 committed 層：base 與 merge-base 都是 `1e50fab156e31c5479801b7c63b98f525c0bd424`（`origin/main`），HEAD `dc8b03f9d7bd62af74b1b7dcb5f90e9e08c82953`，分支 `tickets/T-0075/agent-user-isolation`。
- checkout：`.claude/worktrees/frosty-merkle-0a3de1`。擷取時 staged、unstaged、untracked 都是空的，所以只審 committed 層，沒有 pending 或 untracked 層要審。
- 三個 commit：`5acbe91`（spec 0009 revision 3.3）、`14e0f30`（release.md 等：agent 不持有 admin 與 npm 登入，tag 一律由使用者推）、`dc8b03f`（CHANGELOG 3.1.1 更正與上游設定步驟）。
- 9 個檔案：`spec.en.md`、`spec.zh-TW.md`、`traceability.md`、T-0075 ticket、`AGENTS.md`、`CHANGELOG.md`、`CONTRIBUTE.md`、`create-wxl/test/release-docs.test.mjs`、`docs/agents/release.md`（955 行新增、221 行刪除）。

## 審查者

- 每一軸一位 `harness-reviewer`（Opus 5.5，high effort），只讀，兩軸（Standards、Spec）拿到同一份審查包：manifest 與擷取的 committed diff。
- 審查者沒有執行 git hash-object、vitest 或任何 workflow；關於 git 行為、雜湊與測試數的主張是讀出來的，信心依各 finding 所寫。
- 下面的 finding 只做輕度整理（把 worktree 的絕對路徑改成 repo 相對路徑、統一欄位標題），沒有合併，也沒有跨軸重新排序。處置以 parent 的 dispositions 為準，見最後的「處置」一節。

## 統計

| 軸 | Finding 數 | High | Medium | Low | 最嚴重的項目 |
|---|---|---|---|---|---|
| Standards | 20（STD-01 至 STD-17、SM-01 至 SM-03） | 0 | 2 | 18 | STD-01：已進入第 6 階段，ticket 仍是 `status: processing`，可由測試判定的驗收條件都沒勾；STD-02：缺 hard rule 2 要求的 coverage report table |
| Spec | 22（SPEC-01 至 SPEC-22） | 0 | 4 | 18 | SPEC-01（P1）：D18 的「push 時才輸入 tag-push credential」只在 HTTPS remote 成立，SSH remote 會直接用帳號上的金鑰推送 |

合計：42。

## Standards

### Standards（20 項：high 0、medium 2、low 18）

審查者自述的範圍、已檢查項目與限制（原文）：

~~~~text
Standards 軸審查範圍：T-0075 已 commit 的部分，base origin/main 1e50fab、HEAD dc8b03f，沒有 pending 或 untracked 變更，所以範圍完整。依據的規範是 AGENTS.md、CONTRIBUTE.md、language.md、workflow.md、issue-tracker.md、GLOSSARY.md 與 smell baseline。我核對過幾件沒有問題的事：spec.zh-TW.md 的 synced_from_sha（2fbae28…）和 diff 裡 spec.en.md 新 blob 的前綴一致；分支名稱符合 hard rule 1；pending 欄位移除的方式符合 issue-tracker.md:87-95；CHANGELOG.md:92 的行號正確。

最重要的兩項是流程閘門（都是 medium、高信心）：
- STD-01：ticket 仍是 `status: processing`，而且所有 acceptance criteria 都還沒勾，但第 5 階段紀錄說測試已經 148 passed。這不符合 workflow.md:132-133 對第 6 階段的進入條件。
- STD-02：沒有 hard rule 2 與 workflow.md:113-127 要求的 coverage report table。T-0069 到 T-0074 都有這張表。

其餘是 low：
- 新寫的 traceability 內容有沒有釘住 commit、而且已經過時的行號。
- traceability.md 的 D18–D22 列多出一個空白第三欄。
- D7 仍寫 MN1–MN7。
- zh-TW 譯文把「第一張之後的發布 ticket」譯錯。
- 「Browser pane／Browser 面板」和平台既有的產品名詞衝突。
- AGENTS.md 新加的 hard rule 7 沒有限定只適用上游。
- CHANGELOG.md:92 直接改寫已發布 3.1.1 的條目，沒有另外註記。
- release.md 有清單縮排不一致、MN 表標成「In this order」但順序不對、MN3 表格沒用 npm 的完整標籤。
- 測試檔開頭的註解沒有更新。
- ticket 的 zh-TW 段落與 Deliverable 有過時內容，Comments 的格式不一致。
- 測試計畫的核准方式不確定（低信心）。

另外列了三項 smell，都是主觀判斷：重複的測試 helper、同一條禁令散落在多處（Shotgun Surgery）、`t0075-probe-*` 這個 tag 名稱與 B4 編號撞名（Mysterious Name）。其中 STD-03、05、06、10、16 和 SM-03 與 ticket 已記錄、延到第 6 階段的 F-05、F-06、F-07、P2-03 重疊，各自的 evidence 有註明。
~~~~

#### STD-01 · medium · confidence high（0.9）
- 位置：.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:5, :69-93
- 依據：docs/agents/workflow.md:132-133（Stage 6 Entry：status 必須是 `review`，實作已達成的每一條 acceptance criterion 都要在 ticket 檔裡打勾）；docs/agents/issue-tracker.md:79（`review` = 實作完成、位於第 6–8 階段）
- 問題：已經進入第 6 階段 /code-review，但 ticket 的 status 仍是 `processing`。可由測試判定的 acceptance criteria（D01、SH11、SH01–SH10）也都還是 `- [ ]` 沒有勾。
- 證據：T-0075:5 是 `status: processing`，:69、:88、:92 都是 `- [ ]`。同一檔 :316-319 的第 5 階段紀錄卻寫「148 passed (117 before); python3 scripts/verify-project.py: PASS」，表示 D01、SH11、SH01–SH10 已經成立。同 epic 的 T-0074:64-87 在對應時點都已打勾。
- 影響：第 6 階段的進入閘門形式上沒有達成。ticket 的狀態查詢（In flight）和實際進度不一致；之後讀這張 ticket 的人無法從檔案判斷哪些條件已經被證明。
- 建議修正：把 status 改成 `review`，並把已由測試證明的 D01、SH11、SH01–SH10 打勾。D03、D04、D05 與「Documents, read at stage 6」留到第 6 階段讀完再勾。

#### STD-02 · medium · confidence high（0.9）
- 位置：.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:316-341
- 依據：AGENTS.md Hard rule 2（ticket 收尾要有 coverage report table）；docs/agents/workflow.md:113-116 與 :127（Gate：coverage report table 要在第 6 階段之前產出）
- 問題：第 5 階段收尾只有 Red/Green 表與 mutation 紀錄，沒有 coverage report table（欄位 `Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why`）。
- 證據：在 T-0075 搜尋 `Measured coverage` 沒有結果。T-0069:60-64、T-0070:48-52、T-0071:58-62、T-0072:49-51、T-0073:54-58、T-0074:359-380 都有這張表，而且寫明 not measured 的理由與重現指令。
- 影響：第 5 階段的閘門沒有達成就進入第 6 階段；每個 seam 的測試數與未涵蓋的理由（例如 AC-10 移交給下一張 ticket、TP-03／TP-06 沒有自然 red）沒有用標準格式記錄。
- 建議修正：依 T-0074:359-380 的格式補上 coverage report table：每個 seam 一列，寫明測試數、`not measured (no coverage provider installed)`、對應的 AC 與未涵蓋原因（TP-09／AC-10 移交）。

#### STD-03 · low · confidence high（0.85）
- 位置：.proj.specs/0009-npm-trusted-publishing/traceability.md:24, :339, :515, :516
- 依據：docs/agents/workflow.md:54-56（spec 或 matrix 指向既有內容時寫名稱、不寫行號，行號在實作中會移動）；docs/agents/workflow.md:118-121（ticket 紀錄的 path:line 要釘在具名的 commit 上）
- 問題：這次新寫的 traceability 內容引用沒有釘住 commit 的行號，而且在同一個 change 裡就已經過時：(1) :24 的「answers the hand-over of trace:427」，該列現在在 :449；(2) :339（D03）的 `CONTRIBUTE.md:337` 指到空行（Releases 段落在 :338），`:340-505` 是 base 的行號，HEAD 已經往後移 2 行；(3) :515 的 `:355, :424, :501`，HEAD 實際是 :357、:426、:503；(4) :516 的 `docs/agents/workflow.md:87-89`，該規則實際在 :88-91。
- 證據：`grep 'Whether the `gh` path stays is T-0075's' traceability.md` 的結果是 :449。`CONTRIBUTE.md` 在 HEAD 的 :338 是「Upstream only; …」，:357、:426、:503 是三個 `gh api` 呼叫。同檔的 D03 欄位改用「the spec's sentences … (lines 57-58, 190 and 198 at revision 3.2)」，有釘住版本，可以對照。這和 ticket 自己記錄的 F-06 部分重疊，那項已延到第 6 階段。
- 影響：審查者或下一張 ticket 照行號去找，會讀到錯的行；traceability 是唯一真相來源，指標錯了會讓第 6 階段的判讀依據失準。
- 建議修正：改成名稱錨點（例如「CONTRIBUTE.md 的 'Releases and npm trusted publishing' 段落」「'Branch protection ruleset' 子節」「revision 3.2 self-check 中 D15 對 B4 的列」），或明確寫上「at `1e50fab`」釘住 commit。

#### STD-04 · low · confidence high（0.9）
- 位置：.proj.specs/0009-npm-trusted-publishing/traceability.md:81-85
- 依據：traceability.md 本身的表格格式一致性（workflow.md:49-52，traceability 是單一真相來源）；markdown 表格欄數要與表頭一致
- 問題：Derived 決定表的表頭是兩欄（:62-63 `| # | Decision |`、`|---|---|`），但新加的 D18–D22 每列結尾都是 ` | |`，多出一個空白第三欄。
- 證據：diff 中 D18–D22 列（committed.diff:584-588）都以 `… | |` 結尾；D1–D17 都只有兩格。
- 影響：GFM 會忽略多出的欄，畫面差異不大；但這是格式不一致，以表格為輸入的工具或 diff 檢查可能誤判欄數。
- 建議修正：刪掉 D18–D22 列結尾多出的 ` |`。

#### STD-05 · low · confidence high（0.85）
- 位置：.proj.specs/0009-npm-trusted-publishing/traceability.md:70（D7）
- 依據：docs/agents/workflow.md:49-52（traceability 是單一真相來源，prose 由它派生，避免「修 A 漏 B」）
- 問題：D7 仍寫「the user's steps (MN1–MN7) … are written down in `docs/agents/release.md` (R2)」，但 R2 的行檢查、spec 與 release.md 都已經是 MN1–MN9。
- 證據：traceability R2（:339 附近）寫「For each id among RP0–RP7, MN1–MN9 and F1–F7」；spec.en.md 的 Derived-from 清單寫「MN1–MN9」；D7 沒有跟著改。這和 ticket :313 記錄的 F-05 相同，已延到第 6 階段。
- 影響：決定列和 R2 互相矛盾，讀者無法確定 MN8、MN9 是否屬於 D7 的文件化範圍。
- 建議修正：把 D7 改成 MN1–MN9，並加上「(MN8, MN9 from revision 3.3)」。

#### STD-06 · low · confidence medium（0.7）
- 位置：.proj.specs/0009-npm-trusted-publishing/spec.zh-TW.md:120
- 依據：docs/agents/language.md:33-58（譯文由英文產生，不能偏離英文；使用者以 zh-TW 稽核 spec）
- 問題：「只做一次：在第一張之後的發布 ticket 裡」把英文的 "in the first later release ticket"（本 epic 結案後的第一張「之後的發布 ticket」）譯成會被讀成「第一張以後的那張發布 ticket」的歧義句；同一份文件其他地方把 later release ticket 固定譯成「之後的發布 ticket」。
- 證據：spec.en.md 的對應句是「once, in the first later release ticket, after its first token reading and before its version bump」；spec.zh-TW.md:138 與 AC-10 用「之後的發布 ticket」「第一張這樣的 ticket」。這和 ticket :315 記錄的 F-07 相同。
- 影響：使用者以 zh-TW 稽核時，可能誤解 MN8 在哪一張 ticket 執行，而 MN8 決定 RP2 能不能開始。
- 建議修正：改成「只做一次：在第 3.3 版之後的第一張「之後的發布 ticket」裡」，或「在第一張這樣的『之後的發布 ticket』裡」。

#### STD-07 · low · confidence medium（0.7）
- 位置：docs/agents/release.md:45；.proj.specs/0009-npm-trusted-publishing/spec.en.md:150；spec.zh-TW.md:96；traceability.md:81、:341
- 依據：AGENTS.md「Domain vocabulary lives in GLOSSARY.md. Read it before naming anything in a spec … or a document」；GLOSSARY.md:166-171（tool panel 與 Browser 分頁，以及裸用名詞要帶前綴）；docs/agents/runtime.md 共用契約（docs/agents/* 兩個 runtime 共用，宿主專屬名詞要標明）
- 問題：新規則「the Browser pane holds no such sign-in」用的是 Claude 桌面宿主的 Browser pane，但 zh-TW 譯成「Browser 面板」，正好是平台題目頁 Browser 工具的正式中文名稱；英文的「Browser pane」也和 AGENTS.md 與 platform-notes 的「Browser panel」（題目頁的 srcdoc iframe）只差一個字母。
- 證據：platform/zh-TW/guide/browser.md:1「# Browser 面板」、:3「Browser 面板在題目頁面裡呈現題目的應用程式」；docs/agents/platform-notes.md:5-10「A challenge page's Browser panel is a `srcdoc` iframe」；AGENTS.md Hard rule 4「open the Browser panel」。過去的紀錄會寫「Claude Browser pane」「宿主 Browser pane」來區分（stage8-T-0080.md:320、:359）。
- 影響：讀者（尤其以 zh-TW 稽核的使用者，或沒有 Browser pane 的 Codex）可能把這條憑證隔離規則讀成在講平台題目頁的 Browser 面板，規則的適用對象因此變得模糊。
- 建議修正：英文改成「the host's built-in browser (for example Claude Code's Browser pane)」；zh-TW 改成「宿主內建的瀏覽器（例如 Claude Code 的 Browser pane）」，不要用「Browser 面板」。

#### STD-08 · low · confidence medium-low（0.55）：需要確認 AGENTS.md 是否隨 create-wxl archive 或 fork 原樣進到靶場
- 位置：AGENTS.md:85-87（Hard rule 7）
- 依據：docs/agents/release.md:3-6（只適用上游）；AGENTS.md 是 fork 與靶場也會帶著走的共用規則（spec B3：release.md 與 workflow 會進到靶場）
- 問題：新加的 hard rule 7「The agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says」沒有限定只適用上游。它連結的 release.md 開頭卻寫明「This procedure applies upstream only … A fork or a teacher's range carries this file … nothing here applies there」。
- 證據：AGENTS.md:85-87 沒有「upstream」字樣；release.yml:19 只在 `BrowserLaboratory/wxl-platform` 執行。T-0075 自己記錄 upstream-first 的流程變更要走 harness-agile（:310「Not changed: docs/agents/workflow.md:87-89 stays generic」），hard rule 7 卻是無條件的全域規則。
- 影響：fork 或老師的靶場裡，agent 會被禁止處理任何 `v*` tag，包括那些 repository 自己的版本 tag，和 release.md「nothing here applies there」矛盾。
- 建議修正：改成「In the upstream repository, the agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says」。R2 釘住的 TAG_BAN 子字串仍然包含在內，TP-11 不受影響。

#### STD-09 · low · confidence low-medium（0.45）：改既有條目算不算受 skill 規則約束有解讀空間
- 位置：CHANGELOG.md:92（[3.1.1] 段）
- 依據：AGENTS.md Hard rule 5（release notes 用 /tw-emoji-release-note）；CHANGELOG.md:5（Keep a Changelog）；release.md RP4（Release notes = CHANGELOG 條目）
- 問題：直接改寫已發布版本 3.1.1 的 Security 條目，沒有在 Unreleased 或條目內標註「更正」。條目是手改的，沒有經過 release-note skill；而且 RP4 規定 GitHub Release 的 notes 等於 CHANGELOG 條目，改完後 v3.1.1 的 Release 內文和 CHANGELOG 不一致。
- 證據：diff 中 CHANGELOG.md:92 的舊句「release tag 由兩條 ruleset 保護，不能移動或刪除」被整句換掉；CHANGELOG.md:8-9 的 [Unreleased] 是空的。traceability Self-check 用「an in-place correction of a released line, not a new entry」說明沒有衝突；Q8 是使用者決定只改 CHANGELOG。
- 影響：已發布的紀錄被悄悄改寫，讀者看不出這句曾經改過；兩份 release 文字不一致。影響小，而且有使用者的裁決（Q8）。
- 建議修正：在條目後加一句註記，例如「（2026-12-12 更正：原寫「不能移動或刪除」，見 spec 0009 D21）」，或在 [Unreleased] 的「文件」類加一條更正紀錄；把 Release 內文與 CHANGELOG 刻意不同步這件事記進 T-0075 的 Comments。

#### STD-10 · low · confidence high（0.9）
- 位置：docs/agents/release.md:150, :157, :350, :363, :369
- 依據：文件格式一致性；release.md 由 0009-S5 以「去掉一個前置 `- `」的行檢查讀取（R2）
- 問題：五個清單項目開頭是 `-  `（dash 後兩個空白），同一層的其他項目是 `- `，格式不一致。
- 證據：`grep -n '^-  ' release.md` 有 5 筆。同一份清單的 :148「- (a)」與 :165「- (d)」都是單一空白。這和 ticket :340-341 記錄的 P2-03 相同。
- 影響：畫面上影響很小；但 normaliseLine 只會去掉 `- `，留下一個前置空白，之後如果有人對這幾行加行檢查會失敗。
- 建議修正：把這 5 行改成 `- ` 開頭。

#### STD-11 · low · confidence medium（0.65）
- 位置：docs/agents/release.md:200-212
- 依據：docs/agents/workflow.md:49-52（prose 由 traceability 派生）；spec D18 與 MN8（MN9 先於 MN8）
- 問題：MN 表上方寫「In this order.」，但表中 MN8 排在 MN9 前面，而 MN8 的 When 要求「after its first MN9」。traceability 已經在同一句加上「MN8 and MN9 (revision 3.3) at the times their "When" gives」，release.md 沒有跟著改。
- 證據：traceability.md 的「The user's steps outside the repository, in this order; MN8 and MN9 (revision 3.3) at the times their "When" gives」；release.md:200「In this order. Each is reported in the release ticket that first depends on it.」，:211 是 MN8，:212 是 MN9。
- 影響：照表格順序執行的使用者可能先做 MN8 的探測，再讀 token 頁面，違反 R2-04 修過的順序。
- 建議修正：把 :200 改成和 traceability 一樣的句子，或把 MN9 列移到 MN8 之前。

#### STD-12 · low · confidence low（0.4）
- 位置：docs/agents/release.md:207；CONTRIBUTE.md:338
- 依據：spec D22 / AC-6 新 bullet「each names MN3's option by npm's label」；traceability D03「each that names MN3's option uses npm's label」
- 問題：MN3 的摘要表格寫「Require 2FA and disallow bypass 2fa tokens」，CONTRIBUTE 寫「refusing tokens that bypass 2FA MN3」，兩處都不是 npm 介面上的完整標籤。
- 證據：release.md:220-222 的 MN3 段落已用完整標籤「Require two-factor authentication and disallow bypass 2fa tokens (recommended)」，摘要表格與 CONTRIBUTE 是改寫的版本。
- 影響：這兩處可以視為摘要而不是在指名選項，風險低；但 D03 屬於第 6 階段的人工判讀，嚴格讀法下不符合。
- 建議修正：表格改成「"Require two-factor authentication and disallow bypass 2fa tokens (recommended)"」，或在第 6 階段明確判定摘要不算指名選項並記錄。

#### STD-13 · low · confidence high（0.85）
- 位置：create-wxl/test/release-docs.test.mjs:1-8
- 依據：程式碼註解要和行為一致（repository 慣例：測試檔開頭註解說明涵蓋的 traceability 列）
- 問題：檔案開頭描述範圍的註解只寫到 revision 3.2（SH01–SH10、R2 的 3.2 清單），沒有提到這次新增的 SH11、AGENTS.md hard rules 檢查（TP-11）、R2 revision 3.3 的字串與排除字串。
- 證據：:5-8「Revision 3.2 adds the SH rule … and pins the strings of R2's revision 3.2 list.」；新的 describe 區塊在 :96 以後與 :405-490。
- 影響：讀者從開頭註解判斷涵蓋範圍時，會漏掉 SH11 與 3.3 檢查。
- 建議修正：補一句：「Revision 3.3 adds SH11 (the user's push command ignores a stored credential), the AGENTS.md hard-rule check (TP-11) and R2's revision 3.3 strings and exclusions.」

#### STD-14 · low · confidence medium（0.6）
- 位置：.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:183, :186, :196, :198
- 依據：docs/agents/language.md:14、:60-65（zh-TW 段落是使用者稽核用，要和正文在同一輪修改）；docs/agents/issue-tracker.md:60-62
- 問題：`## 給使用者（zh-TW）` 段有過時內容：:198 還寫「要等 T-0074 落地…這張票再把 spec 0009 修訂成 revision 3.3」，但 T-0074 已經 done，3.3 也已寫完、第 5 階段已完成。:183、:186 把 credential 寫成「認證」，spec.zh-TW 一律用「憑證」。:196 把使用者要親自做的事指向只有英文的 Test plan。
- 證據：T-0075:198 原文如上；T-0074 的 status 是 done；spec.zh-TW.md:96、:113 用「憑證」。「What the user must do in person」（:150-178 附近）只有英文。
- 影響：使用者用 zh-TW 段稽核時，看到的進度與術語和實際不一致；親自要做的高風險憑證操作（撤銷 GitHub CLI 授權、換 token）沒有中文版。
- 建議修正：刪掉或改寫 :198，說明目前進度；把「認證」統一成「憑證」；在 zh-TW 段加上第 1–6 項親自操作的簡短中文摘要。

#### STD-15 · low · confidence medium（0.6）
- 位置：.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:40-47
- 依據：docs/agents/issue-tracker.md:52-54（Deliverable 描述這張票要做出的行為）；docs/agents/workflow.md:118-121（path:line 要釘住 commit）
- 問題：Deliverable 第 2、3 點仍是決定前的開放式寫法（「for example … or admin stays with the agent」「Whether the `gh` read path stays … decided」），還引用已經過時的 `traceability.md:427`。第 1、4 點則已改寫成決定後的版本，同一節前後不一致。
- 證據：:40-42、:43-47 原文；traceability 中該列現在在 :449。ticket :313 的 F-06 已記錄 stale pointer。
- 影響：讀 Deliverable 的人會以為 R-3 與 gh 路徑還沒決定，必須讀到 Comments 才知道已選 (A) 與「核對只看網頁」。
- 建議修正：把第 2、3 點改寫成 D18、D19 的決定結果（照第 1 點的格式加「Reworded at revision 3.3」），行號改成名稱錨點。

#### STD-16 · low · confidence medium（0.5）
- 位置：.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:211-341（## Comments）
- 依據：docs/agents/issue-tracker.md:39-65 的 ticket 格式（Comments 是時間序紀錄）
- 問題：Comments 混用三種格式：日期 bullet、`### 日期` 子標題、子標題下又接日期 bullet。:312 的「- 2026-12-12 (parent). The independent check's six P2 …」夾在 `###` 段落的「Not changed:」之後，看起來像屬於該小節。
- 證據：:212-262 是 bullet，:263 與 :316 是 `###`，:310 是「Not changed: …」段落，:312 是 bullet。
- 影響：格式小問題；時間序與歸屬容易被誤讀。
- 建議修正：統一成一種格式（例如每個日期條目都用 `###`），並把 :312 的 bullet 獨立成條目。

#### STD-17 · low · confidence low（0.35）
- 位置：.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:98-104
- 依據：AGENTS.md Hard rule 2（test plan table 要由使用者核准）；docs/agents/workflow.md:102-103、:123-125（standing authorization 涵蓋它指名的 ticket；新的 D 編號要先給使用者看並確認）
- 問題：test plan table 的核准寫成「Approved under the user's standing authorization」，ticket 裡沒有引述使用者對這張表本身的核准。
- 證據：:98-101 引用 2026-12-08 的授權，以及 12-11、12-12 確認 D18–D22；:248-250 的授權範圍包含「its traceability rows and test plan」。授權原文要求「每一項核准仍要列給我看」，但 ticket 沒有記錄這張表曾列給使用者看。
- 影響：不確定：如果授權的意思是「每一項都列出來給我看」，缺少紀錄就無法證明 hard rule 2 已滿足。
- 建議修正：在 Comments 補一筆：test plan 列給使用者看的時間與使用者的回覆；如果沒有列過，就在第 6 階段請使用者補核准。

#### SM-01 · low · confidence medium（0.6）
- 位置：create-wxl/test/release-docs.test.mjs:296-301 與 :410-414；:313-316 與 :427-430
- 依據：smell-baseline.md：Duplicated Code（判斷，不是規範違反）
- 問題：Smell（判斷）：Duplicated Code。`findExact` 和既有的 `findOne` 只差比對條件（`===` 或 `startsWith`），錯誤訊息格式相同；SH11 區塊的 `env()`／`git`／`run` 和 SH06／SH07 區塊的 `env()`／`sh`／`ok` 也幾乎一樣。
- 證據：`function findOne(spans, prefix) { const hits = spans.filter((span) => span.startsWith(prefix)) …` 對照 `function findExact(spans, exact) { const hits = spans.filter((span) => span === exact) …`；兩個 env() 都會移除 GIT_DIR、GIT_INDEX_FILE、GIT_WORK_TREE，並設定 HOME、XDG_CONFIG_HOME、GIT_CONFIG_NOSYSTEM。
- 影響：之後隔離 git 環境的規則要改時，必須兩處同步，漏改會讓兩組測試的隔離程度不同。
- 建議修正：抽出 `findSingle(spans, predicate, label)` 與共用的 `isolatedGitEnv(home, extra)`；也可以維持現狀，在第 6 階段記錄為接受。

#### SM-02 · low · confidence medium（0.55）
- 位置：docs/agents/release.md（:55-56 一帶的 Who holds which credential、:96 RP1、RP2 段、:194 RP7）；AGENTS.md:85-86；traceability.md D18、RP1、RP2；spec.en.md 的 The user's tag
- 依據：smell-baseline.md：Shotgun Surgery、Duplicated Code（判斷）
- 問題：Smell（判斷）：Shotgun Surgery／重複的規範文字。「never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says」在 release.md 寫了 3 次以上，另外還出現在 AGENTS.md、spec、traceability 多處；R2 和測試只檢查「至少出現一次」。
- 證據：release.md:55-56、:96-97、RP2（:127-128 一帶）三處全文；:194 的 RP7 用另一種寫法「creates or pushes a `v*` tag, moves or deletes a tag」。
- 影響：之後要修改這條禁令（例如加上「upstream」限定，見 STD-08）時，要改的地方分散；改漏一處，測試照樣會過，文件就會自相矛盾。
- 建議修正：在 release.md 留一個權威出處（Who holds which credential），RP1、RP2、RP7 改成引用「(see Who holds which credential, D18)」；或在 R2 加一條「所有出現處的寫法一致」檢查。

#### SM-03 · low · confidence medium（0.5）
- 位置：docs/agents/release.md:254-275（MN8）；traceability.md:82（D19「chain analysis B4」）與 B4 trust boundary
- 依據：smell-baseline.md：Mysterious Name（判斷）；AGENTS.md 的 GLOSSARY 與命名規則
- 問題：Smell（判斷）：Mysterious Name。(1) 探測 tag 叫 `t0075-probe-*`，把 ticket 編號放進會永久留在上游 repository 的 tag 名稱，也放進會隨靶場散布的 release.md。(2) 「B4」同時指 chain-analysis 的 B4 項目和新的 trust boundary B4。
- 證據：MN8 (a)「targeting `t0075-probe-*`」、(e)「The probe tags are left in place」；traceability D19「(revision 3.3; chain analysis B4; …)」，同檔又新增 `| B4 | The agent ↔ the user, on one macOS account |`。ticket :313-314 的 F-06 已點出「two different B4s」。
- 影響：之後的讀者看到 `t0075-probe-1` 這類 tag 或 B4，要回頭查 ticket 才知道意思；B4 撞名會讓自我檢查表的引用產生歧義。
- 建議修正：探測 tag 改成和用途相關、不含 ticket 編號的名稱（例如 `ruleset-probe-*`），並在 MN8 註明它的用途；引用 chain analysis 時一律寫成「chain analysis's B4」或改用不同的前綴。

## Spec

### Spec（22 項：high 0、medium 4、low 18）

審查者自述的範圍、已檢查項目與限制（原文）：

~~~~text
Spec 軸審查（stage 6），範圍是 T-0075 的 committed 層（base 1e50fab..HEAD dc8b03f，共 9 個檔案；manifest 註明沒有 pending 或 untracked 變更）。依據的需求是 ticket 的 Deliverable、驗收表、TP-08/10/12 與 Comments，以及 spec/trace revision 3.3。

已確認符合的部分：
- R2 的 line 與 string 檢查都已落實：MN8、MN9 各自成行；新 push 指令；npm 的 MN3 label；3.0、3.2、3.3 三份清單；排除字串。
- SH11 的測試照 trace 的設定寫成，one-span finder 也排除了 MN8 的探測指令。
- AGENTS.md 加了 hard rule 7。
- CHANGELOG:92、D6、D11 與 spec 的 Solution 都加上了 ruleset 條件。
- CONTRIBUTE 的上游句與 MN3/MN8/MN9 那一行已更新。
- spec.en.md 在 HEAD 的 blob 前綴是 2fbae28（取自 diff 的 index 行），和 spec.zh-TW.md 的 synced_from_sha 2fbae2814ee3… 一致。我沒辦法執行 git hash-object，這是用 diff 的 index 行間接確認的。
- trace 的 RP、MN、B、R2 各列與本機草稿 section 3 抽查一致。

主要缺口：
- release.md 沒有寫出 AC-10 要用到的幾項程序：
  - S8-14 需要的 agent 指令清單；
  - Q11 的 Access Tokens 檢查，目前只寫在 F6，MN1 的例外登入沒有；
  - D20 對其他輸出的重試規則。
- RP2 對 MN9 只要求「已回報」，沒有要求每項等於預期值（F-03 仍成立）。
- D18 的「打字輸入 tag-push credential」假設 remote 是 HTTPS。若使用者的 clone 用 SSH，`-c credential.helper=` 沒有作用，MN9 也不檢查帳號的 SSH key。
- MN 表的「In this order」和 MN9 要排在 MN8 之前互相矛盾。

先前延後的 P2 判斷如下：
- F-02 到 F-07 全部仍成立。F-02 還要加上一點：名詞表的 approve/reject 與 `npm stage list` 兩列，和 D20 例外的定義互相矛盾。
- P2-01 到 P2-04 仍成立。
- P2-05 只是程序紀錄，不需要修。

其他都是 P2 等級的措辭與一致性問題，列在下面。
~~~~

#### SPEC-01 · medium · confidence 中（取決於使用者 clone 的 remote 形式；本 ticket 的文字沒有排除 SSH）
- 位置：docs/agents/release.md:125-128（RP2 推送指令）、:254-260（MN8 (c)）、:277-293（MN9）；traceability.md:81（D18）、:352（SH11）
- 依據：D18（tag-push credential 不存放於帳號、push 時由 git 詢問）；B4 Protects；SH11；MN8 (c)。等級 P1
- 問題：D18 的模型是：tag-push credential 每次推送時由使用者打字輸入、不存在帳號上，靠 `-c credential.helper=` 讓 git 一定要問。這只在 remote 是 HTTPS 時成立。使用者 clone 的 origin 若是 SSH（git@github.com:…），credential.helper 完全不會被用到，git 會直接用帳號上 ~/.ssh 或 ssh-agent 裡的金鑰推送。那把金鑰就是一個存放在共用帳號、能推 `v*` tag 的 git 憑證。此外 MN8 (c) 量到的會是 SSH key，不是 tag-push credential，outcome 判斷會失真。
- 證據：release.md 與 D18 都沒有規定使用者 clone 的 remote URL 必須是 https://github.com/…。MN9 (a)–(e) 只讀 fine-grained token、classic token、OAuth、GitHub Apps、Keychain 與 owners，不讀 Settings → SSH and GPG keys。SH11 只測 HTTPS 的 URL-specific helper（release-docs.test.mjs 新增的 SH11 區塊 `credential.https://example.invalid.helper`）。
- 影響：使用者用 SSH remote 時，「tag-push credential 不存在帳號上」與 SH11 想保護的事都不成立，被入侵的 agent 可以直接用那把金鑰推 tag。MN8 的 outcome 判讀可能錯誤，S8-17 的結論也會跟著失準。
- 建議修正：在 D18、RP2 與 MN8 (c) 規定用 HTTPS remote（例如 push 到明確的 `https://github.com/<owner>/<repo>.git`，或先讓使用者確認 `git remote get-url origin` 以 https:// 開頭）。在 MN9 (b) 加讀帳號的 SSH keys 頁面，預期沒有任何一把位於這台機器上；如果不採用，B4 的 Does not protect 要明列 SSH key。

#### SPEC-02 · medium · confidence 高
- 位置：docs/agents/release.md:132-138（RP2 的 record 清單）、:16-18；traceability.md:366（S8-14）；spec.en.md:309-310（B4）
- 依據：AC-10 / S8-14；B4 Protects 的「Checks of honest procedure」。等級 P1
- 問題：S8-14 要求紀錄裡有「agent 的指令清單」，並且清單裡沒有建立、移動或刪除 `v*` ref 的 git tag、git push 或 API 呼叫。B4 也把「the agent's list of its own commands」列為誠實程序的檢查。可是 release.md 沒有任何一句要求 agent 記錄自己的指令清單。RP2 的 record 只列了五項，沒有這一項。release.md:16-18 卻說 RP2 與 RP5 寫明了 AC-10（S8-13 到 S8-17）的紀錄內容。
- 證據：在 release.md 用 Grep 搜 `own commands|commands it ran|list of`，沒有結果。RP2 的 record 寫的是「holds five things (S8-09, S8-13, S8-14)」，五項中沒有 agent 的指令清單。
- 影響：下一張發布 ticket 照 release.md 做時不會產生這份清單，AC-10 的 S8-14 無法判定通過。
- 建議修正：在 RP2（或 Who holds which credential 段）加一句：release record 列出 agent 在這次發布執行過的每一個 git 與 gh 指令，清單中沒有建立、推送、移動或刪除 `v*` ref 的指令（S8-14）。同時把 :16-18 的說法改成實際寫有 S8-14、S8-15、S8-17 的段落。

#### SPEC-03 · medium · confidence 高
- 位置：docs/agents/release.md:233-236（MN1 例外登入）、:53-56（Who holds 段）、:333-336（F6）；traceability.md:83（D20）、:365（S8-13）
- 依據：D20（T-0075's Q11）；S8-13；ticket Comments 2026-12-12 的 Q11。等級 P1（原本延後為 P2-02，判定仍成立，建議升為 P1）
- 問題：使用者 2026-12-12 的 Q11 決定：每次依 D20 例外登入之後，使用者都要到 npmjs.com 的 Access Tokens 頁面檢查有沒有殘留 token。release.md 只在 F6 寫了這一步。MN1（以及 MN6）的例外登入只寫了 `npm logout`，沒有 Access Tokens 檢查，Who holds 段的通則也沒提（這是 stage 5 的 P2-02，仍成立）。
- 證據：MN1 原文：「if the website cannot show the collaborators, sign in for that check alone and run `npm logout` at once (D20), only when MN1 or MN6 is reported」，後面沒有 Access Tokens。D20 原文：「After each sign-in under the exception, the user checks npmjs.com's Access Tokens page」。S8-13 要求紀錄引用這份回報。
- 影響：使用者照 MN1 做例外登入時會漏掉 Q11 的檢查，AC-10 的 S8-13 無法滿足，B4 所說「縮小殘餘風險」的措施也就不存在。
- 建議修正：在 Who holds which credential 的 npm 項加通則：每次例外登入、`npm logout` 之後，使用者都檢查 Access Tokens 頁面並回報（D20）。或者在 MN1 的例外句後補上同樣的步驟。

#### SPEC-04 · medium · confidence 高
- 位置：docs/agents/release.md:114-118（RP2 前置條件）；traceability.md:236（RP2）、:367（S8-15）
- 依據：D18（MN9 before every tag）；S8-15；獨立檢查 F-03。等級 P1（原列 P2，判定仍成立）
- 問題：RP2 對 MN9 只要求「before every tag, MN9 has been reported」，沒有要求 MN9 每一項都等於預期值（沒有 Administration、沒有 repo scope 的 token、owner 只有上游本人等）。MN9 回報出 Administration 或多出 owner 時，照文字 RP2 仍然可以繼續（F-03 仍成立）。
- 證據：release.md:115-116 的「before every tag, MN9 has been reported in that release ticket」。S8-15 要求「each equal to MN9's expected value」，但那是發布之後 AC-10 才判定的。
- 影響：D18 每次發布唯一的人工確認（MN9）沒有阻擋效果，偏差要等 tag 推出去之後的 stage 8 才會被發現。
- 建議修正：RP2 改成：「before every tag, MN9 has been reported and each of (a)–(c) and (e) equals its expected value; otherwise the release stops before the tag」，trace 的 RP2 同步修改。

#### SPEC-05 · low · confidence 高
- 位置：docs/agents/release.md:200（「In this order.」）、:211-212（MN8、MN9 列）
- 依據：trace:251、:262-263（MN8、MN9 When）；re-check R2-04。等級 P2
- 問題：MN 表的前導句寫「In this order」，表中 MN8 排在 MN9 前面，但 MN8 的 When 與 RP2 都要求 MN8 在該 ticket 第一次 MN9 回報之後。trace:251 已改成「MN8 and MN9 (revision 3.3) at the times their "When" gives」，草稿 3.6 也這樣寫，但這句沒有搬進 release.md。
- 證據：release.md:200 是「In this order. Each is reported in the release ticket that first depends on it.」。MN8 列的 When 是「after its first MN9 and before its RP1」。
- 影響：照「In this order」先做 MN8 的話，agent 的探測會用 MN9 尚未讀過的 token，違反 R2-04 的修正。
- 建議修正：release.md:200 補上與 trace:251 相同的但書（MN8、MN9 依各自的 When），或把 MN9 列移到 MN8 之前。MN9 的 When 也補上「in the first later release ticket after revision 3.3, also before MN8」（trace:263 有這句）。

#### SPEC-06 · low · confidence 高
- 位置：docs/agents/release.md:53-60（npm 項）；traceability.md:83（D20）
- 依據：D20；S8-13；stage 5 的 P2-01。等級 P2
- 問題：D20 的規則有幾處沒有寫進 release.md：其他輸出（例如網路錯誤）不算通過，要重試最多三次、間隔五分鐘，都沒有 `E401` 或 `ENEEDAUTH` 就停下；印出使用者名稱時，紀錄要保留兩次輸出；例外登入後的 `npm logout` 要「in the same terminal, before anything else is run」（P2-01 仍成立）。
- 證據：release.md 只寫了 `E401`/`ENEEDAUTH` 算通過，以及出現使用者名稱時要停下。S8-13 卻要求紀錄寫明「or the three retries」。
- 影響：agent 碰到其他輸出時沒有程序可依，S8-13 要的後續處理可能不一致。
- 建議修正：在 npm 項補上 D20 的其他輸出、重試次數與間隔、保留兩次輸出，以及「in the same terminal, before anything else is run」。

#### SPEC-07 · low · confidence 中高
- 位置：traceability.md:116-117（名詞表 staged version、approve / reject）、:83（D20）
- 依據：D20；D19；獨立檢查 F-02。等級 P2
- 問題：D20 的例外只適用於「an operation the website cannot do」。名詞表卻寫 `npm stage list` 與 CLI 的 approve/reject 都「falls under D20's exception」，讀起來像是允許用 CLI 登入來列出或核准。這兩件事網頁都做得到，依 D20 不在例外範圍內。另外，OQ-027 還沒有答案時，Staged Packages 分頁若看不到 commit，也沒有寫明「不能靠例外登入用 CLI 讀 staged entry」（F-02 仍成立，而且名詞表讓情況更明顯）。
- 證據：trace:116 是「(`npm stage list` needs a sign-in, which falls under D20's exception)」。trace:117 是「a CLI route needs a sign-in and falls under D20's exception」。D20 寫的是「An operation the website cannot do is the only exception」。
- 影響：可能被讀成允許在共用帳號上用 CLI 登入 npm 來核准或讀取，這正是 D20 要排除的路徑。
- 建議修正：把兩列改成「a CLI route needs a sign-in; since the website can do it, it is not D20's exception」，並在 D19 或 RP5 (c) 加一句：讀取 staged entry 不屬於 D20 的例外。

#### SPEC-08 · low · confidence 高
- 位置：spec.en.md:309-310（B4 Protects）、spec.zh-TW.md:163
- 依據：S8-14；D18；獨立檢查 F-04。等級 P2
- 問題：B4 寫「the agent's list of its own commands shows no tag push」。可是 MN8 (b) 要 agent 推 `t0075-probe-<a>` tag，所以這句和 MN8 矛盾。S8-14 與 trace B4 都限定在 `v*`（F-04 仍成立）。
- 證據：spec.en.md:310 寫「shows no tag push」。release.md:256-257 的 MN8 (b) 是 agent 執行 `git push origin …:refs/tags/t0075-probe-<a>`。
- 影響：措辭上互相矛盾，第一次發布做 MN8 時會被拿來質疑。
- 建議修正：改成「shows no `v*` tag push」，zh-TW 的「沒有推 tag」同步改成「沒有推 `v*` tag」。

#### SPEC-09 · low · confidence 高
- 位置：traceability.md:70（D7）
- 依據：獨立檢查 F-05。等級 P2
- 問題：D7 仍然寫「the user's steps (MN1–MN7)」，但 revision 3.3 已新增 MN8、MN9，R2 與 spec 寫的都是 MN1–MN9（F-05 仍成立）。
- 證據：trace:70 是「The release procedure (RP0–RP7), the user's steps (MN1–MN7) and F1–F7 are written down in `docs/agents/release.md` (R2)」。spec.en.md:27 是 MN1–MN9。
- 影響：trace 內部不一致。
- 建議修正：D7 改為 MN1–MN9，或加註「(MN8, MN9 from revision 3.3)」。

#### SPEC-10 · low · confidence 高
- 位置：traceability.md:24（revision 3.3 歷史行「answers the hand-over of trace:427」）、:82（D19「chain analysis B4」）、:339（D03 的 CONTRIBUTE.md:337、:340-505）
- 依據：獨立檢查 F-06。等級 P2
- 問題：F-06 仍成立：(1) trace:427 現在是 D13 vs RP5 (c) 的自檢句，被交接的那一列已經移到 :449，指標過期；(2) D03 的 CONTRIBUTE 行號沒有固定在某個 commit，本次修改後內容已移到 :338，D04 則有標「at `1e50fab`」；(3) D19 引用的「chain analysis B4」與 spec 新增的 B4 同名但指的是不同的東西。
- 證據：trace:427 的內容是「catches this" now holds as written. Exit: S8-02 reports (b).」。CONTRIBUTE.md 的上游句現在在 :338。
- 影響：之後的追溯與審查可能讀錯位置或混淆兩個 B4。
- 建議修正：把指標改成段落名或標上 commit（例如「revision 3.2 self-check, D15 vs B4 row」）。D03 的行號加上「at `1e50fab`」。D19 寫成「chain analysis's B4 (not this spec's B4)」。

#### SPEC-11 · low · confidence 高
- 位置：spec.zh-TW.md:120
- 依據：獨立檢查 F-07；docs/agents/language.md 的雙語同步。等級 P2
- 問題：「在第一張之後的發布 ticket 裡」可以讀成「第一張之後的那張發布 ticket」（也就是第二張）。英文原意是「the first later release ticket」，也就是第一張「之後的發布 ticket」（F-07 仍成立）。
- 證據：spec.zh-TW.md:120 寫「只做一次：在第一張之後的發布 ticket 裡」。spec.en.md:222 是「once, in the first later release ticket」。
- 影響：可能讓 MN8 延後一次發布才做。
- 建議修正：改成「在第一張「之後的發布 ticket」裡」，或寫成「在 revision 3.3 之後的第一張發布 ticket 裡」。

#### SPEC-12 · low · confidence 高
- 位置：docs/agents/release.md:150、:157、:350、:363、:369
- 依據：stage 5 的 P2-03。等級 P2
- 問題：五個清單項目的 `-` 後面多一個空白（`-  (b)`、`-  (c)`、`-  Whoever`、`-  The agent and`、`-  The user's signed-in`），格式和其他項目不一致（P2-03 仍成立）。
- 證據：release.md:150 是「-  (b) `publish-npm.yml`'s run…」。
- 影響：只影響格式。目前的 line check 不涉及這幾行。
- 建議修正：統一成 `- `。

#### SPEC-13 · low · confidence 高
- 位置：docs/agents/release.md:99-103（RP2）、:150-156（RP5 (b)）；traceability.md:82（D19）
- 依據：D19；stage 5 的 P2-04。等級 P2
- 問題：D19 規定了怎麼認出 RP1 的 pull request：Files changed 分頁把兩份 package.json 的 version 改成 `<V>`，並新增 `<V>` 的 CHANGELOG 條目。D19 也規定 run 是 Actions 頁上「Publish create-wxl」那一次。release.md 只寫「from the repository's Pull requests page」與「the run the user found on the repository's Actions page for v<V>」，沒有寫辨認標準（P2-04 仍成立）。另外 D19 的 hint 清單包含 git，release.md:64-65 與 :167 只寫 `gh`、npm CLI 或它自己的瀏覽器。
- 證據：在 release.md 搜「Files changed」或「Publish create-wxl」，都找不到。
- 影響：Actions 頁上同一個 tag 有 release.yml 與 publish-npm.yml 兩個 run，Pull requests 頁也可能有多個 PR，使用者可能選錯來源。
- 建議修正：在 RP2 加上 D19 的 PR 辨認句，在 RP5 (b) 寫明 workflow 名稱。hint 清單補上 git。

#### SPEC-14 · low · confidence 高
- 位置：.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:339-342
- 依據：AGENTS.md hard rule 2；stage 5 的 P2-05。等級 P2
- 問題：P2-05（TP-03、TP-06 沒有自己的 red，偏離 /tdd 的順序）已記錄理由，也用 mutation 補了證據，仍然成立，但不需要修。
- 證據：ticket:339 寫「Deviation from /tdd's order, recorded」。TP-06 由 mutation 證明「found 0」。
- 影響：只是程序紀錄。
- 建議修正：不用修，保留紀錄即可。結案時的 coverage report table 引用這段。

#### SPEC-15 · low · confidence 中
- 位置：docs/agents/release.md:348-370（What this procedure does not protect against）
- 依據：D04；TP-10；T-0075 第二項準則。等級 P2
- 問題：ticket 的 D04 勾選項要求 release.md 的「does not protect」段說明 agent 在威脅模型之內、本身不持有 admin 憑證。這一段只寫 agent 的 token 和 tag-push credential 一樣屬於使用者的帳號，以及使用者的 github.com session 是 admin 憑證，沒有一句說 agent 不持有 admin 憑證或 agent 在威脅模型之內。這句話只出現在另一段（:39-43）。
- 證據：ticket:80-83 的 D04 是「B1, B4, the outside list and `release.md`'s "does not protect" section say the agent is inside the model and holds no admin credential of its own」。
- 影響：D04 只部分達成。整份文件語意一致，但沒有逐字符合 ticket 勾選項。
- 建議修正：在第一個或最後一個 bullet 補一句，例如「The agent's own tools hold no admin credential (D18); the user's github.com session below is what remains on the account.」

#### SPEC-16 · low · confidence 中
- 位置：traceability.md:84（D21）、:564（Unknowns carried）；CHANGELOG.md:92；docs/agents/release.md:221-222、:345；spec.en.md:63-64、:241
- 依據：D21；Self-check (revision 3.3) 的 Unknowns；S8-17。等級 P2
- 問題：D21 和各份文件都直接斷言「GitHub lists that change in the organisation's audit log」，但 revision 3.3 自己的 Unknowns carried 把「whether the organisation audit log lists ruleset changes (MN8 (f))」列為未驗證，要等 MN8 (f) 確認。D21 的宗旨是「照實說」，現在卻把未驗證的事寫成事實，連面向老師的 CHANGELOG 也這樣寫。
- 證據：trace:564 寫「whether the organisation audit log lists ruleset changes (MN8 (f)) and for how long」。CHANGELOG.md:92 寫「GitHub 會把這項修改列在組織的 audit log」。
- 影響：這是內部矛盾。如果 MN8 (f) 結果是否定的，CHANGELOG 等已公開的文字要再改一次（S8-17 只允許在 ticket 加註）。
- 建議修正：在 MN8 (f) 確認之前，改成「GitHub is expected to list…（MN8 (f) confirms it）」，或在 Unknowns 註明已有文件依據並附上來源，讓兩邊一致。

#### SPEC-17 · low · confidence 中
- 位置：traceability.md:298（R2 3.0 清單與 3.3 string 2）、:85（D22）；create-wxl/test/release-docs.test.mjs（3.0 清單的 MN3 label）；.proj.specs/0009-npm-trusted-publishing/retrospective.md:45
- 依據：retrospective 第 5 條；D22；review.md 的 Contract conflict 原則（偏離要明說）。等級 P2
- 問題：epic 0009 回顧第 5 條的教訓是：外部 UI 的逐字文字不要寫成驗收條件，改成描述效果，再在紀錄裡附上當時的實際文字，並註明「修正放在 T-0075」。D22 和 R2 反而把 npm 新的逐字 label（兩個選項）都釘成 R2 字串。npm 介面再改一次時，會重演 G5 的問題。
- 證據：retrospective.md:45 寫「外部 UI 的逐字文字不寫成驗收條件；改成描述效果…修正放在 T-0075」。
- 影響：和回顧的決定互相衝突，但沒有聲明。之後 UI 一改，測試與文件就要再修一次。
- 建議修正：由使用者裁決：要嘛在 D22 的 self-check 明確宣告偏離回顧的建議並說明理由，要嘛把 R2 改成描述效果，逐字 label 只放在 MN3 的說明與發布紀錄裡。

#### SPEC-18 · low · confidence 中
- 位置：docs/agents/release.md:207（MN 表 MN3 列）
- 依據：D03；D22；TP-08。等級 P2
- 問題：MN 表把 MN3 寫成「Require 2FA and disallow bypass 2fa tokens」，是縮寫過的 label。ticket D03 要求「MN3's option is npm's label wherever it is named」。
- 證據：release.md:207 是「| MN3 | Require 2FA and disallow bypass 2fa tokens | After the first approval |」。MN3 段落（:240-241）則是完整 label。
- 影響：使用者只看表格時，可能在 npm 介面上找不到完全相同的文字。
- 建議修正：表格改成完整 label，或改成不像 label 的描述，例如「Refuse tokens that bypass 2FA (npm's label in MN3)」。

#### SPEC-19 · low · confidence 中
- 位置：AGENTS.md:85-87（hard rule 7）；.gitattributes:3-6；docs/agents/release.md:3-6
- 依據：B3；release.md 的 upstream-only 範圍；T-0075's Q13。等級 P2
- 問題：AGENTS.md 沒有被 export-ignore，所以會跟著 release archive 進入老師的靶場與 fork。hard rule 7 沒有限定「upstream only」，卻指向一份自己說「nothing here applies there」的 release.md（RP2）。spec 的 B3 與 D18 都只處理上游的情境，R2 的「Other files」也沒有考慮這條規則在靶場裡的效果。
- 證據：.gitattributes 只 export-ignore `.proj.specs`、`.proj.tickets`、`create-wxl`。hard rule 7 是「The agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says; the user creates and pushes every release tag ([docs/agents/release.md], RP2)」。
- 影響：老師靶場裡的 agent 也會被禁止處理 `v*` tag，還會被指向一份不適用的文件。影響小，但範圍沒有寫清楚。
- 建議修正：加上「In the upstream repository:」前綴，或在 R2 與 self-check 註明這條規則在靶場也適用，並確認這是想要的結果。

#### SPEC-20 · low · confidence 高
- 位置：traceability.md:81-85（D18–D22 列）
- 依據：traceability 表格的一致性。等級 P2
- 問題：Derived 表只有兩欄（# | Decision），D18–D22 每列結尾卻多了一個空的 `| |`，變成三格，和 D1–D17 不一致。
- 證據：trace:81 的結尾是「…narrows U8 to the user's push | |」。
- 影響：GFM 會忽略多出來的格子，只是格式問題。
- 建議修正：刪掉多出來的 `| |`。

#### SPEC-21 · low · confidence 中
- 位置：spec.en.md:275-280（B1 Does not protect）；traceability.md:284（B1）；docs/agents/release.md:350-353
- 依據：D18；D04（B1 與威脅模型一致）。等級 P2
- 問題：「Whoever can create a `v*` tag can push one at any commit:」後面列的只有使用者（tag-push credential）與取得它或 github.com session 的人，沒有列出 agent 的 token。依 D18，在預期的 MN8 outcome (i) 下，agent 的 token 也能建立 `v*` tag，只是程序上不允許。下一句才補充說明，所以前面的列舉不完整。
- 證據：D18 寫「Both are tokens of the user's GitHub account without Administration, so GitHub is expected to treat them alike」。B1 的列舉沒有 agent 的 token。
- 影響：讀者可能以為 agent 的 token 在技術上推不了 `v*` tag。
- 建議修正：列舉中加入「and, where MN8 shows GitHub accepts it, the agent's token, which the procedure forbids to push one」。要注意避開 R2 排除的字串 `the agent included`。

#### SPEC-22 · low · confidence 低
- 位置：docs/agents/release.md:43-48；docs/agents/workflow.md:87-89（未修改）
- 依據：D18（T-0075's Q9）；D05。等級 P2
- 問題：D18 規定部署 ticket 第 8 階段的臨時環境步驟由使用者在 github.com 上做，這條只寫在 release.md（發布文件）。執行部署 ticket stage 8 的 agent 讀的是 workflow.md，不一定會讀 release.md。trace 的自檢記錄 workflow.md 是刻意不改（upstream-first），但沒有評估規則放在哪裡、會不會被看到。
- 證據：ticket:308 寫「Not changed: `docs/agents/workflow.md:87-89` stays generic」。
- 影響：影響低：token 的權限本身就會擋下 agent，只是 agent 可能先試、失敗後才知道。
- 建議修正：由使用者裁決：可以在 AGENTS.md 或 platform-notes 加一行指向 release.md 的 Who holds which credential 段；或維持現狀，因為 fine-grained token 本身就做不到這些步驟。

## 沒有涵蓋的範圍與證據限制

- 沒有實際執行：審查者沒有跑 git、vitest、`python3 scripts/verify-project.py` 或 workflow。ticket 紀錄的「148 passed」與 verify-project PASS 是讀紀錄得來，不是審查者觀察到的。
- `spec.zh-TW.md` 的 `synced_from_sha`（`2fbae28…`）是用 diff 的 index 行（blob 前綴）間接核對的，沒有重算完整的 `git hash-object`。
- 測試數、測試能不能失敗，是讀原始碼與 ticket 的 mutation 紀錄判斷的。
- 沒有驗證 GitHub 與 npm 的實際頁面與行為（ruleset、Access Tokens 頁面、npm 的標籤）；這些屬於第 8 階段與 AC-10 的發布 ticket。
- 安全面另見 `security-T-0075.md`；lint 與 prose-audit 已有工具負責的項目沒有重看。
- Standards 軸只讀 Standards，Spec 軸只讀 Spec；兩軸重疊的項目（例如 STD-04 與 SPEC-20）各自保留，沒有合併。

## 處置

處置由 parent session 在使用者的常設授權下決定（與本 epic 其他 ticket 相同），只排一輪修正。撰寫本報告時修正回合**尚未完成**（本報告審查的是 HEAD `dc8b03f`）：下表的「套用」是決定要在這一輪修正，不代表已完成；完成與否以修正回合後檢查者的結果與 ticket 的 Comments 為準。項次編號對應 parent 的 dispositions 清單。

| Finding | 處置 |
|---|---|
| STD-01 | 套用：dispositions 第 28 項。ticket 改為 `status: review`；勾選 D01、SH11、SH01–SH10；D03、D04、D05 等檢查者確認修正回合後才勾 |
| STD-02 | 套用：dispositions 第 29 項。依 T-0074 的格式補上 coverage report table（Seam \| Tests \| Measured coverage \| Acceptance criterion \| Uncovered, and why），註明未量測（沒有安裝 coverage provider） |
| STD-03 | 套用：dispositions 第 20 項。這次變更新寫的、沒有釘住或已過時的行號，改用名稱錨點或註明「at `1e50fab`」 |
| STD-04 | 套用：dispositions 第 21 項。D18–D22 列改回兩欄 |
| STD-05 | 套用：dispositions 第 22 項。D7 改為 MN1–MN9「(MN8, MN9 from revision 3.3)」 |
| STD-06 | 套用：dispositions 第 23 項。zh 改為「在第一張「之後的發布 ticket」裡」 |
| STD-07 | 套用：dispositions 第 15 項。改寫為「the host's built-in browser (for example Claude Code's Browser pane)」，zh 為「宿主內建的瀏覽器（例如 Claude Code 的 Browser pane）」，不再寫「Browser 面板」 |
| STD-08 | 套用：dispositions 第 16 項。AGENTS.md hard rule 7 限定範圍：「In the upstream repository the agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says (docs/agents/release.md)」，並保持 TP-11 釘住的子字串不變 |
| STD-09 | 套用：dispositions 第 24 項。CHANGELOG:92 被更正的句子結尾加上「（2026-12-12 更正，T-0075）」 |
| STD-10 | 套用：dispositions 第 25 項。統一清單縮排 |
| STD-11 | 套用：dispositions 第 17 項。「In this order」改為 MN1–MN7 依序執行，MN8、MN9 依各自 When 欄的時機（與 trace 一致） |
| STD-12 | 套用：dispositions 第 18 項。MN 表與 CONTRIBUTE 使用 npm 的完整標籤 |
| STD-13 | 套用：dispositions 第 26 項。測試檔開頭註解涵蓋 SH11、TP-11 與 R2 的 3.3 清單 |
| STD-14 | 套用：dispositions 第 27 項。ticket 的 zh-TW 段落更新為現況；Deliverable 第 2、3 點改寫為已決定的內容；Comments 以日期 bullet 記決定、`###` 記階段紀錄，並把位置錯放的「- 2026-12-12 (parent). The independent check's six P2…」bullet 移出 `###` 子段落 |
| STD-15 | 套用：dispositions 第 27 項。ticket 的 zh-TW 段落更新為現況；Deliverable 第 2、3 點改寫為已決定的內容；Comments 以日期 bullet 記決定、`###` 記階段紀錄，並把位置錯放的「- 2026-12-12 (parent). The independent check's six P2…」bullet 移出 `###` 子段落 |
| STD-16 | 套用：dispositions 第 27 項。ticket 的 zh-TW 段落更新為現況；Deliverable 第 2、3 點改寫為已決定的內容；Comments 以日期 bullet 記決定、`###` 記階段紀錄，並把位置錯放的「- 2026-12-12 (parent). The independent check's six P2…」bullet 移出 `###` 子段落 |
| STD-17 | 套用：dispositions 第 30 項。ticket 註明測試計畫已於 2026-12-12 在對話中列給使用者（常設授權下），與 T-0074 相同 |
| SM-01 | 不套用：主觀判斷的 smell（重複的測試 helper）；重複是 R2 刻意釘住的 |
| SM-02 | 不套用：主觀判斷的 smell（重複的規範文字）；重複是 R2 刻意釘住的 |
| SM-03 | 不套用：探測 tag 名稱是使用者選定的程序，保留；它與 `git describe` 的交互作用由第 8 項（C7）處理 |
| SPEC-01 | 套用：dispositions 第 2 項。RP2／MN8 (c)／MN9 加一條使用者自己檢查的前置條件：`git remote get-url --push origin` 印出上游的 HTTPS 位址、`git config --get-regexp '^url\..*insteadof'` 沒有輸出，否則停下；push 指令維持 SH11 與 R2 釘住的 `git -c credential.helper= push origin v<V>`，新前置條件字串釘進 R2 與 RD（TP-04 清單） |
| SPEC-02 | 套用：dispositions 第 3 項。release.md 寫明 agent 把自己執行的指令（git、gh、API）清單記在發布 ticket，供 S8-14 使用，並釘住字串 |
| SPEC-03 | 套用：dispositions 第 4 項。在「Who holds which credential」寫一次「每次 D20 例外登入後檢查 Access Tokens」（MN1、MN6、F6），其他處引用 |
| SPEC-04 | 套用：dispositions 第 1 項。MN9 (b) 補讀帳號完整的 Fine-grained tokens 清單、組織的 Personal access tokens → Active tokens、Settings → SSH and GPG keys 與 repository 的 Deploy keys（或改在 B4 Does-not-protect 明寫 SSH key 也能建立 `v*` tag、靠程序約束）；RP2 改為 MN9 除 (d) 外每項都等於預期值，否則在推 tag 前停下，由使用者決定並記在發布 ticket；同步更新 S8-15、trace 的 MN9 列與 spec |
| SPEC-05 | 套用：dispositions 第 17 項。「In this order」改為 MN1–MN7 依序執行，MN8、MN9 依各自 When 欄的時機（與 trace 一致） |
| SPEC-06 | 套用：dispositions 第 5 項。release.md 補上 D20 的重試規則（其他輸出：最多重試三次、間隔五分鐘後停下；印出使用者名稱：保留兩次輸出並停下；先在同一個終端機 `npm logout`） |
| SPEC-07 | 套用：dispositions 第 9 項。名詞表的 `npm stage list` 與 CLI approve/reject 兩列不再寫「屬於 D20 的例外」，改為網站操作；寫明讀取 staged entry 不是 D20 的例外；新增自檢列 D19 vs OQ-027／F3 |
| SPEC-08 | 套用：dispositions 第 10 項。spec 與 zh 的 B4「no tag push」改為「no `v*` tag push」 |
| SPEC-09 | 套用：dispositions 第 22 項。D7 改為 MN1–MN9「(MN8, MN9 from revision 3.3)」 |
| SPEC-10 | 套用：dispositions 第 20 項。這次變更新寫的、沒有釘住或已過時的行號，改用名稱錨點或註明「at `1e50fab`」 |
| SPEC-11 | 套用：dispositions 第 23 項。zh 改為「在第一張「之後的發布 ticket」裡」 |
| SPEC-12 | 套用：dispositions 第 25 項。統一清單縮排 |
| SPEC-13 | 套用：dispositions 第 11 項。RP2 帶入 D19 認出 RP1 的 pull request 與 Publish create-wxl run 的方式 |
| SPEC-14 | 不套用：只是程序紀錄（P2-05），理由與 mutation 證據已在 ticket 裡 |
| SPEC-15 | 套用：dispositions 第 12 項。release.md 的「does not protect」寫明 agent 在威脅模型之內、本身不持有 admin 憑證，且在 MN8 結果 (i) 下 agent 的 token 也能建立 `v*` tag（靠程序規則） |
| SPEC-16 | 套用：dispositions 第 13 項。稽核紀錄的句子改為條件式「GitHub lists that change in the organisation's audit log (MN8 (f) checks this)」，直到 MN8 實際觀察到為止；CHANGELOG:92 的措辭同步 |
| SPEC-17 | 套用：dispositions 第 14 項。npm 的標籤維持釘住（使用者已選定），但在 D22 補充：紀錄要引用當時看到的標籤，標籤若改變以新的 D 編號修正（G5 的教訓）；不改測試 |
| SPEC-18 | 套用：dispositions 第 18 項。MN 表與 CONTRIBUTE 使用 npm 的完整標籤 |
| SPEC-19 | 套用：dispositions 第 16 項。AGENTS.md hard rule 7 限定範圍：「In the upstream repository the agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says (docs/agents/release.md)」，並保持 TP-11 釘住的子字串不變 |
| SPEC-20 | 套用：dispositions 第 21 項。D18–D22 列改回兩欄 |
| SPEC-21 | 套用：dispositions 第 12 項。release.md 的「does not protect」寫明 agent 在威脅模型之內、本身不持有 admin 憑證，且在 MN8 結果 (i) 下 agent 的 token 也能建立 `v*` tag（靠程序規則） |
| SPEC-22 | 不套用（記為後續事項）：dispositions 第 19 項。不改 docs/agents/workflow.md（upstream-first）；記為後續事項 |

統計：套用 37 項；不套用 5 項（SM-01、SM-02、SM-03、SPEC-14、SPEC-22）。重疊的 finding 對應到同一個項次：STD-04／SPEC-20（第 21 項）、STD-05／SPEC-09（第 22 項）、STD-06／SPEC-11（第 23 項）、STD-08／SPEC-19（第 16 項）、STD-10／SPEC-12（第 25 項）、STD-11／SPEC-05（第 17 項）、STD-12／SPEC-18（第 18 項）、STD-03／SPEC-10（第 20 項）、SPEC-15／SPEC-21（第 12 項）、STD-14／STD-15／STD-16（第 27 項）。

後續事項（不在這張 ticket 修）：

- SPEC-22：上游部署 ticket 第 8 階段臨時環境的規則，要不要在 `docs/agents/workflow.md` 指向 release.md，依 upstream-first 先在上游 harness-agile 處理再同步。
- C7（安全報告）：`tw-emoji-release-note` 的 `git describe` 加上 `--match 'v*'`，先改上游 harness-agile 再同步；這張 ticket 不改 `.claude/skills`、`.agents/skills`。
- STD-01 的 D03、D04、D05：等檢查者確認修正回合後才勾。
