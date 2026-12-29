> 委員會第十二次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`T-0094-questions-3.md`](../../review/T-0094-questions-3.md)。

**票：新選項 A＋。** 採 A 的兩項修正，並把各語系的說明頁資料夾納入連結預檢；預檢須早於 hook／L1 對其下檔案的存在性判斷。保留保留名稱先拒絕的順序，以及 H24 對說明頁 `index.md` 型別變更的既有例外。

**理由：** 老師已經把連結 stage 進去，應在 commit 時得到指名路徑的拒絕，而不是等 CI 才知道這份內容不能建置。第十次會議要求「index 還有就驗證」，只修 `isInIndex`，卻讓題目在前面的 slug 推導消失，沒有完成這項承諾。Y88 的純路徑對照表可以原封不動，另以 index 的 `120000` 模式辨識題目資料夾層級的連結，不能把所有單層路徑都當題目。實作多了模式讀取與入口前置判斷，測試則須補真 hook 的拒絕結果、共享驗證與 L1 的不讀取保證，以及 Y88／H24 回歸，代價不能只算驗證函式的幾行。

**證據：**

- `scripts/challenge-lint-staged.ts:43–55` 的兩個比對都不接受資料夾本身；`:143–149` 在沒有 slug 時直接成功退出。相對地，`:70–74` 的 `isInIndex` 已包含宣告資料夾與各語系說明頁資料夾本身，`:99–115` 才決定是否驗證。
- `scripts/pre-commit.sh:588–598` 收集各題目樹的 `ACMRD`，另加宣告樹的 `T`，再呼叫上述入口；`:607` 呼叫的是產生器 `--staged`。
- `scripts/challenge-validate.ts:300–307` 只檢查 `challenge.yaml` **本身**是不是連結，沒有檢查 `baseDir`；宣告讀取器在 `.vitepress/challenge/declaration.ts:63–69` 直接讀檔。驗證接著掃描來源、讀 flag（`challenge-validate.ts:347、375–391`），因此最後被 git 拒絕不代表前面沒有讀過連結目標。
- L1 直接呼叫共享驗證，沒有版面檢查（`scripts/challenge-verify.ts:291–301`）；CLI 則先做版面檢查（`scripts/challenge-validate.ts:550–555`）。`.vitepress/source-layout.ts:84–92、132–138` 記錄非排除區域的連結並停止往下走，最後報 PL-E07。
- `.proj.specs/0012-links-names-and-consent/traceability.md:54` 是 D7 的不讀取承諾；`:453` 的 N33 明定 index 還有內容就驗證；覆寫表 `:372–373` 分別承接 Y89 與宣告樹型別變更。Y88 的原始對照表在 `.proj.specs/0010-primary-locale-layout/traceability.md:2436`，其中 `platform/challenge/s.md` 必須仍不產生 slug。

**反對其他選項的最強理由：** B 留下的不是單純晚一點報錯，而是第十次會議已要求納入的 index 路徑仍沒有進入驗證；C 更保留了讀取連結目標的行為。原樣的 A 雖補上主要缺口，卻未處理說明頁資料夾與入口提前判斷，因此我選 A＋。

**另外回答：**

1. **TQ9 條件 1 的判定函式已做到，整條入口尚未做到；條件 4 的字面斷言已有，但不足以證明拒絕。**  
   `isInIndex` 的比對符合條件 1，但它只有收到 slug 才會執行。現有單元測試直接傳入 `['s']`，跳過 slug 推導（`tests/challenge-lint-staged.test.ts:250–261`）；兩個資料夾換成連結的 hook 測試，也只斷言沒有 `(removed)`，沒有斷言非零結束碼或拒絕訊息（`tests/pre-commit-sh.test.ts:2131–2142`）。整次驗證被略過，同樣可能符合「沒有印 `(removed)`」。

   因此，「找出受影響題目」與「判斷它仍在 index」確實是同一承諾的前後兩半；A 的驗證修正再負責讓找到的連結安全地失敗，並同時保障 L1。這不是重做 `isInIndex`，而是補齊它前後的路徑。

2. **L1 會經過題目資料夾連結讀檔；B 對題目所述的有效宣告情境有效，但不能宣稱完整涵蓋所有邊界。**  
   **程式推論，未執行：** 當連結目標有正常 `challenge.yaml`，L1 的 `existsSync` 成立，便進入目前會讀取連結目標的共享驗證；補上資料夾預檢後，這個情境會得到 `validate failed: git`。

   不過 L1 在呼叫共享驗證前，已於 `challenge-verify.ts:294–296` 跟隨路徑判斷宣告是否存在；懸空連結或目標缺少宣告時，會先報「宣告不存在」，無法得到指名連結的結果。hook 的 `challenge-lint-staged.ts:105–110` 也可能先報 LS1。若要求一致辨識連結、連結下路徑不先被查問，就要一併調整這兩個前置判斷，並保留真正缺檔時的既有訊息。

3. **說明頁資料夾應一併處理；只補宣告資料夾仍會留下同類問題。** 以下為程式推論，假設一般名稱、其餘內容正常：

   | 入口 | 說明頁資料夾本身是連結時 |
   |---|---|
   | `challenge:validate` CLI | 版面檢查先以 PL-E07 拒絕。 |
   | 一般 `redirects:generate`，以及 build 的這個階段 | 同樣先由版面檢查拒絕（`scripts/generate-redirects.ts:483–487`）。 |
   | L1／已進入共享驗證的 hook | `existsSync` 會沿連結找到 `index.md`，其路徑被送給 git，之後仍呼叫 `checkBrief` 讀內容；git 檢查失敗沒有提前返回（`scripts/challenge-validate.ts:479–489、129–132`）。懸空連結則可能被當成缺少主語系說明頁，或直接略過翻譯。 |
   | 只有新增說明頁資料夾連結的 hook | `deriveSlugs` 可能完全漏掉；`--staged` 的 `indexTrees` 只認完整 `index.md` 路徑。若是主語系而宣告仍在，產生器會報缺少主語系說明頁；若只是新增翻譯連結、主語系與宣告都正常，則可能放行（`scripts/generate-redirects.ts:506–520、551–573、694–710`）。 |

   因此應在讀取說明頁、查問其下路徑之前，辨識並指名該資料夾連結；hook 的新增辨識只針對題目資料夾層級，不順便擴大到所有語系檔案的 `T`，以保留 H24（`tests/pre-commit-sh.test.ts:688–704`）。

**題目有沒有錯漏：** 有，「hook 漏掉的情況要兩個資料夾都換成連結才會發生」過窄，尚漏了只新增翻譯說明頁資料夾連結也可能放行的情境（程式推論，本次未重跑）。