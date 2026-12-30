# 委員 opus：第二十二次會議

「實測」是我在自建的拋棄式資料夾（macOS、Node 24.22.3、有 `wasm-tools`、沒有 `wasm-opt`）跑過的，做完已刪除。沒有標的是讀碼或引用量測檔。我沒有跑 `pnpm build`、`wasm-pack`、Linux、Windows 與 FIFO。

## 第 1 題：範圍與威脅模型

「題目資料夾」指 `platform/challenge/<slug>/`；完整的一題還包括說明頁 `platform/<L>/challenge/<slug>/`。

| 寫入 | 誰放得進連結 | 這個人是否已能執行任意程式 | 票 |
|---|---|---|---|
| `challenge:retype`：`challenge.yaml` | **只憑一個題目資料夾**。retype 不跑版面檢查（`challenge-retype.ts:265-274, 361`）。實測：複製進來的題目，`--difficulty` 結束碼 0，外面的檔案被改 | 否。只有宣告與 `src/` 時，沒有東西會在建置時由 Node 執行 | **這張票**，最優先 |
| `challenge:retype`：`src/app.py` | **只憑一個題目資料夾**（`:311, 328`）。實測：外面的檔案先被改寫，keygen 之後才以 AF5 拒絕 | 否 | **這張票**，最優先 |
| keygen：`challenge.yaml` 寫回 | 只憑一個題目資料夾，但名稱要是 `dist` 這類保留名稱；一般名稱停在 PL-E07。實測：`dist` 結束碼 0，外面的宣告被改 | 否 | **這張票** |
| keygen：`platform/public/challenge/<slug>/runtime.wasm` 與上面各層 | 題目資料夾放不進去。要能動 `platform/public/` 的 PR，或把別人的 `platform/public/challenge/x` 也複製進來 | PR 能，見下 | **這張票**：理由是 ADR-0011，不是威脅模型 |
| keygen：`template.wasm`、`.opt` | 同上，只有 PR，或老師自己的連結 | 能 | **這張票**，同一個函式，案例可以精簡 |
| `wasm-pack` 寫 `.vitepress/wasm` | 只有 PR，或老師自己的連結 | 能：`package.json:25-30` | **明寫為不保護** |
| VitePress 複製 `platform/public` 裡的連結 | 只有 PR，或老師自己的連結 | 能；說明頁的 `@include` 不用連結也做得到（量測第 5 節） | **明寫為不保護** |
| VitePress 清空 `.vitepress/dist`、`.temp` | 只有 PR，或老師自己的連結 | 能 | **明寫為不保護，另列候選**：會刪資料，老師自己設連結的意外值得防，但不是這個 epic 的邊界 |

**回應主席**：支持「不排進 epic 0012、不開第十張票」，而且理由可以更強。放得進說明頁的人就已經能執行任意程式：實測，迷你 VitePress 網站的 `.md` 裡放 `<script setup>`，在 `import.meta.env.SSR` 時用 `process.getBuiltinModule('node:fs')` 寫檔，建置成功，檔案寫到指定位置。真實題目的說明頁加上 `<script setup>`，`challenge:validate` 也全數通過（實測）。量測檔把這件事列為推論，現在可以改成實測。所以在 `pnpm build` 這條路上擋連結，擋不住有心的人。

有一點不同意：只「列候選」不夠。TB1 今天沒有提到 `wasm-pack` 與 VitePress，讀者會以為 T-0101 之後 `pnpm build` 不會寫到外面，所以 "not protected" 必須**在這張票**寫明。

keygen 的產物路徑照同一把尺也該降級。我仍投留在這張票，因為 ADR-0011 已由使用者接受，規範的是「我們自己的指令」，不問連結是誰放的；`create:challenge` 與 `retype` 也共用這些寫入點。`wasm-pack` 與 VitePress 不是我們的寫入程式，這就是界線。

## 表二

