# T-0095：test plan（第 5 階段，第 4 版，照第十五到第十七次決議改）

票：`.proj.tickets/0012-links-names-and-consent/T-0095-fork-init-and-hook-refuse-links.md`。規格第 11 版（原本寫成第 10 版；T-0096 先合併，rebase 時改號）。
證據：`review/measure-T-0095.md`。TQ1～TQ8 由 `committee/session15/decision-15.md` 回答，TQ9、TQ10 由 `committee/session16/decision-16.md` 回答；訊息的定稿在 `committee/session17/decision-17.md`，「認不出自己的 stash entry」（HK9、L35）移到 T-0100（都在 `.proj.specs/0012-links-names-and-consent/`）。

- **⚠ 刪改**：這一列的行為會刪除、改寫或放回既有的檔案，或逐字斷言這些動作的訊息。
- **★ 新規則**：由這張票的問題或委員會第十五次會議帶進來的規則。
- **先紅**：每組先看 *斜體* 的第一個案例失敗，再寫最小實作。其他案例寫明的 mutation 要讓它變紅；標「回歸」的一開始就是綠的。
- 「條件 n」指第十五次決議的條件，「16-n」指第十六次的，「17」指第十七次補的案例，方便核對。
- 假 `git` 的走法：**［P］** 直接執行 hook，假 `git` 放在 `PATH` 最前面；**［E］** 經由真的 `git commit`，放在 `GIT_EXEC_PATH`；**［C］** 經由真的 `git commit`，沒有假 `git`。沒有標的案例直接執行 hook，沒有假 `git`。

## 共用的測試工具（先做，條件 4、5、9）

| 工具 | 內容 | 怎麼證明它有用 |
|---|---|---|
| 快照 | `fork-init.test.ts` 與 `preCommitRepo.ts` 都改以 `lstat` 為準：型別、連結目標、完整 mode、資料夾（含空的）；讀得到的一般檔案才讀內容，FIFO 與讀不到的只記型別與 mode | mutation：刪掉一個連結、改成 0600、多一個空資料夾，各要變紅；有 FIFO 時不卡住 |
| 「什麼都沒改」 | 上面的快照、index、`refs/stash` 都比；外面的目標另外比位元組與 mode | — |
| 環境 | 逐字比對輸出的案例清掉 `BASH_ENV`、`POSIXLY_CORRECT`、`CDPATH`、`NODE_OPTIONS`、`LC_*`、`LANG`、`GIT_*`，明設 umask；`runCli` 與 hook 都一樣。保留 git 給 hook 的 `GIT_INDEX_FILE` | 一個案例把這些變數設成會干擾的值，經過隔離後結果不變 |
| `TMPDIR` | 每個 hook 案例一個空的；結束後斷言是空的，或恰好一個備份資料夾 | — |
| 假 `git`、假 `node` | 沒有攔截的操作交給真的；每個案例斷言它被呼叫的次數與那是哪一步。比對完整的參數，因為 `GIT_EXEC_PATH` 的那一個也會收到 git 自己的子指令 | 沒被呼叫就失敗 |
| `refs/stash` | B 區每個案例都比對；老師原有的 entry 一定還在。只有這幾種允許多一個，而且要被印出來：stash 放不回去、index 不見、push 中途停下而改到 repository 自己的 index（既有的 H48）、`stash drop` 失敗（HK8） | — |

## 介面

| 檔案 | 變更 |
|---|---|
| `scripts/fork-init.ts` | `ForkInitResult` 加 `actions`、`skippedLinks`；匯出 `plainForm`（自己的一份，仍只 import `node:*` 與 `yaml`） |
| `scripts/generate-redirects.ts` | 新入口 `--plain-form`：從 stdin 讀路徑，每個印一行 plain form；不讀 `range.json` 與 index |
| `scripts/pre-commit.sh` | 三次檢查、兩版的保存與放回、HK1～HK3、HK5～HK8、W3、QUIT 與 PIPE。HK4 的跳脫與 X25 留給 T-0097 |

## A. `fork:init`（`tests/unit/scripts/fork-init.test.ts`，seam S4）

