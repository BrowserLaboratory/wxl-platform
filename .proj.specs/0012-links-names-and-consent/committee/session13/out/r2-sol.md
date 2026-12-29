> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

| 項 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| V1 | 另開票 | 誤判已有實測；候選修法仍須驗證組合行為並修改最多兩次 Git 呼叫的規格。 | `tests/unit/scripts/ask-git.test.ts:230-236`；`.proj.specs/0012-links-names-and-consent/traceability.md:142,181` |
| V2 | 接受 | 三項缺口已列為限制，但文件須明指由 **Quality Gates** 驗證；部署範本只跑 `pnpm build`。 | `.proj.specs/0012-links-names-and-consent/traceability.md:455`；`.github/workflows/quality-gates.yml:113-120`；`scripts/templates/deploy.yml.template:103` |
| V3 | 另開票 | index 查詢與既有 hook 都用裸名 `git`，應整體處理。 | `scripts/challenge-numbers.ts:61-72`；`scripts/pre-commit.sh:589-612` |
| V4 | epic 0012 內完成 | `keygen` 可讀取 `src/` 外的 app／flag；應另立 ticket，於本 epic 結案及發布前處理。 | `scripts/challenge-keygen.ts:633-666,681-683`（讀碼推論）；`.proj.specs/0012-links-names-and-consent/review/security-T-0094.md:29` |
| V5 | 這張票修 | `hiddenLinks` 在 GI4 截斷後才加入，十筆上限與餘數可能錯誤。 | `scripts/challenge-lint-staged.ts:138-160`；`scripts/challenge-validate.ts:254-270`（讀碼推論） |
| V6 | 不處理 | 雖略過 `name`，該分支已拒絕；N33 對這種隱藏宣告連結明定不再說其他項目。 | `scripts/challenge-lint-staged.ts:134-143`；`.proj.specs/0012-links-names-and-consent/traceability.md:455`；`.proj.specs/0012-links-names-and-consent/committee/session12/decision-12.md:23` |
| V7 | 這張票修 | `lstat` 的 EIO 不能證明 `.git` 損壞，不應建議移除。 | `scripts/ask-git.ts:184-189,232-237`；`tests/unit/scripts/ask-git.test.ts:350-354`（注入案例） |
| V8 | 這張票修 | `GIT_DIR` 實測使 `git init` 無法改變 Git 所選的 repository；繼承環境時須避免怪錯對象。 | `scripts/ask-git.ts:168,212-240`；`.proj.specs/0012-links-names-and-consent/review/measure-git-answers.md:321-336`（`GIT_WORK_TREE` 部分為推論） |
| V9 | 另開票 | 四種 pathspec 變數會讓直接呼叫安全地拒絕，屬可用性缺口；hook 已清除它們。 | `scripts/ask-git.ts:165-175,192-215`；`scripts/pre-commit.sh:99-102`（結束碼 128 據第一輪實測） |
| V10 | 這張票修 | 應以注入 `spawn` 的斷言固定預設十秒、SIGKILL、64 MiB；現有測試主要覆寫時限與容量。 | `scripts/ask-git.ts:44-46,160-175`；`tests/unit/scripts/ask-git.test.ts:441-450,480-483` |
| V11 | 另開票 | 成立：L1 未跑版面檢查，上層連結不在現有預檢範圍，可能經連結讀宣告。 | `scripts/challenge-verify.ts:291-300`；`scripts/challenge-validate.ts:237-252`；`.vitepress/challenge/declaration.ts:63-68`（讀碼推論） |
| V12 | 另開票 | 成立：FIFO 被視為存在，無寫入端時同步讀取會等待；本票已明列此既有行為。 | `scripts/challenge-validate.ts:161-168,197-208`（POSIX 行為推論）；`.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md:122` |
| V13 | 這張票修 | 第 8 階段紀錄只驗到 `c3fd447`，須補最終 head 的真實 hook 操作。 | `.proj.specs/0012-links-names-and-consent/review/stage-8-T-0094.md:3`；`.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md:236-238` |
| TQ12 | A | 精確加入 Git 2.56 的新句，維持 N22、N43 的修復句，也不會把所有 128 誤判為損壞。 | `.proj.specs/0012-links-names-and-consent/review/T-0094-questions-4.md:5-8`；`scripts/ask-git.ts:52-54,232-237`；`tests/unit/scripts/ask-git.test.ts:486-493` |

PR #141 合併前須修完 V5、V7、V8、V10，補正 V2 文件與 V13 最終 head 紀錄，並將 TQ12 的 A 由待追認改為正式規格。