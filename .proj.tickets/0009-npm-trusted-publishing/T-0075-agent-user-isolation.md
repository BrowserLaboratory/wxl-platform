---
id: T-0075
title: Keep npm sign-ins and the admin credential out of the agent's reach
epic: 0009-npm-trusted-publishing
status: processing
blocked_by: [T-0074]
---

## Context

Epic 0009's close-out chain analysis (`.proj.specs/0009-npm-trusted-publishing/review/chain-analysis.md`)
found that the agent and the user run as the same macOS account and share the checkout,
`~/.npmrc` and `gh`'s credential, and that the credential is a repository admin.

- **S-3** (low to medium). `release.md` says "never sign in to npm in a shell the agent can use"
  only at RP5 (c), while MN1 asks the user to sign in for `npm access list collaborators` and F6
  for `npm dist-tag add` and `npm deprecate`. Under one account no shell is out of the agent's
  reach. After T-0073, `npm whoami` in the agent's shell printed `cxphoenix` (V-8): MN1's sign-in
  was still valid there. MN3's actual option refuses only "bypass 2fa tokens", not a session.
- **R-3.** B1 lists the agent as an adversary, while the threat model excludes "anyone with admin
  rights on the repository" (`spec.en.md:251-252`, measured at revision 3.2); the agent holds that admin right (it pushed
  `v3.1.1` under a ruleset whose only bypass is admin). PC-4 follows: that credential can disable
  the no-bypass ruleset and move a release tag, while D11 and `CHANGELOG.md:23` say tags cannot be
  moved or deleted.
- MN3's documented label ("…and disallow tokens") is not the label npm shows ("…and disallow bypass
  2fa tokens (recommended)"); the next person following `release.md` may pick the other option.

The user chose on 2026-11-14 to split the fixes by root cause (「依根因拆兩張」); this ticket takes
S-3, R-3 and the wording that depends on them. T-0074 takes the SHA sources (S-1, S-2).

## Deliverable

Spec 0009 revision 3.3, on top of T-0074's revision 3.2, and the files it governs. Its decisions
are numbered from D18 (revision 3.2 took D15–D17):

- Every step that needs an npm sign-in is done on npmjs.com; an operation the website cannot do
  (F6 today) is signed in for that operation alone and followed at once by `npm logout`; each
  release records `npm whoami` from the agent's shell refused, ending with `E401` or `ENEEDAUTH`,
  at four points (D20). (Reworded at revision 3.3: the user chose no second macOS account.)
- R-3 decided by the user and written into B1 and the threat model: for example, the agent works
  with a credential without admin and the user pushes the tag, or admin stays with the agent and
  the spec says what that leaves unprotected.
- Whether the `gh` read path stays in the agent's reach on the shared account, decided and written
  into the spec: revision 3.2's self-check row for D15 and B4 (`traceability.md:427`) hands this over,
  and `review/security-T-0074.md`'s candidates C1 (a `gh` or `npm` shim, or config the agent can
  rewrite, that feeds the user's CLI reads) and C2 (the agent supplying the way to a source: a PR
  number, run id, page address or `gh` command) are its evidence.
- D11 and the documents no longer say a tag cannot be moved: only disabling a ruleset can, and the
  organisation's audit log lists the ruleset change (D21). MN3, traceability and R2 use npm's actual label.
- `release.md`, `release-docs.test.mjs` and `CHANGELOG.md`'s wording follow.

## Acceptance criteria

Written as rows in spec 0009 revision 3.3's `traceability.md` on 2026-12-12. The four criteria this
ticket opened with map onto them: the npm sign-ins and the `npm whoami` check, the `gh` read path and
MN3's label are D01 (R2's revision 3.3 checks), and B1 against the threat model is D04; the next
release's record is AC-10, which the next later release ticket carries (O3 (d)).

