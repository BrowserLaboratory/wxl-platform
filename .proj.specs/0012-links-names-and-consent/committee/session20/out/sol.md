本意見只依副本內的檔案與程式碼作唯讀審查，未執行測試。以下行號縮寫：**Q**＝`.proj.specs/0012-links-names-and-consent/review/T-0099-questions.md`；**M**＝同目錄的 `measure-T-0099.md`；**P**＝`docs/reviews/test-plan-T-0099.md`；**T**＝`.proj.specs/0012-links-names-and-consent/traceability.md`。指定的 `session17/decision-17.md` 在此副本中不存在；訊息以 Q:65–84 的全文審查。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| TQ17 | **A** | 保留 `./`、內部化簡與 `..foo.py`，但詞法上走出 `src/` 就拒絕；須另處理 `C:foo` 和結尾 `/`。 | Q:7–11；P:36 |
| TQ18 | **A**；NFC／NFD 接受並去重 | 大小寫別名會使分析及打包重複；先取完全相同的名稱，無精確吻合時不得任選多個候選。 | Q:15–19；M:42–43；P:38 |
| TQ19 | **A** | 拒絕 `app`／`flag` 的反斜線，兩個掃描函式都保留一般檔名中真正的反斜線。 | Q:23–26；M:44–45；P:39 |
| TQ20 | **B** | 一般附檔 FIFO 仍會讓分析、keygen 與 hook 等待；循環連結另維持已知限制。 | Q:30–34；M:32；`scripts/challenge-utils.ts:73–101` |
| TQ21 | **在本票改**，沿用 GI4 | 只暫存新的上層連結仍能 commit，直接違反 N50；須待 T-0095 的修改落地後補 `pre-commit.sh` 觸發及真實 commit 案例。 | M:63–67；T:472；`scripts/pre-commit.sh:108,152,589–598` |
| TQ22 | **A** | 在新舊判斷之前拒絕，沿用 D152 的停止順序；不可讓舊 `runtime.wasm` 經 `[skip]` 留在成功建置中。 | Q:46–52；M:36；`scripts/challenge-keygen.ts:615–625` |
| TQ23 | **A** | `app`／`flag` 的拒絕與既有 `git` 連結檢查各有職責，兩項都應失敗。 | Q:54–58；T:54；P:40 |
| TQ24 | **兩檔選項** | Windows job 加入 `source-ref.test.ts` **及** `challenge-analyze.test.ts`；只跑 helper 無法驗證入口。keygen 指令仍須另補可攜案例。 | Q:60–63；P:48；M:87 |
| 標記列與「不由測試涵蓋」 | **補正後核准** | 補標新增的 drive-qualified 路徑、一般附檔規則與 hook 觸發；採 B 後把一般附檔 FIFO 移出「不由測試涵蓋」。保留競態、硬連結與單跑 `docs:build` 的明示界限。 | P:8–10,36–48,62–64 |

### 訊息字樣

`<"v">` 應定義為**實際採用的 reference**，包括未宣告 `flag` 時的預設 `flag.txt`；`<path>`、`<file>`、`<code>` 用 plain form，`<"v">` 用 quoted form，組裝前綴時不重複跳脫（Q:67–84；T:35–40）。

| 字樣 | 票 | 理由 | 完整替換句 |
|---|---|---|---|
| AF1 | **要改** | `C:foo` 是 drive-qualified，卻不是絕對路徑。 | `<k> in challenge.yaml uses an absolute or drive-qualified path: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.` |
| AF2 | **通過** | `../src/app.py` 雖回到原處，寫法確曾走出 `src/`。 | — |
| AF3 | **通過** | 僅供空字串、`.`、`sub/..` 等沒有檔名的寫法；有檔名但不存在，仍說「找不到檔案」。 | — |
| AF4 | **要改** | 反斜線也可能屬於資料夾自己的名稱。 | `<k> in challenge.yaml holds a backslash: <"v">. Use / between folders; rename any file or folder whose own name contains a backslash.` |
| AF5 | **要改** | 預設 flag 遇連結時，不能說它寫在 `challenge.yaml`。 | `The <k> path goes through a symbolic link at <path>. Replace the link with the file or folder itself.` |
| AF6 | **要改** | 同上；FIFO 本身也是「檔案」，修正指示須明說一般檔案。 | `The <k> path <path> is not a regular file. Replace it with a regular file.` |
| AF7 | **要改** | 預設 flag 亦可觸發；只在**唯一**大小寫別名時印出，單純 NFC／NFD 差異應接受、不得印此句。 | `The <k> path is <"v">, but the name on disk is <path>. Use the exact name on disk; letter case matters on some systems.` |
| AF8 | **要改** | `ELOOP`、`ENAMETOOLONG`、`EIO` 並非必然是權限問題。 | `Could not check the <k> path at <path> (<code>). Resolve the filesystem error and try again.` |
| IR1 | **要改** | 說明頁連結若指到 FIFO，應描述檢查到的檔案類型，不暗示所有說明頁連結都禁用。 | `<file> does not resolve to a regular file. Make it resolve to a regular file, then try again.` |
| IR2 | **要改** | 「Check its permissions」對非權限錯誤給錯方向。 | `Could not check whether <file> is a regular file (<code>). Resolve the filesystem error and try again.` |

