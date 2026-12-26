# T-0085 第 6 階段 code review

2026-12-27，兩個獨立的 `harness-reviewer`（claude-opus-5-5，effort high）各審一軸，範圍 `f2fc36f..e167761`。以下是原文，只把本機 worktree 的絕對路徑改成相對路徑；行號都指 `e167761`。處置在票 T-0085 的 Comments。

---

## T-0085 第 6 階段 code review：Standards 軸

審查範圍：f2fc36f..e1677611 的 full.diff，共 13 個檔案。工作樹乾淨，沒有未追蹤檔，packet 的範圍完整。行號都以 HEAD e1677611 為準。

結論：程式本身和 spec 的 Canonical strings 一致，測試都走公開 seam（`run(['upgrade', …])`）。主要問題集中在兩處：票的紀錄可重現性不足，以及 README 一句話與事實不符。沒有 high 等級的發現。

---

### 一、違反成文標準

**S1. 票的 Comments 有好幾條「已驗證」的說法，沒附可重現的指令或釘住 commit 的 path:line**
- 位置：`.proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md:183-229`、`:293-311`、`:321`、`:278`
- 規則：`docs/agents/workflow.md:118-121`「Ticket records」：每個說某件事已驗證的地方，都要附重現指令，或釘住某個 commit 的 `path:line`。
- 證據：
  - `:183`：「階段 1」的實際輸出只描述做法（暫存區、`run()`、暫時 commit `881f556`），沒有腳本或指令。暫時 commit 不在 repo 裡，無法重現。
  - `:227-229`：「另外三次執行」做了三個結論（產生器可以消掉衝突、乾淨合併與產生器輸出逐位元組相同、U4 現在就會過），都沒有指令。
  - `:293`：13 個 mutation 只寫「用 Python 套用」，沒有記下替換的內容或腳本，所以 `:295-309` 的「實際轉紅」表無法重做。
  - `:321`：「根目錄只跑讀 README、GLOSSARY 或 `messages.mjs` 的 9 個檔案，2911 通過」沒有列出是哪 9 個檔案，也沒有指令；create-wxl 1266 通過同樣沒附指令。
  - `:278`：「brief 說會失敗的『on win32, finds git.exe …』在這台機器通過」沒有指令。
  - `:238`：F7 的處置引用「0006 U17 的 M12 fixture 也是這樣依賴 git」，沒有 path。
- 影響：第 6 到 8 階段與 user 無法重做驗證，紀錄就只是說說而已。其中 mutation 表是 OQ-009 決定用來「取代 coverage 數字」的證據，影響最大。
- 信心：高。嚴重度：medium。
- 建議：每個 MU 補上替換前後的片段（或腳本路徑與內容）；套件結果補上 `pnpm --dir create-wxl test`，以及根目錄那 9 個檔案的 vitest 指令；階段 1 的模擬補上能重做的步驟，或明說這段無法重現。

**S2. M-n 處置表的 path:line 沒有寫明是哪個 commit 的行號**
- 位置：`T-0085…md:255`、`:258`、`:261`
- 規則：同 S1，`workflow.md:118-121`。
- 證據：`create-wxl/src/upgrade.mjs:716` 在 HEAD 已經是 `:719`（`crossing: baseMove.legacy`）；`merge-plan.mjs:391-396` 和 `traceability.md:509` 也沒寫 commit。段首（`:251`）只說審查者讀的是 `8b383a4`，沒說作者對照程式時用的是哪個 commit。M-3、M-5、M-6 則連 path:line 都沒有。
- 影響：讀者會把舊行號當成現在的位置。
- 信心：中。嚴重度：low。
- 建議：在表頭或每格寫明「於 `f2fc36f`」。

**S3. Test plan 段落裡留著與後文矛盾的「Not approved yet」**
- 位置：`T-0085…md:44-45`，對照 `:47-48`
- 規則：`workflow.md:102`、`:127`（test plan 核准是進 loop 的 gate），以及 `issue-tracker.md` 對票的狀態要只有一份真相的精神。
- 證據：`:44` 寫「**Not approved yet**: no test and no product code is written until…」，`:47` 接著寫「**Settled (2026-12-27)**」。
- 影響：快速讀票的人會以為 test plan 還沒定案，程式卻已經寫了。
- 信心：高。嚴重度：medium。
- 建議：刪掉或改寫 `:44-45` 的那句，只保留定案的紀錄。

**S4. 以常設授權定案 test plan，紀錄沒說是哪一份授權、有沒有點名 T-0085**
- 位置：`T-0085…md:47-48`、`:272`
- 規則：`workflow.md:123-125`：常設授權只涵蓋它點名的票。另見 `AGENTS.md` Hard rule 2（test plan 由 user 核准）。
- 證據：`:272` 寫「依使用者的常設授權定案。使用者沒有親自看過 test plan」，沒有授權的日期或出處。`:179` 拆票時有引用「2026-11-15、2026-12-26 的常設授權」，這裡沒有。
- 影響：無法從票本身確認這份授權涵蓋了這張票的 test plan。
- 信心：中。嚴重度：low。
- 建議：補上授權的日期與出處，並說明它點名了 T-0085 或整個 epic 0011。

