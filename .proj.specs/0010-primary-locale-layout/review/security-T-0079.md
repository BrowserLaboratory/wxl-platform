# Stage 7 安全審查：T-0079（清單頁與首頁字串在靜態 HTML 與 hydration 後一致）

## 範圍

- worktree：`/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079`，分支 `tickets/T-0079/list-strings-static-and-hydrated`
- base（也是 merge-base）：`bba893ea6689267ff38c007065e149c661dcbdc7`（`origin/main`）
- HEAD：`ed83a69dc4b7079889308671fa724fd2a4e3ea5e`，之上有三個 commit：`a8ee80c`（test plan 核准）、`94555eb`（修正本體）、`ed83a69`（勾選驗收條件）
- 擷取日期：2026-12-09。受審的是 committed 層。審查是在 stage 6 的修正輪之前、對 HEAD `ed83a69` 進行的；修正輪的變更（工作樹中尚未 commit 的 12 個檔案）不在這次審查的範圍內，下面「涵蓋範圍與限制」會再說明。
- 審查者（`harness-reviewer`）只有 Read、Glob、Grep，沒有 shell：沒有執行 `git log`、`git diff`、vitest 或 Playwright。變更範圍是依 ticket 紀錄列出的檔案，讀 HEAD 的檔案重建的，沒有用 diff 逐行比對。
- `tests/**` 與 `.proj.*/**` 當作脈絡閱讀，不是受審的產品程式碼。

## 方法

依專案 `.claude/skills/security-review/SKILL.md` 與上游方法論 `references/upstream-security-review.md`，以 spec 0010 的信任邊界
TB1–TB11（`spec.en.md` 的 "Trust Boundaries and Threat Model"）與 ADR-0005（刻意留下的弱點不是發現；本 epic 沒有碰到任何題目刻意設計的漏洞）為準。

| 階段 | 執行者 | 內容 |
|---|---|---|
| 第一關：找候選 | 一位 `harness-reviewer` | 沿著不受信任資料（frontmatter、題目宣告、頁面路徑）流向輸出的路徑找候選，不自行判斷是否誤報 |
| 第二關：判斷誤報 | 每個候選各一位獨立的 `harness-reviewer`，共 2 位 | 沿信任邊界追到可觀察的影響，對照 spec、方法論的排除條款與 ADR-0005 |
| 實測 | 無 | 所有結論都來自讀程式碼與 spec 條文，沒有執行重現 |

Git 結果由 parent 擷取，審查者都只讀不改。

## 結論

**0 項成立發現。** 2 個候選全部判為誤報（false positive）。

另有一項文件一致性的低嚴重度觀察（不是安全缺陷，由獨立判斷者提出，信心約 0.6，留給使用者裁定）：spec 的 TB2「Does not protect」欄只把 PL-E13–PL-E18 列為原樣輸出的例外，LW1 是這個 epic 新增、會帶出頁面名稱且原樣輸出的 warning，卻沒有列進去。修法二選一：在 TB2 補一句「LW1 prints relativePath bare」，或改用 D140 的引號函式（後者要同步改 LW1 逐字釘住的文字與 L45 的斷言）。這張票不處理，記入 stage 6 的 "Stage 7" 小節交給 close-out。

## 候選與獨立判斷

兩個候選都出自同一處：兩個元件在頁面沒有傳 `lists` 時發出的 LW1 警告（`console.warn`），其中帶出頁面的 `relativePath`。

### SC-T0079-1：不受信任資料輸出到 console／終端機（log／terminal escape injection）（low）

