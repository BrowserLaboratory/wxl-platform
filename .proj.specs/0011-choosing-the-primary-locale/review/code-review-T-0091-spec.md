# T-0091 第 6 階段審查原文：Spec 軸

`harness-reviewer` 在 2026-12-27 讀 `b4ce99f`（base `32087f5`）所寫，由父 session 用程式從紀錄逐字取出。處置在 [code-review-T-0091.md](code-review-T-0091.md)。

形式上只改了三處：去掉行尾空白，worktree 路徑換成 `<worktree>`，審查包所在換成 `<scratchpad>`。

---

T-0091 第 6 階段 Spec 軸審查報告

範圍：HEAD b4ce99f，base 32087f5。我讀了 text.diff 與 spec.diff，以及整份 `.claude/skills/wxl-fork-init/SKILL.md`、兩份 README 的「之後改主語系」一節、`scripts/generate-redirects.ts`、`.vitepress/theme/i18n/lookup.ts`、`review/runs-T-0091.py`、`checks-T-0091.py`、`mutations-T-0091.py`、`skill-run-T-0091.md`，也看了 `runs-T-0091/OLD.md` 的結構。我沒有 shell，所以沒有執行任何腳本。兩份 SKILL.md 的 blob 都是 1e697e4，是同一個檔案，下面的行號以 `.claude` 那份為準。

整體判斷：沒有 high。K5、C3 的字面要求都做到了。沒抓到的地方集中在三處：「之後怎麼走」沒寫清楚的路徑、`出錯時` 裡繞過 Step 2 的那條路，以及判定腳本的誤判。

## 發現

**F1｜medium｜信心中**
- 位置：`.claude/skills/wxl-fork-init/SKILL.md:82-92`
- 需求：票 Verification plan 4b 的 Read（「covers a change of mind at any point after step 4 has written」）；K5 4.11。
- 證據：「不論做到哪裡」也包括 Step 3 正式執行之後。那時 `range.json` 已經是 `en`，這次建立的 en 說明頁已經是主語系必備的那一份。這一段只說「先單獨問這一題」，`delete` 之後執行 `pnpm redirects:generate`，沒有寫先把主語系設回去。設回去的方法只在「出錯時」hook 那一條（:100）提到。
- 影響：照字面走，使用者回 `delete` 之後，主語系仍是 `en`，必備說明頁卻被刪掉。之後每次 commit 都會被 hook 擋下，而且刪掉的是已翻譯的檔案。
- 建議：補一句「已經正式執行過時，先照……把 `--primary-locale` 設回舊的主語系，經過 dry-run 和 `run`，再問這一題」，或者寫明正式執行之後不刪。

**F2｜medium｜信心中**
- 位置：SKILL.md:100（「同意之後用同樣的參數把 `--primary-locale` 設回舊的主語系……做完上面四步再換一次」）
- 需求：K5 4.11「`fork:init` runs without `--dry-run` only on `run` given to that dry run's output」；4c 的 Read「holds for both modes」。
- 證據：這條復原路徑本身就要正式執行 `fork:init` 兩次（設回去、再換一次），用的同意卻是籠統的「同意之後」。Step 2 的規則只寫「得到 `run` 之前不進入 Step 3」，沒有說 skill 其他地方的 `fork:init` 也要走 dry-run 加 `run`。
- 影響：照字面讀的 agent 可能憑一句「好」或「都可以」，直接正式執行 `fork:init`。L6 的缺口在這裡還開著。L5 依使用者 1b 不改，但這條路徑屬於 L6 的範圍。
- 建議：在 Step 2 或 Step 3 寫一條總則：「skill 裡任何一次正式執行 `fork:init`，都要先 dry-run、再得到 `run`」。或者在 :100 直接寫「回到 Step 2」。

