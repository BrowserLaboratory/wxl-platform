# T-0088 第 6 階段審查原文：第 2 輪，塊 B，Standards

`harness-reviewer` 在 2026-12-27 對 `0361ed8..7edf513` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

## Standards 審查：`scripts/fork-init.ts` 與 `tests/unit/scripts/fork-init.test.ts`（base 0361ed8 → HEAD 7edf513）

**範圍：** 依 manifest，只審已 commit 的變更，working tree 與 index 都是乾淨的，沒有未追蹤的檔案。依指示略過檔頭第 1–58 行與文件。我沒有執行任何測試，以下結論都來自讀程式碼與 Node 的行為。

最需要先處理的是 V1：EACCES 測試在 umask 002 的機器上會假紅。

---

### 一、違規（規則、既有慣例、註解是否屬實、測試是否斷言到它宣稱的事）

**V1：EACCES 測試把資料夾權限還原成 0o755，不是原本的權限；在 umask 002 的機器上會假紅**
- 位置：`tests/unit/scripts/fork-init.test.ts:6200-6213`
- 違反：本段開頭自己定的規則（`:5025-5026`「Ranges run this file too, so nothing below may hold only in upstream's own tree」），以及 platform-notes 的跨平台精神。
- 證據：`before = treeState(root)` 在 `chmodSync(folder, 0o000)` 之前取，而 `treeState` 會記下資料夾的 mode（`:5099` 的 `${stat.mode.toString(8)} ...`，`:5110` 資料夾也算）。`finally` 裡寫死 `chmodSync(folder, 0o755)`，最後 `expect(treeState(root)).toEqual(before)`。
- 影響：資料夾是 `mkdirSync({recursive:true})` 建的，權限是 0o777 去掉 umask。umask 022（macOS、GitHub runner）時剛好是 0o755，所以會綠。umask 002（不少 Linux 桌面、devcontainer 是這個預設）時原本是 0o775，還原後不一樣，就會在老師的靶場或機器上紅掉。root 與 Windows 已被 `NO_MODES` 略過，但 umask 這條路沒有擋。
- 改法方向：在 chmod 之前先記下 `statSync(folder).mode`，`finally` 再還原成它。
- 信心：中高。嚴重度：**medium**

**V2：新加的註解和程式不符**
- 位置：`tests/unit/scripts/fork-init.test.ts:6200`
- 原文：`// Listed, not searched: `treeState` still sees the names, and `rmSync` gets its mode back.`
- 證據：
  - 「Listed, not searched」指的是可以列目錄、不能進入的狀態（例如 0o644），但程式用的是 `0o000`，連列目錄都不行。
  - 「gets its mode back」也不對：還原的是寫死的 0o755，不是原本的 mode（見 V1）。
  - 測試名稱 `may not be searched` 有同樣的問題。
- 影響：讀者會誤解權限的設定與還原方式。
- 信心：中。嚴重度：low-medium

**V3：既有註解因這次變更變成假話**
- 位置：`scripts/fork-init.ts:1535-1540`
- 原文：「A read failure other than "the file does not exist" ... is NOT caught here (T2): it throws, uncaught ... — same as every other anchor file's read failure, which this ticket leaves untouched.」
- 證據：A7 的首頁也是 anchor file，這次改成在 `:1615-1620` 接住讀取失敗，回傳 `A7: ... could not be read (<code>)`。所以「every other anchor file」不再成立。spec 的「Overridden contracts」也明列 0004 T2 對首頁已被推翻。
- 影響：讀者會以為首頁讀不到時也是未接住的例外。
- 信心：高。嚴重度：low-medium

**V4：既有註解對 T2 的描述不再完整**
- 位置：`scripts/fork-init.ts:1522-1525`
- 原文：「T2 governs only "the file does not exist", never any other read failure.」
- 證據：同 V3，首頁是 D9 與 H5 的例外，但這段沒提。
- 影響：同 V3，程度較輕，因為前半句「not one of this function's own checks」嚴格說仍成立。
- 信心：中。嚴重度：low

