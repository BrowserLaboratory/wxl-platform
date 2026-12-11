---
id: T-0083
title: Release WXL and create-wxl 4.0.0
epic: maintenance
status: done
blocked_by: []
---

## Context

Epic 0010 (primary-locale layout) is closed on `main` (`cc14f3e`, #107) with T-0074 (spec 0009 revision
3.2) and T-0082. This is the release ticket for it: a later release ticket in the sense of
`docs/agents/release.md`, so its stage 8 is spec 0009's AC-9 (S8-09 to S8-12), it stays `review` after its
PR merges until AC-9 holds, and its record notes how step 5 of `publish-npm.yml` concluded for each tag.

**Version: 4.0.0** (from 3.1.1). The epic changes upstream's URLs (the root is Traditional Chinese, English
moved to `/en/` with no redirect), renames a component prop with no alias, retires the declaration keys `id`
and `fs`, and a legacy-layout range no longer builds (PL-E08): breaking changes, so MAJOR under the
`/tw-emoji-release-note` skill's rule. Chosen by the parent under the user's standing authorization and
listed to the user; the user confirms the tag name `v4.0.0` at RP2 in any case.

**T-0075 is still `pending`.** Its `revisit_when` says RP2 must not start while it is pending. The user
decided otherwise in person on 2026-12-11, after the parent set out the trade-off; verbatim: 「不等，先推版」.
For this release the parent recommended, and the record will show whether each was done:

1. The user reads RP2's SHA from the commit page the merged pull request's commit link opens on github.com,
   not through this machine's `gh` (both are sources RP2 allows; the web page is outside the agent's reach).
2. The user makes RP5's comparisons on npmjs.com and github.com.
3. No npm sign-in in a terminal on this machine; the agent records `npm whoami` returning 401 from its own
   shell at RP2, after RP5 and at RP6.
4. Tags: the agent pushes exactly one tag after the user's confirmation, as RP2 says.

Not decided by the user's answer: whether the Dependabot alerts (candidate CT-14: 142 on the default branch,
1 critical, 87 high) are handled before the tag. The parent asked on 2026-12-11; the answer named only the
release. This ticket does not wait for it and says so to the user again before RP2.

## Deliverable

- RP1: both manifests at `4.0.0` and the CHANGELOG entry from `/tw-emoji-release-note`, on `main` by squash.
- RP2 to RP6 as `docs/agents/release.md` says, with the record AC-9 asks for.
- RP4: the GitHub Release's notes replaced with the CHANGELOG entry, titled `WXL 4.0.0`.
- T-0075 carries a dated note of the user's decision.

## Test plan

Approved by the parent under the user's standing authorization of 2026-12-08 (「授權：所有建議我都同意，
權限都授權到兩個 epic 完成…每一項核准仍要列給我看」) and listed to the user.

| Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|
| 0005-S3 (existing) | The two manifests hold the same exact version | `create-wxl/test/upstream-config.test.mjs` | RP1 | The value `4.0.0` itself is read in the diff |
| 0005-S2 (existing) | The real manifests and CHANGELOG pass X1–X9's fixtures; the P1 marker line `## [Unreleased]` is intact above the new entry | `create-wxl/test/publish.test.mjs`, `pristine.test.mjs`; `applyChangelog` on a copy | RP1 | The entry sits below the marker, so a range's CHANGELOG ends at the marker |
| 0010 R15 (existing) | Upstream's English pages still equal `v3.1.1`'s apart from the listed exceptions; `BASE_TAG` stays `v3.1.1` (D108) | `tests/unit/site/upstream-equality.test.ts` | RP1 | After the tag exists the compared tree becomes `v4.0.0`; rerun after RP2 |
| RP0 | (a) `npm pkg get repository`; (b) `node scripts/check-publish.mjs` exits 1 with a named check; (c) the PR's CI | `create-wxl/`, GitHub Actions | RP0 | `dist/` and `LICENSE` removed afterwards |
| 0009-S4 | The release itself | The real tag, both workflow runs, npm's Staged Packages, the registry, `npm create wxl` | AC-9: S8-09 to S8-12; RP6 (a)–(c) | The user's reports quoted whole; every attempt not approved recorded with its F-row |

No new seam: the only code change is the version.

## Acceptance criteria

- [x] RP1: manifests `4.0.0`, the CHANGELOG entry, the existing tests green in CI (locally one known win32 case fails, see the entry before RP1).
- [ ] RP0 (a), (b), (c) recorded before the PR merges. (a) and (b) were; (c) was recorded only after the merge, in the release record.
- [x] Release note: every B89 item, LH5 and RN-02 to RN-07 of the epic's retrospective present (RN-05 without its known limits, left to the user by the retrospective); each bullet
  verified against the code by a reviewer.