| Criterion | Rows | Judged by |
|---|---|---|
| AC-6, `release.md`'s and `AGENTS.md`'s strings | D01 (R2's revision 3.3 checks) | `create-wxl/test/release-docs.test.mjs` |
| AC-6, the user's push command ignores a stored credential | SH11 | `create-wxl/test/release-docs.test.mjs`, temporary repository |
| AC-6, the tag sentence, MN3's label and CONTRIBUTE's ruleset subsection | D03 | stage 6, by reading |
| AC-6, B1, B4 and the outside list about the agent's admin credential | D04 | stage 6, by reading; its mechanical part in `release-docs.test.mjs` |
| AC-6, the browser rule, sign-ins the user did not start and temporary stage 8 instances | D05 | stage 6, by reading; its mechanical part (R2's revision 3.3 strings 17–19) in `release-docs.test.mjs` |
| AC-6, `release.md`'s SHA rule and RP2's commands, unchanged | SH01–SH10 | `create-wxl/test/release-docs.test.mjs` |
| AC-10, the next release's record | S8-13–S8-17 | not this ticket: the next later release ticket's stage 8 |

- [ ] D01: `release.md` meets R2's revision 3.3 line and string checks: MN8 and MN9 are lines of
  their own; the push command is `git -c credential.helper= push origin v<V>`; MN3 is npm's label;
  the nineteen revision 3.3 strings (the `npm whoami` check with `E401` and `ENEEDAUTH`, the npmjs.com
  sign-in rule and `npm logout`, the tag ban, the browser rule, sign-ins the user did not start,
  temporary stage 8 instances) are present; none of the excluded strings (`gh pr view`,
  `gh run view`, `npm stage view`, `npm access list collaborators`, `disallow tokens`, `Tags are never
  moved or deleted`, `the agent included`); `AGENTS.md`'s hard rules carry the tag ban. (The first,
  third and fourth criteria the ticket opened with: "`release.md` puts every npm sign-in on
  npmjs.com, with the one-operation exception and its `npm logout`, and asks for the `npm whoami`
  check"; the `gh` read path removed from every value the user compares (D19), answering
  `review/security-T-0074.md`'s C1 and C2; MN3's label in `release.md`, traceability and R2 is npm's.)
- [ ] D04: B1, B4, the outside list and `release.md`'s "does not protect" section say the agent is
  inside the model and holds no admin credential of its own, and name the user's github.com session
  as B4's residual; the sentences on what D18 keeps from the agent say "the agent's own tools". (The
  second criterion: "B1 and the threat model no longer contradict each other about the agent's admin
  credential".)
- [ ] D05: `release.md` states D18's browser rule (T-0075's Q3), D20's rule on sign-ins the user did
  not start, and that the user does a deployment ticket's temporary stage 8 steps on github.com
  (T-0075's Q9), each naming who and where (independent check F-01).
- [ ] SH11: the push command, taken from `release.md`, calls no configured credential helper.
- [ ] D03: no document says a tag cannot be moved or deleted without the ruleset condition
  (`CHANGELOG.md:92` included); MN3's option is npm's label wherever it is named; CONTRIBUTE's ruleset
  subsection says upstream makes those changes on github.com.
- [ ] SH01–SH10 still pass with RP2 rewritten.
- [ ] Documents, read at stage 6: `traceability.md`, `spec.en.md` and `spec.zh-TW.md` are at
  revision 3.3; `git hash-object .proj.specs/0009-npm-trusted-publishing/spec.en.md` equals
  `spec.zh-TW.md`'s `synced_from_sha`.
- Carried by the next later release ticket, not closed here: AC-10 (S8-13–S8-17).

## Test plan (stage 5)

Approved under the user's standing authorization (2026-12-08, quoted in T-0078's, T-0079's and
T-0080's Comments, restated on 2026-12-11) after the user confirmed D18–D22 in person: the three
decisions of 2026-12-11 and the answers of 2026-12-12 to the reviewed draft's questions (「留在你的帳號，靠流程」,
「全部照建議」, see Comments). The table is the reviewed draft's, updated for the re-check's R2-01 to
R2-05 and for the answers (TP-11 is new for Q13; TP-12 for the independent check's F-01). Sources: `traceability.md` revision 3.3 (D18–D22,
RP2, RP5, MN8, MN9, B4, R2, seam 0009-S5, rows D01, D03, D04, D05, SH11, S8-13–S8-17) and `spec.en.md`
revision 3.3 (AC-6, AC-10). The columns follow stage 5 of `docs/agents/workflow.md`.

"RD" is `create-wxl/test/release-docs.test.mjs`. Rows are in implementation order; each is one
red → green cycle.

| # | Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|---|
| TP-01 | 0009-S5, line checks | MN8 and MN9 are steps of their own | RD, `IDS` extended to MN1–MN9 | AC-6 (D01) | a line starting `MN8 `, `MN8:` or `MN8 \|`, and the same for MN9; RP0–RP7, MN1–MN7, F1–F7 still found |
| TP-02 | 0009-S5, string checks (3.0 list) | The push command and MN3's label are npm's and git's actual strings | RD, the first `it.each` | AC-6 (D01) | `git -c credential.helper= push origin v<V>` and `Require two-factor authentication and disallow bypass 2fa tokens (recommended)` replace `git push origin v<V>` and `disallow tokens`; the other six unchanged |
| TP-03 | 0009-S5, string checks (3.2 list) | The two `gh` commands are no longer pinned as sources | RD, the TP-11 `it.each` of T-0074 | AC-6 (D01) | the list loses `gh pr view <n> --json mergeCommit` and `gh run view <run-id> --json headSha`; the other twenty-three still found |
| TP-04 | 0009-S5, string checks (3.3 list) | D18–D22's rules are stated | RD, new `it.each` | AC-6 (D01) | each of R2's nineteen revision 3.3 strings after whitespace collapse, `ENEEDAUTH`, `until AC-10 holds too` and the three of D05 (F-01) included |
| TP-05 | 0009-S5, excluded strings | No CLI source, no CLI sign-in route, no old label, no unconditional tag claim, no agent among the push-credential holders | RD, the TP-12 `it.each` of T-0074 extended | AC-6 (D01, D04) | `gh pr view`, `gh run view`, `npm stage view`, `npm access list collaborators`, `disallow tokens`, `Tags are never moved or deleted`, `the agent included` → each absent; `git log origin/main`, `at least one field` still absent |
| TP-06 | 0009-S5, temporary repository | The push command, as `release.md` spells it, ignores a stored credential | RD, SH11; the command is the file's one code span equal to `git -c credential.helper= push origin v<V>`, so MN8's probe command, which pushes to `refs/tags/t0075-probe-<b>`, is not matched; the finder fails on no such span and on two or more (the re-check's R2-01) | AC-6 (SH11) | URL-specific helper script configured, `core.askPass` empty, `GIT_ASKPASS` and `SSH_ASKPASS` removed, `GIT_CONFIG_NOSYSTEM=1`, `GIT_TERMINAL_PROMPT=0`: the file's command (` push origin v<V>` → ` credential fill`) → helper's call record empty, non-zero exit, standard error names the disabled prompt; control without `-c credential.helper=` → helper called once |
| TP-07 | 0009-S5, regression | RP2's rewrite keeps SH06, SH07 and the SHA rule working | RD, existing SH01–SH10 suites unchanged | AC-6 (SH01–SH10) | the `git tag -a v<V> -m "WXL <V>" <SHA>` span still found once; one `^…$` span; the trim sentence once |
| TP-08 | documents, by reading | D03: the tag sentence in CHANGELOG, spec, D6, D11, release.md; MN3's label everywhere (MN3's row and the spec's user's-steps bullet included); CONTRIBUTE's line 337 and its ruleset subsection | stage 6 | AC-6 (D03) | judged at stage 6; no seam reads CHANGELOG |
| TP-10 | documents, by reading, with a mechanical part | D04: B1, B4, the outside list and release.md's "does not protect" section agree about the agent's admin credential (T-0075's second criterion) | stage 6 reading; the mechanical part is TP-05's `the agent included` | AC-6 (D04) | no text both names the agent as a push-credential holder and excludes it as an admin; the user's github.com session named as B4's residual in spec, trace and release.md |
| TP-11 | 0009-S5, `AGENTS.md` text | The tag ban is one of `AGENTS.md`'s hard rules (the user's answer Q13, 2026-12-12) | RD, the `AGENTS.md` read | AC-6 (D01) | the string after whitespace collapse, inside the `## Hard rules` section (from that heading to the next `## `); absent, or present only outside that section → fails; the `## Reference` line with `docs/agents/release.md` still found |
| TP-12 | documents, by reading, with a mechanical part | D05: the browser rule, sign-ins the user did not start and temporary stage 8 instances are rules in `release.md` (independent check F-01) | stage 6 reading; the mechanical part is TP-04's last three strings | AC-6 (D05) | each sentence names who does it and where; none is narrowed by a nearby exception; the spec's "Who does what on which account" bullet and `release.md` agree |
| TP-09 | 0009-S4, the next release's record | Not run in T-0075: S8-13–S8-17 are judged at the next later release ticket's stage 8 | that ticket | AC-10 | carried by that ticket (O3 (d)) |

Coverage notes:

- Mutation checks to record at green: drop `-c credential.helper=` from the file's push command
  (TP-02 and TP-06 fail); put `gh run view <run-id> --json headSha` back in RP5 (TP-05 fails); write
  MN3's label without "bypass 2fa" (TP-02 fails, and TP-05 fails because the text then contains
  `disallow tokens`); put "the agent included" back in the first "does not protect" bullet (TP-05
  fails); move the tag ban out of `AGENTS.md`'s hard rules into `## Reference` (TP-11 fails); drop the
  browser rule, the sign-in sentence or the stage 8 sentence (TP-04 fails). Writing
  MN8's probe command in `release.md` as a code span must leave TP-06 finding exactly one span, RP2's.
