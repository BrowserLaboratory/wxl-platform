# T-0092 第 6 階段 code review

審查原文，只縮短了本機路徑，並把標題各降一級。審查範圍：base `3af3ba5`、HEAD `b589af3`。處置在 [T-0092](../../.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md) 的 Comments。

## T-0092 第 6 階段 code review：Standards 軸（唯讀）

範圍：`tickets/T-0092/first-ci-run-of-a-range`，base／merge-base `3af3ba5`，HEAD `b589af3`，只看已 commit 的變更（8 個檔）。我讀了 `<scratchpad>/review.diff`，也讀了 checkout 裡的周邊檔案。這次沒有 Bash 與 git，所以沒辦法 `git show` 或 `git log`：base 的行號是從 diff hunk 標頭推算出來的，commit message 也沒有檢查。

### 規則違反與紀錄準確度

**ST-1｜中｜信心高：M4 打了勾，但 `tests/` 以外有新增程式**
- 位置：`.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md:61`（`- [x] M4`）、`:177`（test plan 第 4 列）、`:240`（M-5）、`:275`（coverage 列「變更範圍 … M4 | —」）。
- 依據：票的 M4 是「no file outside `tests/` changes」。M-5 自己把它解讀成「`tests/` 以外沒有程式或產品檔案變更」。第 4 列的預期是「`tests/` 以外只有這張票與第 6、7 階段的紀錄」。stage 6 的進入條件是「每個已達成的 AC 才打勾」（`docs/agents/workflow.md:132-133`）。
- 證據：diff 在 `tests/` 以外新增了 `docs/reviews/T-0092/checks.py`（95 行 Python）和 `docs/reviews/T-0092/probe.ts`（36 行 TS）。這兩個是程式，不是票檔，也不是第 6、7 階段的紀錄。
- 影響：連依 M-5 放寬後的讀法，M4 也不成立；coverage 表卻寫「Uncovered —」。審查者和使用者看到的是「已滿足」。

**ST-2｜中｜信心高：「重現指令都是 checks.py」說太滿**
- 位置：票 `:245`、`:249`、`:256`、`:259`。
- 依據：`workflow.md:118-121`，每一條「已驗證」的主張都要附可重現的指令，或釘在具名 commit 的 `path:line`。
- 證據：
  - `checks.py` 只做兩件事：外漏變異（`mutations()`，只跑 `FILES[:2]`）與計時器探針（`timers()`）。
  - U-3 的紅與綠（把常數設回 `/my-range` → `expected true to be false`）不在 `checks.py` 裡。它不改 `madeUpBase.ts`，也不跑 `ShortLinkShare.test.ts` 的那個案例。
  - U-4 的 stderr 計數（「7 種 … 各 232 則」「0 則」）只給了 `npx vitest run --reporter=default`，沒有說怎麼數。
  - 根目錄全套的 `156 passed`、`7933 passed | 1 skipped` 沒有指令，也沒有指出是哪個 commit（只寫「這個分支」）。
- 影響：U-3 列和全套結果無法照紀錄重現。

**ST-3｜中｜信心中：調查段的證據用的探針，和 commit 進去的探針不是同一版**
- 位置：票 `:126-136`、`:142-168`（`<details>`），以及 `docs/reviews/T-0092/probe.ts`、`checks.py:282-300`。
- 依據：`workflow.md:118`（指令要能重現）。
- 證據：
  - `<details>` 裡是 `leaks.ts`／`align.ts` 兩支，用 `LEAK_OUT`，紀錄格式是 `${size}\t${name}`（沒有檔名），X 是固定的 `95/110/125`。
  - commit 進去的 `probe.ts` 合成一支，用 `PROBE_OUT`，格式是 `leak\t…\t檔名\t…`，用有沒有 `X` 切換模式。
  - `checks.py` 的 X 從 125 起自動調整，每個 job 最多 5 次，遇到第一次紅就停。
  - 所以 `:131-135` 那張「9 次、4 紅 5 不紅」的表，`checks.py` 跑不出來。`<details>` 對 vitest 設定也只有一行註解。
- 影響：C-02 重現表沒有可重跑的指令；同一個探針有兩份，而且已經不一樣了（另見 SM-2）。

**ST-4｜低｜信心中高：後段的 `path:line` 沒有釘 commit，在 HEAD 上已對不到**
- 位置：票 `:228`（U-2 的 `ChallengeList.test.ts:313`、`:335`、`:344`、`:364`）、`:238`（M-3 的 `:201`、`:458`）。
- 依據：`workflow.md:118-121`。
- 證據：這些是 `3af3ba5` 的行號。這兩段本身沒有寫出 commit；`3af3ba5` 是在前面調查段（`:103`）提的。HEAD 上對應的行是 318／340／349／369 與 206／463（前面多了 1 行 import 和 4 行 enableAutoUnmount 區塊，共 +5）。另外，票本文寫「Line numbers below are those of `340ca8c`」（`:14`），Comments 卻用 `3af3ba5`，一個檔裡有兩個行號基準。
- 影響：讀者照著 HEAD 找，會找到錯的行。

**ST-5｜低｜信心中高：`copiedFrom` 的行號差一行**
- 位置：票 `:123`（「`copiedFrom`，`:322-330`」）。
- 證據：hunk `@@ -310,7 +315,7 @@` 表示位移是 +5。HEAD 上的 `copiedFrom` 是 `ChallengeList.test.ts:326-334`，換回 base 是 `:321-329`。`:322-330` 從函式內第一行開始，結束在函式後的空行。
- 影響：小。照字面驗證會對不上。

