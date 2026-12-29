> 委員會第五次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-4.md`](../questions-4.md)。

# Epic 0012 委員會：第五次會議（Q11、Q12 與 R17～R21）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（共五位，各自獨立作答，彼此看不到對方）。你所在的資料夾是 repository 的唯讀副本，內容是 spec 第 4 版的 commit（e401218）。**只讀檔、不改檔、不執行會寫入的指令、不連網。**

前四次會議的決議在 `.proj.specs/0012-links-names-and-consent/committee/`。spec 已通過第 3 階段對抗式審查的兩輪（都沒有 P0）；第 2 輪的處置在 `.proj.specs/0012-links-names-and-consent/review/disposition-round-2.md`，其中單獨列出了「第 2 輪之後新增或修改、沒有經過對抗式審查的規範內容」。git 行為的實測在同資料夾的 `measure-git-answers.md`。

## 兩題與五項新增內容（全文）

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

R17～R21 在 `.proj.specs/0012-links-names-and-consent/traceability.md` 的「Decisions the resolution does not hold」，各指向 D 列、矩陣列或章節。請讀到它們指的內容，以及 `review/disposition-round-2.md` 裡對應的發現，再判斷。需要時自行讀 `scripts/`、`.vitepress/`、`create-wxl/src/`、`tests/` 查證。

## 請交的回覆
台灣繁體中文，Markdown。

### Q11、### Q12 各寫：
- **票**：<選項代號或新選項>
- **理由**：2～4 句，含對老師的影響與實作、維護、發布的代價。
- **證據**：你自己讀到的檔案與行號。
- **反對其他選項的最強理由**：1～2 句。
- **題目有沒有錯漏**：有就指出並附行號，沒有寫「無」。

### R17～R21 各寫：
- **票**：同意／反對／同意但要修改（寫出修改）
- **理由**：1～3 句，附行號。
  - R17 請回答：「每一個出口都把 `_redirects` 放回」有沒有漏掉的出口（訊號中斷、`set -e` 的提早結束、還原本身失敗），以及放回的動作會不會自己寫穿連結。
  - R18 請回答：保留名稱的題目「編號仍然算數」怎麼做到而不讀它的宣告（或要讀到什麼程度），會不會與「不讀保留名稱題目的宣告」的理由衝突。
  - R20 請回答：git 等十秒逾時之後算哪一種結果（略過並提示，還是拒絕），以及 GI4 超過十個路徑時怎麼告訴老師還有更多。
  - R21 請回答：哪些測試算「會看上游自己的檔案」，判準夠不夠讓實作的人不必猜。

### 沒有經過對抗式審查的內容
請讀 `review/disposition-round-2.md` 裡單獨列出的那一節，挑出你認為風險最高、最該有人再看一次的最多 3 項，各寫一句理由與行號；都沒問題就寫「無」。

最後一節「其他」：第 4 版裡你認為與前四次決議不符或自相矛盾的地方，最多 3 項，各附行號；沒有就寫「無」。只輸出回覆本身。
