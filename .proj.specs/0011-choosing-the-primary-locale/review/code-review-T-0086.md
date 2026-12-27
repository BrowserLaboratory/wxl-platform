# T-0086 第 6 階段 code review

2026-12-27，兩個獨立的 `harness-reviewer` 各審一軸，範圍 `1d873d8..021b6a3`。以下是原文，只把本機 worktree 的絕對路徑改成相對路徑；行號都指 `021b6a3`。處置在 `code-review-T-0086-disposition.md`。

---

# Standards 軸

T-0086 第 6 階段 code review，只審 Standards 這一軸。範圍：base `1d873d8`..HEAD `021b6a3`（branch `tickets/T-0086/create-translation-command`，checkout 乾淨）。讀過的有：packet 的 `code.diff` 與 `records.diff`、`review/` 底下三個新檔，以及你列的全部規範與 smell baseline。

結論：記錄面有兩項 medium（S-1、S-2），其餘都是 low 或 low-medium；判斷性的 smell 另列 J-1～J-9。我沒有 shell，下面的發現都是讀程式碼與文件得來，沒有實跑任何指令。

## Standards：違反文件化規範的發現

**S-1｜medium｜信心高｜票卡記錄少了第 29～32 列的實際結果**
- 位置：`.proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md:35`、`:37`、`:225`；計畫列在 `:92–95`。
- 規則：`docs/agents/workflow.md` 的「Ticket records」要求每一項「已驗證」的主張都附可重現的指令或結果；第 5 階段的 coverage report 要寫實際數字。
- 證據：
  - `[x] AC-16: C8`、`[x] No page under platform/ is edited (D23)` 都已勾選。
  - coverage report 那一列只寫「existing tests, unedited; five commands」。
  - 下列結果在票卡和 `review/tdd-T-0086.md` 裡都找不到：第 29、30 列的五個 `git grep`／`awk` 指令、第 31 列的 `prose-audit/run.py`、第 32 列的全套既有測試、`pnpm --dir create-wxl test`、`git diff --name-only 1d873d8 -- platform scripts/create-challenge.ts`。
  - tdd log 只記到「Whole file afterwards」，也就是單一檔案的計數。
  - 另外，AC-16 那一行寫「closed by T-0088」卻打勾，讀起來容易誤會（challenger F1 處理過這點，但沒改）。
- 影響：使用者無法從記錄確認 C8、C10、D23 與既有測試在 HEAD 上是綠的。
- 修法：在票卡補上每個指令在 HEAD 的結束碼與輸出摘要。

**S-2｜medium｜信心高｜多處「實測」沒有可重現的指令**
- 位置：票卡 `:191`（大小寫的 Limits）、`:295–300`（階段 1 的其他量測）、`:334`（D16 的代價「prose audit 會變紅（實測）」）、`:341`（`dist`）、`:349–364`（M-1、M-2、M-3、M-8、M-9、M-16）。
- 規則：同 S-1，「Ticket records」。
- 證據：第一張量測表（`:244–252`）有指令；但這些條目只寫「實測」或「macOS」，沒有指令、輸入，也沒有釘在某個 commit 的 `path:line`。
- 影響：之後的 session 無法重現。像 D16 的代價「PR 會變紅」，會被當成已證實的事實沿用。
- 修法：每項補上指令與輸出，或改寫成「推論」。

**S-3｜low-medium｜信心高｜註解宣稱有一道沒有人執行的型別檢查**
- 位置：`scripts/create-translation.ts:33–36`（第 35 行）。
- 規則：註解不得與事實不符。spec 審查 V-9（`review/round-1-V.md:105–109`）已經認定這種說法不成立。
- 證據：註解原文是 "`Record<Locale, …>` makes a locale added to the list without a text here fail type-check."
  - `package.json` 沒有 typecheck script，`.github/workflows/` 也沒有 `tsc`／`vue-tsc`。
  - `node --experimental-strip-types` 只剝型別、不檢查。
  - 真正擋住這件事的是 T10 測試。`create-challenge.ts:82` 也有同樣的舊說法，但那是既有程式碼。
- 修法：改寫成「T10（`create-translation-run.test.ts` 的 `T10 (5)`）把這件事釘住；`tsc` 也會擋，但目前沒有任何 gate 會跑 `tsc`」。

**S-4｜low｜信心中｜兩句全稱的說法在競態下不成立**
- 位置：`scripts/create-translation.ts:16`（`1  refused; nothing was written`）、`:117`（"all before the first write"）。
- 規則：註解須為真。
- 證據：`writeFile(..., { flag: 'wx' })` 拿到 EEXIST 時，程式以 reason 8、狀態 1 結束，但這次執行已經 `mkdir` 出目標資料夾（票卡 Limits 18 (b) 自己也承認）。reason 8 的後半段也是在第一次寫入之後才判斷。
- 修法：註解改成「除了 D17 接受的競態以外」。