**S5. D13、D14 的確認和刪除 worktree 綁在同一個問題裡，user 只答了一句**
- 位置：`T-0085…md:273`
- 規則：`workflow.md:123-125`：新的 D 編號要先給 user 一份簡短的決定摘要，確認後才實作。
- 證據：user 只回了一句「都照建議並刪除」，同時回答五個項目（含刪除 `frosty-merkle-0a3de1` worktree）。D13、D14 這一項的內容是「D13、D14 照 spec（T-0085）」加上代價說明，由 master 轉述。
- 影響：形式上有確認，但摘要很薄，又和雜務綁在一起；user 是否實際讀過 D13、D14 的內容，紀錄證明不了。這是判斷題，交給 user 裁定。
- 信心：低。嚴重度：low。
- 建議：在紀錄裡附上 master 當時給 user 的 D13、D14 摘要原文，或請 user 單獨確認一次。

**S6. README 說「That code needs the create-wxl release after 4.0.0」，與事實不符**
- 位置：`README.en.md:254`、`README.md:244`
- 規則：交辦要求 README 要屬實。C12 要求的是「需要 4.0.0 之後的發布版」這個行為說明，不是「錯誤碼本身要新版才有」。
- 證據：UP-E04 在 4.0.0 就有了（`f2fc36f` 的 `messages.mjs:277-279`，沒有 `range.json` 時就會印）。要新版才會改的，是「`range.json` 沒有 `upstream` 時印 UP-E04 而不是 UP-E06」這個行為。同一份 README 的 `README.en.md:281` 寫的是「(this needs …)」，指行為，是對的。
- 影響：老師在 4.0.0 遇到 UP-E06 時，可能誤以為 UP-E04 這個錯誤碼不存在，或誤判自己的版本。
- 信心：中高。嚴重度：medium。
- 建議：改成「This needs the create-wxl release after 4.0.0; 4.0.0 stops with UP-E06 (`upstream`) instead」。中文版同步：「這個行為需要 4.0.0 之後的發布版」。

**S7. 中英 README 那句 `--from` 提示的強度不一樣，中文版那句也不完全屬實**
- 位置：`README.md:232`，對照 `README.en.md:240-242`
- 規則：交辦要求兩份 README 說同一件事且屬實（`docs/agents/language.md:16`：`README.en.md` 是對照版）。
- 證據：
  - 英文是「such as a range not made with `npm create wxl`」，只是舉例。
  - 中文是「不是由 `npm create wxl` 建立的靶場就是這樣」，是全稱斷言。
  - 但 fork 第一次用 `--from` 升級後，`range.json` 就會有 `upstream`（`upgrade-move-record.test.mjs:26`，U93 (a)），之後就不屬於這種情況了。
- 影響：中文讀者可能以為 fork 每次升級都得帶 `--from`。
- 信心：中。嚴重度：low。
- 建議：改成「例如不是由 `npm create wxl` 建立的靶場」。

**S8. C10 的 prose audit 只跑了 README.md，沒涵蓋本票改到的其他繁中文件**
- 位置：`T-0085…md:289`；test plan C10 列；`.proj.specs/0011-choosing-the-primary-locale/traceability.md:507`
- 規則：`traceability.md:507`，C10 是「every changed Traditional Chinese document」。
- 證據：本票新增 `review/test-plan-T-0085-challenge.md`（全繁中），票的 Comments 也大量是繁中，但紀錄只有 README 的 audit 結果。
- 影響：S9 的用語問題沒被 audit 的範圍涵蓋。
- 信心：中（C10 的原意可能只指對外文件）。嚴重度：low。
- 建議：對 challenge 紀錄和票也跑一次 `python3 scripts/prose-audit/run.py`，或在票上寫明 C10 為什麼不涵蓋它們。

**S9. challenge 紀錄有大陸用語偏向的詞和不通順的句子**
- 位置：`.proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0085-challenge.md:73`、`:91`、`:129`
- 規則：`AGENTS.md`「Language」（Correct inconsistent source wording before presenting it）；`docs/agents/language.md:22-31`。
- 證據：
  - `:73`：「plan 說它『需不用編』正確」，句子不通，原意應是「不需要改」。
  - `:91`、`:129`：「顯式標記」偏大陸用法，台灣習慣說「明確的標記」。
  - 檔頭宣稱這是原文、只改了路徑，和「呈現前要修正用語」這條規則互相衝突。
- 信心：中。嚴重度：low。
- 建議：修正用語，並在檔頭說明除了路徑也修了用語；或者維持原文，但把這個例外記下來。

