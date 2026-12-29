---
id: T-0092
title: A new range's first CI run does not fail for a reason the teacher did not cause
epic: maintenance
status: done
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
`tests/unit/components/ChallengeList.test.ts` as the file that was running. **Inferred when the ticket was opened; reproduced on purpose at stage 5 (Comments):** a case clicks the copy control and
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

- [x] M1
- [x] M2
- [x] M3
- [x] M4

## Files

`tests/unit/components/MergedNav.test.ts`, `tests/unit/components/ChallengeList.test.ts`; perhaps other test files that click the copy control.
Shares no file with the five tickets drafted in `.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`, so it can
go first or beside them. On 2026-12-29 it added question G3 to that document (Comments).

## Stage 8

- **Surface** (ADR-0010, the row for what a configured range serves, narrowed): a range made by `fork:init` with `--repo <owner>/my-range`,
  in a throwaway clone, running the root suite in a terminal. No page changes, so no browser.
- **RP0 (a)–(c) apply**: `tests/` changes. For C-02 one green CI run proves nothing, because the failure is rare; the evidence is M3's
  red run made on purpose.

## Test plan

Settled on 2026-12-28; see 「test plan 定案」 in the Comments. When the ticket was opened: no row is expected to state a new rule or to cover behaviour that deletes or changes files, the two kinds that OQ-041 sends to
the user; if one appears, the user sees it first.

## Out of scope

- The other cold-start failures in 0010's `T0079-10-cold-start-flakes` (`.proj.specs/0010-primary-locale-layout/retrospective.md:133`): `ECONNREFUSED`
  noise, Pyodide's start timing out, the smoke test reusing an old server.

## 給使用者（zh-TW）

**老師會看到什麼**：現在，老師把 repository 取名叫 `my-range`（或名稱裡有這幾個字），新靶場的第一次 CI 一定紅 4 個測試，和老師做的事無關。另外還有一種偶發的紅燈：所有測試都通過，CI 卻說失敗，重跑就好。做完之後，這兩種都不會再出現。學生看不到任何差別。

**後來加進來的（2026-12-28～29）**：名稱含 `Solved`、`Plain`、`Borrowed` 或 `Unnumbered` 的 repository 也會誤紅，一併修好。**還沒修的**：老師寫的中文（網站名稱、題目說明、文章）剛好用到詞彙表的新造詞，例如「委託書」或「一次嘗試」，CI 仍會紅；這要先決定規則，移到 epic 0012（G3）。以後新增的測試仍可能留下計時器。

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

**M2：另外兩個檔讀過，不會以同樣方式失敗。**（後來 U-2 仍改了 `ChallengeList.test.ts`，見定案。）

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

| 靶場網址 | 外漏 | 現況 | 刪掉 `not.toContain` | 改用 `/made+up`（本計畫） | 只檢查 origin 之後 |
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

U-1、U-2 與第 2 列由 [checks-T-0092.md](../../docs/reviews/checks-T-0092.md) 的腳本重現，跑法和輸出都在那裡。U-3：把 `tests/__helpers__/madeUpBase.ts` 的常數改回 `/my-range`，跑
`npx vitest run tests/unit/components/ShortLinkShare.test.ts -t "made-up base"`。

| 列 | 紅 | 綠 |
|---|---|---|
| U-3 | 常數先設成舊值 `/my-range`：`expected true to be false`，`1 failed` | 換成 `/made+up`：`1 passed` |
| U-1 | 改前，靶場網址為 `ada.github.io/my-range`、沒有外漏：`MergedNav` 4/4 紅 | 改後 0/4。外漏 A、B、C 在兩種 origin 都是 4/4 紅（M1 後半） |
| U-2 | 改前，同一個 origin、外漏 B：`ChallengeList` **0/9 紅**（盲的） | 改後 9/9 紅。沒有外漏時 0/9 |
| 第 2 列 | 改前 39 個案例留下計時器；對準時間後 `ChallengeList` 與 `ShortLinkShare` 各 2 次，4 次都在第一次嘗試就 exit 1，有 1～4 個 `window is not defined` | 改後 0 個；同樣的跑法 4 次都 exit 0，檔案結束時沒有計時器 |

外漏 C（只有顯示的文字）在 `ChallengeList` 是 8/9，改前改後相同：`copies the Traditional Chinese page URL from a zh-TW row` 本來就不檢查顯示的文字。

