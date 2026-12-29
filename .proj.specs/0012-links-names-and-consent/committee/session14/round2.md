# Epic 0012 委員會：第十四次會議第二輪（只表決 TQ16）

你是 wxl-platform 專案 epic 0012 設計委員會的委員。你所在的資料夾是 repository 的唯讀副本（T-0096 的 draft PR，3fde996）。**只讀檔、不改檔、不執行會寫入的指令、不連網；只用讀檔與搜尋工具、只讀目前資料夾底下的檔案（相對路徑）。**

第一輪（主席、opus、astra、sol；neon 沒有輸出）對 TQ13、TQ14、TQ15 都是 4：0 選 A。TQ16 是 2：2，請讀 `.proj.specs/0012-links-names-and-consent/review/T-0096-questions.md` 的 TQ16、`traceability.md` 的 D22、V9、VA1–VA5、X7–X10、"Canonical strings"，以及 `scripts/challenge-verify.ts` 的 `formatHuman` 與 L2 產生 `reason` 的地方，然後投最後一票。

## TQ16：這張票新增的訊息（VA1 problem、VA2 hint）什麼時候跳脫

- **A**（主席、opus）：hint 的三個出口、hook 與 `challenge:analyze` 的 problem 在這張票就用 plain form；`challenge:verify` 的 `reason` 整個留給 T-0097（X9、X10）。opus 的條件：規格 V9 補一句暫時例外「T-0097 之前，檔名含跳脫集合的字元時，`challenge:verify` 的 reason 照原樣印、hook 跳脫」。
- **C**（astra、sol）：這張票連 `reason` 的人類可讀輸出一起做，JSON 保留原值；理由是 A 讓同一個 VA1 在 hook 跳脫、在 gate 原樣，直接違反這張票的「同內容、同文字」（V9）。代價：X9、X10 從 T-0097 移到 T-0096，子行程的多行 stderr 要照 relayed 格式處理。
- **D**（主席在第二輪提出的折衷，請評估可不可行）：這張票只在 `formatHuman` 對「來自內容分析的 reason」（以 `analyze: ` 開頭、內容是 VA1）套 plain form，讓 gate 與 hook 的 VA1 逐字相同；其他 `reason`（子行程 stderr、keygen 失敗等）不動，仍由 T-0097 的 X9、X10 處理；JSON 保留原值。請讀程式判斷 `formatHuman` 分不分得出這一種 reason、會不會和 T-0097 之後的做法衝突。
- 另外 sol 指出：現有的 `plainForm`（`.vitepress/layout-error.ts:40-55`）還不跳脫 U+202E；請確認這是否屬實、新的跳脫集合由哪張票實作，並說明這對 A、C、D 的影響。

## 請交的回覆
台灣繁體中文，精簡：**票**（A／C／D）、兩三句理由、證據（檔案行號，推論請標明）、若選 C 或 D 則列出 T-0096 與 T-0097 的票檔與規格各要改哪幾列。只輸出回覆本身。
