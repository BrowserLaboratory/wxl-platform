# T-0094 第 6 階段：審查原文

2026-12-29，`harness-reviewer`，唯讀，範圍 `efd25c3..306e3c1`。內容沒有改動，只把本機路徑換成 `<ROOT>`。處置在 [`disposition-T-0094.md`](disposition-T-0094.md)。

---

# 規格軸：名稱

T-0094 名稱那一半（efd25c3..dee37d9）Spec 軸 code review

我依照 names.diff 審查，檢查範圍外的檔案時讀的是 HEAD（306e3c1），比對時已排除 git 那一半加進來的部分。這個 range 沒有改到 `scripts/pre-commit.sh`。

結論：沒有高嚴重度的發現。有一個中嚴重度：題目 `dist` 若在 index 裡只是一筆路徑（連結或 gitlink），hook 會放行，`pnpm build` 卻擋下來。其餘都是低嚴重度，多半是 plan 列的案例少做或測試分不出對錯。

## 發現

**1. 中嚴重度｜信心：中**
- **違反的要求**：D3 把 hook 的 `--staged` 列為 entry；D4 末句「so that a linked `dist` is refused as well」；N40。
- **位置**：`scripts/generate-redirects.ts:313-321`（`reservedNames` 套了 `include`）、`:515-521`（`indexTrees` 只收 `.../challenge.yaml` 與 `.../index.md`）、`:709`；`scripts/challenge-lint-staged.ts:46`（`deriveSlugs` 的 regex 要求 slug 後面還有 `/.`）。
- **輸入**：`ln -s /tmp/x platform/challenge/dist && git add platform/challenge/dist && git commit`。換成 `platform/<P>/challenge/dist` 的連結，或一個叫 `dist` 的 submodule（gitlink），結果相同。
- **錯誤結果**：`deriveSlugs` 從這筆路徑推不出 slug，所以驗證不會跑；`--staged` 的 `include('dist', …)` 是 false，產生器也不拒絕，commit 通過。之後 CI 或本機的 `pnpm build` 走完整模式，`challengeFolderNames` 把這個連結算進來，以 NM5 失敗。這張票讓 hook 與 build 對同一棵樹的判斷不一致了。
- **建議修法**：`--staged` 模式另外從 index 路徑收保留名稱：index 有任何路徑等於 `platform/challenge/<保留名>`、`platform/<L>/challenge/<保留名>`，或以它們加 `/` 開頭，就加進 `names`。或者讓 `deriveSlugs` 也從這兩種單獨的路徑推出 slug。並補一個真的跑 hook 的案例。

**2. 低嚴重度｜信心：中**
- **違反的要求**：P5「refuses `dist` with NM5, before it reads a declaration」；traceability「Fixed paths」寫「before it reads a declaration (N40)」。
- **位置**：`scripts/generate-redirects.ts:339`。這裡先呼叫 `collectChallengeNumbers`（會讀 dist 的宣告，`lendsNumber` 與 `readChallengeNumber` 各讀一次），到 `:347-351` 才因名稱丟出錯誤。
- **輸入**：`platform/challenge/dist/challenge.yaml` 是一般檔案，內容含 `x: !foo 1`。
- **錯誤結果**：yaml 的 `parse` 印出 Unresolved tag 警告兩次，然後才是 NM5。D4 說保留名稱的宣告除了 `number` 之外「no other key is judged or printed」。
- **建議修法**：在讀任何宣告之前先算出保留名稱並拒絕。或至少讓這裡的 `parse` 不自己印東西，並只讀一次。

**3. 低嚴重度｜信心：中**
- **違反的要求**：D4、D19，以及「YAML calls」表（`challenge-numbers.ts` 原本是 parse twice）。
- **位置**：`scripts/challenge-numbers.ts:138-146, 155-161`。
- **錯誤**：新增了第三個 `parse` 呼叫，沒有帶 `logLevel`。而且先用 `lstat` 檢查，之後 `readChallengeNumber` 再用 `readFileSync` 讀一次，這一次會跟著連結走。兩次之間若把檔案換成連結或 FIFO，就會讀穿連結，或停住等寫入端。這屬於 TB1 已註明不保護的 race，所以信心低。
- **建議修法**：只開一次檔（`O_NOFOLLOW`，加 `O_NONBLOCK`），用 `fstat` 確認是一般檔案，讀完直接回傳 `number`；把這個呼叫補進 T-0097 E18 的清單。

**4. 低嚴重度｜信心：高**
- **問題**：N40 的測試分不出「宣告沒被讀」與「宣告被讀了」。
- **位置**：`tests/unit/site/redirects-generated.test.ts:810-817`。
- **原因**：`slugFaults` 在檢查編號之前就丟出錯誤，所以連結指向的 `number: none` 讀不讀都只會得到 NM5。把 `lendsNumber` 的 `lstatSync` 改成 `statSync` 這個 mutation，這個測試照樣會過。目前只有 `challenge-numbers` 的單元測試抓得到。
- **建議修法**：讓「被讀到」會多出一行錯誤。例如另放一個名叫 `070` 的題目，連結指向的檔案寫 `number: 70`，這樣被讀到就會多出「equals challenge 070's padded number」那一行。或在測試裡監看 `readFileSync`。

**5. 低嚴重度｜信心：高**
- **問題**：plan 列出的 FIFO 案例少做了兩個。
- **位置**：P5 的「a FIFO behind it」不在 `redirects-generated.test.ts:802-808`（這裡只用懸空連結）；P8b 的「a FIFO (own process, ended after 10 s)」不在 `tests/unit/scripts/challenge-numbers.test.ts:144-162`。
- **建議修法**：照 plan 補上，各自在獨立行程裡跑，限時 10 秒，被時限終止就判失敗。

**6. 低嚴重度｜信心：高**
- **違反的要求**：N41 的 `create:challenge --name foo` gets 8；N47 的「the same two commands」；P8a、P8b 指定的測試檔包含 `create-challenge-run` 與 `challenge-validate`。
- **問題**：這幾項只在 `challenge-numbers.test.ts:126-188` 用 `nextChallengeNumber` 與 `checkChallengeNumbers` 驗，指令層級沒有測。
- **建議修法**：在 `create-challenge-run` 斷言寫出的 `challenge.yaml` 帶 `number: 8`。在 CLI 層級跑一次全樹 validate：兩題都是 7 時印出同時點名兩者的 `number-unique` 行；dist 的宣告是連結時，不出現 `has no number`。

