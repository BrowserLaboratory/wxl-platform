# T-0088 第 6 階段審查原文：第 4 輪，整體，Spec

`harness-reviewer` 在 2026-12-27 對 `a6307b5..ce9f7d0` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

# T-0088 整體 Spec 面向審查：跨塊縫隙

## 範圍與前提
- 範圍：`a6307b5..ce9f7d0`（manifest：只含已 commit 的內容，工作樹與 index 都乾淨，沒有未追蹤檔）。依你的指示，records 不在範圍內。
- 我沒有 shell，所以沒跑任何測試、prose audit 或 verify-project。下面的「成立」都是讀程式碼與測試案例得出的結論；C10 與 K6 要用你那邊執行的結果為準。
- `code-review-T-0088.md` 列為「不改」的項目（V10、V12、V16、V17、Spec #3、#5、#6、塊 B #2、#3、#9、Standards F9、F18、F21、F23）沒有重報。

**總結：沒有 high，也沒有 medium。** 28 列成立，2 列存疑（C4、C9）。需要使用者決定的主要是第 2 節的 S1～S3 與 S8。

## 1. 逐列對照

| 列 | 判定 | 依據 |
|---|---|---|
| F1 | 成立 | fork-init.ts:349、:478；test:5145-5159 |
| F2 | 成立 | fork-init.ts:479-483（`JSON.stringify`）；test:5162-5184（含 ESC，也和 `LOCALES.join` 比對） |
| F3 | 成立 | 沿用既有文字；test:5186-5196 |
| F4 | 成立 | fork-init.ts:397-404，順序為 host、origin、site-name、primary-locale；test:549-558（15 種子集）、:5198 |
| F5 | 成立 | fork-init.ts:474-483，最後才驗；test:712-713 |
| F6 | 成立 | fork-init.ts:1603-1608；test:5204-5215 |
| F7 | 成立 | fork-init.ts:1203-1247；test:5218-5288（含 `__proto__`、`\u` 寫法的 key、`FF C3`、單獨一個 CR） |
| F8 | 成立 | test:5290-5324（含 sentinel 不外洩） |
| F9 | 成立 | fork-init.ts:1239、:1276；test:5327-5346（比 mtime） |
| F10 | 成立 | fork-init.ts:1160-1176、:1893；test:5348-5451（FIFO 另開子行程，深巢狀走 `could not be edited`） |
| F11 | 成立 | 讀取的條件在 fork-init.ts:1599；test:5453-5467（兩種模式） |
| F12 | 成立 | `expectRefusal` 每案都跑 dry-run（test:5129-5143）、:5636-5669 |
| F13 | 成立 | test:5671-5692（四種「已完成」狀態） |
| F14 | 成立（引擎這一半） | fork-init.ts:98、:110；test:5028-5034。create-wxl 那一半是 T-0087 的 |
| F15 | 成立 | 寫入點在 fork-init.ts:1747-1750、:1880，在 workflow 之後；test:5695-5728，三種 `--host` 都有 |
| F16 | 成立 | fork-init.ts:1990-1998；test:5815-5840（strip-types 與 tsx 都測了） |
| H1 | 成立 | fork-init.ts:1634-1660；test:5877-5891 |
| H2 | 成立 | fork-init.ts:1643-1645；test:4991、:5914-5928、:6215 |
| H3 | 成立 | test:5009、:5930-5936、:6058 |
| H4 | 成立 | test:5939-5967、:6226-6228；「有旗標時報 A7 不報 A11」見 :5956 |
| H5 | 成立 | fork-init.ts:1637-1642；test:5969-5982、:6174-6213、:6240 |
| H6 | 成立 | fork-init.ts:1618-1632；test:4972、:5987-6006 |
| H7 | 成立 | fork-init.ts:1601-1602、:1179-1183；test:6009-6056 |
| H8 | 成立 | test:6064-6087、:6230 |
| L10 | 成立 | fork-init.ts:1711-1718、:1749；test:5477-5528、:5792-5813、:5856 |
| L11 | 成立 | fork-init.ts:1712-1716；test:5531-5555（兩種紀錄狀態，並跑 dry-run） |
| L12 | 成立 | fork-init.ts:1258-1260；test:5591、:5464 |
| L13（fork:init 的案例） | 成立 | generate-redirects.ts:394-401、:409-411；test:5557-5589 |
| D6 | 成立 | 同 F1～F4、F11、F12 |
| D7 | 成立 | fork-init.ts:1187-1196；latin1 讀寫見 :1175、:1748 |
| D8 | 成立（引擎這一半） | fork-init.ts:96-110 |
| D9 | 成立 | fork-init.ts:1597-1612、:1634-1660 |
| D11 | 成立 | fork-init.ts:1993、:2000；靜態 import 沒有增加（:72-88） |
| D22 | 成立 | .claude/.agents SKILL.md:33-37、:122；upstream-config.test.mjs:404-406；兩份 skill 的 blob 相同（7d1eadc） |
| D25 | 成立 | fork-init.ts:1621-1632 |
| K5 | 成立（靠閱讀） | SKILL.md:41、:49-75、:77、:89、:109-111、:122；另見 S3～S5 |
| C2 | 成立 | README.en.md:259-266；README.md:246-253 |
| C3 | 成立 | README.en.md:270-284；README.md:257-272；另見 S1、S6 |
| C4 | 存疑 | fork 一節有拒絕句（README.en.md:350、README.md:337），指令表那一列沒有（README.en.md:82、README.md:82）；見 S7 |
| C6 | 成立 | GLOSSARY.md:370、:384、:387；翻譯骨架詞條在 :431-434 |
| C7 | 成立 | OPEN-QUESTIONS.md 新增的 2026-12-27 更新段（約 :830-836） |
| C9 | 存疑（措辭） | fork-init.ts:15、:22-44、:65-69、:1527-1540；見 S9 |
| C11 | 成立 | README.en.md:297、:300；README.md:284、:287 |

