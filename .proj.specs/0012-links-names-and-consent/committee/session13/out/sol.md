> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

## K1～K4

**K1｜票：在這張票修。** 先用真 Git 驗證逐字路徑查詢，包括 `GIT_LITERAL_PATHSPECS=1` 是否有效；若仍無法確定，遇到含 pathspec 特殊字元的檔名就回報無法判定，不得回報「沒有忽略」。老師目前可能看到綠燈，但本機會打包、CI 卻拿不到該檔案；現有測試還把這個錯誤答案固定下來。**證據：**`scripts/ask-git.ts:190-202`、`tests/unit/scripts/ask-git.test.ts:230-237`、`.proj.specs/0012-links-names-and-consent/traceability.md:181`。

**K2｜票：在這張票修三種情況。** 以 index 模式辨識 `dist` gitlink、語系說明頁資料夾的型別變更，以及 `core.symlinks=false` 下 staged 的 `src/` 連結；保留既定的 `index.md` 型別變更例外。老師現在可能順利 commit，直到 CI 才得知有問題；而未初始化的 `dist` gitlink 沒有 `challenge.yaml` 時，建置是否真會以 NM5 擋下也尚未證實（讀碼推論）。**證據：**`scripts/pre-commit.sh:589-598`、`scripts/challenge-numbers.ts:70-73,112-122`、`scripts/challenge-lint-staged.ts:71-75`、`scripts/generate-redirects.ts:313-320`、`traceability.md:455`。

**K3｜票：另開票，涵蓋 hook、產生器及其他既有的裸名 Git 呼叫。** R13 明定只保護新的問 git 呼叫，不能把本票的 `askGit` 保護說成整個 hook 都有。老師在特定 Windows 搜尋路徑條件下，仍可能執行到靶場提供的程式；此風險是讀碼推論，尚無 Windows 實測。**證據：**`scripts/challenge-numbers.ts:61-72`、`traceability.md:94,395,399`、`.proj.specs/0012-links-names-and-consent/committee/session4/decision-4.md:11`。

**K4｜票：另開票，於 epic 結案前完成。** 範圍須同時約束宣告、驗證、分析與 keygen 對 `app`／`flag` 的路徑，且在讀取前拒絕出界參照；只做結案安全分析不會阻止讀檔。老師驗證時可能看到 `git` 通過，建置卻讀取靶場外的檔案，並把外部 `app` 內容放進公開產物。**證據：**`.vitepress/challenge/config.ts:83-97`、`scripts/challenge-validate.ts:225-230,390-416`、`scripts/challenge-keygen.ts:633-666,681-683`、`traceability.md:467`。

## `79e1eca` 的審查

`.git:1` 指向本資料夾外的 worktree Git 目錄；在指定的讀取範圍內，這不是可獨立核對 commit diff 的副本。以下依 `disposition-T-0094.md:65-75`、第二輪審查與現碼比對：

- **中｜`scripts/challenge-lint-staged.ts:135-143`：**磁碟上看不出的宣告資料夾連結會直接產生 `git` 錯誤並跳過 `fullValidate`，因此無效 slug 的 `name` 錯誤消失；違反第十二次決議要求的 `name`、`git` 兩項。現有案例只用有效名稱 `s`、`t`（`tests/challenge-lint-staged.test.ts:281-293`）。
- **低｜`scripts/challenge-lint-staged.ts:138,155-163`：**把隱藏連結文字加在已完成的 `gitCheck` 訊息前，可能使合計指名超過十條，或打亂連結排序；`gitCheck` 的十條額度並未計入它（`scripts/challenge-validate.ts:263-269`；`traceability.md:214`）。此為讀碼推論。

第 8 階段紀錄的 HEAD 仍是 `c3fd447`（`review/stage-8-T-0094.md:3`），不涵蓋這次 hook 修正；須補目前版本的真實 hook 操作證據。

## 安全邊界的實作

1. **高｜可能執行靶場程式（推論）：**`askGit` 以外的 index 查詢仍用裸名 `git`，沒有相同的執行檔選取保護；見 `scripts/challenge-numbers.ts:61-72`、`scripts/challenge-lint-staged.ts:191,200`。TB5 已揭露範圍，並未消除風險（`traceability.md:399`）。
2. **高｜可能讀到靶場外：**檢查只看題目自己的資料夾與宣告檔；若上層 `platform/challenge` 是連結，L1 可沿它讀宣告，不經 CLI 的版面檢查（讀碼推論）。見 `scripts/challenge-validate.ts:237-252,323-332`、`.vitepress/challenge/declaration.ts:63-69`、`scripts/challenge-verify.ts:291-299`；這與 D7 的不穿越連結承諾相衝（`traceability.md:54`）。
3. **高｜讀取與打包出界內容：**K4 的 `app`／`flag` 出界路徑不交給 git，卻仍可通過存在檢查；keygen 直接讀取，`app` 內容進入 WASM（`scripts/challenge-validate.ts:225-230,390-416,510-511`；`scripts/challenge-keygen.ts:633-666,681-683`）。因此「git ignores none of its files」不足以表示這些路徑已受檢查。
4. **高｜老師可能無法使用（讀碼推論）：**一般 FIFO 形式的 `.fsignore` 被當成「存在」並直接 `readFileSync`；Git 的十秒時限管不到這次讀取（`scripts/challenge-validate.ts:161-168,197-213`；`scripts/ask-git.ts:163-173`）。Git 子行程的逾時、輸出超限、訊號判斷順序則符合規格（`scripts/ask-git.ts:219-225`；`traceability.md:150-154`）。
5. **中｜特定檔名會說錯：**K1 的樣式檔名可被解作 pathspec，結束碼 1 隨即變成 `clear`；見 `scripts/ask-git.ts:190-202`、`tests/unit/scripts/ask-git.test.ts:230-237`。
6. **中｜規格所列檢查未做全：**`79e1eca` 對隱藏宣告連結的提早返回漏了 `name`，且隱藏連結未納入 GI4 的十條額度；見 `scripts/challenge-lint-staged.ts:135-143,155-163`、`traceability.md:54,214`。
7. **中｜訊息宣稱未知狀態：**根目錄 `.git` 的 `lstat` 若失敗，程式把狀態歸入 `other`，仍可能輸出「這個 `.git` 不是可用 repository」，但此時尚不能確認它存在；測試也期待這句話。應把「存在但損壞」與「無法判定」分開。見 `scripts/ask-git.ts:182-188,230-235`、`tests/unit/scripts/ask-git.test.ts:350-354`、`docs/adr/0011-cannot-tell-means-refuse.md:10-13`。
8. **低｜兩個危險 mutation 的測試缺口（讀碼推論）：**若對含樣式字元的路徑一律回 `clear`，K1 案例仍會綠，因它明確期待 `CLEAR`（`tests/unit/scripts/ask-git.test.ts:230-237`）。若隱藏宣告連結只印 `git`、漏跑名稱檢查，現有 `s`／`t` 案例也不會紅；現碼正有此缺口（`tests/challenge-lint-staged.test.ts:281-293`；`scripts/challenge-lint-staged.ts:139-143`）。

## 這個 PR 能不能合併

**修掉 K1、K2、`79e1eca` 的兩處落差、上層連結與不實的 `.git` 訊息，並補目前版本的第 8 階段證據後可以；K3、K4 與 FIFO 須另票在 epic 結案前處理。**