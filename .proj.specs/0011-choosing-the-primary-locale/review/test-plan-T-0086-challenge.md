# T-0086 test plan 的反方檢查（draft 1）

`harness-challenger` 在 2026-12-27 對 draft 1（base `1d873d8`）所寫的原文；唯一的改動是把本機 worktree 的絕對路徑改成相對路徑。它的行號與列號指 draft 1。文中的「家長」是派出它的 session。處置在票 T-0086 的 Comments。

---

# 對 T-0086「Test plan (stage 5)」草案 1 的對抗性審查

審查對象：`.proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md` 的「## Test plan (stage 5)」與其 Comments 量測。對照來源：同目錄 `.proj.specs/0011-choosing-the-primary-locale/traceability.md`，以及 `scripts/create-challenge.ts`、`scripts/generate-redirects.ts`、`scripts/challenge-validate.ts`、`.vitepress/source-layout.ts`、`.vitepress/primary-locale.ts`、`.vitepress/locales.ts` 與四個既有測試檔。

先講整體結論：這份 test plan 的 row×mutation 設計極為縝密，我逐一核對了表格 1–32 列與 MT1–MT36，絕大多數「coverage / Red:first / guard 可達 / 通用句範圍」都站得住。下面先列**需要家長裁決的異議**（F1–F8，含不確定者），再列**查核後成立**的項目。家長另行過濾，故不確定者我也一併列出。

---

## 異議（每項含 id / 嚴重度 / 信心 / 證據 / 可定讞的觀察）

### F1 — AC 清單「C8、V5 由 T-0088 關閉」與本票 Files／表格 row 30／Stage 8 自相矛盾
- 嚴重度 P2，信心 中。
- 證據：AC 區塊寫 `AC-16: C8 (closed by T-0088)`、`AC-17: V5 (closed by T-0088)`（檔案第 35–36 行）；但 Files 行（第 24 行）把 `CONTRIBUTE.md`、`docs/agents/challenge-pipeline.md`（正是 C8 的檔案）列為本票要改，「Shares files with」只把 README/GLOSSARY 列給 T-0088，**沒有**把 CONTRIBUTE/challenge-pipeline 列給 T-0088；表格 row 30 明文在 cycle 11 測 C8（兩檔都要 `git grep` 到 `create:translation`）；Stage 8 區塊（第 186–191 行）又詳列 V5 的執行步驟與 `review/stage8-T-0086.md` 記錄檔。亦即 C8 的檔案本票獨有、V5 在本票實際跑。
- 風險：若「closed by T-0088」被字面執行，C8（CONTRIBUTE/challenge-pipeline 的指令說明）與 V5 可能在兩票之間被漏做或重做。
- 可定讞觀察：確認 T-0088 的 Files 是否含 `CONTRIBUTE.md`／`docs/agents/challenge-pipeline.md`、是否重跑 V5；若否，AC 行應改為「C8（closed here）」「V5（closed here，AC-17 整體於 T-0088 勾選）」之類，與 Files／row 30／Stage 8 一致。

### F2 — Question 1 的選項擺得不夠完整（第三種處理與「順序」未納入）
- 嚴重度 P2，信心 中。
- 證據：Comments「問題 1」只給 A（任何寫入前的 fs 錯誤 → 狀態 1，印 `Error: <fs 訊息>`，與理由 4 同寫法）與 B（不處理，照 create:challenge 讓錯誤丟出）。
- 兩點未被公平呈現：(a) 沒有「以專屬訊息點名該說明頁」這第三選項（與理由 7「沒有主語系說明頁」平行，但這裡是「有檔但讀不到」）；(b) 讀不到主語系說明頁的錯誤實際上在**理由 9（checkBrief 的 readFileSync）或複製位元組時**才浮現，位於理由 5/6/7/8 之後，但選項 A 用「和理由 4 同一種寫法」描述，暗示它在很前面——理由順序未交代，會與 row 22（T2）凍結的 1→9 順序互動。另外，create:challenge 現況對「讀不到 range.json」其實已是狀態 1（`readPrimaryLocale` 把 fs 錯包成 PL‑E02 `SiteLayoutError`，見 `primary-locale.ts:48–67`、`create-challenge.ts:347–358`），所以「B＝照 create:challenge 現在做法讓錯誤直接丟出」只對「讀不到既有說明頁」成立、對 range.json 並不成立——B 的描述略為失準。
- 可定讞觀察：請使用者在三個維度上回答：要不要專屬訊息；新案例落在理由順序的哪一格；以及是否接受「只有讀既有說明頁才會 raw throw」這個與 create:challenge 不完全對稱的事實。

