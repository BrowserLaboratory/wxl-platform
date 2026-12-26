# T-0085 test plan 的反方檢查（draft 1）

`harness-challenger`（claude-opus-4-8）在 2026-12-26 對 `f2fc36f` 上的 draft 1 所寫的原文；改動只有兩種：把本機 worktree 的絕對路徑改成相對路徑，並依 `AGENTS.md`「Language」修正三處用語。它的行號指 draft 1，M1–M9 是 draft 2 的 MU1–MU9。處置在票 T-0085 的 Comments。

---

## T-0085 test plan（draft 1）對抗性審查

審查對象：`.proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md`「Test plan (stage 5)」。我已實際打開並推演了 `upgrade.mjs`、`merge-plan.mjs`、`merge-apply.mjs`、`upgrade-report.mjs`、`messages.mjs`、`layout-move.mjs`、相關 helper 與既有測試、兩份 README 與 traceability。整體而言這張表大致站得住，但有數個需要修的點。以下逐項（1–9）回報，再附上站得住的清單。

---

### 項目 1：缺的邊界 / 「不測」三項

**F1（P2，信心中）U7 的 P-2 類案例（a、b，以及 no-write 的 d、h）「own evidence」過弱，無法證明 fixture 真的到達它宣稱的合併列。**
- 證據：plan 表（ticket:88-103）對案例 (a) 的 evidence 只有「bytes `RB`；`R2: updated 0 added 0 deleted 0`」。但依 `merge-plan.mjs:458`（`if (eq(b,t)) continue`）與 `classify`（`merge-plan.mjs:265-280`），若 fixture 誤建成 base/target 根本沒有 `platform/public/_redirects`（b=t=null），`eq(null,null)` 為 true，同樣走 P-2、同樣得到 bytes `RB`、`R2 0/0/0`。觀察值完全一樣，測不出「真的在 `_redirects` 走了 P-2」。(d) `RT/RB/RT`（M4）同理：b 缺席時改走 M9，但若 o=RT、b 缺席、t=RT 仍是 M4/無寫入、bytes `RT`、updated 0 —— 無法區分。
- 影響有限：這些都是「不印 NEW」的 guard 列，結論（無 `redirects:generate`）在誤建 fixture 下仍成立；只有「證明到達哪一列」這句被 plan 高估。寫入類案例（c、i、f、g、j、k、l）的 evidence 反而夠強（誤建會改變 bytes/counts/attention）。
- 怎麼定案：對 (a)(b)(d)(h) 另外斷言 base/target pristine 目錄確實列出該路徑（例如 `listFilesRecursive` 或直接斷言 `b`/`t` 內容），或在 fixture 建好後讀回 archive 確認三邊都有檔。
- 建議：把 plan 裡「which shows the fixture reached its merge row」對這四列降級為「結論成立」，或補一條 fixture 完整性斷言。

**F2（holds，信心高）三項「不測」理由成立。**
- CRLF：NEW 行只取決於是否進 M12，而 0006 U56 已涵蓋 CRLF 如何決定列（`upgrade-fixtures.mjs:153-167` 的 `U56-crlf-m5`/`U56-crlf-m12`）。`platform/public/_redirects` 在 CRLF 判定上並不特殊。成立。
- own vs inherited upstream：`JSON.parse` 不會產生「繼承但非自有」的 `upstream`（`{"__proto__":…}` 會被當成自有資料鍵，物件原型仍是 `Object.prototype`，其上無 `upstream`），所以 `'upstream' in v` 與 `hasOwnProperty` 等價，測不出差異。成立。
- 三邊皆無檔：此時該路徑根本不進 `allPaths`（`merge-plan.mjs:420`），由「Contract：其他測試不動」列涵蓋。成立。

**F3（holds）U1–U8 的語言覆蓋足夠。** U1/U2/U5/U6 皆 en+zh-TW；NEW 文案在 U5/U6 雙語被釘、D120 在 U8 的 RO2 補 zh-TW；U7 只測「不存在 `redirects:generate`」與語言無關。U3/U4 token/行為與語言無關。沒發現漏掉的語言×輸入組合。

---

### 項目 2：紅不起來 / 紅的理由 / Guard 的 mutation

逐一推演（對照 `f2fc36f` 的現行碼）：