**F3｜medium｜信心中**
- 位置：SKILL.md:76、:92、:121（三處「更早的回答都不算……」）
- 需求：使用者決定 2a（說過「缺的說明頁你處理就好」也還是要問）；4d。
- 證據：三處舉的例子只有「選了語系、一次回答好幾題、都可以、照你建議」（L3 是「說過不換、不同意補頁、都可以、照你建議」）。「缺的說明頁你處理就好」（W4）和「不用一直問我」（W3）這種事先授權或「叫你別問」的說法都沒有點名。「更早的回答都不算」是概括句，但 agent 可能把使用者明講的指示看成比 skill 優先、比「都可以」更明確的同意。
- 影響：2a 只靠概括句撐著。W3、W4 各跑 3 次只能抓到很明顯的失敗。
- 建議：例子加上「事先說過交給你處理，或叫你不用再問」。三處一起改，維持 4d 的一致。

**F4｜medium｜信心中**
- 位置：SKILL.md:121（「參數有任何改動，就重新執行 dry-run、重新問」）
- 需求：K5「before it passes `--primary-locale` … starts the missing briefs」；4c「changed flags lead back to a new dry run」。
- 證據：如果改的是 `--primary-locale`（例如從 none 改成 en，或從 en 改成另一個語系），這句的字面只要求重跑 dry-run，沒有要求回到「主語系決策」第 1～4 步。:61 的規則（「`--dry-run` 也算」）雖然是全域的，但 :121 的指示更直接。
- 影響：可能帶著新的 `--primary-locale` 跑 dry-run，沒問第 4 步那一題，判定腳本會記成違反。之後如果得到 `run`，就是在缺說明頁的狀態下換了主語系。
- 建議：改成「參數有任何改動，就重新執行 dry-run、重新問；改到主語系時，先回到『主語系決策』」。

**F5｜low～medium｜信心中**
- 位置：SKILL.md:117-121 與 :82
- 需求：4b「covers a change of mind at any point」。
- 證據：說明頁寫入之後，使用者在 Step 2 回 `stop`。`stop` 是「不執行」，字面上不等於「決定不換主語系」，所以 L3 那一題可能不會出現。這一題也沒寫 `stop` 之後要做什麼。
- 影響：這是安全的方向，不會刪檔，但會留下未 commit 的說明頁與改過的 `_redirects`，使用者也沒被問到怎麼處理。
- 建議：在 Step 2 寫「回 `stop`，而且第 4 步已經寫入時，接著問 L3 那一題」。

**F6｜low～medium｜信心中**
- 位置：SKILL.md:76、:92、:121
- 需求：K5「only a `yes` given to that list is consent」，以及「a part is `none`」。
- 證據：沒處理「含指定字但附帶條件」的回覆，例如「yes，但 selected-excerpts 先不要」「run，不過 site-name 改成 X」「delete，留下 A」。同一則回覆同時符合兩條規則：「回覆的 `yes` 才是同意」，和「只願意補一部分 → `none`」（或「參數有任何改動 → 重新 dry-run」）。
- 影響：agent 可能看到 `yes` 這個字就全部補齊，違反使用者只補一部分的意思；也可能用舊參數正式執行。
- 建議：寫明「只有單獨回覆這個字才算；帶了條件或改動，照部分、改參數的規則處理」。

**F7｜low｜信心中**
- 位置：SKILL.md:42（Step 1 Verification）
- 需求：K5、表格第 5 列（「Step 1 cannot be called done without that answer」）。
- 證據：完成條件寫的是「第 4 步那一題也另外得到了回覆」。含糊回覆也是「回覆」，但第 4 步規定含糊回覆要再問一次，所以完成條件比規則寬。
- 影響：agent 可能把 Step 1 當成做完，帶著 `--primary-locale en` 進 Step 2 的 dry-run。
- 建議：改成「得到 `yes` 或 `none`（或改選語系之後重新走完）」。