### F3 — 多個 guard mutation 預設了尚未寫出的實作結構（reason 8 的 lstat 與 mkdir 可互相遮蔽）
- 嚴重度 P2，信心 中低。
- 證據：reason 8 的 canonical 條件（traceability 第 261 行）是「by `lstat`, or appears before the folder is created」。但 row 17 的全部案例（資料夾含 index.md／空資料夾／該路徑是一般檔）其實**也**會被「對 leaf 做非遞迴（排他）mkdir → EEXIST → reason 8」抓到；換言之沒有任何一列強制「必須先有 lstat 預檢」。於是 MT28「only ENOENT accepted from the lstat of reason 8」只在「實作確實用 lstat 偵測 reason 8」時才可套用；若實作者改採「僅靠排他 mkdir EEXIST」這個同樣正確的結構，MT28 會變成不可套用（reason 8 路徑裡沒有 lstat），其配對的 row 23 兩個真實案例改由 MT27 把關。seam `run(argv,{…,mkdir?,writeFile?})` 把「骨架只有一次 mkdir＋一次 writeFile」固定住，確實讓 MT21/MT22 可套用，但並未固定「reason 8 以 lstat 偵測」。
- 可定讞觀察：實作完成後，確認 (a) row 23 的兩個真實案例（`platform/<L>/challenge` 為檔、`platform/<L>` 為檔）落在狀態 3 而非 reason 8；(b) MT27、MT28 在實際程式上各自能翻紅，且不是其中一個被另一條檢查遮蔽而存活。若採排他‑mkdir‑only 結構，需補一條「移除 lstat 預檢」的 mutation 或改寫 MT28。

### F4 — row 1「the new paths are the folder and index.md only」與 row 4 接上 writeRedirects 後 `_redirects` 會變動，語意需界定為「created‑only」
- 嚴重度 P2，信心 低（很可能成立，但措辭有歧義）。
- 證據：create-challenge-run.test.ts 的對應成功案例用 `changedPaths(...)`，而且**明確把 `platform/public/_redirects` 算進變更集**（該檔第 232–234、262、275–277 行）。本 plan row 1 卻說「new paths = 資料夾與 index.md only」。cycle 1 在 row 4 接上 writeRedirects 後，狀態 0 一定會改寫（fixture：「`_redirects` holds sentinel bytes, so any regeneration shows」），若 row 1 沿用 create-challenge 的 `changedPaths`（含修改），最終全套件跑時 row 1 會因 `_redirects` 進入變更集而翻紅——同一套件內的既有列翻紅。
- 只有在 row 1 的「new paths」嚴格解為「新建立（created）的路徑」（以 lstat 快照比對新增條目、`_redirects` 因預先 seed 而只算 modified、不算 new）時才成立。全 plan 的「new paths」用法（row 3、row 17/18）確實偏向 created‑only，NW 也以 lstat 為準，故我判斷作者是此意、能成立；但措辭與 create-challenge 的 `changedPaths` 先例不同，易被實作者照抄先例而出錯。
- 可定讞觀察：確認 row 1/3 的輔助函式是「只比對新建立的條目」而非「changed（含 modified）」。

