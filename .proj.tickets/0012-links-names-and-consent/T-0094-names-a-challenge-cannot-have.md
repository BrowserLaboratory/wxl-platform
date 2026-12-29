---
id: T-0094
title: "A challenge whose name cannot work is refused or reported"
epic: 0012-links-names-and-consent
status: todo
blocked_by: []
---

## Context

A challenge called `dist` passes every check and its page is a 404. One called `logs`, `coverage`, `temp` or eight other names is ignored by git and never reaches the commit. A challenge whose `src/` holds an ignored file or a link packs something locally that the published site does not have.
Sources: C-03 of epic 0011's candidate list, `.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md` section 1, and `review/measure-git-answers.md`.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 5. This is the stage 1 input's F2. Rows: N1–N24, N26–N48.

## Deliverable

Creating such a challenge is refused at once, with the reason. An existing one is reported with what to do; after the rename its printed numbers go on working. Without git, creating goes on and says what was not checked.

## Files

- `.vitepress/challenge/` (the name function and the reserved names), `.vitepress/source-layout.ts`, `.vitepress/pageList.ts`; `scripts/create-challenge.ts`, `create-translation.ts`, `challenge-validate.ts`, `challenge-numbers.ts`, `challenge-utils.ts`, `generate-redirects.ts`, and a new module for asking git.
- `.vitepress/layout-error.ts`: the plain form and relayed text are added here **with today's escape set**, because GI1–GI4 and NM4 need them; T-0097 widens the set.
- `create-wxl/src/git-runner.mjs`: a comment only.
- Their tests; `.github/workflows/quality-gates.yml`, whose Windows job runs N14, N23's Windows cases and N48, with the tests that pin that workflow; `tests/pre-commit-sh.test.ts` (the S2 case that the spec overrides); `README.md`, `README.en.md` (this ticket's part of X-1).

## Acceptance criteria

- [ ] AC-2: N1–N4 as `traceability.md` states (closed here)
- [ ] AC-3: N2, N5–N13, N40–N42, N47 as `traceability.md` states (closed here)
- [ ] AC-4: N14–N24, N43, N48 as `traceability.md` states (closed by T-0097)
- [ ] AC-5: N26, N36–N37 as `traceability.md` states (closed here)
- [ ] AC-6: N27–N35, N38–N39, N44–N46 as `traceability.md` states (closed here)

## Notes

- `create-wxl/` ships copies of the generator and its modules: N42 and the packing are checked with a packed package.
- The hashes and the copies change, so teachers get this with the next release.
- N25 is closed by T-0097.
- `create-wxl/src/git-runner.mjs` keeps its looser rule for finding git (the committee's Q11, three to two; a candidate ticket). A comment in it and one in the new module say that the two differ, and how.
- `create:challenge`'s header and the skills must not say that exit status 1 always means nothing was written (T-0040: a failure during the writes ends with 1 as well). The same holds for T-0096's skill texts.
- Whose rule it is, is one pure function shared by GI1 and GI4 (the committee's Q14, `committee/session7/decision-7.md`; N16, N21, N32, N48). `review/prototype-rule-source.mjs` is a prototype of it, `review/measure-rule-source.sh` the measurement. On CI's Windows job N14 runs it with git's own paths.
- D4's exception reads the number of a reserved name: `slugsUnder` and `readChallengeNumber` follow links today and both change (N41, N47). The generator goes on collecting folder names without that filter, so that a linked `dist` is still refused.
- Rows that the committee's fifth resolution added or changed, without an adversarial review: N16, N21–N24, N32, N41, N46, N47; on the seventh, N48 and again N16, N21, N22, N32, N43. git prints `info/exclude` as an absolute path in a linked worktree, so an absolute source alone does not make a rule the teacher's global one (`review/measure-git-answers.md`).

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): commands in a terminal; one local build in a browser: N1, N2, N5, N9, N12–N14, N16, N19–N22, N27–N29, N32, N41; on CI's Windows job N14, N23's Windows cases and N48; create-wxl's own tests, and its `upgrade` once from the packed package, because a comment in `git-runner.mjs` changes, with a check that nothing but the comment did; the page of a renamed challenge opens at its new address, its Browser panel open. **Not covered:** the numbered short link on Cloudflare itself; the text of `_redirects` is compared instead

RP0 applies (`create-wxl/`, `.github/workflows/`, `scripts/`, `tests/`).

## Test plan (stage 5)

To be written. Rows that state a rule the spec does not have, or whose behaviour deletes or changes existing files, are marked for whoever approves them (OQ-041).

## 給使用者（zh-TW）

**老師現在會遇到什麼**：題目叫 `dist` 時，建立和檢查都成功，學生打開卻是 404。叫 `logs`、`coverage`、`temp` 等 11 個名稱時，git 會忽略它，老師以為 commit 了，其實沒有。這張讓工具在建立時就說清楚，也會找出已經存在的。

**做完之後**：取這種名稱會當場被拒絕，並說明原因或指出是哪條忽略規則。已經有的題目，檢查會說怎麼改名；編號不變，印好的編號短連結照樣能用。電腦沒有 git 也能出題，只多一行提示。

**排程**：不用等別的票。改完要隨下一次發布才會進到 `npm create wxl`。

## Comments
