# Spec 0011: Choosing the primary locale, and starting a translation

Status: revision 4.11 (2026-12-27). Revision 4 records the user's choice for D10 and changes no rule.
Revision 4.1 holds three errata in `traceability.md` (L8, L9, 0007 C09), and revision 4.2 three more
(L7, L9, TB1) from the user's answers of 2026-12-27; revision 4.3 adds one case to L7;
revision 4.4 corrects wording there (D13, U2, U3, U7, C12, V4 and two overridden contracts) and changes no
rule. Revision 4.5 records the user's answers of 2026-12-27 to T-0086's questions: a refusal for a brief
that cannot be read (AC-13, T14), and two cases left out of scope. Revision 4.6 corrects
wording and no rule. Revision 4.7 records the user's answers to T-0089's questions 1, 6 and 7 in
`traceability.md` (K4): a translation with a ticket of its own is left to that ticket; a validation failure
elsewhere is reported, not fixed; a translation skeleton left unfinished is named, with `keep` or `delete` asked. Revision 4.8
writes seven behaviours of T-0089 that the user confirmed into K2 and K4 there. Revision 4.9 records the user's
answers to T-0088's questions 1, 3, 4 and 5 there (D9, D22, H5, K5, two texts of fork:init) and in two paragraphs here. Revision 4.10
records the user's choice for T-0090: `create:translation` refuses when it cannot tell whether a translation exists (D17, T9, T15 there; AC-13,
one sentence and one line of Out of Scope here); the user has confirmed the exact condition and that it has a text of its own. Revision 4.11
corrects K5, C3 and one overridden contract (0010 B85) there and the paragraph on skills here (T-0091): wxl-fork-init asks one question each before it writes the missing briefs, deletes
them or runs for real, and the READMEs' sentence on links with a locale prefix says that the new primary locale's is the one stripped. No other text here changes.
Revisions 2 and 3 apply the dispositions of stage 3 rounds 1 and 2
(`review/disposition.md`, `review/disposition-round-2.md`); round 2 found no P0. Derived from
`traceability.md`, which holds the decisions D1–D25, the seams, the vocabulary, the schemas and
canonical strings, the overridden contracts, the matrix rows (areas W, L, F, H, U, T, K, C) and the
stage 8 plan. Stage 1 is recorded in the local research note
`.proj.research/2026-11-02-primary-locale-grill.md` (Q13, Q17, Q18; R3, R4, R23–R25; G1–G15 and
R32–R40 of 2026-12-26).

**D10 is settled: the user chose option A on 2026-12-26.** The run that records the primary locale
regenerates `platform/public/_redirects` with the same generator, in create-wxl and in fork:init.
`traceability.md` (D10 and "D10: the options") keeps the question, the answer, the other options and
the measurements.

## Problem Statement

Since epic 0010 a range has a primary locale: the language at the site's root address and of the
brief every challenge must have. A teacher chooses it only by editing `range.json` by hand. Neither
way of starting a range helps:

- `npm create wxl` asks for the author, repository, host, address and site name, but not the
  language. Every new range starts in Traditional Chinese; a teacher of an English class has to
  learn about `range.json`, edit it, and regenerate the short-link file the range came with.
- `pnpm fork:init` cannot set it either, and refuses `--site-name` once the teacher has deleted the
  home page of a language the range does not use, which the build allows.
- A forked range whose `range.json` holds only the primary locale is told by the upgrade that the
  file is invalid. It is not: it just does not say which upstream version the range came from.

A teacher who wants a challenge in a second language starts from an empty file: nothing creates the
translation's page, and wxl-create never offers to.

## Solution

`npm create wxl` asks one more question, the primary locale, and takes `--primary-locale` when it
runs without questions. The answer is recorded in `range.json`, Traditional Chinese included, and the
range's first commit already has the short links that match it.

`pnpm fork:init --primary-locale <code>` does the same for a forked range: it creates `range.json`,
or sets the one key in it and leaves everything else as it was, and regenerates the short links.
Setting the site name needs only the primary locale's home page.

`pnpm range:upgrade` tells a range without a recorded upstream version what is missing and which flag
supplies it.