**S-5｜low｜信心中｜`isMissing` 的說明對宣告檔不成立**
- 位置：`scripts/create-translation.ts:83–86`，使用處在 `:150`。
- 規則：註解須為真。
- 證據：說明寫 "whoever reads the file meets it and says so"，但這道指令從不讀 `challenge.yaml`。
  - 我推得的情境：`platform/challenge/<slug>/` 權限是 0444 時，版面檢查讀得到目錄清單，而且 `src/` 被排除。
  - 接著 `lstat` 拿到 EACCES，`isMissing` 回 false。
  - 結果是骨架照樣寫出，等產生器讀宣告失敗時才以狀態 2 結束，不是狀態 1。
  - 票卡 Limits 寫了 "The declaration is only looked for, not read"，但註解沒有。
- 修法：註解寫明宣告檔要到產生器（狀態 2）才會被讀。

**S-6｜low｜信心高｜檔頭的用法把語系寫死**
- 位置：`scripts/create-translation.ts:12`（`--locale en|zh-TW`）；對照 `:42` 的 `USAGE`，它由 `LOCALES` 產生。
- 規則：D15 要求清單來自語系清單（第 33 列、MT39 的用意）。
- 影響：新增語系時，檔頭會默默過期。
- 修法：改成 `--locale <code>`，並註明清單來自 `LOCALES`。

**S-7｜low-medium｜信心中｜測試結果依賴 umask**
- 位置：`tests/unit/scripts/create-translation-run.test.ts:1203`，斷言在 `:1215`。
- 規則：你要求檢查「測試不得依賴平台／環境」。
- 證據：
  - `leavesRedirects` 在 `finally` 裡用常數 `chmodSync(..., 0o644)` 還原權限，之後的快照比對包含 mode。
  - `_redirects` 是 `writeFileSync` 依 umask 建的；umask 為 002 時是 0664，還原成 0644 後 mode 不同，`T8 (25): _redirects cannot be opened for writing` 會紅。
  - 同一個檔裡的 `refuses`（`:389`）是先量出原本的 mode 再還原，做法正確。
- 修法：照 `refuses` 的寫法，先量 `normal` 再還原。

**S-8｜low｜信心低｜可能因 mtime 粒度而偶發失敗**
- 位置：測試 `:1215`。
- 證據：斷言 `platform/<L>/challenge` 是唯一 mtime 改變的路徑。如果檔案系統或 kernel 的時間戳粒度比較粗（Linux 用 coarse clock），而 `makeRoot` 最後一次改動該資料夾和本次 `mkdir` 落在同一個 tick，mtime 會相同，結果變成 `[]` 而失敗。
- 修法：改成比對「新路徑」再加上「其他路徑都沒變」，不靠父資料夾的 mtime。

**S-9｜low-medium｜信心中｜mock 了專案自己的模組**
- 位置：測試 `:516–536`（`vi.doMock('../../../.vitepress/locales', …)`）。
- 規則：`.claude/skills/tdd/mocking.md` 寫明 "Don't mock: Your own classes/modules"。
- 證據：第 33 列的計畫已核准這個做法，所以這是「已核准的偏離」，列出來讓使用者知道它與 skill 規則相衝。
- 影響：測試綁定 import 路徑與模組形狀；改由別處取得 `LOCALES` 時，行為不變測試也會紅。

**S-10｜low｜信心中｜部分預期值用與程式相同的方式算出，檔頭說法不完全成立**
- 規則：`.claude/skills/tdd/SKILL.md` 的 Tautological 一節。
- 證據：
  - `parseMessage`（`:408–409`）用與腳本相同的 `parseArgs` 選項重算 reason 1 的訊息。
  - T8／D16 的 `message: (root) => messageOf(() => generateRedirects(root))`（`:1222`、`:1228`、`:1243`）用程式呼叫的同一個產生器算訊息。
  - T6 的 `expect(written).toBe(generateRedirects(root))`（`:255`、`:264`）也一樣。
  - 檔頭 `:6–7` 說只有「屬於 Node 或檔案系統」的文字才量測，但產生器的訊息兩者都不是。
- 影響：產生器訊息變錯時，這幾例照樣綠。T6 另有獨立的字面規則比對，所以 T6 影響小。
- 修法：產生器訊息改用字面值（tdd log 記著 `Cannot generate _redirects: the challenge tree is inconsistent.`），或更正檔頭說法。

**S-11｜low｜信心中｜測試綁定實作細節**
- 規則：`.claude/skills/tdd/tests.md` 把「Asserting on call counts」與「Test breaks when refactoring without behavior change」列為紅旗。
- 證據：
  - `T3 (18a)` 的 `expect(writeFile).not.toHaveBeenCalled()`（`:819`）斷言呼叫次數。challenger 指出這是讓 MT21 能翻紅的關鍵，屬於權衡。
  - `T9 (23): the folder above it cannot be made`（`:1088–1099`）依賴程式對父資料夾路徑單獨呼叫一次 `mkdir`。
- 修法：至少在測試裡註明為什麼必須這樣寫。

**S-12｜low｜信心高｜斷言藏在 helper 裡**
- 位置：測試 `:1314–1315`。
- 證據：`command()` 內含 `expect(existsSync(join(copy, briefOf('en')))).toBe(true)`。在狀態 1 的案例裡，那份說明頁是 fixture 自己放的（`'mine\n'`），這個斷言對該案例沒有意義，也讓失敗時看不出是哪一層錯。

