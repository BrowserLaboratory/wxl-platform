# Epic 0012 委員會決議：第二十二次會議（T-0101 的量測、範圍、Q1–Q8、訊息字樣定稿）

日期：2026-12-30。材料：T-0101 的 draft PR #151（`8d21657`）：量測、test plan、反方檢查與問題檔。

**出席**：第一輪主席（Fable）、opus、astra、sol、neon 五位；第二輪主席、opus、astra、sol 四位（neon 沒有輸出，主席確認它的行程已結束才計票）。這一次主席把第一輪的票給委員看了，請他們直接支持或反駁。opus 在拋棄式資料夾實測（macOS、Node 24.22.3、有 `wasm-tools`、沒有 `wasm-opt`）；其餘讀碼。沒有委員跑 `pnpm build`、`wasm-pack`、Linux、Windows 或 FIFO；那些是作者的量測。

## 範圍（先決定這一題）

| 寫入 | 只憑一個題目資料夾能不能觸發 | 決議 | 票 |
|---|---|---|---|
| `challenge:retype` 改 `challenge.yaml`、`src/app.py` | 能（opus 實測：複製進來的題目，`--difficulty` 結束碼 0，外面的檔案被改） | 這張票，最優先 | 5：0 |
| keygen 寫回保留名稱（`dist`）題目的宣告 | 能（opus 實測） | 這張票 | 5：0 |
| keygen 的 `platform/public/challenge/<slug>/runtime.wasm` 與上面各層；`template.wasm`、`template.wasm.opt` | 不能：要能動 `platform/public/` 或 `.vitepress/` 的 PR，或老師自己的連結 | **留在這張票** | 4：1（sol：照同一把尺應降為候選） |
| `wasm-pack` 寫 `.vitepress/wasm` | 不能 | **不排進 epic 0012、不開新票**；寫進 TB1 的 "not protected" | 5：0 |
| VitePress 複製 `platform/public/` 裡的連結（公開） | 不能 | 同上 | 5：0 |
| VitePress 清空 `.vitepress/dist`、`.temp`（刪掉外面的內容） | 不能 | 同上，另列候選 | 5：0 |

- 不開第十張票的理由（opus 實測，比主席第一輪的理由強）：迷你 VitePress 網站的 `.md` 裡放 `<script setup>`，在 `import.meta.env.SSR` 時用 `process.getBuiltinModule('node:fs')` 寫檔，建置成功，檔案寫到指定位置；真實題目的說明頁加上 `<script setup>`，`challenge:validate` 全數通過。所以能放說明頁的人就能在 `pnpm build` 時執行任意程式，在這條路上擋連結擋不住。量測檔把這件事列為推論，改成實測。
- keygen 的公開產物與範本留在這張票的理由不是威脅模型，是 ADR-0011：它規範的是我們自己的指令，不問連結是誰放的（含老師自己設的）；`wasm-pack` 與 VitePress 不是我們的寫入程式，這就是界線。sol 的少數意見：保留這些點，就不能同時用「PR 能改 script」排除 `wasm-pack` 與 VitePress。
- **TB1 必須在這張票寫明**（opus；astra、sol 同）：否則讀者會以為 T-0101 之後 `pnpm build` 不會寫到外面。句子（opus 擬，作者可調整措辭、不得放寬）：`wasm-pack` and VitePress, which `pnpm build` and `pnpm dev` also run, follow links: at `.vitepress/wasm` files are written outside; at `.vitepress/dist` or `.vitepress/.temp` what the folder outside held is deleted; a link in `platform/public/` has its target copied into the published site (measured). Whoever can put a link there can also change `package.json` or a brief, and a brief's `<script setup>` runs in Node during the build (measured).
- 第二十一次決議條件 8 的範圍因此改窄：N52 的「`pnpm build`」改成「`pnpm build` 的 keygen 那一步」；第 8 階段不能用 keygen 的拒絕證明整條 build 沒有寫入。

## Q1～Q8 與其他