### F5 — 表格對既有測試的歸類有兩處不精確（不影響「須保持綠」結論，但引用與事實不符）
- 嚴重度 P2，信心 中高。
- 證據：
  - 「Unedited」表把 `tests/unit/workflows/toolchain-parity.test.ts` 歸為「read the READMEs, CONTRIBUTE.md and package.json」。實讀該檔：它讀的是 `.github/workflows/*.yml`、`.github/actions/install-binaryen/action.yml`，以及 READMEs 與兩個 fork-init skill（`toolchain-parity.test.ts:20–21,165–171`），**不讀 CONTRIBUTE.md，也不讀 package.json**。其對 README 的斷言只針對 `cargo install wasm-pack` 行，與加 `create:translation` 無關，故「須保持綠」結論仍成立。
  - 同格把 `upstream-guard.test.ts` 與 toolchain-parity 併述「read … package.json」；upstream-guard 確實讀 package.json（逐行查上游 slug），toolchain-parity 不讀。
- 可定讞觀察：把 toolchain-parity 的「為何可能翻紅」改寫為「讀 READMEs 的 wasm-pack 安裝行」。

### F6 — 「None is rewritten」的證據 grep 比結論窄；真正的風險點（複製 scripts/ 整包的測試）未逐一證明無副作用
- 嚴重度 P2，信心 中低。
- 證據：plan 用 `git grep -nE "readdirSync\(.*scripts"` 證明無既有測試列舉 scripts/；我跨全庫重跑此 regex，確認無命中（結論成立）。但真正會「把新檔帶進去」的是 `cpSync(scripts/)` 整包複製的測試：`tests/challenge-validate.test.ts:865`、`tests/challenge-analyze.test.ts:598`、`tests/unit/scripts/challenge-keygen.test.ts:849,1332`、`tests/unit/site/range-collection.test.ts:22`。這些測試我確認都只是「複製整包後執行某一支特定 script」，不對 scripts/ 目錄清單或檔案數做斷言，故新增 `create-translation.ts` 安全；但 plan 僅以較窄的 `readdirSync` grep 代言「整包複製安全」，兩者不是同一回事。
- 另：我額外查核 `tests/unit/scripts/fork-init.test.ts:3648 expect(pkg.scripts).toEqual(raw.scripts)` 用的是**合成** manifest（第 3635–3648 行），非根 package.json；確認加 `create:translation` 到根 scripts **不會**翻紅（無測試釘住根 scripts 集合）。這點 plan 未明說，但結論與 plan 一致。
- 可定讞觀察：plan 可把證據改為「整包複製 scripts/ 的四個測試只執行單一 script、不斷言目錄清單」，比 `readdirSync` grep 更貼題。

### F7 — GLOSSARY 新條目「翻譯骨架」的放置是硬約束，plan 只點名「四個條目」中的 cutEntry，漏提第二處 cutEntry
- 嚴重度 P2，信心 中。
- 證據：`create-wxl/test/upstream-config.test.mjs` 讀 GLOSSARY 兩次：第 407 行的 `cutEntry` 切 上游/設定紀錄/開發模組/原廠靶場 四條；**第 289 行另有**一段把「setup record（設定紀錄）」條目切到下一個 term 行（U5/U10 測 `_新造詞_` 是否被移除）。plan 的「Unedited」只說「cuts four GLOSSARY entries … the new entry goes after 說明頁, away from the four」，未點名第 289 行這段。只要「翻譯骨架」確實插在 說明頁 之後、且不落在 設定紀錄 條目與其下一 term 行之間，兩處 cutEntry 都不會把新條目吃進去——但這是放置約束，應明寫以免實作者把新條目插在設定紀錄後面而誤觸第 289 行的斷言。
- 另一相依：glossary.test.ts 的 corpus 只含 README.md（zh）等（`glossary.test.ts:159,175–184`），**不含 README.en.md**；故「翻譯骨架」必須出現在 **README.md**（row 29 已載明「using 翻譯骨架 in README.md」），corpus 規則才會綠。這點 plan 正確，附帶確認成立。
- 可定讞觀察：在 plan 標明新條目插入點相對於「設定紀錄」條目與第 289 行 cutEntry 範圍的位置。