固定路徑表**寫死在測試裡**，照規格的「Fixed paths」逐列抄，不從引擎讀；每種參數組合一張。

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| A1 | 每個固定路徑的壞狀態都由 A0 指名，全文比對 | L3–L5；AC-7 | *`README.md` 連到外面的檔案*；每個固定路徑 × {連到外面、連到裡面、斷掉的連結、資料夾、讀不到}；FIFO 在自己的行程裡跑，10 秒上限，每個檔案路徑一次。mutation：表裡少一個路徑；`lstat` 換成 `stat`；拒絕時刪掉那個連結 | |
| A2 | 上層資料夾 | L6–L8；AC-7 | *`platform` 是連結*；每一層資料夾 × {連結（Windows 用 junction）、檔案}，只列一次，底下不列；沒有搜尋權限；根目錄沒有搜尋權限：根目錄的檔案與它們的暫存路徑各一次，其他的只列最上層資料夾；`.github`、`platform/public` 不存在時照常。mutation：繼續往下看 | ★ |
| A3 | 暫存路徑 | L10；AC-7 | *`package.json.fork-init-tmp` 是連結*；每個暫存路徑 × {連結、資料夾、讀不到}；檔案內容不會變時；翻譯的首頁不存在時；看不到的狀態。訊息帶 `; fork:init puts a temporary file there`；暫存檔與它的目標都還在 | |
| A4 | 一則訊息、排序、在任何讀寫之前（條件 7） | L11, L13, L14；AC-7 | *三個壞路徑，順序與表相反*；排序用 UTF-16；`package.json` 不是 JSON 時仍是 A0；**前段檔案需要修改、後段固定路徑是連結**，A、B 模式各一：什麼都沒改，而且 mtime 也沒變；**帶 `--primary-locale`，`package.json` 正常、`range.json` 不是 JSON、`_redirects` 連到 FIFO**：只有 A0、`redirectsFor` 的 spy 是 0 次、10 秒內結束；`--dry-run` 與執行的訊息、結束碼相同；命令列印在 stderr、stdout 空白 | |
| A5 | 不該擋的 | L1, L2, L7, L12, L15, L16；AC-7 | 回歸：每一條「條件列」各一個（沒帶 `--site-name` 時首頁是連結、沒帶 `--origin` 時 `shortLink.ts` 是連結、沒帶 `--primary-locale` 時 `_redirects` 是連結、只帶 `--site-name` 時 `range.json.fork-init-tmp` 是連結、B 模式的 `README.md`）；`deploy.yml.template.fork-init-tmp` 是連結；B 模式下 `package.json`、`.vitepress/config.mts`、`deploy.yml.template`、`deploy.yml` 的 `.fork-init-tmp` 各是連結；根目錄經由連結；缺檔時仍是 A1、A6、A7、A8 今天的文字。mutation：條件改成永遠成立；不存在的資料夾也算壞（L7）；每個固定路徑都查暫存路徑 | ⚠ |
| A6 | B 模式的固定路徑 | L16；AC-7 | *`package.json` 是連結*；其他三個；上層資料夾 | |
| A7 | 殘留的暫存檔 | L9, P11；AC-7, AC-11 | *讀得到的殘留，它的檔案會改寫*：執行後不見，清單在那個檔案的前一行有 `deleted`；預覽只列 `delete`、不刪；**檔案本來不存在（`range.json`、`deploy.yml`）而旁邊有殘留**：兩邊都先列刪除、再列建立；檔案不改寫時留著、不列；`deploy.yml` 要刪除時，它的殘留留著、不列 | ⚠ |
| A8 | B 模式遇到的連結 | L17, L18；AC-8 | *`docs/a.md` 連到外面、外面的內容含上游網址*：外面不變，FL1 全文；連到資料夾、連到裡面、斷掉；`README.md` 是連到外面的連結：不是 A0、列在 FL1、外面不變；幾個資料夾裡的連結以相反順序建立，輸出照 UTF-16 排序；`node_modules`、`pnpm-lock.yaml`、`.claude`、`.vitepress/dist`、`scripts/fork-init.ts` 本身是連結時不列；略過的資料夾裡的不列；路徑含控制字元時印 plain form，`skippedLinks` 裡是原樣；沒有連結時沒有 FL1、欄位是空陣列；預覽同一句；位置在 `wxl` 清單之後、`[i]` 之前。走訪到讀不到的一般檔案：照舊丟例外 | ⚠★ |
| A9 | 寫到一半失敗 | L19；AC-9 | 回歸：`deploy.yml` 的資料夾不可寫：先寫的留著，訊息是 0004 T55 的，沒有暫存檔留下；`--host cloudflare-pages` 刪不掉時說 `remove`；修好權限後同一個指令完成，結果與一次成功的相同。mutation：接住錯誤後繼續 | ⚠ |
| A10 | 動作清單（條件 6） | P1–P4, P6–P8, P12；AC-11 | *`--host cloudflare-pages` 且有目前的 workflow，預覽*：`delete`，檔案還在；執行：`deleted`，檔案不見。**以執行前後的樹差異為標準答案**：多出來的＝`create`，內容不同＝`change`，不見的＝`delete`，集合完全相等，含殘留的暫存檔；跑遍 {不帶 `--host`、兩種 host、`--primary-locale`、`--site-name`、B 模式} × `deploy.yml` {不存在、目前的、舊的、其他}，每一格先預覽（樹不變）再執行，路徑、動作、順序相同。mutation：漏列一個寫入；`create` 標成 `change`。沒有變更就沒有標題；`changedFiles` 是去掉暫存路徑的清單；A0 時兩個清單都是空的。預覽與執行共用同一段動作規劃：第 6 階段確認 | ⚠ |
| A11 | 每個句子的兩種時態 | P5；AC-11 | *workflow 刪除*；表的每一列、兩欄，全文寫在測試裡；其他警告（A8、tag 規則、`left untouched`、404）兩邊逐字相同；兩邊的警告數量與順序相同 | ⚠ |
| A12 | plain form 的副本 | FA0、FL1；E17 的一部分，AC-14 | *含 LF 與 ESC 的路徑*；全部碼位與單獨的 surrogate 逐一和 `layout-error.ts` 的 `plainForm` 比；`"` 與 `\` 不變。放大跳脫集合是 T-0097 的事，所以現在比的是今天的集合。同一檔案檢查靜態 import 只有 `node:*` 與 `yaml` | |

## B. hook（`tests/pre-commit-sh.test.ts`，seam S5，真的 hook，在暫存 repository）

每個案例都比對訊息全文，不只比對檔案狀態：原型有過「狀態全對、訊息全部沒印」的錯。

| # | 測什麼 | 列、AC | 案例與邊界 | 標記 |
|---|---|---|---|---|
| B1 | 第一次檢查 | L21–L23；AC-10 | *`_redirects` 連到外面，經由 `git commit`*：HK1 全文、結束碼 1、沒有 commit、什麼都沒改；斷掉的連結、資料夾、FIFO（10 秒上限）、讀不到；`platform/public` 是連結、是檔案、沒有搜尋權限（`platform/public/_redirects could not be checked`）；`platform` 是連結 | |
| B2 | 檢查 index（條件 10） | L26；AC-10 | *index 是連結，工作目錄是資料夾，裡面有沒 stage 的 `_redirects` 與被忽略的檔案*：HK1，兩個檔案都在；index 是檔案；`platform` 是連結、是檔案；工作目錄沒有資料夾；多筆 stage：檔案在前、連結在後，gitlink 在前、連結在後；`git ls-files -s` 失敗：非 0、沒有進 stash；`git commit -a` 時看的是 `index.lock`；資料夾裡有名稱開頭相同的檔案時不誤擋 | ★ |
| B3 | 先後 | L21；AC-10 | *第一個 commit，`platform/public` 是連結，還有未追蹤的檔案*：HK1，不是 O6；`git commit <path>`：W8 | ★ |
| B4 | 不該擋的 | L24, L25, L28；AC-10 | 回歸：`_redirects`、`platform/public` 不存在時照常建立；沒有觸發的 commit 帶著連結的 `_redirects` 通過，外面不變；`HEAD` 是連結、工作目錄是一般檔案時 commit 成一般檔案（mode 100644）。mutation：檢查移到觸發判斷之前；連 `_redirects` 在 index 裡的型別也擋 | ⚠ |
| B5 | 第二次檢查（條件 1、8） | L29, HK2；AC-10 | ［P，由假 `node` 換］*不必 stash，驗證期間 `_redirects` 換成連到外面的連結*：HK2 加 HK3，備份與舊版相同，外面不變；每一層 {`platform`、`platform/public`、`_redirects`} × {必須 stash、不必 stash}；沒有搜尋權限；**另外三種狀態的全文**（17）：`platform/public` 變成檔案（`is not a folder`）、`_redirects` 變成資料夾（`is not a regular file`）、`_redirects` 讀不到（`could not be read`），有、無 stash 各一；本來沒有 `_redirects` 時只有 HK2；必須 stash 而且還原會把 `platform/public` 換回資料夾：HK2、沒有 HK3、舊版放回。mutation：放回移到還原 stash 之前（最後一例要變紅）；HK2 直接刪備份 | ⚠★ |
| B6 | 放回舊版（條件 2～4、8） | L31；AC-10 | ［P］測試的 `git` 讓 stash 弄丟 `platform/public`，再加上：*驗證拒絕*（另以［E］跑一次）；產生器拒絕；驗證期間 SIGINT、SIGTERM、SIGHUP、SIGQUIT；push 期間、還沒登記時的訊號；`set -e` 底下的 git 失敗；push 沒留下 entry 就失敗；stash 放不回去（H51 的狀態）；index 不見；cached-only 的 `git rm`（空 patch）。［P，只在 push 之前換 index，push 是真的］**真的** `git stash push` 弄丟：HK2 加 HK3、備份留著，而且 `platform/public` 留下的是**連結**、它指到的資料夾沒變。不必 stash 時 `git add` 失敗，本來有、本來沒有。寫到一半：`cp` 只寫一部分就失敗。`_redirects` 先 `chmod 0600`、umask 0022：放回後仍是 0600（mutation：`cp -p` 改成 `cp`）；內容相同、但重建後權限不同：只補權限，內容不重寫（mtime 相同）；**補權限失敗**（假 `chmod`）：HK3 的權限那一句（`has the bytes it had before this commit, but …`），內容仍在、備份留著、備份的權限是原來的（16-3、17）。mutation：`WROTE` 設在 `cp` 之後；補權限的失敗當成成功；放回的條件只看有沒有 entry；拿掉 `STAGED` 的條件（H50、H52 要變紅） | ⚠ |
| B7 | 還沒寫入時，別的程式存了新版（條件 1） | L33；AC-10 | ［P，由假 `node` 存新版］*不必 stash，驗證拒絕*：新版在原位，HK3 `was changed while the hook ran`，印出的絕對路徑上有舊版；必須 stash；stash 弄丟資料夾之後才建立新版；產生器拒絕；本來沒有 `_redirects`：新版留著、沒有訊息。**位元組相同而 `cmp` 失敗**（假 `cmp`）：HK3 的「比不出來」那一句，不說 `was changed`、也不說沒有放回，全文比對（16-1、17）。mutation：`WROTE=false` 就當作沒事。回歸：`_redirects` 沒變而且唯讀時沒有 HK3、沒有寫入（mtime 相同） | ⚠★ |
| B8 | 寫入前先另存新版（條件 1） | L33；AC-10 | ［P］*新版，驗證與產生都通過，`git add` 失敗*：舊版放回，HK6 `was changed`，印出的路徑上是新版；［E］同一例經由 `git commit`；［P］本來沒有時：移除，HK6 `appeared`；［P］另存失敗：HK7，還沒寫入，新版在原位，HK3 指出舊版；**本來沒有而另存失敗**：HK7 `appeared`，沒有 HK3（17）；**第一次比較失敗而另存失敗、善後比較成功且相同**：只有 HK7，沒有 HK3（17）；**HK6 接在 HK5 之後**：本來沒有、出現新版、寫入後刪不掉（17）；［P］位元組相同而 `cmp` 失敗：HK6、HK7 都說比不出來（16-1）；［P］另存之後、開始寫入之前停下：沒有 HK6；［E，push 之後存新版］都通過：commit 成立，沒有 HK6，暫存資料夾已刪；HK6 和 HK3 同時出現時兩個檔案都在。mutation：拿掉另存；另存失敗仍繼續 | ⚠★ |
| B9 | 不能放回，與善後自己的失敗（條件 2、3） | L27, L29, L34；AC-10 | ［P］*`git add` 失敗前 `_redirects` 換成連結，本來有*：HK3 全文，外面不變；`platform/public`、`platform` 換成連結；本來沒有時是 HK5，不經連結刪除；檔案不在而且資料夾不可寫：`could not be written`；本來沒有而且刪不掉：`could not be removed`；**第三次檢查的其他狀態**（17）：`is not a folder`、`is not a regular file`、`could not be read`、`could not be checked`，本來有的是 HK3、本來沒有的是 HK5，全文；照 L29 標明有、無 stash。**HK8**（16-2），每例斷言 `_redirects`、index、多出的 entry 就是印出的 id、結束碼：［E］`stash drop` 失敗、其他都成功：commit 成立，沒有 `✗`；［P］驗證拒絕時：結束碼是驗證的；［P］hook 的 entry 不在最上面：照訊息的兩步做，刪掉的是 hook 的那一個，老師的還在；［P］和 HK3 同時出現；［P］`git stash list` 失敗；［P］清單裡沒有它（刪掉 reflog，用 `git rev-parse refs/stash` 斷言 entry 還在，17）；［E］`git commit -a` 的 `index.lock` 被 push 改過、接著 drop 失敗：HK8 加上非 0 的結束碼（17）。［P］stash 放不回去又有 HK3：兩段都印。沒有人讀輸出 × {W3、W3 加 W4、HK2、stash 放不回去}：`_redirects`、index、stash、結束碼與有人讀時相同；［C］`git commit 2>&1 \| head -1`：commit 成立，stash 沒有多。`finish` 剛開始就收到 INT、TERM、HUP、QUIT 各一次：用插入 `kill` 的 hook 副本，結果與沒有訊號時相同；**副本裡找不到插入的那一行，案例就失敗**（16-9）。mutation：拿掉 `on_signal` 的那一行 | ⚠★ |
| B10 | 印出的位置（16-7） | HK3, HK6；AC-10 | ［P］HK3、HK6 各跑：*`TMPDIR` 是相對路徑*：印絕對路徑，而且那裡真的有東西；`TMPDIR` 含空格、中文、ESC、引號、反斜線、U+202E：plain form；**Node 對那一次啟動不了**：同一句，路徑仍是絕對的，全是 ASCII、沒有控制字元，後面有 ` (bash-quoted; paste it whole into bash or zsh)`，貼回 bash 後逐位元組是那個檔案；`LC_ALL` 是 UTF-8 時再跑一次（17）；備份資料夾不可寫時仍印得出路徑；都不改變結束碼與還原。其餘是 T-0097 的 E16 | ⚠★ |
| B11 | `git add` 之後停下 | L32；AC-10 | 回歸：既有的 H50、H52 不改；另加［P］「stash 弄丟資料夾之後，在 `git add` 之後停下」：留著產生的內容。［P］**`git add` 寫進 index 之後才失敗**：index 是產生的版本，工作目錄是舊版（TQ8-2）；［E］同一例用 `git commit -a`：`index.lock` 由 git 丟掉，index 和 commit 之前相同。mutation：拿掉 `STAGED` 的條件 | ⚠ |
| B12 | W3 | P9, P10；AC-12 | *手改 `_redirects`*：W3 逐字、沒有 W4；`create:challenge` 之後有未追蹤的題目：W3 再 W4；被忽略的題目：只有 W3；內容和 `HEAD` 或產生的相同時不印 | ⚠ |

`--plain-form` 的直接測試放在 `tests/unit/scripts/redirects.test.ts`：每個路徑以 NUL 結尾；**最後一個沒有 NUL 也照印，不丟掉**；空的輸入什麼都不印；含 `"`、`\`、ESC、LF；沒有 `range.json`、index 不能用時都照印。

