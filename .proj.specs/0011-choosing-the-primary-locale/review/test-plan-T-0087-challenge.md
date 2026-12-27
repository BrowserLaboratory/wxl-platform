# T-0087 test plan 的反方檢查（draft 1）

`harness-challenger` 在 2026-12-27 對 draft 1（base `2293b4c`）所寫的原文；唯一的改動是把本機 worktree 的絕對路徑改成相對路徑。它的行號與列號指 draft 1，那一稿沒有單獨 commit。處置在票 T-0087 的 Comments。

---

# 反方檢查：T-0087 Test plan (draft 1)

受審檔案：`.proj.tickets/0011-choosing-the-primary-locale/T-0087-create-wxl-asks-the-primary-locale.md`（「## Test plan (stage 5)」整節＋Comments）。

## 總評（先講結論）
核心紅/綠判定與 mutation 設計**大致站得住**。我逐一核對了程式與 25 個既有測試檔中與本票相關的檔案：「22 轉紅＋1 變質」的清單我能用讀的對上（下方 F12 列出核算），MW17/MW10 這兩個被點名的 guard 設計都正確且 row 16/row 10 的斷言確實抓得到。找到的問題多屬 P2（帳目、涵蓋邊緣、未寫 fixture 的風險、代價表缺漏），沒有會讓整份計畫邏輯崩掉的 P0/P1。以下逐項（對應你的 1–8）回報，含站得住的。

---

## 1. 認領列 × 期望 vs traceability

**F1（P2，信心中）「Unedited, must stay green」清單列了本票會加新測試的檔案。**
票 185–191 行把 `layout-move`、`run-preflight`、`upgrade-grammar`、`upgrade-record`（以及 `messages`）列為「Unedited, and must stay green」，但 Table 的 row 1（F14，scope `layout-move`）、row 2–4（W2/W3/W4，scope `run-preflight`）、row 5（W5，scope `upgrade-grammar`）、row 10（W16，scope `upgrade-record`）都往這些檔案**新增**測試。合理解讀是「既有測試不被改寫、維持綠」（這點我核對屬實：`layout-move.test.mjs` U133、`run-preflight.test.mjs` 文法/衝突案、`upgrade-grammar.test.mjs` rejected 案、`upgrade-record.test.mjs` ①–⑦ 都不碰 create-path 的 range.json 或新 flag，確實維持綠），但「Unedited」字面會讓做 coverage report 的人誤以為整個檔案不動。
- 定讞觀察：在這些列旁註明「既有測試不變、本列新增測試」，或把標題改為「既有測試維持綠」。

**F2（P2，信心低）`messages.test.mjs` 身分矛盾。**
票 29 行 Files 把 `messages`(.test.mjs) 列為要編輯的測試，但 Table 無任何列 scope 為 `messages`，且它又被列進 185 行「Unedited」。新訊息（S7、S7-INVALID、S6-PRIMARY-LOCALE、CW-E16）的 zh-TW 用字品質（全形標點、GLOSSARY 詞如「主語系／短連結」）沒有像 `messages.test.mjs` 對既有訊息那樣的專屬斷言，只在 setup-questions(row 11/13)、failures(row 22) 以 literal pin 住。這是可接受的（literal 即是用字檢查），但 Files 清單與實際列不一致。
- 定讞觀察：確認 `messages.test.mjs` 這一票到底動不動；若不動，從 Files 移除。

其餘認領列的輸入與期望我比對 traceability W1–W18、L2–L5、L8、F14、C1/C2/C6/C12、V1/V2，**對得上**（Record 兩鍵順序、S7 位置、D12「選 zh-TW 不產生」、L8 import 失敗→CW-E16 皆一致）。

## 2. 每列的 Red（first 真紅 / guard 的 mutation 真能殺）

