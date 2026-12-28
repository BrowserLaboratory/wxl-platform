---
id: T-0092
title: A new range's first CI run does not fail for a reason the teacher did not cause
epic: maintenance
status: review
blocked_by: []
---

## Context

Two defects in the root test suite, which every range takes with it, turn a range's CI red although nothing is wrong
with the range. They are C-01 and C-02 of `.proj.specs/0011-choosing-the-primary-locale/candidate-tickets.md`. The user chose on
2026-12-28 to open this ticket and to land it before the next release (relayed by the master session; the user's words:
「都照建議」). Line numbers below are those of `340ca8c`.

**C-01, always.** `tests/unit/components/MergedNav.test.ts:670` and `:718` use `/my-range` as a made-up base and assert that the
copied address does not contain it. When the teacher's repository name contains `my-range`, the range's own address contains it, so four
tests fail on the first run. 4.0.0 has this too. Sources: `T-0087:507` and `:542`,
`.proj.specs/0011-choosing-the-primary-locale/review/stage8-T-0087.md:34-48`.

Reproduced again on 2026-12-28, in a throwaway clone of `340ca8c` on macOS:
`pnpm fork:init --author Ada --repo ada/my-range --host github-pages` (exit status 0), then
`npx vitest run tests/unit/components/MergedNav.test.ts` → `4 failed | 70 passed (74)`. The output of a second run, at `fe51d93`, is
in `.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md`, section 4.

**C-02, sometimes.** The `test` job fails with two uncaught `ReferenceError: window is not defined` and no failed test. It has happened twice in two
days, on pull requests that touch none of the files involved:

| Run | Commit | Pull request |
|---|---|---|
| 52054105257, first attempt, job 160951738281 | `68a13a2` | #119 (T-0086); the rerun of the same commit passed |
| 52225588557, job 161501334523 | `cf01a6d` | #133, documents only; 7,925 tests passed |

Both stacks end in `.vitepress/theme/components/ShortLinkShare.vue:77` ← `:165`, a re-render, and vitest names
`tests/unit/components/ChallengeList.test.ts` as the file that was running. **Inferred, never reproduced locally:** a case clicks the copy control and
does not unmount, so the timer that takes "copied" back fires after the test environment is gone; the component clears that timer when it
unmounts (`ShortLinkShare.vue:128`). Sources: `T-0086:472` and `:479-483`.

No spec covers either: no product behaviour changes. As with T-0028, the requirement is the plan below.

## Maintenance plan (the requirement)

- M1: the root suite passes in a range whose repository name contains `my-range`, and the four tests still fail when the base leaks into the
  copied address.
- M2: no other test in the root suite depends on the range's repository name not containing a made-up base. `git grep -n my-range -- tests` at
  `340ca8c` names two more files, `ChallengeList.test.ts` and `shortLink.test.ts`; they are read, and changed only if they can fail in the same way.
- M3: no test leaves a `ShortLinkShare` timer running after its case ends. The failure is first produced on purpose, so that the
  fix answers the real cause; if it cannot be produced, the ticket says so and the cause stays marked as inferred.
- M4: no file outside `tests/` changes. If M3 shows a defect in the component itself, stop and ask the user.

## Deliverable

A teacher who names the repository `my-range` gets a green first CI run. A pull request that touches no component no longer
turns red because of a timer.

## Acceptance criteria

- [ ] M1
- [x] M2
- [x] M3
- [x] M4

## Files

`tests/unit/components/MergedNav.test.ts`, `tests/unit/components/ChallengeList.test.ts`; perhaps other test files that click the copy control.
Shares no file with the drafts of epic 0012 (`.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`), so it can
go first or beside them.

## Stage 8

- **Surface** (ADR-0010, the row for what a configured range serves, narrowed): a range made by `fork:init` with `--repo <owner>/my-range`,
  in a throwaway clone, running the root suite in a terminal. No page changes, so no browser.
