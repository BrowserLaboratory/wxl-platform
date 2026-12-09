# Code review: T-0079 (stage 6)

Review surface: committed layer, base `bba893ea6689267ff38c007065e149c661dcbdc7`, HEAD `ed83a69dc4b7079889308671fa724fd2a4e3ea5e`, branch
`tickets/T-0079/list-strings-static-and-hydrated`, worktree `.claude/worktrees/t0079`. The branch holds three
commits over the base (`a8ee80c` test plan approved, `94555eb` the fix, `ed83a69` acceptance criteria ticked). The
ticket file is the record, not reviewed code.
Reviewers: `harness-reviewer` (Opus 5.5, effort high), read-only, one axis each (Standards, Spec). The reviewers
had Read, Glob and Grep only: no shell, so no `git diff`, no `git log` and no test run. They read the HEAD files
and compared them with the main checkout where they needed the base; none of their findings claims a green or a
red run, and each says so in its scope notes. Findings are verbatim, in Traditional Chinese as returned; they are
not merged or re-ranked across axes. Dispositions are in `code-review-T-0079-disposition.md` and in the ticket's
"Stage 6 review" section.

Counts: Standards 16 findings (2 medium, 14 low; worst issue STD-1, the
date-consistency smoke case that is green on a build not in UTC), Spec 12 findings
(12 low; no finding contradicts a spec row; worst issue F6, the same
UTC-build dependence seen from the spec side). Total 28.

## Standards

### Standards (16 findings: 2 medium, 14 low; worst: STD-1, medium)

Scope notes (verbatim from the reviewer):