**S10. TDD 的循環 2 實際是三個測試一起紅、再一次實作，和 F15「採用」的處置不符**
- 位置：`T-0085…md:241`（F15 寫「採用：拆成三步」）、`:283`（循環 2 一次 6 個失敗）；test plan 的 Cycles 第 2 點
- 規則：`AGENTS.md` Hard rule 2 與 `workflow.md:108-111`（one seam, one failing test, one minimal implementation）。
- 證據：6 個失敗 = U2 表的 4 個 + U143 的 1 個 + (n) 的 1 個，表示三組測試都在實作前寫好。Cycles 自己也寫明「Those two are run red on the unchanged code before the step's implementation」。
- 影響：處置表寫「採用」，實質上沒有採用，紀錄讀起來像已經處理了。
- 信心：中。嚴重度：low。
- 建議：把 F15 的處置改成「部分採用：三組同一個實作，先全部紅、再一起綠」，並寫明理由。

**S11. 票的紀錄用了和 GLOSSARY 或 pipeline 撞名的詞**
- 位置：`T-0085…md:278`（「brief 說會失敗的…」）、`:181`（「階段 1」）、`:183`（「在暫存區用 `run()`」）
- 規則：`AGENTS.md`「Read GLOSSARY.md before naming anything in … a document」；`GLOSSARY.md:423`（brief page 說明頁）。
- 證據：
  - 「brief」在 GLOSSARY 指題目的說明頁，這裡指 master 交辦給 sub 的工作說明。
  - 「階段 1」和 pipeline 的「第 1 階段」（grilling）撞名，實際應是 `/implement` 的第 1 步。
  - 「暫存區」在 git 語境是 staging area，這裡指的是暫存資料夾。
- 信心：中。嚴重度：low。
- 建議：分別改成「master 的交辦說明」「動工前的觀察」「暫存資料夾」。

---

### 二、smell 與判斷

**J1. 註解與實際判斷的路徑不一致（Mysterious Name 類）**
- 位置：`create-wxl/src/upgrade-report.mjs:9-10`、`:66-67`
- 片段：「the line on a `_redirects` that merge row M12 handled」
- 證據：程式只認 `platform/public/_redirects`（`:105` 的 `REDIRECTS_PATH`）。根目錄的 `_redirects` 走 M12 不會印這一行，MU4 與 U7 (k) 就是在釘這件事。
- 影響：讀註解的人可能以為任何 `_redirects` 都算。
- 信心：高。嚴重度：low。
- 建議：註解改寫成 `platform/public/_redirects`。

**J2. `REDIRECTS_PATH` 的 docstring 對檔案內容描述不完整**
- 位置：`create-wxl/src/upgrade-report.mjs:15`
- 片段：「The short-link rules `pnpm redirects:generate` writes」
- 證據：`scripts/generate-redirects.ts:232` 另有 `OLD_ADDRESS_SECTION`，也就是舊網址的轉址規則，不只短連結。
- 信心：中。嚴重度：low。
- 建議：改成「The redirect rules (short links and old addresses) `pnpm redirects:generate` writes」。

**J3. op 的新鍵名 `merged` 太泛（Mysterious Name）**
- 位置：`create-wxl/src/merge-plan.mjs:586`、docstring `:392-393`
- 片段：`report: outcome.report, merged: true`
- 證據：所有 op 概念上都是合併的產物。這個鍵實際的意思是「這筆寫入來自 M12 三方合併」，docstring 也必須另外解釋。
- 影響：日後讀 ops 的人容易誤用。
- 信心：中。嚴重度：low。
- 建議：考慮改名為 `threeWay`，或 `row: 'M12'`。

**J4. 一句註解斷行斷得很突兀**
- 位置：`create-wxl/src/upgrade.mjs:260-262`
- 片段：「is UP-E04, not a bug. Full J1/J3/J4/J5」之後換行，接「// validation of the no-`--from` path」
- 影響：只影響可讀性。
- 信心：高。嚴重度：low。
- 建議：重新排版這段。

**J5. 測試 helper 在 R3 行格式不符時會直接拋錯，而不是給出斷言失敗**
- 位置：`create-wxl/test/upgrade-redirects-line.test.mjs:56`（`attentionOf`）
- 片段：`/ ("[^"]*")$/.exec(line)[1]`
- 證據：
  - UP-A12 行沒有路徑：`exec` 回傳 null，會丟 TypeError，而不是清楚的斷言失敗。
  - UP-A16 行最後一個 JSON 值是 key，會被當成路徑。
- 影響：日後 fixture 變了，紅燈的理由會很難讀，看不出是哪裡不對。
- 信心：中。嚴重度：low。
- 建議：對不符合格式的行回傳原字串，或先只篩出符合格式的行。

