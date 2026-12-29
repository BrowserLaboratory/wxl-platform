---
id: T-0094
title: "A challenge whose name cannot work is refused or reported"
epic: 0012-links-names-and-consent
status: done
blocked_by: []
---

## Context

A challenge called `dist` passes every check and its page is a 404. One called `logs`, `coverage`, `temp` or eight other names is ignored by git and never reaches the commit. A challenge whose `src/` holds an ignored file or a link packs something locally that the published site does not have.
Sources: C-03 of epic 0011's candidate list, `.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md` section 1, and `review/measure-git-answers.md`.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 9. This is the stage 1 input's F2. Rows: N1–N24, N26–N48.

## Deliverable

Creating such a challenge is refused at once, with the reason. An existing one is reported with what to do; after the rename its printed numbers go on working. Without git, creating goes on and says what was not checked.

## Files

- `.vitepress/challenge/` (the name function and the reserved names), `.vitepress/source-layout.ts`, `.vitepress/pageList.ts`; `scripts/create-challenge.ts`, `create-translation.ts`, `challenge-validate.ts`, `challenge-numbers.ts`, `challenge-utils.ts`, `challenge-lint-staged.ts`, `challenge-verify.ts` (what runs git can be replaced), `generate-redirects.ts`, `pre-commit.sh`, and a new module for asking git.
- `.vitepress/layout-error.ts`: the plain form and relayed text are added here **with today's escape set**, because GI1–GI4 and NM4 need them; T-0097 widens the set.
- `create-wxl/src/git-runner.mjs`: a comment only.
- Their tests; `.github/workflows/quality-gates.yml`, whose Windows job runs N14, N23's Windows cases and N48, with the tests that pin that workflow; `tests/pre-commit-sh.test.ts` (new cases; S2 stays); `README.md`, `README.en.md` (this ticket's part of X-1).

## Acceptance criteria

