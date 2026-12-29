# T-0093：第 6 階段 code review（原文）

兩位 `harness-reviewer` 各看一軸，對象是 `efd25c3..a1e3521`，2026-12-29。原文照錄，只把本機路徑換成相對路徑。處置在票的 Comments。

## T-0093 STANDARDS 軸 code review

範圍：merge-base efd25c3..a1e3521，用的是擷取好的 diff `t0093.diff`，沒有 pending 或 untracked 變更。全程只讀檔，沒有執行任何測試或 git 指令，下面標「推論」的都沒有實測。

嚴重度用 review.md 的分級：P1 是真問題、可以在票內處理；P2 是值得記錄。

---

### 一、違反文件化標準

**S1. 新檔檔頭說樹裡除了兩個複製檔「沒有別的東西來自這個 repository」，這句不成立**
- 位置：`tests/unit/site/glossary-range.test.ts:9-11`
- 違反的要求：
  - 註解與程式不符（這次審查指定要看的項目）。
  - 和票的說法矛盾：票檔 `.proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md:49` 寫的是 "links `node_modules`"。
  - 違反委員會決議：decision-8 第 4 項與 astra 的反例 3 都要求寫精確的說法，「語料不依賴老師內容」，不要寫成完全沒有共用依賴。
- 證據：
  - 檔頭原文是 "apart from the two copied files nothing in it comes from this repository"。
  - 但 `:95` 有 `symlinkSync(resolve(REPO_ROOT, 'node_modules'), join(root, 'node_modules'), 'junction')`。
  - `:116` 子程序跑的也是本 repository 的 `node_modules/vitest/vitest.mjs`。
- 影響：日後維護者會以為假樹完全隔離。實際上依賴版本，以及 vitest cache（見 S7）都和真 repository 共用。檔頭後半句「老師改詞彙表、頁面、scripts 改不了結果」大致成立，問題在前半句說過頭。
- 信心：高。嚴重度：P2。

**S2. 票檔 stage 5 紀錄的變異表，有一列漏列了應該變紅的列（推論）**
- 位置：票檔 `:220`，「拿掉其中一個方向 | T4、T4b」那一列。
- 違反的要求：workflow.md Stage 5 "Ticket records"，紀錄裡的驗證主張要正確、要能重現。
- 證據：
  - `expectOnlyCorpusSkipped`（`glossary-range.test.ts:137-142`）用 `toEqual(corpusCases(reason))` 比對略過清單。
  - `CORPUS_CASES`（`:42-47`）同時列了正向三個 case 和反向一個 case。
  - 如果「拿掉一個方向」指的是刪掉其中一個 `it.each`，T1、T2、T3、T5、T7（靶場）的略過清單會少幾個名字，也應該變紅。
  - 表上只列 T4、T4b。除非那次變異只刪斷言、沒刪 case 宣告，但紀錄沒寫是哪一種。
- 影響：變異表會被當成第 8 階段和日後判斷的依據，列錯或沒寫清楚就削弱證據鏈。
- 信心：中。嚴重度：P2。

**S3. stage 5 紀錄裡有幾項驗證主張，沒有附可以重現的指令或具體變異內容**
- 違反的要求：workflow.md Stage 5 的規則：「every claim in a ticket record that something was verified carries a command that reproduces it, or a `path:line` pinned to a named commit」。
- 證據：
  - 票檔 `:204-222` 的變異表只給了通用指令 `pnpm vitest run tests/unit/site/glossary-range.test.ts`。每個變異實際改了什麼（例如「manifest 從錯的地方讀」「`isWorkTree` 寫死」）沒有寫出替換內容。platform-notes.md 也要求變異要確認檔案真的改了。
  - `:123` 寫「141 失敗、7527 通過、152 略過」，`:124` 寫「202 失敗」，都沒附指令（推測是 `pnpm test --run`）。
  - `:109-119` 的原型表和 `:121`「每次約 0.4～0.7 秒」，沒有指令，也沒有原型 diff。
  - `:239` 的 `upstream-guard.test.ts:559` 寫在「階段 2」那一節，沒有指明是哪個 commit。這個檔沒有改，目前內容吻合，風險很小。
- 影響：S2 那類記錄錯誤沒辦法由第三方重跑確認。
- 信心：中高。嚴重度：P2。

**S4. 有一題待決（Q4）時，票已經進入 stage 6**
- 位置：票檔 `:5`（`status: review`）、`:233-240`（「待委員會決定（階段 2）」Q4），以及 `:26` 沒勾選的 AC-1。
- 違反的要求：
  - workflow.md Stage 5 的 Gate 要求先核准 test plan，並在 stage 6 之前產出 coverage report。
  - Stage 6 的 Entry 要求 "every acceptance criterion the implementation meets is checked in the ticket file"。