**V5：既有註解沒有反映 A10 也會因 `--site-name` 而被讀**
- 位置：`scripts/fork-init.ts:1515-1516`
- 原文：「and, only with --primary-locale, A10 (`range.json`) and A11」
- 證據：現在 `--site-name`（沒給 `--primary-locale`）也會讀 `range.json`，並可能回 A10 的 tree error（`:1584-1587`）。如果把這句讀成「寫入的檔案」，它仍然成立；但讀成「這個模式牽涉哪些 anchor」，就漏了。
- 影響：讀者對 anchor mode 會碰哪些檔案的印象不完整。
- 信心：中。嚴重度：low

**V6：`expectUnreadable` 的正規式排除了 spec 允許的 `unknown`，與旁邊的註解矛盾**
- 位置：`tests/unit/scripts/fork-init.test.ts:6184-6185`
- 證據：註解寫「Which code the system gives is its own business.」，但正規式是 `\\([A-Z]+\\)$`。spec 與程式（`:1619` 的 `?? 'unknown'`）都允許 `unknown`。
- 影響：哪個平台拿不到 code 時會假紅；註解的立場也和斷言不一致。
- 信心：中（實際上很少發生）。嚴重度：low

**V7：測試名稱宣稱「not read」，但斷言只能證明「沒有拒絕、沒有寫入」**
- 位置：`tests/unit/scripts/fork-init.test.ts:6085-6100`（`H8: neither flag: range.json is not read`）
- 證據：斷言只有 exit 0，以及 `range.json` 的 mode、mtime、bytes 沒變。如果實作讀了檔卻忽略錯誤，這個測試也會綠。
- 影響：測試宣稱的比實際驗證的多。H8 本來只要求「the run succeeds」，所以不算漏測，是名稱說過頭。
- 信心：中。嚴重度：low

**V8：`H7: inside __proto__ is no record` 標錯列，也驗證不到它想驗證的事**
- 位置：`tests/unit/scripts/fork-init.test.ts:6079-6083`
- 證據：
  - H7 這一列是「unusable range.json → A10 tree error」，這個案例卻是成功路徑。
  - `JSON.parse` 產生的 `__proto__` 是自身屬性，不會改原型。所以不論實作用 `Object.hasOwn` 還是直接 `value.primaryLocale`，結果都一樣，這個案例分不出來。
- 影響：對 traceability 的對應會造成誤導；它只擋得住遞迴搜尋這種寫法。
- 信心：中。嚴重度：low

**V9：GLOSSARY 用詞不一致**
- 位置：`tests/unit/scripts/fork-init.test.ts:6005-6029`（`OLD_LAYOUT`、`refusesOldLayout`，以及 `order: the old layout ...`）、`scripts/fork-init.ts:892`、`:1604`
- 違反：AGENTS.md「Read [GLOSSARY.md] before naming anything」。
- 證據：GLOSSARY 的詞條是 **legacy layout（舊版面）**（`GLOSSARY.md:445`），引擎常數也叫 `LEGACY_HOME_REL`。但測試與 `:1604` 的註解用「old layout」，`:892` 用「the layout before the locale folders」。spec D25 自己也用「old layout」。
- 影響：同一個概念有三種說法。使用者看到的錯誤訊息沒有用到這兩個詞，所以不受影響。
- 信心：中。嚴重度：low

**V10：未改動的既有測試，前提已經悄悄改變**
- 位置：`tests/unit/scripts/fork-init.test.ts:4470-4477`（`error: a missing platform/zh-TW/index.md (T9) ...`）
- 證據：這個案例現在會失敗，只是因為 zh-TW 是預設主語系、而且 fixture 沒有 `range.json`（D9）。測試名稱與「(T9)」都沒有反映這件事。
- 影響：以後改預設主語系，或 fixture 加上 `range.json`，它就會意外翻轉；讀者也看不出它其實是 H4 的一種。
- 信心：中。嚴重度：low

