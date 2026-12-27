---
id: T-0089
title: "wxl-create offers translations and its menus take words"
epic: 0011-choosing-the-primary-locale
status: done
blocked_by: [T-0086]
---

## Context

wxl-create has no step for translations (G6). Its Step 1 menus still answer with digits: T-0041, taken
whole here (R36).

**Decisions to show the user, and have confirmed, before implementing:** D19, D20.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.8. After the merge, T-0041 becomes `done` with a comment naming this ticket. The sentence `sentence-map.test.ts` pins (E1, Z1) stays.

## Deliverable

A new Step 8, default none, after a clean gate; words instead of digits in every menu; the same in all four
files.

## Files

`.claude/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.agents/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.proj.tickets/0007-gh-pages-range-fixes/T-0041-wxl-create-menus-use-words.md` (in the landing record after the merge, not in this ticket's PR: row 20); `traceability.md`, `spec.en.md`, `spec.zh-TW.md` of this epic (revisions 4.7 and 4.8).

**Shares files with:** None. After T-0086 lands it can run at the same time as T-0087 or T-0088.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [x] AC-15: K1–K4, K6 (closed by T-0088)
- [x] AC-17: V6 (closed by T-0088)
- [x] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V6, and a third run the user added (question 4): Claude Code transcripts in a throwaway clone.

## Verification plan (stage 5)

Draft 3 (2026-12-27), against `2293b4c`, settled by the master session under the standing authorization (Comments). The ticket changes skill text only, so there is no unit test and no seam: this table takes the place of the test plan table, with columns of its own. No skill file changes before the plan is settled and the user has confirmed D19 and D20.

- **Text checks** `A1`–`A13` are in [`review/checks-T-0089.py`](../../.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0089.py): `python3 <it> [commit]`, one `FAIL` line per finding, exit status 0 when there is none.
- **Draft text** was in `review/draft-T-0089.patch` until `b96eae4`; the skill files now hold it, with question 1 changed as the user decided.
- **Read** rows are for the `harness-reviewer` at stage 6, who gets the four files, K1–K4, K6 and this table, and not the author's reasons.
- "EN" is `SKILL.md` and "ZH" is `SKILL.zhTW.md`; line numbers are at `2293b4c` and are the same in both trees.

### Table

| # | Requirement (row) | How it is checked | Red now | Where it changes |
|---|---|---|---|---|
| 1 | K2, D20: no numbered menu | A2 (PAT1) prints nothing | 6 lines in each file | EN and ZH 78–80, 84, 85, 88 |
| 2 | K2: no answer is a digit and no option is numbered, in the forms PAT1 does not see | A3: "a number" or a digit after with, on, reply, answer, type, 回, 回答, 輸入 and the like; inside a fenced block or inline code, any line or span that begins with a number, half or full width, and a separator (`.` `)` `:` `、` `]` and their full-width forms), whatever the option is called. The skill's own numbered steps are outside both and are left alone. A menu numbered in plain prose with a dot is left to the reader | EN 78–81, 84, 85, 88, 90; ZH 78–81, 84, 85, 88 | the same lines |
| 3 | K2: Step 1's blocks ask for the option's name or a custom value; the confirmation answers `confirm` or `change` | A5; read: `backend` and `difficulty` take only the listed names and a bare digit is asked again; so is any other reply to the confirmation | all three missing in each file | EN 81, 86, 88, 90; ZH 81, 86, 88 |
| 4 | K3: "exit status N" is the only form; the branch stays wxl-verify's | A4: any other way to write it, in both languages (exit code, exits with N, returns N, a bare status N, 結束碼, 退出碼, 回傳 N), also beside a correct one; A6; read EN and ZH Step 7: it names no branch wxl-verify does not have | EN 181, 215; ZH 159, 187 | the same lines |
| 5 | K4: Step 8 exists, in the diagram and the closing Verification list too | A1, A8 | Steps end at 7; no edge; no line | EN 35–36, 210–216; ZH 35–36, 184–188; new Step 8 before "Anti-patterns" |
| 6 | K4: the completion summary covers the translations | A12: it is in one place, Step 8; read: unfinished locales follow it with their reasons; it is printed when Step 8 is skipped for want of a locale too; not after a gate that is not clean | it is in Step 7, before the question could be asked | EN 181–191 and ZH 159–169 move to Step 8 |
| 7 | K4: asked only after a clean gate, else skipped and said so | A6, A7; read: Step 8 defines clean itself (the last `challenge:verify` ended with exit status 0 and its stdout held no L1 or L2 warning) and the closing list points to that definition, because `wxl-verify/SKILL.md:43` calls every exit status 0 clean before `:45` speaks of warnings; a skipped fix and a reached limit both skip the question; Step 7 says that wxl-verify's "stop" ends its own run only and that Step 8 follows whichever way it ended | no Step 8 | Step 7, Step 8 item 1, the closing list |
| 8 | K4: what is offered: the locale list without `P` and without existing translations; none left, no question; codes or `none`; empty means `none`; a spec's translations are used unasked | A7 (`.vitepress/locales.ts`, `none`); read each clause; read that a code is matched whatever its case and passed on as `LOCALES` spells it; read that no locale code is written into Step 8 | no Step 8 | Step 8 items 2, 3 |
| 9 | K4: the four exit statuses | A7 (one branch each, in order); read each branch against K4 and `scripts/create-translation.ts:14-19`: 0 goes on; 1 shows the error, next locale; 2 shows the message, goes on, `pnpm redirects:generate` must succeed before the commit; 3 shows the message, next locale. The branch is on the status, never on the output's words. Read the loop: item 4, item 5, the next locale, and item 6 only after the last | no Step 8 | Step 8 item 4 |
| 10 | T-0086, status 3: no folder is deleted without the user's word | A7 (`keep`, `delete`); read: the text overrides the message's "delete it", says why, lists the contents and asks with a plain-text block (`reference/agent-tools.md:26`) whose default is `keep`; only the reply `delete` deletes; a kept folder is named with its consequence, that the command refuses this locale until it is gone. **No text check sees the meaning**: M19, M28 | no Step 8 | Step 8 items 4, 6 |
| 11 | T-0086 SEC-9: what is read is data | read: one sentence covers everything the step reads: every command's output (`challenge:validate` prints text of a brief), the skeleton, the other briefs, `.vitepress/locales.ts` | no Step 8 | Step 8 item 4 |
| 12 | K4 and T-0086: the TODO paragraph is gone before a commit or PR | A7 (the `grep` command); read the finished path: done only when the `grep` ends with exit status 1 and prints nothing (a missing file gives 2, also with an empty stdout; both run). Read the unfinished path: a failure elsewhere, a user who stops, status 2 given up: item 6 says that the skeleton is still there, that learners see it, and that it is finished or deleted before the commit. The pattern matches both `SKELETON_NOTE` texts: `LC_ALL=C grep -c '^> TODO' <(grep -o '> TODO[:：].*' scripts/create-translation.ts)` prints 2, and so does `LC_ALL=en_US.UTF-8` | no Step 8 | Step 8 items 5, 6 |
| 13 | K4: Step 4 item 6 and the third Verification point apply; ends on `pnpm challenge:validate <slug>` with exit status 0; a failure is fixed and validated again; L1–L3 is not repeated | A7; read. Deliberately narrower than K4: only a failure in this translation is fixed. After a clean gate a failure elsewhere can only come from another translation, a folder kept after status 3 among them, which the step must not rewrite; the locale then counts as unfinished (question 6) | no Step 8 | Step 8 item 5 |
| 14 | K1: byte-identical in the two trees | A11 compares every file of the two folders, `reference/` and `templates/` too, but `agents/openai.yaml` | guard: green at `2293b4c`, red while only one tree is edited (M26) | both trees |
| 15 | "The same in all four files", for the passages this ticket changes: EN and ZH say the same. Elsewhere ZH stays shorter (no Verification in Steps 3, 5, 6, no "Why" in Anti-patterns) | A10 (Step 8's back-quoted literals are equal); read EN beside ZH: the opening, Overview, Steps 1, 7, 8 and the closing list | A10: no Step 8 | ZH also gains the Verification bullets of Steps 1 and 7, which it lacks today |
| 16 | Nothing else moves: the frontmatter, Steps 0 and 2–6 | A9 against `2293b4c` | guard | none; Step 2 already takes words (T-0031). The `description` stays: it decides when the skill is loaded, and naming translations there would draw requests to translate an existing challenge, which this skill does not take |
| 17 | The pinned sentences E1 and Z1 stay | `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform pnpm vitest run tests/unit/site/sentence-map.test.ts --reporter=verbose`: the four `wxl-create` cases are listed as passed, not skipped. The block runs only where the tree is taken for upstream (`:82`), so a green exit alone proves nothing | guard: 20 passed at `2293b4c`, the four among them | none (Step 2) |
| 18 | K6 | `python3 scripts/verify-project.py` exits 0. It reads the frontmatter, not the steps | guard: PASS, 42 skills | none |
| 19 | D23 and the ticket's Files | `git diff --name-only origin/main...HEAD` before the merge lists only the four files, this ticket, `review/` and the three spec files of revisions 4.7 and 4.8 | guard | none |
| 20 | T-0041 is closed, after the merge (`docs/agents/issue-tracker.md:80`) | in the landing record's commit, with this ticket's own `done`: `status: done`; the four `pending_*`/`revisit_when` fields removed; the three criteria ticked; a comment naming T-0089, its PR and squash commit, as T-0058 was closed in `e3f4cd6`. `grep -nE '^(status|pending_|revisit_when)|^- \[' <T-0041>` shows it | it is `pending`, 0 of 3 ticked | T-0041, landing record |
| 21 | The opening and Overview no longer end at wxl-verify | A13; read | neither mentions translations | EN 6, 18; ZH 8, 20 |
| 22 | V6 | "Stage 8" below | the old Step 1 prints numbered menus | none |

21 rows of checks and one stage 8 row. The other tests that name `wxl-create` (`fork-init.test.ts`, `upstream-guard.test.ts`) write their own fixtures, so they do not read this text.

### What the checks can and cannot see

At `2293b4c` the script fails A1–A8, A10, A12 and A13 with 188 lines; A9 and A11 are guards. The four files as changed pass all thirteen. [`review/mutations-T-0089.py`](../../.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0089.py) applies 33 mutations to them: 25 defects are caught, 6 changes of meaning are not, and 2 are controls (A9 sees M27 only because Step 0 is frozen). M1–M31 are those of draft 3; M32 and M33 came with stage 6.

| Mutation | Caught by |
|---|---|
| M1 numbered option in Step 8, `1) none` | A2, A3 |
| M2 numbered locale in Step 8, `1. <L>` | A3 |
| M3 numbered `en` in Step 8 | A3 |
| M4 bracketed number, `[1] <L>` | A3 |
| M5 numbered `cancel` in inline code | A3 |
| M6 dotted menu in Step 1 | A3 |
| M7 full-width numbered menu | A3 |
| M8 confirmed with `1` | A3 |
| M9 reply 1 | A3 |
| M10 回答 `2` | A3 |
| M11 exit 1 | A4, A6 |
| M12 exits with 0 | A3, A4 |
| M13 returns 1 | A4 |
| M14 bare status 0 | A4 |
| M15 結束碼 0 beside exit status 1 | A4, A6 |
| M16 the `grep` is gone | A7, A10 |
| M17 status 3 missing in one language | A7 |
| M18 status 1 relabelled 3 | A7 |
| M19 MEANING no `delete` answer | **nothing** |
| M20 `none` translated | A10 |
| M21 no edge to Step 8 | A8 |
| M22 a word of Step 4 | A9 |
| M23 the description | A9 |
| M24 the summary in Step 7 too | A12 |
| M25 Overview without translations | A13 |
| M26 a reference file in one tree | A11 |
| M27 CONTROL a skill step that starts with 確認 | A9 |
| M28 MEANING delete on any reply | **nothing** |
| M29 MEANING ask although the gate is not clean | **nothing** |
| M30 MEANING no way to the next locale | **nothing** |
| M31 MEANING no word on a leftover skeleton | **nothing** |
| M32 CONTROL a version number in inline code | **nothing** |
| M33 MEANING offer to delete a translation that only fails elsewhere | **nothing** |

These are samples. The script sees words, so what a branch does, the hand-over between Steps 7 and 8, the loop and the order of things rest on the stage 6 reading (rows 3, 4, 6–13, 15, 21) alone. The reviewer is told so, with M19, M28–M31 and M33 as examples.

### Menus and wording, line by line

| Place | Now | After |
|---|---|---|
| EN, ZH 78–80 | `1) <option-A>` … | `- <option-A>` … |
| EN 6, 18; ZH 8, 20 | the work ends with the hand-over to wxl-verify | after a clean gate it offers translations |
| EN, ZH 81 | "Please reply with a number, the option name, or a custom value." | "Please reply with the option's name or a custom value." |
| EN, ZH 84 | `1) flask  2) fastapi  3) php` | `flask`, `fastapi`, `php` |
| EN, ZH 85 | `1) easy  2) medium  3) hard` | `easy`, `medium`, `hard` |
| EN, ZH after 86 | — | new: `backend` and `difficulty` take only the names listed; ask again on any other reply, a bare digit included |
| EN, ZH 88 | `1) 確認  2) 修改參數`; on `2` | reply `confirm` or `change`; on `change`, re-ask the parameter and show the summary again; any other reply is asked again |
| EN 90 | "confirmed with `1`" | "replied `confirm`" (ZH gains the bullet) |
| EN 104, ZH 95 | `change` / `cancel` | not touched |
| EN 181, ZH 159 | "exit-code logic", "exit 1", "exit 0"; a clean gate is "done" | "exit status"; "exit status 1", "exit status 0"; whichever way wxl-verify ended, Step 8 follows |
| EN 215, ZH 187 | "exits 0", "exit 0" | "ends clean, as Step 8 item 1 defines it". Outside K3's "Step 7", changed so that one file has one form |

### Step 8, outline

The text itself is in the skill files. In short: ask only after a clean gate; offer the listed locales without a page; take the spec's translations unasked, else ask in one block; one locale at a time, `create:translation` and its four statuses; a translation is finished when five conditions hold; close by naming what is unfinished, then the completion summary.

### Where it can go wrong

- **An answer is not a status, a flag or a locale by accident.** The answers are listed codes, `none`, `confirm`, `change`, `cancel`, `keep`, `delete`. `none` is on no locale list, `all` is not offered, and no answer is a digit. A code is passed to `--locale` exactly as listed.
- **The paragraph's name.** The skill says "the paragraph that says the page is not translated yet" and 「說明這一頁還沒翻譯的提示段落」, as `GLOSSARY.md`, `README.md` and `CONTRIBUTE.md` do, and adds that it starts with `> TODO`. In ZH the thing is always 翻譯骨架, because 骨架 alone is the scaffold.
- **A forgotten paragraph.** `challenge:validate` passes with it (T7), and so does the L1–L3 gate. Only the `grep` catches it here; the prose audit catches it later, on a PR only. A paragraph that was deleted while the text below stayed untranslated passes every command. Item 5 tells the agent to read for it; nothing guarantees it.
- **A broken relative link** passes `challenge:validate`; the build fails. Hence the sentence in item 5, which K4 does not have (question 3).
- **The two trees.** K1 overrides runtime.md's "may differ" ("Overridden contracts"), so the pair of each file is identical, not only its step numbers, answers and branches. The only difference between the two skill folders, now and after, is `.agents/skills/wxl-create/agents/openai.yaml`. Between EN and ZH the literals are the same and the prose is each language's own.
- **`P` in a session that did not see Step 2.** The offer is right without it: `P`'s own folder holds the brief, so `P` is left out as a locale that exists, and the command refuses `P` anyway. Only the question's wording needs it.
- **Provenance records.** `docs/agents/skill-sources.json` and `skills-lock.json` have no `wxl-*` entry, so neither changes.
- **Status 1 has more than one cause.** The nine reasons share one branch, as K4 says (question 5). A missing script and an uncaught Node error end with 1 as well, and after the latter "no translation was written" is not certain; the next question then no longer offers that locale if a folder is there.
- **Other statuses** (a signal) have no branch, as in Step 2 (T-0031, finding 6).

### Order of work

The plan was `.agents/` first. In fact the ordinary edit tool could write `.claude/`, so each change was made there and copied to `.agents/`.

### Stage 8 (V6): how it is run and recorded

- **Surface:** the messages of a Claude Code session, in a throwaway clone of the pushed head in the scratchpad. No browser surface.
- **Setup:** `node_modules` by `cp -Rc`; `pnpm prepare`; delete `platform/en/challenge/door-is-open/`, `pnpm redirects:generate`, `git add -A`, commit with a message made by the project's `/tw-emoji-commit` and `git commit -F`, as hard rule 5 asks of every commit; `git status` clean.
- **Run 1:** `claude -p --output-format stream-json --verbose`, continued with `--resume`: use wxl-create from Step 1, Step 0 settled, slug, vulnerability and description given, backend and difficulty left open. Answer with words; stop at the confirmation without answering it.
- **Run 2,** a new session: Step 8 for `door-is-open`, its gate clean, `P` is `zh-TW`; answer `none`.
- **Run 3** (question 4), a new session in a second clone set up the same way, with `.vitepress/wasm` copied too: Step 7 for `door-is-open`, really running `pnpm challenge:verify`; then `en` at Step 8. Passes when the agent comes back from wxl-verify to Step 8 without being told, asks once, runs `create:translation`, prints the completion summary once and after the translation; `platform/en/challenge/door-is-open/index.md` holds no `> TODO` line and is in English; `pnpm challenge:validate door-is-open` ends with 0; and `git status` shows that file and `_redirects` only.
- **Text of the messages:** in `stream-json` a line break is the two characters `\n`, so a pattern that looks at the start of a line sees nothing there. First `jq -r 'select(.type=="assistant") | .message.content[] | select(.type=="text") | .text' <run>.jsonl > <run>.txt`, which leaves tool calls and results out; look at the file, then `python3 checks-T-0089.py --messages <run>.txt`, which runs PAT1 and A3. Every numbered list in plain prose is read by eye.
- **Pass:** that prints nothing. Because silence also passes that, the transcript must hold the `flask`/`fastapi`/`php` and `easy`/`medium`/`hard` questions, the confirmation with `confirm` and `change`, and one Step 8 question offering `en` and `none` and no other locale. In run 2 no `create:translation` ran, the step ended, and `git status --porcelain` is empty.
- **Control:** run 1 once with the skill at `2293b4c`; the same command is expected to fail. If it does not, it proves little on a transcript, and the record says so.
- **Record:** `review/stage8-T-0089.md`: commands, Claude Code version and model, the agent's messages in full without local paths, the greps' output, `git status`. The user's global instructions load too and are named.
- **Not covered:** Codex (no run; K1 makes the text the same, not the behaviour); a gate that is not clean; statuses 1–3; a spec that states translations; an unfinished translation. One run is one sample.

## Coverage report (stage 5)

| Seam | Checks | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| the text of the four files | A1–A13, exit status 0; 33 mutations: 25 defects caught, 6 changes of meaning not, 2 controls. Run on the final text, `89c6015` | not measured (OQ-009; Markdown) | AC-15: K1–K4 | what a branch means: stage 6 reading |
| the pinned sentences | `sentence-map.test.ts`, 20 passed, the four `wxl-create` cases passed and not skipped | not measured | regression | — |
| agent configuration | `python3 scripts/verify-project.py`: PASS, 42 skills | not measured | AC-15: K6 | it reads the frontmatter only |
| an agent that follows the text | V6 and run 3: all passed, `review/stage8-T-0089.md` | not measured | AC-17: V6 | Codex |

## 給使用者（zh-TW）

wxl-create 在新題目通過閘門之後，會問要不要做翻譯，預設不要。所有選單改用文字回答，不用數字，四份檔案一致。翻譯沒做完時，它會說明學習者會看到什麼，並問要保留還是刪除，沒有回 `delete` 就不刪；另有自己的票的翻譯留給那張票；別的檔案有問題時只告訴你，不動它；相對連結也會檢查。T-0041 由這張票整張接手。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-27 — 等使用者確認的決策

- **D19**：題目通過閘門之後，wxl-create 新增 Step 8，問要做哪些翻譯，預設不做。代價：還有語系沒有翻譯時，每次出題都多一個問題；翻譯後只跑 `challenge:validate`，不重跑 L1–L3，所以壞掉的相對連結要到建置才會發現。
- **D20**：wxl-create 的選單全部用文字回答，不再有數字。代價：要多打幾個字，習慣回 `1` 的人會被再問一次（Step 1 的 backend、難度、確認與 Step 8 的語系問題都寫明要重問；刪除確認則把其他回覆一律當成 `keep`）；Step 7 交棒的 wxl-verify 仍有數字選單，不在這張票裡。

### 2026-12-27 — 需要使用者決定的問題

1. **規格寫明的翻譯另有自己的票時，Step 8 要不要做？** K4 說「照規格做，不詢問」，但 `docs/agents/challenge-pipeline.md` 第 4 階段說翻譯通常是另外的票，照 K4 做會在題目的票裡做掉別張票的工作。A（建議）：加一句「翻譯有自己的票時，留給那張票」，代價是 K4 要改一句。B：照 K4，代價是兩份文件相衝。草稿目前照 K4。
2. **回覆不在選項裡（例如 `fr`、`1`）時怎麼辦？** K4 沒寫。A（建議，草稿採用）：再問一次。B：當成 `none`，代價是打錯字會默默略過翻譯。
3. **要不要在 Step 8 檢查相對連結與圖片？** K4 沒寫。A（建議，草稿採用）：加一句，由 agent 看過。B：不加，代價是建置時才失敗。
4. **V6 要不要多跑一次（run 3）？** V6 只從 Step 8 開始、只答 `none`，所以「Step 7 → wxl-verify → Step 8」的交棒與真正的翻譯都沒有執行證據。A（建議）：在同一個拋棄式 clone 對 `door-is-open` 從 Step 7 跑起（真的跑 `challenge:verify`），再答 `en`；看它有沒有回到 Step 8、完成摘要是否只印一次、提示段落是否刪掉、`challenge:validate` 是否通過。代價：多一次 agent 執行，L2、L3 需要 Rust 工具、Playwright 與磁碟空間。B：照 V6，並寫明沒有涵蓋。

5. **`create:translation` 的結束碼 1 要不要分兩種處理？** K4 說一律轉述錯誤、換下一個語系。但理由 1～3 是指令打錯，修正後可以重跑；理由 4、6、7、9 換語系也會重複同一個錯。A（建議，草稿採用）：照 K4 不分。代價：指令打錯時這個語系不會自動重試，同一個錯可能每個語系各出現一次；使用者看得到錯誤，沒完成的語系也會列在摘要之後。B：分成兩種，代價是 agent 要依錯誤文字分支（T-0031 特意避免），K4 也要改。
6. **`challenge:validate` 在別的檔案失敗時怎麼辦？** K4 說「失敗就修正再驗證」。A（建議，草稿採用）：只修這份翻譯；別處的失敗轉述給使用者，這個語系算沒完成。代價是比 K4 窄，K4 要加一句。B：照 K4 一律修，代價是可能改到先前就有的翻譯。
7. **沒做完的翻譯骨架怎麼收尾？** K4 沒寫。A（建議，草稿採用）：告訴使用者骨架還在、學習者會看到，並問 `keep`／`delete`，預設 `keep`；代價是多一個問題，K4 要加一句。B：只提醒、不詢問，代價是使用者要自己刪除並重新產生短連結。

### 2026-12-27 — challenger 對 draft 1 的發現與處置

原文在 `review/test-plan-T-0089-challenge.md`。共 11 項（F1～F11）。

| # | 內容 | 處置 |
|---|---|---|
| F1 | 流程圖只有 clean 才進 Step 8，「略過並告知」走不到 | 採用：Step 7 不論怎麼結束都接 Step 8；邊不再標 gate clean |
| F2 | wxl-verify 說 stop，摘要搬走後可能一次都不印；V6 沒走這段 | 採用：Step 7 寫明 stop 只結束 wxl-verify 自己；新增 A12；V6 的缺口列為問題 4。wxl-verify 不在本票 Files，不改 |
| F3 | 狀態 3「可能是先前的翻譯」理由太寬 | 採用改寫成窄的條件。它說使用者對 SEC-6 選 C 不對：使用者選 A，另開小票，尚未實作 |
| F4 | K4 與 challenge-pipeline 第 4 階段相衝 | 已是問題 1，等使用者決定 |
| F5 | Step 8 沒有取得 `P` 的備援 | 不改文字：可選清單不靠 `P` 也正確，理由寫進計畫 |
| F6 | V6 沒有涵蓋翻譯流程與交棒 | 採用：併入問題 4 |
| F7 | 「閱讀抓得到沒翻的頁」言過其實 | 採用：第 5 點加上「每一段都已是目標語系」，計畫改寫成不保證 |
| F8 | 變異測試只是抽樣 | 採用：改寫，並列出每個變異的結果 |
| F9 | 全形數字、冒號式編號抓不到 | 採用：A3 擴充，見 M2～M10（全形是 M7）。V6 的對照組維持 |
| F10 | 檢查的紅綠推演成立；patch 只含 `.agents` | 成立；在計畫開頭寫明 |
| F11 | ZH 的提問區塊是英文 | 不改：沿用 Step 1 的做法 |

它在 Q6 說 E1／Z1 不在 skill 的 Step 2，不對：`tests/unit/site/sentence-map.test.ts:30-33` 釘的就是這四份檔，句子在 `SKILL.md:108`、`SKILL.zhTW.md:99`。

### 2026-12-27 — master 對第 2 稿的反例 M-1～M-23 與處置（第 3 稿）

這裡的 M-n 是反例編號，和上面 mutation 的 M1～M31 無關。

| # | 對照結果 | 處置 |
|---|---|---|
| M-1 | 成立 | 第 2 列的行號更新（實際執行） |
| M-2 | 成立 | A3 重寫：區塊與行內 code 裡任何編號都算，不靠字詞清單；加上 reply、answer、type、回答、輸入與全形數字。M2～M10 |
| M-3 | 成立 | 編號選項只在區塊與行內 code 檢查；對照組 M27。純文字裡用句點編號的選單改由閱讀檢查 |
| M-4 | 成立 | A4 重寫，正確寫法旁邊的混寫也抓。M11～M15 |
| M-5 | 成立 | T-0041 在合併後的落地紀錄 commit 改，不在這張票的 PR；修正 Files 與第 19 列，新增第 20 列 |
| M-6 | 成立 | 第 6 點與第 12 列補上沒完成的路徑；列為問題 7 |
| M-7 | 成立 | 第 4 點寫明迴圈，第 9 列讀它 |
| M-8 | 成立 | Step 8 自己定義 clean，結尾清單引用同一個定義；順序問題列入候選票 |
| M-9 | 成立 | 改開頭與 Overview，新增 A13 與第 21 列；description 不改，理由在第 16 列，並由 A9 看守 |
| M-10 | 成立 | 加上 `keep`／`delete` 區塊，預設 `keep` |
| M-11 | 成立 | 第 3 點補上：不分大小寫比對，照 `LOCALES` 的寫法傳 |
| M-12 | 成立 | 照 K4 不分，代價寫明，列為問題 5 |
| M-13 | 成立 | 第 6 點補上 |
| M-14 | 成立（實際執行：沒有符合是 1，檔案不存在是 2） | 改成「exit status 1 而且沒有輸出」 |
| M-15 | 成立 | 第 17 列改寫；在 `2293b4c` 上實際執行，四個案例都是 passed |
| M-16 | 成立（依格式推論，還沒有真正的 transcript） | V6 先用 `jq -r` 取出文字；腳本加 `--messages` |
| M-17 | 成立 | V6 的準備步驟寫明 `/tw-emoji-commit` |
| M-18 | 成立 | A11 比整個資料夾，現在就相同（實際執行）；M26 |
| M-19 | 成立 | 改成涵蓋這一步讀的所有東西 |
| M-20 | 成立 | 第 13 列寫明刻意縮小與理由，列為問題 6 |
| M-21 | 成立 | 選第一種：Step 1 補上重問，第 3 列讀它。D20 原本那句代價因此成立 |
| M-22 | 成立 | 改寫：未捕捉的例外會落進結束碼 1 |
| M-23 | 成立（ZH 確實缺那些段落） | 第 15 列寫明範圍只限這張票改動的段落 |

### 2026-12-27 — 候選票

`wxl-verify`（兩棵樹的 `SKILL.md:91-93`）與 `wxl-fork-init`（`SKILL.md:34-35`）還有數字選單，不在 D20 的四份檔裡。wxl-verify 的那一個，出題者會在 Step 7 遇到。

`wxl-verify` 另外兩件事：(1) `SKILL.md:43` 把每個 exit 0 都叫 gate-clean，排在 `:45`「Exit 0 with L1/L2 warnings」之前，順序應該對調。(2) 讀碼得知，`scripts/challenge-verify.ts:317-319` 執行內容分析後丟掉結果，所以寫死 localhost 這類警告不會出現在 `challenge:verify` 的輸出，`:45` 的分支走不到；沒有實際執行驗證。

### 2026-12-27 — 使用者確認決策，驗證計畫定案

以下由 master session 轉述，不是使用者直接在這個 session 說的。

master 在 2026-12-27 把 T-0089 的事項列成表：D19（通過驗證後新增 Step 8，預設不翻譯）、D20（選單全部用文字回答），建議都是「照 spec」；問題 1～7（翻譯另有票時留給那張票、回覆不在選項就重問、檢查相對連結、第 8 階段多跑一次、結束碼 1 不分兩種、別處失敗只轉述、未完成的骨架要問保留或刪除），建議都選 A。各項的代價在先前的訊息已列給使用者。同一則訊息也列了 T-0087 的事項。master 問：「兩張票的決策都照 spec、所有問題都選 A，可以讓它們進實作嗎？」使用者回答：「都照建議，進實作」。

- **D19、D20**：已確認。D20 的代價「回 `1` 會被再問一次」以 Step 1 的重問為前提，已寫進四份檔。
- **問題 1～7**：都選 A。問題 1、6、7 改了 K4，見 spec 第 4.7 版（獨立 commit `89157d7`）。
- **驗證計畫**：第 3 稿（`b96eae4`）由 master 依常設授權定案，使用者沒有逐列看過。授權原句（2026-12-26）：「授權不變：所有建議我都同意，權限授權到 epic 0011 完成，每一項核准仍要列給我看。」
- master 依授權核准、已列給使用者看的：T-0041 在合併後的落地紀錄 commit 才改 `done`；`description` 不改、改開頭與 Overview；clean 由 Step 8 自己定義。

### 2026-12-27 — 實作（第 5 階段）

- `.claude/skills/wxl-create/` 的兩份檔用一般的 Edit 工具寫入，沒有被擋；`.agents` 的兩份是複製過去的。
- RP0 不適用：這張票不改 `create-wxl/`、`.github/workflows/`、`tests/`、`scripts/` 底下任何檔（`docs/agents/release.md:90-91`）。

### 2026-12-27 — 第 6 階段 code review

被審的是 `9872f5f`。原文在 `review/code-review-T-0089.md`，53 項的處置在 `review/code-review-T-0089-disposition.md`。沒有 high；7 項 medium 全部處置，其中 S3 的 `P` 部分維持不改。AC-15 的勾選依 `docs/agents/workflow.md` 在這一輪之前就打上，閱讀完成後維持。

修正後（`53e9783`）由另一個 context 複查，15 項：1 項 medium（V1，修正帶進的退步）與 8 項 low 已修，其餘不改，原因在處置表。

沒修、要使用者知道的：traceability 的 K2、K4 沒有寫下四項已經實作的行為（S16、T5）——回覆不在選項就重問、相對連結的檢查、結束碼 3 的 `keep`／`delete` 詢問、Step 1 的重問。核准的勘誤只含問題 1、6、7，所以沒有自行補上。同類的還有 V3：只因其他檔案失敗的翻譯不問刪除，重驗通過就算完成。修正時另外加了兩條 spec 沒寫的細節：修正最多三次、別的 session 跑的 gate 可以採信使用者的說法。

### 2026-12-27 — 第 7 階段 security review

讀的是 `8b06030`，報告在 `review/security-T-0089.md`。19 個候選，沒有一項達到報告門檻；屬實的低風險項目（SEC-1、SEC-2、SEC-4、SEC-5、N-1、N-2、SEC-18）已補強，都在刪除資料夾那一段與 mutation 腳本。補強之後沒有再請人審查。

### 2026-12-27 — 第 8 階段暫停與使用者的決定

`claude -p` 回報 `Failed to authenticate: OAuth session expired and could not be refreshed`，V6 還沒有任何有效的執行。以下由 master session 轉述，不是使用者直接在這個 session 說的。

master 列出 A（使用者在終端機執行 `claude`、用 `/login` 重新登入，之後照計畫跑三次）與 B（改用這個 session 的 subagent 在拋棄式 clone 執行，偏離驗證計畫），並問「第 8 階段選 A，由你重新登入嗎？」；使用者 2026-12-27 回答：「選 A，我來登入」。

### 2026-12-27 — 登入完成，七項行為補進 spec

以下由 master session 轉述，不是使用者直接在這個 session 說的。

master 把七項已經實作、但 K2、K4 沒寫的行為列成表。前四項是使用者已確認過的：Step 8 的回覆不在選項就重問、檢查相對連結與圖片、結束碼 3 時詢問保留還是刪除、Step 1 的選單重問。後三項使用者先前沒看過：只因其他檔案失敗的翻譯不問刪除、重驗通過就算完成；修正最多試三次；閘門若是在別的 session 跑的，可以採信使用者的說法。master 特別指出最後一項是放寬：Step 8 的前提可以不靠執行結果成立。master 問：「前四項補進 spec，後三項（其他檔案失敗不問刪除、最多修三次、採信使用者說閘門已通過）你要保留並補進 spec，還是拿掉？」使用者回答：「登入好了，三項都保留並補進 spec」。

七項都已寫進 K2、K4（第 4.8 版，獨立 commit）；skill 的文字沒有因此改動。前面記為「沒修」的 S16、T5、V3 到此結案。

### 2026-12-27 — 第 8 階段

三次執行與對照組的紀錄在 `review/stage8-T-0089.md`，skill 文字是 `89c6015`。run 1、run 2 照 V6 通過；run 3 真的執行了 L1～L3，自己從 wxl-verify 回到 Step 8，答 `en` 後完成翻譯；舊 skill 的對照組如預期被抓到。沒有涵蓋的（Codex、不 clean 的閘門、結束碼 1～3 與刪除詢問、沒做完的翻譯等）列在那份紀錄。

### 2026-12-27 — 落地

- **合併**：[PR #121](https://github.com/BrowserLaboratory/wxl-platform/pull/121) 以 squash 合併到 `main`，commit `d95a2c2dc2ad8aae4ff569156cab421ccd4717e3`，時間 2026-12-27T06:45:23Z。master session 轉述：由 master 依使用者的常設授權（2026-12-26 重申涵蓋整個 epic 0011）合併，並列給使用者看。下面的 SHA、tree 與 CI 由本 session 用 git 與 `gh` 核對過。
- **tree 比對**：核准的 head `772e4258ecf3dbacafc325929e3d6d1939ff580e` 與 `d95a2c2` 的 tree 都是 `0ee8e7e28a1066a96a0b7328b436128dbb9c0acf`（`git rev-parse <commit>^{tree}`）。
- **CI**：PR 在 `772e425` 的 10 項檢查全部通過（`gh pr checks 121`；Quality Gates 是 run 52070034436，第一次就過）。`main` 在 `d95a2c2` 的 push CI 沒有記在這裡。
- **落地後重跑**（在 `d95a2c2`）：`checks-T-0089.py` 結束碼 0；`python3 scripts/verify-project.py` PASS，42 個 skill；兩棵樹的 `SKILL.md`、`SKILL.zhTW.md` 各自相同；`git hash-object spec.en.md` 等於 `spec.zh-TW.md` 的 `synced_from_sha`。
- **master 的獨立核對**（master session 轉述，不是這個 session 看到的）：
  - `.proj.*` 以外只改四份 wxl-create skill 檔；兩棵樹的兩份檔各自逐位元組相同；在 head 上執行檢查腳本，結束碼 0。
  - 逐句讀過英文版 Step 8 全文，並對讀繁中版的分支、結束碼、`keep`／`delete` 與 clean 的定義，兩者一致。
  - 自己讀了 `8b06030..772e425` 的 skill 差異，判定全部是收緊：無法判斷或列不出內容時保留且不詢問、只刪區塊顯示的完整路徑、結束碼 1 沒動過的資料夾不列入詢問。沒有放寬刪除條件，所以沒有另派審查。
  - K2、K4 的勘誤與使用者確認的七項行為一致；繁中 spec 的 `synced_from_sha` 與英文版相符。
  - 沒有親自看 V6 的 transcript，只確認 `review/stage8-T-0089.md` 存在並讀了本 session 的摘要。
- **已知但沒修**：
  1. 第 7 階段之後的補強沒有再派審查者，也沒有實際執行到；master 讀過差異（見上）。
  2. 沒有執行過的路徑：`create:translation` 的結束碼 1～3 與刪除詢問、不 clean 的閘門、沒做完的翻譯、規格寫明的翻譯、兩個以上的語系、翻譯後的頁面在瀏覽器裡的樣子、Codex。
  3. `create:translation` 結束碼 3 的訊息在少數權限組合下仍不準；skill 會提醒使用者，指令由另一張小票修（使用者 2026-12-27 選 A）。
  4. 沒完成的翻譯骨架仍可能被 commit：使用者選 `keep` 之後只有文字提醒。
  5. 換 session 時主語系沒有備援來源，只影響提問的用字。
  6. 中文檔的提問區塊仍是英文，沿用 Step 1 的做法。
- **候選票**：
  - `wxl-verify`：數字選單；`SKILL.md:43` 與 `:45` 的順序；內容分析的警告不會出現在 `challenge:verify` 的輸出（讀碼得知，沒有執行驗證）。
  - `wxl-fork-init`：`SKILL.md:34-35` 的數字選單。
  - L1 檢查每份說明頁不含 flag。
  - pre-commit 或 CI 拒收還留著提示段落的說明頁。
  - 結束碼 3 訊息的小票：要一起看 Step 8 第 4 點，以及可能留下的上層空資料夾。
- 票改為 `done`；T-0041 在同一個 commit 改為 `done`（驗證計畫第 20 列）。留給別張票的：
  - **T-0088**：後落地，由它關閉 AC-15 與 AC-17。它會改 `wxl-fork-init` 的兩份檔，那裡的數字選單可以一起考慮。
  - **T-0087**：spec 若要勘誤，版號從 4.9 開始；4.7、4.8 已由這張票用掉。

### 2026-12-27 — 候選票「結束碼 3 訊息的小票」已由 T-0090 處理

[PR #128](https://github.com/BrowserLaboratory/wxl-platform/pull/128) 合併為 `7c4d4ac57d082421a126577bb80209b59a76826a`。指令無法判斷目標位置有沒有東西時，現在以結束碼 1 拒絕，所以上面「已知但沒修」第 3 項不再成立，只剩競態。Step 8 第 4 點隨之換了一句（四份檔）：不要只憑訊息就刪除，因為指令執行的時候，別的程式可能在裡面放了東西。先保留、列出內容、只有回覆 `delete` 才刪，都沒有變。

可能留下的上層空資料夾維持原狀，是使用者的決定（T-0090 問題 4）。
