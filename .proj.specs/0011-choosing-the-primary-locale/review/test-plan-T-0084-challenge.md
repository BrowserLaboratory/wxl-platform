<!-- harness-challenger 的回報原文，2026-12-26，讀的是 `f2fc36f` 加上未 commit 的 test plan 初稿；處置寫在 T-0084 的 Comments。除了這一行，內容未改動。 -->

## T-0084 測試計畫（stage 5）對抗性審查

審查對象：`.proj.tickets/0011-choosing-the-primary-locale/T-0084-redirects-generator-for-a-given-locale.md` 的「## Test plan (stage 5)」與最後一則 Comments 量測。已開啟並比對：`scripts/generate-redirects.ts`、`scripts/create-challenge.ts`、`.vitepress/{source-layout,primary-locale,locales,layout-error}.ts`、`.vitepress/challenge/shortLink.ts`、`scripts/challenge-numbers.ts`、`create-wxl/src/{publish,run}.mjs`、`create-wxl/bin/create-wxl.mjs`、`create-wxl/package.json`、`create-wxl/test/{publish,run-preflight,bin}.test.mjs`、`create-wxl/test/helpers/{deps,bin-package,fs-recorder}.mjs`、`tests/unit/site/redirects-generated.test.ts`、`tests/unit/scripts/create-challenge-run.test.ts`、`.proj.specs/0011-*/{traceability.md,tickets.md}`、`.proj.specs/0005-create-wxl/traceability.md`、`.proj.specs/0007-gh-pages-range-fixes/traceability.md`、`docs/agents/platform-notes.md`、`.claude/skills/tdd/SKILL.md`。

### 最強的整體反對意見

此票把「純函式 `redirectsFor` + D24」與「一整套會擋 release 的打包／發佈機制」綁在同一票，而真正會**消費**這些檔案的人（create-wxl 產生 `_redirects`、fork:init）都延到 T-0087／T-0088。表 23 列中第 11–23 列（cycle 4–9，約六成工作量）全在改 create-wxl 的 publish pipeline、重建 publish fixture、加一棵 platform 樹，並**啟用 X7／X8／X10 這些會阻擋 create-wxl 發佈的檢查**——卻沒有任何 production 路徑在用它們（`loadRedirects` 連呼叫者都還沒有，見 Note 2）。風險：X7 的新子句（第 21、22 列）會讓**每一次 create-wxl release** 都綁死在「`redirectsFor('en')` 不丟例外」上，而那需要 `platform/en/index.md` 存在且整棵樹對 `en` 版面乾淨。我已確認目前 `platform/en/index.md` 存在（`platform/en/index.md`、`platform/en/guide/index.md` 等），所以今天不會壞；但這是一個在「消費者還不存在」時就先上線的 release-gating 耦合，日後上游若改動 en 樹就會擋版。替代方案：把 X7／X8／X10 強化與 fixture platform 樹延到 T-0087（消費者）一起上，T-0084 只留 `redirectsFor`＋D24＋「prepareDist 打包檔案＋step2 雜湊」。成本：與 spec「純部分先走」「D12 把發佈檢查綁在出貨」的敘述相左，且會讓 T-0087 變大。但對抗點成立：release 風險先於價值上線。

---

### 逐條發現

**C-1　L8 的一半被延到 T-0087，但 tickets.md 沒把 L8 登記為跨票拆分（AC-6 無法在此票真正收掉）**
- 針對主張：AC 清單把 AC-6＝L6–L9 列為「closed here」（ticket 第 39 行、`tickets.md` 第 64、76 行）。
- 證據：L8 的期望含「the import itself failing after the check … The failing import: CW-E16, as L4」（`traceability.md` L8 列）。計畫 Note 2 自承「L8's last clause cannot be tested here … both are T-0087's」「tickets.md does not list L8 among the rows split between tickets」。而 `tickets.md`「Rows with parts in more than one ticket」只列 L13、F14、C2…，**沒有 L8**。
- 為何重要：AC-6 宣稱在此票關閉，但 L8 的 CW-E16／`loadRedirects` 子句不在此票範圍，違反「每列由恰好一票 claim、其餘票出貨所需部分」的拆票不變量（`tickets.md` 第 5 行自稱有腳本核對過）。這是追溯矩陣的同步失敗。
- 嚴重度：高　信心：高
- 可定案觀察：檢查 `loadRedirects()` 與 CW-E16 是否真的不在 T-0084 的 diff；若是，`tickets.md` 必須把 L8 加進跨票表、AC-6 的 rows-per-ticket 必須標註 L8 的 CW-E16 半由 T-0087 出貨。
- 建議：在送審前要 master／使用者裁示：補 `tickets.md` 的 L8 跨票列，或把 AC-6 在 T-0084 的關閉改為「L6、L7、L9＋L8 的雜湊半」。

