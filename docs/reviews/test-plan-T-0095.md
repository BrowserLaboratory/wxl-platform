# T-0095：test plan（第 5 階段，定案前）

票：`.proj.tickets/0012-links-names-and-consent/T-0095-fork-init-and-hook-refuse-links.md`。規格第 9 版。
證據：`review/measure-T-0095.md`；要決定的問題 TQ1～TQ8：`review/T-0095-questions.md`（都在 `.proj.specs/0012-links-names-and-consent/`）。計畫照各題的「建議」寫，用 ◆ 標出依賴哪一題；答案不同就改那一列。

- **⚠ 刪改**：這一列的行為會刪除、改寫或放回既有的檔案。
- **★ 新規則**：規格沒有寫、由這張票的問題帶進來的規則。
- **先紅**：每組先看 *斜體* 的第一個案例失敗，再寫最小實作。其他案例寫明的 mutation 要讓它變紅；標「回歸」的一開始就是綠的。
- 外面的目標檔每次都逐位元組比對；「什麼都沒改」指整棵樹、index、`refs/stash` 都比。

## 介面

| 檔案 | 變更 |
|---|---|
| `scripts/fork-init.ts` | `ForkInitResult` 加 `actions`、`skippedLinks`（◆TQ5）；匯出 `plainForm`（自己的一份，仍只 import `node:*` 與 `yaml`） |
| `scripts/generate-redirects.ts` | 新入口 `--plain-form <檔案>`：讀 NUL 分隔的路徑，每個印一行 plain form；不讀 `range.json` 與 index |
| `scripts/pre-commit.sh` | 三次檢查、放回、HK1、HK2、HK3、HK5、W3。HK4 與 X25 留給 T-0097 |

## A. `fork:init`（`tests/unit/scripts/fork-init.test.ts`，seam S4）

