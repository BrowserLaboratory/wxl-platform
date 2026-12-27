# T-0090 test plan 的反方檢查（harness-challenger 原文）

審的是 `46b91ed` 的 test plan 第 1 稿與 spec 第 4.10 版。更動兩處：把本機絕對路徑改成 repository 的相對路徑，把一個大陸用詞改成「交給」。處置寫在 T-0090 的 Comments。

---

## 反方檢查：T-0090 spec 勘誤與 test plan

我讀過的來源（皆 worktree 絕對路徑）：
- 票：`.proj.tickets/0011-choosing-the-primary-locale/T-0090-translation-target-unknown.md`
- traceability：`.../.proj.specs/0011-choosing-the-primary-locale/traceability.md`（D17 行73、reason 8 行282、T15 行515、AC-13 index 行588、Type×boundary 行349、狀態3理由8 行271-283）
- spec：`spec.en.md`（行14-15、142-144、209-210）、`spec.zh-TW.md`（行72、104）
- 程式：`scripts/create-translation.ts`（`isTaken` 行98-105、caller 行159-193）
- 測試：`tests/unit/scripts/create-translation-run.test.ts`（`refuses` 行375-404、`leavesRedirects`、T9 行1077-1173、D15(33) 行517、helper 行358-404）
- 版面：`.vitepress/source-layout.ts`（`isExcluded`/`dist` 行12-20、walk 行83-115）
- 探針：`.proj.specs/.../review/probe-T-0090.mjs`
- skill：`.claude/skills/wxl-create/SKILL.md`（Step 8 行190-244、改句 行210）與 `SKILL.zhTW.md`（行190）
- 檢查：`.proj.specs/.../review/checks-T-0089.py`（A9 行122-126、A10 行135-137、A11 行138-141）
- `docs/agents/review.md`、`docs/agents/workflow.md`、`tickets.md`

先說結論：主結構站得住。我重建的成品碼是「`isTaken` 對 `ENOTDIR` 以外的錯誤改成往外丟、caller 以 try/catch 轉成 text 2、位置仍在 reason 7 之後 reason 9 之前」。在這個前提下，我逐一推演 MN1–MN15、MS1、MS2 對第 1–12 列的效果，大多成立（詳見 CH-11 與下方「站得住」）。以下是我找到的異議，含不確定與低嚴重度，全部列出由你篩選。

---

### CH-1 text 2 的補救語句對非權限錯誤（EIO 等）不成立 ——（問 d）
- 位置：`traceability.md:282`、`T-0090...md:60`（Text 2 定義）、對應第 6 列。
- 證據（直接）：text 2＝`Could not check for an existing translation (<code>): .... Make sure that you can open the folders above it, then run the command again.`；reason 8 行282 明寫觸發條件是「`lstat` fails with a code other than `ENOENT` and `ENOTDIR`」，第 6 列正是注入 `EIO`。（推論）「open the folders above it」是權限/穿越的補救，對 `EIO`（I/O 錯誤）或 `ELOOP`（上層連結環）無效，但訊息仍叫老師去「打開上層資料夾再重跑」。
- 影響：第 6 列斷言 text 2 帶 `EIO` 成立，但補救文字對該碼是誤導；不致傷害（什麼都沒寫），但指引不準。
- 信心：中。嚴重度：P2。
- 定案觀察：枚舉 `lstat(target)` 真正可能丟的碼（EACCES/EIO/ELOOP/EISDIR…），判斷補救語句是否該改成與碼無關的中性措辭，或只在 EACCES 時給權限建議。
- 建議：把補救句改成不預設權限成因（例如只說「確認上層路徑可以存取後再重跑」仍偏權限；可改為「修好上面的原因後再重跑」）。

