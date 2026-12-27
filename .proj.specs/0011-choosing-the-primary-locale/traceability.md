# Traceability: 0011-choosing-the-primary-locale

`{type × field × boundary} → {expected behaviour → acceptance criterion}`. The spec (`spec.en.md`)
is derived from this file; a gap here is a gap there.

Revision 1 (2026-12-26) was written at `main` `6951273`. Revision 2 (2026-12-26) applies the
disposition of stage 3 round 1 (`review/disposition.md`, 90 findings, one P0). It renames three row
areas so that no row id looks like a stage 1 id: Q → W, R → L, G → U, numbers unchanged; the round 1
reports use the old names. It adds D24, rows W18, L13, F15, F16, T12, T13, C11 and code CW-E16. Revision 3 (2026-12-26) applies the
disposition of round 2 (64 findings, no P0, so the stage 3 gate is met); it adds D25 and AC-18 and
was self-checked, not reviewed again: two rounds is the ceiling. Revision 4 (2026-12-26) records the
user's choice of option A for D10; no rule and no row changes. Revision 4.1 (2026-12-26) holds three
errata found by T-0084's test plan: L8's failing import is asserted in T-0087; X8's part about the
generator's copies runs before X7 (L9); 0007 C09 joins "Overridden contracts".
Revision 4.2 (2026-12-27) records the user's answers to T-0084's two questions: X8 compares the
generator's copies with `HEAD` by content (L9) and TB1 says so; X10 is stricter than L7 said. It also states what D24
does not cover, and that 0009 repeats the overridden order of X1–X8. Revision 4.3 (2026-12-27) adds one
more strict case to L7: a relative import that is a link. Revision 4.4 (2026-12-27) corrects text only,
found by T-0085 and proposed with T-0086's test plan: D13, U2, U3, U7, C12, V4 and two rows of
"Overridden contracts" (UP-E04, D120). No rule changes. Revision 4.5 (2026-12-27) records the user's answers
to T-0086's four questions: `create:translation` refuses a primary-locale brief that exists and cannot be
read with a text of its own (reason 9, T14, AC-13); reasons 1 to 3 are the argument errors, so reason 5
prints no usage line; folder names that differ only in case, and a flat page beside the brief's folder,
are left as they are (`spec.en.md`, Out of Scope). Revision 4.6 (2026-12-27) corrects wording found by
T-0086's code review and security review, and no rule: "Trust boundaries" on links and on the terminal, what T14 and reason 4 say of a folder without permission, the file that
appears before it is written (reason 8, D18), whose paths are printed with `/`, status 2's lines, and D13's
"the same". Revision 4.7 (2026-12-27) records the user's answers to
T-0089's questions 1, 6 and 7 in K4: a translation with a ticket of its own is left to that ticket, a validation
failure outside the translation is reported and not fixed, and a translation skeleton left unfinished is named, with `keep` or `delete` asked. Revision 4.8 (2026-12-27) writes into
K2 and K4 seven behaviours that T-0089 has and that these rows did not say; the user confirmed all seven. Revision 4.9
(2026-12-27) records the user's answers to T-0088's questions 1, 3, 4 and 5: a home page that is there and cannot be read
stops fork:init with a text of its own (D9, H5, "Canonical strings", 0004's uncaught reads); a `range.json` nested too deep to compare gives A10's
existing text ("Schema: `range.json`"); wxl-fork-init's menu takes words, and the skill warns before it changes the primary locale (D22, K5).
Revision 4.10 (2026-12-27) records the user's choice of option A for status 3's untrue message (T-0086, SEC-6; T-0090): when
`create:translation` cannot tell whether something is at the target, it refuses instead of going on to fail with status 3 (D17,
reason 8, T15, AC-13; the type × boundary summary); T9 gains a case (AC-14). The user confirmed the exact condition and a text of its own instead of "Translation
already exists" (T-0090, questions 1 and 2). The text's hint gained "on it or" after that, under the standing authorization (T-0090, M-10).
Revision 4.11 (2026-12-27) corrects two things found by running wxl-fork-init (T-0091): the answer to the primary-locale question is not
consent to write the missing briefs, so the skill asks for that by itself, and in the same way before it deletes them and before the run that follows the dry run (K5;
the user's choice, T-0091, question 1); and the READMEs' sentence on links that carry a locale prefix, which named the old primary locale where the new one is
meant (C3; 0010 B85 in "Overridden contracts").

**What it rests on.** The stage 1 decisions are in the local research note
`.proj.research/2026-11-02-primary-locale-grill.md`: Q13, Q17, Q18; R3, R4 (2026-11-06); R23–R25
(2026-11-15); facts G1–G15 and decisions R32–R40 (2026-12-26). Decisions marked **new** below were
made in stage 2 and are approved under the user's standing authorization (2026-11-15, restated
2026-12-26: 「授權不變：所有建議我都同意，權限授權到 epic 0011 完成，每一項核准仍要列給我看。」). As
`docs/agents/workflow.md` ("Standing authorization") requires, each D-number is still shown to the
user as a short summary, and confirmed, before it is implemented. **D10** (how `_redirects` follows the
primary locale) **was the user's own choice: option A**, on 2026-12-26, which the rest of the spec
already assumed. "If D10 changes" is kept as a record.

Rows of other specs are cited with the spec number (`0004 T50`, `0010 U143`); a bare row or
D-number is this spec's. Q, R and G cite the stage 1 note. Message ids and codes (S1–S7, N7, CW-…,
UP-…, PL-…) and the publish checks X1–X10 are the program's own names; "report R4" is the upgrade
report's line.

## Decisions

