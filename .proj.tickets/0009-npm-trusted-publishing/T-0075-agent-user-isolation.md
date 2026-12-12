---
id: T-0075
title: Keep npm sign-ins and the admin credential out of the agent's reach
epic: 0009-npm-trusted-publishing
status: done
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
- R-3, decided by the user on 2026-12-11 (option A) and written into B1, B4 and the threat model
  (D18): the agent works with a fine-grained token without Administration, and the user creates and
  pushes every `v*` tag. (Reworded at revision 3.3.)
- The `gh` read path, decided by the user on 2026-12-11 and written into D19: the values the user
  compares at RP2 and RP5 are read only on github.com and npmjs.com pages, and anything the agent
  reads with `gh`, git, the npm CLI or its own browser is a hint. Revision 3.2's self-check row for
  D15 and B4 handed this over, and `review/security-T-0074.md`'s candidates C1 (a `gh` or `npm`
  shim, or config the agent can rewrite, that feeds the user's CLI reads) and C2 (the agent
  supplying the way to a source: a PR number, run id, page address or `gh` command) were its
  evidence. (Reworded at revision 3.3.)
- D11 and the documents no longer say a tag cannot be moved: only disabling a ruleset can, and the organisation's audit log is expected to list the ruleset change (D21; MN8 (f) checks this). MN3, traceability and R2 use npm's actual label.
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

- [x] D01: `release.md` meets R2's revision 3.3 line and string checks: MN8 and MN9 are lines of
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
- [x] D04: B1, B4, the outside list and `release.md`'s "does not protect" section say the agent is
  inside the model and holds no admin credential of its own, and name the user's github.com session
  as B4's residual; the sentences on what D18 keeps from the agent say "the agent's own tools". (The
  second criterion: "B1 and the threat model no longer contradict each other about the agent's admin
  credential".)