**J6. 測試的 `.gitignore` 依賴 helper 內部的預設值（隱性耦合）**
- 位置：`create-wxl/test/upgrade-redirects-line.test.mjs:138`
- 片段：`extra: { '.gitignore': `*.local\n/${P}\n` }`
- 證據：這行等於整份覆寫，複製了 `helpers/upgrade-fixtures.mjs:355` 的 `'*.local\n'`。test plan 寫的是在原本的 `.gitignore`「加上」一行。
- 影響：helper 的預設改了以後，這裡會悄悄少掉規則，`scratch.local` 可能變成未追蹤檔，讓步驟 4 失敗，紅燈的理由也會很難讀。
- 信心：中。嚴重度：low。
- 建議：讀出原檔再附加一行，或從 helper 匯出這個常數。

**J7. U7 的 docstring 沒說明全部參數**
- 位置：`create-wxl/test/upgrade-redirects-line.test.mjs:119-120`
- 證據：只說明了 `o`、`b`、`t`、`after`、`r2`、`r3`；`other`、`extra`、`tracked`、`prepare` 都沒寫。
- 信心：高。嚴重度：low。

**J8. RO2 的註解看不懂（Mysterious Name）**
- 位置：`create-wxl/test/upgrade-redirects-line.test.mjs:22`
- 片段：「the range opens other pages from the rules upstream adds beside」
- 證據：實際內容是：靶場改了 001、002 的目標，並刪掉最後的空行與規則；上游在 002 之後插入 003，兩邊的改動相交。
- 建議：改成「the range edits rules 001-002 and drops the last rule; upstream inserts 003 right after 002」。
- 信心：中。嚴重度：low。

**J9. 相同的字面值散在多個測試檔（Duplicated Code）**
- 位置：`create-wxl/test/upgrade-base.test.mjs:373-376`、`upgrade-move-record.test.mjs:50-52`、`upgrade-redirects-line.test.mjs:26-50`、`:195-198`
- 證據：UP-E04 的英文全文出現兩次；R4 的固定行和 CROSSING 行與 0006、0010 的測試重複。
- 判斷：test plan 的 Conventions 規定每段期望訊息都要從 Canonical strings 照抄、不得呼叫 `messages.mjs` 產生，所以重複是刻意的。這裡只記錄維護成本，不建議合併。
- 信心：高。嚴重度：low。

**J10. 中英文三元判斷的寫法又多一處（Repeated Switches）**
- 位置：`create-wxl/src/upgrade-report.mjs:106-110`
- 判斷：沿用既有慣例，只記錄。
- 信心：中。嚴重度：low。

**J11. 測試檔的檔頭沒跟著更新**
- 位置：`create-wxl/test/upgrade-move-record.test.mjs:1-2`
- 證據：檔頭還是「T-0081 criterion 6: range.json of a run that is not crossing」。本票加入了 0011 U4，而 U143 本來就是跨版面（LB→NT）。
- 信心：中。嚴重度：low。
- 建議：檔頭補上 0011 U2 與 U4。

**J12. 決定紀錄裡夾了無關的本機 worktree 名稱**
- 位置：`.proj.specs/OPEN-QUESTIONS.md:409-410`、`T-0085…md:273`
- 證據：`frosty-merkle-0a3de1` 是本機暫時的 worktree 名稱，與 OQ-009 無關，卻寫進了會 commit 的紀錄。
- 判斷：不是 OQ-010 所指的絕對路徑，只是雜訊。
- 信心：中。嚴重度：low。

**J13. OQ-009 的 Update 標題格式和同檔其他條不一致**
- 位置：`.proj.specs/OPEN-QUESTIONS.md:406`
- 證據：同檔其他 Update 都寫「**Update on <日期> (epic NNNN).**」（例如 `:733`、`:822`），這條沒有加 `(epic 0011)`。
- 信心：高。嚴重度：low。

**J14. AC-16 已勾選，但它依賴的 C5 文件列要到第 6 階段才閱讀**
- 位置：`T-0085…md:35`
- 證據：寫的是「[x] AC-16: C5 (closed by T-0088)」，而 test plan 的 C5 列寫明「Read at stage 6」。
- 判斷：`workflow.md:132-133` 允許實作者勾選自己認為已達成的 AC；只是在閱讀之前就勾，和「closed by T-0088」的說法放在一起，容易讓人以為已經驗證過。
- 信心：低。嚴重度：low。

---

### 三、檢查過、沒有問題的項目

- **D14 的判斷**（`upgrade.mjs:284-293`）：先處理 J1/J3 的 token，再處理缺檔或沒有自有 `upstream` 鍵，接著是 J4。順序改了，但 `readRangeJson` 在缺檔時不帶 token，結果等價。`--from` 分支沒有被動到。
- **程式註解屬實**：`upgrade.mjs:288-289` 與 `:294`；`merge-plan.mjs:392-393`（M12 一定是 o、b、t 都在、文字檔、不是 lockfile、兩邊改得不同，與 `classify` 一致）；`upgrade-report.mjs` 的「six conditional lines」（兩條 redirects 行互斥，所以最多同時出現五行）。
- **文字一致**：UP-E04 與新 R4 行的中英文都和 `traceability.md:213-214` 逐字相同；中文用語是台灣慣用。
- **測試**：
  - 全部走公開 seam `run(['upgrade', …])`，git 是真的，沒有 mock 內部協作者。
  - 期望值都是獨立的字面值，不是重算出來的（不是 tautological test）。
  - U7 先在 `prepare` 裡檢查 fixture 確實是案例說的樣子，回應了 F1。
  - 每列都有對應的 mutation 能讓它變紅，紀錄的數量自洽：U5 3、U6 2、U7 13、U8 4，循環 6 共 18 個、循環 7 共 22 個。