- [x] AC-2: N1–N4 as `traceability.md` states (closed here)
- [x] AC-3: N2, N5–N13, N40–N42, N47 as `traceability.md` states (closed here)
- [ ] AC-4: N14–N24, N43, N48 as `traceability.md` states (closed by T-0097)
- [x] AC-5: N26, N36–N37 as `traceability.md` states (closed here)
- [x] AC-6: N27–N35, N38–N39, N44–N46 as `traceability.md` states (closed here, but for N45's "not looked at by D21", which T-0096 builds and tests)

## Notes

- `create-wxl/` ships copies of the generator and its modules: N42 and the packing are checked with a packed package.
- The hashes and the copies change, so teachers get this with the next release.
- N25 is closed by T-0097. N45's "not looked at by D21" is built by T-0096.
- `create-wxl/src/git-runner.mjs` keeps its looser rule for finding git (the committee's Q11, three to two; a candidate ticket). A comment in it and one in the new module say that the two differ, and how.
- `create:challenge`'s header and the skills must not say that exit status 1 always means nothing was written (T-0040: a failure during the writes ends with 1 as well). The same holds for T-0096's skill texts.
- Whose rule it is, is one pure function shared by GI1 and GI4 (the committee's Q14, `committee/session7/decision-7.md`; N16, N21, N32, N48). `review/prototype-rule-source.mjs` is a prototype of it, `review/measure-rule-source.sh` the measurement. On CI's Windows job N14 runs it with git's own paths.
- D4's exception reads the number of a reserved name: `slugsUnder` and `readChallengeNumber` follow links today and both change (N41, N47). The generator goes on collecting folder names without that filter, so that a linked `dist` is still refused.
- Rows that the committee's fifth resolution added or changed, without an adversarial review: N16, N21–N24, N32, N41, N46, N47; on the seventh, N48 and again N16, N21, N22, N32, N43. git prints `info/exclude` as an absolute path in a linked worktree, so an absolute source alone does not make a rule the teacher's global one (`review/measure-git-answers.md`).

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): commands in a terminal; one local build in a browser: N1, N2, N5, N9, N12–N14, N16, N19–N22, N27–N29, N32, N34 (`pnpm build`), N41; on CI's Windows job N14, N23's Windows cases and N48; create-wxl's own tests, and its `upgrade` once from the packed package, because a comment in `git-runner.mjs` changes, with a check that nothing but the comment did; the page of a renamed challenge opens at its new address, its Browser panel open. **Not covered:** the numbered short link on Cloudflare itself; the text of `_redirects` is compared instead

RP0 applies (`create-wxl/`, `.github/workflows/`, `scripts/`, `tests/`).

## Test plan (stage 5)

Status: **settled by the committee's ninth resolution** (`committee/session9/decision-9.md`, 2026-12-29, relayed by the master session; neon was absent, four voted) and revised as it asks. The tenth resolution (`committee/session10/decision-10.md`) answers TQ9 and TQ10 and releases the half on git, with eleven additions that are in the rows below.

**New rule**: ★ states something the spec did not say before revisions 6 and 7. **Existing tests**: existing assertions that change are named; fixtures, shared helpers and the workflow's test also gain files, runners or assertions, which is not a rewrite. The refusals this ticket adds delete no file of a range or of this repository; packing goes on removing create-wxl's own `dist/` first, and `_redirects` is regenerated as today.

**Red first.** Each group is one behaviour, seen red on its first case alone (the one in *italics*) and then green. The other cases of a group are shown to catch something by a mutation named in the ticket, or by failing on the code of `efd25c3`. A group marked **regression** is green from the start and names its mutation.

**Real git** stands before a case that runs the real program; "child" before one that runs a real child process made by the test; the rest inject an answer.

### Interface that later tickets use

| Module | Exports |
|---|---|
| `.vitepress/challenge/challengeName.ts` (new, no `node:` import) | `RESERVED_NAMES`, `challengeNameFault(name)`: `'grammar' \| 'reserved' \| undefined`, `reservedNameText(name)` (NM1), `renameText(name)` (NM3) |
| `.vitepress/layout-error.ts` | `plainForm(value)`, `relayedText(text)`, today's escape set; T-0097 widens it in one place |
| `scripts/ask-git.ts` (new) | `findGit(look)`, `askGit(root, paths, { env, platform, timeLimit, maxOutput, spawn, lstat }?)` → `clear`, `ignored`, `not checked`, `failed`; `whoseRule(input, pathFunctions)`; the texts GI1–GI3 and the parts GI4 shares |
| `scripts/challenge-utils.ts` | `scanSourceFiles(srcDir, isExcluded)` → files and links, by `lstat` |

`RunDeps.git` (both creating commands) and a last optional parameter of `validateChallenge` replace what runs git (S1, S2).

### First half: names

| # | Seam | Test intent | Test file | Rows, AC | Boundary conditions | New rule | Existing tests |
|---|---|---|---|---|---|---|---|
| P1 | name function | The function tells the two faults apart; the constant is the one source of the layout check, the page list and the name rule | `tests/unit/challenge/challenge-name.test.ts` (new), `source-layout`, `page-list`, create-wxl `layout-move` | N3, N4, N11; AC-2, AC-3 | *`dist`*; `Dist`, `node_modules` (grammar comes first), `dist-1`, `a-dist`, `distx`, `build`, `out`, the empty name, a name with LF; a second reserved name put into the constant shows up in every text and is left out by all three places that spell the names today, `mdFilesBeneath` included (a folder named like a locale inside a locale folder) | | — |
| P2 | S1 | `create:challenge` refuses `dist` | `create-challenge-run` | N1, N3, N4; AC-2 | *`dist`*: whole stderr NM2, exit 1, tree unchanged, the git runner not called; the accepted names of P1 are created | | — |
| P3 | S1 | `create:translation` refuses `dist` and reads nothing | `create-translation-run` | N2; AC-2, AC-3 | *declaration there*; not there; the primary brief folder a link to a folder outside with a FIFO as `index.md` (own process, ended after 10 s) | | T15 (1), T15 (4) twice: from "cannot tell" to NM2 (override); T15's text gets a test with an injected error |
| P4 | S2 | `challenge:validate`: check `name` first; for a reserved name the only one | `challenge-validate` | N5; AC-3 | *`dist` with a sound declaration*; only a brief; `platform/challenge/dist` a link to a folder with a FIFO as `challenge.yaml`; a dangling link; a locale's `dist` folder a link, whose `index.md` is not looked for; a linked folder of another name is discovered as little as today; `Foo` (`name` fails, the rest runs); a valid name passes with its slug; the command's exit status 1 | ★ interpretation 5 | Y2, Y32: `name` before `declaration` (override) |
| P5 | S3 | The generator refuses `dist` with NM5, before it reads a declaration | `redirects`, `redirects-generated` | N6, N40; AC-3 | *a declaration*; only a brief; together with a grammar fault and a number-equals-slug fault, sorted; `challenge.yaml` a link outside; the folder itself a link; a FIFO behind it; a locale's folder a link | ★ interpretation 5 | — |
| P6 | all entries | One test runs the entries of D3 with `dist` and `Foo` | `tests/unit/scripts/name-rule-entries.test.ts` (new) | N10, N9; AC-3 | *the six entries*, `--staged` in a real repository; `fork:init --primary-locale` prints A11 with NM5 and writes nothing | | the file lists of `localeCliFixture` and `preCommitRepo` gain the new modules |
| P7 | S5 | The hook | `pre-commit-sh`, `challenge-lint-staged` | N7, N8; AC-3 | *forced into the index*; only in the working tree: the commit goes through; `dist` without `challenge.yaml` gets NM4, `Foo` without it today's text; a removed `dist` is `(removed)` | ★ interpretation 6 | — |
| P8a | numbering | **Regression**: the number of `dist` still counts. Mutation: leave reserved names out of the numbering | `challenge-numbers`, `create-challenge-run`, `challenge-validate` | N41; AC-3 | 7 is the highest, `foo` gets 8; both hold 7 and the numbering names both; `number: 7` beside an invalid `backend` still counts (mutation: validate the declaration first); readable without `number`: reported as today | ★ interpretation 3 | — |
| P8b | numbering | A declaration of `dist` that is no readable regular file is left out | `challenge-numbers`, `create-challenge-run`, `challenge-validate` | N47; AC-3 | *`challenge.yaml` a link to a file with a number*: not counted, no `has no number`; a FIFO (own process, ended after 10 s), a folder, mode 000, not YAML, in a linked folder; the same states under another name are read and reported as today; `.archive/` as today | ★ interpretation 4 | — |
| P9 | S3, whole tree | After the rename nothing refuses | `name-rule-entries` | N13 (its unit part); AC-3 | *renamed as NM3 says*: every entry accepts; the numbered rules are the same but for the target | | — |
| P10 | create-wxl | An archive that holds `dist` | create-wxl `failures`, `publish` | N42; AC-3 | *`dist`, primary `en`*: CW-E16 with NM5 in quoted form, nothing left | | `publish.test.mjs`: the written-out list of packed modules gains `challengeName` and the imports of it in the modules that use it (interpretation 7); `publish-fixture.mjs` its file (override, since revision 6) |
| P11 | whole half | The commits of this half pass every test by themselves | the full root suite, `fork-init.test.ts` and create-wxl's tests | TQ7 | run when P10 is done, before the first commit of the second half | | — |
| W1 | S5 | The index says whether a challenge is still there | `challenge-lint-staged`, `pre-commit-sh` | N8, N33; AC-3, AC-6 | *`dist`, whole on disk and gone from the index: `(removed)`*; an ordinary name; by real hooks: `dist` and `logs` with an ignore rule, a deleted challenge whose ignored `__pycache__` stays, both folders replaced by links; given paths: held in the index and missing on disk is refused (a file under `src/`, the declaration folder itself, a translation, a locale's folder itself); `.archive/`, an unlisted locale, a longer name and `hints.md` do not count | ★ TQ9 | Y89's fixtures are staged (override); no assertion changes |

### Second half: asking git

| # | Seam | Test intent | Test file | Rows, AC | Boundary conditions | New rule | Existing tests |
|---|---|---|---|---|---|---|---|
| G1 | S7 | Plain form and relayed text | `layout-error` | GI1–GI4's texts; AC-4 | *a path with LF*; `"` and `\` stay; C0, DEL, C1, a lone surrogate; relayed: one line, several, an empty line in the middle, one final LF dropped, CRLF | | — |
| G2 | which git | The first sound `git` outside the range | `tests/unit/scripts/ask-git.test.ts` (new) | N23; AC-4 | *the range's root first on `PATH`*; `.`, empty, relative, a folder linked into the range, a `git` linked into the range, a folder called `git`, one without execute permission, `PATH` missing, `PATH` beside a `Path` that comes first and names nothing, the range's root itself reached through a link; `path.win32`: `git.exe` in the root, another letter case of the root, `\tools`, `C:tools`, quoted (skipped), `\\host\share`, `D:\git`, `D:/git` (taken), `Path`; on Windows for real: Node's own program copied to the root as `git.exe`, the root first on `PATH`, and a junction into the range | ★ TQ2, TQ5 | — |
| G3 | whose rule | The pure function | `ask-git` | N48; AC-4 | *row 2 of the table*; every row; `range-2` beside `range`; `path.win32` as N48 lists | | — |
| G4a | git's answer | Rows a to e, and whose rule it is, from real repositories | `ask-git` | N16, N18, N20, N21, N43; AC-4 | *a: no git*; **real git**: b, also with `GIT_TRACE2=1` and an empty or damaged `.git` above; d, also with a warning on stderr that is not Apple's; e: taken back by `!`, one of two taken back, a pattern `\!x`; N16: global, `info/exclude`, the same in a linked worktree and in the innermost of two nested submodules, a nested `.gitignore`, a relative `core.excludesFile` out of the range; N21 (a)–(f), (b) also in a linked worktree, (d) with a global and with the range's own rule; N43: an empty `.git` folder and a damaged `HEAD` in the root of a range inside a sound repository → the rules above, source and owner compared; names with LF, `"` and non-ASCII; two indexes that differ, `GIT_INDEX_FILE` naming the second (mutation: drop the variable) | | — |
| G4b | git's answer | Row f and the order | `ask-git` | N22, N43; AC-4 | *`EPIPE` with 128 is row b* (injected, and as a **child** with more input than a pipe holds); **real git**: c: empty folder, damaged `HEAD`, dangling link; untrusted owner in the root and above, broken `.git` file above, in the root, and in the root of a range inside a sound repository, invalid gitfile, bare, broken global configuration; **child**: a signal, no answer with and without text, one that ignores SIGTERM, one whose own child holds the pipe, `rev-parse` that hangs, ends with 128, with 1 and nothing on stderr, and with 3: always failed, never `clear`; `check-ignore` that ends with 3 and no text; one that ends with 0 or 1 without reading more input than a pipe holds (`EPIPE`), more than 1 MiB (read) and more than an injected limit (failed), a start error; injected: `lstat` failing | ★ TQ3, TQ4 | — |
| G4c | git's answer | Row g | `ask-git` | N19; AC-4 | ***child**: exit 1, no output, `xcrun: error: `*; `xcode-select: `; the same with `EPIPE`; the same with the platform given as Linux: `clear`; exit 1 with another warning: `clear` | ★ TQ1 | — |
| G5 | S1 | `create:challenge` acts on the answer | `create-challenge-run` | N16–N22, N24, N43; AC-4 | ***real git**, `logs` with a rule `logs/`*: whole GI1, the four files in the order asked, tree unchanged; **real git**: one file only (`flag.txt`), taken back by `!`, N21 (a) and, after `git init`, (c), a linked worktree, N43's folder; injected: each last line (usual, outer, global, outer wins over global), GI2 with DM, SD, timeout, signal, no text; GI3 with each of the three reasons, on stderr before the first write; an earlier fault hides the later one and git is not started; one `check-ignore`, at most one `rev-parse` | | the harness passes a runner that answers `clear`; no assertion changes |
| G5u | S1 | Upstream's own `.gitignore` | `tests/unit/scripts/upstream-ignored-names.test.ts` (new) | N14, N15; AC-4 | ***real git**, `logs`: `.gitignore:26: logs/` and the four files*; each of N15's eleven names, written out | | — |
| G6 | S1 | `create:translation` acts on the answer | `create-translation-run` | N26, N36, N37; AC-5 | ***real git**, a rule for the brief to write*: whole GI1 with its own last line, nothing written; clear; not checked; failed; global; outer; each refusal of today together with an ignored target, git not started; the declaration ignored and the target not | | `attempt` passes the same runner; `commandCopy` becomes a repository and `command` runs in the isolated environment, so that the two T11 (28) assertions keep `err` as it is |
| G6t | TB5 | The commands themselves start git safely | `tests/unit/scripts/ask-git-commands.test.ts` (new) | N23; AC-4, AC-5, AC-6 | ***`create:challenge` as a command**, nothing injected*: the range's root holds a `git` that leaves a trace, `PATH` begins with the root, `core.fsmonitor` names a program that leaves another; a rule ignores what is asked about in all three, so that both calls happen; no trace, and the answer is the sound git's; the same for `create:translation` and `challenge:validate`; both calls carry `-c core.fsmonitor=false` (a recording `git` outside the range that passes them on); control: `git` by its bare name and without the option leaves both traces in the same fixture | | — |
| G7 | scan | The files keygen packs, by `lstat`, and the links in their place | `challenge-utils` | N30, N38, N39, N44; AC-6 | *a link to a file*; to a folder, to nothing, inside and outside, excluded by the built-in list and by `.fsignore`; `src` itself; `src/a`, `src/b` both to `.` within 10 s; a folder that cannot be listed; for a tree without links the same files as `scanSrcDirectory`. A link that a pattern for folders only names is left out when it points to a folder, and kept when it points to a file or to nothing | | — |
| G8a | S2 | No check reads through a link | `challenge-validate` | N38; AC-6 | every FIFO case runs in a process of its own with a limit of 10 s, and fails when the limit ended it, whatever was printed; *`src` a link, `flag.txt` behind it a FIFO*; `src` a link and `.fsignore` behind it a FIFO; `src/.fsignore` a link to a FIFO; the flag a link to a FIFO; `flag: sub/flag.txt` with `src/sub` a link and a FIFO behind it, and the same for the app; `challenge.yaml` a link to a FIFO: `name` and `git` only. The look at the links comes before the first check that reads `src/`; its result is printed after `structure` | ★ interpretation 1 | — |
| G8b | S2 | The check `git` | `challenge-validate` | N27–N32, N38, N39, N44–N46; AC-6 | ***real git**, untracked `logs`*: whole GI4; **real git**: `add -f`; `src/.env` and `src/debug.log` in a tracked challenge; an ignored `.fsignore`, app, flag; `__pycache__`, `runtime.wasm`; twelve ignored files, ten named, in order; `.fsignore` that cannot be parsed together with an ignored file and an ignored `__pycache__/x.pyc`: both checks fail, and only the first file is named; injected: `not checked` with each of its three reasons (passes); DM, SD on a line of its own, signal, timeout, no text, too much output, `EPIPE`, a bare repository's text, `rev-parse` failed (each fails, whole text); the global, outer and usual sentences; a translation; links and ignored files together, links with no git; `app` or `flag` outside `src/`; missing, dangling, and one that cannot be looked at; the other counts of N46; the position after `structure` | ★ interpretation 2; TQ6 | the file's own calls get a default runner that answers `clear`; no further assertion changes |
| G9 | S5, S6 | L1, the hook, the generator | `challenge-verify-L1`, `pre-commit-sh`, `redirects` | N33, N34; AC-6 | *the hook with an ignored `src/.env`*; `add -f`; an ignored `__pycache__/x.pyc`: goes through; an ignored translation: refused; an ignored link that is only in the working tree: refused; `src`, and a file below it, a link in the index: refused; a link that is not ignored and only in the working tree: goes through (today's S2); L1: `logs` untracked fails, `add -f` passes, a link fails, and its reason is `git` alone, without GI4's text; `redirects:generate` goes on. `pnpm build` goes on with an ignored challenge: stage 8 | ★ TQ8 | none; `runLintStaged` and the L1 runner take what runs git, and the in-process cases of both files pass one that answers `clear` |
| G9u | command | Upstream's four challenges | `challenge-validate` | N35; AC-6 | the command on a clone; **regression**, mutation: a rule that ignores one of their files | | — |
| W2 | S5 | A tracked source file that becomes a link is validated | `pre-commit-sh` | N33; AC-6 | *only that change: refused, naming the link*; with another change; `challenge.yaml` itself; a brief stays as H24 has it; the new listing fails: O5 | ★ TQ10 (a) | one case added to O5's table |
| W3 | S2, S5, S6 | A challenge's own folder that is a link (TQ11) | `challenge-validate`, `challenge-lint-staged`, `pre-commit-sh`, `challenge-verify-L1` | N33, N38; AC-6, and AC-3 for `dist` | *the declaration folder a link: `name` and `git` only, nothing read*; with a linked brief folder; a linked brief folder alone; `challenge.yaml` with one; `dist`; by real hooks: both folders new, `dist`, one linked translation folder added to a challenge that is there, its target changed, its deletion goes through, a FIFO behind both, `core.symlinks` false, `.gitkeep` | ★ TQ11 | the W1 case with both folders gains the exit status and the text; H20 and S40 commit another challenge (override) |
| G10 | CI | The Windows job runs the new files | `quality-gates.yml`, `upstream-only-jobs` | N14, N23, N48 | *a step of its own*, after the pinned ones, that runs `ask-git.test.ts` and `upstream-ignored-names.test.ts` and no existing file; the assertion on the step only upstream | | one assertion added, none changed |

**ADR-0011's six states**, for each path the ticket's code opens or writes:

| Path | absent | readable | unreadable | irregular | link | unknown |
|---|---|---|---|---|---|---|
| files `create:*` writes | written | collision, today | collision, today | collision, today | layout check (PL-E07), or the name rule for `dist` | today's texts (T15) |
| declaration of `dist`, for its number | left out | read | left out | left out, not opened | left out, not followed | left out |
| `.git` in the root | b | f, or DM (TQ4) | f, git's text | folder: git decides; FIFO: f | dangling: c | c, by injection |
| files under `src/` for the check `git` | app, flag: today's check | asked | asked, not opened | asked, not opened | GI4, not followed | not listed, as keygen |
| `src/.fsignore` | defaults | read | today's check fails, defaults | a FIFO still waits, as today | GI4, not read, defaults | as unreadable |
| the flag, for its length and shape | skipped | read | throws, as today | a FIFO still waits, as today | not read | as today |

**Only upstream** (`upstreamOnlySkipReason`, `upstreamOnlyTitle`): G5u, G9u, and G10's assertion. The same behaviour runs everywhere on a fixture's `.gitignore`.

**The machine's own settings.** Every case that runs real git, or a command that does, uses `isolatedEnv` (no `GIT_*`, a fixed global file, no system file) and `GIT_CEILING_DIRECTORIES` at the fixture's parent, but for N21 and N43, which want a repository above and set it one level up. The isolated environment also fixes `XDG_CONFIG_HOME` and names an empty `core.excludesFile`; one case puts `logs/` into an ignore file outside, by each of those ways, and shows that it does not reach the answer. What depends on the version of git is probed first, and a state that cannot be made is skipped and counted. For FIFOs and permissions no whole English sentence of git's is written into a test.

**Skipped where the machine cannot make the state**, and counted: links on Windows without the right; modes for root and on Windows; FIFOs on Windows; every "child" case and G6t on Windows, because a made-up git is a shell script and Windows takes only `git.exe`.

**Not verified on Windows, and said so in the record**: that the command returns in time after SIGKILL when git's own child holds the pipe; what `realpathSync.native` gives there for letter case, UNC and junctions, beyond the one junction of G2; UNC shares, another drive, `subst`; `core.fsmonitor`; the three commands themselves (G6t). The real `git.exe` case shows that one in the range's root is not started, and no more.

**Not by a unit test, but at stage 8**: N12; the parts of N13 that need a build or L3; the `pnpm build` of N34; one real wait of ten seconds; that `git-runner.mjs` changes in a comment only (a diff without comments, `create-wxl`'s tests, one `upgrade` from the packed package).

**Documents**: README pair (this ticket's part of X-1): `dist` cannot be a challenge's name, git's rules are asked, `pnpm docs:build` alone does not refuse, validating one challenge skips the numbering. Headers of `create-challenge.ts` and `create-translation.ts` (exit status 1). The two comments on finding git.

After the committee's answers, every string and row they change is read once more against the plan before the first test.

**Order**: P1–P11, then G1–G10, one commit or more for each group; stage 6 reads the two halves separately (TQ7).

## Coverage report (stage 5)

No coverage tool measures these scripts: **not measured**. In its place: every group was seen red first (exceptions under "偏離" in the Comments), and the mutations named here were run by hand in a throwaway clone.

| Seam | Tests | Measured coverage | Rows, AC | Evidence that the tests can fail | Uncovered, and why |
|---|---|---|---|---|---|
| name function, constant (P1) | `challenge-name`, create-wxl `layout-move` | not measured | N3, N4, N11; AC-2, AC-3 | red; mutation: one walk keeps its own spelling | — |
| S1, names (P2, P3) | `create-challenge-run`, `create-translation-run` | not measured | N1–N4; AC-2, AC-3 | red on the first case of each | — |
| S2, names (P4) | `challenge-validate` | not measured | N5; AC-3 | red; a second red for a folder without `index.md` | — |
| S3 (P5, P9) | `redirects-generated`, `name-rule-entries` | not measured | N6, N10, N13, N40; AC-3 | red; mutation: `dist` out of the constant fails all seven entries | N12 and the build and L3 of N13: stage 8 |
| numbering (P8a, P8b) | `challenge-numbers`, `create-challenge-run`, `challenge-validate` | not measured | N41, N47; AC-3 | N47 red; N41 regression, mutation: reserved names left out | — |
| hook, names and index (P7, W1) | `pre-commit-sh`, `challenge-lint-staged` | not measured | N7, N8, N9, N33; AC-3, AC-6 | red | a `dist` that is a submodule: known limit |
| create-wxl (P10) | `failures`, `publish` | not measured | N42; AC-3 | red by the written-out list | — |
| plain form, relayed text (G1) | `layout-error` | not measured | GI1–GI4; AC-4 | red | the wider set: T-0097 |
| which git, whose rule, the answer (G2–G4c) | `ask-git` | not measured | N16, N18–N23, N43, N48; AC-4 | red group by group; 22 mutations, 21 caught at once, the last after a case was added | see "Not verified on Windows" |
| S1, git (G5, G5u, G6) | `create-challenge-run`, `upstream-ignored-names`, `create-translation-run` | not measured | N14–N22, N24, N26, N36, N37, N43; AC-4, AC-5 | red on the first case of each | the second half of N37 is held by two cases, not one |
| the commands and TB5 (G6t) | `ask-git-commands` | not measured | N23; AC-4–AC-6 | the control leaves both traces | Windows |
| scan, links, the check `git` (G7, G8a, G8b) | `challenge-utils`, `challenge-validate` | not measured | N27–N32, N38, N39, N44–N46; AC-6 | red; three mutations caught | N45's half in T-0096 |
| L1, hook, links (G9, G9u, W2, W3) | `challenge-verify-L1`, `pre-commit-sh`, `challenge-lint-staged` | not measured | N33–N35, N38; AC-6 | red; W3 and the review's fixes were seen red on the code of `306e3c1` (20 cases) | N34's `pnpm build`: stage 8; the hook's limits under N33 |
| CI (G10) | `upstream-only-jobs` | not measured | N14, N23, N48 | red | — |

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

**2026-12-29，委員會第九次會議（由 master 轉述）。** 主席、opus、astra、sol 四位出席，neon 因配額用完缺席。決議與原文在 `committee/session9/`。TQ1–TQ6 照建議並加修正，TQ7 不拆，TQ8 刪掉覆寫表的 S2；七個解讀都同意，各有附帶要求。計畫與 spec（第 6 版）已照決議修訂，自審在 `review/disposition-revision-6.md`。

| 決議第三節的修正 | 落在哪幾列 |
|---|---|
| 1 掛名的矩陣列 | N43：G4a、G4b、G5；N34：G9，`pnpm build` 移到第 8 階段；N33：G9；N39：G8b；N15：G5u；N32：G8b；N16、N21：G4a、G5；P8a 改標回歸 |
| 2 全過卻違規 | (a) G8a；(b) W1、W2，等委員會；(c) G6t；(d) P8a；(e) G4b、G4c |
| 3 假 git 與真 git 的落差 | 標明「real git」與「child」的 G4a、G4b、G5、G6、G8b；`GIT_INDEX_FILE` 與負例在 G4a；時限由 `askGit` 的參數注入 |
| 4 老師的機器 | 「The machine's own settings」一段；G6 的 `command`；G8b 的預設回答；G10 的斷言只在上游 |
| 5 Windows | G2 的真 `git.exe` 與 junction；略過清單加上 child；未驗證清單；G5u 自成一檔 |
| 6 兩句自述 | 計畫開頭的「Existing tests」 |

N45 的後半（內容分析不看 `src/` 之外的 app、flag）交給 T-0096：D21 的內容分析由它改，這裡還沒有東西可以測。用 `tickets.md` 既有的「分段」表記錄，這張票仍然認領這一列，T-0096 認領的列不變，只在它的 Notes 加一句。

**2026-12-29，委員會第十次會議（由 master 轉述）。** 四位出席，neon 缺席。TQ9 選 A、TQ10 (a) 與 (b) 都選 A，4：0；決議與原文在 `committee/session10/`，spec 升為第 7 版，自審在 `review/disposition-revision-7.md`。

| 決議第二節 | 落點 |
|---|---|
| 1 N32 | G8b |
| 2 N33、N39 | G9、G8b |
| 3 隔離 | G9（兩個入口可注入）、「The machine's own settings」（污染對照） |
| 4 安全啟動 | G6t、略過清單、未驗證清單 |
| 5 真的子行程 | G4b、G4c |
| 6 FIFO | G8a 開頭；名稱那一半的兩個 FIFO 案例本來就是獨立行程，被時限終止時狀態不符，判為失敗 |
| 7 矩陣的出口 | N23、矩陣的「Stage 8」 |
| 8 兩次呼叫分流 | 「Asking git」、G4b |
| 9 已知限制 | 「Known limits」 |
| 10 被忽略的連結 | N33、G9、第 6 版自審的更正 |
| 11 不一致 | P10、`tickets.md`、AC-6、D7 |

TQ9 的條件：1、2 在 `isInIndex` 與 W1；3 沿用 `indexPaths()`，TB5 已改；4、5 在 W1（fixture 改成 stage，另外可以注入路徑清單）；6 在覆寫表；7 在 README；8 就是 W1 放進名稱那一半。

**2026-12-29，委員會第十一次（Q5）與第十二次會議（TQ11），由 master 轉述。** TB1 補上「測試啟動的 git 不在保護內」。TQ11 選 A，5：0（neon 這次出席）：驗證函式與 hook 都補，說明頁資料夾一併納入。委員讀碼推得的「既有題目只新增一個翻譯資料夾的連結會通過 hook」已實測，**成立**（`efd25c3` 與 `306e3c1` 都是結束碼 0、commit 成立）。原文在 `committee/session12/`，spec 升為第 8 版。

**第 6 階段。** 三份審查（規格兩半、標準）沒有高嚴重度；原文 `review/code-review-T-0094.md`，逐項處置 `review/disposition-T-0094.md`。這一輪的修正先改程式才寫測試；補救方式是把新測試放到 `306e3c1` 的程式上跑：20 個案例變紅，符合預期。

**偏離計畫。** G2 到 G4 的模組先寫好，再以「函式只丟錯誤」的版本逐組看紅；`EPIPE` 在 128 時另外用注入固定，因為真的子行程不保證每次都發生。

**第 6 階段第二輪與第 7 階段。** 第二輪 code review 看 `306e3c1..c3fd447`：沒有高嚴重度，三項 medium 都已修（`79e1eca`），原文 `review/code-review-T-0094-round-2.md`。安全審查 `review/security-T-0094.md`：兩位審查者，沒有達到報告門檻的項目；原文 `review/security-T-0094-raw.md`。

**第 8 階段。** `review/stage-8-T-0094.md`，HEAD `c3fd447`。之後的 `79e1eca` 只改 hook 在 `core.symlinks=false` 時的說法、連結排序與註解，沒有重做第 8 階段。RP0 (a)、(b) 在同一份檔案，(c) 看 PR 的 CI。

**給後面三張票的介面**（以程式為準）：
- 名稱：`.vitepress/challenge/challengeName.ts` 的 `RESERVED_NAMES`、`challengeNameFault`、`reservedNameText`（NM1）、`renameText`（NM3）。
- 印外來文字：`.vitepress/layout-error.ts` 的 `plainForm`、`relayedText`；跳脫集合只在 `escapeCodePoints` 用到的兩個判斷裡，T-0097 改那裡。
- 問 git：`scripts/ask-git.ts` 的 `askGit`、`findGit`、`whoseRule`、`refusalText`（GI1、GI2）、`notCheckedText`（GI3）、`ignoredText`、`NOT_THIS_RANGES`（SD）；GI4 在 `challenge-validate.ts` 的 `gitCheck`、`linkText`。
- 來源檔與連結：`scripts/challenge-utils.ts` 的 `scanSourceFiles`；`scripts/challenge-numbers.ts` 的 `challengeFolderNames`、`indexPaths`、`indexLinks`。
- `runLintStaged(root, slugs, paths?, git?, linkFolders?)`、`validateChallenge(root, slug, primary?, git?)`、`makeDefaultRunners({ git })`。

**2026-12-29，委員會第十三次會議（PR 的獨立審查），由 master 轉述。** 第一輪四位、第二輪五位出席；原文在 `committee/session13/`，spec 升為第 9 版，自審 `review/disposition-revision-9.md`，採用前的量測 `review/measure-T-0094-session-13.md`。

| 項 | 落點 |
|---|---|
| TQ12 | 追認；規格拿掉「等追認」 |
| V5 隱藏的連結 | `validateChallenge` 的 `indexLinks`；三個案例先紅。V6 的情況也跟著一起處理 |
| V7 `.git` 的說法 | `UNUSABLE` 與「看不到」兩句，先紅 |
| V8 `GIT_DIR` | 先紅；hook 情境量過，沒有衝突 |
| V9 pathspec 變數 | 四個案例先紅 |
| V10 預設的上限 | 本來就是綠的回歸測試；主席的改壞方式與 `maxBuffer` 的同類改法都會變紅 |
| V13 | `review/stage-8-T-0094.md` 最後一節 |
| K1、K3 | `candidate-tickets.md` |
| K4、V11、V12 | T-0099 |

### 2026-12-29 — 落地

- **合併**：[PR #141](https://github.com/BrowserLaboratory/wxl-platform/pull/141) 以 squash 合併到 `main`，commit `0c064f351e2f3c256a260219d01f4c8d6c44a25f`，時間 2026-12-29T07:15:16Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `e38b8dbea676175d94e94ee7293b3f63459d538f`。分支從 T-0093 之前切出，所以兩個 commit 的 tree 不直接相等；把 head 併入合併當時的 `main`（`40825aa`）得到的 tree，與 `0c064f3` 的 tree 都是 `f1fe601e6beba7cfa4d197f68030cd4dd0b2dfc6`（`git merge-tree --write-tree 40825aa e38b8db`、`git rev-parse 0c064f3^{tree}`）。
- **CI，也是 RP0 (c)**：`e38b8db` 的 10 項檢查全部通過（Quality Gates 是 run 52469307598）。`test` 是 162 個檔案、8321 通過、9 略過、0 失敗；Windows job 的 `ask-git.test.ts` 與 `upstream-ignored-names.test.ts` 共 92 通過、32 略過。合併後 `main` 的那次 CI（run 52471164162）寫這段時還在跑。
- **AC-4 保持未勾**：N14–N24、N43、N48 都有證據；同一條還包含 N25，由 T-0097 收尾時一起勾。AC-6 已勾，但 N45 的「不由內容分析檢查」由 T-0096 做。
- **接下去的事**：T-0095 與 T-0096 不再被這張票擋住；第十三次決議另開的 T-0099 等 T-0096。候選事項在 `candidate-tickets.md`。
- **仍然存在的缺口**：見 PR 描述的「已知未修與沒有涵蓋」與規格的 "Known limits"、N33。
- 票改為 `done`。