- 位置：`.vitepress/theme/components/ChallengeList.vue:62-66；.vitepress/theme/components/HomeContent.vue:34-38`
- 資料流：repository 內的頁面檔名（platform/<locale>/… 的 relativePath，能 commit 或 merge 到 range 的人可以控制）→ VitePress useData().page.value.relativePath → 頁面沒有傳 `lists` 時，LW1 用 template literal 把它原樣拼進 console.warn 的第一個參數 → (a) SSR 期間，也就是 `pnpm docs:build`／`docs:dev`，印到教師或 CI 的終端機；(b) client mount 時，印到每個學習者瀏覽器的 console
- 影響（候選的說法）：如果檔名或資料夾名稱含有 C0／ESC／C1 控制字元（例如 ANSI escape sequence），這些字元會原樣送到教師終端機，可能偽造或覆蓋終端機上的輸出。spec 的 TB1／TB2 與 D140 規定，訊息裡的名稱要經過跳脫 C0、DEL、C1 的引號函式；只有 PL-E13–E18 被列為已知會原樣輸出的例外。LW1 是這張 ticket 新增的訊息，不在例外清單裡，卻也原樣輸出。在學習者的 console 這一側，只會揭露原始檔路徑（例如 challenges.md），資訊量很小。整體來看是完整性與外觀層面的影響，不涉及機密性
- 前提：攻擊者要能 commit 或 merge 到教師的 range，例如共同教師或被 merge 的 PR，也就是 ADR-0009 描述的同一群人。還要新增一個檔名含控制字元的頁面，並且在頁面裡放 `<ChallengeList />` 或 `<HomeContent />` 但不傳 `:lists`，或是仍然傳舊的 `:challenges`
- 候選提出者的建議：LW1 印出 relativePath 前，先用專案既有的訊息引號函式處理（與 PL-E06 及 create-wxl 的 jsonStringifyEscaped 相同的那個），或是改成 `console.warn('…missing on %s…', quoted(relativePath))`。另一個做法是把 LW1 明確寫進 TB2「原樣輸出」的例外清單，讓文件與行為一致
- 獨立判斷者的判定：**誤報（false positive）**，信心 0.93，調整後的嚴重度：none（安全面不成立）；另有一項 low 的文件一致性觀察，不是安全缺陷

判斷理由（獨立的 `harness-reviewer`，逐字）：

> 結論：SC-T0079-1 是 false positive。原因有四點。
>
> 1. 方法論直接排除這一類。/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.claude/skills/security-review/references/upstream-security-review.md:150 寫著「12. Log spoofing concerns. Outputting un-sanitized user input to logs is not a vulnerability.」。這個 candidate 正好是把未跳脫的值輸出到 console／終端機，屬於被排除的類別。
>
> 2. 沒有跨越信任邊界，攻擊者也拿不到新的能力。這條路徑要求攻擊者能 commit 或 merge 到 range，並且能自己新增頁面（檔名含控制字元，頁面裡放 `<ChallengeList />` 但不傳 `:lists`）。具備這個能力的人，本來就能在任何 .md 頁面的 `<script setup>`、Vue 元件或 `.vitepress/config` 裡寫入任意程式碼。這些程式碼在 `pnpm docs:build` 做 SSR 時會在教師或 CI 的機器上執行，也能在學習者的瀏覽器裡執行，直接 `console.log('\x1b[…')` 就好。相較之下，LW1 原樣輸出 relativePath 的能力只是這個既有能力的一小部分，因此沒有提升權限。spec 的 TB2「Does not protect」欄（spec.en.md:406）也明列：能 commit 的人在 PL-E13–E18 會讓控制字元原樣到達終端機（D140），並視為可接受的風險。TB1（spec.en.md:405）同樣說，這群人的能力等同「editing any page」。
>
> 3. 實作和 spec 逐字一致，所以這次變更沒有引入偏離規格的缺陷。traceability.md:1131 的 LW1 列把訊息文字逐字定為 `<Component>: the "lists" prop is missing on <relativePath>; pass :lists="data" …`，並註明「`<relativePath>` the page's `relativePath` from `useData()`; English only, a developer message」，沒有要求加引號或跳脫。ChallengeList.vue:62-66 和 HomeContent.vue:34-38 都照這段字串實作，觸發條件（`props.lists === undefined`，每個 instance 在 setup 時一次）也符合 D131（traceability.md:190）。D140 和 TB1／TB2 說的「quoted, C0/DEL/C1 escaped」只適用於 PL-E05–PL-E12 這些 build failure 訊息（spec.en.md:262-264）。LW1 是開發者用的 console.warn，不屬於 PL-Exx 錯誤類別。
>
> 4. 實際影響很小。學習者端的瀏覽器 DevTools console 不會解讀 ANSI 或終端機控制序列，只會看到一段原始檔路徑（例如 challenges.md），而這些路徑本來就在公開 repository 和頁面資料裡。終端機端的受害者是教師自己或 CI，而內容的作者就是能改 build 的那群人。
>
> 另外記錄一項 low 等級的非安全觀察，給使用者裁定：TB2 的 Protects 欄（spec.en.md:406）寫著「Names reach only error messages, quoted in PL-E07–PL-E12」，但 Does-not-protect 欄只把 PL-E13–E18 列為原樣輸出的例外。LW1 是這個 epic 新增、會帶出頁面名稱的 warning，而且原樣輸出，卻沒有列在 TB2 的例外清單裡。所以威脅模型表的文字和 traceability.md:1131 的 LW1 定義有一點不一致。這屬於文件同步問題（信心約 0.6），只會影響 spec 的完整性，不影響可利用性。修法可以二選一：在 TB2 的 Does-not-protect 欄補一句「LW1 prints relativePath bare」，或改成用 D140 的引號函式。用後者的話，要同步修改 LW1 逐字釘住的文字和 L45 的斷言。
>
> 我沒有執行 vitest。判定依據是靜態閱讀程式碼和 spec 條文，結論不需要執行時期的證據。
>
> 參考檔案：
> - /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.vitepress/theme/components/ChallengeList.vue:62-66
> - /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.vitepress/theme/components/HomeContent.vue:34-38
> - /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.proj.specs/0010-primary-locale-layout/spec.en.md:262-264, 405-406
> - /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.proj.specs/0010-primary-locale-layout/traceability.md:190, 1131
> - /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.claude/skills/security-review/references/upstream-security-review.md:150

