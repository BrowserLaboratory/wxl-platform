# 量測：各出口現在印什麼、放大集合會影響什麼（T-0097，第 5 階段之前）

日期：2026-12-30。基準 `d179364`，macOS（APFS）、bash 3.2.57、git 2.54.0、Node 24.22.3（Unicode 17.0）、yaml 2.9.0、pnpm 10.28.0。全部在暫存資料夾的拋棄式複本上做，產品程式與測試沒有改動。第 1、2 節可用 [`measure-T-0097.py`](measure-T-0097.py) 重跑（73 個指令，約一分鐘）；第 4～6 節的原型沒有留下。

放進去的值是 `U+001B ]0;x U+0007 U+009B U+202E U+2028`。「原樣」指輸出的位元組裡有這些碼位。

**沒有量**：Linux 與 Windows；VitePress 建置時印的（X16、X17，讀碼）；L3、L4 的真實子行程；X25 真的印出 git 的訊息；真的 `wasm-opt`。

## 1. 每個出口（實測，除非標明）

| 出口 | 現在 |
|---|---|
| X1 `create:challenge` 的 `--name`、`--backend`、不認得的選項 | 原樣 |
| X3 `create:translation` 的 `--name`、`--locale` | `JSON.stringify`：C0 跳脫；U+009B、U+202E、U+2028 原樣 |
| X4 同上，不認得的選項 | 原樣 |
| X5 `challenge:validate`：題目名稱、`backend`、`app`、`flag`、`tools`、說明頁的鍵、多出來的檔名 | 原樣；`number` 同 X3；`name` 那一項 C0、C1 跳脫，U+202E、U+2028 原樣 |
| X7 `challenge:analyze`：標題、難度、分類、標籤、檔名、`App file not found` 的路徑 | 原樣；Problems 與 Hints 已是 plain form，用今天的集合 |
| X8 hook 的 `✓`、`✗`、`⊘ <slug>` | 原樣（讀碼；`challenge-lint-staged.ts:127,200,211`） |
| X9 `challenge:verify`：名稱、`--layers`、`--agents`、L1 與 L3 理由裡的路徑、L2 `analyze errors:` 裡的值 | 原樣 |
| X11 `--json` | `JSON.stringify`：U+009B、U+202E、U+2028 原樣，在 JSON 字串裡 |
| X12 `challenge:verify:blind` 的名稱與理由 | 原樣 |
| X13 `challenge:retype`：名稱、路徑、`--backend`、`--tags`、`--category` | 原樣 |
| X14 keygen：`[done]`、`[skip]`、`wasmModule:`、`[<slug>] PL-E14: …`、`not found: <path>` | 原樣；`refuseChallenge` 的 `[<slug>] ` 已是 plain form |
| X15 產生器的 slug 行 | C0、C1 跳脫；U+202E、U+2028 原樣 |
| X18 `fork:init`：六種參數錯誤 | 同 X3。B 模式的「Runtime-sensitive keys」與「still contain」兩份檔名清單**原樣**；A0、動作清單、FL1 用今天的 plain form |
| X21 HK4 | 原樣（第 5 節） |
| X22 沒接住的錯誤 | 原樣，見第 3 節 |

**轉送的行沒有標記（E19，實測）。** `challenge.yaml` 或說明頁寫一行 `[pre-commit] ✓ demo: a: b`，`challenge:validate`、`challenge:analyze`、`create:translation` 都把它從行首原樣印出來。hook 走的是同一段訊息（讀碼）。

## 2. YAML 套件自己印的東西

| 檔案 | 指令 | 現在 |
|---|---|---|
| `challenge.yaml` 有不認得的標籤，或以集合當鍵 | `redirects:generate` | stderr 有 `(node:…) [TAG_RESOLVE_FAILED] YAMLWarning: …`、**引用的那一整行**，以及 `Warning: Keys with collection values …`；結束碼 0 |
| 已下架的舊頁與舊宣告，同上 | `create:challenge` | 同上，每個檔案各印一次；引用的那一行含 U+202E 時原樣印出 |
| 說明頁以集合當鍵 | `challenge:analyze` | `Warning: Keys with collection values …`；結束碼 0 |
| 同樣的檔案 | `challenge:validate`、`challenge:keygen`、`challenge:retype`、`create:translation` | 沒有自己印的行 |

`logLevel` 的行為（`parse`、`parseDocument().toJS()`、`parseAllDocuments`，各七種輸入）：`'error'` 一行都不印，該丟的錯誤照樣丟，結果與沒有設定時相同。**`parse` 用 `'silent'` 時，壞掉的 YAML 不會丟錯，會交回解析到一半的值**，所以 `'silent'` 只能留在 `fork-init.ts` 那一處 `parseDocument`。