**S-13｜low｜信心中｜GLOSSARY 的 `_Avoid_`（裸用「骨架」）內容不完整，也沒有註明出處**
- 位置：`GLOSSARY.md:432`。
- 規則：`GLOSSARY.md:12–13` 規定競爭寫法要「註明它現在出現在哪」。
- 證據：
  - 條目寫骨架是「題目宣告、應用程式與主語系說明頁」，但 `create:challenge` 也會產生 `src/flag.txt`（`CONTRIBUTE.md:150`）。
  - 沒有指出這種用法現在出現在 `README.md:84`（「依參數建立新題目的骨架」）。

**S-14｜low｜信心中｜GLOSSARY 的定義與自己的 `_Avoid_` 有張力**
- 位置：`GLOSSARY.md:431` 對照 `:433`。
- 證據：
  - 定義說「翻好內容、刪掉提示段落之後，它就是那個語系的說明頁」，暗示在那之前還不是。
  - 第二條 `_Avoid_` 卻說它一放進語系資料夾就是學習者會開到的頁面；T7 也以 `brief (en)` 驗證它。
- 修法：改成「它一放進去就是那個語系的說明頁，只是內容仍是主語系的原文與提示段落」。

**S-15｜low｜信心低｜英文那一側也撞名，但沒有記錄**
- 證據：`CONTRIBUTE.md:149` 用 "backend app skeleton" 指 `create:challenge` 的產物。GLOSSARY 只處理中文「骨架」的撞名；它自己承認英文那一側沒有人檢查（`GLOSSARY.md:60`）。

**S-16｜low｜信心中｜CONTRIBUTE 新段落的英文文字**
- 位置：`CONTRIBUTE.md:163`、`:169`。
- 證據：
  - "a challenge that exists" 不自然，建議改 "an existing challenge"。
  - "the other locale's folder" 假設只有兩個語系，和 D15「第三個語系不改變什麼」及 `README.en.md:85` 的 "another locale" 不一致。
  - 沒有提到狀態 2 時要執行 `pnpm redirects:generate`。
  - 沒有提到還留著 TODO 段落的骨架開 PR 時，prose audit 會擋下（票卡 `:334` 記的代價；CONTRIBUTE 自己的 `:79` 也說 placeholder 會 block）。

**S-17｜low｜信心中｜繁中文字品質**
- `spec.zh-TW.md:8`：狀態句一路用逗號串接（「…第 4.3 版在 L7 多加一種情況，第 4.4 版只更正那份檔案的文字…，沒有改變規則，第 4.5 版記錄…」），而且「那份檔案」指涉不清。建議分句，並直接寫出 `traceability.md`。
- `spec.zh-TW.md:129`：「平面頁面」是新造的說法，不在 GLOSSARY 裡。
- `review/test-plan-T-0086-challenge.md:3` 起：用「家長」指派出它的 session，這不是台灣慣用的說法，建議改成「上層 session」或「主 session」。
- 我用 grep 掃過新增的繁中文字，沒有找到中國大陸用語。

**S-18｜low-medium｜信心中低｜第 4.4 版自稱「只改文字、不改規則」，但新增了規範表面**
- 位置：`spec.en.md:6–7`、`traceability.md:18–20`。對照 C12（`traceability.md:523`）新增 "a sentence about one command gives the reason for that command alone"，以及 U7（`:475`）新增 M11、P-3、P-5 三種輸入。
- 規則：`docs/agents/review.md` 要求新增規範表面的修訂先自我檢查；你的全域守則 2、5 也要求這樣做。
- 影響：新的驗收要求被標成勘誤，可能逃過自我檢查。這也可能只算澄清，請使用者裁決。

**S-19｜low-medium｜信心中｜範圍外的發現只記在票卡留言**
- 位置：票卡 `:341`（slug `dist` 的題目沒有頁面）。
- 規則：workflow 的「Deferred decisions」要求延後處理的事項要記成 open question 或 pending ticket，並寫明理由、證據與何時重新檢視；學習者或老師看得到的問題，延後前要先在實際執行它的表面重現一次。
- 證據：`.proj.specs/OPEN-QUESTIONS.md` 沒有這一項；票卡自己寫「推論…沒有建置驗證。本票不修」。

**S-20｜low｜信心低｜核准流程的記錄沒有收尾**
- 位置：票卡 `:401`、`:47`。
- 證據：T14 的字串提案寫著「依常設授權核准，要列給使用者看」，但之後沒有任何記錄顯示已列給使用者看；`:47` 也寫明使用者沒有逐列看過 test plan。
- 依你記憶裡的常設授權，這可能已足夠，請你判斷。

**S-21｜low｜信心高｜coverage report 的小問題**
- 位置：票卡 `:220` 與 `:224`、`:227`。
- 證據：
  - MT4 同時出現在 `:220`（MT1–MT14 的範圍內）與 `:224`。
  - `:227` 寫「The cases of a cycle were drafted together beforehand」，這接近 tdd SKILL 所說的 horizontal slicing 反模式。不過每個案例是單獨加入、單獨跑的，屬於判斷題。

