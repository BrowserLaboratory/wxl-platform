# 量測：keygen、`challenge:retype` 與建置寫到哪裡（T-0101，第 5 階段之前）

日期：2026-12-30。基準 `5ecbbde`，macOS（APFS，不分大小寫）、Node 24.22.3、wasm-tools、wasm-pack 0.14.0、vitepress 2.0.0-alpha.16（vite 7.3.3）。全部在暫存資料夾的拋棄式 clone 上做，「靶場外」的目標也在同一個暫存資料夾裡。產品程式與測試沒有改動。第 1～3 節可用 [`measure-T-0101.py`](measure-T-0101.py) 重跑；第 4、5 節是手動下指令。

**第 5 節之前是第一次量測；第 6 節是第二十二次會議之後補的。沒有量**：Linux 與 Windows；CI 用的 binaryen 132（本機只有 wasm-pack 自帶的 117）；競態；硬連結。

「一直等」是到時限（8 或 25 秒）仍沒有結束。靶場裡有 `a`、`x`、`z` 三題，問題放在 `x`。

## 1. keygen

| 位置 | 狀態 | 結束碼 | 靶場外 | 靶場裡 |
|---|---|---|---|---|
| `platform/public/challenge/x/runtime.wasm` | 連結，指到既有檔案 | 0，`[done]` | **被覆寫** | 三題都做完 |
| 同上 | 連結，指到還不存在的檔名 | 0，`[done]` | **新增檔案** | 三題都做完 |
| 同上 | 連結，指到靶場裡的另一個檔案 | 0 | — | **那個檔案被覆寫** |
| 同上 | 連結，指到資料夾，或上層不存在 | 1，堆疊 | 不變 | **`x` 的宣告已經改寫** |
| 同上 | FIFO | **一直等** | — | `x` 的宣告已經改寫 |
| 同上 | 資料夾 | 1，堆疊 | — | `x` 的宣告已經改寫 |
| `platform/public/challenge/x`、`platform/public/challenge`、`platform/public` | 連結，指到既有資料夾 | 0 | **寫進去**（後兩個是每一題都寫） | 宣告改寫 |
| `platform/public/challenge/x` | 斷掉的連結、一般檔案、FIFO | 1，堆疊 | 不變 | `x` 的宣告已經改寫 |
| `.vitepress/wasm/template.wasm` | 連結，既有檔案或還不存在的檔名；`wasm-tools -o` 與備援的 `copyFileSync` 都一樣 | 0 | **被覆寫或新增** | 三題都做完 |
| 同上，有 `wasm-opt` | 連結 | 0 | **被覆寫或新增** | 之後 `renameSync` 把連結換成一般檔案，痕跡消失 |
| 同上 | FIFO | **一直等**，不加 `--force` 也是 | — | 不變 |
| 同上 | 資料夾 | 1，堆疊 | — | 不變 |
| `.vitepress/wasm` | 連結 | 0 | **寫進去** | 三題都做完 |
| `.vitepress` | 連結 | 1，找不到套件 | 不變 | 不變；指令自己的程式就載入不了 |
| `.vitepress/wasm/template.wasm.opt`（只有裝了 `wasm-opt` 才會寫） | 連結，既有檔案或還不存在的檔名 | 0 | **被覆寫或新增**，連結隨後消失 | 三題都做完 |
| 同上 | FIFO | **一直等** | — | 範本已經改寫 |
| 同上 | 資料夾 | 1，堆疊（清理時 `rmSync` 丟錯） | — | 範本已經改寫 |
| 同上 | 上次留下的一般檔案 | 0 | — | 照常 |
| `platform/challenge/dist/challenge.yaml` | 連結 | 0 | **宣告被改寫** | `dist` 也打包 |
| `platform/challenge/dist` | 連結 | 0 | 不變 | 不算題目，略過 |
| 一般題目的 `challenge.yaml` | 連結 | 1，PL-E07 | 不變 | 不變 |

票沒有列到的：`.opt`、`platform/public` 與 `platform/public/challenge` 這兩層、FIFO，以及**先改宣告、之後才失敗**。`platform/public` 本身是連結時，版面檢查會略過它（`isExcludedDir`）。

讀過 keygen 其他的寫入與刪除：`mutated.wasm`、`runtime.wasm` 的暫存版與 `rmSync(workDir)` 都在 `mkdtempSync` 新建的暫存資料夾裡，不經過靶場；`rmSync(optimised)` 遇到連結只移除連結本身。

