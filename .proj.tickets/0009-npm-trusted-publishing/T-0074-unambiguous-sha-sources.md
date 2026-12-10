---
id: T-0074
title: Read and compare the release commit only by its full SHA and full ref names
epic: 0009-npm-trusted-publishing
status: review
blocked_by: []
pending_reason: "Opened by epic 0009's close-out chain analysis (S-1, S-2). The user chose on 2026-11-14 to close the epic first and schedule this later, quoted: 「先結案，之後再排」."
pending_evidence: "review/chain-analysis.md (S-1, S-2; V-1 and V-2 show 3.1.1 was not affected)."
pending_on: 2026-11-14
revisit_when: "Before the next create-wxl release (the next v* tag): the chain stays open until this lands, so RP2 must not start while this ticket is pending."
---

## Context

Epic 0009's close-out chain analysis (`.proj.specs/0009-npm-trusted-publishing/review/chain-analysis.md`)
found two chains that cross B1, both medium, with one root cause: the release procedure reads and
compares the release commit through names that someone other than the user can change.

- **S-1.** GitHub's pull request page and Actions run page show only seven hex digits of a commit
  (V-3). RP5 (b) compares "the commit its GitHub Actions page shows", and RP5 (c) accepts any one
  field, so a commit ground to the same seven-digit prefix passes both. When the user reads the SHA
  in a terminal instead, a compromised agent can rewrite `refs/remotes/origin/main` in the shared
  checkout. In the first release, the agent, not the user, compared the run's commit (T-0073).
- **S-2.** `origin/main` is ambiguous. Anyone who can write a ref outside `v*` (MN7 covers only
  `v*`; two GitHub Apps hold `contents: write`, V-6) can push `refs/tags/origin/main` at a commit
  that never reached `main`. An ordinary `git fetch` follows it, and then the user's
  `git log origin/main`, the agent's RP2 check and CI's ancestry check (`publish-npm.yml:50-51`)
  all resolve to that commit, with only a warning on stderr (V-4). A tag named after the
  seven-digit prefix redirects `git show` and `git tag -a` the same way (V-5).

The user chose on 2026-11-14 to split the fixes by root cause (「依根因拆兩張」); this ticket takes
S-1 and S-2. T-0075 takes the agent and user isolation (S-3, R-3).

## Deliverable

Spec 0009 revision 3.2 and the files it governs, so that the release commit is only ever read and
compared by its full 40-digit SHA, from a server-side source, and every check against `main` names
`refs/remotes/origin/main`:

- RP2: the user reads the SHA from the merged pull request's commit link (full value) or
  `gh pr view <n> --json mergeCommit`; the agent accepts only 40 hex digits and resolves nothing by
  a short prefix.
- RP5 (b): the user compares the run's commit themselves, all 40 digits. RP5 (c): ref and commit
  are always compared; "at least one field" no longer suffices.
- W6, W12 and the agent's RP2 check: `git merge-base --is-ancestor HEAD refs/remotes/origin/main`
  (and `<SHA>` for the agent), with the W12 test covering a same-named tag.
- `docs/agents/release.md`, `release-docs.test.mjs` (R2) and the workflow tests follow.

## Acceptance criteria

Written as rows in spec 0009 revision 3.2's `traceability.md` on 2026-12-10. The three criteria this
ticket opened with map onto them: the same-named tag is W13, the `release.md` strings are D01, and
the next release's record is AC-9, which the next later release ticket carries (O3 (d)).

| Criterion | Rows | Judged by |
|---|---|---|
| AC-4, step 5 | W06 | `tests/unit/workflows/publish-npm.test.ts` |
| AC-4, the ancestry command | W12, W13, W14 | `tests/unit/workflows/publish-npm.test.ts`, temporary repositories |
| AC-6, `release.md`'s strings | D01 (R2's revision 3.2 checks) | `create-wxl/test/release-docs.test.mjs` |
| AC-6, the acceptance rule `release.md` states | SH01–SH05, SH08, SH09, SH10 | `create-wxl/test/release-docs.test.mjs` |
| AC-6, RP2's commands as `release.md` spells them | SH06, SH07 | `create-wxl/test/release-docs.test.mjs`, temporary repositories |
| AC-8, this ticket's stage 8 | S8-08 (RP0) | a terminal and the PR's CI |
| AC-9, the next release's record | S8-09–S8-12 | not this ticket: the next later release ticket's stage 8 |

