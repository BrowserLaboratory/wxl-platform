# Spec 0012 第 10 版：新增的規範內容與自審

日期：2026-12-29。來源是委員會第十四次會議（[`../committee/session14/decision-14.md`](../committee/session14/decision-14.md)）。**沒有經過對抗式審查**，和第 6 到第 9 版的自審一起列在 PR 描述裡。委員標為實測或推論的，作者都另外量過，見下面的「採用前的實測」。

| # | 新增或改寫 | 自審 | 出口 |
|---|---|---|---|
| 1 | 分析的集合：掃描後留下的檔案，加上 `src/` 底下 `app` 指到的檔案，同一路徑只算一次 | 和 keygen 真正打包的一致（實測）。flag 不必另外加：`.fsignore` 指名它時 keygen 就不打包。N45 仍成立：`app` 指到 `src/` 之外時不看它，所以也不在清單裡；決議只說「一定算在內」，這裡用 N45 收住邊界。`app` 是資料夾時不算檔案 | D21、V5、VA5 |
| 2 | 讀不了或解析不了的 `.fsignore` 當成沒有 | 只影響單獨執行的兩個入口，因為 L1 會先失敗。內建的排除規則照用 | D21 |
| 3 | 連結照 keygen 的方式跟過去；指回自己的連結讓掃描停不下來 | 不是新行為，今天就是如此。寫在 TB1 的「不保護」與 D21，沒有承諾 T-0099 會全部處理 | D21、TB1；A9 |
| 4 | 同一份內容包含宣告、app、附檔與 `.fsignore` | hook 用 stash 讓磁碟等於暫存的內容，不必改 hook。未追蹤的 `.fsignore` 在 hook 執行期間看不到，實測如此 | D22、V9、V10 |
| 5 | 式子逐行套用；依宣告的 backend 與 app 判定 | 原文就有「The text is split」，這裡只補上不能對整份文字比對。副檔名不符的題目由 L1 擋，單獨的 L2 仍要指出 problem | "Server start"、V4 |
| 6 | 兩種漏掉的寫法、一種誤擋，列為已知限制 | 式子沒有改。三種都有測試固定，改式子時會被看見 | "Server start"、V4、V20 |
| 7 | VA1、VA2 印給人看時用 plain form，JSON 保留原值 | L2 現有的理由逐一看過：`analyze errors: `、`analyze could not discover `、`challenge.yaml not found: `、`keygen `、`runtime.wasm `、`wasm-tools `、`PL-E0…`，沒有一個以 `analyze: ` 開頭。`analyze errors: ` 差一個字，前綴要含冒號與空白。只看 `reason` 不看層會誤中 L4，所以兩個條件都要 | VA3、X9、X10、V9 |
| 8 | 小寫的 flag 過不了 L4 | 只寫明，不改 L4；列候選 | V7 |

第 8 階段更正的事實，以及第十八次會議追認與要求的內容：

| # | 改寫 | 依據 |
|---|---|---|
| 9 | V23 原本寫「改之前，頁面的 Network 面板列出 `/` 回 503」，不正確 | 建置後的網站實測：頁面 95 秒內沒有送出任何請求，Repeater 的 Send 按不下去。看得到 503 的只有程式直接呼叫 `__wxlDispatch` 的請求；第 1 節量測裡 Network 面板的那一筆 503 就是量測腳本送的。VA1 的文字沒有提到 503，不受影響 |
| 10 | TB1 補上：分析也會跟著連結讀 `.fsignore` 與 app，附檔是 FIFO 時會一直等 | 安全審查 F2、F3、F13 的查驗結果；只是把 TQ14 已接受的行為寫完整，FIFO 的 `.fsignore` 那一點是新的 |
| 11 | D24、D25、V16、V19、V22：不推薦也不代辦；不在選項裡的回覆不算同意；只代改靶場裡的 `.gitignore`；不主動 `git init` | 第十八次決議 Q2–Q4。和「使用者要求時可以改」不互斥：範圍縮小，要求本身仍是有效回覆。直接給新名稱也算有效，否則會和「其他回覆一律再問」相衝 |
| 12 | D21 與規格正文：讀不了的檔案、大小寫與反斜線的界限；`src/` 外的 `app`、`flag` 是「分析的就是打包的」的例外 | 第十八次決議 Q5b、Q5c。只寫明現況；路徑的同一性交給 T-0099 |

沒有和既有的列互斥：D7 的「不經過連結讀檔」只管 `challenge:validate`；"Schemas" 的「JSON 讀回原值」和第 7 項一致；T-0097 的 X9、X10 分工不變。

## 採用前的實測

在 `3fde996` 上用丟棄式測試與 clone 量，macOS、git 2.54，做完已刪。

| 主張 | 結果 |
|---|---|
| 行程內的 `run()` 會讀到機器的 git 設定 | 成立。`XDG_CONFIG_HOME` 指到忽略 `flag.txt` 的設定時回 1；注入 `askGit(…, { env: repo.env })` 後回 0 |
| 整份文字用 `m` 旗標比對會多中兩種 | 成立。guard 下一行的 `import uvicorn; uvicorn.run(app)` 與 U+2028 都是整份中、逐行沒中 |
| hook 看不到未追蹤的 `.fsignore` | 成立。照樣指出 `notes.txt`，檔案還在 |
| 未暫存的 `challenge.yaml` 不影響 hook，之後逐位元組還原 | 成立 |
| 小寫 flag 過不了 L4 | 成立，`does not match FLAG_REGEX` |
| `plainForm` 不跳脫 U+202E；套兩次和一次相同；再套 `relayedText` 也不變 | 成立 |
| `.fsignore` 指名 app 時 keygen 照樣打包 | 成立：payload 都是 863 bytes、2 筆。指名 `flag.txt` 時是 804 bytes、1 筆 |
| 兩個指回自己的連結讓掃描停不下來 | 成立：一個 13 毫秒，兩個 8 秒後中止 |
| `app` 是名叫 `d.py` 的資料夾時 L1 通過、分析不丟錯 | 成立；新的讀檔要接住 `EISDIR` |
