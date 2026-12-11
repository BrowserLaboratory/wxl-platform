# 回顧：epic 0010（主語系與語系資料夾版面）

日期：2026-12-11。依 `docs/agents/workflow.md` 的 Epic close-out 第 3 步執行。

範圍：從 epic 0009 的收尾（#92，`65de8c0`）之後，到 T-0081 改為 done 的紀錄（#106，`2d0d7a6`），加上收尾的串連分析。引用方式：`T-00NN:行號` 指 `.proj.tickets/0010-primary-locale-layout/` 底下那張票的檔案，`review/…` 指這個資料夾的 `review/`。行號以 `main` `2d0d7a6` 為準。

- **Ticket**：6 張，都用 squash 合併，各自有一個改 `done` 的紀錄 PR。
  - T-0076（純模組與搬家 planner）：#93，紀錄 #94。
  - T-0077（版面切換）：#95，紀錄 #96。T-0059 一併結案。
  - T-0079（清單字串在靜態與 hydration 後一致）：#97，紀錄 #98。T-0060 一併結案（D134）。
  - T-0078（hook 的 cached removal 與未追蹤的樹）：#99，紀錄 #100。T-0058 一併結案。
  - T-0080（繁中參考頁與語系完整性測試）：#101，紀錄 #102。
  - T-0081（升級搬動舊版面的靶場）：#105，紀錄 #106。
  - epic 0009 的 T-0074 在中間落地（#103、#104）。
- **時間線**：2026-11-06 完成第 1 階段的決策，2026-11-15 完成 spec 與拆票。T-0076、T-0077 在 2026-11-22 之前落地。2026-12-08 由這個 session 接手，T-0079、T-0078 在 2026-12-09～10 落地，T-0080 在 2026-12-10，T-0081 在 2026-12-11。
- **收尾 PR**：串連分析（`review/chain-analysis.md`）、這份回顧、OPEN-QUESTIONS 的更新、traceability revision 2.11 的勘誤、各票與審查報告的補記，以及 README、GLOSSARY、CONTRIBUTE 的三處小修正。沒有開新票。

## 結果

- **交付**：
  - 每個語系有自己的資料夾（`platform/en/`、`platform/zh-TW/`），頁面與說明頁都放在裡面。
  - `range.json` 的 `primaryLocale` 決定哪個語系放在網址根部；沒有這個 key 就是 `zh-TW`。
  - 題目宣告放在 `platform/challenge/<slug>/challenge.yaml`，不再寫在說明頁的 frontmatter。
  - 上游的根網址是繁體中文，英文在 `/en/` 底下。舊的 `/zh-TW/…` 位址依 D154 的規則回到根網址。
  - `pnpm range:upgrade` 會把還在舊版面的靶場搬到語系資料夾版面，D105 的三個條件成立時寫入 `"primaryLocale": "en"`。
  - 另外交付：清單頁字串在靜態 HTML 與 hydration 後一致（T-0079）、pre-commit hook 的三項修正（T-0078）、匯出格式參考頁的繁體中文版與上游專用的語系完整性測試（T-0080）。
- **第 8 階段**：
  - T-0076：macOS 終端機。這張票沒有瀏覽器行為（T-0076:765-774）。
  - T-0077～T-0080：終端機（`curl`、`pnpm`）加 agent-browser。對象是 Cloudflare Pages 的預覽部署（F-1、F-2）、GitHub Pages 上帶 base 的暫時靶場（F-3）與拋棄式 clone（F-6）。S61 這一關在 T-0077 以 19 個輸入觀察，沒有站外的 `Location`（`review/stage8-T-0077.md:30`）。
  - T-0081：終端機與 agent-browser。V-U1～V-U5 用發布版 `create-wxl@3.0.0` 建的靶場與 `v3.1.1` 的 fork 實際升級與合併，V-B1～V-B7 整組重跑。有兩列的 Expected 與實際不符，查明是列的寫法，經使用者同意寫成 revision 2.10 的勘誤。沒有發現產品缺陷（T-0081:1205-1243）。
- **測試**：T-0076 第 8 階段時，根目錄 vitest 5050 通過（1 skipped），create-wxl 855 通過（1 skipped）（T-0076:771-772）。T-0081 第 5 階段結束時，根目錄 7505 通過，create-wxl 1088 通過、2 skipped、1 個已知的環境失敗（`run-git.test.mjs` 的 win32 案例，CI 通過），smoke 122 通過（T-0081:962-966）。六張票的 coverage report 都寫「not measured」，見「要改的地方」第 5 項。
- **Spec**：traceability 從 revision 2.1 改到 2.11，決策到 D154；revision 2.6 之後沒有新增 D 編號。`spec.en.md` 與 `spec.zh-TW.md` 的檔頭仍寫 revision 2.5，這次收尾沒有改。
- **第 6 階段**：T-0077 一張票有 469 項發現（Standards 212、Spec 257）。判定：324 項確認、109 項部分成立、25 項駁回、11 項已修。處置：144 項在票內修正、40 項做成決定、229 項屬 quality-only 沒有處理、44 項不是缺陷、12 項屬於別張票（T-0077:3328-3331）。
- **安全**：
  - T-0076 實作前的 spec 預檢有 19 個候選，1 項成立，改成 D144（`review/security-T-0076-spec.md:30`）。
  - 第 7 階段六份報告共 104 個候選：T-0076 16、T-0077 56、T-0078 8、T-0079 2、T-0080 7、T-0081 15。確認 2 項。T-0076 的 SR-1 是 low，之後以 D145 修正。T-0077 的 SR-1 是 medium，是 Cloudflare Pages 上的 open redirect；使用者選了依構造就安全的規則，在 `de88bfb` 修正（D154）。其餘都判為誤報或不是安全缺陷。
  - T-0078～T-0081 的第 7 階段讀的是第 6 階段修正回合之前的樹。收尾時把這些修正在 `main` 上重讀一次，沒有發現缺陷，也沒有被削弱的控制。限制：修正回合的檔案清單來自報告，不是擷取的 diff。
  - 串連分析判定了 34 條候選鏈。**沒有任何一條跨越信任邊界**，沒有因此開票（`review/chain-analysis.md`）。三條的判定經 parent 查證後更正（V-1、V-2 實測；V-3 沒有 Windows 機器，只依 `core.protectNTFS` 的預設值重新判斷），影響都很窄，列在「留給之後的 hardening 與已接受的殘留」。

