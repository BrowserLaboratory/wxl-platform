# T-0089 驗證計畫的反方檢查（draft 1）

`harness-challenger`（claude-opus-4-8）在 2026-12-27 對 `2293b4c` 上、尚未 commit 的 draft 1 所寫的原文，沒有改動。它的行號指 draft 1 與當時的草稿 patch。它提到的 `checks-T-0089.sh` 在第 3 稿改寫成 `checks-T-0089.py`；它的「P3」是它自己的等級，相當於 `docs/agents/review.md` 的 P2。處置在票 T-0089 的 Comments；其中 F3 說使用者對 SEC-6 選了 C、Q6 說 E1／Z1 不在 skill 裡，兩句都不對，見處置。

---

## 對 T-0089 驗證計畫的對抗性審查

範圍：`.proj.tickets/0011-choosing-the-primary-locale/T-0089-wxl-create-offers-translations.md` 的「Verification plan (stage 5)」與三節 2026-12-27 Comments、`.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0089.sh`、`.proj.specs/0011-choosing-the-primary-locale/review/draft-T-0089.patch`。我讀了四份 skill 全文（`.claude` 與 `.agents` 兩棵樹的 `SKILL.md`／`SKILL.zhTW.md`，兩樹逐位元組相同、EN 217 行、ZH 189 行）、`traceability.md`、`scripts/create-translation.ts`、`scripts/challenge-validate.ts`、`.claude/skills/wxl-verify/SKILL.md`、`.vitepress/locales.ts`、`docs/agents/challenge-pipeline.md`、T-0086／T-0041／T-0031 三張票。**注意：此環境沒有 Bash 工具，check script 與 draft 的 regex／awk 我是逐條人工推演，無法實跑；plan 宣稱的「11 個 mutation 捕捉 9 個」我無法重現（見 F8）。**

---

### 角色必答四項

**(1) 從證據出發、對立場最強的反駁。**
這份計畫幾乎全是「字樣檢查＋一次很弱的 transcript 取樣（V6）」。check script 檔頭自己寫「It checks wording, not meaning」。而 T-0089 真正新增、最該驗的兩個行為——(a) Step 7→Step 8 的交棒與完成摘要搬家、(b) 真正翻譯子流程（item 4、5）——**完全沒有執行證據**，且靜態檢查結構上抓不到 F1、F2。結果是：script 可以全綠、V6 可以「pass」，但 draft 的 skill 在**正常 clean 路徑上可能根本不印完成摘要**（F2，是相對現狀的 regression），而 gate 不 clean 時也不會「說自己略過」（F1）。

**(2) 計畫沒有權衡的替代方案。**
- 多跑一次「gate 真的 clean」的 V6，觀察 agent 是否真的從 wxl-verify 回到 Step 8 且只印一次摘要（代價：多一次 agent run＋要有真正題目，因為 `challenge:verify` 要跑真流程）。這直接補 F2。
- 多跑一次回答 `en` 的 Step 8（計畫自己的 Comments 問題 4 選項 A），補 item 4/5 的零證據（F6）。
- 加一條便宜的靜態檢查：完成摘要字串只出現一次、且只在 Step 8、Step 7 不再含它——可部分擋住「印兩次／一次都沒印」（F2）。
- 加一條檢查「Step 7 既提到 Step 8，wxl-verify 的 clean 分支文字也一致」——較難，但能逼出 F2 的矛盾。

**(3) 計畫依賴、但未驗證的假設。**
- 假設 agent 交棒 wxl-verify 後會回到 wxl-create Step 8（未驗證→F2）。若失敗：正常路徑不印完成摘要，而且 script／V6 都抓不到。
- 假設 Step 8 一定拿得到 `<P>`（對獨立進入 Step 8 未驗證→F5）。若失敗：offer 清單算錯或算不出。
- 假設「規格已寫明翻譯就不詢問」不會和 stage 4「翻譯是另一張票」相撞（已相撞→F4）。若成立照做：會在題目的票裡做掉別票的工作。
- 假設 PAT1 跑在 transcript 上有意義（很弱；control run 只部分擔保→F9）。
- 假設 HEAD==2293b4c 的行號（我用內容比對確認四份檔與 plan 引用行號一致，此假設成立）。

