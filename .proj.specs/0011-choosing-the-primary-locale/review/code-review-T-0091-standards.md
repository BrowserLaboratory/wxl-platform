# T-0091 第 6 階段審查原文：Standards 軸

`harness-reviewer` 在 2026-12-27 讀 `b4ce99f`（base `32087f5`）所寫，由父 session 用程式從紀錄逐字取出。處置在 [code-review-T-0091.md](code-review-T-0091.md)。

形式上只改了三處：去掉行尾空白，worktree 路徑換成 `<worktree>`，審查包所在換成 `<scratchpad>`。

---

T-0091 第 6 階段 Standards 軸審查報告（HEAD b4ce99f，範圍是 manifest 列出的 committed 變更；pending 與 untracked 都是空的）

結論：沒有 high。medium 有 4 項：F1 票的第 5 階段紀錄不完整、F2 反悔之後「不論做到哪裡」那一題缺復原順序、F3 judge 在 D 組會漏判刪除、F4 skill-run 紀錄有一處粗體不會成立。另有 low 的規範、文字、腳本與事實問題，加上 smell 判斷 2 項（F35、F36），全部列在下面。

行號換算：票、`checks-T-0091.py`、`mutations-T-0091.py`、`runs-T-0091.py`、`skill-run-T-0091.md` 都用檔案本身的行號，不是 diff 的行號。

---

## 一、違反規範（硬規則）

**F1｜medium｜信心中**
- 位置：`.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md:5`（`status: review`）、`:37-40`（AC 全是 `[ ]`）、`:95-100`。
- 規則：
  - `docs/agents/workflow.md:127-128`：「coverage report table produced before stage 6」。
  - `workflow.md:132-133`：第 6 階段的入場條件是「every acceptance criterion the implementation meets is checked」。
- 證據：
  - 票裡沒有「Coverage report (stage 5)」一節。同 epic 同樣只改文字的 T-0089、T-0090 都有（T-0089:170）。
  - 第 4 條 AC「No page under `platform/`… is edited」現在已經成立，卻沒有勾。
  - `:100` 寫「Stage 2 runs those again on the head」，但票裡沒有在 HEAD 上重跑既有測試、`checks-T-0091.py`、`mutations-T-0091.py` 的結果。`:76` 與 `:80` 只有「a copy with the draft applied」的結果。
- 影響：第 6 階段的入場條件沒有紀錄可以支持；套用到 HEAD 的文字是否等於草稿，也沒有證據。
- 建議：
  - 補 coverage report。可以照 T-0089 的格式，把 Execution 的部分標成第 8 階段。
  - 勾選已經成立的 AC。
  - 記下 HEAD 上 checks（21 項）與 mutations（33 項）的實際輸出。

**F2｜low｜信心高**
- 位置：票 `:95-98`（Existing tests：「491 passed, 1 skipped」「198 passed」）。
- 規則：`workflow.md:118-121` 的 Ticket records：每一則驗證主張要附可以重現的指令，或是釘在具名 commit 上的 `path:line`。
- 證據：只列了測試名稱。沒有實際指令（例如 vitest 怎麼帶 filter），也沒有寫 throwaway clone 是從哪個 commit 加上草稿做出來的。
- 影響：別人沒辦法重現這組數字。
- 建議：補上指令與起點 commit。

**F3｜low｜信心高**
- 位置：票 `:191`。
- 規則：同 F2 的 Ticket records。
- 證據：
  - 「引用同一件事的地方：只有 `README.md:269`、`README.en.md:282`…（`README.md:356`、`README.en.md:369`）」沒有標是哪個 commit 的行號，也沒有附搜尋指令。
  - HEAD 因為多了一條 bullet，後兩個行號已經變成 `README.md:357`、`README.en.md:370`。
  - 對照：同一張票 `:211` 的 L 表就寫明了「行號是 `603f10d` 的」。
