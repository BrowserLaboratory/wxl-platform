# T-0101 test plan（第 5 階段）

狀態：**草稿（第 1 版）**，2026-12-30，等委員會定案（使用者：「委員會核准即可」，OQ-041）。定案之前不寫測試與產品程式。
票：`.proj.tickets/0012-links-names-and-consent/T-0101-writes-stay-inside.md`；列 N52、N53，AC-26。
量測：`.proj.specs/0012-links-names-and-consent/review/measure-T-0101.md`；問題與字樣草稿：`review/T-0101-questions.md`（下面寫 Q1～Q8、WP1～WP6）；反方檢查：`test-plan-T-0101-challenge.md`。

**這份草稿照每一題的建議選項寫**。委員會選別的選項時要改的列：Q3 → C1；Q4 → T3；Q1 → N52 的句子與第 8 階段；Q5 → F2、K2 與各列的 FIFO、資料夾；Q6 → K4、K5；Q7 → T1、T4；Q8 → P1。

**標記**：★ 新規則；⛔ 今天成功的指令會被拒絕；✎ 改寫既有的測試。這張票不刪除任何檔案，也不會讓指令刪除靶場裡的檔案。

**先紅後綠**：每一列先寫*斜體*那一例，看它因為外面的檔案被改（或到時限）而失敗，再實作。其他案例用具名的 mutation 證明抓得到。

## 介面

- **一個函式** `writeFault(root, rel, made)`，放在 `scripts/challenge-utils.ts`：由靶場根目錄往下逐層 `lstat`，回傳第一個不合的理由，或 `undefined`。不開檔、不跟連結。某一層不在就停，算可以寫。`made` 表示這個檔案由工具產生，只決定用哪一句。
- **根目錄與它的上層不看**：靶場放在連結底下照常可用。
- `rel` 由呼叫端用固定的片段組成。`challenge:retype` 的名稱先確定是單獨一個資料夾名稱（Q7）。
- 來源檔不是一般檔案時由 `openedFileFault` 回 IR1，不會走到 WP5。
- **兩個小函式，各看一次**：範本（`template.wasm`、`.opt`）在準備範本之前看，整次執行只看一次；模組（`runtime.wasm`）逐題看。`create:challenge` 與 `challenge:retype --backend` 兩個都叫。寫入的程式從同一處取得這三個路徑，避免只改一邊。宣告的寫回不在這裡面，由 keygen 與 retype 各自看。
- **keygen 的順序**：`range.json` → 版面檢查 → `wasm-pack` 的範本在不在 → 看 `template.wasm` 與 `.opt` → 準備範本 → 逐題。每一題：`challenge.yaml` 是不是一般檔案（IR1，不變）→ `challenge.yaml` 能不能寫（WP）→ 讀宣告 → `app`、`flag`、`.fsignore`（不變）與 `runtime.wasm` 一起報 → `[skip]`。
- **`challenge:retype` 的順序**：看 `challenge.yaml`（連結是 WP，FIFO 與資料夾是 IR1）→ 找不到（字樣不變）→ 讀 → 跨語言拒絕（結束碼 2，不變）→ 後端要換時看 app 與 keygen 的路徑 → 寫。
- **`create:challenge`**：在問 git 之前看（參數 → 主語系 → 版面 → 撞名 → **寫入路徑** → git → 編號 → 寫）。
- 不改寫入的方式，仍是原地寫入，不改成「先寫暫存檔再改名」。

## 隔離

- 用 `makeLab`：連結指到 lab 自己的 `outside/`，不靠 `tmpdir()` 本來就在連結底下。環境去掉 `GIT_*`、`LC_*`、`LANG`、`WXL_*`、`GITHUB_*`、`NODE_OPTIONS`。
- **工具不看機器裝了什麼**：`PATH` 只有 lab 的 `bin` 與系統的基本指令；`wasm-tools`、`wasm-opt` 是腳本，照 `-o` 開檔寫入，和量測到的真實行為一樣會跟著連結。「沒有 `wasm-tools`」就是不放那支腳本，並先斷言 `which` 找不到它。真的工具只在第 8 階段用。
- **快照以 `lstat` 為準**：每個項目記型別、完整 mode、連結的目標，一般檔案另記位元組；資料夾也算一項；FIFO 不打開。`outside/` 一律逐項相同。靶場：指令還沒開始處理任何題目就拒絕時（範本、`create:challenge`、`challenge:retype`），整個靶場逐項相同；keygen 停在某一題時，那一題與它後面的題目逐項相同。
- **每個拒絕案例都斷言完整的那一句**，不只斷言結束碼與「沒有寫」：有些案例今天就是結束碼 1、外面不變（例如斷掉的連結），少了字樣就分不出有沒有實作。
- **每個 FIFO 案例在子行程裡跑，時限 10 秒**，斷言結束碼是 1 而且訊息是那一句，不只斷言「有結束」。行程內的測試一個 FIFO 都不放。
- 連結、FIFO 不能建立時具名略過；權限的案例自己設 mode，在 `finally` 還原，root 與 Windows 具名略過。
- 指令案例需要 `.vitepress/wasm/`；沒有時 `beforeAll` 失敗並說明，和 `source-ref-commands.test.ts` 相同。

