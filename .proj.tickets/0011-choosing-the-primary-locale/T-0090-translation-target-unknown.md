---
id: T-0090
title: "create:translation refuses when it cannot tell whether a translation exists"
epic: 0011-choosing-the-primary-locale
status: done
blocked_by: [T-0086, T-0089]
---

## Context

T-0086 landed with one untrue message (its SEC-6; stage 8 runs D7 and D8). When `platform/<L>/challenge/`
can be listed and not entered and something already stands at `platform/<L>/challenge/<slug>`,
`create:translation` ends with status 3 and says that this run made the folder and to delete it. It did
not: that can be an existing translation. The command touches nothing; the harm is in following the text.

The user chose option A: refuse with status 1 (Comments).

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.10 (D17, reason 8, T15).

**Answered by the user (2026-12-27):** questions 1–5, all as recommended: 1a, 2a, 3a, 4a, 5a (Comments). The test plan is settled (Comments).

## Deliverable

When the command cannot tell whether something is at the target, it refuses with status 1, says so in a
text that is true whatever is there, and writes nothing. wxl-create's Step 8 stops giving the old reason.

## Files

- `scripts/create-translation.ts`; `tests/unit/scripts/create-translation-run.test.ts` (11 cases added, none edited).
- Question 5: `.claude/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.agents/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, one sentence each.
- `spec.en.md`, `spec.zh-TW.md`, `traceability.md`, `tickets.md` of this epic; `review/` records. K4 is not edited: it does not hold the sentence that changes.
- After the merge, in the landing record: a note in T-0086 (Limits, SEC-6) and in T-0089 (candidate tickets) that names this ticket.

**Shares files with:** T-0086 and T-0089, both landed.

## Acceptance criteria

- [x] AC-13: T15 behaves as `traceability.md` states (closed here; T1–T3, T12, T14 stay as T-0086 closed them)
- [x] AC-14: T9's existing cases pass unedited, and its new case, a folder that can be entered and not written into, behaves as stated
- [x] AC-15: K1 and K4 still hold after the sentence in Step 8 changes (question 5)
- [x] No page under `platform/` is edited (D23)

## Stage 8

Surface: a terminal, the real `pnpm create:translation` in a throwaway clone of the pushed head, on macOS as a
normal user. No browser surface: no page changes.

**Setup.** Clone, `git checkout` the head, `node_modules` by `cp -Rc`, `pnpm create:challenge --name dist --backend flask
--difficulty easy --title Dist` (exit status 0): it gives `dist` a number of its own, a declaration and a zh-TW brief. Then empty
`platform/en/challenge/`, because any other translation folder in it gives reason 4 first. A translation, a file or a
link at the target holds, or points to, bytes that are compared afterwards.

**A. The matrix.** `review/probe-T-0090.mjs --clone <clone>` runs the command for `staff-only` and `dist` in each of 57
cells and prints command, exit status, stdout and stderr of each. Pass: `57 cells, 0 not ok`, exit status 0. A cell is `ok`
only when status and whole text are those revision 4.10 expects and, except where a skeleton is created, nothing under
`platform/` and nothing a link points to changed. Before the change it finds 8 cells not ok (Coverage report).

**B. The order a teacher meets.** Each run is recorded on its own. B6 and B1–B5 run before A; then `git checkout -- platform/en`, because A refuses a
clone in which git could not give back what is in `platform/en`:

| Run | State before | `--name` | Expected |
|---|---|---|---|
| B1 | `challenge/` 0444, a translation at `dist` | `dist` | 1, text 2 |
| B2 | as B1, the mode put back to 0755 | `dist` | 1, already exists; the translation's bytes unchanged |
| B3 | the target gone, `challenge/` empty and 0444 | `staff-only` | 1, text 2 |
| B4 | as B3, the mode put back | `staff-only` | 0; `pnpm challenge:validate staff-only` exits 0 |
| B5 | after B4 | `staff-only` | 1, already exists |
| B6 | before A: the clone as it is, without `platform/en/challenge/`, `platform/en/` 0444 | `staff-only` | 1, reason 4 on one of its other folders |

RP0 (a)–(c) apply: `scripts/` and `tests/` change. The PR's `test` job is the only run on Linux; its skip count goes into the record.

## Test plan (stage 5)

Draft 3 (2026-12-27), against `8096c39`, from revision 4.10, after the challenger's twelve findings and the master's twelve (Comments). **Settled** by the master session under the user's standing authorization of 2026-12-26 (「授權不變：所有建議我都同意，權限授權到 epic 0011 完成，每一項核准仍要列給我看。」); the user has not read this table row by row.

### Conventions

- **CT** is `tests/unit/scripts/create-translation-run.test.ts`, seam 0011-S1; its helpers (`refuses`, `attempt`, `snapshot`, `argvFor`) are used as they are.
- **Text 2** is `Error: Could not check for an existing translation (<code>): platform/<L>/challenge/<slug>. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.` and LF, held once in CT as a literal function of locale, slug and code, copied from `traceability.md`.
- **Exact**: status, stdout (empty) and stderr are each compared whole. **NW**: `refuses` compares a snapshot of the root, and one of a folder outside it, before and after.
- **Permissions**: `refuses` takes both snapshots with the normal mode, changes it only for the run and puts it back in a `finally`, so neither the snapshot nor `afterEach`'s `rmSync` meets a closed folder. `chmod` changes no modification time.
- **Fixture**: CT's base tree has the folder `platform/en/challenge/other`, which makes the layout check stop first (reason 4). Every permission row therefore leaves `other`'s translation out. That also takes `platform/en/challenge/` away, and `refuses` looks at the folder before it changes the mode, so a row with nothing at the target puts the empty folder back with `'platform/en/challenge': null`.
- **Skips**: rows 1–5, 7 and 8 use `NO_MODES` (root, Windows). They run on a developer's macOS and on CI's `ubuntu-latest`, whose user is not root: T-0086's CI ran T14, which has the same guard. Row 6 uses no permission and runs everywhere, root included. In the PR's CI the root suite must report 8 skipped cases, as run 52111871033 on `main` (`603f10d`) did; more means that these rows were skipped.

### Table

| # | Seam | Test intent | Scope | Acceptance criterion (input → observed) | Boundary conditions | Red |
|---|---|---|---|---|---|---|
| 1 | 0011-S1 | **T15**: an existing translation is not called this run's | CT; `platform/en/challenge/` mode 0444, slug `dist`, a translation there | status 1, text 2 with `EACCES`, NW | the reported harm. Only `dist` gets a folder past the layout check | first: status 3 today |
| 2 | 0011-S1 | **T15**: a file at the target | CT; slug `sample`, both `P` | as row 1 | the locale in the text follows `--locale` | guard: MN1 |
| 3 | 0011-S1 | **T15**: nothing at the target (question 1) | CT; slug `sample`; the empty folder put back | as row 1: the text does not claim that something is there | the control: status 3 today | guard: MN6 |
| 4 | 0011-S1 | **T15**: a link, and a dangling link, at the target | CT; slug `dist`; the first with `link`, the dangling one made in `prepare`, with the empty folder put back; both skipped where `NO_LINKS` | as row 1; what the link points to is unchanged | under `sample` a link is PL-E07, which T1 (12) holds | guard: MN1 |
| 5 | 0011-S1 | **T15**: the folder further up is the closed one | CT; `platform/en/` mode 0444, no `challenge/` in it | as row 1 | the folder directly above the target does not exist, and that cannot be seen either | guard: MN7 |
| 6 | 0011-S1 | **T15**: an error that is not a missing permission | CT; `node:fs` mocked so that `lstat` of the target alone throws `EIO`, every other call passed to the real one; the script imported anew, as D15 (33) does with the locale list; no `platform/en/`. Its own `it`, because `refuses` calls the script imported at the top: both sinks given, a snapshot by hand before and after | status 1, stdout empty, text 2 with `EIO`; `platform/en/` still does not exist, NW | runs as root | first: cycle 1's code knows `EACCES` only. Then MN8, MN9, MN10 |
| 7 | 0011-S1 | **T15**, T2: its place in the order | CT; mode 0444, the empty folder put back, with (a) an empty primary brief; (b) no primary brief | (a) text 2, not reason 9; (b) reason 7 | the same place as reason 8's first text | guard: (a) MN11, (b) MN12 |
| 8 | 0011-S1 | **T9**: a folder that can be entered and not written into stays status 3 | CT; mode 0555, the empty folder put back; its own `it`, with the same order of snapshot and `chmod` | status 3, today's text whole with `EACCES`; NW | the border between "cannot tell" and "cannot write". Today no case makes this with a real permission | guard: MN15 |
| 9 | 0011-S1 | **Contract**: what T-0086 pinned stays | CT's 155 cases; the root suite | all pass; `git diff --numstat 8096c39 -- <CT>` shows 0 deleted lines | T9 (23) with `platform/en` and `platform/en/challenge` as files; T3 (18a), (18b) for the race; T4 (3) for missing parents | guard: MN4, MN5, MN14 |
| 10 | — | the script's comments say what it does | read `isTaken`'s comment and the header | no sentence says that an unclear target ends in status 3 | — | read: today's does |
| 11 | 0005-S3 | **K4**, question 5: Step 8 gives a reason that is true | the four skill files | the old reason is gone, the new one is there: the two commands below | — | first: the old one is there |
| 12 | 0005-S3 | **K1**, K4: nothing else in the skill moves | `review/checks-T-0089.py`; `python3 scripts/verify-project.py`; `git diff --numstat 8096c39 -- .claude/skills .agents/skills` | both exit 0; one line changed in each of four files | A9–A11: other steps, EN/ZH literals, the two trees | guard: MS1, MS2 |

12 rows; rows 1–8 are 11 cases.

Row 11's commands, before → after: `git grep -lE "cannot tell whether the folder was there before|無法判斷那個資料夾是不是本來就在" -- .claude/skills .agents/skills` prints four files → none;
`git grep -lE "another program may have put something in it|別的程式可能在裡面放了東西" -- .claude/skills .agents/skills` prints none → four files.

### Mutations

Applied with Python to a temporary copy, the change confirmed, the tests run. A script beside `mutations-T-0086.py` names the cases that must turn red.

| Id | Mutation of the finished code | Must turn red |
|---|---|---|
| MN1 | an `lstat` error means "nothing there", as today | 1–6, 7 (a) |
| MN2 | text 2 printed, the status left at 3 | 1–6, 7 (a) |
| MN3 | reason 8's first text for every refusal | 1–6, 7 (a) |
| MN4 | every `lstat` error refuses, `ENOTDIR` too | 9: T9 (23), both file cases |
| MN5 | `ENOENT` refuses too | 9: T4, and every other case that creates a skeleton |
| MN6 | after an error, the folder is listed and only a name seen there refuses | 3, 5, 6 |
| MN7 | when the folder above cannot be seen to exist, "nothing there" | 5, 6 |
| MN8 | only `EACCES` refuses (cycle 1's code) | 6 |
| MN9 | `EACCES` written into the text | 6 |
| MN10 | the target looked at after its parents are made | 6: `platform/en/challenge` is left |
| MN11 | the target looked at after the brief | 7 (a) |
| MN12 | the target looked at before reason 7 | 7 (b) |
| MN13 | the file system's own message printed | 1–6, 7 (a) |
| MN14 | `EEXIST` from the exclusive `mkdir` and write no longer reason 8 | 9: T3 (18a), (18b) |
| MN15 | a folder that cannot be written into refuses as well | 8 |
| MS1 | the sentence changed in one tree only | 12: A11 |
| MS2 | a word of Step 4 changed | 12: A9 |

17 mutations. **Changes of meaning in the skill that no command sees**, for the stage 6 reader: `delete` offered as the default; the warning kept but the question dropped; the warning turned into advice to delete. The standard: Step 8 still shows the message, still says why not to delete on its word alone, still keeps the folder on every reply but `delete`.

### Cycles

| Cycle | Rows | Code it ends with |
|---|---|---|
| 1 | 1–5 | the refusal for `EACCES`: `isTaken` lets it out, and its caller turns it into text 2 |
| 2 | 6 | every code but `ENOENT` and `ENOTDIR`, and the code in the text |
| 3 | 7, 8 | none expected |
| 4 | 9, 10 | the comments |
| 5 | 11, 12 | the skill sentence |

Inside a cycle each case is one test, then its code. A guard passes when it is written, so its named mutation is run right then and must turn it red.

### When the user answers otherwise

| Question | Other answer | What changes in this plan |
|---|---|---|
| 1: the condition | only where something is certain to be there | rows 3 and 5 expect status 3 and today's text; MN6 becomes the code. Row 6 expects status 0: the folder shows no such name and nothing stops the write |
| 1: the condition | refuse always, and say "already exists" where the folder's list shows the name (1c) | rows 1, 2 and 4 expect reason 8's first text; one more mutation, the list not read |
| 2: the text | reason 8's first text | the one literal; MN3 and MN9 go |
| 3: status 3's text | changed too | row 8, and T9 (23) in CT, where nothing was made: 5 existing cases are rewritten; row 9 no longer says "0 deleted lines" |
| 4: empty folders | handled | a new row and code; nothing here changes |
| 5: Step 8 | left as it is | rows 11 and 12 go |

### Existing tests

**None turns red.** T-0086 recorded D7 and D8 as "No case"; all 155 cases of CT pass unedited (Coverage report). Its assertions on status 3's text (`notWritten`, T9 (23) and (24)) stay as they are.

**Must stay green, unedited:** CT; `create-challenge-run.test.ts`; `redirects-generated.test.ts`; `tests/challenge-validate.test.ts`; `sentence-map.test.ts` (it reads the wxl-create files); then the whole root suite. `create-wxl/` neither ships nor imports the script; its suite runs in CI.

### Contracts this ticket overrides

| Contract | Was | Now |
|---|---|---|
| T-0086, D17 and reason 8 | refuses when something is there | also when it cannot tell |
| T-0086, Limits, "A target that cannot be looked at" | status 3, an untrue text, no case | T15 |
| `isTaken`'s comment | "Where that cannot be told, making the folder says why (status 3)" | the refusal |
| mode 0444 above an empty place (no row, no case) | status 3 with a text that is true, since nothing is there | status 1 |
| T-0089, Step 8 item 4 | the message is not certain, for want of permission | look before deleting, because another program may have put something there (question 5) |

### Limits

- **A race** can still make status 3's text untrue: something appears after the look, and `mkdir` then fails with a code other than `EEXIST`, so permissions have to change in the same instant. Another program can also put a file into the folder this run has just made; if the write then fails, "delete it" covers that file too. From reading the code; not produced. Question 3.
- **Empty folders above the target** (T-0086, N-1) can still stay after status 3 and after a race. The new refusal makes none. Question 4.
- **A translation folder under any slug but `dist`, or beside any other translation**, never reached the untrue message: the layout check cannot list it and stops with reason 4, whose text is true. Measured. The same holds for a closed `platform/<L>/` with any other folder in it, such as `guide/`.
- **Linux**: the errors of `lstat` and `mkdir` were measured in a container as a normal user and equal macOS's in all 25 combinations (`review/probe-calls-T-0090.py` holds both commands); the command itself was not run there before CI. **Windows** is not verified: the root suite does not run there.
- **A target that is there and refuses to be looked at itself**, by an access list on it: `lstat` fails while the folder above is open. Before, the exclusive `mkdir` found it and the text was "already exists"; now it is text 2, still status 1 and still true. Measured on macOS (`lstat` `EACCES`, `mkdir` `EEXIST`; `review/probe-calls-T-0090.py`); expected on Windows, not run. Hence "on it or on the folders above it". No case: access lists are not portable.
- **A passing fault of the disk or the network** (`EIO`, `ESTALE`): it used to count as "nothing there", and the run could still succeed; now it refuses and can be run again. That is what 1a says.
- **File systems that do not tell an entry's type** (`DT_UNKNOWN`): Node then looks at every entry while listing, which mode 0444 forbids, so the layout check would stop with reason 4 and rows 1, 2 and 4 would be red there. From Node's design, not produced; CI's `ubuntu-latest` is not affected (Comments, RP0 (c)).
- **`refuses` puts back `mode & 0o777`**: under a temporary folder with setgid, the restored mode would differ from the snapshot's. macOS's and the runner's have none; the helper is T-0086's and is not edited.
- **Step 8 after this change**: its "cannot tell" branch of exit status 3 is reached only in a race. In item 2, whether an agent sees a translation in a folder of mode 0444 depends on its tool (`ls` shows the name, `test -e` does not); at worst it offers the locale and the command answers with text 2.

## Coverage report (stage 5)

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| 0011-S1, `run`: the target cannot be looked at (rows 1–7) | 10 new cases; MN1–MN3, MN6–MN13 | not measured (OQ-009) | AC-13: T15 | an access list on the target, `DT_UNKNOWN`, Windows ("Limits") |
| 0011-S1, `run`: status 3's border (row 8) | 1 new case; MN15 | not measured | AC-14: T9 | the race |
| 0011-S1, what T-0086 pinned (row 9) | its 155 cases, no line deleted; MN4, MN5, MN14 | not measured | regression | — |
| the text of the four skill files (rows 11, 12) | the two `git grep` commands, `checks-T-0089.py`; MS1, MS2 | not measured (Markdown) | AC-15: K1, K4 | the meaning: read at stage 6 |

Red and green of each case: [`review/tdd-T-0090.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0090.md).
All 17 mutations on the finished code: `python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0090.py` prints `17 of 17 count`.
`node --experimental-strip-types .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs` prints `57 cells, 0 not ok`; with the code before the change it prints `57 cells, 8 not ok`: put `git show 63cecaf:scripts/create-translation.ts` in its place in a throwaway copy and run it there.