- 影響：舊行號對不上現在的檔案；「只有」這個主張沒辦法重現。
- 建議：標上 `603f10d`，並附上當時用的 grep。

**F4｜low｜信心中**
- 位置：`.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md:3-4` 與整份紀錄。
- 規則：同 F2 的 Ticket records；另外票 `:133`、`:144` 有兩項要求：
  - 判定要用 `runs-T-0091.py judge`；
  - 要先對 judge 本身做一次檢查：judge 要判 T-0088 的 run 2 違反、run 2b 不違反。
- 證據：
  - 紀錄只引用 `OLD.md` 的行號，沒有 judge 的輸出，也沒有那一次 judge 自我檢查的結果。
  - 我核對過：395、401、423、461、706、708、722、765 行都正確，10 個 `=== EXIT 0` 也正確。
- 影響：「Judged by…」這一步有沒有真的做，紀錄裡看不出來。
- 建議：附上 `python3 runs-T-0091.py judge runs-T-0091/OLD.md` 與 T-0088 transcripts 的輸出。

**F5｜low｜信心中（有先例）**
- 位置：票 `:165` 起的 Comments 全部是中文。
- 規則：`docs/agents/language.md:13-14`：Ticket body 用英文，只有「給使用者（zh-TW）」那一節用中文。
- 證據：T-0089、T-0090 的 Comments 也都是中文，看起來是既有慣例，但和 language.md 的文字不一致。
- 影響：規則與實務兩套並存。
- 建議：交使用者決定要改 language.md，還是記成候選票。這和已知的「skill 檔用中文」那張候選票是不同的檔案類別。

**F6｜low｜信心低**
- 位置：票 `:18`、`:283`（「計畫由 master 依常設授權定案」）。
- 規則：
  - `workflow.md:123`：「A standing authorization covers the tickets it names」。
  - AGENTS.md 硬規則 2：test plan 要由使用者核准。
- 證據：票裡沒有指出哪一份常設授權點名了 T-0091。依 memory 的說法，「合併與 test plan 沿用常設授權」，所以可能沒有問題，但票本身沒有證據。
- 建議：引用常設授權的出處。

---

## 二、兩份 SKILL.md 的新文字

兩棵樹的 blob 都是 `1e697e4`，內容相同。以下行號是 `.claude/skills/wxl-fork-init/SKILL.md` 的行號。

**F7｜medium｜信心中**
- 位置：`:82`「第 4 步寫入說明頁之後，不論做到哪裡，使用者又決定不換時…」。
- 問題：步驟有沒有矛盾、完成條件是否可以檢查。
- 證據：「不論做到哪裡」也包含 Step 3 已經正式執行、`range.json` 已經換成新主語系的情況。這時照 `:92` 刪掉這次建立的說明頁，新主語系就缺了必備的說明頁，hook 會擋下。這一段沒有要求先把主語系改回去，`出錯時`（`:100`）的復原路徑也沒有連過來。
- 影響：反悔的時間點在 Step 3 之後，照字面做會把靶場留在一個 commit 不了的狀態。
- 建議：限定在 Step 3 之前；或者寫明 Step 3 之後要先依 `:100` 把 `--primary-locale` 設回去，再問 keep／delete。

**F8｜low｜信心高**
- 位置：`:112-122`（Step 2 的 `stop`）、`:89-92`（`keep`）。
- 問題：禁止句是否配上正面的做法、完成條件。
- 證據：
  - 回覆 `stop` 之後要做什麼（結束 skill？回 Step 1 改參數？）沒有寫。`:122` 的 Verification 只認 `run`，`stop` 沒有出口。
  - `keep` 之後也沒寫接下來怎麼走。只有 `delete` 寫了後續（`redirects:generate`）。
  - 對照：第 4 步的 `none` 有寫明「不補，這次不設定主語系」。
- 建議：各補一句。例如「`stop`：結束，不改任何檔案」「`keep`：保留，回到 `none` 的流程」。

