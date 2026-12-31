# T-0104：test plan 的反方檢查（原文）

`harness-challenger` 對計畫第 1 版的回報，2026-12-31，原文照錄，只略去檔尾重列的本機絕對路徑；處置在檔尾。

---

已讀完計畫、題目、量測、票、traceability（D21/V7/N49/X9/X10/X12/Schemas）、相關程式與既有測試。逐題回報，每項附來源、讀到/推論、嚴重度、信心、定案觀察。

## 貫穿全案的技術陷阱（影響多列）
**`flagRegex` 是字串，`new RegExp()` 收不到 `i` 旗標。** `scripts/challenge-verify-blind.ts:230` 是 `compareToCanonical(extracted, p.canonical, new RegExp(p.flagRegex))`，`p.flagRegex` 來自 `meta.flag_regex`（字串，:288-292），預設 `DEFAULT_FLAG_REGEX`（:57，字串）。計畫「介面」說「沒收到 flagRegex 時傳 FLAG_VALUE_SHAPE」，但 FLAG_VALUE_SHAPE（challenge-source-display.ts:51）是 `/…/i`。若 `String()` 後走 `new RegExp(that)`，字面 `/` 與 `i` 變成 pattern → 每個盲解都 fail；若傳 `.source` 則丟掉 `i` → 大小寫敏感，違 M1。計畫文本沒交代 `i` 怎麼過到比對端。嚴重度 P2，信心中（B1 的 mutation 會在 TDD 擋下誤實作，故非致命，但計畫文本空白）。定案：介面段明寫傳 RegExp 物件或 `new RegExp(src,'i')`，`meta.flag_regex` 只供 prompt 字面。

## Q1：M1～M6 涵蓋與歸屬
- **(1a) `.trim()` 使 M6 字面不成立、且無回歸列守舊行為。** 來源：Q6-A、measure 第2節（measure:33-34，大寫 flag 尾端 CRLF/空白「L1過 L4失敗」）、M6（票:37）、R1（plan:46 只釘既有大寫案例，不含尾端空白邊界）。B9 把 readCanonicalFlag 由 `replace(/\n$/,'')`（extract-flag.ts:85）改 `.trim()`，大寫+尾端空白由 L4 失敗變通過；M6「每一關和今天相同」字面不成立，無任何列守住舊行為。P1，信心高（計畫 Q6-A 已自承字面不合）。定案：改 M6 文字或保留只去一個 LF。
- **(1c) E1、E2 不屬於本票的 M1～M6。** M4（票:35）只講「Playwright 失敗、L3」；E1/E2 是 L4 盲解 reason 與多 agent JSON，measure 第3節（:52-53）明寫「原本就有、和大小寫無關、票裡沒寫」。計畫自承要加 M7。P1，信心高。

## Q2：先紅/回歸/mutation
- **(2a)** orchestration/cleanup 夾具無 challenge.yaml（orchestration.test.ts:24-37、cleanup.test.ts:25-33），改碼後 readCanonicalFlag 會在 spawn 前爆「challenge.yaml not found」，既有 pass/fail/inconclusive 測試全變 inconclusive。B10 有補夾具，方向對；cleanup 的 X12 兩案例同前置，B10 也列到 -cleanup。信心高。
- **(2b)** K1/K2 mutation 抓得到，但 `makeFakeSpawn`（L2.test.ts:57-70）只收 `(cmd,args)`、用 args[0]、吞第三參數；K2 記 cwd 要擴充 stub 簽章，計畫沒點出。真實呼叫 challenge-verify.ts:305/318。P2，信心高。
- **(2c)** B3「呼叫者給的 flagRegex」產線無呼叫者（main 只 `verifyBlind({slug})` :364，L4 runner 子行程 :416 不傳），僅單元測試走此路。P2，信心高。
- **(2d)** L4「單獨 ESC → \u001b」先紅例無量測背書；measure 第4節只量顏色 ESC（:59），未量 stripVTControlCharacters 對落單 ESC 行為。P2，信心中。定案：跑 `util.stripVTControlCharacters('\x1b')`。

