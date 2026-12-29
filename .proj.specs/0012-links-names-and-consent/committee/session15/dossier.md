# Epic 0012 委員會：第十五次會議（T-0095 的 test plan、TQ1–TQ8）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0095 的 draft PR #145（3e02fc4）：只有 test plan、量測、hook 的原型 patch 與問題檔，還沒有產品程式或測試。**只讀檔、不改檔、不連網；可以用唯讀的指令（cat、sed -n、rg、ls、git show、git log）讀目前資料夾底下的檔案，不執行會寫入或會啟動專案程式的指令。**

票 T-0095：首頁、`package.json`、`README.md` 或網站設定是連結時，`fork:init` 指名每個不能用的路徑、什麼都不改；hook 同樣拒絕，而且不再弄丟 `_redirects`（現況：hook 自己的 stash 在資料夾被換成 staged 連結時會刪掉未暫存的 `_redirects`）。預覽列出會建立、改寫、刪除什麼。

## 先讀
- `.proj.tickets/0012-links-names-and-consent/T-0095-fork-init-and-hook-refuse-links.md`
- `docs/reviews/test-plan-T-0095.md`（要定案的 test plan，含「既有測試」表）
- `.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md`（TQ1–TQ8）、`review/measure-T-0095.md`、`review/prototype-T-0095-hook.patch`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 D8、D11、D13、L1–L32、P1–P12、HK1–HK5、FL1、A0、R2、R3、TB1、"Overridden contracts"
- 現有程式：`scripts/fork-init.ts`、`scripts/pre-commit.sh`、`scripts/generate-redirects.ts`
- 先前決議：`.proj.specs/0012-links-names-and-consent/committee/` 底下各 `decision-*.md`（第五次處理過 L26、L31、L32）

## 要決定的事
1. **TQ1～TQ8** 各投一票（照問題檔的選項；TQ8 的五項已知限制逐項表態）。
   - TQ1 請特別看：「hook 自己還沒寫入」在 bash 裡要怎麼判定才可靠（訊號、`set -e`、產生器寫到一半）；選項 C（先另存再放回）是否比 A 更穩；A 之下有沒有狀態會讓 `_redirects` 既沒放回也沒備份。
2. **test plan 的標記列**要不要核准：⚠（刪除、改寫或放回既有檔案）、★（新規則）、◆（其他標記，見計畫開頭的說明），以及「既有測試」表（95 個 `fork-init.test.ts` 案例要改，其中 57 個只因共用的比對函式多兩個欄位）。
3. **找反例**：這份 test plan 全部通過時，仍然可能出錯的實作。至少三個最危險的：寫錯方式、守不住的列、要補的案例。特別看：
   - hook 的放回順序（先還原 stash、再檢查三層、再放回），以及每一個失敗出口（驗證拒絕、產生器拒絕、訊號、`git add` 失敗、stash 放不回去）之後，`_redirects`、index 與 stash 各是什麼狀態；會不會留下沒人知道的 stash；
   - 檢查與使用之間換上連結（TB1）；經連結寫到或刪到靶場外的任何路徑；
   - `fork:init` 的 A0 是否真的在第一次寫入之前；預覽與執行的清單是否由同一段程式產生（否則預覽會說謊）；
   - 測試會不會讀到執行測試的機器的設定（git 設定、環境變數、語系、umask、檔案系統是否分大小寫）——這個 epic 已經五次被委員抓到這類問題；
   - 用「測試自己的 git」讓 stash 弄丟資料夾的做法，會不會讓測試證明的是假 git 的行為而不是真 hook 的；
   - 改掉造出失敗的方法（TQ7）之後，原本的契約是否還真的被測到。
4. 規格有沒有因為這些決定要改的地方（列號與要補的句子）。

## 請交的回覆
台灣繁體中文，Markdown，精簡。

- 一張表：TQ1～TQ8 與「標記列」各一列：**票**、**一句理由**、**證據**（檔案行號；推論請標明）。
- **反例**：最多六項，每項寫寫錯方式、守不住的列、要補的案例、嚴重度（高／中／低）。
- **規格要改的地方**。
- 最後一句：這份 test plan 可以定案／補哪幾項之後可以。

只輸出回覆本身。