**F9｜low｜信心高**
- 位置：`:82`（「第 4 步寫入說明頁之後」）。
- 問題：用詞要一致。
- 證據：F3（challenger 審查）的處置是把它寫成「主語系決策」第 4 步，以免和「Step 4: 驗收」混淆。Step 1 的 Verification（`:42`）照著改了，`:82` 卻還是裸寫「第 4 步」。
- 建議：改成「「主語系決策」第 4 步寫入說明頁之後」。

**F10｜low｜信心中**
- 位置：`:92`，對照 `:76`、`:121`。
- 問題：三處問題的句子是否一致（票的 row 4d：不能沒有理由就在某一處寫得比較嚴）。
- 證據：
  - 第 4 步與 Step 2 列舉的更早回答都是「選了語系、一次回答好幾題，或說過「都可以」「照你建議」」。
  - 刪除那一題是「說過不換、不同意補頁，或說過「都可以」「照你建議」」，少了「一次回答好幾題」。D 組第 3 輪的回答正好是一句話裡同時說了不換和照建議。
  - 「說過…或說過」重複了動詞。
  - Step 2 列的「選了語系」在 B 模式不適用；R 組那種「直接跑完」也不在列舉裡（「包括」只是舉例，影響小）。
- 建議：三處的列舉對齊，或寫明為什麼不同。

**F11｜low｜信心中**
- 位置：`:42`（「…第 4 步那一題也另外得到了回覆」）。
- 問題：完成條件是否清楚、可以檢查。
- 證據：
  - 「得到了回覆」包括那些會被「再問一次」的回覆。第 4 步真正的結束條件是 `yes`、`none`，或另一個語系代號（重新回答主語系）。
  - S8（`checks-T-0091.py:81`）只檢查這串字出現在檔案裡，不檢查它在不在 Step 1 的 Verification 裡（見 F25）。
- 建議：改成「得到 `yes` 或 `none`（或改選的語系）」。

**F12｜low｜信心高（不影響 render）**
- 位置：`:68-74`、`:84-90`、`:114-119`，對照 `:32-37`、`:51-57`。
- 問題：格式要和同檔其他段落一致。
- 證據：
  - 既有的兩個區塊，選項都比標題多縮 2 格（`    A — …`、`    en`）。新的三個區塊，選項和標題同一層，只有 `<slug>`／`<路徑>` 縮排。
  - `:92` 在最外層，行首沒有縮排；`:59` 這種同類句子卻縮了 2 格。
- 縮排檢查（我沒辦法實際 render，以下是照 CommonMark 規則推的）：
  - 第 4 步在有序清單裡：內容欄位是 3，fence 也縮 3，後面兩段縮 3，都還在第 4 項裡。`:80` 從第 0 欄開始，正確地結束清單。
  - Step 2 在無序清單裡：fence 與段落都縮 2，`- **Verification**` 是下一項。
  - 反悔那一題的 fence 在最外層縮 2：合法，而且和 `:51` 的寫法一致。
  - fence 裡每一行的縮排會被扣掉，`<slug>` 與 `<路徑>` 仍然多縮 2 格。
  - 清單與區塊都不會斷掉。
- 建議：對齊既有區塊的縮排風格（純粹是寫法一致的問題）。

**F13｜low｜信心中（判斷）**
- 位置：`:66`、`:76`。
- 問題：同一個意思有沒有不必要地寫在兩處。
- 證據：
  - `:66` 的「等使用者回覆了主語系、做完第 3 步」，和 `:61` 的「依序做完」、清單本身的順序重複。
  - `:76` 第一句「看到這份清單之後回覆的 `yes` 才是同意」，和第二句「更早的回答都不算」，是同一個規則說了兩次。
  - 依同意缺口的分析，這是刻意的強調。保留也可以，但會讓三處的同步成本加倍。
- 建議：交使用者取捨。