**站得住（抽查，皆正確）：**
- row 1 F14：`.vitepress/locales.ts:9` 有 `DEFAULT_PRIMARY_LOCALE='zh-TW'`，`src/layout-move.mjs:9` 只有 `LOCALES`、無 default → 「first: no such export」屬實；MW1(default='en')→row1/6/8 成立。
- row 2–5 文法：對照 `src/argv.mjs`，`--primary-locale` 今天走 line 89 unknown-flag throw，故空白形名 `--primary-locale`、`=`形名整個 token `--primary-locale=en`。實作後它進 VALUE_FLAGS→createOnlyFlagsSeen(line 113/141)。所以 row 5「`=`形今昔不同→first；空白形今昔相同→guard(MW5)」完全對應程式（Comments 294–297 的實測也一致）。
- row 16 MW17（你點名）：**guard 設計正確**。`src/questions.mjs` ask() 於 EOF 丟 `QuestionEofError`；若 MW17 把 S7 的 EOF 當 Enter，`collectInteractiveAnswers` 會續走 printSummary→再 ask→EOF→CW-E15，**summary 會被印出**；row 16「stdout ends with S7's line, so no summary was shown」正是殺 MW17 的斷言，CW-E15 與 exit 相同但 summary 之有無可區分。成立。
- row 10 MW10：**guard 必要且正確**。create 路徑測試（row 6–9）本來就要 primaryLocale，殺不到「writeRangeJson 內塞預設」；只有升級/pristine 的兩個暫存 range.json 會洩漏預設（merge 不比 range.json，P-1）。row 10 直接數暫存夾下 range.json 的兩次寫入須 byte-equal 僅 upstream，確實補住 create 測試的盲點。計畫對此的說明正確。
- MW7/MW9/MW12/MW19/MW20/MW21/MW22/MW23/MW24/MW30/MW31 我逐一推演，皆能被所列列殺（細節略）。未發現「會因別的檢查得到同樣輸出而存活」的假 guard。

**F3（P2，信心中）row 27 的「first: CW-E16」措辭不嚴謹。**
`bin/create-wxl.mjs` 的 deps（95–125 行）目前**沒有** `loadRedirects`。到 cycle 6 之前，run.mjs 若呼叫 `deps.loadRedirects()`（undefined）會丟 TypeError。Reading #1 說「loading the copy 或 redirectsFor 丟的都是 CW-E16」，但「缺 dep」不是「loading the copy」，可能落 CW-E14。row 27 只需要「first ≠ exit 0」即算紅，故結論不受影響，但措辭「→CW-E16」未必準。
- 定讞觀察：在 scratch 以缺 loadRedirects 的 bin 跑一次，確認落 E16 還是 E14。

## 3. 會全綠但行為錯的實作（想了 >5 種，皆被抓）
1. primaryLocale 寫在 upstream 之前 → MW9/Record 整檔比對（row 6/7/9）抓到。✓
2. 互動答案被丟、只記 flag → MW12（row 12/15）。✓
3. 為 en 產生的卻是預設語系的 _redirects → MW19（row 18/19/27），row 18 另比「≠ zh-TW 的 real text」。✓
4. 檔案在 move 之後寫到 target（commit 不含）→ MW22（row 18/21，write-scope）。✓
5. zh-TW 也去跑產生器／覆寫封存檔 → MW21（row 20/8）＋ RF sentinel bytes（row 8/20 斷言 _redirects 仍是 sentinel）。✓
6. writeRangeJson 在升級/publish 也塞預設 → MW10/row 10（見上）。✓
**未被抓但影響小**：若 create 路徑用 `generateRedirects(tree)`（寫完 range.json=en 後再讀）而非 `redirectsFor(tree,'en')`，位元組相同，沒有列能分辨。對 create-wxl 行為等價（D11 要求 redirectsFor 主要是為 fork:init 的先後序），**不構成行為 bug**，僅記錄。

## 4. 全稱句涵蓋
**站得住**：Limits 已明列「every created range has primaryLocale」涵蓋 row 6–9,12,15,18,19,27，並誠實標註「引擎失敗後仍留下的靶場，只對 zh-TW 由 engine-apply (a) 比對」。
**F4（P2，信心中）en 版「引擎失敗後靶場仍在」未測。** `engine-apply.test.mjs` 的 (a) 用預設 zh-TW；row 30（W17 含 site-name）是 exit 0。故「以 `--primary-locale en` 建立、引擎在 step 11 失敗、靶場於 step 10 已就位並保有 step 9 產生的 _redirects 與 primaryLocale=en」這條組合沒有直接列。_redirects 在 step 9（引擎之前）產生，是會留下的。
- 定讞觀察：加一列 en + 引擎失敗（如 `ENGINE_READY_FIXTURE_NO_A9`＋`--primary-locale en`）確認留下的 range.json/_ redirects 皆為 en。

## 5. 既有測試清單（22 轉紅＋1 變質）
**F12（核算，站得住，信心高）**：我讀完所有 create-path 檔案，22 紅可對上：`run-no-setup`(tracer2+override1=3)＋`pristine` P4(2)＋`engine-apply`「(a)」(1)＋「last successful」(1)＋`setup-questions`(14：first pass2/invalid1/second pass2/summary n2/EOF(c)1/summary origin3/line buffering1/decision D1/clear-1 1)＋`write-scope`(1)=22；變質1＝`setup-questions`「(d) EOF at S6」（S6 變第 7 題，eofAt 要移到 7）。全部屬實。