## 給使用者（zh-TW）

**問題**：放翻譯的資料夾如果「看得到清單、但打不開裡面的東西」（權限被改過），而那個位置本來就有東西，`pnpm create:translation` 會說「這是這次建立的，請刪掉」。這不是事實，照做可能刪掉既有的翻譯。

**這張票做什麼**：指令無法判斷那個位置有沒有東西時，直接拒絕（結束碼 1），什麼都不寫，並說明是「無法確認」、請檢查權限。訊息不會說那裡有東西，也不會叫人刪除。wxl-create 的 Step 8 有一句話引用了舊的原因，跟著改。

**做完之後**：權限恢復後再執行一次，指令會照常建立翻譯，或告訴你翻譯已經存在。其他情況的行為與文字都不變。

**遇到的機會很小**：要有人手動改過資料夾權限，而且那個語系底下沒有別題的翻譯資料夾。

## Comments

### 2026-12-27 — 緣由與使用者的決定

master session 轉述。master 列出三個選項：A「當成已有翻譯拒絕」（結束碼 1）、B「確定是這次建的才說可以刪」、C「不改」，並說明選 A 或 B 都要動 spec 與程式、需要另開一張小票。master 問：「那個不實訊息選 A 並另開小票，同時開 T-0087 與 T-0089 嗎？」使用者回答：「選 A 並開工」。之後 master 問：「要我開 T-0090、補跑 wxl-fork-init skill 的實際執行，並清掉 T-0088 的 session 與遠端分支嗎？」使用者回答：「同意建議」。本機研究筆記記為 R41。

