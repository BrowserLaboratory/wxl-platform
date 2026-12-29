> 委員會第五次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 52 處。提問見 [`questions-4.md`](../questions-4.md)。

### Q11

- **票**：A。
- **理由**：現有 create-wxl 會檢查 PATH 資料夾的實體路徑，卻在選中 `git` 後直接執行它；若該檔案是指回靶場的連結，老師執行 `upgrade` 時仍有風險。A 會擴大 F2 的測試、打包驗證與發布前檢查，但共用 runner 的修正可隨本 epic 結案後的下一次發布交付；B 會讓已知缺口繼續留在老師使用的升級指令裡。
- **證據**：[git-runner.mjs:36–60](<../../../../create-wxl/src/git-runner.mjs:36>)、[run.mjs:135–141](<../../../../create-wxl/src/run.mjs:135>)、[decision.md:43–44](<../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:43>)、[traceability.md:588](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:588>)。
- **反對其他選項的最強理由**：B 能守住 F2 範圍，但要老師再等另一張票及其發布，才會修正 `upgrade` 已知的執行檔來源缺口。
- **題目有沒有錯漏**：有。差異不只題列兩處：spec 要求不分大小寫找 `PATH`，現有 runner 僅在 Windows 這樣做；而修改共用 runner 也影響 `publish` 的 git 呼叫。[traceability.md:144–146](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:144>)、[git-runner.mjs:17–24](<../../../../create-wxl/src/git-runner.mjs:17>)、[publish.mjs:317–340](<../../../../create-wxl/src/publish.mjs:317>)。現有注入 `win32` 的測試只驗證 `Path` 鍵與 `git.exe`，路徑運算仍使用執行測試那台機器的 `node:path`；新增 Windows 路徑案例須處理這個測試落差。[run-git.test.mjs:657–684](<../../../../create-wxl/test/run-git.test.mjs:657>)、[git-runner.mjs:11](<../../../../create-wxl/src/git-runner.mjs:11>)。

### Q12

- **票**：A。
- **理由**：G3 先修正語料測試，老師的靶場便不會因自己的用詞讓上游測試失敗；F6 再隨功能與文件加入兩個詞條。增加相依會使 F6 必須等 G3 落地，但符合共用檔案依序修改的流程，也不新增發布點。
- **證據**：[workflow.md:85–94](<../../../../docs/agents/workflow.md:85>)、[decision.md:42–45](<../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:42>)、[traceability.md:384–391](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:384>)、[traceability.md:583](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:583>)。
- **反對其他選項的最強理由**：B 把詞條放到實際用語出現之前；若先標為「新造詞」以通過測試，F6 加入用語後仍須回頭修改詞條，沒有消除共用檔案的先後問題。[glossary.test.ts:316–340](<../../../../tests/unit/site/glossary.test.ts:316>)。
- **題目有沒有錯漏**：有。A 改動第一次會議「F6 只等 F2」的明文順序，應在票的相依紀錄中明列這項覆寫，而非只更新 `blocked_by`。[decision.md:43](<../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:43>)。

### R17

- **票**：同意但要修改：將承諾限定為「stash 開始後所有**可處理的失敗出口**均嘗試安全還原；成功 commit 保留產生的版本；還原失敗則保留備份並回報 HK3」。
- **理由**：現有 `EXIT` trap 可接住 `set -e` 的提早結束，INT／TERM／HUP 也會走到它，但 `finish` 只在 `WROTE=true` 時放回 `_redirects`，因此 stash 後驗證失敗、產生器拒絕或訊號中斷仍可能漏掉；SIGKILL 等無法捕捉的中斷不能作絕對保證。[pre-commit.sh:368–435](<../../../../scripts/pre-commit.sh:368>)、[pre-commit.sh:559–609](<../../../../scripts/pre-commit.sh:559>)。目前 `cp "$WORK/saved" "$REDIRECTS"` 在重查路徑前執行，可能自己寫穿連結；第三次檢查必須先確認父層及目標安全，失敗時不得刪掉唯一備份，並補上還原失敗的驗收。[pre-commit.sh:382–423](<../../../../scripts/pre-commit.sh:382>)、[traceability.md:220–223](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:220>)、[traceability.md:475–480](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:475>)。

### R18

- **票**：同意但要修改：明寫「不讀宣告」限於保留名稱的逐題檢查及連結；全樹編號另有安全讀取 `number` 的例外，並補全樹驗證案例。
- **理由**：編號只存在 `challenge.yaml`，完全不讀宣告就無法替改名後的題目保留號碼；可先確認是真資料夾中的一般檔案，再讀取宣告、只把 `number` 用於配號與全樹編號檢查，不執行該題其餘逐題檢查。[challenge-numbers.ts:7–10](<../../../../scripts/challenge-numbers.ts:7>)、[traceability.md:51](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:51>)。這與不跟隨保留名稱題目的連結不衝突；但 N41 只測下一個配號，尚未直接驗收 `challenge:validate` 的全樹編號結果。[traceability.md:436–437](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:436>)、[challenge-validate.ts:437–454](<../../../../scripts/challenge-validate.ts:437>)。

