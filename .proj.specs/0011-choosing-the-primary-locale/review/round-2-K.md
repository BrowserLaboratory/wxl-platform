<!-- Round 2, axis K. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# 第 3 軸：契約衝突（K），第 2 輪審查結果

我照凍結 prompt（`.proj.specs/0011-choosing-the-primary-locale/review/prompt.md`）執行，只讀工作樹裡的檔案：`spec.en.md`（blob a03bb966…）、`traceability.md`（blob b21bf7bf…），對照的程式碼在 HEAD `6951273`。下文的路徑都相對於 ``。每一條都標明哪些是直接讀到的、哪些是推論。

（說明：有一次我誤讀了主 checkout 的 `/Users/phoenix/dev/browserlab/wxl-platform/.proj.specs/OPEN-QUESTIONS.md`，隨後改讀工作樹裡的同一個檔案，結論只依據工作樹版本。）

---

## P1

### K-1　舊版面 fork 同時保有繁中首頁時，`--site-name` 由拒絕變成成功；既有 U114 測試的契約被默默推翻
- **位置**
  - `traceability.md:322`（覆寫列：0010 U114）
  - `traceability.md:424`（H3）、`:427`（H6）
  - 程式碼：`tests/unit/scripts/fork-init.test.ts:4956-4972`
