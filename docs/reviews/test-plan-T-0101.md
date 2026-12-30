# T-0101 test plan（第 5 階段）

狀態：**定案（第 2 版）**，2026-12-30 由 master 依委員會第二十二次決議核對（`9eb7fab`）。由委員會定案（使用者：「委員會核准即可」，OQ-041）。
決議：`committee/session22/decision-22.md`（範圍、Q1–Q8、字樣定稿、條件 1–10）。訊息全文只寫在規格的「Canonical strings」，下面用代號；**WP 的編號以規格為準**，和第 1 版不同。
票：`.proj.tickets/0012-links-names-and-consent/T-0101-writes-stay-inside.md`；列 N52、N53，AC-26。量測：`review/measure-T-0101.md`；規格自審與作者的讀法：`review/disposition-revision-14.md`；反方檢查（對第 1 版）：`test-plan-T-0101-challenge.md`。

**標記**：★ 新規則；⛔ 今天成功的指令會被拒絕；✎ 改寫既有的測試。這張票不刪除任何檔案，也不會讓指令刪除靶場裡的檔案。

**先紅後綠**：每一列先寫*斜體*那一例，看它因為外面的檔案被改、訊息不對或到時限而失敗，再實作。F3 與 K7 固定的是今天就對的行為，不會先紅，靠 mutation 證明抓得到。

## 介面

- **一個函式** `writeFault(root, steps, made)`，放在 `scripts/challenge-utils.ts`。`steps` 是**片段陣列**，不收拼好的字串（條件 3）。由靶場根目錄往下逐層 `lstat`，回傳第一個不合的理由，或 `undefined`。不開檔、不跟連結。某一層不在就停，算可以寫。根目錄與它的上層不看。
- `made` 表示這個檔案由工具產生：連結是 WP2，不是一般檔案是 WP4。**不是由工具產生時**：連結是 WP1，不是一般檔案回 IR1，**不可能走到 WP4**。上層資料夾一律 WP1、WP3，答不出來一律 WP5。
- **兩份路徑，各有一個小函式**：範本（`template.wasm`、`.opt`）與模組（`runtime.wasm`）。`create:challenge` 與 `challenge:retype --backend` 兩個都叫（條件 4）。寫入的程式從同一處取得這三個路徑。
- **名稱** `challengeFolderNameFault(name)` 是只看字串的函式，每個系統的答案相同；`retypeChallenge` 一開始就叫它，直接呼叫也適用（WP6）。
- **keygen 的順序**（條件 1）：`range.json` → 版面檢查 → **看範本兩個路徑** → `wasm-pack` 的輸出在不在 → 準備範本 → 逐題。
- **keygen 蒐集題目**（條件 5）：用 `lstat` 問資料夾裡有沒有 `challenge.yaml` 這一項，所以斷掉的連結也算一題；問不出來也算，輪到它時是 WP5。為了舊欄位先讀全部宣告的迴圈，先用同一個檢查，不合的略過，輪到它才拒絕，不會先經過連結讀到外面。
- **每一題**：看 `challenge.yaml`（WP1 → IR1）→ 讀宣告 → `app`、`flag`、`.fsignore` 與模組的路徑一起報 → `[skip]`。
- **`challenge:retype`**：名稱 → 看 `challenge.yaml` → 找不到（字樣不變）→ 讀 → 跨語言（結束碼 2，不變）→ 後端要換時看 app、範本與模組 → 寫。
- **`create:challenge`**：撞名之後、問 git 之前看範本與模組。
- 結尾句與前綴照規格。檔頭的結束碼說明一起改（`challenge-retype.ts`、`create-challenge.ts`）。

## 隔離