重新搜尋四個資料夾：14 個呼叫，和規格的「YAML calls」逐一相同，**沒有差異**。`review/code-review-T-0094.md` 要求補的第三個 `parse`（`challenge-numbers.ts` 的 `lentNumber`）已經在表裡。

## 3. 沒接住的錯誤，以及「只印訊息」的出口

| 位置 | 現在 |
|---|---|
| `challenge-validate`、`-analyze`、`-keygen`、`-lint-staged`、`fork-init` 的最外層 `catch` | `console.error(err)`：堆疊，之後還有 Node 列出的 `{ errno, code, syscall, path }` 與 `[cause]` |
| `challenge-verify`、`-retype` | 只印堆疊 |
| `create-challenge`、`create-translation`、`challenge-verify-blind` | 沒有 `catch`，由 Node 印：原始碼那一行、堆疊、`{ … }`、`Node.js v24…` |
| `generate-redirects` 最外層的 `catch`（`:739`） | **只印 `message`，不分是誰寫的**。`platform/zh-TW/` 下有讀不了的資料夾時，印 `EACCES: permission denied, scandir '<路徑原樣>'` |

印 `message` 而不分來源的還有：`fork:init` 的 `A11: …: <message>`（`:1848`）與 `could not be loaded: <message>`（`:2107`）；`create:challenge` 的 W1（`:469`）；`create:translation` 的版面檢查（`:154`）與產生器訊息（`:228`）。這些 `message` 可能是我們自己寫的多行文字，也可能是系統或 git 的。規格把產生器的訊息寫成 own lines，沒有說後者怎麼辦。

`number: &a [*a]`（指回自己的 YAML）：今天 `challenge:validate` 以 `TypeError: Converting circular structure to JSON` 結束。改用共用的引號函式後不會丟錯，會印 `number undefined is not an integer …`。

## 4. 放大集合：一般文字

原型：`(?![\u200c\u200d])[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Cf}]`，逐一比對 1,114,112 個碼位。會跳脫 2,283 個：Cc 65、Cf 168、Zl 1、Zp 1、Cs 2,048（落單的 surrogate）。三份程式（`layout-error.ts`、`text.mjs`、`fork-init.ts`）沒有任何碼位不一致；每個碼位的字串常值都讀得回原值。

| 照舊 | 會變 |
|---|---|
| 中文與全形標點、「」與 ‘’“”、`"` 與 `\`、全形空白、U+00A0、組合重音、日文、越南文、波斯文的 U+200C、天城文的 U+200D | 英格蘭等以標籤字元拼成的旗幟（黑旗之後變成六組代碼） |
| 🎉 🚩 ✅ ❤️ 👍🏽 1️⃣、👨‍👩‍👧‍👦、🏳️‍🌈、🏴‍☠️、🇹🇼、🏴 | U+00AD、U+200B、U+200E、U+0600、開頭的 BOM |

plain form 對已經跳脫過的文字再套一次，結果不變；quoted form 不是（反斜線會再跳脫一次）。`JSON.stringify` 之後才跳脫，含全部碼位的字串與鍵都讀得回原值，輸出沒有剩下集合裡的碼位。

## 5. HK4

重現：新題目 stage 之後，把 `src/` 換成指到外面的連結再執行 hook。每個檔案印一行 `left alone`，檔名裡的 U+001B 與 U+202E 原樣；結束碼 0。204 個檔案印 204 行。**既有測試沒有比對這一句的全文**，只有 `S2: newly staged files …` 檢查有沒有路徑。

`--plain-form` 的時間：1 條、200 條、5000 條都是 0.08～0.09 秒，時間都花在啟動 Node。一條啟動一次的話，200 條約 17 秒（由上面的時間推算），而這時 hook 正在善後、不理會訊號。

不是 UTF-8 的檔名：macOS 上可以放進 index，但 git 的還原先失敗（`Illegal byte sequence`），走不到 HK4；真的 hook 案例只能在 Linux 跑。

**原型**（Node 一支、bash 3.2 一段）：`--plain-form` 一條一條解碼，解不開的那一條印空行、最後結束碼 1；bash 逐條對照，空行或少掉的行換成 `A path under platform/`。輸入 `ok`、`a\xffb`、`c"\`：第一與第三條照印，第二條是固定文字；Node 不能執行時三條都是固定文字。HK3、HK6、HK9 每次只給一條，結束碼 1 時照舊改用 `%q`，結果不變。

## 6. 放大集合與改出口：既有測試

原型改了三份集合、CX1 的判斷、全部 YAML 呼叫、X22、`fork:init` 的 21 處引號、`--silent`，以及 validate、analyze、verify 的主要出口，不是完整的實作。