## C. create-wxl 與 CI

| # | 測什麼 | 列、AC | 案例與邊界 |
|---|---|---|---|
| C1 | 新靶場 | L20；AC-7 | 回歸：`engine-apply.test.mjs` 與其他既有測試不改；加一個案例確認輸出沒有 A0。打包後的在第 8 階段 |
| C2 | 固定路徑不能用 | L30；AC-7 | *解壓縮後 `README.md` 沒有讀取權限*：CW-E12，FA0 全文以 quoted form 印在一行；資料夾與連結各一個 |
| C3 | L 區在 CI 的 Linux 不可略過，**hook 的 B 列也在內** | S4、S5；AC-7, AC-10 | 只在上游跑：Linux 而且設了 `CI` 時，造連結、FIFO、權限的略過條件都必須是假的；兩個測試檔用同一份條件 |

略過並計數：Windows 上的檔案連結、FIFO、權限；以 root 執行時的權限。CI 的 Windows job 不跑 hook 的測試，文件不宣稱 Windows 驗證過。

## D. 文件（X-1，AC-23 由 T-0098 結案）

README 兩份：`fork:init` 遇到連結或讀不到的檔案會停下（改寫現有講 `range.json`、`_redirects`、首頁讀不到的三句）；hook 遇到連結的 `_redirects` 會停下；HK3、HK6、HK8 之後怎麼取回它們指出的東西、之後怎麼刪掉。`dist`、忽略規則、`docs:build`、單題驗證四項 T-0094 已寫，只核對。`pre-commit.sh` 的檔頭第 5～7 點，`fork-init.ts` 覆寫表列的兩則註解。