**S-22｜low｜信心高｜mutation 腳本的限制**
- `mutations-T-0086.py:150–155` 直接改寫真實的 `scripts/create-translation.ts`，靠 `finally` 還原；SIGKILL 會讓改過的檔留在原地。docstring 有提醒，屬於可接受的風險。
- `:136` 要求全部測試都 passed，所以以 root 執行時，被 skip 的案例會讓斷言失敗，腳本無法使用。

## 判斷性的 smell（依 smell baseline）

- **J-1 Duplicated Code**
  - 結尾 fence 的判定有兩份實作：`challenge-validate.ts:59` 的 regex，與 `create-translation.ts:68` 的 `source.indexOf('\n---', 4) + 1`。
  - 兩者一致只靠「reason 9 先檢查」的順序。如果 `parseMd` 日後改變（例如接受 CRLF）而 `indexOf` 回 -1，`fence` 會是 0，開頭的 fence 會被當成結尾，提示段落會被插進前置資料裡：輸出錯的檔，而不是拒絕。
  - 建議由 `challenge-validate` 匯出 fence 的位置，或在 -1 時明確拒絕。
- **J-2 Duplicated Code**
  - `readArgs`（`create-translation.ts:47–58`）、主語系加版面檢查的 try/catch（`:134–142`）、CLI 進入點的判斷（`:207–211`）都和 `create-challenge.ts:115–125`、`:346–358`、`:470–475` 重複。
  - "Invalid --name" 在兩道指令裡格式不同：`create-challenge` 用普通引號，這裡用 `JSON.stringify`。
  - 測試的 `parseMessage` 也複製了一份同樣的選項。
- **J-3 Duplicated Code**：`codeOf`（`:79–81`）與 `.vitepress/primary-locale.ts:13`、`scripts/fork-init.ts:679` 做的是同一件事；而且這裡沒有用 `?.`，丟出非物件時會 TypeError。
- **J-4 Duplicated Code（讀兩次）**：說明頁先在 `:162` 以位元組讀一次，`checkBrief` 又在 `challenge-validate.ts:128` 讀一次。檢查的位元組不一定就是複製的位元組；而且 `:164–165` 的 catch 會把非檔案系統的錯誤也報成「could not be read (unknown)」。
- **J-5 Primitive Obsession／Shotgun Surgery**：`platform/${locale}/challenge/${slug}` 這種路徑字串在 `create-translation.ts:149/152/155`、`challenge-validate.ts:127`、`generate-redirects.ts:532–533` 以及測試的 `briefOf`／`folderOf` 各自組裝；版面一變就要改好幾處。
- **J-6 Mysterious Name**：測試裡的 `HEAD`（`:55`，指前置資料，卻和 git 的 HEAD 撞名）、`Behind`（`:1175`）、`lays`、`put`、`made`。
- **J-7 Duplicated Code（測試）**：「P = zh-TW」與「P = en」成對、幾乎相同的案例（第 12、16、19、20、34 列）可以改用 `it.each`；目前這個檔有 1337 行。
- **J-8 Shotgun Surgery**：`challenge-validate.ts:124` 與 `generate-redirects.ts`（`writeRedirects` 的說明）在註解裡列出呼叫者，新增呼叫者時容易忘了更新。
- **J-9**：狀態 3 的訊息（`create-translation.ts:172–178`，檔頭 `:18`）只點名最底層的資料夾；遞迴 `mkdir` 可能還建了 `platform/<L>/` 與 `platform/<L>/challenge/`，訊息沒有說。這是 spec 定的字串，屬於 spec 層面的判斷題。

## 核對過、沒有問題的部分

- diffstat 顯示沒有 `platform/` 底下的檔案變動，D23 成立。
- `spec.zh-TW.md` 的 `synced_from_sha` 等於 `spec.en.md` 新的 blob `e2da9d7`。
- `package.json` 的 script，以及兩份 README 的 Node.js 那一行與指令表，都符合 C4。
- C8 的位置正確：`CONTRIBUTE.md` 在「Adding a new challenge」之下；`challenge-pipeline.md` 改的是第 4 階段那一列，而 sentence-map 只釘 E1，不受影響。
- 測試只寫 `os.tmpdir()`；`afterAll` 守著真實的 `_redirects`；沒有網路，也不啟動 git（full mode 的 `writeRedirects` 不呼叫 `execFileSync`）；mode 與連結的案例在 win32／root 下會 skip；根目錄的測試只在 ubuntu 上跑。
- coverage 的案例數 23/106/9/10/5，合計 153，和測試檔逐一點算的結果一致。
- `skeletonOf` 從第 4 個位元組開始找，與 `parseMd` 的 regex 起點一致；6l 案例把它釘住了。
- mutation 腳本依 platform-notes 用 Python 套用變異，並斷言 `count == 1` 且內容確實改變。
- GLOSSARY 的定義沒有數字、反引號或檔名，沒有 `_新造詞_`，也有骨架的 `_Avoid_`，符合 C6；README.md 用到「翻譯骨架」。
- 票卡留言用繁中寫，與 T-0084、T-0085 的既有慣例一致。