- 證據：
  - Q4 問的是要不要多加一列 T2b，答案會改變 test plan 和 coverage 表。
  - AC-1 標著 "(closed by T-0097)"，沒有勾選。如果這是刻意的（AC-1 要等到 G8 才關），那和 Entry 條件不衝突，但票上沒有說明。
- 影響：stage 6 審查的計畫可能還會再變。
- 信心：中（AC 那部分低）。嚴重度：P2。這比較像流程問題，由使用者裁決。

**S5. 票的 test plan 對子程序環境的描述，和程式不一致**
- 位置：票檔 `:49` 對照 `glossary-range.test.ts:69`。
- 違反的要求：票的說法要和程式相符（這次審查指定要看的項目）。
- 證據：
  - 票寫的是 "`VITEST*`, `GITHUB_REPOSITORY` and `WXL_EXPECT_UPSTREAM` are removed"。
  - 程式還多清了 `key.startsWith('GIT_')`。
- 影響：多清這組其實比較安全，例如在 hook 裡執行時，`GIT_DIR` 會讓 `git init` 寫到別的地方。但票沒有記錄這點，也和 `range-collection.test.ts:48-51` 的既有做法分歧（見 J1）。
- 信心：高。嚴重度：P2。

**S6. `docs/reviews/test-plan-T-0093-challenge.md` 開頭說有「兩項」與程式碼不符，但票的處置表只標出一項**
- 位置：`docs/reviews/test-plan-T-0093-challenge.md:3`；票檔 `:153-170`。
- 證據：
  - 開頭原文：「其中有兩項與程式碼不符，處置裡註明」。
  - 處置表只有「只複製 `scripts/fork-init.ts` 就夠」一列標了「前提不成立」，其他各列都是「成立」「部分採納」或「可行」。
- 影響：讀者找不到第二項，這句說法沒有依據。
- 信心：中。嚴重度：P2。

**S7. 子程序會透過 junction，把 vitest cache 寫回真 repository 的 `node_modules`（推論，既有做法也有同樣問題）**
- 位置：`glossary-range.test.ts:78`（測試自己寫的 `vitest.config.ts`），以及 `:95`。
- 違反的要求：這次審查指定的「外層環境滲入子程序」，這是反方向的滲漏。另外委員會希望假樹和真 repository 解耦（decision-8 第 4 項）。
- 證據：
  - vitest 4 預設把 results cache 寫到 `<root>/node_modules/.vite/vitest/<hash>/results.json`。
  - 這個 checkout 裡現在只有一個 `node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json`。`da39a3...` 是空字串的 SHA-1，所以子程序和外層 vitest 共用同一個檔。
  - 子程序裡 `tests/unit/site/glossary.test.ts` 的 key 和外層相同。子程序的 T4 是預期失敗，這個失敗狀態會寫進外層 cache，影響外層下次的排序，而且兩邊可能同時寫入。
- 影響：小，主要只影響執行順序。`range-collection.test.ts` 本來就有一樣的行為。在寫出的 config 加 `cache: false` 就能避免。
- 信心：低中。我沒有實測子程序是否真的寫入。嚴重度：P2。

---

### 二、跨平台與暫存行為（審查指定的項目）

**W1. Windows 沒有驗證，而這個新檔在老師的靶場裡到處都會跑**
- 位置：`glossary-range.test.ts:95-101`；票檔 `:150`（「Windows：沒有跑」）。
- 證據：
  - root 測試只在 `ubuntu-latest` 上跑（`.github/workflows/quality-gates.yml:18,71`）。
  - `fork-init-cross-os` 這個 job 只跑 `fork-init.test.ts` 和 `upstream-guard.test.ts`（`:350`），所以新檔在 CI 裡從來不會在 Windows 上跑。
  - 依 S9，用 fixture 的 case 在靶場也要跑，老師可能在 Windows 上執行 `pnpm test`。
- 在 Windows 上的推論：
  - 指向不存在路徑的 junction（`:101`）應該建得起來，`statSync` 之後會丟 ENOENT。
  - `rmSync` 應該只移除 junction 本身，不會刪到目標。
  - `range-collection.test.ts:33` 已經這樣用 junction 指向 `node_modules`。
  - 不過「指向不存在路徑的 junction」這個用法在本 repo 還沒有先例。