**ST-6｜中｜信心中：M2 的紀錄自相矛盾**
- 位置：票 `:112`（「M2：另外兩個檔讀過，不會以同樣方式失敗，不改」）、`:228`（U-2 改了 `ChallengeList.test.ts`）、`:59`（`[x] M2`）、`:272`（coverage 把 `ChallengeList` 的複製鈕對到 M2）。
- 依據：M2 原文是「changed only if they can fail in the same way」；stage 6 的 AC 勾選規則同 ST-1。
- 證據：U-2 自己寫「它不會紅」，但還是改了。這是使用者核准的偏離，可是紀錄沒有說明它和 M2 字面的關係；「不改」那個小標題也沒有更新。
- 影響：M2 打勾的根據和實際的 diff 不一致。決定本身由使用者做，但紀錄應該寫出這是對 M2 的例外。

**ST-7｜低｜信心中：`madeUpBase.ts` 的「checks this」說得比測試強**
- 位置：`tests/__helpers__/madeUpBase.ts:3-5`、`tests/unit/components/ShortLinkShare.test.ts:132-135`、票 `:229`、`:273`。
- 證據：註解說 `+` 不在 repository 名稱的文法，也不在 origin 文法裡，並說「`ShortLinkShare.test.ts` checks this」。新測試只斷言 `matchesOriginGrammar('https://a.example/made+up')` 是 false，以及這個靶場目前的 `SITE_ORIGIN` 不含這個常數。`REPO_NAME_RE`（`scripts/fork-init.ts:153`）沒有被鎖住。U-3 自己點名的前提是 `:153` 和 `:165` 兩個文法，coverage 卻寫「—」。
- 影響：以後 `REPO_NAME_RE` 若放寬，上游的這個測試不會紅。只有真的建出名稱含 `+` 的靶場時，第二個斷言才會紅。

**ST-8｜低｜信心高：`probe.ts` 的註解與程式不符**
- 位置：`docs/reviews/T-0092/probe.ts:2`（「in ALIGN mode」）與 `:31`（`if (process.env.X === undefined)`）。
- 證據：沒有 `ALIGN` 這個模式或變數，模式是看有沒有設 `X`。
- 影響：照註解設 `ALIGN` 不會有任何作用。

**ST-9｜低｜信心中：票本文和舊的 Comment 已經過時**
- 位置：
  - 票 `:76-79`：`## Test plan` 還寫「To be written at stage 5」。
  - `:35`：Context 還寫「**Inferred, never reproduced locally**」。
  - `:103`：「這個分支沒有改 `tests/`」，在 HEAD 上已經不成立。這句有時間脈絡，信心低。
- 依據：本文以英文為準、驅動實作（`docs/agents/language.md:13`）。
- 影響：只讀本文的人會以為 C-02 沒有重現過、test plan 還沒寫。

**ST-10｜低｜信心中低：紀錄用「origin」指 `SITE_ORIGIN`，和詞彙表撞名**
- 位置：票 `:181-184`（「靶場的 origin」）、`:188`、`:250`（「兩種 origin」）。
- 依據：`GLOSSARY.md:211-218` 把 **origin** 定義為「紀錄來源」，並在 Avoid 點名 `SITE_ORIGIN` 只是撞名，稱它為「靶場網址」。
- 影響：容易混讀；建議改用「靶場網址」。

**ST-11｜低｜信心中：可執行的腳本放在 `docs/reviews/`**
- 位置：`docs/reviews/T-0092/checks.py`、`probe.ts`。
- 依據：`AGENTS.md` 的 Repository layout 沒有 `docs/reviews/`。唯一的先例 `docs/reviews/security-T-0028.md:3` 放的是無 epic 維護票的「報告」，不是程式。
- 證據：這是第一次在這裡放腳本。我在 `fork-init.ts` 沒找到排除 `docs/` 的邏輯，所以這兩個檔可能跟著每個靶場出去（這點沒有確認）。
- 影響：位置規則不明確；ST-1 的 M4 問題也是由這裡衍生的。

**ST-12｜低｜信心中：M2 的 grep 清單不完整（結論不受影響）**
- 位置：票 `:117`。
- 證據：`git grep -nE "(prefix|base|mockBase\.value|BASE) *[:=] …"` 抓不到用位置參數傳進去的 base，例如 `tests/unit/i18n/initial-locale-redirect.test.ts:89-90`、`:135` 的 `/wxl/`。那個檔不讀 `SITE_ORIGIN`，所以結論仍然成立，但「其他虛構的 base 有 …」寫成像是完整清單。

**ST-13｜低｜信心中：還有幾條主張的重現資訊不足**
- 位置與證據：
  - 票 `:204`：「五個檔一起跑 `418 passed (418)`」，沒有列出是哪五個檔。
  - `:206`：`fork:init` 拒絕 `--repo ada/made+up` 的指令不完整，缺 `--author`／`--host`。
  - `:137`：「四個檔 `354 passed`」沒有指令。
- 依據：`workflow.md:118`。

**ST-14｜低｜信心低：`platform-notes.md` 沒有補上這次花了時間的 test runner 陷阱**
- 依據：`docs/agents/platform-notes.md:3`（記錄「cost people time」的事）、`:12-20`（Test runner quirks）。
- 證據：這張票踩到兩件可重用的事，都沒有記下來：
  - 元件的計時器在 happy-dom 拆掉後才到期，會讓全套紅，但沒有任何測試失敗。
  - `enableAutoUnmount` 每個檔只能呼叫一次，所以不能放進 `tests/setup.ts`（票 `:190`）。

