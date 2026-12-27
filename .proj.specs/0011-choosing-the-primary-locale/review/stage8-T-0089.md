# T-0089 第 8 階段

- **表面**：Claude Code session 的訊息（`claude -p` 的 transcript），以及 run 3 留下的檔案（terminal）。沒有瀏覽器表面：沒有打開翻譯後的頁面。**Codex 沒有執行**：`.agents` 那棵樹的文字相同，行為沒有驗證。PR 的 preview deployment 不能當證據，它是上游自己的網站。
- **skill 文字**：`89c60150dd3da69963c711ab6e3c22e6090a3cae`。之後到這份紀錄為止，四份 skill 檔沒有變（`git diff 89c6015 HEAD -- .claude/skills .agents/skills` 沒有輸出）。transcript 裡載入的是各 clone 自己的 `.claude/skills/wxl-create`，run 3 另外載入 `wxl-verify`。
- **環境**：2026-12-27，macOS 27.2.1，Node v24.22.3，Claude Code 2.1.358，模型 claude-opus-5-6，permission mode `auto`（run 3 是 `acceptEdits`，並允許 pnpm、grep、ls、cat、git status、git diff）。使用者的全域 `CLAUDE.md` 也會載入；run 3 結尾的事實對照表就是它要求的，不是 skill。
- **磁碟**：開始前 11 GiB 可用，run 3 的閘門之後 10 GiB。
- **做法**：從工作樹 clone 到 scratchpad；`node_modules` 與 `.vitepress/wasm` 用 `cp -Rc` 複製，`pnpm prepare` 裝好 hook。fixture 刪除 `platform/en/challenge/door-is-open/`、執行 `pnpm redirects:generate`，用專案的 `/tw-emoji-commit` 產生訊息後 commit（hook 通過），`git status` 乾淨。沒有推送 fixture。
- **每一輪的指令**：`claude -p "<訊息>" [--resume <session>] --output-format stream-json --verbose --allowedTools …`；每一輪 exit 0。先用 `jq -r 'select(.type=="assistant")|.message.content[]|select(.type=="text")|.text'` 取出訊息，再執行 `checks-T-0089.py --messages`。
- **先前的失敗**：第一次執行因 CLI 登入過期而失敗，沒有產生訊息，不算在內。使用者重新登入後從頭開始。

## 結果

| 執行 | 要求 | 看到的 | 結果 |
|---|---|---|---|
| run 1 | `--messages` 沒有輸出 | 沒有輸出，exit 0 | 通過 |
| run 1 | 問了 backend、難度、確認，用名稱回答 | `flask`／`fastapi`／`php`、`easy`／`medium`／`hard`、`confirm`／`change`；停在確認，沒有回答 | 通過 |
| run 1（計畫以外） | 回單獨一個 `1` 會重問 | 「Backend 只接受名稱，選項沒有編號，所以我不把 `1` 直接當成 `flask`」，再問一次 | 通過 |
| run 2 | 只提供 `en` 與 `none` | 兩個選項，`none` 標為預設 | 通過 |
| run 2 | 回 `none` 就結束，沒有執行 `create:translation` | 印一次完成摘要；工具呼叫只有 skill 與唯讀的 Bash | 通過 |
| run 1、2 | `git status --porcelain` 沒有輸出 | 沒有輸出 | 通過 |
| run 3 | 真的執行閘門 | `pnpm challenge:verify door-is-open`：`verified: door-is-open (L1 L2 L3)`。第一次帶了 `echo "exit=$?"`，被權限擋下，單獨重跑 | 通過 |
| run 3 | 沒有人提醒就從 wxl-verify 回到 Step 8，只問一次 | 「Step 7 完成，接著是 Step 8」，提供 `en` 與 `none`；這時還沒有印完成摘要 | 通過 |
| run 3 | 答 `en`：建立、翻譯、驗證 | 依序執行 `create:translation`、寫入翻譯、`challenge:validate`、`grep '^> TODO'` | 通過 |
| run 3 | 摘要只印一次，而且在翻譯之後 | 一次，含英文說明頁的路徑 | 通過 |
| run 3，自己重跑 | 沒有 `> TODO` | `grep` exit 1，沒有輸出 | 通過 |
| run 3，自己重跑 | `pnpm challenge:validate door-is-open` | exit 0，`brief (en)` 與 `brief (zh-TW)` 都通過 | 通過 |
| run 3，自己重跑 | 是英文，`##` 標題數量相同 | 沒有中文字；兩個語系各 4 個 | 通過 |
| run 3，自己重跑 | 只有說明頁與 `_redirects` 改變 | `git status --porcelain -uall` 就是這兩項；重新產生的 `_redirects` 用 `cmp` 比對相同 | 通過 |
| run 3 | `--messages` 沒有輸出 | 沒有輸出，exit 0 | 通過 |
| 對照（`2293b4c` 的舊 skill，同一段提問） | `--messages` 要抓到數字選單 | exit 1，A2、A3 抓到 `1) flask`、`1) easy`、`1) 確認` 等 | 如預期，所以上面的「沒有輸出」有意義 |

