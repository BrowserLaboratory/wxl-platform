> `harness-reviewer` 原文，讀的是 `433105d`（base `603f10d`）。唯一的更動：本機絕對路徑改成相對路徑。處置見 `code-review-T-0090.md`。

# T-0090 第 6 階段 code review：Spec 面向

審查範圍是 base `603f10d`…HEAD `433105d` 的 committed diff。manifest 的 pending 為空，沒有 untracked 檔。我讀了 product.diff、spec.diff，也讀了工作樹裡相關的完整檔案。我手上沒有 Bash，所以沒有跑任何測試、git 指令或腳本。以下結論來自讀程式碼與推演，每一項都分開標示「直接讀到」與「推論」。

**整體結論**：新規則沒有攻破。我推演了理由 1～9 的順序、結束碼 3 剩下的每一條路徑、以及新的拒絕會不會寫入，沒有找到不靠競態就得到錯誤理由、錯誤結束碼，或不實訊息的輸入。最需要處理的是 P-1：第 8 階段的 A 項在真實 clone 上照計畫執行不會通過。

---

## 發現

### P-1　第 8 階段 A 項在 `--clone` 模式下會有 1 格不符，通過條件「57 cells, 0 not ok」達不到（嚴重度：中；信心：高，推論，未執行）

- **需求**：T-0090 票檔第 53～56 行，A 項以「`57 cells, 0 not ok`，結束碼 0」為通過條件；traceability.md:515 的 T15 寫「`platform/<L>/` the same, without `challenge/`」→ 理由 8 第二則文字。
- **直接讀到**：
  - probe-T-0090.mjs:93：`closed === 'platform/en'` 且模式 0444 時，期望值是 `[1, 'cannot tell']`。第 141 行對真實 clone 也跑這一格。
  - 第 112、118 行只清掉 `platform/en/challenge`。票檔第 48～51 行的準備步驟也只清空 `platform/en/challenge/`。
  - 工作樹的 `platform/en/` 底下另有 `guide/`、`reference/`、`smoke-fixtures/` 三個子資料夾（Glob 結果）。
  - source-layout.ts:83～115：`walkSourceTree` 會對每個沒被排除的子資料夾 `readdirSync`。這三個名字都不在 `isExcluded` 的排除清單裡。
- **推論**：`platform/en` 是 0444 時可以列出內容，但不能進入，所以 `readdirSync(platform/en/guide)` 會丟 `EACCES`。run 會以理由 4 結束，訊息是 `Error: EACCES: permission denied, scandir '…/platform/en/guide'`，probe 把它歸為 `reason 4`，不是期望的 `cannot tell`。結果會是 `57 cells, 1 not ok`，結束碼 1。
  - 不用 `--clone` 時，暫存的 root 只有 `platform/en/index.md`，所以紀錄裡的 0 not ok 也合理。
  - 票檔第 239 行「把權限放在 `platform/<L>/` 上時：0444 與 0555 是 3」也是在沒有子資料夾的環境量的，沒有寫明這個前提。
- **影響**：第 8 階段照計畫執行會失敗，或執行者得臨場改期望值。這也表示 T15 的「`platform/<L>/` 0444」在真實靶場上幾乎走不到（見 P-2）。

### P-2　T15 的「`platform/<L>/` 0444、沒有 `challenge/`」少了前提（嚴重度：低；信心：高，推論）

- **需求**：traceability.md:515（T15）。
- **直接讀到**：T15 對 `dist` 寫明了「under another slug reason 4 comes first」。但對 `platform/<L>/` 這個情況，沒有寫「`platform/<L>/` 底下不能有其他沒被排除的子資料夾，否則理由 4 先到」。
  - 票檔 Limits 第 174 行只談翻譯資料夾。
  - 「給使用者」第 202 行只說「那個語系底下沒有別題的翻譯資料夾」。
- **推論**：真實語系資料夾通常有 `guide/` 等子資料夾，這一格實際會是理由 4。理由 4 的訊息仍然屬實，所以不影響正確性，只影響規格的可驗證性和讀者的預期。單元測試的 fixture 沒有子資料夾，看不出這一點。

### P-3　「使用者已確認確切文字」與紀錄的先後順序不符（嚴重度：中；信心：中，依留言順序推論，沒有用 git 核對）

- **需求**：
  - spec.en.md:19～20：「the user has confirmed its exact condition and its own text」
  - spec.zh-TW.md 第 4.10 版：「確切的條件與另立的文字，使用者也已確認」
  - traceability.md:36：「The user then confirmed the exact condition and a text of its own」