| 項 | 決議 | 票 |
|---|---|---|
| Q1 | 改窄 N52；不併入新票 | 5：0 |
| Q2 | 不開票；TB1 寫明；`dist`、`.temp` 列候選 | 5：0 |
| Q3 `create:challenge` 什麼時候拒絕 | A：寫任何檔案之前，結束碼 1；0011 L13「`platform/public` 是連結」那一例進覆寫表（由 2 改為 1、什麼都沒寫），`_redirects` 的兩例不變 | 4：1（sol：公開產物降為候選的話維持現狀） |
| Q4 `retype --backend` 看 keygen 的路徑 | A：要，含 `.opt` | 4：1（sol） |
| Q5 FIFO、資料夾等狀態 | A：都拒絕；N52 逐一列出狀態 | 5：0 |
| Q6 什麼時候看 | A：每次都看，含 `[skip]` 與沒有 `wasm-opt` 時；逐題停下，不承諾整次零寫入 | 5：0 |
| Q7 `retype` 的結束碼與名稱 | 結束碼 1；名稱含 `/`、`\`、NUL，是 `.` 或 `..`，或以一個英文字母加 `:` 開頭就拒絕，用新的一句（H6），不沿用「找不到」。直接呼叫 `retypeChallenge` 也適用 | 5：0 |
| Q8 Windows job | 加只測函式的檔案（junction）；文件不可寫成指令已在 Windows 驗證 | 5：0 |
| ★、⛔、✎ 標記列 | 核准，附下面的補件；⛔ 清單補 `.vitepress/wasm/template.wasm.opt`（沒有 `wasm-opt` 時今天成功、之後拒絕）與結尾帶 `/` 的名稱 | 5：0 |
| 已知限制 1（競態、硬連結）、2（沒有寫入權限）、4（不復原已寫出去的檔案） | 接受 | 5：0 |
| 已知限制 3（keygen 因其他原因拒絕時 `retype` 已改檔） | 接受，寫明善後，列候選：opus 實測 keygen 失敗後再跑同一個 `retype` 會結束碼 0、印成功，keygen 不會再跑、模組仍是舊的；文件寫「修好後跑 `pnpm challenge:keygen <slug>`」 | 5：0 |
| 已知限制 5（`challenge:verify --blind` 的 `tmp/`）、6（`retype --backend` 忽略自訂的 `app`） | 不進這張票，列候選 | 5：0 |

## 訊息字樣定稿（作者照抄，不再自行改寫）

`<path>` 相對於靶場根目錄（plain form）；`<code>` 是系統的錯誤碼（plain form）；`<"name">` 是使用者給的名稱（引號形式）。都印在 stderr、結束碼 1。

- **WP1**（原 WP1、WP2 併成一句；上層資料夾是連結，或 `challenge.yaml`、app 檔本身是連結）：`<path> is a symbolic link, and this command does not write through it. Put the file or folder itself there, then run the command again.`
- **WP2**（工具自己產生的檔案 `runtime.wasm`、`template.wasm`、`template.wasm.opt` 的位置是連結）：`<path> is a symbolic link, and this command does not write through it. Remove the link itself, not what it points to, then run the command again: the range's own tools make the file at this path.`
- **WP3**（上層不是資料夾）：`<path> is not a folder, and this command needs a folder there. Move what is there somewhere else, put a folder in its place, then run the command again.`
- **WP4**（產物的位置不是一般檔案）：`<path> is not a regular file, and the range's own tools keep a file at this path. Move what is there somewhere else, then run the command again.`
- **WP5**（系統答不出來）：`<path> could not be checked: the system answered <code>. This command did not write there. Put that right, then run the command again.`
- **WP6**（`challenge:retype` 的名稱）：`<"name"> is not the name of a challenge folder. Give the folder's name alone, as it stands in platform/challenge/, with nothing before or after it.`
- **來源檔不是一般檔案**：`retype` 要讀的 `challenge.yaml`、app 檔是 FIFO 或資料夾時沿用 IR1；「不是一般檔案、也不是工具產生的檔案」的位置一律回 IR1，不可落到 WP4（否則會叫老師搬走自己的題目檔）。順序：先看連結（WP1），再看 IR1。
- **結尾句**：所有理由之後、自成一行印一次。`create:challenge` 印 `Nothing was written.`（和同一個指令已定稿的 GI1、GI2 一致）；`challenge:retype` 印 `Nothing was changed.`；keygen 不印（逐題停下，前面的題目已做完）。keygen 因其他原因失敗而 `retype` 已改檔時（已知限制 3）不可印。
- **前綴**：keygen 對題目的訊息是 `[<slug>] `，slug 用 plain form；對範本路徑的訊息沒有前綴（旁邊的 `Template WASM not found` 也沒有）；`challenge:retype` 沒有前綴；`create:challenge` 的每一句理由前保留既有的 `Error: `，結尾句不加。
- 票數：WP1、WP2、WP3、WP6、來源檔沿用 IR1：第二輪 4：0。WP4：3：1（sol：沒有 `wasm-opt` 時「keep a file」仍暗示那裡一定有檔案）。WP5：3：1（sol：`Put that right` 指涉不清；多數維持，和已定稿的 AF8、IR2 同一個寫法）。結尾句與前綴：主席的原稿對 `create:challenge` 寫錯兩處，opus 指出後主席採納（見說明）。

