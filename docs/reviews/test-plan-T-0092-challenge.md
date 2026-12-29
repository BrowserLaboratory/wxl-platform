# T-0092 test plan 的反方檢查

審查原文，只縮短了本機路徑，並把標題各降一級。對象是 `c1d4b10` 之前的草案。處置在 [T-0092](../../.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md) 的 Comments。

我已開啟並比對 ticket、四個目標測試檔、`ShortLinkShare.vue`、`shortLink.ts`、`fork-init.ts` 的文法、`enableAutoUnmount` 原始碼、`vitest.config.ts`、OQ-041 全文。以下逐條回報，含 holds-up 的結論。路徑一律絕對路徑。

---

### 總評

T-0092 的調查與 test plan 整體**站得住腳**：C-01 的根因、`/made+up` 的防撞性、`enableAutoUnmount` 的 per-file 寫法、M2 四處檔案的判斷，核心結論我都能獨立驗證為真。主要問題不在「結論錯」，而在**幾處佐證敘述比證據本身強**、**row 2 的審查觸發判斷可議**、以及 **C-02 因果與 M3 的結構性缺口**。沒有發現 P0。

---

### 針對你六個問題的直接回答

#### (1) `/made+up` 對所有靶場都成立嗎？有無損失嚴格度？——成立，高信心

`scripts/fork-init.ts:153` `REPO_NAME_RE = /^[A-Za-z0-9._-]{1,100}$/` 與 `:165` `ORIGIN_PATH_SEGMENT_RE = /^[A-Za-z0-9._~-]+$/`、`:164` `ORIGIN_LABEL_RE`(host label)都**不含 `+`**。`--base` 的 `BASE_RE`(`:159`)也不含 `+`。因此 GitHub Pages 衍生 origin、`--origin` 自訂 origin、以及 base，**任何靶場都不可能出現 `/made+up`**。計畫 row 1 只引 `REPO_NAME_RE` 與 `ORIGIN_PATH_SEGMENT_RE`，而複製網址的碰撞只會發生在 origin 的「路徑」部分(host 不含 `/`),所以這兩條正是關鍵,引證充分。嚴格度不減(見問題 6 的分析:偵測力其實來自相鄰的 `toEqual`)。**P2/低信心的附帶觀察**:`/made+up` 因含 `+` 而**本身也不是合法 base**(`BASE_RE` 不收 `+`),即 mock 的 `withBase` 前綴現在是一個真實世界不可能出現的 base。這對被驗證的邏輯無影響(mock 的 `withBase` 只是字串相接,元件程式路徑不變),但若 reviewer 重視「base 要像真的 base」,可改用例如 `/made-up-xyz` 這類仍在 `BASE_RE` 內、卻不可能當 repo 名的值——不過那不保證不撞 origin,所以 `/made+up` 其實是更穩的選擇。**可一槌定音的觀察**:在 clone 以 `--repo ada/made+up`、`--origin https://x.example/made+up` 跑 `fork:init`,應雙雙以 exit 1 被文法拒絕。

#### (2) M2 是否涵蓋每個 root test(含只讀未跑、含 tests/ 下的 Playwright)？——實質成立,但有一處佐證不準確

- **Playwright 檔不在 root suite**:`vitest.config.ts:61` `include: ['tests/**/*.test.ts', ...]`。`tests/challenges/*.spec.ts`、`tests/site-smoke/*.spec.ts` 是 `.spec.ts`,**不被 vitest 收錄**,因此不屬「root suite」,`pnpm test` 不跑它們。M2 用 `git grep my-range -- tests` 會掃到 Playwright 檔,但它們沒有 `/my-range`。M2 對「root suite」的界定正確。**P2/中信心**:若靶場 CI 其實也跑 `test:challenges`/`test:smoke`,M2 的字面範圍就不含它們——但那是另一組指令、對著 built site,與 C-01/C-02(happy-dom、timer)無關,本票不涉。
- **`/wxl` 只讀未跑——我已實查,安全**:`tests/unit/i18n/theme-locale-wiring.test.ts:188` 與 `:231` 用 `mockBase.value = '/wxl/'`,斷言是 `expect(mockGo).toHaveBeenCalledWith('/wxl/zh-TW/challenges', ...)`(正向 `toHaveBeenCalledWith`,不讀 `SITE_ORIGIN`)。即使靶場叫 `wxl` 也不受影響。M2 稱其「不碰 SITE_ORIGIN」屬實。(注意:調查把路徑寫成 `theme-locale-wiring.test.ts` 在 theme 目錄,實際在 `tests/unit/i18n/`。)
- **一處佐證不準確(見問題 6)**:調查 line 114 稱「ChallengeList 只用 `toBe` 比對」,但 `tests/unit/components/ChallengeList.test.ts:200-201` 另有 `expect(links).toContain(...)` 與 `expect(links.some((l) => l.includes('/zh/c/'))).toBe(false)`,是對 `DISPLAY_ORIGIN` 衍生值的**負向包含斷言**,調查未提及。結論仍成立(repo 名不含 `/`,`/zh/c/` 這種 legacy 片段不可能由 origin+path 組出),但「只用 toBe」的敘述是錯的。**P2/中信心**。**settling**:`git grep -nE "not\.toContain|\.includes\(.*\)\)\.toBe\(false\)" tests/unit/components/ChallengeList.test.ts` 列出所有負向斷言,逐一確認其字面值不可能是任何靶場 origin 的子字串。

