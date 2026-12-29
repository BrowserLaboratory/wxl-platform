# T-0099 送委員會的問題

> **已由委員會第二十次會議決定**（[`committee/session20/decision-20.md`](../committee/session20/decision-20.md)）。下面是送審時的原稿；字樣以規格的「Canonical strings」為準，不要用這裡的。

日期：2026-12-29。事實的出處是 [`measure-T-0099.md`](measure-T-0099.md)，test plan 是 [`docs/reviews/test-plan-T-0099.md`](../../../docs/reviews/test-plan-T-0099.md)。編號接在 T-0096 的 TQ16 之後。反方檢查的摘錄與處置在 [`docs/reviews/test-plan-T-0099-challenge.md`](../../../docs/reviews/test-plan-T-0099-challenge.md)。

## TQ17：哪些寫法算「在 `src/` 底下」

- **事實**：N49 說「absolute、leads out of `src/`」；第十三次決議說「絕對路徑與 `../` 都拒絕」。T-0096 的測試接受 `./app.py` 與 `sub/../app.py`。`../src/app.py` 繞出去再回來，今天可以用。
- **A**：先把字串化簡再看：化簡後以 `..` 開頭就拒絕。`sub/../app.py` 接受，`../src/app.py` 拒絕，指到自己 `src/` 裡的絕對路徑也拒絕（換一台機器就不對）。
- **B**：出現任何 `..` 就拒絕，連 `sub/../app.py` 也是。規則最好懂；代價是要改 T-0096 剛定的案例，多拒絕一種無害的寫法。
- **C**：只看解析後的位置，`../src/app.py` 也接受。代價：和第十三次決議的字面不合。
- **建議 A**。

## TQ18：大小寫與磁碟不同

- **事實**：`App.py` 對 `app.py` 在 macOS 通過，檔案算兩次、打包兩次；在分大小寫的檔案系統上找不到檔案。第十八次決議把「一個檔只有一種寫法」交給這張票。
- **A**：拒絕，並說出磁碟上的名稱。每個系統的答案相同。代價：在 macOS、Windows 上今天能用的題目會停下；在分大小寫的系統上，訊息從「找不到」變成指出大小寫，keygen 也從 `[skip]`（結束碼 0）變成結束碼 1。
- **B**：接受，改用磁碟上的名稱，只算一次。代價：老師的電腦可以、CI 的 Linux 不行，這個差別繼續存在。
- **建議 A**。
- **附帶**：NFC 與 NFD（例如 `é` 的兩種存法）今天也算兩次，票沒有寫到。建議**接受**並用磁碟上的名稱去重，不拒絕：畫面上兩者看起來一樣，要老師改看不出差別的字沒有道理；git 在 macOS 上通常也會把檔名轉成 NFC（`core.precomposeunicode`，沒有量）。

## TQ19：反斜線

