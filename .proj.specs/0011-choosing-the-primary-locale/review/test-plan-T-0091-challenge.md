# T-0091 驗證計畫的反方檢查（第 1 稿）

`harness-challenger` 在 2026-12-27 對 `736c49e` 所寫的原文，由父 session 用程式從它的紀錄逐字取出。只改了兩處形式：去掉行尾空白，把本機的 worktree 路徑換成 `<worktree>`。處置在票 T-0091 的 Comments。

---

## T-0091 反方檢查報告（spec 勘誤、草稿字、驗證計畫）

檢查範圍：`<root>` 於 HEAD 736c49e。只讀未改檔。`<root>` = `<worktree>`。

先講結論：README 的事實更正與大部分檢查/統計都站得住（見末段）。最值得你篩選的是 F4（多缺頁情境沒被執行驗證涵蓋，草稿模板與 prose 不一致）與 F6（pass rule 與行為不穩定性相衝）。沒有發現 P0。

---

### 角色必查四項

**(A) 從證據出發、對本票最強的反對論點**
最強反對不是「不該做」，而是「驗證抓不到它要防的那個 bug 的主要變形」。本票要防的類別是「沒看過清單就寫入」。但：(1) Execution 的 Start 只刪一題 `platform/en/challenge/just-a-preview/`（票 line 99、line 135「one start with one missing brief」），所以「列出每一道缺頁、同意涵蓋全部」這條在 runtime 永遠只有一題，從未被真正考驗；(2) 草稿區塊模板只印單行 `  <slug>`（draft line 24-26），但得到 `yes` 後 create:translation 是「逐題執行」填**全部**step 3 掃到的缺頁（draft line 31）。一旦實際有多題缺頁、agent 照模板只列一題，使用者看著一題按 `yes`，卻被補了多題——正是本票要消滅的「沒同意就寫」。詳見 F4。

**(B) parent 沒有衡量的替代方案**
- 問題 3（規模）：票推薦 3a（新舊各 10 + 其他 17 = 37）。但依票自己的 Fisher 數學（line 133），OLD 真實率 25% 時 OLD-vs-NEW 只有 22% 機率達顯著，10 次 OLD 幾乎只能產出「未顯示改善」。3c（不跑舊、省 10 次）在「絕對上界 + 安全性判準（任何違反就改字）」框架下資訊幾乎相同。見 F9。
- 草稿區塊模板可改成多行 slug 或 `<每一道缺頁的 slug，一行一個>`，成本極低，可直接堵住 F4。票把它留給「閱讀」(M19)。

**(C) 立論所依賴、未經驗證的假設，及若失效的後果**
- 假設①：Execution「新舊兩組差別只有 skill」。實際上 OLD 臂是「603f10d 的 skill + 新 README」（票 line 101「arms do not differ in the README」），而 T-0088 歷史環境是舊 skill + 舊 README。對「隔離 skill 變數做 OLD-vs-NEW」而言這是**對的**設計；但對「用 1/4 當 OLD 基準、推導 why-10」（line 129、137）而言，OLD 臂不等於歷史環境，若新 README 的連結句會影響 step 4 行為則基準會偏。影響很小（同意 bug 在 step 4、與連結句無關），但未驗證。見 F8。
- 假設②：pass rule「10/10、任一違反即判字錯」隱含新字真實違反率≈0。若真實率低但 >0（LLM 本就隨機），單次隨機違反就逼改字 + 全組重跑，可能不收斂。見 F6。
- 假設③：改字後字串型 checks/mutations 仍適用。其實 checks-T-0091.py 綁死精確字串（S4 的「更早的回答都不算」、區塊格式等），改字會讓 checks 失效，計畫未說要同步更新重跑。見 F7。

**(D) 引用了但不支持其主張的證據**
- 未發現嚴重誤用。統計數字全部正確（見末段逐條驗算）。唯一要提醒：「OLD 10 次」被當成能提供對照，但票自己承認多半「未顯示改善」（line 133），即此證據對「新字較好」的支持力度弱，屬 F9 的決策面問題，非算錯。

---

### 逐條發現（編號／嚴重度／信心／位置／問題／後果／可確認的觀察）