- **RP0 (a)–(c) apply**: `tests/` changes. For C-02 one green CI run proves nothing, because the failure is rare; the evidence is M3's
  red run made on purpose.

## Test plan

To be written at stage 5. No row is expected to state a new rule or to cover behaviour that deletes or changes files, the two kinds that OQ-041 sends to
the user; if one appears, the user sees it first.

## Out of scope

- The other cold-start failures in 0010's `T0079-10-cold-start-flakes` (`.proj.specs/0010-primary-locale-layout/retrospective.md:133`): `ECONNREFUSED`
  noise, Pyodide's start timing out, the smoke test reusing an old server.

## 給使用者（zh-TW）

**老師會看到什麼**：現在，老師把 repository 取名叫 `my-range`（或名稱裡有這幾個字），新靶場的第一次 CI 一定紅 4 個測試，和老師做的事無關。另外還有一種偶發的紅燈：所有測試都通過，CI 卻說失敗，重跑就好。做完之後，這兩種都不會再出現。學生看不到任何差別。

**怎麼做**：只改測試，不改產品程式。第一種已經重現過兩次；第二種只在 CI 上看過兩次，原因是讀錯誤訊息推論的，所以要先故意讓它發生，再修。

**排程**：排在下一次發布之前，不用等別的票。

## Comments

### 2026-12-28 — 開票

- 使用者決定開六張票，這是第一張（master session 轉述，原句「都照建議」）。只有這一張不需要新的規則，所以提議直接建成維護票，其餘五張先進 epic 0012 的第 1 階段。使用者 2026-12-28 直接在開票的 session 回答：問「六張票要照這個分法建檔嗎？」，答「照建議分」。理由在 `.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`。
- 上面 C-01 的重現是開票的 session 在 2026-12-28 做的；C-02 沒有重現。

### 2026-12-28 — 第 5 階段：調查結果

基準是 `3af3ba5`，macOS，vitest 4.1.6，happy-dom 20.9.0。所有實驗都在拋棄式 clone 做，這個分支沒有改 `tests/`。

**C-01：重現，而且範圍就是這 4 個。**

- `pnpm -s fork:init --author Ada --repo ada/my-range --host github-pages`（exit 0）之後跑根目錄全套 `npx vitest run`：
  `Test Files  1 failed | 155 passed (156)`、`Tests  4 failed | 7735 passed | 80 skipped (7819)`，exit 1。4 個都是 `MergedNav.test.ts:679` 或 `:725` 的
  `expected 'https://ada.github.io/my-range/…' not to contain '/my-range'`。
- 原因：這兩行在「整段複製網址」裡找虛構的 base，而靶場自己的 `SITE_ORIGIN` 就以 `/my-range` 結尾。

**M2：另外兩個檔讀過，不會以同樣方式失敗，不改。**

- `ChallengeList.test.ts:313-364` 用同一個 `/my-range`，這個區塊只用 `toBe` 比對：複製的網址對 `SITE_ORIGIN` 加路徑，`href` 對 mock 的 base 加路徑，沒有「不包含」的斷言。同檔 `:201` 與 `:458` 有「不包含」，找的是 `/zh/c/` 與 `/<另一個語系>/c/`；
  `SITE_ORIGIN` 之後接的是 `/<語系>/c/`，單一段的 repository 名稱拼不出這兩個字串。
- `shortLink.test.ts:65-67`、`:83-84`、`:133-135` 把 origin 當參數傳入，期望值是寫死的字串，不讀靶場的 `SITE_ORIGIN`。
- 測試裡其他虛構的 base（`git grep -nE "(prefix|base|mockBase\.value|BASE) *[:=] *['\"]/" -- tests`）有 `/repo`、`/my-base`、`/wxl`。用 `--repo ada/repo` 和 `--repo ada/my-base` 各做一個靶場，跑
  `npx vitest run tests/unit/{components,challenge,i18n,theme,site,layouts,composables,workflows}`，兩個都是 `110 passed (110)`、`4245 passed | 64 skipped (4309)`。`/wxl` 只讀過、沒有實跑：它在
  `theme-locale-wiring.test.ts:188`、`:231`，不碰 `SITE_ORIGIN`。Playwright 的 `*.spec.ts` 不在根目錄全套（`vitest.config.ts` 的 `include`），`my-range` 在那裡也沒有出現；沒有在靶場實跑。