- 註解 `:100` 說 "As a junction it needs no privilege on Windows"：junction 確實不需要 symlink 權限，這點成立。
- 信心：中。嚴重度：P2。這屬於已揭露的未驗證事項。

**W2. FORK 和 UPSTREAM 兩種樹都要求機器上有 `git`**
- 位置：`glossary-range.test.ts:96`。
- 證據：
  - `expect(spawnSync('git', ['init', '-q'], …).status).toBe(0)`：沒有 git 時 status 是 `null`，訊息只會顯示 `expected null to be 0`，看不出原因。
  - 這會讓 T3、T4、T4b、T7（上游）在沒有 git 的老師機器上變紅，正是 R21 擔心的「這個 epic 新增的測試在靶場無故變紅」。
- 實務上老師都有 git，風險很低。
- 信心：中。嚴重度：P2。

**W3. 外層環境仍有一部分會傳進子程序**
- 位置：`glossary-range.test.ts:65-72`（`cleanEnv`）、`:96`、`:117`。
- 證據：
  - `cleanEnv` 只清 `VITEST*`、`GIT_*`、`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`。
  - 外層 vitest 自己設的 `NODE_ENV`、`TEST`（推論），以及 `NODE_OPTIONS`、`CI`、`HOME` 都會原樣傳下去。
  - `git init` 會讀使用者的全域 gitconfig，例如 `init.templateDir`。
  - 註解 `:65` 說是 "without what decides or marks a run"，其中 `TEST` 和 `NODE_ENV` 也算是「標記一次執行」的變數。
- 影響：目前不影響判定，因為 `glossary.test.ts` 不讀這些變數。
- 信心：低中。嚴重度：P2。

**W4. 每列的 `60_000` timeout 攔不住卡住的子程序**
- 位置：`glossary-range.test.ts:157` 等各列，以及 `:114-118`。
- 證據：`spawnSync` 沒有設 `timeout`。它是同步呼叫，vitest 的 timer 沒辦法搶先中斷，子 vitest 卡住時整套測試也會跟著卡住。`range-collection.test.ts:53-57` 也一樣。
- 信心：中。嚴重度：P2。

**W5. 暫存資料夾清理：沒有發現問題**
- `buildTree` 在 `mkdtempSync` 之後就先 `roots.push(root)`（`:75-76`），再由頂層 `afterEach`（`:61-63`）移除。中途丟例外也會清掉。
- 指向 `node_modules` 的 junction 只會被移除連結本身，`range-collection` 已有先例。
- 父程序被強制結束時會留下殘餘，這可以接受。

---

### 三、其他和程式或文件對照的小問題

**M1. `GLOSSARY.md:17` 和新加的 `:25-26` 之間，委員會指出的語意張力還在**
- 委員會 decision-8 第 6(b) 項，以及 astra 和 sol 的反例 5，都指出這兩句的張力。
- 定稿已經把「可以用任何詞」收窄了。但第 17 行仍說「`_新造詞_` 表示這個中文名不在語料範圍內出現過」。靶場的語料包含老師的頁面，老師照第 25 行用了這些詞之後，第 17 行的宣告在那個靶場就不再成立。
- astra 建議補一句「沿用上游詞彙表的標記」，沒有採用。
- 信心：中。嚴重度：P2。

**M2. 兩個程式碼註解仍用委員會要求收窄的說法**
- 位置：`glossary-range.test.ts:8`（"so a teacher may use any word"）、`glossary.test.ts:73-75`（"a teacher may use any word in a range's name and pages"）。
- 委員會 6(b) 已要求 `GLOSSARY.md` 把「可以用任何詞」收窄。這兩個註解沒有一起改，和 `GLOSSARY.md` 的定稿措辭不一致。
- 信心：高。嚴重度：P2。

**M3. 測試名稱和註解裡有幾處單複數或指涉不清**
- `glossary-range.test.ts:204`，T6 的標題寫 "the corpus check"（單數）。實際是兩個測試，和 `GLOSSARY.md` 寫的「兩個測試」不一致。
- `glossary.test.ts:76`，"`glossary-range.test.ts` holds both halves"：該檔裝的是「驗證兩邊的測試」，不是那兩個測試本身。
- `glossary.test.ts:327-328`，"a page the range cannot read"：fork 也是同樣行為，只寫 range 不完整。
- 信心：高。嚴重度：P2（措辭）。

**M4. `glossary.test.ts:71-76` 新段落的換行寬度和檔頭其他段落不一致**
- 新段落大約每行 100 字元，既有檔頭（`:6-90`）大約每行 78 字元。
- repo 裡沒有 lint 或 prettier 設定，所以只是風格不一致。
- 信心：高。嚴重度：P2（最低）。