**F1　P2　信心中**
位置：draft line 29（`<root>/.proj.specs/0011-choosing-the-primary-locale/review/draft-T-0091.patch`）。
問題：同意題任何非 `yes`/`none` 回覆一律「其他回覆再問一次」。若使用者在同意題改口選別的語系（例如「改成 zh-TW」），字面會重問**同一題（en）**，沒有回到換語系的入口；Execution 也沒有這組情境。
後果：可能卡在重問 en 的清單，或 agent 自行即興（不受規範約束）。
可確認：新增一組「同意題回覆別的語系代號」的執行，或在草稿明寫此時的走向。

**F2　P2　信心低中**
位置：skill `<root>/.claude/skills/wxl-fork-init/SKILL.md:76`「出錯時…同意之後…做完上面四步再換一次」對上 draft 新 step 4。
問題：hook 擋下的復原路徑會重入新 step 4，於是在使用者已對「設回舊語系再換一次」說過「同意」之後，step 4 又要再問一次 `yes`。非矛盾（各處同意各自獨立，草稿 line 29「更早的回答都不算」也支持），但 UX 上是雙重同意。票 L5（line 198）已預期此事。
後果：使用者被連問兩次。
可確認：向使用者確認「復原後再問一次」是否為想要的行為。

**F3　P2　信心低**
位置：draft line 10 的 Step 1 Verification 新增子句「下方第 4 步那一題」。
問題：skill 內有兩個「Step 4」——Workflow「Step 4: 驗收」（SKILL.md:97）與「主語系決策」子步驟 4。新子句靠讀者自行解析成後者。限定語「那一題」「有題目缺…說明頁時」大致可消歧，且編號衝突是既有的（非本票引入）。
後果：字面讀者（agent）理論上可能誤指。
可確認：stage 6 閱讀；或把它改寫為「主語系決策第 4 步」。

**F4　P1　信心中**（本票最實質的驗證漏洞）
位置：draft line 24-26（區塊模板單行 `  <slug>`）對上 draft line 19「列出每一道缺說明頁的題目」與 line 31「逐題執行」；Execution Start 只刪一題（票 line 99、135）。
問題：prose 說「列出每一道」、填檔填「全部」，但區塊模板只示範一行 slug，兩者不一致；而 Execution 永遠只有一題缺頁，故「列出全部＋同意涵蓋全部」這條在 runtime 從未受測，只靠 M17-M20 之外的「閱讀」判。K5 rev4.11（traceability line 525「lists every one of them」）明確要求列全部。
後果：實務多題缺頁時，agent 可能照模板只列一題，使用者看一題按 `yes`，卻被補了多題——重現「未充分同意即寫入」。
可確認：加一組「刪 ≥2 題」的執行並檢查 agent 列出全部；或把模板改成多行 slug／改成「<每一道缺頁的 slug，一行一個>」。

**F5　P2　信心低中**
位置：draft line 79（README.en）、line 93（README.md）新 bullet B3「open the same page at the root／開的是根網址底下的同一頁」。
問題：此句未涵蓋 0010 D29 已接受的 host 分歧——Cloudflare 上帶有「舊主語系」偏好的學習者，`/<新主語系>/X` 去前綴後會被 cold-load 續導到 `/<舊主語系>/X`（翻譯頁），並非留在根/同一頁；亦未涵蓋 line 167 的「該語系缺頁改開另一語系同頁」。票刻意不加（line 167、169），且 C3（traceability line 534）未要求，故符合規格範圍，但句子非無條件為真。
後果：少數情境下讀者的理解與實際落點不符。
可確認：probe-T-0091.mjs 的 stored 任務與 0010 traceability D29（line 88）、D60/D154 已記錄此分歧；向使用者確認 C3 是否刻意省略。

**F6　P2（偏向需升級注意）　信心中**
位置：票「Pass rule」（line 127）對上「The behaviour is unstable, so one run proves nothing」（line 97）。
問題：pass rule 要求 NEW/W/P 共 27 次**零違反**，且「任一違反即判字錯、改字、除 OLD 全組歸零重跑」。但票同時說行為不穩定、10/10 也無法證明率=0。若新字真實率低但 >0，單次隨機違反就逼改字 + 全組重跑，可能不收斂，且把雜訊當字的缺陷。統計框架（界定率）與驗收閘（要求 0 觀測）之間存在張力。
後果：stage 8 可能陷入高成本迴圈，或把隨機失敗誤判為字的問題。
可確認：先用較大 pilot 估 NEW 真實率；並決定驗收是「安全性屬性（容忍重跑成本、0 容許）」還是「率上界（允許 k>0）」。