## test plan 定案前要補（條件）

1. **檢查順序**（opus 實測，高；計畫自己寫的順序就是錯的）：`.vitepress/wasm` 是指到外面空資料夾的連結時，keygen 說 ``Run `pnpm wasm:build` first.``，老師照做，`wasm-pack` 就把 12 個檔案寫到外面。寫入路徑的檢查移到「範本在不在」之前；K5 加「連結指到空資料夾」與「斷掉的連結」，都要得到 WP1／WP2，不能出現 `wasm:build`。
2. **快照要看得出「寫了相同的位元組」**（opus，高）：`retype` 在標頭比對不到時仍把原文寫回，`--difficulty` 給相同的值也一樣；先寫再檢查的錯誤實作在這種夾具上會全綠。拒絕案例與外面的目標的快照加修改時間（奈秒）與 inode；T1、T2 的夾具必須真的會改變內容，先用沒有連結的對照組證明。
3. **逐層看**（opus 實測，高）：`lstat('public/')` 帶結尾斜線時不算連結；只看最後一段時上層的連結看不到；`mkdirSync({recursive:true})` 會穿過連結在外面建出資料夾。每個指令至少一例「中間那層是連結，而且最後一段不存在」，並斷言外面沒有多出空資料夾。neon：路徑以片段陣列傳給檢查函式，不要傳拼好的字串。
4. **兩個檢查函式都要接上**（opus，中）：C1、T3 各加一例 `.opt` 是連結。
5. **keygen 蒐集題目時的斷掉連結**（sol，中）：`dist/challenge.yaml` 是斷掉的連結時被 `existsSync` 悄悄略過、沒有指名連結；K6 補這一例，含多題時的結束碼與訊息。neon：keygen 的 `main()` 為舊欄位先讀全部宣告的迴圈，檢查順序要一致。
6. **`retype` 的名稱**（astra、sol）：T4 加磁碟代號、NUL、反斜線、結尾帶 `/`；`platform/challenge/x` 是一般檔案時釘住是 WP3（opus）。Windows 上也要有可跨平台執行的純函式案例。
7. **不可讀的一般檔案**（astra、sol）：只做 `lstat` 不足以宣稱完整符合 ADR-0011；test plan 補一例並寫明結果，或明列為已知限制 2 的一部分。
8. **測試不讀機器的設定與檔案系統特性**；mutation 之前先確認沒改時全綠並留逐項清單；keygen 的指令測試需要 `.vitepress/wasm/` 的範本。
9. **規格要改的地方**（逐條自審，列進「沒有經過對抗式審查的規範內容」）：N52（改窄成 keygen 那一步；補 `platform/public`、`platform/public/challenge`、`.vitepress/wasm`、`template.wasm.opt`；連結指到靶場裡、斷掉；資料夾、FIFO、上層不是資料夾、無法判斷；`[skip]` 時也看；「什麼都沒寫」限定為那一題的宣告與模組、它後面的題目、這個指令在靶場外的寫入；`create:challenge` 四個檔案都沒寫）；N53（拿掉 `src/index.php`：只有 flask 與 fastapi 能互換，PHP 先以結束碼 2 停下，opus 實測；補 Q4、名稱規則、結束碼 1）；TB1（keygen 與 `retype` 改列為已保護；"not protected" 加上面那一段）；"Canonical strings"（定稿與印出順序）；"Overridden contracts"（0011 L13 的一例）；`challenge-retype.ts`、`create-challenge.ts` 檔頭的結束碼說明；refusal 的定義補 keygen 逐題停下的例外（astra）。票檔與第 8 階段同步改窄。
10. **候選清單**：`.vitepress/dist`、`.temp` 是連結時的刪除；`--blind` 的 `tmp/`；`retype --backend` 忽略自訂的 `app`；`retype` 在 keygen 失敗後重跑會說成功；說明頁的 `<script setup>` 在建置時執行（只記錄事實，不是這個 epic 要解的）。