**M5. `Result.loadError` 的名稱和說明，比 vitest 實際給的資料窄**
- 位置：`glossary-range.test.ts:108-109`、`:128`。
- 證據：說明寫 "Why the file itself could not be loaded"，但它取的是 JSON report 的 `file.message`。這個欄位也可能裝 hook（例如 `afterAll`）的錯誤，不只是載入失敗。
- 信心：低中。嚴重度：P2。

**M6. 票的事實主張抽查，以下吻合，列出來是為了說明覆蓋範圍**
- 程式碼行號引用：
  - `home-links.test.ts:171`
  - `source-layout.test.ts:89-93`
  - `upstream-guard.test.ts:653`、`:559`
  - `range-collection.test.ts:9-10`
  - `scripts/fork-init.ts:1996`
  - 「第 316 行起」（base efd25c3）
- 數量：coverage 表的「共 8」加 T6 的 2 個，等於 Q4 說的「十個案例」。
- 變異表其他列對照程式推論都說得通，包括委員會指定的三種錯誤寫法分別由 T4 或 T4b 抓到，以及「忽略 `GITHUB_REPOSITORY`」沒有變紅。
- 兩個語料測試的名稱、表格和斷言，在 diff 中沒有被改動。
- `upstream-guard` 的標題掃描能涵蓋 `REAL_SKIP` 和 `CORPUS_SKIP`（它會比對賦值的變數名）。
- 程度：以上都只讀程式核對，沒有實測。