**C-02：刻意重現了，機制和票裡的推論一致。** 兩次 CI 的錯誤、堆疊與元件 props 都吻合；CI 當時的時序沒有直接量到，所以「就是這兩次的原因」仍是由吻合推得，不是直接證明。

1. 兩次 CI 的 log 都印出出錯元件的 props，兩次都是 `ChallengeList.test.ts` 的 N04 區塊（`copiedFrom`，`:322-330`：按複製鈕，不 unmount）。run 52054105257 第一次嘗試是
   `/en/challenge/sqli-demo/` 與 `/challenge/zh-only/` 兩列（P = zh-TW），run 52225588557 是 `/challenge/sqli-demo` 與 `/challenge/sqli-demo/` 兩列。重現：`gh run view 52054105257 --attempt 1 --log-failed`、
   `gh run view 52225588557 --log-failed`，找 `Unhandled error during execution of render function`。第一次的錯誤在該檔結束後約 46 ms 出現（`04:03:35.391` → `.437`）。
2. 量每個案例結束時還沒到期的 2000 ms 計時器（下面的 `leaks.ts`）：39 個案例有殘留，`ChallengeList` 17、`ShortLinkShare` 14、`MergedNav` 6、`ShortLinkShare.mode-default` 2。
3. 直接跑 `ChallengeList.test.ts` 3 次，都不紅：本機這個檔在計時器到期前就結束，worker 也跟著結束。
4. 只延後檔案結束的時間，讓計時器在環境拆掉後才到期（下面的 `align.ts`）：仍不紅。量到 `window` 消失後，worker 在本機只多活約 0～6 ms。
5. 再讓 vitest 的主行程忙碌（每 45 ms 佔用 40 ms，代替 CI 上同時處理其他檔案），worker 多活約 37～39 ms，錯誤就出現了。測試檔與元件都沒有改：

   | `ChallengeList.test.ts`，9 次 | 到期時刻落在「`window` 消失」與「worker 結束」之間 | `window is not defined` |
   |---|---|---|
   | 4 次 | 是（消失後 2、13、22、31 ms） | 4 次都有，1～2 個錯誤，exit 1 |
   | 5 次 | 否（消失前 3～29 ms 就到期） | 都沒有，exit 0 |

   `ShortLinkShare.test.ts` 同一個做法 3 次都紅（2、2、4 個錯誤，exit 1），CI 還沒遇過。`MergedNav.test.ts` 做不出來：它在本機跑到結束時計時器都已到期；殘留仍在，只是還沒對上時間。
6. 試修（clone）：四個檔各加 `enableAutoUnmount(afterEach)`，殘留從 39 變 0，四個檔 `354 passed (354)`，第 5 點的兩種跑法都不再有計時器，也不紅。

**元件：不是這次的原因，另有一件小事。** `ShortLinkShare.vue` 在 unmount 時會清計時器，C-02 是測試沒有 unmount。另外，若在剪貼簿寫入完成**之前**就 unmount，元件會在 unmount 之後再設一個計時器；實測它到期時不重繪，沒有錯誤也沒有警告，所以不影響使用者，也不會造成 C-02。
不在這張票改（M4）。

<details><summary>探針（放進 clone 的 tests/__helpers__/，用另一份 vitest 設定把它加進 setupFiles）</summary>

