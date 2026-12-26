---
id: T-0085
title: "The upgrade says when the upstream version is not recorded, and that _redirects is regenerated"
epic: 0011-choosing-the-primary-locale
status: done
blocked_by: []
---

## Context

A range whose `range.json` holds only `primaryLocale` gets UP-E06, "range.json is invalid", though the
file is valid (R25, G5). And an `en` range meets a merge conflict in `_redirects`, a generated file, as
soon as upstream adds a challenge; report R4 says so only in a crossing run.

**Decisions to show the user, and have confirmed, before implementing:** D13, D14.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4. It also carries the UP-E06 sentence of C11, the `upstream` sentence of C2 and C12's note where C2, C5 and C11 need it. D13 does not depend on D10.

## Deliverable

UP-E04 covers a missing `range.json` and a missing `upstream`, with new texts. Report R4 gains its own
line when M12 handled `_redirects`. 0010 U143's test and the texts pinned for UP-E04 change with it.

## Files

`create-wxl/src/upgrade.mjs`, `create-wxl/src/upgrade-report.mjs`, `create-wxl/src/messages.mjs`, `README.md`, `README.en.md`; tests: `upgrade-base.test.mjs`, `upgrade-messages.test.mjs`, `upgrade-report.test.mjs`, `upgrade-move-report.test.mjs`.

**Shares files with:** T-0086, T-0087, T-0088 (READMEs), T-0087 (`messages.mjs`): ordered by `blocked_by`. None with T-0084.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [x] AC-11: U1–U8 (closed here)
- [x] AC-16: C5 (closed by T-0088)
- [x] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

No V row of its own (V4 runs in T-0088). Terminal, packed tarball: `upgrade` in a range with `{"primaryLocale":"en"}` prints UP-E04 in both languages.

## Test plan (stage 5)