- 用 `makeLab`：連結指到 lab 自己的 `outside/`，不靠 `tmpdir()` 本來就在連結底下。清掉機器的 `GIT_*`、`LC_*`、`LANG`、`WXL_*`、`GITHUB_*`、`NODE_OPTIONS`，再放回 `makeLab` 自己設的隔離設定。
- **工具不看機器裝了什麼**：`PATH` 只有 lab 的 `bin` 與系統的基本指令，**不接上原本的 `PATH`**；`wasm-tools`、`wasm-opt` 是腳本，照 `-o` 開檔寫入，會跟著連結，並留下「執行過」的記號。測試先斷言「沒有這支工具」時 `which` 真的找不到。真的工具只在第 8 階段用。
- **快照**（條件 2）以 `lstat` 為準：型別、完整 mode、連結的目標、**修改時間（奈秒）、inode**，一般檔案另記位元組；資料夾也算一項，所以多出來的空資料夾看得到；FIFO 不打開。
- `outside/` 一律逐項相同。靶場：指令還沒開始處理任何題目就拒絕時（範本、`create:challenge`、`challenge:retype`），整個靶場逐項相同；keygen 停在某一題時，那一題與它後面的題目，來源與公開產物都逐項相同。拒絕範本時，工具的記號不存在。
- **夾具要真的會改內容**：每一組先跑沒有連結的對照組，斷言檔案變了；app 的標頭比對得到，`--difficulty` 給不同的值。
- **每個拒絕案例都斷言完整的那一句、前綴與結尾句**，不只斷言結束碼與「沒有寫」：有些案例今天就是結束碼 1、外面不變。
- **每個 FIFO 案例在子行程裡跑，時限 10 秒**，斷言結束碼是 1 而且訊息是那一句。行程內的測試一個 FIFO 都不放。
- 連結、junction、FIFO 各自探測能不能建立，不能時具名略過；**junction 不跟著符號連結的探測一起略過**。權限的案例自己設 mode，在 `finally` 還原，root 與 Windows 具名略過。
- 指令案例需要 `.vitepress/wasm/`；沒有時 `beforeAll` 失敗並說明，和 `source-ref-commands.test.ts` 相同。
- **mutation**（條件 8）：先確認沒有改時全綠，用 Python 套用並確認檔案真的變了，每一種各記一行：改了什麼、哪個測試變紅。

