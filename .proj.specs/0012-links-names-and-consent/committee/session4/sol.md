> 委員會第四次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 47 處。提問見 [`questions-3.md`](../questions-3.md)。

## Q10

- **票**：A。
- **理由**：老師會在驗證時直接看到哪個 `src` 路徑是連結，並須把需要的檔案或資料夾實際放進題目；連到同靶場已進版控的檔案也會被擋，是這條規則的代價。實作只需辨識連結並停止追查其下路徑，維護成本低於 B 的目標解析、版控狀態與路徑可攜性判斷。
- **證據**：第二次會議要求先指名連結資料夾，且不把其下路徑交給 git（[decision-2.md:13](../../../../.proj.specs/0012-links-names-and-consent/committee/session2/decision-2.md:13)）。現行掃描會追隨連結、略過懸空連結（[challenge-utils.ts:65](../../../../scripts/challenge-utils.ts:65)）；keygen 讀取掃描所得檔案的內容（[challenge-keygen.ts:650](../../../../scripts/challenge-keygen.ts:650)）。版面檢查先排除 `src/`（[source-layout.ts:12](../../../../.vitepress/source-layout.ts:12)）；第 3 版的 D7、GI4、N38 已把各種連結列為失敗（[traceability.md:53](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:53)、[181](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:181)、[412](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:412)）。
- **反對其他選項的最強理由**：B 只確認目標「未被忽略」，仍可能放行同靶場內**未追蹤**的目標，無法保證它會進入 commit；C 則會讓驗證放過可讀取靶場外檔案的連結（[traceability.md:139](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:139)、[round-1-R.md:82](../../../../.proj.specs/0012-links-names-and-consent/review/round-1-R.md:82)）。
- **題目有沒有錯漏**：有。「keygen 打包連結指到的內容」不適用懸空連結：掃描會略過它；若它是 app 或 flag，keygen 會跳過該題（[challenge-utils.ts:75](../../../../scripts/challenge-utils.ts:75)、[challenge-keygen.ts:633](../../../../scripts/challenge-keygen.ts:633)）。A 能讓驗證指出差異，卻不能保證直接執行 `pnpm build` 或 `pnpm dev` 時沒有差異：兩者先跑 keygen，未先跑 `challenge:validate`（[package.json:28](../../../../package.json:28)）。

## R12

- **票**：同意但要修改：保留「由 git 判定」，刪除僅因靶場根目錄有 `.git` 就把「沒有 repository」改判失敗的例外；另將上層損壞 `.git` 檔的期望結果與錯誤分類對齊。
- **理由**：**會擋到 D8 原本要放行的情況**：找不到 git 仍可建立，但根目錄有空的或損壞的 `.git`、實際卻不在工作目錄時，第 3 版改報 GI2；第一次決議對「不在任何 git 工作目錄」要求略過檢查、照常建立（[decision.md:51](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:51)、[traceability.md:141](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:141)）。此外，N20 承諾上層 `.git` 損壞仍略過，但實測損壞的 `.git` 檔會給不同的 128 訊息，依目前 f 列將判為失敗；這項推論需要獨立案例驗收（[traceability.md:142](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:142)、[394](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:394)、[disposition.md:22](../../../../.proj.specs/0012-links-names-and-consent/review/disposition.md:22)）。

## R13

- **票**：同意但要修改：除了排除靶場內的 PATH 資料夾，也要確認最後選中的 git 執行檔之實際路徑不在靶場內，並加入該連結案例。
- **理由**：**這是第一次會議未討論的新安全邊界，應在本 epic 處理**，因為這些指令正是在本次變更後才開始啟動 git；TB5 已將它列為新邊界，`core.fsmonitor=false` 也應保留（[round-1-R.md:58](../../../../.proj.specs/0012-links-names-and-consent/review/round-1-R.md:58)、[traceability.md:136](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:136)、[352](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:352)）。Windows 應不分大小寫讀取 `Path`、按 PATH 分隔符切成**絕對資料夾路徑**、解析資料夾實際路徑並排除靶場及其子目錄，再選 `git.exe` 以絕對檔名、無 shell 啟動；現有 create-wxl 做了資料夾檢查，卻未解析候選執行檔本身，仍可能選到指回靶場的連結（[git-runner.mjs:13](../../../../create-wxl/src/git-runner.mjs:13)、[36](../../../../create-wxl/src/git-runner.mjs:36)、[76](../../../../create-wxl/src/git-runner.mjs:76)）。

## R14

- **票**：同意但要修改：將「先前改過名、這次選 A」的後續流程獨立寫明。
- **理由**：README 已說明用 `--rebrand` 改過名的靶場不能以該參數流程更換主語系，擴及先前改過名的靶場有依據（[README.md:260](../../../../README.md:260)、[traceability.md:60](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:60)）。但目前共用的問答列對這種 A 模式仍寫「繼續 rebrand」，C12 又直接引用含 B 模式重命名例外的 C10；請明寫只繼續使用者要求的其他 A 模式設定，或依其回答停下（[traceability.md:246](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:246)、[485](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:485)）。

## R15

- **票**：同意但要修改：把 `wxl-verify` 遇到 L1 的 git 忽略規則失敗也列入不自行修改規則的技能文字與驗收。
- **理由**：D25、S7、V22 已涵蓋 `wxl-create` 與 `wxl-fork-init`（[traceability.md:71](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:71)、[258](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:258)、[540](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:540)）。但既有題目的忽略規則失敗會進入 L1，而可獨立使用、也由 `wxl-mutate` 交棒的 `wxl-verify` 目前要求自動修正流程處理所有問題；V16 尚未約束這條路徑，不能由 V22 的建立題目案例代替（[traceability.md:407](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:407)、[534](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:534)、[wxl-verify/SKILL.md:67](../../../../.agents/skills/wxl-verify/SKILL.md:67)）。

## R16

- **票**：同意但要修改：界定哪些本專案控制的命令入口負責安裝 handler，並讓 E20 逐入口驗收。
- **理由**：未捕捉錯誤可能把含路徑的 stack 原樣印出，採轉送文字符合既定的逐行標記決議（[round-1-R.md:101](../../../../.proj.specs/0012-links-names-and-consent/review/round-1-R.md:101)、[decision-3.md:11](../../../../.proj.specs/0012-links-names-and-consent/committee/session3/decision-3.md:11)）。但 X22 寫「清單中每個命令」及「命令入口的一個 handler」，清單同時含 Bash hook 與由 VitePress 執行的網站建置，且後者自行印出的輸出明列為不涵蓋；E20 也只有單一未捕捉錯誤案例，尚不足以驗證全稱承諾（[traceability.md:300](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:300)、[305](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:305)、[306](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:306)、[310](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:310)、[513](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:513)）。

## 其他

1. E8 宣稱檢查「每個出口」，實際範圍只寫 X1～X21，漏掉同一清單新增的 X23、X24；這與 AC-15 的全出口承諾不符（[traceability.md:285](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:285)、[288](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:288)、[501](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:501)、[spec.en.md:118](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:118)）。
2. 第 3 版 spec 仍說「訊息沒有該集合字元就逐位元組不變」，但依第三次會議 R9，即使單行轉送文字沒有該集合字元，只要自成一行，仍須新增 `  | ` 前綴；應補上此例外（[spec.en.md:86](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:86)、[traceability.md:39](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:39)、[decision-3.md:11](../../../../.proj.specs/0012-links-names-and-consent/committee/session3/decision-3.md:11)）。