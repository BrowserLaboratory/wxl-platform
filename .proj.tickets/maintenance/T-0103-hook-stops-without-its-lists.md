---
id: T-0103
title: The hook stops when one of its own lists cannot be read
epic: maintenance
status: todo
blocked_by: [T-0102]
---

## Context

The pre-commit hook writes five lists into its temporary folder and reads each back in a loop, `while … done < "$WORK/<list>"`. With the bash that macOS ships
(3.2), a list that cannot be opened does not end the script under `set -e`: the loop is skipped and the hook goes on. bash 5.2 stops
(measured in T-0100). It takes another program that removes the file while the hook runs.

| List | Loop in `scripts/pre-commit.sh` (`89c63b2`) | What follows when it is gone |
|---|---|---|
| `validate` | `:961-963` | the challenge is not validated and the commit goes through (measured on `ab336fd`, M3 of `measure-close-out.md`) |
| `to-copy` | `:892-898` | no copies; a file's line ends stay as git converted them (measured in T-0100, `measure-T-0100.md`) |
| `deleted-all` | `:883-885` | a file that was added to the index and deleted from the disk comes back (read) |
| `untracked-dirs`, `tree-files` | `:854-873`, `:862-871` | a note on untracked challenges is missing (read) |

This is C-06 of `.proj.specs/0012-links-names-and-consent/candidate-tickets.md` (TQ28). sol's minority opinion was that it belonged in T-0100. The
user chose on 2026-12-31 to have it before the next release (relayed by the master session: 「都照建議」).

No rule changes: spec 0012 already promises that content is validated before a commit (D7, D21) and that no change disappears without a word (D11, D28), and
ADR-0011 says that what cannot be told refuses. The hook does not keep that promise here. As with T-0092, the requirement is the plan below.

## Maintenance plan (the requirement)

- M1: when any of the five lists cannot be opened for reading, the hook stops, with an exit status that is not 0, before it does what the list was for. bash 3.2 and
  bash 5 do the same.
- M2: by then nothing is lost: before the push nothing has changed; after it, the way out puts the teacher's changes back as for any other failure.
- M3: a command that fails inside one of these loops (`mkdir`, `cp`, `printf`, git) stops the hook as it does today.
- M4: a run in which every list is there prints and does what it does today, byte for byte.

**`|| exit 1` after the loop is not a way to do M1** (measured by a member at the twenty-third session). It turns `set -e` off inside the loop: when
the `cp` of a copy writes one byte and fails, the hook returns 0, the commit goes through, the teacher's file holds that one byte and the stash
entry is gone. Either check on a line of its own before the loop, or let every command in the loop answer for itself. `:308` has that form and is safe only because
nothing in its loop can fail; do not copy it.

## Deliverable

A commit never goes through without validation, and no copy is left out, because a file of the hook's own went missing.

## Acceptance criteria

- [ ] M1
- [ ] M2
- [ ] M3
- [ ] M4

## Files

`scripts/pre-commit.sh`, `tests/pre-commit-sh.test.ts`. T-0102 changes both, so this one starts after it.

## Stage 8

- **Surface** (ADR-0010, a command): real `git commit` in a terminal on a throwaway clone, with `/bin/bash` 3.2; bash 5 through CI's Linux.
- **RP0 (a)–(c) apply**.

## Test plan

Settled at stage 5. Two lessons of epic 0012 bind it: in a case for a failure, that failure is the only one (T-0097), and a new condition has a case on the side where it does
not hold (T-0100). Every list × both shells, and the commands of M3 one by one. If stopping needs a sentence of the hook's own, that is a new canonical string:
stop and ask, as for a new rule.

## Out of scope

- The other ways the hook can lose a file (C-07, C-08): they need a new refusal and are F2 of `.proj.specs/_discovery/0013-follow-ups-of-0012/stage-1-input.md`.

## 給使用者（zh-TW）

**老師現在會遇到什麼**：在 Mac 上 commit 時，如果剛好有別的程式清掉暫存資料夾裡的檔案，hook 會當作沒事：題目沒有檢查過，commit 卻成立了；或檔案的換行被改掉。很少見，也沒有任何訊息。

**做完之後**：hook 會停下來，commit 不會成立，老師的檔案照原樣放回去。平常的 commit 看不到任何差別。

**排程**：排在下一次發布之前，接在 T-0102 後面，因為兩張改同一個檔案。

## Comments

### 2026-12-31 — 開票

候選票 2 裡只有這一項不必先決定新的規則；同一張的 C-07～C-11 都要新的訊息或新的拒絕條件，進 epic 0013。
