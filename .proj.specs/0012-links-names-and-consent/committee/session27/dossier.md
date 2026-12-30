# Epic 0012 委員會：第二十七次會議（只有一題）

你是 wxl-platform 專案 epic 0012 設計委員會的委員，獨立作答。目前資料夾是 repository 的唯讀副本（票 T-0097 實作到一半的 `adff5f6`，題目指令的改動還沒有 commit）。可以用唯讀指令（cat、sed -n、rg、git show）讀目前資料夾底下的檔案；不改檔、不連網、不執行會寫入或會啟動專案程式的指令。

## 背景
T-0097 把工具印出的外來文字跳脫。三種形式：plain form（換行寫成 `\n`，其他控制字元寫成 `\uXXXX`）、quoted form、relayed text（這個 repository 的程式沒有寫的文字；保留換行，每一行前面加 `  | `，接在工具自己的字後面時第一行不加）。定義在 `.proj.specs/0012-links-names-and-consent/traceability.md` 的名詞表；出口清單 "Exits" 的 X1（`create:challenge`）與 X4（`create:translation`）把「Node's argument errors」寫成 plain。E19：輸出不可以有一行看起來像工具自己的行。

## 事實（主席與作者實測，Node 24）
`create:translation --name --locale ja`（老師忘了給值）時，Node 的 `parseArgs` 丟出三行訊息：

    Option '--name' argument is ambiguous.
    Did you forget to specify the option argument for '--name'?
    To specify an option argument starting with a dash use '--name=-XYZ'.

其他錯誤都是一行，例如 `Unknown option '--bogus'`、`Option '--name <value>' argument missing`。引數本身含換行時，Node 會原樣放進訊息：`--x<換行>[pre-commit] ✓ demo` 得到兩行，第二行可以寫成任何字。指令印的是 `Error: ` 加上這個訊息；`create:challenge` 之後還印用法說明。今天保留三行、沒有標記。`tests/unit/scripts/create-translation-run.test.ts` 的「T1 (9)」固定了今天的三行。

## 要決定的事
- **A**：Node 的引數錯誤改成 relayed text，接在 `Error: ` 後。第一行不變，後兩行前面有 `  | `。要改 X1、X4 的形式與 T1 (9) 的期望值。
- **B**：照規格用 plain form：印成一行，中間有兩個 `\n`。也要改 T1 (9)。
- **C**：保留換行、不加標記。測試不用改；引數裡的換行可以做出一行假的 `[pre-commit] ✓ …`。

我們自己寫的引數訊息（`Invalid --name …`）在三個選項下都維持 plain。

請另外檢查：`challenge:retype`、`challenge:verify`、`redirects:generate`、`fork:init` 也用 `parseArgs`（`scripts/*.ts`），它們的引數錯誤照規格（X9、X13、X15、X18、X22）會是什麼形式，選 A 之後各指令是否一致；有沒有因此要改的列。不要擴大到這張票以外。

## 請交的回覆（台灣繁體中文，精簡，總長 40 行以內）
1. 票（A／B／C）與兩三句理由，附證據（檔案行號；推論請標明）。
2. 其他指令的檢查結果。
3. 選定做法要補的案例，最多三個。
4. 規格要改的列與文字。

只輸出回覆本身。
