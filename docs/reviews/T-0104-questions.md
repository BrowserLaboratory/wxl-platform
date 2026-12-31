# T-0104：要決定的題目

事實都在 [`measure-T-0104.md`](measure-T-0104.md)。沒有一題要改 D21。

**決議**（2026-12-31，[`T-0104-committee-1.md`](T-0104-committee-1.md)）：Q1 A（加失敗說明 T9）、Q2 A、Q3 A 但改成前 40 後 40 行、Q4 A、Q5 都不收而另開維護票、Q6 A、Q7 A。下面各題保留送審時的原文。

## Q1. 解題測試用什麼確認拿到 flag？

**事實**：`^…$` 連大寫也不過，因為題目回傳整頁 HTML。去掉錨點、不分大小寫時，頁面裡的 CSS `.flag{color:red}` 會讓沒有解題的測試通過。

| 選項 | 代價 |
|---|---|
| **A（建議）** 測試讀宣告的 flag 檔，確認回應含有那個值：`expect(body).toContain(FLAG)` | flag 含 `&`、`<`、`>`、引號而頁面做 HTML 跳脫時，要先還原再比；skill 要寫這一句。換 flag 檔名時，測試裡的路徑要跟著改 |
| B 去錨點的式子 `/(FLAG\|CTF)\{[^{}\s]+\}/i` | 上面的誤判；又多一份規則的副本，以後可能再走樣 |
| C 只加 `i`、留錨點 | 回傳 HTML 的題目全部失敗，等於沒修 |
| D 式子與精確比對都要過 | 跳脫的問題還在，又多一份規則的副本 |

**對 A 最強的反對**：flag 含特殊字元、頁面又做跳脫時，成功的解題會被判失敗。建議仍是 A，因為這種錯第一次跑就看得到，而且 L3 會印出兩個值；B 的誤判不會有人發現。

A 不含任何格式規則，所以不會和 D21 的唯一規則分歧；`selected-excerpts.spec.ts` 已經這樣讀 flag 檔。M2 的文字寫「式子要收 `FLAG_VALUE_SHAPE` 收的」；A 以「沒有式子」滿足它，這是一種讀法，所以請委員會確認。

## Q2. 範本連不到題目，要在這張票修嗎？

**事實**：範本的 `fetch` 拿到網站外殼。只修式子，照抄範本的小寫題目仍然失敗，票的「Deliverable」達不到。

| 選項 | 代價 |
|---|---|
| **A（建議）** 一起修：改用既有題目的 `__wxlDispatch`，並等執行環境就緒 | 兩棵樹的範本各改約 15 行。草稿已用真的 Playwright 試過 GET、POST、大寫、小寫 |
| B 只改式子，範本另外開票 | 第 8 階段「agent 出一題小寫題目」能不能過，要看 agent 會不會自己繞開範本 |

**對 A 最強的反對**：範本連不到題目和大小寫無關，是另一個錯。

## Q3. L3 失敗時印出多少 Playwright 的輸出？

**建議 A**，四點一起：

1. stdout 在前、stderr 在後，空的略過。只印 stdout 不夠：伺服器起不來時，原因在 stderr。
2. 每一邊最多 80 行：前 60 行、後 20 行，中間寫明省略幾行；一行最多 300 個字元。
3. 去掉顏色碼（`node:util` 的 `stripVTControlCharacters`）。設環境變數沒有用，不去掉的話每一行都是 `\u001b[31m`。
4. 子行程的輸出上限從 1 MiB 提高到 64 MiB，否則大的回應只會得到 `ENOBUFS`。

`--json` 的 `reason` 是同一段文字，沒有 `  | ` 標記；仍是一份 JSON。原型實測：一般失敗 32 行；1.7 MB 的輸出縮成 82 行（標題 1、前 60、省略 1、後 20）、約 3,100 個字元。

| 其他選項 | 代價 |
|---|---|
| B 全部印出 | 一頁 1.7 MB 的回應會洗掉畫面，也會塞滿 wxl-verify 那個 agent 的 context |
| C 只印最後幾行（現在 stderr 的做法） | 最後幾行是 `1 failed` 與檔名，看不到期望值與實際值 |

