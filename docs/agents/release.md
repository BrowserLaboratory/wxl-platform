# Releasing create-wxl and WXL

This procedure applies upstream only: in the upstream repository (`UPSTREAM_SLUG` in
`scripts/fork-init.ts`). A fork or a teacher's range carries this file and
`.github/workflows/publish-npm.yml`, but the workflow's job is skipped outside upstream and npm's
trusted publisher names upstream only, so nothing here applies there.

Spec: `.proj.specs/0009-npm-trusted-publishing/` (decisions D1–D22, U1–U10). Here "the user" is the
upstream maintainer, who controls the repository and the npm package. A release ticket is the epic
or maintenance ticket that bumps the version; it follows the steps below in order. A later release
ticket is one after epic 0009's close. Four things hold for it: its stage 8 is AC-9 and, from
revision 3.3, AC-10; its PR merges after its stages 6–7, and the evidence rule of stage 8 (the
user's report for the npm pages) applies to it unchanged; it is `review` from stage 6, stays
`review` after its PR merges until AC-9 holds and, from revision 3.3, until AC-10 holds too, and
then becomes `done`; and its record notes, for each tag it pushed, how step 5 of `publish-npm.yml`
concluded on GitHub's runner, with the step's exit code where it did not succeed (S8-12). RP2, RP5
and the section on who holds which credential name the rest of what the record holds for AC-9 (S8-09
to S8-11) and, from revision 3.3, for AC-10 (S8-13 to S8-17). `<V>` is the root manifest's
`version`, equal to create-wxl's.

## How a release reaches npm

Pushing the tag `v<V>` starts two workflows. `release.yml` makes the GitHub Release and its asset.
`publish-npm.yml` checks that the tagged commit is on `main`, runs the publish gate (X1–X9), then
runs `npm stage publish` to stage the version on npm through trusted publishing (OIDC): no token is
stored anywhere. The staged version is not installable until the user compares it and approves it
with 2FA. Each version should carry a provenance statement naming the repository, workflow, tag and
commit that built it; RP6 (b) checks it, and F6 handles its absence.

The gate's X9 and the ancestry step guard against mistakes; they are not controls (D8). The
controls are MN7, MN2, MN1, the comparison and approval in RP5, and MN3. D18–D20 keep the
repository's admin right and any npm sign-in out of the agent's own tools; what stays within its
reach on the shared account is in the next section and the last.

## Who holds which credential

The agent and the user share one macOS account, so anything stored there is within the agent's
reach.

- The agent works with a fine-grained token that has no repository administration permission (D18):
  the upstream repository alone; Actions read, Contents read and write, Metadata read, Pull requests
  read and write, Workflows read and write. No token, OAuth app authorization, or git or `gh`
  credential with Administration or the `repo` scope is stored for command-line use on the account.
  Rulesets, environments and repository settings are changed only by the user, on github.com. The
  agent never operates a browser or an app that is signed in to the user's GitHub or npm account,
  and the host's built-in browser (for example Claude Code's Browser pane) holds no such sign-in.
  Creating a repository, enabling Pages or dispatching a workflow outside the upstream repository
  for a deployment ticket's stage 8 is the user's step, on github.com, not the agent's. The user's
  signed-in github.com session in the account's browser is an admin credential within reach of
  anything that runs on the account; see the last section.
- The user creates and pushes every `v*` tag with the tag-push credential: a fine-grained token for
  the upstream repository alone with Contents read and write and Metadata read, never stored in any
  file, keychain or helper of the account, and typed when git asks for it (RP2). The agent never
  creates, pushes, moves or deletes a `v*` tag, whatever a general rule says (U8, D18).