- [ ] S8-09 (RP2), S8-10 (RP5), S8-11, S8-12. S8-09, S8-11 and S8-12 hold; S8-10 does not: closed as a deviation from AC-9 by the user's decision of 2026-12-11 (last Comments entry).
- [x] RP4; RP6 (a), (b), (c).
- [x] `npm whoami` from the agent's shell returns 401 at RP2, after RP5 and at RP6.

## Comments

### 2026-12-11 (parent, before RP1)

- The user's settings, read by the parent with read-only `gh api` calls (not the user's report; MN7, MN2,
  MN1 and MN3 were reported in T-0073, the ticket that first depended on them):
  rulesets `27175520` "Release tags: creation" (target tag, `refs/tags/v*`, rule `creation`, enforcement
  active, bypass: repository role id 5, always) and `27175527` "Release tags: no update or deletion" (rules
  `update`, `deletion`, enforcement active, no bypass actor); environment `npm` with one deployment policy,
  name `v*`, type `tag`. `npm whoami` in the agent's shell: `E401`.
- The release note was drafted by a workflow agent following the project skill
  `.claude/skills/tw-emoji-release-note/SKILL.md` and its sanitizer; two independent reviewers then read it
  against the code (accuracy) and against the retrospective's inputs and the tickets (completeness): 6 P0/P1
  findings, all applied, and a re-check left one wording item, which the parent fixed (the restore command is
  not the report's last line in a moved run). 23 P2 items were not applied. RN-08 and RN-05's known limits are
  left out, as the retrospective left them to the user. The skill's fixed label 「遷移方式」 is kept although
  GLOSSARY lists 遷移 as a word to avoid for 搬家: the 3.0.0 entry uses the same label, and the entry's own
  sentences say 搬家.
- `tests/unit/site/upstream-equality.test.ts`'s `BASE_TAG` is not moved: D108 fixes it at the last legacy
  release.
- RP0 and RP1's checks on the branch, macOS terminal: (a) `npm pkg get repository` in `create-wxl/` prints
  `{"type":"git","url":"git+https://github.com/BrowserLaboratory/wxl-platform.git","directory":"create-wxl"}`;
  (b) after `node scripts/prepare-dist.mjs`, `node scripts/check-publish.mjs` prints
  `checkPublish failed: X3 (no local tag v<version> exists at HEAD)` and exits 1; `dist/` and `LICENSE` removed.
  Both installs accept the bump with `--frozen-lockfile`. `applyChangelog` on a copy of `CHANGELOG.md` leaves a
  file ending `## [Unreleased]\n`. `create-wxl`: 1178 passed, 2 skipped, 1 failed (the known local
  `run-git.test.mjs` win32 case; CI passes it). Root suite under the upstream environment: 155 files, 7531
  passed. (c) waits for the PR's CI.

### 2026-12-11 (parent, release record)

**RP0 (c) and RP1.** Recorded here after the merge, not before it as RP0 and S8-08 require: the parent kept it
out of the PR to avoid a commit that would re-run CI. PR #109's head `a755d44` passed all 10 checks. The user
wrote 「merge #109」, which the parent took as an instruction to merge it itself (release.md's table says the
user merges), and squash-merged it at 2026-12-11T08:41:48Z. The ticket's status in the merged PR was
`processing`, not `review` as release.md asks from stage 6; it is `review` from this record on.

**RP2 (S8-09).**

1. The SHA message, whole and unedited:

   ```
   b49efa7803b0798a65c591e974206987be0ce6a2
   ```

2. `git rev-parse refs/tags/v4.0.0^{commit}` printed `b49efa7803b0798a65c591e974206987be0ce6a2`, the same string.
3. The user's message naming the tag and the source, quoted: 「確認，推 v4.0.0，來源是 PR #109 的 commit 頁網址」.
   The source named is the first of RP2's two: the address of the commit page the merged pull request's commit
   link opens.
4. Messages refused as a SHA message: none refused. Before the SHA message the user sent a screenshot of the
   ticket branch's page on github.com with the question 「哪個？」; it was a question, not offered as the SHA,
   and the parent took no value from it: it answered that the page showed the branch's head, not the merge
   commit, and described where the merged pull request's commit link is.