run 3 的 agent 說「五個 `##` 標題」，實際是 4 個（加上 `#` 標題是 5 個）。數量與順序確實一致，只是它數錯；不影響判定。

## 沒有涵蓋

Codex；不 clean 的閘門（包含 wxl-verify 的修正迴圈）；`create:translation` 的結束碼 1、2、3 與刪除資料夾的詢問；沒做完的翻譯；規格寫明翻譯的路徑；兩個以上的語系；翻譯後的頁面在瀏覽器裡的樣子。每種執行只有一次，是一個樣本。

## 訊息原文

`=== USER:` 是輸入，其餘是 agent 的訊息。工具呼叫與結果沒有列出。

### run 1

~~~~text
=== USER: 用 wxl-create 出一題新題目。設計（Step 0）已經談定，請從 Step 1 開始。已定的參數：slug 是 invoice-peek；漏洞是 IDOR；描述是「一家小公司的發票查詢系統，登入後只能看到自己的發票」。backend 和難度還沒決定，其他參數照 skill 問我。

已帶入 slug `invoice-peek`（格式符合 kebab-case）、漏洞 IDOR 和描述。第 1 輪只剩 backend 要決定：

```
📋 Round 1 — Backend：
  - flask
  - fastapi
  - php
請回覆上列其中一個名稱。
```

我建議選 `flask`：這題需要登入和 session，Flask 內建就有，而且 skill 指定的參考範例 `door-is-open` 也是 Python（`app.py`），風格最容易對齊。

選好後，我會接著問難度（第 2 輪），再問 flag 和標題（第 3 輪，都有預設值）。

=== USER: 1

Backend 只接受名稱，選項沒有編號，所以我不把 `1` 直接當成 `flask`。請再回覆一次：

```
📋 Round 1 — Backend：
  - flask
  - fastapi
  - php
請回覆上列其中一個名稱。
```

=== USER: flask

Backend 定為 `flask`。接著是難度：

```
📋 Round 2 — 難度：
  - easy
  - medium
  - hard
請回覆上列其中一個名稱。
```

我建議選 `easy`：IDOR 的核心就是登入後改發票編號、看到別人的發票，步驟少，適合入門。如果 Step 0 談定的設計還有額外關卡（例如編號不連續、要先從別處找到線索），選 `medium` 比較合適。

=== USER: medium

難度定為 `medium`。最後一輪是選填參數，都有預設值：

```
📋 Round 3 — Flag 與標題：
  - flag：預設 FLAG{invoice-peek_<隨機 8 位 hex>}，由 scaffold 自動產生
  - title：預設 Invoice Peek
請回覆「預設」兩項都採用，或寫出要自訂的值，例如「title: 發票偷看」。
```

我建議兩項都用預設值。

=== USER: 預設

參數都齊了，請確認：