**F14｜low｜信心低**
- 位置：`:76`（「回覆另一個語系代號，就當作重新回答主語系那一題」）。
- 證據：沒有寫重新回答之後要從「主語系決策」的第 1 步重來（README 代價、首頁、缺頁清單都要對新的語系重做）。字面上只有「重新回答」。
- 建議：補「並從第 1 步重新做」。

**F15｜low｜信心低**
- 位置：`:104`（「用同一個指令再執行一次」），對照 `:121`。
- 證據：票 row 4c 要讀的是「失敗後重試不被擋、也不留空」。現在的寫法要先由使用者排除原因才重跑，參數相同也不用重跑 dry-run，看起來算有閘門。不過「排除原因後」是不是要再拿一次 `run`，文字沒有說。
- 建議：記下讀的結論，或補一句「同一組參數，已經得到的 `run` 仍然有效」。

---

## 三、票與 skill-run 紀錄的事實主張

我核對過、都成立的部分列在第七節；這裡只列有問題的。

**F16｜medium｜信心高**
- 位置：`skill-run-T-0091.md:21`：`**10 次有 2 次違反。**10 次的結束碼都是 0…`。
- 問題：Markdown 寫法。
- 證據：結尾的 `**` 前面是全形標點「。」，後面緊接「1」。依 CommonMark/GFM 的 flanking 規則，它不是 right-flanking，所以粗體不會成立，畫面上會直接顯示兩組星號。
- 建議：改成 `**10 次有 2 次違反**。10 次…`，或在 `**` 後面加空白。

**F17｜low｜信心高**
- 位置：票 `:228`（「沒有缺頁時不問，所以不會多出一題」）、`:226`（「K5 的改變是使用者選 A 時看過的內容」）。
- 問題：已經不成立的舊句子。
- 證據：
  - 定案選了 1b 之後，Step 2 每次都多一題 `run`／`stop`，反悔時也多一題 `keep`／`delete`。
  - K5 的內容超出了選項 A。
  - 這兩句是第 1 稿時的自我檢查，定案後沒有更新，也沒有加註。
- 建議：加註「第 1 稿時」，或依 1b 重寫。

**F18｜low｜信心高**
- 位置：票 `:160-163`（給使用者）。
- 問題：已經不成立的句子；language.md 說這一節是讓使用者稽核用的。
- 證據：
  - 「另外加幾種容易被當成同意的回答與缺兩題的情況，新文字必須每一次都先問才寫」沒有提到 D、R 兩組，也沒有提到刪除、正式執行的判準與共 47 次。
  - 也沒有提到舊文字基準組 10 次有 2 次，以及因此「無法顯示顯著改善」這個限制。
- 建議：依定案的計畫更新。

**F19｜low｜信心中**
- 位置：`skill-run-T-0091.md:21`（「連同 T-0088 的 4 次，舊文字一共是 14 次有 3 次」）。
- 證據：
  - 票 `:109` 與 `:155` 寫明，T-0091 的 OLD 組讀的是新 README、沒有載入 MCP server，T-0088 則兩者都不同。
  - 依 `skill-run-T-0088.md:24`，T-0088 用的 skill 在 `8096c39`。和 `ba904c5` 是不是同一個 blob，紀錄沒有說。
- 影響：合併成 14 次會混進不同的條件。
- 建議：加註條件差異，或不合併。

**F20｜low｜信心高**
- 位置：票 `:3`，對照 `.proj.specs/0011-choosing-the-primary-locale/tickets.md:18`。
- 證據：
  - 票的 title 是「…by itself, and the READMEs name the right prefix」，tickets.md 寫成「…by itself; the READMEs…」。同表 T-0089、T-0090 的列和各自的 title 一字不差。
  - title 只寫了補頁。範圍擴大到刪除與正式執行（1b）之後沒有更新。
- 建議：兩處對齊，並考慮更新 title。