T-0086 票檔裡 A 的原文是：「無法確認目標是否存在時，當成已存在，以理由 8（結束碼 1）拒絕」，代價寫著「訊息會說『已有翻譯』，而真正的原因是權限」。下面問題 1 的建議和它相同，問題 2 的建議則改掉它列出的那個代價。

### 2026-12-27 — 重現（`8096c39`，macOS，一般使用者）

在拋棄式副本裡執行，`platform/en/challenge/` 先清空：

| 權限、目標位置 | 指令 | 結束碼 | stderr |
|---|---|---|---|
| 0444，一個檔案 | `pnpm create:translation --name staff-only --locale en` | 3 | `Error: platform/en/challenge/staff-only/index.md could not be written (EACCES). If platform/en/challenge/staff-only/ exists now, this run made it: delete it, fix the cause and run the command again.` |
| 0444，既有翻譯 | `… --name dist --locale en` | 3 | 同上，路徑是 `dist`：**不實** |
| 0444，沒有東西（對照） | `… --name staff-only --locale en` | 3 | 同第一列；那裡沒有東西，所以沒有說錯 |
| 0555，沒有東西（對照） | 同上 | 3 | 同上 |
| 0444，既有翻譯資料夾，slug 不是 `dist` | 同上 | 1 | `Error: EACCES: permission denied, scandir '<root>/platform/en/challenge/staff-only'`（理由 4） |

