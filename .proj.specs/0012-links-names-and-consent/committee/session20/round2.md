# Epic 0012 委員會：第二十次會議第二輪（T-0099 訊息字樣的定稿表決；字樣的最後一輪）

你是 wxl-platform 專案 epic 0012 設計委員會的委員。你所在的資料夾是 repository 的唯讀副本（T-0099 的 draft PR，b7f481f）。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

第一輪五位都有回覆。TQ17、TQ18、TQ19、TQ22、TQ23 五票一致選 A；TQ20 選 A（4：1）；TQ21 的第 2 項交給 T-0100（3：2），N50 的句子改窄；TQ24 只加 `source-ref.test.ts`（4：1）；標記列附條件核准。這些不再表決。（sol 第一輪寫到「首個測試前仍須使用者核准測試表」：使用者 2026-12-29 已答覆「委員會核准即可」，記在 `.proj.specs/OPEN-QUESTIONS.md` 的 OQ-041，只適用 epic 0012。）

這一輪只定字樣。下面是主席合併各委員建議後的**定稿**，每項投「同意」或「不同意」；不同意請給最小的替換（一句以內）。多數決定案，之後不再為字樣開會，作者照抄。`<k>` 是 `app` 或 `flag`；`<"v">` 是宣告的值（引號形式）；`<path>` 是 `src` 或 `src/…`（plain form）；`<"disk">` 是磁碟上的路徑、相對於 `src/`（引號形式）；`<example>` 是 `app.py` 或 `flag.txt`；`<file>` 是 `challenge.yaml`、`src/.fsignore` 或說明頁的路徑（plain form）；`<code>` 是系統的錯誤碼（plain form）。

- **G1（AF1）**：`<k> in challenge.yaml is an absolute path or begins with a drive letter: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.`　觸發：以 `/` 開頭；以 `\\` 開頭；一個英文字母加 `:` 開頭（含 `C:\x`、`C:/x`、`C:foo`）。判斷順序在 AF4 之前。單一個 `\` 開頭（`\x.py`）歸 AF4。（sol：`C:foo` 不是絕對路徑；opus 實測 `path.win32.isAbsolute('D:foo')` 是 false，但會走到另一個磁碟。）
- **G2（AF2）**：照作者原句。觸發：化簡後第一個**路徑片段**是 `..`（`..foo.py` 這種檔名不算）。
- **G3（AF3）**：`<k> in challenge.yaml does not end with a file name: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.`　觸發：空字串；化簡後是 `.`（例如 `sub/..`）；以 `/` 結尾（`app.py/`、`sub/`）。有檔名但磁碟上沒有，仍是今天的「找不到檔案」字樣。（astra 的句子；opus 原本建議去掉結尾的 `/` 再判斷，neon 建議歸 AF3，主席取後者：純字串就有答案。）
- **G4（AF4）**：`<k> in challenge.yaml holds a backslash: <"v">. Write / between folders; a file or folder whose own name holds a backslash has to be renamed.`（sol）
- **G5（AF5）**：照作者原句 `<k> in challenge.yaml goes through a symbolic link: <path>. Put the file or folder itself there.`　`<path>` 是路上第一個連結。
- **G6（AF6）**：`<k> in challenge.yaml names <path>, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as <example>.`　只在最後一段不是一般檔案時印。（opus、sol、neon：原句「Put the file itself there」在 `app: sub` 指到正常資料夾時會叫人把資料夾換掉。）
- **G7（AF7）**：`<k> in challenge.yaml is <"v">, but the file in src/ is named <"disk">: upper and lower case differ, and on some systems those are two names. Write <"disk"> in challenge.yaml.`　只在：沒有完全相同的名稱、兩邊各自轉成 NFC 後仍不同、只差大小寫、而且這樣的候選**只有一個**時印；只差 NFC／NFD 時接受、不印；候選不只一個時當作「找不到檔案」。整條路徑走得到一般檔案才印，否則先說 AF5、AF6、AF8 或「找不到檔案」。
- **G8（AF8）**：`<k> in challenge.yaml could not be checked: the system answered <code> for <path>. It was not read. Put that right, then run the command again.`　`<path>` 是失敗的那一層。（四位都要求拿掉「Check its permissions」。）
- **G9（IR1）**：`<file> is not, and does not lead to, a regular file. Put a regular file there.`（sol：說明頁與 `challenge.yaml` 跟著連結問，連到 FIFO 時「is not a regular file」說的是連結本身；neon：原句「Put the file itself there」對 FIFO 與資料夾不成立。）
- **G10（IR2）**：`<file> could not be checked: the system answered <code>. It was not read. Put that right, then run the command again.`
- **G11（沒寫在 `challenge.yaml` 的值）**：sol 指出 `flag` 可能是預設值，這時說「`flag` in challenge.yaml」不成立。請讀 `.vitepress/challenge/config.ts`、`declaration.ts` 與 `scripts/challenge-validate.ts`、`challenge-keygen.ts` 確認 `flag`（或 `app`）沒寫時有沒有預設值。若有，主席的定稿是：這時各句開頭的 `<k> in challenge.yaml` 換成 `<k>, which challenge.yaml leaves at <"v">,`（其餘不變；AF7 的最後一句換成 `Name the file <"v">, or write <"disk"> as <k> in challenge.yaml.`）。若沒有預設值，G11 不適用，請寫明證據。
- **G12（判斷順序）**：先看字串：AF1 → AF4 → AF3 → AF2；再看磁碟，由 `src` 往下逐層：是連結 → AF5；查不了 → AF8；不在 → 今天的「找不到檔案」（**終局：之後任何入口都不得再用宣告的寫法碰磁碟**）；最後一段不是一般檔案 → AF6；名稱只差大小寫 → AF7。接受之後一律用磁碟上的名稱開檔、去重、交給 git。

## 請交的回覆
台灣繁體中文，精簡。一張表 G1～G12 各一列：**票**（同意／不同意）、一句理由、不同意時的最小替換。G11 請附證據（檔案行號）。只輸出回覆本身。
