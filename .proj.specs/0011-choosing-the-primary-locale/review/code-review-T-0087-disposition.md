# T-0087 第 6 階段：處置

Standards 18 項（4 項 medium、14 項 low）與 4 項氣味；Spec 12 項，全部是 low。沒有 high。

## Spec 審查重派的經過

第一次派出的 Spec 審查被安全機制中止，錯誤是 `[reasoning_extraction]`（看起來像要求 Claude 交出內部推理），Request ID `req_011CiRi2Rnw14rC5X8cfyLhx`。停下回報後，master 決定：先檢查指示與材料，再用全新的審查者重派一次，只重試這一次。

檢查方式是在給審查者的指示、它會讀的檔案（票檔、兩份 traceability、spec、`AGENTS.md`、`CLAUDE.md`、三份 `docs/agents/`、審查者的角色檔、存下來的兩份 diff、`review/` 裡本票的檔案）搜尋與思考過程、逐步推理、context、session 紀錄有關的中英文字句。**沒有找到**這類要求，也沒有整段貼進去的 agent 對話紀錄。觸發的原因不明。唯一調整的是材料：第一次讓審查者讀整份票檔，Comments 裡有轉述其他 session 的段落與 challenger 的處置；第二次只給 diff、要對照的 spec 列與 test plan，指示只要求每一項發現附證據、判定與最小修法。第二次完成了。

## Standards

| # | 處置 | 說明 |
|---|---|---|
| ST-1 | 修正 | (a)(d) 紀錄補上 commit；(b) 新增 `base-check-T-0087.py`，可以重跑；(c) 逐案例的 runner 與它的步驟檔沒有 commit，紅燈紀錄本身無法重現，只有每個循環的 commit 與 (b) 可以核對。這一點照實寫在紀錄裡 |
| ST-2 | 修正 | 三項其實都跑過，沒有寫下來；票檔「Stage 6 review」補上指令與結果 |
| ST-3 | 修正 | 是筆誤，15 個檔案。重跑後是 137 紅、429 綠 |
| ST-4 | 修正 | `write-scope` 只算一次；改寫的既有測試共 26 個 |
| ST-5 | 修正 | Files 補上 `helpers/create-run.mjs`、`helpers/bin-package.mjs`、`helpers/git-home.mjs` |
| ST-6、SP-11 | 保留，記下偏離 | 既有的「(every flag given)」改成帶六個參數，名稱才屬實；它另外驗證下載的先後與引擎 argv，所以沒有用 W18 取代它。涵蓋只多不少 |
| ST-7、SP-3、SP-4 | 修正 | 四處註解 |
| ST-8、SP-1 | 修正，先紅 | 只把 A 到 Z 轉成小寫。用假的語系清單（含 `ko`）與 U+212A 測試；補 MW42 |
| ST-9、SP-7 | 修正 | 改用 `recordText` 的字面值 |
| ST-10 | 不改 | 計畫刻意如此；內容由 T-0084 的測試負責，本票驗的是用對語系、寫對地方 |
| ST-11 | 修正 | `createRun` 改成有人要才走訪資料夾；跑真 git 的兩處改用關掉背景維護的 `HOME`（`makeQuietGitHome`） |
| ST-12 | 修正 | 會載入產生器的幾組測試逾時改成 30 秒 |
| ST-13 | 修正 | 比對整份 stderr |
| ST-14 | 部分修正 | 逾時或沒有報告時印 `NO RESULT` 並算失敗；檔頭寫明只能在 POSIX 上跑、用的是 index。同時複製三份是用 clone，不佔實際空間 |
| ST-15 | 不改 | 紀錄已照實寫明 |
| ST-16 | 修正 | Context 寫明已確認 |
| ST-17、SP-2 | 修正 | 註解改寫 |
| ST-18 | 部分修正 | 折行程式的三處；README 的段落本來就不折行 |
| SM-1 | 部分修正 | W8、W9、L3、W16 改成表格；`REQUIRED` 只留一份。其餘各案的斷言不同，維持分開 |
| SM-2 | 修正 | create-wxl 的函式改名 `writeShortLinks` |
| SM-3 | 不改 | D8 寫的是「create-wxl's existing copy gains the default」，票的 Files 也是 `layout-move.mjs` |
| SM-4 | 不改 | 一處是非互動、一處是互動的起點；`askField` 的分支只多一個 |

## Spec

| # | 處置 | 說明 |
|---|---|---|
| SP-5 | 不成立 | 0010 U135 要求的是「從舊版面的上游版本升級而搬家、而且還沒有記主語系的靶場，會記成英文」（0010 `traceability.md:2648`），這一句原樣還在。「其他情況的主語系由老師自己記進去」不在 U135 裡（`grep -rn` 整個 `.proj.specs/0010*` 的規格檔沒有），所以不需要勘誤 |
| SP-6 | 修正 | 兩份 README 改成「必要的參數」／「the required flags」 |
| SP-8、SP-9、SP-10 | 補案例 | 三個都是一加上就綠，屬於已有 mutation 的行為 |
| SP-12 | 修正 | 註解改寫，找不到那一行時回傳空的清單 |
| 其餘 | 見上表 | SP-1、SP-2、SP-3、SP-4、SP-7、SP-11 與 Standards 的項目重複 |