五次執行之後，目標位置的內容都沒有變。第一次重現時沒有清空資料夾，五種情況全都停在理由 4：只要 `platform/en/challenge/` 裡還有別題的翻譯資料夾，版面檢查就會先停下。所以真正的觸發條件比 T-0086 記的更窄。

### 2026-12-27 — 各權限組合的實測

[`review/probe-T-0090.mjs`](../../.proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs) 做出每一種組合，加 `--calls` 會印出底下的系統呼叫（第 3 稿起只印系統呼叫，在另外的資料夾上量）。「不實」只出現在 0444：

| `platform/<L>/challenge/` | 沒有東西 | 資料夾 | 檔案 | 連結、懸空連結 |
|---|---|---|---|---|
| 不存在 | 0，建立 | 不可能 | 不可能 | 不可能 |
| 0755 可進入 | 0，建立 | 1，已存在 | 1，已存在 | 1，PL-E07；`dist`：已存在 |
| 0555 可進入、不可寫 | 3，屬實 | 1，已存在 | 1，已存在 | 同上 |
| 0444 可列出、不可進入 | 3，屬實 | 1，理由 4；`dist`：3，**不實** | 3，**不實** | PL-E07；`dist`：3，**不實** |
| 0111 可進入、不可列出 | 1，理由 4 | 同左 | 同左 | 同左 |
| 0000 都不行 | 1，理由 4 | 同左 | 同左 | 同左 |