| D | Source | Decision |
|---|---|---|
| D1 | Q13, R34; new: the token | **create-wxl's flag.** `--primary-locale <code>`, a create-only value flag with the same shape rules as the others. Its value must be on the locale list, matched exactly; anything else is CW-E02 naming the value, as `--lang` does. It does not depend on `--lang`, nor `--lang` on it. |
| D2 | Q13; new: position, ids, grammar | **create-wxl's question.** One more setup question, id S7, asked after S5 (site name) and before the summary S6; ids are names, not an order. It follows S3's grammar: the option's number, or its code in any ASCII letter case, trimmed; Enter keeps the current answer, which is `zh-TW` until a flag or an answer changes it. An invalid answer prints S7-INVALID and asks again. The summary shows the value on the last line before its question. |
| D3 | R34; new: `--no-setup` | **`primaryLocale` is always written.** Every range create-wxl creates has `primaryLocale` in `range.json`, after `upstream`: the flag's or the answer's value, else `zh-TW`, with `--no-setup` too. `--primary-locale` is a setup flag, so it conflicts with `--no-setup` (CW-E02): that option means every choice is made later, by `pnpm fork:init`. |
| D4 | new | **The engine's argv never carries create-wxl's value.** create-wxl writes `range.json` itself, before the engine runs, so `--primary-locale` is not in the engine argv, nor in the `pnpm fork:init` line CW-E12 and CW-W05 print: by then `range.json` already holds it. |
| D5 | new | **A pristine range carries no `primaryLocale`.** Rule P4 is unchanged: it writes `upstream`. Adding `primaryLocale` is a step of the create path only, not a pristine rule, so the ranges `range:upgrade` builds and the publish check's stay as they were. `range:upgrade` never changes a recorded value (0006 U24, 0010 D105 unchanged). |
| D6 | R4, R33; new: rebrand, dry-run | **fork:init's flag.** `--primary-locale <code>` in anchor mode, matched exactly against the locale list, validated last. With it, `range.json` gets that top-level `primaryLocale`; without it, `range.json` is never written. `--rebrand` refuses it, like `--host`, `--origin` and `--site-name` (0004 T50). `--dry-run` lists the files and writes nothing. |
| D7 | R33; new: mechanism | **Byte-preserving edit (A10).** An absent `range.json` is created holding only the key. In an existing one only the key's value changes, or the key is added after the last top-level member; every other byte stays. A file that cannot be used is a tree error and nothing is written. Bytes are kept even where they are not valid UTF-8. The result is parsed and compared with the intended object before anything is written. |
| D8 | R23, G8 | **fork:init's copy of the locale list.** The engine is one file that may import only `node:*` and `yaml` statically, so it holds a literal copy of `LOCALES` and of the default. A test requires both to equal `.vitepress/locales.ts`; create-wxl's existing copy (0010 D112) gains the default and its own test, in its own suite, because ranges have no `create-wxl/`; the copy stays although the package now also carries the site's module inside the generator's copy, because the arguments are checked in every mode and the generator is loaded only when it is needed. |
| D9 | R35; new: how the primary is known | **A7 requires only the primary locale's home page.** With `--site-name`, the primary locale is the flag's, else the one `range.json` records, else `zh-TW`. The primary locale's home page must exist; a translation's home page is rewritten when it exists and skipped when it does not. An existing home page that A7 cannot rewrite is still a tree error, whichever locale it is; one that is there and cannot be read, for want of permission or because a folder stands at its path, is one too, never "missing" (revision 4.9). With `--site-name` and no `--primary-locale`, an unusable `range.json` is a tree error (A10): the build would refuse it too, and the primary locale is unknown. |
| D10 | R32, G9 | **Decided by the user on 2026-12-26: option A.** How `platform/public/_redirects` is made to match the primary locale in the run that records it: create-wxl and fork:init regenerate it in that same run, with the same generator. The master session asked 「D10 選 A 嗎？」, after listing options A, B and C with their costs and describing A as 「create-wxl 與 fork:init 在同一次執行裡用同一個產生器重新產生」; the user answered 「選 A」 (question and answer as the master session relayed them). The options and measurements are kept in "D10: the options". |
| D11 | new, under D10 A | **One generator.** `scripts/generate-redirects.ts` stays the only source. It exports `redirectsFor(root, primary)`: the layout check, then the file's text for that primary locale, without writing. It reads the working tree, as `pnpm redirects:generate` does. create-wxl runs a type-stripped copy from its own package, imported only after step 2 has checked its hashes and only when it is needed; fork:init's command line passes the function to the engine (`runForkInit`'s option `redirectsFor`), so the engine's static imports do not grow. |
| D12 | new, under D10 A | **create-wxl generates only for a locale other than the default.** The archive has no `range.json`, so its committed `_redirects` is already the default locale's; choosing `zh-TW` leaves it as downloaded. (An archive named by `CREATE_WXL_COMMIT` may carry a stale file, or a `range.json` of its own; that is accepted.) The publish check proves that the release's committed file equals the generator's output for the default, and that the generator accepts the release for every other listed locale. |
| D13 | new | **The upgrade's reminder.** When 0006's merge row M12 handled `platform/public/_redirects` (the base, the range and the target all have it as text, and no two are the same, line ends aside; a file absent from the base, M9, or a binary one, M11, is not this case), report R4 gains a line saying the file is generated and is not merged by hand. A crossing run keeps 0010 D120's line instead, never both. An `en` range always differs from the base there, and the measured merge conflicts as soon as upstream adds a challenge; that cost exists since 0010 for every range whose challenges or primary locale differ. The merge itself does not change, and `ANCHOR_PATHS` (UP-A12) does not gain the file. |
| D14 | R25; new: wording | **UP-E04 covers a missing `upstream`.** Without `--from`, an absent `range.json` or one with no own `upstream` key is UP-E04, with one text for both. An `upstream` that is present and wrong stays UP-E06. |
| D15 | Q17; new: name and flags | **The skeleton command is `pnpm create:translation --name <slug> --locale <code>`**, beside `create:challenge --name`. Both flags are required; `--locale` has no default, so a third locale changes nothing. It makes a skeleton and does not translate. |
| D16 | new | **The skeleton is the primary-locale brief plus one TODO paragraph.** The brief's bytes are copied; the TODO paragraph, in the target locale's language, goes between the frontmatter and the body. The heading order and facts wxl-create Step 4 asks of a translation are thus right from the start. The brief must pass `challenge:validate`'s own check first, so the skeleton does too. Links and images are copied as written, and only `index.md` is copied: a relative one without a counterpart fails the build, an absolute one keeps opening the primary locale's page. |
| D17 | new | **An existing translation is never touched.** If anything exists at `platform/<L>/challenge/<slug>` the command refuses with status 1. Where it cannot tell whether anything does, it refuses too, with a text that says so (reason 8, revision 4.10). There is no overwrite flag. The last folder is created exclusively and the file is opened for creation only; finding either already there is reason 8. A run killed while writing can leave a partial skeleton, which the next run reports as existing: accepted. |
| D18 | new | **Exit statuses:** 0 created and `_redirects` regenerated; 1 refused, nothing written (but where `index.md` appears in the folder this run has just made, D17, that folder stays); 2 created, `_redirects` not regenerated; 3 writing the skeleton failed and something may be left at the path the message names. 0, 1 and 2 mean what they mean for `create:challenge`. 3 is this command's own; `create:challenge`'s 3 (keygen failed) is unchanged, and nothing here decides T-0040. |
| D19 | Q17; new: placement and words | **wxl-create Step 8.** After Step 7's gate is clean, the skill asks which translations to make; the default is none. For each locale the user names it runs `create:translation`, translates the skeleton, removes the TODO paragraph and runs `pnpm challenge:validate <slug>`. Row K4 has every branch. |
| D20 | R36, T-0041; new: the choice | **wxl-create's menus answer with words everywhere.** No menu in the four files is numbered; confirmations answer `confirm` or `change`. Step 7 says "exit status N", the words Step 2 already uses in both languages. The ticket that does this takes T-0041 whole. |
| D21 | R36, T-0040 | **T-0040 stays `pending`.** `create:translation` has its own single write and shares only the redirects generator with `create:challenge`; `create-challenge.ts` is not edited, so its half-written-scaffold case is neither touched nor made more common. |
| D22 | new | **wxl-fork-init (two files) learns the flag**, and its sentence that `range.json` is never rewritten becomes true again by naming `upstream`; the test that pins the sentence changes with it. Its menu on the kind of fork takes `A` or `B` instead of digits, and it keeps an agent from changing the primary locale past the pre-commit hook (K5; both from the user's answers, revision 4.9). |
| D23 | G14 | **No ticket edits a page under `platform/`**, and upstream's `_redirects` keeps its bytes, so 0010 U130's assertion and D130's approval are not triggered. |
| D24 | new | **`_redirects` is never written through a link.** `writeRedirects` and `redirectsFor` refuse, by `lstat`, when `platform/public` exists and is not a directory or `platform/public/_redirects` exists and is not a regular file. The layout check does not look inside `platform/public/`, and `writeRedirects` follows links today. This also covers `redirects:generate`, `create:challenge`, and the `pnpm build` and `pnpm dev` that run it: a range with such a link, which built before, now stops with a message. The pre-commit hook writes the file with `cp` and does **not** refuse a link; hook work is outside this epic, so that is a recorded residual and a candidate ticket. Nor does it cover a link put in place between the check and the write, or a hard link, which `lstat` shows as a regular file. |
| D25 | new | **`--site-name` refuses the old layout by name.** When `platform/index.md` exists, A7 reports it, whatever else is there. Without this, D9 would let a range on the old layout that has a `zh-TW` home page be renamed by half: today's test refuses it because the `en` page is missing, a check D9 removes. |

### D10: the options

**Settled: option A, 2026-12-26.** This section and "If D10 changes" are kept as the record of the
choice; nothing here is open.

Measured on 2026-12-26 at `6951273` with throwaway copies outside the repository (Node 24.22.3,
macOS; nothing committed):

| Question | Result |
|---|---|
| Can the range's own generator run in a fresh range, before `pnpm install`? | No: `ERR_MODULE_NOT_FOUND`, `yaml`, from `scripts/challenge-numbers.ts` |
| Can create-wxl carry the generator? | Yes. The generator and what it imports are 7 modules, importing only `node:*` and `yaml` (already create-wxl's dependency). Type-stripped as `prepareDist` strips the engine: 60,935 bytes, 20,696 gzipped; one run takes about 10 ms |
| Is its output right? | For `en` and for `zh-TW` it is byte-identical to the real generator's; for `zh-TW` also to the committed file |
| Can the fork:init engine do it under its import limit? | Not by a static import. Its caller can pass the function in; the command line runs in a checkout with `node_modules` |
| Does create-wxl's first commit run the hook? | No: `git init --template=`, `core.hooksPath=` and `--no-verify`, and `node_modules` is absent. The created range had no `.git/hooks` |
| Does a commit in a forked range fix the file? | Yes, when hooks are installed: a commit staging only `range.json` with `en` also committed the regenerated file, identical to the generator's |
| What does a stale file break? | `redirects-generated.test.ts`, which every range's CI runs, fails on the first push. `pnpm build` regenerates the file, so a Cloudflare Pages build is right either way |

| Option | What it is | Cost |
|---|---|---|
| **A (recommended; chosen)** | The tool regenerates the file in the same run, with the same generator (D11, D12) | The npm package gains 7 generated files that the package source record and the publish check must cover; about 21 KB more to download |
| B | `prepareDist` runs the generator once per non-default locale and ships the results; create-wxl copies one in. fork:init as in A | Smaller (about 3 KB per locale) and no generator runs on the teacher's machine, but the file is right only for the package's own commit: with `CREATE_WXL_COMMIT`, which stage 8 relies on, it can be wrong |
| C | The tools only say it: create-wxl prints a next step (`pnpm install`, `pnpm redirects:generate`, commit), fork:init prints a warning | Almost no code, but the range's first commit is stale and its first CI run is red unless the teacher follows the line, and it needs `pnpm install`, which GitHub Pages teachers can otherwise skip (N7). It also departs from R32's approved direction ("the same run") |

**If D10 changes** (settled as A; this applies only if the user reopens it), these are replaced, and
nothing else:

| Place | Under B | Under C |
|---|---|---|
| D11, D12 | create-wxl's half: it copies a shipped text, and `redirectsFor` runs in `prepareDist` | both go |
| D8, the reason "although the package now also carries…"; "Type × boundary", package state | go | go |
| L1, L10–L12; AC-9; F15, F16; seams 0004-S1 (`redirectsFor?`) and 0010-S24 | stay | go; the write failure in F15 stays for `range.json` |
| L2–L9; AC-5, AC-6; seam 0005-S1 (`loadRedirects`, `packageDir`); CW-E16; "`source.json`" | rewritten for the shipped texts | go |
| D24, L13, AC-18 | stay | stay without `redirectsFor` and fork:init |
| "Order of the checks", F12, F13, H4, C3, C4, C9, K5: only the clauses that name A11 or `_redirects` | stay | those clauses go; the rows stay |
| Overridden contracts: the rows, or the clauses of a row, marked (D10) | "Package and publishing" and step 9 rewritten; the others stay | go |
| "Checked and not changed": "and A11"; the paragraph under the trust-boundary table: "and fork:init" | stay | go |
| TB1, TB2 | no generator runs on the teacher's machine | no package code is added |
| V1, V3: the clauses marked (D10) | stay | V1 checks the printed next step, V3 the warning |
| `spec.en.md`: in Solution, "and the range's first commit…" and "and regenerates the short links"; story 4; "Short links that match", except its sentences on links (D24) and on the upgrade (D13); TB1, TB2; the generator bullet of Testing Decisions; the first Further Note | the create-wxl half | all of these |
| "Constraints on the ticket breakdown", first point, and the ticket that carries `redirectsFor` | loses the package half | keeps D24 only |

## Seams

| Seam | Interface | Status |
|---|---|---|
| 0005-S1 | create-wxl's `run(argv, io, deps)`; `deps` gains `packageDir`, under which step 2 checks the hashes, and `loadRedirects()`, which imports `scripts/generate-redirects.mjs` from the same `dist/redirects/` and resolves to `{ redirectsFor }`; checkpoint `step-9-redirects` stands before the write | existing, extended |
| 0005-S2 | `prepareDist`, `checkPublish` | existing |
| 0005-S3 | tests that read the tracked documents and skills | existing |
| 0006-S1 | `run` with argv `upgrade …` | existing |
| 0004-S1 | `parseForkInitArgs(argv)`, `runForkInit(args, { projectRoot, redirectsFor? })` | existing, one new option |
| 0010-S24 | the redirects generator; exports `redirectsFor(root, primary)` | existing, one new export |
| 0011-S1 | `scripts/create-translation.ts`'s `run(argv, { root, stdout?, stderr?, mkdir?, writeFile? })` returning the exit status, shaped like 0007-S4; `mkdir` and `writeFile` serve the skeleton only; `SKELETON_NOTE`, total over the locale list | **new** |
| 0011-S2 | stage 8: terminal runs of a locally packed create-wxl and of throwaway clones; a browser on a locally built clone; one agent transcript (V6) | as 0005-S4, extended |

The new seam 0011-S1 copies an approved shape (0007-S4).

## Fixed lists

### Vocabulary

| Term | Meaning here |
|---|---|
| locale list | `en`, `zh-TW`, in that order (`.vitepress/locales.ts`) |
| primary locale, `P` | the locale `range.json`'s `primaryLocale` names, else `zh-TW` |
| default | `zh-TW`, `DEFAULT_PRIMARY_LOCALE` |
| setup record | the range's `range.json` (GLOSSARY 設定紀錄) |
| package source record | `dist/source.json` in the create-wxl package (0005) |
| brief | `platform/<L>/challenge/<slug>/index.md` (GLOSSARY 說明頁) |
| declaration | `platform/challenge/<slug>/challenge.yaml` |
| translation skeleton | the brief `create:translation` writes: the primary-locale brief with the TODO paragraph (new GLOSSARY entry 翻譯骨架); not `create:challenge`'s scaffold, which wxl-create's zh-TW files call 骨架 |
| generator | `scripts/generate-redirects.ts` |
| listed | on the locale list, matched exactly |

### Command examples

```
npm create wxl my-range -- --author "Ada" --repo ada/my-range --host github-pages --primary-locale en
pnpm fork:init --author "Ada" --repo ada/my-range --host github-pages --primary-locale en
pnpm create:translation --name door-is-open --locale en
pnpm range:upgrade --from 4.0.0
```

### Schema: `range.json`

create-wxl (P4; two-space indent, keys in this order, one trailing LF):

```json
{
  "upstream": {
    "repository": "BrowserLaboratory/wxl-platform",
    "version": "4.1.0",
    "commit": "0123456789abcdef0123456789abcdef01234567"
  },
  "primaryLocale": "en"
}
```

fork:init, no file before (same formatting):

```json
{
  "primaryLocale": "en"
}
```

fork:init's edit of an existing file (A10):

Member names and values are compared after JSON decoding, at the top level only. The first row that
applies is used:

| # | Before | After `--primary-locale en` |
|---|---|---|
| 1 | the last member named `primaryLocale` (the one JSON parsers use) has the value `"en"`, however either is escaped | nothing changes; the file is not listed as changed |
| 2 | a member named `primaryLocale` with any other value, an object or array included | the last such member's value, from its first byte to its last, becomes `"en"` |
| 3 | no such member; the last top-level key is first on its own line | after the last member's value: `,`, the line break and indentation that stand before that key, `"primaryLocale": "en"` |
| 4 | no such member; the last top-level key shares its line | after the last member's value: `, "primaryLocale": "en"` |
| 5 | an object with no member | the bytes from `{` to `}`, both included, become `{`, a line break, two spaces, `"primaryLocale": "en"`, a line break, `}`; the line break is CRLF when the file's first one is, else LF. What stands outside the braces stays |

Examples, `⏎` for LF: `{ "primaryLocale" : 5 }⏎` → `{ "primaryLocale" : "en" }⏎`; `{⏎⇥"a": 1⏎}⏎`
(`⇥` a tab) → `{⏎⇥"a": 1,⏎⇥"primaryLocale": "en"⏎}⏎`; `{"a":1}` → `{"a":1, "primaryLocale": "en"}`;
`{}⏎` → `{⏎  "primaryLocale": "en"⏎}⏎`.

A10's tree errors, checked in this order. Each message is `A10: range.json <text>`:

| Case | Text |
|---|---|
| not a regular file by `lstat` (a directory, a symbolic link) | `is not a regular file` |
| not JSON; a BOM and an empty file included | `does not parse as JSON` |
| not an object | `must be a JSON object` |
| `primaryLocale` not a listed string; only when `--site-name` is given without `--primary-locale` | `"primaryLocale" must be one of: en, zh-TW` |

If the edited text did not parse to the intended object (`isDeepStrictEqual`), the run stops with
`A10: range.json could not be edited; set "primaryLocale" by hand` and nothing written. The one
input known to reach it is an object nested so deep that the comparison runs out of stack, which counts as not equal (revision 4.9);
otherwise it guards against a defect in the edit, and stage 6 checks that by reading.

A read that fails for another reason is not caught, as for every other anchor file but the home pages (0004 T2; D9).

**Order of the checks** in one anchor-mode run, all before the first write: the existing ones (A1,
A9, the template, A2–A5, A6), then A10 when `--primary-locale` or `--site-name` is given, A7, A8,
and A11 (`_redirects`; D10) last. The first failure is the one reported. `range.json` and then
`_redirects` (D10) are written after every other file, the deploy workflow included. `--dry-run` runs the
same checks and reports the same errors.

### Canonical strings

create-wxl. `<cur>` is the current answer, `<v>` the escaped value (`jsonValue`):

| Id | en | zh-TW |
|---|---|---|
| S7 | `Primary locale, the language at the site's root address: 1) en  2) zh-TW (Enter for <cur>):` | `主語系（網站根網址的語言）：1) en  2) zh-TW（直接按 Enter 用 <cur>）：` |
| S7-INVALID | `<v> is not on the locale list; answer 1, 2, en or zh-TW.` | `<v> 不在語系清單上，請回答 1、2、en 或 zh-TW。` |
| S6-PRIMARY-LOCALE | `  primary locale: <v>` | `  主語系：<v>` |
| CW-E16 (D10) | `CW-E16: the short links could not be generated for the primary locale <v>: <jsonValue(message)>.` | `CW-E16：無法替主語系 <v> 產生短連結：<jsonValue(message)>。` |
| R4, new line | `R4: once every other conflict is resolved, run pnpm redirects:generate to settle platform/public/_redirects; it is a generated file, so do not merge it by hand` | `R4: 其他衝突都處理完之後，執行 pnpm redirects:generate 來處理 platform/public/_redirects；它是自動產生的檔案，請不要手動合併` |
| UP-E04 | `UP-E04: this range does not record which upstream version it came from (range.json is missing or has no "upstream"), and no --from was given; pass --from <version> or --from <commit>.` | `UP-E04：這個靶場沒有記下它從哪一版上游建立（沒有 range.json，或裡面沒有 "upstream"），也沒有帶 --from；請帶上 --from <version> 或 --from <commit>。` |

The numbers and codes in S7 and S7-INVALID come from the locale list.

fork:init: `--primary-locale must be one of: en, zh-TW, got: <JSON.stringify(value)>`; the warning when it
created the file, `range.json is new: commit it, or the pre-commit hook and the published site keep the
primary locale zh-TW.`; and D25's tree error,
`A7: platform/index.md is outside the locale folders; move the range to the locale folders first (README.en.md, "Moving to the locale folders")`.
A home page that is there and cannot be read (D9, revision 4.9): `A7: <path> could not be read (<code>)`; `<path>` is
`platform/<L>/index.md`, `<code>` the error's code, or `unknown`. Like every text of fork:init it is in English only.

D24, from the generator: `redirects: platform/public is not a directory`,
`redirects: platform/public/_redirects is not a regular file`.

`SKELETON_NOTE`, the TODO paragraph by target locale:

| Target | Text |
|---|---|
| `en` | `> TODO: This page is not translated yet; the text below is the primary locale's. Translate the title, the description and the body, then delete this paragraph.` |
| `zh-TW` | `> TODO：這一頁還沒有翻譯，下面是主語系的原文。翻好標題、摘要與內文之後，刪掉這一段。` |

create:translation's output (`<path>` is `platform/<L>/challenge/<slug>/index.md`):

| Status | Stream | Text |
|---|---|---|
| 0 | stdout | `✓ Translation skeleton created:`, `  <path>`, `Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/<L>/ fails the build, and an absolute one still opens the primary locale's page.`, `✓ Regenerated platform/public/_redirects.`, one line each |
| 1 | stderr | `Error: <reason>`; for an argument error, which is reasons 1 to 3 only, also the usage line; for a `range.json` or layout fault the PL line alone, as `create:challenge` prints it |
| 2 | stdout: the first three lines of status 0. stderr: the text at the right | `Error: platform/public/_redirects was not regenerated:`, the message of whatever stopped it as it is, which can have several lines, `Fix the cause above, then run pnpm redirects:generate before you commit.`; each begins a line |
| 3 | stderr | `Error: <path> could not be written (<code>). If platform/<L>/challenge/<slug>/ exists now, this run made it: delete it, fix the cause and run the command again.` `<code>` is the error's code, or `unknown` |

The paths in these texts are printed with `/` on every system; a message of the file system keeps its own. Usage: `Usage: pnpm create:translation --name <slug> --locale en|zh-TW`.

Status 1's reasons, checked in this order (first wins):

| # | Condition | `<reason>` |
|---|---|---|
| 1 | unknown flag, positional, flag without a value | Node's `parseArgs` message |
| 2 | no `--name`, or an empty one / outside the slug grammar | `Missing required argument: --name <slug>` / `Invalid --name <JSON.stringify(value)>. Must be kebab-case (lowercase alphanumeric and hyphens only).` |
| 3 | no `--locale`, or an empty one / not listed | `Missing required argument: --locale <code>` / `Invalid --locale <JSON.stringify(value)>. Must be one of: en, zh-TW.` |
| 4 | `range.json` or the layout is unusable / `platform/`, or a folder in it that the layout check lists, cannot be read | the PL line / the file system's message |
| 5 | `--locale` is `P` | `<L> is this range's primary locale; its brief is not a translation.` |
| 6 | no declaration file | `Challenge "<slug>" not found: platform/challenge/<slug>/challenge.yaml` |
| 7 | no primary-locale brief file | `Challenge "<slug>" has no primary-locale brief: platform/<P>/challenge/<slug>/index.md` |
| 8 | something exists at the target folder's path, by `lstat`, or appears before the folder or the file is created / that `lstat` fails with a code other than `ENOENT` and `ENOTDIR`, which both mean that nothing is there | `Translation already exists: platform/<L>/challenge/<slug>` / `Could not check for an existing translation (<code>): platform/<L>/challenge/<slug>. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.`, `<code>` as in status 3 |
| 9 | the primary-locale brief is there and cannot be read / it fails `challenge:validate`'s brief check / it passes, but its frontmatter does not end with a line that is exactly `---` | `Challenge "<slug>" has a primary-locale brief that could not be read (<code>): platform/<P>/challenge/<slug>/index.md`, `<code>` as in status 3 / that check's message / `platform/<P>/challenge/<slug>/index.md: the line that ends the frontmatter must be exactly ---` |

A repeated flag keeps `parseArgs`' behaviour, the last value, as in `create:challenge`.

### Skeleton layout (complete example; the source is shortened)

`P = zh-TW`, target `en`; every line but the TODO paragraph and the blank line before it is the
source's, byte for byte:

```md
---
title: 知的必要
layout: challenge
description: 針對 FileHub 的黑箱滲透測試委託。
---

> TODO: This page is not translated yet; the text below is the primary locale's. Translate the title, the description and the body, then delete this paragraph.

# 知的必要
```

Exactly: the source up to and including the LF of the closing fence's line (an LF is added when the
source ends there without one), LF, the paragraph, LF, then the rest of the source, preceded by one
more LF when the rest is not empty and does not begin with an LF, so the first line of the body never
joins the quoted paragraph. The closing fence is the one `challenge:validate` finds.

### Schema: `source.json` (D10)

```json
{
  "repository": "BrowserLaboratory/wxl-platform",
  "version": "4.1.0",
  "commit": "0123456789abcdef0123456789abcdef01234567",
  "engineSha256": "<64 hex>",
  "redirectsFiles": {
    ".vitepress/challenge/shortLink.mjs": "<64 hex>",
    "scripts/generate-redirects.mjs": "<64 hex>"
  }
}
```

Two of the seven entries are shown. A key is the file's path under `dist/redirects/`: its repository
path with `.ts` replaced by `.mjs`. Keys are sorted by UTF-16 code unit.

### Literal patterns

PAT1 (rows K2, V6) defines "a numbered menu" for D20; it must print nothing:

```bash
grep -nE '(^ *|`|  )[0-9]\) ' <file>
```

The skill's own numbered steps (`1. …`) are instructions, not menus, and do not match.

### Type × boundary summary

| Type | Fields | Boundaries covered |
|---|---|---|
| create-wxl flag | value; shape; mode | listed, unlisted, wrong case, padded, missing, repeated, `=` form; with `--no-setup`; with `upgrade`; with `--lang` |
| create-wxl question | answer; pass; origin of the current answer | Enter, number, code, any case, padded, `0`/`3`, `-`, EOF; first and second pass; flag given |
| `range.json`, create | caller | setup, `--no-setup`, archive with its own file, upgrade's pristine ranges, publish check |
| `range.json`, fork:init | file state; key state; formatting | absent, directory, link, BOM, not JSON, not object; key absent, equal, different, wrong type, nested, repeated, escaped; pretty, tabbed, CRLF, one line, empty, non-ASCII, `__proto__` |
| fork:init flag | value; mode | listed, unlisted, repeated, no value; `--rebrand`, `--dry-run`, rerun, write failure |
| home pages (A7) | which exists; which is broken; `P`'s source | each of two locales × flag, record, default, unusable record |
| `_redirects` | chosen locale; tree state; package state | default, other; inconsistent tree, missing home, write failure; altered or missing copy |
| `upstream` | presence | file absent, key absent, `null`, wrong shape, valid × `--from` |
| create:translation | each status-1 reason; source brief's shape; write; regeneration | the nine reasons, an unreadable brief and a target that cannot be looked at included; no body, no final newline, non-ASCII, invalid UTF-8; `mkdir` and write failure; generator refusal |
| skills and documents | file | the four wxl-create files, the two wxl-fork-init files, both READMEs, GLOSSARY, OQ-020, CONTRIBUTE, challenge-pipeline |

## Overridden contracts

| Contract | Was | Now |
|---|---|---|
| 0005 R2, as amended by 0010 | `range.json` holds `upstream` and may hold `primaryLocale`; fork:init never writes the file | `upstream` is optional; create-wxl always writes `primaryLocale`; fork:init writes the file, and only that key, when given `--primary-locale` (D3, D6) |
| 0005's `range.json` schema on the create path; rows C15 and C28, stage 8 "`range.json` as expected"; 0005 R7 and the vocabulary entry "setup" (S1–S5, applied by the engine) | `upstream` only; five questions | `upstream`, then `primaryLocale`, added after P4; P4, and what "pristine range" means, do not change (D3, D5) |
| 0005 "Setup questions": order S1–S5; "every question S1–S5 is asked" in a second pass; the summary; "Interactive with every flag given: no question in the first pass" and its test | five questions | S7 follows S5 in both passes, and the summary gains its line; "every flag" includes `--primary-locale` (D2) |
| 0005 Command grammar: the flags, and the list that conflicts with `--no-setup` | six value flags; five setup flags | `--primary-locale` joins both, and the create-only flags `upgrade` refuses (D1, D3) |
| (D10) 0005 R8 and "Package and publishing": `dist/` and `source.json`; step 2's record check; D1; X7; X8; and where 0009 repeats them (D5, "X1–X8 are unchanged"; the first sentence of "The new X9") | one engine file and its hash | also the generator's stripped modules and their hashes, a refusal for an unexpected import, and the release check of D12; X8's part about the copies runs before X7, the rest of X8 where it was (D11; D10) |
| 0007 C09 (`create:challenge`, `platform/public/_redirects` a directory) | W1 carries the write's own error | W1 carries D24's text, because the directory is refused before the write; status 2 and the scaffold stay. The write's own error is tested with a read-only file instead (D24) |
| 0005 Step order, step 9, and the CW-E09 row (D10) | P1–P4 | after them, on the create path and when the choice is not the default, `_redirects` is generated: CW-E16 when the generator refuses, CW-E09 when the write fails. It is not a pristine rule: a 原廠靶場 stays what P1–P4 make (D12; D10) |
| 0004 T3 and AC-A2 (anchor mode changes only A1–A9 and the workflow) | — | also A10 and A11 (A11: D10), only with `--primary-locale` (D6, D11) |
| 0004 T50 (flags `--rebrand` refuses) | three flags | four (D6) |
| 0004 / 0003 A7: both home pages are required | — | the primary locale's only (D9) |
| 0004 T2's rule that a failed read other than "does not exist" is not caught | every anchor file | a home page gives A7's `could not be read` instead (D9, H5; revision 4.9) |
| 0010 U145, U152 and U-O8 | A7 refuses when a translation's home page is missing | those trees succeed when the missing page is not the primary locale's (H2, H3) |
| 0010 U114 (a legacy tree: `A7: platform/en/index.md is missing`) | the first path of the list | D25's error naming `platform/index.md`, whether or not the translation's home page is there, which that row's test also covers (H6) |
| 0010 N11 | fork:init has no copy of the locale list | it has one (D8) |
| 0010 U143; 0006 J2, J4, U07 and the UP-E04 code row | no `upstream` key → UP-E06 `upstream`; UP-E04 also names that a range made with create-wxl has `range.json` | UP-E04 (D14); its text no longer says that, because a range that has the file but no `upstream` gets it too |
| 0010 D120 and U138 | the R4 line appears only in a crossing run | its line is unchanged; its last sentence, "Runs that are not crossing print exactly what they printed", gives way to the new line when M12 handled `_redirects`. 0006's list of R4's lines, and the count in `upgrade-report.mjs`'s comment, gain one (D13). Known gap, not changed here: D120's line does not say that the file is not merged by hand, so a crossing run whose `_redirects` also conflicts does not say it either; the READMEs do, since T-0085 |
| 0010 B85 (README: "`/<old primary>/…` links reach the root only through the old-address rule (`zh-TW`) or the not-found page's strip (D28)") | the prefix that is stripped is the old primary locale's | the new primary locale's, as 0010 D28, D60 and D154 have it: they are written in terms of the current `P`, and do not change. The row in 0010 is left as it was (C3; revision 4.11) |
| 0010 B84, B85 (its other clauses; see the row above), B86 (README: the UP-E06 sentence, step 7, "no tool does it", the epic 0011 sentence, keep both home pages) | — | replaced by C2, C3, C11 |
| `scripts/fork-init.ts`, comment on `treeError`: only `parseForkInitArgs` throws | — | `runForkInit` also throws when its caller gives a primary locale and no `redirectsFor`: a defect in the caller, never a state of the tree (L12; D10) |
| 0010 D113 (tools that read `range.json` report PL-E01–PL-E06) | — | fork:init, which reads it to edit it, reports A10 in its own anchor style, as the upgrade reports UP-E06; its engine cannot import the PL module (D7, D9) |
| `create-wxl/src/layout-move.mjs`'s first comment: create-wxl "cannot import the site's modules" (0010 D112) | — | the comment gives D8's reason instead (D8; D10) |
| `docs/agents/runtime.md` and AGENTS.md: the two skill trees may differ | — | the wxl-create files stay identical in both trees, as they are today and as 0004 T78 does for wxl-fork-init (K1) |
| `docs/agents/workflow.md` stage 4: behaviour that depends on a host is checked on a real instance | — | not here: the rules' behaviour on Cloudflare Pages is 0010's and does not change; this epic only decides which already verified text is written, and that is compared byte for byte (L1, V1, V3) |
| `docs/agents/workflow.md` stage 8: the surface is the ticket's preview deployment | — | also local clones and packages: the preview shows upstream's own site, which this epic does not change, so the pages V5 needs exist only in a local build |
| 0010 D123 for the generator; `scripts/generate-redirects.ts`'s header and its comment on `generateFor`: "the exported signature carries no seam parameter" | the primary locale is not a parameter of any export; `range.json` is read first | `redirectsFor(root, primary)` takes it, because fork:init calls it before `range.json` is written; create-wxl passes the value it has just recorded, so that one function serves both (D11; D10) |
| the sentence pinned by create-wxl's `upstream-config.test.mjs` in both wxl-fork-init files: 「…是例外：兩種模式都不會改寫它」 | the whole file is never rewritten | its `upstream` is never rewritten (D22) |

Checked and **not** changed: 0006's anchor files and `ANCHOR_PATHS`, so UP-A12 does not name `_redirects` or
`range.json` (D13 covers the first, the upgrade itself writes the second); 0010 D21 (nothing but `range.json` chooses the primary locale at build
time: the new flags write the file, the build reads nothing else); 0004 T54 (nothing written on an
error found before writing: A10 and A11 are computed first); 0004 T6 (a rerun converges); 0005 G1–G4;
0006 U24; 0010 D105; 0007 E1 and Z1 (the `_redirects` sentences) and the generator's header, so
upstream's file keeps its bytes.

## Trust boundaries

| # | Boundary | What this epic changes | What it does not protect |
|---|---|---|---|
| TB1 (D10) | the npm package ↔ the teacher's machine | more package code runs (D11). Its bytes are hashed in the package source record and checked in step 2; the generator is imported only after that, unlike the engine, which the `bin` loads first (0005). The publish check compares both, the copies' bytes and the record's hashes of them, with `HEAD`; the engine keeps 0005's check, its bytes against `engineSha256` (revision 4.2) | someone who can change the package's files after the check, or publish the package can also write the hashes: the record detects corruption, not a malicious publisher (0009) |
| TB2 (D10) | the downloaded archive → the generator | create-wxl now reads the archive's `challenge.yaml` files and page names as data. No code from the archive runs. The generator writes nothing; create-wxl writes one path, inside the temporary directory | with `CREATE_WXL_COMMIT` the archive may not be upstream's (0005 B-rows, testing only); a YAML warning may reach the terminal unescaped, the residual recorded as CT-05 in 0010's retrospective |
| TB3 | whoever edits `range.json` ↔ fork:init | fork:init reads and edits it. It refuses links and non-objects, writes only the key, and prints no value from the file | a person who can commit to the range can set any listed locale |
| TB4 | a primary-locale brief → the translation page | the same author's text is published at a second address | — |
| TB5 | a learner ↔ the range | none: no page, runtime or storage changes. An `en` range is what 0010 already builds | — |

`create:translation` writes the skeleton into one folder, a grammar-checked slug under a listed
locale, after the layout check refused links in the page folders. That check skips folders named `dist`, which the
slug grammar allows: there the target is still refused by its own `lstat`, but a brief can be read through a
linked folder (a residual, as `challenge:validate` has it). A brief's unknown keys and the parser's messages reach the
terminal unescaped, as they do from `challenge:validate` (a residual of the kind of CT-05). It and fork:init also write
`platform/public/_redirects`, which the layout check does not cover; D24 refuses links there. ADR-0005 (intended
vulnerabilities) is not involved.

## Matrix

### Area W — create-wxl's flag, question and record (0005-S1)

| # | Input | Expected | AC |
|---|---|---|---|
| W1 | `--primary-locale en`, `--primary-locale=en`, `--primary-locale zh-TW`; non-interactive with the required flags | accepted; `range.json`'s last key is `primaryLocale` with that value | AC-1 |
| W2 | the value `fr`, `EN`, `zh-tw`, `zh`, `" en"` | CW-E02 naming the value; exit 1; no download, nothing written | AC-1 |
| W3 | no value (last argument; followed by a flag; `=` with nothing after); given twice | CW-E02 naming `--primary-locale`, reasons `missing-value`, `missing-value`, `missing-value`, `repeated` | AC-1 |
| W4 | with `--no-setup`, a listed value; an unlisted value | CW-E02 `conflicts-with-no-setup` naming `--primary-locale`; CW-E02 naming the value. With another setup flag, the older one is named: `primary-locale` is last in the list | AC-1 |
| W5 | before or after `upgrade`, a listed value; an unlisted value | CW-E02 naming `--primary-locale`; CW-E02 naming the value | AC-1 |
| W6 | non-interactive, no `--primary-locale`; `--lang en` and `--lang zh-TW` | `"primaryLocale": "zh-TW"` both times; no CW-E05 | AC-3 |
| W7 | interactive, no setup flag | S1–S5, then S7 showing `zh-TW`, then the summary, whose last line before the question is S6-PRIMARY-LOCALE; in both message languages | AC-2 |
| W8 | the answers: empty, `1`, `2`, `en`, `EN`, `zh-tw`, `" zh-TW "` | `zh-TW`, `en`, `zh-TW`, `en`, `en`, `zh-TW`, `zh-TW` | AC-2 |
| W9 | the answers `0`, `3`, `fr`, `-`, `zh` | S7-INVALID with the value, then S7 again | AC-2 |
| W10 | interactive with `--primary-locale en` | S7 is not asked in the first pass; the summary shows `en` | AC-2 |
| W11 | a second pass (summary `n`; engine rejection) with the current answer `en` | S7 is asked, showing `en`; Enter keeps it | AC-2 |
| W12 | end of input at S7; a signal at S7 | CW-E15 exit 1; exit 130; nothing written | AC-2 |
| W13 | `--no-setup` | `range.json` holds `upstream` and `"primaryLocale": "zh-TW"`; `_redirects` as in the archive | AC-3 |
| W14 | an archive with its own `range.json` (another `primaryLocale`) | replaced; byte-equal to the schema | AC-3 |
| W15 | any create run with `--primary-locale en` | the engine's argv has no `primary-locale` item; CW-E12's and CW-W05's `pnpm fork:init` line has none | AC-3 |
| W16 | an upgrade's base and target pristine ranges | their `range.json` has no `primaryLocale`; the upgraded range keeps its recorded value | AC-3 |
| W17 | create with `--primary-locale en --site-name X` | exit 0; both home pages carry the name (the engine reads the record, H1) | AC-3 |
| W18 | interactive, the five older setup flags given, `--primary-locale` not; all six given | the first pass asks S7 only; it asks nothing and shows the summary | AC-2 |

### Area L — `_redirects` follows the choice (D10 option A; 0005-S1, 0005-S2, 0004-S1, 0010-S24)

| # | Input | Expected | AC |
|---|---|---|---|
| L1 | `redirectsFor(root, P)` for each listed `P`, on a tree whose `range.json` is absent, or names the other locale | the text `generateRedirects` gives once `range.json` names `P`; nothing is written | AC-5 |
| L2 | create with `en` | before the move into place, the temporary directory's `_redirects` equals L1's text for `en`; the first commit holds it | AC-5 |
| L3 | create with `zh-TW`, chosen or by default | `redirectsFor` is not called; `_redirects` is the archive's bytes | AC-5 |
| L4 | create with `en`; the generator refuses (a duplicate number; no `platform/en/index.md`; an archive in the legacy layout, which only `CREATE_WXL_COMMIT` can name) | CW-E16 with the generator's message; the temporary directory is removed; the target is unchanged; exit 1 | AC-5 |
| L5 | create with `en`; writing the file fails (injected `EACCES`); a signal before the write | CW-E09 naming the path, exit 1; exit 130; cleaned up both times | AC-5 |
| L6 | `prepareDist` | `dist/redirects/` holds exactly the generator and the modules it reaches through relative imports, at their repository paths, type-stripped, `.ts` specifiers rewritten to `.mjs`; `source.json` gains `redirectsFiles`, mapping each path to its SHA-256; `npm pack --dry-run` lists each of them; the set is what remains after type stripping, so a type-only import adds nothing; importing the result and calling `redirectsFor` for each listed locale equals L1 | AC-6 |
| L7 | `prepareDist` when a reached module imports anything but `node:*`, `yaml` or a relative `.ts` file; or a relative `.ts` file that does not exist or lies outside the repository; or uses a dynamic `import()`, whatever it names (revision 4.2); or a relative `.ts` file that is a link or is reached through one, inside the repository too, because its copy would not stand where the specifier points (revision 4.3) | throws `PublishError` with the new check id `X10`; no `dist/` is left | AC-6 |
| L8 | step 2, in every mode, `--no-setup` and `upgrade` included: a `redirectsFiles` entry whose file is altered or missing; `redirectsFiles` absent, empty, not an object, or without `scripts/generate-redirects.mjs`; the import itself failing after the check | CW-E13, exit 1, nothing written; the generator is not imported. The failing import: CW-E16, as L4 (asserted in T-0087, which adds `loadRedirects()` and its caller) | AC-6 |
| L9 | `checkPublish` | X8 fails when a copy differs from its hash, or when the set or a copy's content differs from what `prepareDist` writes at `HEAD` (content: revision 4.2); X7, using the copies in `dist/redirects/`, fails when the release archive's committed `_redirects` differs from `redirectsFor` for the default, or `redirectsFor` throws for another listed locale. X8's part about the copies runs before X7 uses them, so a missing copy is X8. That every upstream page exists in every listed locale is already required by `locale-completeness.test.ts` (0010-S23) in upstream's CI | AC-6 |
| L10 | fork:init `--primary-locale en`, then `zh-TW`; on a tree where one challenge has no brief in the new primary locale; where an untracked challenge has a number | A11: `_redirects` equals L1's text for the new value; written, and listed as changed, only when its bytes change; the file and `platform/public/` are created when missing. The second tree succeeds too, its rules falling back as 0010 D58 says. The third includes the untracked challenge, as `pnpm redirects:generate` does, and so would an untracked page folder. (Context, not a check: the hook writes the committed form at the commit.) | AC-9 |
| L11 | fork:init with the flag; the generator refuses (no home page for the new primary locale; a page outside the locale folders; a duplicate number; an untracked challenge without a number) | tree error `A11: platform/public/_redirects: <the generator's message>`; nothing written, `range.json` included; exit 1 | AC-9 |
| L12 | `runForkInit` with `primaryLocale` and no `redirectsFor`; `runForkInit` without `primaryLocale` | throws an `Error` naming `redirectsFor`, before any write; `redirectsFor` is never called | AC-9 |
| L13 | `platform/public/_redirects` a link or a directory; `platform/public` a link: for `writeRedirects`, `redirectsFor`, `pnpm redirects:generate`, `create:challenge`, `create:translation`, and fork:init with the flag (the second and last: D10) | refused with D24's text; the link's target is unchanged. `redirects:generate`: exit 1; `create:challenge` and `create:translation`: status 2; fork:init: tree error A11, nothing written | AC-18 |