**U-4 實測：警告沒有出現，手動 unmount 與 `mounted` 陣列都不動。** `npx vitest run --reporter=default` 跑四個檔，用 `grep "Vue warn" | sort | uniq -c` 計數，加 `enableAutoUnmount` 前後相同：都是 7 種「has already been registered」各 232 則（既有），`Cannot unmount an app that is not mounted.` 都是 0 則。
原因：Vue 3.5.34 的 `app.unmount()` 只在 `isMounted` 為否時警告，而它在 unmount 後不會改回否（`runtime-core.cjs.js:4250-4264`）。

根目錄全套（`08e8fd0`，macOS，`npx vitest run --reporter=default`）：`Test Files 156 passed (156)`、`Tests 7933 passed | 1 skipped (7934)`，exit 0，沒有未處理的錯誤。

**偏離 `/tdd` 的地方**：

- U-1、U-2 與第 2 列改的是測試本身，沒有「先寫失敗的測試，再改產品」這一步。紅由變異與探針提供，見上表。
- 第 2 列一次改四個檔，因為是同一個改法。
- 第 2 列的紅不是可提交的測試（票的「RP0」一段已說明）；探針與腳本的內容在 `docs/reviews/checks-T-0092.md`。

### 2026-12-28 — coverage report table

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| `MergedNav` 的複製鈕 | `MergedNav.test.ts` 的 4 個「non-root base」案例 | not measured：沒有安裝 coverage 工具；以變異 A、B、C 為證 | M1 | 不經 `withBase` 的外漏、只漏在 `title` 的外漏（M-1，既有缺口） |
| `ChallengeList` 的複製鈕 | `ChallengeList.test.ts` 的 9 個「non-root base」案例 | not measured；同上 | M2 | 其中一個案例不檢查顯示的文字（既有） |
| 虛構的 base | `ShortLinkShare.test.ts`：「the made-up base of the base-leak tests is outside the origin grammar …」 | not measured；放回 `/my-range` 會紅 | M1 | — |
| 元件的卸載 | 四個檔的全部 355 個案例 | not measured；以改前改後的計時器數與對準實驗為證 | M3 | 以後新增的測試檔（問題 2，不加自動檢查）；Linux 上的重現 |
| 變更範圍 | `git diff --stat origin/main` | 不適用 | M4 | — |

### 2026-12-28 — 第 6 階段：審查與處置

兩份 `harness-reviewer` 報告（Standards 16 項加 4 個 smell；Spec 13 項），沒有 high。原文：[code-review-T-0092.md](../../docs/reviews/code-review-T-0092.md)。test plan 的反方檢查原文：[test-plan-T-0092-challenge.md](../../docs/reviews/test-plan-T-0092-challenge.md)。