### R19

- **票**：同意但要修改：將上層 repository 的規則與全域忽略規則分開給補救文字，並讓根目錄壞掉的 `.git` **檔案**也得到可理解的本地診斷。
- **理由**：N16 包含老師的全域忽略檔，GI1 卻對所有靶場外來源都建議 `git init`；建立自己的 repository 可隔離上層規則，不能據此推定全域規則就會消失。[traceability.md:189](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:189>)、[traceability.md:412–418](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:412>)。實測中壞掉的 `.git` 檔案落到另一種 128 訊息，目前不會進入 GI2 的 `damaged` 固定說明；對老師而言，這仍不是題目宣稱的明確說法。[measure-git-answers.md:43–56](<../../../../.proj.specs/0012-links-names-and-consent/review/measure-git-answers.md:43>)、[traceability.md:150–155](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:150>)、[traceability.md:190](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:190>)。

### R20

- **票**：同意但要修改：十秒應涵蓋取得完整 git 答案的所有呼叫；GI4 的十個路徑上限應涵蓋連結與被忽略的檔案合計。
- **理由**：逾時已歸在 `failed`，因此建立指令拒絕、驗證的 `git` 檢查失敗，並向老師顯示 `git did not answer within 10 seconds`；不能歸為略過提示。[traceability.md:150–155](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:150>)、[traceability.md:190–192](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:190>)。目前文字稱「一次呼叫」，卻在忽略結果後另跑 `rev-parse`；GI4 的 `; and <n> more` 也只明確接在被忽略路徑之後，應訂總期限、合計上限及混合案例的剩餘數，讓老師知道尚有多少路徑未列出。[traceability.md:142–159](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:142>)、[traceability.md:192](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:192>)、[traceability.md:434–442](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:434>)。

### R21

- **票**：同意但要修改：逐列標示使用實際 checkout 的上游資料，還是自建 fixture；前者才 upstream-only，且須在載入上游專有模組或檔案**之前**判斷略過。
- **理由**：S9 給了「看樹本身而非 fixture」的方向及 N15、N35、V15、E18 範例，但 N14 也點名上游 `.gitignore`，N11 涉及靶場沒有的 create-wxl 副本，實作者仍須猜要改用 fixture 或略過。[traceability.md:118](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:118>)、[traceability.md:406–411](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:406>)。既有測試已示範先判斷、再動態載入 create-wxl 模組，否則在靶場會於略過測試之前就載入失敗；G8 應核對整套測試的載入與執行結果。[layout-error.test.ts:13–32](<../../../../tests/unit/site/layout-error.test.ts:13>)、[traceability.md:391](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:391>)。

### 沒有經過對抗式審查的內容

- **R17**：還原是防止老師資料遺失的承諾，但新規範未封閉還原本身失敗與寫穿連結的出口，最該再看一次。[disposition-round-2.md:135](<../../../../.proj.specs/0012-links-names-and-consent/review/disposition-round-2.md:135>)、[pre-commit.sh:382–423](<../../../../scripts/pre-commit.sh:382>)。
- **R19**：靶場外規則的單一補救句涵蓋全域忽略檔，可能讓老師照做 `git init` 後仍被忽略。[disposition-round-2.md:137](<../../../../.proj.specs/0012-links-names-and-consent/review/disposition-round-2.md:137>)、[traceability.md:189](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:189>)。
- **R20**：第二個 git 呼叫及連結路徑未明確納入兩個上限，可能讓「十秒、十個」的承諾落空。[disposition-round-2.md:138](<../../../../.proj.specs/0012-links-names-and-consent/review/disposition-round-2.md:138>)、[traceability.md:142–159](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:142>)、[traceability.md:192](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:192>)。

### 其他

- spec 說連結「指向的內容會被打包」，但第四次會議已確認懸空連結會被略過，而且排除規則留下的連結不屬於檢查範圍；這句應限縮。[spec.en.md:69–70](<../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:69>)、[decision-4.md:9](<../../../../.proj.specs/0012-links-names-and-consent/committee/session4/decision-4.md:9>)。
- 使用者故事承諾工具「絕不讀或改靶場外檔案」，但同版明列不限制 `app`／`flag` 路徑，也不阻止建置時打包連結目標；故事應寫成這個 epic 實際保護的路徑與指令。[spec.en.md:50](<../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:50>)、[spec.en.md:157–162](<../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:157>)。
- spec 概述說 stash 後「每一個出口」放回舊 `_redirects`，但 D11 限於未完成 commit、檔案遺失或被取代的情況；成功 commit 應保留新產生的版本。[spec.en.md:76–78](<../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:76>)、[traceability.md:58](<../../../../.proj.specs/0012-links-names-and-consent/traceability.md:58>)、[pre-commit.sh:604–610](<../../../../scripts/pre-commit.sh:604>)。