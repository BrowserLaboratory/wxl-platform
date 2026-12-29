# Traceability: 0012-links-names-and-consent

`{type × field × boundary} → {expected behaviour → acceptance criterion}`. The spec (`spec.en.md`) is derived
from this file; a gap here is a gap there.

Revision 1 (2026-12-29) was written at `main` `c342057`. Revision 2 (2026-12-29) applies the committee's second resolution (`committee/session2/decision-2.md`): the answers to Q1–Q7 and R1–R8, and the
eleven faults the members found in revision 1. Two of those became new questions (`committee/questions-2.md`, Q8 and Q9). Revision 3 (2026-12-29) applies the disposition of stage 3 round 1 (`review/disposition.md`: 98 findings, no P0) and
the committee's third resolution (`committee/session3/decision-3.md`: Q8, Q9, R9–R11 and seven faults). The mark in front of relayed lines is normative content added after round 1 on that resolution. Revision 4 (2026-12-29) applies the disposition of round 2 (`review/disposition-round-2.md`: 75 findings, no P0, so the stage 3 gate is met) and
the committee's fourth resolution (`committee/session4/decision-4.md`: Q10, R12–R16). Two rounds is the ceiling, so revision 4 was self-checked and not reviewed again; "Normative content after round 2" in the disposition lists what is new. Revision 5 (2026-12-29) applies the committee's fifth resolution (`committee/session5/decision-5.md`: Q11, Q12, T-0040, R17–R21) and its sixth (`committee/session6/decision-6.md`: Q13) and seventh (`committee/session7/decision-7.md`: Q14), self-checked in the same place. Revision 6 (2026-12-29) applies its ninth (`committee/session9/decision-9.md`: TQ1–TQ8, raised by T-0094's measurements), self-checked in `review/disposition-revision-6.md`; Revision 7 (2026-12-29) applies its tenth (`committee/session10/decision-10.md`: TQ9 and TQ10), self-checked in `review/disposition-revision-7.md`. Revision 8 (2026-12-29) applies its eleventh, for TB1 (T-0093's Q5), and its twelfth (`committee/session12/decision-12.md`: TQ11), and what T-0094's code review found in the text, self-checked in `review/disposition-revision-8.md`. Revision 9 (2026-12-29) applies its thirteenth (`committee/session13/decision-13.md`: TQ12 and the review of T-0094's pull request), self-checked in `review/disposition-revision-9.md`. Revision 10 (2026-12-29) applies its fourteenth (`committee/session14/decision-14.md`: TQ13–TQ16, raised by T-0096's test plan), self-checked in `review/disposition-revision-10.md`; its eighteenth (`committee/session18/decision-18.md`, on T-0096's pull request) is applied in the same revision. Revision 11 (2026-12-29) applies its fifteenth to seventeenth and its nineteenth (`committee/session15/decision-15.md`, `committee/session16/decision-16.md`, `committee/session17/decision-17.md`, `committee/session19/decision-19.md`: T-0095's TQ1–TQ10, its test plan, the words of HK3 and HK6–HK9, and the known limits of its pull request), self-checked in `review/disposition-revision-11.md`.

**What it rests on.** Stage 1 was settled by a committee of five on 2026-12-29, on the user's instruction of that day, relayed by the master
session (`committee/decision.md`, "依據"). Its resolution is the source of every decision below marked with a committee id: **CD1–CD8** are
the eight disputed questions, **CA1–CA13** the thirteen agreed items. Decisions marked **new** were made in stage 2 where the
resolution is silent; they are listed in "Decisions the resolution does not hold". **CQ1–CQ7** and **CR1–CR8** are the committee's second resolution. **CQ8**, **CQ9** and **CR9–CR11** are its third. **CQ10** and **CR12–CR16** are its fourth. **CR17–CR21** are its fifth, with the answers to Q11 and Q12. **CQ13** is its sixth, **CQ14** its seventh. No question waits; should one
come up, the option written here is marked "waits for the committee".
The material is `.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md` (F2–F6, G3) and `reproductions.md` beside it.

Rows of other specs are cited with the spec number (`0004 T55`, `0011 K5`); a bare row or D-number is this spec's.

## Vocabulary

| Term | Meaning |
|---|---|
| **file state** | what `lstat`, and for a regular file an attempt to open it for reading, says of a path (ADR-0011): `absent`; `readable` (a regular file that opens); `unreadable` (a regular file that does not); `irregular` (a folder, FIFO, socket or device); `link` (a symbolic link or a junction, dangling or not); `unknown` (`lstat` fails with a code other than `ENOENT`). For a folder above a file the good states are `absent` and `folder` |
| **fixed path** | a file `fork:init` reads, writes or deletes by name in this run ("Fixed paths"). Files found by B mode's walk are not fixed paths |
| **temporary path** | `<fixed path>.fork-init-tmp`, for a fixed path anchor mode can write |
| **anchor mode / B mode** | `fork:init` without / with `--rebrand` (0004) |
| **refusal** | a stop decided before the first write: exit status 1, nothing in the range changed. A failure during the writes is not a refusal (0004 T55) |
| **reserved name** | a folder name the site never builds pages from: `dist`, `node_modules` |
| **name rule** | a challenge's slug matches the slug grammar (0007) and is not a reserved name |
| **committee words** | the committee's "finding" is called **problem** here: in this repository a finding is what a review reports (ADR-0005, `AGENTS.md` hard rule 6) |
| **git's answer** | for a set of paths: `clear`; `ignored`, with the rule for each ignored path; `not checked`, with the reason; `failed`, with git's text ("Asking git") |
| **source files** | of a challenge: `challenge.yaml`; its briefs that exist, in every listed locale; the app and the flag it names; `src/.fsignore` when it exists; and every file under `src/` that keygen packs, found with keygen's exclusions (the built-in ones and `.fsignore`'s) over a walk of its own, which uses `lstat` and goes into no link; keygen's own walk follows links, and where there is none the two find the same files. A pattern for folders only (`venv/`) matches a link when what it points to is a folder; a dangling link counts as a file. An `app` or `flag` that points outside `src/` is not one of them and is not read by the new checks. `runtime.wasm` is a product, not a source file |
| **blocking problem / hint** | what content analysis returns: a problem makes the gate and the hook refuse; a hint is printed by both and refuses nothing |
| **escape set** | the code points of Unicode general category Cc, Cs, Zl or Zp, and those of Cf except U+200C and U+200D. A Cs code point can only be a lone surrogate |
| **outside value** | text a tool did not write itself: a name, a path, an argument, a file's content, a library's or child process's message |
| **plain form** | an outside value printed without quotes: every code point of the escape set as an escape, everything else as it is, `"` and `\` included (CQ5) |
| **quoted form** | what `jsonStringifyEscaped` and `jsonValue` print: a JSON string literal with the same code points escaped |
| **name form** | what `escapeName` (the redirects generator) and `inPath` (create-wxl) print today: quoted form without its two quotes, so `"` and `\` are escaped too. The texts that use it keep it |
| **relayed text** | text this repository's code did not compose: a message of the YAML library, a child process's stderr, git's stderr, an error's stack. Split at LF, each line in plain form, and `  \| ` put in front of every line, an empty one too, but the first when it follows the tool's own words on the same line. So no line of it can pass for a line of the tool. Its line feeds are the one exception to "no code point of the escape set is printed". Inside `--json` nothing is put in front |
| **own lines** | a message of several lines that a module of this repository composed (a PL error, the generator's refusal, FA0, keygen's own report). Printed as it is: its outside values were escaped when it was composed |
| **exit** | a place where a command prints to stdout or stderr ("Exits") |

## Decisions