## 沒能檢查的部分

我沒有 shell，所以以下都沒有實跑：vitest、mutation 腳本、prose audit，以及 `git show` 各個 commit。因此無法確認 `0db6899`／`021b6a3` 有沒有動到程式碼（mutation 是在 `1554bc7` 跑的）、CI 的 umask 與時間戳粒度，以及 S-5 情境實際會得到哪一個結束碼。

## 相關檔案

- scripts/create-translation.ts
- tests/unit/scripts/create-translation-run.test.ts
- .proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md
- GLOSSARY.md
- CONTRIBUTE.md
- .proj.specs/0011-choosing-the-primary-locale/spec.zh-TW.md
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0086.py
- .proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0086-challenge.md

---

# Spec 軸

# T-0086 第 6 階段 code review：Spec 軸

範圍：base 1d873d8 到 HEAD 021b6a3（worktree 乾淨）。我讀了 `pk/manifest.txt`、`pk/code.diff`、`pk/records.diff`，以及 HEAD 的 `scripts/create-translation.ts`、`tests/unit/scripts/create-translation-run.test.ts`、`.vitepress/{primary-locale,source-layout,locales,layout-error}.ts`、`.vitepress/challenge/shortLink.ts`（只看 `SLUG_GRAMMAR`）、`scripts/challenge-validate.ts`（`checkBrief`、`validateChallenge`）、`scripts/generate-redirects.ts` 的 `writeRedirects`、`create-wxl/src/{upgrade.mjs,upgrade-report.mjs,messages.mjs,merge-plan.mjs}`，以及 0006 與 0010 traceability 的相關列。我沒有 shell，凡是跟 Node 或檔案系統行為有關的推論都沒有實跑。

**結論：** 沒有找到違反 D17 的覆寫路徑，標準字串逐字相符，T1–T14 與 plan 第 1–34 列幾乎都有對應的斷言。發現共 19 項，P-1 為中，其餘都是低。

## 發現

**P-1（中；信心高）主語系說明頁的資料夾完全沒有權限時，輸出違反 T14**
- **要求：** T14 寫「the file, or its folder, without the permission」時，要印理由 9 的第一段文字，而且「no file system message」。
- **位置：** `scripts/create-translation.ts:134-141`；`.vitepress/source-layout.ts:85`（`walkSourceTree` 的 `readdirSync`）；測試 `create-translation-run.test.ts:985-1000` 只用 0o444。
- **證據：** 版面檢查會走進 `platform/<P>/challenge/<slug>/`。資料夾是 0o000 時，`readdirSync` 丟出 EACCES，於是變成理由 4，印出 `Error: EACCES: permission denied, scandir '<絕對路徑>'`。第 688-692 列的測試（`platform/en/shut` 0o000）證實了這條路徑。只有「列得出名稱、但進不去」的 0o444 會走到理由 9。
- **影響：** 「資料夾沒權限」最自然的讀法，得到的正是 T14 禁止的系統訊息加絕對路徑。T14 與實作不符，而且沒有任何案例鎖住 0o000 的結果。
- **修法：** 把 T14 改成「列得出、進不去（有 r 沒有 x）」，並寫明完全讀不到的資料夾屬於理由 4。另加一個 0o000 案例，預期理由 4。

**P-2（低；信心高）同一個 race 在三處 spec 文字之間互相矛盾**
- **要求：** D18 說狀態 1 什麼都不寫。理由 8 的條件只有「…or appears before the folder is created」。D17 卻說檔案已經在也算理由 8。
- **位置：** `create-translation.ts:184-189`（`codeOf(e) === 'EEXIST' ? refuse(taken) : failed(e)`，`mkdir` 與 `writeFile` 共用這一行）；測試第 824-835 列（18b）。
- **證據：** `mkdir(folder)` 成功之後，`writeFile` 遇到 EEXIST 時會以狀態 1 印「Translation already exists」。但那個資料夾（以及遞迴 `mkdir` 可能建出的上層）是這次執行建的。
- **影響：** 這是 race 才會碰到的情況，ticket Limits 也承認了，但 spec 本身沒有調和：D18 的全稱句、理由 8 的條件與 D17 三者衝突。
- **修法：** 二選一。
  - 改 spec：理由 8 的條件加「or the file appears before it is written」，D18 註明這個例外。
  - 改程式：`writeFile` 的 EEXIST 走狀態 3。它的訊息本來就說「this run made it」，比較誠實。

**P-3（低；信心中）狀態 3 的訊息漏掉這次執行建出的上層資料夾**
- **要求：** D18 說狀態 3 時「something may be left at the path the message names」。
- **位置：** `create-translation.ts:179-186`。
- **證據：** 遞迴 `mkdir(dirname(folder))` 可能先建出 `platform/<L>/`，再在 `platform/<L>/challenge` 失敗。或者上層都建好了，`mkdir(folder)` 才失敗。這兩種情況下，留下的是沒有被點名的上層資料夾，而訊息只說 `<folder>/`。T9（第 1075-1099 列）的上層都已經存在，所以看不到這種狀態。
- **影響：** 使用者照訊息處理，不知道還有空的上層資料夾留著。實害小，因為 git 不追蹤空資料夾。
- **修法：** 用 `mkdirSync(..., {recursive:true})` 的回傳值（第一個新建的路徑）決定訊息裡點名的路徑，或在 spec 寫明上層資料夾不在保證範圍內。

