# 候選票：epic 0012

epic 結案時列給使用者挑選。前面幾項從 [`review/disposition-round-2.md`](review/disposition-round-2.md) 搬來，後面幾項來自委員會第十三次會議（[`committee/session13/decision-13.md`](committee/session13/decision-13.md)）與 T-0094 的審查。

## 第 3 階段留下的

- **create-wxl 找 git 的規則（Q11，三比二決定不在這個 epic 改）**。要一起處理的差異：Windows 上沒有磁碟代號或 UNC 的項目；選中的執行檔本身的實體路徑；不分大小寫找 `PATH` 只在 Windows 做。另外，`upgrade` 與 create-wxl 其他的 git 呼叫都沒有停用 `core.fsmonitor`。測試要用 Windows 的路徑語意，現有的測試注入平台之後仍用本機的路徑函式。**少數意見（astra、sol）**：這是已知的缺口，而且就在老師會對既有靶場執行的 `upgrade` 裡；註解只能解釋差異，不能保護老師。epic 結案時要列給使用者。
- keygen 打包編輯器與系統留下的檔案（R-8）。
- Windows 上以裸名啟動的程式（R-5）。

`app`、`flag` 指到 `src/` 之外（R-9）不再是候選：第十三次會議決定在這個 epic 內做，見 T-0099。

## 第十三次會議

- **檔名像樣式時誤說「沒有忽略」（V1）**。被忽略的檔案叫 `*.log`，剛好吻合已追蹤的 `app.log` 時，`check-ignore` 會說沒有忽略；目前是已知限制，有測試固定。做法：`check-ignore --no-index` 減去 `git --literal-pathspecs ls-files`。opus 實測這兩個指令各自的答案正確，組合沒有做成程式；要改「最多兩次呼叫」。
- **hook 與產生器以裸名啟動 git（V3）**。範圍是整個 hook 與產生器，和上面 create-wxl 那一項一起看。可以一併做：說明頁資料夾由一般檔案變成連結時 hook 認不出來，opus 指出只差 `--diff-filter=T` 那一行多一個 `':(glob)platform/*/challenge/*'`，實測不影響 0007 的 H24。
- **低嚴重度，只留紀錄**：問 git 時設 `GIT_NO_LAZY_FETCH`（推論）；L1 沒有納入「留下痕跡的假 git」案例；Windows 上三個指令的層級與 `realpathSync.native` 的大小寫別名沒有案例。

## 第十四次會議

- **小寫的 flag 過不了 L4**。閘門與 hook 都收 `flag{…}`、`Ctf{…}`，但 `scripts/challenge-verify-blind.ts` 的預設式子只收大寫，解出來也判失敗（實測）；wxl-create 給解題測試的式子也分大小寫，L3 會失敗（推論）。做法：兩處改用 `FLAG_VALUE_SHAPE`。
- **`src/` 裡有兩個指回自己的連結時，掃描停不下來**。一個連結 32 到 33 個檔案、十幾毫秒內結束；兩個連結超過 8 秒沒有結束（實測）。keygen 用同一個掃描，今天就是如此。可以併入 T-0099 評估，由它的計畫決定。
- **`src/` 裡的一般附檔是 FIFO 時，內容分析會一直等**，hook 也是（安全審查 F2，讀碼）。只能用複製來的資料夾帶進來，git 帶不了；以前就是如此。N49–N51 只管 app、flag 與檢查會開的檔案，不含附檔。`challenge:analyze` 現在也會等一個是 FIFO 的 `.fsignore`，這是 T-0096 新增的。同樣交給 T-0099 的計畫評估。

## 第十八次會議

- **L2 的成功測試預寫了產物，也只檢查指令的名稱**。把 keygen 的 slug 換成別題，或讓 `wasm-tools validate` 指向別的 WASM，測試可能照樣通過（sol，推論；既有測試的缺口）。
- **CI 的 Windows job 加上這張票可攜的測試**：`tests/challenge-analyze.test.ts` 與 L2 的測試。`gate-hook-agree` 與 `create-commit` 在 Windows 本來就整組略過。

## 第十五次會議

- **hook 沒有在 Windows 上驗證**（sol 的少數意見）。hook 是 bash，Windows 的老師用 Git Bash 執行；T-0095 加的檢查沒有一道在 Windows 跑過。至少要驗證基本的連結與 junction。

## 發布說明要寫的（結案時帶走，不是候選票）

- **用舊樣板建立的 flask 題目，L2 會從通過變成失敗**（T-0096）。`app.py` 結尾還留著 `if __name__ == '__main__':` 與 `app.run(…)` 的題目，`challenge:verify` 與 commit 都會拒絕，並說明要拿掉哪一行。這種題目本來就跑不起來：Browser 面板是空的，頁面送不出請求。
- **hook 變寬鬆**（T-0096）：提到 `localhost` 的題目，以及 flag 用小寫或大小寫混合寫成 `flag{…}` 的題目，之後可以 commit。小寫的 flag 還過不了盲解（L4）。
- **`fork:init` 遇到連結會停下**（T-0095）：要讀寫的檔案、上層資料夾或暫存路徑是連結、讀不到或不是檔案時，以前會照樣執行，現在一次列出全部路徑、結束碼 1、什麼都不改。要先把檔案本身放回那裡再執行。
- **hook 遇到連結會擋下 commit**（T-0095）：這次 commit 要重建 `_redirects`，而它或上層的 `platform`、`platform/public` 是連結時停下。hook 失敗時可能在暫存資料夾留下備份並印出位置，不會自動清掉；README 寫了怎麼取回。
- **預覽的字樣變了**（T-0095）：`fork:init` 的預覽改成「會做什麼」的時態，並列出每個要建立、改寫、刪除的檔案。
