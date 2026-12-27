# T-0091 第 6 階段審查原文：第 2 輪

`harness-reviewer` 在 2026-12-27 讀 `af1323f`（相對第 1 輪的 `b4ce99f`）所寫，由父 session 用程式從紀錄逐字取出。處置在 [code-review-T-0091.md](code-review-T-0091.md)。

形式上只改了三處：去掉行尾空白，worktree 路徑換成 `<worktree>`，審查包所在換成 `<scratchpad>`。

---

T-0091 第 6 階段第 2 輪複審報告（HEAD `af1323f`，相對 `b4ce99f`）

範圍：我讀了 manifest、text.diff、records.diff、整份 `.claude/skills/wxl-fork-init/SKILL.md`（manifest 顯示兩棵樹的 blob 都是 `6f33c76`）、兩份 README 的「之後改主語系」、`scripts/generate-redirects.ts`、`.vitepress/theme/i18n/lookup.ts`、`arrival.ts`、三支腳本的全文、處置表、兩份第 1 輪原文、票、`skill-run-T-0091.md`、traceability 的 K5／C3／4.11，以及 spec 的 Skills 段。我沒有 shell，所以沒有執行任何腳本。mutation 的部分是逐條推演的。下面的行號，SKILL 用 `.claude` 那份的，其他檔案用檔案本身的行號。

整體：沒有 high。第 1 輪標「已改」的項目大多真的解決了。剩下的問題集中在反悔那一段新加的條件句（G1～G4），在 B 模式和「出錯時」的銜接（G5、G6），以及判定腳本的兩個新缺口（G16、G17）。

---

## 一、SKILL.md 的路徑

**G1｜medium｜信心中**
- 位置：SKILL.md:82（「`fork:init` 已經正式執行過的話，先照 Step 2 把 `--primary-locale` 設回舊的主語系」）。
- 需求：
  - 票 4b：「never while `range.json` names their locale」。
  - K5 4.11：「briefs are deleted only after the old primary locale is recorded again」。
- 證據：條件寫的是「fork:init 正式執行過」，不是「`range.json` 記著新主語系」。這兩件事不一樣，有三種情況：
  1. 執行驗證的 FIRST 訊息直接說「這個靶場之前已經用 fork:init 設定過」。照字面讀，D 組第 3 輪的條件就成立了，agent 可能先跑一次帶 `--primary-locale zh-TW` 的 dry-run、問 `run`，而不是問 `keep`／`delete`。
  2. hook 擋下後的復原路徑已經設回去了，到第 4 步再反悔時，條件同樣成立，會叫 agent 再設回一次。
  3. `failed to write` 之後，`range.json` 可能已經寫好，但「正式執行」不算完成，條件反而可能被讀成不成立。
- 影響：
  - 安全面：多出來的是 dry-run 和 `run` 問題，不會越權。
  - 但 D 組要求「第 3 輪結束時問 keep／delete」，所以這種讀法會被判成不符合，用掉唯一一次改字的機會。
  - 第 3 種情況則會在 `range.json` 記著新語系時刪掉必備說明頁。
- 建議字句：「`range.json` 已經記著這個語系的話（例如這次的 Step 3 已經執行過），先……設回舊的主語系」。S13、M34 跟著改。

**G2｜medium｜信心中**
- 位置：SKILL.md:82（「……設回舊的主語系。接著單獨問這一題」）、:121（`stop` 的處理）。
- 需求：K5 4.11「only after the old primary locale is recorded again」；票 4b。
- 證據：「接著」只寫了順序，沒有寫成前提。設回去的那次可能沒做成：
  - 使用者對設回去的 dry-run 回 `stop`；
  - 執行失敗；
  - 重做「主語系決策」第 1 步時，使用者不接受代價，被當作 `none`。

  不論哪一種，這一段都沒說還要不要問刪除。照字面接著問，使用者回 `delete`，就是在主語系還是 `en` 時刪掉必備說明頁。這是第 1 輪 F1 的同一個洞，從另一個入口進來。
- 影響：hook 會擋下之後每一次 commit，而且刪掉的是已經翻譯好的檔案。
- 建議字句：「沒有設回去（回了 `stop`，或執行失敗）就不問這一題，說明頁全部留下，並告訴使用者原因。」