## 做得好的地方

| 觀察 | 證據 |
|---|---|
| 程式碼還沒寫，就先對 T-0076 的 spec 做安全預檢。照 D110 的字面實作，`yaml` 會把說明頁的原始行（含 ESC）寫到老師的 stderr；預檢把它改成 D144 | `review/security-T-0076-spec.md:30-49`；traceability「Revision 2.1」 |
| T-0077 的 SR-1 先在本機重現，再由使用者親自選規則的形式。舊位址規則改成每個目標都以固定名稱開頭，第 8 階段再用 S61 在真的部署上觀察 | `review/security-T-0077.md`「SR-1 的處置」；`review/stage8-T-0077.md:30、:60` |
| 第 8 階段每一組由 executor 執行，再由另一個 agent 只看原始紀錄判定。T-0081 的報告另由獨立 reviewer 對照原始結果，找出紀錄裡的三個 P1、四個 P2 | `review/stage8-T-0081.md:30-34`；T-0081:1245-1256 |
| 第 8 階段有兩列的 Expected 不成立時，沒有改產品、測試或腳本去湊。先查明原因、列出選項，由使用者決定後寫成勘誤 | T-0081:1205-1224 |
| 在模擬的靶場裡重現「上游專用的測試讓靶場少掉 120 個原本通過的測試」，依凍結的標尺判為 P0，並新增 `range-collection.test.ts` 守門 | T-0077:2975-2982；`tests/unit/site/range-collection.test.ts` |
| U130 把 `v3.1.1` 的 `platform/` 轉換後與現在的樹逐位元組比對（14 個例外路徑除外），接住了審查看不出的事：搬動的英文頁有沒有被改 | `tests/unit/site/upstream-equality.test.ts:234-249、:317`；`review/code-review-T-0077.md:19` |
| 開發機的檔案系統不分大小寫，U57 的案例在本機略過。落地前確認它在 CI 的 ubuntu job 確實執行並通過 | T-0081:1258-1266 |
| 串連分析的前提由 parent 查證：V-1、V-2 實測，V-3 因沒有 Windows 機器只重新判斷。據此更正三條鏈的判定，不只採信子代理的推論 | `review/chain-analysis.md` V-1～V-3 |

## 要改的地方

