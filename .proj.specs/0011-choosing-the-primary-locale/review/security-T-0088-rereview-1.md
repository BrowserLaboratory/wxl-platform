# T-0088 第 7 階段審查原文：第 1 次補審

`harness-reviewer` 在 2026-12-27 對 `773e214..011bea3` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [security-T-0088.md](security-T-0088.md)。

---

# T-0088 補審：`wxl-fork-init/SKILL.md`（第 7 階段安全 + 第 6 階段規則與 spec）

結論：沒有 high。SEC-1、2、3、4、10 和 N-1 都達到各自宣稱的目的。另有 1 項 medium 和 12 項 low，主要是下面兩類：
- 有幾條路徑沒有指示：`create:translation` 回 exit 2 或 3、使用者在第 4 步不同意。
- 有一句陳述不完全屬實：「failed to remove」不在處理清單裡，第 81 行的全稱句也因此不成立。

## 範圍
- 這次只讀檔，沒有改檔，也沒有執行任何指令。
- 審查包：`<scratchpad>/review-SEC2/`。base 與 merge-base 是 `773e214`，HEAD 是 `011bea3`。manifest 寫明只有 committed diff，working tree 與 index 都是乾淨的，沒有 untracked。這和交付的範圍一致。
- 兩份 SKILL.md 的 blob 都是 `1a3cd5c..e339813`，可確認逐位元組相同。
- 讀過的檔案：
  - `.claude/skills/wxl-fork-init/SKILL.md`（Step 1 到 Anti-patterns 全段）
  - `scripts/fork-init.ts`、`scripts/generate-redirects.ts`、`scripts/create-translation.ts`
  - `.vitepress/challenge/shortLink.ts:95`、`.vitepress/source-layout.ts`
  - `scripts/pre-commit.sh`
  - README「之後改主語系」一節
  - `security-T-0088.md`
- 下文的行號都是指 `.claude/skills/wxl-fork-init/SKILL.md`。

## 1. 各項修正有沒有解決問題

| 項目 | 判定 | 依據 |
|---|---|---|
| SEC-1 | 解決 | 第 65 行的正規式和 `shortLink.ts:95` 的 `SLUG_GRAMMAR` 字面完全相同。不符合就停下；`fork:init` 的 A11（`generate-redirects.ts:286-287`）本來也會拒絕這種名稱，兩邊一致。比對時機的小問題見 F5。 |
| SEC-2 | 對 `fork:init` 解決 | 第 78、79 行改成轉給使用者決定。它點名的三件事，正好對上 PL-E07 的「replace each with the file or folder itself」（`source-layout.ts:149`）和 PL-E08 的「move it」（`:155`）。同一批產生器錯誤經由 `create:translation` 進來時沒有被涵蓋，見 F1。 |
| SEC-3 | 解決 | 第 68 行。涵蓋範圍偏窄，見 F10。 |
| SEC-4 | 解決 | 第 72、76 行和 Step 3 Verification（第 95 行）一致。小落差見 F11。 |
| SEC-10 | 解決 | 第 80 行改成第二次就停下，不會一直重跑。使用者仍然看不出原因，見 F8。 |
| N-1 | 解決 | 第 66 行改成先列出、同意才寫，而且在 dry-run 之前（第 61 行）。被拒絕之後怎麼辦沒有寫，見 F2；寫入範圍也沒講全，見 F9。 |

## 2. 照字面做事的 agent 在各情況會做什麼

| 情況 | 行為 | 有出路？會不會未經同意改檔？ |
|---|---|---|
| 沒有缺說明頁 | 做完第 1、2 步。第 3 步清單是空的，第 4 步沒東西可做，然後 dry-run、正式執行。 | 有出路，不會。 |
| 有缺說明頁 | 先列清單，使用者同意後才執行 `create:translation`、翻譯、`challenge:validate`，再交給使用者確認。 | 有出路，有先徵得同意。但同時會重寫 `_redirects`，見 F9。 |
| 使用者在第 1 步不同意 | 當作回覆 `none`。 | 有出路。 |
| 使用者在第 4 步不同意（全部或部分） | 沒有指示，見 F2。 | 會卡住，但不會寫檔。 |
| 資料夾名稱不合文法 | 回報後停下。 | 有出路（由使用者處理），不會寫檔。比對順序見 F5。 |
| `create:translation` 拒絕（exit 1） | 轉給使用者。 | 有出路，不會改檔。 |
| `create:translation` 回 exit 2 或 3 | 沒有指示，見 F1。 | 可能照工具訊息自己修或刪。 |
| hook 擋下，因為缺說明頁 | 先問使用者，同意後設回舊主語系，重做四步。 | A 模式有出路，B 模式走不通，見 F6。 |
| hook 擋下，因為沒 stage | 告訴使用者 `git add`。 | 有出路，不會改檔。 |
| hook 擋下，其他原因（W6r、W9、暫存 index、第一個 commit） | 轉給使用者。 | 有出路。W6r 歸類有歧義，見 F7。 |
| CLI 回 A7 | 轉給使用者。 | 有出路，不會改檔。 |
| CLI 回 A10 | 轉給使用者，並禁止重寫整份檔案。 | 有出路，不會改檔。 |
| CLI 回 A11 | 轉給使用者，並列了三件不可自己做的事。 | 有出路，見 F4。 |
| 寫入失敗（`failed to write`） | 請使用者排除原因、重跑，第二次就停下。 | 有出路。`failed to remove` 沒涵蓋，見 F3。 |

