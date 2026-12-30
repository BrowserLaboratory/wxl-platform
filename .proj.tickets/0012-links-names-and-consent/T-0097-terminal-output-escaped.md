---
id: T-0097
title: "What a tool prints from a file is escaped at every exit"
epic: 0012-links-names-and-consent
status: review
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
