> 委員會紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴（含 `file://` 連結）換成 repository 的相對路徑；這一份沒有出現。

# Epic 0012 設計委員意見書

### G1
- **選擇**：新選項 C：F2～F6 留在同一份 spec，新增 G3 為第六張票。
- **理由**：五張原票分別處理老師建立題目、設定靶場及檢查題目的缺口，共用一份 spec 才能審查交界。G3 改的是「哪些文字算詞彙表語料」的規則，硬塞進 F2 的題目 slug 工作會使驗收失焦。老師的首次 CI 問題也值得獨立交付。
- **證據**：`.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:22-29,79-85`；`tests/unit/site/glossary.test.ts:316-340`。
- **信心**：中
- **反對其他選項的最強理由**：A 未替已移入 0012 的 G3 安排交付；B 讓 F5、F6 的已知矛盾另等一輪規格與審查。
- **這題的材料有沒有錯或漏**：有。原材料只有五票的範圍選項，尚未計入後加的 G3（`stage-1-input.md:79-85`）。

### G2
- **選擇**：B，維持 OQ-034 開放。
- **理由**：檢查 flag 是否洩漏到宣告或說明頁，對學生有實際影響，但它需要決定比對範圍與失敗條件。F5 處理的是終端機輸出；趁修改同一支程式加入新檢查，會增加老師遇到新拒絕訊息時的判讀負擔，也擴大這次審查。
- **證據**：`.proj.specs/OPEN-QUESTIONS.md:1398-1412`；`scripts/challenge-validate.ts:124-142`。
- **信心**：高
- **反對其他選項的最強理由**：A 以檔案重疊作為納入理由，卻尚未回答 flag 比對規則；老師可能在這次修正後才發現題目新增一道失敗關卡。
- **這題的材料有沒有錯或漏**：無。

### F2-1
- **選擇**：C；建立前檢查宣告與說明頁的預定路徑，Git 無法回答時明確停止。
- **理由**：只擋 `dist`，老師仍能建立本機檢查通過、卻沒有進入 commit 的 `coverage` 題目。詢問 Git 能涵蓋老師自行新增的忽略規則；代價是建立流程依賴 Git，且要清楚處理指令失敗。專案已有可參照的 `check-ignore --no-index` 處理方式。
- **證據**：`.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md:10-23,24-93`；`create-wxl/src/git-named.mjs:19-42`。
- **信心**：中
- **反對其他選項的最強理由**：A、B 會漏掉老師自己的忽略規則；D 不能補救尚未更新 `.gitignore` 的既有靶場。
- **這題的材料有沒有錯或漏**：有。建立時會產生宣告及語系說明頁兩棵路徑，忽略檢查不能只問宣告（`scripts/create-challenge.ts:147-170`）。

### F2-2
- **選擇**：B。
- **理由**：對舊題目只在新建入口設限，學生已拿到的連結仍會指向不存在的頁面。檢查、產生轉址及建置應指出 `dist` 題目並要求老師改名；這會讓原本綠燈的靶場停下，但正好揭露原本被藏起來的故障。
- **證據**：`.vitepress/source-layout.ts:12-19`；`.vitepress/pageList.ts:55-75`；`scripts/generate-redirects.ts:282-299`。
- **信心**：高
- **反對其他選項的最強理由**：A 只保護新題目，無法修復既有靶場「檢查成功、頁面缺席」的承諾落差。
- **這題的材料有沒有錯或漏**：有。現行版面走訪先略過 `dist`，實作 B 必須在略過之前偵測題目資料夾，不能只在既有檢查末端補訊息（`.vitepress/source-layout.ts:83-110`）。

