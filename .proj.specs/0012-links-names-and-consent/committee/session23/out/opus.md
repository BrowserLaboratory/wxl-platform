# opus：第二十三次會議的回覆

「實測」是我在拋棄式 repository 跑真的 git 2.54.0、bash 3.2.57 與真的 hook（現行版與原型），`node` 換成只回固定清單的替身，做完已刪。沒有跑既有的測試，也沒有重跑產生器的檢查。行號：`pre-commit.sh` 是現行版，`patch` 是原型。

## 表一

| 項 | 票 | 理由 | 證據 |
|---|---|---|---|
| TQ25 | **A，加一個條件**：主旨前面加這次執行的識別碼 | 三項都符合卻不是自己的，造得出兩種，見反例 1。做法：`-m "${WORK##*.} pre-commit: stash unstaged changes"`，認領時比對含識別碼的結尾。主旨仍以 HK9 引用的字樣結尾，**HK9 不必改字**。「同一個 `HEAD` 上的另一個 hook」就不再是已知限制 | 實測；`patch` 的 `own_entry`。要跟著改的測試常數有兩處：`tests/pre-commit-sh.test.ts:3250`、`tests/__helpers__/preCommitRepo.ts:851` |
| TQ25 反向（是自己的卻不符合） | 沒有找到 | `--amend`、merge 進行中、detached HEAD、中文分支名、`i18n.commitEncoding=big5` 加非 UTF-8 的人名，原型都認得，回傳 0。沒有 `HEAD` 時，有未暫存的就由 O6 先停，全部暫存的照常成立 | 實測；`pre-commit.sh:309` |
| TQ26 | **A** | 產生器的 `--staged` 只讀 index，從不呼叫 `checkSourceLayout`，所以只觸發不會停。修法只看 index 裡固定的幾個路徑，說明頁、刪除、移除連結都不會命中。會多擋的只有 `HEAD` 裡已有這種連結的靶場，而它的 build 今天就失敗。句子要由 `source-layout.ts` 匯出共用，不要像原型抄一份 | `generate-redirects.ts:701-720`（讀碼）；`source-layout.ts:43,149`；量測第 3 節 |
| TQ27 | **A** | 第十九次已說沒有辦法就維持。加了識別碼也擋不住這個窗口，因為 `drop` 仍然靠名稱 | 量測第 5 節；`pre-commit.sh:399-400` |
| TQ28 | **B，支持主席** | 問題檔寫的修法（迴圈後補 `\|\| exit 1`）照字面做會**弄丟老師的內容**，見反例 2，而且沒有原型。不處理時：要有人在執行中刪掉暫存資料夾裡的檔案才會遇到；`validate` 不見會跳過驗證，commit 成立，之後由 `challenge:validate` 或 CI 擋（推論）；`to-copy` 不見則檔案停在 git 轉換過的換行 | 實測；`pre-commit.sh:727-733,789-791` |
| TQ29-1 | **同意** | 不比備份就漏掉只改換行 | 量測第 1 節 |
| TQ29-2 | **同意** `--full-index` | 大的文字檔仍會寫出整份差異，但可以接受：約 80 MB 的文字檔改了部分行，1.2 秒、11.5 MB | 實測 |
| TQ29-3 | **A** | 沒有找到會多擋的 commit。追蹤的檔案換成 FIFO 時，結束碼是 128、什麼都沒動。但原型的 `\|\| return 1` 把 git 的 128 變成 1，和 A 說的「結束碼是 git 的」不符，要改成 `\|\| return` | 實測；`patch` 的 `record` |
| 範圍 | **不拆票，拿掉 C6** | 其餘都是 Notes 已有的項目。E 組和 stash 無關，若 A、B 組卡住，它是第一個可以拆出去的 | test plan 第 50、59-66 行 |
| ⚠ 列 | 同意 | B1、B2 要補反例 1、3 的案例 | |
| ★ 列 | 同意 A4、A10、B1、B2、E1；**不同意 C6** | 見 TQ28 | |
| ⛔ 列 | 同意 | A 組與 B 組擋下的，今天都是變更不見或套用到別人的內容。E3 的代價已說明 | |
| 已知限制 | 同意五項；**第四項寫錯，要改** | `assume-unchanged` 不是「看不到」而已，見反例 4。第一項加了識別碼就可以刪 | 實測 |

## 反例

1. **三項都符合，卻是別人的 entry（高）**。
   - 另一個 worktree 在同一個 `HEAD`、用同一句主旨，在 hook 的 push 之後 stash：原型把它的檔案寫進我的工作目錄，回傳 1，印 W9。W9 給的 `git restore --staged --source=<它的 id>^2` 照做會蓋掉我暫存的內容（指令是實測印出的，後果是推論）。兩邊的 index 在 `platform/` 底下相同時，會照常刪掉它的 entry（讀碼）。
   - 以前的 hook 留下的 entry，`HEAD` 沒變；push 前讀不到 `refs/stash`、push 失敗、之後又讀得到：原型把舊的 entry 套用到工作目錄。
   - 兩種加了識別碼後都不再發生：第一種印 HK9，第二種只剩 push 的結束碼。本專案常有幾個 worktree 從同一個 commit 開始，所以值得做。
   - **要補**：B1 加「同 `HEAD`、同主旨、另一個 worktree」；B2 加「同 `HEAD` 的舊 hook entry」。
