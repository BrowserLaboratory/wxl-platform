<!-- Round 2, axis C. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# Epic 0011 第 2 輪對抗式審查：完整性軸（C）

審查範圍：工作目錄中的 `.proj.specs/0011-choosing-the-primary-locale/spec.en.md`（blob a03bb96）與 `traceability.md`（blob b21bf7b），repository HEAD 6951273。依凍結的 `review/prompt.md` 執行。兩份檔案都全文讀過，也讀了第 1 輪的 `round-1-C.md` 與 `disposition.md`，用來避免重報已處理的項目。

比對過的程式與文件：
- `scripts/fork-init.ts`（參數、A6–A8、寫入階段、`writeAnchorFile`、檔頭、`main`）
- `scripts/generate-redirects.ts`、`scripts/create-challenge.ts`、`scripts/challenge-validate.ts`、`scripts/pre-commit.sh`
- `.vitepress/{locales,primary-locale,source-layout}.ts`
- `create-wxl/src/{run,argv,questions,upgrade,merge-apply,upgrade-report,publish,next-steps,messages}.mjs`、`create-wxl/bin/create-wxl.mjs`、`create-wxl/package.json`
- `create-wxl/test/layout-move.test.mjs`、`tests/__helpers__/upstreamDecision.ts`、`tests/unit/site/redirects-generated.test.ts`、`tests/unit/scripts/upstream-guard.test.ts`
- `.github/workflows/quality-gates.yml`、`.gitattributes`、`.gitignore`、`package.json`
- `README.en.md`、`GLOSSARY.md`、`.claude/skills/wxl-create/SKILL.md`、`.claude/skills/wxl-fork-init/SKILL.md`
- 0006 traceability 的 Merge table

沒有找到 P0 或 P1。第 1 輪的 C-1 到 C-28 大致都已落實，以下是剩下的缺口與新出現的問題。

---

## P2

### C-1　「Constraints on the ticket breakdown」還在用改名前的區名，也漏了 C11
- **位置**：traceability.md:510–511；對照 traceability.md:8–9、:22。
- **違反**：C 軸要求每一列都能正確追溯；第 2 版自己宣告 Q → W、R → L、G → U。
- **證據**（直接讀到）：
  - :510 原文：「`create-wxl/src/messages.mjs` is edited by areas Q and G; `scripts/fork-init.ts` by F, H and R.」
  - :22 又規定「Q, R and G cite the stage 1 note」，所以這裡的 Q、G、R 照字面讀，指的是第 1 階段筆記的編號，不是矩陣的區。
  - :511「The READMEs are edited by C1–C5」，但第 2 版新增的 C11 也要改兩份 README（「Moving to the locale folders」那節）。
- **影響**：第 4 階段拆票時可能把 W、U 區或 C11 分錯票。C11 那張票要是沒排到 README，`main` 會繼續寫 UP-E06。
- **信心**：高
- **建議**：改成「areas W and U」「F, H and L」「C1–C5 and C11」。

### C-2　「If D10 changes」表還有缺口，選項 C 那一欄也多刪了不依賴 D10 的內容
- **位置**：traceability.md:76–88；spec.en.md:107–117、:156–158；traceability.md:37、:303、:318、:349–351、:416、:509。
- **違反**：prompt 指定要審「If D10 changes」是否完整；表頭寫「these are replaced, and nothing else」。
- **證據**（直接讀到）：
  1. **選項 C 下會留下沒有 AC 的列。** :81 寫 AC-9 整條「go」，同時寫「of L13 and D24 only `writeRedirects`' half stays」。但 L13 只掛在 AC-9 底下（:536），留下的那一半就沒有任何 AC。
  2. **選項 C 多刪了內容。** :87 在 C 欄對 spec 的「Short links that match」寫「all」。可是這一節的 spec.en.md:113–114 是 D24 的句子（C 下要留），:116–117 是 D13 的升級提醒（與 D10 無關，U5–U8、AC-11 仍在）。照表處理，spec 散文會少掉 D13 與 D24。
  3. **沒列進表、但依賴選項 A 的地方：**
     - F16（:416，「the generator module is loaded only with it」：C 下 fork:init 根本不載入產生器）
     - D8 的理由句（:37，「the package now also carries the site's module inside the generator's copy」）
     - Type × boundary 的 `_redirects` 列（:303，「package state: altered or missing copy」）
     - 信任邊界表後那段（:349–351）與 spec.en.md:156–158 的「Both it and fork:init also write `_redirects`」（C 下 fork:init 不寫）
     - 拆票限制「Pure parts … go first: `redirectsFor`」（:509）
     - Overridden contracts 中 0004 T3 那列（:318）提到 A11、引用 D11，卻沒有標 (D10)
