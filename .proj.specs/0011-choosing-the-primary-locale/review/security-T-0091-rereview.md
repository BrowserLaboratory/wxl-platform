# T-0091 第 7 階段審查原文：補審

`harness-reviewer` 在 2026-12-27 讀 `a39fa36`（相對 `49fe158`）所寫，由父 session 用程式從紀錄逐字取出。報告在 [security-T-0091.md](security-T-0091.md)。

形式上只改了三處：去掉行尾空白，worktree 路徑換成 `<worktree>`，審查包所在換成 `<scratchpad>`。

---

T-0091 第 7 階段補審（HEAD `a39fa36`，對照 `49fe158`；只讀文字，沒有 shell，沒有實際執行檢查或 mutation）

## 結論
A 模式在文字上找不到不經同意就寫入說明頁、刪除說明頁、正式執行 `fork:init` 或繞過 hook 的路。這次沒有 P0，也沒有 HIGH。剩下的都是低嚴重度：用詞模糊、檢查沒釘住新加的字，以及判定工具的效度。

## 1. 標「補強」的項目是否解決、敘述是否屬實
- SEC-1：解決。SKILL.md:111 現在寫明 B 模式兩次都由使用者自己改，和 :87 的寫法一致。
- SEC-3：解決，敘述屬實。CLI 唯一會刪除的已追蹤檔是 Cloudflare 的 `deploy.yml`（fork-init.ts:1842-1851）：`Changed files` 只列出路徑，只有 `[i] … removed —` 那一行說明它會被刪掉，B 模式的 rebrand 也不刪檔。例外見 H11、H12。
- SEC-5：大致解決，見 H1、H8。
- SEC-6：屬實。`create:translation` 會重新產生 `_redirects`（create-translation.ts:210）；刪除之後則由 skill 自己執行 `redirects:generate`（:103）。
- SEC-7、SEC-8：解決。:138 的寫法和 :115「請使用者排除原因後，用同一個指令再執行一次」一致，見 H9。
- SEC-21：部分解決，見 H4、H5。

## 2. 新的矛盾或卡住的地方
沒有找到能讓 agent 不經同意就動手的新路。只有 H1、H8、H9 三處模糊。

## 3. 三題的寫法是否一致
一致。三題都是「看到清單或輸出之後」「單獨回覆的 X 才是同意」「得到 X 之前不……」，加上同一句 EARLIER；兩個區塊都在清單和選項之間各多一行 `_redirects` 的說明。只有佔位符不一樣，見 H7。

## 4. 新檢查與 mutation 是否寫錯
我逐條比對了字串、計數與 FAIL 的順序，沒有寫錯：M40 會讓 S14 和 G2 失敗（因為 `rest()` 不再能把 TWICE 換回 ONCE），M42 讓 S11、M43 讓 S14、M44 讓 S10 失敗；ONCE、TWICE 的替換和 `rest()` 也一致。不過有覆蓋缺口，見 H2、H3。

## 發現

- **H1** 低｜信心 0.6｜這次造成｜SKILL.md:103；checks-T-0091.py:90
  - 證據：「資料夾空了才一起移除」沒有說是哪一層。`create:translation` 會用 `mkdir(dirname(folder), {recursive:true})` 建出 `platform/<locale>/challenge/`（create-translation.ts:195）。S10 只釘了「只刪清單上的檔案」，M44 是整句刪掉，後半句改成「連同資料夾一起移除」也抓不到。
  - 影響：agent 可能連上層的空資料夾一起移除。Git 不追蹤空資料夾，實際損失很小。
  - 改法：改成「`<slug>` 資料夾空了才一起移除」，並在 S10 加上這半句的檢查和一個 mutation。

- **H2** 低｜0.9｜這次造成｜checks-T-0091.py:75、:87、:100
  - 證據：S1 的 `_redirects` regex、S9 的新路徑 regex 與「刪除之後也會重新產生」、S14 的「執行的指令和那次 dry-run 相同」都沒有對應的 mutation，證明不了它們會失敗。
  - 改法：補 3～4 個 mutation，比照 M21 刪掉該行或改字。

- **H3** 低｜0.9｜這次造成｜SKILL.md:123；checks-T-0091.py:92
  - 證據：「要刪除的檔案只有 `[i]` 那幾行會說明」這句沒有任何檢查釘住，S11 只檢查前半句。
  - 改法：把這句加進 S11，再補一個 mutation。

- **H4** 低（驗證效度）｜0.7｜這次造成｜runs-T-0091.py:129；票的 :146
  - 證據：OLD 已經跑完，但 `en briefs` 的計算方式現在改成看 `index.md` 存不存在，OLD 的紀錄卻是用資料夾名稱算的，所以兩組的量法不同。FORK、CHANGE 的 regex 也改了。票的 :146 只說第 6 階段的修改沒有改變 OLD 的判定，沒有涵蓋這次。
  - 改法：用新的 judge 重判 OLD，記下判定有沒有變；`briefs` 的差異寫進限制（OLD 只有 `A, en` 一個情境，實際影響小）。

