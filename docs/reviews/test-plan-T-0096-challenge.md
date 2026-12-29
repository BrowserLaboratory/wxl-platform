# T-0096：test plan 的反方檢查（原文）

`harness-challenger` 對計畫第 1 版的回報，2026-12-29，原文照錄；處置在檔尾。

---

針對 `docs/reviews/test-plan-T-0096.md` 的挑戰，依六題回報（每項附來源、讀到/推論、嚴重度、信心、可定案的觀察）。

## 最重要

**F1（P1，信心高，讀到）TQ13-A 改動 `Files in src/`／總大小／`Est. WASM payload`，無任何 AC 或 canonical string 綁定。** `scripts/challenge-analyze.ts` 的 `analyzeChallenge`（208-258 行）用同一次 `scanSrcDirectory` 掃描同時產生檔案清單、`totalSizeBytes`、`estimatedWasmBytes` 與 localhost 檢查。TQ13-A（questions 第 8-10 行）讓整次掃描套 `.fsignore`，於是三項輸出都變。但 `traceability.md` 的 VA5（257 行）只凍結 Problems/Hints 區段與摘要欄，對檔案清單／大小／估計值隻字未提；plan A5 只測「不在清單與估計值裡」，卻沒有 canonical string 或 AC 把它釘死。→ 規範層有洞（違反 CLAUDE.md 守則 3 的追溯矩陣單一真相源）。定案觀察：在 VA5 補一句涵蓋這三行，或改列為 option C（列全部、標示被排除）。

**F2（P1，信心中，讀到＋推論）內容分析在 `challenge:analyze`／`--layers L2` 入口會「跟過 src/ 內的 symlink」讀到 src/ 外的檔案，plan 無任何一列涵蓋，且與本 epic 的連結安全姿態相矛盾。** `analyzeChallenge` 走 `scanSrcDirectory`（challenge-utils.ts 59-107），用 `statSync`＝跟連結；而驗證路徑用 `scanSourceFiles`（同檔 120-156）＝`lstat` 不跟。TQ14-A（questions 17 行）把「連結指向檔案的內容被讀來找三個字串」列為已知限制，measure §4（49 行）也證實。但 plan 的「不由測試涵蓋」（42 行）沒列此行為，A6 只處理 `app`/`flag` 用 `../` 走出 src（N45 後半），未涵蓋 symlink。這同時是**第 5 題候選**：既然 D7／N38／N50 以 `lstat` 拒絕連結，分析器是否也該用不跟連結的掃描？（與 D21「keygen 打包的檔案」、TB1 的推論性殘留互斥）。定案觀察：委員會決議分析器用 `lstat` 或明文接受此 read，並補一列固定行為。

## 其餘各題

**Q1 覆蓋（P2）**：V1–V25、X-2、X-3、N45 後半逐列對照後，行為面皆有歸屬（V17/18/21/22/23/25 正確列為 stage 8，X-2 列為 stage 6 逐句）。唯 F1/F2 兩處規範化不足。

**Q2 全綠／先紅（大致成立，信心高，讀到）**：逐一追 mutation 皆可殺——A1「拿掉 guard 那段」由「同一行」案殺（regex `traceability.md` 188 行，去掉 optional group 則 `if __name__…: app.run()` 不中）；A2「掃所有.py／不看 backend」由 V4 的 helper.py／php 殺；A4「拿掉 i」「不排序」由 LOCALHOST／排序案殺；U1 加 `FLAG{` 由上游 flag.txt 殺。各「先紅」例確實會紅：目前 `challenge-analyze.ts` 完全沒有 server-start 規則，`AnalysisResult.warnings`（48 行）尚未改為 problems/hints，lowercase `flag{}` 現被 `FLAG_PATTERN`（57 行）擋，measure §2 顯示 flask 現在 commit 失敗——A1/A7/G1/H1/C2 皆真紅。

**Q2 補充（P2，讀到）known-limit 偽陰未釘**：measure §3（40 行）`if __name__=='__main__': print('#'); app.run()` 會漏（真的會啟動卻放行）。plan 只測偽陽（TQ15／A3），V4/A2 未含此單行偽陰。屬 spec 已知限制但無測試固定。定案觀察：在 A2 加一例或明文接受不測。