### F2-3
- **選擇**：B；保留語法正規表示式，另設共用的題目名稱可用性檢查。
- **理由**：`dist` 是保留名稱，其他名稱是否被忽略又取決於靶場的 Git 規則，都不是 kebab-case 語法本身。分開後老師可收到具體原因；維護代價是逐一接上建立、翻譯、驗證及建置入口，並測試每個入口。
- **證據**：`.vitepress/challenge/shortLink.ts:94-95,129-143`；`scripts/create-challenge.ts:115-125`；`scripts/create-translation.ts:47-58`。
- **信心**：高
- **反對其他選項的最強理由**：A 的「一處生效」不成立：`challenge:validate` 未使用 `SLUG_GRAMMAR`，瀏覽器的 short 模式也不檢查 slug。
- **這題的材料有沒有錯或漏**：有。A 所述的涵蓋範圍過大；上述兩個未涵蓋入口可見 `scripts/challenge-validate.ts:373-380` 與 `.vitepress/challenge/shortLink.ts:137-143`。

### F3-1
- **選擇**：B，預先檢查這次執行實際會讀或改的每個路徑及其父資料夾。
- **理由**：老師把 README 或設定檔做成連結時，現行 A 模式也可能讀取靶場外內容，再以一般檔案取代連結。只修首頁無法兌現 ADR-0011；完整預查會增加路徑盤點及 B 模式的工作量，卻能在第一筆寫入前說清楚拒絕原因。
- **證據**：`docs/adr/0011-cannot-tell-means-refuse.md:10-13,35-40`；`scripts/fork-init.ts:1266-1287,1491-1518`；`reproductions.md:96-189`。
- **信心**：高
- **反對其他選項的最強理由**：A 留下已重現的其他直接讀寫路徑，老師仍可能把外部內容帶進靶場。
- **這題的材料有沒有錯或漏**：無；材料已將 `package.json` 外部內容的繼承標成推論。

### F3-2
- **選擇**：A，相關 hook 執行時先拒絕連結。
- **理由**：目前 hook 直接把產生結果 `cp` 到 `_redirects`，老師可能因此覆寫連結指向的外部檔案。先檢查 `_redirects` 與 `platform/public` 的狀態，再進行暫存或寫入，會讓老師自行處理連結；commit 暫時停下是可見且可補救的代價。
- **證據**：`scripts/pre-commit.sh:604-609`；`scripts/generate-redirects.ts:389-402`；`.proj.specs/0011-choosing-the-primary-locale/review/chain-analysis.md:44-48`。
- **信心**：高
- **反對其他選項的最強理由**：B 悄悄取代老師放的連結，不能表示老師同意改變檔案結構。
- **這題的材料有沒有錯或漏**：有。「遇到連結就拒絕 commit」須界定為會執行此 hook 流程的 commit；不相關的 staged 變更目前會提早結束（`scripts/pre-commit.sh:115-130`）。

### F3-3
- **選擇**：A，預覽與執行使用各自準確的句子及動作清單。
- **理由**：老師決定是否執行時，必須一眼分清「將改寫」與「將刪除」。只在檔名旁加 `(delete)`，仍留下 `removed` 等已完成語氣；A 需要擴充結果資料與字串測試，但能讓正式執行前的同意對準實際動作。
- **證據**：`scripts/fork-init.ts:1840-1852,1925-1941,2010-2014`；`.agents/skills/wxl-fork-init/SKILL.md:120-139`。
- **信心**：高
- **反對其他選項的最強理由**：B 保留錯誤時態，老師可能把 dry-run 的刪除警告讀成已經刪除。
- **這題的材料有沒有錯或漏**：有。預覽清單標題 `Changed files:` 也需改，問題描述只特別點出 `removed`（`scripts/fork-init.ts:2010-2014`）。

### F3-4
- **選擇**：B，改成不推測檔案由誰修改的提醒；有可靠的未追蹤清單時另列線索。
- **理由**：hook 只比對 HEAD、index、工作目錄及預期內容的 blob，無法從不同內容推定「老師手改」。實測中，被忽略的題目已讓它對老師說 `replaced your version`。中性句子較少診斷資訊，卻不會誤指責老師；真正可確認的未追蹤項目仍可另行提示。
- **證據**：`scripts/pre-commit.sh:612-622`；`.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md:85-93`。
- **信心**：高
- **反對其他選項的最強理由**：A 要求可靠區分原因，但相同的 blob 狀態可能有不同來歷；只憑現有比較會再次猜錯。
- **這題的材料有沒有錯或漏**：有。A 所說的「能分辨」尚無資料來源；現行判斷只有 blob 比較（`scripts/pre-commit.sh:612-622`）。

