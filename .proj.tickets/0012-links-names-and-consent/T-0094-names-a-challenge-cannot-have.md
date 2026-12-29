---
id: T-0094
title: "A challenge whose name cannot work is refused or reported"
epic: 0012-links-names-and-consent
status: processing
blocked_by: []
---

## Context

A challenge called `dist` passes every check and its page is a 404. One called `logs`, `coverage`, `temp` or eight other names is ignored by git and never reaches the commit. A challenge whose `src/` holds an ignored file or a link packs something locally that the published site does not have.
Sources: C-03 of epic 0011's candidate list, `.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md` section 1, and `review/measure-git-answers.md`.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 5. This is the stage 1 input's F2. Rows: N1–N24, N26–N48.

## Deliverable

Creating such a challenge is refused at once, with the reason. An existing one is reported with what to do; after the rename its printed numbers go on working. Without git, creating goes on and says what was not checked.

## Files

- `.vitepress/challenge/` (the name function and the reserved names), `.vitepress/source-layout.ts`, `.vitepress/pageList.ts`; `scripts/create-challenge.ts`, `create-translation.ts`, `challenge-validate.ts`, `challenge-numbers.ts`, `challenge-utils.ts`, `generate-redirects.ts`, and a new module for asking git.
- `.vitepress/layout-error.ts`: the plain form and relayed text are added here **with today's escape set**, because GI1–GI4 and NM4 need them; T-0097 widens the set.
- `create-wxl/src/git-runner.mjs`: a comment only.
- Their tests; `.github/workflows/quality-gates.yml`, whose Windows job runs N14, N23's Windows cases and N48, with the tests that pin that workflow; `tests/pre-commit-sh.test.ts` (the S2 case that the spec overrides); `README.md`, `README.en.md` (this ticket's part of X-1).

## Acceptance criteria

- [ ] AC-2: N1–N4 as `traceability.md` states (closed here)
- [ ] AC-3: N2, N5–N13, N40–N42, N47 as `traceability.md` states (closed here)
- [ ] AC-4: N14–N24, N43, N48 as `traceability.md` states (closed by T-0097)
- [ ] AC-5: N26, N36–N37 as `traceability.md` states (closed here)
- [ ] AC-6: N27–N35, N38–N39, N44–N46 as `traceability.md` states (closed here)

## Notes