- [x] W06: step 5 of `publish-npm.yml` is
  `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main`,
  verbatim, and the raw file names `origin/main` only inside `refs/remotes/origin/main`.
- [x] W12: the step exits 0 at the remote-tracking ref's commit and at an ancestor of it, and 1 at a
  commit off it.
- [x] W13: with a lightweight tag, an annotated tag or a branch named `origin/main`, or a tag named
  `refs/remotes/origin/main`, each at an off-`main` commit X, the step exits 1 at X and 0 on `main`.
  (This is the criterion the ticket opened with: "A repository with `refs/tags/origin/main` pointing
  off `main` makes the ancestry step fail".)
- [x] W14: with `refs/remotes/origin/main` absent, the step exits with a code that is neither 0 nor
  1, also when a tag named `refs/remotes/origin/main` points at HEAD.
- [x] D01: `release.md` holds R2's seventeen revision 3.2 strings, exactly one `^…$` code span,
  ` characters from the two ends` exactly once, and none of the excluded strings. (The criterion the
  ticket opened with: "RP2 and RP5 in `release.md` name the full SHA, its server-side source, and
  the user as the one who compares".)
- [x] SH01–SH05, SH08–SH10: the rule built from `release.md`'s own text accepts and refuses each
  message as its row states.
- [x] SH06, SH07: RP2's commands, taken from `release.md`, follow the 40 digits and the full ref
  name in a repository that holds same-named and prefix-named refs.
- [ ] Documents, read at stage 6: `traceability.md`, `spec.en.md` and `spec.zh-TW.md` are at
  revision 3.2; `git hash-object .proj.specs/0009-npm-trusted-publishing/spec.en.md` equals
  `spec.zh-TW.md`'s `synced_from_sha`; OQ-027 carries its dated note (ref and commit are required
  fields since D16); T-0075 says `blocked_by: [T-0074]` and revision 3.3 everywhere.
- [ ] S8-08 (RP0), before the PR merges: `npm pkg get repository` prints MR1's object;
  `node scripts/check-publish.mjs` exits 1 with a named check; the PR's CI passes.
- Carried by the next later release ticket, not closed here: AC-9 (S8-09–S8-12). (The criterion the
  ticket opened with: "The next release's record quotes the 40-digit SHA the user read and the
  40-digit commit they compared".)

## Test plan (stage 5)

Approved under the user's standing authorization (2026-12-08, quoted in T-0078's, T-0079's and
T-0080's Comments) after the user confirmed D15–D17 in person on 2026-12-10 (「都照建議」, see
Comments). The table is the reviewed draft's, updated for the re-check's four P1; the Comments entry
of 2026-12-10 lists how each was resolved. Sources: `traceability.md` revision 3.2 (D15–D17, W6,
RP2, RP5, R2, seams 0009-S2 and 0009-S5, rows W06, W12–W14, D01, SH01–SH10, S8-09–S8-12) and
`spec.en.md` revision 3.2 (AC-4, AC-6, AC-9). The columns follow stage 5 of `docs/agents/workflow.md`.

"WF" is `tests/unit/workflows/publish-npm.test.ts`; "RD" is `create-wxl/test/release-docs.test.mjs`.
Rows are in implementation order; each is one red → green cycle. `<40>` stands for 40 valid
characters and `v<V>` for a concrete tag such as `v3.2.1`.

| # | Seam | Test intent | Scope | Acceptance criterion | Boundary conditions |
|---|---|---|---|---|---|
| TP-01 | 0009-S2, parsed workflow | Step 5 is the D17 command, verbatim | WF, W6 | AC-4 (W06) | the old string fails; eight steps and the other four `run` strings unchanged |
| TP-02 | 0009-S2, raw text | The file never names `origin/main` by its short name, comments included | WF, new case | AC-4 (W06) | inside `refs/remotes/origin/main` allowed; W7's banned strings and `${{` still absent |
| TP-03 | 0009-S2, temporary repository | The ancestry step, run as the workflow spells it (each ` && ` part in turn, stopping at the first non-zero exit), still tells on-`main` from off-`main` | WF, W12 | AC-4 (W12) | the ref's own commit → 0; an ancestor → 0; off `main` → 1 |
| TP-04 | 0009-S2, temporary repository | A same-named ref does not redirect the step | WF, W13 | AC-4 (W13) | lightweight tag, annotated tag, branch named `origin/main`; tag `refs/remotes/origin/main`; each at X → 1 at X, 0 on `main` |
| TP-05 | 0009-S2, temporary repository | A missing remote-tracking ref is a defect exit, never a pass | WF, W14 | AC-4 (W14) | ref absent alone; ref absent with tag `refs/remotes/origin/main` at HEAD; both → not 0, not 1 |
| TP-06 | 0009-S5, the stated rule | The rule `release.md` states accepts one form only. The rule is built from the file: the pattern is its one `^…$` code span; no pattern literal in the test | RD, SH table | AC-6 (SH01–SH05) | 40 lower-case hex → accepted unchanged; 7, 12, 39, 41, 64 digits; upper case; one upper-case letter; one `g`; inner space; inner line feed; `0x` prefix; commit URL; `HEAD`, `main`, `v<V>`; empty → refused. No `^…$` span, or more than one, fails |
| TP-07 | 0009-S5, the stated rule | The trim is the one `release.md` states: the characters are the names its trim sentence lists, mapped through the test's fixed table (space, tab, carriage return, line feed); `String.prototype.trim` is not used | RD, SH08, SH09 | AC-6 (SH08, SH09) | leading/trailing space, tab, LF, CRLF, mixed → accepted as the bare 40; `"…"`, `'…'`, backticks, one-sided quote, `「…」`, U+3000 → refused. A listed name outside the table, or no trim sentence, fails |
| TP-08 | 0009-S5, the stated rule | The whole message is judged: a message that carries the SHA and anything else is refused, nothing is taken out of it | RD, SH10 | AC-6 (SH10) | `v<V> and <40>`; `<40> for v<V>`; `SHA: <40>`; the commit page's whole address; two lines (`<40>`, then `v<V>`); `<40> <40>`; `{"mergeCommit":{"oid":"<40>"}}` → each refused |
| TP-09 | 0009-S5, temporary repository | RP2's commands, as `release.md` spells them, follow the 40 digits, not a tag named like them | RD, SH06; the command strings are found in the file's text, `<SHA>` and `<V>` substituted | AC-6 (SH06) | tags named after the 7-digit prefix and after all 40 digits, both at X: both `git show` commands print A's manifests; the created tag's commit is A; ancestry 0 for A, 1 for X |
| TP-10 | 0009-S5, temporary repository | RP2's ancestry command ignores same-named refs | RD, SH07 | AC-6 (SH07) | the four refs of W13 present; 0 for A, 1 for X |
| TP-11 | 0009-S5, `release.md` text | RP2 and RP5 name the full SHA, its sources, the SHA message, RP2's commands, the user as the one who compares and the two required fields; the trim sentence is pinned; the later release ticket's stage 8, statuses and step 5 note are stated | RD, string checks | AC-6 (D01) | each of R2's seventeen revision 3.2 strings after whitespace collapse; the eight existing strings still present |
| TP-12 | 0009-S5, `release.md` text | The withdrawn wording is gone, and no second pattern or second trim is stated | RD | AC-6 (D01) | `git log origin/main`; `at least one field`; a short `origin/main`; a second `^…$` code span, or a different one; ` characters from the two ends` twice or outside the trim sentence → each fails |
| TP-13 | 0009-S4, the next release's record | Not run in T-0074: S8-09–S8-12 are judged at the next later release ticket's stage 8 | that ticket | AC-9 | carried by that ticket (O3 (d)) |

Coverage notes:

- TP-06 to TP-08 test the rule `release.md` states, built from its text, so a file that states a
  different trim or pattern fails them as well as TP-11 and TP-12. Mutation checks to record at
  green: drop `tab` from the file's trim sentence (TP-07 fails); add `quotation mark` to it (TP-07
  fails on the unknown name); widen the file's pattern (TP-06 fails).
