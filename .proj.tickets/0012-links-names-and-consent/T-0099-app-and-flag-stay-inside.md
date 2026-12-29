---
id: T-0099
title: "An app or a flag stays inside the challenge"
epic: 0012-links-names-and-consent
status: processing
blocked_by: [T-0094, T-0096]
---

## Context

A declaration's `app` and `flag` may point anywhere: `app: ../../../secret.py`, or an absolute path. Validation only looks whether the file is there, and keygen packs it into the challenge's public WASM, so a pull request could publish a file of the machine that builds it. L1 and the hook follow a link at `platform/challenge`, because they have no layout check, and validation waits for ever where `.fsignore` or the flag is a FIFO. None of the three is new; T-0094's security review and the committee's review of its pull request found them.

Spec: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, revision 12; the committee's thirteenth resolution, V4, V11 and V12 (`committee/session13/decision-13.md`, condition 7), and its twentieth (`committee/session20/decision-20.md`: TQ17–TQ24, the texts and twelve conditions). Rows: N49–N51.

## Deliverable

A challenge whose app or flag is not a regular file under its own `src/` is refused with the reason, by every tool that would read it, before it is read. Validation never reads behind a linked folder and never waits.

## Files

- One rule for both references, used by `scripts/challenge-validate.ts`, `challenge-analyze.ts` and `challenge-keygen.ts`; `.vitepress/challenge/config.ts` if the rule belongs to the declaration; `challenge-verify.ts` or `challenge-lint-staged.ts` for the folders above a challenge; their tests.
- `traceability.md` and both spec files (N45, "source files", the known limits of N33); README, if it says where an app may be.

## Acceptance criteria

- [ ] AC-24: N49–N51 as `traceability.md` states (closed here)

## Notes

- First look for ranges that use such a path on purpose. Upstream's four challenges have `app: app.py` and no `flag` (2026-12-29).
- N45 is T-0094's row and says that such a file is left alone; its other half ("not looked at by D21") is T-0096's. This ticket rewrites the row. T-0094's sentence `git ignores none of its files` is then no longer too wide for such a challenge.
- For the folders above a challenge: calling `checkSourceLayout` from L1 would make today's L1 tests meet PL-E10, because their fixtures have no home page (neon, by reading).
- With git, L1 fails today at such a link with git's own words; without git it passes (opus, measured). A FIFO at `src/.fsignore` or at the flag blocks `readFileSync` on the merge base `efd25c3` too (opus, measured).
- From T-0096 (the committee's eighteenth resolution, `committee/session18/decision-18.md`, Q5a and Q5c): N51 has to cover `challenge:analyze` and `--layers L2` run by itself, which do not pass through L1 and now read `src/.fsignore`; one that is a FIFO keeps them waiting.
- From the same: one path has one spelling. On a file system that ignores letter case, `app: App.py` for `app.py` is analysed and packed twice; so is an `app` whose name holds a backslash (measured). An ordinary file `a\b.txt` is counted once and printed as `a/b.txt`, which does not exist (measured); beside a real `a/b.txt` the sets of the analysis and of keygen differ (astra, by reading).
- Shares files with T-0097: not side by side. Whichever comes second prints the other's texts escaped.

- `tests/pre-commit-sh.test.ts` has one case to rewrite (the twentieth resolution, condition 12). A commit that stages only a new link above the challenges is T-0100's (condition 11).
- For the release notes: the list in the test plan, `challenge:keygen <slug> --force` for a challenge that used a link among it.

## Stage 8

Commands in a terminal, on a throwaway clone: `challenge:validate`, `challenge:verify`, `challenge:keygen`, `pnpm build` and a real `git commit` on N49–N51, every FIFO case with a time limit; one built page of an ordinary challenge with its Browser panel open. RP0 applies (`scripts/`, `tests/`).

## Test plan (stage 5)

[`docs/reviews/test-plan-T-0099.md`](../../docs/reviews/test-plan-T-0099.md), second version, after the committee's twentieth resolution on TQ17–TQ24 ([`review/T-0099-questions.md`](../../.proj.specs/0012-links-names-and-consent/review/T-0099-questions.md)); settled once the master session has compared the texts. Measurements: [`review/measure-T-0099.md`](../../.proj.specs/0012-links-names-and-consent/review/measure-T-0099.md).

## 給使用者（zh-TW）

**現在會遇到什麼**：題目宣告裡的 `app` 和 `flag` 可以寫成題目資料夾以外的路徑。別人送來的 PR 可以藉此把建置機器上的檔案打包進公開的網站。另外，有些特殊的檔案或連結會讓檢查卡住，或讀到題目以外的地方。

**做完之後**：`app` 和 `flag` 只能是題目自己 `src/` 裡的一般檔案，否則檢查、分析與打包都會拒絕並說明原因。一般的題目不受影響。

**排程**：在 T-0096 之後、epic 結案之前。

## Comments

**2026-12-29**：由委員會第十三次會議決定在 epic 0012 內另開（V4 為 5：0，V11、V12 併入為 4：1），master 轉述。
