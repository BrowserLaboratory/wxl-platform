# 委員 opus：第十五次會議

實測環境：macOS、git 2.54.0、bash 3.2.57，在拋棄式 clone 套上 `prototype-T-0095-hook.patch`，用 `preCommitRepo` 的暫存 repository 跑真的 hook（已刪除）。沒有在 Linux 或 bash 5 上跑。未標「實測」的是讀碼；推論另外標明。
路徑簡寫：hook＝`scripts/pre-commit.sh`；helper＝`tests/__helpers__/preCommitRepo.ts`；patch、measure、questions 在 `.proj.specs/0012-links-names-and-consent/review/`。

## 投票

| 項 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| TQ1 | **A，加兩個條件**（見下） | 照字面會蓋掉別人剛存的內容；C 要多一條規則與訊息，換不到更多保護 | measure 第 3 節；實測（下面兩個狀態） |
| TQ2 | **A** `could not be removed` | 檔案沒有要寫入，`could not be written` 會說錯事情 | patch 的 `put_back`；measure 第 3 節 |
| TQ3 | **A** | 工作目錄沒有資料夾時，stash 會把連結放進工作目錄，早停才是什麼都沒動 | measure 第 1 節第 5 列 |
| TQ4 | **A** | 根目錄不能搜尋時，資料夾本身就看不到；逐檔列出等於宣稱看過底下 | `traceability.md:486`、`:488` |
| TQ5 | **照建議** | 走訪不跟隨連結（`isDirectory`、`isFile` 對連結都是 false），預覽印同一句是真的；A0 與其他拒絕時也要是空陣列 | `scripts/fork-init.ts:1956-1975` |
| TQ6 | **照建議** W8 → HK1 → O6 | O6 會叫老師把 `platform/` 全部 stage，先印會讓他把連結也 stage 進去 | hook 的 O6 訊息；patch 的插入位置在兩者之間 |
| TQ7 | **照建議，更正一處** | F15 的契約仍測得到：`redirectsFor` 在算內容時呼叫，在 A0 之後、第一次寫入之前。但「uncaught failure」不是「斷言不變」：它現在斷言 stderr 含 `EISDIR`，換方法後要改成新的錯誤文字 | `scripts/fork-init.ts:1715`、`:1258`；`fork-init.test.ts:5692`、`:5840` 起 |
| TQ8-1 空資料夾 | 接受 | 與現在相同，沒有內容遺失 | hook 的 `mkdir -p` |
| TQ8-2 `git add` 中斷 | 接受 | 實測：`git add` 成功後立刻 SIGINT，舊版放回、stash 沒有多、結束碼 130 | 實測 |
| TQ8-3 Windows | 接受，但 C3 要涵蓋 B 區 | 第 8 階段寫的是「area L 不可略過」，L21、L23 是 hook 的列，C3 只管 A 區 | `traceability.md` 的 Stage 8、F3 列 |
| TQ8-4 檢查到 `cp` 之間 | 接受 | TB1 已寫 | `traceability.md:395` |
| TQ8-5 備份不自動清 | 接受 | 那可能是唯一一份 | HK3 |
| ⚠ 列 | 核准 A7–A10、B4、B10；**B5–B8 補完下面的案例後核准** | 行為方向正確，缺的是失敗出口 | 反例 1、2、3 |
| ★ 列 | 核准 B3、B8；B7 依 TQ1 的條件 | | |
| ◆ 列 | 核准 | 依上面各票 | |
| 既有測試表 | 核准，更正 TQ7 那一處 | 57 個只多兩個空欄位，要用共用函式固定比對「空」，不可改成忽略這兩欄 | 計畫「既有測試」 |

### TQ1 的判定與兩個條件

「hook 還沒寫入」用旗標判定即可：`WROTE=true` 設在 `cp` **之前**，訊號落在兩者之間時會當成已寫入，這是安全的一邊。產生器寫的是 `$WORK/expected`，寫到一半不會碰到目標。`set -e` 讓 `cp` 失敗時，旗標已經是 true，之後靠 `cmp` 判斷；實測唯讀的 `_redirects`（0444）走這條路，內容與權限都不變。

A 之下仍有兩個狀態，舊版**既沒放回也沒備份，也沒有訊息**（都是實測）：

