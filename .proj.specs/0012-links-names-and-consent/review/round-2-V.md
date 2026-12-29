# 第 3 階段對抗審查，軸 2：可驗證性（V），第 2 輪

**審查對象**
- `spec.en.md`：blob 80a8c60a
- `traceability.md`：blob 488dbe7a
- HEAD e465f55（程式碼等同 `main` c342057）

照 prompt 讀的是工作樹裡的檔案。我手上沒有 shell，所以沒能用 `git hash-object` 核對 blob hash 和工作樹是否一致。如果要確認，請 parent 自己比對一次。這個分支只加文件，沒有程式碼的待處理變更要另外取得。

**總結**
- 兩份文件裡都找不到「appropriately／reasonably／as needed／where possible」這類讓準則無法判定的字眼（全文搜尋過），所以這輪沒有要求 P0。
- 第 1 輪的 V-1～V-27，處置後的文字我逐條對過，大多已經可以判定。
- 下面的發現多半出在第 3 版新增或改寫的地方：X23、X24、X22、轉送文字的標記、GI4 的組合、L27、Stage 8。

**讀過、用來核對的檔案**
- 程式：
  - `scripts/fork-init.ts`（1450–1940、1979–2033）
  - `scripts/pre-commit.sh`（440–625）
  - `scripts/challenge-analyze.ts`（50–370）
  - `scripts/challenge-lint-staged.ts`（全檔）
  - `scripts/challenge-verify.ts`（280–330、500–570）
  - `scripts/challenge-validate.ts`（各檢查的 label）
  - `scripts/create-challenge.ts`（寫檔的部分）
  - `scripts/generate-redirects.ts`（`escapeName`）
  - `create-wxl/src/text.mjs`、`create-wxl/src/run.mjs`（370–415）
  - `tests/__helpers__/upstreamDecision.ts`
  - yaml 2.9.0 的 `dist/log.js`
- 設定：`package.json` 的 scripts、`.github/workflows/`（`runs-on`）
- 搜尋：YAML 呼叫的全倉搜尋
- 文件：
  - `review/round-1-V.md`、`review/disposition.md`、`review/measure-server-start.md`
  - `committee/questions-3.md`
  - 0011 traceability 的 PAT1、K 列
  - `README.md` 的「之後改主語系」
  - 兩棵樹 skill 檔的清單

---

## P1

### V-1　X23、X24 兩個出口沒有任何矩陣列，AC-15 判定不了
- **位置**：
  - `traceability.md:285`（X23）、`:288`（X24）
  - `:501`（E8「every exit X1–X21 but X20」）、`:513`（E20 只涵蓋 X22）、`:512`（E19 只列 validate、analyze、gate、hook）
  - `spec.en.md:118`（AC-15）、`:148`（「Every exit has a case of its own」）
- **違反的要求**：每條 AC 都要靠矩陣列判定；Testing Decisions 也要求每個出口有自己的案例。
- **證據（直接讀到）**
  - 出口表的編號依序是 X1、X2、X23、X3、X4、X24、X5…X22。
  - E8 的範圍寫成「X1–X21 but X20」，所以 X22、X23、X24 都不在裡面。X22 有 E20 補上。
  - X23 是 `create:challenge` 轉送的 keygen 失敗輸出和 GI2 的文字；X24 是 `create:translation` 的 brief 檢查訊息、GI2 的文字和產生器的訊息。這兩個出口沒有任何列輸入四個字元去比對位元組。
- **影響**：AC-15 宣稱「No exit of the list prints a code point of the set」，可是這兩個出口沒有判定依據；實作者可以完全不處理，照樣通過所有列。
- **信心**：高
- **要求等級**：P1
- **建議**：E8 改成「X1–X24 but X20 and X22」，或者直接寫「every exit but X20 and X22」。

### V-2　E9 的封閉例外清單和 E10、E20 互相衝突，而且今天的輸出本身就不能逐位元組重現
- **位置**：
  - `traceability.md:502`（E9）、`:503`（E10）、`:65`（D19）、`:306`（X22）、`:513`（E20）
  - 程式：yaml 2.9.0 `dist/log.js:9-15`、`scripts/fork-init.ts:2029-2031`、`scripts/challenge-lint-staged.ts:168`