### CH-2 改寫後的 skill 句子（5a）對結束碼 3 的歸因不精確 ——（問 d、f）
- 位置：`SKILL.md:210` 改句、`T-0090...md:267-268`（5a 文字）、Limits `:151`。
- 證據（直接）：新句英「another program may have made it, or put something in it, while the command ran」、中「別的程式可能剛好建了那個資料夾，或在裡面放了東西」。（推論）看 `create-translation.ts:189-192`：若別的程式剛好建了那個資料夾 → `mkdir(folder)` 丟 `EEXIST` → `codeOf==='EEXIST' ? refuse(taken)` → 結束碼 **1**；若別的程式把 `index.md` 放進本次剛建的資料夾 → `writeFile(flag:'wx')` 丟 `EEXIST` → 一樣 **1**（D18 行73/行74：資料夾留著）。也就是說，5a 兩個被點名的情境實際上走到結束碼 1，不是結束碼 3。真正讓結束碼 3 訊息說錯的是 Limits 寫的更窄競態（`mkdir` 以非 `EEXIST` 碼失敗、且同一瞬間權限改變）。
- 影響：row 11 斷言「新原因是真的」，但這個原因與它所掛的結束碼 3 分支對不上；它描述的其實是結束碼 1 的競態。安全行為（不自動刪、問 keep/delete）不受影響，所以無傷害，但說明失真。
- 信心：中。嚴重度：P2。
- 定案觀察：把結束碼 3 的所有程式路徑列出，確認是否存在「資料夾現在在、但不是本次建」而又不經 `EEXIST` 的路徑；若只有超窄競態，考慮讓 5a 直接講那個競態（或在 fix 後索性拿掉結束碼 3 的「可能說錯」警語，因為 SEC-6 主因已改走結束碼 1）。

### CH-3 「換成另一個答案時」表對問題 1 的 row 6 判斷錯誤 ——（問 e）
- 位置：`T-0090...md:127`（Q1-other 列）。
- 證據（直接）：表寫「只有確定有東西才拒絕 → rows 3, 5 and 6 expect status 3 and today's text；MN6 becomes the code。Row 6 then also needs `platform/en/challenge/`」。（推論）1b＝「lstat 失敗就改用列出資料夾看名字」。第 6 列是 `EIO` 注入在 `lstat(target)`、且補上 `platform/en/challenge/` 後：列出該資料夾成功、看不到 `sample` → 不拒絕 → 進入建立；該列**沒有任何寫入屏障**（EIO 只在 lstat，mkdir/writeFile 是真的）→ 建立成功 → 結束碼 **0/2**，不是 3。row 3、row 5 在 1b 下確實是 3（它們有寫入權限屏障 0444），但 row 6 不是。
- 影響：使用者若改選 1b，計畫宣稱 row 6 期望狀態 3 是錯的；會誤導 1b 分支的實作與驗收。
- 信心：中。嚴重度：P2。
- 定案觀察：把 1b 的 row 6 具體寫出（EIO 之後列出資料夾、無寫入屏障時的結果），確認是 0 還是 3。
- 建議：Q1-other 把 row 6 從「status 3」清單移出，或改配一個帶寫入屏障的 fixture。

### CH-4 問題 1 的 1a 代價漏列「密封但非空」情境（即 SEC-6 本體）可用 readdir 給更準訊息 ——（問 e：漏掉的選項/代價）
- 位置：`T-0090...md:234-235`（Q1 代價表）、第 1 列、`source-layout.ts` walk。
- 證據（直接+推論）：0444＝`r--`：`readdir` 需讀取權限（成立），`lstat` 子項需執行權限（失敗）。第 1 列的版面檢查本來就已對 `platform/en/challenge/` 跑過 `readdirSync`（行85）並看到 `dist`（才略過），所以「那裡有東西」這個事實其實已拿到；但 1a 只做 `lstat`、失敗就報 text 2「無法確認」。因此在正是 SEC-6 的情境（密封資料夾下有真翻譯），1a 給的訊息比可達成的「Translation already exists」更含糊。代價表只列了「密封且空」那格（3→1），沒提這一點，也沒評估「exit 1 + 用 readdir 產生較準訊息」的混合選項。
- 影響：使用者在不完整的代價資訊下選了 A；一個折衷選項沒被攤開。
- 信心：中。嚴重度：P2。
- 定案觀察：確認 0444 下 `readdir` 必成功而 `lstat` 必 EACCES（可用 probe `--calls` 看三個系統呼叫）；若成立，混合選項技術可行。
- 建議：在 Q1 代價表補一列混合選項與其成本（多一段 readdir、不分大小寫磁碟的比對風險），由使用者再確認（A 已定案，可只作記錄）。