## 測試

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| F1 | `writeFault`，連結 | 路上任何一層是連結就拒絕，指名第一個；全文是 WP1～WP3 | `tests/unit/scripts/write-path.test.ts`（新） | N52、N53；AC-26 | *檔案是連結，指到外面的既有檔案*；指到還不存在的檔名；斷掉（上層也不存在）；指到靶場裡面；指回自己；每一層資料夾各一次；兩層都是連結時只說外層；來源檔與產物各用各的句子；Windows 用 junction。Mutation：`lstat` 換成 `stat`；只看最後一層；從第二層才開始看 | ★ ⛔ |
| F2 | `writeFault`，其他狀態 | 不是一般檔案、不是資料夾、無法判斷時拒絕，全文是 WP4～WP6；不在與一般檔案放行 | 同上 | N52；ADR-0011 | *最後是資料夾*；中間一層是一般檔案；上層資料夾 mode 000 是 WP6、不是「不在」；`ENOTDIR` 不當成 WP6；全部不在、只有上層在、一般檔案在（含唯讀）都放行；名稱有控制字元時照 plain form。FIFO 放在 K2 | ★ |
| F3 | `writeFault`，根目錄 | 根目錄是連結、根目錄的上一層是連結，都放行 | 同上 | N52 | *根目錄是連結*；上一層是連結；兩者都是。Mutation：從 `/` 開始看 | |
| K1 | `challenge:keygen` 指令，題目的產物 | 拒絕、結束碼 1、指名那一層；靶場外與那一題的宣告都不變 | `tests/unit/scripts/write-path-commands.test.ts`（新） | N52；AC-26 | *`runtime.wasm` 指到外面的既有檔案*；還不存在的檔名；斷掉；`platform/public/challenge/x`、`platform/public/challenge`、`platform/public` 各是連結（指到既有資料夾，以及斷掉） | ★ ⛔ |
| K2 | 同上，其他狀態 | 不等、不改宣告 | 同上 | N52；ADR-0011 | *`runtime.wasm` 是 FIFO*；是資料夾；`platform/public/challenge/x` 是一般檔案、是 FIFO | ★ |
| K3 | 同上，多題 | 停在那一題：前面的做完，後面的不動 | 同上 | N52；0010 D152 | *`a` 做完，`x` 拒絕，`z` 的宣告不變、沒有模組*；同一題的 `app` 也不合時兩句都說；指定 `a` 時不受 `x` 影響 | ★ ⛔ |
| K4 | 同上，`[skip]` | 模組比輸入新時也拒絕 | 同上 | N52 | *`runtime.wasm` 的連結指到較新的檔案，宣告已有 `wasmModule`*：今天是 `[skip]`、結束碼 0。Mutation：檢查移到 `[skip]` 之後 | ★ ⛔ |
| K5 | 同上，範本 | 範本兩個路徑在準備之前拒絕；沒有任何題目被處理 | 同上 | N52；AC-26 | *`template.wasm` 是連結，有 `wasm-tools`*；沒有 `wasm-tools`（備援複製）；指到還不存在的檔名；`.vitepress/wasm` 是連結；**不加 `--force` 而且範本比來源新**；`.opt` 是連結，有與沒有 `wasm-opt` 各一次；`template.wasm`、`.opt` 是 FIFO；`.opt` 是資料夾。**照樣放行**：`.opt` 是上次留下的一般檔案。Mutation：漏掉 `.opt`；只在 `--force` 時看 | ★ ⛔ |
| K6 | 同上，宣告的寫回 | 版面檢查略過的名稱也不經連結寫回 | 同上 | N52 | *`dist` 的 `challenge.yaml` 是連結，指到外面的既有宣告*；指到 FIFO 仍是 IR1；`dist` 資料夾是連結時照今天不算題目；一般名稱仍先停在 PL-E07 | ★ ⛔ |
| K7 | 同上，正常的靶場 | 靶場在連結底下時照常成功，輸出不變 | 同上 | N52 | *根目錄是連結*；上一層也是；`platform/public` 還不存在；第二次執行仍是 `[skip]` | |
| C1 | `create:challenge` 指令與 `run()` | 寫檔案之前拒絕，結束碼 1，四個檔案都沒寫，沒有啟動 keygen | 指令放 `write-path-commands`；`run()` 放 `create-challenge-run.test.ts` | N52；AC-26 | *`platform/public/challenge/new/runtime.wasm` 是連結，題目還不存在*；`platform/public/challenge`、範本、`.vitepress/wasm` 是連結；範本是 FIFO（時限）；撞名、版面錯誤仍先說。`_redirects` 本身是連結或資料夾：維持結束碼 2。Mutation：檢查移到寫檔案之後 | ★ ⛔ ✎ 0011 L13「platform/public a link: status 2」改為結束碼 1、什麼都沒寫 |
| T1 | `challenge:retype`，宣告 | 連結時拒絕、結束碼 1，靶場內外都不變 | 指令放 `write-path-commands`；`retypeChallenge` 放 `challenge-retype-errors.test.ts` | N53；AC-26 | *`--difficulty`，`challenge.yaml` 指到外面的既有檔案*；`--backend`；斷掉（今天說「找不到」）；`platform/challenge/x`、`platform/challenge`、`platform` 是連結；真的不存在時字樣不變 | ★ ⛔ |
| T2 | 同上，app | 換後端時 app 或它的上層是連結就拒絕；宣告也沒改 | 同上 | N53；AC-26 | *`src/app.py` 指到外面*；斷掉；`src` 是連結；只改 `--difficulty` 時不看 app，照常成功；`--backend` 和現在相同時也不看。Mutation：先寫 app 再看宣告 | ★ ⛔ |
| T3 | 同上，它啟動的 keygen | keygen 的路徑不合時，app 與宣告都還沒改 | 同上 | N53；Q4 | *`--backend`，`runtime.wasm` 是連結*：沒有啟動 keygen；範本是連結；只改 `--difficulty` 時照常成功；跨語言仍先是結束碼 2 | ★ ⛔ |
| T4 | 同上，不等待；名稱 | FIFO 在時限內以 IR1 結束；名稱走不出 `platform/challenge/` | 同上，FIFO 都在子行程 | N53；Q7 | *`challenge.yaml` 是 FIFO*：IR1；`src/app.py` 是 FIFO：IR1；兩者是資料夾（今天是 `EISDIR` 與堆疊）：IR1；宣告是指到 FIFO 的連結：WP2；名稱是 `../../../outside`、`..`、`.`、`a/../x`：今天「找不到」的字樣，外面的宣告不變 | ★ ⛔（名稱帶 `../`） |
| P1 | CI 的 Windows job | `write-path.test.ts` 在 Windows 上也跑 | `.github/workflows/quality-gates.yml` | N52 | junction、反斜線的分隔符號、訊息裡一律是 `/`。只證明函式本身 | ★ 多跑一個檔案 |