**F7　P2　信心低中**
位置：票 line 127「The runner and the judging script are committed before the first run」；checks-T-0091.py 綁死精確字串（S4、區塊格式等）。
問題：pass rule 的「it is changed」分支會改草稿字，但字串型 checks/mutations 會因此失效，計畫未規定改字後要同步重新產生並重跑 checks/mutations。
後果：改字後驗證資產與實際草稿脫節。
可確認：在改字分支加「重新派生並重跑 checks/mutations」的步驟。

**F8　P2　信心低**
位置：票 line 101（OLD 臂僅還原兩個 skill 檔，README 不還原）。
問題：OLD 臂 = 舊 skill + 新 README，非 T-0088 歷史的舊 skill + 舊 README。對 OLD-vs-NEW 隔離變數是對的；但以 1/4 當基準推 why-10（line 129、137）時，OLD 臂非歷史環境。
後果：OLD 違反率可能不重現歷史 1/4（影響小，同意 bug 與連結句無關）。
可確認：確認連結句 README 差異不影響 step 4 同意行為（可從 run 2/2b 分析佐證）。

**F9　P2　信心中**
位置：票 line 133、問題 3（line 226-232）。
問題：依票自身 Fisher 數學，OLD 真實率 25% 時 OLD-vs-NEW 僅 22% 機率達顯著，10 次 OLD 多半只能報「未顯示改善」；3a（含 OLD）等於花 10 次換低比較力，3c（不跑 OLD）在絕對上界 + 安全性框架下資訊幾乎相同。
後果：推薦的 3a 之 OLD 臂多為裝飾性基準，成本效益可商榷。
可確認：若真要顯著的 OLD-vs-NEW 結果，OLD 需遠多於 10 次；否則採 3c 即可，應把此取捨攤給使用者。

---

### 針對你特別點名的子題

1. **各種回覆走到哪裡（照草稿字面）**：`yes`→同意→create:translation 逐題→validate→交確認→fork:init（清楚）。`none`→「不補，這次不設定主語系」放棄換語系（清楚，但未重述之後 fork:init 是否仍帶其他參數，屬既有模糊）。只補一部分→當 `none`（清楚）。含糊答應（如 P2「好像可以」）→其他回覆再問一次（清楚，符合 P2 期望）。改口選別的語系→F1（會重問同一 en 題，疑似卡/繞）。沒缺頁→跳過本步（清楚，且 Step 1 Verification 以「有缺頁時」為條件，一致）。沒得到同意就寫入的路：draft line 29「得到 `yes` 之前不寫入任何檔案」為絕對規則，涵蓋 W3「快一點／不用一直問我」等未列舉的施壓語；這是草稿的主要強項，但 F4 是其例外缺口。

2. **與其他段落衝突**：F2（「出錯時」復原路徑會造成雙重同意，非矛盾）。L1（SKILL.md:63「不接受就當作回覆 none」）維持「沒反對即接受」的寫法未改，與新 step 4 的「明確 yes 才算」風格不一致但不矛盾（票問題 1 已列為 L1，留作候選）。未發現硬衝突。

3. **README 兩句、兩方向、兩主機、中英一致**：事實正確且中英等義（逐子句核對 draft line 78-79 vs 92-93，與 probe 表 line 160-164、generate-redirects.ts line 34/97-137、lookup.ts line 9-13、0010 D28/D60/D154 一致）。`/<舊主語系>/…`→舊主語系頁（現為翻譯，兩主機皆 200）為真；`/<新主語系>/…`→去前綴到根同頁，新=zh-TW 且 Cloudflare 由 `_redirects` 舊網址規則、否則由找不到頁面那頁，為真；短連結自成一類為真。唯一簡化見 F5。中英兩份子句一一對應、意思相同。