**M7. committee/session8 的紀錄檔：沒有本機路徑，也沒有個人資料**
- 檢查了 `/Users/`、`/private/`、`/home/`、`C:\`、email 樣式，以及上游 owner 名稱，都是 0 筆。
- 出現的委員名（Fable、opus、astra、sol、neon）是模型代稱。`ada/r` 和 `Ada` 是虛構的。
- `dossier.md:150` 提到專案名 `wxl-platform`。session5～7 的紀錄也有同樣用法，不算個人資料，也不是完整的上游 slug。
- `docs/reviews/test-plan-T-0093-challenge.md` 同樣沒有上游 slug。
- 信心：高。

**M8. 我沒有確認的事**
- commit message 是否用了 `/tw-emoji-commit`（Hard rule 5）：我沒有執行 git log，沒辦法確認，交回你核對。

---

### 四、Smell（判斷題，依 smell-baseline）

**J1. Duplicated Code，而且兩邊已經分歧（Divergent Change 的風險）**
- 新檔的 `cleanEnv`、`buildTree`、子 vitest 加 JSON report 的流程（`glossary-range.test.ts:65-72, 74-98, 112-132`），和 `range-collection.test.ts:20-35, 48-58` 大致重複，而且已經開始分歧：

```ts
if (key.startsWith('VITEST') || key.startsWith('GIT_') || key === 'GITHUB_REPOSITORY' || key === 'WXL_EXPECT_UPSTREAM') delete env[key]
```

  `range-collection` 不清 `GIT_*`。
- 影響：日後 vitest 的 JSON 格式或要清的變數有變動時，要改兩處（Shotgun Surgery）。委員會接受了「約 20 行相近的準備程式」這個代價，但兩邊的行為已經不一樣。

**J2. Divergent Change：一個檔有兩種改動理由**
- `glossary-range.test.ts:202-215` 的 T6 讀真 repository 的 `GLOSSARY.md`，只在上游跑。檔內其他各列用自己造的假樹，到處都跑。
- 這和 S1 檔頭說的「結果不受老師內容影響」放在同一個檔，讀者容易混淆。這個位置是委員會 Q3 決定的，所以列為判斷題。

**J3. 寫死上游 helper 的字串**
- `glossary-range.test.ts:22-23` 寫死了 `RANGE_REASON` 和 `FORK_REASON`，和 `upstreamDecision.ts:80-81` 的文字重複：

```ts
const RANGE_REASON = ' [skipped: not upstream: this tree has its own range.json (a range)]'
```

- 好處是釘住了文字；代價是 helper 改措辭時，這裡也要跟著改。`upstream-guard.test.ts:644,697` 已經有同樣的釘法，所以算是可以接受的重複。

**J4. Mysterious Name：同名常數在相鄰兩個檔裡意思不同**
- `glossary-range.test.ts:27` 的 `GLOSSARY` 是假詞彙表的內容。
- `glossary.test.ts:93` 的 `GLOSSARY` 是真檔案的路徑。

**J5. 失敗訊息不夠清楚**
- `glossary-range.test.ts:96` 在 helper 裡用 `expect(...status).toBe(0)` 檢查 `git init`。失敗時只會顯示 `expected null to be 0`，看不出是 git 不存在還是 init 失敗。可以附上 `res.error` 或 stderr。

**J6. Data Clumps 和 Primitive Obsession（輕微）**
- 狀態用字串表示，見 `named('skipped', 'pending')`（`:127`）。
- 好在 `:130` 有「三個清單總和等於全部 case 數」的檢查，萬一出現 `todo` 之類其他狀態也會被抓到。影響很小。

**檢查後沒有發現問題的面向**
- 這次 diff 裡，Feature Envy、Repeated Switches、Message Chains、Middle Man、Refused Bequest 都沒有發現。

---

### 相關檔案（絕對路徑）
- tests/unit/site/glossary-range.test.ts
- tests/unit/site/glossary.test.ts
- GLOSSARY.md
- .proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md
- docs/reviews/test-plan-T-0093-challenge.md
- tests/unit/site/range-collection.test.ts
- node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json

---

## T-0093 code review（SPEC 軸），base efd25c3 → HEAD a1e3521

我只讀了檔案，沒有執行任何測試，也沒有改動任何檔案。下面標「推論」的項目都是讀程式碼推得，沒有實測。`glossary-range.test.ts` 的行號是 HEAD 檔案的實際行號。

整體來說，G1–G7、三題決議和六項修正都有對應的實作。我新找到一個讓全部十個案例仍然綠燈的錯誤寫法（F1）。其餘多是文字與紀錄的精確度問題，都是 P2，只有 F10 暫定 P1。

### 一、逐列核對 G1–G7

| 列 | 對應的測試或文字 | 判定 |
|---|---|---|
| G1 | T4 `glossary-range.test.ts:187-189`、T4b `:191-193`，假樹的形狀見 `:58`。真正上游的「每一條詞都有案例」交給第 8 階段（票 `:67`） | 在假樹上符合；真實樹依票的揭露，留待第 8 階段 |
| G2 | T1 `:155-157`。假頁面標題 `# 甲詞挑戰賽`（`:82`）代替 `--site-name`；T7 靶場一半 `:179-183` | 符合（在語料層等價）。真正用 `fork:init` 建的靶場留待第 8 階段 |
| G3 | T1：頁面在標題和內文都用了新造詞「甲詞」（`:82`） | 符合。頁面是 `platform/zh-TW/index.md`，不是題目說明頁，但語料掃描涵蓋整個 `platform/`，效果相同 |
| G4 | T3 `:163-165`，FORK 樹 `:55` | 符合 |
| G5 | T5 `:167-177`：兩個測試各自失敗，語料案例略過 | 符合 |
| G6 | T6 `:202-215`（只在上游執行，只比對那一小句）；`GLOSSARY.md:25-26`、`:53-54`；`glossary.test.ts:71-76`（人工核對） | 符合，但見 F3、F5～F8 |
| G7 | T2 `:159-161`（老師的 repository）、T4 `:187-189`（上游） | 符合；Q4 的缺口見 F2 |

**既有斷言不變：成立。** 有改動的只有這幾處：
- `glossary.test.ts:4` 的 import；
- `:71-77` 檔頭新增的一節；
- `:324` 的 `CORPUS_SKIP`；
- `:326` 的 describe 宣告；
- `:327-329` 讀語料的條件式。

兩個語料測試（`:331-354`）的名稱、表格、斷言與訊息逐字沒變。在上游時，describe 的標題字串也與原本相同。

### 二、逐項核對六項修正與 Q1～Q3

1. **T6 移到新檔案**：在 `glossary-range.test.ts:202-215`。`glossary.test.ts` 只剩一個 `skipIf`（`:326`），D1 照字面成立。
2. **T4 的假樹改成上游形狀，分成兩列**：UPSTREAM 樹在 `:58`（沒有 `range.json`、manifest 是虛構的上游名稱、做了 `git init`）；T4 在 `:187`，T4b 在 `:191`。兩列都由 `:145-152` 斷言零略過、剛好兩個失敗。
3. **`WXL_EXPECT_UPSTREAM` 不當證據**：票 `:67` 寫明了；測試註解裡沒有相反的說法。
4. **假樹降低耦合**：
   - 只複製兩個檔案（`:14`）；
   - 自己寫只有 `include` 的 `vitest.config.ts`（`:78`）；
   - 清除環境變數（`:66-72`）；
   - 上游名稱是虛構的（`:18`）。
   - 另外多清了 `GIT_*`，計畫沒寫，見 F11。
