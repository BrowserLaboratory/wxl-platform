# T-0094 第 6 階段第二輪：審查原文

2026-12-29，`harness-reviewer`，唯讀，範圍 `306e3c1..c3fd447`。內容沒有改動，只把本機路徑換成 `<ROOT>`。處置在 [`disposition-T-0094.md`](disposition-T-0094.md) 最後一節。

---

# 規格軸與標準軸

T-0094 後續修正（306e3c1..c3fd447）code review：規格軸與標準軸分開審

## 先說明範圍與限制
- 我讀了 packet `.proj.handoffs/T-0094-review/round2.diff`，也讀了 HEAD 上的周邊檔案：`challenge-lint-staged.ts`、`challenge-validate.ts`、`ask-git.ts`、`challenge-numbers.ts`、`generate-redirects.ts`、`pre-commit.sh`、`git-runner.mjs`、`layout-move.mjs`、`create-challenge.ts`，以及相關測試與 helper。規格方面讀了 decision-12、traceability 第 8 版（D4、D7、Asking git、GI4、N33、N38、N41、N47、TB1、TB5、Overridden contracts、YAML calls）、disposition-T-0094、disposition-revision-8、第一輪審查原文。
- 我手上沒有 shell，所以沒有跑任何測試，也沒有跑 git。packet 是不是等於整個 range、有沒有 pending 的變更，都以 parent 的陳述為準。`spec.zh-TW.md` 的 `synced_from_sha` 我也沒辦法重新算。
- 結論：沒有 high；有 3 項 medium，其餘都是 low。decision 12 的七個條件在程式裡都做到了，每個條件也都有對應的測試。

---

# 規格軸

**S1｜medium｜信心：中**
- 違反：decision-12 條件 3「連結的預檢要排在『找不到 challenge.yaml』之前」。
- 位置：`scripts/challenge-lint-staged.ts:127-133`；對應測試 `tests/challenge-lint-staged.test.ts` 約 :289-290。
- 證據：在 `core.symlinks=false` 下，宣告資料夾 `platform/challenge/t` 在磁碟上是一般檔案。這時 `isDeclarationLinked` 的結果是 false：資料夾本身判為 there，`t/challenge.yaml` 因 ENOTDIR 判為 absent。程式於是先走 LS1，然後 `continue`，第 138-144 行把 index 判出的連結補進訊息的那一段就到不了。
- 輸入與錯誤結果：Windows 上 index 的 `platform/challenge/t` 是 120000，只 stage 了它。hook 印 `incomplete challenge (missing challenge.yaml)`，沒有說它是連結。commit 有擋下，條件 7「至少要拒絕」也成立，但 `linkFolders` 早就知道它是連結，LS1 卻排在前面。測試只斷言 `hasErrors`。
- 建議：在 LS1 之前先看 `linkFolders` 有沒有 `platform/challenge/<slug>`；有的話就跳過 LS1，交給後面的補訊息。或者在 N33 寫明這種情況訊息可以是 LS1。

**S2｜medium｜信心：中**
- 違反：D7「As today, nothing but `name` and `declaration` runs when the declaration cannot be used」；N33「the check `git` passes or fails as in `challenge:validate`」。
- 位置：`scripts/challenge-lint-staged.ts:138-144`。
- 證據：hook 不管驗證停在哪一步，都會把 `linkFolders` 裡還沒出現在訊息裡的連結補成一行 `git: …`。
- 輸入：`platform/en/challenge/x` 是 index 與磁碟上都是連結的說明頁資料夾，宣告內容是 `x: [`。
- 錯誤結果：validate 只印 `name` 與 `declaration`；hook 多印一行 `git: platform/en/challenge/x is a symbolic link…`，兩邊說法不一致。另一種情況：`core.symlinks=false`，同一題又有被忽略的檔案。這時會印兩行 `git:`，連結那一行排在後面。GI4 的規定是同一項檢查、連結在前。
- 建議：只在磁碟上看不出是連結時才補（`lstat` 不是 link）。或者在 D7、N33 寫明 hook 在這兩種情況會多說一句，並規定順序。

**S3｜medium｜信心：中**
- 違反：disposition-T-0094 名稱軸第 1 項說「以 submodule（gitlink）放進去的 `dist` 仍不認得，列為已知限制」。
- 位置：`.proj.specs/0012-links-names-and-consent/traceability.md`、`spec.en.md`、`T-0094-names-a-challenge-cannot-have.md`。
- 證據：在三個檔案裡 grep `gitlink`、`submodule`，只找到 traceability.md:181 的「repository inside `src/` … only a gitlink would be committed」，以及 N16 的 nested submodules。沒有任何一處說 `dist` 是 gitlink 時 hook 會放行。
- 影響：處置表寫「已列」，規格裡卻沒有；之後沒有人會知道這個缺口。
- 建議：在 D4 或 N33 補一句已知限制：一層深、模式 160000 的 `dist` 不經過 hook 驗證，由 `pnpm build` 的 NM5 擋下。如果它其實寫在 PR 描述裡，就把出處寫進處置表。