The parent's checks before the tag, all on the 40 characters as given: the trimmed message matches
`^[0-9a-f]{40}$`; after `git fetch origin`,
`git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor <SHA> refs/remotes/origin/main`
exited 0; `git show <SHA>:package.json` and `git show <SHA>:create-wxl/package.json` both hold `"version": "4.0.0"`;
`git ls-remote --tags origin v4.0.0` printed nothing. Then `git tag -a v4.0.0 -m "WXL 4.0.0" <SHA>` and
`git push origin v4.0.0`, alone. `npm whoami` in the agent's shell: `E401`.

**RP3 and S8-12.** `release.yml`, run 48749672912: success; it made the Release with `wxl-v4.0.0.zip`.
`publish-npm.yml`, run 48749672995, on `b49efa7803b0798a65c591e974206987be0ce6a2`, three attempts:

| Attempt | Ancestry step ("Check the tagged commit is on main", spec step 5) | Publish gate | `npm stage publish` | F-row |
|---|---|---|---|---|
| 1 (08:58 UTC) | success | success | failed: `npm error code TLOG_CREATE_ENTRY_ERROR`, `error creating tlog entry - (500) unexpected result from transparency log` | F1 |
| 2 (09:04 UTC), `gh run rerun --failed` by the parent | success | success | failed, the same error | F1 |
| 3 (10:47 UTC), re-run by the user, by their words 「已經成功推上 v4.0.0」 (the parent did not re-run it; GitHub names `CXPhoenix` as triggering actor of all three, the account both use) | success | success | `+ create-wxl@4.0.0 (staged with id da18dfd6-7ed5-46ea-9ad1-fde5b68573ed)` | — |

Each step's conclusion is from `gh run view 48749672995 --json jobs`, read by the parent after each attempt;
the attempts' start times are from `gh api …/actions/runs/48749672995/attempts/<n>`. Spec step 5 is the step
named "Check the tagged commit is on main".