`pnpm create:translation --name <slug> --locale <code>` starts a translation: it copies the
primary-locale brief into the other locale's folder with a paragraph saying it is still to be
translated. wxl-create offers it once a new challenge has passed its gate; the default is no. Its
menus take words instead of digits.

## User Stories

1. As a teacher, I want `npm create wxl` to ask for my range's primary locale, so that my students
   land on pages in the language I teach in.
2. As a teacher who scripts the setup, I want `--primary-locale`, so that no question is needed.
3. As a teacher who just presses Enter, I want Traditional Chinese, so that nothing changes for me.
4. As a teacher, I want a new range's first CI run to pass whichever language I chose, so that I do
   not debug a file I never touched.
5. As a teacher with a forked range, I want `pnpm fork:init --primary-locale`, so that I choose the language
   in the command that sets everything else.
6. As a teacher, I want that command to leave the rest of `range.json` as it was, so that upgrades
   still find my upstream version.
7. As a teacher who deleted the pages of a language I do not use, I want `fork:init --site-name` to
   work, so that I can rename my range.
8. As a teacher upgrading a forked range, I want to be told that the upstream version is not recorded and
   that `--from` supplies it, so that I do not hunt for a mistake in a valid file.
9. As a teacher of a range whose short links differ from upstream's, I want the upgrade to say the
   file is regenerated, so that I do not merge a generated file by hand.
10. As a challenge author, I want one command that starts a translation of a challenge, so that the
    sections and facts match the original from the start.
11. As a challenge author, I want that command never to overwrite a translation, so that running it
    twice costs nothing.
12. As a challenge author using wxl-create, I want to be asked about translations after the
    challenge works, with "none" as the default, so that a one-language challenge takes no extra step.
13. As a challenge author using wxl-create, I want every menu to take words, so that a menu answer is
    never confused with an exit status.

## Implementation Decisions

**Recording the choice (D1–D5).** create-wxl takes `--primary-locale` with the shape rules of its
other value flags; the value must be on the locale list, matched exactly, or it is an argument error.
It is a setup flag: `--no-setup` and `upgrade` refuse it. Interactively it is one more question, last
before the summary, answered by number or by code. create-wxl writes the value itself, in every range
it creates:

```json
{
  "upstream": { "repository": "BrowserLaboratory/wxl-platform", "version": "4.1.0",
                "commit": "0123456789abcdef0123456789abcdef01234567" },
  "primaryLocale": "en"
}
```

The setup engine is not given it, and the pristine ranges an upgrade builds do not carry it, so an
upgrade keeps a recorded value exactly as before.

**fork:init (D6–D9).** `--primary-locale` belongs to anchor mode; `--rebrand` refuses it. The edit
of `range.json` preserves bytes: the key's value is replaced, or the key is added after the last
member in the file's own formatting; an absent file is created with only that key. Bytes that are
not valid UTF-8 are kept too. The result is parsed and compared before anything is written. A
`range.json` that is a link, not JSON or not an object stops the run with nothing written. Without
the flag the file is never written.

The site name needs the primary locale's home page: the flag's locale, else the recorded one, else
Traditional Chinese. A translation's home page is renamed when it exists and skipped when it does
not; a home page that is there and cannot be read stops the run. A range still on the old layout is refused by name (D25). The engine keeps its own copy of the
locale list, because it is shipped as one file; a test compares it with the site's, and create-wxl's
suite does the same for create-wxl's copy.

**Short links that match (D10–D13; option A).** The redirects generator stays the only source. It
gains one export that returns the file's text for a given primary locale without writing. create-wxl
carries a type-stripped copy, built and hashed when the package is prepared, as the setup engine is.
It loads the copy only after checking the hashes, and only when the chosen locale is not the
default, and runs it on the temporary directory; for the default, the downloaded file is already
right, and the publish check proves it. fork:init's command line hands the same function to the
engine. If the generator refuses the tree, nothing is written. The generator no longer writes, or
returns text for, a `_redirects` that is a link or sits behind one (D24).

