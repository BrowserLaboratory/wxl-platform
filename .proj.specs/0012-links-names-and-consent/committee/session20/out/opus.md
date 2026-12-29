# 第二十次會議：opus 的回覆（T-0099）

「實測」是本人在 macOS（APFS，不分大小寫）的拋棄式資料夾跑的；「讀碼」附行號；其餘標「推論」。沒有跑專案的程式、build 或測試，也沒有 Windows 與 Linux 的量測。
縮寫：TP＝`docs/reviews/test-plan-T-0099.md`，Q＝`review/T-0099-questions.md`，M＝`review/measure-T-0099.md`。

## 表一：投票

| 項目 | 票 | 理由 | 證據 |
|---|---|---|---|
| TQ17 | **A**，補寫法 | 只看字串就有答案，換機器不變。補：`C:foo`、`D:foo`、結尾的 `/`、`\x.py` | 實測：`path.win32.isAbsolute('D:foo')` 是 false，但 `win32.resolve('C:\r\src','D:foo')` 走到 D 槽。只問 `isAbsolute` 會漏 |
| TQ18 | **A**；NFC／NFD **接受** | 大小寫的答案每個系統應相同。NFC／NFD 肉眼看不出差別，不該要老師改。條件：之後一律用磁碟上的名稱，交給 git 的也是 | 實測：`core.precomposeunicode=false` 時，`.gitignore` 寫 NFC，`check-ignore` 對 NFC 名稱說忽略、對 NFD 說沒有，所以交哪個名稱會改變答案；`true` 時兩者相同 |
| TQ19 | `app`、`flag` **拒絕**；附檔 **A** | 印出來的名稱要真的存在 | `challenge-utils.ts` 的 `split(/[\\/]/)` 與 `replaceAll('\\','/')` |
| TQ20 | **A**，附條件 | keygen 讀同樣的檔，不含它 `pnpm build` 照樣卡住。條件：寫明 `src/.fsignore` **是連結**時，分析與 keygen 怎麼做（見反例 4） | TP「介面」只說 `challenge.yaml` 與說明頁跟著連結問，沒說 `.fsignore` |
| TQ21 | 沿用 GI4：**同意**。第 2 項：**交給 T-0100**，不列為永久限制。第 1、3 項：接受為已知限制 | 這個 commit 沒有讀到連結後面，之後 `challenge:validate` 與 build 都會停，不急；`pre-commit.sh` 現在改會和 T-0095 撞。但 N50 的字面要同時改準，不能讓 AC-24 帶著不成立的句子結案 | 讀碼：`pre-commit.sh:108` 的 `PRESCREEN` 只有 `platform/challenge/` 與 `platform/*/challenge/**`。推論：只要讓上層連結觸發 hook，最後的 `generate-redirects --staged` 就會以 PL-E07 停下（`writeRedirects` 先呼叫 `checkSourceLayout`），改動很小 |
| TQ22 | **A** | 和 D152 一致，而且在 `[skip]` 之前。C 會讓站台留著舊模組而 build 成功 | `challenge-keygen.ts:598-623` |
| TQ23 | **A** | 三個入口逐字相同（U1）比少說一次重要；B 會讓 `app` 那項看起來沒檢查 | Q 的 TQ23；`tests/pre-commit-sh.test.ts:2815-2826` |
| TQ24 | **同意**，只加一個檔 | Windows 的寫法只有在 Windows 上跑才算數；R1、R3 都在這個檔裡 | `.github/workflows/quality-gates.yml` 的 Windows job 只跑指名的檔案 |
| 標記列 ★ | **核准**，附反例 1、2、4 的補充 | 每條新規則都有對應的 TQ | TP |
| 標記列 ⛔ | **核准**，清單要補一項 | 漏了：`src` 或上層資料夾可以進入但不能列出（mode 311）的題目，今天通過，之後是 AF8 | 實測：311 的資料夾 `lstat` 成功、`readdir` 是 `EACCES` |
| 標記列 ✎ | **核准** | 列出的改寫都是期望值跟著規則走，沒有刪掉保護。`N45: … by a longer way` 的 `sub/../app.py` 仍然成立，不必改 | `tests/challenge-analyze.test.ts:529-545`、`tests/challenge-validate.test.ts:1163` |
| 「不由測試涵蓋」 | **核准**，補兩句 | (1) 上面 TQ21 的三個邊界。(2) 換掉連結之後，舊模組可能不重建（反例 5，若不修） | — |

## 表二：訊息字樣