## 主席的說明

- **主席第二輪的定稿有兩處寫錯，由 opus 抓到**：結尾句主席寫兩個指令都印 `Nothing was changed.`，但 `create:challenge` 同樣在寫入前拒絕的 GI1、GI2 早已定稿為 `Nothing was written.`；前綴主席寫 `create:challenge`「沒有前綴」，和既有的 `Error: ` 慣例不符，作者的問題檔與第一輪三位委員都是照既有前綴。astra、sol 第二輪對主席的原稿投了同意；主席採納 opus 的更正，因為它只是讓字樣和已定稿的句子、既有的輸出一致，沒有改變意思。
- 這一次把主席的票先給委員看，是因為範圍的問題需要有人直接反駁；結果五位都支持不開新票，但 sol 用同一把尺反過來質疑這張票自己的範圍，opus 則指出只「列候選」不夠、TB1 必須寫明。兩點都採納或記錄了。
- epic 0012 的票數維持九張。新發現的四件事進候選清單，結案時一併交給使用者決定要不要成為下一個 epic 的輸入。
- 定案程序：作者照本決議改 test plan 與規格（字樣照抄），回報 head 與改了哪些列；主席逐字比對字樣後回覆定案，不再開會，除非出現新的設計選擇。

## 主席的核對紀錄（2026-12-30，test plan 第 2 版與規格修訂，`9eb7fab`）

主席用腳本比對：WP1～WP6 與定稿逐字相同，兩句結尾句與 `Error: ` 前綴都在規格裡。test plan 定案，T-0101 進階段 2。作者列的七種讀法，主席確認都在決議的意思之內：

1. **TB1 的句子改了一處事實，照實測為準**：決議引用 opus 在迷你 VitePress 網站量到的「說明頁的 `<script setup>` 在建置時由 Node 執行」。作者在這個 repository 實測：題目的說明頁放 `<script setup>` 會讓建置失敗、沒有執行；同一頁用 `{{ }}` 運算式會執行，`challenge:validate` 全數通過；一般頁面兩種都可以。結論（能放說明頁的人就能在建置時執行程式、不開新票）不變，句子照這個 repository 量到的寫。這是委員的實測在另一個環境不完全成立的一例，記入回顧。
2. keygen 蒐集題目時問不出來的資料夾也算一題，輪到它時是 WP5（ADR-0011：無法判斷就拒絕，不悄悄略過）。
3. WP6 也用在空字串；不合命名規則但確實是單獨一個資料夾名稱的照今天處理。
4. `retype` 的結尾句在 WP1～WP6 與 IR1 之後印；`not found`、結束碼 2 與 3 不印。
5. 不可讀的一般檔案：U1 固定今天的行為、不新增檢查（決議條件 7 的兩個選項之一）；`runtime.wasm` 不可讀時 keygen 先改宣告才失敗，寫明為已知限制 2 的一部分。
6. keygen 的 `[<slug>] ` 用 plain form 時，同一個函式印的 AF、IR 一起變；其他出口仍由 T-0097 處理。
7. **`wxl-mutate` 的兩份 skill 在這張票一起改**：它們把結束碼 1 說成只有使用者輸入錯誤，Q7 決議之後不完整。這是 Q7 的後果、只改說明文字，不是新的設計選擇；兩棵樹同時改並跑 `verify-project.py`，原句與新句在回報裡列出。