| # | 觀察 | 證據 | 提案 |
|---|---|---|---|
| 1 | 第 8 階段的逐列 log 與截圖不在 Git 歷史裡：報告寫在 session 的暫存目錄（「重開機可能消失」），副本只放在被 gitignore 的 `.proj.handoffs/`；第 5 階段 reviewer 的發現也只在 `.proj.handoffs/`。代價：`..%2F` 這個輸入有沒有跑過，只能從本機的腳本確認（沒有跑） | `review/stage8-T-0078.md:281-293`；`review/stage8-T-0080.md:422`；T-0080:431-434；`AGENTS.md:112-113` | 每份第 8 階段報告在 `.proj.specs/<epic>/review/` 為每一列 commit 一段摘要：指令、exit code、判定所依據的輸出行，並寫明省略了什麼 |
| 2 | 第 8 階段的紀錄缺口一再出現：T-0080 有 102 個，T-0081 有 88 個，另有 13 個流程上的不同意，種類和 T-0078、T-0079 相同。log 沒有 HEAD 與環境、指令是轉述的、exit code 被 `tail` 蓋掉、截圖被覆寫、dev server 的啟動指令沒記。F-6 的做法沒寫 `pnpm challenge:keygen`，冷的 `pnpm test:challenges` 四個 spec 全部失敗 | T-0080:290；T-0081:1226-1243；`review/stage8-T-0079.md:64、:69-72`；`traceability.md:2673` | 第 8 階段用一個 helper 印出檔頭（HEAD、環境、tarball 雜湊）。每個指令單獨記錄，不接 pipe，附自己的 exit code。指示裡的預期值由 fixture 規則（A3、A5）推出。做法列出每一個被 ignore 的產物與產生它的指令。各列的勘誤已寫進 revision 2.11 |
| 3 | T-0077 一張票承擔整個版面切換：票的檔案 4419 行，第 6 階段 469 項發現，其中 229 項 quality-only 沒有處理 | T-0077:3323-3331 | 這次的落地拆不開：半搬的樹過不了版面檢查（PL-E08）。拆得開的是審查。下次遇到這種票，第 4 階段先把沒有東西讀取的前置模組拆出去（T-0076 就是這樣），其餘的每個 segment 完成就送一次第 6 階段，不等到最後一次審。229 項列為可選的品質票（QUALITY-ONLY-backlog） |
| 4 | T-0078～T-0081 的第 7 階段讀的是第 6 階段修正回合之前的樹。T-0079 的報告建議使用者在第 8 階段前決定要不要補審，找不到決定的紀錄 | `review/security-T-0078.md:5-8`；`review/security-T-0079.md:125`；`review/security-T-0080.md:5-12`；`review/security-T-0081.md:11、:164` | 第 7 階段的報告寫明它讀的 commit。排在第 6 階段修正回合之後執行，或在落地前補讀那一輪的 diff 並記錄結果 |
| 5 | 六張票的 coverage report 都寫「not measured」：沒有安裝 coverage provider，表格改填 mutation 檢查與先紅後綠的紀錄。`workflow.md` 對這張表寫的是「Now the numbers are real」 | T-0081:973-1003；T-0077:3186-3190；T-0076:229-232；`docs/agents/workflow.md:113-116`；OPEN-QUESTIONS.md 的 OQ-009 | 下一個 epic 的第 5 階段之前，請使用者回答 OQ-009。(a) 開一張票，在根目錄與 create-wxl 加 `@vitest/coverage-v8` 與 coverage 指令；或 (b) 修改 workflow.md 的第 5 階段，接受「not measured」加上逐 seam 的 mutation 與紅燈紀錄 |
| 6 | T-0077 的 `/tdd` 粒度與紀錄走樣：多列在同一個循環實作（L12～L16 等），B3 直接改了 B2 的紀錄，executor 有幾項說法與程式碼不符，核准的 S19 讓 64 個測試轉紅。另有一段 suite 步驟讀到上一段的舊 JSON 報告，把舊數字原樣回報 | `review/code-review-T-0077.md:3105`；T-0077:1681-1686、:2011、:2161-2182、:2571-2587 | 把使用者確認過的規則寫進下一個 epic 的標尺：「兩波之間事先宣告的紅燈不算 P0」。每個 suite 步驟寫一份以 segment 命名的新報告，寫明路徑、mtime 與 HEAD。紀錄只追加，不改前一段的內容 |
| 7 | 兩張票的第一次 push 都敗在本機沒跑到的檢查：#93 是只在上游判定成立時才跑的 guard 案例，#95 是 prose audit 的 16 個 `mainland_vocab`。另外，開發機在 Asia/Taipei，不加 `TZ=UTC` 的 smoke build 測不到 D45 的日期案例 | T-0076:776-784；T-0077:3638-3648；T-0079:426-431；`.github/workflows/quality-gates.yml:239-240` | `docs/agents/platform-notes.md` 加三條：push 前用 CI 的環境跑根目錄 suite（`GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run`）；第一次 push 前對改過的繁中文件跑 `python3 scripts/prose-audit/run.py`；smoke 用 `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build` 建置。寫「已驗證」時附上指令 |
| 8 | 測試碰到真實的樹：keygen 的探測測試把檔案寫進 checkout，版面檢查開始讀真實的樹之後 suite 變得不穩。`describe.skipIf` 也擋不住上游專用的測試，靶場因此少了 120 個原本通過的測試 | T-0077:921-937、:1800-1806、:2975-2989；`tests/unit/site/range-collection.test.ts:13-64` | platform-notes 加兩條。「測試不寫進真實的樹」與原因。「怎麼寫上游專用的測試」：describe factory 不讀真實的樹、上游專用的模組在案例內用非字面的 specifier 匯入、標題用 `upstreamOnlyTitle`、把檔案加進 `range-collection.test.ts` |
| 9 | 說法沒有對回來源。「`main` 上原本就壞」是看工作中的 checkout 判斷的，不是 base commit。drafter 把使用者的「排在推版之後」讀成這張票排在發布之後（其實是 epic 0011）。使用者回的「痛一」被讀成「同意」 | T-0076:215-227、:338-339；T-0079:301-303；T-0081:1165-1168；`docs/agents/workflow.md:117-120` | workflow.md 已有規則（用 `git show <commit>:<path>` 讀舊版本），不需要新規則：executor 的 brief 直接引用它。計畫引用使用者的決定時，連同它回答的那個問題一起引用原句。回覆的字面有疑義時，當場再問一次 |
| 10 | 第 8 階段同時跑 clone、build 與完整 suite，資料碟最低只剩 128 MiB。那段時間的 vitest 以 `ENOSPC` 失敗，改成一次跑一個才通過 | T-0077:3618-3626；`review/stage8-T-0077.md:122-124` | fan-out 之前先跑 `df -h`，把可用空間寫進紀錄（T-0081 的第 5 階段已這樣做，T-0081:962）。空間不足時，clone、build、完整 suite 一次只跑一個。門檻建議 20 GiB：那次在 12 GiB 時逐一重跑成功，T-0081 在 40 GiB 時沒有出事 |
| 11 | 兩個審查輸入沒有著落。A22 與 A31 要求在第 6 階段用暫時的第三個語系示範案例會失敗，找不到紀錄，由 commit 的合成案例代替。T-0077 的審查 diff 沒有 rename 偵測，reviewer 看不出搬動的英文頁有沒有被改；這個缺口是 U130 接住的，不是審查 | T-0077:1236-1237、:1380-1399；`review/code-review-T-0077.md:19`；`tests/unit/site/upstream-equality.test.ts:317` | 要在 suite 之外做的檢查，列裡寫明誰負責、輸出放在票的哪裡，否則一開始就寫成 commit 的合成案例。parent 擷取搬動類的審查 diff 時用 `git diff -M`，並在 manifest 列出刪除的路徑。U130 另有 D108 的後續義務：epic 0010 之後第一張修改上游頁面的票，要把斷言改成「EXCEPTIONS 包含 U-§5，多出的每一項寫明票號」，並依 D130 取得使用者核可 |
| 12 | 語言流程的兩個空白。`spec.zh-TW.md` 的 TB11 有一處只改中文用語的修正是手動改的；sync 標記與 `spec.en.md` 的 blob 雜湊相符，內容沒有不一致。prose audit 只掃繁體中文檔，`README.en.md` 的升級段落沒有自動的文字檢查 | T-0076:377；`spec.zh-TW.md:2-3、:163`；`docs/agents/language.md:33-58`；T-0081:967 | language.md 寫明：只影響中文用語的修正可以直接改譯文，改完重新記錄雜湊。英文檔的文字檢查目前不做，除非使用者要 |
| 13 | L27 的 description `lang` 在 T-0079 的第 8 階段無法觀察：fixture #999、#998 沒有 description | `review/stage8-T-0079.md:113` | 第 8 階段的 fixture 題目至少要有一題帶 description |