### CH-5 cycle 2 的 10 個案例非 red-first，偏離 hard rule 2 / /tdd ——（問 a：計畫結構）
- 位置：`T-0090...md:116-121`（Cycles）、`docs/agents/workflow.md:108-111`。
- 證據（直接）：cycle 1 只有 row 1 是「first: status 3 today」紅先行；cycle 2（rows 2–8，共 10 案）寫「none expected; each guard is shown red by its mutation」。（推論）單一 cycle-1 改動一次讓 rows 2–8 全綠，它們不是各自紅先行；workflow 行109 明指「一次寫完全部測試＝horizontal-slicing anti-pattern」。此處行為在 cycle 1 已存在，所以是驗證真實行為、非想像行為，計畫以 mutation testing 當替代證明。
- 影響：嚴格 red→green 被 mutation 論證取代，屬流程偏離，可能需使用者對「每段一輪」的既有授權再確認是否涵蓋這種批次綠。
- 信心：中。嚴重度：P2。
- 定案觀察：對照 memory `t0077-orchestrator-rules`／test-plan-gate 授權範圍，確認批次綠＋mutation 是否算核准過的作法。
- 建議：若要守 red-first，可把 rows 2–8 拆成多個 cycle，各自以其 mutation 先證紅；否則在票裡明記這是經授權的偏離。

### CH-6 第 4 列的 dangling link 無法用現有 `refuses` helper 表達；且 rows 1/2/4 在密封父層下路徑等價 ——（問 c）
- 位置：`...run.test.ts:368-404`（helper `link?: [path, 'folder'|'file']`、行382-385）、`T-0090...md:73`（第 4 列）、`:59`（「helpers … used as they are」）、`:29`（Files：「cases added, none edited」）。
- 證據（直接）：現有 `refuses.link` 只 `symlinkSync(join(outside, c.link[1]), at)`，`c.link[1]` 限 `'folder'`/`'file'`，兩者都存在於 `outside` → 做不出懸空連結。（推論）要測懸空連結得改 helper（違反「none edited／used as they are」）或改用 `prepare` 繞。再者：0444 密封父層下，`lstat(target)` 在父層就 `EACCES`，連結/懸空連結/檔案/資料夾都丟同一個 EACCES → rows 1、2、4（含兩案）與 row 1 走完全相同程式路徑，皆僅被 MN1 殺；四種目標型別在密封下對指令不可見，是完整性填充而非 mutation 鑑別力。
- 影響：第 4 列的實作方式與「helpers used as they are／none edited」宣稱有張力；且「11 cases」含明顯冗餘。
- 信心：中低。嚴重度：P2。
- 定案觀察：檢查 `refuses` 能否不改動就表達懸空連結；若不能，更新票裡的「used as they are／none edited」措辭或改以 `prepare`。
- 建議：第 4 列明記用 `prepare` 造懸空連結、或接受 helper 要擴充。

### CH-7 第 6 列的 `node:fs` mock 複雜度風險 ——（問 c）
- 位置：`T-0090...md:75`（第 6 列）、對照 `...run.test.ts:517`（D15(33) 的 module-mock 寫法）。
- 證據（直接+推論）：第 6 列要「只讓 `lstat` of the target 丟 EIO」。但 `create-translation.ts` 及其相依（`source-layout.ts`、`challenge-validate.ts`、`primary-locale.ts`、`generate-redirects.ts`）都從 `node:fs` 取用 `lstatSync/readdirSync/readFileSync/mkdirSync`；要讓 `readPrimaryLocale`、`checkSourceLayout`、`checkBrief` 仍正常，mock 必須是「路徑感知的部分 mock」（只對 target 的 lstat 丟 EIO，其餘交給真實 fs）。測試檔頂層 helper（`snapshot`/`put`）綁的是真 fs、動態 import 的 script 綁 mock，兩邊要並存。寫錯容易讓測試因錯誤理由過/不過。票只說「Tried in a scratch copy: the mock reaches the script」，是手測、非可重現 artifact。
- 影響：row 6 同時守 MN8/MN9/MN10（EIO 分支、碼寫入、檢查在建父層之前的 NW），若 mock 走偏，這三個保證一起失真。
- 信心：中低。嚴重度：P2。
- 定案觀察：實作後確認 mock 僅擾動 target 的 lstat；跑 MN8/MN9/MN10 三個 mutation 確認 row 6 各自變紅。

