# 量測：`app`、`flag` 的路徑、上層連結與 FIFO（T-0099，第 5 階段之前）

日期：2026-12-29。基準 `68b79e5`，macOS（APFS，不分大小寫）、git 2.54。全部在暫存資料夾的複本與拋棄式 clone 上做；環境去掉 `GIT_*`、語系與 `NODE_OPTIONS`，`HOME` 指到空資料夾。每個指令都有時限（5 或 12 秒），下表的「一直等」是到時限仍沒有結束。產品程式與測試沒有改動；「原型」是照 test plan 寫的丟棄式版本，不會留下來。

## 1. 有沒有人刻意用 `src/` 以外的路徑

- 目前的四題與 create-wxl 的夾具都是 `app: app.py`，沒有 `flag`。
- 所有分支的歷史裡，`challenge.yaml`、`platform/` 的 `.md` 與 `.archive/` 新增過的 `app:`／`flag:` 行只有 `app: app.py`（14 次）。
- 測試裡只有為 N45 寫的案例用到（`tests/challenge-analyze.test.ts` 兩處、`tests/challenge-validate.test.ts` 一處）。
- `create:challenge` 與 `challenge:retype` 只會寫出 `app.py` 或 `index.php`。
- **查不到**：老師自己的靶場。

## 2. 現況與原型

`V`＝`challenge:validate`、`A`＝`challenge:analyze`、`K`＝`challenge:keygen`、`H`＝hook 呼叫的 `challenge-lint-staged.ts`（直接執行）。數字是結束碼；`—` 是沒有單獨量。

| 狀態 | 現在 V | 現在 A | 現在 K | 現在 H | 原型 |
|---|---|---|---|---|---|
| `app` 是絕對路徑，指到 `src/` 外 | 0 | 0 | 0，**打包進去** | 0 | V、A、K 都是 1 |
| `app` 用 `../` 走出去 | 0 | 0 | 0，**打包進去** | 0 | V、A、K 都是 1 |
| `flag` 用 `../` 走出去 | 0 | 0 | 0 | 0 | V、A、K 都是 1 |
| `app` 是連結 | 1（`git`） | 0 | 0，打包連結指到的檔案 | 1 | V、A、K 都是 1 |
| `src` 是連結 | 1（`git`） | 0 | 0，照樣打包 | 1 | K、H、L1 都是 1 |
| `app` 是資料夾 | 0 | 0 | 1，`EISDIR` 與堆疊 | 0 | V、A 是 1，有說明 |
| `app` 是 FIFO | 0 | 一直等 | 一直等 | 一直等 | V、A、K 都是 1 |
| `flag` 是 FIFO | 一直等 | 一直等 | 一直等 | 一直等 | V、A、K 都是 1 |
| `flag` 是資料夾，或是空字串 | 1，`EISDIR` 與堆疊 | 0 | 1，`EISDIR` | 1，`EISDIR` | V、A 是 1，有說明 |
| `src/.fsignore` 是 FIFO | 一直等 | 一直等 | 一直等 | 一直等 | V、A、K、H、L1 都是 1 |
| `challenge.yaml` 是 FIFO | 一直等 | 一直等 | 一直等 | 一直等 | V、A、H、L1 是 1；**K 沒有處理** |
| 主語系的說明頁是 FIFO | 一直等 | 一直等 | 0，不讀它 | 一直等 | V、H、L1 是 1；A 是 0，不等，因為原型先判斷再讀 |
| 說明頁是資料夾 | 1，`EISDIR` 與堆疊 | 0 | 0 | 1，`EISDIR` | H、L1 是 1，有說明 |
| `src/` 的一般附檔是 FIFO | 0 | 一直等 | 一直等 | 一直等 | 沒有處理（TQ 第 4 題） |

整棵樹的 `challenge:validate` 另外會為了編號再讀一次每個 `challenge.yaml`（`readChallengeNumber`），所以只擋單題的檢查不夠。

**模組比輸入新時，keygen 現在不會發現**：先正常建一次，再把 `app` 改到 `src/` 外並讓模組較新，keygen 印 `[skip] x: already processed`，結束碼 0；外面的檔案之後再改，也一樣。`src/.fsignore` 是 FIFO 時，這條路徑則會一直等，因為判斷新舊時就會讀它。判斷要放在 `[skip]` 之前；原型這樣做，兩種都拒絕。

## 3. 同一個檔有幾種寫法

| 寫法 | 現在 | 原型 |
|---|---|---|
| `App.py`，磁碟上是 `app.py` | 通過；`challenge:analyze` 列出兩個檔 | 拒絕，指出磁碟上的名稱 |
| 宣告是組合字元（NFC）、磁碟上是分解字元（NFD）的 `café.py` | 通過；**也列出兩個檔**，票沒有寫到 | 通過，只算一次 |
| `app: a\b.py`，檔名真的有反斜線 | 通過；列出兩個檔 | 拒絕 |
| 附檔 `a\b.txt` 與 `a/b.txt` 同時存在 | 分析列出四個檔，兩個都印成 `a/b.txt` | 掃描保留 `\`，兩個名稱不同 |
| `./app.py`、`sub/../app.py`、`sub//a.py` | 通過 | 通過 |
| `../<資料夾名>/app.py`（繞出去再回來） | 通過 | 拒絕 |
| `C:/x.py`、`//h/s/x.py` | 找不到 | 拒絕：絕對路徑，每個系統的答案相同 |
| `app.py::$DATA`、`app.py.`、`C:x.py`、含 NUL | 在 macOS 找不到 | 找不到。規則只接受資料夾清單裡有的名稱，所以 Windows 的別名也不會中（**推論**，沒有在 Windows 上跑） |