```ts
// 共用：記住 ShortLinkShare 設的 2000 ms 計時器
const st = globalThis.setTimeout, ct = globalThis.clearTimeout
const live = new Map<unknown, number>()
globalThis.setTimeout = ((f: any, ms?: number, ...a: any[]) => {
  if (ms !== 2000 || !/ShortLinkShare/.test(new Error().stack ?? '')) return st(f, ms, ...a)
  const h: any = st(() => { live.delete(h); f(...a) }, ms); live.set(h, Date.now() + 2000); return h
}) as any
globalThis.clearTimeout = ((h: any) => { live.delete(h); ct(h) }) as any

// leaks.ts：每個案例（含它自己的 afterEach）結束後
afterEach(() => { if (live.size) appendFileSync(process.env.LEAK_OUT!, `${live.size}\t${expect.getState().currentTestName}\n`); live.clear() })

// align.ts：檔案最後等到「最後一個計時器到期前 X ms」才結束
afterAll(async () => {
  if (!live.size) return
  const wait = Math.max(...live.values()) - Number(process.env.X) - Date.now()
  if (wait > 0) await new Promise((r) => st(r, wait))
})

// vitest 設定：reporters: ['default', busy]，BUSY=40、X=95/110/125（ShortLinkShare 用 120）
const busy = { onInit() { const ms = Number(process.env.BUSY); setInterval(() => { const t = Date.now(); while (Date.now() - t < ms); }, 5).unref() } }
```

</details>

### 2026-12-28 — test plan table（草案，等 master 定案）

| # | Seam | 測試意圖與改法 | 範圍 | M | 邊界條件與證據 | 新增規則？ | 刪除或改寫既有斷言？ |
|---|---|---|---|---|---|---|---|
| 1 | `MergedNav` 的複製鈕 | 4 個「non-root base」測試的虛構 base 由 `/my-range` 改成 `/made+up`（一個具名常數，註解說明原因）。`+` 不在 GitHub repository 名稱的文法（`REPO_NAME_RE`），也不在 `--origin` 路徑的文法（`ORIGIN_PATH_SEGMENT_RE`），所以沒有任何靶場的位址會包含它 | `MergedNav.test.ts` 兩處 `mockBase.value`、兩處 `not.toContain` | M1 | 紅：現況在 `my-range` 靶場 4 紅。綠：改後 0 紅。外漏時仍會紅，用下面的變異表證明，實作後在真正的檔案上重跑 | 否 | **是，改寫**：斷言的形式和嚴格度不變，只換虛構的字串 |
| 2 | 元件的卸載 | 每個案例結束後卸載它掛載的元件：檔案層級加 `enableAutoUnmount(afterEach)`，和 `SessionGate-truth.test.ts:134` 同一個寫法 | `ChallengeList`、`MergedNav`、`ShortLinkShare`、`ShortLinkShare.mode-default` 四個測試檔 | M3 | 紅：`leaks.ts` 39 個案例、`align.ts` 對準時間會紅。綠：0 個、不紅。假計時器的案例與自己會 unmount 的案例都要照過 | 否 | 否 |
| 3 | 靶場的根目錄測試 | 不新增測試。第 8 階段：`--repo ada/my-range` 的靶場跑根目錄全套，全綠 | 指令 | M1、M2 | 另跑 `repo`、`my-base` 兩個名稱 | 否 | 否 |
| 4 | 變更範圍 | `git diff --stat origin/main` 在 `tests/` 以外只有這張票與第 6、7 階段的紀錄 | 指令 | M4 | 不含 `tests/` 以外的程式 | 否 | 否 |

**第 1 列的變異表**：在 clone 裡把 base 故意漏進元件，跑那 4 個測試（`-t "non-root base"`），數字是紅的個數。A：`origin + base + 路徑`；B：`主機 + base + 路徑`（origin 的路徑被 base 取代）；C：只有顯示的文字外漏。