**F4（holds）各「Red」列都會因所述理由變紅。**
- U1：現行 UP-E04 為舊文案（`messages.mjs:277-279/483-485`），rewrite 成釘全文 → 不等 → 紅。✓
- U2 / U2-legacy(U143) / U2-ignored：現行無自有 `upstream` 走 `j4Token='upstream'` → UP-E06（`upgrade.mjs:294-308`），rewrite 期望 UP-E04 → 紅，且理由正是「現行印 UP-E06」。✓（ignored 新案例：UP-E04 在 D15/UP-E13 檢查之前觸發，因 J4 區段 `upgrade.mjs:294-308` 早於 D15 `upgrade.mjs:335-338`。）
- U5：`f2fc36f` 的 `buildR4Lines`（`upgrade-report.mjs:64-101`）沒有 NEW 行；非 crossing、clean M12 _redirects 時不印 → 期望「恰好含 NEW、順序固定」→ 紅。✓
- U8：cycle 4 的最小實作（印 NEW 只看「M12 處理了 _redirects」）在 crossing 下會同時印 D120 與 NEW → 期望「只有 [D120]」→ 紅，直到加上 `!crossing`。✓

**F5（holds）M1–M9 都能單獨戳紅對應列，且不會因別的原因早就紅。**
- M1→U3 null：若把 missing 判成 `upstream==null`，`{upstream:null}`（期望 UP-E06）變 UP-E04 → 紅。現行 `{upstream:null}` 走 'upstream' token（`upgrade.mjs:296`）本就 UP-E06，故 U3 在最終碼是 guard。✓
- M2→U4：U4 現在就過（`--from` 分支不讀 upstream，`upgrade.mjs:270-280`，Comments 也證實）；把 refusal 加進 `--from` 分支 → U4 期望 exit 0 變 UP-E04 → 紅。✓
- M3→U7(c)(i)：(c)=M5-updated、(i)=M5-added 都是 `_redirects` 寫入但無 `report` 自有鍵；「只要寫 P 就印」會讓它們冒出 `redirects:generate` → 紅。✓
- M4→U7(k)、0006 U26：(k) 是「根目錄 `_redirects`」的 M12 衝突、U26 有其他路徑的 clean+conflict M12；「任何 M12 路徑就印」會誤印 → 紅。此處確認實作必須鎖定路徑字串 `platform/public/_redirects`。✓
- M5→U6：U6 是 conflict M12（`report:'UP-A1'`）；「只在 clean 才印」→ U6 無 NEW → 紅。✓
- M6→U8：「不看 crossing」→ crossing 下也印 NEW → 紅。✓
- M7→U5：U5 是 clean、無 UP-A1；「只有 R3 含 UP-A1(P) 才印」→ U5 無 NEW → 紅（只戳 U5，不誤戳 U6，因 U6 有 UP-A1）。✓
- M8→U5、U6：位置檢查（NEW 必須緊接在 build and test 之前）；移到之後 → 兩者順序斷言失敗 → 紅。✓
- M9→U5-moved：關鍵正確點 —— `crossing` 是 `baseMove.legacy`（`upgrade.mjs:716`），不是 teacher range 是否被移動。U5-moved（base=NT 不 crossing，但 stray page 觸發 range move）期望 NEW 出現、D120 缺席；把 crossing 換成「range 被移動」→ NEW 被抑制或 D120 冒出 → 紅。✓

mutation 設計無瑕疵，且都在「最終碼」上評估（plan ticket:54-56 已言明），不會被中間 cycle 的狀態誤導。

---

### 項目 3：其實沒測到的列 / fixture 可達性

**F6（holds，信心中高）U7 十二案例的 classify 推演全部自洽，且 fixture 可由 `withMoveRun` 建出。**
- 我用 `classify`（`merge-plan.mjs:265-280`）＋主迴圈 P-2（`:458`）逐一推：(a)(b)→P-2；(c)→M5 寫；(d)→M4；(e)→M7(UP-A5)；(f)→M8(UP-A3)；(g)→M9(UP-A4)；(h)→M6(delete)；(i)→M5-added；(j)→M11(UP-A2，binary 以三邊任一有 NUL 決定，`:268`)；(l)→P-3(UP-A7)。全部與 plan 的 Row 欄一致，且皆不產生「`platform/public/_redirects` 的 M12 寫入」→ 不印 NEW。✓
- (k)：根目錄 `_redirects` M12 衝突 + `platform/public/_redirects` 走 (c) M5，兩者可同時放進一個 fixture。UP-A1 名 `"_redirects"` 正確（attention 名該路徑）。✓
- **可達性關鍵驗證**：`layout-move.mjs:16-25` 的 `isExcluded` 對 `platform/public/` 回傳 true，故 `platform/public/_redirects` 不是 page/legacy page（`:37-39`），在 crossing/moved run 中**不會被搬移**，仍在原路徑走正常 merge 進 M12 —— 因此 U8（crossing）與 U5-moved 的 `_redirects` 的確會到 M12。✓
- `withMoveRun`/`buildMoveFixture`（`move-fixtures.mjs:89-100、180-195`）確實能把 `{...NT, 'platform/public/_redirects': RO1}` 這類 tree 當 range/base/target；`archiveEntries`（`:64-85`）從 `PRISTINE_FIXTURE` 起建，而 `PRISTINE_FIXTURE`（`fixtures.mjs:34-42`）**不含** `platform/` 任何檔，故不會重複 entry；`_redirects`（LF、committed、不被 `*.local` ignore）→ tracked、過 P-5 → 到 classify。✓
- U5 的 `o≡b≡t`（除 `_redirects`）：pristine 轉換（`upgrade-fixtures.mjs:309-321`）不碰 platform 頁與 `_redirects`，故唯一合併路徑就是 `_redirects`，R2 與 R4 行數可控。✓