**Q3 標記（P2，讀到）**：`tests/challenge-analyze.test.ts:410-417`「warns when app code contains localhost」及所有 `result.warnings`／`AnalysisResult.warnings` 參照（387/397/407/497/528/556/570）都須改寫為 problems/hints。plan 只把 flag 測試掛 A7 ✎、格式測試掛 A8 ✎，localhost 既有測試（屬 A4）無 ✎。另：`challenge-verify-L2.test.ts` 查無「warnings 不使 L2 失敗」的既有斷言（grep 無命中），故 G1 無既有測試可改，符合；惟 `pre-commit.sh:598`（未重導 lint-staged 輸出，stderr 直接繼承）確認 VA4 的「✓＋hint」在通過的 commit 也會顯示，不需改 hook——此關鍵假設成立。

**Q4 TQ13–16 事實（信心高，讀到）**：四題事實皆正確（regex、入口、plainForm、reason 共用欄位均核對無誤）。TQ16-A 的代價是真的：VA1 這張票新增卻在 `challenge:verify` 的 reason 內未跳脫（X9/X10 留 T-0097），同一 VA1 在 hook 跳脫、在 verify 原樣，plan G2 的「檔名含 LF 印成一行」只適用 hook／hint 出口，與 TQ16-A 一致、非缺陷。選項漏列：TQ13 缺 option C（見 F1）。最強反面：TQ13-A 為消一個不確定（清單是否含未打包檔）卻引入一個 spec 沒寫的輸出變動（CLAUDE.md 守則 5「加保證要做副作用檢查」）。第 5 題見 F2。

**Q5 夾具／平台（P2，信心中，讀到＋推論）**：C2 走 `create-challenge.ts` 的 `run()`，其 step 7 `writeRedirects(root)`（457 行）**不可注入**、對整棵樹跑真的 generator；若最小 first-commit 夾具缺可建版面，`run()` 回 2 而非 0，與 C2 期望的 0 衝突。step 4 的 `git()` 預設 `askGit`（330 行）亦為真 git。`preCommitRepo.ts` 的 `COPIED_FILES`（71-91）已含 `scripts/fsignore.ts`，故分析器新 import `parseFsIgnore` 確實不需改複製清單——plan「介面」段此宣稱成立。Windows：夾具用 `symlinkSync`（213 行）建 node_modules，plan 已宣告 C2/H3 比照 `pre-commit-sh.test.ts` 跳過 Windows（44 行），一致。定案觀察：確認 create-commit 夾具供給可 build 的版面並注入 fake git。

**Q5 補充（P2-P1，信心低-中，讀到）corpus 風險**：D1 的反向測試 `glossary.test.ts:346-355`「不得宣告新造卻已在用」要求 `分析問題`／`分析提醒` 不出現在上游語料（platform/*.md、README、CONTRIBUTE、CLAUDE、AGENTS、guide、zh-TW.json，168/184-191 行）。`分析問題` 為尋常中文短語，一旦任一文件出現即轉紅（即使造詞正當）。票 Notes（42 行）已標為小風險，但 plan D1 未設防。定案觀察：commit 前 grep 上游語料確認二詞 0 命中。

**Q6 禁改清單（成立，信心高，讀到）**：plan 列出的測試檔（analyze/lint-staged/verify-L2/json、新增 gate-hook-agree、create-challenge、create-commit、challenge-skills、glossary 不改）**不含** `pre-commit-sh.test.ts`、`pre-commit.sh`、`fork-init.ts`、`generate-redirects.ts`、README。H3/C2 僅「執行」真 hook，非修改。W3 新措辭（`traceability.md` W3 vs `pre-commit.sh:621` 舊措辭）屬他票，plan 未碰。未見違反。

---

## 處置

| 項 | 處置 |
|---|---|
| F1 `Files in src/` 等三行沒有規範 | 成立。TQ13 加上選項 C，並寫明選 A 時規格的 VA5 要補一句；反面理由寫進問題檔 |
| F2 內容分析會跟著連結讀到 `src/` 之外 | 事實成立，原本就是 TQ14。加強反面理由，並補 A9 這一列，委員會選哪個就固定哪個 |
| Q2 補充：漏掉的寫法沒有測試固定 | 採用，A2 加兩例 |
| Q3 `localhost` 的既有測試沒有標 ✎ | 採用，A4 加上；介面一段寫明所有 `warnings` 的引用都要改 |
| Q5 夾具能不能跑 `run()` | 實測過：first-commit、`en`、`zh-TW` 三種夾具各跑三種 backend，`run()` 都回 0；接著真的 `git commit`，flask 被擋、另外兩種通過。夾具不用改 |
| Q5 補充：語料 | 實測過：兩個詞在語料範圍內 0 命中。票的 Notes 已記下這個小風險 |
| Q1、Q4、Q6 | 沒有要改的 |

報告說 `challenge:verify` 的 VA1 不跳脫是 TQ16-A 的代價，問題檔已寫。