| 靶場的 origin | 外漏 | 現況 | 刪掉 `not.toContain` | 改用 `/made+up`（本計畫） | 只檢查 origin 之後 |
|---|---|---|---|---|---|
| `wxl.browserlab.online` | 無 / A / B / C | 0 / 4 / 4 / 4 | 0 / 4 / 4 / 4 | 0 / 4 / 4 / 4 | 0 / 4 / 4 / 4 |
| `ada.github.io/my-range` | 無 / A / B / C | **4** / 4 / 4 / 4 | 0 / 4 / **0** / 4 | 0 / 4 / 4 / 4 | 0 / 4 / **0** / 4 |

所以選換字串：另外兩種寫法在 `my-range` 靶場會漏掉 B，因為虛構的 base 剛好等於真的 base。

抓到外漏的是前面的 `toEqual`，加上「虛構的 base 不等於真的 base」；`not.toContain` 沒有多抓到什麼。補跑「只改 `mockBase.value`、刪掉兩行 `not.toContain`」，兩種 origin 都是 0 / 4 / 4 / 4，和本計畫相同。本計畫仍保留那兩行，因為不必刪斷言，也直接寫出測試的意圖。

**沒有採用：把 `enableAutoUnmount(afterEach)` 放進 `tests/setup.ts`。** clone 實測 `tests/unit/{components,layouts,theme,i18n,composables}`：53 個測試失敗，`SessionGate-truth.test.ts` 整檔載入失敗（同一個檔只能呼叫一次）。

### 2026-12-28 — 反方檢查（`harness-challenger`）與處置

沒有 P0 或 P1。它認為站得住腳的：C-01 的原因與 4 個測試的計數、`/made+up` 不會和任何靶場相撞、`enableAutoUnmount` 逐檔加與它的執行順序、M2 的結論、不放進 `tests/setup.ts`。以下是全部異議，都是 P2：

| # | 異議 | 處置 |
|---|---|---|
| 1 | `not.toContain` 是多餘的，抓到外漏的是 `toEqual` 與虛構的 base | **接受**，補跑變異並寫在上面。寫法列為問題 1 |
| 2 | 「C-02 的推論成立」比證據強：重現靠人工負載，沒有排除別的原因 | **接受**，改寫措辭 |
| 3 | 「`ChallengeList` 只用 `toBe`」不準，`:201` 有「不包含」的斷言 | **接受**，限定為 N04 區塊，並補上 `:201`、`:458` 的判斷 |
| 4 | 第 2 列改了四個測試檔，若 OQ-041 的「變更檔案」照字面解釋，也要給使用者看 | **不改標記**：這一列只加卸載，不刪改斷言。第 1 列本來就要給使用者看，請 master 一併附上第 2 列 |
| 5 | 沒有防止以後的測試再留下計時器的檢查；C-02 不會留下可提交的回歸測試 | **接受這個缺口**，列為問題 2 |
| 6 | 若案例按了複製鈕卻沒等寫入完成，計時器會在 unmount 之後才設，M3 的字面就不成立 | **現在沒有這種案例**：試修後殘留 0。實作後用 `leaks.ts` 重量；到期時也無害 |
| 7 | 逐檔呼叫靠 vitest 的檔案隔離；關掉隔離就會「不能呼叫兩次」 | **不改**：現行設定是預設的隔離，且 `SessionGate-truth` 已有同樣的依賴。五個檔一起跑 `418 passed (418)` |
| 8 | `ChallengeList` 有一組在 `afterEach` 清空 `document.body`，之後才卸載，要實跑確認 | **已確認**：試修後該檔全過，沒有未處理的錯誤 |
| 9 | `/made+up` 也不是合法的 base，不像真的 | **不改**：mock 的 `withBase` 只相接字串，而「不可能是真的」正是選它的理由。`fork:init` 對 `--repo ada/made+up` 與 `--origin https://x.example/made+up` 都以 exit 1 拒絕 |

### 2026-12-28 — 等待決定