## Q3：既有測試漏改
- **(3a)** challenge-tools-upstream.test.ts:42-47「兩棵樹相同」只含 SKILL 檔、不含 template、未釘 Step 5/6；S1 要新增 template 與 Step 5 中英對稱。風險：SKILL.zhTW.md Step 5 未必有 placeholder 表（V19 既有斷言暗示兩檔結構曾不對齊），T8「中文版同義」工作量可能比看起來大。P2，信心中。定案：打開 SKILL.zhTW.md Step 5 確認。
- **(3b)** build-player-package.ts:77-85 把 flag_regex 寫入 META.yaml；measure 第7節（:105）說現 META 已是非法 YAML。預設改後真實 META 仍壞 YAML，agent 若打開讀到壞字串。計畫標「不用」掩蓋此點。P2，信心中。
- **(3c)** tests/challenges 有四個 spec，計畫只引用 selected-excerpts/door-is-open；已核這兩個 regex 鬆式無錨點（door-is-open.spec.ts:6、selected-excerpts.spec.ts:6）對大寫可過，但 just-a-preview、staff-only 未核。R1 才成立。P2，信心中。
- **(3d)** terminal-output.test.ts:702 釘 `does not match FLAG_REGEX`（第一分支 extract-flag.ts:65），B11 改的是第二分支（:71，T4）；此列確「不用改」，核對正確；但 B11 若動 FLAG_REGEX 常數名需確認不觸及此句字面。信心高。
- **(3e)** create-wxl/test 已核無關（全 fork/upgrade/publish）。信心高。

## Q4：⛔ 漏列
- **(4a)** 預設 flag 檔、磁碟大小寫不同（macOS）現 L4 過（measure:35），改後 sourceRef isOtherCase→refused AF7（challenge-utils.ts:237-241）→inconclusive。行為有列（B7），但使用者說明「大小寫和宣告不同」在「沒宣告、磁碟 Flag.txt」時會讓老師困惑。P2，信心中。
- **(4b) `toContain(FLAG)` 對「含 &<>" 且頁面 HTML 跳脫」的 flag 產生假陰性，違 Deliverable。** measure amp 列（:87，toContain=失敗誤判，鬆式 /…/i=過）、FLAG_VALUE_SHAPE 本體允許特殊字元（:51）、T8 只在 prose 要求 decode。Q1-A 把 CSS 假陽性換成 HTML 跳脫假陰性；假陰性讓解題測試誤擋成功的 exploit，正是本票想消滅的失敗模式。P1，信心中高。定案：權衡 CSS 假陽性 vs 跳脫假陰性，考慮既有四題用的「鬆式 regex + toContain/not.toContain 雙保險」。
- **(4c) BOM 殘留：JS `.trim()` 去 BOM，Python `.strip()` 不去。** B9 只聲稱「readCanonicalFlag trim == L1 trim」（成立），但帶 BOM 的 flag 檔：canonical(JS trim)去 BOM、頁面回傳(Python strip)留 BOM → fail。殘留邊界非 B9 字面錯。P2，信心中。定案：真 flask runtime 餵帶 BOM flag 測 L1 過 L4 是否失敗。
- **(4d)** FIFO flag 檔未明列（B7 只列資料夾），走 sourceRef 同路徑 AF6，建議 B7 補一句。P2，信心中。