#### (3) C-02 重現是證明「這是兩次 CI 紅燈的原因」還是「只是有可能」?——偏「機制充分且吻合」,敘述略強於證據

重現(調查第 5 點)是靠**clone 專用探針**人為讓主行程忙碌(`busy` reporter 每 45ms 佔 40ms)+ `align.ts` 對準計時器到期時刻,才在 worker 多活 37–39ms 的視窗內做出 `window is not defined`。它證明的是:**ShortLinkShare 殘留的 2000ms 計時器,在環境拆掉後、worker 結束前到期,足以產生與 CI 完全相同的錯誤**,且紅/綠與到期時刻落點一一對應(第 5 點表)。這對「機制為真且充分」是強證據,再加上兩次 CI log 的 stack 都終於 `ShortLinkShare.vue:77`←`:165` 的 re-render、都點名 `ChallengeList.test.ts` 的 N04 區塊 props,因果鏈相當完整。**但**:它並未排除「CI 的實際紅燈由另一個殘留計時器或別的 teardown race 造成」——只是本機無法在自然條件下重現(第 3、4 點),必須外加人工負載。因此調查 line 120「票裡的推論成立」比嚴格證據**略強**;更誠實的說法是「機制已重現且充分,為兩次紅燈的最可能且唯一與 stack 吻合的解釋」。**P2/中-低信心**(此措辭差異是否影響驗收)。`ShortLinkShare.vue:128` `onUnmounted(() => clearTimeout(revert))` 證實殘留只因「測試沒 unmount」,修法方向正確。**settling**:在 clone 保留探針、但**只加 `enableAutoUnmount`**(不動元件),重跑第 5 點兩種跑法仍為 0 紅(調查第 6 點宣稱如此),即可確認修法移除了該機制;要證「唯一原因」則需在 CI 以 patch 後 commit 多次 rerun 觀察紅燈消失,但 ticket 自己(`:73-74` RP0)已承認 C-02 的一次綠燈證明不了什麼,等於接受這一不確定性。

#### (4) `enableAutoUnmount` 會改變既有案例驗證的內容、或與 fake timers / mock restore 的順序出錯嗎?——不會,中-高信心(但有一個順序前提要說明)

- **fake timers 順序安全**:三處 `ChallengeList` fake-timer 區塊(`ChallengeList.test.ts:676`、`:1135`、`:1316`)都在 **test 內 try/finally 以 `vi.useRealTimers()` 還原**;`ShortLinkShare.test.ts` 的 fake-timer 案例(`:128`、`:313`、`:330`)都位於有 `afterEach(() => { vi.useRealTimers(); ... })` 的 describe(`:85`、`:300`)。Vitest 的 `afterEach` 由**內層 scope 先於外層**執行,而計畫把 `enableAutoUnmount(afterEach)` 放在**檔案(root)層級**,故 auto-unmount 一定在各 describe 的 `useRealTimers`/`restoreAllMocks` **之後**才執行——即在真實計時器、mock 已還原的狀態下 unmount,只呼叫 `clearTimeout`,安全。此組合已有既存先例:`tests/unit/components/SessionGate-truth.test.ts:130` 的 `afterEach(restoreAllMocks)` 與 `:134` 的 `enableAutoUnmount(afterEach)` 並存且通過。
- **不改變既有斷言結果**:所有斷言都在 `afterEach` 之前同步/await 完成;auto-unmount 只在案例尾端卸載。`ShortLinkShare.vue:14-30` 的 window capture-phase click listener 是**模組級、僅安裝一次、unmount 不移除**,故跨案例行為不受 unmount 影響。手動 unmount 的案例(`MergedNav.test.ts:658`、`ShortLinkShare.test.ts:403/451/478`、`ChallengeList.test.ts:242-244`)會被 auto-unmount 再卸一次,VTU `unmount` 對已卸載 wrapper 為 idempotent,安全。
- **一個低信心風險**:`ChallengeList.test.ts:1336-1339` 的 `afterEach` 會 `document.body.innerHTML = ''`,之後 root 層 auto-unmount 才對 `attachTo: document.body` 的 wrapper 卸載;對已從 DOM 抽離的節點做 Vue unmount 一般安全,但值得實跑確認。**P2/低信心**。**settling**:在 clone 對四檔加上 `enableAutoUnmount` 後 `npx vitest run` 這四檔(調查第 6 點宣稱 `354 passed`),特別看 `:1336` 這組與三處 fake-timer 組是否全綠、無 unhandled error。