**C-2　X8 比對 HEAD 內容（Note 4b）超出 L9 字面並與 engine 的 X8 不一致，row 20 的「改內容但同步改雜湊」只在此讀法下才會紅**
- 針對主張：第 20 列期望「a copy altered with its hash updated to match → checks == ['X8']」，Note 4(b)「X8 also compares contents with what prepareDist gives at HEAD (TB1), not only the set of names」。
- 證據：L9 字面只說「a copy differs from its hash **or the set** differs from what prepareDist writes at HEAD」——「the set」是名稱集合，不是內容。`0005-create-wxl/traceability.md` 第 376 行定義 engine 的 X8＝「`source.json` 的 commit==HEAD、engineSha256 吻合 `dist/fork-init.mjs`、LICENSE==root」，即**純自洽**，不從 HEAD 重生比對；現行 `create-wxl/src/publish.mjs` 的 X8（第 266–286 行）也只比雜湊與自身紀錄。故「改內容＋同步改雜湊」在 engine 的 X8 是抓不到的。
- 為何重要：若依 L9／engine 的做法（自洽＋名稱集合），第 20 列「altered with its hash updated to match」會**通過** checkPublish（雜湊吻合、名稱不變），該測試期望 `['X8']` 就會失敗；要讓它紅，必須採 Note 4b 的「從 HEAD 重新 strip 後比內容」，這比 spec 說的多、也比 engine 嚴，且需在 checkPublish 內重做一次 strip（非小工程，且 prepareDist 會先清掉 dist/，不能直接重跑）。
- 嚴重度：中　信心：高
- 可定案觀察：請 spec 擁有者確認 X8 對 redirects 是否要做「內容對 HEAD」比對（Note 4b），還是比照 engine 只做自洽＋名稱集合。
- 建議：若維持 Note 4b，於計畫明記 checkPublish 需共用一個 strip+rewrite helper 並寫入暫存比對；若改回 L9 字面，刪掉第 20 列「altered with its hash updated to match」案。

**C-3　Note 4a 把 X8 的副本檢查排到 X7 之前，與「X1–X8 依序」的既定契約相衝**
- 針對主張：Note 4(a)「X8's part about the copies runs before X7 uses them; in numeric order a missing copy would be reported as X7, against L9」。
- 證據：現行 `publish.mjs` X7 區塊（第 243–261 行）在 X8 區塊（第 266–286 行）之前執行；`0005` 把順序定為「X1–X8 in order」「X7; X8」（`0005-create-wxl/traceability.md` 第 375–376、以及 0011 Overridden contracts 第 333 行）。L9 又說「缺一個副本」是 X8，但 X7「using the copies in dist/redirects/」會先載入副本——缺檔時 X7 先丟。
- 為何重要：這是 spec L9 內部張力（缺副本該報 X8，但用副本的 X7 先跑）。計畫選擇把 X8 的副本存在／集合檢查前移，等於動到既定的 X 檢查順序與「first failure wins」語意；第 20 列（缺副本→X8）與第 22 列（X7）的分界完全依賴這個前移。
- 嚴重度：中　信心：高
- 可定案觀察：確認實作是否真的把副本雜湊／集合檢查移到 X7 之前；若是，需 master 核可這項順序偏離並在 spec/計畫記錄。
- 建議：在計畫明述新的檢查序（例如：X7 前先做 redirects 的存在＋集合＋雜湊子檢查，歸類為 X8），或請求 spec 釐清缺副本到底報 X7 還是 X8。