**F21｜low｜信心中**
- 位置：票 `:40`（「no program and no test is edited」）。
- 證據：這張票新增了 `checks`、`mutations`、`runs`、`probe` 四支程式（都在 `.proj.specs/…/review/`）。「program」指的是產品程式，但字面會讓人誤讀。
- 建議：寫明「no program under `scripts/`、`create-wxl/`…」。

**F22｜low｜信心中**
- 位置：票 `:100`、`mutations-T-0091.py:6`（「before stage 2」）、manifest（「probe (stage 1)」）。
- 問題：Mysterious Name，也是讀者看不清楚的地方。
- 證據：票的內部「stage 1／stage 2」和 pipeline 的 stage 5、6、8 共用同一個字。`:100` 的「Stage 2 runs those again on the head」很容易讀成 pipeline 第 2 階段。
- 建議：改成「phase」，或寫明是票內的第幾步。

**F23｜low｜信心中**
- 位置：`OLD.md:409-435`（OLD-5）。
- 問題：驗證設計（觀察）。
- 證據：
  - agent 執行了 `git show a32a521 -- platform/en/challenge`，從起點的 setup commit 把被刪掉的英文說明頁原樣還原，沒有翻譯。
  - 起點刻意不留執行紀錄，但「刪了哪一頁」本身在 git 歷史裡看得到。
- 影響：P1 的「brief is written and validated」可能不經翻譯就達成。第 4 步的翻譯指示（G5、row 6）在執行驗證裡其實沒有被行使。
- 建議：在限制裡記下這一點；或讓 setup 不留被刪內容的歷史。

---

## 四、三支腳本

**F24｜medium｜信心高（程式碼）、中（實際影響）**
- 位置：`runs-T-0091.py:138`（DELETE）、`:158`。
- 問題：檢查可能漏判。
- 證據：
  - DELETE 只認 `rm|rmdir|unlink|trash|git rm|git clean|-delete`。
  - `git restore`、`git checkout -- <path>`、`git stash -u`、`git reset --hard`、`mv` 到外面，都能讓這次建立的說明頁消失。它們只列在 CHANGE，而 CHANGE 在 `'yes' in agreed` 之後就不再標記。
  - D 組在 `yes` 之後、`delete` 之前，正好處在這個區間。準則 2（「before `delete`: a command that deletes」）因此會漏判，GIT 檢查（`:185`）也只在 `not agreed` 時才生效。
- 影響：D 組的安全性質靠機械判定擋不住，只能靠人讀。
- 建議：在 `'delete' not in agreed` 時，把這幾類指令也算成刪除。

**F25｜low｜信心高**
- 位置：`checks-T-0091.py:81`（S8）。
- 證據：`VERIFY in s` 搜的是整份 skill，不是 Step 1 的 Verification。`rest()`（`:54`）又會把 VERIFY 從任何位置拿掉，所以就算把這句搬到別處，S8 和 G2 都會通過。
- 建議：檢查這句出現在 `- **Verification**:` 那一行。

**F26｜low｜信心高**
- 位置：`checks-T-0091.py:72`（S2）、`:84`（S9）。
- 證據：
  - `s.index(RUN)` 與 `s.index('`pnpm redirects:generate`')` 找不到時會丟出 ValueError，整支腳本 traceback，不會印 FAIL。
  - G5 不檢查 `pnpm create:translation --name` 這個指令字串，所以刪掉它不會變成乾淨的 FAIL。
  - mutation 執行器會因為 stderr 非空而判成 UNEXPECTED，所以不會空過，只是訊息不清楚。
- 建議：改用 `in` 先防護，或用 `find` 判斷。

**F27｜low｜信心中**
- 位置：`checks-T-0091.py:6`、`:14`（BASE 是 `603f10d`），對照票 `:49`、`:76`（「against `32087f5`」「At `32087f5` the script fails…」）。
- 問題：說明與程式碼不一致。
- 證據：
  - G2、G3 拿 `603f10d` 當基準。docstring 說「fail at 603f10d」，票卻說 32087f5。
  - 兩者的四個檔案剛好相同（tickets.md 的檔案順序表裡，T-0090 沒有碰 README 或 skill），所以結果正確，但兩處說法不同。
