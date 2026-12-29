---
id: T-0093
title: "The glossary's corpus tests run only upstream"
epic: 0012-links-names-and-consent
status: done
blocked_by: []
---

## Context

A range named 「委託書挑戰賽」, or a page that uses one of the glossary's coined terms, fails one test of `tests/unit/site/glossary.test.ts` in its first CI run, and the message tells the teacher to edit upstream's
`GLOSSARY.md`. The rule is about upstream's own prose. Found by T-0092 (its scan, item 4) and measured there: one failed, 336 passed.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 5. This is the stage 1 input's G3. Rows: G1–G7.

## Deliverable

A teacher may use any word in the range's name and pages without a red CI run. Upstream's own CI goes on checking the glossary.

## Files

`tests/unit/site/glossary.test.ts`, `GLOSSARY.md` (the two paragraphs of G6), `tests/unit/site/glossary-range.test.ts` (new; added by the committee's eighth session, Q1).

## Acceptance criteria

- [ ] AC-1: G1–G7 as `traceability.md` states (closed by T-0097)

## Notes

- Uses `upstreamOnlySkipReason` and `upstreamOnlyTitle` as they are.
- G8, the whole suite in a range, is closed by T-0097, the last ticket that adds tests; run it here too for what this ticket changes.

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): the root suite in a range, in a terminal: G2, G3, G7 and G8 on a range made by `fork:init` with `--site-name` and `--primary-locale`, so that it has a `range.json`; G1 upstream. **Not covered:** a real range's CI, which would need a repository made for it

RP0 applies (`tests/`).

## Test plan (stage 5)

**Status: approved, revision 4** (2026-12-29). Settled by the committee's eighth session, `.proj.specs/0012-links-names-and-consent/committee/session8/decision-8.md`; its eleventh session (`committee/session11/decision-11.md`) added T2b, T3b, T8, T9 and the isolation of git's configuration. Relayed by the master session. Four members voted each time; neon was absent, its quota used up.

The change under test:

1. In `glossary.test.ts` the last `describe`, which holds the two corpus tests and nothing else, becomes `describe.skipIf(CORPUS_SKIP !== undefined)(upstreamOnlyTitle('<today's title>', CORPUS_SKIP), …)`, with `CORPUS_SKIP` from `upstreamOnlySkipReason` in the form `home-links.test.ts:171` uses. The two tests' names, tables and assertions stay byte for byte.
2. The corpus is read only where the two tests run (Q2), by a condition as in `source-layout.test.ts:89-93`. Upstream still fails when a file cannot be read.
3. The header comment and the two paragraphs of `GLOSSARY.md` say that the two tests run only upstream (G6).

Seam: S9, the root test suite in a range. All rows are in the new `tests/unit/site/glossary-range.test.ts`. T1–T5 and T7–T9 run the real `glossary.test.ts` in a child vitest on a small tree and read its JSON report. The tree copies only `glossary.test.ts` and `upstreamDecision.ts` and links `node_modules`; the test writes the rest: a `vitest.config.ts` with nothing but `include`, `GLOSSARY.md` (a coined term that the page uses, an uncoined term that nothing uses, an ordinary term that the page uses), one page, the interface strings, `package.json`, `range.json` where the row has one, and a `scripts/fork-init.ts` that exports only a made-up `UPSTREAM_SLUG`. `VITEST*`, `GITHUB_REPOSITORY` `GIT_*` and `WXL_EXPECT_UPSTREAM` are removed from the child's environment, and each row sets its own `GITHUB_REPOSITORY`. Git reads a configuration that the tree brings along, no system configuration, and does not look for a repository above the tree (`GIT_CEILING_DIRECTORIES`).