| 項 | 票 | 理由與證據 |
|---|---|---|
| Q1 | A 的前半：改窄 N52；**不**併新票 | 見上 |
| Q2 | C，並補進 TB1；`dist`、`.temp` 列候選 | 見上 |
| Q3 | A | 否則會先寫四個檔案（`create-challenge.ts:405-416`）才失敗；0011 L13 的那一例進覆寫表 |
| Q4 | A | keygen 在改完 app 與宣告之後才啟動（`challenge-retype.ts:361-367`） |
| Q5 | A | ADR-0011 只放行「不在」與「一般檔案」。N52 要逐一列出狀態 |
| Q6 | A | 和 D8、TQ22 一致 |
| Q7 結束碼 | 1 | 照 N52、N53；檔頭的 1 要補「拒絕寫入」 |
| Q7 名稱 | A，但**不可沿用「找不到」的字樣**，用下面的 WP7 | `../../../out/chal` 確實存在，實測今天會改寫它。說 `not found at <真的存在的路徑>` 是假話。另外 `staff-only/`（Tab 補出的斜線）今天 `--difficulty` 成功（實測），也會被擋，說「找不到」老師看不懂 |
| Q8 | 贊成 | 和 T-0099 相同；只證明函式 |
| ★⛔✎ 標記列 | 核准 F1–F3、K1–K7、C1、T1–T4、P1，附帶下面的補件 | T4 的 ⛔ 要加註「結尾帶 `/`」 |
| 「不由測試涵蓋」 | 核准 | `wasm-pack`、VitePress 那一項改指 TB1 |
| 限制 1 競態、硬連結 | 接受 | ADR-0011 |
| 限制 2 沒有寫入權限 | 接受 | 只看類型 |
| 限制 3 keygen 因其他原因拒絕 | 接受，但要寫明善後 | 實測：keygen 失敗後**再跑同一個 retype 會結束碼 0**、印 `✓ Mutated staff-only: `，keygen 不會再跑，模組仍是舊的。要寫「修好後跑 `pnpm challenge:keygen <slug>`」 |
| 限制 4 已寫出去的檔案 | 接受 | 無從得知 |
| 限制 5 `--blind` 的 `tmp/` | 列候選，不併新票 | 題目資料夾放不進去 |
| 限制 6 `app: other.py` | 列候選 | 和連結無關 |

## 表三：字樣

| 代號 | 票 | 理由 | 完整替換句 |
|---|---|---|---|
| WP1、WP2 | 要改：**併成一句** | 兩句只差 folder／file。AF5、HK1 已用 `the file or folder itself`；併了之後函式少一個分支，也沒有說錯 | `<path> is a symbolic link, and this command does not write through it. Put the file or folder itself there, then run the command again.` |
| WP3 | 要改 | `that file` 讀起來像**連結指到的檔案**，老師可能以為外面那個檔案可以重做而刪掉它 | `<path> is a symbolic link, and this command does not write through it. Remove the link itself, not what it points to, then run the command again: the range's own tools make the file at this path.` |
| WP4 | 要改 | 那裡可能是老師的檔案，`Put a folder there` 沒有說先保留它 | `<path> is not a folder, and this command writes below it. Move what is there somewhere else, put a folder in its place, then run the command again.` |
| WP5 | 要改 | 前半說它不是一般檔案，後半又叫它 `that file` | `<path> is not a regular file, and this command writes a file there. Move what is there somewhere else, then run the command again: the range's own tools make the file at this path.` |
| WP6 | 要改 | 沒有交代有沒有寫入；AF8、IR2 都有對應的一句 | `<path> could not be checked: the system answered <code>. This command did not write there. Put that right, then run the command again.` |
| WP7（新） | 新增，retype 的名稱 | 見 Q7；`<name>` 用 JSON 引號形式 | `<name> is not the name of a challenge folder. Give the name alone, as it stands in platform/challenge/, without a slash.` |
| IR1 | 通過 | retype 讀的兩個檔案都適用 | — |
| 結尾句 | 要加，只給 `create:challenge` 與 `retype` | 兩者在第一次寫入前就停，所以成立；和 A0、HK1 一致。所有理由之後印一次，自成一行；keygen 不印 | `Nothing was changed.` |

「由靶場自己的工具產生」在三個會印它的路徑都成立：`runtime.wasm`、`template.wasm`、`.opt` 都只由 keygen 寫。主席擔心老師自己放的 `template.wasm`：那個檔案本來就會在來源較新或 `--force` 時被覆寫，留不住。改成說「這個路徑上的檔案」之後，也不會指到老師的目標檔。

**作者的五點**
1. 要處理：用 `the link itself, not what it points to`。
2. 可以接受。新句說的是誰做這個路徑上的檔案，沒有承諾再跑一次就會有。
3. 可以接受，但**檢查順序要改**，見反例 1。
4. `this command` 指 keygen，可以接受，pnpm 會先印出 `challenge:keygen` 那一行。WP6 的 `This command did not write there` 只說自己，不替 `wasm-pack` 保證。
5. `retype`、`create:challenge` 加，keygen 不加。

## 反例

