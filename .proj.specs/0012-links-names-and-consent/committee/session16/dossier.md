# Epic 0012 委員會：第十六次會議（T-0095 的 TQ9、TQ10，以及第十五次決議的落實）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0095 的 draft PR #145（317b8d0）：規格第 10 版、test plan 第 2 版、第二版 hook 原型與量測，還沒有產品程式或測試。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

## 先讀
- `.proj.specs/0012-links-names-and-consent/review/T-0095-questions-2.md`（TQ9、TQ10）
- `.proj.specs/0012-links-names-and-consent/committee/session15/decision-15.md`（上一次的決議，十一項條件）
- `docs/reviews/test-plan-T-0095.md`（第 2 版）、`.proj.specs/0012-links-names-and-consent/review/disposition-revision-10.md`、`review/measure-T-0095.md` 第 5 節
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D11、HK1–HK9、L26–L34、TB1
- `scripts/pre-commit.sh` 的 `finish`、`on_signal` 與 stash 的善後

## 要決定的事
1. **TQ9**：其他都成功、只有 `git stash drop` 失敗時，commit 要不要成立（A：印 HK8、結束碼不變；B：印 HK8、以 1 結束）。
2. **TQ10**：善後函式剛開始就收到訊號（A：`on_signal` 發現 `finish` 已開始就返回；B：列為已知限制）。
3. **落實檢查**：第十五次決議的條件 1～11，test plan 第 2 版與規格第 10 版有沒有漏掉或做錯的。請逐條對，只列有問題的（條件編號、缺什麼、在哪一列）。特別看條件 1（TQ1 的 E 案與寫入前另存：HK6～HK9 的字樣是否如實、有沒有說了不知道的事）與條件 4（假 git 真的被呼叫）。

## 請交的回覆
台灣繁體中文，精簡：TQ9、TQ10 各一票加一句理由與證據（檔案行號，推論請標明）；落實檢查的問題清單（沒有就寫「沒有發現」）；最後一句：test plan 第 2 版可以定案／補哪幾項之後可以。只輸出回覆本身。