- **違反的契約**
  - 既有測試註解寫明：U114 的拒絕「checked first (D107's order), whether or not the translation home is also present」。
  - 這個測試用 `it.each([true, false])` 對 `keepZhHome` 兩種情況都要求 `A7: platform/en/index.md is missing`、exit 1。
- **證據**
  - 直接讀到：本 spec 對 U114 的覆寫只寫「the primary locale's path, `platform/zh-TW/index.md` with no record (H6)」。H6 的輸入是「`platform/index.md` only」。
  - 推論：`keepZhHome = true` 的樹（有 `platform/index.md` 和 `platform/zh-TW/index.md`，沒有 `platform/en/index.md`，也沒有 `range.json`）正好就是 H3 的輸入，H3 的預期是 exit 0、只改繁中首頁。舊版面 fork 的典型樣子就是這樣：英文在 `platform/`，繁中在 `platform/zh-TW/`。
  - 推論：結果是 `fork:init --site-name` 不再提示「這是舊版面」，只改 `platform/zh-TW/index.md`。舊版面在根目錄的英文首頁 `platform/index.md` 保留舊名稱，而且沒有任何警告。
- **影響**
  - 照 H3 實作會讓既有測試的 true 分支轉紅，實作者只能自己決定要改測試還是改行為。
  - 舊版面的 fork 會被靜默地改掉一半。
- **信心**：測試衝突是高；行為影響是中。
- **要求等級**：P1
- **建議**
  - 在覆寫表寫明 U114 的 `keepZhHome = true` 分支怎麼處理。
  - 或者讓 A7 在 `platform/index.md` 存在時另外回報舊版面（例如沿用 PL-E08 的說法），並補一列 H 列。

### K-2　`main` 上的 README 會描述還沒發布的 create-wxl 行為，與本 spec 自己的約束和 0005 的前例相衝
- **位置**
  - `traceability.md:477`（C1）、`:478`（C2 要求寫 UP-E04）、`:481`（C5 要求寫 R4 那一行）
  - `traceability.md:511-512`（「so `main` never describes something it does not do」）
  - `spec.en.md:230-231`（Out of Scope R39：老師要等下一個發布版本才拿得到 create-wxl 這一半）
- **違反的契約**
  - 本 spec 第 511-512 行的約束。
  - 0005 的前例：`create-wxl/test/upstream-config.test.mjs:243-246`（S-20）要求 README 的 create-wxl 小節註明「需要先發布」（「this README merges before that happens」）。
- **證據**
  - 直接讀到：`range:upgrade` 是 `npx --yes create-wxl@latest upgrade`（`package.json:37`），`npm create wxl` 取的也是 registry 上的版本。
  - 推論：C1、C2、C5 的票一落地，README 就會教老師用 `npm create wxl … --primary-locale en`，並說明 UP-E04 和新的 R4 行。在新版發布之前，registry 上的版本對 `--primary-locale` 回 CW-E02，對缺少 `upstream` 的情況仍回 UP-E06。C 列沒有要求加上「需等發布」之類的註記。
- **影響**：從落地到發布的空窗期，照 README 操作的老師會撞上與文件不符的錯誤訊息。
- **信心**：中
- **要求等級**：P1
- **建議**：C1、C2、C5 比照 0005 的 S-20 加一句「這需要 create-wxl 的下一個發布版本」，或者把 create-wxl 相關的 README 列延到發布之後。

---

## P2

### K-3　新的檢查代號 `G1` 與既有代號撞號，也違反本 spec 自己的引用慣例
- **位置**
  - `traceability.md:389`（L7：「the new check id `G1`」）
  - `traceability.md:22`（「Q, R and G cite the stage 1 note」）
  - `traceability.md:335`（「0005 G1–G4」）
- **衝突對象**
  - 0005 的 git 步驟 G0–G4（`.proj.specs/0005-create-wxl/traceability.md:291-295`）。
  - 第一階段筆記的事實 G1–G15（本 spec 第 12-13 行引用）。
  - `create-wxl/src/publish.mjs:41-52` 的 `CHECK_EXPLANATIONS` 目前只有 D1、X1–X9。
- **證據（直接讀到）**
  - 第 1 輪 K-4 的處置把矩陣的 G 區改名，就是為了避免撞號。
  - 第 2 版卻新增了一個叫 `G1` 的發布檢查代號。依第 22 行的規則，單寫「G1」會被讀成第一階段筆記的 G1。
- **影響**：追溯失準。這是撞號問題的再犯。
- **信心**：高
- **建議**：改用不撞號的代號，例如 `D2` 以外的 `P`／`Y` 系列或 `X10`，並在第 21-24 行的慣例裡列出它。

### K-4　區域改名留下的殘跡
- **位置與證據（直接讀到）**
  - `traceability.md:483`（C7）：「L2 is amended here」。依第 21 行的規則，單寫的列號是本 spec 的，但本 spec 的 L2 是「create with `en`」，與 OQ-020 無關。
    - 推論：第 1 版原本寫的是 0005 的 R2，R→L 全面替換時一起被改掉了。對照的 OQ-020 原文（`.proj.specs/OPEN-QUESTIONS.md:810-811`、`:818`）談的正是 0005 R2。
  - `traceability.md:510`：「edited by areas Q and G; … by F, H and R」。Q、G、R 三區已經改名為 W、U、L（第 7-9 行），而第 22 行又規定 Q、R、G 指第一階段筆記。
  - `traceability.md:511`：「The READMEs are edited by C1–C5」漏了 C11，C11 也改兩份 README。
  - `traceability.md:313`：「R7 and the vocabulary entry」單寫 R7。依第 22 行會被讀成第一階段的 R7；從上下文看指的是 0005 R7。
- **影響**
  - C7 照字面無法執行。
  - 第 510 行的票切分約束指向不存在的區域。
- **信心**：C7 和第 510 行是高；R7 是中。
- **建議**：C7 改成「0005 R2」；第 510 行改成 W、U、F、H、L；第 511 行補上 C11；第 313 行寫成「0005 R7」。

### K-5　建立路徑上的 P4 寫入老師的設定，與「原廠靶場」的定義衝突；第 1 輪 K-9 的這一半沒有回應
- **位置**
  - `traceability.md:32`（D3）
  - `traceability.md:313`（P4 覆寫列）
  - `traceability.md:317`（「It is not a pristine rule: a 原廠靶場 stays what P1–P4 make」）
  - `traceability.md:373`（W13）
- **衝突對象**
  - `.proj.specs/0005-create-wxl/traceability.md:77`：pristine range 是「after P1–P4, before any setting is applied」。
  - `GLOSSARY.md:358`：原廠靶場是「老師還沒改過的靶場內容」。
  - `README.en.md:201`：`--no-setup` 產生的是「only the unconfigured files」。
- **證據**
  - 直接讀到：D3 讓 P4 在建立路徑上寫入老師選的 `primaryLocale`，`--no-setup` 時也寫 `"zh-TW"`。覆寫表把 0005 的 vocabulary「setup」列進去了，但「pristine range」沒有。
  - 直接讀到：第 1 輪的處置（`review/disposition.md:75`）只回應了 K-9 的「P5／CW-E10」那一半。
- **影響**：「原廠靶場 = P1–P4 的結果」的同一套規則，在建立路徑上已經帶著老師的設定，在升級路徑上沒有（D5）。同一個詞在兩條路徑上指的內容不同。
- **信心**：中
- **建議**
  - 把 P4 的「寫入選擇」從 P 規則中分出來（例如 P4 只寫 `upstream`，另一步寫 `primaryLocale`）。
  - 或者在覆寫表列入 0005 的 vocabulary「pristine range」與 README 第 201 行。

### K-6　覆寫 0010 D123 的理由對 create-wxl 不成立
- **位置**
  - `traceability.md:329`（「`redirectsFor(root, primary)` takes it, because the caller has not written `range.json` yet」）
  - `traceability.md:317`（step 9：在 P1–P4 之後才產生）
  - `traceability.md:32`（D3：P4 寫 `primaryLocale`）
- **衝突對象**：`.proj.specs/0010-primary-locale-layout/traceability.md:182`（D123：每個讀者都先讀 `range.json`）；`scripts/generate-redirects.ts:21-24`、`:388-392`。
- **證據**：推論。create-wxl 產生 `_redirects` 時，暫存資料夾裡的 `range.json` 已經由 P4 寫入 P，照 D123 讀檔就能拿到 P。只有 fork:init 的情況（`range.json` 最後才寫）符合這個理由。
- **影響**：對 create-wxl 而言，這是沒有必要的覆寫，而且 P 多了第二個來源（參數），可能與記錄不一致。
- **信心**：中
- **建議**：把理由限定在 fork:init。create-wxl 改呼叫讀記錄的版本，或者明寫為什麼仍然傳參數。

### K-7　fork:init 讀 `range.json` 時另起一套錯誤代號，與 0010 D113、D123 不一致，也沒有列入覆寫
- **位置**：`traceability.md:171-184`（A10 的錯誤表；「A read that fails for another reason is not caught」）
- **衝突對象**：0010 D113（`…/0010-primary-locale-layout/traceability.md:172`：「The tools that read `range.json` … report its failures with the same PL-E01–PL-E06 lines」），以及 D123（`:182`）。
- **證據**
  - 直接讀到：在帶 `--site-name` 時，fork:init 成為需要 P 的讀者，但它用的是 `A10: range.json …` 自己的文字。
  - 直接讀到：PL-E05 和 PL-E06 被合成一句；讀檔失敗（PL-E02 的情況）則是未捕捉的例外。
  - 直接讀到：「Checked and not changed」與覆寫表都沒有提到 D113 和 D123 的這一點。
- **影響**：同一個壞掉的 `range.json`，build 和 `create:challenge` 報 PL-E0x，fork:init 報 A10 或直接崩潰。README 的 PL 代號表不涵蓋 fork:init。
- **信心**：中低。升級本來就用 UP-E06 的 token，已經有不同代號體系的前例。
- **建議**：在覆寫表明列 D113、D123 對 fork:init 的例外與理由，或讓 A10 的文字帶上對應的 PL 代號。

### K-8　D24 讓 `pnpm build` 多了一種失敗，卻不在 PL 代號體系裡，README 也沒有記載
- **位置**：`traceability.md:53`（D24：「This also covers `redirects:generate`, `create:challenge` and `pnpm build`」）、`:473-487`（Area C 沒有對應的列）
- **衝突對象**
  - 0010 D113「One code family for build failures」（`…/0010…/traceability.md:172`）。
  - `README.en.md:285-304`：「When the build refuses a layout, the first line of its message starts with one of these codes」。
- **證據**
  - 直接讀到：`package.json:30` 的 build 會先跑 `pnpm redirects:generate`，它呼叫 `writeRedirects`（`scripts/generate-redirects.ts:432-439`），目前 `writeFileSync` 會跟著連結寫。
  - 推論：`platform/public` 是符號連結的靶場，以前 build 得過，D24 之後會失敗，而訊息不是 PL 代號，README 也查不到。
- **影響**：老師拿到 README 沒有記載的 build 失敗。
- **信心**：中
- **建議**：給 D24 的拒絕一個 PL 代號（或沿用 PL-E07 的說法），並補一列 C 列寫進兩份 README 的代號表。

### K-9　0010 D120 那一列寫「unchanged」，實際上 D120 的一句話被改了；0006 R4 和程式碼註解也沒有交代
- **位置**：`traceability.md:325`（「0010 D120 and U138 | … | unchanged; a line of its own appears …」）
- **衝突對象**
  - 0010 D120 的最後一句：「Runs that are not crossing print exactly what they printed.」（`…/0010…/traceability.md:179`）
  - 0006 的 R4 列，逐項列出 R4 的內容（`.proj.specs/0006-range-upgrade/traceability.md:313`）。
  - `create-wxl/src/upgrade-report.mjs:58-63` 的註解：「plus five conditional bullets」。
- **證據（直接讀到）**：D13 讓不跨版面的升級多印一行，正好推翻 D120 那一句。覆寫列卻寫「unchanged」，0006 R4 也沒有列入。
- **影響**：讀者會以為 D120 完全不變，可能保留「不跨版面的輸出不變」的斷言。
- **信心**：中
- **建議**：把「unchanged」改成「its last sentence is replaced」，並列入 0006 R4 和那段註解的條件數。

### K-10　C9 只涵蓋 `scripts/fork-init.ts` 檔頭的一部分
- **位置**：`traceability.md:485`（C9：「the usage and the anchor list name the flag, A10 and A11」）
- **衝突對象（直接讀到）**
  - `scripts/fork-init.ts:21-24`：「--site-name sets the site title (A6) and both home pages' hero name (A7). --rebrand cannot be combined with --host, --origin or --site-name」。D9 和 D6 之後，這兩句都會變錯。
  - `scripts/fork-init.ts:1362-1365` 的註解：「A mode: only the identity anchors (A1–A9) and the workflow … every file outside A1–A9 and the workflow is byte-identical (T3)」。
  - 另外，`create-wxl/test/upstream-config.test.mjs:383` 釘住檔頭的「range.json (create-wxl's setup record) is never rewritten in B mode」。C9 沒有提醒這一句必須保留，不像 C6 對 GLOSSARY 那樣寫明。
- **信心**：中
- **建議**：C9 明列這幾句，並加上「upstream-config.test.mjs 釘住的句子不變」。

### K-11　`create-wxl/src/layout-move.mjs` 註解寫的規則會變成假的
- **位置**：`traceability.md:37`（D8）
- **衝突對象（直接讀到）**：`create-wxl/src/layout-move.mjs:1-4`：「create-wxl cannot import the site's modules (D112), so the locale list … are literal copies」。
- **證據**：L6 讓套件帶著 `dist/redirects/.vitepress/locales.mjs` 等網站模組。D8 說明了為什麼保留字面副本，但那段註解的前提「不能 import」不再成立。覆寫表沒有列入這段註解，也沒有列 0010 D112。
- **信心**：中
- **建議**：在覆寫表加一列，把這段註解改成 D8 的理由。

### K-12　「If D10 changes」的指引有錯、也有漏
- **位置**：`traceability.md:76-88`
- **證據（直接讀到）**
  - 第 87 行指向「the last sentence of Solution's first two paragraphs」。但 `spec.en.md:38-40` 第二段的最後一句是「Setting the site name needs only the primary locale's home page.」，與 D10 無關。和 D10 有關的是第一句裡的「and regenerates the short links」。
  - 選項 C 那一欄漏列：
    - F15（提到 `_redirects` 不會被寫）、F16（產生器的載入）；
    - `spec.en.md:156-158` 與 `traceability.md:349-352` 的「It and fork:init also write `_redirects`」；
    - K5（wxl-fork-init）、C3／C4（README 描述 fork:init 會重產 `_redirects`）。
  - F12、F13 在選項 C 下整列「go」，但它們也涵蓋 `range.json` 的 dry-run 與重跑，應該是刪掉 `_redirects` 那一半，而不是整列刪除。
- **影響**：使用者若改選 B 或 C，照這張表改會改錯段落，也會漏改。
- **信心**：高
- **建議**：修正第 87 行的指引，並補齊上述各項。

### K-13　第 8 階段沒有在任何主機上驗證 `_redirects` 的行為，相關規則沒有列入例外
- **位置**：`traceability.md:328`（只覆寫 workflow.md 的 preview deployment 那一句）、`:489-505`（「No GitHub repository, tag or fixture branch is made」）
- **衝突對象（直接讀到）**
  - `docs/agents/workflow.md:88-91`：「When the epic's behaviour depends on a host (a deployment platform, its CI), the first ticket that touches deployment runs its stage 8 on a real, temporary instance of that host」。
  - `CONTRIBUTE.md:90`：改了 `_redirects` 時，「The only local command that exercises it」是 `pnpm pages:dev`。
- **證據**
  - 直接讀到：story 4 談的是「first CI run」。T6 的預期是「the target locale's numbered rule opens the new page」。
  - 直接讀到：V5 用 `pnpm docs:preview`，它不讀 `_redirects`。V1 用本機的 `pnpm test --run` 代替 CI。
- **影響**：短連結在 Pages runtime 上的行為與 CI 首跑都沒有驗證，也沒有說明為什麼可以不驗。
- **信心**：中低。產生器的輸出在 0010 已驗證過；TB5 說學習者看到的頁面不變。
- **建議**：把 workflow.md:88-91 和 CONTRIBUTE.md:90 列為明示例外並寫出理由，或在 V5 加一次 `pnpm pages:dev`。

### K-14　V1 用讀建置產物的方式驗證平台行為，沒有宣告是 hard rule 4 的例外
- **位置**：`traceability.md:497`（V1：「`.vitepress/dist/index.html` has `lang="en-US"`」）
- **衝突對象**：AGENTS.md hard rule 4：「Challenge and platform behaviour runs in the browser: drive the real page」。0005 是在 OQ-022 與它自己的覆寫列之下才採用讀檔驗證。
- **證據**：直接讀到。覆寫列第 328 行只處理 preview deployment，沒有處理「讀檔代替驅動頁面」。
- **信心**：中低
- **建議**：寫明 V1 的這一句沿用 0005 的覆寫與 OQ-022，或改由 agent-browser 讀取 `document.documentElement.lang`。

### K-15　K1／AC-15 要求 wxl-create 兩棵樹的檔案逐位元組相同，沒有宣告覆寫
- **位置**：`traceability.md:466`（K1）、`spec.en.md:194-195`（AC-15）
- **衝突對象（直接讀到）**
  - AGENTS.md：「Same-named skills may differ, tuned to each vendor's prompting guidance」。
  - `docs/agents/runtime.md:11-14`。
  - 0004 T78 是明文覆寫才讓 wxl-fork-init 保持相同。
  - T-0041 的驗收條件只要求「say the same thing」（`.proj.tickets/0007-gh-pages-range-fixes/T-0041-wxl-create-menus-use-words.md:33`）。
- **證據**：推論。兩棵樹的檔案行數相同（216／188），目前很可能一致，但沒有任何測試釘住。K1 卻寫「as today」，並把它變成驗收條件。
- **信心**：低
- **建議**：比照 0004 T78，在覆寫表明列這是對 runtime 自由調校的例外。

### K-16　新詞「翻譯骨架」和設定紀錄的新含義，沒有在同一個變更裡更新 GLOSSARY
- **位置**：`traceability.md:118`（vocabulary）、`:482`（C6 延到票裡）
- **衝突對象**：AGENTS.md：「update it in the same change that adds or changes a term」。
- **證據**：直接讀到。本次變更只新增 `.proj.specs/` 下的檔案，spec 卻已經在使用 translation skeleton 這個詞，也改變了「誰寫設定紀錄」。
- **信心**：低。0010 也是把 GLOSSARY 的修改延到票裡做。
- **建議**：寫明這是沿用 0010 的作法，或在 spec 變更裡先補上詞條。

### K-17　spec 預先占用票號；另外 T-0041 改成 done 的時機與 issue-tracker 的定義衝突
- **位置**：`traceability.md:88`（「T-0084 in the breakdown」）、`:513-514`（「it sets T-0041 to `done` when it lands」）
- **衝突對象（直接讀到）**
  - `docs/agents/workflow.md:81-82`：票號在第 4 階段配發。
  - AGENTS.md hard rule 1：票號全域、依序、永久。
  - `docs/agents/issue-tracker.md:80`：`done` 由 agent 在合併之後設定。
- **證據**：直接讀到。`.proj.tickets/` 目前最大的票號是 T-0083，所以 T-0084 是在第 2 階段就預先指定。「when it lands」可以被讀成在合併前的分支裡就改狀態。
- **信心**：低
- **建議**：改成「產生器那張票（第 4 階段配號）」；T-0041 寫成「合併後設為 done」。

### K-18　R4 新行的中英文意思不一致
- **位置**：`traceability.md:202`
- **證據**：直接讀到。英文是「do not merge it by hand」（禁止），中文是「不用手動合併」（不需要）。
- **影響**：中文讀者可能以為手動合併也可以。0005 要求兩種語言除了用字以外說的是同一件事。
- **信心**：中
- **建議**：中文改成「不要手動合併」。

### K-19　還有地方用「fork」稱呼靶場
- **位置**：`spec.en.md:38`（「does the same for a fork」）、`traceability.md:67`（「Does a fork's commit fix the file?」）
- **衝突對象**：`GLOSSARY.md:348`，range 詞條的 `_Avoid_: fork`。
- **證據**：直接讀到。第 1 輪 K-20 的處置是改稱 forked range，但這兩處還留著。
- **信心**：低
- **建議**：改成「a forked range」。

### K-20　D4 的標題說引擎「看不到」這個值，但 W17 說引擎會讀記錄
- **位置**：`traceability.md:33`（D4「The engine never sees create-wxl's value」）、`:376`（W17「the engine reads the record, H1」）、`spec.en.md:93`
- **證據**：直接讀到。內文的意思其實是「不在 argv 裡」，但標題的說法和 W17 互相矛盾。依 `create-wxl/src/run.mjs:382`，步驟 11 的引擎是在 P4 寫好 `range.json` 之後才執行。
- **信心**：中
- **建議**：標題改成「The engine argv never carries create-wxl's value」。

### K-21　「complete example」的骨架與它暗指的原始檔不一致
- **位置**：`traceability.md:243-263`
- **證據**：直接讀到。範例宣稱除了 TODO 那段以外「every line … is the source's, byte for byte」，標題用的也是 door-is-open 的「知的必要」。但 `platform/zh-TW/challenge/door-is-open/index.md:4` 的 `description` 比範例長得多，範例只截了前半句。
- **影響**：若有人拿真實的 door-is-open 檔案當 fixture 比對這個範例，會不一致。
- **信心**：低
- **建議**：標明是節錄，或換成完整的那一行。

---

## 檢查過、沒有發現衝突的項目

- 0004 T2、T3、T5、T6、T7、T50、T53、T54、T55、T56、T57；0004-S1 的新選項。
- 0005 的 Command grammar、Setup questions、Step order、CW-E09、CW-E13、C08、C28、Signals、X7、X8；`argv.mjs` 對值的檢查順序（W4、W5 與程式結構相符）。
- 0006 的 M12 條件、UP-E04、UP-E06、J4、U24；`merge-apply.mjs` 保留其他鍵。
- 0010 的 D21（`validateChallenge` 已經有 P 參數的前例）、D58、D105、U143、U145、U152、B84–B86、N11、U130、D130。
- 0007 的 D13、E1、Z1；`create:challenge` 的結束狀態與 `run` 的介面形狀。
- 被釘住的句子：wxl-fork-init 那一句（K5）、GLOSSARY 那幾句（C6）、glossary 測試的 corpus 規則（README.md 在 corpus 內，所以不必標 `_新造詞_`）。
- ADR-0005、0008、0009；Charter；hard rule 5、6、7；language.md（spec.zh-TW.md 在審查通過後才產生）。
- wxl-create 的 Step 2、4、7 引用的行號與項目都正確。

計數：P0 0、P1 2、P2 19。
