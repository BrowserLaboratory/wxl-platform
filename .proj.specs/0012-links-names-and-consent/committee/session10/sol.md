> 委員會第十次會議的紀錄，逐字收錄，只把委員工作副本的暫存路徑換成相對於 repository 根目錄的路徑。提問見 [`T-0094-questions-2.md`](../../review/T-0094-questions-2.md)。neon 因配額用完缺席。

以下是唯讀審查；「做到」指測試計畫已有可觀察案例，並非產品程式或測試已通過。行號代號：**Q**＝[問題檔](.proj.specs/0012-links-names-and-consent/review/T-0094-questions-2.md)、**D9**＝[第九次決議](.proj.specs/0012-links-names-and-consent/committee/session9/decision-9.md)、**T**＝[T-0094 票檔](.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md)、**TR**＝[0012 追溯表](.proj.specs/0012-links-names-and-consent/traceability.md)、**R6**＝[第 6 版自審](.proj.specs/0012-links-names-and-consent/review/disposition-revision-6.md)、**R7**＝[0007 追溯表](.proj.specs/0007-gh-pages-range-fixes/traceability.md)。

### TQ9

- **票**：A。
- **理由**：老師把 `dist` 或 `logs` 移出 index、保留磁碟上的唯一副本時，刪除的 commit 應能通過；被忽略的暫存檔也不該阻止整題下架。這會修正 0007 刪除流程中「磁碟殘留卻被驗證」的行為，同時仍須保留孤兒說明頁的拒絕。實作需查 hook 當下使用的 index，並為不在 repository 的 `runLintStaged` 測試注入查詢；真 commit 測試還要涵蓋反向狀態。
- **證據**：Q:7–21；T:89；TR:449；R7:421、435、457；[hook:588–596](scripts/pre-commit.sh:588)、[lint:78–95](scripts/challenge-lint-staged.ts:78)。
- **反對其他選項的最強理由**：B 讓相同的 index 移除動作依名稱而有不同結果，仍擋住被忽略檔案殘留的下架；C 要老師刪除可能只有一份的資料夾。
- **題目有沒有錯漏**：有，一般題目目前會同時印 `(removed)` 和 `✓`，問題表只列前者，且未列 index 尚有檔案、磁碟已無檔案的反向測試（[量測:179–182](.proj.specs/0012-links-names-and-consent/review/measure-T-0094.md:179)、[lint:151–156](scripts/challenge-lint-staged.ts:151)）。

**A 的索引範圍**應看 `platform/challenge/<slug>/` 內所有檔案、語系清單中每個 `platform/<L>/challenge/<slug>/index.md`，也要辨認這兩種資料夾路徑本身若在 index 中成為連結的情形；不能把 `.archive/challenge/<slug>/` 算作仍在架上的題目。只要任一有效路徑仍在 index，就不能因磁碟上不存在而印 `(removed)`：hook 應驗證還原出的 staged 內容，還原失敗則拒絕，避免反向漏擋（Q:18；TR:421、449；R7:110、435、457；[hook:513–580](scripts/pre-commit.sh:513)）。

### TQ10(a)

- **票**：A。
- **理由**：老師只把已追蹤的來源檔改成連結時，目前 commit 不會驗證該題，D7 的連結檢查因此有缺口。只把宣告樹的 `T` 送驗，能保留 0007 H24 對說明頁 `T` 的既有結果；須改 hook 檔頭及 0007 的通用敘述，增加一次 `git diff`，並測新增指令失敗、單獨 `T`、`T+M` 與說明頁 `T`。
- **證據**：Q:29–42；T:110；TR:54、449；R7:288、442；[hook:29–32、588–596](scripts/pre-commit.sh:29)。
- **反對其他選項的最強理由**：B 會推翻 H24 並擴大既有 hook 契約的改動；C 讓單獨的來源檔型別變更繼續繞過 D7。
- **題目有沒有錯漏**：無。

### TQ10(b)

- **票**：A；若要改 keygen，另開票。
- **理由**：老師會在 `challenge:validate` 看到連結問題，但直接執行 `pnpm dev` 或 `pnpm build` 仍可能把連結外的檔案打包；TB1 已明列這個邊界。A 把驗證用的 `lstat` 走訪與 keygen 現行掃描分開描述，不改 0007 hook 契約，實作與測試集中在用詞及驗證走訪。B 會改變建置結果、可能使共用檔案的靶場缺檔，且超出本版明列的範圍。
- **證據**：Q:44–50；TR:33、389；[掃描:65–105](scripts/challenge-utils.ts:65)、[keygen:650–657](scripts/challenge-keygen.ts:650)、[spec:155–163](.proj.specs/0012-links-names-and-consent/spec.en.md:155)。
- **反對其他選項的最強理由**：B 雖能縮小直接建置時的風險，卻是另一項產品行為變更，不能只靠修正「來源檔」定義順帶導入。
- **題目有沒有錯漏**：有，定義實際寫在 TR:33，而非 `GLOSSARY.md`；且未說明不跟隨連結時，`venv/` 等僅限資料夾的排除規則如何符合 N44（[掃描:11–19、34–35](scripts/challenge-utils.ts:11)、[排除解析:116–120、161–165](scripts/fsignore.ts:116)、TR:460）。