- **影響**：使用者若改選 C，照表修改會留下孤兒列與過期的散文，還會誤刪 D13 與 D24 的說明。
- **信心**：中高
- **建議**：
  - C 欄把 L13 留下的那一半改掛到 AC-12 或 AC-14，或者另立一條 AC。
  - 「Short links that match」在 C 欄改成「除 D13 與 D24 句以外」。
  - 把上面列出的各處補進表裡。

### C-3　D24 對既有指令的副作用沒有列；AC-9 寫「no command」，但列只涵蓋四個呼叫者
- **位置**：traceability.md:53 D24、:395 L13；spec.en.md:182–183 AC-9；package.json:28、:30；scripts/generate-redirects.ts:432–439、:673。
- **違反**：每個規則能產生的組合都要能走到 AC。這也是使用者全域守則第 5 條「加保證要做副作用檢查」。
- **證據**：
  - 直接讀到：D24 寫「This also covers `redirects:generate`, `create:challenge` and `pnpm build`」。
  - 直接讀到：`pnpm build` 與 `pnpm dev` 都會跑 `pnpm redirects:generate`，最後進到 `writeRedirects`（package.json:28、:30）。
  - 推論：`_redirects` 是連結的靶場，原本 build 會寫穿連結並成功；D24 之後 `pnpm build`、`pnpm dev`、Cloudflare Pages 的建置都會 exit 1。`create:challenge` 會變成 status 2。
  - L13 只列 `writeRedirects`、`redirectsFor`、fork:init、`create:translation`。這些既有指令的結束碼、輸出文字與「連結目標不變」都沒有列。
- **影響**：既有指令的行為改了，卻沒有列可以驗收。AC-9 的全稱句判斷不了。
- **信心**：中高
- **建議**：L13 補上 `pnpm redirects:generate`（exit 1，訊息點名路徑）、`create:challenge`（status 2）、`pnpm build`（exit 1）；或者把 AC-9 縮小成「the four callers L13 names」。

### C-4　fork:init 新建的 `range.json` 沒進 commit 時，hook 會把 `_redirects` 改回 zh-TW
- **位置**：traceability.md:67（D10 量測）、:406 F6、:499 V3；scripts/pre-commit.sh:48–49、:618。
- **違反**：C 軸要涵蓋重跑順序與 repository 狀態；也涉及 User story 5。
- **證據**：
  - 直接讀到：hook 依 index 裡的 `range.json` 產生 `_redirects`，寫入並 stage，「Afterwards the working tree's `_redirects` equals the staged one」，並印出「replaced your version …」。
  - 推論：F6 在 fork 裡新建的 `range.json` 是 untracked。老師若用 `git commit -a`（只會 stage 已追蹤、改過的 `_redirects`），或只 stage `_redirects`，index 裡就沒有 `range.json`。hook 會用 zh-TW 產生並覆寫工作目錄的 `_redirects`，而工作目錄的 `range.json` 仍寫 `en`。
  - D10 只量了反方向（只 stage `range.json`）。V3 也沒寫 commit 指令。
- **影響**：老師以為已經切到 `en`，但 commit 與部署出去的站仍是 zh-TW；本機 `pnpm build` 卻會產生 `en` 的版本，兩邊不一致。
- **信心**：中
- **建議**：F 區加一列寫明這個順序的期望（例如 fork:init 在新建 `range.json` 時提醒要一起 commit）；V3 寫明用 `git add -A` 或指名路徑。

