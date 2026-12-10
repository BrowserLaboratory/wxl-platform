# Stage 7 安全審查：T-0080（繁中的匯出格式參考頁、語系完整性測試，並讓略過的測試顯示理由）

## 範圍

- worktree：`/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0080`，分支 `tickets/T-0080/zh-tw-reference-page-and-completeness-test`
- base：`7a4d6dab782e16096895f706c978b19b2ff5d723`；HEAD：`e02ad2f72656583c6dff21af2e1a47f645371bc4`（兩個 commit：`6e77755`、`e02ad2f`）
- 範圍是 committed 層的變更（共 19 個檔案）：
  - `platform/public/_redirects` 新增的一行 `/zh-TW/reference/*  /reference/:splat  302`（由 D154 依 `platform/zh-TW/reference/` 資料夾產生）；
  - `platform/zh-TW/reference/attack-log-export-format.md`（新頁面）與 `platform/zh-TW/guide/notes.md` 的一個連結；
  - 測試輔助程式與測試：`tests/__helpers__/upstreamDecision.ts`、`tests/site-smoke/site-smoke.spec.ts`、`tests/unit/site/locale-completeness.test.ts`、`tests/unit/scripts/upstream-guard.test.ts`、`tests/unit/site/primary-folder-links.test.ts`，以及另外九個檔案裡 D124 宣告的標題改寫；
  - 票與 `traceability.md`（revision 2.8）的文字變更。
- 這份報告寫的是 stage 6 修正回合之前審查的版本。修正回合改了繁中參考頁的用語、`locale-completeness.test.ts` 與 `site-smoke.spec.ts` 的測試內容，以及票與 traceability 的文字；沒有改 `_redirects`、`scripts/generate-redirects.ts` 或任何執行期程式碼，所以候選與判定的資料流沒有變。

## 方法

依專案 `.claude/skills/security-review/SKILL.md` 與上游方法論 `references/upstream-security-review.md`，以 spec 0010 的信任邊界 TB1 至 TB7、TB5（舊網址轉址目標）與 ADR-0005 為準。

| 階段 | 執行者 | 內容 |
|---|---|---|
| 第一關：找候選 | 一位 `harness-reviewer`（Opus 5.5，high），只讀 | 列出 7 個候選（C1 至 C7），不自行判斷是否誤報 |
| 第二關：判斷誤報 | 每個候選各一位獨立的 `harness-reviewer`，共 7 位 | 沿信任邊界追到可觀察的影響，對照 spec、方法論的排除條款與 ADR-0005 |

審查者只有 Read、Glob、Grep，沒有 shell：沒有執行 git、vitest、Playwright 或建置，所有結論都來自讀程式碼與推理。這次變更沒有碰任何題目的程式碼，所以 ADR-0005 的刻意弱點不適用。

## 結論

**成立的發現：0 項。7 個候選全部判為誤報（false positive）**：行為多半屬實，但不是這次新增的攻擊面、沒有跨越信任邊界，或屬於方法論的排除項目。

有一項殘留的證據缺口（C1）：stage 8 唯一的 open-redirect gate（S61）只列了 `/zh-TW/guide/…` 的 splat 輸入。它不是缺陷，這張票的 stage 8 會補一次觀察，見「給 stage 8 的殘留備註」。

## 候選與獨立判定

| 候選 | 位置 | 類別 | 候選者的嚴重度 | 判定（信心） |
|---|---|---|---|---|
| C1 | `platform/public/_redirects:76`；票 V-B3 列；`traceability.md` S61 | open redirect 與 stage 8 gate 覆蓋缺口（TB5、D118、D154） | low | 誤報（0.92），證據完整度的 P2 備註 |
| C2 | `platform/public/_redirects:76` | 同 origin 內的路徑混淆（`..%2F`） | low | 誤報（0.9） |
| C3 | `platform/public/_redirects:76`；`scripts/generate-redirects.ts:120-135` | 規則遮蔽 `platform/public/zh-TW/reference/` 下的靜態檔（可用性） | low | 誤報（0.87） |
| C4 | `tests/site-smoke/site-smoke.spec.ts:263-266、:299、:307` | 測試輔助程式把檔名直接放進 selector 與路徑 | low | 誤報（0.97） |
| C5 | `tests/unit/scripts/upstream-guard.test.ts:653-693` | D124 原始碼掃描的涵蓋範圍可被繞過 | low | 誤報（0.92） |
| C6 | `tests/unit/site/locale-completeness.test.ts:303` | 固定的 `tmpdir()` 路徑 | low | 誤報（0.95） |
| C7 | 票 :168、:205 | 正式站新增公開轉址規則，以常設授權核准 | low | 誤報（0.93） |

### C1：新的 splat 規則沒有構造輸入的 stage 8 觀察

