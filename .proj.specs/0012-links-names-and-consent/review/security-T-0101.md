# T-0101 第 7 階段：安全審查

日期：2026-12-30。範圍 `5ecbbde..114ba04`，沒有未 commit 的產品程式改動。一位審查者列候選，另一位獨立判斷誤報；兩位都只讀碼。

**結論**：這張票新增的檢查沒有找到能繞過的寫法，也沒有任何一項是這張票造成或變嚴重的。檢查與寫入用同一條路徑；大小寫與 Unicode 別名會落到同一個項目。成立的都是既有問題，而且都是低嚴重度；C3 的影響本身是中，但早已決定接受。

| # | 候選 | 判定 | 去處 |
|---|---|---|---|
| C2 | `.vitepress/wasm/virtual-fs`（或 `asgi-bridge`）是指到外面空資料夾的連結時，keygen 仍說 ``Run `pnpm wasm:build` first.``，照做就由 `wasm-pack` 寫到外面 | 成立，既有，低。決議條件 1 與 N52 只處理 `.vitepress/wasm` 那一層；`pnpm build` 本來就會先寫出去 | **已修**（第二十四次會議 Q10） |
| C1 | keygen 經過連結**讀** `virtual_fs_bg.wasm`；它是 FIFO 時會等 | 成立，既有，低。只有能改整個 repository 的人放得進去 | 候選，和 C2 一起 |
| C9 | 資料夾叫 `--force` 時，`challenge:retype --backend … -- --force` 會讓 keygen 重做全部題目 | 成立，但不是安全缺陷。每一題仍各自檢查，沒有寫到外面 | 候選 |
| C12 | 直接呼叫 `retypeChallenge` 給了 `projectRoot` 卻沒給 `runKeygen` 時，檢查與執行的根目錄不同 | 成立，只有程序內會發生 | **已修**：keygen 在檢查過的根目錄執行 |
| C14 | keygen 以裸名啟動 `which`、`wasm-tools`、`wasm-opt`，Windows 會先找目前資料夾 | 成立，既有，低 | R-5；TB1 已補上這三個名稱 |
| M2 | 名稱只差大小寫，或只差 NFC 與 NFD 時，`retype` 找得到、keygen 找不到：檔案已改、結束碼 3 | 成立，既有，低，不是安全問題。大小寫由第二十四次會議的 opus 實測，NFC 是推論 | 候選 |
| C3 | `src/` 的一般附檔是連結時被打包進公開模組 | 成立，既有 | TB1；TQ14、TQ20 已決定 |
| C4、C5 | 附檔或封存的說明頁是 FIFO 時會等 | 成立，既有，低 | 已在候選清單 |
| C6、C7、C8 | 其他訊息印出未跳脫的名稱與值 | 成立，既有，低 | T-0097（X13、X14） |
| C10 | WP6 不擋 `x.`、`...`、`NUL` 等 Windows 的特殊名稱 | 理論上；走不出 `platform/challenge/`（讀碼推論，沒有在 Windows 執行） | 記錄；規則由決議定成封閉清單 |
| C11 | Windows 的其他 reparse point | 誤報，理論上 | 和 T-0099 的 C15 相同 |
| C13 | plain form 不跳脫反斜線與 bidi | 反斜線是設計；bidi 成立，既有 | T-0097 |
| — | 競態、硬連結、`wasm-pack`、VitePress、`--blind` 的 `tmp/` | 已決定在範圍外 | TB1、ADR-0011、候選清單 |

沒有涵蓋：相依套件掃描、Windows 上的實際執行、跨票的串連分析（epic 結案時做）。