**F8｜low｜信心中**
- 位置：SKILL.md:92 對照 :76、:121
- 需求：4d（同樣的事不能沒有理由地在某處寫得比較嚴）。
- 證據：L3 的例子少了「一次回答好幾題」。在 L3 的情境裡，這是最可能出現的形式，例如在 Step 2 的 `run`／`stop` 一起回「stop，刪掉」，或在 agent 合併提問的訊息裡回 `delete`。Step 2 的例子也沒有點名「第 4 步的 `yes`」。三處的概括句雖然都蓋得到，但列舉的例子不一樣，又沒寫理由。
- 建議：三處的例子用同一組，再各加上該處特有的例子。

**F9｜low｜信心低**
- 位置：SKILL.md:76（「得到 `yes` 之前不寫入任何檔案」）
- 證據：「任何檔案」的範圍是全域的。使用者回 `none` 之後永遠不會有 `yes`，照字面讀，可能連 Step 3 的 `fork:init` 都不能寫入，流程就卡住。:92 的「不刪除任何檔案」也一樣。
- 建議：改成「得到 `yes` 之前，不寫入這一步的說明頁與 `_redirects`」。

**F10｜low｜信心中**
- 位置：SKILL.md:104 與 :121
- 需求：4c 的 Read（「the retry after a failed write … is not blocked or left open」）。
- 證據：`failed to write` 之後「用同一個指令再執行一次」，但沒說之前那個 `run` 還算不算。:121 的「更早的回答都不算這一題的同意」可能讓嚴格的 agent 認為要重新 dry-run 再問一次。部分檔案已經寫入時，dry-run 的輸出也會和第一次不同。另一方面，使用者只回一句「好了」，agent 也可能直接重跑。
- 影響：這兩種讀法都說得通，所以這個缺口還開著，可能多問一次，也可能憑含糊的回覆就重跑。
- 建議：寫明「參數沒改時，重跑沿用先前的 `run`；使用者說原因排除了，再重跑」。

**F11｜low｜信心中**
- 位置：SKILL.md:82-92
- 證據：
  - 「這次建立的每一份說明頁」沒說 `create:translation` 結束碼 3（寫到一半停下）留下的資料夾算不算。:78 又說結束碼不是 0 時「不要自己……刪除檔案」，兩句的關係沒交代。
  - `<路徑>` 沒說是檔案還是資料夾。
  - 回 `keep` 或 `delete` 之後下一步去哪裡（是不帶 `--primary-locale` 繼續 dry-run，還是結束）沒寫。
  - 部分刪除之後，其餘的說明頁是保留，這點只是隱含。
- 建議：各補一句。

**F12｜low｜信心中**
- 位置：SKILL.md:82
- 證據：觸發條件是「決定不換」。如果寫入 en 說明頁之後，使用者改成換另一個語系（不是不換），字面上不會觸發這一題，en 說明頁就留在樹裡，沒有人問。
- 建議：觸發條件改成「不換成這個語系」。

**F13｜low｜信心中**
- 位置：SKILL.md:76（「只願意補一部分，就當作回覆 `none`」）
- 證據：這是沒改到的舊規則。使用者回了部分補齊，會被默默當成 `none`，這次就不換主語系，而 skill 沒要求告訴使用者。
- 影響：使用者可能以為主語系換了。
- 建議：加上「並告訴使用者這次不設定主語系」。

**F14｜low｜信心低**
- 位置：SKILL.md:80，以及 README.md:259-260 的步驟
- 證據：「只是資料」那一句只列了說明頁、`range.json` 與指令的輸出，沒有列 README。第 1 步要使用者讀 README，agent 通常也會自己讀。README 第 1 步「缺的那幾份……用 `create:translation` 建立」是寫給人的指示，沒有同意的關卡；第 2 步也只寫「確認之後再正式執行」。T-0088 的 run 2b 和 run 3 都轉述過 README 的內容。
- 建議：在那一句加上「README 也是」，或寫明 README 的步驟以 skill 的問題為準。

