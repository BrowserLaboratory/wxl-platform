---
id: T-0101
title: "A file that is written is not written through a link"
epic: 0012-links-names-and-consent
status: processing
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

- [ ] AC-26: N52, N53 as `traceability.md` states (closed here)

## Notes

- **The words are settled by the committee** (由委員會定稿). Send a draft first; nothing drafted goes into the spec as if it were settled.
- Where keygen writes, each measured by opus on a throwaway clone (macOS):
  - `platform/public/challenge/<slug>/runtime.wasm` a link, to a file that is there or to a name that is not yet: overwritten or created, `[done]` printed;
  - `platform/public/challenge/<slug>` a link: written into the folder outside;
  - `.vitepress/wasm/template.wasm` a link, both by the fallback `copyFileSync` and by `wasm-tools -o`. git ignores that path, but `git add -f` brings it into a pull request;
  - a challenge whose name the layout check passes over, such as `dist`, with `challenge.yaml` a link: the declaration is written back into the file outside. `pnpm build` runs keygen before `redirects:generate`, so the rule on names does not stop it.
- `challenge:retype` (measured by opus; the security review had not listed it): `src/app.py` or `challenge.yaml` a link, and the file outside is changed, exit status 0. It runs no layout check and does not ask `sourceRef` (`scripts/challenge-retype.ts:328,361` at `5b1eb19`). It waits where either is a FIFO (by reading, `:274`, `:311`).
- The way proposed: before writing, `lstat` step by step from the range's root down; when something does not fit, stop and write nothing (ADR-0011).
- **Measure first, then ask the committee whether it belongs here**: whether links in `platform/public/` make a deployment publish files of the building machine, since VitePress copies that folder to its output (opus, inferred); what `wasm-opt` does with a link at the temporary `.opt` file (astra, inferred).
- `create:challenge` runs keygen afterwards and so has the same gap. `generate-redirects`, `create:translation` and `fork:init` were read by three members, who found none of this kind.
- Shares `scripts/challenge-keygen.ts` with T-0097: not side by side. The master session decides which comes first.

## Stage 8

Commands in a terminal, on a throwaway clone: `challenge:keygen`, `create:challenge` and `challenge:retype` on N52 and N53, and `pnpm build` for its keygen step only, what is outside compared by type, mode, bytes, modification time and inode, every FIFO case with a time limit; one built page of an ordinary challenge with its Browser panel open. RP0 applies (`scripts/`, `tests/`).

## Test plan (stage 5)

Revised for the twenty-second resolution, waiting for the master session's check: [`docs/reviews/test-plan-T-0101.md`](../../docs/reviews/test-plan-T-0101.md). Measurements: `review/measure-T-0101.md`; the questions as they were sent: `review/T-0101-questions.md`; the self-check of the spec's changes: `review/disposition-T-0101.md`, all in the epic's spec folder.

## 給使用者（zh-TW）

**現在會遇到什麼**：別人送來的 PR 如果在建置產物的位置放一個連結，你執行 `pnpm build` 時，工具會沿著連結把你電腦上別的檔案改寫掉。`challenge:retype` 也有同樣的問題。這是以前就有的，不是這個 epic 造成的。

**做完之後**：寫入之前會先看路徑上有沒有連結，有就停下來說明，什麼都不寫。一般的題目不受影響。

**排程**：在 T-0099 之後、epic 結案之前；不和 T-0097 同時進行。

## Comments

**2026-12-29**：由委員會第二十一次會議決定在 epic 0012 內另開（W1，4：0），master 轉述。

**2026-12-30**：委員會第二十二次會議定案範圍、Q1–Q8 與字樣（`committee/session22/decision-22.md`）。`wasm-pack` 與 VitePress 的連結不在這張票，也不另開票。
