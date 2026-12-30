## 1. 範圍與威脅模型

| 寫入／讀取類別 | 誰放得進連結（含「只複製題目資料夾」能否做到） | 是否已能執行任意程式（證據） | 票 |
|---|---|---|---|
| `wasm-pack` 寫入 `.vitepress/wasm`、`virtual-fs`、`asgi-bridge` | 需改整個 repository 的 PR／整包封存檔／老師本機（如 worktree 連結）；**單純複製題目資料夾放不進** | **是（PR 情境）**：同一個 PR 本就可改 `package.json:24,27,29`（`wasm:build`/`dev`/`build`）、`.vitepress/config.mts:1-155`、`scripts/` 或 `chall-wasm/`。但 `.gitignore:13` 的 `.vitepress/wasm/` 不比對同名連結，普通 `git add` 即可夾帶，且本機 worktree 誤建連結也會觸發 | **列候選（不排進這個 epic）**；Q1 選改窄 N52 |
| VitePress 清空並覆寫 `.vitepress/dist`、`.vitepress/.temp`（及 `.vitepress/cache`） | 同上（PR／整包封存檔／本機設定）；**單純複製題目資料夾放不進** | **是（PR 情境）**：同上（`package.json:27,29`、`.vitepress/config.mts:1-155`、`scripts/`），且說明頁的 `<script setup>` 會在建置時由 Node 執行（`measure-T-0101.md:103`）。`.gitignore:10-12` 不比對同名連結，合併時會直接替換本機 `dist/` | **列候選（不排進這個 epic）**；Q2 不開新票 |
| VitePress 複製 `platform/public/` 內的任意連結進輸出（公開） | 同上（PR／整包封存檔／老師刻意放的靜態資產連結）；**單純複製題目資料夾放不進** | **是**：不只 PR 能改建置腳本，連僅能編輯說明頁 `platform/<L>/challenge/<slug>/index.md` 的人，不用連結也能靠 `<!--@include:-->`／`<<<` 夾帶靶場外檔案（實測見 `measure-T-0101.md:103`）或 `<script setup>` 執行 Node | **明寫為不保護（TB1 的 "not protected"）** |
| keygen 寫回 `platform/challenge/dist/challenge.yaml`（版面檢查略過的名稱） | **只憑複製一個題目資料夾（`platform/challenge/dist/`）即可放入**（`.vitepress/source-layout.ts:17,50,80` 略過 `dist`） | **否（僅複製題目資料夾並跑 `challenge:keygen` 時）**：`pnpm build` 中 keygen 排在 `redirects:generate` 之前（`package.json:29`），單靠題目資料夾即可觸發外部覆寫 | **在這張票做** |
| `challenge:retype` 寫入 `challenge.yaml` 與 `src/app.py`（`src/index.php`） | **只憑複製一個題目資料夾（`platform/challenge/<slug>/`）即可放入** | **否（僅複製題目資料夾並跑 `challenge:retype` 時）**：`scripts/challenge-retype.ts:264,274,301,311,328,361` 不經版面檢查與 `sourceRef`，直接讀寫 | **在這張票做** |
| keygen 寫入 `platform/public/challenge/<slug>/runtime.wasm` 及其上層（`platform/public`、`platform/public/challenge`、`<slug>`） | PR／整包封存檔／本機刻意設定；**僅複製題目資料夾放不進** | **是（PR 情境）**：同上（`package.json:27,29`、`.vitepress/config.mts`、`scripts/`）；本機誤設情境為否 | **在這張票做**（不降為候選：屬自家指令寫入點 `scripts/challenge-keygen.ts:747,772,784-785`，直接受 ADR-0011 規範，且共用同一函式成本極低） |
| keygen 寫入 `.vitepress/wasm/template.wasm` 與 `.vitepress/wasm/template.wasm.opt` | PR（`.wasm` 需 `git add -f`，`.gitignore:68`；`.vitepress/wasm` 普通 `git add` 即可，`.gitignore:13`）／整包封存檔／本機 worktree 連結；**僅複製題目資料夾放不進** | **是（PR 情境）**：同上；本機誤設情境為否 | **在這張票做**（不降為候選：理由同上，`scripts/challenge-keygen.ts:375,380,393-395`，同時擋下 FIFO 永等與 worktree 連結誤覆寫） |