2. **`done < 檔案 || exit 1` 會關掉迴圈裡的 `set -e`（高，若採 TQ28 的 A）**。在 `to-copy` 的迴圈這樣寫，再讓假 `cp` 只寫出一個位元組就失敗（像磁碟滿了）：原型是回傳 1、檔案完好；改過的版本**回傳 0、commit 可以成立，老師的檔案只剩那一個位元組，entry 已刪**。test plan 只測「檔案不見」，全部會過。日後做候選票時，要在迴圈前用獨立的一行檢查，或在迴圈裡每個指令各自處理。
   - **現在就補一個回歸案例**：備份的 `cp -p` 失敗時，push 沒有執行，檔案沒變。C1 守的是還原時的 `cp`，不是這一個。
3. **「有兩個以上的上一代」這個條件沒有案例守住（中）**。B2 的「一般的 commit」若主旨或上一代也不同，拿掉結構條件仍是綠的。要用只有一個上一代、而且它是 `HEAD`、主旨也相符的 commit。拿掉結構條件的版本把這種 commit 當成自己的，回傳 1、印 W9（實測）。同理，三個 mutation 都要用「只違反那一項」的 entry；加了識別碼，它也要有一個。
4. **`assume-unchanged` 的檔案內容會消失（高，但早就有，不是這張票造成）**。檔案標了 `assume-unchanged` 而且改過，同時另有一個未暫存的變更：現行 hook 與原型都回傳 0、沒有訊息，那個檔案變回 `HEAD` 的內容，stash 與 `.git` 裡都找不到原本的內容。不必 `refs/stash` 壞掉，一般的 commit 就會發生。單獨用 `git stash push` 也一樣，所以是 git 的行為。`skip-worktree` 的檔案沒有事，sparse checkout 也正常。這張票不修；限制要寫出後果，另列候選票。
5. **`look_whether_taken` 一開始就設 `TAKEN=yes`（低，讀碼）**。比較途中收到訊號時，`finish` 會直接採用這個值，什麼都沒收走也印 HK9。我送 SIGINT 的那一次沒有造出來（當時結束碼 130、沒有 HK9），因為假 `git` 可能沒在那個時間點送到。改成比完才設值，並在 A7 或 A11 補一例：push 什麼都沒收、比較途中 SIGINT，130 而沒有 HK9。
6. **效能沒有上限（低）**。3000 個追蹤檔案的 repository 裡，只改 `README` 的 commit 從 65 變 94 毫秒，因為原型把連結的判斷放在最前面。200 個未暫存檔案時量到現行 8.0 秒、原型 3.9 秒，原型反而快，可見當時機器有別的負載，這一組不能拿來比較；前一組的差距也只當作方向。test plan 應寫明：連結的判斷放在預篩沒有命中之後；預篩之外的 commit 最多多一次 git 呼叫，不啟動 Node；找到自己的 entry 時不做第二份紀錄。用假 `git` 數次數，不要量時間。

**dossier 問到的其他狀態**：submodule 裡有未 commit 的改動時，push 收不到它，原型不誤報，旁邊有刪除時也照常還原（實測）。`git add -N` 的檔案今天就讓 push 失敗，原型相同（實測）。誤報要「找不到自己的 entry」同時成立才會出現，所以一般的 commit 幾乎不會遇到（讀碼）。執行機器的 git 設定不會進到測試：fixture 換掉了 `HOME`、`GIT_CONFIG_GLOBAL`，並設 `GIT_CONFIG_NOSYSTEM`（`preCommitRepo.ts:128-129`）。假 `git` 的呼叫次數，共用規則已要求斷言（test plan 第 13 行）。

## 規格要改的地方

- **D28**：補「一個 id 要同時符合四項才是 hook 自己的：和 push 之前不同；是有兩個以上上一代的 commit；第一個上一代是 push 之前的 `HEAD`；主旨以這次執行的識別碼加 hook 的字樣結尾」。再補 TQ29 的三點。
- **HK9**：訊息不改；「The words between the quotes are the message the hook gives its stash」改成那是訊息的結尾，前面另有這次執行的識別碼。
- **L35**：補 B1、B2，含另一個 worktree 與舊的 hook entry。
- **N50**：「passes the hook until T-0100」改成由 hook 以 PL-E07 停下；補「`HEAD` 裡已有這種連結時，每個觸發 hook 的 commit 都會停下，移除它的除外」。
- **TB1**：「T-0100 looks for another way」改成找過、沒有。
- **D11 的「Not covered」**：拿掉認不出 entry 的一段；加上 `assume-unchanged` 的後果。
- **候選票兩張**：TQ28 的五處（附反例 2 的警告）；`assume-unchanged` 的檔案。
- **給老師的新訊息**：不需要。

這份 test plan 補上這幾項之後可以定案：TQ25 的識別碼與反例 1、3 的案例，拿掉 C6 並加上備份 `cp -p` 失敗的回歸，反例 5 的案例，反例 6 的呼叫次數上限，以及改正 `assume-unchanged` 的限制。