- **事實**：在 Windows 上 `\` 是資料夾分隔，在其他系統是檔名的一部分。keygen 的掃描把 `\` 一律當成 `/`，所以 `a\b.txt` 打包成 `/a/b.txt`，旁邊真的有 `a/b.txt` 時兩個撞名。
- **`app`、`flag`**：建議拒絕含 `\` 的寫法，請老師用 `/`。
- **一般附檔**，**A**：掃描改用系統的分隔符號，`a\b.txt` 就叫 `/a\b.txt`，清單與 payload 都不再撞名。代價：這種檔案在題目裡的路徑會變，要改一個既有測試。**B**：不改，列為已知限制。
- **建議 A**。改動在兩個掃描函式各一處，而且印出來的名稱才是存在的檔案。

## TQ20：FIFO 與其他不是一般檔案的東西，管到哪裡

- **事實**：N51 只說驗證；第十八次決議加上 `challenge:analyze` 與單跑 L2。keygen 今天也會一直等 `.fsignore`、`challenge.yaml`。`src/` 的一般附檔是 FIFO 時，分析、keygen 與 hook 都會等；兩個指回自己的連結讓掃描停不下來。後兩項第十四次決議說可以併入這張票評估。
- **A**：會打開的四種檔案（`challenge.yaml`、`.fsignore`、`flag` 與 `app`、說明頁）在驗證、分析、L2 與 **keygen** 都先判斷；資料夾也用同一句。一般附檔與指回自己的連結仍是候選票。
- **B**：A 再加上一般附檔是 FIFO 時拒絕。代價：多一條「附檔必須是一般檔案」的規則。
- **C**：只照字面，不含 keygen。代價：`pnpm build` 會一直等同一個檔案。
- **建議 A**。git 帶不了 FIFO，一般附檔的情形只能從複製來的資料夾進來；連結的那一項要先決定附檔的連結跟不跟，屬於 TQ14 接受的範圍。

## TQ21：上層資料夾是連結時怎麼說，以及 hook 的三個邊界

- **事實**：直接在 L1 呼叫版面檢查，L1 的測試檔有 6 個案例失敗。把既有的連結檢查往上多看兩層、沿用 GI4 的字樣，則沒有失敗。
- **建議**：沿用 GI4，訊息是 `platform/challenge is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there`，不新增字樣。`challenge:validate` 指令仍先停在 PL-E07。
- 下面三項建議列為**已知限制**，前兩項要改 `pre-commit.sh` 才補得起來：
  1. 連結只在磁碟上時，擋下 commit 的是 git 的 stash，印的是 git 的話，不是 GI4。沒有新 commit，也沒有讀到連結後面。
  2. **只暫存一個新的上層連結、沒有任何題目檔時，commit 會成功**。`challenge:validate` 與 `pnpm build` 之後會以 PL-E07 停下。N50 的字面是「hook 拒絕」，所以這一項要請委員會明確接受，或另開票。
  3. `core.symlinks` 是 false 時擋得下來，但說的是 `challenge.yaml not found`。
- **附帶**：`challenge:analyze` 與單跑 L2 在上層是連結時照樣讀過去；N50 只寫 L1 與 hook，建議維持。

## TQ22：keygen 遇到被拒絕的題目

- **事實**：今天宣告壞掉時 keygen 停下整次執行（D152：前面的做完，後面的不動）；找不到 app 時只印 `[skip]`、結束碼 0。模組比輸入新時，今天連看都不看就 `[skip]`。
- **A**：比照 D152：在 `[skip]` 的判斷之前檢查，印理由，結束碼 1，停在那一題。已經存在的 `runtime.wasm` 不刪。
- **B**：先檢查全部題目，有一題不對就一題也不打包。代價：和 D152 不同的第二種做法。
- **C**：比照找不到檔案，印一行就跳過，結束碼 0。代價：`pnpm build` 會成功，網站上少一題或留著舊的模組。
- **建議 A**。

## TQ23：`app` 是連結時，兩項檢查都說

- **事實**：今天 `app` 是連結時，`app` 那一項通過，`git` 那一項指名連結。N49 要求用同一條規則拒絕並說明原因。
- **A**：兩項都失敗，各說各的。**B**：`app` 那一項不印，只留 `git`。**C**：`app`、`flag` 說了的連結，`git` 就不再重複；代價是要改 N38 已經固定的 `git` 字樣。
- **建議 A**：B 會讓三個入口的說法不同。代價是同一個連結說兩次；`src` 本身是連結時說三次（`app`、`flag`、`git`），而且 `tests/pre-commit-sh.test.ts` 有一個案例固定了 `✗ door` 的下一行是 `git`，要改寫。那個檔案 T-0095 正在改，所以等它落地再動。

## TQ24：把規則的測試加進 Windows job

- **事實**：Windows job 只跑指名的幾個測試檔。這條規則有磁碟代號、UNC、`::$DATA` 與大小寫，都還沒有在 Windows 上量過。
- **建議**：加上 `tests/unit/scripts/source-ref.test.ts` 一個檔案。另一個選項是連 `tests/challenge-analyze.test.ts` 一起加；它有沒有在 Windows 上過得了還不知道，所以仍留在候選清單。

## 訊息字樣（請委員會定稿）

`<k>` 是 `app` 或 `flag`；`<"v">` 是宣告裡的值，引號形式；`<path>` 是 `src` 或 `src/…`，plain form；`<example>` 是 `app.py` 或 `flag.txt`。

| 代號 | 什麼時候 | 全文 |
|---|---|---|
| AF1 | 絕對路徑 | `<k> in challenge.yaml is an absolute path: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.` |
| AF2 | 走出 `src/` | `<k> in challenge.yaml leads out of src/: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.` |
| AF3 | 沒有檔名 | `<k> in challenge.yaml names no file: <"v">. Name a file inside the challenge's own src/ folder, by its path from there, such as <example>.` |
| AF4 | 反斜線 | `<k> in challenge.yaml holds a backslash: <"v">. Write / between folders; a file whose own name holds a backslash has to be renamed.` |
| AF5 | 連結 | `<k> in challenge.yaml goes through a symbolic link: <path>. Put the file or folder itself there.` |
| AF6 | 不是一般檔案 | `<k> in challenge.yaml names <path>, which is not a regular file. Put the file itself there.` |
| AF7 | 大小寫不同 | `<k> in challenge.yaml is <"v">, but the name on the disk is <path>. Write both the same way: on some systems upper and lower case are different names.` |
| AF8 | 無法判斷 | `<k> in challenge.yaml names <path>, which could not be checked (<code>). Check its permissions.` |
| IR1 | 會打開的檔案不是一般檔案 | `<file> is not a regular file. Put the file itself there.` |
| IR2 | 會打開的檔案無法判斷 | `<file> could not be checked (<code>). Check its permissions.` |

`<file>` 是 `platform/challenge/<slug>/challenge.yaml`、`src/.fsignore` 或 `platform/<L>/challenge/<slug>/index.md`。

各出口的前綴沿用今天的：驗證 `✗ app: `（IR 是 `✗ declaration: `、`✗ .fsignore: `、`✗ brief (<L>): `）；hook `  - app: `；`challenge:analyze` `    - `；L2 `analyze errors: `；keygen `[<slug>] `，寫到 stderr。L1 的理由仍然只有檢查的名稱。上層連結沿用 GI4。「不在」沿用今天的三種字樣。

`src/.fsignore` 是資料夾時，今天的字樣是 `parse error: EISDIR…`，會換成 IR1。
