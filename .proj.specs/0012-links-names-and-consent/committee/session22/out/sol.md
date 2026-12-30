## 1. 範圍與威脅模型

我的判準是：只複製一題的來源資料夾 `platform/challenge/<slug>/`，能否帶入該連結。全庫 PR 能放入下表任何路徑，也能改 `package.json:25-30`、`.vitepress/config.mts:1-15,50` 或 `scripts/`，在建置時執行程式；TB1 明列這種人為「不保護」（`traceability.md:426`）。下表的「候選」是日後防範誤設連結的工作，並非對這種 PR 的安全保證。

| 寫入或公開路徑 | 誰能放連結；能否改執行程式 | 我的票；證據 |
|---|---|---|
| `wasm-pack` → `.vitepress/wasm/{virtual-fs,asgi-bridge}` | 全庫 PR；能。單題來源資料夾不能 | **列候選**；它在 keygen 前寫出 12 個檔案（`package.json:25-30`；`measure-T-0101.md:76-85`） |
| keygen → `.vitepress/wasm/template.wasm`、`.opt` | 全庫 PR；能。單題來源資料夾不能 | **列候選**；外部工具直接寫 `-o`，隨後可能 `renameSync`／`rmSync`（`challenge-keygen.ts:415-445`） |
| VitePress → `.vitepress/dist` | 全庫 PR；能 | **列候選**；量測顯示外部資料夾原有內容被刪除（`measure-T-0101.md:94`） |
| VitePress → `.vitepress/.temp` | 全庫 PR；能 | **列候選**；同樣刪除外部內容（`measure-T-0101.md:95`） |
| `platform/public` 的內容進入輸出 | 全庫 PR；能。單題來源資料夾不能 | **列候選**；檔案與資料夾連結的內容均被複製（`measure-T-0101.md:91-92`） |
| `platform/public/challenge`；keygen → `<slug>/runtime.wasm` | 全庫 PR，或額外複製公開產物資料夾；能改程式的 PR 才能放中央層。**只複製來源題目資料夾不能** | **列候選**；目前會穿過連結寫入，且宣告可能先被改寫（`measure-T-0101.md:13-20`；`challenge-keygen.ts:783-785`） |
| keygen → `platform/challenge/dist/challenge.yaml` | 複製一題來源資料夾即可；此途徑不能改 script | **這張票做**；`dist` 被版面檢查略過，keygen 仍寫回宣告（`source-layout.ts:13-19,88`；`measure-T-0101.md:31`） |
| `challenge:retype` → 題目的 `challenge.yaml` | 複製一題來源資料夾即可；不能改 script | **這張票做**（`challenge-retype.ts:261-274,361`；`measure-T-0101.md:46-48`） |
| `challenge:retype` → 題目的 `src/app.py` | 複製一題來源資料夾即可；不能改 script | **這張票做**（`challenge-retype.ts:298-328`；`measure-T-0101.md:45,48`） |

`platform`、`platform/challenge` 這兩個中央上層若是連結，也只能由全庫改動帶入；共用的逐層檢查順手拒絕它們可以，但不應以此擴大 AC。現行 `retype` 的跨語言轉換先拒絕、同後端不改 app，因此 N53 的 `src/index.php` 寫入情境也須改準（`challenge-retype.ts:285-301,324-328`）。

**我支持主席對 Q1、Q2「不另加 epic 建置票」的判斷，但同一理由必須回頭用在 T-0101：keygen 的公開產物與範本也要降為候選。**這會修正第二十一次會議條件 8 的範圍；若委員會決定保留那些點，就不能同時以「PR 能改 script」排除 `wasm-pack` 與 VitePress，且 N52 對完整 `pnpm build` 的承諾仍不成立（`decision-21.md:31-35`；`traceability.md:505`）。

## 2. 問題、標記與已知限制

