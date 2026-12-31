# T-0102 第 8 階段

日期：2026-12-31。表面是終端機的指令（ADR-0010）：推上去的 `6e592ed90bea09219c67e4a8e20a25b63c27942f` 的拋棄式 clone，真的 `git commit`。macOS，git 2.54.0，bash 3.2.57，zsh 5.9，Node 依專案設定，git 說中文。

| 做了什麼 | 結果 |
|---|---|
| [`stage-8-T-0102.sh`](stage-8-T-0102.sh)：K1、K2。兩個值取自印出的訊息，篩選指令取自 README，貼進互動模式的 bash 與 zsh，第 2 步用 `git show` 核對後套用 | 28 項，失敗 0 項 |
| [`stage-8-T-0100.sh`](stage-8-T-0100.sh)：T-0100 的 L35 與其他列 | 81 項，失敗 0 項 |

K1（只有刪除、沒有備份；外來的改 `package.json`）與 K2（外來的只改說明頁、日期 2030 年）：篩選只印出自己的那一行，外來的沒有印；第 2 步自己的兩個都對，外來的主旨不對；套用之後沒 stage 的變更都回來，外來的內容沒有進來。

自己看到的輸出（K1，其餘列省略）：

```text
[pre-commit]     idvDKF pre-commit: stash unstaged changes
[pre-commit]   and the second line begins with
[pre-commit]     6e592ed90bea09219c67e4a8e20a25b63c27942f

自己的： On work: idvDKF pre-commit: stash unstaged changes
         6e592ed90bea09219c67e4a8e20a25b63c27942f 376ececd… cba305d8…
外來的： On main: zzzzzz pre-commit: stash unstaged changes
         6e592ed90bea09219c67e4a8e20a25b63c27942f 41e3c58e…
```

沒有涵蓋：Windows；Linux 只由 CI 跑測試；真的 GitHub 上的 PR（外來的分支由本機的另一個 clone 抓）；真人照著訊息做。

## RP0

- (a) `npm pkg get repository`：`type` 是 `git`，網址是根目錄 manifest 的，`directory` 是 `create-wxl`。
- (b) `node scripts/check-publish.mjs`：結束碼 1，`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`。
- (c) 見 PR 的 CI。