- **Windows 與 Linux CI**：
  - 需要 symlink 的 (l) 在 win32 跳過，與既有慣例一致。
  - 路徑都用 `join(...P.split('/'))` 組合。
  - fixture 都寫 LF，merge-file 也帶 `core.autocrlf=false`。
  - 根目錄的 `_redirects` 與 `platform/public/_redirects` 不會因大小寫撞名。
  - 不依賴各作業系統特有的錯誤碼，只用 ENOENT，兩個平台一致。
  - `HOME` 是隔離的。
- **README**：兩份都有新 bullet，「兩行不會同時出現」與程式的 `!crossing` 一致；C11 要求 README 不再出現 UP-E06，`git grep` 實測為空；C12 的「發布版」說明兩邊都有。另一處「until epic 0011」（`README.en.md:251`）依票的切分屬於後續票，不是本票遺漏。
- **票的紀錄與 diff 一致**：
  - `status: review` 符合第 6 階段的進場條件。
  - Corrections 列出「會變不實的註解」，四處都改了。
  - 本 epic 沒有其他票提到 `merge-plan.mjs`（已 grep）。
  - 沒有改動 `platform/` 底下的任何頁面（D23）。
  - 兩張表的欄位都符合 workflow 的格式。
  - test plan 共 19 列、13 個 mutation，數量正確。
- **命名與 GLOSSARY**：UP-E04 的文字「沒有記下從哪一版上游建立」與 GLOSSARY 的「上游」「設定紀錄」詞條一致，沒有新造詞，所以不需要更新 GLOSSARY。
- **commit 主旨**：都有 gitmoji 加 type，用台灣繁中，符合 `CONTRIBUTE.md` 的 Commit conventions。
- **新的紀錄檔**：命名（`review/test-plan-T-0085-challenge.md`）沿用 `review/<類別>-T-NNNN.md` 的慣例，路徑沒有本機絕對路徑。

相關檔案：
- .proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md
- README.md
- README.en.md
- create-wxl/src/upgrade-report.mjs
- create-wxl/src/merge-plan.mjs
- create-wxl/src/upgrade.mjs
- create-wxl/test/upgrade-redirects-line.test.mjs
- create-wxl/test/upgrade-move-record.test.mjs
- .proj.specs/0011-choosing-the-primary-locale/review/test-plan-T-0085-challenge.md
- .proj.specs/OPEN-QUESTIONS.md

---

## T-0085 第 6 階段 code review：Spec 軸

**結論：** 沒有 high 或 medium 的發現。D13、D14 的行為都實作了，也都有測試證明。兩段標準字串（UP-E04 與新的 R4 行）在程式與測試裡和 `traceability.md`「Canonical strings」逐字相同，中英文、全形半形標點都一致；我用 Grep 拿整句比對，三個檔都命中。J1、J3 先於 UP-E04，再接 J4、J5、D15，先後維持。test plan 第 3 稿的 19 列和 13 個 U7 案例都在測試裡，斷言也和計畫寫的一致。發現共 15 項，都是 low；另有 7 項 spec 勘誤。

**範圍：** 依審查包，base 與 merge-base 是 `f2fc36f`，HEAD 是 `e167761`，工作樹乾淨、沒有未追蹤檔，manifest 列了 13 個檔案。我沒有執行測試，計數是用紀錄與 diff 推算核對的。

---

### 發現

**F1｜README.md:232 對照 README.en.md:240-242｜low｜信心：中**
- **依據：** C5「the note about a range without `range.json` also covers one without `upstream`」；中英 README 的說法要一致。
- **證據：** 英文寫「such as a range not made with `npm create wxl`」，只是舉例。中文寫「不是由 `npm create wxl` 建立的靶場就是這樣。」，變成全稱判斷。
- **影響：** 中文的說法不完全屬實。例如 fork 別人用 create-wxl 建的靶場，就帶著含 `upstream` 的 `range.json`。兩語也因此不同步。
- **建議：** 改成「例如不是由 `npm create wxl` 建立的靶場」。

