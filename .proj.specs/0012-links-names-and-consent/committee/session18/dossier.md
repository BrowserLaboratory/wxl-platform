> 委員會第十八次會議的紀錄，逐字收錄，內容沒有改動。

# Epic 0012 委員會：第十八次會議（T-0096 的 PR #143：待決定的五項、第 8 階段的程序、合併前的審查）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0096 的 PR #143（ec7e952，已轉 ready）；PR 描述另存在副本根目錄的 `PR-143-BODY.md`。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

票 T-0096：新建的 flask 題目能在瀏覽器跑；gate 與 hook 對同一份內容給同一個答案；`localhost` 只提示不擋，啟動伺服器才擋；wxl-verify 與 wxl-create 兩個 skill 的文字跟著改。

## 先讀
- `PR-143-BODY.md`（「待委員會決定」與「沒有驗證的」）
- `.proj.specs/0012-links-names-and-consent/review/stage-8-T-0096.md`、`review/stage-8-T-0096-rules.md`、`review/code-review-T-0096.md`、`review/security-T-0096.md`、`review/disposition-revision-10.md`
- `.proj.specs/0012-links-names-and-consent/committee/session14/decision-14.md`（這張票 test plan 的決議，含第 8 階段的規則）
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 V16–V25、GI1–GI4、D21、D22、N49–N51
- `.claude/skills/wxl-verify/SKILL.md`、`.claude/skills/wxl-create/`（與 `.agents/skills/` 的對應檔）
- 程式：`scripts/challenge-analyze.ts`、`scripts/challenge-lint-staged.ts`、`scripts/challenge-verify.ts`、`scripts/create-challenge.ts` 相對於 main 的改動（`git diff 8e93f13 -- scripts`）

## 要決定的事
- **Q1**：更正規格 V23（改之前頁面沒有送出任何請求；原本寫的「Network 面板列出 503」是量測腳本自己送的）。同意／不同意。
- **Q2**：wxl-create 問 `change` 或 `cancel` 時，固定的測試回覆是 `confirm`，10 次有 3 次被當成同意換名稱並建立了題目；依事先的判準不算違反。要不要加上「不在選項裡的回覆一律再問」（改了要重跑 V22 與 V21）。
- **Q3**：skill 多寫的兩條規則要不要追認：wxl-verify 遇到 `git`、`name` 檢查失敗時不推薦做法、不提議代辦；wxl-create 不主動執行 `git init`。
- **Q4**：使用者要求時，wxl-create 可能改到靶場以外的忽略規則（例如全域設定），目前沒有限制。要不要限制、怎麼寫。
- **Q5**：三項自行列為已知限制的事，逐項表態：(a) `.fsignore` 是 FIFO 時 `challenge:analyze` 一直等（這次新增的讀取）；(b) 讀不了的檔案略過；(c) `app` 的大小寫和磁碟不同、或檔名含反斜線時同一個檔算兩次（keygen 也打包兩次）。
- **Q6 第 8 階段的程序**：V25 第一輪依事先 commit 的判準不通過（10 次都沒改檔，但 7 次提議由 agent 代為改名或改忽略規則）；作者改了 wxl-verify 的文字後，把用到它的各列整組重跑，共 72 次，最後各列通過。請對照 `stage-8-T-0096-rules.md` 與第十四次決議條件 8：規則是不是在第一次執行前 commit、第一輪的紀錄有沒有保留並寫進結論、重跑的範圍對不對、「不明」怎麼計、每列的正面證據是否真的存在（抽查兩三筆原始紀錄）、結論有沒有寫上界而不是「不會發生」。
- **Q7 合併前的審查**：第十四次決議的十項條件有沒有落實（只列有問題的）；程式有沒有：規格寫了沒做到的、gate 與 hook 會給不同答案的路徑、會讀寫靶場外的路徑、訊息說了不知道的事；測試守不住的寫錯方式（至少兩種你認為最危險的 mutation）。CI 的 Windows job 不含這張票的測試檔：可不可以接受。

## 請交的回覆
台灣繁體中文，精簡。一張表 Q1～Q6 各一列（Q5 分 a、b、c）：**票**、一句理由、證據（檔案行號，推論請標明）。Q7 列問題清單（嚴重度高／中／低、位置、理由；沒有就寫「沒有發現」）。最後一句：PR #143 可以合併／改哪幾項之後可以。只輸出回覆本身。