- TP-10 is listed after TP-08, TP-11 after TP-10 and TP-12 after TP-11 in implementation order;
  their numbers keep TP-09's place stable.
- What each green changes: TP-01 to TP-07, TP-10 and TP-12 change `docs/agents/release.md` (as the reviewed
  draft's section 4.1 lists: line 8, the controls sentence, the new "Who holds which credential"
  section, RP1, RP2, RP5 (b), (c) and (d), RP6, RP7, the MN table, MN1, MN3, MN7, MN8, MN9, F1, F4,
  F6, the tag sentence and the "does not protect" bullets); TP-11 changes `AGENTS.md`'s hard rules
  and runs `python3 scripts/verify-project.py`. `CHANGELOG.md:92` and `CONTRIBUTE.md` (TP-08) are
  document changes with no test.

**Judged at stage 6, not by tests.** D04's reading part (TP-10, the ticket's second criterion);
D05's reading part (TP-12);
`spec.zh-TW.md`'s `synced_from_sha` equals `git hash-object` of the new `spec.en.md`; the
traceability's D-rows, vocabulary, RP, MN and F rows, R2 and the matrix match the reviewed draft's
section 3; `CHANGELOG.md` and `CONTRIBUTE.md` (D03); this ticket's Deliverable and criteria.

**Judged by the next later release ticket (AC-10), not by T-0075.** S8-13–S8-17: the `npm whoami`
records (`E401` or `ENEEDAUTH`) and any Access Tokens report, the user's tag, MN9's report, the
sources, MN8 and the audit log. As T-0074 carried AC-9, T-0075 closes with AC-10 carried.

