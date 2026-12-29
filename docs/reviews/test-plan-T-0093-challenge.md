# T-0093：test plan 的反方檢查（原文）

`harness-challenger` 對計畫第 1 版的回報，2026-12-29，原文照錄，只把一處上游的 owner/repo 換成代稱（上游守門測試不准這個資料夾寫出它）。逐項處置在票的 Comments；其中「只複製 `scripts/fork-init.ts` 就夠」與程式碼不符，處置裡註明。

---

## 對 T-0093 測試計畫的挑戰報告（證據導向，父代理負責過濾）

已讀：ticket、traceability.md（D1/S9/Fixed paths/Matrix G）、committee/decision.md D2、glossary.test.ts、upstreamDecision.ts、range-collection.test.ts、upstream-guard.test.ts(619-700/1085-1112)、home-links.test.ts:171、vitest.config.ts、GLOSSARY.md、scripts/fork-init.ts 相關段落。全部引用檔都已開啟核對。

先講結論：計畫的核心機制（最後一個 describe 加 `skipIf`、`collectCorpus` 移進 `beforeAll`、子 vitest 跑假樹）大體成立，多數事實主張與程式吻合。問題集中在：T2 的 mutation 標錯且與 T1 幾乎重複；「假樹不含老師任何東西」的說法為假；T7 必須是 upstream-only 但計畫沒把這點釘死；GLOSSARY 第二句措辭與 D2「兩個測試」有出入；一個行號寫錯。以下逐題。

---

### Q1：每一列會不會在它所命名的行為壞掉時變紅？具名 mutation 對不對？

**最強的反面案例 — T2 的 mutation 殺不死 T2，且 T2 幾乎是 T1 的重複（信心高，嚴重度中低）**
- T1（靶場、`GITHUB_REPOSITORY` 未設、有 range.json）與 T2（同樹但 `GITHUB_REPOSITORY=teacher/repo`）兩者經 `upstreamOnlySkipReason` 算出的 reason **完全相同**，都是 `not upstream: this tree has its own range.json (a range)`：`isUpstreamDecision`（upstreamDecision.ts:26-31）在 `GITHUB_REPOSITORY` 有值時回 `teacher/repo === UPSTREAM_SLUG = false`，接著因 `hasRangeJson=true` 落到 range 理由。T1 走 fallback 也因 range.json 落到同一理由。兩列輸出一字不差。
- 計畫說 T2 的專屬 mutation 是「一個忽略 `GITHUB_REPOSITORY` 的條件」。但只要 range.json 在，忽不忽略 `GITHUB_REPOSITORY` 結果都還是 range → **T2 仍綠，mutation 存活**。真正會殺這個 mutation 的是 T4（強制 `GITHUB_REPOSITORY=UPSTREAM_SLUG` 覆蓋 range.json 才判為上游）。所以「每列各有自己的 mutation」在 T2 這列不成立；T2 唯一多給的保證是「老師的 repo slug 不會被誤判成上游」，對應的 mutation 應是「把任何有值的 `GITHUB_REPOSITORY` 當上游」，而非計畫寫的「忽略 `GITHUB_REPOSITORY`」。
- 會拍板的觀察：寫出該 mutation 後跑 T1–T5，若 T2 維持綠、T4 轉紅，即證實標錯。

**T4 是否殺得死該 mutation，取決於未指定的 T4 假樹（信心中，嚴重度低）**
- 只有當 T4 的假樹同時具備 range.json 且 manifest 非上游時，「忽略 `GITHUB_REPOSITORY`」才會讓 T4 的 child 判成非上游→略過→T4 紅。計畫沒寫明 T4 假樹是否帶 range.json。若 T4 假樹不帶 range.json 且 manifest=上游，該 mutation 連 T4 都殺不死。建議明確規定 T4 假樹帶 range.json。

**其餘各列會失敗（大致成立）**
- T3（mutation：只看 range.json）：fork 無 range.json，若條件只看 range.json 則不略過→語料跑→反向測試對「使用中的新造詞」失敗→T3 看到失敗而非略過→紅。成立。
- T4（mutation：`describe.skip`）：強制上游卻被 skip→0 失敗 0 略過→紅。成立。
- T5（mutation：對其他 describe 也加 skipIf）：數字/重複規則在別的 describe（glossary.test.ts 285-314、251-263），未被 skipIf 包，靶場照跑；若被略過則 T5 看到略過而非失敗→紅。成立。
- T6（移 `beforeAll` 前先紅）：只加 skipIf 時 `collectCorpus()` 仍在 describe body（317 行）於收集期執行，斷掉的符號連結讓 `statSync`（168 行，會跟隨連結）丟 ENOENT→整檔載入失敗→T6 紅；移進 `beforeAll` 後靶場略過不執行→檔案載入→綠。成立。
- 未命名列（掃描）：upstream-guard.test.ts:653 的掃描確實會掃 tests/ 下每個 `*.test.ts`，條件含 `upstreamOnlySkipReason(` 或其指派名、而緊接的群組首參不是 `upstreamOnlyTitle(` 就記違規（673-689 行）。計畫寫的 `describe.skipIf(CORPUS_SKIP !== undefined)(upstreamOnlyTitle(...), …)` 正好符合。成立。