The cause was outside the repository: status.sigstore.dev, read by the parent after attempt 2 (the page said
"Last updated Dec 11, 2026 at 9:06am UTC"), reported "Rekor v1 is intermittently returning errors when
uploading entries" and "We have identified the cause as a storage limit in the log's database and are working
on a fix. Retrying a failed upload may succeed." Attempt 2 was re-run before the cause was known, so F1's "fix
the cause, then re-run" did not hold for it. Whether the page reported the incident resolved before attempt 3
was not recorded. Each
attempt's log gives shasum `0f86d34c6f36b698c632080d0392f20e381140f2`. Before attempt 2 the parent named
F1's two checks (no entry for 4.0.0 on the Staged Packages tab; the tag never approved or rejected) and then
asked, last: 「重跑前仍需要你確認：登入 npmjs.com，create-wxl 的 Staged Packages 分頁裡沒有 4.0.0 的項目嗎？」. The
user sent screenshots of npmjs.com (the package page at 3.1.1, and the Staged Packages page reading "There are
no package versions waiting for review") with the words 「都沒有，重跑」. F1's precondition for attempt 2: the
first half is shown; that the tag was never approved or rejected is not stated in words (the package page
still showed 3.1.1). The user then chose 「等修復再重跑」 and re-ran attempt 3 themselves. No statement that the
tab was checked again before attempt 3 was given: the parent asked only after the user reported the release
done, and the question was not answered. F1's precondition for attempt 3 is not shown. RP5 (a)'s single-entry
check is the user's.

**RP4.** `gh release edit v4.0.0 --title "WXL 4.0.0" --notes-file <the 4.0.0 entry cut from CHANGELOG.md at the
tagged commit, through the skill's sanitizer>`; `gh release view` then gave the name `WXL 4.0.0`; its body, read back, equals the sanitized entry apart from one trailing newline.

**RP5 (S8-10): the report does not hold the three values.** The version was approved (the registry shows `4.0.0` as `latest`, RP6 (a)); the user told the parent
「已經成功推上 v4.0.0」, which names neither where nor when the approval was made. Asked for the run's commit and its source, the staged entry's ref and commit, whether
the comparison came before approving, the other fields shown, and whether any npm sign-in happened in a
terminal on this machine, the user answered, whole: 「有比對，都正確，沒有在終端機登入 npm」. So the record has
the user's statement that they compared and that all of it was right (「都正確」 names no field), and no quoted
value: S8-10 asks for
the run's commit (40 digits) with its source, the entry's ref and the entry's commit (40 digits) as the user
read them, the fields for OQ-027, and a statement that the comparison came before approving; the answer does
not say when the comparison was made, although the question asked it. The parent therefore cannot make S8-10's check ("whether RP2's SHA
appears in the quoted report as each of the two commits") and says so here, as S8-10 requires. The parent
asked for the values only after the user reported the approval, which is the cause epic 0009's retrospective
gave for the same gap at 3.1.1 (要改的地方, item 1). Whether the staged entry's fields can still be read after
approval was not checked; if they cannot, only the run's commit can be read again.

What the parent read itself, which is not the comparison RP5 asks of the user: the run's `headSha` from
`gh run view 48749672995 --json headSha` is `b49efa7803b0798a65c591e974206987be0ce6a2`.

**S8-11.** Attempts not approved: 1 and 2, both F1 (above); neither reached staging. Attempt 3 staged the entry
that was approved. No F3.

**RP6**, by the parent, first read each, no retry needed:

- (a) `npm view create-wxl version` → `4.0.0`; `npm view create-wxl dist-tags.latest` → `4.0.0`;
  `npm view create-wxl@4.0.0 dist.shasum` → `0f86d34c6f36b698c632080d0392f20e381140f2`, the run's.
- (b) `npm view create-wxl@4.0.0 dist.attestations` gives the URL
  `https://registry.npmjs.org/-/npm/v1/attestations/create-wxl@4.0.0` and predicate type
  `https://slsa.dev/provenance/v1`; the statement there names repository
  `https://github.com/BrowserLaboratory/wxl-platform`, workflow path `.github/workflows/publish-npm.yml`, ref
  `refs/tags/v4.0.0`, `gitCommit` `b49efa7803b0798a65c591e974206987be0ce6a2`, and invocation
  `…/actions/runs/48749672995/attempts/3`.
- (c) In an empty folder, `npm create --yes wxl@latest range-rp6 -- --no-setup` exited 0 and wrote `range.json`
  with `"version": "4.0.0"` and `"commit": "b49efa7803b0798a65c591e974206987be0ce6a2"`; pages are under
  `platform/en/` and `platform/zh-TW/`.

After `git fetch origin --tags`, `tests/unit/site/upstream-equality.test.ts` under the upstream environment:
71 passed (the compared tree is now `v4.0.0`).

**The four measures of this release.** (1) SHA read from the commit page on github.com: yes, by the user's
message. (2) RP5 on npmjs.com and github.com: not shown. The only screenshots the user sent were of
npmjs.com before attempt 2 (F1's check), not of RP5, and the report names no source for the comparison. (3) No npm sign-in in a terminal on this machine: the user says none; `npm whoami` in
the agent's shell returned `E401` before RP1, at RP2, after the user's approval and at RP6. (4) One tag,
pushed after the confirmation: yes.

**Status.** create-wxl 4.0.0 is installable and `latest`. AC-9: S8-09, S8-11 and S8-12 hold; S8-10 does not
hold on its letter (above). F1's precondition is not shown for attempt 3 and only half shown for attempt 2. The ticket
stays `review` until AC-9 holds. Under spec 0009 (traceability, D16's self-check row), after approval the user
reads the values again and AC-9 stays unmet until the quoted report matches. If the staged entry's fields can
no longer be read, S8-10 cannot hold on its letter, and closing the ticket needs the user's decision recorded
as a deviation from AC-9, or a spec revision. OQ-027 gets a dated note that 4.0.0's RP5 report listed no
fields.

### 2026-12-11 (parent, closed as a deviation from AC-9 by the user's decision)

The parent put two options to the user: (A) close T-0083 as a deviation from AC-9, with the deviation written
out; (B) keep it `review` until T-0075 revises the spec's RP5 wording. The parent recommended A. The user
answered, whole: 「用 A 結案」.

The deviation, in full: AC-9's S8-10 is not met. The record holds no quoted value of the run's commit, the
staged entry's ref or the staged entry's commit as the user read them, no source for them, no statement that
the comparison came before approving, and no field for OQ-027; it holds the user's statement
「有比對，都正確，沒有在終端機登入 npm」. Also not as the procedure asks, and recorded above: RP0 (c) was written
into the ticket after the PR merged; the ticket was `processing` in the merged PR; attempt 2 was re-run before
the cause was known; F1's precondition is half shown for attempt 2 and not shown for attempt 3. S8-09, S8-11
and S8-12 hold. Nothing here concerns the published version: RP6 (a) to (c) passed, and the provenance names
`refs/tags/v4.0.0` and the SHA the user gave at RP2.

Status set to `done` on the user's decision, not because AC-9 holds; the two unticked boxes stay unticked.
For the next release (OQ-027's note): the agent asks for the three values before the user approves, records
RP0 (c) before the merge, and asks for the Staged Packages check before every re-run.