**回應主席立場**：支持主席對 Q1、Q2 的結論——不為外部建置工具鏈（`wasm-pack`、VitePress）在 epic 0012 再開第十張票，N52 改窄，`.vitepress/wasm` 與 `.vitepress/dist`/`.temp` 列候選、`platform/public/` 公開連結則直接列進 TB1 的 "not protected"（因 Markdown 的 `<!--@include:-->`/`<<<`/`<script setup>` 本來就讓這個邊界不成立）。但補充一點修正主席的推論：若單以「PR 能改 `package.json`」做切線，會連 `runtime.wasm`、`template.wasm` 甚至既有的 `fork:init`、hook `_redirects` 一併切掉；較準確的雙層界線是「(1) 複製題目資料夾的威脅由 `dist/challenge.yaml` 與 `retype` 守住，(2) ADR-0011 要求**自家腳本的每一個寫入點**都不經連結寫入，而第三方建置工具鏈對整棵 repo 的信任另案處理」。

---

## 2. Q3～Q8、標記列與六件已知限制

| 項 | 票 | 理由 | 證據 |
|---|---|---|---|
| **Q3** `create:challenge` 拒絕時機 | **A**（寫檔前先檢，結束碼 1） | 符合 ADR-0011 與 N52「什麼都沒寫」，避免留下做到一半的題目；0011 L13 一例進 Overridden contracts，`_redirects` 本身的兩例維持 2 | `scripts/create-challenge.ts:397-463`、`tests/unit/scripts/create-challenge-run.test.ts:435-452` |
| **Q4** `retype --backend` 兼看 keygen 路徑 | **A**（後端要換時一起看） | 否則 `runtime.wasm`/範本是連結時會先改壞 `src/app.py` 與 `challenge.yaml` 才失敗，違反 N53 | `scripts/challenge-retype.ts:299-375` |
| **Q5** FIFO、資料夾等非連結狀態 | **A**（依 ADR-0011 全拒，擴寫 N52） | 實測 FIFO 會永等、資料夾與上層一般檔案會先改寫宣告再拋出堆疊 | `measure-T-0101.md:14-31,42-50`、`docs/adr/0011-cannot-tell-means-refuse.md:9-12` |
| **Q6** 檢查時機 | **A**（每次都看，含 `[skip]` 與無 `wasm-opt`） | 與 D8、TQ22 一致，避免結果隨 mtime 與本機工具變動，也不讓 `[skip]` 留下連結 | `scripts/challenge-keygen.ts:658-664,839`、`decision-20.md` TQ22 |
| **Q7** `retype` 結束碼與帶 `../` 名稱 | **結束碼用 1；名稱選 A**（含 `/`、`\`、`\0` 或為 `.`/`..` 皆拒） | 1 符合「拒絕」與 N52/N53 慣例（更新檔案註解與 help）；不擋分隔符則 `resolve` 直接跳出 `platform/challenge/`，逐層檢查無定義 | `scripts/challenge-retype.ts:14-18,263-264`、`measure-T-0101.md:53` |
| **Q8** Windows CI job | **通過**（加 `write-path.test.ts`） | 與 TQ24 一致，驗證 `lstat` 辨識 Windows junction 與 `/` 輸出；指令層不跑須寫明 | `.github/workflows/quality-gates.yml:350-359`、`decision-20.md` TQ24 |
| **標記列**（★、⛔、✎） | **條件核准** | 對應 Q3～Q8 合理；但 ⛔ 清單第 2 項須補 `.vitepress/wasm/template.wasm.opt`（無 `wasm-opt` 時今天成功、之後拒絕），且 C1 的 ✎ 須記進 Overridden contracts | `docs/reviews/test-plan-T-0101.md:62-68`、`measure-T-0101.md:27` |
| **不由測試涵蓋** | **核准** | 與 Q1/Q2/Q8 及 ADR-0011 一致；階段 5 結束時須比照第二十次會議條件 7 附上 Linux CI 實跑與略過數 | `docs/reviews/test-plan-T-0101.md:70-74` |
| **已知限制 1** 競態、硬連結 | **接受** | ADR-0011 與 TB1 已明確排除 | `docs/adr/0011-cannot-tell-means-refuse.md:40` |
| **已知限制 2** 無寫入權限（keygen 先改宣告） | **接受** | ADR-0011 判型別與可讀性，且宣告先於模組受 0010 D80(b) mtime 順序約束 | `scripts/challenge-keygen.ts:776-785` |
| **已知限制 3** keygen 因其他原因拒時 `retype` 已改檔 | **接受**（列候選） | 屬既有行為，N53 只保證寫入路徑異常時不改檔 | `scripts/challenge-retype.ts:328,361,367` |
| **已知限制 4** 不尋找或復原過去已寫到外面的檔案 | **接受** | 工具無從得知歷史寫入目標 | `T-0101-questions.md:93` |
| **已知限制 5** `challenge:verify --blind` 的 `tmp/wxl-verify/<slug>` | **接受不進本票，列候選** | 讀碼確認有 `mkdirSync` 與 `rmSync`（且 `slug` 未擋 `../`），但僅維護者手動跑，不在本票範圍 | `scripts/challenge-verify-blind.ts:155,242,300,328` |
| **已知限制 6** `retype --backend` 忽略自訂 `app: other.py` | **接受不進本票，列候選** | 與連結無關 | `scripts/challenge-retype.ts:165-167,301-331` |

---

## 3. 訊息字樣定稿

**能否併句**：**可以從 6 句併成 5 句**——WP1（上層資料夾是連結）與 WP2（來源檔是連結）可依 AF5、GI4、FA0、HK1 先例合併為同一句（`Put the file or folder itself there`），完全不說錯且維持全專案口徑一致。WP3（產物／暫存路徑是連結）、WP4（上層非資料夾）、WP5（產物／暫存路徑非一般檔案）、WP6（`lstat` 失敗）則因狀態與處置不同，須各自獨立。

| 代號 | 票 | 理由 | 完整替換句 |
|---|---|---|---|
| **WP1 + WP2**（建議合併） | **要改（合併）** | 合併後與 AF5/GI4/HK1 一致；把 `does not write` 改為 `will not write`，語氣對 `[skip]` 與前置檢查更準確 | `<path> is a symbolic link, and this command will not write through it. Put the file or folder itself there, then run the command again.` |
| **WP3** | **要改** | (1) `Remove the link` 對刻意設連結的老師過於武斷，改 `Move or remove the link`；(2) `that file is made by the range's own tools` 對暫存檔 `.opt`（做完就不在、無 `wasm-opt` 時甚至不建）不準確，應改指「路徑用途」 | `<path> is a symbolic link, and this command will not write through it. Move or remove the link, then run the command again; this path is used by the range's own tools.` |
| **WP4** | **要改** | `this command writes a file below it` 在 `create:challenge`（實際由 keygen 寫）與 `[skip]` 時略不準確；改說需要資料夾 | `<path> is not a folder, and this command needs a folder there. Put a folder there, then run the command again.` |
| **WP5** | **要改** | 同 WP3：對 `.opt`（尤其無 `wasm-opt` 時）說 `writes a file there` 與 `that file is made by the range's own tools` 失真，且緊接 `Move it away` 後說 `that file` 有代名詞歧義（容易誤指老師放在那裡的資料夾） | `<path> is not a regular file, and this command will not write there. Move it away, then run the command again; this path is used by the range's own tools.` |
| **WP6** | **要改** | 缺少「沒有寫入」的交代（對照 AF8、IR2 的 `It was not read.`）；補上限定於本指令與該路徑的 `This command wrote nothing there.` 在所有可達情境（含 `pnpm build`）皆為真 | `<path> could not be checked: the system answered <code>. This command wrote nothing there. Put that right, then run the command again.` |
| **IR1**（`retype` 沿用） | **通過** | 第二十次會議已定稿；`retype` 先以 WP1/2 擋下連結後才到 IR1，對 FIFO／資料夾皆為真（表內 `<file>` 補註含 `src/index.php` 或「宣告／app 的相對路徑」） | — |
| **前綴與去處** | **通過（補多行規則）** | stderr、結束碼 1 與各指令既有前綴一致；惟須明寫「同一次回報多條錯誤時，每一行各自帶該指令的前綴（如 `create:challenge` 每行 `Error: `、keygen 題目每行 `[<slug>] `）」 | — |

**作者自己不確定的五點逐點回答**：
1. **WP3 的 `Remove the link`**：同意不承諾「連結指到的檔案不受影響」（移除方式不只一種），但改為 `Move or remove the link`，避免讓老師誤刪想留著的連結設定。
2. **WP3、WP5 的「made by the range's own tools」**：對 `.opt` 與 `[skip]` 確實不準確，已改為 `this path is used by the range's own tools`，只陳述路徑用途、不對檔案是否存在或由誰建立做多餘宣稱。
3. **WP1 用在 `.vitepress/wasm`**：可接受；`Put the file or folder itself there` 要老師放回真正的資料夾，即使放了空資料夾，既有 `Run pnpm wasm:build first.` 也會接手引導。
4. **`pnpm build` 的 `this command` 與 WP6 的「沒有寫入」**：`wasm-pack` 絕不寫入 `template.wasm`、`.opt`、`platform/public/`、`platform/challenge/`，若 `.vitepress/wasm` 自身 `lstat` 失敗則 `wasm-pack` 早已先停下；因此 WP6 加上 `This command wrote nothing there.` 在所有可達路徑上都為真。
5. **不說 `Nothing was changed`**：同意不加進共用字樣（keygen 多題執行時會說謊），`create:challenge` 與 `challenge:retype` 也不必另開變體；有 `will not write` 與 WP6 的 `This command wrote nothing there.` 已足夠清楚。

