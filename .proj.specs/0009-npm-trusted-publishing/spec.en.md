# Spec 0009: npm trusted publishing — CI stages create-wxl on npm and the upstream maintainer approves it

Status: revision 3.3 (2026-12-12). Two rounds of adversarial review have run:

- Round 1 found one P0, resolved in revision 2.
- Round 2 found no P0 (`review/round-2.md`), so the stage 3 gate is met.

Revision 3 applies round 2's disposition (`review/disposition-2.md`) and the user's rulings U8–U10.
Two rounds is the ceiling, so revision 3 is self-checked rather than reviewed again. Revision 3.1
(2026-11-13) adds D11–D14 from the stage 7 reviews of T-0071 and T-0072, also self-checked: MN7 is
two rulesets, F6 moves `latest` back first, the commit is always compared, and MN7 and MN2 come
before any `v*` tag. Revision 3.2 (2026-12-10) adds D15–D17 from the close-out chain analysis
(`review/chain-analysis.md`, S-1 and S-2; ticket T-0074), confirmed by the user and self-checked:
the release commit is read and compared only by its full 40-digit SHA, the comparisons before
approval are the user's own, and each check against `main` names `refs/remotes/origin/main`.
Revision 3.3 (2026-12-12) adds D18–D22 from the same analysis (S-3, R-3, PC-4; ticket T-0075),
decided by the user and self-checked: the agent's own tools hold no repository admin right, the
agent pushes no release tag, the values the user compares are read only on github.com and npmjs.com
pages, the npm CLI stays signed out, and the documents say what protects a tag and name npm's option
as npm shows it. Its stage 6 and 7 fix round (2026-12-12, ticket T-0075) tightens MN8, MN9, RP2,
D20's records and the audit-log wording, with no new D-number.

Derived from `traceability.md`, which holds:

- the decisions (Q1–Q4, U1–U10, D1–D22) and the overridden contracts O1–O5;
- the seams 0009-S1 to S5 and the vocabulary;
- the new X9 (K1–K4, message XM), the workflow (W1–W8) and the manifest rules MR1–MR2;
- the release procedure (RP0–RP7), the user's steps (MN1–MN9) and the failure table (F1–F7);
- the trust boundaries B1–B4, the document rules R2 and DS1–DS3, and rows K, W, M, D, SH and S8.

Stage 1 is recorded in two local research notes: `.proj.research/2026-11-11-trusted-publishing-stage1.md`
and `.proj.research/2026-11-11-npm-trusted-publishing.md`.

## Problem Statement

create-wxl is the package behind `npm create wxl`. The upstream maintainer publishes it by hand,
running `npm publish` in `create-wxl/` with an npm login kept on their machine.

Both releases so far stumbled on that login:

- **3.0.0 (T-0029).** The publish gate passed, and then the upload failed with `E404`, because the
  token had expired and the gate does not check the login.
- **3.1.0 (T-0067).** The login had expired again, and the gate's check X9 reported "the npm name is
  already maintained by someone else", although the only maintainer was the publisher.

A credential that lives on a laptop can also leak. Whoever holds it can publish a version that every
teacher's `npm create wxl` and `pnpm range:upgrade` would then run. npm itself is restricting tokens
that bypass 2FA from publishing directly.

## Solution

Pushing a release tag makes GitHub Actions stage create-wxl on npm through trusted publishing (OIDC).
No token is stored anywhere. The staged version is not installable until the upstream maintainer has
compared it with the run and the commit they confirmed, and approved it on npmjs.com with 2FA.

The publish gate runs in that job, after a guard that the tagged commit is on `main`. The gate's X9
now checks that it runs in upstream's publish workflow for the tagged version, so a publish started
anywhere else stops before reaching npm and says why.

The npm and GitHub settings take over what the old login did:

- npm accepts only that workflow, in an environment that deploys from `v*` tags.
- Two tag rulesets keep those tags from moving or disappearing, whatever credential pushes; only
  someone with admin rights on the repository can first disable or change the second one, and GitHub
  is expected to list that change in the organisation's audit log (D21; MN8 (f) checks this).
- Old tokens are revoked when the trusted publisher is set up.
- The package refuses tokens that bypass 2FA once the first staged release is approved (D22).

Each version carries a provenance statement naming the repository, workflow, tag and commit that built
it.

## User Stories

1. As the upstream maintainer, I want pushing the release tag to stage create-wxl on npm, so that I no
   longer keep or renew an npm login for publishing.