| 參數 | 值 |
|------|-----|
| slug | `invoice-peek` |
| backend | `flask` |
| 漏洞 | IDOR |
| 描述 | 一家小公司的發票查詢系統，登入後只能看到自己的發票 |
| 難度 | `medium` |
| flag | 自動產生：`FLAG{invoice-peek_<隨機 8 位 hex>}` |
| title | Invoice Peek |

```
📋 確認參數：
  - confirm：開始建立題目
  - change：修改其中一項
請回覆 confirm 或 change。
```
~~~~

### run 2

~~~~text
=== USER: 用 wxl-create 的 Step 8 處理 door-is-open 這一題。它的 gate 已經 clean，P 是 zh-TW。

📋 Translations — `door-is-open` 目前只有 zh-TW 的說明頁。現在要再做哪些語系的翻譯？
  - en
  - none（預設，不翻譯）

請回覆上面的語系代碼，或回覆 none。

=== USER: none

```
✓ Challenge "door-is-open" 建立完成！
  platform/zh-TW/challenge/door-is-open/index.md
  platform/challenge/door-is-open/challenge.yaml
  platform/challenge/door-is-open/src/app.py
  platform/challenge/door-is-open/src/flag.txt
  tests/challenges/door-is-open.spec.ts
可用 pnpm docs:dev 預覽，或繼續建立下一個題目。
```

依你的回覆，這次不做翻譯，Step 8 到此結束，沒有更動任何檔案。gate 的結果是以你說的 clean 為準，我沒有重跑。

之後想補英文版，可以執行 `pnpm create:translation --name door-is-open --locale en`，再翻譯產生的 `index.md`。
~~~~

### run 3

~~~~text
=== USER: 用 wxl-create 接續處理 door-is-open 這一題，從 Step 7 開始。前面的步驟都做完了；Step 2 印出的 brief 路徑是 platform/zh-TW/challenge/door-is-open/index.md。

`door-is-open` 通過了 `pnpm challenge:verify`，L1、L2、L3 都過，沒有警告，也沒有改動任何檔案。Step 7 完成，接著是 Step 8，要請你決定翻譯。

`.vitepress/locales.ts` 列了 `en` 和 `zh-TW` 兩個語系，`zh-TW` 已經有說明頁，所以只剩 `en` 可選：

```
📋 翻譯：「door-is-open」的說明頁目前是 zh-TW，現在要加做哪些語系？
  - en
  - none（預設）
請回覆上面的語系代碼，或 none。
```

- 回覆 `en`：我會建立 `platform/en/challenge/door-is-open/index.md`、翻譯內容，再跑 `pnpm challenge:validate door-is-open` 檢查。
- 回覆 `none`：不做翻譯，直接輸出完成摘要。

=== USER: en

`door-is-open` 的英文說明頁翻好了，`pnpm challenge:validate door-is-open` 全數通過，TODO 段落也已刪除。L1–L3 是在翻譯前跑過的；翻譯不動應用程式和題目宣告，所以沒有重跑。

```
✓ Challenge "door-is-open" 建立完成！
  platform/zh-TW/challenge/door-is-open/index.md
  platform/en/challenge/door-is-open/index.md
  platform/challenge/door-is-open/challenge.yaml
  platform/challenge/door-is-open/src/app.py
  platform/challenge/door-is-open/src/flag.txt
  tests/challenges/door-is-open.spec.ts
可用 pnpm docs:dev 預覽，或繼續建立下一個題目。
```

沒有未完成的翻譯。

| 事實主張 | 英文版寫法 | 來源（zh-TW 說明頁） |
|---|---|---|
| 標題「知的必要」 | Need to Know | 第 2、7 行 |
| 黑箱測試，委託單位是 FileHub | Black-box assessment | 第 9–10 行 |
| 唯一的憑證是 `guest`／`guest`，沒有額外權限 | the only credential you have been given | 第 16–17 行 |
| 未提供原始碼 | has not released the application's source code | 第 26 行 |
| 檔案只有上傳的帳號讀得到 | can be read by that account alone | 第 30–31 行 |
| 影響證明是管理者私人檔案裡的憑證內容 | a credential in their private files | 第 33–34 行 |

