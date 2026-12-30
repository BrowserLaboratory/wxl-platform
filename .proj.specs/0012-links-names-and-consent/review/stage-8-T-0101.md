# T-0101 第 8 階段

日期：2026-12-30。拋棄式 clone，macOS（APFS）、Node 24，真的 `wasm-tools` 與 `wasm-opt`（wasm-pack 自帶的 117；CI 是 132）。程式是 `654ea96` 的 `scripts/`。所有靶場外的目標都在同一個暫存資料夾。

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


26 個狀態全部符合。最後一例第一次執行時 `../` 多寫一層，指到不存在的資料夾；改成真的有 `challenge.yaml` 的位置後單獨重跑，結果相同。`door-is-open` 是第一題，所以「前面的題目做完」不由這裡證明，由 K3 證明。

## `pnpm build`：只驗證 keygen 那一步

`runtime.wasm` 是連結，指到外面的檔案：結束碼 1，停在 keygen，印出 WP2；外面的檔案 inode、修改時間與內容都不變，沒有產生 `dist`。

**在它之前，`wasm-pack` 已經執行並寫了 `.vitepress/wasm/virtual-fs` 與 `asgi-bridge`**（紀錄第 18、29 行）。所以 keygen 停下不能證明整條 build 沒有寫到外面：`.vitepress/wasm` 是連結時，`wasm-pack` 會先寫出去（`measure-T-0101.md` 第 4 節）；這是 TB1 寫明不保護的部分。

## 一般的網站

合併基準 `5ecbbde` 與新版各建置一次，都成功。用 Chromium 開 `door-is-open`：兩邊的 Browser 面板都在 10 秒內顯示「FileHub Sign in to reach your workspace…」，文字相同，沒有頁面錯誤。新版的截圖看過，是登入表單。

桌面應用程式內建的瀏覽器先試過：兩個版本都停在載入中，主控台都說註冊不了 Service Worker，所以沒有用它判定（T-0099 也遇到同樣的情形）。

## 沒有涵蓋

指令在 Windows 上的行為；`wasm-opt` 132；Linux 上的真實工具（CI 的指令測試用替身）。
