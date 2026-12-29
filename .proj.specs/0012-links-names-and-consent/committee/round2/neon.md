> 委員會紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴（含 `file://` 連結）換成 repository 的相對路徑，這一份共 30 處。

### D1
- **最終票**：
  - (a) **範圍**：收全部六張（G3、F2、F3、F4、F5、F6），不另拆 epic 0013。
  - (b) **順序**：`G3` 與 `F2` 先行 → `F3` ∥ `F6`（F6 等 F2，並先於 F5）→ `F5`（等 F2、F3、F6）→ `F4`（等 F3 與 F5，確保 skill 實測對準最終 `fork:init` 輸出）。
  - (c) **發布點與中途發布**：**不接受 epic 中途發布**；發布點為 Epic 0012 六張全數落地並完成結案串連分析後，連同 T-0092 一次發布。
- **是否改變第一輪的立場**：是（由「拆出 F5、F6 至 epic 0013」改為「全收六張、結案後一次發布」）
- **回應對方最強的論點**：opus 指出 V7（[scripts/create-challenge.ts:127](../../../../scripts/create-challenge.ts#L127) `flask` 是預設後端）讓 F6-2 成為老師最常踩到的預設路徑，若把 F6 延到下個 epic 才發布，等於放行一個剛出題就被 hook 擋下的版本，這點說服我將 F6 納入同批；同時 F5 動到的出口包含 F6 會改的 `challenge-verify.ts`、`challenge-lint-staged.ts` 與 `challenge-analyze.ts`，F6 先於 F5 確實能避免出口清單與端到端測試立刻過期。sol 指出 F5 會改 `fork:init` 輸出，讓 F4 的實測放在 F5 之後也更紮實。但 [docs/agents/workflow.md:196-207](../../../../docs/agents/workflow.md#L196-L207) 明定跨票漏洞串連分析在 epic 結案執行，且 [create-wxl/src/publish.mjs:215-248](../../../../create-wxl/src/publish.mjs#L215-L248) 會打包 `scripts/fork-init.ts` 與 `scripts/generate-redirects.ts` 連帶引用的 `.vitepress/layout-error.ts`，因此仍反對在 epic 中途發布，應六張一起走完結案再發一次版。
- **可以接受的次佳方案**：若 Stage 3 評估六張範圍過大，改拆成兩個完整 epic（0012 收 G3、F2、F3、F4、F6 並結案發布，F5 單開 0013），仍不做 epic 中途發布。

### D2
- **最終票**：D（`tests/unit/site/glossary.test.ts` 的兩個語料測試改用現成的 `upstreamOnlySkipReason` 只在上游執行，其餘格式與結構規則維持全環境執行）
- **是否改變第一輪的立場**：否
- **回應對方最強的論點**：A 派希望保留對網站名稱以外文字的檢查，但 V3 已證實 [tests/unit/site/glossary.test.ts:162-176](../../../../tests/unit/site/glossary.test.ts#L162-L176) 的 `collectCorpus()` 掃描整個 `platform/` 下所有 `.md` 與五份根目錄文件，老師自寫的課程說明頁或題目簡介只要用到 13 個新造詞之一就會讓 [tests/unit/site/glossary.test.ts:338-343](../../../../tests/unit/site/glossary.test.ts#L338-L343) 變紅，單排 `hero.name` 治不了本。反過來，老師若改寫自己的 `README.md` 或導覽頁刪掉上游慣用語，也會踩紅 [tests/unit/site/glossary.test.ts:324-332](../../../../tests/unit/site/glossary.test.ts#L324-L332)。詞彙表語料測試管的是上游自身的文字一致性，套用現成的 [tests/__helpers__/upstreamDecision.ts:77-88](../../../../tests/__helpers__/upstreamDecision.ts#L77-L88) 既不放寬上游把關，也徹底解除老師靶場的誤報。
- **可以接受的次佳方案**：僅對「新造詞不得出現於語料」（[tests/unit/site/glossary.test.ts:338-343](../../../../tests/unit/site/glossary.test.ts#L338-L343)）套用 `upstreamOnlySkipReason`，但仍不如兩個語料測試一併處理一致。

### D3
- **最終票**：B（改成不推測修改來源的中性訊息，有未追蹤資料夾清單時沿用現有邏輯另列）
- **是否改變第一輪的立場**：否
- **回應對方最強的論點**：opus 提議在 stash 前對工作目錄先跑一次產生器來辨識 `_redirects` 是否出自工具，看似能保留「不要手改」的提醒，但 [scripts/generate-redirects.ts:399-407](../../../../scripts/generate-redirects.ts#L399-L407) 會檢查整個工作目錄的版面與題號一致性，只要工作目錄裡有尚未寫完的草稿題目就會失敗，最後仍得回退到通用句。此外，[scripts/pre-commit.sh:614-615](../../../../scripts/pre-commit.sh#L614-L615) 同時比對 `$INDEX_BLOB` 與 `$WT_BLOB`，而且 V6（[scripts/pre-commit.sh:470](../../../../scripts/pre-commit.sh#L470)）的未追蹤清單不含被 git 忽略的題目，比對工作目錄產物仍涵蓋不了所有造成差異的來源。為了修飾一條提示語而在每次題目 commit 多啟動一次 Node 與全樹掃描並不划算，直接只陳述 hook 確知的事實（已依 staged 題目更新、檔案為自動產生）最準確也最穩健。
- **可以接受的次佳方案**：若堅持區分，僅在工作目錄產生器成功且內容等於 `$WT_BLOB` 時印較溫和的版本、失敗或不符時一律回退中性句，且絕不因偵測失敗阻擋 commit。

### D4
- **最終票**：B（skill 在 B 模式明文不換主語系、不建立或刪除說明頁，並清掉既有文案裡的 B 模式括號殘留，請老師依 README 自行處理）
- **是否改變第一輪的立場**：否
- **回應對方最強的論點**：A 派希望 B 模式也能享有同樣的引導體驗，但 V4（[scripts/fork-init.ts:392-400](../../../../scripts/fork-init.ts#L392-L400)）已由 CLI 明文拒絕 `--rebrand` 與 `--primary-locale` 並用，而 [.claude/skills/wxl-fork-init/SKILL.md:55](../../../../.claude/skills/wxl-fork-init/SKILL.md#L55) 與 [:118](../../../../.claude/skills/wxl-fork-init/SKILL.md#L118) 本來就規定主語系只在 A 模式處理、B 模式連同 `--host`、`--origin`、`--site-name` 皆交由老師手動調整。若改採 A，勢必要讓 agent 手改 `range.json`（與 [:113](../../../../.claude/skills/wxl-fork-init/SKILL.md#L113) 避免破壞 `upstream` 及「script-driven」的原則衝突）或在中途插入人工編輯，還要為一條從未跑過的路徑追加寫入／刪除關卡與大量行為實測。清理 [:88](../../../../.claude/skills/wxl-fork-init/SKILL.md#L88) 與 [:112](../../../../.claude/skills/wxl-fork-init/SKILL.md#L112) 的 B 模式括號並明確止步，才與 CLI 邊界一致。
- **可以接受的次佳方案**：不在 skill 層硬拼手改流程，若真要支援，未來另案讓 CLI 支援或引導老師先完成 B 模式、再獨立處理主語系。

### D5
- **最終票**：跳脫 `\p{Cc}`（C0、DEL、C1）、`\p{Cs}`（落單 surrogate）、`\p{Zl}`（U+2028）、`\p{Zp}`（U+2029）與**排除 U+200C／U+200D 的 `\p{Cf}`**；BMP 以 `\uXXXX`、非 BMP 的 `\p{Cf}`（如 U+E0001–U+E007F 標籤字元）以合法 JSON 的 UTF-16 surrogate pair（`\uHHHH\uLLLL`）跳脫；同步更新草稿 AC 為「不含跳脫集合字元的訊息一字不變」，並將 [tests/unit/site/redirects.test.ts:994](../../../../tests/unit/site/redirects.test.ts#L994) 的 `a\u202eb` 移入跳脫測試（`a\u00a0b` 屬 `\p{Zs}` 維持原樣）。
- **是否改變第一輪的立場**：否（補充非 BMP 跳脫格式與測試／AC 同步細節）
- **回應對方最強的論點**：實地查證 [scripts/fork-init.ts:242-265](../../../../scripts/fork-init.ts#L242-L265) 的 `validateCharacterRuleValue`，專案確實已經以同一套 Unicode 類別（`Cc`、`Cs`、`Zl`、`Zp`、排除 `U+200C`/`U+200D` 的 `Cf`）作為字元規則，直接沿用即可免於維護第二份手列碼點清單。這個集合同時滿足各方要求：涵蓋 opus 要的 `U+2028`/`U+2029`、sol 要的零寬空白 `U+200B`、所有雙向控制字元與隱藏標籤字元，同時保留 `U+200C`/`U+200D` 且不碰屬 `\p{Mn}` 的變體選擇符。另查 [.vitepress/layout-error.ts:40](../../../../.vitepress/layout-error.ts#L40) 與 [create-wxl/src/text.mjs:68](../../../../create-wxl/src/text.mjs#L68)，現有寫法對超過 `0xFFFF` 的碼點會產出 5 碼 `\u` 破壞 JSON 合法性，實作共用跳脫函式時須改以 UTF-16 surrogate pair 輸出。
- **可以接受的次佳方案**：在相同集合上再併入 `scripts/fork-init.ts:237-240` 的 66 個 Unicode noncharacters，讓輸入驗證與輸出跳脫兩套字元集合完全等價。

### D6
- **最終票**：A（對 `yaml` 套件的解析呼叫統一加上 `logLevel: 'error'`，不讓套件自行往 stderr 印未跳脫警告）
- **是否改變第一輪的立場**：否
- **回應對方最強的論點**：astra 擔心關掉套件輸出會讓老師失去線索，但 [scripts/challenge-validate.ts:74-83](../../../../scripts/challenge-validate.ts#L74-L83) 的 `parseYamlStrict` 與 [.vitepress/challenge/declaration.ts:73-76](../../../../.vitepress/challenge/declaration.ts#L73-L76) 都是透過 `doc.warnings` 檢查並回報失敗，而 `logLevel: 'error'` 只關閉套件的即時 side-effect 印出，並不會清空 `doc.warnings`。換言之，題目宣告與簡介的所有 YAML 警告仍會由 `challenge:validate`（含 [scripts/challenge-validate.ts:122-149](../../../../scripts/challenge-validate.ts#L122-L149) 的 `checkBrief`）經由我們的共用跳脫出口完整呈現，老師不會少看到任何線索，還能避免套件印出重複且未跳脫的原始警告。
- **可以接受的次佳方案**：對不在 `challenge:validate` 覆蓋內的 YAML 讀取點（若有），改由呼叫端讀取 `doc.warnings` 並經共用跳脫函式印出，但仍統一設 `logLevel: 'error'` 禁止套件直出。

### D7
- **最終票**：D（`challenge:verify` 的 L2 與 pre-commit hook 的 `challenge-lint-staged.ts` 都將 `analysisResult.warnings` 完整跳脫後印出、**兩者都不因內容分析警告阻擋**；flag 格式則維持由 `challenge:validate` 的 Check 5b／5c 在 L1 與 hook 第一步作為硬性錯誤把關，並依同意事項 #12 統一分析器與驗證器的 flag 規則；另需檢視 `.claude/skills/wxl-verify/SKILL.md:82`，避免自動修正誤刪 SSRF 等題目刻意的 `localhost` 字串）
- **是否改變第一輪的立場**：是（由 A 改為 D）
- **回應對方最強的論點**：第一輪我只看「verify 與 hook 不一致」就選了 A，但重查程式碼後，opus 的論點加上 V1／V2 揭示了更根本的問題：flag 格式在 [scripts/challenge-validate.ts:250-275](../../../../scripts/challenge-validate.ts#L250-L275)（Check 5b／5c）本來就是 L1 與 hook 第一步的硬性失敗條件，內容分析裡唯一額外會觸發的其實只剩 [scripts/challenge-analyze.ts:59-64](../../../../scripts/challenge-analyze.ts#L59-L64) 對 `src/` 全檔做粗略字串比對的 `LOCALHOST_PATTERNS`。[.claude/skills/wxl-create/SKILL.md:86](../../../../.claude/skills/wxl-create/SKILL.md#L86) 明列 SSRF 為支援題型，SSRF／Host-header／CORS 題目的程式碼合理會出現 `localhost` 或 `127.0.0.1`，若沿用 A 並保留粗略規則，不只封死這類題目，還會誘導 [.claude/skills/wxl-verify/SKILL.md:82](../../../../.claude/skills/wxl-verify/SKILL.md#L82) 的自動修正把漏洞邏輯刪掉；而 [scripts/challenge-verify.ts:313-315](../../../../scripts/challenge-verify.ts#L313-L315) 原先註解也已明說分析警告不應讓 L2 失敗。若為了這條粗略 grep 去在公開給瀏覽器的 `challenge.yaml` 加逐題豁免欄位，反而汙染宣告 schema 並可能洩露線索，因此改採兩邊一致「完整印警告、不阻擋」，功能壞掉仍由 L3 瀏覽器測試抓出，最合乎實際。
- **可以接受的次佳方案**：將阻擋條件縮小為明確的開發伺服器啟動呼叫（如 `app.run(`），對一般的 `localhost`／`127.0.0.1` 僅在 verify 與 hook 印警告不阻擋，且不在 `challenge.yaml` 增加豁免欄位。

### D8
- **最終票**：
  - (a) **沒有安裝 git 或不在 git 工作目錄**：**略過 `.gitignore` 檢查並印出提示**（`dist` 等保留名稱仍由內建規則阻擋）。
  - (b) **已確認在 git 工作目錄內，但 `git check-ignore` 回報錯誤（結束碼非 0／1 或執行異常）**：**拒絕建立**（fail closed，印出跳脫後的錯誤訊息）。
- **是否改變第一輪的立場**：是（採納 opus 的兩段區分，補上「在 git 工作目錄內但 git 回報錯誤應拒絕」）
- **回應對方最強的論點**：astra 與 sol 引用 ADR-0011 主張「無法判定一律拒絕」，在「確實處於 git 工作目錄內、卻因 `.gitignore` 異常或 git 執行錯誤而答不出來」的情境下完全正確，因為此時若放行，建出的題目可能被 `git add` 靜默吃掉而讓 hook 與 CI 脫節。但對沒有安裝 git 或剛用 `npm create wxl` 建立、尚未 `git init` 的目錄而言，根本不存在會忽略路徑的 git 環境，若一併拒絕會讓這類老師完全無法出題。透過既有模式（[tests/__helpers__/upstreamDecision.ts:36-41](../../../../tests/__helpers__/upstreamDecision.ts#L36-L41) 的 `git rev-parse --is-inside-work-tree`，並分辨 `ENOENT` 與明確非 git 目錄）拆開兩種情況，既遵守 ADR-0011 的 fail-closed 原則，也不誤傷無 git 老師。
- **可以接受的次佳方案**：僅在 `ENOENT`（未安裝 git）與 `LC_ALL=C git rev-parse --is-inside-work-tree` 明確回報非 git repository 時略過並印提示，其餘任何異常結束碼一律拒絕。

## 對同意事項的異議
無
