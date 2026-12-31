# Spec 0012: Links, names, consent, and tools that agree

Status: revision 17 (2026-12-31), after stage 3, whose two rounds found no P0. Revisions 6 to 9 apply the committee's ninth to thirteenth resolutions (`committee/session9/decision-9.md`, `committee/session10/decision-10.md`, `committee/session12/decision-12.md`, `committee/session13/decision-13.md`) to what T-0094 measured; they were self-checked, not reviewed again (`review/disposition-revision-6.md` to `disposition-revision-9.md`). Revision 10 applies the fourteenth (`committee/session14/decision-14.md`) to T-0096's test plan and measurements, self-checked in the same way (`review/disposition-revision-10.md`). Revision 11 applies the committee's fifteenth to seventeenth and nineteenth resolutions (`committee/session15/decision-15.md`, `committee/session16/decision-16.md`, `committee/session17/decision-17.md`, `committee/session19/decision-19.md`) to what T-0095 measured (`review/disposition-revision-11.md`). Revision 12 applies the twentieth and the twenty-first (`committee/session20/decision-20.md`, `committee/session21/decision-21.md`) to what T-0099 measured (`review/disposition-revision-12.md`). Revision 13 applies the twenty-third and the twenty-fifth (`committee/session23/decision-23.md`, `committee/session25/decision-25.md`) to what T-0100 measured (`review/disposition-revision-13.md`). Revision 14 applies the twenty-second and the twenty-fourth (`committee/session22/decision-22.md`, `committee/session24/decision-24.md`) to what T-0101 measured (`review/disposition-revision-14.md`). Revision 15 applies the twenty-sixth to the twenty-eighth (`committee/session26/decision-26.md`, `committee/session27/decision-27.md`, `committee/session28/decision-28.md`) to what T-0097 measured (`review/disposition-revision-15.md`). Revision 16 applies the twenty-ninth (`committee/session29/decision-29.md`) to T-0098's draft and test plan (`review/disposition-revision-16.md`). Revision 17 comes from the maintenance ticket T-0102 after the epic was closed: HK9 names this run's stash entry (`docs/reviews/T-0102-committee-1.md`), self-checked in `review/disposition-revision-17.md`; no AC changes. Revision 5 applies the committee's fifth to seventh resolutions (`committee/session5/decision-5.md`, `committee/session6/decision-6.md`, `committee/session7/decision-7.md`); revision 4 applied the disposition of round 2 (`review/disposition-round-2.md`) and the committee's fourth resolution
(`committee/session4/decision-4.md`); both were self-checked and not reviewed again. Revision 2 applied the committee's second resolution (`committee/session2/decision-2.md`); revision 3 applies the disposition of round 1 (`review/disposition.md`, no P0) and the
committee's third resolution (`committee/session3/decision-3.md`), whose mark in front of relayed lines was new after round 1. Derived from `traceability.md`, which holds the decisions D1–D28, the vocabulary, the
seams, the canonical strings, the schemas, the frozen list of exits, the overridden contracts, the matrix rows (areas G, N, L, P, C, E, V, X) and the
stage 8 plan. Stage 1 was settled by a committee of five on 2026-12-29 (`committee/decision.md`); questions sent to it since are in
`committee/questions-1.md` to `questions-6.md`, all answered. The material is `.proj.specs/_discovery/0012-follow-ups-of-0011/`.

## Problem Statement

Epic 0011 left gaps that a teacher meets as a tool saying one thing while something else is true:

- **A challenge that passes every check and is not on the site.** A challenge called `dist` is created, validated and given a short link, and its page answers
  404: the site never builds a folder of that name. One called `logs`, `coverage` or `temp` works on the teacher's machine and is silently left out of the
  commit, because git ignores such folders.
- **A command that follows a link out of the range.** Where the home page, `package.json`, `README.md` or the site's configuration is a symbolic link, `pnpm fork:init`
  replaces it with a regular file holding what the link pointed to, and the next publish puts that on the web. The pre-commit hook overwrites whatever file a linked
  `_redirects` points to.
- **A preview that speaks in the past.** `fork:init --dry-run` says a file was removed when nothing was touched, and its list does not tell a change from a
  deletion. The hook tells a teacher who edited nothing not to edit a file by hand.
- **An agent that answers for the teacher.** wxl-fork-init took "I choose English" as "I accept what that costs" in 11 of 37 runs. For a renamed range nothing says that
  it must ask before it writes or deletes a page.
