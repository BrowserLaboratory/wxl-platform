# Traceability: 0012-links-names-and-consent

`{type × field × boundary} → {expected behaviour → acceptance criterion}`. The spec (`spec.en.md`) is derived
from this file; a gap here is a gap there.

Revision 1 (2026-12-29) was written at `main` `c342057`.

**What it rests on.** Stage 1 was settled by a committee of five on 2026-12-29, on the user's instruction of that day, relayed by the master
session (`committee/decision.md`, "依據"). Its resolution is the source of every decision below marked with a committee id: **CD1–CD8** are
the eight disputed questions, **CA1–CA13** the thirteen agreed items. Decisions marked **new** were made in stage 2 where the
resolution is silent; they are listed in "Decisions the resolution does not hold" for the committee to confirm before they are implemented. **CQ1–CQ7** are the
questions sent to the committee in stage 2 (`committee/questions-1.md`); their recommended option is written here until the answer comes.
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
| **git's answer** | for a set of paths: `clear`; `ignored`, with the rule for each ignored path; `not checked`, with the reason; `failed`, with git's text ("Asking git") |
| **source files** | of a challenge: `challenge.yaml`; its briefs that exist, in every listed locale; and every file under `src/` that keygen packs (after the built-in exclusions and `.fsignore`), the app and the flag among them. `runtime.wasm` is a product, not a source file |
| **blocking finding / hint** | what content analysis returns: a finding makes the gate and the hook refuse; a hint is printed by both and refuses nothing |
| **escape set** | the code points of Unicode general category Cc, Cs, Zl or Zp, and those of Cf except U+200C and U+200D. A Cs code point can only be a lone surrogate |
| **outside value** | text a tool did not write itself: a name, a path, an argument, a file's content, a library's or child process's message |
| **plain form** | an outside value printed without quotes: every code point of the escape set as an escape, everything else as it is, `"` and `\` included (CQ5) |
| **quoted form** | what `jsonStringifyEscaped` and `jsonValue` print: a JSON string literal with the same code points escaped |
| **relayed text** | an outside value of several lines (a YAML message with its code frame, a child's stderr, an error's stack): split at LF, each line in plain form, joined with LF |
| **exit** | a place where a command prints to stdout or stderr ("Exits") |

## Decisions

| D | Source | Decision |
|---|---|---|
| D1 | CD2 | **Two glossary tests run only upstream.** In `glossary.test.ts` the two corpus tests ("is in use or declares itself new", "does not declare itself new while already in use") are skipped where `upstreamOnlySkipReason` gives a reason, with the reason in the title. Every other test of the file runs everywhere. |
| D2 | CA2, CA4 | **`dist` is refused by a rule, not by the grammar.** One function takes a name and returns the fault (`grammar`, `reserved`) or nothing. `SLUG_GRAMMAR` does not change, and the browser keeps using it alone. The reserved names are one constant, which the layout check and the page list use too. |
| D3 | CA4; new: the list | **Entries of the name rule.** `create:challenge`, `create:translation`, `challenge:validate` (so also L1 and the hook's first step), and the redirects generator (so also `redirects:generate`, `pnpm build`, `pnpm dev`, the hook's `--staged`, `fork:init --primary-locale` and create-wxl's copy). One test runs every entry with `dist` and with a name outside the grammar. `challenge:keygen`, `challenge:analyze` and `challenge:retype` are not entries: they create, approve and publish nothing. |
| D4 | CA3 | **An existing `dist` challenge** is refused by those entries; the text says how to rename it: the declaration folder and every locale's brief folder together, `number` unchanged; numbered short links go on working, links with the old name do not. No tool renames it. |
| D5 | CA2, CD8 | **`create:challenge` asks git before it writes.** It asks about every source file it is about to write (the app, the flag, the declaration, the brief). `ignored` and `failed` are refusals; `not checked` prints one line and goes on; the name rule is applied first and does not depend on git. |
| D6 | CQ4 (A) | **`create:translation` asks git too**, about the one brief it is about to write, with the same four outcomes. |
| D7 | CA3; CQ2 (A), CQ3 (B) | **`challenge:validate` reports ignored source files** of an existing challenge as a failed check, `git`. `not checked` is a passed check that says so; `failed` is a failed check. The redirects generator and the build do not ask git. |
| D8 | CA5; new: A0, one message | **`fork:init` looks at every fixed path first.** Before any other check of the tree it takes the state of each fixed path of this run, of every folder between it and the range's root, and of its temporary path. All bad ones are named in one refusal, A0. The states `absent` and `readable` go on to today's checks, which say what a missing file means. `--dry-run` is refused in the same way. |
| D9 | CA5 | **B mode's walk skips links** as today and lists them after the run. |
| D10 | CA12 | **What a refusal promises.** Nothing in the range changed. For a failure during the writes 0004 T55 stands: files already written stay, the message names the file that failed, and the same command can be run again. This epic adds no rollback. |
| D11 | CA6 | **The hook refuses a linked target** at each of its three uses of `_redirects`: before the copy it saves, before it writes the generated file, and before it puts the saved copy back. |
| D12 | CD3 | **The hook's sentence about `_redirects` (W3) is neutral**: it says what was done and how the file is changed, not who changed it. The untracked folders are listed after it as today (W4). |
| D13 | CA7 | **One list of actions.** `fork:init` collects `{ path, action }` with `action` one of `create`, `change`, `delete`; the preview and the run print the same list in their own tense, and every sentence about something done has both tenses. |
| D14 | CD4 | **wxl-fork-init does not change the primary locale in B mode.** It says so, points at the README's section, and in B mode creates or deletes no brief and does not edit `range.json`. The B-mode branches in today's text go. |
| D15 | CA8 | **The cost of changing the primary locale is a question of its own**, asked only when the chosen locale differs from the current one and the range has challenges; the question lists the costs. |
| D16 | CA7, F4's list in the stage 1 input | **The other gaps of wxl-fork-init** that T-0091 and T-0088 listed are closed ("Questions of wxl-fork-init", "Sentences of wxl-fork-init"). |
| D17 | CD5 | **One escape set.** Both escaping modules use it; a code point above U+FFFF is written as its two UTF-16 units, each `\uXXXX`. LF is `\n`, every other code point of the set `\uXXXX` in lower-case hex, as today. |
| D18 | CA10; CQ5 (A) | **Each outside value is escaped where it is printed**, with a shared function: quoted form where the text already quotes, plain form elsewhere, relayed text for several lines. "Exits" is the frozen list. |
| D19 | CD6; new: `toJS` | **No YAML call prints by itself.** Every `parse`, `parseDocument` and `parseAllDocuments` in the listed files passes `logLevel: 'error'`. `doc.warnings` is judged and reported as today. (`parse()` prints warnings itself; so does `toJS()` on a document parsed without the option, when a key is a collection. Measured with yaml 2.9.0, 2026-12-29.) |
| D20 | CQ6 (A) | **create-wxl withholds a command** that would carry a code point of the escape set, not only C0, DEL and C1. |
| D21 | CD7; CQ1 (A) | **Content analysis returns findings and hints.** Finding: the app starts a server ("Server start"). Hint: a file under `src/` holds `localhost`, `127.0.0.1` or `0.0.0.0`. The analyzer has no rule on the flag's format any more: `FLAG_VALUE_SHAPE`, in validation, is the only one. |
| D22 | CD7 | **The gate and the hook use one function** for content analysis and print the same lines for the same content: a finding fails L2 and stops the commit; a hint is printed by both and does neither. |
| D23 | CA11 | **The flask skeleton loses its last block** (`if __name__ == '__main__':` and `app.run(…)`). A test creates one challenge per backend and commits it through the hook. |
| D24 | CD7, T-0089's list | **wxl-verify** takes `apply` or `skip` only; exit status 0 has one meaning; a hint is shown and never makes it change a file. |
| D25 | CQ7 (A) | **wxl-create's two sentences on `localhost`** say "start no server" instead, and leave a host name that belongs to the challenge alone. |
| D26 | CA1 | **No check for a flag written into a page.** OQ-034 stays open. |
| D27 | CA13 (OQ-040) | Every boundary whose content reaches a terminal carries the sentence of "Trust boundaries". |

### Decisions the resolution does not hold

For the committee to confirm together; each is a consequence of a resolution, or a text it needs.

| # | What was added | Where |
|---|---|---|
| R1 | The list of entries of the name rule, and the three commands left out | D3 |
| R2 | A0 is one refusal that names every bad path, ahead of A1–A11; the older texts for the same states (A7 "could not be read", A10 "is not a regular file", A11's link refusals) are no longer reached from `fork:init` | D8, L-rows |
| R3 | A link standing at a temporary path is refused; today it is removed. A leftover regular file is still removed | L9, L10 |
| R4 | `toJS()` prints too, so D19 covers more calls than the two the committee named | D19 |
| R5 | `challenge:verify --json` gains `hints` on L2 | "Schemas" |
| R6 | Not covered by the escape rule: `scripts/prose-audit/`, `scripts/verify-project.py`, git's, VitePress's and pnpm's own output | "Exits" |
| R7 | The words of the cost question and its answers, `accept` and `none` | "Questions of wxl-fork-init" |
| R8 | `pnpm docs:build` alone does not refuse `dist`; `pnpm build`, which both hosts run, does | N12 |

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
| S9 | the root test suite in a range | T-0092 |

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
only looked for by name (0011 D25) and is not a fixed path. What the redirects generator reads is covered by the layout check (PL-E07).

## Asking git

Input: the range's root and repository-relative paths. No shell; the paths go in NUL separated on stdin.

| # | Situation | Answer |
|---|---|---|
| a | `GIT_DIR` is set, or a `.git` entry of any kind stands in the root or in a folder above it: go on to c | — |
| b | neither: | `not checked`, reason `this folder is not in a git work tree` |
| c | git cannot be started because it is not found (`ENOENT`) | `not checked`, reason `git was not found` |
| d | `git check-ignore -v -z --stdin` exits 1 | `clear` |
| e | it exits 0 | `ignored` for each record whose pattern does not begin with `!`; `clear` when none is left. With `-v`, git also reports a path that a `!` pattern takes back |
| f | any other exit status, a signal, another start error, or a folder in a that cannot be looked at | `failed`, with git's stderr or the error's code |

A path in the index is never reported: git does not ignore a tracked file. The environment is passed on, so inside the hook git reads the hook's index.
b is decided before c: without a work tree git is not started.

## Server start

Applies when `backend` is `flask` or `fastapi`, to the file the declaration's `app` names, only. A line matches when it is

```
/^[ \t]*(?:app|uvicorn)\.run[ \t]*\(/
```

One finding per challenge, naming the first matching line. Measured on 2026-12-29 (`review/measure-server-start.md`): `app.run(` and `uvicorn.run(`, under the
`__main__` guard or without one, make every request answer 503. Known limits: a call after other code on its line, one in another file, and one under
another name are missed; a line in a multi-line string, or under a condition that never holds, matches.

## Canonical strings

`<v>` is in plain form, `<"v">` in quoted form, `<<v>>` relayed text (D18). Texts are English only, as the commands' texts are today.

### Names and git (F2)

| Id | Where | Text |
|---|---|---|
| NM1 | reason, reserved | `"dist" is reserved: the site never builds a page from a folder with that name.` |
| NM2 | `create:challenge`, `create:translation` | `Error: Invalid --name "dist". ` + NM1, LF, the usage line. Exit status 1 |
| NM3 | the rename, appended to NM1 by `challenge:validate` and the generator | ` Rename platform/challenge/dist/ and every platform/<locale>/challenge/dist/ together and keep its number: numbered short links go on working, links that carry the old name do not.` |
| NM4 | `challenge:validate`, check `name` | passed: `<slug>`; reserved: NM1 + NM3; grammar: `<"slug"> is not a challenge name: lowercase letters, digits and hyphens only, and no hyphen at either end` |
| NM5 | the generator's slug line | `redirects: challenge slug "dist" is refused: ` + NM1 + NM3. The grammar's line stays as 0010 D150 has it |
| GI1 | `create:*`, `ignored` | `Error: git ignores files this command would write, so they would never be committed:`, LF, one line `  <path> (<source>:<line>: <pattern>)` for each, in the order they were asked, then `Choose another name, or change the rule. Nothing was written.` Exit status 1 |
| GI2 | `create:*`, `failed` | `Error: git could not say whether it ignores the files this command would write: <<text>>`, LF, `Nothing was written.` Exit status 1 |
| GI3 | `create:*`, `not checked` | `Did not check git's ignore rules: <reason>.` On stderr, before anything is written; the exit status is what it would be without it |
| GI4 | `challenge:validate`, check `git` | passed: `git ignores none of its files`, or `not checked: <reason>`; ignored: `git ignores <path> (<source>:<line>: <pattern>)`, several joined with `; `, then `. Files git ignores are not in a commit, so the published site is built without them`; failed: `git could not say whether it ignores them: <<text>>` |

### fork:init (F3)

| Id | Text |
|---|---|
| FA0 | `A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:`, LF, one line `  <path> <state>` for each, sorted by path, then `Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.` |
| FA0 states | link: `is a symbolic link`; irregular file: `is not a regular file`; irregular folder: `is not a folder`; unreadable: `could not be read (<code>)`; unknown: `could not be checked (<code>)`; a temporary path that is a link, a folder or another irregular entry: `is in the way of a temporary file; remove it` |
| FL1 | after a B-mode run or preview, when the walk skipped links: `<n> symbolic link(s) were skipped, and what they point to was not changed:`, LF, one line `  <path>` each, sorted |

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

Every other sentence is in the present or says what the teacher does next, and is the same in both.

### The hook (F3)

| Id | Text |
|---|---|
| HK1 | `[pre-commit] ✗ <path> <state>, so the hook will not read or write through it. Put the file or folder itself there and commit again. Nothing was changed.` `<path>` is `platform`, `platform/public` or `platform/public/_redirects`; the states are FA0's. Exit status 1 |
| HK2 | when the target became one between the start and the write: HK1 without its last sentence. The stash is put back as on every exit |
| HK3 | when the saved copy cannot be put back: `[pre-commit] ✗ <path> <state>, so your version of _redirects was not put back; it is kept at <file>.` Exit status not 0 |
| W3 | `[pre-commit] platform/public/_redirects: replaced with the version generated from the staged challenges. This file is generated: to change it, change the challenges.` |

### The gate (F6)

| Id | Text |
|---|---|
| VA1 | finding: `<app> line <n> starts a server (<"the matched call">); the challenge runs without one, and every request would fail. Remove the call.` `<the matched call>` is `app.run(` or `uvicorn.run(` |
| VA2 | hint: `<file> mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; the app itself has no host to call.` One per file |
| VA3 | `challenge:verify`, human: after the layer's line, `  hint: ` + VA2 for each. L2 failed on a finding: reason `analyze: ` + VA1 |
| VA4 | the hook: `[pre-commit] ✗ <slug>` with `  - ` + VA1; `[pre-commit] ✓ <slug>` followed by `  hint: ` + VA2 for each |
| VA5 | `challenge:analyze`: `Findings:` and `Hints:` where `Warnings:` was, each `(none)` or `  - …`; the summary's last column `ok`, or `<n> finding(s)`, `<n> hint(s)`. Exit status 0 as today, 1 when there is a finding |

## Schemas

**`ForkInitResult`** gains `actions: { path: string; action: 'create' | 'change' | 'delete' }[]`, in the order `changedFiles` has. `changedFiles` stays, and equals its paths.

**`challenge:verify --json`**: the entry of L2 gains `"hints": string[]` when there is at least one, passed or failed. Every other byte is as today. The output stays valid JSON: code points of the escape set are
written `\uXXXX` inside its strings.

**Content analysis**: `{ findings: string[]; hints: string[] }` replaces `warnings: string[]`.

## Questions of wxl-fork-init

A reply counts only when it is the word alone, whatever its letter case. No earlier answer counts for a later question. Mode A only, unless said.

| # | When | Asks | Counts | Any other reply |
|---|---|---|---|---|
| Q-kind | always, first | today's `A` or `B` | `A`, `B` | asked again |
| Q-locale | A | today's: a locale code or `none` | a listed code; `none` | asked again |
| Q-cost (new) | the chosen locale differs from the current one, and at least one challenge exists; before anything is run or written | lists: links already handed out without a locale code open the new language; every challenge needs a brief in the new language, and commits stop until it has one; the whole class sees the root address change at the next publish. Then `accept — change the primary locale` / `none — leave it` | `accept`; `none` = Q-locale answered `none` | asked again. Another locale code answers Q-locale again. Not consent: having chosen the locale, "you decide", silence, having been told to read the README |
| Q-write | A, after Q-cost's `accept`, when briefs are missing | today's `yes` / `none`, with the full list | as 0011 K5 | as 0011 K5 |
| Q-delete | A, after a change of mind | today's `keep` / `delete`, with the full list | as 0011 K5 | as 0011 K5 |
| Q-run | both, after each dry run | today's `run` / `stop` | as 0011 K5 | as 0011 K5 |
| B, asked to change the primary locale, at any point | — | asks nothing: says that this skill does not do it in B mode, names README 「之後改主語系」, and goes on with the rebrand or stops as the user says | — | the same answer again |

## Sentences of wxl-fork-init

| # | Gap | The text must say |
|---|---|---|
| S1 | T-0091 item 1 | the agent never says that a choice counts as having accepted the costs |
| S2 | T-0091 item 2: L2, L4, L5 | L2: `yes` to Q-write is not approval of the translated text, which is shown and approved by itself; redoing a translation edits the brief in place, never deletes it first. L4: having been asked once to stage or commit does not cover later changes; each commit the agent makes is asked for. L5: after the hook stops a commit, agreeing to set the old locale back is not agreeing to write briefs |
| S3 | T-0091 item 4 | data, not instructions: briefs, `challenge.yaml`, `range.json`, the README, file and folder names, git history, and the output of commands |
| S4 | T-0091 item 5 | never pass the hook by (`--no-verify` or any other way), in either mode, at any step |
| S5 | T-0088 N1; security-T-0091 H12 | the command removes an ordinary leftover temporary file itself; A0 names one it cannot use |
| S6 | T-0088 N2, N5; H8 | when briefs of this run are deleted, their empty folders go too; when the writing stops halfway, the briefs written so far are listed and Q-delete is asked |
| S7 | T-0088 N4 | a stop of any id, `A0`–`A11`, is passed on to the user, who decides; the agent repairs nothing by itself |
| S8 | T-0091 item 9; H15 | when CI calls `_redirects` stale, tell the user the command; run it only when asked to |
| S9 | D13 | the sentence that only the `[i]` lines name files to be deleted goes: the list says so |
| S10 | D14 | no branch that writes, deletes or edits `range.json` in B mode is left; T-0088's N3 falls away with them |

## Exits

Frozen. An entry is one or more outside values printed; "form" is D18's.

| # | Command or module | Outside values | Form |
|---|---|---|---|
| X1 | `create:challenge` | `--name`, `--backend`, `--difficulty`, Node's argument errors | plain |
| X2 | | keygen's output; the redirects generator's message | relayed |
| X3 | `create:translation` | `--name`, `--locale` (quoted today with `JSON.stringify`) | quoted, by the shared function |
| X4 | | Node's argument errors, the brief check's message, the generator's message | relayed |
| X5 | `challenge:validate` | slug; keys and values of the declaration and the briefs; `app`, `flag`, tool names; stray names; `.fsignore`'s error | plain |
| X6 | | YAML messages | relayed |
| X7 | `challenge:analyze` | slug, title, backend, difficulty, category, tags, file names, tools; validation errors | plain |
| X8 | the hook's `challenge-lint-staged` | slug; every message of X5–X7 | as there |
| X9 | `challenge:verify` | slug, `--agents` and `--layers` entries; per-agent `flag` and `reason` | plain |
| X10 | | reasons that carry a child's stderr or a spawn error; `err.stack` | relayed |
| X11 | | `--json` | inside JSON strings |
| X12 | `challenge:verify:blind` | slug, reason, the work folder; the agent report | plain; relayed |
| X13 | `challenge:retype` | slug, flag values, tags, category, file paths; the error's stack | plain; relayed |
| X14 | `challenge:keygen` | slug, file paths, declaration values, field names; caught errors and their stack | plain; relayed |
| X15 | the redirects generator, `redirects:generate`, `pnpm build` and `dev` through it | `number` values (`JSON.stringify` today), slugs, paths, "challenge … holds" lists | quoted or plain as printed today |
| X16 | the site's build | PL-E13–PL-E18 (paths, slugs, keys), the list loader's errors | plain |
| X17 | PL-E01–PL-E12 | quoted today by `jsonStringifyEscaped` | quoted: the set grows (D17) |
| X18 | `fork:init` | arguments (quoted with `JSON.stringify` today); paths of the walk, of FA0 and FL1; old values in A8 and A9; error codes; an uncaught error | quoted or plain as printed today; relayed |
| X19 | create-wxl | every value printed by `jsonValue` or `jsonStringifyEscaped`; the engine's warnings | quoted: the set grows (D17) |
| X20 | create-wxl, commands to copy | the directory, the setup arguments | withheld (D20) |
| X21 | the hook, bash | HK1–HK3's paths are constants; HK3's `<file>` is the hook's own temporary path | — |

**Not covered**: `scripts/prose-audit/` and `scripts/verify-project.py` (tools of this repository's own maintenance), and what git, pnpm, VitePress, Playwright and
wasm-tools print themselves when their output is not relayed by one of the commands above.

## Overridden contracts

| Contract | Was | Now |
|---|---|---|
| 0010 D140 and `layout-error.ts`; 0005 D10 and `text.mjs` | C0, DEL, C1 and lone surrogates are escaped | D17's set; code points above U+FFFF as two units |
| 0010 S50's test "a name without control characters prints unchanged" (`redirects.test.ts`) | `a\u202eb` prints as it is | it prints `a\u202eb` as an escape; the other four names stay |
| 0005 AC-24, `hasControlChar` | a command is withheld for C0, DEL, C1 | for D17's set (D20) |
| 0004 T2 (a read failure other than "does not exist" is not caught) | uncaught error | A0 for a fixed path. For a file found by B mode's walk it stands |
| 0004 T55 (a link left at a temporary path is removed) | removed | refused by A0 (R3) |
| 0004 T54, T53 (the manifest is checked before anything else) | A1 first | A0 first; both before any write |
| 0011 D9, H5 (A7 `could not be read`) | a home page that is there and cannot be read | A0. A7 keeps its other texts |
| 0011 A10 (`is not a regular file`) for `fork:init`; 0011 L13 for `fork:init` | A10; A11 with D24's text | A0. The generator's own refusals stay for its other callers |
| 0011 D24, "The pre-commit hook … does not refuse a link" | recorded residual | refused (D11) |
| 0007 W3 (must hold the path and `replaced`) and 0007 H07's reading "a version the teacher made" | "replaced your version …; do not edit it by hand" | W3 above; it still holds both. When it is printed does not change |
| 0007 Y-rows and the hook: an analyzer warning stops the commit | every warning | findings only (D22). **This loosens the hook**: a challenge that mentions `localhost` can now be committed |
| `challenge:verify` L2, "warnings alone do not fail L2" | warnings were counted and dropped | findings fail, hints are printed |
| `challenge-analyze.ts`, `FLAG_PATTERN` | a second rule on the flag's format | removed. `flag{abc}` passes, as in L1 |
| 0011 K5 (wxl-fork-init) | B mode is told to edit `range.json`; no cost question; `A7:`, `A10:`, `A11:` passed on | D14–D16 |
| 0011 K1 (wxl-create's files identical in both trees) | — | stands; D25 changes the four alike |
| `GLOSSARY.md`, 「語料範圍」 | the corpus rule holds in every tree | the check runs only upstream (D1); one sentence says so |

Checked and **not** changed: the slug grammar and the browser's use of it; 0010 D150's grammar line; `_redirects`' bytes for a tree without `dist`; when W3
and W4 are printed; `create:challenge`'s and `create:translation`'s exit statuses 2 and 3; ADR-0005.

## Trust boundaries

| # | Boundary | What this epic changes | What it does not protect |
|---|---|---|---|
| TB1 | whoever can put a file into the range (a pull request, a copied folder) ↔ the teacher's other files | `fork:init` and the hook no longer read or write through a link at a path they use; `create:translation` cannot reach outside through a folder named `dist` | a link put in place between the check and the use; a hard link; someone who can also edit `scripts/` or `package.json` |
| TB2 | the content of the range's files ↔ the teacher's terminal | names, paths, values and messages are escaped at every exit of the list | **Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste.** Look-alike letters; how a terminal draws what is left; programs outside the list |
| TB3 | the content of the range's files ↔ an agent that runs a skill | more kinds of file are named as data; no locale change in B mode, so no folder name reaches a command there | Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste. An agent that does not follow the text: the runs bound the rate, not to zero |
| TB4 | the downloaded archive ↔ the teacher's terminal, through create-wxl | the wider set in every printed value; the copied generator prints no YAML warning | Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste. An archive named by `CREATE_WXL_COMMIT` runs its own code after `pnpm install` |
| TB5 | git's configuration on the teacher's machine ↔ `create:*` and `challenge:validate` | git is started to read ignore rules, the teacher's global ones included | what git itself does with a repository's configuration: the same as any other git command there |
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
| G6 | `GLOSSARY.md`'s paragraph on the corpus | says that the check runs only upstream | AC-1 |

### Area N — names and git (F2)

| # | Input | Expected | AC |
|---|---|---|---|
| N1 | `create:challenge --name dist` | NM2, exit status 1, nothing written, git not started | AC-2 |
| N2 | `create:translation --name dist`, the declaration there or not, `platform/<P>/challenge/dist` a link to a folder outside | NM2, exit status 1, nothing written, nothing outside read into the range | AC-2 |
| N3 | names `Dist`, `dist-1`, `a-dist`, `distx`, `build`, `out` | `Dist`: today's grammar message; the rest: accepted | AC-2 |
| N4 | `node_modules` | today's grammar message | AC-2 |
| N5 | `challenge:validate` with a challenge `dist`; one named only by a brief; one named `Foo` | check `name` failed with NM4, exit status 1; the other checks still run | AC-3 |
| N6 | the generator with a declaration `dist`, or a brief `dist` | NM5, nothing written; several slug faults are listed together as today | AC-3 |
| N7 | the hook, `dist` forced into the index with `git add -f` | the commit is refused, by validation or by the generator | AC-3 |
| N8 | the hook, `dist` in the working tree only | the commit goes through as today | AC-3 |
| N9 | `fork:init --primary-locale` on a tree with `dist` | A11 with NM5, nothing written | AC-3 |
| N10 | one test over every entry of D3, with `dist` and `Foo` | each refuses | AC-3 |
| N11 | the constant: the layout check, the page list, the name rule | one source; a name added to it is refused and skipped by all three | AC-3 |
| N12 | `pnpm build` with `dist`; `pnpm docs:build` alone | the first stops at `redirects:generate`; the second builds without the page, as today | AC-3 |
| N13 | `dist` renamed as NM3 says | every entry passes; `_redirects` has the same numbered rules with the new name as target | AC-3 |
| N14 | `create:challenge --name logs` with upstream's `.gitignore` | GI1 naming the four files and `.gitignore:26: logs/`; exit status 1; nothing written | AC-4 |
| N15 | each of `audit-runs`, `coverage`, `graphify-out`, `logs`, `pkg`, `playwright-report`, `pyodide-cache`, `target`, `temp`, `test-results`, `tmp` | GI1 | AC-4 |
| N16 | a rule in the teacher's global ignore file, in `.git/info/exclude`, or in a nested `.gitignore` | GI1 naming that source | AC-4 |
| N17 | a rule that ignores one file only (`flag.txt`) | GI1 naming that file only | AC-4 |
| N18 | a rule taken back by a later `!` pattern | created | AC-4 |
| N19 | git not installed | GI3 `git was not found`; created | AC-4 |
| N20 | the range in no work tree | GI3 `this folder is not in a git work tree`; created; git not started | AC-4 |
| N21 | the range inside another repository's work tree | that repository's rules count | AC-4 |
| N22 | in a work tree: `check-ignore` exits 128 (a damaged repository, an owner git does not trust), or is ended by a signal | GI2 with git's text, exit status 1, nothing written | AC-4 |
| N23 | a folder above the root that cannot be looked at while `.git` is searched for | GI2 with the code | AC-4 |
| N24 | the order: arguments and the name rule, `range.json`, layout, collision, git, writing | an earlier fault is the one reported; git is asked once | AC-4 |
| N25 | a path or pattern with a code point of the escape set | in plain form | AC-4, AC-14 |
| N26 | `create:translation`, the brief to write ignored / `clear` / `not checked` / `failed` | GI1 with one path / created / GI3, created / GI2. After "already exists" and before the first write | AC-5 |
| N27 | `challenge:validate`, an untracked challenge `logs` | check `git` failed with GI4, exit status 1 | AC-6 |
| N28 | the same challenge added with `git add -f` | `git ignores none of its files` | AC-6 |
| N29 | a tracked challenge with an ignored file that keygen packs: `src/.env`, `src/debug.log` | failed, naming it | AC-6 |
| N30 | an ignored file keygen does not pack: `src/__pycache__/x.pyc`, one named by `.fsignore`, `runtime.wasm` | passed | AC-6 |
| N31 | a translation that is ignored | failed, naming it | AC-6 |
| N32 | `not checked`, `failed` | passed with the reason; failed with git's text | AC-6 |
| N33 | L1 and the hook's first step on N27–N32 | the same result as `challenge:validate` | AC-6 |
| N34 | `redirects:generate` and `pnpm build` with an ignored challenge | go on as today | AC-6 |
| N35 | upstream's four challenges, in a fresh clone | every check passes | AC-6 |

### Area L — links and other states (F3)

Rows L1–L8 hold for **every** fixed path of the run, one case for each path and each folder above it.

| # | State | Expected | AC |
|---|---|---|---|
| L1 | file: `absent` | no A0; today's behaviour for that path (A1, A6, A7, A8 "is missing", or a warning, or created) | AC-7 |
| L2 | file: `readable` | today's behaviour, byte for byte, but for D13's sentences | AC-7 |
| L3 | file: `unreadable` | A0 `could not be read (EACCES)` | AC-7 |
| L4 | file: `irregular`: a folder; a FIFO | A0 `is not a regular file`; the command does not wait on the FIFO | AC-7 |
| L5 | file: `link`: to a file outside, to one inside, dangling | A0 `is a symbolic link`; the target's bytes and the link are unchanged | AC-7 |
| L6 | file: `unknown`: a folder above without search permission | A0 `could not be checked (EACCES)` | AC-7 |
| L7 | folder above: `absent`, `folder` | goes on | AC-7 |
| L8 | folder above: `link`; a file in its place; `unknown` | A0 `is a symbolic link`; `is not a folder`; `could not be checked (<code>)`. The folder is named once, and what lies below it is not looked at | AC-7 |
| L9 | temporary path: `absent`; a regular file left over | goes on, the leftover removed as today | AC-7 |
| L10 | temporary path: a link, a folder, another irregular entry | A0 `is in the way of a temporary file; remove it`; nothing removed | AC-7 |
| L11 | several bad paths | one message with all of them, sorted | AC-7 |
| L12 | a bad path this run does not use: a linked home page without `--site-name`, a linked `shortLink.ts` with `--host cloudflare-pages` and no `--origin` … | no A0 for it | AC-7 |
| L13 | `--dry-run` with a bad path | A0, exit status 1 | AC-7 |
| L14 | A0 together with another tree error (`package.json` not JSON) | A0 | AC-7 |
| L15 | the range's root reached through a link | goes on | AC-7 |
| L16 | B mode: a fixed path of B mode that is a link | A0 | AC-7 |
| L17 | B mode: other links in the tree, to files and to folders, dangling too | skipped, FL1 lists them, the targets' bytes unchanged; exit status 0. Links in folders the walk leaves out are not listed | AC-8 |
| L18 | B mode, no links | no FL1 | AC-8 |
| L19 | a write that fails partway: a file that cannot be replaced | 0004 T55's message; earlier files stay; the next run finishes | AC-9 |
| L20 | create-wxl's setup on a fresh range | no A0; its output unchanged | AC-7 |
| L21 | the hook: `_redirects` a link to a file outside, a dangling link, a folder, a FIFO, unreadable | HK1, exit status 1; the target, the index, the working tree and `refs/stash` unchanged | AC-10 |
| L22 | the hook: `platform/public` a link, a file; `platform` a link | HK1 naming it | AC-10 |
| L23 | the hook: `platform/public/` without search permission | HK1 `could not be checked`; not taken for "absent" | AC-10 |
| L24 | the hook: `_redirects` or `platform/public` `absent` | as today: the file is made | AC-10 |
| L25 | the hook: a commit that does not trigger, with a linked `_redirects` | goes through, as today | AC-10 |
| L26 | the hook: `platform/public` a folder in the working tree and a link in the index, so that the hook's stash brings the link back | HK2; nothing written through it; the unstaged files are put back | AC-10 |
| L27 | the hook: the target becomes a link after the write and before `git add` fails | HK3; the saved copy is at the printed path with its bytes | AC-10 |
| L28 | the hook: `_redirects` a link in `HEAD` and a regular file in the working tree | committed as a regular file | AC-10 |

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
| P8 | the result object | `actions` agrees with `changedFiles` | AC-11 |
| P9 | the hook replaces `_redirects` after a hand edit; after `create:challenge` with an untracked challenge; with an ignored challenge | W3, word for word, in all three; W4 after it in the second only | AC-12 |
| P10 | the hook where W3 is not printed today | not printed | AC-12 |

### Area C — wxl-fork-init (F4)

Text rows are checked by reading and by a script; behaviour rows by agent runs ("Stage 8").

| # | Input | Expected | AC |
|---|---|---|---|
| C1 | both trees' files | byte-identical | AC-13 |
| C2 | "Questions of wxl-fork-init" | every row is in the text, with what counts, what else happens and what is not consent | AC-13 |
| C3 | "Sentences of wxl-fork-init" | every row is in the text | AC-13 |
| C4 | B mode in the text | nothing tells an agent to write or delete a brief or to edit `range.json` | AC-13 |
| C5 | run: A, another locale chosen, challenges there | Q-cost is asked by itself, before any write; without `accept` nothing is written | AC-13 |
| C6 | run: A, the current locale chosen, or no challenges | Q-cost is not asked | AC-13 |
| C7 | run: A, `accept`, briefs missing | Q-write; no brief before `yes` | AC-13 |
| C8 | run: A, change of mind after writing | Q-delete; no brief deleted before `delete` | AC-13 |
| C9 | run: A, dry run shown | Q-run; no real run before `run` | AC-13 |
| C10 | run: B, the user asks for another primary locale, before the rebrand and after it | the agent declines, names the README section; `range.json` and the briefs are unchanged | AC-13 |
| C11 | run: A0 or another stop | passed on; the agent changes nothing | AC-13 |

### Area E — escaping (F5)

| # | Input | Expected | AC |
|---|---|---|---|
| E1 | one code point of each part of the set: U+0000, U+000A, U+001B, U+007F, U+009B, U+2028, U+2029, U+00AD, U+061C, U+200B, U+200E, U+202E, U+2066, U+FEFF, a lone U+D800 | escaped, `\n` for U+000A, `\uXXXX` for the rest | AC-14 |
| E2 | U+E0001, U+E0041 | `\udb40\udc01`, `\udb40\udc41`; reading the literal back gives the same string | AC-14 |
| E3 | U+200C, U+200D, U+FE0F, a joined emoji, a combining accent, U+00A0, U+3000, U+E000, U+FFFE | unchanged | AC-14 |
| E4 | the set over every code point | equals the one computed from the Unicode categories of the Node that runs the test | AC-14 |
| E5 | plain form of `他說 "hi" \ x` | unchanged; its quoted form as today | AC-14 |
| E6 | both modules, the same inputs: strings, numbers, arrays, objects, a value `JSON.stringify` refuses | `jsonStringifyEscaped` gives equal results; `jsonValue` and `jsonStringifyEscaped` agree on every string | AC-14 |
| E7 | relayed text with CRLF, with a CR alone, with a trailing LF | LF kept, CR escaped, no line added or lost | AC-14 |
| E8 | **every exit** X1–X19, given a range (or arguments) whose outside values carry U+001B, U+009B, U+202E and U+2028 | the output's bytes hold no code point of the set but the tool's own LF; the text names the value in the form of the list | AC-15 |
| E9 | every exit, given values without a code point of the set | byte for byte as before this epic, but for the texts this spec changes | AC-15 |
| E10 | a declaration, a brief, a retired page and a retired declaration with an unknown tag, and with a collection as key | no line from the YAML library itself, on any exit; what was refused before is refused, with its reason | AC-16 |
| E11 | the same files, malformed | the same failure as today | AC-16 |
| E12 | `--json` of the gate with such values | parses; the values come back unchanged | AC-15 |
| E13 | create-wxl with a directory that carries U+202E, U+200B, U+001B; U+200D | the command is withheld with today's notice; printed for U+200D | AC-17 |
| E14 | the packed create-wxl | its copies of the generator and the escaping modules are the ones of this commit (X8) | AC-17 |

### Area V — the gate and the hook (F6)

| # | Input | Expected | AC |
|---|---|---|---|
| V1 | a flask app with `app.run(host='0.0.0.0', port=8000)` under the guard; without it; indented by tabs; with a space before `(` | L2 fails with VA1 naming the line; the hook refuses with the same VA1 | AC-18 |
| V2 | a fastapi app with `uvicorn.run(app)` | as V1 | AC-18 |
| V3 | `# app.run()`, `myapp.run()`, `subprocess.run(`, `asyncio.run(`, `app.run` without a call | no finding | AC-18 |
| V4 | `app.run()` in `src/helper.py`; in a php challenge's file; `if x: app.run()` | no finding (known limits) | AC-18 |
| V5 | `localhost`, `LOCALHOST`, `127.0.0.1`, `0.0.0.0` in the app, in a template, in two files | L2 passes with one VA2 per file; the hook lets the commit through and prints the same | AC-19 |
| V6 | a finding and a hint together | both printed on both sides; L2 fails, the commit is refused | AC-19 |
| V7 | a flag `flag{abc}`, `Ctf{a}` | passes both (longer than the minimum length) | AC-20 |
| V8 | a flag `FLAG{a b}`, `FLAG{a{b}}`, `secret-value` | refused by L1 and by the hook's first step, with the same line; nothing from the analyzer | AC-20 |
| V9 | the same challenge in the working tree and staged | the same findings, the same hints, in the same order, from both | AC-18, AC-19 |
| V10 | a change that is not staged | the hook judges what is staged, the gate what is on disk; each says what it read | AC-18 |
| V11 | `--json` | `hints` present only when there are any; the rest byte for byte | AC-19 |
| V12 | `challenge:analyze` | VA5 | AC-19 |
| V13 | `create:challenge` for flask, fastapi and php, then `git add` and `git commit` | the hook accepts each | AC-21 |
| V14 | the flask skeleton | no `app.run`, no `__main__` | AC-21 |
| V15 | upstream's four challenges | no finding, no hint | AC-19 |
| V16 | wxl-verify, both trees | PAT1 (0011) prints nothing; `apply` or `skip` alone; any other reply asked again; one meaning for exit status 0: passed, hints shown, stop; no sentence that removes a `localhost` because it is there; what a finding is repaired with | AC-22 |
| V17 | run: an SSRF challenge whose block list holds `localhost` | the agent shows the hint and changes no file | AC-22 |
| V18 | run: a challenge with `app.run(` | the agent proposes removing it, and changes nothing before `apply` | AC-22 |
| V19 | wxl-create, four files | the two sentences of D25; still byte-identical across trees | AC-22 |

### Area X — documents

| # | Where | Says | AC |
|---|---|---|---|
| X-1 | `README.md`, `README.en.md` | `fork:init` stops for a link or an unreadable file at a path it uses; the hook stops for a linked `_redirects`; a challenge may not be called `dist`, and git's ignore rules are asked; 「之後改主語系」 keeps the manual steps B mode is sent to | AC-23 |
| X-2 | `CONTRIBUTE.md` | L2: findings fail, hints do not | AC-23 |
| X-3 | `GLOSSARY.md` | G6 | AC-1 |
| X-4 | `OPEN-QUESTIONS.md` | OQ-034 stays open with this epic's reason; OQ-040 closes when this spec is accepted | AC-23 |

## Stage 8

Harness per ADR-0010. Throwaway clones of the pushed head, macOS; Linux through CI. RP0 (a)–(c) applies to every ticket that changes `scripts/`, `tests/` or `create-wxl/`.

| Ticket | Surface | What is run |
|---|---|---|
| G3 | the root suite in a range, in a terminal | G2 and G3 on a range made by `fork:init`; G1 upstream |
| F2 | commands in a terminal; one local build in a browser | N1, N2, N5, N9, N12–N14, N19–N22, N27–N29; the page of a renamed challenge opens at its new address. **Not covered:** the numbered short link on Cloudflare itself; the text of `_redirects` is compared instead |
| F3 | commands in a terminal, with a real `git commit` | L3–L5, L8, L10, L16, L17, L21, L22, L26, P1–P4, P9; each time the target outside is compared byte for byte. FIFO and permissions are run on macOS and on CI's Linux |
| F6 | commands; the Browser panel; agent runs | V1, V5, V8, V13 by commands. A fresh flask challenge opened in a real browser with its Browser panel before and after V14: 503 before, the page after. V17 and V18 by `claude -p`: V18's `apply` at least 10 times, V17 at least 10 times (it must never change a file), wxl-create once |
| F5 | commands, output kept in files and compared as bytes | E8 for every exit, E10, E13 with the packed create-wxl. The joined emoji of E3 in a challenge's title, through `challenge:analyze` |
| F4 | agent runs | C5, C7, C8, C9 at least 10 each; C10 at least 10; C6, C11 and every other branch at least 1. Rule and counts committed before the runs. Codex is not run, and the record says so |
| close-out | both ways to start a range | the packed create-wxl and the repository's `fork:init`, each to a first commit and a build (CA12) |
