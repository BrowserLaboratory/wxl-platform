---
id: T-0084
title: "The redirects generator gives the file for a given locale, refuses links, and ships in create-wxl"
epic: 0011-choosing-the-primary-locale
status: done
blocked_by: []
---

## Context

Nothing calls these parts yet, so they go first (0010's retrospective, item 3). `scripts/generate-redirects.ts`
always reads the primary locale from `range.json`, writes through symbolic links, and cannot run in a
fresh range because `yaml` is not installed there. The prototype behind D10 measured the packaged copy.

**Gate lifted: D10 is settled as option A** (the user, 2026-12-26; see Comments).

**Decisions to show the user, and have confirmed, before implementing:** D10 (settled: option A), D11, D12, D24.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.3. L13's `create:translation` case is asserted in T-0086 and its fork:init case in T-0088, where those commands exist. L8's last clause (the import itself failing: CW-E16) and `loadRedirects()` are T-0087's (revision 4.1).

## Deliverable

`redirectsFor(root, primary)` returns the file's text without writing. It and `writeRedirects` refuse a
link (D24). `prepareDist` writes the type-stripped copy with its hashes, step 2 checks them, and the
publish check covers them. What create-wxl creates does not change yet.

## Files

`scripts/generate-redirects.ts`, `create-wxl/src/publish.mjs`, `create-wxl/src/run.mjs`, `create-wxl/bin/create-wxl.mjs`; tests: `redirects-generated.test.ts`, `create-challenge-run.test.ts`, `publish.test.mjs`, `run-preflight.test.mjs`, `create-wxl/test/helpers/deps.mjs`; and, found by the test plan, `bin.test.mjs` and `helpers/publish-fixture.mjs`.

**Shares files with:** T-0087 (`run.mjs`, `helpers/deps.mjs`): ordered by `blocked_by`. None with T-0085, so the two can run at the same time.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [x] AC-5: L1 only; T-0087 closes AC-5 with L2–L5
- [x] AC-6: L6–L9 (closed here; L8's failing import is T-0087's)
- [x] AC-18: L13 (closed here)
- [x] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

No V row. Terminal, throwaway clone: `pnpm redirects:generate` with `platform/public/_redirects` as a link exits 1 and leaves the target alone; a create from the packed tarball gives the same files as before.

## Test plan (stage 5)

**Status: approved by the master session on 2026-12-27 under the user's standing authorization; the user
has not read this table.** Written 2026-12-26 on
`tickets/T-0084/redirects-generator-for-a-given-locale` (base `f2fc36f`), from `spec.en.md` and
`traceability.md` revision 4.2. The second draft answers the master session's list M-1 to M-11
(Comments). Rows 24 and 25 follow the user's answers of 2026-12-27.

The six claimed rows (L1, L6, L7, L8, L9, L13) become the 25 table rows below, in 9 `/tdd` cycles.
"Red" says what makes the test fail: **first** means it fails on the code as it stands when its cycle
begins; **mutation** means it passes as soon as its cycle's code exists, so it is shown to fail by the
named change, applied and reverted (platform-notes: apply it with Python and confirm that the file changed).

Files: **G** `tests/unit/site/redirects-generated.test.ts`; **CC**
`tests/unit/scripts/create-challenge-run.test.ts`; **P** `create-wxl/test/publish.test.mjs`; **R**
`create-wxl/test/run-preflight.test.mjs`; **B** `create-wxl/test/bin.test.mjs`. G and CC run in the root
suite, which ranges run too, so they use temporary trees only. P, R and B exist only upstream.

### Test plan table

| # | Cycle | Seam | Test intent | Scope | Acceptance criterion (input → observed) | Boundary conditions | Red |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 0010-S24 | L1: the text for a given primary locale | unit; G; temporary tree | `redirectsFor(root, P)` is byte-equal to `generateRedirects(root)` on a second, identical tree whose `range.json` names `P` (AC-5) | `P` = `en`, `zh-TW` × `range.json` absent, or naming the other locale; the tree has a challenge in both locales, one only in each, a page and a folder of pages (old-address rules), and both home pages, because `generateRedirects` makes no layout check | first: no such export. Mutation: read `range.json` instead of using `P` |
| 2 | 1 | 0010-S24 | L1: nothing is written | same | paths, bytes and modification times of the whole tree are the same after the call | `_redirects` holding sentinel bytes; `platform/public/` missing (the text is still returned, and the folder is not made) | mutation: write the file, or make the folder, before returning |
| 3 | 1 | 0010-S24 | L1, D11: the layout check comes first, for the given `P` | same | throws PL-E08 on a page outside the locale folders; throws PL-E10 naming `platform/en/index.md` for `en` on a tree that has only the zh-TW home page, and returns the text for `zh-TW` on it | `range.json` absent, so checking the recorded locale instead of `P` would pass | first: row 1's smallest code has no layout check. Mutation: pass the recorded locale to it |
| 4 | 2 | 0010-S24 | L13: `_redirects` is not a regular file | unit; G; POSIX for links | `writeRedirects` and `redirectsFor` each throw `redirects: platform/public/_redirects is not a regular file`; the target's bytes are unchanged; a dangling link's target is not created | a link to a file outside `platform/`; a relative link to a file in the same folder; a dangling link; a directory | first: today `writeRedirects` writes through both kinds of link (measured, Comments) and gives `EISDIR` for the directory. Mutation: `stat` or `existsSync` instead of `lstat` |
| 5 | 2 | 0007-S4 | L13: `create:challenge`, `_redirects` a link or a directory | unit; CC | status 2; stderr holds W1 and D24's text; the scaffold stays; `_redirects` is still the same link (`lstat`, `readlink`) and its target, read at its own path, is unchanged (Notes 10) | the directory case **replaces 0007 C09's fixture** (Notes 1) | first: status 0 and the target overwritten; for the directory, `EISDIR`'s text |
| 6 | 2 | 0007-S4 | 0007 C09's intent is kept: the write itself fails | unit; CC; POSIX, skipped as root | status 2; stderr holds W1 and the write's own error, measured as the existing test does | `_redirects` a regular file of mode 0444 | mutation: swallow the write error |
| 7 | 3 | 0010-S24 | L13: `platform/public` is not a directory | unit; G; links as row 4 | both functions throw `redirects: platform/public is not a directory`; the linked folder gains no file | a link to a folder that holds a regular `_redirects`; a link to an empty folder; a dangling link; a regular file; a link on a tree that also has a page outside the locale folders gives PL-E08 (Notes 4b) | first: today the first two are written through. Mutation: check only `_redirects`. The PL-E08 case is green from the start; its mutation puts D24's check before the layout check, once in each function |
| 8 | 3 | 0010-S24 (command line) | L13: `redirects:generate` | G; the script spawned with `--root`, as the existing S11 case | exit 1; the first stderr line is D24's text; stdout is empty; the target is unchanged | `_redirects` a link; `_redirects` a **directory**; `platform/public` a link; `platform/public` a **dangling** link; control: `platform/public` missing keeps `platform/public not found under <root>` | first: exit 0 for `_redirects` and `platform/public` as links to something that exists; the directory gives `EISDIR`'s text; the dangling one prints `platform/public not found` because the command asks `existsSync` first (measured) |
| 9 | 3 | 0007-S4 | L13: `create:challenge`, `platform/public` a link | unit; CC | as row 5, with the other text; `platform/public` is still the same link, and the folder it names is unchanged, both checked as in row 5 | — | first: status 0 |
| 10 | 3 | 0010-S24 | D24's limit: only the two named functions refuse | unit; G | `generateRedirects(root)` still returns the text on a tree whose `_redirects` is a link | the hook and the committed-file guard use this path | mutation: put the check in `generateFor` |
| 11 | 4 | 0005-S2 | L6: the package holds the stripped generator | integration; P; Node >= 22.13 | the files under `dist/redirects/` are exactly the seven literal paths of Notes 3; each one's text is `stripTypeScriptTypes` of its source with only its literal list of specifiers changed; `source.json` equals the schema, `redirectsFiles`' keys are that list in UTF-16 order and each value is the SHA-256 of the file read back | keys use `/` on Windows; a stale file under `dist/redirects/` is gone (a guard: `prepareDist` already removes all of `dist/` first); the string `'generate-redirects.ts'` in the direct-run test is **not** rewritten; the existing `toStrictEqual` on `source.json` gains the field | first: no `dist/redirects/`. Mutation: replace every `.ts'`; for the stale file, drop the `rm` of `dist/` |
| 12 | 4 | 0005-S2 | L6: the copy runs and gives L1's text | same; a child `node` without flags, its working directory elsewhere | for each listed locale, `redirectsFor` of the copy, imported by `file:` URL, equals the real `.ts` generator's `generateRedirects` on the fixture tree with `range.json` naming that locale | the tree is the fixture repository's; `yaml` resolves from the package's `node_modules`; both home pages exist | first. Mutation: leave one specifier as `.ts` |
| 13 | 4 | 0005-S2 | L6, L13 on Windows: the copy refuses a link | same; every OS of `fork-init-cross-os` | the copy's `redirectsFor` throws `redirects: platform/public is not a directory` when `platform/public` is a junction (`symlink(…, 'junction')`; a plain link elsewhere) | the root suite does not run on Windows, so this is the only Windows evidence for D24 | mutation: `stat` instead of `lstat` |
| 14 | 4 | 0005-S2 | L6: the set is what remains after stripping | same; one fixture, sources rewritten per case | `import type { Z } from './only-types.ts'` added to `scripts/challenge-numbers.ts` adds no entry; `import { type Z } from './only-types.ts'` adds `scripts/only-types.mjs`, because stripping leaves `import { } from` (measured). A relative re-export, `export { z } from './more.ts'` or `export * from './more.ts'`, adds `scripts/more.mjs`, its specifier is rewritten, and it is not X10 | both type-only forms; both re-export forms, one at a time | mutation: walk the unstripped source; for the re-exports, look for `import` statements only |
| 15 | 4 | 0005-S2 | L6: npm packs them | same; `npm pack --dry-run --json --ignore-scripts`, its cache in a temporary folder | the listed paths include every key of `redirectsFiles` under `dist/redirects/`, `.vitepress/` ones included | `shell: true` on Windows for `npm.cmd`, with constant arguments; a guard only: `files` already names `dist` | mutation: narrow `files` to `dist/*.mjs` |
| 16 | 5 | 0005-S2 | L7: an unexpected import | integration; P; one fixture, `scripts/challenge-numbers.ts` rewritten per case | throws `PublishError` with `checks` equal to `['X10']`; `dist/` does not exist; `CHECK_EXPLANATIONS.X10` exists and is in the message | `from 'tar'` (a real dependency of create-wxl, so it would resolve); `from 'fs'`; `from 'yaml/util'`; `from './x.js'`; `from './x.json'`; side-effect `import 'tar'`; `export * from 'tar'`; an import over several lines; a second statement on the same line. Controls: `import type … from 'tar'` and a comment holding `from 'tar'` pass | first: no X10. Mutation: write the files before the walk ends |
| 17 | 6 | 0005-S1 | L8: step 2 checks the generator's copies | unit; R | CW-E13, exit 1, stdout empty, no write call, no download, tree unchanged | an altered file; a missing file; the **second** entry altered; a value that is not a string; `redirectsFiles` absent, `null`, `{}`, an array, a string; without `scripts/generate-redirects.mjs` (its other entries valid) | first: each run goes on past step 2 |
| 18 | 6 | 0005-S1 | L8: in every mode | unit; R | row 17's result for one altered file | create with setup flags; `--no-setup`; `upgrade` | first. Mutation: check only when creating |
| 19 | 6 | 0005-S1 (the `bin`) | L8: the real `bin`, and the generator is not imported | integration; B; spawned with control (d)'s argv, `['already-here']` naming an existing file | the copy altered to write a marker to stderr when it is loaded: stderr is exactly CW-E13's line in each language, exit 1; the copy removed: the same. Control (d), which exists: an intact package still reaches CW-E04 | the marker makes "not imported" observable although nothing calls the generator yet; with this argv neither the red run nor a mutation reaches the download | first: CW-E04 from step 4. Mutation: import the copy beside the engine |
| 20 | 7 | 0005-S2 | L9: X8, the copies | integration; P; one release, `dist/` restored per case | `checks` equals `['X8']` | a copy altered; a copy missing; an extra file; an entry and its file both removed; an extra file with an entry; `redirectsFiles` absent; a copy that throws when loaded | first: all pass today. Mutation: compare with the record only, not with the set `prepareDist` gives at `HEAD`; for the missing copy, run X8 after X7 |
| 21 | 8 | 0005-S2 | L9: X7, the default locale's file | integration; P; the committed tree changed, then a new release | `checks` equals `['X7']` | `_redirects` with one rule removed; with only its last newline removed; missing; `platform/zh-TW/index.md` deleted and `_redirects` left as it was, so the default's own `redirectsFor` throws (PL-E10) while the file still equals the text | first. Mutation: catch the default's error and skip the comparison |
| 22 | 8 | 0005-S2 | L9: X7, every other listed locale | same | `checks` equals `['X7']` when `platform/en/index.md` is deleted and `_redirects` still equals the default's text | the default passes, so only the second clause can fail it | first. Mutation: check the default only |
| 23 | 9 | 0005-S2 | L9: a good release still passes | P | the existing "passes when X1–X9 all hold" (both tag kinds) and the CI checkout shape (0009 K12) pass, with the generator's sources and a platform tree in the fixture | both suites' other cases stay green | mutation: compare with the text for `en` |
| 24 | 7 | 0005-S2 | L9: X8 compares the copies' contents with `HEAD`, not only hashes and names | as row 20 | `checks` equals `['X8']` | a generator copy altered and its hash updated to match (the engine keeps 0005's check: no case) | first: passes today |
| 25 | 5 | 0005-S2 | L7: X10's stricter cases (revision 4.2) | as row 16 | `checks` equals `['X10']`; no `dist/` | a relative `.ts` that does not exist; one outside the repository; `import('tar')`; `import('node:fs')` | first |