- **違反的要求**：兩列照字面實作時不能互斥，準則要能判定。
- **證據**
  - E9：沒有集合內字元的值「byte for byte as before this epic, but for "Canonical strings", the tables of D13 and "Schemas", and the mark of relayed text」。
  - E10 的輸入（未知 tag、以集合當 key）不含集合內的字元，所以 E9 也適用。但 E10 要求「no line from the YAML library itself」。
  - 今天 yaml 是用 `process.emitWarning(warning)` 印警告（我直接讀到），stderr 會出現 `(node:<pid>) Warning: …`。照 E10 做，這一行就消失了，E9 必然失敗。
  - 這一行還帶著行程編號，所以「before this epic」的位元組本來就重現不了。
  - X22 也一樣。今天未捕捉的錯誤由 Node 預設印出（可能帶原始碼摘錄和 `Node.js vXX` 結尾），或者由 `main().catch((err) => console.error(err))` 用 `util.inspect` 印出（會帶 `code` 之類的屬性）。改成「一個處理器、印 stack 的轉送文字」之後，差異不只是標記，而這些差異不在 E9 的例外清單裡。
- **影響**：照 E10、E20 實作，E9 一定判失敗；照 E9 保留舊位元組，又違反 E10、X22。
- **信心**：高（yaml 的部分）；中（未捕捉錯誤的確切差異是推論）
- **要求等級**：P1
- **建議**：E9 的例外清單補上「D19 移除的 YAML 函式庫自印行」和「X22 改寫的未捕捉錯誤輸出」。另外寫明比對前要先去掉 `(node:<pid>)` 這類行，或者 E9 的輸入排除 E10、E20 的情況。

### V-3　L27「沒有舊的 `_redirects`」這一半，沒有標準字串，也沒有結束碼
- **位置**：`traceability.md:448`（L27）、`:211`（HK3）、`:210`（HK2）、`:57`（D11）
- **違反的要求**：一列的預期文字就是標準字串，要整段比對（`spec.en.md:102`）。
- **證據（直接讀到）**
  - L27：「with and without a `_redirects` before the commit | HK3, …; without one, nothing is removed through the link」。
  - HK3 只定義「the saved copy cannot be put back」，句子是「the version of _redirects from before this commit was not put back; it is kept at <file>」。沒有舊檔時，這句不成立。
  - HK1 的「Nothing was changed.」也不成立：產生的檔案已經寫過了。
  - D11 只說第三處使用時「A state that cannot be told refuses」，沒給文字。
- **影響**：這種情況下 hook 要印什麼、結束碼是多少，兩個實作者會各寫各的，AC-10 只能判「沒刪到連結後面的東西」這一半。
- **信心**：高
- **要求等級**：P1
- **建議**：新增一個 HK 字串，例如「`<path> <state>, so the generated _redirects was not removed through it.`」，並寫明結束碼不是 0；L27 的後半句改成引用它。

### V-4　X22、E20 的「every command of this list」包括 bash hook 和 VitePress 建置，照字面做不到
- **位置**：`traceability.md:306`（X22）、`:513`（E20）、`:300`（X16「a stack that VitePress prints around them is VitePress's」）、`:305`（X21 bash）
- **違反的要求**：準則要能在指名的觀察點上觀察得到。
- **證據**
  - X22 要「every command of this list」在 command 的進入點裝一個處理器，把未捕捉錯誤的 stack 當轉送文字印出。
  - 清單裡的 X16 是 `pnpm build` 經由 VitePress 的建置。VitePress 的進入點不是本倉的程式，而且 X16 自己寫明 VitePress 印的 stack 屬於 VitePress。
  - X21 是 bash，沒有 stack 可言。
  - E20 只寫「an error a command does not catch … → X22」，沒說對哪些 command 跑。
- **影響**：E20 對 X16、X21 判定不了；一個實作者可能去改 `.vitepress/config.mts`，另一個不改，兩者都說得通。
- **信心**：中
- **要求等級**：P1
- **建議**：X22 改成「every Node command of this list but X16」，E20 逐一列出要測的 command。

---

## P2