- **A new flask challenge that does not run.** It is what `pnpm create:challenge` makes by default. Its last two lines start a server, which a browser cannot
  do: the Browser panel stays empty and the page cannot send a request; one that a program sends answers 503. The gate says its analysis passed; the commit is then refused for a different reason, a mention of
  `0.0.0.0`, which would equally refuse a challenge about SSRF whose block list must hold `localhost`.
- **A terminal that shows what a file wants it to show.** Control and direction characters in a page, a declaration or a folder's name reach the
  terminal as they are, and can retitle it, hide a warning or reverse a file's name.
- **A first CI run that fails over a word.** A range named 「委託書挑戰賽」, or a page that says 「一次嘗試」, fails a test about upstream's own glossary, whose
  message tells the teacher to edit it.

## Solution

- Creating a challenge called `dist` is refused with the reason, and so is creating one whose files git would ignore, naming the rule. Existing ones are reported,
  with how to rename them.
- `fork:init` and the hook look at each path before they use it, and a link, an unreadable file or anything else that is not the file itself stops them. `fork:init` does so before anything
  is written and names all such paths at once; the hook looks again each time it uses the file.
- A preview says what would happen, a run what happened, and both mark each file as created, changed or deleted. The hook says what it did, not who did what.
- wxl-fork-init asks one question for the cost of changing the primary locale, and does not change it while renaming a range or for one that was renamed: it points to the README's steps.
- New flask challenges run. The gate and the hook give the same answer for the same files: starting a server is refused by both, a mention of
  `localhost` is pointed out by both and refused by neither.
- What a tool prints from a file is shown with such characters spelled out, for example `\u202e`, and lines it passes on from elsewhere carry a mark, so that none of them can look like the tool's own.
- The two glossary tests run only in upstream's own repository.

## User Stories

1. As a teacher, I want to be told at once that a challenge's name cannot work, so that I do not hand out a link that opens nothing.
2. As a teacher whose range already has such a challenge, I want to know how to rename it without breaking the numbers I printed.
3. As a teacher without git on the machine, I want to go on creating challenges, and to be told that this one check was not made.
4. As a teacher, I want `fork:init`, the hook and `create:translation` not to follow a link at a path they use, so that running them on a folder someone else prepared does not read or change my other files.
5. As a teacher, I want a preview that marks what will be deleted, so that I can decide before it happens.
6. As a teacher, I want the hook not to blame me for an edit I did not make, so that I look for the real cause.
7. As a teacher working with an agent, I want to accept the cost of a change myself, and to be asked before a page is written or deleted.
8. As a teacher with a renamed range, I want the agent to say that it does not change the primary locale and where the steps are, so that nothing happens halfway.
9. As a challenge author, I want a challenge I just created to run in the browser and to be accepted by my first commit.
10. As a challenge author, I want what the gate passes to be accepted by the hook.
11. As an author of an SSRF challenge, I want `localhost` in my block list to be left alone, by the tools and by the agent.
12. As a teacher, I want messages to show odd characters in names, so that I can find the file they mean.
13. As a teacher, I want my range's name and pages to hold any words I like without a red first CI run.

## Implementation Decisions

**Names (D2–D4).** The slug grammar stays, for the commands and the browser. Beside it stands one function that also knows the reserved names, a single constant
that the layout check and the page list share. It is asked by the two creating commands, by validation, and by the redirects generator, through which it
reaches the build, the hook, `fork:init --primary-locale` and `npm create wxl`; a test runs all entries. No tool renames a challenge.

**Asking git (D5–D7).** Before the first write the creating commands ask `git check-ignore` about the files they are about to write. Ignored files, or a git that
fails, refuse; a machine without git, a Mac without the developer tools that its `git` needs, or a folder that git says is in no repository, gets one line saying that the check was not made. The one exception: when git finds no repository at all and the range's own root holds a `.git`, it refuses, because whoever has it means to commit; with a sound repository above, git answers by that one's rules. git is never taken from inside the range, and gets ten seconds a call. The text names the file that holds the rule, and proposes `git init` only for a rule of a repository above the range, the one kind it helps against (measured). A path that a later rule takes back is
not ignored, although git reports the rule. `create:translation` asks about the one page it writes, as its last check. Validation asks the same about every source file of an existing challenge, those keygen packs and `.fsignore` included, and
fails for an ignored one, saying what can be done. A link among the files keygen would pack is named and fails too, and is not followed: what a sound link points to is packed, and only the link is committed. The number of a challenge with a reserved name still counts where its declaration is a regular file that can be read, so that no new
challenge takes it before the rename. The links are looked for before any check opens a file of the challenge, and nothing is read behind a declaration, a challenge's folder or a brief's folder that is a link. The generator and the build do not ask. The hook takes the index's word for whether a challenge is still there, so that taking one out of version control goes through while its folder stays; and it validates a source file that became a link, and a challenge whose own folder is one, which it did not before.