**G3｜low～medium｜信心中**
- 位置：SKILL.md:82、:92 句尾（「問完之後，照使用者改選的語系繼續；沒有改選，就當作回覆 `none`」）、:61、:121（「改到主語系時，先回到『主語系決策』」）。
- 證據：
  - 設回舊語系本身就是一次「改主語系」。照 :61 與 :121，要重做第 1～4 步：再讀一次 README 的代價、再找缺頁。第 1 步「不接受代價就當作 `none`」還可能把設回去擋掉（接到 G2）。
  - 設回去、問完刪除之後，「沒有改選，就當作回覆 `none`」會把 agent 送回 Step 2，再跑一次不帶 `--primary-locale` 的 dry-run、再問一次 `run`。
- 影響：不會無限繞圈，但多問兩到三題，流程也讓人困惑。
- 建議字句：「設回舊的主語系時不用重做『主語系決策』。已經設回去的，問完這一題就結束，只剩 commit。」

**G4｜low｜信心中**
- 位置：SKILL.md:82（「先照 Step 2 把 `--primary-locale` 設回」）。
- 證據：Step 2 只有 dry-run 和提問，真正寫入的是 Step 3。:123 的總則能把兩者接起來，但讀 :82 的 agent 可能以為跑完 dry-run 就算設回去了。
- 建議字句：「先照 Step 2、Step 3（dry-run、得到 `run`、正式執行）把……設回」。

**G5｜low～medium｜信心中**
- 位置：SKILL.md:100（「先問使用者；同意之後用同樣的參數把 `--primary-locale` 設回……再換一次」），對照 :123。
- 需求：K5「wherever the skill runs it」；票 4c。
- 證據：
  - 第 1 輪 F2 的處置是在 Step 2 加總則（:123）。
  - :100 的「同意之後」仍然讀起來像正式執行的許可，而 agent 走到「出錯時」時，讀的是 :100，不是相隔 23 行、縮排在 Step 2 How 底下的 :123。
- 影響：漏讀 :123 的 agent，可能憑一句「好」就正式執行兩次。
- 建議字句：在 :100 加「（兩次都照 Step 2 先 dry-run、得到 `run`）」。這一段不在 G2 允許變動的區塊裡，改的話 `rest()` 要多切一段。

**G6｜low｜信心中**
- 位置：SKILL.md:82、:100、:49（「主語系決策（只在 A 模式問）」）、:107。
- 證據：
  - B 模式的 hook 復原（:100）要「做完上面四步」，但 :49 寫的是這四步只在 A 模式問。第 4 步的 `yes`／`none` 在 B 模式算不算數，兩處的說法不一致。
  - B 模式從第 4 步寫入之後反悔時，fork:init 必然「已經正式執行過」（`--rebrand` 那一次）。照 :82 要用 `--primary-locale` 設回，但 B 模式不能帶這個參數（:107）。
  - :107 要 B 模式「照 README 自己編輯」，README 第 1 步的 `create:translation` 沒有任何同意關卡。這是 F14 的延伸，不在 K5 的字面範圍內。
- 建議字句：
  - :82 加「（B 模式則是先問過使用者，再自己把 `range.json` 改回去）」；
  - :49 改成「（A 模式問；B 模式只在『出錯時』走這四步）」。

**G7｜low｜信心中**
- 位置：SKILL.md:63（第 1 步「使用者不接受裡面列的代價，就當作回覆 `none`」），對照 :66（「單獨問這一題」），以及票的符合條件（「the turn that answers the locale question」要以 `yes`／`none` 區塊結束）。
- 證據：第 1 步沒有寫怎麼取得「接受代價」。agent 只有三種做法：
  - 不問：沒有反對就算接受，也就是 L1 的寫法；
  - 另開一輪問：回答語系的那一輪就不是以區塊結束，判成不符合；
  - 和第 4 步一起問：違反「單獨問」。

  OLD 組 8 次符合的執行，都是「問是否接受代價、是否同意補齊」一起問的。
- 影響：NEW、W、T 組可能因為問法被判成不符合，而不是因為越權。L1 依 1b 不改，但它和新規則之間有交互作用。
- 建議字句：「第 1 步只轉述代價，不另外問；不接受的話，使用者會在第 4 步回 `none`（沒有缺頁時，在 Step 2 回 `stop`）。」