### F8 — Stage 8 指令名 `pnpm docs:build` 與本票他處 `pnpm build`／`pnpm docs:preview` 不一致（未查到該 script）
- 嚴重度 P2，信心 低。
- 證據：Stage 8 記錄要求「`pnpm docs:build` failing on `./missing.md`」（第 191 行、V5 第 530 行），但 V1/本票他處用 `pnpm build`、`pnpm docs:preview`。我未核對 `package.json` 是否存在 `docs:build` script（超出 stage‑5 表格範圍，故僅低信心提示）。
- 可定讞觀察：確認根 `package.json` 是否有 `docs:build`；若無，改成實際用來觸發相對連結建置失敗的指令名。

---

## 查核後「成立」的項目（對抗後仍站得住）

- **T1–T13、C8、V5、L13 的 coverage 完整**：我逐項把 Area T 矩陣（T1–T13）列出的每個輸入對到表格列——T1→rows 9–20（含 both P、`--name=`/`--locale=`、index.md 為目錄、無 platform/、CRLF/BOM/空 frontmatter/多 key/`----`/尾空白），T2→row 22（八對鄰接，涵蓋 T2 的 2‑3、5‑6、7‑8），T3→rows 17–18，T4→rows 1–3，T5→row 6(a)–(k)（涵蓋矩陣八種並多出 i/j/k），T6→row 4，T7→row 7，T8→row 25，T9→rows 23–24，T10→row 5，T11→row 27，T12→rows 14+16，T13→row 8；C8→row 30，V5→Stage 8，L13 的 create:translation 部分→row 26。**未發現缺漏的輸入**。
- **位元組複製的骨架規則被牢牢釘住**：MT5（以 UTF‑8 文字讀寫）、MT6（fence 以字元計卻用在位元組）分別被 row 6(f)/(h)/(i) 的非 ASCII 與 `0xFF` 位元組案例翻紅，等於強制實作必須以 Buffer 處理與位元組定位 fence。這是「錯誤實作能全綠」最可能的破口，但已被堵住。
- **插入點「第一個 `\n---\n`」vs「最後一個」**：MT7（取最後一條 `---`）被 row 6(g)（內文含 `---` 行）翻紅，與 `challenge-validate.ts:58–62` 的 `parseMd` 非貪婪 regex 一致（closing fence 取第一個）。
- **「加一個 LF」分支**：MT8/MT9/MT10/MT11 分別對應 rest 以 LF 起始、rest 空、尾端 LF、起始多空行，各有 row 6 案例配對，分支齊備。
- **MT3（先重生再寫骨架）**：被 row 4「`/en/c/001` 必須指向 `/en/challenge/sample/`」翻紅，與 `generate-redirects.ts:354–366` 的 `has(locale)` 重導邏輯一致（翻譯寫入前 `has('en')=false` 會指回主語系頁）。
- **狀態 2 的 D24 路徑**：row 26/MT34 成立——`writeRedirects`（`generate-redirects.ts:460–468`）會先 `refuseLinkedTarget`（第 394–402 行、既在程式庫中），而 `generateRedirects` 不會；MT34 繞過 `writeRedirects` 直寫即會穿過連結，被「連結 target 不變」斷言翻紅。create-challenge-run.test.ts 的 L13 區塊（第 507–559 行）已證此機制在用，狀態 2 先例一致。
- **狀態 3 不清理、下一輪 reason 8（D17）**：MT30（寫入失敗就刪資料夾）、MT31（寫入失敗後仍重生 `_redirects`）、MT32（第四行提前印）、MT33（重生失敗就刪骨架）各與 rows 23–26 正確配對。
- **race 的兩條 mutation 可達**：row 18(a) 明確斷言「writeFile is not called」——這條額外斷言正是 MT21（leaf 改 `recursive:true`）翻紅的關鍵（否則若注入檔剛好叫 index.md，僅看狀態時 MT21 可能存活）；row 18(b) 的 wx 旗標由 MT22 翻紅。作者對此有意識。
- **reason 7 用 P 而非 L**：T12 的 `--locale zh-TW`（P=en、僅有 zh-TW 說明頁）要求乾淨的 reason 7 而非讀主語系頁 ENOENT 爆掉（row 16「first: ENOENT or EISDIR thrown」），等於逼出「reason 7 檢查 `platform/<P>/…/index.md`」。
- **MT19（版面檢查固定用 zh-TW）**：被 row 12 的 PL‑E10 with P=en 翻紅，與 `source-layout.ts:131–145`、`create-challenge.ts:349` 傳入實際 primary 的做法一致。
- **MT25 與 Files 修正（匯出 checkBrief）**：成立——`validateChallenge`（`challenge-validate.ts:162–179`）在宣告壞掉時於檢查說明頁前就 return，結果裡沒有 `brief (L)`，故 reason 9 必須直接呼叫 `checkBrief`（第 124–149 行）而非 `validateChallenge`；row 21 翻紅 MT25。匯出 `checkBrief` 為純增量，「Unedited」表已把 `challenge-validate.test.ts` 列為鄰居並載明「gains an export」。
- **Comments 量測與程式一致**：我逐一重算 `parseMd`／`parseYamlStrict`／`checkBrief` 對 CRLF、BOM、空檔、`---`緊接`---`、`---`空行`---`（→ `title must be a non-empty string`，因空 YAML 文件 `toJS()` 得 null → `validateChallengeBrief({})` 丟此訊息）、多一個 `number` key 的訊息，全部與 Comments（第 256 行）相符；`----`/`--- `/CRLF 收尾 fence「靠理由 9 後半擋」亦與 regex 行為一致（`\n---\n?` 會在 `----` 內匹配到 `---` 而把第 4 個 `-` 留到 body，使 fence 行不是剛好 `---`）。
- **NW 的通用句與 helper 安全**：convention 明述 NW 以 lstat、不跟隨連結（避免 helper 在 dangling／指向資料夾的連結上自爆）、第二次快照前還原權限——對照 create-challenge-run.test.ts 的 PL‑E02（mode 000，第 321–344 行）與 L13 連結案例（第 510–558 行）先例一致。作者亦**自行點名** 18(b) 不滿足 D18「nothing written」（本輪這個 run 的空資料夾會留下，依 D17 視為 reason 8）、以及 Windows／check‑and‑write 間插入連結／hard link／大小寫衝突不涵蓋——這些通用句的過寬處已被「Limits」主動標示，未發現漏網的過寬通用句。
- **既有測試不被改寫**：我查了所有讀 GLOSSARY／CONTRIBUTE／challenge-pipeline／README 的測試（`upstream-config.test.mjs`、`release-docs.test.mjs`、`glossary.test.ts`、`sentence-map.test.ts`、`fork-init.test.ts`、`upstream-guard.test.ts`、`toolchain-parity.test.ts`）。sentence-map 的 E1/Z1 只點名 create:challenge 與 hook（`sentence-map.test.ts:18–20`），本票不動該句即安全；release-docs 讀的是 CONTRIBUTE 的「Maintainer Setup」段，與本票改的「Adding a new challenge」段不同；fork-init/upstream-guard 讀的 CONTRIBUTE 是合成內容。**除 F7 的放置約束外，未發現會翻紅而未列入的既有測試。**
- **row 28 fixture 可行**：`challenge-validate.test.ts:855–886` 的先例會 `cpSync` package.json/scripts/.vitepress 並 `symlinkSync(node_modules)`，故 `yaml` 等相依可解；create:translation 走 full‑mode `writeRedirects`，不觸 git（`indexPaths`/`--staged` 才用 git，匯入時不執行），符合 convention「No case starts git, pnpm or a network request」。MT35（不設離開碼）、MT36（root 取自 cwd）可達。

---

需要時可再深入任一列。以上 F1–F8 由家長過濾；我對 F1、F5、F7 信心較高，F2、F3 其次，F4、F6、F8 較低。