### Area F — fork:init's flag and `range.json` (0004-S1)

| # | Input | Expected | AC |
|---|---|---|---|
| F1 | `--primary-locale en` / `zh-TW` | parsed; `args.primaryLocale` is the value | AC-7 |
| F2 | `fr`, `EN`, `" en"`, empty (`--primary-locale=`) | `ForkInitArgError` with the canonical text | AC-7 |
| F3 | repeated; no value | the existing texts `flag given more than once: --primary-locale`, `--primary-locale needs a value` | AC-7 |
| F4 | with `--rebrand`; with `--rebrand` and `--host` | 0004 T50's error naming `--primary-locale`; naming both, in the order `--host`, `--origin`, `--site-name`, `--primary-locale` | AC-7 |
| F5 | an invalid `--primary-locale` together with an invalid `--site-name` | the `--site-name` error (the new flag is validated last) | AC-7 |
| F6 | with the flag, no `range.json` | created with the three-line form; listed as changed; the warning that it must be committed | AC-8 |
| F7 | with the flag, `range.json` in each row of the schema's edit table: pretty, tab-indented, CRLF, one line, `{}`, `{\r\n}`, a non-ASCII string, a string holding an invalid UTF-8 byte, a nested `primaryLocale` in another member, a repeated key, a key written with `\u` escapes, a `__proto__` key | exactly the table's bytes; parsing the result gives the old object with the key set | AC-8 |
| F8 | with the flag, the key present with `"zh-TW"`, `5`, `null`, `"fr"`, an array, an object over several lines | the value becomes the flag's | AC-8 |
| F9 | with the flag, the key already equal, written plainly or with `\u` escapes | bytes and modification time unchanged; not listed | AC-8 |
| F10 | with the flag, each case of A10's table but the fourth | its tree error; nothing written | AC-8 |
| F11 | without the flag, any `range.json` | bytes and modification time unchanged, in both modes | AC-8 |
| F12 | the flag with `--dry-run` | `range.json` and `_redirects` listed when they would change; nothing written; with an input of F10 or L11, the same tree error as without `--dry-run` | AC-8 |
| F13 | the same command run twice; and after a run stopped by a write failure at `range.json`, or at `_redirects` (0004 T55) | the second run changes nothing; the rerun reaches the end state | AC-8 |
| F14 | the engine's copy (root suite) and create-wxl's copy (create-wxl's suite) of the locale list and the default | each equals `.vitepress/locales.ts`'s `LOCALES` and `DEFAULT_PRIMARY_LOCALE` | AC-4 |
| F15 | the flag with `--host github-pages` on a tree without a workflow; the write of `range.json` fails | the workflow is already written, `_redirects` is not; the message asks to run the same command again | AC-8 |
| F16 | the command line without the flag, and with it | the generator module is loaded only with it (read at stage 6); when it cannot be loaded, `✗ scripts/generate-redirects.ts could not be loaded: <message>`, exit 1, nothing written | AC-9 |

### Area H — A7 requires only the primary locale's home page (0004-S1)

| # | Input (`--site-name X` unless the row says otherwise) | Expected | AC |
|---|---|---|---|
| H1 | both home pages; `P` from the flag, from the record, by default (no `range.json`; one with only `upstream`) | both rewritten | AC-10 |
| H2 | no `platform/zh-TW/index.md`; `P = en`, by record and by flag | exit 0; the `en` page rewritten; neither `message` nor `warnings` names the other page | AC-10 |
| H3 | no `platform/en/index.md`; `P = zh-TW`, by record and by default | exit 0; the `zh-TW` page rewritten | AC-10 |
| H4 | the primary locale's home page missing, for each `P` | `A7: platform/<P>/index.md is missing`; nothing written. With the flag, A7 is reported, not A11 | AC-10 |
| H5 | a translation's home page exists without a usable hero name | A7's existing tree error naming that page; nothing written. Any home page, the primary locale's included, that is there and cannot be read (its folder without permission; a folder at the page's path): `A7: <path> could not be read (<code>)`; nothing written; a dangling link counts as missing (revision 4.9) | AC-10 |
| H6 | `platform/index.md` exists: alone; with `platform/zh-TW/index.md`; with both locale home pages; no `range.json` | D25's error; nothing written | AC-10 |
| H7 | no flag; an unusable `range.json`: each case of A10's table | the A10 tree error; nothing written | AC-10 |
| H8 | no flag, no `--site-name`; the same unusable files | not read; the run succeeds | AC-10 |