| 代號 | 票 | 理由與替換句 |
|---|---|---|
| AF1 | **通過**，觸發條件要寫窄 | 字樣沒問題。條件寫成：以 `/` 開頭、磁碟代號加 `/` 或 `\`、或以 `\\` 開頭。單一個 `\` 開頭（`\x.py`）在 POSIX 是一般檔名，歸 AF4；`path.win32.isAbsolute` 對它回 true（實測），直接拿來用會說錯 |
| AF2 | **通過** | `../src/app.py` 也確實走出去過，指示正確 |
| AF3 | **要改** | 「names no file」容易讀成「檔案不存在」，和既有的 `src/x not found` 混淆。觸發條件是空字串，或化簡後就是 `src/` 本身。替換句：`<k> in challenge.yaml is empty or names the src/ folder itself: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.` |
| AF4 | **通過** | 兩種情況（當分隔用、檔名真的有）都說到。`..\x.py` 要改兩次才會過，可以接受 |
| AF5 | **通過** | 和 GI4 的指示一致。`<path>` 是路上第一個連結 |
| AF6 | **要改** | `app: sub` 指到正常的資料夾時，「Put the file itself there」等於叫人把資料夾換成檔案，可能刪掉還要用的東西。替換句：`<k> in challenge.yaml names <path>, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as <example>.` |
| AF7 | **要改** | 值不含 `src/`，後面的 `<path>` 卻是 `src/app.py`，「Write both the same way」會讓人寫成 `app: src/app.py`。替換句：`<k> in challenge.yaml is <"v">, but the file in src/ is named <"disk">: upper and lower case differ, and on some systems those are two names. Write <"disk"> in challenge.yaml.`（`<"disk">` 是磁碟上的路徑，**相對於 `src/`**，引號形式。）只在兩者各自轉成 NFC 之後仍不同、而且只差大小寫時才印；只差 NFC／NFD 時不印。整條路徑走得到一般檔案才印，否則先說 AF5、AF6、AF8 或「不在」 |
| AF8 | **要改** | 錯誤碼可能是 `EIO`、`ENAMETOOLONG`，「Check its permissions」就說得太多；檢查失敗的也可能是中間那一層，不是宣告「names」的東西。替換句：`<k> in challenge.yaml could not be checked: the system answered <code> for <path>. It was not read. Make sure that <path>, and every folder above it, can be opened, then run the command again.`（`<path>` 是失敗的那一層。） |
| IR1 | **通過** | 對 FIFO、資料夾、指到 FIFO 的連結都成立 |
| IR2 | **要改** | 理由同 AF8；`challenge.yaml` 與說明頁跟著連結問，所以真的會遇到 `ELOOP`（實測：指回自己的連結，`lstat` 成功、`stat` 是 `ELOOP`）。替換句：`<file> could not be checked: the system answered <code>. It was not read. Make sure that it, and every folder above it, can be opened, then run the command again.` |

跳脫：`<"v">` 引號形式、`<path>` plain form 已寫明；**`<file>` 與 `<code>` 沒有寫**，請補「plain form」。`<file>` 含 slug，不合規的 slug 也會走到這裡。

## 反例（計畫全過仍可能出錯）

1. **規則回答「不在」之後，入口又落回舊的 `existsSync(resolve(src, app))`。嚴重度：高。**
   「不在」要維持今天的字樣與結束碼，最省事的寫法就是接回舊的分支。但清單說沒有、檔案系統說有的情形是真的：實測 APFS 上磁碟是 `straße.py`、宣告 `STRASSE.py`，`lstat` 成功，`toLowerCase()` 比對卻不中；`s`／`ſ`、`σ`／`ς`、`ﬁ`／`fi` 也一樣。Windows 的 `D:foo`、8.3 短檔名、`app.py::$DATA` 同理（推論），其中 `D:foo` 會讀到 `src/` 外，正是這張票要擋的事。R3 只測函式本身，守不住入口。
   **補**：介面寫明「不在就是終局，入口不得再用宣告的字串碰磁碟」。U1 加 `STRASSE.py` 對 `straße.py`（先用探測檔判定檔案系統），三個入口都是「不在」，keygen 的產物不變。R1 加 `C:foo`、`D:foo`。

2. **規則接受了，入口卻用宣告的寫法開檔。嚴重度：中，而且 macOS 測不出來。**
   NFC 的宣告對 NFD 的磁碟：在 macOS 兩種寫法都打得開（實測），在 Linux 用宣告的寫法是 `ENOENT`（推論）。A1、K1 的 NFD 案例斷言「只有一份」，若開檔用宣告、去重用磁碟名稱，在 macOS 會通過，使用者在 Linux 才遇到未處理的錯誤。驗證的 `named` 同樣用 `insideSrc` 的宣告寫法交給 git（`challenge-validate.ts:196-204`），同一個檔會被問兩次。
   **補**：V1 加 NFD 案例，斷言交給 git 的路徑只有磁碟那一個；A1、K1、V1 的這些案例要在 Linux 的 CI job 跑，不可只限 macOS；mutation 用「開檔改回宣告的寫法」。

3. **只改 `linkedFolders`，忘了 `isDeclarationLinked`。嚴重度：中。**
   L1 與 hook 在驗證**之前**各自用它決定要不要 `existsSync`（`challenge-verify.ts:328`、`challenge-lint-staged.ts:133-137`），而它只看題目自己的資料夾與 `challenge.yaml`。漏改時，hook 會看到連結後面，並說 `incomplete challenge (missing challenge.yaml)`，不指名連結。V3 有「連結後面沒有這一題」，但那是 L1；H1 沒有。
   **補**：H1 加「上層是連結，後面有題目資料夾但沒有 `challenge.yaml`」。

4. **`src/.fsignore` 是連結時，分析與 keygen 的答案沒有定。嚴重度：中。**
   用 `lstat` 問，指到一般檔案的連結也會以 IR1 拒絕，`pnpm build` 從可以變成停下，而「既有靶場會看到的改變」沒有列；只擋 `lstat` 是 FIFO 的，連到 FIFO 的連結照樣卡住。計畫兩種寫法都會通過。
   **建議**：驗證不變（`git` 指名連結，不印 `.fsignore` 那一項）；分析與 keygen 用 `stat` 問：指到一般檔案照今天讀（TQ14、TB1），指到 FIFO 或資料夾是 IR1。**補**：A1、K1 各加這兩例。

5. **改好之後 keygen 仍留著舊的、含外部內容的模組。嚴重度：中。**
   今天 `app` 是連結時會打包外面的檔案（M 第 2 節）。老師照 AF5 把檔案本身放回來，若用 `mv` 或 `cp -p`，修改時間早於模組，`isOutputStale` 只比 mtime（`challenge-keygen.ts:276-287`），結果是 `[skip]`，網站繼續發布舊內容（讀碼推論）。AF6、AF7 不受影響，因為要改宣告。
   **補**：最小的處理是列入已知限制，並在升級說明請用過連結的題目跑一次 `challenge:keygen <slug> --force`。不建議在這張票改新舊判斷。

6. **靶場放在連結底下被擋掉，或測試只因平台而過。嚴重度：中。**
   計畫的四個上層都從 `root/platform` 起算，設計上不會誤擋；但若實作改成一路往上看到根，沒有一列明文守住。macOS 的 `tmpdir()` 本來就在連結底下（`/var`），夾具沒有先取 `realpath` 時會碰巧抓到；取了 `realpath` 的夾具（如 `rangeGit.ts:46`）與 Linux 都抓不到。
   **補**：V3 加「靶場根目錄本身是連結，它的上一層也是」：照樣通過；自己建立連結，不靠 `tmpdir()`。

另外兩個小缺口：
- keygen 的 `main` 為了舊欄位會先讀全部宣告（`challenge-keygen.ts:834`）。`challenge.yaml` 是 FIFO 時，那個迴圈應**略過**，等輪到它才拒絕，否則「前面的題目照常完成」不成立。K1 請明寫：第二題的 `challenge.yaml` 是 FIFO，第一題有做完。
- R1 沒有結尾的 `/`。今天 `path.resolve` 會去掉它，所以 `flag: flag.txt/` 通過；`lstat('a.py/')` 則是 `ENOTDIR`（實測）。建議去掉後照常判斷：`flag.txt/` 接受，`sub/` 是 AF6。

檢查與開檔之間換檔：維持 TB1 的界限即可。實測以 `O_NONBLOCK` 開 FIFO 不會等，之後 `fstat` 可認出它不是一般檔案；但這超出本票，不要求。

## 規格要改的地方

- **N45**：由 N49 取代，並寫明被拒絕的 `app`、`flag` 不交給 git、內容分析也不讀。
- **N49**：補「by the string first: a drive or UNC path is absolute on every system; a name with `\`, or whose letter case differs from the disk's, is refused; NFC and NFD of one name are one file, under the name the disk has. "Not there" is final: no tool then opens the declared spelling.」並寫明 keygen 在 `[skip]` 之前判斷。
- **N50**：把「the hook」限定為「the hook, when the commit also changes a file of a challenge」，並加「A commit that stages only a new link above the challenges passes the hook, until T-0100; `challenge:validate` and the build stop at it with PL-E07.」另列 `core.symlinks` 為 false 與「連結只在磁碟上」兩個限制。
- **N51**：補 `challenge:analyze`、`--layers L2` 與 keygen；資料夾同一句；`.fsignore` 是連結時的答案（反例 4）。
- **AC-24**：「validation neither reads … nor waits」改成「validation, content analysis and keygen do not wait for a FIFO at a file they open by name」，否則比 N51 窄。一般附檔不在內。
- **D21、TB1**：刪掉「大小寫、反斜線算兩次」、「`\` 印成 `/`」與「`challenge:analyze` also waits for a `.fsignore`」；一般附檔是 FIFO 的限制保留。
- **"source files"（第 33 行）**：「An `app` or `flag` that points outside `src/` is not one of them」後面加「and is refused (N49)」。
- **N33**：上層連結的已知限制改成只剩 N50 那幾項。
- **"Canonical strings"、X5**：加 AF1–AF8、IR1、IR2 的定稿、各值的跳脫形式，以及判斷順序：字串（AF1 → AF4 → AF3 → AF2），再看磁碟（AF5、AF8、不在、AF6，最後 AF7）。

**範圍**：R4（一般附檔的反斜線）不在 N49–N51，但票的 Notes 明文交過來，留下。`pre-commit.sh`、一般附檔的 FIFO 與指回自己的連結，都不要進這張票。

這份 test plan 補上反例 1–4、6 的案例、兩個小缺口與表二的替換句，並把反例 5 寫進已知限制之後，可以定案。