### V-5　GI4 有幾個被忽略的檔案時，接法和順序沒定；連結加上 `not checked` 時要不要印那一段也沒定
- **位置**：`traceability.md:181`（GI4）、`:401`（N27）、`:412`（N38）
- **證據**
  - GI4 寫「`git ignores <path> (…)`, several joined with `; `」。用 `; ` 接起來的單位不清楚：是整句「git ignores …」重複出現，還是只重複 `<path> (…)`？
  - 順序也沒寫。GI1 寫了「in the order they were asked」，GI4 沒有。
  - N27（未追蹤的 `logs`，所有來源檔都被忽略）一定是多個路徑，要整段比對就沒有唯一答案。
  - N38「a link where git is not found → still failed」：GI4 只說組合時是「the ignored or the failed part」，`not checked: <reason>` 那段要不要接在後面沒說。
- **影響**：N27、N38 無法逐字判定。
- **信心**：高
- **建議**：寫出兩個被忽略檔案的完整範例，指定排序方式（例如照詢問的順序）；再寫明「連結＋not checked」的完整文字。

### V-6　靶場位在別的 repository 的 work tree 裡時，GI1、GI4 的 `<path>` 和 `<source>` 從哪裡算起沒定
- **位置**：`traceability.md:136`（「Input: the range's root and repository-relative paths」）、`:178`（GI1）、`:395`（N21「GI1 naming that file and rule」）
- **證據與推論**
  - N21 的情況下，靶場根目錄不是 repository 的頂層，所以「repository-relative」和「相對於靶場」是兩種不同的路徑。
  - 據我對 git 的了解（沒有實測），`check-ignore -v` 印的 `<source>` 是相對於 repository 頂層的路徑，但 pathname 是相對於 cwd。這樣外層的 `.gitignore` 可能印成 `.gitignore`，讀起來像靶場自己的檔案。
- **影響**：N21 的「naming that file」到底要看到什麼字串才算數，判定不了。
- **信心**：低到中
- **建議**：寫明 `<path>` 相對於靶場根目錄、`<source>` 照 git 原樣印出，或者一律改成絕對路徑。N21 寫出預期的字串。

### V-7　「sorted 指 UTF-16 code unit 順序」只寫在 FA0 那一列
- **位置**：`traceability.md:187`（FA0「every "sorted" here is by UTF-16 code unit」）、`:220`（VA2「sorted」）、`:181`（GI4 的連結「sorted」）、`:189`（FL1）、`:432`（L11）
- **證據**：那段括號放在 FA0 的儲存格裡，「here」可以只指 fork:init 這一節，也可以指整份文件。
- **影響**：VA2、GI4 的多個項目逐字比對時，可能出現兩種順序。
- **信心**：中
- **建議**：把這條規則移到 Vocabulary 或 Canonical strings 的開頭。

### V-8　VA5 的 `Problems:` 和 `Hints:` 兩段怎麼排，沒有定
- **位置**：`traceability.md:223`（VA5）、`:530`（V12）；程式 `scripts/challenge-analyze.ts:324-331`
- **證據**：VA5 只寫「`Problems:` and `Hints:` where `Warnings:` was, each `(none)` or `  - …`」，沒說：
  - 兩段之間有沒有空行；
  - 是否一定先 Problems 後 Hints。

  今天 `Warnings:` 是 `formatAnalysis` 的最後一段，前面的段落之間都有空行（`:309`、`:319`、`:322`）。表頭從 `Warnings` 改成 `Analysis`，長度一樣，分隔線不受影響（核對過）。
- **影響**：V12 整段比對時有兩種合理的輸出。
- **信心**：中
- **建議**：寫出一個完整範例（兩段都有內容）。

### V-9　FL1 印在 stdout 的哪個位置、印到哪個串流，都沒定
- **位置**：`traceability.md:189`（FL1）、`:438`（L17）、`:326`（覆寫表的 T58、`composeExpectedStdout`）；程式 `scripts/fork-init.ts:2010-2024`
- **證據**：今天的輸出順序是：
  1. message
  2. `Changed files:`
  3. 敏感 key
  4. 殘留檔
  5. 每條 `[i]` 警告

  FL1 只寫「after a B-mode run or preview」，沒說排在哪一段之後、前面要不要空一行、是 stdout 還是 stderr。
- **影響**：L17 和改寫後的 `composeExpectedStdout` 無法逐位元組判定。
- **信心**：高
- **建議**：寫明 FL1 印在 stdout，排在哪一段之後，以及前面是否加 `\n`。

