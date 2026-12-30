# T-0101 送委員會的問題

> **已由委員會第二十二次會議決定**（[`committee/session22/decision-22.md`](../committee/session22/decision-22.md)）。下面是送審時的原稿；字樣以規格的「Canonical strings」為準，**WP 的編號也不同**。原稿說 plain form 會跳脫引號，是錯的：引號與反斜線照原樣印。

日期：2026-12-30。事實的出處是 [`measure-T-0101.md`](measure-T-0101.md)，test plan 草稿是 [`docs/reviews/test-plan-T-0101.md`](../../../docs/reviews/test-plan-T-0101.md)。編號用 `T0101-Q1`～`Q8`，不接 TQ24，因為 T-0100 同時在進行。反方檢查的摘錄與處置在 [`docs/reviews/test-plan-T-0101-challenge.md`](../../../docs/reviews/test-plan-T-0101-challenge.md)。**「訊息字樣」一節是草稿，沒有寫進規格。**

## T0101-Q1：`pnpm build` 裡排在 keygen 之前的 `wasm-pack`

- **事實**：N52 寫的是「keygen、`pnpm build`、`create:challenge`」。`pnpm build` 與 `pnpm dev` 先跑 `wasm-pack`，再跑 keygen。`.vitepress/wasm` 是連結時，完整的 `pnpm build` 結束碼 0，13 個檔案寫到外面，其中 12 個來自 `wasm-pack`；`virtual-fs` 資料夾或其中的檔案是連結時也一樣。
- **後果**：只改 keygen，`template.wasm` 本身是連結時擋得住；`.vitepress/wasm` 這一層是連結時，keygen 會拒絕，但 `wasm-pack` 已經寫出去了。N52 的「什麼都沒寫」對 `pnpm build` 不成立。
- **A**：這張票只管 keygen 與 `challenge:retype`；N52 的句子改窄，`wasm-pack` 併到 Q2 的新票。代價：這張票落地時，這個缺口還在。
- **B**：這張票另加一支小指令，排在 `wasm:build` 的最前面，用同一個函式看 `.vitepress/wasm`、兩個輸出資料夾與裡面既有的項目。代價：多一支指令、改 `package.json`（老師的靶場升級時會收到），還要決定直接呼叫 `wasm-pack` 的人不受保護是否可以接受。
- **建議 A，而且新票要在 epic 結案前完成**：和 Q2 是同一種修法（建置開始前看一次），拆成兩次會做兩個入口。

## T0101-Q2：VitePress 會公開、也會刪除靶場外的東西

- **事實（都實測）**：
  1. `platform/public/` 裡的連結（檔案或資料夾）指到靶場外時，建置把**內容複製進輸出**，會跟著部署公開。
  2. `.vitepress/dist` 或 `.vitepress/.temp` 是連結時，建置**刪除外面那個資料夾原有的全部內容**。前者結束碼 0，沒有任何提示。
  3. `.gitignore` 的 `dist/` 這類寫法不比對連結，所以 `.vitepress/dist` 的連結用普通的 `git add` 就進得了 PR；合併時會直接換掉本機的 `dist` 資料夾。
- **要一起看的事實**：說明頁的 `<!--@include:-->` 與 `<<<` 不用連結也能把靶場外的檔案放進網頁（實測）。所以第 1 項擋下的是較不顯眼的途徑，不是唯一的途徑。第 2 項沒有找到同樣容易的替代途徑；`<script setup>` 在建置時由 Node 執行，理論上做得到（推論）。
- **A**：另開一張票，epic 0012 內、結案前完成，範圍是「建置開始前看一次」：Q1 的 `wasm-pack` 輸出、`.vitepress/dist`、`.temp`、`cache`，以及 `platform/public/` 裡的連結。
- **B**：併進這張票。代價：多動 `.vitepress/config.mts` 或版面檢查；版面檢查有 hook、`create:*`、`fork:init` 等多個呼叫端，而 hook 正由 T-0100 修改。
- **C**：列為已知限制。代價：第 2 項會毀損資料，比這張票原本要修的「覆寫一個檔案」更嚴重。
- **建議 A**，並請委員會決定第 1 項的取捨：拒絕 `platform/public/` 的全部連結，還是只拒絕指到靶場外的。前者簡單、和 D24 一致；代價是老師刻意放的連結會讓建置停下。

## T0101-Q3：`create:challenge` 什麼時候拒絕

