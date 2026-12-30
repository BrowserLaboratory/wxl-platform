---
id: T-0100
title: "The hook says when it cannot find its own stash entry"
epic: 0012-links-names-and-consent
status: done
blocked_by: [T-0095]
---

## Context

The pre-commit hook puts the teacher's unstaged changes into a stash entry and takes them back at the end. When it does not recognise that entry after its push, because `refs/stash` is broken, cannot be read or is gone, git answers exactly as when there is no stash (measured: exit status 1 and an empty list, `review/measure-T-0095.md`, section 6). Today's hook then goes on: the commit may go through, the changes are not in the working tree, and nothing is said. T-0095 found it, did not cause it, and leaves it as it is.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, D28, HK9; the committee's seventeenth resolution, F4, F5 and F7 (`committee/session17/decision-17.md`). Rows: L35.

## Deliverable

When the hook finds no entry of its own after its push and the changes it was to take are not all where they were, the commit stops and the message says where to look. A push that took nothing lets the commit go on.

## Files

- `scripts/pre-commit.sh`, `tests/pre-commit-sh.test.ts`; `scripts/generate-redirects.ts` (`--plain-form`, K3); `README.md`, `README.en.md` (what to do after HK9).
- `traceability.md` and both spec files: D11's "Not covered", R10, X21, E16 and X-1 gain HK9.

## Acceptance criteria

- [x] AC-25: L35 as `traceability.md` states (closed here)

## Notes