**沒有漏掉會轉紅的**（我用讀的查了未跑過的檔）：
- `run-target.test.mjs:92–93` 讀 range.json 但只 `JSON.parse(...).upstream.commit`（非整檔比對）＋`EXPECTED_FILES`（含 range.json、無 _redirects，預設 zh-TW 不產生）→ **維持綠**，計畫列它綠正確。
- `run-download`、`escaping`：無 range.json／互動斷言 → 綠。✓
- `run-git` C35：非互動預設 zh-TW、GIT_FIXTURE 無 platform/public/、只查 tracked==onDisk 與 status 乾淨、不比 range.json 位元組 → **維持綠**。✓
- `signals`/`failures`：全走 `--no-setup` 或非互動無 flag（預設 zh-TW）、PRISTINE_FIXTURE 無 platform/public/，D12 下不觸 step-9-redirects → **維持綠**。✓
- `upgrade-move-record`/`upgrade-move-when`/`upgrade-base`/`publish` 等已含 `primaryLocale` 斷言，但都走**升級/publish 路徑**（byte-preserving rewrite／X7），本票不改這些路徑 → **維持綠**。這也佐證基底 2293b4c 已落地 fork:init 與升級的 primaryLocale 處理。

## 6. Windows / Node 22&24 / fixture / 連網 / HOME
- **連網**：Convention 已規定 fetchArchive 為 fixture、spawn bin 以 `--import` stub 擋 fetch。row 27/28 的 bin 需靠 stub 供真 repo archive 讓 `redirectsFor('en')` 能在解壓樹上產出 real text——**成立但沉重**，是個假設風險。
- **HOME**：`helpers/deps.mjs:25` 預設 HOME 為獨立 tmp；`bin.test.mjs` envFor 用 `process.env.HOME ?? ''`。row 27 註明「HOME is a temporary folder with an identity」，須自備 git identity 才能讓 en 的 real-git commit 不只停在 CW-W02。未見用真 HOME 之虞。✓
- **Node**：`redirectsFor` 來自真 .ts，vitest 會轉譯（`helpers/deps.mjs:9` 已直接 import .ts）；bin 跑 prepareDist 後的 .mjs（已剝型別），票註明 Node≥22.13。跨 22/24 皆可。✓
- **F5（P2，信心中）row 19 新 real-git 測試未提 Windows timeout。** `run-git.test.mjs` 既有 real-git 列都掛 `{ timeout: 30000 }`（Windows runner 慢）；row 19（L2 first commit，real git＋RF）是新列，計畫未提需同等 timeout。
- **F6（P2，信心中）RF fixture 一致性風險（未寫，無法驗證）。** `redirectsFor` 先過 `checkSourceLayout`（`source-layout.ts:140` 只要「主語系 home page」）再 `numericRules`（**任一 brief 無 declaration 即 throw**）。RF 描述含「兩語系各一、只 zh-TW 一、只 en 一」三個 challenge，若未為全部 slug 附 `platform/challenge/<slug>/challenge.yaml`，或「zh-TW 頁與 pages 資料夾」名字撞語系名（觸 PL-E09），則 `redirectsFor('en')`／`('zh-TW')` 會丟而非產出 real text，row 18/19/21/24/27 與「real text」產生全部連鎖壞。
- 定讞觀察：寫 RF 後，先在測試裡對兩個 P 各跑一次 `redirectsFor` 確認不丟、且兩者 real text 互異（old-address section 僅 zh-TW，故會異）。

## 7. 威脅模型 A/B/C 與 Readings
**F7（P2，信心中）A 為建議公平，但其所依賴的缺口是真的。** `src/run.mjs:44–48` 的 `validateSourceRecord` 只 `for...of Object.entries(files)` 逐一比對**紀錄裡列出的**檔案，不保證紀錄涵蓋產生器實際 import 的全部模組；故「少列一筆且改該檔」可載入未核對模組（Comments 已實測）。A（不改）接受此殘留，理由「與連雜湊一起改同級、TB1 已寫明、X8 發布端已擋」尚屬公平。
- 未列出的第四選項：於 `loadRedirects` 載入後交叉比對「實際 import 到的模組集合 == redirectsFiles 鍵集合」（比 B 更精準、不受 dist/ 夾雜檔如 `.DS_Store` 影響）。B 的代價「夾雜檔→每次 CW-E13」為真，但此選項可避開。建議把這個變體擺給使用者一併權衡。
- 定讞觀察：使用者是否願接受「手改套件可載入未核對模組」此殘留（屬設計選擇）。