**7. 低嚴重度｜信心：中**
- **違反的要求**：N11「the copy equal (0010 U136's test); with a second name in the constant every text names that one」；P1 把 create-wxl 的 `layout-move` 列為測試檔，但它沒有改。
- **位置**：`create-wxl/src/layout-move.mjs:24`（字面寫死 `node_modules`、`dist`）；`tests/unit/challenge/challenge-name.test.ts:1017-1057`。
- **錯誤**：在 `RESERVED_NAMES` 加上 `out` 之後，沒有任何測試會失敗，可是 create-wxl 那份副本並不排除 `out`。U136 拿副本比的是固定的 `page-predicate.json`，不是這個常數。另外，那個測試也沒有斷言 `reservedNameText('out')`。
- **建議修法**：在 root 加一個測試，斷言常數裡每個名稱在 `page-predicate.json` 都有一列 `excluded`；或在 N11 的測試裡一併檢查 `isLegacyPage`。

**8. 低嚴重度｜信心：中**
- **違反的要求**：TQ9 第 7 項的 README 說明。
- **位置**：`README.md:139`、`README.en.md:114`。
- **錯誤**：README 只寫「`git rm -r --cached` 可以 commit」。如果只移出 `platform/challenge/dist`，說明頁還在 index 裡，`isInIndex` 是 true，hook 照樣以 NM4 拒絕。
- **建議修法**：寫明要把宣告資料夾與每個語系的說明頁資料夾一起移出。

**9. 低嚴重度｜信心：高**
- **問題**：W1「both folders replaced by links」這個測試只斷言 stderr 沒有 `(removed)`。
- **位置**：`tests/pre-commit-sh.test.ts:933-945`。
- **錯誤**：hook 在驗證之前就當掉、或根本沒跑 lint-staged，這個測試也會過。
- **建議修法**：再斷言結束碼，以及 `[pre-commit] ✓ linked`（或驗證印出的內容）。

**10. 低嚴重度｜信心：中**
- **違反的要求**：覆寫表的 T15 列。
- **位置**：`tests/unit/scripts/create-translation-run.test.ts:1394-1435`。
- **錯誤**：T15 (1)、(4)、(4 dangling) 三個測試現在斷言的都是同一句 NM2，標題卻還寫著「an existing translation in a folder that can be listed and not entered」「a link at the target」，描述的情境已經沒有測到。它們也還帶著 `mode: 0o444`，在無法設定權限的機器上會被略過。plan 寫「T15's text gets a test with an injected error」，diff 裡沒有新增；T15 (6) 的 EIO 測試看起來是原本就有的。
- **建議修法**：改標題或合併成一個；確認 T15 的文字有注入錯誤的測試，若沒有就補。

**11. 低嚴重度｜信心：中**
- **位置**：`scripts/challenge-numbers.ts:57-60`。
- **問題**：`indexPaths` 用 `execFileSync` 的預設 maxBuffer（約 1 MiB）。這在 `--staged` 本來就有，但現在 hook 的每一次驗證也會走到。
- **輸入**：`platform/` 底下追蹤了一萬多個檔案（例如 PHP 的 `vendor/`）。
- **錯誤結果**：ENOBUFS，hook 印出整段 stack 並以 1 結束。
- **建議修法**：把 maxBuffer 設成 64 MiB，與「Asking git」一致。

**12. 低嚴重度｜信心：低**
- **違反的要求**：decision-10 第 3 項（測試的隔離）。
- **位置**：`tests/unit/scripts/name-rule-entries.test.ts:1417`，以及 `challenge-lint-staged.test.ts` 裡直接呼叫 `runLintStaged` 的案例。
- **問題**：預設的 `indexPaths` 在測試行程裡用繼承來的環境變數跑 git。若 suite 在 git hook 裡執行（環境中有 `GIT_INDEX_FILE` 或 `GIT_DIR`），讀到的會是別的 index。
- **建議修法**：測試一律傳入 `paths`，或用 isolatedEnv 執行。

**13. 低嚴重度｜信心：低**
- **違反的要求**：D3 把 `--staged` 單獨列為 entry；N10 只測了完整的 range。
- **位置**：`scripts/generate-redirects.ts:697-703`。
- **輸入**：index 裡只有 `dist` 的主語系說明頁，沒有宣告。
- **錯誤結果**：`--staged` 印出的是 W6c，不是 NM5，因為 `briefFaults` 先跑（D121）。經由 hook 時驗證會先以 NM4 擋下，所以實際碰不到；這裡只是請使用者決定 entry 單獨執行時要哪一句。

**14. 低嚴重度｜信心：中**
- **位置**：`tests/challenge-validate.test.ts:854`。
- **問題**：N5 的 FIFO CLI 測試時限是 30 秒；decision-10 第 6 項與 G8a 開頭寫的是 10 秒。被終止時會判失敗，這點是對的。
- **建議修法**：改成 10 秒，或在紀錄裡說明為什麼用 30 秒。

**15. 資訊**
- 票的 Notes 說 `slugsUnder` 與 `readChallengeNumber` 都會改；實作沒有改這兩個函式，而是加了 `lendsNumber` 過濾。
- 我沒有找到行為上的差異：`Dirent.isDirectory()` 本來就不跟著資料夾連結走；保留名稱以外的 `challenge.yaml` 連結照今天的方式讀，這是 spec 允許的。

## 已檢查、確認正確的部分

- **字串逐字元比對**：NM1、NM3、NM4（通過、保留、文法三種）、NM5，以及 NM2 的兩種形式（`create:challenge` 只有 NM1；`create:translation` 是 NM1 加 NM3），再接換行與 usage line。各測試檔裡的常數（validate、redirects-generated、create-translation、fork-init、name-rule-entries、create-wxl failures）也都與 spec 一致。
- **D2**：一個函式判斷；文法優先，所以 `node_modules` 維持文法訊息；`SLUG_GRAMMAR` 沒改；常數同時餵給 layout check（含 `mdFilesBeneath`）、page list 與名稱規則。
- **D3、D4**：`keygen`、`analyze`、`retype` 沒有被改動。
- **矩陣列**：N1、N2（含 FIFO 獨立行程、10 秒時限）、N3、N4、N5（含連結、懸空連結、語系資料夾連結、只有說明頁、`Foo`、slug 含 LF 時的 quoted form）、N6（排序）、N7、N8、N9、N10、N13 的單元部分、N42、N41 與 N47 的函式層級。
- **建構過的樹**：
  - `dist` 只有說明頁、只有 `src/`、資料夾 mode 000、宣告懸空：都會被拒絕。
  - `dist` 在 `.archive/` 裡：照今天的方式計號。
  - 不列的語系、`hints.md`、較長的名稱（`s-2`）：不算在 index 裡。
  - macOS／Windows 大小寫：`Dist`、`DIST` 都被文法拒絕；VitePress 的 glob 與 `RESERVED_NAMES` 都區分大小寫，兩者一致；`isInIndex` 用 index 的字串比對，所以 macOS 上 `Door` 改成 `door` 時舊名正確判為 `(removed)`。
  - 其他名稱的資料夾連結：照今天的方式不算題目。
  - 正常的題目：沒有找到會被誤擋的情況。
- **TQ9 的八個條件**：
  - 1：題目資料夾本身與其下路徑、各語系資料夾本身與 `index.md`，用字串比對。
  - 2：index 有就驗證，不再看磁碟。
  - 3：沿用 `indexPaths`，TB5 已加上這一次呼叫。
  - 4：注入「index 有、磁碟沒有」的四種路徑，以及作者量過的四種情境。
  - 5：fixture 改成 stage，並可注入路徑清單。
  - 6：覆寫表有 Y89 那一列。
  - 7：README 已寫，但見發現 8。
  - 8：W1 已放進名稱這一半。
- **覆寫表與文件**：Y2、Y32；`publish.test.mjs` 打包模組清單與 `publish-fixture` 的檔案；`create-challenge.ts` 的 header 沒有說結束碼 1 一定代表沒寫檔；README 的 `docs:build` 說明，以及「只檢查一題時不檢查全樹編號」。
- **unrequested scope**：沒有看到超出要求的範圍。`indexPaths` 搬到 `challenge-numbers.ts` 並由產生器重新匯出，是 TQ9 第 3 項要求的。

相關檔案：
- <ROOT>/scripts/generate-redirects.ts
- <ROOT>/scripts/challenge-lint-staged.ts
- <ROOT>/scripts/challenge-numbers.ts
- <ROOT>/tests/unit/site/redirects-generated.test.ts
- <ROOT>/tests/unit/scripts/challenge-numbers.test.ts
- <ROOT>/tests/pre-commit-sh.test.ts
- <ROOT>/tests/unit/scripts/create-translation-run.test.ts
- <ROOT>/create-wxl/src/layout-move.mjs
- <ROOT>/README.md
- <ROOT>/README.en.md

---

# 規格軸：問 git

T-0094 第二段（問 git）的 Spec 軸審查：範圍 dee37d9..306e3c1，沒有未提交的變更

我讀了 packet 的 git-product.diff、git-tests.diff、commits.txt，traceability.md 第 7 版（Vocabulary、D5–D7、"Asking git" 全節、GI1–GI4、DM、SD、N14–N48、Overridden contracts、TB5），session9、session10 的決議，以及票檔的 G1–G10、W2 與表後段落。也讀了 HEAD 上的 scripts/ask-git.ts、challenge-validate.ts、challenge-utils.ts、create-challenge.ts、create-translation.ts、challenge-lint-staged.ts、challenge-verify.ts、pre-commit.sh、challenge-keygen.ts、source-layout.ts、git-runner.mjs，還有相關測試。我只讀檔，沒有執行任何測試或 git。

**結論：** 沒有 high。有 2 項 medium：測試隔離不完整（F1），以及宣告檔是連結時 `git` 檢查只做了一部分（F2）。其餘是 low，多半是邊界輸入或測試缺口。標準字串逐字比對都正確。

## 發現

**F1｜medium｜信心：高（程式事實）／中（影響）**
- 違反：票的 "The machine's own settings"（每個跑真 git、或跑會跑 git 的指令的案例，都要固定 `XDG_CONFIG_HOME` 並給空的 `core.excludesFile`）、session9 第 4 點、session10 第 3 點。
- 位置：`<ROOT>/tests/__helpers__/preCommitRepo.ts:115-124`
- 證據：`isolatedEnv` 只去掉 `GIT_*`、換 HOME，會留下機器上的 `XDG_CONFIG_HOME`，也不設 `core.excludesFile`。這兩項只在 `rangeGit.ts` 的 `makeLab` 與 create-translation 的 `commandEnv` 補上。`tests/pre-commit-sh.test.ts` 所有 stage 題目的既有案例，現在都會經由 hook → `runLintStaged` 預設的 `askGit` 問真的 git，用的就是這個環境。另外 `tests/unit/scripts/create-challenge-run.test.ts:604`（Y83）與 `tests/unit/scripts/create-translation-run.test.ts:337,344`（T7）直接呼叫匯入的 `validateChallenge`，沒有注入 runner，等於用 `process.env` 問真 git。
- 輸入與錯誤結果：老師的機器設了 `XDG_CONFIG_HOME`，且 `$XDG_CONFIG_HOME/git/ignore` 有 `*.py`、`flag.txt` 之類規則時，pre-commit-sh 的既有案例會因為 GI4 而變紅。暫存資料夾剛好在某個 repository 裡時，Y83 也可能變紅。
- 影響：在老師的機器上無故變紅，正是 session9 第 4 點要避免的情況。
- 建議：讓 `isolatedEnv` 本身固定 `XDG_CONFIG_HOME`，並在 gitconfig 寫入空的 `core.excludesFile`；或讓 preCommitRepo 改用同一套設定。Y83、T7 改用注入的 runner 或 `lab.env`。

**F2｜medium（偏 low）｜信心：中**
- 違反：D7「A `challenge.yaml` that is itself a link … nothing but `name` and `git` runs」。`git` 檢查本身仍應照 GI4 的「More than one: links first … then the ignored or the failed part」去做。
- 位置：`<ROOT>/scripts/challenge-validate.ts:301-304`
- 證據：程式直接寫 `gitCheck(['challenge.yaml'], { state: 'clear' })`，完全不問 git。不需要宣告也能做的部分都沒做：說明頁照樣存在，`src/` 底下的連結也照樣可以用 `scanSourceFiles` 找出來。
- 輸入：`challenge.yaml` 是連結，同時 `platform/en/challenge/x/index.md` 被忽略，或 `src/other` 也是連結。
- 錯誤結果：hook 和 L1 只說 `challenge.yaml is a symbolic link…`。修掉之後才冒出下一個問題，老師要多跑幾輪。
- 建議：這條分支仍掃 `src/` 的連結（不讀 `.fsignore`），並對 briefs 問 git，再合併進 GI4。若認為規格本意就是只指名宣告檔，請在 spec 寫明。

**F3｜low｜信心：高**
- 違反："Asking git" 的 b 列要求「exit status 128」，c 列是「the same」。
- 位置：`<ROOT>/scripts/ask-git.ts:205` 與 `:224-226`
- 證據：判斷只看 stderr 有沒有 `fatal: not a git repository (or any`，不看結束碼是不是 128。
- 輸入與錯誤結果：git（或外層包裝程式）以 129 或 2 結束、印出同一行，而根目錄沒有 `.git`，會被判成 `not checked`；規格要的是 f 列的 `failed`。有 `.git` 時會被判成 DM。
- 建議：兩處都加上 `status === 128`。

**F4｜low｜信心：高**
- 違反：D7（宣告檔是連結就以 GI4 指名）、ADR-0011 的狀態表（`link` 不跟著走）。
- 位置：`<ROOT>/scripts/challenge-lint-staged.ts:105-111`、`<ROOT>/scripts/challenge-verify.ts:295-297`
- 證據：兩處都先用 `existsSync`（會跟著連結）判斷宣告檔在不在。
- 輸入與錯誤結果：`challenge.yaml` 是懸空的連結，而且在 index 裡。hook 印 `incomplete challenge (missing challenge.yaml)`（LS1），L1 印 `challenge.yaml not found`（VF1），兩者都沒說那是連結。仍然會擋下，只是訊息錯。
- 建議：兩處改用 `lstat`；是連結就交給 `validateChallenge`。

**F5｜low｜信心：中**
- 違反：TB1 與 D7「not followed: no check reads or walks through it」的精神。規格列舉的位置不含題目資料夾本身與說明頁資料夾，所以這也是 spec 的缺口。
- 位置：`<ROOT>/scripts/challenge-validate.ts:301`、`:480`，以及 `lookAtSource`（`:183`）
- 證據：`stateOf(join(baseDir,'challenge.yaml'))` 的 lstat 會穿過中間的連結。hook 與 L1 都沒有版面檢查（只有 `challenge:validate` 指令會先被 PL-E07 擋下）。
- 輸入：hook 或 L1 遇到 `platform/challenge/x` 本身、或 `platform/en/challenge/x` 是指向範圍外的連結。
- 錯誤結果：宣告、`.fsignore`、flag 都經由連結讀到範圍外；flag 若是 FIFO，hook 會卡住。git 對那些路徑以 `pathspec … is beyond a symbolic link` 結束，GI4 印出 git 原文，而不是連結的固定句。
- 建議：在 `validateChallenge` 開頭對題目資料夾與各語系的說明頁資料夾做 lstat，是連結就用 GI4 的連結句指名、不往下讀；或在 spec 寫明這個限制。

**F6｜low｜信心：中**
- 違反：沒有明文；ticket 的 ADR-0011 表對 `.fsignore` 是連結只寫「GI4, not read, defaults」。
- 位置：`<ROOT>/scripts/challenge-validate.ts:447-449`
- 證據與輸入：`src/.fsignore` 是連結，或在連結資料夾底下。
- 錯誤結果：`.fsignore` 這項檢查整行消失，今天它一定會印三種結果之一。
- 建議：印一行固定的通過或失敗句（例如「is a link; not read, using defaults」），或在 spec 寫明這一行不印。

**F7｜low｜信心：中**
- 違反：Vocabulary「where there is none the two find the same files」。
- 位置：`<ROOT>/scripts/challenge-utils.ts:135`
- 證據：keygen 用 `relative(...).split(/[\\/]/).join('/')`，在 POSIX 會把檔名裡的 `\` 換成 `/`；這裡用的是 `prefix + name`，保留 `\`。
- 輸入：POSIX 上 `src/data\secret.txt`（檔名含反斜線），而 `.fsignore` 有 `data/secret.txt`。
- 錯誤結果：keygen 排除它、不打包；這裡沒有排除，還拿去問 git。git 若忽略它，GI4 會誤報。
- 建議：比照 keygen 正規化路徑，或在 known limits 寫明。

**F8｜low｜信心：中**
- 違反："Asking git" 的 e 列：「`ignored` for each record …; `clear` when none is left」。字面上成立，但輸出不完整時會靜默。
- 位置：`<ROOT>/scripts/ask-git.ts:243-250`、`:196-197`
- 證據：解析時多出來、不足 4 欄的欄位直接丟掉。
- 輸入與錯誤結果：結束碼 0，但輸出沒有 `-z` 格式或被截斷（例如版本不同的 git）。若一筆都解析不出來，答案是 `clear`，可能把被忽略的檔放行。
- 建議：結束碼 0 卻沒有任何完整紀錄、或有多餘欄位時，判為 `failed`。

**F9｜low｜信心：低**
- 違反："Whose rule it is" 需要正確的 top 與 common。
- 位置：`<ROOT>/scripts/ask-git.ts:201`
- 證據：`rev-parse` 的輸出以換行切開，它印的路徑不加引號。
- 輸入與錯誤結果：上層 repository 的路徑裡有 LF 時，top 與 common 會被切錯，owner 跟著錯。
- 建議：列為已知限制，或改用 `--path-format=absolute` 分成兩次呼叫。不過那樣會違反「at most one rev-parse」，列已知限制比較合適。

**F10｜low｜信心：低**
- 違反：GI1 與 GI4 的 global 句是單數的「The rule is in <source>」。
- 位置：`ask-git.ts:293-295`、`challenge-validate.ts:239` 附近的 `gitCheck`
- 證據與結果：有兩個不同的 global 來源時（例如 `info/exclude` 是連結而被算成 global，再加上 excludesFile），只會指名第一個。
- 建議：spec 定義多個來源時怎麼寫，或在 known limits 補一句。

**F11｜low｜信心：中**
- 違反：沒有明確違反，屬於沒列在 known limits 的輸入。
- 位置：`ask-git.ts` 的 f 列判斷，及 `challenge-validate.ts:481` 對 `src/` 的掃描
- 證據：`src/` 裡有一個已在 index 登記的 submodule（`.git` 被預設排除，但其他檔案照樣拿去問）。
- 錯誤結果：git 以 `Pathspec … is in submodule` 結束（128），GI4 失敗並印 git 原文。
- 建議：在 known limits 補上，或把 gitlink 底下的路徑排除。

**F12｜low｜信心：中**
- 違反：TQ5 的條件是先找名稱完全相同的 `PATH`；"Which git" 要求兩份註解寫明差異。
- 位置：`<ROOT>/create-wxl/src/git-runner.mjs:9-13` 對照 `:25-31`
- 證據：註解寫 git-runner「where there is no variable called exactly PATH … here only on Windows」，讀起來像它也先找完全相同的 `PATH`。實際上它在 Windows 取第一個不分大小寫相符的鍵，不優先取 `PATH`。這是沒寫進註解的第四個差異；只有注入的 env 碰得到。
- 建議：修正註解，或把這個差異列成第四點。

**F13｜low｜信心：中（文件）**
- 違反：票的 Documents 段：「Headers of `create-challenge.ts` and `create-translation.ts` (exit status 1)」；X-1「git's ignore rules are asked」。
- 位置：`<ROOT>/scripts/create-translation.ts:14-19`、兩份 README 的 `create:translation` 列
- 證據：create-translation 的檔頭沒有提到 GI1、GI2；檔頭原句仍然成立，所以算部分完成。README 只在 `create:challenge` 列寫了 git 規則，`create:translation` 列沒寫它也會因忽略規則拒絕。
- 建議：兩處各補一句。

**F14｜low｜信心：高**
- 違反：票的 Interface 表寫 `askGit(root, paths, { env, platform, limit, run }?)`。
- 位置：`<ROOT>/scripts/ask-git.ts:148-155`
- 證據：實作的選項叫 `timeLimit`、`maxOutput`、`spawn`、`lstat`。
- 影響：之後的票（T-0096、T-0097）照計畫的表去用會對不上。
- 建議：更新計畫的介面表，或改名。

**F15｜low｜信心：高**
- 違反：G10「a step of its own, after the pinned ones」。
- 位置：`<ROOT>/.github/workflows/quality-gates.yml:352`
- 證據：新步驟夾在兩個 pinned 步驟中間（fork-init 之後、create-wxl 之前），不在全部 pinned 步驟之後。斷言只用 `toContain`，抓不到位置。
- 建議：移到 create-wxl 步驟之後，或把計畫改成實際的位置。

**F16｜low｜信心：中**
- 違反：票：「What depends on the version of git is probed first, and a state that cannot be made is skipped and counted」。
- 位置：`<ROOT>/tests/unit/scripts/ask-git.test.ts:204-212`
- 證據：探測結果用 `expect` 斷言，而不是 `ctx.skip`。
- 輸入與錯誤結果：git 2.32 以前的版本會跟著 `.gitignore` 連結走，結束碼是 0，這個案例會變紅，而不是被略過。
- 建議：探測不符時略過並計數。

**F17｜low｜信心：高**
- 違反：票：「one case puts `logs/` into an ignore file outside, by each of those ways, and shows that it does not reach the answer」。
- 位置：`<ROOT>/tests/unit/scripts/ask-git.test.ts:370-386`
- 證據：`XDG_CONFIG_HOME` 與 `core.excludesFile` 兩道保護同時存在，任一道就足以讓答案是 `clear`。拿掉其中一道，測試照樣會過，所以分不出每一道是否各自有效。
- 建議：分成兩個案例，各拿掉一道保護作對照。

**F18｜low｜信心：高**（計畫的邊界條件沒有對應的測試）
- 恰好十個路徑（十個連結、或十個被忽略的檔），以及十個連結加上 `failed`：只有 11 與 12 的案例，抓不到 off-by-one。
- G5：GI2 的 DM、逾時、沒有文字，沒有經過 `create:challenge` 實際印出；只測了訊號、多行、SD。N22 的「GI2 with the text of that case」在指令層只做了一部分。
- G8b：「`rev-parse` failed」沒有單獨的 GI4 案例。
- G8b：app 或 flag 是懸空的連結，沒有案例。
- G4b：「broken `.git` file in the root」（上面沒有 repository）沒有單獨案例，只有放在上層 repository 裡的 N43 版本。
- N32：只有 outer 規則（不混 global）、以及「the range's own in someone else's repository」，沒有 GI4 層的案例。
- N37 的後半「`challenge:validate` then fails for the declaration」沒有測。
- 建議：各補一個案例。

## 逐項核對後正確的部分

- **標準字串，逐字含分隔符與順序**：GI1 開頭、每行格式、三種收尾（own、outer、global）及 translation 版；GI2 與 SD 的接法；DM；GI3；GI4 的 passed、not checked、ignored、`; ` 連接、`; and <n> more`、Files… 句與三種 change 片語、outer 收尾、連結句（`src`、`src/<path>`、`challenge.yaml`）、failed 句、SD 自成一行不加標記；a、b、g 三種原因；f 列的逾時、訊號、64 MiB、`EPIPE`、`git ended with exit status <n>`。
- **plain form 與 relayed text（G1）**：LF 寫成 `\n`、`"` 與 `\` 不變、第一行不加標記、空行也加 `  | `、去掉一個結尾 LF、CRLF 的 CR 照樣顯示。
- **Which git（G2、N23）**：略過空項、`.`、相對路徑；Windows 要求磁碟代號或 UNC；略過實際路徑在範圍內的資料夾與程式；POSIX 檢查可執行；完全相同的 `PATH` 優先；引號項略過；以絕對名稱啟動；`-c core.fsmonitor=false`、`LC_ALL=C`、不用 shell、stdin 以 NUL 分隔。
- **判定的七步順序**：逾時 → 超量 → 訊號 → 啟動錯誤（`EPIPE` 除外）→ g 列（只限 macOS）→ 0 或 1 加上 `EPIPE` → 依結束碼。`rev-parse` 只有 0 算成功、只在 ignored 時呼叫一次、有自己的時限。SIGKILL 與 64 MiB 上限都有。
- **a 到 g 各列**：除了 F3 提到的 128，其餘都對。
- **Whose rule it is 四列（N48）**：相對來源先接在 top 上、用實際路徑、common 相對於 root；Windows 不分大小寫與斜線方向；範圍內的來源以相對路徑顯示。
- **D5**：順序是宣告、app、flag、說明頁；名稱規則與 collision 在 git 之前、編號在 git 之後（N24）；GI3 印在 stderr、寫入之前。
- **D6**：最後一道檢查，只問一個檔；既有的拒絕都排在 git 之前（N36）。
- **D7**：連結先找（G8a 的 FIFO 案例）、`src` 本身、app、flag、`.fsignore` 與打包路徑上的連結；只限資料夾的樣式看連結指向什麼（N44）；`.fsignore` 不能解析時用內建排除（N39）；`src/` 外的 app 或 flag 不問（N45）；`flag-length`、`flag-shape` 不讀連結；`git` 檢查排在 `structure` 之後、說明頁之前；最多指名十個、連結在前；N46 的四種數量。
- **連結相關的輸入**：`./app.py`、`sub/../app.py` 的路徑正規化方式與 keygen 一致（都是字面上的 resolve）；同一個檔同時出現在 links 與 files 時有去重；Windows 的 `\` 分隔有正規化。
- **其他**：hook 的 T 清單與 O5、`GIT_INDEX_FILE` 傳下去、被忽略的連結留在 stash 外而被拒、L1 的 reason 只有檢查名稱；G6t 三個指令的對照組；N14、N15 只在上游跑；`create-challenge.ts` 檔頭符合 T-0040；Overridden contracts 裡關於順序、檔頭、pre-commit point 2、0007 P6 的列都已落實。

---

# 標準軸

# T-0094 程式碼審查：Standards 軸

## 範圍與前提
- 我只讀了 packet：`.proj.handoffs/T-0094-review/{names.diff, git-product.diff, git-tests.diff, commits.txt}`，加上 HEAD 上的周邊檔案。
- 我手上沒有 shell，所以沒辦法自己跑 `git diff efd25c3..306e3c1` 去對照 packet 是不是等於整個 range，也沒辦法確認「沒有 pending／untracked 變更」。這兩點都以 parent 的陳述為準。如果 parent 能補一份 `git status --porcelain` 和 `git diff --stat` 的輸出，可以排除這個前提。
- 沒有跑任何測試。

---

## A. 違反有文件依據的規範

**A1. 測試在做不出連結的機器上沒有 skip（中，信心中）**
- 規範：`.proj.specs/0012-links-names-and-consent/spec.en.md:149`（Testing Decisions）要求需要連結的案例「在做不出連結的地方要 skip，而且 skip 要計數」。
- 證據：下列新案例都直接呼叫 `symlinkSync`，沒有 `NO_LINKS`、win32 的 skip：
  - `tests/challenge-utils.test.ts:160-195`（整個 `scanSourceFiles` describe）
  - `tests/challenge-validate.test.ts:917-943`、`:1097-1161`
  - `tests/unit/scripts/challenge-numbers.test.ts:144` 起，link 類 `possible` 直接寫 `true`
  - `tests/unit/site/redirects-generated.test.ts:806`、`:815`
  - `tests/unit/scripts/challenge-verify-L1.test.ts:157`

  對照：同一批變更裡，`tests/pre-commit-sh.test.ts` 的 TQ9、TQ10 和 `create-translation-run` 的 N2 都有 skip，做法不一致。
- 影響：老師在 Windows（沒開 Developer Mode）上跑 `pnpm test` 會碰到 EPERM 失敗。也沒有任何機制計數 skip。
- 建議：抽出共用的 `NO_LINKS`（例如放在 `tests/__helpers__/rangeGit.ts`），所有 link 案例都套上。

**A2. 測試讓 hook 的 `GIT_*` 漏進 `indexPaths`（中，信心中高）**
- 規範：本變更自己寫下的原則。`tests/unit/scripts/create-translation-run.test.ts` 的 `commandEnv` 註解說「Nothing of the machine's git configuration, or of a hook that runs the tests, reaches the command」；`preCommitRepo.ts:34-37` 也有同樣精神。
- 證據：`scripts/challenge-lint-staged.ts:88` 把 `paths` 的預設值設成 `indexPaths(root)`，而 `scripts/challenge-numbers.ts:58` 用 `execFileSync('git', …)` 時沒有傳 env，直接繼承 `process.env`。下列測試沒有給 `paths`，所以都走這條路：
  - `tests/challenge-lint-staged.test.ts:269`、`:278`，以及檔內其他既有案例。這個檔案的 `git()` helper 會去掉 `GIT_*`（:17-27），但 `indexPaths` 不會。
  - `tests/unit/scripts/name-rule-entries.test.ts:102`
- 影響：測試在 hook、`git rebase --exec` 之類帶 `GIT_INDEX_FILE`／`GIT_DIR` 的環境下跑時，會讀到外層 repository 的 index，結果誤判或失敗。
- 建議：測試一律明確傳入 `paths`，或讓 `indexPaths` 接受 env 參數。

**A3. hook 測試沒有擋住機器的 `XDG_CONFIG_HOME`（中低，信心中）**
- 規範：同 A2。另外，`ask-git.test.ts` 的「the machine's own ignore files do not reach a test」只驗證了 `makeLab`。
- 證據：`tests/__helpers__/preCommitRepo.ts:115-124` 的 `isolatedEnv` 會保留繼承來的 `XDG_CONFIG_HOME`。hook 現在每次驗證都會跑 `check-ignore`（`challenge-lint-staged.ts:115`），而預設的 `core.excludesFile` 是 `$XDG_CONFIG_HOME/git/ignore`。`rangeGit.ts:37` 和 `commandEnv` 都有另外設定它，preCommitRepo 沒有。
- 影響：開發者如果自己設了 `XDG_CONFIG_HOME`，而且全域 ignore 有 `.env`、`*.log`、`__pycache__/` 之類的規則，`pre-commit-sh.test.ts` 的案例就會因為他自己機器的規則而失敗。
- 建議：在 `isolatedEnv` 裡設 `XDG_CONFIG_HOME = home`。

**A4. 新的 git fixture 沒有關掉 auto-maintenance（中低，信心中）**
- 規範：`docs/agents/platform-notes.md:29-33` 寫明：fixture 裡 commit 的 helper 要傳 `maintenance.auto=false`、`gc.auto=0`。
- 證據：`tests/__helpers__/rangeGit.ts:39-43` 寫入的 gitconfig 只有 user、`core.excludesFile` 和 `protocol.file`。`ask-git.test.ts`、`create-challenge-run.test.ts` 都在 lab 裡跑 `commit`、`worktree add`、`submodule add`。
- 影響：`lab.remove()` 或 `snapshot()` 在 macOS CI 上可能撞到正在出現的 `maintenance.lock`，造成 ENOENT／ENOTEMPTY 的偶發失敗。
- 建議：gitconfig 加上 `[maintenance] auto = false` 和 `[gc] auto = 0`。

**A5. README 的說法超出實作（中低，信心中高）**
- 規範：README 的內容要正確；X-1 說「someone with ignored drafts reads the whole output」。
- 證據：`README.md:86`「如果有刻意不進版控的草稿，檢查全部時它們會失敗」，`README.en.md:86`「Drafts you keep out of version control on purpose fail」。實際上只有被 git 忽略的草稿會失敗。單純 untracked、沒被忽略的草稿，`check-ignore` 不會回報，所以會通過。
- 建議：兩份 README 都改成「被 git 忽略的草稿」／「drafts that git ignores」。

**A6. README 沒把會跳過檢查的情況講完整（低，信心高）**
- 證據：`README.md:84`、`README.en.md:84` 只寫「電腦沒有 git 時」。依 spec.en.md:68 和 `ask-git.ts` 的 `NO_REPOSITORY`、`NO_DEVELOPER_TOOLS`，「不在任何 repository 裡」和「macOS 缺開發者工具」也會照常建立、只印一行提醒。另外，git 失敗（GI2）會拒絕，README 也沒提。
- 建議：兩份 README 同步補上這幾種情況。

**A7. README 和 CONTRIBUTE.md 漏寫 create:translation 與 L1 的新行為（低，信心中）**
- 證據：
  - `README.md:85`、`README.en.md:85` 的 create:translation 沒寫「要寫的說明頁被 git 忽略時會拒絕」（AC-5）。
  - `CONTRIBUTE.md:194` 的 L1 列仍寫「Declaration, brief and structure validation」。
  - `CONTRIBUTE.md:147-151`、`:169` 沒提 git 檢查和 `dist`。
- 說明：X-1 只點名 README，所以 CONTRIBUTE.md 這部分不算硬性違反。
- 建議：至少補上 L1 現在包含 name 和 git。

**A8. README 中文用了裸的「連結」（低，信心中）**
- 規範：`docs/agents/domain.md` 要求用 GLOSSARY 的詞，不要漂移到同義詞；GLOSSARY 的「short link（短連結）」已經佔用了「連結」這個字。
- 證據：`README.md:86`「`src/` 裡會被打包的連結」。commit 主旨 a17eab3、71c254b 也是裸用「連結」。
- 影響：讀者可能讀成網址連結或短連結。
- 建議：改成「符號連結」。

**A9. 新名詞沒有進 GLOSSARY（低，信心低）**
- 規範：AGENTS.md 要求「update it in the same change that adds or changes a term」。
- 證據：README 新用了「來源檔」，程式碼引入「reserved name」、「plain form」、「relayed text」（`layout-error.ts:51`、`:59` 標為 0012 Vocabulary），GLOSSARY.md 都沒有。
- 說明：這幾個詞可能算實作層用語，請使用者判斷要不要收。

**A10. ADR-0011 和「not checked 照常建立」之間的關係沒寫清楚（低，信心低）**
- 證據：ADR-0011 的主旨是「cannot tell means refuse」。`create-challenge.ts:391`、`create-translation.ts:199` 在無法判斷 git 規則時照常寫入。spec.en.md:143 只說「ADR-0011 is what D8 and D11 implement」，沒有說明 D5 是不是例外。另外，`ADR-0011:35-37` 列的 C-03（create:translation 經過名叫 `dist` 的連結資料夾讀說明頁）已被本票以名稱拒絕的方式消掉，ADR 沒有註記。
- 說明：這是 spec 層的問題，交使用者裁決。

---

## B. 過時或錯誤的註解（重點看了變動腳本的檔頭）

**B1.「8 checks」與 ACMRD（中低，信心高）**
- `scripts/challenge-lint-staged.ts:97`：`Step 1: Full validation (challenge-validate.ts — 8 checks)`。驗證現在有 name、declaration、number、backend、app、flag、flag-length、flag-shape、tools、.fsignore、structure、git 和各語系 brief，遠多於 8 項。
- 同檔 `:4-5`「the staged paths … that its ACMRD filter selects」也過時：hook 現在也會傳入 T（`pre-commit.sh:590`）。
- 建議：拿掉數字，檔頭加上 T。

**B2. `pre-commit.sh:589` 對 T 的說明太窄（低，信心中）**
- 註解寫「A source file that became a link (T)」，但 T 也涵蓋連結變回檔案、submodule，以及 `challenge.yaml` 本身。
- 檔頭 `:31-32`「A type change (T) under platform/challenge/ is validated too; a brief's triggers regeneration only」是正確的，可以讓 :589 跟它用同樣的說法。

**B3. `scripts/challenge-validate.ts:4-9` 檔頭（低，信心高）**
- 只描述 declaration、briefs、directory，以及「range.json → layout → declaration → briefs」的順序，沒有提 name（Check 0）和 git（Check 8b）。

**B4. `scripts/challenge-verify.ts:7` 的 L1 說明（低，信心高）**
- 仍寫「declaration + the primary locale's brief」，現在還包含 name 和 git，連結也會讓 L1 失敗。

**B5. `scripts/create-challenge.ts:15-22` 的離開碼說明（低，信心中）**
- 0 只寫「created, keygen ran, _redirects regenerated」，沒說 GI3 會在 stderr 多印一行。
- 檔頭描述（:4-8）沒提 git 檢查。1 的說明已經更新，正確。

**B6. `scripts/create-translation.ts` 的註解（低，信心低）**
- 檔頭（:4-9）沒提 git 檢查。
- `:48`「an error whose message is reason 1, 2 or 3」：保留名稱的拒絕是不是 spec 裡另一個 reason 編號，我沒有核對。

**B7. `scripts/challenge-numbers.ts:1-11` 檔頭（低，信心高）**
- 只講編號，但這個模組現在也放了 `indexPaths`（:52-60）和 `challengeFolderNames`（:99-111）。見 C9。

**B8. `.vitepress/layout-error.ts:1-4` 檔頭（低，信心高）**
- 只講 PL-E 錯誤類別和 `jsonStringifyEscaped`。新加的 `plainForm`、`relayedText` 是給 git 訊息用的一般輸出函式，檔頭沒提。

**B9. `scripts/generate-redirects.ts:21-34` 檔頭（低，信心中）**
- 列舉的拒絕裡沒有 slug／保留名稱。`:34`「(a dot-prefixed name, `node_modules`, `dist`)」把名單寫死，`RESERVED_NAMES` 一改就會過時。

**B10. `ask-git.ts:7-12` 與 `create-wxl/src/git-runner.mjs:9-13` 互相描述的差異不完整（低，信心中）**
- 兩邊都說差在「三點，外加 fsmonitor」。實際還有：
  - Windows 上 git-runner 取第一個大小寫不拘的 PATH 鍵（`git-runner.mjs:25-31`），ask-git 優先用剛好叫 `PATH` 的鍵（`ask-git.ts:94-98`）。
  - git-runner 在 Windows 也檢查 X_OK，ask-git 不檢查。
  - git-runner 回傳 realpath 後的資料夾加檔名，ask-git 回傳 PATH 上原本寫的路徑。
- 建議：補齊，或改成「至少下列幾點不同」。

**B11. 訊息與註解寫的是常數，不是實際生效的限制（低，信心高）**
- `ask-git.ts:215-216` 的訊息用 `GIT_TIME_LIMIT_MS`、`MAX_OUTPUT_BYTES`，不是實際傳入的 `timeLimit`、`maxOutput`。
- 測試把這個不一致固定成預期值：`ask-git.test.ts:400` 用 300 ms 卻預期「within 10 seconds」；`:446` 用 1 MiB 卻預期「64 MiB」。
- 影響：production 目前不受影響，但測試把錯誤的文字寫成了預期。
- 建議：訊息改用實際值。

**B12. `challengeName.ts:11-15` 宣稱單一來源，但 create-wxl 另有一份沒受測試保護（中，信心中高）**
- 註解寫「create-wxl's `src/layout-move.mjs` holds a literal copy」（實際在 `create-wxl/src/layout-move.mjs:24`）。
- `layout-move.mjs` 的 LOCALES、DEFAULT_PRIMARY_LOCALE 有讀原始檔比對的測試（`create-wxl/test/layout-move.test.mjs:~720-731`），`RESERVED_NAMES` 沒有。N11 的「RESERVED_NAMES is the one source」（`tests/unit/challenge/challenge-name.test.ts:49`）也沒涵蓋這份副本。
- 建議：比照 LOCALES 加一個相等測試。

---

## C. 程式碼 smell（判斷題）

**C1. 重複的程式碼：`scanSourceFiles` 複製了 `scanSrcDirectory` 的整個走訪（中，信心高）**
- `scripts/challenge-utils.ts:~115-162` 重寫了 `scanSrcDirectory`（:59-107）的走訪和排除規則，只把 stat 換成 lstat。git 檢查和 keygen 打包從此是兩份實作，只靠一個「without a link it finds what keygen packs」測試維持一致。
- 另外，doc 說「What `scanSrcDirectory` would find」，但懸空連結 `scanSrcDirectory` 會略過，`scanSourceFiles` 會點名，兩者並不相同。
- 建議：共用一個走訪器，用參數決定要不要跟著連結走。

**C2. 重複的 switch：規則擁有者 outer > global > own 的優先序寫了兩次（低，信心高）**
- `ask-git.ts:288-300`（`whatToDo`）和 `challenge-validate.ts:249-254`（`gitCheck`）各自判斷一次。
- 建議：在 ask-git 匯出一個 `ruleOwnerOf(ignored)`。

**C3. 重複的程式碼：兩個建立指令有一模一樣的 git 閘門（低，信心高）**
- `create-challenge.ts:387-391` 和 `create-translation.ts:195-199` 都是：

  ```
  if (answer.state === 'ignored' || answer.state === 'failed') { err(refusalText(answer, …)); return 1 }
  if (answer.state === 'not checked') err(notCheckedText(answer.reason))
  ```
- 建議：抽成一個 helper。

**C4. 重複的程式碼：多個資料夾走訪器和 lstat 包裝（低，信心高）**
- 走訪器：`generate-redirects.ts:268`（`briefSlugs`）、`challenge-numbers.ts:125`（`slugsUnder`）、`:99`（`challengeFolderNames`）、`generate-redirects.ts:313`（`reservedNames`），同樣的樹用各自略有差異的判斷式走。
- lstat 包裝：`challenge-numbers.ts:116`（`isThere`）、`challenge-validate.ts:159`（`stateOf`）、`create-translation.ts:107`（`isTaken`）。
- 位元組比較器：`challenge-validate.ts:177` 的 `byCodeUnit` 和 `generate-redirects.ts:305` 重複。
- 影響：Shotgun Surgery，改一處容易漏另一處。

**C5. 重複讀取（低，信心高）**
- `.fsignore` 在 `challenge-validate.ts:205` 和 `:451` 各讀、各解析一次。
- `challenge-numbers.ts:141` 的 `lendsNumber` 解析一次 YAML，`readChallengeNumber`（:66）再解析一次。
- `lendsNumber` 新增的 `parseYaml` 沒帶 `logLevel`。yaml 預設會 emitWarning，可能和 spec AC-16（YAML 程式庫不得自己印東西）衝突；這是不是屬於本票，我不確定（信心低）。

**C6. 為了借用格式而傳假資料（低，信心中）**
- `challenge-validate.ts:302`：`gitCheck(['challenge.yaml'], { state: 'clear' })`，只是為了產出連結訊息而偽造一個 git 答案。
- 建議：拆出 `linkMessage(links)`。

**C7. 一定成對使用的 API（低，信心中）**
- `challengeName.ts:28-35` 的 `renameText` 開頭帶一個空白，而且在 validate（:287）、create-translation（:54）、generate-redirects（:290）都寫成 `reservedNameText(x) + renameText(x)`。
- 建議：提供一個組合好的函式。

**C8. 同一條 grammar 有三種拒絕文字（低，信心高）**
- create 系列是「Must be kebab-case…」；generator 是「is outside ^…$」；validate 新加了第三種「is not a valid slug: …」（`challenge-validate.ts:296`）。
- 可能是 spec 指定的，列出供使用者判斷。

**C9. 一個模組因為不相關的理由改動（低，信心中）**
- `challenge-numbers.ts` 現在同時放編號、index 讀取（含 child_process）和資料夾探索；`layout-error.ts` 也放了一般用途的輸出函式。

**C10. 沒人用的 export（低，信心高）**
- `ask-git.ts:44` `GIT_TIME_LIMIT_MS`、`:276` `CreatingCommand`：只在檔內使用。
- `generate-redirects.ts:493` 的 `export { indexPaths }`：沒有任何 import 從這裡取（grep 確認過）。
- 建議：移除，或註明保留的理由。

**C11. 型別寫成必填，實際靠 default 參數（低，信心中）**
- `challenge-verify.ts:257` 的 `DefaultRunnerDeps.git` 型別是必填 `AskGit`，`:298` 卻用 `Partial` 把可能是 `undefined` 的 `deps.git` 傳下去，靠 `validateChallenge` 的 default 參數補上。

**C12. 呼叫端沒照 platform-notes 加 `./`（低，信心低）**
- `docs/agents/platform-notes.md:27-28` 建議路徑以 `./<path>` 傳給 `check-ignore`，`ask-git.ts:189` 沒有。目前所有呼叫端的路徑都以 `platform/` 開頭，所以沒有實害；`AskGit` 型別本身沒有這個限制。

---

## D. 測試的 smell

**D1. 測試名稱和實際斷言不符（中低，信心高）**
- `tests/unit/scripts/create-translation-run.test.ts:1394-1399`、`:1420-1435` 的 `T15 (1)`、`T15 (4)` 兩例現在斷言的是保留名稱的拒絕（`RESERVED`），不再測 T15。`mode: 0o444` 之類的設定成了沒作用的殘留，T15 這幾種情況的覆蓋也跟著消失。
- 建議：改名或移到 N2，並確認 T15 的覆蓋還在。

**D2. 測試放錯 describe（低，信心高）**
- `tests/pre-commit-sh.test.ts:2753-2754` 把 N33（驗證連結與忽略檔）放在 `describe('…the restore writes nothing outside platform/ (B2)')` 底下，標題和內容對不上。

**D3. 測試依賴實作細節（低至中低）**
- `tests/unit/challenge/challenge-name.test.ts:56`、`:76`：把 `readonly` 的 `RESERVED_NAMES` 強制轉型後 push／pop。實作若改成 Set 或在載入時複製一份，行為不變但測試會失敗。（信心高）
- `ask-git.test.ts:463-472`、`ask-git-commands.test.ts:78`：斷言 git 的完整 argv 字串，連旗標順序都綁死。（信心高）
- `ask-git.test.ts:409`：假的 spawn 用 `as unknown as` 偽造 spawnSync 的回傳形狀。

**D4. 測試依賴機器的時間與負載（低至中低，信心中）**
- `tests/challenge-validate.test.ts:1232`、`:1326`：CLI 的逾時從 30 s 降到 10 s，影響這個 describe 裡所有 CLI 案例，不只 FIFO 案例。負載高時，正常的執行也會因 status null 而失敗。
- 其他靠時間的斷言：`challenge-utils.test.ts:198-199`（`< 10_000` ms）、`ask-git.test.ts:425`（`< 5_000`）、`:460`（`timeLimit: 2_000`，但第一個呼叫是真的 git）、`create-translation-run` 的 N2（10 s）。

**D5. 測試依賴機器的 git 設定（低，信心中）**
- `tests/unit/site/redirects-generated.test.ts:761`：`execFileSync('git', ['init','-q'], { cwd: root })` 用的是 `process.env` 和全域設定。有 `GIT_DIR` 時，會改到外層的 repository。
- `tests/challenge-lint-staged.test.ts:17-27` 的 `git()` 保留了 HOME，全域設定（例如 `core.autocrlf`）會影響 fixture。

**D6. 測試依賴 git 版本（低，信心中）**
- `ask-git.ts:14` 自己寫「as git 2.54 words them」，但 `ask-git.test.ts` 的 row b、row f、N43 都依賴特定 git 版本的訊息和探索行為，沒有版本 guard。

**D7. 缺 skip 或防護（低）**
- `ask-git.test.ts:17`、`ask-git-commands.test.ts:33`：`findGit(...)!` 在機器上沒有 git 時不會 skip，而是在意外的地方崩潰。（信心高）
- `rangeGit.ts:91` 寫死 `#!/bin/bash`，`ask-git.test.ts` 的 PATH 寫死 `/usr/bin:/bin`，NixOS 這類系統上會失敗。（信心中）
- `create-translation-run` 的 N2 FIFO 案例（約 :1500）用 `NO_LINKS || process.platform === 'win32'`，後半是多餘的條件。
- `NO_MODES`／`NO_LINKS` 在 `rangeGit.ts:13`、`create-translation-run.test.ts:46-47`、`fork-init.test.ts:5036-5038` 重複定義。

**D8. 測試綁死上游的內容（低，信心高）**
- `tests/challenge-validate.test.ts:1032`：N35 寫死 `toHaveLength(4)`，加一道示範題就會失敗；而且它 clone 的是 HEAD 而不是 working tree，有未 commit 的變更時測的是舊內容。
- `tests/unit/scripts/upstream-ignored-names.test.ts:46-49`：寫死 `.gitignore:26`，`.gitignore` 第 26 行以前有任何增刪就會失敗。
- 建議：改成比對 `\d+`，或在執行時讀出實際行號。

**D9. 測試巧合地依賴路徑關係（低，信心低）**
- validate CLI 那組測試的「no repository」結果，靠的是 copy 和 lab.base 剛好是同一個 tmpdir 的子資料夾，`GIT_CEILING_DIRECTORIES` 才擋得住。而 copy 用 `realpathSync`、lab 用 `realpathSync.native`，兩者大小寫可能不同（Windows）。

**D10. 測試裡的命名遮蔽（低，信心高）**
- `tests/challenge-validate.test.ts` 和 `tests/challenge-lint-staged.test.ts:30` 定義了與 production 同名的 `validateChallenge`、`runLintStaged`，但預設的 git 不同，讀測試時容易誤會。

---

## E. 沒有看的部分
- commit 本文：只看了主旨，主旨都是台灣繁中，沒有發現大陸用語。也沒有辦法確認每個 commit 都經過 `/tw-emoji-commit`、分支名稱是否符合 hard rule 1。
- spec 的 traceability 逐列對照、委員會決議檔、ticket 本文和 test plan 表。
- create-wxl 的測試，除了上面提到的兩處以外沒有細看。
- `.vitepress/pageList.ts`、`source-layout.ts` 的完整上下文；skill 檔。
- 沒有實際執行測試，也沒有在 Windows 或 macOS 上驗證。
- 安全性面向不在 Standards 軸，沒有評估。

## 相關檔案（絕對路徑）
- <ROOT>/scripts/ask-git.ts
- <ROOT>/scripts/challenge-validate.ts
- <ROOT>/scripts/challenge-lint-staged.ts
- <ROOT>/scripts/challenge-numbers.ts
- <ROOT>/scripts/challenge-utils.ts
- <ROOT>/scripts/generate-redirects.ts
- <ROOT>/scripts/pre-commit.sh
- <ROOT>/scripts/create-challenge.ts
- <ROOT>/scripts/create-translation.ts
- <ROOT>/scripts/challenge-verify.ts
- <ROOT>/.vitepress/challenge/challengeName.ts
- <ROOT>/.vitepress/layout-error.ts
- <ROOT>/create-wxl/src/git-runner.mjs
- <ROOT>/create-wxl/src/layout-move.mjs
- <ROOT>/tests/__helpers__/rangeGit.ts
- <ROOT>/tests/__helpers__/preCommitRepo.ts
- <ROOT>/README.md
- <ROOT>/README.en.md
- <ROOT>/CONTRIBUTE.md