沒有 `challenge/`、把權限放在 `platform/<L>/` 上時：0444 與 0555 是 3（屬實），0111 與 0000 是理由 4。

- 0444 時 `lstat` 丟 `EACCES`，`readdir` 看得到名字，`mkdir` 目標丟 `EACCES`。上層路徑穿過檔案時 `lstat` 丟 `ENOTDIR`。
- Linux（容器、uid 1000、`python3` 呼叫同樣的系統呼叫，指令在 `review/probe-calls-T-0090.py` 的檔頭）25 種組合的錯誤碼都與 macOS 相同。
- 在副本裡套上計畫中的程式再量一次：原本七格 0444（含沒有東西的對照）與 `platform/<L>/` 0444 那格都變成結束碼 1 與新訊息，其他格不變，沒有「不實」。這一次是手動套用的丟棄式修改，repository 裡沒有能重現它的檔案；階段 2 寫完程式後，用同一個量測腳本重跑才算數。

### 2026-12-27 — 為什麼不重跑第 3 階段

`docs/agents/workflow.md` 沒有一節專談修訂已落地的 spec。依據是這幾處：

- 第 3 階段的 Gate 是「zero P0 findings」，epic 0011 在第 2 輪已達到；`review.md`「Two rounds, then split」規定兩輪是上限，兩輪都用完了。
- `review.md` 說對抗式審查在「before any code exists」讀 spec；凍結的提示詞也寫著「nothing of this epic is implemented yet」，現在逐字重放就不是事實。
- 第 9 階段：「A problem found after landing opens a new ticket」，就是這張票。
- 「Standing authorization」：改動 spec 的決定要先列給使用者確認才能實作。這裡改了 D17，所以列成問題。
- 第 4.1～4.9 版都是這樣處理，沒有重跑。

代替的是修訂內容的自我檢查，和一位 `harness-challenger`：

| 檢查 | 結果 |
|---|---|
| 和理由的順序相衝嗎 | 不會：與理由 8 同一位置，在 7 之後、9 之前（第 7 列） |
| 和 T9「`platform/<L>/challenge` 是檔案 → 狀態 3」相衝嗎 | 會，除非排除 `ENOTDIR`；規則已寫明 |
| 上層不存在時還能建立嗎（T4） | 能：`ENOENT` 表示沒有東西 |
| 和 D18「1 是什麼都沒寫」相衝嗎 | 不會：檢查在建立任何資料夾之前 |
| 和 K4 相衝嗎 | 不會：結束碼 1 是轉述錯誤、換下一個語系 |
| 有驗收出口嗎 | T15 → AC-13 |

### 2026-12-27 — 要使用者決定的問題

**問題 1：什麼情況要拒絕？**

| 選項 | 代價 |
|---|---|
| **1a（建議）：無法判斷時就拒絕** | 目標其實不存在時，結束碼由 3 變成 1。那時本來就寫不進去，老師沒有損失 |
| 1c：一律拒絕，但從資料夾清單看得到名字時改說「翻譯已存在」 | 在回報的那個情況下訊息更明確；多一段程式與一種判斷，在不分大小寫的磁碟上可能比對不到，那時退回「無法確認」，仍然屬實 |
| 1b：確定有東西才拒絕（改用列出資料夾來看名字） | 沒有東西時維持結束碼 3。多一段程式；在不分大小寫的磁碟上，`Sample` 與 `sample` 會比對不到，又回到不實的訊息；`lstat` 因其他原因失敗時仍然可能說錯 |

**問題 2：用哪一則訊息？**

| 選項 | 代價 |
|---|---|
| **2a（建議）：另立一則**，`Could not check for an existing translation (<code>): <path>. Fix the cause, such as a missing permission on the folders above it, then run the command again.`（使用者回答之後，M-10 把提示改成 `on it or on the folders above it`） | 多一則標準字串 |
| 2b：沿用 `Translation already exists: <path>` | 字串不變；搭配 1a 時，目標不存在也說「已存在」，是另一句不實的話，而且沒有提到權限 |

**問題 3：結束碼 3 的訊息要不要改？** 改完之後，只有競態才會讓它說錯（見 Limits）。

