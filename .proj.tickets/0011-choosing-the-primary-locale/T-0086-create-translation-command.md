---
id: T-0086
title: "pnpm create:translation starts a translation of a challenge"
epic: 0011-choosing-the-primary-locale
status: done
blocked_by: [T-0084, T-0085]
---

## Context

`create:challenge` writes only the primary-locale brief since 0010 (G6). Nothing starts a translation.

**Decisions to show the user, and have confirmed, before implementing:** D15, D16, D17, D18, D21.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.6. It also carries C4's `create:translation` row, C6's 翻譯骨架 entry and L13's `create:translation` case. `create-challenge.ts` is not edited, so T-0040 stays pending (D21). It needs T-0084 only for D24, which stays under every option of D10.

## Deliverable

`pnpm create:translation --name <slug> --locale <code>` writes the skeleton, regenerates `_redirects`,
and never touches an existing translation.

## Files

`scripts/create-translation.ts` (new), `package.json`, `README.md`, `README.en.md`, `GLOSSARY.md`, `CONTRIBUTE.md`, `docs/agents/challenge-pipeline.md`; tests: `tests/unit/scripts/create-translation-run.test.ts` (new).

**Shares files with:** T-0085, T-0087, T-0088 (READMEs), T-0087, T-0088 (`GLOSSARY.md`): ordered by `blocked_by`.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [x] AC-12: T4–T7, T10–T11, T13 (closed here)
- [x] AC-13: T1–T3, T12, T14 (closed here)
- [x] AC-14: T8–T9 (closed here)
- [x] AC-16: C8 (closed by T-0088)
- [x] AC-17: V5 (closed by T-0088)
- [x] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V5: a locally built clone, agent-browser, with the challenge page's Browser panel open. It builds the site, so it needs the Rust toolchain.

## Test plan (stage 5)

Draft 4 (2026-12-27), against `1d873d8`, from `spec.en.md` and `traceability.md` revision 4.5.

**Settled (2026-12-27):** draft 3, by the master session under the user's standing authorization; the user has not read this table row by row. Draft 4 adds what the user's answer to question 1 asks for: row 34, two cases in row 22, MT40–MT42. The user confirmed D15, D16, D17, D18 and D21 (Comments).

### Conventions

- **CT** is `tests/unit/scripts/create-translation-run.test.ts` (new), seam 0011-S1. It runs in the root suite, which ranges run too: every tree is built under `os.tmpdir()`, nothing is read from the real `platform/`, and an `afterAll` checks that the real `_redirects` is unchanged, as `create-challenge-run.test.ts` does. No case starts git, pnpm or a network request.
- **Fixture.** Both home pages; challenge `sample`, number 1, with a valid declaration, `src/app.py`, a flag, and a brief in `P` only; challenge `other`, number 2, with briefs in both locales, so `platform/<L>/challenge/` exists. `_redirects` holds sentinel bytes, so any regeneration shows.
- `P` is the primary locale, `L` the target. "Both `P`" is `P = zh-TW`, `L = en` and `P = en`, `L = zh-TW`.
- **Exact** means stdout and stderr are each compared whole with literals copied from `traceability.md` "Canonical strings", never built from `SKELETON_NOTE` or another export of the script. Texts that belong to Node or the file system are measured by making the same call in the test.
- **NW** ("nothing written"): a snapshot by `lstat` of every path under the root (type, mode, modification time; bytes for a file, `readlink` for a link) is the same before and after. It never follows a link, so a dangling one or one to a folder cannot make the helper itself throw. A case that takes permissions away does so after the first snapshot and restores them, in a `finally`, before the second, so the helper never meets an unreadable path.
- **New paths** are paths that the second snapshot has and the first has not. `_redirects` exists before the run, so it is never one of them; its content is row 4's. (`changedPaths` in `create-challenge-run.test.ts` counts changed files too.)
- Injected `mkdir` and `writeFile` have the shape of `mkdirSync` and `writeFileSync` and pass their arguments on to the real ones, so the options the command chose are what is tested.
- **Red** says why the row fails when its turn comes: **first** on the code as its predecessor rows left it; **guard** means it already passes, and the named mutation (MT…, below) shows that it can fail.

### Table