### V-10　新的檢查 `git` 排在 `challenge:validate` 檢查清單的哪裡，沒定
- **位置**：`traceability.md:176`（NM4 只定了 `name` 是第一個）、`:181`（GI4）；程式 `scripts/challenge-validate.ts:170-343`（今天依序是 declaration、number、backend、app、flag、flag-length、flag-shape、tools、.fsignore、structure、brief）、`scripts/challenge-verify.ts:297`（L1 的 reason 是失敗 label 用 `, ` 接起來）
- **影響**：`challenge:validate` 的人讀輸出、L1 的 `validate failed: …` 和 hook 的 `  - git: …` 排在哪一行都不確定，N27、N33 整段比對時有好幾種排法。
- **信心**：中
- **建議**：寫明 `git` 排在哪個檢查之後（例如 `structure` 之後、`brief` 之前）。

### V-11　「nothing outside read」「not read」在規格指名的觀察點上看不到
- **位置**：
  - `traceability.md:376`（N2「nothing outside read」）、`:379`（N5「nothing else of it read」）、`:414`（N40「the declaration is not read」）
  - `spec.en.md:145`（觀察的只有結束碼、兩個輸出和前後的檔案樹）
- **證據**：「沒讀取」不會反映在結束碼、輸出或檔案樹上；atime 又會受 noatime、relatime 影響。
- **影響**：這三列的「沒讀」那一半，測試只能自己挑替代做法，標準就因人而異。
- **信心**：中
- **建議**：寫明替代觀察法。例如把目標換成沒有讀取權限的檔案或 FIFO：讀了就會出錯或卡住，輸出和結束碼就能看出來。

### V-12　L6 用在根目錄下的固定路徑時，只能拿掉根目錄的搜尋權限，結果會變成所有路徑都列出來
- **位置**：`traceability.md:418`（「one case for each path and each folder above it」）、`:427`（L6「a folder above without search permission」）、`:131`（「Folders above: every one from the range's root, exclusive」）
- **證據**：
  - `package.json`、`README.md`、`range.json`、`CONTRIBUTE.md` 上面沒有靶場內的資料夾，要造出 `unknown` 只能拿掉根目錄本身的搜尋權限。
  - 這樣一來，每個固定路徑都會是 `unknown`，A0 會把全部列出來；指令在更早的地方會不會就失敗，也沒說。
  - 第 8 階段 F3 和 CI Linux 都規定 L 區不得略過。
- **影響**：這幾個案例的預期輸出沒有唯一答案，也可能根本造不出來。
- **信心**：中
- **建議**：L6 對根目錄下的檔案寫明預期（列出全部，或者標成造不出來、改用其他造法）。

### V-13　git 被訊號終止時，GI2 的 `<<text>>` 是什麼，沒定
- **位置**：`traceability.md:146`（「(f) … a signal, a start error | `failed`, with git's stderr or the error's code」）、`:396`（N22「git is ended by a signal → GI2 with git's text」）
- **證據**：被訊號終止時，stderr 可以是空的，而且 spawn 沒有 error code，只有 signal 名稱。
- **影響**：N22 的訊號情況下，GI2 可能印出空白的轉送文字，也可能印 `SIGKILL`，兩種都說得通。
- **信心**：中
- **建議**：寫明 stderr 是空的時候印訊號名稱（例如 `git was ended by SIGKILL`）。

### V-14　E7 的「結尾換行」和 E16 的「the index gone」都有兩種讀法
- **位置**：`traceability.md:39`（relayed text「an empty one too」）、`:500`（E7）、`:509`（E16）
- **證據**
  - `x\n` 照 LF 切開是 `["x", ""]`。照字面，空的那段也要加標記，輸出是 `  | x\n  | `；但也可以把它看成「一行加上結尾換行」。E7 的預期只寫「the same number of lines」，沒有排除任何一種。
  - E16 的「with the index gone」沒說是 `.git/index` 在什麼時候被移走，也沒說怎麼造出來。Seams 那一節的替身說明也沒提。
- **信心**：中
- **建議**：E7 寫出 `x\n` 的完整輸出；E16 寫明 index 在哪一步消失，以及用哪個替身造出來。

