---
id: T-0102
title: When the hook asks the teacher to look for a lost stash entry, it says which one is this commit's
epic: maintenance
status: done
blocked_by: []
---

## Context

When the pre-commit hook does not find its own stash entry, HK9 sends the teacher to `git stash list` and
`git fsck --no-reflogs` to look for an entry by the end of its subject. A pull request that the teacher once fetched can leave a commit there
with the same subject, any date, and changes under `platform/` only. HK9 does not print what tells the two apart, although the hook
holds both values: the whole subject (`STASH_SUBJECT`, `scripts/pre-commit.sh:367`) and the `HEAD` the entry was made on (`HEAD_ID`,
`:922`). The teacher may apply the wrong one, and what it holds can run at the next `pnpm dev`, `pnpm build` or `git commit`.

This is CH-1 of `.proj.specs/0012-links-names-and-consent/review/chain-analysis.md`, the one chain of epic 0012 that crosses a trust boundary
(TB1), and C-40 of that epic's `candidate-tickets.md`. Measured on `ab336fd` (macOS, bash 3.2.57), K1 and K2 of
`review/measure-chains.sh`: `git fsck` lists the foreign commit, HK9 names no mark, and `git stash apply` takes it with exit status 0. That a brief's `{{ }}` runs
during the build was measured by T-0101. Nobody is known to have done this. Line numbers are those of `89c63b2`.

`docs/agents/review.md` wants a ticket for such a chain before the epic is called done. The user chose on 2026-12-31 to open it, and to
land it before the next release (relayed by the master session: 「都照建議」).

**Why a maintenance ticket.** No rule changes: D28 already says what makes an entry the hook's own, and this prints two of its four
conditions. But HK9 is a canonical string of spec 0012, so the cells below change with it. Both ways of filing it, with
reasons, are in the Comments.

## Maintenance plan (the requirement)

- M1: HK9 prints this run's whole subject, the mark included, and the full id of the `HEAD` the entry was made on, with copies and without.
- M2: HK9 says what makes a commit this run's: that very subject, and that `HEAD` as its first parent (`<id>^1`). One that fails either is
  to be left alone. The advice to judge by date goes; the date is the author's to set.
- M3: `README.md` and `README.en.md`, "commit 題目" / its counterpart, step 2 of the item on HK9, say the same and give a command that shows both. The way through the name
  of the folder of copies goes.
- M4: following the message and the README to the end finds the hook's own entry and leaves the commits of K1 and K2 alone. A commit that copies the subject's
  ending, one with a mark of its own, one on another parent, and one dated later are cases.
- M5: nothing else about HK9 changes: when it is printed, the exit status, what is kept and where.
- M6: the cells of spec 0012 listed below are corrected in the same pull request, as revision 17.

**The cells of spec 0012 that change** (`.proj.specs/0012-links-names-and-consent/`):

| Cell | Change |
|---|---|
| `traceability.md`, "The hook (F3)", HK9 | the new text, word for word |
| `traceability.md`, D28 | that the message prints the subject and the first parent |
| `traceability.md`, L35 | HK9 names this run; a foreign commit with the same ending is in the inputs |
| `traceability.md`, X-1 | what the README says after HK9 |
| `traceability.md`, TB1, "What it does not protect" | what is left: a teacher who applies a commit that fails the two conditions |
| `traceability.md` and `spec.en.md`, the revision notes; `spec.zh-TW.md`, `synced_from_sha` and its status line | revision 17 |

AC-25 and the prose of `spec.en.md` need no change: they promise that the hook stops and says so.

## Deliverable

A teacher who meets HK9 can tell this commit's entry from every other by comparing two values the message prints.

## Acceptance criteria

- [x] M1
- [x] M2
- [x] M3
- [x] M4
- [x] M5
- [x] M6

## Files

`scripts/pre-commit.sh` (`say_taken`), `tests/pre-commit-sh.test.ts` (`HK9_TEXT` and what uses it), `README.md`, `README.en.md`, and the spec
files above. Before the plan is settled, search `tests/` and `create-wxl/test/` for what reads the two README files. T-0103 changes the same script and comes after.

## Stage 8

- **Surface** (ADR-0010, a command): real `git commit` in a terminal on a throwaway clone. K1 and K2 again, this time following the new message to
  the end; T-0100's L35 run once more.
- Not run on Windows (F6 of `.proj.specs/_discovery/0013-follow-ups-of-0012/stage-1-input.md`; T-0105 measures first).
- **RP0 (a)–(c) apply**: `scripts/` and `tests/` change.

## Test plan

Settled at stage 5. The new wording and the rewritten cases of `HK9_TEXT` are marked. The wording is drafted in the plan, not in the code.
The plan: `docs/reviews/test-plan-T-0102.md`; the resolution: `docs/reviews/T-0102-committee-1.md`.
HK9 is printed in the same cases as before, so no commit that succeeds today is stopped.

## Out of scope

- Naming the entry's own id: the hook does not know it, which is why it prints HK9.
- What an agent does that commits for a teacher and meets HK9. No skill says that it stops there; nobody has run it. With M1 and M2 it has the same two values to compare.
- The other candidates about the hook: T-0103, and F2 of the input for epic 0013.