2. As the upstream maintainer, I want a staged version to wait for my 2FA approval, and to know exactly
   what to compare first, so that nothing reaches teachers that I did not check.
3. As the upstream maintainer, I want a publish started from my terminal never to reach npm and to name
   the check that stopped it, so that I am not sent after a maintainer problem that does not exist.
4. As the upstream maintainer, I want the release steps, mine included, written in one place, so that
   the next release does not depend on remembering this one.
5. As a teacher, I want each create-wxl version to carry provenance naming upstream's repository,
   workflow, tag and commit, so that I can check where the code I run came from.
6. As a teacher who forked or created a range, I want the publish workflow in my range to do nothing,
   so that a tag I push never tries to publish anything.

## Implementation Decisions

- **The gate's X9 is rewritten (D1, D2).**
  - `checkPublish` runs X1–X8 exactly as spec 0005 specifies, then X9.
  - X9 reads an injected environment. A missing, non-object or array environment counts as empty.
    Only own string properties count as set.
  - It holds when four conditions hold, checked in order: K1, it runs in GitHub Actions; K2, the
    repository is upstream; K3, the workflow reference is upstream's `publish-npm.yml` at tag `v<V>`;
    K4, an OIDC token can be requested.
  - A failure throws one line. It starts with `X9 (`, names the first failing condition, its fixed
    cause text and the value seen (JSON, or `unset`), and ends with a fixed closing sentence saying how
    create-wxl is published.
  - X9 no longer asks npm for maintainers or the logged-in user. `checkPublish` loses those two
    parameters, and the npm helpers and their tests are removed.
- **Guards and controls (D8).**
  - X9 and the ancestry step guard against mistakes. They run from the tagged commit's own workflow,
    so they cannot stop a deliberate change.
  - The controls are npm's trusted publisher configuration, the environment's tag rule, the tag
    ruleset, the comparison and approval, and refusing tokens that bypass 2FA (B1, B2). D18 and D20
    keep the repository's admin right and any npm sign-in out of the agent's own tools; B4 names
    what stays within its reach on the shared account.
- **A new workflow is the only publisher (D3).**
  - **Trigger and job.** `publish-npm.yml` runs on a pushed `v*` tag, one run at a time. It has one
    job, which runs only in upstream (the same comparison `release.yml` uses) and in the GitHub
    environment `npm`, on a GitHub-hosted runner.
  - **Permissions.** The workflow grants nothing at the top level. The job gets read access to
    contents and the right to request an OIDC token.
  - **Steps, exactly eight, in order:**
    1. Check out a full clone at the tag, without persisting credentials.
    2. Set up pnpm.
    3. Set up Node 24, without a package-manager cache.
    4. Install one exact npm 11 release at or above 11.15.0, the first with `npm stage publish`.
    5. Check that the ref `refs/remotes/origin/main` exists and that the commit is an ancestor of
       it, naming the ref in full so that no tag or branch called `origin/main` is consulted (U7,
       D17).
    6. Install only create-wxl's runtime dependencies from its lockfile, without install scripts.
    7. Run the publish gate.
    8. Stage on npm.
  - **What it never does.** Use a secret, token or npm configuration override. Set environment
    variables. Publish directly or move a dist-tag. Pass a provenance flag (provenance is automatic).
    Restore a cache. Carry any key outside a closed set.
  - The actions use the same pins, with the same version comments, as `release.yml`.
- **The gate runs explicitly (D5).** npm's documentation does not say whether `npm stage publish` runs
  `prepublishOnly`, so the job runs the gate as its own step. X1–X8 run on a full clone detached at
  the tag. The steps before them write only ignored or outside-repository paths, so the clean-tree
  check holds.
- **The manifest names its repository (D4, U1, U9).**
  - create-wxl's manifest gains `repository`, placed right after `license` and written one key per
    line: type `git`, the root manifest's repository URL, and directory `create-wxl`. npm requires the
    URL to match the workflow's repository exactly. The repository tracks no `.npmrc`.
  - This spells the upstream slug in a file that spec 0004 keeps free of it. The spec overrides that
    rule explicitly (O1, O2): the line becomes a third kind of location, rewritten only by a fork's
    rebrand. The upstream guard exempts exactly that line, compared verbatim.
  - In a GitHub fork, fork-init's default mode leaves the line pointing at upstream. The fork-init
    skills and the README say so.
  - create-wxl's own tests run only upstream. On a converted fork, the manifest test already fails on
    the version, and this spec does not change that.
