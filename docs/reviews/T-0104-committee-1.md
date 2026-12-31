# T-0104 委員會決議（第一次：test plan 與字樣）

日期：2026-12-31。委員：主席、opus（實測，用假的 agent）、astra、sol。審的版本：`c1a6dd8`。這張票還剩一次委員會（PR）。D21 不改。

## 一、題目

| 題 | 決議 | 票 |
|---|---|---|
| Q1 | A，失敗時附一句說明（第三節 T9） | 四票；astra、sol 要求改 M2 的文字，採 |
| Q2 | A | 四票 |
| Q3 | A，行數改成**前 40、後 40** | 四票；行數採 opus 的實測：前 60 後 20 在測試先印 200 行 `console.log` 時，Error、Expected、Received 都看不到；astra 反對去顏色碼，不採 |
| Q4 | A，文件寫明終端機、`--json` 和讀輸出的 agent 對話都可能留下 flag | 四票 |
| Q5 E1、E2 | **都不收**，合成一張維護票另外開 | E1：astra、sol 反對，opus 贊成，主席原本贊成、改為反對；E2：四票反對 |
| Q6 | A，M6 加例外 | 主席、opus、astra；sol 反對 |
| Q7 | A | 四票 |

**Q5 主席改票的理由**：E1、E2 都在 L4 的 runner，不在 M1～M6；一般流程 L1 會先擋，B7、B8 的新理由經由 `challenge:verify --blind` 時很少出現；直接跑 `challenge:verify:blind` 看得到。所以這張票完成後，經由 `--blind` 失敗時仍然看不到原因。

**Q6 不採 sol 的理由**：L1 與 hook 收的 flag，盲解卻判答錯，正是這張票要修的事。只有「失敗變通過」，沒有「通過變失敗」。

**票的文字要改**
- M2：`the exploit spec that wxl-create writes has no pattern of its own: it compares the response with the trimmed content of the declared flag file, so it takes whatever FLAG_VALUE_SHAPE takes. The template reaches the challenge.`
- M6 加上：`Exceptions: L4 reads the declared flag file (B5) and trims its content (B9), and the rows marked ⛔.` R1 的說明改成「例外以外的大寫案例，各層結果不變」
- 給使用者的「做完之後」：`flag 不會再因為寫成小寫，卡在解題測試或盲解；盲解會讀題目宣告的 flag 檔；解題測試失敗時會印出輸出，太長時省略中間。flag 檔前後的空白和換行，盲解不再計較，所以有些以前失敗的題目會通過。另外有幾種少見的寫法，單獨跑盲解時以前會過、以後不會過（列在 test plan）。學生看不到差別。`

## 二、⛔ 要給使用者看的（取代草稿的那一節）

> 有幾種題目，跳過前面幾關、單獨跑盲解時，以前會過，以後會失敗或沒有結論：
>
> 1. flag 的大括號裡有空白或 `{`，例如 `FLAG{with blank}`。
> 2. flag 檔或它所在的資料夾是捷徑（symbolic link）；或檔名的大小寫不對，例如檔案叫 `Flag.txt`，而題目要的是 `flag.txt`。
> 3. 題目的 `challenge.yaml` 不見或壞掉；或裡面的 `flag` 寫錯，指到不存在或不能用的檔案，例如寫成 `/flag.txt` 或 `src/flag.txt`。
> 4. 宣告了別的 flag 檔，又留著內容不同的舊 `flag.txt`，而盲解交出的是舊的那一個。這本來就是錯的答案。
>
> 前三種現在就過不了一般的檢查。
>
> 另外，以後用 wxl-create 出新題時，解題測試要拿到這一題的 flag 才算過；只拿到格式像 flag 的別的字串，不算。
>
> 更新不會改到或刪掉老師的任何檔案。以前出好的題目，解題測試也不會被改。
>
> 解題測試失敗時，現在會印出輸出，裡面可能有 flag；終端機紀錄、`--json` 和讀輸出的 agent 對話都可能留下它。

這幾列（B2、B6、B7、B8、S1）**等主席轉來使用者的答覆才做**；其他列可以先做。

## 三、字樣定稿