## 2. 發現

**S1｜low｜信心：中高｜K5、C3、L10 的情境脈絡**
- 位置：SKILL.md:68（兩份）、README.en.md:275 與 README.md:262（第 3 步）、pre-commit.sh:33-34、:48-50、:605-621。
- skill 說說明頁可以「先 commit」，再 commit `range.json`。照這樣做時：
  - hook 會用 index 裡**舊的** `range.json` 重新產生 `_redirects`，並把工作樹裡 fork:init 剛寫的新主語系版本蓋掉。
  - 因為補上翻譯會改變那個語系的規則，工作樹那份既不是 HEAD 的、也不是 expected 的，所以 hook 會印出 W3「replaced your version… do not edit it by hand」。
  - 等 `range.json` 進了 commit，hook 再重新產生一次，最後會收斂。
- 影響：
  - 照 skill 做的 agent 會看到一則像是錯誤的訊息，而 skill 和 README 都沒說會這樣。
  - README 只講「一起 commit」，兩份文件給的路徑不一樣。
- 沒有寫錯任何檔案。

**S2｜low｜信心：中｜L10 的情境脈絡（spec 已標「Context, not a check」）**
- 位置：fork-init.ts:1713、pre-commit.sh:613-621。
- 有未追蹤的題目或頁面資料夾時，fork:init 依工作樹寫出的 `_redirects`，commit 時會被 hook 換掉，並印出 W3「do not edit it by hand」。老師其實沒有手改。W3 會附上 `--describe-untracked` 的說明，所以能解釋原因。
- 列出來只是讓使用者知道這則訊息在這條路徑上不準。

**S3｜low｜信心：高｜K5**
- 位置：SKILL.md:70-75；fork-init.ts:1645、:1629、:1641、:1898、:1995。
- skill 的「出錯時」只涵蓋 A10 與 A11，而且 :74 說「A11……例如新主語系沒有首頁」。這只在沒帶 `--site-name` 時成立。
- 帶 `--site-name` 時，同樣的樹回報的是下列訊息，skill 都沒有對應的處理：
  - `A7: platform/<P>/index.md is missing`
  - D25 的舊版面訊息
  - `could not be read`
  - 寫入失敗：`failed to write …; run the same command again`。這種情況下有些檔案**已經寫入**，和 :75「都還沒有寫入任何檔案」的語境不同
  - F16 的載入失敗