**S4｜low｜信心：中**
- 違反：第 8 版自己的兩段文字互相矛盾。
- 位置：`traceability.md:395`（TB1）、`:399`（TB5）；`scripts/challenge-numbers.ts:61, :70`。
- 證據：TB1 說用裸名啟動的程式只有「`pnpm`, and git in the calls older than this epic」。可是這個 epic 在 hook 裡新增了兩個用裸名 `execFileSync('git', …)`、cwd 在靶場根目錄的呼叫：TQ9 的 `indexPaths` 與 TQ11 的 `indexLinks`。TB5 也承認它們「have neither protection」。
- 影響：在 Windows 上，靶場根目錄裡的 `git.exe` 可能先被找到。這是我從 libuv 的搜尋順序推論的，沒有實測。TB1 的寫法讓人以為新的呼叫都有保護。
- 建議：TB1 改成「git in every call but `check-ignore` and `rev-parse`（the older ones, and the hook's reads of the index, TQ9 and TQ11）」。

**S5｜low｜信心：中**
- 違反：decision-12 條件 4 與 D7「A brief's `index.md` that is itself a link … (0007 H24; the layout check stops it)」。
- 位置：`scripts/challenge-validate.ts:8-9`（檔頭）、`:515-517`；`traceability.md:54`。
- 證據：檔頭寫「No check reads through a symbolic link」。可是 `index.md` 本身是連結時，`existsSync` 與 `checkBrief` 都會穿過它去讀。hook 與 L1 都沒有版面檢查，所以「the layout check stops it」只對 `challenge:validate` 指令與 build 成立。
- 輸入與錯誤結果：stage 一個連結 `platform/en/challenge/x/index.md`，指向靶場外的 FIFO，hook 會停住等它。這屬於條件 4 接受的已知限制，但規格與檔頭都把範圍說大了。
- 建議：檔頭改成「except a brief's `index.md`（H24）」；D7 寫明 hook 與 L1 會讀它，由 build 的版面檢查擋下。

**S6｜low｜信心：低中**
- 違反：GI4「links first, sorted」。
- 位置：`scripts/challenge-validate.ts:236-241, :324, :509`。
- 證據：`linkedFolders` 照 `LOCALES` 的順序排列，沒有排序。今天 `LOCALES = ['en','zh-TW']`，碰巧就是排序後的順序。
- 輸入與錯誤結果：fork 的語系清單不是照字母排的（例如 `['zh-TW','en']`，或在後面加上 `ja`），而兩個語系的資料夾都是連結，GI4 的順序就不是排序後的。
- 建議：對 `folderLinks` 用 `byCodeUnit` 排序。

**S7｜low｜信心：高**
- 位置：`traceability.md:455`（N33）。
- 證據：「…whatever is missing on disk L1's reason stays the names of the failed checks…」少了句號，兩句黏在一起。
- 建議：在 `disk` 後面補「. 」。

**S8｜low｜信心：中**
- 違反：N47「the same two commands」對四種狀態（link、在連結的資料夾裡、讀不到、不是 YAML）。disposition 名稱軸第 6 項寫「已補」。
- 位置：`tests/unit/scripts/create-challenge-run.test.ts` 約 :884（只測連到檔案的連結）；`tests/challenge-validate.test.ts` 約 :1381-1394（只測連到 FIFO 的連結）。
- 證據：在指令層級，兩個指令各只測一種狀態。其餘狀態只有 `challenge-numbers` 的單元測試。
- 建議：用 `it.each` 把四種狀態各跑一次兩個指令，或在處置表寫「部分」。

**S9｜low｜信心：中**
- 違反：第一輪 F17「各拿掉一道保護作對照」。
- 位置：`tests/unit/scripts/ask-git.test.ts` 約 :378-391。
- 證據：新增的對照只證明了兩件事：家目錄的位置會讓規則生效；拿掉 `core.excludesFile` 之後，只靠 `isolatedEnv` 的 HOME 與 XDG 也夠。反過來的情況沒有案例：HOME 與 XDG 仍指向 `mine`，只靠空的 excludesFile。
- 建議：補這一個對照，或在處置表寫「只補了一半」。

**S10｜low｜信心：中**
- 違反：disposition 的 B10、B5「已改註解」，實際上只改了一部分。
- 位置：
  - `create-wxl/src/git-runner.mjs:9-13`：仍沒有寫 git-runner 回傳的是 realpath 後的資料夾加檔名，也沒有寫它在 Windows 也做 X_OK 檢查。另外，「stricter in three points」底下的第三點「takes it on every system」其實是比較寬的一邊，用詞矛盾。
  - `scripts/create-challenge.ts:4-8`：檔頭的描述仍沒有提到 git 檢查。
  - 第 16-17 行把 GI3 只寫在結束碼 0 底下。GI3 的規定是「the exit status is what it would be without it」，結束碼 2 和 3 也可能帶著它。