### V-15　D3 說「一個測試跑遍每個入口」，N10 只列其中一部分；N13 的「every entry passes」套不到 `create:challenge`
- **位置**：`traceability.md:49`（D3）、`:384`（N10）、`:387`（N13）、`spec.en.md:106`（AC-3）
- **證據**
  - D3 的入口包括 `pnpm dev` 和 create-wxl 的副本，但 N10 只列七個，N9、N12 補上 `fork:init`、`pnpm build`。`pnpm dev` 和 create-wxl 的副本沒有任何一列。
  - AC-3 說「Every entry of D3 … passes after the rename」。改名之後再跑 `create:challenge --name <新名>`，會因為撞名而被拒絕，不可能「passes」。
- **影響**：AC-3 有兩個入口判定不了，還有一個入口照字面必定失敗。
- **信心**：高
- **建議**：N10 補上缺的入口，或者在 D3 寫明它們由哪一列代表；N13 寫明「passes」指的是不再出現名稱規則的拒絕，`create:challenge` 除外。

### V-16　V23 的「`/` answers 503」沒說在哪裡看，量測也沒做在建置後的網站上
- **位置**：`traceability.md:541`（V23）、`:562`（第 8 階段 F6）；`review/measure-server-start.md:26`（「沒有量：建置後的網站」）、`:60`（用的是 `__wxlDispatch`）
- **證據**：第 1 輪 V-17 要的是把觀察面寫明。V23 補了 Browser panel，但 503 要從哪裡看（面板的 Network 分頁？`__wxlDispatch`？）還是沒寫。另外，「before D23」那一半要在建置後的靶場上看，這個情況沒量過。
- **信心**：中
- **建議**：寫明 503 從 WXL 的 Network 面板看，或者用頁面上的 dispatch 函式取得。

### V-17　第 8 階段 F6 的「L3 … what it reports is written down」沒有通過條件
- **位置**：`traceability.md:562`；同時是 `:160`、`:91`（R11）、`spec.en.md:158` 的主張：「`challenge:verify` catches it when the exploit spec sends a request」
- **證據**：規格把「L3 會抓到」當成已知限制可以接受的理由，第 8 階段卻只要求記下結果。L3 沒抓到算不算失敗，沒有寫。
- **信心**：中
- **建議**：寫明通過條件是 L3 失敗（結束碼不是 0）；如果沒抓到，就回頭修正這幾處的主張。

### V-18　第 8 階段 F6 的「with the English wxl-create」，管不管 V17、V18，讀不出來
- **位置**：`traceability.md:562`、`:535-536`（V17、V18）、`:534`（V16 是 wxl-verify）
- **證據**：V17、V18 的行為依據是 V16（wxl-verify），但「V17 and V18 by `claude -p` … V21 and V22 once each, with the English wxl-create」這整句可以讀成四列都用 wxl-create 跑；V17、V18 本身也沒指名是哪個 skill。
- **信心**：中
- **建議**：寫明 V17、V18 由 `.claude/skills/wxl-verify/SKILL.md` 執行，V21、V22 由英文的 wxl-create 執行。

### V-19　第 8 階段 G3 的「a range made by fork:init」不一定滿足 G2「its own `range.json`」的前提
- **位置**：`traceability.md:559`、`:364`（G2）；`README.md:246`（「沒帶這個參數，`fork:init` 就不會寫 `range.json`」）；程式 `scripts/fork-init.ts:1600-1612`；`tests/__helpers__/upstreamDecision.ts:79-81`
- **證據**：只帶 `--site-name` 時不會產生 `range.json`。這樣的 tree 會拿到 fork 的略過理由，實際上跑的是 G4 的情境，不是 G2。
- **信心**：高
- **建議**：寫明第 8 階段要帶 `--primary-locale`，或者用 create-wxl 建出來的靶場。

### V-20　N38 跟著還沒回答的 CQ10 走，第 2 輪之後標尺可能還會移動
- **位置**：`traceability.md:53`（D7「waits for the committee」）、`:412`（N38）；`committee/questions-3.md:7`
- **證據**：照目前寫的建議選項 A，可以判定；但答案如果是 B 或 C，N38 和 AC-6 的判定內容就會變。這一輪已經是最後一輪。
- **信心**：高
- **建議**：進第 4 階段之前，先拿到 Q10 的答案；如果答案不是 A，記錄 N38 是在審查之後才改的。