**S4｜low｜信心：高｜K5**
- 位置：SKILL.md:132（兩份；這句話本票之前就有）。
- 那句說只有 `pnpm create:challenge` 與 hook 會重新產生 `_redirects`。現在 `fork:init --primary-locale`（fork-init.ts:1749）與 `create:translation`（create-translation.ts:199）也會，句子沒有跟上。

**S5｜low｜信心：中｜K5**
- 位置：SKILL.md:61-66。
- Step 1 的準備工作（`create:translation` 會寫入翻譯骨架並重新產生 `_redirects`）排在 Step 2 的 `--dry-run` 預覽**之前**。
- 使用者看了預覽之後放棄的話，翻譯骨架與 `_redirects` 已經改了，skill 沒有寫怎麼處理留下來的檔案。

**S6｜low｜信心：中｜C3**
- 位置：README.en.md:273、README.md:260；fork-init.ts:397-404。
- 第 2 步要老師「帶上全部原本的參數再加 `--primary-locale`」。rebrand 過的靶場，原本的參數含 `--rebrand`，照做會得到參數錯誤。
- README 這一節沒有指明 B 模式要改用下方「自己編輯 `range.json`」的做法。skill 的 :77 有寫。
- 老師若自行拿掉 `--rebrand`，就會改用 A 模式執行；workflow 不存在時會裝回 GitHub Pages workflow（README 的例外 (a)）。

**S7｜low｜信心：低（解讀問題）｜C4**
- 位置：README.en.md:82、README.md:82。
- C4 寫「both, the fork section and the command table: `--primary-locale` and that `--rebrand` refuses it」。指令表那一列提到旗標，但沒說 `--rebrand` 會拒絕它。
- 如果 C4 的意思是兩處都要寫拒絕句，這一列就還差一句。

**S8｜low｜信心：高｜F12、F6**
- 位置：fork-init.ts:1603-1608；test:5651（`dryRunAgrees('created')` 要求 dry-run 的 warnings 和真正執行時相同）。
- 帶旗標的 `--dry-run`，在沒有 `range.json` 的樹上會印出「range.json is new: commit it…」，其實什麼都沒建立。
- 這是 test plan 的 Reading 6 刻意的決定，但 code-review 紀錄裡沒有這一項。訊息在 dry-run 時與事實不符，由使用者決定要不要處理。

**S9｜low｜信心：中｜C9**
- 位置：fork-init.ts:43「No tree walk」。
- 帶 `--primary-locale` 時，`redirectsFor` 會走訪並讀取整個 `platform/`（generate-redirects.ts:409 起）。原意是「不做整樹改寫」，但字面上已經不準。

**S10｜low｜信心：中｜H5 的邊界（既有行為）**
- 位置：fork-init.ts:1639。
- 首頁的路徑上放的是 FIFO 時，`statSync` 會成功，接著 `readFileSync` 會卡住，不會結束。`range.json` 已經用 `lstat` 加 `isFile` 擋掉 FIFO，首頁沒有。
- 改之前的 `existsSync` 寫法也一樣會卡住，doc anchor 也是。只有刻意做出來的樹才會遇到。

**S11｜資訊｜信心：中**
- 舊版面的樹只帶 `--primary-locale` 時，回報 `A11: platform/public/_redirects: PL-E08…`；加上 `--site-name` 時回報 D25 的 A7。同一棵樹兩種訊息。
- 這是 spec 的設計（L11 與 B9）。只是 A11 的前綴容易讓人以為問題出在 `_redirects`。

**S12｜資訊｜信心：中｜create-wxl**
- `CREATE_WXL_COMMIT` 指向舊版面的 commit、又帶 `--site-name` 時，CW-E12 的內容從 U114 的「en 首頁缺少」變成 D25 的文字。兩種都會拒絕，只有訊息不同。

## 3. 組合推演（第 2 點）

我逐一推演了下面這些維度的組合：
- 旗標：都帶、只帶 `--primary-locale`、只帶 `--site-name`、都不帶
- `range.json`：不存在、沒有 key、記著相同值、記著另一個值、值不在清單上、A10 的各種錯誤
- 首頁：兩份都在、只有主語系的、只有翻譯的、都沒有、讀不到（含懸空連結）
- 舊版面、dry-run、三種 `--host`