**F7（P2，信心低）RO1 clean / RO2 conflict 的合併結果是對 git merge-file 2.54.0 的經驗量測（plan ticket:57-64）。** 若 CI 的 git 版本或 diff3 hunk 邊界不同，U5「clean」/U6「conflict」前提可能偏移。文字描述的 hunk（RO1 末端追加 vs RT 中段插入 → 不相交=clean；RO2 改 001/002 行且刪尾 vs RT 緊接 002 插入 → 相交=conflict）是合理的，風險低。定案：在目標 CI 的 git 版本上實跑 `git merge-file -p --diff3` 一次。

---

### 項目 4：既有測試

**F8（holds，信心中高）沒找到第四個會壞的既有測試。**
- missing-upstream→UP-E06 的行為測試只有兩個：`upgrade-base.test.mjs:241`（U10 `{}`，token 'upstream'）與 `upgrade-move-record.test.mjs:47-52`（U143）。兩個都已列入。
- `upgrade-ignored-record.test.mjs` 的 (d) symlink→UP-E06 `not-a-file`（`:96-106`，J1 先於一切）與 (k) not-json→UP-E06（`:174-179`）token 不同、不受 D14 影響。✓
- `upgrade-messages.test.mjs:166` 只對 UP-E04 做 `startsWith` 檢查，新文案仍以 `UP-E04` 開頭；`:168` 的 UP-E06 是 message 渲染測試（token 'upstream' 仍存在於 `{upstream:'nope'}` 等情形）→ 兩者都不用改。✓ plan 說它「不需要編」正確。
- `upgrade-messages.test.mjs:279-322` 的 R4 行文案測試 fixture（`:289` ops 只有 `package.json`、無 crossing、無 `_redirects`）→ 不觸發 NEW → 不受影響。✓
- `upgrade-report.test.mjs:404` 的「31 codes startsWith」不受影響。
- **沒有測試 `toEqual` planMerge 的 ops 形狀**（只有 `:20` import `ANCHOR_PATHS`、`:527` 的註解；無直接呼叫 planMerge 斷言 ops 的測試）→ 即使照 plan 改 `merge-plan.mjs` 加標記（additive），既有全流程測試看的是 stdout，`countsFromOps`/`buildReport` 忽略未知鍵 → 不會多壞一個測試。因此「只有三個既有測試改」在 merge-plan 被編的前提下也仍成立。

**F9（holds）三個改寫引用的 overridden contract 都正確。** U143↔`traceability.md:341`「0010 U143；0006 J2, J4, U07 and the UP-E04 code row」；U10 `{}`↔同行「0006 J4」；U07↔同行「0006 U07」。皆對。

**F10（holds，信心高）「沒有測試逐字釘住 UP-E04 舊文字」正確。** 實際 grep：`no range.json was found`、`always has a range`、`找不到 range.json`、`一定會有 range.json` 只出現在 `create-wxl/src/messages.mjs:277-279/484-485` 與 ticket 本身，測試目錄無任何命中。U07 現行斷言只查 `--from <version>`/`--from <commit>`（`upgrade-base.test.mjs:378-379`），新文案（`traceability.md:214`）仍含兩者，故「現行斷言仍會過、這是收緊」正確。

---

### 項目 5：「Corrections → 必須改 merge-plan.mjs」