**Readings 五點**：#1/#2/#3 由 spec 推導、#4 是為「bin 在舊 Node 載 messages.mjs 不可依賴 yaml」的實作選擇、#5（無 platform/public/ 的封存檔→CW-E09）由 D12/實測界定。**我不認為其中任一點其實是該由使用者拍板的設計選擇**；#5 稍邊緣（「create-wxl 不替老師建 platform/public/」是政策，但 D12 已含、且只經 CREATE_WXL_COMMIT 測試可達），信心低。

## 8. 決策代價表
大致與程式相符（D1「只說值不合法、不列可用值，與 --lang 同」屬實；D2「餵固定答案的腳本會錯一格」屬實——亦影響 Comments 現況輸出的互動轉錄由 5 題變 6 題；D5/D8/D12 皆對）。

**F8（P2，信心中）缺一個老師會踩的代價：選 `en` 會讓日後每次 upgrade 都在 `platform/public/_redirects` 衝突。** traceability D13 已載明「An en range always differs from the base there, and the measured merge conflicts as soon as upstream adds a challenge」。但票的決策代價表（D1–D12）只對使用者列「選 en 的直接代價」，未提這個**反覆性**的升級衝突成本；使用者此刻正是在替 create-wxl 開啟 en 主語系。雖然 merge 行為屬升級票，但成本由此處的選擇觸發。
- 定讞觀察：在代價表（或給使用者的 zh-TW 段）補一句「選 en 後，往後 upstream 一加 challenge，升級就會在 _redirects 衝突，要跑 `pnpm redirects:generate` 收斂（D13/C5）」。

**F9（P2，信心低）D1 代價未提互動與 flag 不一致。** 經 flag 給錯值只說「值不合法、不列選項」；但互動 S7-INVALID 會列（「answer 1, 2, en or zh-TW」）。代價表只寫 flag 面。

---

## 其他（帳目）
**F10（P2，信心中）AC 清單把本票實作的項目標為「closed by T-0088」且 T-0088 不在 blocked_by。** 票 37–44 行：AC-4(F14)、AC-16(C1/C12/C2/C6)、AC-17(V1/V2) 註「closed by T-0088」，但 Table row 1、row 31–34 與 Stage 8 的 V1/V2 都在**本票**測試這些內容；blocked_by 僅 [T-0084,T-0085,T-0086]。可解讀為「文件 AC 由 epic 最後一票 T-0088 整體關閉、各票帶自己的列」（尚屬合理），但與「closed here」並列時易混淆擁有權與落地順序。
- 定讞觀察：確認 T-0088 與本票對 READMEs/GLOSSARY/V1-V2 的分工，及 AC 關閉條件。

**F11（P2，信心低）row 35 D23 斷言範圍 vs 本票不碰 scripts/。** 我已確認 `scripts/generate-redirects.ts` 於 2293b4c **已含** `redirectsFor`（409–413）與 `refuseLinkedTarget`（394–402），本票不需動 scripts/；故 `git diff ... -- platform scripts ...` 應為空成立。但這也意味本票高度依賴「0011 的產生器側（L6/L7/D24）、fork-init 的 --primary-locale、升級的 primaryLocale 皆已落地於基底」——若其中任一其實尚未進 main，blocked_by 清單（缺這些票）可能不足。
- 定讞觀察：確認 F-area、升級 primaryLocale、產生器 L6/L7 的落地票是否都已在 2293b4c 的祖先中。

---

## 相關檔案（絕對路徑）
- 票：`.proj.tickets/0011-choosing-the-primary-locale/T-0087-create-wxl-asks-the-primary-locale.md`
- 程式：`.../create-wxl/src/{argv,questions,run,run-shared,pristine,layout-move}.mjs`、`.../create-wxl/bin/create-wxl.mjs`、`.../create-wxl/test/helpers/{deps,fixtures}.mjs`、`.../scripts/generate-redirects.ts`、`.../.vitepress/{locales.ts,source-layout.ts}`
- 既有測試（已讀核對）：`.../create-wxl/test/{layout-move,run-no-setup,setup-questions,engine-apply,write-scope,pristine,failures,signals,run-git,bin,run-preflight,upgrade-grammar,upgrade-record,language,messages,run-next-steps,run-target}.test.mjs`