## Q5：七題最強反對與未列選項
- **Q1：** 見 4b。未列選項：(C) 鬆式 + 額外斷言回應非 CSS；(D) 既有四題的「鬆式 regex + toContain 雙保險」（selected-excerpts.spec.ts:146+163+218）。M2 字面「the pattern accepts what FLAG_VALUE_SHAPE accepts」在「沒有 pattern」下未被滿足而是重新詮釋，計畫自承。P1，信心高。
- **Q2：** 範本 fetch 打到網站外殼（measure:95），壞掉與 flag 大小寫無關（measure:95「鬆式也仍失敗」），折進本票綁入獨立 bug；較 Q5 可辯護（C-13 在票裡）。P2，信心中。
- **Q3：去顏色是刪除 child 輸出，與 Schemas「only the printing escapes」/ relayed-text「只跳脫不刪」相衝。** Schemas（traceability:309）、relayed text（:40，顏色 ESC 屬 Cc 應跳脫成 \u001b 而非刪）、X10（:386）。計畫 Q3 自承「新讀法」並在 X10 加註，但未進「Overridden contracts」。P1，信心中。定案：委員會確認相容性 + 進 Overridden contracts。
- **Q4：flag 新流向外部 agent context 與 --json，不同於本地 CI log。** measure 第4節（:75 列為推論）。upstream 公開 flag 經 CI 與「整段回應連 flag 餵 wxl-verify 外部模型」是質的不同；私有靶場 secret flag 現流向外部。未列選項：只在外部通道遮、終端機留。P1，信心中。
- **Q5：E1/E2/多 agent 整個超出 M1～M6，且 L4 reason bug 影響所有 flag（含大寫）與 Deliverable 無關。** measure:52-53、M4 只講 L3（票:35）。加 M7 等於改需求、且多 agent fail 結束碼由 2 變 1（questions:59）是改契約語意，依 pipeline 應回 stage 1/2。P1，信心高。定案：拆獨立維護票或先過 grill/spec 收斂並凍結「2→1」契約變更驗收。
- **Q6：** 見 4a/4c，`.trim()` 違 M6 字面。
- **Q7：** A（inconclusive 不啟動 agent）站得住，已列 ⛔ 使用者說明 item3；B 正是 C-14 要修的錯。反對弱，信心高。

## Q6：新字樣 T1～T8
- **(6a)** T5 把「not found」與「被規則拒絕(AF)」分流，方向對；L2 測試證 content analysis 用 `Flag file not found`（L2.test.ts:212）。定案：確認 absent 走 not-found 句、refused 走 AF 句，與 N49「Not there = today's not-found text」一致。P2，信心中。
- **(6b)** T4 去掉 `<slug>`/檔名是改進（現 extract-flag.ts:71 的 `<slug>` 根本沒代入，是字面 bug）。信心高。
- **(6c)** T7 的 `/…/i` 必須是「給人看的字串」，不能是拿去 new RegExp 的那個，見開頭陷阱。P2，信心中。
- **(6d)** T1/T2 草稿沒寫出輸出各行會帶 `  | ` 前綴（relayedText 定義 traceability:40；L5 有測前綴），讀者可能以為裸行。定案：T1 旁註明前綴。P2，信心中。
- **(6e)** T6 `challenge.yaml not found` 有兩種既有格式：challenge-validate.ts:114（相對路徑）vs challenge-verify.ts:336（絕對）；T6 沒指定用哪種。定案：複用一種，別造第三種。P2，信心中。