### C-5　產生器模組載入失敗時的結果沒有定義
- **位置**：traceability.md:40 D11、:390 L8、:416 F16；spec.en.md:235–236；create-wxl/bin/create-wxl.mjs:84–91（engine 的先例）。
- **證據**：
  - create-wxl：雜湊驗過之後，`loadRedirects()` 仍可能 reject（例如 `yaml` 解析失敗或模組拋錯）。這時是 CW-E13、CW-E16 還是 CW-E14，沒有寫。
  - fork:init 的命令列：動態 import 工作樹裡的 `scripts/generate-redirects.ts`（以及它 import 的 `challenge-numbers.ts`、`.vitepress/*.ts`），只要其中一個被改壞就會拋錯。這時是 A11 tree error 還是未捕捉的例外，也沒有寫。
  - 推論：fork-init 目前的 `main()` 是同步函式，沒有對應的處理。
- **影響**：兩位實作者可能給出不同的結束碼與訊息，測試也釘不住。
- **信心**：中
- **建議**：L8 與 F16 各補一個「import 失敗」的子案例，寫明代碼。

### C-6　`platform/public/` 或 `platform/` 不存在時沒有列
- **位置**：traceability.md:392 L10（「the file is created when missing」）、:395 L13、:455 T8；generate-redirects.ts:669–672、:437；fork-init.ts:634。
- **證據**：
  - 直接讀到：CLI 會先檢查 `platform/public` 是否存在；`writeRedirects` 本身遇到不存在會 `ENOENT`；fork:init 的 `writeAnchorFile` 會 `mkdirSync(recursive)` 建出資料夾；`checkSourceLayout` 在 `platform/` 不存在時拋出原生的 `ENOENT`。
  - 推論：A11 會建出 `platform/public/`；`create:translation` 會拿到 status 2，訊息是原生 `ENOENT`；`platform/` 不存在時，`create:translation` 的第 4 項檢查會拿到非 `SiteLayoutError` 的例外（create-challenge.ts:357 是 rethrow）。
- **影響**：三個寫入者在同一種樹狀態下的行為不一致，也沒有被釘住。
- **信心**：中低
- **建議**：L10、L13、T8 補「`platform/public` 不存在」，T1 補「`platform/` 不存在」。

### C-7　T4 的目標語系資料夾邊界不夠細
- **位置**：traceability.md:451 T4、:238 reason 8、:46 D17。
- **證據**：
  - T4 只寫「also when `platform/<L>/challenge/` does not exist yet」。`platform/<L>/` 整個不存在（User story 7 那位刪光英文頁的老師）的情況沒有寫，包括沒有 `platform/<L>/index.md` 時 build 與 T7 是否仍然通過。
  - `platform/<L>/challenge` 是一般檔案而不是資料夾時，`mkdir` 會失敗：是 status 3 還是 reason 8，沒有寫。
- **信心**：中低
- **建議**：T4 拆出「`platform/<L>/` 不存在」，T9 補「父路徑是檔案」。

### C-8　作業系統維度：`create:translation` 與 D24 不在跨作業系統的 CI job 裡
- **位置**：traceability.md:225（「Paths are printed with `/` on every system」）；.github/workflows/quality-gates.yml:307–353；spec.en.md:199–215。
- **證據**（直接讀到）：`fork-init-cross-os` 只跑 `fork-init.test.ts`、`upstream-guard.test.ts` 與 create-wxl 的測試。`create:translation` 的測試、`redirectsFor` 與 D24 的 `lstat` 測試只在 Ubuntu 上跑。spec 對 Windows 的承諾（路徑一律印 `/`；Windows 上連結的 `lstat` 行為）沒有列，也沒有 CI 出口。
- **影響**：Windows 上的行為沒有驗證。
- **信心**：中
- **建議**：Testing Decisions 寫明把新的測試加進這個 job，或者把「`/` on every system」改成只在第 6 階段讀碼確認。