1. **第二次檢查拒絕（HK2），而這次不必 stash**：`_redirects` 在驗證期間被換成連結。原型的 `put_back` 只在 `PUSH_STARTED` 或 `WROTE` 時執行，所以直接 `rm -rf "$WORK"`，刪掉老師未暫存內容的唯一副本。必須 stash 的同一個狀態則有 HK3。**條件一**：HK2 一律經過 `put_back`。
2. **stash 弄丟資料夾，之後別的程式又建立 `_redirects`，然後驗證拒絕**：檔案存在，所以不放回，備份也刪了。**條件二**：push 結束後記下 `_redirects` 是否還在；若是 hook 的 stash 弄丟的，而現在的內容又與備份不同，就不蓋掉、保留備份並印出位置。若委員會認為太罕見，至少寫進 TQ8。

## 反例

### 1. 輸出端先關閉時，hook 被 SIGPIPE 結束（高；實測，現在的 hook 也有）

- **寫錯方式**：訊息直接用 `echo >&2`，善後時只忽略 INT、TERM、HUP。原型就是這樣。
- **結果**：
  - `git commit 2>&1 | head -1`，手改過 `_redirects` 又有未暫存檔案：W3 印不出去，**commit 沒有成立，多了一個沒人知道的 stash**，`_redirects` 是產生的內容。現在的 hook 結果相同。
  - 直接執行 hook，資料夾弄丟且 stash 放不回去：`keep_entry` 的 `echo` 先死，後面的 `put_back` 沒跑；`_redirects` 不在，stash 與暫存資料夾都留著，沒有任何訊息。**「先還原 stash 再放回」把放回排在會印訊息的程式後面**，所以這裡特別要緊。
- **修法要小心**：只加 `trap '' PIPE` 不夠。實測第一種情形仍多一個 stash；推論是 bash 3.2 把沒寫出去的文字留在緩衝區，混進後面 `$(…)` 的結果，`drop_entry` 因此比對不到。改成在 subshell 裡印（`( echo … ) || :`）後，上面的狀態都正確，commit 也成立。
- **SIGQUIT（Ctrl-\\）**：實測 `_redirects` 不見、stash 留著、結束碼 131、沒有訊息；加進 trap 後正確。
- **守不住的列**：B6、B8、B11，訊號只列三種。
- **要補**：B6 加「stderr 的讀取端已關閉」× {W3、HK2、stash 放不回去} 與 SIGQUIT；斷言 `_redirects`、stash 數量與暫存資料夾。

### 2. HK2 刪掉唯一的備份（高；實測）

- **寫錯方式**：見 TQ1 的狀態 1。
- **守不住的列**：B5 的第一個案例寫「stash 放回」，只用必須 stash 的狀態也能全綠。
- **要補**：B5 的每個案例各跑一次「必須 stash」與「不必 stash」；不必 stash 時斷言 HK2 加 HK3，備份內容相同。

### 3. 假 git 經由 `git commit` 時不會被呼叫（高；實測）

- **寫錯方式**：把測試的 `git` 放在 `PATH` 最前面，再用真的 `git commit` 觸發。實測那個假 git **一次都沒被呼叫**；推論是 git 執行 hook 時把自己的 exec path 放到 `PATH` 前面。案例於是走正常路徑，若斷言只看「內容還在」就可能空過。
- **另一個落差**：假 git 用 `rm -rf` 弄丟資料夾，留下的是「不存在」。真的 git 遇到 R-2 時，留下的是**連結**。實測在第一次檢查後才換掉 index、讓真的 `git stash push` 去弄丟：結果是 HK3、備份留著，**不是放回**。所以 B6 只證明了「不存在」這一半。
- **守不住的列**：B5、B6、B8、B10。
- **要補**：(a) 每個用假 git 的案例都斷言它確實被呼叫過（寫標記檔）；(b) 經 `git commit` 的改用 `GIT_EXEC_PATH`，做法照 `gitChildBlocker`（helper 第 747 行起）；(c) 加一個由真的 `git stash push` 弄丟資料夾的案例，期望 HK3；(d) 第 8 階段的「`git add` 失敗」要寫明怎麼造。

### 4. 「什麼都沒改」的比對工具看不到這張票要防的東西（高；helper 的權限與空資料夾為實測，其餘讀碼）

