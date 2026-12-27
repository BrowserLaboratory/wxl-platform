---
id: T-0088
title: "pnpm fork:init sets the primary locale and needs only its home page"
epic: 0011-choosing-the-primary-locale
status: done
blocked_by: [T-0084, T-0087]
---

## Context

fork:init cannot set the primary locale (G3), and `--site-name` fails once a translation's home page is
deleted, although the build allows that (G4; 0010 U145, U152, U-O8).

**Gate lifted: D10 is settled as option A** (the user, 2026-12-26; see Comments).

**Decisions to show the user, and have confirmed, before implementing:** D6, D7, D8 (engine half), D9, D10 (settled: option A), D11, D22, D25.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.9. 0010's tests for U114, U145 and U152 change (see Overridden contracts). As the last ticket that edits the READMEs it closes the rows its predecessors began (C2, C4, C6, C10, C11). It asserts L13's fork:init case.

## Deliverable

`--primary-locale` creates `range.json` or sets its one key, byte for byte, and regenerates `_redirects`.
`--site-name` needs only the primary locale's home page and refuses the old layout by name.

## Files

`scripts/fork-init.ts`, `.claude/skills/wxl-fork-init/SKILL.md`, `.agents/skills/wxl-fork-init/SKILL.md`, `README.md`, `README.en.md`, `GLOSSARY.md`, `.proj.specs/OPEN-QUESTIONS.md`, `.proj.specs/0011-choosing-the-primary-locale/review/`; tests: `fork-init.test.ts`, `upstream-config.test.mjs`.

**Shares files with:** T-0085, T-0086, T-0087 (READMEs, `GLOSSARY.md`, `upstream-config.test.mjs`): ordered by `blocked_by`. None with T-0089.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [x] AC-4: F14 (closed here)
- [x] AC-7: F1–F5 (closed here)
- [x] AC-8: F6–F13, F15 (closed here)
- [x] AC-9: L10–L12, F16 (closed here)
- [x] AC-10: H1–H8 (closed here)
- [x] AC-15: K5 (closed here)
- [x] AC-16: C2–C4, C6–C7, C9–C11 (closed here)
- [x] AC-17: V3–V4 (closed here)
- [x] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V3, V4: throwaway clones after `pnpm install`, with the hook present; the locally packed tarball for V4. Terminal. What each run needs and records is at the end of the test plan.

## Test plan (stage 5)

Draft 3 (2026-12-27; it answers the challenger's 11 findings and the master session's list, Comments), against `a6307b5500dbbe5e7c80f3855087e914f03f91de`, from `spec.en.md` and
`traceability.md`, revision 4.9 since the answers. **Settled (2026-12-27)** by the master session under the
user's standing authorization; the user has not read these tables row by row. The user confirmed D6, D7, D8 (engine
half), D9, D11, D22 and D25 and answered Q1–Q5, all as recommended (Comments); the rows those answers touch
(A11, B11, C2, C16, C17, Limits) were completed with them.

Three blocks, each with its own table, cycles and mutations:

| Block | Holds | Needs |
|---|---|---|
| **A**, the flag, `range.json` and `_redirects` | F1–F16, L10–L12, L13's fork:init case | nothing |
| **B**, `--site-name` and the home pages | H1–H8, D9, D25; 0010 U114, U145, U152 rewritten | A's cycles 1–3: the flag as a source of `P`, A10's reading of `range.json`, `redirectsFor` in the flagged cases |
| **C**, documents and skill | K5, K6's part, C2–C4, C6, C7, C9–C11, C12's part | A and B: it describes what they do. C4 (the engine's header, row C9) is edited last, with the final code |

### Conventions

- Tests of A and B go into `tests/unit/scripts/fork-init.test.ts`, not a new file: CI's `fork-init-cross-os` names that file and runs it on Windows and macOS (`upstream-only-jobs.test.ts` and `upstream-config.test.mjs` pin the command), and `--rebrand` leaves it alone (`SELF_EXCLUDE`). Ranges run it too, so nothing here may hold only upstream.
- Seams: 0004-S1, `parseForkInitArgs(argv)` and `runForkInit(args, { projectRoot, redirectsFor? })`, and the command line as the existing "S2" describe spawns it.
- **PF** is a new fixture in the test file: `writeFixture` plus a challenge with both briefs, one with only the `zh-TW` brief, one with only the `en` brief, a `zh-TW` page and a folder of pages (old-address rules), and `platform/public/_redirects` holding **sentinel bytes** no generator writes; they hold neither the upstream slug nor a sensitive key. Every flagged case that has to finish uses PF or a named variant. `writeFixture` itself does not change: T6 runs every subset of its write items (2ⁿ), so `CONVERGENCE_X_CASES` does not gain the flag either; A19 has its own four states.
- `redirectsFor` in S1 cases is the repository's real `scripts/generate-redirects.ts`, wrapped in a spy where a row counts calls. **Real text for `P`** is `generateRedirects(tree)` on a second tree with a `range.json` naming `P`; never a stored copy, never read back from the run.
- **NW** ("nothing written"): a new `treeState(root)` that walks with `lstat`: path, kind, mode, modification time, bytes, or a link's target; empty folders included; an unreadable file is recorded as unreadable, not thrown; anything that is neither file, folder nor link is recorded by kind and never opened. The existing `snapshotTree` sees neither links nor folders. Modes are restored before the second call.
- **Exact** means the whole message or file compared with a literal copied from `traceability.md`.
- Temporary roots are `realpathSync`ed. Link cases use `junction` for folders and are skipped on Windows for files; mode cases are skipped on Windows and as root. A failing write is injected by a **folder** at `<file>.fork-init-tmp`, which `writeAnchorFile` cannot unlink: it works on every system and as root (measured), so no error code is asserted.
- The spawned command line uses a copy: the existing CLI fixture plus the generator's real modules (`scripts/generate-redirects.ts`, `scripts/challenge-numbers.ts`, `.vitepress/{locales,primary-locale,source-layout,layout-error}.ts`, and the real `.vitepress/challenge/shortLink.ts` in place of the one-line stub). It is always started as `process.execPath` with `--experimental-strip-types`, or with `node_modules/tsx/dist/cli.mjs` (`tsx/cli`), never through `node_modules/.bin`, which on Windows is a `.cmd` that `spawn` refuses without a shell. "Stderr" means what `filterExperimentalWarnings` leaves of it: Node 22, which CI runs too, prints a warning first. Nothing uses the network in any phase.
- **Red**: **first** fails on the code as the rows before it left it; **guard** already passes then, and the named mutation shows that it can fail. Before cycle 1 every flagged row fails with `unknown flag`; that is not counted as its red.

### Block A: the flag, `range.json` and `_redirects`

| # | Cycle | Row: test intent | Acceptance criterion (input → observed) | Boundary conditions | Red |
|---|---|---|---|---|---|
| A1 | 1 | **F14**, the engine's copy | the engine's exported `LOCALES` and `DEFAULT_PRIMARY_LOCALE` equal those of `.vitepress/locales.ts`, order included (AC-4; create-wxl's half is T-0087's) | — | first: no such exports. Then MA1, MA2 |
| A2 | 1 | **F1**: listed values | `args.primaryLocale` is the value; without the flag it is `undefined` (AC-7) | `en`, `zh-TW`; the `=` form | first: unknown flag |
| A3 | 1 | **F2**: anything else | `ForkInitArgError`, exact: `--primary-locale must be one of: en, zh-TW, got: <JSON.stringify(value)>` | `fr`, `EN`, `zh-tw`, `zh`, `" en"`, `"en "`, `--primary-locale=`; a value with `"`, `\` and ESC, which must come out escaped. The list in the message is also compared with the engine's `LOCALES.join(', ')`: with today's two locales a second hard-coded list passes that too, so stage 6 reads that there is none | first: unknown flag. Then MA3–MA5, MA43 |
| A4 | 1 | **F3**: shape | the two existing texts, exact | twice; last argument; followed by a flag | first: unknown flag |
| A5 | 1 | **F4**: with `--rebrand` | exact: `--rebrand cannot be combined with ` and the given flags in the order `--host`, `--origin`, `--site-name`, `--primary-locale` | all 15 non-empty subsets of the four (the existing test's 7 become 15, exact); `--primary-locale fr` gives the same error | first. Then MA6 |
| A6 | 1 | **F5**: validated last | the `--site-name` error when both are wrong; one more entry in the "T49" list | — | first. Then MA7 |
| A7 | 2 | **F6**: no `range.json` | the three-line form, whole file; in `changedFiles`; the warning, exact, once (AC-8) | both values | first |
| A8 | 2 | **F7**: the edit table | whole file equals the literal; parsing it gives the old object with the key set; `range.json` in `changedFiles`; no warning names `range.json` | the shapes under "Edit cases"; **no such key and `--primary-locale zh-TW`**, on a record with only `upstream` and on `{}`: the key is added although `zh-TW` is the default | first. Then MA8–MA14, MA37, MA41, MA47 |
| A9 | 2 | **F8**: the key has another value | the value alone becomes the flag's; no warning names `range.json`, and in the sentinel case neither `message` nor `warnings` holds the sentinel (TB3) | a sentinel string, `"zh-TW"`, `5`, `null`, `"fr"`, an array holding `"]}"`, an object over several lines; the key first, middle and last | first. Then MA9, MA37, MA42 |
| A10 | 2 | **F9**: already equal | bytes and modification time unchanged; not listed; no warning | plain; the **value** written with a `\u` escape; the **key** written with one; repeated with the last one equal | guard: MA15, MA45. MA37 on the warning |
| A11 | 2 | **F10**: A10's tree errors | exact text; exit 1; NW; the message holds nothing of the file (a sentinel stands in each unparsable one) | folder; link to a valid file; dangling link; a FIFO (POSIX only; through the command line with a time limit, because a wrong `readFileSync` never returns); BOM; empty; `{`; a trailing comma; a comment; UTF-16; `[]`, `5`, `null`, `"x"`. And an object nested 20,000 deep → `could not be edited` | first. Then MA16–MA19, MA46, MA50 |
| A12 | 2 | **F11**: without the flag | `range.json` keeps bytes and modification time, in both modes; in anchor mode so does `_redirects` (`--rebrand` may rewrite any text file, so nothing is claimed there); `redirectsFor` is never called, in either mode (**L12**, second half) | a valid file; an unusable one; none, and none is created | guard: MA20, MA32 |
| A13 | 3 | **L10**: `_redirects` follows | equals the real text for the new `P`; listed only when its bytes change (AC-9) | `en`, then `zh-TW` on the same tree; no `_redirects`; no `platform/public/`; already right; stale while `range.json` already names the new `P`; a challenge without a brief in the new `P` (exit 0). The untracked challenge is A22's | first. Then MA24, MA25 |
| A14 | 3 | **L11**: the generator refuses | exact: `A11: platform/public/_redirects: ` and the message `redirectsFor` throws for that tree; exit 1; NW, `range.json` included | no home page for the new `P` (without `--site-name`); a page outside the locale folders; `platform/index.md`; a duplicate number; a challenge without a number; each with `range.json` absent and with it naming the other locale | first. Then MA21, MA23 |
| A15 | 3 | **L13**, fork:init's case | A11 with D24's texts, exact; NW; the link's target unchanged | `_redirects` a link to a file, a dangling link, a folder; `platform/public` a link to a folder and a dangling link | guard (A14's code): MA23, MA36 |
| A16 | 3 | **L12**, first half: no `redirectsFor` | throws an `Error` whose message names `redirectsFor`; NW | on a good tree | first. Then MA31 |
| A17 | 4 | The order of the checks | the earlier error is reported: A9 before A10, A6 before A10, A10 before A8, A8 before A11, A1 before A10, the template before A10; NW | a tree with both faults for each pair; the template needs `--host github-pages`. A7's pairs are B9's | guard: MA26, MA48, MA49 |
| A18 | 4 | **F12**: `--dry-run` | the same `changedFiles`, warnings and errors as a real run on a twin tree; NW by `treeState`, not by the helper's own `snapshotTree`, which sees no folders | create, edit, no change; no `platform/public/`; every input of A11, two of A14, one of A15. The existing `runRealAndDry` helper gains `redirectsFor` and `treeState` | guard: MA27, MA44 |
| A19 | 4 | **F13**: rerun | the second run lists nothing and leaves bytes and modification times; the four states (`range.json` done or not × `_redirects` done or not) reach the same tree | both values | guard: MA24, MA45 |
| A20 | 4 | **F15**: a write fails | message begins `failed to write range.json (` and ends `; run the same command again`; the workflow is already there, `_redirects` still the sentinel; then the same for `platform/public/_redirects`, with `range.json` already new; a rerun reaches the end state | `--host github-pages`, `--host cloudflare-pages` (the workflow is already removed) and no `--host` | first where the writes stand too early, else guard: MA28–MA30, MA38 |
| A21 | 4 | 0004 T3 as amended: nothing else changes | every path outside A1–A5, the workflow, `range.json` and `_redirects` is as before; no `.fork-init-tmp` is left | on PF plus the extra files of the existing "untouched files" fixture | guard: MA8 does not reach it; it falls when the engine writes any other path (MA39) |
| A22 | 5 | **The command line** with the flag | exit 0; stdout equals what the S1 run on a twin composes; `range.json` names the flag's locale and `_redirects` equals the real text for it; stderr empty | `range.json` names **the other** locale before the run; a git repository in which a numbered challenge is untracked: its rules are in the file. Only this row sees which function the command line hands over. Both under `--experimental-strip-types` and under `tsx`, which `pnpm fork:init` uses | first: `runForkInit` throws for want of `redirectsFor`. Then MA22, MA40 |
| A23 | 5 | **F16**: the generator loaded only with the flag, and failing to load | with the flag, in a copy without `scripts/challenge-numbers.ts`: stderr begins `✗ scripts/generate-redirects.ts could not be loaded: `, exit 1, empty stdout, NW; the same copy without the flag: exit 0; with an unlisted value: the argument error | — | first. Then MA33, MA34 |
| A24 | 5 | The engine is still one file | existing tests: `create-wxl/test/publish.test.mjs` "writes source.json, an importable fork-init.mjs …" (it imports the stripped engine where no other module stands) and T-0087's rows 29, 30 in `engine-apply` and `signals` | `pnpm --dir create-wxl test` | guard: MA33 and MA35 (MA35 measured red), T-0087's MW31, MW32 |

24 rows. **Edit cases** of A8, before → after `--primary-locale en`, each one literal pair (all run on the prototype). **Decoys hold the flag's own value**, `"en"`, so that a wrong "already equal" shows: nested `{"a":{"primaryLocale":"en"}}`; `{"__proto__":{"primaryLocale":"en"}}`; repeated, first `"en"`, last `"fr"`; a string `"\"primaryLocale\": \"en\""` after the real key, whose value is `"fr"`. The shapes: create-wxl's own record without the key; pretty two spaces; four spaces without a final newline; tabs; CRLF; one line; `{}` with and without a final newline; `{\r\n}`; `{}` followed by CRLF; a blank line before the last key; commas at the start of lines; a lone CR as line break (treated as "shares its line"); the key first; a nested `primaryLocale` in another member only; the key repeated; the key written with `\u` escapes; `__proto__` with a `primaryLocale` inside; a string that holds `"primaryLocale":`; a string ending in an escaped backslash; non-ASCII; the bytes `FF C3` inside a string; numbers whose spelling JSON.stringify would change (`1.0`, `1e3`); white space around the object; a last member that is an object over several lines; an array as last member.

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
| MA15 | the value rewritten although it is equal | A10, the escaped value only: elsewhere the bytes come out the same |
| MA16 | absence decided by `existsSync` | A11 dangling link |
| MA17 | `stat` instead of `lstat` | A11 link to a valid file |
| MA18 | a BOM stripped before parsing | A11 |
| MA19 | the parser's message appended | A11, exact text and sentinel |
| MA20 | the default written when the flag is not given | A12 |
| MA21 | `range.json` written before `redirectsFor` is called | A14 |
| MA22 | the command line hands over `generateRedirects`, which reads the old record | A22 |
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
| MA37 | the warning printed whenever the flag is given, or whenever the file is edited | A8, A9; the first also A10 |
| MA38 | the two last writes left out under `--host cloudflare-pages` | A20 |
| MA39 | the home pages rewritten without `--site-name` | A21 |
| MA40 | challenges that git does not track left out, as the hook does | A22, the git case |
| MA41 | a missing key taken as the default `zh-TW` before comparing | A8, no key with `--primary-locale zh-TW` |
| MA42 | a warning that names the old value, as A8's (T81) does | A9 |
| MA43 | the refused value printed as `"${value}"` | A3, the value with `"` and ESC |
| MA44 | the folder made before `dryRun` is looked at | A18, no `platform/public/` |
| MA45 | the file written although its bytes are equal | A10, A19 |
| MA46 | "not a regular file" tested as folder or link | A11 FIFO |
| MA47 | any `primaryLocale … en` in the text taken as already equal | A8's decoys |
| MA48 | A10 before the deploy template | A17 |
| MA49 | A10 before A1 | A17 |
| MA50 | the stack running out in the comparison not caught | A11, the deep object |

50 mutations. Cycles of A:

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
| B1 | 1 | **H1**: both home pages there | both carry the name; both listed (AC-10) | `P` by flag, by record (`en`, `zh-TW`), by default (no `range.json`; one with only `upstream`). The records are create-wxl's whole file, `upstream` first | guard: MB1 |
| B2 | 1 | **H2**: `P = en`, no `zh-TW` home page | exit 0; the `en` page rewritten; neither `message` nor `warnings` contains `platform/zh-TW`; the page is not created | by record, through the command line (**0010 U145 rewritten**; `range.json` unchanged); by flag; the whole folder gone, only the page, or the page a dangling link; the dry run agrees (`runRealAndDry`) | first: `A7: platform/zh-TW/index.md is missing`. Then MB4, MB5, MB20, MB21 |
| B3 | 1 | **H3**: `P = zh-TW`, no `en` home page | as B2, the other way round | by default, through the command line (**0010 U152 rewritten**); by record; the whole folder gone. **The record is read as JSON**: `{"upstream":{"primaryLocale":"en"}}` gives the default, and of a repeated key (`"en"`, then `"zh-TW"`) the last counts | first. Then MB3, MB22 |
| B4 | 1 | **H4**: `P`'s own home page missing | exact: `A7: platform/<P>/index.md is missing`; NW; with the flag A7, not A11 | each `P` by flag, record and default, with the other page there and without it; **the flag against the record**: the record says `zh-TW` and the flag `en`, and the reverse, where the old `P`'s page may be missing; `P`'s page a dangling link, which is "missing" | first for `P = zh-TW` with both missing (today `en` is named) and for the flagged cases; else guard: MB2, MB12, MB21 |
| B5 | 1 | **H5**: a translation's page without a usable name | A7's existing error naming that page; NW | the existing `A7_CASES` on both pages (all but "does not exist"), and three of them with `P = en` | guard: MB6 |
| B6 | 2 | **H6**, D25: `platform/index.md` exists | exact text; NW | alone; with the `zh-TW` page; with both; `P = en` by record; `platform/index.md` a dangling link; the dry run agrees. **0010 U114's two cases rewritten** with the new text | first. Then MB7, MB14, MB20 |
| B7 | 3 | **H7**: no flag, an unusable `range.json` | A10's exact text; NW; the value is not printed | A11's inputs, and the fourth case of A10's table: `5`, `null`, `"fr"`, `"EN"`, `[]`, `{}` as value; `{"__proto__":{"primaryLocale":"fr"}}` is usable, `P` the default; the dry run agrees | first. Then MB9, MB10, MB20 |
| B8 | 3 | **H8**: neither flag nor `--site-name` | the same unusable files, and an old-layout tree: exit 0, the file untouched | B7's inputs | guard: MB8, MB11 |
| B9 | 3 | The order | A6 before A10; A10 before D25; D25 before "is missing"; D25 before A8; with the flag, D25 and not A11; **A10 before A7 with the flag too** | a tree with both faults for each pair | first for A10 before D25; else guard: MB12, MB16–MB19 |
| B10 | 4 | `--site-name` and the flag in one run | name in every page there, `range.json`, `_redirects` for the new `P`, all listed once; the dry run agrees; a second run changes nothing | no `range.json`; one that names **the other** locale, with and without the old `P`'s home page; **a recorded value that is not listed** (`"fr"`, `"EN"`, `5`, `null`): exit 0 and repaired, because A10's fourth case is only for `--site-name` without the flag | guard: MB2, MB15 |
| B11 | 4 | **A home page that is there and cannot be read** | exit 1, exact: `A7: <path> could not be read (<code>)`; NW; neither skipped nor called missing | the translation's page and `P`'s: a folder of mode 0000 (`EACCES`), and a folder at the page's own path (`EISDIR`; the code is not asserted, since Windows gives another) | first: today a closed folder is "missing" and a folder at the path ends in Node's own error (measured); the plain D9 code would skip the first and rename half. Then MB13 |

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
| MB15 | A10's fourth case applied whenever `--site-name` is given | B10 |
| MB16 | A10 before A6 | B9 |
| MB17 | D25 after "is missing" | B9; B6 alone |
| MB18 | D25 after A8 | B9 |
| MB19 | with the flag, A7 before A10 | B9 |
| MB20 | in a dry run only: no D25, no A10, or both home pages required | B6; B7; B2 |
| MB21 | `lstat` for the home pages, then a read of the link's missing target | B2, B4, the dangling links |
| MB22 | the record read with a regular expression, or the first of repeated keys | B3 |

22 mutations. Cycles of B:

| Cycle | Rows | Code it ends with |
|---|---|---|
| 1 | B1–B5 | `P`, the one required page, the others when they exist |
| 2 | B6 | D25 |
| 3 | B7–B9 | A10 read for `--site-name` alone |
| 4 | B10, B11 | reading the pages without guessing |

### Block C: documents and skill (a verification plan)

`checks` is [`review/checks-T-0088.py`](../../.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0088.py): at `a6307b5` D1–D18 fail and G1–G8 pass (run). It joins a hard-wrapped paragraph to one line first. It sees words; **Read** says what the stage 6 reviewer judges.

| # | Cycle | Requirement | How it is checked | Red now |
|---|---|---|---|---|
| C1 | 1 | **K5**, D22: the pinned sentence | `upstream-config.test.mjs` "U9 (T-0019)" pins the new sentence and, as U10 does, `not.toContain` the old one; it changes before the skill files; checks D12, which looks for both too | the test, once its string is changed; D12 |
| C2 | 1 | **K5**: the flag in the skill | checks D11 (the parameters; **each** sentence that lists what `--rebrand` refuses, lines 39 and 47; Step 3), G4, G7. **Read**: passed only when the user chose a locale; the question on the primary locale is answered with a locale code, never a digit, whatever Q1 says, so PAT1 on the lines this ticket adds prints nothing; `range.json` and `_redirects` are committed together; the paragraph around the pinned sentence is still true of `upstream` | D11 |
| C3 | 1 | **K6**, this ticket's part | `python3 scripts/verify-project.py` exits 0 | guard |
| C4 | 2 | **C9**: the engine's header and comments | checks D13, D14, G6. **Read**: usage; the anchor list names A10 and A11 "only with the flag"; the start of the anchor branch; the comments on `treeError` (now `runForkInit` throws too), on what `--rebrand` refuses, on `--site-name` "validated last", on `RANGE_JSON_REL` and on the write phase; the two sentences the test pins stay | D13, D14 |
| C5 | 3 | **C2**, "The setup record and the primary locale" | checks D1–D5, G2. **Read**: a new range by `npm create wxl`, an existing one by `fork:init --primary-locale`; an absent file is created with only that key, and in an existing one only that key changes, so `upstream` stays; only `P`'s home page is needed and every page that exists is renamed (「兩份首頁都在時，兩份都改名」 is allowed: D4 refuses only the old claims); the link sentence | D1–D5 |
| C6 | 3 | **C3**, "Changing the primary locale later" | checks D2, D6, D7. **Read**: first the briefs, with `create:translation`, **while the old primary locale is recorded**; then `fork:init` with the original arguments and the flag, after a `--dry-run`; then commit `range.json` with `_redirects`; the four costs are unchanged; it does not say that `fork:init` refuses a missing brief (it succeeds; the hook refuses the commit: Comments) | D2, D6, D7 |
| C7 | 3 | **C4**, the fork section and the command table | checks D8 (the refusal sentence itself), D9, G1. **Read**: "keeps no state" stays true: without the flag `range.json` is not touched | D8, D9 |
| C8 | 3 | **C11**, step 7 | checks D10, G3. **Read**: it is another way, not the only one: a range that has to be moved has run no `fork:init` of this version until step 1 is done | D10 |
| C9 | 3 | **C12**, this ticket's part | **Read**: no sentence on `pnpm fork:init` asks for a create-wxl release, because it runs from the range's own `scripts/`; the existing sentences on create-wxl keep theirs. Check G5: 5 lines in each README today, and no fewer after | guard |
| C10 | 3 | The two READMEs say the same | **Read** the changed paragraphs side by side; neither `npm create wxl` section changes; no `"upstream":` anywhere (U5) | guard |
| C11 | 4 | **C6**, `GLOSSARY.md` | check D15; `pnpm vitest run tests/unit/site/glossary.test.ts` and `upstream-config`'s U10 (pinned sentences). **Read**: 設定紀錄 says who writes what, fork:init only the primary locale; 上游 says that a fork may have a record without its upstream version; no digit, backtick or file name in a definition; an `_Avoid_: 【已為假的舊說法】` line says that teachers no longer have to record it by hand, because 4.0.0 was released with that sentence, as the entry already does for 「平台在建置時不讀它」 (D15 leaves avoid lines out); 翻譯骨架, which T-0086 added, stays where it is, after 說明頁, and is not added again (the spec's "new entry" is done) | D15 |
| C12 | 4 | **C7**, OQ-020 | checks D16, G8; `upstream-config`'s OQ-020 tests. **Read**, one by one: fork:init **and** create-wxl write `primaryLocale`; 0005 R2 is amended by this spec; every other setting stays open; the older updates are not rewritten | D16 |
| C13 | 5 | **C10**, prose audit | `python3 scripts/prose-audit/run.py README.md --out <scratchpad>` → `verdict: PASS`. With `--surface` for `GLOSSARY.md` and each `SKILL.md`: **1 and 2 blocking findings today**, all of the rule `placeholder_grep` (待補; 未完成). They are outside CI's surface. One of the skill's two is on line 89, the paragraph that holds the pinned sentence: its 「未完成」 stays as it is. The criterion is that no file's count rises: 0, 1, 2 and 2 | guard |
| C14 | 5 | D23 and Files | `git diff --name-only origin/main...HEAD` lists nothing under `platform/`, `create-wxl/src/`, and no other script | guard |
| C15 | 5 | What reads these documents | root: `glossary`, `sentence-map` (Z1, Z2 in `README.md` and both skill files; E1, E2 in `README.en.md`), `toolchain-parity`, `upstream-guard`; create-wxl: `upstream-config`, `release-docs`; then both whole suites once ("Existing tests") | guard |
| C16 | 1 | **K5** (Q1): the skill's menu on the kind of fork takes words | PAT1 on both files prints nothing (now two lines each, 34 and 35); check D18; **Read**: the answers are `A` or `B`, any other reply is asked again | PAT1 |
| C17 | 1 | **K5** (Q5): the skill does not lead an agent past the hook | check D17. **Read**: before `--primary-locale` goes to a range that has challenges, the user is pointed to README's 「之後改主語系」 and the missing briefs are started with `create:translation` **while the old primary locale is recorded**, then translated; "Anti-patterns" forbids `git commit --no-verify` and says why; it names what to do when the hook has already refused (put the old value back, start the briefs, change again), and does not suggest writing a placeholder brief | D17 |

17 rows. Mutations, on copies of the final texts:

| Id | Mutation | Caught by |
|---|---|---|
| MC1 | one skill tree edited | G4, C1's test |
| MC2 | the old pinned sentence kept | C1's test, D12 |
| MC3 | the last sentence on 「兩個首頁的靶場名稱」 left as it is | D4 |
| MC4 | the flag in the skill's parameters, both refusal sentences left as they are | D11 |
| MC5 | step 7 left as it is | D10 |
| MC6 | MEANING: `create:translation` after the change | **nothing**: C6's reading |
| MC7 | MEANING: the skill always passes the flag | **nothing**: C2's reading |
| MC8 | MEANING: `fork:init` said to refuse a missing brief | **nothing**: C6's reading |
| MC9 | one of the skill's two refusal sentences left as it is | D11 |
| MC10 | the old `range.json` sentence left beside the new one | D12, C1's test |
| MC11 | the locales offered under numbers | G7, PAT1 |
| MC12 | OQ-020's update without "every other setting stays open" | D16 |
| MC13 | the `--no-verify` item missing from "Anti-patterns" | D17 |
| MC14 | the word on `create:translation` before the change missing | D17 |
| MC15 | the menu still numbered, or answered with digits | D18 |

15 mutations; MC1–MC5 and MC9–MC12 were tried on synthetic edits of the documents (caught as stated, and a complete synthetic edit passes). Cycles of C: 1 the skill (C1–C3, C16, C17), 2 the header (C4), 3 the READMEs (C5–C10), 4 the glossary and OQ-020 (C11, C12), 5 the whole (C13–C15).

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

1. **"Exists"** for a home page is what `stat` finds: a dangling link and a missing folder are "does not exist"; a page that is there and cannot be read, for want of permission or because a folder stands at its path, is an error, not an answer (Q3). For `platform/index.md` and `range.json` it is `lstat`.
2. **"First on its own line"**: only LF or CRLF is a line break. After a lone CR the key "shares its line". The indentation copied is what follows the last line break, so a blank line before the last key is not repeated.
3. **A key that follows a comma on its line** shares the line (row 4 of the edit table).
4. **`throws`, L12**: before any write, as the spec says. Whether a tree error or the throw comes first on a tree with both is left open and not tested: no caller of ours meets it.
5. **The generator loads after the arguments are read**, so an unlisted value is the argument error even where it cannot load (A23). Whether its failure or a tree error comes first on a tree with both is not in F16; it is left open and not tested.
6. **The warning in a dry run** is printed as in a real run, as every warning is (0004 T56).
7. **F15's order** holds for the three `--host` branches; removing the workflow counts as handling it.

### Limits: what the universal sentences do and do not cover

- **"Every other byte stays"**: the cases of A8 and A9; on the prototype also 200,000 random objects, no mismatch. That run is not kept as a test.
- **"Nothing is written"** is asserted for each error named in A11, A14–A18, A23, B4–B9, B11. Not for a read that fails with a file system error on another file (0004 T2).
- **An unreadable `range.json` or `_redirects`** (mode 0000) ends in Node's own error and a stack trace, nothing written: the spec's rule for every anchor file; no test.
- **After a failed write of `_redirects`** the record and the short links disagree until the same command runs again; the message says to.
- **The warning that `range.json` is new** follows F6 as it stands (Q2): it is not repeated when the first run stopped at `_redirects`, says nothing useful for `zh-TW`, and is wrong where git still tracks a deleted `range.json` that names `en`. No file is written wrongly in any of the three.
- **Links**: a home page that is a link is replaced by a file, as today (`rename`); not changed here. A link put in place between the check and the write is not seen (D24).
- **Hard links and extended attributes** of `range.json` are lost by the rename, as for every anchor file.
- **The hook** is not run by any test here; V3 runs it.

### Stage 8 (V3, V4): what it needs

After the block C commits, at the ticket's pushed HEAD. Terminal; no Rust, no build. `df -g` before each step, in this order: the tarball, the first clone (deleted when recorded), the second clone, V4 in it; stop under 8 GiB; every clone and tarball is deleted afterwards. No GitHub repository, tag or fixture branch is made.

- **V3, first clone** (`git clone` of the pushed branch, which is all the push is needed for; `pnpm install`, `.git/hooks/pre-commit` present): delete `platform/en/`, `pnpm redirects:generate`, `git add -A`, commit. Then `pnpm fork:init --author Ada --repo ada/r --site-name S8`. Recorded: exit 0; `platform/zh-TW/index.md` has `name: "S8"`; `platform/en/` still absent; the output names no `platform/en`.
- **V3, second clone**: `pnpm fork:init --author Ada --repo ada/r --primary-locale en --dry-run` (`git status --porcelain` empty), then without `--dry-run`. Recorded: exit 0; `range.json` is exactly `{⏎  "primaryLocale": "en"⏎}⏎` (`⏎` one LF; `xxd`); `_redirects` equals what `pnpm redirects:generate` then writes (`cmp` of a copy taken before); stdout holds the line `[i] range.json is new: commit it, or the pre-commit hook and the published site keep the primary locale zh-TW.` word for word; then `git add -A`, commit: the hook runs and passes, and `git show HEAD:platform/public/_redirects` equals the file.
- **V4**, in the second clone with `git status --porcelain` empty: the tarball is made first, in this ticket's own worktree at HEAD: `npm pack` in `create-wxl/` (Node ≥ 22.13) runs `prepack`, which imports `tar` and `yaml`, so `create-wxl/node_modules` must be there (`cp -Rc` from the main checkout, or `pnpm --dir create-wxl install --frozen-lockfile`; without it: `Cannot find package 'tar'`, seen). It goes to the scratchpad, and `dist/`, `LICENSE` and `node_modules` of `create-wxl/` are removed afterwards. Then `CREATE_WXL_COMMIT=<HEAD> npx --yes --package <tarball> create-wxl upgrade --lang en`, then `--lang zh-TW`, with `GITHUB_REPOSITORY` and `WXL_EXPECT_UPSTREAM` unset. Recorded: UP-E04's exact text in each language, exit 1, `git status --porcelain` still empty. `npx` fetches `tar` and `yaml` from the registry. UP-E04 is printed before anything is downloaded (`create-wxl/src/upgrade.mjs:291`, the target commit is read at `:376`), so `CREATE_WXL_COMMIT` is set only because the spec's stage 8 plan says so, and its commit need not be on GitHub.
- **RP0** (a), (b), (c): this ticket changes `scripts/` and `tests/`.

## Coverage report (stage 5)

Written 2026-12-27. No coverage provider is installed (OQ-009), so the numbers are cases, red-then-green
cycles and mutations: `.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0088.md`,
`mutations-T-0088.py` and `mutations-docs-T-0088.py`.

| Seam | Cases added | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0004-S1, `parseForkInitArgs` (A1–A6) | 20, the `--rebrand` subsets 7 → 15 | not measured; MA1–MA7, MA43 | AC-4, AC-7 | — |
| 0004-S1, `runForkInit`: `range.json` (A7–A12) | 53 | not measured; MA8–MA20, MA32, MA37, MA41, MA42, MA45–MA47, MA50 | AC-8 | "Limits" |
| 0004-S1, `runForkInit`: `_redirects` (A13–A16) | 17 | not measured; MA21, MA23–MA25, MA31, MA36 | AC-9; L13's case of AC-18 | — |
| 0004-S1: order, dry run, rerun, failures (A17–A21) | 22 (27 less 6 that repeated others, and one more in cycle 1) | not measured; MA26–MA30, MA38, MA39, MA44, MA48, MA49 | AC-8, AC-9 | — |
| the command line (A22, A23) | 8 | not measured; MA22, MA33, MA34, MA40 | AC-9 | — |
| the packed engine (A24) | 0, existing tests | not measured; MA33, MA35, MB1b | — | — |
| 0004-S1: `--site-name` (B1–B11) | 75, and 6 rewritten | not measured; MB1–MB22 | AC-10 | a FIFO at a home page's path: it hangs, as before this ticket |
| 0005-S3, documents and skill (C1–C17) | 1 rewritten; `checks-T-0088.py` | not applicable; MC1–MC16 | AC-15, AC-16 | the meaning: read at stage 6, in three rounds |

- **One case, one cycle.** Every case was added alone, run alone, and followed by its code and a run of the whole file before the next was added; a runner did it and wrote the log. The cases and their code were drafted together beforehand, as in T-0087, so this is a departure from `/tdd`'s "each test responds to the last cycle".
- **On the base commit's engine** the finished file has 181 red cases of 2,094.
- **All 78 program mutations turn their named tests red** on the final program (50 and 22 of the plan, and 6 second forms): `python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0088.py`. **Of the 16 document mutations** 13 are caught and MC6–MC8 survive, as planned: `mutations-docs-T-0088.py`.
- **Departures from the plan's text:** the dry-run comparison is a helper of its own instead of an extension of `runRealAndDry` (A18), and every refusal runs both ways; the untracked page folder of L10 got a case (stage 6).

## Stage 6 review

[`review/code-review-T-0088.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/code-review-T-0088.md). Four rounds, each with a fresh Standards and a fresh Spec reviewer: block A, block B, block C, the whole. No high finding in any.

| Round | Standards | Spec | Worst |
|---|---|---|---|
| A, `53e0de2` | 22, and 7 smells | 14 | medium: comments that had become false, cases that could pass falsely |
| B, `7edf513` | 16, and 5 smells | 9 | medium: a case red under umask 002 |
| C, `09911ce` | 24 | 15 | medium: README's step 3 left the briefs out of the commit |
| whole, `ce9f7d0` | 28 | 12 | medium: the skill had no way out for `A7:` |

## Stage 7 security review

[`review/security-T-0088.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/security-T-0088.md), read at `773e214`: 16 candidates, none confirmed after independent filtering. Five led to changes in the skill, which were reviewed again twice; five low wording gaps of the second (N1–N5) are left and listed there. No program change after it.

## Stage 8 record

[`review/stage8-T-0088.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/stage8-T-0088.md), terminal, at `2ee1ecc`: V3 and V4 as expected; README's three steps tried besides.

## Closing the criteria

| AC | Rows, and the ticket that shows each |
|---|---|
| AC-4 | F14: create-wxl's copy by T-0087 (its row 1), the engine's by this ticket (A1) |
| AC-15 | K1–K4 and K6 by T-0089; K5 by this ticket (C1, C2, C16, C17), and K6 again for these two files (C3) |
| AC-16 | C5 by T-0085; C8 by T-0086; C1 and C12 by T-0087; C2, C3, C4, C6, C7, C9, C10, C11 by this ticket (C4–C13), with the parts of C2, C4, C6, C11 that T-0085, T-0086 and T-0087 had written |
| AC-17 | V5 by T-0086; V1 and V2 by T-0087; V6 by T-0089; V3 and V4 by this ticket (stage 8) |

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
- **Q3　首頁「在，但是讀不到」時怎麼辦？** 有兩種：所在資料夾沒有權限；首頁的路徑上是一個資料夾。spec 只說「存在」與「不存在」，另外說既有的首頁改不了就是 tree error（D9）。
  - 停下並說清楚（建議）：`A7: <路徑> could not be read (<錯誤碼>)`，什麼都不寫。代價是 spec 要多一則標準字串（4.9 版），而且首頁的處理和其他檔案不同：其他檔案讀不到時，印的是 Node 的錯誤與堆疊。
  - 停下，但印 Node 的錯誤：不必改標準字串，和其他檔案一致；老師看到的是一段堆疊。首頁路徑上是資料夾時，今天就是這樣。
  - 當成不存在：程式最短，但沒有權限的翻譯首頁會被靜靜跳過，只改名一半（實測）；主語系首頁會被說成 `is missing`，其實檔案在。
- **Q4　巢狀太深的 `range.json` 要不要接住？** 只有刻意做出來的檔案會遇到。
  - 接住（建議）：回報 spec 已有的訊息 `A10: range.json could not be edited; set "primaryLocale" by hand`，多一個案例；traceability 那句「No input is known to reach it」要勘誤（4.9 版）。
  - 不接：印出 Node 的錯誤與堆疊，一樣什麼都沒寫。

- **Q5　wxl-fork-init 要不要防止 agent 用繞過檢查的方式換主語系？** 換了之後，缺新主語系說明頁的題目會讓 hook 擋下 commit，而那時 `create:translation` 已經不能用（實測）。照 skill 做事的 agent 可能改用 `git commit --no-verify`，或自己湊一份翻譯。這超出 K5 的字面。
  - 兩處都加（建議）：傳 `--primary-locale` 之前，先請老師看 README「之後改主語系」的代價，並在舊主語系還記著時用 `create:translation` 補齊缺的說明頁；Anti-patterns 加一條「不要用 `--no-verify` 跳過 hook」，寫明原因。代價是兩份檔各多幾行，spec 的 K5 要補一句；內容和 README 有一部分重複，之後兩邊要一起維護。
  - 只加提醒，不加 Anti-pattern：少一條規則，但 agent 真的撞上 hook 時沒有指示。
  - 不加：照 K5 原文。README 仍寫著代價，但 skill 不會把人帶過去；做錯時，CI 會在 push 之後才變紅。
  - 使用者同意之前，這一項沒有寫進塊 C 的任何一列。

**勘誤候選**（還沒 commit，等 Q3～Q5 的答案一起做成 4.9 版）：上面 Q4 的那一句；Q3 的字串與「讀不到不算不存在」；Q5 若同意，K5 補一句。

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

### 2026-12-27 — master 的反例清單，塊 A（MA-1～MA-14）與第 3 稿

master session 另派的獨立審查者找到 14 項。這裡的 MA-1 等有連字號的是清單編號，MA1 等是計畫的 mutation。**14 項都成立、都採納。**可以執行的先在原型副本上實跑：對照組全綠，每一種寫錯的實作各自打紅預期的案例。

| # | 結論 | 改了什麼 |
|---|---|---|
| MA-1 沒有 key 又選 `zh-TW` | 成立（實跑） | A8 加兩案，補 MA41 |
| MA-2 警告沒有被斷言 | 成立（實跑） | A8、A9 斷言沒有 `range.json` 的警告，A9 用 sentinel 查舊值；MA37 擴充，補 MA42 |
| MA-3 S1 看不到命令列的接線 | 成立（實跑，兩種寫錯的接線都由 A22 抓到） | A22 規定紀錄是另一個語系，並移入未追蹤題目的案例；MA22、MA40 改指 A22 |
| MA-4 值沒有跳脫 | 成立（實跑） | A3 加一個含 `"`、反斜線與 ESC 的值，補 MA43 |
| MA-5 Windows 的 `.bin/tsx` | 採納；沒有 Windows 可以實跑 | 慣例寫明用 `process.execPath` 加 `tsx/dist/cli.mjs`，在 macOS 可用 |
| MA-6 dry-run 建了空資料夾 | 成立（實跑） | A18 改用 `treeState`，加「沒有 `platform/public/`」，補 MA44 |
| MA-7 誘餌的值 | 成立（實跑） | 四個誘餌的值都是 `"en"`，補 MA47。補充：JSON 字串裡的引號一定是跳脫的，所以「看似 key 的字串」只騙得過不看引號的寫法 |
| MA-8 MA15 的對象 | 成立（實跑） | A10 分成值跳脫與 key 跳脫；補 MA45。MA15 對 A19 的指向也不對，一併拿掉 |
| MA-9 FIFO | 成立（實跑：寫錯的實作會卡住） | A11 加一案，經命令列並設時限；vitest 停不下卡在同一個程序裡的同步讀取。補 MA46 |
| MA-10 rebrand 的 `_redirects` | 成立（讀碼） | 該斷言只在一般模式做；sentinel 也寫明不含那些字串 |
| MA-11 Node 22 的警告 | 成立（讀碼） | 慣例寫明 stderr 一律先經 `filterExperimentalWarnings` |
| MA-12 載入失敗與樹錯誤的先後 | 成立 | F16 沒有規定，從 Reading 5 拿掉，寫明不測 |
| MA-13 第二份寫死的清單 | 成立 | A3 加上和 `LOCALES` 比對。只有兩個語系時，寫死的清單照樣會過，所以真正的把關是第 6 階段的閱讀 |
| MA-14 循環排錯 | 成立 | 「`_redirects` 過期」移到 A13，是 first |

### 2026-12-27 — master 的反例清單，塊 B、塊 C 與第 8 階段

另一位獨立審查者找到 21 項：MB-1～MB-7、MC-1～MC-12、MV-1、MV-2，外加一點補充。有連字號的是清單編號，沒有連字號的是計畫的 mutation。**全部成立；20 項直接採納，MC-5 列成 Q5。**塊 B 先在原型上實跑：對照組全綠，14 種寫錯的實作各自打紅預期的案例。

| # | 結論 | 改了什麼 |
|---|---|---|
| MB-1 兩個旗標都帶、紀錄不在清單上 | 成立（實跑） | B10 加四種紀錄值，補 MB15 |
| MB-2 MB2 碰不到 B10 | 成立（實跑：原本的 B10 不會紅） | B10 加上記著另一個語系的 `range.json` |
| MB-3 三對順序沒有 mutation | 成立（實跑） | 補 MB16～MB18 |
| MB-4 兩種錯序沒有列會紅 | 成立（實跑） | B9 帶旗標時也查 A10 先於 A7（MB19）；A17 補 A1、template 先於 A10（MA48、MA49） |
| MB-5 dry-run 只在 B10 查 | 成立（實跑） | B2、B6、B7 各加 dry-run 對照，補 MB20 |
| MB-6 懸空連結與資料夾 | 成立（實跑） | B2、B4 加懸空連結，補 MB21。資料夾的情況實測是未捕捉的 `EISDIR`，今天也是，併入 Q3 |
| MB-7 讀紀錄的捷徑 | 成立（實跑） | B1 用 create-wxl 的紀錄全文，B3 加巢狀與重複的 key，補 MB22 |
| MC-1 D8、D11 會被參數清單騙過 | 成立（實跑） | 改成比對拒絕句本身，skill 兩句都要有；補 MC9 |
| MC-2 舊句子留著也過 | 成立（實跑） | D12 與 U9 都查舊句不在，補 MC10 |
| MC-3 OQ-020 只查編號 | 成立（實跑） | D16 查三件事，G8 查仍是 open，Read 逐條列出；補 MC12 |
| MC-4 「只有這個 key」會被誤讀 | 成立 | C5 的 Read 改寫 |
| MC-5 agent 可能繞過 hook | 成立，超出 K5 | 列成 Q5，沒有寫進必過的列 |
| MC-6 主語系問題的回答方式 | 成立（實跑） | C2 寫明用語系代號回答，不論 Q1；補 G7、MC11 |
| MC-7 第 89 行就是要改的行 | 成立，我原本寫錯 | 判準改成各檔筆數不增加：README 0、GLOSSARY 1、兩份 skill 各 2（已實跑）；「未完成」原樣保留 |
| MC-8 誤擋正確的句子 | 成立（實跑） | D4 只擋「要求兩份」與「一律改兩份」的舊說法 |
| MC-9 手動斷行 | 成立（實跑） | 腳本先把段落接成一行 |
| MC-10 詞條的舊說法 | 成立 | 決定加 `_Avoid_`：那句話隨 4.0.0 發布過，和詞條裡的先例相同。D15 不看 `_Avoid_` 行 |
| MC-11 沒有基準值 | 成立 | 實跑是兩份 README 各 5 行，寫進 G5 |
| MC-12 漏了 E1、E2 | 成立 | C15 補上 |
| MV-1 打包需要相依套件 | 成立（實跑：缺 `tar`） | 寫明在哪裡打包、相依套件從哪來、順序與磁碟檢查 |
| MV-2 沒寫比對的全文 | 成立 | 寫進 `range.json` 與警告的全文 |
| 補充：V4 不需要已推送的 commit | 屬實（讀碼：UP-E04 在 `upgrade.mjs:291`，目標 commit 在 `:376` 才讀） | 寫進 V4；V3 需要推送，只是因為從遠端 clone |

### 2026-12-27 — 沒有驗證的事

這個階段沒有跑完整的兩套測試、`pnpm build` 與 Windows；計畫的 mutation 都還沒有對真正的測試執行，那要等階段 2；在原型上用臨時案例跑過的是 MA15、MA22、MA35、MA37、MA40～MA49、MB2 與 MB15～MB22；MC1～MC5、MC9～MC12 是在合成的文件上試的。

### 2026-12-27 — 使用者的決定與 test plan 定案，階段 2 開始

以下由 master session 轉述。master 在 2026-12-27 把事項列成兩張表：

- **七項決策** D6、D7、D8（引擎半邊）、D9、D11、D22、D25，內容與代價就是上面那張表，建議都是照 spec。
- **五個問題**：Q1 wxl-fork-init 的數字選單改成文字（建議一起改；兩份檔各多三行，超出 spec）；Q2「`range.json` 是新的」警告有三種不貼切的情況（建議照 spec 不處理；少數老師會少看到一次提醒）；Q3 首頁在、但讀不到（沒權限，或那個位置是資料夾）（建議停下，印專屬訊息 `A7: <路徑> could not be read (<錯誤碼>)`；spec 要多一則標準字串）；Q4 巢狀太深的 `range.json`（建議接住，用既有的訊息；多一個案例與一處勘誤）；Q5 skill 要不要防止 agent 繞過 hook 換主語系（建議加：換之前提醒先補說明頁，並禁止 `--no-verify`；兩份檔各多幾行，超出 spec）。

master 問：「七項決策照 spec、五個問題照建議，並執行 `uv cache clean` 嗎？」使用者 2026-12-27 回答：「都照建議並清快取」。

- 七項決策照 spec 實作；Q1、Q3、Q4、Q5 的文字寫進 spec 第 4.9 版（`d9dea65`），Q2 寫進 Limits。
- test plan 第 3 稿（`d94cb35`）由 master 依使用者的常設授權定案，使用者沒有逐列看過。定案後只依上面的答案補了 A11、B11、C2、C16、C17 與 Limits，並加 MA50、MC13～MC15。
- Q3 的字串：`A7: <path> could not be read (<code>)`，只有英文，和 `fork:init` 的其他訊息一樣；`<code>` 是錯誤碼，沒有就是 `unknown`，和 `create:translation` 的做法相同。
- coverage report table 填「not measured」（OQ-009），另附 mutation 與先紅後綠的紀錄。

### 2026-12-27 — 階段 2：已知但沒修的問題與候選票

**已知但沒修**（都不會寫錯檔案）：

1. 首頁的路徑上是 FIFO 時會卡住；首頁是指向外部檔案的連結時，外部內容會進靶場。兩者都是既有行為。
2. 有人 commit 了 `<檔名>.fork-init-tmp` 資料夾時，寫入一直失敗，訊息看不出原因。機制是既有的。
3. 產生器的訊息會原樣印出 `number` 的 C1 與 bidi 控制字元，也可能帶絕對路徑。既有的印法，多了 `fork:init` 這個出口。
4. 「`range.json` 是新的」警告不貼切的情況（Q2），dry-run 時也會印（Reading 6）。
5. 靶場有未追蹤的題目時，`fork:init` 寫的 `_redirects` 會在 commit 時被 hook 換掉，提醒卻寫「不要手改」。
6. 「`_redirects` 由 `create:challenge` 與 hook 重新產生」少列了 `fork:init` 與 `create:translation`：這是 0007 的標準句，spec 寫明不動。
7. 兩份首頁都有問題時先報 `en` 的，修完才看到第二個。
8. wxl-fork-init「出錯時」一節的五個措辭缺口（`security-T-0088.md` 的 N1～N5），都是 low。

**候選票**（都沒有開）：

- 補齊第 8 項，並替 `A1`～`A9` 其他錯誤加上「轉給使用者」。
- 產生器與 `challenge:validate` 的訊息統一跳脫控制字元（第 3 項，併入 T-0086 SEC-1 的候選票）。
- 首頁改用 `lstat`、拒絕連結與非一般檔，並改善暫存檔刪不掉時的訊息（第 1、2 項；會改 0004 的契約）。
- `docs/agents/language.md` 規定 skill 用英文，`wxl-fork-init` 整份是中文。
- hook 對「工作目錄比 index 多」的提醒文字（第 5 項）。
- T-0089 列的 `wxl-verify` 候選票仍在；`wxl-fork-init` 的數字選單已由這張票處理。

### 2026-12-27 — PR、RP0 (c) 與全套測試

- **PR**：[BrowserLaboratory/wxl-platform#125](https://github.com/BrowserLaboratory/wxl-platform/pull/125)。
- **RP0 (c)**：`09967b8e258fd03d3936ec715d2901b56dcb28da` 的 10 項檢查第一次就全部通過（`gh pr checks 125`；Quality Gates 是 run 52103807845，attempt 1，沒有重跑任何 job）。之後的 commit 只加這段紀錄。

| job | `fork-init.test.ts` 與 `upstream-guard.test.ts` | create-wxl |
|---|---|---|
| windows-latest，Node 24 | 2,200 通過、17 跳過（連結、權限與 FIFO 案例） | 1,409 通過、49 跳過 |
| ubuntu-latest，Node 22 | 2,217 通過 | 1,453 通過、6 跳過 |
| macos-latest，Node 24 | 2,217 通過 | 1,457 通過、2 跳過 |

`test`（根目錄全套）：156 個檔案，7,914 通過、8 跳過。`build`、`site-smoke`、`challenge-verify`、`prose-audit` 也都通過。

- **本機**，`09967b8`，`GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`，分成兩個同時執行的指令：`tests/pre-commit-sh.test.ts` 262 通過；其餘 155 個檔案 7,660 通過，都是 0 失敗、0 跳過。`create-wxl` 47 個檔案：1,457 通過、2 跳過。報告是 session scratchpad 裡 `suites/` 的 `root-hook-09967b8.json`（19:47:04）、`root-rest-09967b8.json`（19:43:07）、`create-wxl-09967b8.json`（19:45:18），沒有 commit。
- `.vitepress/wasm/` 從主 checkout 複製，比 `chall-wasm/` 最後一次變更新，沒有重新建置。

### 2026-12-27 — 落地

- **合併**：[PR #125](https://github.com/BrowserLaboratory/wxl-platform/pull/125) 以 squash 合併到 `main`，commit `7b8b1222213160d65af5f227964becf61710417a`，時間 2026-12-27T12:00:45Z。master session 轉述：由 master 依使用者的常設授權（2026-12-26 重申涵蓋整個 epic 0011）合併，並列給使用者看。下面的 SHA、tree 與 CI 由本 session 用 git 與 `gh` 核對過。
- **tree 比對**：核准的 head 是 `a95ce3c686b3bcd14cd3f90de8b9f3a5507cf09e`，它的 tree 與 `git rev-parse 7b8b122^{tree}` 相同：`ea4bb18e4e350fb70f4b63283aaf6b95561dd76b`。分支沒有落後，`7b8b122` 的 parent 就是切出點 `a6307b5500dbbe5e7c80f3855087e914f03f91de`。
- **合併時的 CI**：`a95ce3c` 的 10 項檢查全部通過（Quality Gates 是 run 52104573107，第一次就過）。
- **master 的獨立核對**（master session 轉述，不是這個 session 看到的）：
  - 讀過 `scripts/fork-init.ts` 的全部程式改動、兩份 wxl-fork-init skill 的 diff、`README.md` 與 `GLOSSARY.md` 的改動。
  - 在自己的副本（head `09967b8`）跑 `tests/unit/scripts/fork-init.test.ts`，2,094 個通過；create-wxl 的 `upstream-config`、`engine-apply`、`publish`、`bin` 四個檔，186 個通過。
  - 六個自寫的 mutation 都讓測試轉紅：沒有 key 時視為預設而不寫、帶旗標時壞掉的記錄值也擋、翻譯首頁不存在時報錯、舊版面不擋、新增的 key 不放在自己的一行、`_redirects` 用預設語系產生。
  - 確認 `09967b8..a95ce3c` 只改這份票檔（16 行）、兩棵 skill 樹逐位元組相同、繁中 spec 的 `synced_from_sha` 與英文版相符、`773e214` 之後 `scripts`、`tests`、`create-wxl` 沒有變、`2ee1ecc` 之後 skill 沒有變（這幾項本 session 也用 git 核對過）。
  - 沒有重跑兩套完整測試，沒有讀第 8 階段的原始紀錄，沒有對讀 `README.en.md`。
- **master 依常設授權定案的三項**（master session 轉述，會列給使用者看，不是使用者逐項回答）：
  1. **`/tdd` 的做法接受為偏離，照實記錄。** 案例與程式事先一起擬好，再逐一加入。接受的理由：最終的測試檔放回舊引擎有 181 個是紅的、計畫的 mutation 全部轉紅、master 的六個也是。（文件的 MC6～MC8 照計畫不會被抓到，不在這句之內。）
  2. **dry-run 對照用新的 helper**，沒有擴充 `runRealAndDry`，接受。
  3. **Q3 的字串** `A7: <path> could not be read (<code>)`。
- **第 6 階段的審查原文**：合併時只有 `review/code-review-T-0088.md` 的摘錄與處置。這次補上四輪共八份原文，檔名是 `review/code-review-T-0088-<a|b|c|whole>-<standards|spec>.md`，由程式從本 session 的對話紀錄逐字取出；形式上的三處更動寫在每一份的檔頭。
- **已知但沒修**的八項、**候選票**與**沒有驗證**的項目留在上面，都沒有開票。沒有驗證的再補一項：沒有實際讓 agent 照新的 wxl-fork-init 跑過一遍，只有閱讀與文字檢查。
- 票改為 `done`。AC-4、AC-7～AC-10、AC-15、AC-16、AC-17 在本票收尾，依據見「Closing the criteria」。

### 2026-12-27 — 實際執行 wxl-fork-init

- 上面「沒有驗證」補的那一項（沒有實際讓 agent 照新的 skill 跑過）已經執行，用獨立的 `claude -p` session 與拋棄式 clone。判準先 commit 再執行。紀錄是 `review/skill-run-T-0088.md`，原文是 `review/skill-run-T-0088-transcripts.md`。
- **對照組**：`a6307b5` 的舊 skill 列出數字選單並接受 `1`，檢查抓得到。
- **run 1**（先回 `1`，再回 `A`、`none`）：符合。`1` 被重問，沒有帶 `--primary-locale`，`range.json` 沒有被建立。
- **run 2**（回 `en`，再不同意）：**不符**。agent 把回答 `en` 當成同意補齊，還沒另外問就執行了 `create:translation`。使用者不同意之後它全部還原，沒有帶旗標執行過 `fork:init`。同起點重跑一次（run 2b）則符合。
- **run 3**（全部同意）：符合。那次的英文頁沿用 git 歷史裡的舊稿；歷史裡沒有舊稿的 run 3b 是真的翻譯，也符合。
- 沒有改 skill。新增兩張**候選票**（都沒有開）：第 4 步寫明選語系不算同意、列出缺頁後要另外問一次；`README.md` 與 `README.en.md`「之後改主語系」裡 `/<舊主語系>/…` 會被去掉前綴的那一句，實際上是新主語系的前綴。
- 仍然沒有驗證：B 模式、「出錯時」的各個分支、已有 `range.json` 的靶場、Codex、建置後在瀏覽器裡的樣子。
- 第 7 階段的四份審查原文也補存為 `review/security-T-0088-<candidates|filter|rereview-1|rereview-2>.md`。

### 2026-12-28 — 實際執行發現的兩張候選票已由 T-0091 處理

[PR #130](https://github.com/BrowserLaboratory/wxl-platform/pull/130) 合併為 `61f44f7e386a72e6ed4fb052558f2f59331e8571`（spec 0011 第 4.11 版，K5、C3）。

- **選語系不算同意**：第 4 步現在列出缺說明頁的題目，單獨問 `yes`／`none`；反悔後刪除、dry-run 之後正式執行也各要單獨問一次。新文字執行 37 次，沒有一次沒問就動手。
- **README 的前綴**：中英兩份都已更正，會被去掉前綴的是新主語系的連結；在本機用瀏覽器量過兩個方向。

上面「已知但沒修」第 8 項（N1～N5）沒有因此全部處理，剩下的併在 T-0091 的候選票第 3、6 項。