**P-4（低；信心中）路徑錯誤會被當成「檔案存在」**
- **要求：** 理由 6 的條件是「no declaration file」。理由 9 第一段的條件是「the brief is there and cannot be read」。
- **位置：** `create-translation.ts:87-93`（`isMissing` 只有 `ENOTDIR` 回傳 true），以及第 150、153 列。
- **證據：** `SLUG_GRAMMAR` 沒有長度上限。slug 超過 255 字元時，`lstat` 丟 ENAMETOOLONG，`isMissing` 回傳 false，於是判定宣告存在。說明頁也一樣，最後在 `readFileSync` 印出「has a primary-locale brief that could not be read (ENAMETOOLONG)」。其實兩個檔案都不存在，應該是理由 6。ELOOP 也走同一條路徑。另外，`platform/challenge/<slug>/` 是 0o444 時，宣告的 `lstat` 是 EACCES，同樣被當成存在，流程繼續。
- **影響：** 印出的理由，其條件並不成立。
- **修法：** 限制 slug 長度，或把 ENAMETOOLONG／ELOOP 視為不存在；也可以在 spec 註明。

**P-5（低；信心低）狀態 3 的訊息可能叫使用者刪掉不是這次建的東西**
- **要求：** D17（永不碰既有翻譯），以及狀態 3 訊息裡「this run made it: delete it」的斷言。
- **位置：** `create-translation.ts:96-102`（`isTaken` 遇到任何 `lstat` 錯誤都回傳 false），以及第 172-176、188 列。
- **證據：** 上層沒有搜尋權限時，`lstat` 是 EACCES，`isTaken` 回傳 false，接著 `mkdir(folder)` 也是 EACCES，得到狀態 3。此時目標路徑可能原本就有東西：例如一個非 `.md` 的一般檔案，或 slug 叫 `dist` 時版面檢查略過的內容。訊息卻說「If … exists now, this run made it: delete it」。
- **影響：** 情境刻意，但訊息可能叫使用者刪掉別人的東西。
- **修法：** `lstat` 回報 ENOENT 以外的錯誤時，訊息不要宣稱是這次建的；或者直接以理由 8／狀態 1 拒絕。

**P-6（低；信心中低）只差大小寫的那一句 Out of Scope 只對一半的情況成立**
- **要求：** `spec.en.md:239-240`、`spec.zh-TW.md:128`：「the skeleton goes into the folder that is there, and status 2 names it」。ticket Limits 也這樣寫。
- **證據：** 對 `platform/EN/` 加 `--locale en` 是對的，PL-E08 會點名骨架。但對 `platform/challenge/Sample/` 加 `--name sample`，目標 `platform/<L>/challenge/sample` 是新建的小寫資料夾，不是「現有的資料夾」（如果已經有 `Sample`，會是理由 8）。狀態 2 的訊息依 ticket 的 M-8 量測是「slug 不合文法」，點名的是宣告的資料夾，不是骨架。
- **影響：** spec 對其中一種情況的描述不準確。
- **修法：** 把兩種情況分開描述。

**P-7（低；信心中）slug 叫 `dist` 時，來源可以經由連結讀到 repository 外面**
- **要求：** Trust boundaries 與 `spec.en.md:165` 說寫入發生在「after the layout check refused links」之後。
- **位置：** `.vitepress/source-layout.ts:87`（`isExcludedDir` 比連結檢查先執行）；`create-translation.ts:150-163`。
- **證據：** 版面檢查整個略過名為 `dist` 的資料夾。`platform/<P>/challenge/dist` 如果是指向外部的連結，`isMissing` 會沿著上層連結找到一般檔案，於是 `readFileSync` 讀進 repository 外的內容，再寫進翻譯。ticket Limits 只討論了目標端，說「Trust boundaries is right in effect」，沒有提到來源端的讀取。
- **影響：** 寫入位置仍在 repository 內，實害很低，因為能放連結的人本來就能 commit 內容。但 spec 的敘述沒有涵蓋讀取。
- **修法：** 在 spec 或 Limits 註明；或拒絕 `dist` 這個 slug（這屬於其他票）。

**P-8（低；信心高）4.4 的 D13 勘誤沒有同步到 spec 正文**
- **要求：** 4.4 把 D13 改成「三方都是文字、兩兩不同；M9、M11 不算」。
- **位置：** `spec.en.md:125-126`（「When both sides changed it, differently」）；`spec.zh-TW.md:68`。
- **證據：** 正文仍是舊說法，而 M9（base 沒有這個檔、兩邊各自新增）在這個說法下也算「兩邊都改」。
- **影響：** spec 宣稱由 traceability 推導，兩者卻不一致。