### V-21　spec 內文和 AC-15 都比 E9 寬，跟轉送文字的標記矛盾
- **位置**：`spec.en.md:86-87`（「a visible mark, `  | `, stands in front of its lines … A message without such a character does not change by a byte.」）、`:118`（AC-15「but for the texts this spec changes」）；`traceability.md:502`（E9 的例外清單是封閉的，而且有列入標記）
- **證據**：一則多行的 YAML 錯誤訊息，就算不含集合裡的任何字元，第二行起也會多出 `  | `，所以 spec 那句「does not change by a byte」不成立。AC-15 的「texts this spec changes」是開放的，E9 則是封閉清單。
- **影響**：只讀 spec 的人會做錯；AC 和矩陣列的範圍也不一致。
- **信心**：高
- **建議**：spec 那句改成「but for the mark of relayed text」；AC-15 改成直接引用 E9 的例外清單。

### V-22　E4 用跟實作相同的方法比對，測不出差異
- **位置**：`traceability.md:497`（E4）、`:63`（D17「The categories are asked of the Node that runs」）
- **證據**：實作用執行當下的 Node 的 `\p{…}`，測試也用同一個 Node 的類別來算，兩邊等於自己跟自己比，只有排除 U+200C、U+200D 這件事驗得到。這仍然可以判定，只是證明力很弱。
- **信心**：中
- **建議**：E4 另外固定比對幾個已知的值（E1、E3 已經有一部分），或者寫明 E4 的目的只是確認排除規則。

### V-23　V24 的「the right line」
- **位置**：`traceability.md:542`
- **證據**：從「Server start」的切行規則（LF、CRLF、CR，先去掉 BOM）可以推出來，但這一列本身沒有寫出預期的行號。
- **信心**：低
- **建議**：每種輸入各寫出預期的 `line <n>`。

---

## 已核對、沒有問題的項目
- **「Server start」的 regex**：V1–V4、V20、V24 的每個輸入，結果都和預期相符（人工推演過），包括單行 guard 加 `import uvicorn; uvicorn.run(app)`、前後有空白的 `(`、`myapp.run(`、guard 後面接註解。
- **VA1**：寫了完整範例，也說明「…」是字面字元，V1、V2 可以逐字判定。
- **D13 表裡的「…」**：今天的句子（`fork-init.ts:1457`、`:1607`、`:1827`、`:1851`、`:1911`、`:1915`、`:2016`、`:2020`）都能用文字替換推出唯一的預覽文字。表後那句「Every other line stays」和 A8（`:1697`）、`:1765` 的現在式不衝突。
- **VA4 和 hook**：今天的 hook 驗證失敗就 `continue`、不跑分析（`challenge-lint-staged.ts:96-104`），和 VA4 的「validation 拒絕的不分析」一致。hook 驗的是 stash 之後的工作樹，被忽略的檔案不會被 stash，所以 N33 hook 部分的預期做得到。
- **HK1 第一處使用的位置**：在 stash 之前（`pre-commit.sh:457`），L21「`refs/stash` unchanged」做得到。L27 要的「寫入之後、`git add` 失敗之前」對應 `:608-609`，用 PATH 上的 git 替身可以造出來。
- **N14**：`create:challenge` 正好寫四個檔（`create-challenge.ts:393-396`），GI1 的「the four files」和 D5 的順序都能判定。
- **N12**：`pnpm build` 的順序是 wasm、keygen、`redirects:generate`、`docs:build`（`package.json:30`），N12 的「停在 `redirects:generate`」成立。
- **「YAML calls」表**：和目前的搜尋結果一致，E18 可以判定。
- **L30**：CW-E12 用 `jsonValue(message)` 印出（`messages.mjs:157`），「FA0 以 quoted form 印在一行」成立；`deps.checkpoint` 讓「解壓之後才拿掉權限」造得出來。
- **G7**：`GITHUB_REPOSITORY` 有設定時單獨決定是不是上游（`upstreamDecision.ts:26-28`），可以判定。
- **CI**：`ubuntu-*` runner 不以 root 執行，所以「CI Linux 上 L 區不得略過」做得到。
- **AC 和矩陣列的對應**：每條 AC 都對得到矩陣列，每個矩陣列也都歸到某條 AC。

---

P0：0、P1：4、P2：19