5. **T6、T7 標成新增規則**：票 `:59-60`。
6. **`GLOSSARY.md` 的文字**：
   - (a) 改放在「同一個詞不得出現兩次）。」之後，並改寫成「上面這些檢查裡」，在 `:53`；
   - (b) 限定成「不會讓那裡的這兩個測試失敗」，在 `:25-26`；
   - (c) 「其餘照跑」在 T6 移出後屬實。
   - 細節問題見 F5～F7。

Q1～Q3 的對應：
- **Q1**：新檔案已加，票 `:22` 的 Files 已補。
- **Q2**：讀語料的條件式在 `glossary.test.ts:329`，與 `source-layout.test.ts:89-93` 寫法相同；T7 兩個一半分別在 `:179-183`、`:195-199`。
- **Q3**：只比對那一小句（`:213`）；票 `:59` 標為「yes (fixed wording)」。

### 三、發現

**F1｜P2｜信心：高（推論）｜「`isWorkTree` 寫死成 `true`」也能讓十個案例全綠。**
- **出處**：`glossary-range.test.ts:54-58`；`glossary.test.ts:324`。
- **違反**：decision-8 修正 2，委員會要求的錯法是「把 work tree 的答案寫死」，沒有限定哪一個值；另涉及 G1、D1「還沒設定的上游 clone 才算上游」。
- **證據**：
  - 票 `:210` 只驗了寫死成 `false`。
  - 寫死成 `true` 時：RANGE 樹靠 `range.json` 決定，FORK 樹的 manifest 不是上游，UPSTREAM 樹本來就是 work tree，T2、T4 又由 `GITHUB_REPOSITORY` 決定。十個案例都不會變。
  - RANGE 樹的 `workTree: false`（`:54`）其實不影響任何結果，是一個沒有發揮作用的維度。
- **影響**：
  - 上游的 ZIP 下載版（不是 git 工作目錄、沒有 `range.json`、manifest 仍是上游）會被當成上游，老師在本機跑 `pnpm test` 會紅。
  - CI 有設 `GITHUB_REPOSITORY`，不受影響。
  - 要擋住它，可以加一棵「manifest 是上游、不是 work tree、沒有 `range.json`」的樹，預期以 fork 的理由略過。
  - 這和 Q4 同類：都是 `glossary.test.ts` 傳錯參數。

**F2｜—｜信心：高｜Q4 的紀錄內容正確。**
- 出處是票 `:222`、`:236-240`。
- 我核對過：忽略 `GITHUB_REPOSITORY` 時，T2 仍由 `range.json` 決定，T4 的上游形狀樹走 fallback 也判為上游，所以十個案例全綠。
- 票說第 2 版的 T4 抓得到，也正確。
- 我沒有發現其他不正確的地方；這一項只是確認，不是新的發現。

**F3｜P2｜信心：中｜覆蓋契約要求改 header 的「CAUGHT」，實作卻只加了另一節。**
- **出處**：`glossary.test.ts:32-33` 與 `:71-76`。
- **違反**：traceability 的 Overridden contracts（`traceability.md:369`）：「`glossary.test.ts`'s header, "CAUGHT" | in every tree → the corpus rule only upstream」。
- **證據**：CAUGHT 清單 `:32-33` 仍寫 "a Chinese term that occurs nowhere in this project's own Chinese prose and carries no coinage declaration"，沒有加「只在上游」。限制寫在新增的 WHERE IT RUNS 一節（`:71-76`）。
- **影響**：只讀 CAUGHT 清單的人，會以為靶場也擋這一條。

**F4｜P2｜信心：高｜新測試檔開頭的註解有一句不屬實。**
- **出處**：`glossary-range.test.ts:9-11`。
- **違反**：寫給驗收用的敘述要真實（astra 反例 3：精確的說法是「語料不依賴老師的內容」，不是完全沒有共用依賴）。
- **證據**：註解寫 "apart from the two copied files nothing in it comes from this repository"。但 `:95` 連結了本 repository 的 `node_modules`，子程序也從 `REPO_ROOT` 執行 vitest（`:116`）。
- **影響**：會讓人高估隔離程度。依賴套件升級（例如 JSON reporter 的狀態名稱改變）仍可能讓這些測試變紅。

**F5｜P2｜信心：中｜「a teacher may use any word」這種措辭在兩份測試檔裡仍保留。**
- **出處**：`glossary.test.ts:74-75`；`glossary-range.test.ts:8-9`。
- **違反**：decision-8 修正 6(b) 指出「可以用任何詞」容易被讀成正式用語不再有約束；修正只落在 `GLOSSARY.md`，兩份測試檔的英文註解仍是原來的寫法。
- **影響**：與 `GLOSSARY.md` 修正後的限定說法不一致；只是註解層面的問題。