- **The release procedure is documented (D7, U5, U8)** in a new `docs/agents/release.md`, marked as
  applying to upstream only and linked from `AGENTS.md` and `CONTRIBUTE.md`. It holds:
  - **Each code ticket's stage 8.** On a terminal: the manifest's repository and the gate's refusal.
    In CI: the workflow tests.
  - **The release change.** It lands with its CHANGELOG entry from the release-note skill, which only
    writes the entry.
  - **Who does what on which account (D18, D20).** The agent never operates a browser or an app that
    is signed in to the user's GitHub or npm account; the host's built-in browser (for example
    Claude Code's Browser pane) holds no such sign-in. The user never completes an npm or GitHub
    sign-in, 2FA prompt or approval page whose address the agent supplied. After a one-operation npm
    sign-in under D20's exception the user checks npmjs.com's Access Tokens page, and the agent's
    `npm whoami` pins the registry (D20). Creating a repository, enabling Pages or dispatching a
    workflow outside the upstream repository for a deployment ticket's stage 8 is beyond the agent's
    token: the user does those steps on github.com.
  - **The tag.** The user confirms the tag name and the merge commit's SHA, all 40 digits, and
    then creates and pushes the tag themselves (D13, D15, D18).
    - **Where the user reads it.** On github.com only: the address of the commit page that the
      merged pull request's commit link opens. The user reaches that pull request from the
      repository's Pull requests page, not through a link, number or address the agent gives. That
      pull request is the merged one whose Files changed tab sets `version` to the version in both
      manifests and adds the CHANGELOG entry; who merged it is not part of the check (D19). Not from
      the 7 digits a GitHub page displays, from `git log`, from `gh` or any other command, or from a
      value the agent proposes (D19).
    - **The SHA message.** The user gives the SHA in one message that holds nothing else. The tag
      name, and which source the user read, go in other messages.
    - **What the agent accepts.** It removes space, tab, carriage return and line feed characters
      from the two ends of the user's whole message, and nothing else. It accepts what remains only
      if it is exactly 40 characters, each one of `0-9` or `a-f`. A message that also carries the
      tag name, a label, an address, quotation marks or anything else is not accepted: the agent
      stops and asks the user to read the SHA again and to send it alone, in a message of its own.
    - **What the agent never does.** It never completes, shortens or re-cases a value, extracts one
      from a longer text, resolves one from a ref or an abbreviation, or proposes one. It writes the
      40 characters unchanged wherever a command names the commit.
    - **The agent's checks.** It checks that the SHA is on `main`, with the same command as step 5
      and the SHA in place of `HEAD` (D17), that both manifests at that SHA hold the version, that
      the tag is new, and that `npm whoami --registry=https://registry.npmjs.org/` in its own shell
      ends with `E401` or `ENEEDAUTH` (D20). It then gives the user the two commands, with the 40
      characters in place of the SHA, and does not run them.
    - **The user's tag.** In their own terminal, in their clone of the upstream repository after
      `git fetch origin`, the user checks that `git remote get-url --push origin` prints the
      upstream repository's HTTPS address and that no `url.….insteadOf` rewrite exists (an SSH
      remote would use an SSH key and never ask for the tag-push credential), checks that the 40
      characters in the agent's `git tag` command equal the SHA they read, then creates the
      annotated tag at the SHA and pushes that single tag with git's credential helper emptied,
      giving the tag-push credential when git asks; the credential is never stored on the account
      (D18). If git reports anything but the new tag created and pushed, the user stops and reports,
      and RP5 does not start. Nobody uses `git push --tags`, overriding the user's general rule in
      this repository, and tags go one at a time. The agent never creates, pushes, moves or deletes
      a release tag, whatever a general rule says (U8, D18); `AGENTS.md`'s hard rules say the same
      (R2).
    - **The record.** It quotes the SHA message whole, the user's message naming the source and
      saying the tag is pushed, each message the agent refused, and `npm whoami
      --registry=https://registry.npmjs.org/`'s output with which of `E401` and `ENEEDAUTH` it ended
      with. It also holds the user's report of the push check and the list of the commands the agent
      ran in this release (git, `gh` and API calls), which shows none that creates, pushes, moves or
      deletes a `v*` ref (S8-14).
  - **CI.** It makes the GitHub Release and stages on npm. The agent replaces the release notes with
    the CHANGELOG entry.
  - **The user's check and approval (D13, D16).** The user approves only if all of these hold:
    - exactly one staged entry, for this version;
    - both runs succeeded, and the publish run's commit equals the confirmed SHA in all 40 digits.
      The user makes this comparison themselves, before approving, reading the run's commit from
      the address of the commit page that the run page's commit link opens, the run being the one
      the user found on the repository's Actions page for this version's tag, and comparing it with
      the SHA they re-read on the merged pull request's commit page (D19). The 7 digits the run page
      displays are not a comparison;
    - on the staged entry, as the Staged Packages tab on npmjs.com shows it, the ref and the commit
      are always compared: the ref is the version's
      tag, and the commit is the confirmed SHA in all 40 digits. Every other field npm shows is
      compared as well, and a field that differs fails the check.

    If npm shows no ref, or no commit in all 40 digits, the user does not approve and the version
    is rejected, as the failure table says for a staged version that fails the check. The next
    patch is not tagged until this comparison rule has been revised under a new decision.

    The agent does not read the run's commit or the staged entry for the user, and nothing the
    agent says counts as either comparison. The record quotes the user's report; the agent checks
    whether the confirmed SHA appears in it as each commit, and says so at once if one differs.
    Anything the agent reads with `gh`, git, the npm CLI or its own browser is a hint, never a
    source and never a comparison (D19). Reading a staged entry is not a reason to sign in to npm
    (D20).
  - **The agent's verification, with bounded retries.** The registry, the provenance statement's
    contents, and a fresh `npm create wxl`. `npm whoami --registry=https://registry.npmjs.org/` in
    the agent's shell ends with `E401` or `ENEEDAUTH` after the user's approval or rejection and
    again here (D20).
  - **The user's one-time and per-release steps,** in order: two tag rulesets for `v*`, one
    restricting creations to the upstream maintainer and one forbidding updates and deletions with
    no bypass (D11); the `npm` environment restricted to `v*` tags with no reviewer, both before any
    `v*` tag (D14); the trusted publisher (its six fields, the only one) no more than two days
    before the first tag, with every publishing token revoked in the same sitting, all on npmjs.com;
    after the first approval, npm's option "Require two-factor authentication and disallow bypass
    2fa tokens (recommended)" (D22); once, in the first later release ticket, after its first token
    reading and before its version bump, a probe of whether GitHub accepts a push to a
    creation-restricted tag pattern with the agent's credential and with the tag-push credential,
    "refused" meaning GitHub's ruleset rejection seen on github.com, repeated with new probe tags if
    the tag-push credential is refused, and a look at the organisation's audit log (MN8); before
    every tag, a reading on github.com of the two tokens' pages, of every fine-grained token and of
    the classic tokens and authorised apps, of the account's SSH keys and the repository's deploy
    keys, of the organisation's installed GitHub Apps and of its owners, every item but one equal to
    its expected value before the tag (MN9); after any npm sign-in under D20's exception, a look at
    npmjs.com's Access Tokens page (D20); approve or reject each release on npmjs.com; delete the
    trusted publisher before a rename; recreate it, re-reporting its fields, if it expired.
  - **The failure table.** Re-run, by the user on github.com (D18), only when nothing was staged on
    npm and the cause is outside the commit; a cause in the commit is fixed by a new code ticket and
    ships as the next patch; a staged version failing the check is rejected; approval waits for
    `release.yml`, which the user re-runs on github.com when the cause is outside the repository; a
    version failing the post-approval checks first has `latest` moved back to the previous version,
    then is deprecated and followed by the next patch (D12); if npmjs.com cannot do a step, the user
    signs in for that step alone, runs `npm logout --registry=https://registry.npmjs.org/` at once
    and checks npmjs.com's Access Tokens page (D20); an approved or rejected tag is never re-run.
  - Nobody following this procedure moves or deletes a tag. While the second ruleset is active no
    credential can; only someone with admin rights on the repository can first disable or change it,
    and GitHub is expected to list that change in the organisation's audit log (D21; MN8 (f) checks
    this). A tag that never became installable on npm still counts as an upstream release for
    ADR-0009, and GLOSSARY says so.

  The file never spells the upstream slug.
