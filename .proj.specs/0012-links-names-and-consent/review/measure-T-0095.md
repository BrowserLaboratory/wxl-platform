# T-0095：第 5 階段的量測

日期：2026-12-29，基準 `0c064f3`，macOS，git 2.54.0，bash 3.2.57。CI 的 git 是 2.56.1，沒有在那裡量過。
重跑：`bash measure-T-0095.sh`（只用 git）；`measure-T-0095-hook.ts` 的檔頭寫了用法（真的 hook）。原型是 `prototype-T-0095-hook.patch`，只套在拋棄式的 clone，沒有進產品。

## 1. hook 用的那一句 `git stash push`

| 狀態 | 結果 |
|---|---|
| index 的 `platform/public` 是連結或檔案，工作目錄是資料夾，裡面只有 `_redirects` 與被忽略的檔案 | 結束碼 0；兩個檔案都不見，stash 裡也沒有。R-2 成立，**被忽略的檔案也一起不見** |
| 同上，但資料夾裡還有 git 看得到的別的檔案 | push 自己失敗（結束碼 1），什麼都沒少 |
| index 的 `platform/public` 是 gitlink（submodule） | push 自己失敗，什麼都沒少 |
| index 的 `platform` 是連結或檔案 | push 自己失敗，什麼都沒少 |
| index 的 `platform/public` 是連結，工作目錄裡沒有這個資料夾 | 結束碼 0；**連結被放進工作目錄**，之後讀 `_redirects` 讀到的是外面的檔案 |
| `platform/public` 整個未追蹤；`_redirects` 是資料夾裡唯一的檔案；`_redirects` 已從 index 移除 | `_redirects` 都留著 |

## 2. 真的 hook：現況與原型

27 個狀態各跑一次。現況的問題：

| 狀態 | 現在 | 原型 |
|---|---|---|
| `_redirects` 連到外面 | commit 成功，**外面的檔案被覆寫** | HK1，外面不變 |
| `_redirects` 是 FIFO | 卡住，20 秒後由測試結束它 | HK1，立刻 |
| L26 兩種 | `platform/public` 整個不見 | HK1，什麼都沒動 |
| 寫入後 `_redirects` 或 `platform/public` 變成連結，`git add` 失敗 | **舊版寫進外面的檔案** | HK3，備份留著，外面不變 |
| stash 弄丟資料夾，之後驗證拒絕、push 失敗、或 stash 放不回去 | `_redirects` 不見 | 放回，資料夾重建 |
| stash 之後 `platform/public` 是連到外面的連結 | **舊版寫進外面** | HK2；git 還原 stash 時把連結換回資料夾，`_redirects` 放回 |
| `platform/public` 在那時不可寫 | 沒有訊息說檔案不見 | HK3 `could not be written` |
| 驗證拒絕，`_redirects` 沒變而且唯讀 | 不變 | 不變，不印 HK3 |

順序「先還原 stash，再看三層，再放回」可行。`tests/pre-commit-sh.test.ts` 的既有案例在原型上全部通過，H25、H50、H51、H52 也在內。

## 3. 量到而規格沒寫的

- **照 D11 的字面放回，會蓋掉驗證期間別的程式存進 `_redirects` 的新內容**。現在不會：還沒寫入就停下時，hook 不碰這個檔。見問題 TQ1。
- `platform/public` 不可寫時，`rm -f` 結束碼 1，HK5 沒有對應的狀態字樣。見 TQ2。
- bash 的 `-e` 在資料夾沒有搜尋權限時也說「不存在」。原型用 `cd` 進上層來分辨 `absent` 與 `could not be checked`。
- 既有的 `_redirects` 可寫、資料夾不可寫時，覆寫仍成功，不會走到 HK3。L27 的那個案例要先讓檔案不在。

## 4. `fork:init` 的原型對既有測試的影響

| 測試 | 結果 |
|---|---|
| `fork-init.test.ts` | 95 個案例要改；逐項列在 test plan「既有測試」。28 個因為 A0（其中 7 個是造出失敗的方法被 A0 先擋），10 個因為時態與清單格式，57 個只因為共用的比對函式要多兩個欄位 |
| 其他 root 測試（不含 `pre-commit-sh`） | 5947 過，0 失敗，2 略過 |
| create-wxl 的測試 | 1460 過，0 失敗，2 略過 |

沒有量：Windows 上的任何一項；Linux 上的 FIFO 與權限（交給 CI）。
