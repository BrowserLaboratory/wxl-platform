# opus：T-0097 test plan 與 Q1～Q7

標「實測」的是我在拋棄式資料夾跑過的結果（macOS、bash 3.2.57、Node 24.22.3），「讀碼」是只看程式，「推論」是沒有直接證據。HK4 的實測用的是我自己寫的一段 bash，**沒有跑完整的 hook**；也沒有跑任何測試套件，沒有在 Linux 上試。

## 表一：Q1～Q7

| 題 | 票 | 理由 | 證據 |
|---|---|---|---|
| Q1 | **C，並把固定文字併掉**：拿不到 plain form 的那一條，不論原因，都用 `%q` 加既有的那段括號。次選是原案 C | `left alone` 之後 hook 照樣成功，也刪掉自己的 stash entry，這行是老師唯一一次看到檔名的機會；固定文字說不出是哪一個。併掉之後只有兩種寫法，不是三種，也和 HK3、HK6、HK9 同一條規則。**這會改到先前「HK4 不變」的處置**，請主席確認可以改 | 讀碼：`pre-commit.sh:411-417`、`:684-714`。`disposition-revision-11.md` 第 19 列。實測：`a\xffb` 印成 `$'platform/a\377b' (bash-quoted; …)`，其他條不受影響 |
| | 三個選項的可行性 | A、C 在 bash 3.2 都做得到：200 條 0.3 秒，只啟動一次 Node。另有更省的做法：`--plain-form` 不改（仍整批失敗），hook 對整批改用 `%q`，也是 0.3 秒，R10 那句與 T-0100 兩個案例都不必動；代價是同批的中文檔名也變成八進位。我偏好逐條解碼，兩者都可接受 | 實測 |
| Q2 | **A，但要改：產生器的出口只標明「是不是我們寫的」，`message` 保留原文；套用轉送形式留給印的地方** | 分類的方向對。在出口就把 `message` 改寫會出三個錯，見下面「Q2 的實測」 | 實測、讀碼 |
| Q3 | **A**，JSON 的例外要再補一種 | 內部欄位比前綴可靠；`formatJson` 逐欄挑選，不會漏出。但「沒有標記的原文」不完全照實：子行程（keygen、`challenge:verify:blind`）自己印出的代碼與 `  \| ` 會留在 `reason` 裡 | 讀碼：`challenge-verify.ts:303,425,431,556-571`。實測（自組字串）：keygen 依 X22 印的錯誤進到 JSON 是 `keygen exit 1: \| Error: [a\\u202eb] boom\n  \|     at x` |
| Q4 | **同意**，補三處 | (1) 三個 `execFileSync('git', …)` 沒有接 stderr，git 的文字先原樣印一次，之後又在 `message` 裡印一次，和 Z9 同類，寫進 Not covered。(2) keygen 的 `wasm-opt failed (<detail>)`，`detail` 來自子行程，X14 已涵蓋，但 D10 沒有列。(3) skill 附的工具（例如 `.agents/skills/archify/`）與瀏覽器端的 `console.*`，寫進 Not covered | (1) `primary-locale.ts:77`、`challenge-numbers.ts:64,73`；實測：弄壞 index 後跑 `--staged`，同一句印兩次。(2) `challenge-keygen.ts:454-455`。(3) `theme/index.ts:255`、`usePhpRuntime.ts:440` |
| Q5 | **A** | 錯誤代碼與路徑本來就在第一行；keygen 包裝的錯誤也把原因的訊息放進自己的訊息 | 讀碼：`challenge-keygen.ts:739-740,811-812` |
| Q6 | **同意**，兩件都列候選 | 共用函式遇到指回自己的值會交回 `undefined`，呼叫端要檢查並丟錯，不可印出來 | 讀碼：`layout-error.ts:28-33` |
| Q7 | **A** | 機制只有一個，切點已寫好 | 推論 |

### Q2 的實測

照 A 的字面做了一次：在 `redirectsFor`、`writeRedirects` 的出口把別人的錯誤換成自己的類別，`message` 改成 `relayedText`，原本的錯誤放進 `cause`。情境是 `platform/zh-TW/` 下有讀不了的資料夾，名稱含 U+202E。

**沒有問題的**：產生器與 `fork:init` 的結束碼都仍是 1；`cause` 保留 `EACCES`；真的跑 `prepare-dist` 打包、再動態 import，`instanceof` 成立，打包清單沒有變。外層錯誤的 `code` 不見了，目前沒有呼叫端用它（讀碼）。

**有問題的**：

1. **create-wxl 跳脫兩次。** CW-E16 用 `jsonValue(message)`，印出 `a\\u202eb`；應該是 `a\u202eb`。所以「create-wxl 就不必判斷」不成立，E8 要的 quoted form 也不對。
2. **一種寫好的字串不能同時用在兩種位置。** `A11: …: ` 後面第一行不加標記；但 `create:challenge` 的 W1、`create:translation:228` 與產生器自己的 `catch` 是另起一行，第一行也要標記。實測產生器印出的 `EACCES …` 從行首開始，沒有標記。
3. **兩個出口涵蓋不到 `--staged`、`--describe-untracked` 與 `create:translation:154`。** 前兩個由 hook 呼叫，走 `generateFor` 與 `readIndexPrimaryLocale`。實測 `create:translation` 在版面檢查就停下，U+202E 仍原樣印出。

**建議的做法**：我們自己的錯誤用 `SiteLayoutError` 或產生器的一個類別，別人的錯誤原樣往外丟；`layout-error.ts` 放一個「印這個錯誤」的函式，分成接在字後與另起一行兩種。`fork-init.ts` 不能 import 那個類別，改看錯誤上的一個固定屬性。create-wxl 不用改。

## 表二：test plan