**C-4　`pnpm redirects:generate` 遇到 `platform/public` 懸空連結時印「not found」而非 D24 文字，偏離 L13**
- 針對主張：第 8 列把「`platform/public` 懸空連結印 `platform/public not found`」當成被接受的 control；Note 5 也把它列為已知缺口。
- 證據：L13 要求「`platform/public` a link: for … `pnpm redirects:generate` … refused with D24's text」，未對懸空連結開例外。程式面 `scripts/generate-redirects.ts` 第 669–672 行先用 `existsSync(platform/public)`（會跟隨連結，懸空→false）印「platform/public not found under <root>」並退出，根本到不了 `writeRedirects` 的 D24 檢查。Comments 也量到此缺口。
- 為何重要：對 `pnpm redirects:generate`（命令列）而言，懸空的 `platform/public` 連結拿到的訊息不是 D24 的，L13／AC-18 的「refused with D24's text」在這條路徑並未完全滿足；目標雖未被寫穿（仍退出 1），但文字不符。
- 嚴重度：中　信心：高（偏離存在）／中（是否可接受）
- 可定案觀察：命令列是否應改用 `lstat` 區分「不存在」與「存在但非目錄（含懸空連結）」，使懸空連結走到 D24；或由使用者裁示「not found」訊息可接受。
- 建議：加一列測試懸空 `platform/public` 連結走到 D24，並把命令列的 `existsSync` 前置改為 `lstat`；或請使用者確認保留現狀並於 L13 記例外。

**C-5　0011「Overridden contracts」未登記對 0007 C09 的覆寫，此票卻改了它（Note 1）**
- 針對主張：Note 1「0007 C09 changes … Traceability 0011's 'Overridden contracts' does not list C09」。
- 證據：現有 C09 測試在 `tests/unit/scripts/create-challenge-run.test.ts` 第 475–496 行，先把 `_redirects` 造成**目錄**並期望寫入自身的錯誤（EISDIR）；D24 會在寫入前以 lstat 拒絕（`redirects: platform/public/_redirects is not a regular file`），該期望無法成立。0011 `traceability.md`「Overridden contracts」段（我已通讀）確實沒有 0007 C09 這一列。
- 為何重要：這是被覆寫的契約沒進追溯矩陣（單一真相來源）的缺口；專案規則 3（追溯矩陣為唯一真相）與「Overridden contracts」紀律要求列出。spec 已凍結（round 2 後自審），不能擅改。
- 嚴重度：中　信心：高
- 可定案觀察：確認 spec 是否需補一列「0007 C09 →（D24）改為在寫入前拒絕」；由 master／使用者決定是否破例修訂凍結後的 traceability。
- 建議：把此覆寫補進 0011 Overridden contracts，或在 ticket 留明「未登記之覆寫，待修訂」。

**C-6　擴充 `validateSourceRecord`＋改 `makeDeps` 會波及整個 create-wxl 套件，牽連檔案超出 ticket 的 Files 清單**
- 針對主張：cycle 6「ends with … `deps.packageDir` in `bin`, and `helpers/deps.mjs`'s default package folder」；ticket Files 只列 `helpers/deps.mjs`。
- 證據：`create-wxl/src/run.mjs` 第 107 行在 mode 分派（第 122 行）前無條件呼叫 `validateSourceRecord`；L8 要求「`redirectsFiles` absent → CW-E13」。`makeDeps`（`helpers/deps.mjs` 第 56–62 行）的預設 `source` 只有四欄、無 `redirectsFiles`、無 `packageDir`。一旦 `validateSourceRecord` 要求 `redirectsFiles`＋副本雜湊，所有用 `makeDeps` 跑完整流程的測試（如 `run-preflight.test.mjs` 第 216 行、以及未列入的 `run.test.mjs`、upgrade 等多檔）都會變成 CW-E13，除非 `makeDeps` 預設提供有效的副本資料夾與吻合雜湊。
- 為何重要：這是跨檔連鎖，ticket 的「Files」與「Shares files with」分析沒涵蓋 `run.test.mjs` 等；預設副本資料夾還要與真實 `scripts/generate-redirects.ts` 等同步（否則任何改動該檔就整套紅），是一個新的維護耦合。
- 嚴重度：中　信心：高
- 可定案觀察：`makeDeps` 的預設副本雜湊是否由真實原始碼動態 strip 計算（如 `ENGINE_SHA256` 之於 `fork-init.ts`）；若否，將造成硬編碼漂移。
- 建議：計畫明列受影響的 create-wxl 測試檔，並規定預設 `packageDir` 的副本與雜湊動態衍生自真實原始碼。

