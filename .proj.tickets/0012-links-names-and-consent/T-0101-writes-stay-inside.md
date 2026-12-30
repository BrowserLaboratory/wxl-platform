---
id: T-0101
title: "A file that is written is not written through a link"
epic: 0012-links-names-and-consent
status: review
blocked_by: [T-0099]
---

## Context

Keygen writes where a link points. A pull request that puts a link at `platform/public/challenge/<slug>/runtime.wasm`, or at the folder, has any file that the building account may write overwritten with a WASM module as soon as `pnpm build` or `pnpm dev` runs; the layout check does not look at `platform/public/`. `challenge:retype` does the same with the app and the declaration. None of it is new; T-0099's security review found the first case, and the committee's review of its pull request the others.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`; the committee's twenty-first resolution, W1 and condition 8 (`committee/session21/decision-21.md`). Rows: N52, N53.

## Deliverable

Keygen, `create:challenge` and `challenge:retype` refuse, before they write, when a path they write, or a folder above it in the range, is a link or anything else ADR-0011 does not let through. What is outside is not touched. Of `pnpm build` this covers the keygen step only: `wasm-pack` and VitePress are not covered, and TB1 says so (the committee's twenty-second resolution).

## Files

- `scripts/challenge-keygen.ts`, `scripts/challenge-retype.ts`, `scripts/create-challenge.ts`; one look at the path for all, in `scripts/challenge-utils.ts`; their tests; `.github/workflows/quality-gates.yml` (one more file in the Windows job).
- `traceability.md` and both spec files: "Canonical strings" once the words are settled, TB1.

## Acceptance criteria

- [x] AC-26: N52, N53 as `traceability.md` states (closed here)

## Notes

- **The words are settled by the committee** (由委員會定稿). Send a draft first; nothing drafted goes into the spec as if it were settled.
- Where keygen writes, each measured by opus on a throwaway clone (macOS):
  - `platform/public/challenge/<slug>/runtime.wasm` a link, to a file that is there or to a name that is not yet: overwritten or created, `[done]` printed;
  - `platform/public/challenge/<slug>` a link: written into the folder outside;
  - `.vitepress/wasm/template.wasm` a link, both by the fallback `copyFileSync` and by `wasm-tools -o`. git ignores that path, but `git add -f` brings it into a pull request;
  - a challenge whose name the layout check passes over, such as `dist`, with `challenge.yaml` a link: the declaration is written back into the file outside. `pnpm build` runs keygen before `redirects:generate`, so the rule on names does not stop it.
- `challenge:retype` (measured by opus; the security review had not listed it): `src/app.py` or `challenge.yaml` a link, and the file outside is changed, exit status 0. It runs no layout check and does not ask `sourceRef` (`scripts/challenge-retype.ts:328,361` at `5b1eb19`). It waits where either is a FIFO (by reading, `:274`, `:311`).
- The way proposed: before writing, `lstat` step by step from the range's root down; when something does not fit, stop before writing there (ADR-0011). Keygen may have made the template anew and done the challenges before.
- **Measure first, then ask the committee whether it belongs here**: whether links in `platform/public/` make a deployment publish files of the building machine, since VitePress copies that folder to its output (opus, inferred); what `wasm-opt` does with a link at the temporary `.opt` file (astra, inferred).
- `create:challenge` runs keygen afterwards and so has the same gap. `generate-redirects`, `create:translation` and `fork:init` were read by three members, who found none of this kind.
- Shares `scripts/challenge-keygen.ts` with T-0097: not side by side. The master session decides which comes first.

## Stage 8

Commands in a terminal, on a throwaway clone: `challenge:keygen`, `create:challenge` and `challenge:retype` on N52 and N53, and `pnpm build` for its keygen step only, what is outside compared by type, mode, bytes, modification time and inode, every FIFO case with a time limit; one built page of an ordinary challenge with its Browser panel open. RP0 applies (`scripts/`, `tests/`).

## Test plan (stage 5)

Settled on 2026-12-30: [`docs/reviews/test-plan-T-0101.md`](../../docs/reviews/test-plan-T-0101.md). Measurements: `review/measure-T-0101.md`; the questions as they were sent: `review/T-0101-questions.md`; the self-check of the spec's changes: `review/disposition-revision-14.md`, all in the epic's spec folder.

## Coverage report (stage 5)

Statement coverage was not measured. 64 mutations were tried, each listed with the case that noticed it in `.proj.specs/0012-links-names-and-consent/review/mutations-T-0101.md`; the numbers below are those of that list. On CI's Linux job (`654ea96`, 63 and 37 cases before the twenty-fourth resolution) all ran; on Windows 35 of the 37, two skipped by name.

| Seam | Tests | Measured coverage | Acceptance criterion | Uncovered, and why |
|---|---|---|---|---|
| the look (F1–F3) | `tests/unit/scripts/write-path.test.ts` | not measured | N52, N53; AC-26 | red first but F3, which holds what was right before; 1–13. A socket and a device go through the same test as a FIFO and have no case |
| the name (F4) | the same | not measured | N53; AC-26 | red first; 14–20. Windows' own aliases (`x.`, `NUL`) stay below `platform/challenge/` |
| keygen (K1–K7) | `tests/unit/scripts/write-path-commands.test.ts` | not measured | N52; AC-26 | red first but K7; 21–35, 53–59, 63. The template and the programs are made by the test, so `.vitepress/wasm/` is not needed, unlike in the plan; the real ones are stage 8's |
| `challenge:retype` (T1–T4) | the same, `challenge-retype-errors.test.ts` | not measured | N53; AC-26 | red first; 36–47, 60–62 |
| `create:challenge` (C1) | the same, `create-challenge-run.test.ts` | not measured | N52; AC-26 | red first; 48–52, 64. 0011 L13's case is rewritten |
| a file that may not be read (U1) | `write-path-commands.test.ts` | not measured | N52, last sentence | holds what is so today |
| wxl-create's new branch | `tests/unit/site/challenge-tools-upstream.test.ts`; agent runs at stage 8 | not measured | N52 | red first. The test holds words; ten runs hold the behaviour, of the English file and one model |
| the Windows job (P1) | `write-path.test.ts`, a step of its own, held by `upstream-only-jobs.test.ts` | not measured | N52, N53 | the three commands on Windows |

Not covered by any test: what the test plan lists under 「不由測試涵蓋」.

## Records

- Stage 6: `.proj.specs/0012-links-names-and-consent/review/code-review-T-0101.md`.
- Stage 7: `review/security-T-0101.md`; no defect in the new code.
- Stage 8: `review/stage-8-T-0101.md`, with its script.

## 給使用者（zh-TW）

**現在會遇到什麼**：別人送來的 PR 如果在建置產物的位置放一個連結，你執行 `pnpm build` 時，工具會沿著連結把你電腦上別的檔案改寫掉。`challenge:retype` 也有同樣的問題。這是以前就有的，不是這個 epic 造成的。

**做完之後**：寫入之前會先看路徑上有沒有連結，有就停下來說明，不會寫到靶場外，也不改那一題；`challenge:keygen` 一次處理多題時，前面的題目可能已經做完。`create:challenge` 與 `challenge:retype` 則是什麼都還沒寫就停下。一般的題目不受影響。

**排程**：在 T-0099 之後、epic 結案之前；不和 T-0097 同時進行。

## Comments

**2026-12-29**：由委員會第二十一次會議決定在 epic 0012 內另開（W1，4：0），master 轉述。

**2026-12-30**：委員會第二十二次會議定案範圍、Q1–Q8 與字樣（`committee/session22/decision-22.md`）。`wasm-pack` 與 VitePress 的連結不在這張票，也不另開票。

**2026-12-30，第 5 到第 8 階段**：CI 紅過一次，因為既有測試固定了跨平台 job 其中一步的指令，已改成獨立的一步。審查留下的兩件事由委員會第二十四次會議決定（都選 A）並已完成：keygen 建議 `wasm:build` 之前先看它的輸出資料夾；wxl-create 遇到路徑被擋時照訊息停下，agent 執行 21 次沒有違反。