---

## 4. 反例

| # | 寫錯方式 | 守不住的列 | 要補的案例 | 嚴重度 |
|---|---|---|---|---|
| 1 | **keygen 檢查順序反轉與 `main()` 舊欄位迴圈未避開連結**：實作照 test plan 第 18 行先跑 `openedFileFault`（`statSync`，會跟連結）再跑 `writeFault`，且沒改 `scripts/challenge-keygen.ts:850-859` 的預先讀取迴圈。當 `dist/challenge.yaml` 是指向外部含舊欄位 YAML 的連結時，`main()` 會先讀外部檔並印出 `[warn]`；當它是指向外部 FIFO／資料夾／無權限處的連結時，會印出 IR1／IR2 而非 WP2（且與 T4 矛盾） | K6 | 介面改為對 `challenge.yaml` 先 `writeFault` 再 `openedFileFault`，並讓 `main()` 舊欄位迴圈跳過 `writeFault` 失敗的題目；K6 補「`dist/challenge.yaml` 指向外部 FIFO → 時限內印 WP1/2（非 IR1）」與「指向外部含舊欄位 YAML → 只印 WP1/2、不印 `[warn]`」 | **高** |
| 2 | **`challenge:retype` 的名稱過濾只擋 `..` 沒擋 `/`、`\`、`\0`**：實作寫成 `slug === '.' \|\| slug === '..' \|\| slug.includes('..')`；遇到絕對路徑 `/tmp/outside` 時，`resolve(root, 'platform', 'challenge', '/tmp/outside')`（`scripts/challenge-retype.ts:263`）會直接丟棄 `root` 並改寫外部的 `challenge.yaml` | T4（四例全含 `.` 或 `..`） | T4 補絕對路徑（`join(lab.base, 'outside')`）、`a/b`、`a\b`、`..\outside` 與含 `\0` 的名稱，斷言回「找不到」且外部檔案不變 | **高** |
| 3 | **`writeFault` 對來源檔（`made = false`）非常規末層回 WP5，或 `retype` 把 `existsSync`/`openedFileFault` 排在 `writeFault` 前**：計畫寫「`made` 只決定用哪一句」，若 `writeFault(..., false)` 在末層為 FIFO/資料夾時回 WP5 會打壞 T4；若因此改把 `openedFileFault`/`existsSync` 提前，則 `src/app.py` 指向 FIFO 會誤印 IR1、`src` 是一般檔案會回 exit 3（`expected app file not found`）而非 WP4（exit 1） | F2、T2 | F2 明測 `writeFault(root, ..., false)` 在末層為 FIFO／資料夾時回 `undefined`（交由 `openedFileFault` 回 IR1），呼叫端一律先 `writeFault` 後 `openedFileFault`；T2 補「`src` 是一般檔案 → WP4（exit 1）」與「`src/app.py` 指向 FIFO → WP1/2（時限內，非 IR1）」 | **高** |
| 4 | **`create:challenge` 與 `challenge:retype --backend` 漏檢 `.vitepress/wasm/template.wasm.opt`**：若兩處各自檢查 `template.wasm` 與 `runtime.wasm` 而未透過共用函式檢查 `.opt`，當 `.opt` 是連結或 FIFO 時，會先寫完四個鷹架檔或改寫 `app.py` 與 `challenge.yaml` 才在 keygen 失敗 | C1、T3 | C1 與 T3 各補「`.vitepress/wasm/template.wasm.opt` 是連結（與 FIFO）」：結束碼 1、靶場內外皆未變、沒啟動 keygen | **高** |
| 5 | **`[skip]` 或範本未過期時漏檢上層連結與 `.opt`**：實作若只在 `[skip]` 前單查 `runtime.wasm` 末層（把上層檢查留到寫入前），或把 `.opt` 檢查放在 `if (force \|\| isOutputStale(...))` 裡面，則產物較新且不加 `--force` 時，上層連結或 `.opt` 連結會直接 `[skip]` 放行 | K4、K5 | K4 補「`platform/public/challenge/x` 是連結且底下的 `runtime.wasm` 較新、宣告已有 `wasmModule` → WP1/2」；K5 補「不加 `--force`、範本較新、`.opt` 是連結（有與無 `wasm-opt` 各一）→ WP3」 | **中～高** |
| 6 | **`writeFault` 以字串 `split('/')` 在 Windows 吃進 `path.join`（反斜線）退化為只查末層，且 F2 誤把 `ENOTDIR` 當「不在」、K3 快照範圍不足**：(a) 呼叫端若傳 `join(...)` 在 Windows 帶 `\`，只拆 `/` 會跳過全部上層檢查；(b) F2 寫「`ENOTDIR` 不當成 WP6」容易誘導實作把 `ENOTDIR` 吞成「不在（可寫）」，但由上往下遇非資料夾早該停在 WP4；(c) K3 若只快照 `platform/challenge/{x,z}` 而漏 `platform/public/challenge/{x,z}`，抓不到 `x` 失敗前已先建出的公開資料夾 | F2、K3、P1 | `writeFault` 改收路徑片段陣列 `readonly string[]`（從型別杜絕分隔符混用）；F2 移除誤導性的 `ENOTDIR` 條目（或明寫逐層檢查不可將 `ENOTDIR` 視為可寫）；K3 明寫靶場快照涵蓋 `x` 與 `z` 的宣告資料夾與 `platform/public/challenge/{x,z}` | **中** |

---

## 5. 規格要改的地方

- **`.proj.specs/0012-links-names-and-consent/traceability.md`**：
  - **Canonical strings**：新增小節 `### Paths that a tool writes (N52, N53)`，收錄定稿後的 WP 字樣（5 句）、前綴與多行規則、由上往下遇到第一個就停與同次去重，以及 `challenge:retype` 沿用 IR1。
  - **Overridden contracts**：新增兩列——(1) 0011 L13（`create-challenge-run.test.ts`）中 `platform/public` 是連結由「結束碼 2、W1、題目已建」改為「結束碼 1、WP1/2、什麼都沒寫」（`_redirects` 本身為連結／資料夾維持結束碼 2）；(2) `challenge-retype.ts` 的結束碼 1 涵蓋寫入路徑拒絕、斷掉連結改指連結（原「找不到」結束碼 1/3），以及含 `/`/`\`/`\0` 或 `.`/`..` 的名稱一律拒絕。
  - **Trust boundaries（TB1）**：
    - `What this epic changes` 補：`challenge:keygen`, `create:challenge` and `challenge:retype` refuse before writing when a path they write or a folder above it in the range is a link or irregular (N52, N53).
    - `What it does not protect` 刪掉舊句（`Keygen and challenge:retype write through a link ...: T-0101.`），補寫：`wasm-pack` in `pnpm wasm:build`/`build`/`dev` writing through a link under `.vitepress/wasm` (candidate); VitePress emptying a linked `.vitepress/dist` or `.vitepress/.temp` (candidate) and copying links under `platform/public/` into output (not protected: Markdown `<!--@include:-->`/`<<<` and `<script setup>` already allow a page editor to read files or run code); `challenge:verify --blind` under `tmp/wxl-verify/<slug>` (candidate); write-permission failures and `challenge:retype --backend` mutating files before keygen refuses for an unrelated reason (e.g. linked `flag`).
  - **Matrix — N52**：收窄為 `challenge:keygen`（含經由 `pnpm build`/`pnpm dev` 呼叫時，不涵蓋排在之前的 `wasm-pack`）與 `create:challenge`；補入 `.vitepress/wasm/template.wasm.opt`（有與無 `wasm-opt`）、所有上層資料夾（`platform/public`、`platform/public/challenge`、`.vitepress/wasm`、`.vitepress`）、所有 ADR-0011 壞狀態（指內／指外／斷掉的連結、非資料夾上層、FIFO／資料夾／socket、無法檢查），並明寫每次皆在 `[skip]` 與準備範本之前檢查、根目錄在連結底下照常通過、多題停在失敗那一題（0010 D152）。
  - **Matrix — N53**：補入 `--backend` 真的換後端時一併先檢查 keygen 寫入路徑、資料夾與無法檢查的狀態（來源檔 FIFO／資料夾用 IR1，上層非資料夾用 WP4，無法檢查用 WP6）、結束碼 1，以及名稱含 `/`/`\`/`\0` 或為 `.`/`..` 時以既有「找不到」拒絕。
  - **Stage 8（T-0101 列）**：補寫 `pnpm build` 僅驗證 keygen 自身路徑（不含 `wasm-pack`）、FIFO 時限 20 秒、外部檔案逐位元組比對，以及一般題目開 Browser 面板對照。
- **`.proj.specs/0012-links-names-and-consent/spec.en.md` 與 `spec.zh-TW.md`**：更新版號與狀態列（同步先前的第 12 版與本次修訂）；同步更新 **Implementation Decisions**（Looking before touching）、**AC-26**、**Trust Boundaries and Threat Model（TB1）** 與 **Out of Scope**（列明 `wasm-pack`、VitePress `.vitepress/dist`/`.temp` 與 `platform/public/`、`challenge:verify --blind`、`retype` 自訂 `app:`），兩語版本保持一致。

---

這份 test plan 在**照表三定稿 WP 字樣（5 句）、改窄 N52／補齊 TB1、修正 keygen 對 `challenge.yaml` 的檢查順序與 `main()` 舊欄位迴圈、把 `writeFault` 參數改為片段陣列，並補進上述六項反例對應案例與 `.opt` 的 ⛔ 條目**之後即可定案。