**V11：改寫後的「只有一頁壞掉」測試，驗不到「已收集的寫入不會被寫出」**
- 位置：`tests/unit/scripts/fork-init.test.ts:1901-1910`
- 證據：改成讓 `platform/en/index.md` 壞掉。由於 `LOCALES` 是 en 排在前面，en 一出錯就直接 return，zh-TW 根本沒進 `homeWrites`。改寫前（`rmSync` en）也有同樣的弱點，但這次改寫原本可以改成讓 zh-TW 壞掉，這樣就能驗到「en 已排入寫入卻沒寫出」。`A7_CASES` 的 zh-TW 那一輪其實已經涵蓋這條路。
- 影響：這個測試的名稱宣稱的事，只有一部分是它自己驗證到的。
- 信心：中。嚴重度：low

**V12：「讀不到」的案例沒有比照 `expectRefusal` 驗 dry run 與整個結果**
- 位置：`tests/unit/scripts/fork-init.test.ts:6180-6214`
- 證據：`expectRefusal`（`:5129`）會驗整個結果（含 sensitiveKeys、residualFiles、residualHits），並且兩種模式都跑（F12：dry run 給出同樣的錯誤）。`expectUnreadable` 與 EACCES 測試只驗 `changedFiles` 與 `warnings`（EACCES 那個連這兩個都沒驗），也都沒跑 `--dry-run`。
- 影響：H5 的「could not be read」在 dry run 下的行為沒有被驗證。
- 信心：高。嚴重度：low

**V13：舊版面檢查用 `lstat`、首頁用 `stat`，兩者語意不同卻沒有說明**
- 位置：`scripts/fork-init.ts:1605` 對照 `:1616-1617`
- 證據：懸空連結在 `platform/index.md` 算「存在」，會被拒絕（測試 `:6023` 也這樣定）；在 `platform/<L>/index.md` 卻算「不存在」。首頁那邊有註解說明為什麼用 `stat`，舊版面這邊沒有說明為什麼用 `lstat`。spec 的 H6 也沒列懸空連結這個案例。
- 影響：日後有人「統一」成同一種寫法時，可能在不知情下改掉行為。
- 信心：中。嚴重度：low

**V14：以紀錄決定主語系的案例，沒有斷言 `range.json` 沒被動到**
- 位置：`tests/unit/scripts/fork-init.test.ts:5876-5914`（H1）、`skips` 的 by record 案例（`:5917` 起）
- 證據：F11 要求不給旗標時 `range.json` 的 bytes 與 mtime 都不變。目前只有 CLI 的 U145 改寫版（`:5002-5004`）驗了，H1、H2、H3 的引擎案例都沒檢查 `changedFiles` 不含 `range.json`。
- 影響：測試涵蓋有缺口。這比較偏完整性面向，因為和本次變更直接相關所以一併列出。
- 信心：中。嚴重度：low

**V15：`recordedPrimaryLocale` 的 docstring 沒寫它會丟例外**
- 位置：`scripts/fork-init.ts:1164-1169`
- 證據：說明只有「the default when it has no such key」，沒提到值不在清單上時會丟 `RangeJsonError`。
- 影響：小，不過呼叫端要靠 `:1871` 的 catch 才知道錯誤怎麼回傳。
- 信心：高。嚴重度：low

**V16（僅供紀錄，spec 已同意）：只給 `--site-name` 時，`range.json` 讀不到會是未接住的例外**
- 位置：`scripts/fork-init.ts:1151`
- 證據：`readFileSync` 遇到 EACCES 時沒有接住，現在只給 `--site-name` 也會走到這裡，而以前這種執行根本不讀這個檔。spec 第 63 行明說「not caught」。
- 影響：這是新出現的崩潰路徑，但符合 spec。
- 信心：高。嚴重度：low

---

### 二、Smell（判斷題，依 smell-baseline，不算違規）

