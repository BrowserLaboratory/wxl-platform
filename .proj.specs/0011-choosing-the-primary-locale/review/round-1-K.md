<!-- Round 1, axis K. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# 第 3 軸：契約衝突（K），第 1 輪審查結果

審查範圍：`spec.en.md`（blob a8ce8df8…）與 `traceability.md`（blob 1498f8ac…），都是工作樹裡的檔案；對照的程式碼在 HEAD `6951273`。依凍結 prompt 的要求，每一條都標明哪些是我直接讀到的、哪些是推論。所有路徑都相對於 ``。共 21 條：P0 0、P1 3、P2 18。

---

## P1

**K-1　README「搬到語系資料夾」一節有一句會變成錯的，Area C 沒有涵蓋**
- **位置**
  - `traceability.md:415-419`（C1–C5）
  - `traceability.md:274`（Overridden contracts 只列 0010 B86）
  - `README.en.md:279`、`README.md:270`
- **違反的契約**
  - 0010 B84（`0010…/traceability.md:2025`）規定這一節要寫「without it `pnpm range:upgrade` stops with UP-E06 (`upstream`) until epic 0011」。
  - 本 spec 自己的約束（`traceability.md:447-448`）：每張票帶它所出貨行為的文件列，「so `main` never describes something it does not do」。
- **證據（直接讀到）**
  - README.en.md:279 原文：「A range whose `range.json` has no `upstream` field upgrades only with `--from <version>`; without it `pnpm range:upgrade` stops with UP-E06 (`upstream`) until epic 0011.」README.md:270 是同一句的中文版。
  - D14 把這個情況改成 UP-E04。
  - C2 只管「The setup record and the primary locale」一節，C5 只管升級一節，沒有任何一列點名「Moving to the locale folders」。
  - Overridden contracts 只取代 B86，沒有提到 B84。
- **影響**：D14 那張票落地後，`main` 上的 README 仍然寫著 UP-E06，與實際行為相反。
- **信心**：高
- **建議**：新增一列 C 列涵蓋兩份 README 的這一節，並在 Overridden contracts 補上 0010 B84。

**K-2　V5 允許不開 Browser 面板，也沒有用 preview deployment，卻沒有宣告例外**
- **位置**：`traceability.md:438`（V5）、`:441`、`:428-430`
- **違反的契約**
  - AGENTS.md hard rule 4：「for challenge pages open the Browser panel」。
  - `docs/agents/workflow.md:160-162`：「Here the surface is the preview deployment … A challenge page is checked with its Browser panel open」。
- **證據（直接讀到）**
  - 第 441 行：「V5 uses the Browser panel or agent-browser」。用「or」等於允許只用 agent-browser、不開 Browser 面板。
  - V5 打開的是題目頁（「open the page … the tools work」），正是 hard rule 4 管的對象。
  - Stage 8 計畫寫明「No GitHub repository, tag or fixture branch is made」，V5 在本機的 throwaway clone 建置，不是票的 preview deployment。spec 沒有說它覆寫 workflow.md 的這一段。
- **影響**：照字面執行的人可以合法跳過 hard rule 4，第 8 階段的證據會少掉呈現層。
- **信心**：中
- **建議**
  - 把「or」改成「agent-browser 驅動真實頁面，並打開 Browser 面板」。
  - 明寫 V5 為什麼不用 preview deployment，並標成對 workflow.md 的明示例外。

**K-3　說「沒有對應的連結會讓建置失敗」，與 0010 D12 和 ADR-0008 的說明矛盾**
- **位置**
  - `traceability.md:190`（status 0 的第三行輸出）
  - `spec.en.md:126`（「Links are copied as written; the build reports one that has no counterpart.」）
  - `traceability.md:40`（D16）
- **違反的契約**
  - 0010 D12（`0010…/traceability.md:71`）：dead-link 檢查是「resolves a link against URLs and then compares it with source paths」。
  - ADR-0008 的 2026-11-15 註記：raw HTML 連結、components 產生的連結不檢查。
