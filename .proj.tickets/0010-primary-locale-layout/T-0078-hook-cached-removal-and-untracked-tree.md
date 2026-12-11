---
id: T-0078
title: The hook handles a cached-only removal and names an untracked tree
epic: 0010-primary-locale-layout
status: done
blocked_by: []
---

## Context

T-0058 (epic 0008, `pending`) recorded three pre-existing behaviours of the pre-commit hook. Spec
0010 takes it whole as its own ticket after the hook ticket (D72, row S50), because the layout
switch meets its old `revisit_when` (the next change to `scripts/pre-commit.sh`) and makes item 2
the common case:

1. A commit whose only staged change under `platform/` is `git rm -r --cached` of a challenge
   directory kept on disk ends in 0007 O5: the stash push stops partway and the hook exits 1. This is
   in the stash code the epic does not otherwise touch; it is taken because the revisit condition
   fires and T-0077 rebuilds the hook harness for the new layout (S41).
2. 0007 W4 names nothing when a whole tree is untracked: git lists the tree itself, a path no W4
   pattern matches. In the new layout a teacher adding a translation creates a whole untracked
   `platform/<L>/` folder, which git lists as `platform/<L>/`.
3. W4 and W6 print a directory or slug name with its control characters to the teacher's terminal
   (TB-S4). Since T-0077 the W4 listing is described by the generator's TypeScript
   (`--describe-untracked`, D65), and the W6 lines are the generator's (`briefFaultLine`), so escaping
   is simple in both. The hook's other lines (the validator's, `restore_entry`'s symbolic-link lines)
   are not touched.

