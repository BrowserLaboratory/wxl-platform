我支持 **Q1 改窄 N52、Q2 列候選而不排進本 epic**；T-0101 原有寫入點則保留，但必須分清「不可信題目能觸發的保護」與「工具對既有檔案配置的安全規則」。以下是唯讀審查；量測結果引用作者紀錄，沒有重跑。

引用縮寫：**TR**＝[traceability.md](.proj.specs/0012-links-names-and-consent/traceability.md)，**TP**＝[test plan](docs/reviews/test-plan-T-0101.md)，**Q**＝[問題檔](.proj.specs/0012-links-names-and-consent/review/T-0101-questions.md)，**M**＝[量測](.proj.specs/0012-links-names-and-consent/review/measure-T-0101.md)。程式檔行號均指 `scripts/` 底下同名檔案。

| 寫入／公開類別 | 誰放得進連結；單一題目資料夾能否帶入 | 是否已能執行任意程式；證據 | 我的票 |
|---|---|---|---|
| `wasm-pack` → `.vitepress/wasm`、兩個輸出資料夾及檔案 | 老師、本機工具、獲准修改這些 repository 路徑的人；**單題不能** | 任意修改整庫者是：`package.json:25,28,30`；只獲准放資料者不能據此推定有腳本修改權 | **列候選**；本 epic 明寫未保護這一步 |
| VitePress → `.vitepress/dist` | 同上；**單題不能** | 整庫者是：`package.json:20,30`、`.vitepress/config.mts:37–50`；外部刪除見 M:94 | **列候選** |
| VitePress → `.vitepress/.temp` | 同上；**單題不能** | 同上；即使建置失敗仍已刪除，M:95 | **列候選** |
| VitePress 複製 `platform/public`，含 `platform/public/challenge` | 老師、獲准改公開資產的人；**單題不能**，兩者不是題目來源目錄 | 修改公開資產本身不等於修改腳本；公開行為見 M:91–93，來源位置見 `.vitepress/config.mts:51–57` | **列候選**；不宣稱本 epic 防止所有外部內容公開 |
| keygen → `platform/public/challenge/<slug>/runtime.wasm` | 公開產物路徑的修改者；**單題不能** | 輸出路徑固定，不由宣告指定：`challenge-keygen.ts:633,766–785` | **本票做**：自家工具寫入契約 |
| keygen → 上列資料夾，含 `platform/public`、`platform/public/challenge` | 同上；**單題不能** | `mkdirSync({recursive:true})`、複製均經這些上層：`challenge-keygen.ts:766–785` | **本票做**，逐層檢查不可拆掉 |
| keygen → `template.wasm`、新增發現的 `.opt` | 老師、產物路徑修改者；**單題不能** | 固定位置；外部工具、備援複製、改名及清理：`challenge-keygen.ts:382–384,420–445` | **本票做** |
| keygen → `dist/challenge.yaml` | **單題可以**帶入宣告連結；不必修改工具 | 宣告是讀入資料，稍後原地寫回：`challenge-keygen.ts:605–620,783`；版面排除見 `.vitepress/source-layout.ts:88` | **本票做**：TB1 的直接案例 |
| retype → `challenge.yaml` | **單題可以** | 不必修改腳本：`challenge-retype.ts:262–274,361` | **本票做** |
| retype → `src/app.py` 及其上層 | **單題可以**帶入 app 或 `src` 連結 | app 當文字讀寫：`challenge-retype.ts:300–328`。目前跨語言先拒絕，不能宣稱 `index.php` 已有可達的改寫流程（:286–295） | **本票做** |

支持主席區分「複製題目」與「信任整套建置工具鏈」；但不同意把「能提出公開資產連結的 PR」直接等同「能讓任意腳本修改獲准」，TB1 排除的是**也能改腳本的人**（TR:426）。keygen 前三類確實無法只靠一個題目資料夾觸發，我仍保留，是落實已決定的自家工具拒絕規則，包含老師刻意建立的連結（ADR-0011:39），不能包裝成惡意 repository 的沙箱。說明頁另有內容納入風險；其中 Node 執行能力仍只是作者推論，不應升格成實測證據（M:103）。

