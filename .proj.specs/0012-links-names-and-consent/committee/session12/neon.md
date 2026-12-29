> 委員會第十二次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`T-0094-questions-3.md`](../../review/T-0094-questions-3.md)。

- **票**：**A**（並附實作條件：hook 端以 index 的模式 `120000` 辨識、不用磁碟 `lstat`；`validateChallenge` 一併把說明頁資料夾本身的連結納入連結預檢；`runLintStaged` 的 LS1 分支略過本身是連結的宣告資料夾）。

- **理由**：
  老師把外部題目用符號連結掛進靶場時，不只是「兩個資料夾都換成連結」，只要單獨 stage 一個宣告資料夾連結（`platform/challenge/newone` 或 `dist`）或在既有題目上新增一個翻譯資料夾連結，commit 都會直接通過、推上遠端才在 CI 紅燈（`dist` 在 hook 放行也直接違背 D3／N7 的承諾），而且表裡第一列還會先經過連結讀完靶場外的 `challenge.yaml` 與 `src/`（違反 D7）。這項修補對 0010 既有契約 `deriveSlugs` 的對照表 Y88 零影響：`deriveSlugs` 維持原本的純字串規則不動，改在 `challenge-lint-staged.ts` 另外把 `stagedFiles` 中位於宣告樹或語系樹第一層、且在 index 裡模式為 `120000` 的路徑納為待驗證 slug，因此 `platform/challenge/s.md`、`.gitkeep` 等 `100644` 檔案仍被忽略。實作與測試代價不高：`scripts/pre-commit.sh` 的 `VALIDATE` 已經把這類路徑交給 `challenge-lint-staged.ts`，完全不必動 bash（不與 T-0095 衝突）；`challenge-lint-staged.ts` 原本就要跑一次 `git ls-files -z -- platform/`，改用 `git ls-files -s -z -- platform/` 可在同一次呼叫同時取得路徑與模式（不增加 git 子行程、也維持 TQ9「以 index 為準」），加上 `validateChallenge` 補上資料夾連結預檢與對應的單元／hook 測試即可。

- **證據**：
  - `scripts/challenge-lint-staged.ts`：L43–L55（`deriveSlugs` 要求 `platform/challenge/<slug>/` 後面還有字元、`platform/<L>/challenge/<slug>/index.md` 結尾，因此單層連結路徑全部漏掉）；L70–L74（`isInIndex` 已納入 `platform/challenge/${slug}` 與 `platform/${l}/challenge/${slug}` 本身）；L86–L114（`runLintStaged` 預設呼叫 `indexPaths(root)`，且 L104–L111 的 LS1 用 `existsSync(slugDir)`／`existsSync(join(slugDir, 'challenge.yaml'))`，若宣告資料夾是指向無 `challenge.yaml` 目標的連結會在進 `fullValidate` 前被攔下報 `incomplete challenge`）；L142–L148（`main` 在 `deriveSlugs` 為空時直接 `exit(0)`）。
  - `scripts/pre-commit.sh`：L588–L598（`ACMRD -- "${TREES[@]}"` 與 `T -- platform/challenge/` 都會把 `platform/challenge/<slug>`、`platform/<L>/challenge/<slug>` 放進 `VALIDATE` 傳給 `challenge-lint-staged.ts`）；L606（`generate-redirects.ts --staged` 不跑版面檢查，且 `scripts/generate-redirects.ts` L410–L433 的 `indexTrees` 只認四段 `challenge.yaml` 與五段 `index.md`，忽略單層連結）。
  - `scripts/challenge-validate.ts`：L279–L299（Check 0 `name`，`reserved` 直接回傳不讀檔）；L301–L305（只檢查 `stateOf(join(baseDir, 'challenge.yaml')) === 'link'`，沒有先檢查 `stateOf(baseDir) === 'link'`，導致 `lstatSync` 跟著 `baseDir` 解析到靶場外，後續 L308 `readChallengeDeclaration`、L341 `lookAtSource`、L391 讀 flag、L451 讀 `.fsignore`、L465 `readdirSync(baseDir)` 全數穿越連結）；L479–L496（Check 8b 與 Check 9 對說明頁用 `existsSync` 並直接呼叫 `checkBrief` 內的 `readFileSync`，沒有檢查說明頁資料夾本身是否為連結，且 Check 8b 失敗後 Check 9 仍繼續執行）；L514–L521（`discoverChallenges`）；L553（CLI `main()` 在驗證前先跑 `checkSourceLayout`）。
  - `scripts/challenge-verify.ts`：L291–L302（L1 runner 只跑 `readPrimary`、`existsSync(declarationPath)` 與 `l1Validate`，沒有呼叫 `checkSourceLayout`）。
  - `.vitepress/source-layout.ts`：L12–L20、L51–L53、L88–L92、L129–L144（`walkSourceTree` 遇到 `item.isSymbolicLink()` 會記進 `PL-E07` 且不跟隨，但 L88 `isExcludedDir` 會跳過 `RESERVED_NAMES` 如 `dist`，故 `dist` 連結由 `challengeFolderNames` 與名稱規則接手）。
  - `.proj.specs/0012-links-names-and-consent/traceability.md`：D7（L54，明文要求「no check reads or walks through it, and nothing below it is given to git」）、GI4（L202）、覆寫表（L363–L364，已記錄 TQ9 對 0010 Y89 與 TQ10(a) 對 0007 `T` 的覆寫，未動 Y88）、TB5（L388）、N33（L439）。
  - `.proj.specs/0012-links-names-and-consent/committee/session10/decision-10.md`：L22–L25（TQ9 條件 1、2、4）。