1. **先問範本在不在，才看連結（高；計畫自己寫的順序）**。實測：`.vitepress/wasm` 是指到外面空資料夾的連結時，keygen 說 ``Run `pnpm wasm:build` first.``。老師照做，`wasm-pack` 就把 12 個檔案寫到外面（後半依量測第 4 節）。守不住的列：K5 的 `.vitepress/wasm` 案例沒有說裡面有沒有範本。**補**：寫入路徑的檢查移到「範本在不在」之前；K5 加「連結指到空資料夾」與「斷掉」，都要得到連結那一句，不能出現 `wasm:build`。
2. **快照看不出「寫了相同的位元組」（高）**。retype 在標頭比對不到時，仍把原文寫回（`:318-328`）；`--difficulty` 給相同的值也一樣。先寫 app 再檢查的錯誤實作，遇到這種夾具會全綠。**補**：`outside/` 與拒絕案例的快照加 `mtimeNs` 與 `ino`；T1、T2 的夾具必須真的會改變內容，並先用沒有連結的對照組證明。
3. **來源檔是 FIFO 時落到 WP5（中）**。retype 先叫 `writeFault`、後叫 `openedFileFault`，而 `made` 只決定用哪一句，沒有定義「不是一般檔案、也不是產物」要回什麼。實作會印出「由工具產生、把它搬走」，等於叫老師搬走自己的題目。**補**：介面寫明 `made` 為否且最後一段不是一般檔案時回 IR1；F2 加這一例。
4. **逐層看用了 `stat`、帶結尾斜線的 `lstat`，或只看最後一段（高）**。實測：`lstat('public/')` 不算連結；上層是連結時，只看最後一段也不算連結；`mkdirSync({recursive:true})` 會穿過連結，在外面建出兩層資料夾。F1 守得住，但每個指令都要至少一例「中間那層是連結，而且最後一段不存在」。K1、C1 請明寫這個組合，並斷言外面沒有多出空資料夾。
5. **`create:challenge` 或 `retype` 只接了兩個小函式之一（中）**。T3、C1 都有範本案例，但 `.opt` 沒有。**補**：C1、T3 各加一例 `.opt` 是連結。
6. **`retype` 的上層是一般檔案（低）**。`platform/challenge/x` 是一般檔案時，計畫沒有說是 WP4 還是「找不到」。**補**：T1 釘住 WP4。

## 規格要改的地方

- **N52**：「`pnpm build`」改為「`pnpm build` 的 keygen 那一步」。補：`platform/public`、`platform/public/challenge`、`.vitepress/wasm`、`template.wasm.opt`；連結指到靶場裡、斷掉；資料夾、FIFO、上層不是資料夾、無法判斷。補「`[skip]` 時也看」。「什麼都沒寫」限定為：那一題的宣告與模組、它後面的題目，以及這個指令在靶場外的寫入。`create:challenge` 為四個檔案都沒寫、結束碼 1。
- **N53**：拿掉 `src/index.php`。只有 flask 與 fastapi 能互換，PHP 一律先以結束碼 2 停下（`:286-296`；fastapi → php 已實測），所以 retype 從不寫它。補 Q4、名稱的規則（WP7）與結束碼 1。
- **AC-26**：主詞已限於 keygen 與 `challenge:retype`，不必改。
- **TB1**：刪掉「Keygen and `challenge:retype` write through a link …: T-0101」，改列為已保護。"not protected" 加一句：
  `wasm-pack` and VitePress, which `pnpm build` and `pnpm dev` also run, follow links: at `.vitepress/wasm` files are written outside; at `.vitepress/dist` or `.vitepress/.temp` what the folder outside held is deleted; a link in `platform/public/` has its target copied into the published site (measured). Whoever can put a link there can also change `package.json` or a brief, and a brief's `<script setup>` runs in Node during the build (measured).
- **"Canonical strings"**：定稿後的字樣與印出順序。
- **"Overridden contracts"**：0011 L13 `platform/public` 是連結，`create:challenge` 由結束碼 2 改為 1、什麼都沒寫；`_redirects` 的兩例不變。
- **`challenge-retype.ts`、`create-challenge.ts` 的檔頭**：結束碼 1 的說明。
- **候選**：`dist`、`.temp` 是連結時的刪除；`--blind` 的 `tmp/`；`app: other.py`；retype 在 keygen 失敗後重跑會說成功。

**結論**：補上反例 1（檢查順序）、2（快照）、3（`made` 的定義）、5 與 6 的案例，並換上定稿字樣之後，這份 test plan 可以定案；不需要再開第十張票。
