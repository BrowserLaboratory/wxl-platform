# Traceability: 0009-npm-trusted-publishing

`{type × field × boundary} → {expected behaviour → acceptance criterion}`. The spec is derived from
this file.

- **Revision 1** (2026-11-11) went to round 1 of adversarial review (`review/round-1.md`: one P0).
- **Revision 2** (2026-11-12) applied `review/disposition.md` and the user's rulings U1–U7. It went to
  round 2 (`review/round-2.md`), which found no P0, so the stage 3 gate is met.
- **Revision 3** (2026-11-12) applies `review/disposition-2.md` and rulings U8–U10. Two rounds is the
  ceiling, so revision 3 is self-checked rather than reviewed again, as 0005's revision 2.1 and
  0007's revision 3 were.
- **Revision 3.1** (2026-11-13) adds D11–D14 from T-0071's and T-0072's stage 7
  (`review/security-T-0071.md`, `review/security-T-0072.md`), under the user's authorisation of
  2026-11-12 to apply new D-numbers as recommended and list them. It changes MN7, MN2's timing, RP2,
  RP5 (b), F6 and S8-04, and is self-checked below.
- **Revision 3.2** (2026-12-10) adds D15–D17 from the close-out chain analysis
  (`review/chain-analysis.md`, S-1 and S-2; ticket T-0074), each confirmed by the user on 2026-12-10
  before implementation (`docs/agents/workflow.md`, Standing authorization; the confirmation is
  quoted in T-0074's Comments). It changes D13's scope, O3, O4, seams 0009-S2 and 0009-S5, the
  vocabulary, the workflow listing, W6, RP0 (c), RP2, RP5, F2, R2, W06, W12 and D01, adds the
  paragraph on later release tickets, W13, W14, SH01–SH10, S8-09–S8-12 and AC-9, and is self-checked
  below. It supersedes the "false positive" disposition of T-0071's C1
  (`review/security-T-0071.md`).
- **Revision 3.3** (2026-12-12) adds D18–D22 from the close-out chain analysis (`review/chain-analysis.md`, S-3, R-3, PC-4, G5; ticket T-0075) and `review/security-T-0074.md` C1 and C2, decided by the user on 2026-12-11, with the reviewed draft's questions answered on 2026-12-12, and confirmed before implementation (`docs/agents/workflow.md`, Standing authorization; quoted in T-0075's Comments). It changes U3's first half (superseded), D6, D11, D13, D15 and D16 (one closing sentence each), O3 (d), O4, O5, the vocabulary (two new terms; the staged version and approve / reject rows), the "Later release tickets" paragraph, RP1, RP2, RP5, RP6, MN1, MN3, F1, F4, F6, B1, B2, the outside list, R2 (its `AGENTS.md` check included), the 0009-S5 seam row, D01, S8-09 (one closing sentence) and AC-6, adds B4, MN8, MN9, D03, D04, D05, SH11, S8-13–S8-17 and AC-10, answers the hand-over of trace:427, and is self-checked below.

Release steps are RP, the user's steps MN, manifest rules MR and stage 8 rows S8. Wherever this
epic's ids are written into spec 0005's files, they carry the prefix "0009's" (DS1).

Stage 1 (2026-11-11) is recorded in two local research notes:
`.proj.research/2026-11-11-trusted-publishing-stage1.md` and
`.proj.research/2026-11-11-npm-trusted-publishing.md`. The user approved seams 0009-S1 to S4 on
2026-11-11; S5 was added in revision 2 (U5).

## Decisions

Stage 1, the user's choices (quoted option labels):

| # | Decision |
|---|---|
| Q1 | A new epic; X9's redesign (the unmerged T-0068) folds into it — "New epic, fold X9 in (Recommended)" |
| Q2 | Token publishing is turned off; only CI publishes; the trusted publisher may only stage — "Disable tokens, CI only (Recommended)" |
| Q3 | A pushed `v*` tag stages the package automatically; the user approves it on npmjs.com — "Automatically on v* tag push (Recommended)" |
| Q4 | The trusted publisher is bound to the GitHub environment `npm`, with no required reviewer — "Bind 'npm', no reviewers (Recommended)" |

Rulings on rounds 1 and 2 (2026-11-12):

| # | Ruling |
|---|---|
| U1 | `create-wxl/package.json`'s `repository.url` joins 0004's rewrite list (O1) — "Add to rewrite list (Recommended)" |
| U2 | Environment `npm` deploys from tags matching `v*` only — "Restrict to v* tags (Recommended)" |
| U3 | The agent pushes the release tag (this half superseded by D18, revision 3.3: the user pushes the tag), only after the user confirms it; RP5 compares fields — "Agent, after you confirm (Recommended)" |
| U4 | The first CI release is this epic's last ticket; close-out waits for it — "Count it in the epic (Recommended)" |
| U5 | The release procedure lives in a new `docs/agents/release.md` — "New docs/agents/release.md (Recommended)" |
| U6 | Every token that can publish create-wxl is revoked when the trusted publisher is created — "When N1 is set up (Recommended)" |
| U7 | The workflow checks the tag's commit is an ancestor of `origin/main` before the gate — "Add the check (Recommended)" |
| U8 | In this repository RP2 wins over the user's general rule of tagging and `git push --tags` automatically after a release note: one tag, confirmed first, never `--tags` — "Follow RP2 (Recommended)" |
| U9 | In a GitHub fork, fork-init's default mode keeps `create-wxl/package.json`'s upstream URL; only rebrand rewrites it; the documents say so — "Allow it, update docs (Recommended)" |
| U10 | A GitHub tag ruleset for `v*` restricts creation and forbids deletion and moving (MN7) — "Add as MN7 (Recommended)" |

Derived:

| # | Decision |
|---|---|
| D1 | X9 is rewritten. It holds when K1–K4 hold, read from an injected environment, and fails with message XM. It no longer asks npm for maintainers or the logged-in user. It supersedes 0005's D4 and T-0025's ticket-level D12 (which injected `npmWhoami`; 0005-S2 never listed it) |
| D2 | `checkPublish` takes `env` (production passes `process.env`) instead of `npmView` and `npmWhoami`. `publish-io.mjs` loses `npmCommand`, `parseNpmViewMaintainers`, `createNpmView` and `createNpmWhoami`, together with their tests |
| D3 | A new workflow, `publish-npm.yml`, is the only place that publishes create-wxl. It follows W1–W8 |
| D4 | create-wxl's manifest gains `repository` (MR1) |
| D5 | X1–X8 are unchanged. They run in the workflow on a full clone checked out at the tag. Steps 1–6 write only ignored paths or outside the repository |
| D6 | Failures, re-runs and rejections follow F1–F7. Tags are never moved or deleted by anyone following the procedure; MN7's second ruleset refuses it to every credential until someone with admin rights disables or changes that ruleset (D21). A `v<V>` that never became installable on npm is still an upstream release for ADR-0009, which decides by tag; the GLOSSARY note (DS2) says so |
| D7 | The release procedure (RP0–RP7), the user's steps (MN1–MN7) and F1–F7 are written down in `docs/agents/release.md` (R2) |
| D8 | X9 and the main-ancestry step are guards against mistakes, not controls; both run from the tagged commit's own workflow. The controls are MN1, MN2, MN7, the comparison and approval in RP5, and MN3 (B1) |
| D9 | The contracts in "Overridden contracts" (O1–O5) are overridden explicitly |
| D10 | No `v*` tag is pushed from the moment the epic's first code ticket lands until the release ticket pushes the first one. A fix that F2 makes necessary is a new code ticket of this epic, landing before the release ticket tags again |
| D11 | MN7 is two tag rulesets for `v*` (revision 3.1, T-0072's SEC-03). In a ruleset the bypass list covers every rule, so one ruleset that lets the upstream maintainer create tags would also let them, and anyone with their credentials, move or delete them. One ruleset restricts creations, with the upstream maintainer as its only bypass actor; the other restricts updates and deletions, with no bypass actor at all. While the second ruleset is active no credential can move or delete a `v*` tag; only someone with admin rights can first disable or change it, and GitHub lists that change in the organisation's audit log (D21) |
| D12 | F6 first moves `latest` back to the previous version, then deprecates `<V>` (revision 3.1, T-0072's SEC-04): the user runs `npm dist-tag add create-wxl@<previous> latest` with 2FA, so teachers stop getting the failed version before the next patch exists |
| D13 | The commit is always compared (revision 3.1, T-0072's SEC-01 and SEC-02). In RP2 the user reads RP1's squash-merge SHA themselves, on the merged pull request's page or from their own `git log origin/main`, rather than confirming a value the agent proposes. RP5 (b) also requires that the `publish-npm.yml` run's commit, shown on its GitHub Actions page, equals that SHA. GitHub always shows it, so approval never goes ahead without a commit comparison; RP5 (c)'s "the user decides" covers only the fields npm shows. RP2's sources are narrowed by D15, and who compares in RP5 and over how many digits by D16. D19 leaves one source for RP2 and one for each of RP5 (b) and (c), all web pages (revision 3.3) |
| D14 | MN7 and MN2 come before any `v*` tag is pushed, not only before MN1 (revision 3.1, T-0071's C7): a workflow that names a missing environment makes GitHub create it without MN2's tag rule |
| D15 | The release commit is named only by its full SHA (revision 3.2, chain analysis S-1 and S-2). In RP2 the user reads RP1's squash-merge SHA, all 40 digits, from a server-side source that gives the full value: the address of the commit page that the merged pull request's commit link opens, or `gh pr view <n> --json mergeCommit`. `git log origin/main` is no longer a source, and neither are the 7 digits a GitHub page displays. **The SHA message.** The user gives the SHA in one message to the agent that holds nothing else. The value judged is that whole message, every character of it, never a part the agent picks out. The tag name and the source the user read are given in other messages. **Acceptance rule.** The agent removes space, tab, carriage return and line feed characters from the two ends of the user's whole message, and nothing else. What remains is accepted only if it is exactly 40 characters, each one of `0-9` or `a-f`; `^[0-9a-f]{40}$` is the shorthand for this. A message that also carries the tag name, a label, an address, quotation marks or any other character is therefore not accepted. When the agent does not accept a message, it stops and asks the user to read the SHA again and to send the SHA alone, in a message of its own. The agent never obtains the SHA from anything but those 40 characters: it does not complete, shorten or re-case a value, extract one from a longer text, resolve one from a ref or an abbreviation, or propose one. It writes the 40 characters unchanged wherever a command names the commit. This narrows D13's RP2 half. D19 removes `gh pr view <n> --json mergeCommit` as a source (revision 3.3) |
| D16 | The comparisons in RP5 are the user's own and cover all 40 digits (revision 3.2, S-1; T-0073's record, where the agent compared the run's commit). (b) The user reads the `publish-npm.yml` run's commit from a source that gives the full value (the address of the commit page that the run page's commit link opens, or `gh run view <run-id> --json headSha`) and compares it with RP2's SHA before approving. (c) On the staged entry the ref and the commit are always compared; "at least one field" no longer suffices and "the user decides" no longer covers them. If npm shows no ref, or no commit in all 40 digits, the version fails RP5 and F3 applies. **The agent's part.** The agent does not read the run's commit or the staged entry for the user, and no statement by the agent counts as either comparison. It quotes the user's report in the release record and checks whether RP2's SHA appears in it as the run's commit and as the entry's commit (S8-10); if one differs, it says so at once. The report is never a source of the SHA: D15's rule governs the SHA message only. This narrows D13's RP5 half and withdraws revision 3's "at least one field compared, otherwise the user decides". D19 removes `gh run view <run-id> --json headSha` and `npm stage view <id>` as sources and fixes the baseline (revision 3.3) |
| D17 | Each check against `main` that this spec defines names `refs/remotes/origin/main` and first requires that exact ref to exist (revision 3.2, S-2). There are two such checks: step 5 of `publish-npm.yml` and the agent's check in RP2. W6's step 5 becomes `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main`; the agent's RP2 check is the same command with `<SHA>` in place of `HEAD`. U7's ruling stands; D17 fixes its spelling. The step stays a guard, not a control (D8). Other workflows are outside this decision |
| D18 | The agent works only with a GitHub credential that has no repository administration permission (revision 3.3, chain analysis R-3 and PC-4; the user's decision (A) of 2026-12-11, quoted in T-0075's Comments). **The agent's credential** is a fine-grained personal access token whose repository access is the upstream repository alone, with Contents read and write, Pull requests read and write, Workflows read and write (T-0075's Q5), Actions read (T-0075's Q4), and Metadata read, and nothing else. No token, OAuth app authorization, or git or `gh` credential with the Administration permission or the `repo` scope is stored for command-line use on the macOS account the agent runs as: not in `gh`'s configuration, a git credential helper, the keychain, an environment variable or a file. The user's signed-in github.com session in the account's browser is the one admin credential left on the account: the agent's own tools do not use it (the browser rule below), but it is within a compromised agent's reach (B4). Rulesets, environments, collaborators and other repository settings are changed only by the user, on github.com. **The tag.** The user creates and pushes every `v*` tag, in their own terminal: `git tag -a v<V> -m "WXL <V>" <SHA>`, then `git -c credential.helper= push origin v<V>`, giving **the tag-push credential** when git asks for it. The tag-push credential is a fine-grained token for the upstream repository alone with Contents read and write and Metadata read; it is kept off the account (for example in a password manager on another device) and never stored in any file, keychain or helper of the account; the empty `credential.helper` makes git ask for it instead of using a stored one. The agent gives the user the two commands with the 40 characters in place of `<SHA>` and does not run them. The agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says (U8); `AGENTS.md`'s hard rules say so too (T-0075's Q13). **Checks.** MN8, once, in the first later release ticket after revision 3.3, after that ticket's first MN9 report and before its RP1, records whether GitHub accepts a push to a creation-restricted tag pattern with the agent's credential and with the tag-push credential. Both are tokens of the user's GitHub account without Administration, so GitHub is expected to treat them alike. The agent's token stays on the user's own GitHub account (the user's answer to T-0075's Q1, 2026-12-12): the rule that only the user pushes a `v*` tag is procedural, GitHub does not enforce it, and B1 and B4 say so. What MN8 must show is that the tag-push credential is accepted. Where it is refused, RP2 cannot run: the release stops before RP1, and after the user's decision MN8 runs again with new probe tag names; RP2 reads the latest run (MN8 (ii), (iv)). MN9, before every tag, is the user's reading of the token pages on github.com. A value the agent obtains with `gh` about its own credential is a hint (D19). **Browser.** The agent never operates a browser or an app that is signed in to the user's GitHub or npm account; the Browser pane holds no such sign-in. **Temporary stage 8 instances.** Creating a repository, enabling Pages or dispatching a workflow outside the upstream repository for a deployment ticket's stage 8 (`docs/agents/workflow.md:87-89`) is beyond this token; the user does those steps on github.com (T-0075's Q9). This supersedes U3's first half, "the agent pushes the release tag", and narrows U8 to the user's push | |
| D19 | Every value the user compares in RP2 and RP5 is one the user reads on a github.com or npmjs.com page in their own browser (revision 3.3; chain analysis B4; `review/security-T-0074.md` C1 and C2; the user's decision of 2026-12-11, quoted in T-0075's Comments). RP2's source is the address of the commit page that the merged pull request's commit link opens. RP5 (b)'s source is the address of the commit page that the `publish-npm.yml` run page's commit link opens. RP5 (c)'s source is the Staged Packages tab on npmjs.com. The baseline for RP5 (b) and (c) is the SHA the user re-reads on the merged pull request's commit page, never a value from the ticket, the record or the agent. The user reaches each page from the repository's or the package's own pages (the repository's Pull requests and Actions pages, the package's page on npmjs.com), not through a link, number or address the agent gives; a pull request number or run id the agent mentions is a hint. RP1's pull request is the merged pull request whose Files changed tab sets `version` to `<V>` in both `package.json` and `create-wxl/package.json` and adds the CHANGELOG entry for `<V>`; who merged it is not part of the check ("Not a new decision: who merges"). The run is the "Publish create-wxl" run that the repository's Actions page lists for `v<V>`. `gh pr view <n> --json mergeCommit`, `gh run view <run-id> --json headSha` and `npm stage view <id>` are no longer sources. Anything the agent obtains with `gh`, the npm CLI, git or its own browser is a hint, never a source and never a comparison. This narrows D15's sources to one and D16's to one for (b) and one for (c) | |
| D20 | The npm CLI is never signed in on the macOS account the agent runs as (revision 3.3; chain analysis S-3, V-8, PC-6; the user's decision of 2026-12-11, quoted in T-0075's Comments). Every npm step that needs the user's npm account is done on npmjs.com: MN1 (the trusted publisher, the token revocation and the collaborator check), MN3, MN6 and RP5. An operation the website cannot do is the only exception: the user signs in for that operation alone, runs it, and it is followed at once by `npm logout` in the same terminal, before anything else is run; F6 is the case known today, and MN1's collaborator check falls under it only if npmjs.com cannot show the collaborators, and only when MN1 or MN6 is reported (T-0075's Q6). After each sign-in under the exception, the user checks npmjs.com's Access Tokens page for a token left by that sign-in and reports it (T-0075's Q11); whether that page lists a session started by `npm login` is not verified, so the check narrows B4's residual and does not close it. There is no second macOS account. **The record.** The agent runs `npm whoami` in its own shell and records its output at four points of every release: before the user pushes the tag (RP2), after the user approves or rejects (RP5), at RP6, and after any sign-in under the exception. Each must show that npm refuses the agent's shell: output ending with npm's `E401` (a token is configured and the registry refuses it) or `ENEEDAUTH` (no token is configured, as after `npm logout`), and the record says which. If it prints a user name, the agent uses nothing from it, stops and tells the user, the user runs `npm logout`, and the release waits until `npm whoami` gives `E401` or `ENEEDAUTH` again; the record keeps both outputs. Any other output (a network error, for example) is not a pass: the agent runs it again, up to three times, five minutes apart, and stops if none gives `E401` or `ENEEDAUTH`. The record is a check of honest procedure, not a control: it catches a sign-in left by mistake, not one a compromised agent hides (B4). **Sign-ins the user did not start.** The user never completes an npm or GitHub sign-in, 2FA prompt or approval page whose address the agent supplied (for example from `npm login --auth-type=web`) | |
| D21 | What protects a release tag is said as it is (revision 3.3; chain analysis PC-4 and I-9). While MN7's second ruleset is active, no credential can move or delete a `v*` tag. Only someone with admin rights on the repository can first disable, edit or delete that ruleset; after D18 that is the user, through github.com, or an organisation owner. GitHub lists that ruleset change in the organisation's audit log (MN8 (f) confirms it once); the move itself is not claimed to be listed. The documents say this instead of "tags cannot be moved or deleted". D6's "Tags are never moved or deleted" stays a rule of the procedure: nobody following it moves or deletes a tag | |
| D22 | MN3 names npm's option by its label as npm shows it: "Require two-factor authentication and disallow bypass 2fa tokens (recommended)", and names the other option, "Require two-factor authentication or a granular access token with bypass 2fa enabled", as the wrong one (revision 3.3; chain analysis G5; the label read from the user's screenshot in T-0073's record). The option refuses tokens that bypass 2FA; it does not refuse a signed-in session, which D20 keeps out of the agent's account. S8-04 is not edited: AC-7 was met with the label difference recorded (T-0073's record) | |

## Overridden contracts

| # | Contract | Overridden by |
|---|---|---|
| O1 | 0004's slug confinement ("Upstream repository-slug confinement": only the root manifest's A1 fields, the README and CONTRIBUTE anchors, and the keep list) | The rewrite list also covers `create-wxl/package.json`'s `repository.url` line (U1), as a third kind of location, rewritten by rebrand's tree-wide swap only (U9). (a) **Guard.** The guard exempts, in that one file, the single line whose text after trimming equals `"url": "<the root manifest's repository.url>",` (M02). (b) **Fork-init modes.** Default mode never touches it, so a GitHub fork, which carries `create-wxl/`, keeps the upstream URL there. Ranges made by create-wxl never hold `create-wxl/`, because the archive excludes it (0005 U1). (c) **Documents.** Both `wxl-fork-init` skills' A-mode list of kept places and README's fork section name it (DS2). 0004's traceability gains a revision note |
| O2 | 0005 traceability, Seams note: "create-wxl's sources, tests and fixtures never spell the upstream repository slug" | Except that one line (O1), recorded in 0005 revision 2.4 (DS1) |
| O3 | `docs/agents/workflow.md`'s stage 8 rules. It runs on the ticket's preview before the PR merges. The first deployment ticket runs a real temporary instance. Browser-reachable surfaces need agent evidence. A non-browser harness is recorded. A PR is marked ready only after stage 8 | npm offers no staging target apart from the real package. (a) **Code tickets** run RP0 before their PRs merge; RP0 is their stage 8. (b) **The release ticket's** stage 8 is AC-7. Its PR (RP1) merges before AC-7 runs, after its stages 6–7, and it is marked ready on its stage 6–7 record. (c) **AC-7's evidence** for the npm pages is the user's report. The agent's browser cannot sign in to the user's npm account, and a sign-in is the user's. OQ-028 records this harness (DS3). (d) **A later release ticket's** stage 8 is AC-9 and, from revision 3.3, AC-10. (b)'s ordering and (c)'s evidence rule apply to it unchanged (revision 3.2) |
| O4 | `docs/agents/issue-tracker.md:78-80` and `workflow.md`'s stage 6 entry and stage 9 status rule, which tie `review` to stages 6–8 and `done` to the merge | The release ticket is `review` from stage 6, stays `review` after its PR merges while AC-7 runs, and becomes `done` when AC-7 holds. A later release ticket follows the same statuses, with AC-9 (and from revision 3.3 AC-10) in AC-7's place (revision 3.2) |
| O5 | 0005 spec: "`checkPublish` cannot run in CI because the tag does not exist until release"; "Requiring the release commit to be on upstream's `main`" (Out of Scope); "Publishing to npm, tagging and the GitHub release: user actions at release time, each asked first" | The gate runs in CI on the tag's push. The commit on `main` is checked (U7). Tagging is the user's: confirmed, created and pushed by the user (RP2, D18). Publishing is CI staging plus the user's approval (RP5). Recorded in 0005 (DS1) |

## Seams

| # | Seam | Observed |
|---|---|---|
| 0009-S1 | create-wxl's exported `checkPublish({ root, module, runGit, archive, env })`, called the way 0005-S2 calls it (a temporary repository, `ls-remote` stubbed), with `env` any value; `scripts/check-publish.mjs` passes `process.env` | the returned or thrown `PublishError`: `checks` and `message` |
| 0009-S2 | `.github/workflows/publish-npm.yml` parsed with `yaml` and read as raw text, as `tests/unit/workflows/*.test.ts` and `fork-template-parity.test.ts` do; a temporary git repository for the ancestry command (W12–W14) | parsed keys and values; substrings and lines of the raw text; the command's exit code |
| 0009-S3 | `create-wxl/package.json` read as JSON and as text; the upstream guard (`tests/unit/scripts/upstream-guard.test.ts`) on the real tree and on fixtures; `git ls-files` | the manifest against the listing; the guard's violations; tracked paths |
| 0009-S4 | Stage 8 of the release ticket: the tag pushed, both workflow runs, the Staged Packages tab and the npm and GitHub settings pages (as the user reports them, O3), the registry, `npm create wxl` in an empty folder | run and step conclusions and logs; the user's reports, quoted; `npm view`; the provenance statement; the smoke range's `range.json` |
| 0009-S5 | `docs/agents/release.md`, `AGENTS.md` and `CONTRIBUTE.md` read as text by a test in `create-wxl/test/` (which never enters a range): line checks on lines trimmed and stripped of one leading `\| ` or `- `; string checks after collapsing whitespace runs to one space. Revision 3.2 adds: the acceptance rule as `release.md` states it, applied to messages (SH01–SH05, SH08–SH10), and RP2's commands as `release.md` spells them, run in a temporary git repository (SH06, SH07). The rule is built from the file: the characters to trim are the names its trim sentence lists between ` characters from the two ends` and the nearest `removes ` before it, split on `, ` and ` and ` and turned into characters by a table fixed in the test (space U+0020, tab U+0009, carriage return U+000D, line feed U+000A; a name outside the table fails the test); the pattern is the file's one code span that starts with `^` and ends with `$`. The test uses no other trim and no pattern literal of its own. Revision 3.3 adds SH11: the user's push command, taken from the file, run with a credential helper configured in a temporary repository | presence and position of R2's lines and strings; which messages the stated rule accepts, and the value accepted; the commands' exit codes and output |

## Vocabulary

npm's own terms below are used only in English documents and are not added to GLOSSARY. The
pipeline's "stage N" is always written with its number. The npm action is always written "stage on
npm" or `npm stage publish`.

| Term | Meaning here |
|---|---|
| stage on npm | Run `npm stage publish`. The version is uploaded and held, not installable, until approved |
| staged version | A version npm holds after staging, listed on the package's Staged Packages tab (`npm stage list` needs a sign-in, which falls under D20's exception) |
| approve / reject | The upstream maintainer's 2FA-confirmed action, on the Staged Packages tab (D20; a CLI route needs a sign-in and falls under D20's exception). Approve makes a staged version installable and moves `latest`. Reject discards it |
| trusted publisher | npm's per-package configuration naming the GitHub owner, repository, workflow file, environment and allowed actions whose OIDC token may act for the package |
| publish gate | `prepare-dist.mjs` then `check-publish.mjs` (X1–X9), the pair `prepublishOnly` runs |
| upstream maintainer | The person who controls upstream's repository and the npm package. In Chinese, 上游 (GLOSSARY), never 維護者 |
| code ticket | A ticket of this epic that changes a file under `create-wxl/`, `.github/workflows/`, `tests/` or `scripts/`. A ticket changing only documents is not one |
| release ticket | The epic's last ticket, the first CI release (U4) |
| later release ticket | A ticket after epic 0009's close that bumps the version and follows RP1–RP7 (an epic's last ticket or a maintenance ticket, as `docs/agents/release.md` says) (revision 3.2) |
| SHA message | The one message in which the user gives RP2's SHA to the agent. D15's acceptance rule judges the whole message (revision 3.2) |
| the agent's credential | The GitHub credential the agent works with: a fine-grained token for the upstream repository alone, without the Administration permission (D18) (revision 3.3) |
| tag-push credential | The user's fine-grained token, Contents and Metadata only, typed at the `v*` tag's push and never stored on the macOS account the agent runs as (D18) (revision 3.3) |
| `<V>` | The root manifest's `version`, equal to create-wxl's (X2) |

## The new X9

`checkPublish` checks X1–X8 as 0005 specifies, then X9. X9 first treats an `env` that is missing,
`null`, not an object, or an array as `{}`. A variable is *set* when `env` has it as an own property
whose value is a string. X9 holds when K1–K4 all hold. Otherwise it throws `PublishError` with
`checks` `['X9']` and message XM, naming the first condition, in order K1 to K4, that does not hold.

| # | Condition | Cause text (verbatim) |
|---|---|---|
| K1 | `GITHUB_ACTIONS` is set and equals `true` | `GITHUB_ACTIONS is not "true"` |
| K2 | `GITHUB_REPOSITORY` is set and equals `UPSTREAM_SLUG` exactly (case-sensitive) | `GITHUB_REPOSITORY is not the upstream repository` |
| K3 | `GITHUB_WORKFLOW_REF` is set and equals `` `${UPSTREAM_SLUG}/.github/workflows/publish-npm.yml@refs/tags/v${V}` `` exactly | `GITHUB_WORKFLOW_REF is not this version's publish workflow` |
| K4 | `ACTIONS_ID_TOKEN_REQUEST_URL` is set and `value.trim()` is not empty | `ACTIONS_ID_TOKEN_REQUEST_URL is not set (the job needs id-token: write)` |

**XM**, the message, one line:

```
X9 (K<n>: <cause text>; saw <value>). create-wxl is published only by the upstream repository's publish-npm.yml workflow when tag v<V> is pushed, and is then approved on npmjs.com.
```

- `<n>` is the failing condition's number.
- `<value>` is `JSON.stringify` of that variable when it is set, and `unset` otherwise.
- `<V>` is the version.

The sentence after `). ` is the **closing sentence**. `CHECK_EXPLANATIONS.X9` becomes
`not running in the upstream publish workflow for this version`. It is used only when a
`PublishError` is built without a message.

## The workflow

`.github/workflows/publish-npm.yml`, complete apart from `<sha>` and `<x.y.z>`. `<sha>` is the same
pinned commit SHA, followed by the same trailing ` # vN…` comment, that `release.yml` uses for that
action. `name:` lines inside steps are free text.

```yaml
name: Publish create-wxl

on:
  push:
    tags:
      - 'v*'

permissions: {}

concurrency:
  group: publish-npm
  cancel-in-progress: false

jobs:
  stage:
    if: github.repository == format('{0}/{1}', 'BrowserLaboratory', 'wxl-platform')
    runs-on: ubuntu-latest
    environment: npm
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@<sha>
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: pnpm/action-setup@<sha>
      - uses: actions/setup-node@<sha>
        with:
          node-version: 24
          package-manager-cache: false
      - run: npm install --global npm@<x.y.z>
      - run: git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main
      - run: pnpm --dir create-wxl install --frozen-lockfile --prod --ignore-scripts
      - working-directory: create-wxl
        run: node scripts/prepare-dist.mjs && node scripts/check-publish.mjs
      - working-directory: create-wxl
        run: npm stage publish
```

| # | Rule |
|---|---|
| W1 | `on` is exactly `push.tags: ['v*']` |
| W2 | Exactly one job, `stage`. Its `if:` equals `release.yml`'s `release` job's `if:` |
| W3 | Top-level `permissions` is `{}`. `concurrency` is exactly `{ group: publish-npm, cancel-in-progress: false }`. The job's `environment` is `npm` and its `permissions` is exactly `{ contents: read, id-token: write }` |
| W4 | Each action's `uses` equals `release.yml`'s for that action, and in the raw text it is followed by the same trailing comment. Each `with` is exactly as shown |
| W5 | `<x.y.z>` is `11.y.z` with `y ≥ 15`. It is step 4, and no earlier step's `run` starts with `npm ` |
| W6 | Exactly eight steps, in the order shown. Steps 4–8 have the `run` (and steps 7–8 the `working-directory: create-wxl`) shown, verbatim. Step 5's `run` is `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main` (D17): its first command fails unless that exact ref exists, and its second names the ref in full, so no tag or branch whose short name is `origin/main` is consulted. The raw file contains `origin/main` only inside `refs/remotes/origin/main` |
| W7 | The raw file contains none of: `secrets.`, `vars.`, `NODE_AUTH_TOKEN`, `NPM_TOKEN`, `_authToken`, `NPM_CONFIG`, `npm_config_`, `--registry`, `registry-url`, `npm publish` (except inside `npm stage publish`), `npm dist-tag`, `--provenance`, `actions/cache`, `rust-cache`. No step has a `with` key named `cache` |
| W8 | Key sets are closed. Workflow: `{name, on, permissions, concurrency, jobs}`. Job: `{if, runs-on, environment, permissions, steps}`, with `runs-on` = `ubuntu-latest`. Each step: `{uses, with?, name?}` or `{run, working-directory?, name?}` |

**What W6 implies about the steps before the gate.** Steps 1–6 write only `create-wxl/node_modules/`,
which is ignored, and paths outside the repository. So X4 sees the tree as checked out. S8-01's
passing gate step is the runtime evidence.

## Manifest and repository

| # | Rule |
|---|---|
| MR1 | `create-wxl/package.json` gains `repository` right after `license`, written one key per line. Line 1: `  "repository": {`. Line 2: `    "type": "git",`. Line 3: `    "url": "<repository-url>",`. Line 4: `    "directory": "create-wxl"`. Line 5: `  },`. `<repository-url>` equals the root manifest's `repository.url` (`git+https://github.com/BrowserLaboratory/wxl-platform.git` upstream). 0005's listing gains the same key at the same place, and its "four placeholders" become five |
| MR2 | The repository tracks no `.npmrc` file at any path |

## Release procedure and the user's steps

`docs/agents/release.md` (R2) holds these. It never spells the upstream slug. It says "the upstream
repository (`UPSTREAM_SLUG` in `scripts/fork-init.ts`)" and gives owner and repository names as
separate words only in MN1, MN2 and MN7, where the user types them.

| # | Step | Who |
|---|---|---|
| RP0 | A code ticket's stage 8, before its PR merges. After `pnpm --dir create-wxl install --frozen-lockfile`, three outputs are recorded: (a) `npm pkg get repository` in `create-wxl/` prints MR1's object; (b) `node scripts/check-publish.mjs` in `create-wxl/` exits 1 with `checkPublish failed: ` and a named check; (c) the PR's CI run passes the tests of W01–W14 | agent |
| RP1 | The release change lands on `main`: both versions, and the CHANGELOG entry generated with `/tw-emoji-release-note`. The skill only produces the entry; this step creates and pushes no tag. The agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says (U8, D18) | agent; user merges |
| RP2 | The user confirms two things: the tag name `v<V>`, and RP1's squash-merge commit SHA, all 40 digits, and then creates and pushes the tag themselves (D18). The user reads the SHA on github.com, from the address of the commit page that the merged pull request's commit link opens; they reach that pull request from the repository's Pull requests page, not through a link, number or address the agent gives (D13, D15, D19). They do not read it from the 7 digits a GitHub page displays, from `git log`, from `gh` or any other command, or from a value the agent proposes. The user gives the SHA in the SHA message: one message that holds nothing else. The tag name, and the source the user read, are given in other messages. The agent removes space, tab, carriage return and line feed characters from the two ends of the user's whole message, and nothing else. It accepts what remains only if it is exactly 40 characters, each one of `0-9` or `a-f` (`^[0-9a-f]{40}$`). A message that also carries the tag name, a label, an address, quotation marks or any other character is not accepted. When the agent does not accept a message, it stops and asks the user to read it again and to send the SHA alone, in a message of its own. The agent never obtains the SHA from anything but those 40 characters: it does not complete, shorten or re-case a value, extract one from a longer text, resolve one from a ref or an abbreviation, or propose one. It writes the 40 characters unchanged wherever a command names the commit. Before the first tag, MN7, MN2 and MN1 have been reported in the release ticket, MN1 within its two days (D14); before every tag, MN9 has been reported in that release ticket; and in the first release ticket after revision 3.3, MN8 has been reported after that ticket's first MN9 report and before its RP1, and the latest MN8 run's outcome is (i) or (iii). After `git fetch origin`, the agent checks that the SHA is on `main` with `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor <SHA> refs/remotes/origin/main` (D17) and that both manifests at it hold `<V>` (`git show <SHA>:package.json` and `git show <SHA>:create-wxl/package.json`), and stops otherwise. It checks that `git ls-remote --tags origin v<V>` prints nothing; if it prints anything, it stops and reports. It runs `npm whoami` and records that it ends with `E401` or `ENEEDAUTH` (D20). It then gives the user two commands, with the 40 characters in place of `<SHA>`, and does not run them: `git tag -a v<V> -m "WXL <V>" <SHA>` and `git -c credential.helper= push origin v<V>`. The user runs them in their own terminal, in their clone of the upstream repository after `git fetch origin`, after checking that the 40 characters in the `git tag` command equal the SHA they read, and gives the tag-push credential when git asks for it. If git reports anything but the new tag created and pushed, the user stops and reports, and RP5 does not start. The agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says (U8, D18). One tag, pushed alone: never `git push --tags`, whatever a general rule says (U8). One tag at a time: the next waits until the previous tag's `publish-npm.yml` run has ended. The release record holds five things (S8-09, S8-13, S8-14): the SHA message, quoted whole and unedited in a code block; the output of `git rev-parse refs/tags/v<V>^{commit}` after the agent's `git fetch origin`, which is the same string as the SHA message after the trim; the user's message naming the source they read and saying the tag is pushed, quoted; each message the agent refused as a SHA message, quoted whole with the reason, or the words "none refused"; and `npm whoami`'s output, with which of `E401` and `ENEEDAUTH` it ended with | user; the agent checks first |
| RP3 | `release.yml` makes the GitHub Release. `publish-npm.yml` runs the ancestry guard and the publish gate, then stages create-wxl `<V>` on npm | CI |
| RP4 | The GitHub Release's notes are replaced with the CHANGELOG entry, titled `WXL <V>` (OQ-019 stays open) | agent |
| RP5 | The user checks and approves with 2FA only if (a)–(d) hold. (a) The Staged Packages tab shows exactly one staged entry in all, and it is for `<V>`. Any other entry is rejected and recorded. (b) `publish-npm.yml`'s run for `v<V>` concluded success, and the run's commit equals RP2's confirmed SHA in all 40 digits (D13, D16). The user makes this comparison themselves, before approving. The user reads the run's commit from the address of the commit page that the run page's commit link opens, on the run the user found on the repository's Actions page for `v<V>`, and compares it with the SHA they re-read on the merged pull request's commit page, never with a value from the ticket, the record or the agent (D19). The 7 digits the run page displays are not a comparison. (c) On the staged entry, as the Staged Packages tab on npmjs.com shows it (D19), the user always compares two fields (D16): ref = `refs/tags/v<V>`, and commit = RP2's confirmed SHA in all 40 digits. A commit shown shortened counts only when npm also gives its full value, and then the full value is the one compared. Every other field shown is compared as well: repository = the upstream repository, workflow = `publish-npm.yml`, shasum = the one the user reads in the run's log. A field that differs fails RP5. If npm shows no ref, or no commit in all 40 digits, for the entry, (c) does not hold, the user does not approve, and the version fails RP5 (F3); the next patch is not tagged until RP5 (c) has been revised under a new D-number. (d) `release.yml`'s run for `v<V>` concluded success. Anything the agent reads with `gh`, the npm CLI or its own browser is a hint, never a source and never a comparison (D19). After the user approves or rejects, the agent runs `npm whoami` and records that it ends with `E401` or `ENEEDAUTH` (D20, S8-13). The agent does not read the run's commit or the staged entry for the user, and no statement by the agent counts as the comparison in (b) or (c). The fields seen go into OQ-027, whether or not the version is approved. The release record quotes the user's report with three values as the user read them: the run's commit (40 digits) and its source, the staged entry's ref, and the staged entry's commit (40 digits). The report says the user compared them before approving, and any other field shown is listed for OQ-027. The agent checks whether RP2's SHA appears in the quoted report as each of the two commits, and that the ref is `refs/tags/v<V>`, and says so at once if one differs (S8-10). The record gives the F-row of every attempt that was not approved. For F3 under (c) it says which case held: (1) no ref shown; (2) no commit shown; (3) the commit shown only shortened; (4) a field differed, with both values. After (1) to (3) the fields shown go into OQ-027 and the next tag waits for RP5 (c)'s revision (S8-11) | user |
| RP6 | The agent verifies three things, retrying a failed read up to three times, five minutes apart. (a) `npm view create-wxl version` and `npm view create-wxl dist-tags.latest` print `<V>`. (b) `npm view create-wxl@<V> dist.attestations` is present, and the provenance statement at its URL names the upstream repository, `.github/workflows/publish-npm.yml`, `refs/tags/v<V>` and RP2's SHA. (c) `npm create --yes wxl@latest <folder> -- --no-setup` in an empty folder exits 0 and writes `range.json` with `<V>` and RP2's SHA. Before (a), the agent runs `npm whoami` and records that it ends with `E401` or `ENEEDAUTH` (D20, S8-13) | agent |
| RP7 | Failures, re-runs and rejections follow F1–F7 | agent, user |

**Later release tickets (revision 3.2).** Where `release.md` defines the release ticket, it also
says four things about a later release ticket: its stage 8 is AC-9 and, from revision 3.3, AC-10; its PR merges after its
stages 6–7, and the evidence rule of stage 8 applies to it unchanged (O3 (b), (c), (d)); it is
`review` from stage 6, stays `review` after its PR merges, until AC-9 holds and, from revision 3.3, until AC-10 holds too, and then becomes `done`
(O3 (d), O4); and its record notes, for each tag it pushed, how step 5 of `publish-npm.yml`
concluded on GitHub's runner, with the step's exit code where it did not succeed (S8-12). RP2 and
RP5 in `release.md` name what the record holds for the rest of AC-9 (S8-09 to S8-11) and, from revision 3.3, of AC-10 (S8-13 to S8-17). R2 pins them.

The user's steps outside the repository, in this order; MN8 and MN9 (revision 3.3) at the times their "When" gives:

| # | Step | When |
|---|---|---|
| MN7 | GitHub, Settings → Rules → Rulesets: two tag rulesets targeting `v*` (U10, D11). One restricts creations, with the upstream maintainer as its only bypass actor. The other restricts updates and deletions, with no bypass actor. Both have enforcement status "Active" (T-0073's stage 7, C7) | Before any `v*` tag (D14) |
| MN2 | GitHub, Settings → Environments → `npm`: no required reviewer; deployment branches and tags: "Selected branches and tags" with exactly one rule, of type tag, pattern `v*` (U2) | Before MN1, and before any `v*` tag (D14) |
| MN1 | npmjs.com, create-wxl → Settings → Trusted publishing. Six fields: provider GitHub Actions; owner `BrowserLaboratory`; repository `wxl-platform`; workflow file `publish-npm.yml`; environment `npm`; allowed actions with stage on, direct publish off and dist-tag off. It must be the package's only trusted publisher. In the same sitting, on npmjs.com, revoke every token that can publish create-wxl (U6) and check that the upstream maintainer is the package's only collaborator; if the website cannot show the collaborators, D20's one-operation exception applies, only when MN1 or MN6 is reported | After MN2, within 2 days before the release ticket's tag |
| MN3 | create-wxl → Settings → Publishing access: "Require two-factor authentication and disallow bypass 2fa tokens (recommended)", npm's label (D22); not "Require two-factor authentication or a granular access token with bypass 2fa enabled" | After the first staged version is approved |
| MN4 | Approve or reject each staged version (RP5) | Every release |
| MN5 | Delete MN1's configuration before renaming or transferring the GitHub organisation or repository | When that happens |
| MN6 | If MN1's configuration has expired, delete it and create it again (it cannot be edited), with the same six fields, reported again in that release's record | Before any new tag or re-run while it is expired |
| MN8 | (a) On github.com, Settings → Rules → Rulesets, the user creates a temporary tag ruleset targeting `t0075-probe-*` that restricts creations, with the same bypass actor as MN7's first ruleset, enforcement "Active". (b) The agent, with its own credential, runs `git push origin <the 40 digits of refs/remotes/origin/main>:refs/tags/t0075-probe-<a>` and records the output. (c) The user, in their own terminal, runs `git -c credential.helper= push origin <the same 40 digits>:refs/tags/t0075-probe-<b>`, gives the tag-push credential, and reports git's output. `<a>` and `<b>` are the two lowest numbers no earlier run used: 1 and 2 in the first run. (d) The user reads on the repository's Tags page on github.com whether `t0075-probe-<a>` and `t0075-probe-<b>` exist. (e) The user deletes the probe ruleset on github.com. The probe tags are left in place: nobody following this procedure deletes a tag, and no workflow runs on them (`release.yml` and `publish-npm.yml` run on `v*` tags only). (f) The user opens the organisation's Settings → Audit log, filters `action:repository_ruleset`, and reports whether the probe ruleset's creation and deletion are listed. Outcomes: (i) both pushes accepted: D18's tag rule is procedural, as the user chose (T-0075's Q1), and B1 and `release.md` say so; RP2 runs as written. (ii) both refused: RP2 cannot run as written; the release ticket stops before its RP1, the user decides what changes (for example a tag-push credential that the bypass covers, and B4 then states what a captured copy of it can do), recorded in the release ticket, under a new D-number if it changes D11 or D18; then MN8 runs again, (a) to (f), with new probe tag names. (iii) the agent's push refused and the user's accepted: GitHub enforces D18's tag rule for the agent's credential, and B1 says so. (iv) the agent's push accepted and the user's refused: as (ii). RP2 reads the latest run's outcome, which must be (i) or (iii). The tag-push probe also records whether a token without Workflows can push a tag at a commit whose tree holds `.github/workflows/` (D18, D21) | Once, in the first later release ticket after revision 3.3, after that ticket's first MN9 report and before its RP1 |
| MN9 | On github.com, the user reads and reports: (a) the agent's token's page (Settings → Developer settings → Personal access tokens → Fine-grained tokens): repository access is the upstream repository alone; repository permissions are exactly Actions read, Contents read and write, Metadata read, Pull requests read and write and Workflows read and write; no Administration; its expiry date. (b) Account-wide, as the pages show it: Personal access tokens (classic) lists no token with the `repo` scope or an `admin:*` scope; Settings → Applications → Authorized OAuth Apps lists no app with the `repo` scope (GitHub CLI included); Settings → Applications → Authorized GitHub Apps names each app (for example the GitHub connection of the Claude desktop app or of Codex), and the organisation's installed GitHub Apps page (the organisation's Settings → GitHub Apps) shows, for each app installed on the upstream repository, its repository permissions: none has Administration. An exception the user keeps for another machine is named in the report with that machine. (c) The tag-push credential's page: the upstream repository alone, Contents read and write and Metadata read, nothing else. (d) Separately, on this machine, a reading that rests on the shared account (B4): Keychain Access holds no github.com entry other than the agent's token. (e) The organisation's People page, filtered to owners: each owner named; expected, the upstream maintainer alone (D21). The agent's hints (`gh auth status` naming a `github_pat_` token; `gh api repos/<owner>/<repo>/keys` refused) are recorded as hints (D18, D19) | Before every `v*` tag; in the first later release ticket after revision 3.3, also before MN8 |

## Failures, re-runs and rejections (D6)

| # | Situation | What happens |
|---|---|---|
| F1 | `publish-npm.yml` did not stage on npm (`npm stage publish` did not run or exited non-zero, and the tab shows no entry for `<V>`), and the cause is outside the repository. Such causes: a registry or network error (including X6 when its log shows `ls-remote` could not reach GitHub); MN1 missing, expired or wrong; MN2 wrong; a run cancelled because a newer one replaced it (F5) | Fix the cause (MN6 if expired), then the user re-runs the job on github.com (D18: the agent's token has Actions read) |
| F2 | As F1, but the cause is in the commit. Such causes: a gate check failing on its own data, or the ancestry step exiting non-zero (exit 1: not on `main`; other: the checkout lacked `refs/remotes/origin/main`, a workflow defect) | No re-run. A new code ticket fixes it (D10) and the fix ships as the next patch |
| F3 | A staged version fails RP5 | The user rejects it; that tag is never re-run; the next patch follows. If the entry looks unauthorised, the GitHub Release for that tag is also deleted. The tag itself stays: MN7 forbids deleting it |
| F4 | `release.yml` for `v<V>` failed, is still running or was cancelled while a version is staged | No approval until it succeeds. The user re-runs it on github.com when the cause is outside the repository (runner, network, a download); otherwise reject (F3) |
| F5 | A run starts while another of the group runs | GitHub keeps one running and one pending run. A newer pending run replaces, and cancels, the older pending one. RP2's one-tag-at-a-time rule avoids this; if it happens, the cancelled run is F1 |
| F6 | After approval, RP6 fails after its retries (no or wrong provenance, `npm create` failing, `latest` not `<V>`) | The user moves `latest` back with `npm dist-tag add create-wxl@<previous> latest` (2FA, D12), then deprecates `<V>` with `npm deprecate create-wxl@<V> "<reason>"` (2FA), and the next patch follows. If npmjs.com cannot do a step, the user signs in for that step alone, runs it, and runs `npm logout` at once; the agent then records `npm whoami` ending with `E401` or `ENEEDAUTH`, and the user checks npmjs.com's Access Tokens page for a token left by that sign-in (D20) |
| F7 | A run is re-run for a tag whose version was already approved or rejected | Not allowed by RP7. If it happens, npm refuses a version already staged (409, seen at 3.1.0 in T-0067), and nothing changes |

Staging alone may or may not count as npm's "first successful publish" for MN1's expiry. MN6 covers
both.

## Trust boundaries

| # | Boundary | Protects | Does not protect |
|---|---|---|---|
| B1 | npm registry ↔ upstream's GitHub Actions job, through OIDC (MN1, MN2, MN7) | Only a `publish-npm.yml` job of the upstream repository, deploying to environment `npm` from a `v*` tag that the upstream maintainer created (MN7), can stage create-wxl, and only stage it (MN1). Staging needs no token. Nothing becomes installable without the upstream maintainer's 2FA approval after RP5's comparison against RP2's confirmed SHA. After MN1's revocation and MN3, a token that bypasses 2FA cannot publish (D22) | Whoever can create a `v*` tag can push one at any commit: the user with the tag-push credential, and anyone who obtains it or the user's github.com session. The agent's credential has no admin right (D18), but it is a token of the user's GitHub account, as the tag-push credential is; the user chose to keep it there (D18), so the user's push is a procedural rule that GitHub does not enforce; MN8 records how GitHub treats both tokens. The workflow that runs is that commit's own, so its ancestry guard and gate may be removed. The user's RP5 comparison, on github.com and npmjs.com pages, against the SHA they re-read on the merged pull request's commit page (D16, D19), is what catches this. Any code the job runs can request an OIDC token for that job: the three actions, pnpm, Node, the npm CLI, create-wxl's runtime dependencies and the repository's code. `--prod --ignore-scripts` only removes devDependencies and install scripts. The upstream maintainer can still publish directly with interactive 2FA; this is an accepted residual risk |
| B2 | The upstream maintainer's machine ↔ npm | `npm publish` and `pnpm publish` run `prepublishOnly`, so they stop at the first failing check, X9 at the latest, before reaching npm (0005's C42, and this epic's K06 through the same gate) | Not a control (D8). `--ignore-scripts` skips the gate, and a terminal `npm stage publish` may skip it (npm's docs do not say). With a token, both need one that MN1 revokes or, if it bypasses 2FA, MN3 refuses; with an interactive session under D20's exception MN3 does not refuse them, and B4 applies (D22). RP5 (a) rejects an unexpected entry |
| B3 | Upstream ↔ a fork or a teacher's range | `publish-npm.yml` and `release.md` reach ranges, through creation and through `pnpm range:upgrade`, but the job's `if:` skips it outside upstream. npm's trusted publisher names upstream only. `create-wxl/` is not in the archive (0005 U1) | The evidence is static (W02, W09); no fork run is part of stage 8 |
| B4 | The agent ↔ the user, on one macOS account (D18–D20) | The agent's credential has no Administration permission, and no token, OAuth app authorization, or git or `gh` credential with Administration or the `repo` scope is stored for command-line use on the account, as the user reads on github.com (D18, MN9); the values the user compares are read on github.com and npmjs.com pages the user reaches without the agent's links (D19); the tag is the user's (D18); after each npm sign-in under D20's exception, the user checks npmjs.com's Access Tokens page for a leftover token, which narrows the residual (D20). Checks of honest procedure, not controls: `npm whoami` refused at four points (D20, S8-13) and the agent's list of its own commands (S8-14) | Everything on the account is within the agent's reach: the checkout, command-line tools and shims, the user's terminal, the browser profile and extensions, the user's signed-in github.com session in it (an admin credential: a ruleset can be disabled and a tag then moved, D21), the tag-push credential while typed, and an npm session during D20's exception, which a compromised agent can copy or keep past `npm logout`, with the 2FA prompt answered then, which it can spend on a direct publish. A captured tag-push credential can push a `v*` tag, not change a ruleset; a wrong commit is caught by RP5 on web pages. With one GitHub account, github.com cannot tell who pushed a tag. A second macOS account would close these; the user declined it (D20) |

Outside the threat model: GitHub, npm and their OIDC issuance; the registry serving `npm@<x.y.z>`;
the upstream maintainer acting with admin rights on the repository or the npm account, and the
organisation's owners. The agent is inside the model: it holds no admin credential of its own; the
user's github.com session on the shared account is B4's residual (revision 3.3).

## Documents (R2) and other specs (DS)

| # | Rule |
|---|---|
| R2 | `docs/agents/release.md`, checked by 0009-S5. **Line checks.** Line 1 is `# Releasing create-wxl and WXL`. The first non-empty line after it contains `upstream only`. For each id among RP0–RP7, MN1–MN9 and F1–F7, some line starts with that id followed by a space, `:` or ` \|`. **String checks.** It contains `/tw-emoji-release-note`, `git -c credential.helper= push origin v<V>`, `never \`git push --tags\``, `npm stage publish`, `Staged Packages`, `2FA`, `Require two-factor authentication and disallow bypass 2fa tokens (recommended)` and `UPSTREAM_SLUG` (revision 3.3 replaced `git push origin v<V>` and `disallow tokens`). It does not contain the upstream slug. **Revision 3.2 string checks.** It also contains each of these twenty-three strings (revision 3.3 removed `gh pr view <n> --json mergeCommit` and `gh run view <run-id> --json headSha`): `^[0-9a-f]{40}$`; `all 40 digits`; `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor <SHA> refs/remotes/origin/main`; `git show <SHA>:package.json`; `git show <SHA>:create-wxl/package.json`; `git tag -a v<V> -m "WXL <V>" <SHA>`; `stops and asks the user to read it again`; `The user makes this comparison themselves`; `always compares two fields`; `does not approve`; the trim sentence `removes space, tab, carriage return and line feed characters from the two ends of the user's whole message, and nothing else`; `the SHA alone, in a message of its own`; `its stage 8 is AC-9`; `until AC-9 holds`; `how step 5 of \`publish-npm.yml\` concluded`; `whatever a general rule says`; the acceptance rule's prose and its pattern as one string, `exactly 40 characters, each one of \`0-9\` or \`a-f\` (\`^[0-9a-f]{40}$\`)`, so that widening either half alone fails; `after its stages 6–7`; `applies to it unchanged`; `git rev-parse refs/tags/v<V>^{commit}`; `or the words "none refused"`; `which case held`; `The report says the user compared them before approving`. **Revision 3.3 string checks.** It also contains each of these nineteen strings: `git -c credential.helper= push origin v<V>` (also in the list above, counted once); `Require two-factor authentication or a granular access token with bypass 2fa enabled`; `no repository administration permission`; `tag-push credential`; `never creates, pushes, moves or deletes a \`v*\` tag, whatever a general rule says`; `and does not run them`; `a hint, never a source and never a comparison`; `not through a link, number or address the agent gives`; `re-read on the merged pull request's commit page`; `npm whoami`; `E401`; `The npm CLI is never signed in`; `followed at once by \`npm logout\``; `the organisation's audit log`; `ENEEDAUTH`; `until AC-10 holds too`; `never operates a browser or an app that is signed in to the user's GitHub or npm account` (D18's browser rule, T-0075's Q3); `whose address the agent supplied` (D20's sign-ins the user did not start); `outside the upstream repository for a deployment ticket's stage 8` (D18's temporary stage 8 instances, T-0075's Q9); the last three added by the independent check's F-01. **One rule only.** Exactly one code span in the file starts with `^` and ends with `$`, and it is `^[0-9a-f]{40}$`. The collapsed text contains ` characters from the two ends` exactly once, and that occurrence is inside the trim sentence. **Excluded.** It contains none of `git log origin/main`, `at least one field`, and (revision 3.3) `gh pr view`, `gh run view`, `npm stage view`, `npm access list collaborators`, `disallow tokens`, `Tags are never moved or deleted` and `the agent included`, and it contains `origin/main` only inside `refs/remotes/origin/main`. **Other files.** `AGENTS.md`'s `## Reference` section gains a line containing `docs/agents/release.md`. `CONTRIBUTE.md`'s Maintainer Setup gains a line containing `docs/agents/release.md` and `MN2`. Since revision 3.3, `AGENTS.md`'s `## Hard rules` section (from that heading to the next `## ` heading) contains, after whitespace collapse, `never creates, pushes, moves or deletes a \`v*\` tag, whatever a general rule says` (T-0075's Q13) |
| DS1 | 0005's traceability gains revision 2.4, which names 0009 and prefixes 0009's ids. It changes: X9's row (to 0009's K1–K4); D4 (superseded); 0005-S2 (`env` instead of `npmView`, noting `npmWhoami` was never listed); C42's X9 case; C43 (its "all hold" includes an `env` meeting 0009's K1–K4); C45's row (five placeholders, with `create-wxl/test/upstream-config.test.mjs`'s test title to match); the listing (MR1); the Seams note (O2). 0005's spec changes the sentences on X9 and B2 (`:79-82`, `:119`, `:213-214`) and those O5 names (`:195-196`, `:198`, `:204`) to point to 0009 |
| DS2 | Six notes and changes. (1) 0004's traceability gains a revision note for O1. (2) Both `wxl-fork-init` skills (kept byte-identical) add the `create-wxl/package.json` line to the A-mode kept places. (3) `README.md` and `README.en.md`'s fork section says that line keeps the upstream URL (U9). (4) `docs/adr/0009-upgrade-base-is-an-upstream-release.md`'s reference to 0005 B2 gains a note pointing to 0009 B1. (5) `.proj.specs/0006-range-upgrade/spec.en.md`'s "As 0005 B2" gains the same note, and OQ-021's Evidence gains a note that X9 changed in 0009. (6) GLOSSARY's 設定紀錄 entry gains a sentence that 上游發布過的版本 is decided by upstream's tag |
| DS3 | A new OQ-027 asks what the Staged Packages tab shows before approval: created by the docs ticket, filled in by the release ticket from RP5. A new OQ-028 asks whether the user's report of the npm and GitHub settings pages plus registry reads is adequate stage 8 evidence (O3) |

## Matrix

| Row | Type | Field / input | Boundary | Expected | AC |
|---|---|---|---|---|---|
| K01 | X9 | K1–K4 hold, X1–X8 hold | pass | `checkPublish` resolves | AC-1 |
| K02 | X9 | `GITHUB_ACTIONS`: unset; `''`; `'false'`; `'TRUE'`; `'true '`; the boolean `true` | K1 | XM with K1 and the value (`unset` for the boolean) | AC-1 |
| K03 | X9 | `GITHUB_REPOSITORY`: unset; `''`; another repository; `browserlaboratory/wxl-platform`; a number | K2 | XM with K2 and the value (`unset` for the number) | AC-1 |
| K04 | X9 | `GITHUB_WORKFLOW_REF`: unset; `''`; `…/release.yml@refs/tags/v<V>`; `…/publish-npm.yml@refs/heads/main`; `…/publish-npm.yml@refs/tags/v<other>`; another repository's prefix; a boolean | K3 | XM with K3 and the value | AC-1 |
| K05 | X9 | `ACTIONS_ID_TOKEN_REQUEST_URL`: unset; `''`; `'  '`; `'\n'`; a number | K4 | XM with K4 and the value | AC-1 |
| K06 | X9 | `env`: `{}`, `undefined`, `null`, a string, an array, an object inheriting K1–K4 through its prototype | first | XM with K1 and `unset`; ends with the closing sentence, `<V>` substituted | AC-2 |
| K07 | X9 | K1 and K3 both violated | order | XM names K1; K3's cause text is absent | AC-1 |
| K08 | gate | an X1–X8 check violated and K1–K4 violated | order | the X1–X8 check is thrown, not X9 | AC-3 |
| K09 | gate | `npmView`/`npmWhoami` passed in addition | interface | ignored | AC-3 |
| K10 | gate | each of X1–X8 violated with K1–K4 holding | regression | 0005's C42 outcomes | AC-3 |
| K11 | wiring | `src/publish.mjs`, `src/publish-io.mjs`, `scripts/check-publish.mjs`, `test/publish-io.test.mjs` (static) | interface | `check-publish.mjs` passes `env: process.env`; `publish-io.mjs` exports exactly `spawnCapture`, `spawnCaptureBytes`, `createArchive`, `gitRevParseHead`; the first three files contain none of `npmCommand`, `'npm'`, `npm.cmd`, `npmView`, `npmWhoami`; the test file names none of the four removed exports | AC-3 |
| K12 | gate | a full clone detached at `v<V>` with `origin/main` present: (a) the local tag annotated; (b) the local tag lightweight, with `ls-remote` stubbed to report an annotated tag | CI shape | X3, X4, X6, X7 hold in both | AC-3 |
| K13 | X9 | `CHECK_EXPLANATIONS.X9`; `new PublishError(['X9'])` | default | the text above; message `X9 (<that text>)` | AC-1 |
| W01 | workflow | `on` | W1 | exactly as W1 | AC-4 |
| W02 | workflow | `jobs`, `if:` | W2 | one job `stage`; `if:` equals `release.yml`'s | AC-4 |
| W03 | workflow | `permissions`, `concurrency`, `environment` | W3 | as W3 | AC-4 |
| W04 | workflow | the three actions | W4 | `uses` equal `release.yml`'s, each followed in the raw text by the same trailing comment; `with` exactly as shown | AC-4 |
| W05 | workflow | the npm step | W5 | step 4; `npm install --global npm@11.<y>.<z>`, `y ≥ 15`; no earlier `run` starts with `npm ` | AC-4 |
| W06 | workflow | steps | W6 | exactly eight; steps 4–8 `run` and steps 7–8 `working-directory` verbatim, step 5 as D17 spells it; the raw file with every `refs/remotes/origin/main` removed contains no `origin/main` | AC-4 |
| W07 | workflow | raw text; step `with` keys | W7 | none of W7's strings; no `cache` key | AC-4 |
| W08 | workflow | key sets | W8 | the three key sets exactly; `runs-on` = `ubuntu-latest` | AC-4 |
| W09 | workflow | `tests/unit/workflows/upstream-only-jobs.test.ts` | W2 | gains `publish-npm.yml`'s `jobs.stage.if` = `EXPECTED_IF` and `jobs.stage` without `env`. Its header comment's count of `format(…)` reads six across three files. `trigger-branches.test.ts`'s comment "Tag-driven work belongs to release.yml" names `publish-npm.yml` too | AC-4 |
| W10 | workflow | T52 in `tests/unit/scripts/fork-init.test.ts` | rebrand | a rebrand run leaves `publish-npm.yml`'s `if:` line unchanged; upstream-only `if:` lines number three | AC-4 |
| W11 | workflow | T52's fixture with `create-wxl/package.json` | rebrand | after a rebrand run its `repository.url` equals the root manifest's | AC-5 |
| W12 | workflow | step 5's `run`, executed as the workflow spells it, in a temporary repository whose `refs/remotes/origin/main` is a remote-tracking ref | U7, D17 | exit 0 at that ref's own commit and at an ancestor of it; exit 1 at a commit off it | AC-4 |
| W13 | workflow | step 5's `run`, HEAD detached at an off-`main` commit X, the repository also holding, each pointing at X: (a) a lightweight tag `refs/tags/origin/main`; (b) an annotated tag of that name; (c) a branch `refs/heads/origin/main`; (d) a tag `refs/tags/refs/remotes/origin/main` | same-named ref (S-2) | exit 1 in each of (a)–(d); with HEAD at a commit on `main`, exit 0 in each | AC-4 |
| W14 | workflow | step 5's `run` with `refs/remotes/origin/main` absent: (a) no other ref; (b) `refs/tags/refs/remotes/origin/main` → X and HEAD at X | missing ref | an exit code that is neither 0 nor 1 in both (F2's "other") | AC-4 |
| M01 | manifest | `repository` | MR1 | JSON position, keys and values as MR1, `url` equal to the root manifest's; the five lines verbatim in the text; the rest of C45 unchanged | AC-5 |
| M02 | manifest | the guard | O1 | real tree: no violation from MR1's `url` line. Fixtures: the slug on any other line of `create-wxl/package.json`, `bugs.url` and `homepage` included, is reported, and so is a `url` line whose value differs from the root's | AC-5 |
| M03 | repository | `git ls-files` | MR2 | no path whose name is `.npmrc` | AC-5 |
| D01 | docs | `release.md`, `AGENTS.md`, `CONTRIBUTE.md` (0009-S5) | R2 | every R2 line and string present: MN1–MN9, the 3.0 list as changed, the twenty-three of revision 3.2 and the nineteen of revision 3.3; `AGENTS.md`'s hard rule on `v*` tags (T-0075's Q13); exactly one `^…$` code span; ` characters from the two ends` exactly once; none of R2's excluded strings, the revision 3.3 additions included; no upstream slug | AC-6 |
| D02 | docs | 0005, 0004, 0006, ADR-0009, both skills, both READMEs, GLOSSARY, OQ-021, OQ-027 (created), OQ-028 | DS1–DS3 | each place carries its change, naming 0009; judged at stage 6 by reading, as no seam covers prose of other specs | AC-6 |
| D03 | docs | `CHANGELOG.md:92` (3.1.1's entry), the spec's Solution bullet on the tag rulesets, its MN3 wording in the user's steps and its sentence on moving or deleting tags (lines 57-58, 190 and 198 at revision 3.2), D6, D11, MN3's row, release.md's tag sentence and MN3, `CONTRIBUTE.md:337`, `CONTRIBUTE.md`'s "Branch protection ruleset" subsection (:340-505) | D18, D21, D22 | none says a tag cannot be moved or deleted without the ruleset condition; each that names MN3's option uses npm's label; CONTRIBUTE's ruleset subsection says that upstream, since revision 3.3, makes those changes on github.com and that derived repositories may run the commands as written; judged at stage 6 by reading (CHANGELOG is outside 0009-S5) | AC-6 |
| D04 | docs | spec B1, B4 and the outside list; trace B1, B4 and Outside; release.md's "What this procedure does not protect against"; the three sentences that say what D18 keeps from the agent: the spec's revision 3.3 summary sentence, the spec's "Guards and controls" bullet and release.md's controls sentence (:28-29 at `1e50fab`); CONTRIBUTE's upstream sentence in "Branch protection ruleset" | R-3 (T-0075's second criterion; round 1, CC-03, ADV-09; re-check R2-03) | the agent is inside the model and holds no admin credential of its own; each of the listed sentences says the agent's own tools hold no admin right, never that no admin credential is on the account (B4 names the user's github.com session); no text both names the agent as able to push a release tag with admin or maintainer credentials and excludes it as an admin; the outside list no longer says "anyone with admin rights on the repository" without B4's split; the user's github.com session is named as B4's residual in spec, trace and release.md. Mechanical part: release.md contains no `the agent included` (R2's excluded strings, TP-05); the rest judged at stage 6 by reading | AC-6 |
| D05 | docs | release.md's section on who holds which credential; the spec's release-procedure bullet "Who does what on which account" | D18 (browser rule, T-0075's Q3; temporary stage 8 instances, T-0075's Q9), D20 (sign-ins the user did not start, PC-6) (independent check F-01) | each of the three is stated as a rule, naming who does it and where: the agent never operates a browser or an app that is signed in to the user's GitHub or npm account, and the Browser pane holds no such sign-in; the user never completes an npm or GitHub sign-in, 2FA prompt or approval page whose address the agent supplied; creating a repository, enabling Pages or dispatching a workflow outside the upstream repository for a deployment ticket's stage 8 is the user's step on github.com, not the agent's. Mechanical part: R2's revision 3.3 strings 17–19 (D01, TP-04); the rest (each sentence's scope, none weakened by a nearby exception) judged at stage 6 by reading (TP-12) | AC-6 |
| SH01 | SHA message | 40 characters, each in `0-9a-f` | accepted form | the rule accepts it, and the accepted value is the message unchanged | AC-6 |
| SH02 | SHA message | 7 digits; 12 digits; 39 digits | too short | the rule refuses it | AC-6 |
| SH03 | SHA message | 41 digits; 64 digits | too long | the rule refuses it | AC-6 |
| SH04 | SHA message | 40 hex digits all upper case; 40 with one upper-case letter | letter case | the rule refuses it | AC-6 |
| SH05 | SHA message | 40 characters with one `g`; 40 digits with a space or a line feed between two of them; `0x` followed by 40 digits; a commit URL ending in 40 digits; `HEAD`; `main`; `v<V>`; the empty message | not a bare SHA | the rule refuses it | AC-6 |
| SH08 | SHA message | 40 valid digits with, at either end or both: a space; a tab; a line feed; a carriage return and line feed; several of these | trimmed characters | the rule accepts it, and the accepted value is the 40 digits alone | AC-6 |
| SH09 | SHA message | 40 valid digits wrapped in: `"…"`; `'…'`; backticks; one quotation mark on one side; `「…」`; or preceded by a full-width space (U+3000) | characters the trim leaves | the rule refuses it | AC-6 |
| SH10 | SHA message | a message that carries the 40 valid digits and something else: `v<V> and <40 digits>`; `<40 digits> for v<V>`; `SHA: <40 digits>`; the commit page's whole address, `https://github.com/<owner>/<repository>/commit/<40 digits>`; two lines, the 40 digits then `v<V>`; the 40 digits twice with one space between; `{"mergeCommit":{"oid":"<40 digits>"}}` | the whole message is judged (D15) | the rule refuses each: nothing is taken out of the message | AC-6 |
| SH06 | git | RP2's commands as `release.md` spells them, `<SHA>` = the 40 digits of on-`main` commit A, in a repository holding a tag named after A's first 7 digits and a tag named after all 40, both at off-`main` X whose manifests hold another version | prefix-named and SHA-named tags (V-5) | `git show <SHA>:package.json` and `git show <SHA>:create-wxl/package.json` print A's files; after `git tag -a v<V> -m "WXL <V>" <SHA>`, `refs/tags/v<V>^{commit}` is A; the ancestry command exits 0 for A and 1 for X's 40 digits | AC-6 |
| SH07 | git | the RP2 ancestry command as `release.md` spells it, with the same-named refs of W13 (a)–(d) present | same-named ref | exit 0 for A, exit 1 for X | AC-6 |
| SH11 | git | the push command as `release.md` spells it: the file's one code span equal to `git -c credential.helper= push origin v<V>` (no such span, or two or more, fails the row; re-check R2-01), with ` push origin v<V>` replaced by ` credential fill`, in a temporary repository whose local configuration has a URL-specific credential helper (a script that records its calls) for `https://example.invalid` and `core.askPass` set empty, run with `GIT_TERMINAL_PROMPT=0`, `GIT_CONFIG_NOSYSTEM=1`, and `GIT_ASKPASS` and `SSH_ASKPASS` removed from the environment (round 1, ADV-13) | stored credential (D18) | the helper's record of calls is empty, git exits non-zero, and its standard error names the disabled terminal prompt; without the command's `-c credential.helper=` the helper is called (control) | AC-6 |
| S8-01 | stage 8 | tag `v<V>` pushed after MN7, MN2, MN1 (RP2) | RP3 | `publish-npm.yml`'s run concludes success; its ancestry and gate steps conclude success; `npm stage publish` exits 0 | AC-7 |
| S8-02 | stage 8 | the staged version | RP5 | the user reports one entry in all, for `<V>`; (b) and (d) succeeded; which fields were shown and that each matched; `npm view create-wxl dist-tags.latest` still prints the previous version; the fields seen are written into OQ-027 | AC-7 |
| S8-03 | stage 8 | after approval | RP6 | RP6 (a)–(c) hold | AC-7 |
| S8-04 | stage 8 | the settings | MN1–MN3, MN7 | the record in the release ticket quotes the user's report, and each quoted value equals the expected one. MN1's six fields as listed; the trusted publisher count, 1; the revocation: "no remaining token can publish create-wxl"; `npm access list collaborators create-wxl`, upstream maintainer only; MN2's rule; MN7's two rulesets (D11: creations restricted with the upstream maintainer as the only bypass actor; updates and deletions restricted with no bypass actor; both "Active"); MN3's option text verbatim. AC-7 is not met before every item is reported | AC-7 |
| S8-05 | stage 8 | any earlier release attempt | D6 | each is recorded with its F-row; S8-01–S8-04 are met by the first `v<V>` that is approved and passes RP6 | AC-7 |
| S8-06 | stage 8 | F3, if it occurs | F3 | the user reports the rejection and that the entry is gone; `latest` unchanged | AC-7 |
| S8-07 | stage 8 | F4 or F6, if it occurs | F4, F6 | the record names the run and the action taken (for F6, the `latest` move first, D12) | AC-7 |
| S8-08 | stage 8 | each code ticket | RP0 | RP0's three outputs recorded in the ticket before its PR merges | AC-8 |
| S8-09 | stage 8 | RP2's record for the `v<V>` a later release ticket gets approved | D15 | The record holds four things, and each is judged from the record's text. (1) The SHA message, quoted whole and unedited in a code block. After D15's trim the quoted text is exactly 40 characters of `0-9a-f`. (2) The output of `git rev-parse refs/tags/v<V>^{commit}`, and it is the same string as (1) after the trim. (3) The user's message naming the source they read, quoted, and the source is one of D15's two. (4) Every message the agent refused as a SHA message, quoted whole with the reason for the refusal; when there was none, the record says "none refused". From revision 3.3, the source is D19's page (S8-16) | AC-9 |
| S8-10 | stage 8 | RP5's record for the approved `v<V>` | D16 | the ticket quotes the user's report with three values as the user read them: the run's commit (40 digits) and its source, the staged entry's ref, the staged entry's commit (40 digits). The report says the user compared them before approving. Judged by the agent from the quoted text: both commits are the same string as S8-09's SHA and the ref is `refs/tags/v<V>`. Any other field shown is listed for OQ-027 | AC-9 |
| S8-11 | stage 8 | any attempt that was not approved | D16, F1–F7, D6 | each is recorded with its F-row. For F3 by D16 the record says which case held: (a) no ref shown; (b) no commit shown; (c) the commit shown only shortened; (d) a field differed, with both values. In (a)–(c) the fields that were shown are in OQ-027 and the next tag waits for RP5 (c)'s revision. S8-09 and S8-10 are met by the first `v<V>` that is approved and passes RP6; S8-12 is recorded for every tag the ticket pushed, approved or not | AC-9 |
| S8-12 | stage 8 | `publish-npm.yml`'s run for each tag a later release ticket pushes | D17, F2 | the record gives, for each such tag, how step 5 concluded on GitHub's runner. For the approved `v<V>` it concluded success. Where it did not, the record gives the step's exit code and F2 applies (S8-11) | AC-9 |
| S8-13 | stage 8 | `npm whoami` in the agent's shell at D20's four points | D20 | each output is quoted and ends with `E401` or `ENEEDAUTH`, the record saying which; a user name or any other output is quoted with what followed (stop, the user's `npm logout`, the next `E401` or `ENEEDAUTH`, or the three retries); after any sign-in under D20's exception, the user's report of npmjs.com's Access Tokens page is quoted. A check of honest procedure: it detects an accidental sign-in, not a hostile one (B4) | AC-10 |
| S8-14 | stage 8 | who created and pushed the tag | D18 | the record quotes the user's message saying they ran the two commands; the agent's commands in the record include no `git tag`, `git push` or API call that creates, moves or deletes a `v*` ref; S8-09 (2)'s `git rev-parse` is after `git fetch origin`. A check of honest procedure: the agent produces this list, and with one GitHub account github.com cannot tell who pushed (B4) | AC-10 |
| S8-15 | stage 8 | MN9's report | D18, D21 | (a)–(c) and (e) quoted and each equal to MN9's expected value, (b)'s GitHub Apps read on the organisation's installed GitHub Apps page, any exception in (b) named with its machine; (d) quoted as a reading that rests on the shared account; the agent's two hints listed as hints | AC-10 |
| S8-16 | stage 8 | the sources | D19 | the user's messages name, for RP2's SHA, the merged pull request's commit page; for RP5 (b), the run page's commit link; for RP5 (c), the Staged Packages tab; for the baseline, the re-read commit page; each reached from the repository's or package's own pages. A source that is a command, a link the agent gave, or the ticket fails the row | AC-10 |
| S8-17 | stage 8 | MN8, in the first later release ticket after revision 3.3, after its first MN9 report and before its RP1 | D18, D21 | for each MN8 run: (b)'s and (c)'s outputs and (d)–(f) quoted, with the probe tag names used, and the outcome named among (i)–(iv); on (ii) or (iv), the ticket stopped before RP1, quotes the user's decision and records the next run, with new probe tag names; the latest run's outcome is (i) or (iii) before RP1; B1's sentence on MN8 and D21's audit-log clause match the result, or a dated note in that ticket says which wording a later fix changes | AC-10 |

**Reading the SH rows (revision 3.2).** "The rule" in SH01–SH05 and SH08–SH10 is D15's acceptance
rule as `release.md` states it, built from the file as seam 0009-S5 says: the trim, then the one
pattern. Its input is a whole message. These rows state what the rule accepts; what the agent does
with a refusal is RP2's text, and its exit is S8-09. `<40 digits>` in SH10 stands for 40 valid
characters and `v<V>` for a version tag such as `v3.2.1`.

## Self-check (revision 3)

The checklist for each new or changed rule: are its parameters complete, is its boundary closed, does
it have an acceptance exit, does it conflict with an existing rule?

- **W8 key sets vs W1–W7.** Every key in the shape belongs to a set. `with` and `name` are optional
  per step, and `working-directory` appears only in steps 7–8 (W6). Exit: W08. No conflict with
  W7: W7 bans job-level `env`, and W8 leaves it out.
- **MR1's layout vs C45.** C45 compares `JSON.stringify`, so layout does not matter to it. M01's text
  check fixes the five lines. Conflict check: the manifest's other one-line objects stay as they are.
  The guard no longer walks this file structurally: O1 (a) compares one exact line, so the walker's
  "one key per line" note is not stretched.
- **RP2 (U8) vs the user's global rule.** U8 makes RP2 win in this repository. R2 puts the sentence in
  `release.md`, which is where an agent reads the procedure.
- **RP5 (a)–(d).** (c) "at least one field compared, otherwise the user decides" closes the
  empty-page case without blocking every release on an npm unknown. Conflict check: F3, which rejects
  an unexpected entry, matches (a).
- **MN order** MN7 → MN2 → MN1. MN1's two-day window starts last, so the environment rule exists before
  the trusted publisher can be used. Exit: S8-04 quotes each.
- **F1–F7.** The table is a list, not a partition. F1 and F2 are told apart by whether the cause lies
  in the commit, and F2 lists the ancestry step's exit codes. Re-run discipline is procedural; F7
  records npm's 409 as a likely backstop. Unknown: whether a rejected version number can be reused.
  D6 never reuses one.
- **O3, O4 and D10.** The release ticket's statuses are fixed for every stage. A fix from F2 is a new
  code ticket landing before the release ticket tags again, so D10's window ends at the tag that first
  stages. Conflict check: hard rule 4. Each stage 8 names its surfaces: terminal, CI, registry and
  the user's report.
- **DS1–DS3.** Every place a round 2 reviewer named is listed. OQ-022 is no longer extended; OQ-028
  takes the new harness.
- **Unknowns carried, not assumed.**
  - Whether `npm stage publish` runs `prepublishOnly`; W6 runs the gate explicitly either way.
  - Whether its log prints a shasum; if not, (c) compares the other fields.
  - What the Staged Packages tab shows (OQ-027).
  - Whether a staged-then-approved version carries provenance; RP6 (b) checks it, and F6 handles it.
  - How long a staged version is kept.
  - Whether staging counts as the first publish (MN6).
  - Whether `npm whoami` answers in an OIDC job; nothing uses it.

## Self-check (revision 3.1)

- **D11 vs U10 and S8-04.** U10 asks for a ruleset that restricts creation and forbids deletion and
  moving; two rulesets deliver exactly that, and the second's empty bypass list is what makes
  "forbids" hold for the maintainer too. S8-04 now quotes both. Conflict check: F3 keeps an
  unauthorised tag, which the second ruleset guarantees; nothing in the procedure moves or deletes a
  tag.
- **D12 vs MN1 and MN3.** The trusted publisher's dist-tag action stays off (MN1): the `latest` move
  is the user's own, with interactive 2FA, which MN3 still allows. F6's exit is unchanged (S8-07
  records the move). Unknown: how fast npm serves the moved tag; RP6's retries do not apply here.
- **D13 vs RP5 (c).** (b) gains a comparison GitHub always offers, so the "user decides" case of
  (c) no longer decides whether a commit was compared. B1's "the commit comparison … is what
  catches this" now holds as written. Exit: S8-02 reports (b).
- **D14 vs D10 and MN1's window.** No `v*` tag is pushed before the release ticket anyway (D10);
  D14 fixes the order for every later release. MN1's two-day window still starts last.

## Self-check (revision 3.2)

Each new guarantee is first checked against the rules that already exist:

| New | Checked against | Result |
|---|---|---|
| D15 | D13 (`git log origin/main` as a source) | Conflict, declared: D15 removes that source. D13's "the user reads it themselves" is kept |
| D15 | RP2's own steps (ancestry check, `git show`, `git tag -a`) | No conflict: these pass the 40 characters to git as an object name. "Never obtains the SHA from anything else" forbids deriving the value, not using it |
| D15, the SHA message | RP2 ("the user confirms two things"), U3 | No conflict: both are still confirmed. The tag name and the source go in messages other than the SHA message, so a refusal never depends on which part of a message the agent would have picked |
| D15, the SHA message | D16 (the user's RP5 report holds three values in one message) | No conflict: the rule governs the SHA message only. The agent takes no SHA from the report; it looks for RP2's SHA in it (S8-10) |
| D15, the SHA message | "does not extract one from a longer text" | Consistent, and now judgeable: a longer message is refused as a whole (SH10), so there is no case in which the agent chooses a part |
| D15, trim | SH05, SH08–SH10, S8-09 | Consistent: one rule, stated once in D15. A message with surrounding ASCII whitespace is accepted (SH08); whitespace inside, quotation marks, backticks and full-width characters are not removed, so the message is refused (SH05, SH09). S8-09 judges the quoted message after the same trim |
| D15, trim | R2, D01 | Closed: R2 pins the trim sentence and allows ` characters from the two ends` once. The SH rows build the trim from the names that sentence lists, so a file listing a fifth name fails (no such name in the test's table), and a file listing fewer fails SH08. Limit: a second trim rule worded without that phrase is not caught by a test; it is read at stage 6 |
| D15, pattern | Regular-expression engines | Closed: the rule is stated in prose (exactly 40 characters). After the trim no value ends in a line feed, so engines whose `$` matches before a final line feed (Python `re`, `grep -E`) give the same answer as JavaScript |
| D15 | U3, U8, RP2's `ls-remote` and one-tag rule | No conflict: the tag is still confirmed first and pushed alone. R2's `git push origin v<V>` is unchanged |
| D15 | RP6 (b), (c) ("RP2's SHA") | No conflict: both read a full value |
| D15 | R2 ("never spells the upstream slug") | No conflict: the new strings name no owner or repository. SH10's address is written with `<owner>/<repository>` and the test builds it without the slug |
| D15 | Git itself | Verified in a scratch repository (git 2.50.1, 2026-12-10): with a tag named after A's 40 digits and a tag named after A's first 7 digits, both at off-`main` X, `git show <A>:package.json` prints A's file, `git tag -a v<V> -m "WXL <V>" <A>` makes a tag whose commit is A, and the ancestry command exits 0 for A and 1 for X. `git show <7 digits>:package.json` prints X's file. Git also accepts upper-case hex; upper case is refused so that "equal" means identical strings |
| D15 | B4 of the chain analysis (agent and user share one macOS account) | Not closed and not claimed: `gh` in a shared account is within the agent's reach. Whether the `gh` path stays is T-0075's |
| D16 | Revision 3 self-check ("closes the empty-page case without blocking every release on an npm unknown") | Conflict, declared: an entry that shows no ref or no full commit is now rejected. OQ-027 is still open (chain analysis R-5), so the next release can cost one version number before RP5 (c) is revised |
| D16 | F3 | No conflict, and no new path: a missing ref or commit fails RP5, and F3's existing trigger and action apply as written |
| D16 | Staged retention unknown (revision 3 self-check), RP5 (a), F1, RP2's one-tag rule | No conflict: nothing waits on a staged entry. If the entry has already disappeared when the user goes to reject it, there is nothing to approve and the tag is still never re-run (F3). RP5 adds one precondition to F3's "next patch": RP5 (c) is revised first; this adds a wait and removes none |
| D16 | "the agent does not compare" vs S8-10 | Consistent: the comparison is the user's act before approval; the agent's check is of the record's strings and never stands in for it. Before approval a difference fails RP5 (F3). After approval the user reads the value again, AC-9 stays unmet until the report matches, and RP6 (b) independently checks the published commit (F6 if it fails) |
| D16 | D13 ("GitHub always shows it") | Holds with a correction: the page displays 7 digits (chain analysis V-3); the full value is the link's address or `gh run view`. Read-only check on run 43432514515 (2026-12-10): `headSha` returns 40 digits |
| D16 | AC-7, S8-01–S8-07 | Untouched. AC-7 was met by 3.1.1 under revision 3.1; no AC-7 row is edited, S8-02 included |
| D16 | RP7, OQ-028 | Consistent: the user's report stays the evidence, now quoted with the values |
| D16 | RP5 (c)'s sign-in sentence (`npm stage view`, `npm logout`) | Untouched: T-0075's |
| AC-9 | Vocabulary ("release ticket" = the epic's last ticket), O3 (b), (c), O4 | Gap, closed: the vocabulary gains "later release ticket", O3 gains (d) and O4 one sentence, so AC-9 has a ticket type, a stage 8 and statuses. The existing term and O3 (a)–(c) keep their meaning. `release.md` and the spec's "Timing and ticket states" carry the same statements (four in `release.md` since the stage 6 fix round), and R2 pins them in `release.md` |
| S8-12 | S8-11 | Consistent: S8-09 and S8-10 are met by the first approved `v<V>`; S8-12 is recorded for every tag, and a step 5 that did not succeed is an F2 attempt under S8-11 |
| D17 | W6 ("verbatim"), W7, W8, W5 | No conflict: one `run` string changes; no banned string, no new key, does not start with `npm ` |
| D17 | D5 | No conflict: both commands only read |
| D17 | K12 (CI checkout shape) | Consistent in tests: `create-wxl/test/publish.test.mjs`'s K12 cases verify `refs/remotes/origin/main` in that shape. The real runner is first observed at the next tag (S8-12) |
| D17 | F2's exit codes | Preserved: exit 1 off `main`; 128 when the ref is absent (verified, git 2.50.1). `--quiet` is not used |
| D17 | The full name alone | Side effect found and closed: with `refs/remotes/origin/main` absent and `refs/tags/refs/remotes/origin/main` present, the bare `merge-base` command exited 0; with `show-ref --verify` first it exits 128 (W14) |
| D17 | Other workflows that name `origin/…` | Out of scope, stated in D17: it covers the two checks this spec defines. `quality-gates.yml` compares against a pull request's base and is not a release check |
| D17 | D8 | Unchanged |

The checklist, per decision:

- **D15 vs D13 and RP6.** One source is removed (`git log origin/main`); the two kept are
  server-side. Parameters: what is judged (the whole SHA message), the trim (four characters, both
  ends), the 40-character rule, the two sources, what the agent does on a refusal. Boundaries:
  SH01–SH05, SH08–SH10. Exit: AC-6 for the rule, S8-09 for the agent's refusals. A 40-digit name
  wins over a same-named or prefix-named tag in every command RP2 runs (SH06). Not closed: `gh` in
  an account the agent shares (T-0075).
- **D16 vs revision 3's RP5 (c) and F3.** "At least one field" and "the user decides" are withdrawn
  for ref and commit. An npm that shows neither fails RP5 and is rejected under F3 as written; no
  new path exists. The cost is one version number, and the next tag waits for RP5 (c)'s revision.
  The user's comparison and the agent's record check are separate acts with separate times. Exit:
  S8-10, S8-11, AC-9.
- **D17 vs W6–W8, D5, K12, F2.** One `run` string changes. Exit codes: 0, 1, and 128 when the ref
  is absent (W12–W14). The runner itself is first observed at the next tag (S8-12); a failure there
  is F2.
- **AC-9 vs the vocabulary, O3, O4.** "Later release ticket" is a new term; O3 (d) and O4's sentence
  give it a stage 8 and statuses. AC-7 and its rows are not edited.
- **What no test reaches.** The agent's own behaviour on a refused message has no code seam: SH rows
  test the rule the document states, and S8-09 is where the behaviour is judged.
- **Unknowns carried.** Whether the signed-in GitHub pages display more than 7 digits (V-3 was
  signed out); what the Staged Packages tab shows (OQ-027); the runner's checkout shape for the new
  step 5 (S8-12).

## Self-check (revision 3.3)

Each new guarantee is first checked against the rules that already exist. Finding ids in this
section (CC-, ADV-, R2-) are those of the two independent reviewers and the re-check of the
revision 3.3 draft; "T-0075's Q1" to "T-0075's Q13" are the user's answers of 2026-12-12 to that
draft's questions, not the stage 1 decisions Q1–Q4 above. T-0075's Comments summarise
both and quote the answers.

| New | Checked against | Result |
|---|---|---|
| D19 | revision 3.2's self-check row for D15 and B4 (D15 vs B4: "Whether the `gh` path stays is T-0075's") | Answered: removed from every source the user compares. C1 closed for those reads; C2 closed by the user's navigation; browser profile left in B4 |
| D18 | U3 ("The agent pushes the release tag") | Conflict, declared: superseded by D18, which is the user's own later decision (2026-12-11). U3's "only after the user confirms" survives as RP2's confirmation |
| D18 | U8 (one tag, never `--tags`), RP2's one-tag rule, F5; the user's global Release rule (`git tag` + `git push --tags`) | No conflict: the user pushes one tag at a time with `push origin v<V>`. Round 1 (ADV-07): "whatever a general rule says" is now attached to the tag ban itself in RP1 and RP2, and pinned (R2 3.3 string 5) |
| D18 | D15 ("writes the 40 characters unchanged wherever a command names the commit") | No conflict: the agent writes them into the commands it hands to the user |
| D18 | S8-09 (2) (`git rev-parse refs/tags/v<V>^{commit}`) | No conflict: run after `git fetch origin`, which fetches the user's tag; S8-14 says so |
| D18 | SH06 (runs `git tag -a` from `release.md`) | No conflict: the command string is unchanged; who runs it does not matter to the test |
| D18 | R2's `git push origin v<V>` and the 3.0 string list | Conflict, declared and closed: the string is replaced by `git -c credential.helper= push origin v<V>` (TP-02) |
| D18 | RP1 "user merges", T-0083's merge by the parent | No conflict, not changed; the token can merge as today (RP1 unchanged: who merged is not part of D19's check) |
| D18 | F1's and F4's re-runs, PR check re-runs (T-0082:63, T-0055:334), RP7 "agent, user" | T-0075's Q4 answered Actions read: every re-run is the user's, on github.com; RP7's Who stays "agent, user" (round 1, CC-09, ADV-06) |
| D18 | RP4 (agent replaces Release notes) | No conflict: Contents write covers releases |
| D18 | Code tickets that change `.github/workflows/` (T-0071, T-0074) | No conflict with Workflows write. Without it the agent could not push those branches; a branch workflow cannot reach environment `npm` (MN2, U2) |
| D18 | MN7's creation ruleset bypass (Repository admin role), for the agent's token and for the user's tag-push credential | Round 1 (CC-02, ADV-01): both tokens belong to one account and lack Administration, so GitHub is expected to treat them alike. MN8 probes both, after the first MN9 and before RP1; outcome (i) makes the tag rule procedural, as the user chose (T-0075's Q1, ii'), (ii) and (iv) stop the release before RP1 for the user's decision and a new MN8 run with new probe tag names, RP2 reading the latest run (re-check R2-02), (iii) is enforcement. B1 and B4 hold for each outcome |
| D18 (no admin credential stored) | D19 and D21 (the user reads github.com pages and changes rulesets there, in a browser on the shared account) | Round 1 (CC-04, ADV-04): conflict found and closed: D18's ban is narrowed to command-line credentials (tokens, OAuth app authorizations, git and `gh` credentials); the signed-in github.com session is named in B4 as the admin credential left on the account |
| D18 | `CONTRIBUTE.md` Maintainer Setup (`gh api -X POST/PUT/GET …/rulesets`, :355, :424, :501) | Round 1 (CC-07, ADV-06): conflict found and closed for upstream: the subsection says upstream makes these changes on github.com; derived repositories unaffected; no command-line exception added |
| D18 | `docs/agents/workflow.md:87-89` (a deployment ticket's stage 8 on a real temporary instance; T-0077:3566-3569, T-0079:470-473 used `gh repo create`, the Pages API and `gh workflow run`) | Round 1 (ADV-06): conflict found; closed by T-0075's Q9 (A): those steps are the user's, on github.com; D18's text says so |
| MN8 (probe tags) | RP7 and D6, D21 ("nobody following this procedure moves or deletes a tag") | Round 1 (CC-06, ADV-10): conflict found and closed: the probe tags are left in place; nobody deletes them. They are not `v*`, and `release.yml` and `publish-npm.yml` run on `v*` tags only, so they trigger nothing |
| MN8's timing (before RP1) | RP2's "before the first tag" order; S8-17 | Consistent: RP2 requires MN8 reported after the first MN9 and before RP1, with the latest run's outcome (i) or (iii); S8-17 records every run in the same ticket (re-check R2-02, R2-04) |
| MN9 (b) account-wide | D19 (the user's check comes from the page) | Round 1 (CC-05, ADV-05): (b) now asks only what the pages show, account-wide; the machine-side reading is (d), recorded as resting on B4 |
| D18, browser rule | O3 (c) ("The agent's browser cannot sign in to the user's npm account") | Consistent: D18 extends it to GitHub and to tools that drive the user's own browser |
| D18 | MN9 vs D19 ("anything the agent obtains with `gh` is a hint") | Consistent: the agent's two `gh` reads are recorded as hints; MN9's check is the user's reading on github.com |
| D19 | D15, D16 (two sources each) | Conflict, declared: narrowed to one each, by closing sentences; D15's acceptance rule and SH01–SH10 untouched |
| D19 | S8-09 (3) "one of D15's two", S8-10 "and its source" | Round 1 (CC-12): S8-09 (3) gains a closing sentence pointing to D19's page and S8-16; S8-10 not edited, S8-16 narrows it |
| D19 (RP1's pull request recognised by its diff) | "Not a new decision: who merges"; V-7 | Consistent: who merged is not part of the check; the criterion is what the Files changed tab shows (round 1, ADV-17) |
| RP2's user steps (own clone after `git fetch origin`; check the 40 characters in the command; stop on any other git output) | D15 ("the agent never … proposes" a value) | No conflict: the user compares the agent's command with the SHA the user read; the agent still writes the user's 40 characters unchanged (round 1, CC-13, ADV-15) |
| D19 | SH10's `{"mergeCommit":{"oid":…}}` case | No conflict: a refusal case stays useful though `gh pr view` is no longer a source |
| D19 | RP6 (agent's `npm view`, provenance) | No conflict: RP6 is the agent's verification after approval, not a value the user compares |
| D19 | S8-12 (step 5's conclusion, read by the agent with `gh` in T-0083) | No conflict: a record of the agent, not a user comparison; `release.md` names no `gh run view` |
| D20 (pass = `E401`) | `npm logout`'s effect on the user configuration (npm 11.19.1 removes the token; `npm whoami` then prints `ENEEDAUTH`) | Round 1 (CC-01, ADV-02): conflict found and closed: the pass is "npm refuses the agent's shell", `E401` or `ENEEDAUTH`, the record saying which; a user name stays a stop; other output goes to the retries. T-0075's Q10 confirmed the reading of the user's "401" |
| D20, D22 | B2 ("a credential that MN1 and MN3 remove") | Round 1 (ADV-11): conflict found and closed: B2 narrowed in spec and trace; an interactive session under D20's exception is not refused by MN3, and B4 applies |
| D20's exception window | B4 Protects; S8-13 | Round 1 (ADV-08, ADV-14): under a compromised agent the window is not bounded; named as a residual in D20 and B4; S8-13 and S8-14 are labelled checks of honest procedure, not controls; T-0075's Q11 adopted the Access Tokens check after each exception sign-in, which narrows and does not close the residual |
| D20 | RP7 ("the agent never … signs in to npm") | Consistent; `npm whoami` signs nothing in. On a user name the agent does not run `npm logout` itself: it uses nothing from the session |
| D20 | MN1's collaborator check (S8-04 names `npm access list collaborators create-wxl`) | S8-04 not edited (AC-7 met, T-0073). Later MN1 or MN6 reports use the website, or the exception |
| D20 | F6 (D12: `npm dist-tag add`, `npm deprecate`, 2FA) | No conflict: same commands, now inside the one-operation exception |
| D20 | Further Notes "whether `npm whoami` answers inside an OIDC job" (the spec's Further Notes) | No conflict: D20's `npm whoami` runs in the agent's shell, not in the job |
| D20 | T-0075's Deliverable "or in a macOS account the agent does not run as" and first criterion | Conflict, declared: the user chose no second account; both reworded in T-0075's ticket |
| D21 | D6, D11, F3 ("MN7 forbids deleting it") | No conflict: F3 holds while the ruleset is active; D6 becomes a procedural rule plus D21's condition |
| D21 | D11's statement on a single ruleset | Unchanged and still true |
| D21 | CHANGELOG rules (release-note skill for new entries) | No conflict: an in-place correction of a released line, not a new entry; the commit uses `/tw-emoji-commit` |
| D22 | S8-04 ("MN3's option text verbatim", AC-7) | Not edited: AC-7 was met with the difference recorded (T-0073:213-219) |
| D22 | B1 "a leaked token cannot publish", the spec's Solution, :97-98 | Narrowed to tokens that bypass 2FA, matching what the option does |
| AC-10 | AC-9, O3 (d), O4 | Consistent: same ticket type and stage 8; O3 (d) and O4 name both |
| R2 3.3 excluded `npm access list collaborators` | R2's MN1 wording | Consistent: MN1 no longer names the command |
| R2 revision 3.2 string `until AC-9 holds` | the new "Later release tickets" wording | Round 1 (CC-08, ADV-03): an earlier wording dropped the string; the wording now keeps it and adds `until AC-10 holds too` (R2 3.3 string 16); the trace paragraph is edited with the spec's |
| R2 excluded `disallow tokens`, `the agent included` | npm's label; the new release.md text | No conflict: the label reads "disallow bypass 2fa tokens"; no new sentence contains either string |
| D04 (new row) | T-0075's second acceptance criterion; AC-6's closing list | Consistent: the criterion now has a row (D04), a test plan row (TP-10) and an id in AC-6's list (round 1, CC-03, ADV-09) |
| TP-06's finder (SH11) | MN8 (c)'s probe command, which also starts `git -c credential.helper= push origin ` | Re-check R2-01: conflict found and closed: the finder matches the exact span `git -c credential.helper= push origin v<V>` and fails on none or on two or more, so MN8's command never counts, and a second copy of the push command fails the test rather than passing on the first |
| MN8 (ii), (iv) | RP2 ("the latest MN8 run's outcome is (i) or (iii)"), D6 (no tag deleted) | Re-check R2-02: conflict found and closed: after the user's decision MN8 runs again with probe tag names no earlier run used, so no probe tag is reused or deleted; RP2 reads the latest run; S8-17 records each run |
| The three sentences on what D18 keeps from the agent (spec summary, spec "Guards and controls", release.md :28-29) and CONTRIBUTE's upstream sentence | B4 Does not protect (the user's signed-in github.com session is an admin credential on the account) | Re-check R2-03: conflict found and closed: each now says the agent's own tools hold no admin right; none says no admin credential is on the account. D04 lists them, so stage 6 reads them (TP-10) |
| MN9 before MN8 | MN8's agent probe; RP2's "before every tag" MN9 | Re-check R2-04: consistent: the first MN9 report comes before MN8, so the agent's probe runs with the token MN9 read; MN9 is still reported again before the tag |
| MN9 (b)'s GitHub Apps on the organisation's installed GitHub Apps page | D19 (the user reads github.com pages); B4 | Re-check R2-05: consistent: still a github.com page the user reaches themselves; the user's Authorized GitHub Apps page names the apps, the organisation's page shows their repository permissions |
| MN9 (e) owners | D21 ("or an organisation owner"), B4 | T-0075's Q7: consistent: D21 names owners as able to disable the ruleset; MN9 (e) makes them a per-tag reading, the hint of 2026-12-12 (the upstream maintainer alone) recorded as a hint only |
| D20's Access Tokens check (T-0075's Q11) | B4 Does not protect; Further Notes | Consistent: the check narrows, not closes, the residual, because whether the page lists a session started by `npm login` is not verified (Further Notes says so); S8-13 records the report |
| `AGENTS.md` hard rule (T-0075's Q13) | U8, D18, R2's `## Reference` check, `scripts/verify-project.py` | Consistent: one sentence restating D18's ban with its "whatever a general rule says"; the `## Reference` line stays; verify-project runs with the change at stage 5 (TP-11) |
| D05 (new row) and R2's revision 3.3 strings 17–19 | D18's browser rule (T-0075's Q3) and temporary stage 8 instances (T-0075's Q9), D20's sign-ins the user did not start; R2, D01, D04, TP-04, AC-6's closing list; R2's excluded strings | Independent check F-01: gap found and closed: the three rules had no row, no R2 string and no stage 6 reading, so a `release.md` without them passed every check. They now have a row (D05), three R2 strings (D01, TP-04) and a reading (TP-12), and AC-6's closing list reads D01–D05. The spec states them in its release-procedure bullet. No new string contains an excluded one; `whose address the agent supplied` agrees with D19's "not through a link, number or address the agent gives" |

The checklist, per decision (parameters, boundary, exit, conflict):
- **D18.** Parameters: the token's repository and five permissions (Actions read, T-0075's Q4; Workflows read and write, T-0075's Q5); what may not be stored for command-line use and where; the browser session as the named residual; the two commands; the tag-push token's permissions; the browser rule; temporary stage 8 instances (T-0075's Q9). Boundaries: stored helper (SH11), role bypass for both tokens (MN8, four outcomes), per-release state (MN9). Exits: AC-6 (SH11, D01, D04; D05 for the browser rule and the temporary stage 8 instances, independent check F-01), AC-10 (S8-14, S8-15, S8-17).
- **D19.** Parameters: three sources and the baseline; navigation; hints. Exits: AC-6 (D01's excluded strings), AC-10 (S8-16).
- **D20.** Parameters: the website, the one-operation exception, four `npm whoami` points, the outputs (`E401` or `ENEEDAUTH`, user name, other) and what follows each; sign-ins the user did not start. Exits: AC-6 (D01; D05 for sign-ins the user did not start, independent check F-01), AC-10 (S8-13).
- **D21.** Parameters: the active ruleset, who can change it, the audit log, what is not claimed. Exits: AC-6 (D03), AC-10 (S8-17 for the audit log).
- **D22.** Parameters: the label and the wrong option. Exits: AC-6 (D01, D03).

**Unknowns carried, not assumed.** Whether a role bypass applies to every token of an admin's account (MN8); whether the organisation audit log lists ruleset changes (MN8 (f)) and for how long; whether npmjs.com can list collaborators, move a dist-tag or deprecate one version (D20's exception); whether `npm logout` ends the token on the registry (npm's documentation says so; not tested); whether a token without Workflows can push a tag at a commit whose tree holds `.github/workflows/` (MN8 (c)); whether npmjs.com's Access Tokens page lists a session started by `npm login` (T-0075's Q11); whether the signed-in GitHub pages show more than 7 digits (V-3); who the organisation's owners are as the user reads them (MN9 (e); a hint of 2026-12-12 named the upstream maintainer alone).