- **The words of HK9 are settled** (F4) and are not taken to the committee again.
- **How to tell** (F5): one record before the push and one after it of the working tree's whole difference from the index (deletions, permissions, links' targets; built with `--full-index`, TQ29), the list of untracked files and the index's entries. No entry of the hook's, and the two differ or cannot be compared: the changes count as taken. A member measured `git diff --no-ext-diff --no-textconv --binary` with the untracked list; the part about the index was measured by nobody, so **measure it first**.
- Compare the index by content, as `git ls-files -s` gives it, never the bytes of the index file, which change when git refreshes its stat data (by reading).
- Write the first record completely before the hook notes that the push has started; otherwise a signal compares with half of it (by reading).
- `git commit -a`: when git has removed its `index.lock`, the two always differ and HK9 is printed although nothing was taken. That is a safe false alarm; a case says so.
- Before an id counts as the hook's own entry, check D28's four conditions, this run's mark among them (astra; widened by the twenty-third resolution). Before a copy is compared, check that the path is still a regular file, so that no link is followed and no FIFO waited for (neon).
- `refs/stash` naming an object that does not exist is this state too (the twenty-third resolution, TQ25; it replaces opus's reading that W9 would be printed): the id does not count as the hook's, and HK9 is printed.
- **T-0095's third prototype is not enough.** Its check, any change left plus the copies' bytes, misses what the push took as soon as one change stays: a deletion beside a file that git always calls changed (CRLF in the blob, `text eol=lf`), a deletion or a mode and a link beside an untracked nested repository, a deletion beside a file that another program adds after the push (opus, measured: exit status 0, no message).
- Cases to have besides those three: each ending of HK9, with only a deletion and with only a mode; an older dropped entry with the same subject, from which the message's advice tells this commit's apart; the push itself failing, or a signal during it, with `refs/stash` unreadable, whose exit status stays the earlier one; HK9 together with HK3; the temporary folder gone where there are no copies and no HK3.
- `git fsck --no-reflogs` lists every stash ever dropped, and the hook drops one at each commit; in another language git does not print the word `dangling` (measured).
- **Also handed to this ticket by the committee's nineteenth resolution** (`committee/session19/decision-19.md`), all there before it:
  - *K3, a path that is not UTF-8.* `--plain-form` prints U+FFFD for such input and ends with 0 (opus, measured), so the hook never falls back to `printf %q`, and with a `TMPDIR` like that HK3 and HK6 name a place that does not exist. The way to mend it (opus, inferred, not built): fail where the input cannot be decoded, and the fallback takes over by itself.
  - *Failures nobody sees while the stash is put back.* No case fails without: `|| return 1` after the `cp -p` that puts a file's own bytes back (opus, measured, 133 cases; by reading, the restore then counts as done, the entry is dropped, the commit goes through and the file stays as git converted it); `|| exit 1` after the loop over the index (10 cases); the line of `restore_mode` that does not follow a link (28 cases); `trap ''` at the start of `finish` (opus, measured). A failure to open `$WORK/deleted` or `$WORK/copied` may be hidden by the `return` that follows (astra, inferred). Add the checks and the cases with the change to that part.
  - *The instant before the drop.* `git stash drop` takes a name, not an id, so between the hook's last look and the drop another program's entry can go in place of the hook's (TB1). Look for a way that does not go by name; where there is none, the limit stays.
- **Also handed to this ticket by the committee's twentieth resolution** (`committee/session20/decision-20.md`, TQ21 and condition 11): a commit that stages only a new link above the challenges (`platform/<L>/challenge`, say) and no file of one must start the hook. Today it goes through (measured, `review/measure-T-0099.md`, section 4), because the hook's pathspecs end in `/` and do not match the link. By opus's inference starting the hook was enough; measured, it is not, because `--staged` never looks at the layout. So `--staged` looks in the index for a link at those few paths and prints PL-E07 (TQ26). N50's sentence about such a commit changes with it.
- Changes `scripts/pre-commit.sh`: not side by side with T-0095 or T-0097. Lands before the epic closes.

## Stage 8

Commands in a terminal with a real `git commit`, `refs/stash` broken and unreadable after the hook's push (through `GIT_EXEC_PATH`), and the message's advice followed until the changes are back. RP0 applies (`scripts/`, `tests/`).

## Test plan (stage 5)

[`docs/reviews/test-plan-T-0100.md`](../../docs/reviews/test-plan-T-0100.md), second version, settled by the committee's twenty-third resolution and the master's check of 2026-12-30. Measurements: `.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md`; questions TQ25 to TQ29, answered by `committee/session23/decision-23.md`: `review/T-0100-questions.md` in the same folder. The ticket's bounds are that resolution's; what is found later and lies outside goes to `candidate-tickets.md`.

## Coverage report (stage 5)

Statement coverage was not measured: the code is bash and two short branches of the generator. 46 mutations were tried on `eab6fc3`; each turns a case red (`.proj.specs/0012-links-names-and-consent/review/mutations-T-0100.md`, `mutate-T-0100.py`).

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| the hook finds no entry of its own (A1–A12) | `tests/pre-commit-sh.test.ts`, "(0012 L35, A)" | not measured; 17 mutations | L35; AC-25 | — |
| whose entry it is (B1–B3) | the same, "(0012 L35, D28, B)" | not measured; 8 mutations | L35; AC-25 | B4, the instant before the drop: TB1, git has no way to drop by id |
| failures nobody saw (C1–C6) | the same, "C1–C6" | not measured; 7 mutations | L35, D11 | C3 runs only where bash writes a here-string to a file (macOS's 3.2), so CI's Linux does not hold it. The five lists before the push and the validation are a candidate ticket (TQ28) |
| `--plain-form` (D1, D2) | `tests/unit/site/redirects.test.ts`; the hook's file, "D2" | not measured; 2 mutations | R10 | D2 runs on Linux only: macOS refuses such a name |
| a link above the challenges (E1–E5) | the hook's file, "(0012 N50, E)" | not measured; 12 mutations | N50 | a submodule there: a candidate ticket |

On CI's Linux (git 2.56.1, run of `c053be4`) every case of these groups ran but C3. On macOS every one ran but the two of D2.

## Records

- Code review: `.proj.specs/0012-links-names-and-consent/review/code-review-T-0100.md`
- Security review: `review/security-T-0100.md` (the candidates as they came: `security-T-0100-raw.md`)
- Stage 8: `review/stage-8-T-0100.md`, `stage-8-T-0100.sh`

## 給使用者（zh-TW）

**現在會遇到什麼**：commit 時，hook 會先把你還沒 stage 的變更收進 git 的 stash，最後再放回來。git 的 stash 紀錄（`refs/stash`）如果剛好壞掉或讀不到，hook 會以為沒有東西要放回：commit 照樣成立，那些變更從工作目錄消失，也沒有任何訊息。這種情況很少見，而且一直都有，不是這個 epic 造成的。

**做完之後**：hook 會停下來，說明變更可能在哪裡、怎麼找回來。

**排程**：在 T-0095 之後、epic 結案之前。

## Comments

**2026-12-29**：由委員會第十七次會議決定從 T-0095 移出另開（F7，3：1；sol 主張留在 T-0095），master 轉述。

### 2026-12-30 — 落地

- **合併**：[PR #150](https://github.com/BrowserLaboratory/wxl-platform/pull/150) 以 squash 合併到 `main`，commit `f951bbf75a363b62dc5ba1d8f7e4b162ad4a5d1c`，時間 2026-12-30T04:12:47Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `5cd8cd5`，它的 tree 與 `f951bbf` 的 tree 都是 `11624286a7183e2ffd4ba4f84dfa2ca631ef41e9`（`git rev-parse 5cd8cd5^{tree} f951bbf^{tree}`）。
- **CI**：`5cd8cd5` 的 10 項檢查全部通過（Quality Gates 是 run 52674437302）。`test` 是 9018 通過、11 略過、0 失敗。這張票的 115 個案例在 Linux（git 2.56.1）執行 114 個、略過 1 個（C3）；在 macOS（git 2.54.0、bash 3.2.57）執行 113 個、略過 2 個（D2）。Windows job 不跑 hook 的測試。
- **master 的獨立核對**（master session 轉述）：在 `5cd8cd5` 的乾淨副本跑整份 `tests/pre-commit-sh.test.ts`，分四組，550 個案例執行 548 個、全過、略過 2 個；`tests/unit/site` 1361 過；另外寫了 13 種和 `review/mutations-T-0100.md` 不同的 mutation，全部變紅。
- **覆蓋報告**：見上面「Coverage report」，沒有改變。第 8 階段是在 `eab6fc3` 做的，之後到合併為止只改了測試與文件。
- **規格**：第 13 版隨這個 PR 落地。
- **接下去的事**：T-0097 的 `scripts/pre-commit.sh` 不再被這張票占用；它一次把全部路徑交給 `--plain-form` 時，要留意一個不是 UTF-8 的路徑會讓整批失敗（`review/measure-T-0100.md` 第 4 節）。候選事項與發布說明要寫的事在 `candidate-tickets.md`。
- **回顧時要帶的事**（作者列的，結案時由 master 取捨）：
  - 第二十次決議採用的推論（只要觸發 hook，產生器就會以 PL-E07 停下）實測不成立。先量再寫計畫，在寫測試之前就改掉了做法。
  - 新增的觸發條件兩次造成無聲弄丟檔案：第一次由安全審查指出、作者實測後修好；第二次是同一處不看 mode，code review 已經指出，作者寫了「不會誤擋」就沒有改，由第二十五次會議實測抓到。新增控制流程時，不符合條件的那一邊也要有案例。
  - 作者把一項存活的 mutation 說成等價，委員會指出識別碼可能重複，補了案例後會變紅。
  - git 2.56 對空 patch 的結束碼是 128、2.54 是 1，以及 CI 的 Ubuntu 上 `mktemp` 拒絕不是 UTF-8 的路徑，都是 CI 的 Linux 才看到的。
- 票改為 `done`。
