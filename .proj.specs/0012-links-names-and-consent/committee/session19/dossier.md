# Epic 0012 委員會：第十九次會議（T-0095 的 PR #145：四項已知限制、合併前的審查）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0095 的 PR #145（4e05eda，已轉 ready）；PR 描述另存在副本根目錄的 `PR-145-BODY.md`。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

票 T-0095：`fork:init` 指名每個不能用的路徑、什麼都不改，預覽列出會建立、改寫、刪除什麼；hook 同樣拒絕連結，任何接得住的失敗出口都不弄丟 `_redirects` 的舊版與新版。「hook 認不出自己的 stash entry」（HK9）已由第十七次決議移到 T-0100，不在這個 PR。

## 先讀
- `PR-145-BODY.md`（「待委員會決定」「已知未修與沒有涵蓋」）
- `.proj.specs/0012-links-names-and-consent/committee/session15/decision-15.md`、`session16/decision-16.md`、`session17/decision-17.md`（這張票的三次決議）
- `docs/reviews/test-plan-T-0095.md`（第 4 版）、`.proj.specs/0012-links-names-and-consent/review/code-review-T-0095.md`、`review/security-T-0095.md`、`review/stage-8-T-0095.md`、`review/disposition-revision-10.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D8、D11、D13、D28、HK1–HK9、L1–L35、P1–P12、FL1、TB1
- 程式相對於 main 的改動：`git diff 8e93f13 -- scripts`（`scripts/fork-init.ts`、`scripts/pre-commit.sh`、`scripts/generate-redirects.ts`）

## 要決定的事
作者自行列為已知限制的四項，逐項投「接受為已知限制／在這張票修／另開票或交給哪一張票」：
- **K1**：`fork:init` 寫到一半失敗時，結果物件的 `actions` 是空的，雖然先寫的檔案已經改了。規格沒說；命令列看不到差別。
- **K2**：`_redirects` 的權限有 setuid／setgid（`S`）或 sticky（`T`）位元時補不回去，會印 HK3 的權限那一句。
- **K3**：`TMPDIR` 不是合法的 UTF-8 時，印出的備份路徑會不對。
- **K4**：檢查之後 `_redirects` 被換成 FIFO 時，hook 會卡住，只能用 SIGKILL 結束；TB1 只寫了連結。

合併前的審查：
- **R1**：三次決議的條件有沒有落實（只列有問題的：哪一次的哪一條、缺什麼、在哪裡）。特別看：第十五次條件 1（兩版都不得無聲消失、寫入前另存）、條件 2（QUIT、PIPE，印訊息失敗不打斷善後）、條件 4（假 git 真的被呼叫）、條件 5（快照）、條件 6（清單以實際差異核對）；第十七次的定稿字樣是否逐字進了程式（不只是規格），HK9、`taken` 是否真的整組拿掉。
- **R2**：程式有沒有：規格寫了沒做到的；會經連結寫到或刪到靶場外的路徑；會讓老師的 commit 被無故擋下的路徑；任何出口讓 `_redirects`、stash 或 index 處於沒人知道的狀態；訊息說了不知道的事。
- **R3**：作者回報重審抓到「刪 stash entry 前少確認一次 id，可能刪到別人的」，已修。請讀修正後的那一段，確認刪除之前確實比對了 id，以及清單在比對與刪除之間變動時會怎樣。
- **R4**：重審與第 7 階段之後的 commit（到 `f218dcb`）只有作者自己看過。請讀 `git log --oneline 8e93f13..HEAD` 找出那幾個 commit，讀它們的 diff，有沒有需要退回的。
- **R5**：測試守不住的寫錯方式，至少兩種你認為最危險的 mutation。

## 請交的回覆
台灣繁體中文，精簡。一張表 K1～K4 各一列：**票**、一句理由、證據（檔案行號，推論請標明）。R1～R5 各列問題清單（嚴重度高／中／低、位置、理由；沒有就寫「沒有發現」）。最後一句：PR #145 可以合併／改哪幾項之後可以。只輸出回覆本身。