| 項目 | 處置 |
|---|---|
| SP-1：`ChallengeList.test.ts` 的 `ships no progress summary at all` 在整段 HTML 裡找 `Solved`，而 HTML 含靶場網址 | **實測成立**：`--repo ada/CTF-Solved` 的靶場 1 個測試紅（`expected '<div …' not to contain 'Solved'`），其餘 3621 個通過（`npx vitest run tests/unit/{components,challenge,i18n,theme,site,layouts}`）。4.0.0 就有。`Solved` 不是虛構的 base，不在 M2 的字面內；修它要改寫既有測試，所以沒有動，列為下面的問題 |
| ST-1、SP-2、ST-11：`docs/reviews/T-0092/` 的兩支腳本是程式檔，不符合 M4 與 M-5 | **已修**：刪除，內容放進 `checks-T-0092.md`。`tests/` 以外現在只有這張票與 `docs/reviews/` 的 Markdown |
| ST-2、ST-13、SP-4、SP-13：重現指令說得太滿 | **已修**：上面逐列寫明。反方檢查第 7 項的五個檔是四個目標檔加 `SessionGate-truth.test.ts`；第 9 項的完整指令是 `pnpm -s fork:init --author Ada --repo ada/made+up --host github-pages --dry-run` |
| ST-3、SM-2：調查段的探針和後來的不是同一版 | 調查段的「9 次」表是較早的版本量的，照原樣保留；要重現請用 `checks-T-0092.md` 的版本 |
| ST-4、ST-5：行號的基準 | Comments 裡沒有另外註明的行號都是 `3af3ba5`；票本文是 `340ca8c`。`copiedFrom` 是 `:321-329`，不是 `:322-330` |
| ST-6、SP-12：U-2 改了 M2 說「只有會以同樣方式失敗才改」的檔 | U-2 是使用者同意的例外，以 U-2 為準 |
| ST-7、SP-8：註解與測試名稱比斷言大 | **已修**（`1ceca4f`）：只說 origin 文法與靶場自己的位址 |
| ST-8 | **已修** |
| ST-9、SP-3：票本文過時 | **已修**：Context 與 Test plan 兩處 |
| ST-10：origin 與詞彙表的詞撞名 | **部分已修**：表格改稱「靶場網址」；引用 `--origin`、變異名稱處保留 |
| ST-12：虛構 base 的 grep 不完整 | 補記：`initial-locale-redirect.test.ts` 也用 `/wxl/`，不讀 `SITE_ORIGIN`，結論不變 |
| ST-14：`platform-notes.md` 沒有補這次的兩個陷阱 | 不在 `tests/` 內，這張票不改（M4）；留給 master 決定要不要另開票 |
| ST-15 | 參數檢查與還原**已修**；寫法不改 |
| ST-16、SP-6、SP-7：探針量得到的範圍 | 寫進 `checks-T-0092.md` |
| SP-5：重試次數 | **已修**：每次嘗試都會印出；改前 4 組都在第一次就紅。較早一版有 4 次沒對準、沒有紅 |
| SP-9：M-3 的例子 | 更正：`https://x.example/zh-TW/c` 只會讓 `:458` 紅；`:201` 要路徑是 `/zh/c` 才會紅。範圍不變 |
| SP-10：「這兩種都不會再出現」說得比保證強 | 照實補充：以後新增的測試仍可能留下計時器（問題 2），其他元件的計時器沒有盤點 |
| SP-11 | 已照實寫在定案 |
| SM-1、SM-3、SM-4 | 不改：每個檔都要自己呼叫，說明放在呼叫旁邊；斷言放在既有的 origin 文法測試旁邊 |

### 2026-12-28 — 第 7 階段

[security-T-0092.md](../../docs/reviews/security-T-0092.md)：候選 8 項，獨立篩選後可利用的缺陷 0 項。三項強化已修。

### 2026-12-28 — 第 8 階段

**表面**：終端機指令（ADR-0010），拋棄式 clone，macOS。沒有頁面變更，沒有用瀏覽器。

| 靶場 | 建立 | 根目錄全套 `npx vitest run --reporter=default --maxWorkers=5` |
|---|---|---|
| 一般 | `pnpm -s fork:init --author Ada --repo ada/my-range --host github-pages`，exit 0 | `Test Files 156 passed (156)`、`Tests 7740 passed \| 80 skipped (7820)`，exit 0 |
| 中文主語系（M-2） | 同上，加 `--site-name 'Ada Range' --primary-locale zh-TW`，exit 0 | 相同：`7740 passed \| 80 skipped (7820)`，exit 0 |

兩個都建自 `b589af3`，`SITE_ORIGIN` 都是 `https://ada.github.io/my-range`，沒有未處理的錯誤。之後的 `1ceca4f` 只改註解與一個測試名稱；把它放進兩個靶場重跑四個目標檔，都是 `355 passed`。改前的同一個靶場是 4 failed。

**RP0**（`pnpm --dir create-wxl install --frozen-lockfile` 之後，在 `create-wxl/`）：

- (a) `npm pkg get repository`：`type` 是 `git`，`url` 是 `git+https://github.com/BrowserLaboratory/wxl-platform.git`，`directory` 是 `create-wxl`。
- (b) `node scripts/check-publish.mjs`：`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`，exit 1。
- (c) PR 的 CI：`d32ac60`，run 52287888461，10 項檢查全部通過。`test` job 是 `Test Files 156 passed (156)`、`Tests 7926 passed | 8 skipped (7934)`，沒有未處理的錯誤，包含 W01–W14 的 workflow 測試。重現：`gh run view --job 161703870737 --log`。那之後改了測試，所以在 `768e228` 重驗：run 52424611067，10 項檢查全部通過，`test` job 是 `Test Files 156 passed (156)`、`Tests 7926 passed | 8 skipped (7934)`，沒有未處理的錯誤（`gh run view --job 162168858808 --log`）。`768e228` 之後的 commit 只改這張票。