- `create-wxl/` ships copies of the generator and its modules: N42 and the packing are checked with a packed package.
- The hashes and the copies change, so teachers get this with the next release.
- N25 is closed by T-0097.
- `create-wxl/src/git-runner.mjs` keeps its looser rule for finding git (the committee's Q11, three to two; a candidate ticket). A comment in it and one in the new module say that the two differ, and how.
- `create:challenge`'s header and the skills must not say that exit status 1 always means nothing was written (T-0040: a failure during the writes ends with 1 as well). The same holds for T-0096's skill texts.
- Whose rule it is, is one pure function shared by GI1 and GI4 (the committee's Q14, `committee/session7/decision-7.md`; N16, N21, N32, N48). `review/prototype-rule-source.mjs` is a prototype of it, `review/measure-rule-source.sh` the measurement. On CI's Windows job N14 runs it with git's own paths.
- D4's exception reads the number of a reserved name: `slugsUnder` and `readChallengeNumber` follow links today and both change (N41, N47). The generator goes on collecting folder names without that filter, so that a linked `dist` is still refused.
- Rows that the committee's fifth resolution added or changed, without an adversarial review: N16, N21–N24, N32, N41, N46, N47; on the seventh, N48 and again N16, N21, N22, N32, N43. git prints `info/exclude` as an absolute path in a linked worktree, so an absolute source alone does not make a rule the teacher's global one (`review/measure-git-answers.md`).

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): commands in a terminal; one local build in a browser: N1, N2, N5, N9, N12–N14, N16, N19–N22, N27–N29, N32, N41; on CI's Windows job N14, N23's Windows cases and N48; create-wxl's own tests, and its `upgrade` once from the packed package, because a comment in `git-runner.mjs` changes, with a check that nothing but the comment did; the page of a renamed challenge opens at its new address, its Browser panel open. **Not covered:** the numbered short link on Cloudflare itself; the text of `_redirects` is compared instead

RP0 applies (`create-wxl/`, `.github/workflows/`, `scripts/`, `tests/`).

## Test plan (stage 5)

Status: **draft for the master**, 2026-12-29. No test and no product code is written before it is settled. TQ1–TQ8 are the questions in `.proj.specs/0012-links-names-and-consent/review/T-0094-questions.md`; rows that rest on one are written as its recommendation says.

**New rule**: ★ states something the spec does not (goes to the committee). **Existing tests**: what an existing assertion or fixture has to change; "(override)" when the spec's table already lists it. No row deletes a file. What this ticket adds to the commands only reads and refuses; `_redirects` is regenerated as today.

**Red first.** Each group P1–G9 is one behaviour, seen red on its first case alone (the one in *italics*) and then green. The other cases of a group are shown to catch something by a mutation named in the ticket, or by failing on the code of `efd25c3`.

### Interface that later tickets use

| Module | Exports |
|---|---|
| `.vitepress/challenge/challengeName.ts` (new, no `node:` import) | `RESERVED_NAMES`, `challengeNameFault(name)`: `'grammar' \| 'reserved' \| undefined`, `reservedNameText(name)` (NM1), `renameText(name)` (NM3) |
| `.vitepress/layout-error.ts` | `plainForm(value)`, `relayedText(text)`, today's escape set; T-0097 widens it in one place |
| `scripts/ask-git.ts` (new) | `findGit(look)`, `askGit(root, paths, runner?)` → `clear`, `ignored`, `not checked`, `failed`; `whoseRule(input, pathFunctions)`; the texts GI1–GI3 and the parts GI4 shares |
| `scripts/challenge-utils.ts` | `scanSourceFiles(srcDir, isExcluded)` → files and links, by `lstat` |

`RunDeps.git` (both creating commands) and a last optional parameter of `validateChallenge` take the runner (S1, S2).

### First half: names

| # | Seam | Test intent | Test file | Rows, AC | Boundary conditions | New rule | Existing tests |
|---|---|---|---|---|---|---|---|
| P1 | name function | The function tells the two faults apart; the constant is the one source of the layout check, the page list and the name rule | `tests/unit/challenge/challenge-name.test.ts` (new), `source-layout`, `page-list`, create-wxl `layout-move` | N3, N4, N11; AC-2, AC-3 | *`dist`*; `Dist`, `node_modules` (grammar comes first), `dist-1`, `a-dist`, `distx`, `build`, `out`, the empty name, a name with LF; a second reserved name put into the constant shows up in every text and is left out by all three places that spell the names today, `mdFilesBeneath` included (a folder named like a locale inside a locale folder) | | — |
| P2 | S1 | `create:challenge` refuses `dist` | `create-challenge-run` | N1, N3, N4; AC-2 | *`dist`*: whole stderr NM2, exit 1, tree unchanged, the git runner not called; the accepted names of P1 are created | | — |
| P3 | S1 | `create:translation` refuses `dist` and reads nothing | `create-translation-run` | N2; AC-2, AC-3 | *declaration there*; not there; the primary brief folder a link to a folder outside with a FIFO as `index.md` (own process, ended after 10 s) | | T15 (1), T15 (4) twice: from "cannot tell" to NM2 (override); T15's text gets a test with an injected error |
| P4 | S2 | `challenge:validate`: check `name` first; for a reserved name the only one | `challenge-validate` | N5; AC-3 | *`dist` with a sound declaration*; only a brief; `platform/challenge/dist` a link to a folder with a FIFO as `challenge.yaml`; a dangling link; a locale's `dist` folder a link; a linked folder of another name is discovered as little as today; `Foo` (`name` fails, the rest runs); a valid name passes with its slug; the command's exit status 1 | ★ interpretation 5 | Y2, Y32: `name` before `declaration` (override) |
| P5 | S3 | The generator refuses `dist` with NM5, before it reads a declaration | `redirects`, `redirects-generated` | N6, N40; AC-3 | *a declaration*; only a brief; together with a grammar fault and a number-equals-slug fault, sorted; `challenge.yaml` a link outside; the folder itself a link; a FIFO behind it | ★ interpretation 5 | — |
| P6 | all entries | One test runs the entries of D3 with `dist` and `Foo` | `tests/unit/scripts/name-rule-entries.test.ts` (new) | N10, N9; AC-3 | *the six entries*, `--staged` in a real repository; `fork:init --primary-locale` prints A11 with NM5 and writes nothing | | the file lists of `localeCliFixture` and `preCommitRepo` gain the new modules |
| P7 | S5 | The hook | `pre-commit-sh`, `challenge-lint-staged` | N7, N8; AC-3 | *forced into the index*; only in the working tree: the commit goes through; `dist` without `challenge.yaml` gets NM4, `Foo` without it today's text; a removed `dist` is `(removed)` | ★ interpretation 6 | — |
| P8a | numbering | The number of `dist` still counts | `challenge-numbers`, `create-challenge-run`, `challenge-validate` | N41; AC-3 | *7 is the highest, `foo` gets 8*; both hold 7 and the numbering names both; readable without `number`: reported as today | ★ interpretation 3 | — |
| P8b | numbering | A declaration of `dist` that is no readable regular file is left out | `challenge-numbers`, `create-challenge-run`, `challenge-validate` | N47; AC-3 | *`challenge.yaml` a link to a file with a number*: not counted, no `has no number`; a FIFO (own process, ended after 10 s), a folder, mode 000, not YAML, in a linked folder; the same states under another name are read and reported as today; `.archive/` as today | ★ interpretation 4 | — |
| P9 | S3, whole tree | After the rename nothing refuses | `name-rule-entries` | N13 (its unit part); AC-3 | *renamed as NM3 says*: every entry accepts; the numbered rules are the same but for the target | | — |
| P10 | create-wxl | An archive that holds `dist` | create-wxl `failures`, `publish` | N42; AC-3 | *`dist`, primary `en`*: CW-E16 with NM5 in quoted form, nothing left | | `publish.test.mjs`: the written-out list of packed modules gains `challengeName` and the imports of it in the modules that use it (interpretation 7); `publish-fixture.mjs` its file. **Not in the override table** |

### Second half: asking git

| # | Seam | Test intent | Test file | Rows, AC | Boundary conditions | New rule | Existing tests |
|---|---|---|---|---|---|---|---|
| G1 | S7 | Plain form and relayed text | `layout-error` | GI1–GI4's texts; AC-4 | *a path with LF*; `"` and `\` stay; C0, DEL, C1, a lone surrogate; relayed: one line, several, an empty line in the middle, one final LF dropped, CRLF | | — |
| G2 | which git | The first sound `git` outside the range | `tests/unit/scripts/ask-git.test.ts` (new) | N23; AC-4 | *the range's root first on `PATH`*; `.`, empty, relative, a folder linked into the range, a `git` linked into the range, a folder called `git`, one without execute permission, `PATH` missing, `PATH` beside `Path`, the range's root itself reached through a link; `path.win32`: `git.exe` in the root, another letter case of the root, `\tools`, `C:tools`, quoted (skipped), `\\host\share`, `D:\git`, `D:/git` (taken), `Path`; a `core.fsmonitor` that leaves a trace | ★ TQ2, TQ5 | — |
| G3 | whose rule | The pure function | `ask-git` | N48; AC-4 | *row 2 of the table*; every row; `range-2` beside `range`; `path.win32` as N48 lists | | — |
| G4 | git's answer | Each row of the table, by real repositories | `ask-git` | N16, N18, N20, N21, N22, N43; AC-4 | *a: no git*; b, also with `GIT_TRACE2=1` and an empty or damaged `.git` above; c: empty folder, damaged `HEAD`, dangling link; d; e: taken back by `!`, one of two taken back, a pattern `\!x`; f: untrusted owner in the root and above, broken `.git` file in the root (also inside a sound repository: DM, not the rules above) and above, invalid gitfile, bare, broken global configuration, a signal, no answer with and without text and with a child that ignores TERM, a start error, `rev-parse` that fails or hangs, no text at all, `EPIPE` with 128, 0 and 1; exit 1 from Apple's stand-in; `lstat` failing by injection | ★ TQ1, TQ3, TQ4 | — |
| G5 | S1 | `create:challenge` acts on the answer | `create-challenge-run` | N14, N15, N16, N17, N18, N19, N20, N21, N22, N24, N43; AC-4 | *`logs` with a rule `logs/`*: whole GI1, tree unchanged; the four files in order; one file only; each last line (usual, outer, global, outer wins over global); GI2 with DM, SD, timeout, signal; GI3 on stderr before the first write; an earlier fault hides the later one and git is not started; one `check-ignore`, at most one `rev-parse`; after `git init` in N21 (c) the global rule is named | | the harness passes a runner that answers `clear`; no assertion changes |
| G6 | S1 | `create:translation` acts on the answer | `create-translation-run` | N26, N36, N37; AC-5 | *ignored*; clear; not checked; failed; global; outer; each refusal of today together with an ignored target, git not started; the declaration ignored and the target not | | `attempt` passes the same runner; `commandCopy` becomes a repository, so that the two T11 (28) assertions keep `err` as it is |
| G7 | scan | What keygen packs, by `lstat` | `challenge-utils` | N30, N38, N39, N44; AC-6 | *a link to a file*; to a folder, to nothing, inside and outside, excluded by the built-in list and by `.fsignore`; `src/a`, `src/b` both to `.` within 10 s; a folder that cannot be listed; for a tree without links the same files as `scanSrcDirectory`, which keygen goes on using unchanged (any link it would follow fails the check) | | — |
| G8 | S2 | The check `git` | `challenge-validate` | N27–N32, N38, N39, N44–N46; AC-6 | *untracked `logs`*: whole GI4; `add -f`; `src/.env`, `src/debug.log`, an ignored `.fsignore`, app and flag; `__pycache__`, `runtime.wasm`; a translation; `src`, app, flag, `.fsignore` a link, the app below a linked folder; a FIFO behind a linked flag is not opened; links and ignored files together, and with no git; `app` or `flag` outside `src/`, or missing; the four counts of N46; the global, outer and usual sentences; SD on a line of its own after git's marked lines; the position after `structure` | ★ interpretations 1, 2; TQ6 | — |
| G9 | S5, S6 | L1, the hook, the generator | `challenge-verify-L1`, `pre-commit-sh`, `redirects` | N33, N34, N35; AC-6 | *the hook with an ignored `src/.env`*; `add -f`; `src`, and a file below it, a link in the index: refused; a link that is only in the working tree: goes through, as today's S2 has it; `redirects:generate` goes on; upstream's four pass, by the command, on a clone | ★ TQ8 | none: S2 stays as it is, against the override table (measured) |
| G10 | CI | The Windows job runs the three | `quality-gates.yml`, `upstream-only-jobs` | N14, N23, N48 | *a step of its own* that runs `ask-git.test.ts` and N14's file, so the pinned step keeps its text | | one assertion added, none changed |

**ADR-0011's six states**, for each path the ticket's code opens or writes:

| Path | absent | readable | unreadable | irregular | link | unknown |
|---|---|---|---|---|---|---|
| files `create:*` writes | written | collision, today | collision, today | collision, today | layout check (PL-E07), or the name rule for `dist` | today's texts (T15) |
| declaration of `dist`, for its number | left out | read | left out | left out, not opened | left out, not followed | left out |
| `.git` in the root | b | f, or DM (TQ4) | f, git's text | folder: git decides; FIFO: f | dangling: c | c, by injection |
| files under `src/` for the check `git` | app, flag: today's check | asked | asked, not opened | asked, not opened | GI4, not followed | not listed, as keygen |
| `src/.fsignore` | defaults | read | today's check fails, defaults | a FIFO still waits, as today | GI4, not read, defaults | as unreadable |
| the flag, for its length and shape | skipped | read | throws, as today | a FIFO still waits, as today | not read | as today |

**Only upstream** (`upstreamOnlySkipReason`, `upstreamOnlyTitle`): N14 and N15 with the real `.gitignore`, N35. The same behaviour runs everywhere on a fixture's `.gitignore` in G5.

**Skipped where the machine cannot make the state**, and counted: links on Windows without the right, modes for root and on Windows, FIFOs on Windows.

**Not by a unit test**: N12, and the parts of N13 that need a build or L3 (stage 8, by commands); that `git-runner.mjs` changes in a comment only (a diff without comments, `create-wxl`'s tests, one `upgrade` from the packed package).

**Documents**: README pair (this ticket's part of X-1): `dist` cannot be a challenge's name, git's rules are asked, `pnpm docs:build` alone does not refuse, validating one challenge skips the numbering. Headers of `create-challenge.ts` and `create-translation.ts` (exit status 1). The two comments on finding git.

After the committee's answers, every string and row they change is read once more against the plan before the first test.

**Order**: P1–P10, then G1–G10, one commit or more for each group; stage 6 reads the two halves separately (TQ7).

## 給使用者（zh-TW）

**老師現在會遇到什麼**：題目叫 `dist` 時，建立和檢查都成功，學生打開卻是 404。叫 `logs`、`coverage`、`temp` 等 11 個名稱時，git 會忽略它，老師以為 commit 了，其實沒有。這張讓工具在建立時就說清楚，也會找出已經存在的。

**做完之後**：取這種名稱會當場被拒絕，並說明原因或指出是哪條忽略規則。已經有的題目，檢查會說怎麼改名；編號不變，印好的編號短連結照樣能用。電腦沒有 git 也能出題，只多一行提示。

**排程**：不用等別的票。改完要隨下一次發布才會進到 `npm create wxl`。

## Comments

**2026-12-29，第 5 階段的階段 1（sub session）：調查、量測、計畫、反方檢查。** 還沒有寫任何測試或產品程式。

- 重現與量測：`.proj.specs/0012-links-names-and-consent/review/measure-T-0094.md`。`dist` 建立與檢查都成功，建置後沒有頁面；`coverage`、`logs` 建立與檢查都成功，`git status` 看不到；`src/` 裡的連結通過檢查，外面的檔案被打包。
- 重跑：`bash .proj.specs/0012-links-names-and-consent/review/measure-ask-git.sh`、`node .proj.specs/0012-links-names-and-consent/review/measure-find-git-win32.mjs`。
- 待委員會決定：同一個資料夾的 `T-0094-questions.md`，TQ1–TQ8 與七個解讀。
- 反方檢查原文：同一個資料夾的 `T-0094-challenger.md`。

| 反方意見 | 處置 |
|---|---|
| A1 檢查用的掃描和 keygen 不同 | 不改。兩者只在有連結時不同，而有連結就已經失敗。計畫寫明 keygen 不變 |
| A2 N43 對壞掉的 `.git` 檔案不成立 | 採納，併入 TQ4，G4 加案例 |
| A3 P8 混了兩個行為 | 採納，拆成 P8a、P8b |
| A4 連結形式的 `dist` 容易漏掉 | 採納，P4 加「其他名稱不變」的案例；P5 原本就有 |
| A5 `mdFilesBeneath` 是第三個寫死名稱的地方 | 採納，P1 加案例 |
| A6 「不改寫靶場的檔案」說得太滿 | 採納，改寫 |
| A7 AC-4 寫「closed by T-0097」 | 不改。N25 屬於 T-0097，它做完 AC-4 才算完成 |
| A8 打包清單不在覆寫表、打包哪些模組不明 | 採納，寫成解讀 7。create-wxl 不帶 `create-challenge.ts`，所以不需要 `ask-git.ts` |
| B1 TQ3 需要同時改固定字串 | 採納，寫進 TQ3 |
| B2 靠比對 git 的英文訊息，換版本可能失效 | 記為已知限制。比對集中在 `ask-git.ts` 一處，註解寫明量測的版本 |
| B3 TQ1 沒有在真的沒裝工具的 Mac 上量 | 問題檔原本就寫明是推論；這台機器做不到 |
| B4 `git was not found` 可能讓老師困惑 | 列進 TQ1 請委員會選 |
| B5 沒有斷言 SD 自成一行 | 採納，G8 加案例 |
| B6 TQ7 只寫了拆票的代價 | 採納，補上不拆的代價 |
| B7 三個差別要和 TQ2、TQ5 的結果一致 | 同意，實作註解時照定案的內容寫 |
| C1 量測檔不存在、440／20 沒有來源 | 檢查當時還沒寫完，現在有了；數字的取得方式寫在量測檔第 2 節 |
| 補充：定案後再自審一次 | 採納，寫進計畫 |
