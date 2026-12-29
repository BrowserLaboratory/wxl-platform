本次僅做靜態審查，未重跑量測或測試。副本缺少 `session17/decision-17.md` 與 T-0100 票檔，不將其內容視為已核對的證據。

下表簡稱：`P`＝`docs/reviews/test-plan-T-0099.md`；`Q`、`M`＝本 epic `review/` 下的 `T-0099-questions.md`、`measure-T-0099.md`；`T`＝本 epic 的 `traceability.md`。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| TQ17 | **A，修正定義** | 化簡後拒絕的是完整 `..` 路徑片段，不是所有以 `..` 開頭的檔名；保留 `./`、內部抵消與重複 `/`。 | Q:8；P:36 |
| TQ18 | **A；接受 NFC／NFD 等價寫法，須能唯一辨識** | 大小寫不符在兩種檔案系統上都應拒絕；完全同名優先，不能把實際存在的兩個 Unicode 檔名合併。 | Q:16–19；P:30,38；M:51（Linux 未量） |
| TQ19 | **A** | 兩個掃描函式一起保留 POSIX 檔名中的反斜線，才不會把不同檔案變成同一路徑。 | `scripts/challenge-utils.ts:83–85,135–147` |
| TQ20 | **A，補一致性條件** | 涵蓋四類實際會讀的輸入；A1 的說明頁 FIFO 應改成拒絕，才能與單跑 L2 的「拒絕且不啟動 keygen」一致。 | P:23,44–45；`session18/decision-18.md:15` |
| TQ21 | **在這張票改** | 只暫存上層連結仍能 commit，直接違反本票 N50；與 T-0095 接續修改即可，不能以檔案重疊代替履約。 | T:472；M:63–67；`scripts/pre-commit.sh:108–124` |
| TQ22 | **A** | 所有拒絕判定都須早於 freshness 與「不在」的提前返回；保留舊產物，但不能讓本次建置成功。 | P:46；`scripts/challenge-keygen.ts:618–638`；0010 `traceability.md:3475`（D152） |
| TQ23 | **A** | `app`／`flag` 與 `git` 分別報告自己的檢查結果，保留既有 GI4，不為消除重複而藏掉拒絕。 | Q:54–58；T:214,460 |
| TQ24 | **只加入 `source-ref.test.ts`** | 先確保共同規則跨平台執行；這不等於分析、keygen 或 hook 已在 Windows 驗證。 | P:48；`.github/workflows/quality-gates.yml:319–356` |
| 標記列 | **有條件核准 ★、⛔、✎ 與排除範圍** | 補下列案例、修正 A1／L2 矛盾與 N50 缺口後核准；排除項目須明寫為產品限制，不能據此宣稱「驗證永不卡住」。 | P:8–10,44–50,64；`docs/adr/0011-cannot-tell-means-refuse.md:40` |

TQ21 的另兩個邊界可暫留已知限制：stash 先拒絕而印 git 原文，以及 `core.symlinks=false` 已拒絕但理由不準；N33 必須逐項記載。上層連結沿用 GI4，CLI 先遇到 PL-E07 的順序維持。

| 字樣 | 判定 | 理由 | 完整替換句 |
|---|---|---|---|
| AF1 | **通過** | 僅用於確定的絕對路徑；`C:foo` 不是絕對路徑，不能誤用此句。 | — |
| AF2 | **通過** | 須以化簡後的路徑片段判定越界，不能只比字串前綴。 | — |
| AF3 | **要改** | 「沒有檔名」是語法問題，應與已指定名稱但磁碟上找不到分開。 | `<k> in challenge.yaml does not end with a file name: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.` |
| AF4 | **通過** | 清楚區分分隔符號與檔名本身含反斜線。 | — |
| AF5 | **通過** | 必須已用 `lstat` 確認該層是連結；句子沒有推斷連結目的地。 | — |
| AF6 | **通過** | 僅用於確認最末端不是一般檔案；`src` 本身是一般檔案時，不能說它「不是一般檔案」。 | — |
| AF7 | **要改** | 原句把差異全歸因於大小寫；也不能把尚未檢查的後半段說成磁碟上的名稱。 | `<k> in challenge.yaml is <"v">, but the matching entry on disk is <path>. Use the spelling shown for that entry.` |
| AF8 | **要改** | 無法檢查可能發生在父資料夾；`ELOOP`、`ENAMETOOLONG`、`EIO` 都不能歸因於權限。 | `<k> in challenge.yaml could not be checked at <path> (<code>). Resolve the reported filesystem error, then try again.` |
| IR1 | **通過** | 須已確認該輸入解析到非一般檔案，不能把任意讀取失敗當成此狀態。 | — |
| IR2 | **要改** | 錯誤碼不足以支持一律檢查權限的指示。 | `<file> could not be checked (<code>). Resolve the reported filesystem error, then try again.` |

訊息表另須補共同契約：`<"v">` 用 quoted form；`<path>`、`<file>`、動態 `<code>` 與前綴中的外部值用 plain form；實際開檔仍使用未跳脫值。AF7 的 `<path>` 只列已確認的目錄項目；純 NFC／NFD 等價不得觸發 AF7，候選不唯一則拒絕、不猜名稱。現在 Q:67 只明訂 `<path>`，Q:82 未明訂 `<file>`；依據是 T:35–41,65,198。

