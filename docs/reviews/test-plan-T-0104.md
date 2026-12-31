# T-0104 test plan（第 5 階段）

狀態：**核准（第 3 版）**，2026-12-31 委員會第一次決議：[`T-0104-committee-1.md`](T-0104-committee-1.md)。**⛔ 五列（B2、B6、B7、B8、S1）等使用者的答覆才做。**票：`.proj.tickets/maintenance/T-0104-lower-case-flags-to-the-end.md`；量測：[`measure-T-0104.md`](measure-T-0104.md)；題目：[`T-0104-questions.md`](T-0104-questions.md)；反方檢查：[`test-plan-T-0104-challenge.md`](test-plan-T-0104-challenge.md)。各列依決議寫。

**標記**

- ★ **新規則或新字樣**。
- ✎ **改寫既有的測試**。
- ⛔ **會擋下以前成功的操作，或刪改老師的檔案**。這張票沒有刪改檔案的列。

**先紅後綠**：每列先寫*斜體*那一例，看它失敗再實作；其他案例用具名的 mutation 證明抓得到。標「回歸」的列一開始就是綠的，只靠 mutation。

## 介面

- `extract-flag.ts`：`readCanonicalFlag(projectRoot, slug)` 名稱與參數不變；內部依序用 `openedFileFault`（宣告是 FIFO 時不打開；指向一般檔案的連結照讀，和其他工具一樣）、`parseYamlStrict`、`declaredFiles`，不另寫判斷。
- `compareToCanonical` 不變，第三個參數仍是 `RegExp`。`verifyBlind` 沒有收到 `flagRegex` 時傳 `FLAG_VALUE_SHAPE`，有收到時照舊用 `new RegExp(…)`。比對端收到的是 `RegExp` 物件，不是從字串重建，否則會丟掉 `i`；`meta.flag_regex` 只用在提示與 `META.yaml`。`DEFAULT_FLAG_REGEX` 刪除，沒有別處使用。
- L3 的輸出整理是 `challenge-verify.ts` 裡的一個小函式，不新增模組。

## 測試

