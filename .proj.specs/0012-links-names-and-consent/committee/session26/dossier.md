# Epic 0012 委員會：第二十六次會議（T-0097 的量測、test plan、Q1～Q7）

你是 wxl-platform 專案 epic 0012 設計委員會的委員，獨立作答。目前資料夾是 repository 的唯讀副本，內容是票 T-0097 的分支 `fa97546`：只有量測、問題、test plan 與反方檢查，還沒有產品程式與測試。可以用唯讀指令（cat、sed -n、rg、git show）讀目前資料夾底下的檔案；不改檔、不連網、不執行會寫入或會啟動專案程式的指令。

票 T-0097：工具印出來自檔案、引數或別的程式的文字時，把控制、方向與看不見的字元寫成代碼，並在轉送來的每一行前面加 `  | `。這是一般的強化，不是安全漏洞的修補（OQ-040）。

## 先讀
- `.proj.tickets/0012-links-names-and-consent/T-0097-terminal-output-escaped.md`
- `.proj.specs/0012-links-names-and-consent/review/T-0097-questions.md`（Q1～Q7）與 `review/measure-T-0097.md`
- `docs/reviews/test-plan-T-0097.md`、`docs/reviews/test-plan-T-0097-challenge.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md`：名詞表的 plain form、quoted form、name form、relayed text；D17～D20；R9、R10、R16；HK3、HK4、HK6、HK9；"Exits" X1～X25；"YAML calls"；"Schemas" 的 `--json`；E1～E20、N25、G8；TB1、TB2；"Not covered"
- `docs/adr/0011-cannot-tell-means-refuse.md`；`committee/session14/decision-14.md`（TQ16-D，不重開）
- 程式：`scripts/pre-commit.sh`（`restore_entry`、`finish`）、`scripts/generate-redirects.ts`、`scripts/fork-init.ts`、`scripts/challenge-verify.ts`、`scripts/challenge-keygen.ts`、`scripts/create-challenge.ts`、`scripts/create-translation.ts`、`.vitepress/layout-error.ts`、`create-wxl/src/`

## 要決定的事
1. **Q1～Q7** 各投一票。Q1 請特別衡量：HK4 說的是「沒有放回去」與「沒有動」的檔案，老師看不出是哪一個檔案時能怎麼辦；R10 已替 HK3、HK6、HK9 決定用 `%q`。Q2 請檢查「產生器在兩個出口做一次」在 create-wxl 打包、動態 import、結束碼與保留原因上會不會出錯。Q3 請檢查 JSON 的例外說法是否照實。Q4 請自己搜尋 `console.*` 與 `process.std*.write`，看十處差異有沒有遺漏。
2. **test plan**：★ 8 列（C3、D8、D9、D12、D13、D16、E-1、E-3）與 ✎ 7 列（C1、D7、D9、D12、D15、E-1、E-4）要不要核准；「不由測試涵蓋」與 commit 切法要不要核准。
3. **找反例**：test plan 全過仍可能出錯的實作，最多六項，只列最危險的。例如：quoted form 套兩次；plain form 把工具自己多行訊息的換行也寫成 `\n`；HK4 改成一批後，中途離開的路徑沒印出已收集的行；內部欄位經 `perAgent` 或 `aggregate` 漏進 JSON；結束碼改變；寫進檔案的內容被一起跳脫。
4. **範圍**：有沒有哪一列其實不屬於這張票，應該改列候選。新增條件之前先問它在不在這張票的範圍。

## 請交的回覆
台灣繁體中文，Markdown，精簡。
- 表一：Q1～Q7，每題：票、一兩句理由、證據（檔案行號；推論請標明「推論」）。
- 表二：test plan 的標記列與兩項核准：通過／要改（寫出要改什麼）。
- 反例：每項寫出錯的寫法、守不住的列、要補的案例、嚴重度。
- 規格要改的句子（只列作者沒列到的）。
- 最後一句：這份 test plan 可以定案／補哪幾項之後可以。

只輸出回覆本身。
