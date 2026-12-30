# Epic 0012 委員會：第二十四次會議（T-0101 的 PR #151：待決定的事項、合併前的審查）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本。**只讀檔、不改檔、不連網；可以用唯讀的指令（cat、sed -n、rg、git show、git diff、git log）讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

內容是票 T-0101 的 PR #151（881c607，已轉 ready，CI 十項全綠）；PR 描述存在副本根目錄的 `PR-151-BODY.md`。票的內容：keygen、`create:challenge` 與 `challenge:retype` 在寫入之前，若要寫的路徑或它在靶場裡的上層是連結就拒絕、什麼都不寫。

## 先讀
- `PR-151-BODY.md`；`.proj.specs/0012-links-names-and-consent/` 底下的 `review/T-0101-questions-2.md`（Q9、Q10）、`committee/session22/decision-22.md`（這張票的決議、字樣定稿、十項條件、主席的核對紀錄）、`review/disposition-T-0101.md`、`code-review-T-0101.md`、`security-T-0101.md`、`stage-8-T-0101.md`、mutation 清單；`traceability.md` 的 N51–N53、TB1、WP1–WP6
- `docs/reviews/test-plan-T-0101.md`
- 程式改動：`git diff 5ecbbde -- scripts .claude/skills .agents/skills tests`

## 要決定的事
- **Q9**：`wxl-create` 的兩份 skill 加一條「照訊息停下」（A／B）。選 A 時請對問題檔的英文句子定稿（通過，或給完整替換句），並決定要不要跑 agent 驗證（第十八次決議對同一份 skill 的改動要求重跑 V22 十次、V21 一次）。
- **Q10**：keygen 印「Run `pnpm wasm:build` first.」之前也看 `virtual-fs`、`asgi-bridge`（A／B）。
- **五項自行列為候選或記錄的事**（PR 描述）：逐項接受／在這個 PR 修／另處理。
- **`wxl-mutate` 兩份 skill** 結束碼 1、3 的新句子是否如實。
- **R1**：第二十二次決議的字樣是否逐字進了**程式**；十項條件有沒有漏；檢查是否都在第一次寫入（含 `mkdirSync`）與「範本在不在」之前；`create:challenge`、`retype` 是否看了 keygen 的全部寫入路徑（含 `.opt`）。只列有問題的。
- **R2**：還有沒有經連結寫到或刪到靶場外的路徑；正常靶場（含根目錄本身在連結底下、worktree、第一次建置前沒有 `.vitepress/wasm` 或 `platform/public/challenge`）會不會被無故拒絕；訊息說了不知道的事。
- **R3**：code review 之後的修正沒有再送獨立審查：請讀那幾個 commit 的 diff。
- **R4**：測試守不住的寫錯方式，至少兩種最危險的 mutation（作者試了 56 種，請找它沒試的；它自承「`retype` 預設的 keygen 改在檢查過的根目錄執行」沒有測試守住）。

## 請交的回覆
台灣繁體中文，精簡。一張表 Q9、Q10、五項、wxl-mutate 各一列：**票**、一句理由、證據（檔案行號，推論請標明）。R1～R4 各列問題清單（嚴重度高／中／低、位置、理由；沒有就寫「沒有發現」）。最後一句：PR #151 可以合併／改哪幾項之後可以。只輸出回覆本身。
