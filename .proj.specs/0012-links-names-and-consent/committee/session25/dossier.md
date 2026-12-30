# Epic 0012 委員會：第二十五次會議（T-0100 的 PR #150：待確認的六項、合併前的審查）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本。**只讀檔、不改檔、不連網；可以用唯讀的指令（cat、sed -n、rg、git show、git diff、git log）讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

內容是票 T-0100 的 PR #150（d804d47，已轉 ready，CI 十項全綠）；PR 描述存在副本根目錄的 `PR-150-BODY.md`。票的內容：pre-commit hook 認不出自己那一筆 stash、而變更不全在原位時，commit 停下並印 HK9。**這張票的範圍已由第二十三次決議凍結**：找到新問題時先判斷在不在邊界內；不在邊界內、也不是這張票造成的，就投候選。

## 先讀
- `PR-150-BODY.md`；`.proj.specs/0012-links-names-and-consent/` 底下的 `committee/session23/decision-23.md`（十一項條件、主席的核對紀錄）、`review/disposition-revision-T-0100.md`、`code-review-T-0100.md`、`security-T-0100.md`、`stage-8-T-0100.md`、`mutations-T-0100.md`；`traceability.md` 的 D11、D28、HK1–HK9、L26–L35、N50、TB1
- `docs/reviews/test-plan-T-0100.md`
- 程式改動：`git diff 5ecbbde -- scripts .vitepress README.md README.en.md tests`

## 要決定的事
作者自行處置的六項，逐項投「接受／在這個 PR 修／候選」：
- **K1**：只因上層連結而觸發時，在 stash 之前先問產生器（安全審查發現這張票的新觸發會讓 hook 的 stash 弄丟被 git 忽略的檔案，實測，已修）。這是第二十三次決議之後新增的控制流程，請細讀：順序對不對、會不會讓正常的 commit 被擋或跳過驗證、每次 commit 多幾次 git 呼叫（決議條件 7 的上限）。
- **K2**：同時改到題目、上層又是連結時，那種遺失仍可能發生（以前就有，推論），列候選。
- **K3**：上層是 submodule 時不擋（以前就有，讀碼），列候選。
- **K4**：暫存資料夾在執行中整個不見時，HK9 用「The hook has no copies of them: none of them left a regular file to copy.」這個結尾；這句說的原因未必成立。接受，或怎麼處理（字樣已定稿，不新增句子為原則）。
- **K5**：C3 那條保護只有 macOS 的 bash 3.2 造得出失敗，CI 的 Linux 守不住。
- **K6**：不是 UTF-8 的 `TMPDIR` 在 Ubuntu 上 `mktemp` 自己就拒絕；案例用假的 `mktemp`。
合併前的審查：
- **R1**：第二十三次決議的十一項條件有沒有落實（只列有問題的）；HK9 全文是否逐字進了**程式**；四項認領條件是否都在程式裡而且各有「只違反那一項」的案例。
- **R2**：任何出口讓老師的變更、別人的 stash 或 index 處於沒人知道的狀態；誤認別人的 entry；正常的 commit 被無故擋下；訊息說了不知道的事。
- **R3**：審查之後的 commit 讀 diff，有沒有要退回的（第 8 階段跑在 `26db378`，之後只改測試與文件是否屬實）。
- **R4**：測試守不住的寫錯方式，至少兩種最危險的 mutation（作者試了 40 項，請找它沒試的）。

## 請交的回覆
台灣繁體中文，精簡。一張表 K1～K6 各一列：**票**、一句理由、證據（檔案行號，推論請標明）。R1～R4 各列問題清單（嚴重度高／中／低、位置、理由；沒有就寫「沒有發現」）。最後一句：PR #150 可以合併／改哪幾項之後可以。只輸出回覆本身。