1. **第 1 列（改寫既有測試的字串）可以照做嗎？**
   - A（建議）：四處 `/my-range` 換成 `/made+up`，斷言都留著。代價：留著兩行多餘的斷言。
   - B：只換 `mockBase.value`，刪掉兩行 `not.toContain`。抓外漏的能力相同，少兩行；代價是刪斷言。
2. **要不要加自動檢查，防止以後的測試又留下這種計時器？**
   - A（建議）：不加。這張票只清掉現有的 39 個案例。代價：以後新增的測試檔若按了複製鈕又不卸載，偶發的紅燈可能再出現。
   - B：在 `tests/setup.ts` 加檢查，案例結束時還有 `ShortLinkShare` 的計時器就失敗。代價：這是新規則，而且要攔截每個測試檔的 `setTimeout`，可能影響使用假計時器的測試；沒有試過。

未確認：CI 當時的實際時序；Linux 上的重現（只在 macOS 做）；`/wxl` 當 repository 名稱的實跑；Playwright 測試在靶場的結果。

### 2026-12-28 — test plan 定案

以下由 master session 轉述，這個 session 沒有直接聽到使用者的話。master 另派一位唯讀 `harness-reviewer` 找反例（沒有實跑），沒有找到讓第 1、2 列失效的輸入，找到八項缺口。master 把要使用者看的整理成四列，問「四列都照建議嗎？」，使用者原句：「都照建議」（2026-12-28）。

使用者看過的四列：

| 列 | 內容 |
|---|---|
| U-1 | `MergedNav.test.ts` 四處虛構的 base `/my-range` 換成 `/made+up`，原本的斷言全留（問題 1 選 A） |
| U-2 | `ChallengeList.test.ts:313`、`:335`、`:344`、`:364` 一併換成同一個常數，`toBe` 的字串跟著換。它不會紅，但在 `my-range` 靶場對「主機＋base＋路徑」的外漏是盲的 |
| U-3 | 加一個小斷言：`matchesOriginGrammar('https://a.example' + 常數)` 是 `false`，而且 `SITE_ORIGIN` 不含這個常數。前提「`+` 不在文法裡」（`scripts/fork-init.ts:153`、`:165`）目前沒有測試鎖住 |
| U-4 | 加 `enableAutoUnmount(afterEach)` 後，已自己 unmount 的 wrapper 會再被 unmount 一次，Vue 可能印警告（審查者讀原始碼估約 60 則）。先實測：警告出現就拿掉手動 unmount 與 `mounted` 陣列；沒出現就不動，並記錄結果 |

問題 2（自動檢查殘留的計時器）：**不加**。這是 master 的建議，代價寫在同一則訊息裡；使用者的「都照建議」回答的是上面四列，**沒有單獨回答這一題**。

master 定案、不需使用者看的項目：

- M-1：「外漏時仍會紅」限定為**經由 `withBase`** 的外漏。只漏在 `title` 屬性，或不經 `withBase`（`import.meta.env.BASE_URL`、`site.value.base`）的外漏，改前改後都抓不到，是既有的缺口，這張票不處理。
- M-2：第 8 階段多驗證一個 `my-range` 靶場，帶 `--site-name` 與 `--primary-locale zh-TW`，跑根目錄全套。
- M-3：M2 的判斷限定為**由 `--repo` 推導的位址**。多段的 `--origin`（例如 `https://x.example/zh-TW/c`）會讓 `ChallengeList.test.ts:201`、`:458` 紅，不在範圍內。前面「拼不出這兩個字串」一句以此為準。
- M-4：只記錄、不改元件：剪貼簿寫入完成前連按兩次，會留下一個清不到的計時器（`ShortLinkShare.vue:110-118`、`:128`），目前無害；`ChallengeList.vue:159-162` 的 debounce 計時器在 unmount 時不清。
- M-5：M4 的字面（「no file outside `tests/` changes」）與第 4 列不一致。以「`tests/` 以外沒有程式或產品檔案變更」為準，票檔與審查紀錄不算。這是對票的文字的解讀。
- M-6：實作後看測試的 stderr（警告數），不能只看通過數；U-4 前後各記一次。