| 項目 | 票 | 理由與證據 |
|---|---|---|
| Q3 | **A** | 在建立任何資料夾、四個檔案之前拒絕；否則留下半成品。`create-challenge.ts:405–430`；0011 L13 的取代須明列 |
| Q4 | **A** | retype 必須先檢查下游 keygen 的全部寫入路徑，包含 `.opt`；目前先改 app、宣告才呼叫 keygen。`challenge-retype.ts:328,361–367` |
| Q5 | **A，補不可讀狀態** | 不可讀與不可寫不同；唯讀但可讀可放行，但只做 `lstat` 不足以聲稱完整符合 ADR-0011:10–13。TP:15、40 尚缺不可讀一般檔案 |
| Q6 | **A** | 放在 `[skip]`、工具可用性判斷之前；採逐題停止，不承諾整次零寫入。TR:502；TP:44–46 |
| Q7 | **結束碼 1；名稱 A** | 入口先驗名稱，直接呼叫 `retypeChallenge` 也適用；另補磁碟代號前綴、NUL、反斜線案例。`challenge-retype.ts:16–18,156,261–263`；TP:53 |
| Q8 | **同意** | Windows 跑 helper／junction；名稱規則也應有可跨平台執行的純函式案例。不得宣稱三個 CLI 已在 Windows 驗證。TP:54、69 |
| ★ | **補正後核准** | 新規則標記合理；F3、K7 是既有成功行為，不能要求它們因功能未實作而先紅。TP:11、41、48 |
| ⛔ | **補正後核准** | 補 `.opt` 在無 `wasm-opt` 時也拒絕；「retype 遇到連結之後都停下」須限於本次會用的路徑。TP:46、51、62 |
| ✎ | **核准已知 C1** | `_redirects` 本身兩例仍為 2；「只有這一處」尚未實跑確認。TP:49；反方紀錄 O6 |
| 「不由測試涵蓋」 | **改寫後核准** | 分清範圍外、尚未驗證、部分更新；刪掉 binaryen 版本「不影響結果」的無條件斷言，須先證明拒絕時沒有啟動工具。TP:68–74 |
| 已知限制 1：競態、硬連結 | **接受** | 已明文排除；不可拿來解釋檢查前就存在的連結。ADR-0011:40 |
| 已知限制 2：無寫入權限、部分更新 | **接受** | 不保證一般 I/O 失敗的原子性；不得把它混同於預檢拒絕。`challenge-keygen.ts:783–785`；Q:92 |
| 已知限制 3：其他 keygen 拒絕造成 retype 部分更新 | **接受、列候選** | 只限本票預檢以外的失敗；錯誤訊息不能接 `Nothing was changed.`。Q:93 |
| 已知限制 4：不盤點、不復原既有外部損害 | **接受** | 本票只能防止其涵蓋的新寫入。Q:94 |
| 已知限制 5：blind 暫存區寫入／刪除 | **列候選** | 頂層 `tmp` 不由單題複製帶入；「維護者手動跑」本身不是安全理由。目前僅讀碼推論，不能寫成已量測。Q:95 |
| 已知限制 6：自訂 app 名稱 | **列候選** | 確有資料正確性問題，但不是連結防護；目前使用固定 app 名稱。`challenge-retype.ts:169–170,300,331` |

以下 `<tool>` 固定為實際執行預檢的 `challenge:keygen`、`create:challenge` 或 `challenge:retype`；不是外層 `pnpm build`。