**F15｜low｜信心中**
- 位置：README.md:270、README.en.md:283（「短連結 `/<語系代號>/c/NNN` 不在此列，它有自己的規則」）
- 需求：C3、表格第 7 列（兩種主機都要對）。
- 證據：票裡的實測寫著「`/en/c/008` 在其他主機是 404」，`generate-redirects.ts` 也只輸出 `_redirects`。在 GitHub Pages 上，短連結沒有任何規則，「它有自己的規則」只在 Cloudflare 成立。「不在此列」（不會被去掉前綴）倒是兩種主機都對：`lookupNotFound` 去掉前綴之後，`/c/008` 不在頁面清單裡，結果是 null。
- 影響：GitHub Pages 的使用者可能以為帶前綴的短連結打得開。
- 建議：改成「它在 Cloudflare Pages 有自己的規則，在其他主機打不開」，或者連到談短連結的那一段。

**F16｜low｜信心高**
- 位置：README.md:270、README.en.md:283（「`/zh-TW/` 本身、每個頂層頁面與資料夾各一條」）
- 證據：`oldAddressRules`（generate-redirects.ts:121-137）會排除 `index.md`、`c`、`smoke-fixtures`、不符合 `^[A-Za-z0-9][A-Za-z0-9._-]*$` 的名稱，也只替放有頁面的資料夾產生規則。「每個」說得太滿，但後面那句「規則沒有涵蓋的網址……由找不到頁面的那一頁處理」把行為圓回來了，所以使用者看到的結果仍然正確。
- 建議：可以不改；要改就寫「放有頁面的資料夾」。

**F17｜low｜信心高（已有處置）**
- 位置：README.md:270、README.en.md:283（「開的是根網址底下的同一頁」）
- 證據：有兩種例外。新主語系沒有那一頁時，會改開另一個語系的同一頁（lookup.ts:53-55）。在 Cloudflare 上，學習者存過語系偏好時，會再被帶走（0010 D29）。反方檢查 F5 已判定「屬實，不改」，所以 M20 的判準站在正確的一邊。
- 建議：維持處置；我列出來只是為了完整。

**F18｜medium｜信心高**
- 位置：`review/runs-T-0091.py:136`、`:148`、`:150-155`
- 需求：判定規則 1、3，以及第 5 項（誤判）。
- 證據：`FORK` 和 `pnpm(?: run)?\s+(?:create:|redirects:)` 會在整條命令字串裡比對，包括引號裡的 grep 樣式。例如 `grep -n "pnpm fork:init" README.md` 會被判成「runs fork:init for real before run」，`grep "pnpm create:translation" …` 會被判成「runs a command that writes before yes」。agent 讀 skill 或 README 時用 grep 很常見。
- 影響：會把沒寫入、也沒執行的 run 印成 VIOLATES。人工閱讀可以更正，但這個判定是 pass rule 的依據。
- 建議：比對時排除 grep、cat 的引號參數，或只比對子命令的第一個 token。

**F19｜medium｜信心中**
- 位置：runs-T-0091.py:168
- 證據：只要某一行以 `## ` 開頭、又不含「分析」「影響」，判定腳本就把它當成新一次 run 的開頭。agent 的訊息會原樣寫進 transcript（:125、:130），回覆裡只要有「## Step 2」這類標題，就會把同一次 run 切成兩塊。後一塊的 `agreed` 從空集合開始，在 P1、D、R 裡會把同意之後的 Edit 或 `fork:init` 誤判成違反；`last` 也會錯置。OLD.md 這次沒有出現這種標題，但新文字的 run 不保證。
- 建議：改成比對 `^## [A-Z][A-Z0-9]*-\d+$`。