- **事實**：它先寫四個檔案，再啟動 keygen。今天 keygen 失敗時是結束碼 3，W2 會說題目已經建立、修好原因後再跑哪兩個指令。N52 寫「什麼都沒寫、結束碼 1」。
- **A**：寫檔案之前先看 keygen 會寫的路徑，不合就停，結束碼 1，什麼都沒寫。代價：0011 L13 的一例（`platform/public` 是連結：結束碼 2、題目已建立）要改成結束碼 1，要記在「Overridden contracts」。`_redirects` 本身是連結的兩例不變。
- **B**：靠 keygen 自己拒絕，結束碼 3、W2。不必多寫程式。代價：N52 的句子要改窄；老師得到一個做到一半的題目。
- **建議 A**：N52 的字面，而且這時還不需要任何善後。

## T0101-Q4：`challenge:retype --backend` 要不要一起看 keygen 的路徑

- **事實**：它改完 app 與宣告之後才啟動 keygen。`runtime.wasm` 是連結時，如果只有 keygen 拒絕，app 與宣告已經改了，結束碼 3，和 N53 的「什麼都沒改」不合。N53 沒有列這個組合。
- **A**：會啟動 keygen 時（後端真的要換），先看它自己寫的兩個檔案，也看 keygen 會寫的路徑。**B**：只看自己寫的兩個檔案。
- **建議 A**，用 Q3 的同一個函式。keygen 因為其他原因拒絕（例如 `flag` 是連結）時，仍會先改再失敗，今天就是如此；建議列為已知限制。

## T0101-Q5：不是連結、但也寫不進去的狀態

- **事實**：`runtime.wasm`、`template.wasm`、`.opt` 是 FIFO 時，keygen 一直等。`runtime.wasm` 是資料夾、它的上層是一般檔案時，keygen 先改了宣告才丟出堆疊。N52 只寫連結；ADR-0011 要求只有「不在」與「讀得到的一般檔案」才繼續。
- **A**：照 ADR-0011 全部拒絕：連結（指到靶場裡也算）、上層不是資料夾、不是一般檔案、無法判斷。**B**：只拒絕連結。
- **建議 A**，並把 N52 的句子擴寫到這些狀態（現在只有 N53 提到 FIFO）。只看類型，不看能不能寫入；沒有寫入權限時照今天失敗。

## T0101-Q6：什麼時候看

- **A**：每次都看，不管這次會不會真的寫：範本在看題目之前；題目自己的路徑在判斷 `[skip]` 之前，和 `app`、`flag` 的檢查一起報出來；`.opt` 在沒有裝 `wasm-opt` 的機器上也看。代價：今天印 `[skip]`、結束碼 0 的連結之後會停下。
- **B**：只在真的要寫時才看。代價：同一個靶場的答案隨檔案新舊與裝了什麼工具而變；`[skip]` 時連結仍在 `platform/public/`，網站會公開它指到的內容。
- **建議 A**，和 D8、TQ22 的做法相同。
- **附帶**：停在那一題時，前面的題目已經做完（D152），範本也可能已經重新準備。那是靶場裡自己的檔案；「什麼都沒寫」指的是那一題的宣告與模組，以及靶場外。

## T0101-Q7：`challenge:retype` 的結束碼，以及帶 `../` 的名稱