**ST-15｜低｜信心中：`checks.py` 的寫法和既有的 Python 不一致**
- 位置：`docs/reviews/T-0092/checks.py:8`、`:13-14`、`:19`、`:256-267`。
- 證據：
  - `scripts/verify-project.py:8-13` 一行一個 import、用雙引號；`checks.py` 是 `import json, os, re, subprocess, sys`、單引號，`show = lambda …`。
  - `os.chdir(sys.argv[1])` 在模組頂層，沒有檢查參數，少給參數時直接 IndexError。
  - `mutations()` 沒有 try/finally，中途失敗會把 clone 留在變異後的狀態。clone 是拋棄式的，所以影響小。

**ST-16｜低｜信心低：對準模式的 `setInterval` 可能干擾它要量的東西**
- 位置：`docs/reviews/T-0092/probe.ts:344-348`（diff 行號；檔內是 `:31-36`）。
- 證據：每 1 ms 一次的 `setInterval` 沒有 `unref`，也沒有清掉，而它量的正是「worker 多活幾 ms」。vitest 的 pool 會直接終止 worker，所以多半無害，但我沒辦法確認。

### 判斷題（smell baseline，排在 repository 規則之後）

- **SM-1｜Duplicated Code｜低：** 四個測試檔有一模一樣的區塊：
  ```ts
  // Unmounts what each case mounted: a copy control left mounted keeps its 2 s timer, which can fire after
  // the test environment is gone and fail the whole run (T-0092).
  enableAutoUnmount(afterEach)
  ```
  位置：`ChallengeList.test.ts:116-118`、`MergedNav.test.ts:115-117`、`ShortLinkShare.test.ts:85-87`、`ShortLinkShare.mode-default.test.ts:14-16`。呼叫本身必須逐檔寫（票 `:190`），但說明可以集中一處，例如 `tests/__helpers__/` 或 `platform-notes`，再引用。另外，`ShortLinkShare.test.ts` 把它放在頂層 `beforeEach` 之後，其他三個檔放在之前，順序不一致。
- **SM-2｜Duplicated Code｜低：** 探針有兩份，一份在票的 `<details>`（`:144-166`），一份是 `probe.ts`，兩份已經不一樣（見 ST-3）。
- **SM-3｜Mysterious Name｜低：** `probe.ts` 的 `st`、`ct`、`h`、`f`、`a` 與環境變數 `X`；`checks.py` 的 `once`、`show`、`X`。例如 `const h: any = st(() => { live.delete(h); f(...a) }, ms)`。
- **SM-4｜Feature Envy（放錯位置）｜低：** `MADE_UP_BASE` 不會撞到任何靶場，這條不變量是 helper 與 `fork-init` 文法之間的事，測試卻放在元件測試 `ShortLinkShare.test.ts:132-135`：
  ```ts
  it('no range\'s address can hold the made-up base of the base-leak tests (T-0092)', () => {
  ```

### 已檢查、符合規則

- **分支與狀態：** 分支名符合 hard rule 1。`status: review` 由 agent 設定，符合 issue-tracker 的狀態表。M1 因為要等第 8 階段在靶場實跑，沒有打勾，這樣處理合理。
- **語言：** Comments 用繁中，符合 `language.md:15`。沒有找到大陸用語（也對照了 `scripts/prose-audit/config.yaml`）。
- **兩張表：** coverage report 的欄位和 `workflow.md:115` 完全一致；test plan 的欄位是 `workflow.md:105` 的超集。
- **使用者決定：** 都記了轉述來源和原句。
- **測試寫法：**
  - 測試名稱用 `\'` 跳脫，和 `MergedNav.test.ts:711`、`ShortLinkShare.test.ts:122` 一致。名稱裡帶票號有先例（`tests/pre-commit-sh.test.ts:1098`）。
  - helper 的檔名與 JSDoc 風格和 `tests/__helpers__/` 一致。
  - `enableAutoUnmount(afterEach)` 的寫法和 `SessionGate-truth.test.ts:134`、`sessionGateTruth.ts:23` 一致。
- **platform-notes 規則：** 變異用 Python 做，而且 `once()` 會確認替換確實套用（`platform-notes.md:38-41`）；診斷寫到檔案（`:14-15`）。
- **詞彙表：** 沒有新增需要進 `GLOSSARY.md` 的領域詞；「range」的用法符合 `GLOSSARY.md:345`。
- **核對過、正確的引用：**
  - MergedNav base `:679`、`:725`；ChallengeList base `:201`、`:313`、`:335`、`:344`、`:364`、`:458`。
  - `shortLink.test.ts:65-67`、`:83-84`、`:133-135`；`theme-locale-wiring.test.ts:188`、`:231`。
  - `ShortLinkShare.vue:110-118`、`:128`；`ChallengeList.vue:159-162`；`fork-init.ts:153`、`:165`。
  - Vue 3.5.34 `runtime-core.cjs.js:4250-4264`，lockfile 版本相符；vitest 4.1.6、happy-dom 20.9.0。
  - `vitest.config.ts` 的 `include`；N04 共 9 個案例、MergedNav「non-root base」共 4 個；17+14+6+2=39；354+1=355；`package.json` 沒有 coverage 工具。
- **產品程式：** `.vitepress/`、`platform/`、`scripts/` 都沒有改。
- **沒有檢查：** commit message 是否經過 `/tw-emoji-commit`（hard rule 5），因為沒有 git；也沒有實跑任何測試。