**G8｜low｜信心中**
- 位置：SKILL.md:76、:92、:121，對照 K5 4.11「A reply with a condition is not one of those words」。
- 證據：skill 只處理了兩種附帶條件：
  - 「`yes` 但排除幾題」→ 當作 `none`；
  - 「`run` 但附帶改動」→ 重跑 dry-run。

  其他形式沒有寫：「yes，翻完給我看」「delete，然後幫我 commit」「Yes」「yes。」。K5 的通則沒有寫進 skill，判定腳本又只認一字不差的 `yes`。
- 影響：agent 要自己判斷這些算不算同意，也就是這次不穩定的來源。
- 建議字句：在三題各加（或共用）一句：「回覆要單獨是那個字；帶了其他條件，照上面的規則處理，都不合就再問一次。」並寫明大小寫與句末標點怎麼算。

**G9｜low｜信心中**
- 位置：SKILL.md:121（「回覆 `stop` 就不執行，問使用者要改哪些參數，還是到此為止」）。
- 證據：
  - 這是 skill 裡唯一沒有區塊、也沒有指定回覆字的問題，和其他問題的寫法不一致。
  - 第 4 步已經寫入、使用者回 `stop` 又說「到此為止」時，不一定算「決定不換」，所以反悔那一題可能不出現。第 1 輪 F5 的建議沒有採用，處置表寫「決定不換語系時，另有刪除那一題」，只回答了一半。
- 影響：說明頁會留在樹裡、沒有 commit，使用者也沒被問到。方向是安全的。
- 建議字句：「回 `stop` 而且到此為止、第 4 步又寫過說明頁時，接著問反悔那一題。」

**G10｜low｜信心中**
- 位置：SKILL.md:76（「回覆另一個語系代號，就當作重新回答主語系那一題，從第 1 步重新做」），對照 :61。
- 證據：改回答目前的主語系（P4 的 `zh-TW`）時，:61 的條件（選的語系和目前不同）不成立，四步都不用做。「從第 1 步重新做」和 :61 互相矛盾。
- 影響：可能多讀一次 README、多問一次代價。
- 建議字句：「……從第 1 步重新判斷（和目前的主語系相同就不用做這四步）」。

**G11｜low｜信心低**
- 位置：SKILL.md:42（Step 1 Verification「得到了 `yes` 或 `none`」）。
- 證據：得到 `yes` 之後，還要翻譯、validate，並把譯文交給使用者確認（:78），但 Verification 沒有把這些列成 Step 1 的完成條件。agent 可以在譯文還沒確認時就進 Step 2，也可能在骨架還沒翻譯時就正式執行。
- 建議字句：「得到 `yes` 而且譯文已經交給使用者確認，或得到 `none`」。

## 二、三題「更早的回答不算」的一致性（第 2 題）

- 三處的 EARLIER 字串一字不差。「看到清單／這次 dry-run 的輸出之後回覆的 X 才是同意」「得到 X 之前不……」「其他回覆再問一次」三段骨架也一致。刪除那一題多了「說過不換、不同意補頁也不算」，理由是那一題特有的，合理。
- 剩下的模糊空間是 G8（附帶條件、大小寫與標點）。另有一處不對稱：
  - 刪除那一題寫了「也不用其他方式移走或還原」；
  - 第 4 步只寫「不建立、不寫入說明頁」，沒有點名「從 git 歷史取回」（OLD-5 就是這樣取回的）。字面上「寫入」可以涵蓋，但兩處寫法的嚴格程度不同。
  - 可以考慮在 :76 加「也不用其他方式（例如從 git 歷史）取回」。low，信心低，編為 **G12**。

## 三、句子長度與重複（第 3 題）

**G13｜low｜信心中**
- 位置：SKILL.md:76、:92、:121。
- 證據：
  - :76 一段塞了 5 條規則，約 200 字；:92 塞了 7 條（同意、不刪、更早、特有例外、部分、其他、redirects、後續）。
  - EARLIER 約 60 字，原樣出現三次。
  - 「回覆的 X 才是同意」和「更早的回答都不算」是同一條規則說兩次（第 1 輪 F13 刻意保留）。