### Area U — the upgrade (0006-S1)

| # | Input | Expected | AC |
|---|---|---|---|
| U1 | no `range.json`, no `--from` | the new UP-E04 text, both languages; exit 1; nothing downloaded or written | AC-11 |
| U2 | the whole `range.json` is `{"primaryLocale":"en"}` or `{}`; no `--from` | as U1 | AC-11 |
| U3 | `range.json` has the key `upstream`, whose value is `null`, `5`, `[]`, `{}`, or an object with a wrong field; no `--from` | UP-E06 with 0006 J4's token | AC-11 |
| U4 | `{"primaryLocale":"en"}` with `--from <version>` | on a fixture without conflicts, exit 0; afterwards `range.json` has `upstream` and the unchanged `primaryLocale` | AC-11 |
| U5 | a run that is not crossing; M12 handled `platform/public/_redirects` and merged it cleanly | the new R4 line, once, directly before `R4: build and test` | AC-11 |
| U6 | the same, and the merge conflicts | the same line, and UP-A1 for the path as today | AC-11 |
| U7 | not crossing; the path is unchanged on one side or both (P-2, M5, M6), changed to the same bytes on both (M4), deleted on one side and changed on the other (M7, M8), absent from the base (M9), binary (M11), or left alone by a later pre-check (for example a link, P-3, or an ignored path, P-5) | no such line | AC-11 |
| U8 | a crossing run in which M12 also handled `_redirects` | 0010 D120's line, and not the new one | AC-11 |