### 反例

以下均為**可能通過草稿測試的錯誤實作，屬讀碼推論**；不是已觀察到的 T-0099 產品缺陷。

1. **P1｜路徑別名**：只拒絕 `/`、`C:/`，卻接受 `C:foo`；或化簡掉 `app.py/`；或在 `App.py`、`app.py` 並存時替 `APP.py` 任選其一。R1／R3 未守住。補三種實際存在檔案的案例，分別要求 AF1、AF3、「不在」；另探測大小寫及 Unicode 正規化特性（P:30,36,38；M:49–51）。
2. **P1｜hook 漏觸發**：只暫存 `platform/challenge` 等新上層連結、沒有題目檔，commit 成功。H1 補四種上層連結「單獨暫存」的真實 commit，要求在讀取連結後方之前拒絕（P:43；M:66）。
3. **P1｜keygen 使用舊產物**：只在 cache hit 前查 `app`，非法 `flag` 仍走 `[skip]`。K1 補「合法 app、越界或連結 flag、模組較新」，要求結束碼 1、產物逐位元組不變（P:46；`scripts/challenge-keygen.ts:615–625,659–666`）。
4. **P1｜規則分岔**：`sourceRef` 正確，但入口複製判斷，或其中一個入口的 `flag` 仍用舊路徑；U1 目前只列 `app`。補三入口的 `flag` 連結、越界 FIFO 與大小寫案例，並在 code review 核對三者確實呼叫同一函式（P:18,40–47）。
5. **P1｜讀取仍等待**：採 TQ20-A 時，一般附檔 FIFO 仍會卡住；即使先 `lstat`，檢查後換成 FIFO 仍可能卡住。採 B 後補 A1／K1／H1 的子行程時限案例；換檔競態維持 TB1 的明示排除，不得用靜態 FIFO 測試宣稱普遍「永不等待」（P:29,64；M:32；T:395）。
6. **P2｜過度阻擋靶場入口**：把「往上多看兩層」實作成檢查靶場根目錄本身，會拒絕老師經連結資料夾開啟的正常靶場。V3 補「根目錄是連結、`platform/` 內沒有連結」的正面案例（P:22,42；T:472）。

### 規格與計畫要改的地方

- **T:33,68,467,471（source files、D21、N45、N49）**補：「缺檔維持既有結果；存在的 `app`／`flag` 必須在自己的 `src/` 內指向唯一一般檔案。絕對或 drive-qualified 路徑、化簡後以 `..` 走出 `src/`、反斜線、從 `src` 起的連結、大小寫別名及非一般檔案，在讀取及 keygen 新舊判斷前由同一函式拒絕；NFC／NFD 別名以磁碟名稱去重。」D21 刪除「算兩次」的現況敘述；N45 改為拒絕但不交給 git／內容分析。
- **T:54,455,472（D7、N33、N50）**補：「檢查的上界是靶場內的 `platform`，不包含靶場根目錄的連結；hook 即使只暫存新的上層連結、沒有題目檔，也須觸發並在讀取後方前拒絕。」同步移除 N33 稱這些上層連結不被命名的舊限制。
- **T:395,473（TB1、N51）**補：「驗證、獨立分析、單跑 L2、keygen 與 hook 在讀取前辨識會讀的非一般檔案；採 TQ20-B 後，一般附檔亦須是一般檔案。分析只為選用標題查看的非一般說明頁不讀取，改用 slug；驗證則以 IR1 拒絕。」另明寫檢查後換檔與硬連結仍在 TB1 外。
- **T:196–214、Q:67–84**加入上表全文、AF 的判斷優先序、唯一候選條件及占位值跳脫形式。**P:23,27,30,36–48,64**補上述案例、受污染的 `HOME`／`XDG_CONFIG_HOME`／git 設定反例與檔案系統探測；`create:translation` 已由 `isMissing()` 先拒絕 FIFO，並非因為後呼叫的 `checkBrief`（`scripts/create-translation.ts:94–100,167–185`）。
- 同步改雙語正文與已知限制（`spec.en.md:93,129,135,163–165`；`spec.zh-TW.md:62,93,99,124–126`），以及票檔仍寫 revision 9 的第 13 行。D152 的停止順序沿用，無須改寫。循環連結、直接單跑 `docs:build`、競態與硬連結保留為明確範圍外事項。

這份 test plan **補妥上述案例、N50 的 hook 觸發、訊息與雙語規格後可以定案**；首個測試前仍須依 `docs/agents/workflow.md:100–103,123–127` 完成使用者對測試表及變更規格的核准。