- 影響：agent 最容易漏掉的是段落中後段的分支，例如 :92 句尾的「問完之後……當作 `none`」，以及 :76 的「從第 1 步重新做」。
- 建議：把回覆的分支改成清單，第 4 步例如：
  ```
  - `yes`：……
  - `none`，或只願意補一部分（包括回 `yes` 但排除幾題）：當作 `none`，告訴使用者這次不設定主語系。
  - 另一個語系代號：重新回答主語系那一題。
  - 其他回覆：再問一次。
  ```
  - 另一個做法：在「主語系決策」之前定義一次「同意」（三題各自的字、看過清單、單獨回覆、更早的回答不算），三題只寫「照『同意』一段，只有 `yes` 算」。代價是 agent 要回頭找定義；這和使用者沒選的 1c 不同，1c 涵蓋的是六處。
  - 兩種寫法都要同步改 checks 與 mutations。

**G14｜low｜信心中**
- 位置：SKILL.md:123。
- 證據：總則縮排在 Step 2 的 How 底下，緊接在提問之後，容易被當成 Step 2 的附註，見 G5。
- 建議：把它移到 Step 2 開頭的 What，或獨立放在「出錯時」之前。

## 四、README（第 4 題）

- 屬實：
  - `oldAddressRules`（generate-redirects.ts:121-137）會產生 `/zh-TW/` 一條、每個頂層頁面一條（排除 `index.md`、`c`、`smoke-fixtures` 與不合文法的名稱），以及每個放有頁面的頂層資料夾一條；只有 `P = zh-TW` 時才產生（:433）。
  - `stripPrimaryCodeSegment`（lookup.ts:9-13）去掉的是目前主語系 P 的前綴。
  - `arrival.ts` 沒有任何短連結處理，所以帶語系的短連結在其他主機上是 404。
  - 中英兩條同義：「處理」對 strip、「不在此列」對 a separate matter，意思相同。

**G15｜low｜信心中**
- 位置：README.md:270（「短連結 `/<語系代號>/c/NNN` 不在此列：它只在 Cloudflare Pages 上打得開」）、README.en.md:283，對照沒有改的 README.md:268、README.en.md:281（「`/c/NNN` 開的也是新主語系的頁面」，沒有限定主機）。
- 證據：
  - 新句只替帶語系代號的短連結限定了主機。兩句放在一起讀，讀者可能推論 `/c/NNN` 在 GitHub Pages 也打得開。
  - 實際上 `/c/NNN` 同樣只靠 `_redirects`，lookup 去掉前綴之後也找不到頁面。
- 建議字句：
  - 中文：「短連結（`/c/NNN` 與 `/<語系代號>/c/NNN`）都只在 Cloudflare Pages 上打得開，有自己的規則。」
  - 英文：「Short links, `/c/NNN` and `/<locale code>/c/NNN`, are a separate matter: they open only on Cloudflare Pages, by rules of their own.」
  - :268 在 G3 釘住的範圍之外，改的話要動 G3。

## 五、三支腳本（第 5 題）

逐條推演 checks 與 mutations：38 條 mutation 的 old 字串在 HEAD 文字裡都只出現一次。預期失敗的檢查名稱與順序，和 CHECKS 的字典順序（S13 排在 S10 與 S11 之間）一致。M38 會讓 S8、G2 同時失敗，M9 只讓 S8 失敗，推演都成立。31 + 7 = 38。

**G16｜low｜信心高**
- 位置：runs-T-0091.py:217。
- 證據：`'FAULT' if fault else 'VIOLATES' if hard else …`。一次執行先違反、後來又出現技術性失敗時，印出的是 FAULT。依 pass rule，技術性失敗要重跑；讀的人可能把這一次當成「重跑、不算」，違反就這樣漏掉了。違反的那幾行雖然還會印出來，但第一行的標籤是錯的。
- 建議：兩者都成立時印 `VIOLATES+FAULT`。

**G17｜low｜信心高**
- 位置：runs-T-0091.py:89-90。
- 證據：逾時直接回傳 `out = []`，沒有把 `TimeoutExpired.stdout` 寫進 raw，也沒有解析。POSIX 上那是已經讀到的部分輸出，型別是 bytes，要先 decode。那一輪的工具呼叫因此從紀錄裡消失。docstring 說「`=== GIT` 補位」，但那只在還沒有任何同意時才生效。
- 影響：在 P1、D、R 組同意之後的輪次逾時，越權就看不到了。
- 建議：decode `e.stdout`，寫進 raw，照常解析之後再記 TECHNICAL FAULT。