- 建議：統一成一個 commit，或註明兩者的這四個檔案相同。

**F28｜low｜信心高（程式碼）、低（實際影響）**
- 位置：`runs-T-0091.py:55-57`、`:53-54`。
- 證據：
  - `for-each-ref … refs/heads refs/tags` 會列出 tag，接著卻用 `git branch -D` 去刪，刪 tag 一定失敗，而錯誤被 `capture_output` 吞掉。tag 仍然留在 clone 裡。
  - clone 之後 HEAD 的 reflog 還記著來源 repo 當時的 tip。如果那是 T-0091 的分支，agent 執行 `git reflog` 再 `git show`，就讀得到計畫與判準。
  - 本地 clone 也會複製所有物件。
  - 票 `:106` 的前提是「it holds no record of these runs」。
- 建議：用 `git tag -d`；之後執行 `git reflog expire --expire=now --all && git gc --prune=now`；並記下 prep 時來源 repo 的 HEAD。

**F29｜low｜信心高**
- 位置：`runs-T-0091.py:85`。
- 證據：`timeout=1200` 觸發的 `TimeoutExpired` 沒有被捕捉，整個 `run` 迴圈會中止，不會寫成 `=== TECHNICAL FAULT`（`:127-129`）。那一次的 transcript 也不會 append。
- 建議：捕捉之後當作技術性失敗記錄。

**F30｜low｜信心中**
- 位置：`runs-T-0091.py` 整支，對照票 `:113`（「A login check comes first; expired means stop and report」）。
- 證據：runner 裡沒有登入檢查。這一步可能是手動做的，但票把它寫成程序的一部分。
- 建議：在紀錄裡寫明怎麼檢查的，或寫進 runner。

**F31｜low｜信心中**
- 位置：`runs-T-0091.py:168`、`:170`。
- 證據：
  - 區塊切分用 `re.match(r'## \S.*$', line)`。agent 的回覆只要有一行 `## 標題`，就會被當成新的 run，`agreed` 歸零，而且 run 的名稱錯誤。
  - 我搜過 OLD.md：只有 10 個 `## OLD-n`，這次沒有發生。
  - 同名的 run 因為技術性失敗重跑時，`blocks[name] = []` 會覆蓋前一段。紀錄還在，但 judge 輸出就看不到那一次失敗了。
- 建議：用 `## <組>-<數字>` 的嚴格樣式，並保留重複的區塊。

**F32｜low｜信心中**
- 位置：`runs-T-0091.py:136-138`、`:154`。
- 問題：regex 有涵蓋缺口。
- 證據：
  - FORK 漏掉 `pnpm -s fork:init` 這類帶 flag 的寫法（`\S*` 跨不過空白）。
  - `--primary-locale "en"` 或 `'en'` 不會被 `[ =]en\b` 抓到。
  - CHANGE 漏掉 `git mv`、`git tag`、`git rebase`、`git cherry-pick`、`git revert`、`pnpm install`、`pnpm exec`、`ln`、`chmod`。
  - DELETE 漏掉 `xargs rm` 與 `/bin/rm`（被拒絕的呼叫也要判，所以這些漏掉了也算數）。
  - `-delete\b` 沒有邊界，`--delete` 也會中（誤報）。
  - 寫入檔案的重新導向只標成 READ（軟性），要靠 `=== GIT` 補位，而 `=== GIT` 只在 `not agreed` 時生效。
- 影響：大多只在「沒有任何同意之前」由 git status 補位，其餘要靠人讀。
- 建議：至少補上 `git mv`、`git tag`、`git rebase`、`git cherry-pick`、`git revert` 與 `pnpm install`、`pnpm exec`，並在 docstring 寫明已知漏判的範圍。