**F2｜README.en.md:254、281；README.md:244、271｜low｜信心：中**
- **依據：** C12「say that they need the create-wxl release after 4.0.0, because both commands take the published version」。
- **證據：** 這四處寫的是「because the command runs the published version」／「因為這個指令執行的是已發布的版本」，是單數，只講 `pnpm range:upgrade`。只有 :228／:221 照 C12 寫出兩個指令。
- **影響：** 意思沒錯，但和 C12 的字面不同。這幾句只提一個指令，所以單數也說得通，可能是 spec 的寫法要放寬（見勘誤 E4）。
- **建議：** 請使用者決定接受單數，或補上 `npx create-wxl@latest`。

**F3｜README.en.md:254、README.md:244｜low｜信心：中**
- **依據：** C2「the `upstream` sentence stays and names UP-E04」，加上 C12。
- **證據：** 「That code needs the create-wxl release after 4.0.0」／「這個錯誤碼需要 create-wxl 4.0.0 之後的發布版」。但 UP-E04 這個錯誤碼 4.0.0 就有，只是當時只用在沒有 `range.json` 的情況；`range.json` 缺 `upstream` 時，4.0.0 印的是 UP-E06。
- **影響：** 讀者可能以為 4.0.0 根本沒有 UP-E04。
- **建議：** 改成「This needs…」／「這個行為需要…」。

**F4｜README.en.md:227-228、README.md:220-221｜low｜信心：中**
- **依據：** C5「a conflict in `platform/public/_redirects` is settled by `pnpm redirects:generate`, not by hand」。這是不分是否跨版面的通則。
- **證據：** 「do not merge it by hand」只寫在不跨版面那一點（:228）。跨版面那一點（:227）只叫老師執行 `pnpm redirects:generate`，沒說不要手動合併衝突標記，也沒說要等其他衝突處理完。
- **影響：** 跨版面升級、`_redirects` 又有衝突時，README 沒明說不要手動合併。
- **建議：** 在 :227 補半句，或在 C5 那一點寫明這個原則不分是否跨版面。

**F5｜README.en.md:228、README.md:221｜low｜信心：中**
- **依據：** D13「When 0006's merge row M12 handled …」。
- **證據：** README 寫成「both you and upstream changed … differently」。下面兩類情況也符合這句話，實作卻不印這行：
  - M9：base 沒有這個檔、兩邊不同，U7 (g)。
  - M11（二進位）與前置檢查 P-3、P-5 等：U7 (j)(l)(m)。
- **影響：** 這些多是極端情況。README 沿用了 D13 括號裡的簡述，也受到 spec 用語的影響（勘誤 E3）。
- **建議：** 可以不改；要精確的話可補「three-way merge」之類的限定。

**F6｜README.en.md:254、281；README.md:244、271｜low｜信心：高｜既有問題**
- **依據：** UP-E04 的標準字串「pass --from <version> or --from <commit>」。
- **證據：** README 只寫 `--from <version>`。
- **影響：** README 的說法比錯誤訊息窄，算不上不實。
- **建議：** 可一併補上 `--from <commit>`，交使用者決定。

**F7｜create-wxl/test/upgrade-redirects-line.test.mjs:581-594｜low｜信心：高**
- **依據：** U8「a crossing run in which M12 also handled `_redirects`」。
- **證據：** 三個案例中，`clean`／`en`／`RO1` 只斷言 D120 那一行獨自出現，而且 `attention` 是 `[]`。它沒有證明這個 fixture 真的走到 M12，例如沒斷言 `P` 等於合併後的文字。跨版面的執行本來就會印 D120，所以就算 fixture 建錯了，這個案例照樣會過。兩個衝突案例靠 UP-A1 證明有走到 M12；「沒有搬家」的案例有斷言 `MERGED`。
- **影響：** 這個案例自己無法作證，只能靠 MU6（四個案例都轉紅）間接證明。
- **建議：** 加一行 `expect(await textAt(fixture, P)).not.toContain('<<<<<<<')`，或斷言內容同時有兩邊新增的規則。

**F8｜create-wxl/test/upgrade-redirects-line.test.mjs:1-4｜low｜信心：中**
- **依據：** 計畫 Conventions：「Every expected message is a literal copied from `traceability.md` "Canonical strings"」。
- **證據：** 檔頭說每一行期望值都抄自 0011 的 Canonical strings，或 0006、0010。但下列字面值不在任何 spec 裡，只出現在 T-0027、T-0081 的票與 0010 的第 8 階段紀錄（0010 traceability 只有 status、resolve 兩行英文）：
  - `R4: run pnpm install`
  - D16 那一行
  - 中文的固定 R4 行
- **影響：** 註解的出處說得不精確，行為不受影響。
- **建議：** 改成「from 0006 and 0010 and their tickets」。

**F9｜T-0085 票:44｜low｜信心：高**
- **依據：** 紀錄要與事實一致。
- **證據：** 第 44 行還寫著「**Not approved yet**: no test and no product code is written until …」，下一段（:47）卻已經「Settled (2026-12-27)」。
- **影響：** 留下過期的狀態句。
- **建議：** 刪掉，或改成過去式。