| # | Test intent | Matrix, AC | Boundary conditions | New rule? | Rewrites an existing assertion or file? |
|---|---|---|---|---|---|
| T1 | in a range, a page that uses the coined word fails nothing; exactly the cases of the corpus `describe` are skipped, with the range's reason in their full names; every other case passed | G2, G3; AC-1 | the word is in a heading and in the text; `GITHUB_REPOSITORY` unset | no | no assertion; changes the declaration in `glossary.test.ts` (in Files) |
| T2 | the same with `GITHUB_REPOSITORY` set to the teacher's repository, as in CI | G7; AC-1 | `range.json` present | no | no |
| T2b | a tree shaped like upstream with `GITHUB_REPOSITORY` set to the teacher's repository (set up by nobody yet): skipped, with the fork's reason | G4, G7; AC-1 | fails when the condition ignores `GITHUB_REPOSITORY` | no | no |
| T3 | a fork without `range.json`, whose manifest names another repository: as T1, with the fork's reason | G4; AC-1 | `GITHUB_REPOSITORY` unset | no | no |
| T3b | upstream's manifest, no `range.json`, not a git work tree, as in a downloaded ZIP: skipped, with the fork's reason | G4; AC-1 | `GITHUB_REPOSITORY` unset; fails when the work tree answer is hard-coded to true | no | no |
| T4 | **upstream still runs both tests**, as in CI: a tree shaped like upstream (no `range.json`, the manifest names the tree's own upstream, a git work tree), `GITHUB_REPOSITORY` set to it: no case is skipped, and exactly two fail, one for each direction of the rule | G1, G7; AC-1 | no title has `[skipped:` | no | no |
| T4b | the same tree with `GITHUB_REPOSITORY` unset, as on a maintainer's machine | G1; AC-1 | the decision goes through the manifest, the work tree and `range.json` | no | no |
| T5 | in a range, a digit in a definition and a repeated term still fail, each in its own test, while the corpus cases are skipped | G5; AC-1 | both faults in one run | no | no |
| T6 | `GLOSSARY.md`'s paragraph on the corpus, and the one that lists what is checked by machine, each contain 「只在上游自己的 repository 執行」; runs only upstream | G6; AC-1 | each paragraph is cut out by its first words; only the phrase is compared | **yes (fixed wording)**, approved by Q3 | changes `GLOSSARY.md` (in Files) |
| T7 | in a range with a page that cannot be read (a dangling link `broken.md`), the file loads and gives T1's result; on the tree shaped like upstream the same page fails the run | G2, D1; AC-1 | today: `ENOENT`, "no tests" | **yes**, approved by Q2 | no assertion; changes when `glossary.test.ts` reads the corpus (in Files) |
| T8 | the range and the tree shaped like upstream register the same cases: with the reason removed, the full names are equal | D1 ("every other test of the file runs everywhere"); AC-1 | the same glossary in both; does not see a case that returns early | no | no |
| T9 | a range that is a git work tree: as T1, with the range's reason | G2, G3; AC-1 | fails when `range.json` is looked up wrongly | no | no |
| — | the declaration passes its title through `upstreamOnlyTitle`: `upstream-guard.test.ts:653`, unchanged, scans every test file | AC-1 | — | no | no |

Order (`/tdd`): T1 red, then `skipIf`; T7 red, then the condition; T6 red, then the text. T2–T5 are green as soon as T1 is, so each is shown to fail by a mutation. The committee asks for three wrong ways of writing the condition, each of which T4 or T4b must catch: the manifest read from the wrong place, the work tree answer hard-coded, and an added "skip where there is no `range.json`".

Checked by reading, not by a test: the header comment of `glossary.test.ts` (G6).

Not covered by a test: G1's "for every entry" on the real glossary, and G2, G3, G7 on a range that `fork:init` made. Stage 8 runs them: upstream's checkout must show, for each direction of the corpus rule, how many cases ran and passed, and that none was skipped. `WXL_EXPECT_UPSTREAM` is no evidence for that: it compares only the decision, not whether these tests ran. G8 is closed by T-0097; stage 8 runs the whole suite on a range and on a fork for what this ticket changes. AC-1 therefore stays unchecked in this ticket.

## 給使用者（zh-TW）

**老師現在會遇到什麼**：老師的靶場名稱或說明頁裡，只要用到詞彙表標為新造詞的詞（例如「委託書」「一次嘗試」），第一次 CI 就會紅，訊息還叫老師去改上游的詞彙表。這張讓那兩個檢查只在上游執行。

**做完之後**：老師取什麼名字、寫什麼字，CI 都不會因為詞彙表變紅；學生看不到差別。詞彙表的其他檢查照跑。

**排程**：不用等別的票，可以最先做。

## Comments

### 2026-12-29 第 5 階段第一段：調查與重現（分支從 `efd25c3` 切；還沒改 `tests/` 與任何產品檔案）

**調查**

- 兩個語料測試是 `glossary.test.ts` 最後一個 `describe`（第 316 行起）的全部內容，所以標一次就夠，不必拆。目前共 337 個 case，語料佔 66 個（53 條詞各一個，加 13 個新造詞）。
- `upstreamOnlySkipReason` 的既有寫法是 `describe.skipIf(X !== undefined)(upstreamOnlyTitle(標題, X), …)`。`upstream-guard.test.ts:653` 會掃 `tests/` 底下每個 `*.test.ts`，條件用到 `upstreamOnlySkipReason` 而標題沒有經過 `upstreamOnlyTitle` 就失敗；`skipIf(...).each(...)` 不符合它要的形狀，所以標在 `describe`，理由出現在每個 case 的完整名稱裡。
- `describe.skipIf` 的內容在略過時仍會執行（`range-collection.test.ts:9-10` 也這樣說）。`collectCorpus()` 現在寫在內容裡，所以只加 `skipIf` 的話，靶場仍會把老師的每一頁讀一遍（Q2）。
- `GITHUB_REPOSITORY` 有值時單獨決定是不是上游；沒有值時看 manifest、git 工作目錄與 `range.json`。

**重現**（拋棄式 clone，`efd25c3`；`GITHUB_REPOSITORY` 未設）

```bash
pnpm fork:init --author Ada --repo ada/r --host github-pages --site-name '委託書挑戰賽'
```

```bash
pnpm vitest run tests/unit/site/glossary.test.ts
```

| 情況 | 結果 |
|---|---|
| clone，還沒 `fork:init` | 337 通過 |
| 上面的指令 | **1 失敗、336 通過**：`engagement brief（委託書） does not declare itself new while already in use`，訊息結尾是 `Remove the declaration.` |
| `--site-name '普通靶場' --primary-locale zh-TW` | 337 通過 |
| 同上，再於 `platform/zh-TW/challenge/door-is-open/index.md` 加「每一次嘗試都會留下紀錄。」 | **1 失敗、336 通過**：`attempt（一次嘗試）…` |
| 同上，`GITHUB_REPOSITORY=ada/r` | 同樣 1 失敗、336 通過 |
| 普通靶場，`platform/zh-TW/broken.md` 是斷掉的連結 | 整個檔案載入失敗（`ENOENT … stat`），`no tests` |

沒有 `--primary-locale` 時 `fork:init` 不寫 `range.json`，所以第一個指令做出來的是 G4（fork 的理由），不是 G2；第 8 階段的 G2 要加 `--primary-locale`，和 `traceability.md`「Stage 8」寫的一樣。

**原型**（只在拋棄式 clone 裡改，量數字用）

| 樹 | 結果 |
|---|---|
| 靶場，說明頁有「一次嘗試」 | 271 通過、66 略過，標題帶 range 的理由 |
| 同上，`GITHUB_REPOSITORY=ada/r` | 同上 |
| 拿掉 `range.json` | 271 通過、66 略過，標題帶 fork 的理由 |
| 同一棵樹，`GITHUB_REPOSITORY` 設成上游 | 1 失敗、336 通過、0 略過：規則在上游仍然會擋 |
| `GLOSSARY.md` 有數字定義與重複的詞 | 那兩個測試各自失敗，其他照跑 |
| 斷掉的連結，只加 `skipIf` | 仍然整個檔案載入失敗 |
| 斷掉的連結，`collectCorpus()` 移進 `beforeAll` | 271 通過、66 略過 |

計畫裡的小型假靶場也試過（詞彙表、頁面、介面字串、`package.json` 與只匯出 `UPSTREAM_SLUG` 的 `fork-init.ts` 都由測試自己寫）：子 vitest 每次約 0.4～0.7 秒；靶場略過、fork 略過、上游失敗三種結果都分得出來；用現在的 `glossary.test.ts` 跑是紅的；把條件改成不看 `GITHUB_REPOSITORY`，上游那一種從失敗變成略過，T4 抓得到。

**整套測試的基準**（同一個靶場加原型，本機沒有建 WASM）：141 失敗、7527 通過、152 略過。失敗只在 `ChallengeLayout*.test.ts` 四個檔案與 `challenge-keygen.test.ts`，訊息是找不到 `virtual_fs.js` 與 `Template WASM not found`；CI 會先跑 `pnpm wasm:build` 與 `challenge:keygen`。`glossary.test.ts` 沒有失敗。第 8 階段要先建 WASM 再量，才能說「整套通過」。
同一棵樹再放一個斷掉的連結：202 失敗，多出來的 61 個在 `page-list`、`challenge-data-loaders`、`config-base`、`range-collection` 四個檔案。

### 待委員會決定

**Q1：要不要有自動測試守住「在靶場會略過、在上游會執行」？** spec 沒有要求，票的 Files 也只列兩個檔案。

- A：不加。只靠第 8 階段手動跑。代價：以後有人拿掉 `skipIf`，上游 CI 是綠的，老師的第一次 CI 才紅，正是這張票要修的那種問題。
- B：在既有的 `range-collection.test.ts` 加 case。那個檔案的用途最接近。代價：改到票沒有列的既有檔案；它的樹是複製真實的 `platform`，要另寫一份小的。
- C（建議）：新檔案 `tests/unit/site/glossary-range.test.ts`，放 T1–T5。代價：多一個檔案（一樣不在票的 Files 裡），和 B 的檔案有約 20 行相近的準備程式，測試多約 3 秒。不動任何既有斷言。
- 反方檢查另提的混合法：略過的情形（G2、G3）交給 B 的檔案，只有 T4、T5 用假靶場。不建議：兩個檔案各證一半，而且 B 的樹複製老師真正的 `GLOSSARY.md`，老師改壞它時會多紅一個檔案。

**Q2：`collectCorpus()` 要不要移進 `beforeAll`？** 只加 `skipIf` 時，靶場仍會讀老師的每一頁；`platform/` 有讀不到的 `.md`（例如斷掉的連結），整個 `glossary.test.ts` 就載入失敗，嚴格說不符合 D1 的「其他測試在任何地方都執行」。

- A（建議）：不移，計畫裡不列。理由：那種靶場本來就有另外四個檔案、61 個測試失敗，少紅一個檔案幫不到老師；這不是用詞造成的，也不在 G1–G7 裡。
- B：移，加一列測試（標為新增規則）。代價：約三行加一個測試。原型確認可行；上游讀不到檔案時仍然是紅的。

**Q3：T6（`GLOSSARY.md` 兩段文字的檢查）要不要做成測試？** 建議要：S9 把 G6 列在「各自標成只在上游執行」的例子裡，讀起來是預期有測試。代價：以後改寫那兩段要保留那句話。

擬用的文字（G6）：

- 「語料範圍」那一點的結尾加：「**拿語料比對的兩個測試只在上游自己的 repository 執行**：靶場與 fork 的網站名稱、說明頁與文章可以用任何詞，包括這裡標成新造詞的。」
- 「機械檢查擋的也只有」那一段的結尾加：「其中拿語料比對的兩個測試（用語要有據、標成新造詞的不得已經在用）只在上游自己的 repository 執行，其餘在靶場與 fork 也照跑。」

### 沒有確認的事

- 真正的靶場在 GitHub 上的 CI（要另建 repository，spec 已列為不涵蓋）。
- 建好 WASM 之後的靶場整套測試：第 8 階段才跑。
- Windows：沒有跑。

### 反方檢查（`harness-challenger`，對計畫第 1 版）與處置

原文：`docs/reviews/test-plan-T-0093-challenge.md`。

| 意見 | 處置 |
|---|---|
| T2 的變異寫錯：有 `range.json` 時，忽略 `GITHUB_REPOSITORY` 不會讓 T2 變紅 | **成立，已改**。實測確認那個變異是 T4 抓到的；T2 改用「有值就當成上游」 |
| T4 的樹沒寫明有沒有 `range.json` | **成立，已改**：T4 用 T1 的樹，含 `range.json` 與別人的 manifest |
| 「假靶場不含老師的東西」不是真的：複製了 `.vitepress`、`scripts`、`package.json`，老師改介面字串可能讓 T4 變紅 | **成立，已改**：這些都由測試自己寫，實測可行；計畫寫明剩下哪幾個檔案是複製的 |
| 只複製 `scripts/fork-init.ts` 就夠，因為它只 import `node:*` 與 `yaml` | **前提不成立**：它在第 1996 行另有 `import('./generate-redirects.ts')`，只複製它時 vitest 載入失敗（實測）。改成自己寫一個只匯出 `UPSTREAM_SLUG` 的檔案 |
| T7（現在的 T6）沒寫明自己也要標成只在上游執行 | **成立，已改**：寫進那一列 |
| Q1 的 B 被低估，並漏了混合法 | **部分採納**：混合法列進 Q1，建議不變，理由寫在那裡 |
| C 超出票的 Files | **成立**：寫進 Q1，由委員會決定 |
| 擬用文字的「用語有據的那條」會讓人以為新造詞那個方向在靶場照跑 | **成立，已改**：兩句都寫「兩個測試」，第二句把兩個都說出來 |
| 語料 `describe` 的行號是 316，不是 318 | **成立，已改** |
| T4 只證明「判為上游時會跑」，沒證明「真的上游會被判為上游」；假靶場只有幾個詞，證不了「每一條詞」 | **成立，不加測試**：前者由 `upstream-guard.test.ts` 與 CI 的 `WXL_EXPECT_UPSTREAM` 守，後者由第 8 階段的 337 通過、0 略過證明；計畫原本就寫明 |
| 移進 `beforeAll` 可行而且合理 | 可行；但後來量到斷掉的連結本來就讓另外四個檔案失敗，所以建議改為不做（Q2） |

### 2026-12-29 計畫定案：委員會第八次會議的決議（由 master 轉述）

決議與各委員原文：`.proj.specs/0012-links-names-and-consent/committee/session8/`。主席、opus、astra、sol 四位出席；neon 因配額用完缺席。這是委員會的決議，不是使用者本人的回答。依據是使用者 2026-12-29 的原句（master 轉述）：「epic 0012 的 19 題都找你（主席）、opus、astra、sol、neon 開委員會進行審查，各自調查研究後，再討論、決議，都要留下紀錄。後面所有問題都一樣，直接做完 epic 0012」。

| 題 | 決議 |
|---|---|
| Q1 | 要：新增 `tests/unit/site/glossary-range.test.ts`（4：0）；Files 已補 |
| Q2 | **要改**（3：1，與這張票的建議相反）：語料測試被略過時不讀老師的頁面，上游讀不到檔案時仍然失敗；加一列測試（T7） |
| Q3 | 要（3：1）：只在上游執行，放在新檔案，只比對一小句 |

計畫修正六項，都寫進上面的 test plan 第 3 版：(1) T6 移到新檔案，解開它與 T1 的矛盾；(2) T4 的假樹改成上游的形狀，分成有、沒有 `GITHUB_REPOSITORY` 兩列；(3) 不拿 `WXL_EXPECT_UPSTREAM` 當「那兩個測試有執行」的證據；(4) 假樹自己寫 `vitest.config.ts`，不複製 setup 與 mocks，清掉外層的環境變數，上游名稱用虛構的；(5) T6 與 T7 標成新增規則；(6) `GLOSSARY.md` 擬用文字的三處修正，定稿見第 5 階段紀錄。

上面「待委員會決定」與反方檢查的處置保留當時的寫法；和這一節不同的地方以這一節為準（例如 `WXL_EXPECT_UPSTREAM` 的說法、Q2 的建議）。

**候選事項，不在這張票處理**：上游的 repository 若改名或搬到別的組織，而 `UPSTREAM_SLUG` 沒有同步，所有只在上游執行的測試會一起安靜略過，守門的檢查也照樣通過（opus 提出，推論，沒有實測）。

### 第 5 階段紀錄（commit `e0059cf`）

**紅→綠順序**

| 步 | 紅 | 綠 |
|---|---|---|
| T1 | 兩個方向各一個失敗（`alpha… does not declare…`、`beta… is in use…`） | `describe.skipIf` 加 `upstreamOnlyTitle` |
| T7（靶場） | `ENOENT … broken.md`，檔案載入失敗 | 被略過時不讀語料（一行條件式） |
| T6 | 兩段都沒有那一小句 | `GLOSSARY.md` 兩段 |

**偏離 `/tdd` 的地方**：T2、T3、T4、T4b、T5 與 T7 的上游那一半一寫就是綠的（T1、T7 的實作已經涵蓋），所以一次加入，各用下面的變異證明會紅。T2～T5 計畫寫明了；T7 的上游那一半計畫沒有預告。

**`GLOSSARY.md` 的定稿**

- 「語料範圍」：「**拿語料比對的兩個測試只在上游自己的 repository 執行**：靶場與 fork 的網站名稱、說明頁與文章寫到本表標成新造詞的詞，不會讓那裡的這兩個測試失敗；`_新造詞_` 說的是上游的文字，不是靶場的。」
- 「機械檢查擋的也只有」，接在「同一個詞不得出現兩次）。」之後：「上面這些檢查裡，用語有據的那條由兩個拿語料比對的測試守（沒標新造詞的要已經在用、標了的不得已經在用），它們只在上游自己的 repository 執行；其餘在靶場與 fork 也照跑。」

**變異**（`966c8e2`；確切改法與重跑：`python3 -I .proj.specs/0012-links-names-and-consent/review/mutate-T-0093.py`，在暫存副本裡跑，不動 checkout。`GLOSSARY.md` 那一列是在 `e0059cf` 手動刪掉那一小句）

| 變異 | 變紅的列 |
|---|---|
| M0 放回原本的 `describe(` | T1、T2、T2b、T3、T3b、T5、T7 靶場、T9 |
| **M1 manifest 從錯的地方讀**（第八次會議指定） | T4b、T7 上游、T8 |
| **M2 `isWorkTree` 寫死成 `false`**（第八次會議指定） | T4b、T7 上游、T8 |
| **M3 多加「沒有 `range.json` 就略過」**（第八次會議指定） | T4、T4b、T7 上游、T8 |
| M4 有設 `GITHUB_REPOSITORY` 就當成上游 | T2、T2b |
| M5 只看 `range.json` | T2b、T3、T3b |
| M6 `describe.skip` | T4、T4b |
| **M7 忽略 `GITHUB_REPOSITORY`**（Q4） | T2b |
| M8 連「definitions」那組也略過 | T1、T2、T2b、T3、T3b、T5、T7 靶場、T9 |
| M9 到處都讀語料 | T7 靶場 |
| M10 標題不帶理由 | T1、T2、T2b、T3、T3b、T5、T7 靶場、T9 |
| M11 永遠不讀語料 | T4、T4b、T7 上游 |
| M12 吞掉上游讀檔的錯誤 | T7 上游 |
| M13 其中一個方向改成 `it.skip.each` | T4、T4b |
| **M14 `isWorkTree` 寫死成 `true`**（Q4，第 6 階段審查找到） | T3b |
| **M15 一組測試在上游以外不註冊**（第十一次會議） | T8 |
| **M16 在 git 工作目錄裡把 `range.json` 判斷寫錯**（第十一次會議） | T9 |
| `GLOSSARY.md` 兩段各拿掉那一小句 | T6 對應的那一個 |

每一種都有案例變紅；不改任何東西時 0 個變紅。

**Coverage report**（沒有量測工具，填 not measured；證據是上面的變異）

| Seam | Tests | Measured coverage | AC | Uncovered, and why |
|---|---|---|---|---|
| S9，`glossary.test.ts` 在假樹裡 | T1、T2、T2b、T3、T3b、T4、T4b、T5、T7（兩個）、T8、T9，共 12 | not measured | AC-1：G1–G5、G7 | 測試內容裡提早 `return` 的寫法；縮小語料來源（假樹沒有介面字串與根目錄文件，原本就有的缺口）；「每一條詞都有案例」由第 8 階段證明 |
| S9，`GLOSSARY.md` 的文字 | T6，2 個 | not measured | AC-1：G6 | 測試檔開頭的說明只靠人讀 |

### 待委員會決定（階段 2；已由第十一次會議決定，見最後一節）

**Q4：要不要補兩列，擋住兩種還抓不到的寫錯方式？** 現在的實作兩種情況都會略過，是對的；缺的是日後改壞時的測試。兩種都是老師還沒跑 `fork:init`（manifest 仍是上游，沒有 `range.json`）、頁面寫到新造詞。

| 列 | 情境 | 抓得到的寫錯方式 | 改壞時誰會紅 |
|---|---|---|---|
| T2b | 上游形狀的樹，`GITHUB_REPOSITORY` 是老師的 repository | 忽略 `GITHUB_REPOSITORY` | 老師的 CI |
| T3b | manifest 是上游、不是 git 工作目錄（下載 ZIP），沒有設 `GITHUB_REPOSITORY` | `isWorkTree` 寫死成 `true` | 老師的本機 |

- A（建議）：兩列都補，共約六行，預期略過並帶 fork 的理由；屬於 G4、G7，不是新增規則。委員會要求的「把 `isWorkTree` 寫死」只驗了 `false`，`true` 要靠 T3b。
- B：不補。`upstream-guard.test.ts` 已經測判斷本身（`efd25c3` 的第 559 行起），漏的只有 `glossary.test.ts` 傳錯參數。

### 第 6 階段：code review

原文：`docs/reviews/code-review-T-0093.md`。兩軸都沒有 P0。修正在本節這個 commit，修正後重跑變異與測試（10 個案例通過）。

| 意見 | 處置 |
|---|---|
| Spec F1：`isWorkTree` 寫死成 `true` 全綠 | **實測成立**，加測試屬於計畫變更，列進 Q4 |
| Spec F2：Q4 的紀錄正確 | 確認，沒有動作 |
| Spec F3：檔頭 CAUGHT 清單沒寫只在上游（`traceability.md:369` 要求） | **已修** |
| Spec F4、Std S1：新檔開頭說「沒有別的東西來自這個 repository」不真 | **已修**：寫明 `node_modules` 的連結與 T6 這個例外 |
| Spec F5、Std M2：兩處註解仍寫「可以用任何詞」 | **已修** |
| Spec F6：上文說一條、下文說兩個測試 | **已修**：改成「那條由兩個測試守」 |
| Spec F7、Std M1：和「新造詞表示不在語料裡」的張力 | **已修**：補「說的是上游的文字，不是靶場的」 |
| Spec F8：「靶場與 fork」並列 | 不改：AC-1 與略過的理由都這樣並列，決議看過沒有要求改 |
| Spec F9：重新斷行會讓 T6 變紅 | **已修**：比對前去掉所有空白 |
| Spec F10（暫定 P1）：批准者不是使用者 | **紀錄已補**：使用者把 epic 0012 的問題交給委員會的原句 |
| Spec F11、Std S5：多清了 `GIT_*` 沒有寫 | **已補進計畫** |
| Spec F12：多了對 `scripts/fork-init.ts` 的依賴 | 不改：票規定照原樣用 helper，其他用它的測試檔也一樣。老師刪掉或改壞那個檔案時，`glossary.test.ts` 會載入失敗，列為已知 |
| Spec F13、F14、F16，Std S2、S3 | **紀錄已更正**；變異腳本收進 `review/` |
| Spec F15、Std W1：Windows 沒有驗證 | 照實列為沒有涵蓋；CI 的 Windows job 不跑這個檔案 |
| Std S4：Q4 未決就進第 6 階段、AC-1 沒勾 | Q4 不擋現有計畫；AC-1 要等 T-0097 的 G8，已寫明 |
| Std S6：反方檢查紀錄說「兩項」 | **已更正** |
| Std S7：子程序寫進真的 vitest 快取 | **實測成立，已修**：加 `--no-cache`，假樹的設定檔仍只有 `include` |
| Std W2、J5：沒有 git 時訊息看不懂 | **已修**：訊息帶出原因 |
| Std W3：`NODE_ENV`、`CI` 等照傳 | 不改：`glossary.test.ts` 不讀它們；註解改成準確的說法 |
| Std W4：`spawnSync` 沒有 timeout | **已修**：50 秒 |
| Std M3、M4、M5、J4：措辭、斷行、命名 | **已修** |
| Std J1：和 `range-collection.test.ts` 約 20 行相近 | 不改：委員會在 Q1 接受這個代價 |
| Std J2、J3、J6 | 不改：J2 是 Q3 的決議；J3 照 `upstream-guard.test.ts` 的寫法釘住文字；J6 有總數檢查 |

### 第 7 階段：安全審查

報告與兩份原文：`.proj.specs/0012-links-names-and-consent/review/security-T-0093.md`。10 個候選經獨立過濾後，沒有一個是這次引入、可以利用的缺陷。順手做了兩項加固：清理時先拿掉 `node_modules` 的連結；變異腳本遇到未 commit 的變更就拒絕執行。加固後（`ce25d2e`）重跑 15 種變異，結果和上表相同。

**Q5（待委員會決定）：`traceability.md` 的 TB1 要不要補一句？** TB1 的「不保護」寫的是 git「in the calls older than this epic」，沒有涵蓋「只在上游執行」的測試判斷也會在靶場根目錄啟動 `git`。在 base 就有 12 個測試檔這樣做，這張票多了兩個呼叫端，沒有新增風險。

- A（建議）：由下一次修訂 spec 的票補一句，這張票不動 `traceability.md`。
- B：不補。

### 第 8 階段：在終端機實跑（macOS，Node 24.22.3）

表面：根目錄測試，在上游的 checkout、靶場、fork 各跑一次（ADR-0010；`traceability.md`「Stage 8」的 G3 列）。靶場與 fork 是 `ae024ed` 的拋棄式 clone，建置產物從 checkout 複製，再各自跑 `pnpm challenge:keygen`。之後的 `ce25d2e` 只改了清理與變異腳本。

```bash
pnpm fork:init --author Ada --repo ada/r --host github-pages --site-name 委託書挑戰賽 --primary-locale zh-TW
```

fork 那棵少了 `--primary-locale`，所以沒有 `range.json`。兩棵的 `platform/zh-TW/index.md` 都有「委託書挑戰賽」，也都在 `platform/zh-TW/challenge/door-is-open/index.md` 加了「每一次嘗試都會留下紀錄。」

```bash
pnpm vitest run tests/unit/site/glossary.test.ts tests/unit/site/glossary-range.test.ts --reporter=json --outputFile=<檔案>
```

`glossary.test.ts` 的 337 個案例：

| 列 | 樹與環境 | 「已在用或宣告新造」53 個 | 「新造詞還沒在用」13 個 | 其他 271 個 | 結束碼 |
|---|---|---|---|---|---|
| G1 | 上游 checkout，沒有設 `GITHUB_REPOSITORY` | **53 通過、0 略過** | **13 通過、0 略過** | 通過 | 0 |
| G1、G7 | 上游 checkout，`GITHUB_REPOSITORY` 設成上游 | **53 通過、0 略過** | **13 通過、0 略過** | 通過 | 0 |
| G2、G3 | 靶場，有 `range.json` | 53 略過，range 的理由 | 13 略過，range 的理由 | 通過 | 0 |
| G7 | 靶場，`GITHUB_REPOSITORY=ada/r` | 同上 | 同上 | 通過 | 0 |
| G4 | fork，沒有 `range.json` | 53 略過，fork 的理由 | 13 略過，fork 的理由 | 通過 | 0 |

`glossary-range.test.ts`：上游 10 個通過；靶場與 fork 8 個通過、T6 的 2 個略過並帶理由。G5 由 T5 與階段 1 的原型證明，G6 由 T6 與人工讀過 `glossary.test.ts` 的檔頭證明。

**整套測試**

| 樹 | 結果 |
|---|---|
| 上游 checkout（`e0059cf`） | 157 個檔案、7943 通過、1 略過、0 失敗 |
| 靶場，`GITHUB_REPOSITORY=ada/r`（`ae024ed`） | 7672 通過、148 略過、**10 失敗，全部是逾時** |
| fork，`GITHUB_REPOSITORY=ada/r`（`ae024ed`） | 7673 通過、148 略過、**9 失敗，全部是逾時** |

指令是 `pnpm test --run`；靶場與 fork 兩棵同時跑，各加 `--maxWorkers=4`。**靶場與 fork 沒有一次跑完就全綠**：當時機器還有別的 session 在跑測試，load average 50～160（8 核心），一輪跑了 20 分鐘。失敗在 `page-list`、`config-base`、`redirects`、`challenge-keygen` 四個檔案，訊息是 `Test timed out in 5000ms` 與 `Hook timed out in 10000ms`；兩棵都沒有 `glossary` 的失敗。

之後在同樣兩棵樹重跑：`page-list`、`config-base`、`redirects` 三個檔案各 323 通過、21 略過；`challenge-keygen` 失敗的那兩個案例（`-t "keygen aborts, names the slug"`）都通過。所以每一個失敗過的案例都另外通過一次，沒有一個和這張票改的測試有關。`ce25d2e` 的 `glossary-range.test.ts` 也在兩棵樹各跑一次，和 `glossary.test.ts` 合計 279 通過、68 略過。

**RP0**（在 `create-wxl/`，先 `pnpm install --frozen-lockfile`）

- (a) `npm pkg get repository`：`type` 是 `git`，網址是根目錄 manifest 的網址，`directory` 是 `create-wxl`。
- (b) `node scripts/check-publish.mjs`：`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`，結束碼 1。沒有跑 `prepare-dist.mjs`。
- (c) [PR 的 CI](https://github.com/BrowserLaboratory/wxl-platform/pull/139)，`caf859d` 的 run `52451575141`：10 項全部通過，`test` 是 157 個檔案，含 `tests/unit/workflows/` 的測試；log 裡 `glossary.test.ts (337 tests)` 沒有略過數。之後的 commit 由各自的 CI 涵蓋，最後的 head 由回報與落地紀錄寫明。

**沒有涵蓋**：真正的靶場在 GitHub 上的 CI；Windows；Linux 只由 CI 跑上游的樹；G8 的其餘條件（改過的 `.gitignore`、skill 等）由 T-0097 收尾。

### 2026-12-29 委員會第十一次會議對 Q4、Q5 的決議（由 master 轉述）

決議與各委員原文：`.proj.specs/0012-links-names-and-consent/committee/session11/`。主席、opus、astra、sol 四位出席，neon 因配額用完缺席。

- **Q4：A**（4：0），T2b、T3b 都補。
- **Q5：A**（4：0），由 T-0094 補 TB1；這張票不改 spec。**候選事項：已交給 T-0094。**
- 一併決定：T3b 限制 git 往上找的範圍；加 T8（兩種樹的案例全名相同）與 T9（在 git 工作目錄裡的靶場）；git 的設定要真的隔離，並評估 `NODE_OPTIONS`；變異表、coverage 與案例總數同步。

計畫第 4 版已改在上面的 test plan。

### 第十一次會議各項的實作與實測（`966c8e2`）

`glossary-range.test.ts` 現在有 14 個案例：12 個在假樹裡跑，2 個是 T6。

| 項 | 做法與結果 |
|---|---|
| Q4：T2b、T3b | 已加；M7、M14 各由它們抓到 |
| 限制 git 往上找 | `GIT_CEILING_DIRECTORIES` 設成假樹的上層，**每一棵樹都設**，不只 T3b。實測：`TMPDIR` 放在一個 git 工作目錄裡，加之前 T3b 失敗，加之後 14 個通過 |
| 其餘測試到處都註冊 | T8；M15 由它抓到。提早 `return` 抓不到，列為已知限制 |
| 在 git 工作目錄裡的靶場 | T9；M16 由它抓到 |
| 隔離 git 的設定 | 和 `tests/__helpers__/preCommitRepo.ts` 的 `isolatedEnv` 同樣的做法：`HOME` 與 `GIT_CONFIG_GLOBAL` 指向假樹自己的設定，`GIT_CONFIG_NOSYSTEM=1`。沒有直接 import 它，因為那個模組是 hook 測試的輔助程式，假樹只需要這幾個變數。實測：全域設定壞掉時 `git init` 會以 128 結束；隔離之後，把壞掉的設定放在 `HOME` 或 `GIT_CONFIG_GLOBAL`，12 個都通過。T6 的 2 個會略過，因為父程序用既有的 helper 判斷上游，那一步仍讀機器的設定；這是所有只在上游執行的測試共同的行為 |
| `NODE_OPTIONS` | **清掉**。實測：`NODE_OPTIONS="--require ./x.cjs"`（相對路徑）在加之前讓 12 個案例失敗（`Cannot find module`），清掉之後 14 個通過。沒有看到副作用：子程序不連網，也不需要額外記憶體 |

四個新案例一寫就是綠的（實作本來就對），各由上面的變異證明會紅；隔離的部分是先重現成紅的再改。

**重跑第 8 階段的定向測試**（`966c8e2`，新的拋棄式 clone，同樣的 `fork:init`；`glossary`、`glossary-range`、`upstream-guard` 三個檔案）：靶場與 fork 各在沒有設 `GITHUB_REPOSITORY` 與 `GITHUB_REPOSITORY=ada/r` 下跑，四次都是 0 失敗；語料 53＋13 個略過並帶各自的理由，其他 271 個通過，`glossary-range` 12 個通過、T6 的 2 個略過。上游 checkout 473 通過、1 略過（`WXL_EXPECT_UPSTREAM` 沒有設）。靶場的整套測試沒有重跑，因為之後只改了 `glossary-range.test.ts` 與審查工具。

第 6、7 階段的審查對象是 `a1e3521` 與 `ae024ed`；`966c8e2` 的測試改動沒有再派審查者，由 master 的獨立核對涵蓋。

### 2026-12-29 — 落地

- **合併**：[PR #139](https://github.com/BrowserLaboratory/wxl-platform/pull/139) 以 squash 合併到 `main`，commit `ee9d5ef7797b8e721c97fb31dc7484217ed6349c`，時間 2026-12-29T05:30:45Z。master session 轉述：由 master 代為合併，依據是使用者 2026-12-28 同意合併照舊由 master 代做、CI 全綠，以及 master 讀過 PR 描述，「待委員會決定」是「無」。**使用者沒有親自看過 PR**。
- **tree 比對**（這個 session 核對）：核准的 head 是 `d3d2338a824559b17660d60a7866ac487feecd76`，它與 `ee9d5ef` 的 tree 都是 `bb38e657df48ceaf557243867da083a706c239f7`（`git rev-parse <commit>^{tree}`）。
- **CI，也是最後一次的 RP0 (c)**：`d3d2338` 的 10 項檢查全部通過（Quality Gates 是 run 52456033374）。`test` 是 157 個檔案、7940 通過、8 略過、0 失敗；log 裡 `glossary.test.ts (337 tests)` 與 `glossary-range.test.ts (14 tests)` 都沒有略過數，所以兩個語料測試在上游的 CI 有執行。合併後 `main` 的那次 CI（run 52456995518）寫這段時還在跑。
- **master 的獨立核對**（master session 轉述，在 `d3d2338` 的副本跑的，不是這個 session 看到的）：
  - 以上游的身分跑 `glossary.test.ts`、`glossary-range.test.ts`、`upstream-guard.test.ts`：473 通過、1 略過；略過的是 `WXL_EXPECT_UPSTREAM` 那一個，語料測試有執行。
  - 對 `glossary.test.ts` 自寫六種 mutation，`glossary-range.test.ts` 變紅的案例數：略過條件寫反 10、被略過時仍讀語料 1、`isWorkTree` 寫死 `true` 1、一律略過 2、`hasRangeJson` 寫死 `false` 6、另一組測試只在上游註冊 2。還原後 14 個全過。
  - 沒有核對的：真正的靶場整套測試；最後一輪測試改動（`966c8e2`）的 code review 與安全審查，這個 session 也沒有再派審查者。
- **AC-1 保持未勾**：G1–G7 都有證據，見上面各節；同一條 AC 還包含 G8，由 T-0097 收尾時一起勾。
- **仍然存在的缺口**：測試內容裡提早 `return`、縮小語料來源這兩種改壞的寫法抓不到；真正的靶場在 GitHub 上的 CI 與 Windows 沒有跑過 `glossary-range.test.ts`；上游改名而常數沒有同步的安靜略過是候選事項；TB1 的補句已交給 T-0094。
- 票改為 `done`。