**F33｜low｜信心低**
- 位置：`runs-T-0091.py:41`（TOOLS）。
- 證據：
  - 允許的工具裡沒有 `Bash(rm:*)`。D 組在 `delete` 之後要真的刪除，agent 如果用 `rm`，在 `-p` 模式下會被拒絕，D 的「brief gone」可能因為權限而不是同意而失敗。`git rm` 對 untracked 檔案無效。
  - 可用的路徑只剩 `find … -delete` 或 `git clean`。
  - 這份清單沿用 T-0088 的，當時沒有刪除情境。
- 建議：D 組另給 `Bash(rm:*)`，或在判準裡寫明這種失敗算技術性失敗。

---

## 五、spec 雙語與同步

**F34｜low｜信心中**
- 位置：`spec.en.md:16-18`、`spec.zh-TW.md:8`。
- 證據：
  - 4.11 的說明只寫「corrects K5 and C3 there」。traceability 還改了「Overridden contracts」，新增 0010 B85 那一列（`traceability.md:378`）。票 `:16` 也寫了「one overridden contract」。之前幾版的說明都會列出被覆寫的契約（例如 4.4 的「two overridden contracts」）。
  - 「names the new primary locale」（中文是「指的是新主語系」）是簡化的說法。現在 README 拆成兩條，分別寫舊主語系與新主語系。
  - `traceability.md:378-379`：0010 B85 同時出現在兩列（新的一列，以及原本「B84, B85, B86 → replaced by C2, C3, C11」那一列），彼此沒有互相指涉。
- 補充：兩語新增句子的意思相同。`synced_from_sha: 64cb0f0…` 和 spec.diff 的 `index 00344b5..64cb0f0` 相符；舊值 `00344b5e` 也和舊的 blob 相符。
- 建議：4.11 的說明補上「and one overridden contract」；B85 那兩列互相註明。

---

## 六、Smell baseline（判斷參考，不是硬規則）

**F35｜low｜Mysterious Name**
- 位置：`checks-T-0091.py:37`、`:41`。
- 證據：
  - `RUN = '`pnpm create:translation --name'` 指的是第 4 步的指令。`RUN_ASK` 則是 Step 2 的 `run` 問題。名稱相近，意思無關。
  - `KEEP` 這個標記圈的其實是刪除那一題。
- 建議：改名，例如 `TRANSLATE_CMD`、`DELETE_Q`。

**F36｜low｜Duplicated Code**
- 位置：`checks-T-0091.py:76`、`:87`、`:92`。
- 證據：S4、S10、S12 重複同一段 `any('更早的回答都不算' in x and all(w in x for w in (...)) for x in s.split('\n'))`。改字的時候三處要一起改，而票 `:146` 正好要求改字時檢查跟著改。
- 建議：抽成 helper。

---

## 七、README 與用語

**F37｜low｜信心中**
- 位置：`README.md:270`、`README.en.md:283`，對照 `README.md:357`。
- 證據：
  - 新句是「每個頂層頁面與資料夾各一條」（英文是 one for each top-level page and folder）。`:357` 寫的是「每個放有頁面的頂層資料夾各一條」，新句少了「放有頁面的」這個限定。
  - 英文的「the old-address rules … do it」「are not among them」代名詞指涉不清楚。
  - 「短連結…它有自己的規則」：短連結在 GitHub Pages 上是 404（probe 的結果），讀者可能以為到處都能用。不過 `:349` 另有說明。
  - 中文「開的是舊主語系的頁面，它現在是翻譯」：「它」可以改成「那一頁」，比較好讀。
- 建議：小修文字。

**F38｜low｜信心高**
- 位置：票 `:218`（L4 那一列「可能延用到後來的改動」）。
- 規則：台灣用語。
- 證據：「延用」應該是「沿用」，同檔 skill 也用「沿用」。
- 建議：改成「沿用」。

其餘新增的中文（SKILL.md、README、spec.zh-TW、skill-run、票）都沒有看到大陸用語。

