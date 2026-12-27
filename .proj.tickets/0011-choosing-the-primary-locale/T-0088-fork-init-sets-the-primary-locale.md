---
id: T-0088
title: "pnpm fork:init sets the primary locale and needs only its home page"
epic: 0011-choosing-the-primary-locale
status: processing
blocked_by: [T-0084, T-0087]
---

## Context

fork:init cannot set the primary locale (G3), and `--site-name` fails once a translation's home page is
deleted, although the build allows that (G4; 0010 U145, U152, U-O8).

**Gate lifted: D10 is settled as option A** (the user, 2026-12-26; see Comments).

**Decisions to show the user, and have confirmed, before implementing:** D6, D7, D8 (engine half), D9, D10 (settled: option A), D11, D22, D25.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.8. 0010's tests for U114, U145 and U152 change (see Overridden contracts). As the last ticket that edits the READMEs it closes the rows its predecessors began (C2, C4, C6, C10, C11). It asserts L13's fork:init case.

## Deliverable

`--primary-locale` creates `range.json` or sets its one key, byte for byte, and regenerates `_redirects`.
`--site-name` needs only the primary locale's home page and refuses the old layout by name.

## Files

`scripts/fork-init.ts`, `.claude/skills/wxl-fork-init/SKILL.md`, `.agents/skills/wxl-fork-init/SKILL.md`, `README.md`, `README.en.md`, `GLOSSARY.md`, `.proj.specs/OPEN-QUESTIONS.md`, `.proj.specs/0011-choosing-the-primary-locale/review/`; tests: `fork-init.test.ts`, `upstream-config.test.mjs`.

**Shares files with:** T-0085, T-0086, T-0087 (READMEs, `GLOSSARY.md`, `upstream-config.test.mjs`): ordered by `blocked_by`. None with T-0089.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-4: F14 (closed here)
- [ ] AC-7: F1–F5 (closed here)
- [ ] AC-8: F6–F13, F15 (closed here)
- [ ] AC-9: L10–L12, F16 (closed here)
- [ ] AC-10: H1–H8 (closed here)
- [ ] AC-15: K5 (closed here)
- [ ] AC-16: C2–C4, C6–C7, C9–C11 (closed here)
- [ ] AC-17: V3–V4 (closed here)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V3, V4: throwaway clones after `pnpm install`, with the hook present; the locally packed tarball for V4. Terminal. What each run needs and records is at the end of the test plan.

## Test plan (stage 5)