### SC-T0079-2：console 格式字串注入（format specifier injection）（low）

- 位置：`.vitepress/theme/components/ChallengeList.vue:63-65；.vitepress/theme/components/HomeContent.vue:35-37`
- 資料流：頁面 relativePath（檔名，由 repository 內容決定）→ 拼進 console.warn 的第一個參數，也就是格式字串的位置 → 檔名如果含 `%c`、`%s`、`%o`，理論上會被當成格式指定字
- 影響（候選的說法）：目前沒有第二個參數，Chrome、Firefox 與 Node 的 util.format 都會原樣印出指定字，所以沒有可觀察的影響。之後若有人在 LW1 加上額外參數（例如物件），檔名中的 `%c` 就能把後面的參數當 CSS 套用，在學習者的 console 偽造樣式，或吃掉後面的參數
- 前提：同 SC-T0079-1：需要 commit 權限，而且要建立一個檔名含 `%` 指定字、又沒有傳 `lists` 的頁面
- 候選提出者的建議：改成固定的格式字串，把路徑當成參數傳入，例如 `console.warn('ChallengeList: the "lists" prop is missing on %s; …', relativePath)`，可以和 SC-T0079-1 的跳脫一起處理
- 獨立判斷者的判定：**誤報（false positive）**，信心 0.95，調整後的嚴重度：none（不構成發現；最多算可選的程式風格建議）

判斷理由（獨立的 `harness-reviewer`，逐字）：

> 判定：誤報（false positive）。依 upstream-security-review.md 的誤報過濾原則，這項不是新引入、可被利用，而且有跨越信任邊界具體攻擊路徑的缺陷。理由如下。
>
> 1. 目前沒有可利用的行為（/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.vitepress/theme/components/ChallengeList.vue:63-65、/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.vitepress/theme/components/HomeContent.vue:35-37）：這兩處都只用一個 template literal 呼叫 `console.warn(...)`。WHATWG Console 標準的 Logger 演算法規定：參數只有一個（rest 為空）時，直接呼叫 Printer(first)，不會執行 Formatter，所以 `%c`、`%s`、`%o` 不會被解讀。Node 的 `util.format` 遇到沒有對應參數的指定字也會原樣保留（文件範例 `util.format('%% %s')` 的結果就是 `'%% %s'`）。候選項自己也承認「沒有可觀察的影響」。
>
> 2. 沒有跨越信任邊界：`page.value.relativePath` 是建置時 repository 裡的檔名。能把這種檔名放進去的人一定要有 commit 權限，也就能直接改 `.vue` 或 `.md`，在學習者的頁面執行任意 JavaScript。攻擊者得到的能力不會比他原本就有的多，而且學習者無法影響這個字串。
>
> 3. 衝擊只是假設性的未來情境：唯一的衝擊描述是「之後若有人在 LW1 加上額外參數」。依過濾原則，只靠未來程式碼變更才會成立、而且目前無法觸發的情境不能列為發現。就算真的發生，最壞的結果也只是 DevTools console 的樣式被改，或少印一個參數，不影響機密性、完整性或可用性。
>
> 4. 觸發面很窄：LW1 只在頁面漏傳 `lists` prop 時觸發，也就是教師或作者設定錯誤的提示訊息。它不會出現在學習者的正常路徑上，而且 relativePath 是 VitePress 的 srcDir 相對路徑。
>
> 5. ADR-0005 與此無關：這不是題目刻意留的弱點，而是平台主題程式碼。結論來自上面的「不可利用、無信任邊界」，不需要靠「刻意弱點」這個豁免。
>
> 可選的非安全建議（低信心、低優先，由使用者決定）：如果想統一風格，可以改成固定的格式字串加 `%s` 參數，例如 `console.warn('ChallengeList: the "lists" prop is missing on %s; ...', page.value.relativePath)`，HomeContent 照同樣方式改。要注意這樣會改變 LW1 的輸出形式（參數變多）。如果有測試直接比對 `console.warn` 的單一參數字串（T-0079 測試計畫中 LW1 的相關測試），就得一起調整。所以這不是零成本的修正，建議不要為了這項誤報去改。
>
> 我只讀了上述兩個檔案的程式碼，沒有執行測試或任何 git 指令。