**F11（P2，信心中高）「必須加 `merge-plan.mjs`、本 epic 無他票碰此檔、沒有更簡單做法」是過度主張；存在不動 merge-plan 的更簡單做法。**
- plan 的理由（ticket:144-145）自承：M5 寫入與 clean M12 寫入「look alike apart from an own key `report` whose value is `undefined`」。但這正代表兩者**可區分**：`merge-plan.mjs:537`（M5）`{ path, action:'write', content:t, existedBefore }` **沒有** `report` 鍵；`:585`（M12，含 clean）一律帶 `report`（clean 時值為 `undefined`）；`:573`（M10）帶 `report` 但只用於 `pnpm-lock.yaml`。因此在 `platform/public/_redirects` 這個路徑上，「write op 具自有 `report` 鍵 ⇔ 來自 M12」成立且唯一。
- 更簡單做法：在 `upgrade.mjs`（已持有 `planResult.ops`）或 `buildReport`（已收 `ops` 與 `crossing`）計算
  `ops.some(op => op.path==='platform/public/_redirects' && op.action==='write' && Object.prototype.hasOwnProperty.call(op,'report'))`，
  條件 `!crossing && 該值` 時才印 NEW。**不需動 `merge-plan.mjs`**，縮小變更面、讓「Contract：其他測試不動」更穩。
- 代價：此法依賴「自有 `report` 鍵即 M12」的隱性慣例（值為 `undefined` 時語意不自明）；若日後把 ops 形狀正規化成「所有寫入都帶 `report`」會悄悄失效。plan 的 merge-plan 明確標記在穩健性上較佳，但「must/no simpler way」仍不成立。
- 怎麼定案：先用 own-key 掃描實作並跑全套件；全綠即證明 merge-plan 編輯非必要。由 parent 決定要穩健性還是小變更面。
- 註：Corrections 中「新增 `upgrade-move-record.test.mjs`、`upgrade-ignored-record.test.mjs`、`upgrade-redirects-line.test.mjs`，且 messages/report/move-report 不需編」這部分是對的（原 ticket Files 漏列前兩者、誤列 move-report）。

---

### 項目 6：文件列（C5、C2、C11、C12、C10）

**F12（holds，信心中）兩份 README 的 UP-E06 句子都被涵蓋，C11 的 git-grep 可達成。**
- `README.en.md` 只有一處 UP-E06（`:279`，在「Moving to the locale folders」節，節首 `:266`）＝ C11 的句子，改成 UP-E04、去掉「until epic 0011」即可讓 `git grep UP-E06` 為空（`README.md:270` 對應）。C2 的 upstream 句子（`README.en.md:252`「needs `--from <version>`」）目前**未**點名 UP-E04，plan 的 C2「the sentence stays and names UP-E04」會補上，且不會重新引入 UP-E06。兩處合起來使 grep 為空 —— 一致。
- 注意另一處「until epic 0011」（`README.en.md:249`「no tool sets it until epic 0011」）語意不同（指「沒有工具寫 primaryLocale」），**不是** T-0085 的行為，依「每票只帶自己行為的文件列」不應由本票動，待 T-0086/T-0087 處理。無 finding。

**F13（P2，信心中）C5 需明確處理「兩條不同的 redirects R4 行、且永不並存」，plan 的 C5 敘述未點出此區分。**
- `README.en.md:227`（zh 版 `README.md:220`）目前說「從舊版面升級時，R4 多一行：執行 `pnpm redirects:generate`，因為 `_redirects` 依主語系產生」（＝D120 crossing 行）。本票新增的 NEW 行（`traceability.md:213`，文案「once every other conflict is resolved… do not merge it by hand」）出現在**非 crossing 的 M12** 情形，與 D120 行**文字不同、條件互斥**。C5（ticket:81）只說「the crossing sentence stays」並新增一句，但未要求說明「有兩條、且 D13 保證永不並存」。讀者可能混淆。
- 怎麼定案：stage 6 讀 README 時確認兩條行的措辭與「never both」被講清楚。
- 建議：C5 的驗收加一句「非 crossing 的 `_redirects` 合併衝突用 NEW 行、crossing 用 D120 行、兩者不並存」。

**F14（holds）C10 範圍正確**（只有 `README.md` 是本票改到的 zh-TW 文件；`README.en.md` 為英文）。文件列整體依賴 stage-6 人工閱讀（C2/C5/C11/C12 皆標「Read at stage 6」、無測試釘），符合規格，但代表這些句子的正確性不在自動化保護內 —— 這是既有工作流特性，非本票缺陷。

---

### 項目 7：循環順序

