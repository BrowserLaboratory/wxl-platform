# T-0096 送委員會的問題

日期：2026-12-29。事實的出處是 [`measure-T-0096.md`](measure-T-0096.md)。test plan 是 [`docs/reviews/test-plan-T-0096.md`](../../../docs/reviews/test-plan-T-0096.md)。編號接在 T-0094 的 TQ12 之後。

## TQ13：`.fsignore` 排除的檔案，還要不要列在 `challenge:analyze` 裡

- **事實**：D21 說 hint 只在 keygen 打包的檔案裡找，所以分析要開始讀 `.fsignore`。但同一次掃描也產生 `Files in src/`、總大小與 `Est. WASM payload`，spec 沒有說這三項要不要跟著變。現在它們把不會打包的檔案也算進去。
- **A**：整次掃描都套用 `.fsignore`。清單、總大小與估計值變成 keygen 真正打包的內容；程式只有一次掃描。代價：`challenge:analyze` 的輸出多一個 spec 沒寫的改變，所以選它時 VA5 要補一句「檔案清單、總大小與估計值只算 keygen 打包的檔案」。
- **B**：只有 hint 套用，清單照舊。代價：掃兩次，而且畫面上列著一個檔案，卻不說它為什麼沒有 hint。
- **C**：清單列出全部，排除掉的標明「不打包」，不算進估計值。代價：多一段新的文字與版面。
- **建議 A**。最強的反面理由（反方檢查提出）：為了 hint 去改三行沒有人抱怨的輸出。仍建議 A，因為 `Est. WASM payload` 這個名稱說的就是打包後的大小，現在的數字不對。解析不了的 `.fsignore` 兩個選項都一樣：用內建的排除規則照跑，由 L1 說它壞了（和 `challenge:validate` 找連結時的做法相同）。

## TQ14：內容分析遇到連結時要不要跟過去

- **事實**：gate 依序執行時 L1 先擋，hook 的第一步也先擋，所以只有 `challenge:analyze` 與 `challenge:verify --layers L2` 走得到。D7 的「不經過連結讀檔」說的是 `challenge:validate` 的檢查；D21 說的是「keygen 打包的檔案」，而 keygen 會跟過去。
- **A**：照 D21 的字面，和 keygen、和現在一樣跟過去。`app`、`flag` 是連結的情形由 T-0099（N49）拒絕。
- **B**：不跟，連結不列也不讀。代價：`challenge:analyze` 列出的檔案會少於 keygen 打包的。
- **建議 A**：不增加新行為，T-0099 接著處理。最強的反面理由（反方檢查提出）：這個 epic 其他地方都不跟著連結走，分析會是例外。選 A 或 B，計畫的 A9 都會用測試固定下來。已知限制：在這兩個入口，連結指到的檔案內容會被讀來找三個字串，檔名會印出來，內容不會。

## TQ15：`__main__` 那一行的字串裡有 `; app.run(` 時會誤擋

- **事實**：`if __name__ == '__main__': print("; app.run(")` 會被當成啟動伺服器。spec 的已知限制列了多行字串，沒有列這一種。
- **A**：式子不改，把它加進「Server start」的已知限制與 V20，並有測試固定。
- **B**：改式子，跳過引號裡的內容。代價：式子要懂 Python 的字串前綴、跳脫與三引號，漏掉的情形會變多。
- **建議 A**：要同時符合單行 guard、分號與這個字串才會遇到（這是推論，沒有統計），訊息也會指出是哪一行。

## TQ16：這張票新增的訊息，現在就跳脫，還是等 T-0097

- **事實**：「Canonical strings」說 `<v>` 用 plain form，T-0094 已經有 `plainForm`；X7–X9（這些訊息的出口）由 T-0097 認領。`challenge:verify` 把 VA1 放進 `reason`，和子行程的 stderr 走同一個欄位，印的地方分不出來；`--json` 又規定保留原值。
- **A**：hint 的三個出口、hook 與 `challenge:analyze` 的 problem，這張票印出時就用 plain form；`challenge:verify` 的 `reason` 整個留給 T-0097。代價：兩張票之間，`app` 檔名含控制字元時，gate 的失敗訊息照原樣印出（和現在其他 `reason` 相同）。
- **B**：全部留給 T-0097。代價：新的 hint 行在這段期間照原樣印檔名（和現在的警告相同）。
- **C**：這張票連 `reason` 一起處理。代價：做掉 T-0097 的 X9、X10。
- **建議 A**。
