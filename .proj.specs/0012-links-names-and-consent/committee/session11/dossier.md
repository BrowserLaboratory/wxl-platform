> 委員會第十一次會議的紀錄，逐字收錄，內容沒有改動。提問見票檔 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md` 的 Q4、Q5（commit `caf859d`）。

# Epic 0012 委員會：第十一次會議（T-0093 的 Q4、Q5）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0093 的 draft PR（caf859d）：實作、測試、兩軸 code review 與安全審查都已完成。**只讀檔、不改檔、不執行會寫入的指令、不連網；只讀目前資料夾底下的檔案（用相對路徑）。**

## 要讀的
- `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md`：找「Q4」「Q5」兩段（選項、代價、作者的建議），以及第 6、7 階段的處置表
- `tests/unit/site/glossary-range.test.ts`（新檔，10 個案例）、`tests/unit/site/glossary.test.ts`（改動的部分）、`tests/__helpers__/upstreamDecision.ts`、`tests/unit/scripts/upstream-guard.test.ts`
- `.proj.specs/0012-links-names-and-consent/committee/session8/decision-8.md`（第八次會議對這張票測試計畫的決議）
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D1、G1–G7、TB1、TB5
- `docs/reviews/` 底下這張票的審查原文

## 請交的回覆
台灣繁體中文，Markdown。

### Q4、### Q5 各寫：
- **票**：<A／B 或新選項>
- **理由**：2～3 句。
- **證據**：檔案與行號。
- **反對另一個選項的最強理由**：一句。

### 實作有沒有照第八次決議做到
逐項對照 `decision-8.md` 的三題與「測試計畫的修正」六項，各寫「做到／部分做到／沒有做到」一句並附行號。特別看：T4 與 T4b 的假樹是不是上游的形狀（沒有 `range.json`、虛構的上游名稱、是 git 工作目錄）；子程序有沒有清掉 `VITEST*`、`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`；假靶場是不是自己寫設定檔、沒有複製 `tests/setup.ts`；語料測試被略過時是不是真的不讀老師的頁面；`GLOSSARY.md` 的文字。

### 還有沒有會讓這 10 個案例全綠、卻不符合 D1 或 G1–G7 的寫法
除了作者在 Q4 列的兩種，再找找看；找不到就寫「沒有找到」。也請回答：新檔的 10 個案例本身，會不會在老師的靶場或某些機器上無故變紅（依賴 git 的設定、暫存資料夾的位置、`node_modules` 的連結、執行時間）。推論請標明。

最後一節「其他」：最多 3 項；沒有就寫「無」。只輸出回覆本身。