## 3. 陳述是否屬實
有核對到的陳述都屬實，只有第 81 行例外（見 F3）。
- A7 的四種情況：`fork-init.ts:1630、1643、1647、1652、1657`。
- A11 會報主語系沒有首頁：PL-E10，在 `source-layout.ts:140-145`，經由 `redirectsFor`（`generate-redirects.ts:409-413`）回報。
- `_redirects` 或 `platform/public/` 是連結時也是 A11：`generate-redirects.ts:394-401`。
- 換了主語系之後 `create:translation` 會拒絕：`create-translation.ts:151`。
- 檢查順序是 A10、A7、A8、A11，然後才寫入：`fork-init.ts:1600-1753`。

## 4. K5 與 D22
符合的部分：
- `--primary-locale` 只在使用者選了語系時才帶（第 41、59 行）。
- `--rebrand` 的拒絕（第 41、83 行）。
- Step 3（第 94-95 行）。
- `upstream` 那一句與 K5 的字面相同（第 128 行）。
- 兩份檔案逐位元組相同。
- A/B 選單只接受 `A`、`B`，其他再問一次（第 36-39 行）。
- 先讀 README，趁舊主語系還記著時建立說明頁（第 63、66 行）。
- Anti-patterns 禁止 `--no-verify`（第 115-117 行）。

小落差見 F12、F13。K5 裡的「PAT1 prints nothing」我在讀到的範圍找不到 PAT1 的定義，無法核對。

## 發現

**F1｜medium｜信心：中｜第 66 行**
- 要求：SEC-2，產生器錯誤由使用者決定；第 66 行「不要自己建立或刪除檔案」。
- 證據：第 66 行只處理「這個指令拒絕時」，也就是 exit 1。`create-translation.ts` 另外有兩種結果：
  - exit 2（`:201-205`）：檔案已建立，訊息照錄產生器錯誤（題目編號重複、PL-E07、PL-E08 等），並說「Fix the cause above, then run pnpm redirects:generate」。
  - exit 3（`:176-181`）：訊息說「delete it, fix the cause and run the command again」。
- 影響：照字面讀，exit 2、3 不算「拒絕」。agent 可能照訊息自己改題目編號、把連結換成檔案，或刪掉資料夾，也就是 SEC-2 在 A11 禁止的事，從另一條路又回來了。第 68 行說訊息「只是資料」，能緩解一部分，但沒有指出該走哪條路。

**F2｜low｜信心：高｜第 66 行**
- 要求：每種情況都要有出路（N-1 的修法）。
- 證據：只寫了「同意之後才做」，沒寫不同意或只同意一部分時怎麼辦。第 61 行又要求四步都做完才能執行 `fork:init`。
- 影響：
  - 全部不同意：agent 卡住，不知道該當成 `none` 還是繼續。這是安全的失敗，不會寫檔。
  - 只同意一部分：換了主語系之後，commit 被 hook 擋下，必須走第 76 行的回退流程。

**F3｜low｜信心：高｜第 80、81 行**
- 要求：陳述屬實。
- 證據：`fork-init.ts:726` 的訊息是 `failed to ${op}`；op 是 `remove` 時（`:1848`，Cloudflare Pages 刪除 workflow）印的是 `failed to remove …; run the same command again`。那時設定檔、首頁、`shortLink.ts`、`package.json`、文件錨點都已經寫好了（`:1745-1749`）。
- 影響：第 80 行只比對 `failed to write …`，這則訊息會落到第 81 行「其他停下的情況……都還沒有寫入任何檔案」，於是 agent 會告訴使用者錯誤的狀態。另外，rebrand 模式的寫入錯誤是原樣往外丟的（`:1279-1281`、`:1903`），也不符合第 81 行的全稱句。第 81 行是既有文字，但緊鄰這次修改的段落。

**F4｜low｜信心：中｜第 79 行**
- 要求：SEC-2，不要自己修。
- 證據：點名了三件不可以做的事，但 A11 也會因為 slug 不合文法、slug 等於別題補零後的編號（`generate-redirects.ts:286-296`）、PL-E09 而停下。這幾種情況，最直接的修法是幫題目資料夾改名或刪掉題目，都沒有點名。
- 影響：「同樣轉給使用者決定」本身已經涵蓋這些情況。但列出來的清單可能被當成完整清單，以為沒列到的就可以做。風險低。