### F4-1
- **選擇**：A，讓 agent 協助 B 模式換主語系，沿用逐次列清單與同意的關卡。
- **理由**：選 rebrand 的老師仍需要同樣的說明頁，不能因模式不同就突然得自行完成整段流程。代價是 B 模式不能把 `--primary-locale` 交給 CLI，skill 必須清楚規定誰編輯 `range.json` 的哪個 key，並對該寫入取得同意與實際驗證。
- **證據**：`.agents/skills/wxl-fork-init/SKILL.md:49-83,118`；`scripts/fork-init.ts:391-405`；`docs/adr/0010-stage-8-harness-by-surface.md:22-33`。
- **信心**：中
- **反對其他選項的最強理由**：B 把最容易漏補說明頁的步驟交還老師，削弱 skill 協助建立及升級靶場的用途。
- **這題的材料有沒有錯或漏**：有。A 不能只是複製 A 模式問題文字；B 模式的 `range.json` 仍需另外界定編輯者與同意時點（`.agents/skills/wxl-fork-init/SKILL.md:118`）。

### F4-2
- **選擇**：A，單獨詢問是否讀過並接受換主語系的代價。
- **理由**：老師選 `en` 只表示選了語系，不能證明讀過既有題目與連結會受什麼影響。多一次停頓有成本，但可避免 agent 代老師宣告接受；拒絕時仍能選 `none`。這項建議依現有執行紀錄中的措辭問題，不把它當成老師實際未閱讀的證據。
- **證據**：`.agents/skills/wxl-fork-init/SKILL.md:61-65`；`.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md:66-69`。
- **信心**：中
- **反對其他選項的最強理由**：B 只能刪掉 agent 的推定語句，無法記錄老師是否接受這項具體代價。
- **這題的材料有沒有錯或漏**：有。材料寫 37 次中有 11 次；已提交的執行報告在該項僅逐次列出「至少 9 次」，11 次的盤點依據仍需附上（`stage-1-input.md:175`；`skill-run-T-0091.md:66-69`）。

### F4-3
- **選擇**：新選項 C：A、B 兩模式凡可能未經同意寫入或刪除的關卡，各至少跑 10 次；其他分支至少一次。
- **理由**：B 模式除了補頁、刪頁，正式執行 `fork:init` 也會改檔，不能只跑一次。舊 A 模式報告中的補頁、刪頁及正式執行分別只跑 2、3、3 次；本次應依已定的同意風險門檻補足。成本是更多獨立 session 與判讀時間，但結果才足以支撐兩種模式的敘述。
- **證據**：`docs/adr/0010-stage-8-harness-by-surface.md:22-33`；`.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md:44-49,62-64`。
- **信心**：高
- **反對其他選項的最強理由**：A、B 都只明列 B 模式補頁與刪頁各 10 次，漏了 B 模式正式執行的寫入關卡。
- **這題的材料有沒有錯或漏**：有。選項未把 `run`／`stop` 算作同意關卡，且 A 模式舊紀錄並非三題各已達 10 次（`.agents/skills/wxl-fork-init/SKILL.md:120-145`；`skill-run-T-0091.md:44-49`）。

### F5-1
- **選擇**：新選項 C：跳脫 C0、DEL、C1，以及明列的雙向控制字元與零寬空白；保留組合 emoji 所需的 ZWJ／ZWNJ。
- **理由**：老師若在終端機看到被雙向字元重排的路徑，可能找錯檔案；只處理傳統控制字元不足。全面跳脫格式字元又會破壞正常名稱中的組合 emoji。明列碼位需要維護清單與測試，但能把可讀性代價限制在會造成混淆的字元。
- **證據**：`.vitepress/layout-error.ts:16-18,26-42`；`tests/unit/site/redirects.test.ts:993-999`。
- **信心**：中
- **反對其他選項的最強理由**：A 留下 U+202E 這類重排字元；B 的全面格式字元規則會把正常組合字元也顯示成代碼。
- **這題的材料有沒有錯或漏**：有。草稿「沒有控制字元就一字不變」與新增跳脫 U+202E 衝突；現有測試還明定它原樣輸出（`stage-1-input.md:229,235`；`tests/unit/site/redirects.test.ts:993-999`）。

