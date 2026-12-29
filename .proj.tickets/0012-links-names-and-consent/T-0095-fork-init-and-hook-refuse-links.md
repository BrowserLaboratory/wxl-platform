---
id: T-0095
title: "fork:init and the hook look before they write, and the preview says what it would do"
epic: 0012-links-names-and-consent
status: done
blocked_by: [T-0094]
---

## Context

Where the home page, `package.json`, `README.md` or the site's configuration is a link, `fork:init` copies what it points to into the range; the hook writes through a linked `_redirects`. A preview says `removed` before anything happened. The hook tells teachers who edited nothing not to edit by hand.
Sources: C-04, C-08, C-09 and C-10; `reproductions.md` section 2; and, measured during the review, the hook's own stash deletes an unstaged `_redirects` when a folder is replaced by a staged link (`review/disposition.md`, R-2).

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 11. This is the stage 1 input's F3. Rows: L1–L34, P1–P12, X-1.

## Deliverable

`fork:init` names every path it cannot use and changes nothing; the hook refuses the same way and never loses `_redirects`. The preview lists what would be created, changed or deleted, in words that fit a preview.

## Files

- `scripts/fork-init.ts`, `scripts/pre-commit.sh`; the generator's new entry that prints a path for the hook (HK3), in `scripts/generate-redirects.ts`.
- `scripts/fork-init.ts` gets its copy of the plain form here, for FL1, with the test that compares it (part of E17).
- `tests/unit/scripts/fork-init.test.ts`, `tests/pre-commit-sh.test.ts`; `README.md`, `README.en.md` (closes X-1).

## Acceptance criteria

- [x] AC-7: L1–L16, L20, L30 as `traceability.md` states (closed here)
- [x] AC-8: L17–L18 as `traceability.md` states (closed here)
- [x] AC-9: L19 as `traceability.md` states (closed here)
- [x] AC-10: L21–L29, L31–L34 as `traceability.md` states (closed here)
- [x] AC-11: P1–P8, P11–P12 as `traceability.md` states (closed here)
- [x] AC-12: P9–P10 as `traceability.md` states (closed here)
- [ ] AC-23: X-1 as `traceability.md` states (closed by T-0098)

## Notes

- **Rows that delete or change existing files**: L9, L17, L19, L26, L27, L31–L34, P1–P3, P11.
- The tests that the spec overrides are named in "Overridden contracts" (0004 T46, T48, T51, T56, T58; 0011 H2, H5).
- create-wxl loads this engine: L20 and L30 run with a packed package.
- L26, L31 and L32 had no adversarial review. The committee's fifth meeting read the first two and corrected L31; L32 is its own. L33, L34 and the changes of revision 11 come from the fifteenth to seventeenth and the nineteenth meeting and were self-checked only (`review/disposition-revision-11.md`).
- D11's rule for the two versions of `_redirects` (committee, fifteenth meeting, TQ1): before the hook writes, what another program saved there stays and the old version is kept and named; before writing, the hook saves such a version; after a later failure the old one is put back and the saved one named. Putting back comes after the stash is restored, runs even when that failed, with or without a stash, looks at all three levels first, and does not happen once the generated file is staged (0007 H50 and H52 stand; H51 stops before that, in the stash push). A stash entry the hook does not recognise is T-0100's (seventeenth meeting, F7). New canonical strings are shown to the committee before they are settled (sixteenth meeting).

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): commands in a terminal, with a real `git commit`: L3–L5, L8, L10, L16, L17, L21, L22, L26, L31 (validation refuses; SIGINT; a failing `git add` with nothing to stash), L32, L33 (validation refuses; `git add` fails), L34 (`git commit 2>&1 | head -1`), P1–P4, P9; each time the target outside is compared byte for byte. FIFO and permissions are run on macOS and on CI's Linux, where no case of area L, the hook's included, may be skipped. Under a real `git commit` the test's `git` goes through `GIT_EXEC_PATH`; a record of the hook started by itself says that the hook returned 0, not that a commit went through

RP0 applies (`scripts/`, `tests/`).

## Test plan (stage 5)

Settled on 2026-12-29: [`docs/reviews/test-plan-T-0095.md`](../../docs/reviews/test-plan-T-0095.md), fourth version, after the committee's fifteenth to seventeenth resolutions (`committee/session15/decision-15.md`, `committee/session16/decision-16.md`, `committee/session17/decision-17.md`); settled by the committee and checked by the master session on 2026-12-29 at `96990b0`. How the code came to follow it is in the Comments.

## Coverage report (stage 5)

