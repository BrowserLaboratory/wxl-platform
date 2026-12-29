# Epic 0012 委員會：第二十一次會議（T-0099 的 PR #147：待決定的事項、合併前的審查）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0099 的 PR #147（5b1eb19，已轉 ready，CI 全綠）；PR 描述另存在副本根目錄的 `PR-147-BODY.md`。**只讀檔、不改檔、不連網；只讀目前資料夾底下的檔案（相對路徑），不執行會寫入或會啟動專案程式的指令。**

票 T-0099：題目宣告的 `app` 與 `flag` 只能是題目自己 `src/` 底下的一般檔案；驗證、內容分析與 keygen 共用一條規則，在讀取之前拒絕。

## 先讀
- `PR-147-BODY.md`（「待委員會決定」「已知未修與沒有涵蓋」「沒有經過對抗式審查的規範內容」）
- `.proj.specs/0012-links-names-and-consent/committee/session20/decision-20.md`（這張票的決議：字樣定稿、判斷順序、十二項條件、主席的核對紀錄）
- `docs/reviews/test-plan-T-0099.md`、`.proj.specs/0012-links-names-and-consent/review/code-review-T-0099.md`、`review/security-T-0099.md`、`review/stage-8-T-0099.md`、`review/disposition-revision-12.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 N49–N51、D21、TB1、"Canonical strings"（AF1–AF8、IR1、IR2、"The order."）
- 程式相對於 main 的改動：`git diff 16e3090 -- scripts .vitepress tests/unit/scripts/source-ref.test.ts`（找不到那個 commit 就用 `git merge-base HEAD origin/main` 或 `git log` 找基底）

## 要決定的事
- **W1**：安全審查找到、作者在合併基準上實測的既有問題：把 `platform/public/challenge/<slug>/runtime.wasm` 做成連結，`pnpm build`（keygen）會把連結指到的檔案改寫成 WASM，也就是寫到靶場外。這個 PR 沒有改它。選項：在這個 PR 修／在 epic 0012 內另開票、結案前完成／列候選、不排進 epic。請讀 `scripts/challenge-keygen.ts` 寫出產物的地方，確認事實，並看還有沒有別的寫入點有同樣的問題（keygen 寫的其他檔、`generate-redirects`、`create-challenge`、`create-translation`、`fork-init`）。
- **L1～L6**：作者自行列為已知限制的六項，逐項投「接受／在這個 PR 修／另開票或交給哪一張票」：
  - L1 已追蹤的檔案變成 FIFO 時，擋下 commit 的是 hook 的 `git stash`，印的是 git 的話。
  - L2 讀不了的 `flag` 或說明頁（mode 000），驗證仍以未處理的錯誤結束。
  - L3 只跑 `docs:build` 時，`challenge.yaml` 是 FIFO 仍會等。
  - L4 整棵樹驗證時，`challenge.yaml` 是 FIFO 的題目會多印一行「沒有 `number`」。
  - L5 `flag.txt/.` 這類化簡後是檔名的寫法會被接受。
  - L6 部分訊息與標籤仍印宣告的寫法；作者為此在規格「Once accepted…」那一句補上界限。第二十次決議寫的是「接受之後一律用磁碟上的名稱（開檔、去重、交給 git）」。請核對那一句：界限有沒有超出決議、有沒有讓 gate 與 hook 印出不同的字。
- **R1 決議的落實**：第二十次決議的字樣是否逐字進了程式（不只是規格）；判斷順序是否照 G12 的修正（每一層用資料夾列出的名稱比對；「不在」是終局，之後沒有任何入口再用宣告的寫法碰磁碟）；三個入口是否真的呼叫同一個函式；keygen 是否在 `[skip]` 之前判斷；條件 1～9 的案例是否都在。只列有問題的。
- **R2 程式**：規格寫了沒做到的；會讀寫靶場外的路徑；會讓既有的正常題目被無故拒絕的路徑；訊息說了不知道的事；檢查與開檔之間（TB1）以外的漏洞。
- **R3**：code review 之後的修正沒有再送獨立審查。請用 `git log --oneline` 找出審查紀錄之後的 commit，讀它們的 diff，有沒有需要退回的。
- **R4**：測試守不住的寫錯方式，至少兩種最危險的 mutation。作者說 31 種都被抓到，請找它沒試的。

## 請交的回覆
台灣繁體中文，精簡。一張表 W1、L1～L6 各一列：**票**、一句理由、證據（檔案行號，推論請標明）。R1～R4 各列問題清單（嚴重度高／中／低、位置、理由；沒有就寫「沒有發現」）。最後一句：PR #147 可以合併／改哪幾項之後可以。只輸出回覆本身。
