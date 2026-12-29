# Epic 0012 委員會：第二十次會議（T-0099 的 test plan、TQ17–TQ24、新訊息字樣）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0099 的 draft PR #147（b7f481f）：只有 test plan、量測、反方檢查與問題檔，還沒有產品程式或測試。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

票 T-0099：題目宣告的 `app` 與 `flag` 只能是題目自己 `src/` 底下的一般檔案；驗證、內容分析與 keygen 共用一條規則，在讀取之前拒絕並說明原因；驗證不讀連結後面的東西、不會卡住。

## 先讀
- `.proj.tickets/0012-links-names-and-consent/T-0099-app-and-flag-stay-inside.md`
- `docs/reviews/test-plan-T-0099.md`（要定案的 test plan，含「不由測試涵蓋」）與 `docs/reviews/test-plan-T-0099-challenge.md`
- `.proj.specs/0012-links-names-and-consent/review/T-0099-questions.md`（TQ17–TQ24，含訊息字樣 AF1–AF8、IR1、IR2 的全文與各自的觸發條件）、`review/measure-T-0099.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 N45、N49–N51、D7、D21、D152（若在別的 spec 請搜尋）、GI4、TB1、N33、"source files"、"Canonical strings"
- `docs/adr/0011-cannot-tell-means-refuse.md`
- 程式：`scripts/challenge-validate.ts`、`challenge-analyze.ts`、`challenge-keygen.ts`、`challenge-utils.ts`、`challenge-verify.ts`、`challenge-lint-staged.ts`、`.vitepress/challenge/config.ts`、`.vitepress/challenge/declaration.ts`
- 先前決議：`.proj.specs/0012-links-names-and-consent/committee/session13/decision-13.md`（V4、V11、V12）、`session14/decision-14.md`（TQ13、TQ14）、`session18/decision-18.md`（Q5a、Q5c）、`session17/decision-17.md`（新訊息由委員會定稿）

## 要決定的事
1. **TQ17～TQ24** 各投一票（照問題檔的選項）。TQ21 請特別看：只暫存一個新的上層連結、沒有任何題目檔時，commit 會成功，和 N50 的字面不合；補就得改 `scripts/pre-commit.sh`（T-0095 正在改、T-0100 之後還要改）。選項：接受為已知限制／在這張票改／交給 T-0100。
2. **訊息字樣定稿**：AF1～AF8、IR1、IR2 逐句判斷——在它會被印出的每一個狀態下，是否只說工具知道的事、指示是否正確而且安全。每句投「通過」或「要改」；要改請給**完整的替換句**（委員會這次就定稿，作者照抄）。特別看：AF3「names no file」與既有的「找不到檔案」怎麼分；AF7 在 NFC／NFD 或其他正規化差異時會不會被印出來而說錯；AF8、IR2 的「Check its permissions」在錯誤碼不是權限問題（例如 `ELOOP`、`ENAMETOOLONG`、`EIO`）時是否說得太多；路徑、值的跳脫（plain form）有沒有寫明。
3. **test plan 的標記列**要不要核准：★ 新規則、⛔ 會讓既有題目被拒絕、✎ 改寫既有測試，以及「不由測試涵蓋」。
4. **找反例**：這份 test plan 全部通過時仍可能出錯的實作，至少三個最危險的（寫錯方式、守不住的列、要補的案例、嚴重度）。特別看：
   - 三個入口真的共用同一個函式，還是各寫一份（一份漏改就不一致）；keygen 的 `[skip]`（模組比輸入新就不檢查）會不會讓被拒絕的題目照樣用舊的產物；
   - 「在 `src/` 底下」的判定：`startsWith`、`..` 開頭的檔名（`..foo.py`）、`./`、重複的 `/`、結尾的 `/`、空字串、`.`、Windows 的磁碟代號與 UNC、`C:foo`；
   - 檢查與打開之間換檔（TB1）；先 `lstat` 再開檔時 FIFO 的時限；
   - 大小寫的比對在分大小寫與不分大小寫的檔案系統上各是什麼結果，測試會不會只在 macOS 通過；
   - 測試會不會讀到執行機器的設定或檔案系統特性（這個 epic 已經六次被抓到）；
   - L1「把連結檢查往上多看兩層」會不會把靶場根目錄本身是連結（老師把靶場放在連結的資料夾裡）也擋掉。
5. 規格要改的地方（列號與要補的句子），以及有沒有超出這張票範圍、應該移走的東西。

## 請交的回覆
台灣繁體中文，Markdown，精簡。
- 表一：TQ17～TQ24 與「標記列」各一列：**票**、一句理由、證據（檔案行號；推論請標明）。
- 表二：AF1～AF8、IR1、IR2 各一列：**通過／要改**、理由、要改時的完整替換句。
- **反例**：最多六項。
- **規格要改的地方**。
- 最後一句：這份 test plan 可以定案／補哪幾項之後可以。

只輸出回覆本身。