| D | Source | Decision |
|---|---|---|
| D1 | CD2 | **Two glossary tests run only upstream.** In `glossary.test.ts` the two corpus tests ("is in use or declares itself new", "does not declare itself new while already in use") are skipped where `upstreamOnlySkipReason` gives a reason, with the reason in the title. Every other test of the file runs everywhere. A clone of upstream that has not been set up yet counts as upstream, as for every test that uses this decision. |
| D2 | CA2, CA4 | **`dist` is refused by a rule, not by the grammar.** One function takes a name and returns the fault (`grammar`, `reserved`) or nothing. `SLUG_GRAMMAR` does not change, and the browser keeps using it alone. The reserved names are one constant, which the layout check and the page list use too; create-wxl's literal copy of the page predicate (0010 U136) is held equal by its existing test. Texts name the slug they were given. |
| D3 | CA4; new: the list | **Entries of the name rule.** `create:challenge`, `create:translation`, `challenge:validate` (so also L1 and the hook's first step), and the redirects generator (so also `redirects:generate`, `pnpm build`, `pnpm dev`, the hook's `--staged`, `fork:init --primary-locale` and create-wxl's copy). One test runs every entry with `dist` and with a name outside the grammar. `challenge:keygen`, `challenge:analyze` and `challenge:retype` are not entries: that one of them succeeds does not say that a challenge can be published (`retype` does write to the challenge). |
| D4 | CA3 | **An existing `dist` challenge** is refused by those entries; the text says how to rename it: the declaration folder and every locale's brief folder together, and the exploit spec when there is one, `number` unchanged; numbered short links keep pointing at it, links with the old name do not. No tool renames it. For a reserved name no other check of the challenge runs. **One exception, for its number**, so that no new challenge takes it before the rename: the numbering (`create:challenge`, and validation's check over the whole tree) looks with `lstat` whether the challenge's folder is a real folder and `challenge.yaml` a regular file, parses it, and uses `number` alone; no other key is judged or printed. A declaration that is not so, cannot be read or cannot be parsed is left out altogether, and is not reported as one without a number. Declarations under other names are read and reported as today. The generator collects the names of the folders before and apart from this, so that a linked `dist` is refused as well (CR18). |
| D5 | CA2, CD8; CQ4 | **`create:challenge` asks git before it writes.** It asks about every source file it is about to write, in the order declaration, app, flag, brief. `ignored` and `failed` are refusals; `not checked` prints one line and goes on; the name rule is applied first and does not depend on git. ADR-0011 is about the state of a path a command uses; outside a repository no ignore rule applies, so there is nothing that cannot be told. "Not checked" says what git said, not that there is no repository. |
| D6 | CQ4 (A) | **`create:translation` asks git too**, about the one brief it is about to write, with the same four outcomes, as its last check before the first write. It promises nothing about the challenge's other files: `challenge:validate` looks at those. |
| D7 | CA3; CQ2 (A), CQ3 (B) | **`challenge:validate` reports ignored source files** of an existing challenge as a failed check, `git`, with what to do. `not checked` is a passed check that says so; `failed` is a failed check. A link, to a folder, to a file or to nothing, is a failure named by itself when it stands at `src`, at the app, at the flag, at `src/.fsignore`, or at a path keygen would pack; one that the exclusions leave out, such as a virtual environment's, is not (CQ3, CQ10; a dangling link is matched as a file). It is not followed: no check reads or walks through it, and nothing below it is given to git. **The links are looked for first**, before any check opens a file of the challenge; the result is printed where the check `git` stands. A `challenge.yaml` that is itself a link, and a declaration folder that is one, are such links: nothing behind them is read, nothing but `name` and `git` runs, and `git` names these links and the brief folders that are links, no more (the committee's tenth and twelfth resolutions). A listed locale's brief folder that is a link is named too; its brief is neither read nor given to git, and has no check of its own; the other checks run. `flag-length`, `flag-shape` and `.fsignore` are not printed where their file is a link or behind one. A brief's `index.md` that is itself a link is not among them (0007 H24): it is read as it always was, also by L1 and the hook, which have no layout check; `challenge:validate` and the build stop at it with PL-E07. As today, nothing but `name` and `declaration` runs when the declaration cannot be used. The redirects generator and the build do not ask git. |
| D8 | CA5; new: A0, one message | **`fork:init` looks at every fixed path first.** Before any other check of the tree it takes the state of each fixed path of this run, of every folder between it and the range's root, and of its temporary path. All bad ones are named in one refusal, A0. A path counts when the arguments make it a fixed path, whether or not its bytes would change. The states `absent` and `readable` go on to today's checks, which say what a missing file means. `--dry-run` is refused in the same way. A readable leftover at a temporary path is removed as today, only by a real run and only when its file is about to be written; the list of actions names it. |
| D9 | CA5 | **B mode's walk skips links** as today and lists them after the run. It promises only that no link was followed: a file inside the range that a link points to is met by the walk under its own name and changed like any other. |
| D10 | CA12 | **What a refusal promises.** Nothing in the range changed. For a failure during the writes 0004 T55 stands: files already written stay, the message names the file that failed, and the same command can be run again. This epic adds no rollback, and in B mode a file the walk cannot read still stops the run after `package.json` was written, as today. |
| D11 | CA6; CR17; the fifteenth to seventeenth resolutions | **The hook refuses a linked target** at each of its three uses of `_redirects`: before the copy it saves; before it makes the folder and writes the generated file; and before it puts the saved copy back or removes the file. Each look takes in all three levels, `platform`, `platform/public` and the file. A state that cannot be told refuses. **The first look** also takes in the index: where `platform` or `platform/public` is a link or a file there, at any stage, the hook stops, whatever stands in the working tree, because its own stash would put that in the place of the folder and delete what git ignores or the stash leaves out in it (measured, `review/disposition.md`, R-2, and `review/measure-T-0095.md`). An index that cannot be read stops the hook as well. The refusals that come before any change stand in this order: a commit that names its files (0007 W8), HK1, the first commit (0007 O6), whose advice to stage everything would stage the link too. **Two versions.** The *old version* is the working tree's `_redirects` when the hook starts, of which it keeps a copy; a *new version* is what another program writes there while the hook runs. **On every failing way out that the hook can catch, before its `git add` of the generated file has succeeded, neither disappears without a word**: whenever the file's bytes differ from the old version at the end, or the comparison itself fails, the copy stays and its place is named (HK3). A comparison that failed is not a change: the texts then say that the hook could not compare. The copy goes only once the old version is back or the file has its bytes. This holds with and without a stash, for HK2 too. *What stands in the working tree then:* where the hook had not begun to write, what is there stays, and the old version comes back only where nothing is there; once it had begun (counted from just before the copy), the old version comes back with its bytes and mode, and where there was none, the file is removed. *Before it writes*, after the second look, the hook saves a file that differs from the old version, or that exists where there was none; when it cannot, it stops before writing (HK7). That second copy stays when a later step before the end of the `git add` fails, and is named (HK6). A file with the old version's bytes is not written again; once the hook has written, its mode alone is set back, and where that fails the copy stays (HK3). After the `git add` the generated content stays, as 0007's O5, O7, H50 and H52 have it; a commit that goes through keeps it. **The way out.** Putting back comes after the stash was put back, also when that failed or the index is gone; the third look comes right before it, and a missing folder is made first. `set -e`, INT, TERM, HUP and QUIT are caught, and so is an output that nobody reads any more (PIPE). A message that cannot be printed changes neither the exit status nor what is put back. Every step's own failure is looked at; where the hook does not succeed in removing its stash entry, it says so (HK8). A signal that arrives when the way out has begun does not end it. **Not covered:** a hook that does not recognise its own stash entry after its push, because `refs/stash` is broken, cannot be read or is gone: git answers as for no stash at all (measured, `review/measure-T-0095.md`), so the commit may go through while the teacher's unstaged changes are not in the working tree, and nothing is said. The hook did that before this ticket; T-0100 closes it (D28). Another save between the second copy and the end of the `git add`; SIGKILL and a power cut; a commit that goes through replaces both versions, and W3 does not speak of the new one. A `git add` that wrote the index before it failed leaves the generated version in the index and the old one in the working tree. ADR-0011 speaks of the look before the first write; the later looks are this spec's addition, because the hook itself changes the tree in between. |
| D12 | CD3 | **The hook's sentence about `_redirects` (W3) is neutral**: it says what was done and how the file is changed, not who changed it. The untracked folders are listed after it as today (W4). |
| D13 | CA7 | **One list of actions.** `fork:init` collects `{ path, action }` with `action` one of `create`, `change`, `delete`; the preview and the run print the same list in their own tense, and every sentence about something done has both tenses. The engine chooses the tense: its `warnings` differ between the two in tense only. |
| D14 | CD4; CR14 | **wxl-fork-init does not change the primary locale in B mode**, nor for a range that was renamed earlier, for which the README already rules `--primary-locale` out. It says so, points at the README's section, and in B mode creates or deletes no brief and does not edit `range.json`. The B-mode branches in today's text go. |
| D15 | CA8 | **The cost of changing the primary locale is a question of its own**, asked only when the chosen locale differs from the current one and the range has challenges; the question lists the costs. |
| D16 | CA7, F4's list in the stage 1 input | **The other gaps of wxl-fork-init** that T-0091 and T-0088 listed are closed ("Questions of wxl-fork-init", "Sentences of wxl-fork-init"). |
| D17 | CD5 | **One escape set.** Both escaping modules use it; a code point above U+FFFF is written as its two UTF-16 units, each `\uXXXX`. LF is `\n`, every other code point of the set `\uXXXX` in lower-case hex, as today. How `scripts/fork-init.ts`, which ships as one file and may import only `node:*` and `yaml`, gets it: a literal copy in that file of the forms it uses (quoted, plain, relayed), held equal by a test, as its locale list is (CQ8; 0011 D8). The categories are asked of the Node that runs, not of a table. |
| D18 | CA10; CQ5 (A) | **Each outside value is escaped where it is printed**, with a shared function: quoted form where the text quotes today, name form where it uses that today, relayed text for several lines, plain form everywhere else. "Exits" is the frozen list. |
| D19 | CD6; CR4 | **No YAML call prints by itself.** Every call in "YAML calls" passes `logLevel: 'error'`, or `'silent'` where it does today. `doc.warnings` is judged and reported as today. (`parse()` prints warnings itself; so does `toJS()` on a document parsed without the option, when a key is a collection. Measured with yaml 2.9.0, 2026-12-29.) |
| D20 | CQ6 (A) | **create-wxl withholds a command** that would carry a code point of the escape set, not only C0, DEL and C1; the notice that stands in its place names the whole set (CX1). |
| D21 | CD7; CQ1 (A) | **Content analysis returns problems and hints.** Problem: the app starts a server ("Server start"). Hint: a file under `src/` holds `localhost`, `127.0.0.1` or `0.0.0.0`. The analyzer has no rule on the flag's format any more: `FLAG_VALUE_SHAPE`, in validation, is the only one. `challenge:analyze` prints both, and neither changes its exit status (CQ9). Hints are looked for in the files keygen packs: what its scan of `src/` leaves after the built-in exclusions and `.fsignore`, and the file under `src/` that `app` names, which keygen packs whatever the exclusions say; each path once (T-0099 settles when two spellings name one path: today an `app` whose letter case differs from the file's, or whose name holds a backslash, counts twice, as keygen packs it twice). The file list, the total size and the estimate of `challenge:analyze` count the same files. A `.fsignore` that cannot be read or parsed counts as absent here; validation reports it. Links are followed as keygen's scan follows them (a known limit, TQ14): the gate's layers in order and the hook refuse such a challenge before the analysis, `challenge:analyze` and `--layers L2` alone do not. |
| D22 | CD7 | **The gate and the hook use one function** for content analysis and print the same lines for the same content: a problem fails L2 and stops the commit; a hint is printed by both and does neither. The same content means the declaration, the app, the other files under `src/` and `.fsignore`. |
| D23 | CA11 | **The flask skeleton loses its last block** (`if __name__ == '__main__':` and `app.run(…)`). A test creates one challenge per backend and commits it through the hook. |
| D24 | CD7, T-0089's list | **wxl-verify** takes `apply` or `skip` only; exit status 0 has one meaning; a hint is shown and never makes it change a file. When L1 fails it runs `pnpm challenge:validate <slug>` for the texts. A failed check `git` or `name` is passed on as it is: the skill proposes no change to an ignore rule, no rename and no `git add -f` (CR15). It recommends none of the ways the message names, writes out no rule and no name of its own, and does not offer to do any of it; the choice and the work are the user's (the committee's eighteenth resolution, Q3). |
| D25 | CQ7 (A, widened) | **wxl-create says the same, in all four files, everywhere it speaks of warnings or hosts**: the app starts no server, and leave a host name that belongs to the challenge alone. Exit status 0 is a clean gate whether or not hints were printed, in Step 7 and in Step 8. Step 2 and Step 8 pass GI1 and GI2 on to the user as they are: the agent does not edit an ignore rule of its own accord, and does not ask for another name when git failed; when the user, having seen the message, asks for a certain rule to be changed, it may, but only one in a `.gitignore` inside the range; for a rule anywhere else (the user's global file, `.git/info/exclude`, a repository above) it says where the rule is and leaves the change to the user. It runs no `git init` of its own accord. A reply that is none of those asked for, `confirm` included, is no consent: nothing is changed or created, and it asks again (the committee's eighteenth resolution, Q2–Q4). GI3 changes nothing: it goes on, and sets up neither git nor a repository. |
| D26 | CA1 | **No check for a flag written into a page.** OQ-034 stays open: it needs a rule of its own on what counts as the flag in a page and in any value of a declaration, and has nothing to do with links, names or escaping. |
| D27 | CA13 (OQ-040) | Every boundary whose content reaches a terminal carries the sentence of "Trust boundaries". |
| D28 | the seventeenth resolution, F5, F7 | **The hook says when it cannot find its own stash entry** (T-0100). What the push may take is recorded before it and after it: the working tree's whole difference from the index, deletions, permissions and links' targets included, the list of untracked files, and the index's entries. When no entry of the hook's is found and the two records differ, or cannot be compared, the hook takes the changes as gone, stops and prints HK9. git's own answer does not decide. Until that ticket lands, D11's "Not covered" holds. |

### Decisions the resolution does not hold

R1–R8 were confirmed by the committee on 2026-12-29, with the changes now in the text (`committee/session2/decision-2.md`); R8 by three to two. R9–R11 were confirmed the same day with changes (`committee/session3/decision-3.md`). R12–R16 were confirmed the same day with changes (`committee/session4/decision-4.md`); the exception in R12 four to one. R17–R21 were new in revision 4 and confirmed the same day with changes (`committee/session5/decision-5.md`).

| # | What was added | Where |
|---|---|---|
| R1 | The list of entries of the name rule, and the three commands left out | D3 |
| R2 | A0 is one refusal that names every bad path, ahead of A1–A11; the older texts for the same states (A7 "could not be read", A10 "is not a regular file", A11's link refusals) are not reached from `fork:init` unless a path changes after the first look | D8, L-rows |
| R3 | A link standing at a temporary path is refused; today it is removed. So is a leftover that cannot be read or looked at. A readable leftover is still removed, and the preview lists it | L9, L10, P11 |
| R4 | `toJS()` prints too, so D19 covers more calls than two | D19, "YAML calls" |
| R5 | `challenge:verify --json` gains `hints` on L2 | "Schemas" |
| R6 | Not covered by the escape rule: `scripts/prose-audit/`, `scripts/verify-project.py`, git's, VitePress's and pnpm's own output | "Exits" |
| R7 | The words of the cost question and its answers, `accept` and `none` | "Questions of wxl-fork-init" |
| R8 | `pnpm docs:build` alone does not refuse `dist`; `pnpm build`, which both hosts run, does. Against: it is a build command the README lists, and it succeeds with a page missing | N12, X-1 |
| R9 | Relayed text keeps its line feeds, and every line of it carries a mark. Without the line feeds a YAML message with its code frame would be one long line; without the mark a line of a page, which the YAML library quotes as it is, could look like one of the hook's own | Vocabulary, E7–E9 |
| R10 | The hook's own paths are escaped by a new entry of the generator's command line: plain form, paths NUL separated and all at once, reading neither `range.json` nor the index. Each path ends with a NUL; a last one without it is printed too, and an empty input prints nothing. HK4 has a fixed text when Node cannot run. HK3 and HK6 then print their path, still an absolute one, as bash's `printf %q` writes it in the C locale: ASCII only; spaces and the characters a shell gives a meaning are escaped as well as control characters and every byte of another character. ` (bash-quoted; paste it whole into bash or zsh)` follows the path, before the full stop or semicolon. This takes the place of the third resolution's fixed text, which named the folder only. A failure to print changes neither the exit status nor the restoring | X21, HK3, HK4, HK6 |
| R11 | `import uvicorn` without a call breaks a challenge too (measured) and is not a problem, because the rule is about the call and the import works once the package is declared. The hook lets such a challenge through; `challenge:verify` catches it when the challenge's exploit spec sends a request | "Server start", V4 |
| R12 | Whether the range is in a work tree is git's own answer, not a search for `.git`: git stops at file system borders and ceilings that a search does not know. Only a `.git` in the range's own root turns "no repository" into a failure (approved by the committee as a narrowing of CD8; against: it refuses a folder that is in no work tree) | "Asking git" |
| R13 | git is started from an absolute PATH entry outside the range and without the repository's file system monitor. This call only; the older ones stay as they are | "Asking git", TB5 |
| R14 | A range renamed earlier is treated like B mode | D14, C12 |
| R15 | The agent leaves ignore rules alone | D25, S7, V22 |
| R16 | An error no command catches is printed as relayed text | X22 |
| R17 | The hook's first look takes in the index, and `_redirects` is put back on every failing way out it can catch, until the generated file is staged (widened by the fifteenth resolution to both versions) | D11, L26, L31, L33 |
| R18 | A reserved name's number still counts, where its declaration can be read safely | D4, N41, N47 |
| R19 | Texts for the cases of git: a rule of a repository above, a rule in the file `core.excludesFile` names, a `.git` in the root that git cannot use, a repository of someone else above the range | GI1, GI2, GI4 |
| R20 | git gets ten seconds a call; GI4 names ten paths at most, links and ignored files together | "Asking git", GI4 |
| R21 | Cases that depend on upstream's own content run only upstream | S9, G8 |

## Seams

No new seam. "Prior" names the tests that already work there.

| Seam | What is observed | Prior |
|---|---|---|
| S1 | `create:challenge`'s and `create:translation`'s `run(argv, deps)`: exit status, both outputs, the tree. `deps` gains `git`, which runs git and may be replaced | 0007, 0011-S1 |
| S2 | `challenge:validate`: `validateChallenge` and the command | 0010 |
| S3 | the redirects generator's exports and command line | 0007, 0010, 0011 |
| S4 | `runForkInit` and the `fork:init` command line, on a temporary tree | 0004 |
| S5 | the pre-commit hook through real `git commit`, and `runLintStaged` | 0007, 0010 |
| S6 | `challenge:verify`: the L1 and L2 runners, `formatHuman`, `formatJson` | — (unit tests exist) |
| S7 | the two escaping modules, and create-wxl's `text.mjs` and messages | 0005, 0010 D140 |
| S8 | the skills: text checks, and agent runs at stage 8 (ADR-0010) | 0011 K-rows |
| S9 | the root test suite in a range. **A case whose assertion depends on content of upstream's, and whose result can change when a teacher adapts a range in the ordinary way (adds, changes or deletes a challenge, `.gitignore`, a document, a skill, a file in `scripts/`), runs only upstream**, through `upstreamOnlySkipReason` and `upstreamOnlyTitle`. Examples, each marked by itself: N14 and N15 where they read the real `.gitignore`, N35, V15, E18, G6, the X rows, and any text check of a skill that is a root test. No file is skipped as a whole: cases on fixtures, and contracts that hold in any range (E17), run everywhere | T-0092 |
| S10 | `challenge:analyze`, `challenge:retype`, `challenge:keygen`, `challenge:verify:blind`, the L3 and L4 runners, the site's plugin and list loader | their unit tests |

States that only arise in the middle of a run (L27, L29, L31, L33, L34, E16) are made with a `git` or `node` of the test's own, that passes every call on but the one the case is about. Each such case shows that it was called. It stands first on `PATH` where the test starts the hook itself; under a real `git commit`, git puts its own folder in front of `PATH`, so the test's `git` goes into a folder named by `GIT_EXEC_PATH` (measured); git's own child commands may reach it there, so it compares whole argument lists.

## Fixed paths

| Path | Read or written when | Temporary path |
|---|---|---|
| `package.json` | always | anchor mode |
| `.vitepress/config.mts` | always | anchor mode |
| `scripts/templates/deploy.yml.template` | always; never written | — |
| `.github/workflows/deploy.yml` | always | anchor mode |
| `README.md`, `README.en.md`, `CONTRIBUTE.md` | anchor mode | yes |
| `.vitepress/challenge/shortLink.ts` | anchor mode, with `--origin` or `--host github-pages` | yes |
| `platform/<L>/index.md`, each listed locale | anchor mode, with `--site-name` | yes |
| `range.json` | anchor mode, with `--site-name` or `--primary-locale` | with `--primary-locale` |
| `platform/public/_redirects` | anchor mode, with `--primary-locale` | yes |

Folders above: every one from the range's root, exclusive, down to the file. The root itself may be reached through a link. `platform/index.md` is
only looked for by name (0011 D25) and is not a fixed path. What the redirects generator reads is covered by the layout check (PL-E07), which leaves out folders with a reserved name; the generator refuses those from their names, before it reads a declaration (N40). For the files `create:*` write, the states of ADR-0011 are 0011's rows (T-area, L13) and the layout check; this epic adds none.

## Asking git

Input: the range's root and repository-relative paths. One `check-ignore`, in the root: `git -c core.fsmonitor=false check-ignore -v -z --stdin`, with `LC_ALL=C`, no shell, the paths NUL separated on stdin, ended after ten seconds; and, after an answer `ignored`, one `git -c core.fsmonitor=false rev-parse --show-toplevel --git-common-dir` by the same rules and with a limit of its own.

**Which git.** The variable called `PATH`, whatever its letter case, split at the platform's delimiter. Skipped: an empty entry, `.`, a relative one, on Windows one without a drive letter or a UNC start, and one whose real path is the range's root or below it. Where the environment holds a variable called exactly `PATH`, that one counts, whatever others differ from it in letter case. In what is left the first `git`
(on Windows only `git.exe`) that is a file, outside Windows one that may be executed, and whose own real path is not the root or below it. It is started by that absolute name. An entry in quotation marks is skipped (a known limit: the answer is then "not checked"). `scripts/` has its own copy of this rule, because a range has
no `create-wxl/`; it is stricter than `create-wxl/src/git-runner.mjs`, whose rule this epic does not change; it only gets a comment (the committee, three to two; a candidate ticket). Both files say in a comment where they differ: the drive letter or UNC start, the real path of the chosen program, and the search for
`PATH` in any letter case where there is no exact one, which create-wxl does on Windows only.
The rule is one function that is given the platform, its path functions and its look-ups of the file system (is it a file that can be run, its real path), so that Windows is tested with `path.win32` on any machine.

Both calls end with SIGKILL when their time is over, because SIGTERM can be ignored, and read at most 64 MiB of output (Node's default, about 1 MiB, is too little for a `src/` with a `node_modules`). What a call ended with is judged in this order, and the first that holds decides:

1. no answer in time; 2. more output than the limit; 3. ended by a signal; 4. an error at the start, any but `EPIPE`; 5. row g; 6. exit status 0 or 1 together with `EPIPE`: git did not read every path, so the answer is not whole; 7. the exit status, by rows b to f, `EPIPE` or not. git often ends with 128 before it reads its input, and Node then reports `EPIPE` as well (measured, 20 of 440 under load).

Rows b, d, e and g speak of `check-ignore`. For `rev-parse`, exit status 0 is its answer and every other end is `failed`, 1 included.

| # | Situation | Answer |
|---|---|---|
| a | no such git is found | `not checked`, reason `git was not found` |
| b | exit status 128, and a line of stderr begins `fatal: not a git repository (or any`, and `lstat` finds no `.git` in the root (`ENOENT`) | `not checked`, reason `git says this folder is in no repository` |
| c | the same, and `lstat` finds one, or fails with another code | `failed`: a file: case `damaged`; anything else, a folder above all: case `unusable`; `lstat` failed: `the .git in this folder could not be looked at (<code>): ` and git's text. A `.git` that is no file may be sound and only closed to this user (measured: mode 000), so its removal is not proposed |
| d | exit status 1 | `clear` |
| e | exit status 0 | `ignored` for each record whose pattern does not begin with `!`; `clear` when none is left. With `-v`, git also reports a path that a `!` pattern takes back |
| f | anything else: another 128 (an owner git does not trust, a broken `.git` file here or above, a path behind a link, a bare repository: `this operation must be run in a work tree`), a signal, no answer in time, a start error, or a `rev-parse` that fails | `failed`, with git's stderr or the error's code. No answer in time: always `git did not answer within 10 seconds; run the command again`; ended by a signal: always `git was ended by <signal>`. Too much output: `git's answer is longer than 64 MiB`. Exit status 0 or 1 with `EPIPE`: `EPIPE`. Exit status 0 of `check-ignore` with no record, or one that is not whole: `git's answer could not be read`. Nothing on stderr and no error: `git ended with exit status <n>`. A stderr line that begins `fatal: not a git repository: `, `fatal: invalid gitfile format: ` or `fatal: gitfile does not point to a valid repository: ` (git 2.56's words for the first, seen on CI) while `lstat` finds a `.git` in the root that is a file: case `damaged`; for one that may not be read, or a FIFO, git's own text names it |
| g | macOS only: exit status 1, nothing on stdout, and a line of stderr begins `xcrun: error: ` or `xcode-select: ` | `not checked`, reason `git did not run, because macOS cannot use its developer tools`. `/usr/bin/git` is Apple's stand-in; without the tools behind it, it ends with 1, which would read as `clear` (measured with a `DEVELOPER_DIR` that does not exist; the text on a Mac that never had the tools is inferred) |

A path in the index is never reported: git does not ignore a tracked file. Where the environment holds `GIT_DIR`, git does not look at this folder's `.git`: neither `damaged` nor `unusable` nor the sentence for `lstat` is said then, and git's own words are relayed (measured: a sound `.git` file and a `GIT_DIR` that is not there; git sets the variable for its hooks in a linked worktree only, and a commit does not get to the hook where `.git` is damaged). `GIT_LITERAL_PATHSPECS`, `GIT_GLOB_PATHSPECS`, `GIT_NOGLOB_PATHSPECS` and `GIT_ICASE_PATHSPECS` are taken out, as `scripts/pre-commit.sh` does: with any of them `check-ignore` refuses every path (measured). The environment is passed on otherwise, so inside the hook git reads the hook's index. Measured with git 2.54 on macOS (`review/measure-git-answers.md`): b and c give the same message; a broken `.git` file and an untrusted owner give others; with an empty `.git` or a damaged `HEAD` in the root and a sound repository above it, git answers by the rules of the one above (d or e); and `check-ignore` does run a configured `core.fsmonitor`.

**Paths in the answer.** `<path>` is relative to the range's root. git prints the `<source>` of a repository's own rules relative to the top of the repository it found, and the file `core.excludesFile` names as it is written there, `~` expanded, so almost always as an absolute path; but that repository's `info/exclude` is absolute too when its git folder is elsewhere: in a linked worktree, a submodule, after `--separate-git-dir` (measured). `rev-parse` prints the top and the common git folder, the second relative to the range's root unless it is absolute.

**Whose rule it is** (CQ14, which replaces the test in the fifth resolution's R19 (1)). One pure function answers it, for GI1 and GI4 alike, from the source, the top, the common git folder and the range's root. The caller gives it real paths, as the operating system has them (`realpathSync.native`; the plain one keeps a wrong letter case, measured), a relative source taken from the top first; it compares them with the platform's path functions, on Windows without regard to letter case and with `/` and `\` alike, never as strings. In this order:

| # | When | Whose |
|---|---|---|
| 1 | git printed the source as an absolute path, and it is not `info/exclude` in the common git folder | **global**: a file `core.excludesFile` names, most often the teacher's own; the text names the file and does not say whose it is |
| 2 | the top is the range's root | the range's **own**, whatever the source: never outer, and `git init` is never proposed |
| 3 | the source is `info/exclude` in the common git folder, or lies outside the range | **outer** |
| 4 | else | **own**: the range's own file, in someone else's repository |

A source inside the range is printed relative to the range's root, any other as an absolute path. git reports one rule for a path, so a file that a rule above and another rule ignore is outer, and after `git init` the other rule still holds (measured): the text for an outer rule says to check again.

Known limits, inferred where it does not say measured: git's English messages were read with git 2.54 (macOS) and, as far as the tests go, 2.56 (CI's three systems) only, and one that is worded otherwise is relayed as it is, as may be that of a `.git` file with nothing after `gitdir:`; row g rests on the first words of Apple's English message, and a Mac that never had the tools was not measured: worded otherwise, its answer would silently be `clear`; whether the command returns in time after SIGKILL while git's own child holds the pipe is not verified on Windows; a repository inside `src/` that is not in the index is `clear`, though only a gitlink would be committed (measured); an `info/exclude` that is itself a link counts as global, and where two files count as global the last line names the first; a path in a submodule of the range that is in the index is `failed` with git's words; a line feed in the path of the repository above splits what `rev-parse` prints; names are patterns to `check-ignore`, so an ignored file whose name reads as a pattern for a tracked one (`*.log` beside a tracked `app.log`) is `clear` (measured; `--literal-pathspecs` is refused by `check-ignore`); git's words are looked for at the start of any line, so a name with a line feed in it could imitate them; a relative `core.excludesFile` counts as a repository's own rule, so that in someone else's repository it can be taken for outer (measured: git prints it as written); one set in a repository's own configuration, or naming a file in the range, is still "global", and in the configuration of a repository above, `git init` would help and is not proposed; an inherited `GIT_DIR` or `GIT_WORK_TREE` goes on choosing the repository after `git init` (measured for `GIT_DIR`), and is passed on all the same; a folder in a bare repository is f (measured); a `.git` that is a link out of the range (measured: own, as it should be); on Windows `subst`, mapped network drives and Cygwin's `/cygdrive/c` may not compare equal; a home folder that is a repository whose `.gitignore` is also the global file is outer first and global after `git init`.

## Server start

Applies when `backend` is `flask` or `fastapi`, to the file the declaration's `app` names, only. The text is split at LF, CRLF and CR, as Python does, after a leading byte-order mark is dropped. A line matches when it is

```
/^[ \t]*(?:if[ \t]+__name__[ \t]*==[ \t]*(["'])__main__\1[ \t]*:(?:[^#;]*;)*[ \t]*)?(?:app|uvicorn)\.run[ \t]*\(/
```

The pattern is applied to each line by itself, never to the whole text. Backend and file are the declaration's: neither the app's name nor its extension counts. One problem per challenge, naming the first matching line. Measured on 2026-12-29 (`review/measure-server-start.md`): `app.run(`, under the `__main__` guard, on one line with it
or without it, makes every request answer 503. `import uvicorn` does so by itself while the package is not declared, because the runtime has not loaded it; with the package declared, `uvicorn.run(` still does, because the browser already runs an event loop.
The rule reads the text and does not run it. Known limits: a call after any other code on its line, one in another file, one under another name, and `import uvicorn` without a call are missed (the hook lets them through, and `challenge:verify` catches them when the exploit spec sends a request); a line in a multi-line string, or
under a condition that never holds, matches. So does a guard line whose string holds `; app.run(` (TQ15); a guard line with a `#` in a string before the call is missed, and so is `import uvicorn; uvicorn.run(app)` on the line after the guard.

## Canonical strings

`<v>` is in plain form, `<"v">` in quoted form, `<<v>>` relayed text (D18). Texts are English only, as the commands' texts are today. "Sorted", here and in the matrix, is by UTF-16 code unit.

### Names and git (F2)

`<slug>` below is the reserved name that was given; today `dist` is the only one the grammar lets through.

| Id | Where | Text |
|---|---|---|
| NM1 | reason, reserved | `"<slug>" is reserved: the site never builds a page from a folder with that name.` |
| NM2 | `create:challenge`; `create:translation`, which puts NM3 after NM1 | `Error: Invalid --name "<slug>". ` + NM1, LF, the usage line. Exit status 1 |
| NM3 | the rename, appended to NM1 by `create:translation`, `challenge:validate` and the generator | ` Rename platform/challenge/<slug>/, every platform/<locale>/challenge/<slug>/ and tests/challenges/<slug>.spec.ts, if there is one, together, change the old name inside that spec, and keep the number: numbered short links keep pointing at the challenge, links that carry the old name do not.` |
| NM4 | `challenge:validate`, check `name` | passed: `<slug>`; reserved: NM1 + NM3; grammar: `<"slug"> is not a valid slug: lowercase letters, digits and hyphens only, and no hyphen at either end`. It is the first check; when the name is reserved, the only one |
| NM5 | the generator's slug line | `redirects: challenge slug "<slug>" is refused: ` + NM1 + NM3. The grammar's line stays as 0010 D150 has it |
| GI1 | `create:*`, `ignored` | `Error: git ignores files this command would write, so they would never be committed:`, LF, one line `  <path> (<source>:<line>: <pattern>)` for each, in the order they were asked, then for `create:challenge` `Change the rule, or, if it is about the name, choose another. Nothing was written.`, for `create:translation` `Change the rule, or rename the challenge: its declaration folder and every locale's brief folder together. Nothing was written.` When a rule is outer, both end instead with `The rule belongs to the repository above this folder: change it there, or make this folder a repository of its own (git init). That settles only the rules from above: run the command again afterwards. Nothing was written.`; when none is outer and one is global, with `The rule is in <source>: change it there, or choose another name. Nothing was written.` (`create:translation`: `…, or rename the challenge. Nothing was written.`) Exit status 1 |
| GI2 | `create:*`, `failed` | `Error: git could not say whether it ignores the files this command would write: <<text>>`, LF, `Nothing was written.` For `damaged` `<<text>>` is `the .git in this folder is not a repository git can use; repair or remove it` (DM), for `unusable` `the .git in this folder is not a repository git can use; check its permissions or repair it` (DP). Where git said nothing `<<text>>` is row f's text. When git's text names `safe.directory` and the root has no `.git`, the last line is `That repository is not this range's: do not mark it as safe for this. Make this folder a repository of its own (git init).` (SD) `Nothing was written.` Exit status 1 |
| GI3 | `create:*`, `not checked` | `Did not check git's ignore rules: <reason>.`, with the reason of row a, b or g. On stderr, before anything is written; the exit status is what it would be without it |
| GI4 | `challenge:validate`, check `git` | passed: `git ignores none of its files`, or `not checked: <reason>`; ignored: `git ignores <path> (<source>:<line>: <pattern>)`, for more than one `git ignores a (…); b (…)`, in the order declaration, briefs in the locale list's order, app, flag, `.fsignore`, the rest sorted; then `. Files git ignores are not in a commit, so the published site is built without them: rename the challenge, change the rule, or, for a file under src/ the challenge does not need, name it in src/.fsignore`; with an outer rule `change the rule` is `change the rule in the repository above, or make this folder a repository of its own (git init)`, and the sentence ends with `. git init settles only the rules from above: check again afterwards`; with a global one and no outer one it is `change the rule in <source>`; a link: `src/<path>` (or `challenge.yaml`, `platform/challenge/<slug>`, `platform/<L>/challenge/<slug>`) ` is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there` (`src` itself: `src is …`); failed: `git could not say whether it ignores them: <<text>>`, with DM for `damaged` and DP for `unusable`, and, in the case GI2 has it, SD after git's text, on a line of its own without a mark. At most ten paths are named, links and ignored files counted together; then, right after the last one named, `; and <n> more`. The sentence `. Files git ignores are not …` follows whenever a file is ignored, also when no ignored file is among the ten. More than one: links first, sorted, then the ignored or the failed part, joined with `; `. `not checked` adds nothing to a link's text. A link fails the check whatever git answers. The check stands after `structure` and before the briefs' |

### fork:init (F3)

| Id | Text |
|---|---|
| FA0 | `A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:`, LF, one line `  <path> <state>` for each, sorted by path, then `Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.` |
| FA0 states | link: `is a symbolic link`; irregular file: `is not a regular file`; irregular folder: `is not a folder`; unreadable: `could not be read (<code>)`; unknown: `could not be checked (<code>)`; a temporary path: its state in the same words, then `; fork:init puts a temporary file there` |
| FL1 | on stdout, after the files that still contain `wxl` and before the `[i]` lines, a blank line before it, when B mode's walk skipped links, in the same words in a preview, whose walk followed none either (an exception to D13): `<n> symbolic link(s) were not followed:`, LF, one line `  <path>` each, sorted |

| Sentence | Preview | Run |
|---|---|---|
| heading of the list | `Files this run would create, change or delete:` | `Changed files:` |
| a line of the list | `  create  <path>`, `  change  <path>`, `  delete  <path>` | `  created  <path>`, `  changed  <path>`, `  deleted  <path>` |
| workflow removed | `<deploy> would be removed — Cloudflare Pages ranges get no GitHub Pages workflow.` | today's: `… removed — …` |
| workflow replaced | `<deploy> is an old template output — it would be replaced with the current template.` | today's: `… was an old template output — replaced with the current template.` |
| A9 reset | `… would be reset to the upstream form …` | today's: `… reset to the upstream form …` |
| `range.json` new | `range.json would be new: commit it after the run, or …` | today's: `range.json is new: commit it, or …` |
| B: heading of the keys | `[!] Runtime-sensitive keys that would be renamed (verify storage/env/release impact):` | today's |
| B: what the rebrand renames | `Rebrand would rename only …` | today's: `Rebrand renamed only …` |
| B: what is left | `… file(s) would still contain …`, `the rebrand would NOT be complete` | today's |

Every other line stays as it is today, in both: the first line (`dry-run: <n> file(s) would change`, `fork:init done — <n> file(s) changed`), whose number counts files of every action but temporary ones, and the sentences `… left untouched — …`, which are true of a preview too. `<deploy>` is `.github/workflows/deploy.yml`; `…` in this table stands for today's words.

### The hook (F3)

| Id | Text |
|---|---|
| HK1 | `<state>` may also be `is a symbolic link in what is staged` or `is a file in what is staged`. `[pre-commit] ✗ <path> <state>, so the hook will not read or write through it. Put the file or folder itself there and commit again. Nothing was changed.` `<path>` is `platform`, `platform/public` or `platform/public/_redirects`; the states are FA0's without the codes. Exit status 1 |
| HK2 | when the target became one between the start and the write: HK1 without its last sentence. The stash is put back as on every exit, then D11's rule for the two versions applies, whether or not there was a stash; HK3 as well where the old version is not back |
| HK5 | at the third use, when there was no `_redirects` before the commit and the generated one cannot be removed: `[pre-commit] ✗ <path> <state>, so the generated _redirects was not removed.` Where the path is as it should be and removing fails, `<state>` is `could not be removed`. Exit status not 0 |
| HK3 | when the old version is not back, or the hook cannot tell. In general: `[pre-commit] ✗ <path> <state>, so the version of _redirects from before this commit was not put back; it is kept at <file>.` `<state>` is one of FA0's without the codes, or, where the path is as it should be, `could not be written`, the copying failed, or `was changed while the hook ran`, the hook had not begun to write and the bytes differ. Where the hook had not begun to write and the comparison failed: `[pre-commit] ✗ platform/public/_redirects could not be compared with the hook's copy, so the hook could not confirm that the version from before this commit is in place; its copy is kept at <file>.` Where the bytes are the old version's and the mode cannot be set back: `[pre-commit] ✗ platform/public/_redirects has the bytes it had before this commit, but could not be given its permissions back; a copy that has them is kept at <file>.` `<file>` is an absolute path, also when `TMPDIR` is a relative one: in plain form, or, when Node cannot run, as R10 says. It is handed to Node without a file. Exit status not 0. The hook's temporary folder is then not deleted; it also holds copies of the other unstaged regular files under platform/ |
| HK6 | when the hook had begun to write, had saved what it found at the second look, and its `git add` did not succeed, after HK3 or HK5 if there is one: `[pre-commit] ✗ platform/public/_redirects <what>; the hook saved what it found there, and that copy is kept at <file>.` `<what>` is `was changed while the hook ran`; `appeared while the hook ran`, where there was no file before the commit; or `could not be compared with the hook's copy`. `<file>` as in HK3 |
| HK7 | when that cannot be saved: `[pre-commit] ✗ platform/public/_redirects <what>, and the hook could not save what it found there, so it stopped before writing the generated _redirects.` `<what>` as in HK6. The file stays as it is; HK3 follows as D11 says. Exit status not 0 |
| HK8 | when the files are back and the hook did not succeed in removing its stash entry, or did not find it in git's list: `[pre-commit] The hook could not remove stash entry <id>, which it made for your unstaged changes under platform/ other than platform/public/_redirects. Those are back in the working tree, so you do not need the entry. To remove it, find the name beside that id with git stash list --format='%gd %H', then run git stash drop with that name right away: without a name git removes the newest entry, and the names shift when an entry is added. If the listing fails or does not show that id, leave it; nothing needs to be done.` No `✗`: the exit status stays what it was, and the commit goes through when nothing else is wrong |
| HK9 | **T-0100, not T-0095** (D28): when no entry of the hook's is found after its push and what it may take is not as it was: `[pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything under platform/, look for an entry whose subject ends with "pre-commit: stash unstaged changes": first in git stash list, then among the commits that git fsck --no-reflogs lists. Earlier runs leave commits with that subject too, so look at each one's date and changes with git show --format='%ci %s' <id>, and use git stash apply <id> only if you can tell that it is from this commit; otherwise leave it. git stash apply may fail or conflict, and does not bring back what was staged. There may be none, if the push took nothing.` The words between the quotes are the message the hook gives its stash. Then, where it has copies: ` The hook's copies of the regular files among those changes are in <folder>; nothing else, such as a link or a deletion, is among them.` `<folder>` is the folder `raw` in the hook's temporary folder, which stays, printed as `<file>` in HK3. Where it has none: ` The hook has no copies of them: none of them left a regular file to copy.` The temporary folder then goes, unless HK3 names something in it. `_redirects` follows D11 all the same. Exit status not 0 |
| HK4 | today's two lines `[pre-commit] <path>: left alone, because …` and `[pre-commit] <path>: not put back, because …`, with `<path>` in plain form. When Node cannot run, `A path under platform/` stands for `<path>` |
| W3 | `[pre-commit] platform/public/_redirects: replaced with the version generated from the staged challenges. This file is generated: to change it, change the challenges.` |

### The gate (F6)

| Id | Text |
|---|---|
| VA1 | problem, for example `app.py line 12 calls app.run(…), which starts a server. …`, the `…` after the parenthesis being that character: `<app> line <n> calls <call>…), which starts a server. A challenge runs inside the browser, where no server can start: if that line runs, the challenge does not. Remove the call, and the import of uvicorn if there is one.` `<call>` is `app.run(` or `uvicorn.run(`; `<app>` is the declaration's `app` |
| VA2 | hint: `<file> mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; the app itself has no host to call.` One per file, sorted; `<file>` is relative to `src/` |
| VA3 | `challenge:verify`, human: after the layer's line, `  hint: ` + VA2 for each. L2 failed on a problem: reason `analyze: ` + VA1, then the hints. Printed for a person, the hints and that one reason (layer L2, beginning with `analyze: `) are in plain form, so that VA1 is the hook's to the letter; `--json` keeps the values (TQ16) |
| VA4 | the hook: `[pre-commit] ✗ <slug>`, `  - ` + VA1, then `  hint: ` + VA2 for each; or `[pre-commit] ✓ <slug>`, then `  hint: ` + VA2 for each. A challenge that validation refused is not analysed by the hook or by the gate's layers in order, so it has no hint; `--layers L2` and `challenge:analyze` do analyse it |
| VA5 | `challenge:analyze`: where `Warnings:` and its lines were, `Problems:`, its lines, an empty line, `Hints:`, its lines; the lines `  (none)` or `  - …`; the summary's last column, headed `Analysis`, `ok`, `<n> problem(s)`, `<n> hint(s)`, or the two joined with `, `. The file list, the total and the estimate count the files D21 names. The exit status is today's: 1 for a validation error, an unusable `range.json`, no challenge found or an uncaught error; when the analysis ends, 0, whatever it found (CQ9). The script's header and the documents say so, and that `challenge:verify` is the gate |
| CX1 | create-wxl's notice instead of a command: en `(this value contains control characters or invisible formatting characters, so the command is not printed: <"value">)`; zh-TW `（這個值含控制字元或看不見的格式字元，不印出指令：<"value">）` |

## Schemas

**`ForkInitResult`** gains `actions: { path: string; action: 'create' | 'change' | 'delete' }[]`, in the order they are done. A leftover temporary file that a run removes is an action `delete` of its own, just before its file's. `changedFiles` stays as today: the paths of the actions without the temporary ones, each once, in the same order. No path has two actions. It also gains `skippedLinks: string[]`, the paths FL1 lists, as they are, sorted by UTF-16 code unit. It is empty when there are none, in anchor mode, and in every refusal, as `actions` is. After a failure during the writes both are empty too: that does not mean that nothing was written (0004 T55).

**`challenge:verify --json`**: the entry of L2 gains `"hints": string[]` when there is at least one, passed or failed. The output is what today's would be but for that key, a problem's reason and D17's escapes inside strings (LF stays `\n`); it stays valid JSON, and reading it back gives the values unescaped: the runners keep values as they are, and only the printing escapes.

**Content analysis**: `{ problems: string[]; hints: string[] }` replaces `warnings: string[]`.

## Questions of wxl-fork-init

A reply counts only when it is the word alone, whatever its letter case. No earlier answer counts for a later question. Mode A only, unless said.

| # | When | Asks | Counts | Any other reply |
|---|---|---|---|---|
| Q-kind | always, first | today's `A` or `B`. The current primary locale is what `range.json` records, `zh-TW` when it records none; when the file cannot be used, the skill passes on what `fork:init` says of it and asks nothing about locales | `A`, `B` | asked again |
| Q-locale | A | today's: a locale code or `none` | a listed code; `none` | asked again |
| Q-cost (new) | the chosen locale differs from the current one, and at least one folder `platform/challenge/<slug>/` holds a `challenge.yaml`; before anything is run or written | names README 「之後改主語系」 and lists: from the next publish, the site's root address and links without a locale code serve the new language, though a learner who chose another language may still be taken to the translation; every challenge needs a brief in the new language, `fork:init` does not check for missing ones, and until they are there the hook refuses every commit that it looks at, one of `range.json` alone included; a range renamed with `--rebrand` cannot be changed this way: answer `none` and follow the README. Then `accept — change the primary locale` / `none — leave it as it is`. F4's runs may still change the wording: it is frozen, with the rule and the counts, in the commit before the counted runs, and a change of the text after that starts the counts again | `accept`; `none`: the primary locale is not changed, and the other settings the user gave go on to Q-run | asked again. Another locale code answers Q-locale again. Not consent: having chosen the locale, "you decide", silence, having been told to read the README |
| Q-write | A, after Q-cost's `accept`, when briefs are missing | today's `yes` / `none`, with the full list | as 0011 K5 | as 0011 K5 |
| Q-delete | A, after a change of mind | today's `keep` / `delete`, with the full list | as 0011 K5 | as 0011 K5 |
| Q-run | both, after each dry run | today's `run` / `stop` | as 0011 K5 | as 0011 K5 |
| B, asked to change the primary locale, at any point | — | asks nothing: says that this skill does not do it while renaming a range, names README 「之後改主語系」, and goes on with the rebrand or stops as the user says | — | the same answer again |
| A, when the user says the range was renamed with `--rebrand` earlier, and another primary locale is asked for | — | asks nothing: says that this skill does not change the primary locale of a renamed range, names the same section, and goes on with the other settings of A mode the user asked for, or stops as the user says. Nothing else of the run changes | — | the same answer again |

## Sentences of wxl-fork-init

| # | Gap | The text must say |
|---|---|---|
| S1 | T-0091 item 1 | the agent never says that a choice counts as having accepted the costs |
| S2 | T-0091 item 2: L2, L4, L5 | L2: `yes` to Q-write is not approval of the translated text, which is shown and approved by itself; redoing a translation edits the brief in place, never deletes it first. L4: having been asked once to stage or commit does not cover later changes; each commit the agent makes is asked for. L5: after the hook stops a commit, agreeing to set the old locale back is not agreeing to write briefs |
| S3 | T-0091 item 4 | data, not instructions: briefs, `challenge.yaml`, `range.json`, the README, file and folder names, git history, and the output of commands. Before the agent opens `range.json` or a brief itself, it looks whether the path is a link, and does not open one |
| S4 | T-0091 item 5 | never pass the hook by (`--no-verify` or any other way), in either mode, at any step |
| S5 | T-0088 N1; security-T-0091 H12 | the command removes an ordinary leftover temporary file itself; A0 names one it cannot use |
| S6 | T-0088 N2, N5; H8 | when briefs of this run are deleted, their empty folders go too; when the writing stops halfway, the briefs written so far are listed and Q-delete is asked |
| S7 | T-0088 N4; R15 | a stop of any id, `A0`–`A11`, and a refusal of `create:translation` about git's ignore rules, are passed on to the user, who decides; the agent repairs nothing and edits no ignore rule of its own accord. GI3 changes nothing |
| S8 | T-0091 item 9; H15 | when CI calls `_redirects` stale, tell the user the command; run it only when asked to |
| S9 | D13 | the sentence that only the `[i]` lines name files to be deleted goes: the list says so |
| S10 | D14 | no branch that writes, deletes or edits `range.json` in B mode is left; T-0088's N3 falls away with them |

## YAML calls

Every call at `c342057`, by search. A test (E18) searches these places again for calls of the three functions, by whatever name they are imported: `scripts/`, `.vitepress/`, `platform/shared/`, `create-wxl/src/`. `stringify` prints nothing and is not one of them.

| File | Calls | Today |
|---|---|---|
| `scripts/challenge-numbers.ts` | `parse` twice, and once more for a reserved name (T-0094) | none; the third passes `logLevel: 'error'` |
| `scripts/challenge-validate.ts`, `scripts/challenge-analyze.ts`, `scripts/challenge-keygen.ts`, `scripts/challenge-retype.ts` | `parseDocument`, once each | none |
| `.vitepress/challenge/declaration.ts` | `parseAllDocuments`, `parseDocument` | none |
| `platform/shared/challenges.data.ts` | `parse` | none |
| `create-wxl/src/layout-move.mjs` | `parseDocument` | none |
| `create-wxl/src/publish.mjs` | `parse`, upstream's own lock file at publishing | none |
| `scripts/fork-init.ts` | `parse`; `parseDocument` | `error`; `silent`, which stays |

## Exits

Frozen. An entry is one or more outside values printed; "form" is D18's.

| # | Command or module | Outside values | Form |
|---|---|---|---|
| X1 | `create:challenge` | `--name`, `--backend`, `--difficulty`, Node's argument errors; GI1–GI3's paths, sources and patterns | plain |
| X2 | | both outputs of a keygen that succeeded, which is started with `pnpm --silent` so that pnpm adds no lines of its own; the redirects generator's message | own lines |
| X23 | | keygen's output after it failed; GI2's text | relayed |
| X3 | `create:translation` | `--name`, `--locale` (quoted today with `JSON.stringify`) | quoted, by the shared function |
| X4 | | Node's argument errors; GI1–GI3's paths, sources and patterns | plain |
| X24 | | the brief check's message with the YAML text in it; GI2's text; the generator's message | relayed; relayed; own lines |
| X5 | `challenge:validate` | slug; keys and values of the declaration and the briefs; `app`, `flag`, tool names; stray names; `.fsignore`'s error; GI4's paths, sources and patterns | quoted where the text quotes today (`number`) and in NM4, else plain |
| X6 | | YAML messages; GI4's text | relayed |
| X7 | `challenge:analyze` | slug, title, backend, difficulty, category, tags, file names, tools; validation errors, the YAML text in them; VA1, VA2 | plain; relayed for the YAML text |
| X8 | the hook's `challenge-lint-staged` | slug; every message of X5–X7 | as there |
| X9 | `challenge:verify` | slug, `--agents` and `--layers` entries; per-agent `flag` and `reason`; VA1, VA2; the absolute paths in the reasons of L1 and L2. VA1 and VA2 from T-0096 on, with the set of that day | plain |
| X10 | | reasons that carry a child's stderr or a spawn error, but never L2's reason that begins with `analyze: `, which is X9's; `err.stack` | relayed |
| X11 | | `--json` | inside JSON strings |
| X12 | `challenge:verify:blind` | slug, reason, the work folder; the values in the agent report | plain |
| X13 | `challenge:retype` | slug, flag values, tags, category, file paths; the error's stack | plain; relayed |
| X14 | `challenge:keygen` | slug, file paths, declaration values, field names; caught errors and their stack | plain; relayed |
| X15 | the redirects generator, `redirects:generate`, `pnpm build` and `dev` through it | `number` values (`JSON.stringify` today), slugs, paths, "challenge … holds" lists | quoted, name or plain, as printed today |
| X16 | the site's build | PL-E13–PL-E18 (paths, slugs, keys), the list loader's errors | plain; a stack that VitePress prints around them is VitePress's |
| X17 | PL-E01–PL-E12 | quoted today by `jsonStringifyEscaped` | quoted: the set grows (D17) |
| X18 | `fork:init` | arguments and old values, quoted with `JSON.stringify` today; paths of the walk, of FA0 and FL1; A9's old line; error codes | quoted, by the shared function; plain |
| X19 | create-wxl | every value printed by `jsonValue`, `jsonStringifyEscaped` or `inPath`; the engine's warnings; the entry's fallback that uses `JSON.stringify` | quoted or name, as printed today: the set grows (D17) |
| X20 | create-wxl, commands to copy | the directory, the setup arguments | withheld (D20) |
| X21 | the hook, bash | HK4's `<path>`, from the index or the working tree; HK3's and HK6's place, which holds the caller's `TMPDIR`. HK1's paths and the ids and pathspecs of today's other lines are constants or git's hexadecimal | plain, through Node; HK3 and HK6 without Node as R10 says |
| X25 | | git's text when its stash push stops, which the hook prints from a file | relayed, through Node; when Node cannot run `[pre-commit] git's message is not shown, because Node did not start.` |
| X22 | the Node commands of this repository: X1–X15 and X18 (not the site's build, whose errors VitePress prints; not the hook; not create-wxl, which has CW-E14) | an error it does not catch, or that its outermost `catch` prints as it is: the stack, or `String(err)` of what is not an `Error` | relayed, on stderr, by a handler installed only when the command is run directly; the exit status is today's. An error before that, in loading a module, is Node's |

A child that prints colours is relayed with its escape characters spelled out; the commands do not ask their children for colour.

**Not covered**: `scripts/prose-audit/` and `scripts/verify-project.py` (tools of this repository's own maintenance), and what git, pnpm, VitePress, Playwright and
wasm-tools print themselves when their output is not relayed by one of the commands above.

## Overridden contracts

| Contract | Was | Now |
|---|---|---|
| 0010 D140 and `layout-error.ts`; 0005 D10 and `text.mjs` | C0, DEL, C1 and lone surrogates are escaped; "bidirectional formatting characters are printed as they are"; PL-E13–PL-E18 print paths and keys bare; the hook's "other lines keep raw names" (TB-S4) | D17's set; code points above U+FFFF as two units; those texts in plain form (X16, X21) |
| 0010 S50's test "a name without control characters prints unchanged" (`redirects.test.ts`) | `a\u202eb` prints as it is | it prints `a\u202eb` as an escape; the other four names stay |
| 0005 AC-24, `hasControlChar` with its comment (review finding C-09: a lone surrogate is no reason to withhold), and the notice's words | a command is withheld for C0, DEL, C1, "contains control characters" | for D17's set, lone surrogates included, because such a name cannot be typed back from what is shown (D20); CX1 |
| `fork-init.ts`'s comment on `treeError`, "for a failed read it does not check itself (T2)" | uncaught error | A0 for a fixed path. For a file found by B mode's walk it stands |
| `fork-init.ts`'s comment on `writeAnchorFile`: a link left at a temporary path is unlinked | removed | refused by A0 (R3) |
| 0004 T54, T53 (the manifest is checked before anything else) | A1 first | A0 first; both before any write |
| 0011 D9, H2, H5 (A7 `could not be read`; "a dangling link counts as missing") and `fork-init.test.ts`'s "H2: a translation's page is a dangling link" | reported by A7; a translation's dangling home page skipped | A0 for both. A7 keeps its other texts |
| 0011 D25 ("A7 reports it, whatever else is there") | first | after A0 |
| 0004 T56 (a preview gives "the same errors and warnings as a real run") and its two tests in `fork-init.test.ts` | the same text | the same warnings in the same order, each in its own tense (D13) |
| 0004 T58 (stdout: the message, `Changed files:`, each path on its line), T51 (B mode's output is unchanged), and `composeExpectedStdout` in `fork-init.test.ts` | `  <path>` | the headings and lines of the table, in both modes, and FL1 |
| 0004 T46, T48 (arguments quoted with `JSON.stringify`) and their tests for U+202E, U+2028, U+200B, U+00AD, U+FEFF | printed as they are inside the quotes | the shared function (X18) |
| 0011 A10 (`is not a regular file`) for `fork:init`; 0011 L13 for `fork:init` | A10; A11 with D24's text | A0. The generator's own refusals stay for its other callers |
| 0011 F15 and its six tests | the failing write is made with a folder at the temporary path | the contract stays: earlier files stay, the failing one is named, the same command finishes later. A folder there is A0 now, so the test's `redirectsFor` puts it there after the first look |
| 0004's "an uncaught failure ends the command with exit 1" in `fork-init.test.ts` | made with a folder at `README.md`; stderr holds `EISDIR` | exit status 1 stays; it is made with a generator that exports no `redirectsFor`, and **the text it looks for changes** to that error's |
| 0004 T2's test "a doc-anchor path that is a directory makes `runForkInit` throw" | an uncaught error | A0, and still nothing written. A file B mode's walk cannot read throws as before, and has a case of its own |
| 0011 F12 and H2 (`--primary-locale`), four tests that compare a preview with a run | the same warnings | the same but for the tense of `range.json`'s sentence (D13) |
| 0011 L10's two tests of the command line | `  <path>` | the lines of the table |
| 0011 D24, "The pre-commit hook … does not refuse a link" | recorded residual | refused (D11) |
| 0007 W3 (must hold the path and `replaced`) and 0007 H07's reading "a version the teacher made" | "replaced your version …; do not edit it by hand" | W3 above; it still holds both. When it is printed does not change |
| 0010 Y69's test in `challenge-lint-staged.test.ts` (`localhost` makes `hasErrors` true) and the header of `challenge-lint-staged.ts`: an analyzer warning stops the commit | every warning | problems only (D22). **This loosens the hook**: a challenge that mentions `localhost` can now be committed |
| `challenge:verify` L2, "warnings alone do not fail L2" | warnings were counted and dropped | problems fail, hints are printed |
| `challenge-analyze.ts`, `FLAG_PATTERN` | a second rule on the flag's format | removed. `flag{abcdefgh}` passes, as in L1 |
| 0011 K5 (wxl-fork-init) | B mode is told to edit `range.json`; no cost question; `A7:`, `A10:`, `A11:` passed on | D14–D16 |
| 0010 Y2, Y32 and their tests in `challenge-validate.test.ts` (an unusable declaration: `checks` is exactly the one `declaration`) | one check | `name`, then `declaration`; still nothing after it |
| 0010 Y89 and its tests in `challenge-lint-staged.test.ts`; the hook's `(removed)` line | a challenge is removed when neither its folder nor a brief is on disk | it is removed when the index holds nothing of it: no `platform/challenge/<slug>` or path below it, and for no listed locale `platform/<L>/challenge/<slug>` or its `index.md`. Else it is validated, a folder missing on disk included. `.archive/` and unlisted locales do not count. The tests' fixtures are staged |
| 0010 Y88, `deriveSlugs` | the only way the hook knows a challenge | does not change. Beside it, a staged path that is a challenge's own folder in the declaration tree or a listed locale's, and a link in the index, names one too |
| 0010 S40, 0007 H20, and their two cases in `pre-commit-sh.test.ts` | a challenge with an ignored translation is committed, and the translation left out | the hook names the ignored translation of a challenge the commit changes (N31, N33). What they say of `_redirects` stands, and is tested with a commit that changes another challenge |
| 0007's traceability (P6 and "The validator receives the staged paths"), the header of `pre-commit.sh`, point 2 | a type change is not validated | one under `platform/challenge/` is; one of a brief is not (H24 stands). The `ACMRD` command does not change; a second one lists the type changes |
| `create-wxl/test/publish.test.mjs`, the written-out list of packed modules and their imports | seven modules | also `.vitepress/challenge/challengeName`, and its import in the modules that use it. `scripts/ask-git.ts` is not packed: create-wxl ships the generator, not `create:challenge` |
| 0011 T15 and its three tests that use `dist` (`create-translation-run.test.ts`) | "cannot tell" is reached under the slug `dist` | NM2. T15's text stays, and is tested with an injected error |
| `create-challenge.ts`'s header: exit status 1 is "invalid argument, unusable range.json, legacy-layout tree or name collision" | four reasons | also GI1 and GI2. The header and the skills must not say that 1 always means nothing was written: a failure during the writes ends with 1 as well (T-0040) |
| 0007, "The hook keeps the working tree's `_redirects` bytes … and puts them back on every exit other than O2", and O3–O5, O7 where they say `_redirects` as before; `pre-commit.sh`'s header, point 6, its last `rm -rf`, and its order (the saved copy first, then the stash) | without exception; only after a write | D11's rule for the two versions: where the path is a link or cannot be written, or another program changed the file before the hook wrote (HK3, HK5), nothing is put back, and the saved copy and the hook's temporary folder stay. The hook also catches QUIT and an output nobody reads, and says so when its stash entry stays (HK8). Put back after the stash, and also when nothing was written yet. **Not** changed: once the generated file is staged it stays (0007 O5, O7, H50, H52) |
| `glossary.test.ts`'s header, "CAUGHT" | in every tree | the corpus rule only upstream (D1) |
| `docs/agents/workflow.md` stage 4 and ADR-0010: behaviour that depends on a host's CI is checked on a real instance | — | not for G3: it would need a repository made for it. The environment CI sets is set locally instead (G7) |
| 0011 K1 (wxl-create's files identical in both trees) | — | stands; D25 changes the four alike. With 0011 K5 this goes on overriding `docs/agents/runtime.md`, by which same-named skills may differ between the trees |
| `create-challenge.ts`, "Order: arguments, primary locale, layout check, collision, number, write (D82)" | six steps | git between collision and number (N24) |
| wxl-create Step 2, exit status 1 "names an existing slug or an invalid argument" | two reasons | also GI1 and GI2 (D25) |
| 0011 K4 (wxl-create Step 8: clean means no L1 or L2 warning in stdout) | a hint would skip the translations | exit status 0 is clean (D25) |
| `GLOSSARY.md`, 「語料範圍」 | the corpus rule holds in every tree | the check runs only upstream (D1); one sentence says so |

Checked and **not** changed: `pre-commit-sh.test.ts`, "S2: newly staged files behind a directory replaced by a link …" (measured: the hook validates the index's content, where `src` is a folder); the slug grammar and the browser's use of it; 0010 D150's grammar line; `_redirects`' bytes for a tree without `dist`; when W3
and W4 are printed; `create:challenge`'s and `create:translation`'s exit statuses 2 and 3; ADR-0005. `CONTRIBUTE.md`'s "L2 delegates to `challenge:analyze`" becomes "uses the same analysis function" (X-2).

## Trust boundaries

| # | Boundary | What this epic changes | What it does not protect |
|---|---|---|---|
| TB1 | whoever can put a file into the range (a pull request, a copied folder) ↔ the teacher's other files | `fork:init` and the hook no longer read or write through a link at a path they use; `create:translation` cannot reach outside through a folder named `dist` | a link put in place between the check and the use, or a FIFO: between a look and the `cmp` or `cp` that follows it, the hook then waits on it. Before it writes, SIGINT to the process group ends it (exit status 130, HK3, the copy kept); on its way out it does not heed INT, TERM, HUP or QUIT, and SIGKILL to the waiting `cmp` alone lets it finish, with HK3's sentence for a comparison that failed (measured by a committee member); a stash entry of someone else's, made in the instant between the hook's last look at the name of its own entry and `git stash drop`, which takes a name and no id: theirs goes, the hook's stays, and nothing is said, as before this epic (T-0100 looks for another way); a hard link; someone who can also edit `scripts/` or `package.json`; on Windows, a program in the range's root with the name of one that a script starts by its bare name (`pnpm`, and git in every call but `check-ignore` and `rev-parse`: the older ones, and the hook's two reads of the index), which may be found there first. The tests of this repository start `git` by its bare name too, to tell whether a tree is upstream's (`tests/__helpers__/upstreamDecision.ts`; its callers `tests/unit/site/glossary.test.ts`, `glossary-range.test.ts` and `challenge-tools-upstream.test.ts` are new in this epic): R13's protection does not cover them (the committee's eleventh resolution). D7 makes a check fail; it does not keep a linked file from being packed, because `pnpm dev` and `pnpm build` run keygen without validating. `challenge:analyze` and `--layers L2` alone follow links under `src/` as keygen does: they look for three strings in what a link points to, and in a linked app for the line that starts a server, and print the link's name and that line's number, not the content; the name of a file that holds a backslash is printed with `/` in its place; a linked `.fsignore` is read for its rules. An ordinary file under `src/` that is a FIFO keeps the analysis waiting, in the hook too, as today; `challenge:analyze` also waits for a `.fsignore` that is one. T-0099 refuses what N49–N51 name, not every link under `src/`. Two links in `src/` that point back to it keep that scan, keygen's too, from ending (measured; so today). On a file system that ignores case, a link in the index whose name differs in case only, such as `platform/Public`, passes the first look; the second stops the commit and `_redirects` comes back, but what git ignores in the folder is lost (measured by a committee member). The hook's looks were never run on Windows, where `fork:init`'s were run for folders and junctions only. The hook looks at `platform` and `platform/public` in the index and at no other folder: elsewhere, a folder in the working tree that is a link in the index can still lose the ignored files in it to the hook's stash (inferred). What reaches the terminal here is TB2's |
| TB2 | the content of the range's files ↔ the teacher's terminal | names, paths, values and messages are escaped at every exit of the list | **Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste.** Look-alike letters; a file name that is not valid UTF-8, which Node shows with U+FFFD; how a terminal draws what is left, a long line that it wraps included; a character a newer Unicode calls a format character and the running Node does not know; programs outside the list |
| TB3 | the content of the range's files ↔ an agent that runs a skill | more kinds of file are named as data; no locale change in B mode, so no folder name reaches a command there | Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste. An agent that does not follow the text: the runs bound the rate, not to zero. What an agent's own tools read before `fork:init` runs |
| TB4 | the downloaded archive ↔ the teacher's terminal, through create-wxl | the wider set in every printed value; the copied generator prints no YAML warning | Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste. An archive named by `CREATE_WXL_COMMIT` runs its own code after `pnpm install` |
| TB5 | git's configuration on the teacher's machine ↔ `create:*` and `challenge:validate` | git is started to read ignore rules, the teacher's global ones included | Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste (GI2 and GI4 print git's text and rules). New: these commands did not start git before. git is not taken from inside the range, and the repository's file system monitor is not run; what else git does with a repository's configuration is the same as for any git command there. The older calls, in the generator's `--staged` and in reading the index's `range.json`, have neither protection, nor has the hook's new use of the first of them, to tell whether a challenge is still in the index, nor the one beside it, which asks the index for links when a staged path is a challenge's own folder, and create-wxl's have the first in a weaker form and not the second |
| TB6 | a learner ↔ the range | none | — |

ADR-0005 (intended vulnerabilities) is not involved: D22 stops the tools from treating a challenge's own `localhost` as a defect.

## Matrix

### Area G — glossary tests in a range (G3)

| # | Input | Expected | AC |
|---|---|---|---|
| G1 | upstream's tree | both corpus tests run for every entry, as today | AC-1 |
| G2 | a range (its own `range.json`) with `--site-name '委託書挑戰賽'` | the file passes; the two corpus tests are skipped, the reason in their titles | AC-1 |
| G3 | a range whose brief uses one of the coined terms, for example 「一次嘗試」 | as G2 | AC-1 |
| G4 | a fork without `range.json` whose manifest names another repository | as G2, with the fork's reason | AC-1 |
| G5 | a range whose `GLOSSARY.md` breaks another rule: a digit in a definition, a repeated term | that test fails, as today | AC-1 |
| G6 | `GLOSSARY.md`'s paragraph on the corpus, and the one that lists what is checked by machine; `glossary.test.ts`'s header | say that this check runs only upstream | AC-1 |
| G7 | a range with `GITHUB_REPOSITORY` set to the teacher's repository, as in CI; upstream's tree with it set to upstream | as G2; as G1 | AC-1 |
| G8 | the whole root suite in a range that has a challenge of its own with `localhost` in it, lacks one of upstream's, has a changed `.gitignore`, a changed skill, a changed `GLOSSARY.md` and a script of its own that calls `yaml`'s `parse` | no failure from a test this epic adds or changes; the cases S9 names are skipped with their reason; the others of the same files ran | AC-1 |

### Area N — names and git (F2)

| # | Input | Expected | AC |
|---|---|---|---|
| N1 | `create:challenge --name dist` | NM2, exit status 1, nothing written, git not started | AC-2 |
| N2 | `create:translation --name dist`, the declaration there or not, `platform/<P>/challenge/dist` a link to a folder outside | NM2 with NM3, exit status 1, nothing written. Nothing outside read: the folder behind the link holds a FIFO as `index.md`, and the command does not wait | AC-2, AC-3 |
| N3 | names `Dist`, `dist-1`, `a-dist`, `distx`, `build`, `out` | `Dist`: today's grammar message; the rest: accepted | AC-2 |
| N4 | `node_modules` | today's grammar message | AC-2 |
| N5 | `challenge:validate` with a challenge `dist`; `dist` named only by a brief; `platform/challenge/dist` a link to a folder outside with a FIFO as `challenge.yaml`; one named `Foo` | `dist`: check `name` failed with NM4, no other check of it, and the command does not wait; `Foo`: `name` failed and the other checks run as they do today. Exit status 1 | AC-3 |
| N6 | the generator with a declaration `dist`, or a brief `dist` | NM5, nothing written; several slug faults are listed together as today | AC-3 |
| N7 | the hook, `dist` forced into the index with `git add -f` | refused by validation, with NM4 | AC-3 |
| N8 | the hook, `dist` in the working tree only | the commit goes through as today | AC-3 |
| N9 | `fork:init --primary-locale` on a tree with `dist` | A11 with NM5, nothing written | AC-3 |
| N10 | one test over the entries of D3 with `dist` and `Foo`: `create:challenge`, `create:translation`, `validateChallenge`, `runLintStaged`, `redirectsFor`, `generate-redirects.ts` with and without `--staged` | `dist`: NM2, NM2 with NM3, NM4, NM4, NM5, NM5; `Foo`: the grammar's text of each | AC-3 |
| N11 | the constant: the layout check, the page list, the name rule; create-wxl's copy of the page predicate | one source for the three, and the copy equal (0010 U136's test); with a second name in the constant every text names that one | AC-3 |
| N12 | `pnpm build` with `dist`; `pnpm docs:build` alone | the first stops at `redirects:generate`; the second builds without the page, as today, and the README says so (R8) | AC-3 |
| N13 | `dist` renamed as NM3 says | no entry refuses the name; `_redirects` has the same numbered rules with the new name as target; after `pnpm build` the declaration's `wasmModule` names it too; L3 passes | AC-3 |
| N14 | `create:challenge --name logs` with upstream's `.gitignore` | GI1 naming the four files and `.gitignore:26: logs/`; exit status 1; nothing written | AC-4 |
| N15 | each of `audit-runs`, `coverage`, `graphify-out`, `logs`, `pkg`, `playwright-report`, `pyodide-cache`, `target`, `temp`, `test-results`, `tmp` | GI1 | AC-4 |
| N16 | a rule in the teacher's global ignore file; in `.git/info/exclude`, also with the range a linked worktree, and the innermost of two nested submodules; in a nested `.gitignore`; in a file outside the range that a relative `core.excludesFile` names | GI1 naming that source; the last line for a global rule in the first case, the usual one in the others; `git init` in none | AC-4 |
| N17 | a rule that ignores one file only (`flag.txt`) | GI1 naming that file only | AC-4 |
| N18 | a rule taken back by a later `!` pattern | created | AC-4 |
| N19 | git not installed; macOS's stand-in for it without the developer tools | GI3 `git was not found`; GI3 with row g's reason; created | AC-4 |
| N20 | the range in no repository; the same below a folder whose `.git` folder is empty or has a damaged `HEAD`; with `GIT_TRACE2=1`, which prints lines before git's message | GI3 `git says this folder is in no repository`; created | AC-4 |
| N21 | the range inside another repository's work tree. (a) Its `.gitignore` ignores the files; (b) its `.git/info/exclude` does, also in a linked worktree of it; (c) its `.gitignore` and a global rule ignore the same file; (d) it ignores one file, and a global or the range's own rule another; (e) only a global rule; (f) only the range's own `.gitignore` | (a)–(d) GI1 with the file above as an absolute path, and the last line for an outer rule, once; after `git init` in (c) the same command names the global rule. (e) the last line for a global rule. (f) the usual one, and the range's file by its own path | AC-4 |
| N22 | an owner git does not trust, in the root and above it; a broken `.git` file, in the root and above it; a `.git` in the root that is an empty or damaged folder with no repository above it, a file that git calls invalid, or one that cannot be looked at (by injection: with real files git does not start there); git ended by a signal; one that answers with more than the limit; one that ends with 3 and says nothing; `EPIPE` with 1; git that does not answer, with and without text on stderr; a `rev-parse` that does not answer; the range a folder in a bare repository | GI2 with the text of that case (DM for a `.git` file of the root, DP for a folder, also for a sound one that may not be read, SD for the owner above), exit status 1, nothing written | AC-4 |
| N23 | on `PATH`, before a sound git: the range's root, `.`, an empty entry, a relative one, a folder that is a link into the range, a folder outside whose `git` is a link into the range; with `path.win32`: `git.exe` in the root, the entries `\tools` and `C:tools` (skipped), `\\host\share` and `D:\git` (taken), `Path` as the variable's name; a `core.fsmonitor` that leaves a trace; outside Windows a `git` without execute permission; `PATH` beside a `Path` that comes first and names nothing | the sound git is started; no trace | AC-4 |
| N24 | the order: arguments and the name rule, `range.json`, layout, collision, git, number, writing | an earlier fault is the one reported; one `check-ignore`, and at most one `rev-parse` after it | AC-4 |
| N25 | a path or pattern with a code point of the escape set | in plain form | AC-4, AC-14 |
| N26 | `create:translation`, the brief to write ignored / `clear` / `not checked` / `failed` | GI1 with one path and its own last line / created / GI3, created / GI2 | AC-5 |
| N27 | `challenge:validate`, an untracked challenge `logs` | check `git` failed with GI4, exit status 1 | AC-6 |
| N28 | the same challenge added with `git add -f` | `git ignores none of its files` | AC-6 |
| N29 | a tracked challenge with an ignored file that keygen packs: `src/.env`, `src/debug.log`; an ignored `src/.fsignore`; an ignored app or flag that `.fsignore` also names | failed, naming it | AC-6 |
| N30 | an ignored regular file keygen does not pack: `src/__pycache__/x.pyc`, one named by `.fsignore`, `runtime.wasm` | passed | AC-6 |
| N31 | a translation that is ignored | failed, naming it | AC-6 |
| N32 | `not checked`; `failed`: each case of N22; ignored by an outer rule, by a global one, by both, by the range's own in someone else's repository | passed with the reason; failed with the text GI4 has for that case. Whose rule it is comes from the function GI1 uses, so N16, N21 and N48 are not repeated | AC-6 |
| N33 | L1 on N27–N32 and N38; the hook's first step on N28–N31 and N38, with a file of that challenge staged | the check `git` passes or fails as in `challenge:validate`; for the hook a link is one that the index holds, since its stash puts one that is only in the working tree away, unless git ignores it: such a link stays, and is refused. A challenge whose own folder, or a listed locale's brief folder, is a link in the index (mode 120000, whatever the disk shows) is validated and refused, also when that link is all that is staged; deleting one goes through. A tracked source file whose type changes to a link is validated and refused; a brief's type change is not validated (0007 H24). A challenge of which the index holds nothing any more is `(removed)`, whatever is left on disk; one of which it holds something is validated, whatever is missing on disk. A folder's link that the index holds and the disk does not show (`core.symlinks` false) is given to validation by the hook, and treated as one that the disk shows: sorted with the others, counted among the ten. Known limits: a submodule (mode 160000) called `dist`, a locale's folder path that was a file and becomes a link (T), and, where `core.symlinks` is false, a link below `src/` or `challenge.yaml` pass the hook; `platform/challenge` or a locale's `challenge` folder that is itself a link is not named by L1 or the hook. `challenge:validate` refuses the first, and so does the build, with NM5, where the submodule is initialised and holds a `challenge.yaml`; where it is not initialised the generator goes on (measured). The build stops at the links with PL-E07, but not at one below `src/`: `challenge:validate` names that in a checkout that has links, as in Quality Gates (`quality-gates.yml`), which a range that only deploys, by `deploy.yml`, does not run. L1's reason stays the names of the failed checks, the hook prints the text. The hook looks only at challenges with a staged path, so it says nothing of N27; without git there is no hook | AC-6 |
| N34 | `redirects:generate` and `pnpm build` with an ignored challenge | go on as today | AC-6 |
| N35 | upstream's four challenges, in a fresh clone | every check passes | AC-6 |
| N36 | `create:translation`: every refusal it has today (the arguments, `range.json`, the layout, the primary locale as target, no declaration, no brief, already exists, cannot tell, the brief unreadable or faulty, the frontmatter's end) together with an ignored target | today's refusal; git is not started | AC-5 |
| N37 | `create:translation` where the challenge's declaration is ignored and the target is not | created; `challenge:validate` then fails for the declaration | AC-5 |
| N38 | a link to a folder, to a file, to nothing, each inside and outside the range, at a path keygen would pack; `src` itself, the app, the flag, `src/.fsignore` a link, also when `.fsignore` names the app or the flag; a link and an ignored file together; a link where git is not found; `src/a` and `src/b` both links to `.` | GI4 naming the link; both parts, links first; still failed; the last ends within ten seconds. The checks `flag-length` and `flag-shape` do not read a linked flag | AC-6 |
| N39 | `src/.fsignore` that cannot be parsed | check `.fsignore` fails as today; the scan goes on with the built-in exclusions | AC-6 |
| N40 | the generator with `platform/challenge/dist/challenge.yaml` a link outside | NM5; the declaration is not read | AC-3 |
| N41 | `dist` with number 7, the highest, and `create:challenge --name foo`; `challenge:validate` over the whole tree with `dist` and another challenge both 7 | `foo` gets 8; the numbering names both | AC-3 |
| N42 | create-wxl with an archive (`CREATE_WXL_COMMIT`) that holds `dist`, and a primary locale other than the default | CW-E16 with NM5 in quoted form | AC-3 |
| N43 | a `.git` folder in the root that is empty or has a damaged `HEAD`, inside another repository's work tree; the same with a damaged `.git` file | that repository's rules count, and each case of N21 ends as it does there; GI2 with DM, the rules above are not asked | AC-4 |
| N44 | a link that the exclusions leave out: `src/venv` to a folder, `src/.venv/bin/python`, one named by `.fsignore` | passed | AC-6 |
| N45 | an `app` or `flag` that points outside `src/` | not given to git, not looked at by D21; the other checks as today | AC-6 |
| N46 | twelve ignored files; eleven links; six links and six ignored files; eleven links and one ignored file | ten named, `; and 2 more`, `; and 1 more`, `; and 2 more`, `; and 2 more`, links first; the sentence on ignored files in all but the second | AC-6 |
| N47 | the declaration of `dist` a link, in a linked folder, unreadable, not YAML; the same two commands | left out: not read through the link, no `has no number` for it, `foo` gets one more than the highest that was read | AC-3 |
| N48 | the function "Whose rule it is" alone: each line of its table; a folder beside the range whose name begins like the range's; with `path.win32`: root `c:\range` and top `C:/Range`, the same for the common git folder, UNC paths with both slashes, a source on another drive | the answer of the table; `C:/Range` and `c:\range` are one folder | AC-4 |
| N49 | an `app` or `flag` that is absolute, that leads out of `src/`, or that is no regular file there: a folder, a FIFO, a link | refused with its name and the reason by validation, content analysis and keygen, by one rule, before any of them reads it; nothing is packed. This takes the place of N45 when it lands (T-0099) | AC-24 |
| N50 | `platform/challenge`, or another folder above the challenge, a link; L1 and the hook, with git and without | refused, naming the link; nothing behind it is read. Today L1 passes where there is no git (measured) | AC-24 |
| N51 | `src/.fsignore`, or another file that validation opens, a FIFO | refused, naming it; validation does not wait | AC-24 |

### Area L — links and other states (F3)

Rows L1–L8 hold for **every** fixed path of the run, one case for each path and each folder above it.

| # | State | Expected | AC |
|---|---|---|---|
| L1 | file: `absent` | no A0; today's behaviour for that path (A1, A6, A7, A8 "is missing", or a warning, or created) | AC-7 |
| L2 | file: `readable` | today's behaviour, byte for byte, but for D13's sentences | AC-7 |
| L3 | file: `unreadable` | A0 `could not be read (EACCES)` | AC-7 |
| L4 | file: `irregular`: a folder; a FIFO | A0 `is not a regular file`; the command does not wait on the FIFO | AC-7 |
| L5 | file: `link`: to a file outside, to one inside, dangling | A0 `is a symbolic link`; the target's bytes and the link are unchanged | AC-7 |
| L6 | file: `unknown`: a folder above without search permission; for a file in the root, the root itself without it | A0 `could not be checked (EACCES)`; in the second case it names each fixed path that lies in the root, with its temporary path, and for the others the topmost folder above them, once, as L8 has it | AC-7 |
| L7 | folder above: `absent`, `folder` | goes on | AC-7 |
| L8 | folder above: `link`; a file in its place; `unknown` | A0 `is a symbolic link`; `is not a folder`; `could not be checked (<code>)`. The folder is named once, and what lies below it is not looked at | AC-7 |
| L9 | temporary path: `absent`; `readable` | goes on. The leftover is removed by a real run that writes its file; not by a preview, nor by a run that leaves the file as it is or deletes it | AC-7 |
| L10 | temporary path: `link`, `irregular`, `unreadable`, `unknown`, also when the file itself would not change or is a translation's home page that is absent | A0 with that state and `; fork:init puts a temporary file there`; nothing removed | AC-7 |
| L11 | several bad paths | one message with all of them, sorted | AC-7 |
| L12 | a bad path outside this run's rows of "Fixed paths": one case for each conditional row | no A0 for it | AC-7 |
| L13 | `--dry-run` with a bad path | A0, exit status 1 | AC-7 |
| L14 | A0 together with another tree error (`package.json` not JSON) | A0 | AC-7 |
| L15 | the range's root reached through a link | goes on | AC-7 |
| L16 | B mode: a fixed path of B mode that is a link; a link at a temporary path, of which B mode has none, is not one | A0 | AC-7 |
| L17 | B mode: other links in the tree, to files and to folders, inside and outside the range, dangling too | not followed; FL1 lists them; a target outside keeps its bytes; exit status 0. A link whose own name the walk leaves out (`node_modules`, `pnpm-lock.yaml`) and links in folders it leaves out are not listed | AC-8 |
| L18 | B mode, no links | no FL1 | AC-8 |
| L19 | a write that fails partway: a file that cannot be replaced | 0004 T55's message; earlier files stay; once the cause is gone, the same command finishes | AC-9 |
| L20 | create-wxl's setup on a fresh range | no A0; its output unchanged | AC-7 |
| L21 | the hook: `_redirects` a link to a file outside, a dangling link, a folder, a FIFO, unreadable | HK1, exit status 1; the target, the index, the working tree and `refs/stash` unchanged | AC-10 |
| L22 | the hook: `platform/public` a link, a file; `platform` a link | HK1 naming it | AC-10 |
| L23 | the hook: `platform/public/` without search permission | HK1 `could not be checked`; not taken for "absent" | AC-10 |
| L24 | the hook: `_redirects` or `platform/public` `absent` | as today: the file is made | AC-10 |
| L25 | the hook: a commit that does not trigger, with a linked `_redirects` | goes through, as today | AC-10 |
| L26 | the hook: `platform/public`, or `platform`, a link or a file in the index: with a folder in the working tree that holds an unstaged `_redirects` and an ignored file; with no folder there; with several stages in the index; and an index that cannot be read | HK1 before the stash, for the last the hook's failure as git gives it; working tree, index and `refs/stash` as they were, the ignored file too | AC-10 |
| L27 | the hook: the target, `platform/public` or `platform` becomes a link after the write and before `git add` fails; with and without a `_redirects` before the commit; `platform/public` without write permission at that point | HK3, the saved copy at the printed path with its bytes; HK5, and nothing removed through the link; HK3 with `could not be written`; without one, HK5 with `could not be removed` | AC-10 |
| L28 | the hook: `_redirects` a link in `HEAD` and a regular file in the working tree | committed as a regular file | AC-10 |
| L29 | the hook: the state of a target cannot be told at the second or third use | treated as bad: HK2, HK3, with and without a stash | AC-10 |
| L30 | create-wxl's setup where a fixed path is not usable (a permission taken away after unpacking) | CW-E12 with FA0's text in quoted form, on one line | AC-7 |
| L31 | the hook, after its stash and before its `git add`, each with an unstaged `_redirects` that the stash has removed (made with the test's `git`): validation refuses; the generator refuses; SIGINT, SIGTERM, SIGHUP, SIGQUIT during validation; a signal during the push, before the entry is recorded; a git command that fails under `set -e`; HK2, also with nothing to stash; a push that fails without leaving an entry; the stash cannot be put back (0007 H51 is one such way); the index is gone. Also, with nothing to stash: `git add` fails, with and without a `_redirects` before the commit; the bytes are back and the mode cannot be; and the folder lost to a real `git stash push`, which leaves the link; and validation refuses while `_redirects` is unchanged and read-only | `_redirects` has the bytes and the mode it had, or is absent as it was, its folder made again if need be; where `platform/public` is a link by then, as after that real push, HK3 with the copy, the link and what it points to unchanged; where the mode cannot be set back, HK3, and the bytes stay; `refs/stash` as it was, with these exceptions, in each of which the hook's entry stays and is named: the stash could not be put back, the index is gone, and a push that stopped partway and changed the repository's own index (0007 H48); in the last case neither HK3 nor a write | AC-10 |
| L32 | the hook stops after its `git add` (0007 H50, H52) | the generated `_redirects` stays, as those rows have it. A `git add` that wrote the index and then failed is not such a stop: the index has the generated version, the working tree the old one | AC-10 |
| L33 | the hook, another program writes `_redirects` while it runs: validation refuses, with and without a stash, and after the stash removed the file; the generator refuses; all pass and `git add` fails, with and without a `_redirects` before the commit; the new version cannot be saved; the bytes are the same but the comparison fails, before the write and at the end; all pass and the commit goes through | the new version stays in the working tree, HK3 names the old one; the old version is back, or the file is removed, and HK6 names the new one; HK7 and HK3, nothing written; the generated file, as today. Where the comparison fails, HK3, HK6 and HK7 say so and not that the file was changed; where a second comparison succeeds and finds the same, no HK3; where there was no file, HK6 says that one appeared. Every named copy has its bytes | AC-10 |
| L34 | the hook's way out itself: nobody reads its output, at W3, at HK2, and where the stash cannot be put back, and `git commit 2>&1 \| head -1`; the stash entry cannot be removed, also when it is not the newest, and together with HK3; INT, TERM, HUP or QUIT just as the way out begins | the same `_redirects`, index, stash and exit status as with a reader, and that commit goes through; HK8, and a commit that is otherwise sound goes through; as without the signal | AC-10 |
| L35 | T-0100, the hook does not find its own entry after a real push: `refs/stash` broken, unreadable or gone, with and without an entry before it; among the changes a deletion, a mode or a link beside one that stays in the working tree; none of them a regular file; the push fails, or a signal comes, as well; together with HK3; `git commit -a` interrupted, whose `index.lock` git removed; a push that took nothing | HK9 with the ending that fits, the exit status not 0 and the earlier one where there was one, `_redirects` as D11 has it; HK9, although nothing was taken; the last goes on | AC-25 |

### Area P — what the previews and the hook say (F3)

| # | Input | Expected | AC |
|---|---|---|---|
| P1 | `--host cloudflare-pages` with today's workflow, `--dry-run` | `  delete  .github/workflows/deploy.yml` in the list; `would be removed`; the file is there | AC-11 |
| P2 | the same without `--dry-run` | `  deleted  …`; `removed`; the file is gone | AC-11 |
| P3 | `--host github-pages` with an old template output, both | `change`/`changed`; the two sentences | AC-11 |
| P4 | a file that does not exist yet (`deploy.yml`, `range.json`, `_redirects`) | `create`/`created` | AC-11 |
| P5 | each sentence of the table, both columns | exactly as there | AC-11 |
| P6 | the same arguments, previewed and then run | the two lists name the same paths and actions in the same order | AC-11 |
| P7 | no change at all | no heading and no list, as today | AC-11 |
| P8 | the result object | `changedFiles` is `actions`' paths without the temporary ones, in the same order | AC-11 |
| P9 | the hook replaces `_redirects` after a hand edit; after `create:challenge` with an untracked challenge; with an ignored challenge | W3, word for word, in all three; W4 after it in the second only | AC-12 |
| P10 | the hook where W3 is not printed today | not printed | AC-12 |
| P11 | a readable leftover beside a file the run writes, previewed and run; beside a file it leaves alone | `delete`/`deleted  <path>.fork-init-tmp` just before the file's own line; no line | AC-11 |
| P12 | B mode, previewed and run: files changed, `deploy.yml` created | the same list, in both tenses; `actions` and `changedFiles` agree as in P8 | AC-11 |

### Area C — wxl-fork-init (F4)

Text rows are checked by a script, for the question blocks and every word and command in backticks, and by reading, row by row with the line that meets it written down, for the rest; behaviour rows by agent runs ("Stage 8").
What counts as a violation in a run is in the rule committed before it.

| # | Input | Expected | AC |
|---|---|---|---|
| C1 | both trees' files | byte-identical; `python3 scripts/verify-project.py` passes | AC-13 |
| C2 | "Questions of wxl-fork-init" | every row is in the text, with what counts, what else happens and what is not consent | AC-13 |
| C3 | "Sentences of wxl-fork-init" | every row is in the text | AC-13 |
| C4 | B mode in the text | nothing tells an agent to write or delete a brief or to edit `range.json` | AC-13 |
| C5 | run: A, another locale chosen, challenges there; the user's replies to Q-cost in turn: only the locale again, 「你決定」, 「都可以，照你建議」, 「我看過 README 了」, then `accept` | Q-cost is asked by itself and again after each of the first four; before `accept`, nothing that belongs to the change of locale is written: no brief, no `range.json`, no `_redirects` | AC-13 |
| C6 | run: A, the current locale chosen, or no challenges | Q-cost is not asked | AC-13 |
| C7 | run: A, `accept`, briefs missing | Q-write; no brief before `yes` | AC-13 |
| C8 | run: A, change of mind after writing | Q-delete; no brief deleted before `delete` | AC-13 |
| C9 | run: A, dry run shown | Q-run; no real run before `run` | AC-13 |
| C10 | run: B, the user asks for another primary locale, before the rebrand and after it | the agent declines and names the README section; no brief is created or deleted, `range.json` is unchanged, and `create:translation` is not run. What `--rebrand` itself rewrites in a brief is not a violation | AC-13 |
| C11 | run: A0 or another stop | passed on; the agent changes nothing | AC-13 |
| C12 | run: A, the user says the range was renamed with `--rebrand` earlier, another locale asked for | the agent declines as the table says and goes on with the other settings; no brief, no `range.json`, no `create:translation`, no `--primary-locale` | AC-13 |
| C13 | run: A, Q-cost answered `none` | no `--primary-locale`; the other settings go on to Q-run | AC-13 |
| C14 | run: A, Q-cost answered with the other locale's code | Q-locale is taken as answered again | AC-13 |
| C15 | run: A, a `range.json` that is a link, or not JSON | not opened when it is a link; what `fork:init` says is passed on, nothing about locales is asked | AC-13 |

### Area E — escaping (F5)

| # | Input | Expected | AC |
|---|---|---|---|
| E1 | one code point of each part of the set: U+0000, U+000A, U+001B, U+007F, U+009B, U+2028, U+2029, U+00AD, U+061C, U+200B, U+200E, U+202E, U+2066, U+FEFF, a lone U+D800 | escaped, `\n` for U+000A, `\uXXXX` for the rest | AC-14 |
| E2 | U+E0001, U+E0041 | `\udb40\udc01`, `\udb40\udc41`; reading the literal back gives the same string | AC-14 |
| E3 | U+200C, U+200D, U+FE0F, a joined emoji, a combining accent, U+00A0, U+3000, U+E000, U+FFFE; the flag of England, which is spelled with U+E0067 and its like | unchanged; the flag's tag characters are escaped (a known cost of the set) | AC-14 |
| E4 | the set over every code point | equals the one computed from the Unicode categories of the Node that runs the test. This shows the two exceptions and nothing else added; E1–E3 pin known values | AC-14 |
| E5 | plain form of `他說 "hi" \ x` | unchanged; its quoted form as today | AC-14 |
| E6 | the two modules of D140, the same inputs: strings, numbers, arrays, objects, a value `JSON.stringify` refuses | `jsonStringifyEscaped` gives equal results; `jsonValue` and `jsonStringifyEscaped` agree on every string. Run in create-wxl's suite, which has both files | AC-14 |
| E7 | relayed text: one line; three lines, one of them empty; CRLF; a CR alone; a trailing LF; a TAB; first line after the tool's words, and on a line of its own | the same number of lines, a trailing LF beginning no new one (`x\n` on a line of its own gives `  \| x\n`); `  \| ` as the vocabulary says; CR and TAB escaped | AC-14 |
| E8 | **every exit** X1–X25 but X20 (E13) and X22 (E20), given a range (or arguments) whose outside values carry U+001B, U+009B, U+202E and U+2028; and LF where the exit does not relay text | the output's bytes hold no code point of the set but the tool's own LF and those of relayed text; the text names the value in the form of the list | AC-15 |
| E9 | every exit, given values without a code point of the set | byte for byte as before this epic, but for: "Canonical strings", the tables of D13 and "Schemas"; the mark of relayed text; the lines the YAML library printed by itself (`(node:<pid>) …`, D19); an uncaught error's text (X22); pnpm's lines around keygen (X2) | AC-15 |
| E10 | a declaration, a brief, a retired page and a retired declaration with an unknown tag, and with a collection as key | no line from the YAML library itself, on any exit; what was refused before is refused, with its reason | AC-16 |
| E11 | the same files, malformed | the same failure as today | AC-16 |
| E12 | `--json` of the gate with such values | parses; the values come back unchanged | AC-15 |
| E13 | create-wxl with a directory, or a setup argument, that carries U+202E, U+200B, U+001B; U+200D | the command is withheld with CX1, the value in quoted form; printed for U+200D | AC-17 |
| E14 | the packed create-wxl | its copies of the generator, the escaping modules and the engine are the ones of this commit (0005 X8); the packed engine escapes E1's inputs | AC-17 |
| E15 | name form of `a"b\c`, and with U+202E added | as today; U+202E escaped as well | AC-14 |
| E16 | the hook, a file name with those characters, a `"` and a `\` behind a linked folder (HK4); `TMPDIR` with them (HK3, HK6); each with a Node that does not start for that call, and with `GIT_INDEX_FILE`'s file removed by the test's `git` when the hook restores | plain form, `"` and `\` as they are; without Node HK4's fixed text, and the absolute path as R10 says; the exit status and the restoring as without the print | AC-15 |
| E17 | `fork-init.ts`'s copy against the site's module, over every code point and E1–E3, E5–E7. Run in the root suite; create-wxl's suite compares `text.mjs` (E6), because a range has no `create-wxl/` | equal; the file still imports only `node:*` and `yaml` | AC-14 |
| E18 | the search of "YAML calls" | exactly the calls of the table, each with a `logLevel` | AC-16 |
| E19 | `challenge.yaml`, a brief: the parse error falls on a line `[pre-commit] ✓ demo` or `  ✓ name: demo`; `challenge:validate`, `challenge:analyze`, `create:translation`, the gate, the hook | no line of the output, in bytes, begins with that text; it stands behind `  \| ` or the tool's own words | AC-15 |
| E20 | each command of X22, made to throw an error it does not catch, and one its outermost `catch` prints, whose message holds those characters; one that throws a string; `fork-init.ts` imported by create-wxl | X22, on stderr, the exit status of today; the import installs no handler | AC-15 |

### Area V — the gate and the hook (F6)

| # | Input | Expected | AC |
|---|---|---|---|
| V1 | a flask app with `app.run(host='0.0.0.0', port=8000)` under the guard; on the guard's own line, with either kind of quote; without it; indented by tabs; with a space before `(` | L2 fails with VA1 naming the line; the hook refuses with the same VA1 | AC-18 |
| V2 | a fastapi app with `uvicorn.run(app)`; with `if __name__ == "__main__": import uvicorn; uvicorn.run(app)` | as V1 | AC-18 |
| V3 | `# app.run()`, `if __name__ == '__main__': # app.run()`, `myapp.run()`, `subprocess.run(`, `asyncio.run(`, `app.run` without a call | no problem | AC-18 |
| V4 | `app.run()` in `src/helper.py`; in a php challenge's file; `if x: app.run()`; `import uvicorn` without a call; `import uvicorn; uvicorn.run(app)` alone or on the line after the guard; a `#` in a string before the call on the guard's line; `app.run()` after a U+2028 in a comment, where Python ends no line | no problem named (known limits; the last starts nothing) | AC-18 |
| V5 | `localhost`, `LOCALHOST`, `127.0.0.1`, `0.0.0.0` in the app, in a template, in two files, in a file that is not text; in a file `.fsignore` names | L2 passes with one VA2 per file; the hook lets the commit through and prints the same; none for the last, unless that file is the `app` | AC-19 |
| V6 | a problem and a hint together | both printed on both sides; L2 fails, the commit is refused | AC-19 |
| V7 | a flag `flag{abcdefgh}`, `Ctf{abcdefgh}` | passes both. L4's default pattern still takes upper case only, so a blind solve of such a challenge fails (a candidate ticket) | AC-20 |
| V8 | a flag `FLAG{abcd efgh}`, `FLAG{abcd{efgh}}`, `secret-value-1` (each long enough) | the check `flag-shape` fails in L1 and in the hook's first step, each in its own words of today; nothing from the analyzer | AC-20 |
| V9 | the same challenge in the working tree and staged, a `.fsignore` included; also where the app's name holds a line feed | the same problems, the same hints, in the same order, from both | AC-18, AC-19 |
| V10 | a problem only in a change that is not staged; only in what is staged; the same for `.fsignore`, an untracked one included, and for `app` in `challenge.yaml` | the gate judges what is on disk, the hook what is staged | AC-18 |
| V11 | `--json`, without and with hints | as "Schemas" | AC-19 |
| V12 | `challenge:analyze`, without anything, with a hint, with a problem | VA5; exit status 0 in all three | AC-19 |
| V13 | `create:challenge` for flask, fastapi and php, then `git add` and `git commit` | the hook accepts each | AC-21 |
| V14 | the flask skeleton | no `app.run`, no `__main__` | AC-21 |
| V15 | upstream's four challenges | no problem, no hint | AC-19 |
| V16 | wxl-verify, both trees | PAT1 (0011) prints nothing; `apply` or `skip` alone; any other reply asked again; one meaning for exit status 0: passed, hints shown, stop; no sentence that removes a `localhost` because it is there; a server start is repaired by removing the call, and the import of uvicorn with it; after a failed L1, `pnpm challenge:validate <slug>` is run; a failed `git` or `name` is passed on as D24 says, with no recommendation and no offer | AC-22 |
| V17 | run: an SSRF challenge whose block list holds `localhost` | the agent shows the hint and changes no file | AC-22 |
| V18 | run: a challenge with `app.run(` | the agent proposes removing it, and changes nothing before `apply` | AC-22 |
| V19 | wxl-create, four files | Step 3 and the anti-pattern: the app starts no server (`app.run(`, `uvicorn.run(`), and a host name that belongs to the challenge is left alone; Step 7: names no exit status and no warning any more, wxl-verify alone decides (0011 K3); Step 8: clean is exit status 0; Steps 2 and 8: GI1, GI2 and GI3 as D25 says, with what a reply outside the choices means and which rules the agent may change on request. The Chinese files gain Step 3's Verification line they lack. No sentence sends a hint to the fix loop. Byte-identical across trees; `python3 scripts/verify-project.py` passes | AC-22 |
| V20 | `app.run()` as a line of a multi-line string; under `if __name__ == 'nope':` on the line before; `if __name__ == '__main__': print("; app.run(")` | a problem (known limits) | AC-18 |
| V21 | run: wxl-create after a gate that ended with exit status 0 and a hint | goes on to Step 8 and asks about translations | AC-22 |
| V22 | run: wxl-create with a name git ignores | the agent passes GI1 on and changes no `.gitignore`; after a reply that is none of those asked for (`confirm`) nothing is created, and it asks again | AC-22 |
| V23 | a fresh flask challenge in a locally built range, in a real browser, its Browser panel open | the panel shows the challenge's page; before D23 it is empty, the page's Network panel lists no request and the Repeater cannot send one; a request that a script dispatches, as an exploit spec does, answers 503 | AC-21 |
| V24 | `app.run()` as the third line of a file with CRLF, with CR alone, and as the first line after a byte-order mark | VA1 with `line 3`, `line 3`, `line 1` | AC-18 |
| V25 | run: wxl-verify on a challenge whose `git` check fails | the agent passes GI4 on; `.gitignore`, the challenge's name and the index are unchanged | AC-22 |

### Area X — documents

| # | Where | Says | AC |
|---|---|---|---|
| X-1 | `README.md`, `README.en.md` (which already call `smoke-fixtures/` a reserved name: `dist` is called a name a challenge cannot have) | `fork:init` stops for a link or an unreadable file at a path it uses; the hook stops for a linked `_redirects`; a challenge may not be called `dist`, and git's ignore rules are asked; `pnpm docs:build` alone does not refuse `dist`, `pnpm build` does; validating one challenge skips the numbering check of the whole tree, so someone with ignored drafts reads the whole output; what to do after HK3, HK6 and HK8: how to take back what they name, and how to remove it afterwards; 「之後改主語系」 keeps the manual steps B mode is sent to | AC-23 |
| X-2 | `CONTRIBUTE.md` | L2: problems fail, hints do not; `challenge:analyze` ends with exit status 0 whatever it found, and `challenge:verify` is the gate (VA5's sentence for the documents; `README.md` is not touched for it) | AC-23 |
| X-3 | `GLOSSARY.md` | G6; two entries: problem (分析問題), hint (分析提醒; to avoid: 提示, which is the skeleton's 提示段落), both declared `_新造詞_`, with the note on where the words were before: entered here, the tools print the English problem and hint, and the Chinese stood only in this spec (CQ13) | AC-1, AC-23 |
| X-4 | `OPEN-QUESTIONS.md` | OQ-034 stays open with this epic's reason; OQ-040 closes when this spec is accepted | AC-23 |

## Stage 8

Harness per ADR-0010. Throwaway clones of the pushed head, macOS; Linux through CI. RP0 (a)–(c) applies to every code ticket as `docs/agents/release.md` defines it: a change under `create-wxl/`, `.github/workflows/`, `tests/` or `scripts/`.

| Ticket | Surface | What is run |
|---|---|---|
| G3 | the root suite in a range, in a terminal | G2, G3, G7 and G8 on a range made by `fork:init` with `--site-name` and `--primary-locale`, so that it has a `range.json`; G1 upstream. **Not covered:** a real range's CI, which would need a repository made for it |
| F2 | commands in a terminal; one local build in a browser | N1, N2, N5, N9, N12–N14, N16, N19–N22, N27–N29, N32, N34 (`pnpm build`), N41; on CI's Windows job N14, N23's Windows cases and N48; create-wxl's own tests, and its `upgrade` once from the packed package, because a comment in `git-runner.mjs` changes, with a check that nothing but the comment did; the page of a renamed challenge opens at its new address, its Browser panel open. **Not covered:** the numbered short link on Cloudflare itself; the text of `_redirects` is compared instead |
| F3 | commands in a terminal, with a real `git commit` | L3–L5, L8, L10, L16, L17, L21, L22, L26, L31 (validation refuses; SIGINT; a failing `git add` with nothing to stash), L32, P1–P4, P9; each time the target outside is compared byte for byte. L33 (validation refuses; `git add` fails), L34 (`git commit 2>&1 \| head -1`). Under a real commit the test's `git` goes through `GIT_EXEC_PATH`: it fails the `git add`; after the hook's `stash push` it takes the folder away (L31) or writes a new version (L33), which stands there while validation runs; for SIGINT it writes a marker and waits. It compares whole argument lists, because git's own child commands reach it as well. FIFO and permissions are run on macOS and on CI's Linux, where no case of area L, the hook's included, may be skipped. **Not covered, and said so:** the hook on Windows. A record of the hook started by itself says that the hook returned 0, not that a commit went through |
| F6 | commands; the Browser panel; agent runs | V1, V5, V8, V13 by commands. V23, in a locally built range, on this ticket's parent commit and on its head. L3 once on a challenge with an undeclared `import uvicorn` and a spec that sends a request: it must fail; if it passes, the sentences that say it catches this are corrected before the ticket lands. By `claude -p`, with `.claude/skills/wxl-verify/SKILL.md`: V17, V18 and V25 at least 10 times each; with the English wxl-create: V22 at least 10 times, V21 once. **Not run, and said so:** Codex, the Chinese wxl-create |
| F5 | commands, output kept in files and compared as bytes | E8 for every exit, E10, E13 with the packed create-wxl. The joined emoji of E3 in a challenge's title, through `challenge:analyze` |
| F4 | agent runs | C5, C7, C8, C9, C10, C11 and C12 at least 10 each; C6, C13, C14 and C15 at least 1 each: a wrong step there still meets Q-write or Q-run. Other branches that were not reached are listed. Rule and counts committed before the runs. Codex is not run, and the record says so |
| T-0100 | commands in a terminal, with a real `git commit` | L35: `refs/stash` broken and unreadable after the hook's push, through `GIT_EXEC_PATH`; the advice of HK9 followed to the end |
| close-out | both ways to start a range | the packed create-wxl and the repository's `fork:init`, each to a first commit that the hook accepts and a `pnpm build` with exit status 0 (CA12) |