**F6｜P2｜信心：中｜`GLOSSARY.md:53`「上面這些檢查裡」與前文的數量對不上。**
- **出處**：`GLOSSARY.md:51-54`。
- **違反**：decision-8 修正 6(a) 的目的是讓指涉清楚。
- **證據**：
  - `:51` 列的是「三種形狀加上**一條**用語有據的要求」。
  - `:53` 卻說「上面這些檢查裡，拿語料比對的**兩個**測試（用語要有據、標成新造詞的不得已經在用）」。
  - 反向那一條（不得已經在用）不在「上面這些檢查」之中。
- **影響**：細心的讀者會發現上文只列了一條，數量不合；但語意方向沒有錯。

**F7｜P2｜信心：低～中｜修正 6(b) 提到的張力只解決一半。**
- **出處**：`GLOSSARY.md:17` 與 `:25-26`。
- **違反**：修正 6(b) 提到與「新造詞表示這個中文名不在語料裡出現過」之間有張力；astra 建議說明「沿用上游的標記，不代表該詞沒有在老師的靶場出現」。
- **證據**：
  - `:17` 仍無條件寫「不在語料範圍內出現過」，而語料範圍包含老師自己的 `platform/`。
  - `:25-26` 只說測試不會失敗，沒有說那個宣告只對上游的文字負責。
  - 另外，`:25` 列舉的面向（網站名稱、說明頁與文章）沒有包含繁中介面字串，但介面字串也在語料內。這句話仍然屬實，只是列舉不完整。
- **影響**：老師照做之後，複製到靶場的詞彙表裡會留下一個字面上不再成立的宣告。

**F8｜P2｜信心：低｜「靶場與 fork」並列，和詞彙表的 `_Avoid_` 有距離。**
- **出處**：`GLOSSARY.md:25`、`:54`，對照 `GLOSSARY.md:352`。
- **違反**：AGENTS.md「命名前先讀 GLOSSARY」。`range（靶場）` 這個詞條的 `_Avoid_` 寫的是「fork——在 GitHub 上分叉只是建立靶場的一種方式，不等於靶場本身」。
- **證據**：opus 提過這點，決議沒有採納；AC-1 與 helper 的理由字串也這樣並列。
- **影響**：在詞彙表裡把「fork」當成和靶場並列的一類，可能被讀成和自己的 `_Avoid_` 牴觸。是否要改，由使用者決定。

**F9｜P2｜信心：高（推論）｜T6 會因為單純重新斷行而變紅。**
- **出處**：`glossary-range.test.ts:213`。
- **違反**：Q3 決議與 astra 的少數意見（固定字句會拒絕意思正確的改寫）。
- **證據**：`replace(/\s*\r?\n\s*/g, '')` 會連同換行旁的空白一起刪掉。如果上游把「上游自己的」和「repository」斷在兩行，比對字串會變成「上游自己的repository」，T6 就失敗。
- **影響**：只在上游執行，屬於維護負擔，老師不受影響。另外 T6 也會接受語意相反、但含有這一小句的文字；這一點委員會已經接受。

**F10｜P1（暫定，信心低）｜「Status: approved」的批准者不是使用者。**
- **出處**：票 `:41`、`:173`。
- **違反**：AGENTS.md Hard rules 第 2 條、`docs/agents/workflow.md:102`：「The user approves it before any test is written」。T6、T7 是新增規則的列（OQ-041）。
- **證據**：
  - `:41` 寫「approved … Settled by the committee's eighth session … relayed by the master session」。
  - `:173` 自己寫「這是委員會的決議，不是使用者本人的回答」。
- **影響**：如果 master 另外取得了使用者的批准或常設授權，這一項就不成立，只要在票裡補上出處。否則，第 5 階段的門檻是在沒有使用者批准的情況下通過的。

**F11｜P2｜信心：高｜實作多清了 `GIT_*`，計畫沒有寫。**
- **出處**：`glossary-range.test.ts:69`，對照票 `:49`。
- **違反**：計畫要與實作一致（修正 4 只列了 `VITEST*`、`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`）。
- **證據與影響**：這是多做的部分，而且方向正確：在 pre-commit hook 裡，`GIT_DIR` 之類的變數會干擾 `git init` 與 `isGitWorkTree`。建議在票上補記，不必拿掉。

