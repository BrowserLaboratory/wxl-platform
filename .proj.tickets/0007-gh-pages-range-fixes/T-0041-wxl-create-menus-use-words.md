---
id: T-0041
title: wxl-create's Step 1 and Step 7 menus answer with words, not digits
epic: 0007-gh-pages-range-fixes
status: done
blocked_by: []
---

## Context

T-0031 changed wxl-create's Step 2 menu to answer with words (`change`, `cancel`) so that an
agent cannot mistake a menu digit for `create:challenge`'s exit status (D13). Step 1's per-round
option blocks (`1) flask 2) fastapi 3) php`, `1) easy 2) medium 3) hard`), its confirmation block
(`1) 確認 2) 修改參數`, "on `2`, re-ask") and Step 7 still answer with digits, and Step 7 still
says "exit 0". Stage 6 of T-0031 rejected widening the scope (findings 7, 20, 21): no exit status is
in play in Step 1, so the collision D13 addresses cannot happen there. The inconsistency remains.

Recorded on 2026-10-24 at the user's request ("已知、沒修的邊界情況先記錄起來，開成 pending tickets 後續修"),
after epic 0007's tickets T-0030 to T-0038 landed. No matrix row of 0007 covers it; when it is taken
up, it needs its own rows (a spec revision or the next epic's spec).

## Deliverable

Every menu in the four wxl-create skill files answers with words, or the files say once why digits are safe outside Step 2.

## Acceptance criteria

- [x] Decide: words everywhere, or a stated rule for when digits are allowed
- [x] The four files (`.claude` and `.agents`, English and Traditional Chinese) say the same thing
- [x] `python3 scripts/verify-project.py` passes

## 給使用者（zh-TW）

wxl-create 的 Step 2 已改成用文字回覆，但 Step 1 的選項與確認選單、Step 7 仍用數字。這張票要決定是否全部改成文字，或寫明 Step 2 以外為什麼可以用數字，並讓四份 skill 檔一致。

## Comments

### 2026-12-26 — 由 epic 0011 的 T-0089 接手

spec 0011 的 D20 決定全部改用文字。這張票維持 `pending`，等 T-0089 合併之後改為 `done`。

### 2026-12-27 — 隨 T-0089 落地

`revisit_when` 的條件「An epic edits the wxl-create skill」成立：epic 0011 的 T-0089 整張接手這張票，[PR #121](https://github.com/BrowserLaboratory/wxl-platform/pull/121) 以 squash 合併到 `main`，commit `d95a2c2dc2ad8aae4ff569156cab421ccd4717e3`。三項驗收條件：

- **決定**：全部改用文字，沒有例外（spec 0011 的 D20，使用者 2026-12-27 確認）。
- **四份檔說同一件事**：兩棵樹的檔案各自逐位元組相同；中英文由第 6 階段的審查者逐句對過（`.proj.specs/0011-choosing-the-primary-locale/review/code-review-T-0089.md`）。`checks-T-0089.py` 在 `d95a2c2` 上結束碼 0，沒有數字選單，結束碼一律寫成「exit status N」。
- **`python3 scripts/verify-project.py`**：在 `d95a2c2` 上 PASS。

執行證據在 `review/stage8-T-0089.md`：Claude Code 照新的 skill 用文字提問，回單獨一個 `1` 會重問。`pending_*` 與 `revisit_when` 欄位已移除，和 T-0058 的做法相同。