## 測試

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| F1 | `writeFault`，連結 | 路上任何一層是連結就拒絕，指名第一個；全文是 WP1、WP2 | `tests/unit/scripts/write-path.test.ts`（新） | N52、N53；AC-26 | *檔案是連結，指到外面的既有檔案*；指到還不存在的檔名；斷掉；指到靶場裡面；指回自己；每一層資料夾各一次；**中間那層是連結，而且最後一段不存在**；兩層都是連結時只說外層；來源檔 WP1、產物 WP2；Windows 用 junction。Mutation：`lstat` 換成 `stat`；路徑結尾帶斜線；只看最後一層；從第二層才開始看 | ★ ⛔ |
| F2 | `writeFault`，其他狀態 | 不是資料夾、不是一般檔案、無法判斷時拒絕，全文是 WP3～WP5、IR1；不在與一般檔案放行 | 同上 | N52；ADR-0011 | *產物的位置是資料夾：WP4*；**來源檔的位置是資料夾：IR1，不是 WP4**；中間一層是一般檔案：WP3；上層資料夾 mode 000：WP5，不是「不在」；全部不在、只有上層在、一般檔案在（含唯讀）都放行；名稱有控制字元時照 plain form，引號與反斜線照原樣 | ★ |
| F3 | `writeFault`，根目錄 | 根目錄是連結、上一層是連結，都放行 | 同上 | N52 | 根目錄是連結；上一層是連結；兩者都是。Mutation：從 `/` 開始看 | |
| F4 | `challengeFolderNameFault` | 只有單獨一個資料夾名稱通過，全文是 WP6 | 同上 | N53 | *`../../../outside`*；`..`、`.`、空字串、`a/b`、`a/../x`、`x/`、`a\b`、`..\x`、`x\`、`C:foo`、`c:`、`C:\x`、含 NUL。**照樣通過**：`x`、`dist`、`My_Chall`、`ab:c`。每個系統相同 | ★ ⛔（`x/`、`a/../x`） |
| K1 | `challenge:keygen` 指令，題目的產物 | 拒絕、指名那一層；靶場外、那一題的宣告都不變 | `tests/unit/scripts/write-path-commands.test.ts`（新） | N52；AC-26 | *`runtime.wasm` 指到外面的既有檔案*；還不存在的檔名；斷掉；指到靶場裡面；`platform/public/challenge/x`、`platform/public/challenge`、`platform/public` 各是連結，**指到既有資料夾而裡面沒有下一層：外面沒有多出空資料夾**，以及斷掉 | ★ ⛔ |
| K2 | 同上，其他狀態 | 不等、不改宣告 | 同上 | N52；ADR-0011 | *`runtime.wasm` 是 FIFO：WP4*；是資料夾；`platform/public/challenge/x` 是一般檔案、是 FIFO：WP3 | ★ |
| K3 | 同上，多題 | 停在那一題：前面的做完，後面的不動 | 同上 | N52；0010 D152 | *`a` 有模組，`x` 拒絕，`z` 的宣告不變、沒有模組*；同一題的 `app` 也不合時兩句都說；指定 `a` 時不受 `x` 影響；**沒有印結尾句** | ★ ⛔ |
| K4 | 同上，`[skip]` | 模組比輸入新時也拒絕 | 同上 | N52 | *`runtime.wasm` 的連結指到較新的檔案，宣告已有 `wasmModule`*：今天是 `[skip]`、結束碼 0。Mutation：檢查移到 `[skip]` 之後 | ★ ⛔ |
| K5 | 同上，範本 | 範本兩個路徑在其他檢查之前拒絕；沒有任何題目被處理，沒有啟動工具 | 同上 | N52；AC-26 | *`template.wasm` 是連結，有 `wasm-tools`*；沒有 `wasm-tools`（備援複製）；指到還不存在的檔名；`.vitepress/wasm` 是連結，指到完整的範本；**指到空資料夾、斷掉：WP1，輸出裡沒有 `wasm:build`**；不加 `--force` 而且範本比來源新；`.opt` 是連結，有與沒有 `wasm-opt` 各一次；`template.wasm`、`.opt` 是 FIFO、是資料夾。**照樣放行**：`.opt` 是上次留下的一般檔案。真的沒有範本時仍是今天的提示。Mutation：漏掉 `.opt`；只在 `--force` 時看；移到「範本在不在」之後 | ★ ⛔ |
| K6 | 同上，宣告的寫回 | 版面檢查略過的名稱也不經連結寫回，也不悄悄略過 | 同上 | N52 | *`dist` 的 `challenge.yaml` 指到外面的既有宣告：WP1*；**斷掉：多題時前面的做完、停在 `dist`、結束碼 1；只指名 `dist` 時也是 WP1，不是 `not found`**；指到 FIFO：WP1，不等；本身是 FIFO：IR1（不變）；外面的宣告有舊欄位時，沒有先印舊欄位的警告；`dist` 沒有 `challenge.yaml` 時照今天不算題目；`dist` 資料夾是連結時照今天不算題目；一般名稱仍先停在 PL-E07 | ★ ⛔ |
| K7 | 同上，正常的靶場 | 靶場在連結底下時照常成功，輸出不變 | 同上 | N52 | 根目錄是連結；上一層也是；`platform/public` 還不存在；第二次執行仍是 `[skip]` | |
| C1 | `create:challenge` 指令與 `run()` | 寫檔案之前拒絕，結束碼 1，四個檔案都沒寫，沒有啟動 keygen；`Error: ` 與 `Nothing was written.` | 指令放 `write-path-commands`；`run()` 放 `create-challenge-run.test.ts` | N52；AC-26 | *`platform/public/challenge/new/runtime.wasm` 是連結，題目還不存在*；`platform/public/challenge` 是連結、下一層不存在：外面沒有多出資料夾；範本；**`.opt`**；`.vitepress/wasm`；`platform/public` 是一般檔案：WP3；範本是 FIFO（時限）；範本與模組都不合時兩句、結尾句一次；撞名、版面錯誤仍先說；git 會忽略時仍先說 WP。`_redirects` 本身是連結或資料夾：維持結束碼 2。Mutation：檢查移到寫檔案之後 | ★ ⛔ ✎ 0011 L13「platform/public a link: status 2」改為結束碼 1、什麼都沒寫 |
| T1 | `challenge:retype`，宣告 | 拒絕、結束碼 1，靶場內外都不變；`Nothing was changed.` | 指令放 `write-path-commands`；`retypeChallenge` 放 `challenge-retype-errors.test.ts` | N53；AC-26 | 對照組：沒有連結時宣告真的變了。*`--difficulty`，`challenge.yaml` 指到外面的既有檔案*；`--backend`；斷掉（今天說「找不到」）；`platform/challenge/x`、`platform/challenge`、`platform` 是連結；**`platform/challenge/x` 是連結、裡面沒有 `challenge.yaml`**；**`platform/challenge/x` 是一般檔案：WP3**；真的不存在時字樣不變、沒有結尾句。Mutation：先寫再看（靠修改時間抓到） | ★ ⛔ |
| T2 | 同上，app | 換後端時 app 或它的上層是連結就拒絕；宣告也沒改 | 同上 | N53；AC-26 | 對照組：標頭真的換了。*`src/app.py` 指到外面*；斷掉；`src` 是連結；只改 `--difficulty` 時不看 app，照常成功；`--backend` 和現在相同時也不看。Mutation：先寫 app 再看宣告 | ★ ⛔ |
| T3 | 同上，它啟動的 keygen | keygen 的路徑不合時，app 與宣告都還沒改，沒有啟動 keygen | 同上 | N53 | *`--backend`，`runtime.wasm` 是連結*；範本是連結；**`.opt` 是連結**；`platform/public` 是一般檔案：WP3；app 與模組都不合時兩句都說；只改 `--difficulty` 時照常成功；跨語言仍先是結束碼 2；**keygen 因其他原因失敗：結束碼 3，不印 `Nothing was changed.`** | ★ ⛔ |
| T4 | 同上，不等待；名稱 | FIFO 在時限內結束；名稱走不出 `platform/challenge/` | 同上，FIFO 都在子行程 | N53 | *`challenge.yaml` 是 FIFO：IR1*；`src/app.py` 是 FIFO：IR1；兩者是資料夾（今天是 `EISDIR` 與堆疊）：IR1；宣告是指到 FIFO 的連結：WP1；名稱 `../../../outside`（外面真的有宣告）、`x/`、`..`、`a/../x`、`a\b`、`C:foo`：WP6，外面與 `x` 都不變；含 NUL 只能直接呼叫 `retypeChallenge` | ★ ⛔（`../`、結尾的 `/`） |
| U1 | 不可讀的一般檔案 | 固定今天的結果：這張票不改（條件 7） | `write-path-commands` | N52 的最後一句 | `retype` 的宣告、app 是 mode 000：結束碼 3，什麼都沒改；`runtime.wasm` 是 mode 000：結束碼 1，**宣告已改寫** | |
| P1 | CI 的 Windows job | `write-path.test.ts` 在 Windows 上也跑 | `.github/workflows/quality-gates.yml` | N52、N53 | junction、反斜線的分隔符號、訊息裡一律是 `/`、F4 的全部名稱。只證明兩個函式 | ★ 多跑一個檔案 |

**AC-26 的對照**：N52 = K1～K7、C1、U1；N53 = T1～T4；`pnpm build` 只有 keygen 那一步，在第 8 階段。

## 條件與列的對照

1 → K5；2 → 隔離、T1、T2；3 → F1、K1、C1、T1；4 → C1、T3；5 → K6；6 → F4、T1、T4、P1；7 → U1；8 → 隔離；9 → 規格與 `disposition-revision-14.md`；10 → `candidate-tickets.md`。

## 既有靶場會看到的改變

1. ⛔ `platform/public`、`platform/public/challenge`、題目的公開資料夾或 `runtime.wasm` 是連結的靶場：keygen、`pnpm build`、`pnpm dev`、`create:challenge` 今天成功，之後會停下。老師刻意把產物放到別的磁碟也算。
2. ⛔ `.vitepress/wasm`、`template.wasm` 是連結的靶場：同上，用連結共用 `.vitepress/wasm/` 的 worktree 也會停下；`platform-notes.md` 寫的是複製，不是連結。
3. ⛔ `.vitepress/wasm/template.wasm.opt` 不是一般檔案的靶場：沒有 `wasm-opt` 時今天成功，之後也會停下。
4. ⛔ 保留名稱（`dist`）的題目，`challenge.yaml` 是連結：keygen 今天成功或悄悄略過，之後會停下。
5. ⛔ `challenge:retype` 這次要改的檔案、它的上層，或換後端時 keygen 會寫的路徑是連結：今天有些成功，之後都停下。
6. ⛔ `challenge:retype` 的名稱帶 `../`、`a/../x`，或結尾帶 `/`（例如 Tab 補出來的）：今天成功，之後拒絕。
7. 一般的靶場：輸出、模組與訊息都不變。

## 不由測試涵蓋

- **範圍外**（TB1 寫明不保護）：`wasm-pack` 與 VitePress 經連結寫入、刪除與公開。keygen 的拒絕不能證明整條 `pnpm build` 沒有寫到外面。
- **尚未驗證**：三個指令在 Windows 上的行為（P1 只跑函式）。Linux 由 CI 跑 F、K、C、T、U 各列。真的 `wasm-opt` 132：拒絕時斷言沒有啟動工具，用的是替身。
- **已接受的限制**：檢查與寫入之間被換掉、硬連結；沒有讀寫權限的一般檔案，模組那一種會先改宣告才失敗（U1）；keygen 因其他原因拒絕時 `challenge:retype` 已改檔，修好後要跑 `pnpm challenge:keygen <slug>`；已經被寫到靶場外的檔案不會找出來，也不會復原。

## 第 8 階段

拋棄式 clone、真的 `wasm-tools` 與 `wasm-opt`：`challenge:keygen`、`create:challenge`、`challenge:retype` 跑 N52、N53，靶場外照上面的快照比對，每個 FIFO 案例時限 20 秒。`pnpm build` 一次只跑一份，只驗證 keygen 那一步會停下，紀錄要寫明 `wasm-pack` 在它之前已經執行。另外建置一般的網站，開一題的 Browser 面板，和改動之前的同一題對照。

## 順序

F1 → F2 → F3 → F4 → K1 → K2 → K3 → K4 → K5 → K6 → K7 → T1 → T2 → T3 → T4 → C1 → U1 → P1 → 文件。每一組一個以上的 commit。和 T-0097 都改 `scripts/challenge-keygen.ts`，這張票先做。