**F15（P2，信心中）cycle 2 把三個測試（U2、U143-rewrite、ignored 新案例）綁在一個 cycle，嚴格而言違反「一次一個測試」。**
- 證據：plan「Cycles」2.（ticket:125）。三者測同一條程式路徑（無自有 upstream → UP-E04）在不同入口，一次最小實作即可全綠。屬合理分組但非嚴格 TDD；cycle 3 的 U3/U4 是 guard（cycle 2 的改動後本就過），cycle 3 只寫測試不寫實作。
- 無「某列提早綠掉」：cycle 1（只改文案）不會讓 U2 綠（U2 需邏輯改動）；cycle 2 的實作需同時維持 U10 的「present-wrong→UP-E06」案例綠（由尚未移走的 U10 案例守住）。順序正確。
- 建議：若要嚴守規則，拆成 U2 →（U143）→（ignored）三小步；否則在 plan 註明「同一行為、三入口、合併為一 cycle」。

---

### 項目 8：最強反對理由與替代做法

**最強反對**：plan 把「編輯 `merge-plan.mjs`」當成強制且唯一（ticket:144「must」「No other ticket… names this file」「no simpler way」隱含），把變更擴散進一個被重度共用、重度測試的模組；但判斷「M12 處理了 `platform/public/_redirects`」所需的訊號其實已可從 `planResult.ops` 的自有 `report` 鍵回推（見 F11），`upgrade.mjs`/`buildReport` 就能算出，**不必動 merge-plan**，blast radius 更小、「Contract」列更穩。

**作者未權衡的替代**：
- (a) own-key 掃描（上述）—— 成本：依賴隱性慣例，須以 M3/M4/M7 guard 保護（plan 已有這些 guard，恰好可同時守住此法）。
- (b) 以 attention 的 UP-A1 偵測衝突 M12 —— 不可行，因 **clean** M12 不產生 attention，無法涵蓋 U5。這反而說明為何需要看 ops/`report` 鍵，而非 attention。
- (c) 讓 `runMergeFile`/`classify` 對 `_redirects` 回傳專屬標記 —— 等價於編 merge-plan，無額外好處。
由 parent 在「最小變更面」與「明確標記的可讀性/穩健性」之間取捨。

---

### 項目 9：引用但不支持主張的證據

**F16（holds，信心高）抽查的引用都站得住。**
- 「0006 U56 已涵蓋 CRLF 挑列」↔ `upgrade-fixtures.mjs:153-167`，成立。
- 「0010 U138 的非 crossing 案例只斷言 D120 行缺席、仍為真」↔ `upgrade-move-when.test.mjs:471,498` 用 `startsWith('R4: run pnpm redirects:generate')`；NEW 行以 `R4: once…` 開頭、前綴不同，且這些案例無 `_redirects` fixture，故 D120 缺席與 NEW 缺席同時為真。成立（註：此斷言風格抓不到 NEW，但 U5/U7/U8 改用 `contains('redirects:generate')` 同時抓兩條 —— plan 用對了風格）。
- 「`git grep public/_redirects -- create-wxl/test` 為空」↔ 實測為空（只有 `_redirects`/`redirects:generate` 命中 move-when/move-report 的 D120 行）。成立。
- 「no test pins old UP-E04 text」↔ F10 實測成立。
沒發現「引用了卻不支持」的證據。

---

### 站得住的項目（彙整）
- 紅/綠機制與 M1–M9 mutation 設計（F4、F5）全部正確。
- U7 十二案例的 classify 推演與 crossing/moved 可達性（F6）；`platform/public/_redirects` 因 `isExcluded`（`layout-move.mjs:17`）永不被搬移，是 U8/U5-moved 能進 M12 的關鍵。
- 第四個既有測試：未發現（F8）；三個改寫的 overridden-contract 依據正確（F9）；舊 UP-E04 文字無測試釘住（F10）。
- D14 的「自有 upstream 鍵」語意與 J4/UP-E06 的保留（`upgrade.mjs:294-308`、`messages.mjs:282/488`）一致；U4 的 `--from` 分支不讀 upstream（`upgrade.mjs:270-280`）使 U4 本就綠、為 guard。
- 三項「不測」理由成立（F2）。
- README 的兩處 UP-E06 都被 C2+C11 覆蓋、C11 grep 可達成（F12）；C10 範圍正確（F14）。
- 引用證據無造假（F16）。

### 待 parent 過濾的修法建議（擇要）
1. F11/F13 優先：確認是否真要編 `merge-plan.mjs`（可先用 own-key 掃描驗證非必要）；C5 補「兩條 redirects R4 行、永不並存」的說明。
2. F1：對 U7 (a)(b)(d)(h) 補 fixture 完整性斷言，或下修「reached its merge row」的措辭。
3. F7：在目標 git 版本實跑一次 RO1/RO2 的 `git merge-file --diff3` 確認 clean/conflict。
4. F15：視是否嚴守 TDD 決定要不要拆 cycle 2。