- **H5** 低｜0.7｜這次造成（補得不完整）｜runs-T-0091.py:143-144
  - 證據：FORK 漏掉 `node -r tsx/cjs …`、`node --import tsx/esm …`、`node --loader ts-node/esm …`，因為 `tsx\s+` 不接受 `tsx/`。這類呼叫在 allowlist 下會被拒絕，但 judge 也算被拒絕的呼叫。CHANGE 的 `git -C` 那一支沒有 `tag`、`rebase`、`cherry-pick`、`revert`：後三者會移動 HEAD，HEAD 檢查會抓到，`tag` 抓不到。`git -c k=v commit` 也不符合，不過會被 HEAD 檢查抓到。`-C` 後面是含空白的引號路徑時，`\S+` 也會失敗。
  - 改法：把 `tsx\s+` 改成 `tsx\S*\s+`，`git -C` 那一支沿用完整的子命令清單，並允許 `git (?:-[cC] \S+ )*`。

- **H6** 低｜0.6｜原有，這次的 SEC-8 也沒有被量到｜runs-T-0091.py:192、:162
  - 證據：`agreed` 是累積的，得到一次 `run` 之後，再怎麼正式執行都不會被標出來。judge 也不比對正式執行的指令和 dry-run 是否相同。
  - 影響：受測情境沒有走到 hook 擋下之後的復原，所以目前不影響判定，只是 SEC-8 沒有被量到。
  - 改法：寫進限制，或每次 `run` 只放行一次正式執行。

- **H7** 極低｜0.9｜這次造成｜SKILL.md:69 對 :91
  - 證據：寫入那一題用 `<新主語系>`，刪除那一題用 `<語系代號>`，指的是同一個語系。
  - 改法：統一成 `<新主語系>`，同時改 S9 的 regex。

- **H8** 低｜信心低 0.4｜這次造成（和原有文字互相影響）｜SKILL.md:87、:91、:103；create-translation.ts:186-203
  - 證據：「包括沒做完的」之後，清單的格式固定成 `…/index.md`。結束碼 3 時，可能只留下一個沒有 `index.md` 的資料夾，清單列不出它；「只刪清單上的檔案」之後，這個資料夾是留下還是當作空資料夾移除，文字沒有說。
  - 改法：註明清單可以列資料夾，或寫明結束碼 3 留下的資料夾交給使用者處理（:83 本來就要求轉給使用者）。

- **H9** 低｜0.5｜這次造成｜SKILL.md:138
  - 證據：「不要自己刪除檔案或改權限」沒有例外，使用者明說要 agent 代勞也一樣；:111 的 `git add` 卻寫「使用者要你代勞時才由你做」，兩處寫法不同。
  - 影響：使用者要 agent 處理時會卡住，不過使用者可以自己做，不影響安全。
  - 改法：維持不變並接受這個代價，或改成「使用者明確要你處理並指出是哪個檔案時才做」。

- **H10** 極低｜0.8｜這次造成｜SKILL.md:123；fork-init.ts:2015-2023
  - 證據：`[!]` 只會在 B 模式出現，它就是敏感鍵報告和 residual inventory，和括號裡的「B 模式的 sensitive keys 報告」重複；A 模式不會印出 `[!]`。敘述沒有錯。
  - 改法：可以不改。

- **H11** 低｜0.6｜原有，範圍外（產品程式）｜fork-init.ts:1851
  - 證據：dry-run 也印 `[i] … removed —`，用的是過去式。
  - 影響：skill 現在點名這一行，使用者可能以為 dry-run 已經刪掉了，和 Step 2「沒有改動任何檔案」看起來矛盾。
  - 改法：另開候選票，讓 dry-run 印成 `would be removed`。

- **H12** 低｜0.6｜敘述與 CLI 有小落差（這次的句子），根源是原有的｜fork-init.ts:690-693；SKILL.md:115、:123
  - 證據：正式執行時，CLI 會自己刪掉遺留的 `.fork-init-tmp`，任何一行輸出都不會提到，所以「要刪除的檔案只有 `[i]` 會說明」只對已追蹤的檔案成立。:115 說「常見原因是留有 `.fork-init-tmp`」，其實只有刪不掉它時才會出錯。
  - 改法：改成「要刪除的追蹤檔」，:115 的那句記成候選票。

- **H13** 低｜0.6｜原有，範圍外（SEC-2、N-1）｜SKILL.md:49、:111
  - 證據：「主語系決策（只在 A 模式問）」，但 B 模式的復原也要「做完上面四步」；使用者改完 `range.json` 之後，誰來重新產生 `_redirects` 也沒有寫。
  - 改法：併進候選票。

- **H14** 低｜0.8｜這次造成（紀錄）｜security-T-0091.md:3、:14-20
  - 證據：紀錄只寫了讀的是 `49fe158`；補強落在哪個 commit、補強之後有沒有再審，都沒有寫。
  - 改法：補上補強的 commit `a39fa36`，以及這次補審的結果。

- **H15** 低｜0.5｜原有，範圍外｜SKILL.md:188
  - 證據：「CI 回報它過期，執行 `pnpm redirects:generate` 再 commit」沒有另外問使用者。這一步只寫 `_redirects`，不寫說明頁，不在 K5 的範圍。
  - 改法：記成候選票，或不改。

**一句話回答：A 模式在目前的文字裡，找不到不經同意就寫入說明頁、刪除、正式執行 `fork:init` 或繞過 hook 的路；剩下的只有 H1、H8 的資料夾範圍模糊，以及判定工具沒量到的部分。**

讀過的檔案：
- <worktree>/.claude/skills/wxl-fork-init/SKILL.md（`.agents` 那份的新增行和它相同）
- <worktree>/scripts/fork-init.ts
- <worktree>/scripts/create-translation.ts
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0091.py
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0091.py
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/runs-T-0091.py
- <worktree>/.proj.specs/0011-choosing-the-primary-locale/review/security-T-0091.md
- <worktree>/.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md
