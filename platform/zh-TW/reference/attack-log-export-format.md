# 攻擊紀錄匯出格式，第 2 版

匯出檔包含 `schemaVersion`、`policy`、`meta`、`challenge`、`session`、`traces` 與 `integrity`。JSON 使用 UTF-8。Markdown 內含邏輯上相同的匯出內容，以程式碼區塊包住的 JSON 呈現，並附上經過跳脫的標題與簡短摘要。JSON 匯出檔可以回到它所屬題目的頁面匯入；Markdown 不行。

| 欄位 | 意義 |
| --- | --- |
| `schemaVersion` | 整數 `1` 或 `2`；其他版本一律拒絕。第 1 版沒有 `traces` 欄位，這與欄位為空不同：它是無從說明有沒有活動，而不是回報沒有活動 |
| `policy.mode` | `full` 或 `thinned` |
| `policy.omittedResponseBodies`, `policy.omittedPanelViews` | 被省略項目的非負整數計數；完整模式下兩者皆為零 |
| `meta.timezone`, `meta.exportedAt` | IANA 時區，以及帶有 UTC 偏移的匯出日期 |
| `meta.systemPrompt` | 只有已解出的攻擊紀錄才有，解出時間戳為零者也算 |
| `meta.identity` | 選填的 `name` 與 `className`；不具備身分驗證的意義 |
| `challenge` | 題目 slug、標題，以及可取得的題目說明、難度、分類與後端 |
| `session` | `sessionId`、`startedAt`、可為 null 的 `solvedAt`、依序排列的 `events`、可為 null 的 `draft` |
| `session.draft` | 尚未執行、已儲存的程式碼，含 `code` 與 `updatedAt`；不存在或讀不到時為 null |
| `traces` | 只有第 2 版才有。記錄這一題在這次匯出**之前**的活動，每筆都帶有 `id`、`challengeSlug`、`at`，以及 `exported`、`imported` 或 `removed` 其中一種 `kind`，並附上該種類自己的欄位。絕不記錄被匯出、匯入或移除的內容 |
| `integrity.algorithm` | `SHA-256` |
| `integrity.eventHashes` | 每個匯出事件各一個小寫十六進位摘要，依事件順序排列 |
| `integrity.checksum` | 小寫十六進位摘要，涵蓋除了這個欄位以外的整份匯出內容 |

## 內容政策

完整模式保留每一個事件。精簡模式會從可辨識的 HTTP 事件移除 `responseBody`，並移除可辨識的面板檢視事件。請求、標頭、程式碼、滲透筆記、flag 嘗試與草稿都會保留。未知或格式不完整、被原樣帶入的事件維持不變，包括 HTTP 格式無法辨識時的回應本文。計數描述的是實際省略的項目，而不是所有 HTTP 或面板事件的數量。資料庫不會被更動。

可辨識的 `http_request` 具有數值型的 `timestamp`、`id`、`status`、`duration`；`source` 為 `browser`、`repeater` 或 `code`；`method`、`url`、`responseBody` 為字串；`requestBody` 為字串或 null；`requestHeaders` 與 `responseHeaders` 為由兩個字串組成的配對所構成的陣列。額外的欄位會保留。可辨識的 `panel_view` 具有數值型的 `timestamp` 與字串型的 `panel`。這項匯出政策不會因此開始記錄面板檢視。

身分欄位會移除 C0/C1 控制字元與 Unicode 方向控制字元 U+202A–U+202E 及 U+2066–U+2069，去除首尾空白，並取前 40 個 Unicode 字碼點。空的欄位會省略。身分只是暫時性的：不會寫進資料庫。檔名的各個組成部分會把路徑分隔符號、平台保留字元與控制字元替換掉；身分為選填。檔名以匯出時間、模式，以及 `.json` 或 `.md` 結尾。

## 完整性演算法

1. 在非同步雜湊之前先對來源做快照，並套用所選的內容政策。
2. 以遞迴方式將 JSON 正規化：物件的鍵依 UTF-16 code unit 做字典序排序；陣列保持原順序；字串、布林值、null 與有限數字採用 JavaScript 的 `JSON.stringify` 編碼。記號之間沒有任何空白。undefined 與非 JSON 的值無效。
3. 令 `H(value)` 為該正規化 JSON 的 UTF-8 位元組之 SHA-256，編碼為小寫十六進位。將 `previousHash` 的初始值設為六十四個 ASCII `0` 字元。
4. 對每個匯出事件（從零起算的 `index`），計算 `H({index, previousHash, event})`，附加到 `eventHashes`，並把它當成下一個 `previousHash`。空的時間軸對應空的雜湊陣列。
5. 設定 `integrity.algorithm` 與 `integrity.eventHashes`。針對去掉 `integrity.checksum` 的完整匯出內容計算 checksum。其他所有欄位，包括身分與省略計數，都在涵蓋範圍內。

`{"z":[2,1],"a":"台灣"}` 的正規化形式是 `{"a":"台灣","z":[2,1]}`。實作必須使用規定的 JSON 數字與字串編碼；任意一種程式語言自己的 JSON 序列化器可能產生不同結果。本 repo 的 `attackLogExport.test.ts` 會拿 Web Crypto 算出的雜湊，與 Node 獨立的 SHA-256 實作比對。

驗證時先檢查版本、必要的結構與政策，再重新計算事件鏈，最後重新計算 checksum。任何一項檢查失敗，整個匯出檔就會被拒絕。檢查合格只代表內部一致：任何編輯過檔案的人都能把所有雜湊重新算過。這些雜湊無法證明作者身分、記錄過程不曾中斷，或匯入紀錄的真實性。`traces` 在 checksum 的涵蓋範圍內，但不在事件鏈裡，事件鏈描述的是事件。

匯出檔絕不包含描述「產生它的那次匯出」的活動痕跡：那筆痕跡是在匯出檔建好之後才寫入的，因為一個匯出檔不可能既含有關於自己的紀錄，又與自己的 checksum 相符。所以 `traces` 清單是空的或不存在，並不能證明什麼都沒發生——全站清除會一併移除它的痕跡，而且第 1 版匯出檔根本沒有這個欄位。若是 Markdown，請取出其中程式碼區塊裡的 JSON 並驗證那份匯出內容；更動周圍的 Markdown 不在 checksum 的涵蓋範圍內。