- **證據**
  - 直接讀到：canonical string 是「one that has no counterpart in platform/<L>/ fails the build」。
  - 推論：主語系說明頁裡的絕對連結（例如 `/guide/notes`）複製到翻譯資料夾後，仍然指向主語系那一頁。那一頁存在，所以 dead-link 檢查會通過，不會讓建置失敗。只有相對連結才會被這個檢查擋下。
- **影響**：這段文字老師會照著讀，以為建置能擋下所有沒對應的連結，結果譯文頁默默連回主語系頁。
- **信心**：中
- **建議**：改寫成「相對連結在 `platform/<L>/` 沒有對應時建置會失敗；絕對連結仍然指向原本的頁面」。

---

## P2

**K-4　識別碼引用慣例自相矛盾**
- **位置**
  - `traceability.md:18-19`（「a bare id is this spec's. Q, R and G cite the stage 1 note」）
  - `spec.en.md:4-7`
- **證據（直接讀到）**
  - 矩陣的 Area Q、R、G 也用同樣的字母和編號（Q13、R4、G8…）。所以 D1 的 Source「Q13」、D6 的「R4」、D8 的「G8」與矩陣列撞號。AC-1「(Q1–Q5)」依第 19 行的規則會被讀成第一階段筆記的 Q1–Q5。
  - 不少他 spec 的 id 沒有加前綴：
    - 0005 的 N7（`:68`）、P4／P5、X7／X8、S3／S5／S6；
    - 0006 的「Report R4」（`:37`），與本 spec 的矩陣列 R4 撞號；
    - R7 的「PublishError D2」，與本 spec 的 D2、以及 0005 prepareDist 的 D1 編號體系都撞號。
- **影響**：讀錯出處，追溯會失準。
- **信心**：高
- **建議**：第一階段的 id 加前綴（例如 `G-R4`），他 spec 的 id 一律寫成「0005 N7」的形式。

**K-5　0006 的 anchor files／`ANCHOR_PATHS` 沒有交代**
- **位置**：`traceability.md:266`、`:278-282`
- **違反的契約**
  - 0006 traceability:144 把 anchor files 定義成「the files of 0004's anchors A1–A9 and the deploy template」。
  - UP-A12 的文字是「upstream changed files pnpm fork:init writes」（`messages.mjs:337-338`）。
  - `merge-plan.mjs:41-53`（0010 D107）列出 9 個 anchor 檔案。
- **證據（直接讀到）**
  - 本 spec 新增 fork:init 會寫的 anchor A10（`range.json`）和 A11（`_redirects`）。
  - 這兩者既沒列進 Overridden contracts，也沒列進「Checked and not changed」。
- **影響**：會有兩種讀法。
  - 把 `_redirects` 加進 `ANCHOR_PATHS`：幾乎每次 release 都會冒出 UP-A12。
  - 不加：UP-A12 的文字不再完整。
- **信心**：中
- **建議**：明寫 `ANCHOR_PATHS` 不變，理由是 D13 另外處理 `_redirects`。

**K-6　D18 對 status 3 的定義與 create:challenge 的既有契約不一致**
- **位置**：`traceability.md:42`（「3 is each command's "stopped after writing began"」）
- **違反的契約**
  - `scripts/create-challenge.ts:15-20`：3 是「the scaffold was written but keygen failed (W2)」。
  - 0007 D13：3 比照 `challenge:retype` 的 keygen／IO 錯誤。
  - T-0040 的待決項：「a new status, or 3 with a message, decided at the start」。
- **證據（直接讀到）**
  - create:challenge 寫入 scaffold 途中失敗，目前是未捕捉的例外，不會得到 3。
  - D21 說 T-0040 維持 pending，但 D18 的措辭已經預設了 T-0040 的答案。