## 已檢查的內容

第一關審查者的「已檢查」紀錄（逐字）：

> 範圍與限制：這次執行環境只有 Read、Glob、Grep，沒有 shell，所以我沒有實際執行 `git log`、`git diff bba893e...ed83a69`，也沒有執行 vitest。變更範圍是依 ticket 的 Comments（executor 的「Production changes beyond the plan's list: none」段與 PAT 紀錄）列出的檔案，讀取 worktree 目前內容（HEAD ed83a69，任務說明這份 worktree 是 clean）後重建的。哪些行是新增或修改，沒有用 git 逐行比對確認。請 parent 補上實際的 `git diff --stat` 或 diff 內容，確認沒有漏掉檔案。
>
> 已讀的規範：SKILL.md（security-review）、docs/agents/review.md、AGENTS.md 硬規則 6（ADR-0005：本 epic 沒有碰到任何題目刻意設計的漏洞，spec.en.md:417 也這樣寫）、spec.en.md:401-422（TB1–TB11）、traceability.md:1789-1861（Trust boundaries，含 Area L、B、Y）、ticket T-0079 全文（測試計畫、Comments、coverage report）。
>
> 已檢查的程式與資料流：
> 1) /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.vitepress/theme/components/ChallengeList.vue 全檔。frontmatter 的 `title` 與 `subtitle` 經 nonEmptyString 篩成字串，在第 266-267 行以 `{{ }}` 文字插值輸出，Vue 會跳脫；整個檔案沒有 v-html，也沒有把這兩個值綁到屬性。`description` 不會被讀取。`tp` 對 vue-i18n 的 `t` 只傳入程式碼裡固定的 key，具名參數只有 completed 與 total 兩個數字。placeholder 與 title 屬性的值只來自 repository 內的 messages JSON，屬於受信任資料。`props.lists?.[pageLocale.value]` 的 key 只會是 pageLocaleOf 回傳的兩個 Locale 之一（i18n/index.ts:135-138），沒有 prototype key 的問題。formatDate 用固定的 `timeZone: 'UTC'`，日期在 mergeChallenges.ts:49-53 已先篩成 Date.parse 能解析的字串或 null，toLocaleDateString 遇到無效日期也只會回傳 'Invalid Date'，不會 throw。新增的 data-* hook 都是固定字串或 enum。LW1 的 console.warn 見 SC-T0079-1 與 SC-T0079-2。
> 2) /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.vitepress/theme/components/HomeContent.vue 全檔。12 個 CH1 字串都走 `tp`，以文字插值輸出；日期處理同上；LW1 同上；href 仍然是 withBase(c.url)，沒有新的 sink。
> 3) /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/platform/en/challenges.md 與 /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/platform/zh-TW/challenges.md：只新增了 `subtitle` 這個 frontmatter key，是靜態字串。
> 4) 兩個 troubleshooting.md：用 Grep 確認 `Choose a challenge`、`選一道題目` 與 `challenges.md` 都已經不在檔案裡，符合「只刪除列」的描述，沒有新增內容。
> 5) /Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/tests/site-smoke/list-strings.spec.ts 全檔（只在測試時執行）：readFileSync 的路徑由 localePath 與 LOCALES 組成，都是常數；RegExp 在第 203 行建立前已先跳脫 subtitle；storageState 只寫入 wxl-locale；沒有新的 origin。
> 6) 資料來源：/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/platform/shared/challenges.data.ts 與 mergeChallenges.ts 的 dateOf；/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079/.vitepress/theme/i18n/index.ts 的 createI18n 設定與 pageLocaleOf。另外 Grep 了 theme 目錄裡的 v-html 與 innerHTML，只出現在 NoteEditor.vue 和 SourceViewer.vue，與這次的 diff 無關。
>
> 結論（只是程式碼推理，沒有實際重現）：攻擊者能控制的 frontmatter、題目宣告與 brief 資料，在這兩個元件裡都只經過 Vue 的文字插值或跳脫過的屬性綁定，沒有找到新的 HTML 注入、屬性注入或 v-html sink。唯一新增的「不受信任資料流向輸出」路徑，是 LW1 把 relativePath 原樣印到 console 和終端機。