沒有跑 `prepare-dist.mjs`，不需要清理。另外 `pnpm --dir create-wxl test`：`1457 passed | 2 skipped (1459)`。C-02 的證據是刻意重現的紅與綠，不是 CI 的一次綠燈。

### 2026-12-28 — 待使用者決定

**`ChallengeList.test.ts` 的 `Solved` 要在哪裡修？**（SP-1）名稱含 `Solved` 的靶場，第一次 CI 仍會紅 1 個測試。

- A（建議）：在這張票修。比對之前先從 HTML 拿掉靶場網址，三個斷言都留著。代價：這張票多改一個既有測試，合併前要再驗一次。
- B：另開一張維護票。代價：下一次發布若沒有排進去，這種名稱仍會紅。
- C：不修。代價：老師遇到時會以為是自己弄錯；機率低。

### 2026-12-28 — 決定：`Solved` 照 A，在這張票修

master session 轉述：master 把上面三個選項列給使用者，問「`Solved` 那個測試要照 A，在這個 PR 一起修嗎？」，使用者原句：「照 A 一起修」（2026-12-28）。做法：比對前先拿掉靶場網址，斷言全留。

**master 的獨立核對**（head `b0e4479`，master 在自己的副本跑的，不是這個 session 跑的）：四個測試檔 355 通過；把 `SITE_ORIGIN` 改成 `https://ada.github.io/my-range` 也是 355 通過；把虛構的 base 改回 `/my-range`，在該模擬靶場紅 5 個；讓元件把 base 接在主機後漏進複製網址，紅 13 個；`Cannot unmount` 0 則。

**候選事項**（不在這張票做）：`docs/agents/platform-notes.md` 可以補兩個測試陷阱：元件的計時器在測試環境拆掉後才到期，會讓沒有任何失敗測試的執行變紅；`enableAutoUnmount` 每個檔只能呼叫一次，不能放進 `tests/setup.ts`。

### 2026-12-28 — `Solved` 的修正與證據

改法（`600934a`）：`ships no progress summary at all` 比對之前，除了拿掉註解，也拿掉靶場網址（`DISPLAY_ORIGIN`）；三個 `not.toContain` 都沒改。

`npx --no vitest run tests/unit/components/ChallengeList.test.ts -t "ships no progress summary at all"`，在 clone 裡破壞 `ChallengeList.vue` 的行為：

| 靶場網址 | 測試 | 元件沒有改 | 摘要一律輸出（`v-if="true"`） | 同左，再拿掉 `data-progress-summary` 屬性 |
|---|---|---|---|---|
| `wxl.browserlab.online` | 改前 | 綠 | 紅 | 紅（`Solved`） |
| `wxl.browserlab.online` | 改後 | 綠 | 紅 | 紅（`Solved`） |
| `ada.github.io/CTF-Solved` | 改前 | **紅** | 紅 | 紅（`Solved`） |
| `ada.github.io/CTF-Solved` | 改後 | 綠 | 紅 | 紅（`Solved`） |

最後一欄證明 `not.toContain('Solved')` 這一行自己仍抓得到，不是靠前一行。

`fork:init --author Ada --repo ada/CTF-Solved --host github-pages` 的靶場，改後跑根目錄全套（分兩個 shard）：`5284 passed | 54 skipped`、`2456 passed | 26 skipped`，合計 7740 passed，兩個都 exit 0。第 8 階段的兩個 `my-range` 靶場換上改後的檔，四個目標檔都是 `355 passed`。這個修正沒有再送審查者。

### 2026-12-28 — 同類寫法的掃描（只列，不改）

**怎麼掃**：建一個 `--author Zzauthor --repo zzowner/Zzrepo --site-name Zzsite` 的靶場，用額外的 setup file 記錄根目錄全套裡每一次 `toContain`、`toMatch` 與 `String.includes`，只留被搜尋的字串含這四個值之一的，再逐項讀、逐項用真的名稱實測。這個靶場的全套也是 7740 passed。

**會誤紅的（每一個都實測過）**：