**What the user must do in person before the next release** (not covered by the standing
authorization: see the Comments entry of 2026-12-11 on authorization).

1. Allow fine-grained tokens for the organisation's repositories, if not already allowed
   (organisation settings).
2. Remove every admin-capable command-line credential from this macOS account first: `gh auth logout`
   of the current account, then on github.com revoke "GitHub CLI" under Settings → Applications →
   Authorized OAuth Apps (logging out does not end the token on GitHub's side); remove the github.com
   entry the `osxkeychain` helper holds (Keychain Access); sign out any other app here that uses the
   `repo` scope. This comes before the new token, so the logout does not remove it.
3. Switch the agent's `gh` credential to a fine-grained token on the user's own account, without
   Administration: the upstream repository alone; Actions read, Contents read and write, Metadata
   read, Pull requests read and write, Workflows read and write (D18). Hand it to `gh` on this
   machine (`gh auth login --with-token`), then give git the same token (`gh auth setup-git`) so the
   agent can push branches.
4. Create the tag-push credential: a fine-grained token for the upstream repository alone with
   Contents read and write and Metadata read, kept off this account (for example in a password
   manager on another device), never stored in a file, keychain or helper here.
5. In the first release ticket: MN9 first (including the organisation's installed GitHub Apps page and
   its owners on the People page), then MN8 with the agent, both before its RP1; MN9 again before
   its tag. If MN8 refuses the tag-push credential, decide what changes; MN8 then runs again with new
   probe tag names.
6. From then on: re-run failed workflows on github.com (the agent's token has Actions read); create
   the temporary repository, enable Pages and dispatch the workflow for a deployment ticket's stage 8
   on github.com; after any one-operation npm sign-in, run `npm logout` at once and check npmjs.com's
   Access Tokens page (D20).

## 給使用者（zh-TW）

epic 0009 收尾的串連分析發現：agent 跟你用同一個 macOS 帳號，共用 checkout、`~/.npmrc` 和 `gh` 的 admin 認證。

- **S-3**：文件只在 RP5 (c) 寫「不要在 agent 能用的 shell 登入 npm」，MN1 和 F6 卻要你登入；而同一個帳號下沒有 agent 用不到的 shell。T-0073 之後，agent 的 shell 跑 `npm whoami` 回的是 `cxphoenix`。
- **R-3**：spec 把 agent 列為對手，又把 admin 排除在威脅模型外，但 agent 實際持有 admin；這個認證能停用 ruleset 再移動 tag，文件卻說 tag 不能移動。
- MN3 文件上的選項文字跟 npm 介面不同。

這張票做完之後：

- 需要登入 npm 的步驟只在 npmjs.com 網頁做；網頁做不到的操作只為那一步登入、做完立刻 `npm logout`。每次發布在四個時點記錄 agent 的 shell 跑 `npm whoami` 被拒絕（`E401` 或 `ENEEDAUTH`）。不另開 macOS 帳號。
- R-3 依你的決定 (A)：agent 改用沒有 admin 的 fine-grained token（留在你的帳號，靠流程），`v*` tag 一律由你建立並推送。
- RP2、RP5 要比對的值只看 github.com 與 npmjs.com 網頁，`gh` 讀到的只算提示。
- tag 與 MN3 的說法改成實際情況。

第 3.3 版已在 2026-12-12 寫進 spec（D18–D22）；測試計畫與你要親自做的事列在上面的 Test plan。

要等 T-0074 落地（它是 revision 3.2，用掉 D15–D17）。這張票再把 spec 0009 修訂成 revision 3.3，決定從 D18 起編號，然後走第 5～9 階段。

## Pending history

The ticket is no longer pending, so its `pending_*` and `revisit_when` fields left the frontmatter
(`docs/agents/issue-tracker.md:87-95` asks for them only while `status: pending`). Their values:

- `pending_reason`: "Opened by epic 0009's close-out chain analysis (S-3, R-3). The user chose on 2026-11-14 to close the epic first and schedule this later, quoted: 「先結案，之後再排」."
- `pending_evidence`: "review/chain-analysis.md (S-3, R-3; V-1 and V-2 show 3.1.1 was not affected)."
- `pending_on`: 2026-11-14
- `revisit_when`: "Before the next create-wxl release (the next v* tag): the chain stays open until this lands, so RP2 must not start while this ticket is pending." The 4.0.0 release went out while this ticket was
  pending, by the user's one-time lift of 2026-12-11 (「不等，先推版」, see Comments and T-0083).

## Comments
- 2026-11-14, opened from the chain analysis (S-3, R-3, PC-4, V-6, V-8) at the user's choice to
  split by root cause. Not started. R-3 needs the user's decision before stage 2 of the revision.
- 2026-11-14, set to `pending` at the user's choice to close the epic first (「先結案，之後再排」).
- 2026-12-10, edited in T-0074's branch at the user's confirmation of that day (「都照建議」, quoted in
  T-0074's Comments): `blocked_by: [T-0074]`; this ticket's revision is 3.3, on top of T-0074's
  revision 3.2, with decisions from D18. The Deliverable, the acceptance criteria's heading and the
  zh-TW section were changed to say so. Nothing else in this ticket was changed, and its status
  stays `pending`.
- 2026-12-11, the release gate in `revisit_when` was lifted for one release by the user in person. The parent
  set out the trade-off (what stays open without this ticket, and four manual measures for the release); the
  user answered, verbatim: 「不等，先推版」. Release ticket T-0083 (4.0.0) records the measures and whether each
  was done. This ticket stays `pending`; the parent's recommendation is to schedule it after that release and
  before epic 0011.
- 2026-12-11 (parent; the user's choice and decisions, in person). After the implementation overview
  (`.proj.specs/_reports/implementation-overview-2026-12-11.html`, PR #111) the user chose this ticket before
  epic 0011, verbatim: 「先做 T-0075」. Status is `processing`. The parent then asked the three questions this
  ticket's Deliverable leaves to the user, each with a recommended option and its cost; the user picked the
  recommended option of each:
  - **R-3**: 「(A) 拿掉 agent 的 admin」: the agent works with a credential without repository admin (for example a
    fine-grained token with only contents and pull-request rights), and every `v*` tag is pushed by the user. The
    cost stated: one more credential to keep, and rulesets and repository settings can be changed only by the user.
  - **The `gh` read path of RP2 and RP5**: 「核對只看網頁」: the values the user compares at RP2 and RP5 are only the
    ones the user reads on github.com and npmjs.com pages; a value the agent obtains with `gh` is a hint, not a
    source (answers `review/security-T-0074.md`'s C1 and C2). 4.0.0 was released this way (T-0083).
  - **Where npm sign-ins happen**: 「只在 npmjs.com 網頁」: the npm CLI is never signed in; an operation the website
    cannot do is signed in only for that operation, followed at once by `npm logout`, and each release records
    `npm whoami` from the agent's shell returning 401. No second macOS account.
- Authorization for the rest of the ticket: the user's standing words of 2026-12-08, quoted in T-0078's, T-0079's and
  T-0080's Comments (「授權：所有建議我都同意，權限都授權到兩個 epic 完成 … 每一項核准仍要列給我看。」), restated for
  this session on 2026-12-11 as running until epic 0011 is done. Scope here: spec 0009 revision 3.3's decisions
  (from D18), its traceability rows and test plan, and stages 5 to 9 of this ticket, each approval listed to the
  user. Not covered, left to the user in person: creating or changing the agent's credential (switching it to one
  without admin), any `v*` tag, RP2, RP5, any npm sign-in.
- 2026-12-12 (parent; the user's answers on the reviewed draft of revision 3.3, in person). The draft (local,
  `.proj.handoffs/orchestrator/t0075/draft-T-0075.md`: D18–D22, two independent Opus 5.5 reviewers, 19 P0/P1 all
  resolved in one revision round, re-check) left three new P1 from the re-check (R2-01: TP-06's one-span finder
  would also match MN8's probe command; R2-02: MN8 outcomes (ii)/(iv) had no way back to RP2; R2-03: three sentences
  still said no admin credential is on the account, against B4's signed-in github.com session) and questions Q1–Q13.
  Under the rule of one revision round per segment the parent stopped and asked. The parent read Q7 as a hint with
  `gh api orgs/BrowserLaboratory/members?role=admin` (only `CXPhoenix`; the repository's only admin collaborator is
  also `CXPhoenix`). The user answered:
  - **Q1**, verbatim: 「留在你的帳號，靠流程」: the agent's fine-grained token stays on the user's own GitHub account;
    "only the user pushes `v*` tags" is a procedural rule GitHub does not enforce, and B1 and B4 say so; MN8 still
    shows that the user's tag-push credential is accepted.
  - **Everything else**, verbatim: 「全部照建議」: R2-01 to R2-03 fixed as proposed; Q2 MN9 every release; Q3 the
    browser rule confirmed; Q4 the agent's token has Actions read only (re-runs are the user's); Q5 Workflows write;
    Q6 the one-operation npm sign-in only when MN1 or MN6 is reported; Q8 only `CHANGELOG.md`, not `v3.1.1`'s Release
    body; Q9 stage 8 temporary repositories are created by the user on github.com; Q10 `E401` or `ENEEDAUTH` both
    pass; Q11 after each exception sign-in the user checks npmjs.com for a leftover token; Q12 the navigation rule
    confirmed; Q13 "the agent never creates, pushes, moves or deletes a `v*` tag" goes into `AGENTS.md`'s hard rules.

### 2026-12-12 (spec 0009 revision 3.3 written; the re-check's R2-01 to R2-05 resolved)

Written from the reviewed draft (local, `.proj.handoffs/orchestrator/t0075/draft-T-0075.md`, its
section 8 now "Answered questions") into `traceability.md`, `spec.en.md` and `spec.zh-TW.md`
(`synced_from_sha` = `git hash-object` of the new `spec.en.md` = `188cef522710854fe7cf3cbb11bd366dbfb88c4f`;
after the independent check's F-01 below, `2fbae2814ee3d10680e22a5d767313e31688e47b`). No code,
test, `docs/agents/release.md`, `AGENTS.md`, `CONTRIBUTE.md` or `CHANGELOG.md` change yet: those are
the stage 5 increments (TP-01 to TP-12 above).

| Re-check finding | Resolution | Where |
|---|---|---|
| R2-01 (P1): TP-06's one-span finder would also match MN8's probe command | SH11 and TP-06 take the file's one code span equal to `git -c credential.helper= push origin v<V>`; no such span, or two or more, fails | `traceability.md` SH11; TP-06; Self-check (revision 3.3) |
| R2-02 (P1): MN8 outcomes (ii) and (iv) had no way back to RP2 | After the user's decision MN8 runs again with probe tag names no earlier run used; RP2 reads the latest run, whose outcome must be (i) or (iii); S8-17 records every run | `traceability.md` D18, RP2, MN8, S8-17; `spec.en.md` user's steps, AC-10 |
| R2-03 (P1): three sentences still said no admin credential is on the account | The spec's revision 3.3 summary sentence, its "Guards and controls" bullet and `release.md`'s controls sentence (to be written at stage 5) say "the agent's own tools"; D04 lists them and CONTRIBUTE's upstream sentence; a self-check row records it | `spec.en.md`; `traceability.md` D04, Self-check (revision 3.3) |
| R2-04 (P2): MN8 before the token is read | MN8 runs after the release ticket's first MN9 report | `traceability.md` D18, RP2, MN8 and MN9 "When"; `spec.en.md` user's steps |
| R2-05 (P2): MN9 (b) app permissions | Read on the organisation's installed GitHub Apps page | `traceability.md` MN9, S8-15 |

The answers, as written: Q1 (ii') in D18, B1 (spec and traceability) and MN8 (i); Q2 MN9 "Before
every `v*` tag"; Q3 D18's browser rule; Q4 Actions read in D18, MN9 (a), F1, F4 and the spec's
failure table; Q5 Workflows read and write; Q6 in D20 and MN1; Q7 as MN9 (e), the owners read on
github.com before every tag (the parent's hint of 2026-12-12 recorded in the reviewed draft's
section 7); Q8 nothing in the spec (the reviewed draft's section 4.2 changes only `CHANGELOG.md:92`
at stage 5); Q9 in D18; Q10 in D20 and S8-13; Q11 in D20, F6, B4, S8-13 and AC-10; Q12 in D19; Q13 in
D18 and R2's "Other files" (TP-11). In `traceability.md` these are written "T-0075's Q<n>", so they
are not read as stage 1's Q1–Q4.

Changes from the reviewed draft:

- The draft's AC-6 edit added SH11 and changed the closing list to `D01–D04`; the spec's AC-6 also
  gains one bullet naming what D03 and D04 judge at stage 6, so every id in its closing list has a
  bullet.
- `spec.en.md`'s "The user's tag" bullet adds "`AGENTS.md`'s hard rules say the same (R2)" (Q13).
- D03's field list names the spec's sentences instead of revision 3.2 line numbers (lines 57-58, 190
  and 198 at revision 3.2 are kept in brackets).
- The revision 3.3 self-check carries the draft's side-effect table and checklist. Finding ids in it
  (CC-, ADV-, R2-) are the draft's reviewers' and re-check's; the section says so.
- The ticket's Deliverable first bullet and the "audit log keeps it" bullet are reworded as the
  draft's section 4.5 says; the zh-TW section follows the decisions.

**Independent check, one round (2026-12-12).** One P1, applied before stage 5:

| Finding | Disposition | Where |
|---|---|---|
| F-01 (P1): D18's browser rule (T-0075's Q3), its temporary stage 8 instances (T-0075's Q9) and D20's "Sign-ins the user did not start" (PC-6) had no row, no R2 string and no stage 6 reading, and `spec.en.md` did not state the browser rule or the PC-6 sentence | Fixed as proposed. R2's revision 3.3 list grows from sixteen to nineteen strings: `never operates a browser or an app that is signed in to the user's GitHub or npm account`, `whose address the agent supplied`, `outside the upstream repository for a deployment ticket's stage 8`; new row D05 (all three, by reading, mechanical part D01); the self-check checklist's D18 and D20 Exits name D05; a self-check row records the gap; `spec.en.md` gains the release-procedure bullet "Who does what on which account" and an AC-6 bullet, its closing list now D01–D05; `spec.zh-TW.md` follows, `synced_from_sha` = `2fbae2814ee3d10680e22a5d767313e31688e47b` | `traceability.md` R2, D01, D05, revision 3.3 summary, Self-check (revision 3.3); `spec.en.md` and `spec.zh-TW.md` release procedure and AC-6; this ticket's criteria table, D01 and D05 checkboxes, TP-04, TP-12, coverage notes |

Not changed: `docs/agents/workflow.md:87-89` stays generic (upstream-first process changes go to harness-agile); upstream's rule for temporary stage 8 instances lives in D18 and, at stage 5, in `release.md` (D05).
- 2026-12-12 (parent). The independent check's six P2 findings are deferred to stage 6 under the frozen rubric
  (only P0/P1 drive the one revision round): F-02 (D19 leaves only the Staged Packages tab while OQ-027 is open; say
  that reading a staged entry is not D20's exception), F-03 (RP2 needs MN9's items to equal their expected values, not
  only "reported"), F-04 (spec B4 "no tag push" should read "no `v*` tag push", since MN8 (b) pushes a probe tag),
  F-05 (D7's MN1–MN7 range predates MN8, MN9), F-06 (stale `trace:427` pointer; D03 line numbers not pinned to a
  commit; two different B4s), F-07 (zh-TW 「第一張之後的發布 ticket」 is ambiguous).

### 2026-12-12 (stage 5: TP-01 to TP-12 implemented; independent review)

Executor Sonnet 5.5 (medium), reviewer Opus 5.5 (high), frozen rubric, no fix round needed.
`npx vitest run test/release-docs.test.mjs` in `create-wxl`: 148 passed (117 before); `python3 scripts/verify-project.py`: PASS.

| Row | Red | Green |
|---|---|---|
| TP-01 | `IDS` MN1–MN9: the MN8 and MN9 line cases failed (2) | MN8, MN9 rows and paragraphs in `release.md` |
| TP-02 | the push command and npm's MN3 label failed (2) | RP2 uses `git -c credential.helper= push origin v<V>`; MN3 uses npm's label |
| TP-03 | none of its own (entries removed from a positive list); its red is TP-05's `gh pr view`, `gh run view` | the 3.2 list loses both; the other twenty-three still found |
| TP-04 | 18 cases (string 1 counted once, in the 3.0 list): 16 failed, 2 already present | header, controls sentence, "Who holds which credential", RP1, RP2, RP5, RP6, RP7, MN7, F1, F4, F6 |
| TP-05 | 6 of the excluded strings present (`disallow tokens` already gone after TP-02) | sources github.com only; MN1 on npmjs.com; the tag sentence conditioned on the ruleset; "does not protect" rewritten |
| TP-06 | no natural red (written after TP-02); shown by mutation: no `-c credential.helper=` → "found 0" | SH11: helper not called, non-zero exit, "terminal prompts disabled"; control calls the helper once; finder fails on 0 and 2, ignores MN8's probe span |
| TP-07 | regression row | SH01–SH10 unchanged and green |
| TP-08 | no test | `CHANGELOG.md:92` conditioned on the ruleset (D21); `CONTRIBUTE.md` MN3/MN8/MN9 line and the upstream ruleset sentence |
| TP-10, TP-12 | mechanical parts red in TP-05, TP-04 | reading parts left for stage 6 |
| TP-11 | "the ban is inside the Hard rules section" failed | `AGENTS.md` hard rule 7 |

Mutation checks run and restored (files byte-identical afterwards): no `-c credential.helper=` (TP-02, SH11 fail);
`gh run view` back in RP5 (TP-05); MN3 with `disallow tokens` (TP-02, TP-05); `the agent included` back (TP-05);
the tag ban moved to `## Reference` (TP-11); each D05 sentence dropped (TP-04); `Tags are never moved or deleted.`
back (TP-05); a second exact push span (SH11 "found 2"); an extra probe-like span (all pass, as intended).

Deviation from /tdd's order, recorded: TP-03 and TP-06 had no red of their own (reasons above); the reviewer judged
coverage complete. Review P2, for stage 6: P2-01 D20's retry rule for other `npm whoami` output is not in
`release.md`; P2-02 the Access Tokens check after MN1's or MN6's exception sign-in is only in F6; P2-03 five list
items start with two spaces; P2-04 D19's way to recognise RP1's pull request is not in RP2; P2-05 the TDD order above.