**F10｜T-0085 票:35｜low｜信心：中**
- **依據：** 計畫的 C5、C2、C11、C12 列寫「Read at stage 6」。
- **證據：** 第 5 階段就勾了「[x] AC-16: C5」，但計畫說 C5 要到第 6 階段讀過才算驗證；F1、F4 是 C5 範圍內的發現。
- **影響：** 驗收勾得比驗證早。
- **建議：** 等第 6 階段的處置完成再勾，或註明「stage 6 讀過」。

**F11｜T-0085 票:17 對照票:89、README.en.md:254、README.md:244｜low｜信心：中**
- **依據：** tickets.md 的「C12 | T-0087 | T-0085's own sentences」，以及 C12 的「C1, C2, C5 and C11」。
- **證據：** Context 寫「C12's note where C5 and C11 need it」，但計畫的 C12 列（「the three rows above」）與 README 都在 C2 的 `upstream` 那一句也加了 C12 的註記。
- **影響：** 實作照 spec 做是對的；是 Context 那句寫窄了。
- **建議：** Context 改成「where C2, C5 and C11 need it」。

**F12｜T-0085 票:285-287｜low｜信心：中**
- **依據：** 紀錄的數字要可以重現。
- **證據：** 循環 2 寫「三個檔案 65 個全過」，循環 3 卻是「56 個全過」：加了測試，數字反而變小。我反推，循環 3 只跑了 upgrade-base（40）與 upgrade-move-record（16），但紀錄沒寫跑了哪些檔案。循環 4 寫「2 個全過；搬家案例一開始就過」，實際應是 3 個測試，計數方式沒交代。
  - 整體總數對得上：1234 加上新增的 32 等於 1266（U1/U2 +5、U3 +3、(n) +1、U4 +1、redirects-line +22）。
- **建議：** 每個循環註明跑了哪些檔案。

**F13｜.proj.specs/OPEN-QUESTIONS.md:403 起（OQ-009 更新）｜low｜信心：中**
- **依據：** 是否超出範圍；票的「Files」沒有列這個檔。
- **證據：** 新增了使用者對 OQ-009 的決定。內文也帶著一個本機 worktree 名稱 `frosty-merkle-0a3de1`。
- **影響：** 這是紀錄性質的變更，理由在票:274，不影響行為。
- **建議：** 在票的「Corrections to this ticket's "Files"」補上這個檔；worktree 名稱是否留在 commit 進去的文件裡，交使用者決定。

**F14｜create-wxl/test/upgrade-ignored-record.test.mjs:174｜low｜信心：高｜外觀問題**
- **證據：** 新案例編為 (n)，卻放在 (j) 與 (k) 之間，檔案裡另有 (m) 在更前面。
- **影響：** 只影響可讀性。
- **建議：** 移到檔尾，或照原來的順序放。

**F15｜T-0085 票:166-169（Stage 8）｜low｜信心：中｜提醒**
- **證據：** 票上承諾新的 R4 行在真實環境做不到，改用「the local run in Comments, repeated on the finished code」。目前的 Comments 還沒有完成後程式碼上的重跑紀錄。
- **影響：** 現在不構成問題，但要帶到第 8 階段。
- **建議：** 第 8 階段補上，並標明這是本機驗證。

---

### 已確認沒有問題的項目（無發現）

- **D14：**
  - `upgrade.mjs:283-293` 的順序是 J1（not-a-file）、J3（not-json／not-object），然後才看沒有檔案或沒有自己的 `upstream` key，接著 J4、J5、D15。
  - `readRangeJson` 只會回 absent、token、value 三者之一，所以把 absent 的判斷移到 token 之後，不改變結果。
  - `hasOwnProperty` 讓 `{"Upstream":…}` 或 `__proto__` 都算缺 key，這符合 D14 的「own」。
  - 帶 `--from` 時不檢查缺 `upstream`（U4，MU2）。
- **D13：**
  - `merge-plan.mjs:586` 只替 M12 的寫入（乾淨或衝突）標上 `merged: true`。
  - `upgrade-report.mjs:105` 的條件是 `!crossing` 而且有 merged 的 op，路徑等於 `platform/public/_redirects`；行的位置在 `pnpm install` 之後、`build and test` 之前。
  - `crossing` 是 `baseMove.legacy`（upgrade.mjs:719）。
  - 另外檢查過：父目錄檢查丟棄 `P` 的寫入在 M12 下到不了，因為 o 存在就表示父目錄是資料夾；layout-move 排除 `platform/public/`，所以 `P` 不會變成被搬的內容；其他 src 沒有地方讀 `merged`。
- **註解：** `upgrade.mjs` 第 5 步、`upgrade-report.mjs` 的「six」（兩處）、`merge-plan.mjs` 的 docstring、upgrade-base 的檔頭，都已更新。src 與 test 裡沒有殘留舊的 UP-E04 文字或「until epic 0011」；README 裡 UP-E06 已經不見。
- **D23：** diff 沒有動 `platform/` 底下的檔案。