| 測試 | 案例 | 紅 |
|---|---|---|
| create-wxl 整套（只放大集合） | 1,466 | 0 |
| `challenge-validate`、`-analyze`、`-lint-staged`、`tests/unit/site`、`tests/unit/challenge` | 1,980 | 3 |
| `fork-init.test.ts` | 2,285 | 3 |
| `tests/unit/scripts` 其餘 | 1,148 | 3 |
| `pre-commit-sh.test.ts` | 550（四組並行，548 執行、2 個平台略過） | 1 |

紅的案例，都要改寫：

1. `redirects.test.ts`「a name without control characters prints unchanged」（兩個主語系各一）：規格已列在覆寫表。
2. `redirects.test.ts`「a byte order mark at the start」：T-0100 的案例，開頭的 BOM 之後印 `\ufeff`。
3. `fork-init.test.ts`「distinguishes a truly missing flag …」的 U+2028、U+2029，「rejects an invalid --author …」（兩種模式）的 U+007F 等。規格已列在覆寫表。
4. `challenge-verify-L2.test.ts`「TQ16 …」：T-0096 用它固定「其他 reason 不動」。
5. `write-path-commands.test.ts` 的 U1：堆疊第一行以 `Error: EACCES` 開頭，之後前面有 `  | `。
6. `write-path-commands.test.ts` 的假 `pnpm` 用 `$2` 取題目名稱，加上 `--silent` 之後位置變了。
7. `pre-commit-sh.test.ts`「TMPDIR holds a control character」：註解寫明等這張票。

**另外兩件**：create-wxl 沒有測試固定 CX1 的字樣，改了字樣也不會紅；第 5 節的原型會再改寫 `redirects.test.ts`「a path that is not UTF-8 … fails and prints none」的兩例。

## 7. `pnpm`

`pnpm --silent challenge:keygen`：成功與失敗都只剩 keygen 自己的行，結束碼不變。沒有 `--silent` 時多出 `> wxl@4.0.0 …`、`> node …`，失敗時還有 `ELIFECYCLE`。keygen 完全沒有啟動時（例如找不到指令），`--silent` 什麼都不印，`create:challenge` 會用既有的 `keygen exited with status …`。

使用者直接打 `pnpm challenge:validate <名稱>` 時，pnpm 會先把整行指令原樣印出來，包含控制字元。那是 pnpm 自己的輸出，規格寫明不在內。

keygen 啟動 `wasm-tools` 時沒有接住它的 stderr，例如 `There are not applicable mutations …` 會直接印出；經由 `create:challenge` 時混在 keygen 的輸出裡一起轉印。

## 8. 凍結的「Exits」和現在的程式的差異

逐一搜尋 `console.*`、`process.std*.write` 與輸出函式之後對照。清單上的 X1～X25 都還在。差異如下，「建議」欄見 [`T-0097-questions.md`](T-0097-questions.md) 的 Q4。

| # | 位置 | 差異 | 建議 |
|---|---|---|---|
| Z1 | X1：`create:challenge` | T-0101 之後還印 WP1～WP5 的路徑與代碼，列上沒有；已是 plain form | 補字 |
| Z2 | X13：`challenge:retype` | 還印 WP1～WP6、IR1；WP6 是 quoted，列上只寫 plain | 補字 |
| Z3 | X14：keygen | 還印 WP、AF、IR；範本兩個檔案的句子前面沒有前綴 | 補字 |
| Z4 | X4／X24：`create:translation` 的版面檢查 | 不是 PL 錯誤時印 `Error: <message>`（`:154`），列上沒有 | 補字，形式見 Q2 |
| Z5 | X15：產生器最外層的 `catch` | 只印 `message`；X22 寫的是「堆疊，或 `String(err)`」，對不上 | Q2 |
| Z6 | X18：`fork:init` | A11 帶產生器的訊息、`could not be loaded: <message>`、寫入失敗的系統訊息；列上只有參數、路徑與代碼 | Q2 |
| Z7 | `challenge:verify:blind` | `WXL_VERIFY_BLIND_JSON=1` 時印一行 JSON（`wxl-solver/aggregate-cross-agent.ts`）；X11 只列 `challenge:verify` | 納入 X11 |
| Z8 | `.vitepress/config.mts:29` | 建置時印環境變數 `SITE_BASE`，用 `JSON.stringify` | 納入 X17 |
| Z9 | X2：keygen 成功的 stderr | 混有 `wasm-tools` 自己印的行，由 `create:challenge` 轉印，不是 own lines | 寫成已知限制，列候選 |
| Z10 | `create-wxl/scripts/` 的 `prepare-dist`、`check-publish` | 印 `err.message`；是上游發布用的工具，「Not covered」沒有提到 | 補進 Not covered |

X21 的敘述仍正確：hook 其他的行都是固定文字、16 進位的 id 或固定的 pathspec。X25 只在 `EMPTY_PATCH` 時印；其他時候 `git stash push` 直接對終端機說話，屬於 git 自己的輸出。