**「有沒有一個錯誤實作能讓所有列維持綠？」**
- 有一類：只影響真實 53 條語料的回歸（例如語料 describe 只迭代子集），因假樹只有 2 條詞，T1–T6 全綠，只有第 8 階段的「337 passed」能抓。計畫已於「Not covered by a test: G1 的 for every entry」誠實揭露。信心中、嚴重度低（已揭露）。

---

### Q2：計畫有沒有證明「上游仍跑兩個測試」而非整個略過？什麼會漏？

- 證明來自三處：T4（強制 `GITHUB_REPOSITORY=UPSTREAM_SLUG`，斷言無任何 case 被略過、且兩個方向各報一筆失敗）、第 8 階段（上游 checkout 必須 337 passed、0 skipped）、`WXL_EXPECT_UPSTREAM` 門（upstream-guard.test.ts:1085-1112，設了值卻與判定矛盾一定失敗）。
- T4 只證「**一旦判為上游，兩測都跑**」，並未證「**真上游會被判為上游**」——後者靠 upstreamDecision/upstream-guard 既有測試 + 第 8 階段。會漏的具體情形：若回歸讓上游經 fallback 路徑（manifest/worktree/!rangeJson）也被略過，T4 因強制 env 覆蓋而抓不到；需倚賴 upstream-guard.test.ts 的 `isUpstreamDecision` 與 `realUpstreamDecision` 測試 + `WXL_EXPECT_UPSTREAM` 才能擋。計畫未在本票補這條鏈的連結，但它確實存在於現有測試。信心中、嚴重度低。
- 另：T4 用 2 條詞假樹，無法證「對每一條詞」都跑，只有第 8 階段 337 計數能證。已揭露。

---

### Q3：新測試會不會因老師的日常變更而變紅？「假樹不含老師任何東西」為真嗎？

**「fixture holds nothing of the teacher's」是假的（信心高，嚴重度中低）**
- 同一句話緊接就寫它複製 `.vitepress`、`scripts`、`package.json`——這些都是老師的檔。對照 range-collection.test.ts:20-35，`cpSync(resolve(REPO_ROOT, tree), …)` 是從當前（老師）樹複製。
- 真正載重的耦合：`collectCorpus()`（glossary.test.ts:177）**無 existsSync 保護**地讀 `.vitepress/theme/i18n/messages/zh-TW.json` 並納入語料。老師改介面字串（zh-TW.json）是日常變更，會進假樹語料。T4（屬 fixture 案，S9 規定到處跑，含老師 CI）強制上游後，正向測試要求所選「未使用的非新造詞」不在語料中；若該詞剛好出現在老師的 zh-TW.json → 正向改為通過 → T4 期待 2 失敗卻得 1 → 老師 CI 變紅。用無意義詞幾乎不可能命中，但這與「不含老師任何東西」直接矛盾。
- 會拍板的觀察：在 zh-TW.json 含測試所選詞的靶場建假樹跑 T4。
- 比較穩健的部分（可回報「成立」）：GLOSSARY.md 與 platform/ 是**合成**的（計畫自寫「兩條詞彙 + 一頁」，Fixed-paths 列未含 platform/），所以**老師改 GLOSSARY.md、刪題目都不影響 T1–T6**。

**`scripts/` 整包複製但只需 `scripts/fork-init.ts`（信心高，嚴重度低）**
- helper 在 upstreamDecision.ts:14 `import { UPSTREAM_SLUG } from '../../scripts/fork-init'`，fork-init.ts 依 D17 只 import `node:*` 與 `yaml`。只複製該檔即足。
- 好消息：`fork:init` 的 `SELF_EXCLUDE`（fork-init.ts:747）永不改寫 `scripts/fork-init.ts`，故 rebrand 後 `UPSTREAM_SLUG`（540 行）仍為 `<上游的 owner/repo>`；且 parent 與 child 都讀假樹同一份常數，即使老師手改該常數也自洽，T4 仍過。唯一會壞的是老師手改 fork-init.ts 造成 import/語法錯 → child 載入失敗 → parent 紅。嚴重度低（非日常編輯）。
- 比較省／比較穩的替代（見 Q4）：只複製 `scripts/fork-init.ts`，並**自寫合成 zh-TW.json** 取代整包 `.vitepress`，可讓「不含老師任何東西」成真。