靶場根目錄本身是連結時，keygen 與 `challenge:retype` 今天都照常成功。

## 2. `challenge:retype`

| 位置 | 參數 | 結束碼 | 靶場外 | 靶場裡 |
|---|---|---|---|---|
| `src/app.py` 是連結 | `--backend` | 3（keygen 之後才以 AF5 拒絕） | **被改寫** | 宣告已改 |
| `challenge.yaml` 是連結 | `--difficulty` | **0** | **被改寫** | 不變 |
| 同上 | `--backend` | 3 | **被改寫** | app 已改 |
| `src`、`platform/challenge/x`、`platform/challenge`、`platform` 是連結 | `--backend` | 3 | **被改寫** | 視哪一層而定 |
| `src` 是連結 | `--difficulty` | 0 | 不變 | 只改宣告 |
| `src/app.py` 是斷掉的連結 | `--backend` | 3，`expected app file … not found` | 不變 | 不變 |
| `challenge.yaml` 是斷掉的連結 | 任何 | 1，`Challenge x not found` | 不變 | 不變 |
| `challenge.yaml` 是 FIFO | 任何 | **一直等** | — | 不變 |
| `src/app.py` 是 FIFO | `--backend` | **一直等** | — | 不變 |
| 同上 | `--difficulty` | 0 | — | 只改宣告 |
| 兩者之一是資料夾 | 會讀它的那一種 | 3，`EISDIR` 與堆疊 | — | 不變 |
| `runtime.wasm` 是連結 | `--backend` | 0 | **被覆寫**（由它啟動的 keygen） | app 與宣告已改 |

另外兩件和連結無關的事：

- **名稱帶 `../`**：`pnpm challenge:retype ../../../outside --difficulty hard` 改寫靶場外那個資料夾的 `challenge.yaml`，結束碼 0。名稱是使用者自己打的。
- 宣告寫 `app: other.py` 時，`--backend` 仍改 `src/app.py` 並把 `app` 換成 `app.py`。

## 3. `create:challenge`

| 狀態 | 結束碼 | 靶場外 |
|---|---|---|
| `platform/public/challenge/new/runtime.wasm` 是連結 | 0 | **被覆寫** |
| `platform/public/challenge` 是連結 | 0 | **寫進去** |
| `platform/public` 是連結 | 2（`_redirects` 那一步才停） | **寫進去** |
| 範本是連結，指到還不存在的檔名 | 0 | **新增檔案** |
| `platform/challenge/new`、`platform/<L>/challenge/new` 是斷掉的連結 | 1，PL-E07 | 不變，什麼都沒寫 |
| `_redirects` 是連結 | 2 | 不變；題目已建立（既有行為） |

它自己寫的四個檔案都在版面檢查看得到的位置，而且題目名稱不能是保留名稱，所以沒有找到缺口。

## 4. `wasm-pack`（`pnpm build`、`pnpm dev` 的第一步，在 keygen 之前）

| 狀態 | 結束碼 | 靶場外 |
|---|---|---|
| `.vitepress/wasm/virtual-fs` 是連結 | 0 | **五個檔案寫進去**，原有的其他檔案還在 |
| `virtual_fs_bg.wasm`、`virtual_fs.js` 是連結 | 0 | **兩個都被覆寫** |

| `.vitepress/wasm` 是連結，跑**完整的 `pnpm build`** | **0**，網站建好 | **13 個檔案寫進去**：`virtual-fs/`、`asgi-bridge/` 與 keygen 的 `template.wasm`，原有的檔案還在 |

所以只在 keygen 裡看，**擋不住 `pnpm build`**：`wasm-pack` 在它之前就已經寫出去了。

## 5. VitePress（`docs:build`）

| 狀態 | 結束碼 | 結果 |
|---|---|---|
| `platform/public/leak.txt` 是連結，絕對或相對路徑 | 0 | **外面檔案的內容成為輸出裡的一般檔案**，會跟著部署公開 |
| `platform/public/leakdir` 是連結，指到資料夾 | 0 | **整個資料夾的內容**都在輸出裡 |
| `platform/public/` 裡有斷掉的連結 | 1，`ENOENT` | — |
| `.vitepress/dist` 是連結 | 0 | **外面那個資料夾原有的內容全部刪除**，再寫入網站；連結留著 |
| `.vitepress/.temp` 是連結 | 1（找不到 `vue`） | **外面那個資料夾原有的內容全部刪除**，留下 42 個項目 |
| `.vitepress/cache` 是連結 | — | 和前兩項一起量，原有的檔案還在；沒有單獨跑 |