| # | 位置（`600934a`） | 在哪裡找什麼 | 會紅的例子 | 紅幾個 | 老師取到的機會 |
|---|---|---|---|---|---|
| 1 | `ChallengeList.test.ts:438`、`:447` 等（S53，用 `r.text().includes(title)` 找列） | 整列文字，含靶場網址；找 `Plain`、`Borrowed` | repository 名稱含 `Plain` | 4 | 低 |
| 2 | 同上 | 同上 | repository 名稱含 `Borrowed` | 4 | 低 |
| 3 | `ChallengeList.test.ts:999`（`rowOf`） | 整列文字；找 `Unnumbered` | repository 名稱含 `Unnumbered` | 1 | 很低 |
| 4 | `glossary.test.ts:338` | 專案的中文文字，含網站名稱；13 個標為新造詞的詞不可以出現 | `--site-name 委託書挑戰賽` | 1 | 低，但網站名稱是老師自由填的中文；其他詞如「開發模組」「一次嘗試」 |
| 5 | `ChallengeList.test.ts:821` | 整頁 HTML；`ch-badge-done` | repository 名稱含 `ch-badge-done` | 1 | 幾乎沒有 |
| 6 | `ChallengeList.test.ts:570` | 整列 HTML；`data-challenge-done` | repository 名稱含 `data-challenge-done` | 1 | 幾乎沒有 |
| 7 | `ChallengeList.test.ts:1402` | 整頁 HTML；`D-ONLY-IN-THE-DESCRIPTION` | repository 名稱含這個字串 | 2 | 幾乎沒有 |
| 8 | `client-graph-no-smoke-fixtures.test.ts:87` | 主題原始碼，含 `SITE_ORIGIN`；`smoke-fixtures` | repository 名稱含 `smoke-fixtures` | 1 | 幾乎沒有 |

第 1～3、5～8 項是把 clone 的 `SITE_ORIGIN` 改成 `https://ada.github.io/<名稱>` 後跑相關的五個檔；第 4 項是真的跑 `fork:init`。

**不會紅，但會變弱的**（字串剛好在網址裡時，斷言不靠畫面也會通過）：`ChallengeList.test.ts:157`（`easy`）、`:158`（`web`）、`MergedNav.test.ts:142`（`WXL`）、`:501`（`Challenges`）。名稱為 `WXL-Challenges-web-easy` 時全綠。

**不可能相撞的**：找的字含空白、中文、`#`、`[`、`>` 或多段路徑，而被搜尋的只有靶場網址（`ChallengeList.test.ts:151`、`:174-176`、`:206`、`:461-463`、`:571`、`:773-815`、`:1138`、`:1166`、`:1380`、`:1394` 等）。`challenge-data-loaders.test.ts:163`、`:172` 與 `config-base.test.ts:430` 找的是程式碼片段，網站名稱要剛好寫成那段程式碼才會撞。

**沒有掃到的**：在靶場裡被略過的 80 個案例；直接用正規表示式 `.test()`、`.exec()`、`.match()` 或 `split()` 的寫法；Playwright 的 `tests/site-smoke/` 與 `tests/challenges/`（只用 `git grep` 讀過「不包含」的斷言，沒有看到對象含靶場網址的，沒有實跑）；作者名稱只在這四個值的掃描裡沒有命中。

### 2026-12-29 — 決定：掃描清單怎麼處理

master session 轉述。master 沒有照這個 session 列的 A、B、C，另外提了第四種做法並附證據，問「要照我的建議做嗎？」，使用者原句：「照你的建議」（2026-12-29）。master 的建議原文：「前 3 項在這個 PR 一起修，第 4 項另外決定，後 4 項只留紀錄」；第 4 項是「規則問題記進 epic 0012 的第 1 階段一起決定」。master 說明的代價：PR 要再改一輪，T-0092 晚一點落地。

- **第 1～3 項**：在這張票修，只改 `ChallengeList.test.ts` 的三個輔助函式（S53 的 `rowOf`，以及「with an untranslated entry」的 `rowOf`、`cardOf`）。
- **第 4 項**：不改測試。留給 epic 0012 第 1 階段決定：**老師填的網站名稱算不算專案的文字**（`stage-1-input.md` 的 G3）。master 在副本實測：`pnpm fork:init --author Ada --repo ada/r --host github-pages --site-name '委託書挑戰賽'` 之後，`glossary.test.ts` 是 1 失敗、336 通過。
- **第 5～8 項**：只留上面的紀錄。

### 2026-12-29 — 第 1～3 項的修正與證據