### 修訂後的計畫有沒有照第九次決議做到

**測試計畫的六類修正**（D9:30–62）：

1. **部分做到**：N43、N34、N33、N15、N16、N21 與 P8a 已有具體案例或第 8 階段出口；但 N39 的解析失敗案例未斷言仍使用內建排除，N32 的 GI4 案例也未逐一涵蓋 N22 的輸出超限、`EPIPE` 等失敗（T:84、98–102、107–109、132；TR:438、448、455）。
2. **做到**：G6t 明列三個從命令列執行、未注入的指令，具備會留痕的對照組及兩次 `-c core.fsmonitor=false` 斷言；G8a 用 FIFO 觀察連結後的檔案未被開啟，P8a 與 G4b／G4c 補了反例，W1／W2 依決議等本次表決（T:84、89、99–100、104、106、110）。
3. **做到**：真 git、真子行程、兩份 index、非 Apple 警語、可注入時限，以及 `create:translation` 不寫入的案例均已列出（T:68、98–104、107）。
4. **做到**：計畫明定每個使用真 git 的案例都用 `isolatedEnv` 和適用的 `GIT_CEILING_DIRECTORIES`，並處理 G6 的命令環境、G8b 的預設回答及上游限定案例（T:101–103、107、111、124–126）。
5. **做到**：Windows 的真 `git.exe` 案例、child 略過清單、未驗證清單，以及只執行新測試檔的 CI 步驟均已寫入（T:96、102、111、128–130）。
6. **做到**：開頭已精確區分既有斷言與其他測試編修，也說明新增拒絕檢查不刪除靶場檔案、打包仍會處理 create-wxl 的 `dist/`（T:56）。

**票檔與 spec 的五處同步**（D9:64–70）：

1. **做到**：Files 加入 `challenge-lint-staged.ts`，S2 保留並改列新增案例（T:22–25、108）。
2. **做到**：N45 的內容分析後半已明交 T-0096 的 Notes，分段表亦記錄（T:39、188；[T-0096:38](.proj.tickets/0012-links-names-and-consent/T-0096-gate-and-hook-agree.md:38)；[tickets.md:50](.proj.specs/0012-links-names-and-consent/tickets.md:50)）。
3. **做到**：「Which git」、判定表、GI2–GI4、相關 N 列及覆寫表均已更新或標明待本次決議（TR:144–162、210–212、370、382、435、438、449、459）。
4. **部分做到**：來源檔定義已揭露矛盾並標 TQ10(b) 待決，但仍把「keygen 自己的掃描」與 `lstat` 走訪寫成同一件事（TR:33；T:105）。
5. **部分做到**：票檔已明寫讀取 `src/` 前先預檢連結、結果在 `structure` 後顯示；spec 則只寫不讀取連結及顯示順序，尚未明寫預檢時序（T:106；TR:54、212）。

### 第 6 版沒有經過對抗式審查的內容

- **#3 強制結束**：R6:9 以「git 只讀」推定 `SIGKILL` 不留半套狀態，但子行程仍握著 pipe 時能否準時返回尚未在 Windows 驗證，應再核對程序樹與逾時承諾（T:99、130）。
- **#9 index 中的連結**：R6:15 已把 N33 改成依 index 判斷，卻仍有單獨 `T` 不觸發驗證及移出 index 的待決邊界，表決後應連同 0007 H24 重新審讀（Q:18、31–40；R7:442）。
- **#11 N45 分工**：R6:17 認為 T-0096 的 Notes 足以接手，但 AC-6 仍標為 T-0094 關閉；若只依該勾選結案，內容分析的後半可能尚未實作與測試（T:33；[tickets.md:50、64](.proj.specs/0012-links-names-and-consent/tickets.md:50)）。

### 其他

- G8a 只有第一個 FIFO 案例明寫「獨立子行程、10 秒內結束」；其餘 FIFO 案例也應明列同一觀察上限，避免讀取回歸時讓測試卡住（T:106）。