This ticket starts after T-0077 lands: it changes the hook and the generator's untracked-directory
description as T-0077 leaves them (W4b's wording, S-§4.5). Reproductions are in T-0058's file and in
T-0056's coverage report.

**Decisions to confirm before implementing:** D72 (T-0058 taken whole, here). No other new decision
is first implemented here.

Spec: `spec.en.md` revision 2, AC-32, AC-58 (both closed here; S51 and S57–S63 are T-0077's); `traceability.md` revision 2, D65, D72 and its reasons, D126,
row S50, S-§4.5 (W4b), constraint T7, "Trust boundaries › Area S" TB-S4; T-0058.

## Deliverable

A commit that only removes a translation directory from the index (`git rm -r --cached`) exits 0
and stages `_redirects` with that locale's rules re-targeted; W4 names a whole untracked locale
folder; W4 and W6 print control characters in a directory or slug name escaped (D140's escape
without its quotes).

## Acceptance criteria

- [x] S50: with 0007 W3 forced and nothing under `platform/en/` tracked on a `P = zh-TW` fixture, W4
  names `platform/en/` (or each untracked brief under it) with W4b's effect, and the same for
  `platform/zh-TW/` on a `P = en` fixture, with a case each (AC-32; S51 is T-0077's)
- [x] S50: a directory name with a control character is printed escaped, with a case (AC-32)
- [x] S50: a commit staging only `git rm -r --cached` of a challenge's translation directory exits 0
  and stages a `_redirects` whose rules for that locale point at the primary-locale page (D58), with
  a `pre-commit-sh.test.ts` case, on both `P` (AC-32)
- [x] The hook's other refusals and outcomes are unchanged: every T-0077 case of
  `pre-commit-sh.test.ts` passes unchanged
- [x] V-S1–V-S7 (AC-58), as below
- [x] After landing, T-0058's Comments name this ticket's merge (its `revisit_when` fires)

## Stage 8

Its own row S50 is a unit row. As the last ticket of area S (T8), it runs the V-S table in full:
V-S1 and V-S2 (terminal, `curl` against F-1 `stage8/T-0078`'s Cloudflare Pages preview), V-S3 and
V-S5 (Browser panel on F-1 and F-2 `stage8/T-0078-en`, challenge pages with the panel open), V-S4
(terminal and Browser panel on F-2), V-S6 (Browser panel on a temporary GitHub Pages range from
F-1's head), V-S7 (terminal, a scratch clone of F-2 with the hook installed). Pushing the branches,
creating the temporary range and deleting them each need the user's approval first.

## 給使用者（zh-TW）

T-0058 整張搬進這個 epic（D72）：pre-commit hook 三個原本就有的問題。一是只用 `git rm -r --cached` 把翻譯目錄移出 index 時，stash 會中斷、結束在 O5；二是整個語系資料夾都沒被追蹤時，W4 什麼都不列——新版面下老師新增一個語系的翻譯，正好就是這種情況；三是 W4 與 W6 會把目錄或 slug 名稱裡的控制字元原樣印到終端機（這張票改成跳脫後再印；hook 的其他行，例如驗證器與 `restore_entry` 的符號連結訊息，名稱仍照原樣印出）。這張票在 T-0077 改好 hook 之後才開始，把三個問題修掉並各補測試。它是短連結區最後一張票，所以第 8 階段要把 V-S1–V-S7 全部重跑一次（Cloudflare 預覽、暫時的 GitHub Pages 靶場與暫存 clone，推分支與建立靶場前都會先問你）。要確認的決策只有 D72。

## Test plan (stage 5)

Approved under the user's standing authorization (renewed 2026-12-08; see Comments). This is revision 2: one review round, which resolved four findings (see "Changes in revision 2" at the end). It was drafted on `bba893e`. `0d277fa` (the ticket-record commit on the same `origin/main` `18fd7a1`, T-0077's squash) has the same tree: `git diff --stat 0d277fa bba893e` prints nothing, so every `path:line` below reads the same at either commit. It is checked against these sources:

- `spec.en.md` revision 2: AC-32, AC-58 and TB6.
- `traceability.md` revision 2: row S50, S-§4.5 W4b, the W6a–W6d table, TB-S4, D58, D64, D65, D72, D126, D150, constraint T7, S62 and V-S4.
- The claim table in `tickets.md`.

The columns follow stage 5 of `docs/agents/workflow.md`.

"PC" means `tests/pre-commit-sh.test.ts`. Its fixture is `tests/__helpers__/preCommitRepo.ts`, which has two variants: `en` (`range.json` `{"primaryLocale":"en"}`) and `zh-TW` (no `range.json`). In both variants, door's brief is the only tracked file in the translation folder `platform/<T>/`. "RT" means `tests/unit/site/redirects.test.ts`.

"Both P" means the case runs once with `P = en` and once with `P = zh-TW`. P is set by `useFixture(P)` or by a temporary repository's own index `range.json`, never by an environment variable (D21). `T = OTHER[P]` is the translation locale.

No row here reads the upstream tree, so the D124 helper (`tests/__helpers__/upstreamDecision.ts`) is not needed.

The expected rule lists use PC's existing literals, derived from P and the fixture tree (D54): `TEST_CHALL_RULES`, `DOOR_RULES_AT_ENGLISH`, `PARAMETERISED_RULES`, `ZH_TEST_CHALL_RULES`, `ZH_DOOR_RULES_AT_PRIMARY` and `ZH_PARAMETERISED_RULES`.

Every W4 and W6 line below is the exact S-§4.5 or W6 table text with the hook's `[pre-commit] ` prefix. Each is matched with PC's anchored patterns (`w4Opens`, `w4LeftOut`, `expectW6` / `W6.*`), never by a substring.

"Escaped" means `escapeName(s)`: the S50-q1 format, which is `jsonStringifyEscaped(s)` with its two quotes removed. In the expected lines, `\u001b`, `\n` and so on are the escape text (six or two characters), not the raw character.

Open items S50-q1 to S50-q5 follow the table. They are settled at `/tdd` or put to the user. None of them is a spec decision.

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S29 (hook) + 0010-S28 (`--describe-untracked`) | S50 clause 1 (T-0058 item 2), W4b: W4 names a wholly untracked translation folder with one W4b line per untracked brief under it | PC, new describe `pre-commit.sh: a whole untracked locale folder (S50, T-0058 item 2; P = %s)`, Both P | **Setup.** `useFixture(P)`, then `git rm -rq --cached platform/<T>/challenge/door`. Assert that `git ls-files -- platform/<T>/` prints nothing, which makes the case "nothing under `platform/<T>/` tracked". Then `writeBrief(repo, T, 'test-chall')` and `stageDoorChange()`. Force W3 by appending `/c/999  /challenge/hand-edit/  302` to `_redirects`.<br><br>**Expected.** `expectO2` and W3. On `P = zh-TW`, stderr holds each of these lines exactly once: `[pre-commit] platform/en/challenge/door/ is untracked, so _redirects does not use it: its challenge's English short links open the Traditional Chinese page, if there is one. To include it, git add it and commit again.`, and the same line for `platform/en/challenge/test-chall/`. On `P = en`, the matching lines name `platform/zh-TW/challenge/{door,test-chall}/` and end `its challenge's Traditional Chinese short links open the English page, if there is one. To include it, git add it and commit again.` (today's sentence, `w4EnglishPage`). No line names `platform/<T>/challenge/` or `platform/<T>/` by itself.<br><br>**Rules.** `rulesOf(expected)` equals `[...TEST_CHALL_RULES, ...DOOR_RULES_AT_ENGLISH, ...PARAMETERISED_RULES]` (P = en) or `[...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES_AT_PRIMARY, ...ZH_PARAMETERISED_RULES]` (P = zh-TW).<br><br>**Red today.** Git lists `platform/<T>/challenge/`, `untracked_tree_child` drops it, and no W4 line is printed (reproduced with git 2.54.0). | **No line for these, inside the same untracked folder:** untracked pages `platform/<T>/index.md` and `platform/<T>/guide/a.md`; `platform/<T>/challenge/t/diagram.png` with no `index.md` (D127); `platform/<T>/challenge/tmp/index.md`, which the fixture's `.gitignore` entry `tmp/` ignores; a symbolically linked `index.md` (skipped on Windows, with the reason).<br><br>**Other checks.** Stderr does not match `/undefined\|function\|=>/`. The same setup without the hand edit gives `expectNoW3W4` (no W3, no W4). The briefs are in the hook's stash while W4 prints, so this case also shows the list is taken before the stash (D65). A wholly untracked `platform/ja/` stays unnamed: S80's existing case, unchanged (D126). |
| 0010-S29 + 0010-S28 | S50 clause 2 (T-0058 item 3), AC-32, TB-S4: W4 prints a directory name with control characters escaped, both beside a tracked brief and inside a wholly untracked locale folder | PC, same new describe, cases (a) `a directory name with control characters is printed escaped (P = %s)` and (b) `…inside a wholly untracked locale folder (P = %s)`, Both P | **(a) Beside a tracked brief.** Create untracked brief folders `platform/<T>/challenge/a\u001b[31mb/` (ESC) and `platform/<T>/challenge/x\ny/` (LF), each holding `index.md`. Door's tracked brief keeps git from collapsing the tree. Add an untracked declaration folder `platform/challenge/d\u0007e/` holding `challenge.yaml`. Run `stageDoorChange()`, then force W3. Expect `expectO2` and these exact lines:<br>- `[pre-commit] platform/<T>/challenge/a\u001b[31mb/ is untracked, so _redirects does not use it: its challenge's <T-name> short links open the <P-name> page, if there is one. To include it, git add it and commit again.`<br>- the same W4b line for `platform/<T>/challenge/x\ny/`<br>- `[pre-commit] platform/challenge/d\u0007e/ is untracked, so _redirects leaves it out. To include it, git add it and commit again.` (W4a)<br><br>**(b) Inside a wholly untracked locale folder (the S50-q3 expansion path).** Run `useFixture(P)`, then `git rm -rq --cached platform/<T>/challenge/door`, and assert that `git ls-files -- platform/<T>/` prints nothing. Create untracked brief folders `platform/<T>/challenge/a\u001b[31mb/`, `platform/<T>/challenge/x\ny/`, `platform/<T>/challenge/t\tu/` (TAB) and `platform/<T>/challenge/r\rs/` (CR), each holding `index.md`. Also create `platform/<T>/challenge/p\nq/` holding only `diagram.png`. Run `stageDoorChange()`, then force W3. Expect `expectO2`, and exactly one W4b line each, in this order, for `door`, `a\u001b[31mb`, `r\u000ds`, `t\u0009u` and `x\ny` (the escaped name stands in the line).<br><br>**Both cases.** No W4 line names `platform/<T>/challenge/`, `platform/<T>/`, `p\nq`, or a fragment such as `platform/<T>/challenge/x/` or `y/`. A walk or listing that splits on newlines would produce such a fragment. Stderr does not match `/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/`, and the only raw line feeds are line ends.<br><br>**Red today.** In (a), the raw ESC, LF and BEL reach stderr. In (b), no W4 line is printed. | Names are created with `mkdirSync`. On a filesystem that refuses them, the case is skipped with the reason. The expansion in (b) must read git's `-z` output or walk the tree with no newline split (S50-q3). The escape format is S50-q1. W6 is the W6 row below. |
| 0010-S28 (`--describe-untracked <file> --root <top>`) | S50 clause 2 + W4a/W4b: the full code-point table, and names without control characters print unchanged | RT, new describe `--describe-untracked (0010-S28; S50, TB-S4)`, Both P | **Setup.** Use a temporary `git init` root. For P = zh-TW, the index has no `range.json`. For P = en, `{"primaryLocale":"en"}` is staged (the index's P is read, D114). Write a NUL-separated list file. Spawn `node --experimental-strip-types scripts/generate-redirects.ts --describe-untracked <file> --root <root>`.<br><br>**Expected.** Exit 0, empty stdout, and stderr lines equal to the exact W4a/W4b strings.<br><br>**Escapes.** Each code point in the name `a<c>b` is written as follows (lowercase hex, D140's set): U+0001 `\u0001`, U+0007 `\u0007`, U+0008 `\u0008`, U+0009 `\u0009`, U+000A `\n`, U+000B `\u000b`, U+000C `\u000c`, U+000D `\u000d`, U+001B `\u001b`, U+001F `\u001f`, U+007F `\u007f`, U+0080 `\u0080`, U+009B `\u009b`, U+009F `\u009f`.<br><br>**Unchanged names.** These print byte-identical to today: `door`, `名稱 a`, `a b`, U+00A0 and U+202E. Bidirectional characters are printed as they are, as D140 does. | `"` and `\` follow S50-q1. Each of these prints nothing: a path that is not a folder (`platform/challenge/stray.md`), a locale off the list (`platform/ja/challenge/s/`), `platform/constructor/challenge/s/`, and an empty list file. The same table covers W4a (the declaration tree and `platform/<P>/challenge/`) and W4b (`platform/<T>/challenge/`). |
| 0010-S29 + `briefFaultLine` / `legacyPageLine` (W6a–W6d) | S50 clause 2 (T-0058 item 3) as TB-S4 and TB6 scope it: the hook's W6 lines print directory names escaped too. Every path in the line is escaped (`present` and `missing`) | PC, new describe `pre-commit.sh: W6 names with control characters are escaped (S50, TB-S4; P = %s)`, Both P | **How faults are set up.** Each fault is put into the index by PC's existing `commitFault()` (the committed-with-`--no-verify` path, D121: a fault that validation did not see). Then run `stageSrcChange('door')`.<br><br>**Expected lines.** Each case expects `expectW6(run, [line], generator)` and `expectNothingChanged`, where `line` is the W6 table's text with the slug written as `escapeName(slug)`:<br>- **W6c:** primary brief `platform/<P>/challenge/a\u001bb/index.md` (written at P, as the existing "a bad name that only a brief folder holds" case does, `tests/pre-commit-sh.test.ts:1753-1757`), with no declaration. A translation-only brief would also fault `missing-primary` (D64, S35 (iv)) and give two lines. The expected line also holds `platform/challenge/a\u001bb/challenge.yaml`, escaped.<br>- **W6a:** translation brief `platform/<T>/challenge/x\ny/index.md` and declaration `platform/challenge/x\ny/challenge.yaml`, with no primary brief. The line also holds the escaped missing primary path.<br>- **W6b:** declaration `platform/challenge/d\u0007e/challenge.yaml` only.<br>- **W6d (PL-E08 list):** an old-layout page `platform/challenge/c\u001bd/index.md` in the index (D69, S44's W6d form; a page directly in `platform/` is not an `old-layout` fault, `scripts/generate-redirects.ts:468-472`). The listed path is escaped.<br><br>**All four.** Stderr does not match `/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/`, and the D150 slug-grammar line does not appear (D150 rev 2.4: a brief fault comes first).<br><br>**Red today.** `briefFaultLine` (`scripts/generate-redirects.ts:553-571`) interpolates `dir`, `fault.present` and `fault.missing` raw. | A W6 case with plain names (the existing `W6.c(P, 'Bad Name')` case and every other T-0077 W6 case) passes unchanged, which shows escaping changes no plain name. If the D150 refusal line prints a name, that name already uses `jsonStringifyEscaped` and is not touched. W6d's builder is shared with the layout check (D113). The test asserts only the hook's terminal text. Whether PL-E08 in the build log should also escape names is recorded in the coverage report, not changed. |
| 0010-S29 (hook; the stash) | S50 clause 3 (T-0058 item 1), D58: a commit whose only staged change is `git rm -r --cached` of a translation folder exits 0 and re-targets that locale's rules at the primary page | PC, new describe `pre-commit.sh: a cached-only removal (S50, T-0058 item 1; P = %s)`, Both P | **Setup.** `useFixture(P)`, then `git rm -rq --cached platform/<T>/challenge/door` as the only staged change (no `stageDoorChange`). Take `expectedRedirects(repo)` before the run. Assert that `before.untracked` contains `?? platform/<T>/challenge/door/index.md`.<br><br>**Expected.** `runHook` gives `expectO2`: exit 0, the index unchanged apart from `_redirects`, staged `_redirects` equal to the oracle, every file byte-identical with the brief still on disk, the untracked list unchanged, and the stash list equal to before (only the teacher's entry, H29).<br><br>**Rules.** `rulesOf(expected)` is exact. On P = en: `/zh/c/002 /challenge/door/` and `/zh-TW/c/002 /challenge/door/`, i.e. `[...TEST_CHALL_RULES, ...DOOR_RULES_AT_ENGLISH, ...PARAMETERISED_RULES]`. On P = zh-TW: `/en/c/002 /challenge/door/`, i.e. `[...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES_AT_PRIMARY, ...ZH_PARAMETERISED_RULES]`. The rule count equals HEAD's.<br><br>**Not printed.** Stderr holds none of `stash entry`, `git stash apply`, `git restore` or W3.<br><br>**Second case, a real commit.** Run `commit(repo, ['-q', '-m', 'untrack translation'])`. Expect exit 0, `git show HEAD:platform/public/_redirects` equal to the oracle, and nothing printed by `git ls-files -- platform/<T>/`. The brief stays on disk byte-identical.<br><br>**Red today.** Exit 1 in 0007 O5 (git's `No valid patches in input` from the stash push). | **Extra dirty state** (an unstaged edit of `platform/challenge/test-chall/src/app.py` and an untracked `platform/notes/u.txt`): everything is restored byte-identical.<br><br>**bash 3.2.** One run uses `/bin/bash` 3.2, following H45's pattern. It is skipped with the reason where that shell is absent.<br><br>**Whole challenge.** A cached-only removal of the whole challenge (`platform/challenge/door` and both brief folders, all kept on disk) ends in O2 with all four of door's rules gone.<br><br>**Primary brief alone.** A cached-only removal of door's primary brief alone is refused by the validator with VM10 (S73 (1)'s message): exit 1, `expectNothingChanged`, no stash entry left, no O5 text. |
| 0010-S29 (whole hook) | AC 4: the hook's other refusals and outcomes are unchanged | PC and RT, whole files | `npx vitest run tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts` passes. `git diff origin/main -- tests/pre-commit-sh.test.ts` removes or changes no line inside an existing `it`, apart from the 0008 G3 comment (S50-q4). Every T-0077 case, its W6 cases included, keeps its title and assertions. | The full `pnpm test` runs at close-out (the stage 5 coverage report), not during the loop. |
| ticket record | AC 6: T-0058's `revisit_when` fires | stage 9 record, no test | After the squash merge, T-0058 gains a Comments entry `### <date> — landed with T-0078` naming the merge commit and the PR (T-0059's pattern at `0d277fa`). Its `status` becomes `done`, and the `pending_*` and `revisit_when` fields are removed. Check: `git show main:.proj.tickets/0008-missing-translation-fallback/T-0058-hook-cached-removal-and-untracked-tree.md \| head -6` shows `status: done`. | Its three ACs are checked against this ticket's S50 criteria. |
| 0010-S50 (stage 8) | V-S1: S57, S59 and S60 on the zh-TW-primary preview | F-1 `stage8/T-0078` Cloudflare Pages preview. Surface: terminal, `curl -sI` | AC-58 | **Hops.** Each first hop is 302. `/c/001`, `/zh/c/001` and `/zh-TW/c/001` go to `/challenge/door-is-open/`, and `/en/c/001` goes to `/en/challenge/door-is-open/`. All four forms of 999 go to `/challenge/zh-only/`.<br><br>**S59.** Whether `/zh-TW/c/001` and `/zh-TW/c/door-is-open` go to `/challenge/door-is-open/` is recorded as true or false. False is not a failure (D60).<br><br>**S60.** `/zh-TW/`, `/zh-TW/challenges`, `/zh-TW/guide/notes` and `/zh-TW/challenge/door-is-open/` go to `/`, `/challenges`, `/guide/notes` and `/challenge/door-is-open/`. These are recorded, not judged: `/zh-TW`, `?x=1`, the two double prefixes (D138) and `/zh-TW/stage8.txt`.<br><br>**Approval.** Pushing F-1 and F-2 needs the user's approval first. |
| 0010-S50 (stage 8) | V-S2: S61, the gate | F-1 preview. Surface: terminal, `curl -sI --path-as-is` + `node -e` origin check | AC-58 | All 17 S61 inputs are requested on both the alias and the deployment host. Each must give `new URL(location, origin).origin === origin`, or no redirect. Any off-origin result stops the ticket for the user's choice (D118). |
| 0010-S50 (stage 8) | V-S3: short links against the stored preference | F-1 preview. Surface: Browser panel (challenge pages with it open), a new tab per request, stored preference none / `en` / `zh-TW` | AC-58 | `/en/c/001`, `/c/001`, `/zh-TW/c/001`, `/en/c/999` and `/en/c/zh-only` give exactly the outcomes and stored values in traceability V-S3. Any other observation fails the row. |
| 0010-S50 (stage 8) | V-S4: S62 on the en-primary preview | F-2 `stage8/T-0078-en` preview. Surface: terminal (`curl -sI`) for the first hops and statuses; Browser panel (a new tab per request, stored preference none) for the landings | AC-58 | **Terminal.**<br>- Eight first hops as in S-§4.2, for 001 and 998, each 302 with the S-§4.2 `Location`.<br>- `/zh-TW/c/998` goes to `/challenge/en-only/`: the English page, since the challenge is untranslated.<br>- There is no old-address rule: no `/en/…` request is answered by an old-address 302.<br>- `curl -sI /zh-TW/challenges` gives 200 (a page).<br>- `curl -sI /en/challenges` is not a redirect: its status is not 301, 302, 307 or 308, and it has no `Location` header. Its status is recorded.<br><br>**Browser panel.**<br>- Open `/en/c/998` in a new tab. The address bar ends at `/challenge/en-only/`, and the en-only fixture's English page is shown, not the not-found page.<br>- Open `/zh-TW/c/998` in a new tab. The address bar ends at `/challenge/en-only/`, and the same English page is shown, not the not-found page.<br><br>**Any other landing fails the row.** For both, the missing-translation line and `wxl-locale` afterwards are recorded, not judged. |
| 0010-S50 (stage 8) | V-S5: S63, short mode | F-1 and F-2 previews (`CF_PAGES=1` builds). Surface: Browser panel | AC-58 | A copy control appears in every list. Each copied text is `wxl.browserlab.online/<list locale>/c/NNN`. Each target is checked by requesting the same path on the preview, never by following the copied text. |
| 0010-S50 (stage 8) | V-S6: S63, page mode | A temporary GitHub Pages range created from F-1's pushed head (F-3's recipe). Surface: Browser panel | AC-58 | Page-mode URLs follow S54. A cold load of `/<repo>/zh-TW/challenges` reaches `/<repo>/challenges` through the not-found page. Creating and deleting the range needs the user's approval first. |
| 0010-S50 (stage 8) | V-S7: the hook on a real range | A scratch clone of F-2 with the hook installed (`pnpm install`). Surface: terminal | AC-58 | **Commit 1** stages a zh-TW translation of 998. Its staged `_redirects` has `/zh/c/998` and `/zh-TW/c/998` at `/zh-TW/challenge/en-only/`.<br><br>**Commit 2** changes `primaryLocale` to `zh-TW`. Its staged `_redirects` has the S-§4.1 shape with the old-address section.<br><br>The clone is removed afterwards. |

### Open items

- **S50-q1: escape format.** The spec says "printed escaped" and fixes no format.
  - Proposal: print `jsonStringifyEscaped(dir)` with its two quotes removed (`escapeName`). It is D140's one site function. It writes C0, DEL and C1 characters as `\uXXXX`, a line feed as `\n`, and `"` and `\` as `\"` and `\\`, so the output cannot be confused with a real escape.
  - It applies to W4a, W4b and W6a–W6d alike.
  - Every name holding none of these characters prints byte-identical, so every existing W4 and W6 literal holds.
  - Alternative: escape only the control characters and leave `"` and `\` raw.
- **S50-q2: W6 names.** Resolved in revision 2: the W6 row covers them. This follows TB-S4, which names W4 and W6 under T-0058 item 3, and TB6, which says names reach the terminal raw only "without T-0058". The ticket's AC 2 is not limited to W4. The row only escapes names in the hook's lines and adds no wording. Whether the PL-E08 build-log text should escape too is recorded in the coverage report as outside S50.
- **S50-q3: per-brief form or tree form.** Row S50 allows either `platform/<T>/` or "each untracked brief under it". With the hook's pathspecs, git actually lists `platform/<T>/challenge/`.
  - Proposal: the per-brief form. It reuses W4b's exact S-§4.5 text and needs no new wording.
  - The expansion is the mechanism's business (`/tdd`, D65). It must keep D127's `index.md` test and git's ignore rules, run before the stash, and be NUL-safe: git `-z` output, or a directory walk with no newline split. Case (b) of the control-character row pins this.
- **S50-q4: stale comment in the 0008 G3 case.** The comment at `tests/pre-commit-sh.test.ts:643-645` says a cached-only removal ends in O5.
  - Proposal: reword that comment only. Setup, assertions and title stay unchanged, so AC 4 holds.
- **S50-q5: S50 on a real range at stage 8.** Row S50 is a unit row.
  - Proposal: do not add a cached-only removal step to V-S7's clone.

### Changes in revision 2

| Finding | Change |
|---|---|
| AC-32: no control-character name inside a wholly untracked locale folder | The control-character row gains case (b): `platform/<T>/` wholly untracked, with ESC, LF, TAB and CR brief folders and an LF folder holding no `index.md`. It asserts that no split fragment is printed. S50-q3 now requires a NUL-safe expansion. |
| V-S4 lacks S62's `/en/challenges` is not a redirect (two findings) | V-S4 adds `curl -sI /en/challenges`: not 301/302/307/308 and no `Location`. |
| V-S4 names no Browser panel action (two findings) | V-S4 opens `/en/c/998` and `/zh-TW/c/998` in new tabs with no stored preference. Each must land on `/challenge/en-only/` and show the English page, not the not-found page. The line and `wxl-locale` are recorded. |
| W6 names left raw | A new W6 row covers W6a, W6b, W6c and W6d with escaped `present` and `missing` paths, on both P. S50-q2 is resolved and no longer a gap. |

## Stage 6 review

Reviewed on 2026-12-09 with the project `code-review` skill. Full findings:
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0078.md`; one disposition per finding:
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0078-disposition.md`.

**Surface.** Committed layer, base and merge-base `bba893e`, HEAD `8b96262` (branch
`tickets/T-0078/hook-cached-removal-and-untracked-tree`): two commits, one captured diff; this ticket file excluded as
the record. Entry: `status: review`, ACs 1-4 checked; AC 5 and AC 6 wait for stages 8 and 9.

**Method.** `harness-reviewer` (Opus 5.5, high), read-only, Read/Glob/Grep only, one axis each (Standards, Spec).
Every finding was classed by the fixed rule stated at the top of the disposition file (the same as T-0077's). One fix
round followed; a checker then read only the fixed items.

**Counts.** 37 findings: Standards 21 (0 high, 1 medium, 20 low), Spec 16 (0 high, 1 medium, 15 low). Dispositions:
20 fixed in this ticket, 5 decided under the standing authorization (STD-9, STD-12, F2, F3, F9), 3 another ticket or
step (F7, F10 behaviour half, F11), 9 quality-only cleanup not taken (STD-13, SMELL-1 to SMELL-8).

**The worst issue on each axis.** Standards, STD-1: the hook's header point 7 said it writes no index entry under
`platform/` and does not complete the push, which the new cached-only branch does. Spec, F1: the probe and remedy
trigger is wider than S50 clause 3, so two more states change from O5 to O2 with no test.

**What was fixed.** The hook's comments (STD-1, 3, 4, 5; F10's comment half); `--quiet` and a stderr assertion on the
remedy (STD-2, F4); two cases for the states F1 names (both give O2, no remedy change needed); an H45 case for the W4b
expansion (F5); `LC_ALL=C` for the negative `No valid patches` assertion (F6); auto maintenance off in the fixture
(F12); whole-line equality in row 1 (F14); `process.execPath` (F15); a `git commit -a` case (F16); the Windows
symbolic-link sub-case skips with a stated reason (STD-11); traceability revision 2.7 (F8); this ticket's wording and
reproducing commands (STD-6, 7, 8, 10, F13). Test count 320 to 330 in the two files; full suite 154 files, 7312 tests.

**Open after the checker (listed to the user).** Two P1 items: F6 is partly fixed (two cached-only cases, whole
challenge and VM10, 4 tests, still run without `LC_ALL=C`), and STD-10 is partly fixed (reproducing commands missing for
four mutation claims). P2: the "Red today" count (6 failed) measured 4 failed, 2 passed; two more traceability passages
(lines 199 and 1798) still say the hook prints raw names; `unprefixedLines` runs in the four row 5 tests only.
Details in the disposition file's "Open after the checker". Close-out note, 2026-12-11: the two P1 items, the "Red today" count and the two traceability passages were closed (Comments, 2026-12-09, parent, after the stage 6 fix check); the `unprefixedLines` P2 was left as is (quality-only; `review/code-review-T-0078-disposition.md:39`).

## Stage 7 security review

Reviewed on 2026-12-09 with the project `security-review` skill (`.claude/skills/security-review/SKILL.md`). Report:
`.proj.specs/0010-primary-locale-layout/review/security-T-0078.md` (zh-TW).

- Surface: base `bba893e`, HEAD `8b96262`; the committed layer is the whole review.
- Method: one candidate reviewer listed 8 candidates (C1 to C8) without judging them; each candidate then went to its
  own independent reviewer for false-positive validation. All `harness-reviewer`, read-only; nothing was executed.
- Result: **0 confirmed, 8 rejected as false positives.** Most of the underlying behaviours are real but are not new in
  this change, cross no trust boundary, or fall under the method's exclusions.
- Residual notes for the epic's chain analysis (not defects of this ticket): C1 (the validator's `✗`, `⊘`, `✓` and
  message lines still print names raw; TB6's wording reads wider than TB-S4), C2 (the `restore_entry` symbolic-link
  messages print raw paths), C4 (`challenge-numbers.ts:118` does not escape DEL and C1 in a `number` fault) and C7
  (a wholly untracked `platform/challenge/` gets no W4a line; the same class as T-0058 item 2; candidate ticket, listed
  at close-out). C3 (bidi and zero-width characters) is accepted by D140 and R-11.
- This is not a claim that the whole project is secure.

## Stage 8 end-to-end

Report (Traditional Chinese, with the raw V-S1, V-S2 and V-S7 output inline):
`.proj.specs/0010-primary-locale-layout/review/stage8-T-0078.md`. Ticket HEAD under test `97772720`, 2026-12-10.
Fixtures: F-1 `97772720` + `17db9fd`, F-2 `97772720` + `8ff52fa`, F-3 `CXPhoenix/wxl-e2e-0010-t0078` (created with the
user's approval of 2026-12-09, packed at `17db9fd`, range commit `e7161f9`, Deploy run `48536273240`), the V-S7 scratch
clone deleted.

| Row | Surface | Result | Independent check |
|---|---|---|---|
| V-S1 | terminal `curl -sI`, F-1 alias and deployment host | pass | agrees |
| V-S2 | terminal, S61 gate (GET, not `-sI`), F-1 both hosts; 0 off-origin | pass | agrees |
| V-S3 (15 cases) | Browser, F-1, Browser tab open, stored none / `en` / `zh-TW` | pass | agrees |
| V-S4 terminal half | terminal `curl -sI`, F-2 | pass | agrees |
| V-S4 Browser half | Browser, F-2, `/en/c/998` and `/zh-TW/c/998` | pass | agrees |
| V-S5 on F-1 | Browser + `curl`, `/challenges` and `/en/challenges`, list view | pass | agrees |
| V-S5 on F-2 | Browser + `curl`, `/challenges` and `/zh-TW/challenges`, list view | pass | agrees |
| V-S6 | Browser + `curl`, F-3 page mode, old address by not-found page | pass | agrees |
| V-S7 commit 1 and 2 | terminal, scratch clone of F-2, hook installed | pass | agrees |
| Extra (a), (b) (S50 clauses 3 and 1) | terminal, scratch clone | pass | agrees |

No row failed and no checker disagreed, so the "V-S1–V-S7 (AC-58)" criterion is checked. The report lists the evidence
gaps and procedure deviations (24 items), each marked for the parent's disposition: V-S7's test commits used
`git commit -m` in a never-pushed scratch clone; V-S2 used GET; V-S5 and V-S6 read the displayed or `title` text, not the
clipboard; V-S5 checked list view only; per-request curl exit codes and the alias-to-deployment link are not in the logs.

## Comments

### 2026-12-09 (parent, new session; standing authorization renewed)

- The user, in chat on 2026-12-08, quoted: 「授權：所有建議我都同意，權限都授權到兩個 epic 完成，範圍照 .proj.handoffs/2026-11-15-0034-primary-locale-epics.md 的「已核准的決定與授權」。每一項核准仍要列給我看。executor 要我決定的事，請在票的 Comments 引用我這段話並寫明範圍。」
- Scope: this ticket's stages 5–9, and the decisions an executor would otherwise refer to the user inside them,
  provided the decision follows the approved test plan, the spec and the agent's recommendation, and is listed to the
  user. Epic 0011 comes after the release (the user's answer the same day: 「排在推版之後」).
- Not in scope, still stopped for the user in person: creating or deleting a GitHub repository, including stage 8's temporary ranges; pushing the stage 8 fixture branches (`stage8/T-0078`, `stage8/T-0078-en`) and deleting them afterwards; any release (`v*` tag); RP2; RP5; any step that needs the user's npm login.
- Test plan (stage 5) drafted on `bba893e` (same tree as `0d277fa`; see the plan's header), reviewed by two independent Opus 5.5 reviewers on a frozen rubric
  (coverage and correctness), revised once, re-checked; approved under the authorization above and listed to the user.
  The parent corrected two cases of the W6 row after the reviewer's re-check (both P0 against D64 and D69; one fix round only, so the parent applied the reviewer's stated fix): W6c writes the brief at P (a translation-only brief also faults `missing-primary`, S35 (iv)); W6d uses the old-layout path `platform/challenge/c\u001bd/index.md` (a page directly in `platform/` is no `old-layout` fault, `scripts/generate-redirects.ts:468-472`).
- Decisions confirmed under the same authorization and listed to the user: D72.

### 2026-12-09 (parent, decision on the increment plan's needs_user; 依使用者授權核准)

- The increment planner asked whether row 2 case (b) may assert git's byte order instead of the plan's stated order
  (`door` first). The hook lists folders in the order `git ls-files -z` gives, which is byte order, so `a\u001b[31mb`
  sorts before `door`; nothing in the mechanism puts `door` first. The plan's order was a drafting slip.
- Decided under the user's standing authorization (quoted in the entry above, scope "this ticket's stages 5–9"),
  following the planner's recommendation: case (b) asserts exactly one W4b line each in byte order — `a\u001b[31mb`,
  `door`, `r\u000ds`, `t\u0009u`, `x\ny` — and keeps every other clause of the row. Listed to the user.

### 2026-12-09 (executor, stage 5)

Red log per row, in the order the increments ran. Every "red" is a run with the production change absent; commands use `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run <file> -t <name>`. Standing authorization: the user's 2026-12-08 quote in the first Comments entry; row 2 case (b) asserts git's byte order (`a\u001b[31mb`, `door`, `r\u000ds`, `t\u0009u`, `x\ny`) per the parent's decision above.

| Row | Test (file) | Result before the production change | Production change |
|---|---|---|---|
| 3 RT escape table, Both P | `a control character in a folder name is printed escaped (W4a, W4b)` (`tests/unit/site/redirects.test.ts`, describe `--describe-untracked (0010-S28; S50, TB-S4), P = en / zh-TW`) | Red, both P: `expected [ …(30) ] to deeply equal [ …(30) ]`; stderr holds the raw character (`platform/challenge/ab/ …` with a real ESC, a raw tab, and a split `"[pre-commit] platform/challenge/a"` / `"b/ is untracked…"` for the LF row) where `platform/challenge/a\u001bb/` is expected. | `escapeName` (non-exported, `jsonStringifyEscaped(s).slice(1, -1)`) used in `untrackedLines`. |
| 3 RT boundary, Both P | `a name without control characters prints unchanged`; `a path that is no challenge folder, a locale off the list, or an empty list prints nothing` | Green on first run (regression guards: `jsonStringifyEscaped` leaves U+00A0, U+202E, CJK and space alone; `untrackedLines` already drops non-folder and off-list paths). Mutation check: an `escapeName` that also escapes non-ASCII turns `a name without control characters prints unchanged` red on both P (2 failed); restored. | none |
| 1 PC S50 clause 1, W4b, Both P | `W4 names each untracked brief under a wholly untracked locale folder (P = %s)` (`tests/pre-commit-sh.test.ts`, describe `a whole untracked locale folder (S50, T-0058 item 2; P = %s)`) | Red, both P, after `expectO2` held: `AssertionError: platform/zh-TW/challenge/door/: expected +0 to be 1` (P = zh-TW: `platform/en/challenge/door/`): git lists the collapsed `platform/<T>/challenge/`, `untracked_tree_child` rejects it, no W4b line. | `scripts/pre-commit.sh`: the pre-stash W4 loop expands a listed TREES entry other than `platform/challenge/` with `git ls-files -z --others --exclude-standard -- <tree>`, keeps `<tree><slug>/index.md` at that depth, passes it through `untracked_tree_child`; `read -d ''`, before the stash. |
| 1 PC no-hand-edit | `the same setup without the hand edit prints no W3 and no W4 (P = %s)` | Green on first run: no W3 means no W4, today and after. | none |
| 2 (a) control characters beside a tracked brief, Both P | `a directory name with control characters is printed escaped (P = %s)` (describe `W4 names with control characters are escaped (S50, TB-S4; P = %s)`) | Green on first run (escape already applied in `untrackedLines` by increment 1). Mutation check: `const dir = raw` in `untrackedLines` turns it red on both P (`AssertionError: [pre-commit] platform/<T>/challenge/a\u001b[31mb/ is untracked, so _redirects does not use it … expected [] to have a length of 1`); restored. One slip fixed before the first green: the zh-TW run lacked `useFixture(P)`. | none |
| 2 (b) inside a wholly untracked locale folder, Both P | `a directory name with control characters inside a wholly untracked locale folder is printed escaped, once each (P = %s)` | Green on first run once increments 1 and 3 were in. Mutation checks, each restored: (1) expansion removed: red `expected [] to deeply equal [ …(5) ]`; (2) escape reverted: red `expected [ …(5) ] to deeply equal [ …(5) ]`; (3) newline split of the expansion (`git ls-files` without `-z`, `read -r`): red `expected [ Array(1) ] to deeply equal [ …(5) ]` (fragments). | none |
| 4 W6c, W6a, W6b, W6d, Both P | `W6c: a brief folder name with a control character is escaped (P = %s)`, `W6a: …its missing primary path too (P = %s)`, `W6b: a declaration folder with a control character is escaped (P = %s)`, `W6d: an old-layout path with a control character is escaped (P = %s)` (describe `W6 names with control characters are escaped (S50, TB-S4; P = %s)`) | Red, all 8: W6c `- "[pre-commit] ✗ platform/en/challenge/a\\u001bb/ is an English brief …"` / `+ "[pre-commit] ✗ platform/en/challenge/ab/ …"` (raw ESC); W6a received `"[pre-commit] ✗ platform/zh-TW/challenge/x"` (LF splits the line); W6b and W6d raw BEL / ESC likewise. | `briefFaultLine`: `escapeName` on `dir`, `fault.present`, `fault.missing`; `legacyPageLine(escapeName(fault.present))` only there (PL-E08 build-log text unchanged, D113). All 29 `-t W6` cases pass, plain-name W6 cases unchanged. |
| 5 cached-only removal, Both P | `git rm -r --cached of the translation brief alone: O2, that locale's rules at the primary page (P = %s)` (describe `a cached-only removal (S50, T-0058 item 1; P = %s)`) | Red, both P: `expected 1 to be +0` with stderr `錯誤: 輸入沒有有效的修補檔內容（傳入「--allow-empty」允許此行為）` then `[pre-commit] ✗ Could not put your staged changes under platform/ back: the stash push stopped partway …` (git's `No valid patches in input`, O5). | `scripts/pre-commit.sh`: before the push, a throwaway index (`GIT_INDEX_FILE=$WORK/probe-index`: `read-tree HEAD`, `add -A -- REST`, `diff-index --quiet --cached HEAD -- REST`) predicts the empty patch; only then the push's stderr goes to `$WORK/push-err`; if it fails after the entry was gained and the live index under REST equals HEAD, `git checkout --no-overlay "$OWN_ENTRY^2" -- REST` finishes git's step and the run continues; otherwise `push-err` is printed and the status is the push's. Header comment point 1 updated. |
| 5 real commit | `git commit after a cached-only removal records the re-targeted _redirects (P = %s)` | Red before the fix (same exit 1, O5), green after. Not first-run green, so the plan's "green on first run" note does not apply; the revert mutation (below) is red on it too. | none beyond the fix |
| 5 extra dirty state | `git rm -r --cached with an unstaged edit and an untracked file beside it: all restored byte-identical (P = %s)` | Green on first run, both P: the working tree then differs from HEAD, git's patch is non-empty, the push already exits 0. Guard that the fix leaves the normal path alone. | none |
| 5 whole challenge | `a cached-only removal of the whole challenge (declaration and both briefs kept on disk): O2, door's four rules gone (P = %s)` | Red before the fix (exit 1, O5), green after. | none beyond the fix |
| 5 primary brief alone | `a cached-only removal of door's primary brief alone is refused with VM10: exit 1, nothing changed, no stash entry left, no O5 text (P = %s)` | Red before the fix: stderr is git's `No valid patches` text and W9, not VM10 (`expected '錯誤: 輸入沒有有效的修補檔內容…' to contain 'platform/en/challenge/door/index.md not found; every challenge has a brief in the primary locale (en)'`). | none beyond the fix |
| 5 bash 3.2 | `H45: a cached-only removal (S50 clause 3; P = %s) with /bin/bash running the hook directly gives its outcome` (inside the H45 block; `/bin/bash` 3.2 is present here, so it ran) | Red with the fix disabled (exit 1), green with it. | none beyond the fix |
| 5 revert mutation | all of Row 5 | With `EMPTY_PATCH=false` forced: 10 failed (every Row 5 case but the extra-dirty-state guard, plus both H45 cases), 2 passed; restored. | |
| 6 gate | no new case; comment at the 0008 G3 case reworded (S50-q4) | `pnpm vitest run tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts`: 2 files, 320 tests passed. `git diff origin/main -- tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts`: the only removed lines are the three-line 0008 G3 comment and the `import { execFileSync }` line of `redirects.test.ts` (now `execFileSync, spawnSync`); no line inside an existing `it` changed otherwise. | none |

Notes for the coverage report: PL-E08's build log (`.vitepress/source-layout.ts`) does not escape names (outside S50, S50-q2). Tests build their expected escape text with a test-local `escapedName` over `jsonStringifyEscaped`, not the production helper. The three-case `describe` for rows 2 and 4 and the cached-only describe use `it` titles with the P interpolated, so the plan's `(P = %s)` titles read `(P = en)` / `(P = zh-TW)`. Rows 7 and V-S1 to V-S7 are not stage 5 work and are untouched.

Targeted commands (all with `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`):

- `pnpm vitest run tests/unit/site/redirects.test.ts -t "describe-untracked"`: 6 passed after the change.
- `pnpm vitest run tests/pre-commit-sh.test.ts -t "whole untracked locale folder"`: 4 passed.
- `pnpm vitest run tests/pre-commit-sh.test.ts -t "W4 names with control"`: 4 passed.
- `pnpm vitest run tests/pre-commit-sh.test.ts -t "W6"`: 29 passed.
- `pnpm vitest run tests/pre-commit-sh.test.ts -t "a cached-only removal"`: 10 passed; `-t "H45: a cached-only"`: 2 passed.
- `pnpm vitest run tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts`: 320 passed.

No commit, stash, checkout, reset or restore was run; no test wrote into the live tree.

### 2026-12-09 (executor, stage 5, fix round)

Finding (P1, row 3 boundary): `platform/<P>/challenge/` had one ESC case and no unchanged-name case, fewer than the plan's "the same table covers W4a (the declaration tree and `platform/<P>/challenge/`) and W4b (`platform/<T>/challenge/`)". Accepted. Fix in `tests/unit/site/redirects.test.ts` (describe `--describe-untracked`): a shared `trees(name)` helper yields the three trees (declaration tree and `platform/<P>/challenge/` as W4a, `platform/<T>/challenge/` as W4b); the 14-code-point table, the quote and backslash cases, and the unchanged-names list now run on all three, both P. No plan row dropped or shrunk; no production change.

Red check: the cases are regression guards over an existing production path, so they were green on first run (6 passed). Mutation check naming the new coverage: `untrackedLines` skipping `escapeName` for the primary locale's tree (`const dir = raw.split("/")[1] === primary ? raw : escapeName(raw)`) turns `a control character in a folder name is printed escaped (W4a, W4b)` red on both P (2 failed); restored, 6 passed. `pnpm vitest run tests/unit/site/redirects.test.ts -t "describe-untracked"`: 6 passed. No commit, stash, checkout, reset or restore was run.

### 2026-12-09 (parent, stage 5 full checks)

Full checks on this worktree after the executor's fix round. Surfaces: vitest (node), Playwright against a built site, the `create-wxl` package's own tests. No Browser panel run; V-S1 to V-S7 are stage 8.

- First full run, root `pnpm test --run` (with `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`): 143 tests failed in 6 files.
  - 142 failed because `.vitepress/wasm` did not yet exist in this worktree (`ChallengeLayout*.test.ts` and `challenge-keygen.test.ts`: "Failed to resolve import ../../wasm/virtual-fs/virtual_fs.js" and "Template WASM not found"). This is an environment gap, not a behaviour defect.
  - 1 was a teardown failure, `ENOTEMPTY` from `removeRepo` (`tests/__helpers__/preCommitRepo.ts:277`), in `git commit after a cached-only removal records the re-targeted _redirects (P = zh-TW)`.
- Same run: `WXL_SMOKE_PAGES=1 pnpm build` exit 0 (it built the wasm); `pnpm test:smoke` 112 passed; `pnpm --dir create-wxl test` 890 passed, 1 skipped.
- Rerun after the build: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run`: 154 files, 7302 passed, exit 0. The `ENOTEMPTY` teardown did not recur. It is recorded as an observed one-off teardown race of the temporary repository, not as a failure of the behaviour under test: the case itself passed on the rerun and in every targeted run above (`-t "a cached-only removal"`: 10 passed).
- `pnpm test:challenges` was not rerun for this ticket (no challenge file or exploit spec changed).

#### Coverage report (hard rule 2, at the close of this ticket's stage 5)

Header per `docs/agents/workflow.md:115`. Commands: root `pnpm test --run` (154 files, 7302 passed, rerun after the wasm build; see the entry above), `pnpm test:smoke` (112 passed), `pnpm --dir create-wxl test` (890 passed, 1 skipped). Per-file counts below come from `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts`: 2 files, 320 passed (`pre-commit-sh.test.ts` 252, `redirects.test.ts` 68). Row ids follow the plan's row numbers in "Test plan (stage 5)"; "stage 8" rows are observed on the ticket's preview deployments and are not unit tests.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| Row 1: 0010-S29 (hook) + 0010-S28 (`--describe-untracked`), W4b, a wholly untracked locale folder (S50 clause 1) | `tests/pre-commit-sh.test.ts`, describe `a whole untracked locale folder (S50, T-0058 item 2; P = %s)`: 2 per P, 4 in all | not measured (no coverage provider installed) | AC-1 (S50 clause 1; AC-32) | none |
| Row 2: 0010-S29 + 0010-S28, W4 control characters in a directory name, beside a tracked brief and inside a wholly untracked folder (S50 clause 2) | `tests/pre-commit-sh.test.ts`, describe `W4 names with control characters are escaped (S50, TB-S4; P = %s)`: 2 per P, 4 in all | not measured | AC-2 (S50 clause 2; AC-32) | none |
| Row 3: 0010-S28 (`--describe-untracked <file> --root <top>`), the code-point table and unchanged names, three trees (W4a, W4b) | `tests/unit/site/redirects.test.ts`, describe `--describe-untracked (0010-S28; S50, TB-S4), P = %s`: 3 per P, 6 in all (file total 68) | not measured | AC-2 | none |
| Row 4: 0010-S29 + `briefFaultLine` / `legacyPageLine` (W6a to W6d escaped) | `tests/pre-commit-sh.test.ts`, describe `W6 names with control characters are escaped (S50, TB-S4; P = %s)`: 4 per P, 8 in all | not measured | AC-2 (TB-S4, TB6 scope) | none |
| Row 5: 0010-S29 (hook; the stash), cached-only removal re-targets that locale's rules (S50 clause 3, D58), the real commit, the extra-dirty-state guard and the whole-challenge removal | `tests/pre-commit-sh.test.ts`, describe `a cached-only removal (S50, T-0058 item 1; P = %s)`: 5 per P, 10 in all; plus the two H45 cases `H45: a cached-only removal (S50 clause 3; P = %s) with /bin/bash running the hook directly` (inside `under macOS's /bin/bash 3.2 (H45)`, 6 in that describe) | not measured | AC-3 (S50 clause 3; AC-32) | none |
| Row 6: 0010-S29 (whole hook), the other refusals and outcomes unchanged | `pre-commit-sh.test.ts` 252 and `redirects.test.ts` 68, whole files (320, 0 failed); no line inside an existing `it` changed apart from the 0008 G3 comment (S50-q4) | not measured | AC-4 | none |
| Ticket record, T-0058's `revisit_when` fires | no test | not measured | AC-6 | stage 9: the Comments entry on T-0058 after the squash merge |
| V-S1 to V-S7 (0010-S50, stage 8) | no unit; terminal and Browser panel rows on the F-1, F-2 and temporary GitHub Pages previews | not measured | AC-5 (AC-58) | stage 8: they need the pushed branches, the previews and the user's approval for pushing and for the temporary range |

Notes: the per-describe counts were taken from the vitest JSON report of the run above. The 320 total equals the executor's earlier `320 tests passed`. The coverage column stays "not measured" because no `@vitest/coverage-*` package is installed in `node_modules`; the executor's mutation checks (revert of the fix, escape removed, expansion removed) stand in for line coverage on rows 1 to 5. This stage 5 entry changed no AC checkbox or status. The stage 6 entry move (`status: review`, ACs 1–4 checked) was made by the parent in commit `8b96262`. Correction (close-out, 2026-12-11): PL-E08's build log does escape names; it prints each path through `jsonStringifyEscaped`, with its quotes (D140), where W4 and W6 use the same escape without quotes. The stage 5 note above meant that S50 leaves that text unchanged.

### 2026-12-09 (executor, stage 6 fix round)

Reproducing commands for claims above. Each uses `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run <file> -t <name>`, git 2.54.0, run in this worktree, the file restored afterwards from a saved copy.

- "Red today ... (reproduced with git 2.54.0)": put `git show 18fd7a1:scripts/pre-commit.sh` over `scripts/pre-commit.sh`, then run `tests/pre-commit-sh.test.ts -t "whole untracked locale folder"`: 4 failed, 2 passed (corrected by the parent after the fix check re-ran it); the row 1 cases fail with `platform/<T>/challenge/door/: expected [] to have a length of 1 but got +0`. Row 5 (`-t "other states with the working tree|cached-only removal"`) fails with git's `error: No valid patches in input (allow with "--allow-empty")` and exit 1.
- `const dir = raw`: `sed -i '' 's/const dir = escapeName(raw)/const dir = raw/' scripts/generate-redirects.ts`; `tests/unit/site/redirects.test.ts -t "describe-untracked"` gives 2 failed; `tests/pre-commit-sh.test.ts -t "W4 names with control"` gives 4 failed.
- `git ls-files` without `-z`, newline split: `sed -i '' 's/git ls-files -z --others --exclude-standard -- "\$tree" > "\$WORK\/tree-files"/git ls-files --others --exclude-standard -- "$tree" | tr "\\n" "\\0" > "$WORK\/tree-files"/' scripts/pre-commit.sh`; `-t "wholly untracked locale folder is printed escaped"` gives 2 failed.
- `EMPTY_PATCH=false` forced: `sed -i '' 's/^  PUSH_STARTED=true$/  PUSH_STARTED=true; EMPTY_PATCH=false/' scripts/pre-commit.sh`; `-t "cached-only removal"` gives 12 failed, 2 passed (the stage 6 additions included).
- Expansion removed (also under `/bin/bash` 3.2): `sed -i '' 's#        \*/index.md) ;;#        */xindex.md) ;;#' scripts/pre-commit.sh`; `-t "H45: W4b"` gives 2 failed.
- The other mutations of the stage 5 table (an `escapeName` that also escapes non-ASCII; skipping `escapeName` for the primary locale's tree) are one-line edits of `escapeName` and `untrackedLines` in `scripts/generate-redirects.ts`, as described in their rows.

Stage 6 dispositions applied in this round (parent's list, "fixed in this ticket"):
- Comments of `scripts/pre-commit.sh` made true: header point 7 (the hook completes git's own `checkout --no-overlay <entry>^2` in the S50 clause 3 state), the push-stderr and "every other push" sentence, the throwaway index (the push's own `git add` is replayed there), the expansion trigger, and the `platform/challenge/` comment.
- The remedy's `git checkout` has `--quiet`. git 2.54.0 prints nothing for it either way (checked by removing the flag: the new stderr assertion stays green), so this is a first-run green with the mutation check "a stray unprefixed line after the remedy" (4 failed).
- F1: two new cases (staged edit reverted in the working tree; new file git-added then deleted), both P. On `18fd7a1`'s hook both exit 1 with git's `No valid patches` (O5, the working tree restored by that path); on this branch both give O2 with the index holding exactly the staged content and the working tree as it was. No remedy change was needed.
- F16: `git commit -a` after a cached-only removal (the hook runs on `index.lock`), both P, exit 0 and the committed `_redirects` re-targeted; green on first run (it fails on `18fd7a1`'s hook with the same O5 text, so the case guards the fix).
- F5: H45 case for the W4b expansion under a wholly untracked locale folder with W3 forced, both P (row 1's body is now `expectWholeUntrackedLocale`, shared); mutation above.
- F6: the cached-only runs set `LC_ALL=C`, so git's English `No valid patches` text is what the negative assertion looks for. Proof: with `if [ "$EMPTY_PATCH" = true ]` forced false the assertion fails with `expected 'error: No valid patches in input (all…' not to contain 'No valid patches'`; under the zh-TW git locale that assertion could not fail.
- F12: the fixture's gitconfig sets `maintenance.auto = false` and `gc.auto = 0`.
- F14: row 1 counts whole lines with `w4bLine`. F15: `redirects.test.ts` spawns `process.execPath`. STD-11: the symbolic-link sub-case is its own `it.skipIf(process.platform === 'win32')` with the reason in its title.
- F8: `traceability.md` revision 2.7 (wording only): W4 and W6 names are escaped since this ticket.

### 2026-12-09 (parent, stage 6 and 7 dispositions; 依使用者授權核准)

- The dispositions in `code-review-T-0078-disposition.md` and the stage 7 judgements in `security-T-0078.md` were made
  by the parent under the user's standing authorization (quoted in the first Comments entry; scope "this ticket's
  stages 5-9") and are listed to the user. The rule is T-0077's fixed rule (a) to (e).
- Decided under the standing authorization: STD-9 (coverage stays "not measured", as in earlier tickets); STD-12 (the
  wording is in the branch commit message; the squash message is written anew with `tw-emoji-commit` at landing and
  uses 語系資料夾); F2 (the probe's blobs are the same objects the stash writes, local, unreachable after the drop,
  pruned by gc); F3 (a probe failure is a new early failure point with git's own error; accepted); F9 (quote and
  backslash escaping, approved as S50-q1).
- Another ticket or step: F7 and security C1, C2, C4 (other hook lines print names raw, outside TB-S4; input for the
  epic's chain analysis); F10's behaviour half and C7 (a wholly untracked `platform/challenge/`; candidate ticket,
  listed at close-out); F11 (residual O5 variants, untrack-and-ignore and sparse checkout; not regressions).
  Quality-only cleanup, not this ticket: STD-13, SMELL-1 to SMELL-8.
- The checker left two P1 items open (F6 partly, STD-10 partly) and some P2 items; they are listed in the disposition
  file and in "Stage 6 review" above. One correction to the executor's entry above: the "Red today" reproduction on
  `18fd7a1`'s hook with `-t "whole untracked locale folder"` gives 4 failed, 2 passed (the checker reran it), not 6
  and 2; the red result holds.
- Fix-round commands and results (git 2.54.0, this worktree):
  - `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts`, run three times: 2 files passed, 330/330 each time (320 before the round).
  - `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run`: exit 0, 154 files, 7312 tests passed.
  - Red and mutation checks, files restored from saved copies afterwards: main's hook (`18fd7a1`) over `pre-commit.sh`: the F1 states and F16 fail with `No valid patches` (exit 1), the row 1 cases fail with `expected [] to have a length of 1`; `const dir = raw`: 2 + 4 failed; `ls-files` without `-z`: 2 failed; `EMPTY_PATCH=false` forced: 12 failed in the cached-only tests; expansion removed under bash 3.2: 2 H45 failed; a stray stderr line: 4 failed; forced-false `EMPTY_PATCH` branch: the `LC_ALL=C` `No valid patches` assertion fails. First-run greens (recorded with a mutation check): the `--quiet` remedy (git prints nothing either way), the `git commit -a` case.
  - The checker's independent reruns on a scratch copy: `EMPTY_PATCH=false` sed 12 failed, 2 passed; `xindex.md` 2 failed; `ls-files` without `-z` 2 failed; `const dir = raw` 2 and 4 failed; seven further F1-style states all gave O2 with index, files and untracked list unchanged. `git status` showed only the six expected files modified.


### 2026-12-09 (parent, after the stage 6 fix check: two P1 closed by the parent; 依使用者授權核准)

The fix check left two P1 (one fix round only, so the parent applied them directly, under the user's standing
authorization quoted above, and listed them to the user). Commands run in this worktree on 2026-12-09 with the prefix
`GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`; each mutation was undone by copying
the saved file back, and `pnpm vitest run tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts` then gave
330 passed.

- F6, the two cases it missed: "a cached-only removal of the whole challenge" and "a cached-only removal of door's
  primary brief alone is refused with VM10" now run the hook with `GIT_ENGLISH` (`LC_ALL=C`). Proof, the checker's own
  mutation: remove ` 2> "$WORK/push-err"` from the push in the `EMPTY_PATCH` branch (`scripts/pre-commit.sh:561`), so
  git's text reaches the terminal; `pnpm vitest run tests/pre-commit-sh.test.ts -t "a cached-only removal of (the
  whole challenge|door's primary brief alone)"` → 4 failed (both cases, both P); restored → 4 passed.
- STD-10, mutation claims without a command (each: edit, `pnpm vitest run <file> -t "<filter>"`, result):
  - M1, `escapeName` also escapes non-ASCII: insert
    `s = s.replace(/[^\x00-\x7f]/gu, (c) => "\\u" + c.codePointAt(0).toString(16))` as the first line of `escapeName`
    (`scripts/generate-redirects.ts:557`); `tests/unit/site/redirects.test.ts -t "prints unchanged"` → 2 failed.
  - M2, `untrackedLines` skips the escape for the primary locale's tree:
    `sed -i '' "s|    const dir = escapeName(raw)|    const dir = raw.startsWith(\`platform/\${primary}/\`) ? raw : escapeName(raw)|" scripts/generate-redirects.ts`;
    `-t "printed escaped"` → 2 failed.
  - M3, a stray unprefixed stderr line after the remedy: add `echo stray >&2` on the line after
    `git checkout --quiet --no-overlay "$OWN_ENTRY^2" -- "${REST[@]}"` (`scripts/pre-commit.sh:573`);
    `tests/pre-commit-sh.test.ts -t "cached-only"` → 4 failed, 10 passed.
  - M4, F6's "`EMPTY_PATCH` forced false" names the push branch: `sed -i '' '560s/if \[ "$EMPTY_PATCH" = true \]; then/if false; then/' scripts/pre-commit.sh`;
    `-t "cached-only|other states"` → 16 failed, 2 passed.
- P2 from the check, also closed: the "Red today" count above is corrected to 4 failed, 2 passed (the check re-ran
  it); traceability's D140 row and B-T2 row (the two passages item 11 did not cite) are brought in line with revision 2.7.

### 2026-12-09 (parent, full checks after the rebase onto T-0079)

T-0079 landed on `main` as `cf00fbd` (#97) while this ticket was in stage 6, so the branch was rebased onto it without
conflicts (HEAD `90860f7` at the time). Full checks on that HEAD, run once, sequentially, in this worktree:
`GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run` → 154 files, 7457
passed, exit 0; `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build` exit 0, then `pnpm test:smoke` (same prefix) → 120 passed;
`pnpm --dir create-wxl install --frozen-lockfile && pnpm --dir create-wxl test` → 890 passed, 1 skipped (Windows only).
`main` then gained only ticket records (`ad26d76`, #98); the branch is rebased onto it before the push.

### 2026-12-10 (parent, stage 8 external actions, approved by the user in person on 2026-12-09)

- The user, in chat on 2026-12-09, after the actions were listed (push `stage8/T-0079`, `stage8/T-0079-en`,
  `stage8/T-0078`, `stage8/T-0078-en`; create the public temporary ranges `CXPhoenix/wxl-e2e-0010-t0079` and
  `CXPhoenix/wxl-e2e-0010-t0078`; delete all six once verification is done): 「同意，照做」. On 2026-12-10, after a pause:
  「可以繼續」.
- Done: ticket branch rebased onto `ad26d76` and pushed (`9777272`). F-1 `stage8/T-0078` = `9777272` + `17db9fd`,
  F-2 `stage8/T-0078-en` = `9777272` + `8ff52fa` (fixture files from T-0077's `010f23b` and `b5496ee`; `_redirects`
  regenerated by this ticket's hook), both pushed. F-3: create-wxl packed at `17db9fd` (`dist/source.json` commit
  `17db9fdeae7bdab27e893ae85e360f733f9727c8`), range made with `CREATE_WXL_COMMIT=17db9fd… npx --yes --package <tarball>
  create-wxl wxl-e2e-0010-t0078 --author 'Stage Eight' --repo CXPhoenix/wxl-e2e-0010-t0078 --host github-pages
  --site-name 'Stage Eight Range' </dev/null` (commit `e7161f9`, no `create-wxl/`, `range.json` without
  `primaryLocale`), repository created public, Pages source set to GitHub Actions, pushed, deployed by
  `gh workflow run deploy.yml` (run 48536273240).

### 2026-12-10 (parent, stage 8 result and dispositions; 依使用者授權核准)

V-S1–V-S7 ran on F-1, F-2, F-3 and a scratch clone of F-2 with the strict procedure in the first prompt; every row
passed and every independent checker (Opus 5.5, raw evidence only) agreed on behaviour and procedure. The checkers and
executors listed 24 deviations and evidence gaps; the parent's disposition of each is in
`review/stage8-T-0078.md`, "parent 的處置" (none needs a rerun; the scratch clone's `git commit -m` was allowed by the
parent's own instruction for a never-pushed throwaway clone). Two extra observations of this ticket's own behaviour on
a real range also held: a cached-only removal commits with exit 0 and re-targets `_redirects`; a wholly untracked
locale folder gets one W4b line per brief. The AC-58 criterion is checked.

### 2026-12-10 (parent, landing)

Landed on `main` as `7a4d6da` (squash of PR #99, merged by the parent under the user's standing authorization on
2026-12-10T12:08:41Z). PR #99's head `fde504e` passed all 10 checks (`gh pr checks 99`); `main`'s tree at `7a4d6da`
equals `fde504e`'s (`git diff --stat fde504e 7a4d6da` prints nothing). T-0058's Comments name this merge (its
`revisit_when` fired) and that ticket is `done`. Status set to `done`. Stage 8's fixture branches and F-3 are deleted
after this record (the user's approval of 2026-12-09).
