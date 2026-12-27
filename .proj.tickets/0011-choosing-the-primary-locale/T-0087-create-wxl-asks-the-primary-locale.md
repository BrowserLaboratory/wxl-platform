---
id: T-0087
title: "npm create wxl asks for the primary locale and records it"
epic: 0011-choosing-the-primary-locale
status: done
blocked_by: [T-0084, T-0085, T-0086]
---

## Context

Every range create-wxl makes starts in Traditional Chinese, and its `range.json` does not say so (G2).

**Gate lifted: D10 is settled as option A** (the user, 2026-12-26; see Comments).

**Decisions the user confirmed before the implementation (2026-12-27, Comments):** D1, D2, D3, D4, D5, D8 (create-wxl half), D10 (settled: option A), D12.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.6. It also carries create-wxl's half of F14, the create-wxl flag in C2 and create-wxl's sentences in C6.

**L8's last clause is this ticket's** (revision 4.1; `tickets.md`, "Rows with parts in more than one ticket"): `loadRedirects()`, which imports the generator's packaged copy, and CW-E16 when that import fails after step 2's check has passed. T-0084 shipped the copy and the check, but nothing loads the copy yet.

## Deliverable

One more question, `--primary-locale`, and `primaryLocale` in every created range's `range.json`. A range
created with `en` has the matching `_redirects` in its first commit. When the packaged generator cannot be
loaded, or refuses the tree, the run ends with CW-E16 and the target is as it was.

## Files

`create-wxl/src/argv.mjs`, `questions.mjs`, `run.mjs`, `pristine.mjs`, `run-shared.mjs`, `messages.mjs`, `layout-move.mjs`, `README.md`, `README.en.md`, `GLOSSARY.md`; for L8's last clause, `create-wxl/bin/create-wxl.mjs` (`deps.loadRedirects`); tests: `setup-questions`, `pristine`, `run-*`, `write-scope`, `engine-apply`, `layout-move`, `upstream-config` (`.test.mjs`); and, found by the test plan, `bin`, `language`, `failures`, `signals`, `upgrade-grammar`, `upgrade-record` (`.test.mjs`), `helpers/deps.mjs` and `helpers/fixtures.mjs`; and, while implementing, `helpers/create-run.mjs` (new), `helpers/bin-package.mjs` and `helpers/git-home.mjs`.

**Shares files with:** T-0084 (`run.mjs`, `bin/create-wxl.mjs`, `helpers/deps.mjs`), T-0085 (`messages.mjs`, READMEs), T-0086 and T-0088 (READMEs, `GLOSSARY.md`), T-0088 (`upstream-config.test.mjs`): ordered by `blocked_by`. None with T-0089.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [x] AC-1: W1–W5 (closed here)
- [x] AC-2: W7–W12, W18 (closed here)
- [x] AC-3: W6, W13–W17 (closed here)
- [x] AC-5: L2–L5 (closed here)
- [x] AC-6: L8's last clause only, the failing import (AC-6 was closed by T-0084)
- [x] AC-4: create-wxl's half of F14 only (closed by T-0088)
- [x] AC-16: C1, C12, and create-wxl's parts of C2 and C6 (closed by T-0088)
- [x] AC-17: V1–V2 (closed by T-0088)
- [x] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V1, V2: the locally packed tarball with `CREATE_WXL_COMMIT` naming the ticket's pushed HEAD; terminal through a pseudo-terminal, and agent-browser for V1's page. V1 needs the Rust toolchain.

## Test plan (stage 5)