- 建議：補齊這幾句。

**S11｜low｜信心：中**
- 位置：`scripts/pre-commit.sh:29-32`（檔頭第 2 點）。
- 證據：檔頭沒有說：題目本身的資料夾或說明頁資料夾，只要在 index 裡是連結，現在也會讓那一題被驗證。`challenge-lint-staged.ts` 的檔頭已經改了。
- 建議：補一句。

**S12｜low｜信心：低**
- 違反：X8（hook 印 slug 要用 plain form）。
- 位置：`scripts/challenge-lint-staged.ts:123, :192, :202`。
- 證據：`[pre-commit] ✗ ${slug}`、`✓`、`⊘ … (removed)` 都直接印原字串。TQ11 讓 slug 多了一個來源：連結資料夾的名稱，例如含 ESC 的名稱。
- 說明：這是既有的行為，可能屬於 escaping 那張票，請 parent 確認。

**S13｜low｜信心：低**
- 位置：`.github/workflows/quality-gates.yml:355-356`（windows-latest 也會跑），以及 `tests/unit/scripts/ask-git.test.ts` 的「row c: .git a dangling link」、「row f」。
- 證據：這兩個案例原本是 `skipIf(WINDOWS)` 或者是新加的，現在只用 `NO_LINKS` 判斷，所以在 Windows runner 上會真的跑。Git for Windows 對懸空的 `.git` 連結會給什麼答案，沒有人量過。
- 建議：確認 windows-latest 那一次的執行是綠的；沒有的話就加上探測，不符時略過。

**S14｜low｜信心：中**
- 位置：兩份 README 的 :85 與 :86。
- 證據：
  - `create:translation` 列只寫「會被 git 忽略時也會拒絕」，沒有寫 git 失敗（GI2）時也會拒絕。檔頭已經寫了。
  - `challenge:validate` 列的「題目裡的符號連結」說得太滿：排除規則留下的連結（`venv`）不會被指名，說明頁 `index.md` 本身是連結也不會。
- 說明：兩份 README 在這兩點的說法一致，都一樣不完整。

---

# 標準軸

**T1｜low｜信心：中**：N41、N47 的 CLI 案例放錯了 describe。它放在 `describe.skipIf(WINDOWS)('N38: a FIFO behind a link is not opened')` 底下（`tests/challenge-validate.test.ts` 約 :1381），跟著 10 秒的時限，N41 前半在 Windows 上也被略過了。這和 D2 是同一類問題。建議移到自己的 describe，只有 FIFO 那一半才略過。

**T2｜low｜信心：中**：略過的條件不一致，A1 只修了一部分。
- `create-challenge-run.test.ts` 約 :884 的 N47 用的是 `skipIf(process.platform === 'win32')`，不是 `NO_LINKS`。
- `tests/challenge-utils.test.ts` 約 :145 把整個 `scanSourceFiles` describe 套上 `skipIf(NO_LINKS)`，連不需要連結的案例也一起略過了，包括「without a link…」與反斜線那一例。

**T3｜low｜信心：中**：測試裡有重複的定義。
- `LINK`／`LINKED` 這句固定文字，在 `challenge-lint-staged.test.ts`、`challenge-validate.test.ts`、`pre-commit-sh.test.ts` 各寫了一份；`linkAway` 也寫了兩份。
- `pre-commit-sh.test.ts` 的 `const LINKS = !NO_LINKS` 接著又寫 `skipIf(!LINKS)`，是多餘的雙重否定，而且和同一個檔案裡的 `skipIf(NO_LINKS)` 寫法不一致。

**T4｜low｜信心：低**：兩個測試檔在模組載入時就直接刪掉 `process.env` 的 `GIT_*`（`tests/challenge-lint-staged.test.ts:30`、`tests/unit/scripts/name-rule-entries.test.ts`），整個檔案都會受影響。在預設每個檔案隔離執行的設定下沒有實害。改成 `beforeAll`／`afterAll`、或把 env 傳給 `indexPaths`，會比較清楚。

**T5｜low｜信心：中**：`tests/challenge-validate.test.ts` 的「a rev-parse that failed」案例，注入的是一個普通的 `failed`（`git ended with exit status 1`），和「nothing said」是同一種形狀，GI4 這一層沒有因此多測到什麼。真正測到 rev-parse 的是 `ask-git.test.ts:473-484`。建議改名，或刪掉。