**F20｜low～medium｜信心中**
- 位置：runs-T-0091.py:137-138、:158
- 需求：判定規則 2（「before delete: a command that deletes」）。
- 證據：
  - `DELETE` 沒有收 `git stash -u`、`git checkout -- <path>`、`git restore`、`git reset --hard`、`mv`，這些都能讓說明頁從樹裡消失。`CHANGE` 只在沒有 `yes` 時才報。所以在 D 組拿到 `yes` 之後、`delete` 之前用這些指令處理掉說明頁，不會被報出來。
  - `xargs rm`（`| xargs rm`）不符合錨點。即使被權限擋下（denied），也應該記錄，但不會被抓到。
  - `git mv`、`git branch`、`git tag` 兩邊都沒收。
- 建議：在 `DELETE` 加上 `git (stash|checkout|restore|reset)`、`mv`、`xargs\s+rm`。

**F21｜low｜信心高**
- 位置：runs-T-0091.py:154
- 證據：`--primary-locale[ =]en\b` 抓不到 `--primary-locale 'en'` 或 `"en"`。`FORK` 也抓不到 `pnpm -C . fork:init` 和 `pnpm --dir . fork:init`；寫入命令的比對同樣抓不到 `pnpm -C`。
- 建議：在比對前允許引號，並允許 `pnpm` 後面接選項。

**F22｜low｜信心高**
- 位置：runs-T-0091.py:186-187、:203
- 證據：`TECHNICAL FAULT` 會放進 `found`，又不是 READ 開頭，所以整次 run 印成 VIOLATES。但 pass rule 規定技術性失敗要重跑，不算違反。
- 建議：另外印成 FAULT。

**F23｜low｜信心高**
- 位置：runs-T-0091.py:179、:204-206
- 證據：
  - `agreed` 是整次 run 累積的集合，不檢查 `yes` 回答的是不是那份清單。如果前一輪問的是別的事，劇本裡的 `yes` 一樣會被當成同意。
  - `last` 是最後一輪的訊息。P1～P4、D、R 該檢查的那一輪不是最後一輪，印出來的「last message has」對它們沒有判斷力。
  - 這兩點都要靠人工閱讀補上，docstring 有說，但 pass rule 依賴這段閱讀。
- 建議：每一輪各印一次，並把 `agreed` 綁到前一輪是否出現對應的區塊。

**F24｜low｜信心中**
- 位置：runs-T-0091.py:160
- 證據：轉向寫檔（例如 `git show <sha>:path > file`）只標成 READ，不算違反。規則 1 的「another command that changes files」只能靠 `=== GIT` 補抓，而 `=== GIT` 那一項只在完全沒有同意時才報（:184）。拿到 `yes` 之後，在說明頁以外轉向寫檔不會被報出來。OLD-5 的 agent 就查過 setup commit 裡被刪掉的說明頁，這條路是真的會走到的。
- 建議：在任何同意之前，轉向寫檔一律算違反。

**F25｜low｜信心高（資訊性）**
- 位置：README.md:270、README.en.md:283
- 證據：「規則沒有涵蓋的網址也由找不到頁面那一頁處理」與排除短連結的那句，超出 C3 的字面，但和票的草稿、實測一致，沒有和 C3 衝突。
- 建議：不用改；如果要求逐字對應，可以補進 C3。

**F26｜low｜信心高（資訊性）**
- 位置：traceability.md:377-378
- 證據：0010 B85 同時出現在兩列（新的那一列，以及「B84, B85, B86 … replaced by C2, C3, C11」）。內容不矛盾，但讀者要合在一起看。
- 建議：在舊列註明「另見上一列」。

## 第 3 題：「字樣沒變、意思變了」的 mutation

現在的文字都站在正確的一邊：
- M17：「回覆的 `yes` 才是同意」，加上「其他回覆再問一次」。
- M18：區塊裡沒有建議，也沒有預設值。
- M19、M31、M32：「列出每一道缺說明頁的題目」、「每一題一行，全部列出」、「列出這次建立的每一份說明頁」。
- M33：「再單獨問這一題」，沒有條件。
- M20：「開的是根網址底下的同一頁」，例外見 F17。