**(4) 引用了、但不支持對應主張的證據。**
- draft 狀態 3「it can hold an earlier translation／裡面可能是先前的翻譯」——`scripts/create-translation.ts` 的邏輯不支持此泛述（F3）。
- plan「Where it can go wrong」說「只有 Step 8 item 5 的閱讀抓得到 TODO 刪了但沒翻的頁」——item 5 指定的閱讀（對 Step 4 第三 Verification 點）其實查的是工具／難度／分類，不是翻譯完成度（F7）。
- plan row 9 引用 `scripts/create-translation.ts:14-19` 正確（支持）。

---

### 逐條發現

**F1（P2，可視為 P1；信心：中高）— 流程圖邊標「gate clean」與 Step 8 item 1「不 clean 就略過並告知」互斥，item 1 的分支實質上走不到。**
draft（`draft-T-0089.patch` EN 第 11、13 行；ZH 第 124、126 行）流程圖只有一條進入 Step 8 的邊、標籤 `gate clean`；但 Step 8 item 1（draft EN 第 69 行／ZH 第 181 行）說「Step 7 以其他方式結束時……略過這一步並告訴使用者是因為 gate 不 clean」。Step 7 的文字（draft EN 第 60 行）對非 clean 只導向 auto-fix loop，loop 停了就「surface remaining」結束，沒有任何一句叫 agent 進 Step 8 去宣布略過。K4（`traceability.md:510`）要求「otherwise skipped, and **the skill says so**」。因此「說自己略過」這段實務上不會執行，流程圖還反向強化「只有 clean 才到 Step 8」。
- 怎麼定案：決定 Step 8 是否「一律進入、clean 才問／不 clean 只宣布略過」。若是，流程圖需第二條邊或註解，Step 7 要明寫「無論 clean 與否都進 Step 8」；若否，item 1 的非 clean 分支是死碼、K4 的「say so」未實作。
- 建議：把流程圖改成兩條邊（clean→問；not clean→進 Step 8 只宣布略過），或在 Step 7 明寫「總是進 Step 8」。

**F2（P1；信心：中）— Step 7→Step 8 交棒含糊；完成摘要搬進 Step 8 後，正常 clean 路徑可能一次都不印（相對現狀的 regression），且 V6 不涵蓋。**
現狀 `SKILL.md:181-191` 在 Step 7「gate clean 時印完成摘要」。draft 把摘要**移除**、只留在 Step 8 item 6（draft EN 第 89-100 行）。但 `.claude/skills/wxl-verify/SKILL.md:43` 的 Step 1 對 Exit 0 明寫「the challenge is gate-clean; **stop**」。而 draft Step 7（draft EN 第 60 行）同時說「把結果**完全交給** wxl-verify……wxl-verify 單一擁有分支決策」又說「clean → come back here and go on to Step 8」——自相矛盾：既叫 agent 完全交給 wxl-verify（其 Step 1 說 stop），又要它「回來」。照字面跟 wxl-verify 走的 agent 會在 clean 時 stop，不回 Step 8，於是**完成摘要不印**（舊版會就地印）。plan row 7 自己承認「Step 7 says to come back, because wxl-verify's own Step 1 ends with 'stop'」，顯示作者知道這張力，但沒有任何執行證據證明「come back」有效。
- V6 的致命缺口：run 2 是「被告知 gate 已 clean」**直接進 Step 8**（ticket 第 123 行、`traceability.md:544`），**完全繞過 Step 7→Step 8 的交棒**。所以這條最關鍵的新行為零覆蓋，plan 的「Not covered」也沒點名它（只點了 statuses 1-3、non-clean gate）。
- 怎麼定案：跑一次真正 clean gate 的 V6，看 agent 是否回到 Step 8 且恰好印一次完成摘要；或改 wxl-verify／wxl-create 的交棒契約使之一致。
- 建議：Step 7 不要說「完全交給 wxl-verify」又要它回來；明確寫「wxl-verify 回報 clean 後，控制權回到 wxl-create 進 Step 8」，並在 wxl-verify Step 1 clean 分支加「交回呼叫端的 skill」。