| 選項 | 代價 |
|---|---|
| **3a（建議）：不改** | 極少見的競態下仍可能說錯；Step 8 的刪除確認還在 |
| 3b：只有這次真的建了資料夾，才說可以刪 | 等於再做選項 B：多一則標準字串，改寫 5 個既有案例 |

**問題 4：可能留下的上層空資料夾（T-0086 的 N-1）要不要在這張票處理？**

| 選項 | 代價 |
|---|---|
| **4a（建議）：不處理** | 寫入失敗後可能留下空的 `platform/<L>/challenge/`；git 不記錄空資料夾，下次執行會直接沿用 |
| 4b：失敗時刪掉這次建的空資料夾 | 指令多了刪除的動作；要分辨哪幾層是這次建的，也多了競態 |

**問題 5：wxl-create Step 8 第 4 點要不要改？** 現在的句子說訊息不一定準，理由是「沒有權限查看時，指令無法判斷那個資料夾是不是本來就在」。改完之後指令會直接拒絕，這個原因就不成立。

| 選項 | 代價 |
|---|---|
| **5a（建議）：只換這一句**，其他（先保留、列出內容、只有回覆 `delete` 才刪）都不動 | 四份檔各改一句 |
| 5b：不改 | skill 留著一句不成立的說明；行為仍然安全 |

5a 的文字：

- 英文：`The message says that this run made the folder and to delete it; tell the user not to delete it on that word alone, because another program may have put something in it while the command ran.`
- 中文：`訊息會說那是這次建的、要刪除；告訴使用者不要只憑這句話就刪除，因為指令執行的時候，別的程式可能在裡面放了東西。`

Step 8 的結束碼 1 那一點不用改：「拒絕了，沒有寫入翻譯，轉述錯誤，換下一個語系」對新的拒絕也成立。

### 2026-12-27 — 反方檢查（`harness-challenger`）與處置