- The npm CLI is never signed in on the account (D20). Every npm step is done on npmjs.com; an
  operation the website cannot do is signed in for that operation alone and followed at once by `npm
  logout --registry=https://registry.npmjs.org/`, run in the same terminal before anything else is
  run. After each such sign-in (MN1, MN6 and F6 refer to this rule) the user checks npmjs.com's
  Access Tokens page for a token left by that sign-in and reports it. Reading a staged entry is not
  a reason to sign in to npm: the Staged Packages tab is its only source (D19). The agent runs `npm
  whoami --registry=https://registry.npmjs.org/` before the tag, after the user approves or rejects,
  at RP6, and after any such sign-in, records `npm config get registry` with it as a hint, and
  records that the output ends with `E401` or `ENEEDAUTH`, and which. If it prints a user name, the
  agent uses nothing from it and stops; the user runs `npm logout
  --registry=https://registry.npmjs.org/`, and the release waits for `E401` or `ENEEDAUTH`; the
  record keeps both outputs. Any other output (a network error, for example) is not a pass: the
  agent runs it again, up to three times, five minutes apart, and stops if none ends with `E401` or
  `ENEEDAUTH`. This record catches a sign-in left by mistake; it is not a control against a
  compromised agent. The user never completes an npm or GitHub sign-in, 2FA prompt or approval page
  whose address the agent supplied.
- Every value the user compares in RP2 and RP5 is read on a github.com or npmjs.com page the user
  reaches from the repository's or package's own pages, not through a link, number or address the
  agent gives (D19); at RP5 the run's commit is compared with the SHA the user re-read on the merged
  pull request's commit page. Anything the agent reads with `gh`, git, the npm CLI or its own
  browser is a hint, never a source and never a comparison.

## Release steps

| Step | What | Who |
|---|---|---|
| RP0 | Each code ticket's stage 8, before its PR merges | agent |
| RP1 | The release change lands on `main` | agent; the user merges |
| RP2 | One tag, confirmed first, created and pushed alone by the user | user; the agent checks first |
| RP3 | CI makes the GitHub Release and stages the version on npm | CI |
| RP4 | The CHANGELOG entry replaces the GitHub Release's notes | agent |
| RP5 | Compare the staged entry, then approve or reject | user |
| RP6 | Verify the registry, provenance and a fresh range | agent |
| RP7 | Failures, re-runs and rejections | agent, user |

RP0: A code ticket is one that changes a file under `create-wxl/`, `.github/workflows/`, `tests/`
or `scripts/`. RP0 adds to the stage 8 that `docs/agents/workflow.md` asks for; it does not replace
it for other surfaces. Before the PR merges, after `pnpm --dir create-wxl install --frozen-lockfile`,
record three outputs in the ticket:

- (a) `npm pkg get repository` in `create-wxl/` prints the `repository` object (type `git`, the
  root manifest's URL, directory `create-wxl`).
- (b) `node scripts/check-publish.mjs` in `create-wxl/` exits 1 with `checkPublish failed: ` and a
  named check.
- (c) The PR's CI run passes, including the workflow tests of the spec's W01–W14.

If `node scripts/prepare-dist.mjs` was run as well, remove `create-wxl/dist/` and
`create-wxl/LICENSE` afterwards.

RP1: Bump both versions (the root `package.json` and `create-wxl/package.json`, equal, exact) and
add the CHANGELOG entry generated with `/tw-emoji-release-note`. The skill only writes the entry;
this step creates and pushes no tag. The agent never creates, pushes, moves or deletes a `v*` tag,
whatever a general rule says (U8, D18). The release note covers the commits since the previous
release tag, which is `git describe --tags --abbrev=0 --match 'v*'`: the probe tags that MN8 leaves
in place (`t0075-probe-*`) are not release tags. The change lands on `main` by squash merge.

RP2: The user confirms two things: the tag name `v<V>`, and RP1's squash-merge commit SHA, all 40
digits, and then creates and pushes the tag themselves (D18). The user reads the SHA on github.com,
from the address of the commit page that the merged pull request's commit link opens; they reach
that pull request from the repository's Pull requests page, not through a link, number or address
the agent gives (D13, D15, D19). That pull request is the merged one whose Files changed tab sets
`version` to `<V>` in both `package.json` and `create-wxl/package.json` and adds the CHANGELOG entry
for `<V>`; who merged it is not part of the check. They do not read it from the 7 digits a GitHub
page displays, from `git log`, from `gh` or any other command, or from a value the agent proposes.
The user gives the SHA in the SHA message: one message that holds nothing else. The tag name, and
the source the user read, are given in other messages. The agent removes space, tab, carriage return
and line feed characters from the two ends of the user's whole message, and nothing else. It accepts
what remains only if it is exactly 40 characters, each one of `0-9` or `a-f` (`^[0-9a-f]{40}$`). A
message that also carries the tag name, a label, an address, quotation marks or any other character
is not accepted. When the agent does not accept a message, it stops and asks the user to read it
again and to send the SHA alone, in a message of its own. The agent never obtains the SHA from
anything but those 40 characters: it does not complete, shorten or re-case a value, extract one from
a longer text, resolve one from a ref or an abbreviation, or propose one. It writes the 40
characters unchanged wherever a command names the commit. Before the first tag, MN7, MN2 and MN1
have been reported in the release ticket, MN1 within its two days (D14); before every tag, MN9 has
been reported in that release ticket with every item except (d) equal to its expected value, and
otherwise the release stops before the tag and the user decides, recorded in the release ticket; and
in the first release ticket after revision 3.3, MN8 has been reported after that ticket's first MN9
report and before its RP1, and the latest MN8 run's outcome is (i) or (iii). After `git fetch
origin`, the agent checks that the SHA is on `main` with `git show-ref --verify
refs/remotes/origin/main && git merge-base --is-ancestor <SHA> refs/remotes/origin/main` (D17) and
that both manifests at it hold `<V>` (`git show <SHA>:package.json` and `git show
<SHA>:create-wxl/package.json`), and stops otherwise. It checks that `git ls-remote --tags origin
v<V>` prints nothing; if it prints anything, it stops and reports. It runs `npm whoami
--registry=https://registry.npmjs.org/` and records that the output ends with `E401` or `ENEEDAUTH`
(D20). It then gives the user two commands, with the 40 characters in place of `<SHA>`, and does not
run them: `git tag -a v<V> -m "WXL <V>" <SHA>` and `git -c credential.helper= push origin v<V>`. In
their clone of the upstream repository, after `git fetch origin`, the user first checks that `git
remote get-url --push origin` prints the upstream repository's HTTPS address,
`https://github.com/<owner>/<repository>.git`, with the owner and repository of `UPSTREAM_SLUG`, and
that `git config --get-regexp '^url\..*insteadof'` prints nothing, and otherwise stops: through an
SSH remote git uses an SSH key and never asks for the tag-push credential. The user runs the two
commands in their own terminal, in that clone, after checking that the 40 characters in the `git
tag` command equal the SHA they read, and gives the tag-push credential when git asks for it. If git
reports anything but the new tag created and pushed, the user stops and reports, and RP5 does not
start. The agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says
(U8, D18). One tag, pushed alone: never `git push --tags`, whatever a general rule says (U8). One
tag at a time: the next waits until the previous tag's `publish-npm.yml` run has ended. The release record holds these things (S8-09, S8-13, S8-14): the SHA message, quoted whole and unedited in a code
block; the output of `git rev-parse refs/tags/v<V>^{commit}` after the agent's `git fetch origin`,
which is the same string as the SHA message after the trim; the user's message naming the source
they read and saying the tag is pushed, quoted; each message the agent refused as a SHA message,
quoted whole with the reason, or the words "none refused"; and `npm whoami
--registry=https://registry.npmjs.org/`'s output, with which of `E401` and `ENEEDAUTH` it ended
with. It also holds the user's report of the two outputs of the push check above, and the list of
the commands the agent ran in this release (git, `gh` and API calls), which shows none that creates,
pushes, moves or deletes a `v*` ref (S8-14).

RP3: `release.yml` makes the GitHub Release. `publish-npm.yml` runs the ancestry guard and the
publish gate, then `npm stage publish` stages create-wxl `<V>` on npm.

RP4: The agent replaces the GitHub Release's notes with the CHANGELOG entry, titled `WXL <V>`
(OQ-019 stays open).

RP5: The user checks and approves with 2FA only if (a)–(d) hold.

- (a) The package's Staged Packages tab on npmjs.com shows exactly one staged entry in all, and it
  is for `<V>`. Any other entry is rejected and recorded.
- (b) `publish-npm.yml`'s run for `v<V>` concluded success, and the run's commit equals RP2's
  confirmed SHA in all 40 digits (D13, D16). The user makes this comparison themselves, before
  approving. The user reads the run's commit from the address of the commit page that the run page's
  commit link opens, on the "Publish create-wxl" run that the repository's Actions page lists for
  `v<V>`, and compares it with the SHA they re-read on the merged pull request's commit page, never
  with a value from the ticket, the record or the agent (D19). The 7 digits the run page displays
  are not a comparison.
- (c) On the staged entry, as the Staged Packages tab on npmjs.com shows it (D19), the user always
  compares two fields (D16): ref = `refs/tags/v<V>`, and commit = RP2's confirmed SHA in all 40
  digits. A commit shown shortened counts only when npm also gives its full value, and then the full
  value is the one compared. Every other field shown is compared as well: repository = the upstream
  repository, workflow = `publish-npm.yml`, shasum = the one the user reads in the run's log. A
  field that differs fails RP5. If npm shows no ref, or no commit in all 40 digits, for the entry,
  (c) does not hold, the user does not approve, and the version fails RP5 (F3); the next patch is
  not tagged until RP5 (c) has been revised under a new D-number.
- (d) `release.yml`'s run for `v<V>` concluded success.

Anything the agent reads with `gh`, git, the npm CLI or its own browser is a hint, never a source
and never a comparison (D19). Reading a staged entry is not a reason to sign in to npm (D20). After
the user approves or rejects, the agent runs `npm whoami --registry=https://registry.npmjs.org/` and
records that the output ends with `E401` or `ENEEDAUTH` (D20, S8-13).

The agent does not read the run's commit or the staged entry for the user, and no statement by the
agent counts as the comparison in (b) or (c). The fields seen go into OQ-027, whether or not the
version is approved. The release record quotes the user's report with three values as the user read
them: the run's commit (40 digits) and its source, the staged entry's ref, and the staged entry's
commit (40 digits). The report says the user compared them before approving, and any other field
shown is listed for OQ-027. The agent checks whether RP2's SHA appears in the quoted report as each
of the two commits, and that the ref is `refs/tags/v<V>`, and says so at once if one differs
(S8-10). The record gives the F-row of every attempt that was not approved. For F3 under (c) it says
which case held: (1) no ref shown; (2) no commit shown; (3) the commit shown only shortened; (4) a
field differed, with both values. After (1) to (3) the fields shown go into OQ-027 and the next tag
waits for RP5 (c)'s revision (S8-11).

RP6: The agent checks three things, retrying a failed read up to three times, five minutes apart.
Before (a), it runs `npm whoami --registry=https://registry.npmjs.org/` and records that the output
ends with `E401` or `ENEEDAUTH` (D20, S8-13).

- (a) `npm view create-wxl version` and `npm view create-wxl dist-tags.latest` print `<V>`.
- (b) `npm view create-wxl@<V> dist.attestations` is present, and the provenance statement at its
  URL names the upstream repository, `.github/workflows/publish-npm.yml`, `refs/tags/v<V>` and
  RP2's SHA.
- (c) `npm create --yes wxl@latest <folder> -- --no-setup` in an empty folder exits 0 and writes
  `range.json` with `<V>` and RP2's SHA.

RP7: Failures, re-runs and rejections follow F1–F7 below. The agent never approves, rejects,
deprecates, moves a dist-tag, publishes, signs in to npm, creates or pushes a `v*` tag, moves or
deletes a tag, or changes a ruleset, environment or repository setting: those are the user's, or
nobody's.

## The user's steps outside the repository

MN7, MN2, MN1, MN3, MN4, MN5 and MN6 in this order, as the table lists them; MN8 and MN9 at the
times their When gives. Each is reported in the release ticket that first depends on it.

| Step | What | When |
|---|---|---|
| MN7 | Two tag rulesets for `v*` | Before any `v*` tag |
| MN2 | Environment `npm`, tags `v*` only | Before MN1, and before any `v*` tag |
| MN1 | npm trusted publisher; revoke tokens | After MN2, within 2 days before the first tag |
| MN3 | Require two-factor authentication and disallow bypass 2fa tokens (recommended) | After the first approval |
| MN4 | Approve or reject each staged version | Every release |
| MN5 | Delete the trusted publisher before a rename | When that happens |
| MN6 | Recreate an expired trusted publisher | Before a new tag or re-run while it is expired |
| MN8 | Probe both tokens against a tag ruleset; read the audit log | Once, in the first later release ticket after revision 3.3, after its first MN9 and before its RP1 |
| MN9 | Read the token, key, app and owner pages | Before every `v*` tag; in the first later release ticket after revision 3.3, also before MN8 |

MN7: On GitHub, Settings → Rules → Rulesets, in the repository `wxl-platform` of the organisation
`BrowserLaboratory`, create two tag rulesets targeting `v*` (U10, D11). The first restricts
creations, with the upstream maintainer as its only bypass actor. The second restricts updates and
deletions, with no bypass actor at all. Both have enforcement status "Active": a ruleset left in
"Evaluate" or "Disabled" enforces nothing. A ruleset's bypass list covers all of its rules, so a
single ruleset would let the maintainer, and anyone holding their credentials, move or delete a
release tag. While the second ruleset is active, no credential can move or delete a release tag;
only someone with admin rights on the repository can first disable or change it, and GitHub is
expected to list that change in the organisation's audit log (MN8 (f) checks this), as D21 says.

MN2: On GitHub, Settings → Environments, create the environment `npm` in the repository
`wxl-platform` of the organisation `BrowserLaboratory`. No required reviewer. Deployment branches
and tags: "Selected branches and tags" with exactly one rule, of type tag, pattern `v*` (U2). Do
this before any `v*` tag is pushed (D14): a workflow that names a missing environment makes GitHub
create it without that rule.

MN1: On npmjs.com, create-wxl → Settings → Trusted publishing, add one GitHub Actions publisher with
six fields: provider GitHub Actions; owner `BrowserLaboratory`; repository `wxl-platform`; workflow
file `publish-npm.yml`; environment `npm`; allowed actions with stage on, direct publish off and
dist-tag off. It must be the package's only trusted publisher. In the same sitting, on npmjs.com,
revoke every token that can publish create-wxl (U6) and check that the upstream maintainer is the
package's only collaborator; if the website cannot show the collaborators, sign in for that check
alone, run `npm logout --registry=https://registry.npmjs.org/` at once, and follow the Access Tokens
check of the section on who holds which credential (D20), only when MN1 or MN6 is reported. Do it no
more than two days before the first tag: a configuration without a successful first publish expires
after two days.

MN3: After the first staged version is approved, create-wxl → Settings → Publishing access: "Require
two-factor authentication and disallow bypass 2fa tokens (recommended)", npm's label for it. Not
"Require two-factor authentication or a granular access token with bypass 2fa enabled". The option
refuses tokens that bypass 2FA; it does not refuse a signed-in session, which is why the npm CLI
stays signed out.

MN4: Approve or reject each staged version, as RP5 says, with 2FA.

MN5: Delete MN1's configuration before renaming or transferring the GitHub organisation or
repository.

MN6: If MN1's configuration has expired, delete it and create it again (it cannot be edited), with
the same six fields, reported again in that release's record. A sign-in it needs follows the same
one-operation rule (see the section on who holds which credential).

MN8: (a) On github.com, Settings → Rules → Rulesets, the user creates a temporary tag ruleset
targeting `t0075-probe-*` that restricts creations, with the same bypass actor as MN7's first
ruleset, enforcement "Active". (b) The agent, with its own credential, runs `git push origin <the 40
digits of refs/remotes/origin/main>:refs/tags/t0075-probe-<a>` and records the output. (c) The user,
in their own terminal, once RP2's push check holds, runs `git -c credential.helper= push origin <the
same 40 digits>:refs/tags/t0075-probe-<b>`, gives the tag-push credential, and reports git's output.
`<a>` and `<b>` are the two lowest numbers no earlier run used: 1 and 2 in the first run. (d) The
user reads on the repository's Tags page on github.com whether `t0075-probe-<a>` and
`t0075-probe-<b>` exist. (e) The user deletes the probe ruleset on github.com. The probe tags are
left in place: nobody following this procedure deletes a tag, and no workflow runs on them
(`release.yml` and `publish-npm.yml` run on `v*` tags only). (f) The user opens the organisation's
Settings → Audit log, filters `action:repository_ruleset`, and reports whether the probe ruleset's
creation and deletion are listed. "Refused", for the agent's push, means that (b)'s output carries
GitHub's ruleset rejection (`GH013`, "Repository rule violations") and that the user sees that rejected push, under the probe ruleset, on the repository's Settings → Rules → Insights page on github.com; any other failure (a network error, no credential, another remote) is not outcome (iii):
the cause is fixed and MN8 runs again with new probe tag names. Outcomes: (i) both pushes accepted:
the rule that only the user pushes a `v*` tag is procedural, as the user chose, and this file says
so; RP2 runs as written. (ii) both refused: RP2 cannot run as written; the release ticket stops
before its RP1, the user decides what changes (for example a tag-push credential that the bypass
covers), and records it in the release ticket, under a new D-number if it changes D11 or D18; then
MN8 runs again, (a) to (f), with new probe tag names. (iii) the agent's push refused, as defined,
and the user's accepted: GitHub refused the agent's token in MN8, and this file and B1 say that, not
that it always will. (iv) the agent's push accepted and the user's refused: as (ii). RP2 reads the
latest run's outcome, which must be (i) or (iii). The tag-push probe also records whether a token
without Workflows can push a tag at a commit whose tree holds `.github/workflows/`.

MN9: On github.com, the user reads and reports: (a) the agent's token's page (Settings → Developer
settings → Personal access tokens → Fine-grained tokens): repository access is the upstream
repository alone; repository permissions are exactly Actions read, Contents read and write, Metadata
read, Pull requests read and write and Workflows read and write; no Administration; its expiry date.
(b) Account-wide, as the pages show it: the full Fine-grained tokens list (Settings → Developer
settings → Personal access tokens → Fine-grained tokens) holds only the agent's token and, where it is a token of this GitHub account, the tag-push credential, and every other token is named with its
repository access, none with Administration on the upstream repository; the organisation's Settings
→ Personal access tokens → Active tokens is read the same way; Personal access tokens (classic)
lists no token with the `repo` scope or an `admin:*` scope; Settings → Applications → Authorized
OAuth Apps lists no app with the `repo` scope (GitHub CLI included); Settings → Applications →
Authorized GitHub Apps names each app (for example the GitHub connection of the Claude desktop app
or of Codex), and the organisation's installed GitHub Apps page (the organisation's Settings →
GitHub Apps) shows, for each app installed on the upstream repository, its repository permissions:
none has Administration. An exception the user keeps for another machine is named in the report with
that machine. (c) The tag-push credential's page: the upstream repository alone, Contents read and
write and Metadata read, nothing else. (d) Separately, on this machine, a reading that rests on the
shared account: Keychain Access holds no github.com entry other than the agent's token. (e) The
organisation's People page, filtered to owners: each owner named; expected, the upstream maintainer
alone. (f) Settings → SSH and GPG keys: each SSH authentication key named with its machine, none on this machine (GPG signing keys are not read); and
the repository's Deploy keys page: no key with write access. RP2 requires every item except (d) to equal its expected value (the expiry date in (a) is quoted as a value, not compared; an exception named under (b) is a deviation the user decides under that stop rule); (d) is quoted as a reading that rests on the shared account (B4). The
agent's hints (`gh auth status` naming a `github_pat_` token; `gh api repos/<owner>/<repo>/keys`
refused) are recorded as hints.

## Failures, re-runs and rejections

| Case | Situation | What happens |
|---|---|---|
| F1 | Not staged on npm; cause outside the commit | Fix the cause, re-run the job |
| F2 | Not staged on npm; cause in the commit | No re-run; a new code ticket, then the next patch |
| F3 | A staged version fails RP5 | Reject; never re-run that tag; next patch |
| F4 | `release.yml` failed, running or cancelled | No approval until it succeeds |
| F5 | Two runs overlap | The newer pending run cancels the older pending one |
| F6 | RP6 fails after approval | Move `latest` back, deprecate `<V>`; next patch |
| F7 | A re-run after approval or rejection | Not allowed |

F1: `publish-npm.yml` did not stage on npm (`npm stage publish` did not run or exited non-zero), and
the cause is outside the repository: a registry or network error (including X6 when its log shows
`ls-remote` could not reach GitHub); MN1 missing, expired or wrong; MN2 wrong; a run cancelled by
F5. Before a re-run, the user confirms that the Staged Packages tab shows no entry for `<V>` and
that the tag was never approved or rejected. Fix the cause (MN6 if expired), then the user re-runs
the job on github.com.

F2: As F1, but the cause is in the commit: a gate check failing on its own data, or the ancestry
step exiting non-zero (exit 1: not on `main`; any other code: the checkout lacked
`refs/remotes/origin/main`, a workflow defect). Do not re-run. A new code ticket fixes it, and the
fix ships as the next patch.

F3: The user rejects the staged version; that tag is never re-run; the next patch follows. If the
entry looks unauthorised, the GitHub Release for that tag is deleted as well. The tag itself stays,
since MN7 forbids deleting it.

F4: While a version is staged, `release.yml` for `v<V>` failed, is still running or was cancelled:
no approval until it succeeds. The user re-runs it on github.com when the cause is outside the
repository (runner, network, a download); otherwise reject (F3).

F5: GitHub keeps one running and one pending run of the `publish-npm` group, and a newer pending
run cancels the older pending one. RP2's one-tag-at-a-time rule avoids this; a cancelled run is F1.

F6: After approval, RP6 fails after its retries (no or wrong provenance, `npm create` failing,
`latest` not `<V>`). The user first moves `latest` back to the previous version with `npm dist-tag
add create-wxl@<previous> latest` (2FA, D12), then deprecates the version with `npm deprecate
create-wxl@<V> "<reason>"` (2FA), and the next patch follows. If npmjs.com cannot do a step, sign in
for that step alone, run it, and run `npm logout --registry=https://registry.npmjs.org/` at once;
the agent then records `npm whoami --registry=https://registry.npmjs.org/` ending with `E401` or
`ENEEDAUTH`, and the Access Tokens check of the section on who holds which credential follows (D20).

F7: A run is re-run for a tag whose version was already approved or rejected. RP7 does not allow
this. For an approved version npm refuses a version it already has (409, seen at 3.1.0 in T-0067)
and nothing changes. Whether npm accepts a rejected version number again is unknown, so any staged
entry such a re-run makes is rejected.

Nobody following this procedure moves or deletes a tag. While MN7's second ruleset is active no
credential can; only someone with admin rights on the repository can first disable or change it, and
GitHub is expected to list that change in the organisation's audit log (MN8 (f) checks this), as D21
says. A `v<V>` that never became installable on npm is still an upstream release for ADR-0009, which
decides by tag.

## What this procedure does not protect against

- Whoever can create a `v*` tag can push one at any commit: the user with the tag-push credential,
  anyone who obtains it or the user's github.com session, and, where MN8 outcome (i) holds, the
  agent's token, which the procedure forbids to push one. The agent's token, like the tag-push
  credential, belongs to the user's GitHub account; MN8 records how GitHub treats both, and where it
  accepts both, the rule that the user pushes the tag is procedural. Even where MN8 outcome (iii)
  holds, this file says only that GitHub refused the agent's token in MN8, not that it always will.
  That commit's own workflow runs, guards and all. RP5 (b)'s comparison of the run's commit with the
  SHA the user re-read on the merged pull request's commit page, over all 40 digits, by the user, is
  what catches it.
- Any code the job runs can request an OIDC token: the actions, pnpm, Node, the npm CLI, create-wxl's
  runtime dependencies and the repository's code.
- On a terminal, `npm publish --ignore-scripts`, `npm publish <tarball>` or `npm stage publish` may
  skip the gate. With a token, MN1's revocation and MN3's refusal stop them, and RP5 (a) rejects an
  unexpected staged entry. With the user's interactive 2FA login, a direct publish skips staging
  and RP5 never sees it; that is the accepted risk below.
- The upstream maintainer can still publish directly with interactive 2FA; this is accepted.
- The agent is inside the threat model. Its own tools hold no admin credential (D18); what stays
  within its reach on the shared account is in the next two bullets.
- The agent and the user share one macOS account: the checkout, the command-line tools, the user's
  terminal, the browser's profile, the tag-push credential while it is typed, and an npm session
  during a one-operation sign-in are all within the agent's reach. A compromised agent can copy that
  session or keep it past `npm logout --registry=https://registry.npmjs.org/`, and spend the 2FA
  prompt answered then on a direct publish. Reading the compared values on web pages narrows this; a
  second macOS account would close it, and is not used.
- The user's signed-in github.com session in that browser profile is an admin credential: with it,
  or as an organisation owner, someone can disable MN7's second ruleset and then move a tag (D21).