## 採用情況

| # | 落點 |
|---|---|
| 1、2、4、6、9、10、11、12、13 | harness-agile 的提案（通用流程）。依 upstream-first 的做法，這個 repo 不另外改，等上游更新後再同步 |
| 3 | 下一個 epic 的第 4 階段。229 項要不要開品質票由使用者決定 |
| 5 | 等使用者回答 OQ-009；(b) 屬通用流程，先提給 harness-agile |
| 7、8 | `docs/agents/platform-notes.md` 的五條，另加一條「create-wxl 的 `run-git` win32 案例在開發用的 Mac 上會失敗，以 CI 為準」。屬 wxl 專屬。這個收尾 PR 沒有改 platform-notes，等使用者核可後再加 |

## 下一次發布的 release note 輸入

epic 0010 全部在同一版發布，最新的 tag 仍是 `v3.1.1`。這次收尾不發布。發布時把下面每一項交給 `/tw-emoji-release-note`。

B89 列出的七項（第 6 項同時是 LH5）：

- **根網址換成繁體中文**（R20、D23）：上游的網站上，不帶語系代號的位址（`/challenge/<slug>/`、`/guide/…`）現在開繁體中文頁，英文搬到 `/en/…`，沒有加轉址。存了英文位址的書籤與教材連結要改成 `/en/…`。
- **題目資料的匯入方式**（D40）：自己的頁面如果匯入 `challenges.zh-TW.data.ts`，或把 `data` 當陣列用，要改成匯入 `../shared/challenges.data.ts`，並使用 `data[<語系>]`。
- **`id` 與 `fs`**（D77、D76）：`id` 不再是宣告的 key。寫在 `challenge.yaml` 裡不會被讀取，寫在說明頁裡會以 PL-E15 失敗，請刪掉。`fs` 已停用：keygen 會印 `[warn] <slug>: deprecated field 'fs' found — will be removed` 並刪除它。
- **短連結**（D30）：帶主語系代號的短連結會跟著學習者的語系偏好走，和 `/c/NNN` 一樣。只有在 `en` 是翻譯語系的靶場，`/en/c/NNN` 才會讓每位學習者都開英文。發連結給學生前請先確認。
- **升級會搬動舊版面的靶場**（D105）：`pnpm range:upgrade` 會把還在舊版面的靶場搬到語系資料夾版面。三個條件都成立時才寫入 `"primaryLocale": "en"`：從舊版面的上游版本升級、靶場本身被搬動、`range.json` 還沒有 `primaryLocale`。已記錄的值不會被覆寫。升級後請看報告的 R6 與 `range.json`。
- **`ChallengeList` 與 `HomeContent` 的 prop 改名**（D40、LH5）：使用這兩個元件的頁面要傳 `:lists="data"`，取代 `:challenges="data"`。沿用舊名會得到空的清單，並在 console 看到 LW1：`ChallengeList: the "lists" prop is missing on <page>; pass :lists="data" from ../shared/challenges.data.ts (the "challenges" prop was renamed to "lists").`
- **沒有 `range.json` 的 fork**（R17、V-U5）：沒有 `range.json`，或檔案裡沒有 `primaryLocale` 的 fork，現在根網址是繁體中文。要讓英文留在根網址，在 `range.json` 寫 `{"primaryLocale":"en"}`。

額外的輸入（不在 B89 的清單裡；加進來不改任何 spec 列）：

