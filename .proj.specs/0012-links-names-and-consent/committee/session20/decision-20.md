# Epic 0012 委員會決議：第二十次會議（T-0099 的 test plan、TQ17–TQ24、訊息字樣定稿）

日期：2026-12-29。材料：T-0099 的 draft PR #147（`b7f481f`），只有 test plan、量測、反方檢查與問題檔。

**出席**：第一輪主席（Fable）、opus、astra、sol、neon 五位；第二輪主席、opus、astra、sol 四位（neon 沒有輸出，主席等到它的行程結束才計票）。opus 第一輪在 macOS（APFS，不分大小寫）的拋棄式資料夾實測；其餘讀碼。Windows 與 Linux 沒有人量過。

| 項 | 決議 | 票 |
|---|---|---|
| **TQ17** 哪些寫法算在 `src/` 底下 | **A**：化簡後第一個**路徑片段**是 `..` 才拒絕（`..foo.py` 是檔名，不算）；`sub/../app.py` 接受；另外擋下帶磁碟代號的寫法（含 `C:foo`）與結尾的 `/` | 5：0 |
| **TQ18** 大小寫與磁碟不同 | **A**：拒絕並指出磁碟上的名稱；NFC／NFD 接受、只算一次，之後一律用磁碟上的名稱（開檔、去重、交給 git）；完全相同的名稱優先，候選不只一個時不猜 | 5：0 |
| **TQ19** 反斜線 | **A**：`app`、`flag` 拒絕；附檔保留原名，兩個掃描函式一起改，不再撞名 | 5：0 |
| **TQ20** FIFO 管到哪裡 | **A**：會依名稱打開的檔案都管，含 keygen；一般附檔的 FIFO 與指回自己的連結留在候選 | 4：1（sol：一般附檔也要管） |
| **TQ21** 上層連結 | 字樣沿用 GI4（5：0）。第 2 項「只暫存一個新的上層連結時 commit 成功」**交給 T-0100**，這張票不碰 `scripts/pre-commit.sh`，N50 的句子改窄；第 1、3 項接受為已知限制 | 第 2 項 3：2（astra、sol：應在這張票改） |
| **TQ22** keygen 遇到被拒絕的題目 | **A**：比照 D152，結束碼 1，停在那一題；判斷在 `[skip]` 之前 | 5：0 |
| **TQ23** `app` 是連結時 | **A**：`app` 與 `git` 兩項都說 | 5：0 |
| **TQ24** Windows job | 只加 `tests/unit/scripts/source-ref.test.ts`；文件不可寫成分析、keygen、hook 已在 Windows 驗證 | 4：1（sol：再加 `challenge-analyze.test.ts`；neon 推論那個檔在沒有開發者模式的 Windows 建連結會 `EPERM`） |
| **標記列** ★、⛔、✎ 與「不由測試涵蓋」 | 核准，條件是補完下面的案例與清單 | 5：0 |
| **字樣** G1～G10 | 照定稿 | 第二輪 4：0 |
| **G11** 沒寫在 `challenge.yaml` 的值 | 適用；開頭用 sol 的寫法 | 概念 4：0；主席原稿的開頭 3：1，主席改採 sol 較準確的版本 |
| **G12** 判斷順序 | 照定稿，「不在」的定義照 opus、sol 的修正 | 同意 2（主席、astra）：不同意 2（opus、sol）；兩位指出的是正確性問題，主席採納 |

## 訊息字樣定稿（作者照抄進規格與程式，不再自行改寫）

`<k>` 是 `app` 或 `flag`；`<"v">` 是宣告的值（引號形式）；`<path>` 是 `src` 或 `src/…`（plain form）；`<"disk">` 是磁碟上的路徑、相對於 `src/`（引號形式）；`<example>` 是 `app.py` 或 `flag.txt`；`<file>` 是 `challenge.yaml`、`src/.fsignore` 或說明頁的路徑（plain form）；`<code>` 是系統的錯誤碼（plain form）。各出口的前綴與「找不到檔案」的字樣維持今天的樣子。

