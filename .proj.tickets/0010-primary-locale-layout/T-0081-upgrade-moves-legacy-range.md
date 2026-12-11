---
id: T-0081
title: The upgrade moves a legacy-layout range
epic: 0010-primary-locale-layout
status: done
blocked_by: []
---

## Context

After T-0077 upstream is in the new layout, and a range still in the legacy layout cannot build. A
teacher who upgrades with `pnpm range:upgrade` gets the layout move done by the upgrade (T4): it
decides by content whether the teacher's range and the base are in the legacy layout (D91, D92,
D100), transforms the base physically into B′ at the end of step 7 (D93), plans the teacher's move
in 8a (U-§4 discovery, D125, D139, D142; range checks RC1–RC6), runs 0006's three-way merge on B′, o′
and T (D94), applies moves with deletions then writes (D101–D103), records `primaryLocale: "en"` only
when all three of D105's conditions hold: the run is crossing (from a legacy-layout upstream
version), it moves the teacher's range (the range was still on the legacy layout), and the range's
`range.json` has no own `primaryLocale` key yet (U90–U94, U140; U135), reports the moves in report R6 and
introduced declaration mismatches as UP-A16 (D104, D106, D120), and stops before writing with
UP-E14 on every condition D96–D100 names. The restore commands and signals keep 0006's AC-11. It
uses T-0076's `planLayoutMove` and the new-layout targets T-0077's tree produces.

It also carries what describes the move: U135's two GLOSSARY sentences (設定紀錄 and 搬家, N17; B90
leaves them to this ticket, K-9) and the READMEs' upgrade section (U137). As the epic's last ticket
by id it carries the close-out documents B88 (OQ-024 closed) and B89 (the release-note input), as
0008's T-0057 carried its close-out; if another ticket of the epic lands after it, those two move to
that ticket with a Comments entry. They are area B rows, so the ticket holding them when it lands is
area B's last ticket if it lands after T-0080 (T8): it then runs the V-B table, V-B1–V-B7, in full
as T-0080's Stage 8 lists them. No V-B row reaches B88 or B89; V-U5 cites B89 (and T-0077's B84)
and runs here.

Stage 8 is area U's: a range made by the published `create-wxl@3.0.0` with a teacher's own challenge,
upgraded with the tarball packed from this ticket's pushed head A (`CREATE_WXL_COMMIT=<A>`), and
forks without `range.json` (D111). The surfaces override the preview-deployment rule as 0006 did
(0010-S51, 0010-S52): the result of an upgrade is a local tree. Publishing create-wxl is not part of
this epic (R31).

