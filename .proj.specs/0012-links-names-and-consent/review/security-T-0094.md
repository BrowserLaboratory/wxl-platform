# T-0094 安全審查（第 7 階段）

日期：2026-12-29。Base 與 merge-base `efd25c329fb454fd724087f03d1f6ed3c8742a92`，審查到 `c3fd447ad3018d09ebf6395915476913018fc3ca`，分支 `tickets/T-0094/names-a-challenge-cannot-have`，只看已 commit 的變更。第一位審查者列出 20 個候選，第二位獨立判定並另找新的。原文：[`security-T-0094-raw.md`](security-T-0094-raw.md)。

**結論：沒有達到報告門檻的項目（HIGH 或 MEDIUM，信心 0.8 以上）。** 這只涵蓋下面列的範圍，不代表整個專案安全。審查者只讀檔；標「實測」的由作者執行。

## 重點：TB5，啟動 git 的邊界

| 檢查 | 證據 |
|---|---|
| 不啟動靶場裡的 `git` | 三個指令各一個不注入的案例，附對照組（`ask-git-commands.test.ts`）；Windows 用真的 `git.exe` 測模組，要看 CI |
| 不執行 `core.fsmonitor` | 同上；兩次呼叫都帶參數 |
| 沒有參數注入 | 不經 shell，路徑以 NUL 分隔、從 stdin 送入 |
| 不會無限等待 | 每次十秒，SIGKILL；第 8 階段實際等過一次 |

## 候選與處置

| # | 判定 | 處置 |
|---|---|---|
| C1 hook 以裸名啟動 `git` | 成立，spec 已接受；同一個行程在這張票之前就這樣啟動 git | 不改。TB1、TB5 寫明；Windows 上會不會先找靶場根目錄沒有實測 |
| C2 `.fsignore` 或 flag 是 FIFO 會卡住 | 成立，既有行為，計畫已寫明 | 不改 |
| C3 題目上層的連結 | 題目自己的資料夾已修（TQ11）；`platform/challenge` 整個是連結時 L1、hook 不指名 | 寫進已知限制 |
| C4 `index.md` 本身是連結 | 成立，TQ11 條件 4 已接受 | 寫進 D7 |
| C5、C18、C19、C20 | 已修 | `81419bf` |
| C6 跳脫的範圍 | 成立，T-0097 的工作 | 不改 |
| C7 檔名偽造 git 的訊息 | 範圍已縮小（要結束碼 128）；第二位推演後認為做不到「誤判通過」 | 寫進已知限制 |
| C8、C11、C12、C14、C15 | 誤報，或不是新增的暴露 | 不改 |
| C9 `src/` 裡的巢狀 repository | 成立，spec 已接受 | 不改 |
| C10 `app`、`flag` 指到 `src/` 外 | 成立，既有行為，N45 已接受 | **建議在 epic 結案的串連分析處理**：外部 PR 可能讓 CI 把別的檔案打包進公開的 WASM |
| C13 對連結的目標 `stat` | 與 keygen 現有行為相同 | 不改 |
| C16 slug 沒有跳脫 | 既有的輸出，T-0097 的 X8 | 不改 |
| C17 只驗宣告樹的型別變更 | spec 已接受（H24） | 不改 |
| N1 `existsSync` 會碰連結的目標 | 成立 | 已修，`79e1eca` |
| N2 `core.symlinks=false` 時看不出 `src/` 裡的連結 | 成立 | 已知限制；CI 的 `challenge:validate` 會指名 |
| N3 說明頁資料夾由一般檔案變成連結 | 成立，少見 | 已知限制；建置會擋 |
| N4 檔名像樣式時 git 答「沒有忽略」 | **實測成立** | 已知限制，有測試固定。建議的 `--literal-pathspecs` 實測不可行：`check-ignore` 以 128 拒絕 |
| N5 partial clone 可能連線抓檔案 | 推測，沒有實測 | 不改，TB5 的範圍 |

## 沒有涵蓋

相依套件、可用性與速率限制、create-wxl（只改註解與測試）、CI 權限、Windows 上任何實際執行。題目本身刻意的弱點（ADR-0005）不在這張票裡。
