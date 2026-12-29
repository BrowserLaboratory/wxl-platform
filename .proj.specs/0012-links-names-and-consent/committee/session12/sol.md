> 委員會第十二次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`T-0094-questions-3.md`](../../review/T-0094-questions-3.md)。

**票：新選項 A＋。** 採 A 的兩項修補，並在驗證函式讀檔前檢查各語系說明頁資料夾是否為連結；L1 也須在檔案存在檢查前辨識懸空的題目資料夾連結。保留名稱 `dist` 仍應只回報 `name`。

**理由：**兩個資料夾都換成連結時，老師的 commit 已實測通過，直到 CI 才被拒絕；只新增非主要語系的說明頁資料夾連結，也可能漏過 hook（程式碼推論）。第十次決議要求 index 仍有題目就進驗證，因此應依 index 的 `120000` 模式辨識單層連結，同時保留 0010 Y88 對一般平面檔案的 `deriveSlugs` 結果。代價是取得 index 模式、補上讀檔前的檢查，以及 hook、L1 與連結目標防讀的測試。

**證據：**

- Hook 將 staged 路徑交給驗證器，但 `deriveSlugs` 不認資料夾本身，沒有 slug 就直接結束；`isInIndex` 對**已知 slug**則已涵蓋資料夾本身：`scripts/pre-commit.sh:588–599`；`scripts/challenge-lint-staged.ts:43–53,70–74,99–115,143–149`。現有雙連結測試只斷言沒有印 `(removed)`，未斷言拒絕：`tests/pre-commit-sh.test.ts:2131–2143`。
- 驗證器目前只預檢 `challenge.yaml` 自己；之後會讀宣告、經說明頁資料夾讀取 `index.md`，即使 `git` 檢查失敗仍繼續檢查說明頁。L1 先做 `existsSync` 才委派驗證：`scripts/challenge-validate.ts:129–133,279–307,479–490`；`.vitepress/challenge/declaration.ts:63–69`；`scripts/challenge-verify.ts:291–301`。
- CLI 驗證與一般 redirects 產生會先做版面檢查，對一般名稱的資料夾連結回報 PL-E07；hook 的 `--staged` 產生流程沒有這一步，且只從 index 的 `challenge.yaml`／`index.md` 認題目：`scripts/challenge-validate.ts:550–555`；`.vitepress/source-layout.ts:84–91,132–140`；`scripts/generate-redirects.ts:483–486,505–530,694–710`。
- D7 要求不經連結讀檔，N33 要求 index 有題目便驗證；現行覆寫表改的是 0010 Y89，Y88 的平面檔案負例仍須保留：`.proj.specs/0012-links-names-and-consent/traceability.md:54,214,372,453`；`.proj.specs/0010-primary-locale-layout/traceability.md:2436–2437`；`.proj.specs/0012-links-names-and-consent/committee/session10/decision-10.md:19–22`。

**反對其他選項的最強理由：**原 A 即使讓 hook 辨識說明頁資料夾連結，驗證器仍可能經它讀取外部 `index.md`。B 留下第十次決議與 N33 已要求處理的漏驗；C 另保留經題目資料夾連結讀取外部檔案的問題。

**另外回答：**

1. TQ9 條件 1 的路徑集合已寫進 `isInIndex`，但兩筆裸資料夾連結推不出 slug，該函式根本不會被呼叫。條件 4 的「不印 `(removed)`」字面上可由**完全沒有驗證輸出**達成，實質上沒有做到「index 有題目就驗證」；A 正是補齊 slug 選取與後續 index 判斷的兩半。
2. **推論：**題目資料夾連結指向有效題目時，L1 會進驗證函式並讀取連結外的宣告；B 的函式修補可擋住這一種。若連結懸空，L1 的 `existsSync` 先回傳「找不到 `challenge.yaml`」，不會進函式，也不會以 GI4 指名連結，所以 B 單獨不足以涵蓋 L1 的完整回報。
3. 一般名稱的說明頁資料夾連結，`challenge:validate` 與一般 `redirects:generate` 會先以 PL-E07 拒絕；L1 目前可能讀取其外部 `index.md`。**推論：**hook 對主要語系連結可能由缺少主要說明頁的檢查拒絕；若只新增非主要語系連結，而宣告與主要說明頁正常，hook 及 `--staged` 產生器可能將它略過。因此應一併處理說明頁資料夾連結，並為單獨新增的情況補拒絕測試。

**題目有沒有錯漏：**有：「hook 漏掉須兩個資料夾都換成連結」說得過窄，且原 A 未防止驗證器經說明頁資料夾連結讀檔；這兩點是程式碼推論，未另行實測。