- **信心**：中
- **建議**：改成「3 是 create:translation 自己的 stopped-while-writing；create:challenge 的 3 意義不變」。

**K-7　0010 D112 的前提被 D11 推翻，spec 沒有交代**
- **位置**：`traceability.md:32`（D8）、`:35`（D11）
- **違反的契約**
  - `create-wxl/src/layout-move.mjs:1-4` 的註解：「create-wxl cannot import the site's modules (D112), so the locale list and the page predicate … are literal copies」。
  - `.vitepress/locales.ts:1-3` 的註解：「the one, import-free enumeration」。
- **證據**
  - 直接讀到：R6 要求 `dist/redirects/` 收入 generator 經由相對 import 摸到的每個模組，包括 `.vitepress/locales.ts` 和 `source-layout.ts`（後者含 `classifySourcePath`）。
  - 推論：create-wxl 套件從此其實帶著網站模組，D112 的「不能 import」前提不再成立。D8 卻讓字面副本繼續存在，還再加一份。
- **信心**：中低
- **建議**：說明為什麼保留字面副本，或把 D112 列進 Overridden contracts。

**K-8　`redirectsFor` 不讀 `range.json`，與 0010 D123 不一致**
- **位置**：`traceability.md:35`、`:275`
- **違反的契約**
  - 0010 D123：「the generator (both modes) … reads it before the layout check」。
  - `scripts/generate-redirects.ts:21-24` 的註解：「Full mode reads the primary locale P from range.json first (D123)」。
- **證據（直接讀到）**：`redirectsFor(root, primary)` 由呼叫者傳入 P。Overridden 只處理了 `generateFor` 的那一句註解。
- **信心**：中低
- **建議**：Overridden 一併列入 D123 與 generator 的檔頭註解。

**K-9　「原廠靶場」用語與 P4／P5 衝突，CW-E09／CW-E10 的條件也沒列入覆寫**
- **位置**：`traceability.md:261`、`:265`、`:329`（R4：CW-E10「rule P5」）
- **違反的契約**
  - 0005 的 vocabulary（`0005…/traceability.md:77`）：pristine range 是「after P1–P4, before any setting is applied」。
  - GLOSSARY 原廠靶場：「老師還沒改過的靶場內容」。
  - 0005 CW-E09／CW-E10 的條件列（`:186-187`）：「a P1–P3 rule failed」、「during P1–P4」。
- **證據（直接讀到）**
  - 建立路徑上，P4 寫入老師選的值，P5 依老師的選擇重產 `_redirects`。
  - generator 拒絕時，訊息會是「CW-E10：原廠靶場處理規則 P5 失敗」（`messages.mjs:566` 的格式）。
  - CW-E09／CW-E10 的條件列不在 Overridden contracts 裡。
- **信心**：中
- **建議**
  - P5 不要歸在「原廠靶場處理」下，或另給一個錯誤碼並附上 generator 的訊息。
  - 補列 CW-E09、CW-E10 這兩列的覆寫。

**K-10　「setup flag」的說法與 0005 的定義不符，R7／R8 也漏列**
- **位置**：`traceability.md:27`（D3）、`:28`（D4）、`:262-264`
- **違反的契約**
  - 0005 R7「asks five questions」（`:38`）。
  - 0005 vocabulary：「setup：asking S1–S5, applying them with the engine…」（`:78`）。
  - 0005 R8：只帶 engine。
  - README.en.md:201：「To get only the unconfigured files … add `--no-setup`」。
- **證據（直接讀到）**
  - D3 稱 `--primary-locale` 為 setup flag，所以和 `--no-setup` 衝突。但 D4 說引擎看不到這個值，它是在 P4 套用的。
  - 而且 `--no-setup` 時 P4 仍然記錄 `zh-TW`。
  - R7、R8 與 vocabulary「setup」都不在 Overridden contracts 裡。
- **信心**：中低
- **建議**：補列這些覆寫，並說明拒絕 `--no-setup --primary-locale` 的理由。