### Area T — `create:translation` (0011-S1)

| # | Input | Expected | AC |
|---|---|---|---|
| T1 | each status-1 reason; 4, 5, 7 and 9 with both `P`, the rest with `P = zh-TW`; 2 and 3 also as `--name=` and `--locale=`; 7 also when `index.md` is a directory; 4 also with no `platform/`; 9 with CRLF, a BOM, an empty frontmatter, an extra key, and a closing fence written `----` or with a trailing space | status 1, stderr as the table says, nothing written | AC-13 |
| T2 | inputs that meet two reasons at once: 2 and 3; 5 and 6; 7 and 8 | the earlier reason | AC-13 |
| T3 | reason 8 with a folder holding `index.md`, an empty folder, a file at that path; `mkdir` finding the folder already there (injected) | refused; its content unchanged | AC-13 |
| T4 | `P = zh-TW`, target `en`; `P = en`, target `zh-TW`; also when `platform/<L>/challenge/`, or `platform/<L>/` itself, does not exist yet | status 0; the file is the skeleton layout with that target's paragraph; stdout as the table | AC-12 |
| T5 | source briefs: no `description`; no body; the closing fence ending the file without a newline; text directly after the fence's line; no final newline; non-ASCII text; a `---` line in the body; an invalid UTF-8 byte in the body | the bytes the layout rule gives; the source is unchanged | AC-12 |
| T6 | after T4 | `_redirects` equals the generator's output, and the target locale's numbered rule opens the new page | AC-12 |
| T7 | after T4 | the check `brief (<L>)` in `validateChallenge(root, slug)`'s result has passed | AC-12 |
| T8 | the generator refuses after the write (another challenge without a number); `_redirects` cannot be opened for writing (mode 0444; POSIX, skipped as root); `platform/public/` is missing | status 2, the skeleton stays, `_redirects` unchanged, output as the table | AC-14 |
| T9 | creating the folder fails (injected; `platform/<L>/challenge` being a file; from revision 4.10 also `platform/<L>/challenge/` being a folder that can be entered and not written into); writing the file fails (injected) | status 3, stderr as the table; `_redirects` not regenerated | AC-14 |
| T10 | `SKELETON_NOTE` | its keys equal the locale list | AC-12 |
| T11 | `package.json` | `create:translation` is `node --experimental-strip-types scripts/create-translation.ts` | AC-12 |
| T12 | a range that changed its primary locale from `zh-TW` to `en` while one challenge has only its `zh-TW` brief; `--locale en`, `--locale zh-TW` | reason 5; reason 7 | AC-13 |
| T13 | a brief with a relative link and an image beside it | status 0; the text copied as written, the image not copied | AC-12 |
| T14 | the primary-locale brief exists and cannot be read: the file without read permission, or its folder with permission to list and none to look inside; both `P`; and with something at the target folder's path too | reason 9's first text with the error's code, status 1, no usage line, no file system message, nothing written; with the target taken, reason 8. A folder that cannot be listed stops the layout check first: reason 4 | AC-13 |
| T15 | the target cannot be looked at: `platform/<L>/challenge/` can be listed and not entered, with a translation, a file, a link or nothing at the target; `platform/<L>/` the same, without `challenge/` or any other folder that the layout check lists (with one, such as `guide/`, reason 4 comes first); an `lstat` error that is not a missing permission (injected). A translation's folder, or a link, gets that far only under the slug `dist`, which the layout check skips; under another slug reason 4 comes first | reason 8's second text with the error's code, status 1, nothing written, no folder above the target made; before reason 9 and after reason 7. What can be looked at and not written is T9's | AC-13 |