- **RN-02，接上一項**：沒有 `range.json` 的 fork 合併這一版時，可能看到 `CONFLICT (file location)`。git 的目錄改名偵測已經把 fork 自己的頁面放到 `platform/en/` 底下，接受 git 放的路徑即可。之後建置會通過、不會出現 PL-E08，但根網址是繁體中文，直到 `range.json` 加上 `"primaryLocale": "en"`。
- **RN-03，清單頁的標題**：清單頁的標題與標題下面那一行，現在取自該頁 frontmatter 的 `title` 與 `subtitle`（不是 `description`）。沒有 `title` 就沒有標題，沒有 `subtitle` 就沒有那一行，兩種情況都沒有警告。上游的兩個清單頁已加上 `subtitle`；自己另外寫的清單頁要自己補。
- **RN-04，升級以 UP-E14 停下**：說明頁的 frontmatter 無法逐行拆成 `challenge.yaml` 時，搬家在寫入任何檔案之前停下，印出 UP-E14（`frontmatter`）並指出檔案。原因是某個 key 本身是集合或別名（D145），或用了 YAML 1.1 的明確標籤，例如 `!!binary`、`!!timestamp`、`!!merge`、`!!set`、`!!omap`（D146）。做法：讓每個頂層 key 從第 0 欄自成一行，key 之間不用錨點或別名，commit 之後再執行一次 upgrade。README 的升級段落沒有提 UP-E14。
- **RN-05，pre-commit hook**：只把翻譯資料夾移出 index（`git rm -r --cached`）的 commit 現在會成功，並把該語系的 `_redirects` 規則改指向主語系的頁面；以前 hook 會中止。整個語系資料夾都還沒追蹤時，W4 會逐一列出裡面的說明頁。W4 與 W6 印出名稱時，控制字元、`"` 與 `\` 會跳脫。已知限制（要不要列由使用者決定）：移出追蹤後又加進 `.gitignore`，以及 sparse checkout，仍會讓 hook 中止。
- **RN-06，T-0077 其他老師看得到的變更**：
  - 繁中為主語系的靶場，在 Cloudflare Pages 上，舊的 `/zh-TW/…` 位址靠 `_redirects` 的三種規則回到根網址：`/zh-TW/` 一條、每個頂層頁面一條、每個含頁面的頂層資料夾一條（D154）。其他舊位址，以及其他主機上的所有舊位址，由 not-found 頁處理。`platform/public/zh-TW/` 底下的檔案照自己的位址提供，不再被轉走，兩種例外仍會被轉走：放在與頁面資料夾同名的資料夾底下（例如 `platform/public/zh-TW/guide/…`），以及路徑正好等於某個頂層頁面名稱（例如 `platform/public/zh-TW/challenges`）。
  - `redirects:generate`、hook 與 CI 會拒絕不合 slug 文法的 slug，也拒絕全是數字、且等於另一題補零後編號的 slug。
  - `pnpm challenge:keygen` 遇到不能用的 `challenge.yaml` 會停下，印出 `[<slug>]` 與 PL-E14 的文字，exit 1（D152）。
  - hook 的 W6a 與 W6c 現在寫 `an English brief` 與 `a Traditional Chinese brief`（D151）。
  - `pnpm test:smoke` 需要用 `WXL_SMOKE_PAGES=1 pnpm build` 做出的建置。
  - 相依套件：根目錄的 `yaml` 固定在 `2.9.0`，與 create-wxl 相同。
- **RN-07，T-0080**：匯出格式的參考頁有了繁體中文版，繁中的筆記頁會連到它。正式站的 `_redirects` 多一條 `/zh-TW/reference/*  /reference/:splat  302`。只在上游執行的測試，現在把略過的理由寫進測試標題，靶場的測試輸出看得到為什麼略過。新增的語系完整性測試只在上游執行，靶場自己的頁面可以不翻譯。
- **RN-08，可選**：升級在舊版面的靶場上停下時，修好列出的問題再跑一次，可能看到新的問題。內容的錯誤會蓋住靶場檢查；符號連結或已追蹤的目的地造成的失敗，一次只回報一個。被連結的英文說明頁會在 `symlink` 那一行旁邊多一行 `orphan-brief`。要不要放由使用者決定。

發布前的關卡：T-0075 仍是 `pending`。使用者回答「不等 T-0075 能不能發布」之前，不推 `v*` tag。

## 候選票

除了 WIN-TIMEOUT（它擋住這個 PR 的 CI，已開成 T-0082 並落地），這個 PR 一張都沒有開，要開哪幾張由使用者選。

| ID | 問題 | 老師或學習者看到什麼 | 最小修法 | 嚴重度 |
|---|---|---|---|---|
| CT-14 | 2026-12-11 預設分支有 142 個 Dependabot 警告（1 critical、87 high、39 moderate、15 low），repository 沒有 `.github/dependabot.yml`。先前記錄的是 82 個（35 high） | 看不到；但從發布版建立的靶場會帶著同一組相依套件 | 開一個相依套件維護的 epic，加上 `.github/dependabot.yml`。要不要排在下一個 `v*` tag 之前由使用者決定 | high |
| CT-01 | OQ-030：靶場架在帶 base 的位址（GitHub Pages 的 `/<repo>/`）時，執行期用還帶著 base 的路徑判斷語系 | 英文題目頁的控制項顯示「送出旗標」「下載攻擊紀錄」等繁中字串；英文為主語系的靶場則是 `/zh-TW/` 頁在 hydration 後變英文。路由、位址與靜態內容都正確 | 兩個呼叫點先去掉 base 再判斷，先寫 base 為 `/repo/` 的測試。會改到 A29，要先有決策摘要與新的 D 編號 | medium |
| CT-10 | `pnpm create:challenge --backend flask` 產生的 `app.py` 結尾有 `app.run(host='0.0.0.0', port=8000)`；analyzer 會警告，hook 把警告當成拒絕 | 剛建好的 flask 題目第一次 commit 就被拒絕 | 從樣板拿掉那兩行，加一個「建立後能 commit」的測試 | medium |
| CT-16 | SPEC-U-03 已修，但要求的回歸測試沒有加：`range-collection.test.ts` 沒有涵蓋 `fork-init.test.ts`。另有幾項測試強度不足的殘留 | 靶場的根目錄 suite 可能再次轉紅，沒有測試守門 | 把 fork-init 的 create-wxl 案例加進模擬靶場的清單，先紅後綠 | low |
| CT-05 | TB-S4 以外的終端機輸出仍原樣印出名稱與 YAML 文字：validator 的行、`restore_entry` 的行、`number` 的錯誤、兩個用預設 `parse()` 的讀取器 | 含控制字元的資料夾名稱或 YAML 文字，在 commit、`challenge:validate` 或建置時未跳脫就進到終端機 | slug 與路徑都經既有的跳脫函式印出；兩個讀取器加 `logLevel: 'silent'` 或改用嚴格讀取器。也可以維持為已記錄的殘留 | low |
| CT-07 | 說明頁含遞迴的 YAML 別名（`title: &a [*a]`）時，升級以 CW-E14 停下，不是 UP-E14 | 一個沒有指出哪一頁要修的非預期錯誤；沒有寫入任何檔案 | `deepEqual` 加循環偵測，結果改成 `frontmatter`，一個紅燈測試 | low |
| CT-08 | 升級的 RC3 用 `NFC + toLowerCase` 當摺疊鍵，比檔案系統的摺疊窄。APFS 上 `maſ.md`／`mas.md`、`straße.md`／`strasse.md` 是同一個檔案 | 兩個只差這種字元的目的地，其中一個被無聲覆寫，報告卻列出兩個。還原指令可以復原 | (a) 加寬摺疊鍵並加紅燈測試，要先有決策與 D 編號；或 (b) 接受為已知限制 | low |
| BA-9 | `fork:init --rebrand` 會改 `wxl-locale` 這個偏好鍵的名稱，卻不改 IndexedDB 的資料庫名稱 `challenge-tools`（`review/chain-analysis.md:111`、`:196`；`.vitepress/theme/composables/useChallengePersistence.ts:192`） | 同一個 GitHub Pages owner 底下的靶場，rebrand 之後學習者存在 IndexedDB 的檔案仍然共用 | 把 IndexedDB 的名稱也納入 `fork:init --rebrand` 改的範圍；或只記錄在 OQ-018 | low |
| WIN-TIMEOUT（已開成 T-0082 並落地，`4fdb307`，#108） | create-wxl 的升級測試在 `windows-latest` 上隨機超過預設的 5 秒 timeout：`main` 最近六次 CI 有三次失敗（`ca9aba1` 13 項、`00dd867` 4 項），收尾 PR #107 連續兩次失敗（2 項、5 項），每次逾時的測試都不同 | 老師與學習者看不到；會擋住任何 PR 與發布的 RP0 | `create-wxl/vitest.config.mjs` 設定 `testTimeout: 30_000`。同一個 commit 在 Windows 上跑三次都通過，最慢的單一測試 7180 ms（T-0082 的紀錄） | low，已處理 |
| CT-03 | 整個 `platform/challenge/` 都還沒追蹤時，hook 不印 W4a | 少了一行提醒哪些宣告資料夾沒被追蹤 | 把收合的樹展開成 `<tree><slug>/`，逐一印 W4a，加一個 hook 測試。可與 CT-04、CT-06 同票 | low |
| CT-06 | hook 的 cached removal 還有三種情況會停下：移出追蹤後又 ignore、sparse checkout、intent-to-add 的檔案被刪 | commit 被 hook 中止（O5 或 W9），和這個 epic 之前相同 | 用真實 index 的複本建立探測，取代 `read-tree HEAD`；或只在 release note 列為已知限制 | low |
| CT-02 | 繁中頁面有沒翻譯的標籤：側欄的「Pentest Notes」、每頁的「On this page」。`notes.md:102` 還有一個詞彙表禁用的詞 | 繁中導覽頁上夾著英文標籤 | 側欄文字改成「滲透筆記」，設定各語系的 `outline.label`，改一個詞並跑 prose audit。介面上同一個詞要不要一起改由使用者決定 | low |
| R6-count-one-paths | 只搬一個路徑時，英文的升級報告印 `1 paths` | R6 那一行的文法小錯；繁中不受影響 | 先由使用者核可 canonical sentence 的勘誤，再改一個條件式與三個固定的字串；或接受原文 | low |
| R4-conflict-line-unconditional | 升級報告的 R4 固定叫老師處理衝突標記，即使這次沒有寫出任何標記 | 沒有 UP-A1 時仍讀到「處理上面的衝突標記」 | 維持原文（只記錄），或開票：R3 含 UP-A1 時才印那半句。會改 canonical sentence | low |
| T77-08-non-mapping-brief | 說明頁的 frontmatter 不是 mapping 時，validate 的訊息沒有 VM 列 | `<path>: invalid YAML: the frontmatter is not a mapping`；訊息是對的 | 加一列 VM 與一個固定訊息的測試 | low |
| T0079-10-cold-start-flakes | 測試執行的雜訊與不穩：happy-dom 下的 `ECONNREFUSED` 行、Pyodide 啟動逾時、smoke 重用舊的 preview server | 完整 suite 每次多一段錯誤輸出；`pnpm test:smoke` 在負載下可能逾時，或對舊的建置回報通過 | 那個測試檔加 `// @vitest-environment node`；smoke spec 改成序列或加長逾時；不重用既有的 server | low |
| T0076-followups-open | security-T-0076 的後續沒做完：8a 讀檔前沒有確認路徑仍在靶場根目錄底下（T-1）、補救句裡的 slug 沒有加引號（T-2）、特殊權限位元沒有測試（T-4）、`challenge.yaml` 本身是連結的案例（T-6） | 看不到；T-1 只在 Windows 且關掉 `core.protectNTFS` 時可達 | 讀寫前各加一次 `isSameOrUnder` 檢查與測試，補兩個測試；T-2 要先決定 | low |
| CREATE-WXL-run-git-local-failure | create-wxl 的「on win32, finds git.exe …」測試在開發用的 Mac 上失敗，CI 的四個 job 都通過 | 看不到（只影響開發者） | 非 Windows 的那一半不要依賴執行複製出來的系統 binary，或寫明理由略過 | low |
| CT-15 | create-wxl 的測試與 planner：寬鬆的斷言、沒有固定住的呼叫點、缺特殊權限位元的案例 | 看不到 | 每項一個紅燈測試，改用 `toEqual` 或逐位元組比對，兩處讀取改用 `Object.hasOwn` | low |
| QUALITY-ONLY-backlog | 六張票留下的 quality-only 項目：T-0077 的 229 項，加上其他五張票的 SMELL 與 F 項 | 幾乎看不到。一個例外：清單頁沒有 `title` 也沒有 `subtitle` 時，會留下一個帶邊距的空 header | 一張可選的品質票，篩出處置表中標為 quality-only 的列；或只記錄 | low |
| DN-11 | `scripts/generate-redirects.ts:563` 的註解說建置 log 的 PL-E08 文字沒有跳脫，實際上有 | 看不到 | 改註解，併進下一張動到這個檔案的票 | low |
| DN-13 | 英文導覽頁有一句重複了「written」（`platform/en/guide/index.md:32`） | 一句正確但拗口的英文 | 改寫那一句。它是上游頁面，要連同 U130 的斷言一起處理（D108） | low |
| CT-04 | `scripts/pre-commit.sh` 檔頭第 31 行有 137 個字元 | 看不到 | 併進下一張動到 hook 的票（CT-03） | none |

## 留給之後的 hardening 與已接受的殘留

已接受的殘留，影響都很窄，沒有跨越信任邊界：

- 沒有衝突標記的檔案若含未知的 YAML 標籤，`yaml` 預設的 `parse()` 會把原始行（含控制字元）印到終端機（V-1）。這是 T-0077 C2-01 已記錄的殘留：寫得進這個檔案的人本來就能 commit。BB-1 走衝突檔的路徑，實測沒有重現。產品面在 CT-05。
- RC3 的摺疊鍵比 APFS 窄（V-2），和 TB11 的「never through … a name alias」字面不符。寫入名稱的人本來就有內容權限，影響留在靶場內，R5 的還原可以復原。沒有在真的升級上跑過。候選票 CT-08。
- BA-15 只在關掉 git 預設的 `core.protectNTFS` 時成立（V-3）。沒有 Windows 機器可以實測。屬縱深防禦，在候選票 T0076-followups-open。
- 跳脫只涵蓋 C0、DEL、C1 與孤立的 surrogate。bidi、零寬字元與 U+2028、U+2029 會原樣印出，只有視覺影響（D10、D140、R-11 已接受）。
- 搬家 planner 會保守停下的邊界情況：CR 開頭的 frontmatter 行、空的 frontmatter、像整數的 key、排除路徑底下的翻譯說明頁被報成 `orphan-brief`。操作者自己的 shell 設了 `LOG_TOKENS` 或 `LOG_STREAM` 時，`yaml` 會寫 stdout。
- 跨版面升級之後、commit 之前，轉址相關的測試是紅的，stage 或 commit 之後才轉綠（T-0081:1241）。README 的 `pnpm test` 那一列在這個收尾 PR 補了一句。
- 新建靶場的 `main` 收到 push 不會啟動 Quality Gates，epic 0007 已記錄（T-0077:3607-3608）。
- 語系完整性測試的 `markdownStructure` 比 CommonMark／GFM 窄：不認 setext 或縮排標題、帶 info string 的 fence、沒有前置 `|` 的表格。上游頁面若用了這些寫法，會被算錯（T-0080 的 STD-16／F9）。不論品質票開不開，都記為已知限制。
- `pnpm test:challenges` 對冷啟動的 `pnpm docs:dev` 曾讓 selected-excerpts 回一次 503。單獨重跑、下一次完整執行、`pnpm challenge:keygen` 之後的冷重跑都通過。只記錄，再出現時才查（`review/stage8-T-0079.md:109`）。

Spec 的文字缺口，列在串連分析的「spec 缺口」，沒有改 spec：

- TB6 仍寫「沒有 T-0058 時名稱原樣進到 hook 的終端機」，T-0078 已處理 W4 與 W6（`spec.en.md:410`）。TB2 列的原樣輸出訊息漏了 LW1，以及 validate、keygen 的訊息（`spec.en.md:406`）。
- TB5 寫「最多一個 slug 或 splat segment」，但 Cloudflare 的 splat 可以跨多段；安全主張不受影響（`spec.en.md:409`）。
- TB-S4、TB11 與 area U 的 B5 沒有帶上 TB1 對 bidi 等字元的限制。
- D124 的上游專用清單比實際在靶場略過的測試短（B71 的 smoke 案例、Y39、L42）。D98 沒有要求翻譯說明頁必須是頁面。
- S53 與 V-S5 沒有說格狀檢視算不算「清單」。格狀的卡片沒有複製控制項，這個 epic 之前就是如此。主語系清單的複製文字是 `/zh-TW/c/NNN`，這是預期行為（S53、D30）。
- `spec.en.md` 與 `spec.zh-TW.md` 的檔頭寫 revision 2.5，traceability 已到 2.11。

給之後 epic 的輸入：

- 第三個語系（日文）的 epic：測試 fixture 假設只有兩個語系（`tests/unit/components/ChallengeList.test.ts:1167-1169`、`tests/site-smoke/list-strings.spec.ts:28`）。A22、A31 的第三語系示範到那時才有真的案例。
- 升級的 epic：8a 加上可寫入的預先檢查，讓 step 9 中途的失敗在寫入前被擋下（`review/security-T-0081.md:102`）。不跨版面的升級也跑 walk 是否太嚴，由使用者判斷（:88）。
- `/en/` 底下的 not-found 頁：靜態的 `404.html` 是 `zh-TW`，hydration 後顯示英文與 `lang="en-US"`。符合「頁面以位址的語言顯示」，但沒有任何列固定它。
- 紀錄的位置：T-0076 的第 6 階段審查是票裡的一節，不是 `review/` 底下的檔案。第 8 階段的原始 log 留在本機被 gitignore 的 `.proj.handoffs/`，沒有 commit。

## ADR 與 open question

- 沒有新的 ADR：D1～D154 都寫在 spec 0010 與 traceability，收尾整理的項目沒有任何一項要求新增 ADR。
- **OQ-024** 改為 closed（2026-12-11，epic 0010）：繁體中文成為根語系、英文搬到 `/en/`，由這六張票落地。
- **OQ-020** 更新，維持 open：設定紀錄現在可以有 `primaryLocale`；0005 的 R2 由 spec 0010 的 Overridden contracts 修訂。
- **OQ-018** 更新，維持 open：同一個 GitHub Pages owner 底下的靶場仍共用語系偏好 `wxl-locale`，`fork:init --rebrand` 會改 key 的名稱。這次多寫一句 B88 沒有列的內容（來自 T-0077 第 7 階段的 C1-02）：各靶場的主語系可以不同，在一個靶場存的偏好可能把學習者帶到另一個靶場的翻譯樹。
- **OQ-030** 更新，維持 open：第 8 階段在瀏覽器觀察到三次（T-0077、T-0079、T-0080，都在帶 base 的 F-3）。Revisit 的條件已成立，下一步是候選票 CT-01。
- 新增的條目，從 OQ-033 起：
  - OQ-033：繁中介面的「挑戰」要不要換、換成什麼（L-O3、K-5）。
  - OQ-034：要不要用工具檢查 flag 的值沒有出現在 `challenge.yaml` 與說明頁（N20）。
  - OQ-035：CI 要不要建置並測試英文為主語系的站（B-O2、D136）。
  - OQ-036：清單與首頁以外的元件，介面字串要不要也在伺服端以頁面語系輸出（D128）。
  - OQ-037：什麼情況下要在 Cloudflare Pages 上重新觀察 S61（R-2）。條目列出還沒在部署上觀察過的輸入：`..%2F`，以及 `platform/public/zh-TW/guide/` 底下的靜態檔。
  - OQ-038：升級搬家的五種殘留情況，哪些需要自己的規則：submodule 的 working tree、說明頁與宣告落在不同列、檔案與資料夾的前綴衝突、Windows 的 `core.symlinks=false`、不分大小寫檔案系統上的 `--from` base。前兩種老師看得到，但只讀過程式碼，還沒在終端機重現。
- OQ-009（要不要量測 coverage）維持 open，見「要改的地方」第 5 項。

## 等使用者決定的事

下面各項都不擋這個 PR。

1. 使用者對勘誤草稿回的「痛一」是不是「同意」（T-0081:1165-1168）。這是 parent 自己的解讀。若不是，U50、U51、U54、U55、U57、U61、U63、U153 要重新規劃。
2. 發布能不能不等 T-0075。CT-14 要不要排在 tag 之前，一起決定。
3. VL8 與 L43 的範圍（`traceability.md:2132、:2755`）。(A，建議) 把 L43 縮成「`pnpm test:challenges` 通過，加上 door-is-open 一頁的路徑與 `lang` 觀察」。(B) 把 VL8 加寬成四個 spec 的 BASE_URL 都開，要補三次頁面觀察。
4. README「搬到語系資料夾」段落的三項可選補充（DN-02）。(a) 合併已把每一頁搬好的 fork：建議加。(b) 新版移除的檔案：建議不加，只記錄。(c) 清單頁標題取自 `title` 與 `subtitle`：沒有建議。答「要」的項目要一併修訂 B84。
5. 兩個 hard rule 的問題（RL-17）。(1) 不是題目頁內 Browser 分頁的列，agent-browser 算不算 hard rule 4 的表面。(2) 不會 push、用完就刪的拋棄式 clone 裡的 fixture commit，是否不必用 `/tw-emoji-commit`。兩個答案都是通用流程，先提給 harness-agile。
6. 詞彙表新造的詞「語系資料夾版面」要保留還是刪掉（`GLOSSARY.md:445-447`）。
7. T-0077 被駁回的 55 個候選的追蹤建議，按主題回答要不要做（`review/security-T-0077.md:175-229`）：(a) 終端機原樣輸出、(b) 首頁連結檢查、(c) 符號連結、(d) `challenge.yaml` 可以指向什麼、(e) CI 強化、(f) flag 強度與文件、(g) 穩健性與品質、(h) 不建議動作。
8. OQ-009 選 (a) 或 (b)；候選票要開哪幾張；platform-notes 的六條要不要加；CT-02 的介面用詞要不要併入 OQ-033；release note 要不要放 RN-08 與 RN-05 的已知限制。
9. `CXPhoenix/wxl-e2e-0007` 與 Cloudflare Pages 上的預覽部署（含本 epic 的 `stage8/*` 部署）要不要刪（T-0077:3283-3285）。
10. README `pnpm test` 一列的可選補充（DN-01）：升級之後先 stage，報告 R5 的還原指令就不再能撤銷升級；要不要在兩份 README 加上「想保留還原的機會，測完用 `git reset -q` 取消 stage（不會動到檔案）」。

parent 依 2026-12-08 的常設授權已決定，列給使用者看：

- 串連分析沒有開票。spec 信任邊界的文字缺口只列出，不改 spec。
- 第 6 階段修正回合的變更已在收尾時重讀，沒有另外安排獨立的 delta 安全審查。使用者若要，請在下一個 tag 之前提出。
- 第 8 階段的原始 log 留在本機，不 commit。`spec.en.md` 檔頭的 revision 沒有改。

已完成的外部清理：`stage8/*` 分支全部刪除，最後兩條（`stage8/T-0081`、`stage8/T-0081-en`）由 parent 在 2026-12-11 經使用者核可後刪除。四個暫時的公開 repository `CXPhoenix/wxl-e2e-0010-t0078`、`-t0079`、`-t0080`、`-t0081` 由使用者在 2026-12-11 刪除（agent 的 token 沒有 `delete_repo`），parent 之後逐一查詢都回 HTTP 404。`-t0077` 更早就由使用者刪除。`CXPhoenix/wxl-e2e-0007`（epic 0007）與 Cloudflare Pages 上的預覽部署（含本 epic 第 8 階段 `stage8/*` 分支的部署）沒有刪，T-0077 已交給使用者決定（T-0077:3283-3285）。
