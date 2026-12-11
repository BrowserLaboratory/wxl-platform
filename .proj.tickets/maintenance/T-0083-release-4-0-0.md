---
id: T-0083
title: Release WXL and create-wxl 4.0.0
epic: maintenance
status: processing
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

- [ ] RP1: manifests `4.0.0`, the CHANGELOG entry, the existing tests green.
- [ ] RP0 (a), (b), (c) recorded before the PR merges.
- [ ] Release note: every B89 item, LH5 and RN-02 to RN-07 of the epic's retrospective present; each bullet
  verified against the code by a reviewer.
- [ ] S8-09 (RP2), S8-10 (RP5), S8-11, S8-12.
- [ ] RP4; RP6 (a), (b), (c).
- [ ] `npm whoami` from the agent's shell returns 401 at RP2, after RP5 and at RP6.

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