**C-7　Files 清單漏列必改的 helper：`publish-fixture.mjs`（加入 generator 原始碼＋platform 樹）**
- 針對主張：cycle 4「the publish fixture gains the generator's sources and a small platform tree」、第 23 列重跑既有 publish 測試「with the generator's sources and a platform tree in the fixture」。
- 證據：`create-wxl/test/helpers/publish-fixture.mjs` 建出的 fixture 目前只含 CHANGELOG/OPEN-QUESTIONS/package.json/range.json 等 pristine 檔（見 `publish.test.mjs` X7 案第 481–492 行用的 entries）；`prepareDist`（`publish.mjs` 第 84–87 行）讀 `repoRoot/scripts/fork-init.ts`，要打包 redirects 就必須讓 fixture 也帶 `scripts/generate-redirects.ts` 等七個來源與一棵 platform 樹。`bin-package.mjs` 第 16–23 行重用此 fixture，故 bin 測試也間接受影響。ticket Files 只列 `helpers/deps.mjs`。
- 為何重要：若 fixture 未同步加入來源，`prepareDist` 會讀不到來源而使「passes when X1–X9 all hold」（`publish.test.mjs` 第 181 行）與 K12（第 1088 行）等既有綠燈測試變紅；這些既有測試會壞但計畫未逐一點名（問題 3）。
- 嚴重度：中偏低　信心：高
- 可定案觀察：確認 `publish-fixture.mjs`（及可能的 `helpers/archive.mjs`）是否出現在實作 diff。
- 建議：把 `publish-fixture.mjs` 列入 Files，並把「既有 X1–X9／K12 測試因 fixture 新增來源而需同步」寫進計畫的「既有測試將受影響」清單。

**C-8　Note 4c／4d（相對 .ts 不存在或離開 repo→X10、動態 import()→X10）超出 L7 字面，為計畫自創讀法**
- 針對主張：第 16 列含「a relative `.ts` that does not exist or lies outside the repository」「`import('tar')`」皆期望 X10；Note 4(c)(d) 自承「which L7 does not mention」「Any dynamic import() is X10」。
- 證據：L7 字面允許「a relative `.ts` file」，未區分存在與否、是否在 repo 內，也未提動態 import。現行 generator 圖內無動態 import（`generate-redirects.ts` 等皆靜態），故 4d 是前瞻防護。
- 為何重要：若依 L7 字面實作，「不存在的相對 .ts」會被視為允許，之後 walk 讀檔才炸（錯誤型別不定），第 16 列該案就無法穩定判為 X10。這些是計畫的安全讀法但超出 spec，需確認（問題 4）。
- 嚴重度：中偏低　信心：高
- 可定案觀察：請 spec 擁有者確認 X10 是否應涵蓋「不存在／離開 repo 的相對 .ts」與「任何動態 import」。
- 建議：採納則於 spec/計畫記為 L7 的澄清；否則刪掉第 16 列對應案。

