---
id: T-0097
title: "What a tool prints from a file is escaped at every exit"
epic: 0012-links-names-and-consent
status: done
blocked_by: [T-0094, T-0095, T-0096]
---

## Context

Names, titles, declarations and YAML messages reach the terminal as they are. Control characters can retitle it or hide a line; direction characters reverse a name; and a line of a page, quoted by the YAML library, can look like the hook's own success message. Sources: C-06, 0010's CT-05, V-8 of epic 0011's chain analysis.
This is ordinary hardening, not a security ticket (OQ-040).

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 15. This is the stage 1 input's F5. Rows: E1–E20, N25, G8.

## Deliverable

Every exit of the frozen list shows such characters spelled out, and marks lines that come from elsewhere. Without them, nothing changes by a byte but for what E9 lists.

## Files

- `.vitepress/layout-error.ts`, `create-wxl/src/text.mjs`, `create-wxl/src/messages.mjs`, `create-wxl/bin/`, and the copy in `scripts/fork-init.ts`: the set.
- Every command of "Exits", `.vitepress/challenge/`, `platform/shared/`, `scripts/pre-commit.sh` (HK4, X25); every file of "YAML calls".
- `tests/unit/site/redirects.test.ts` (the U+202E case the spec overrides) and a test per exit.

## Acceptance criteria

- [x] AC-1: G8 as `traceability.md` states (closed here)
- [x] AC-4: N25 as `traceability.md` states (closed here)
- [x] AC-14: N25, E1–E7, E15, E17 as `traceability.md` states (closed here)
- [x] AC-15: E8–E9, E12, E16, E19–E20 as `traceability.md` states (closed here)
- [x] AC-16: E10–E11, E18 as `traceability.md` states (closed here)
- [x] AC-17: E13–E14 as `traceability.md` states (closed here)

## Notes

- A wide change with one mechanism. If it does not fit one context, split it by exit, not by function, and ask first.
- T-0096 already prints VA1 and VA2 in plain form, with today's set. A reason of L2 that begins with `analyze: ` stays plain (X9) and is never relayed text (X10). The wider set reaches them through `plainForm`; E8 tests that with U+202E and U+2028.
- Closes N25 and G8: the whole root suite in a range with its own challenges.
- Keygen's `[<slug>] ` needs a case with a challenge whose folder name holds a control character, at every place that prints it, `refuseChallenge` in `scripts/challenge-keygen.ts` included. That one prints plain form since T-0101, and no test held it until this ticket; every prefix has a case now (`terminal-output.test.ts`).
- create-wxl's own suite holds E6 and E13; the root suite holds E17, because a range has no `create-wxl/`.

## Stage 8

Surface and runs (`traceability.md`, "Stage 8"): commands, output kept in files and compared as bytes: E8 for every exit, E10, E13 with the packed create-wxl. The joined emoji of E3 in a challenge's title, through `challenge:analyze`

RP0 applies (`scripts/`, `tests/`, `create-wxl/`).

## Test plan (stage 5)

`docs/reviews/test-plan-T-0097.md`, version 2, approved by the committee's twenty-sixth resolution (OQ-041). Measurements: `review/measure-T-0097.md`; questions: `review/T-0097-questions.md`.

## Coverage report (stage 5)

Statement coverage was not measured. Every call that escapes or relays a value was taken out once, and 43 more mutations were written by hand; each is listed with the case that noticed it, or with the reason that no output differs (nine such reasons were wrong until the twenty-eighth resolution), in `.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md`.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| the set and the forms (A1–A5) | `layout-error.test.ts`, `escaping.test.mjs`, `fork-init.test.ts` | every code point; not measured by line | E1–E7, E15, E17; AC-14 | a newer Unicode than the Node that runs |
| create-wxl (B1–B3) | `escaping`, `bin`, `failures`, `publish`, `upgrade-move-report` | not measured | E8, E13, E14; AC-15, AC-17 | a site name with U+00AD cannot be written: the engine refuses it |
| `fork:init` (C1–C4) | `fork-init.test.ts` | not measured | E8, E9; AC-15 | — |
| the YAML calls (D1, D2) | `yaml-calls.test.ts`, `terminal-output.test.ts`, `challenge-data-loaders.test.ts` | not measured | E10, E11, E18; AC-16 | the site's build prints through VitePress |
| the commands (D3–D15) | `terminal-output.test.ts`, and the unit tests beside it | not measured | E8, E12, E19, E20; AC-15 | L3 and L4 with their real children; Windows |
| the site's messages (D16) | `plugin`, `source-layout`, `home-links`, `primary-folder-links`, `primary-locale`, `config-base` | not measured | E8; AC-15 | the stack VitePress prints around them |
| the hook (E-1–E-5) | `pre-commit-sh.test.ts`, `redirects.test.ts` | not measured | E16; AC-15 | a name that is not UTF-8 under the real hook runs on Linux only |
| git's rules (F1) | `create-challenge-run`, `challenge-validate` | not measured | N25; AC-4, AC-14 | — |
| a range (F2) | the whole root suite, by `review/stage-8-T-0097.md` | — | G8; AC-1 | — |

## Records

- Stage 6: `.proj.specs/0012-links-names-and-consent/review/code-review-T-0097.md`.
- Stage 7: `review/security-T-0097.md`; one exit that this ticket had missed (C1), fixed.
- Stage 8: `review/stage-8-T-0097.md`, with its scripts; before and after: `review/compare-T-0097.py`.

