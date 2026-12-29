> 委員會第十一次會議的紀錄，逐字收錄，內容沒有改動。提問見票檔 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md` 的 Q4、Q5（commit `caf859d`）。

本次只讀檔，沒有重跑測試；下列「全綠反例」與跨機器風險均標為推論。

### Q4

- **票**：A，補 T2b 與 T3b。
- **理由**：現有假樹沒有涵蓋「上游形狀但 CI 指向老師 repository」及「上游 manifest 但不是 Git 工作目錄」這兩種組合。因此忽略 `GITHUB_REPOSITORY`、或把 `isWorkTree` 寫死為 `true`，仍可讓十個案例全綠。
- **證據**：`.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:222-244`；`tests/unit/site/glossary-range.test.ts:56-60,165-204`；`tests/__helpers__/upstreamDecision.ts:26-31`。
- **反對 B 的最強理由**：`tests/unit/scripts/upstream-guard.test.ts:559-576` 雖測了判斷函式，卻抓不到 `tests/unit/site/glossary.test.ts:325` 傳錯實際參數。

### Q5

- **票**：A，由下一張修訂 spec 的票補 TB1。
- **理由**：TB1 把裸名 `git` 的未保護範圍限於本 epic 以前的呼叫，這張票卻增加了兩個透過既有 helper 啟動 `git` 的呼叫端。安全審查認定沒有可利用的新增缺陷，但邊界文字仍應補準；R13 的保護範圍不必擴大。
- **證據**：`.proj.specs/0012-links-names-and-consent/traceability.md:94,384`；`tests/unit/site/glossary.test.ts:325`；`tests/unit/site/glossary-range.test.ts:214`；`tests/__helpers__/upstreamDecision.ts:37-40`；`.proj.specs/0012-links-names-and-consent/review/security-T-0093.md:208-223`。
- **反對 B 的最強理由**：不補會讓 TB1 繼續漏列本票新增的測試呼叫端。

### 第八次決議對照

| 項目 | 判定 |
|---|---|
| Q1 自動測試 | **做到**：新檔測靶場／fork 略過及上游執行，且已列入票的 Files（`tests/unit/site/glossary-range.test.ts:165-204`；票檔 `:20-22`）。 |
| Q2 略過時不讀頁面 | **做到**：只有未略過才呼叫讀取頁面的 `collectCorpus()`，T7 分別檢查靶場照跑、上游讀檔失敗（`tests/unit/site/glossary.test.ts:171-193,325-330`；`tests/unit/site/glossary-range.test.ts:190-210`）。 |
| Q3 兩段文字 | **做到**：T6 留在新檔、只於上游檢查兩段中的短句（`tests/unit/site/glossary-range.test.ts:213-227`；`GLOSSARY.md:25-26,51-54`）。 |
| 修正 1：T6 移出 | **做到**：語料檔只保留語料 `describe`，T6 位於新檔（`tests/unit/site/glossary.test.ts:325-356`；`tests/unit/site/glossary-range.test.ts:213-227`）。 |
| 修正 2：T4／T4b | **部分做到**：假上游沒有 `range.json`、使用虛構上游 manifest，且經 `git init` 成為工作目錄；兩列也已加入，但寫死 `isWorkTree=true` 仍全綠，尚未守住決議所指的全部錯法（`tests/unit/site/glossary-range.test.ts:18-20,58-60,85-105,197-204`；票檔 `:222-244`）。 |
| 修正 3：真上游執行證據 | **做到（依票上紀錄）**：第 8 階段分別記下兩方向 53、13 個通過及各 0 略過，未只引用 `WXL_EXPECT_UPSTREAM`（票檔 `:65-67,299-307`）；本次未獨立重跑。 |
| 修正 4：假樹隔離 | **做到**：只複製測試檔與 helper，自寫僅有 `include` 的設定和虛構上游名稱；子程序清掉 `VITEST*`、`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`，也清掉 `GIT_*`，沒有複製 `tests/setup.ts`（`tests/unit/site/glossary-range.test.ts:15-20,71-105,122-129`）。 |
| 修正 5：新增規則標記 | **做到**：計畫將 T6、T7 標為新增規則，code review 核對原語料案例的資料與斷言未改（票檔 `:59-60`；`docs/reviews/code-review-T-0093.md:260-267`）。 |
| 修正 6：詞彙表文字 | **做到**：第二段接在重複詞檢查後，文字限定為兩個上游語料測試，並說明 `_新造詞_` 指上游文字及其餘檢查照跑（`GLOSSARY.md:17,25-26,51-55`）。 |

### 十個案例的盲點與誤紅風險

**還有全綠反例，均為推論，並非目前程式碼已有的錯誤：**

- 若把兩個語料 `it.each` 都限於前四個詞條，假樹最多四個詞條，十例仍可全綠；真上游卻不再對每個詞條執行，違反 G1（`tests/unit/site/glossary-range.test.ts:27-49,178-187`；`tests/unit/site/glossary.test.ts:332,346`；`.proj.specs/0012-links-names-and-consent/traceability.md:399`）。
- T6 只查短句是否出現；兩段若改成「**並非**只在上游自己的 repository 執行」，仍會通過，但違反 G6。它也不檢查 G6 指定的測試檔檔頭；票上明列檔頭靠人工核對（`tests/unit/site/glossary-range.test.ts:213-225`；`.proj.specs/0012-links-names-and-consent/traceability.md:404`；票檔 `:65`）。
- 靶場斷言只要求非語料案例至少通過一個；若刪掉某組既有的非語料測試，十例仍可能全綠，卻失去 D1 要保留的「其餘測試照跑」（`tests/unit/site/glossary-range.test.ts:147-153,178-187`；`tests/unit/site/glossary.test.ts:304-322`；`.proj.specs/0012-links-names-and-consent/traceability.md:48`）。

**會有條件地無故變紅（推論）**：假樹需要可用的 `git`、可寫暫存目錄、`node_modules` 連結及固定位置的 Vitest 執行檔；子程序仍受機器的 Git 設定影響，並有 50 秒子程序／60 秒案例逾時。老師若改壞或移除 `scripts/fork-init.ts` 的必要匯出，新檔也會在略過 T6 前載入失敗；Windows 的 junction 行為尚未實測（`tests/unit/site/glossary-range.test.ts:73-105,110-129,165-227`；`tests/__helpers__/upstreamDecision.ts:14`；票檔 `:263,265`）。單是暫存目錄位於另一個 Git 工作目錄內，**現有**十例的判定不應改變：靶場假樹有 `range.json`，另兩棵會自行 `git init`；新增 T3b 時則須防止 Git 向上搜尋（推論；`tests/unit/site/glossary-range.test.ts:56-60,81-105`）。

### 其他

- 第 8 階段的靶場與 fork **整套測試未曾一次全綠**：各有逾時失敗，事後只重跑失敗案例；真正靶場的 GitHub CI 也未涵蓋。這不推翻詞彙表的定向結果，但不能當作完整驗收通過（票檔 `:309-329`）。