### 總結

共 16 項規則與紀錄的問題（中 4 項、低 12 項），另有 4 項 smell 判斷題。最嚴重的是 **ST-1**：M4 打了勾，但 diff 在 `tests/` 以外新增了 `docs/reviews/T-0092/checks.py` 與 `probe.ts`。照 M-5 自己的放寬讀法和 test plan 第 4 列，這兩個程式檔都不該出現，coverage 表卻寫沒有缺口。

相關路徑：
- `.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md`
- `docs/reviews/T-0092/checks.py`
- `docs/reviews/T-0092/probe.ts`
- `tests/__helpers__/madeUpBase.ts`
- `tests/unit/components/ShortLinkShare.test.ts`
- `tests/unit/components/ChallengeList.test.ts`
- `tests/unit/components/MergedNav.test.ts`
- `tests/unit/components/ShortLinkShare.mode-default.test.ts`

## T-0092 第 6 階段 code review：Spec 軸（需求是否達成）

範圍：`tickets/T-0092/first-ci-run-of-a-range`，base／merge-base `3af3ba5`，HEAD `b589af3`，只看已 commit 的變更（8 個檔）。我讀了 diff、四個測試檔全文、`ShortLinkShare.vue`、`vitest.config.ts`、`tests/setup.ts`、`scripts/fork-init.ts` 的文法與 `deriveGithubPagesOrigin`，以及 Vue 3.5.34 的 `app.unmount()`。全程唯讀，沒有跑任何測試，下面的機制判斷都來自讀程式碼。

### 已確認、沒有問題的項目（不列為 finding）

- **U-1、U-2**：四個測試檔裡所有 `/my-range` 都換成了 `MADE_UP_BASE`。原本的 `toEqual`／`toBe`／`not.toContain` 全部留著，斷言強度不變，沒有變弱的斷言。
- **改成每個案例結束就卸載，沒有案例因此改變意義。**
  - 自己會 unmount 的地方再被自動 unmount 一次也無害：`ChallengeList.test.ts:248`、`MergedNav.test.ts:663`、`ShortLinkShare.test.ts:413/461/488`。Vue `app.unmount()` 只在 `isMounted` 為否時才警告，見 `node_modules/.pnpm/@vue+runtime-core@3.5.34/node_modules/@vue/runtime-core/dist/runtime-core.cjs.js:4250-4264`。
  - 用假計時器的案例：describe 自己的 `afterEach` 會先 `useRealTimers`，再輪到自動卸載。這時計時器都已到期，沒有影響。
  - `ChallengeList.test.ts:1343` 清空 `document.body` 不影響卸載。hydration 用的 `createSSRApp().mount` 不在自動卸載範圍，但它們不按複製鈕。
- 會點 `[data-copy-link]` 的 vitest 測試檔只有這四個（`tests/site-smoke` 是 Playwright，不在根目錄全套）。這四個現在都會自動卸載。
- `checks.py` 的 `once()` 錨點與原始碼逐字相符：`ShortLinkShare.vue:37/93/94`、`shortLink.ts:40`、`vitest.config.ts:62`。變異 A、B、C 量的確實是票上說的三種外漏。`-t 'non-root base'` 選到的正好是 MergedNav 4 個、ChallengeList 9 個。
- 改前 39、改後 0 這組數字支持「卸載發生在探針量測之前」。
- U-4 的結論（不出現警告）與 Vue 原始碼一致。

### Findings

#### SP-1：根目錄全套裡仍有一個測試會因 repository 名稱而紅

- **位置**：`tests/unit/components/ChallengeList.test.ts:842`（另有 `:821`、`:841`）
- **違反的需求**：票的標題與 Deliverable 是「A teacher … gets a green first CI run」。M2 的精神也是不讓測試依賴 repository 名稱，雖然 M2 字面只談虛構的 base。
- **證據**：`ships no progress summary at all` 對短連結模式的 SSR HTML 斷言 `not.toContain('Solved')`。那段 HTML 裡有 ShortLinkShare 的 `title="${SITE_ORIGIN}/en/c/001"` 和顯示文字。`deriveGithubPagesOrigin`（`scripts/fork-init.ts:1137-1141`）保留 repository 名稱原本的大小寫，`REPO_NAME_RE`（`:153`）也允許 `Solved`。所以 `--repo ada/Solved` 或 `ada/CTF-Solved` 這種靶場，第一次 CI 就會紅。同一類但很牽強的還有 `:821` 的 `ch-badge-done` 和 `:841` 的 `data-progress-summary`。M2 的調查只用 grep 找了虛構的 base，沒找「整段 HTML 不含某字」這種斷言。
- **影響**：這和 C-01 是同一類缺陷，只是名稱不同。票上「做完之後，這兩種都不會再出現」的說法因此過頭了。發生機率低。
- **信心**：高（機制讀程式碼可確認，沒有實跑）。**嚴重度：低**。

#### SP-2：M4 已勾選，但 `tests/` 以外多了兩個程式檔，票裡沒有揭露

- **位置**：`docs/reviews/T-0092/checks.py`、`.../docs/reviews/T-0092/probe.ts`；票檔 `:61`（M4 [x]）、`:275`（coverage 的 M4 列寫「—」）
- **違反的需求**：
  - M4「no file outside `tests/` changes」。
  - test plan 第 4 列：「`tests/` 以外只有這張票與第 6、7 階段的紀錄」。
  - M-5：「以 `tests/` 以外沒有程式或產品檔案變更為準，票檔與審查紀錄不算」。