- The agent's own behaviour on a refused message has no code seam; its exit is S8-09 (TP-13).
- Workflow tests run on a terminal and in the PR's CI; the new step 5 first runs on GitHub's runner
  at the next tag (S8-12).
- What each green changes: TP-01 changes `.github/workflows/publish-npm.yml` (one line); TP-06 to
  TP-12 change `docs/agents/release.md` (line 8's "D1–D14" → "D1–D17", the release-ticket
  definition's three statements, RP0 (c) "W01–W14", RP2 and RP5 from `traceability.md` keeping the
  `npm logout` sentence, F2's `refs/remotes/origin/main`, and "over all 40 digits, by the user" in
  the last section's first bullet). OQ-027's dated note is a document change with no test.

## 給使用者（zh-TW）

epic 0009 收尾的串連分析，找到兩條跨越 B1 的串連（S-1、S-2，都是 medium），根因是同一個：發布時讀取、比對 release commit 用的名稱，別人也改得動。

- **S-1**：GitHub 頁面只顯示 7 碼，RP5 (c) 又只要求比一欄，所以前綴相同的惡意 commit 騙得過去；在 terminal 讀的話，被入侵的 agent 能改共用 checkout 裡的 ref。
- **S-2**：`origin/main` 有歧義。能寫非 `v*` ref 的人推一個同名 tag，你讀到的 SHA、agent 的 RP2 自檢、CI 的祖先檢查都會指向那個 commit，只在 stderr 印出警告。

這張票做完之後：

- 你只從 PR 頁的 commit 連結（打開後的網址）或 `gh pr view` 讀 40 碼 SHA，而且用單獨一則訊息只貼這 40 碼。agent 只去掉頭尾的空白、tab 與換行；訊息裡如果還有 tag 名稱、「SHA:」這類標籤、網址或引號，agent 會停下來請你重貼。tag 名稱和你讀的來源，請寫在別的訊息裡。
- RP5 由你本人在核准前比對 run 的 commit，40 碼全部；staged entry 的 ref 與 commit 兩欄一定要比。npm 如果沒顯示 ref 或完整的 commit，這個版本就照 F3 退回。
- CI 與 agent 的檢查一律寫 `refs/remotes/origin/main`，而且先確認這個 ref 存在；測試也涵蓋同名 tag、同名 branch 與 ref 不存在的情況。
- 「下一次發布的紀錄要引述兩個 40 碼」這一條，這張票沒辦法自己驗證，所以改列為 AC-9，由下一張發布 ticket 在第 8 階段判定。這張票以前面幾項與文件測試結案。

spec 0009 已在 2026-12-10 修訂為 revision 3.2（D15–D17，你當天確認），接著走第 5～9 階段。

## Comments
- 2026-11-14, opened from the chain analysis (S-1, S-2, V-3–V-6) at the user's choice to split by
  root cause. Not started.
- 2026-11-14, set to `pending` at the user's choice to close the epic first (「先結案，之後再排」).

### 2026-12-10 (parent; the user's confirmation of revision 3.2's decisions, in person)

- Scheduled now because the next `v*` tag is planned after epic 0010's T-0080 and T-0081 (`revisit_when`). The
  `pending_*` fields stay as history; status is `processing`.
- The parent drafted spec 0009 revision 3.2 (two independent Opus 5.5 reviewers, one revision round, re-check) and gave
  the user a decision summary on 2026-12-10 for each new decision, with the cost of each:
  - **D15**: the release commit is named only by its full 40-digit SHA; at RP2 the user reads it from a server-side
    source (the merged pull request's commit link, or `gh pr view <n> --json mergeCommit`); the agent strips only
    leading and trailing space, tab, CR and LF and accepts exactly 40 lowercase hex digits, otherwise stops.
  - **D16**: at RP5 the user compares, themselves and before approving, the run's commit and the staged entry's ref
    and commit, all 40 digits; if npm does not show the ref or the full commit, that version is rejected by F3.
  - **D17**: every check against `main` names `refs/remotes/origin/main`, after `git show-ref --verify` of it.
  - With them: T-0074 closes on its first two criteria and the document tests, and its third criterion (the next
    release's record quotes both 40-digit values) moves to a new AC-9 judged by the next release ticket; T-0075 gains
    `blocked_by: [T-0074]` and its revision becomes 3.3 (decisions from D18); `spec.zh-TW.md` is re-translated in this
    ticket's pull request.
- The user, in chat on 2026-12-10, answering that summary together with T-0081's erratum: 「都照建議」.
- Not answered by that reply, asked again before any release: whether the user's 2026-11-15 words about T-0075
  (「應該還好，可以先不動」) mean the next release may go out without T-0075.
- Under the user's standing authorization of 2026-12-08 (quoted in T-0078's, T-0079's and T-0080's Comments; scope: the
  two epics' tickets and what the release needs), the stage 5 test plan in the draft is approved once the re-check's
  four P1 are resolved, and is listed to the user.

### 2026-12-10 (spec 0009 revision 3.2 written; the re-check's four P1 resolved)

Written from the reviewed draft into `traceability.md`, `spec.en.md` and `spec.zh-TW.md`
(`synced_from_sha` = `git hash-object` of the new `spec.en.md`). No code, workflow, test or
`docs/agents/release.md` change yet: those are the stage 5 increments (TP-01 to TP-12 above).

| Re-check P1 | Resolution | Where |
|---|---|---|
| The trim rule was not pinned in `release.md`, and the SH rows tested a constant | R2 pins the trim sentence (`removes space, tab, carriage return and line feed characters from the two ends of the user's whole message, and nothing else`) and allows ` characters from the two ends` once. Seam 0009-S5 now says the test builds the rule from the file: the trim characters are the names that sentence lists, mapped through a fixed table, and the pattern is the file's one `^…$` span. A wrong trim in the file fails D01 and the SH rows. Limit, recorded in the self-check: a second trim worded without that phrase is read at stage 6 | `traceability.md` R2, seam 0009-S5, D01, "Reading the SH rows", Self-check (revision 3.2); TP-06, TP-07, TP-12 |
| "The value the user gave" was not defined | D15 defines the SHA message: one message that holds nothing but the SHA, judged whole. A message that also carries the tag name, a label, an address or quotation marks is refused, and the agent asks for the SHA alone, in a message of its own. The tag name and the source go in other messages. New row SH10 (`v<V> and <40>`, `SHA: <40>`, the commit page's address, and four more). S8-09 is reworded into four items judged from the record's text | `traceability.md` D15, vocabulary, RP2, SH10, S8-09; `spec.en.md` "The tag."; TP-08 |
| T-0075's ticket would contradict itself | `blocked_by: [T-0074]`; Deliverable, the acceptance criteria's heading and the zh-TW section all say revision 3.3 on top of 3.2, decisions from D18; a Comments entry records the edit. `grep -n "3\.2" .proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md` now prints only lines that name T-0074's revision | T-0075's ticket |
| "Later release ticket", O3 (d) and O4's sentence were only in `traceability.md` | `spec.en.md`'s "Timing and ticket states" carries them, with stage 8 = AC-9 and the step 5 note (S8-12). `traceability.md` gains the paragraph "Later release tickets" saying what `release.md` states where it defines the release ticket, and R2 pins three strings for it (`its stage 8 is AC-9`, `until AC-9 holds`, ``how step 5 of `publish-npm.yml` concluded``). `release.md` itself changes at TP-11 | `spec.en.md`, `traceability.md` (RP section, R2), TP-11 |

Also taken from the re-check's P2, because each was one sentence: S8-11 and S8-12 now agree on scope
(S8-09 and S8-10 by the first approved `v<V>`; S8-12 for every tag pushed), and D17 says which checks
it covers (step 5 and the agent's RP2 check; other workflows are outside it).

Changes from the reviewed draft:

- D15, RP2, the vocabulary and S8-09 gain the SHA message. This follows the draft's open item on
  D15's strictness ("agent 只收單獨的 40 碼…"), which the user's 「都照建議」 answered; it adds no
  D-number. It does ask the user to send the tag name and the source in messages other than the SHA
  message.
- R2's new strings are seventeen, not twelve (the trim sentence, the SHA-alone phrase, three for the
  later release ticket), plus the "exactly once" check on the trim phrase.
- New row SH10; the SH rows' type is "SHA message", not "SHA value". The test plan has thirteen
  rows, not twelve (TP-08).
- D16 and RP5 say the agent "checks whether RP2's SHA appears in" the user's report, so that the
  check is not read as taking a SHA out of a longer text (D15).
- D17's first sentence is scoped to the checks this spec defines.
- S8-09 adds the output of `git rev-parse refs/tags/v<V>^{commit}` as the value the quoted message
  is compared with.
- `spec.en.md` has no F2 phrase naming `origin/main`, so the draft's "F2's phrase" edit applies to
  `traceability.md` and `release.md` only.
- Not written in this step, still on the draft's file list: OQ-027's dated note in
  `.proj.specs/OPEN-QUESTIONS.md`. `review/chain-analysis.md:108` still says both tickets use
  revision 3.2; it is a dated review record and is left as written.

### 2026-12-10 (executor, stage 5)

Rows TP-01 to TP-12 implemented, one red → green cycle each, in the order of the table. Files:
`tests/unit/workflows/publish-npm.test.ts`, `.github/workflows/publish-npm.yml` (step 5, one line),
`create-wxl/test/release-docs.test.mjs`, `docs/agents/release.md`, and OQ-027's dated note in
`.proj.specs/OPEN-QUESTIONS.md`. No AC checkbox or status changed. TP-13 is not run here (S8-09 to
S8-12, the next later release ticket's stage 8). Nothing committed.

Commands: `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm vitest run tests/unit/workflows/publish-npm.test.ts`
(root); `./node_modules/.bin/vitest run test/release-docs.test.mjs` inside `create-wxl/` (the root vitest
config does not include `create-wxl/test`, and `pnpm --dir create-wxl vitest` finds no `vitest` bin).

| Row | Red (before the change) | Green | Why green / mutation check |
|---|---|---|---|
| TP-01 | `W6: exactly eight steps…`: `Expected: "git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main"` / `Received: "git merge-base --is-ancestor HEAD origin/main"` | workflow step 5 edited | the one-line change |
| TP-02 | `W6: the raw file names origin/main only inside refs/remotes/origin/main`: `expected 'name: Publish create-wxl…' to contain 'refs/remotes/origin/main'` | same edit | same one-line change; the check also holds for the header comments |
| TP-03 | `W12: exits as expected at …` (3 cases): `expected 'git merge-base --is-ancestor HEAD ori…' to be 'git show-ref --verify …'` (the W6 guard inside `runStep5At`) | first-run green after TP-01 | the step's behaviour is carried by TP-01's command. Mutation: step 5 with `HEAD origin/main` in the second part fails the W6 guard, the raw-text case and 3 W13 `exits 1 at X` cases |
| TP-04 | `W13` (8 cases) fail on the same guard | first-run green after TP-01 | same. The mutation above fails W13 (a) lightweight tag, (b) annotated tag and (c) branch at X (3 failures); case (d), the tag `refs/remotes/origin/main`, is resolved by git's literal-name rule and is held by the exact-name `show-ref` and the full ref name |
| TP-05 | `W14` (2 cases) fail on the same guard | first-run green after TP-01 | missing ref gives git's 128. Mutation: dropping the `show-ref` part fails `exits neither 0 nor 1 with a tag refs/remotes/origin/main at HEAD` (the tag would otherwise let the ancestry part pass or answer 1) |
| TP-06 | the rule suites were skipped: `Error: release.md has no trim sentence` | `release.md` RP2 text | green with the RP2 rewrite. Mutation: pattern widened to `^[0-9a-f]{7,40}$` fails SH02 (7, 12, 39 digits), the code-span checks and the string check |
| TP-07 | same | same | mutation: `tab` dropped from the trim sentence fails three SH08 cases and the trim string; `quotation mark` added fails the unknown-name guard, the trim string and the phrase-position check |
| TP-08 | same | same | green with the rule built from the file; the whole-message refusals hold because the pattern is anchored |
| TP-09 | `Error: release.md has no code span starting with git show-ref --verify … <SHA>` | RP2 rewrite | the commands are the code spans found in the file |
| TP-10 | same | same | mutation: `<SHA> origin/main` in the file's ancestry span fails the three SH07 cases whose same-named ref is a tag or branch at X, the string check and the short-name check |
| TP-11 | 15 of the 17 strings failed (`git show <SHA>:package.json` and `git show <SHA>:create-wxl/package.json` were already present) | RP2, RP5, the release-ticket definition | |
| TP-12 | `has exactly one ^…$ code span` (`expected [] to deeply equal [ '^[0-9a-f]{40}$' ]`), `has the trim phrase once`, `does not contain git log origin/main`, `does not contain at least one field`, `names origin/main only inside refs/remotes/origin/main` | RP2, RP5, F2 and the last section | mutation: dropping the pattern's mention from RP2 fails the pattern string and the one-span check |

`docs/agents/release.md` also changed outside the tested strings, as the plan lists: "D1–D17", the
release-ticket definition's three statements, RP0 (c) "W01–W14", RP3 naming step 5's `show-ref` part,
F2's `refs/remotes/origin/main`, and "over all 40 digits, by the user" in the last section's first
bullet. OQ-027 carries its dated note (ref and commit are both must-compare fields since D16).

Test run after the change: `publish-npm.test.ts` 40 passed; `release-docs.test.mjs` 106 passed. The
wider suites were not run here.

### 2026-12-10 (suite step, stage 5 full checks)

Run once, in this order, in the worktree `.claude/worktrees/t0074`, with no code changed. Nothing committed.

| Command | Exit | Result |
|---|---|---|
| `df -h /System/Volumes/Data` | 0 | 41 GiB available (80% used) |
| `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run` | 1 | 149 of 154 files passed; 142 tests failed (7320 passed, 6 skipped) |
| `pnpm --dir create-wxl test` | 1 | 38 of 39 files passed; 1 test failed (961 passed, 1 skipped) |
| `python3 scripts/verify-project.py` | 0 | PASS: shared instructions, 42 skills, invocation policies, helper assets, native role configs |
| `python3 scripts/prose-audit/run.py` | not run | no README or platform page changed (changed files: workflow, specs, tickets, two tests, `docs/agents/release.md`) |

Failures, none in a file this ticket changed:

- Root suite, 142 tests in five files: `tests/unit/layouts/ChallengeLayout.test.ts` (81),
  `ChallengeLayout-tools-pyodide.test.ts` (13), `ChallengeLayout-whitebox-source.test.ts` (11),
  `ChallengeLayout-legacy-module.test.ts` (1), `tests/unit/scripts/challenge-keygen.test.ts` (36).
  Cause: this worktree has no `.vitepress/wasm` (build output, not tracked), so the layout tests fail with
  `Failed to resolve import "../../wasm/virtual-fs/virtual_fs.js"` and keygen with
  `Template WASM not found … Run pnpm wasm:build first`. Environment, not this change: the same five
  files, run in the main checkout (branch `main`, which has the built WASM), pass, 224 of 224.
- `create-wxl`, 1 test: `test/run-git.test.mjs` "on win32, finds git.exe through a case-insensitive Path
  variable" (`expected 1 to be 0`). The known environment failure of this machine, also on `main`.
- Changed test files, run alone: `tests/unit/workflows/publish-npm.test.ts` 40 passed (root command);
  `create-wxl/test/release-docs.test.mjs` 106 passed (`npx vitest run` inside `create-wxl/`, since
  `pnpm --dir create-wxl vitest` finds no bin).

#### Coverage report (hard rule 2, at the close of this ticket's stage 5)

Counts are from running each changed test file (verbose reporter) and grouping test names.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0009-S2, parsed workflow: step 5 verbatim, raw text names `origin/main` only inside `refs/remotes/origin/main` (TP-01, TP-02) | WF: 2 W6 tests | not measured (no coverage provider installed) | AC-4 (W06) | none |
| 0009-S2, temporary repository: ancestry step on/off `main` (TP-03) | WF: 16 W12 tests | not measured (no coverage provider installed) | AC-4 (W12) | none |
| 0009-S2, temporary repository: same-named ref does not redirect (TP-04) | WF: 8 W13 tests | not measured (no coverage provider installed) | AC-4 (W13) | none |
| 0009-S2, temporary repository: missing remote-tracking ref is a defect exit (TP-05) | WF: 15 W14-named tests | not measured (no coverage provider installed) | AC-4 (W14) | none |
| 0009-S5, the stated rule: pattern (TP-06) | RD: 16 tests (SH01 1, SH02 3, SH03 2, SH04 2, SH05 8) | not measured (no coverage provider installed) | AC-6 (SH01-SH05) | none |
| 0009-S5, the stated rule: trim (TP-07) | RD: 20 tests (SH08 9, SH09 7, 4 build-from-file guards) | not measured (no coverage provider installed) | AC-6 (SH08, SH09) | none |
| 0009-S5, the stated rule: whole message (TP-08) | RD: 7 tests (SH10) | not measured (no coverage provider installed) | AC-6 (SH10) | none |
| 0009-S5, temporary repository: RP2's commands (TP-09, TP-10) | RD: 5 tests (SH06 1, SH07 4) | not measured (no coverage provider installed) | AC-6 (SH06, SH07) | none |
| 0009-S5, `release.md` text: R2's revision 3.2 strings (TP-11) | RD: 17 tests | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S5, `release.md` text: withdrawn wording gone, one rule, one trim (TP-12) | RD: 5 tests | not measured (no coverage provider installed) | AC-6 (D01) | none |
| 0009-S4, the next release's record (TP-13) | none in this ticket | not measured (no coverage provider installed) | AC-9 (S8-09-S8-12) | Not covered here by design: S8-09-S8-12 are judged at the next later release ticket's stage 8 (O3 (d)). The agent's own behaviour on a refused message has no code seam (S8-09). Step 5 first runs on GitHub's runner at the next tag (S8-12). |

Totals: `publish-npm.test.ts` 40 tests (the W-prefixed rows above are by name; the rest are the unchanged W1-W11
cases); `release-docs.test.mjs` 106 tests (the rows above plus 43 existing line and string checks). Both
suites pass. AC-8 (S8-08, RP0) is a terminal and PR-CI check at stage 8, not run here.

### 2026-12-10 (parent, close of stage 5)

- Stage 5 done: TP-01–TP-12 red → green by the executor; two independent Opus 5.5 reviewers (the revision itself;
  plan-row coverage and correctness) found no P0 or P1 (15 P2, left for stage 6); no fix round was needed. Status set
  to `review`; W06, W12–W14, D01 and the SH rows are checked. "Documents, read at stage 6" and S8-08 stay open.
- The suite step's root run failed 142 tests in five files only because this worktree had no `.vitepress/wasm` yet
  (the same cause as in T-0078's first run). After copying the build output in, the parent re-ran
  `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run` → 154 files,
  7468 passed. `pnpm --dir create-wxl test` → 961 passed, 1 failed: `test/run-git.test.mjs` "on win32, finds git.exe
  through a case-insensitive Path variable", which also fails on `main` on this machine since 2026-12-10 (T-0080's
  Comments, "close of stage 5"); the PR's CI runs the suite on clean runners.
- Listed to the user on 2026-12-10: at RP2 the SHA comes in a message of its own holding only the 40 digits; the tag
  name and the source go in other messages (D15's "SHA message", no new D-number).
- The runner: `actions/checkout` with `fetch-depth: 0` fetches every branch, so `refs/remotes/origin/main` exists there
  (the old step's `origin/main` resolved in the 3.1.1 run for the same reason); the new step first runs on GitHub's
  runner at the next tag (S8-12).
