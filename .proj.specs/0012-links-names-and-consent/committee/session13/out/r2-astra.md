> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| V1 | **這張票修** | 無法確定逐字路徑的結果時應回報「無法判斷」，不能回報 `clear`；完整查詢方案與呼叫上限可另議。 | `scripts/ask-git.ts:192–204`；`tests/unit/scripts/ask-git.test.ts:230–237` 明列誤判案例。 |
| V2 | **這張票修** | 三種漏驗應由 index 路徑、mode 與觸發條件補齊，Quality Gates 的 validate 排在 keygen 後面，不能當作先行保護。 | `scripts/challenge-lint-staged.ts:59–75`；`scripts/pre-commit.sh:589–591`；`.github/workflows/quality-gates.yml:113–120`（靜態推論）。 |
| V3 | **另開票** | 應涵蓋整個 hook 的 git 啟動方式，單修讀 index 的呼叫仍留下相同問題。 | `scripts/challenge-numbers.ts:61–72`；`scripts/pre-commit.sh:443,454,589–591`。 |
| V4 | **epic 0012 內完成** | 另立票限制 `app`／`flag` 的路徑範圍，並列為 epic 結案條件，因為舊檢查仍可能讀取範圍外的檔案。 | `scripts/challenge-validate.ts:225–230,400–416`（靜態推論）。 |
| V5 | **這張票修** | `hiddenLinks` 必須在格式化前合併，讓排序、十個路徑上限及剩餘數量一起計算。 | `scripts/challenge-lint-staged.ts:155–160`；`scripts/challenge-validate.ts:254–269`（靜態推論）。 |
| V6 | **不處理** | 已確實拒絕，符合第十二次決議條件 7；這個情境少印 `name` 不構成合併障礙。 | `scripts/challenge-lint-staged.ts:138–143`；`.proj.specs/0012-links-names-and-consent/committee/session12/decision-12.md:23`。 |
| V7 | **這張票修** | 無法檢查不等於損壞，應保留未知狀態，取消無法確認時的移除建議。 | `scripts/ask-git.ts:184–188,232–237`；`tests/unit/scripts/ask-git.test.ts:350–354` 目前反而要求修復句。 |
| V8 | **這張票修** | 環境另指定 repository 時，失敗訊息應保留 git 原文，不能依目前資料夾的 `.git` 猜測故障對象或建議 `git init`。 | `scripts/ask-git.ts:168,184–188,212–215,232–240,281–283`（靜態推論）。 |
| V9 | **這張票修** | 清除這四個 pathspec 環境變數並補案例，同時保留 hook 所需的 index 設定。 | `scripts/ask-git.ts:165–175` 原樣繼承；`scripts/pre-commit.sh:99–102` 已有相同處理。 |
| V10 | **這張票修** | 補兩次呼叫的預設參數斷言；現有測試已有終止行為保障，但未固定十秒與 64 MiB 的預設值。 | `scripts/ask-git.ts:161–175,205`；`tests/unit/scripts/ask-git.test.ts:441–450,480–483`。 |
| V11 | **這張票修** | **成立**：L1 沒有版面檢查，預檢只看題目資料夾與宣告檔本身，未阻擋上層連結，應在讀宣告前補齊。 | `scripts/challenge-verify.ts:291–299`；`scripts/challenge-validate.ts:249–251,332`；`.vitepress/challenge/declaration.ts:63–67`（靜態推論，未實測）。 |
| V12 | **這張票修** | **成立**：FIFO 被歸為 `there` 後直接同步讀取，可能無限等待，應先確認是一般檔案；git 的時限管不到這次讀取。 | `scripts/challenge-validate.ts:162–168,197–208,372`；後段 `474–476` 也沒有型別防護（靜態推論，未實測）。 |
| V13 | **這張票修** | 補最終修正 head 的真實 hook 操作紀錄，至少涵蓋本輪改動與正常放行情境。 | `.proj.specs/0012-links-names-and-consent/review/stage-8-T-0094.md:3`；`.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md:238` 明載未重做。 |
| TQ12 | **A** | 第三句維持既有判定範圍與 N22、N43 契約，未知說法仍回報失敗並保留原文，無須把所有 128 都判為損壞。 | `scripts/ask-git.ts:53,232–240`；`tests/unit/scripts/ask-git.test.ts:486–490`；`.proj.specs/0012-links-names-and-consent/review/T-0094-questions-4.md:5–8`。 |

照我的票，PR #141 合併前須完成 **V1、V2、V5、V7～V13 的修正與對應驗證**、保留 **TQ12 A**，並建立 V3、V4 的追蹤票；V4 須於 epic 0012 結案前完成。