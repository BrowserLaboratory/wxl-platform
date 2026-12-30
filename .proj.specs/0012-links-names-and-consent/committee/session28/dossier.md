# Epic 0012 委員會：第二十八次會議（審 PR #154，T-0097 的實作）

你是 wxl-platform 專案 epic 0012 設計委員會的委員，獨立作答。目前資料夾是 repository 的唯讀副本，內容是 PR #154 的 head `5dc8b4e`（基準 `d179364`）。可以用唯讀指令（cat、sed -n、rg、git show、git diff）讀目前資料夾底下的檔案；不改檔、不連網、不執行會寫入或會啟動專案程式的指令。產品與測試的 diff 已存成副本根目錄的 `PRODUCT.diff`。

票 T-0097：工具印出來自檔案、引數或別的程式的文字時，把控制、方向與看不見的字元寫成代碼，並在轉送來的每一行前面加 `  | `。一般的強化，不是安全漏洞的修補（OQ-040）。

## 先讀
- `PRODUCT.diff`；`.proj.specs/0012-links-names-and-consent/committee/session26/decision-26.md`、`session27/decision-27.md`（已定案的事，不重開）
- `docs/reviews/test-plan-T-0097.md`；`.proj.specs/0012-links-names-and-consent/review/` 的 `disposition-revision-15.md`、`code-review-T-0097.md`、`security-T-0097.md`、`mutations-T-0097.md`、`stage-8-T-0097.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 "Exits"、「Not covered」、E8～E20、TB2
- 程式全文：`scripts/pre-commit.sh`（`restore_entry`、`list_removed`、`put_copies`、`say_skipped`、`finish`）、`.vitepress/layout-error.ts`、`scripts/generate-redirects.ts` 的指令列部分

## 要決定的事
- **J1**：TB2 的「不保護」要不要點名集合以外的隱形字元（U+3164、U+2800、組字記號等）。給完整的英文補句。
- **J2**：作者自己加的：`fork:init` 的 A8 印舊網址時改用 UTF-8 解讀（以前非 ASCII 的舊值印成亂碼）。接受／改回／列候選？
- **J3**：作者自己加的：產生器多一個 hook 內部用的 `--relayed`（X25 要經過 Node）。接受／改做法？
- **J4**：`mutations-T-0097.md` 有 32 種標為「同義」。請挑可疑的查證；第 24、27、81 項的理由寫著遇到換行時會不同，該補案例、改分類，還是照舊？
- **J5**：PR 有沒有合併前必須修的缺陷。最重要的三件：stash entry 會不會被誤刪；有沒有值以代碼的樣子寫進檔案；有沒有出口仍原樣印出、跳脫兩次，或外來的行沒有標記。每個缺陷要有具體的輸入與結果。
- **J6**：第二十六、二十七次決議的條件有沒有漏做或做得和決議不同。

## 請交的回覆（台灣繁體中文，Markdown，精簡，80 行以內）
- 表：J1～J4，每題：票、一兩句理由、證據（檔案行號；推論請標明）。
- **必須修**：每項寫輸入、結果、位置、建議改法、嚴重度；沒有就寫「沒有」。
- **可以之後做**：最多五項，一行一項。
- J6：逐條件一句話，只列有問題的。
- 最後一句：可以合併／修哪幾項之後可以。

不要擴大到這張票以外；新增條件之前先問它在不在這張票的範圍。只輸出回覆本身。