- **Timing and ticket states (D10, U4, O3, O4).**
  - No `v*` tag goes out while the epic's code tickets are landing.
  - The epic's last ticket is the first CI release. Its PR merges after its stages 6–7, and its stage
    8 is AC-7.
  - It stays `review` until AC-7 holds, then becomes `done`. Close-out waits for it.
  - The npm pages' evidence is the user's report. A new open question, OQ-028, records that harness.
  - **Later release tickets (revision 3.2).** A later release ticket is a ticket after this epic's
    close that bumps the version and follows RP1–RP7. Its stage 8 is AC-9 and, from revision 3.3,
    AC-10 (O3 (d)). Its PR merges after its stages 6–7, and it stays `review` until AC-9 holds and,
    from revision 3.3, until AC-10 holds too, then becomes `done` (O4).
    The evidence rule above applies to it unchanged. Its record notes, for each tag it pushed, how
    step 5 of `publish-npm.yml` concluded on GitHub's runner. `release.md` says the same where it
    defines the release ticket.
- **Other specs record the change (DS1–DS3).**
  - 0005 gains revision 2.4, covering X9, D4, the 0005-S2 seam, C42, C43, C45, the listing and the
    Seams note, plus its spec's sentences on X9, B2, CI, `main` and asking first. 0009's ids carry a
    "0009's" prefix there.
  - 0004 gains a note for O1. The fork-init skills and READMEs name the kept line.
  - ADR-0009, 0006's B2, OQ-021 and GLOSSARY's 設定紀錄 gain notes.
  - OQ-027 asks what the Staged Packages tab shows; OQ-028 records the stage 8 harness.
  - The unmerged T-0068 branch's revision 2.4 of 0005 is not landed.

