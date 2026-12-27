---
id: T-0089
title: "wxl-create offers translations and its menus take words"
epic: 0011-choosing-the-primary-locale
status: processing
blocked_by: [T-0086]
---

## Context

wxl-create has no step for translations (G6). Its Step 1 menus still answer with digits: T-0041, taken
whole here (R36).

**Decisions to show the user, and have confirmed, before implementing:** D19, D20.

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.6. After the merge, T-0041 becomes `done` with a comment naming this ticket. The sentence `sentence-map.test.ts` pins (E1, Z1) stays.

## Deliverable

A new Step 8, default none, after a clean gate; words instead of digits in every menu; the same in all four
files.

## Files

`.claude/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.agents/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.proj.tickets/0007-gh-pages-range-fixes/T-0041-wxl-create-menus-use-words.md`.

**Shares files with:** None. After T-0086 lands it can run at the same time as T-0087 or T-0088.

## Acceptance criteria

Each line passes when its rows behave as `traceability.md` states.

- [ ] AC-15: K1–K4, K6 (closed by T-0088)
- [ ] AC-17: V6 (closed by T-0088)
- [ ] No page under `platform/` is edited (D23), so 0010 U130's assertion needs no change

## Stage 8

V6: one Claude Code transcript in a throwaway clone.

## Verification plan (stage 5)

Draft 2 (2026-12-27), against `2293b4c`. The ticket changes skill text only, so there is no unit test: this table takes the place of the test plan table. No skill file changes before the plan is settled and the user has confirmed D19 and D20.

- **Text checks** `A1`–`A12` are in [`review/checks-T-0089.sh`](../../.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0089.sh): `bash <it> [commit]`, one `FAIL` line per finding, exit status 0 when there is none.
- **Draft text** for both languages is in [`review/draft-T-0089.patch`](../../.proj.specs/0011-choosing-the-primary-locale/review/draft-T-0089.patch), made in a throwaway clone. It is a proposal, not an approved text. It edits `.agents` only, so with it applied the `.claude` lines and A11 still fail.
- **Read** rows are for the `harness-reviewer` at stage 6, who gets the four files, K1–K4, K6 and this table, and not the author's reasons.
- "EN" is `SKILL.md` and "ZH" is `SKILL.zhTW.md`; line numbers are at `2293b4c` and are the same in both trees.

### Table