固定路徑表**寫死在測試裡**，照規格的「Fixed paths」逐列抄，不從引擎讀；每種參數組合一張。

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| A1 | 每個固定路徑的壞狀態都由 A0 指名，全文比對 | L3–L5；AC-7 | *`README.md` 連到外面的檔案*；每個固定路徑 × {連到外面、連到裡面、斷掉的連結、資料夾、讀不到}；FIFO 在自己的行程裡跑，10 秒上限，每個檔案路徑一次。mutation：表裡少一個路徑；`lstat` 換成 `stat` | |
| A2 | 上層資料夾 | L6–L8；AC-7 | *`platform` 是連結*；每一層資料夾 × {連結（Windows 用 junction）、檔案}，只列一次，底下不列；沒有搜尋權限；根目錄沒有搜尋權限；`.github`、`platform/public` 不存在時照常。mutation：繼續往下看 | ◆TQ4 |
| A3 | 暫存路徑 | L10；AC-7 | *`package.json.fork-init-tmp` 是連結*；每個暫存路徑 × {連結、資料夾、讀不到}；檔案內容不會變時；翻譯的首頁不存在時；看不到的狀態。訊息帶 `; fork:init puts a temporary file there`；暫存檔與它的目標都還在 | |
| A4 | 一則訊息、排序、先後 | L11, L13, L14；AC-7 | *三個壞路徑，順序與表相反*；排序用 UTF-16；同時 `package.json` 不是 JSON 時仍是 A0；`--dry-run` 與執行的訊息、結束碼相同；命令列印在 stderr、stdout 空白 | |
| A5 | 不該擋的 | L1, L2, L7, L12, L15；AC-7 | 回歸：每一條「條件列」各一個（沒帶 `--site-name` 時首頁是連結、沒帶 `--origin` 時 `shortLink.ts` 是連結、沒帶 `--primary-locale` 時 `_redirects` 是連結、只帶 `--site-name` 時 `range.json.fork-init-tmp` 是連結、B 模式的 `README.md`）；根目錄經由連結；缺檔時仍是 A1、A6、A7、A8 今天的文字。mutation：條件改成永遠成立；不存在的資料夾也算壞（L7） | |
| A6 | B 模式的固定路徑 | L16；AC-7 | *`package.json` 是連結*；其他三個；上層資料夾 | |
| A7 | 殘留的暫存檔 | L9, P11；AC-7, AC-11 | *讀得到的殘留，它的檔案會改寫*：執行後不見，清單在那個檔案的前一行有 `deleted`；預覽只列 `delete`、不刪；檔案不改寫時留著、不列；`deploy.yml` 要刪除時，它的殘留留著、不列 | ⚠ |
| A8 | B 模式遇到的連結 | L17, L18；AC-8 | *`docs/a.md` 連到外面、外面的內容含上游網址*：外面不變，FL1 全文；連到資料夾、連到裡面、斷掉；`node_modules`、`pnpm-lock.yaml`、`.claude`、`.vitepress/dist` 本身是連結時不列；略過的資料夾裡的不列；路徑含控制字元時是 plain form；沒有連結時沒有 FL1；預覽同一句；位置在 `wxl` 清單之後、`[i]` 之前 | ⚠（B 模式照舊改寫一般檔案）◆TQ5 |
| A9 | 寫到一半失敗 | L19；AC-9 | 回歸：`deploy.yml` 的資料夾不可寫：先寫的留著，訊息是 0004 T55 的，沒有暫存檔留下；`--host cloudflare-pages` 刪不掉時說 `remove`；修好權限後同一個指令完成，結果與一次成功的相同。mutation：接住錯誤後繼續 | ⚠ |
| A10 | 動作清單 | P1–P4, P6–P8, P12；AC-11 | *`--host cloudflare-pages` 且有目前的 workflow，預覽*：`delete`，檔案還在；執行：`deleted`，檔案不見；舊範本 `change`；`deploy.yml`、`range.json`、`_redirects` 不存在時 `create`；同樣的參數預覽再執行，路徑、動作、順序相同；沒有變更就沒有標題；`changedFiles` 是去掉暫存路徑的清單；每個路徑只有一個動作；B 模式；A0 時兩個清單都是空的 | ⚠ |
| A11 | 每個句子的兩種時態 | P5；AC-11 | *workflow 刪除*；表的每一列、兩欄，全文寫在測試裡；其他警告（A8、tag 規則、`left untouched`、404）兩邊逐字相同；兩邊的警告數量與順序相同 | |
| A12 | plain form 的副本 | FA0、FL1；E17 的一部分，AC-14 | *含 LF 與 ESC 的路徑*；全部碼位與單獨的 surrogate 逐一和 `layout-error.ts` 的 `plainForm` 比；`"` 與 `\` 不變。放大跳脫集合是 T-0097 的事，所以現在比的是今天的集合。同一檔案檢查靜態 import 只有 `node:*` 與 `yaml` | |

## B. hook（`tests/pre-commit-sh.test.ts`，seam S5，真的 hook，在暫存 repository）

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| B1 | 第一次檢查 | L21–L23；AC-10 | *`_redirects` 連到外面，經由 `git commit`*：HK1 全文、結束碼 1、沒有 commit、什麼都沒改；斷掉的連結、資料夾、FIFO（10 秒上限）、讀不到；`platform/public` 是連結、是檔案、沒有搜尋權限（`platform/public/_redirects could not be checked`：看不到的是檔案，資料夾本身看得到，與 L6 相同）；`platform` 是連結 | |
| B2 | 檢查 index | L26；AC-10 | *index 是連結，工作目錄是資料夾，裡面有沒 stage 的 `_redirects` 與被忽略的檔案*：HK1，兩個檔案都在；index 是檔案；`platform` 是連結、是檔案；工作目錄沒有資料夾；`git commit -a` 時看的是 `index.lock`；資料夾裡有名稱開頭相同的檔案時不誤擋 | ◆TQ3 |
| B3 | 先後 | AC-10 | *第一個 commit，`platform/public` 是連結，還有未追蹤的檔案*：HK1，不是 O6；`git commit <path>`：W8 | ★◆TQ6 |
| B4 | 不該擋的 | L24, L25, L28；AC-10 | 回歸：`_redirects`、`platform/public` 不存在時照常建立；沒有觸發的 commit 帶著連結的 `_redirects` 通過，外面不變；`HEAD` 是連結、工作目錄是一般檔案時 commit 成一般檔案（mode 100644）。mutation：檢查移到觸發判斷之前；連 `_redirects` 在 index 裡的型別也擋 | ⚠ |
| B5 | 第二次檢查 | L29, HK2；AC-10 | *產生器執行時 `platform/public` 換成連到外面的連結*：HK1 少最後一句，外面不變，stash 放回；`_redirects` 換成連結；沒有搜尋權限 | ⚠ |
| B6 | 放回 | L31；AC-10 | 測試自己的 `git` 讓 stash 弄丟 `platform/public`，再加上：*驗證拒絕*；產生器拒絕；驗證期間 SIGINT、SIGTERM、SIGHUP；push 期間、還沒登記時的訊號；`set -e` 底下的 git 失敗；HK2；stash 放不回去（H51 的狀態）；index 不見。不必 stash 時 `git add` 失敗，本來有、本來沒有。每個案例：內容相同或同樣不存在，權限位元相同，暫存資料夾已刪。順序：放回在 stash 還原之後（mutation：移回之前）。放回只在 `git add` 之前（mutation：拿掉 `STAGED` 的條件，H50、H52 要變紅） | ⚠ |
| B7 | 不必放回的 | L31 最後一項；AC-10 | 驗證拒絕、`_redirects` 沒變而且唯讀：沒有 HK3、沒有寫入（mtime 相同）。*驗證期間別的程式存了新內容*：新內容留著 | ⚠★◆TQ1 |
| B8 | 不能放回 | L27, L29；AC-10 | *`git add` 失敗前 `_redirects` 換成連結，本來有*：HK3 全文，印出的路徑上有備份、內容相同，結束碼非 0，外面不變；`platform/public` 換成連結；本來沒有時是 HK5，不經連結刪除；檔案不在而且資料夾不可寫：`could not be written`；本來沒有而且刪不掉；看不到 | ⚠★◆TQ2 |
| B9 | HK3 的路徑 | HK3；AC-10 | *`TMPDIR` 含控制字元*：plain form；Node 對那一次啟動不了：固定文字，資料夾名稱真的存在；兩者都不改變結束碼與還原。其餘是 T-0097 的 E16 | |
| B10 | `git add` 之後停下 | L32；AC-10 | 回歸：既有的 H50、H52 不改；另加「stash 弄丟資料夾之後，在 `git add` 之後停下」：留著產生的內容。mutation 同 B6 | ⚠ |
| B11 | W3 | P9, P10；AC-12 | *手改 `_redirects`*：W3 逐字、沒有 W4；`create:challenge` 之後有未追蹤的題目：W3 再 W4；被忽略的題目：只有 W3；內容和 `HEAD` 或產生的相同時不印 | |

`--plain-form` 的直接測試放在 `tests/unit/scripts/redirects.test.ts`：一次多個路徑、LF、空清單、沒有 `range.json`、index 不能用時都照印。

## C. create-wxl 與 CI

| # | 測什麼 | 列、AC | 案例與邊界 |
|---|---|---|---|
| C1 | 新靶場 | L20；AC-7 | 回歸：`engine-apply.test.mjs` 與其他既有測試不改；加一個案例確認輸出沒有 A0。打包後的在第 8 階段 |
| C2 | 固定路徑不能用 | L30；AC-7 | *解壓縮後 `README.md` 沒有讀取權限*：CW-E12，FA0 全文以 quoted form 印在一行；資料夾與連結各一個 |
| C3 | A 區在 CI 的 Linux 不可略過 | seam S4；AC-7 | 只在上游跑：Linux 而且設了 `CI` 時，造連結、FIFO、權限的三個略過條件都必須是假的 |

略過並計數：Windows 上的檔案連結、FIFO、權限；以 root 執行時的權限。

## D. 文件（X-1，AC-23 由 T-0098 結案）

README 兩份：`fork:init` 遇到連結或讀不到的檔案會停下（改寫現有講 `range.json`、`_redirects`、首頁讀不到的三句）；hook 遇到連結的 `_redirects` 會停下；HK3 之後怎麼取回備份、之後怎麼刪掉。`dist`、忽略規則、`docs:build`、單題驗證四項 T-0094 已寫，只核對。`pre-commit.sh` 的檔頭第 5、6 點，`fork-init.ts` 覆寫表列的兩則註解。

## 既有測試

用原型跑過，`fork-init.test.ts` 有 95 個案例要動，其他測試檔的既有斷言都不變（會新增案例）。

| 案例 | 改成 | 依據 |
|---|---|---|
| F10 的資料夾、連結、斷掉的連結、FIFO；H7 的資料夾、兩種連結 | A10 → A0 | 覆寫表 |
| L13 五個 | A11 → A0 | 覆寫表 |
| H2 與「H2, H4」的斷掉的連結（兩個） | 略過 → A0 | 覆寫表 |
| H5 的六個（資料夾、權限） | A7 → A0 | 覆寫表 |
| doc anchor 路徑是資料夾 | 丟例外 → A0 | 覆寫表（`treeError` 的註解）、◆TQ7 |
| F15 六個、「uncaught failure」一個 | 斷言不變，只換造出失敗的方法 | ◆TQ7 |
| T56 兩個；F12 兩個；H2 by flag 兩個 | 只有換時態的那一句不同 | 覆寫表（T56）、◆TQ7 |
| `composeExpectedStdout` 與命令列四個 | 新的標題與行 | 覆寫表（T58、T51）、◆TQ7 |
| 其餘 57 個 | 只有共用的比對函式多兩個空欄位 | 「Schemas」、◆TQ5 |

hook 的既有案例都不改；0012 動過的那些（S40、Y89、型別變更）是 T-0094 改的，已在 `main`。

## 第 8 階段

在推上去的 head 的拋棄式 clone，macOS；Linux 由 CI。每次逐位元組比對外面的目標。

- `fork:init` 命令列：L3、L4（含 FIFO）、L5、L8、L10、L16、L17、P1–P4。
- 真的 `git commit`：L21、L22、L26、L31（驗證拒絕；SIGINT；不必 stash 而 `git add` 失敗）、L32、P9。
- 打包後的 create-wxl：L20、L30。RP0 (a)–(c)。

沒有涵蓋：Windows 的 hook；檢查與使用之間才放上的連結（TB1）；SIGKILL 與斷電。

## 順序

A12 → A1～A6 → A7～A11 → C → B1～B4 → B5～B10 → B11 → D。每組至少一個 commit。`fork:init` 與 hook 在第 6 階段分開看。