### Area K — skills (0005-S3 for K1, K5; reading at stage 6 for the rest)

| # | File | Expected | AC |
|---|---|---|---|
| K1 | wxl-create, `.claude` and `.agents`, both languages | each file is byte-identical in the two trees, as today | AC-15 |
| K2 | the same four files | PAT1 prints nothing; Step 1's blocks ask for the option's name or a custom value; the confirmation answers `confirm` or `change`. `backend` and `difficulty` take only the listed names, without the custom value; any other reply to them, a bare digit included, and any other reply to the confirmation is asked again | AC-15 |
| K3 | the same, Step 7 | exit statuses are written "exit status N" in both languages, as Step 2 does; the branch itself stays wxl-verify's | AC-15 |
| K4 | the same, new Step 8, in the diagram, the completion summary and the closing Verification list too | asked only after Step 7's gate ended clean, for which the user's word is enough when the gate ran in another session; otherwise skipped, and the skill says so. `P` is the locale in the brief path Step 2 printed. The question lists the locale list without `P` and without locales that already have a translation of this challenge, skips itself when none is left, and answers with locale codes or `none`; an empty reply means `none`; a reply that names anything not offered, or `none` together with a code, is asked again. When a pipeline spec already states the translations, they are used and nothing is asked, but one that has a ticket of its own is left to that ticket. Per locale: status 0, go on; 1, show the error and take the next locale; 2, show the message, go on, and tell the user to run `pnpm redirects:generate` successfully before the commit; 3, show the message, list what the folder holds when it exists, ask `keep` (the default) or `delete`, and take the next locale; when that cannot be listed, keep it and ask nothing. The translation follows Step 4 item 6 and is read against Step 4's third Verification point (no sentence names tools, difficulty or category); every relative link or image has a counterpart in the target locale. It ends when `pnpm challenge:validate <slug>` exits 0 and no TODO paragraph is left; a failure in this translation is fixed and validated again, three fixes at most; one anywhere else is shown to the user and leaves the locale unfinished. A translation unfinished only for that reason is kept without asking about deletion, and is finished once a later validation passes. For a translation skeleton left unfinished, the step says that learners would see it and that it is finished or deleted before the commit, and asks `keep` (the default) or `delete`. The L1–L3 gate is not repeated: a translation changes neither the application nor the declaration | AC-15 |
| K5 | wxl-fork-init, both trees | `--primary-locale` in the parameters, passed only when the user chose a locale, the `--rebrand` refusal and Step 3; the `range.json` sentence reads 「根目錄的 `range.json`（設定紀錄）的 `upstream` 是例外：兩種模式都不會改寫它」 and the pinned test says the same; the two files stay byte-identical. From revision 4.9: the menu on the kind of fork is answered `A` or `B`, any other reply is asked again, and PAT1 prints nothing; before it passes `--primary-locale` to a range that has challenges, the skill has the user read the README's "Changing the primary locale later" and starts the missing briefs with `create:translation` while the old primary locale is still recorded; "Anti-patterns" forbids passing the pre-commit hook by with `--no-verify`. From revision 4.11: when briefs are missing, the skill lists every one of them and asks a question of its own, answered `yes` or `none`, after the user has answered the primary-locale question; only a `yes` given to that list is consent, no earlier answer counts, and nothing is written before it. A reply that names another locale answers the primary-locale question again. In the same way, each with its list first and no earlier answer counting: after a change of mind the briefs of this run are deleted only on `delete` (`keep` or `delete`), and `fork:init` runs without `--dry-run` only on `run` (`run` or `stop`) given to that dry run's output, wherever the skill runs it, but for the rerun with unchanged flags after a failed write. A reply with a condition is not one of those words; while `range.json` names their locale, briefs are not deleted: the old primary locale is recorded again first, and when it is not, the question is not asked | AC-15 |
| K6 | all six files | `python3 scripts/verify-project.py` passes | AC-15 |