- 候選的流程：攻擊者構造 `https://<range>/zh-TW/reference/<crafted>`（`//evil.example`、`%5Cevil.example`、`%2F%2Fevil.example`、`\/evil.example`）→ edge 比對到 `/zh-TW/reference/*  /reference/:splat  302` → Location 帶著構造後綴。
- 獨立判定：誤報。理由：
  1. 構造上不會轉到別的 origin。目標以字面值 `/reference/` 開頭；不論 splat 展開成什麼，Location 都不會以 `//` 或 `/\` 開頭，也不帶 scheme，瀏覽器只會當成同 origin 的路徑。D154（`traceability.md`）的「每個目標都以字面名稱開頭，不以請求文字開頭」正好排除了 T-0077 SR-1 的唯一攻擊路徑。
  2. 不是新增的形狀。base 上的 `/zh-TW/challenge/*`（`_redirects:73`）與 `/zh-TW/guide/*`（`:75`）形狀完全相同；資料夾名稱 `reference` 是產生器從樹上讀出的字面值，符合 `^[A-Za-z0-9][A-Za-z0-9._-]*$`，攻擊者無法控制。S61 已在 guide 規則上觀察過 edge 對 splat 的 decode、正規化與 `\` 處理，同形狀的規則適用同一個證據。
  3. CRLF 注入與 `../` 路徑穿越都不成立：前者在 base 的 guide 規則上有同樣的暴露，不是新增的；後者的結果仍在同 origin。
- 殘留：覆蓋缺口確實存在（約 0.9），但屬於證據完整度。S61 的輸入只列 guide；V-B3 對 reference 規則只做一次正常輸入的 `curl -sI`。這不擋 stage 7。

### C2：同 origin 內的路徑混淆

- 判定：誤報。Location 永遠是 `/reference/…` 的同 origin 絕對路徑；`..%2F` 對瀏覽器是單一路徑片段，不會往上跳；就算 edge 解碼後落到別的路徑，最壞也只是同站的另一個靜態頁或 404，沒有憑證、`localStorage` 或跨 origin 資源可碰。方法論連 open redirect 這類低影響項目都要求極高信心才報，這個候選連 open redirect 都不是。
- 殘留（文件措辭，不是缺陷，信心約 0.6）：TB5 的「Protects」欄寫「at most one slug or splat segment after it」，而 splat 在 Cloudflare 可以跨多段；既有的 guide 規則也一樣。

### C3：規則遮蔽靜態檔

- 判定：誤報。規則由 D154 的 `oldAddressRules` 對 `platform/zh-TW/` 的每個頂層資料夾產生，新增 `reference/` 後自然多一條；「`public/zh-TW/` 底下路徑以頁面資料夾名稱開頭的檔案會被轉走」已寫進 spec（S69、S-O7、R-13）與 `README.md`。前提是老師自己在 `platform/public/zh-TW/reference/` 放靜態檔，沒有攻擊者，也沒有機密性或完整性影響；轉址目標仍以字面值開頭。
- 殘留（可用性，信心約 0.5）：stage 8 沒有實際觀察 `/zh-TW/reference/<靜態檔>` 在 Cloudflare 上的處理，所以 README 的敘述還沒有部署端的證據。這是文件正確性的驗證，不是安全缺陷。

### C4：測試輔助程式的檔名未跳脫

- 判定：誤報。`referencePageName()` 的檔名只來自 repo 裡 `platform/en/reference/`，能改檔名的人本來就有 commit 權限；`readdirSync` 的名稱不含 `/`，路徑穿越不成立；異常檔名最多讓 selector 語法錯誤而失敗（fail loud）。測試輔助程式不進出貨產物，屬方法論的硬性排除（只供測試使用的檔案）。
- 殘留（測試穩健性，信心約 0.5）：可在輔助程式斷言檔名符合 `^[A-Za-z0-9][A-Za-z0-9._-]*\.md$`。

### C5：D124 原始碼掃描可被繞過

- 判定：誤報。掃描只在開發者與 CI 執行 vitest 時讀 repo 自己的原始碼，沒有信任邊界；最壞的結果是某個 D124 測試在靶場或 fork 被略過時，標題少了略過理由，略過與否仍由 `upstreamOnlySkipReason` 決定。AC-61 規定 stage 6 的人工審查逐一確認每個宣告都用了 helper，掃描只是額外的機械化防線；今天所有 vitest 的 D124 宣告都是 `describe|it.skipIf(X !== undefined)(upstreamOnlyTitle(...))` 的形式，沒有漏網的寫法。括號不閉合時檔案本身就是語法錯誤，vitest 會先失敗。
- 殘留（測試品質，low）：可改用 TypeScript AST，或擴大比對的寫法與副檔名；已列為 quality-only 清理（F15）。

### C6：固定的 tmpdir 路徑

- 判定：誤報。`loadCompleteness` 在有略過理由時第一行就 return，那個路徑完全不被讀、寫或 stat，所以就算被別人先建立也不會被讀到或執行；macOS 的 `tmpdir()` 是每位使用者各自的目錄。
- 殘留（測試有效性，信心約 0.4）：若日後有人讓 `loadCompleteness` 先讀樹再判斷，而該路徑剛好存在且是空目錄，這個測試抓不到。stage 8 的 V-B7 會在 F-2 觀察真正的略過（F7）。

### C7：以常設授權核准新的公開轉址規則

- 判定：誤報。規則在構造上就排除 open redirect（見 C1）；產生器沒有改（`scripts/generate-redirects.ts` 不在 diff 內）；`redirects-generated.test.ts` 會檢查 `_redirects` 與產生器輸出逐位元組相同。流程面也不成立：票的 Comments 引用了使用者 2026-12-08 的授權原話與範圍，這條規則「依計畫決定並列給使用者」，符合「每一項核准仍要列給我看」。方法論把 Markdown 文件與理論性的最佳實務觀察列為排除項。
- 殘留（可讀性，信心約 0.4）：票的 open item 2 標題仍寫「needs the user」，沒有對照 Comments 的決定。

## 成立的發現

無。

## 給 stage 8 的殘留備註

| 項目 | 殘留內容 | 處理 |
|---|---|---|
| C1 | S61 只列 `/zh-TW/guide/…` 的 splat 輸入；新規則 `/zh-TW/reference/*` 沒有構造輸入的 edge 觀察 | 這張票的 stage 8 加一組 S61 風格的額外觀察：對 `/zh-TW/reference/` 後接 `//evil.example`、`%5Cevil.example`、`%2F%2Fevil.example`、`..%2F` 的 GET，記錄 Location 與 0 個 off-origin（只記錄，不判斷）。補在 V-B3 的 terminal 觀察，或與 V-S2 同法 |
| C2、C3 | TB5 措辭與 README 的「仍會轉走它」沒有部署端證據 | 同一次 stage 8 觀察可順帶記錄 `/zh-TW/reference/..%2Fx` 的 Location；靜態檔遮蔽的觀察由使用者決定要不要做 |
| C6 | skip 分支的測試只證明 helper 的分支 | V-B7 在 F-2 觀察真正的略過 |

## 檢查了什麼

- 追蹤的資料流：資料夾名稱經 `oldAddressRules` 與 `OLD_ADDRESS_NAME` 到 `_redirects:76`，再到 edge 的 Location；`primaryFolderLinks` 對 `zh-TW/guide/notes.md` 新連結的解析（來源是 repo 作者，TB2，沒有攻擊者可控的輸入）；測試輔助程式從檔案樹讀名稱到 selector 與路徑；`upstreamOnlyTitle` 與 `upstreamOnlySkipReason` 回傳固定字串，沒有注入；`!== undefined` 與原本的 truthy 判斷在理由恆為非空字串時等價。
- 讀過的檔案：`platform/public/_redirects` 全檔、`scripts/generate-redirects.ts` 相關段落（:96-135、:406-423）、`spec.en.md` 的 TB1 至 TB7、`traceability.md` 的 S60、S61、D154、revision 2.8、`README.md` 相關段落、中英兩版參考頁（逐句比對安全語意：身分無驗證意義、雜湊只代表內部一致、可重算、精簡模式保留的內容、控制字元與雙向控制字元的移除、`traces` 不是「沒發生」的證據、Markdown 外層不在 checksum 範圍，沒有發現語意偏移；頁面沒有 raw HTML 與 `{{` mustache）、五個測試檔的新增段落，以及其餘九個測試檔的宣告改寫。
- 結論重點：新增的唯一執行期表面是 `_redirects` 的一行，形狀與既有兩條相同、目標以字面值開頭；其餘都是文件與測試。沒有秘密或憑證出現在 diff 或票的文字裡。

## 沒有涵蓋的範圍

- 沒有實際執行任何東西：沒跑 vitest、Playwright、建置或 git，所有結論來自靜態閱讀與推理。
- 沒有觀察 Cloudflare edge 的實際轉址行為（splat 的 decode 與正規化、`\` 的處理、轉址與靜態資源誰優先）；這等 stage 8 的 S60、S61、V-B3 在 preview 上驗證，也是 C1 至 C3 的前提。
- GitHub Pages 不讀 `_redirects`，所以 F-3 與以 GitHub Pages 為主的靶場沒有轉址面，沒有分析。
- 沒做依賴掃描（既有的 Dependabot 警示不在這次 diff 內）；可用性與 rate limiting 只在相關處順帶提到。
- 沒有重審 `primaryFolderLinks` 外掛、`pageList.ts`、`source-layout.ts` 本身（T-0077 的程式碼，這次沒變更），只看了新增測試怎麼呼叫它們。
- 沒有做跨票的串鏈分析（chain analysis）；那是 epic close-out 的工作。
- 中文翻譯只檢查了安全語意；散文品質由使用者在 stage 6 審閱。

## 聲明

這份報告**不**主張整個專案是安全的。它只說：在上述範圍、方法與限制下，這次變更沒有成立的安全發現。
