> 委員會紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴（含 `file://` 連結）換成 repository 的相對路徑，這一份共 119 處。

# Epic 0012 設計委員會第一輪意見書

### G1
- **選擇**：**B**（epic 0012 只收 F2～F4，並納入 G3；F5、F6 另開 epic 0013）
- **理由**：老師急需拿到 epic 0011 主語系工具與 F2～F4 的防呆修復，不該為了尚未設計的終端機跳脫與 verify 規則而延後發布。依交付模型，一個 epic 結束才跑跨票串連分析並交付，在 F4 落地後「期中發布」會讓 F2～F4 跳過收尾串連分析就上 npm，且 F5 改動 `fork-init.ts` 與 `generate-redirects.ts` 後又立刻使套件雜湊失效。縮小 0012 範圍也能降低第 3 階段兩輪上限內殘留 P0 而被迫拆 epic 的風險。
- **證據**：[docs/agents/workflow.md:6](../../../../docs/agents/workflow.md#L6)、[:72-75](../../../../docs/agents/workflow.md#L72-L75)、[:172-182](../../../../docs/agents/workflow.md#L172-L182)；[create-wxl/src/publish.mjs:136-184](../../../../create-wxl/src/publish.mjs#L136-L184)；[.proj.specs/OPEN-QUESTIONS.md:1632-1635](../../../../.proj.specs/OPEN-QUESTIONS.md#L1632-L1635)
- **信心**：中
- **反對其他選項的最強理由**：選項 A 若等五張全做完會拖慢 0011 發布，若在 F4 後期中發布則違反 epic 結案再交付原則，且緊接著的 F5 馬上重動同一批 `create-wxl` 打包檔。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:73](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L73) 稱 OQ-040 的主要對象是 F5，但 [OPEN-QUESTIONS.md:1632-1635](../../../../.proj.specs/OPEN-QUESTIONS.md#L1632-L1635) 要求的是「每一個內容會進終端機的邊界」，F2 與 F3 的 CLI／hook 邊界已適用，不需綁定 F5 也能在 0012 結案 OQ-040。

### G2
- **選擇**：**B**（OQ-034 維持 open，不併入 0012／F5）
- **理由**：防呆檢查「避免老師把 flag 誤貼進宣告檔或說明頁」是有價值的新功能，但與 F5 的終端機跳脫完全正交。實作上須界定尾端換行處理、巢狀 YAML 純量走訪、跨語系說明頁掃描與白箱提示誤報等新規則，會顯著膨脹第 2、3 階段的規格與審查面積。等後續專門處理出題檢查的 epic 再一併設計，維護代價較低。
- **證據**：[.proj.specs/OPEN-QUESTIONS.md:1389-1421](../../../../.proj.specs/OPEN-QUESTIONS.md#L1389-L1421)；[scripts/challenge-validate.ts:242-270](../../../../scripts/challenge-validate.ts#L242-L270)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 把「防 flag 外洩檢查」硬塞進「終端機跳脫」票裡，破壞單一職責並放大對抗式審查失焦風險。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:74](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L74) 只寫「說明頁裡不小心寫進 flag」，漏了 [OPEN-QUESTIONS.md:1389,1401](../../../../.proj.specs/OPEN-QUESTIONS.md#L1389) 同時涵蓋 `challenge.yaml` 任意深度的純量值。

### G3
- **選擇**：**新選項 D**——將 `tests/unit/site/glossary.test.ts` 的語料與 `_新造詞_` 檢查區塊（或整個檔案）改為 D124 上游專用測試（使用既有的 `upstreamOnlySkipReason` 與 `upstreamOnlyTitle`），在老師靶場與 fork 自動略過並印出理由。
- **理由**：`GLOSSARY.md` 是上游專案自己的領域詞彙治理，老師建靶場時無論替網站命名（如「委託書挑戰賽」）、或日後在自編題目說明頁與文章裡寫到「委託書」「一次嘗試」「展示副本」「單題清除」等 13 個 `_新造詞_`，都不應讓老師的 CI 轉紅。專案早已有 D124 機制讓上游專用規範（如語系完整性測試）在靶場自動略過；套用同一機制只需數行程式，零維護成本，且完全保留上游自身的詞彙表把關。
- **證據**：[tests/unit/site/glossary.test.ts:154-175](../../../../tests/unit/site/glossary.test.ts#L154-L175)、[:308-343](../../../../tests/unit/site/glossary.test.ts#L308-L343)；[tests/__helpers__/upstreamDecision.ts:68-89](../../../../tests/__helpers__/upstreamDecision.ts#L68-L89)；[tests/unit/site/locale-completeness.test.ts:276-288](../../../../tests/unit/site/locale-completeness.test.ts#L276-L288)；[tests/unit/scripts/upstream-guard.test.ts:392-437](../../../../tests/unit/scripts/upstream-guard.test.ts#L392-L437)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 只排除網站名稱位置，老師只要在自編題目說明頁或文章寫到任一 `_新造詞_` 依然會讓 CI 變紅；選項 B 拿上游內部詞彙表去限制老師取名與寫作，既不合理又讓獨立打包的 `fork-init.ts` 難以維護。
- **這題的材料有沒有錯或漏**：有。題目將問題限縮在 `--site-name`，漏掉了 [tests/unit/site/glossary.test.ts:154-166](../../../../tests/unit/site/glossary.test.ts#L154-L166) 走訪整個 `platform/` 底下的所有 `.md`，老師自寫的題目說明頁與文章踩到 13 個 `_新造詞_` 也會同樣變紅，因此選項 A 無法根治。

### F2-1
- **選擇**：**C**（`dist` 以固定規則在所有入口強制拒絕；其餘被 git 忽略的名稱，在 `create:challenge`（以及 `create:translation`）時以 `git check-ignore -v` 檢查並拒絕，無 git 環境時略過 git 檢查並印提示）
- **理由**：`dist` 被 VitePress 與版面檢查無條件略過，必須寫進固定規則。其餘 11 個名稱（以及老師自己加的忽略規則）源於 `.gitignore` 與本機排除規則，用 `git check-ignore -v` 檢查能直接告訴老師是哪個檔案哪一行忽略了它，老師可改名或自行調整規則；同時不會改動上游 `.gitignore`，避免既有靶場下次升級全數觸發 `UP-A13` 手動合併注意項目。
- **證據**：[.vitepress/source-layout.ts:17](../../../../.vitepress/source-layout.ts#L17)；[.vitepress/pageList.ts:7](../../../../.vitepress/pageList.ts#L7)；[.gitignore:9,26,60,66,68,81,95-96,103,122-123,151,164-166](../../../../.gitignore#L164-L166)；[create-wxl/src/messages.mjs:238](../../../../create-wxl/src/messages.mjs#L238)
- **信心**：中
- **反對其他選項的最強理由**：選項 A／B 漏掉或寫死名單，老師自訂的 `.gitignore` 規則與後續新增項目都會失準；選項 D 改動 `.gitignore` 會因 `UP-A13` 讓所有既有靶場升級時必須手動合併，且仍抓不到老師自加的忽略規則。
- **這題的材料有沒有錯或漏**：有。[reproductions.md:11](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md#L11) 只測了 `platform/challenge/<slug>/challenge.yaml`，實作選項 C 時也應一併檢查主語系（或目標語系）說明頁路徑 `platform/<L>/challenge/<slug>/index.md`；另材料未指出選項 D 會觸發升級的 `UP-A13`。

### F2-2
- **選擇**：**B**（建立、翻譯、檢查、產生短連結與建置一律擋下已存在的 `dist` 題目，並在訊息中說明如何改名）
- **理由**：名叫 `dist` 的題目本來就不會被 VitePress 建出頁面，學生拿到的短連結必為 404，而且版面檢查略過 `dist` 也是 X1 讓 `create:translation` 讀穿外部連結的根本成因。只在建立時擋會讓既有或手建的 `dist` 題目繼續發 404 短連結、且無法關閉 X1；在各工具與建置入口一律拒絕並提示改名步驟，才能徹底根治。
- **證據**：[.vitepress/source-layout.ts:17,87](../../../../.vitepress/source-layout.ts#L87)；[.vitepress/config.mts:39](../../../../.vitepress/config.mts#L39)；[scripts/generate-redirects.ts:283-298](../../../../scripts/generate-redirects.ts#L283-L298)；[.proj.specs/0011-choosing-the-primary-locale/review/chain-analysis.md:72-86](../../../../.proj.specs/0011-choosing-the-primary-locale/review/chain-analysis.md#L72-L86)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 無法防止 `create:translation --name dist` 讀穿連結（X1），也無法攔截手建或既有的 `dist` 題目繼續產出 404 短連結。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:97](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L97) 的驗收條件草稿已要求 `create:translation --name dist` 拒絕，與 F2-2 選項 A 矛盾；另 `pnpm docs:build` 只跑 `checkSourceLayout`（[.vitepress/source-layout.ts:87](../../../../.vitepress/source-layout.ts#L87)），該處須對 `challenge/dist` 特別拒絕而非直接 `continue`。

### F2-3
- **選擇**：**B**（保留 `SLUG_GRAMMAR` 為純字元語法正則，在 `.vitepress/challenge/shortLink.ts` 同檔新增共用的保留名清單與檢查函式，由所有 CLI、驗證器、產生器、版面檢查與瀏覽器端 `challengeLink` 呼叫）
- **理由**：`dist` 本身符合 kebab-case 語法，把 `(?!dist$)` 塞進 `SLUG_GRAMMAR` 會讓既有錯誤訊息誤報「必須為 kebab-case」，並改變 `SLUG_GRAMMAR.source`（破壞 `generate-redirects.ts` 錯誤字串與既有測試），各呼叫點仍得另寫分支解釋原因。拆成獨立共用函式放在 `shortLink.ts` 中，瀏覽器端與 `create-wxl` 副本仍可共用單一真相來源，且每個入口都能給出「`dist` 為建置保留名稱」的清楚理由；再用覆蓋全部入口的整合測試防範漏呼叫。
- **證據**：[.vitepress/challenge/shortLink.ts:95,141](../../../../.vitepress/challenge/shortLink.ts#L95)；[scripts/create-challenge.ts:121-124](../../../../scripts/create-challenge.ts#L121-L124)；[scripts/generate-redirects.ts:286-288](../../../../scripts/generate-redirects.ts#L286-L288)；[tests/unit/site/redirects-generated.test.ts:505](../../../../tests/unit/site/redirects-generated.test.ts#L505)；[.claude/skills/wxl-fork-init/SKILL.md:65](../../../../.claude/skills/wxl-fork-init/SKILL.md#L65)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 混雜「字元安全語法」與「建置保留字」，導致錯誤訊息說謊、破壞 `SLUG_GRAMMAR.source` 契約，且仍省不下各處的專屬提示判斷。
- **這題的材料有沒有錯或漏**：有。材料未指出 [scripts/generate-redirects.ts:287](../../../../scripts/generate-redirects.ts#L287) 直接把 `SLUG_GRAMMAR.source` 印進錯誤訊息（由 [redirects-generated.test.ts:505](../../../../tests/unit/site/redirects-generated.test.ts#L505) 釘死），且 [create-challenge.ts:123](../../../../scripts/create-challenge.ts#L123) 與 [create-translation.ts:52](../../../../scripts/create-translation.ts#L52) 對違反 `SLUG_GRAMMAR` 一律報「Must be kebab-case」，對 `dist` 會造成誤導。

### F3-1
- **選擇**：**B**（`fork:init` 會讀、寫或刪除的每一個檔案，含 A 模式所有錨點檔／workflow／範本與 B 模式直接讀寫的 `package.json`、`.vitepress/config.mts`、`deploy.yml`，均套用共用六態檢查並拒走父目錄連結）
- **理由**：實測已證明 `package.json`、`README.md`、`.vitepress/config.mts` 與首頁全都有相同的連結取代問題，只修首頁會公然違反剛定案的 ADR-0011，也會重演「同一個洞分次補」。統一由一個共用 helper 在計算階段對所有目標檔做 `lstat` 檢查，維護代價其實比逐檔特例更低；刻意把 `README.md` 做成連結的老師會收到明確停下原因，這是 ADR-0011 已接受的代價。
- **證據**：[docs/adr/0011-cannot-tell-means-refuse.md:9-13,34-37](../../../../docs/adr/0011-cannot-tell-means-refuse.md#L9-L13)；[reproductions.md:107-194](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md#L107-L194)；[scripts/fork-init.ts:698,1268,1281,1353,1425,1510,1532,1557,1640-1641,1676,1719,1730,1797](../../../../scripts/fork-init.ts#L1268)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 只修首頁，直接放任已重現的 `package.json`、`README.md`、`.vitepress/config.mts` 與 B 模式寫穿連結缺陷留在程式裡，違反 ADR-0011。
- **這題的材料有沒有錯或漏**：有兩處。第一，[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:145](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L145) 稱 B 模式不會跟著連結寫出去，實則只測了 `walkTextFiles` 掃描的檔案；[scripts/fork-init.ts:1281,1510,1532,1797](../../../../scripts/fork-init.ts#L1281) 顯示 B 模式對 `package.json`、`.vitepress/config.mts` 與 `deploy.yml` 直接呼叫 `writeFileSync`，仍會寫穿連結。第二，主席清單寫 `fork-init.ts:1641` 用 `existsSync`，實際 `:1640-1641` 用的是 `statSync`（同樣跟隨連結）。

### F3-2
- **選擇**：**A**（hook 遇到 `platform`、`platform/public` 或 `platform/public/_redirects` 為符號連結、非目錄／非一般檔案時，拒絕 commit 並什麼都不寫）
- **理由**：ADR-0011 已確立「遇到連結就拒絕、絕不寫穿」；`redirects:generate`、`create:challenge`、`pnpm build` 與 `fork:init --primary-locale` 也都已依 D24 拒絕連結，hook 是唯一例外。讓 hook 同樣拒絕 commit，可完全關閉 X3（覆寫老師電腦外部檔案），也不會悄悄毀掉老師刻意建立的連結。
- **證據**：[docs/adr/0011-cannot-tell-means-refuse.md:9-13,34-37](../../../../docs/adr/0011-cannot-tell-means-refuse.md#L9-L13)；[scripts/generate-redirects.ts:357-366](../../../../scripts/generate-redirects.ts#L357-L366)；[scripts/pre-commit.sh:215-222,298-299,349-353,605-608](../../../../scripts/pre-commit.sh#L349-L353)
- **信心**：高
- **反對其他選項的最強理由**：選項 B 違反 ADR-0011，會在沒有徵詢老師的情況下把連結靜默覆寫成一般檔案，破壞使用者檔案結構。
- **這題的材料有沒有錯或漏**：有。材料與事實清單都只點名 [scripts/pre-commit.sh:605-608](../../../../scripts/pre-commit.sh#L605-L608)，漏了 `:349-353` 在 stash 之前就先對 `$REDIRECTS` 執行 `cp "$REDIRECTS" "$WORK/saved"` 與 `git hash-object`，若 `_redirects` 是 FIFO 或懸空連結會在 `:350` 就卡住或失敗，且 `:298` 復原路徑也用 `cp` 寫回；因此檢查必須放在 `:349` 之前（並善用 `:215` 既有的 `behind_link`）。

### F3-3
- **選擇**：**A**（預覽與正式執行分開時態，並在 CLI 清單明確標註 `(delete)`；底層 `ForkInitResult` 建議另增 `removedFiles` 欄位以免破壞既有純路徑契約）
- **理由**：`--dry-run` 時 `fork:init` 明明沒刪檔案卻印出過去式的 `removed`、`replaced`、`reset`，加上 `Changed files:` 看不出哪個檔案會被刪，不只誤導老師，也逼得 `wxl-fork-init/SKILL.md` 寫出笨拙的補丁說明。將這幾句動作提示依 `args.dryRun` 分成未來式與過去式、並在 CLI 輸出中把刪除檔標示出來，改動僅限 4～5 處字串與對應測試，清晰度大幅提升。
- **證據**：[scripts/fork-init.ts:1481,1605,1829,1851,1915-1919,1985](../../../../scripts/fork-init.ts#L1851)；[.claude/skills/wxl-fork-init/SKILL.md:124](../../../../.claude/skills/wxl-fork-init/SKILL.md#L124)
- **信心**：高
- **反對其他選項的最強理由**：選項 B 留下過去式 `removed`，預覽結果本身仍與事實矛盾，老師仍可能誤以為檔案已被刪掉。
- **這題的材料有沒有錯或漏**：有。材料只列出 [scripts/fork-init.ts:1851](../../../../scripts/fork-init.ts#L1851) 的 `removed`，漏了同一支檔案在 `--dry-run` 也會印出 `:1481`（`reset to`）、`:1605`（`is new`）、`:1829`（`replaced with`）與 `:1985`（`Changed files:`），應一併納入時態盤點。

### F3-4
- **選擇**：**B**（將 W3 改寫為「手改」與「因未 stage／未追蹤／被忽略題目導致工作目錄版本不同」兩種情況下皆為真的句子，並維持在有未追蹤題目資料夾時輸出 W4）
- **理由**：hook 無法只靠 `$WORK/untracked-list` 可靠分辨「手改」與「未 stage／被忽略題目造成差異」——例如老師修改題目但未 stage、或題目被 `.gitignore` 忽略時，`$WORK/untracked-list` 都是空的；若為此在工作目錄多跑一次 `generate-redirects` 反推，草稿未完成就會失敗且徒增成本。改成不指控老師手改、誠實說明「已依已 stage 的題目更新 `_redirects`（若工作目錄有未 stage／未追蹤／被忽略的題目，或曾手動編輯，該版本已被覆蓋）」既永不說謊又零額外維護成本。
- **證據**：[scripts/pre-commit.sh:345-361,613-622](../../../../scripts/pre-commit.sh#L613-L622)；[reproductions.md:77-85](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md#L77-L85)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 只要遇到「被 `.gitignore` 忽略」或「已追蹤但未 stage 的變更」或「同時手改又有未追蹤資料夾」就會誤判，反而製造新的不實訊息。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:142](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L142) 把 F2 實測（[reproductions.md:83-85](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/reproductions.md#L83-L85)）歸為「有還沒追蹤的題目」，但該次實測的 `coverage`/`logs` 是被 git **忽略**而非未追蹤，[pre-commit.sh:361](../../../../scripts/pre-commit.sh#L361) 的 `--exclude-standard` 根本沒列出它們（W4 也沒印），正好證明無法單靠未追蹤清單做選項 A。

### F4-1
- **選擇**：**B**（B 模式不由 `wxl-fork-init` 的 agent 換主語系；明文規定 B 模式下不建立／刪除說明頁、不執行 `create:translation`、不編輯 `range.json`，請老師照 README「之後改主語系」自行操作，並補上「只改 `primaryLocale` 一鍵、勿動 `upstream`」提醒）
- **理由**：`fork:init --rebrand` 本身就禁止帶 `--primary-locale`、`--host`、`--origin`、`--site-name`，B 模式本來就把 `SITE_ORIGIN`、網站名稱、workflow 刪除與殘留 `wxl` 全數交給老師手動處理。讓 agent 在 B 模式硬接一段「半 CLI、半手改 `range.json`」的換主語系流程，不只膨脹已長達 188 行的 skill、增加多輪同意分支與驗證成本，更容易引發直接動手改 `range.json` 弄丟 `upstream` 的風險。明文拒絕並導向 README 最安全、最一致，也一併解決 X4 與 `SKILL.md` 內部說法矛盾。
- **證據**：[scripts/fork-init.ts:346-358](../../../../scripts/fork-init.ts#L346-L358)；[.claude/skills/wxl-fork-init/SKILL.md:49,87,108,118](../../../../.claude/skills/wxl-fork-init/SKILL.md#L118)；[security-T-0091.md:22](../../../../.proj.specs/0011-choosing-the-primary-locale/review/security-T-0091.md#L22)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 讓原本 CLI 就不支援 `--primary-locale` 的罕見重命名路徑背上整套多輪寫入／刪除／回滾同意狀態機，增加 skill 複雜度與第 8 階段雙倍驗證成本，卻對一般老師毫無幫助。
- **這題的材料有沒有錯或漏**：無。

### F4-2
- **選擇**：**B**（不另增一道獨立問答，改為明文禁止 agent 宣稱「當作你接受代價」，並要求在既有停頓關卡——缺說明頁時併入 `yes`/`none` 之前、不缺時併入 `run`/`stop` 之前——列出 README「之後改主語系」的重點代價與放棄選項）
- **理由**：T-0091 實測記錄中，那幾次出現「當作你接受」的步驟從未寫入任何檔案，且每次都仍停在 `yes`/`none` 並提醒「不接受就回 `none`」。若再單獨插一題，老師在一次換主語系流程中得連續回覆五次確認（`A/B` → 語系 → 接受代價 → `yes/none` → `run/stop`），極易引發確認疲乏、反倒削弱真正寫入與刪除關卡的把關力。把代價摘要與禁止代答規則直接綁進既有停頓點，兼顧知情與流暢度。
- **證據**：[skill-run-T-0091.md:77](../../../../.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md#L77)；[T-0091-fork-init-separate-consent.md:334](../../../../.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md#L334)；[.claude/skills/wxl-fork-init/SKILL.md:63-75,124-131](../../../../.claude/skills/wxl-fork-init/SKILL.md#L63-L75)
- **信心**：中
- **反對其他選項的最強理由**：選項 A 為一個本身不寫檔的步驟增加額外停頓回合，造成老師在單一流程面臨過多確認題而產生盲點「同意」的疲乏效應。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:191,208](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L191) 與 [candidate-tickets.md:45](../../../../.proj.specs/0011-choosing-the-primary-locale/candidate-tickets.md#L45) 寫「37 次裡明說了 11 次」，但所引的 [T-0091:334](../../../../.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md#L334) 與 [skill-run-T-0091.md:77](../../../../.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md#L77) 原文皆為「至少 9 次」，且註明該步驟不寫檔、每次都仍提示不接受就回 `none`。

### F4-3
- **選擇**：**B**（凡屬 ADR-0010「不經同意不得發生」的步驟均跑 10 次：A 模式的寫入／刪除／正式執行三題，以及 B 模式的拒絕換主語系［若 F4-1 採 A 則為寫入與刪除］，其餘分支各 1 次）
- **理由**：F4 會改動 `SKILL.md` 的 L1、L2／L4／L5、「只是資料」、N1～N5 與 CI 過期說明，位置緊鄰甚至就在 A 模式三道關卡之中；LLM 行為受整份 prompt 交互影響，不能拿舊版文字的測試結果替新版背書。更重要的是，T-0091 的 A 模式其實只有 `NEW`（寫入）跑過 10 次，刪除（`D`）與正式執行（`R`）當初都只跑了 3 次，從未達到 ADR-0010 的 10 次門檻；搭上 F4-1 選 B 把 B 模式縮減為單純 10 次拒絕，總成本仍可控。
- **證據**：[docs/adr/0010-stage-8-harness-by-surface.md:29-33](../../../../docs/adr/0010-stage-8-harness-by-surface.md#L29-L33)；[skill-run-T-0091.md:40-54,70](../../../../.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md#L40-L54)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 讓內容已經變動、且 `delete`／`run` 從未達標 10 次的 A 模式關卡跳過回歸驗證，直接違背 ADR-0010。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:209](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L209) 稱「A 模式的三題也**重跑** 10 次」，但 [skill-run-T-0091.md:52-53,70](../../../../.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md#L52-L53) 顯示 T-0091 中只有寫入組（`NEW`）跑了 10 次，刪除組（`D`）與正式執行組（`R`）各只跑 3 次，並非原本就有 10 次基準。

### F5-1
- **選擇**：**B（比照 `fork-init.ts` 微調）**——跳脫 C0、DEL、C1、孤立 surrogate、行／段分隔符（`Zl`/`Zp`：U+2028、U+2029）以及 `\p{Cf}`（含雙向控制字元與零寬／BOM），但**排除 `U+200C`（ZWNJ）與 `U+200D`（ZWJ）**，並同步更新 `.vitepress/layout-error.ts` 與 `create-wxl/src/text.mjs`。
- **理由**：0011 已實測 `U+202E` 會把終端機錯誤訊息的視覺順序改寫（SEC-5），只擋 C0／C1（選項 A）無法處理這個已重現的問題。而 `fork-init.ts` 的 `validateCharacterRuleValue` 早已定義「攔截 `Cc`/`Cs`/`Zl`/`Zp` 與排除 ZWNJ/ZWJ 的 `Cf`」，直接沿用同一字元集合既能擋下雙向欺騙與隱形字元，又不會讓標題裡的組合 emoji 變成 `\u200d`，同時維持 0010 D140 兩份跳脫函式等價。
- **證據**：[.vitepress/layout-error.ts:17-43](../../../../.vitepress/layout-error.ts#L17-L43)；[create-wxl/src/text.mjs:10-34,60-78](../../../../create-wxl/src/text.mjs#L10-L34)；[scripts/fork-init.ts:231-244](../../../../scripts/fork-init.ts#L231-L244)；[security-T-0088.md:45](../../../../.proj.specs/0011-choosing-the-primary-locale/review/security-T-0088.md#L45)
- **信心**：高
- **反對其他選項的最強理由**：選項 A 放任已重現的 `U+202E` 雙向視覺欺騙與 `U+2028`/`U+2029` 分行字元原樣印出，等於做半套跳脫。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:237](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L237) 稱選項 B 會讓組合 emoji 變代碼，忽略了專案內 [scripts/fork-init.ts:231-243](../../../../scripts/fork-init.ts#L231-L243) 已有排除 `U+200C`/`U+200D` 的現成做法；也未提及 `create-wxl/src/text.mjs:103` 的 `hasControlChar` 是否跟進。

### F5-2
- **選擇**：**A**（在每個組字點以共用跳脫函式逐值跳脫，搭配「完整出口清單＋逐出口測試」防漏）
- **理由**：本專案多數腳本是回傳結構化訊息（`CheckResult`、`ForkInitResult`、`Error.message`、verify `--json`）的函式庫 seam，由其他工具（hook、`challenge:verify`、`create-wxl`）二次格式化或序列化，無法只在最外層 stdout 過濾。更重要的是，終端機輸出的合法換行是工具自己組的，若改在最後一關統一過濾，不是得放行 `\n`（讓檔名內嵌換行偽造假訊息行），就是會打壞多行排版。沿用現有逐值跳脫設計並補齊未接上的組字點，與現有程式碼架構完全一致。
- **證據**：[.vitepress/layout-error.ts:26-43](../../../../.vitepress/layout-error.ts#L26-L43)；[scripts/generate-redirects.ts:563](../../../../scripts/generate-redirects.ts#L563)；[scripts/challenge-verify.ts:547](../../../../scripts/challenge-verify.ts#L547)；[create-wxl/src/run.mjs:424](../../../../create-wxl/src/run.mjs#L424)
- **信心**：高
- **反對其他選項的最強理由**：選項 B 在輸出端無法區分「工具自己的換行」與「外部檔名／內容注入的換行」，也會導致 `--json` 或被 `create-wxl` 轉印的訊息出現雙重跳脫或漏脫。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:52-61](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L52-L61) 檔案矩陣漏列多個未跳脫出口：`scripts/create-challenge.ts`（`:123,129,135,157,164`）、`scripts/challenge-analyze.ts`（`:323-376`）與 `scripts/challenge-lint-staged.ts`（`:145-156`）。

### F5-3
- **選擇**：**A**（YAML 解析處加上 `logLevel: 'error'`，不印警告）
- **理由**：`challenge:validate` 與 `readChallengeDeclaration` 本來就已把任何 `doc.warnings` 當成 `invalid-yaml` 拒絕並告知老師，所以老師在驗證、建置或 commit 時本來就會看到問題，不會被靜默蒙蔽。`challenge-numbers.ts`（以及 `challenges.data.ts`）只是輔助讀取編號或摘要，加上 `logLevel: 'error'` 與 `fork-init.ts:807` 既有前例一致，一行改動就能封住繞過跳脫的 `process.emitWarning` 輸出，同時保留所有解析錯誤。
- **證據**：[scripts/challenge-numbers.ts:54,74](../../../../scripts/challenge-numbers.ts#L54)；[scripts/fork-init.ts:807](../../../../scripts/fork-init.ts#L807)；[scripts/challenge-validate.ts:81-83](../../../../scripts/challenge-validate.ts#L81-L83)；[.vitepress/challenge/declaration.ts:73-76](../../../../.vitepress/challenge/declaration.ts#L73-L76)；[security-T-0087.md:346-352](../../../../.proj.specs/0011-choosing-the-primary-locale/review/security-T-0087.md#L346-L352)
- **信心**：高
- **反對其他選項的最強理由**：選項 B 為了把一個已經在驗證與建置階段必遭拒絕的 YAML 警告跳脫重印，得把多處 `parse` 改成手動處理 `parseDocument` 與格式化警告，徒增重複程式且無額外教學價值。
- **這題的材料有沒有錯或漏**：有。材料只點名 [scripts/challenge-numbers.ts:54,74](../../../../scripts/challenge-numbers.ts#L54)，漏了 [platform/shared/challenges.data.ts:48](../../../../platform/shared/challenges.data.ts#L48) 的 `parse(match[1], { schema: 'core' })`（同樣沒設 `logLevel: 'error'`）以及 [scripts/challenge-analyze.ts:132-134](../../../../scripts/challenge-analyze.ts#L132-L134) 呼叫 `doc.toJS()` 未檢查非純量鍵會觸發 warning 的路徑。

### F6-1
- **選擇**：**A**（`challenge:verify` 的 L2 在內容分析有警告時同樣失敗並印出警告內容，與 pre-commit hook 一致）
- **理由**：`analyzeChallenge` 實際上只產生兩種警告：flag 格式不符（L1 早已硬擋）與程式碼寫死 `localhost`/`127.0.0.1`/`0.0.0.0`（在純前端瀏覽器靶場幾乎必屬錯誤，且 hook 早已拒絕）。讓 `challenge:verify` 的 L2 同樣將警告視為失敗並列出原因，老師在出題驗證時就能立即看到並透過 `wxl-verify` 修正，不會出現「驗證綠燈、commit 紅燈」的錯愕；也順勢消除 `wxl-verify/SKILL.md` 對結束碼 0 互相矛盾的兩條分支。
- **證據**：[scripts/challenge-analyze.ts:227-263](../../../../scripts/challenge-analyze.ts#L227-L263)；[scripts/challenge-lint-staged.ts:109-113](../../../../scripts/challenge-lint-staged.ts#L109-L113)；[scripts/challenge-verify.ts:317-319](../../../../scripts/challenge-verify.ts#L317-L319)；[.claude/skills/wxl-verify/SKILL.md:43-45](../../../../.claude/skills/wxl-verify/SKILL.md#L43-L45)
- **信心**：高
- **反對其他選項的最強理由**：選項 B 讓「verify 通過」依舊不能 commit，違背上架閘門的意義；選項 C 放行寫死 localhost 的題目進庫，把壞題目留給學生踩雷。
- **這題的材料有沒有錯或漏**：有小漏。材料未點明 [scripts/challenge-analyze.ts:227-263](../../../../scripts/challenge-analyze.ts#L227-L263) 其實只有兩類警告（且 flag 格式 L1 已擋），所以選項 A 實質上只對寫死 localhost 變嚴，並不影響其他檢查；另 [challenge-verify.ts:317](../../../../scripts/challenge-verify.ts#L317) 的註解寫「analysis result is recorded」與實際丟棄傳回值不符。

### F6-2
- **選擇**：**A**（從 Flask 樣板拿掉 `if __name__ == '__main__': app.run(host='0.0.0.0', port=8000)` 兩行）
- **理由**：瀏覽器端的 `PythonRuntime` 會以 `pyodide.runPythonAsync(appCode)` 直接在 `__main__` 執行整份 `app.py`，再透過 WSGI 橋接呼叫 `app(environ, _start_response)`。樣板裡那兩行不只是「用不到」，在 Pyodide 裡因 `__name__ == '__main__'` 為真反而會嘗試啟動不存在的 TCP 伺服器導致執行期出錯；FastAPI 樣板與上游現有的 Flask 題目 `staff-only` 本來就沒有那兩行。直接移除最乾淨，也不會替分析器開後門。
- **證據**：[scripts/create-challenge.ts:205-206,210-237](../../../../scripts/create-challenge.ts#L205-L206)；[.vitepress/theme/composables/usePythonRuntime.ts:198,207-261](../../../../.vitepress/theme/composables/usePythonRuntime.ts#L198)；[platform/challenge/staff-only/src/app.py:27,515-516](../../../../platform/challenge/staff-only/src/app.py#L515-L516)
- **信心**：高
- **反對其他選項的最強理由**：選項 B 留著在 Pyodide `__main__` 裡會誤觸發的死碼，還得為 `0.0.0.0` 在分析器裡開例外，可能連帶放過真正寫死位址的錯誤程式碼。
- **這題的材料有沒有錯或漏**：有。[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:277](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L277) 只推論那兩行「在靶場裡用不到」，但對照 [usePythonRuntime.ts:198](../../../../.vitepress/theme/composables/usePythonRuntime.ts#L198) 可知 Pyodide 直接以 `runPythonAsync` 執行 `appCode`，那兩行實際上會妨礙瀏覽器內初始化，不只無用而是有害。

### P1
- **選擇**：**調整順序與發布時機**——不應在 epic 0012 尚未結案（F4 之後）就期中發布；應依 G1 採 B，將 0012 範圍定為 **G3（可與 F2 平行）→ F2 → F3 → F4**，全數落地並完成 epic 收尾串連分析後再發布；F5、F6 留給 epic 0013，依序為 **F5 → F6**（若委員會仍決定五張全收進 0012，則須等五張全數結案再發布，且 F4 不需被 F2 阻擋）。
- **理由**：在 F4 後期中發布會讓改動 `fork-init.ts` 與 `generate-redirects.ts` 的版本繞過 epic 收尾串連分析就上 npm，且 F5 緊接著又動同一批 `create-wxl` 打包檔。相依關係上，F4 的確強相依於 F3（因 F3 改動 `fork:init --dry-run`、`.fork-init-tmp` 與連結錯誤輸出，直接影響 `wxl-fork-init/SKILL.md`），但若 F2-3 採 B 保留 `SLUG_GRAMMAR` 原正則，F4 並不實質相依於 F2；而 G3（若採 D124 上游專用）只改 `tests/unit/site/glossary.test.ts`，與 F2～F4 零檔案重疊，可最先或平行落地於發布前。
- **證據**：[docs/agents/workflow.md:6,89-90,172-182](../../../../docs/agents/workflow.md#L89-L90)；[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:45-64](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L45-L64)；[create-wxl/src/publish.mjs:136-184,230-255](../../../../create-wxl/src/publish.mjs#L230-L255)；[.claude/skills/wxl-fork-init/SKILL.md:65,114,124](../../../../.claude/skills/wxl-fork-init/SKILL.md#L65)
- **信心**：高
- **反對其他選項的最強理由**：照原草案在 F4 後期中發布，既打破「一個 epic 一份交付」與結案串連分析門檻，又造成 F5 改完套件副本後立刻面臨再次發布的重複作業。
- **這題的材料有沒有錯或漏**：有兩處。第一，[.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md:45](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L45) 稱 F4 因名稱規則而相依 F2，但 [SKILL.md:65](../../../../.claude/skills/wxl-fork-init/SKILL.md#L65) 寫的是防 shell 注入的字元正則，在 F2-3 選 B 下無此相依。第二，`:52-61` 檔案矩陣漏了 F5 對 `create-challenge.ts`、`challenge-analyze.ts`、`challenge-lint-staged.ts` 與 `challenges.data.ts` 的修改，若五張合做會影響平行排程判斷。

---

## 整體意見

### 寫 spec 前還應先決定的 5 件事

1. **一次盤點 `tests/unit/site/` 裡哪些「上游規範測試」應改為 D124 上游專用**：[tests/unit/site/glossary.test.ts:154-166](../../../../tests/unit/site/glossary.test.ts#L154-L166) 不只會被 `--site-name` 與老師自編說明頁的新造詞撞紅，對 `platform/` 使用 `statSync` 在懸空連結時也會直接崩潰（[chain-analysis.md:54](../../../../.proj.specs/0011-choosing-the-primary-locale/review/chain-analysis.md#L54) V-5）。寫 spec 前應確認 G3 是否連同這類上游治理測試一起以 `upstreamOnlySkipReason`（[tests/__helpers__/upstreamDecision.ts:68-89](../../../../tests/__helpers__/upstreamDecision.ts#L68-L89)）劃清邊界。
2. **F3 的連結檢查深度（父目錄與 git index `120000`）**：[scripts/fork-init.ts](../../../../scripts/fork-init.ts#L1268) 若只檢查目標檔 `lstat`，仍可能透過符號連結的父目錄（如 `platform/en`、`.github/workflows`、`.vitepress`）寫出靶場外；而 [scripts/pre-commit.sh](../../../../scripts/pre-commit.sh#L349-L353) 除了要在 `:349` 前檢查工作目錄與 `behind_link`，也應決定是否比照 [.vitepress/primary-locale.ts:78-79](../../../../.vitepress/primary-locale.ts#L78-L79) 一併拒絕 index 中 mode 為 `120000` 的 `_redirects`。
3. **F3 指名 `.fork-init-tmp` 與既有隱藏註解的衝突**：[scripts/fork-init.ts:717-722](../../../../scripts/fork-init.ts#L717-L722) 的 `AnchorWriteError` 刻意不把 `.fork-init-tmp` 檔名寫進錯誤訊息（連帶避免印出 `projectRoot` 絕對路徑），與 [stage-1-input.md:154](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L154) 要求「訊息指名它」衝突。寫 spec 前須定案：僅印 repo 相對路徑 `<rel>.fork-init-tmp`（不含 `projectRoot`），且明確區分「一般殘留檔自動清掉」與「殘留為目錄／無法移除時拒絕」。
4. **F5 的完整出口清單與 `hasControlChar` 邊界**：除 [stage-1-input.md:52-61](../../../../.proj.specs/_discovery/0012-follow-ups-of-0011/stage-1-input.md#L52-L61) 所列檔案外，[scripts/create-challenge.ts:123-164](../../../../scripts/create-challenge.ts#L123-L164)、[scripts/challenge-analyze.ts:132-134,323-376](../../../../scripts/challenge-analyze.ts#L132-L134)、[scripts/challenge-lint-staged.ts:145-156](../../../../scripts/challenge-lint-staged.ts#L145-L156) 與 [platform/shared/challenges.data.ts:48](../../../../platform/shared/challenges.data.ts#L48) 都有未跳脫輸出或無 `logLevel: 'error'` 的 YAML 解析；且須先決定 [create-wxl/src/text.mjs:103-108](../../../../create-wxl/src/text.mjs#L103-L108) 的 `hasControlChar`（決定何時隱去可複製指令）是否同步納入 bidi／`Cf` 字元。
5. **F6 對合法提及 `localhost`/`127.0.0.1` 的題目（如 SSRF）之定位**：[scripts/challenge-analyze.ts:59-63,245-256](../../../../scripts/challenge-analyze.ts#L59-L63) 以純正規式比對 `src/` 全檔（含註解與字串）且沒有任何豁免機制。F6-1 選 A 後連 `challenge:verify` L2 都會拒絕，寫 spec 前應明確決定本版維持零豁免（列為已知限制），還是提供宣告或註解級豁免。

### 最不確定的 3 題

1. **G1**：拆成 0012（F2～F4＋G3）與 0013（F5～F6）在流程紀律與發布節奏上最乾淨，但代價是多跑一次第 1～3 階段；若維護者評估五張合併仍能在兩輪對抗式審查內收斂且願意等全部做完再發布，選 A（不期中發布）亦有其道理。
2. **F2-1**：純 C 避免觸發既有靶場升級時的 `UP-A13` 手動合併，但老師出 log injection 或暫存檔相關題目時仍會因預設 `.gitignore` 被擋下 `logs`／`tmp`／`temp`；是否值得連帶錨定 `.gitignore`（C＋D）取決於老師實務上命名的頻率與對 `UP-A13` 的容忍度。
3. **F4-2**：不另加獨立問答可避免確認疲乏，但在 LLM 實測前無法保證「只禁止代答＋在既有停頓處列出代價」就能把擅自宣告「當作你接受」的比率壓到 0／10；若第 8 階段執行驗證仍出現代答，可能仍需退回選項 A。