#### (5) test plan 的「新增規則?」「刪除或改寫既有斷言?」每格是否正確?(牽涉使用者必看的列)——row 1 正確;row 2 可議

OQ-041(`.proj.specs/OPEN-QUESTIONS.md:1653-1655`)原文:「使用者只審**帶有新規則、或會刪除或變更檔案**的列」。ticket 把「變更檔案」對映為「刪除或改寫既有斷言」。
- **Row 1**:新規則=否(正確);改寫斷言=是(正確,`MergedNav.test.ts:670/679/718/725` 四處字面值被改)。→ 使用者會看到,符合。
- **Row 2(`enableAutoUnmount`)標為「新規則=否、改寫斷言=否」**:就「斷言」而言無改寫,**但它確實新增程式碼到四個檔**。若把 OQ-041 的「變更檔案」做**字面**解讀,row 2 也「變更了檔案」、應讓使用者看;ticket 以「只改斷言才算」窄化了 OQ-041。另一種合理解讀是 OQ-041 指「測試所**驗證的行為**會刪改檔案」(如 fork-init 寫檔類測試),則 row 2 標「否」正確。這是判斷分歧,且恰好決定一列要不要給使用者。**P2/中信心**。**settling**:請 master 向使用者確認——「在四個既有測試檔新增 `afterEach` 卸載 hook」是否算 OQ-041 的『變更檔案』而需使用者過目;若是,row 2 應標記並上呈。
- Row 3、Row 4 皆為指令/無新增測試,標「否/否」正確。

#### (6) 有無「主張大於證據」之處?——有三處,其一最值得注意

**(a) 最重要:`not.toContain` 其實是冗餘斷言,真正做事的是 mockBase 的 sentinel 值。P2/中-高信心。** `MergedNav.test.ts:678` 已有 `expect(writeText.mock.calls).toEqual([[`${SITE_ORIGIN}${path}`], ...])`、`:676` 已有 display 的 `toEqual`。只要這兩個 `toEqual` 通過,複製網址就**恆等於** `SITE_ORIGIN+path`,而 `SITE_ORIGIN`(已證)不可能含 `/made+up`→`:679` 的 `not.toContain` **必然通過**;反之任何洩漏(突變表 A/B/C)都會先讓 `toEqual` 失敗。亦即 `not.toContain` 對「偵測 base 洩漏」零額外貢獻,真正讓突變表在 `my-range` 靶場從「漏掉 B」變「抓到 B」的,是把 **`mockBase.value` 從 `/my-range` 改成 `/made+up`**(讓 mock base 不再等於真 origin 的路徑,使 `toEqual` 得以區分 B)。計畫把 `not.toContain` 當成承載偵測力的斷言、突變表也以它為主角,敘述略強於實情。這**不威脅 M1**(M1 仍達成,且更小的改法存在:只改兩處 `mockBase.value`,兩處 `not.toContain` 可留作文件、亦可刪;計畫選擇保留並改字,屬保守、合理)。**settling**:在 clone 只改兩處 `mockBase.value` 為 `/made+up`、**刪掉**兩行 `not.toContain`,對 `my-range` 靶場跑這四測試,應仍為突變表的 0/4/4/4——即可證明偵測力來自 `toEqual`。

**(b)** 調查「ChallengeList 只用 `toBe`」——見問題 (2),`:200-201` 有負向包含斷言,敘述不準,結論仍成立。P2/中信心。

**(c)** 調查「C-02 票裡的推論成立」——見問題 (3),為「機制充分且與 stack 吻合」,非「唯一原因經證實」。P2/中-低信心。

---

### 其餘標準涵蓋

#### 最強的反方論據(就現有證據)
C-02 的修法是**點狀修補、無結構性護欄**,且其因果靠**人工負載 + clone 專屬探針**重現,而非自然條件或可提交的回歸測試。若兩次 CI 紅燈的近因與 ShortLinkShare 計時器無關(雖 stack 強烈指向它),本修法未必止血。這是整個 position 最脆弱處;但 stack trace 的吻合度使其仍為最可能解。