**F12｜P2｜信心：中（推論）｜`glossary.test.ts` 多了一條經由 helper 對 `scripts/fork-init.ts` 的依賴。**
- **出處**：`glossary.test.ts:4`，依賴鏈經 `tests/__helpers__/upstreamDecision.ts:14`。
- **違反**：R21、S9（`traceability.md:118`）把「刪改 `scripts/` 裡的檔案」列為一般的客製；AC-1 要求「No test this epic … changes fails in a range because of the range's own … files」。
- **證據**：這個檔案原本只 import `vitest` 與 `node:*`。現在老師如果刪掉或改壞 `scripts/fork-init.ts`，整個 `glossary.test.ts` 會載入失敗，連結構與格式測試都不會跑；`glossary-range.test.ts` 的父程序也一樣。
- **影響**：票的 Notes（`:30`）規定照原樣使用 helper，其他使用 helper 的測試檔也有同樣的依賴，所以這是規格本身帶來的共同代價。這裡記下來，是因為這張票把 `glossary.test.ts` 加進了這一群。

**F13｜P2｜信心：中｜票的「Rewrites an existing assertion or file?」欄標記前後不一致。**
- **出處**：票 `:53`（T1）、`:60`（T7），對照 `:59`（T6）。
- **違反**：OQ-041；astra 反例 4 指出「沒有改寫既有斷言」不等於「沒有修改既有檔案」，這個欄名也包含 *or file*。
- **證據**：
  - T6 標了「changes `GLOSSARY.md` (in Files)」。
  - T1、T7 的實作改了既有的 `glossary.test.ts`：describe 宣告、讀語料的方式、檔頭。T7 還改變了既有行為：靶場不再讀語料。
  - 兩列卻都標「no」。
- **影響**：讀表的人會漏看這兩列改了既有檔案。

**F14｜P2｜信心：中｜第 5 階段紀錄說「這和計畫寫的一樣」，不完全屬實；另有一處小差異。**
- **出處**：票 `:197`，對照 `:63`、`:60`。
- **證據**：
  - 計畫 `:63` 只說 T2～T5 在 T1 之後就會是綠的；T7 寫的是「T7 red, then the condition」。
  - T7 的上游那一半一開始就是綠的，這一點計畫沒有預告。
  - 另外，計畫的 T7 列寫「a dangling link `x.md`」，實作用的是 `broken.md`（`:101`）。這只是無關緊要的不一致。

**F15｜P2｜信心：低｜Windows 的說法沒有驗證。**
- **出處**：`glossary-range.test.ts:100`，對照票 `:151`（「Windows：沒有跑」）。
- **證據**：註解寫 "As a junction it needs no privilege on Windows"，但檔名 `broken.md` 是指向不存在資料夾的 junction。它在 Windows 上被 `readdirSync` 與 `statSync` 讀到時，錯誤碼與訊息是否和 POSIX 相同，沒有人實測過。
- **影響**：T7 在 Windows 上的結果未知。T7 上游那一半只比對訊息裡有 `broken.md`，風險不高。

**F16｜P2｜信心：低｜票 `:67` 用現在式寫還沒做的事。**
- **證據**：「the whole suite is run here on both kinds of range for what this ticket changes」。G8 和第 8 階段都還沒跑，這句容易被讀成已經完成。
- **影響**：只是措辭，建議改成「要跑」。我不把 G8 沒跑當成問題。

### 四、沒有發現問題的地方（供參考）

- 票 `:204-221` 列的各項變異，逐一推演都會讓所列的案例變紅。
- 第 5 階段紀錄的案例數「共 8」、T6 兩個，總共十個，數量正確。
- `upstream-guard.test.ts:653-692` 的標題掃描能接受兩個新的宣告：`glossary.test.ts:324-326`、`glossary-range.test.ts:203-204`。
- 在老師的靶場裡，T6 會被略過；T1～T7 的子樹不讀老師的詞彙表、頁面、介面字串或 `scripts/`。除了 F4 提到的 `node_modules`、F12 提到的 `fork-init.ts`，以及執行環境必須有 `git`，我沒有找到會因一般客製而變紅的路徑。

相關檔案：
- tests/unit/site/glossary.test.ts
- tests/unit/site/glossary-range.test.ts
- GLOSSARY.md
- .proj.tickets/0012-links-names-and-consent/T-0093-glossary-tests-upstream-only.md
- .proj.specs/0012-links-names-and-consent/committee/session8/decision-8.md
- .proj.specs/0012-links-names-and-consent/traceability.md
- tests/__helpers__/upstreamDecision.ts