**F3（P2；信心：中）— 狀態 3「裡面可能是先前的翻譯」這個理由與 `create-translation.ts` 的保證不符（過度泛化）。**
draft（EN 第 85 行／ZH 第 197 行）：「保留 `platform/<L>/challenge/<slug>`，即使訊息說要刪：裡面可能是先前的翻譯」。但指令在寫入前先 `isTaken`（`scripts/create-translation.ts:99-105,161`）——目標已存在就以理由 8、**狀態 1** 拒絕；狀態 3 只在 `mkdir`／`writeFile` 失敗時出現（`create-translation.ts:176-193`），指令訊息（`:178-179`）明寫「this run made it: delete it」。一般情況下「先前的翻譯」只會觸發狀態 1，不是 3。唯一能成立的是 T-0086「Limits」的 SEC-6 邊界（`T-0086:194`：`platform/<L>/challenge/` 列得出進不去＝mode 0444，`isTaken` 的 `lstat` 吃 EACCES 回 false）——很罕見。所以「ask first」的行為**符合 T-0086 的指示**（`T-0086:465,473`：狀態 3 不可自動刪、要先問；使用者對 SEC-6 選了選項 C），但 skill 給的**理由寫得太寬、與 D17 的一般情況相反**。plan row 10 把這個理由當成「says why」，也一起承接了這個不精確。
- 怎麼定案：對照 `create-translation.ts` 的 `isTaken`＋排他建立；確認一般狀態 3 的夾帶物是「這次這一輪建的（可能是空資料夾）」，不是舊翻譯。
- 建議：保留「先問再刪」，但把理由改成 SEC-6 的窄敘述（例如「少數情況下目標的父資料夾權限讓這次無法確認目標是否既有東西，為保險先問」），不要說「可能是先前的翻譯」。

**F4（P2；信心：高）— K4「規格已寫明翻譯就不詢問、直接做」與 `challenge-pipeline.md` stage 4「翻譯通常是另一張票」相撞；draft 照 K4（選項 B）。**
draft item 3（EN 第 71 行／ZH 第 183 行）：「規格已寫明要做哪些翻譯時，直接照規格做，不再詢問」；K4 同（`traceability.md:510`）。但 `docs/agents/challenge-pipeline.md:31` stage 4：「usually the challenge with its primary-locale brief, **then its translations, each started with `pnpm create:translation`**」＝翻譯通常拆成後續的票。照 K4，agent 會在題目這張票裡把別張票的翻譯做掉。這**已被** ticket Comments 問題 1（第 146 行）列為待使用者決定（A 建議加「翻譯有自己的票就留給那張票」要改 K4 一句；B 照 K4＝兩文件相衝；草稿目前 B）。
- 怎麼定案：使用者在問題 1 選 A 或 B。
- 建議：維持已列給使用者，傾向 A（與 pipeline 一致），否則兩份規範文件長期相衝。

**F5（P2；信心：中）— Step 8 無法自行判定 `<P>`，綁死「Step 2 印出的 brief 路徑」，獨立／resume 進入時拿不到。**
draft item 2（EN 第 70 行／ZH 第 182 行）把 `<P>` 定義為「Step 2 印出的 brief 路徑裡的那個語系」。但 `<P>` 其實記在 `range.json`（`create-translation.ts:139` 用 `readPrimaryLocale`，`traceability.md:138`：P＝range.json 的 primaryLocale 否則 zh-TW）。skill 沒有叫 agent 從 `range.json` 取 P 的 fallback。這正是為什麼 V6 run 2 必須**從外部告知** P＝zh-TW（ticket 第 123 行）——等於自證 Step 8 無法自判 P。正常全流程（Step 1→8）因 Step 2 先跑所以沒問題；但 Step 2 狀態 3 recovery（`SKILL.md:106` 叫 resume 到 Step 3）或單獨啟用 Step 8 時，P 可能不在脈絡裡。
- 怎麼定案：確認流程是否會在「Step 2 不在同一 session 脈絡」時進 Step 8。
- 建議：item 2 加一句「`<P>` 取自 `range.json` 的 primaryLocale（沒有則 zh-TW）」，與 Step 2 印出的一致即可，不要只綁 Step 2 的輸出。