- **證據**：這兩個檔是第 5 階段的重現程式（一個 Python、一個 TypeScript），不是第 6、7 階段的紀錄。照 M-5 的字面，它們就是「程式」檔。票上只在 `:265` 提了一句「放在 `docs/reviews/T-0092/`」，沒說明它們為什麼不違反 M4。
- **影響**：驗收項目已經打勾，但所依據的那個字面標準沒有達成。這兩個檔算不算「審查紀錄」，需要使用者或 master 判斷。
- **信心**：中（取決於 M-5 怎麼解讀）。**嚴重度：中**。

#### SP-3：票上幾段紀錄已經過時，和後面的紀錄互相矛盾

- **位置**：`.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md`
  - `:35`：Context 仍寫「**Inferred, never reproduced locally**」。
  - 調查段寫「這個分支沒有改 `tests/`」。
  - 調查段寫「M2：另外兩個檔……不改」，但 U-2 後來改了 `ChallengeList.test.ts`。
  - `:78`：Test plan 仍寫「To be written at stage 5」。
- **違反的需求**：M3 要求「if it cannot be produced, the ticket says so and the cause stays marked as inferred」。反過來看，已經故意重現了，主文卻仍標成推論。
- **影響**：只讀主文的人會得到相反的結論。
- **信心**：高。**嚴重度：低**。

#### SP-4：「重現指令都是 checks.py」說得過頭；票裡的探針和已 commit 的不是同一版

- **位置**：票檔 `:245`、調查段裡的 `<details>` 探針；`docs/reviews/T-0092/checks.py`
- **證據**：`checks.py` 不會產生以下這些結果：
  - U-3 的紅／綠；
  - U-4 前後的 stderr 計數（M-6）；
  - 根目錄全套的 7933／7934；
  - 調查段「9 次裡 4 次紅」那張表。
  
  調查段的探針用 `LEAK_OUT`、固定的 X=95/110/125。已 commit 的 `probe.ts` 用 `PROBE_OUT`，X 從 125 起每輪自動調整。
- **影響**：M-6 與 U-4 的證據無法用票上給的那個指令重現。
- **信心**：高。**嚴重度：低**。

#### SP-5：紅→綠表「4 次都是 exit 1」隱藏了中途重試的次數

- **位置**：`checks.py:282-300`；票檔 `:252`
- **證據**：每個 `align` job 最多跑 5 次，第一次出錯就停。所以「4 次」其實是 4 個 job 各自的最後一次。之前沒對準、沒紅的嘗試，在記錄裡看不到。另外，兩個 job 用 `ThreadPoolExecutor(2)` 同時跑，各自有一個忙碌的主行程，負載條件和調查時依序跑不一樣。
- **影響**：讀者會以為每次都紅，高估了重現的穩定度。
- **信心**：中（沒看到實際輸出）。**嚴重度：低**。

#### SP-6：探針的「0 個殘留」只量到 afterEach 那一刻

- **位置**：`docs/reviews/T-0092/probe.ts:11、:32-35`
- **證據**：
  - 如果計時器在 afterEach 之後才設（例如點了複製卻沒等剪貼簿寫入完成，就是 challenger 第 6 項與 M-4 說的情況），它只會記到下一個案例；檔案的最後一個案例則完全量不到。`live.clear()` 也會把當下還沒到期的記錄清掉。
  - `/ShortLinkShare/` 這個正規表示式也會比對到 `ShortLinkShare.test.ts` 本身的堆疊（目前那個檔沒有 2000 ms 的計時器）。
  - 量測要成立，還依賴 vitest 預設的 `sequence.hooks: 'stack'`：setup file 的 afterEach 要在測試檔的自動卸載之後跑。這點沒有明寫，只能從改後的「0」間接佐證。
  - 例如 `MergedNav.test.ts:682`、`:728`，迴圈 `await trigger('click')` 之後沒有 `flushPromises`。M3 在這裡成立，靠的是 microtask 的先後，不是寫法本身保證的。
- **影響**：M3 的證據比字面說的窄一些。實際風險低：在已卸載的元件上，計時器到期也不會重繪。
- **信心**：中。**嚴重度：低**。

#### SP-7：M3 的範圍是整個根目錄全套，探針只跑了四個檔

- **位置**：`checks.py:228、:278`；票檔的調查段第 2 點、coverage 表 `:274`
- **違反的需求**：M3「no test leaves a ShortLinkShare timer…」。
- **證據**：「39 個案例」只出現在四個檔，`checks.py` 也只跑 `FILES`。票裡沒有記錄過其他檔有沒有掛上 ShortLinkShare 卻不按鈕的情況。我用 grep 確認目前只有這四個 vitest 檔點複製鈕，所以結論成立，但這個證據不在票上。
- **信心**：中。**嚴重度：低**。

#### SP-8：U-3 的測試名稱和常數註解，比斷言實際鎖住的範圍大

- **位置**：`tests/unit/components/ShortLinkShare.test.ts:132-135`；`.../tests/__helpers__/madeUpBase.ts:2-3`
- **違反的需求**：U-3 寫的前提是「`+` 不在文法裡（`fork-init.ts:153`、`:165`）目前沒有測試鎖住」。
- **證據**：斷言只鎖住 origin 文法（`:165`，經由 `matchesOriginGrammar`）。由 `--repo` 推導位址的 `deriveGithubPagesOrigin`（`:1137-1141`）不經過 origin 文法驗證，而 repository 名稱文法 `REPO_NAME_RE`（`:153`）沒有被鎖。真正保護目前這個靶場的，是第二行 `SITE_ORIGIN not.toContain`。名稱「no range's address can hold」說得比這更廣。U-3 的字面兩個斷言都有做到。
- **信心**：高。**嚴重度：低**。