**C-9　第 1 列「`redirectsFor(root,P)` 位元組等於 `generateRedirects(root)`」只在版面合法且含 P 主頁的樹成立**
- 針對主張：第 1 列宣稱兩者在「a second, identical tree whose range.json names P」位元組相等。
- 證據：`redirectsFor` 依 D11 要先跑版面檢查（`checkSourceLayout`，需 `platform/<P>/index.md`，見 `source-layout.ts` 第 131–145 行），但 `generateRedirects`（`generate-redirects.ts` 第 384–386 行）**不**跑版面檢查。故兩者只有在樹版面乾淨且含 P 主頁時才等價；第 1 列 boundary 含「a page and a folder of pages」卻未提必須含主頁。
- 為何重要：若 fixture 忘了放 P 主頁，`redirectsFor` 會丟 PL-E10 而 `generateRedirects` 成功，測試以錯誤理由紅；此等價宣稱省略了前提。第 3 列雖另測版面檢查，但第 1 列的 oracle 選了「做得更少」的 `generateRedirects`，略不自然。
- 嚴重度：低偏中　信心：中
- 可定案觀察：第 1 列 fixture 是否都含 `platform/<P>/index.md`。
- 建議：第 1 列明記 fixture 需含主頁；或把 oracle 改為 `writeRedirects` 的內容（扣掉寫入）以對齊版面檢查。

**C-10　`prepareDist` 需在寫入 engine 之前先驗 redirects 的 X10 並原子寫出，否則 L7／第 16 列「no dist/ left」不成立**
- 針對主張：第 16 列期望 X10 時「dist/ does not exist」，mutation「write the files before the walk ends」。
- 證據：現行 `prepareDist`（`publish.mjs` 第 76–113 行）只在開頭 `rm` dist/，隨即寫 `dist/fork-init.mjs`（第 91 行）與 `source.json`（第 105 行），**遇例外不清理**。若把 redirects 的 import 檢查放在寫完 engine 之後，X10 丟出時 dist/ 已含 engine＋source.json。
- 為何重要：要滿足「no dist/ left」必須重構 prepareDist 為「先 walk/驗證全部 redirects imports，再寫」或「throw 時清掉 dist/」，是非小的結構調整；計畫雖以 mutation 捕捉，但未點名這項重構需求。
- 嚴重度：低偏中　信心：中
- 可定案觀察：實作是否把 redirects 來源的 import 掃描置於任何 dist/ 寫入之前，或加 try/finally 清理。
- 建議：計畫補一句點名 prepareDist 的「驗證在前、寫入在後（或失敗清理）」重構。

**C-11　第 11 列的結構 oracle（strip＋改 specifier）與 prepareDist 自身轉換同構，近似重述實作**
- 針對主張：第 11 列「each one's text is `stripTypeScriptTypes` of its source with only its literal list of specifiers changed」。
- 證據：tdd SKILL（`.claude/skills/tdd/SKILL.md` 第 31 行）禁「assertion recomputes the expected value the way the code does」。第 11 列的期望值＝測試端自行 strip＋改寫 specifier，與 prepareDist 的轉換邏輯同構；若兩者共用同一改寫 bug 則一起錯而測試仍綠。
- 為何重要：第 11 列對「改寫正確性」的保護偏弱；真正獨立的是第 12 列（行為：副本的 `redirectsFor` 輸出＝真 generator 輸出）。
- 嚴重度：低偏中　信心：中
- 可定案觀察：第 11 列的 specifier 改寫是否由與實作不同的獨立邏輯（或直接硬編碼七個期望路徑與其字面 specifier 清單）產生。
- 建議：第 11 列改以硬編碼期望（七路徑＋各自 specifier 清單，Note 3 已給），把轉換正確性交給第 12 列行為測試。

**C-12　第 6 列以 0444 一般檔取代 C09 的目錄寫入失敗 fixture，縮小了「寫入自身失敗」的平台覆蓋**
- 針對主張：第 6 列「`_redirects` a regular file of mode 0444」「POSIX, skipped as root」。
- 證據：原 C09（`create-challenge-run.test.ts` 第 475–496 行）用目錄觸發 EISDIR，跨平台皆可；D24 會先拒目錄，故需改用能通過 lstat 但寫入失敗者。0444 僅 POSIX 語意且需跳過 root；Windows 下 chmod 0444 轉唯讀屬性的行為不同，第 6 列只寫「skipped as root」未處理 win32。
- 為何重要：`G`/`CC` 在根套件、ranges 也跑；0444 case 的 Windows 行為未明述跳過/涵蓋。
- 嚴重度：低　信心：中
- 可定案觀察：第 6 列在 windows-latest 的行為（唯讀檔 writeFileSync 是否丟錯）。
- 建議：第 6 列補 win32 的跳過或預期，或保留一個跨平台可觸發寫入失敗的手法。