Draft 2 (2026-12-27; it answers the challenger's 11 findings, Comments), against `a6307b5500dbbe5e7c80f3855087e914f03f91de`, from `spec.en.md` and
`traceability.md` revision 4.8. **Not settled:** the master session has not reviewed it, and the user has
not confirmed D6, D7, D8 (engine half), D9, D11, D22 and D25 nor answered Q1–Q4 (Comments). No test, product
code or skill text is written before that.

Three blocks, each with its own table, cycles and mutations:

| Block | Holds | Needs |
|---|---|---|
| **A**, the flag, `range.json` and `_redirects` | F1–F16, L10–L12, L13's fork:init case | nothing |
| **B**, `--site-name` and the home pages | H1–H8, D9, D25; 0010 U114, U145, U152 rewritten | A's cycles 1–3: the flag as a source of `P`, A10's reading of `range.json`, `redirectsFor` in the flagged cases |
| **C**, documents and skill | K5, K6's part, C2–C4, C6, C7, C9–C11, C12's part | A and B: it describes what they do. C4 (the engine's header, row C9) is edited last, with the final code |

### Conventions

- Tests of A and B go into `tests/unit/scripts/fork-init.test.ts`, not a new file: CI's `fork-init-cross-os` names that file and runs it on Windows and macOS (`upstream-only-jobs.test.ts` and `upstream-config.test.mjs` pin the command), and `--rebrand` leaves it alone (`SELF_EXCLUDE`). Ranges run it too, so nothing here may hold only upstream.
- Seams: 0004-S1, `parseForkInitArgs(argv)` and `runForkInit(args, { projectRoot, redirectsFor? })`, and the command line as the existing "S2" describe spawns it.
- **PF** is a new fixture in the test file: `writeFixture` plus a challenge with both briefs, one with only the `zh-TW` brief, one with only the `en` brief, a `zh-TW` page and a folder of pages (old-address rules), and `platform/public/_redirects` holding **sentinel bytes** no generator writes. Every flagged case that has to finish uses PF or a named variant. `writeFixture` itself does not change: T6 runs every subset of its write items (2ⁿ), so `CONVERGENCE_X_CASES` does not gain the flag either; A19 has its own four states.
- `redirectsFor` in S1 cases is the repository's real `scripts/generate-redirects.ts`, wrapped in a spy where a row counts calls. **Real text for `P`** is `generateRedirects(tree)` on a second tree with a `range.json` naming `P`; never a stored copy, never read back from the run.
- **NW** ("nothing written"): a new `treeState(root)` that walks with `lstat`: path, kind, mode, modification time, bytes, or a link's target; empty folders included; an unreadable file is recorded as unreadable, not thrown. The existing `snapshotTree` sees neither links nor folders. Modes are restored before the second call.
- **Exact** means the whole message or file compared with a literal copied from `traceability.md`.
- Temporary roots are `realpathSync`ed. Link cases use `junction` for folders and are skipped on Windows for files; mode cases are skipped on Windows and as root. A failing write is injected by a **folder** at `<file>.fork-init-tmp`, which `writeAnchorFile` cannot unlink: it works on every system and as root (measured), so no error code is asserted.
- The spawned command line uses a copy: the existing CLI fixture plus the generator's real modules (`scripts/generate-redirects.ts`, `scripts/challenge-numbers.ts`, `.vitepress/{locales,primary-locale,source-layout,layout-error}.ts`, and the real `.vitepress/challenge/shortLink.ts` in place of the one-line stub). Nothing uses the network in any phase.
- **Red**: **first** fails on the code as the rows before it left it; **guard** already passes then, and the named mutation shows that it can fail. Before cycle 1 every flagged row fails with `unknown flag`; that is not counted as its red.

### Block A: the flag, `range.json` and `_redirects`

| # | Cycle | Row: test intent | Acceptance criterion (input → observed) | Boundary conditions | Red |
|---|---|---|---|---|---|
| A1 | 1 | **F14**, the engine's copy | the engine's exported `LOCALES` and `DEFAULT_PRIMARY_LOCALE` equal those of `.vitepress/locales.ts`, order included (AC-4; create-wxl's half is T-0087's) | — | first: no such exports. Then MA1, MA2 |
| A2 | 1 | **F1**: listed values | `args.primaryLocale` is the value; without the flag it is `undefined` (AC-7) | `en`, `zh-TW`; the `=` form | first: unknown flag |
| A3 | 1 | **F2**: anything else | `ForkInitArgError`, exact: `--primary-locale must be one of: en, zh-TW, got: <JSON.stringify(value)>` | `fr`, `EN`, `zh-tw`, `zh`, `" en"`, `"en "`, `--primary-locale=` | first: unknown flag. Then MA3–MA5 |
| A4 | 1 | **F3**: shape | the two existing texts, exact | twice; last argument; followed by a flag | first: unknown flag |
| A5 | 1 | **F4**: with `--rebrand` | exact: `--rebrand cannot be combined with ` and the given flags in the order `--host`, `--origin`, `--site-name`, `--primary-locale` | all 15 non-empty subsets of the four (the existing test's 7 become 15, exact); `--primary-locale fr` gives the same error | first. Then MA6 |
| A6 | 1 | **F5**: validated last | the `--site-name` error when both are wrong; one more entry in the "T49" list | — | first. Then MA7 |
| A7 | 2 | **F6**: no `range.json` | the three-line form, whole file; in `changedFiles`; the warning, exact, once (AC-8) | both values | first |
| A8 | 2 | **F7**: the edit table | whole file equals the literal; parsing it gives the old object with the key set | the 25 shapes under "Edit cases" | first. Then MA8–MA14 |
| A9 | 2 | **F8**: the key has another value | the value alone becomes the flag's | `"zh-TW"`, `5`, `null`, `"fr"`, an array holding `"]}"`, an object over several lines; the key first, middle and last | first. Then MA9 |
| A10 | 2 | **F9**: already equal | bytes and modification time unchanged; not listed; no warning | plain; `\u` escapes; repeated with the last one equal; `_redirects` stale at the same time, which is still regenerated from cycle 3 on | guard: MA15, MA37 |
| A11 | 2 | **F10**: A10's tree errors | exact text; exit 1; NW; the message holds nothing of the file (a sentinel stands in each unparsable one) | folder; link to a valid file; dangling link; BOM; empty; `{`; a trailing comma; a comment; UTF-16; `[]`, `5`, `null`, `"x"`. And, if Q4 is answered so, an object nested 20,000 deep → `could not be edited` | first. Then MA16–MA19 |
| A12 | 2 | **F11**: without the flag | `range.json` and `_redirects` keep bytes and modification time, in both modes; `redirectsFor` is never called (**L12**, second half) | a valid file; an unusable one; none, and none is created | guard: MA20, MA32 |
| A13 | 3 | **L10**: `_redirects` follows | equals the real text for the new `P`; listed only when its bytes change (AC-9) | `en`, then `zh-TW` on the same tree; no `_redirects`; no `platform/public/`; already right; a challenge without a brief in the new `P` (exit 0); a git repository in which a numbered challenge is untracked | first. Then MA22, MA24, MA25, MA40 |
| A14 | 3 | **L11**: the generator refuses | exact: `A11: platform/public/_redirects: ` and the message `redirectsFor` throws for that tree; exit 1; NW, `range.json` included | no home page for the new `P` (without `--site-name`); a page outside the locale folders; `platform/index.md`; a duplicate number; a challenge without a number; each with `range.json` absent and with it naming the other locale | first. Then MA21, MA23 |
| A15 | 3 | **L13**, fork:init's case | A11 with D24's texts, exact; NW; the link's target unchanged | `_redirects` a link to a file, a dangling link, a folder; `platform/public` a link to a folder and a dangling link | guard (A14's code): MA23, MA36 |
| A16 | 3 | **L12**, first half: no `redirectsFor` | throws an `Error` whose message names `redirectsFor`; NW | on a good tree | first. Then MA31 |
| A17 | 4 | The order of the checks | the earlier error is reported: A9 before A10, A6 before A10, A10 before A8, A8 before A11; NW | a tree with both faults for each pair. A7's pairs are B9's | guard: MA26 |
| A18 | 4 | **F12**: `--dry-run` | the same `changedFiles`, warnings and errors as a real run on a twin tree; NW | create, edit, no change; every input of A11, two of A14, one of A15. The existing `runRealAndDry` helper gains `redirectsFor` | guard: MA27 |
| A19 | 4 | **F13**: rerun | the second run lists nothing and leaves bytes and modification times; the four states (`range.json` done or not × `_redirects` done or not) reach the same tree | both values | guard: MA15, MA24 |
| A20 | 4 | **F15**: a write fails | message begins `failed to write range.json (` and ends `; run the same command again`; the workflow is already there, `_redirects` still the sentinel; then the same for `platform/public/_redirects`, with `range.json` already new; a rerun reaches the end state | `--host github-pages`, `--host cloudflare-pages` (the workflow is already removed) and no `--host` | first where the writes stand too early, else guard: MA28–MA30, MA38 |
| A21 | 4 | 0004 T3 as amended: nothing else changes | every path outside A1–A5, the workflow, `range.json` and `_redirects` is as before; no `.fork-init-tmp` is left | on PF plus the extra files of the existing "untouched files" fixture | guard: MA8 does not reach it; it falls when the engine writes any other path (MA39) |
| A22 | 5 | **The command line** with the flag | exit 0; stdout equals what the S1 run on a twin composes; `range.json` and `_redirects` right; stderr empty | `--experimental-strip-types`, and `tsx`, which `pnpm fork:init` uses | first: `runForkInit` throws for want of `redirectsFor` |
| A23 | 5 | **F16**: the generator loaded only with the flag, and failing to load | with the flag, in a copy without `scripts/challenge-numbers.ts`: stderr begins `✗ scripts/generate-redirects.ts could not be loaded: `, exit 1, empty stdout, NW; the same copy without the flag: exit 0; with an unlisted value: the argument error | — | first. Then MA33, MA34 |
| A24 | 5 | The engine is still one file | existing tests: `create-wxl/test/publish.test.mjs` "writes source.json, an importable fork-init.mjs …" (it imports the stripped engine where no other module stands) and T-0087's rows 29, 30 in `engine-apply` and `signals` | `pnpm --dir create-wxl test` | guard: MA33 and MA35 (MA35 measured red), T-0087's MW31, MW32 |

24 rows. **Edit cases** of A8, before → after `--primary-locale en`, each one literal pair (all 25 run on the prototype): create-wxl's own record without the key; pretty two spaces; four spaces without a final newline; tabs; CRLF; one line; `{}` with and without a final newline; `{\r\n}`; `{}` followed by CRLF; a blank line before the last key; commas at the start of lines; a lone CR as line break (treated as "shares its line"); the key first; a nested `primaryLocale` in another member only; the key repeated; the key written with `\u` escapes; `__proto__` with a `primaryLocale` inside; a string that holds `"primaryLocale":`; a string ending in an escaped backslash; non-ASCII; the bytes `FF C3` inside a string; numbers whose spelling JSON.stringify would change (`1.0`, `1e3`); white space around the object; a last member that is an object over several lines; an array as last member.

| Id | Mutation | Must turn red |
|---|---|---|
| MA1 | the default's copy is `'en'` | A1; B3 |
| MA2 | the list in another order, or without `zh-TW` | A1, A3 |
| MA3 | compared without regard to letter case | A3 `EN`, `zh-tw` |
| MA4 | trimmed before it is compared | A3 `" en"`, `"en "` |
| MA5 | the empty value taken as "not given" | A3 |
| MA6 | `--primary-locale` first in the `--rebrand` list | A5 |
| MA7 | validated before `--site-name` | A6 |
| MA8 | the whole file re-serialised with `JSON.stringify(…, null, 2)` | A8: tabs, CRLF, one line, `1.0`, no final newline |
| MA9 | the key added although it is there | A8 repeated, A9 |
| MA10 | the first of repeated keys edited | A8 repeated |
| MA11 | a regular expression over the text instead of a scan | A8 nested, look-alike string, `\u` key |
| MA12 | the file decoded as UTF-8 | A8 `FF C3` |
| MA13 | the line break always LF | A8 CRLF, `{\r\n}` |
| MA14 | the indentation always two spaces | A8 tabs, four spaces |
| MA15 | the value rewritten although it is equal | A10 `\u`, A19 |
| MA16 | absence decided by `existsSync` | A11 dangling link |
| MA17 | `stat` instead of `lstat` | A11 link to a valid file |
| MA18 | a BOM stripped before parsing | A11 |
| MA19 | the parser's message appended | A11, exact text and sentinel |
| MA20 | the default written when the flag is not given | A12 |
| MA21 | `range.json` written before `redirectsFor` is called | A14 |
| MA22 | `generateRedirects(root)`, which reads the old record, instead of `redirectsFor` | A13; A14's layout cases |
| MA23 | a refusal swallowed, the old `_redirects` kept | A14, A15 |
| MA24 | `_redirects` always written or listed | A13 already right, A19 |
| MA25 | nothing done when `platform/public/` is missing | A13 |
| MA26 | A11 computed before A8 | A17 |
| MA27 | the two last files written without looking at `dryRun` | A18 |
| MA28 | the two last files written before the workflow | A20 |
| MA29 | `_redirects` before `range.json` | A20 |
| MA30 | a failing write not turned into the tree error | A20 |
| MA31 | a missing `redirectsFor` skipped silently | A16 |
| MA32 | `redirectsFor` called in every run | A12 |
| MA33 | the generator imported statically by the engine | A23 without the flag, A24 |
| MA34 | the failing import not caught | A23 |
| MA35 | the locale list imported statically from the site | A24 |
| MA36 | D24's refusal removed from the generator | A15 |
| MA37 | the warning printed whenever the flag is given | A9, A10 |
| MA38 | the two last writes left out under `--host cloudflare-pages` | A20 |
| MA39 | the home pages rewritten without `--site-name` | A21 |
| MA40 | challenges that git does not track left out, as the hook does | A13, the git case |

40 mutations. Cycles of A:

| Cycle | Rows | Code it ends with |
|---|---|---|
| 1 | A1–A6 | the copies, the flag in the grammar |
| 2 | A7–A12 | A10: read, edit, compare, write. The S1 cases already pass `redirectsFor`, so A16 changes none of them |
| 3 | A13–A16 | A11, and the refusal to run without `redirectsFor` |
| 4 | A17–A21 | the place of the two writes; else none expected |
| 5 | A22–A24 | the command line's dynamic import |

### Block B: `--site-name` and the home pages

All with `--site-name X` unless the row says otherwise. `P` "by flag" uses PF and `redirectsFor`; the others need neither.

| # | Cycle | Row: test intent | Acceptance criterion (input → observed) | Boundary conditions | Red |
|---|---|---|---|---|---|
| B1 | 1 | **H1**: both home pages there | both carry the name; both listed (AC-10) | `P` by flag, by record (`en`, `zh-TW`), by default (no `range.json`; one with only `upstream`) | guard: MB1 |
| B2 | 1 | **H2**: `P = en`, no `zh-TW` home page | exit 0; the `en` page rewritten; neither `message` nor `warnings` contains `platform/zh-TW`; the page is not created | by record, through the command line (**0010 U145 rewritten**; `range.json` unchanged); by flag; the whole folder gone, or only the page | first: `A7: platform/zh-TW/index.md is missing`. Then MB4, MB5 |
| B3 | 1 | **H3**: `P = zh-TW`, no `en` home page | as B2, the other way round | by default, through the command line (**0010 U152 rewritten**); by record; the whole folder gone | first. Then MB3 |
| B4 | 1 | **H4**: `P`'s own home page missing | exact: `A7: platform/<P>/index.md is missing`; NW; with the flag A7, not A11 | each `P` by flag, record and default, with the other page there and without it; **the flag against the record**: the record says `zh-TW` and the flag `en`, and the reverse, where the old `P`'s page may be missing | first for `P = zh-TW` with both missing (today `en` is named) and for the flagged cases; else guard: MB2, MB12 |
| B5 | 1 | **H5**: a translation's page without a usable name | A7's existing error naming that page; NW | the existing `A7_CASES` on both pages (all but "does not exist"), and three of them with `P = en` | guard: MB6 |
| B6 | 2 | **H6**, D25: `platform/index.md` exists | exact text; NW | alone; with the `zh-TW` page; with both; `P = en` by record; `platform/index.md` a dangling link. **0010 U114's two cases rewritten** with the new text | first. Then MB7, MB14 |
| B7 | 3 | **H7**: no flag, an unusable `range.json` | A10's exact text; NW; the value is not printed | A11's inputs, and the fourth case of A10's table: `5`, `null`, `"fr"`, `"EN"`, `[]`, `{}` as value; `{"__proto__":{"primaryLocale":"fr"}}` is usable, `P` the default | first. Then MB9, MB10 |
| B8 | 3 | **H8**: neither flag nor `--site-name` | the same unusable files, and an old-layout tree: exit 0, the file untouched | B7's inputs | guard: MB8, MB11 |
| B9 | 3 | The order | A6 before A10; A10 before D25; D25 before "is missing"; D25 before A8; with the flag, D25 and not A11 | a tree with both faults for each pair | first for A10 before D25; else guard: MB12 |
| B10 | 4 | `--site-name` and the flag in one run | name in every page there, `range.json`, `_redirects` for the new `P`, all listed once; the dry run agrees; a second run changes nothing | PF; PF without the old `P`'s home page | guard: MB2 |
| B11 | 4 | **"Exists" is not guessed**: this row, MB13 and Reading 1 hold only if Q3 is answered "stop" | a home page whose folder cannot be searched stops the run with the file system's error, NW; it is neither skipped nor called missing | the translation's folder, and `P`'s, mode 0000 | first: today `existsSync` says "missing"; the plain D9 code would skip it and rename half (measured). Then MB13 |

11 rows.

| Id | Mutation | Must turn red |
|---|---|---|
| MB1 | only the primary page renamed | B1 |
| MB2 | the record beats the flag | B4, B10 |
| MB3 | the record not read: `P` is the flag or the default | B2, B4 |
| MB4 | a skipped page named in a warning | B2, B3 |
| MB5 | a missing translation's page created | B2 |
| MB6 | an unusable translation's page skipped | B5 |
| MB7 | D25 only when `P`'s home page is missing | B6 with both |
| MB8 | D25 in every run | B8 |
| MB9 | an unusable record taken as the default | B7 |
| MB10 | an unlisted recorded value taken as the default | B7 |
| MB11 | A10 read in every run | B8 |
| MB12 | A11 before A7 | B4, B9 |
| MB13 | `existsSync` for the home pages | B11 |
| MB14 | `existsSync` for `platform/index.md` | B6 dangling link |

14 mutations. Cycles of B:

| Cycle | Rows | Code it ends with |
|---|---|---|
| 1 | B1–B5 | `P`, the one required page, the others when they exist |
| 2 | B6 | D25 |
| 3 | B7–B9 | A10 read for `--site-name` alone |
| 4 | B10, B11 | reading the pages without guessing |

### Block C: documents and skill (a verification plan)

`checks` is [`review/checks-T-0088.py`](../../.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0088.py): at `a6307b5` D1–D14 fail and G1–G4 pass (run). It sees words; **Read** says what the stage 6 reviewer judges.

| # | Cycle | Requirement | How it is checked | Red now |
|---|---|---|---|---|
| C1 | 1 | **K5**, D22: the pinned sentence | `upstream-config.test.mjs` "U9 (T-0019)" pins the new sentence, changed before the skill files; checks D12 | the test, once its string is changed; D12 |
| C2 | 1 | **K5**: the flag in the skill | checks D11 (parameters, the `--rebrand` refusal, Step 3), G4. **Read**: passed only when the user chose a locale; both places that list what `--rebrand` refuses have it; the values are `en` and `zh-TW`; `range.json` and `_redirects` are committed together; the paragraph around the pinned sentence is still true of `upstream` | D11 |
| C3 | 1 | **K6**, this ticket's part | `python3 scripts/verify-project.py` exits 0 | guard |
| C4 | 2 | **C9**: the engine's header and comments | checks D13, D14. **Read**: usage; the anchor list names A10 and A11 "only with the flag"; the start of the anchor branch; the comments on `treeError` (now `runForkInit` throws too), on what `--rebrand` refuses, on `--site-name` "validated last", on `RANGE_JSON_REL` and on the write phase; the two sentences the test pins stay | D13, D14 |
| C5 | 3 | **C2**, "The setup record and the primary locale" | checks D1–D5, G2. **Read**: a new range by `npm create wxl`, an existing one by `fork:init --primary-locale`; the file holds only the key it was given; only `P`'s home page is needed and every page that exists is renamed; the link sentence | D1–D5 |
| C6 | 3 | **C3**, "Changing the primary locale later" | checks D2, D6, D7. **Read**: first the briefs, with `create:translation`, **while the old primary locale is recorded**; then `fork:init` with the original arguments and the flag, after a `--dry-run`; then commit `range.json` with `_redirects`; the four costs are unchanged; it does not say that `fork:init` refuses a missing brief (it succeeds; the hook refuses the commit: Comments) | D2, D6, D7 |
| C7 | 3 | **C4**, the fork section and the command table | checks D8, D9, G1. **Read**: "keeps no state" stays true: without the flag `range.json` is not touched | D8, D9 |
| C8 | 3 | **C11**, step 7 | checks D10, G3. **Read**: it is another way, not the only one: a range that has to be moved has run no `fork:init` of this version until step 1 is done | D10 |
| C9 | 3 | **C12**, this ticket's part | **Read**: no sentence on `pnpm fork:init` asks for a create-wxl release, because it runs from the range's own `scripts/`; the existing sentences on create-wxl keep theirs. ``grep -c '4\.0\.0 之後' README.md`` and ``grep -c 'release after 4\.0\.0' README.en.md`` do not fall | guard |
| C10 | 3 | The two READMEs say the same | **Read** the changed paragraphs side by side; neither `npm create wxl` section changes; no `"upstream":` anywhere (U5) | guard |
| C11 | 4 | **C6**, `GLOSSARY.md` | `grep -c '主語系由老師自己記進去' GLOSSARY.md` prints 0 (now 1); `pnpm vitest run tests/unit/site/glossary.test.ts` and `upstream-config`'s U10 (pinned sentences). **Read**: 設定紀錄 says who writes what, fork:init only the primary locale; 上游 says that a fork may have a record without its upstream version; no digit, backtick or file name in a definition; 翻譯骨架, which T-0086 added, stays where it is, after 說明頁, and is not added again (the spec's "new entry" is done) | the `grep` |
| C12 | 4 | **C7**, OQ-020 | ``awk '/^## OQ-020/{p=1} /^## OQ-021/{p=0} p' .proj.specs/OPEN-QUESTIONS.md \| grep -c 'epic 0011'`` prints at least 1 (now 0); `upstream-config`'s OQ-020 tests. **Read**: an update is added, the status stays `open`, the older updates are not rewritten | the command |
| C13 | 5 | **C10**, prose audit | `python3 scripts/prose-audit/run.py README.md --out <scratchpad>` → `verdict: PASS`. With `--surface` for `GLOSSARY.md` and each `SKILL.md`: **1 and 2 blocking findings today**, all of the rule `placeholder_grep` (待補; 未完成) in lines this ticket does not change. They are outside CI's surface; the criterion is no new blocking finding | guard |
| C14 | 5 | D23 and Files | `git diff --name-only origin/main...HEAD` lists nothing under `platform/`, `create-wxl/src/`, and no other script | guard |
| C15 | 5 | What reads these documents | root: `glossary`, `sentence-map` (Z1, Z2 in `README.md` and both skill files), `toolchain-parity`, `upstream-guard`; create-wxl: `upstream-config`, `release-docs`; then both whole suites once ("Existing tests") | guard |
| C16 | 1 | The skill's numbered menu, **only if Q1 is answered yes** | PAT1 on both files prints nothing (now two lines each, 34 and 35); **Read**: the answers are `A` or `B`, any other reply is asked again | PAT1 |

16 rows. Mutations, on copies of the final texts:

| Id | Mutation | Caught by |
|---|---|---|
| MC1 | one skill tree edited | G4, C1's test |
| MC2 | the old pinned sentence kept | C1's test, D12 |
| MC3 | one "both home pages" left at the end of the fork section | D4 |
| MC4 | the flag missing from the refusal in the skill | D11 |
| MC5 | step 7 left as it is | D10 |
| MC6 | MEANING: `create:translation` after the change | **nothing**: C6's reading |
| MC7 | MEANING: the skill always passes the flag | **nothing**: C2's reading |
| MC8 | MEANING: `fork:init` said to refuse a missing brief | **nothing**: C6's reading |

8 mutations. Cycles of C: 1 the skill (C1–C3, C16), 2 the header (C4), 3 the READMEs (C5–C10), 4 the glossary and OQ-020 (C11, C12), 5 the whole (C13–C15).

### Existing tests

Measured with a throwaway implementation of A and B (Comments): in `fork-init.test.ts` **6 of 1,899 tests turn red**, no other file's among those run.

| Test in `fork-init.test.ts` | Why | Becomes |
|---|---|---|
| "A7 (U114) …", 2 cases | D25's text | B6 |
| "A7 (U145) …" | the run succeeds | B2 |
| "A7 (U152) …" | the run succeeds | B3 |
| "A7: file does not exist (platform/en/index.md) …" | `P` is `zh-TW`, so that page may be missing | the entry leaves `A7_CASES`; B3, B4 |
| "A7: when only one home page is broken, the other (valid) one is not written either" | it breaks the `en` page by deleting it | the page gets a broken name instead |

Changed without turning red: the `--rebrand` subsets (A5), the "T49" list (A6), `runRealAndDry` (A18). Turning red by the document change alone: `upstream-config`'s "U9 (T-0019)" (C1). T56's "a missing platform/zh-TW/index.md" stays as it is: `P` is `zh-TW` there.

**Not edited, must stay green.** Run on the throwaway implementation: the other 1,893 of `fork-init.test.ts`; `upstream-guard`, `tests/unit/workflows/`, `config-base`, `sentence-map`, `glossary`, `ShortLinkShare`, `locale-completeness`, `redirects`, `redirects-generated`; of create-wxl `engine-apply`, `publish`, `bin`, `upstream-config`, `setup-questions`, `signals`, `run-next-steps`, `upstream-archive` (316 tests). Not run there: the other create-wxl files, which use the engine only through `parseForkInitArgs` and `runForkInit` without the flag, `range-collection`, and `upstream-equality`, which needs the release tags. Before review, once each and in full: `pnpm test --run` (it needs `.vitepress/wasm/`; CI's `test` job runs it) and `pnpm --dir create-wxl test`.

### Readings of the spec

1. **"Exists"** for a home page is `stat` without an error: a dangling link and a missing folder are "does not exist"; no permission is an error, not an answer (Q3). For `platform/index.md` and `range.json` it is `lstat`.
2. **"First on its own line"**: only LF or CRLF is a line break. After a lone CR the key "shares its line". The indentation copied is what follows the last line break, so a blank line before the last key is not repeated.
3. **A key that follows a comma on its line** shares the line (row 4 of the edit table).
4. **`throws`, L12**: before any write, as the spec says. Whether a tree error or the throw comes first on a tree with both is left open and not tested: no caller of ours meets it.
5. **The generator loads after the arguments are read and before the tree is looked at**, so its failure is reported before a tree error.
6. **The warning in a dry run** is printed as in a real run, as every warning is (0004 T56).
7. **F15's order** holds for the three `--host` branches; removing the workflow counts as handling it.

### Limits: what the universal sentences do and do not cover

- **"Every other byte stays"**: the 25 cases of A8 and A9's; on the prototype also 200,000 random objects, no mismatch. That run is not kept as a test.
- **"Nothing is written"** is asserted for each error named in A11, A14–A18, A23, B4–B9, B11. Not for a read that fails with a file system error on another file (0004 T2).
- **An unreadable `range.json` or `_redirects`** (mode 0000) ends in Node's own error and a stack trace, nothing written: the spec's rule for every anchor file; no test.
- **After a failed write of `_redirects`** the record and the short links disagree until the same command runs again; the message says to.
- **Links**: a home page that is a link is replaced by a file, as today (`rename`); not changed here. A link put in place between the check and the write is not seen (D24).
- **Hard links and extended attributes** of `range.json` are lost by the rename, as for every anchor file.
- **The hook** is not run by any test here; V3 runs it.

### Stage 8 (V3, V4): what it needs

After the block C commits, at the ticket's pushed HEAD. Terminal; no Rust, no build. `df -g` before each clone (two clones with `node_modules`, one at a time where possible); every clone and tarball is deleted afterwards. No GitHub repository, tag or fixture branch is made.

- **V3, first clone** (`git clone` of the pushed branch, `pnpm install`, `.git/hooks/pre-commit` present): delete `platform/en/`, `pnpm redirects:generate`, `git add -A`, commit. Then `pnpm fork:init --author Ada --repo ada/r --site-name S8`. Recorded: exit 0; `platform/zh-TW/index.md` has `name: "S8"`; `platform/en/` still absent; the output names no `platform/en`.
- **V3, second clone**: `pnpm fork:init --author Ada --repo ada/r --primary-locale en --dry-run` (`git status --porcelain` empty), then without `--dry-run`. Recorded: exit 0; `range.json` byte for byte; `_redirects` equals what `pnpm redirects:generate` then writes (`git diff` before and after); the warning; then `git add -A`, commit: the hook runs and passes, and `git show HEAD:platform/public/_redirects` equals the file.
- **V4**, in the second clone with `git status --porcelain` empty: in `create-wxl/` of a checkout at HEAD, `npm pack` (Node ≥ 22.13); `CREATE_WXL_COMMIT=<HEAD> npx --yes --package <tarball> create-wxl upgrade --lang en`, then `--lang zh-TW`, with `GITHUB_REPOSITORY` and `WXL_EXPECT_UPSTREAM` unset. Recorded: UP-E04's exact text in each language, exit 1, `git status --porcelain` still empty. `npx` fetches `tar` and `yaml` from the registry.
- **RP0** (a), (b), (c): this ticket changes `scripts/` and `tests/`.

## 給使用者（zh-TW）

`pnpm fork:init --primary-locale` 會建立 `range.json` 或只改其中那一個 key，其他位元組不動，並重新產生短連結。刪掉翻譯首頁的靶場也能用 `--site-name` 改名；還在舊版面的靶場會被明確拒絕。D10 已由使用者選定選項 A，不用再等。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-26 — D10 定案，解除等待

master session 問「D10 選 A 嗎？」（前文列出 A、B、C 三個選項與代價，A 為「create-wxl 與 fork:init 在同一次執行裡用同一個產生器重新產生」），使用者回答「選 A」。原句由 master session 轉述。

### 2026-12-27 — 階段 1：補票檔

master session 開的 sub session 認領這張票，這次只做階段 1（test plan、challenger）。分支從 `a6307b5500dbbe5e7c80f3855087e914f03f91de` 切出。票裡的 revision 4 改成現在的 4.8；Files 補上 `review/`；0010 U114、U145、U152 之外，還有兩個既有案例會轉紅（"Existing tests"）。

### 2026-12-27 — 階段 1：現在的 `pnpm fork:init` 實際輸出（`a6307b5`）

在拋棄式 clone（`cp -Rc` 進 `node_modules`，Node 24.22.3，macOS）執行，前面都有 `--author Ada --repo ada/r`。每一次失敗，`git status --porcelain` 都只有事先做的改動。

| 指令與樹 | exit | 輸出原文 |
|---|---|---|
| `--site-name S8` | 0 | 見下 |
| `--site-name S8 --dry-run` | 0 | 第一行 `dry-run: 8 file(s) would change`，其餘和上一列相同；工作樹沒有變 |
| `--rebrand acme --dry-run` | 0 | 第一行 `dry-run: 137 file(s) would change`；之後是敏感鍵、`[!] 537 file(s) still contain a case-insensitive "wxl" …` 與三則 `[i]` |
| `--rebrand acme --site-name S8` | 1 | stderr `✗ --rebrand cannot be combined with --site-name` |
| `--primary-locale en`；`--primary-locale`（沒有值） | 1 | stderr `✗ unknown flag: "--primary-locale"` |
| `--bogus` | 1 | stderr `✗ unknown flag: "--bogus"` |
| 刪掉 `platform/en/index.md`，`--site-name S8`；加 `--dry-run` | 1 | stderr `✗ A7: platform/en/index.md is missing`，兩次相同 |
| 刪掉 `platform/zh-TW/index.md`、`range.json` 是 `{"primaryLocale":"en"}`，`--site-name S8` | 1 | stderr `✗ A7: platform/zh-TW/index.md is missing` |
| `platform/en/index.md` 搬到 `platform/index.md`，`--site-name S8` | 1 | stderr `✗ A7: platform/en/index.md is missing` |

`--site-name S8` 的 stdout（stderr 是空的）：

```text
fork:init done — 8 file(s) changed

Changed files:
  .vitepress/config.mts
  platform/en/index.md
  platform/zh-TW/index.md
  package.json
  README.md
  README.en.md
  CONTRIBUTE.md
  .github/workflows/deploy.yml

[i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a release.
```

### 2026-12-27 — 階段 1：丟棄式原型

原型只改 clone 裡的 `scripts/fork-init.ts`，沒有 commit；修補檔與量測腳本放在 master 的共用筆記資料夾 `T-0088-prototype/`（repository 外）。

| 問題 | 結果 |
|---|---|
| 編輯表的每一種形狀能不能保留位元組 | 可以。檔案以 latin1 解碼後逐字掃描，只插入或替換一段，再以 latin1 寫回。第 A8 列的 25 種都逐位元組相同；另外 20 萬個隨機物件，結果解析後都等於預期，再做一次都不變。BOM、空檔、UTF-16 都不是合法 JSON，由 A10 擋下 |
| 寫入前先解析並比對 | 可行，`isDeepStrictEqual` 認得 `__proto__` 這個 key。**例外：**巢狀 20,000 層的物件，`JSON.parse` 讀得進去，比對時丟出 `RangeError: Maximum call stack size exceeded`；什麼都沒寫，但印出的是 Node 的錯誤。spec 說「No input is known to reach it」，現在有一個了（Q4） |
| `redirectsFor` 由命令列傳入，兩種形態是否都成立 | 都成立。`tsx scripts/fork-init.ts` 與 `node --experimental-strip-types` 都能在帶旗標時載入產生器；`prepareDist` 產生的 `dist/fork-init.mjs` 靜態 import 只有 `node:*` 與 `yaml`，那行動態 import 留在文字裡但不會執行；把 `dist/redirects/` 的 `redirectsFor` 傳給它，結果和產生器相同；不傳就丟錯 |
| 發布檢查會不會轉紅 | 不會。`publish.test.mjs` 等八個檔 316 個案例全過，X8、X10 的案例都在內。在 clone 實際執行，`prepare-dist` 結束碼 0，`check-publish` 停在 X3，因為沒有 tag，和現在一樣。引擎若改成靜態 import 語系清單，`publish.test.mjs` 會轉紅（MA35 實測） |
| 缺新主語系說明頁的題目，產生器會不會拒絕 | **不會。**刪掉 `platform/en/challenge/door-is-open/` 後執行 `--primary-locale en`：exit 0，`/c/001` 與 `/en/c/001` 開的是 `/zh-TW/challenge/door-is-open/`。擋下來的是 commit：hook 執行的 `--staged` 模式印出 `✗ platform/zh-TW/challenge/door-is-open/ is a Traditional Chinese brief, but the index holds no English brief …`。這時才執行 `create:translation --locale en` 會被拒絕：`Error: en is this range's primary locale; its brief is not a translation.`；換之前執行則成功。和 spec 的 Further Notes、C3 相符 |
| 未追蹤的題目 | 在 git clone 裡放一道編號 77、未追蹤的題目，執行 `--primary-locale en`：`_redirects` 有四條 `/c/077` 的規則，和 `pnpm redirects:generate` 的結果逐位元組相同 |
| 產生器拒絕時 | `✗ A11: platform/public/_redirects: ` 接產生器的訊息：沒有首頁是 PL-E10，頁面在語系資料夾以外是 PL-E08（多行），題目沒有編號、`_redirects` 是連結也都照原文；`range.json` 沒有被建立 |
| 寫入失敗怎麼注入 | 在 `<檔名>.fork-init-tmp` 放一個資料夾，引擎刪不掉它就停下；不靠權限，每個系統都能用。`range.json` 失敗時 workflow 已寫好、`_redirects` 沒動；`_redirects` 失敗時 `range.json` 已是新值；重跑都會收斂 |
| 權限的邊界 | `platform/en/` 的權限是 0000、主語系是 `zh-TW` 時，照 D9 的字面用 `existsSync` 寫，會當成「沒有翻譯首頁」而跳過，結束碼 0，只改名一半；主語系自己的資料夾是 0000 時，訊息說 `is missing`，但檔案其實在（Q3、第 B11 列） |

### 2026-12-27 — 等使用者確認的決策

D10 已由使用者選定選項 A。票的 Context 列出的其他決策：

| 決策 | 內容 | 代價 |
|---|---|---|
| D6 | `fork:init` 新增 `--primary-locale <code>`，值要與語系清單完全相同；`--rebrand` 拒絕它；`--dry-run` 只列出不寫入；沒帶就不碰 `range.json` | 打 `EN` 會被拒絕（訊息列出可用的值）；想 rebrand 又換主語系要分兩次執行；每次執行仍要帶齊其他參數，只想換主語系也要帶 `--author` 與 `--repo` |
| D7 | 只改 `range.json` 的這一個 key，其他位元組不動；沒有檔案就建立只有這個 key 的檔案；檔案不能用就停下，什麼都不寫 | 引擎多一段自己掃描 JSON 的程式；有 BOM 或註解的檔案會被拒絕，訊息只說不是合法 JSON，要老師自己修 |
| D8（引擎那一半） | 引擎檔案裡再放一份語系清單與預設值，用測試對照網站的清單 | 清單有三份（網站、create-wxl、引擎），加新語系要改三處，漏改由測試擋下 |
| D9 | `--site-name` 只要求主語系的首頁；翻譯首頁有就改名，沒有就跳過 | `range.json` 壞掉時，帶 `--site-name` 會停下，以前會成功；少了翻譯首頁時不會提醒，老師若是誤刪，要到看網站才知道 |
| D11 | 短連結只有一個產生器；`fork:init` 的命令列載入它，再把函式交給引擎 | 帶旗標時，題目資料有問題（例如缺編號）會讓整個 `fork:init` 停下，連作者、網址也不改，要先修好題目 |
| D22 | 兩份 wxl-fork-init 教這個旗標；「`range.json` 不會被改寫」改成只說 `upstream` | 釘住那句話的測試要一起改 |
| D25 | `platform/index.md` 還在時，`--site-name` 直接說是舊版面並停下 | 訊息只指到 `README.en.md` 的英文章節名，和其他 `fork:init` 訊息一樣只有英文；只留著這一個零星舊首頁的新版面靶場也會被擋，要先搬走它 |

### 2026-12-27 — 需要使用者決定的問題

- **Q1　wxl-fork-init 的數字選單要不要一起改成文字？** 現在是 `1) A`、`2) B`，請使用者回 `1` 或 `2`。
  - 一起改（建議）：選項寫成 `A`、`B`，回答也是 `A` 或 `B`，其他回答再問一次。代價是兩份檔各多改三行，超出 spec 的 K5。
  - 不改：留作候選票，專案裡兩種選單並存，之後還要再開一張票改同兩份檔。
- **Q2　「`range.json` 是新的，要記得 commit」這則警告，有三種情況不貼切，要不要處理？** 一、第一次執行寫好了 `range.json`、卻在 `_redirects` 失敗，錯誤訊息不含警告；重跑時檔案已經在，警告不再出現。二、選的是 `zh-TW` 時，「不 commit 就維持 zh-TW」是一句沒有作用的話。三、檔案只是從工作目錄刪掉、git 裡還有，而且記的是 `en`，這時 hook 用的是 `en`，警告說的 `zh-TW` 不對。
  - 照 spec 不處理（建議）：三種都少見，不會寫錯檔案。代價是第一種情況的老師少看到一次提醒。
  - 改警告的條件或文字：要改 spec 的 F6 與標準字串；第三種還要讓引擎去問 git，它現在完全不碰 git。
- **Q3　首頁因為權限讀不到時，要停下還是當成沒有？** spec 只說「存在」與「不存在」。
  - 停下，印出檔案系統的錯誤（建議）：不會只改名一半。代價是錯誤是 Node 的原文，和其他檔案讀不到時一樣。
  - 當成不存在：程式最短，但翻譯首頁會被靜靜跳過，主語系首頁會被說成 `is missing`。
- **Q4　巢狀太深的 `range.json` 要不要接住？** 只有刻意做出來的檔案會遇到。
  - 接住（建議）：回報 spec 已有的訊息 `A10: range.json could not be edited; set "primaryLocale" by hand`，多一個案例；traceability 那句「No input is known to reach it」要勘誤（4.9 版）。
  - 不接：印出 Node 的錯誤與堆疊，一樣什麼都沒寫。

**勘誤候選**（還沒 commit，等 Q3、Q4 的答案一起做成 4.9 版）：上面 Q4 的那一句；D9 或 H2 補一句「讀不到不算不存在」。

### 2026-12-27 — challenger 的發現與處置

原文：`.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0088-challenge.md`。11 項發現，沒有 P0；它標為 P1 的 4 項，P2 的 7 項。它沒有找到能讓塊 A、B 全綠的錯誤實作。處置都寫進第 2 稿。

| # | 處置 | 說明 |
|---|---|---|
| 1（P1）mutation 沒有實跑 | 不在這個階段做 | 沒有測試就跑不了 mutation，而這個階段不能寫測試。階段 2 逐條執行並記錄；「6 個轉紅」是在原型上量的，票裡已經這樣寫 |
| 2（P1）「先丟錯再看樹」不是 spec 說的 | 採納 | spec 只要求在寫入之前。第 A16 列拿掉「樹也有錯」的案例，Reading 4 改成兩種順序都可以 |
| 3（P1）MA26 碰不到 B4 | 採納 | 把 A11 移到 A8 前面，仍在 A7 之後。MA26 只留 A17；B4 由 MB12 守 |
| 4（P1）Q1～Q4 還沒有答案 | 採納標示 | B11、MB13、Reading 1 寫明只在 Q3 選「停下」時成立；A11 的深巢狀案例與 C16 本來就寫了條件 |
| 5（P2）MC6～MC8 沒有自動檢查 | 接受這個限制 | 階段 6 的審查指示會點名這三條 |
| 6（P2）翻譯骨架詞條已經存在 | 採納 | 第 C11 列寫明不再新增 |
| 7（P2）詞彙表的定義不能有檔名、數字、反引號 | 不改 | 第 C11 列已有 |
| 8（P2）兩句被釘住的話容易混 | 不改 | 第 C1、C4 列已分開寫，D12、D13 各查一句 |
| 9（P2）F14 只測引擎半邊 | 不改 | create-wxl 半邊的測試由 T-0087 落地（它的第 1 列），本票收尾時兩份都在 |
| 10（P2）AC-16 沒列 C12 | 不改 | C12 由 T-0087 認領並完成（`tickets.md`）；這裡只確認新句子不違反它 |
| 11（P2）git 狀態對輸出沒有影響 | 保留案例，補 mutation | 沒有影響正是 L10 要的；hook 的規則會略過未追蹤的題目，誤用那一套時只有這個案例會紅。補 MA40，並已用原型跑過 |

### 2026-12-27 — 沒有驗證的事

這個階段沒有跑完整的兩套測試、`pnpm build` 與 Windows；除了 MA35，mutation 都還沒有執行：它們要有測試才跑得了，留到階段 2。