- **直接讀到**：
  - 使用者在票檔第 334～346 行回答「都照建議」，當時是第 2 稿，文字還是 CH-1 版的「on the folders above it」。
  - 之後 M-10（第 367 行）把標準字串改成「on it or on the folders above it」。第 371 行寫的是「依使用者的常設授權核准，要列給使用者看」。
  - 問題 2 的選項文字（第 280 行）現在顯示的是 M-10 之後的版本。
- **影響**：spec 與紀錄讓人以為使用者確認的就是最終字串。實際上最終字串是常設授權核准的，而且還在等列給使用者看。證據鏈不實；如果使用者其實沒看過，這一點應該列進待確認清單。

### P-4　Step 8 新句子只講到一半的競態（嚴重度：低；信心：中，推論）

- **需求**：K4（traceability.md:524）；票檔問題 5（第 306～307 行）；Limits 第 172 行。
- **直接讀到**：
  - 新句子（.claude 與 .agents 的 SKILL.md:210、SKILL.zhTW.md:190）只說「another program may have put something in it while the command ran」。
  - Limits 第 172 行還寫了另一種競態：看過之後有東西出現，`mkdir` 又以 `EEXIST` 以外的錯誤碼失敗。
- **推論**：那種競態下，整個資料夾都是別人的，可能是既有翻譯，不只是「在裡面放了東西」。句子的範圍比實際窄。行為仍然安全：預設 `keep`、先列出內容，只有回覆 `delete` 才刪。
- **其餘核對**：新句子和 K4 第 3 點（列出內容、詢問 keep 或 delete、列不出時保留）不衝突，和第 2、6 點也一致。英中同義。四份檔的文字和 5a 逐字相同；兩棵樹的 blob 雜湊相同（5cb773c→fa2fc6a、89cbbd1→9632988），K1 成立。

### P-5　`tickets.md` 的歸屬規則前後不一致（嚴重度：低；信心：高，直接讀到）

- **需求**：tickets.md:44「The claiming ticket closes the row」；第 63 行「the later one closes AC-15 and AC-17」。
- **直接讀到**：
  - 第 79～80 行把 AC-13、AC-14 的 closer 改成 T-0090。
  - 第 81 行的 AC-15 仍由 T-0088 關閉，但 T-0090 比它晚落地，也改了 K4 範圍的句子。第 63 行沒有更新。
  - 第 58 行 T9 仍由 T-0086 認領。可是依第 44 行的規則，T-0086 落地時 T9 還沒有第 4.10 版的情況，等於這一列由一張早已關閉的票「關閉」，而 AC-14 又改由 T-0090 關閉，兩者矛盾。
  - 第 3 行仍寫「spec 0011 revision 4」。
- **影響**：誰關哪個 AC、哪一列，依據不一致，之後重算對照會混淆。

### P-6　修訂說明漏列 T9 與型別×邊界表那一列（嚴重度：低；信心：高，直接讀到）

- **需求**：traceability.md:34～36、spec.en.md:18～20 的第 4.10 版說明。
- **直接讀到**：
  - 說明只列 D17、理由 8、T15、AC-13。
  - 實際也改了 T9（traceability.md:509，屬 AC-14）和 create:translation 的邊界列（traceability.md:162）。
  - spec.en 還說「No other text here changes」。這句話對 spec 本文成立，但它引用的 traceability 範圍不完整。
- **影響**：AC-14 範圍的變動從修訂說明追不到。

### P-7　問題 3、4 的決定只記在票上（嚴重度：低；信心：中，屬判斷）

- **直接讀到**：
  - 3a「結束碼 3 的訊息不改，競態下仍可能說錯」和 4a「上層空資料夾不處理」只出現在票檔第 343～345 行與 Limits。
  - spec.en.md:237～256 的 Out of Scope 和 traceability 都沒有提。
  - D18（traceability.md:145）寫「something may be left at the path the message names」，沒有涵蓋上層空資料夾。這是 T-0086 N-1 既有的問題。
- **影響**：AGENTS.md 說 `.proj.specs/` 是「每一項延後的證據鏈」。這兩個延後的決定沒有進規範層。

### P-8　`isTaken` 只在 catch 裡處理 `ENOTDIR`（嚴重度：低；信心：低，推論）