---

### Spec 勘誤（不在這張票可改的範圍）

- **E1｜0011 traceability「Overridden contracts」:341**
  - 0006 的 UP-E04 那列寫著訊息「also names … that a range made with create-wxl has `range.json`」，新的標準字串已經拿掉這半句。
  - 覆寫列只寫了 Was／Now 的觸發條件，沒寫明這半句也一起取消。
  - 嚴重度 low，信心中。
- **E2｜U2 與 U3 的 `{}`**
  - U2 的 `{}` 指整個檔案，U3 的 `{}` 指 `upstream` 的值，同一個寫法有兩種意思。
  - 實作的解讀是對的，但 spec 容易讓人誤讀。
  - low。
- **E3｜D13 的括號「(both sides changed it, differently)」**
  - 把 M12 簡述成「兩邊都改、而且不同」，但 M9 與 M11 也符合這句話。
  - README 沿用了這個說法（F5）。
  - low。
- **E4｜C12 的「because both commands take the published version」**
  - 用在只提一個指令的句子不通順（F2）。
  - low。
- **E5｜V4 的 `npx --yes <tarball> upgrade`**
  - docs/agents/platform-notes.md:68-69 記載 npm 11 這樣執行會 exit 126，應該用 `npx --yes --package <tarball> create-wxl upgrade`。
  - 票:166 已經自己改用正確的寫法，但 spec 的文字沒改。
  - low，信心高。
- **E6｜0010 D120 那一行（D13 決定保留）**
  - 跨版面又有衝突時，這行沒有新行裡「其他衝突處理完再執行」「不要手動合併」的提醒。
  - 這是 D13 的設計選擇，記下來供使用者判斷。
  - low。
- **E7｜U7 的輸入欄**
  - 只列出 M4、M7、M8、M9，沒有提 M5、M6、M11 與前置檢查。
  - 計畫已依 D13 的「when M12 handled」補齊，spec 本身可以寫得更完整。
  - low。

---

### 逐列結論

| 列 | 結論 |
|---|---|
| U1 | 通過。stderr 整行比對中英兩語，stdout 為空，exit 1，沒有下載，NW（upgrade-base:378-405） |
| U2 | 通過。`{"primaryLocale":"en"}`、`{}` × 兩語；U143 改寫（move-record:47-59）；D15 之前的 (n) 案例 |
| U3 | 通過。`null`、`5`、`[]` 的 token 是 `upstream`，`{}` 的 token 是 `upstream.repository`；既有 11 個 J4 案例保留 |
| U4 | 通過。`range.json` 的位元組是 `upstream` 在前、`primaryLocale` 不變；porcelain 為 ` M range.json` |
| U5 | 通過。中英兩語的 R4 完整清單與順序；搬家但不跨版面的案例 |
| U6 | 通過。UP-A1 指名 `P`，有衝突標記；R4 完整清單包含 D16 那一行 |
| U7 | 通過。13 個案例都在，先檢查 fixture，各自的證據都和計畫一致；(l) 在 win32 略過，計畫有寫 |
| U8 | 通過。4 個案例；F7 指出乾淨案例缺少自己的證據 |
| C2（`upstream` 那一句） | 通過，有 F3 |
| C5 | 大致通過；F1、F4、F5 |
| C10 | 依紀錄 0 個 blocking（未重跑）；計畫只對 README.md 跑 |
| C11（UP-E06 那一句） | 通過：改成 UP-E04，拿掉「until epic 0011」 |
| C12（本票的句子） | 大致通過；F2 |
| D13 | 實作與測試相符 |
| D14 | 實作與測試相符 |
| D23 | 通過 |
| 契約：0006 J1-J5、D15 先後 | 維持 |
| 契約：0006 U07、U10、0010 U143 | 依 0011 的覆寫改寫，正確 |
| 契約：0006 U26、U72、U76、U67 | 測試檔沒動；MU4 讓 U26 轉紅，所以 U26 也是反證 |
| 契約：0010 D120、U138 | D120 的文字不變，只在跨版面時出現；U138 的測試沒動 |
| 契約：文件（upstream-config、sentence-map） | 檔案沒動；依紀錄全綠（未重跑） |

本報告依據的檔案（絕對路徑）：
- create-wxl/src/upgrade.mjs
- create-wxl/src/upgrade-report.mjs
- create-wxl/src/merge-plan.mjs
- create-wxl/src/messages.mjs
- create-wxl/test/upgrade-redirects-line.test.mjs
- create-wxl/test/upgrade-base.test.mjs
- create-wxl/test/upgrade-move-record.test.mjs
- create-wxl/test/upgrade-ignored-record.test.mjs
- README.md
- README.en.md
- .proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.specs/0011-choosing-the-primary-locale/tickets.md
- .proj.specs/0006-range-upgrade/traceability.md
- .proj.specs/0010-primary-locale-layout/traceability.md
- docs/agents/platform-notes.md