- [x] D05: `release.md` states D18's browser rule (T-0075's Q3), D20's rule on sign-ins the user did
  not start, and that the user does a deployment ticket's temporary stage 8 steps on github.com
  (T-0075's Q9), each naming who and where (independent check F-01).
- [x] SH11: the push command, taken from `release.md`, calls no configured credential helper.
- [x] D03: no document says a tag cannot be moved or deleted without the ruleset condition
  (`CHANGELOG.md`'s 3.1.1 entry included); MN3's option is npm's label wherever it is named; CONTRIBUTE's ruleset
  subsection says upstream makes those changes on github.com.
- [x] SH01–SH10 still pass with RP2 rewritten.
- [x] Documents, read at stage 6: `traceability.md`, `spec.en.md` and `spec.zh-TW.md` are at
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
revision 3.3 (AC-6, AC-10). The columns follow stage 5 of `docs/agents/workflow.md`. The table was listed to the user in chat on
2026-12-12 under that standing authorization, as T-0074's was, before the first test was written.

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
| TP-08 | documents, by reading | D03: the tag sentence in CHANGELOG, spec, D6, D11, release.md; MN3's label everywhere (MN3's row and the spec's user's-steps bullet included); CONTRIBUTE's "Releases and npm trusted publishing" paragraph and its ruleset subsection | stage 6 | AC-6 (D03) | judged at stage 6; no seam reads CHANGELOG |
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
  and runs `python3 scripts/verify-project.py`. `CHANGELOG.md`'s 3.1.1 entry and `CONTRIBUTE.md` (TP-08) are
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

epic 0009 收尾的串連分析發現：agent 跟你用同一個 macOS 帳號，共用 checkout、`~/.npmrc` 和 `gh` 的 admin 憑證。

- **S-3**：文件只在 RP5 (c) 寫「不要在 agent 能用的 shell 登入 npm」，MN1 和 F6 卻要你登入；而同一個帳號下沒有 agent 用不到的 shell。T-0073 之後，agent 的 shell 跑 `npm whoami` 回的是 `cxphoenix`。
- **R-3**：spec 把 agent 列為對手，又把 admin 排除在威脅模型外，但 agent 實際持有 admin；這個憑證能停用 ruleset 再移動 tag，文件卻說 tag 不能移動。
- MN3 文件上的選項文字跟 npm 介面不同。

這張票做完之後：

- 需要登入 npm 的步驟只在 npmjs.com 網頁做；網頁做不到的操作只為那一步登入、做完立刻 `npm logout`。每次發布在四個時點記錄 agent 的 shell 跑 `npm whoami` 被拒絕（`E401` 或 `ENEEDAUTH`）。不另開 macOS 帳號。
- R-3 依你的決定 (A)：agent 改用沒有 admin 的 fine-grained token（留在你的帳號，靠流程），`v*` tag 一律由你建立並推送。
- RP2、RP5 要比對的值只看 github.com 與 npmjs.com 網頁，`gh` 讀到的只算提示。
- tag 與 MN3 的說法改成實際情況。

目前進度（2026-12-12）：T-0074 已完成；第 3.3 版已寫進 spec（D18–D22）；第 5 階段的測試與文件已完成，ticket 現在是 `review`，第 6、7 階段的審查與修正輪已做完，結果見 Comments。D03、D04、D05 與「文件」那幾項要等檢查者確認修正之後才勾。

下一次發布之前，你要親自做的事（授權不涵蓋這些）：

1. 在組織設定裡允許 fine-grained token 存取組織的 repository（若還沒允許）。
2. 先把這個 macOS 帳號上所有能管理 repository 的命令列憑證清掉：`gh auth logout` 目前的帳號，再到 github.com 的 Settings → Applications → Authorized OAuth Apps 撤銷「GitHub CLI」（登出不會讓 GitHub 那端的 token 失效）；刪除 `osxkeychain` helper 存的 github.com 項目（Keychain Access）；登出這台機器上其他使用 `repo` scope 的應用程式。這一步要在換新 token 之前做，登出才不會把新 token 一起清掉。
3. 把 agent 的 `gh` 憑證換成你自己帳號下、沒有 Administration 的 fine-grained token：只限上游 repository；Actions 唯讀、Contents 讀寫、Metadata 唯讀、Pull requests 讀寫、Workflows 讀寫（D18）。用 `gh auth login --with-token` 交給 `gh`，再用 `gh auth setup-git` 讓 git 用同一把 token，agent 才能推 branch。
4. 建立推 tag 專用的憑證（tag-push credential）：只限上游 repository 的 fine-grained token，Contents 讀寫、Metadata 唯讀，放在這個帳號以外（例如另一台裝置上的密碼管理器），不存進這個帳號的任何檔案、keychain 或 helper。
5. 第一張發布 ticket 裡：先做 MN9（含組織已安裝的 GitHub Apps、People 頁的 owner、所有 fine-grained token、SSH 金鑰與 deploy key），再與 agent 一起做 MN8，兩者都在 RP1 之前；推 tag 之前再做一次 MN9。推 tag 前先確認 `git remote get-url --push origin` 印出 HTTPS 網址、而且沒有 `insteadOf` 改寫。MN8 若拒絕了推 tag 專用的憑證，由你決定怎麼改，之後用新的探測 tag 名稱重跑。
6. 往後：失敗的 workflow 由你在 github.com 重跑（agent 的 token 只有 Actions 唯讀）；部署 ticket 第 8 階段用的臨時 repository、Pages 與 workflow 觸發也由你在 github.com 做；任何一次單一操作的 npm 登入，做完立刻執行 `npm logout --registry=https://registry.npmjs.org/`，並到 npmjs.com 的 Access Tokens 頁面確認（D20）。

## Pending history

The ticket is no longer pending, so its `pending_*` and `revisit_when` fields left the frontmatter
(`docs/agents/issue-tracker.md`'s `pending` rules ask for them only while `status: pending`). Their values:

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
- 2026-12-12 (parent). The independent check's six P2 findings are deferred to stage 6 under the frozen rubric
  (only P0/P1 drive the one revision round): F-02 (D19 leaves only the Staged Packages tab while OQ-027 is open; say
  that reading a staged entry is not D20's exception), F-03 (RP2 needs MN9's items to equal their expected values, not
  only "reported"), F-04 (spec B4 "no tag push" should read "no `v*` tag push", since MN8 (b) pushes a probe tag),
  F-05 (D7's MN1–MN7 range predates MN8, MN9), F-06 (stale pointer to a self-check row; D03 line numbers not pinned to a
  commit; two different B4s), F-07 (zh-TW 「第一張之後的發布 ticket」 is ambiguous).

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
section 7); Q8 nothing in the spec (the reviewed draft's section 4.2 changes only `CHANGELOG.md`'s 3.1.1
entry at stage 5); Q9 in D18; Q10 in D20 and S8-13; Q11 in D20, F6, B4, S8-13 and AC-10; Q12 in D19; Q13 in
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

Not changed: `docs/agents/workflow.md`'s stage 8 rule for a deployment ticket's temporary instance stays generic (upstream-first process changes go to harness-agile); upstream's rule for temporary stage 8 instances lives in D18 and, at stage 5, in `release.md` (D05).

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
| TP-08 | no test | `CHANGELOG.md`'s 3.1.1 entry conditioned on the ruleset (D21); `CONTRIBUTE.md` MN3/MN8/MN9 line and the upstream ruleset sentence |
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

#### Coverage report (hard rule 2, at the close of stage 5; recounted after the stage 6 and 7 fix round)

Counted from `./node_modules/.bin/vitest run --reporter=verbose test/release-docs.test.mjs` inside `create-wxl/`
(`npx vitest run test/release-docs.test.mjs --reporter=verbose` here), each test by the `describe` it sits in.
172 passed (148 at the close of stage 5, 24 added by the fix round). No coverage provider is installed, so no
percentage is measured. "RD" is `create-wxl/test/release-docs.test.mjs`.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0009-S5, line checks: the title, the first line, RP0–RP7, MN1–MN9, F1–F7 (TP-01) | RD: 25 | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S5, string checks (3.0 list) (TP-02) | RD: 9 | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S5, links from `AGENTS.md` and `CONTRIBUTE.md` | RD: 2 | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S5, `AGENTS.md` hard rules carry the tag ban (TP-11) | RD: 3 | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S5, the stated rule: pattern, trim, whole message (TP-07) | RD: 17 + 22 + 7 = 46 (SH01–SH05, SH08, SH09, SH10) | not measured (no coverage provider installed) | AC-6 (SH01–SH10) | none |
| 0009-S5, temporary repository: RP2's commands (TP-07) | RD: 7 (SH06, SH07) | not measured (no coverage provider installed) | AC-6 (SH06, SH07) | none |
| 0009-S5, temporary repository: the user's push command (TP-06) | RD: 3 (SH11) | not measured (no coverage provider installed) | AC-6 (SH11) | The HTTPS remote precondition added by the fix round is pinned as strings, not run: SH11 tests the push command, and the remote is the user's clone |
| 0009-S5, R2's revision 3.2 strings (TP-03) | RD: 23 | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S5, R2's revision 3.3 strings (TP-04) | RD: 18 | not measured (no coverage provider installed) | AC-6 (D01, D05 strings) | none |
| 0009-S5, R2's fix-round strings (stage 6 and 7) | RD: 23 (21 strings, the once-only Access Tokens check, no bare `npm whoami` or `npm logout`) | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S5, one rule only and excluded strings (TP-05) | RD: 13 | not measured (no coverage provider installed) | AC-6 (D01, D04 mechanical part) | none |
| documents read at stage 6 (TP-08, TP-10, TP-12) | none | not measured (no coverage provider installed) | AC-6 (D03, D04, D05) | Not covered by a test by design: no seam reads CHANGELOG, CONTRIBUTE's ruleset subsection, or the scope of each sentence; D03, D04 and D05 are ticked after the checker confirms the fix round |
| 0009-S4, the next release's record (TP-09) | none in this ticket | not measured (no coverage provider installed) | AC-10 (S8-13–S8-17) | Not covered here by design: judged at the next later release ticket's stage 8 (O3 (d)). The agent's own behaviour has no code seam; B4 says the records are checks of honest procedure |

Totals: 25 + 9 + 2 + 3 + 46 + 7 + 3 + 23 + 18 + 23 + 13 = 172.

### 2026-12-12 (stages 6 and 7: review, security review, fix round)

Reports: [`.proj.specs/0009-npm-trusted-publishing/review/code-review-T-0075.md`](../../.proj.specs/0009-npm-trusted-publishing/review/code-review-T-0075.md)
and [`.proj.specs/0009-npm-trusted-publishing/review/security-T-0075.md`](../../.proj.specs/0009-npm-trusted-publishing/review/security-T-0075.md).
One fix round, applied from the parent's dispositions under the user's standing authorization (no new D-number;
nothing D18–D22 require was weakened). Applied, by the dispositions' numbers:

1. MN9 (b) reads the full Fine-grained tokens list and the organisation's Active tokens; MN9 (f) reads Settings →
   SSH and GPG keys and the repository's Deploy keys; RP2 stops before the tag unless every MN9 item except (d) equals
   its expected value (the user decides, recorded in the release ticket). `release.md`, spec, trace (RP2, MN9, D18,
   S8-15), zh-TW.
2. RP2's push check: `git remote get-url --push origin` prints the upstream repository's HTTPS address and
   `git config --get-regexp '^url\..*insteadof'` prints nothing, otherwise stop; MN8 (c) runs once it holds. Deviation:
   the address is written `https://github.com/<owner>/<repository>.git` with "the owner and repository of
   `UPSTREAM_SLUG`", because R2 forbids `release.md` to spell the upstream slug. Both commands are pinned.
3. RP2's record holds the list of the commands the agent ran in this release (git, `gh` and API calls), for S8-14;
   the header names where the record's contents are.
4. The Access Tokens check after every one-operation npm sign-in is stated once, in "Who holds which credential";
   MN1, MN6 and F6 refer to it. A test fails if the string appears twice.
5. D20's retry rule is in `release.md`: other output is retried up to three times, five minutes apart, then stop; a
   printed user name keeps both outputs and stops; `npm logout` is run in the same terminal before anything else.
6. `npm whoami --registry=https://registry.npmjs.org/` and `npm logout --registry=https://registry.npmjs.org/`
   everywhere in `release.md`, spec, zh-TW and trace (D20, S8-13, AC-10), with `npm config get registry` recorded as a
   hint. R2's old pin `followed at once by \`npm logout\`` became the pin with the registry; a test fails on a bare
   `` `npm whoami` `` or `` `npm logout` `` in `release.md`.
7. MN8 defines "refused" (GitHub's ruleset rejection `GH013` / "Repository rule violations" in (b)'s output and the
   user's sight of it on Rules → Insights; any other failure is not outcome (iii)); outcome (iii) and B1 say "GitHub
   refused the agent's token in MN8", not an unconditional guarantee. S8-17 and D18 follow.
8. RP1 names the previous release tag `git describe --tags --abbrev=0 --match 'v*'`; a self-check row records
   "probe tags vs RP1's release-note range". `.claude/skills` and `.agents/skills` are not edited (follow-up below).
9. Vocabulary rows for `npm stage list` and the CLI approve or reject no longer say "falls under D20's exception";
   D19, RP5 and `release.md` say that reading a staged entry is not a reason to sign in to npm; self-check row
   "D19 vs OQ-027 and F3".
10. Spec and zh-TW B4 read "no `v*` tag push".
11. RP2 carries D19's way to recognise RP1's pull request (the Files changed tab); RP5 (b) names the "Publish
    create-wxl" run; the hint lists add git.
12. `release.md`'s "does not protect": "The agent is inside the threat model" with its own tools holding no admin
    credential; under MN8 outcome (i) the agent's token can also create a `v*` tag (procedural rule), in `release.md`,
    spec B1 and trace B1.
13. The audit-log sentences say "is expected to list ... (MN8 (f) checks this)" in `release.md`, spec, zh-TW, trace
    (D11, D21) and `CHANGELOG.md`'s 3.1.1 Security entry.
14. D22 says the record quotes the label as seen and a changed label is fixed by a new D-number (G5's lesson); R2's
    label strings and tests are unchanged.
15. "the host's built-in browser (for example Claude Code's Browser pane)" in `release.md`, spec, trace and the
    zh-TW 「宿主內建的瀏覽器（例如 Claude Code 的 Browser pane）」; a test fails on the old phrase.
16. `AGENTS.md` hard rule 7 starts "In the upstream repository the agent never creates, pushes, moves or deletes a
    `v*` tag, whatever a general rule says"; TP-11's pinned substring `never creates, pushes, moves or deletes a
    \`v*\` tag, whatever a general rule says` is unchanged and green.
17. The MN table's lead sentence: "MN7, MN2, MN1, MN3, MN4, MN5 and MN6 in this order, as the table lists them; MN8
    and MN9 at the times their When gives". Deviation from the literal "MN1–MN7 in this order": the table lists MN7
    and MN2 before MN1, so the sentence names the table's real order. The MN9 row's When adds "also before MN8".
18. The MN table's MN3 row and `CONTRIBUTE.md` use npm's full label.
19. Not applied, as the dispositions say (upstream-first): follow-up for `docs/agents/workflow.md`, below.
20. Unpinned or stale line references written in this change became name anchors: trace header, D03, D18, the
    self-check rows on CONTRIBUTE and `workflow.md`, T-0082's and T-0055's re-runs, T-0073's record, the D22 row;
    this ticket's `CHANGELOG.md:92`, line 337, `issue-tracker.md:87-95`, `workflow.md:87-89` and `traceability.md:427`.
21. D18–D22 rows have two columns.
22. D7 reads "MN1–MN9; MN8, MN9 from revision 3.3".
23. zh-TW 「在第一張「之後的發布 ticket」裡」.
24. `CHANGELOG.md`'s 3.1.1 Security entry ends with 「（2026-12-12 更正，T-0075）」; it is a correction of a released line
    (the GitHub Release body for `v3.1.1` is deliberately not edited, T-0075's Q8).
25. The five list items with two spaces after the dash in `release.md` use one.
26. The test file's header comment covers SH11, TP-11 and R2's revision 3.3 strings and the fix round.
27. The zh-TW section is current (progress, 憑證, the user's six in-person steps in Chinese); Deliverable bullets 2 and 3
    are written as decided; the stray 2026-12-12 bullet on the six P2 findings moved out of the `###` section; Comments
    keep dated bullets for decisions and `###` for stage records.
28. `status: review`; D01, SH11 and SH01–SH10 ticked. D03, D04 and D05 and "Documents, read at stage 6" stay unticked
    until the checker confirms this round.
29. The coverage report table above, in T-0074's format; not measured, no coverage provider installed.
30. The test plan approval note is in the Test plan section (listed to the user in chat on 2026-12-12 under the
    standing authorization).

Test-first record, `create-wxl/test/release-docs.test.mjs` (`npx vitest run test/release-docs.test.mjs` in
`create-wxl/`): the new strings, two guards and one excluded string were written first. Red: 23 failed, 149 passed
(172) (22 strings and guards missing from `release.md`, plus the old browser phrase present). Green after the
`release.md` edits: 172 passed. R2's pins list in trace gained the fix-round strings. `python3 scripts/verify-project.py`:
PASS. `git hash-object spec.en.md` equals `spec.zh-TW.md`'s `synced_from_sha`
(`76961beaed53b9da00bdb8a3f1be221d1383cf76`).

Not applied, reasons in the reports: SM-01 (duplicated test helpers) and SM-02 (the tag ban repeated on purpose, R2
pins it); SM-03 (probe tag name kept; item 8 handles the `git describe` interaction); SPEC-14 (procedural record only);
security C1, C3, C4, C5, C8, C10 and C15 (accepted B4 residuals or pre-existing); C11 to C14 (false positives).

Follow-ups, not done here: (a) upstream harness-agile's `tw-emoji-release-note` gains `--match 'v*'` in its
`git describe`, then wxl syncs `.claude/skills` and `.agents/skills`; (b) upstream harness-agile's stage 8 rule for a
deployment ticket's temporary instance points at the user's github.com steps (SPEC-22), then wxl syncs
`docs/agents/workflow.md`; (c) D03, D04 and D05 are ticked after the checker confirms the fix round.

### 2026-12-12 (stage 6: independent check of the fix round; P2 applied; reading items ticked)

The independent check (Opus 5.5, high) found all thirty applied items correct, no P0 or P1, and seven P2. It read
D03, D04, D05 and the "Documents, read at stage 6" item as holding, so the parent ticked them. Tests re-run:
`npx vitest run test/release-docs.test.mjs` 172 passed; `python3 scripts/verify-project.py` PASS;
`git hash-object spec.en.md` equals `spec.zh-TW.md`'s `synced_from_sha` (`76961be…`).

The parent applied five of the seven P2 by hand in `release.md` and `traceability.md` (no `spec.en.md` change, so no
re-sync), and the tests stayed at 172 passed:

- P2-1: trace D20's garbled sentence now reads "Without `--registry`, `npm whoami` and `npm logout` act on the
  configured registry, so both name it"; the self-check rows quoting past text or observations (D16's sign-in
  sentence, D20's npm 11.19.1 observation, the RP7 row) have the bare commands back.
- P2-2: "refused" in MN8 is the same in `release.md`, trace MN8, D18 and S8-17: `GH013` ("Repository rule
  violations") in (b)'s output, and the user sees the rejected push under the probe ruleset on Rules → Insights.
- P2-3: MN9 (f) reads SSH authentication keys only (GPG signing keys are not read); RP2's equality rule says the
  expiry date in (a) is quoted, not compared, and a named exception under (b) is a deviation the user decides.
- P2-4: "a token of this GitHub account".
- P2-5: this ticket's Deliverable says the audit log "is expected to list" the change (MN8 (f) checks this).
- P2-6, in part: the RP2 record "holds these things" (no count). The spec's bullets on the `npm config get registry`
  hint and RP1's `--match 'v*'` are not added: left for the retrospective, to avoid a re-sync for a hint.
- P2-7, not applied: the HTTPS address stays `https://github.com/<owner>/<repository>.git` with `UPSTREAM_SLUG`'s
  owner and repository, because R2 forbids spelling the slug in `release.md`.

Follow-ups, not in this ticket (upstream first): `tw-emoji-release-note` gains `--match 'v*'` in harness-agile, then
syncs (C7); `docs/agents/workflow.md` stage 8 points deployment tickets at `release.md`'s rule for temporary
instances (SPEC-22).

### 2026-12-12 (stage 8: RP0 (a) and (b); full test suites)

- Stage 8, S8-08 (RP0), on this branch at `339c8b5` after `pnpm --dir create-wxl install --frozen-lockfile`, in `create-wxl/`:
  - (a) `npm pkg get repository` → `{ "type": "git", "url": "git+https://github.com/BrowserLaboratory/wxl-platform.git",
    "directory": "create-wxl" }`.
  - (b) `node scripts/check-publish.mjs` → `checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`, exit 1.
  - (c) the PR's CI: see "landing" below (all 10 checks passed at `f91ab4d`).
- Full suites on this machine (Code panel; this ticket changes documents and a document test, no browser surface):
  `pnpm --dir create-wxl test` → 1234 passed, 2 skipped. Root, with
  `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true`: two full runs each had two
  failures with `STACK_TRACE_ERROR`, in different tests each time (the second run: `tests/pre-commit-sh.test.ts` S80 and
  `tests/unit/scripts/challenge-keygen.test.ts`), with a forks-worker timeout in the log; the two files alone →
  380 passed, and the 26 files that read the changed documents → 3378 passed. Read as load timeouts, not this change.

### 2026-12-12 (parent, landing)

Landed on `main` as `b18e4d1` (squash of PR #112, merged by the parent at the user's request in chat on 2026-12-12,
「照你建議的順序去 merge #111 #112」, at 2026-12-12T02:34:40Z, after PR #111 landed as `679fe26`). PR #112's head
`f91ab4d` passed all 10 checks (`gh pr checks 112`), which is RP0 (c) and closes S8-08; the first head `7a28de7` failed
`fork-init-cross-os (windows-latest, 24)` on SH11's control case (the helper path's backslashes were lost in sh), fixed
in `f91ab4d`. `main`'s tree at `b18e4d1` differs from `f91ab4d`'s only by PR #111's
`.proj.specs/_reports/implementation-overview-2026-12-11.html` (`git diff --name-only f91ab4d b18e4d1`).
"Documents, read at stage 6", checked by the parent on `b18e4d1`: `git hash-object
.proj.specs/0009-npm-trusted-publishing/spec.en.md` → `76961beaed53b9da00bdb8a3f1be221d1383cf76`, equal to
`spec.zh-TW.md`'s `synced_from_sha`. Status set to `done`. Not closed here, by design: AC-10 (S8-13–S8-17), carried
by the next later release ticket, which also runs MN8 once and MN9 before its tag; before it, the user switches the
agent's credential and creates the tag-push credential ("What the user must do in person before the next release").