#### SP-9：M-3 舉的例子不完全正確

- **位置**：票檔 `:238`
- **證據**：`https://x.example/zh-TW/c` 會讓原本的 `:458`（現在是 `:463`，`/${other}/c/`）紅，但不會讓 `:201`（現在是 `:206`，`'/zh/c/'`）紅。要讓後者紅，路徑得是 `/zh/c`。M-3 的結論（多段 `--origin` 不在範圍內）不受影響。
- **信心**：高。**嚴重度：低**。

#### SP-10：Deliverable 和「給使用者」的說法比 M3 的保證更強

- **位置**：票檔 `:53-54`、`:88`
- **證據**：
  - 「A pull request … no longer turns red because of a timer」和「這兩種都不會再出現」都沒有保留條件。
  - 實際上沒有加防止以後再犯的檢查（問題 2）。
  - 其他元件的計時器沒有盤點，例如 M-4 已記錄的 `ChallengeList.vue:159-162` debounce，unmount 時不會清掉。
  - 還有 SP-1。
- **影響**：使用者讀到的承諾比實際保證強。
- **信心**：中。**嚴重度：低**。

#### SP-11：問題 2 沒有使用者的直接回答

- **位置**：票檔 `:225`
- **證據**：票上照實寫了「使用者的『都照建議』回答的是上面四列，沒有單獨回答這一題」。「不加自動檢查」目前只是 master 的建議。
- **影響**：等第 9 階段合併前，可能需要使用者明確回答這一題。
- **信心**：高。**嚴重度：低**（只是告知）。

#### SP-12：M2 的字面和 U-2 的實作不一致，票上沒說哪個為準

- **位置**：票檔 `:45-46`（M2）、`:221`（U-2）
- **證據**：M2 寫「changed only if they can fail in the same way」。U-2 卻明知 ChallengeList「不會紅」仍然改了它。這是使用者核可的，所以不算多做；但 M2 已打勾，票上沒寫明 U-2 取代了 M2 的這一句。
- **信心**：高。**嚴重度：低**（只是告知）。

#### SP-13：「不給參數就是改後」有前提

- **位置**：`checks.py:226、:243`；票檔 `:245`
- **證據**：`REF` 預設是 clone 的 HEAD，變異也是在 clone HEAD 的元件上做。所以「不給是改後」只有在 clone 停在這個分支（或合併後的 main）時才成立。
- **信心**：高。**嚴重度：低**。

### 對照表

| 項目 | 結果 | 說明 |
|---|---|---|
| M1 | 部分 | 後半（外漏仍會紅）有變異 A／B 為證。前半等第 8 階段，依指示不列為缺失 |
| M2 | 達成（字面） | 虛構 base 的依賴已處理；但另一種依賴 repository 名稱的測試還在（SP-1） |
| M3 | 達成 | 現有測試都會卸載；證據範圍見 SP-6、SP-7 |
| M4 | 部分 | 產品程式沒改；但 `docs/reviews/T-0092/` 多了兩個程式檔（SP-2） |
| U-1 | 達成 | |
| U-2 | 達成 | |
| U-3 | 達成 | 字面做到；名稱與註解的範圍見 SP-8 |
| U-4 | 達成 | |
| M-1 | 達成 | 已記錄為既有缺口 |
| M-2 | 未完成 | 等第 8 階段，不列為缺失 |
| M-3 | 部分 | 範圍限定正確；例子不準（SP-9） |
| M-4 | 達成 | 只記錄，沒改元件 |
| M-5 | 部分 | SP-2 |
| M-6 | 達成 | 證據不能用票上的指令重現（SP-4） |

**合計 13 項**：中 1（SP-2）、低 12，其中 SP-11、SP-12 只是告知。

**最嚴重的問題**：以等級看是 SP-2，M4 已打勾，但 `tests/` 以外多了 `checks.py` 與 `probe.ts`，其中 `checks.py` 照 M-5 的字面就是程式檔。以實際行為看是 SP-1，`ChallengeList.test.ts:842` 的 `not.toContain('Solved')` 仍會讓 repository 名稱含 `Solved` 的靶場第一次 CI 就紅。

## T-0092 第 6 階段補充審查（Standards 軸，加上測試改動的正確性）

範圍：`600934a`，以及 `28d566d` 之後的所有變更（三個輔助函式、票的最後兩節、`stage-1-input.md` 的 G3）。依據是 `<scratchpad>/delta.diff` 和 HEAD `4704c40` 的檔案內容。全程唯讀，沒有實跑測試。parent 說沒有未提交的變更，這點我沒有用 Git 另外確認。

### 正確性核對：沒有發現問題的部分

- **拿掉網址不會讓斷言變弱，也不會讓輔助函式回傳 undefined。**
  - origin 文法要求 hostname 至少有兩段（`scripts/fork-init.ts:186-187`），所以 `DISPLAY_ORIGIN` 一定含有 `.`。
  - 被搜尋的字串都不含 `.`：`Plain`、`Borrowed`、`Translated`、`Unnumbered`、`PHP Check`、`知的必要`、`只有中文`、`Solved`、`已完成`、`data-progress-summary`。
  - 因此 `replaceAll` 吃不到正確那一列的標題，也吃不到被搜尋的字串。
  - `replaceAll` 傳入的是字串，照字面比對。
  - 手改 `SITE_ORIGIN` 的情況，已有 AC-C1 的文法測試擋著。