原文在 [`review/test-plan-T-0090-challenge.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0090-challenge.md)，審的是第 1 稿（`46b91ed`）。12 項，都是 P2。

| 編號 | 判定 | 處置 |
|---|---|---|
| CH-1 訊息的補救方法只適合權限問題 | 成立 | 改成 `Fix the cause, such as a missing permission on the folders above it, …`（理由 8、文字 2、問題 2） |
| CH-2 Step 8 的新理由對不上結束碼 3 | 成立：別的程式先建好資料夾會得到結束碼 1。「在裡面放了東西」則走得到結束碼 3（放的不是 `index.md`，接著寫入失敗） | 問題 5 的句子只留走得到的那一半，第 11 列的指令跟著改 |
| CH-3 問題 1 選 1b 時，第 6 列不是狀態 3 | 成立 | 改成狀態 0 |
| CH-4 漏了混合選項 | 成立 | 問題 1 加上 1c；建議仍是 1a，因為新訊息在每一種情況都屬實，程式也最少 |
| CH-5 第 2～8 列不是先紅 | 部分成立 | 第 1 個循環只處理 `EACCES`，第 6 列就會先紅；其餘守門列在寫下時當場跑指名的 mutation，和 T-0086 相同 |
| CH-6 懸空連結；第 1、2、4 列走同一段程式 | 前半成立，後半屬實 | 寫明用 `prepare`，helper 不用改。重複的案例保留：它們固定的是「不論那裡是什麼，訊息都屬實」 |
| CH-7 第 6 列的 mock 容易寫錯 | 成立，是風險不是錯誤 | 寫明其他呼叫一律交給真的函式；MN8～MN10 證明它有作用 |
| CH-8 略過數 8 可能過時 | 不成立：`main` 最新一次（run 52111871033，`603f10d`）的根目錄套件是 7914 通過、8 略過 | 改引用這一次 |
| CH-9 沒有重跑第 3 階段，新文字的審查較淺 | 程序依據站得住；深度的疑慮屬實 | 不重跑。這次檢查問過新訊息是否屬實、照做會不會造成傷害；master 還會再找一輪反例。列給使用者知道 |
| CH-10 `tickets.md` 看不出這張票會動 K1、K4 | 成立 | 加一列 |
| CH-11 MN5 會轉紅的案例少寫 | 成立 | 補上 |
| CH-12 找不到能讓全部綠燈的錯誤實作；冷門錯誤碼沒有釘住 | 同意 | 不加案例：上層的連結會先被 PL-E07 擋下，過長的名稱先得到理由 6。規則對其他錯誤碼一律拒絕，第 6 列用 `EIO` 代表 |

另外兩點：量測腳本原本不認得新訊息，已補上；「套上計畫中的程式再量一次」沒有可重現的檔案，已在該段註明。`checks-T-0089.py` 在 `8096c39` 的結束碼是 0，所以第 12 列的基準成立。

第 2 稿的數量：12 列（第 1～8 列共 11 個案例）、17 個 mutation、5 個循環。

### 2026-12-27 — 使用者回答五個問題（master session 轉述）

master 把上面五個問題列成表，各附選項與建議。master 特別指出第 2 項偏離使用者先前選的 A 的原文（「當成已存在，以理由 8 拒絕」），理由是目標其實不存在時說「已有翻譯」，本身是另一句不實的話，需要使用者明確同意。

master 問：「T-0090 的五個問題都照建議（含第 2 項改用新訊息），並開 T-0091、清掉 T-0088 的 session 與分支嗎？」使用者回答：「都照建議」。

| 問題 | 定案 |
|---|---|
| 1. 什麼情況拒絕 | 1a：無法判斷就拒絕 |
| 2. 用哪則訊息 | 2a：另立 `Could not check for an existing translation (<code>): …`，使用者明確同意 |
| 3. 結束碼 3 剩下的訊息 | 3a：不改 |
| 4. 可能留下的上層空資料夾 | 4a：不處理 |
| 5. wxl-create 的 Step 8 | 5a：四份檔各換一句 |

- 沒有重跑第 3 階段的判斷，master 接受，並已列給使用者看。
- **test plan 還沒定案**：master 派的獨立審查者正在找反例，清單回來後再修訂。定案之前不寫測試，也不改產品程式與 skill 檔。
- T-0091 會同時進行，也會改 `traceability.md`（K5）與 `tickets.md`；後合併的那張票要併入 `main` 並處理衝突。

### 2026-12-27 — master 的反例（M-1～M-12）與第 3 稿

master 派的獨立審查者沒有攻破規則本身；12 項都是 P2。逐項對照檔案後：

| 編號 | 判定 | 處置 |
|---|---|---|
| M-1 第 8 階段沒寫準備步驟與 slug | 成立 | 重寫：用 `create:challenge` 做出 `dist`，每一次執行都寫明狀態與 slug |
| M-2 出口條件太弱，`--calls` 會改變要量的狀態 | 成立 | 重寫量測腳本：57 格各比對狀態碼、整段文字，以及 `platform/` 與連結目標有沒有變；`--calls` 改在另外的資料夾上量。對現在的程式會找出 8 格不符 |
| M-3 `tickets.md` 與票矛盾 | 成立 | 跨票表加 T9；AC-14、AC-15 補上 T-0090；票的 AC-14 改寫 |
| M-4 T15 含狀態 3 的句子 | 成立 | 移到 T9，T15 只留「見 T9」 |
| M-5 空資料夾沒有放回來 | 成立（`63cecaf` 的 `tests/unit/scripts/create-translation-run.test.ts:389`） | 第 3、4、7、8 列寫明 |
| M-6 `DT_UNKNOWN` | 未證實 | 寫進 Limits，CI 跑完再記結果 |
| M-7 setgid | 未證實 | 寫進 Limits；不改既有 helper，第 9 列要求既有案例零刪改 |
| M-8 問題 5 的說明與文字不一致 | 成立 | 說明改成「只換這一句」；新句子保留它指的是訊息的哪一句 |
| M-9 Step 8 剩下的分支 | 成立，不用改 | 寫進 Limits |
| M-10 提示可能指錯位置 | 成立，而且 macOS 就做得出來：目標本身的 ACL 拒絕讀屬性時，`lstat` 是 `EACCES`、`mkdir` 是 `EEXIST` | 文字改成 `… a missing permission on it or on the folders above it …`，同步標準字串；寫進 Limits |
| M-11 `synced_from_sha` | 相符：`git rev-parse HEAD:….en.md` 是 `36e75c31b4c5cee5a55a01828b94a909b0899df4` | 不用改 |
| M-12 第 6 列漏了 stdout 與快照 | 成立 | Scope 寫明 |

M-10 改的是標準字串，而且在使用者回答問題 2 之後。依使用者的常設授權核准；開 PR 時的回報會列給使用者看。

master 說明：這十二項處理完之後，第 3 稿即依使用者的常設授權定案，不再送一輪；使用者沒有親自逐列看過。數量不變：12 列（11 個案例）、17 個 mutation、5 個循環。

### 2026-12-27 — 第 6 階段

兩位獨立的審查者讀的是 `433105d`：Standards 24 項、Spec 15 項，沒有高嚴重度。處置與原文在 [`review/code-review-T-0090.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/code-review-T-0090.md)。產品程式與 skill 檔沒有改動；第 8 階段的計畫因 P-1 修正，並新增 B6。

### 2026-12-27 — 第 7 階段