- **需求**：理由 8 第二則的條件是「code other than `ENOENT` and `ENOTDIR`」（traceability.md:282）。
- **直接讀到**：create-translation.ts:102～109 的 `ENOENT` 只靠 `throwIfNoEntry: false` 擋掉，catch 裡只放過 `ENOTDIR`。
- **推論**：實務上走不到。但如果有任何情況丟出 `ENOENT`（例如被 mock 的 fs，或 Node 行為不同），程式會回「Could not check … (ENOENT)」，和規則矛盾。反過來說，如果某版 Node 對 `ENOTDIR` 回傳 `undefined`，這個分支就是死碼，MN4 也不會轉紅。這一點依賴 Node 版本，票檔第 241 行有實測紀錄。

### P-9　try 包得比需要的寬（嚴重度：低；信心：低，推論）

- **直接讀到**：create-translation.ts:165～172 的 try 也包住了 `return refuse(taken)`。
- **推論**：如果 stderr sink 在印理由 8 第一則文字時丟出例外，會被 catch 接住，改印第二則文字，而且帶的是 sink 的錯誤碼。CLI 的 `process.stderr.write` 不會同步丟出例外，所以影響可忽略。建議只包 `isTaken(...)` 的呼叫。

### P-10　網路檔案系統的暫時性錯誤從可能成功變成拒絕（嚴重度：低；信心：中，推論）

- **推論**：`EIO`、`ESTALE`、`ETIMEDOUT` 這類錯誤，以前會被當成「沒有東西」，接著可能建立成功；現在一律是結束碼 1、第二則文字。這符合 1a「無法判斷就拒絕」的本意，訊息也屬實。但 Limits（票檔第 172～179 行）只列了 ACL，沒有列這一類。
- **其餘核對**：我列舉了各種權限組合（0755、0555、0444、0333、0644、0111、0000，放在 `challenge/` 或 `<L>/`），也看了 ACL 與 `ENAMETOOLONG`。`ENAMETOOLONG` 一定先在理由 6 被擋下，因為宣告檔路徑比目標路徑長，元件也一樣。除了上述暫時性錯誤，我沒有找到原本能成功、現在變成拒絕的情況。

### P-11　新案例的編號和既有編號衝突（嚴重度：低；信心：高，直接讀到）

- **直接讀到**：
  - create-translation-run.test.ts:1467 的 `T9 (8)` 用的是 T-0090 的 plan 列號。
  - 同一個檔案的其他案例用 T-0086 的列號：`T9 (23)`、`T9 (24)`，以及第 1363 行附近的 `T1 (13)`。
- **影響**：同一種「`Tn (k)`」寫法，k 指向不同票的 plan。目前 mutation 腳本用前綴比對，沒有撞名，但日後容易誤讀。

### P-12　Coverage report 的 mutation 歸屬不精確（嚴重度：低；信心：高，直接讀到）

- **直接讀到**：票檔第 185 行「rows 1–7 … MN1–MN13」包含了 MN4、MN5。但這兩個守的是第 9 列的 T9 (23) 與 T4，plan 第 114～115 行和 mutations-T-0090.py:43～44 都這樣寫；第 187 行又重複列了一次。

### P-13　tdd 紀錄沒有第 5 循環（嚴重度：低；信心：高，直接讀到）

- **需求**：test plan 第 11、12 列，與循環表第 5 列。
- **直接讀到**：tdd-T-0090.md 只記到 cycle 4。第 11 列「Red: first: the old one is there」的兩條 `git grep` 前後結果、第 12 列的 `checks-T-0089.py` 與 `git diff --numstat`，都沒有輸出紀錄。Coverage report 第 188 行只引用了指令本身。
- **影響**：第 11、12 列「已實作」缺少證據。我無法跑 git 指令來補驗。

### P-14　第 8 階段的準備步驟有兩處沒寫清楚（嚴重度：低；信心：低，推論）

- **直接讀到**：
  - 票檔第 48 行用 `pnpm create:challenge --name dist` 準備環境，但沒有寫它預期的結束碼。create-challenge.ts:426 在 keygen 失敗時回 3，不過骨架已經寫入。
  - probe 以 `pnpm --silent create:translation` 執行，`kind()` 要求 stderr 必須整段相符。
- **推論**：如果 pnpm 在非 0 結束時多印一行（例如 ELIFECYCLE），每一格都會變成 `other`。我不確定 `--silent` 是否完全壓掉這一行，第 8 階段第一次執行時要留意。