- **網址的痕跡沒有留下來。**
  - `text()` 不含 `title` 屬性。
  - 卡片本身不顯示網址（`ChallengeList.vue:393-427`）。
  - SSR 的 `title="https://…"` 處理後只剩 `https://` 加路徑；路徑與靶場無關。
  - `ChallengeList.test.ts:842` 先拿掉註解、再拿掉網址，順序正確，被註解切開的網址也拿得乾淨。
- **票裡的數字與程式碼吻合。**
  - 「另一個 `rowOf` 8 個、`cardOf` 5 個」：該區塊確實有 8 個案例用 `rowOf`、5 個用 `cardOf`（`:1017-1170`）。
  - 「9 個失敗」= S53 的 mount 4 個 + SSR 4 個 + E10 1 個，與變異的效果一致。
  - 「卡片沒有 `data-row-title`」：`ChallengeList.vue:404` 確實沒有。
- **G3 對詞彙表測試的描述正確。**
  - 新造詞 13 個（`GLOSSARY.md` 共 13 個 `_新造詞_`）。
  - 測試名稱正確（`glossary.test.ts:334`）。
  - 337 個案例 = 6 + 53 個條目 × 6 + 13，與「1 失敗、336 通過」相符。
  - 網站名稱經由 A7 寫進 `platform/<語系>/index.md`（`fork-init.ts:1615-1649`），而 `platform/**/*.md` 在檢查範圍內（`glossary.test.ts:175`）。

### Findings

#### R2-1 G3 把問題縮小成「網站名稱」，但同一條規則也會擋老師自己寫的文字
- **等級**：中
- **信心**：機制高；影響的判斷中
- **位置**：`.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:86`
- **違反**：AGENTS 與 review.md 對決策材料的要求——每個選項的代價都要公平、完整。
- **證據**：
  - `glossary.test.ts:159-185` 把 `platform/` 底下所有 `.md` 都算進檢查範圍，包含老師寫的說明頁與文章。
  - `:333-342` 規定 13 個新造詞一個都不能出現。
  - 老師寫一句「每一次嘗試都會記錄」，裡面就含「一次嘗試」；寫「委託書」也一樣會紅。
- **影響**：
  - G3 的 A 說「老師取什麼名字都不會紅」，只對名稱成立，對靶場內容不成立。
  - B 完全涵蓋不到說明頁。
  - 使用者可能在問題範圍被低估的情況下做決定。

#### R2-2 G3 沒有列出「只在上游執行」這個既有做法
- **等級**：中
- **信心**：中
- **位置**：`stage-1-input.md:86`
- **證據**：
  - `tests/__helpers__/upstreamDecision.ts:67-82`（D124）已有 `upstreamOnlySkipReason`。
  - 靶場裡已經有 80 個案例用它略過（票 `:108`、`:314`）。
  - 新造詞這個方向檢查的是上游自己的詞彙表，可以宣告成 D124 的一列。
- **影響**：選項不完整，而缺少的這個可能是最便宜、也能同時解決 R2-1 的做法。

#### R2-3 C 的代價寫得太輕
- **等級**：低
- **信心**：高
- **位置**：`stage-1-input.md:86`，C 選項
- **證據**：失敗訊息的原文是 `Remove the declaration.`（`glossary.test.ts:339`），也就是叫老師去改 `GLOSSARY.md`。
- **影響**：
  - 訊息不只是「看不出原因」，而是指向錯誤的修法。
  - 照做的老師會改到上游檔案，與憲章「a range can take in later upstream releases」相衝。

#### R2-4 B 的代價漏了 create-wxl；G3 也沒有放進排程與檔案表
- **等級**：低
- **信心**：中
- **位置**：`stage-1-input.md:86`、`:51-73`
- **證據**：
  - 網站名稱主要由 `npm create wxl` 的 S5 問題取得（`create-wxl/src/questions.mjs:175`、`:243`），再交給引擎的副本。
  - `:75` 已經對 F2、F3、F5 說過「改到副本就要等發布」，B 也一樣，而且會在互動流程中途拒絕。
  - B 會改 `fork-init.ts`，這個檔 F3、F5 也要改，但順序表和檔案表都沒有 G3。
- **影響**：B 的成本與衝突被低估。

#### R2-5 票本文說和 `stage-1-input.md` 不共用檔案，現在已經不成立
- **等級**：低
- **信心**：高
- **位置**：`.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md:65-67`、`:413`、`:240`
- **證據**：
  - `## Files` 寫「Shares no file with the drafts of epic 0012 (`…/stage-1-input.md`)」，但這張票現在改了那個檔。
  - `:413` 用「依 M-5 的讀法」把它也算成不違反 M4；可是 M-5（`:240`）只把「票檔與審查紀錄」排除在外，規劃文件並不在內。這個擴大解讀是這個 session 自己做的。
- **影響**：本文和實際變更不一致。排程 0012 的人會以為兩邊可以平行做。