第 3 點和 ADR-0012 的關係：它說寫進 JSON 的值保留原字元。顏色碼是 Playwright 加的排版，不是值，但規格的「relayed text」說每一行只跳脫，沒有說可以刪，所以這是新的讀法，要在規格加註。單獨的 ESC 與方向字元不會被去掉，照舊跳脫。

## Q4. 印出來的內容可能含 flag，要不要遮掉？

**事實**：量測第 4 節的表。上游的 CI 不執行 `challenge:verify`，而它執行的 `pnpm test:challenges` 今天失敗時就會印出同樣的內容。

| 選項 | 代價 |
|---|---|
| **A（建議）** 不遮；文件寫一句「失敗的輸出可能含 flag」 | 老師自己的 CI 若把輸出送到 repository 以外，flag 會跟著出去 |
| B 用 `redactFlags` 換成 `FLAG{REDACTED}` | 這張票要讓人看出的正是「頁面有 `flag{…}`、式子只收大寫」；換掉之後看起來像是大寫 flag 沒有比中，會誤導 |
| C 終端機不遮，只遮 `--json` | 兩種輸出說的不一樣；`--json` 在 L4 本來就帶著 flag |

**對 A 最強的反對**：`wxl-verify` 的 agent 會讀到這段輸出，私有靶場的 flag 因此進到模型的對話。那個 agent 本來就在同一個 checkout 裡工作，讀得到 `flag.txt`。

## Q5. L4 失敗也看不到原因，要一起修嗎？

**事實**：`challenge:verify --blind` 只印 `blind exit 1` 或 `see run.log`（那個檔已刪）。照文件的寫法跑多個 agent 時，只要有一個失敗，結果就變成「沒有結論」（2），不是「失敗」（1），也沒有報告。原因是 pnpm 在最後多印一行。

| 選項 | 代價 |
|---|---|
| **A（建議）** 一起修：單一 agent 時從 stdout 找出 `failed-blind:`／`inconclusive-blind:` 那一行；多個 agent 時找能解析的 JSON 行，不是固定取最後一行 | 超出 M1～M6，要在票上加 M7。多 agent 失敗時結束碼從 2 變成 1，兩者都不是成功 |
| B 另外開維護票 | 票給使用者的說明寫「失敗時看得到原因」，盲解這一關就做不到 |

**對 A 最強的反對**：這兩個錯和大小寫無關，修它等於替票加需求。沒有新的規則：`wxl-crosscheck/reference/runtime-cli.md` 已寫明任何一個 agent 失敗，結果就是失敗、結束碼 1。

## Q6. flag 檔尾是 CRLF 或前後有空白時，盲解怎麼比？

**事實**：L1 與 hook 用 `.trim()` 所以通過，L4 只去掉一個 LF 所以失敗，大寫也一樣。

| 選項 | 代價 |
|---|---|
| **A（建議）** 和 L1 一樣用 `.trim()` | 大寫 flag 在這種寫法下從失敗變成通過，和 M6「結果和今天相同」的字面不合，票要加一句例外 |
| B 維持只去掉一個 LF | hook 收、盲解不收的情形還留著一種 |

## Q7. 直接跑盲解時，`challenge.yaml` 不見或壞掉怎麼辦？

**事實**：盲解現在不看宣告，所以照跑。M3 之後要先讀它。一般流程裡 L1 已經擋下，只有 `--layers L4` 或 `challenge:verify:blind` 會遇到。

| 選項 | 代價 |
|---|---|
| **A（建議）** 沒有結論（2），說明原因，不啟動 agent | 以前會過的，現在不會（⛔，已列給使用者） |
| B 當成沒有宣告，用 `flag.txt` | 可能拿錯檔案當標準答案，正是 C-14 的問題 |

## 給使用者看的幾行（⛔，定稿）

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

第 1 種的檢查 v3.1.0 與 v4.0.0 就有（讀那兩個 tag 的 `scripts/challenge-validate.ts`）。

## 字樣（定稿）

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