**AC-26 的對照**：N52 的四個位置 = K1（模組、資料夾）、K5（範本，有與沒有 `wasm-tools`）、K6（`dist`）；`create:challenge` = C1；`pnpm build` = 第 8 階段（它的 `wasm-pack` 那一步見 Q1）。N53 = T1、T2、T4。

## 既有靶場會看到的改變

1. ⛔ `platform/public`、`platform/public/challenge`、題目的公開資料夾或 `runtime.wasm` 是連結的靶場：keygen、`pnpm build`、`pnpm dev`、`create:challenge` 今天成功，之後會停下。老師刻意把產物放到別的磁碟也算。
2. ⛔ `.vitepress/wasm` 或 `template.wasm` 是連結的靶場：同上。**用連結共用 `.vitepress/wasm/` 的 worktree 也會停下**；`platform-notes.md` 寫的是複製，不是連結。
3. ⛔ `challenge:retype` 遇到連結：今天有些成功，之後都停下。
4. ⛔ 名稱帶 `../` 的 `challenge:retype`：今天成功，之後是「找不到」。
5. 一般的靶場：輸出、模組與訊息都不變。

## 不由測試涵蓋

- `wasm-pack` 與 VitePress 的寫入、刪除與公開（Q1、Q2）。
- 指令在 Windows 上的行為（P1 只跑函式）；Linux 還沒有量過，由 CI 跑 F、K、C、T 各列；CI 用的 binaryen 132 遇到連結時的行為（量到的是 117；檢查在執行它之前，所以不影響結果）。
- 檢查與寫入之間被換掉、硬連結（ADR-0011 已排除）；沒有寫入權限；keygen 因為其他原因拒絕時 `challenge:retype` 已經改了檔案。

## 第 8 階段

拋棄式 clone、真的 `wasm-tools` 與 `wasm-opt`：`challenge:keygen`、`pnpm build`、`create:challenge`、`challenge:retype` 各跑 N52、N53，靶場外的檔案逐位元組比對，每個 FIFO 案例時限 20 秒；`pnpm build` 一次只跑一份。另外建置一般的網站，開一題的 Browser 面板，和改動之前的同一題對照。

## 順序

F1 → F2 → F3 → K1 → K2 → K3 → K4 → K5 → K6 → K7 → T1 → T2 → T3 → T4 → C1 → P1 → 規格與票。每一組一個以上的 commit。和 T-0097 都改 `scripts/challenge-keygen.ts`，這張票先做。