| 字樣 | 票、理由 | 完整替換句／定稿 |
|---|---|---|
| WP1 | **要改**：拿掉含糊的命令保證，先交代保留目標 | `<path> is a symbolic link. Preserve anything you need at its target, then replace the link with the folder itself and run the command again.` |
| WP2 | **要改**：同上；來源檔需要本體 | `<path> is a symbolic link. Preserve anything you need at its target, then replace the link with the file itself and run the command again.` |
| WP3 | **要改**：知道的是路徑用途，不知道眼前目標的來源或是否可丟棄 | `<path> is a symbolic link. Preserve anything you need at its target. The range's tools use this path for generated files; it must be absent or a regular file before you run the command again.` |
| WP4 | **要改**：`[skip]` 時不能說這次會寫；替換前須保留需要的內容 | `<path> is not a folder. Preserve anything you need there before putting a folder at this path, then run the command again.` |
| WP5 | **要改**：不無條件要求搬走既有物件，不替它認定來源 | `<path> is not a regular file. The range's tools use this path for generated files. Preserve anything you need there before making this path absent or a regular file, then run the command again.` |
| WP6 | **要改**：補精確到工具與路徑的未寫入說明；不推測錯誤原因 | `<path> could not be checked: the system answered <code>. <tool> stopped before writing through this path. Put that right, then run the command again.` |
| retype 的 IR1 | **通過**：先排除連結後，對 FIFO／資料夾仍為真 | `<file> is not, and does not lead to, a regular file. Put a regular file there.` |
| keygen 範本前綴 | **通過** | 無前綴 |
| keygen 題目前綴 | **通過，補格式契約** | `[<slug>] `；slug 也必須套 plain form |
| create 前綴 | **通過** | `Error: ` |
| retype 前綴 | **通過** | 無前綴 |
| create／retype 預檢拒絕結尾 | **新增**：只限首次寫入前的 WP／IR1 拒絕 | `Nothing was changed.` |

作者五點逐項回答：

1. **不採原本的直接移除指示。** 刻意建立的連結仍拒絕，但工具不能替老師決定目標或既有物件可丟棄。
2. **「that file is made…」不能通過。** `runtime.wasm`、`template.wasm`、`.opt` 都是工具使用的產物位置；這不能證明眼前物件由工具建立，也不保證重跑會產生或保留它。
3. **接受後續缺範本提示。** 替換連結不代表範本已備妥；不要把建立空資料夾說成完整修復。
4. **不接受靠內部語境解釋 `this command`。** WP6 明確指名工具；其他句刪掉該歧義。
5. **不加共用的零變更保證。** create／retype 僅在預檢拒絕加結尾；keygen 中途停題、外層 build、一般 I/O 失敗均不得沿用。

可以共用「型別＋需要的狀態」格式，WP3／WP5 共用產物路徑說明；**不能把來源檔、上層資料夾、產物一律改成同一個刪除或替換指示**。這與 GI4／AF5 要求檔案本體、A0／HK1 限定首次變更前保證、AF8／IR2 不猜錯誤原因一致（TR:215、227–232、242、264）。

另有必修：Q:65 對 plain form 的定義錯了。TR:35–39 明定只跳脫 escape set，**雙引號與反斜線原樣保留**；`/` 指平台分隔符號，不可改掉 POSIX 檔名本身的反斜線。

最需要補的六項反例，均屬防禦性回歸要求：

