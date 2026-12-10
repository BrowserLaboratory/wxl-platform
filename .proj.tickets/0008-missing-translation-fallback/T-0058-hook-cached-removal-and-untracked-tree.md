---
id: T-0058
title: The pre-commit hook handles a cached-only removal and names an untracked tree
epic: 0008-missing-translation-fallback
status: done
blocked_by: []
---

## Context

Three pre-existing behaviours of `scripts/pre-commit.sh`. The first two were reproduced in T-0056's stage 5; the third was read from the code in its stage 7 security review. None is part of spec 0008 or has a traceability row.

- A commit whose only staged change under `platform/` is `git rm -r --cached` of a challenge
  directory kept on disk ends in O5: the stash push stops partway (`錯誤: 輸入沒有有效的修補檔內容`),
  the hook exits 1 and names a stash entry to restore from. Reproduce: in `tests/pre-commit-sh.test.ts`,
  drop the `stageDoorChange()` call at line 411 of the case "0008 G3: a Traditional Chinese brief left
  untracked keeps its challenge’s four rules, the Traditional Chinese ones at the English page", and
  run `npx vitest run tests/pre-commit-sh.test.ts -t "0008 G3: a Traditional"`.
- W4 names nothing when a locale tree has no tracked file: git lists the untracked tree as the tree
  itself (`platform/zh-TW/challenge/`), the loop strips the tree prefix, and the empty remainder
  matches none of its `case` patterns. Reproduce: `git init`, commit
  `platform/{challenge,zh-TW/challenge}/door/index.md`, `git rm -rq --cached platform/zh-TW/challenge/door`,
  then `git ls-files --others --exclude-standard --directory --no-empty-directory -- platform/challenge/ platform/zh-TW/challenge/`
  prints `platform/zh-TW/challenge/`.
- W4 prints an untracked directory's name as it is, control characters included, to the teacher's
  own terminal (security-T-0056 S-5; quoted, so no word splitting or injection).

## Deliverable

The cached-only removal commits without O5; W4 names the untracked tree when a whole locale tree is
untracked; W4 shows a directory name with control characters escaped.

## Acceptance criteria

- [x] A commit staging only `git rm -r --cached` of a challenge's Traditional Chinese directory exits 0 and stages a `_redirects` whose `/zh/c/NNN` and `/zh-TW/c/NNN` rules point at the English page, with a `pre-commit-sh.test.ts` case
- [x] With W3 triggered (W4 prints only beside it), W4 names the tree when no file under it is tracked, for both locale trees, with a case each
- [x] W4 prints control characters in a directory name escaped, with a case

## 給使用者（zh-TW）

pre-commit hook 有三個 T-0056 之前就存在的問題：只用 `git rm -r --cached` 把題目目錄移出 index 時，stash 會中斷並結束在 O5；整棵語系樹都沒有被追蹤時，W4 什麼都不列；W4 會把目錄名稱裡的控制字元原樣印到老師的終端機。這張票把三個問題修掉並補測試。

## Comments

### 2026-11-15 — taken by epic 0010

Spec 0010 (primary-locale layout) takes this ticket whole as its own ticket after the hook ticket
(`.proj.specs/0010-primary-locale-layout/traceability.md` decision D72, row S50, constraint T7): the
layout switch (T-0077) changes `scripts/pre-commit.sh`, which meets the old `revisit_when`, and makes
item 2 the common case. Its scope is now **T-0078** (`.proj.tickets/0010-primary-locale-layout/`),
approved with stage 4's breakdown under the user's standing authorization of 2026-11-15.
`revisit_when` is rewritten to "When T-0078 lands"; the ticket stays `pending` until then.

### 2026-12-10 — landed with T-0078

The `revisit_when` "When T-0078 lands" fired: T-0078 (epic 0010, D72, row S50) took this ticket whole and landed on
`main` as `7a4d6da` (squash of PR #99) on 2026-12-10. The three acceptance criteria are met in the new layout by
T-0078's S50 criteria (checked in its ticket): the cached-only removal exits 0 and re-targets that locale's rules at the
primary-locale page (D58; the old wording names the English page because English was the only primary then); W4 names
each untracked brief under a wholly untracked locale folder, for both locale trees; W4 and W6 print control characters
in a directory name escaped. Evidence: T-0078's coverage report and `review/stage8-T-0078.md`. Status set to `done`; the
`pending_*` and `revisit_when` fields are removed, as for T-0059.