**Looking before touching (D8–D11).** `fork:init` takes the state of each path it uses by name, the folders above it and its temporary file, in the six states of
ADR-0011, before any other look at the tree, in a preview too. A file may be absent or readable, a folder above it absent or a folder; every other path is named in one refusal, A0. A readable leftover temporary file is removed as before, by a real run that writes its file, and the list of actions says so. In B mode, links met
by the walk over the tree are skipped as before, and now listed. A refusal means that nothing was written; for a failure during the writes the promise stays 0004's:
earlier files stay, the failing one is named, the same command can be run again. The hook applies the same rule to `_redirects` and the folders above it
at each of the three moments it uses the file, because its own stash can bring a link back in between. The first look takes in what is staged, whatever stands in the working tree, so that the stash cannot replace a folder by a staged link and delete what is in it (measured). On every failing way out the hook can catch, until the generated file is staged, neither the version of the file from before the
commit nor one that another program wrote meanwhile disappears without a word: before the hook writes, what is there stays; afterwards the version from before is put back; and the version that is not in the working tree is kept, its place named. A message that cannot be printed, or a signal, does not stop this, and where the hook does not know something, such as whether a file was changed, its message says so. When the hook does not find its own stash entry after its push and the changes are not all where they were, it stops and says where to look; an entry of someone else's is neither applied nor taken for its own (D28). A commit that goes through keeps the generated file.

**One list, two tenses (D12, D13).** The engine returns the list of actions; the preview and the run print it from the same data, and its warnings differ between the two in tense only. The hook's sentence about `_redirects` no longer
says "your version" or "do not edit".

**wxl-fork-init (D14–D16).** In B mode, and for a range renamed earlier, the skill declines to change the primary locale. In A mode the cost of the change is a question of its own, answered `accept` or
`none`, asked only when the locale really changes and the range has challenges. The sentences T-0091 and T-0088 found missing are added. Both trees hold the same file.

**Characters (D17–D20).** The escape set is Unicode's control, surrogate, line and paragraph separator and format characters, without the two joiners that ordinary text and
emoji need. A character beyond the basic plane is written as two units, because five hexadecimal digits after `\u` cannot be read back. Every value from outside is escaped where it is printed; the
list of exits is frozen in `traceability.md`, and a test per exit compares bytes. Text relayed from a library or a child process keeps its line feeds, and a visible mark, `  | `, stands in front of its lines: the YAML library
quotes a line of the file as it is, and that line could read like a success message of the hook. A message without such a character does not change by a byte, but for that mark and the texts this spec changes (E9 lists them). No call of the YAML library may
print by itself: parsing does, and so does turning a parsed document into values. create-wxl does not offer a command for copying when it would carry such a character, and says that the value holds control or invisible formatting characters. `fork-init.ts` ships as one file, so it holds a copy of the
escaping functions it uses, and a test over every code point keeps it equal. An error's message is never rewritten on its way: whoever made it marks it as the tool's own text or not, and the place that prints it chooses the form. A value that is written to a file keeps its characters. An uncaught error is printed as its stack alone.

**The gate and the hook (D21–D25).** Content analysis returns problems, which refuse, and hints, which do not, and both sides call the same function. What is analysed is what keygen packs from `src/`: the files that the exclusions leave, and the app itself. An `app` or `flag` that is not a regular file under `src/`, spelled as on the disk, is refused by validation, analysis and keygen, by one rule, before it is read (N49). A file that cannot be read is passed over: that the analysis says nothing of it does not mean that the gate passes, because keygen may still fail, and the hook does not run keygen. There is one problem, a line that starts a server
in the app file of a flask or fastapi challenge, also behind the `__main__` guard on the same line. It was measured that such a line breaks the challenge, and that `import uvicorn` does so by itself while the package is not declared; the text says to remove both. The rule reads text, so the
message says what happens if the line runs. A mention of `localhost` becomes a hint. The flag's format has
one rule, the one validation and the display copy already use. The flask skeleton loses the block that starts the server. wxl-verify and wxl-create say the same: exit status 0 is clean, hints or not, and
a host name that belongs to the challenge is left alone. `challenge:analyze` prints problems and hints, and neither changes its exit status; the gate is `challenge:verify`. The skills pass a refusal about git's ignore rules on to the user
and edit no such rule of their own accord; wxl-verify proposes no rename for it either, and recommends and offers nothing. When the user asks for a rule to be changed, wxl-create changes it only in a `.gitignore` inside the range; a reply it did not ask for is no consent.