**T7 必須是 upstream-only，否則重現它要修的 bug（信心中，嚴重度中）**
- T7 讀 GLOSSARY.md 兩段散文、斷言含某句。GLOSSARY.md 在靶場可被老師改——若 T7 未經 `skipIf` 保護，老師改寫那兩段（刪掉該句）就讓 T7 在老師 CI 變紅，正是本票要消除的那類失敗。S9（traceability.md:118）把 G6 列為 upstream-only 範例，計畫 T7 的 Scope 也寫「upstream only」，方向正確。
- 但計畫把 T7 的「New rule?」標為 no，且列舉的「change under test」#1–#3 只提「最後一個 describe 加 skipIf」與 GLOSSARY 文字，**沒有明寫 T7 本身要以 `describe.skipIf(...)(upstreamOnlyTitle(...))` 形式加進 glossary.test.ts**；未命名掃描列只提「the declaration」（單數）。若 T7 的 describe 未經 `upstreamOnlyTitle`，upstream-guard.test.ts:653 會失敗；若未經 `skipIf`，老師 CI 會紅。
- 會拍板的觀察：確認 T7 以 `describe.skipIf(CORPUS_SKIP !== undefined)(upstreamOnlyTitle('…', CORPUS_SKIP), …)` 落在 glossary.test.ts，使檔案出現兩個 upstream-only describe。

---

### Q4：Q1/Q2/Q3 的選項與建議公平嗎？有沒有更便宜的被漏掉？有列超出範圍嗎？

**Option B 被低估（信心高，嚴重度低）**
- range-collection.test.ts 本就在真實靶場副本上開 child vitest 並斷言 upstream-only suite 略過（44-67 行）。把 glossary.test.ts 加進它的 `UPSTREAM_ONLY_FILES`（13 行）幾乎免費就能覆蓋 G2/G3（靶場略過）。計畫以「它的樹複製真實 platform、要另寫小的」否決 B——但這理由只對「失敗方向」案（T4/T5/T6）成立，對「略過覆蓋」並不需要合成樹（真實靶場正是 G2/G3）。

**漏掉的更便宜選項（信心中，嚴重度低）**
- 混合法：用 range-collection 既有 harness 免費拿 G2/G3 略過覆蓋，只為真正需要受控內容的 T4（強制上游的 2 筆失敗）、T5（數字/重複）、T6（斷連結）寫最小合成假樹；並把假樹建置抽成 tests/__helpers__ 的共用函式，消去 Option C 自承的「約 20 行相近準備程式」重複。
- 另一省法（見 Q3）：合成樹只複製 `scripts/fork-init.ts` + 自寫 zh-TW.json，不整包複製 `.vitepress`/`scripts`，省時且讓「不含老師東西」成真。

**範圍（信心高，嚴重度低）**
- Option C 新增檔 `glossary-range.test.ts`，**超出 ticket 的 Files（只列 glossary.test.ts 與 GLOSSARY.md）**；只有 Option A 不越界。三選項未點出這個 Files 張力。
- 逐列對 G1–G7 的歸屬：T1→G2,G3；T2→G7；T3→G4；T4→G1,G7；T5→G5；T6→G2,D1；T7→G6；未命名→掃描。**沒有任何列落在 G1–G7 之外**；G8 是 ticket 明文額外加跑。此點計畫正確。

**Q2 建議（移 beforeAll）公平**：推理正確，T6 標「yes（新規則）」送委員會也合規；原型已確認上游讀不到檔時錯誤由「檔案載入失敗」變「describe 失敗」仍為紅。

---

### Q5：Comments 的事實主張對不對（行號、計數、skipIf/title/掃描行為）？

**錯誤：行號（信心高，嚴重度極低）**
- 「最後一個 describe（**第 318 行起**）」錯。glossary.test.ts 的最後一個 describe 在 **316** 行（`describe('Chinese terms are backed by the corpus or declared as coined', …`），318 為空行，兩個語料測試自 319 行起。差 2–3 行。拍板：開該檔 316 行。