**Decisions to confirm before implementing:** D96, D100, D102, D105 (narrowed in the self-check to a
crossing run that moves the teacher's range), D106, D109, D120, D125, D139, D142; and the base-side
UP-E14 lines without the token's sentence (U-§4, from the self-check).

Spec: `spec.en.md` revision 2 (amended through traceability revision 2.11), AC-44, AC-46–AC-52, AC-54, AC-60, and AC-10's close-out rows;
`traceability.md` revision 2.11 (erratum E1-E6 in U-§4), D91–D112, D120, D125, D139, D142, constraint T4, U-§1, U-§4 (step
order, discovery, split and range checks, codes, canonical sentences, report, `range.json`),
"Overridden contracts › Area U", "Trust boundaries › Area U", "Stage 8 plan › Area U"; 0006's
traceability for the rows it amends.

## Deliverable

`pnpm range:upgrade` on a legacy-layout range moves every legacy page into the English locale
folder, splits each English brief into its brief and `challenge.yaml`, strips the declaration keys
from translation briefs, merges upstream's changes at the new paths, writes `primaryLocale: "en"`
when the run is crossing, moves the teacher's range and finds no own `primaryLocale` key in its
`range.json`, lists every move in report R6 and every introduced mismatch as UP-A16, exits 0, and is
undone exactly by the restore commands; every stop happens before anything is written.

## Acceptance criteria

- [x] U1–U10, U13, U151: when the move happens, for each layout of the teacher's range, B and T;
  UP-I01 and the version stops before any move; `target-layout` (AC-44, AC-47, AC-49, AC-51; U11 is
  T-0076's)
- [x] U32: moved and declared files' modes (AC-48)
- [x] U40–U46, U48, U49: UP-A16 exactly for introduced mismatches, sorted and escaped (AC-46,
  AC-50; U47 is T-0076's)
- [x] U50–U63, U144, U148, U153, U154: every UP-E14 stop of the range and base sides, UP-E11 and
  CW-E14 instead where a read or git command fails, excluded areas untouched (AC-47; U12, U25,
  U27–U29 are T-0076's)
- [x] U70–U85, U149: P-2 and 0006 M5–M12 at the destinations, 0006 U17's branches unchanged (AC-48)
- [x] U90–U94, U140, U143: `range.json` after a crossing and a non-crossing run (AC-49)
- [x] U64, U100–U108, U138: report R6, report R2 without moves, the R4 crossing lines, both
  languages, `UP_ARGS` (AC-50)
- [x] U110, U111: UP-A12 in a crossing run, none from the old home page (AC-51, which this ticket
  closes; U112–U116, U145, U152 are T-0077's)
- [x] U120–U124: the restore commands and signals after a moved run (AC-52)
- [x] U135, U137: the GLOSSARY's 設定紀錄 and 搬家 state D105's three conditions; the READMEs'
  upgrade section (AC-54)
- [x] B88, B89: OQ-024 closed and the release-note input, at the epic's close-out (AC-10, which this
  ticket closes; B84–B87 and B90 are T-0077's)
  Follow-ups added by stage 8 (2026-12-11, revision 2.10), both for the close-out: (1) a README
  sentence beside `pnpm test`, in both languages: the redirect checks read git's index, so stage or
  commit first, and build before testing (also covers ordinary challenge authoring); R4's text is not
  changed. (2) With B89's release-note input: a fork whose merge moved every page builds and now
  serves Traditional Chinese at the root until `range.json` gains `"primaryLocale": "en"`; on a
  file-location conflict, accept git's path. B84's README sentences on this are decided then.
- [x] V-U1–V-U5 (AC-60), as below
- [x] "Overridden contracts › Area U", except the `ANCHOR_PATHS` and `PLATFORM_HOME_RELS` rows
  (T-0077's), change only as stated; every existing `upgrade-*.test.mjs` case passes unchanged
  except the fixtures of 0006 U21, 0006 U24 and 0006 U69 that the table names

## Stage 8

Area U's V table in full, V-U1–V-U5, with A the pushed head of this ticket's branch (codeload serves
`CREATE_WXL_COMMIT=<A>`) and the tarball from `npm pack` at A: V-U1, V-U2, V-U4 and V-U5 in the
terminal (0010-S51) on F-4 `rel` and F-5 `fork` and `fork0`; V-U3 in the Browser panel on F-4 built
and served locally (0010-S52), challenge pages with the panel open. Before: `v3.0.0^{commit}` and
`v3.1.1^{commit}` recorded. Not run (R31): `pnpm range:upgrade` through the registry. V-U1–V-U5
also observe T-0077's S51, S52, A12, A16 and B84, which T-0077 cannot run before this ticket's move
(tickets.md, T8 check). If this ticket lands after T-0080 while it holds B88 and B89, it also runs
V-B1–V-B7 in full (Context). Pushing the
branch needs the user's approval first; the temporary ranges are deleted afterwards.

## 給使用者（zh-TW）

T-0077 之後上游已是新版面，還在舊版面的靶場建置不起來。這張票讓 `pnpm range:upgrade` 替老師搬家（T4）：看檔案判斷老師的靶場與上游舊版是不是舊版面；把上游舊版先搬成新版面再做三方合併；把老師的英文頁面移進 `platform/en/`、從英文說明頁抽出題目宣告寫成 `challenge.yaml`、刪掉翻譯說明頁裡的宣告欄位；只有三個條件都成立時才在設定紀錄記下主語系 `en`：從舊版面的上游版本升級、老師的靶場還在舊版面而真的搬了家、而且設定紀錄還沒記主語系；報告多一段 R6 列出所有搬家，翻譯與英文宣告不一致時列 UP-A16；遇到無法安全搬家的情況，在寫入任何檔案之前以 UP-E14 停下。還原指令與訊號處理維持 0006 的保證。GLOSSARY 的設定紀錄與搬家兩句、README 的升級段落也在這張票改；它是這個 epic 票號最大的一張票，所以也帶 epic 收尾的 OQ-024 結案與 release note 素材；如果有別張票比它晚合併，這兩列就移到那張票。帶著這兩列的票如果比 T-0080 晚合併，它就是建置區最後一張票，第 8 階段要再把 V-B1–V-B7 全部跑一次。第 8 階段用已發布的 `create-wxl@3.0.0` 建一個帶老師自己題目的靶場，再用這張票推上去的 commit 打包升級，另外測兩個沒有 `range.json` 的 fork；推分支前會先問你。要確認的決策：D96、D100、D102、D105、D106、D109、D120、D125、D139、D142，以及 base 側的 UP-E14 行不附 token 的說明句（U-§4）。依 erratum 2.9（E1、E4）：靶場同時有內容問題與路徑問題時，第一次升級只列出內容問題，修好後再跑一次才看得到路徑問題；路徑上有符號連結時，同一路徑的其他問題也要等連結移除後的下一次才會列出。

## Test plan (stage 5)

Approved (2026-12-10): draft 3, under the user's standing authorization, E1-E5 as draft 2 stated them confirmed by the user in chat on 2026-12-10 (「都照建議」); to draft 3's added sentences the user's reply was 「痛一」, which the parent read as 「同意」 and told the user so in its next message; no correction received by 2026-12-11 (see Comments, 2026-12-10). Drafted against `main` at `e3f4cd6` (T-0076–T-0079 landed) and T-0080's branch head `2aaaf12` (`traceability.md` revision 2.8 there; every `traceability.md` line number below is that head's). Columns follow `docs/agents/workflow.md` stage 5; conventions as in T-0077's plan. One line per claimed row (84 area U rows, B88, B89), then the contract rows, then stage 8 (V-U1–V-U5). Area U run rows live in create-wxl's own vitest suite (`create-wxl/vitest.config.mjs`, `test/**/*.test.mjs`). Draft 2 resolved the review's P0/P1 findings; draft 3 resolves the recheck's two P1 (E3, E4, U51, U63). What each draft changed is listed at the end.

### Entry conditions

- T-0080 lands first (`blocked_by: [T-0076, T-0077, T-0080]`). The branch `tickets/T-0081/upgrade-moves-legacy-range` is cut from `main` after it. `git -C .claude/worktrees/t0080 diff main --stat` (head `2aaaf12`) names 22 files: none under `create-wxl/`, not `GLOSSARY.md`, not a README, not `.proj.specs/OPEN-QUESTIONS.md`. The only file both tickets edit is `traceability.md` (2.8 there).
- **Erratum, revision 2.9.** E1–E5 as draft 2 stated them were approved by the user in chat on 2026-12-10 (「都照建議」). Draft 3 completes the text of E1, E3 and E4 so that every expected array follows from the rules as written; the added sentences are marked **Draft 3** in the table and are open item 1. Rows U50, U51, U54, U55, U57, U61, U63 and U153 depend on the erratum.
- `pnpm --dir create-wxl install --frozen-lockfile && pnpm --dir create-wxl test` needs Node >= 22.13 (this machine: v22.22.3). Baseline on `e3f4cd6`, this machine: `npx vitest run test/run-git.test.mjs` in `create-wxl/` gives 29 passed, 1 failed: "on win32, finds git.exe through a case-insensitive Path variable" (`test/run-git.test.mjs:682`, `result.code` is `null`), environmental. "Green" below means the create-wxl suite with exactly that one failure and no other; the baseline is re-measured on the `main` the branch is cut from.
- The full suites are run by the parent's suite step, one at a time, after a disk-space check (the T-0077 run hit `ENOSPC`).

### Erratum 2.9 (as proposed; applied as `traceability.md` U-§4 "Erratum, revision 2.9 (E1–E6)", E6 added 2026-12-11)

| Id | Clarification | Why it is needed (evidence) | Checked against |
|---|---|---|---|
| E1 | RC1–RC6 run only when 0010-S45 returned move ops. When 0010-S45 returns failures, 8a prints the discovery failures (walk, gitlinks, D125, and D139's `symlink` for a page it does not read; **Draft 3**) and 0010-S45's failures, and runs no range check | Step 8a says the range checks run "on every path a move op deletes or writes"; the landed `planLayoutMove` returns `{ failures }` with no ops (`layout-move.mjs:346-350`, `:412-414`). Draft 1's reading (checks on path sets derived from discovery) was a new guarantee | D96: "every failing path" is every failure that is defined; a teacher with both a content failure and a range failure needs two runs (stated to the user). D125 and D139: their checks are discovery and still run. D142: unchanged. U59, U148: unchanged. U61's matrix cell ("three failures at two paths") is met by range tokens alone |
| E2 | Lines are one per (path, token) on every side. When one `from` has several failing destinations, its `target-exists` line names the first `to` in UTF-16 order | `planLayoutMove` pushes one `target-exists` per existing `to` (`:406-411`), and a brief has two (`move`, `declare`); the stops preamble says "one per path and token, D125" | D125 (same rule, stated there for brief paths). UP-E14's code row ("the path, and the destination for `target-exists`"): one destination is named. The teacher meets the second destination on the next run |
| E3 | A page the walk finds untracked is token `ignored` when `git check-ignore -q --no-index -- ./<path>` reports it ignored (RC4's condition) and token `alias` when it does not (RC3's third clause); the walk makes that one call for each such page. It is not a move op's `from` and has no `to`. **Draft 3:** (a) So it is not an input of 0010-S45: in the paragraph under the transform's signature (`traceability.md:1378-1381`), "on the teacher's range, every tracked path under `platform/` and every file the 8a walk found, read from disk by path" becomes "on the teacher's range, every tracked path under `platform/` that 8a read from disk by path (D139)". (b) Every `from` and every stripped translation brief is therefore a tracked path, so on a move op's path RC4 and RC3's third clause are never true and make no git call; their conditions are evaluated where an untracked page is met: by the walk (this row) and by D125 (a translation brief path). (c) The CW-E14 sentence (`traceability.md:1541-1542`) becomes: "CW-E14 also covers every `git check-ignore` call 8a makes (the walk's call on an untracked page, D125's call on a translation brief path, and RC6's call on a `to` or a declaration file) exiting outside 0–1 or rejected by `runGit` (0006 D19)." | Discovery says "token `ignored`" on the ground that step 4 left no other untracked file; on a case-insensitive file system a tracked `platform/Guide/a.md` leaves `platform/guide/a.md` untracked and not ignored (U55). Recheck: RC3 and RC4 apply to a `from`, which this row says a walk-found page is not, and `:1378-1381` made it a transform input; the old CW-E14 sentence named "RC3, RC4 and RC6", so it covered neither the walk's new call nor D125's existing one | D96: the walk-found page keeps its one line; no other line changes. D125: its call is unchanged and is now named in the CW-E14 sentence. D142: "a git command failure" in 8a already meant every call; U63 now has a case for each of the three (walk, RC6, D125). RC1, RC2, RC5, RC6: unchanged. RC3: its first two clauses still apply to every op path; the third fires only through the walk (U55 case 1). RC4: its condition fires only through the walk (U53 cases 1–3, 5) and D125 (U53 case 4). Open item 2 (U68 (b)): `Platform/` is not walked, so that case stays exit 0 |
| E4 | **RC1 is final for a path (Draft 3 completes draft 2's "RC1 is evaluated first").** RC1 is evaluated first, on every path of the move plan. A path RC1 fails gets its one `symlink` line and no other range check is evaluated for it: not RC2; not RC3 (no `lstat` or `realpath` name-on-disk test of the path or of its deepest existing proper ancestor, and no fold-collision line for it); not RC5 (neither the `lstat` clause nor the parent clause); not RC6 (no `git check-ignore` call). The path stays a member of the sets other paths are compared with (RC3's P-4 clause, RC5's "is tracked"). Discovery follows the same rule: when D125's link clause holds for a brief path, its `ignored` clause is not evaluated and no `git check-ignore` call is made for that path. A tracked legacy page D139 does not read (a symbolic link at the page path or above it inside the range) is not an input of 0010-S45 (E3 (a)), so it is no op's `from` and its destination is not checked; its `symlink` line is D139's, the same (path, token) RC1 would print for it | Measured for draft 3, git 2.50.1: with `platform/en` a tracked link, `git check-ignore -q --no-index -- ./platform/en/index.md` exits 128 ("is beyond a symbolic link"); with `platform/zh-TW` a tracked link, the call for `./platform/zh-TW/challenge/s1/index.md` (D125's) exits 128 too; a link itself as the path exits 1. Either 128 would be CW-E14 and hide U51's and U153's `symlink` lines. RC1–RC6 each apply on their own and are not first-match as 0006's P-3…P-10 are (`merge-plan.mjs:436` onward, each match ending the path with `continue`): without this rule P-9's test (`hasNameAlias`, `merge-plan.mjs:158`) takes the link `platform/en` as the deepest existing ancestor, `realpath` gives `<root>/docs-en`, and each `to` gains an `alias` line (six lines in U51 case 4, not three); RC5's `lstat` follows the linked parent, so a `target-exists` line would depend on what `docs-en/` holds. 0010-S45 takes `{ path, bytes, mode }` (`layout-move.mjs:312`) and D139 forbids the read, so a link page has no bytes to give | 0006's order: P-3 before P-4…P-10, each ending the path (`merge-plan.mjs:438-442`), and its P-9 note, "It runs after P-3, so a symbolic link is UP-A7 before `realpath` would follow it" (0006 `traceability.md:217`). D96: every failing path still prints a line; a path RC1 fails prints `symlink` alone, and a second failure of that path, or of a link page's destination, is met on the next run, once the link is gone (the same kind of cost as E1). D125: "a path RC1 also finds `symlink` is printed once" holds; its `ignored` clause is skipped only where git cannot answer. D139: "not read and fails `symlink`" is unchanged; this row adds only that the page is no op's `from`. D142: a `check-ignore` failure on a path that is not behind a link is still CW-E14 (U63). RC2: U54 holds no link (`platform/en` is a directory there), RC1 passes, and RC2 is not final. RC3: U55, U56, U57 and U61 hold no link. RC4: makes no call on an op path (E3 (b)). RC5: in U50 case 3 `platform/en` is a regular file, not a link (`hasSymlinkInPath` reads `ENOTDIR` as "no link", `merge-plan.mjs:132`), so RC1 passes and RC5's parent clause fires; draft 2's sentence "RC5's parent clause does not count a symbolic link" is now a consequence of this rule and is dropped. RC6: U58 holds no link. Known consequence: open item 6 |
| E5 | Every UP-E14 line names the path that was checked: a `to` or a declaration file for RC1–RC3 and RC6 on it; `target-exists` names the `from`, then the `to`. U57's cell reads "both legacy pages and both destinations (four lines)" | RC3 applies to "every `from`, `to`, …" and compares against "every `to`", so both destinations of U57 fail too; the matrix cell said "both paths" | D96, D125 ("as every UP-E14 line names its path"), U58 (names the `to`) |

#### E4 applied to the rows it touches (draft 3)

"Fails RC1" lists the plan paths for which the range checks stop at RC1. EN3 is defined under Conventions.

| Row, case | Fails RC1 | What the remaining rules give | `UP-E14` lines |
|---|---|---|---|
| U50 (1)–(5) | none: no fixture holds a link; in (3) `platform/en` is a regular file | RC5 and RC6 as draft 2 derived them | unchanged: 1, 2, 3, 1, 1 |
| U51 (1) | none: the link page is no op's `from` | D139 and the walk both find `platform/guide/a.md`, one line per (path, token); its destination is not a plan path; every other op passes RC1–RC6 | 1 |
| U51 (2) | none: no plan path lies under `platform/guide` | the walk reports the link `platform/guide` (`stat` says directory) | 1 |
| U51 (3), (6) | none | the walk reports the `.md` link; E3's call is for regular files only | 1 each |
| U51 (4) | the three `to`s under `platform/en` (EN3) | nothing further for those three; the declaration file, the stripped brief and every `from` pass RC1–RC6 | 3 `symlink`, no `alias`, no `target-exists` |
| U51 (5), U153 (b)–(d) | none: the brief under the link is not tracked, so there is no strip op | D125's link clause, final: no `check-ignore` call for the brief path | 1 (U153 (d): 3) |
| U54 (1) | none | the gitlink scan | 1 |
| U54 (2) | none: `platform/en` is a directory | RC2 fails each `to` under the gitlink; RC3 passes (`realpath` of `platform/en` is itself); RC5 passes (the submodule holds only `kept.txt`); RC6's call exits 1 under a submodule (measured) | 3 `submodule` |
| U55 (1), (2) | none: no link | RC3 as draft 2 derived it; in (1) the walk's call (E3) answers "not ignored" | unchanged: 3, 3 |
| U57 | none: no link | RC3's P-4 clause on two `from`s and two `to`s | unchanged: 4 |
| U61 (1), (2) | none: no link | (1) RC6, RC3, RC5; (2) E1 | unchanged: 3, 2 |

### Facts measured on `e3f4cd6`

- `create-wxl/src/upgrade.mjs:108-568` (`runUpgradeBody`): step 7 ends at `:469`, `checkpoint('step-8')` at `:476`, `planMerge` at `:480`, `applyMerge` at `:512`, `buildReport` at `:551`. No 7a, 7b or 8a exists.
- `create-wxl/src/merge-plan.mjs:367` (`planMerge`) makes 0006's `ls-files -z` and `ls-files -s -z` calls itself (`:376-377`) and reads o from disk (`:505`). `ANCHOR_PATHS` (`:40`) is already D107's nine paths (T-0077, U112). Its 0006 M5 comment is at `:516-518` (`newFileExecutable`).
- `create-wxl/src/merge-apply.mjs:40` (`buildRangeJson`) replaces or prepends `upstream` only; `:104` (`applyMerge`) knows ops `{ path, action, content, existedBefore, newFileExecutable }`.
- `create-wxl/src/upgrade-report.mjs:85` (`buildReport`) prints R1–R5; `sortAttention` (`:40`) sorts by path only; an R3 line carries one path.
- `create-wxl/src/messages.mjs` holds UP-E01–UP-E13, UP-I01, UP-A1–UP-A15 in both tables; no UP-E14, no UP-A16.
- `create-wxl/src/layout-move.mjs:312` (`planLayoutMove`, T-0076) is landed with U11, U12, U20–U31, U47, U146, U150 covered in `test/layout-move.test.mjs`. Its `declare` op also carries `from` (the brief), and a `target-exists` failure of a `declare` names the brief as `path` and the `challenge.yaml` as `to` (`:353-359`, `:406-412`). A brief failing its split gets no op (`:346-350`); any failure returns `{ failures }` only (`:412-414`).
- `create-wxl/src/git-named.mjs:29` (`isIgnoredPath`) names its command `check-ignore -- ./<path>`; 0006's P-5 uses it for untracked paths of B ∪ T ∪ tracked (`merge-plan.mjs:450`). Its two failure messages are `git check-ignore -- ./<path> failed (exit code <n>): <stderr>` (`:42`) and, when `runGit` rejects, `git check-ignore -- ./<path> failed: <the rejection's message>` (`:15`); `upgrade.mjs:579` prints either as `CW-E14: an unexpected error happened: <jsonValue of the message>.`
- `git check-ignore -q --no-index` (2.50.1), measured for draft 3 in a scratch repository: a path beyond a tracked symbolic link exits 128 (`fatal: pathspec './platform/en/index.md' is beyond a symbolic link`; the same for `./platform/zh-TW/challenge/s1/index.md` under a linked `platform/zh-TW`); a path that is itself a link exits 1; a path under a submodule (`platform/en` a gitlink) exits 1. `lstat` of `platform/en/index.md` through a linked `platform/en` is `ENOENT` or a hit according to what the link's target holds.
- `git merge-file -p` (2.50.1), measured: o = `number: 1\nbackend: flask\ntags: [ a, c ]\n`, b with `tags: [ a, b ]`, t = `hint: x\n` + b gives exit 0 and `hint: x\nnumber: 1\nbackend: flask\ntags: [ a, c ]\n`. With `hint: x` appended after `tags` it conflicts (adjacent changes). U74's bytes below also give exit 0.
- No `upgrade-*.test.mjs` fixture holds a page under `platform/` except `upgrade-aliases.test.mjs` U69 (b) `platform/café.md` (`:227`, `:250-251`) and (e) `platform/a.md` (`:298-300`); U68 (b) (`:137-160`) commits `Platform/teacher.md` and adds `platform/new.txt` to T, and runs on this machine (case-insensitive APFS). `PRISTINE_FIXTURE` holds no `platform/` entry.
- `test/upgrade-messages.test.mjs:162` (`UP_ARGS`) fails for any `UP-*` id without an entry; `test/upgrade-report.test.mjs:404` lists "the 24 codes".
- `GLOSSARY.md:384` (設定紀錄) says 「主語系目前由老師自己記進去」 and has no sentence on the upgrade recording `en`; `GLOSSARY.md:446` (搬家) has none either. Neither quoted working-tree sentence of U135 is on `main`.
- `README.en.md:210` / `README.md:207` (upgrade section) say nothing of the move; `.proj.specs/OPEN-QUESTIONS.md:958` has OQ-024 `**Status:** open`.
- `quality-gates.yml` `fork-init-cross-os` runs `pnpm --dir create-wxl test` on windows-latest, macos-latest and two ubuntu-latest legs (`:316-353`), so case-insensitive rows (U55) and case-sensitive rows (U57) each run in CI.

### Conventions and fixtures

- New helper `create-wxl/test/helpers/move-fixtures.mjs` (no existing helper edited). **LB** (legacy B, the matrix's tree, bytes fixed here): `platform/index.md` = `# Home\n\nline A\nline B\nline C\n`; `platform/guide/a.md` = `# A\n\nline 1\nline 2\nline 3\nline 4\nline 5\n`; `platform/challenge/s1/index.md` = `---\ntitle: S1\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n---\n\n# S1\n\nbody 1\nbody 2\nbody 3\n`; `platform/challenge/s1/src/app.py` = `print('s1')\n`; `platform/zh-TW/challenge/s1/index.md` = `---\ntitle: 甲\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n---\n\n# 甲\n\n內文 1\n內文 2\n內文 3\n`; all over `PRISTINE_FIXTURE`. **NT** (new T) is written by hand, not derived: `platform/en/index.md`, `platform/en/guide/a.md` (bytes as LB's), `platform/en/challenge/s1/index.md` = `---\ntitle: S1\nlayout: challenge\n---\n` + body, `platform/challenge/s1/challenge.yaml` = `number: 1\nbackend: flask\ntags: [ a, b ]\n`, `platform/challenge/s1/src/app.py`, `platform/zh-TW/challenge/s1/index.md` = `---\ntitle: 甲\nlayout: challenge\n---\n` + body. One guard case (no row) asserts that applying `planLayoutMove(LB)`'s ops to LB gives NT's `platform/` files byte for byte. **LR** (legacy teacher) is LB committed in a `makeRangeRepo` repository (o ≡ b) with `range.json` `{"upstream":{repository, version: "3.0.0", commit: BASE_COMMIT}}` unless a row says otherwise. Target version `3.1.0`, target commit `FIXED_COMMIT`, as `upgrade-record.test.mjs` does.
- LR's three destinations under `platform/en/`, in UTF-16 order, are **EN3** = `"platform/en/challenge/s1/index.md"`, `"platform/en/guide/a.md"`, `"platform/en/index.md"`.
- **NW** ("nothing written") is the matrix's definition: `git status --porcelain=v1 --untracked-files=all` empty (apart from what the fixture itself left ignored), every tracked file equal to `HEAD` (`snapshotTree` before and after), `range.json` bytes unchanged, no `create-wxl-upgrade-` entry under `tmpRoot`.
- Every expected stderr and stdout line is a literal in the test, written in full from U-§4's canonical sentences; none is built by calling `messages.mjs`. `E14(side, token, path)` below stands for that full line, for example `UP-E14: the range cannot be moved to the locale-folder layout (target-exists): "platform/guide/a.md"; "platform/en/guide/a.md" already exists. Move or delete it, commit, and run upgrade again.` The path a line names follows E5; lines are sorted by path (UTF-16), then by U-§4's token order (D96). (Stage 6 note: U85 is the one exception. Its row replays upgrade-merge.test.mjs U17 verbatim, so its six 0006 R3 lines and the UP-A12 line are built from `en` and `jsonValue` as U17 builds them. They are 0006 sentences, not U-§4 sentences.)
- New test files (existing `upgrade-*.test.mjs` cases stay as they are, see the contract rows): `upgrade-move-report.test.mjs` (unit), `upgrade-move-when.test.mjs`, `upgrade-move-merge.test.mjs`, `upgrade-move-record.test.mjs`, `upgrade-move-mismatch.test.mjs`, `upgrade-move-stops.test.mjs`, `upgrade-move-restore.test.mjs`, all under `create-wxl/test/`. Production seams: `messages.mjs` (`UP-E14`, `UP-A16`), `upgrade-report.mjs` (`buildReport` + `moveOps`, `primaryLocaleWritten`, `crossing`), `merge-plan.mjs` (`planMerge` reading o′), `merge-apply.mjs` (`applyMerge` with move ops, D102 modes, D105's append), `upgrade.mjs` (7a, 7b, 8a), and one new module for 8a's discovery and RC1–RC6 (`src/layout-move-range.mjs`, name at `/tdd`; `package.json` `files` ships `src` whole). Run rows are observed only through `run(['upgrade', …], io, deps)`.
- Symbolic-link, FIFO and mode cases are skipped on `win32` (and modes as root) with the reason, as `helpers/snapshot.mjs` `skipModes` does. A link fixture points at a tracked file or directory outside `platform/` (`docs-x/`, `docs-en/`, `docs-zh/`), so the range is clean at step 4; each row states what the target holds.

### Criterion 1: when the move happens (U1–U10, U13, U151; AC-44, AC-47, AC-49, AC-51)

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U1: teacher legacy × B legacy × T new: both moved, merge on B′/o′/T | `upgrade-move-when.test.mjs`; LR, LB, NT | AC-44. Exit 0. Present: the three `platform/en/…` destinations and `platform/challenge/s1/challenge.yaml`, each byte-equal to NT's file; absent: `platform/index.md`, `platform/guide/a.md`, `platform/challenge/s1/index.md`; `src/app.py` untouched. stdout ends with exactly `R6: moved to the locale-folder layout: 5 paths`, `R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"`, `R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)`, `R6: "platform/guide/a.md" -> "platform/en/guide/a.md"`, `R6: "platform/index.md" -> "platform/en/index.md"`, `R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)`, `R6: range.json records "primaryLocale": "en"`; `R2: updated 0 added 0 deleted 0` | `git diff --cached --name-only` empty, `HEAD` unchanged, no temporary directory left. Red today: the legacy pages stay and T's pages are added beside them |
| 0010-S44 | U2: teacher new × B legacy × T new: only B moved | same; range = NT committed, once with `{"upstream":…}` and once with `{"upstream":…,"primaryLocale":"zh-TW"}` | AC-44, AC-49. Exit 0; the R6 lines are exactly `R6: moved to the locale-folder layout: 0 paths`; `range.json` equals `{"upstream":{…target…}}` (first) and `{"upstream":{…target…},"primaryLocale":"zh-TW"}` (second), so no `primaryLocale` is added; `git status` shows only ` M range.json` (no path outside the merge's ops changes) | T ≡ B′, so the merge writes nothing. Red before 7b: B's legacy pages read as upstream deletions |
| 0010-S44 | U3: teacher legacy × B new × T new, one stray page; not a crossing run | same; B = T = NT; range = NT plus `platform/guide/mine.md` = `# Mine\n`, and its `platform/zh-TW/challenge/s1/index.md` committed as `---\ntitle: 甲\nlayout: challenge\nnumber: 1\n---\n` + NT's body (a teacher-side difference); `range.json` without `primaryLocale` | AC-44, AC-49. Exit 0; `platform/en/guide/mine.md` = `# Mine\n`, source gone; R6 is exactly the count line with `1 paths` and `R6: "platform/guide/mine.md" -> "platform/en/guide/mine.md"`; no `(declaration)` or `(declaration removed)` line; no `UP-E14`; no `R4: this upgrade moved…` and no `R4: run pnpm redirects:generate…` line; `range.json` has no `primaryLocale` | D98: the zh-TW brief of declared slug `s1` still holds its `number: 1` line and is byte-identical afterwards; `git status` has no line for it. A wrong strip would remove that line (b ≡ t, so P-2 keeps the teacher's bytes) |
| 0010-S44 | U4: teacher new × B new × T new: no move | same; B = T = range = NT | AC-44. No line starts with `R6:`; R1–R5 are as 0006 prints them. The clause "the report equals the expected report of 0006's existing test" is met by `upgrade-report.test.mjs` "report text (U26)" passing unchanged | Regression half is the contract row "every existing case" below |
| 0010-S44 | U5, U6: UP-I01 at step 6 on a legacy range | same; LR. U5: `range.json` version `3.1.0` = target version, commit `BASE_COMMIT` ≠ target, no `CREATE_WXL_COMMIT`. U6: base commit = target commit, once from `range.json`, once `--from <FIXED_COMMIT>` | AC-44. stdout is exactly `UP-I01: nothing to do; the range is already at version "3.1.0" (commit "<base commit>").` + LF; exit 0; `fetchArchive` (a `vi.fn`) not called; NW; the three legacy pages unchanged | Expected to pass before the implementation (step 6 is unchanged). It pins D92: it fails if the move ever runs before step 6. Recorded as such in the coverage table |
| 0010-S44 | U7: step 7's repeated checks end the run before 7a | same; LR without `range.json`; `--from <commit>` whose archive `package.json` version is `3.1.0` / `3.2.0` / `2.9.9`; T = LB (legacy) in each | AC-44. Respectively stdout `UP-I01: nothing to do; the range is already at version "3.1.0" (commit "<commit>").`, exit 0; stderr `UP-E07: the range's base version "3.2.0" is higher than the target version "3.1.0"; downgrading is not supported.`, exit 1; stderr starts `UP-E10`, exit 1. In each: `fetchArchive` called exactly twice, NW, and no output holds `UP-E14` | T legacy proves the order: 7a runs only after the repeated checks |
| 0010-S44 | U8: the base form does not decide the move | same; LR; base = LB reached by `--from 3.0.0`, by `--from <BASE_COMMIT>`, and by `range.json` naming `3.0.0` (tag archive) | AC-44. In all three: exit 0, U1's R6 lines present, and `range.json`'s last key is `"primaryLocale": "en"` | The `--from` cases start without `range.json` (created with `upstream` first, `primaryLocale` last) |
| 0010-S44 | U9: a wrong `--from` naming a new-layout commit; teacher wholly legacy | same; range = LR without `range.json`, plus the teacher's own slug `s2` with only an English brief, `platform/challenge/s2/index.md` = `---\ntitle: S2\nlayout: challenge\nnumber: 2\nbackend: flask\n---\nbody\n`; `--from <commit>` whose archive is NT; T = NT | AC-44, AC-49. Exit 0; R6 is exactly `R6: moved to the locale-folder layout: 7 paths`, then the s1 move, the s1 `(declaration)`, `R6: "platform/challenge/s2/index.md" -> "platform/en/challenge/s2/index.md"`, `R6: "platform/challenge/s2/index.md" -> "platform/challenge/s2/challenge.yaml" (declaration)`, the `guide/a.md` move, the `index.md` move, the zh-TW `(declaration removed)` line; no `R6: range.json records` line; no R4 crossing or redirects line; `range.json` = `{"upstream":{…target…}}` only; `platform/challenge/s2/challenge.yaml` = `number: 2\nbackend: flask\n`. The VM10 clause (C-13): the tree holds `platform/en/challenge/s2/index.md` and no `platform/zh-TW/challenge/s2/index.md` with no `primaryLocale` recorded; that this shape fails VM10 is Y31's case, cited by `tests/challenge-validate.test.ts:679-710` in the coverage table | B = NT, so at every s1 and page destination b′ is present and b′ ≡ t ≡ o′: P-2, the destination holds the move op's content (asserted equal to NT's bytes). At s2's two destinations b′ and t are absent: a teacher-own path, written with the op's content |
| 0010-S44 | U10: a legacy target stops at 7a | same; `CREATE_WXL_COMMIT=<legacy commit>` with T = LB; B legacy and B new; teacher LR and NT (four combinations) | AC-47. stderr holds exactly one `UP-E14` line: `UP-E14: the target cannot be moved to the locale-folder layout (target-layout): "platform/challenge/s1/index.md"; the target is in the old layout and this create-wxl upgrades only to the locale-folder layout. Unset CREATE_WXL_COMMIT.` (the first legacy page in UTF-16 order); exit 1; NW (U124's 7a half) | CW-W04 precedes it on stderr and is not an `UP-E14` line. No `UP-E09` |
| 0010-S44 | U13: B new and T new with every page equal | same; B = T = range = NT plus equal `.vitepress/config.mts` and `.vitepress/challenge/shortLink.ts` | AC-51. No `R6:` line; no R3 line holds `UP-A12` | Second case: only `config.mts` differs → one `UP-A12`, still no `R6:` (pages are not the cause) |
| 0010-S44 | U151: a new-layout range, `P = zh-TW`, with one stray legacy English brief | same; B = T = NT; range = NT plus `platform/challenge/s2/index.md` (U9's bytes); `range.json` `{"upstream":…}` | AC-44, AC-49. Exit 0; R6 = `2 paths`, the s2 move line and the s2 `(declaration)` line; `platform/challenge/s2/challenge.yaml` = `number: 2\nbackend: flask\n`; `range.json` gains no `primaryLocale` (only `upstream` changes). VM10 clause: as U9 (Y31, `tests/challenge-validate.test.ts:679-710`); the README sentence is U137's | No strip line (no translation brief of s2) |

### Criterion 2: modes (U32; AC-48)

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U32: a moved file takes its source's mode; a declaration file is a new plain file; a stripped brief keeps its mode | `upgrade-move-merge.test.mjs`; LR with `platform/guide/a.md` `chmod 0755` (committed), `platform/index.md` 0644, zh-TW brief `chmod 0600` on disk; `process.umask(0o022)` set and restored as `run-no-setup.test.mjs:121` does | AC-48, D102. `lstat` after the run: `platform/en/index.md` `0o644`; `platform/en/guide/a.md` `0o755`; `platform/challenge/s1/challenge.yaml` `0o644`; `platform/zh-TW/challenge/s1/index.md` `0o600` | Skipped under `skipModes` with the reason. A second case: T changes `platform/en/guide/a.md` (0006 M5 at the destination, T's file 0644): the destination is still `0o755`, the source's bits, not t's (Overridden contracts, 0006 M5 row) |

### Criterion 3: mismatches (U40–U46, U48, U49; AC-46, AC-50)

`UP-A16 line(path, key)` = `R3: UP-A16: a translation brief's declaration differed from the English brief's; challenge.yaml holds the English brief's value, or no value where the English brief had none. "<path>" "<key>"`. All in `upgrade-move-mismatch.test.mjs`, B = LB, T = NT unless stated.

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U40: equal declarations are not reported | LR | AC-46. No R3 line holds `UP-A16` | — |
| 0010-S44 | U41: the teacher changed the English `tags` | LR with the English brief's line `tags: [ a, c ]` | AC-46. R3 holds exactly one UP-A16 line, `UP-A16 line("platform/zh-TW/challenge/s1/index.md", "tags")`; `challenge.yaml` holds the line `tags: [ a, c ]\n` | zh-TW brief afterwards has no `tags` line |
| 0010-S44 | U42: a key on one side only | LR with `hint: x` only in the English brief and `flag: y` only in the zh-TW brief | AC-46. Two UP-A16 lines, keys `"flag"` then `"hint"`; `challenge.yaml` holds `hint: x\n` and no line starting `flag` | The zh-TW-only value is dropped |
| 0010-S44 | U43: upstream's own `selected-excerpts` mismatch is not reported | B = LB plus the two `selected-excerpts` briefs of `v3.1.1` (new fixtures `test/fixtures/layout-move/selected-excerpts/{en-index.md,zh-TW-index.md}`, bytes of `git show v3.1.1:platform/challenge/selected-excerpts/index.md` and the zh-TW one); teacher identical; T = their transform | AC-46. No UP-A16 line | The test first asserts `planLayoutMove` on B reports the `source_files` mismatch, so "not reported" is not vacuous |
| 0010-S44 | U44: the teacher changed the English `source_files` | U43's fixture with one entry removed from the English list | AC-46. One line: `UP-A16 line("platform/zh-TW/challenge/selected-excerpts/index.md", "source_files")` | The pair differs from B's pair |
| 0010-S44 | U45: the teacher made the zh-TW `source_files` equal the English one | U43's fixture, zh-TW list replaced by the English list | AC-46. No UP-A16 line | — |
| 0010-S44 | U46: the teacher's own challenge with a mismatch | LR plus `platform/challenge/mine/index.md` (`tags: [ x ]`) and `platform/zh-TW/challenge/mine/index.md` (`tags: [ y ]`), absent from B and T | AC-46. One line: `UP-A16 line("platform/zh-TW/challenge/mine/index.md", "tags")` | B has no brief for the slug |
| 0010-S44 / 0010-S46 | U48: order and escaping | Run: LR plus slug `mine` with keys `tags` and `"\e[31mk"` mismatched and s1 with `number` mismatched. Unit (`upgrade-move-report.test.mjs`): `buildReport` with three `{ code: 'UP-A16', path, key }` items and one `UP-A5` item | AC-46, AC-50. R3 lines are sorted by path (UTF-16) then key (UTF-16), with UP-A12 last; the escape key prints as `"\u001b[31mk"`; no output byte is `0x1b` | A UP-A16 item and another code at paths that interleave keep one path order |
| 0010-S44 | U49: B's own mismatch with a new-layout teacher | U2's shape with B's zh-TW `tags: [ z ]` | AC-46. No UP-A16 line | Only the teacher's moved briefs are compared |

### Criterion 4: stops (U50–U63, U144, U148, U153, U154; AC-47)

All in `upgrade-move-stops.test.mjs`, LR/LB/NT unless stated. Every token row asserts: exit 1; NW; stderr's `UP-E14` lines equal the listed array exactly, in order (path, then token order; names per E5); no `UP-E09`; `git rev-parse HEAD` and `git diff --cached` unchanged. Every array below is fixed now; none is taken from the implementation's output.

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U50: a destination exists | (1) tracked `platform/en/guide/a.md`; (2) untracked `platform/en/guide/a.md` ignored by the rule `platform/en/guide/a.md` in `.git/info/exclude`; (3) `platform/en` a tracked regular file; (4) tracked `platform/challenge/s1/challenge.yaml`; (5) both `platform/en/challenge/s1/index.md` and `platform/challenge/s1/challenge.yaml` tracked | AC-47. (1) `[E14(range, target-exists, "platform/guide/a.md") with "platform/en/guide/a.md" already exists.]`. (2) two lines: `E14(range, new-ignored, "platform/en/guide/a.md")`, then (1)'s line (RC6 fires on the `to`; path order puts it first). (3) three `target-exists` lines naming `"platform/challenge/s1/index.md"` (to `"platform/en/challenge/s1/index.md"`), `"platform/guide/a.md"`, `"platform/index.md"`, each with its own `to`. (4) `[E14(range, target-exists, "platform/challenge/s1/index.md") with "platform/challenge/s1/challenge.yaml" already exists.]`. (5) the same one line as (4): the first `to` in UTF-16 order (E2) | The message names `from` and `to`, both `jsonValue`. U124's 8a half is asserted in (1) |
| 0010-S44 | U51: symbolic links (non-Windows) | LR with: (1) `platform/guide/a.md` a tracked link to the tracked file `docs-x/a.md`; (2) `platform/guide` a tracked link to the tracked directory `docs-x/`, which holds `a.md` (no `platform/guide/a.md` in the index); (3) an untracked link `platform/notes.md` to `docs-x/a.md`, ignored by `.git/info/exclude`; (4) `platform/en` a tracked link to the tracked directory `docs-en/`, which holds only `keep.txt`; (4b) as (4) with `docs-en/index.md` also tracked; (5) in place of the tracked zh-TW brief, `platform/zh-TW` a tracked link to the tracked directory `docs-zh/`, which holds `challenge/s1/index.md` (LB's zh-TW bytes). (6) range = NT (no tracked legacy page), B = T = NT, an untracked ignored link `platform/link.md` | AC-47. `E14(range, symlink, <path>)` = `UP-E14: the range cannot be moved to the locale-folder layout (symlink): "<path>"; a symbolic link is in the way. Replace it with the files it points to, or remove it, commit, and run upgrade again.` Arrays: (1) `["platform/guide/a.md"]` (D139 and the walk, one line; the page is no op's `from`, E4); (2) `["platform/guide"]` (the walk); (3) `["platform/notes.md"]` (the walk); (4) and (4b) the same three lines, EN3 (RC1 on each `to`, final: no `alias` line, no `target-exists` line, no CW-E14; E4); (5) `["platform/zh-TW/challenge/s1/index.md"]` (D125's link clause, final); (6) `["platform/link.md"]` | One line per (path, token). (1): `recordingFs` shows no `readFile` and no `realpath` of `platform/guide/a.md`. (4), (4b): the `runGit` recorder shows no `check-ignore` call whose path starts `./platform/en/`, and `recordingFs` shows no `realpath` of `platform/en`; (4b) differs from (4) only in what the link's target holds, so equal arrays show RC5 was not evaluated. (5): the recorder shows no `check-ignore` call for `./platform/zh-TW/challenge/s1/index.md` (git would exit 128 there, measured). (6): a walk failure stops a range with no tracked legacy page (U-§4 Discovery, last bullet) |
| 0010-S44 | U52: a dangling non-page link | LR plus a tracked dangling link `platform/x.png` | AC-47. Exit 0; `readlink` unchanged; the link is not in R6 | — |
| 0010-S44 | U53: ignored pages | (1)–(3) LR plus untracked `platform/notes.md` ignored by `.gitignore` / by `.git/info/exclude` / by `core.excludesFile` (`makeGitHomeWithExcludes`); (4) LR with the zh-TW brief of s1 untracked and ignored (`.git/info/exclude`); (5) range = NT (no tracked legacy page), B = T = NT, untracked `platform/notes.md` ignored by `.git/info/exclude` | AC-47. `E14(range, ignored, <path>)` = `…(ignored): "<path>"; it is ignored, so the restore commands could not undo moving it. Track it with git add -f, or delete it, commit, and run upgrade again.` Arrays: (1)–(3) and (5) `["platform/notes.md"]`; (4) `["platform/zh-TW/challenge/s1/index.md"]` | (4) is reached through D125's check, not the walk. (5): without the walk the run would exit 0 and leave the page; it must stop |
| 0010-S44 | U54: gitlinks | (1) `platform/ext` a clean submodule; (2) `platform/en` a clean submodule. Each submodule holds only `kept.txt` (`makeSubmoduleSource`) | AC-47. `E14(range, submodule, <path>)` = `…(submodule): "<path>"; it is a submodule or inside one, which the restore commands cannot undo. Move its pages out of the submodule, commit, and run upgrade again.` Arrays: (1) `["platform/ext"]` (the gitlink scan); (2) three lines, EN3 (the scan skips a locale folder path, D116; RC2 fails each `to` under it; RC1 passes, since `platform/en` is a directory, and RC3, RC5 and RC6 pass, see the E4 table) | Built as `upgrade-submodule.test.mjs` builds its gitlink (`git submodule add`, which also commits `.gitmodules`). (2): no line holds `CW-E14`; `git check-ignore` under a submodule exits 1 (measured) |
| 0010-S44 | U55: letter case on disk | case-insensitive file system only (`ctx.skip` with the reason elsewhere, as `upgrade-aliases.test.mjs:142`): (1) LR whose index holds `platform/Guide/a.md` while the disk holds `platform/guide/a.md`; (2) LR plus an empty directory `platform/EN/` | AC-47. `E14(range, alias, <path>)` = `…(alias): "<path>"; its name on disk differs from the name git tracks (letter case, Unicode form or a short name). Rename it with git mv to the tracked name, commit, and run upgrade again.` Arrays: (1) three lines: `"platform/Guide/a.md"` (P-9: its name on disk differs), `"platform/en/Guide/a.md"` (its `to`; it folds onto T's `platform/en/guide/a.md`, P-4's test), `"platform/guide/a.md"` (walk-found, untracked, not ignored: RC3's third clause, E3). (2) three lines, EN3 (P-9 at their deepest existing ancestor, stored as `EN`) | Runs on this machine and on CI's macOS and Windows legs; the arrays are the same on each. (1): no `ignored` line and no fourth line (a walk-found page has no `to`, E3) |
| 0010-S44 | U56: `realpath` models through a wrapped `deps.fs` | (1) `realpath` of `platform/guide/a.md` → `<root>/platform/Guide/a.md`; (2) LR plus `platform/café.md`, its `realpath` returning the NFD form; (3) `realpath` of `platform` → `<root>/PLATFO~1` (only that call is changed) | AC-47. (1) `[E14(range, alias, "platform/guide/a.md")]`. (2) exit 0, `platform/en/café.md` holds the page's bytes, R6 lists the move, no `UP-E14`. (3) three `alias` lines, EN3 (the paths whose deepest existing ancestor is `platform`; `challenge.yaml`'s ancestor is `platform/challenge/s1`, and every `from` exists) | NFD: as 0006 U69 |
| 0010-S44 | U57: fold collision of two legacy pages | case-sensitive file system only (skipped elsewhere with the reason): LR plus tracked `platform/Guide.md` and `platform/guide.md` | AC-47. Four `alias` lines (E5): `"platform/Guide.md"`, `"platform/en/Guide.md"`, `"platform/en/guide.md"`, `"platform/guide.md"` (UTF-16: `G` < `e` < `g`) | Runs on CI's ubuntu legs, not on this machine |
| 0010-S44 | U58: a rule ignores a new path | (1) rule `platform/en/` in a committed `.gitignore`; (2) rule `*.yaml` in `.git/info/exclude`; (3) rule `platform/en/index.md` only in `core.excludesFile` | AC-47. `E14(range, new-ignored, <path>)` = `…(new-ignored): "<path>"; the range's rules ignore this new path. Remove the rule (in a .gitignore, .git/info/exclude or core.excludesFile), commit, and run upgrade again.` Arrays: (1) three lines, EN3; (2) `["platform/challenge/s1/challenge.yaml"]`; (3) `["platform/en/index.md"]` | One line per ignored `to`, sorted |
| 0010-S44 | U59: content tokens on the range side | (1) the teacher's s1 brief without a closing fence; (2) a tracked `platform/zh-TW/challenge/q/index.md` with no English brief and no declaration; (3) a tracked `platform/challenge/x.md` | AC-47. One line each: `…(frontmatter): "platform/challenge/s1/index.md"; its front matter cannot be split line by line into challenge.yaml. Start each top-level key on its own line at column 0, without anchors or aliases between keys, commit, and run upgrade again.` / `…(orphan-brief): "platform/zh-TW/challenge/q/index.md"; this translation brief has no English brief at platform/challenge/q/index.md and no platform/challenge/q/challenge.yaml. Add the English brief or delete the translation, commit, and run upgrade again.` / `…(legacy-brief): "platform/challenge/x.md"; this is the old single-file brief. Move it with git mv to platform/challenge/x/index.md, commit, and run upgrade again.` | `<slug>` and `<name>` are filled from the path |
| 0010-S44 | U60: the same tokens on the base side, at step 7; 7b's own failure | `--from <commit>` whose archive is LB with: (1) an unsplittable brief; (2) an orphan zh-TW brief `x`; (3) `platform/challenge/x.md`; (4) both `platform/x.md` and `platform/en/x.md`. (5) B = LB plus `platform/only-b.md`, T = NT (no such page); `failAt` on the write whose path under `tmpRoot` ends `/platform/en/only-b.md`, rejecting `EACCES` (no archive extraction writes that path) | AC-47. (1)–(4): one line each, the head followed only by the base remedy. The orphan case equals U-§4's example byte for byte: `UP-E14: the base pristine range cannot be moved to the locale-folder layout (orphan-brief): "platform/zh-TW/challenge/x/index.md"; the base comes from --from <commit> or a commit that is not a release. Name a release with --from <version> and run upgrade again.` The `target-exists` line names `"platform/x.md"` and holds no `already exists` text. (5): exit 1; stderr's first line starts `CW-E09: a file-system error at "` and names that path inside B's temporary directory; no `UP-E14`, no `UP-E11` | `<commit>` and `<version>` are literal. NW and no temporary directory left in each (U124's 7b half). (5) is U-§4 step 7's "On failure" cell; text form as `upgrade-target.test.mjs:278` pins CW-E09 |
| 0010-S44 | U61: three failures at two paths; a failing transform runs no range check | (1) U50 case 2's fixture with a wrapped `deps.fs` whose `realpath` of `platform/guide/a.md` returns `<root>/platform/Guide/a.md`. (2) the s1 brief failing SC2, a tracked `platform/challenge/x.md`, and the rule `platform/en/` in a committed `.gitignore` | AC-47. (1) exactly three lines in this order: `E14(range, new-ignored, "platform/en/guide/a.md")`, `E14(range, alias, "platform/guide/a.md")`, `E14(range, target-exists, "platform/guide/a.md")` with `"platform/en/guide/a.md" already exists.` (2) exactly two lines: `frontmatter` naming `"platform/challenge/s1/index.md"`, then `legacy-brief` naming `"platform/challenge/x.md"`; no `new-ignored` line | (1) shows both sort keys: path first (`new-ignored`, last in token order, prints first), then token order at one path (`alias` before `target-exists`). (2) pins E1 |
| 0010-S44 | U62: read errors are UP-E11 | `failAt('lstat', …)` rejecting `EACCES` for `platform/guide/a.md`; `failAt('readFile', …)` rejecting `EACCES` for it | AC-47. Exit 1; stderr's first line is `UP-E11: planning the merge failed at "platform/guide/a.md": "EACCES: permission denied"`; no `UP-E14`; NW | Second fixture also holds a `legacy-brief` page: still no `UP-E14` (D142) |
| 0010-S44 | U63: git failures are CW-E14 | A `runGit` wrapper changes exactly one `check-ignore` call, matched by its path argument; every other call goes to real git. **RC6's call (the matrix cell):** LR plus the teacher's own tracked page `platform/guide/mine.md` = `# Mine\n`, whose `to`, `platform/en/guide/mine.md`, is in neither B′ nor T: (a) the call for `./platform/en/guide/mine.md` returns `{ code: 128, stdout: '', stderr: 'stubbed' }`; (b) it rejects with `new Error('EIO: i/o error')`; (c) as (a), plus an untracked `platform/a-notes.md` ignored by `.git/info/exclude` (an `ignored` failure that discovery has collected before any range check runs). **The walk's call (RC4's condition, E3):** LR plus an untracked `platform/b-notes.md` ignored by `.git/info/exclude`: (d) the call for `./platform/b-notes.md` returns exit 128 as in (a); (e) it rejects as in (b). **D125's call:** U53 case 4's fixture: (f) the call for `./platform/zh-TW/challenge/s1/index.md` returns exit 128 as in (a) | AC-47, D142. In each: exit 1; stderr's first line equals, with `<p>` the stubbed path, `CW-E14: an unexpected error happened: "git check-ignore -- ./<p> failed (exit code 128): stubbed".` in (a), (c), (d), (f) and `CW-E14: an unexpected error happened: "git check-ignore -- ./<p> failed: EIO: i/o error".` in (b), (e); no line of stderr holds `UP-E14`, `UP-E09` or `UP-E11`; NW. The recorder shows no `git` call after the failing one (8b was not reached). (c): the recorder shows the call for `./platform/a-notes.md` answered with exit 0 before the failing call, and still no `UP-E14` line | Only 8a asks about each stubbed path: `platform/en/guide/mine.md`, `platform/a-notes.md` and `platform/b-notes.md` are in none of B′, T and the tracked list (and b and t both absent is P-2, `merge-plan.mjs:82`), and the zh-TW brief has b′ ≡ t; P-2 (`merge-plan.mjs:436`) comes before P-5 (`:450`), so 0006's P-5 never asks about them. An 8a that swallowed the failure would print an `UP-E14` line or finish the run, and the case would fail. (c) is D142's "also for failures 8a had already collected"; its order rests on step 8a's own text (discovery, then 0010-S45, then the range checks), not on a walk order |
| 0010-S44 | U64: the stops in Traditional Chinese | U50 case 1 and U61 case 1 with `--lang zh-TW` | AC-50. `UP-E14：靶場 無法搬到語系資料夾版面（target-exists）："platform/guide/a.md"；"platform/en/guide/a.md" 已經存在。請把它搬走或刪除、commit 之後再執行 upgrade。`; U61's three lines with the zh-TW sentences of U-§4 (`new-ignored`, `alias`, `target-exists`), same tokens, paths and order | Tokens stay literal English |
| 0010-S44 | U144: excluded areas cause no stop | untracked ignored `platform/.draft.md` and `platform/node_modules/x/README.md`; a link `platform/shared/x.md`; a gitlink `platform/shared/ext` | AC-47. Exit 0 in each; the path byte-identical (or `readlink`-identical), absent from R6 | The move of LR's own pages still happens |
| 0010-S44 | U148: a failing side ends the run | `--from <commit>` base with an orphan zh-TW brief; teacher's s1 brief unsplittable | AC-47. Exactly one `UP-E14` line, side `base pristine range`; no line holds `the range cannot` | 8a never runs (D96) |
| 0010-S44 | U153: translation briefs the transform cannot see (D125) | slug s1 with (a) zh-TW brief untracked and ignored; (b) `platform/zh-TW` a tracked link to a directory holding it; (c) `platform/zh-TW/challenge` a tracked link; (d) as (b) with three slugs | AC-47. (a) one `ignored` line naming `platform/zh-TW/challenge/s1/index.md`; (b), (c) one `symlink` line naming that brief path; (d) three `symlink` lines, one per brief path, sorted; NW | (b)–(d) non-Windows. In (b)–(d) the `runGit` recorder shows no `check-ignore` call whose path starts `./platform/zh-TW/` (D125's link clause is final, E4) |
| 0010-S44 | U154: reading only regular files (D139) | wrapped `deps.fs` (`recordingFs`): (a) `lstat` of `platform/guide/a.md` reports a link; (b) reports a FIFO; (c) no wrapper, the tracked page replaced on disk by `mkfifo`; (d) (b) plus an SC2-failing brief | AC-47. (a) `[E14(range, symlink, "platform/guide/a.md")]`, the recorder shows no `readFile` of that path; (b) first stderr line `UP-E11: planning the merge failed at "platform/guide/a.md": …`, no `readFile` of it, the test finishes within the default timeout (no block); (c) `UP-E03: the range is not clean ("changes")…` at step 4, no `readFile` of the page; (d) `UP-E11` only, no `frontmatter` line; NW in each | (c) non-Windows |

### Criterion 5: plan, merge and apply (U70–U85, U149; AC-48)

All in `upgrade-move-merge.test.mjs`. Each asserts `HEAD` and `git diff --cached` unchanged.

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U70: the teacher's own legacy page; 0006 M9 at a destination | (1) LR plus `platform/guide/mine.md` = `# Mine\n`. (2) the same, and T also adds `platform/en/guide/mine.md` = `# Upstream\n` (b′ absent) | (1) Destination bytes = source bytes; source gone; `git status --short` holds ` D platform/guide/mine.md` and `?? platform/en/guide/mine.md`; R2 `updated 0 added 0 deleted 0`; R6 lists it. (2) destination = `# Mine\n` (the move op's content, not t); R3 holds one `UP-A4` line naming `"platform/en/guide/mine.md"`; R2 counts 0; R6 lists the move | Overridden contract AC-6: a teacher-own legacy page is moved and listed. (2): 0006 M9 "keep o" means the move op's content (D94) |
| 0010-S44 | U71: upstream page untouched, t ≡ b′ | LR, NT | `platform/en/guide/a.md` = t; R2 counts 0 | P-2 |
| 0010-S44 | U72: upstream page untouched, t ≢ b′ | T's `platform/en/guide/a.md` with `line 3` → `line 3 (upstream)` | Destination = t; `R2: updated 1 added 0 deleted 0` (o′ present) | 0006 M5 |
| 0010-S44 | U73: the teacher edited a moved page; 0006 M4 at a destination | (1) LR with `line 1` → `line 1 (teacher)`, t ≡ b′. (2) LR and T both with `line 3` → `line 3 (same)` (o′ ≡ t ≢ b′) | (1) destination = the teacher's bytes; R2 counts 0. (2) destination = that same content; source gone; R2 `updated 0 added 0 deleted 0`; no R3 line names the path | (1) P-2 leaves the move op standing. (2) 0006 M4 "nothing" still writes the move op's content at the destination |
| 0010-S44 | U74: edits on different lines | LB and LR plus `platform/challenges.md` = `# Challenges\n\nimport ./shared/challenges.data.ts\n\nline A\nline B\nline C\n`; the teacher's copy ends `line C (teacher)\n`; T's `platform/en/challenges.md` is B's bytes with `../shared/challenges.data.ts` | Destination = `# Challenges\n\nimport ../shared/challenges.data.ts\n\nline A\nline B\nline C (teacher)\n`; `R2: updated 1 …`; no `UP-A1` | 0006 M12 clean. The two edits are four lines apart (measured: `git merge-file` exit 0) |
| 0010-S44 | U75: overlapping edits; a binary page | (1) teacher and T both change `line 3` of `guide/a.md`, differently. (2) the teacher's `platform/guide/a.md` = `# A\n\n\u0000bin\n` (a NUL byte), T's `platform/en/guide/a.md` with `line 3 (upstream)` | (1) Destination holds `<<<<<<< range`, `||||||| 3.0.0` (when `diff3`) or the base label, `>>>>>>> 3.1.0`; R3 holds `UP-A1` naming `"platform/en/guide/a.md"`. (2) destination = the teacher's bytes; R3 holds one `UP-A2` line naming `"platform/en/guide/a.md"`; source gone | (1) labels as `upgrade-merge.test.mjs` U19 pins them. (2) 0006 M11 at a destination: "keep o" is the move op's content |
| 0010-S44 | U76: upstream deleted a page, teacher untouched | T without `platform/en/guide/a.md` | Neither `platform/guide/a.md` nor `platform/en/guide/a.md` exists; `R2: updated 0 added 0 deleted 1` and `R2: "platform/en/guide/a.md"`; R6 still holds the move line | 0006 M6 at the destination; no R2 line names the `from` |
| 0010-S44 | U77: upstream deleted, teacher edited | as U76 with the teacher's edit | Destination = the teacher's bytes; R3 `UP-A3` naming `"platform/en/guide/a.md"` | 0006 M8 |
| 0010-S44 | U78: teacher deleted, upstream changed | LR without `platform/guide/a.md` (committed); T changes it | Destination absent; R3 `UP-A5` naming `"platform/en/guide/a.md"` | 0006 M7; no move op for the path |
| 0010-S44 | U79: `challenge.yaml` merges line by line | teacher's English brief `tags: [ a, c ]`; T's `challenge.yaml` = `hint: x\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n` (the new key first, two unchanged lines from `tags`) | `challenge.yaml` = `hint: x\nnumber: 1\nbackend: flask\ntags: [ a, c ]\n`; no `UP-A1` | 0006 M12 clean on a `declare` op's content (measured: exit 0; a `hint` line directly after `tags` conflicts) |
| 0010-S44 | U80: a stripped zh-TW brief merges at its own path | teacher edits `內文 1`; T's stripped brief edits `內文 3` | The brief holds both changes and no declaration key; `R2: updated 1 …` | o′ is the strip op's content; the edits are one unchanged line apart (`內文 2`), as U74's check requires |
| 0010-S44 | U81: B legacy, teacher new | U2's shape; the teacher's `platform/en/guide/a.md` edits `line 1`, T edits `line 5` | Both changes present; no `UP-A1`; R6 count line `0 paths` | The merge reads b′ |
| 0010-S44 | U82: a teacher's ignored file under `platform/en/` | LR plus ignored `platform/en/notes.local` (the fixture's `*.local` rule) | Exit 0; the file byte-identical; `git ls-files --others --ignored --exclude-standard` equal before and after | No destination exists, so no `target-exists` |
| 0010-S44 | U83: emptied folders stay | U1's run | `readdir('platform/guide')` = `[]`; `git status` has no line for the directory | D103 |
| 0010-S44 | U84: CRLF page against LF b′ | the teacher's `platform/guide/a.md` with CRLF endings, same text; T ≡ B′, then T changing one line | P-2: destination keeps the CRLF bytes; with the T change: 0006 M5, destination = t | As `upgrade-merge.test.mjs` U56 |
| 0010-S44 | U85: 0006 U17's fixture with legacy pages | `buildUpgradeFixtures({ branches: ALL_BRANCHES })`, then LB's pages committed into the range and pushed onto `baseEntries`, NT's (with U72's change) onto `targetEntries` | Every assertion of `upgrade-merge.test.mjs:95-177` holds verbatim (files, the six R3 lines and UP-A12 last), with R2 `updated 3 added 1 deleted 1` (U17's 2/1/1 plus U72's page), plus U70 case 1's, U71's and U72's assertions | The helper is called, not edited. Its branches sit outside `platform/`; the merge rows at a destination are U70 (M9), U72 (M5), U73 (M4), U74 (M12), U75 (M12 conflict, M11), U76 (M6), U77 (M8), U78 (M7) |
| 0010-S44 | U149: the teacher's own challenge, both briefs carrying declarations | LR plus `<own>` = `mine` (English and zh-TW briefs with `number: 9`, `backend: flask`), absent from B and T | Exit 0; `platform/en/challenge/mine/index.md` = fences, kept groups, body; `platform/challenge/mine/challenge.yaml` = `number: 9\nbackend: flask\n`; the zh-TW brief's bytes = its fences, kept groups and body; `git status --short` shows it ` M`; R6 holds `R6: "platform/zh-TW/challenge/mine/index.md" (declaration removed)` | The strip is written in step 9 (C-5) |

### Criterion 6: `range.json` (U90–U94, U140, U143; AC-49)

All in `upgrade-move-record.test.mjs`; crossing run moving LR unless stated. Bytes compared: `JSON.stringify(expected, null, 2) + '\n'`.

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U90: U-§1's table | six cases: absent (`--from`); `{"upstream":…}`; `{"upstream":…,"x":1}`; `{"x":1}` (`--from`); `{"primaryLocale":"zh-TW","upstream":…}`; `{"upstream":…,"primaryLocale":5}` | The file's bytes equal, in key order: `upstream, primaryLocale:"en"`; the same; `upstream, x, primaryLocale`; `upstream, x, primaryLocale`; `primaryLocale:"zh-TW", upstream`; `upstream, primaryLocale:5` | `upstream` is the target's in each |
| 0010-S44 | U91: `__proto__` | raw `{"__proto__":{"a":1},"upstream":{…}}` | The raw text's top-level keys, read by position, are `__proto__`, `upstream`, `primaryLocale`; `JSON.parse` shows `__proto__` as an own key | As U24 ⑥/⑦ |
| 0010-S44 | U92: an existing value of any kind is kept | `"primaryLocale": null` / `"fr"` / `{}` | Unchanged value, nothing appended, no `R6: range.json records` line | Own-key test, not truthiness |
| 0010-S44 | U93: not a crossing run | B = T = NT, range NT: `range.json` absent with `--from` / `{"upstream":…}` | `{"upstream":{…target…}}` only | 0006 U24 unchanged |
| 0010-S44 | U94: a write failure leaves the record alone | `failAt('rename', …)` failing the second write of step 9 | Exit 1; stderr starts `UP-E09: applying the plan failed at "<path>":` and ends with `Run git checkout -- . && git clean -fd to restore it to HEAD.`; `range.json` bytes unchanged | Never written after UP-E09 |
| 0010-S44 | U140: a kept `zh-TW` with an English-only own challenge | `{"primaryLocale":"zh-TW","upstream":…}`; own slug `mine` with only an English brief | Exit 0; `primaryLocale` still `"zh-TW"`; no R3 line names `mine`; no `R6: range.json records` line. VM10 and the hook clause: Y31 and S76 (b), cited by `tests/challenge-validate.test.ts:679-710` and `tests/pre-commit-sh.test.ts:1914`; README clause is U137's | R6 still holds `mine`'s move and declare lines |
| 0010-S44 | U143: a record with only `primaryLocale` | `{"primaryLocale":"en"}`, no `--from` | stderr `UP-E06: range.json is invalid ("upstream").`; exit 1; NW | Expected to pass at once (0006 J4); added coverage, recorded as such |

### Criterion 7: report (U64 above, U100–U108, U138; AC-50)

Unit rows in `upgrade-move-report.test.mjs` call `buildReport` and the tables directly.

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U100: line order in a moved run | `upgrade-move-when.test.mjs`, U1's run with one conflict | The ids of stdout's lines, in order, are R1, R2…, R3…, R4…, R5, R6…; `<n>` of the count line equals the number of R6 path lines | The primary-locale line is not counted |
| 0010-S46 | U101: R6 ordering | unit; `moveOps` given unsorted: `platform/index.md` move, s1 declare, s1 move, zh-TW strip | Lines equal exactly: count `4 paths`, s1 move, s1 `(declaration)`, `platform/index.md` move, zh-TW `(declaration removed)` | Sorted by first path (UTF-16), move before declare |
| 0010-S44 | U102: R2 excludes moves | `upgrade-move-merge.test.mjs`; LR plus nine own pages (12 move ops) and U72's one 0006 M5 | `R2: updated 1 added 0 deleted 0`; no `R2: "…"` line | No `from` is an R2 deleted line |
| 0010-S46 | U103: R4 crossing line | unit; (crossing, UP-A12) four combinations | `R4: this upgrade moved the range to the locale-folder layout, so UP-A12 is expected: rerun pnpm fork:init as it says` present only for (yes, yes), after the conflict lines and before `R4: run pnpm install` | — |
| 0010-S46 / 0010-S44 | U104: R6 primary-locale line | unit: eight combinations of (crossing, teacher moved, own key); run: U1, U2, U3 | `R6: range.json records "primaryLocale": "en"` is the last line only for (yes, yes, absent) | Run halves are asserted in U1–U3's rows |
| 0010-S46 / 0010-S47 | U105: both languages | unit | Every sentence of U-§4's table compared by equality in en and zh-TW: UP-E14 head with the three side words, the nine token sentences, the base remedy, `target-layout`, UP-A16, R4 crossing, R4 redirects, R6 count, move, declare (`（題目宣告）`), strip (`（移除題目宣告）`), primary locale | UP-A16's zh-TW text uses an ASCII colon |
| 0010-S47 | U106: `UP_ARGS` | `upgrade-messages.test.mjs` `UP_ARGS` gains `'UP-E14': { side: 'range', token: 'target-exists', path: 'platform/a.md', to: 'platform/en/a.md' }` and `'UP-A16': {}` | The existing case "every UP-* id is present in both tables and its text starts with its own code" passes | The only edit to that file |
| 0010-S46 | U107: escaping | unit; a destination `platform/en/a\nb.md` and a key holding `\u001b[31m` | Each prints on one line through `jsonValue` (`\n`, `\u001b`) | — |
| 0010-S46 | U108: reports without the new inputs | existing `upgrade-report.test.mjs` | Passes with only the "24 codes" list edited (contract row) | — |
| 0010-S46 | U138: R4 redirects line | unit; crossing yes / no | `R4: run pnpm redirects:generate, since _redirects follows the range's primary locale` / `R4: 執行 pnpm redirects:generate，因為 _redirects 依靶場的主語系產生` present only when crossing, directly before `R4: build and test` | Present in a crossing run without UP-A12 too |

### Criterion 8: anchors (U110, U111; AC-51)

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U110: a crossing run with a changed anchor | `upgrade-move-when.test.mjs`; U1 with T's `.vitepress/config.mts` ≢ B's | Exactly one `UP-A12` line, last in R3; R4 holds the crossing line | — |
| 0010-S44 | U111: the old home page is not an anchor | B = LB, T = NT with `platform/en/index.md` ≡ B′'s and every other anchor equal | No `UP-A12` | Red if anchors were compared on B instead of B′ |

### Criterion 9: restore and signals (U120–U124; AC-52)

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0010-S44 | U120: R5's commands after U85's run | `upgrade-move-restore.test.mjs`; `runRestoreCommands` | Each command exits 0; porcelain empty; every file equals `HEAD`; ignored files byte-identical; no destination and no `challenge.yaml` left | — |
| 0010-S44 | U121: the first destination write fails | `failAt('rename', …)` on the first write, after every `from` was unlinked | `UP-E09` naming the path with the restore line; exit 1; then U120's check passes | — |
| 0010-S44 | U122: `SIGTERM` between deletions and writes | signal raised after the last `unlink` | stderr `UP-E09: a signal ("SIGTERM") stopped the upgrade while applying the plan; the range may be partially changed. Run git checkout -- . && git clean -fd to restore it to HEAD.`; exit 130; then U120's check passes | — |
| 0010-S44 | U123: signals before step 9 in a crossing run | (1) `SIGINT` from `makeSignalingCheckpoint(signals, 'step-8')`. (2) `SIGINT` raised during 7b: U60 case 5's fixture, the wrapped `deps.fs` emitting the signal (not failing) at the write of `…/platform/en/only-b.md` inside B's temporary directory, as `upgrade-signals.test.mjs:238` emits one on a path match | Exit 130; NW; no `create-wxl-upgrade-` entry (B′'s directory removed); stderr holds no `UP-E09`, `UP-E11` or `UP-E14` line, as `upgrade-signals.test.mjs:88` pins a signal before step 9. (2) also: the recorder shows no `git` call after the signal (8a not reached) | (2) is `guard.throwIfRaised()` after 7b (U-§4 step 7) |
| 0010-S44 | U124: temporary directories after UP-E14 | asserted in U10 (7a), U60 (7b) and U50 case 1 (8a) | `readdir(tmpRoot)` holds no `create-wxl-upgrade-` entry | Covers B, B′, T and merge inputs |

### Criterion 10 and 11: documents (U135, U137, B88, B89; AC-54, AC-10)

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| stage 6 (grep) | U135: GLOSSARY 設定紀錄 and 搬家 | `GLOSSARY.md`; `pnpm vitest run tests/unit/site/glossary.test.ts` | Each entry has one sentence that contains 「從舊版面的上游版本升級」, and 「搬家」 or 「還在舊版面」, and 「還沒有記主語系」 or 「還沒記主語系」; 設定紀錄 holds 「從舊版面的上游版本升級而搬家、而且還沒有記主語系的靶場，會記成英文」; neither says every moved range records `en`; `glossary.test.ts` passes | 設定紀錄's 「主語系目前由老師自己記進去」 is reworded so it does not contradict the new sentence (open item 3) |
| stage 6 (reading) | U137: the READMEs' upgrade section | `README.md:207`, `README.en.md:210` | Both languages hold: the move decided by content (D91); R6; UP-A16; D92's sentence (a range at the target's version is not moved and learns of its pages from PL-E08); the two R4 lines (D106, D120); a pointer to "Moving to the locale folders" / 「搬到語系資料夾」; `en` recorded only when the range itself was on the legacy layout (D105); a kept other primary locale needs a brief in that locale (U140); a move in a run that is not crossing keeps the primary locale (U9, U151) | No sentence contradicts D91–D106 or D120; headings unchanged (PL-E08 names them) |
| close-out | B88: OQ-024 closed | `.proj.specs/OPEN-QUESTIONS.md` | `**Status:** closed (<date>, epic 0010)`; the update paragraph pointing at `spec.en.md` AC-1, AC-4, AC-9, AC-24; Evidence marked as read at 2026-10-24; `**Revisit when.**` "None: closed by epic 0010."; OQ-020 and OQ-018 updated; new entries for 挑戰 (L-O3, K-5), the flag-exposure check (N20), an `en`-primary CI build (B-O2, D136), server-rendered `$t` strings (D128), S61's re-check (R-2) | Written at the epic's close-out, after stage 8 |
| close-out | B89: release-note input | `.proj.specs/0010-primary-locale-layout/retrospective.md` | Its release-note section holds each of B89's seven items (R20/D23, D40 import, D77 and D76, D30, D105, D40/LH5 `:lists`, R17 with V-U5's observation) | No release is made here (`/tw-emoji-release-note` runs at the release) |

### Contract rows (the ticket's last criterion)

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| existing tests | Every existing `upgrade-*.test.mjs` case passes unchanged | `git diff main --name-only --diff-filter=M -- create-wxl/test/`; `git diff main --name-only --diff-filter=A -- create-wxl/test/`; `git diff main --name-only --diff-filter=DRT -- create-wxl/test/` | Modified: exactly three files: `upgrade-aliases.test.mjs` (U69 (b) and (e): `platform/café.md` → `docs/café.md`, `platform/a.md` → `docs/a.md`, expected results untouched), `upgrade-messages.test.mjs` (`UP_ARGS`, U106), `upgrade-report.test.mjs` (the "24 codes" case lists every code including UP-E12–UP-E14 and UP-A13–UP-A16). Added: exactly the seven `upgrade-move-*.test.mjs` files, `helpers/move-fixtures.mjs` and the two `fixtures/layout-move/selected-excerpts/` files. Deleted, renamed or type-changed: none. 0006 U21's and U24's fixtures are not edited and pass | U68 (b) (`Platform/teacher.md`) stays exit 0 with UP-A15 on this machine (open item 2). `upgrade-ignored.test.mjs` "git ls-files -z rejected in step 8 (U74, D19)" and "git ls-files -z fails closed" still name `ls-files -z` |
| stage 6 (reading) | "Overridden contracts › Area U" changes only as stated | diff reading: `planMerge`'s JSDoc, `planMerge`'s 0006 M5 comment (`merge-plan.mjs:516-518`, `newFileExecutable`), `merge-apply.mjs` header, `runUpgradeBody`'s step 7 comment, `buildRangeJson`'s comment, the `messages.mjs` comment above `UP-A1` | Each comment states the "Now" column (the M5 comment: a destination takes its source's mode bits, D102; any other new file still takes t's executable bit); no other test or comment changes; the `ANCHOR_PATHS` and `PLATFORM_HOME_RELS` rows are T-0077's and untouched | `git diff main --stat` names no file of T-0080's diff except `traceability.md` (erratum 2.9, if approved) |
| root suite | Nothing outside create-wxl regresses | `pnpm test --run` (parent's suite step) | Green, with `upstream-config.test.mjs`'s U133 and U136 halves unchanged | — |

### Implementation waves

`/tdd` governs inside a wave: one seam, one red test, one minimal implementation per cycle. Each wave ends green (the create-wxl suite with only the known `run-git` failure) and is committed with `/tw-emoji-commit`. A legacy teacher's range is handled wrongly between waves 2 and 4; nothing ships between waves.

| Wave | Rows | Adds | Existing cases that must pass unchanged |
|---|---|---|---|
| 0 | none | branch cut; baseline run recorded; erratum 2.9 (if approved); `helpers/move-fixtures.mjs` and its guard case | all |
| 1 | U101, U103, U104 (unit), U105, U106, U107, U108, U138, U48 (unit) | `UP-E14`, `UP-A16`; `buildReport`'s three inputs | `upgrade-report.test.mjs` (but the "24 codes" list), `upgrade-messages.test.mjs` (but `UP_ARGS`), `language.test.mjs`, `messages.test.mjs` |
| 2 | U4, U5, U6, U7, U10, U13, U60 (cases 1–5), U123 (case 2), U124 (7a, 7b) | 7a, 7b; U69's two fixture paths | `upgrade-target.test.mjs` (U12–U16, U50–U52, D3, F14), `upgrade-base.test.mjs`, `upgrade-preconditions.test.mjs`, `upgrade-aliases.test.mjs` U68, U77, U69 (a), (c), (d) |
| 3 | U2, U49, U81, U93, U110, U111, U123 (case 1) | the merge on B′; R6 count line with 0 | `upgrade-report.test.mjs` "anchor file changes add UP-A12 (U59)", `upgrade-signals.test.mjs` |
| 4 | U1, U32, U70 (case 1), U71, U72, U73 (case 1), U83, U100, U102, U149 | 8a discovery, o′, step 9 with move ops and modes | `upgrade-merge.test.mjs` (U17–U19, U53–U58, parent check, `existingMode`), `upgrade-links.test.mjs`, `upgrade-ignored.test.mjs`, `upgrade-submodule.test.mjs` |
| 5 | U70 (case 2), U73 (case 2), U74, U75, U76, U77, U78, U79, U80, U82, U84, U85 | 8c's combination | as wave 4 |
| 6 | U3, U8, U9, U151, U90, U91, U92, U94, U140, U143 | D105's append | `upgrade-record.test.mjs` U24 ①–⑦, `upgrade-ignored-record.test.mjs` U67, `upgrade-failures.test.mjs` |
| 7 | U40–U46, U48 (run) | introduced mismatches | `layout-move.test.mjs` U47 |
| 8 | U50, U51, U52, U53, U54, U58, U59, U64 (U50 half), U144, U153 | the walk with its `check-ignore` call (E3), gitlinks, D125, RC1 (final, E4), RC2, RC5, RC6, content tokens | `upgrade-links.test.mjs`, `upgrade-submodule.test.mjs`, `upgrade-ignored.test.mjs` |
| 9 | U55, U56, U57, U61, U64 (U61 half), U62, U63, U148, U154, U124 (8a) | RC3, D139, D142 | `upgrade-aliases.test.mjs`, `upgrade-preconditions.test.mjs` "clean check"; this ticket's U51 and U153 from wave 8 (RC1 stays final once RC3 exists: U51 (4) gains no `alias` line) |
| 10 | U120, U121, U122 | none expected (restore and signals) | `upgrade-restore.test.mjs` U29, U61, U70; `upgrade-signals.test.mjs`; `upgrade-failures.test.mjs`; then both full suites |
| 11 | U135, U137, contract reading row | GLOSSARY, READMEs, comments | `tests/unit/site/glossary.test.ts`, the prose-audit gate |
| close-out | B88, B89 | after stage 8 | — |

### Stage 8 rows (AC-60; not unit tests)

A = the pushed head of the ticket branch; the tarball is `npm pack` at A, run as `npx --yes --package <tarball> create-wxl …` (`docs/agents/platform-notes.md`); `GITHUB_REPOSITORY`, `WXL_EXPECT_UPSTREAM` and `CI` unset and shown in each log; `v3.0.0^{commit}` and `v3.1.1^{commit}` recorded first; `create-wxl/dist/`, `create-wxl/LICENSE` and the tarball removed afterwards. Temporary ranges live in the scratch directory and are deleted afterwards. Not run (R31): `pnpm range:upgrade` through the registry.

| Row | Surface | Fixture | Needs the user |
|---|---|---|---|
| V-U1 | Terminal (0010-S51) | F-4 `rel`: `npx --yes create-wxl@3.0.0 rel …` (the published package, read from npm; no login), the teacher's own challenge, pages and edits as the row lists, one fixture commit; then `CREATE_WXL_COMMIT=<A>` upgrade and the tail as revision 2.10 corrects it (`pnpm install && pnpm build`, nothing staged, `git add -A && pnpm test --run`, `git reset -q`) | Pushing the ticket branch so that A is on GitHub. `--repo wxl-test/rel` is only an argument: no repository is created |
| V-U2 | Terminal (0010-S51) | F-4 after V-U1: `pnpm fork:init …`, `pnpm install && pnpm build`, then the restore commands | no (after A is pushed) |
| V-U3 | Browser panel (0010-S52), challenge pages with the panel's Browser tab loaded | F-4 rebuilt and served with `pnpm docs:preview`: `/`, `/zh-TW/`, `/challenge/teacher-own/`, `/zh-TW/challenge/teacher-own/`, `/zh-TW/challenge/selected-excerpts/` | no |
| V-U4 | Terminal (0010-S51) | F-5 `fork`: `git clone --branch v3.1.1` of upstream, `pnpm fork:init`, one page of its own, no `range.json`; (a) upgrade `--from 3.1.1`; (b) `git pull --no-rebase <upstream URL> <A's branch>` then README's manual steps; (c) README steps 2–8 alone | (b) reads A's branch from GitHub: the same push as V-U1. Nothing else is pushed |
| V-U5 | Terminal (0010-S51) | F-5 `fork0`: the same clone without a page of its own; pull A's branch, build, add `{"primaryLocale":"en"}`, build | as V-U4 (b) |
| V-B1–V-B7 | as T-0080's Stage 8 lists them | F-1 `stage8/T-0081`, F-2 `stage8/T-0081-en`, F-3 (temporary GitHub Pages range), F-6 | This ticket lands after T-0080 holding B88 and B89, so it runs the V-B table in full: pushing F-1 and F-2, creating F-3's repository, and deleting all three each need the user's approval first (open item 5) |

V-U1–V-U5 also observe T-0077's S51, S52, A12, A16 and B84. Each group is run by an executor and judged by a second agent from the raw log; the report goes to `.proj.specs/0010-primary-locale-layout/review/stage8-T-0081.md`.

### Open items

1. **Erratum 2.9 (E1–E5 above).** E1–E5 as draft 2 stated them were approved by the user in chat on 2026-12-10 (「都照建議」). Draft 3 adds sentences the user has not seen: E1 names D139's `symlink` among the discovery failures; E3 (a)–(c) amend the transform-input paragraph (`traceability.md:1378-1381`) and the CW-E14 sentence (`:1541-1542`) and state where RC4 and RC3's third clause fire; E4 makes an RC1 failure final for its path, applies the same to D125's link clause, and says a link page is no op's `from`. Each was checked against D96, D125, D139, D142 and RC1–RC6 (the table's last column). The user's reply to these sentences was 「痛一」, read by the parent as 「同意」 and told to the user; no correction received by 2026-12-11. E1's cost stands: a teacher with both a content failure and a range failure needs two runs; E4 adds the same kind of cost for a second failure at a path behind a link.
2. **U68 (b) and the disk walk.** `upgrade-aliases.test.mjs:137` tracks `Platform/teacher.md` on a case-insensitive file system and must stay exit 0 with UP-A15. Proposed: the walk enumerates names with `readdir` from the range root and compares them literally, so a directory stored as `Platform` is not walked; this is what "Trust boundaries › Area U" B4 states. U55 case 1 is consistent with it: there the directory is stored as `platform`. No spec change.
3. **GLOSSARY wording.** Neither of U135's quoted sentences is on `main`, and 設定紀錄 says 「主語系目前由老師自己記進去」. Proposed: 設定紀錄 gains U135's sentence verbatim and its older clause becomes 「其他情況的主語系由老師自己記進去」; 搬家 gains 「從舊版面的上游版本升級而搬家、而且還沒記主語系的靶場，升級會把主語系記成英文」. Shown to the user in the stage 6 review.
4. **VM10 clauses of U9, U151 and U140.** The create-wxl suite cannot run `challenge:validate`. Proposed: the run rows assert the resulting tree, and the VM10 consequence is cited from Y31 (`tests/challenge-validate.test.ts:679-710`) and S76 (b) in the coverage table.
5. **V-B1–V-B7 again.** This ticket changes no site or build code, but the ticket's rule makes it area B's last ticket. Proposed: run the table in full as written; narrowing it would be the user's decision.
6. **A consequence of E4, not pinned by a row.** A tracked English brief that is a symbolic link is not an input of 0010-S45, so a tracked translation brief of the same slug gets an `orphan-brief` line ("has no English brief at …") beside the English brief's `symlink` line (E1 prints both). Both lines are true to the rules and the `symlink` line names the cause; avoiding the second line needs a new rule (for example "0010-S45 is not run when D139 refused a page"), which would hide content failures of other pages until the next run. Proposed: accept the two lines and add no row; no matrix cell names this shape.
7. **Recheck P2 findings left for `/tdd`.** U60 case 5 and U123 case 2 name 7b's write by its path and not by its `deps.fs` operation; the expected behaviour is fixed, and the operation is named when wave 2 writes 7b. The recheck's P2 on U63's collected-failure case is resolved here (case (c) rests on step 8a's order).

### Draft 2: claims changed, with the source of each (line numbers restated for head `2aaaf12`)

| Claim changed | Now | Source | Contradicts draft 1? |
|---|---|---|---|
| U9's R6 count | `7 paths` (s2's move and declare lines added); boundary is P-2, not M4 with b absent | `traceability.md:2466`; B = NT in the row's own fixture | Yes: draft 1 said `5 paths` and "b absent" |
| Range checks when the transform fails | Not run (E1); U61 rebuilt on range tokens | `traceability.md:1476`; `layout-move.mjs:346-350`, `:412-414` | Yes: draft 1's open item 2 ran them and said "no spec change" |
| U50 case 2 | Two lines, `new-ignored` (the `to`) then `target-exists` (the `from`) | RC6 (`traceability.md:1526`); D96 (`:155`) | Yes: draft 1 said one line and "token order" |
| U57 | Four `alias` lines | RC3 (`traceability.md:1523`) | Yes: draft 1 said two |
| U55 | Arrays fixed: three lines each case | RC3, P-9 (0006 `traceability.md:211`), RC3's third clause | Draft 1 left them to `/tdd` |
| U51 case 4, U54 case 2 | One line per `to` under `platform/en` (three) | RC1, RC2; D116; `git check-ignore` exit 128 measured | Draft 1 gave no count |
| U79, U74 | Fixtures with the edits apart; expected bytes fixed | `git merge-file` measured (exit 0) | Yes: draft 1's U79 fixture conflicts |
| U3 | The range's zh-TW brief carries `number: 1` | plan's NT definition; D98 (`traceability.md:157`) | Yes: draft 1 claimed it without the fixture holding it |
| U63 | Stub keyed on a path only 8a checks; companion case (c) | `git-named.mjs:29-33`; `merge-plan.mjs:450`; AC-47 (D142) | Draft 1's stub matched P-5's call too |
| 7b failures | U60 case 5 (CW-E09), U123 case 2 (signal) | `traceability.md:1475` | New cases |
| M4, M9, M11 at a destination | U73 case 2, U70 case 2, U75 case 2 | `traceability.md:1773`; 0006 `traceability.md:229-236` | New cases |
| Walk failure without a tracked legacy page | U53 case 5, U51 case 6 | `traceability.md:1503-1504` | New cases |
| Contract rows | `--diff-filter` checks; M5 comment added to the reading list | `traceability.md:1774`; `merge-plan.mjs:516-518` | Yes: draft 1's glob check could not pass |

### Draft 3: claims changed, with the source of each

| Claim changed | Now | Source | Contradicts draft 2? |
|---|---|---|---|
| E4: what the other range checks do for a path RC1 fails | Nothing: RC1 is final for the path (no RC2, RC3, RC5, RC6); D125's link clause is final in the same way; a link page is no op's `from` | RC1–RC6 each apply on their own (`traceability.md:1521-1526`); `hasNameAlias` (`merge-plan.mjs:158`); 0006 P-9 note (0006 `traceability.md:217`); P-3-first order (`merge-plan.mjs:438-442`); `git check-ignore` exit 128 measured for both paths | Yes: draft 2's E4 stopped only the `check-ignore` calls, so U51 case 4's three lines did not follow from it (six with P-9). Its RC5 sentence is dropped as a consequence |
| U51 | Fixtures state what each link's target holds; case (4b) added; recorder checks for `realpath` and `check-ignore`; case 5 names D125's finality | E4; D139 (`traceability.md:198`); D125 (`:184`); Discovery (`:1483-1497`) | Arrays unchanged. Draft 2 gave no contents for `docs-en/` and no reason why case 1 is one line |
| U153 (b)–(d) | No `check-ignore` call under `./platform/zh-TW/` | E4; exit 128 measured | No: draft 2 was silent, and its rules made that call (CW-E14) |
| E3: where RC4 and RC3's third clause fire | Only through the walk and D125; no call on an op path | RC3, RC4 (`traceability.md:1523-1524`); E3 "not a move op's `from`" | Yes: draft 2's "Checked against" cited RC3 and RC4 as already saying it, though both apply to a `from` |
| E3: the transform's input on the teacher's range | Tracked paths 8a read; not "every file the 8a walk found" | `traceability.md:1378-1381` | Yes: draft 2's E3 contradicted that paragraph without amending it |
| CW-E14 sentence | Covers every `check-ignore` call of 8a: the walk's, D125's, RC6's | `traceability.md:1541-1542`; D142 (`:201`) | Draft 2 left the sentence as "RC3, RC4 and RC6" while adding the walk's call |
| U63 | Six cases: RC6's call on a teacher-own page's `to` ((a)–(c)), the walk's call ((d), (e)), D125's call ((f)); first stderr line fixed in full | Matrix cell U63 (`traceability.md:2533`); `git-named.mjs:15`, `:29`, `:42`; `messages.mjs:352-353`; `upgrade.mjs:579` | Yes: draft 2 stubbed only the walk's call. Its case (c) also relied on a walk order and on 0010-S45 running first, which no rule fixes; the `legacy-brief` page is gone from it |
| E1 | D139's `symlink` is listed among the discovery failures | Discovery, "Reading (D139)" (`traceability.md:1498-1502`) | No: an omission in draft 2's list |
| U54 case 2 | The submodule holds only `kept.txt`; RC5 and RC6 pass | `upgrade-submodule.test.mjs:36-46`; `git check-ignore` exit 1 measured | No: the array is unchanged; the fixture detail was missing |
| T-0080 facts | Head `2aaaf12`, still revision 2.8; `diff main --stat` names 22 files; cited line numbers moved by one | `git -C .claude/worktrees/t0080 rev-parse --short HEAD`; `git diff main --stat` | Yes: draft 2 said `3ed2be8` and 24 files |
| Waves 8 and 9 | D125 and U153 move to wave 8; wave 9 re-runs U51 and U153 | U51 case 5 and U53 case 4 (wave 8) need D125 | Yes: draft 2 added D125 in wave 9, after rows that need it |

## Stage 6 review

Reviewed on 2026-12-11 with the project `code-review` skill. Full findings:
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0081.md`; one disposition per finding:
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0081-disposition.md`.

**Surface.** Committed layer, base and merge-base `f44a364`, HEAD `128bfaf` (branch
`tickets/T-0081/upgrade-moves-legacy-range`), three captured diffs (source, tests, docs and records); this ticket file
excluded as the record. Entry: `status: review`. Acceptance criteria are not ticked by this section; the parent ticks
U135 and U137 and the contract row after reading the check.

**Method.** `harness-reviewer` (Opus 5.5, high), read-only, Read/Glob/Grep only. Standards was split by file group
(G1 source, G2 tests, G3 docs and records) and Spec by requirement area (A, B, C, D). Every finding was classed by the
fixed rule stated at the top of the disposition file (the same as T-0077's to T-0080's). One fix round followed (a
behaviour batch, a tests batch, a docs batch); a checker then read only the fixed items.

**Counts.** 116 findings: Standards 71 (0 high, 9 medium, 62 low), Spec 45 (0 high, 4 medium, 41 low). Dispositions:
46 fixed in this ticket, 40 quality-only cleanup not taken, 21 not a defect, 1 decided under the standing
authorization (B-02), 8 another ticket or step (G3-11, G3-19, A-3, A-4, A-9, B-05, B-11, C-5).

**The worst issue on each axis.** Standards, G3-02: the README's pointer for a range already at the target version
sent a new-layout range to the manual steps whose step 7 writes `"primaryLocale": "en"`, which would change its root
locale. Spec, B-04: on macOS a tracked page stored on disk with an NFD name was read by the 8a walk as untracked and
stopped the run with `alias`, although AC-47 says an NFD name causes no stop.

**What was fixed in behaviour (each red first, then green).**

- G1-01: the UP-E11 line for a page that is not a regular file no longer ends in an English detail
  (`PlanningError` carries a reason, both message tables render it).
- G1-11: 7b calls `guard.throwIfRaised()` before each `unlink` and each mkdir/writeFile pair, so after a signal no
  new file-system operation starts (0005's rule, inherited by 0006).
- G1-13, B-03, C1 (one defect): a page whose parent inside the range is a link is token `symlink` and is not read
  (D139, E4); U154 (e).
- B-01: a declaration file beside a tracked legacy English brief that is a link or a gitlink is left out of the
  transform's `files`, so it no longer prints the wrong token or hides other failures; U50 (6), with the paragraph under
  the transform's signature and the revision 2.9 note updated.
- B-04: a page tracked as NFC and stored as NFD no longer stops a run on macOS; U56 (2b), darwin only.
- B-07: a read error of RC3's two listings is UP-E11 and not CW-E14; U62 (3).

Test-only and comment-only fixes (G2-01, G2-02, G2-04, G2-06, the G1 and Spec comment items) and the docs fixes
(GLOSSARY, both READMEs, traceability, this ticket's records) are in the disposition file and in the three fix-round
Comments entries.

**Stage 6 reading of U135, U137 and the contract row's comment half** (Spec group D's findings and the fixes; the
reviewer ran no tests):

- U135: GLOSSARY.md's 設定紀錄 entry holds D105's sentence word for word and the old 「主語系目前由老師自己記進去」 is
  gone; the 搬家 entry holds one sentence naming 「從舊版面的上游版本升級」, 「搬家」 and 「還沒記主語系」; neither entry
  says every moved range records `en`. The four U135 greps print 1, 1, 0, 1 and the glossary and sentence-map run is
  `351 passed (351)` (command in the docs fix-round Comment). The new **locale-folder layout** entry (G2-13) carries one
  point still open (below).
- U137: all nine items are in README.md and README.en.md, and the headings the pointer names exist. The reading found
  four wording defects (D-1 the crossing condition covers `--from <commit>` too, D-2 the primaryLocale sentence, D-3
  not a defect, D-4 the declaration keys removed from translation briefs) and the docs batch fixed D-1, D-2 and D-4;
  G3-01, G3-02, G3-03 and G3-05 were fixed with them. The U137 literal-by-literal table is in the docs fix-round
  Comment; one row of it is open (G3-16, below).
- The contract row's comment half: the `planMerge` JSDoc, the M5 comment, the merge-apply.mjs header, the step 7
  comment, `buildRangeJson`'s comment and the comment above 'UP-A1' were found to match their 'Now' column, except
  four places the reading named (D-6 and A-5 the step 7 comment, D-7 and C-3 the `applyMerge` JSDoc and header, D-8 a
  changed D10 comment that stage 6 rejects, D-11 the UP-A1 comment); all were fixed. The call-site RC5 comment in
  layout-move-range.mjs is not a contract row and is open (below).

**Open after the checker (listed to the user, none closed).** No P0 and six P1: (1) B-06 with G1-12, the RC5 call-site
comment contradicts B-01's code; (2) G3-17 with B-07, the coverage table's stops row still says a read error of
`listFilesRecursive` is a raw CW-E14; (3) B-01's docs half with G3-13 and G3-14, the revision 2.9 note credits B-01's
stage 6 exception to the stage 5 approvals; (4) G2-13, the `_新造詞_` declaration coins a term without an instruction
and its history sentence is false; (5) G3-22, the keep-or-drop Comment is the executor's draft and the list is yet to
be shown to the user; (6) G3-16, the U137 table row for a non-crossing move lists a line the grep does not give. P2
items and the full text are in the disposition file's "After the checker".

## Stage 7 security review

Reviewed on 2026-12-11 with the project `security-review` skill (`.claude/skills/security-review/SKILL.md`). Report:
`.proj.specs/0010-primary-locale-layout/review/security-T-0081.md` (zh-TW).

- Surface: base `f44a364`, HEAD `128bfaf`; the committed layer is the whole review. The stage 6 fix round's `src/`
  changes (C1's parent-link check, B-04, B-07, G1-11, G1-01) were not re-read by a stage 7 reviewer.
- Method: one candidate reviewer listed 15 candidates (C1 to C15) without judging them; each candidate then went to an
  independent false-positive judgement. All `harness-reviewer`, read-only (Read, Glob, Grep); nothing was executed.
- Result: **0 confirmed, 15 rejected as false positives.** The runtime surface is 8a's range planning, 7b's move of the
  base, step 9's deletions and writes and the `range.json` append; every input is the teacher's own range or an upstream
  archive, and every output goes through `jsonValue`.
- Residuals handled elsewhere (not stage 7 defects): C1 is a real spec deviation (D139, E4) and was fixed in stage 6
  (G1-13, B-03); C5 (a recursive YAML alias ends as CW-E14, not UP-E14 `frontmatter`) is a candidate ticket for the
  epic close-out; C2 and C9 (partial writes) are undone by the restore commands by design, and C2's file/directory
  prefix conflict goes to OPEN-QUESTIONS; C3, C4 and C12 are file-system limits inherited from 0006's P-9 and B1, B4;
  C11 (links on Windows with `core.symlinks=false`) is a scope decision for the close-out.
- This is not a claim that the whole project is secure.

## Stage 8 end-to-end

Report: `.proj.specs/0010-primary-locale-layout/review/stage8-T-0081.md` (results, the raw outputs that matter, both investigations' facts, every gap, and the parent's dispositions). Run 2026-12-11 on the terminal and on agent-browser (not the host Browser panel; `docs/agents/workflow.md` allows `/agent-browser`). Each group was run by an executor and judged by a second agent from the raw log; "checker" below is that second agent (behaviour / procedure).

Fixtures (all temporary; the scratch ranges and clones were deleted by the parent on 2026-12-11, the remote fixture branches and F-3's repository are deleted after this ticket lands): A = `04e25d8` (the pushed ticket head; the tarball's `dist/source.json` commit); `v3.0.0^{}` = `52192fa8…`, `v3.1.1^{}` = `2d85c1c4…`; F-4 `rel` made by the published `create-wxl@3.0.0`; F-5 `fork` and `fork0`, clones of `v3.1.1`. For the V-B rerun the ticket head is `fe1f33d` (`04e25d8` plus revision 2.10's commit, spec documents and ticket only); F-1 `stage8/T-0081` = `fe1f33d` + `51800f7`, F-2 `stage8/T-0081-en` = `fe1f33d` + `21b3d70`, F-3 `CXPhoenix/wxl-e2e-0010-t0081` (created with the user's approval of 2026-12-11; packed at `51800f7`; first deploy `67c1acd`, run 48676967766; second deploy `7ff8393`, run 48677394545), F-6 clones of `fe1f33d`.

Area U (A = `04e25d8`; judged under revision 2.10):

- V-U1: pass under 2.10. Executor FAIL on the last clause as first written; every other clause held (R1 base 3.0.0 and target A; R3 UP-A16 for door-is-open and teacher-own, UP-A12 last; R4 crossing and redirects lines; R6 26 paths with the four teacher lines and the primary-locale line last; `range.json`; nothing staged). Checker: behaviour holds except the last clause; procedure disagrees (fixture re-chosen after an UP-A1 conflict, test exit code hidden by a pipe).
- V-U2: pass. Checker: behaviour holds; procedure disagrees (install exit hidden by `tail`).
- V-U3: pass (five URLs 200; teacher-own and selected-excerpts load in the Browser tab). Checker: behaviour holds; procedure disagrees (preview launch and status checks logged without commands).
- V-U4 setup, (a), (c): pass; checker agrees.
- V-U4 (b): pass under 2.10 as the second outcome. Executor FAIL on the first build as first written (git moved the fork's page; build exit 0, `lang="zh-TW"`). Checker: behaviour does not hold under the Expected cell as first written (first build exit 0, no PL-E08; agrees = false); every other clause holds; judged a pass under revision 2.10 as the second outcome.
- V-U5: pass (first build exit 0, `lang="zh-TW"`; second build with `range.json` en exit 0, `lang="en-US"`). Checker: behaviour holds; the setup step's procedure disagrees (pull and install exit codes hidden by `tail`).

Area B, V-B1–V-B7 again in full (ticket head `fe1f33d`):

- V-B1 (42 cases: PL-E01–E14, E17, E18, B74 under P = en and P = zh-TW): pass; checker agrees except two. The PL-E01 symbolic-link case did not run as specified (the link was dangling because a helper file was missing); the parent re-ran it (below). The PL-E06 `"en\n"` case had a failed `git ls-remote` (transient DNS error); behaviour holds.
- V-B2: pass; checker: behaviour holds, procedure disagrees (env unset and build in different shells).
- V-B3 (7 cases and the curl): pass; checker agrees on all nine.
- V-B4 (provenance, steps 1a–6, the href scan on six pages, second deploy `7ff8393`): pass; checker agrees on all ten (the Browser-tab click in step 6 changed nothing because the app was already loaded).
- V-B5: pass (PL-E08 only, 14 pages listed, nothing else ran); checker: behaviour holds, procedure disagrees (env unset). Erratum 6's replace-not-overlay recipe was used; the comparison against the ticket head is empty.
- V-B6: pass (zh-TW before the edit and after it plus a reload; en at `/guide/python` and zh-TW at `/zh-TW/guide/python` after the restart); checker: behaviour holds, procedure disagrees on all four steps (launch command and shell environment not in the log; stored value preset to the page's locale).
- V-B7: pass (vitest 7338 passed, 80 skipped, 59 titles carry the skip reason; smoke 111 passed, 11 skipped; the URLs are P = en's); checker agrees on all seven.

Counts: 10 executor rows for V-U and 50 for V-B; 2 executor FAILs (both V-U, both wording of the Expected cells); 13 checker procedure disagreements (5 V-U, 8 V-B); 88 gaps (V-U 33, V-B 55). No product defect.

The two errata (traceability revision 2.10, approved in chat on 2026-12-11): V-U1's tail now builds first, asserts nothing is staged, stages, tests, and resets (`pnpm install && pnpm build`; `git diff --cached --quiet`; `git add -A && pnpm test --run`; `git reset -q`); V-U4 (b) and AC-60 now record one of two outcomes according to what git did (a page left outside the locale folders: PL-E08 lists it; git moved every page: the first build exits 0, `lang="zh-TW"`, as V-U5 and R17). Facts, commands and options are in the Comments entry of 2026-12-11 below and in the report.

Parent's PL-E01 rerun (`ev-vb/parent/PL-E01-symlink-valid.log`): clone HEAD `fe1f33d`, the three variables unset, `cat range.json` prints the valid `{"primaryLocale":"en"}` through the link, `pnpm docs:build` exits 1 with `PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.` Closed.

## Comments

### 2026-12-10 (parent; standing authorization, erratum 2.9 and plan approval)

- The user, in chat on 2026-12-08, quoted: 「授權：所有建議我都同意，權限都授權到兩個 epic 完成，範圍照 .proj.handoffs/2026-11-15-0034-primary-locale-epics.md 的「已核准的決定與授權」。每一項核准仍要列給我看。executor 要我決定的事，請在票的 Comments 引用我這段話並寫明範圍。」
- Scope: this ticket's stages 5–9 and the decisions an executor would otherwise refer to the user inside them, provided
  the decision follows the approved test plan, the spec and the agent's recommendation, and is listed to the user.
- `blocked_by` is emptied: T-0076, T-0077 and T-0080 have landed (`main` = `f44a364`; T-0080 as `d6656e2`, #101). The
  branch is cut from that `main`; the plan's line numbers were measured on `e3f4cd6` and T-0080's head and are
  re-measured before each row.
- **Erratum 2.9 (E1–E5 to U-§4, no new D-number).** The parent gave the user the decision summary on 2026-12-10 (E1's
  cost stated: a teacher whose range has both a content failure and a path failure needs two runs); the user, in chat:
  「都照建議」. The review's re-check then made the parent add sentences to E1, E3 and E4 (draft 3: an RC1 failure is
  final for its path; a walk-found untracked page is no move source, so its destination is not checked; D139's symbolic
  link is reported with the content failures). The parent listed the three additions, pointed to the full text, and
  asked twice whether the user agrees to them (together with T-0074's "SHA message" rule). The user's reply, in chat on
  2026-12-10, verbatim: 「痛一」. The parent read it as 「同意」 (the same Zhuyin keys with different tones), said so to
  the user in its next message, and proceeds on that reading; if the user corrects it, the rows that depend on the
  erratum (U50, U51, U54, U55, U57, U61, U63, U153) are re-planned before more is built on them.
- Test plan (stage 5): three drafts, two independent Opus 5.5 reviewers, two re-checks (no P0 or P1 left); approved
  under the authorization above and listed to the user. The decisions under "Decisions to confirm before implementing"
  (D96, D100, D102, D105, D106, D109, D120, D125, D139, D142 and U-§4's base-side line) are implemented as the spec
  writes them; their summaries were listed to the user on 2026-12-10.
- Stage 8, still stopped for the user in person, each asked when it is due: pushing the ticket branch for
  `CREATE_WXL_COMMIT` is within the authorization (ticket branches); pushing `stage8/T-0081` and `stage8/T-0081-en`,
  creating a temporary GitHub Pages range and deleting them are not. The user chose on 2026-12-10 to rerun V-B1–V-B7
  in full here, as the ticket says (「都照建議」).

### 2026-12-10 (executor, stage 5, wave 0)

Head `fa8310d` (cut from `main` `f44a364`), Node v22.22.3, 41 GiB free on the data volume. Nothing committed.

- **Baseline (step 1).**
  - (a) `cd create-wxl && ./node_modules/.bin/vitest run`: Test Files 1 failed | 38 passed (39); Tests 1 failed | 889 passed | 1 skipped (891). The one failure is `test/run-git.test.mjs:682` "on win32, finds git.exe through a case-insensitive Path variable" (`result.code` is `null`). Same as the planner's numbers.
  - (b) `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/unit/site/glossary.test.ts tests/challenge-validate.test.ts tests/unit/site/range-collection.test.ts tests/unit/site/source-layout.test.ts tests/unit/site/upstream-equality.test.ts`: Test Files 5 passed (5); Tests 721 passed (721). Same as the planner's numbers.
  - The full root suite is left to the parent's suite step (plan line 110).
- **Erratum 2.9 (step 2).** Only `.proj.specs/0010-primary-locale-layout/traceability.md` changed (29 insertions, 5 deletions). New subsection "#### Erratum, revision 2.9 (E1–E5)" in U-§4 before "#### Codes added" (a two-column table whose E1–E5 sentences are copied from this ticket's "### Erratum 2.9" table, second column); in-place edits of the transform paragraph (E3 (a)), the CW-E14 sentence (E3 (c)) and matrix U57 (E5: "both legacy pages and both destinations (four lines)"); new "## Revision 2.9 (2026-12-10, T-0081 stage 5)" at the end. `grep -c "^| D1[0-9][0-9] "` is 55 before and after (no new D row). Note on the plan's check: `grep -n "8a walk found\|RC3, RC4 and RC6"` is not empty any more only because the verbatim E3 row quotes the old sentences between quotation marks (one hit, in the new E3 row); the two original places no longer say them. Re-run of (b) after the edit: 5 files, 721 passed. `spec.en.md` and `spec.zh-TW.md` untouched.
- **Fixtures guard (step 3, no claimed row).** New `create-wxl/test/helpers/move-fixtures.mjs` (`LB`, `NT`, `EN3`, bytes from the plan's Conventions; NT written by hand) and `create-wxl/test/upgrade-move-when.test.mjs` (one case). Red first: `Error: Cannot find module './helpers/move-fixtures.mjs' imported from .../create-wxl/test/upgrade-move-when.test.mjs`. First run after adding the helper was green, because the fixture guard has no production change: `planLayoutMove` (T-0076) already returns the five ops and no mismatches for LB, as measured in scratch. Mutation checks, each reverted afterwards: (1) NT `challenge.yaml` `tags: [ a, b ]` to `tags: [a, b]` fails with `AssertionError: platform/challenge/s1/challenge.yaml: expected Buffer[ 110, 117, 109, 98, 101, …(-73) ] to deeply equal Buffer[ 110, 117, 109, 98, 101, …(-75) ]`; (2) NT zh-TW brief with an extra `number: 1` line fails with `AssertionError: platform/zh-TW/challenge/s1/index.md: expected Buffer[ 45, 45, 45, 10, 116, 105, …(-43) ] to deeply equal Buffer[ 45, 45, 45, 10, 116, 105, …(-33) ]`. After reverting, `vitest run test/upgrade-move-when.test.mjs`: 1 passed.
- **End of wave.** `cd create-wxl && ./node_modules/.bin/vitest run`: Test Files 1 failed | 39 passed (40); Tests 1 failed | 890 passed | 1 skipped (892); the only failure is the run-git one. `git diff main --name-only --diff-filter=M -- create-wxl/test/` is empty; the added files under `create-wxl/test/` are `helpers/move-fixtures.mjs` and `upgrade-move-when.test.mjs`. No `src/` change, no AC checkbox or status edit.

### 2026-12-11 (parent, decision on wave 1's plan needs_user: `<slug>` and `<name>` inside a path; 依使用者授權核准)

- Question (wave 1's planner): U-§4's heading says "`<…>` is `jsonValue` of the value", which read literally prints
  `platform/challenge/"q"/index.md` in the `orphan-brief` and `legacy-brief` sentences; the approved plan row U59 writes
  `platform/challenge/q/index.md`. Neither text says how a slug holding a control character is printed there.
- Decision, following the planner's recommendation, under the user's standing authorization (quoted above; scope: this
  ticket's stages 5–9, decisions that follow the approved plan, the spec and the agent's recommendation), listed to the
  user: **E6, added to erratum 2.9, wording only, no new D-number.** Where `<slug>` or `<name>` stands inside a longer
  path in a canonical sentence (`platform/challenge/<slug>/index.md`, `platform/challenge/<slug>/challenge.yaml`,
  `platform/challenge/<name>/index.md`), it is printed with `jsonValue`'s escaping and without its two quotes, so an
  ordinary slug prints exactly as plan row U59 writes it and a control character never reaches the terminal raw
  ("Trust boundaries › Area U", B5). A value that stands alone, such as the path after the token, keeps its quotes.
- Checked against: U59's three expected lines (unchanged); UP-E14's code row (the path after the token is still
  `jsonValue`, quoted); D140 and T-0078's `escapeName` (the same form: D140's escape without quotes for a name inside a
  hook line); U105's sentences. No other canonical sentence embeds a value inside a longer token.
- Wave 1 writes U105's `orphan-brief` and `legacy-brief` expectations in that form and adds E6 to traceability's
  erratum 2.9 section and revision note; wave 8's U59 gains one case with a control character in the slug.

### 2026-12-11 (executor, stage 5, wave 1)

Rows done: E6 (document only), U105 cases 1–13, U106 (UP-E14 and UP-A16 halves), U108 (contract list), U48 (unit half), U101, U107, U104 (unit half), U103, U138. New file `create-wxl/test/upgrade-move-report.test.mjs` (37 cases). Production: `create-wxl/src/messages.mjs` (UP-E14, UP-A16, `UP_E14_*` tables, E6 helper) and `create-wxl/src/upgrade-report.mjs` (`sortAttention` key, R3 key, `buildR6Lines`, R4 crossing and redirects lines; new `buildReport` fields `moveOps`, `primaryLocaleWritten`, `crossing`, all defaulted). `upgrade.mjs` is not wired. Edits to existing test files: `upgrade-messages.test.mjs` (UP_ARGS gains `UP-E14`, `UP-A16`) and `upgrade-report.test.mjs` (the contract `codes` list and its title only); no `it` body touched.

- **E6.** `traceability.md`: erratum heading `(E1–E6)`, row E6 (sentence from the 2026-12-11 decision), and the "Revision 2.9" note names E6. `grep -c "^| D1[0-9][0-9] "` = 55. Root command (b): 5 files, 721 passed.
- **U105 case 1 (target-exists, range).** Red: `TypeError: en.UP-E14 is not a function`. Green after adding UP-E14 to both tables; `language.test.mjs`, `messages.test.mjs` unchanged and green.
- **U106 (UP-E14 half).** Red: `AssertionError: expected [ 'UP-E01', 'UP-E02', 'UP-E03', …(26) ] to include 'UP-E14'`; green after the UP_ARGS entry.
- **U105 cases 2–7 (symlink, ignored, submodule, alias, new-ignored, frontmatter).** One cycle per token, each red `AssertionError: expected 'UP-E14: the range cannot be moved to …' to be 'UP-E14: the range cannot be moved to …'` (failing count 1, 2, 3, 4, 5, 6 as rows were added), each green after its two table entries.
- **U105 cases 8–9 and the E6 case.** orphan-brief and legacy-brief red (2 failed, line ends after the path); implemented first with raw interpolation, then the E6 case red: `AssertionError: expected 'UP-E14: the range cannot be moved to …' not to contain '\u001b'`; green after `jsonValue(x).slice(1, -1)` for slug and name.
- **U105 case 10 (base).** Red: `AssertionError: expected 'UP-E14: the  cannot be moved to the l…' to be 'UP-E14: the base pristine range canno…'`; green after the base side word and base remedy.
- **U105 case 11 (target-layout).** Red: `AssertionError: expected 'UP-E14: the  cannot be moved to the l…' to be 'UP-E14: the target cannot be moved to…'`; green.
- **U105 case 12 and U106 (UP-A16 half).** Red (1): `TypeError: en.UP-A16 is not a function`; red (2): `AssertionError: expected [ 'UP-E01', 'UP-E02', 'UP-E03', …(27) ] to include 'UP-A16'`; green after the message and the UP_ARGS entry; `language.test.mjs` and `messages.test.mjs` green.
- **U108 contract list.** First-run green, as planned (UP-E12/E13, UP-A13–A15 existed; UP-E14/UP-A16 came with U105). Mutations (each reverted): remove `UP-A16` from zh-TW: `AssertionError: expected undefined to be type of 'function'`; remove `UP-E14` from en: the same line.
- **U48.** Red: `AssertionError: expected [ …(4) ] to deeply equal [ …(4) ]` (R3 lines had no key and kept input order). Green after `sortAttention` compares path then key and R3 prints `jsonValue(item.key)` for UP-A16. The 'UP-A12 stays last' case was green at once (existing behaviour).
- **U101.** Red: `AssertionError: expected [] to deeply equal [ …(5) ]`; green after `buildR6Lines`.
- **U107.** First-run green (U101 and U48 already print through `jsonValue`). Mutations (each reverted): print `op.to` raw in the R6 move line fails the U101 case and U107 on `toEqual` of the R6 lines (`expected [ …(2) ] to deeply equal [ …(2) ]`), before reaching the `/^R[1-6]: /` assertion; print `item.key` raw fails U48 and U107 (`expected false to be true` at the `endsWith(' "\\u001b[31m"')` assertion).
- **U104.** Cycle A red: `AssertionError: expected 'R6: "platform/index.md" -> "platform/…' to be 'R6: range.json records "primaryLocale…'`. After printing on `primaryLocaleWritten` alone, cycle B red for (crossing false, moved, absent): `AssertionError: expected true to be false`; the other six combinations were green at once. Green after adding the `crossing` condition (the moved condition is the empty-`moveOps` early return).
- **U103.** Red: `AssertionError: expected [] to have a length of 1 but got +0` for (yes, yes); the three negative cases green at once. Mutations (each reverted): drop the UP-A12 condition fails (crossing true, UP-A12 false); drop the crossing condition fails (crossing false, UP-A12 true).
- **U138.** Red for both languages (crossing): `AssertionError: expected [] to have a length of 1 but got +0`; the four non-crossing cases green at once. Mutation (reverted): push the line unconditionally fails the four non-crossing cases and `upgrade-report.test.mjs` 'report text (U26)', 'R4's conditional lines (U76)'-style cases (7 failed in total).
- **U105 case 13.** Red (zh-TW only): `AssertionError: expected [ Array(6) ] to include 'R4: 這次升級把靶場搬到語系資料夾版面，所以出現 UP-A12 是預期的…'`; the en case green at once. Green after the zh-TW texts of the R4 crossing line and the R6 lines.
- **End of wave.** Mutation: `crossing = true` as the default fails `upgrade-report.test.mjs` 3 tests (R1–R5 in en, in zh-TW, and the deploy-workflow case), reverted. `cd create-wxl && ./node_modules/.bin/vitest run test/upgrade-move-report.test.mjs`: 37 passed. Whole suite: Test Files 1 failed | 40 passed (41); Tests 1 failed | 927 passed | 1 skipped (929); the one failure is the run-git win32 case. Files changed: `src/messages.mjs`, `src/upgrade-report.mjs`, `test/upgrade-messages.test.mjs` (UP_ARGS only), `test/upgrade-report.test.mjs` (codes list and title only), new `test/upgrade-move-report.test.mjs`, `traceability.md` (E6). `git diff main` also lists `release-docs.test.mjs` only because `main` has advanced past `f44a364` (T-0074 landed); this wave did not touch it. No AC checkbox or status edit; nothing committed.

### 2026-12-11 (executor, stage 5, wave 2)

Head `895f511`. Nothing committed. Production: `create-wxl/src/upgrade.mjs` only (7a, 7b, `writeUpE14Lines`, the step 7 comment). Tests: new `upgrade-move-stops.test.mjs` (5 cases), `upgrade-move-restore.test.mjs` (1 case); `upgrade-move-when.test.mjs` gained 13 cases (the wave 0 guard case is untouched); `helpers/move-fixtures.mjs` (wave 0's, new on this branch) gained `archiveEntries`, `buildMoveFixture`, `runMoveUpgrade` (its `fs` option may be a function of the run's `tmpRoot`, so a wrapper can match paths inside it), `captureBefore`, `expectNW` (compares the tree outside `.git`, `range.json` bytes, `git status --porcelain=v1 --untracked-files=all` and `create-wxl-upgrade-` entries under `tmpRoot`), `withMoveRun`, `cleanupMoveFixture`. `upgrade-aliases.test.mjs`: only U69 (b) and (e) fixture paths.

Rows done: prefactor, U5, U6 (two cases), U7 (three cases), U4, U13 (two cases), U10 (four combinations) with U124 (7a), U69's two fixture paths, U60 cases 1-5 with U124 (7b), U123 case 2.

- **Prefactor.** `vitest run test/upgrade-move-when.test.mjs` still passed the guard case after the helper grew.
- **U5, U6 (first-run green, as the plan says).** Step 6 is unchanged. Mutation (reverted): delete `if (preDownloadResult !== null) return preDownloadResult`: U5, U6 (range.json) and U6 (--from) all red, `AssertionError: expected "vi.fn()" to not be called at all, but actually been called 1 times` (2 times for `--from`). I moved the `fetchArchive` assertion first in each case so the mutation fails on it and not on the exit code.
- **U7 (first-run green: there was no 7a).** Mutation after 7a landed (reverted): 7a block moved above `const postDownloadResult`: 3 red, `expected '' to be 'UP-I01: nothing to do; the range is a…'`, `expected 'UP-E14: the target cannot be moved to…' to contain 'UP-E07: …'`, `expected false to be true` (UP-E10 start).
- **U4 (first-run green: nothing is wired to `moveOps`).** Mutation after 7a (reverted): `isLegacyPage(e.rest)` replaced by `platform/` + `.md`: U4 red, `expected 1 to be +0`.
- **U13 (first-run green).** Same 7a mutation: both cases red, `expected 1 to be +0`. Removing `.vitepress/config.mts` from `ANCHOR_PATHS` (reverted): case 2 red, `expected +0 to be 1`; case 1 stays green, as it should.
- **U10, red.** All four combinations: `AssertionError: expected [] to deeply equal [ Array(1) ]` (no 7a: the run planned and applied the merge). Green after 7a: the first `isLegacyPage` file of T in UTF-16 order, `UP-E14` `target-layout`, `cleanupTmpDirs`, exit 1; `isLegacyPage` imported from `layout-move.mjs`.
- **U69 (b), (e), red** right after 7a, for the plan's reason (T holds a legacy page): both `AssertionError: expected 1 to be +0`. Then only the fixture paths changed (`docs/café.md`, `docs/a.md`, `docs/` dir entries, `join(…, 'docs', 'a.md')`); every `expect` is as it was. `upgrade-aliases`, `upgrade-target`, `upgrade-base`, `upgrade-preconditions`: 4 files, 123 passed, 1 skipped (the symlink case's platform skip, as before).
- **U60 case 1, red.** `AssertionError: expected [] to deeply equal [ Array(1) ]`. Green after 7b's failure branch (`planLayoutMove` on B's `platform/` files, one `UP-E14` base line per failure through `writeUpE14Lines`, in `planLayoutMove`'s order; wave 8 sorts).
- **U60 cases 2-4 (first-run green, as planned).** Mutations (reverted): emitter token hard-coded to `frontmatter`: (2), (3), (4) red; emitter side `range`: all four red (the remedy text and the side word differ). `expectBaseStop` also asserts the stderr holds no `already exists`.
- **U123 case 2, red twice.** (i) before the apply: `AssertionError: expected +0 to be 130` (the write never happened). (ii) with the apply and without `guard.throwIfRaised()` after it (reverted): `AssertionError: expected [ 'step-3', 'step-4', 'step-5', …(3) ] to not include 'step-8'` (exit was already 130 through step 8's own guard). Green with both.
- **U60 case 5, red.** The EACCES escaped to `runUpgrade`'s catch: first stderr line `CW-E14: an unexpected error happened: "EACCES".`, so `expected false to be true` on the `CW-E09: a file-system error at "` prefix. Green after the try/catch (`SignalAbort` and non-file-system errors rethrown; `reportPath` set with `tagReportPath` on every unlink, mkdir and writeFile). The recorder shows the four `unlink` calls of B's four moved pages before the failing `writeFile`.
- **Decisions in the code (listed for the parent).** (1) The 7b apply writes a strip with mode 0o644 (the file exists, so the write keeps its mode); a move takes 0o755 only when its `op.mode & 0o111`, a declare 0o644. (2) An unlink failure is tagged like a write failure (CW-E09 names the source in B′). (3) No `crossing` or mismatch variable exists yet; waves 3 and 7 add them.
- **Commands and counts.** `cd create-wxl && ./node_modules/.bin/vitest run test/upgrade-move-when.test.mjs test/upgrade-move-stops.test.mjs test/upgrade-move-restore.test.mjs`: 3 files, 20 passed (14 + 5 + 1). Whole suite: Test Files 1 failed | 42 passed (43); Tests 1 failed | 946 passed | 1 skipped (948); the one failure is `run-git.test.mjs` "on win32, finds git.exe through a case-insensitive Path variable". `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/`: `upgrade-aliases.test.mjs`, `upgrade-messages.test.mjs`, `upgrade-report.test.mjs` (`main` has since moved to `ca9aba1` and its own diff adds `release-docs.test.mjs`, not ours). Added: the two new files of this wave plus waves 0-1's. `upgrade-target` (U12-U16, U50-U52, D3, F14), `upgrade-base`, `upgrade-preconditions` and `upgrade-aliases` U68, U77, U69 (a), (c), (d) pass with no edit. No AC checkbox or status edit.

### 2026-12-11 (executor, stage 5, wave 2, fix round)

Findings: P0 (the 7b base lines unsorted and duplicated; reported twice) and P1 (U60 lacked the no-`UP-E09` and HEAD-unchanged assertions; reported twice). Both judged right. Nothing committed.

- **P0, red.** Two cases added to `upgrade-move-stops.test.mjs` in a new `describe` ("U60 (fix round)"): (6) B = LB plus `platform/en/challenge/s1/index.md` and `platform/challenge/s1/challenge.yaml`, expected one `target-exists` line for `platform/challenge/s1/index.md`; (7) B = LB with an unsplittable s1 brief, `platform/challenge/x.md`, and both `platform/a.md` and `platform/en/a.md`, expected `target-exists a.md`, `frontmatter s1/index.md`, `legacy-brief x.md` in that order. Red: (6) `AssertionError: expected [ …(2) ] to deeply equal [ Array(1) ]`; (7) `AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]`. Green after `writeUpE14Lines` (`upgrade.mjs`) sorts by path (UTF-16), then U-§4's token order (traceability.md:1530, as `UP_E14_TOKEN_ORDER`), then `to`, and prints one line per (path, token), the first `to` in UTF-16 order (E2). The function is shared, so wave 8's range side reuses it.
- **P1, first-run green, by design.** `captureBefore` (helper) now records `git rev-parse HEAD`; `expectNW` compares it afterwards; every U60 case (1-7) also asserts `result.stderr` holds no `UP-E09`. Mutation 1 (reverted): write an `UP-E09` line in the 7b failure branch: 6 cases red, `expected 'UP-E14: the base pristine range canno…' not to contain 'UP-E09'`. Mutation 2 (reverted): `git commit --allow-empty` in that branch: 6 cases red on the HEAD comparison (`expected '<sha>' to be '<sha>'`). Case 5's failure path is not in that branch; it gets the same two assertions and is green.
- **Commands.** `cd create-wxl && ./node_modules/.bin/vitest run test/upgrade-move-stops.test.mjs`: 7 passed (5 + 2 new). Whole suite `./node_modules/.bin/vitest run`: Test Files 1 failed | 42 passed (43); Tests 1 failed | 948 passed | 1 skipped (950); the one failure is the known `run-git.test.mjs` win32 case.
- **For the parent.** The two new cases are not plan rows (the plan has no base-side sort/dedupe case); they pin D96/E2 on the base side and are added, not substituted for any approved case. No existing `it` body was edited (the `expect(...exitCode)` lines of the wave's own new cases gained one line each).

### 2026-12-11 (executor, stage 5, wave 3)

Rows done: U110, U111, U2 (cases 1 and 2), R6 count line with 0 at the `buildReport` seam (addition, 3 cases), U81, U49, U93 (a)(b), U123 case 1. New files: `create-wxl/test/upgrade-move-merge.test.mjs`, `upgrade-move-mismatch.test.mjs`, `upgrade-move-record.test.mjs`. Cases appended (no existing `it` body edited): `upgrade-move-when.test.mjs` (two describes), `upgrade-move-report.test.mjs` (one describe), `upgrade-move-restore.test.mjs` (U123 case 1 before case 2, plus two import lines). Production: `create-wxl/src/upgrade.mjs` (`crossing: baseMove.legacy` in the `buildReport` call) and `create-wxl/src/upgrade-report.mjs` (`buildR6Lines`).

- **U110.** Red: `AssertionError: expected +0 to have a length of 1` at the R4 crossing-line assertion (the UP-A12 half was already green, as predicted). Green after `crossing: baseMove.legacy`.
- **U111.** Not first-run green as the plan expected: red `AssertionError: expected [ …(7) ] to include 'R4: run pnpm redirects:generate, sinc…'` (the D120 line needs `crossing`, which U110's change had not yet wired when U111 was written). Green after U110's change. Mutation (reverted): `if (baseMove.legacy) {` (7b apply) -> `if (false) {`: red `AssertionError: expected [ …(2) ] to deeply equal []` (UP-A12 lines appear, since anchors are compared on B).
- **U2 case 1.** Red: `AssertionError: expected [] to deeply equal [ Array(1) ]` (the R6 count line was missing). Green after changing `buildR6Lines`' early return to `if (moveOps.length === 0 && !crossing) return []` and updating its JSDoc.
- **U2 case 2.** Written after case 1's red, so it was red for the same reason (`expected [] to deeply equal [ Array(1) ]`) until the same change; not first-run green. Mutation (reverted): `buildRangeJson` overwrites/appends `primaryLocale: 'en'` (`current = { ...current, primaryLocale: 'en' }` at its top): both U2 cases red on the bytes.
- **Needed one more production condition than the plan said.** With only the early-return change, the existing wave 1 case U104 "crossing true, teacher moved false, own key absent true" went red (`AssertionError: expected true to be false`; the primary-locale line printed with no move op). Fix: the primary-locale line needs `crossing && moveOps.length > 0 && primaryLocaleWritten` (U-§4: only for (yes, yes, absent)). U104 passes unchanged.
- **R6 count line with 0 (addition).** First-run green (U2's change already printed it). Mutation (reverted): restore the unconditional `if (moveOps.length === 0) return []`: both language cases red `expected [] to deeply equal [ Array(1) ]` (en) and `expected [] to deeply equal [ 'R6: 搬到語系資料夾版面：0 個路徑' ]` (zh-TW), and U2's two cases red with them. If the parent prefers no additions, drop the describe `R6 count line of a crossing run with no move op`.
- **U81.** First-run green (7b of wave 2 gives B' at the destination; the R6 line came with U2). Mutation (reverted): `if (false)` on the 7b block: red `AssertionError: expected '# A\n\nline 1 (teacher)\nline 2\nline…' to be …` (the merge reads B, so line 5 is not merged).
- **U49.** First-run green: nothing turns B's mismatch into an attention item; the in-case guard pins `planLayoutMove(B).mismatches` to the one `tags` entry. Mutation (reverted): add `baseMove.mismatches` as UP-A16 attention in the `buildReport` call: red `AssertionError: expected 'R1: create-wxl "3.1.0"; base "3.0.0" …' not to contain 'UP-A16'`. Wave 7 must keep this case green.
- **U93 (a)(b).** First-run green (0006 U24 unchanged, no D105 code yet). Mutation (reverted): the same `buildRangeJson` primaryLocale change: both cases red on the bytes. Wave 6's append must keep them green.
- **U123 case 1.** First-run green (`checkpoint('step-8')` is followed by `guard.throwIfRaised()`; the catch removes `tmpDirs`). Mutation (a, reverted): remove `tmpDirs.push(baseTmpDir)`: case (1) and case (2) red `AssertionError: expected [ 'create-wxl-upgrade-…' ] to deeply equal []` (B' lives in B's directory). Mutation (b, reverted): remove the `guard.throwIfRaised()` after `checkpoint('step-8')`: case (1) stays green, because `planMerge`'s own guard still ends the run at 130 and prints no report; the "not step-9" assertion shows it stopped before step 9. So that `throwIfRaised` is not pinned by this case alone.
- **Side effect accepted.** The D120 redirects line now prints in every crossing run; no existing `upgrade-*` case has a legacy B, so none changed.
- **Commands (from `create-wxl`).** The six `upgrade-move-*` files: Test Files 6 passed, Tests 64 passed. `test/upgrade-report.test.mjs test/upgrade-signals.test.mjs`: 2 files, 34 passed (unchanged). Whole `./node_modules/.bin/vitest run`: Test Files 1 failed | 45 passed (46); Tests 1 failed | 960 passed | 1 skipped (962); the one failure is the known `run-git.test.mjs` win32 case (948 + 12 new). `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/` lists exactly `upgrade-aliases`, `upgrade-messages`, `upgrade-report` (the files that earlier waves edited). Not committed; no AC checkbox or status edit.

### 2026-12-11 (executor, stage 5, wave 3, fix round)

- **P1 on U2 (cases 1 and 2): accepted.** Verified by mutation that both cases stayed green without 7b, because an unmoved B only shows as one UP-A12 R3 line (and the R4 crossing line), which `expectOnlyRangeJsonChanged` did not assert.
- **Change.** One line added in `expectOnlyRangeJsonChanged` in `create-wxl/test/upgrade-move-when.test.mjs`: `expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])`. No production change.
- **Red (mutation, reverted).** `if (baseMove.legacy) {` to `if (false) {` at `create-wxl/src/upgrade.mjs:532`: both U2 cases red, `AssertionError: expected [ Array(1) ] to deeply equal []` (the R3 line). Restored from a backup copy; the file is byte-identical to before.
- **Green.** Without the mutation, `./node_modules/.bin/vitest run test/upgrade-move-when.test.mjs`: 18 passed.
- **Commands (from `create-wxl`).** `./node_modules/.bin/vitest run test/upgrade-move-when.test.mjs -t "U2"` (green, then red under the mutation, then green again after restoring).

### 2026-12-11 (executor, stage 5, wave 4)

Head 44f3984. Not committed; no AC checkbox or status edit. Existing `it` bodies untouched (only imports of `upgrade-move-merge.test.mjs` grew; new describes appended to `upgrade-move-merge.test.mjs` and `upgrade-move-when.test.mjs`).

**Production changes.** `merge-plan.mjs`: new exported `readIndex` (the two `ls-files` calls and the two exit-code texts, byte for byte), `planMerge` takes `tracked`, `submodulePaths`, `moveOps` (o' read from the move op's bytes). New `layout-move-range.mjs` (`planRangeMove`: tracked `platform/` paths, pages read with their `lstat` mode, the rest by path only). `layout-move.mjs`: `isPage` exported. `merge-apply.mjs`: `moveOps` and `appendPrimaryLocale` parameters, one sorted deletion list, one path-keyed write list (merge write replaces content only), `primaryLocaleWritten` result. `upgrade.mjs`: `readIndex` after `step-8`, `planRangeMove` before `planMerge`, a `failures` result throws (CW-E14, nothing written; waves 8-9 own the stop rows), `moveOps` and `primaryLocaleWritten` passed to `applyMerge` and `buildReport`.

**Rows.**
- Prefactor: before and after, `vitest run test/upgrade-merge.test.mjs test/upgrade-links.test.mjs test/upgrade-ignored.test.mjs test/upgrade-submodule.test.mjs test/upgrade-signals.test.mjs test/upgrade-move-*.test.mjs`: 12 files, 116 passed, both times. Ignored cases naming `ls-files -z` / `ls-files -s -z` pass; no second call needed.
- U71: red `ENOENT: no such file or directory, open '.../platform/en/guide/a.md'`; green after `planRangeMove` plus the move write.
- U70 (1): red `promise resolved "Stats{ dev: ... }" instead of rejecting` (source still present); green after the merged deletion list and `moveOps` to `buildReport`.
- U83: first-run green, because step 9 only unlinks. Mutation (reverted): `rmdir(dirname(dest))` after each unlink, U83 red (3 cases red in all).
- U73 (1): first-run green, because b' equals t is P-2 and the op carries the range's bytes read in 8a. Mutation (reverted): 8a reads `platform/guide/a.md` as the base text, red `expected '# A\n\nline 1\nline 2\nline 3\nline 4…' to be '# A\n\nline 1 (teacher)\nline 2\nline…'`.
- U149: red `AssertionError: expected '---\ntitle: 我的\nlayout: challenge\nnu…' to be '---\ntitle: 我的\nlayout: challenge\n--…'` (the strip). Differs from the plan: `challenge.yaml` already existed, because the `declare` write was handled in the U71 cycle. Green after the `strip` write (`existedBefore: true`).
- U1 + U104 run half: red `expected [ …(7) ] to deeply equal [ …(7) ]` (the plan said 6 against 7, but `slice(-7)` then holds R5 plus six R6 lines; the primary-locale line was missing). Green after `appendPrimaryLocale` and `primaryLocaleWritten`.
- U72: red `expected '# A\n\nline 1\nline 2\nline 3\nline 4…' to be '# A\n\nline 1\nline 2\nline 3 (upstre…'` (the destination holds the move's bytes, o was null on disk); green after o' in `planMerge` plus the content-only replace in step 9.
- U102: first-run green, because the report's `ops` are the merge ops only. Mutation (reverted): pass the move deletions as `buildReport`'s `ops`, red `expected [ …(36) ] to include 'R2: updated 1 added 0 deleted 0'`.
- U100: first-run green, because R6 was built after R5 in wave 1 and the M12 conflict is 0006's. Mutation (reverted): R6 lines pushed before R5, red `expected [ 'R1', 'R2', 'R3', 'R4', 'R6', 'R5' ] to deeply equal [ 'R1', 'R2', 'R3', 'R4', 'R5', 'R6' ]`.
- U32 (1): red `expected 420 to be 493`; green after `lstat` mode in 8a and the `chmod(tmp, op.mode & 0o777)` on a move write. U32 (2) was red too for that reason (the plan expected green; the mode half was not yet carried), green with the same change. Mutations (reverted): (a) merge op replaces the whole descriptor, U32 (2) red `expected 420 to be 493`; (b) `strip` written with `existedBefore: false`, U32 (1) and (2) red `expected 420 to be 384`.

**Commands (from `create-wxl`).** `./node_modules/.bin/vitest run test/upgrade-move-when.test.mjs test/upgrade-move-merge.test.mjs`: 2 files passed (20 + 10 tests). Whole `./node_modules/.bin/vitest run`: Test Files 1 failed | 45 passed (46); Tests 1 failed | 971 passed | 1 skipped (973); the one failure is the known `run-git.test.mjs` win32 case (960 + 11 new). `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/` lists exactly `upgrade-aliases`, `upgrade-messages`, `upgrade-report`; the two test files edited this wave are the branch's own (added in earlier waves). Source comments named by the contract reading row are wave 11's.

### 2026-12-11 (executor, stage 5, wave 4, fix round)

Two P0 findings fixed, both red then green. No existing `it`/`test` body edited; two `describe` blocks added to `upgrade-move-when.test.mjs` (imports gain `symlink`, `fsp`, `recordingFs`).

- **D105 overwrite (U1 / U104 run half; U90 case 5, U92 early).** Red: four cases of `U90 case 5 / U92 (fix round)` (`"primaryLocale"` recorded as `"zh-TW"`, `null`, `"fr"`, `{}`; U1's run), each `AssertionError: expected '{\n  "primaryLocale": "en",\n  "upstr…' to be '{\n  "primaryLocale": "zh-TW",\n  "up…'`. Green after `writeRangeJson` computes `appended = appendPrimaryLocale && !hasOwnProperty(current, 'primaryLocale')`, passes it to `buildRangeJson`, and returns `primaryLocaleWritten: true` only when `appended`. The cases assert the full file bytes, key order `primaryLocale, upstream`, and no `R6: range.json records` line. Wave 6 still owns the rest of U90, U91, U92, U94, U140.
- **Step 8a read gate (U-§4 step 8 "if any", D139).** Red: `8a (fix round)` (new-layout range, tracked dangling link `platform/en/link.md`, B = T = NT): `AssertionError: expected 1 to be +0` (exit code; CW-E14 from `readFile` ENOENT). Green after `planRangeMove` returns `{ legacy: false, ops: [], mismatches: [] }` with no I/O when no tracked path is a legacy page (`isLegacyPage`), and, for the pages it does read, throws before `readFile` when `lstat` is not a regular file (the `symlink` failure rows stay wave 9's). The test asserts exit 0, no CW-E14, no `readFile` of any path under `platform/` (recorded through `recordingFs` override), and no R6 line (not crossing, no move). Mutation check: gate line removed, the case red again (`Tests 1 failed | 24 passed (25)`), restored.

**Commands (from `create-wxl`).** `./node_modules/.bin/vitest run test/upgrade-move-when.test.mjs` (25 passed); whole `./node_modules/.bin/vitest run`: Test Files 1 failed | 45 passed (46); Tests 1 failed | 976 passed | 1 skipped (978), the one failure the known win32 `run-git.test.mjs` case. Files: `src/merge-apply.mjs`, `src/layout-move-range.mjs`, `test/upgrade-move-when.test.mjs`, this ticket.

### 2026-12-11 (executor, stage 5, wave 5)

Head b5729f3. Not committed; no AC checkbox or status edit. Production: only `create-wxl/src/merge-apply.mjs` (`applyMerge`). Tests: new describes appended to `create-wxl/test/upgrade-move-merge.test.mjs` (imports grew; no existing `it` body edited). The ten measured-green rows and the two reds are below.

**Production change (D94).** `applyMerge` builds the set of move/declare `to` paths; a merge `delete` at one of them is left out of the disk deletion list (the destination is not on disk yet); every merge `delete` drops the move op's write at its path (`writeMap.delete(op.path)`), before merge writes replace content. A strip path's unlink stays (it is tracked on disk). `merge-plan.mjs`, `upgrade.mjs`, `upgrade-report.mjs` untouched.

**Red rows.**
- **U76.** Red: `AssertionError: expected 1 to be +0` (exit code; UP-E09 "applying the plan failed at platform/en/guide/a.md ... ENOENT unlink"). Green after the narrow change (`to` paths only).
- **Addition (M6 at a stripped brief, D94; the parent may drop the describe).** Red: `AssertionError: promise resolved "Stats{ dev: 16777233, …(13) }" instead of rejecting`; still red after U76's narrow change (same line); green after widening to every merge delete.

**First-run greens, each with its mutation (all reverted from scratchpad backups; `git status` shows only merge-apply.mjs and the test file).**
- **U70 (2), U73 (2), U75 (2), U77, U84 (2), U85 (R2 line).** Why green: wave 4's o' from the move op. Mutation A (`o = await readFileOrNull(...)` at merge-plan.mjs `movedContent` line): U70 (2) red `expected '# Upstream\n' to be '# Mine\n'`; U73 (2) `expected [ Array(1) ] to deeply equal []` (UP-A5 line); U75 (2) `expected [ Array(1) ] to deeply equal [ Array(1) ]` (UP-A5 instead of UP-A2); U77 `expected [] to deeply equal [ Array(1) ]`; U84 (2) red on the bytes (CRLF kept); U85 `expected 'R1: ...' to match /^R2: updated 3 added 1 deleted 1$/m`.
- **U74, U75 (1), U79.** Mutation B (merge write at a moved path does not replace: `if (moved === undefined) writeMap.set(...)`): U74 red `expected '# Challenges\n\nimport ./shared/chall…' to be '...import ../shared/chal…'`; U75 (1) `expected [] to have a length of 1 but got +0`; U79 red on the bytes (no `hint: x`).
- **U77 second check.** M8 also pushing a `delete` op: red `Error: ENOENT: no such file or directory, open '.../platform/en/guide/a.md'` (the move write is dropped, destination absent).
- **U78.** `if (baseMove.legacy) {` to `if (false) {` (upgrade.mjs): red `promise resolved "Stats{ ... }" instead of rejecting` (destination written).
- **U80.** Delete the `else if (op.kind === 'strip')` line (merge-plan.mjs): red on the brief bytes (declaration keys stay).
- **U82.** `planRangeMove` returns `failures` when `platform/en` exists: red `expected 1 to be +0`. Wave 8's RC5 must keep this case green.
- **U84 (1).** Fold CRLF to LF in `planRangeMove`'s read: red `expected Buffer[ 35, 32, 65, 10, ... ] to deeply equal Buffer[ 35, 32, 65, 13, 10, ... ]`.
- **U85 on-disk M6.** `m6-upstream-removed.txt` ReadOptional null assertion stays green under the new branch (the exclusion applies only to move/declare `to` paths).

**Plan note.** U79's R3 list is not asserted whole (wave 7 adds UP-A16 there). U82 creates `platform/en/` and `notes.local` after the commit, so the fixture's own tree snapshot in `captureBefore` includes them.

**Commands (from `create-wxl`).** `./node_modules/.bin/vitest run test/upgrade-move-merge.test.mjs`: 25 passed (10 before + 15 new: U76, addition, U70 (2), U73 (2), U74, U75 x2, U77, U78, U79, U80, U82, U84 x2, U85). `test/upgrade-move-merge.test.mjs test/upgrade-merge.test.mjs test/upgrade-links.test.mjs test/upgrade-ignored.test.mjs test/upgrade-submodule.test.mjs`: 5 files, 63 passed, no edit to the older four. Whole `./node_modules/.bin/vitest run`: Test Files 1 failed | 45 passed (46); Tests 1 failed | 991 passed | 1 skipped (993); the one failure is the known `run-git.test.mjs` win32 case. `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/` lists exactly `upgrade-aliases`, `upgrade-messages`, `upgrade-report`. The header comment of merge-apply.mjs is wave 11's reading row.

### 2026-12-11 (executor, stage 5, wave 6)

Wave 6: the range.json record rows. Every case was green on its first run, because D105's append landed in wave 4 (`appendPrimaryLocale`) and its own-key guard in wave 4's fix round (`merge-apply.mjs`, `appended = appendPrimaryLocale && !hasOwnProperty(current, 'primaryLocale')`). No production change. Baseline before any edit (head 74ebb45): the five upgrade-record / ignored-record / failures / move-record / move-when files, 50 passed. New cases are new `describe` blocks only; the only edit near existing code is the import lines of the two move files.

**Rows done (19 new cases, all first-run green, each seen red under a named mutation, then restored by copying the backup back; `git diff --stat -- create-wxl/src` empty after each).**

- **U143** (`upgrade-move-record.test.mjs`, 1): `{"primaryLocale":"en"}` and no `--from` give the literal `UP-E06: range.json is invalid ("upstream").`, exit 1, NW, `fetchArchive` not called. Green because 0006's J4 (`upgrade.mjs` j4Token) stops first. Mutations: `j4Token = 'upstream.repository'` red on `expected 'UP-E06: range.json is invalid ("upstr…' to be …`; delete the `return 1` after the J4 write red on the same case.
- **U94** (1): `fs.rename` fails on `platform/en/challenge/s1/index.md`, the 2nd rename under the fixture root (the first is `challenge.yaml`'s, asserted from the recorded calls); UP-E09 names it, ends with the restore command, range.json bytes equal, no `.create-wxl-upgrade-tmp-` left. Green because `writeRangeJson` is reached only after the write loop. Mutation: `await writeRangeJson(...)` before the deletes loop, red on the range.json bytes `.equals` (also reddens 0006's failure ② case, as it should).
- **U90 cases 1-6** (6): the bytes and key order are the plan's literals. Mutations: M-C (drop the append in the no-`upstream` branch) red on (1), (4); M-D (delete `if (appendPrimaryLocale) next.primaryLocale = 'en'`) red on (2), (3); M-E (`appended = appendPrimaryLocale`) red on (5), (6); M-F (append first in the no-`upstream` branch) red on (1), (4) key order; M-F2 (set `primaryLocale` before the loop in the `upstream` branch) red on (2), (3) key order. Note: the R6 record line is asserted `['R6: range.json records "primaryLocale": "en"']` in 1-4 and `[]` in 5-6.
- **U91** (1): `__proto__` stays an own key, order `__proto__, upstream, primaryLocale`, read by position from the raw text and by own-property descriptor. Mutation: replace the `defineProperty` with plain assignment red `expected [ 'upstream', 'primaryLocale' ] to deeply equal [ '__proto__', 'upstream', …(1) ]` (U24 (6) red with it).
- **U92** (3: `null`, `'fr'`, `{}`): kept, no R6 record line, other six R6 lines (`5 paths` + five). Mutations: M-H (`!current.primaryLocale` instead of the own-key test) red on `null` only; M-E red on all three.
- **U140** (1): kept `zh-TW` with an English-only `mine`; no R3 line contains `mine`; the eight R6 lines (count 7 + seven path lines) and no record line; en brief exists, zh-TW brief of `mine` ENOENT. Mutation M-E red on the bytes and the extra record line. Coverage cites Y31 (`tests/challenge-validate.test.ts:680-711`, re-measured) and S76 (b) (`tests/pre-commit-sh.test.ts:1914`) for the VM10 / hook consequence, not run (open item 4).
- **U8** (`upgrade-move-when.test.mjs`, 3: `--from 3.0.0`, `--from <BASE_COMMIT>`, range.json naming 3.0.0): U1's seven R6 lines typed again, `{upstream, primaryLocale}`, `primaryLocale` last. Mutations: M-C red on (a), (b); M-D red on (c); `appendPrimaryLocale: false` red on all three.
- **U3** (1): stray `platform/guide/mine.md` moves; the zh-TW brief of declared `s1` keeps its bytes; no primaryLocale, no crossing R4 line, status ` D / M / ??` as the plan. Mutations: a strip op for the declared-slug brief (`layout-move.mjs` D98 loop) red on `expected [ …(3) ] to deeply equal [ …(2) ]`; M-A (`appendPrimaryLocale: rangeMove.legacy`) red on range.json bytes; M-B (`crossing: baseMove.legacy || rangeMove.legacy`) red on `expected [ Array(1) ] to deeply equal []`.
- **U9** (1): wrong `--from` naming a new commit, wholly legacy teacher; eight R6 lines, `{upstream}` only, no R4 crossing/redirects line, EN3 + `challenge.yaml` + zh-TW brief equal NT, `s2` split as the plan, VM10 tree clause (no zh-TW `s2` brief). Mutations: M-A and M-B each red; M-A plus M-B together red on `expected [ …(9) ] to deeply equal [ …(8) ]` (the record line appears), which pins that absence.
- **U151** (1): new-layout range with one stray legacy English `s2` brief; three R6 lines, no strip line, `{upstream}` changed only, status as the plan. Mutations: M-A red; `planRangeMove` returning the empty plan unconditionally red on U151 and U3 (and many more).

**Commands (from `create-wxl`).** `./node_modules/.bin/vitest run test/upgrade-move-record.test.mjs test/upgrade-move-when.test.mjs`: 2 files, 46 passed (record 2 + 13 = 15: U143, U94, U90 x6, U91, U92 x3, U140; when 25 + 6 = 31: U8 x3, U3, U9, U151; 19 new in all). `test/upgrade-record.test.mjs test/upgrade-ignored-record.test.mjs test/upgrade-failures.test.mjs`: 3 files, 23 passed, unchanged. Whole `./node_modules/.bin/vitest run`: Test Files 1 failed | 45 passed (46); Tests 1 failed | 1010 passed | 1 skipped (1012); the one failure is the known `run-git.test.mjs` win32 case. `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/` lists exactly `upgrade-aliases`, `upgrade-messages`, `upgrade-report`. No AC checkbox or status edited; nothing committed.

### 2026-12-11 (executor, stage 5, wave 7)

Wave 7 (UP-A16 in the run: U41, U40, U42, U46, U43, U44, U45, U48 run half). Not committed; AC checkboxes and status untouched.

**Prefactor (row 0).** Added `create-wxl/test/fixtures/layout-move/selected-excerpts/en-index.md` (2550 bytes) and `zh-TW-index.md` (2254 bytes), from `git show v3.1.1:...`. In `upgrade-move-mismatch.test.mjs`: imports and file-local helpers `a16`, `r3`, `read` only; the U49 `it` body is untouched (`git diff` shows no removed line). Before any change: U49 and layout-move (U47 included) passed.

**Red, then green.**

| Row | Red failure line | Production change |
|---|---|---|
| U41 | `AssertionError: expected [] to deeply equal [ Array(1) ]` (R3 assertion) | `upgrade.mjs`: `attention` also carries `rangeMove.mismatches` as UP-A16 items (`path: brief`, `key`) |
| U43 | `AssertionError: expected [ Array(1) ] to deeply equal []` (guard on `plan.mismatches` passed first) | filter out items whose brief and key are in `baseMove.mismatches` |
| U44 | `AssertionError: expected [] to deeply equal [ Array(1) ]` | the filter also compares the pair (`deepEqual` on `enValue` and `value`); `deepEqual` exported from `layout-move.mjs`, imported in `upgrade.mjs` |

**First-run greens, each with its mutation check (all reverted by copying the backup back).**

- U40: green because LB's two briefs declare equal values (`mismatches` is `[]`). Mutation: UP-A16 items from `strip` ops instead of `mismatches` -> red `expected [ Array(1) ] to deeply equal []`.
- U42: green after U41 (the transform already returns both). Mutations: (a) `filter(m => m.enValue !== undefined)` -> red `expected [ Array(1) ] to deeply equal [ …(2) ]`; (b) key comparator dropped in `sortAttention` -> red `expected [ …(2) ] to deeply equal [ …(2) ]`.
- U46: green after U41. Mutation: only briefs under `/s1/` -> red `expected [] to deeply equal [ Array(1) ]`; repeated after U44's final filter, same red.
- U45: green (the range holds no mismatch). Mutations: (a) items from `strip` ops -> red `expected [ …(2) ] to deeply equal []`; (b) also report `baseMove.mismatches` -> U43, U44, U45 and U49 red.
- U48 run half (two cases: the plan's three-line order with the escape key, and the added UP-A12 case): green after U44. Mutations: (a) no key comparator -> red `expected [ …(3) ] to deeply equal [ …(3) ]` in both cases; (b) only briefs under `/s1/` -> red `expected [ Array(1) ] to deeply equal [ …(3) ]`; (c) raw `item.key` in `upgrade-report.mjs` -> red on the escape case (the expected line and the 0x1b assertion); (d) UP-A12 items first in `sortAttention` -> only the added case red.

The addition (UP-A12 case, `.vitepress/config.mts` differing between B and T) is in; the parent may drop it. The escape key in the fixture is the YAML escape `"\e[31mk"` (parsed to ESC + `[31mk`).

**Commands (from `create-wxl`).**

- `./node_modules/.bin/vitest run test/upgrade-move-mismatch.test.mjs test/layout-move.test.mjs`: 2 files, 112 passed (mismatch file 10 cases).
- `./node_modules/.bin/vitest run test/upgrade-*.test.mjs`: 23 files, 396 passed, 1 skipped.
- `./node_modules/.bin/vitest run` (whole create-wxl suite): 45 files passed, 1 failed (the known `run-git.test.mjs` win32 case); 1019 passed, 1 failed, 1 skipped.
- `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/`: upgrade-aliases, upgrade-messages, upgrade-report (unchanged set); added: the two fixtures.

Files changed: `create-wxl/src/upgrade.mjs`, `create-wxl/src/layout-move.mjs` (export only), `create-wxl/test/upgrade-move-mismatch.test.mjs`, the two fixtures, this ticket.

### 2026-12-11 (executor, stage 5, wave 8)

Wave 8 (UP-E14 range-side stops: U50, U51, U53, U54, U58, U59, U144, U153, U52, and U64's U50 half). Not committed; AC checkboxes and status untouched. No `messages.mjs` change.

**Prefactor (row 0).** `hasSymlinkInPath` and `isUnderSubmodule` (`merge-plan.mjs`) and `isExcluded` (`layout-move.mjs`) are exported; `withMoveRun` takes `fixtureOptions.prepare(fixture)`, called after `buildMoveFixture` and before `captureBefore`; `upgrade-move-stops.test.mjs` gets file-local helpers (`E14`, `RANGE_SENTENCES`, `expectRangeStop`, `exclude`, `withLinks`, `withSubmodule`, `untracked`, `R6_U1`) and no existing `it` body is edited. Before: the 12 files of the plan gave 255 passed, 1 skipped; the eight existing stops cases stayed green after.

**Red, then green.**

| Row | Red failure line | Production change |
|---|---|---|
| U50 (1) (+U124 8a half) | `AssertionError: expected [] to deeply equal [ Array(1) ]` (stderr was CW-E14) | `upgrade.mjs`: failures -> `writeUpE14Lines(io, t2, 'range', ...)`, `cleanupTmpDirs`, `return 1` |
| U58 (2) | `expected [] to deeply equal [ Array(1) ]` | `layout-move-range.mjs`: `rangeChecks`, RC6 on every `move`/`declare` `to` (`guard` and `submodulePaths` passed in) |
| U50 (2) | `expected [ Array(1) ] to deeply equal [ …(2) ]` | RC5 `lstat` clause |
| U50 (3) | `expected [] to deeply equal [ …(3) ]` | RC5 parent clause (`destinationBlocked`) |
| U51 (4) | `expected [] to deeply equal [ …(3) ]` | RC1 first and final (`hasSymlinkInPath` on every op path; RC5 and RC6 skipped for it) |
| U54 (2) | `expected [] to deeply equal [ …(3) ]` | RC2 after RC1, not final |
| U54 (1) | `expected [] to deeply equal [ Array(1) ]` | `gitlinkFailures` scan (skips `isExcluded` and locale folder paths) |
| U53 (1) | `expected [] to deeply equal [ Array(1) ]` | `walkFailures`: `lstat` walk of `platform/`, regular untracked page + `isIgnoredPath` -> `ignored`; `platform` must be listed by `readdir` literally |
| U53 (5) | `expected [] to deeply equal [ Array(1) ]` | walk moved before the no-legacy gate; with no tracked legacy page only the discovery failures are returned and nothing is read |
| U53 (4) | `expected [] to deeply equal [ Array(1) ]` | `translationBriefFailures` (D125) `ignored` clause |
| U51 (5) | `expected [] to deeply equal [ Array(1) ]` (CW-E14 from the 128 of `check-ignore`) | D125 link clause first and final |
| U51 (3) | `expected [] to deeply equal [ Array(1) ]` | walk: link named `*.md` -> `symlink`, no git call |
| U51 (1) | `expected [] to deeply equal [ Array(1) ]` | D139 link half in the read loop: `symlink`, not read, not handed to the transform |
| U51 (2) | `expected [] to deeply equal [ Array(1) ]` | walk: a link that `stat` reports as a directory -> `symlink`; `ENOENT`, `ELOOP`, `ENOTDIR` mean neither |

**First-run greens, each with its mutation check (all reverted from backups in the scratchpad).**

- U64 (U50 half, zh-TW): green (table from wave 1). Mutation: zh-TW `UP-E14` -> `upE14('en', …)` -> red on the line.
- U50 (4): green. Mutation: `declare` ops skipped in the transform's `target-exists` loop -> red `expected [] to deeply equal [ Array(1) ]`. U50 (5): green. Mutation: `if (key === last) continue` removed -> red `expected [ …(2) ] to deeply equal [ Array(1) ]`. U124 half: mutation dropping `cleanupTmpDirs` -> red `expected [ 'create-wxl-upgrade-…' ] to deeply equal []` (U50 (1)).
- U59 (1), (2), (3), E6: green. Mutations: side `'base'` -> 8 cases red (U50 (1), (4), (5), U64, U59 (1)-(3), E6); drop the `orphan-brief` push -> U59 (2), E6 red; drop the `legacy-brief` push -> U59 (3) red; `briefSlug` raw -> E6 red.
- U58 (1), (3): green. Mutation: RC6 only on `declare` ops -> (1) and (3) red `expected [] to deeply equal [ …(3) ]` / `[ Array(1) ]`, (2) stays green.
- U51 (4b): green. Mutation: RC1 skips only RC6 -> (4) and (4b) both red with six lines (my RC5 parent clause counts the link as a non-directory, so (4) too reddens; the pin that RC5 is not evaluated holds, the plan's "(4) stays green" does not).
- U144 (4): green. Mutations: drop `isExcluded` from the gitlink scan -> red (UP-E14 `submodule` line); scan skipping only `platform/en/` -> U54 (2) red `expected [ …(4) ] to deeply equal [ …(3) ]`.
- U53 (2), (3): green. Mutation: the walk never pushes `ignored` -> (1), (2), (3) red.
- U144 (1), (2): green. Mutation: walk tests `endsWith('.md')` and does not skip excluded directories -> both red (an `ignored` line appears).
- U153 (a): green. Mutation: D125's `ignored` clause removed -> U53 (4) and U153 (a) red.
- U153 (b), (c), (d): green. Mutations: link clause not final -> (b), (c), (d) and U51 (5) red; link test only on `platform/<L>` -> (c) red `expected [] to deeply equal [ Array(1) ]`; D125 stops after the first -> (d) red `expected [ Array(1) ] to deeply equal [ …(3) ]`.
- U51 (6): green. Mutation: gate before the walk -> U51 (6) and U53 (5) red.
- U144 (3) (`platform/shared/x.md`): green, and the plan's mutation (walk link branch without the `isExcluded` skip) does NOT redden it: the directory skip keeps `platform/shared/` out of the walk, so the link is never met. I added a case beside it, **(3b) a link `platform/.x.md`** (a name that is excluded but whose directory is walked); that mutation makes (3b) red (`UP-E14 … (symlink): "platform/.x.md"`). The plan's case (3) is unchanged.
- U52: green. Mutation: remove the `ENOENT`/`ELOOP`/`ENOTDIR` handling around `stat` -> red `CW-E14: … ENOENT … stat '…/platform/x.png'`.

Deviations to note: (1) U51 (4)'s `realpath` recorder is a `fs` override `{ ...fsp, realpath }` (not `recordingFs`, which records writes); it is trivially empty until RC3 lands (wave 9). (2) U144 (3b) as above. (3) U144 (4)'s "index entry unchanged" is compared against `git ls-files -s` captured in `prepare`.

**Commands (from `create-wxl`).**

- `./node_modules/.bin/vitest run test/upgrade-move-stops.test.mjs`: 44 passed (8 existing + 36 new).
- `test/upgrade-links.test.mjs test/upgrade-submodule.test.mjs test/upgrade-ignored.test.mjs test/upgrade-aliases.test.mjs`: 23 passed, 1 skipped (U68 (b) exit 0 included).
- the other seven files (`upgrade-move-merge/mismatch/record/report/restore/when`, `layout-move`): 225 passed.
- `./node_modules/.bin/vitest run`: 45 files passed, 1 failed (the known `run-git.test.mjs` win32 case); 1056 passed, 1 failed, 1 skipped (1019 before the wave).
- `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/`: upgrade-aliases, upgrade-messages, upgrade-report (unchanged set).

Files changed: `create-wxl/src/layout-move-range.mjs`, `create-wxl/src/upgrade.mjs`, `create-wxl/src/merge-plan.mjs` and `create-wxl/src/layout-move.mjs` (exports only), `create-wxl/test/upgrade-move-stops.test.mjs`, `create-wxl/test/helpers/move-fixtures.mjs`, this ticket.

### 2026-12-11 (executor, stage 5, wave 8, fix round)

Four P0 findings, two causes; both judged right, reproduced red first. Not committed.

- **Cause 1: area roots.** The walk's link branch and `gitlinkFailures` (`create-wxl/src/layout-move-range.mjs`) tested `isExcluded(path)` without the trailing slash; the directory branch tests `isExcluded(`${path}/`)`. Cases added to `U144` in `test/upgrade-move-stops.test.mjs`: (5) a gitlink at `platform/public`, `platform/shared`, `platform/challenge/s1/src` (exit 0, no UP-E14, index entry still `160000`, R6 = U1); (6) a link to a directory at the same three roots (exit 0, `readlink` unchanged, R6 = U1). The s1/src cases use LB without `src/app.py` so the path is free. Red: (5) `UP-E14 ... (submodule): "platform/public"` (and `shared`, `s1/src`); (6) `UP-E14 ... (symlink): "platform/public"` (and `shared`, `s1/src`). Green after `isExcluded(`${path}/`)` in both places.
- **Cause 2: `platform` is a link.** `walkFailures` now `lstat`s `platform` and returns without descending when it is a link (RV2-16). Case (7): `platform` renamed to `docs-p`, replaced by a tracked link, committed; expects exit 0, no CW-E14/UP-E14, the one R6 count line `0 paths`, link unchanged. Red: `CW-E14 ... check-ignore -- ./platform/challenge/s1/index.md failed (exit code 128): ... beyond a symbolic link`. (My first expectation of no R6 line was wrong; the no-move report prints the 0-paths count line, as `upgrade-move-merge.test.mjs:25` does.)
- No existing test body edited. Commands, from `create-wxl/`: `./node_modules/.bin/vitest run test/upgrade-move-stops.test.mjs -t "U144"` (red 7 before, green after); `./node_modules/.bin/vitest run` -> 1063 passed, 1 failed (the known win32 `git.exe` case).

### 2026-12-11 (parent, decision on wave 9's plan needs_user: U154 (c) and NW; 依使用者授權核准)

- Question (wave 9's planner): the plan asks for NW "in each" case of U154, and the plan's NW convention needs
  `git status --porcelain=v1 --untracked-files=all` to be empty. In case (c) the fixture itself replaces a tracked page
  with a FIFO, so the porcelain cannot be empty: that state is why the expected stop is UP-E03.
- Decision, following the planner's recommendation, under the user's standing authorization (quoted above), listed to
  the user: in U154 (c) "nothing written" is asserted as the matrix cell means it ("nothing written in each",
  traceability's U154): the porcelain output equals its value before the run, `snapshotTree` of the range is equal
  before and after, HEAD and `range.json`'s bytes are unchanged, and no `create-wxl-upgrade-` entry is under the
  temporary root. It is a file-local check in `upgrade-move-stops.test.mjs` for this one case; `expectNW` is unchanged
  and every other case keeps the plan's NW. No spec text changes.

### 2026-12-11 (executor, stage 5, wave 9)

Wave 9 (RC3, U62 read errors, U154, U63, U148) done, red then green per row. Not committed. All new cases are in
`create-wxl/test/upgrade-move-stops.test.mjs`, added after the existing cases (imports, file-local helpers `rootedFs`,
`stubCheckIgnore`, `isCaseInsensitive`, `needCaseInsensitive`, `gitIn`, `LR`, and the `alias` sentence typed from
`traceability.md:1566` in `RANGE_SENTENCES`); no existing `it` body was edited, and `git diff f44a364 --name-only
--diff-filter=M -- create-wxl/test/` still names only upgrade-aliases, upgrade-messages, upgrade-report. Production:
`layout-move-range.mjs` (RC3, the walk's `alias`, `at()`), `merge-plan.mjs` (exports `hasNameAlias`,
`listFilesRecursive`), `upgrade.mjs` (new arguments, the UP-E11 catch around `planRangeMove`).

| Row | Result and red failure line |
|---|---|
| 0 | Baseline 87 passed, 1 skipped (stops, aliases, preconditions) before and after the helpers. |
| 1 U56 (1) | Red: `AssertionError: expected [] to deeply equal [ Array(1) ]`. Green with RC3's P-9 clause in `rangeChecks` (`planRangeMove` gains `realRangeRoot`). |
| 2 U56 (3) | First-run green: `hasNameAlias` walks to the deepest existing proper ancestor, so each `to` under `platform/en` is judged by `platform`'s realpath, and the declaration file (ancestor `platform/challenge/s1`, not modelled) gets no line. Mutation (RC3 skips paths that do not exist by `lstat`): `expected [] to deeply equal [ …(3) ]`, reverted. |
| 3 U56 (2) | First-run green: `hasNameAlias` compares NFC-normalised. Mutation (both `.normalize('NFC')` dropped): `expected 1 to be +0` (exit code), reverted. |
| 4 U61 (1) | First-run green after row 1 (`writeUpE14Lines` sorts). Mutations: path comparator dropped -> red; token term inverted (`b - a`) -> red; both reverted. |
| 5 U64 (U61 half) | First-run green (zh-TW table from wave 1). Mutation (zh-TW `UP-E14` -> `upE14('en', …)`): red, reverted. |
| 6 U61 (2) | First-run green (E1 landed in wave 8). The plan's mutation (drop `plan.failures` from the returned list) stays GREEN: `return failures.length > 0 ? { failures } : plan` hands back the plan, which carries the failures; and `ops: plan.ops ?? []` stays green too, since with no ops no range check yields a line. The mutation that does redden: drop `plan.failures` and return `{ legacy: false, ops: [], mismatches: [] }` when `failures` is empty -> `expected [] to deeply equal [ …(2) ]`, reverted. E1 is structural here. |
| 7 U55 (2) | Runs on this machine (darwin, APFS case-insensitive). First-run green after row 1. Mutation (existing-path-only, as row 2): `expected [] to deeply equal [ …(3) ]`, reverted. |
| 8 U55 (1) | Red twice. (a) `expected [ Array(1) ] to deeply equal [ …(3) ]` (the `from`'s P-9 only); green after the walk change (an untracked regular page that `isIgnoredPath` answers false for is `alias`, still one call). (b) `expected [ …(2) ] to deeply equal [ …(3) ]` (the `platform/en/Guide/a.md` line missing); green after RC3's P-4 clause (`foldedGroups` of tracked, B′, T, every `to`; listing only when ops exist; `planRangeMove` gains `baseDir`, `targetDir`). Mutation after green (tracked left out of the set): stays green, as the plan says; that gap is U57's. |
| 9 U57 | The plan case is skipped here: `↓ … needs a case-sensitive file system: two names differing only in case` (runs on CI's ubuntu legs; its red cannot be observed here). The companion '(local model) both names in the index over one file …' runs here and is green on first run (git status clean for that fixture, asserted in `prepare`). Mutation tracked left out of the set: `expected [ …(3) ] to deeply equal [ …(4) ]` (`platform/guide.md` loses its line). Mutation every `to` left out: `expected [ …(2) ] to deeply equal [ …(4) ]`. Both reverted. The plan case's own mutations are untested here (CI only). |
| 10 U62 (lstat) | Red: `expected 'CW-E14: an unexpected error happened: "EACCES: permission denied".' to be 'UP-E11: planning the merge failed at …'`. Green with `at(path, fn)` on the walk's `lstat` and the `try/catch` around `planRangeMove` in `upgrade.mjs` (PlanningError -> UP-E11, cleanup, 1; anything else rethrown). |
| 11 U62 (readFile) | Same red line. Green with `at()` on the read loop's `lstat` and `readFile`. Refactor after green: `at()` around the remaining fs calls of 8a (walk `readdir`/`lstat` of `platform`, `stat` of a link, D125's `hasSymlinkInPath` and `existsByLstat`, RC1's `hasSymlinkInPath`, RC5's `destinationBlocked`), which the Codes sentence requires. No row pins them; unpinned: those calls, and `listFilesRecursive` of B′ and T in RC3's set (a read error there is a raw error, CW-E14, not UP-E11). |
| 12 U154 (b) | Red: `expected false to be true` (first line was `CW-E14 … "not a regular file: platform/guide/a.md"`); the assertion was then changed to compare the first line's head, same condition. Green with `throw new PlanningError(path, 'not a regular file')`. |
| 13 U154 (d) | First-run green (the throw precedes `planLayoutMove`). Mutation (record the page, continue, throw after the transform's failures): red, reverted. |
| 14 U154 (a) | First-run green (D139's link half, wave 8). Mutation (remove the read loop's `isSymbolicLink` branch): red, reverted. |
| 15 U154 (c) | First-run green (0006 step 4). Asserts the parent's decision (porcelain equal to its pre-run value and not empty, tree snapshot, HEAD, `range.json`, no `create-wxl-upgrade-` entry; `expectNW` not used) and no readFile of the page. Mutation (`if (false)` for step 4's `changes` return): `Received: "UP-E11: planning the merge failed at "platform/guide/a.md": "not a regular file""`, reverted. |
| 16 U63 (a)–(f) | All six first-run green (the three call sites let `isIgnoredPath`'s error reach `runUpgrade`'s catch). Mutations, `.catch(() => true)` per site, each reverted: walk site -> (d), (e) red; D125 site -> (f) red; RC6 site -> (a), (b), (c) red. |
| 17 U148 | First-run green (7b returns before step 8). Mutation (remove 7b's `return 1`): red, reverted. |
| 18 regression | No new case. E4 pin: RC3 run on linked paths too -> U51 (4) and (4b) red `expected [ …(6) ] to deeply equal [ …(3) ]`, reverted. U51, U153, U54, U68 (b), `clean check` all unchanged and green. |

Commands, from `create-wxl/`: `./node_modules/.bin/vitest run test/upgrade-move-stops.test.mjs` -> 73 passed, 1 skipped
(was 51; 22 new passing, U57's plan case skipped); `… test/upgrade-aliases.test.mjs test/upgrade-preconditions.test.mjs`
-> 36 passed, 1 skipped (87 + 1 skipped for the three files with the stops file's old cases, as baseline);
`./node_modules/.bin/vitest run` -> 1085 passed, 1 failed (the known win32 `git.exe` case), 2 skipped. Surface: create-wxl's
vitest suite with real git on a case-insensitive APFS; the letter-case and fold-collision rows' CI-only half (U57's plan
case) was not run here. Disk before the full suite: 41 GiB free.

### 2026-12-11 (executor, stage 5, wave 10)

Rows done: baseline, U120, U121, U122, wave end. Only `create-wxl/test/upgrade-move-restore.test.mjs` changed (import lines
added, three `describe` blocks and file-local helpers appended; the two U123 `it` bodies are untouched). `git diff --stat --
create-wxl/src` is empty; `git diff f44a364 --name-only --diff-filter=M -- create-wxl/test/` is still upgrade-aliases,
upgrade-messages, upgrade-report; `--diff-filter=DRT` is empty.

- Baseline at cdf9623: `vitest run test/upgrade-move-restore.test.mjs test/upgrade-restore.test.mjs test/upgrade-signals.test.mjs
  test/upgrade-failures.test.mjs` -> 4 files, 19 passed (move-restore held U123 (1), (2)).
- Red/green: no row had a production change, so no red failure line exists (the plan expected first-run green for all three).
  Each first run was green; U121's first run was red once for a test-side reason only (below), not for a production reason.
- U120 first-run green. Why: step 9 stages nothing (D93); every `from` is tracked so `checkout -- .` restores it; every
  destination, `challenge.yaml` and `assets/new-file.txt` is untracked and not ignored, so `clean -fd` removes it with `platform/en`.
  Mutations (each reverted, `git diff --stat -- create-wxl/src` empty): P1 `RESTORE_COMMANDS` without `clean -fd` -> red at
  `expected ... to contain 'R5: to undo the whole upgrade ...'` (R5 prints the same list, so the literal fails before the
  porcelain assertion); to pin the porcelain/gonePaths assertions, a test-side variant that runs only `git checkout -- .` ->
  red at `expected '?? assets/new-file.txt\n?? platform/c…' to be ''`. P3 a temporary `git add -A` after `applyMerge` succeeds ->
  red at `expected 'M  README.md\nA  assets/new-file.txt\…' to be ''`. Sanity: the `runRestoreCommands` call commented out ->
  red at `expected ' M README.md\n M m12-clean.txt\n M m1…' to be ''`.
- U121 first-run green apart from one test-side correction: the plan's list of recorded writes ("three unlinks, then exactly one
  rename") omitted the first destination's own temporary-file steps, so my first expectation was red at `expected [...] to deeply
  equal [ 'unlink', ... (3) ]` (received `mkdir`, `writeFile`, `unlink` of the temp file besides). The plan's intent (froms
  unlinked first; exactly one destination started, whose rename is the one that fails) is kept: the test now asserts the exact
  method sequence `unlink x3, mkdir, writeFile (temp), rename (-> challenge.yaml), unlink (temp)` with paths. Why green: 0006 step
  9 order and wave 4's `declare` op sorting first. Mutations: M-a deletes loop after the writes -> red at the method sequence;
  M-b writes sorted in reverse -> red at the method sequence (`'unlink','unlink','unlink', …(20)`); M-c write-loop catch
  rethrows -> red at `expected false to be true` (the `UP-E09` start-of-line check); M-d temp-file unlink removed from that
  catch -> red at the method sequence (last `unlink` missing).
- U122 first-run green. Why: `guard.isRaised()` after each delete in `applyMerge`, and `upgrade.mjs` mapping a signal result to
  `UP-E09` and 130. Mutations: M-e the `isRaised` line in the deletes loop removed -> red at the recorded-calls assertion
  (`[ [ 'unlink', …(1) ], …(5) ]` against the three unlinks); M-f `return 1` for a signal result -> red at `expected 1 to be 130`;
  M-g signal result reported with `{ path, detail }` -> red at the stderr literal (received `UP-E09: applying the plan failed at
  "undefined": ...`).
- Wave end: `vitest run test/upgrade-move-restore.test.mjs` -> 5 passed; `... test/upgrade-restore.test.mjs
  test/upgrade-signals.test.mjs test/upgrade-failures.test.mjs` -> 17 passed (same as baseline); whole `./node_modules/.bin/vitest
  run` -> 1088 passed, 1 failed (the known win32 `git.exe` case), 2 skipped. Surface: create-wxl vitest with real git on APFS, no
  browser. Root suite is the parent's step. Disk before: 40 GiB free.

### 2026-12-11 (executor, stage 5, wave 11)

Wave 11: docs and comments (U135, U137, contract reading row). Baseline re-measured at d13f061 before any edit: glossary +
sentence-map 344 passed; `prose-audit` on README.md `0 blocking, 8 advisory`, PASS; `grep -c '從舊版面的上游版本升級' GLOSSARY.md` 0;
README upgrade sections held no `R6`/`UP-A16`/`PL-E08`. Surface: scratch scripts (outside the repo, scratchpad), vitest, prose
audit; no browser, and no vitest case added (the plan's seam is a stage 6 grep/reading).

- U135 case 1 (GLOSSARY 設定紀錄), red: scratch `glossary-check.py` printed `FAIL rec(1) sentence`, `FAIL rec(2) literal`,
  `FAIL rec(3) old gone` ((4) passed, as it should). Change: GLOSSARY.md one sentence replaced by the plan's text. Green: all
  PASS. Mutation (drop 「而搬家」): `FAIL rec(1)`, `FAIL rec(2)`; restored.
- U135 case 2 (GLOSSARY 搬家), red: `FAIL move sentence`. Change: one sentence appended to the definition line. Green: all PASS;
  glossary + sentence-map 344 passed (count unchanged).
- U137 English and Traditional Chinese (README.en.md, README.md), red: scratch `readme-check.py` nine-item checklist per
  language, 18 of 18 `FAIL` (all items absent). Change: one paragraph and five bullets in each upgrade section, same position,
  sentence for sentence. Green: 18 of 18 PASS; `grep '^#\+ '` of both READMEs identical before and after (30 headings each);
  pointer literals "Moving to the locale folders" / 「搬到語系資料夾」 match the existing headings; prose audit README.md
  `0 blocking, 8 advisory` (same as baseline), PASS; glossary + sentence-map 344 passed.
- Contract reading row: five comments edited (comment lines only, `git diff -- create-wxl/src` has no non-comment `+`/`-` line):
  planMerge JSDoc (D94, B'/o'), M5 comment (D102), merge-apply header (D105 move/declare/strip paths), buildRangeJson
  (`appendPrimaryLocale`), messages.mjs UP-A1-UP-A16 / UP-A16 key in R3. (f) `upgrade.mjs` step 7 comment already at its Now
  column, left. No test red for a comment (plan: reading row).
- Wave end: create-wxl `vitest run` -> 1088 passed, 1 failed (the known win32 `git.exe` case), 2 skipped, as wave 10. Diffs against
  f44a364: `--diff-filter=M -- create-wxl/test/` = upgrade-aliases, upgrade-messages, upgrade-report; `--diff-filter=DRT` empty;
  `--diff-filter=A` = the seven upgrade-move-*.test.mjs, helpers/move-fixtures.mjs and the two selected-excerpts fixtures. This
  wave touched no file under create-wxl/test/. Files changed: GLOSSARY.md, README.md, README.en.md, create-wxl/src/{merge-plan,
  merge-apply,messages}.mjs, this ticket. Nothing committed.

### 2026-12-11 (executor, stage 5, wave 11, fix round)

Two P0 findings on U137 (README contradicts D104/R16 and D106); both judged right, documentation-only, no test added (the row's check is
the nine-item reading checklist, which cannot see a contradiction).
- Finding 1 (UP-A16 only when introduced, D104/R16, U43, B4): README.en.md upgrade paragraph now says "newly differs" and that a
  difference already in the upstream version the range started from "is dropped without a line"; README.md says the same
  (「這次才和英文說明頁不同時」「起點的上游版本就已經不同的，不列這一行」).
- Finding 2 (D106, U72/U74/U76/U80): both READMEs now say the move itself (the old path) is not counted as updated, added or deleted,
  and a page at the new path that upstream also changed or deleted is counted as usual.
- Red: `grep -c "they are not counted as updated\|它們不算進" README.en.md README.md` was 1 and 1 before the edit; Green: 0 and 0 now.
  `readme-check.py` 18 of 18 PASS (unchanged); `grep -c '^#\+ '` 30 and 30; `python3 scripts/prose-audit/run.py README.md README.en.md`
  PASS, 0 blocking. Files: README.md, README.en.md, this ticket. Nothing committed.

### 2026-12-11 (suite step, stage 5 full checks)

Head `0ef1e72`, worktree `.claude/worktrees/t0081`, darwin (APFS, case-insensitive). Surface: create-wxl's vitest with real git, the root vitest, a
`WXL_SMOKE_PAGES=1` build with the site-smoke Playwright run (Chromium), the prose audit and the project verifier; no Browser panel session.
Each command ran once, in this order. `git status --porcelain` was empty before the first command and is empty after the last one (before this entry).

| # | Command (from the worktree root unless noted) | Exit | Result |
|---|---|---|---|
| 1 | `df -h /System/Volumes/Data` | 0 | 40 GiB available (228 GiB, 80% used); no disk-full result in any later step |
| 2 | `cd create-wxl && ./node_modules/.bin/vitest run` | 1 (not captured: the output went through `tail`; vitest exits 1 on a failed test) | 46 files: 45 passed, 1 failed; 1091 tests: 1088 passed, 1 failed, 2 skipped. The one failure is the known environment failure `test/run-git.test.mjs` "on win32, finds git.exe through a case-insensitive Path variable" (`result.code` is `null`), also on `main`; the file is not in this branch's diff |
| 3 | `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run` | 0 | 155 files passed (155); 7505 tests passed (7505). Same counts as T-0080's close. The log ends with a `connect ECONNREFUSED 127.0.0.1:3000` stack from a child process and a wasm-mutation notice; neither failed a test |
| 4 | `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build` | 0 | build complete (the `eval` warning of `php-wasm` is the existing one) |
| 5 | `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test:smoke` | 0 | 122 passed, no failure, no flake, no rerun |
| 6 | `python3 scripts/prose-audit/run.py README.md README.en.md` | 0 | `1 files scanned`; README.md `0 blocking, 8 advisory` (the same 8 advisories as wave 11's baseline); verdict PASS. The script did not scan `README.en.md` (it audits the Traditional Chinese files only) |
| 6b | `python3 scripts/prose-audit/run.py GLOSSARY.md` (the branch's other changed page; `git diff --name-only f44a364..HEAD` names GLOSSARY.md, README.md, README.en.md and no `platform/` page) | 0 | `No markdown files to audit; skipping.` |
| 7 | `python3 scripts/verify-project.py` | 0 | PASS: shared instructions, 42 skills across Claude/Codex trees, invocation policies, helper assets and native role configs (static checks only) |

The known failure was the only failure. No test failed in a file this branch did not change except that one, so no single-file rerun was needed.

#### Coverage report (hard rule 2, at the close of this ticket's stage 5)

Commands: the six steps above (measured at the close of stage 5), and per file, re-measured on 2026-12-11 after the stage 6 fix
rounds, from `create-wxl/`: `for f in upgrade-aliases upgrade-messages upgrade-move-merge upgrade-move-mismatch upgrade-move-record
upgrade-move-report upgrade-move-restore upgrade-move-stops upgrade-move-when upgrade-report upgrade-signals; do
./node_modules/.bin/vitest run --reporter=verbose test/$f.test.mjs; done` (one run each, in the same session). The eleven file totals
add up to 268 tests (11+17+25+10+15+40+5+79+31+27+8), of which 266 passed and 2 skipped (the stops file's U57 plan case and the
aliases file's U68 (c)); on darwin the other skips below do not apply. The 837 of step 2's 1091 that lie in other files were measured
at stage 5 and are not re-measured here. Row ids follow "Test plan (stage 5)". Seam labels are the plan's: 0010-S44 for the run rows (U48 is S44 for its run and S46 for its unit), 0010-S46 for report units, 0010-S47 for `UP_ARGS`.
Per-file counts: `upgrade-aliases` 11 (10 passed, 1 skipped), `upgrade-messages` 17, `upgrade-move-merge` 25, `upgrade-move-mismatch` 10,
`upgrade-move-record` 15, `upgrade-move-report` 40, `upgrade-move-restore` 5, `upgrade-move-stops` 79 (78 passed, 1 skipped),
`upgrade-move-when` 31, `upgrade-report` 27, `upgrade-signals` 8.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0010-S44 when the move happens (U1-U10, U13, U151; U90/U92 fix-round cases, U100, U104, U110, U111) | `create-wxl/test/upgrade-move-when.test.mjs`, 31 tests in the file (includes the "fixtures guard (no row)" case) | not measured (no coverage provider installed) | AC-44, AC-49, AC-50, AC-51, AC-52 (U124 via U10) | VM10 and the hook clause are cited, not run here: Y31 at `tests/challenge-validate.test.ts:680` (the comment naming Y31; its `describe('Y31'` is at :681) and S76 (b) at `tests/pre-commit-sh.test.ts:1914`, both at f44a364, unchanged on this branch (open item 4). U5 and U6 passed before the implementation by design: they pin D92's order (step 6 ends the run before any move) and fail only if the move runs before step 6. Skipped on win32 (ran here on darwin): the 8a (fix round) tracked dangling link case (`upgrade-move-when.test.mjs:377`). Cases with no plan row: '8a (fix round): a range with no legacy page reads no page' and 'U90 case 5 / U92 (fix round)' |
| 0010-S44 modes, plan, merge and apply (U32, U70-U85, U102, U149, U83) | `upgrade-move-merge.test.mjs`, 25 | not measured | AC-48, AC-50, AC-52 | the file's U32 cases are skipped on win32 and as root (they ran here as non-root on darwin). Case with no plan row: 'M6 at a stripped brief' (addition, D94) |
| 0010-S44 `range.json` (U90-U94, U140, U143) | `upgrade-move-record.test.mjs`, 15 | not measured | AC-49, AC-52 | VM10 and the hook clause are cited, not run here: Y31 at `tests/challenge-validate.test.ts:680` (the comment naming Y31; its `describe('Y31'` is at :681) and S76 (b) at `tests/pre-commit-sh.test.ts:1914`, both at f44a364, unchanged on this branch (open item 4) |
| 0010-S44 restore and signals (U120-U123 (U123 (1), (2) here); U124 spread over when (U10) and stops (U60, U50 case 1)) | `upgrade-move-restore.test.mjs`, 5 | not measured | AC-52 | none |
| 0010-S44 mismatches (U40-U46, U48 run, U49) | `upgrade-move-mismatch.test.mjs`, 10 | not measured | AC-46, AC-50 | none |
| 0010-S44 range checks and stops (U50-U63, U60 cases 1-5 and fix-round cases, U144, U148, U153, U154, U64 halves; E1, E3, E4) | `upgrade-move-stops.test.mjs`, 79 (78 passed, 1 skipped); stage 6 fix round "behaviour" added U154 (b) zh-TW, U154 (e) (D139's parent clause: `lstat` of `platform/guide` reports a link), U50 (6), U56 (2b), U62 (3) (the 74 of stage 5 plus these five), see Comments | not measured | AC-47, AC-50 | skipped on this machine: U57 "fold collision of two legacy pages" plan case (`LR plus tracked platform/Guide.md and platform/guide.md`, reason "needs a case-sensitive file system: two names differing only in case"); it runs on CI's ubuntu legs, its red was never observed here. U55 ran here (APFS is case-insensitive) and skips on case-sensitive legs. U56 (2b) (:987) is skipped off darwin and also when `core.precomposeunicode` is off (it ran here on darwin). Skipped on win32 (they ran here on darwin; `skipIf` lines of the file at this commit): U50 (6) :333, U59's (E6) ESC case :409, the U51 describe :494, U144 (3) :700, (3b) :704, the `.each` :763 and (7) :793, U153's 'links (non-Windows)' :890, U52 :929 and U154 (c) :1284. The call sites wave 9 lists as unpinned by any row: the `at()` wrapping of the walk's `readdir`/`lstat` of `platform`, `stat` of a link, D125's `hasSymlinkInPath` and `existsByLstat`, RC1's `hasSymlinkInPath`, and RC5's `destinationBlocked`. Covered since stage 6: B-07 wrapped the `listFilesRecursive` listings of B' and T in RC3's set with `at()`, and U62 (3) pins UP-E11 for them |
| 0010-S44 / 0010-S45 aliases (U68, existing; the file gained the contract edits only) | `upgrade-aliases.test.mjs`, 11 (10 passed, 1 skipped) | not measured | none (Overridden contracts, U69 fixture row) | skipped: U68 (c) "(c, Windows only) a real 8.3 short name GITIGN~1 for .gitignore" (reason "Windows only: a real 8.3 short name"); the Windows legs of CI's `fork-init-cross-os` run it |
| 0010-S46 report (U48 unit, U101, U103, U104 unit, U105 equality cases, U107, U138) | `upgrade-move-report.test.mjs`, 40 | not measured | AC-50 | none |
| 0010-S46 contract (U108) | `upgrade-report.test.mjs`, 27 (existing cases; only the "24 codes" list and its title edited) | not measured | AC-50 | none |
| 0010-S47 messages (U106 `UP_ARGS`) | `upgrade-messages.test.mjs`, 17 (existing cases; `UP_ARGS` gained `UP-E14`, `UP-A16`; the count includes the case the stage 6 fix round added) | not measured | AC-50 | none |
| 0010-S44 signals (U28 existing; stage 6 fix round added "SIGINT during step 7b's move of the base (T-0081)", G1-11) | `upgrade-signals.test.mjs`, 8 | not measured | AC-52 | none |
| Existing `upgrade-*.test.mjs` cases unchanged (contract row 1) | the other create-wxl files, green in step 2 (1088 passed) | not measured | AC-44-AC-52 | the one known environment failure in `run-git.test.mjs`, not touched by this branch |
| Nothing outside create-wxl regresses (contract row 3) | root `pnpm test --run`, 155 files, 7505 passed | not measured | none (contract row) | none |
| U135 GLOSSARY 設定紀錄 and 搬家; U137 the READMEs' upgrade section; contract reading row | no unit (wave 11 scratch checks; `tests/unit/site/glossary.test.ts` and its sentence map green inside step 3); prose audit PASS | not measured | AC-54 | stage 6 grep and reading; `README.en.md` is not scanned by the prose audit |
| V-U1-V-U5 and the V-B rerun | no unit | not measured | AC-60, AC-55 (V-B rerun) | stage 8 |
| B88 (OQ-024 closed), B89 (release-note input) | no unit | not measured | AC-10 | close-out, after stage 8 |

Corrected in stage 6 (2026-12-11) per the parent's close-of-stage-5 entry.

### 2026-12-11 (parent, close of stage 5)

- Waves 0–11 are implemented and committed (`5efa624` … `0ef1e72`), each through the orchestrator: an increment plan,
  red → green by the executor, two independent Opus 5.5 checkers on a frozen rubric, at most one fix round, the
  create-wxl suite, then the commit. No wave carried a P0 or P1 forward: waves 2, 3, 4, 8 and 11 had 4, 1, 2, 5 and 2
  after the first check and none after their fix round; the others had none. 78 P2 were left for stage 6. Two planner
  questions were decided by the parent under the standing authorization and are recorded above (E6; U154 (c)).
- Full checks on `0ef1e72` (the suite step's entry above): create-wxl 1088 passed, 2 skipped, 1 failed (the known
  `run-git` case that also fails on `main` on this machine); root `pnpm test --run` 155 files, 7505 passed; a UTC smoke
  build and `pnpm test:smoke` 122 passed; prose-audit and `verify-project.py` pass.
- An independent Opus 5.5 reviewer read every acceptance criterion against the tests. Checked on its evidence: the nine
  unit and run criteria (U1–U10/U13/U151; U32; U40–U46/U48/U49; U50–U63/U144/U148/U153/U154; U70–U85/U149;
  U90–U94/U140/U143; U64/U100–U108/U138; U110/U111; U120–U124). Left open: U135 and U137 and the contract row's
  comment half (stage 6 reading), V-U1–V-U5 (stage 8), B88 and B89 (close-out). Status set to `review`.
- Not observed on this machine: U57's plan case needs a case-sensitive file system and first runs on CI's ubuntu legs
  when the branch is pushed; only its local-model companion ran here. U32 skips on win32 and as root by design.
- The reviewer's corrections to the coverage table above, to be applied in the stage 6 fix round (the counts
  themselves add up: 254 = 252 passed + 2 skipped over the ten upgrade files):
  - The counts check out. My verbose rerun of the ten files gives aliases 10+1 skipped, messages 16, move-merge 25, move-mismatch 10, move-record 15, move-report 40, move-restore 5, move-stops 73+1 skipped, move-when 31, report 27: 254 tests = 252 passed + 2 skipped, matching the table. 1091 − 254 = 837 for the other 36 files (836 passed + 1 known failure), also consistent.
  - The when row (upgrade-move-when, 31) lists U123 and U60 cases 1-5, but neither is in that file. U60 (1)–(5) and its fix-round cases are in upgrade-move-stops.test.mjs, and U123 (1)/(2) is in upgrade-move-restore.test.mjs.
  - The restore row says 'U120-U122' with 5 tests and that U123 and U124 'sit in upgrade-move-when and upgrade-move-stops'. In fact 2 of the restore file's 5 tests are U123 (1) and (2). U124 is spread over when (U10) and stops (U60, U50 case 1) through expectNW.
  - AC column of the when row: AC-44, AC-47, AC-49, AC-51. Traceability maps U100 to AC-50 and U123/U124 to AC-52, so AC-50 and AC-52 are missing; U60 is AC-47.
  - AC column of the merge row: AC-48 only. Traceability maps U102 to AC-50 and U82 to AC-52 as well, so AC-50 and AC-52 are missing.
  - AC column of the record row: AC-49 only. Traceability maps U94 to AC-52 as well, so AC-52 is missing.
  - The U135/U137 row says 'AC-54, AC-10'. Traceability maps U135 and U137 to AC-54 only; AC-10 is B84–B90.
  - The B88/B89 row says 'AC-54, AC-10'. Traceability's AC-10 is B84–B90 and AC-54 is U135, U137 only, so AC-54 is wrong there. The suite step had already flagged this as unverified.
  - The root-suite row cites AC-23. In this spec AC-23 is the WXL_SMOKE_PAGES smoke-fixture criterion (area L: L34–L39, L47). The plan's root-suite contract row names no AC.
  - The 'V-U1-V-U5 and the V-B rerun' row cites only AC-60. Traceability maps V-B1–V-B6 to AC-55, so AC-55 is missing for the V-B rerun.
  - The aliases row cites AC-47. U68 and U69 are 0006 rows; this file's 0010 role is the Overridden-contracts U69 fixture row, which has no AC in 0010's traceability.
  - The messages row says '(U105 tables, U106 UP_ARGS)'. The U105 equality cases live in upgrade-move-report.test.mjs; upgrade-messages only gained the UP_ARGS entries (U106).
  - The table relabels the mismatch and stops rows as 0010-S45, and the report as S46/S47. The plan labels those run rows 0010-S44 (U48 S44/S46). The table states this re-split, but it no longer matches the plan's seam column.
  - Every plan seam is present: S44/S45/S46/S47 run and unit rows, existing tests, root suite, the stage 6 contract reading (folded into the U135/U137 row), stage 8 and close-out.
  - Skipped rows: U57's plan case (case-sensitive FS) and U68 (c) (Windows 8.3) are named correctly. The U32 win32/root skip is noted. Other platform-conditional skips are not named, for example the symbolic-link cases of U51, U153 and U144 on win32, and U55 on case-sensitive CI legs. They ran here, but on other platforms they skip.
  - The plan has no rows for three cases that the table counts in the file totals without naming: 'M6 at a stripped brief (addition, D94)' in merge, '8a (fix round): a range with no legacy page reads no page' in when, and 'U90 case 5 / U92 (fix round)' (four cases) in when, while the record row claims U90–U94 only in upgrade-move-record.

### 2026-12-11 (executor, stage 6 fix round, behaviour)

Items G1-01, G1-02, G1-03, G1-04, G1-05, G1-06, G1-07, G1-11, G1-12, G1-13, A-5, D-6, D-7, D-8, D-11, B-01, B-03, B-04, B-06, B-07, C-3, C1. Not committed. Commands run from `create-wxl/` with `./node_modules/.bin/vitest run <file>`.

Red then green (each red line recorded before the change):

| Item | Test | Red line at HEAD | Green |
|---|---|---|---|
| G1-01 | `upgrade-move-stops.test.mjs` U154 (b) en, tightened to the full line; U154 (b) zh-TW (new); `upgrade-messages.test.mjs` "UP-E11 with reason not-regular-file ..." (new, both languages) | zh-TW: `Received: "UP-E11：規劃合併時在 "platform/guide/a.md" 失敗："not a regular file""`; en: `... failed at "platform/guide/a.md": "not a regular file"` | `PlanningError(path, detail, reason)`, `err.reason` passed in the 8a and 8b catches, both UP-E11 entries render `not-regular-file` first |
| C1, B-03, G1-13 | U154 (e), wrapped `lstat` of `<root>/platform/guide` reports a link, `readFile` recorded | `AssertionError: expected [ …(12) ] to not include '/private/var/folders/…'` (the page was read before RC1) | `hasSymlinkInPath` before the page's `lstat`, no read |
| B-01 | U50 (6), tracked link `platform/challenge/s1/challenge.yaml` to `docs-x/s1.yaml` (skipped on win32: committing a link needs a privilege there) | mutation check (the new `slug !== undefined &&` clause disabled by `false &&`): test red, `- Expected + Received`, reverted; the file's own diff shows the clause back | declaration file left out of `files` when linked or gitlinked beside a tracked legacy English brief |
| B-04 | U56 (2b), NFD page committed, skipped unless darwin and the index holds the NFC name | `expect(result.exitCode).toBe(0)`: `Expected 0, Received 1` (one `alias` line naming the NFD path) | `trackedByNfc` map plus the `dev`/`ino` test in `walkFailures` |
| B-07 | U62 (3), `readdir` of B' with `withFileTypes` rejects EACCES after `step-8` | `Received: "CW-E14: an unexpected error happened: "EACCES: permission denied"."` | `at(baseDir, ...)` and `at(targetDir, ...)` around both listings |
| G1-11 | `upgrade-signals.test.mjs` "SIGINT during step 7b's move of the base (T-0081)" | `AssertionError: expected [ …(12) ] to deeply equal []` (12 unlink, mkdir and writeFile calls after the signal) | `guard.throwIfRaised()` before each unlink and each mkdir/writeFile pair in 7b |

Comment-only, no test: G1-02 (`grep -n 'UP-E01-E14, UP-I01, UP-A1-A16' create-wxl/src/messages.mjs` finds line 7), G1-03 and A-5 (`upgrade-report.mjs` header and `buildR4Lines` JSDoc, order checked against `buildR4Lines`), G1-04, D-7, G1-07 and C-3 (`merge-apply.mjs`), G1-05, G1-12 and B-06 (`layout-move-range.mjs`), G1-06, A-5 (3) and D-6 (`upgrade.mjs`), D-8 (`git diff f44a364 -- create-wxl/src/merge-plan.mjs` shows no `ls-files` comment line any more; the `readIndex` JSDoc stays), D-11 (`messages.mjs`).

Records: traceability.md, the paragraph under the transform's signature and the revision 2.9 note now say that every other tracked path under `platform/` is listed by path only and name the linked or gitlinked declaration-file exception (B-01); the coverage report's U154 row names case (e) as D139's parent clause.

Deviations from the instructions (not new decisions):

- G1-13 says to assert exactly `[E14('symlink', PAGE)]` for U154 (e). The walk also reports the linked folder, so the test asserts `[E14('symlink', 'platform/guide'), E14('symlink', PAGE)]`, the order B-03 names (UTF-16 path order); C1 asks for the lines derived from the fixture. Only `platform/guide/a.md` is tracked under that folder in LR.
- B-01's optional gitlink test was not added; its code path (`submodulePaths.has(path)`) has no test of its own.

Whole `create-wxl` suite after the batch: `./node_modules/.bin/vitest run` -> 1 failed, 1095 passed, 2 skipped (1098); the one failure is the known environment failure `run-git.test.mjs` "on win32, finds git.exe through a case-insensitive Path variable". `upgrade-move-stops.test.mjs` alone: 78 passed, 1 skipped (79). `prose-audit` not run: no README or `platform/` page changed.

### 2026-12-11 (executor, stage 6 fix round, tests)

Test-only batch; no `src/` change remains (each mutation was reverted and the file compared byte for byte with its backup).

- G2-01: `test/upgrade-move-when.test.mjs`, the 8a "tracked dangling link" case, is now `it.skipIf(process.platform === 'win32')` with `// Needs a symbolic link: skipped on Windows.` above it. Proof: `cd create-wxl && ./node_modules/.bin/vitest run test/upgrade-move-when.test.mjs` -> 31 passed (0 skipped on darwin). Mutation: `src/layout-move-range.mjs` line 20 set to `const trackedLegacy = true` -> `1 failed | 30 passed (31)`, the 8a case red; reverted. Docs batch: add this case to the coverage table's list of platform-conditional skips (G3).
- G2-02: reason comments added above 8 skipIf lines in `test/upgrade-move-stops.test.mjs` (U51, (3), (3b), (6) `.each`, (7), 'links (non-Windows)', U52 with `// Needs a symbolic link: skipped on Windows.`; U154 (c) with `// mkfifo is POSIX-only: skipped on Windows.`). No condition or title changed; `git diff -U0` shows only added comment lines for these. The line numbers in the instruction were 11 lower than the file's (the earlier batches moved them); the matching lines were found by their `skipIf`. E6 and U32 untouched.
- G2-04: `test/upgrade-move-report.test.mjs` U48 uses literal `A16` and a literal `R3: UP-A12: ...` line, typed from the U-§4 text. Mutation: one word of en `UP-A16` in `src/messages.mjs` -> `2 failed | 38 passed (40)` (U105 'UP-A16, en and zh-TW' and U48 'sorted by path, then key'); one word of en `UP-A12` -> `1 failed | 39 passed (40)` ('UP-A12 stays last'). Both reverted.
- G2-06: `test/upgrade-move-merge.test.mjs` U32 (2) now takes `before` and asserts HEAD unchanged and an empty `diff --cached --name-only`. Mutation: `git add platform/en/guide/a.md` at the top of the callback -> U32 (2) red with `expected 'platform/en/guide/a.md\n' to be ''`; reverted.

Proof after the batch: `./node_modules/.bin/vitest run test/upgrade-move-when.test.mjs test/upgrade-move-merge.test.mjs test/upgrade-move-stops.test.mjs test/upgrade-move-report.test.mjs` -> 4 files passed, 174 passed | 1 skipped (175). `prose-audit` not run: no README or `platform/` page changed.

### 2026-12-11 (executor, stage 6 fix round, docs)

Items G2-03, G2-13, G3-01, G3-02, G3-03, G3-05, G3-10, G3-12, G3-13, G3-14, G3-15, G3-16, G3-17, G3-18, G3-21, G3-23, D-1, D-2, D-4, B-12; G3-22 is the parent's entry below. Not committed. No `src/` or test file touched, so no red line and no mutation check apply.

- G2-03: the stage 6 note is appended to the Conventions bullet ("Every expected stderr and stdout line is a literal"). Proof: `grep -n "en\['" create-wxl/test/upgrade-move-merge.test.mjs` finds lines 544-551 in the working tree (542-549 at HEAD `128bfaf`; the tests batch added two lines above them): `UP-A2`, `UP-A1`, `UP-A5`, `UP-A3`, `UP-A4`, `UP-A6` and `UP-A12`, which are U85's replay of U17. The other `en['...']` hits are in `upgrade-move-report.test.mjs` (lines 22, 81, 112, 118, 121, 128, 137) and call the message function as the function under test, so none is an expected value. Deviation recorded, as G2-03 asks: U85 builds six 0006 R3 lines and the UP-A12 line from `en` and `jsonValue`.
- G2-13: GLOSSARY.md gained, directly after **legacy layout（舊版面）** and before **layout move（搬家）**, the entry below. The glossary test was red with the entry as instructed (`locale-folder layout（語系資料夾版面） ... breaks the corpus rule: the Traditional Chinese term 「語系資料夾版面」 occurs nowhere in this project's own Chinese prose and the entry carries no 新造詞 declaration`; 330 passed, 1 failed), because the term occurs only in message strings and tests, not in the corpus the test reads. I added the glossary's own declaration line, in the form the other coined entries use, and nothing else; then `pnpm exec vitest run tests/unit/site/glossary.test.ts` -> 331 passed (331). This is a deviation from "no new decision": see needs_user in the executor's report.
  - Entry as written: `**locale-folder layout（語系資料夾版面）**:` / 「每個頁面都放在某個語系資料夾裡的靶場內容排法，和舊版面相對；搬家就是把靶場從舊版面換成語系資料夾版面。」 / `_新造詞_: 本表新立。此前只出現在升級與驗證的訊息字串和變更紀錄裡，對外文件沒有這個詞。`
- G3-01, G3-02, G3-03, G3-05, D-1, D-2, D-4: README.md and README.en.md edited as instructed. Notes: G3-05's ":228 (twice)" is one occurrence in `README.en.md` (`grep -n 'upstream release' README.en.md` now finds only :207, :218, :239, the older loose uses); G3-01 already wrote "version" at :227. D-1's two code lines: `create-wxl/src/upgrade.mjs:654` is `appendPrimaryLocale: baseMove.legacy && rangeMove.legacy,` and `:716` is `crossing: baseMove.legacy,` (the instruction's :647 and :709 are the same two lines at an earlier numbering); both depend on B's and the range's content only. Proof: `grep -c 'R4 多兩行' README.md` -> 0; `grep -c 'R4 adds two lines' README.en.md` -> 0; `grep -c 'old-layout upstream release\|old-layout release' README.en.md` -> 0; `python3 scripts/prose-audit/run.py README.md GLOSSARY.md` -> `1 files scanned`, `README.md: 0 blocking, 8 advisory`, verdict PASS (the script scans README.md only; README.en.md is not scanned). Read against D91, D92, D105, D106, D120 (traceability.md:150, :151, :164, :165, :179), U9 and U151 (:2478, :2483 before this batch).
- G3-10, B-12 (one edit): U63's first cell and the Revision 2.9 note edited in `traceability.md` ("Four passages", the row added to the list). B-12's own cell text ("RC4/RC6 ... E3 (c)") and G3-10's differ; G3-10's is used, whose E3 reference is "E3 (b), (c)" in the cell and "E3 (b)" in the note, as the instruction states. Proof: `grep -n '^| U63 ' .proj.specs/0010-primary-locale-layout/traceability.md | grep -c RC4` -> 0; `grep -c '^| D1[0-9][0-9] ' .proj.specs/0010-primary-locale-layout/traceability.md` -> 55.
- G3-12, G3-13, G3-14: erratum table and Revision 2.9 note edited as instructed. Proof: `sed -n '/^#### Erratum, revision 2.9/,/^#### Codes added/p' .proj.specs/0010-primary-locale-layout/traceability.md | grep -c 'Draft\|traceability.md:'` -> 0.
- G3-15, G3-23: the ticket's plan header, open item 1, spec line, erratum heading and zh-TW section edited as instructed; the plan table's body is untouched.
- G3-17, G3-18: the coverage table is corrected in place (see the line under it). Counts: see the coverage report's per-file counts, re-measured after this round (stops 79, messages 17, signals 8). Citations checked: `sed -n 680,681p tests/challenge-validate.test.ts` shows the comment `// Y31: the primary brief is missing (VM10) ...` at :680 and `describe('Y31', () => {` at :681 (the instruction's "`describe('Y31'` at 680" is one line off; both lines are cited); `sed -n 1914p tests/pre-commit-sh.test.ts` shows the title `S76 (b): the zh-TW fixture with %s in the working tree: an en-only new challenge is refused with VM10 ...`; `git diff --stat f44a364 HEAD -- tests/challenge-validate.test.ts tests/pre-commit-sh.test.ts` prints nothing. The `skipIf` lines the instruction cites (:398, :482, :687 ...) are at :333, :409, :494, :700, :704, :763, :793, :890, :929, :1284 in the file now (`grep -n skipIf create-wxl/test/upgrade-move-stops.test.mjs`); the table cites the current lines. Per file ids: `grep -o 'U[0-9]\{1,3\}' create-wxl/test/upgrade-move-when.test.mjs | sort -u` -> U1-U10, U13, U90, U92, U100, U104, U110, U111, U151; `upgrade-move-restore.test.mjs` -> U17, U85, U120-U123. The when file also skips its 8a dangling-link case on win32 (the tests batch's G2-01); the table names it. Per-file counts, rerun once each: when 31 passed; stops 78 passed, 1 skipped (79); merge 25 passed. The table's stops row keeps its "74 (73 passed, 1 skipped)" count, the fix-round total 79 stays in the row.
- G3-21: corrections to earlier wave entries (the wave entries are not rewritten). Wave 7 (:609): the fixtures come from `git show v3.1.1:platform/challenge/selected-excerpts/index.md` (2550 bytes) and `git show v3.1.1:platform/zh-TW/challenge/selected-excerpts/index.md` (2254 bytes); `git show v3.1.1:<path> | cmp - create-wxl/test/fixtures/layout-move/selected-excerpts/en-index.md` and `.../zh-TW-index.md` both print nothing (identical); `wc -c` of the two fixtures is 2550 and 2254. Wave 6 (:597): `tests/challenge-validate.test.ts:680-711` at f44a364 (file unchanged on the branch; the plan's :679-710 is one line earlier because :679 is blank). Wave 9 (:716): `traceability.md:1566` at cdf9623 (`git show cdf9623:.proj.specs/0010-primary-locale-layout/traceability.md | sed -n 1566p` prints the `alias` canonical row). Wave 3 fix round heading (:524): date 2026-12-11 (`git log -1 --format='%h %ci' 44f3984` -> `44f3984 2026-12-11 01:11:31 +0800`); the heading now reads `### 2026-12-11 (executor, stage 5, wave 3, fix round)`.

G3-16: wave 11's `glossary-check.py` and `readme-check.py` results are not reproducible: the scripts are not in the repository. Commands that are, run on the working tree at `128bfaf` with this batch's uncommitted edits:

1. Glossary baseline: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/unit/site/glossary.test.ts tests/unit/site/sentence-map.test.ts` -> `Test Files  2 passed (2)`, `Tests  351 passed (351)`. The instruction's expected figure is 344 at `128bfaf`; this batch adds the G2-13 entry (the glossary test alone went 330 -> 331 with it), and I did not re-measure the unedited baseline because the rules forbid stashing or checking out.
2. U135 (each `grep -c` on GLOSSARY.md): `'從舊版面的上游版本升級而搬家、而且還沒有記主語系的靶場，會記成英文'` = 1; `'其他情況的主語系由老師自己記進去'` = 1; `'主語系目前由老師自己記進去'` = 0; `'從舊版面的上游版本升級而搬家、而且還沒記主語系的靶場，升級會把主語系記成英文'` = 1.
3. U137, `grep -n -F -- '<literal>' README.md` / `README.en.md`. Line numbers are those of the working tree at the stage 6 fix round and are fixed by the commit that follows this entry. The parent ran each row's command again on 2026-12-11; the only hit that differed from the first record is the last row's README.md hit at 265 (that line holds no `zh-TW` literal now); the last row's line 219 reads `…主語系維持不變，沒有記的話就是 `zh-TW`…`:

| Plan item | zh-TW literal: lines in README.md | English literal: lines in README.en.md |
|---|---|---|
| move decided by content (D91) | `看的是靶場的檔案，不看版本號`: 217 | `decides by the range`: 224 |
| R6 | `R6`: 217, 221 | `R6`: 224, 228 |
| UP-A16 | `UP-A16`: 217 | `UP-A16`: 224 |
| D92's sentence and PL-E08 | `PL-E08`: 219, 285 | `PL-E08`: 226, 294 |
| R4 redirects line (D120) | `redirects:generate`: 161, 220, 249, 333, 339 | `redirects:generate`: 161, 227, 258, 342, 348 |
| R4 UP-A12 line (D106) | `UP-A12`: 220 | `UP-A12`: 227 |
| pointer | `搬到語系資料夾`: 219, 257 | `Moving to the locale folders`: 226, 266 |
| `en` recorded only when the range was legacy (D105) | `"primaryLocale": "en"`: 221, 267 | `"primaryLocale": "en"`: 228, 276 |
| other primary locale needs a brief (U140) | `補上那個語系的說明頁`: 222, 223 | `needs a brief in that locale`: 229, 230 |
| a non-crossing move keeps the primary locale (U9, U151) | ``zh-TW` ``: 219, 223, 237, 238, 252 (219: `…主語系維持不變，沒有記的話就是 `zh-TW`…`) | ``zh-TW` when none``: 226, 230 |

### 2026-12-11 (parent, stage 6 keep or drop)

The parent's dispositions, under the user's standing authorization (quoted above), by the rule that an executor's implementation decision or an added case is kept when it pins a rule the spec already states and changes no plan row; listed to the user in chat on 2026-12-11.

| Item (entry, line at `128bfaf`) | Rule it pins | Disposition |
|---|---|---|
| Wave 2 decisions (:495) (1): the 7b strip write mode 0o644, a move 0o755 only when `op.mode & 0o111`, a declare 0o644 | D102 | keep |
| Wave 2 decisions (:495) (2): an unlink failure tagged like a write failure | CW-E09 names the B′ source | keep |
| Wave 2 fix round's two base-side sort/dedupe cases (:505) | D96, E2 | keep |
| Wave 3's 'R6 count line of a crossing run with no move op' describe (:516) | D106, U2 | keep |
| Wave 5's 'M6 at a stripped brief' describe (:570) | D94 | keep |
| Wave 7's UP-A12 `.vitepress/config.mts` case (:627) | D107, U59 | keep |
| Wave 8's U144 (3b) `platform/.x.md` (:676) | B4 exclusions | keep |
| The when-file's '8a (fix round): a range with no legacy page reads no page' and 'U90 case 5 / U92 (fix round)' cases (:910) | U-§4 step 8 "if any", D139; D105, B3 | keep |
| GLOSSARY entry locale-folder layout（語系資料夾版面）, added in stage 6 for G2-13 | the term the upgrade's UP-E14 sentences print (U-§4 canonical sentences); AGENTS.md: update GLOSSARY in the change that adds a term | keep |

### 2026-12-11 (executor, stage 6 fix round, records)

Files only; no `src/` or test file touched, so no red line and no mutation check apply. Not committed. Written:
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0081.md` (the 116 findings verbatim, by group, with counts),
`.proj.specs/0010-primary-locale-layout/review/code-review-T-0081-disposition.md` (the fixed rule, counts, one row per
finding, one row per security candidate, "After the checker"), `.proj.specs/0010-primary-locale-layout/review/security-T-0081.md`
(zh-TW), and this ticket's "Stage 6 review" and "Stage 7 security review" sections. Sources: the review JSON in the
session scratchpad, the triage, the three fix reports and the check, all as given by the parent; the outcome texts
come from those, not from re-running the checks.

Commands and results (run in the worktree):

- `grep -c '^#### ' .proj.specs/0010-primary-locale-layout/review/code-review-T-0081.md` -> `116`.
- Row count of the disposition file by its first table cell and fifth column (a short script, not kept): review rows
  116 = 46 fixed in this ticket + 40 quality-only cleanup + 21 not a defect + 8 another ticket or step + 1 decided
  under the standing authorization; security candidate rows 15 = 8 not a defect + 4 another ticket or step + 2
  quality-only cleanup + 1 fixed in this ticket. These match the counts in the disposition file and in "Stage 6 review".
- The six P1 items the checker left are listed in the disposition file's "After the checker" and again in "Stage 6
  review"; none is closed by this batch. Their evidence commands: `sed -n 31,41p` and `sed -n 190,193p
  create-wxl/src/layout-move-range.mjs` (item 1), `git grep -l 語系資料夾版面` (item 4), `grep -n -F '`zh-TW`' README.md`
  (item 6; the checker's result 219 223 237 238 252).
- Acceptance criteria are not ticked here.

### 2026-12-11 (parent, stage 6 and 7 dispositions; 依使用者授權核准)

The dispositions of the 116 stage 6 findings and the 15 stage 7 candidates were made by the parent session under the
user's standing authorization (2026-11-17) by the fixed rule written at the top of
`code-review-T-0081-disposition.md` ((a) behaviour or message differs from a row, (b) a test or tool fails or asserts
the wrong thing, (c) an approved plan row is not covered or cannot fail, (d) a shipped document, message or comment is
false or contradicts its row, (e) a documented standard is breached; smells, duplication, naming and hardening beyond
a row are quality-only cleanup). Counts: 46 fixed in this ticket, 40 quality-only cleanup not taken, 21 not a defect,
1 decided under the standing authorization, 8 another ticket or step; security: 0 confirmed, 15 false positives.

Decided by the parent, not by a rule alone:

- B-02: accepted as E1's stated cost. A tracked destination page makes the transform return `target-exists`, and E1 then
  runs no range check, so the teacher may need one more run to see a second kind of failure. No code or test change.
- The 「痛一」 record: the plan header says that E1-E5 as draft 2 stated them were confirmed by the user in chat on
  2026-12-10 (「都照建議」) and that to draft 3's added sentences the user's reply was 「痛一」, which the parent read as
  「同意」 and told the user so in the next message; no correction was received by 2026-12-11. That is what the record says
  and no more (G3-15). The reading is the parent's, stays listed here, and the user may still correct it.
- G1-13, B-03 and security C1 are one defect and class as a spec deviation, fixed in stage 6 (not a security finding).
  The expected lines of U154 (e) follow B-03 and C1, `[E14('symlink','platform/guide'), E14('symlink', PAGE)]`, because
  the walk also reports the linked folder; G1-13's single line was not used. The checker found this correct and asks the parent to confirm the reading.
- C5 (recursive YAML alias, CW-E14 instead of UP-E14 `frontmatter`) is a candidate ticket; C2's prefix conflict, B-05,
  C-5, C11, A-3, A-4 and A-9 go to OPEN-QUESTIONS or the epic close-out; B-11 is checked at the PR's CI.

Not decided here, and listed plainly: the six P1 items of the checker (disposition file, "After the checker"). In
particular G2-13 (whether to coin 語系資料夾版面 with a `_新造詞_` declaration) and G3-22 (the keep-or-drop list above
this entry, which every row recommends keeping) need the user, and this entry does not claim the list was shown to the
user. Every item in this entry is to be listed to the user before the stage closes.

### 2026-12-11 (parent, after the stage 6 fix check: six P1 closed by the parent; 依使用者授權核准)

The checker left six P1, all in comments, documents and records; the parent closed each directly, one fix round only. Nothing is committed. No behaviour or test assertion changed.

1. B-06 and G1-05 (`create-wxl/src/layout-move-range.mjs`): the RC5 call-site comment now says that RC1 is final for a path (E4), that every tracked `to` is the transform's input so "is tracked" is decided by the transform's `target-exists`, except a declaration file that is a symbolic link, lies under a linked parent inside the range, or is a gitlink path (8a leaves it out of `files`, B-01; RC1 or the gitlink check reports it), and that RC5 therefore tests `lstat` and parents only. The `planRangeMove` JSDoc is a parameter list and a separate "Returns" sentence naming the three shapes the code returns: `{ failures }`, `{ legacy: false, ops: [], mismatches: [] }` and `{ legacy: true, ops, mismatches }` (checked at the `return` lines of `planRangeMove` and `layout-move.mjs:315, 415, 418`). Proof: `node --check create-wxl/src/layout-move-range.mjs` -> ok.
2. Coverage report: the stops row moves `listFilesRecursive` of B' and T from "unpinned" to covered (B-07; U62 (3) pins UP-E11); U56 (2b) (darwin only, also skipped when `core.precomposeunicode` is off) is in the skip list; the when file's 8a dangling-link case (:377, win32) was already named and is kept; a `upgrade-signals` row (8 tests, including the new 7b SIGINT case) is added; "Counts unchanged" in the docs fix-round entry is replaced by the measured counts. Command, from `create-wxl/`, one run per file: `./node_modules/.bin/vitest run --reporter=verbose test/<file>.test.mjs`. Results: aliases 10 passed | 1 skipped (11); messages 17; merge 25; mismatch 10; record 15; report 40; restore 5; stops 78 passed | 1 skipped (79); when 31; upgrade-report 27; signals 8. Total of the eleven files: 268, 266 passed, 2 skipped. Whole suite `./node_modules/.bin/vitest run` -> `Test Files  1 failed | 45 passed (46)`, `Tests  1 failed | 1095 passed | 2 skipped (1098)`; the one failure is the known `test/run-git.test.mjs` "on win32, finds git.exe through a case-insensitive Path variable".
3. Traceability, Revision 2.9: the heading names stages 5 and 6; the note gains its own dated sentence for the parent's disposition of B-01 (stage 6, 2026-12-11, listed to the user, wording only, no new D-number); the transform-input paragraph now says a declaration file that "is a symbolic link, lies under a linked parent inside the range, or is a gitlink path" (the code: `submodulePaths.has(path)` or `hasSymlinkInPath(...)`, which is true for a link at the path or at a parent inside the range), reported by RC1 (final, E4) or the gitlink check; the U63 citation reads "E3 (b), (c)".
4. GLOSSARY.md: the `_新造詞_` line of locale-folder layout（語系資料夾版面）is replaced as instructed. The executor's earlier quotation of the entry in the docs fix-round entry is a record of what was written then and is not rewritten. `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/unit/site/glossary.test.ts tests/unit/site/sentence-map.test.ts` -> `Test Files  2 passed (2)`, `Tests  351 passed (351)`. `python3 scripts/prose-audit/run.py README.md README.en.md` -> `1 files scanned`, `README.md: 0 blocking, 8 advisory`, `verdict: PASS (exit 0)` (README.en.md is not scanned).
5. The keep-or-drop entry: its first paragraph is the parent's rule and authorization sentence; every "keep (recommended)" is "keep" (8 cells); one row added for the GLOSSARY entry (keep).
6. G3-16: every U137 row's `grep -n -F -- '<literal>' README.md` / `README.en.md` was run again in the worktree. All hits equal the table except the last row's README.md cell, where 265 no longer holds the literal (now 219, 223, 237, 238, 252). The line-number sentence is replaced as instructed.
7. `.proj.specs/0010-primary-locale-layout/review/code-review-T-0081-disposition.md`: "After the checker" is replaced by a short statement of the six P1 and the parent's closing, with the P2 left as quality-only: U62 (3) does not pin which listing fails, the gitlink branch of B-01 has no test of its own, comment widths.

Two readings the parent confirms:

- U154 (e) expects two `symlink` lines, `platform/guide` (the walk's) then the page. The instructions conflicted; the run prints both, per E4 and the walk rule.
- The new UP-E11 detail texts "not a regular file." / 「不是一般檔案。」 are message wording under U154/D139's "UP-E11 naming the path"; no spec row changes.

### 2026-12-11 (parent, stage 6 reading closed)

U135, U137 and the contract row's comment half are checked on the stage 6 reading: spec group D's reviewer read the
GLOSSARY entries, both READMEs' upgrade sections and each comment the contract row names against its "Now" column; its
findings D-1, D-2, D-4 (documents) and A-5, D-6, D-7, D-8, D-11, G1-02–G1-07, C-3 (comments) were fixed in the fix
round and re-read by the checker, whose remaining P1 on these (B-06's call-site comment) the parent closed above.
`tests/unit/site/glossary.test.ts` and `sentence-map.test.ts`: 351 passed after the last edit.

### 2026-12-11 (parent; stage 8, two rows whose Expected cells did not hold, and the user's decision in person)

**Observed.** Two rows did not hold as written; both were reported by stage 8 and investigated by the parent (facts with commands in the session scratchpad, `t0081-two-fails.json` (session scratchpad; its facts are copied into `review/stage8-T-0081.md`)).

1. V-U1, the last clause (`pnpm install && pnpm test --run` passes). As written, the run ended with 7 failed files and 146 failed tests ("Template WASM not found"); with `pnpm wasm:build` added it still exited 1 with 5 failures in `tests/unit/site/redirects.test.ts` and `redirects-generated.test.ts`.
2. V-U4 (b), the first build. Expected: exits non-zero with PL-E08. Observed: the pull stopped with "CONFLICT (file location)" and git placed the fork's page at `platform/en/guide/teacher.md` (`AU`); after `git add` and commit no page was outside the locale folders, so the first `pnpm build` exited 0 with no PL line and `dist/index.html` had `lang="zh-TW"`. The build after README's steps with `range.json` `{"primaryLocale":"en"}` passed.

**Causes.** V-U1: the row omits the WASM build (CI and the docs build first, so this is the row's wording), and the redirect tests take the challenge list, the pages and the primary locale from git's index while comparing with the working tree's `_redirects`; the upgrade stages nothing (0006), so after a crossing upgrade they stay red until the changes are staged or committed. Measured states: nothing, 5 failed; `pnpm redirects:generate` only, 8; `git add -A` only, 6; both, 0 failed, 7334 passed, 84 skipped. V-U4 (b): the fork page sits in `platform/guide/`, which A renames wholesale, so git's directory-rename detection moves it; the V-19 fix accepted "already moved" for the listed path but left "exits non-zero with PL-E08" in the Expected cell and in AC-60, and with a one-page fixture both cannot hold. The product behaved as R17, D2 and V-U5 decide.

**Nothing was worked around.** No product file, test or script was changed; the diagnostic staging, regeneration and scratch ranges were run only to measure and were restored or deleted.

**Options weighed.** V-U1: (A) the Action as R4 prints it (build, then test): not valid, reproduced with 8 failures; (A') erratum: build, assert nothing staged, `git add -A`, test, `git reset -q` (verified green); (B) a new R4 step "stage before the tests": a new canonical sentence, a repack of A, reruns of V-U1–V-U3, and a clash with R5's `git checkout -- .`; (C) the tests stop reading the index in a range: touches T-0077's rows and the hook's oracle (D67), largest blast radius; (D) the upgrade stages its own writes: contradicts 0006, `git diff --cached` empty and R5, and still fails 6 without a regeneration. The challenger added (E) a README sentence beside `pnpm test` (index dependence and the WASM prerequisite), (A'') running R4's order through a fixture commit so the hook regenerates `_redirects`, and (F) reordering R4 to "build; test after commit". V-U4 (b): (A) erratum plus a second fixture page git does not move; (B) A plus two README sentences; (C) a build-time check for "no `range.json` but pages under `platform/en/`", which would overturn R17 and D2 and stop upstream's own build; the challenger added (D) wording-only erratum with no fixture change and no rerun, (E) only a deviation note, (F) moving the fixture page, and (G) the README content as B89 input. The challenger also noted that a second fixture page in F-5 would reopen V-U4 (a) and (c), that A's "fails with PL-E08 for each page git left" would be a universal claim about git, and that the V-U4 (b) Setup's `platform/guide/teacher.md` is the wrong path after a file-location conflict.

**Recommendation.** V-U1: A', and record the R4 order as a known, low-severity teacher-facing gap with a README follow-up (E) at the close-out, not a change to R4. V-U4 (b): the wording erratum (the challenger's D, without a git-version claim) plus the Setup path fix; PL-E08 stays observed by V-B5 and V-B1, the four scratch cases are supplementary evidence only; the README and release-note content goes to the close-out with B89 (G).

**The user's decision.** The user replied 「同意」 to one question that asked for both errata and for stage 8's external actions: pushing `stage8/T-0081` and `stage8/T-0081-en`, creating the public temporary range `CXPhoenix/wxl-e2e-0010-t0081` with two deploys, and deleting them after verification. The errata are written as traceability.md's "Revision 2.10" (wording of the V-U1 and V-U4 rows, and AC-60 in both spec files, the zh-TW sync marker updated); no new D-number and no product change.

**Judged results under revision 2.10.** V-U1 passes on two runs of the investigation, on a range rebuilt as the row says and upgraded to A. The corrected tail in its literal order (`pnpm build` exit 0, `git diff --cached --quiet` exit 0, a first `pnpm test --run` with nothing staged: 8 failed, then `git add -A` and `pnpm test --run`) exited 0 with 7338 passed, 0 failed, 80 skipped; that run came after the conflict was resolved, `pnpm fork:init` rerun and `pnpm redirects:generate`. The other run, with the conflict markers still in place and `fork:init` not rerun, used `pnpm wasm:build` and `pnpm redirects:generate` (the two parts of `pnpm build` the tests need), then `git add -A` and `pnpm test --run`: exit 0, 7334 passed, 84 skipped. In both, the D124 rows are skipped with the reason "not upstream: this tree has its own range.json (a range)". The investigation's fixture had an UP-A1 conflict in `platform/en/challenges.md`; stage 8's judged V-U1 run used a fixture that merged cleanly: its first attempt edited the `title:` line of `challenges.md` and conflicted, was undone with R5's commands, and the fixture then edited the blank line 5 instead, which the row allows ("one line … other than the `./shared/` import"); both attempts are in stage 8's log. Every other clause of V-U1 is judged on stage 8's own run (`review/stage8-T-0081.md`). V-U4 (b) passes as run: it is the second outcome (git moved every page, the first build exited 0 with no PL line, `lang="zh-TW"`), and the build after README's steps with `range.json` `{"primaryLocale":"en"}` succeeded. Acceptance criteria are not ticked here.

**For the close-out.** Both follow-ups are added to the B88/B89 criterion's note above (README sentence beside `pnpm test`; B89's release-note input on a fork whose merge moved every page, and accepting git's path on a file-location conflict).

### 2026-12-11 (parent, stage 8 result and dispositions; 依使用者授權核准)

Stage 8 is recorded in `.proj.specs/0010-primary-locale-layout/review/stage8-T-0081.md`: V-U1–V-U5 (A = `04e25d8`, tarball commit `04e25d8`) judged under revision 2.10, and V-B1–V-B7 again in full on ticket head `fe1f33d` (F-1 `51800f7`, F-2 `21b3d70`, F-3 first deploy `67c1acd`, second deploy `7ff8393`). Counts: 60 executor rows (V-U 10, V-B 50); 2 executor FAILs (V-U1's last clause and V-U4 (b)'s first build, both Expected cells that revision 2.10 corrected); 13 checker procedure disagreements (V-U 5, V-B 8); 88 gaps (V-U 33, V-B 55). The V-U1 and V-U4 (b) facts are copied into the report so it does not depend on the scratchpad.

**Conclusion: V-U1–V-U5 hold under revision 2.10 and V-B1–V-B7 hold. Stage 8 found no product defect.** The "V-U1–V-U5 (AC-60)" criterion is ticked. B88 and B89 stay unticked (close-out).

Dispositions:

- (a) V-B1 PL-E01's symbolic-link case did not run as specified in the group: the link was dangling because a helper file (`valid-en.json`) was missing. The parent re-ran it with a link to a valid `{"primaryLocale":"en"}` file: clone HEAD `fe1f33d`, the three variables unset, `cat range.json` prints the valid object, `pnpm docs:build` exit 1, stderr `PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.` Closed.
- (b) One V-B1 case's `git ls-remote` failed with a transient DNS error; the clone HEAD is logged and equals the ticket head; accepted.
- (c) V-B6: the three states hold; the dev server's launch command and its shell's environment are not in the log, and the stored value was preset to the page's locale; accepted on the checker's reading of the process list, the unchanged PIDs and the screenshots, as T-0080's V-B6 was.
- (d) V-B2 and V-B5: behaviour holds; the checkers' procedure notes are log-format gaps; V-B5 used erratum 6's replace-not-overlay recipe and its comparison against the ticket head is empty; accepted.
- (e) The V-U groups' procedure gaps (an install's exit code hidden by a pipe, paraphrased commands, the fixture re-chosen after an UP-A1 conflict in V-U1, both attempts in the log): accepted, not rerun.
- (f) Every remaining gap is of the same record-format kind as in T-0078–T-0080's stage 8: accepted, not rerun.

Known teacher-facing gap, low severity, recorded for the close-out: after a crossing upgrade the redirect tests are red between R4's "build and test" and "commit" until the changes are staged (reproduced: build exit 0, then `pnpm test --run` exit 1 with 8 failures; green once staged). Follow-ups, both in the B88/B89 criterion's note: (1) a README sentence beside `pnpm test` (the redirect checks read git's index: stage or commit first, build before testing); (2) B89's release-note input for a fork whose merge moved every page (it builds, and now serves Traditional Chinese at the root until `range.json` gains `"primaryLocale": "en"`; on a file-location conflict, accept git's path).

For the close-out, besides those two: T-0080's errata 1–7 (4, 5 and 6 were applied in this run's procedure but their row text is still to be written; 1, 2, 3 and 7 are still to be written into the rows) and the new recipe errata the checkers named, listed in the report's section 「規格與工具的勘誤與備註」.

### 2026-12-11 (parent, after the stage 8 report check)

An independent Opus 5.5 reviewer compared the report and this ticket's stage 8 entries with the raw results: every
row's result and verdict and every count matched; it found three P1 and four P2 in the record, which the parent
corrected directly: V-U1's R1–R6 block is now the log's lines 675–719 verbatim; a disposition paragraph the executor
had added on its own is removed; V-U4 (b)'s line above states the checker's verdict as given (behaviour not holding
under the first wording); V-B1's heading states the exit-code exceptions; the clean-up state is the same in both
files, after the parent deleted the scratch ranges and clones (`rm -rf` of `f4`, `f5`, `pack`, `pack-src`, `pack-f3`,
`investigate`, `vb-clones` under the session scratchpad's `s8-t0081/`); and three observations that are not
record-format gaps are carried to the close-out's triage, disposition (g) in the report: an English sidebar label on
the Traditional Chinese notes page, README's manual move leaving files upstream removed, and the cold-clone test run
without a WASM build.

### 2026-12-11 (parent, landing)

Landed on `main` as `00dd867` (squash of PR #105, merged by the parent under the user's standing authorization on
2026-12-11T03:00:29Z). PR #105's head `bd5cbd1` passed all 10 checks (`gh pr checks 105`); `main`'s tree at `00dd867`
equals `bd5cbd1`'s (`git diff --stat bd5cbd1 00dd867` prints nothing). U57's plan case, which needs a case-sensitive
file system and is skipped on this machine, ran on CI: the `fork-init-cross-os (ubuntu-latest, 24)` job of run
48687999075 reports `test/upgrade-move-stops.test.mjs` with 79 tests and 4 skipped, and the file holds exactly four
cases Linux skips (the three `needCaseInsensitive` cases and the macOS-only Unicode precomposition case), so the U57
case that skips only on a case-insensitive file system was executed and passed; the macOS job reports 1 skipped (that
U57 case) and the Windows job 22. Status set to `done`. Not closed here, by design: B88 and B89 (OQ-024 and the
release-note input), which the epic's close-out carries, with the follow-ups listed in the stage 8 entries above.

### 2026-12-11 (parent, epic close-out)

Close-out record, 2026-12-11.

- B88 and B89 are written, so the box in the checklist is ticked. B88 (OQ-024 closed) is in `OPEN-QUESTIONS.md`. B89 (the release-note input) is in the epic's `retrospective.md`. Both were written in the close-out PR by other writers.
- The Spec line named traceability revision 2.9. Revision 2.10 amended AC-60 and the V-U1/V-U4 rows, and revision 2.11 (this close-out) amended B88, V-U1, V-U4 (c), U151 and U-§1, so the line now names 2.11.
- Stage 8 fixture branches: the parent deleted `stage8/T-0081` and `stage8/T-0081-en` on `origin` on 2026-12-11, with the user's approval of the same day. `git ls-remote origin 'refs/heads/stage8/*'` printed nothing and no local `stage8/*` branch exists.
- Temporary repositories: the user deleted `CXPhoenix/wxl-e2e-0010-t0078`, `-t0079`, `-t0080` and `-t0081` on 2026-12-11 (the agent's token has no `delete_repo` scope). The parent then ran `gh api repos/CXPhoenix/wxl-e2e-0010-<id>` for each of the four and got HTTP 404 four times. `-t0077` was deleted by the user earlier.