| # | 定稿 |
|---|---|
| T1 | `playwright exit <n>:`；沒有結束碼（例如被訊號終止）時 `playwright ended without an exit status:`。下一行起是輸出，stdout 在前、stderr 在後，畫面上每行前面有 `  \| ` |
| T2 | `playwright exit <n>, with no output to show`；`playwright ended without an exit status, with no output to show` |
| T3 | 每一邊最多 80 行來源輸出（省略說明、標記與跳脫另計）：超過時留前 40、後 40 行，中間一行 `… (<n> lines left out)`。一行最多 300 個字元（依 code point 切），行尾 `… (<n> more characters)` |
| T4 | `extracted flag does not match the value in the challenge's flag file` |
| T5 | 照草稿：`Flag file not found: <絕對路徑>`；被規則拒絕時用 AF1～AF8 原文 |
| T6 | 照草稿的兩句，另加 `challenge.yaml is not a YAML mapping`；`openedFileFault` 有回傳句子時用它的原文；一般檔案讀不出來時用 `Cannot read file: <絕對路徑>`。都是既有句子，實作時逐字沿用現有的函式；對不上就停下來問 |
| T7 | 照草稿：由 `String(FLAG_VALUE_SHAPE)` 產生；給了 `flagRegex` 時用那個字串 |
| T8 Step 5 表 | `{{FLAG_FILE}}`：`the path under src/ that flag in challenge.yaml names; flag.txt when it names none` |
| T8 Verification | ``asserts that the response body contains the content of the flag file (`toContain(FLAG)`), trimmed.`` 後面接：``When the page changes how the flag is written (HTML, JSON, URL, base64), decode the body before that assertion; do not replace it with a pattern: `.flag{color:red}` in a style sheet matches one. `__wxlDispatch` does not follow a redirect and drops a `Cookie` header: request the `location` yourself, and send cookies as `X-Wxlsh-Cookie`.`` |
| T8 Step 6 | `match FLAG_REGEX` 改成 `check that the response holds the content of the flag file`；最後一句的 `flag.txt` 改成 `the flag file` |
| T9（新增） | 範本：`expect(body, 'the body does not hold the flag as the flag file has it; if the page encodes the flag, this spec has to decode the body first').toContain(FLAG)` |

中文版同義；兩棵樹相同。

## 四、test plan：核准，照下面改

- 刪 E1、E2。共 **22 列**：★11、✎5、⛔5（S1 加 ⛔）。
- **B7** 加：`/flag.txt` 與 `src/flag.txt` 的宣告、而 `src/flag.txt` 還在且答對；`src` 本身是連結。
- **B8** 的「不是 mapping」要包含 `[]`：`parseYamlStrict` 會收它，`declaredFiles` 接著落到預設檔名（astra 讀碼），所以要補既有的 mapping 判斷；不加別的 schema 檢查。
- **B11** 的 `byte-match` 斷言改成 T4 整句；兩棵樹的文件有寫到 `byte-match` 的地方一起改。
- **L1** 加沒有結束碼的一例。**L3** 改成「100 行印 40＋1＋40 行」，並加：前 200 行是測試自己印的、原因在最後 40 行內時看得到。
- **L5** 說明：gate 不在 `reason` 加標記，子行程自己印的 `  | ` 照留。
- **S1** 加：範本用 T9 的句子與 `toContain(FLAG)`。
- **第 8 階段** 第 1 項加對照：同一支照範本寫的測試，把攻擊拿掉就失敗。第 3 項的題目在 Browser 面板開一次，因為 L3 走 `__wxlDispatch`，過了不代表畫面能解（工程規則 4）。
- 規格註記加上 Q3 的例外（去顏色碼、省略行數）。
- 第 8 階段第 2 項的「多個 agent 有一個失敗」拿掉（那是 E2）。
- 順序照原稿，拿掉 E1、E2；⛔ 五列與使用者的答覆見第二節。

**記為已知限制**：HTML、JSON、URL、base64 編碼過的 flag 要由測試自己解碼；回應很長時，即使前 40 後 40 行也可能看不到原因；`wxl-verify` 規定 L3 失敗時改題目程式、不改測試，所以編碼造成的失敗可能引出錯的修正建議，T9 的句子就是為了這件事，套用前仍要使用者回 `apply`。

**候選票（不在這張做）**：`create:challenge` 的骨架在 `/` 就印出 flag，不攻擊也會過 L3（opus 讀碼）。

## 五、不採的意見

| 意見 | 理由 |
|---|---|
| astra：不去顏色碼 | 實測一般失敗的 stdout 有 30 個 ESC，設環境變數關不掉，轉述之後都是 `\u001b[31m` 這種雜訊；規格加註 |
| sol：T3、T7 的其他寫法；astra：T5～T7 的說明 | 意思相同 |
| sol：B9 改成「CRLF 仍失敗」 | 見 Q6 |
| astra：S1 用單元測試跑跳脫與 CSS 的案例 | 量測第 5 節已用真的 Playwright 量過比對方式；範本本身由第 8 階段證明。經過解碼才成功的情形沒有驗證，寫進「不由測試涵蓋」 |
| sol：⛔ 第 4 點併入「宣告無效」 | 宣告無效時答對也沒有結論，和第 4 點（答錯）不同；寫進第 3 點 |

## 六、逐句比對

合併稿由 astra 逐句比對，提出十項，都採（文字有縮短）。採納後的句子由主席再讀過一次，沒有再送委員。