### C-9　F14 的測試放在哪個 suite 沒有寫；放進根目錄 suite 會在每個靶場壞掉
- **位置**：traceability.md:37 D8、:414 F14；spec.en.md:104–105；create-wxl/test/layout-move.test.mjs:717；.gitattributes:6。
- **證據**：
  - 直接讀到：create-wxl 現有的語系清單副本在 `create-wxl/src/layout-move.mjs`，它的比對測試在 create-wxl 自己的 suite。`/create-wxl` 是 export-ignore，靶場裡沒有這個資料夾。
  - spec 寫「a test compares it, and create-wxl's copy, with the site's」。推論：若照字面寫成根目錄 suite 的一支測試，它在每個靶場都會因為找不到檔案而失敗。
- **信心**：中
- **建議**：F14 拆成兩列：engine 的副本放根目錄 suite；create-wxl 的副本放 `create-wxl/test`。

### C-10　C9 沒涵蓋 `fork-init.ts` 裡會變成錯的句子
- **位置**：traceability.md:485 C9；scripts/fork-init.ts:21–24、:27–33、:1362–1365。
- **證據**（直接讀到）：
  - 檔頭寫「`--site-name` sets the site title (A6) and both home pages' hero name (A7)」，D9 之後不成立。
  - 檔頭寫「`--rebrand` cannot be combined with `--host`, `--origin` or `--site-name`」，D6 之後要加 `--primary-locale`。
  - Modes A 那段寫「rewrites only the identity anchors (A1-A9)」，:1362–1365 的註解寫「every file outside A1–A9 and the workflow is byte-identical (T3)」。
  - C9 只要求「the usage and the anchor list name the flag, A10 and A11」。
- **影響**：程式註解會繼續描述舊的契約。
- **信心**：中
- **建議**：C9 明列這幾句。

### C-11　`--no-setup` 碰上多個 setup flag 時，CW-E02 點名哪一個沒有寫
- **位置**：traceability.md:363 W4；create-wxl/src/argv.mjs:17；run.mjs:90–98。
- **證據**（直接讀到）：衝突檢查用 `SETUP_FLAG_NAMES.find`，照的是清單順序，不是 argv 順序。spec 沒說 `primary-locale` 放在清單的哪個位置，所以 `--no-setup --primary-locale en --author x` 會點名哪個 flag，取決於實作。W4 只測 `--primary-locale` 單獨出現的情況。
- **信心**：中低
- **建議**：W4 補一個「同時有另一個 setup flag」的子案例，並寫明 `primary-locale` 排在 `SETUP_FLAG_NAMES` 的最後。

### C-12　K4 沒說 Step 8 怎麼知道主語系 P
- **位置**：traceability.md:469 K4；.claude/skills/wxl-create/SKILL.md:103。
- **證據**（直接讀到）：Step 2 規定「do not work out the primary locale folder yourself」，要用 `create:challenge` 印出的 brief 路徑。K4 卻要求選單「lists the locale list without `P`」，但沒說 P 從哪裡取得（Step 2 的輸出、`range.json`，還是 `.vitepress/locales.ts`）。
- **信心**：低
- **建議**：K4 寫明用 Step 2 印出的路徑中的 `<P>`。

### C-13　舊網址區段讀的是工作目錄，fork:init 改成 `zh-TW` 時沒有列
- **位置**：traceability.md:392 L10；generate-redirects.ts:138–154、:659–664。
- **證據**：
  - 直接讀到：`primaryPagePaths` 走訪的是工作目錄，包括 untracked 與被 ignore 的資料夾；hook 用的是 index。
  - 推論：fork:init `--primary-locale zh-TW` 時，`platform/zh-TW/` 底下 untracked 或被 ignore 的頁面資料夾會進到舊網址規則。L10 只說明了「untracked challenge」，沒有涵蓋這個情況。
- **信心**：中低
- **建議**：L10 補一個子案例，說明由 hook 在 commit 時修正。