### Area C — documents and glossary (0005-S3 for C1's strings; reading at stage 6 for the rest)

| # | Document | Expected | AC |
|---|---|---|---|
| C1 | `README.md`, `README.en.md`, the `npm create wxl` section | the question list ends with the primary locale (主語系); an example or sentence has `--primary-locale`, its values and its default; `range.json` is said to record it | AC-16 |
| C2 | both, "The setup record and the primary locale" | names the two flags in place of the "until epic 0011" sentence; `--site-name` needs only the primary locale's home page and renames the ones that exist, here and wherever a README says "both home pages"; the `upstream` sentence stays and names UP-E04; a `platform/public/_redirects` that is a link stops `pnpm redirects:generate` and `pnpm build` | AC-16 |
| C3 | both, "Changing the primary locale later" | rerunning `fork:init` with its original arguments and `--primary-locale` does the first step, after a `--dry-run` that shows what else those arguments change; the costs stay, but for the one on links with a prefix (revision 4.11): `/<old primary>/…` opens the old primary locale's page, now a translation, and `/<new primary>/…` is stripped to the root, by the old-address rules when the new primary locale is `zh-TW` and the host is Cloudflare Pages, else by the not-found page; briefs that are missing can be started with `create:translation` only from the current primary locale, so before the change | AC-16 |
| C4 | both, the fork section and the command table | `--primary-locale` and that `--rebrand` refuses it; a `create:translation` row, which uses the word 翻譯骨架 in `README.md`; the Node.js line lists it | AC-16 |
| C5 | both, the upgrade section | a conflict in `platform/public/_redirects` is settled by `pnpm redirects:generate`, not by hand, and the report says so in R4 when both sides changed the file; the note about a range without `range.json` also covers one without `upstream` | AC-16 |
| C6 | `GLOSSARY.md` | 設定紀錄: who writes what (create-wxl both parts, the upgrade, fork:init only the primary locale); 上游: a fork may have a record without `upstream`; new entry 翻譯骨架, without `_新造詞_` because C4 puts the word in the corpus, and with an `_Avoid_` line for the new challenge's 骨架; every sentence create-wxl's tests pin stays | AC-16 |
| C7 | `.proj.specs/OPEN-QUESTIONS.md`, OQ-020 | an update: fork:init and create-wxl write `primaryLocale`; 0005 R2 is amended here; every other setting stays open | AC-16 |
| C8 | `CONTRIBUTE.md` "Adding a new challenge"; `docs/agents/challenge-pipeline.md` stage 4 | name the command | AC-16 |
| C9 | `scripts/fork-init.ts`'s header | the usage and the anchor list name the flag, A10 and A11 (D10); the sentences on `--site-name` (both home pages), on what `--rebrand` refuses and on A1–A9 being all that changes, there and at the start of the anchor-mode branch, say what D6, D7 and D9 do; the sentence `upstream-config.test.mjs` pins stays | AC-16 |
| C10 | every changed Traditional Chinese document | `python3 scripts/prose-audit/run.py` reports no blocking finding | AC-16 |
| C11 | both READMEs, "Moving to the locale folders" | the UP-E06 sentence says UP-E04 and drops "until epic 0011"; step 7 names `fork:init --primary-locale en` as another way | AC-16 |
| C12 | both READMEs, where C1, C2, C5 and C11 describe create-wxl's question, flag, messages or report | say that they need the create-wxl release after 4.0.0, because `npm create wxl`, `pnpm range:upgrade` and `npx create-wxl@latest` run the published version; a sentence about one command gives the reason for that command alone | AC-16 |