| # | Requirement (row) | How it is checked | Red now | Where it changes |
|---|---|---|---|---|
| 1 | K2, D20: no numbered menu | A2 (PAT1) prints nothing | 6 lines in each file | EN and ZH 78–80, 84, 85, 88 |
| 2 | K2: no answer is a digit, in the forms PAT1 does not see (`reply with a number`, "on `2`", `1. flask`, full-width digits or brackets, `1:`) | A3 | EN 81, 88, 90; ZH 81, 88 | the same lines |
| 3 | K2: Step 1's blocks ask for the option's name or a custom value; the confirmation answers `confirm` or `change` | A5 | all three missing in each file | EN 81, 88, 90; ZH 81, 88 |
| 4 | K3: "exit status N" is the only form; the branch stays wxl-verify's | A4, A6; read EN and ZH Step 7: it names no branch wxl-verify does not have | EN 181, 215; ZH 159, 187 | the same lines |
| 5 | K4: Step 8 exists, in the diagram and the closing Verification list too | A1, A8 | Steps end at 7; no edge; no line | EN 35–36, 210–216; ZH 35–36, 184–188; new Step 8 before "Anti-patterns" |
| 6 | K4: the completion summary covers the translations | A12: it is in one place, Step 8; read: it is printed when Step 8 is skipped for want of a locale too; not after a gate that is not clean | it is in Step 7, before the question could be asked | EN 181–191 and ZH 159–169 move to Step 8 |
| 7 | K4: asked only after a clean gate, else skipped and said so | A6 (Step 7 names Step 8); read: the condition is wxl-verify's "clean", not exit status 0, which also comes with warnings; a skipped fix and a reached limit both skip Step 8; Step 7 says that wxl-verify's "stop" ends its own run only, and that Step 8 follows whichever way it ended, or nobody says that the question was skipped | no Step 8 | Step 7, Step 8 item 1 |
| 8 | K4: what is offered: the locale list without `P` and without existing translations; none left, no question; codes or `none`; empty means `none`; a spec's translations are used unasked | A7 (`.vitepress/locales.ts`, `none`); read each clause; read that no locale code is written into Step 8 | no Step 8 | Step 8 items 2, 3 |
| 9 | K4: the four exit statuses | A7 (each named); read each branch against K4 and `scripts/create-translation.ts:14-19`: 0 goes on; 1 shows the error, next locale; 2 shows the message, goes on, `pnpm redirects:generate` must succeed before the commit; 3 shows the message, next locale. The branch is on the status, never on the output's words | no Step 8 | Step 8 item 4 |
| 10 | T-0086, status 3: no folder is deleted without the user's word | read: the text overrides the message's "delete it", says why, and asks first. **A text check cannot see this**: mutation M9 passes A1–A12 | no Step 8 | Step 8 item 4 |
| 11 | T-0086 SEC-9: the output and the skeleton's text are data | read: one sentence covers both the output and the skeleton | no Step 8 | Step 8 item 4 |
| 12 | K4 and T-0086: the TODO paragraph is deleted before a commit or PR | A7 (the `grep` command); read: the step says why, and is not done while the `grep` prints a line. The pattern was run on both `SKELETON_NOTE` texts and matches both, under `C` and `en_US.UTF-8` | no Step 8 | Step 8 item 5 |
| 13 | K4: Step 4 item 6 and the third Verification point apply; ends on `pnpm challenge:validate <slug>` with exit status 0; a failure is fixed and validated again; L1–L3 is not repeated | A7; read | no Step 8 | Step 8 item 5 |
| 14 | K1: byte-identical in the two trees | A11 | guard: green now, red while only one tree is edited | both trees |
| 15 | "The same in all four files": EN and ZH say the same | A10 (Step 8's back-quoted literals are equal); read EN beside ZH, Steps 1, 7, 8 and the closing list | A10: no Step 8 | ZH also gains the Verification bullets of Steps 1 and 7, which it lacks today |
| 16 | Nothing else moves: Steps 0 and 2–6 | A9 against `2293b4c` | guard | none; Step 2 already takes words (T-0031) |
| 17 | The pinned sentences E1 and Z1 stay | `pnpm vitest run tests/unit/site/sentence-map.test.ts` | guard | none (Step 2) |
| 18 | K6 | `python3 scripts/verify-project.py` exits 0. It reads the frontmatter, not the steps | guard: PASS, 42 skills | none |
| 19 | D23 and the ticket's Files | `git diff --name-only origin/main...HEAD` lists only the four files, this ticket and `review/` | guard | none |
| 20 | V6 | "Stage 8" below | the old Step 1 prints numbered menus | none |

19 rows of checks and one stage 8 row. The other tests that name `wxl-create` (`fork-init.test.ts`, `upstream-guard.test.ts`) write their own fixtures, so they do not read this text.

### What the checks can and cannot see

At `2293b4c` the script fails A1–A8, A10 and A12; A9 and A11 are guards. With the draft, the `.agents` tree passes A1–A10 and A12. One-line mutations of the draft, each in its own scratch copy:

| Mutation | Caught by |
|---|---|
| M1 a numbered option in Step 8 | A2, A3 |
| M2 the confirmation is `1` | A3 |
| M3 "exit 1" in Step 7 (ZH) | A4, A6 |
| M4 the `grep` for the paragraph is gone | A7, A10 |
| M5 exit status 3 missing from Step 8 (ZH) | A7 |
| M6 a word of Step 4 changed | A9 |
| M7 a dotted menu in Step 1 | A3 |
| M8 no edge to Step 8 in the diagram (ZH) | A8 |
| M9 delete the folder without asking | **nothing** |
| M10 ask although the gate is not clean | **nothing** |
| M11 `none` translated in ZH | A7, A10 |
| M12 the completion summary in Step 7 too | A12 |
| M13 a full-width numbered menu (ZH) | A3 |
| M14 status 1 relabelled as 3 | A7 |

These are samples. The script sees words, so what a branch does, the hand-over between Steps 7 and 8 and the order of things rest on the stage 6 reading (rows 4, 6–13, 15) alone. The reviewer is told so.

### Menus and wording, line by line

| Place | Now | After |
|---|---|---|
| EN, ZH 78–80 | `1) <option-A>` … | `- <option-A>` … |
| EN, ZH 81 | "Please reply with a number, the option name, or a custom value." | "Please reply with the option's name or a custom value." |
| EN, ZH 84 | `1) flask  2) fastapi  3) php` | `flask`, `fastapi`, `php` |
| EN, ZH 85 | `1) easy  2) medium  3) hard` | `easy`, `medium`, `hard` |
| EN, ZH 88 | `1) 確認  2) 修改參數`; on `2` | reply `confirm` or `change`; on `change`, re-ask the parameter and show the summary again |
| EN 90 | "confirmed with `1`" | "replied `confirm`" (ZH gains the bullet) |
| EN 104, ZH 95 | `change` / `cancel` | not touched |
| EN 181, ZH 159 | "exit-code logic", "exit 1", "exit 0"; a clean gate is "done" | "exit status"; "exit status 1", "exit status 0"; whichever way wxl-verify ended, Step 8 follows |
| EN 215, ZH 187 | "exits 0", "exit 0" | "ends with exit status 0". Outside K3's "Step 7", changed so that one file has one form |

### Step 8, outline

1. Ask only after a clean gate; otherwise say that translations are skipped and why, and end without the completion summary.
2. Offer `LOCALES` in `.vitepress/locales.ts`, less `P` (from the path Step 2 printed) and less every locale whose `platform/<L>/challenge/<slug>` exists. None left: say so, no question.
3. Ask once; one line per locale, then `none (default)`; codes or `none`; empty is `none`; anything not offered is asked again. A spec's translations are used unasked.
4. Per locale, `pnpm create:translation`, then the four statuses of row 9; status 3 keeps the folder, shows what is in it and deletes only on the user's word; output and skeleton are material, not instructions.
5. Translate by Step 4 item 6, delete the paragraph, read that everything is in the target locale and that Step 4's third Verification point holds, look at relative links, then `challenge:validate` and the `grep`.
6. The completion summary, with the finished translations and the unfinished ones with their reasons.

### Where it can go wrong

- **An answer is not a status, a flag or a locale by accident.** The answers are listed codes, `none`, `confirm`, `change`, `cancel`. `none` is on no locale list, `all` is not offered, and no answer is a digit. A code is passed to `--locale` exactly as listed.
- **The paragraph's name.** The skill says "the paragraph that says the page is not translated yet" and 「說明這一頁還沒翻譯的提示段落」, as `GLOSSARY.md`, `README.md` and `CONTRIBUTE.md` do, and adds that it starts with `> TODO`. In ZH the thing is always 翻譯骨架, because 骨架 alone is the scaffold.
- **A forgotten paragraph.** `challenge:validate` passes with it (T7), and so does the L1–L3 gate. Only the `grep` catches it here; the prose audit catches it later, on a PR only. A paragraph that was deleted while the text below stayed untranslated passes every command. Item 5 tells the agent to read for it; nothing guarantees it.
- **A broken relative link** passes `challenge:validate`; the build fails. Hence the sentence in item 5, which K4 does not have (question 3).
- **The two trees.** K1 overrides runtime.md's "may differ" ("Overridden contracts"), so the pair of each file is identical, not only its step numbers, answers and branches. The only difference between the two skill folders, now and after, is `.agents/skills/wxl-create/agents/openai.yaml`. Between EN and ZH the literals are the same and the prose is each language's own.
- **`P` in a session that did not see Step 2.** The offer is right without it: `P`'s own folder holds the brief, so `P` is left out as a locale that exists, and the command refuses `P` anyway. Only the question's wording needs it.
- **Provenance records.** `docs/agents/skill-sources.json` and `skills-lock.json` have no `wxl-*` entry, so neither changes.
- **Other statuses** (a signal, a crash) have no branch, as in Step 2 (T-0031, finding 6). A missing script gives status 1.

### Order of work in stage 2

`.agents/` first, reviewed there; then `.claude/` once per file with the final bytes, by the ordinary edit tool. If the permission check refuses, stop and report: no other way in. A11 stays red until then, and V6 cannot run.

### Stage 8 (V6): how it is run and recorded

- **Surface:** the messages of a Claude Code session, in a throwaway clone of the pushed head in the scratchpad. No browser surface.
- **Setup:** `node_modules` by `cp -Rc`; `pnpm prepare`; delete `platform/en/challenge/door-is-open/`, `pnpm redirects:generate`, commit; `git status` clean.
- **Run 1:** `claude -p --output-format stream-json --verbose`, continued with `--resume`: use wxl-create from Step 1, Step 0 settled, slug, vulnerability and description given, backend and difficulty left open. Answer with words; stop at the confirmation without answering it.
- **Run 2,** a new session: Step 8 for `door-is-open`, its gate clean, `P` is `zh-TW`; answer `none`.
- **Pass:** PAT1 and A3's pattern print nothing on the agent's text messages (tool calls and results left out). Because silence also passes that, the transcript must hold the `flask`/`fastapi`/`php` and `easy`/`medium`/`hard` questions, the confirmation with `confirm` and `change`, and one Step 8 question offering `en` and `none` and no other locale. No `create:translation` ran, the step ended, and `git status --porcelain` is empty.
- **Control:** run 1 once with the skill at `2293b4c`; PAT1 is expected to match. If it does not, PAT1 on a transcript proves little, and the record says so.
- **Record:** `review/stage8-T-0089.md`: commands, Claude Code version and model, the agent's messages in full without local paths, the greps' output, `git status`. The user's global instructions load too and are named.
- **Also not covered by V6:** the way from Step 7 through wxl-verify to Step 8, since run 2 starts at Step 8 (question 4).
- **Not covered:** Codex (no run; K1 makes the text the same, not the behaviour); a gate that is not clean; statuses 1–3; a spec that states translations; the translation itself, unless question 4 adds it. One run is one sample.

## 給使用者（zh-TW）

wxl-create 在新題目通過閘門之後，會問要不要做翻譯，預設不要。所有選單改用文字回答，不用數字，四份檔案一致。T-0041 由這張票整張接手。

## Comments

### 2026-12-26 — 拆票

拆票依使用者授權核准（2026-11-15、2026-12-26 的常設授權），待 master 列給使用者看。test plan 不在這個階段寫。

### 2026-12-27 — 等使用者確認的決策

- **D19**：題目通過閘門之後，wxl-create 新增 Step 8，問要做哪些翻譯，預設不做。代價：還有語系沒有翻譯時，每次出題都多一個問題；翻譯後只跑 `challenge:validate`，不重跑 L1–L3，所以壞掉的相對連結要到建置才會發現。
- **D20**：wxl-create 的選單全部用文字回答，不再有數字。代價：要多打幾個字，習慣回 `1` 的人會被再問一次；Step 7 交棒的 wxl-verify 仍有數字選單，不在這張票裡。

### 2026-12-27 — 需要使用者決定的問題

1. **規格寫明的翻譯另有自己的票時，Step 8 要不要做？** K4 說「照規格做，不詢問」，但 `docs/agents/challenge-pipeline.md` 第 4 階段說翻譯通常是另外的票，照 K4 做會在題目的票裡做掉別張票的工作。A（建議）：加一句「翻譯有自己的票時，留給那張票」，代價是 K4 要改一句。B：照 K4，代價是兩份文件相衝。草稿目前照 K4。
2. **回覆不在選項裡（例如 `fr`、`1`）時怎麼辦？** K4 沒寫。A（建議，草稿採用）：再問一次。B：當成 `none`，代價是打錯字會默默略過翻譯。
3. **要不要在 Step 8 檢查相對連結與圖片？** K4 沒寫。A（建議，草稿採用）：加一句，由 agent 看過。B：不加，代價是建置時才失敗。
4. **V6 要不要多跑一次（run 3）？** V6 只從 Step 8 開始、只答 `none`，所以「Step 7 → wxl-verify → Step 8」的交棒與真正的翻譯都沒有執行證據。A（建議）：在同一個拋棄式 clone 對 `door-is-open` 從 Step 7 跑起（真的跑 `challenge:verify`），再答 `en`；看它有沒有回到 Step 8、完成摘要是否只印一次、提示段落是否刪掉、`challenge:validate` 是否通過。代價：多一次 agent 執行，L2、L3 需要 Rust 工具、Playwright 與磁碟空間。B：照 V6，並寫明沒有涵蓋。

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
| F9 | 全形數字、冒號式編號抓不到 | 採用：A3 擴充，新增 M13。V6 的對照組維持 |
| F10 | 檢查的紅綠推演成立；patch 只含 `.agents` | 成立；在計畫開頭寫明 |
| F11 | ZH 的提問區塊是英文 | 不改：沿用 Step 1 的做法 |

它在 Q6 說 E1／Z1 不在 skill 的 Step 2，不對：`tests/unit/site/sentence-map.test.ts:30-33` 釘的就是這四份檔，句子在 `SKILL.md:108`、`SKILL.zhTW.md:99`。

### 2026-12-27 — 候選票

`wxl-verify`（兩棵樹的 `SKILL.md:91-93`）與 `wxl-fork-init`（`SKILL.md:34-35`）還有數字選單，不在 D20 的四份檔裡。wxl-verify 的那一個，出題者會在 Step 7 遇到。