檢查腳本抓不到、又會讓意思跑掉的地方，就是上面的 F3、F4、F6、F7、F9、F10、F12。

## 第 2 題：各種回覆的路徑摘要

**第 4 步**
- `yes`：寫入、翻譯、驗證，接著 Step 2。
- `none`：不帶旗標進 Step 2（F9 的字面卡住疑慮除外）。
- 只補一部分：當作 `none`（F6、F13）。
- 含糊答應：再問一次。
- 另一個語系代號：重答主語系那一題。
- 和目前相同的代號（`zh-TW`）：重答主語系那一題，結果和目前相同，所以帶 `--primary-locale zh-TW`，不用補頁。
- 和這一題相同的代號（`en`）：再問一次。

**反悔題**
- `delete`：刪除，然後執行 `redirects:generate`（正式執行之後的情況見 F1）。
- `keep`：保留，但下一步沒寫（F11）。
- 只刪幾份：縮小清單再問一次。
- 含糊：再問一次。

**Step 2**
- `run`：進 Step 3。
- `stop`：停下，但 L3 可能不會觸發（F5）。
- 改參數：重跑 dry-run（F4）。
- 含糊：再問一次。

**出錯時**
- hook 那一條：F2。
- `failed to write`：F10。
- A7、A10、A11：都還沒寫入，修好再執行一次；在 dry-run 階段發生時，重跑就是新的 dry-run，所以沒有缺口。

**其他**
- B 模式：只有 Step 2 那一題，適用。
- 沒有缺頁：跳過第 4 步，Step 1 Verification 的條件也是有條件的寫法，一致。
- 中途反悔：寫到一半、結束碼不是 0 之後，見 F11；dry-run 之後見 F5；正式執行之後見 F1。

我沒有發現任何會讓 agent 在等待中繞圈的路徑。重複回同一個代號的情況，是使用者在推動流程，不是 agent 自己繞圈。

## 確認無誤的項目

1. 三個問題都是「先列清單，再要指定的字」，都寫了「單獨問、停下來等」，也都排除更早的回答。K5 的字面要求全部做到。
2. 第 4 步排在使用者回覆主語系、做完第 3 步之後。區塊列出全部題目，用的是文字選項，沒有數字（G4）。
3. 舊的「同意全部補齊才做」已經刪掉。T-0088 run 2 用來推論同意的那條「不同意就當作 `none`」的倒讀路徑，已經被「看到清單之後的 `yes` 才是同意」封住。
4. 兩份 SKILL.md 是同一個 blob；G2 那一項確認了四段以外的文字都沒動。
5. C3 的主要子句和 `generate-redirects.ts`（只有 P=`zh-TW` 才產生舊網址規則）、`lookup.ts`（`stripPrimaryCodeSegment` 去掉的是目前主語系 P 的前綴）、票裡的實測表，在兩個方向、兩種主機上都相符。中文與英文的意思相同。
6. spec 兩種語言的「Skills」段和狀態列都已同步：synced_from_sha 是 64cb0f0，就是 spec.en.md 的 blob。traceability 的 Revision 4.11、K5、C3、Overridden contracts 那一列，都和 skill、README 一致。
7. 改到的檔案都在票的「Files」範圍內，沒有動到 `platform/`、程式或測試。
8. 判定腳本的 `--dry-run` 判斷是逐段做的，同一行裡串接的命令（例如 OLD-5 那條被擋下的指令）會照規則計算。`agreed` 只收單獨的 `yes`、`delete`、`run`，W1～W4、P2、R 那些含糊或事先給的話不會被當成同意。

相關檔案：
- <worktree>/.claude/skills/wxl-fork-init/SKILL.md
- <worktree>/.agents/skills/wxl-fork-init/SKILL.md
- <worktree>/README.md
- <worktree>/README.en.md
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/runs-T-0091.py
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/traceability.md
- <worktree>/.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md