### CH-8 「root suite must report 8 skipped cases」基準可能過時/脈絡不清 ——（問 c、a）
- 位置：`T-0090...md:64`。
- 證據（直接）：「In the PR's CI the root suite must report 8 skipped cases, as run 52054105257 did; more means that these rows were skipped.」（推論）「root suite」在本專案指 repo 根測試套件（非「以 root 身分跑」，見 `:78` 行137「the whole root suite」）。NO_MODES=`win32||getuid()===0`、NO_LINKS=`win32`；GitHub Actions ubuntu-latest 為非 root，故新增的 mode/link 列在 CI **會跑**、貢獻 0 skip，計數應維持基準。但 run 52054105257 是 T-0086 時期的執行，之後 T-0087/88/89 已落地、也動了帶 skip 守衛的測試檔；此基準數「8」很可能已非現況。若某 CI runner 其實以 root 跑，整個不變量會崩（mode 列全 skip）。
- 影響：row 的 CI 不變量可能一上 PR 就對不上，造成誤判。
- 信心：低。嚴重度：P2。
- 定案觀察：拿目前 `main` 最新一次 CI 的 skip 數對照，而非 T-0086 的 52054105257；並確認 CI runner 非 root。

### CH-9 不重跑第 3 階段：對「落地後新增規範表面」的審查深度低於 stage 3 ——（問 f；最強反論）
- 位置：`T-0090...md:207-226`、`docs/agents/review.md:53-56`（reverse failure）、`workflow.md:175`（landing 後開新票）。
- 證據（直接）：T-0090 對已落地 spec 新增了「reason 8 cannot-tell」規則、一則新 canonical string（text 2），並改了結束碼契約（密封空目標 3→1，見票 Overridden contracts `:146`）。這些表面在 revision 3（stage 3 受審版本）並不存在。review.md 行55-56 要求「新增規範表面須自審、且檢查與現存規則互斥」；票以 6 列自審表＋一位 `harness-challenger` 代替。（推論）那張自審表主要覆蓋「契約衝突」軸（順序、T9、T4、D18、K4），對 review.md 的四軸中的 completeness/verifiability/red-team 著墨少——沒有人對 text 2 / 新拒絕做 red-team。
- 影響：票把它框成「stage 3 已過」，程序上站得住（frozen prompt 的「nothing implemented yet」確實無法逐字重放，stage 9 也允許開新票），但面向使用者的新文字（text 2）審查深度低於 stage 3。
- 信心：中。嚴重度：P2。
- 定案觀察：決定新 canonical string 是否值得走一次四軸式輕審（至少 verifiability＋red-team），或確認 self-check＋challenger 已足。

### CH-10 tickets.md 的 AC-15 歸屬未反映 T-0090 動了 K1/K4 ——（問 f）
- 位置：`.../tickets.md:17`（claim 只列 T15）、`:77`（AC-13→T-0090）、`:79`（AC-15→T-0088；K1–K4 記在 T-0089）；對照票 AC-15 `:40`「K1 and K4 still hold after the sentence in Step 8 changes」、Files `:30-31`（四個 skill 檔）。
- 證據（直接）：票明確編輯四個 wxl-create skill 檔（test plan rows 11/12 檢 K1/K4/A9/A11），但 tickets.md 的 claim 表只給 T-0090 一列 T15，AC-15 的擁有者映射未記 T-0090 的 re-touch。
- 影響：stage 4 gate 要求「每個 traceability 列被某票認領」為單一真相；K1/K4 雖已被 T-0088/89 認領，但 T-0090 的重動在單一真相表上看不見。
- 信心：中。嚴重度：P2/低。
- 定案觀察：決定 tickets.md 是否該在 AC-15 列加註 T-0090（question 5 的句子變更）。