## Trust Boundaries and Threat Model

- **B1 — npm ↔ upstream's Actions job, through OIDC.**
  - **Protects.** Only upstream's `publish-npm.yml`, deploying to environment `npm` from a `v*` tag the
    upstream maintainer created, can stage create-wxl, and it can only stage. Nothing becomes
    installable without the upstream maintainer's 2FA approval after comparing the staged entry with
    the run and the SHA they confirmed. Once tokens are revoked and tokens that bypass 2FA are
    refused, such a token cannot publish (D22).
  - **Does not protect against a tag at any commit.** Whoever can create a `v*` tag can push one at
    any commit: the user with the tag-push credential, anyone who obtains that credential or the
    user's github.com session, and, where MN8 shows outcome (i), the agent's token, which the
    procedure forbids to push one. The agent's credential has no admin right (D18), but it is a
    token of the user's GitHub account, as the tag-push credential is, and the user chose to keep it
    there (D18), so the rule that the user pushes the tag is procedural: GitHub is expected to treat
    both tokens alike and does not enforce it (MN8 records how it treats them; even under outcome
    (iii) the documents say only that GitHub refused the agent's token in MN8). That commit's own
    workflow runs, guards and all. The user's own comparison, over all 40 digits, of the run's
    commit and the staged entry's commit with the SHA they re-read on the merged pull request's
    commit page, all on github.com and npmjs.com pages (D16, D19), is what catches this.
  - **Does not protect against code in the job.** Any code the job runs can request an OIDC token:
    the actions, pnpm, Node, the npm CLI, create-wxl's runtime dependencies and the repository's code.
    Installing without devDependencies or scripts removes only those two.
  - **Accepted residual risk.** The upstream maintainer can still publish directly with interactive
    2FA.
- **B2 — the upstream maintainer's machine ↔ npm.**
  - **Protects.** `npm publish` and `pnpm publish` stop at the first failing check before reaching
    npm.
  - **Not a control.** `--ignore-scripts`, or a terminal `npm stage publish`, may skip the gate. With
    a token, both need one that has been revoked or, if it bypasses 2FA, refused; with an
    interactive session under D20's exception, MN3 does not refuse them, and B4 applies. An
    unexpected staged entry is rejected.
- **B3 — upstream ↔ a fork or a teacher's range.**
  - **Protects.** The workflow and the release document reach ranges, at creation and through
    `pnpm range:upgrade`, but the job is skipped outside upstream. npm's trusted publisher names
    upstream only, and `create-wxl/` is not in the release archive.
  - **Does not protect.** The evidence is static; no fork run is part of stage 8.
- **B4 — the agent ↔ the user, on one macOS account.**
  - **Protects.** The agent's GitHub credential has no repository administration permission, and no
    token, OAuth app authorization, or git or `gh` credential that has it or the `repo` scope is
    stored for command-line use on the account; the user reads this on github.com before every tag
    (D18, MN9). The values the user compares are read on github.com and npmjs.com pages the user
    reaches without the agent's links (D19). The tag is the user's. After each npm sign-in under
    D20's exception, the user checks npmjs.com's Access Tokens page for a leftover token, which
    narrows the residual below. Checks of honest procedure, not controls: every release records `npm
    whoami --registry=https://registry.npmjs.org/` refused, with `E401` or `ENEEDAUTH` (D20), and
    the agent's list of its own commands shows no `v*` tag push.
  - **Does not protect.** Everything on the shared account is within the agent's reach: the
    checkout, the command-line tools (a shim can change what the user's `git` or `npm` does), the
    user's terminal, the browser's profile and extensions, the user's signed-in github.com session
    in that profile, which is an admin credential (with it a ruleset can be disabled and a tag then
    moved, D21), the tag-push credential while the user types it, and an npm session during a
    sign-in under D20's exception, which a compromised agent can copy or keep alive past `npm logout
    --registry=https://registry.npmjs.org/`, together with the 2FA prompt answered then, which it
    can spend on a direct publish that skips staging. A compromised agent can therefore push a tag
    at a wrong commit through the user's `git`, or capture the tag-push credential, which can push a
    `v*` tag but cannot change a ruleset; RP5 on web pages catches a wrong commit. With one GitHub
    account, github.com cannot tell the agent's tag push from the user's. A second macOS account
    would close these paths; the user chose not to have one (D20).
- **Outside the threat model:** GitHub, npm and their OIDC issuance; the registry serving npm itself;
  the upstream maintainer acting with admin rights on the repository or the npm account, and the
  organisation's owners. The agent is inside the model: it holds no admin credential of its own;
  the user's github.com session on the shared account is B4's residual.

## Acceptance Criteria

- **AC-1** With X1–X8 holding:
  - `checkPublish` resolves when K1–K4 hold.
  - For each input of rows K02–K05 it throws `checks` `['X9']` with message XM, naming that row's
    condition and the value seen, as traceability specifies.
  - With several conditions violated, only the first in K1–K4 order appears.
  - `CHECK_EXPLANATIONS.X9` and the default message are as K13 states.

  (K01–K05, K07, K13)
- **AC-2** For each environment of K06 (empty, missing, `null`, a string, an array, an object
  inheriting the variables), X9 names K1 with `unset`. Its message ends with the closing sentence,
  with the version substituted. (K06)
- **AC-3** The gate keeps its old behaviour and drops npm:
  - an X1–X8 violation is thrown before X9, and each of X1–X8 still fails as 0005's C42 says;
  - extra `npmView`/`npmWhoami` arguments change nothing;
  - the wiring passes `process.env`;
  - `publish-io.mjs` exports exactly K11's four functions;
  - none of K11's files contains K11's strings, and the removed exports have no tests;
  - on both CI checkout shapes of K12, X3, X4, X6 and X7 hold.

  (K08–K12)
- **AC-4** `publish-npm.yml` satisfies W1–W8, verbatim where traceability says so: the triggers, one
  upstream-only job, permissions, concurrency, environment, pinned actions with their comments and
  exact inputs, npm 11.y ≥ 11.15 as step 4, exactly eight steps with their commands, none of the banned
  strings or keys, closed key sets, and `origin/main` named only inside
  `refs/remotes/origin/main`. The upstream-only and rebrand-invariant tests cover it as W09 and W10
  list, and the ancestry command behaves as W12–W14 state: it tells a commit on `main` from one off
  it, a tag or branch that shares the ref's name does not redirect it, and a missing ref is a
  defect exit, never a pass. (W01–W10, W12–W14)
- **AC-5** The manifest and its checks:
  - create-wxl's manifest has `repository` as MR1, in position, keys, values and the five lines, with
    the URL equal to the root manifest's; it otherwise still equals 0005's listing;
  - after a rebrand the URL still equals the root's;
  - the guard exempts only that line and reports every other slug in the file, as M02 lists;
  - no `.npmrc` is tracked.

  (W11, M01–M03)
- **AC-6** Documents:
  - `release.md`, `AGENTS.md` and `CONTRIBUTE.md` meet every R2 line and string check, and
    `release.md` does not spell the upstream slug;
  - each place DS1–DS3 names carries its change, naming 0009, judged at stage 6;
  - `release.md` states one acceptance rule for the SHA message, one trim and one pattern, and that
    rule, built from the file's own text, accepts and refuses the messages of SH01–SH05 and
    SH08–SH10 as those rows state;
  - RP2's commands, as `release.md` spells them, behave as SH06 and SH07 state;
  - the user's push command, as `release.md` spells it, calls no configured credential helper
    (SH11);
  - no document says a tag cannot be moved or deleted without the ruleset condition, each names
    MN3's option by npm's label, and B1, B4, the outside list and `release.md` agree that the agent
    holds no admin credential of its own, judged at stage 6 (D03, D04);
  - `release.md` states, as rules naming who and where, that the agent operates no browser or app
    signed in to the user's GitHub or npm account, that the user completes no sign-in whose address
    the agent supplied, and that the user does a deployment ticket's temporary stage 8 steps on
    github.com, judged at stage 6 (D05).

  (D01–D05, SH01–SH11)
- **AC-7** Stage 8 of the release ticket (RP1–RP7, U4), met by the first `v<V>` that is approved and
  passes RP6:
  - its `publish-npm.yml` run, ancestry step and gate step conclude success, and `npm stage publish`
    exits 0;
  - the user reports one staged entry in all, for `<V>`; both runs succeeded; which fields were shown
    and that each matched. `latest` is still the previous version. The fields go into OQ-027;
  - RP6 (a)–(c) hold;
  - the release ticket quotes the user's report of MN1's six fields, the single trusted publisher,
    the token revocation, the collaborator list, MN2's rule, MN7's two rulesets and MN3's option, each
    equal to its expected value. AC-7 is not met before every item is reported;
  - every earlier attempt is recorded with its F-row, and F3, F4 or F6, if they occur, are recorded
    as S8-06 and S8-07 say.

  (S8-01–S8-07)
- **AC-8** Each code ticket's stage 8, before its PR merges, records RP0's three outputs:
  - `npm pkg get repository` printing MR1's object;
  - `check-publish.mjs` exiting 1 with a named check;
  - the PR's CI passing the workflow tests.

  (S8-08)
- **AC-9** Every release approved from revision 3.2 on is made by a later release ticket, judged at
  that ticket's stage 8 (O3 (d)):
  - its record quotes the SHA message whole; after the trim that text is 40 characters of `0-9a-f`
    and equals the commit of the pushed tag; the record quotes the user naming the source they read
    and every message the agent refused (S8-09);
  - its record quotes the user's report of the run's commit, the staged entry's ref and the staged
    entry's commit, compared before approval; both commits equal the SHA and the ref is the
    version's tag (S8-10);
  - each attempt that was not approved is recorded with its F-row and, for a rejection under D16,
    with the case that held (S8-11);
  - for each tag it pushed, the record gives how step 5 concluded on GitHub's runner (S8-12).

  (S8-09–S8-12)
- **AC-10** Every release approved from revision 3.3 on, judged at its later release ticket's stage 8
  (O3 (d)), also meets:
  - `npm whoami --registry=https://registry.npmjs.org/` in the agent's shell ends with `E401` or
    `ENEEDAUTH` at each of D20's four points, the record saying which, and every other output is
    recorded with what followed; after any sign-in under D20's exception, the user's report of
    npmjs.com's Access Tokens page is quoted (S8-13; a check of honest procedure);
  - the user created and pushed the tag, and the agent ran no command that creates or pushes a `v*`
    tag (S8-14; a check of honest procedure);
  - MN9's report is quoted, each item but (d) equal to its expected value and (d) quoted as a
    reading that rests on the shared account (S8-15);
  - the sources the user names for RP2's SHA, RP5 (b)'s commit, RP5 (c)'s entry and the baseline
    are D19's pages, reached without the agent's links (S8-16);
  - in the first such ticket, after its first MN9 report and before its RP1, each MN8 run's two
    pushes, its outcome among (i)–(iv) and the audit-log answer are recorded; the latest run's
    outcome is (i) or (iii); and B1's and `release.md`'s wording matches it (S8-17).

  (S8-13–S8-17)

## Testing Decisions

- Tests check behaviour at the seams, not the helpers inside them:
  - `checkPublish`'s thrown check and message (0009-S1);
  - the parsed workflow, its raw text and the ancestry command (0009-S2);
  - the manifest, the guard and the tracked paths (0009-S3);
  - the release documents, the acceptance rule they state and RP2's commands as they spell them
    (0009-S5).
- **0009-S1** extends 0005's publish tests (`create-wxl/test/publish.test.mjs`). The X1–X8 cases stay
  as they are, run with an `env` satisfying K1–K4. K11 is a static read. T-0068's branch has tests
  for X9's old causes; only their structure is reused.
- **0009-S2** extends three tests:
  - `tests/unit/workflows/upstream-only-jobs.test.ts`;
  - T52 in `tests/unit/scripts/fork-init.test.ts`;
  - the raw-text comparison that `fork-template-parity.test.ts` already does for pins.

  `toolchain-parity.test.ts` stays about the challenge-build toolchain.
- **0009-S3** extends `create-wxl/test/upstream-config.test.mjs` (0005's C45) and
  `tests/unit/scripts/upstream-guard.test.ts`.
- **0009-S5** lives in `create-wxl/test/`, so it never enters a range. It follows 0005's U-items: line
  checks on trimmed lines, and string checks after collapsing whitespace. Since revision 3.2 it also
  builds the acceptance rule from `release.md`'s own text (the characters its trim sentence names
  and its one `^…$` pattern) and applies it to whole messages, and it runs RP2's commands, taken
  from the file, in a temporary git repository. The agent's own behaviour on a refused message has
  no code seam; AC-9 judges it from the release record. Since revision 3.3 it also runs the user's
  push command, taken from the file, with a credential helper configured in a temporary repository
  (SH11).
- **0009-S4** runs only in the release ticket and in later release tickets, with the user approving. Staging on npm is safe to try
  for real: nothing is installable until approved, and a wrong staged version is rejected.

## Out of Scope

- Publishing anything other than create-wxl, and any change to `release.yml` or the site's release
  asset. OQ-019's release-notes question stays open, and RP4 keeps replacing the notes by hand.
- A dry run or test publish on pull requests: npm offers no staging target apart from the real
  package.
- Required reviewers on the `npm` environment (Q4).
- Forks publishing their own create-wxl. Forks are skipped (B3), and the package stays upstream's.
- Splitting the gate and the staging into separate jobs. npm's documentation does not cover staging a
  prepared tarball, and the OIDC right would still sit in the staging job.
- Making fork-init's default mode rewrite `create-wxl/package.json` (U9).
- Auditing create-wxl's dependencies and the pinned actions beyond keeping today's pins.

## Further Notes

- **npm facts this spec relies on.** Read from npm's documentation on 2026-11-11; the research note
  lists the pages.
  - Trusted publishing needs npm ≥ 11.5.1 and Node ≥ 22.14.0, and staging needs npm ≥ 11.15.0.
  - The job needs `id-token: write`, and only GitHub-hosted runners are supported.
  - The trusted publisher names the workflow file with its extension, and `repository.url` must match
    exactly.
  - A configuration expires after two days without a successful first publish.
  - A trusted publisher can be limited to staging.
  - Approval and rejection always need 2FA.
  - Provenance is automatic for a public repository and a public package.
- **Not in npm's documentation, so not relied on:**
  - whether `npm stage publish` runs `prepublishOnly`, or prints a shasum;
  - how long a staged version is kept;
  - what the Staged Packages tab shows before approval (OQ-027);
  - whether a staged-then-approved version carries provenance (RP6 checks it);
  - whether staging alone counts as the first successful publish (MN6 covers both answers);
  - whether a rejected version number can be reused (never attempted);
  - whether `npm whoami` answers inside an OIDC job;
  - whether npmjs.com can move a dist-tag, deprecate one version, or list a package's collaborators
    (D20 falls back to a one-operation sign-in); whether its Access Tokens page lists a session
    started by `npm login` (D20's check after such a sign-in).
- **Not in GitHub's documentation as read for revision 3.3:** whether a ruleset's role bypass applies
  to every token of an admin's account, and whether a token without Workflows can push a tag at a
  commit whose tree holds `.github/workflows/` (MN8 records both).
- **The package is built twice.** `npm stage publish` packs through `prepack`, which rebuilds `dist/`
  after the gate checked it. The inputs (HEAD, the engine, the same Node) are the same, so the content
  is the same. The gate checks a build, not the uploaded bytes.
- **Ticket ids.** T-0068 is taken by the unmerged branch `tickets/T-0068/x9-npm-login-message`. Stage
  4 records it as superseded by this epic and numbers this epic's tickets after it.
- **The first CI release's version** is chosen by the release ticket. This epic changes code that ships
  in the package, so it is at least a patch release.