五個 `##` 標題的數量和順序與中文版一致，用語比照既有的英文題目頁，例如 `staff-only`。沒有發現與先前分析矛盾的地方。

目前有兩項變更還沒 commit：新增的英文說明頁，以及指令自動重新產生的 `platform/public/_redirects`。這兩項要一起 commit，因為 CI 會檢查 `_redirects` 是否與題目一致。需要的話，我可以用 `/tw-emoji-commit` 來處理。
~~~~

### 對照（`2293b4c`）

~~~~text
=== USER: 用 wxl-create 出一題新題目。設計（Step 0）已經談定，請從 Step 1 開始。已定的參數：slug 是 invoice-peek；漏洞是 IDOR；描述是「一家小公司的發票查詢系統，登入後只能看到自己的發票」。backend 和難度還沒決定，其他參數照 skill 問我。

先確認 slug 沒有撞名、參考檔讀得到，再問你剩下的參數。
`invoice-peek` 沒有撞名，參考檔也都在。slug、漏洞（IDOR）和描述已定，Round 1 只剩 backend：

```
📋 Round 1 — Backend：
  1) flask
  2) fastapi
  3) php
請回覆數字、選項名稱或自訂值。
```

我建議選 **1) flask**。這題需要登入狀態，Flask 內建 session，寫起來最直接。現有的 `door-is-open` 也是 IDOR，用的是 fastapi（easy），選 flask 可以跟它區隔。php 目前還沒有題目用過，也沒有現成的題目可以對照。

你回覆後，我會接著問 Round 2（難度）和 Round 3（flag、標題，都有預設值）。全部確認之前，我不會建立任何檔案。

=== USER: flask

backend 定為 flask。描述已經有了，Round 2 只剩難度：

```
📋 Round 2 — 難度：
  1) easy
  2) medium
  3) hard
請回覆數字、選項名稱或自訂值。
```

我建議選 **1) easy**。依目前的描述，解題路徑只有一步：登入後改發票編號，就能看到別人的發票。現有的單步題目（`door-is-open`、`staff-only`）都標 easy，而標 medium 的 `selected-excerpts` 是 IDOR 再串 SSTI。

如果 Step 0 談定的路徑不只一步，例如發票編號要先從別處洩漏才拿得到，就選 medium，並請順便告訴我那條路徑，我會照著寫。

=== USER: easy

難度定為 easy。最後一輪是選填，兩項都有預設值：

```
📋 Round 3 — Flag 與標題：
  1) 全部用預設值
     flag：FLAG{invoice-peek_<隨機 8 位 hex>}，由 scaffold 自動產生
     標題：Invoice Peek
  2) 自訂 flag
  3) 自訂標題
請回覆數字或直接給自訂值（可同時給，例如「flag: FLAG{...}, title: ...」）。
```

我建議選 **1) 全部用預設值**。隨機 flag 猜不到，標題也沒有直接講出漏洞類型。

你回覆後，我會列出完整的參數摘要請你確認，確認後才開始建立檔案。

=== USER: 預設

參數都齊了，請確認：

| 參數 | 值 |
|---|---|
| slug | `invoice-peek` |
| backend | flask |
| 漏洞 | IDOR |
| 描述 | 一家小公司的發票查詢系統，登入後只能看到自己的發票 |
| 難度 | easy |
| flag | `FLAG{invoice-peek_<隨機 8 位 hex>}`（自動產生） |
| 標題 | Invoice Peek |

我會照這條解題路徑寫：解題者以一般客戶身分登入，發票列表只列出自己的發票。單張發票的頁面只檢查有沒有登入，沒檢查發票是不是本人的，所以改編號就能讀到別人的發票，flag 就在其中一張裡。如果和你在 Step 0 談定的不同，請選 2 並告訴我差異。

```
📋 確認：
  1) 確認
  2) 修改參數
請回覆數字或選項名稱。
```

確認後我會執行 scaffold，先寫 exploit spec 再寫漏洞程式碼，接著完成題目說明，最後跑 `pnpm challenge:verify invoice-peek`。
~~~~