- **結束碼**：`challenge:retype` 的 1 是使用者輸入錯誤，3 是內部錯誤（含讀寫失敗）。N52、N53 寫 1。建議照規格用 **1**，並把說明文字改成也包含這種情形。斷掉的連結今天是「找不到」（宣告 1、app 3），之後改為指名連結、結束碼 1。要讀的來源檔是 FIFO 或資料夾時沿用 IR1，不用 WP5。
- **名稱**：`challenge:retype ../../../outside` 會改寫靶場外的 `challenge.yaml`。名稱是使用者自己打的，沒有連結，也不是 PR 能造成的。
  - **A**：名稱含 `/`、`\`，或就是 `.`、`..` 時，照今天「找不到」的字樣拒絕，結束碼 1。代價：範圍比 N53 多一點。**B**：不動，列候選。
  - **建議 A**：「由靶場根目錄往下逐層看」需要先確定路徑在靶場裡，否則這個函式沒有定義；而且不需要新字樣。

## T0101-Q8：Windows job 加一個檔案

- **事實**：Windows job 只跑指名的測試檔。Windows 上的 junction 會不會被 `lstat` 當成連結，寫入之前的檢查靠的就是這一點；`fork:init` 的 junction 案例在 Windows 跑過，這個函式沒有。
- **建議**：加上 `tests/unit/scripts/write-path.test.ts`（只測函式）。keygen、retype 與 `create:challenge` 的指令案例不在 Windows 跑，文件要寫明。

## 訊息字樣草稿（請委員會定稿）

`<path>` 是相對於靶場根目錄的路徑，用 `/`，plain form（控制字元與引號會跳脫，和 HK1、AF5 的 `<path>` 相同）。`<code>` 是系統的錯誤碼，plain form。每一句自成一行。

| 代號 | 觸發條件 | 全文 |
|---|---|---|
| WP1 | 要寫的檔案上面的某一層資料夾是連結；`<path>` 是第一個連結。連結指到靶場裡、指到外面或斷掉都算 | `<path> is a symbolic link, and this command does not write through it. Put the folder itself there, then run the command again.` |
| WP2 | 要改寫的來源檔（`challenge.yaml`、`src/app.py` 或 `src/index.php`）本身是連結 | `<path> is a symbolic link, and this command does not write through it. Put the file itself there, then run the command again.` |
| WP3 | 工具產生的檔案（`runtime.wasm`、`template.wasm`、`template.wasm.opt`）本身是連結 | `<path> is a symbolic link, and this command does not write through it. Remove the link, then run the command again: that file is made by the range's own tools.` |
| WP4 | 上面的某一層存在，但不是資料夾，也不是連結 | `<path> is not a folder, and this command writes a file below it. Put a folder there, then run the command again.` |
| WP5 | 工具產生的檔案的位置有東西，不是一般檔案，也不是連結（資料夾、FIFO、socket） | `<path> is not a regular file, and this command writes a file there. Move it away, then run the command again: that file is made by the range's own tools.` |
| WP6 | `lstat` 失敗，而且不是「不在」（例如上層資料夾沒有權限）；`<path>` 是失敗的那一層 | `<path> could not be checked: the system answered <code>. Put that right, then run the command again.` |
| IR1（沿用） | `challenge:retype` 要讀的 `challenge.yaml` 或 `src/app.py` 是 FIFO、資料夾等 | `<file> is not, and does not lead to, a regular file. Put a regular file there.`；`<file>` 是 `challenge.yaml` 或 `src/app.py` |

**一次說幾句**：由上往下看，遇到第一個不合的就停，下面的不看。同一次要看的路徑各說一句，重複的只說一次。

**前綴與去處**（都是 stderr、結束碼 1）：keygen 的範本兩個路徑沒有前綴；keygen 的題目是 `[<slug>] `；`create:challenge` 是既有的 `Error: `；`challenge:retype` 沒有前綴。

**作者自己不確定的地方**，請特別看：

1. WP3 的 `Remove the link`：老師可能是刻意把產物放到別的磁碟。句子沒有說「連結指到的檔案不受影響」，因為移除連結的方法不只一種。
2. WP3、WP5 的「由靶場自己的工具產生」：`.opt` 是暫存檔，做完就不在了；題目被 `[skip]` 時也不會產生。句子只說是誰產生的，沒有說「再跑一次就會有」。
3. WP1 用在 `.vitepress/wasm` 時，放一個空資料夾之後 keygen 會改說 `Run pnpm wasm:build first.`，那是既有的提示。
4. `pnpm build` 印的是 keygen 的話，所以 `this command` 指 keygen；老師打的是 `pnpm build`。WP6 因此不說「沒有寫過」：在 keygen 之前，`wasm-pack` 可能寫過同一個資料夾（Q1）。
5. 不說 `Nothing was changed`：keygen 前面的題目已經做完，範本也可能剛重新準備。`challenge:retype` 與 `create:challenge` 說得了這一句，要不要加請委員會決定。

## 自行列為已知限制的事（也請委員會決定）

1. 檢查與寫入之間被換掉、硬連結：ADR-0011 已排除。
2. 沒有寫入權限時照今天失敗；keygen 會先改了宣告才失敗。
3. keygen 因為其他原因拒絕時，`challenge:retype --backend` 已經改了 app 與宣告（Q4）。
4. 已經被寫到靶場外的檔案，這張票不會找出來，也不會復原。
5. `challenge:verify --blind` 在 `tmp/wxl-verify/<slug>` 寫入並刪除。讀碼推論：`tmp` 或 `tmp/wxl-verify` 是連結時會寫到外面，結束時刪除外面的 `<slug>` 資料夾。沒有量。它只由維護者手動執行。建議列候選，或併入 Q2 的新票。
6. 宣告寫 `app: other.py` 時，`challenge:retype --backend` 仍改 `src/app.py`，並把 `app` 換成 `app.py`。和連結無關，建議列候選。