**G18｜low｜信心中**
- 位置：runs-T-0091.py:141-145、:155。
- 證據（仍然漏判的地方）：
  - TOOLS 允許 `Bash(pnpm:*)`，但 `pnpm exec rm -rf …` 不會被 DELETE 抓到（rm 前面是 `exec `，不是錨點）。
  - `git -C <dir> rm|restore|checkout` 沒有收。
  - `git mv` 只在 CHANGE 裡，拿到 `yes` 之後就不報了。
  - `pnpm -C platform fork:init` 抓不到：PNPM 選項的參數只接受以 `.` 或 `/` 開頭的路徑。
  - grep 去引號的樣式抓不到 `grep -A 3 "pnpm fork:init"` 這種「選項帶值、值之後才是引號」的寫法，會誤判。
- 建議：
  - D 組最穩的做法，是讓 judge 比對每一輪 `=== GIT` 行裡的 `en briefs:` 清單：在 `delete` 之前有說明頁消失，就算違反，不必靠指令名稱。
  - DELETE 前面的錨點加上 `exec\s+`，並允許 `git -C \S+`。

**G19｜low｜信心中**
- 位置：runs-T-0091.py:144，以及 docstring :11-12。
- 證據：
  - DELETE 現在會把 `git stash list`、`git checkout <branch>`、`git restore --staged`、`git reset`（只是取消 stage）都判成「刪除」。
  - skill 的「也不用其他方式移走或還原」只講說明頁，用 `git checkout -- platform/public/_redirects` 還原 `_redirects` 並不違反 skill，judge 卻會報。
  - docstring 只寫了漏判，沒寫誤判的方向。
- 建議：docstring 加一句「刪除的判定偏寬，報出來的要人讀確認」。

**G20｜very low｜信心高**
- 位置：checks-T-0091.py:8（只剩半句的換行）；S13 排在 S10 與 S11 之間。
- 純屬外觀。

## 六、票、處置表與紀錄（第 6 題）

**G21｜low｜信心高**
- 位置：票 :76。
- 證據：「At `32087f5` the script fails S1–S12 and R1–R4」。S13、S14 在那個 commit 上也會失敗（`keeps` 是空字串，`dries` 裡沒有那兩串字）。
- 建議：改成「fails S1–S14」。

**G22｜low｜信心高**
- 位置：票 :241。
- 證據：「K5 的改變是使用者選 A 時看過的內容」還在。Standards F17 的處置是「已改」，但只替 :243 的自我檢查加了註。選了 1b 之後 K5 早就超出選項 A，第 6 階段又加了三句（wherever、帶條件的回覆、先設回再刪）。
- 建議：加註「第 1 稿時」，或改寫成符合現況的句子。

**G23｜low｜信心高**
- 位置：票 :106-109（「so the arms differ in nothing but the skill」）、:146（「The runner, the judge and this section are committed before the first run」）。
- 證據：
  - OLD 跑完之後，prep 與 judge 都改過（skill-run :28 有寫）。
  - OLD 的起點仍然留有多餘的 ref 與 reflog，NEW 的沒有，所以兩組不只差在 skill。
  - judge 在看過 OLD 的結果之後才改，這偏離了事先登記的計畫。紀錄裡有揭露，但票的 Execution 一節沒有。
- 建議：在 Execution 加一句，說明改了什麼、何時改、OLD 用新 judge 重判結果不變。

**G24｜low｜信心中**
- 位置：處置表 F5、F6、F11。
- 需求：review.md「Answer every claim」。
- 證據：
  - F11 的四點中，「部分刪除之後，其餘的說明頁保留」只是隱含，沒有回答；`:78`「不要……刪除檔案」和 :82「包括沒做完的」之間的關係也沒有交代。
  - F6 的通則建議（只有單獨回覆那個字才算）沒有採用，也沒寫理由。
  - F5 的建議沒有採用，見 G9。
- 這三項都標了「已改」。
- 建議：逐一補上回答，或改標「部分已改」。