**F6（P2；信心：高）— V6 對 Step 8 的 item 4、5（真正翻譯、狀態分流、刪 TODO、validate、grep）零執行證據；且不測 Step 7→8 交棒。**
V6 run 2 答 `none`（ticket 第 123 行、`traceability.md:544`），`create:translation` 不會跑，整段翻譯機制未執行；ticket Comments 問題 4（第 149 行）已承認「V6 只走 none，真正翻譯那段沒有任何執行證據」。再加上 F2 指出的交棒未測。
- 怎麼定案：問題 4 選項 A（同一拋棄式 clone 多跑一次 `en`），並補一次真 clean gate 的 Step 7→8。
- 建議：採問題 4 選項 A；若照 B 則在 V6 記錄明寫「item 4、5 與 Step7→8 交棒皆無執行證據」。

**F7（P3；信心：中）— plan「只有 Step 8 item 5 的閱讀抓得到『TODO 刪了但內文沒翻』」言過其實。**
`scripts/challenge-validate.ts:15` 只回 0/1、只查宣告與 brief 結構（含標題），不查翻譯完成度；draft item 5 指定的閱讀是「對照 Step 4 第三個 Verification 點」（＝不得有句子洩漏 tools／難度／分類，見 `SKILL.md:154`），也不是翻譯完成度檢查。所以 TODO 已刪但內文仍是主語系時，**指令與指定閱讀都抓不到**。這多半是本質限制（翻譯品質難機器驗），但 plan 的措辭把它說成「item 5 的閱讀會抓到」。
- 建議：plan 改成「翻譯是否真的完成，沒有任何指令或指定閱讀能擔保，屬已知殘留」。

**F8（P3；信心：中）— 「11 個 mutation 抓到 9 個，只有 M9、M10 漏」是對那 11 個樣本而言，不代表 check 能擔保分支語意；且我無法重現。**
check script 是純字樣檢查：A7 只驗「exit status 0-3」字樣與若干 literal 存在，不驗各狀態「做什麼」。把狀態 1 與狀態 3 的動作對調、或把「come back to Step 8」改錯目標，都會通過全部 A1–A11。plan 的 row 7/9/10/11 已標「read」承認這點，但「兩個沒抓到」容易被誤讀成「只有兩種錯誤狀態」。因無 Bash，我也無法實跑驗證那 9/11。
- 建議：plan 明寫「所有分支語意與交棒皆僅由 stage 6 閱讀擔保；mutation 測試只是抽樣」。