**P-9（低；信心高）理由 4 的條件比實作窄**
- **要求：** `traceability.md:263`，理由 4 的條件是「`platform/` cannot be read at all」。
- **證據：** 實作與測試第 688-692 列：`platform/` 底下任何一個版面檢查會走到的資料夾讀不到，都印系統訊息。
- **修法：** 改成「`platform/` 或版面檢查走到的資料夾讀不到」。

**P-10（低；信心中）兩條 spec 文字互相牽制**
- **要求：** `traceability.md:254`：「Paths are printed with `/` on every system」。
- **證據：** 理由 4 的系統訊息與狀態 2 的「message of whatever stopped it」都含有絕對、依作業系統而定的路徑。例如 T8「no platform/public/」量到的是 `ENOENT: …, open '<絕對路徑>/platform/public/_redirects'`。在 Windows 上會是反斜線。
- **影響：** 兩條規則互相牽制，沒有規則說哪一條優先。Windows 沒有測試（Limits 有寫）。

**P-11（低；信心低）直接執行的判斷可能讓指令什麼都不做卻回報 0**
- **要求：** D18 的狀態 0 表示「created」。
- **位置：** `create-translation.ts:207-211`（`SCRIPT === resolve(process.argv[1])`）。
- **證據：** 用 `pnpm` 執行時路徑是相對的，沒問題。但如果用經過 symlink 的絕對路徑直接執行，判斷不成立，程式什麼都不做，以 0 結束。`create-challenge.ts:471` 用的是同一種寫法；測試第 1294-1299 列的註解也承認需要先 `realpathSync`。
- **修法：** 比較雙方的 `realpathSync`。或者標為既有做法、不處理。

**P-12（低；信心中）第 28 列的「再跑一次」沒有照字面測**
- **要求：** plan 第 28 列：「the same command again: 1, on stderr」。
- **位置：** 測試第 1323-1329 列。
- **證據：** 測試是另建一份已有 `mine` 說明頁的副本來跑，不是同一棵樹在成功一次之後再跑。
- **影響：** 透過真正的指令連跑兩次的情境沒有被證明，要到 V5 才會。

**P-13（低；信心低）丟出的值不是物件時會崩潰**
- **位置：** `create-translation.ts:79-81`。
- **證據：** `codeOf` 對 `undefined`／`null` 取 `.code` 會丟 TypeError，`run` 因此崩潰，不會回傳 3 或 1。只有注入的 `mkdir`／`writeFile` 丟出非物件時才碰得到。

**P-14（低；信心低）理由 9 的 catch 範圍太寬**
- **位置：** `create-translation.ts:161-166`。
- **證據：** 這個 catch 也包住 `checkBrief` 裡讀檔以外的例外（例如 YAML 解析器遇到極深巢狀時丟出的 RangeError）。這時會印「could not be read (unknown)」，但讀檔其實成功了。

**P-15（低；信心中）狀態 2 的「one line each」不一定成立**
- **要求：** `traceability.md:251`，狀態 2 的三個部分「one line each」。
- **證據：** 產生器的 `SiteLayoutError`（PL-E07、E08、E09）訊息本身就是多行清單，所以狀態 2 的 stderr 不一定是三行。
- **修法：** 改寫成「the message, then …」。

**P-16（低；信心高）中英文 spec 的 Out of Scope 順序不同**
- **證據：** 「Protecting a committed skeleton's readers」那一項在 en 排第 2（`spec.en.md:232`），在 zh-TW 排第 6（`spec.zh-TW.md:127`）。
- **影響：** 內容相同，只是順序不一致。這可能是既有的差異；新增的兩項在兩版位置一致。

**P-17（低；信心高）CONTRIBUTE.md 的新段落少了兩點**
- **位置：** `CONTRIBUTE.md:169`。
- **證據：** C8 只要求點名這道指令，所以不算違反。但新段落沒有提 D16 的「絕對連結仍開主語系頁面」，也沒有提狀態 2 時要先跑 `redirects:generate`。「the other locale's folder」這個說法也預設只有兩個語系，而 D15 說第三個語系什麼都不必改。

**P-18（低；信心中）`upgrade-report.mjs` 註解的數目對不上**
- **位置：** `create-wxl/src/upgrade-report.mjs:5-11`、`62-68`。
- **證據：** 4.4 勘誤要求「the count in upgrade-report.mjs's comment gain one」，字面上已經做到，註解寫「six conditional lines」。但 D120 那一行與 D13 那一行互斥，一次執行最多只印五行，註解列出的位置也只有五個。屬於 T-0085 的範圍。

**P-19（低；信心中）D13 勘誤的「兩兩不同」少了一個條件**
- **證據：** 4.4 的 D13 寫「no two are the same」，但 `merge-plan.mjs` 的 `eq` 在比較文字前會先把 CRLF 正規化（`classify`，第 265-279 列），所以「相同」其實是忽略 CRLF 的相同。勘誤文字少了這個限定。

## 核對過、認為沒問題的部分