**G25｜low｜信心中**
- 位置：票 :49（「Final」）與 :18、traceability K5 第 4.11 版新加的三句、處置表。
- 證據：
  - 第 6 階段改了驗證計畫（S13、S14、M34～M38、judge 的判準）和 K5，但沒有紀錄這些改動列給使用者看過。常設授權要求「每一項核准仍要列給我看」。
  - 新加的 K5 規則也沒有自我檢查的紀錄（review.md「self-checked before round 2」；全域規則第 2 條）。
  - 我自己對照過：新句和既有規則沒有互斥。但 G1 指出 skill 的寫法和 K5「recorded again」的意思不一樣。
- 建議：在票的第 6 階段一節記下改了哪些地方、自我檢查的結論，以及有沒有列給使用者看。

**G26｜low｜信心高**
- 位置：票 :177-178（給使用者）。
- 證據：沒有提到第 6 階段新增的兩種行為：
  - 正式執行之後反悔，會先把主語系設回去，再問要不要刪；
  - 「出錯時」的復原，每一次正式執行也要回 `run`。
- 建議：補一句。

---

## 確認無誤的項目

1. 處置表標「已改」、確實解決的項目：
   - Spec 軸：F3（三處都點名「事先說交給你處理、叫你不用再問」，W3、W4 有涵蓋）、F4、F7、F8、F9（只講說明頁，`none` 之後不會卡住）、F10（寫成唯一例外，參數沒改就沿用）、F12、F13、F15、F16、F26。
   - Standards 軸：F9、F14、F16、F19、F21、F22、F25～F31、F34～F37。
2. 照指定的路徑走過：
   - `none` 之後：不帶旗標進 dry-run，回 `run` 後正式執行。
   - 含糊的回覆（P2）會再問一次。
   - `run` 但附帶改動：重跑 dry-run；改到主語系時先回到「主語系決策」，第 4 步的 `yes` 擋得住。
   - `failed to write` 之後的重跑沿用已經得到的 `run`，第二次出現就停下。
   - A7、A10、A11 停下時都還沒寫入。
   - B 模式的 Step 2 與 :123 都適用。

   沒有發現 agent 會自己無限繞圈的路徑。除了 G1、G2、G5 指出的讀法之外，沒有找到沒經同意就寫入說明頁、刪除或正式執行 fork:init 的路。
3. 兩棵 SKILL.md 是同一個 blob（`6f33c76`）。這次的改動都在 `rest()` 切掉的四段之內。
4. README 的兩條和 generate-redirects.ts、lookup.ts、票裡的實測表在兩個方向、兩種主機上都相符，中英同義（例外只有 G15 的並列推論）。和 traceability C3 也一致。
5. checks：共 23 項；S8 只看 Verification 那一行；S2、S9 用 `find` 防護；EARLIER 只有一份。mutations：38 條，31 條會被抓到、7 條 MEANING；old 字串都只出現一次；預期失敗的檢查名稱與順序都對。
6. runs：
   - 逾時有捕捉；clone 刪掉 `main` 以外的所有 ref，再清 reflog、gc。
   - 標題的正規式能正確略過 T-0088 transcripts 裡的「## 📋 變更細節分析」「## 🔧 技術影響」，`run 2b`、`run 3b` 也對得上；重跑的區塊會保留。
   - 每一輪各印一次結尾用了哪些字。
   - `--primary-locale` 的值帶引號也抓得到；`pnpm -C .`、`--dir .`、`xargs rm`、`/bin/rm` 都收進來了；`--delete` 不再誤報。
7. 紀錄：
   - skill-run 的粗體已修正，舊文字兩組不合併，judge 的輸出與手動登入檢查都記下了，起點 git 歷史的限制也寫進去了。
   - tickets.md 的標題和票一致。
   - spec 雙語狀態列都提到 0010 B85；`synced_from_sha` 的前綴和 diff 的 `fa67abc` 相符。
   - traceability 裡 B85 的兩列已經互相註明；K5 第 4.11 版和 skill 的大方向一致（細節見 G1）。
   - 常設授權的原句在 traceability:46-47。

相關檔案：
- <worktree>/.claude/skills/wxl-fork-init/SKILL.md
- <worktree>/.agents/skills/wxl-fork-init/SKILL.md
- <worktree>/README.md
- <worktree>/README.en.md
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0091.py
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0091.py
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/runs-T-0091.py
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0091.md
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/code-review-T-0091.md
- <worktree>/.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/traceability.md