**K-11　D13 的「i.e. M12」寫錯條件，R4 那行的理由也不適用新情況**
- **位置**：`traceability.md:37`、`:273`、`:419`
- **違反的契約**
  - 0006 M12 的條件是「b, o, t present, no two ≡」（`0006…/traceability.md:237`）。
  - 0010 D120 的文字：「since _redirects follows the range's primary locale」。
  - README.en.md:227 寫的條件是「only when … old-layout upstream」。
- **證據（直接讀到）**
  - 「雙方都改了」包含 o ≡ t 的情況，也包含被 P-1–P-10 這些前置檢查先攔下的路徑，這兩種都不是 M12 處理的。
  - `zh-TW` 靶場雙方都新增題目時，沿用的理由字句說不通。
  - C5 沒有要求改第 227 行的條件句。
- **信心**：中
- **建議**：條件直接寫成「o≢b 且 t≢b」，不要寫「i.e. M12」；新情況另給一句理由；C5 補上第 227 行。

**K-12　指令範例的寫法與 0006 不同**
- **位置**：`traceability.md:111`（`pnpm range:upgrade -- --from 4.0.0`）
- **違反的契約**：`0006…/traceability.md:159` 的寫法是 `pnpm range:upgrade [--from …]` 與 `npm run range:upgrade -- [--from …]`，`--` 只用在 npm。
- **證據**
  - 直接讀到：`argv.mjs:31-34` 遇到 `--` 就結束旗標解析；`:123` 在 upgrade 模式下，之後的位置參數一律 CW-E02。
  - 推論：如果 pnpm 把 `--` 原樣傳下去，這個範例會失敗。
- **信心**：寫法不符這點高；實際會不會失敗是中低。
- **建議**：改成 `pnpm range:upgrade --from 4.0.0`。

**K-13　常設授權的轉述漏了「確認」**
- **位置**：`traceability.md:12-14`
- **違反的契約**：`docs/agents/workflow.md:123-125`：「shown to the user as a short decision summary **and confirmed** before it is implemented」。0010 的 traceability:30-31 保留了「confirmed」。
- **證據（直接讀到）**：本 spec 只寫「still shown to the user as a short summary before it is implemented」。
- **信心**：中
- **建議**：補回「and confirmed」。

**K-14　「骨架」撞名，C6 也沒交代 glossary test 的規則**
- **位置**：`traceability.md:101`、`:420`（C6）
- **衝突對象**
  - `SKILL.zhTW.md:97` 用「骨架已寫入」指 create:challenge 的 scaffold。
  - T-0040 的中文段寫「題目骨架」。
  - `tests/unit/site/glossary.test.ts:316-339`：一個詞要嘛在 corpus 裡出現過，要嘛標 `_新造詞_`，兩者只能擇一。
- **證據（直接讀到）**
  - 新詞條「翻譯骨架」會與 wxl-create Step 8 出現在同一份檔案，兩個不同的東西都叫「骨架」。
  - C6 沒有說這個詞條要不要標 `_新造詞_`，以及 README 用到它時要怎麼處理。
- **信心**：中低
- **建議**：換一個詞，或在詞條的 `_Avoid_` 註明撞名；C6 明訂 `_新造詞_` 怎麼處理。

**K-15　K3 要求的中文字樣與同一檔案的既有寫法不一致**
- **位置**：`traceability.md:406`（K3）
- **證據（直接讀到）**
  - K3 要求 Step 7 寫成「結束狀態 N」。
  - 同一份 `SKILL.zhTW.md` 的 Step 2（`:93-100`，T-0031 定下的寫法）用的是「exit status N」。
- **違反的契約**：T-0041 的驗收條件是「The four files … say the same thing」，同一檔案內也應一致。
- **信心**：中
- **建議**：全檔統一用同一個詞。