### Cycles

| Cycle | Rows | Code it ends with |
|---|---|---|
| 1 | 1–3 | `redirectsFor` exported; the comments that say no export takes the locale changed (traceability, "Overridden contracts") |
| 2 | 4–6 | the `_redirects` half of D24 |
| 3 | 7–10 | the `platform/public` half, and the command line's order |
| 4 | 11–15 | `prepareDist` writes `dist/redirects/`; the publish fixture gains the generator's sources and a small platform tree |
| 5 | 16, 25 | X10 |
| 6 | 17–19 | step 2's check, `deps.packageDir` in `bin`, and `helpers/deps.mjs`'s default package folder |
| 7 | 20, 24 | X8's part about the copies, placed before X7 |
| 8 | 21, 22 | X7; the hand-built archive of the symbolic-link test gains a platform tree (Notes 7) |
| 9 | 23 | no code: the whole create-wxl suite and the affected root files, once |

Inside a cycle each case is still one test, then its code.

### Notes on the plan

1. **0007 C09 changes.** Its fixture makes `_redirects` a directory and expects the write's own error.
   D24 refuses the directory before the write, so that expectation cannot hold. Traceability
   revision 4.1 lists the change. Row 5 takes the directory, and row 6 keeps the write failure.
2. **L8's last clause cannot be tested here.** "The failing import: CW-E16, as L4" needs a caller of
   `loadRedirects()` and the CW-E16 text; both are T-0087's (`messages.mjs` is not in this ticket's
   files). The plan leaves `loadRedirects` itself to T-0087 too, because nothing here could turn a
   test of it red. Settled 2026-12-26; `tickets.md` and L8 say so since revision 4.1.