## 排除在外與未涵蓋的面向

第一關審查者列出的限制已在上面「已檢查的內容」逐項說明（沒有 git 指令、沒有執行 vitest 或 Playwright、測試檔只讀了新增段落、相依套件未掃描、跨 ticket 串連分析留到 close-out、Area Y 的 Y106 不在這張票）。另外有三點需要寫明：

> 以下項目沒有涵蓋，或只做了部分檢查：
> (1) 沒有實際執行任何 git 指令（diff、log、status、ls-files）。變更檔案清單是依 ticket 的紀錄重建，可能漏掉 ticket 沒寫到的檔案，例如 messages JSON 或 tests/setup.ts 是否被改過。這點請 parent 用實際的 diff 補上確認。
> (2) 沒有執行 vitest，也沒有執行 Playwright；所有結論都來自讀程式碼，不是實際驗證，也沒有在 Browser panel 上驗證。
> (3) tests/unit/components/ChallengeList.test.ts 與 HomeContent.test.ts 的新增內容沒有逐行讀完。這兩個檔案只是測試程式碼，不會出現在發佈出去的網站，但我沒有檢查 vi.stubEnv('TZ') 有沒有還原等測試隔離問題，那屬於品質議題，不是安全議題。
> (4) 依賴套件（vue-i18n、vitepress、yaml）沒有做漏洞掃描；也沒有涵蓋 availability、rate limiting 與低嚴重度的 hardening。
> (5) 既有、不是這次 diff 引入的行為，這次沒有列成 candidate，在這裡備註：`difficultyBadge[c.difficulty]` 與 `categoryBadge[c.category]` 用題目宣告的字串查一般物件，`__proto__` 或 `constructor` 這類 key 會拿到 prototype 上的值；不過 Vue 的 normalizeClass 處理後會得到空的 class，推理上沒有影響。另外 ShortLinkShare、withBase(c.url) 與 slugOf 都沒有變更，屬於 T-0077 的審查範圍。
> (6) 跨 ticket 的 chain analysis（例如和 T-0077、T-0080 的組合）留到 epic close-out 再做，這次沒有做。
> (7) Area Y 的 Y106 檢查（challenge.yaml 中任何 scalar 都不得含有 flag）是 T-0077 的範圍，這張 ticket 沒有改到 challenge.yaml，所以沒有檢查。

- 這次審查讀的是 HEAD `ed83a69`。stage 6 修正輪之後的變更（`.github/workflows/quality-gates.yml` 的 `TZ: UTC`、`.vitepress/locales.ts` 的 `LOCALE_LANG`、兩個元件改用它、`.vitepress/theme/index.ts` 的註解、兩份 guide 的文字、測試檔）沒有再做一次完整的安全審查。parent 對這些變更的判斷：新增的只有一個固定的語言標籤對照表（常數）、CI 的一個環境變數與文字，沒有新的資料流，也沒有新的 sink；若要更保險，這部分可在 stage 8 之前請使用者決定是否補一次對修正輪 diff 的審查。
- 沒有在瀏覽器或部署後的網站上驅動頁面；瀏覽器端的結論來自靜態分析，stage 8 才在真實頁面上驗證。
- 跨票的串連分析不在本階段，屬於 epic 收尾（`docs/agents/review.md`）。

零發現只代表受審的 diff，不代表整個專案安全。