## Stage 8 plan (0011-S2)

create-wxl is packed locally (`npm pack`) from the ticket's pushed HEAD and run with
`CREATE_WXL_COMMIT=<HEAD>` (R40); interactive runs go through a pseudo-terminal. No GitHub
repository, tag or fixture branch is made.

| # | Run | Expected | AC |
|---|---|---|---|
| V1 | the tarball, interactive, S7 answered `1` | S7 directly after S5, and S6-PRIMARY-LOCALE, as in "Canonical strings"; `range.json` as the schema with `en`; after `pnpm install`, `pnpm redirects:generate` leaves `git status` clean (D10); `pnpm build` passes and, under `pnpm docs:preview`, agent-browser reads `en-US` as the root page's `document.documentElement.lang`; `pnpm test --run` passes | AC-17 |
| V2 | the tarball, non-interactive, no `--primary-locale`; and `--no-setup` | both record `zh-TW`; both `_redirects` equal the archive's | AC-17 |
| V3 | two throwaway clones, each after `pnpm install`, with `.git/hooks/pre-commit` present. First: delete `platform/en/`, regenerate `_redirects`, `git add -A`, commit, then `pnpm fork:init --author Ada --repo ada/r --site-name S8`. Second: `pnpm fork:init --author Ada --repo ada/r --primary-locale en`, `git add -A`, commit | first: exit 0, the `zh-TW` page rewritten. Second: exit 0, `range.json` created; `_redirects` equals what `pnpm redirects:generate` writes, and the commit's `_redirects` equals it (both clauses D10) | AC-17 |
| V4 | in V3's second clone, `git status --porcelain` being empty: `npx --yes --package <tarball> create-wxl upgrade --lang en`, then `--lang zh-TW` (npm 11 cannot run `npx --yes <tarball> …`: `docs/agents/platform-notes.md`) | UP-E04's text in that language; exit 1 | AC-17 |
| V5 | in a throwaway clone: delete `platform/en/challenge/door-is-open/`, regenerate `_redirects`, commit; `pnpm create:translation --name door-is-open --locale en`; `pnpm build`; `pnpm docs:preview`; agent-browser on `/en/challenge/door-is-open/` with the page's Browser panel open, and on `/en/challenges` | the brief's first block is the TODO paragraph; the Browser panel shows the FileHub application's own page and the Network panel lists its request for `/` with status 200; the list entry for number 1 has no locale mark (語系標記, 0008 S4). Running the command again: status 1. After adding the relative link `./missing.md` to the skeleton, `pnpm docs:build` fails and names it | AC-17 |
| V6 | in a throwaway clone without `platform/en/challenge/door-is-open/` (deleted and committed), Claude Code follows `.claude/skills/wxl-create/SKILL.md`: Step 1 up to the confirmation for a new challenge; then, separately, Step 8 for `door-is-open`, told that its gate is clean and `P` is `zh-TW`, with the answer `none` | PAT1 on the saved transcript of the agent's messages prints nothing; Step 8's question offers `en` and `none` only, and the step ends; `git status` is clean | AC-17 |

V1 and V5 build a site, so they need the Rust toolchain. V5 follows AGENTS.md's hard rule 4: the
page's Browser panel, not only its Code panel.

## Constraints on the ticket breakdown

- Pure parts that nothing calls yet go first: `redirectsFor`, and the locale copies.
- `create-wxl/src/messages.mjs` is edited by areas W, L and U; `scripts/fork-init.ts` by F, H and L.
- The READMEs are edited by C1–C5, C11 and C12, and `GLOSSARY.md` by C6, inside the tickets, as 0010 did. Each ticket carries the document rows of the behaviour it ships,
  so `main` never describes something it does not do.
- The skills land after the commands they name. The ticket that carries K2 and K3 takes T-0041 whole:
  after its merge it sets T-0041 to `done` and says so in both files.

## Acceptance criteria index

| AC | Rows |
|---|---|
| AC-1 | W1–W5 |
| AC-2 | W7–W12, W18 |
| AC-3 | W6, W13–W17 |
| AC-4 | F14 |
| AC-5 | L1–L5 |
| AC-6 | L6–L9 |
| AC-7 | F1–F5 |
| AC-8 | F6–F13, F15 |
| AC-9 | L10–L12, F16 |
| AC-10 | H1–H8 |
| AC-11 | U1–U8 |
| AC-12 | T4–T7, T10, T11, T13 |
| AC-13 | T1–T3, T12, T14, T15 |
| AC-14 | T8, T9 |
| AC-15 | K1–K6 |
| AC-16 | C1–C12 |
| AC-17 | V1–V6 |
| AC-18 | L13 |