## 既有測試

用原型跑過，`fork-init.test.ts` 有 95 個案例要動，其他測試檔的既有斷言都不變（會新增案例）。

| 案例 | 改成 | 依據 |
|---|---|---|
| F10 的資料夾、連結、斷掉的連結、FIFO；H7 的資料夾、兩種連結 | A10 → A0 | 覆寫表 |
| L13 五個 | A11 → A0 | 覆寫表 |
| H2 與「H2, H4」的斷掉的連結（兩個） | 略過 → A0 | 覆寫表 |
| H5 的六個（資料夾、權限） | A7 → A0 | 覆寫表 |
| doc anchor 路徑是資料夾 | 丟例外 → A0，仍證明什麼都沒寫 | 覆寫表（TQ7） |
| F15 六個 | 斷言不變；由 `redirectsFor` 在第一次檢查之後放上那個資料夾，並斷言它被呼叫過。仍證明較早的寫入留著、失敗的是哪一個、修好後同一個指令收斂 | 覆寫表（TQ7） |
| 「uncaught failure」一個 | 結束碼 1 不變；產生器改成沒有匯出 `redirectsFor`，**斷言的錯誤文字從 `EISDIR` 改成那個錯誤的文字** | 覆寫表（TQ7），獨立一列 |
| T56 兩個；F12 兩個；H2 by flag 兩個 | 只有換時態的那一句不同 | 覆寫表（T56、TQ7） |
| `composeExpectedStdout` 與命令列四個 | 新的標題與行 | 覆寫表（T58、T51、TQ7） |
| 其餘 57 個 | 只有共用的比對函式多兩個空陣列；保留整個物件的比對，不可忽略這兩欄 | 「Schemas」 |