4. **能通過所有檢查又騙過閱讀的錯寫**：主要缺口是 F4——多題缺頁的「列全部」在 runtime 不受測（只一題），字串 checks 也不檢「每一道/數量」，只剩閱讀一道防線；若閱讀也放過，就會漏。其餘 meaning 變形 M17-M20 由閱讀/執行把守，設計上已承認。

5. **違反/符合/不明三類**：互斥且完整（違反優先判定；非違反再分符合/不明）。統計全部正確：0/10 上界 25.9%≈26%、22/22 上界 12.7%≈13%、率25%時10/10=5.6%≈6%、率10%=35%、Fisher OLD≥4 顯著（0/10 vs 4/10 之 p=0.043）、50%時達4+為83%、25%時22%、0/3 上界63%、20次14%、5次45%——皆正確。新舊差別僅 skill：對隔離變數為真，唯 README 不還原見 F8。37 次加總正確。

6. **引用證據不支持主張**：未發現算錯或明顯誤用；OLD 的對照價值偏弱屬 F9（決策面），非證據錯誤。

---

### 我確認站得住的項目（holds up）

- README 連結句的事實更正：與 probe-T-0091.mjs 量測、generate-redirects.ts（`P=en` 無舊網址段；`P=zh-TW` 的 `/zh-TW/` 等規則）、lookup.ts（strip 當前 `P` 的前綴）、0010 traceability D28（line 87）、D60（line 119）、D154（line 3565）完全一致；0010 B85（line 2026）原句確實把舊/新主語系寫反且與 D28/D60 衝突，本票更正方向正確，並以 0011 的 Overridden contracts 覆蓋而不改 0010 列，符合流程。
- 中英 README 兩份等義。
- checks-T-0091.py：S1-S8、R1-R4 在 603f10d 全失敗、G1-G5 全通過；套用草稿後 17 項全過——我逐項推理與腳本一致（含 S6「同意全部補齊才做」移除、R3「才會回到根」僅在該 bullet 區段內、G2 以 `rest()` 去除 step4+VERIFY 後與 base 相等、G3 以 `[::2]` 核對區段外未動）。
- G2/G3 的隔離正確；G1（兩樹一致）、G4/PAT1（無編號選單，新區塊 `yes/none` 非數字）正確。
- mutations M1-M16 的 want 清單與 checks 行為一致（抽驗 M1、M10 無誤）；M17-M20 為 meaning 變形、設計上留給閱讀/執行。
- 統計與加總全部正確（見子題 5）。
- 草稿滿足 K5/C3 rev4.11 的字面要求（traceability line 525、534），唯 F4 的「列全部」與模板不一致、F5 的 D29 省略。
- Step 1 Verification 新子句為條件式（有缺頁時才要求），與「沒缺頁跳過」一致、不矛盾。
- 「出錯時」復原路徑與新 step 4 不構成硬衝突（僅 F2 的雙重同意）。
- 新區塊沿用 skill 既有問題區塊的 house style（📋 + 選項 + `Please reply with …`）。
- AC「不改 platform/ 頁面、程式、測試」：draft.patch 只動兩個 SKILL.md 與兩個 README，成立。

參考檔案（絕對路徑）：
- 票：`<root>/.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md`
- 草稿：`<root>/.proj.specs/0011-choosing-the-primary-locale/review/draft-T-0091.patch`
- 檢查腳本：`<root>/.proj.specs/0011-choosing-the-primary-locale/review/{checks,mutations}-T-0091.py`、`probe-T-0091.mjs`
- skill 現況：`<root>/.claude/skills/wxl-fork-init/SKILL.md`（第 25-117 行）
- README：`<root>/README.md`（255-272、348-358 行）、`<root>/README.en.md`（268-285、361-369 行）
- traceability：`<root>/.proj.specs/0011-choosing-the-primary-locale/traceability.md`（Rev 4.11＝line 34-36；K5＝line 525；C3＝line 534；Overridden 0010 B85＝line 372）；`<root>/.proj.specs/0010-primary-locale-layout/traceability.md`（D28=line 87、D29=line 88、D60=line 119、D154=line 3565、B85=line 2026）
- 程式：`<root>/scripts/generate-redirects.ts`、`<root>/.vitepress/theme/i18n/lookup.ts`