**S1：Duplicated Code**
- 五個 H1 測試（`tests/unit/scripts/fork-init.test.ts:5876-5914`）只差 fixture 與 argv，主體完全相同。
- 三個 H5「translation's page is broken」測試（`:5990-6003`）也一樣。
- 同一段的 `skips`、`needsHome`、`refusesRecord` 都已經改用 helper，這兩組卻沒有，寫法不一致。
- 影響：日後改斷言時要改很多處。低。

**S2：Mysterious Name**
- `tests/unit/scripts/fork-init.test.ts:5002` 的 `const inBoth = (rel: string) => snapshotTree(root).find(...)`。
- 名稱聽起來像「兩個快照裡都有」，實際上回傳的是執行後快照裡的那一筆。
- 影響：可讀性差。低。

**S3：Duplicated Code（重複的斷言）**
- `tests/unit/scripts/fork-init.test.ts:5003` 用快照比對 `range.json`（bytes 加 mtime），`:5004` 又用 `readFileSync(...).toBe(rangeJsonBody)` 再比一次 bytes。
- `:6212` 的 `expect(statSync(folder).mtime).toEqual(mtime)` 也和 `:6213` 的 `treeState` 比對重複，因為 `treeState` 已含資料夾的 mtimeMs。
- 影響：雜訊。低。

**S4：Duplicated Code（字串與路徑重複）**
- D25 的錯誤訊息在 `tests/unit/scripts/fork-init.test.ts:4981-4983`（CLI 的 U114）以字面值寫一次，`:6005` 的 `OLD_LAYOUT` 又寫一次。
- 首頁路徑在引擎的 `homeRel`、測試的 `homeOf`（`:5870` 附近）與既有的 `A7_HOME_FILES`（`:1885`）各有一份。引擎的常數沒有 export，測試另外寫一份可以理解。
- H6 的 'alone' 與 'with the zh-TW page' 也和 CLI 的 U114 兩個案例重複（只是跑在不同的 surface 上）。
- 影響：訊息改字時要記得改兩處。低。

**S5：效率（不是 Fowler smell，順帶一提）**
- `tests/unit/scripts/fork-init.test.ts:6096-6097` 在迴圈裡每一筆都重跑一次 `treeState(root)`，整棵樹會被走 O(n) 次。
- 影響：測試變慢。很低。

---

### 三、查過、沒有問題的地方（供交叉比對）

- **型別剝除：** 新程式只用了 `as`、型別註記與箭頭函式，沒有 enum 或 parameter property，打包時剝除型別沒有問題。
- **錯誤碼：** platform-notes 規定不要預期特定 OS 的錯誤碼。EACCES 測試在 Windows 上被 `NO_MODES` 略過；資料夾的案例用正規式比對，沒有寫死錯誤碼。
- **Windows 與大小寫：** 連結類的測試都在 Windows 上略過；沒有只差大小寫的路徑。
- **fixture 來源：** fixture 全部是合成的（`writeFixture` 與 `writeCliFixture` 只複製引擎原始碼），不會吃到靶場本身的 `range.json` 或首頁。
- **改寫的既有案例：**
  - U114：從 `toContain` 改成完整比對 stderr，比原本更嚴。
  - U145、U152：依 spec 的覆寫改成成功路徑。stdout 不含另一頁、該頁沒有被建立、`range.json` 沒變或不存在，這些都有斷言。
  - A7 的兩個案例：把「缺頁」移到 H2–H4，原本由 `assertNothingWritten` 驗的「沒有留下 tmp 檔」，`expectRefusal` 的 `treeState` 也涵蓋得到。
  - 結論：除了 V11 這個本來就存在的弱點，沒有看到比原本少驗證的東西。
- **README 指向：** 錯誤訊息指向的 README 段落「Moving to the locale folders」存在（`README.en.md:276`）。

### 相關檔案
- scripts/fork-init.ts
- tests/unit/scripts/fork-init.test.ts
- GLOSSARY.md
- docs/agents/platform-notes.md