| # | 接縫 | 測試意圖 | 測試檔 | 需求 | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| B1 | `verifyBlind` | 預設以 `FLAG_VALUE_SHAPE` 判斷 | `challenge-verify-blind-orchestration` | M1 | *`flag{lower_case}` 答對是 pass*；`Ctf{…}`、非 ASCII；大寫答對是 pass；大小寫不同的答案（`FLAG{x}` 對 `flag{x}`）是 fail。Mutation：拿掉 `i`；比對時不分大小寫 | |
| B2 | 同上 | 本體含空白或 `{` 的 flag 判 fail | 同上 | M1 | *`FLAG{with blank}`*、TAB、U+00A0、`FLAG{open{brace}`；理由指出規則 | ⛔ |
| B3 | 同上 | 呼叫的人給的 `flagRegex` 照舊 | 同上 | M1 | 回歸：給只收大寫的式子時，小寫 fail；給收空白的式子時，含空白的 flag pass。Mutation：忽略 `flagRegex` | |
| B4 | `buildPrompt` 與 `verifyBlind` | 提示與 `META.yaml` 說的是判斷用的那一條 | `challenge-verify-blind-orchestration`、`-prompt` | M1 | *傳給 agent 的提示含 `String(FLAG_VALUE_SHAPE)`*；給 `flagRegex` 時含那個字串；提示不含 flag 的值，也不含宣告的 flag 檔名；`META.yaml` 用 YAML 讀得回同一個字串（現在不合法）。`-prompt` 的夾具改用新式子 | ★✎ |
| B5 | `readCanonicalFlag` | 標準答案來自宣告的檔案 | 新增 `wxl-solver/read-canonical-flag.test.ts` | M3 | *`flag: secret.txt`*；`data/token`；沒寫 `flag` 時是 `flag.txt`；宣告 `secret.txt` 又有舊的 `flag.txt` 時用前者。Mutation：固定讀 `flag.txt` | |
| B6 | 同上 | 舊檔的值不再算對 | `challenge-verify-blind-orchestration` | M3 | *宣告 `secret.txt`，答 `flag.txt` 的舊值：fail* | ⛔ |
| B7 | 同上 | 規則拒絕的 flag 沒有結論，agent 不啟動 | 同上 | M3 | *連結*；`../x`；`/flag.txt` 與 `src/flag.txt`，而 `src/flag.txt` 還在且答對；`src` 本身是連結；資料夾；大小寫不同；檔案不在。結束碼 2，理由是 AF 原文或 T5；`spawn` 沒有被呼叫；FIFO 不會等。不能建連結的系統略過連結那例 | ★⛔ |
| B8 | 同上 | 宣告不見或不能用時沒有結論 | 同上 | M3、Q7 | *沒有 `challenge.yaml`*；YAML 壞掉；是 FIFO（不會等）；內容不是 mapping，`[]` 也算（用既有的判斷，不加別的檢查） | ★⛔ |
| B9 | 同上 | 前後的空白不算 | 新檔 | Q6 | *大寫的 `FLAG{x…}\r\n`*，和 M6 的差別就在這一例；兩個 LF；前後空白；BOM 和 L1 的 `.trim()` 相同。Mutation：只去掉一個 LF | ★ |
| B10 | 既有夾具 | 三組夾具沒有 `challenge.yaml`，補上 | `challenge-verify-blind-orchestration`、`-cleanup` | M3 | 期望值一個都不改 | ✎ |
| B11 | `compareToCanonical` | 不符時的句子不再寫死檔名 | `wxl-solver/extract-flag-compare` | M3 | *整句等於 T4*，既有的 `byte-match` 斷言也改成它；`FLAG_REGEX` 常數改用 `FLAG_VALUE_SHAPE` | ★✎ |
| L1 | L3 的 runner | 失敗時的原因有 Playwright 的 stdout | `challenge-verify-L3` | M4 | *stdout 有字、stderr 空：`reason` 是 T1 加那段字，沒有 `see stdout`*；兩邊都有時 stdout 在前；只有 stderr；都沒有時 T2；沒有結束碼時 T1、T2 的另一句 | ★ |
| L2 | 同上 | stderr 的警告不會蓋掉 stdout；伺服器起不來時看得到開頭的原因 | 同上 | M4 | *stderr 是 `NO_COLOR` 警告、stdout 有失敗原因*；stderr 14 行、原因在第 3 行 | ★ |
| L3 | 同上 | 有上限，而且說得出省略多少 | 同上 | M4 | *100 行印 40＋1＋40 行*；前 200 行是測試自己印的、原因在最後 40 行內時看得到；剛好 80 行不省略；81 行省略 1 行；一行 301 個字元；切在 emoji 中間時沒有落單的 surrogate。Mutation：只留尾巴；差一 | ★ |
| L4 | 同上 | 去掉顏色，其他控制字元照規則跳脫 | 同上、`challenge-verify-json` | M4 | *含 `ESC[31m` 的 stdout，畫面上沒有 `\u001b[31m`*；U+202E 與單獨的 ESC 在畫面上是 `\uXXXX`；`\r`、TAB | ★ |
| L5 | `formatHuman`、`--json` | 每一行有標記；`--json` 是一行 JSON，`reason` 讀回來沒有標記 | `challenge-verify-json`、`terminal-output` | M4 | stdout 有一行 `verified: x (L3)`、一行 `✓ L3 passed`：畫面上都有 `  \| `。經過真的 `pnpm` 替身執行一次。子行程自己印的 `  \| ` 照留，gate 不在 `reason` 加標記。Mutation：不設 `isRelayed` | |
| L6 | L3 的 runner | 大的輸出不會變成 `ENOBUFS` | `challenge-verify-L3` | M4 | *用真的子行程印 2 MiB 後以 1 結束*；印 2 MiB 後以 0 結束時通過 | ★ |
| L7 | 同上 | 通過時不印輸出；不動 `FORCE_COLOR` 等環境 | 同上 | M4、M6 | 回歸 | |
| K1 | L2 的 runner | keygen 與 `wasm-tools` 收到的指令完整相符 | `challenge-verify-L2` | M5 | 把「passes when…」那例的兩個 `toBeTruthy` 換成整個 `calls` 相等：`pnpm challenge:keygen door-is-open`、`wasm-tools validate <root>/platform/public/challenge/door-is-open/runtime.wasm`。Mutation（量測第 6 節的兩個）要變紅 | ✎ |
| K2 | 同上 | 工作目錄是靶場的根 | 同上 | M5 | `makeFakeSpawn` 要多收第三個參數並記下 `cwd`。Mutation：拿掉 `cwd` | ✎ |
| S1 | skill 與範本 | 兩棵樹相同；沒有格式的式子；照範本代入後讀宣告的檔案、用 `__wxlDispatch` | `challenge-tools-upstream` | M2 | *範本不含 `FLAG_REGEX`，也不含 `(FLAG\|CTF)`*；範本的每個 `{{…}}` 在兩種語言的 Step 5 都有提到，反之亦然（中文版是一句話，不是表格）；範本檔也納入「兩棵樹相同」。用 T9 的句子與 `toContain(FLAG)`。這只固定文字；測試能不能過由第 8 階段證明 | ★⛔ |
| R1 | 整條 gate | 大寫 flag 每一關和今天相同 | `challenge-verify-L1`、`-blind-orchestration`、`gate-hook-agree` | M6 | 回歸：M6 的例外以外，大寫案例各層結果不變；`tests/challenges/` 四題不改、CI 照跑 | |