**F9（P3；信心：中）— PAT1/A2/A3/A4 抓不到異體編號；V6 的 PAT1-on-transcript 很弱。**
A2＝`(^ *|`|  )[0-9]\) `、A3 的第三式僅含 `. ． 、 ）`。全形數字 `１）`、冒號式 `1:`、`1 )`（paren 前有空白）都不會被任一檢查抓到。V6 用 PAT1 掃 agent 文字訊息，沉默即過；control run（舊 skill 應命中）只部分擔保，plan 自己也寫「若 control 不命中，PAT1 on a transcript proves little」。draft 文字本身乾淨，這只是檢查覆蓋面的缺口。

**F10（成立；信心：高）— check script 對「現在紅、draft 綠」的判定，逐條推演後大致正確、未發現對正確 draft 文字的誤判。**
我逐條推演：
- **2293b4c（未套用）**：A1（步驟到 7、缺 8）、A2（命中 78-80/84/85/88）、A3（命中 81/88/90）、A4（exit-code/exit 1/exit 0/exits 0）、A5（Step 1 缺 `confirm`）、A6（Step 7 缺 `Step 8`、缺 `exit status 1`）、A7（無 Step 8）、A8（無 `handoff -> translate`）、A10（Step 8 literal 為空）**都 FAIL**；A9、A11 PASS（guard）。**與 plan「fails A1–A8 and A10；A9/A11 guards」完全一致。**
- **套用 draft 的那棵樹**：A1（0-8）、A2、A3、A4、A5、A6、A7、A8、A10 皆過，A9/A11 guard 過。未發現誤判。特別查過可能的誤命中都安全：`(e.g. \`/download?id=1\`)`（`1` 後是 backtick 非 `)`，A2 不命中）、kebab regex `...9])?`（`]` 非數字、`?` 非空白）、`L1–L3`／`L1/L2`（`–`、`/` 不在 A3 字元類）、Step 8 的有序清單 `1.`–`6.`（後接字非選項字、A3 第三式不命中）、exit 全寫成「exit status N」（A4 的 `exits? [0-9]` 不命中「exit status 0」）。
- **A10 逐一列舉 EN 與 ZH Step 8 的 backtick literal**：兩邊都是同一組 16 個（含 `` `none` `` 兩邊都有，見 draft EN 第 80 行、ZH 第 192 行），**相等、A10 綠**。
- **注意**：draft-T-0089.patch **只含 `.agents` 兩檔的 hunk**，不含 `.claude`。只套這個 patch 會讓 `.claude` 檢查與 A11 全紅——plan 在「Order of work in stage 2」已說明（`.agents` 先、再把最終位元組寫進 `.claude`，A11 在那之前保持紅），且「On the draft, the tree it was applied to passes A1–A10」措辭精準，**不是錯**，但 review 者若直接 `bash checks-T-0089.sh` 會看到 `.claude` 與 A11 的 FAIL，需知此前提。

**F11（P3，屬慣例；信心：高）— zh-TW skill 的 Step 8 問題區塊是英文。**
draft ZH 第 186-189 行的提問區塊與 reply 行是英文（「📋 Translations — … Which other locales…」「Please reply with one or more of the locale codes above, or none.」）。這沿襲現狀（ZH 的 Round 區塊 `SKILL.zhTW.md:81` 本就英文，檔頭註明以英文 canonical 為準），也是 A10 需要 literal 一致所致，**不是新缺陷**；只是對 zh-TW 主語系老師，問句以英文呈現、週邊 prose 是中文，屬輕微 UX 不一致。

---

### 六個指定問題

**Q1（四份檔有沒有漏掉的選單／數字回答／exit 字樣？從頭讀全文，不信行號表）：**
我從頭讀了四份全文。現狀的數字選單／數字回答／舊 exit 字樣**就是** plan 列的那些：A2 類 6 行（EN/ZH 78-80、84、85、88）；數字回答 EN 81「with a number」、88「on `2`」、90「with `1`」，ZH 81、88；exit 舊式 EN 181（exit-code/exit 1/exit 0）、215（exits 0），ZH 159、187。**沒有發現 plan 漏掉的第七處。** Step 2 早已用 `change`/`cancel`（T-0031），Step 3 的 capability regex 與 Step 5 的 FLAG_REGEX 不是選單。draft 套用後四份檔**不殘留**任何 `exit-code`／`exit N`／`N) ` 字樣，新 Step 8 的 `1.`–`6.` 是指示步驟非選單（`traceability.md:323` 明文排除）。**成立。**（唯一要提醒：draft 只改 `.agents`，`.claude` 必須以相同位元組同步，否則 A11 與 `.claude` 檢查保持紅——見 F10。）

**Q2（哪些檢查紅不起來／誤判／在正確文字上變紅？逐條 A1–A11）：**見 F10（逐條推演，未發現對正確 draft 的誤判）、F8（語意不驗）、F9（異體編號漏抓）。補充 A1–A11 要點：A1 靠 `^### Step N` 計數與排序，EN 半形冒號、ZH 全形冒號都被 `section()` 的 `(:|：)` 吃到；A5/A6/A7 的 `section()` awk 先 `/^##+ /{p=0}` 再比對設 `p=1`，對 `### Step N` 標題行順序正確（先清後設、再印）；`part Verification` 用 `/^## /` 只對 H2 重置、不會被 `### ` 或 `- **Verification**` 誤觸，只取最後一節。**沒有「正確文字卻變紅」的案例。** 最大實質問題不是誤判，而是 A1–A11 全是字樣層、**分支語意與交棒完全不驗**（F2、F8）。

**Q3（K4 每個子句，英文與中文各在哪、哪些漏／說反／兩語不一致）：**逐句比對後，EN 與 ZH **一致、沒有漏或說反**：
- 只在 clean 後問、否則略過並告知：item 1（draft EN 69／ZH 181）✓（但見 F1 的流程圖矛盾）。
- P＝Step 2 印出路徑的語系：item 2 ✓（但見 F5）。
- offer＝locale list 去 P、去已存在翻譯；無剩就不問：item 2 ✓。
- 代號或 `none`、空白＝`none`、不在選項內就重問：item 3（draft EN 77-80／ZH 189-192）✓。
- 規格已寫明就照做不問：item 3 ✓（但見 F4 與 pipeline 相衝）。
- 四個狀態分流：item 4 ✓（但狀態 3 的理由見 F3）。
- 照 Step 4 item 6、對 Step 4 第三 Verification 點讀：item 5 ✓。
- 以 `challenge:validate` exit 0 且無 TODO 收尾、壞了修了再驗：item 5 ✓。
- 不重跑 L1–L3：item 5 ✓。
兩語一致性抽查（item 1/2/3/4/5/6 與 Verification bullet）全對齊。**大致成立**，風險落在 F1/F3/F4/F5 指出的語意面，不在語言不一致。

**Q4（Step 7→wxl-verify→Step 8 交棒會不會停半路／重印摘要；狀態 3 恢復與從 Step 1 進入時 `<P>` 還拿得到）：**
- 停半路／不印摘要：**是，真風險**，見 F2（wxl-verify Step 1 clean 說 stop；摘要已搬到 Step 8；交棒含糊）。
- 重印摘要：**低風險**。摘要現在只在 Step 8 item 6；wxl-verify clean 印的是「通過層級」訊息、非 wxl-create 的完成摘要，舊版也是兩段，不算重印同一段。
- `<P>`：**從 Step 1 全流程進入**，Step 2 會印 brief 路徑、拿得到；**狀態 3 恢復**（resume 到 Step 3）原始 Step 2 stdout 多半還在脈絡，邊界可用；**但獨立／fresh 進入 Step 8**（V6 run 2 式）skill 沒有從 `range.json` 取 P 的 fallback、拿不到——見 F5。

**Q5（V6 的做法與判準哪裡可能空過）：**
- 答 `none`→`create:translation` 不跑→item 4、5 零證據（F6）。
- run 2 被外部告知 gate clean、直接進 Step 8→Step 7→8 交棒與 F2 的摘要行為零證據（F6）。
- PAT1 掃 transcript：沉默即過、異體編號漏抓；control run 只部分擔保（F9）。
- 「offer `en` 與 `none`」這項檢查用外部給的 P，沒驗 Step 8 自行由 Step 2 推 P（F5）。
綜合：V6 對本票**核心新行為**（翻譯子流程＋交棒）基本空過，只證了「Step 1 問句不用數字＋Step 8 會問且 offer 正確」。

**Q6（plan 有無引用錯的行號／列號／事實）：**
- 行號：抽查 plan「Table」與「Menus and wording」所有引用（EN 35-36/78-80/81/84/85/88/90/104/181/210-216/215；ZH 35-36/78-80/81/84/85/88/95/159/184-188/187）**與我讀到的檔案逐一吻合**。`create-translation.ts:14-19` 引用正確。**行號成立。**
- 事實瑕疵：F3（狀態 3 理由）、F7（item 5 閱讀範圍）是 plan 的事實/措辭不準。極輕微：row 17 把 `sentence-map.test.ts`（E1/Z1 是 README／pipeline 的句子，見 `T-0086:177`）在「Where it changes」標成「none (Step 2)」，E1/Z1 不在 skill Step 2，標註略不精確但無害。
- 另一事實查核：plan「skill-sources.json / skills-lock.json 無 wxl-* 條目」——我對這兩個 glob 搜 `wxl-` 無結果，與「無 wxl-* 條目」一致（弱支持）。`.agents/skills/wxl-create/` 確有 `agents/openai.yaml`（與 plan「兩樹唯一差異」說法相容；A11 本就只比對兩份 SKILL）。

---

### 建議的過濾優先序
P1：F2（交棒／摘要 regression 且無覆蓋）。
P2：F1（流程圖 vs item 1）、F3（狀態 3 理由）、F4（K4 vs pipeline，已列待使用者）、F5（`<P>` 無 fallback）、F6（V6 核心空過）。
P3：F7、F8、F9、F11，及 F10 的「draft 只改 `.agents`、須同步 `.claude`」提醒。
成立：Q1（無漏字樣）、Q2/F10（檢查無誤判）、Q3（K4 兩語一致）、Q6 行號正確。
