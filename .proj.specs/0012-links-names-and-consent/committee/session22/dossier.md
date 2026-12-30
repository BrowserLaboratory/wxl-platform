# Epic 0012 委員會：第二十二次會議（T-0101 的量測、test plan、Q1–Q8、新訊息字樣）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0101 的 draft PR #151（8d21657）：只有量測、test plan、反方檢查與問題檔，還沒有產品程式、測試或規格修訂。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

票 T-0101：keygen 與 `challenge:retype` 在寫入之前，若要寫的路徑或它在靶場裡的上層資料夾是連結，就拒絕、什麼都不寫；靶場外的檔案不被碰到。

## 先讀
- `.proj.tickets/0012-links-names-and-consent/T-0101-writes-stay-inside.md`
- `.proj.specs/0012-links-names-and-consent/review/measure-T-0101.md`（量測）、`review/T-0101-questions.md`（Q1–Q8、字樣草稿 WP1–WP6 與作者自己不確定的五點、自行列為已知限制的六件事）
- `docs/reviews/test-plan-T-0101.md`（★ 新規則、⛔ 會讓今天成功的指令被拒絕、✎ 改寫既有測試）與 `docs/reviews/test-plan-T-0101-challenge.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 N49–N53、D7、D8、TB1（信任邊界：誰被當成不可信、保護什麼、不保護什麼）、"Canonical strings" 裡 GI4、HK1、A0、AF5、AF8、IR1、IR2 的字樣（新字樣的參照）
- `docs/adr/0011-cannot-tell-means-refuse.md`
- `.proj.specs/0012-links-names-and-consent/committee/session21/decision-21.md`（條件 8：這張票的由來）、`session17/decision-17.md` 與 `session20/decision-20.md`（字樣由委員會定稿的先例與常見毛病）
- 程式：`scripts/challenge-keygen.ts`、`scripts/challenge-retype.ts`、`scripts/challenge-utils.ts`、`scripts/create-challenge.ts`、`package.json` 的 `build`、`dev`、`wasm:build` script、`.vitepress/config.mts`

## 要決定的事
1. **範圍與威脅模型（請先答這一題）**。量測找到票沒列的寫入：`pnpm build` 裡排在 keygen 之前的 `wasm-pack` 在 `.vitepress/wasm` 是連結時把 12 個檔案寫到外面；VitePress 在 `platform/public/` 有連結時把連結指到的內容複製進輸出（公開），在 `.vitepress/dist` 或 `.temp` 是連結時**刪掉外面那個資料夾原有的內容**。作者建議 Q1 改窄 N52、Q2 在 epic 內再開一張票。
   請依 TB1 判斷：這些路徑（`.vitepress/wasm`、`.vitepress/dist`、`.vitepress/.temp`、`platform/public`、`platform/public/challenge`）的連結，誰放得進去？放得進去的人是不是本來就能改 `package.json` 的 script、`.vitepress/config.mts` 或 `scripts/`，在建置時直接執行任意程式？「老師把別人的題目資料夾複製進來」這條路放得進哪些？據此對每一類投：**在這張票做／epic 0012 內另開票／列候選（不排進這個 epic）／明寫為不保護（TB1 的 "not protected"）**。主席第一輪的票在 副本根目錄的 `CHAIR-FIRST-VOTE.md`——這一次你可以讀它，請直接反駁或支持。
   同一個問題也請回頭套用在這張票自己的範圍：keygen 的四個寫入點與 `challenge:retype` 的兩個，各自有沒有「只憑一個題目資料夾」就能觸發的路徑？沒有的是不是也該降為候選？
2. **Q3～Q8** 各投一票（照問題檔的選項）。
3. **訊息字樣定稿**：WP1～WP6、各指令的前綴、`retype` 沿用 IR1 的那一句。逐句判斷：在它會被印出的每一個狀態下，是否只說工具知道的事、指示是否正確而且安全（老師照做不會弄丟東西）。每句投「通過」或「要改」；要改請給**完整的替換句**。特別看：WP3、WP5 的「that file is made by the range's own tools」對每一個會印這句的路徑是否成立；「Remove the link」「Move it away」會不會讓老師刪掉或搬走還要用的東西；WP6 有沒有交代「沒有寫入」；六句能不能併成更少的句子而不說錯；與 GI4、AF5、A0 的說法是否一致。作者自己不確定的五點請逐點回答。
4. **test plan 的標記列**與「不由測試涵蓋」要不要核准；自行列為已知限制的六件事逐項表態。
5. **找反例**：test plan 全過仍可能出錯的實作，至少三個最危險的。特別看：檢查與寫入之間（TB1）以外的洞；只檢查最後一段、沒有逐層往上看；檢查用 `stat`（跟著連結）而不是 `lstat`；靶場根目錄本身在連結底下被誤擋；`mkdirSync({recursive:true})` 穿過連結建資料夾；先寫了宣告才失敗（部分寫入）；多題時前面做完、後面不動；`wasm-opt`、`wasm-tools` 這些外部工具的輸出路徑；`rmSync`、`renameSync`、暫存檔；「什麼都沒寫」的證明是否用以 `lstat` 為準的快照；測試會不會讀到執行機器的設定或檔案系統特性。
6. 規格要改的地方（列號與要補的句子）。

## 請交的回覆
台灣繁體中文，Markdown，精簡。
- **第 1 題**：一張表，每一類寫入各一列：誰放得進連結、是否已能執行任意程式（證據：檔案行號）、你的票。再用兩三句話直接回應主席的立場。
- 表二：Q3～Q8、標記列、六件已知限制：票、一句理由、證據。
- 表三：WP1～WP6 等字樣：通過／要改、理由、完整替換句；作者的五點逐點回答。
- **反例**：最多六項（寫錯方式、守不住的列、要補的案例、嚴重度）。
- **規格要改的地方**。
- 最後一句：這份 test plan 可以定案／補哪幾項之後可以。

只輸出回覆本身。