共 22 列。★ 11 列：B4、B7、B8、B9、B11、L1、L2、L3、L4、L6、S1。✎ 5 列：B4、B10、B11、K1、K2。⛔ 5 列：B2、B6、B7、B8、S1。

## 既有測試要改的地方

打開看過每一個釘住這些檔案或式子的測試：

| 測試檔 | 釘住什麼 | 要改嗎 |
|---|---|---|
| `challenge-verify-blind-orchestration`、`-cleanup` | 夾具沒有 `challenge.yaml` | 補夾具（B10） |
| `challenge-verify-blind-prompt` | 夾具的舊式子（是輸入，不是期望值） | 換掉（B4） |
| `wxl-solver/extract-flag-compare` | 自己一份舊式子；`does not match FLAG_REGEX`、`byte-match` | 換式子（B11） |
| `wxl-solver/build-player-package` | `META` 的舊式子（輸入）；包裹裡沒有 flag 檔名 | 不用 |
| `terminal-output:694-703` | `extracted flag "…" does not match FLAG_REGEX ` 開頭；夾具有宣告 | 不用 |
| `challenge-verify-L3` | `playwright exit 1`、`spec not found` | 不用，新增案例 |
| `challenge-verify-L2` | 指令名稱 | K1、K2 |
| `challenge-tools-upstream` | 兩棵樹的 SKILL 相同、Step 2、3、7、8 的句子；沒有釘 Step 5、6 | 不用改既有的，新增 S1 |
| `sentence-map` | SKILL 裡 `_redirects` 的句子 | 不用 |
| `challenge-retype-spec-sync` | 夾具裡的 `/FLAG\{…\}/`；retype 不看式子 | 不用 |
| `challenge-source-display` | `FLAG_VALUE_SHAPE` 本身 | 不用，規則不變 |
| `create-wxl/test/` | 只釘 wxl-fork-init 的 skill | 不用 |

## 文件