- **反對其他選項的最強理由**：
  選 C 直接放任 hook 與 L1 穿越符號連結讀取靶場外檔案，違反 D7 明文與 ADR-0011；選 B 雖然修了讀檔漏洞，但因為漏判的其實不只「雙連結」（單獨 stage 宣告連結或翻譯連結也會過），會讓 `dist` 與連結題目在 hook 放行而留著「commit 過、CI 才紅」的缺口，且補齊 hook 端只需重用既有的 `git ls-files` 呼叫而不必動 `pre-commit.sh` 或 Y88，沒有理由只做一半。

- **另外回答**：
  1. **TQ9 條件 1 與 4 的現況，以及與選項 A 的關係**：
     - **條件 1**：`scripts/challenge-lint-staged.ts` L70–L74 的 `isInIndex` **已照條件 1 實作**（包含 `platform/challenge/${slug}` 本身與各語系 `platform/${l}/challenge/${slug}` 本身，且排除 `.archive/` 與未列語系）。
     - **條件 4**：單元測試 `tests/challenge-lint-staged.test.ts` L228–L240 已直接呼叫 `runLintStaged` 驗證 `isInIndex` 遇到單筆連結路徑時不印 `(removed)`；在真實 hook 下，若是把**既有已 commit 的題目**兩個資料夾「換成」連結，git 會同時產生舊檔案的 `D` 紀錄讓 `deriveSlugs` 認出題目，因此 `isInIndex` 能發揮作用不印 `(removed)`（推論；但若目標有正常題目檔案，在 `306e3c1` 仍會先經過連結讀檔再死在 git 的 `beyond a symbolic link`）。相對地，若是**全新題目**（或後續修改已進版控的連結目標），沒有舊檔案的 `D` 紀錄，`deriveSlugs` 直接回傳空陣列，根本進不到 `runLintStaged`。
     - **是否同一件事的兩半**：**是**。hook 驗證對路徑有兩個對應關卡——入口的「哪些 staged 路徑觸發驗證（`deriveSlugs`）」與內部的「index 裡這題還在不在（`isInIndex`）」。TQ9 條件 1 只補了後半的 `isInIndex` 讓它認得「無後綴斜線的資料夾連結」，TQ11 選項 A 的 hook 端補的正是前半入口對同一種 index 表示法（模式 `120000`）的辨識。
  2. **L1（`challenge:verify`）是否會經過連結讀檔，以及選 B 是否涵蓋 L1**：
     - **目前會經過連結讀檔（推論，依程式碼）**：`scripts/challenge-verify.ts` L291–L302 沒有呼叫 `checkSourceLayout`。當 `platform/challenge/<slug>` 是指向外面有效題目資料夾的連結時，L295 `existsSync(declarationPath)` 會跟著連結回傳 `true`，接著 L298 呼叫 `validateChallenge`，與 hook 第一列一樣先穿越連結讀 `challenge.yaml`、掃 `src/`、讀 `flag.txt` 與 `.fsignore`，最後才在 Check 8b 碰上 git 的 `beyond a symbolic link`（若環境無 git 使 Check 8b 為 `not checked`，甚至會在讀完外部檔案後讓 L1 通過）。
     - **選 B（補 `validateChallenge`）是否涵蓋 L1**：**對宣告資料夾連結涵蓋了讀檔防護，但有兩處邊界（推論）**：(a) 若宣告資料夾連結指向含 `challenge.yaml` 的資料夾，進 `validateChallenge` 後會先被 `stateOf(baseDir) === 'link'` 攔下、不讀外部檔案並以 GI4 失敗；(b) 若宣告資料夾是**懸空連結**或指向不含 `challenge.yaml` 的資料夾，`challenge-verify.ts` L295 的 `existsSync(declarationPath)` 會先回傳 `false` 而以 `challenge.yaml not found` 失敗（不讀檔、不會觸發 GI4）；(c) 若宣告資料夾正常、但**說明頁資料夾**是連結，只補 `baseDir` 不會擋住 L1 在 Check 9 透過說明頁資料夾連結讀檔。
  3. **說明頁資料夾（`platform/<語系>/challenge/<slug>`）本身是連結時，各入口的反應與是否一併處理**：
     - **有跑 `checkSourceLayout` 的入口**（`challenge:validate` CLI、`redirects:generate`、`pnpm build`、`pnpm dev`、`pnpm docs:build`／`docs:dev`、`challenge:keygen`、`create:challenge`、`create:translation`）：一般名稱一律在 `checkSourceLayout` 階段以 `PL-E07` 拒絕且不跟隨連結（`.vitepress/source-layout.ts` L89–L92；其中 `challenge:validate` 與 `redirects:generate` 已有實測，其餘依呼叫處推論）。`dist` 因 `isExcludedDir` 跳過版面檢查，改由 `challenge:validate` CLI 報 `NM4`、`redirects:generate`／`pnpm build` 報 `NM5`、`create:* --name dist` 報 `NM2`（實測與程式碼推論），`pnpm docs:build` 依 R8 跳過不報錯（推論）。
     - **沒有跑 `checkSourceLayout` 的入口（皆為程式碼推論；雙連結列已實測）**：
       - **hook**：新增連結時 `deriveSlugs` 與 `--staged` 的 `indexTrees` 都認不出；若是主語系說明頁連結而宣告正常，會在 `--staged` 被 W6a／W6b（缺主語系說明頁）擋下而不指名連結；若是**翻譯語系說明頁連結**（宣告與主語系正常），或是**宣告與說明頁都是連結**，hook 直接放行、commit 成立。若另有檔案觸發驗證（或舊資料夾換成連結產生 `D`），進 `validateChallenge` 後，連結指向有 `index.md` 的外部資料夾時，Check 8b 會以 git 原文 `beyond a symbolic link` 失敗，但 **Check 9 仍會繼續呼叫 `checkBrief` 經過連結 `readFileSync`**；若是翻譯語系且連結懸空或無 `index.md`，則驗證與 `--staged` 都通過、commit 成立。
       - **`challenge:verify` L1**：同上，進 `validateChallenge` 後對有 `index.md` 的連結資料夾會在 Check 9 經過連結讀檔（無 git 時甚至通過 L1），對懸空／無 `index.md` 的翻譯資料夾連結則直接通過 L1（主語系報 VM10 找不到）。
       - **`challenge:analyze` 與 `challenge:verify --layers L2`**：宣告正常時，`analyzeChallenge` 的 `readBriefTitle`（`scripts/challenge-analyze.ts` L121–L125）會直接透過連結 `readFileSync` 主語系說明頁（但這兩者非 D3／D7 入口，且正常 `challenge:verify` 會先被 L1 擋下）。
     - **要不要一併處理**：**要，一起在 `validateChallenge` 處理**。只要在 Check 8b 與 Check 9 之前對每個列於 `LOCALES` 的 `platform/<L>/challenge/<slug>` 跑 `stateOf(...) === 'link'`，是連結就記進 `gitCheck` 的連結清單、不交給 git、也不呼叫 `checkBrief` 讀檔；只多不到十行，就能同時堵住 hook 與 L1 在 Check 9 穿越說明頁連結讀檔的漏洞，否則選項 A 就算在 hook 端把語系樹連結交進驗證，翻譯連結資料夾仍會穿透或讀檔。

- **題目有沒有錯漏**：
  「hook 漏掉的情況要老師把兩個資料夾都換成連結才會發生」不準確（單獨 stage 宣告資料夾連結而不含說明頁、或對既有題目單獨新增翻譯資料夾連結，一樣一個連結就過 commit，表中第一列被擋是因為同時 stage 了正常說明頁），而且選項 A 若用磁碟 `lstat` 會與 TQ9 條件 2（sparse checkout／`skip-worktree` 以 index 為準）相違，也漏列了 `challenge-lint-staged.ts` 的 LS1 會先攔截無 `challenge.yaml` 的連結資料夾，以及 `validateChallenge` Check 9 會穿越說明頁資料夾連結讀檔。