Draft 3 (2026-12-27; it answers the master session's list M-1 to M-19, Comments), against `2293b4c8f86c8cf979d9bc3692c0f34858af38d0`, from `spec.en.md` and
`traceability.md` revision 4.6. **Settled (2026-12-27):** by the master session
under the user's standing authorization; the user has not read this table row by row. The user confirmed
D1, D2, D3, D4, D5, D8 (create-wxl's half) and D12, and option A for the record's missing module (Comments).

### Conventions

- Tests live in `create-wxl/test/` (upstream only; `fork-init-cross-os` also runs them on Windows). The seam is 0005-S1, `run(argv, io, deps)`, unless the row says otherwise. File names below omit `.test.mjs`.
- **RF** is a new fixture, `REDIRECTS_FIXTURE` in `helpers/fixtures.mjs`: `GIT_FIXTURE` plus a challenge in both locales, one only in `zh-TW`, one only in `en`, a `zh-TW` page and a folder of pages (old-address rules), and `platform/public/_redirects` holding **sentinel bytes** that no generator writes, so both "regenerated" and "left alone" show. Every challenge has its `challenge.yaml`: the generator refuses a brief without one.
- **Every case that chooses `en` and goes past the download uses RF or a variant of it**, whatever the file's other tests use: `PRISTINE_FIXTURE` has no `platform/` and `ENGINE_READY_FIXTURE` no `platform/public/`, so from cycle 4 on such a run ends with CW-E16 or CW-E09 (measured). The variants are named in their rows.
- **Record** is `range.json` compared whole with a literal template written in the test (two-space indent, `upstream` then `primaryLocale`, one LF), never with `JSON.stringify` of an object built as the code builds it. The upstream slug comes from `UPSTREAM_SLUG`: the upstream guard refuses it spelled out.
- **Real text for `P`** is `generateRedirects(tree)` of the repository's own `scripts/generate-redirects.ts`, on a second tree that the test writes from RF with a `range.json` naming `P`. It is never a stored copy, and never read back from the run.
- `helpers/deps.mjs` gains a default `loadRedirects`, a `vi.fn` importing the repository's `.ts` generator, at the start of cycle 2, before anything calls it: without it `not.toHaveBeenCalled()` throws because `undefined` is no spy, a red for the wrong reason. "Not loaded" is `not.toHaveBeenCalled()` on it. The packed copy is tested through the real `bin` (rows 27, 28).
- **Exact** means the whole of stderr, or the stated slice of stdout, equals literals copied from `traceability.md` "Canonical strings", never read from `messages.mjs`.
- **NW** ("nothing written"): `snapshotTree` of the parent folder is the same before and after (the root's own modification time left out once `mkdtemp` has run). The helper uses `lstat`, does not follow links, and gives no hash instead of throwing for an unreadable file. No case here takes permissions away: failures are injected.
- No case uses the network, in the red phase either: `fetchArchive` is a fixture, and the spawned `bin` runs with `--import` of a stub that replaces `fetch`: for codeload's address it returns RF's archive from a file, for any other it throws, and it never calls the real `fetch`.
- **The spawned `bin`** (rows 27, 28): the stub is named by `pathToFileURL(stub).href`, because a bare path fails on Windows (`c:` is taken for a scheme) and in a folder with `#` on every system (both errors seen); it stands in a temporary folder of its own with a plain name, not in the package's. `HOME` is a temporary folder with an identity in every case, never `envFor`'s, which passes the real one. `GIT_CONFIG_NOSYSTEM` is not passed: the program drops every `GIT_*` variable and sets that one itself (`git-env.mjs`); the test's own git calls go through `verifyGit`, which sets it.
- **Red**: **first** fails on the code as its predecessor rows left it; **guard** already passes then, and the named mutation (MW…) shows that it can fail.

### Table

| # | Cycle | Row: test intent | Scope | Acceptance criterion (input → observed) | Boundary conditions | Red |
|---|---|---|---|---|---|---|
| 1 | 1 | **F14**, create-wxl's half: the default's copy | `layout-move` | `DEFAULT_PRIMARY_LOCALE` equals the literal read from `.vitepress/locales.ts`, as the existing `LOCALES` test reads the list (AC-4, closed by T-0088) | the text is parsed; no match is a failure, not a skip | first: no such export. Then MW1 |
| 2 | 1 | **W2**: a value that is not listed | `run-preflight` | exact `CW-E02: "<v>" is not a valid argument.`; exit 1; no checkpoint, no download, no write call; NW (AC-1) | `fr`, `EN`, `zh-tw`, `zh`, `" en"`, `"en "`, each as `--primary-locale <v>` and `=<v>`, with the required flags present, so a wrongly accepted value would create a range; one case with a broken package source record (still CW-E02, not CW-E13); one with `LANG=zh_TW.UTF-8` | first: today's text names the flag. Then MW2, MW3 |
| 3 | 1 | **W3**: no value; given twice | `run-preflight` | exact `CW-E02: "--primary-locale" is missing its value.` / `… was given more than once.`; otherwise as row 2 | last argument; followed by a flag; followed by `-`; `=` with nothing after; twice with the same value, and once in each form | first: today's reason is "is not a valid argument" |
| 4 | 1 | **W4**: with `--no-setup` | `run-preflight` | exact `CW-E02: "--primary-locale" cannot be combined with --no-setup.`; an unlisted value: row 2's text naming the value; with another setup flag: the older flag is named | both forms, before and after `--no-setup`; `--primary-locale en --site-name X --no-setup`, so the new flag stands first in argv | first. The existing table for the other five only looks for the flag's name, which today's message also holds, so it could not go red: these cases compare the whole line. Then MW4 |
| 5 | 1 | **W5**: with `upgrade` | `upgrade-grammar` | exact `CW-E02: "--primary-locale" is not a valid argument.`; unlisted: names the value; no git call; NW | before and after `upgrade`; both forms | first for the `=` form (today the whole token is named) and the unlisted value; **guard** for the space form, whose text today is already this one (measured): MW5 |
| 6 | 2 | **W6**: the default is written, whatever `--lang` | `pristine` | exit 0; Record with `zh-TW`; stderr empty, so no CW-E05 (AC-3) | non-interactive; `--lang en`, `--lang zh-TW`, no `--lang` with `LANG=en_US.UTF-8` | first: no key. Then MW6 |
| 7 | 2 | **W1**: the flag's value is recorded; D1: `--lang` does not depend on it | `pristine`; RF | exit 0; Record with the value; no question; stdout is the same as that of the same run without the flag | `--primary-locale en`, `=en`, `--primary-locale zh-TW`; `en` with `LANG=zh_TW.UTF-8` and no `--lang` (stdout also has `下一步：`), and `zh-TW` with `LANG=en_US.UTF-8` | first for `en`: row 6's smallest code writes `zh-TW`. `zh-TW` is a guard: MW7. The language is a guard: MW34 |
| 8 | 2 | **W13**: `--no-setup` | `run-no-setup`; RF | Record with `zh-TW`; `_redirects` is RF's sentinel; not loaded; the rest of the tree as the existing test says | the override `CREATE_WXL_COMMIT` unset, empty and set (the two existing tests, rewritten); `--no-setup --lang en` | first: no key. The `_redirects` half is a guard: MW8 |
| 9 | 2 | **W14**: the archive has its own `range.json` | `pristine`; RF plus that file | replaced; Record | the archive's names `en`, has another `upstream`, an extra key and CRLF, and nothing is chosen → `zh-TW`; the archive's names `zh-TW` and `--primary-locale en` → `en` | first: the existing P4 pair, rewritten, has no key today. Then MW9 |
| 10 | 2 | **W16**, D5: a pristine range has no `primaryLocale` | `upgrade-record`; 0006-S1 | in an upgrade, the writes of a file named `range.json` below the two temporary folders are exactly two, each byte-equal to the literal with `upstream` only; the upgraded range's file keeps its `primaryLocale` | the range records `en`; records `zh-TW`; records none | guard: MW10. The merge never compares `range.json` (P-1), so without this row a default inside `writeRangeJson` would stay green everywhere |
| 11 | 3 | **W7**: the question, its place and the summary line | `setup-questions` | stdout up to and including S6, compared whole with a literal: S1–S5, S7 showing `zh-TW`, the summary, whose last line before the question is S6-PRIMARY-LOCALE (AC-2) | both message languages; with a site name and an origin, and without either, so the last line is not last by luck | first |
| 12 | 3 | **W8**: the answers | `setup-questions`; RF | the summary shows the value and Record holds it | empty, `1`, `2`, `en`, `EN`, `zh-tw`, `" zh-TW "` | first, but for the empty one, which row 11 has. Then MW11, MW12 |
| 13 | 3 | **W9**: an invalid answer | `setup-questions` | exact S7-INVALID with the value, then S7 again; the next answer counts | `0`, `3`, `fr`, `-`, `zh`; an answer holding ESC, printed as `\u001b`; `én` and full-width `ＥＮ`, because D2 says ASCII letter case and a locale-aware comparison takes both for `en` (measured with `localeCompare`); both languages | first. Then MW13, MW35 |
| 14 | 3 | **W10**, **W18**: what the first pass asks | `setup-questions`; RF | W10: S7 not asked, the summary shows `en`. W18: the five older flags → exactly one question before the summary, S7; all six → the summary is the first question | W18's six replace the existing "(every flag given)" test, whose name would no longer be true | first for W10's value; the rest are guards: MW14 |
| 15 | 3 | **W11**: the second pass | `setup-questions`; RF | S7 is asked, showing `en`; Enter keeps it; Record `en`. An answer beats the flag: `--primary-locale en`, then `n`, then `2` → the first summary's last line shows `"en"`, the second's `"zh-TW"`; Record `zh-TW` | reached by the summary's `n` and by an engine rejection; `en` typed in the first pass, and from the flag. The rejection case compares stdout whole up to S6: S1–S5, **S7**, ENGINE-REJECTED, S1–S5, S7 showing `en`, the summary (Reading 6) | guard, as `current` serves both passes: MW15, MW16, MW36, MW39 |
| 16 | 3 | **W12**: end of input or a signal at S7 | `setup-questions`, `signals` | exact CW-E15, exit 1; exit 130 without text; stdout ends with S7's line, so no summary was shown; both NW, no download | end of input in the first and in the second pass; SIGINT at the question's checkpoint, and while it waits | guard: MW17. Without the check on stdout MW17 would survive: the summary's own question meets the same end of input and prints the same CW-E15 |
| 17 | 3 | "The numbers and codes … come from the locale list" (Canonical strings) | `setup-questions`; the list mocked with a third code, `ja`, modules imported anew | S7 offers `3) ja`; the answers `3` and `JA` show `"ja"` in the summary; S7-INVALID names `3` and `ja`; `--primary-locale ja` is not an argument error | the run ends at the summary by end of input. Only that the parts are there is checked: the spec gives no text for three codes | first: rows 11–13 are green with both codes written out. Then MW18 |
| 18 | 4 | **L2**: the file matches before the move | `pristine` | at checkpoint `step-10`, the temporary folder's `_redirects` equals the real text for `en`, differs from the real text for `zh-TW`, and the target does not exist yet; after the run the target's file is the same (AC-5) | RF; chosen by the flag, and by the answers `1` and `EN` | first: the sentinel. Then MW19 |
| 19 | 4 | **L2**: the first commit holds it | `run-git`; RF; real git | `git cat-file blob HEAD:platform/public/_redirects` equals the real text; `HEAD:range.json` equals Record; one commit; `git status --porcelain` empty | the setup step (the engine) runs in between | guard: MW20 |
| 20 | 4 | **L3**, D12: nothing for the default | `pristine`, `setup-questions`; RF | not loaded; checkpoint `step-9-redirects` not reached; `_redirects` is the sentinel | `zh-TW` by default, by the flag, by Enter, by `2`, by `zh-tw` and `" zh-TW "`, which are the default only once mapped; and flag `en`, then `2` in the second pass | guard: MW21, MW40 |
| 21 | 4 | C69: the write stays inside the run's own folders | `write-scope` | the existing test with RF and the answer `1`: every write is under the target or the temporary folder; the second write of `_redirects` is one of them, under the temporary folder | the existing fixture has no `platform/public/`, so it cannot be kept | first: its answers lack S7 since cycle 3; it is rewritten there and gains `1` here. Then MW22 |
| 22 | 5 | **L4**: the generator refuses | `failures`; variants of RF | exact CW-E16 with `en` and the generator's message, which is measured by calling the real `redirectsFor` on the same tree; stdout empty; exit 1; no engine, no git; the temporary folder is gone and the sentinel neighbours stay | a number held twice; no `platform/en/index.md`; the old layout; `platform/public` a regular file (D24). The target absent, and an existing empty folder (same inode and time). Several-line messages stay on one line, escaped. The first also in zh-TW. A file-system error met while the tree is read is CW-E16 too, not CW-E09 (Reading 1): a stand-in whose `redirectsFor` throws an error with the code `EACCES`, and, for real, an archive without `platform/` (`ENOENT`; only the text up to the message is compared, since the message holds a path) | first: the error is CW-E14. Then MW23, MW24, MW33, MW41 |
| 23 | 5 | **L8**'s last clause: the import fails | `failures`; RF | exact CW-E16 with that message; otherwise as row 22 | `loadRedirects` rejects with an `Error`, with one whose message holds a newline and ESC, and with a string | first, if row 22's `try` starts after the import. Then MW25 |
| 24 | 5 | **L5**: the write fails | `failures`; RF, and RF without `platform/public/` | exact CW-E09 naming the temporary folder's `platform/public/_redirects`; exit 1; cleaned up as row 22 | `EACCES` injected on the **second** write of the path: the first is the extraction's, and failing that one prints the same line today (measured), so the row would never have been red. The row also asserts that `range.json` was written before. For real: an archive without `platform/public/` (`ENOENT`). An `ERR_…` code stays CW-E14 (0005 C-12) | first: CW-E14. Then MW26 |
| 25 | 5 | **L5**: a signal before the write | `signals`; RF | exit 130, no text; the path is written once only, by the extraction; cleaned up. When the signal came while the copy was loading, `redirectsFor`, a spy, is not called: it reads the tree, and 0005 says no new file-system operation starts after a signal | SIGINT and SIGTERM at `step-9-redirects`; SIGINT while the generator is loading, which then resolves, and which then rejects (no CW-E16: a signal already received wins, as in step 6) | first: no such checkpoint, the run ends with 0. Then MW27, MW28, MW38 |
| 26 | 5 | The message tables | `language` | the sweeps cover the new ids: the same ids in both tables, different wording, CW-E16 starts with its code | the shared arguments gain `current` and `locales`; the range of codes goes to E16 | first: E16. The two arguments are added in cycle 3, where S7 would otherwise make the sweeps throw. The literals are rows 11, 13 and 22 |
| 27 | 6 | **L2**, D11: the real `bin` and the packed copy | `bin`; RF; spawned; package from `prepareDist` (Node >= 22.13) | `--primary-locale en`: exit 0, `_redirects` in the target equals the real text, Record `en` | the package folder's name holds a space, `#` and `%`, so the copy must be imported by file URL; the archive's commit is read from `dist/source.json` | first: the `bin` gives no `loadRedirects`, and calling it inside row 23's `try` is a `TypeError` → CW-E16. Then MW29 |
| 28 | 6 | **L8**'s last clause, D11 and D12, in the real `bin` | `bin`; RF; spawned | (a) the copy gets an import that does not resolve and its hash in `source.json` is renewed: with `en`, stderr starts with `CW-E16: … "en": "Cannot find package 'not-installed'`, exit 1, NW; with `zh-TW`, exit 0. (b) The copy is altered to write a marker to stderr when it loads and its hash is **not** renewed: with `en`, stderr is exactly CW-E13's line, without the marker | (a)'s second run shows that the copy is not loaded for the default, (b) that it is not loaded before step 2 has checked it (D11). T-0084's test of the altered copy does not choose `en` | guard: MW30, MW37 |
| 29 | 7 | **W15**, D4: the engine is not told | `engine-apply`, `signals`; RF, and RF without the A9 line | `parseForkInitArgs` gets exactly the older items; the whole `pnpm fork:init …` line of CW-E12, and of CW-W05 after a signal at step 11, has no `primary-locale`; in both cases the range that stays holds Record `en` and the real text, so the printed commands do not have to name the locale | `en` by flag and by answer; `--site-name` given too | guard: MW31. Exact lists, because from T-0088 on the engine accepts the flag and would no longer refuse it |
| 30 | 7 | **W17**: with a site name | `engine-apply`; RF | exit 0; both home pages carry the name | `--primary-locale en --site-name X` | guard: MW32. It protects T-0088, whose A7 starts reading the record |
| 31 | 8 | **C1** | `upstream-config` (U5, both READMEs); 0005-S3 | in the `npm create wxl` section, white space collapsed: the question list is, literally, `依序詢問作者、GitHub repository、部署主機、網站網址、網站名稱、主語系` followed by `，` or `。` / `the author, GitHub repository, host, site address, site name and primary locale` followed by `;` or `.`; it holds `` `--primary-locale` ``, `` `en` `` and `` `zh-TW` `` with their backticks; `range.json` is said to record it (AC-16) | bare `en` would match any English word. **What the section may not hold** (existing tests): 目錄, so not 根目錄 either, 原廠靶場, 開發模組; `pristine range`, `dev module`. **Nowhere in a README**: `"upstream":`, so no `range.json` example; the upstream slug outside its known lines (`upstream-guard`) | first. The wording is read at stage 6 |
| 32 | 8 | **C12**, and create-wxl's part of **C2** | both READMEs, the `npm create wxl` section and "The setup record and the primary locale" | the "until epic 0011" sentence is replaced: a new range is asked by `npm create wxl`; an existing one is still edited by hand (T-0088 adds `fork:init`). In each of the two sections one sentence has both the flag and "4.0.0 之後" / "release after 4.0.0", and says why: the command runs the published version | commands: (a) `grep -c 'epic 0011' README.md README.en.md` prints 0 for both; (b) the snippet "C12" below prints at least 2 for both files, and the sentences are read. The version alone is not enough: T-0085's sentence on UP-E04 has it already. No test pins (b), because the sentences go once that release is out. Row 31's forbidden words hold here too | first: (a) prints 1 and 1, (b) 0 and 0 (measured) |
| 33 | 8 | create-wxl's sentences of **C6** | `GLOSSARY.md`, 設定紀錄 | the command that creates a range writes both parts; the upgrade as today; every pinned sentence stays (`upstream-config` U5/U10; `tests/unit/site/glossary.test.ts`, run in row 35) | the entry 翻譯骨架 stays directly after 說明頁; the definition has no digit, backtick or file name; its term stays in the corpus, which holds `README.md`; `fork:init`'s part is T-0088's | the pins are guards; the new sentence is read at stage 6 |
| 34 | 8 | **C10**, on what this ticket changes | `README.md` | `python3 scripts/prose-audit/run.py README.md --out <scratchpad>` from the repository root ends with `verdict: PASS`, as today; "No markdown files to audit; skipping." with exit 0 is not a pass | `GLOSSARY.md` and `README.en.md` are outside its surface and are read by eye. The whole of `placeholder_patterns` and `mainland_vocab` in `scripts/prose-audit/config.yaml` is forbidden, as substrings and whatever the letter case; easy to hit here: 尚未完成 (it holds 未完成), 暫定, 待補, 通過, 支持, 默認, 運行 | guard: a copy with 尚未完成 added, as `README.md` in a scratchpad folder and run **from that folder**, is `BLOCKED` with exit 1 (measured; by absolute path the same copy is skipped with exit 0) |
| 35 | 8 | What stays as it is | the tests under "Existing tests that are not edited" below | all pass unedited; `pnpm --dir create-wxl test` once in full; in the root suite, `pnpm vitest run tests/unit/site/glossary.test.ts tests/unit/site/sentence-map.test.ts tests/unit/scripts/upstream-guard.test.ts tests/unit/workflows/toolchain-parity.test.ts` after each change to a document, and `pnpm test --run`, which CI's `test` job runs, once in full; `git diff --name-only <merge base> -- platform scripts .claude/skills .agents/skills` prints nothing (D23) | the four files at `2293b4c`: 491 pass, 1 skipped (measured). The full root suite needs `.vitepress/wasm/` (platform-notes) | — |

The snippet "C12":

```bash
python3 -c "import re,sys
for f in sys.argv[1:]: print(f, len([s for s in re.split(r'。|\. ', re.sub(r'\s+', ' ', open(f, encoding='utf8').read())) if '--primary-locale' in s and re.search(r'4\.0\.0 之後|release after 4\.0\.0', s)]))" README.md README.en.md
```

V1 and V2 are stage 8's, below. Of the documents, only C1 has a test for its wording (row 31);
rows 32 to 34 say which commands and existing tests stand in for one.

### Mutations

Applied with Python, the change confirmed, the tests run, the file restored.

| Id | Mutation | Must turn red |
|---|---|---|
| MW1 | the default's copy is `'en'` | 1, 6, 8 |
| MW2 | the value compared without regard to letter case | 2 `EN`, `zh-tw` |
| MW3 | the value trimmed before it is compared | 2 `" en"`, `"en "` |
| MW4 | `primary-locale` first in the list of setup flags | 4, with `--site-name` |
| MW5 | the flag not counted as create-only | 5, the space form too |
| MW6 | the default taken from the message language | 6, `--lang en` and `LANG=en_US.UTF-8` |
| MW7 | the key written only when it is not the default | 6, 7 `zh-TW`, 8 |
| MW8 | the generator run for `--no-setup` | 8 |
| MW9 | `primaryLocale` written before `upstream`; and, apart, the archive's own value kept | 6, 7, 9; 9 |
| MW10 | the default put inside `writeRangeJson` or `applyPristine` | 10 |
| MW11 | a typed code not mapped to its listed spelling | 12 `EN`, `zh-tw` |
| MW12 | the interactive answer not handed to the record: only the flag is | 12, 15 |
| MW13 | `-` clears the answer, as for S4 and S5 | 13 |
| MW14 | S7 asked in the first pass although the flag was given | 14, W10 and all six |
| MW15 | the second pass starts S7 from the default again | 15 |
| MW16 | the flag beats the second pass's answer | 15, 20 |
| MW17 | end of input at S7 taken as Enter | 16 |
| MW18 | `1) en  2) zh-TW` and the two numbers written out | 17 |
| MW19 | the text generated for the default instead of the chosen locale | 18, 19, 27 |
| MW20 | the file regenerated after the first commit instead of in step 9 | 18, 19 |
| MW21 | the generator always loaded and run | 20, 8 |
| MW22 | the file written at the target after the move | 18, 21 |
| MW23 | a refusal swallowed, the archive's file kept | 22, 23, 28 |
| MW24 | the temporary folder not removed after CW-E16 | 22, 23 |
| MW25 | the import outside the `try` | 23 |
| MW26 | the write inside the same `try`, so its failure is CW-E16 | 24 |
| MW27 | no check for a signal before the write | 25 |
| MW28 | a failed import reported although a signal had been received | 25, the last case |
| MW29 | the copy imported by its path, not by a file URL | 27 |
| MW30 | the `bin` loads the copy at start, beside the engine | 28, the `zh-TW` run |
| MW31 | `primary-locale` added to the engine's argv order | 29 |
| MW32 | in a throwaway copy, the engine's A7 rewrites only `platform/en/index.md` | 30 |
| MW33 | `generateRedirects` called after the record is written, instead of `redirectsFor`: the same text on a good tree, but no layout check | 22: no home page, the old layout |
| MW34 | without `--lang`, the messages follow the chosen locale | 7, the two language cases |
| MW35 | a typed code compared with `localeCompare` and `sensitivity: 'base'` | 13 `én`, `ＥＮ` |
| MW36 | the summary prints the flag's value instead of the current answer | 15, the second summary |
| MW37 | the copy loaded right after the arguments are read when the flag is not the default | 28 (b) |
| MW38 | no check for a signal between loading and `redirectsFor` | 25, the spy |
| MW39 | S7 asked only once the engine has accepted the five older answers | 15, the rejection case |
| MW40 | whether to generate decided on the typed answer, before it is mapped | 20 `zh-tw`, `" zh-TW "` |
| MW41 | an error with a file-system code from `redirectsFor` reported as CW-E09 | 22, both cases |

### Cycles

| Cycle | Rows | Code it ends with |
|---|---|---|
| 1 | 1–5 | the default's copy; the flag in the grammar |
| 2 | 6–10 | the record, on the create path only; `helpers/deps.mjs`'s default `loadRedirects` |
| 3 | 11–17 | the question, the summary line, the answer handed to `run` |
| 4 | 18–21 | step 9's generation and `deps.loadRedirects` |
| 5 | 22–26 | CW-E16, CW-E09, the checkpoint and the signal |
| 6 | 27, 28 | the `bin`'s `loadRedirects` |
| 7 | 29, 30 | none expected |
| 8 | 31–35 | documents |

Inside a cycle each case is one test, then its code. Between cycles 2 and 4 the branch makes `en` ranges
with a stale `_redirects`; nothing is released from there.

### Existing tests

Measured with a throwaway implementation in a copy of the repository (Comments). **22 tests turn red and
one stays green while testing something else.** All are rewritten in the cycle named, before its code:

| File | Tests | Why | Cycle |
|---|---|---|---|
| `run-no-setup` | the tracer (2), the override (1) | `range.json` compared whole | 2 |
| `pristine` | P4 (2) | the same | 2 |
| `engine-apply` | "(a) runForkInit returns exitCode 1" | the same | 2 |
| `engine-apply` | "runForkInit receives exactly the last successful …" | its answers have no S7, in three passes | 3 |
| `setup-questions` | first pass (2), invalid answers (1), second pass (2), summary `n` (2), EOF (c) (1), summary origin (3), line buffering (1), decision D (1), clear with `-` (1): 14 | the answers, the counts, and "every flag given" | 3 |
| `setup-questions` | "(d) EOF at S6" | **stays green**: question 6 is now S7, so S6's end of input would no longer be tested. `eofAt` moves to 7 and the answers gain one | 3 |
| `write-scope` | the only test | its answers; then row 21 | 3, 4 |

Changed without turning red: `language`'s shared arguments and its range of codes (row 26), and the U5
lists of `upstream-config` (row 31).

**Existing tests that are not edited and must stay green** (some of these files gain new cases): `run-git`'s, `signals`', `failures`' and `bin`'s existing tests,
`run-next-steps`, `run-target`, `run-download`, `run-preflight`, `escaping`, `archive-rules`, `release-docs`,
`publish`, `messages`, `layout-move`, `upgrade-grammar`, `upgrade-record`, `upgrade-base`,
`upgrade-move-record`: green on the throwaway implementation. `publish-io` and the other `upgrade-*` files were not run
there; they reach none of the changed lines except through `applyPristine` and `writeRangeJson`, by
reading. In the root suite, `tests/unit/site/glossary.test.ts`, `sentence-map.test.ts` (Z1, Z2, E1, E2 in the
READMEs), `upstream-guard.test.ts` and `toolchain-parity.test.ts` read the documents changed here; row 35 runs them.

### Readings of the spec

1. **CW-E16 or CW-E09.** Whatever loading the copy or calling `redirectsFor` throws is CW-E16, a file-system error met while reading the tree included; only the write is CW-E09.
2. **`step-9-redirects` is reached only when a file is about to be written**, after the text exists.
3. **D5 in code.** `writeRangeJson` writes `primaryLocale` when its caller gives one and nothing otherwise; only the create path gives one, so the file is written once, not twice. The publish check calls it without one; no test observes that call, and stage 6 reads it.
4. **The list in the texts.** S7 and S7-INVALID get the list as a field, so `messages.mjs` keeps importing nothing that needs `yaml`: the `bin` loads it on a Node too old for the rest.
5. **An archive without `platform/public/`** (only `CREATE_WXL_COMMIT` can name one) stops with CW-E09 and `ENOENT`. fork:init will make the folder (L10); L2–L5 do not ask create-wxl to.
6. **S7 comes before the engine's check of the answers.** The overridden contract says that "S7 follows S5 in both passes", and V1 "directly after S5"; the engine's check comes after the last question. So a mistyped repository is reported after S7, as it is reported after S5 today.

Comments in the code that stop being true, changed with their cycle and read at stage 6: the first
comment of `layout-move.mjs` (D8), the head of `bin/create-wxl.mjs` ("which this file never loads"),
"S1-S5" in `questions.mjs`, "S1-S6" in `messages.mjs`, `run-shared.mjs`'s and `pristine.mjs`'s on P4.

### Limits: what the universal sentences do and do not cover

- **"Every created range has `primaryLocale`"**: rows 6–9, 12, 15, 18, 19, 27. A range that stays after an engine failure has it too: `engine-apply`'s "(a)" for `zh-TW`, row 29 for `en`.
- **"The target is unchanged"** on a refusal: an absent target and an empty folder. Not the current folder `.`, which existing tests cover for other step 8–9 failures.
- **Signals**: before the write and while loading. One that arrives during the write is caught by step 10's existing check. `redirectsFor` is synchronous, so one that arrives while it runs is seen at `step-9-redirects`. When the write itself fails after a signal, CW-E09 is printed, as for P1–P4. None of the three has a case.
- **The package files changed between step 2 and the import**, minutes later in an interactive run, are not detected (TB1).
- **A record that omits a module**: Comments, "威脅模型".
- **`yaml`'s warnings** from an archive's `challenge.yaml` may reach the terminal unescaped (TB2, CT-05).
- **Three or more locales**: row 17 checks presence, not wording.

### Stage 8 (V1, V2): what it needs

`npm pack` in `create-wxl/` at the pushed HEAD; `CREATE_WXL_COMMIT=<HEAD>`; `npx --yes --package <tarball> create-wxl …`.

- **V1**, in a pseudo-terminal, S7 answered `1`. Each is recorded apart: (a) S7 is the line directly after S5 and its answer, and S6-PRIMARY-LOCALE the last before the summary's question, both compared with "Canonical strings"; (b) `range.json` equals the schema with `en` and `<HEAD>` as `commit`; (c) after `pnpm install`, `pnpm redirects:generate` leaves `git status --porcelain` empty; (d) `pnpm build` passes (Rust, `wasm-pack`); (e) under `pnpm docs:preview`, agent-browser on `/` reads `document.documentElement.lang` as `en-US`; (f) `pnpm test --run` passes in the range. About 12 GiB are free on the disk: V1 runs alone, with `df` before it.
- **V2**, twice: (a) non-interactive without the flag; (b) `--no-setup`. For each, `range.json` records `"primaryLocale": "zh-TW"` and `_redirects` equals `git show <HEAD>:platform/public/_redirects`.
- RP0 (a), (b) and (c), since this ticket changes `create-wxl/`.

## Coverage report (stage 5)

Written 2026-12-27. No coverage provider is installed (OQ-009), so the numbers are cases, red-then-green
cycles and mutations: `.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0087.md` and
`mutations-T-0087.py`.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0005-S1, `run`: the flag (rows 1–5) | 33 | not measured; MW1–MW5 | AC-1, AC-4's half | — |
| 0005-S1, `run`: the record (rows 6–9) | 13, and 6 rewritten | not measured; MW1, MW6–MW9, MW34 | AC-3 | — |
| 0006-S1, the pristine ranges (row 10) | 3 | not measured; MW10 | AC-3 | the publish check's own call: read at stage 6 |
| 0005-S1, `run`: the question (rows 11–17) | 35, and 17 rewritten | not measured; MW11–MW18, MW35, MW36, MW39, MW42 | AC-2 | the wording for three codes |
| 0005-S1, `run`: the short links (rows 18–25) | 29, and `write-scope`'s, counted above, again | not measured; MW19–MW28, MW33, MW38, MW40, MW41 | AC-5, AC-6's last clause | "Limits" |
| 0005-S1, the message tables (row 26) | 1 rewritten | not measured | AC-2, AC-5 | — |
| 0005-S1, the `bin` (rows 27, 28) | 4 | not measured; MW29, MW30, MW37 | AC-5, AC-6's last clause | — |
| 0005-S1, `run`: the engine (rows 29, 30) | 5 | not measured; MW31, MW32 | AC-3 | — |
| 0005-S3, documents (rows 31–34) | 2 rewritten; commands | not applicable | AC-16's parts | the wording: read at stage 6 |

- **One case, one cycle.** Every case was added alone, run alone, and followed by its code and a run of its whole file before the next was added; a runner did it and wrote the log. The cases of a cycle were drafted together beforehand. The existing tests that the question turns red were rewritten together with W7's first case, because its code turns them all red at once.
- **Planned as first, green when added:** most of rows 2, 3 and 4 and part of 5 and 12, after the first of each had brought the code. Run on the base commit's code, every one of them is red (the log, "On the base commit").
- **All 42 mutations turn their named tests red** (MW9 has two forms; MW42 came with stage 6): `python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0087.py`.
- **`pnpm --dir create-wxl test`** at `ce17cfb`: 1,457 passed, 2 skipped, 47 files; 122 cases are new.
- **A departure from row 14:** the existing "(every flag given)" test was changed, not replaced by W18's, because it also checks the order of the download and the engine's argv.

## Stage 6 review

Two `harness-reviewer` passes on `eb715c3..c60d5ef`, 2026-12-27: Standards 18 findings (4 medium) and 4 smells, Spec 12 (all
low), none high. Reports: `review/code-review-T-0087.md`; what was done about each, and why the Spec pass ran twice:
`review/code-review-T-0087-disposition.md` (both under the spec's folder). One behaviour changed: an answer's letter case is
ignored for ASCII letters only (red first, then MW42).

Run at `ce17cfb`, from the repository root:

| Row | Command | Result |
|---|---|---|
| 32 | `grep -c 'epic 0011' README.md README.en.md`; the snippet "C12" | 0 and 0; 2 and 2 |
| 34 | `python3 scripts/prose-audit/run.py README.md --out <scratchpad>` | `verdict: PASS (exit 0)` |
| 35 | the row's `pnpm vitest run` of four files | 491 passed, 1 skipped |
| 35 | `git diff --name-only eb715c3 -- platform scripts .claude/skills .agents/skills` | no output |
| 35 | the full root suite | "The whole suites", below |

## Stage 7 security review

`review/security-T-0087.md` (under the spec's folder), read at `f08c2c1`, after the stage 6 fixes: 13 candidates, all low or
informational; an independent pass confirmed none that this ticket must fix. The product code did not change afterwards:
`git diff --stat ce17cfb HEAD -- create-wxl README.md README.en.md GLOSSARY.md` prints nothing.

## Stage 8 record

`review/stage8-T-0087.md` (under the spec's folder), at `99373f0`: V1 (a) to (e) and V2 as expected, on a terminal and in a
browser. V1 (f) passes in an `en` range whose repository is `ada/web-class`; in the one named `ada/my-range` four existing tests
of `MergedNav.test.ts` fail, in a `zh-TW` range too, because they hard-code `/my-range` (a candidate ticket). RP0 (a) and (b) are there; (c) is in Comments.

## The whole suites

At `6db1b2a` (only records change after it), 2026-12-27, Node 24.22.3, 11 GiB free, with
`GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`. The root suite ran as two commands at the same
time; together they are the whole of `pnpm test --run`. Reports in the session's scratchpad, not committed.

| Command | Result | Report, written |
|---|---|---|
| `pnpm test --run --exclude tests/pre-commit-sh.test.ts --maxWorkers=4` | 7,465 passed, 0 failed, 155 files | `full-6db1b2a-rest.json`, 14:35:53 |
| `pnpm test --run tests/pre-commit-sh.test.ts` | 262 passed, 0 failed | `full-6db1b2a-hook.json`, 14:39:54 |
| `pnpm --dir create-wxl test` | 1,457 passed, 2 skipped, 0 failed, 47 files | `full-6db1b2a-create-wxl.json`, 14:40:46 |
| `python3 scripts/verify-project.py` | PASS | — |

## 給使用者（zh-TW）

`npm create wxl` 多問一題主語系，也接受 `--primary-locale`，預設繁體中文，一律記進 `range.json`。選英文時，第一個 commit 的短連結檔就已經相符，第一次 CI 不會紅。D10 已由使用者選定選項 A，不用再等。老師要等下一個發布版本才用得到。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-26 — D10 定案，解除等待

master session 問「D10 選 A 嗎？」（前文列出 A、B、C 三個選項與代價，A 為「create-wxl 與 fork:init 在同一次執行裡用同一個產生器重新產生」），使用者回答「選 A」。原句由 master session 轉述。

### 2026-12-27 — 階段 1：補票檔

分支從 `origin/main` 的 `2293b4c8f86c8cf979d9bc3692c0f34858af38d0` 切出；當時 T-0086 的落地紀錄 PR 還沒有合併。補進 L8 的「import 失敗 → CW-E16」與 `loadRedirects()`，依據是 `traceability.md` 的 L8 與 `tickets.md` 跨票表的那一列；「revision 4」改成 4.6。

### 2026-12-27 — 階段 1：現在的 create-wxl 實際輸出（`2293b4c`）

做法：`git checkout-index` 把 `2293b4c` 匯出到 scratchpad，執行 `node scripts/prepare-dist.mjs`，再執行這個套件資料夾裡真正的 `bin/create-wxl.mjs`。下載用 `node --import` 載入的替身取代 `fetch`，回傳同一棵樹的 `git archive`，其他網址一律丟錯，所以沒有連網；沒有另外打包 tarball，也沒有用 `npx`。互動模式用 Python 的 `pty`，git 是真的，`HOME` 是暫存資料夾。

互動（`LANG=en_US.UTF-8`，回答 `Ada`、`ada/my-range`、Enter、Enter、`S8`、`y`；略去終端機回顯的答案）：

```
Author:
GitHub repository (owner/name):
Host: 1) GitHub Pages  2) Cloudflare Pages:
Site address (https://...), empty to derive it when possible:
Site name (empty keeps the current name):
  author: "Ada"
  repository: "ada/my-range"
  host: "github-pages"
  range address, the origin of every copied link: "https://ada.github.io/my-range"
  site name: "S8"
Apply these settings? [Y/n]
```

互動（`LANG=zh_TW.UTF-8`，摘要答 `n` 之後第二輪五題全部重問，題目文字與第一輪相同，看不到目前的答案）：

```
作者：
GitHub 上的 repository（owner/name）：
部署目標：1) GitHub Pages  2) Cloudflare Pages：
網站網址（https://...），可自動推導時直接按 Enter：
網站名稱（留空保留目前的名稱）：
  作者："Ada"
  GitHub repository："ada/my-range"
  部署目標："github-pages"
  靶場網址（複製出來的每一條連結都從它開始）："https://ada.github.io/my-range"
要套用這些設定嗎？[Y/n]
```

`range.json` 在互動、非互動、`--no-setup` 三種都一樣，只有 `upstream`；三種的 `_redirects` 都與封存檔相同：

```json
{
  "upstream": {
    "repository": "BrowserLaboratory/wxl-platform",
    "version": "4.0.0",
    "commit": "ec61694cd9e6ba73533b5743196b7917367bff3c"
  }
}
```

（commit 是 scratchpad 副本自己的。）非互動與 `--no-setup` 的 exit 都是 0；`--no-setup` 只印兩行：`Next: cd r-ns`、`Next: pnpm install, then pnpm fork:init as the README describes.`

參數錯誤，exit 都是 1：

| 參數 | stderr |
|---|---|
| `r --primary-locale en` | `CW-E02: "--primary-locale" is not a valid argument.` |
| `r --primary-locale=en --no-setup` | `CW-E02: "--primary-locale=en" is not a valid argument.` |
| `r --primary-locale` | `CW-E02: "--primary-locale" is not a valid argument.` |
| `upgrade --primary-locale en` | `CW-E02: "--primary-locale" is not a valid argument.`（和做完之後相同，所以第 5 列這一案是 guard） |
| `r --lang fr`、`r --lang EN` | `CW-E02: "fr" is not a valid argument.`、`CW-E02: "EN" is not a valid argument.` |
| `r --site-name X --no-setup` | `CW-E02: "--site-name" cannot be combined with --no-setup.` |
| `r --author`、`r --author=` | `CW-E02: "--author" is missing its value.` |
| `r --lang en --lang en` | `CW-E02: "--lang" was given more than once.` |
| `r --host github-pages` | `CW-E05: missing required flag(s): --author, --repo. Use --no-setup to skip setup, or (through npm) run npm create wxl <directory> -- <flags>, remembering the -- before the flags.` |
| `upgrade --site-name x`、`--site-name x upgrade` | `CW-E02: "--site-name" is not a valid argument.` |
| 中文：`r --primary-locale en`、`r --lang fr`、`r --site-name X --no-setup` | `CW-E02："--primary-locale" 不是合法的參數。`、`CW-E02："fr" 不是合法的參數。`、`CW-E02："--site-name" 不能與 --no-setup 一起使用。` |

### 2026-12-27 — 階段 1：丟棄式原型

在 scratchpad 的另一份副本裡，把整張票的 create-wxl 部分草草做出來（7 個檔、約 57 行），只用來量測與找出會轉紅的測試，沒有 commit，也不會拿來當實作。Node v24.22.3，macOS。

| 量測 | 結果 |
|---|---|
| 真正的 `bin` 加 `--primary-locale en`，第一個 commit 的 `_redirects` | 3,492 位元組，與 repository 自己的 `.ts` 產生器在 `range.json` 為 `en` 的樹上的 `generateRedirects` 逐位元組相同；引擎跑完之後 `git status` 乾淨 |
| 互動答 `fr`（重問）、`1`、摘要答 `n`、第二輪全部按 Enter | 第二輪顯示 `Enter for en`，`range.json` 記 `en`，`_redirects` 同上 |
| 不選（`zh-TW`） | `_redirects` 與封存檔相同 |
| 耗時 | 載入副本 25～29 ms，每次產生 4～11 ms；整個指令約 4 秒，選不選 `en` 看不出差別（3.84 秒、4.02 秒，各一次） |
| `yaml` | 從套件自己的 `node_modules`（2.9.0）解析到 |
| 產生器拒絕（號碼重複、沒有 `platform/en/index.md`、舊版面） | CW-E16，多行訊息在同一行裡跳脫；exit 1，暫存資料夾已刪，目標不存在 |
| 第二次寫 `_redirects` 時 `EACCES` | CW-E09，路徑是暫存資料夾裡的那一個；exit 1，已清乾淨 |
| **第一次**寫（解壓縮）時 `EACCES` | 印出**一模一樣**的 CW-E09。所以第 24 列只能讓第二次寫入失敗，否則還沒實作就會綠 |
| 封存檔沒有 `platform/public/` | CW-E09，`ENOENT` |
| 套件資料夾名稱是 `a b#c%41`（第 27 列） | 以 file URL 載入：exit 0，輸出相同；改成直接用路徑載入（MW29）：CW-E16，`Cannot find module '…/a b'` |
| 升級時寫進暫存資料夾的 `range.json`（第 10 列） | 剛好兩次，都只有 `upstream`；靶場自己的檔案保留 `primaryLocale: en` |
| `step-9-redirects` 收到 SIGINT | exit 130，沒有訊息，已清乾淨 |
| 副本的 import 解析不到、雜湊同步更新 | CW-E16，訊息是 Node 的 `Cannot find package …`；同一個壞掉的套件不選 `en` 時 exit 0。套件路徑帶空白、`#`、`é` |

既有測試：在原型上跑了 create-wxl 的 25 個測試檔，22 個測試轉紅（清單在「Existing tests」），893 個維持綠色。其中 `setup-questions` 的「(d) EOF at S6」已經測錯對象：第 6 題變成 S7。create-wxl 其餘的測試檔與根目錄套件沒有跑。

### 2026-12-27 — 威脅模型：雜湊紀錄少列一個模組

**會被載入，已實測。** 把 `dist/source.json` 的 `redirectsFiles` 刪掉 `.vitepress/locales.mjs` 那一筆，並在那個檔案尾端加一行寫 stderr 的程式：原型執行 `--primary-locale en` 時印出那一行，exit 0。對照組：紀錄完整、只改檔案 → CW-E13。原因是 `validateSourceRecord` 只逐筆檢查紀錄裡有的檔案，加上「一定要有入口檔」。

這不是一般損壞會碰到的情況：`source.json` 要剛好少一筆而且仍是合法的 JSON，同時那個檔案也變了。能這樣改的人，也能直接把雜湊改成對的，那是 TB1 寫明不防的；產生器還會載入 `node_modules` 裡的 `yaml`，本來就沒有雜湊。發布端則已經擋住：X8 要求紀錄、檔案與 `prepareDist` 在 `HEAD` 的產物完全一致。

| 選項 | 內容 | 代價 |
|---|---|---|
| **A（建議）** | 不改，維持 T-0084 的候選票 | 手動改過的套件可能載入沒有核對過的模組；和「連雜湊一起改」是同一等級，TB1 已經寫明 |
| B | 第 2 步再要求 `dist/redirects/` 裡的檔案與紀錄的鍵完全相同 | 約 10 行加測試，改 L8 的行為，所以要改 spec；資料夾裡多一個無關的檔案（例如 Finder 的 `.DS_Store`）會讓每個 create-wxl 指令都停在 CW-E13，`upgrade` 也是 |
| C | 把七個路徑寫死在 `run.mjs` | 產生器多一個 import 就要改兩處，忘了就全部停在 CW-E13 |
| D | 第 2 步從入口檔沿著相對 import 走一遍，走到的每個檔案都要在紀錄裡 | 沒有 B 的誤擋，但執行期要多一段解析 import 的程式（發布端那一段靠子行程與實驗旗標，不能直接沿用），也要改 spec |

建議 A：B、C、D 能多擋的只有「紀錄少一筆」這種改法，對有意竄改的人沒有作用。這是設計選擇，由使用者決定。

### 2026-12-27 — 等使用者確認的決策

| 決策 | 內容 | 代價 |
|---|---|---|
| D1 | `--primary-locale <code>`，值要與語系清單完全相同，否則 CW-E02；與 `--lang` 互不影響 | 打 `EN` 或 `zh-tw` 會被拒絕，訊息只說值不合法，不列出可用的值（和 `--lang` 一樣；互動那一題答錯則會列出）；`--lang en` 建出來的仍是繁中靶場 |
| D2 | 互動多一題 S7，排在網站名稱之後、摘要之前；可答編號或代號，代號不分大小寫，Enter 保留目前的答案 | 每位老師多按一次 Enter；餵固定答案給互動提問的腳本會錯一格 |
| D3 | 每個新靶場都明寫 `primaryLocale`，`--no-setup` 也是（一律 `zh-TW`）；`--primary-locale` 不能和 `--no-setup` 並用 | 用 `--no-setup` 又要英文的老師，要等 T-0088 的 `fork:init --primary-locale` 或自己改檔案 |
| D4 | 不把這個值交給設定引擎，錯誤時印出的 `pnpm fork:init …` 也不帶 | 老師照印出的指令補做時看不到主語系，要看 `range.json` 才知道已經記好 |
| D5 | 原廠靶場不帶 `primaryLocale`，升級不改已記下的值 | 建立與升級走不同的寫法，要靠第 10 列守住，因為合併時不比 `range.json` |
| D8（create-wxl 那一半） | create-wxl 的語系清單副本再加上預設值，用測試對照網站的清單 | 加新語系時要改兩處，漏改由測試擋下 |
| D12 | 只有選了非預設語系才載入並執行產生器；選 `zh-TW` 就沿用下載的 `_redirects` | 繁中靶場的正確性靠發布檢查 X7；用 `CREATE_WXL_COMMIT` 指到檔案過期的 commit 時不會修正 |

另一項代價不屬於上面任何一個決策，但老師選 `en` 時會遇到：`en` 靶場的 `_redirects` 一定和上游不同，之後上游只要新增題目，升級就會在這個檔案衝突，要執行 `pnpm redirects:generate`（D13 已載明，T-0085 的報告會提示）。

### 2026-12-27 — challenger 的發現與處置

原文：`.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0087-challenge.md`（F1～F11 是發現，F12 是既有測試清單的核算，另有一項沒有編號）。沒有 P0、P1。處置都已寫進第 2 稿。

| # | 處置 | 說明 |
|---|---|---|
| F1 | 採納 | 標題改成「Existing tests that are not edited」，並寫明這些檔案有的會加新案例 |
| F2 | 採納 | `messages.test.mjs` 不動，從 Files 移除；新訊息的文字由第 11、13、22 列的字面值釘住 |
| F3 | 採納措辭 | 呼叫不存在的函式發生在第 23 列的 `try` 裡，所以是 CW-E16；第 27 列寫明原因 |
| F4 | 採納 | 第 29 列加上：引擎失敗後留下的靶場，紀錄是 `en`、`_redirects` 是 `en` 的內容 |
| F5 | 不採納 | `create-wxl/vitest.config.mjs` 的預設逾時已經是 30 秒，第 19 列不必另設 |
| F6 | 採納 | RF 寫明每道題目都有 `challenge.yaml`；第 18 列本來就比對兩個語系的內容不同，產生器丟錯時該列會先失敗 |
| F7 | 部分採納 | 它提的做法是載入後再比對載入了哪些模組，但那時模組已經執行過了，擋不住。改列為載入前檢查的選項 D；建議仍是 A |
| F8 | 採納 | 寫在代價表之後 |
| F9 | 採納 | D1 的代價補一句 |
| F10 | 不改 | 「closed by T-0088」照 `tickets.md` 的「Acceptance criteria」：那幾條 AC 還有別張票的列，由最後一張勾選 |
| F11 | 不改 | 產生器與升級的部分（T-0084、T-0085、T-0086）都在 `2293b4c` 裡；`fork:init --primary-locale` 還沒做，本票也不依賴它 |
| 沒有編號的一項 | 不成立，但補 mutation | 它說改用 `generateRedirects` 沒有列能分辨。那個函式不做版面檢查，第 22 列的「沒有首頁」與「舊版面」會分辨出來；補 MW33 |

challenger 沒有提到、自己在寫的時候找到的三項：`upgrade --primary-locale en` 今天的輸出就是最終文字（第 5 列）；解壓縮時的寫入失敗會讓第 24 列一開始就綠；MW17 若不看 stdout 會存活（第 16 列）。

### 2026-12-27 — master 的反例清單（M-1～M-19）與第 3 稿

master session 另派獨立審查者唯讀檢查 `ca2f94f`。每一項都先對照程式確認；需要執行才知道的，在 scratchpad 重建原型後實跑。列數仍是 35，案例都加在原有的列裡；mutation 由 33 變成 41（MW34～MW41）。

| # | 確認結果 | 處置 |
|---|---|---|
| M-1 | 成立，已實跑：`PRISTINE_FIXTURE` 加 `en` 是 CW-E16（`ENOENT`），`ENGINE_READY_FIXTURE` 加 `en` 是 CW-E09，RF 是 exit 0 | Conventions 加一條；各列 Scope 標明 fixture |
| M-2 | 成立 | 第 35 列加四個根目錄測試檔的指令，並加 `pnpm test --run` 全套一次。四檔在 `2293b4c` 是 491 個綠、1 個跳過 |
| M-3 | 成立 | 第 32 列改成同一句要同時有參數與版本；附上的指令在現在的兩份 README 都印 0 |
| M-4 | 成立。`#` 的情況已實跑：直接給路徑會找不到模組，給 file URL 正常；`c:` 也已看到 Node 的 `ERR_UNSUPPORTED_ESM_URL_SCHEME`（在 macOS 傳 Windows 樣式的路徑），沒有在 Windows 上跑 | Conventions「The spawned `bin`」 |
| M-5 | 成立 | Conventions 改寫：codeload 由替身回傳封存檔，其他丟錯，不呼叫真的 `fetch` |
| M-6 | HOME 成立；`GIT_CONFIG_NOSYSTEM` 不需要 | HOME 改成每一個 spawn 的案例都用暫存資料夾。程式自己會濾掉所有 `GIT_*` 並固定設 `GIT_CONFIG_NOSYSTEM=1`（`git-env.mjs`），從外面傳不進去 |
| M-7 | 成立，已實跑：絕對路徑印 skipping、exit 0；進到資料夾裡用相對路徑是 BLOCKED、exit 1；「尚未完成」會被擋 | 第 34 列 |
| M-8 | 成立；另外「根目錄」也含有「目錄」 | 第 31 列的 Boundary，第 32 列引用 |
| M-9 | 成立 | 第 31 列改成整串問題清單的字面值，加上帶反引號的三個樣式 |
| M-10 | 成立 | 第 7、8 列加案例；MW34 |
| M-11 | 成立，已實跑：`localeCompare` 把 `én` 與 `ＥＮ` 都當成 `en`；用 ASCII 小寫比對則會重問 | 第 13 列；MW35 |
| M-12 | 成立 | 第 15 列比對兩次摘要的最後一行；MW36 |
| M-13 | 成立 | 第 28 列 (b)；MW37 |
| M-14 | 成立，已實跑：我的原型在載入期間收到訊號後，仍然呼叫了 `redirectsFor` | 採第一個做法：載入後先檢查訊號，第 25 列斷言沒有呼叫；MW38。0005 寫的是「no new file-system operation starts」，讀樹也算，所以不必另外問使用者 |
| M-15 | 測試缺口成立；spec 並不模糊 | Reading 6：「S7 follows S5 in both passes」與 V1 的「directly after S5」已經決定 S7 在引擎檢查之前。第 15 列比對完整順序；MW39 |
| M-16 | 成立 | Stage 8 逐條列出 |
| M-17 | 成立，已實跑：`undefined is not a spy or a call to a spy!` | 預設的 `loadRedirects` 提前到 cycle 2 開頭 |
| M-18 | 成立 | 第 20 列；MW40 |
| M-19 | 成立。另外找到不必注入的案例：封存檔沒有 `platform/` 時，產生器丟出真的 `ENOENT` | 第 22 列兩個案例都加；MW41 |
| 附註 | 成立，目前不影響 | 第 3 稿仍然沒有拿掉權限的案例，Conventions 的 NW 已寫明 |

這一輪沒有新增要使用者決定的事。D1～D5、D8、D12 與雜湊紀錄那一題仍待使用者確認；master 的訊息不是使用者的核准。

### 2026-12-27 — 使用者確認決策，test plan 定案，階段 2 開始

以下由 master session 轉述，使用者沒有在本 session 直接回答。

master 在 2026-12-27 把 T-0087 的事項列成表：D1（旗標的值要和語系代號完全相同，與 `--lang` 無關）、D2（互動時多問一題，排在網站名稱之後）、D3（一律寫 `primaryLocale`；不能和 `--no-setup` 並用）、D4（這個值不交給設定引擎）、D5（升級用的原廠靶場不帶這個值）、D8（create-wxl 自己留一份語系清單）、D12（只有選非預設語系才執行產生器），建議都是「照 spec」；以及「雜湊紀錄少列模組」，選項 A 不改、維持候選票，B、C、D 各有新的故障方式，建議 A。各項的代價在先前的訊息已列給使用者，就是上面的代價表。同一則訊息也列了 T-0089 的事項。master 問：「兩張票的決策都照 spec、所有問題都選 A，可以讓它們進實作嗎？」使用者 2026-12-27 回答：「都照建議，進實作」。

- D1、D2、D3、D4、D5、D8（create-wxl 那一半）、D12 已確認，照 spec 實作。
- 雜湊紀錄少列模組：選 A，不在本票處理，維持候選票。
- 本票判定 spec 已有答案的兩項，master 同意並已列給使用者看：S7 排在引擎檢查之前；收到訊號後不再讀檔。
- test plan 第 3 稿（`2c43e1a`）由 master 依常設授權定案，使用者沒有親自逐列看過。coverage report table 填「not measured」，另附逐 seam 的 mutation 與先紅後綠紀錄（OQ-009）。

### 2026-12-27 — 候選票（都沒有開）

- 雜湊紀錄少列一個模組時會載入沒有核對過的模組（使用者選 A，不在本票處理）。
- `tests/unit/components/MergedNav.test.ts` 把 `/my-range` 寫死：老師的 GitHub repository 名稱含有 `my-range` 時，靶場的 CI 會失敗 4 個測試。與主語系無關，第 8 階段發現。
- CT-05 的延伸：產生器解析 `challenge.yaml` 時，YAML 警告會把控制字元原樣送到終端機。`scripts/challenge-numbers.ts` 加 `logLevel: 'error'` 即可，`fork-init.ts` 已有前例。
- `jsonValue` 與 `jsonStringifyEscaped` 不跳脫雙向控制字元（D10 的範圍），影響既有的多種訊息。
- 不分大小寫的檔案系統上，封存檔只有 `_Redirects` 時會寫進那個檔案；只有 `CREATE_WXL_COMMIT` 碰得到。

### 2026-12-27 — RP0 (c)：PR 的 CI

PR #122 在 `344755665f07c36806f2a3ce4c26a1f6cd945893` 的 10 項檢查全部通過，讀取指令是 `gh pr checks 122 --repo BrowserLaboratory/wxl-platform`。九項屬於 GitHub Actions run `52070288473`，另一項是 Cloudflare Pages 的部署。數字取自各 job 的 log（`gh run view --job <id> --log`）：

| job | 套件 | 結果 |
|---|---|---|
| `test`（161003314267） | 根目錄全套 | 156 個檔案，7,719 通過，8 跳過 |
| `fork-init-cross-os (windows-latest, 24)`（161003314348） | create-wxl | 47 個檔案，1,409 通過，49 跳過 |
| `fork-init-cross-os (macos-latest, 24)`（161003314447） | create-wxl | 47 個檔案，1,457 通過，2 跳過 |
| `fork-init-cross-os (ubuntu-latest, 24)`（161003314238） | create-wxl | 47 個檔案，1,453 通過，6 跳過 |
| `fork-init-cross-os (ubuntu-latest, 22)`（161003314305） | create-wxl | 47 個檔案，1,453 通過，6 跳過 |

`build`、`site-smoke`、`challenge-verify`、`prose-audit` 也都通過，沒有重跑過任何 job。log 只有跳過的數量，沒有逐一核對是哪些測試。以 file URL 載入產生器副本的案例因此也在 Windows 與 Node 22 上跑過。之後的 commit 只加這段紀錄。

### 2026-12-27 — 落地

- **合併**：[PR #122](https://github.com/BrowserLaboratory/wxl-platform/pull/122) 以 squash 合併到 `main`，commit `15edbef2060f9c70379c5386147af2a910f11e71`，時間 2026-12-27T06:55:12Z。master session 轉述：由 master 依使用者的常設授權（2026-12-26 重申涵蓋整個 epic 0011）合併，並列給使用者看。下面的 SHA、tree 與 CI 由本 session 用 git 與 `gh` 核對過。
- **tree 比對**：分支落後 `main`，少了 T-0089 的 #121 與 #123，所以 `main` 的 tree 不等於核准的 head `a6eb69b04d5fa790ad32961ea801aed13cc7e3da` 的 tree。改用 `git merge-tree --write-tree 1eb9cbda925ff3ec2d2c9fd7d212ec9894a06264 a6eb69b04d5fa790ad32961ea801aed13cc7e3da` 算出兩者合起來的 tree：`59a2b8fd7718dccddc9da3599603ad5b3d34a3c3`，與 `git rev-parse 15edbef^{tree}` 相同；`15edbef` 的上一個 commit 就是 `1eb9cbd`。
- **沒有一起測過的組合**：本票的改動加上 T-0089 的 skill 與 spec 改動，合併之前沒有一起跑過本機套件。以 `main` 在 `15edbef` 的 push CI 為準（下一項）。
- **CI**：PR 在 `a6eb69b` 的 10 項檢查全部通過（`gh pr checks 122`；Quality Gates 是 run 52071026920，第一次就過）。`main` 在 `15edbef` 的 push CI（run 52071699339）也成功：8 個 job 通過，`prose-audit` 照設定只在 PR 上跑，所以是 skipped。
- **master 的獨立核對**（master session 轉述，不是這個 session 看到的）：
  - 逐行讀過 `create-wxl/src` 七個檔與 `bin` 的 diff，也讀過 `README.md` 的改動。
  - 在自己的副本（head `3447556`）跑 create-wxl 套件，1,457 通過、2 略過。
  - 六個自寫的 mutation 都讓指名的測試轉紅：選預設語系時也載入產生器、`primaryLocale` 寫在 `upstream` 之前、載入後不檢查訊號、回答做 NFKC 正規化、旗標接受任何值、產生器出錯時吞掉並繼續。
  - 確認 `3447556..a6eb69b` 只改票檔、`f08c2c1` 之後產品程式沒有變（這兩項本 session 也用 `git diff --stat` 核對過）。
  - 查證 `tests/unit/components/MergedNav.test.ts:670`、`:718` 確實寫死 `/my-range`。
  - 沒有重跑根目錄全套，也沒有親自看第 8 階段的瀏覽器畫面。
- **master 依常設授權定案的兩項**（master session 轉述，會列給使用者看，不是使用者逐項回答）：
  1. **`/tdd` 的做法接受為偏離，照實記錄。** 每個循環的案例先一起擬好再逐一加入，許多標為 first 的案例加上時已經綠。接受的理由：完成的測試放回 `eb715c3` 有 137 個是紅的、42 個 mutation 全部轉紅、master 的六個也是。
  2. **第 6 階段的 Spec 審查**被安全機制中止後重派一次成功，觸發原因不明，照實記錄即可。
- **已知但沒修**：上面「候選票」的五項，都沒有開票。最值得先處理的是 `MergedNav.test.ts` 的 `/my-range`，因為老師取這個 repository 名稱就會遇到。
- 票改為 `done`。AC-5 在本票收尾；AC-4、AC-16、AC-17 由 T-0088 收尾。留給 T-0088 的：
  - README「設定紀錄與主語系」目前寫「已經建好的靶場……沒有工具代勞」，要補上 `fork:init --primary-locale`；GLOSSARY 設定紀錄詞條的「其他已經建好的靶場，主語系由老師自己記進去」也一樣。
  - `upstream-config.test.mjs` 現在釘住兩份 README 的整串問題清單，以及 `npm create wxl` 一節帶反引號的 `--primary-locale`、`en`、`zh-TW`。
  - 引擎開始接受 `--primary-locale` 之後，仍由第 29 列的測試守住「create-wxl 不把它交給引擎」；第 30 列守住兩份首頁都改名（A7 會開始讀紀錄）。
  - create-wxl 寫短連結的函式叫 `writeShortLinks`；沒有 `platform/public/` 時它停在 CW-E09，而 L10 要求 fork:init 建立那個資料夾，兩邊不同是照 spec。
