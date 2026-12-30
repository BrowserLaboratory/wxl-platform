# Epic 0012 委員會：第二十二次會議第二輪（T-0101 訊息字樣的定稿表決；字樣的最後一輪）

你是 wxl-platform 專案 epic 0012 設計委員會的委員。你所在的資料夾是 repository 的唯讀副本（T-0101 的 draft PR，8d21657）。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

第一輪五位都有回覆，以下已定、不再表決：
- **範圍**（5：0）：`wasm-pack` 與 VitePress 的寫入、公開、刪除**不排進 epic 0012、不開新票**；在這張票把它們寫進 TB1 的 "not protected"（opus 實測：能放說明頁的人用 `<script setup>` 就能在建置時執行任意程式，擋連結擋不住），`.vitepress/dist`、`.temp` 的刪除另列候選。
- **這張票自己的範圍**：`challenge:retype` 的兩個寫入與 keygen 對保留名稱題目的宣告寫回，只憑一個題目資料夾就能觸發（5：0 留下）。keygen 的公開產物路徑與範本、`.opt` 題目資料夾放不進去，仍留在這張票（4：1，sol 主張降為候選）：理由是 ADR-0011 規範的是我們自己的指令，不問連結是誰放的。
- Q3 A（4：1）、Q4 A（4：1）、Q5 A、Q6 A、Q7 結束碼 1 與名稱規則 A（另擋磁碟代號、反斜線、NUL）、Q8 同意。
- 檢查順序：寫入路徑的檢查排在「範本在不在」之前（opus 實測：`.vitepress/wasm` 是連到空資料夾的連結時，keygen 現在叫老師跑 `pnpm wasm:build`，照做就寫到外面）。

這一輪只定字樣。五位都要求改每一句；下面是主席合併後的**定稿**，每項投「同意」或「不同意」，不同意請給最小的替換（一句以內）。多數決定案，之後不再為字樣開會。`<path>` 相對於靶場根目錄（plain form）；`<code>` 是系統的錯誤碼（plain form）；`<"name">` 是使用者給的名稱（引號形式）。每句都印在 stderr、結束碼 1。

- **H1（原 WP1、WP2 併成一句）**：`<path> is a symbolic link, and this command does not write through it. Put the file or folder itself there, then run the command again.`　用於：上層資料夾是連結；`challenge.yaml` 或 app 檔本身是連結。（opus、sol、neon 要求合併；與 AF5、HK1 的說法一致。astra 要求先說「保留連結目標裡需要的東西」：主席沒有採用，因為這一句沒有叫人刪任何東西。）
- **H2（原 WP3）**：`<path> is a symbolic link, and this command does not write through it. Remove the link itself, not what it points to, then run the command again: the range's own tools make the file at this path.`　用於：工具自己產生的檔案（`runtime.wasm`、`template.wasm`、`template.wasm.opt`）的位置是連結。（opus：原句的 `that file` 讀起來像連結指到的檔案；三個路徑都只由 keygen 寫，「made by the range's own tools」成立。）
- **H3（原 WP4）**：`<path> is not a folder, and this command needs a folder there. Move what is there somewhere else, put a folder in its place, then run the command again.`（neon：`[skip]` 時說「writes below it」不準；opus、astra、sol：那裡可能是老師的東西，要先叫人搬走而不是直接換掉。）
- **H4（原 WP5）**：`<path> is not a regular file, and the range's own tools keep a file at this path. Move what is there somewhere else, then run the command again.`（不說「this command writes a file there」，`[skip]` 與沒有 `wasm-opt` 時也成立。）
- **H5（原 WP6）**：`<path> could not be checked: the system answered <code>. This command did not write there. Put that right, then run the command again.`
- **H6（新，`challenge:retype` 的名稱）**：`<"name"> is not the name of a challenge folder. Give the folder's name alone, as it stands in platform/challenge/, with nothing before or after it.`　用於：名稱含 `/`、`\`、NUL，是 `.` 或 `..`，或以一個英文字母加 `:` 開頭。（opus：`../../../out/chal` 確實存在、今天會被改寫，說「找不到」是假話；結尾帶 `/` 的 `staff-only/` 今天能用，之後也被擋，要讓老師看得懂。）
- **H7（結尾句）**：`create:challenge` 與 `challenge:retype` 在所有理由之後、自成一行印一次 `Nothing was changed.`；keygen 不印（它逐題停下，前面的題目已經做完）。keygen 因其他原因失敗而 `retype` 已改檔時（已知限制 3）不可印這一句。
- **H8（前綴）**：keygen 對題目的訊息前綴是 `[<slug>] `，slug 用 plain form；對範本路徑的訊息沒有前綴；`retype`、`create:challenge` 沒有前綴。（sol 建議範本的訊息加 `[keygen] `。）
- **H9（`retype` 要讀的來源檔是 FIFO 或資料夾）**：沿用 IR1（`<file> is not, and does not lead to, a regular file. Put a regular file there.`）；來源檔的位置「不是一般檔案、也不是工具產生的檔案」時一律回 IR1，不可落到 H4（opus 的反例 3：否則會叫老師搬走自己的題目檔）。

## 請交的回覆
台灣繁體中文，精簡。一張表 H1～H9 各一列：**票**（同意／不同意）、一句理由、不同意時的最小替換。只輸出回覆本身。