**反例：以下除第 4 項引用既有量測外，均為靜態推論。**

1. **P1｜三份規則恰好輸出一樣，或先讀再拒絕。**  
   U1 只比理由，不能證明共用函式；可讀的外部檔案被先讀過，也未必改變輸出。補三入口確實呼叫同一接縫的檢查，以及拒絕路徑的讀取觀察；直接呼叫 `analyzeChallenge` 的 `flag` 也要涵蓋。守不住：P:18–19,40,44,47。

2. **P1｜keygen 的「不在」蓋過另一欄位的拒絕。**  
   `app` 不在就提前 `[skip]`，即使 `flag` 應拒絕仍回 0；目前 K1 沒明列此混合狀態。補兩欄互換、模組較新與 `--force` 的案例；另以第二題的宣告 FIFO 驗證 D152，避免全題預讀階段先中止，讓第一題根本沒完成。證據：P:46；`scripts/challenge-keygen.ts:634–638,833–845`。

3. **P1｜名稱比對只在 APFS 答對。**  
   全部轉小寫或 NFC 後當作同一檔，會在 Linux 選錯或漏檔；直接交給系統解析又可能接受 Windows 別名。補完全同名優先、NFC／NFD 兩檔同時存在且內容不同、候選不唯一，以及 `C:foo`、結尾 `/` 的明確結果。`app.py.`、`::$DATA` 也要區分「別名」與 POSIX 真有同名字面檔案。守不住：P:30,36–38,46；M:49–51。

4. **P1｜hook 沒有題目 slug 就直接放行。**  
   H1 現有案例不能守住「只暫存新的上層連結」。補真實 commit，涵蓋四種上層位置、沒有題目檔的情況；斷言沒有新 commit、未讀連結後方、HEAD／index／工作樹／stash 不變。刪除連結另設可通過對照。證據：P:43；M:66；`scripts/challenge-lint-staged.ts:174–178`。

5. **P1｜向上檢查過頭，拒絕老師合法的靶場位置。**  
   一路查到檔案系統根目錄的實作可通過 V3，卻把靶場根目錄本身或其父層的連結也擋掉。補「同一靶場經連結入口存取」的成功對照；檢查範圍止於靶場內的 `platform`。守不住：P:22,42；目前 `linkedFolders` 的邊界見 `scripts/challenge-validate.ts:241–245`。

6. **P1｜注入 `askGit`，但其他 git 呼叫仍吃執行機器設定。**  
   `runLintStaged` 仍呼叫 `readIndexPrimaryLocale`；後者啟動 git 時未注入環境。補受控污染的 `HOME`、XDG、`GIT_CONFIG_*`、`GIT_DIR`／`GIT_INDEX_FILE` 對照，確認所有 index 讀取都隔離；不要靠測試檔頂層刪環境變數。證據：P:27；`scripts/challenge-lint-staged.ts:113–119`；`.vitepress/primary-locale.ts:76–84`；`tests/challenge-lint-staged.test.ts:18–35`。

**規格要改的地方**

- **N49、N45、source files（T:471,467,33）**補：「三入口共用同一函式；檢查與讀取使用其回傳的同一路徑。語法不合法、無法判斷與不存在分開處理。」明訂 `..` 片段、尾端 `/`／`.`、`C:foo`、Windows 別名及 Unicode 候選順序；保留 `..foo.py` 等合法名稱。
- **D7、D21（T:54,68）**補：「被拒絕的 app／flag 不讀取、不分析；其他可執行檢查照常。純正規化差異使用確認過的磁碟名稱，實際不同檔案不得合併。」移除已被本票修正的大小寫、反斜線重複計數描述。
- **N50、N33、GI4（T:472,455,214）**補：「只暫存上層連結、沒有題目檔也拒絕；不需先找到題目 slug。檢查不延伸至靶場根目錄及其外部祖先。」列明保留的兩個 hook 訊息限制。
- **N51、AC-24（T:473；`spec.en.md:129`、`spec.zh-TW.md:93`）**列出各入口實際讀取的檔案與拒絕行為，解決 A1／L2 的說明頁 FIFO 矛盾；keygen 不讀說明頁，就不要求額外讀它。每個 FIFO 案例須在子行程內正常回 1、訊息吻合；被逾時終止不算通過。
- **D152 的承接與 K1（0010 `traceability.md:3475`；P:46）**補：「先判定 app、flag 的拒絕，再決定缺檔或 freshness 的 skip；已完成的前題保留，被拒絕題與後題的宣告及產物不變。」把「什麼都沒寫」改成此範圍，避免與前題完成、既有 template 準備相矛盾。
- **TB1、Canonical strings 與雙語正文（T:395,196；`spec.en.md:93`、`spec.zh-TW.md:62`）**同步以上字樣及界限：`lstat` 後換成 FIFO 仍可能卡住，檢查與使用之間的競態及硬連結依 ADR-0011 排除。一般附檔 FIFO／連結循環、單跑 `docs:build`、既有不可讀 flag 的錯誤處理留候選票；不把整體競態防護或所有入口的 Windows 移植塞進本票。

這份 test plan 在補齊上述六項、統一說明頁 FIFO 行為、修正訊息與規格範圍之後可以定案。