### 2026-12-28 — 紅 → 綠紀錄

重現指令都是 `python3 docs/reviews/T-0092/checks.py <拋棄式 clone> [測試檔的版本]`，它會改寫 clone 的檔案。clone 要有 `node_modules`。給 `3af3ba5` 是改前，不給是改後。

| 列 | 紅 | 綠 |
|---|---|---|
| U-3 | 常數先設成舊值 `/my-range`：`expected true to be false`，`1 failed` | 換成 `/made+up`：`1 passed` |
| U-1 | 改前，origin 為 `ada.github.io/my-range`、沒有外漏：`MergedNav` 4/4 紅 | 改後 0/4。外漏 A、B、C 在兩種 origin 都是 4/4 紅（M1 後半） |
| U-2 | 改前，同一個 origin、外漏 B：`ChallengeList` **0/9 紅**（盲的） | 改後 9/9 紅。沒有外漏時 0/9 |
| 第 2 列 | 改前 39 個案例留下計時器；對準時間後 `ChallengeList` 與 `ShortLinkShare` 各 2 次，4 次都是 exit 1，有 1～4 個 `window is not defined` | 改後 0 個；同樣的跑法 4 次都 exit 0，檔案結束時沒有計時器 |

外漏 C（只有顯示的文字）在 `ChallengeList` 是 8/9，改前改後相同：`copies the Traditional Chinese page URL from a zh-TW row` 本來就不檢查顯示的文字。

**U-4 實測：警告沒有出現，手動 unmount 與 `mounted` 陣列都不動。** `npx vitest run --reporter=default` 跑四個檔，加 `enableAutoUnmount` 前後的 stderr 相同：都是 7 種「has already been registered」各 232 則（既有），`Cannot unmount an app that is not mounted.` 都是 0 則。
原因：Vue 3.5.34 的 `app.unmount()` 只在 `isMounted` 為否時警告，而它在 unmount 後不會改回否（`runtime-core.cjs.js:4250-4264`）。

根目錄全套（這個分支，macOS）：`Test Files 156 passed (156)`、`Tests 7933 passed | 1 skipped (7934)`，exit 0，沒有未處理的錯誤。

**偏離 `/tdd` 的地方**：

- U-1、U-2 與第 2 列改的是測試本身，沒有「先寫失敗的測試，再改產品」這一步。紅由變異與探針提供，見上表。
- 第 2 列一次改四個檔，因為是同一個改法。
- 第 2 列的紅不是可提交的測試（票的「RP0」一段已說明）；探針與腳本放在 `docs/reviews/T-0092/`。

### 2026-12-28 — coverage report table

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| `MergedNav` 的複製鈕 | `MergedNav.test.ts` 的 4 個「non-root base」案例 | not measured：沒有安裝 coverage 工具；以變異 A、B、C 為證 | M1 | 不經 `withBase` 的外漏、只漏在 `title` 的外漏（M-1，既有缺口） |
| `ChallengeList` 的複製鈕 | `ChallengeList.test.ts` 的 9 個「non-root base」案例 | not measured；同上 | M2 | 其中一個案例不檢查顯示的文字（既有） |
| 虛構的 base | `ShortLinkShare.test.ts`：「no range's address can hold the made-up base …」 | not measured；放回 `/my-range` 會紅 | M1 | — |
| 元件的卸載 | 四個檔的全部 355 個案例 | not measured；以改前改後的計時器數與對準實驗為證 | M3 | 以後新增的測試檔（問題 2，不加自動檢查）；Linux 上的重現 |
| 變更範圍 | `git diff --stat origin/main` | 不適用 | M4 | — |
