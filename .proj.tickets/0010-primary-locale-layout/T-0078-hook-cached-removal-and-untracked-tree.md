---
id: T-0078
title: The hook handles a cached-only removal and names an untracked tree
epic: 0010-primary-locale-layout
status: processing
blocked_by: [T-0077]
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
3. W4 prints a directory name with its control characters to the teacher's terminal (TB-S4). Since
   T-0077 the listing is described by the generator's TypeScript (`--describe-untracked`, D65),
   where escaping is simple.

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
folder; W4 prints control characters in a directory name escaped.

## Acceptance criteria

- [ ] S50: with 0007 W3 forced and nothing under `platform/en/` tracked on a `P = zh-TW` fixture, W4
  names `platform/en/` (or each untracked brief under it) with W4b's effect, and the same for
  `platform/zh-TW/` on a `P = en` fixture, with a case each (AC-32; S51 is T-0077's)
- [ ] S50: a directory name with a control character is printed escaped, with a case (AC-32)
- [ ] S50: a commit staging only `git rm -r --cached` of a challenge's translation directory exits 0
  and stages a `_redirects` whose rules for that locale point at the primary-locale page (D58), with
  a `pre-commit-sh.test.ts` case, on both `P` (AC-32)
- [ ] The hook's other refusals and outcomes are unchanged: every T-0077 case of
  `pre-commit-sh.test.ts` passes unchanged
- [ ] V-S1–V-S7 (AC-58), as below
- [ ] After landing, T-0058's Comments name this ticket's merge (its `revisit_when` fires)

## Stage 8

Its own row S50 is a unit row. As the last ticket of area S (T8), it runs the V-S table in full:
V-S1 and V-S2 (terminal, `curl` against F-1 `stage8/T-0078`'s Cloudflare Pages preview), V-S3 and
V-S5 (Browser panel on F-1 and F-2 `stage8/T-0078-en`, challenge pages with the panel open), V-S4
(terminal and Browser panel on F-2), V-S6 (Browser panel on a temporary GitHub Pages range from
F-1's head), V-S7 (terminal, a scratch clone of F-2 with the hook installed). Pushing the branches,
creating the temporary range and deleting them each need the user's approval first.

## 給使用者（zh-TW）

T-0058 整張搬進這個 epic（D72）：pre-commit hook 三個原本就有的問題。一是只用 `git rm -r --cached` 把翻譯目錄移出 index 時，stash 會中斷、結束在 O5；二是整個語系資料夾都沒被追蹤時，W4 什麼都不列——新版面下老師新增一個語系的翻譯，正好就是這種情況；三是 W4 會把目錄名稱裡的控制字元原樣印到終端機。這張票在 T-0077 改好 hook 之後才開始，把三個問題修掉並各補測試。它是短連結區最後一張票，所以第 8 階段要把 V-S1–V-S7 全部重跑一次（Cloudflare 預覽、暫時的 GitHub Pages 靶場與暫存 clone，推分支與建立靶場前都會先問你）。要確認的決策只有 D72。

## Test plan (stage 5)

Approved under the user's standing authorization (renewed 2026-12-08; see Comments). This is revision 2: one review round, which resolved four findings (see "Changes in revision 2" at the end). It was drafted at `0d277fa`, which is `origin/main` (`18fd7a1`, T-0077's squash) plus ticket-record commits. It is checked against these sources:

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

## Comments

### 2026-12-09 (parent, new session; standing authorization renewed)

- The user, in chat on 2026-12-08, quoted: 「授權：所有建議我都同意，權限都授權到兩個 epic 完成，範圍照 .proj.handoffs/2026-11-15-0034-primary-locale-epics.md 的「已核准的決定與授權」。每一項核准仍要列給我看。executor 要我決定的事，請在票的 Comments 引用我這段話並寫明範圍。」
- Scope: this ticket's stages 5–9, and the decisions an executor would otherwise refer to the user inside them,
  provided the decision follows the approved test plan, the spec and the agent's recommendation, and is listed to the
  user. Epic 0011 comes after the release (the user's answer the same day: 「排在推版之後」).
- Not in scope, still stopped for the user in person: creating or deleting a GitHub repository, including stage 8's temporary ranges; pushing the stage 8 fixture branches (`stage8/T-0078`, `stage8/T-0078-en`) and deleting them afterwards; any release (`v*` tag); RP2; RP5; any step that needs the user's npm login.
- Test plan (stage 5) drafted against `bba893e`, reviewed by two independent Opus 5.5 reviewers on a frozen rubric
  (coverage and correctness), revised once, re-checked; approved under the authorization above and listed to the user.
  The parent corrected two cases of the W6 row after the reviewer's re-check (both P0 against D64 and D69; one fix round only, so the parent applied the reviewer's stated fix): W6c writes the brief at P (a translation-only brief also faults `missing-primary`, S35 (iv)); W6d uses the old-layout path `platform/challenge/c\u001bd/index.md` (a page directly in `platform/` is no `old-layout` fault, `scripts/generate-redirects.ts:468-472`).
- Decisions confirmed under the same authorization and listed to the user: D72.