The upgrade merges `_redirects` as before. When both sides hold it changed and the merge has to
combine them (0006's M12), the report tells the teacher to run `pnpm redirects:generate` instead of merging it by hand.

**The upgrade's message (D14).** Without `--from`, a missing `range.json` and one without `upstream`
are the same situation and get one message, UP-E04. An `upstream` that is present and wrong stays
UP-E06.

**Translation skeletons (D15–D18).** `create:translation` copies the primary-locale brief's bytes and
inserts one paragraph between the frontmatter and the body, in the target language, saying that the
page is still to be translated. It then regenerates `_redirects`, because the locale's short link now
has a page to open. It refuses, writing nothing, when the locale is the primary one or is not on the
list, when the challenge or its primary-locale brief does not exist, when anything exists at the
target, and when it cannot tell whether anything does. Its exit statuses are 0 (created), 1 (refused, nothing written), 2 (created, `_redirects` not
regenerated) and 3 (stopped while writing). The primary-locale brief must be readable and pass
`challenge:validate`'s check first. Links are copied as written: the build reports a relative one that has no counterpart,
and an absolute one keeps opening the primary locale's page.

**Skills (D19, D20, D22).** wxl-create gains a Step 8 after the gate: which translations to make, by
default none; each one is created, translated and read under Step 4's existing rules, and validated.
All its menus answer with words. wxl-fork-init learns the flag, takes words
in its menu, and has the missing briefs started before the primary locale changes, never past the pre-commit hook. Writing those briefs, deleting them after a change of mind, and the run that follows the dry run each take a question of their own, which no earlier answer settles. T-0040 stays pending (D21): the new
command does not share `create:challenge`'s writes.

**Documents.** Both READMEs, the glossary (a new entry for the skeleton, and who writes the setup
record), OQ-020, the contributing guide and the challenge pipeline follow, each in the ticket that
ships the behaviour (area C). No page under `platform/` is edited (D23).

## Trust Boundaries and Threat Model

- **The npm package and the teacher's machine (TB1).** More package code runs. Its hashes are in the
  package source record and are checked before the generator is loaded, which detects corruption,
  not a malicious publisher; publishing itself is spec 0009's.
- **The downloaded archive and the generator (TB2).** create-wxl now reads the archive's challenge
  declarations and page names as data. It runs no code from the archive and writes one path inside
  its temporary directory. The commit override can name an archive that is not upstream's; it is for
  testing.
- **Whoever edits `range.json` and fork:init (TB3).** The file is read, links are refused, only one
  key is written, and nothing from the file is printed.
- **A brief and its translation page (TB4).** The same author's text appears at a second address.
- **Learners (TB5).** Nothing changes in the pages, the runtime or what the browser stores.

`create:translation` writes the skeleton only under a listed locale's folder, at a slug that passed
the grammar, after the layout check refused links there (`traceability.md` names what that check skips and
what reaches the terminal unescaped). Both it and fork:init also write
`_redirects`, where D24 refuses links. The pre-commit hook still
writes that file through one: a residual this epic records and does not fix. ADR-0005 is not involved.

## Acceptance Criteria

Each criterion passes when every row it names behaves as `traceability.md` states.

- **AC-1** create-wxl accepts `--primary-locale` with a listed value and refuses every other value,
  shape and combination with CW-E02 (W1–W5).
- **AC-2** Interactively, create-wxl asks the primary locale after the site name with the canonical
  text, accepts exactly the listed answers, and shows the choice in the summary, in both passes and
  both languages (W7–W12, W18).
- **AC-3** Every created range's `range.json` equals the schema with the chosen locale, or `zh-TW`;
  the engine argv and the pristine ranges do not carry it (W6, W13–W17).
- **AC-4** The engine's and create-wxl's copies of the locale list and its default equal the site's
  (F14).
- **AC-5** The first commit of a created range holds the `_redirects` the generator gives for its
  primary locale; a refusal or a failed write leaves the target untouched (L1–L5; D10, option A).
- **AC-6** The package carries exactly the generator's modules with their hashes; an altered or
  missing one stops create-wxl, and the publish check refuses a package or a release that would give
  a wrong file (L6–L9; D10, option A).
- **AC-7** fork:init accepts `--primary-locale` with a listed value and refuses every other value,
  shape and combination with the stated text (F1–F5).
- **AC-8** With the flag, `range.json` changes only as the edit table says, or nothing is written;
  without it, the file is not written; a rerun changes nothing (F6–F13, F15).
- **AC-9** With the flag, fork:init leaves `_redirects` equal to the generator's output for the new
  primary locale, or writes nothing at all (L10–L12, F16; D10, option A).
- **AC-10** `--site-name` needs the primary locale's home page and no other, rewrites every home page
  that exists, and is refused with the stated error in the stated cases (H1–H8).
- **AC-11** Without `--from`, a range with no `upstream` gets UP-E04 and one with a wrong `upstream`
  UP-E06; the report's new redirects line appears in the stated cases and no other (U1–U8).
- **AC-12** `create:translation` writes the skeleton the layout defines, regenerates `_redirects`,
  and the new brief passes `challenge:validate`'s brief check (T4–T7, T10, T11, T13).
- **AC-13** Each refusal gives status 1 and its text, in the stated order, and writes nothing
  (T1–T3, T12, T14, T15).
- **AC-14** A refused regeneration gives status 2 and a failed write status 3, with their texts (T8,
  T9).
- **AC-15** The six skill files hold what area K states, and the two trees' copies are identical
  (K1–K6).
- **AC-16** The documents hold what area C states (C1–C12).
- **AC-17** The stage 8 runs give the stated results on the stated surfaces (V1–V6).
- **AC-18** None of the commands L13 names writes `_redirects` through a link (L13).

## Testing Decisions

Tests observe what a teacher observes: exit status, terminal text, and files byte for byte. They use
the seams that exist: create-wxl's `run` with a scripted terminal and fixture archives,
`prepareDist` and `checkPublish` on a temporary repository, the engine's two functions on a fixture
tree, the generator on a temporary tree, and the document-reading tests. The one new seam, the
skeleton command's `run`, copies `create:challenge`'s: arguments, a root and output sinks in; an exit
status out.

- The generator comparison is made against the real generator, never a stored copy of its output.
- The byte-preserving edit is tested with one fixture per row of the edit table, comparing whole
  files.
- No test writes into the real tree. Tests that hold only upstream follow the existing rule for
  upstream-only tests, because ranges run the root suite.
- Prior art: `setup-questions.test.mjs`, `pristine.test.mjs`, `publish.test.mjs`,
  `upgrade-base.test.mjs`, `upgrade-move-report.test.mjs`, `fork-init.test.ts`,
  `redirects-generated.test.ts`, `create-challenge-run.test.ts`, `upstream-config.test.mjs`.

## Out of Scope

- Japanese (`ja`): its content, strings and option. The lists here come from the locale list, so the
  next epic adds a locale there.
- Protecting a committed skeleton's readers: once it exists, the locale's short link and list open it,
  with its TODO paragraph, instead of falling back to the primary locale's page.
- A tool that changes the primary locale of a range with its content (Q18). `fork:init` can record a
  new value; the costs in the README stay the teacher's.
- Translating text by a command. `create:translation` only starts the file.
- Articles: the command is for challenge briefs.
- Rewriting links in a skeleton, or refusing to publish one that still has its TODO paragraph.
- Folder names that differ only in case from what `create:translation` is given, on a file system that
  ignores case. With `platform/EN/` the skeleton goes into it, and with `platform/challenge/Sample/` it is
  written for `sample`; both end with status 2, whose message names the folder to rename.
- A flat page `platform/<locale>/challenge/<slug>.md`: it is not a brief, so `create:translation` does not
  take it for an existing translation and writes the brief beside it.
- What another program does while `create:translation` runs can still make status 3's text wrong, and a failed write can leave empty
  folders above the target. The user left both as they are (T-0090, questions 3 and 4).
- Making the upgrade regenerate `_redirects` instead of merging it.
- Other settings in the setup record (OQ-020), OQ-018, OQ-033, CT-10, T-0040.
- Publishing a release (R39). A teacher gets the create-wxl half only from the next published
  version; closing the epic does not wait for it.

## Further Notes

- The engine's import limit is about static imports: the package strips one file. The command line's
  dynamic import is never reached inside the package.
- `fork:init --primary-locale` on a range whose challenges lack a brief in the new primary locale
  succeeds; the pre-commit hook then names each missing brief. Starting those briefs with
  `create:translation` works before the change, while the old primary locale is still recorded.
- A forked range that gains a `range.json` stops being taken for upstream by tests that decide that
  without `GITHUB_REPOSITORY` (0005 C62). That is right for it.