讀的是 `8927348`，報告在 [`review/security-T-0090.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/security-T-0090.md)。13 個候選，獨立過濾之後沒有確認任何安全缺陷。SEC-1 是量測腳本的防護不足，已修並複審；產品程式、測試與 skill 檔沒有改動。

### 2026-12-27 — 第 8 階段與 RP0 (a)(b)

紀錄在 [`review/stage8-T-0090.md`](../../.proj.specs/0011-choosing-the-primary-locale/review/stage8-T-0090.md)，HEAD 是 `c0ced082c438454a2f4384eca0f35dcd907db0d7`。真正的 `pnpm create:translation`：57 種組合 0 不符，B1～B6 都符合預期。之後只改紀錄，產品程式、測試與 skill 檔不變。

- **RP0 (a)**：在 `create-wxl/` 執行 `npm pkg get repository`，印出 `{"type": "git", "url": "git+https://github.com/BrowserLaboratory/wxl-platform.git", "directory": "create-wxl"}`。
- **RP0 (b)**：在 `create-wxl/` 執行 `node scripts/check-publish.mjs`，結束碼 1，`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`。沒有執行過 `prepare-dist.mjs`。

### 2026-12-27 — RP0 (c)：PR 的 CI

PR：https://github.com/BrowserLaboratory/wxl-platform/pull/128 ，先開 draft。

- run 52120127266，`73524a03d33030aea0dd655748c834a0aa783162`，第 1 次執行：9 個 GitHub Actions 的 job 與 Cloudflare Pages 共 10 項全部通過。
- **Linux 上真的有執行**：`test` job（161162823332，`ubuntu-latest`）印出 `create-translation-run.test.ts (166 tests)`，全套 7925 通過、8 略過。`main` 的 run 52111871033 是 7914 通過、8 略過，差的 11 個就是這張票的案例，略過數沒有增加。所以 M-6（`DT_UNKNOWN`）在這個 runner 上沒有發生。
- 開 PR 前在本機（macOS，`c0ced08`，CI 的環境變數）跑過：根目錄全套 7933 通過、0 略過；`pnpm --dir create-wxl test` 1457 通過、2 略過；`python3 scripts/verify-project.py` 結束碼 0。
- 開 PR 時 `origin/main` 是 `603f10d`，已在分支裡。這之後的 commit 只改這份紀錄，它的 CI 結果看 PR。

### 2026-12-27 — 落地

- **合併**：[PR #128](https://github.com/BrowserLaboratory/wxl-platform/pull/128) 以 squash 合併到 `main`，commit `7c4d4ac57d082421a126577bb80209b59a76826a`，時間 2026-12-27T14:20:05Z。master session 轉述：由 master 依使用者的常設授權（2026-12-26 重申涵蓋整個 epic 0011）合併，並列給使用者看。下面的 SHA、tree 與 CI 由本 session 用 git 與 `gh` 核對過。
- **tree 比對**：核准的 head 是 `42a002e6d300716f77a47a2c5a18f7c0fd1ead57`，它與 `7c4d4ac` 的 tree 都是 `a9e904db5d7974c545b7be4249e039a726cd4039`（`git rev-parse <commit>^{tree}`）。`7c4d4ac` 的 parent 是 `603f10de9841f7e6f7afad43b27b081a64759ec5`，分支沒有落後。
- **合併時的 CI**：`42a002e` 的 10 項檢查全部通過（Quality Gates 是 run 52121011516，第一次就過）。`main` 在 `7c4d4ac` 的 push CI 是 run 52121826851，第一次就成功：8 個 job 通過，`prose-audit` 略過。
- **master 的獨立核對**（master session 轉述，不是這個 session 看到的）：
  - 讀過 `scripts/create-translation.ts` 的全部改動，以及 wxl-create 英文 skill 的那一句。
  - 在自己的副本（head `73524a0`）跑 `tests/unit/scripts/create-translation-run.test.ts`，166 個通過。
  - 三個自寫的 mutation 都讓測試轉紅：任何 `lstat` 錯誤都當成沒有東西（7 個）、`ENOTDIR` 也拒絕（2 個）、新訊息換回「Translation already exists」（7 個）。
  - 確認四份 skill 檔在兩棵樹各自逐位元組相同，繁中 spec 的 `synced_from_sha` 與英文版相符。
  - 確認 `73524a0..42a002e` 只改這份票檔；`8927348`（第 7 階段）與 `c0ced08`（第 8 階段）之後 `scripts`、`tests`、兩棵 skill 樹與 `create-wxl` 都沒有變（這兩項本 session 也用 git 核對過）。
  - 沒有重跑兩套完整測試，沒有逐格讀第 8 階段的 57 格，沒有驗證 Windows。
- **master 依常設授權定案的三項**（master session 轉述，會列給使用者看，不是使用者逐項回答）：
  1. 新訊息的提示加上「on it or」（M-10），在使用者回答問題 2 之後。
  2. 第 3 階段不重跑。
  3. test plan 在 12 項反例處理完後定案，沒有再送一輪。
- **已知但沒修**：
  1. 競態下結束碼 3 的訊息仍可能說錯，寫入失敗後可能留下上層的空資料夾（使用者選 3a、4a）。
  2. `create-translation.ts` 的 `try` 也包住了印訊息的那一步；輸出函式同步丟錯才有差別，命令列走不到（P-9、N-1）。
  3. 審查用腳本的 INFO 項目：量測腳本被中斷時可能在暫存區留下打不開的資料夾（SEC-2）；路徑大小寫不同時紀錄不會遮掉本機路徑（SEC-7）；mutation 腳本共用 vitest 的 cache（SEC-8）。量測腳本防護的最後兩行檢查沒有再審。
- **候選票**（沒有開）：
  - T-0086 已列的 **slug 叫 `dist` 的題目**要多記一件事：`.gitignore` 的 `dist/` 讓 git 忽略這種題目與它的翻譯（`git check-ignore -v platform/challenge/dist/challenge.yaml`），所以它們不但沒有頁面，也不會進版本控制。
- **沒有驗證**：Windows；上面的競態；不回報檔案類型的檔案系統（`DT_UNKNOWN`，CI 的 `ubuntu-latest` 沒有這個問題）；agent 照 Step 8 新句子執行的實際情況，只有閱讀與文字檢查。
- 票改為 `done`。AC-13、AC-14 在本票收尾；AC-15 的 K1、K4 仍成立。T-0086 與 T-0089 的票檔在同一個 commit 各加一則指向這張票的註記。