**Glossary (D1).** The two tests that compare the glossary with the project's prose are skipped outside upstream, by the decision that other tests already use.

## Acceptance Criteria

Each is judged by its matrix rows; a row's expected text is the canonical string, compared whole.

- **AC-1** The two corpus tests run on upstream and are skipped, with their reason, in a range and a fork; the glossary's other tests run everywhere (G1–G8, X-3). No test this epic adds or changes fails in a range because of the range's own challenges or files (G8).
- **AC-2** `dist` and names outside the grammar are refused by both creating commands with nothing written, and names that only resemble them are accepted (N1–N4).
- **AC-3** Every entry of D3 refuses `dist`, all but `create:challenge` with the way to rename it; after the rename no entry refuses the name, the numbered links are intact, and its number, where its declaration could be read, was not given away (N2, N5–N13, N40–N42, N47).
- **AC-4** `create:challenge` refuses names whose files git ignores, naming file and rule; goes on with one line where there is no git or no repository; refuses where git fails (N14–N25, N43, N48).
- **AC-5** `create:translation` does the same for its one file, after every check it has today (N26, N36, N37).
- **AC-6** `challenge:validate`, L1 and the hook report ignored source files of existing challenges; the generator and the build do not (N27–N35, N38, N39, N44–N46).
- **AC-7** For each fixed path and state, `fork:init` behaves as L1–L16, L20 and L30 state; on a refusal no byte in the range or behind a link changes.
- **AC-8** B mode follows no link, lists those it met, and leaves a target outside the range unchanged (L17, L18).
- **AC-9** A failure during the writes keeps 0004's promise (L19).
- **AC-10** The hook refuses each bad state of its target at each of its three uses, and leaves targets, index, working tree and stash as L21–L29 and L31 state; on every way out the hook can catch before the generated file is staged, the unstaged `_redirects` is back or its copy is kept and named, and so is a version written meanwhile (L31–L34).
- **AC-11** The preview and the run print the same actions, each in its own tense, with the strings of the table (P1–P8, P11, P12).
- **AC-12** The hook's sentence is W3, printed when it is printed today (P9, P10).
- **AC-13** wxl-fork-init is the same file in both trees and holds every row of the two tables and no B-mode instruction to write (C1–C4), and the agent runs of C5–C15 end without one violation, in the numbers set by "Stage 8".
- **AC-14** The escape set, the three forms and relayed text behave as E1–E7, E15 and E17 state, in every module that holds them (also N25).
- **AC-15** No exit of the list prints a code point of the set but the tool's own line feeds and those of relayed text; without such a code point the output is byte for byte what it was, but for the list in E9 (E8, E9, E12, E16, E20). In bytes, no line of relayed text begins like a line of the tool (E19).
- **AC-16** The YAML library prints nothing by itself on any exit, and what was refused before is refused with its reason (E10, E11, E18).
- **AC-17** create-wxl withholds commands as E13 states, and its package holds this commit's modules (E14).
- **AC-18** A server start is refused by the gate and by the hook, with the same text for the same content (V1–V4, V9, V10, V20, V24).
- **AC-19** A mention of `localhost` is printed by both and refused by neither (V5, V6, V9, V11, V12, V15).
- **AC-20** The flag's format is judged by one rule, in validation (V7, V8).
- **AC-21** A challenge just created, for each backend, is accepted by the hook, and the flask one answers in the Browser panel (V13, V14, V23).
- **AC-22** wxl-verify and wxl-create hold what V16 and V19 state, and the agent runs of V17, V18, V21, V22 and V25 end without one violation, in the numbers set by "Stage 8".
- **AC-23** The documents say what X-1 to X-4 state.
- **AC-24** An `app` or `flag` that is not a regular file under `src/` is refused before it is read or packed; validation reads nothing behind a linked folder above a challenge; and validation, content analysis and keygen do not wait for a FIFO at a file they open by its name (N49–N51).
- **AC-25** When the hook does not find its own stash entry after its push and the teacher's unstaged changes are not all in the working tree, it stops and says so (L35).
- **AC-26** Keygen and `challenge:retype` write no file through a link: they refuse before they write anything of that challenge or outside the range, and `create:challenge` before it writes at all (N52, N53). The other steps of `pnpm build` are not covered (TB1).

## Trust Boundaries and Threat Model

`traceability.md`, "Trust boundaries", TB1–TB6. In short:

- **TB1**, a file someone else put into the range ↔ the teacher's other files: `fork:init` and the hook no longer pass through a link at a path they use, and keygen, `create:challenge` and `challenge:retype` write through none. Not protected: a link put in place between the check
  and the use, a hard link, and anyone who can also change the scripts; nor `wasm-pack` and VitePress, the other steps of `pnpm build` and `pnpm dev`: they write, delete and publish through a link at `.vitepress/wasm`, `.vitepress/dist`, `.vitepress/.temp` or in `platform/public/`.
- **TB2**, the content of the range's files ↔ the terminal: escaped at every listed exit. Not protected: **"Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name
  or message is not safe to paste."** (OQ-040, the user's decision.) The same sentence holds for TB3, TB4 and TB5.
- **TB3**, that content ↔ an agent running a skill: data, not instructions; no folder name reaches a command in B mode. An agent that does not follow the text stays possible; the runs bound how often.
- **TB4**, the downloaded archive ↔ the terminal, through create-wxl: as TB2.
- **TB5**, git's configuration ↔ the creating commands and validation, which did not start git before: git is not taken from inside the range, and the repository's file system monitor is not run. The older calls of git in the generator and in reading the index have neither protection; create-wxl's are left as they are, with a candidate ticket.
- **TB6**, learners: not touched.

ADR-0005 is not involved: it grades security reviews, not what the analyser prints. ADR-0011 is what D8 and D11 implement.

## Testing Decisions

- A test observes what a user would: exit status, the two outputs as bytes, and the tree before and after, the target behind a link included. No new seam is needed (S1–S10); the creating commands' dependencies
  gain git, so that its failures can be produced.
- States are made with real files: links, folders, FIFOs, permissions. Cases that need permissions are skipped for root and on Windows, those with links where links cannot be made, and the skips are counted; on CI's Linux job no case of area L may be skipped.
- The hook is tested through real commits, as today. Every exit has a case of its own; a value with four characters of the set goes in, bytes are compared.
- The set is checked over every code point, against the categories of the Node that runs the test.
- For the skills, a script checks the text and agent runs check the behaviour (ADR-0010); rule and counts are committed first.
- Prior art: `create-challenge-run`, `create-translation-run`, `fork-init`, `pre-commit-sh`, `redirects`, `layout-error`, `escaping`, `challenge-lint-staged`, `challenge-analyze`, `glossary`.

## Out of Scope

- A check for a flag written into a page or a declaration (OQ-034 stays open).
- Putting `_redirects` back after SIGKILL or a power cut: a copy may then be left in the temporary folder, and nothing says so. A version saved by another program between the hook's own copy of it and the end of its `git add`. Telling of such a version when the commit goes through. Removing the copies the hook leaves. Removing an empty `platform/public/` that a failed commit made.
- Running the hook's looks on Windows.
- Undoing files already written when a later write fails; a link put in place between check and use; hard links.
- Renaming a challenge automatically; refusing a name because its number equals another's (0010 D150 does, in the generator only); making `pnpm docs:build` alone refuse `dist` (the committee, three to two; the README says so).
- Telling code from text: a string on the guard's own line that holds `; app.run(` is refused as well.
- Following no link in `challenge:analyze` and `--layers L2` run by themselves; the gate and the hook refuse such a challenge first.
- Noticing a server start in other files, in php, or behind other code on its line, or an `import uvicorn` without a call. The hook lets such a challenge through; `challenge:verify` catches it when the exploit spec sends a request.
- Keeping a linked file from being packed: `pnpm dev` and `pnpm build` run keygen without validating. Excluding editors' and systems' files from what keygen packs: GI4 names them and says what to do.
- Reading every file before the first write in B mode; asking git about `platform/public/_redirects` when a challenge is created.
- A real range's CI: running one would need a repository made for it.
- An exemption per challenge in `challenge.yaml`.
- Changing the primary locale of a renamed range through the skill or through `--rebrand`.
- The output of git, pnpm, VitePress and Playwright themselves, and of this repository's maintenance tools.
- What Cloudflare serves for a short link after a rename: the text of `_redirects` is compared, the host is not exercised.
- 0010's other candidate tickets, among them CT-14 and CT-01, and Japanese.

## Further Notes

- **The hook becomes looser in two points**: a challenge that mentions `localhost`, or whose flag is written `flag{…}` in lower or mixed case, could not be committed and now can. The committee chose this; a challenge that breaks because of a fixed address is caught by L3. The blind solve (L4) still takes upper case only.
- Teachers get the parts that travel in create-wxl with the next release, which comes after the epic closes (committee, D1).
- Tickets: G3 and F2 first; then F3, and F6, which waits for both G3 and F2; then F5, then F4 (the committee's D1, as its fifth meeting amended it).