#### 未被權衡的替代方案
1. **新增全域 leak 偵測護欄**(例如一個 `afterEach` 檢查是否仍有 ShortLinkShare 2000ms 計時器,有則 fail):可讓 M3 **可持續**並防未來回歸,代價是多一層測試基礎設施。計畫明言不做(你已指出此缺口)。這是最值得上呈的缺漏替代。**P2/高信心此缺口存在**。
2. **刪除冗餘 `not.toContain`**(見 6a):更小的改動,但刪斷言會觸發 OQ-041 使用者審查,計畫改以改字規避,屬合理取捨。
3. **把 `enableAutoUnmount` 放進 `tests/setup.ts` 全域**:已被證否(你提供的 throwaway 實驗:53 失敗、`SessionGate-truth.test.ts` 因重複呼叫而無法載入)。計畫的 per-file 選擇**正確**。

#### 依賴的假設(含未驗證者)
- **A1(未在計畫明述)**:per-file `enableAutoUnmount` 之所以能在 5 個檔各呼叫一次,依賴 **Vitest 的檔案隔離**使 `@vue/test-utils` 的模組級旗標 per-file 重置。`node_modules/@vue/test-utils/dist/vue-test-utils.cjs.js:8240-8256` 顯示 `isEnabled` 是**模組級單例**,`:8247-8248` 「cannot be called more than once」就是靠它。`vitest.config.ts` 未設 `isolate: false`(預設隔離)→ 現況成立;但若日後關閉隔離或改用共享 pool,五檔中第二個載入者會拋錯。**P2/中信心**(潛在脆弱,非現行缺陷)。**settling**:`npx vitest run tests/unit/components/{ChallengeList,MergedNav,ShortLinkShare,ShortLinkShare.mode-default,SessionGate-truth}.test.ts` 一次跑五檔全綠,即確認現行隔離下無重複呼叫衝突。
- **A2**:`+` 不在任何 origin 文法 → 我已驗證成立(問題 1)。
- **A3**:所有會按複製鈕的現有案例都在案例結束前 `await` 了 clipboard 寫入,故計時器在 unmount **之前**設好、得以被 `onUnmounted` 清除。目前成立(殘留 39→0)。若某案例點了複製卻未 await,auto-unmount 會在 promise resolve 前執行,`ShortLinkShare.vue:118` 的計時器會在 **unmount 之後**才設(`ShortLinkShare.vue:138` 調查已指出此路徑),`onUnmounted` 的 `clearTimeout` 抓不到——但該計時器到期時元件已卸載、**不重繪、無錯誤**,故無害。此為 M3「no test leaves a timer running」字面的一個邊角反例。**P2/中信心**。
- **A4**:四檔是會洩漏 ShortLinkShare 計時器的**完整**集合。我以 `grep data-copy-link|ShortLinkShare` 掃 `tests/`,只命中這四檔 + `SessionGate-truth.test.ts`(已自帶 hook、且不點複製)+ Playwright/helper(不在 vitest suite)。成立。**settling**:`git grep -l "data-copy-link" -- 'tests/**/*.test.ts'` 應只回這四檔。

#### M3 的結構性缺口(你特別點名)
計畫未規劃任何「防止未來測試再度遺留計時器」的自動護欄,文件也未提此缺口。結合 A3 的邊角反例,**M3 目前僅對「今天的測試」成立,不具前瞻保證**。這不違反 ticket(M3/M4 的需求就是這份計畫本身,且 ticket `:73-74` 已接受 C-02 無法以可提交測試回歸),但應明確上呈使用者:C-02 不會留下回歸測試,僅靠 hook + 當下的探針紅燈為證。**P2/高信心此為事實,是否可接受由使用者定。**

---

### 明確「站得住腳」的部分
- C-01 根因、`:679/:725` 為唯二失敗斷言、4 個 non-root base 測試的計數(N04 的 it.each 2 例 + S55 的 describe.each 2 例)——全部核對無誤。
- `/made+up` 防撞性對所有靶場類型成立,嚴格度不減(甚至優於「只檢查 origin 之後」替代方案,後者在 `my-range` 靶場漏 B)。
- `enableAutoUnmount` per-file、與 fake timers/mock restore 的執行順序安全,有 `SessionGate-truth.test.ts` 既存先例。
- M2 對 `ChallengeList.test.ts`(mock `withBase`、`toBe`)、`shortLink.test.ts`(origin 當參數傳入、字面期望值,見 `tests/unit/challenge/shortLink.test.ts:65-86`)、`/wxl`(正向 `toHaveBeenCalledWith`)的實質結論正確。
- 拒絕「setup.ts 全域 enableAutoUnmount」的決定正確。