**連結怎麼進得來**：

- `.gitignore` 的 `dist/`、`.vitepress/dist/`、`.vitepress/cache/`、`.vitepress/wasm/` 只比對資料夾，**不比對同名的連結**：`.vitepress/dist`、`.vitepress/cache` 與 `.vitepress/wasm` 是連結時，`git status` 會列出，普通的 `git add` 就能加入。`*.wasm` 才需要 `git add -f`。
- 本機已經有被忽略的 `t.wasm` 與 `dist/`（裡面有檔案）時，合併帶著同名連結的分支：git 不警告，直接把它們換成連結（在小型 repository 實測）。

**判斷嚴重性要一起看的事實**：說明頁的 `<!--@include: ../../../outside/secret.txt-->` 或 `<<<` 不需要連結，也會把靶場外的檔案內容放進網頁（實測，兩種寫法合在一頁）。頁面還能在建置時執行程式，見第 6 節。

## 6. 第二十二次會議之後補量

**頁面在建置時由 Node 執行程式**（這個 repository 的 clone，`docs:build`，用程式寫一個檔案到暫存資料夾）：

| 放在哪裡 | 寫法 | 建置 | 檔案有沒有寫出去 |
|---|---|---|---|
| 一般頁面 `platform/zh-TW/plain.md` | `<script setup>`，`import.meta.env.SSR` 時用 `process.getBuiltinModule('node:fs')` | 0 | **有** |
| 題目的說明頁 | 同上，放在檔頭或檔尾 | **1**，`Invalid end tag` | 沒有 |
| 題目的說明頁 | `{{ }}` 裡的運算式，經由 `constructor` 取得 `process` | 0 | **有** |

兩種說明頁的 `challenge:validate` 都全數通過。opus 在迷你網站量到的 `<script setup>`，**在這個 repository 的題目說明頁不成立**；原因推論是設定把說明頁原文放進頁面資料，原文的 `</script>` 提早結束了 script。結論不變：能放說明頁的人就能在建置時執行程式。這裡取代第 1 版的推論。

**委員指出的情形**（委員實測過的項目結果都相同，其餘是委員讀碼指出、這裡第一次量）：

| 情形 | 結果 |
|---|---|
| `.vitepress/wasm` 是連結，指到外面的空資料夾，或斷掉 | keygen 結束碼 1，``Run `pnpm wasm:build` first.`` |
| `dist/challenge.yaml` 是斷掉的連結 | 不指名時悄悄略過、結束碼 0；指名 `dist` 時 `Challenge not found: dist` |
| `retype --difficulty` 給相同的值，宣告是連結 | 外面的檔案位元組相同，**修改時間變了**：確實寫過 |
| `retype --backend`，標頭比對不到，app 是連結 | 同上 |
| `lstat('l/')`，`l` 是連結 | 不算連結；`lstat('l')` 才算 |
| `mkdirSync('l/one/two', { recursive: true })` | 在外面建出兩層資料夾 |
| `retype` 的名稱 `x/`、`a/../x` | 結束碼 0，改了 `x` |
| 名稱 `C:foo`、`a\x`（macOS） | `not found`；在 Windows 會解析到別處（推論） |
| `platform/challenge/x` 是一般檔案 | `retype` 說 `not found` |
| fastapi 換成 php | 結束碼 2，什麼都沒改 |
| keygen 因 `flag` 是連結而拒絕，修好後再跑同一個 `retype` | 第一次結束碼 3、檔案已改；第二次**結束碼 0**，印 `✓ Mutated x: `，**沒有模組** |

**不可讀的一般檔案（mode 000）**：

| 檔案 | 結束碼 | 有沒有改到東西 |
|---|---|---|
| `runtime.wasm`，keygen | 1，`EACCES` 與堆疊 | **宣告已改寫** |
| `template.wasm`，keygen | 1，`EACCES` 與堆疊 | 沒有 |
| `challenge.yaml`，keygen | **0**，當成沒有宣告而略過 | 沒有 |
| `challenge.yaml`、`src/app.py`，`retype` | 3，`EACCES` 與堆疊 | 沒有 |
| `dist` 資料夾 mode 000，keygen | 0，悄悄略過 | 沒有 |