### CH-11 mutation「Must turn red」欄的多寫/少寫 ——（問 a）
逐條推演結果（成品碼如上）：
- 準確：MN1→{1,2,3,4,5,6,7a}、MN4→{T9 兩個 file 案}、MN6→{3,5,6}、MN7→{5,6}、MN8→{6}、MN9→{6}、MN10→{6 的 NW}、MN11→{7a}、MN12→{7b}、MN14→{T3(18a),(18b)}、MN15→{8}、MS1→{A11}、MS2→{A9}。各列我都確認「指名的 mutation 真的碰得到該列斷言」。
- **少寫（under-listing，但 mutation 仍被殺，非缺口）**：MN5「ENOENT refuses too」只列 T4，實際上會讓**所有**狀態 0 建立案（T4,T5,T6,T7,T13,`lays()`…）變紅；列 T4 足以殺它，但「must turn red」不完整。
- **未被指派為任何列 guard 的額外 mutation（over-coverage，無害）**：MN2、MN3、MN13 都被 rows 1–6,7a 殺，但不是任一列 Red 欄的 guard。合理（多重覆蓋）。
- 影響：mutation 欄作為文件不夠精確，但沒有「某 mutation 無人殺」的真缺口。
- 信心：高。嚴重度：P2/低。
- 定案觀察：mutation 腳本輸出時，核對每個 mutation 實際變紅的案集是否與欄位一致（尤其 MN5）。

### CH-12 是否存在一種寫錯實作讓全綠（問 b）
我沒找到「合理的錯誤實作」能同時通過本計畫＋既有測試。錯誤碼的桶被釘得很好：`ENOENT`→沒東西（T4/T8）、`ENOTDIR`→沒東西/狀態3（T9 file 案 / MN4）、`EACCES`→無法判斷（rows 1–5）、`EIO`→無法判斷（row 6 / MN8）、可進入但不可寫→狀態3（row 8 / MN15）、`EEXIST` 競態→taken（T3(18) / MN14）。唯一**未被釘住**的是 target 本身 `lstat` 的冷門碼——`ELOOP`、`EISDIR`、`ENAMETOOLONG`：300 字 slug 先在 reason 6 被 `isMissing` 擋（T1(15)），所以 `isTaken` 永遠看不到 `ENAMETOOLONG`；沒有任何列固定這些碼。一個對這些冷門碼亂處理的實作會全綠，但這些碼在合理 fixture 下不易到達。
- 證據：`create-translation.ts:89-96`（`isMissing` 吃 ENOTDIR/ENAMETOOLONG）、reason 6 先行 `:154`。
- 影響：桶覆蓋完整；殘留風險僅限冷門碼，實務影響小。
- 信心：中。嚴重度：P2/低。
- 定案觀察：若要封死，加一列把 `isTaken` 的某個冷門碼（如 ELOOP：上層有連結環）釘成 text 2。

---