- **`fork-init.test.ts` 的 `snapshotTree`** 只列一般檔案（第 69–97 行）：連結、FIFO、資料夾都不在快照裡。把壞連結刪掉再拒絕，A1、A3 仍可能全綠。
- **hook 的 `snapshot`** 只記執行位元、不記空資料夾：實測把 `_redirects` 改成 0600、再多一個空資料夾，快照完全相同。它對連結以外的東西都直接 `readFileSync`，遇到 FIFO 會讓**測試自己**卡住，遇到讀不到的檔案會丟例外。
- **守不住的列**：A1–A3、B1、B2、B6 的「權限位元相同」。
- **要補**：兩邊都改用以 `lstat` 為準的快照，記下型別、連結目標、完整 mode、資料夾；FIFO 與讀不到的只記型別與 mode。先用一個「刪掉連結」的 mutation 證明它會紅。

### 5. 預覽與執行一致，但兩邊一起說錯（中；讀碼）

- **寫錯方式**：每個分支自己 `push` 一筆 `actions`、再自己寫檔。`deploy.yml` 就有五個分支這樣寫（`fork-init.ts:1785-1872`）。漏列一個寫入，或把 `create` 標成 `change`，預覽與執行仍完全相同。
- **守不住的列**：A10 的「預覽再執行，路徑、動作、順序相同」。
- **要補**：用執行前後的樹差異當標準答案：多出來的＝`created`，內容不同＝`changed`，不見的＝`deleted`，集合必須與 `actions` 完全相等（含殘留的暫存檔）。跑遍 {不帶 `--host`、兩種 host、`--primary-locale`、`--site-name`、B 模式} × `deploy.yml` 的四種狀態。

### 6. 不分大小寫的檔案系統繞過 index 檢查（低；實測）

- **寫錯方式**：index 裡的連結叫 `platform/Public`，磁碟上是 `platform/public`，`core.ignorecase=true`。`git ls-files -s -- platform/public` 找不到它，第一次檢查放行。實測之後以 HK2 停下，`_redirects` 有放回，但**資料夾裡被忽略的檔案不見了**，違反 L26。
- **守不住的列**：B2。
- **要補**：`core.ignorecase` 為 true 時用 `:(icase)` 查；或寫進 TB1 的「不保護」。我接受後者。

**測試讀到機器設定**：`isolatedEnv`（helper 第 108 行起）只濾掉 `GIT_*`，`BASH_ENV`、`POSIXLY_CORRECT`、`CDPATH`、`NODE_OPTIONS`、`LC_ALL` 都會傳進去。實測 `POSIXLY_CORRECT=1` 時 HK1 仍正確，所以這不是產品問題；但逐字比對 stderr 的案例應清掉這些變數。比對權限的案例要自己 `chmod`，不要依賴 umask。

## 規格要改的地方

| 位置 | 要補的句子 |
|---|---|
| D11 | 「hook 還沒寫入時，只在檔案不在的時候放回；已經存在的內容不動。」（TQ1） |
| D11 | 「接得住的」清單加上 SIGQUIT 與「輸出端已關閉」；印訊息失敗不得改變結束碼、還原或放回。 |
| D11、HK2 | 「第二次檢查拒絕時，不論有沒有 stash，備份都不得在沒有放回也沒有 HK3 的情況下刪除。」 |
| L26 | 刪去「工作目錄是資料夾」的條件（TQ3）。 |
| L6 | 改成「每個固定路徑，或它上面第一個看不到的資料夾」（TQ4）。 |
| L31 | 加：stderr 已關閉、SIGQUIT、由真的 stash 留下連結（期望 HK3）、別的程式存了新內容（期望留著）。 |
| L29 | 註明不必 stash 的情形。 |
| HK5 | `<state>` 可為 `could not be removed`（TQ2）。 |
| HK3 | `<file>` 一律是絕對路徑：實測 `TMPDIR=tmp` 時印出相對路徑 `tmp/wxl-pre-commit.…/saved`。 |
| Schemas | `skippedLinks: string[]`，拒絕時是空陣列（TQ5）。 |
| HK1 | 先後 W8 → HK1 → O6（TQ6）。 |
| 覆寫表 | TQ7 的五列；「uncaught failure」註明錯誤文字會變。 |
| TB1 | 不分大小寫的檔案系統（反例 6，若不修）。 |

## 結論

補上反例 1～5 的案例，並把 TQ1 的條件一寫進 D11 之後，這份 test plan 可以定案；反例 6 與條件二可以列為已知限制。