> 審查軸：只看 STANDARDS。依據 AGENTS.md、docs/agents/language.md、workflow.md、GLOSSARY.md、docs/adr/*（0007、0008 與本變更相關），以及 smell baseline；規格條目查了 traceability 的 D4、D40、D44–D47、D131、D132、D134、L-§4.4、LH1–LH5。
>
> 缺少的 Git context（要回報給 parent）：我這個執行環境只有 Read／Glob／Grep，沒有 Bash，無法執行 `git log`／`git diff bba893e...ed83a69`，也無法跑 vitest。我是用兩種方式還原變更範圍：讀 worktree（HEAD ed83a69）的檔案，再對照主 checkout /Users/phoenix/dev/browserlab/wxl-platform（.git/refs/heads/main = bba893ea…，和指定的 base 相同，但我沒辦法確認那個工作目錄是乾淨的）。
>
> 實際比對過的檔案：.vitepress/theme/components/ChallengeList.vue、HomeContent.vue、platform/{en,zh-TW}/challenges.md、platform/en/guide/troubleshooting.md（zh-TW 版只讀了 HEAD）、tests/unit/components/ChallengeList.test.ts（重點段落）、HomeContent.test.ts、新檔 tests/site-smoke/list-strings.spec.ts，以及 T-0079 ticket。
>
> 如果 diff 還動到其他檔案（例如 traceability.md、T-0060 ticket、其他測試），那些檔案不在本次覆蓋範圍內；請 parent 提供 `git diff --stat` 讓我確認。
>
> 沒有執行任何測試，所以沒有任何綠燈或紅燈的宣稱。lint 和 prose-audit 已經負責的檢查沒有重複做。

#### STD-1 · medium · confidence high

- Where: `tests/site-smoke/list-strings.spec.ts:44, :48, :140-141`
- Requirement: L33 的日期一致性檢查（test plan 第 21 列：「the build is UTC and the reader UTC+8」）；workflow.md:118-121（驗證宣稱要能重現）
- Summary: smoke 的日期一致性檢查把「build 在 UTC」當成既定事實寫在註解裡，但測試沒有任何前提斷言。build 不在 UTC 時，這個檢查一樣會綠燈，卻什麼都沒擋到。
- Evidence: 註解寫的是「A reader in the zone of the D45 defect (the build is UTC, this reader UTC+8)」以及「The build is UTC and this reader is UTC+8: a zone-dependent date would read another day here.」。可是 ticket 第 295 行 executor 自己記錄：「this machine is in Asia/Taipei, so a build made here without TZ=UTC does not give the plan's "build UTC, reader UTC+8" difference, and the date-identity smoke case cannot go red there」。對照之下，unit 測試有 L-d guard（ChallengeList.test.ts:1437-1438），smoke 這邊沒有相對應的 guard。
- Impact: 開發機或 stage 8 的 build 只要不在 UTC，L33 的日期那一半就是空轉的綠燈。D45 的缺陷退回來，這個檢查也抓不到。註解的說法也會讓之後讀的人以為這裡有把關。
- Suggested fix: 加一個前提斷言，例如從 build 產物或環境確認 build 的 TZ 和 reader 的 timezoneId 不同，或改成依 build 時區動態挑一個相反的 reader 時區；至少把註解改成條件句，並在 CI workflow 明確設定 TZ=UTC。

#### STD-2 · low · confidence high

- Where: `.proj.tickets/0010-primary-locale-layout/T-0079-list-strings-static-and-hydrated.md:256-276, :295`
- Requirement: docs/agents/workflow.md:118-121「every claim in a ticket record that something was verified carries a command that reproduces it, or a path:line pinned to a named commit」
- Summary: ticket record 裡有好幾條「已驗證」或 mutation 檢查的宣稱，沒有附上可重現的指令或釘住的 commit。
- Evidence: 第 295 行寫「It does discriminate when the build runs under `TZ=UTC` (verified)」，沒有指令。第 256、264-266、272、274、276 行的 mutation 檢查（例如「Mutation `isBorrowed = false`: 12 cases red」「Mutation: `timeZone` removed and the build run under `TZ=UTC` turned tests 2 and 4 red」）只描述了怎麼改，沒有給執行指令和所在的 commit。第 276 行也自己承認那個 mutation 不是單獨驗證：「combined with the date mutation, so not an isolated check」。
- Impact: stage 6–8 的人沒辦法重現這些宣稱。row 21／23 牽涉的正是 STD-1 那個可能空轉的檢查。
- Suggested fix: 每一條補上完整指令，例如 `TZ=UTC WXL_SMOKE_PAGES=1 pnpm docs:build && pnpm test:smoke -- tests/site-smoke/list-strings.spec.ts`，再加上 mutation 的 patch 或 commit；row 23 補做單獨的 mutation 檢查。

#### STD-3 · low · confidence high

- Where: `.proj.tickets/0010-primary-locale-layout/T-0079-list-strings-static-and-hydrated.md:303-318`
- Requirement: AGENTS.md hard rule 2；docs/agents/workflow.md:113-116「When the ticket closes — the coverage report table. Now the numbers are real.」
- Summary: coverage report 每一列的「Measured coverage」都寫「not measured (no coverage provider installed)」，沒有任何實際數字。
- Evidence: 例如第 305 行「| 0010-S19 hydration harness (rows 1, 4) | ... | not measured (no coverage provider installed) | ...」，其餘 13 列全部是「not measured」。其他多張 ticket 也有同樣寫法（grep 共 204 處），所以有前例，但文件規則本身沒有提供這個例外。
- Impact: stage 6 沒辦法用數字判斷 ChallengeList.vue／HomeContent.vue 的變更行有沒有被覆蓋，例如 formatDate 的 zh-TW／en-US 兩個分支、LW1 分支。
- Suggested fix: 裝 @vitest/coverage-v8，針對兩個元件跑 `pnpm vitest run --coverage` 後把數字填進表格；或請使用者明確核准這個專案層級的例外，並寫進 workflow.md。

#### STD-4 · low · confidence high

- Where: `.proj.tickets/0010-primary-locale-layout/T-0079-list-strings-static-and-hydrated.md:25-31 vs :217`
- Requirement: workflow stage 4：沒有排序的 ticket 不得改同一個檔案；ticket record 的內部一致性
- Summary: ticket 前後對 T-0080 的相依關係說法互相矛盾。
- Evidence: Context 第 25 行寫「This ticket and T-0080 are not ordered (both are blocked only by T-0077), so they must not change the same file」。Comments 第 217 行卻寫「This ticket must land before the next `v*` tag (T-0080 depends on it).」
- Impact: 如果 T-0080 真的依賴 T-0079，stage 4 的 blocked_by 和「不得共用檔案」的前提就要重新檢查；如果沒有依賴，第 217 行就是錯誤紀錄，會誤導 release 的排序。
- Suggested fix: 確認 T-0080 的 blocked_by。只是 release 順序的考量的話，第 217 行改成「T-0080 與本票都要在下一個 v* tag 前落地」；真有依賴的話，回報使用者調整 breakdown。

#### STD-5 · low · confidence high

- Where: `.proj.tickets/0010-primary-locale-layout/T-0079-list-strings-static-and-hydrated.md:100 vs :215`
- Requirement: workflow.md:118-121（紀錄要釘住具名 commit）
- Summary: test plan 的起草基準 commit 前後寫得不一樣。
- Evidence: 第 100 行寫「Drafted against `origin/main` at `0d277fa` (T-0077 landed, #95)」，第 215 行寫「Test plan (stage 5) drafted against `bba893e`」。第 222 行又提到 HEAD `a8ee80c`「which carries `0d277fa`'s component code」。
- Impact: 審查者無法確定 flipped-test list 的行號（:132、152、392…）是對哪一個 commit 而言。我把 main checkout（refs/heads/main = bba893e）當成 base 來看，行號是吻合的。
- Suggested fix: 統一成一個基準 commit；如果 0d277fa 和 bba893e 在這些檔案上相同，就註明這一點。

#### STD-6 · low · confidence medium

- Where: `.vitepress/theme/components/ChallengeList.vue:255; .vitepress/theme/components/HomeContent.vue:72`
- Requirement: D45（「the page locale's language tag (`en` → `en-US`, `zh-TW` → `zh-TW`, the `lang` of D8's locale table)」）；D4／D132 的精神：以 Record<Locale,…> 表格讓新語系無法通過型別檢查
- Summary: formatDate 的語系對 language tag 對照是寫死的單一比較，沒有從 D8 的語系表（locales-config.ts 的 LOCALE_CONTENT[code].lang）取得，兩個元件各寫了一份。
- Evidence: `new Date(d).toLocaleDateString(pageLocale.value === 'zh-TW' ? 'zh-TW' : 'en-US', { ..., timeZone: 'UTC' })`。依 D132，單一語系的比較不算 enumeration，所以 PAT1 不會擋；但 D45 明文說 tag 是「the `lang` of D8's locale table」。
- Impact: 之後加入第三個語系（ADR-0008 和路線圖都預期會有 ja）時，ja 頁面的日期會默默以 en-US 格式顯示，型別檢查和現有測試都抓不到。測試（ChallengeList.test.ts:1407、HomeContent.test.ts:351）也是照抄同一個 ternary。
- Suggested fix: 在 client 可以 import 的模組放一份 `Record<Locale, string>` 的 tag 表（或從 locales-config 匯出 lang 對照），讓兩個元件共用；若 locales-config 不能進 client bundle，就在 theme/i18n 建一份 `satisfies Record<Locale, string>` 的表。

#### STD-7 · low · confidence low

- Where: `platform/zh-TW/challenges.md:2; .vitepress/theme/components/ChallengeList.vue:266`
- Requirement: GLOSSARY.md:71（challenge 的 _Avoid_：「挑戰——待改的介面字串，不是可接受的別名」）；traceability LH3「D44 adds no 挑戰」
- Summary: 這次改動讓繁中清單頁的 h1 實際顯示「挑戰」。之前 h1 是寫死的英文 `Challenges`，「挑戰」只出現在 document title。GLOSSARY 標記要淘汰的用語因此多了一個顯眼的位置。
- Evidence: base 的 h1 是 `<h1 ...>Challenges</h1>`（main checkout ChallengeList.vue:255），HEAD 改成 `<h1 v-if="heading" ...>{{ heading }}</h1>`，heading 來自 frontmatter `title: 挑戰`。D44 和 LH3 以「沒有新增介面字串」為由認定不違反，L-O3／B88 把這件事列為未決問題。
- Impact: 學習者看到的主標題正是詞彙表要淘汰的字。字串本身沒有新增，但能見度提高了。spec 已經知情並核准，所以只是記錄。
- Suggested fix: 不需要在本票修改；建議在 B88／L-O3 的未決問題裡註明「清單 h1 自 T-0079 起顯示 frontmatter title 挑戰」，讓之後改用語的 ticket 知道要一起改 challenges.md 的 title。

#### STD-8 · low · confidence medium

- Where: `tests/site-smoke/list-strings.spec.ts:91-92, :189`
- Requirement: L24／D44（subtitle 缺少、空字串或不是字串時不渲染元素，屬於有效輸入）；test plan L-f（「the same suite passes in a range whose P = en」）
- Summary: smoke 把 frontmatter 的 `title`／`subtitle` 必須是字串當成硬性前提；但元件的規格把缺少 subtitle 定義成合法狀態。
- Evidence: `expect(fm.subtitle, 'challenges.md frontmatter subtitle').toEqual(expect.any(String))`，對照 ChallengeList.vue:50-52 的 `nonEmptyString(frontmatter.value?.subtitle)`（缺少時不渲染）。
- Impact: 老師在自己的靶場刪掉 subtitle（L24 允許），`pnpm test:smoke` 就會失敗，和 L-f「不是 upstream-only」的定位有落差。這比較像需求面的問題，標準面只是附帶記錄。
- Suggested fix: subtitle 缺少時，改為斷言 `header p` 不存在，而不是讓前提失敗；或把這兩個前提明確標成 upstream-only。

#### STD-9 · low · confidence low

- Where: `tests/unit/components/ChallengeList.test.ts:1166-1168; tests/unit/components/HomeContent.test.ts:216-218; tests/site-smoke/list-strings.spec.ts:27`
- Requirement: D132（「a union of code literals」算 locale enumeration）；D4 的範圍是 `.vitepress/` 和 `platform/shared/`
- Summary: 新增的測試寫了兩語系的 enumeration（`type Lang = 'en' | 'zh-TW'`、`otherOf = l === 'en' ? 'zh-TW' : 'en'`），smoke 的 `otherOf` 則用 `LOCALES.find(code => code !== locale)!`，預設只有兩個語系。
- Evidence: `type Lang = 'en' | 'zh-TW'`、`const otherOf = (l: Lang): Lang => (l === 'en' ? 'zh-TW' : 'en')`；`const otherOf = (locale: Locale): Locale => LOCALES.find((code) => code !== locale)!`
- Impact: D4 只管 `.vitepress/` 和 `platform/shared/`，tests 不在範圍內，所以不一定算違規。但加入 ja 之後，smoke 的「不含另一張表的值」只會比對第一個非本語系的表，而且不會報錯。
- Suggested fix: smoke 改成對 `LOCALES.filter(c => c !== locale)` 的每一張表都斷言不包含；unit 測試若要保留兩語系 fixture，就加註說明是刻意的。

#### SMELL-1 · medium · confidence medium

- Where: `.vitepress/theme/components/ChallengeList.vue:24, 42-43, 62-66, 253-256; .vitepress/theme/components/HomeContent.vue:17, 21, 34-38, 70-73`
- Requirement: Smell baseline：Duplicated Code／Shotgun Surgery（判斷性項目）
- Summary: pageLocale 的計算、`tp`、formatDate 和 LW1 警告，在兩個元件裡幾乎逐字重複；註解也說 merged nav 有自己的 `tp`。
- Evidence: 兩個元件都有 `console.warn(\`<C>: the "lists" prop is missing on ${page.value.relativePath}; pass :lists="data" from ../shared/challenges.data.ts ...\`)`，以及同一行 `toLocaleDateString(pageLocale.value === 'zh-TW' ? 'zh-TW' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })`。`tp` 的簽名也不一致：ChallengeList 接受 named，HomeContent 不接受。
- Impact: 之後改日期格式、改 LW1 文字或加語系，都要同步改多處；漏改一處就會出現 L-§4.4 要避免的「兩個表面說不同的話」。
- Suggested fix: 抽出一個 composable（例如 `usePageLocaleStrings()`，回傳 pageLocale、tp、formatDate），再加一個 `warnMissingLists(componentName)` helper。

#### SMELL-2 · low · confidence high

- Where: `tests/unit/components/ChallengeList.test.ts:1166-1247, 1402-1404, 1575-1576; tests/unit/components/HomeContent.test.ts:110, 182-183, 216-282, 346-348, 502-503`
- Requirement: Smell baseline：Duplicated Code（判斷性項目）
- Summary: 兩個測試檔逐字複製了 TWO_LISTS、COMBOS、tables、otherOf、runtimeI18n、ZONES／utcDay、LW1、mountAlone 和 ssrContainer；HomeContent.test.ts 自己就有三個相同的 createI18n factory（runtime、runtime、runtimeI18n）。
- Evidence: 兩檔都有 `function TWO_LISTS(P: Lang, deltaInBoth = false): ChallengeLists { ... declarations: new Map<string, any>([['alpha', { ok: true, value: { number: 10, ... date: '2026-04-02' } }], ...` 和 `const LW1 = (component: string, path = 'challenges.md') => ...`。
- Impact: fixture 或 LW1 文字只要改一邊，另一邊的測試就會默默和規格脫節；LW1 文字在 spec、兩個元件、兩個測試檔總共有五份。
- Suggested fix: 把共用 fixture 和 helper 移到 `tests/__helpers__/`（例如 `listFixtures.ts`），兩個測試檔都 import 它。

#### SMELL-3 · low · confidence medium

- Where: `tests/site-smoke/list-strings.spec.ts:24-25, 57-61`
- Requirement: Smell baseline：Duplicated Code（判斷性項目）
- Summary: `messages()` 和 `hydrated()` 照抄 missing-translation.spec.ts 的同名邏輯，而且註解自己就寫「As `missing-translation.spec.ts` waits」。
- Evidence: `async function hydrated(page: Page) { await page.waitForFunction(() => Boolean((document.querySelector('#app') as { __vue_app__?: unknown } | null)?.__vue_app__)) ...`，和 missing-translation.spec.ts:356-357 相同。
- Impact: hydration 判定的方式改了，就要改好幾個 spec。受限於不得碰 T-0080 檔案的規則，不能改 site-smoke.spec.ts，但可以新增共用 helper 模組。
- Suggested fix: 新增 `tests/site-smoke/hydration.ts` 之類的 helper（新檔，不觸及 T-0080 的檔案），再讓兩個 spec 共用。

#### SMELL-4 · low · confidence high

- Where: `tests/unit/components/ChallengeList.test.ts:995-1000`
- Requirement: Smell baseline（判斷性項目）；test plan L-b（selector 不依賴受測文字）
- Summary: `toGrid` 仍然用 title 文字（兩張表的 view_mode_grid）找按鈕，沒有改用這張票新增的 `data-view-mode="grid"` hook；同一檔其他五處已經改成 hook。
- Evidence: `const titles = [en.challenge_list.view_mode_grid, zhTW.challenge_list.view_mode_grid]; await wrapper.findAll('button').find((b) => titles.includes(b.attributes('title') ?? ''))!.trigger('click')`
- Impact: selector 依賴受測字串，和 L-b 的目的相反；第三個語系或字串改寫時會在無關的地方失敗。plan 允許保留這種寫法（「The two-title lookup may stay」），所以只是不一致。
- Suggested fix: 改成 `await wrapper.get('[data-view-mode="grid"]').trigger('click')`。

#### SMELL-5 · low · confidence high

- Where: `tests/unit/components/ChallengeList.test.ts:1333-1346`
- Requirement: Smell baseline：Mysterious Name／可讀性（判斷性項目）
- Summary: 描述 hydration 案例的註解掛在 `afterEach` 上面，而這個 `afterEach` 宣告在 describe 中間、夾在 `it` 之間，讀起來像是註解在說明 afterEach。
- Evidence: `// T-0060's own case on a zh-TW page (built with runtime en, read with runtime zh-TW), and the same\n  // pair on an English page, where the hydrate runtime is the other locale (L-c).\n  afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = '' })\n\n  it('hydrates without changing CS3–CS9 ...'`
- Impact: 可讀性下降；afterEach 實際上作用於整個 describe 的所有案例，放在中間容易被誤會成只管後面那一個。
- Suggested fix: 把 afterEach 移到 beforeEach 旁邊，註解移到 hydration 的 `it` 上方。

#### SMELL-6 · low · confidence medium

- Where: `tests/unit/components/ChallengeList.test.ts:1205-1221`
- Requirement: Smell baseline（判斷性項目）：測試資源未釋放
- Summary: `ssrAndHydrate` mount 完的 app 從來沒有 unmount，afterEach 只清了 `document.body.innerHTML`。
- Evidence: `make(hydrateRuntime).mount(container)` 之後沒有保留 app，也沒有呼叫 `app.unmount()`。
- Impact: 每個 COMBOS 案例都留下一個活著的 app（有 debounce watcher 和 onMounted 的 progress 讀取），可能在後續案例觸發 console.warn 或計時器，讓精確計數 warn 的案例在不同執行順序下變得不穩。
- Suggested fix: 回傳 app，在 afterEach 裡 `app.unmount()`。

#### SMELL-7 · low · confidence medium

- Where: `.vitepress/theme/components/ChallengeList.vue:32-34`
- Requirement: Smell baseline（判斷性項目）：註解用語會隨時間失效
- Summary: 程式碼註解用了「before this change」，merge 之後讀者無從知道「this change」指哪一次。
- Evidence: `Measured on a real build before this change, the zh-TW list page shipped placeholder="Search challenges, descriptions, tags…" and never corrected it (T-0060).`
- Impact: 註解的時間參照會失效，不過有 T-0060 可以追溯，影響很小。
- Suggested fix: 改成「Measured on a real build before T-0079」或「Before T-0079 ...」。

## Spec

### Spec (12 findings: 12 low; worst: F1, low)

Scope notes (verbatim from the reviewer):

> 審查軸：SPEC。工作目錄：/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0079（HEAD ed83a69）。
>
> 限制（需要回報給 parent）：這個 session 只有 Read、Glob、Grep，沒有 Bash，所以沒辦法執行 `git log`／`git diff bba893e...ed83a69`，也沒辦法跑 vitest。我沒有捏造任何 Git 結果。
>
> 我能確認的範圍：
> - 從 .git/worktrees/t0079/logs/HEAD 確認有三個 commit：a8ee80c（測試計畫核准）、94555eb（修正本體）、ed83a69（stage 6 勾選）。
> - 實際閱讀了 HEAD 的檔案：兩個元件、list-strings.spec.ts、兩個單元測試檔的新段落、兩個 challenges.md、兩種語言的 troubleshooting.md 與 guide/index.md、GLOSSARY、README、AGENTS.md，以及 traceability 的 L23–L33、L44–L46、LW1、L-§4.4、D40、D44–D47、D54、D55、D131、T6、Area L、LH1–LH5、B84、B89、B90。
>
> 檔案所有權限制（不得改 tests/site-smoke/site-smoke.spec.ts、GLOSSARY.md、platform/zh-TW/guide/notes.md）：沒辦法用 diff 證明。間接證據是 Glob 依修改時間排序的結果：site-smoke.spec.ts、GLOSSARY.md、zh-TW/guide/notes.md 都排在較舊的位置；最新的是 list-strings.spec.ts、ChallengeList／HomeContent.vue 與測試檔、兩個 challenges.md、兩個 troubleshooting.md，和票上記錄的變更檔案一致。這只是旁證，parent 要用 `git diff --name-only` 正式確認。
>
> 已逐列比對、沒發現不符的項目：
> - L23–L28、L30–L32、L45：tp、frontmatter、UTC 日期、LW1 在 setup 裡只發一次、optional prop。
> - L33、L46：smoke 測試涵蓋兩個清單頁、兩個首頁、JS 停用與 hydration 後、meta description。
> - CS12／CH2：字面值保持不變。
> - T-0060 第一條：原因已記在 Comments。
> - D55／D134：T-0060 檔案已記錄被取代，status 仍是 pending，等 merge 後再改。
>
> 尚未完成、不屬於 stage 6 的項目：VL1–VL9（stage 8）、T-0060 改成 done（merge 之後）、LH5（close-out／B89，見 F4）。
>
> 所有 finding 都是 low，沒有發現和 spec 直接牴觸的高或中嚴重度實作錯誤。

#### F1 · low · confidence 中

- Where: `.vitepress/theme/components/ChallengeList.vue:255；.vitepress/theme/components/HomeContent.vue:72`
- Requirement: D45：日期用「頁面語系的語言標籤（D8 語系表的 `lang`）」＋ `timeZone: 'UTC'`；L26
- Summary: 日期的語言標籤在兩個元件裡各寫死成二選一的三元式 `pageLocale.value === 'zh-TW' ? 'zh-TW' : 'en-US'`，沒有從 D8 的語系表（`.vitepress/locales-config.ts` 的 `lang`）取值。
- Evidence: `locales-config.ts:25` 的 `lang: 'en-US'`、`:43` 的 `lang: 'zh-TW'` 才是 D45 指名的來源；兩個元件各自複製一份比較式。以現有兩個語系來看，輸出和 D45 列舉的對應相同，所以目前的行為正確。
- Impact: 現有的 en／zh-TW 不受影響。之後加入第三個語系（章程提到的 ja）時，日期會悄悄變成 `en-US` 格式，而且兩個檔案要同步修改；這也和 D40 那種「新增語系不必改元件」的方向不一致。
- Suggested fix: 從單一來源取標籤，例如 VitePress `useData().lang`，或從語系表匯出的 `langOf(locale)`，讓兩個元件共用同一個 helper。

#### F2 · low · confidence 中

- Where: `.vitepress/theme/components/ChallengeList.vue:54-58；.vitepress/theme/components/HomeContent.vue:26-30`
- Requirement: D40／L45：舊的 `:challenges="data"` 只會「渲染空清單並發出 LW1」；紅隊面向（spec 沒有預期的行為）
- Summary: 元件只宣告 `lists` prop，也沒有設定 `inheritAttrs: false`。頁面若仍傳舊的 `challenges`，它會變成 fallthrough attribute 掛到根元素上。在 client 端直接 mount（例如 SPA 導覽進來）時，Vue 的 runtime-dom 會 setAttribute，DOM 上就會出現 `challenges="[object Object],…"`。SSR 會略過非字串的 attr 值，所以靜態 HTML 不會有。
- Evidence: ChallengeList 的根是 `<div class="max-w-screen-xl …">`，HomeContent 的根是 `<div class="home-content-wrapper …">`，兩者都沒有 `defineOptions({ inheritAttrs: false })`。單元測試只斷言空清單和 warn 次數，沒有檢查根元素的屬性。這一點是依 Vue attr fallthrough 的規則推論，沒有實際執行確認。
- Impact: 影響很小：舊用法本來就是錯誤路徑，但 DOM 會多出無意義的屬性，spec 也沒有描述這個後果。
- Suggested fix: 兩個元件加上 `defineOptions({ inheritAttrs: false })`，或在 LW1 的測試裡補一條「根元素沒有 challenges 屬性」的斷言；也可以向使用者確認這是可以接受的副作用。

#### F3 · low · confidence 中

- Where: `README.md:256；README.en.md:265；traceability.md:1699（LH5）、:2010（B89）`
- Requirement: D44（h1／副標改由清單頁 frontmatter 的 `title`／`subtitle` 提供）× B84 手動搬家步驟、B89／LH5 release note input
- Summary: 清單頁的 h1 和副標原本是元件裡的字面值，現在完全由 `challenges.md` 的 frontmatter 決定，缺值就不渲染。可是 README 的「搬到語系資料夾」步驟 4 只要求改 import 與 `:lists`，LH5／B89 的 release note input 也只講 prop 改名，都沒有提到要加 `subtitle`，也沒有提到少了 `title` 就沒有 h1。
- Evidence: README.md:256、README.en.md:265 的步驟 4 只有 import 與 `:lists="data"`；traceability LH5（1699 行）與 B89（2010 行）都沒有提到 `subtitle`。元件在 ChallengeList.vue:51-52、266-267 只在值是非空字串時才渲染。
- Impact: 自己改過 `challenges.md`、或手動搬家的靶場，升級後清單頁可能少了副標（甚至 h1），而且不會有任何警告。這是 spec 層面的缺口，不是實作錯誤。
- Suggested fix: 請使用者決定要不要在 B84 步驟 4、或 B89／LH5 的 release note input 補一句：清單頁需要 frontmatter 的 `title` 與 `subtitle`（不要用 `description`）。

#### F4 · low · confidence 高

- Where: `.proj.specs/0010-primary-locale-layout/traceability.md:1699（LH5）`
- Requirement: L44／AC-26：stage 6 要在 epic diff 上確認 LH1–LH5
- Summary: LH5 目前在 epic diff 上沒有對應的段落可以確認：它是 release note input，要等 close-out 的 retrospective（B89）才會收錄，而 `.proj.specs/0010-primary-locale-layout/` 底下還沒有 retrospective.md。所以這次 stage 6 只能確認 LH1–LH4，LH5 仍然待辦。
- Evidence: Glob `.proj.specs/0010-primary-locale-layout/*` 只有 spec.en.md、spec.zh-TW.md、tickets.md、traceability.md；所有 CHANGELOG*.md 都找不到 `:lists=` 或 `challenges="data"`。
- Impact: 沒有段落是錯的，但 L44 的 AC 不能整條打勾，要把 LH5 明確轉到 close-out（B89）去追。
- Suggested fix: 在票的 Comments 記錄：LH5 在 stage 6 判定為 deferred 到 close-out／B89，並列入 epic close-out 的檢查清單。

#### F5 · low · confidence 高

- Where: `tests/unit/components/ChallengeList.test.ts:1278,1291,1297,1344`
- Requirement: L23 驗收方式：「rendered titles are exactly `lists[pageLocale]`'s, in order」
- Summary: 測試比對的是 `byNumber(lists[page])`（依 number 排序），不是 `lists[pageLocale]` 原本的順序。因為元件預設依 ID／number 升冪排序，spec 的字面要求在不改排序行為的前提下做不到。executor 已經在 Comments 記錄這個差異（Row 2）。
- Evidence: 1278 行 `const byNumber = …sort((a, b) => (a.number ?? 0) - (b.number ?? 0))`；ChallengeList.vue:197-204 預設 sortField 是 `'id'`，依 `number` 排序。
- Impact: 實作沒有錯；差異在 spec 用語和實際行為之間。spec 不修正的話，之後的審查可能又會把它當成缺陷提出來。
- Suggested fix: 請使用者決定要不要在 traceability L23 補註「依畫面預設排序（ID 升冪）」，或在 disposition 正式接受這個解讀。

#### F6 · low · confidence 高

- Where: `tests/site-smoke/list-strings.spec.ts:44-55,139-142`
- Requirement: L33：同一列的日期在兩種狀態下相同（D45 的前提是「build 在 UTC、讀者在 UTC+8」）
- Summary: 日期一致性的 smoke case 只有在 build 用 UTC 跑的時候才分辨得出缺陷；在 Asia/Taipei 的機器上 build，它就分辨不出來（executor 在 Row 21 已經註明）。spec 本身沒有斷言 build 的時區，CI 是靠 ubuntu runner 預設 UTC 才成立。
- Evidence: quality-gates.yml 只在 239 行設了 `WXL_SMOKE_PAGES: '1'`，沒有明確設 `TZ`；runner 是 ubuntu-24.04（預設 UTC）。測試裡的讀者固定為 `timezoneId: 'Asia/Taipei'`。
- Impact: 在本機 build 跑 smoke 時，D45 退化的話這個 case 仍然會是綠的，判斷能力取決於環境的隱含條件。
- Suggested fix: 在 CI 的 site-smoke build step 明確設 `TZ: UTC`，或在 stage 8 的 fixture 說明裡寫明；也可以讓讀者的時區依 build 時區挑一個不同的值。

#### F7 · low · confidence 中

- Where: `.vitepress/theme/index.ts:246`
- Requirement: Overridden contracts › Area L 的 prop 列（`lists` prop、LW1）；L-a（prop 改成 optional）
- Summary: 註解說「ChallengeList requires a `lists: ChallengeLists` prop (D40)」，但這張票依 L-a 把 prop 宣告成 optional（`lists?: ChallengeLists`），缺值時由元件自己發出 LW1。這句註解的「requires」和型別宣告不一致。
- Evidence: ChallengeList.vue:54-58、HomeContent.vue:26-30 都是 `lists?: ChallengeLists`；index.ts:246 仍寫「requires」。
- Impact: 只是註解不精確。語意上頁面仍然應該傳這個 prop，所以影響很小。
- Suggested fix: 改成「每一頁都應傳入 `lists`；缺少時渲染空清單並發出 LW1（D40、L45）」。

#### F8 · low · confidence 中

- Where: `.vitepress/theme/components/ChallengeList.vue:265-268`
- Requirement: L24／D44：值是空、缺少或非字串時「不渲染元素」
- Summary: h1 和 `header p` 都有依條件省略，但外層的 `<header class="mb-8">` 永遠會渲染。兩個值都缺的時候，畫面上會留一個空的 header 和它的下邊距。
- Evidence: 266-267 行有 `v-if`，265 行的 `<header>` 沒有。
- Impact: L24 只要求 h1 和 p 這兩個元素，所以不算違反；只是版面上多一段空白，屬於邊界情況。
- Suggested fix: 改成 `<header v-if="heading || subtitle" …>`，或確認這樣保留是刻意的。

#### F9 · low · confidence 中

- Where: `tests/site-smoke/list-strings.spec.ts:27；tests/unit/components/ChallengeList.test.ts:1168；HomeContent.test.ts 同樣的 otherOf`
- Requirement: L-§4.4：測試要斷言「另一張表的值不存在」（AC-22「never the other's」）
- Summary: `otherOf` 用 `LOCALES.find(code !== locale)`（smoke），或寫死的二元對調（unit），只會檢查一個「其他」語系。語系清單有三個以上時，「不含其他語系的值」只驗到第一個。
- Evidence: list-strings.spec.ts:27 是 `LOCALES.find((code) => code !== locale)!`。
- Impact: 以現有兩個語系來看完全正確；新增語系後這項檢查的涵蓋範圍會悄悄縮小。
- Suggested fix: 改成對 `LOCALES.filter(c => c !== locale)` 的每一個語系都做 not-contain 斷言。

#### F10 · low · confidence 中

- Where: `platform/en/guide/index.md:32；platform/zh-TW/guide/index.md:32`
- Requirement: D46／D43：徽章印出「宣告裡寫的值，照原樣」（difficulty 可以是任何字串）；LH2 的精神（文件要描述這個 area 提供的行為）
- Summary: 步驟 3 說難度徽章印的是題目宣告裡的值，「in lowercase, in English／中英文介面底下都是英文小寫」。照 D43／D46，徽章是原樣印出宣告值，「小寫、英文」只對上游自己的宣告成立；靶場的宣告寫別的值，就會印出別的樣子。
- Evidence: D43：`difficulty` any string as written；D46：prints the declared value as written。步驟 3 不在 LH2 指名的範圍內（LH2 只點名步驟 1），這一句應該是 T-0077 改成「題目宣告」時留下的。
- Impact: 上游讀者看到的描述是對的；對老師的靶場可能不成立。影響很小。
- Suggested fix: 改成「印出題目宣告裡照原樣寫的值（上游的題目都是英文小寫）」，兩種語言同步修改。

#### F11 · low · confidence 中

- Where: `.proj.tickets/0010-primary-locale-layout/T-0079-list-strings-static-and-hydrated.md:276（Row 23）；tests/site-smoke/list-strings.spec.ts:185-204`
- Requirement: Hard rule 2／L46：每一列都要有能變紅的證據
- Summary: L46 這一列的 mutation check（把 `subtitle` 改名成 `description`）是和日期的 mutation 合併執行的，所以沒有單獨證明 L46 的 case 能抓到「副標寫進 meta description」這種退化。
- Evidence: Row 23 的紀錄：「Mutation: subtitle renamed to description is red, but combined with the date mutation, so not an isolated check」。
- Impact: 覆蓋證據比較弱；從斷言內容來看，這個 case 應該抓得到，但沒有獨立的紅燈紀錄。
- Suggested fix: 單獨重跑一次只改 frontmatter 的 mutation（不動日期），把結果補進 Comments。

#### F12 · low · confidence 高

- Where: `LH1：platform/en/guide/troubleshooting.md:212-218、platform/zh-TW/guide/troubleshooting.md:212-218；LH2：同兩檔 :224-226、platform/{en,zh-TW}/guide/index.md:30；LH3：GLOSSARY.md:437、:71；LH4：AGENTS.md:120、README.md:78/264、README.en.md:78/273`
- Requirement: L44／AC-26：LH1–LH4 在 epic diff 上成立，有兩種語言的段落兩種語言都要成立
- Summary: 確認結果：LH1–LH4 沒有發現錯誤或缺漏的段落。LH1：兩種語言的清單標題列都已刪除，難度徽章列寫的是「題目宣告裡寫的值」／「the value written in the challenge declaration」（英文用的是詞彙表的詞，沒有寫 `challenge.yaml` 檔名，可以接受）。LH2：表格後的段落和 index.md 步驟 1 兩種語言都寫成「每一道有主語系版本的題目都會列出；沒有版本的題目帶語系標記、維持主語系的語言」；`frontmatter 的原始字串` 在 platform 底下已經找不到；主語系條目沒有 `_新造詞_` 那一行（B90 成立）。LH3：語系標記條目加上了「只出現在主語系以外語系的清單上」，題目條目的 _Avoid_ 挑戰那一行沒有動。LH4：AGENTS.md 和兩份 README 都有 `WXL_SMOKE_PAGES=1` 那句，`smoke-fixtures/` 也在搬家／語系資料夾那一節寫成保留名稱。LH5 見 F4。
- Evidence: 上列各行原文；`git grep "Choose a challenge to begin"` 的等價搜尋（Grep platform）只剩 platform/en/challenges.md:3。
- Impact: 無（確認紀錄）。
- Suggested fix: 無。