#### R2-6 「Ticket records」規則：幾項驗證沒有可重現的指令
- **等級**：低
- **信心**：高
- **違反**：`docs/agents/workflow.md:118-121`——每項驗證都要附上能重現的指令，或固定在某個 commit 的 `path:line`。
- **位置與缺口**：
  - 票 `:397`：沒寫怎麼換 `SITE_ORIGIN`，也沒寫 vitest 指令。
  - 票 `:407`：被變異的那一行沒有 `path:line`，也沒有指令。
  - 票 `:409`：沒寫用的是哪種網址，也沒有指令。
  - 票 `:411`：355 passed 沒有指令。
  - 票 `:390`：只有 `fork:init` 的指令，沒有 vitest 指令。
- **對照**：同一張票 `:347` 有附指令。

#### R2-7 決定紀錄提到的 A、B、C 不在紀錄裡
- **等級**：低
- **信心**：高
- **位置**：票 `:387`，對照 `:360-383`
- **證據**：「master 沒有照這個 session 列的 A、B、C」，但掃描那一節只有清單，沒有任何 A、B、C。
- **影響**：看不到使用者當時拿什麼和 master 的做法比較。

#### R2-8 紀錄沒有說明同檔其他「依文字找列」的寫法為什麼不改
- **等級**：低
- **信心**：中
- **位置**：
  - `ChallengeList.test.ts:602-603`（依 `href` 找）
  - `:1466-1469`（依 `${slug} (` 找）
  - `:1435`、`:1663`（依 `entry.title` 找，標題含 ` (`）
- **證據**：
  - 這幾處都不可能和網址相撞，parent 也說是刻意排除。
  - 但票 `:381` 的「不可能相撞的」清單只寫到「等」，沒有點名這幾個輔助函式。
- **影響**：日後讀者會看到同檔寫法不一致，卻找不到理由。

#### R2-9 test plan 表與 coverage report 表沒有跟著更新
- **等級**：低
- **信心**：中
- **位置**：票 `:170-177`、`:268-276`
- **違反**：AGENTS Hard rule 2，以及 OQ-041「改寫既有測試的列要給使用者看」。
- **證據**：`600934a` 和三個輔助函式都改寫了既有測試的程式碼，但兩張表都沒有對應的列。
- **影響**：低。使用者已經透過 master 同意了做法，但兩張表與實際變更不一致。

#### R2-10 `:999` 的註解不完整
- **等級**：低
- **信心**：中
- **性質**：判斷題；對照 smell 中的 Speculative Generality
- **位置**：`ChallengeList.test.ts:999`、`:1002-1003`
- **證據**：
  - 註解是半句話（「Without the range's address…」），只放在 `rowOf` 上方。
  - 它沒說卡片目前不顯示網址，讀者會以為卡片也帶網址。
  - 票 `:395` 有寫明這點，程式碼裡沒有。
- **說明**：`cardOf` 也拿掉網址是決定要求的，不算違規。

#### R2-11 同樣的拿掉網址寫法重複四處
- **等級**：低
- **性質**：判斷題；對照 smell 中的 Duplicated Code 與 Shotgun Surgery
- **位置**：`:439`、`:842`、`:1001`、`:1003`
- **證據**：四處都是 `.replaceAll(DISPLAY_ORIGIN, '')`。
- **影響**：如果顯示規則和 `DISPLAY_ORIGIN` 的推導分開（元件去掉的是 `^[a-z]+://`，`:19` 只去掉 `^https://`），就要改四處。可以在 `:19` 旁邊放一個共用的小函式。

#### R2-12 `:841` 的註解說得比實際寬
- **等級**：低
- **信心**：中
- **位置**：`ChallengeList.test.ts:841`
- **證據**：
  - 註解寫「each row ships it」。
  - 實際上 short mode 下只有有編號的列會帶網址（`ShortLinkShare.vue:141` 的 `v-if="link"`）。
  - 這個案例用的 `mockChallenges` 剛好每一列都有編號，所以結果沒錯。

#### R2-13 `stage-1-input.md` 的日期與行號基準沒有更新
- **等級**：低
- **信心**：高
- **位置**：`stage-1-input.md:3`、`:86`、`:281-295`
- **證據**：
  - 開頭仍寫「日期：2026-12-28」，以及 `340ca8c` 的行號基準，但 G3 是 12-29 加的。
  - G3 的實測結果沒有放進「這次實測的指令」那一節，只寫在票裡。

#### R2-14 `給使用者（zh-TW）` 一節沒有反映擴大後的範圍
- **等級**：低
- **信心**：中
- **位置**：票 `:88`
- **證據**：
  - 這一節只講 `my-range` 和計時器。
  - 沒提到含 `Solved`、`Plain`、`Borrowed`、`Unnumbered` 的名稱也一併修好了。
  - 也沒提到網站名稱和新造詞相撞時仍會紅（已移到 G3）。
- **影響**：使用者讀這一節時，看不到實際的範圍和仍然存在的缺口。

### 統計

共 14 項：中 2 項（R2-1、R2-2），低 12 項，沒有高。

最嚴重的是 R2-1：G3 只問「網站名稱算不算專案的文字」，但同一條詞彙表規則也會擋老師自己寫的說明頁和文章（例如「每一次嘗試」）。G3 的 A、B、C 是在範圍被低估的前提下比較的，而且漏了 R2-2 那個既有、可能最便宜的「只在上游執行」做法。測試程式碼本身沒有找到讓斷言變弱、或讓輔助函式回傳錯誤列的情況。

相關檔案：
- `tests/unit/components/ChallengeList.test.ts`
- `.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md`
- `.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`
- `tests/unit/site/glossary.test.ts`
- `tests/__helpers__/upstreamDecision.ts`
- `scripts/fork-init.ts`
- `create-wxl/src/questions.mjs`