原型另外在分大小寫的 APFS 映像檔上跑過同一組，答案與上表相同；差別是 `App.py` 在那裡今天就找不到。APFS 兩種都不分 NFC 與 NFD，所以沒有量到「分得開」的檔案系統（Linux）。

## 4. 上層資料夾是連結

L1 的驗證，git 的答案固定為「找不到 git」：`platform`、`platform/challenge`、`platform/zh-TW`、`platform/zh-TW/challenge` 四層今天都**通過**，而且所有檢查都沿著連結讀過去。原型四層都拒絕；前兩層只跑 `name` 與 `git`，不讀宣告。

有 git 時今天就會失敗，印的是 git 的話：`fatal: pathspec '…' is beyond a symbolic link`。

真的 `git commit`，拋棄式 clone，裝了 hook：

| 狀態 | `68b79e5` | 原型 |
|---|---|---|
| 連結在 index 裡，整個改動都暫存（`platform/challenge`、`platform/en/challenge`、`platform/en`） | 擋下，每一題印 git 的話 | 擋下，每一題指名那個連結 |
| 連結早就在 HEAD 裡，只改 `app.py` | 擋下，git 的話 | 擋下，指名連結 |
| 連結只在磁碟上，暫存的是 `app.py` | 擋下：hook 的 `git stash` 先失敗，`'…' is beyond a symbolic link` | 相同，還沒走到驗證 |
| 只暫存一個新的上層連結，沒有任何題目檔 | **commit 成功** | **commit 成功**：`pre-commit.sh` 用結尾有 `/` 的路徑找改動，連結不在裡面，驗證根本沒有啟動 |
| `core.symlinks` 是 false，index 裡 `platform/challenge` 是連結 | 擋下，說 `challenge.yaml not found` | 相同 |

前三種在 T-0095 的分支（`9f42924`）上重跑，也都擋下。（那一輪的還原步驟有錯，`platform/en` 兩列不能用；上表是修好還原、每次確認工作樹乾淨之後重量的，只量了 `68b79e5` 與原型。）

**L1 直接呼叫 `checkSourceLayout`** 的做法：`challenge-verify-L1.test.ts` 有 6 個案例失敗，失敗訊息裡有 PL-E10，和 neon 讀碼的推論相符。改用既有的 `linkedFolders` 往上多看兩層，同一個檔案沒有失敗。

## 5. 原型會讓哪些既有測試變紅

九個相關的測試檔共 511 個案例，3 個失敗：

| 測試 | 原因 |
|---|---|
| `challenge-analyze`：N45，`src/` 外的 app 是 FIFO | 期望結束碼 0，現在是 1 |
| `challenge-validate`：N45，`src/` 外的 app 與 flag，其他檢查照舊 | 期望 `app`、`flag` 通過 |
| `challenge-utils`：檔名裡的反斜線照 keygen 的方式比對 | 期望 `/data/in.txt`，現在保留 `\` |

另外五個測試檔依序各跑一次：`challenge-keygen`（118）、`create-challenge`（42）、`create-challenge-run`（80）、`create-translation-run`（186）全過；`pre-commit-sh` 286 個案例有 1 個失敗：「challenge.yaml, and src itself, as links in the index」期望 `✗ door` 的下一行就是 `git: src is …`，現在前面多了 `app`、`flag` 兩行（TQ23）。沒有跑全套測試。

## 6. 第二十次決議採用前的實測

| 委員的主張 | 結果 |
|---|---|
| NFC 的宣告在 Linux 上打不開 NFD 的檔案（推論） | 成立。本機 Docker 的 Linux 容器，overlayfs：`lstat` 是 `ENOENT`，反過來也是；**兩種寫法可以是兩個並存的檔案** |
| `straße.py` 用 `STRASSE.py` 打得開，`toLowerCase()` 卻不相等 | macOS 成立；`ſ`、`ς`、`ﬁ` 也一樣。同一個容器裡是 `ENOENT` |
| mode 311 的資料夾 | 成立：裡面的檔案讀得到，`readdir` 是 `EACCES` |
| 含 NUL 的路徑 | 成立：`lstat` 丟的是 `ERR_INVALID_ARG_VALUE` |
| `core.precomposeunicode` 改變 `check-ignore` 的答案 | 成立：規則寫 NFC、設定是 false 時，NFC 的名稱被忽略、NFD 的沒有；設定是 true 時都被忽略 |
| 用 `mv` 把檔案放回來，keygen 留著舊模組（推論） | 成立：`app` 是連結時建一次，換回自己的檔案後，結束碼 0、`[skip] x: already processed` |

## 7. 沒有量

Windows 的一切；keygen、分析與 hook 在 Linux 上的行為（容器裡只量了檔案系統）；硬連結；檢查與讀取之間被換掉。