## 給使用者（zh-TW）

**老師現在會遇到什麼**：題目名稱、標題或說明頁裡藏了看不見的控制字元時，工具會原樣印到終端機，可以改掉視窗標題、蓋掉警告，或把檔名倒過來。說明頁裡的一行字還可以寫得像 hook 的成功訊息。

**做完之後**：這類字元會寫成 `\u202e` 這種樣子，從別處轉送來的每一行前面都有 `  | ` 標記。一般的中文、引號與常見的 emoji 照舊；少數旗幟 emoji 會變成代碼。學生看不到差別。

**排程**：等 T-0094、T-0095、T-0096 都落地，因為它們會新增要印的訊息。這是一般的強化，不是安全漏洞的修補。

## Comments

### 2026-12-30 — 落地

- **合併**：[PR #154](https://github.com/BrowserLaboratory/wxl-platform/pull/154) 以 squash 合併到 `main`，commit `7ec6e1a7c11722921c274307895b10d3aa1dc5bd`，時間 2026-12-30T11:14:46Z，由 master 代為合併（master session 轉述）。
- **tree 比對**（這個 session 核對）：核准的 head 是 `3e16d2a`，它和 `7ec6e1a` 的 tree 都是 `9501b31076e50e9f21235ea29882fac97c45fe9c`。
- **CI**：`3e16d2a` 的 10 項檢查全部通過（run 52736966441）。`test` 是 9,369 通過、11 略過、0 失敗；其中 hook 570 案略過 9 案。Windows job 只跑它指名的檔案，不含 hook 與 `terminal-output.test.ts`。
- **這個 session 在 `3e16d2a` 跑的**：根目錄（不含 hook）8,803 通過、7 略過；create-wxl 1,497 通過、2 略過；hook 567 案全部通過；都是 0 失敗。
- **master 的獨立核對**（master session 轉述）：
  - `5dc8b4e`：根目錄（不含 hook）執行 8,796 案、略過 7 案，第一次有 2 案在高負載下逾時（keygen 的 payload 檢查、`source-ref-commands` 的 flag 在 `src/` 外），那兩個檔案單獨重跑 153 案全過；create-wxl 1,497 過、2 略過；hook 567 案全過、3 略過。另寫 15 種 mutation，14 種變紅、1 種存活：hook 的 `list_removed` 失敗之後不停下。
  - `3e16d2a`：讀過兩個 head 之間的產品、測試與規格 diff，第二十八次決議的五項都有做。重跑改到的測試檔，2,588 過、1 略過；hook 的 HK4、L35、H26、H50 共 107 過。上面那種存活的，以及把 `challenge:verify` 的 `plainForm` 放回去，現在都變紅。這個 head 沒有由 master 重跑整套。
- **委員會**：第二十六、二十七次會議定案範圍與規則（`committee/session26/`、`committee/session27/`）；第二十八次會議審這個 PR，沒有找到產品缺陷，合併前的五項都已完成（`committee/session28/decision-28.md`）。
- **覆蓋報告**：上面「Coverage report」不變。mutation 清單 238 列：214 列變紅、23 列同義、1 列的呼叫已拿掉。大部分的列是在 `347c197` 跑的，之後沒有重跑，清單裡有寫明。
- **第 8 階段**：指令、commit 與建置在 `e5856ed` 做的，E9 的前後對照在 `b80c586` 重跑。`e5856ed` 之後，產品程式只改了 `challenge:verify --json` 的 L4 理由，由單元測試涵蓋，見 `review/stage-8-T-0097.md`。
- **沒有驗證**：L3、L4 的真實子行程；Windows 上的 hook。
- **規格**：第 15 版隨這個 PR 落地。
- **接下去的事**：T-0098 的前置都已落地，可以開始。候選事項與發布說明要寫的事在 `candidate-tickets.md`。
- **回顧時要帶的事**（作者列的，結案時由 master 取捨）：
  - **作者把 9 種 mutation 誤判成「同義」**，清單寫成「沒有存活」，由第二十八次會議查出來。8 種只是缺案例；第 119 種是真的錯：`--json` 讀回來的是代碼。誤判的原因相同：看到外層會再跳脫一次，就認定輸出不會變，沒有試換行、TAB、`--json` 與去掉頭尾空白之前的原值。T-0100 也有過一次。「同義」要當成要證明的主張，不是測試沒有變紅時的說明。
  - 其中第 2 種，有一次執行其實是紅的，後來憑推論改成同義而沒有重跑。清單上的判定只能來自執行。
  - hook 的迴圈用 `|| break` 會以 0 結束，可能弄丟 stash entry。原本的案例結果碼早就是 1，抓不到；master 找到的存活也是同一種情形。測失敗的路徑時，要讓那個失敗是唯一的失敗。
  - 安全審查找到一個漏掉的出口（C1）：鍵名經由 V8 自己組的錯誤訊息印出來。盤點出口時只看自己的程式印什麼不夠，還要看平台的訊息會帶出什麼。
  - 核准的 test plan 沒有列全會變紅的既有測試，實作時又追加改寫 5 個案例，問了兩次（其中一次開了委員會）。量測時先把新的做法套上去跑整套，可以一次列完。
  - commit 沒有照第二十六次決議的條件 8 切開，因為同一批檔案交錯修改。會 squash，照實記錄。
- 票改為 `done`。