| 項 | 票 | 一句理由與證據 |
|---|---|---|
| Q3 | **B** | `create:challenge` 的四個來源檔先建立、再呼叫 keygen；公開產物路徑移候選後，保留既有結束碼 3 與善後文字（`create-challenge.ts:401-446`）。 |
| Q4 | **B** | 先檢查 `retype` 自己會寫的宣告與 app；其後 keygen 因其他原因失敗的部分寫入須明列限制（`challenge-retype.ts:328,361-375`）。 |
| Q5 | **A，限本票保留的路徑** | FIFO、資料夾與無法判斷都不能當可寫的一般檔案；「一般檔案但讀不了」也不能僅憑 `lstat` 放行（`ADR-0011:10-13`；`test-plan-T-0101.md:15,40`）。 |
| Q6 | **A，限本票保留的路徑** | 判斷應在 `[skip]` 前；D8 已採固定路徑即使本次不改位元組仍先看的原則（`traceability.md:55`；`challenge-keygen.ts:631-639`）。 |
| Q7 | **A，但須補磁碟代號** | 結束碼 1 合乎拒絕規格；只擋 `/`、`\`、`.`、`..` 仍漏掉 Windows 的 `C:foo` 類磁碟相對路徑（`challenge-retype.ts:16-18,261-263`；`T-0101-questions.md:51-56`）。 |
| Q8 | **加函式測試** | Windows 的 junction 尚未由這個函式驗證；文件須明說指令案例不在 Windows 跑（`T-0101-questions.md:58-61`）。 |
| ★、⛔、✎ | **暫不核准現表** | 縮範圍後 C1 及其 ✎ 不成立；F1 是新函式，非「今天成功的指令」；T2 的實際指令今天已是結束碼 3；P1 是 CI 擴充而非新產品規則（`test-plan-T-0101.md:9,39,49,51,54`；`measure-T-0101.md:45`）。 |
| 「不由測試涵蓋」 | **改寫後核准** | 明列完整 build 的先行寫入、VitePress 的刪除／公開是候選風險；刪掉「binaryen 行為不影響結果」這句在縮範圍後不再成立（`test-plan-T-0101.md:66-74`）。 |
| 已知限制 1：競態、硬連結 | **接受** | ADR 已明列排除；不得宣稱抵抗檢查後替換（`ADR-0011:39-41`）。 |
| 2：無寫入權限、部分寫入 | **接受但改準** | 寫入權限失敗可維持既有行為；讀不了的一般檔案仍須按 ADR 拒絕，且不能對所有失敗說「什麼都沒寫」（`ADR-0011:10-13`；`challenge-keygen.ts:783-785`）。 |
| 3：`retype` 後續 keygen 失敗 | **接受** | app、宣告可能已改；N53 只承諾本票的事前拒絕（`challenge-retype.ts:328,361-375`）。 |
| 4：過去已覆寫的檔案 | **接受** | 本票不復原；既有模組還可能因 mtime 而 `[skip]`，須提示受影響題目用 `--force` 重建（`traceability.md:426`；`challenge-keygen.ts:631-639`）。 |
| 5：`challenge:verify --blind` 的 `tmp` | **列候選，先量測** | 它會在該路徑建立與清除資料；並非單題來源資料夾可放入的中央路徑（`challenge-verify-blind.ts:251,294-310,333-346`）。 |
| 6：`app: other.py` | **列候選** | 與連結無關；目前改的是固定 `src/app.py`（`challenge-retype.ts:300-328,330-331`）。 |

## 3. 訊息字樣

以下英文是**完整替換句**。若採我的範圍票，WP3、WP5 暫不寫進本票規格；先把草稿改準，供候選工作沿用。

| 字樣 | 票與理由 | 完整替換句 |
|---|---|---|
| WP1、WP2、WP3 | **三句都要改，合併一句**。`this command` 在 `pnpm build` 下含糊；「Remove the link」可能傷及老師刻意保留的配置；不能知道原有檔案由誰建立（`T-0101-questions.md:69-71,83-86`）。 | `<path> is a symbolic link on a path this step may write. The affected file was not written. Check where the link points and preserve anything you need before changing it; retry only after this path has no link.` |
| WP4 | **要改**。不能直接叫人把原有項目換成資料夾（`T-0101-questions.md:72`；`ADR-0011:24`）。 | `<path> is not a folder, and a file this step may write is below it. The affected file was not written. Check what is there and preserve anything you need before putting a folder at this path; then retry.` |
| WP5 | **要改**。「Move it away」與「工具自己產生」都可能誤導（`T-0101-questions.md:73,84`）。 | `<path> is not a regular file. The affected output was not written. Check what is there and preserve anything you need; retry only after this output path is absent or is a regular file.` |
| WP6 | **要改**。只報系統錯誤碼，不猜原因；說明的是受影響檔案未寫，不能聲稱整次 build 沒寫入（`T-0101-questions.md:74,86`）。 | `<path> could not be checked: the system answered <code>. The affected file was not written. Resolve the reported error before changing this path, then retry.` |
| keygen 前綴 | 題目用 **`[<plainForm(slug)>] `**；若仍保留範本檢查，其無題目前綴改 **`[keygen] `**。須辨識是哪一步，並跳脫題目名稱（`challenge-keygen.ts:598-601`）。 | 前綴如左；接上方完整句。 |
| `create:challenge`、`retype` 前綴 | `create:challenge` 的 **`Error: `**、`retype` **無前綴**可通過。若改採 Q3 A，前者在錯誤後另印 **`Nothing was written.`**；`retype` 的本票事前拒絕可另印 **`Nothing was changed.`**（`create-challenge.ts:435-446`；`challenge-retype.ts:393-407`）。 | 如左。 |
| `retype` 的 IR1 | **通過**，但連結本身先用 WP，FIFO／資料夾才用 IR1；這與既有定稿一致（`traceability.md:231`；`test-plan-T-0101.md:18,53`）。 | 沿用：`<file> is not, and does not lead to, a regular file. Put a regular file there.` |

作者五點，我的答覆依序是：**①** 不指示直接移除連結，先查目標並保留所需資料。**②** WP3、WP5 的工具所有權敘述刪除；`.opt` 是暫存位置，`[skip]` 時也不會產生新檔。**③** 空的 `.vitepress/wasm` 仍可能得到 `Run pnpm wasm:build first.`，所以字樣不承諾重跑即成功（`challenge-keygen.ts:823-826`）。**④** 改說「受影響檔案未寫」，不以 `this command` 指整次 build。**⑤** keygen 多題與範本可能已有寫入，不能加全域 `Nothing was changed`；`retype` 的事前拒絕可以，`create:challenge` 只有採 Q3 A 才可以（`T-0101-questions.md:83-87`）。

## 4. 原草稿全過仍可能漏掉的反例

| 錯法 | 守不住的列；要補的案例 | 嚴重度 |
|---|---|---|
| N52 仍宣稱完整 `pnpm build`「什麼都沒寫」，實作卻只擋 keygen；先行的 `wasm-pack` 已寫外部，VitePress 隨後還可能刪除或公開內容。 | N52／第 8 階段：按範圍票改窄承諾，並明列候選風險；若保留原承諾，須把建置入口一併測試與修正（`measure-T-0101.md:83-95`）。 | **高** |
| Q7 只拒絕分隔符號，Windows 的 `C:foo` 仍可被 `resolve` 當磁碟相對路徑。 | T4：加磁碟代號前綴及 Windows 路徑案例（`challenge-retype.ts:262`；`test-plan-T-0101.md:53`）。 | **高** |
| keygen 用 `existsSync` 蒐集題目，`dist/challenge.yaml` 是斷掉的連結時被悄悄略過，沒有指名連結；F1 通過也抓不到。 | K6：補斷連結，含多題執行時的結束碼與訊息（`challenge-keygen.ts:588-595`；`test-plan-T-0101.md:47`）。 | **中** |
| 「拒絕前」曾以相同位元組重寫檔案；快照只比型別、mode、連結目標與位元組，仍顯示相同。 | 隔離／K4：加入 mtime 等寫入痕跡，或對寫入呼叫設觀察點；保持以 `lstat` 判別連結（`test-plan-T-0101.md:29,45`）。 | **中** |
| 只用 `lstat` 確認一般檔案，未確認它可讀；後續寫入失敗時宣告可能已先改。 | F2：補「一般檔案但讀不了」及事前拒絕；寫入權限不足則按已知限制另述（`ADR-0011:10-13`；`test-plan-T-0101.md:40`）。 | **中** |
| 測試受執行機器的 git 全域設定或既有 `.vitepress/wasm` 影響，略過或失敗被誤當產品結果。 | 隔離／P1：隔離 HOME、XDG 與 git 設定；提供受控範本夾具，回報 Windows junction 實跑／略過數（`test-plan-T-0101.md:27-33,54`）。 | **中** |

原草稿的 F1、F3、K2、K3、K5 已針對「只查最後一段」、誤用 `stat`、誤擋靶場根目錄連結、`mkdirSync` 穿越、多題部分完成，以及 `.opt`／外部工具輸出設案例；新建的 `mkdtempSync` 工作資料夾與其 `rmSync` 也不經靶場（`test-plan-T-0101.md:39-48`；`challenge-keygen.ts:768-790`）。縮範圍後，這些候選路徑的案例不得再被列作本票已保護的證據。

## 5. 規格要改的地方

- `traceability.md:505` **N52**：改為只保證 keygen 對題目來源宣告的連結，在**該題寫回前**指名拒絕；先前題目與範本可能已處理。移除完整 `pnpm build`、`create:challenge`、公開產物及範本的「什麼都沒寫」承諾；若委員會保留它們，須連 Q1 的先行寫入一起納入。
- `traceability.md:506` **N53**：寫明宣告與實際會改的 app 的事前拒絕、FIFO 用 IR1；後續 keygen 的其他失敗不保證回復。刪去現行流程到不了的 `src/index.php` 寫入敘述。
- `traceability.md:426` **TB1**：把 keygen／retype 在本票新增的保護與中央建置路徑的未保護範圍分開寫；更新目前「兩者仍會穿過連結寫入」的舊句。
- `traceability.md:197-232` **Canonical strings**：收錄上述合併的連結句、WP4–WP6、前綴、受影響寫入的界線；IR1 保持原文。`D7:54` 與 `D8:55` 不必改。
- `spec.en.md:131,137-138`、`spec.zh-TW.md:95,99-101` **AC-26／TB1 摘要**：同步改成按路徑、按題目界定的保證；不得再概括成 keygen「任何檔案」或完整 build 皆不經連結。票檔 `T-0101-writes-stay-inside.md:15-26,42-48` 與 test plan 的 C1、T3、K1–K5、第 8 階段也須照投票重排；採 Q3 B 時不新增 0011 L13 的覆寫契約。

**這份 test plan 補完範圍與 AC 一致化、Q7 磁碟代號、K6 斷連結、快照寫入痕跡及測試環境隔離後可以定案。**