- **標準字串逐字相符：** `SKELETON_NOTE` 兩段；狀態 0 的四行；狀態 2 的三段；狀態 3；用法那一行；理由 2、3 各兩段文字（含 `JSON.stringify` 與 `en, zh-TW`）；理由 5–8；理由 9 的三段。
- **用法那一行只在理由 1–3 出現：** 理由 5 不印（4.5）。PL 錯誤不加 `Error:`，系統訊息才加。
- **理由的順序：** 1→2→3→4→5→6→7→8→9 與表格相符。8 在 9 之前，所以讀不到的說明頁遇上已被占用的目標時，報理由 8（T14）。
- **骨架版面：** 與「Skeleton layout」的規則一致：補 LF、空行、空的 rest、rest 以 LF 開頭這幾種情況都對。`skeletonOf` 用位元組上的 `indexOf('\n---', 4)`，與 `parseMd` 惰性比對找到的是同一個結尾 fence（檢查會先通過，`indexOf` 不可能回傳 -1 而錯用開頭的 fence）。無效 UTF-8 與 BOM 的處理都正確。
- **D17：** 先用 `lstat`，再用排他的 `mkdir` 與 `wx`。目標的上層若是連結，版面檢查（PL-E07）會先擋。我找不到會覆寫既有翻譯的輸入（TOCTOU 與 hard link 是 spec 自己排除的）。
- **D18：** 狀態 1 的各種情況，NW 快照都涵蓋（例外見 P-2）。
- **D24／L13 的 `create:translation` 部分：** 走 `writeRedirects` 的 `refuseLinkedTarget`；五種連結與資料夾都以狀態 2 結束，目標外的內容不變。
- **D21／D23：** diff 沒有動 `platform/` 或 `create-challenge.ts`。
- **D15：** 兩個旗標都必填，`--locale` 沒有預設值，清單來自 `LOCALES`（第 33 列 mock 了 `ja`）。
- **0011-S1 seam：** 形狀相符；`mkdir`／`writeFile` 只用在骨架。
- **`checkBrief`：** 就是 `validateChallenge` 對說明頁做的同一個檢查（`challenge-validate.ts:335-340`）。
- **測試涵蓋：** T1–T14 每一個點名的輸入都有斷言（除了 P-1、P-12）。plan 第 1–28、33、34 列都找得到對應案例；第 22 列八組相鄰對、加上 4 內部、9 內部與 T14 的兩個組合都在。
- **C4、C6、C8 的文件：** 兩份 README 的指令表各多一列，`README.md` 用了「翻譯骨架」，Node.js 那一行也列進去；GLOSSARY 新條目沒有 `_新造詞_`，有針對「骨架」的 `_Avoid_`，定義裡沒有數字或反引號；`CONTRIBUTE.md` 的段落在「Adding a new challenge」之下；challenge-pipeline 第 4 列已更新。
- **4.4／4.5 勘誤與程式比對：**
  - UP-E04 的中英文與 `messages.mjs:277-279`、`483-485` 相符；`upgrade.mjs:288-293` 的條件與 D14、U2、U3 相符。
  - 0006 `traceability.md:272` 的原文確實有「a range made with create-wxl has range.json」。
  - M12 的條件（`merge-plan.mjs:265-279`）與 D13、U7 的列舉相符；`merged` 旗標在衝突寫入時也設，對應 U6。
  - `upgrade-report.mjs:100-111`：D120 那一行在跨版面升級時印，D13 那一行在非跨版面時印，兩者互斥。
  - 0010 D120 的最後一句確實是「Runs that are not crossing print exactly…」。
  - V4 引用的 `platform-notes.md:68-69` 存在。
  - C12 說 `range:upgrade` 執行已發布的版本：`package.json` 是 `npx --yes create-wxl@latest upgrade`，相符。
- **其他：** `tickets.md` 的 T-0086 列與 AC 索引已改成 T1–T14；`spec.zh-TW.md` 新增與修改的句子和英文版意思相同；`synced_from_sha` 的開頭與 `spec.en.md` 的 blob e2da9d7 相符。

## 無法核對的部分

- 我沒有實跑測試、mutation（`mutations-T-0086.py`）、prose audit（C10、第 31 列）、plan 第 29–32 列的 grep／awk 指令，也沒有跑 `pnpm --dir create-wxl test`。
- Node 的實際行為都沒有實際量測，包括遞迴 `mkdir` 打到一般檔案時回傳 EEXIST 或 ENOTDIR、ENAMETOOLONG 的情況、`parseArgs` 的訊息文字。
- Windows 上的路徑與 `/` 輸出，以及不分大小寫的檔案系統（P-6）。
- coverage report 的案例數（23、106、9、10、5）。
- V5（第 8 階段，尚未執行，也沒有宣稱）。
- `synced_from_sha` 的完整 40 字元 hash（只比對了開頭）。

相關檔案：
- scripts/create-translation.ts
- tests/unit/scripts/create-translation-run.test.ts
- .vitepress/source-layout.ts
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.specs/0011-choosing-the-primary-locale/spec.en.md
- .proj.specs/0011-choosing-the-primary-locale/spec.zh-TW.md
- .proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md
- CONTRIBUTE.md
- create-wxl/src/upgrade-report.mjs
- create-wxl/src/merge-plan.mjs