Draft 3 (2026-12-26, after the challenger and the master session's list; see Comments), against `f2fc36f`.

**Settled (2026-12-27):** draft 3, by the master session under the user's standing authorization of 2026-11-15, restated 2026-12-26 for all of epic 0011; the user has not read
the plan itself. D13 and D14 were confirmed by the user. Both in Comments, 2026-12-27.

### Conventions

- Seam 0006-S1: `run(['upgrade', …], io, deps)` with real git, fixture archives and no network. Every
  expected message is a literal copied from `traceability.md` "Canonical strings", never built by calling
  `messages.mjs`.
- **NW** ("nothing written") is `expectNW` of `create-wxl/test/helpers/move-fixtures.mjs`: porcelain empty, `HEAD`, tree
  and `range.json` unchanged, no `create-wxl-upgrade-` directory left. It needs `captureBefore` before the run and a `tmpRoot` of the test's own;
  neither `makeDeps` nor U07 and U10 in `upgrade-base.test.mjs` has one, so U1 and U2 make theirs there. Without it the row would fail on the test's own set-up, not on the text. "Not downloaded": `fetchArchive` not called.
- **Red** says why the row fails on `f2fc36f`. **Guard** means the row already passes there, or passes as soon as
  the row before it is green; it is then shown able to fail by the named mutation (MU1–MU13 below; the prefix keeps them apart from the merge rows M4–M12), applied with
  Python and reverted.
- `P` is `platform/public/_redirects`. Its fixture texts, for U5–U8, with the result of `git merge-file` 2.54.0 measured on them:
  - `RB` (base): `# rules`, `/c/001 /a/ 302`, `/c/002 /b/ 302`, blank, `/c/:slug /challenge/:slug/ 302`, blank, `/zh-TW/guide/* /guide/:splat 302`.
  - `RT` (target): `RB` with `/c/003 /d/ 302` after `/c/002`.
  - `RO1` (range): `RB` with `/zh-TW/mine/* /mine/:splat 302` appended. Merge: exit 0, both additions present.
  - `RO2` (range): `RB` with `/zh-TW` before the target of rules 001 and 002, and without the last blank and rule. Merge: exit 1, one conflict block.
- `NEW` is the new R4 line, `D120` is 0010's, each in the run's language.
- U5–U8 use `withMoveRun` with `NT` (not crossing) or `LB` → `NT` (crossing) plus `P`, without a lockfile unless the row names one, in a new file
  `create-wxl/test/upgrade-redirects-line.test.mjs`.

### Table

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0006-S1 | **U1** (cycle 1). No record, no `--from`: one new text | `upgrade-base.test.mjs`, 0006 U07 rewritten in place, `en` and `zh-TW` | AC-11. stderr is exactly the canonical UP-E04 line and LF, stdout empty, exit 1, not downloaded, NW | Red: the old text |
| 0006-S1 | **U2** (cycle 2). A record without `upstream` is the same case | the same table as U1: `{"primaryLocale":"en"}` and `{}`, `en` and `zh-TW` | AC-11. As U1, the same literal | Red: UP-E06 `upstream` |
| 0006-S1 | **U2 on a legacy range** (cycle 2) | `upgrade-move-record.test.mjs`, 0010 U143 rewritten in place | AC-11. stderr exactly UP-E04 (`en`), stdout empty, exit 1, not downloaded, NW | Red: the test pins UP-E06 `upstream` |
| 0006-S1 | **U2 before 0006 D15** (cycle 2) | `upgrade-ignored-record.test.mjs`, new case beside (j): `{"primaryLocale":"en"}`, untracked and ignored, no `--from` | AC-11. UP-E04, not UP-E13; not downloaded; tree unchanged | Red: UP-E06. Same order as J2 and J4 before D15 |
| 0006-S1 | **U3** (cycle 3). A present, wrong `upstream` stays UP-E06 | `upgrade-base.test.mjs`, 0006 U10's `CASES`: add `null`, `5`, `[]` (token `upstream`) and `{}` (token `upstream.repository`) | AC-11. UP-E06 with the token, exit 1, not downloaded, tree unchanged | Guard, MU1. The ten wrong-field cases there already cover "with a wrong field" and stay |
| 0006-S1 | **U4** (cycle 3). `--from` supplies what is missing | `upgrade-move-record.test.mjs`; range = base = target = `NT`, `{"primaryLocale":"en"}`, `--from 3.0.0` | AC-11. Exit 0, stderr empty, no R3 line; `range.json` is exactly `{upstream: <target>, primaryLocale: "en"}`, two-space indent, LF; porcelain ` M range.json` | Guard, MU2 |
| 0006-S1 | **U5** (cycle 4). Clean merge of `P`: the new line | new file; `NT` × 3 with `RO1`/`RB`/`RT`; `pnpm-lock.yaml` changed only by the target; `en` and `zh-TW` | AC-11. `P` holds both additions and no marker; no R3 line; the R4 lines are exactly, in order: git status, resolve, `pnpm install`, `NEW`, build and test, commit | Red: no such line. Pins text, count, and place against its two neighbours |
| 0006-S1 | **U5, a moved range that is not crossing** (cycle 4) | the same, range = `NT` plus the stray page `platform/guide/mine.md` | AC-11. R6 lists one move; `NEW` once; `D120` absent | Guard, MU9: "crossing" is the base's layout, not the range's. No lockfile |
| 0006-S1 | **U6** (cycle 5). Conflicting merge | the same with `RO2`, no lockfile; `en` and `zh-TW` | AC-11. R3 is exactly one UP-A1 line naming `P`; `P` holds `<<<<<<< range`; R4 exactly: git status, resolve, 0006 D16's line, `NEW`, build and test, commit | Guard once U5 is green, MU5 |
| 0006-S1 | **U7** (cycle 6). `P` in every other merge row, with P-3 and P-5 for the pre-checks: thirteen cases, below | the same, no lockfile, `en` | AC-11. No stdout line contains `redirects:generate`, the case's own evidence below holds, and the fixture is checked first: `P` is in the base and target archives, with the stated bytes, exactly where the case says (for (a), (b), (d) and (h) the output alone could not tell a mis-built fixture) | Guard, MU3, MU4, MU10–MU12. Pre-checks not tested with `P`: P-4 (UP-A8), P-6 (UP-A10), P-8 (UP-A14), P-9 and P-10 (UP-A15); each leaves the path before the merge table, as P-3 and P-5 do |
| 0006-S1 | **U8** (cycle 7). Crossing and M12 on `P` | the same; range and base `LB`, target `NT`, `P` = `RO1` or `RO2`/`RB`/`RT`; `RO2` also in `zh-TW` | AC-11. The stdout lines containing `redirects:generate` are exactly `[D120]`, directly before build and test; with `RO2`, UP-A1 names `P` | Red after cycle 4, whose minimal code does not look at `crossing` yet; MU6 afterwards |
| 0006-S1 | **U8, a crossing run that moves nothing** (cycle 7) | the same; range `NT` + `RO1`, base `LB` + `RB`, target `NT` + `RT` (0010 U81's shape); `en` | AC-11. The stdout lines containing `redirects:generate` are exactly `[D120]`; the R6 lines are exactly `R6: moved to the locale-folder layout: 0 paths`; `P` holds both additions; no R3 line | Red with U8 after cycle 4; MU13 afterwards. Without it, a condition on "crossing and moved" would pass every other row and print both lines |
| 0005-S3 | **C5** (cycle 8) | `README.md`, `README.en.md`, the upgrade section | AC-16. Says: when both sides changed `P` differently, R4 says so, and the file is settled by `pnpm redirects:generate`, after the other conflicts, not by hand; the crossing sentence stays, and the text tells the two lines apart: a crossing run prints only its own, never both; the `--from` note covers no `range.json` and one without `upstream` | Read at stage 6; no test pins the upgrade section's sentences today |
| 0005-S3 | **C2**, the `upstream` sentence only (T-0088 closes the row) | both, "The setup record and the primary locale" | AC-16. The sentence stays and names UP-E04 | Read at stage 6. The other C2 sentences stay for T-0087 and T-0088 |
| 0005-S3 | **C11**, the UP-E06 sentence only (T-0088 closes the row) | both, "Moving to the locale folders" | AC-16. Says UP-E04; no "until epic 0011" in that sentence. `git grep -n "UP-E06" -- README.md README.en.md` prints nothing | Step 7 stays for T-0088 |
| 0005-S3 | **C12**, this ticket's sentences (T-0087 closes the row) | both, where the three rows above describe UP-E04 or the R4 line | AC-16. Say they need the create-wxl release after 4.0.0, because both commands take the published version | Read at stage 6 |
| 0005-S3 | **C10**, on what this ticket changes | `README.md` | AC-16. `python3 scripts/prose-audit/run.py README.md` reports no blocking finding | — |
| 0006-S1 | **Contract**: every other upgrade test stays as it is | create-wxl's suite | AC-11. 0006 U26, U72, U76 (exact R4 lists), 0010 U3, U9, U93, U138 pass unedited | U26's run holds a clean and a conflicting M12 on other paths |
| 0005-S3 | **Contract, documents**: the tests that read the READMEs stay as they are and stay green | `create-wxl/test/upstream-config.test.mjs` (U5: neither README holds `"upstream":`); `tests/unit/site/sentence-map.test.ts` (E1, Z1, E2, Z2 word for word) | AC-16. Both pass unedited after cycle 8 | The new sentences write the key as `upstream`, never as a JSON line, and leave E1 and Z1, the two "is generated from the challenges" sentences, alone |

**U7's cases** (`o` range, `b` base, `t` target; "—" means absent):

| Case | o / b / t | Row | Own evidence |
|---|---|---|---|
| (a) changed by nobody | `RB`/`RB`/`RB` | P-2 | bytes `RB`; `R2: updated 0 added 0 deleted 0` |
| (b) changed only by the range | `RO1`/`RB`/`RB` | P-2 | bytes `RO1`; the same R2 |
| (c) changed only by upstream | `RB`/`RB`/`RT` | M5 | bytes `RT`; `R2: updated 1 …` |
| (d) changed to the same bytes | `RT`/`RB`/`RT` | M4 | bytes `RT`; `R2: updated 0 …` |
| (e) deleted by the range | —/`RB`/`RT` | M7 | absent; UP-A5 names `P` |
| (f) deleted by upstream, changed by the range | `RO1`/`RB`/— | M8 | bytes `RO1`; UP-A3 names `P` |
| (g) absent from the base, different on both | `RO1`/—/`RT` | M9 | bytes `RO1`; UP-A4 names `P` |
| (h) deleted by upstream, unchanged in the range | `RB`/`RB`/— | M6 | absent; `R2: … deleted 1` |
| (i) added by upstream | —/—/`RT` | M5 | bytes `RT`; `R2: … added 1 …` |
| (j) binary: the target holds a NUL | `RO1`/`RB`/`RT`+NUL | M11 | bytes `RO1`; UP-A2 names `P` |
| (k) another file named `_redirects`, at the root, conflicts; `P` as (c) | — | M12 elsewhere | UP-A1 names `"_redirects"`; `P` is `RT` |
| (l) `P` is a tracked symbolic link (skipped on win32) | link/`RB`/`RT` | P-3 | still a link; UP-A7 names `P` |
| (m) `P` is untracked and ignored: the range's `.gitignore` gains `/platform/public/_redirects` | `RO1`/`RB`/`RT` | P-5 | `git ls-files` does not list `P` before the run; bytes `RO1`; UP-A9 names `P` |

(h)–(m) are not named by U7; they follow from D13's "when M12 handled". A range without the file on any side is every
existing report test. Not tested: `P` with CRLF line endings, because the line follows the merge row and 0006
U56 already covers how CRLF picks the row; an own `upstream` against an inherited one, because no JSON text can make the two differ.

### Mutations for the guards

| Id | Mutation | Must turn red |
|---|---|---|
| MU1 | "missing" tested as `upstream == null` | U3 `null` |
| MU2 | the missing-`upstream` refusal also runs with `--from` | U4 |
| MU3 | the line whenever `P` is written | U7 (c), (i) |
| MU4 | the line for any M12 path | U7 (k); 0006 U26 |
| MU5 | the line only for a clean merge | U6 |
| MU6 | `crossing` not looked at | U8 |
| MU7 | the line only when R3 holds UP-A1 for `P` | U5 |
| MU8 | the line after "build and test" | U5, U6 |
| MU9 | `crossing` replaced by "the range was moved" | U5, moved range |
| MU10 | the line whenever the plan holds any op for `P`, a delete included | U7 (h) |
| MU11 | the line decided from the three texts (`o` ≢ `b` and `b` ≢ `t`), not from the merge row | U7 (d), (e), (f), (g), (j), (l), (m) |
| MU12 | the line whenever the run is not crossing, or whenever the range changed `P` | U7 (a), (b) |
| MU13 | the line left out only when the run is crossing **and** the range was moved | U8, a crossing run that moves nothing |

### Cycles

1. U1: the two UP-E04 texts. 2. U2: the missing key, in three steps with one implementation: U2's own table
(red, then green), then U143's rewrite and the D15 case. Those two are run red on the unchanged code before the step's implementation. 3. U3, U4: guards. 4. U5: the plan marks
an M12 write, the report prints the line. 5. U6: guard. 6. U7: guards, one case at a time. 7. U8: not in a crossing run.
8. The READMEs.

### Existing tests that change

| Test | Change | Overridden contract it rests on (`traceability.md` "Overridden contracts") |
|---|---|---|
| `upgrade-move-record.test.mjs`, "U143: a record with only primaryLocale" | UP-E06 `upstream` → UP-E04; the title too | "0010 U143; 0006 J2, J4, U07 and the UP-E04 code row" (D14) |
| `upgrade-base.test.mjs`, U10 case "J4: missing upstream" (`{}`) | leaves `CASES`; becomes U2's `{}` | the same row, 0006 J4 |
| `upgrade-base.test.mjs`, "U07: no range.json, no --from -> UP-E04" | prefix and two fragments → the whole text, both languages, with U2's inputs | the same row, 0006 U07. Its present assertions would still pass; this is a tightening |

**No test pins UP-E04's old text word for word**: `git grep -nE "no range.json was found|always has a range" -- create-wxl/test tests` prints nothing.
So the ticket's sentence "the texts pinned for UP-E04 change with it" has no other test to apply to. No test's
expected R4 list or count changes, because no existing fixture has `P` (`git grep -n "public/_redirects" -- create-wxl/test` prints nothing);
0010 U138's "not crossing" cases assert only that D120's line is absent, which stays true.

### Corrections to this ticket's "Files"

- **Add `create-wxl/src/merge-plan.mjs`.** `buildReport` gets the merge's ops, and an M5 write and a clean M12 write look alike
  there apart from an own key `report`, which a clean M12 write carries with the value `undefined`. Testing for that key would do without this
  file, but it hangs the line on an accident of how the object is built, and a tidy-up of the ops would drop the line without a word in the code. The plan says it with an
  explicit mark instead. No other ticket of this epic names this file.
- **Add** `upgrade-move-record.test.mjs`, `upgrade-ignored-record.test.mjs` and the new `upgrade-redirects-line.test.mjs`.
- **Add** `.proj.specs/OPEN-QUESTIONS.md`: OQ-009's update, in a commit of its own (the user's decision, Comments 2026-12-27).
- `upgrade-messages.test.mjs`, `upgrade-report.test.mjs` and `upgrade-move-report.test.mjs` need no edit.
- Comments that become untrue change with the code: `upgrade.mjs` step 5 (J2, J4), `upgrade-report.mjs` "five conditional lines" (twice), `merge-plan.mjs`'s docstring of `planMerge`, which spells out the shape of an op, `upgrade-base.test.mjs`'s header.

### Stage 8

As above in "Stage 8", for both languages. npm 11 cannot run `npx --yes <tarball> upgrade` (`docs/agents/platform-notes.md`):
use `npx --yes --package <tarball> create-wxl upgrade`. **Not reachable on the real host:** the new R4 line. It needs a base and a target
whose `P` differ, and upstream's file has the same bytes at `v4.0.0` and at `f2fc36f` (D23 keeps them), and fixture branches
are out of bounds. The nearest evidence is the local run in Comments, repeated on the finished code and reported as local.

## 給使用者（zh-TW）

靶場的 `range.json` 只記了主語系時，升級現在會說檔案不合法。改成明說「沒有記下從哪一版上游建立，請用 `--from`」。兩邊都改過 `_redirects` 時，報告會多一行請老師重新產生，不要手動合併。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-26 — 階段 1：現在的 `upgrade` 實際輸出（`f2fc36f`）

做法：在暫存資料夾用 `run()`（`create-wxl/src/run.mjs`）、真的 git，和兩份 `git archive` 產生的壓縮檔執行，沒有連 npm registry 或 GitHub。base 是 `v4.0.0`（`b49efa7`）；target 是在 `v4.0.0` 上多一道 11 號題目的暫時 commit，版本號以 4.1.0 代入。靶場由 `create-wxl range --no-setup` 建立後 `git init`。這是本機模擬，不是 packed tarball，也不是第 8 階段的證據。

沒有 `range.json`（結束碼 1）：

```text
UP-E04: no range.json was found and no --from was given; pass --from <version> or --from <commit>, or run this in a range made with create-wxl, which always has a range.json.
UP-E04：找不到 range.json，也沒有帶 --from；請帶上 --from <version> 或 --from <commit>，或是在用 create-wxl 建出來的靶場（一定會有 range.json）裡執行。
```

`{"primaryLocale":"en"}`、`{}`、`{"upstream":null}` 三種內容，輸出都一樣（結束碼 1）：

```text
UP-E06: range.json is invalid ("upstream").
UP-E06：range.json 不合法（"upstream"）。
```

`en` 靶場、上游多一道題目：`platform/public/_redirects` 有一個衝突區塊，報告沒有提到 `pnpm redirects:generate`（結束碼 0）：

```text
R1: create-wxl "4.1.0"; base "4.0.0" (commit "b49efa7803b0798a65c591e974206987be0ce6a2"); target "4.1.0" (commit "881f556c3c505a1113ec62f43ebc09ca39b6f082")
R2: updated 0 added 5 deleted 0
R3: UP-A1: a conflict was written, marked with three labels (range, the base version, the target version). "platform/public/_redirects"
R4: run git status and git diff
R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items
R4: in a conflict block, the section after ||||||| is the text of the base version in R1; if that base is not the version the range came from, run the R5 commands first
R4: build and test
R4: commit
R5: to undo the whole upgrade before making other changes, run git checkout -- . && git clean -fd
```

```text
R1: create-wxl "4.1.0"；base 版本 "4.0.0"（commit "b49efa7803b0798a65c591e974206987be0ce6a2"）；target 版本 "4.1.0"（commit "881f556c3c505a1113ec62f43ebc09ca39b6f082"）
R2: 更新 0 新增 5 刪除 0
R3: UP-A1: 寫入了衝突標記，共三個標籤（range、base 版本、target 版本）。 "platform/public/_redirects"
R4: 執行 git status 與 git diff
R4: 處理上面的衝突標記（搜尋 <<<<<<<）與其他注意項目
R4: 衝突區塊裡 ||||||| 之後的段落是 R1 所列 base 版本的內容；如果這個 base 不是靶場原本所依據的版本，請先執行 R5 的指令
R4: build 並測試
R4: commit
R5: 如果要撤銷整個升級，請在做其他變更之前執行 git checkout -- . && git clean -fd
```

另外三次執行：

- 上面那次升級之後，在衝突還在的檔案上執行產生器：結束碼 0，衝突標記消失，11 號題目的規則是 `en` 的寫法。新的 R4 行所給的做法確實可行。
- `zh-TW` 靶場多一個自己的頂層資料夾（`platform/zh-TW/mine/`）：M12 合併乾淨，沒有 R3，報告同樣沒有提到產生器；這次合併的結果和產生器的輸出逐位元組相同。
- `{"primaryLocale":"en"}` 加 `--from 4.0.0`：結束碼 0，`range.json` 變成 `upstream` 在前、`primaryLocale` 照舊。所以 U4 現在就會過。

### 2026-12-26 — challenger 對 draft 1 的發現與處置

原文：`.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0085-challenge.md`。編號 F1–F16，沒有 P0 或 P1：五項是 P2（F1、F7、F11、F13、F15），其餘十一項是「站得住」。draft 2 已套用下列處置。

| 編號 | 發現 | 處置 |
|---|---|---|
| F1 | U7 的 (a)(b)(d)(h) 只看輸出，分不出 fixture 有沒有建對 | 採用：十二個案例都先檢查 base、target 壓縮檔裡有沒有 `P`、內容對不對 |
| F7 | `RO1`、`RO2` 的合併結果只在 git 2.54.0 量過 | 不改：U5、U6 自己就斷言「沒有標記」與「有標記」，CI 的 git 結果不同就會變紅；0006 U17 的 M12 fixture 也是這樣依賴 git |
| F11 | 不改 `merge-plan.mjs` 也做得到：看 op 有沒有自己的 `report` key | 部分採用：改掉「一定要改」的說法並寫明這個做法；仍用明確的標記，理由在「Corrections」 |
| F13 | C5 沒說清楚 R4 的兩行不會同時出現 | 採用：寫進 C5 的驗收條件 |
| F15 | 循環 2 把三個測試綁在一起 | 部分採用：寫明三組測試共用一個實作，先全部看紅，再一起轉綠 |
| F2–F6、F8–F10、F12、F14、F16 | 站得住 | 不改 |

自查另外改了兩處，challenger 沒有提到：

- mutation 原本編為 M1–M9，和合併表的列名 M4–M12 撞名，改為 MU。
- U7 的 (a)(b)(d)(e)(f)(g)(h)(j)(l) 原本沒有任何 mutation 能讓它變紅，補上 MU10–MU12。

### 2026-12-26 — master 的反例清單與處置（draft 3）

（下表的行號都指 `f2fc36f`，和 `8b383a4` 的程式相同。）master 派的獨立審查者讀 `8b383a4` 後列出 M-1 到 M-7。每一項都先對照程式確認，七項都成立並採用。這裡的 M-n 是清單編號，不是合併表的列。

| 編號 | 對照結果 | 處置 |
|---|---|---|
| M-1（P1） | 成立。`create-wxl/src/upgrade.mjs:716` 的 `crossing` 只看 base；0010 U81 做得出「跨版面但沒有搬家」。原本的 U8 兩邊都搬家，U5 的搬家案例又不是跨版面，所以分不出「跨版面」與「跨版面而且搬家」 | U8 多一列，加 MU13 |
| M-2（P2） | 成立。P-2 之後的前置檢查原本只有 P-3 有案例 | 補 (m)（P-5），改寫 U7 的說法，並列出沒測的 P-4、P-6、P-8、P-9、P-10 |
| M-3（P2） | 成立，但原因稍有不同：U5 的 `pnpm-lock.yaml` 在 base 也有，是 M5 的更新，不是新增。R2 的數字一樣會錯 | Conventions 與 U5 搬家列、U7 明寫沒有 lockfile |
| M-4（P2） | 成立，`traceability.md:509` 有這半句 | C12 補上理由 |
| M-5（P2） | 成立，兩個測試都實際讀過。`upstream-config.test.mjs` 不准兩份 README 出現 `"upstream":`；`sentence-map.test.ts` 逐字釘住 E1、Z1、E2、Z2 | 新增一列文件的 Contract：兩個測試不改，而且保持綠 |
| M-6（P2） | 成立。`makeDeps` 沒有預設的 `tmpRoot`，`expectNW` 會讀它 | Conventions 註明 U1、U2 要自己建 `tmpRoot`，並先呼叫 `captureBefore` |
| M-7（附記） | 成立。`merge-plan.mjs:391-396` 寫死了 op 的形狀 | 加進「Comments that become untrue」 |

數量：表從 17 列變 19 列，U7 從 12 個案例變 13 個，mutation 從 12 個變 13 個；循環仍是 8 個，要改寫的既有測試仍是 3 個。

### 2026-12-26 — 等使用者確認

- **D13**：兩邊都改過 `platform/public/_redirects`、而且改得不同時，報告的 R4 多一行，請老師重新產生這個檔，不要手動合併。跨版面升級仍只印 0010 D120 的那一行。合併方式不變。
- **D14**：沒帶 `--from` 時，沒有 `range.json` 和 `range.json` 沒有 `upstream` 都回報 UP-E04，用同一段新文字。`upstream` 存在但格式錯，仍是 UP-E06。

### 2026-12-27 — test plan 定案，D13、D14 由使用者確認

- **test plan**：第 3 稿（`cdf3418`）由 master session 依使用者的常設授權定案。使用者沒有親自看過 test plan。
- **D13、D14**：由 master session 轉述，不是使用者直接在這個 session 說的。master 在 2026-12-26 列出五項並問：「第 1～4 項都照我的建議，並且可以刪掉 `frosty-merkle-0a3de1` worktree 嗎？」第 1 項是「D13、D14 照 spec（T-0085）」，並寫明代價：D13 在合併乾淨、內容已正確時也會多一行；D14 的訊息不會指出是沒有 `range.json` 還是沒有 `upstream`。使用者 2026-12-27 回答：「都照建議並刪除」。
- **OQ-009**：同一次回答的第 4 項，記在 `.proj.specs/OPEN-QUESTIONS.md`。下面的 coverage report table 因此填「not measured」。

### 2026-12-27 — 第 5 階段：紅綠紀錄

環境：macOS、Node v24.22.3、git 2.54.0、vitest 4.1.6，開始時資料碟剩 13 GiB。動工前的基準（`cdf3418`）：create-wxl 套件 1234 通過、2 略過、0 失敗；master 的交辦說明說會失敗的「on win32, finds git.exe …」在這台機器的這個環境通過。

| 循環 | 紅 | 綠 |
|---|---|---|
| 1（U1） | 2 個失敗：印出舊文字 | `upgrade-base` 33 個全過 |
| 2（U2、U143、D15 案例） | 6 個失敗，都是印出 UP-E06 而不是 UP-E04 | 三個檔案 65 個全過 |
| 3（U3、U4） | 一開始就過（guard） | 56 個全過；MU1、MU2 |
| 4（U5） | 2 個失敗：R4 少一行（5 行對 6 行） | 2 個全過；搬家案例一開始就過（MU9） |
| 5（U6） | 一開始就過（guard） | 5 個全過；MU5 |
| 6（U7，13 個案例） | 一開始就過（guard） | 18 個全過；MU3、MU4、MU10–MU12 |
| 7（U8，4 個案例） | 4 個失敗：兩行都印出來 | 22 個全過；MU6、MU13 |
| 8（README） | 沒有自動化測試 | `git grep -n "UP-E06" -- README.md README.en.md` 沒有輸出；prose audit 0 個 blocking、8 個 advisory |

紅燈與綠燈的重現：把 `create-wxl/src` 還原到 `cdf3418`（`git checkout cdf3418 -- create-wxl/src`），在 `create-wxl/` 執行 `npx vitest run test/upgrade-base.test.mjs test/upgrade-move-record.test.mjs test/upgrade-ignored-record.test.mjs test/upgrade-redirects-line.test.mjs`；再還原回來執行一次。循環 7 的紅只在循環 4 的程式上出現，之後由 MU6 重現。

**Mutation**：13 個都用 Python 套用，確認檔案的 SHA-256 變了、看到指名的列轉紅，再還原並確認雜湊相同。

| Id | 實際轉紅 |
|---|---|
| MU1 | U3 `null` |
| MU2 | U4；0010 U90 (4) |
| MU3 | U7 (c)、(i)、(k) |
| MU4 | U7 (k)；0006 U26 兩個語言 |
| MU5 | U6 兩個語言 |
| MU6 | U8 四個案例 |
| MU7 | U5 三個案例 |
| MU8 | U5、U6 各兩個語言 |
| MU9 | U5 的搬家案例；U8 沒有搬家的案例 |
| MU10 | U7 (c)、(h)、(i)、(k) |
| MU11 | U7 (d)、(e)、(f)、(g)、(j)、(l)、(m) |
| MU12 | 拆成兩個執行。「不是跨版面就印」：U7 十三個案例全部；「靶場改過就印」：U7 (b)、(d)、(e)、(f)、(g)、(j)、(l)、(m) |
| MU13 | 只有 U8 沒有搬家的案例 |

MU9 第一次套用時用了沒有定義的變數，22 個測試全部因 `ReferenceError` 失敗，不算數；上表是改正後重做的結果。

### 2026-12-27 — Coverage report（第 5 階段結束）

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0006-S1, step 5 | `upgrade-base` U1, U2 (6), U3 (4 new, 11 kept); `upgrade-move-record` U143, U4; `upgrade-ignored-record` (n) | not measured (OQ-009); MU1, MU2 | AC-11 | — |
| 0006-S1, report R4 | `upgrade-redirects-line` U5 (3), U6 (2), U7 (13), U8 (4) | not measured; MU3–MU13 | AC-11 | `P` under P-4, P-6, P-8, P-9, P-10; `P` with CRLF: the plan says why. (l) is skipped on win32 |
| 0005-S3, documents | `upstream-config.test.mjs`, `sentence-map.test.ts`, unedited | not applicable | AC-16 (C5; parts of C2, C10, C11, C12) | what the new sentences say: read at stage 6 |

套件（HEAD `e3d1ea0`）：create-wxl 1266 通過、2 略過、0 失敗；根目錄只跑讀 README、GLOSSARY 或 `messages.mjs` 的 9 個檔案，2911 通過、1 略過、0 失敗。根目錄全套由 CI 跑。

### 2026-12-27 — 第 6 階段：code review 與處置

原文：`.proj.specs/0011-choosing-the-primary-locale/review/code-review-T-0085.md`（範圍 `f2fc36f..e167761`）。Standards 25 項（medium 3、low 22），Spec 15 項（都是 low），沒有 high。只做一輪修正。處置由這個 session 決定，要列給使用者看；「不改」的每一項都寫了理由。

| 發現 | 處置 |
|---|---|
| S1（medium） | 修正。mutation 的腳本與執行方式存進 `review/mutations-T-0085.md`，並從那份檔案重跑；套件指令列在下面。動工前的觀察用的是暫時 commit，**無法照原樣重現**；第 8 階段的紀錄會附上能重做的步驟 |
| S3＝F9（medium） | 修正：刪掉「Not approved yet」 |
| S6＝F3（medium） | 修正：README 改說「停在 UP-E04」這個行為需要新的發布版，不是錯誤碼本身 |
| S2、S4、S10、S11 | 修正：補上行號的 commit、授權日期；F15 的處置改為「部分採用」；改掉撞名的詞。「階段 1」是 master 的說法，保留 |
| S5 | 不改紀錄，**列給使用者**：D13、D14 的確認是一次回答五項裡的一項，而且由 master 轉述 |
| S7＝F1 | 修正：中文改成舉例 |
| S8 | 試過、範圍不變：把這張票與 `review/` 的三份檔案一起交給 `scripts/prose-audit/run.py`，它只掃了 `README.md`（0 個 blocking、9 個 advisory），因為 `.proj.*` 不在它的對外文件範圍裡 |
| S9 | 修正三處用語，並在檔頭寫明 |
| J1、J2、J4、J7、J8、J11、J13、F8、F14 | 修正：註解、檔頭與排列 |
| F7 | 修正：U8 的乾淨案例加上合併後的內容 |
| F4 | 修正：README 寫明不管哪一種升級都不要手動合併 |
| F11、F12、F13 | 修正：Context、下面的檔案清單、Files |
| J14＝F10 | 不改：勾選是實作者的判斷，C5 的句子已在這個階段由兩軸讀過，發現也已修正 |
| F15 | 第 8 階段處理 |
| F2 | 不改：那幾句只談 `pnpm range:upgrade`，單數才正確；兩個指令都談的那一點照 C12 寫 |
| F5 | 不改：README 用的是 D13 自己的說法，差別只在 base 沒有這個檔或檔案是二進位等情況 |
| F6 | 不改：只寫 `--from <版本>` 是既有的說法，不在這張票的列裡 |
| J3、J5、J6、J9、J10 | 不改：只關係到程式品質，不影響行為；J9 的重複是 test plan 規定的 |
| J12 | 不改：worktree 名稱在 master 的問題原句裡，引用要逐字 |

循環紀錄補充（F12）：循環 3 跑的是 `upgrade-base` 與 `upgrade-move-record`，所以總數比循環 2 少；循環 4 是先寫兩個語言的測試、轉綠之後，再加搬家案例。

修正後重跑（在 repo 根目錄，資料碟剩 13 GiB）：

- `pnpm --dir create-wxl test`（分成 `--shard=1/2`、`--shard=2/2` 兩份執行）：1266 通過、2 略過、0 失敗。
- `npx vitest run tests/unit/site/{sentence-map,glossary,redirects,redirects-generated,source-layout}.test.ts tests/unit/scripts/{upstream-guard,fork-init}.test.ts tests/unit/i18n/page-list.test.ts tests/unit/workflows/toolchain-parity.test.ts`：2911 通過、1 略過、0 失敗。
- 14 次 mutation 執行都轉紅並還原，轉紅的列和上面的表相同。

**Spec 勘誤**（不在這張票改，交給 master）：0011 的「Overridden contracts」沒寫明 0006 UP-E04 那列的「a range made with create-wxl has `range.json`」一併取消；U2 與 U3 的 `{}` 意思不同；D13 括號裡的簡述也涵蓋 M9、M11；C12 的 both commands 用在只提一個指令的句子不通；V4 的 `npx` 寫法在 npm 11 不能用；跨版面又有衝突時，0010 D120 的那一行沒有提醒不要手動合併；U7 的輸入欄沒列 M5、M6、M11 與前置檢查。

### 2026-12-27 — 第 7 階段：security review

報告：`.proj.specs/0011-choosing-the-primary-locale/review/security-T-0085.md`，讀的 commit 是 `65958ea`（第 6 階段修正之後）。10 個候選都是 Low，獨立審查後沒有確認的弱點。C8、C9 是紀錄裡 mutation 腳本的衛生問題，已改好並重跑：14 次執行轉紅的列和修改前相同，`git diff --exit-code -- src` 為 0。產品程式與測試在 `65958ea` 之後沒有再變。

### 2026-12-27 — 第 8 階段與 RP0

紀錄：`.proj.specs/0011-choosing-the-primary-locale/review/stage8-T-0085.md`。表面是 terminal，用 `65958ea` 打包的 tarball（SHA-256 `dc7daed9…75dbed`）。

- 真的從 codeload 下載：`{"primaryLocale":"en"}` 加 `--from 4.0.0`（通過）；3.1.1 的靶場跨版面、`_redirects` 有衝突，只印 0010 D120 那一行（通過）。
- 不需要下載：UP-E04 兩種情況、UP-E06 一種情況，中英都通過，沒有寫入。
- **本機壓縮檔**：新的 R4 行，衝突（中英）與乾淨合併都通過；照那一行重新產生後，衝突標記消失。這一行現在沒辦法在真實 host 上觸發，原因寫在紀錄裡。
- RP0：(a) `repository` 正確；(b) `check-publish.mjs` exit 1，`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`；(c) PR 的 CI，見下一段。

提醒 T-0088：V4 要用 `npx --yes --package <tarball> create-wxl upgrade`。

### 2026-12-27 — 落地

- **合併**：[PR #115](https://github.com/BrowserLaboratory/wxl-platform/pull/115) 以 squash 合併到 `main`，commit `7e7aa95c08df963a346c29f7f42535de84f964be`，時間 2026-12-26T19:08:18Z。由 master session 依使用者的常設授權（2026-11-15，2026-12-26 重申涵蓋整個 epic 0011）合併，要列給使用者看。
- **tree 比對**：核准的 head `de601a9d932fad099ec07edd2376fe7278a2f7dc` 與 `7e7aa95c` 的 tree 都是 `3eb99199a18b320b20564612d91b42bac41285a5`（`git rev-parse <commit>^{tree}`），`git diff --stat de601a9 7e7aa95c` 沒有輸出。
- **CI 與 RP0 (c)**：PR 在 `de601a9` 的 10 項檢查全部通過（`gh pr checks 115`；Quality Gates 是 run 51993876203），這就是 `docs/agents/release.md` 的 RP0 (c)，所以 RP0 的 (a)、(b)、(c) 都齊了。根目錄全套在 `test` job：155 個檔案，7523 通過、8 略過，含 `tests/unit/workflows/`。`main` 在 `7e7aa95c` 的 push CI（run 51994725792）在寫這段時還在跑，結果沒有記在這裡。
- **各作業系統的 create-wxl 套件**（同一個 run 的 `fork-init-cross-os`）：macOS 1266 通過、2 略過；Ubuntu（Node 22 與 24）各 1262 通過、6 略過；Windows 1219 通過、48 略過。`upgrade-redirects-line.test.mjs` 在 macOS 與 Ubuntu 是 22 個全跑，Windows 略過 1 個，也就是 U7 (l) 的符號連結案例，和 test plan 寫的相同。
- **master 的獨立核對**（master session 轉述，不是這個 session 看到的）：讀過產品程式的 diff；在自己的副本重跑 create-wxl 套件，1266 通過、2 略過；三個自寫的 mutation——拿掉 `!crossing`、把 `op.merged` 放寬成任何寫入、把 `upstream: null` 當成沒有 upstream——分別讓 4、3、1 個測試轉紅。
- 票改為 `done`。留給別張票的：C2、C11 由 T-0088 收尾，C12 由 T-0087 收尾；第 6 階段列出的 spec 勘誤交給 master。
