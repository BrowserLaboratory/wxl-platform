# Releasing create-wxl and WXL

This procedure applies upstream only: in the upstream repository (`UPSTREAM_SLUG` in
`scripts/fork-init.ts`). A fork or a teacher's range carries this file and
`.github/workflows/publish-npm.yml`, but the workflow's job is skipped outside upstream and npm's
trusted publisher names upstream only, so nothing here applies there.

Spec: `.proj.specs/0009-npm-trusted-publishing/` (decisions D1–D17, U1–U10). Here "the user" is the
upstream maintainer, who controls the repository and the npm package. A release ticket is the epic
or maintenance ticket that bumps the version; it follows the steps below in order. A later release
ticket is one after epic 0009's close. Four things hold for it: its stage 8 is AC-9; its PR merges
after its stages 6–7, and the evidence rule of stage 8 (the user's report for the npm pages)
applies to it unchanged; it is `review` from stage 6, stays `review` after its PR merges until
AC-9 holds, and then becomes `done`; and its record notes, for each tag it pushed, how step 5 of
`publish-npm.yml` concluded on GitHub's runner, with the step's exit code where it did not succeed
(S8-12). RP2 and RP5 name the rest of what the record holds for AC-9 (S8-09 to S8-11).
`<V>` is the root manifest's `version`, equal to create-wxl's.

## How a release reaches npm

Pushing the tag `v<V>` starts two workflows. `release.yml` makes the GitHub Release and its asset.
`publish-npm.yml` checks that the tagged commit is on `main`, runs the publish gate (X1–X9), then
runs `npm stage publish` to stage the version on npm through trusted publishing (OIDC): no token is
stored anywhere. The staged version is not installable until the user compares it and approves it
with 2FA. Each version should carry a provenance statement naming the repository, workflow, tag and
commit that built it; RP6 (b) checks it, and F6 handles its absence.

The gate's X9 and the ancestry step guard against mistakes; they are not controls (D8). The
controls are MN7, MN2, MN1, the comparison and approval in RP5, and MN3.

## Release steps

| Step | What | Who |
|---|---|---|
| RP0 | Each code ticket's stage 8, before its PR merges | agent |
| RP1 | The release change lands on `main` | agent; the user merges |
| RP2 | One tag, confirmed first, pushed alone | agent, after the user confirms |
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

RP1: Bump both versions (the root `package.json` and `create-wxl/package.json`, equal, exact) and add
the CHANGELOG entry generated with `/tw-emoji-release-note`. The skill only writes the entry; this
step creates and pushes no tag. The change lands on `main` by squash merge.

RP2: The user confirms two things: the tag name `v<V>`, and RP1's squash-merge commit SHA, all 40
digits. The user reads the SHA themselves from a server-side source that gives the full value
(D13, D15): the address of the commit page that the merged pull request's commit link opens, or
`gh pr view <n> --json mergeCommit`. They do not read it from the 7 digits a GitHub page displays,
from `git log`, or from a value the agent proposes. The user gives the SHA in the SHA message: one
message that holds nothing else. The tag name, and which of the two sources the user read, are given
in other messages. The agent removes space, tab, carriage return and line feed characters from the
two ends of the user's whole message, and nothing else. It accepts what remains only if it is exactly
40 characters, each one of `0-9` or `a-f` (`^[0-9a-f]{40}$`). A message that also carries the tag
name, a label, an address, quotation marks or any other character is not accepted. When the agent
does not accept a message, it stops and asks the user to read it again and to send the SHA alone, in
a message of its own. The agent never obtains the SHA from anything but those 40 characters: it does
not complete, shorten or re-case a value, extract one from a longer text, resolve one from a ref or
an abbreviation, or propose one. It writes the 40 characters unchanged wherever a command names the
commit. Before the first tag, MN7, MN2 and MN1 have been reported in the release ticket, MN1 within
its two days (D14). After `git fetch origin`, the agent checks that the SHA is on `main` with
`git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor <SHA> refs/remotes/origin/main`
(D17) and that both manifests at it hold `<V>` (`git show <SHA>:package.json` and
`git show <SHA>:create-wxl/package.json`), and stops otherwise. The agent then checks that
`git ls-remote --tags origin v<V>` prints nothing; if it prints anything, it stops and reports, and
never force-pushes. It creates the annotated tag with `git tag -a v<V> -m "WXL <V>" <SHA>` and
pushes it alone with `git push origin v<V>`. In this repository the agent must never
`git push --tags`, whatever a general rule says (U8). One tag at a time: the next waits until the
previous tag's `publish-npm.yml` run has ended. The release record holds four things (S8-09): the SHA
message, quoted whole and unedited in a code block; the output of
`git rev-parse refs/tags/v<V>^{commit}`, which is the same string as the SHA message after the trim;
the user's message naming the source they read, quoted; and each message the agent refused as a SHA
message, quoted whole with the reason, or the words "none refused".

RP3: `release.yml` makes the GitHub Release. `publish-npm.yml` runs the ancestry guard and the
publish gate, then `npm stage publish` stages create-wxl `<V>` on npm.

RP4: The agent replaces the GitHub Release's notes with the CHANGELOG entry, titled `WXL <V>`
(OQ-019 stays open).

RP5: The user checks and approves with 2FA only if (a)–(d) hold.

- (a) The package's Staged Packages tab on npmjs.com shows exactly one staged entry in all, and it
  is for `<V>`. Any other entry is rejected and recorded.
- (b) `publish-npm.yml`'s run for `v<V>` concluded success, and the run's commit equals RP2's
  confirmed SHA in all 40 digits (D13, D16). The user makes this comparison themselves, before
  approving. The user reads the run's commit from a source that gives the full value: the address
  of the commit page that the run page's commit link opens, or
  `gh run view <run-id> --json headSha`. The 7 digits the run page displays are not a comparison.
- (c) On the staged entry, as the tab or `npm stage view <id>` in the user's own signed-in terminal
  shows it, the user always compares two fields (D16): ref = `refs/tags/v<V>`, and commit = RP2's
  confirmed SHA in all 40 digits. A commit shown shortened counts only when npm also gives its full
  value, and then the full value is the one compared. Every other field shown is compared as well:
  repository = the upstream repository, workflow = `publish-npm.yml`, shasum = the one the user
  reads in the run's log. A field that differs fails RP5. The tab is preferred;
  `npm stage view <id>` works too: sign out with `npm logout` afterwards, and never sign in to npm in
  a shell the agent can use. If npm shows no ref, or no commit in all 40 digits, for the entry, (c)
  does not hold, the user does not approve, and the version fails RP5 (F3); the next patch is not
  tagged until RP5 (c) has been revised under a new D-number.
- (d) `release.yml`'s run for `v<V>` concluded success.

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

- (a) `npm view create-wxl version` and `npm view create-wxl dist-tags.latest` print `<V>`.
- (b) `npm view create-wxl@<V> dist.attestations` is present, and the provenance statement at its
  URL names the upstream repository, `.github/workflows/publish-npm.yml`, `refs/tags/v<V>` and
  RP2's SHA.
- (c) `npm create --yes wxl@latest <folder> -- --no-setup` in an empty folder exits 0 and writes
  `range.json` with `<V>` and RP2's SHA.

RP7: Failures, re-runs and rejections follow F1–F7 below. The agent never approves, rejects,
deprecates, moves a dist-tag, publishes, signs in to npm, or moves or deletes a tag: those are the
user's, or nobody's.

## The user's steps outside the repository

In this order. Each is reported in the release ticket that first depends on it.

| Step | What | When |
|---|---|---|
| MN7 | Two tag rulesets for `v*` | Before any `v*` tag |
| MN2 | Environment `npm`, tags `v*` only | Before MN1, and before any `v*` tag |
| MN1 | npm trusted publisher; revoke tokens | After MN2, within 2 days before the first tag |
| MN3 | Require 2FA and disallow tokens | After the first approval |
| MN4 | Approve or reject each staged version | Every release |
| MN5 | Delete the trusted publisher before a rename | When that happens |
| MN6 | Recreate an expired trusted publisher | Before a new tag or re-run while it is expired |

MN7: On GitHub, Settings → Rules → Rulesets, in the repository `wxl-platform` of the organisation
`BrowserLaboratory`, create two tag rulesets targeting `v*` (U10, D11). The first restricts
creations, with the upstream maintainer as its only bypass actor. The second restricts updates and
deletions, with no bypass actor at all. Both have enforcement status "Active": a ruleset left in
"Evaluate" or "Disabled" enforces nothing. A ruleset's bypass list covers all of its rules, so a single
ruleset would let the maintainer, and anyone holding their credentials, move or delete a release
tag.

MN2: On GitHub, Settings → Environments, create the environment `npm` in the repository
`wxl-platform` of the organisation `BrowserLaboratory`. No required reviewer. Deployment branches
and tags: "Selected branches and tags" with exactly one rule, of type tag, pattern `v*` (U2). Do
this before any `v*` tag is pushed (D14): a workflow that names a missing environment makes GitHub
create it without that rule.

MN1: On npmjs.com, create-wxl → Settings → Trusted publishing, add one GitHub Actions publisher
with six fields: provider GitHub Actions; owner `BrowserLaboratory`; repository `wxl-platform`;
workflow file `publish-npm.yml`; environment `npm`; allowed actions with stage on, direct publish
off and dist-tag off. It must be the package's only trusted publisher. In the same sitting, revoke
every token that can publish create-wxl (U6), and check with
`npm access list collaborators create-wxl` that the upstream maintainer is the only collaborator. Do it no more than two days
before the first tag: a configuration without a successful first publish expires after two days.

MN3: After the first staged version is approved, create-wxl → Settings → Publishing access:
"Require two-factor authentication and disallow tokens".

MN4: Approve or reject each staged version, as RP5 says, with 2FA.

MN5: Delete MN1's configuration before renaming or transferring the GitHub organisation or
repository.

MN6: If MN1's configuration has expired, delete it and create it again (it cannot be edited), with
the same six fields, reported again in that release's record.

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
that the tag was never approved or rejected. Fix the cause (MN6 if expired), then re-run the job.

F2: As F1, but the cause is in the commit: a gate check failing on its own data, or the ancestry
step exiting non-zero (exit 1: not on `main`; any other code: the checkout lacked
`refs/remotes/origin/main`, a workflow defect). Do not re-run. A new code ticket fixes it, and the
fix ships as the next patch.

F3: The user rejects the staged version; that tag is never re-run; the next patch follows. If the
entry looks unauthorised, the GitHub Release for that tag is deleted as well. The tag itself stays,
since MN7 forbids deleting it.

F4: While a version is staged, `release.yml` for `v<V>` failed, is still running or was cancelled:
no approval until it succeeds. Re-run it when the cause is outside the repository (runner, network,
a download); otherwise reject (F3).

F5: GitHub keeps one running and one pending run of the `publish-npm` group, and a newer pending
run cancels the older pending one. RP2's one-tag-at-a-time rule avoids this; a cancelled run is F1.

F6: After approval, RP6 fails after its retries (no or wrong provenance, `npm create` failing,
`latest` not `<V>`). The user first moves `latest` back to the previous version with
`npm dist-tag add create-wxl@<previous> latest` (2FA, D12), then deprecates the version with
`npm deprecate create-wxl@<V> "<reason>"` (2FA), and the next patch follows.

F7: A run is re-run for a tag whose version was already approved or rejected. RP7 does not allow
this. For an approved version npm refuses a version it already has (409, seen at 3.1.0 in T-0067)
and nothing changes. Whether npm accepts a rejected version number again is unknown, so any staged
entry such a re-run makes is rejected.

Tags are never moved or deleted. A `v<V>` that never became installable on npm is still an upstream
release for ADR-0009, which decides by tag.

## What this procedure does not protect against

- Anyone holding the upstream maintainer's push credentials, the agent included, can push a `v*`
  tag at any commit; that commit's own workflow runs, guards and all. RP5 (b)'s comparison of the
  run's commit with the SHA the user read in RP2, over all 40 digits, by the user, is what catches
  it.
- Any code the job runs can request an OIDC token: the actions, pnpm, Node, the npm CLI, create-wxl's
  runtime dependencies and the repository's code.
- On a terminal, `npm publish --ignore-scripts`, `npm publish <tarball>` or `npm stage publish` may
  skip the gate. With a token, MN1's revocation and MN3's refusal stop them, and RP5 (a) rejects an
  unexpected staged entry. With the user's interactive 2FA login, a direct publish skips staging
  and RP5 never sees it; that is the accepted risk below.
- The upstream maintainer can still publish directly with interactive 2FA; this is accepted.