**C-13　spec D10 的 gzip 成本 20,696 無法由 stage 1 重量測重現（引用證據不支持該數字）**
- 針對主張：Comments 量測表「gzip｜逐檔 20,490／接起 18,020｜spec 寫 20,696，沒寫量法，這次重現不出同一個數字」。
- 證據：`0011 traceability.md`「D10: the options」第 70、79 行把「20,696 gzipped／約 21 KB」當作選項 A 的成本；重量測得 20,490/18,020。
- 為何重要：這是被引用為決策成本的量測無法重現；D10 已由使用者定案選 A，故不改變決策，但引用數字本身站不住。
- 嚴重度：低　信心：高
- 可定案觀察：以 spec 當時的量法重跑；或接受量級相同、修正 spec 數字。
- 建議：於 D10 註記成本為「約 18–21 KB（量法差異）」。

**C-14　「mutation 示紅」對已實作列偏離 tdd SKILL 的 red-before-green；第 3 列尤其可疑**
- 針對主張：計畫以「mutation」展示那些「cycle 程式一出現就會綠」的列之紅；第 2、3、10、13、14、20、23 列皆標 mutation。
- 證據：tdd SKILL 第 36 行「Red before green. Write the failing test first」。`platform-notes.md` 第 40–41 行確有「mutation check 用 Python 套用並確認檔案改動」的在地實踐（部分背書）。但第 3 列（版面檢查先行）標 mutation，隱含 row 1 的最小實作已含 `checkSourceLayout`——而嚴格最小實作（只回傳文字）不會先加版面檢查，則第 3 列應是**自然紅**而非 mutation。
- 為何重要：這關係到 /tdd 循環能否如寫法般運作（問題 5）；多數 mutation 列有 platform-notes 背書，但第 3 列的紅型分類不一致，暗示 cycle 1 的「最小實作」其實不最小。
- 嚴重度：低　信心：中
- 可定案觀察：cycle 1 的 row 1 實作是否已含版面檢查；若否，第 3 列應改標「first」。
- 建議：把第 3 列改為自然紅（先無版面檢查→加之），或在 cycle 1 說明 row 1 實作即含版面檢查並說明理由。

**C-15　第 15 列（npm pack）是純守門、不驅動實作，且 dotfile 納入僅靠量測的 npm 10/11 行為**
- 針對主張：第 15 列 mutation「narrow `files` to `dist/*.mjs`」。
- 證據：`create-wxl/package.json` 第 7 行 `"files": ["bin","src","dist","LICENSE"]` 已含整個 `dist`，故 `dist/redirects/**`（含點開頭的 `.vitepress/`）本就被納入，第 15 列一開始即綠、不需程式改動；其通過性依賴 Comments 量到的 npm 10.9.8／11.19.1 對 `.vitepress` 點目錄的納入行為。
- 為何重要：此列只是防回歸、不產出實作；dotfile 納入在其他 npm 版本的可攜性未保證（問題 6）。
- 嚴重度：低　信心：中
- 可定案觀察：在 CI 實際 npm 版本上跑 `npm pack --dry-run --json` 確認七檔含點目錄皆列出。
- 建議：保留此列為守門即可，但在計畫註明其為純守門與 npm 版本假設。

**C-16　redirectsFor 內「版面檢查 vs D24」的先後未定義且未測（同時有版面錯誤與連結時）**
- 針對主張：第 3、4 列分別測 PL 與 D24，但未測兩者並存。
- 證據：D24 檢查 `platform/public`（版面檢查刻意不看，`source-layout.ts` 第 13 行把 `public/` 排除），兩檢查互不重疊，先後由實作決定；spec 未規定。
- 為何重要：這是未測互動；雖影響小，但「先報哪個」會成為隱性契約。
- 嚴重度：低　信心：中
- 可定案觀察：實作中 redirectsFor 是否 `checkSourceLayout` 先於 D24。
- 建議：加一句契約（例如 D11 的「版面檢查，然後…」順推 D24 在其後），或補一列同時觸發二者的測試。