改法：三個輔助函式在 `includes(title)` 之前，先從整列（整張卡片）的文字拿掉 `DISPLAY_ORIGIN`。沒有改用標題元素，因為只有列有 `data-row-title`，卡片沒有；拿掉網址則三處寫法相同，比對的方式和每個案例驗的事都不變。卡片現在不顯示網址，`cardOf` 的改動是照決定一起做，目前不影響結果。

在 clone 只換 `SITE_ORIGIN` 與測試檔，跑整個 `ChallengeList.test.ts`（189 個案例）；改前是 `28d566d`：

| 靶場網址 | 改前 | 改後 |
|---|---|---|
| 上游 `wxl.browserlab.online` | 0 失敗 | 0 失敗 |
| `ada.github.io/Web-Security-101`（對照） | 0 | 0 |
| `ada.github.io/Plain-CTF` | **4 失敗** | 0 |
| `ada.github.io/Borrowed-Range` | **4 失敗** | 0 |
| `ada.github.io/Unnumbered` | **1 失敗** | 0 |

**行為被破壞時仍會紅**：讓 `ChallengeList.vue` 給未編號的列一個號碼（`:number="c.number ?? 9"`），那一列就帶出短連結。改後在上游、`Plain-CTF`、`Unnumbered` 三種網址都是 9 個失敗，包含 S53 的 4 個 mount 案例與 E10。

**輔助函式找錯列時仍會紅**：把比對反過來（找第一個**不**含標題的），S53 的 `rowOf` 4 個失敗、另一個 `rowOf` 8 個、`cardOf` 5 個。

上游網址下四個目標檔 `355 passed`；stderr 的警告和這次修正之前相同（7 種「has already been registered」各 232 則），`Cannot unmount` 0 則。

依 M-5 的讀法補記：`tests/` 以外多改了 `.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md`（加 G3），是規劃文件，不是程式或產品檔案。

### 2026-12-29 — 補充審查與處置

一位 `harness-reviewer` 只看沒送審過的部分：`600934a` 與 `28d566d` 之後的變更。共 14 項：中 2、低 12，沒有 high；**測試程式碼沒有找到讓斷言變弱、或讓輔助函式找錯列的情況**。原文附在 [code-review-T-0092.md](../../docs/reviews/code-review-T-0092.md) 的最後。範圍小但仍補審，因為兩次測試修正都是送審之後才加的。

| 項目 | 處置 |
|---|---|
| R2-1：G3 只談網站名稱，但老師寫的說明頁與文章也會被擋 | **實測成立，已改 G3**：在 `platform/zh-TW/challenge/door-is-open/index.md` 加一句「每一次嘗試都會留下紀錄。」，`npx --no vitest run tests/unit/site/glossary.test.ts` 是 1 失敗、336 通過 |
| R2-2：漏了「只在上游執行」的選項 | **已加**為 G3 的 D |
| R2-3、R2-4：C 與 B 的代價寫得太輕 | **已改** |
| R2-5：`## Files` 說不共用檔案；M-5 的解讀被擴大 | `## Files` **已改**。改 `stage-1-input.md` 是使用者同意的做法的一部分（master 轉述的第 4 項），不是靠 M-5 解讀 |
| R2-6：缺指令 | 見下面「重現」 |
| R2-7：A、B、C 沒有寫在紀錄裡 | 補記，原本在 PR 描述：A 另開維護票處理前 4 項、後 4 項只留紀錄；B 8 項都放進新的票；C 都只留紀錄 |
| R2-8：同檔其他依文字找列的寫法 | 補記：`:602-603` 依 `href` 找；`:1435`、`:1466-1469`、`:1663` 找的字含 ` (`，靶場網址不會有空白和括號，所以不改 |
| R2-9：test plan 與 coverage 兩張表沒有對應的列 | 補在下面 |
| R2-10、R2-12：兩處註解不夠準 | **已改** |
| R2-11：同樣的寫法重複四處 | 不改：決定只改三個輔助函式，不另加共用函式 |
| R2-13：`stage-1-input.md` 的日期 | **已改** |
| R2-14：給使用者的一節沒有反映範圍 | **已改** |