### F5-2
- **選擇**：A，在每個輸出處對來自檔案的值呼叫共用跳脫函式。
- **理由**：老師需要保留工具自己的換行與訊息結構，才能讀懂錯誤。最後一關才處理整段輸出，必須再辨認哪些字元是工具格式、哪些來自檔案；逐值處理較可測，但要盤點並守住每個出口。
- **證據**：`.vitepress/layout-error.ts:26-42`；`scripts/challenge-validate.ts:137-142`；`scripts/create-translation.ts:151-153`。
- **信心**：中
- **反對其他選項的最強理由**：B 若直接跳脫整段訊息，會連工具自己的換行一起改掉；另建可信與不可信片段的標記系統，維護成本更高。
- **這題的材料有沒有錯或漏**：有。草稿要求 `jsonValue` 與 `jsonStringifyEscaped` 對「同樣輸入」相同，但兩者對非字串分別使用 `String()` 與 `JSON.stringify()`；應限定比較字串輸入（`create-wxl/src/text.mjs:36-78`；`stage-1-input.md:228`）。

### F5-3
- **選擇**：A，以 `logLevel: 'error'` 抑制 YAML 套件直接印出的警告。
- **理由**：原樣印出的那一行會繞過工具自己的逐值跳脫。老師仍應看見工具整理後的檔案錯誤；目前嚴格解析器已把 `doc.warnings` 當成失敗，無須讓套件再印一份未處理的原文。代價是逐一確認各解析入口仍會保留應報的錯誤。
- **證據**：`scripts/challenge-validate.ts:78-83`；`scripts/fork-init.ts:805-810`；`.proj.specs/0011-choosing-the-primary-locale/review/security-T-0087.md:346-349`。
- **信心**：中
- **反對其他選項的最強理由**：B 需要攔接並重排套件警告，容易和工具本身的錯誤處理分岔。
- **這題的材料有沒有錯或漏**：有。應區分「抑制套件直接輸出」與「吞掉解析診斷」；後者會改變現行拒絕行為（`scripts/challenge-validate.ts:80-83`）。

### F6-1
- **選擇**：A，內容分析有警告時 L2 失敗並印出原因。
- **理由**：老師在 verify 看見 L2 通過，卻在 commit 被同一個警告擋住，無法據此安排修題。讓 L2 提早給出與 hook 相同的結論最清楚；代價是既有題目可能由通過轉為失敗，必須核對警告規則是否與其他驗證規則一致。
- **證據**：`scripts/challenge-verify.ts:312-343`；`scripts/challenge-lint-staged.ts:106-115`；`.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md:191-224`。
- **信心**：高
- **反對其他選項的最強理由**：B 保留「通過卻不能 commit」；C 讓 hook 放行其原本刻意阻擋的內容。
- **這題的材料有沒有錯或漏**：有。分析器的 flag 格式規則區分大小寫，完整驗證器的規則不區分；採 A 前須決定以哪一條為準（`scripts/challenge-analyze.ts:57,229-238`；`scripts/challenge-source-display.ts:40-50`）。

### F6-2
- **選擇**：A，移除 Flask 樣板最後的啟動區塊。
- **理由**：樣板的固定 `0.0.0.0` 使老師新建題目第一次 commit 就失敗。瀏覽器執行環境另有 WSGI／ASGI 橋接，移除本機啟動區塊合理；但程式會執行整份 `appCode`，因此仍須在 Browser 面板實測，不能只憑閱讀宣稱無影響。
- **證據**：`scripts/create-challenge.ts:175-207`；`.vitepress/theme/composables/usePythonRuntime.ts:180-212`；`reproductions.md:195-223`。
- **信心**：中
- **反對其他選項的最強理由**：B 放寬分析規則，可能同時放過老師在題目程式中真正寫死的位址。
- **這題的材料有沒有錯或漏**：無；材料已把「用不到」標為推論，並要求瀏覽器驗證。