### C-14　T8「寫入 `_redirects` 失敗」怎麼注入，seam 沒有寫
- **位置**：traceability.md:100 0011-S1、:455 T8。
- **證據**：seam 只有 `mkdir?`、`writeFile?`，看起來是給骨架寫入用的；`writeRedirects` 直接用 `node:fs`。T8 第二種情況要怎麼只讓第二次寫入失敗，沒有寫。
- **信心**：低
- **建議**：寫明 `create:translation` 用 `redirectsFor` 加上它自己的 `writeFile` 寫出 `_redirects`，或者寫明改用唯讀檔造出這個失敗。

### C-15　Type × boundary 摘要宣稱的邊界，在列裡找不到
- **位置**：traceability.md:299、:305；T5 :452；L9 :391。
- **證據**：
  - `create:translation` 那一列宣稱涵蓋「non-ASCII」，但 T5 沒有非 ASCII 的來源。
  - `range.json` 建立那一列宣稱涵蓋「publish check」這個呼叫者，但沒有任何列斷言 X7 的原廠靶場沒有 `primaryLocale`（W16 只涵蓋 upgrade）。
- **信心**：低
- **建議**：T5 補一份非 ASCII 的來源，L9 補「X7 的 `range.json` 沒有 `primaryLocale`」。

### C-16　`create:translation` 被中斷之後的狀態沒有列
- **位置**：traceability.md:47 D18、:223、:238。
- **證據**（推論）：在 `mkdir` 與寫入之間收到訊號或被 kill，會留下空資料夾或寫了一半的 `index.md`，而且印不出 status 3 的說明。重跑時得到 reason 8 的「Translation already exists」，老師看不出這是寫了一半的檔案。
- **信心**：低
- **建議**：記為已接受的殘留，或者在 reason 8 的情況下，偵測到空資料夾時給出不同的文字。

### C-17　D12 的殘留風險比它寫的範圍大
- **位置**：traceability.md:41 D12。
- **證據**（推論）：D12 只把「archive 帶著 `range.json`」列為可接受的殘留。但任何非 release commit 的 `CREATE_WXL_COMMIT` archive，都可能帶著過期的 `_redirects`。選 `zh-TW` 時會原樣保留，第一次 CI 就會紅。
- **信心**：低
- **建議**：D12 的括號改成涵蓋所有 `CREATE_WXL_COMMIT` archive。

### C-18　「T-0084 in the breakdown」指向還不存在的拆票
- **位置**：traceability.md:88。
- **證據**：第 4 階段還沒進行。T-0083 是目前最大的票號，所以這裡等於預先指定第一張票。
- **信心**：低
- **建議**：改成「the ticket that ships `redirectsFor`」。

### C-19　沒有列檢查打包後的 tarball 確實含有 `dist/redirects/`
- **位置**：traceability.md:388 L6；create-wxl/package.json:7。
- **證據**：
  - L6 只檢查 `prepareDist` 寫出的 `dist/`。產生器的副本含有以點開頭的 `dist/redirects/.vitepress/…`。
  - 推論：npm 或 pnpm 的 packlist 是否收錄點開頭的目錄，沒有任何列驗證；create-wxl 的測試裡也沒有 pack 測試。只有第 8 階段 V1、V2 的 CW-E13 會間接抓到。
- **信心**：低
- **建議**：L6 或 L9 加一句：`npm pack --dry-run` 的清單含有 `redirectsFiles` 的每一個鍵。

### C-20　X7 用哪一份 `redirectsFor` 沒有寫
- **位置**：traceability.md:391 L9。
- **證據**：X7 要對 release archive 比對 `redirectsFor` 的輸出，但沒說用的是 `dist/redirects/` 的副本，還是 repository 裡的 `.ts`。後者在 `checkPublish` 的執行環境下需要 strip-types。
- **信心**：低
- **建議**：L9 寫明用 `dist/redirects/` 的副本，與 X8 驗的是同一份。

---

**合計：P0 0、P1 0、P2 20**

相關路徑：
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.specs/0011-choosing-the-primary-locale/spec.en.md
- scripts/generate-redirects.ts
- scripts/fork-init.ts
- scripts/pre-commit.sh
- create-wxl/src/argv.mjs
- .github/workflows/quality-gates.yml