**重現**：在 clone 把 `.vitepress/challenge/shortLink.ts` 的 `SITE_ORIGIN` 改成表中的網址，跑 `npx --no vitest run tests/unit/components/ChallengeList.test.ts`；改前先 `git checkout 28d566d -- tests/unit/components/ChallengeList.test.ts`。未編號的列：把 `ChallengeList.vue` 裡 `ShortLinkShare` 的 `:number="c.number"` 改成 `:number="c.number ?? 9"`。找錯列：在上游網址下，把其中一個函式結尾的 `.includes(title)` 改成 `.includes(title) === false`。四個目標檔的指令是 `npx vitest run --reporter=default tests/unit/components/{ChallengeList,MergedNav,ShortLinkShare,ShortLinkShare.mode-default}.test.ts`。

**補列（test plan 與 coverage）**，兩列都是改寫既有測試，使用者已同意（master 轉述）：

| Seam | Tests | Measured coverage | 對應 | Uncovered, and why |
|---|---|---|---|---|
| 清單的伺服器輸出 | `ships no progress summary at all` | not measured；兩種破壞下都紅 | 使用者 2026-12-28「照 A 一起修」 | — |
| 清單的列與卡片 | S53 的 4 個 mount 案例，以及「with an untranslated entry」裡用到 `rowOf`、`cardOf` 的案例 | not measured；找錯列時 4、8、5 個紅 | 使用者 2026-12-29「照你的建議」 | 掃描清單第 4～8 項 |

根目錄全套（`4704c40`，clone，分兩個 shard）：`5452 passed`、`2481 passed | 1 skipped`，合計 7933 passed，兩個都 exit 0，沒有未處理的錯誤。之後只改了兩處註解與文件。

**第 4 項的歸屬**：使用者 2026-12-29 在這個 session 按了「開票處理 4 項」。那個按鈕是 master 轉述決定之前列的，而前 3 項當時已經修好，所以沒有開票；已向使用者說明，並問第 4 項要留在 epic 0012 還是另開維護票，使用者沒有直接回答那個問題。master 回覆：留在 G3，不另開票；依據是使用者同意的建議原文「第 4 項的規則問題記進 epic 0012 的第 1 階段一起決定」（原句「照你的建議」）。master 並轉述，使用者之後指示 epic 0012 的問題交給一個委員會審查決議，G3 是其中一題。

### 2026-12-29 — 落地

- **合併**：[PR #136](https://github.com/BrowserLaboratory/wxl-platform/pull/136) 以 squash 合併到 `main`，commit `c05071cf4377dfe544d6b24a6d082774c96337dd`，時間 2026-12-29T01:35:17Z。master session 轉述：由 master 代為合併，依據是使用者 2026-12-28 同意合併照舊由 master 代做、CI 全綠，以及 master 讀過 PR 描述，「待使用者決定」是「無」。**使用者沒有親自看過 PR**。
- **tree 比對**（這個 session 核對）：核准的 head 是 `e06f9a270a588752a0732eb2228b52d23b0350bb`，它與 `c05071c` 的 tree 都是 `b67de1e7b2bb9db2932f9e3e66929963d8f7ed1d`（`git rev-parse <commit>^{tree}`）。
- **CI**：`e06f9a2` 的 10 項檢查全部通過（Quality Gates 是 run 52425440470）。
- **master 的獨立核對**（master session 轉述，在 `e06f9a2` 的副本跑的，不是這個 session 看到的）：
  - 四個測試檔在上游網址下 355 通過，Vue 警告 0 則。這個 session 用 `--reporter=default` 量到的是 7 種既有警告各 232 則，`Cannot unmount` 0 則；兩個數字不同，沒有查明原因。這個環境的預設輸出會隱藏通過案例的 console，可能是量法不同。
  - 把 `SITE_ORIGIN` 設成 `https://ada.github.io/` 加上 `Plain-CTF`、`Borrowed-Range`、`Unnumbered`、`CTF-Solved`、`my-range` 各跑一次，都是 355 通過。
  - 把 S53 區塊的 `rowOf` 改成一律回第一列，`ChallengeList.test.ts` 紅 4 個。
  - 沒有核對的：補充審查的原文、真靶場的全套。
- **仍然存在的缺口**：老師寫的中文用到詞彙表的新造詞時，靶場的 CI 仍會紅（epic 0012 的 G3）；掃描清單第 5～8 項只留紀錄；沒有自動檢查防止以後的測試留下計時器。
- 票改為 `done`。M1～M4 都有證據，見上面各節。