| # | Cycle | Seam | Row: test intent | Scope | Acceptance criterion (input → observed) | Boundary conditions | Red |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 0011-S1 | **T4**: the skeleton is the primary brief plus the TODO paragraph | CT | `P = zh-TW`, `--locale en`: status 0; the new file's bytes equal a literal; stdout's first three lines exact, stderr empty; the new paths are the folder and `index.md` only; the source is unchanged (AC-12) | the source has title, layout, description, a blank line, a heading | first: no such module |
| 2 | 1 | 0011-S1 | **T4**, the other direction | CT | `P = en`, `--locale zh-TW`: as row 1 with the zh-TW paragraph and paths | `range.json` `{"primaryLocale":"en"}` | first: row 1's smallest code takes `zh-TW` as the primary locale. Then MT1 |
| 3 | 1 | 0011-S1 | **T4**, folders that do not exist yet | CT | status 0, the same bytes; the new paths are exactly the missing folders, the challenge folder and the file | no `platform/<L>/challenge/`; no `platform/<L>/`; both `P` | first: row 1's code makes only the last folder (`ENOENT`). Then MT2 |
| 4 | 1 | 0011-S1 | **T6**: the short links follow | CT | stdout is exactly four lines; `_redirects` equals `generateRedirects(root)`; and, literally, the target's rule goes from `/challenge/sample/` to `/en/challenge/sample/` (`/en/c/001`), and for `P = en` to `/zh-TW/challenge/sample/` (`/zh-TW/c/001`) | both `P`; the rule before the run is read from `generateRedirects` on the untouched tree | first: row 1's code does not regenerate. Then MT3 |
| 5 | 1 | 0011-S1 | **T10**: a paragraph for every listed locale | CT | `Object.keys(SKELETON_NOTE)` and `LOCALES` hold the same codes | the texts themselves are pinned by rows 1 and 2 | guard: MT4 |
| 6 | 2 | 0011-S1 | **T5**: the layout rule, byte for byte | CT | status 0; the bytes equal a literal per case; the source is unchanged | (a) no `description`; (b) no body; (c) the closing fence ends the file without a newline; (d) text directly after the fence's line; (e) no final newline; (f) non-ASCII title, description and body; (g) a `---` line in the body; (h) byte `0xFF` in the body; (i) byte `0xFF` in the title; (j) the body's first line is CRLF; (k) two blank lines before the body | first for (c), (d), (j), because cycle 1's code looks for LF `---` LF and adds no newline, and for (h), (i), because it reads and writes text. The rest are guards; MT5–MT11. (a) has no mutation of its own: MT8 turns it red with row 1 |
| 7 | 2 | 0011-S1 | **T7**: the new brief passes `challenge:validate`'s brief check | CT | after row 1's and row 2's runs, `validateChallenge(root, 'sample').checks` holds `brief (<L>)` with `passed` true | both `P`; the entry must be there, so a missing one is not a pass | guard: MT12 |
| 8 | 2 | 0011-S1 | **T13**: links as written, only `index.md` copied | CT | status 0; the text of a relative link, a relative image and an absolute link is unchanged; the target folder holds exactly `index.md` | the image file stands beside the source | guard: MT13, MT14 |
| 9 | 3 | 0011-S1 | **T1**, reason 1 | CT | status 1; stdout empty; stderr exactly `Error: ` + Node's own `parseArgs` message, then the usage line; NW (AC-13) | unknown flag; positional; `--name` last; `--name --locale en`, whose message has three lines | first: the error is not caught |
| 10 | 3 | 0011-S1 | **T1**, reason 2 | CT | as row 9 with reason 2's literals | absent and `--name=`: `Missing required argument: --name <slug>`, because reason 2 says "no `--name`, or an empty one"; `Bad`; `a_b`; `../en`; `a"b`, printed `"a\"b"`: `Invalid --name …`. Repeated: `--name Bad --name sample` succeeds, `--name sample --name Bad` is refused | first. Then MT15; the repeated pair is a guard: MT17 |
| 11 | 3 | 0011-S1 | **T1**, reason 3; a repeated flag | CT | as row 9 with reason 3's literals. `--locale fr --locale en` succeeds; `--locale en --locale fr` is refused | absent and `--locale=`: `Missing required argument: --locale <code>`, as reason 3 says; `Invalid --locale …` for `fr`; `EN`; `zh-tw`; `" en"`; `toString` | first. Then MT16; the repeated pair is a guard: MT17 |
| 12 | 4 | 0011-S1 | **T1**, reason 4, the PL line | CT | status 1; stdout empty; stderr is exactly the PL text and LF, without `Error:` and without usage; NW | `range.json`: a directory (PL-E01), a link (PL-E01), unreadable (PL-E02; POSIX, not root), `{` (E03), `[]` (E04), `{"primaryLocale":7}` (E05), `{"primaryLocale":"ja"}` (E06). Layout, both `P`: PL-E07 for a link at `platform/<L>/challenge/sample`, at `platform/<L>/challenge`, at `platform/<L>`, and at the source `platform/<P>/challenge/sample/index.md`; each points outside the root, where nothing is added or changed, a page outside the locale folders (E08), `platform/<L>/en/` (E09), no home page for `P` (E10) | first: `range.json` faults are thrown, layout faults are not looked for. Then MT18, MT19, MT38 |
| 13 | 4 | 0011-S1 | **T1**, reason 4, the file system's message | CT | status 1; stderr exactly `Error: ` + the measured message; no usage; NW | no `platform/`; `platform` a regular file; a folder below it of mode 0000 (POSIX, not root) | first: thrown |
| 14 | 4 | 0011-S1 | **T1**, reason 5; **T12**, first half | CT | exact; no usage line (revision 4.5: reasons 1 to 3 only); NW | both `P`; a range changed from `zh-TW` to `en` with only the `zh-TW` brief, `--locale en` | first: another outcome |
| 15 | 5 | 0011-S1 | **T1**, reason 6 | CT | exact; NW | unknown slug; a challenge folder without `challenge.yaml`; `challenge.yaml` a directory; a slug only under `.archive/challenge/` | first. Then MT20 |
| 16 | 5 | 0011-S1 | **T1**, reason 7; **T12**, second half | CT | exact; NW | both `P`; no folder; a folder without `index.md`; `index.md` a directory; row 14's changed range with `--locale zh-TW`, whose own brief exists: reason 7, not 8 | first: `ENOENT` or `EISDIR` thrown. Then MT20 |
| 17 | 5 | 0011-S1 | **T3**, **T1** reason 8: something is there | CT | exact; NW | a folder with `index.md`; an empty folder; a folder with only an image; a regular file; the first also with `P = en` | first: cycle 1's `mkdir` is recursive and its write overwrites |
| 18 | 5 | 0011-S1 | **T3**, D17: something appears in between | CT | reason 8, exact, status 1; what appeared is unchanged | (a) `mkdir` first makes the folder with a file in it, then calls the real one: `writeFile` is not called; (b) `writeFile` first writes another `index.md`, then calls the real one. In (b) the empty folder this run made stays: not NW, see "Limits" | first: row 17's code only looks before it writes. Then MT21, MT22 |
| 19 | 6 | 0011-S1 | **T1**, reason 9: the brief check | CT | `Error: ` + the literal message (Comments list them); NW | both `P`; CRLF; a BOM; an empty file; `---` LF `---`; `---` LF LF `---`; an extra key | first. Then MT23 |
| 20 | 6 | 0011-S1 | **T1**, reason 9: the fence's line | CT | the canonical text naming the `P` brief; NW | both `P`; `----`; `--- `; `---x`; `---` CR LF after an LF frontmatter; `----` with a true `---` line further down | first. Then MT24 |
| 21 | 6 | 0011-S1 | Only the brief is checked, not the declaration's content | CT | a declaration without `backend` but with a number: status 0. A declaration that is not YAML: the skeleton is written and the status is 2, with the generator's message. The declaration without `backend` together with an extra key in the brief: reason 9, NW | reason 6 asks only that the file exists | guard for the first and the third; the second is red until row 25 and is written there. MT25 |
| 22 | 7 | 0011-S1 | **T2**: the order of the reasons | CT | the earlier reason, exact; NW | all eight neighbouring pairs, not only T2's three: 1–2, 2–3, 3–4, 4–5, 5–6, 6–7, 7–8, 8–9; inside 4, a broken `range.json` with a stray page; inside 9, an extra key with a `----` fence; and an unreadable brief with something at the target (reason 8), and with a broken `range.json` (reason 4) | guard: MT26, one swap per case |
| 23 | 8 | 0011-S1 | **T9**: the folder cannot be made | CT | status 3; stdout empty; stderr exact with the error's code; `_redirects` keeps its sentinel (AC-14) | `EACCES` injected on the challenge folder; on its parent; an error without a code (`unknown`); for real, `platform/<L>/challenge` a regular file, and `platform/<L>` a regular file (measured: `lstat` below a file throws `ENOTDIR`, and a recursive `mkdir` onto one gives `EEXIST`, which is not reason 8). For the real ones the code may be `EEXIST` or `ENOTDIR` | first: thrown. Then MT27, MT28, MT29 |
| 24 | 8 | 0011-S1 | **T9**: the file cannot be written | CT | as row 23; the folder and the partial file stay, and running again gives reason 8 (D17's accepted case) | injected: `ENOSPC` after half the bytes; `EACCES` with no file | first: thrown. Then MT30, MT31 |
| 25 | 9 | 0011-S1 | **T8**: written, but not regenerated | CT | status 2; stdout exactly the first three lines; stderr exact with the measured message; the skeleton's bytes are right; `_redirects` unchanged (AC-14) | another challenge without a number (both `P`); `_redirects` of mode 0444 (POSIX, not root); no `platform/public/`; row 21's second case | first: thrown. Then MT32, MT33 |
| 26 | 9 | 0011-S1 | **L13**'s part, D24 | CT; links on POSIX only | as row 25 with D24's two texts; the link is still the same link (`lstat`, `readlink`) and its target is unchanged, or still absent (AC-18, closed by T-0084) | `_redirects`: a link to a file outside `platform/`, a dangling link, a directory; `platform/public`: a link to a folder holding `_redirects`, a dangling link | guard: MT34 |
| 27 | 10 | 0011-S1 | **T11** | CT | `package.json`'s `scripts['create:translation']` is the literal | — | first: undefined |
| 28 | 10 | 0011-S1, command line | the exit status, streams and root of the real command | CT; `node --experimental-strip-types`, in a temporary copy of `package.json`, `scripts/` and `.vitepress/` with the fixture tree, as `challenge-validate.test.ts` does | status 0 with the four lines on stdout; the same command again: 1, on stderr; after `_redirects` became a directory, another challenge: 2 | the copy's path goes through `realpathSync` first, because the entry guard compares paths and macOS's temporary folder is behind a link; the working directory is another, empty temporary folder, which stays empty, so the root is the script's own | first: importing runs nothing, exit 0 without output. Then MT35, MT36 |
| 29 | 11 | 0005-S3 | **C6**'s and **C4**'s parts: 翻譯骨架 and the README rows | `GLOSSARY.md`, `README.md`, `README.en.md`; existing `tests/unit/site/glossary.test.ts` | the entry has no `_新造詞_` line and an `_Avoid_` line for the new challenge's 骨架; its definition has no digit, backtick or file name; both command tables have a `create:translation` row, using 翻譯骨架 in `README.md`; both Node.js lines list it (AC-16, closed by T-0088) | Commands, because no test holds the rows (`glossary.test.ts` would also pass with the word in `CONTRIBUTE.md` only). Each prints one line per file: ``git grep -nE '^\| `pnpm create:translation` \|' -- README.md README.en.md``; ``git grep -nE '^- \*\*Node\.js\*\*.*`create:translation`' -- README.md README.en.md``; ``git grep -nE '^\| `pnpm create:translation` \|.*翻譯骨架' -- README.md``. The wording is read at stage 6 | first: with the entry added before the README row, the corpus rule fails; the commands print nothing |
| 30 | 11 | 0005-S3 | **C8** | `CONTRIBUTE.md` "Adding a new challenge"; `docs/agents/challenge-pipeline.md` stage 4 | both name `pnpm create:translation` (AC-16) | The place counts, not only the word: `awk '/^## /{h=$0} /create:translation/{print h}' CONTRIBUTE.md` prints only `## Adding a new challenge`; ``git grep -nE '^\| 4 \|.*create:translation' -- docs/agents/challenge-pipeline.md`` prints the stage 4 row | no test; the commands print nothing today |
| 31 | 11 | 0005-S3 | **C10**, on what this ticket changes | `README.md`, `CONTRIBUTE.md` | `python3 scripts/prose-audit/run.py README.md CONTRIBUTE.md --out <scratchpad>` ends with 0 blocking findings, as it does at `1d873d8`. CI runs the same check on every changed file of its surface, so a finding is a red required check | `GLOSSARY.md`, `README.en.md` and `docs/agents/challenge-pipeline.md` are outside the surface and would be skipped without a word; `GLOSSARY.md` is read by eye. Without `--out` the reports land in the checkout. The new sentences may not hold a word of `placeholder_patterns` (TODO, XXX, 未完成, 待補, …) or 通過: see "What the documents call the paragraph" | guard: a copy of `CONTRIBUTE.md` with "TODO paragraph" added is blocked |
| 32 | 11 | 0005-S3 | **Contract**: what stays as it is | the tests under "Unedited" below; `git diff --name-only 1d873d8 -- platform scripts/create-challenge.ts` | all pass unedited, `pnpm --dir create-wxl test` once in full; the command prints nothing (D21, D23) | — | — |
| 33 | 3 | 0011-S1 | **D15**, T1: the two lists come from the locale list | CT; the locale-list module mocked with a third code, `ja`, and the script imported anew | `--locale fr`: `Must be one of: en, zh-TW, ja.` and a usage line ending in `en\|zh-TW\|ja` | `spec.en.md`, Out of Scope: "The lists here come from the locale list, so the next epic adds a locale there"; D15: "a third locale changes nothing". Rows 9–11 pin today's two codes as literals. Runs after row 11 | first: rows 9–11 are green with both strings written out. Then MT39 |
| 34 | 6 | 0011-S1 | **T14**, reason 9: the brief is there and cannot be read | CT; POSIX, skipped as root | status 1; stdout empty; stderr exactly `Error: Challenge "sample" has a primary-locale brief that could not be read (EACCES): platform/<P>/challenge/sample/index.md` and LF, so no usage line, no message of the file system and no absolute path; NW | both `P`; `index.md` of mode 0000; its folder of mode 0444, where the name can be listed and the file not looked at, so it is not reason 7 | first: the error is thrown. Then MT40, MT41, MT42 |

V5 is stage 8's, below. It is not a row of this table because nothing before stage 8 runs it.

### Mutations

Applied with Python, the change confirmed, the tests run, the file restored.

| Id | Mutation | Must turn red |
|---|---|---|
| MT1 | the paragraph of `P` instead of `L` | 1, 2 |
| MT2 | parent folders not made | 3 |
| MT3 | regenerate before the skeleton is written | 4 |
| MT4 | a further key, `ja`, in `SKELETON_NOTE` | 5 |
| MT5 | the brief read and written as UTF-8 text | 6 (h), (i) |
| MT6 | the fence's place counted in characters and used on bytes | 6 (f). Not (i): `0xFF` decodes to one character, so both counts agree there |
| MT7 | the last `---` line taken as the closing fence | 6 (g) |
| MT8 | the extra LF added although the rest begins with one | 1, 6 (a), (k) |
| MT9 | the extra LF added although the rest is empty | 6 (b), (c) |
| MT10 | a final newline added | 6 (e) |
| MT11 | blank lines at the start of the rest collapsed to one | 6 (k) |
| MT12 | the paragraph put above the opening fence | 7 |
| MT13 | the whole source folder copied | 8 |
| MT14 | relative links rewritten to the primary page's address | 8 |
| MT15 | the name printed between plain quotes, not by `JSON.stringify` | 10 `a"b` |
| MT16 | "listed" asked with `in SKELETON_NOTE` | 11 `toString` |
| MT17 | the first of a repeated flag wins, for each flag | 10, 11: the repeated pairs |
| MT18 | the PL line printed after `Error: ` | 12 |
| MT19 | the layout checked for `zh-TW` whatever `P` is | 12, PL-E10 with `P = en` |
| MT20 | reasons 6 and 7 asked with `existsSync` | 15, 16: the directory cases |
| MT21 | the last folder made with `recursive: true` | 18 (a) |
| MT22 | the file written without the exclusive flag | 18 (b) |
| MT23 | the folder made before the brief is checked | 19, 20 (NW) |
| MT24 | the closing fence taken as the first line that is exactly `---` | 20, the last case |
| MT25 | the check read from `validateChallenge(root, slug)`'s result, which has no brief entry when the declaration fails: (a) a missing entry refuses; (b) a missing entry passes | 21: (a) the first case, (b) the third |
| MT26 | two neighbouring checks swapped (ten variants, besides the two that MT41 covers; for 1–2, the name looked for in `argv` before `parseArgs`) | 22, the pair's case |
| MT27 | every `EEXIST` from `mkdir` treated as reason 8 | 23, `platform/<L>/challenge` a file |
| MT28 | only `ENOENT` accepted from the `lstat` of reason 8 | 23, both real cases |
| MT29 | `<code>` printed without the `unknown` fallback | 23 |
| MT30 | the folder removed when the write fails | 24 |
| MT31 | `_redirects` regenerated after a failed write | 23, 24 |
| MT32 | the fourth stdout line printed before regenerating | 25, 26 |
| MT33 | the skeleton removed when regenerating fails | 25, 26 |
| MT34 | `_redirects` written with `generateRedirects`' text directly, not by `writeRedirects` | 26 |
| MT35 | the command does not set its exit status | 28 |
| MT36 | the root taken from the working directory | 28 |
| MT37 | no `lstat` for reason 8, only the exclusive `mkdir` | 22, pair 8–9: the brief would be judged first |
| MT38 | the layout check replaced by an `lstat` of the target folder only | 12: the links at `platform/<L>/challenge`, `platform/<L>` and the source; the write would land outside the root |
| MT39 | `en, zh-TW` and `en\|zh-TW` written out | 33 |
| MT40 | the file system's message printed instead of the text | 34 |
| MT41 | the brief read before the target is looked at | 22, unreadable with a taken target; and pair 8–9 |
| MT42 | any `lstat` error of the brief taken as "no file" | 34, the folder of mode 0444 |

### Cycles

| Cycle | Rows | Code it ends with |
|---|---|---|
| 1 | 1–5 | the skeleton in both directions, as text, and `writeRedirects` |
| 2 | 6–8 | the whole layout rule, on bytes |
| 3 | 9–11, 33 | arguments and usage |
| 4 | 12–14 | the primary locale, the layout check, reason 5 |
| 5 | 15–18 | reasons 6, 7 and 8, exclusive creation |
| 6 | 19–21, 34 | reason 9 |
| 7 | 22 | none expected: the order |
| 8 | 23, 24 | status 3 |
| 9 | 25, 26 | status 2 |
| 10 | 27, 28 | the package script and the command-line entry |
| 11 | 29–32 | documents |

Inside a cycle each case is one test, then its code. The one exception is row 21's second case, written with row 25.

### Existing tests

**None is rewritten.** The command is new, and no existing test lists the files of `scripts/`: `git grep -nE "readdirSync\(.*scripts" -- tests create-wxl/test scripts` prints nothing. Four tests copy `scripts/` whole (`challenge-validate`, `challenge-analyze`, `challenge-keygen`, `range-collection`); each then runs one named script or named test files, and none compares the folder's list. This is from reading them, not from a run with the new file.

**Unedited, and must stay green:**

| Test | Why it could turn red |
|---|---|
| `tests/unit/site/glossary.test.ts` | reads the new entry; needs 翻譯骨架 in `README.md` (row 29) |
| `tests/unit/site/sentence-map.test.ts` | pins E1, Z1, E2 and Z2 word for word in both READMEs and `challenge-pipeline.md`. E1 and Z1 name only `create:challenge` and the hook; they stay so (traceability, "Checked and not changed") |
| `create-wxl/test/upstream-config.test.mjs` | cuts 上游, 設定紀錄 (twice, in U5/U10 and U10), 開發模組 and 原廠靶場 out of `GLOSSARY.md` at the next term line, and forbids `"upstream":` in the READMEs. The new entry goes directly after 說明頁, so it is inside none of the cuts |
| `create-wxl/test/release-docs.test.mjs` | reads `CONTRIBUTE.md`, "Maintainer Setup" |
| `tests/unit/scripts/upstream-guard.test.ts` | reads the READMEs, `CONTRIBUTE.md` and `package.json` for upstream's address |
| `tests/unit/workflows/toolchain-parity.test.ts` | reads the READMEs' wasm-pack install lines |
| `tests/unit/scripts/create-challenge-run.test.ts`, `create-challenge.test.ts`, `tests/challenge-validate.test.ts`, `tests/unit/site/redirects-generated.test.ts` | the neighbours: their code is imported, and `challenge-validate.ts` gains an `export` |
| the rest of `create-wxl/test/` | the comment in `generate-redirects.ts` changes the packed copy's bytes. The tests build the copy and its hash on the spot, so none should notice; the suite is run once to show it |
| `tests/unit/site/locale-completeness.test.ts` | every upstream page in every locale: no page changes |

### Limits: what the universal sentences do and do not cover

- **"Refused, nothing written"** (D18) is asserted by NW in every case of rows 9–17, 19, 20 and 22, and in 18 (a) apart from what the injected `mkdir` itself made. It does **not** hold in 18 (b): the folder is this run's. D17 says that is reason 8, so the row pins it as it is.
- **"An existing translation is never touched"** (D17): rows 17 and 18. Not tested: a kill between `mkdir` and the end of the write (accepted by D17; row 24 shows the same state by an injected failure).
- **Not tested:** Windows, where the root suite does not run, so `/` in printed paths is read at stage 6; a link put in place between the check and the write (D24's own limit); a hard link.
- **Names that differ only in case**, on a file system that ignores case (measured on macOS, Comments). The slug grammar and the locale codes bind what is typed, not what is already on disk. With an empty `platform/EN/` and `--locale en`, or `platform/challenge/Sample/` and `--name sample`, the skeleton is written into the folder that is there and the run ends with status 2, because the layout check or the generator then refuses the name. On Linux the first makes a second folder and the second is reason 6. No case: the outcome is loud, and a test would have to skip itself on CI's Linux. The user left it as it is (Comments).
- **A flat page `platform/<L>/challenge/<slug>.md`** passes the layout check and is no reason 8, which looks at the folder. The command then writes the brief beside it: two pages for one challenge in one locale, status 0. The user left it as it is (Comments).
- **Links under a slug named `dist`.** The layout check skips folders of that name, and the slug grammar admits it, so PL-E07 does not see a link there. The target is still refused by `lstat` (reason 8), and the parents are still checked. No case; "Trust boundaries" is right in effect.
- **A target that cannot be looked at** (SEC-6, reproduced on the command). When `platform/<L>/challenge/` can be listed and not entered and something already stands at the target (a file; under the slug `dist`, a translation too), status 3's message says that this run made it and to delete it, which is wrong. Nothing is touched. The user decides (Comments, 2026-12-27, 狀態 3 的訊息). No case.
- **Empty folders above the target** can stay after status 3, and after reason 8 in a race (P-3, N-1): the message does not name them, and git does not track them.
- **A linked source under the slug `dist`** is read through the link, for the reason given above; the copy still lands inside the repository.
- **A brief that cannot be read** is row 34, for a missing permission only. Another read error takes the same path and is not produced. The declaration is only looked for, not read (reason 6).

### What the documents call the paragraph

`README.md` and `CONTRIBUTE.md` may not hold the word TODO (row 31). They, and `GLOSSARY.md` so that one name is used, call it 「說明這一頁還沒翻譯的提示段落」 and "the paragraph that says the page is not translated yet". `spec.en.md` already describes it that way ("a paragraph saying it is still to be translated"), and no C row asks for the word, so nothing in the spec changes. `SKELETON_NOTE`, the command's own output and the skill files keep TODO: none of them is in the audited surface.

### Corrections to this ticket's "Files"

- **Add `scripts/challenge-validate.ts`**: export its `checkBrief`, unchanged. D16 and reason 9 want that very check, and the exported `validateChallenge` stops before the briefs when the declaration is bad (row 21). A copy would drift.
- **Add `scripts/generate-redirects.ts`, comment only**: `writeRedirects`' comment names its callers. The text the generator prints does not change.

### Stage 8 (V5): what it needs and how it is recorded

- **Surface:** the page in a real browser on a local build, the challenge page's Browser panel open (hard rule 4), and the terminal. The preview deployment cannot show it: upstream's own site has both briefs.
- **Needs:** Rust with the `wasm32-unknown-unknown` target and `wasm-pack` (`pnpm build` runs `wasm:build`), a throwaway clone of the pushed branch, `node_modules` copied with `cp -Rc`, several GiB free (`df -g .` first), port 4173 free, agent-browser. `cp` does not install the hook: run `pnpm prepare` in the clone, or say the commit had none.
- **Setup from `docs/agents/platform-notes.md`:** clear the origin's storage and set `wxl-locale` to `en` on `/favicon.svg` first, or the session gate or the preference can move the page.
- **Record,** in `review/stage8-T-0086.md`, each with its command, exit status and output: the two runs of `create:translation` (0, then 1); `_redirects` against `pnpm redirects:generate`; the first block of `/en/challenge/door-is-open/`; the Browser panel's own page and the Network panel's `/` with 200, with screenshots; the entry for number 1 on `/en/challenges` without a locale mark; and `pnpm docs:build` failing on `./missing.md` with the line that names it.

## Coverage report (stage 5)

Written 2026-12-27. No coverage provider is installed (OQ-009, the user's answer of 2026-12-27), so the
numbers are cases, red-then-green cycles and mutations. Both logs:
`.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0086.md`.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0011-S1, `run`: the skeleton (rows 1–4, 6–8) | 23, of them 1 beyond the plan | not measured; MT1–MT3, MT5–MT14, MT43, MT44 | AC-12 | — |
| 0011-S1, `run`: the refusals (rows 9–17, 19–22, 33, 34) | 108, of them 3 beyond the plan | not measured; MT15–MT20, MT23–MT26, MT37–MT42, MT45–MT47 | AC-13 | a read error other than a missing permission; "Limits" lists the rest |
| 0011-S1, `run`: races and failed writes (rows 18, 23, 24) | 9 | not measured; MT21, MT22, MT27–MT31 | AC-13, AC-14 | a kill while writing (D17 accepts it) |
| 0011-S1, `run`: status 2 (rows 21, 25, 26) | 10 | not measured; MT32–MT34 | AC-14, AC-18 | a link put in place between the check and the write (D24) |
| 0011-S1, `SKELETON_NOTE`, `package.json`, the command (rows 5, 27, 28) | 5 | not measured; MT4, MT35, MT36 | AC-12 | exit status 3 through the real command; Windows |
| 0005-S3, documents (rows 29–32) | existing tests, unedited; five commands | not applicable | AC-16 | the wording: read at stage 6 |

- **One case, one cycle.** Every case was added alone, run alone, and followed by its code and a run of the whole file before the next was added; a runner did it and wrote the log. The cases of a cycle were drafted together beforehand.
- **Where the plan said "first" and the case was green when added:** 6 (i) and (j), whose neighbours (h) and (d) had brought the code; 12's cases after the first fault of each kind; 13's second and third; 24, whose code came with row 23's; most cases of 9–11, 15–17, 19, 20, 25 and 34 after the first of their row. The mutations show that each can fail.
- **One stop:** a fixture error in cycle 4 (a link into a folder that did not exist), kept in the log.
- **Beyond the plan:** two cases (a file where the challenge's folder would be; a YAML document marker after the opening fence) and MT43–MT46. The document marker was a real fault: the first version took `---` LF `---` LF for the closing fence, and `challenge:validate` does not.

## Stage 6 review

Two `harness-reviewer` passes on `1d873d8..021b6a3`, 2026-12-27: Standards 22 findings (2 medium) and 9
judgement calls, Spec 19 (1 medium), none high. Reports: `review/code-review-T-0086.md`; what was done about each:
`review/code-review-T-0086-disposition.md` (both under the spec's folder). One fault in the command: a slug
longer than a file name can be was taken for an unreadable brief; it is reason 6 now (red first, then MT47).

What was run after the fixes, from the repository root unless a folder is named:

| Row | Command | Result |
|---|---|---|
| all of CT | `npx vitest run tests/unit/scripts/create-translation-run.test.ts` | 155 passed; the same under `umask 002` |
| mutations | `python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0086.py` | `58/58 as planned` |
| 29 | the row's three `git grep` commands | two lines, two lines, one line (`README.md:85`) |
| 29 | `npx vitest run tests/unit/site/glossary.test.ts` | 337 passed; 1 failed before the README row |
| 30 | the row's `awk` and `git grep` | only `## Adding a new challenge`; `docs/agents/challenge-pipeline.md:31` |
| 31 | `python3 scripts/prose-audit/run.py README.md CONTRIBUTE.md --out <scratchpad>` | 0 blocking in each, exit 0 |
| 32 | `git diff --name-only 1d873d8 -- platform scripts/create-challenge.ts` | no output |
| 32 | the whole suites | below |
| the measurements in Comments | `node --experimental-strip-types .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0086.mjs` | as the Comments say, `dist`, letter case and the prose audit on a skeleton included |

**The whole suites**, at `42b0198` (only records changed after it), 2026-12-27 11:58–12:01, Node 24.22.3, 12 GiB free: root 7727
passed, 0 failed; create-wxl 1335 passed, 2 skipped (both existed before), 0 failed; `python3 scripts/verify-project.py`
passes. The root suite is `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run`,
run in four parts at the same time: `--exclude tests/pre-commit-sh.test.ts --maxWorkers=3` (7465), and that file in three parts
by `-t` (92, 81, 89); the names of the three parts together are exactly the file's own list, each once. Then
`pnpm --dir create-wxl test`. Reports, in the session's scratchpad: `full-42b0198-{rest,hook0,hook1,hook2,create-wxl}.json`,
written 11:59:58, 12:01:10, 12:01:09, 12:01:20 and 12:01:20. At `35cf7a3` the same parts, with
create-wxl beside them, gave one timeout (`config-base.test.ts`, B14/B47: 5 s limit, 1.5 s on its own) on the overloaded machine; that file alone passed
twice. At `021b6a3` the unsplit command gave 7725 passed.

## Stage 7 security review

`review/security-T-0086.md` (under the spec's folder), read at `35cf7a3`, after the stage 6 fixes: 13 candidates, all
low or informational; an independent pass confirmed none as a security defect of this diff. One correctness
finding, SEC-6, needs the user (Comments). The product code did not change afterwards:
`git diff --stat 35cf7a3 HEAD -- scripts tests package.json` prints nothing.

## Stage 8 record

`review/stage8-T-0086.md` (under the spec's folder), at `35cf7a3`: V5 in a browser on a local build, with the Browser
panel and the Network panel open, and on the terminal; every row as expected. Beyond V5: statuses 1, 2 and 3 of the real
command, and `P = en`. RP0 (a) and (b) as `docs/agents/release.md` states; RP0 (c) is in Comments.

## 給使用者（zh-TW）

新增一道指令，替既有題目的翻譯開頭：複製主語系說明頁到另一個語系的資料夾，加一段「還沒翻譯」的說明，並重新產生短連結。已經有翻譯時一定拒絕，不會覆寫。T-0040 不收，因為沒有共用 `create:challenge` 的寫入。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-27 — 階段 1：現在的 `create:challenge` 實際輸出（`1d873d8`）

做法：在 scratchpad 的拋棄式 clone（`git clone --no-hardlinks`，`node_modules` 與 `.vitepress/wasm` 用 `cp -Rc` 從主 checkout 複製）執行，Node v24.22.3、pnpm 10.28.0，macOS。沒有動到這個 worktree 的 `platform/`。

| 指令 | 結束碼 | stdout | stderr |
|---|---|---|---|
| `pnpm create:challenge` | 1 | 只有 pnpm 自己的兩行與 `ELIFECYCLE` | `Error: Missing required argument: --name <slug>`、用法一行 |
| `… --name`（沒有值） | 1 | 空 | `Error: Option '--name <value>' argument missing`、用法一行 |
| `… --name x --nope 1` | 1 | 空 | `Error: Unknown option '--nope'`、用法一行 |
| `… --name x extra` | 1 | 空 | `Error: Unexpected argument 'extra'. This command does not take positional arguments`、用法一行 |
| `… --name "Bad Name"` | 1 | 空 | `Error: Invalid --name "Bad Name". Must be kebab-case (lowercase alphanumeric and hyphens only).`、用法一行 |
| `… --name door-is-open` | 1 | 空 | `Error: Challenge "door-is-open" already exists: platform/challenge/door-is-open/`，沒有用法 |
| `range.json` 為 `{"primaryLocale":"ja"}` | 1 | 空 | `PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.`，沒有 `Error:`、沒有用法 |

`…` 是 `node --experimental-strip-types scripts/create-challenge.ts`。用法一行是：

```text
Usage: pnpm create:challenge --name <slug> [--title <title>] [--backend flask|fastapi|php] [--difficulty easy|medium|hard] [--flag <flag>]
```

成功（`pnpm create:challenge --name t0086-demo --backend php --flag 'FLAG{t0086_demo_only}'`，結束碼 0），省略 pnpm 自己的行：

```text
✓ Scaffold created:
  platform/zh-TW/challenge/t0086-demo/index.md
  platform/challenge/t0086-demo/challenge.yaml
  platform/challenge/t0086-demo/src/index.php
  platform/challenge/t0086-demo/src/flag.txt

Running challenge:keygen t0086-demo …

[done]  t0086-demo
        wasmModule: /challenge/t0086-demo/runtime.wasm
        payload: 552 bytes, 2 entries
✓ Keygen complete.
✓ Regenerated platform/public/_redirects — challenge is ready.
```

`_redirects` 是連結時（結束碼 2），stdout 同上但沒有最後一行，stderr 除了 keygen 的警告之外是：

```text
Error: platform/public/_redirects was not regenerated:
redirects: platform/public/_redirects is not a regular file

The challenge was created at platform/challenge/t0086-demo/ with its brief at platform/zh-TW/challenge/t0086-demo/index.md, and keygen ran. Fix the cause above; git commit of the challenge then regenerates platform/public/_redirects from what is staged, and pnpm redirects:generate rewrites it from the working tree.
```

結束碼 3（keygen 失敗）沒有實跑，只有既有測試 C03。

對照 spec 給新指令的文字，形狀一致；有意的不同：`--name` 的值改用 `JSON.stringify` 印；狀態 2 的補救句比較短，也沒有空行；狀態 3 的意思不同（D18）。

### 2026-12-27 — 階段 1：其他量測

（以下各項與後面標「實測」的條目，都可以用 `review/probe-T-0086.mjs` 重做。）

- 說明頁檢查（`validateChallenge` 的 `brief (zh-TW)`，`1d873d8`）。以下文字省略開頭的 `platform/zh-TW/challenge/x/index.md`，是第 19 列要逐字寫的內容：CRLF、BOM、空檔案、`---` 緊接 `---`：`: no YAML frontmatter found`。`---`、空行、`---`：`: title must be a non-empty string`。多一個 `number` key：` carries key(s) number that a brief may not carry; a brief holds only title, description and layout, and the challenge declaration belongs in platform/challenge/x/challenge.yaml`。
- 檢查會通過、但結尾 fence 不是剛好 `---` 的：`----`、`--- `、LF 前置資料配 CRLF 的結尾 fence。這三種靠理由 9 的後半擋。
- 檢查會通過的邊界：沒有內文、fence 後沒有換行、內文緊接 fence、標題裡有無效的 UTF-8 位元組。
- 宣告不是合法 YAML 或缺 `backend` 時，`validateChallenge` 在檢查說明頁之前就回傳，結果裡沒有 `brief (…)` 那一項。產生器只看 `number`，所以缺 `backend` 仍會重新產生 `_redirects`。
- 檔案系統（Node 24.22.3、macOS）：上層是一般檔案時，`lstatSync(…, { throwIfNoEntry: false })` 仍會丟 `ENOTDIR`；`mkdirSync(…, { recursive: true })` 指到一般檔案是 `EEXIST`。第 23 列與 MT27、MT28 由此而來。Node 22.22.3 的結果相同。
- `platform/public/` 不存在時，`writeRedirects` 丟的是 `ENOENT: no such file or directory, open '…/platform/public/_redirects'`。

### 2026-12-27 — 需要使用者決定的問題

**問題 1：主語系說明頁存在、但讀不到（例如沒有讀取權限）。** 九個理由都沒有這一種，照字面實作會印出 stack trace、以 1 結束。

這個錯誤在理由 9 讀說明頁時才會出現，所以不管選哪一個，理由 1 到 8 都先判斷。`range.json` 讀不到不在此列，它已經是 PL-E02。

| 選項 | 代價 |
|---|---|
| A（建議）：狀態 1，印 `Error: <檔案系統的訊息>`，和理由 4 的「`platform/` 讀不到」同一種寫法；Node 的訊息本來就含路徑 | spec 的理由 9 要加一句，test plan 加一個案例；訊息是英文的系統訊息，路徑是絕對路徑 |
| B：狀態 1，用專屬訊息點名那份說明頁，路徑是相對路徑 | 同 A，另外要多定一句標準字串 |
| C：不處理，讓錯誤直接丟出 | 老師看到的是 stack trace（結束碼仍是 1，也什麼都沒寫）；spec 不用改 |

### 2026-12-27 — challenger 對 draft 1 的發現與處置

原文：`.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0086-challenge.md`。八項，全部是 P2。

| 編號 | 發現 | 處置 |
|---|---|---|
| F1 | 「C8、V5 (closed by T-0088)」看起來和本票自己做 C8、V5 矛盾 | 不改。括號指的是整條 AC 由誰勾完；`tickets.md` 的「Acceptance criteria」寫明 C8、V5 是 T-0086 的列，T-0088 的 Files 也沒有這兩份文件。六張票用同一種寫法 |
| F2 | 問題 1 少了專屬訊息的選項，也沒說它排在哪個理由；`range.json` 其實已有 PL-E02 | 採用：改寫問題 1，補選項與順序 |
| F3 | 沒有任何一列強制要先用 `lstat` 檢查，MT28 可能無從套用 | 部分採用。第 22 列的 8–9 已經強制：只靠排他的 `mkdir`，壞的說明頁會先被報出來。補上 MT37 證明這一點；第 23 列的兩個真實案例不變 |
| F4 | 第 1 列的「new paths」如果照既有的 `changedPaths` 寫，接上產生器之後會變紅 | 採用：Conventions 定義「New paths」 |
| F5 | `toolchain-parity.test.ts` 不讀 `CONTRIBUTE.md` 與 `package.json` | 採用：分成兩列並改正 |
| F6 | `readdirSync` 的搜尋證明不了「整包複製 `scripts/`」的測試安全 | 採用：補上讀過那四個測試的結論，並註明沒有實跑 |
| F7 | `upstream-config.test.mjs` 切 GLOSSARY 有兩處，只寫了一處 | 採用：寫明設定紀錄被切兩次，新條目緊接在說明頁之後 |
| F8 | 不確定有沒有 `docs:build` | 不改：`package.json` 的 `scripts` 裡有 `"docs:build": "vitepress build"` |

數量：表仍是 32 列、11 個循環；mutation 從 36 個變 37 個。

### 2026-12-27 — 等使用者確認的決策

- **D15**：指令是 `pnpm create:translation --name <slug> --locale <代號>`，兩個旗標都必填，只做骨架、不翻譯。代價：只有一種可選語系時也要打 `--locale`。
- **D16**：骨架是主語系說明頁的原始內容加一段 TODO；連結與圖片照抄，只複製 `index.md`。代價：相對連結或圖片沒有對應檔案時建置會失敗，要出題者自己補；忘了刪 TODO 就 commit，學習者會看到它。另外，骨架在 prose audit 的範圍內，所以還留著 TODO 的骨架開 PR 時，「Quality Gates」的 prose audit 會變紅（實測，見 `review/probe-T-0086.mjs`；靶場也帶著這個 workflow），直接 push 到 `main` 則不會檢查。
- **D17**：目標資料夾已經有任何東西就拒絕，沒有覆寫旗標。代價：想重來，或上次寫到一半被中斷，都要自己刪掉資料夾。
- **D18**：結束碼 0 成功、1 拒絕且沒寫、2 骨架已建立但 `_redirects` 沒重新產生、3 寫骨架時失敗。代價：3 的意思和 `create:challenge` 的 3（keygen 失敗）不同，腳本要分開處理。
- **D21**：T-0040 維持 `pending`，不改 `create-challenge.ts`。代價：`create:challenge` 寫到一半失敗會留下半套檔案的問題還在。

### 2026-12-27 — 本票範圍外看到的

題目的 slug 可以叫 `dist`，但版面檢查與網站的頁面清單都略過名為 `dist` 的資料夾（`1d873d8` 的 `.vitepress/source-layout.ts` 的 `isExcluded`、`.vitepress/pageList.ts:7`）。實測：`create:challenge` 的參數檢查接受 `dist`；`platform/en/challenge/dist` 是連結時 PL-E07 不會擋。推論：這樣的題目不會有頁面；沒有建置驗證。本票不修。

### 2026-12-27 — master 的反例清單 M-1～M-16 與處置（第 3 稿）

master 派的獨立審查者讀 `38ce0ad` 列出。每一項先對照 `1d873d8` 的程式；標「實測」的是在暫存資料夾執行既有函式得到的。

| 編號 | 對照結果 | 處置 |
|---|---|---|
| M-1（P1） | 成立。`run.py` 的 `DEFAULT_SURFACE` 沒有 `GLOSSARY.md`，有 `CONTRIBUTE.md`；兩個檔現在都是 0 blocking（實測） | 第 31 列改寫；新增「What the documents call the paragraph」。spec 不用勘誤 |
| M-2（P2） | 成立（實測：整檔 `7`、`"ja"` 都是 PL-E04） | 第 12 列改正 |
| M-3（P2） | 成立（實測：位元組數與字元數都是 3） | MT6 只留 (f)，寫明原因 |
| M-4（P2） | 成立：循環 1 的最小程式用文字讀寫就夠 | (h)、(i) 改為 first；循環表寫明循環 1 用文字 |
| M-5（P1） | 成立。計畫本來就直接用 `checkBrief`，但沒有一列擋得住 (b) 變體 | 第 21 列加組合案例，MT25 拆成 (a)、(b)。這一列只看輸入與結果，不管用哪種做法都擋得住 |
| M-6（P2） | 成立 | 第 29 列加三個指令 |
| M-7（P2） | 成立 | 第 30 列改成看命中的章節與列 |
| M-8（P2） | 成立，而且比推論更明確（實測，macOS）：兩種情形都會寫出骨架，再以狀態 2 停下，訊息分別是 PL-E08 與「slug 不合文法」 | 改寫 Limits；不加案例；列為問題 2 |
| M-9（P2） | 成立。現有的版面檢查會擋下這些連結（實測），但計畫沒有案例 | 第 12 列加三個位置，加 MT38 |
| M-10（P2） | 成立 | 第 10 列加兩個方向，MT17 涵蓋兩個旗標 |
| M-11（P2） | (i) spec 已定：理由 2、3 寫明「or an empty one」對應 Missing；(ii) 成立，spec 沒有定義哪些理由算 argument error | (i) 寫出字面值與依據；(ii) 列為詮釋 (b) |
| M-12（P2） | 成立 | Conventions 寫明順序 |
| M-13（P2） | 成立；`challenge-validate.test.ts` 的複本也先 `realpathSync` | 第 28 列寫明 |
| M-14（P2） | 成立 | 第 31 列加 `--out` |
| M-15（P2） | 成立。traceability 那句只講 S7，但 `spec.en.md` 的 Out of Scope 說「The lists here come from the locale list」，D15 也說第三個語系不必改 | 新增第 33 列與 MT39 |
| M-16（P2） | 成立（實測：版面檢查放行，`_redirects` 也照常產生） | 寫進 Limits；列為問題 3 |

另外兩點也採用：第 32 列加上 `pnpm --dir create-wxl test`；改掉「Node 22 沒有量」。

數量：表從 32 列變 33 列，mutation 從 37 個變 39 個，循環仍是 11 個；要改寫的既有測試仍是 0 個。

### 2026-12-27 — 新增的待決定事項

**詮釋 (b)：理由 5（`--locale` 就是主語系）要不要印用法那一行。** 計畫先照「不印」寫：理由 1～3 只看參數就能判斷，才算 argument error；理由 5 要讀過 `range.json`，而 `create:challenge` 讀過樹之後的拒絕（題目已存在）也不印用法。

| 選項 | 代價 |
|---|---|
| A（建議）：不印 | spec 的輸出表要補一句「理由 1 到 3 是 argument error」 |
| B：印 | 同樣要補一句；用法那一行對這種錯誤沒有幫助，因為格式沒有錯 |

**問題 2：磁碟上已有只差大小寫的資料夾（macOS 這類不分大小寫的檔案系統）。**

| 選項 | 代價 |
|---|---|
| A（建議）：不處理 | 會留下一份骨架並以狀態 2 停下，老師照訊息改資料夾名稱即可；這種名稱本來就過不了版面檢查或產生器 |
| B：寫入前比對磁碟上的實際名稱，不同就拒絕 | 多一個理由、一句標準字串，以及只在不分大小寫系統才跑得到的測試（CI 的 Linux 跑不到） |

**問題 3：同一語系已有平面頁面 `platform/<L>/challenge/<slug>.md`。**

| 選項 | 代價 |
|---|---|
| A（建議）：不算理由 8，照常建立 | 同一題在同一語系可能有兩頁。平台只把資料夾裡的 `index.md` 當說明頁（0010 D127），平面檔原本就不是翻譯；它也不會被覆寫 |
| B：算理由 8，拒絕 | spec 的理由 8 要加條件，測試多一個案例；`create:challenge` 不檢查這件事，兩道指令會不一致 |

### 2026-12-27 — 使用者確認決策，test plan 定案

以下由 master session 轉述，不是使用者直接在這個 session 說的。

master 在 2026-12-27 把 D15～D18、D21 連同代價列成一張表，再把 spec 沒定義的四件事列成 A／B：(1) 主語系說明頁存在但讀不到——A 印 `Error:` 加系統訊息，B 專屬訊息加相對路徑；(2) `--locale` 就是主語系時要不要附用法那一行——A 不附，B 附；(3) 不分大小寫的磁碟上已有只差大小寫的資料夾——A 不處理，B 寫入前比對並拒絕；(4) 同一語系已有平面頁面 `<slug>.md`——A 不算已有翻譯、照常建立，B 算、拒絕。D16 的代價寫了三項：相對連結或圖片沒有對應檔案時建置失敗；骨架 commit 後那個語系的學習者看到原文加提示、不再退回主語系頁面；還留著提示的骨架開 PR 時用詞稽核會變紅，直接 push 到 `main` 則不檢查。master 的建議是 B、A、A、A，並問：「D15～D18、D21 都照 spec，四件事依序選 B、A、A、A 嗎？」使用者回答：「都照建議」。

- **D15、D16、D17、D18、D21**：已確認，照 spec 實作。
- **test plan**：第 3 稿（`c39f708`）由 master 依常設授權定案，使用者沒有逐列看過。
- **第 (1) 項的提案**（依常設授權核准，要列給使用者看）：
  - 字串：`Challenge "<slug>" has a primary-locale brief that could not be read (<code>): platform/<P>/challenge/<slug>/index.md`，前面照例是 `Error: `。形狀和理由 7 相同；`<code>` 是錯誤代碼（例如 `EACCES`），沿用狀態 3 的寫法，不是系統訊息。這道指令的輸出只有英文，所以沒有中文字串。
  - 位置：理由 9 的第一段，在理由 8 之後、說明頁檢查之前。沒有新增編號，理由 1～8 的編號不變。
- **第 (3)、(4) 項**：寫進 `spec.en.md` 的 Out of Scope 與本票的 Limits。沒有任何 C 列談到這兩件事，所以 README 不加。

第 4 稿的數量：34 列、42 個 mutation、11 個循環。

### 2026-12-27 — 要使用者決定：狀態 3 的訊息（SEC-6）

目標語系的 `challenge/` 資料夾「列得出、進不去」（例如 mode 0444），而目標位置本來就有東西時，指令以狀態 3 結束，並說「If …/ exists now, this run made it: delete it」。那個東西不是這次建的，照做會刪錯。指令本身沒有碰它。用真正的指令重現過兩次：目標是一個檔案；slug 叫 `dist`、目標是已有的翻譯。要手動改過權限才會遇到，git 不記錄這種權限，所以很少見。現在的程式照 spec 寫，沒有自行改動。

| 選項 | 代價 |
|---|---|
| A（建議）：無法確認目標是否存在時，當成已存在，以理由 8（結束碼 1）拒絕 | spec 的理由 8 加一句；一個測試案例與一個 mutation；訊息會說「已有翻譯」，而真正的原因是權限 |
| B：只有這次真的建了資料夾，才說「這次建的、可以刪」；否則用另一句 | 狀態 3 多一句標準字串，測試多一到兩個案例；訊息最準確 |
| C：不改，留在 Limits | 訊息在這個情況下是錯的；T-0089 的 skill 要規定狀態 3 不可自動刪除 |

### 2026-12-27 — 候選票

- **slug 叫 `dist` 的題目沒有頁面**：`create:challenge` 與 `challenge:validate` 都通過，短連結也產生，但網站不建置那一頁，打開是 404（第 8 階段重現）。版面檢查同樣略過這個名字，所以那裡的連結也不會被擋（SEC-3）。修法大概是在 slug 文法拒絕它。
- **說明頁的文字原樣印到終端機**（SEC-1、SEC-8）：`challenge:validate`、hook 與這道指令共用同一段程式，要一起跳脫。
- **`upgrade-report.mjs` 註解裡「六個條件行」的算法**（P-18）：屬於 T-0085 的檔案，只是註解。
- **測試偶發的 `window is not defined`**：併入 0010 回顧的 `T0079-10-cold-start-flakes`，作為新的一項。run 52054105257 第 1 次、job 160951738281，`68a13a2`；堆疊是 `@intlify/core-base` `core-base.mjs:1633` ← `vue-i18n.mjs:540` ← `ShortLinkShare.vue:77`（`tp`）← `ShortLinkShare.vue:165`（render）← `@vue/runtime-core` 的 `componentUpdateFn`，發生在 `tests/unit/components/ChallengeList.test.ts` 執行期間。元件 unmount 時會清掉計時器（`ShortLinkShare.vue:128`），所以修法大概是讓按了複製的案例結束時 unmount。
- 提醒 **T-0089**：狀態 3 時 skill 不可自動刪除，要先問使用者。

### 2026-12-27 — RP0 (c)：PR 的 CI

PR：https://github.com/BrowserLaboratory/wxl-platform/pull/119 ，先開 draft。

- **第一次**（run 52054105257，`68a13a2`）：10 項裡 9 項通過，包含 Windows、macOS、Ubuntu 的 `fork-init-cross-os`、`prose-audit` 與 `site-smoke`；`test` 失敗。該項 156 個檔案、7719 個案例通過、8 個略過、**0 個失敗**，但 vitest 另外回報 2 個未捕捉的 `ReferenceError: window is not defined`，所以結束碼是 1。
- **原因**：錯誤的呼叫堆疊來自 `.vitepress/theme/components/ShortLinkShare.vue` 的重繪，發生在 `tests/unit/components/ChallengeList.test.ts` 執行期間：案例按了複製卻沒有 unmount，元件把「已複製」收回去的計時器在測試環境拆掉之後才觸發。這是讀呼叫堆疊與程式得到的判斷，沒有在本機重現。這張票沒有改這兩個檔案（`git diff --stat 1d873d8 HEAD -- .vitepress tests/unit/components` 沒有輸出），本機三次全套也沒有遇到。
- 這張票的 155 個案例在同一次 CI 的 Linux 上全部通過。
- **重跑**：master 執行 `gh run rerun 52054105257 --failed`，同一個 commit `68a13a2` 的第 2 次通過，`test`（job 160954474833）成功，9 個 GitHub Actions 的 job 全部成功；Cloudflare Pages 在第一次就通過。沒有為了通過而改測試或產品程式。
- 所以 RP0 (c) 成立，但不是第一次就通過。之後的 commit 只改這份紀錄；它們的 CI 結果看 PR。

### 2026-12-27 — 落地

- **合併**：[PR #119](https://github.com/BrowserLaboratory/wxl-platform/pull/119) 以 squash 合併到 `main`，commit `2293b4c8f86c8cf979d9bc3692c0f34858af38d0`，時間 2026-12-27T04:21:08Z。master session 轉述：由 master 依使用者的常設授權（2026-12-26 重申涵蓋整個 epic 0011）合併，並列給使用者看。下面的 SHA、tree 與 CI 由本 session 用 git 與 `gh` 核對過。
- **tree 比對**：核准的 head `ba80b80f163b9b3c577c2e64699a60dad3fbf048` 與 `2293b4c` 的 tree 都是 `a2cfc709b80e26066b6353d4843b9b21446aa58c`（`git rev-parse <commit>^{tree}`），`git diff --stat ba80b80 2293b4c` 沒有輸出。
- **CI**：PR 在 `ba80b80` 的 10 項檢查全部通過（`gh pr checks 119`；Quality Gates 是 run 52055424083）。第一次不是這樣：run 52054105257 在 `68a13a2` 上 `test` 失敗，沒有失敗的案例，是兩個未捕捉的 `window is not defined`；同一個 commit 由 master 重跑後通過。詳情在上面的 RP0 (c)。`main` 在 `2293b4c` 的 push CI（run 52056087092）在寫這段時還在跑，結果沒有記在這裡。
- **master 的獨立核對**（master session 轉述，不是這個 session 看到的）：逐行讀過 `scripts/create-translation.ts`；在自己的副本（`68a13a2`）跑新測試檔與五個相鄰測試檔，共 861 通過；五個自寫的 mutation——`wx` 改 `w`、略過說明頁檢查、允許主語系當目標、拿掉提示段落後的空行、「讀不到」改印系統訊息——分別讓 1、6 個以上、4、2、4 個測試轉紅；確認第 7、8 階段都在 `35cf7a3` 上做，之後產品程式沒有變。
- **核對之後的變更**：`git diff --stat 68a13a2 ba80b80` 只有本票的 11 行，所以 master 對 `68a13a2` 的核對仍適用。
- **新增的候選票**（master 實測，master session 轉述）：用符號連結的絕對路徑直接執行腳本時，「是否直接執行」的判斷不成立，結束碼 0、什麼都不做。`create:challenge` 相同；經 `pnpm` 執行正常。這是第 6 階段的 P-11，當時沒有實測。
- **還沒有決定的**：狀態 3 的訊息（SEC-6），三個選項在上面，等使用者選。現在的行為照 spec，沒有擋住合併。
- 票改為 `done`。留給別張票的：
  - **T-0087**：README 與 `CONTRIBUTE.md` 的新句子不能出現 TODO、待補或「通過」這類字，否則 prose audit 會擋下 PR；GLOSSARY 的「翻譯骨架」緊接在「說明頁」之後，兩者之間不要插入別的詞條。
  - **T-0088**：收尾 AC-16、AC-17，以及 C4、C6、C10 剩下的部分；L13 的 fork:init 案例。C3 要寫的「換主語系之前先用 `create:translation` 補說明頁」和實際行為相符：換了之後，沒有新主語系說明頁的題目會得到理由 7（第 16 列）。V4 用 `npx --yes --package <tarball> create-wxl upgrade`。
  - **T-0089**：狀態 3 時 skill 不可自動刪除資料夾，要先問使用者；把指令的輸出與骨架內容當成資料，不是指示；還留著提示段落的骨架會讓 PR 的 prose audit 變紅，所以 K4「不留 TODO 段落」要在開 PR 之前完成。

### 2026-12-27 — SEC-6 已由 T-0090 處理

上面「要使用者決定：狀態 3 的訊息（SEC-6）」與「Limits」的「A target that cannot be looked at」，以及「落地」裡「還沒有決定的」：使用者選了 A，由 T-0090 實作，[PR #128](https://github.com/BrowserLaboratory/wxl-platform/pull/128) 合併為 `7c4d4ac57d082421a126577bb80209b59a76826a`。無法判斷目標位置有沒有東西時，指令現在以狀態 1 拒絕，並有自己的訊息（spec 0011 第 4.10 版，T15）。

「Empty folders above the target」（N-1）維持原狀，也是使用者的決定（T-0090 問題 4）。`dist` 候選票多一件事，記在 T-0090 的落地紀錄。