---

### 經核對、站得住的部分

- **七個被打包模組的 import 圖正確（Note 3）**：`generate-redirects.ts` → `challenge-numbers.ts`、`.vitepress/{shortLink,locales,primary-locale,source-layout,layout-error}.ts`；全部只靜態 import `node:*` 與 `yaml`（`locales.ts` 無 import、`shortLink.ts` 僅 `import type`、`layout-error.ts` 無 import），確為七檔且外部相依僅 `node:*`＋`yaml`，與 Comments 量測一致。
- **第 11 列守住「`'generate-redirects.ts'` 字串不被改寫」**：`generate-redirects.ts` 第 626–629 行的 `isDirectRun` 用該字串字面，mutation「replace every `.ts'`」會誤改它，測試可捕捉；這一點設計精準。
- **第 3 列構造正確**：PL-E08／PL-E10／回傳 zh-TW 文字的三態，與 `source-layout.ts` 第 131–145 行一致；mutation「pass the recorded locale」會被 range.json 缺檔情境（預設 zh-TW）抓到。
- **第 4、7 列的 lstat mutation**：`writeRedirects` 現行（`generate-redirects.ts` 第 432–439 行）確實直接 `writeFileSync` 會穿連結；加 lstat 檢查後 `stat`/`existsSync` 的 mutation 會放行連結而被捕捉。
- **第 10 列（generateRedirects 保持純淨）**：`generateRedirects`/`generateFor` 不碰 `platform/public`，把 D24 誤放進 generateFor 會讓 hook 與 committed-file guard（`redirects-generated.test.ts` 第 842–856 行）破，守門有效。
- **第 17 列「no write call」可成立**：`fs-recorder.mjs` 第 4–24 行只記寫入類，`validateSourceRecord` 讀副本雜湊不會進 `calls`，既有 `expect(calls).toEqual([])` 斷言不破。
- **第 18 列「每個模式」結構已成立**：`run.mjs` 第 107 行的 `validateSourceRecord` 在第 122 行 create/upgrade 分派之前，create、`--no-setup`、upgrade 皆經過；mutation「只在 create 時檢查」會被抓。
- **第 19 列 marker／「未被 import」可行**：`bin/create-wxl.mjs` 第 84–91 行只 import engine、不 import generator；step2 只讀雜湊。`makeBinPackage`（`bin-package.mjs`）用真 `prepareDist` 建 dist/，一旦 fixture 帶來源即含 `dist/redirects/`，marker 不觸發即證未 import；現有 bin 測試（`bin.test.mjs` 第 78–138 行）壞 engine→CW-E13 仍只一行，不會被 redirects 檢查破。
- **Note 1 正確辨識 C09 衝突**、**Note 5 的延後（create:translation→T-0086、fork:init→T-0088、hook 的 `cp` 不拒連結、hard link 對 lstat 視為一般檔）與 `tickets.md` 一致**。
- **Note 6 的 Windows junction 處理**：`platform-notes.md` 第 22–26 行與 `run-target.test.mjs` 既有 junction 案佐證 lstat 於 windows-latest 判連結；rows 4/5/7/9 於 win32 跳過連結（需權限）而保留目錄/一般檔案案，方向正確。
- **可攜性其餘面**：七檔名稱無大小寫碰撞（case-insensitive FS 安全）；副本為 strip 後純 JS，教師端 Node 22.6 可跑（strip 僅建置期需 22.13，第 11 列已標）；UTF-16 排序 key 決定性。
- **X7 對真實樹今天可過**：`platform/en/index.md` 存在，`redirectsFor('en')` 版面檢查可過（但見 C-2 開頭的 release-gating 耦合風險）。

（本票唯一未 commit 變更為 ticket 檔本身；以上均在 worktree `t0084-redirects-generator-90ab8d` 內讀取。）