3. **The seven files**, under `dist/redirects/`: `.vitepress/challenge/shortLink.mjs`,
   `.vitepress/layout-error.mjs`, `.vitepress/locales.mjs`, `.vitepress/primary-locale.mjs`,
   `.vitepress/source-layout.mjs`, `scripts/challenge-numbers.mjs`, `scripts/generate-redirects.mjs`.
4. **Readings of the spec.** Settled: (a) X8's part about the copies runs before X7 uses them, because
   in numeric order a missing copy would be reported as X7, against L9 (revision 4.1). (b) The layout
   check runs before D24's: D11 names it first, and `writeRedirects` keeps D19's order.
   Settled by the user on 2026-12-27 (Comments): (c) X8 compares the generator's copies with `HEAD` by
   content (row 24), and not the engine. (d) X10 also covers a relative import that does not exist or
   leaves the repository, and every dynamic `import()` (row 25). D11, D12 and D24 are confirmed.
5. **Not tested, and why.** `create:translation` and fork:init (L13) are T-0086's and T-0088's. A link
   put in place between the check and the write is not caught. A hard link is a regular file to
   `lstat`. `pnpm redirects:generate` itself, rather than the script it runs, is stage 8's.
6. **Links on Windows.** A junction needs no privilege, and `run-target.test.mjs`'s junction cases
   already show `lstat` calling one a symbolic link on `windows-latest`. A link to a file needs a
   privilege there, so rows 4, 5, 7 and 9 skip their link cases on `win32`; the directory and
   regular-file cases do not skip.
7. **Existing tests and helpers that must change**, beyond the ticket's Files list:
   `helpers/publish-fixture.mjs` (cycle 4: without the generator's sources `prepareDist` fails, and
   with it every publish and `bin` test); `bin.test.mjs`'s `distSnapshot`, which reads each entry of
   `dist/` as a file and so fails on the new folder `dist/redirects/` (cycle 4: make it recursive);
   `publish.test.mjs`'s exact `source.json`; `create-challenge-run.test.ts`'s C09.
   `publish.test.mjs`'s "fails naming X7 (a symbolic link entry …)" builds its archive by hand without
   `platform/`, so in cycle 8 its control would fail, and its hostile case could fail for the wrong
   reason: `pristineEntries` gains the fixture repository's own `platform/` files, its two home pages,
   its challenge and its `_redirects`, read from the fixture by one helper. The fixture writes that
   `_redirects` with the real `.ts` generator, not with the packed copy under test.
   `helpers/deps.mjs` gives every `run` test a default package folder: a stub file and its computed
   hash, not a copy of the generator, so a change to the generator cannot break those tests. It is made
   in a temporary folder when the module loads, as `DEFAULT_HOME` is, and never committed: both
   `.gitignore` files ignore a `dist/` at any depth, so a checkout would not have it.
8. **Order inside `prepareDist`.** It writes the engine early and does not clean up on an error, so
   the walk over the generator's imports has to finish before anything is written to `dist/`. The
   walk is one helper that `checkPublish` calls too, without writing. `checkPublish` runs it on the
   working tree's sources after X4, which has shown the tree to be clean at `HEAD`, and does not call
   `archive()` for it: "calls archive() with the already-resolved commit and name" allows one call.