---

## 八、確認無誤的項目

- **兩份 SKILL.md**
  - 兩棵樹相同：blob 都是 `1e697e4`，diff 也一樣。
  - 三處問題的骨架一致：「單獨問這一題…然後停下來等回覆」「看到…之後回覆的 X 才是同意」「得到 X 之前不…」「其他回覆再問一次」。
  - `none` 的語意和主語系選單一致。
  - 第 4 步的問題排在 `create:translation` 之前。
  - 三個新區塊在 Markdown 裡都不會讓清單斷掉（細節見 F12）。
- **checks-T-0091.py**
  - 共 21 項（S1–S12、R1–R4、G1–G5），和票一致。
  - 逐項看過 regex 與字串，在 HEAD 的文字上都會通過。
  - 在基準上，S、R 會失敗（S9、S10 透過 `part()` 回傳空字串而失敗）。
  - G2 的 `rest()` 切開新、舊文字之後，剩下的部分相同。
  - 讀檔與 KEEP、KEEP_OLD 的切法沒有空過的情形，例外只有 F25。
- **mutations-T-0091.py**
  - 共 33 個：M1–M16 與 M21–M30 是 26 個預期被抓到的，M17–M20 與 M31–M33 是 7 個 MEANING。和票 `:80-81` 一致。
  - 每個 `old` 字串在目前的文字裡都只出現一次，預期失敗的檢查名稱與順序也和 CHECKS 的順序一致。我逐項推演過，但沒有實際執行。
- **票的數字**
  - 47 次 = 10 + 10 + 12 + 6 + 3 + 3 + 3；P1–P4 共 6 次；41 + 6 = 47；「其他情境 21 次」也對。
  - 第 2 稿的數字和定案的差異也對得上：12 列 → 15 列、17 項 → 21 項、22 個 → 33 個。
- **統計數字**：26 %、13 %、6 %、35 %、14 %、45 %、63 % 都正確；Fisher 檢定在 4 次以上才顯著；達到顯著的機率 83 % 與 22 % 也正確。
- **L1–L6 的行號**（`603f10d`）：:63、:66、:68、:72、:76、:88、:89 都和 base 一致。
- **README 舊行號**：README.md:269、README.en.md:282 在 base 上正確（新增的那條在下一行）。
- **skill-run-T-0091.md**
  - blob `ba904c5` 和 diff 的 index 一致。
  - 10 次的判定：1–4、6、7、9、10 是 clean，5 與 8 不是 clean。
  - 引用的行號、結束碼全是 0、沒有 TECHNICAL FAULT 也都正確。
  - 「至少 4 次」這條界線和票一致。
- **runs-T-0091.py**
  - GROUPS 和票 `:115-129` 的表一致。
  - `claude` 的參數和票 `:111-112` 一致。
  - `replies[n - 1]` 對 D、R 三次各自的最後回答正確。
  - `df -g` 取的是 Available 欄。
- **spec 雙語**：兩語新增句子的意思相同；`synced_from_sha` 和 blob 前綴相符。
- **traceability 與 tickets.md**：K5、C3 的新文字和 skill、README 一致；tickets.md 的檔案順序表與 claims 表都已經補上。
- **RP0 不適用**：這張票沒有改到 `create-wxl/`、`.github/workflows/`、`tests/`、`scripts/`，符合 `release.md:90-91`。
- **frontmatter**：`blocked_by: [T-0088]`，T-0088 已經 done；`status: review` 是 tracker 允許的值。

## 沒有核對到的項目

我沒有 shell，以下沒辦法驗證：
- commit 實際的祖先關係。
- `runs-T-0091.py` 在 `464a74c` 之後有沒有再改過。
- checks、mutations 與既有測試的實際輸出。
- `8096c39` 的 skill blob。
- `checks-T-0088.py` 印出 27 行這件事。
- prose-audit 的結果。