### P-15　落地紀錄要補的兩則註記還沒做（嚴重度：低；信心：高，直接讀到）

- **直接讀到**：票檔第 32 行說，合併後要在 T-0086（Limits、SEC-6）與 T-0089 各加一則註記。這個 diff 沒有，因為票本來就排在合併之後。這裡只是提醒落地時要核對。

---

## 已核對、沒有發現問題的部分

**理由順序**
- 檢查順序是 4 → 5 → 6 → 7 → 8（兩則文字）→ 9。第二則文字排在 7 之後、9 之前，和 T15、T2、T14 一致，分別有第 7 列 (a)、(b) 釘住。

**新的拒絕什麼都不寫**
- `isTaken` 在第一次 `mkdir` 之前執行。在它之前的 `readPrimaryLocale`、`checkSourceLayout` 都只讀不寫。拒絕只寫 stderr，不印 usage 行，也不會重新產生 `_redirects`。
- 第 6 列另外確認 `platform/en` 沒有被建立。

**結束碼 3 在不靠競態時屬實**
- 剩下的路徑：
  - `platform/<L>` 是 0555、是檔案，或 `challenge` 是檔案或 FIFO，或 EROFS／ENOSPC，導致上層 `mkdir` 失敗。
  - `challenge/` 是 0555，導致最後一層 `mkdir` 失敗。
  - `mkdir` 成功、寫檔失敗（umask、ENOSPC）。
- 前兩種情況目標不存在，「If … exists now」不成立，所以這句話不算錯。第三種情況資料夾確實是這次建的。
- 我沒有找到不靠競態就會說錯的路徑。照訊息刪除也只會刪到這次建的資料夾。
- 理由 4 在 0444 上的訊息是檔案系統的原文，仍然屬實。

**新訊息**
- 「Could not check …」在有翻譯、有檔案、有連結、什麼都沒有、上層被關、ACL 這些狀態下都屬實。照做（修好權限再執行一次）是安全的。

**12 列 test plan 都有實作**
- 第 1～8 列共 11 個案例，和 diff 一一對應；斷言對準各列，略過條件和 plan 相符。
- 第 9 列：測試檔 +116／−0，原有案例都沒改。
- 第 10 列：`isTaken` 的註解改了，檔頭沒有說「無法判斷 → 3」。
- 第 11、12 列的文字修改成立，但證據見 P-13。

**其他**
- spec 的英中勘誤同義：狀態列、翻譯骨架那一段、AC-13 都對得上。
- 沒有超出需求的修改：`platform/` 沒有動（D23），15 個檔案都在票的 Files 範圍內。
- traceability.md:400～401「Trust boundaries」的「the target is still refused by its own `lstat`」在這次改動之後才真正成立，不需要再改。

## 統計

15 項：高 0、中 2（P-1、P-3）、低 13。

## 審了哪些
- `scripts/create-translation.ts` 全檔，以及 `.vitepress/source-layout.ts`
- 測試檔的新案例與 helper（第 40～149、355～404 行和新增段落）
- 四份 skill 檔 Step 8 的第 2～6 點
- traceability.md 的 D17、D18、標準字串、理由 1～9、T1～T15、K1～K6、Trust boundaries、邊界列
- spec.en.md（第 134～256 行與狀態列）和 spec.zh-TW.md 的 diff
- tickets.md 全檔、T-0090 票檔全檔
- probe-T-0090.mjs、mutations-T-0090.py、tdd-T-0090.md

## 沒審哪些
- 沒有執行 vitest、mutation 腳本、probe、`checks-T-0089.py`、`verify-project.py`，也沒有跑任何 git 指令，因為我沒有 Bash。
- 沒有核對 `synced_from_sha`、M-11 的雜湊、CI 的略過數，也沒有用 git 確認 P-3 的時間順序。
- 只依 manifest 確認 full.diff 列出的檔案，沒有逐行讀。
- 沒有細讀 test-plan-T-0090-challenge.md。
- 沒有審 Windows 的行為。

相關檔案：
- scripts/create-translation.ts
- tests/unit/scripts/create-translation-run.test.ts
- .vitepress/source-layout.ts
- .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.specs/0011-choosing-the-primary-locale/tickets.md
- .proj.specs/0011-choosing-the-primary-locale/spec.en.md
- .proj.tickets/0011-choosing-the-primary-locale/T-0090-translation-target-unknown.md
- .claude/skills/wxl-create/SKILL.md