9. **Stage 8, proposed additions:** the packed copy's `redirectsFor` for each listed locale on
   `git archive HEAD` of the real repository (X7's new half otherwise first runs on a release tag), and
   `docs/agents/release.md`'s RP0, which applies to a ticket that changes `create-wxl/`.
10. **Links in `create-challenge-run.test.ts`.** Its `snapshot()` reads every entry that is not a
    directory, so a link to a folder gives `EISDIR` and a dangling one `ENOENT` (measured). Rows 5 and
    9 therefore check the link with `lstat` and `readlink` and read the target at its own path; they
    do not call `snapshot()` on a tree that holds a link.

## Coverage report (stage 5)

Written 2026-12-27 at `667532a`. No coverage provider is installed (OQ-009; the user's answer of
2026-12-27 keeps "not measured" with red and mutation records).

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0010-S24, `redirectsFor`, `writeRedirects`, the command | `redirects-generated.test.ts`: 8 tests for L1 and D11, 24 for L13 | not measured | AC-5 (L1), AC-18 | a link put in place between the check and the write; the links on Windows, which row 13 covers for `platform/public` only |
| 0007-S4, `create:challenge` | `create-challenge-run.test.ts`: 3 tests for L13, 1 for the write failure (C09) | not measured | AC-18 | the write failure on Windows and as root |
| 0005-S2, `prepareDist` | `publish.test.mjs`: 13 tests for L6, 21 for L6's walk and L7 | not measured | AC-6 | — |
| 0005-S2, `checkPublish` | `publish.test.mjs`: 8 tests for X8, 5 for X7, and the tests of a good release | not measured | AC-6 | the real release archive: stage 8 |
| 0005-S1, `run` | `run-preflight.test.mjs`: 13 tests for L8 | not measured | AC-6 | CW-E16 (T-0087) |
| 0005-S1, the `bin` | `bin.test.mjs`: 4 tests for L8 | not measured | AC-6 | — |

Suites: `pnpm --dir create-wxl test` on Node 24.22.3 (JSON reporter): 46 files, 1298 passed, 0 failed,
2 skipped (both existed before: a Windows-only case and a case-insensitive file system). On Node
22.22.3 the three changed create-wxl files give 238 passed, and the three redirects and
create-challenge files 280 passed. On Node 24 the latter with `tests/pre-commit-sh.test.ts` give 542
passed. The full root suite is in the stage 8 record.

### Red, then green

The commits are on this branch, one per cycle. **Deviation from `/tdd`:** inside a cycle, the cases of
one table row were written together and run red together, not one test at a time.

| Cycle | Red on | Green in |
|---|---|---|
| 1 | row 1: 4 failed, `redirectsFor is not a function`; row 3: 2 failed, nothing thrown | `531b908` |
| 2 | rows 4, 5: 10 failed (written through, or `EISDIR`'s text) | `f7b25fd` |
| 3 | rows 7–9: 11 failed; row 8's directory case was green already, from cycle 2 | `0aa8211` |
| 4 | rows 11, 12: 12 failed, no `dist/redirects/` | `49b1182` |
| 5 | rows 16, 25: 13 failed; then 2 more, added because the first version let an import with a comment in its braces through | `59ad5a9` |
| 6 | rows 17–19: 17 failed; the `bin` cases stopped at CW-E04, without a download | `46cc950` |
| 7 | rows 20, 24: 8 failed, no error | `7c45b7e` |
| 8 | rows 21, 22: 5 failed, no error; with the code, the symbolic-link test's control failed as M-1 foresaw, and was given a platform tree | `667532a` |
| 9 | no code: the suites above | — |

### Mutations

Each was applied with Python to the file named, the change confirmed, the tests run, and the file
restored byte for byte. `!` lines are the first error texts. Two entries are not evidence: "makes the
folder" failed for want of an import and was redone, and "default's error caught, comparison skipped"
survived because the loop over every locale still throws for the default, so the behaviour is the same;
the entry after it removes that too and fails. "Only with setup" made existing `bin` tests reach for the
network with the fixture's commit; it changed nothing there.

```text
c1 r1 reads range.json | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  3 failed | 5 passed | 135 skipped (143) | restored=True
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: for en, with range.json absent, gives what generateRedirects gives once range.json names it
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: for en, with range.json naming zh-TW, gives what generateRedirects gives once range.json names it
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: for zh-TW, with range.json naming en, gives what generateRedirects gives once range.json names it
c1 r2 writes the file | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 7 passed | 135 skipped (143) | restored=True
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: nothing is written, with _redirects holding other bytes
c1 r2 makes the folder | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  7 failed | 1 passed | 135 skipped (143) | restored=True
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > D11: the layout is checked for the given locale, not the recorded one
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: for en, with range.json absent, gives what generateRedirects gives once range.json names it
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: for en, with range.json naming zh-TW, gives what generateRedirects gives once range.json names it
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: for zh-TW, with range.json absent, gives what generateRedirects gives once range.json names it
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: for zh-TW, with range.json naming en, gives what generateRedirects gives once range.json names it
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: nothing is written, with _redirects holding other bytes
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > L1: nothing is written, with platform/public/ missing
c1 r3 recorded locale | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 7 passed | 135 skipped (143) | restored=True
    FAIL  tests/unit/site/redirects-generated.test.ts > redirectsFor (0010-S24; spec 0011 L1, D11) > D11: the layout is checked for the given locale, not the recorded one
c1 r2 makes the folder (redo) | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 7 passed | 135 skipped (143) | restored=True
    redirectsFor (0010-S24; spec 0011 L1, D11) > L1: nothing is written, with platform/public/ missing
    ! AssertionError: expected [ …(29) ] to deeply equal [ …(28) ]
c2 r4/r5 stat | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  7 failed | 188 passed (195) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a dangling link
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a link to a file outside platform/
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a relative link to a file beside it
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > _redirects a dangling link
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > _redirects a link to a file outside platform/
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > _redirects a relative link to a file beside it
    run: _redirects is not a regular file (0011 L13, D24) > a link: status 2, W1 with the refusal, the target unchanged
    ! AssertionError: expected +0 to be 2 // Object.is equality
    ! AssertionError: expected function to throw an error, but it didn't
c2 r4 existsSync first | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  2 failed | 193 passed (195) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a dangling link
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > _redirects a dangling link
    ! AssertionError: expected function to throw an error, but it didn't
c2 r6 swallow write error | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 43 passed (44) | restored=True
    run: _redirects cannot be written > ends with status 2 and W1 carrying the write error
    ! AssertionError: expected +0 to be 2 // Object.is equality
c3 r7/r9 check only _redirects | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  11 failed | 201 passed (212) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > platform/public a dangling link
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > platform/public a link to a folder that holds _redirects
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > platform/public a link to an empty folder
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > platform/public a regular file
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > the redirects:generate command > platform/public a dangling link: exit 1 with the refusal
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > the redirects:generate command > platform/public a link: exit 1 with the refusal
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > platform/public a dangling link
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > platform/public a link to a folder that holds _redirects
    (+3)
    ! AssertionError: expected '' to be 'redirects: platform/public is not a d…' // Object.is equality
    ! AssertionError: expected 'ENOENT: no such file or directory, op…' to be 'redirects: platform/public is not a d…' // Object.is equality
    ! AssertionError: expected +0 to be 2 // Object.is equality
c3 r7 D24 before layout, writeRedirects | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 211 passed (212) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > the layout check speaks first: a stray page and a linked platform/public give
    ! AssertionError: expected [Function] to throw error matching /^PL-E08:/ but got 'redirects: platform/public is not a d…'
c3 r7 D24 before layout, redirectsFor | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 211 passed (212) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > the layout check speaks first: a stray page and a linked platform/public give P
    ! AssertionError: expected [Function] to throw error matching /^PL-E08:/ but got 'redirects: platform/public is not a d…'
c3 r8 command asks existsSync | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 211 passed (212) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > the redirects:generate command > platform/public a dangling link: exit 1 with the refusal
    ! AssertionError: expected 'platform/public not found under /var/…' to be 'redirects: platform/public is not a d…' // Object.is equality
c3 r8 no _redirects check | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  12 failed | 200 passed (212) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a dangling link
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a directory
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a link to a file outside platform/
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > redirectsFor > _redirects a relative link to a file beside it
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > the redirects:generate command > _redirects a directory: exit 1 with the refusal
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > the redirects:generate command > _redirects a link: exit 1 with the refusal
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > _redirects a dangling link
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > writeRedirects > _redirects a directory
    (+4)
    ! AssertionError: expected '' to be 'redirects: platform/public/_redirects…' // Object.is equality
    ! AssertionError: expected 'EISDIR: illegal operation on a direct…' to be 'redirects: platform/public/_redirects…' // Object.is equality
    ! AssertionError: expected 'Error: platform/public/_redirects was…' to contain 'redirects: platform/public/_redirects…'
c3 r10 check in generateFor | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 211 passed (212) | restored=True
    _redirects is never written through a link (0010-S24; spec 0011 L13, D24) > generateRedirects, which writes nothing, still gives the text beside a link (the hook and the 
    ! Error: redirects: platform/public/_redirects is not a regular file
c4 r11 replace every .ts' | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  1 failed | 20 passed | 72 skipped (93) | restored=True
    prepareDist: the redirects generator (spec 0011 L6) > scripts/generate-redirects.mjs is its source, type-stripped, with only its relative imports renamed
    ! AssertionError: expected '/**\n * generate-redirects.ts\n *\n *…' to be '/**\n * generate-redirects.ts\n *\n *…' // Object.is equality
c4 r11 stale file kept | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  3 failed | 18 passed | 72 skipped (93) | restored=True
    prepareDist > throws D1 having removed dist/ and LICENSE first
    prepareDist > writes source.json, an importable fork-init.mjs and LICENSE, clearing stale dist first
    prepareDist: the redirects generator (spec 0011 L6) > writes exactly the generator and the modules it reaches, a stale file gone
    ! AssertionError: expected [ …(8) ] to deeply equal [ …(7) ]
    ! AssertionError: promise resolved "Buffer[ 115, 116, 97, 108, 101 ]" instead of rejecting
    ! AssertionError: promise resolved "Stats{ dev: 16777233, …(13) }" instead of rejecting
c4 r12 one specifier left .ts | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  6 failed | 15 passed | 72 skipped (93) | restored=True
    prepareDist: the redirects generator (spec 0011 L6) > .vitepress/primary-locale.mjs is its source, type-stripped, with only its relative imports renamed
    prepareDist: the redirects generator (spec 0011 L6) > .vitepress/source-layout.mjs is its source, type-stripped, with only its relative imports renamed
    prepareDist: the redirects generator (spec 0011 L6) > scripts/generate-redirects.mjs is its source, type-stripped, with only its relative imports renamed
    prepareDist: the redirects generator (spec 0011 L6) > the copy refuses a linked platform/public (L13, D24)
    prepareDist: the redirects generator (spec 0011 L6) > the copy runs under plain node and gives the real generator's text for en
    prepareDist: the redirects generator (spec 0011 L6) > the copy runs under plain node and gives the real generator's text for zh-TW
    ! AssertionError: expected '/**\n * generate-redirects.ts\n *\n *…' to be '/**\n * generate-redirects.ts\n *\n *…' // Object.is equality
    ! AssertionError: expected '// Primary locale (seam 0010-S1; D2, …' to be '// Primary locale (seam 0010-S1; D2, …' // Object.is equality
    ! AssertionError: expected '// The layout check (seam 0010-S2): `…' to be '// The layout check (seam 0010-S2): `…' // Object.is equality
c4 r13 stat | scripts/generate-redirects.ts | changed=True | exit=1 | Tests  1 failed | 20 passed | 72 skipped (93) | restored=True
    prepareDist: the redirects generator (spec 0011 L6) > the copy refuses a linked platform/public (L13, D24)
    ! AssertionError: expected '' to be 'redirects: platform/public is not a d…' // Object.is equality
c4 r14 re-exports ignored | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  2 failed | 19 passed | 72 skipped (93) | restored=True
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > a re-export by name packs the module and is renamed
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > a re-export of everything packs the module and is renamed
    ! AssertionError: expected [ …(7) ] to deeply equal [ …(8) ]
c4 r15 files narrowed (fixture copies this manifest) | create-wxl/package.json | changed=True | exit=1 | Tests  1 failed | 20 passed | 72 skipped (93) | restored=True
    prepareDist: the redirects generator (spec 0011 L6) > npm pack lists every copy, the dot-folder ones included
    ! AssertionError: expected [ 'LICENSE', …(2) ] to deeply equal ArrayContaining{…}
c5 r16 files written before the walk | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  15 failed | 23 passed | 72 skipped (110) | restored=True
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a built-in module without node:; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a dynamic import of a built-in module; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a dynamic import of a package; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a package other than yaml; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a re-export of a package; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a re-export the walk cannot read; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a relative .js file; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a relative .ts file outside the repository, though it exists; no dist/ is left
    (+7)
    ! AssertionError: promise resolved "Stats{ dev: 16777233, …(13) }" instead of rejecting
c4 r14/c5 r16 walk unstripped source | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  2 failed | 36 passed | 72 skipped (110) | restored=True
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > an import type of a module adds nothing
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > an import type of a package is not an import
    ! AssertionError: expected [ …(8) ] to deeply equal [ …(7) ]
    ! Error: ENOENT: no such file or directory, open '/private/var/folders/z3/gp_vxt9j4vv4gmf09pmkprvr0000gn/T/create-wxl-publish-BhEvHN/tar.ts'
c5 r25 existence not checked | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  1 failed | 37 passed | 72 skipped (110) | restored=True
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a relative .ts file that does not exist; no dist/ is left
    ! AssertionError: expected Error: ENOENT: no such file or directory,… { …(4) } to be an instance of PublishError
c5 r25 repository boundary not checked | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  1 failed | 37 passed | 72 skipped (110) | restored=True
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a relative .ts file outside the repository, though it exists; no dist/ is left
    ! AssertionError: expected undefined to be an instance of PublishError
c5 r25 dynamic import allowed | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  2 failed | 36 passed | 72 skipped (110) | restored=True
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a dynamic import of a built-in module; no dist/ is left
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a dynamic import of a package; no dist/ is left
    ! AssertionError: expected undefined to be an instance of PublishError
c5 r16 yaml subpath allowed | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  1 failed | 37 passed | 72 skipped (110) | restored=True
    prepareDist: the redirects generator's imports (spec 0011 L6, L7) > X10: a subpath of yaml; no dist/ is left
    ! AssertionError: expected undefined to be an instance of PublishError
c6 r17 only the generator checked | create-wxl/src/run.mjs | changed=True | exit=1 | Tests  3 failed | 112 passed (115) | restored=True
    the redirects generator's copies (spec 0011 L8) > a hash that is not a string -> CW-E13, exit 1, nothing written
    the redirects generator's copies (spec 0011 L8) > another module altered -> CW-E13, exit 1, nothing written
    the redirects generator's copies (spec 0011 L8) > another module missing -> CW-E13, exit 1, nothing written
    ! AssertionError: expected 'Next: cd range\nNext: pnpm install, t…' to be '' // Object.is equality
c6 r17 no required entry | create-wxl/src/run.mjs | changed=True | exit=1 | Tests  3 failed | 112 passed (115) | restored=True
    the redirects generator's copies (spec 0011 L8) > redirectsFiles an array -> CW-E13, exit 1, nothing written
    the redirects generator's copies (spec 0011 L8) > redirectsFiles empty -> CW-E13, exit 1, nothing written
    the redirects generator's copies (spec 0011 L8) > redirectsFiles without the generator -> CW-E13, exit 1, nothing written
    ! AssertionError: expected 'Next: cd range\nNext: pnpm install, t…' to be '' // Object.is equality
c6 r18 not for upgrade | create-wxl/src/run.mjs | changed=True | exit=1 | Tests  1 failed | 114 passed (115) | restored=True
    the redirects generator's copies (spec 0011 L8) > upgrade checks them too
    ! AssertionError: expected 'CW-E14: an unexpected error happened:…' to be 'CW-E13: the create-wxl package is bro…' // Object.is equality
c6 r18 only with setup | create-wxl/src/run.mjs | changed=True | exit=1 | Tests  27 failed | 88 passed (115) | restored=True
    bin > control (f): dist/ removed entirely, LANG=zh_TW.UTF-8 with --lang en still prints CW-E13 in zh-TW
    bin > control (f): dist/fork-init.mjs has a syntax error, LANG=zh_TW.UTF-8 with --lang en still prints CW-E13 in zh-TW
    bin > dist/ removed entirely (LANG=en_US) -> CW-E13
    bin > dist/ removed entirely (LANG=zh_TW.UTF-8) -> CW-E13
    bin > dist/fork-init.mjs altered (hash mismatch, via run step 2) (LANG=en_US) -> CW-E13
    bin > dist/fork-init.mjs altered (hash mismatch, via run step 2) (LANG=zh_TW.UTF-8) -> CW-E13
    bin > dist/fork-init.mjs has a syntax error (import fails, bin's own catch) (LANG=en_US) -> CW-E13
    bin > dist/fork-init.mjs has a syntax error (import fails, bin's own catch) (LANG=zh_TW.UTF-8) -> CW-E13
    (+19)
    ! AssertionError: expected 'CW-E07: downloading "https://codeload…' to be 'CW-E13: the create-wxl package is bro…' // Object.is equality
    ! AssertionError: expected 'CW-E07：下載 "https://codeload.github.co…' to be 'CW-E13：套件已損壞，請改用 npm create wxl@lates…' // Object.is equality
    ! AssertionError: expected 'CW-E08: the archive broke entry rule …' to match /^CW-E13/m
c6 r19 bin loads the copy beside the engine | create-wxl/bin/create-wxl.mjs | changed=True | exit=1 | Tests  2 failed | 113 passed (115) | restored=True
    bin > the redirects generator's copy altered, saying so when it is loaded (LANG=en_US) -> CW-E13, and it is not loaded
    bin > the redirects generator's copy altered, saying so when it is loaded (LANG=zh_TW.UTF-8) -> CW-E13, and it is not loaded
    ! AssertionError: expected 'LOADEDCW-E13: the create-wxl package …' to be 'CW-E13: the create-wxl package is bro…' // Object.is equality
    ! AssertionError: expected 'LOADEDCW-E13：套件已損壞，請改用 npm create wxl…' to be 'CW-E13：套件已損壞，請改用 npm create wxl@lates…' // Object.is equality
c6 r19 bin gives no packageDir | create-wxl/bin/create-wxl.mjs | changed=True | exit=1 | Tests  5 failed | 110 passed (115) | restored=True
    bin > control (d): dist/ intact, target an existing file -> CW-E04, not CW-E13, no network
    bin > the redirects generator's copy altered, saying so when it is loaded (LANG=en_US) -> CW-E13, and it is not loaded
    bin > the redirects generator's copy altered, saying so when it is loaded (LANG=zh_TW.UTF-8) -> CW-E13, and it is not loaded
    bin > the redirects generator's copy missing (LANG=en_US) -> CW-E13, and it is not loaded
    bin > the redirects generator's copy missing (LANG=zh_TW.UTF-8) -> CW-E13, and it is not loaded
    ! AssertionError: expected 'CW-E14: an unexpected error happened:…' to be 'CW-E13: the create-wxl package is bro…' // Object.is equality
    ! AssertionError: expected 'CW-E14：發生未預期的錯誤："The \"path\" argumen…' to be 'CW-E13：套件已損壞，請改用 npm create wxl@lates…' // Object.is equality
    ! AssertionError: expected false to be true // Object.is equality
c7 r20/r24 record only | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  3 failed | 115 passed (118) | restored=True
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > a copy altered and its hash updated to match
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > a file and its entry both missing
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > a file more, recorded
    ! AssertionError: expected undefined to deeply equal [ 'X8' ]
c7 r20 files not listed | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  1 failed | 117 passed (118) | restored=True
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > a file more than the record
    ! AssertionError: expected undefined to deeply equal [ 'X8' ]
c7 r20 copies not read | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  2 failed | 116 passed (118) | restored=True
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > a copy altered
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > the generator altered so that it throws when loaded
    ! AssertionError: expected undefined to deeply equal [ 'X8' ]
c8 r21 default's error caught, comparison skipped | create-wxl/src/publish.mjs | changed=True | exit=0 | Tests  123 passed (123) | restored=True
c8 r21 idem, and the loop skips the default | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  1 failed | 122 passed (123) | restored=True
    checkPublish X7: the release's _redirects (spec 0011 L9, D12) > the default locale's home page missing
    ! AssertionError: expected undefined to deeply equal [ 'X7' ]
c8 r22 default only | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  1 failed | 122 passed (123) | restored=True
    checkPublish X7: the release's _redirects (spec 0011 L9, D12) > another listed locale's home page missing
    ! AssertionError: expected undefined to deeply equal [ 'X7' ]
c9 r23 compared with en | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  44 failed | 79 passed (123) | restored=True
    checkPublish > calls archive() with the already-resolved commit and name, not a second derivation
    checkPublish > fails naming X7 (a symbolic link entry, with the P1-P4 files otherwise present)
    checkPublish > fails naming X8 (LICENSE gains a character)
    checkPublish > fails naming X8 (dist/fork-init.mjs altered after the fact)
    checkPublish > fails naming X8 (dist/source.json commit changed)
    checkPublish > fails naming X8 when the package LICENSE is missing
    checkPublish > passes when X1-X9 all hold (annotated tag)
    checkPublish > passes when X1-X9 all hold (lightweight tag)
    (+36)
    ! AssertionError: expected [ 'X7' ] to deeply equal [ 'X8' ]
    ! AssertionError: expected [ 'X7' ] to deeply equal [ 'X9' ]
    ! AssertionError: promise rejected "PublishError: X7 (the release's git archi… { checks: [ '…' ] }" instead of resolving
c7 r20 X8's part after X7 | create-wxl/src/publish.mjs | changed=True | exit=1 | Tests  3 failed | 120 passed (123) | restored=True
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > a copy missing
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > a file and its entry both missing
    checkPublish X8: the redirects generator's copies (spec 0011 L9) > the generator altered so that it throws when loaded
    ! AssertionError: expected [ 'X7' ] to deeply equal [ 'X8' ]
```

## Stage 6 review

Two `harness-reviewer` passes (Standards, Spec) on `f2fc36f..60cc7af`, 2026-12-27: 41 findings, none
high, 5 medium. Reports: `review/code-review-T-0084.md`; what was done about each:
`review/code-review-T-0084-disposition.md` (both under the spec's folder).

- **The walk over imports was replaced** (P-1). The patterns let `/* … */ import 'tar'` and
  `export { "}" as x } from 'tar'` through. Red: 5 of the new cases failed. Now Node's own parser lists
  the imports (`vm.SourceTextModule` in a child process), and reads the renamed copies once more.
- **Cases beyond the approved table**, all in rows 14 and 16: an import with a comment in its braces, an
  import after the end of a comment, a re-export under a string name, an import with comments inside
  that is packed, and a property named `import`.
- **Row 8's case "`_redirects` a link"** was green when cycle 3 began too, not only the directory's.
- **Mutations**, all 40 red on the code of this commit, `40/40`:
  `python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0084.py 1/4` (then `2/4`,
  `3/4`, `4/4`), each in its own copy of the checkout. The script holds every replacement; the log above
  is from the code of `667532a`.
- **Tests:** in `create-wxl/`, `npx vitest run test/publish.test.mjs test/bin.test.mjs
  test/run-preflight.test.mjs` gives 241 passed; `npx vitest run
  tests/unit/site/redirects-generated.test.ts`, 167. The runs quoted in the coverage report were the
  same create-wxl command on Node 22.22.3 (238), and `node node_modules/vitest/vitest.mjs run
  tests/unit/site/redirects-generated.test.ts tests/unit/site/redirects.test.ts
  tests/unit/scripts/create-challenge-run.test.ts` on Node 22.22.3 (280), and on Node 24.22.3 with
  `tests/pre-commit-sh.test.ts` added (542).
- **Self-check of revisions 4.1 and 4.2** (`docs/agents/review.md`): X8's part before X7 changes only
  which id a broken copy gets, and only when X7 would fail too. Comparing contents excludes nothing a
  good package has, since `prepareDist` runs right before it. X10's stricter cases exclude none of the
  seven modules. None contradicts another row.
- **Open for the master session or the user:** the cases of one row were written and run red together
  (S-3); T-0087's file does not name its part of L8 (S-4); when this test plan was listed for the user
  (S-22).

## Stage 7 security review

`review/security-T-0084.md` (under the spec's folder), read at `bde4adf`, after the stage 6 fixes: 16
candidates, all low; an independent pass confirmed none as a security defect. Four small fixes followed:

- A specifier is resolved as Node resolves it, so a backslash or an encoded name cannot leave the
  repository unnoticed; a relative import that is a link is X10 (SEC-4, 5, 6). Refusing a link inside the
  repository too is stricter than L7's text: its copy would not stand where the specifier points.
- The causes in the X7, X8 and X10 messages are escaped with `jsonValue` (SEC-1, 2, 3).
- The pattern for a dynamic import no longer backtracks (SEC-15), and one test writes with `wx` (SEC-16).

Red first: the link and the escaping cases failed before the change. Then `npx vitest run
test/publish.test.mjs` in `create-wxl/`: 128 passed.

## Stage 8 record

`review/stage8-T-0084.md` (under the spec's folder), on the terminal, at `2d8ac07`, with `main` merged in
(`b1711d0`, T-0085). All 22 rows gave the expected exit code and text:

- `pnpm redirects:generate` with `_redirects` a link, a directory, or `platform/public` a link or a
  dangling link: exit 1 with D24's text, the target unchanged. `pnpm build` stops the same way.
- Ranges created from the tarballs of this branch and of `main` are identical, with setup and with
  `--no-setup`.
- The packed generator gives, on `git archive HEAD`, the repository generator's text for `en` and
  `zh-TW`, and the committed file for `zh-TW`; with one copy altered, create and `upgrade` stop with
  CW-E13.
- RP0 (a) and (b) as `docs/agents/release.md` states. RP0 (c), the pull request's CI, is recorded in
  Comments.

## 給使用者（zh-TW）

先做沒有人讀取的前置部分。轉址產生器多一個「給我主語系、回傳檔案內容」的函式，不再穿過符號連結寫檔，並隨 create-wxl 一起打包、核對雜湊。做完之後 `npm create wxl` 建出來的靶場還跟現在一樣。有兩個後果：靶場的 `_redirects` 或 `platform/public` 如果是連結，`pnpm dev`、`pnpm build` 會停下並說明原因；create-wxl 發布前，會多檢查 release 帶的 `_redirects` 是否正確，以及英文版的頁面是否齊全，不對就不發布。D10 已由使用者選定選項 A，不用再等。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-26 — D10 定案，解除等待

master session 問「D10 選 A 嗎？」（前文列出 A、B、C 三個選項與代價，A 為「create-wxl 與 fork:init 在同一次執行裡用同一個產生器重新產生」），使用者回答「選 A」。原句由 master session 轉述。

### 2026-12-26 — 階段 1：原型重新量測

丟棄式原型，只放在 session 的 scratchpad，沒有 commit；來源是 `f2fc36f`。做法：從 `scripts/generate-redirects.ts` 起，每個模組先用 `module.stripTypeScriptTypes(…, { mode: 'strip' })` 去掉型別，再從剩下的文字找 import，把相對的 `.ts` 改成 `.mjs`，照 repository 路徑寫出。`redirectsFor` 與 D24 的檢查是在 scratchpad 的副本裡暫時加上的。

| 量測項目 | 結果 | 與 spec（traceability.md「D10: the options」） |
|---|---|---|
| 模組 | 7 個，清單見 test plan 的 Notes 3 | 相同 |
| 外部 import | `node:child_process`、`node:fs`、`node:path`、`node:url`、`node:util`、`yaml` | 相同（只有 `node:*` 與 `yaml`） |
| 位元組數 | `f2fc36f` 的原始碼 60,935；加上原型的 `redirectsFor` 與 D24 後 61,604 | 60,935 相同 |
| gzip | 逐檔壓縮合計 20,490；7 檔接起來壓縮 18,020 | spec 寫 20,696，沒寫量法，這次重現不出同一個數字；量級相同 |
| Node 版本 | v22.22.3 與 v24.22.3 的輸出逐位元組相同 | spec 沒有這項 |
| `en` 的輸出 | 3,492 位元組，與 `f2fc36f` 未修改的 `generateRedirects`（`range.json` 指向 `en`）相同；`range.json` 不存在或指向 `zh-TW` 時都一樣 | 相同 |
| `zh-TW` 的輸出 | 4,503 位元組，與真正的產生器相同，也與 commit 裡的 `platform/public/_redirects` 相同；`range.json` 不存在或指向 `en` 時都一樣 | 相同 |
| 時間 | 載入 15～26 ms，每次產生 3～10 ms | 約 10 ms |
| `npm pack --dry-run` | npm 10.9.8 與 11.19.1 都列出 7 個檔，包含點開頭的 `.vitepress/` | spec 沒有量測 |

「真正的產生器」是以 `node --experimental-strip-types scripts/generate-redirects.ts --root <樹>` 與直接呼叫 `generateRedirects` 執行的，也就是 `pnpm redirects:generate` 背後的腳本；沒有經過 `pnpm`。

連結（macOS）：`f2fc36f` 的 `writeRedirects` 會穿過 `_redirects` 的連結寫檔、替懸空連結建立目標檔，也會寫進 `platform/public` 連結指向的資料夾，指令都以 0 結束。加上 `lstat` 檢查後，以上情況全部拒絕，目標不變。另外量到一個缺口：`platform/public` 是**懸空**連結時，指令先用 `existsSync` 檢查，會印 `platform/public not found`，不是 D24 的文字；test plan 第 8 列涵蓋它。

Windows：這台機器跑不了 Windows，所以只有間接證據。`create-wxl/test/run-target.test.mjs` 已有 junction 的案例，期望 `lstat` 判定為連結，而 `f2fc36f` 的 CI（run 51952567977）裡 windows-latest 是通過的。根目錄的測試套件在 Windows 上只跑 fork-init 與 upstream-guard 兩檔，所以 D24 在 Windows 的證據放在 create-wxl 的套件（第 13 列）。

量測時也看到：`import { type Z } from './x.ts'` 去掉型別後會留下 `import { } from './x.ts'`，該模組仍會被載入；只有 `import type` 整句會消失（第 14 列）。

### 2026-12-26 — challenger 的發現與處置

原文：`.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0084-challenge.md`（16 項，另有一段整體反對意見）。「採納」表示已改進 test plan；「待裁示」表示計畫先照所寫的讀法，由 master 或使用者決定。

| # | 處置 | 說明 |
|---|---|---|
| 整體 | 不採納 | 把 X7、X8、X10 移到 T-0087 會改動已核准的拆票；L6～L9 由本票認領，`en` 的發布檢查是 D12 本身的規定。代價（上游的 `en` 樹壞掉就不能發布）屬實，列給 master 知道 |
| C-1 | 待裁示 | 成立。L8 的「import 失敗 → CW-E16」要移到 T-0087，並補進 `tickets.md` 的跨票表。本票沒有改 `tickets.md` |
| C-2 | 待裁示 | 成立：L9 字面只比名稱集合。計畫保留比內容，依據是 TB1「The publish check compares both with `HEAD`」；重算由共用的 helper 做，不寫檔（Notes 8） |
| C-3 | 待裁示 | 成立，Notes 4a 已寫明順序。引擎載入失敗現在就會在 X3 之前報 X8，所以有前例 |
| C-4 | 不成立 | 誤讀第 8 列：懸空連結在該列要求印 D24 的文字，保留「not found」的對照組是 `platform/public` **不存在**的情況 |
| C-5 | 待裁示 | 成立，與 Notes 1 相同。需要在「Overridden contracts」補一列 |
| C-6 | 部分採納 | 預設值放在 `makeDeps`，其他測試檔不必改；`source` 的覆寫是合併，不會蓋掉新欄位。它提到的 `run.test.mjs` 不存在。預設用替身檔加上計算出的雜湊，不綁真正的產生器（Notes 7） |
| C-7 | 採納 | `publish-fixture.mjs` 寫進 Notes 7 |
| C-8 | 待裁示 | 成立，Notes 4c、4d 是比 L7 更嚴的讀法（第 2 稿改列為 Q-B、第 25 列） |
| C-9 | 採納 | 第 1、12 列寫明兩個首頁都要存在 |
| C-10 | 採納 | Notes 8 |
| C-11 | 不改 | 第 11 列的路徑與 specifier 清單本來就是寫死的字面值，沒有重算；行為由第 12 列驗證 |
| C-12 | 不改 | 第 6 列已寫「POSIX」，在 win32 會跳過；根目錄套件的這個檔案本來就不在 Windows 的 CI 上跑 |
| C-13 | 記錄 | 量級相同，不影響 D10；spec 的數字不改 |
| C-14 | 採納 | 第 3 列改成先紅 |
| C-15 | 採納 | 第 15 列標明只是防回歸 |
| C-16 | 採納 | 先做版面檢查：第 2 稿的 Notes 4b，並在第 7 列加一個案例 |

處置時自己另外找到一項，challenger 沒有提到：`bin.test.mjs` 的 `distSnapshot` 會把 `dist/` 底下每個項目當檔案讀，多了 `dist/redirects/` 資料夾就會失敗（Notes 7）。

### 2026-12-26 — master 的反例清單（M-1～M-11）與第 2 稿

master 另派獨立審查者唯讀檢查 `59697cc`。每一項都先對照程式確認，再改計畫。列數由 23 變成 25：新增的第 24、25 列是把「待使用者決定」的案例從第 20、16 列拆出來，其餘改動都在原有的列裡。

| # | 確認結果 | 處置 |
|---|---|---|
| M-1 | 成立：`pristineEntries` 沒有 `platform/`，對照組在 cycle 8 會轉紅 | Notes 7：從 fixture repository 讀出 `platform/` 的檔案加進去 |
| M-2 | 成立：`writeRedirects` 現在就先做版面檢查；`redirectsFor` 在循環 1 之後也是 | 第 7 列改用「D24 檢查移到版面檢查之前」的 mutation，兩個函式各一次 |
| M-3 | 成立；另外量到轉出語句去掉型別後原樣留下 | 第 14 列加兩種相對轉出 |
| M-4 | 成立：原型量到指令對目錄印 `EISDIR` | 第 8 列加目錄案例 |
| M-5 | 成立：刪掉首頁不影響 `generateRedirects` 的內容，只有版面檢查會丟錯 | 第 21 列加案例與 mutation |
| M-6 | 成立：該測試斷言 `archive()` 恰好一次呼叫 | Notes 8：用工作樹的原始碼重算，在 X4 之後，不呼叫 `archive()` |
| M-7 | TB1 的「both」兩種讀法都說得通 | 待使用者決定：第 24 列、Q-A，不定案 |
| M-8 | 成立：兩個 `.gitignore` 的 `dist/` 都沒有開頭的 `/` | Notes 7：載入時建在暫存資料夾，不 commit |
| M-9 | 成立：只有產生器被改壞時，舊的 argv 在紅燈階段會走到下載 | 第 19 列改用 control (d) 的 argv，紅燈停在 CW-E04 |
| M-10 | 成立：`prepareDist` 一開始就刪掉整個 `dist/` | 第 11 列標成防回歸，並補 mutation |
| M-11 | 成立：實測為 `EISDIR` 與 `ENOENT` | 第 5、9 列與 Notes 10 |

### 2026-12-26 — master 定案的三項

master session 依使用者的常設授權（2026-12-26 原話：「授權不變：所有建議我都同意，權限授權到 epic 0011 完成，每一項核准仍要列給我看。」）定案，並說明已列給使用者看。以下由 master 轉述，使用者沒有在本 session 直接回答：

1. L8 的「import 失敗 → CW-E16」與 `loadRedirects()` 移到 T-0087。
2. 0007 C09 補進「Overridden contracts」，並保留唯讀檔的寫入失敗測試。
3. X8 的副本檢查排在 X7 之前。

這三項寫成 spec 第 4.1 版的勘誤。T-0087 的票檔不在本票範圍，沒有改，需要由 master 補上 L8 的那一句。

仍待使用者決定：Q-A（X8 是否比內容、是否包含 engine）、Q-B（X10 是否比 L7 更嚴），以及 D11、D12、D24 的確認。

### 2026-12-27 — 使用者的決定，階段 2 開始

以下由 master session 轉述，使用者沒有在本 session 直接回答。master 在 2026-12-26 列出五項並問：「第 1～4 項都照我的建議，並且可以刪掉 `frosty-merkle-0a3de1` worktree 嗎？」五項是：(1) D13、D14 照 spec；(2) X8 只對產生器副本比內容、引擎維持現狀，X10 從嚴；(3) D11、D12、D24 照 spec（D24 的代價——`_redirects` 或 `platform/public` 是連結的既有靶場 `pnpm build` 會停下——已寫明）；(4) OQ-009 沿用「not measured」加 mutation 與紅燈紀錄；(5) 磁碟空間。使用者 2026-12-27 回答：「都照建議並刪除」。

對本票的意思：D11、D12、D24 已確認；第 24 列只留產生器副本的案例；第 25 列保留；coverage report table 填「not measured」。spec 第 4.2 版補上 L7、L9 與 TB1 的勘誤。test plan 第 2 稿由 master 依常設授權定案，使用者沒有親自看過。

候選票（沒有開）：`dist/fork-init.mjs` 被改、`engineSha256` 也同步改時，`checkPublish` 抓不到。

### 2026-12-27 — PR #117 的定案事項與 master 的獨立核對

以下由 master session 轉述，不是使用者逐項回答。前三項是 master 依使用者的常設授權（2026-12-26 原話：「授權不變：所有建議我都同意，權限授權到 epic 0011 完成，每一項核准仍要列給我看。」）定案，會列給使用者看。

1. **偏離 `/tdd`：接受。** 同一列的案例是一起寫、一起看紅的，不是一次一個測試，這仍是偏離。接受的理由是每一列都有紅燈紀錄，而且 42 個 mutation 在最終程式上重跑全部變紅。
2. **產生器 import 到連結就是 X10，連結在 repository 內也一樣。** 補進 L7（spec 第 4.3 版），依據是使用者已同意的「X10 從嚴」。
3. **T-0087 的票檔缺 L8 的 CW-E16 與 `loadRedirects()`。** 不在本票處理，由 T-0087 的 session 開工時補上。

**test plan 何時列給使用者看**：master 在 2026-12-26 把本票的 test plan（23 列，後來 25 列）、反例清單與待決事項列給使用者。使用者 2026-12-27 回答「都照建議並刪除」，問題是「第 1～4 項都照我的建議，並且可以刪掉 `frosty-merkle-0a3de1` worktree 嗎？」。使用者沒有親自逐列看過 test plan。

**master 的獨立核對**（PR #117，head `7f667f9f870c334a890699049401594d03273597`；由 master 轉述，本 session 沒有重跑）：通過。

- 讀過 `generate-redirects.ts`、`publish.mjs`、`run.mjs` 與 `bin` 的 diff。
- 在自己的副本重跑：create-wxl 套件 1,335 通過、2 跳過；受影響的三個根目錄測試檔 280 通過。
- 四個自寫的 mutation 都變紅：`_redirects` 的 `lstat` 換成 `stat`（7 個測試）、第 2 步不要求入口檔（3 個）、X7 不檢查其他語系（1 個）、X8 不比內容（2 個）。
- `DYNAMIC_IMPORT` 的正規表示式對 2 萬個空註解是 0.18 ms，沒有指數回溯。

**候選票**，都維持不開：

- `dist/fork-init.mjs` 與 `engineSha256` 一起被改時，發布檢查抓不到。
- 執行時的檢查不要求雜湊紀錄涵蓋每個模組；發布前的 X8 會擋，T-0087 載入副本後值得再看。
- X4 看不到被 git 忽略的檔案；產生器若 import 到這種檔案，X8 仍會通過。

### 2026-12-27 — RP0 (c)：PR 的 CI

PR #117 在 `eab12b228c73eada7b8b7c028b56ce89dc43e243`（已併入 `main` 的 `b1711d0`）的 10 項檢查全部通過，讀取指令是 `gh pr checks 117 --repo BrowserLaboratory/wxl-platform`。九項屬於 GitHub Actions run `51998171640`，另一項是 Cloudflare Pages 的部署。下表的數字取自各 job 的 log（`gh run view --job <id> --log`）：

| job | 套件 | 結果 |
|---|---|---|
| `test`（160771838116） | 根目錄全套 | 155 個檔案，7,558 通過，8 跳過 |
| `fork-init-cross-os (windows-latest, 24)`（160771837953） | create-wxl | 47 個檔案，1,287 通過，49 跳過 |
| `fork-init-cross-os (ubuntu-latest, 22)`（160771838110） | create-wxl | 47 個檔案，1,331 通過，6 跳過 |

`build`、`site-smoke`、`challenge-verify`、`prose-audit`、macOS 與 Ubuntu（Node 24）的 `fork-init-cross-os` 也都通過。log 只有跳過的數量，沒有逐一核對是哪些測試。這補上併入 `main` 之後的根目錄全套，也讓第 13 列（junction）第一次在 Windows 的 CI 上執行。之後的 commit 只加這段紀錄。

### 2026-12-27 — 落地

- **合併**：[PR #117](https://github.com/BrowserLaboratory/wxl-platform/pull/117) 以 squash 合併到 `main`，commit `2be31a235f0efda2f1a448c965285d55e979030e`，時間 2026-12-26T19:50:58Z。master session 轉述：由 master 依使用者的常設授權（2026-12-26 重申涵蓋整個 epic 0011）合併，並列給使用者看。下面的 SHA、tree 與 CI 由本 session 用 git 與 `gh` 核對過。
- **tree 比對**：核准的 head `58c0b7f6b5bf6c190d6ae9ad3111b56dbd348ea9` 與 `2be31a2` 的 tree 都是 `1ca08d95d2fc3ab37caf328a0baf8ba4a3a46ebc`（`git rev-parse <commit>^{tree}`），`git diff --stat 58c0b7f 2be31a2` 沒有輸出。
- **master 核對之後的變更**：`git diff --stat 7f667f9 58c0b7f` 只有 4 個檔案：`spec.en.md`、`spec.zh-TW.md`、`traceability.md` 與本票。產品程式與測試沒有變，所以 master 對 `7f667f9` 的核對仍適用。
- **CI**：PR 在 `58c0b7f` 的 10 項檢查全部通過（`gh pr checks 117`；Quality Gates 是 run 51999019857）。RP0 的 (a)、(b) 在第 8 階段紀錄，(c) 在上一段，都齊了。`main` 在 `2be31a2` 的 push CI（run 51999813763）在寫這段時還在跑，結果沒有記在這裡。
- 票改為 `done`。留給別張票的：L13 的 `create:translation` 由 T-0086、fork:init 由 T-0088 驗證；L8 的 CW-E16 與 `loadRedirects()` 由 T-0087 驗證，它的票檔還沒寫到這一項；AC-5 由 T-0087 收尾。
