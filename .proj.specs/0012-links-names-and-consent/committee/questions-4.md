# 給委員會的第四批問題（第 3 階段結束之後）

日期：2026-12-29。`main` = `c342057`；spec 是第 4 版。兩輪審查都沒有 P0。答案回來之前，草稿照建議寫。

| # | 問題 | 選項與代價 | 建議 | 證據 |
|---|---|---|---|---|
| Q11 | 第四次會議的 R13 替 `scripts/` 訂了比較嚴的找 git 規則：Windows 上略過沒有磁碟代號的項目，選中的 `git` 本身的實體路徑也不得在靶場裡。create-wxl 現有的規則沒有這兩點。要不要改成一樣？ | **A** 在 F2 一起改 create-wxl：兩份規則相同，測試可以用同一張表比對；代價是 F2 多動 `create-wxl/src/git-runner.mjs` 與它的測試，要重新打包驗證，老師要等下一次發布才拿得到。**B** 這個 epic 不改，另開候選票：F2 比較小；代價是兩份規則不同要記在註解裡，create-wxl 在 Windows 上的缺口留著。create-wxl 執行 git 的時候，資料夾是它自己剛建立的，或是老師要升級的靶場；後者才有風險 | **B**。風險在 `upgrade`，那是另一個指令的安全邊界，值得自己的一張票與測試，不該順便改 | `create-wxl/src/git-runner.mjs`：`isAbsolute` 判斷項目、`realpathSync.native` 只查資料夾，不查選中的檔案 |
| Q12 | F6 與 G3 都會改 `GLOSSARY.md`：G3 改語料範圍那兩段，F6 加兩個詞條。`docs/agents/workflow.md` 規定改同一個檔案的票要排先後，但第一次會議的 D1 說 F6 只等 F2 | **A** F6 的 `blocked_by` 加上 G3：符合流程；G3 沒有相依、又小，實際上不會拖到 F6。**B** 照 D1 只等 F2，兩個詞條移到 G3：F6 不用等；代價是 G3 要替還沒有的功能立詞條 | **A** | `traceability.md` 的 G6、X-3；`committee/decision.md` 的 D1 |

## 請一併確認

第 4 版新增、決議沒有寫的五項，在 `traceability.md` 的「Decisions the resolution does not hold」：

- **R17** hook 第一次檢查時也看 index；stash 開始之後的每一個出口都把 `_redirects` 放回。
- **R18** 保留名稱的題目，編號仍然算數。
- **R19** git 的三種情況各有自己的說法：規則來自靶場外、根目錄的 `.git` 壞掉、上層是別人的 repository。
- **R20** git 最多等十秒；GI4 最多列十個路徑。
- **R21** 這個 epic 新增、會看上游自己檔案的測試，只在上游執行。

## 列為候選票，不在這個 epic 處理

- `app` 與 `flag` 可以指到 `src/` 以外（第 2 輪 R-9）。
- keygen 會把編輯器與作業系統留下的檔案打包進題目，例如 `.vscode/`、`._*`（第 2 輪 R-8）。
- Windows 上以裸名啟動的程式，可能先找到靶場根目錄裡的同名檔（第 2 輪 R-5）。
- Q11 選 B 時：create-wxl 找 git 的規則。

## 補一題：T-0040（拆票時才發現，沒有在第一次送出的檔案裡）

T-0040（`create:challenge` 寫到一半失敗時沒有自己的結束碼）是 `pending`，`revisit_when` 是「有 epic 再次改到 `create:challenge`」。這次成立了。

| 選項 | 代價 |
|---|---|
| **A**（建議）維持 `pending`，補記這次看過 | 磁碟滿了這類情況，仍會留下寫了一半的題目，結束碼 1 卻說沒寫 |
| **B** 併進 T-0094 | 要新增一種結束碼與訊息，spec 沒有寫，也沒有審查過 |