結果：
- **檢查順序**：A1 → A9 → template → A2–A5 → A6 → A10 → D25 → A7 → A8 → A11 → 其他寫入 → workflow → `range.json` → `_redirects`。這和 spec 的「Order of the checks」相同（fork-init.ts:1340-1880）。
- **錯誤時不寫入**：每種 tree error 都在第一個寫入之前回傳，dry-run 的結果也一致。
- **沒有測試、而且行為不符 spec 的組合**：沒有找到。
- **沒有直接測試、但讀碼確認正確的組合**：
  - 帶旗標、帶 `--dry-run`、`--host cloudflare-pages`、workflow 是現行版本
  - 只帶 `--site-name`、`range.json` 是 FIFO：和 F10 走同一個函式
  - `--site-name` 加 `--primary-locale zh-TW`、紀錄是 `en`、`en` 首頁缺少
- **訊息不實**：只有 S1、S2、S8。

## 4. README 與 skill 的步驟對照程式（第 3 點）

照 README「之後改主語系」與 skill 的步驟走：
- `create:translation` 會在換主語系**之前**成功，換了之後會拒絕。依據是 create-translation.ts:139、:151。
- 第 2 步 fork:init 的行為和文件說的一樣。
- 說明頁漏了 stage 時，hook 會拒絕，W6a 會指名缺哪一份（pre-commit.sh:33-39、:605）。
- 補救的「改回舊主語系 → 補說明頁 → 再換一次」走得通：改回時會建立或改寫 `range.json`，沒有害處。
- 「Moving to the locale folders」的第 7 步：做完第 1～6 步再跑 fork:init，`platform/index.md` 已經搬走，不會被 D25 擋下；`en` 也有首頁，產生器會接受。

縫隙見 S1、S3～S6。

## 5. AC 狀態（第 4 點）

| AC | 狀態 |
|---|---|
| AC-4 | 引擎這一半有依據 |
| AC-7 | 有依據 |
| AC-8 | 有依據 |
| AC-9 | 有依據 |
| AC-10 | 有依據 |
| AC-15 | K5 靠閱讀判定成立（另有 S3～S5） |
| AC-16 | C2、C3、C6、C7、C11 成立；C4、C9 存疑（S7、S9）；C10 要看你執行的結果 |

不在這次要求的範圍內：
- AC-17（V3、V4）要等第 8 階段，目前還沒有依據。
- 「沒有改到 `platform/` 底下的頁面」：manifest 沒有任何 `platform/` 的檔案，成立。

## 6. 沒有要求卻做了的事；create-wxl（第 5 點）

沒有要求卻做了的事：
- skill 的 frontmatter description 加了關鍵字。
- Step 2 的驗收句改了措辭（Spec F8 的處置）。
- `main().catch`：V11 已核准。
- 引擎多匯出 `LOCALES`、`DEFAULT_PRIMARY_LOCALE`、`Locale`：F14 需要。
- 首頁的迴圈改由 `LOCALES` 產生：以後加語系時，那個語系的首頁會自動跟著改名。

都在票的 Files 範圍內，沒有超出。

create-wxl：
- `run.mjs`：`buildEngineArgv` 不會帶 `--primary-locale`（questions.mjs:111-116），所以引擎永遠不會因為少了 `redirectsFor` 而丟錯。`--site-name` 現在會讀 target 的 `range.json`；它在第 9 步由 `applyPristine` 寫好，內容一定合法，主語系那份首頁也在 archive 裡，行為不變。
- `publish.mjs`：去掉型別後的引擎只多了寫在 `main` 裡的動態 import，dist 不會執行 `main`；靜態 import 仍然只有 `node:*` 與 `yaml`，看不出對 X8、X10 有影響。
- 唯一變了的對外行為是 S12 的訊息。

## 相關檔案
- scripts/fork-init.ts
- tests/unit/scripts/fork-init.test.ts
- .claude/skills/wxl-fork-init/SKILL.md（.agents 那份內容相同）
- README.md、README.en.md、GLOSSARY.md
- scripts/pre-commit.sh、scripts/create-translation.ts、scripts/generate-redirects.ts
- create-wxl/src/run.mjs、create-wxl/src/questions.mjs、create-wxl/src/publish.mjs
