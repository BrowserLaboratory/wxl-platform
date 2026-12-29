# T-0095：第 6 階段 code review

兩位 `harness-reviewer` 各看一軸，2026-12-29，範圍 `8e93f13..8bdd899`（照 test plan 第 3 版寫的程式）。之後照第十七次決議對齊（`e50a790`）；講 HK9 與 `taken` 的發現因此不再適用。發現是整理過的，不是原文。沒有高嚴重度的發現。改過的部分另外重審，見最後一節。

## Standards

| # | 發現 | 嚴重度 | 處置 |
|---|---|---|---|
| S1 | 新的 hook 程式只在 `PATH` 的 bash 跑過，沒有指明 3.2 | medium | 不改：這台機器的 `bash` 就是 `/bin/bash` 3.2.57，434 個案例都在它上面跑；CI 的 Linux 是 bash 5 |
| S2 | `POSIXLY_CORRECT` 時，`{ : < "$1"; }` 失敗會讓 shell 結束，善後中斷 | low–medium | 修：改用 subshell，補案例。bash 3.2 沒有重現，案例在 Linux CI 的 bash 5 上才驗得到 |
| S3 | `cat "$WORK/push-err"` 在沒人讀時改掉結束碼 | low | 修，補案例 |
| S4 | `look_at_index` 靠前一個函式留下的狀態 | low | 修 |
| S5 | 標頭第 6 點承諾得太多；三處註解過時（`preCommitRepo.ts` 檔頭、`fork-init.ts` 的 D9、`treeError`） | low | 修 |
| S6 | 測試：環境隔離沒有真的跑 hook、註解與程式相反、失敗時 `kept` 不歸零、權限沒還原會蓋掉真正的錯、兩處沒有隔離環境 | low–medium | 修 |
| S7 | `perform` 偵測殘留用 `existsSync`，別處用 `lstat`；B 模式每次都 `mkdir` | low | 修 |
| S8 | 執行時間沒有量 | medium | 量了：hook 的檔案單獨分六份約 4 分鐘；CI 的 `test` 見票的 Comments |
| S9 | Windows 上 `rmSync` 一個 junction 可能失敗 | low | 不成立：CI 的 windows-latest 在 `4d9968b` 通過 |
| S10 | `NO_LINKS` 有兩份定義；`changedFiles` 與 `actions` 平行；`isLeftOut` 部分重複；兩次 `ls-files`；命名 | low（判斷題） | 不改：C3 同時檢查兩份條件；`changedFiles` 有案例守著；其他改了不會更清楚 |
| S11 | 測試綁在 hook 送給 git 的完整參數上 | low（判斷題） | 不改：第十六次決議條件 8 要求比對完整參數，沒有對上時案例會失敗 |
| S12 | 設定 `S`、`T` 的權限時 `chmod` 不接受 | low | 不改：那時走 HK3 的權限那一句，說的是實話 |

## Spec

| # | 發現 | 嚴重度 | 處置 |
|---|---|---|---|
| P1 | 沒有 W9 加 HK3 的案例 | medium | 補 |
| P2 | 第二次檢查「每一層 × 有無 stash」缺兩格 | medium | 補。實測：有東西要 stash 時，git 會把 `platform` 或 `platform/public` 的連結換回資料夾，所以只有 HK2，舊版放回 |
| P3 | W4 只比對一個字 | low | 改成全文 |
| P4 | 只補權限的案例沒有證明內容沒重寫；B10 沒有比對還原；A4 的 FIFO 沒有時限、後段用的是資料夾 | low | 補 |
| P5 | W4 的 `\|\| :` 連 Node 的失敗也吞掉，超出規格 | low | 修：Node 失敗照舊停下，只有印不出去不影響；補案例 |
| P6 | README 兩處範圍寫窄了 | low | 修 |
| P7 | 寫到一半失敗時 `actions` 是空的，但先寫的檔案已經改了；規格沒說 | low | 不改，和 `changedFiles` 今天的行為相同；列進 PR「待委員會決定」 |
| P8 | `umask` 只在一個案例明設 | low | 不改：其他案例用 0600，不受常見的 umask 影響 |

HK 字樣、每個失敗出口、A0 之前沒有讀寫、時態表：讀碼沒有發現問題。