**K-16　T-0041 被本 epic 接手後怎麼處理，spec 沒寫**
- **位置**：`traceability.md:44`（D20）、`:443-449`
- **對照的前例**
  - AGENTS.md hard rule 1：ticket id 是永久的。
  - 0010 D55 對 T-0060 的處理：「`/to-tickets` records the replacement in T-0060's file」。
- **證據（直接讀到）**：T-0041 仍是 pending（`T-0041…md:5`），spec 沒說新票要沿用 T-0041 還是取代它。
- **信心**：中低

**K-17　R12 讓 `runForkInit` 會丟例外，與程式碼註解的規則衝突**
- **位置**：`traceability.md:337`（R12：「throws, a programming error」）
- **違反的契約**：`scripts/fork-init.ts:497-503` 的註解：「A tree error … as a returned result, not a throw — only `parseForkInitArgs` throws (ForkInitArgError), for argument errors」。
- **證據（直接讀到）**：這一點沒有列入 Overridden contracts。
- **信心**：低

**K-18　D12 的前提與 0005 C28 不合**
- **位置**：`traceability.md:36`（D12 前提「The archive has no range.json」）、`:328`（R3）、`:314`（Q14）
- **違反的契約**：0005 C28 明列「archive with or without its own range.json」。
- **證據**：這是推論。如果壓縮檔自帶 `primaryLocale: "en"`（只有透過 `CREATE_WXL_COMMIT` 才可能），而老師選預設 `zh-TW`：
  - R3 會跳過重產；
  - 第一個 commit 的 `range.json` 寫 `zh-TW`，`_redirects` 卻是 en 版；
  - 結果 `redirects-generated.test` 會失敗。
- **信心**：中
- **說明**：這條也落在完整性軸的範圍。

**K-19　README 其他幾句會變得過時或不精確**
- **位置與內容（直接讀到）**
  - README.en.md:318、:352 與 README.md:309、:343：「`--site-name` sets … both home pages' range name」。D9 之後只改存在的首頁。
  - README.en.md:239-240：「A range not made with `npm create wxl` (no `range.json`)」。fork:init 之後這類靶場可能有 `range.json` 但沒有 `upstream`。
  - 0010 B85 規定的「no tool does it」被 C3 改掉了，但 B85 沒列進 Overridden contracts（只列了 B86）。
- **信心**：中
- **建議**：C2／C4／C5 補上這些句子，Overridden 補列 B85。

**K-20　用「fork」稱呼靶場**
- **位置**：`spec.en.md:25`、`:57`、`:233-234`
- **衝突對象**：GLOSSARY「range」的 `_Avoid_`：fork（「在 GitHub 上分叉只是建立靶場的一種方式，不等於靶場本身」）。
- **證據（直接讀到）**：spec 多處用「a fork」當名詞指 fork 出來的靶場。
- **信心**：低

**K-21　接受 `_redirects` 反覆衝突，卻沒對照 ADR-0008**
- **位置**：`traceability.md:37`（D13：「the measured merge conflicts as soon as upstream adds a challenge」）、`spec.en.md:221`
- **衝突對象**：ADR-0008 的 deciding constraint：「a range whose files sit where upstream's do merges cleanly」。
- **證據**：這是推論。en 靶場的 `_redirects` 每次 upstream 新增題目都會衝突，spec 接受了這一點，但沒有對照 ADR-0008 說明。這個成本在 0010 時已經存在。
- **信心**：低

---

## 檢查過、沒有發現衝突的項目

- 0004 T50 的錯誤順序、T54、T6、T2；0010 U114／U145／U152／U143／N11／D21／D105。
- 釘在 `upstream-config.test.mjs:378-428` 的那幾句（K5 和 C6 都已處理）。
- 0007 E1／Z1（`sentence-map.test.ts`）。
- 0010 D3 把 BOM 視為「不是 JSON」，與 A10 一致。
- PL 錯誤訊息的格式；ADR-0005、ADR-0009 不受影響；Charter。

計數：P0 0、P1 3、P2 18。
