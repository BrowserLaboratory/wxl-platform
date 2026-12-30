# Epic 0012 委員會：第二十三次會議（T-0100 的量測、test plan、TQ25–TQ29）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0100 的 draft PR #150（3092e3f）：只有量測、test plan、反方檢查、原型 patch 與問題檔，還沒有產品程式、測試或規格修訂。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

票 T-0100：pre-commit hook 把老師未暫存的變更放進一筆 stash、結束時拿回來。push 之後 hook 認不出自己那一筆、而變更不全在原位時，commit 停下並印 HK9（字樣已由第十七次會議定稿，不再審）。票的 Notes 另外背著第十九、二十次會議交過來的事項。

## 先讀
- `.proj.tickets/0012-links-names-and-consent/T-0100-hook-finds-its-stash-entry.md`（Notes 是範圍）
- `.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md`、`review/T-0100-questions.md`（TQ25–TQ29、已知限制）、原型 patch（`review/` 底下 `prototype-T-0100*`，若有）
- `docs/reviews/test-plan-T-0100.md`（⚠ 會刪除、改寫或放回既有檔案；★ 新規則；⛔ 會讓原本成功的 commit 被擋下）與 `docs/reviews/test-plan-T-0100-challenge.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D11、D28、HK1–HK9、L26–L35、N50、R10、TB1
- `.proj.specs/0012-links-names-and-consent/committee/session17/decision-17.md`（F4、F5、F7）、`session19/decision-19.md`（交給 T-0100 的三組事項）、`session20/decision-20.md`（TQ21、條件 11）
- `docs/adr/0011-cannot-tell-means-refuse.md`
- 程式：`scripts/pre-commit.sh`（stash 的 push、`restore_entry`、`drop_entry`、`finish`、PRESCREEN／WATCHED）、`scripts/generate-redirects.ts`（`--staged`、`--plain-form`、`checkSourceLayout` 的呼叫）

## 要決定的事
1. **TQ25～TQ29** 各投一票（照問題檔的選項）。
   - TQ25：請找「結構、上一代是 `HEAD`、主旨三項都符合，卻不是這次 hook 的 entry」的情形（同主旨的舊 entry、另一個 worktree 或另一個終端機同時 commit、老師自己用同一句主旨 stash），以及「是 hook 的卻有一項不符合」的情形（`git commit --amend`、初次 commit 沒有 `HEAD`、merge 進行中）。
   - TQ26：第二十次決議採用的推論（只要觸發 hook，產生器就會以 PL-E07 停下）被作者實測推翻。請讀產生器 `--staged` 的路徑，判斷作者的修法會改到什麼、會不會擋到正常的 commit（例如只暫存一個說明頁、刪除一個連結的 commit 不可以被擋）；也可以投「交回候選、N50 維持改窄後的句子」。
   - TQ28：作者發現 push 與驗證**之前**也有同類「失敗沒被看見」的地方，超出票的 Notes。主席傾向不一併處理（見 `CHAIR-FIRST-VOTE.md`）；請直接支持或反駁，並說明不處理的話老師會遇到什麼。
2. **範圍**：這張票的 Notes 來自五次會議。照 test plan 做完，這張票大不大？有沒有應該移到候選、或拆成另一張票的部分？（T-0095 曾因條件不斷加入，test plan 改到第四版。）
3. **test plan 的標記列**（⚠、★、⛔）與問題檔最後的已知限制，逐類表態。
4. **找反例**：test plan 全過仍可能出錯的實作，至少三個最危險的（寫錯方式、守不住的列、要補的案例、嚴重度）。特別看：
   - 認 entry 的三項條件各自被拿掉時，哪個案例會變紅；
   - F5 的三份紀錄（工作目錄相對 index 的差異、未追蹤清單、index 的內容）在：只有刪除、只有權限、只有連結、只改換行（CRLF／`text eol=lf`）、未追蹤的巢狀 repository、submodule、`assume-unchanged`／`skip-worktree`、sparse checkout、大量檔案（效能）下各是什麼；
   - 誤報：push 什麼都沒收、或別的程式在 push 前後改了檔案時，HK9 會不會擋下正常的 commit；多常發生；
   - 第一份紀錄寫到一半收到訊號；`TMPDIR` 滿了；
   - 假 git 的案例是否斷言真的被呼叫（`GIT_EXEC_PATH`）；會不會讀到執行機器的 git 設定（`core.autocrlf`、`core.fileMode`、`core.quotePath`、`status.showUntrackedFiles`、全域忽略檔）；
   - 效能：每次 commit 多跑的 git 指令數與時間，test plan 有沒有上限。
5. 規格要改的地方（列號與要補的句子）；有沒有新的給老師看的訊息（作者說照建議走不需要）。

## 請交的回覆
台灣繁體中文，Markdown，精簡。
- 表一：TQ25～TQ29、範圍、標記列、已知限制各一列：**票**、一句理由、證據（檔案行號；推論請標明）。
- **反例**：最多六項。
- **規格要改的地方**。
- 最後一句：這份 test plan 可以定案／補哪幾項之後可以。

只輸出回覆本身。