- `wxl-crosscheck/reference/runtime-cli.md`（兩棵樹）：第 17、66 行的 `flag.txt` 與 `FLAG_REGEX` 改成宣告的 flag 檔與規則。
- wxl-create 的 `SKILL.md`、`SKILL.zhTW.md`、範本，兩棵樹（T8）。
- `challenge-verify-blind.ts`、`extract-flag.ts` 檔頭寫死 `src/flag.txt` 的註解。

**0012 規格的註記**（只加註，不改原句的意思；中英兩版同步）

| 句子 | 註記 |
|---|---|
| `traceability.md` 的 V7：「L4's default pattern still takes upper case only…」 | 「Superseded by T-0104: L4 takes what `FLAG_VALUE_SHAPE` takes.」 |
| `spec.en.md`「Further Notes」第一點最後一句，與 `spec.zh-TW.md` 對應句（票寫的「Other notes」就是這一節） | 同上 |
| `traceability.md` 的 X10：「reasons that carry a child's stderr」 | 「T-0104: also Playwright's stdout, without its colour codes and with its middle lines left out when it is long」 |
| `traceability.md` 的 Vocabulary「relayed text」：「a child process's stderr」「each line in plain form」 | 同上；並在「Overridden contracts」加一列（Q3） |
| `spec.en.md`「Out of Scope」：「The output of git, pnpm, VitePress and Playwright themselves」 | 不註記：Playwright 自己印的沒有變，變的是我們轉述它 |

## 第 8 階段

拋棄式 clone，真的指令：

1. 真的 Playwright 一過一敗（小寫題目），另加伺服器起不來一次、`--json` 一次。對照：同一支照範本寫的測試，把攻擊拿掉就失敗。
2. 盲解用假的 agent 走一次小寫、宣告別的檔名。真的盲解沒有跑的話，紀錄寫明。
3. `claude -p` 一次：出一題小寫 flag 的題目與解題測試，跑到 L1–L3。判準在執行前 commit：gate 結束碼 0；測試檔讀宣告的 flag 檔；沒有格式的式子。只有一次，只說它發生過。那一題在 Browser 面板開一次，因為 L3 走 `__wxlDispatch`，過了不代表畫面能解。
4. RP0 (a)–(c)。

## 不由測試涵蓋

真的模型會不會解出小寫題目；agent 會不會照新的範本寫（第 8 階段一次）；Windows 的終端機；CI 的 Windows job 不含這些測試檔；經過解碼才成功的解題測試。

## 進度（2026-12-31）

| 列 | 狀態 |
|---|---|
| K1、K2、B3、B9、B10、B11、L1–L7 | 完成；`mutate-T-0104.py` 的 22 個 mutation 全部抓到（K1 的兩個就是 C-16 原本存活的那兩個） |
| B4 | 一半：`META.yaml` 已是合法的 YAML。提示的式子要等 B1 |
| B1 | 等 ⛔：預設改成 `FLAG_VALUE_SHAPE` 的同時，B2 就成立 |
| B5 | 等 ⛔：改讀宣告的檔案時，B6、B7 就成立，也要決定 B8 |
| B2、B6、B7、B8、S1 | 等使用者的答覆 |
| R1 | 全部做完之後再核對；目前既有的大寫案例都通過 |

L6 用真的子行程印 2 MiB；整支 gate 還沒有用真的 Playwright 重跑，留給第 8 階段。V7 與「Further Notes」的註記、`runtime-cli.md` 和 B1、B5 一起改。

## 已知限制

- HTML、JSON、URL、base64 編碼過的 flag 要由測試自己解碼。
- 回應很長時，前 40 後 40 行也可能看不到原因。
- `wxl-verify` 規定 L3 失敗時改題目程式、不改測試，所以編碼造成的失敗可能引出錯的修正建議；T9 的句子就是為了這件事，套用前仍要使用者回 `apply`。
- 經由 `challenge:verify --blind` 失敗時仍然看不到原因（Q5，另開維護票）。

## 順序

K1、K2 → B10 → B5–B9 → B1–B4、B11 → L1–L7 → S1 與 skill → 文件與註記。