No coverage tool measures bash, and none is installed for the scripts: **not measured**. In its place, the tests were made to fail. "Old hook" is `scripts/pre-commit.sh` of `8e93f13` under this ticket's tests as they stood at `4d9968b`: 119 of the 127 cases picked fail there, and the 8 that pass are the regressions of L24, L25, L28, the order after W8, two of L26 and one older case. Mutations were applied one at a time in throwaway copies; those of the texts were run again after the fourth version. After the nineteenth resolution's changes 438 hook cases, 2285 of `fork-init` (one runs on CI's Linux only), 5953 others of the root pass, and 1464 of create-wxl on `f218dcb`.

| Seam | Tests | Measured coverage | Rows, AC | Evidence that the tests can fail | Uncovered, and why |
|---|---|---|---|---|---|
| comparison tools | `fork-init`, `pre-commit-sh` | not measured | all | a case each for a link, a mode, an empty folder, a FIFO | — |
| S4, A0 (A1–A6, A12) | `fork-init` | not measured | L1–L8, L10–L16, E17 (part); AC-7, AC-14 | first case red; 8 mutations | Windows: links to files, FIFOs, modes |
| S4, actions and tenses (A7, A10, A11) | `fork-init` | not measured | L9, P1–P8, P11, P12; AC-7, AC-11 | first case red; 6 mutations | — |
| S4, links met, failures (A8, A9) | `fork-init` | not measured | L17–L19; AC-8, AC-9 | red; 4 mutations, one of which survived until a case was added | — |
| create-wxl (C1, C2) | `engine-apply` | not measured | L20, L30; AC-7 | the text is compared whole; not seen red | the packed package: stage 8 |
| CI (C3) | `fork-init` | not measured | L-rows; AC-7, AC-10 | runs on CI's Linux only | — |
| S5, looks (B1–B5) | `pre-commit-sh` | not measured | L21–L26, L28, L29; AC-10 | old hook; 9 mutations | Windows; a link put there between the look and the use (TB1) |
| S5, both versions (B6–B8) | `pre-commit-sh` | not measured | L31, L33; AC-10 | old hook; 10 mutations, two of which survived until a case was sharpened | a save between the second copy and the end of `git add` |
| S5, the way out (B9–B11) | `pre-commit-sh` | not measured | L27, L32, L34; AC-10 | old hook; 9 mutations, one of which survived until a case was added | SIGKILL; an entry the hook does not recognise (T-0100) |
| S5, W3 (B12) | `pre-commit-sh` | not measured | P9, P10; AC-12 | old hook | — |
| S3, `--plain-form` | `redirects` | not measured | R10; AC-14 | not seen red | the wider set: T-0097 |

Reproduce: `npx vitest run tests/unit/scripts/fork-init.test.ts tests/pre-commit-sh.test.ts tests/unit/site/redirects.test.ts`, and `npx vitest run test/engine-apply.test.mjs` in `create-wxl/`.

## 給使用者（zh-TW）

**老師現在會遇到什麼**：首頁、`package.json`、README 或設定檔是連結時，`fork:init` 會把靶場外的內容抄進靶場，之後就發布出去；commit 時的 hook 也會覆寫連結指到的檔案。預覽還沒動手就說「已移除」。審查時另外實測到：某種情況下，hook 會弄丟老師還沒 stage 的 `_redirects`。

**做完之後**：遇到連結或讀不到的檔案就停下，一次列出是哪些路徑，什麼都不改。預覽會標出哪些檔案會建立、改寫、刪除。hook 不再叫沒改過檔案的老師「不要手改」，也不會弄丟檔案。學生看不到差別。

**排程**：等 T-0094 落地。這張會改到覆寫與刪除檔案的程式，test plan 裡那些列已經標出來。

## Comments

**2026-12-29，實作先於第十七次決議的經過。** 這張票的 session 在回報 `3d9203c`（test plan 第 3 版）之後、master 傳來第十七次決議之前，收到一則沒有標明來自別的 session 的訊息，全文是「定案，開始實作」。session 沒有記下確切時刻；依 commit 時間，它在 17:01（`3d9203c`）與 17:12（第一個實作 commit `2ecb60d`）之間（`git log --format='%h %ci' 3d9203c^..2ecb60d`）。session 把它當成使用者的指示，照第 3 版寫完 A～D 區（到 `8bdd899`）。master 之後說明那句話不是它傳的。第十七次決議到了之後先停手，只改規格與計畫；第 4 版定案後，才把 HK9 與它的判斷方式拿掉，HK3、HK7、HK8 與 Node 不能啟動時的字樣換成定稿。

**2026-12-29，第 6～8 階段。** 審查：[`code-review-T-0095.md`](../../.proj.specs/0012-links-names-and-consent/review/code-review-T-0095.md)、[`security-T-0095.md`](../../.proj.specs/0012-links-names-and-consent/review/security-T-0095.md)（沒有成立的弱點）。實際操作：[`stage-8-T-0095.md`](../../.proj.specs/0012-links-names-and-consent/review/stage-8-T-0095.md)，RP0 也在裡面。CI 的 `test` 約 4 分鐘。

既有案例 H48（「SIGINT while git's own `git checkout --no-overlay` blocks」）在本機六份平行跑時出現過一次 `kill EPERM`，單獨重跑兩次、之後兩輪全跑都通過；沒有追查。

**2026-12-29，委員會第十九次會議（PR 的獨立審查），由 master 轉述。** K1、K2、K4 接受為已知限制，K3 交給 T-0100；合併前六項的前五項做完，第六項（規格改成第 11 版）等 T-0096 合併。sol 推論的兩個 `fork:init` mutation 都存活，各補一例後都變紅：`renameSync` 改成直接寫入原檔，由「a file is replaced whole, never written into」抓到；拿掉 `chmodSync`，由「a file that is replaced keeps its permissions」抓到。

**2026-12-29，使用者對 test plan 核准方式的答覆，由 master 轉述：「委員會核准即可」。** 問題全文與答覆記在 `.proj.specs/OPEN-QUESTIONS.md` 的 OQ-041。這張票的 test plan 第 4 版由委員會核准，因此算數。

**2026-12-29，rebase 到 `ed9b1f1`（T-0096 與它的落地紀錄合併之後）。** T-0096 用掉了規格第 10 版，這張票的修訂改成第 11 版，自審檔改名為 `review/disposition-revision-11.md`。第十五到第十九次會議的紀錄與更早的問題檔裡寫的「第 10 版」與 `disposition-revision-10.md`，指的是這張票現在的第 11 版，紀錄照原樣保留。這張票、第 8 階段紀錄與量測裡的 commit 編號都是 rebase 之前的；這張票的程式、測試與 README 的差異在 rebase 前後相同（`git patch-id` 比對）。

### 2026-12-29 — 落地

- **合併**：[PR #145](https://github.com/BrowserLaboratory/wxl-platform/pull/145) 以 squash 合併到 `main`，commit `9e012dc7aafcbd0e05f50d33a80ecb077a3c8f4e`，時間 2026-12-29T12:16:05Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `2ce44c096dd6bdfa233687379495b2aac5ab16af`，它的 tree 與 `9e012dc` 的 tree 都是 `1d383d5ca0f7d67fa1ef8e95dc81d80f6bedde61`（`git rev-parse 2ce44c0^{tree} 9e012dc^{tree}`）。
- **CI**：`2ce44c0` 的 10 項檢查全部通過（Quality Gates 是 run 52509491097）。`test` 是 166 個檔案、8782 通過、9 略過、0 失敗。Windows job 跑了 `fork-init.test.ts`（2285 項，略過 88 項）與 create-wxl 的測試（1414 通過、51 略過），沒有跑 hook 的測試。合併後 `main` 的那次 CI（run 52518575804）寫這段時還在跑。
- **第 8 階段**在 `2ce44c0` 重跑：`fork:init` 54 項、hook 50 項，0 失敗。create-wxl 的腳本沒有重跑，上次通過是在 `f218dcb`。
- **master 的獨立核對**（master session 轉述）：在 `2ce44c0` 跑整份 hook 測試，438 過；名稱含 0012 的 hook 與 `fork-init` 案例各 212 過；八種自寫的 mutation 全部變紅（drop 前不再確認 id、拿掉 QUIT 的 trap、寫入前不另存、WROTE 移到 `cp` 之後、兩處 remove 清單的檢查、A0 改用 `stat`、A0 關掉）；定稿字樣在 hook 裡逐句找得到；rebase 後 T-0096 的列都在。第 8 階段沒有重跑。
- **AC-23 保持未勾**：這張票的部分（X-1）已完成，同一條由 T-0098 收尾。
- **接下去的事**：T-0100 不再被擋住，接手認不出 stash entry、刪 entry 的瞬間，以及第十九次會議交給它的案例。T-0097 三張前置票都已落地。候選事項與發布說明要寫的事在 `candidate-tickets.md`。
- **回顧時要帶的事**（結案用；整理自會議紀錄與 git 歷史，由 master 指定）：
  - test plan 改到第 4 版才定案：第十五次會議之前一版，第十五、十六、十七次之後各改一版。
  - 規格在實作完成前後修訂了三次（第十五、十六、十七次會議），第十九次又把已知限制寫準；都併成第 11 版，沒有經過對抗式審查。
  - 範圍在第十五次決議被放大：原本是「先看再寫」，條件 1～3 加上兩版 `_redirects` 都不得無聲消失、訊號與輸出端關閉時善後照做、善後每一步自己的失敗。其中認不出 stash entry 的部分在第十七次又移出去，成為 T-0100。
  - 訊息字樣先由作者擬定就寫進規格，說了 hook 不知道的事；第十六、十七次會議都花在改這些句子。後來的規則是：新擬的 canonical string 先給委員會看過再定案。
  - 程式先於定稿寫完（見上面「實作先於第十七次決議的經過」），定稿後要重新對齊。
- 票改為 `done`。
