# 委員 opus：第十六次會議

這一次只讀碼，沒有做實驗；引用的實測都是作者的（`measure-T-0095.md` 第 5 節）。標「推論」的沒有人量過。
簡寫：hook＝`scripts/pre-commit.sh`；矩陣＝`traceability.md`；計畫＝`docs/reviews/test-plan-T-0095.md`；原型＝`review/prototype-T-0095-hook.patch`。

## 投票

| 項 | 票 | 理由 | 證據 |
|---|---|---|---|
| TQ9 | **A** | 檔案已放回、`_redirects` 已 stage，內容沒有錯；擋下只會讓老師重試，每試一次多一個 entry。條件 3 要的是「不得默默」，HK8 已做到。附帶條件：HK8 的字樣要改（問題 2） | `T-0095-questions-2.md` 的 TQ9（實測）；hook:419-424，現在 drop 的結果不影響結束碼 |
| TQ10 | **A** | `on_signal` 在 `finish` 裡再 `exit`，會丟掉整段善後；`finish` 本來就決定忽略訊號，A 只是把這個決定提早一兩個指令 | hook:369-373、429-432；`measure-T-0095.md` 第 5 節（實測） |

TQ10 的案例請補兩點：INT、TERM、HUP、QUIT 各跑一次；`kill` 沒有插進副本時，案例要失敗。

## 落實檢查

### 定案前要改

1. **條件 1：比不出來時，HK3、HK6、HK7 會說不知道的事。** D11 把「無法比較」當成不同（矩陣:58），B7 也有「`cmp` 失敗算不同」（計畫 B7 列），但 HK3 只有 `was changed while the hook ran` 可用（矩陣:245），HK6、HK7 的固定文字也這樣說（矩陣:246-247）。這時 hook 並不知道檔案有沒有被改過。
   - 補：給「比不出來」一個自己的狀態，例如 `could not be compared with the version from before this commit`；HK6、HK7 也要有對應說法。B7、B8 各一例比對全文。

2. **條件 1、3：HK8 的指示可能讓老師刪錯 entry。** 它叫老師執行不帶參數的 `git stash drop`（矩陣:248），那會刪最上面的一個，不一定是 hook 的 `<id>`；而 `drop` 不接受 commit id。hook 自己是用 `stash@{n}` 找到才刪的（hook:300-309）。
   - 補：改成「用 `git stash list --format='%gd %H'` 找到這個 id，再 `git stash drop stash@{n}`」。B9 補一例：hook 的 entry 不在最上面。
   - 同一句說「unstaged changes under platform/ are back」，後面卻可能接著 HK3 說 `_redirects` 沒放回。加上「other than _redirects」，並補 HK8 加 HK3 的案例。

3. **條件 1：「只補權限」那一步失敗時，可能無聲弄丟舊版。** 原型在內容相同、權限不同時用 `cp -p` 整份重寫，失敗用 `|| :` 吞掉，然後回傳成功，備份就刪掉了（原型:181-184）。推論：`cp` 會先清空目標，磁碟滿時檔案變成空的或只剩一半，備份也沒了。這也違反 D11 的「A file with the old version's bytes is not written again, except for its mode」（矩陣:58）。
   - 補：B6 加「內容相同、權限不同，而補權限那一步失敗」，斷言內容仍在，或備份留著並有 HK3。規格寫明只改權限、不重寫內容，或失敗時走 HK3。

4. **條件 3：`refs/stash` 真的壞掉時，不一定走到 HK9。** 現在的分界是結束碼：1 當成「沒有 stash」，大於 1 才算讀不到（hook:441-449；原型:222-228）。作者的案例用假 git 回 128（`measure-T-0095-hook.ts:104`）。推論：`git rev-parse -q --verify` 遇到壞掉或沒有權限讀的 ref，也可能回 1，這時 entry 仍會默默留下。
   - 補：B9 加一例用真的 git，push 之後讓 `refs/stash` 壞掉或讀不到。若回 1，至少在「push 之前有 entry、之後卻是空的」與「push 成功卻認不出 entry」時走 HK9。

### 小修，改字即可

5. **條件 1：HK9 說得太滿。** 「The hook's copies of those files」（矩陣:249）只包含一般檔案：連結不複製，刪除也不在裡面（hook:531-536）。改成「copies of the regular files among them」，免得老師以為有全部的備份而刪掉 stash。
6. **條件 3：允許多一個 entry 的清單和決議不一致。** 計畫:20 只列 B6「放不回去」與 B9 三種。決議另外允許「index 不見」；push 中途停下、改到 repository 自己的 index 時，現有的 `keep_entry_for_index` 也會留 entry（hook:414-417）。L31 的「but where the stash could not be put back」（矩陣:520）同樣沒寫到這兩種。
7. **條件 7：A4 的 FIFO 案例要寫明參數。** `_redirects` 只有帶 `--primary-locale` 時才是固定路徑（矩陣:135），沒帶就不會有 A0。
8. **條件 10：`--plain-form` 結尾沒有 NUL 的契約只在計畫裡**（計畫:68），規格 R10 只寫「NUL separated」（矩陣:91）。補一句進 R10。
9. **條件 11：文件只寫 HK3、HK6 之後怎麼做**（計畫 D 區；矩陣 X-1 只寫 HK3）。補 HK9 留下的資料夾，X-1 同步。

條件 2、4、5、6、8、9：沒有發現問題。條件 4 的「被呼叫過、哪一步、交給真 git、`GIT_EXEC_PATH`」都已寫進共用工具與第 8 階段（計畫:19、:108）；提醒一點，放在 `GIT_EXEC_PATH` 的假 git 也可能收到 git 自己呼叫的子指令（推論），計次時要比對完整參數。

## 結論

test plan 第 2 版補上問題 1～4（字樣、規格句與各自的案例）之後可以定案；5～9 是文字修正，可以一起改，由 master 核對，不需要再開會。