**其餘皆正確（已逐一核對）**
- 337 case / 語料 66（53 條詞各一 + 13 新造詞）：grep 實測 term 行 53、`_新造詞_` 13，且 6 + 2×53 + 3×53 + 53 + 13 = 337，完全吻合。
- 「`skipIf(X!==undefined)(upstreamOnlyTitle(標題,X),…)` 的既有寫法」= home-links.test.ts:171-172，正確。
- upstream-guard.test.ts:653 掃每個 `*.test.ts`、title 未過 `upstreamOnlyTitle` 即失敗、`skipIf(...).each(...)` 不合其形狀：核對 673-689 行，正確。
- 「describe.skipIf 內容略過時仍執行」：range-collection.test.ts:8-11 確有此語，正確。
- 「`GITHUB_REPOSITORY` 有值單獨決定；無值看 manifest/worktree/range.json」：upstreamDecision.ts:26-31，正確。
- **關鍵核對：`--site-name` 單獨不寫 range.json，故第一個重現指令是 G4（fork）而非 G2**——fork-init.ts:132-133、1530-1531、1596-1613 證實：`--primary-locale` 未給時 range.json「只讀不寫」（1602-1603 `rangeWrite` 維持 null）。與 Fixed-paths 表（traceability.md:134「Read or written when … with --site-name or --primary-locale」）**不矛盾**：該欄標題含「Read」，`--site-name` 屬「讀」。此主張正確，第 8 階段要加 `--primary-locale` 的指示也正確。

---

### Q6：兩句擬用中文為真嗎？貼合所接的段落嗎？

兩句都**含字面句**「只在上游自己的 repository 執行」，故 T7 斷言會過；就 D1/D2 而言兩句**實質為真**（兩個語料測試在靶場/fork 略過）。問題在精確度與貼合：

**第二句與 D2「兩個測試」有出入（信心中，嚴重度中）**
- decision.md:45 D2 明寫「詞彙表的**兩個**語料測試只在上游執行…其餘結構與格式測試照跑」。擬句「其中**用語有據的那條**只在上游…執行，其餘在靶場與 fork 也照跑」。
- 反向那條（`does not declare itself new while already in use`，glossary.test.ts:333-342，正是 2026-12-29 Context 裡「委託書」真正讓老師 CI 變紅的那條）**同屬略過**，但它不明顯屬「用語有據的那條」；精確讀者可能把它歸進「其餘」而誤以為它「在靶場與 fork 也照跑」——而這恰是老師面對的失敗方向。建議改成清楚涵蓋語料規則的**兩個方向**都只在上游跑。
- 拍板：問委員會「用語有據的那條」是否意在含反向測試；對照 D2「兩個」。

**第一句貼合度（信心低中，嚴重度低）**
- 接在「這份檔案怎麼讀」的「語料範圍」定義式條目（GLOSSARY.md:20-24）後，把「這條檢查在哪跑」摻進純定義條目，話題略跳；又用「這**條**檢查」單數指涉兩個測試。語意無誤但與第二句一樣有單複數的不精確。Overridden contract（traceability.md:375）要求此處「one sentence says so」，故放一句本身合規。

---

### 依賴的假設與若其失效的後果
1. `collectCorpus` 可移進 `beforeAll` 而不破壞正向 it.each 對 `corpus` 的引用——已驗證可行（entries 在收集期、corpus 在執行期；需把 const 改為 describe 作用域的 let + beforeAll 指派）。若失效，正向語料測試在上游會 ReferenceError；低風險。
2. child vitest 能在假樹內解析 helper 對 `scripts/fork-init` 的 import——取決於有複製該檔；已驗證必要。
3. 測試所選無意義詞不出現在老師複製進來的 zh-TW.json——未驗證，但實務上近乎必然；若失效 T4 在老師 CI 變紅（見 Q3 第一點）。
4. 計畫自承未確認（照列回報）：斷連結是否讓**其他**測試檔變紅（Q2 只保證本檔）、Windows、真實靶場 CI。這三項若失效，deliverable「老師不會因此變紅」在斷連結/Windows 情境下可能打折，但皆非本票（詞彙用字）核心範圍且已揭露。

### 被引用卻不完全支撐其主張的證據
- Fixed-paths 表（traceability.md:134）被用來推敲 range.json 行為時易被誤讀為「`--site-name` 會寫 range.json」；實際程式只「讀」。計畫的 Comments 結論正確，但引用該表的人需注意欄義是「Read or written」。此為對讀者的提醒，非計畫錯誤。
- 未命名掃描列把 upstream-guard.test.ts:653 當作 T7/語料兩種 upstream-only describe 的共同守門，但列文只提「the declaration」單數；若 T7 另成一個 describe，需各自經 `upstreamOnlyTitle` 才被該掃描涵蓋（見 Q3 F5）。