1. **宣告在新檢查之前被略過。** `keygenSlugs` 先用 `existsSync` 篩選，斷掉的宣告連結可能根本不進 K6；範本存在檢查也早於新預檢。補宣告目的地不存在、範本上層斷鏈及明確的訊息優先序。守不住：N52、K5／K6。**中**。證據：`challenge-keygen.ts:588–595,823–835`。
2. **helper 正確，呼叫端漏查或太晚查。** C1／T3 只查 `template.wasm`、漏 `.opt`，或只攔連結而漏其他拒絕狀態，仍可能先改來源。補兩個入口的 `.opt`、上層非資料夾、無法判定案例，斷言首次 `mkdir`／寫入前停止且未啟動 keygen。守不住：N52／N53。**高**。證據：TP:49、52；`challenge-retype.ts:328,361–367`。
3. **名稱驗證只擋測過的 POSIX 寫法。** T4 沒列反斜線，P1 又只測路徑 helper；Windows 名稱解析及直接 API 呼叫可能未受同一規則約束。補全部名稱類別的純函式與入口案例，拒絕後不得查外部路徑。守不住：N53／Q7。**高**。證據：TP:17、53–54；`challenge-retype.ts:261–263`。
4. **把 `lstat` 成功當成檔案可讀。** 不可讀一般檔案可能通過全部現有型別案例；「照 ADR 全部拒絕」仍不成立。補不可讀檔案，以及查驗失敗不能當不存在的案例；不可為了查可讀性打開 FIFO。守不住：Q5／ADR-0011。**中**。證據：TP:15、40；ADR:10–13。
5. **先寫、改名或清理，最後快照碰巧相同。** `lstat` 型別、mode、連結目標與位元組快照必要，但不能單獨證明從未寫入。補不同於預期輸出的哨兵內容、mtime，以及可注入接縫的寫入／工具啟動零次斷言；涵蓋 `wasm-tools`、`wasm-opt`、`.opt` 的 `renameSync`／`rmSync`。既有新建私有 `workDir` 另列，不誤算成未盤點的固定輸出。守不住：N52／N53 的「寫入前」。**高**。證據：TP:29；`challenge-keygen.ts:420–445,768–790`。
6. **測試隔離只寫在文件，實際仍吃宿主設定。** 清除宿主 `GIT_*` 後須保留 `makeLab` 注入的隔離設定；兩種外部工具的缺席都要斷言，不能沿用整條宿主 PATH。權限、連結能力及檔案系統差異須記錄執行／略過數；Windows junction 不可被一般 symlink 權限探測一併跳過。守不住：隔離契約、P1。**中**。證據：TP:27–33；`tests/__helpers__/rangeGit.ts:15–25,59–69`。

F1 已能抓到「只看最後一段」「改用 `stat`」；F3／K7 已涵蓋連結底下的根目錄，這些應保留，不重複當成新缺口。K3 要同時比較被拒絕題目及後續題目的**來源與公開產物樹**，並證明前題確已完成。

規格須補下列句子，英文與繁中同步：

- **N52、AC-26**（TR:505；`spec.en.md:131`、`spec.zh-TW.md:95`）：  
  「本保證涵蓋 keygen 自己的寫入及 create 的前置檢查，不涵蓋 `pnpm build/dev` 其他步驟。範本預檢拒絕時 keygen 尚未寫入；逐題拒絕時該題與後續題目不變，前題及已準備範本可能已改變。」
- **N52／N53**：列入 `.opt`、全部上層、非一般檔案、不可讀及無法判定；明寫「檢查在 `[skip]` 與首次建立資料夾之前；根目錄本身及其上層不檢查」。WP6 可涵蓋可讀性查驗失敗；不承諾預測寫入權限。
- **N53**（TR:506）：  
  「retype 先驗名稱；會啟動 keygen 時，在修改 app 或宣告前檢查其全部寫入路徑。只改其他欄位或後端未改時，不檢查未使用的 app／keygen 路徑。其他後續失敗不保證回復。」
- **TB1**（TR:426）：補入這次保護的固定寫入點；明寫任意修改 `scripts/`、`package.json`、`.vitepress/config.mts` 者不受此邊界限制，以及 wasm-pack／VitePress 的外部寫入、刪除、公開尚未受保護。保留 D7 不等於 keygen 打包隔離的既有界線。
- **Canonical strings、文字輸出列**：逐字納入上表、前綴、去重順序、正確 plain form，以及零變更結尾的適用條件。
- **Overridden contracts、術語與驗收**：記錄 0011 L13、retype 結束碼變更；TR:28 的 `refusal` 目前說整個靶場不變，須補 keygen 的逐題例外。TP:56、74 與票的 Stage 8 同步改窄，不能再用 keygen 拒絕證明整條 build 沒寫入。

**這份 test plan 補齊上述六項回歸要求、字樣與格式契約，並同步改窄 N52／AC-26／TB1 及第 8 階段驗收後，可以定案。**