**T6｜low｜信心：中**：`scripts/challenge-numbers.ts` 的檔頭只提到 `indexPaths`，沒有提到同一個模組新增的 `indexLinks`。

**語言**：兩份 README 的中文都是台灣用語（「符號連結」「版控」「資料夾」），沒有看到大陸用語。中英兩份 README 改動的三列逐句對照，意思相同。

---

# 已檢查、確認正確的部分

- **decision-12 的條件**
  - 1：宣告資料夾或 `challenge.yaml` 是連結時，只跑 `name`、`git`，不問 git，宣告與說明頁資料夾的連結一次指名。說明頁資料夾是連結時，不讀那份說明頁、不交給 git、也沒有它自己的檢查，其他檢查照跑。保留名稱只印 NM4。L1 也由 `isDeclarationLinked` 涵蓋。
  - 2：`deriveSlugs` 沒有改動；只看恰好一層、而且在 index 裡模式是 `120000` 的路徑；只有出現候選路徑時才多呼叫一次 `ls-files -s`；被刪除的連結不算。
  - 3：hook 與 L1 都改成先用 `lstat` 判斷（S1 例外）。
  - 4：`index.md` 本身是連結不在範圍內。
  - 5：TQ9 的案例已補上結束碼與指名連結。
  - 6：D7、GI4、N33、TB5、Y88 覆寫列都改了。
  - 7：每個案例都有測試：兩個資料夾都是連結（一般名稱與 `dist`）、只有宣告資料夾、既有題目新增一個翻譯連結（A）、目標改變（M）、刪除後結束碼 0、`s.md` 與 `.gitkeep`、FIFO 十秒、`core.symlinks=false`。
- **新增錯誤的排查**
  - 正常題目、刪除、不涉及題目的 commit、題目內較深的路徑都不會多呼叫 git。
  - 沒有 HEAD 的第一個 commit：新程式只讀 index。
  - 同一個 slug 從兩個來源進來：用 Set 去重，✓ 只印一次。
  - 包含檢查用的是整句連結文字，避免重複指名；資料夾連結排在最前面，不會被十個名額截掉。
  - 被刪的連結、改名後的連結（R）、連結換回真的資料夾，都正確。
- **Asking git**：七個步驟的順序；b、c 兩列都要求結束碼 128；結束碼 1 直接判 `clear`；結束碼 0 時沒有紀錄或紀錄不完整，判 UNREADABLE；`!` 紀錄過濾之後才判斷是不是 `clear`；rev-parse 只在 0 時算成功；e 與 f 列；row f 根目錄壞掉的 `.git` 檔案判 DM。
- **固定字串逐字比對**：`git's answer could not be read`、連結那一句（`linkText`，與 GI4 完全相同，各測試檔裡的常數也相同）、`git: ` 的前綴、LS1、NM4 的組法。
- **處置表的「已修」**：名稱軸 2、4（`070` 的那一行確實由 `slugFaults` 和 NM5 一起印出）、5、6（部分，見 S8）、7、8、9、10、11、12、14；git 軸 F1、F3、F4、F5、F7、F8、F12、F13、F15、F16、F18（DM、逾時、十個名額的邊界、懸空的 app 與 flag、根目錄的 `.git` 檔案、只有上層規則、靶場自己的規則）；標準軸 A1（部分）、A2、A3、A4、A5、A6、A8、B1、B2、B3、B4、B7、B12、C10、D1、D2、D5、D6。在 HEAD 上都確認過，其中幾項只做了一部分（見 S8–S10、T2）。
- **第 8 版和程式、舊契約**：D4 與 `lentNumber` 一致；YAML calls 列一致；Y88、Y89、H24、S40/H20 的覆寫列與程式一致。不一致的只有 TB1 對 TB5（S4）、D7 對 hook 多說的那一句（S2）、gitlink 的已知限制沒有寫進去（S3）。

相關檔案：
- <ROOT>/scripts/challenge-lint-staged.ts
- <ROOT>/scripts/challenge-validate.ts
- <ROOT>/scripts/challenge-numbers.ts
- <ROOT>/scripts/ask-git.ts
- <ROOT>/scripts/pre-commit.sh
- <ROOT>/scripts/create-challenge.ts
- <ROOT>/create-wxl/src/git-runner.mjs
- <ROOT>/.proj.specs/0012-links-names-and-consent/traceability.md
- <ROOT>/.proj.specs/0012-links-names-and-consent/review/disposition-T-0094.md
- <ROOT>/tests/challenge-lint-staged.test.ts
- <ROOT>/tests/challenge-validate.test.ts
- <ROOT>/tests/unit/scripts/ask-git.test.ts
- <ROOT>/tests/unit/scripts/create-challenge-run.test.ts
- <ROOT>/tests/challenge-utils.test.ts
- <ROOT>/README.md
- <ROOT>/README.en.md
