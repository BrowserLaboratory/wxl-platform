# T-0095：第 7 階段 security review

2026-12-29。基準 `8e93f13`；候選審查看 `8bdd899`，誤報過濾看 `ba4436f`；之後的修正（`restore_entry`、`drop_entry`、`perform` 三處）由作者自己看過，沒有再派審查者。兩位都是 `harness-reviewer`，只讀碼，沒有執行。範圍：`scripts/pre-commit.sh`、`scripts/fork-init.ts`、`scripts/generate-redirects.ts`、測試與 README。

**結論：沒有成立的弱點。** 沒有找到哪一項的範圍比 TB1 寫的大，或組合起來變嚴重。這不表示整個專案是安全的。

| # | 候選 | 判定 | 理由 |
|---|---|---|---|
| C1 | HK4 把路徑原樣印到終端機 | 原本就有，T-0097 | 只有放回時上層是連結才印 |
| C2 | 第一次看 index 不認 gitlink | 誤報 | 實測 `git stash push` 會失敗，什麼都沒少；寫入不出靶場 |
| C3 | here-string 失敗時放行 | 已修 | 失敗就停下，那時什麼都沒改 |
| C4 | 只差大小寫的 index 連結 | 已接受（TB1） | |
| C5 | 檢查與使用之間換上連結：`cp`、`chmod` 會跟著走；換成 FIFO 會卡住 | 連結：已接受（TB1）。FIFO：第十九次會議接受（K4），TB1 才補上 | 要在 hook 執行期間以老師的身分執行程式。補權限前多看一次是不是連結。卡住時怎麼結束見 TB1 |
| C6 | hard link | 已接受（TB1） | git 不存 hard link |
| C7、C8 | HK9、`taken` 與 `git fsck` 的指引 | 已移除（T-0100） | 確認沒有殘留 |
| C9 | 留下的備份含其他沒 stage 的檔案 | 誤報 | 資料夾是 0700；README 有寫 |
| C10、C11 | 方向字元沒有跳脫；`fork:init` 三處原樣印出 | 原本就有，T-0097 | |
| C12 | 查到編號到刪除之間，別人也 stash | 原本就有；已縮小，沒有消掉 | 刪之前再確認一次 id；之後到 `git stash drop` 之間的一瞬仍會刪到別人的，寫進 TB1，T-0100 評估別的刪法 |
| C13～C15 | 解析 `ls -ld`；由 `PATH` 找指令；子行程忽略 PIPE | 誤報 | |
| C16 | `TMPDIR` 不是 UTF-8 時印出的路徑不對 | 交給 T-0100（第十九次會議，K3） | 不是安全問題，但訊息指到不存在的位置 |
| C17、C18 | A0 之後的競態；掛載點與 junction | 已接受或誤報 | |

**沒有涵蓋**：相依套件掃描、阻斷服務、Windows 上的 hook。