hook 的既有案例都不改；0012 動過的那些（S40、Y89、型別變更）是 T-0094 改的，已在 `main`。換成新的快照之後，兩個檔案的既有案例都要再全部通過。

## 第 8 階段

在推上去的 head 的拋棄式 clone，macOS；Linux 由 CI。每次逐位元組比對外面的目標。

- `fork:init` 命令列：L3、L4（含 FIFO）、L5、L8、L10、L16、L17、P1–P4。
- 真的 `git commit`：L21、L22、L26、L31（驗證拒絕；SIGINT；不必 stash 而 `git add` 失敗）、L32、L33（驗證拒絕；`git add` 失敗）、L34（`2>&1 | head -1`）、P9。造法：`GIT_EXEC_PATH` 指向一個資料夾，裡面連到真的 git 的每個檔案，只有 `git` 是比對完整參數的 script，並留下被呼叫過的標記。`git add` 失敗：攔下 `add -- platform/public/_redirects`。L31：hook 的 `stash push` 之後刪掉 `platform/public`，stage 的題目缺 `challenge.yaml`（驗證拒絕），或在那時寫標記並等待（送 SIGINT）。L33：hook 的 `stash push` 之後存一份新版，驗證時它就在那裡。
- 打包後的 create-wxl：L20、L30。RP0 (a)–(c)。
- 直接執行 hook 的紀錄寫「hook 回傳 0」，不寫「commit 成立」。

沒有涵蓋：hook 認不出自己的 stash entry（T-0100；和今天的 hook 相同，會無聲）；Windows 的 hook；檢查與使用之間才放上的連結（TB1）；另存之後到 `git add` 結束之間又存的內容；SIGKILL 與斷電。

## 順序

共用的測試工具 → A12 → A1～A6 → A7～A11 → C → B1～B4 → B5～B11 → B12 → D。每組至少一個 commit。`fork:init` 與 hook 在第 6 階段分開看。