## Q7：量測主張
- **(7a)** 見 2d，落單 ESC 經 stripVTControlCharacters 未量。P2，信心中。
- **(7b)** measure「1.7MB 縮成 82 行」(:35) vs plan L3「60+1+20=81」(:36) 差一行（可能是標頭行），measure 未說明 82 構成。P2，信心中。定案：measure 註明 82=1標頭+60+1省略+20。
- **(7c)** measure「\\{ 照字面比不中」(:90) 依賴 agent 逐字複製，但 measure 自己說 agent 通常改用 __wxlDispatch（:97）；「大寫也失敗：三個原因」(:111) 把條件性講成絕對。P2，信心中。定案：標明是「逐字複製範本」情境。
- **(7d)** C-16 只測兩個 mutation（measure:171-181），K1「整段 calls 相等」可抓但過度脆弱（無關改動會弄紅）。P2，信心中。
- **(7e)** 環境限定（macOS/APFS cp -Rc/真 Playwright）已在「沒有量」列出（:117）。信心高，無異議。

## 高張力彙整（建議優先裁決）
| 項 | 爭點 | 嚴重度 | 信心 |
|---|---|---|---|
| 1a/Q6 | `.trim()` 使 M6 字面不成立、無回歸列守舊行為 | P1 | 高 |
| 1c/Q5 | E1/E2/多 agent 超出 M1～M6（需 M7、改結束碼契約） | P1 | 高 |
| 4b/Q1 | toContain 對 HTML 跳脫特殊字元 flag 假陰性，違 Deliverable | P1 | 中高 |
| Q3 | 去顏色是刪 child 輸出，與 Schemas「只跳脫不刪」相衝 | P1 | 中 |
| Q4 | flag 新流向外部 agent context/--json | P1 | 中 |
| 開頭 | 介面未交代 i 旗標如何從字串過到比對 | P2 | 中 |
| Q1/M2 | 「沒有式子」是否滿足 M2「pattern accepts…」 | P1 | 高 |

---

## 處置

沒有 P0。每一項都列出；「不採」的也寫原因。

| 項 | 處置 |
|---|---|
| 開頭 `i` 旗標怎麼到比對端 | 成立。「介面」寫明傳 `RegExp` 物件，`meta.flag_regex` 只給人看 |
| 1a `.trim()` 與 M6 的字面 | 成立，原本就是 Q6。B9 補上「大寫」的例子，讓差別有列守住；採 A 時票的 M6 要加一句例外 |
| 1c、Q5 E1／E2 超出票的範圍 | 事實成立，原本就是 Q5。最強的反對理由與「結束碼從 2 變 1」寫進題目；決議選 B 時刪掉兩列。說要回到第 1 階段則不採：`wxl-crosscheck` 的文件已寫明任何一個失敗就是失敗、結束碼 1，現在是程式沒有做到 |
| 2a B10 | 確認，無須改 |
| 2b `makeFakeSpawn` 要多收一個參數 | 成立，K2 寫明 |
| 2c 產品裡沒有人傳 `flagRegex` | 成立。票的 M1 明文要求照舊，保留 B3 |
| 2d、7a 單獨的 ESC 沒有量 | 補量：`stripVTControlCharacters` 留下單獨的 ESC 與 U+202E，去掉顏色碼與終端機連結。寫進量測第 4 節 |
| 3a 中文版 Step 5 沒有表格 | 成立：中文版是一句話列出所有欄位。S1 比對的是「每個欄位名都出現」，不要求表格；T8 註明 |
| 3b `META.yaml` 不是合法 YAML | 事實成立（量測第 7 節）。B4 會改到寫進去的字串，所以在 B4 加上「讀得回來」，寫的時候改用 `JSON.stringify`，一行 |
| 3c 兩個 spec 沒有核對 | 已核對：四題的式子相同，都沒有錨點，都是大寫 flag |
| 3d、3e | 確認，無須改 |
| 4a 給使用者的句子不清楚 | 成立，改寫第 2 點 |
| 4b、Q1 `toContain` 遇到 HTML 跳脫會誤判 | 事實成立，原本就列為 A 的代價。建議不變：誤擋會在第一次跑就看到，而且 L3 之後會印出兩個值；誤過則沒有人會知道。補上選項 D |
| 4c BOM | 不成立：`extractFinalFlag` 也用 `.trim()`，兩邊都去掉 BOM（實測）。B9 保留 BOM 那例 |
| 4d FIFO | B7 本來就有「FIFO 不會等」 |
| Q1 沒有式子算不算符合 M2 | 原本就請委員會確認 |
| Q2 | 反對理由寫進題目 |
| Q3 去顏色是刪掉內容 | 成立。規格的「relayed text」定義也只寫 stderr，要加註；兩處都列進註記表 |
| Q4 flag 會進到 agent 的對話 | 成立，補進題目與選項 C。`wxl-verify` 的 agent 本來就在同一個 checkout 裡工作，讀得到 `flag.txt` |
| Q6、Q7 | 見 1a；Q7 無反對 |
| 6a、6b、6c | 確認；6c 見第一列 |
| 6d T1 沒寫前綴 | 成立，補上 |
| 6e T6 用哪一種格式 | 成立，指定用 L2 的絕對路徑那一種 |
| 7b 82 行怎麼來的 | 補上：1 行標題＋60＋1＋20 |
| 7c 「大寫也失敗」是條件句 | 成立，改成「照抄範本時」 |
| 7d K1 太脆弱 | 不採：M5 要的就是題目與模組換掉時變紅，這兩個指令也很少改 |

自己另外發現並改掉的：B8 原本把「`challenge.yaml` 是連結」列為拒絕，但 `openedFileFault` 接受指向一般檔案的連結；改成 FIFO。