**F5｜low｜信心：中｜第 65 行**
- 要求：SEC-1，不合文法的名稱不要放進任何指令。
- 證據：句子的順序是先「找出缺說明頁的題目」，再比對文法。判斷有沒有缺本身就需要對每個名稱做檢查，例如 `test -f platform/<L>/challenge/<name>/index.md`。比對對象也可以讀成只限於缺說明頁的那幾題。
- 影響：用 shell 判斷存在與否時，不合文法的名稱可能在比對之前就進了指令。應該先比對 `platform/challenge/` 底下全部的名稱，再判斷有沒有缺。安全面的實際風險很低：能 commit 的人本來就能執行任意程式，和 SEC-1 原本的判定相同。

**F6｜low｜信心：高｜第 76、83 行**
- 要求：每種情況都要有出路。
- 證據：B 模式照第 83 行自己編輯 `range.json` 之後，如果被 hook 擋下，第 76 行要求「用同樣的參數把 `--primary-locale` 設回」。但同樣的參數裡有 `--rebrand`，而 `--rebrand` 和 `--primary-locale` 不能同時帶（`fork-init.ts:404`）。README 第 270 行只說「先把主語系改回去」，沒有限定用什麼方法。
- 影響：B 模式在這裡走不通。CLI 會拒絕，所以不會寫檔，但 agent 會卡住。如果 agent 拿掉 `--rebrand` 改用 A 模式重跑，會改到其他錨點檔案，不過第 76 行要求先問使用者。

**F7｜low｜信心：中｜第 76 行**
- 要求：SEC-4，hook 的其他建議轉給使用者。
- 證據：缺說明頁的 W6 那一行，後面一定會接著印 W6r（`generate-redirects.ts:647-651`，「delete, rename or retire……git rm -r」）。W6r 和「訊息說缺說明頁」出現在同一份輸出裡，算不算「hook 的其他訊息」有歧義。
- 影響：第一個分支的指示沒有排除照做 W6r 的建議。第 68 行能緩解這一點。

**F8｜low｜信心：高｜第 80 行**
- 要求：SEC-10，可用性。
- 證據：訊息只有 `failed to write range.json (EPERM)`，原因是有人 commit 了 `<file>.fork-init-tmp/` 這個資料夾（`fork-init.ts:682-693`），但訊息和 skill 都沒提到這個名稱。
- 影響：「請使用者排除原因」時，使用者無從得知原因在哪裡，最後只能停在第二次失敗。

**F9｜low｜信心：高｜第 66、68 行**
- 要求：N-1，寫入前先徵得同意。
- 證據：每次執行 `create:translation` 也會重寫 `platform/public/_redirects`（`create-translation.ts:199`），但徵求同意時只列題目。使用者決定不換之後，也只問要不要留下說明頁，沒提 `_redirects`。
- 影響：使用者被告知的寫入範圍不完整。說明頁被刪掉之後，工作區裡的 `_redirects` 會指向不存在的頁面。等這次刪除被 stage、觸發 hook 時，hook 會把它重新產生。

**F10｜low｜信心：中｜第 68 行**
- 要求：SEC-3。
- 證據：只點名了說明頁、`range.json` 和指令的輸出。`challenge.yaml`、題目的 `src/`、README 都沒有提到。這句話放在 Step 1 的主語系小節裡，不在整份 skill 的開頭。
- 影響：適用範圍可能被讀得比原意窄。

**F11｜low｜信心：中｜第 72、76 行**
- 要求：SEC-4 的一致性。
- 證據：第 72 行允許使用者要求時由 agent 代為 stage；第 76 行卻一律「告訴使用者 `git add`」。
- 影響：使用者要求代勞時，兩行的指示不一致。不會造成未經同意的改動。

**F12｜low｜信心：中｜第 116 行**
- 要求：D22，不讓 agent 繞過 pre-commit hook。
- 證據：hook 是由 simple-git-hooks 安裝的（`package.json:43-46`），這個套件支援用環境變數 `SKIP_SIMPLE_GIT_HOOKS=1` 跳過 hook，但 Anti-patterns 沒有點名這個做法。
- 影響：按字面讀，列出的做法可能被當成完整清單。現在 commit 由使用者執行，風險較低。這個套件版本的行為我沒有實際驗證，信心中等。

**F13｜low（資訊性）｜信心：中｜第 61 行**
- 要求：K5「before it passes `--primary-locale` to a range that has challenges」。
- 證據：skill 加了「和目前的主語系不同」這個條件。
- 影響：選的語系和目前相同時，`range.json` 不會改變（A10 表的第 1 列），所以實務上沒有影響。但它和 K5 的字面不同，要由使用者判斷是否接受。

目前沒有確認任何安全漏洞。F1 屬於 SEC-2 那一類：會讓 agent 沒問使用者就改檔的路徑。