| 列 | 意見 |
|---|---|
| ★ C3 | 通過，但 A11 是接在字後的形式；「不是我們的錯誤」要由屬性判斷，補一例 |
| ★ D8 | **要改**：版面檢查（接在 `Error: ` 後）與 `:228`（另起一行）各一例，後者第一行要有標記 |
| ★ D9 | **要改**：補 `--staged` 時 git 失敗；`EACCES` 單獨成行時要有標記 |
| ★ D12 | 通過 |
| ★ D13 | **要改**：「沒有標記」改成「gate 自己不加標記」；補 keygen 的 stderr 已有標記與代碼的一例 |
| ★ D16 | 通過 |
| ★ E-1 | 依 Q1 的結果；採逐條解碼就通過 |
| ★ E-3 | **要改**：期望值換成 `%q`；另用不經檔案系統的方式在 macOS 也測組字的那一段，不要只剩 Linux |
| ✎ C1、D7、D9、D12、E-1、E-4 | 通過 |
| ✎ D15 | **要改**：產生器要分開寫。`try` 裡面的錯誤照 Q2 只印訊息；`parseArgs` 在 `try` 外面（`generate-redirects.ts:680-688`），現在由 Node 印出堆疊與原始碼框（實測），應照 X22 |
| 「不由測試涵蓋」 | 通過，加上 Q4 的 (1)、(3) |
| commit 切法 | 通過。第 1 組要一起加入 Q2 的判斷函式，因為第 3、5 組都用到 |

## 反例

| # | 錯的寫法 | 守不住的列 | 要補的案例 | 嚴重度 |
|---|---|---|---|---|
| 1 | HK4 改成一批後，為了讓迴圈中途失敗也印得出來，把 `\|\| return 1` 改成 `\|\| break`。`break` 之後迴圈的結束碼是 0，失敗被吞掉，`restore_entry` 回報成功，hook 就刪掉 stash entry（前半實測，刪掉 entry 是讀碼） | E-2 只要求「已經收集的仍會印」 | 迴圈中途失敗（用假的 `cp`）：已收集的有印、W9 有印、**entry 還在**、結束碼不是 0。兩個迴圈各一例 | 高 |
| 2 | 沒有任何 HK4 時展開空陣列。bash 3.2 在 `set -u` 下直接結束整個 `finish`，後面都不做，**結束碼是 0**（實測）；bash 5 沒有這個問題 | 只在 Linux 跑就看不出來 | E-2 加一例：有未暫存的修改、沒有連結，HK4 零行，檔案都放回、entry 已刪。寫明必須在 bash 3.2 跑 | 高 |
| 3 | 在讀引數或讀資料夾時就跳脫，結果寫進檔案：`challenge:retype --category` 寫進 `challenge.yaml`，keygen 的名稱寫進 `wasmModule`、`runtime.wasm` 與 flag 的驗證值 | C4 只管 `fork:init` | D11 加 `--category`、`--tags` 含 U+00AD：畫面是代碼，檔案裡是原字元（今天是原字元，實測）。D10 加：名稱含 U+202E，`wasmModule` 是原值。D7 加 `--title` | 高 |
| 4 | 產生器的錯誤在 create-wxl 變成兩次跳脫（Q2 的 1） | B1 沒有列 CW-E16 帶別人的錯誤 | B1 或 B3 加：`redirectsFor` 丟出路徑含 U+202E 的 `EACCES`，CW-E16 全文比對，中英各一 | 中 |
| 5 | 別人的多行訊息另起一行，只標記第二行以後（Q2 的 2） | D6 沒有列 W1 與產生器；C3 是接在字後的 | 同一個多行的外來錯誤，分別經 W1、`create:translation:228` 與產生器印出，第一行都要有標記；內容第一行寫成 `[pre-commit] ✓ demo` | 中 |
| 6 | Node 提早結束時，管線前面的 `printf` 自己印 `printf: write error: Broken pipe`，附上 hook 的檔案路徑（實測，5000 條） | E-2 的「Node 不能執行」只給一條時不一定出現 | 用超過 64 KB 的路徑清單配上不讀輸入的假 Node，整段 stderr 逐位元組比對 | 低 |

quoted form 套兩次與內部欄位漏進 JSON，現有的列加上 mutation 守得住；第 4 項是唯一漏掉的地方。內部欄位只要放在 `LayerOutcome` 就不會漏；不要加到 `perAgent` 的項目上，因為 `formatJson` 會整個照抄（`challenge-verify.ts:563`）。

## 範圍

沒有要移出的列。Z7、Z8 各只多一個函式呼叫，留在這張票。Q6 的兩件、retype 啟動 keygen 時不加 `--silent`、git 的 stderr 沒有接住，都只列候選，不在這裡做。

## 規格要改的句子（作者沒列到的）

1. **E12 與「Schemas」**的 `reading it back gives the values unescaped`：加上「子行程已經印成代碼或加了標記的文字，照它印的樣子保留；gate 自己不加標記」。
2. **X19**：CW-E16 收到的產生器訊息是原文，由 create-wxl 印成 quoted form，只跳脫一次。
3. **X22**：產生器列為例外要寫明範圍，只限它的 `try` 以內；引數錯誤仍照 X22。
4. **Not covered**：git 直接印到終端機的 stderr，即使同一段文字之後又被轉送；skill 附的工具；瀏覽器的 console。
5. 若 Q1 採我的票：**R10**「HK4 has a fixed text when Node cannot run」、**HK4** 最後一句、**X21**、**E16**「without Node HK4's fixed text」四處一起改。

## 結論

補上 Q2 的改法（只分類、保留原文，印的地方才套形式）、反例 1～5 的案例，以及 D8、D9、D13、D15、E-3 的修正之後，這份 test plan 可以定案。