### 角色要求的四件事
1) **最強反論**：見 CH-9（落地後新增 user-facing 規範表面，審查深度低於 stage 3，卻以「stage 3 已過」陳述）。次強：CH-4（1a 在正是 bug 的情境丟掉 readdir 可得的資訊，代價未攤開）。
2) **未評估的替代**：CH-4 的「exit 1 + readdir 產生較準訊息」混合選項；以及（問 e）各選項外，Q2 可考慮「依 `<code>` 分流兩種補救語」避免 CH-1。
3) **立場所依賴、未驗證的假設**：(a) 成品碼就是「`isTaken` 丟非 ENOTDIR、caller 轉 text 2、位置不變」——若實作改走「整段包 try/catch」會把 T14（brief 不可讀→reason 9）誤成 text 2（但 T14 既有測試會擋）；(b) CI 非 root 且 skip 基準=8（CH-8）；(c) `checks-T-0089.py` 的 A9 BASE（`2293b4c8`，T-0089 cut）與 steps 0,2,3,4,5,6 在 `8096c39` 仍相等——T-0089 只動 Step 1/7/8，應仍相等，但若其中任一步在期間漂移，row 12「both exit 0」會無關 T-0090 就失敗。若 (a) 失敗→T14 變紅即早抓；若 (c) 失敗→row 12 直接不過。
4) **被引用卻不支持其主張的證據**：`probe-T-0090.mjs` 支持「before（現況有 FALSE）」可重現，但票 `:205` 的「套上計畫中的程式再量…沒有不實」是手測、committed 探針跑的是**現況碼**、無法重現該「after」結論（workflow 要求每個驗證帶可重現指令）。真正 after 的 gate 是 stage 8 行51「probe 表不得有 FALSE」，而 text 2 不匹配探針兩個 truth regex → 顯示 `-`，所以探針只能證「沒 FALSE」、**不**驗證 text 2 為真（由 unit rows 1–8 驗）。

---

### 站得住（我查了什麼）
- EN/ZH 同步：spec.en 行142-144 加「and when it cannot tell whether anything does」、spec.zh-TW 行72 對應「無法判斷目標位置有沒有東西」、兩邊 AC-13 都含 T15（en 行210 / zh 行104）。改句 5a 的 EN/ZH 語意一致。
- row 11 的兩條 grep：舊句 `platform/<L>/challenge/`（尾斜線）在 Step 8 內**僅**出現於被改的那一行（EN `SKILL.md:210`、ZH `SKILL.zhTW.md:190`），兩語系對稱移除；新句無 backtick literal。四檔→零、零→四檔成立。
- `checks-T-0089.py` A10（Step 8 EN/ZH literal 集合相等）：被移除的 `platform/<L>/challenge/` 在兩語系對稱消失、別處不再出現，集合仍平衡→A10 綠；A7 需要的 token（含 `platform/<L>/challenge/<slug>`、exit status 0–3）皆保留→A7 綠；A9 只比 steps 0,2,3,4,5,6（不含 Step 8）→改 Step 8 不觸發。
- 理由順序：現況碼 reason 7(`:157`)→reason 8 isTaken(`:161`)→reason 9(`:164-173`)，成品碼不動位置，故 7a→reason 8(text2) 先於 reason 9、7b→reason 7 先於 reason 8，皆成立。
- D17/T15/AC-13/Type×boundary 一致（traceability 行73/515/588/349）；T15 與 T9 不互斥（排除 ENOTDIR，MN4 守此界）；與 D18（寫入前檢查）、K4（結束碼 1＝轉述錯誤換語系，票 `:270`）不衝突。
- NW 保證：成品碼在 `isTaken` 階段即 refuse、在任何 `mkdir` 之前，故 rows 5/6「no folder above the target made」成立；MN10（檢查移到建父層之後）被 row 6 的 NW 快照抓到。
- fixture 細節：`refuses` 快照在 chmod 前取、finally 還原、還原後再取第二張快照（`:387-401`），chmod 不改 mtime→NW 比對成立；slug `dist` 因 `source-layout.ts:17` 把 `dist` 段排除，才讓資料夾/連結目標能越過版面檢查到 reason 8（故 row 1/4 用 `dist`、row 2 用 `sample` 檔案不被遞迴）；`other` 的翻譯需在每個權限列移除（否則 0444 下遞迴進 `platform/en/challenge/other` 觸發 reason 4）——票 `:63` 已載明。slug `dist` 題目需 `platform/challenge/dist/challenge.yaml`＋`platform/<P>/challenge/dist/index.md`＋（row 1）`platform/en/challenge/dist` 翻譯。
- 「為什麼不重跑第 3 階段」：review.md 行49-51（兩輪上限）、frozen prompt（hard rule 3）「nothing implemented yet」確實無法逐字重放、workflow 行175「landing 後開新票」——程序依據成立（深度疑慮見 CH-9）。
