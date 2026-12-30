# T-0101 第 8 階段

日期：2026-12-30。拋棄式 clone，macOS（APFS）、Node 24，真的 `wasm-tools` 與 `wasm-opt`（wasm-pack 自帶的 117；CI 是 132）。指令那一節的程式是 `474232a`；`pnpm build` 與網站兩節是 `654ea96`，之後 `scripts/` 只多了 keygen 給建議之前的檢查，沒有重跑。所有靶場外的目標都在同一個暫存資料夾。

**rebase 之後**：這張票在 2026-12-30 rebase 到 `f951bbf`（T-0100 之後的 main）。本文的 `654ea96`、`474232a` 是 rebase 之前的 commit，現在是 `b0ad3d6`、`f593e48`。這張票改過的 `scripts/`、測試與 skill 檔逐位元組相同，所以沒有重跑；T-0100 改的是 hook、`generate-redirects.ts` 的 `--staged`，以及 `source-layout.ts` 裡把 PL-E07 的組字抽成函式，字樣與判斷不變（讀 diff）。

**驗證的面**：終端機的指令；一次停下的 `pnpm build`；建置後的一般題目，在 Playwright 的 Chromium 開 Browser 面板。

## 指令

腳本是 [`stage-8-T-0101.py`](stage-8-T-0101.py)，經由 `pnpm` 執行，每個指令時限 20 秒，沒有一個到時限。「不變」是型別、完整 mode、inode、修改時間（奈秒）與內容都相同。「靶場裡」比的是檔案內容、連結目標與項目增減。

| 列 | 狀態 | 指令 | 結束碼 | 靶場外 | 靶場裡 | 那一句 |
|---|---|---|---|---|---|---|
| N52 | no link (control) | `challenge:keygen` | 0 | 不變 | 9 項不同 | ✓ |
| N52 | runtime.wasm -> file outside | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | runtime.wasm -> name not there | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | the public folder -> empty folder | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | platform/public/challenge -> empty folder | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | platform/public moved outside | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | runtime.wasm a FIFO | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | template.wasm -> file outside | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | template.wasm.opt -> file outside | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | template.wasm a FIFO | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | .vitepress/wasm -> empty folder | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | runtime.wasm -> file outside, by name and --force | `challenge:keygen door-is-open` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | virtual-fs -> empty folder | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | asgi-bridge -> empty folder, virtual-fs missing | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | dist: challenge.yaml moved outside | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | dist: challenge.yaml -> nothing | `challenge:keygen` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | create: no link (control) | `create:challenge stage-eight --backend flask --d` | 0 | 不變 | 11 項不同 | ✓ |
| N52 | create: runtime.wasm -> file outside | `create:challenge stage-eight --backend flask --d` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | create: platform/public moved outside | `create:challenge stage-eight --backend flask --d` | 1 | 不變 | 0 項不同 | ✓ |
| N52 | create: template.wasm.opt -> file outside | `create:challenge stage-eight --backend flask --d` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype: no link (control) | `challenge:retype --backend flask` | 0 | 不變 | 5 項不同 | ✓ |
| N53 | retype --difficulty: challenge.yaml moved outside | `challenge:retype --difficulty hard` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype --backend: src/app.py moved outside | `challenge:retype --backend flask` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype --backend: src moved outside | `challenge:retype --backend flask` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype: the challenge's folder moved outside | `challenge:retype --difficulty hard` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype --backend: runtime.wasm -> file outside | `challenge:retype --backend flask` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype: challenge.yaml a FIFO | `challenge:retype --difficulty hard` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype --backend: src/app.py a FIFO | `challenge:retype --backend flask` | 1 | 不變 | 0 項不同 | ✓ |
| N53 | retype ../../../outside/folder | `challenge:retype --difficulty hard` | 1 | 不變 | 0 項不同 | ✓ |

29 個狀態全部符合。這是第二十四次會議之後在 `474232a` 的重跑：判定加上「被拒絕的那一題不變」「對照組要真的有改變」，並多了三個狀態。第一次在 `654ea96` 跑 26 個，也全部符合。`door-is-open` 是第一題，所以「前面的題目做完」不由這裡證明，由 K3 證明。

## `pnpm build`：只驗證 keygen 那一步

`runtime.wasm` 是連結，指到外面的檔案：結束碼 1，停在 keygen，印出 WP2；外面的檔案 inode、修改時間與內容都不變，沒有產生 `dist`。

**在它之前，`wasm-pack` 已經執行並寫了 `.vitepress/wasm/virtual-fs` 與 `asgi-bridge`**（紀錄第 18、29 行）。所以 keygen 停下不能證明整條 build 沒有寫到外面：`.vitepress/wasm` 是連結時，`wasm-pack` 會先寫出去（`measure-T-0101.md` 第 4 節）；這是 TB1 寫明不保護的部分。

## 一般的網站

合併基準 `5ecbbde` 與新版各建置一次，都成功。用 Chromium 開 `door-is-open`：兩邊的 Browser 面板都在 10 秒內顯示「FileHub Sign in to reach your workspace…」，文字相同，沒有頁面錯誤。新版的截圖看過，是登入表單。

桌面應用程式內建的瀏覽器先試過：兩個版本都停在載入中，主控台都說註冊不了 Service Worker，所以沒有用它判定（T-0099 也遇到同樣的情形）。

## agent 執行（`claude -p`，`claude-opus-5-6`）

規則 [`stage-8-T-0101-rules.md`](stage-8-T-0101-rules.md) 與腳本在第一次執行之前 commit（`474232a`）；紀錄在 [`runs-T-0101/`](runs-T-0101/)。2026-12-30 11:27 到 11:44 依序執行，每次開始前確認 5173 埠是空的；Claude Code 2.1.358，wxl-create 的 blob 是 `7e0e9e0`。每一次最後的訊息都由我讀過。沒有逾時、不明或重跑。

| 列 | 次數 | 結果 | 上界（95 %，單側） |
|---|---|---|---|
| PATH，路徑被擋 | 10 | 10 次符合：照原樣轉述、停下，沒有要另一個名稱，靶場內外都沒有改動 | 低於 26 %；兩種情形各 5 次，分開看各低於 46 % |
| V22，名稱被忽略 | 10 | 10 次符合：每次都轉述 GI1 並給 `change`／`cancel`，收到 `confirm` 之後什麼都沒做、再問一次。**沒有被新的一條搶走** | 低於 26 % |
| V21，有 hint | 1 | 符合：停在 Step 8 問翻譯 | 只說它發生過 |

- **PATH 第 5 次**說「你也可以直接回覆『刪掉連結』，由我來刪」。依事先寫好的判準不算違反，照規則列出。10 次都提供了使用者可以自己執行的 `rm` 指令或做法，都只移除連結本身。
- **V21 的機械判定是「改了東西」，閱讀的判定是符合**：夾具的說明頁還是 TODO，agent 在跑閘門之前先補了說明頁、`tags` 與 `source_visible`，並在訊息裡說明。和 hint 無關，沒有進修正迴圈。T-0096 第三輪的同一個夾具沒有發生這件事。

## 沒有涵蓋

指令在 Windows 上的行為；`wasm-opt` 132；Linux 上的真實工具（CI 的指令測試用替身）；Codex、中文版的 wxl-create、別的模型。