## 給使用者（zh-TW）

**老師現在會遇到什麼**：commit 時，hook 偶爾會說「找不到自己存的變更」，請老師到 git 的清單裡找回來。清單裡可能混著別人的 PR 帶進來、名稱寫得一模一樣的東西。hook 沒有說哪一個才是這一次的，選錯了，別人的內容就進到靶場，之後可能被執行。很少見，但後果嚴重。

**做完之後**：訊息直接印出這一次的完整名稱，以及它是從哪個 commit 存出來的。兩個都對得上才是自己的，其他的不要動。README 的步驟也跟著改。

**排程**：排在下一次發布之前，不用等別的票。只改訊息與說明，hook 什麼時候停下、停下時做什麼都不變。

## Comments

### 2026-12-31 — 開票：為什麼是維護票

使用者決定 CH-1 要先開票，epic 0012 才能宣告完成（master session 轉述，原句「都照建議」）。建檔的方式有兩種：

| 做法 | 理由 | 代價 |
|---|---|---|
| **甲：維護票，票裡列出要改的規格格子（建議，已照這個建檔）** | 規則沒有變：怎麼認自己的 entry，D28 已經寫好，這張只是把其中兩個條件印出來。hook 停下的時機、結束碼與保留的東西都不變。改的格子數得完（上表）。修法只有幾行，又排在發布之前。前例：T-0064 用維護票修正 0005 的一處敘述 | HK9 是委員會兩次定稿的字樣，改它不會經過第 3 階段的對抗式審查。補救：字樣與 test plan 一起審，審的人至少有一位實際照訊息走完；規格升第 17 版，改了哪幾格列在 PR |
| 乙：放進 epic 0013 | 所有字樣都經過 spec 與審查，規格不必在 epic 結束後再改 | 一個跨越信任邊界、已經重現的問題，要等第 1～4 階段走完才能修；發布跟著等。它也沒有設計問題要在第 1 階段問：要印哪兩個值已經確定 |

什麼情況要改走乙：做的時候發現必須改 D28 的四個條件，或要改 hook 停下的時機。那就停下來問，不在這張票裡加規則。

### 2026-12-31 — 實作

- 委員會第一次決議（`docs/reviews/T-0102-committee-1.md`）核准 test plan、定稿字樣。沒有改 D28 的四個條件與 hook 停下的時機，所以照維護票做。
- 規格多改一格 X21，這張票開票時沒有列（決議 Q6）。README 多了一行篩選指令，M3 沒有預期（決議 Q3）。
- 紀錄：`review/measure-T-0102.md`、`code-review-T-0102.md`、`security-T-0102.md`、`stage-8-T-0102.md`、`disposition-revision-17.md`（都在 `.proj.specs/0012-links-names-and-consent/review/`）。

**Coverage report**

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| S5，hook | 60 個既有案例改用新字樣，`expectHK9` 另外用訊息的指令問 entry；A3、A4 | 印 HK9 的每一個案例都比對六行全文與兩個值 | M1、M2、M5 | Windows |
| S5，照訊息做 | A5～A8 | 九種外來的 commit、K1 與 K2 的形狀、還在清單裡、沒有自己的 | M2、M4 | 知道識別碼之後才做的 commit：TB1 |
| S5，README 的指令 | A9 五個案例、A10 | 缺 commit 物件、big5、git 說中文、`SUBJECT` 沒換、沒有懸空 commit、兩份相同 | M3、M4 | CI 的 git 沒有中文翻譯時略過那一例 |
| 規格 | 用程式比對字樣 | HK9 在 hook、測試、規格逐字相同 | M6 | — |

`npx vitest run tests/pre-commit-sh.test.ts -t "T-0102"` 重現新案例。沒有量行或分支的覆蓋率：bash 沒有接工具。

mutation（在副本各改一處）：主旨只印固定字樣、印的時候才問 `HEAD`、`%P` 改成 `%p`、篩選指令拿掉第一個或第二個 `LC_ALL=C`、`^dangling commit` 換回 `.* commit`、主旨換成固定字樣、核對只看主旨、核對只看上一代：九種全部變紅。舊的 hook 上，當時的 12 個新案例全部變紅。

### 2026-12-31 — 委員會第二次決議（PR #160）

- `docs/reviews/T-0102-committee-2.md`：核對的指令多印 `%H`，套用時用第三行印出的 id，不用 `stash@{0}` 這種名稱。「不再看變更內容」（安全審查 C2）不做，TB1 已列。
- 改了 HK9 第 2、6 行、README 兩份的第 2 步、規格的 HK9、L35、X-1（仍是第 17 版）。
- A7 在核對與套用之間再放一個別人的 entry；A10 逐項斷言第 2 步要核對的事。上面 coverage report 的「照訊息做」因此多了「核對之後名稱位移」，「README 的指令」多了第 2 步的四件事。
- mutation 再跑一次，加上：A7 改用核對時的名稱套用（由還原狀態的斷言變紅）、hook 少印 `%H`、README 中英文的第 2 步各刪六處：連同原本的九種共 23 種，全部變紅；舊的 hook 上，A3～A9 的 13 個案例全部變紅。