- **AF1**：`<k> in challenge.yaml is an absolute path or begins with a drive letter: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.`　觸發：以 `/` 開頭；以 `\\` 開頭；一個英文字母加 `:` 開頭（含 `C:\x`、`C:/x`、`C:foo`）。單一個 `\` 開頭（`\x.py`）歸 AF4。
- **AF2**：`<k> in challenge.yaml leads out of src/: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.`　觸發：化簡後第一個路徑片段是 `..`。
- **AF3**：`<k> in challenge.yaml does not end with a file name: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.`　觸發：空字串；化簡後是 `.`；以 `/` 結尾。有檔名但磁碟上沒有，仍是今天的「找不到檔案」。
- **AF4**：`<k> in challenge.yaml holds a backslash: <"v">. Write / between folders; a file or folder whose own name holds a backslash has to be renamed.`
- **AF5**：`<k> in challenge.yaml goes through a symbolic link: <path>. Put the file or folder itself there.`　`<path>` 是路上第一個連結。
- **AF6**：`<k> in challenge.yaml names <path>, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as <example>.`　只在最後一段不是一般檔案時印。
- **AF7**：`<k> in challenge.yaml is <"v">, but the file in src/ is named <"disk">: upper and lower case differ, and on some systems those are two names. Write <"disk"> in challenge.yaml.`
- **AF8**：`<k> in challenge.yaml could not be checked: the system answered <code> for <path>. It was not read. Put that right, then run the command again.`　`<path>` 是失敗的那一層。
- **IR1**：`<file> is not, and does not lead to, a regular file. Put a regular file there.`
- **IR2**：`<file> could not be checked: the system answered <code>. It was not read. Put that right, then run the command again.`
- **沒寫在 `challenge.yaml` 的值**（G11）：入口用的是預設值時（`flag` 沒寫：驗證、分析、keygen 都用 `flag.txt`；`app` 沒寫：分析與 keygen 用 `app.py`，驗證先以缺必填欄位拒絕），各句開頭的 `<k> in challenge.yaml` 換成 `<k>, which defaults to <"v"> when omitted from challenge.yaml,`；AF7 的最後一句換成 `Name the file <"v">, or write <"disk"> as <k> in challenge.yaml.`　規則要由呼叫端告知「這個值是不是預設」（`declaration.ts` 不補預設值）。只影響 AF5～AF8（預設值是固定的，AF1～AF4 不會發生）。
- **判斷順序**（G12）：先看字串：AF1 → AF4 → AF3 → AF2。再看磁碟，由 `src` 往下逐層，每一層**用那個資料夾實際列出的名稱比對**：依序取完全相同的、NFC 後相同而且唯一的、只差大小寫而且唯一的。是連結 → AF5；查不了 → AF8；**沒有唯一的候選，或上一層不是資料夾 → 今天的「找不到檔案」，而且是終局：之後任何入口都不得再用宣告的寫法碰磁碟**；最後一段不是一般檔案 → AF6；走到一般檔案、而途中有任何一層是靠「只差大小寫」比上的 → AF7。接受之後一律用磁碟上的名稱。
  - 修正的理由（opus、sol）：照主席原稿先用宣告的寫法問磁碟，在分大小寫的系統上 `App.py` 對 `app.py` 會先成為「找不到檔案」，AF7 永遠印不到，而 macOS 卻印 AF7，違反 TQ18「每個系統答案相同」。
- 值含 NUL 時 Node 的 `lstat` 丟的是參數錯誤，不是系統的回答：不可印成 AF8，維持今天的「找不到檔案」（opus）。

## test plan 定案前要補（條件）

1. **「不在」是終局**（opus 實測，高）：APFS 上磁碟是 `straße.py`、宣告 `STRASSE.py`，`lstat` 成功，但 `toLowerCase()` 比對不中；`s`／`ſ`、`σ`／`ς`、`ﬁ`／`fi` 也一樣；Windows 的 `D:foo`、8.3 短檔名、`app.py::$DATA` 同理（推論）。規則說「不在」之後，入口若落回舊的 `existsSync(resolve(src, app))` 就繞過了這張票。介面寫明這一句；U1 加 `STRASSE.py` 對 `straße.py`（先用探測檔判定檔案系統），三個入口都是「找不到檔案」、keygen 的產物不變；R1 加 `C:foo`、`D:foo`。
2. **接受之後用磁碟上的名稱**（opus，中；macOS 測不出來）：NFC 的宣告對 NFD 的磁碟，macOS 兩種寫法都打得開（實測），Linux 用宣告的寫法是 `ENOENT`（推論）。`core.precomposeunicode=false` 時交哪個名稱給 git 會改變 `check-ignore` 的答案（實測）。V1 加 NFD 案例，斷言交給 git 的路徑只有磁碟那一個；A1、K1、V1 的這些案例要在 Linux 的 CI job 跑；mutation 用「開檔改回宣告的寫法」。
3. **`isDeclarationLinked` 也要改**（opus，中）：L1 與 hook 在驗證之前各自用它決定要不要 `existsSync`，它只看題目自己的資料夾與 `challenge.yaml`。H1 加「上層是連結，後面有題目資料夾但沒有 `challenge.yaml`」：指名連結，不說「incomplete challenge」。
4. **`src/.fsignore` 是連結時的答案**（opus，中；astra 的一致性條件同方向）：驗證不變（`git` 指名連結，不印 `.fsignore` 那一項）；分析與 keygen 用 `stat` 問：指到一般檔案照今天讀（TQ14、TB1），指到 FIFO 或資料夾是 IR1。A1、K1 各加這兩例。說明頁是 FIFO 時，分析與單跑 L2 要一致地拒絕、不啟動 keygen（astra）。
5. **靶場放在連結底下不可被擋**（opus、主席）：V3 加「靶場根目錄本身是連結，它的上一層也是」：照樣通過；連結自己建立，不靠 `tmpdir()`（macOS 的暫存資料夾本來就在連結底下，會碰巧通過或碰巧失敗）。
6. **keygen 的細節**（opus）：`main` 為了舊欄位會先讀全部宣告；`challenge.yaml` 是 FIFO 的那一題在那個迴圈要略過、輪到它才拒絕。K1 明寫：第二題的 `challenge.yaml` 是 FIFO，第一題有做完。
7. **⛔ 清單補兩項**：`src` 或上層資料夾可以進入但不能列出（mode 311）的題目，今天通過，之後是 AF8（opus 實測）；`flag: flag.txt/` 今天通過（`path.resolve` 會去掉結尾的 `/`），之後是 AF3。neon：A1、L1 補 ★（IR1 擴到資料夾），H1 補 ⛔。
8. **已知限制**：改好之後 keygen 可能留著舊的、含外部內容的模組（老師用 `mv` 或 `cp -p` 把檔案放回來時修改時間早於模組，`isOutputStale` 只比 mtime；opus 讀碼推論）。不在這張票改新舊判斷；寫進已知限制與發布說明要寫的事項（請用過連結的題目跑一次 `challenge:keygen <slug> --force`）。TQ21 的三個邊界、檢查與開檔之間的競態（TB1）、硬連結也寫進「不由測試涵蓋」。
9. **測試不讀機器的設定與檔案系統特性**：大小寫與正規化的案例先探測檔案系統再決定期望值，兩種檔案系統各有明寫的期望；每個 FIFO 案例在子行程跑、有時限；隔離的環境照先前幾張票的做法。
10. **規格要改的地方**（逐條自審，列進「沒有經過對抗式審查的規範內容」）：N45 由 N49 取代；N49（字串先判、磁碟代號、反斜線、大小寫、NFC／NFD、「不在」是終局、keygen 在 `[skip]` 之前）；N50 限定為「commit 也改到題目的檔案時」，並寫明只暫存上層連結的 commit 在 T-0100 之前會通過、`challenge:validate` 與 build 會以 PL-E07 停下；N51 補 `challenge:analyze`、`--layers L2`、keygen 與 `.fsignore` 是連結的答案；AC-24 的句子照 N51 改寬；D21、TB1 刪掉已不成立的限制；"source files"、N33、"Canonical strings"、X5 同步。票檔第 13 行的規格版號更新。
11. **T-0100 的票檔 Notes 補一項**（T-0100 在 T-0095 的分支上，等它落地後由這張票的 PR 改）：只暫存一個新的上層連結時讓 hook 被觸發；opus 的推論是只要觸發，最後的 `generate-redirects --staged` 就會以 PL-E07 停下，改動很小，實作前要量。
12. `tests/pre-commit-sh.test.ts` 有一例要改寫（✎）：等 T-0095 落地、rebase 之後再動。

## 主席的說明

- 作者擬的十句裡委員要求改七句；原因和 T-0095 相同：說了工具不知道的事（錯誤碼不是權限問題卻叫人檢查權限），或指示會誤導（叫人把正常的資料夾換成檔案、把 `src/` 寫進宣告）。
- G11 主席原稿寫「which challenge.yaml leaves at」，sol 指出那把預設值說成 YAML 留下的值；主席改採 sol 的句子。G12 主席原稿有正確性問題，由 opus、sol 抓到。
- TQ21 第 2 項的少數意見（astra、sol）：這直接違反這張票的 N50，不該用「檔案重疊」當理由延後。多數的理由：那個 commit 沒有讀到連結後面，之後的檢查與 build 都會停；`pre-commit.sh` 正被 T-0095 改、T-0100 還要改。處置是把 N50 的句子改準，不讓 AC-24 帶著不成立的句子結案，並把修正排進 T-0100。
- sol 第一輪提到首個測試前要使用者核准測試表：使用者 2026-12-29 已答覆「委員會核准即可」（OQ-041，只適用 epic 0012）。
- 定案程序：作者照本決議改 test plan 與規格（字樣照抄），回報 head 與改了哪些列；主席逐字比對字樣後回覆定案，不再開會，除非出現新的設計選擇。

## 主席的核對紀錄（2026-12-29，test plan 與規格第 12 版，`b01eff0`）

主席用腳本比對：AF2～AF8、IR1、IR2 與預設值的兩句和定稿逐字相同，AF1 逐字在規格的 AF1 列；判斷順序與「不在是終局」寫在 "Canonical strings" 與 N49。test plan 定案，T-0099 進階段 2。作者列出的四種讀法，主席確認都在決議的意思之內：

1. IR1、IR2 的 `<file>` 對宣告檔印 `challenge.yaml` 這個名稱（和 GI4 相同，題目名稱在前綴裡）。
2. 逐層比對從 `src` 裡面開始；`src` 本身用 `lstat` 直接問（它不是老師宣告的名稱）。
3. `src/.fsignore` 是沒有指到東西的連結時，分析與 keygen 照今天當成沒有；問不了（`ELOOP`）是 IR2。驗證仍由 `git` 指名那個連結。
4. AF1 對「一個英文字母加 `:`」在每個系統都適用（決議寫「字串先判、每個系統答案相同」）；macOS 與 Linux 上叫 `a:b.py` 的檔案因此被拒絕，列入 ⛔ 與發布說明要寫的事項。
