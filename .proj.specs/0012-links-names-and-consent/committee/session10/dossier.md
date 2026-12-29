> 委員會第十次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`T-0094-questions-2.md`](../../review/T-0094-questions-2.md)。neon 因配額用完缺席。

# Epic 0012 委員會：第十次會議（T-0094 的 TQ9、TQ10，以及修訂後的測試計畫）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0094 修訂後的 commit（5ae10d0）：作者照第九次會議的決議修訂了測試計畫，並把 spec 升到第 6 版。產品程式與測試都還沒改。**只讀檔、不改檔、不執行會寫入的指令、不連網；只讀目前資料夾底下的檔案（用相對路徑）。**

## 要讀的
- `.proj.specs/0012-links-names-and-consent/review/T-0094-questions-2.md`（TQ9、TQ10 (a)(b)，全文；作者用真的 `git commit` 與真的 hook 量過現況）
- `.proj.specs/0012-links-names-and-consent/committee/session9/decision-9.md`（第九次會議的決議：八題、七個解讀、六類計畫修正、五處要同步的地方）
- `.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md`（修訂後的測試計畫：30 列，名稱 13 列、git 17 列；W1、W2 兩列等這次會議）
- `.proj.specs/0012-links-names-and-consent/review/disposition-revision-6.md`（第 6 版新增的規範內容與作者的自審；這些沒有經過對抗式審查）
- `.proj.specs/0012-links-names-and-consent/traceability.md`（「Which git」「Asking git」、GI 系列、N 區、覆寫表、TB1、TB5）
- 需要時讀 `scripts/pre-commit.sh`、`scripts/challenge-lint-staged.ts`、`scripts/challenge-utils.ts`、`scripts/challenge-keygen.ts`、`.proj.specs/0007-gh-pages-range-fixes/traceability.md`（H24、O5 等既有的 hook 契約）

## 請交的回覆
台灣繁體中文，Markdown。

### TQ9、### TQ10(a)、### TQ10(b) 各寫：
- **票**：<A／B／C 或新選項>
- **理由**：2～4 句，含老師會遇到什麼、對既有契約（0007）的影響、實作與測試的代價。
- **證據**：你自己讀到的檔案與行號。
- **反對其他選項的最強理由**：1～2 句。
- **題目有沒有錯漏**：一句；沒有寫「無」。
TQ9 請另外回答：選 A 時「index 裡還有沒有這一題的檔案」要看哪些路徑才不會誤判（宣告資料夾、各語系說明頁、`.archive/`）；以及 commit 的內容以 index 為準之後，有沒有反過來漏擋的情況（index 裡有、磁碟上沒有）。

### 修訂後的計畫有沒有照第九次決議做到
逐項對照 `decision-9.md`「測試計畫的修正」的六類與「票檔與 spec 要同步的地方」的五處，寫「做到／部分做到／沒有做到」各一句並附票檔或 spec 的行號。特別看：
1. 三個指令不注入的安全啟動案例（含對照組）是不是真的從命令列執行、三個指令都有。
2. 經過連結讀檔的案例是不是用 FIFO 或讀取監測觀察「沒有被開啟」。
3. 原本掛名的列（N43、N34、N33、N39、N15、N32、N16、N21）現在是不是都有會失敗的具體案例或明確移到第 8 階段。
4. 隔離老師機器上 git 設定的做法是不是對每一個用真 git 的測試都適用。
5. Windows 的略過清單與未驗證清單。

### 第 6 版沒有經過對抗式審查的內容
從 `disposition-revision-6.md` 挑出你認為風險最高、最該再看的最多 3 項，各寫一句理由與行號；都沒問題就寫「無」。

最後一節「其他」：最多 3 項；沒有就寫「無」。只輸出回覆本身。