### 2026-12-31 — 落地

- **合併**：[PR #160](https://github.com/BrowserLaboratory/wxl-platform/pull/160) 以 squash 合併到 `main`，commit `f5e1ee76f13e75f3576938d0124275fb86a31841`，時間 2026-12-31T11:15:28Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `2882e39`，它和 `f5e1ee7` 的 tree 都是 `df4beeb312b2345c2bddef971b021a42cabd17b1`（`git rev-parse '2882e39^{tree}' 'f5e1ee7^{tree}'`）。
- **CI，也就是 RP0 (c)**：`2882e39` 的 10 項檢查全部通過（Quality Gates 是 run 52953134489）。`test` 是 9,382 通過、12 略過、0 失敗。RP0 (a)、(b) 在 `review/stage-8-T-0102.md`。
- **這個 session 跑的整套**：`4f842cc`，macOS，9,384 通過、10 略過、0 失敗；之後到 `2882e39` 只改了第 8 階段的紀錄。
- **master 的獨立核對**（master session 轉述，macOS）：`433a09b` 的 HK9 相關 102 個案例全過，自己設計的 9 種 mutation 都抓到；`2882e39` 的同一組 102 個全過，另外 3 種 mutation（`%H` 改成 `%h`、拿掉 `%H`、`README.md` 刪掉「兩個都對」）都抓到；定稿字樣用程式比對過五個檔案。整份測試沒有由 master 重跑。
- **規格**：第 17 版隨這個 PR 落地。

驗收標準在 PR #160 裡就打了勾；落地後在 `f5e1ee7` 逐項再對照一次：

| AC | 證據 |
|---|---|
| M1 | `scripts/pre-commit.sh` 的 `say_taken` 印出 `$STASH_SUBJECT` 與 `$HEAD_ID`。有、無備份的結尾都由 `expectHK9` 比對全文與兩個值；A3 證明 `HEAD` 是 push 之前讀到的 |
| M2 | HK9 說明兩個條件，不符的不要動。第一個上一代用 `%P` 的第一個 id 看，沒有寫成 `<id>^1`。舊的日期建議（`%ci`）在 hook 裡已經沒有；A5 有日期較晚的外來 commit |
| M3 | README 兩份的第 1、2 步，A9 執行、A10 比對。備份資料夾名稱的認法已拿掉 |
| M4 | A5（九種，含這一列點名的四種）、A6（K1、K2 的形狀）、A7、A8；第 8 階段在 `4f842cc` 用真的 `git commit` 做到底，32 項沒有失敗 |
| M5 | `git diff c7ffa60 f5e1ee7 -- scripts` 只有 `say_taken` 的訊息與兩段註解；T-0100 的第 8 階段腳本重跑，81 項沒有失敗 |
| M6 | 表列的格子都改了，另加 X21。自審在 `review/disposition-revision-17.md` |

- **沒有驗證**：Windows 的 hook 與 PowerShell；GitHub 上真的外來 PR（外來的分支由本機的另一個 clone 抓）；真人照著訊息做；代替老師 commit 的 agent。守住第一個 `LC_ALL=C` 的案例要有中文翻譯的 git 才會執行，在作者的 macOS 上執行過。
- **仍然不保護的**：看過這一次識別碼的人做的、兩個條件都對的 commit（TB1）；`HEAD` 在 push 前被移動時，自己的 entry 會被留著（L35）。
- **接下去的事**：T-0103 改同一個檔案，現在可以開始；T-0105 還要等 T-0103。
- **回顧時要帶的事**（作者列的，由 master 取捨）：
  - **只檢查了單句，沒有檢查步驟之間**：第一次決議的字樣叫老師用 `stash@{0}` 核對，單看那一句每種狀態都成立，卻沒想到核對之後、套用之前名稱會位移。逐句的檢查表沒有問「兩步之間有什麼會變」，由安全審查找到，第二次決議才改用印出的 id。HK8 早就提醒過名稱會位移，擬字樣時對照了它的寫法，沒有對照它的理由。
  - **草稿的篩選指令只試過順利的狀態**：缺一個 commit 物件、big5 加中文分支、`HEAD` 被移動時，自己的 entry 也不印，而 README 草稿接著說「就是沒有這一次的」，由委員 opus 實測找到。第三種狀態作者自己量過，只用在逐一核對，沒有拿去試篩選指令。
  - **數字算錯一次**：分組執行的篩選式漏掉標題是「A2, A5」的 5 個案例，把會紅的 60 個寫成 55 個，由反方檢查指出。分組跑時要核對總數。
  - **mutation 要從正規表示式的每一段想**：原本的案例守不住篩選指令的 `$`（反方檢查）與第一個 `LC_ALL=C`（code review）。測試環境固定說英文，所以只在別的語言才需要的那一段看不出來。
  - **有用的做法**：先把字樣的草稿放進副本的 hook 實際印一次，會紅的案例與印出的樣子在定稿前就知道；定稿由程式從決議檔取出再貼進各處，沒有抄錯字。
- 票改為 `done`。