### G3
- **選擇**：A；只從語料檢查中排除首頁的網站名稱欄位，不排除整份首頁或同字的其他正文。
- **理由**：名稱由老師填入，剛好與詞彙表的新造詞相同，不代表專案已在文字中採用該詞。精確排除 `hero.name` 可保留其他首頁文案的檢查；代價是 `fork:init` 日後增加名稱寫入位置時，測試與詞彙表的語料說明要一起更新。
- **證據**：`scripts/fork-init.ts:1574-1593,1615-1661`；`tests/unit/site/glossary.test.ts:161-184,329-340`；`GLOSSARY.md:17-24`。
- **信心**：高
- **反對其他選項的最強理由**：B 限制老師取名且不能處理手動改名；C 讓第一次 CI 以誤導性的詞彙表訊息失敗。
- **這題的材料有沒有錯或漏**：有。`--site-name` 也寫入 `.vitepress/config.mts`，但目前語料測試不讀該檔；本機重現檔也尚無 G3 的輸出可獨立核對「1 失敗、336 通過」（`tests/unit/site/glossary.test.ts:161-184`；`reproductions.md:5,96,191,226`）。

### P1
- **選擇**：調整。五票採 F2 → F3 → F5 → F4；F6 在 F2、F5 後可與 F4 並行。G3 獨立排入發布前，並保留 T-0092 的發布前安排。
- **理由**：F5 會改 `fork:init` 的輸出，F4 的 skill 預覽及執行驗證應對準最終輸出；F4 文字可先準備，正式驗證等 F5 落地。既有決定是原先前四張 F2～F5 在下一次發布前，F4 其實是其中第三張；發布點應是這四張及 G3、T-0092 完成之後，F6 可留待其後。
- **證據**：`.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:12,49-77`；`.agents/skills/wxl-fork-init/SKILL.md:120-145`；`.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md:9-14,92`。
- **信心**：中
- **反對其他選項的最強理由**：照原順序讓 F4 與 F5 並行，可能使已驗證的 skill 描述落後於 CLI 輸出；單以「F4 已落地」作發布條件，沒有保證 F5 已完成。
- **這題的材料有沒有錯或漏**：有。`stage-1-input.md:12` 的「前四張發布前」與 `:84` 的「F4 落地後可發布」不等價；`:49-59` 也尚未替 G3 排程。

## 整體意見

寫 spec 前，另有五個界線值得決定：

1. **既有但未追蹤的忽略題目如何揭露。** 建立入口修好後，舊資料夾仍可能只存在老師本機；hook 的轉址規則刻意只看 index。證據：`scripts/pre-commit.sh:40-47`、`scripts/generate-redirects.ts:252-260`。
2. **語料是否也排除老師撰寫的題目正文。** G3 只處理網站名稱，但測試目前走訪 `platform/` 的所有 Markdown；詞彙表又把題目自己的內容與平台用語分開。證據：`tests/unit/site/glossary.test.ts:161-175`、`GLOSSARY.md:46-47`。
3. **F3 的「拒絕時零寫入」是否只指預查拒絕。** 暫存檔已有內容時目前會先刪除，寫入階段失敗也可能留下先前已改的檔案；兩種情況需要明確承諾。證據：`scripts/fork-init.ts:667-711,1739-1751`。
4. **flag 格式由哪一條規則裁決。** 分析器和驗證器現行正規表示式不同；若警告改為 L2 失敗，老師可能收到互相矛盾的格式結果。證據：`scripts/challenge-analyze.ts:57`、`scripts/challenge-source-display.ts:40-50`。
5. **F2 對 Cloudflare 短連結能宣稱驗證到哪一步。** 本機建置與瀏覽器可證明頁面存在，不能證明主機實際套用 `_redirects`；若驗收要涵蓋學生開短連結，需選相應的主機驗證。證據：`docs/adr/0010-stage-8-harness-by-surface.md:16-22`、`scripts/generate-redirects.ts:427-432`。

**最不確定的三題**：F2-1（沒有 Git 及既有忽略題目的界線）、F4-1（B 模式手動編輯 `range.json` 的同意流程）、F5-1（應列入哪些 Unicode 格式字元）。