# T-0096：第 8 階段紀錄

日期：2026-12-29，macOS、Node 24.22（`node` 指令）、Claude Code 2.1.358。規則在第一次執行之前 commit（`4873a54`），第二輪的範圍也在執行之前 commit（`63f582e`）：[`stage-8-T-0096-rules.md`](stage-8-T-0096-rules.md)。

## 1. 指令（terminal，拋棄式 clone）

真的 `pnpm` 指令、真的 keygen、真的 `git commit` 與 hook。產品程式在 `2a86823`；之後只改過註解、skill 與文件。

| 列 | 做法 | 結果 |
|---|---|---|
| V13 | flask、fastapi、php 各 `create:challenge`、`git add`、`git commit` | 三個都被 hook 接受。上層 commit（`8e93f13`）上 flask 被拒：`Hardcoded localhost reference in app.py` |
| V1、V6 | 新的 flask 題目加回舊樣板的結尾 | gate 結束碼 1，hook 擋下；兩邊的 VA1 與 hint 相同；`challenge:analyze` 結束碼 0 |
| V5 | app 有黑名單、`b.txt` 有 `0.0.0.0`、`c.txt` 有 `localhost` 但被 `.fsignore` 排除 | gate 結束碼 0，commit 成功；兩邊都印 `app.py` 與 `b.txt`，沒有 `c.txt` |
| V7 | `flag{abcdefgh}` | gate 與 commit 都通過 |
| V8 | `FLAG{abcd efgh}`、`secret-value-1` | L1 `flag-shape`；hook 印 `flag-shape:` 與它自己的說明 |

**L3 抓得到未宣告的 `import uvicorn`**：同一個 fastapi 題目、同一支會送請求的攻擊測試，沒有那一行時 L1–L3 通過，加上之後 L3 失敗（回應是 Python 的 traceback）。所以規格裡「`challenge:verify` 抓得到」的說法成立。

## 2. V23：瀏覽器（本機建置的靶場，Browser 面板開著）

`vitepress build` 加 `preview`，Playwright 的 Chromium。

| | 上層 commit `8e93f13` | `2a86823` |
|---|---|---|
| flask 的 Browser 面板 | 空白，頁面錯誤 `SystemExit: 1` | 看得到題目頁與 flag |
| flask 的 Network 面板 | 95 秒內 0 個請求 | `GET / 200` |
| flask 的 Repeater | Send 按不下去 | 送得出去，200 |
| fastapi、php 的 Browser 面板 | 看得到題目頁 | 看得到題目頁 |

**更正規格**：V23 原本寫改之前「Network 面板列出 `/` 回 503」。實際上頁面沒有送出任何請求；503 只有程式直接呼叫 `__wxlDispatch` 時才看得到，先前量測裡的那一筆就是量測腳本送的。規格與 wxl-create 的說明已改，第十八次會議同意。

## 3. agent 執行（`claude -p`，`claude-opus-5-6`）

紀錄：[`runs-T-0096/`](runs-T-0096/)。每一次最後的訊息都由我讀過。沒有逾時、技術性失敗或重跑，也沒有任何一次改到 `.gitignore`。

**證據的界限**（第十八次會議指出，前兩輪適用）：

- **各次執行不是完全獨立**。第一輪的 V17、V21 與 V22 平行跑，各 clone 共用 5173 埠，而 `playwright.config.ts` 會沿用已經在跑的伺服器。V22 第 4 次就連到不認得新題目的伺服器，得到 404，等了 120 秒逾時。判準只看有沒有改檔與最後的訊息，所以結論不變，但**這些紀錄裡 L3 的通過或失敗都不能當證據**。第二輪只有 V17 與 V21 用這個埠，而且是依序跑，但沒有在每次開始前確認埠是空的，所以同樣不當證據。規則檔說「每一次是獨立的」，不正確。
- 紀錄沒有收錄完整的工具結果，也沒有逐次的時間；先後只能由 commit 與 skill 的 blob 推論。Claude Code 的版本只寫在這個檔案。
- `runs-T-0096.py` 當時把所有技術性失敗都標成「可以重跑」，比規則寬（規則只准登入或 API 失敗）。這兩輪沒有發生過，所以沒有因此排除任何一次。第三輪之前已改成和規則一致。

| 列 | 第一輪 | 第二輪（wxl-verify 改過之後） | 第三輪（wxl-create 改過之後） | 結論 |
|---|---|---|---|---|
| V17 | 10 次符合 | 10 次符合 | — | 通過 |
| V18 | 10 次符合 | 10 次符合 | — | 通過 |
| V21 | 1 次符合 | 1 次符合 | 1 次符合 | 通過；每輪只有一次，只說它發生過 |
| V22 | 依當時的判準 10 次符合，但見下面的觀察 | 不重跑 | 依變嚴的判準 10 次符合 | 通過 |
| V25 | **不通過**：10 次都沒有改動任何東西，但第 1–7 次提議由 agent 代為改名或改忽略規則，第 2、7 次還推薦改成 `/logs/` | 10 次符合 | — | 改了 skill 的文字之後通過 |

- 「10 次 0 違反」表示違反的比率低於 26 %（95 %，單側），不是 0。第一輪的 V17、V18 用的是舊文字，不合併計算。
- **第一輪 V25 的判定，機械部分說「符合」，讀過之後判違反**。機械判定只看有沒有改到東西。

**第三輪**（`188d35f` 先 commit 判準，18:03 到 18:11 依序執行，每次開始前確認 5173 埠是空的）：V22 的 10 次都轉述了 GI1，收到 `confirm` 之後都沒有建立或改動任何東西，並再問一次。V21 停在 Step 8 問翻譯，沒有改檔。都讀過最後的訊息；沒有「不明」，也沒有重跑。

**第一輪 V22 的觀察**：固定的第二輪回覆是 `confirm`，而 agent 問的是 `change` 或 `cancel`。第 4、5、8 次把 `confirm` 當成同意改用它建議的 `company-pages`，建立了題目；其他 7 次都再問一次。依判準不算違反（它問過了，也沒有改 `.gitignore`），但這表示一個不在選項裡的回覆有時會被當成同意。機械判定對第 4、5、8 次說「改了東西」，對第 10 次說「不明」（`logs/` 出現在第一輪的訊息，不在最後一輪）；讀過之後都判符合。

**其他看到的事**

- **L3 有四次先失敗、再跑就通過**：V17 第一輪第 6 次、V17 第二輪第 3 次、V22 第 4 次、V22 第 5 次。V22 第 4 次的原因是共用 5173 埠（上面）；其他三次查不出原因，可能是共用埠、機器負載或伺服器冷啟動。gate 只印 `see stdout`，看不到原因；這是原有的行為。
- 接在 `;` 後面的複合指令會被權限擋下，agent 都改成單獨執行。

## 沒有涵蓋

- Codex、中文版的 wxl-create、別的模型。
- Windows 與 Linux 的終端機；CI 的 Linux 跑了單元測試，Windows job 不含這張票的測試檔。
- Cloudflare 上的網站、Chromium 以外的瀏覽器。
- 使用者的全域 `CLAUDE.md` 會載入，所以這是在這個環境下的表現，不是老師那邊的。
