# Stage 8 端對端驗證：T-0079（題目清單與首頁字串）

## 範圍

- 票：`.proj.tickets/0010-primary-locale-layout/T-0079-list-strings-static-and-hydrated.md`「## Stage 8」；列的定義：同一張票「Stage 8 rows (AC-57)」的 VL1–VL9。
- 受測的票分支 HEAD：`3ed6831`。
- 日期：2026-12-09。F-3 的建立與 push 依使用者核准（票 Comments 的標準授權）。
- 本檔只記錄各組 executor 的結果與獨立檢查（checker）的判定；處置欄一律標「待 parent 處置」，不在此決定。

## Fixture

| Id | 內容 | 位置 |
|---|---|---|
| F-1 | `stage8/T-0079` = `3ed6831` + `a022f18`：fixture 題目 `zh-only`（#999，只有繁中說明頁）；沒有 `range.json`，P = zh-TW | `https://stage8-t-0079.wxl-platform.pages.dev` |
| F-2 | `stage8/T-0079-en` = `3ed6831` + `a28c3ec`：`range.json` `{"primaryLocale": "en"}`、fixture 題目 `en-only`（#998，只有英文說明頁） | `https://stage8-t-0079-en.wxl-platform.pages.dev` |
| F-3 | `CXPhoenix/wxl-e2e-0010-t0079`（GitHub Pages 暫時靶場，base `/wxl-e2e-0010-t0079/`），由使用者核准建立；在 `a022f18` 打包的 create-wxl 產生。Deploy run `48223997090` | `https://cxphoenix.github.io/wxl-e2e-0010-t0079/` |
| F-6 | 票分支（`3ed6831`）在 scratch 目錄的 clone，每組各自一份（VL6 的 `f6-vl6`、VL7／VL8 的 `f6-dev`），不 push；**已全數刪除**（VL6、dev 兩份都確認不在） | 本機（已刪） |

## 驗證的表面

- **terminal**：`curl -s`（F-1、F-2 預覽）、`pnpm docs:build`（含 `WXL_SMOKE_PAGES=1`）、`pnpm docs:dev`、`pnpm test:challenges`，在 F-6 clone 上執行；`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`、`CI` 未設定（executor 自述，證據中沒有環境傾印，見發現）。
- **瀏覽器**：agent-browser（獨立 session，storage 互不相通；每次請求前清 `localStorage`、`sessionStorage`、IndexedDB，再開新分頁）。題目頁都點開頁面內的 Browser 分頁並確認題目 app 已載入（hard rule 4 的表面）。
- 每一組由 executor 執行，再由另一個 agent 只看原始紀錄、截圖與重新取得的頁面獨立判定。

## 結果

| 列 | 表面 | executor | 獨立檢查 | 重跑（ev2） |
|---|---|---|---|---|
| VL1 | terminal `curl -s`，F-1：`/challenges`、`/en/challenges`、`/`、`/en/` | 通過 | 同意（重抓四個網址與證據逐位元相同） | 未重跑 |
| VL2 | Browser panel，F-1 `/challenges`（stored zh-TW）與 `/en/challenges`（stored en），list 與 grid，對照 `curl` | 通過 | 同意 | 未重跑 |
| VL3 | Browser panel，F-1 `/en/challenges` stored en，再到題目頁的 Browser 分頁 | 通過 | 同意 | 重跑通過；檢查者同意 |
| VL4 | Browser panel，F-1 `/challenges`、`/`、`/en/` | 通過 | 同意 | 重跑通過；檢查者不同意（見下） |
| VL5 | F-3 GitHub Pages 靶場，agent-browser（頁面＋頁面內 Browser 分頁）與 `curl -s` | 通過 | 同意（檢查者自行重抓 F-3，並從線上 theme bundle 確認 SITE_ORIGIN 為 `https://cxphoenix.github.io/wxl-e2e-0010-t0079`） | 重跑通過（stored en）；檢查者同意 |
| VL6 | terminal，F-6 clone 上建置兩次；再對 F-1 請求一次 | 通過 | 同意（重跑唯讀 `curl`，body 與證據相同） | 重跑通過；檢查者同意 |
| VL7 | terminal＋agent-browser，F-6 `pnpm docs:dev` | 通過 | 同意（附偏離，見下） | 重跑通過；檢查者同意 |
| VL8 | terminal `pnpm test:challenges`＋agent-browser，F-6 dev server | 通過 | 同意（附偏離，見下） | 重跑通過（冷啟動）；檢查者同意 |
| VL9 | `curl -s`（靜態半）＋Browser panel（hydration 半），F-2（P = en） | 通過 | 同意（兩半各自同意） | 未重跑 |

首輪九列全部通過，所有獨立檢查皆同意。依獨立複核的缺口重跑 VL3–VL8 後（證據 `ev2/`，見下一節），六列 executor 皆通過，但 **VL4 的檢查者不同意**（程序偏離，非行為失敗），當時 VL1–VL9 的整體結論暫列「尚未成立」；parent 以 stored `zh-TW` 補跑 VL4 的 `/en/` 後成立（見文末「VL4 補跑」），**VL1–VL9 全部通過**。

### 各列重點

- **VL1**：四個網址皆 HTTP 200。`/challenges`（`<html lang="zh-TW">`）與 `/en/challenges`（`en-US`）的 CS1–CS9、`/` 與 `/en/` 的 CH1 12 個字串皆等於各自語系的 i18n 表（`.vitepress/theme/i18n/messages/zh-TW.json`、`en.json`）與 `platform/<locale>/challenges.md` 的 frontmatter；兩頁都沒有出現另一語系的顯示文字。`/en/challenges` 的 #999 列有 `Traditional Chinese only` mark，標題 `lang="zh-TW"`，日期 `Nov 22, 2026`；zh-TW 列日期 `2026年11月22日`；`/challenges` 沒有 `data-locale-mark`。
- **VL2**：list 與 grid 兩種檢視、兩個語系，hydration 後的 CS1–CS9 與日期（zh：2026年4月2日、8月17日、9月6日、9月13日、11月22日；en：Apr 2、Aug 17、Sep 6、Sep 13、Nov 22 2026）都和 `curl` 的靜態 HTML 相同。`/en/challenges` 的 #999 有 mark 與 `lang="zh-TW"`，`/challenges` 沒有任何 mark 或列上的 `lang`。
- **VL3**：`/en/challenges` stored en，#999 的複製文字 `wxl.browserlab.online/en/c/999`（`title` 為 `https://wxl.browserlab.online/en/c/999`），未點複製鈕。點該列到 `/challenge/zh-only/`（`<html lang="zh-TW">`），提示為英文 `This page has no English version, so it is shown in Traditional Chinese.`，連結 `Go to the English challenge list` 指向 `/en/challenges`；`wxl-locale` 仍為 `en`；Browser 分頁位址 `https://challenge-zh-only.localhost/`，iframe app 已載入。
- **VL4**：輸入 `zzzz-no-match`，空狀態 `找不到符合條件的題目，請調整搜尋或篩選條件。`，筆數 `0 道挑戰`。`/` 與 `/en/` 的統計相同（total 5、easy 4、medium 1、hard 0、mystery 0）；最新題目 #999 排第一，只在 `/en/` 有 mark。
- **VL5**：stored en。`/wxl-e2e-0010-t0079/en/challenges` 五個列 `href` 都只帶一次 base：四個 `/wxl-e2e-0010-t0079/en/challenge/<slug>/`，#999 為 `/wxl-e2e-0010-t0079/challenge/zh-only/`（P = zh-TW，沒有 `/en`）。page 模式複製文字為 `cxphoenix.github.io/wxl-e2e-0010-t0079/en/challenge/door-is-open/`（其餘三題同型）與 `cxphoenix.github.io/wxl-e2e-0010-t0079/challenge/zh-only/`。點 door-is-open 落在 `/wxl-e2e-0010-t0079/en/challenge/door-is-open/`，Browser 分頁載入 FileHub 登入畫面（`https://challenge-door-is-open.localhost/`）。
- **VL6**：`pnpm docs:build` exit 0，PAT4（照 traceability 原文）exit 0；`WXL_SMOKE_PAGES=1 pnpm docs:build` exit 0，PAT4 exit 1，dist 內出現 `smoke-fixtures`、`en/smoke-fixtures` 與兩個 smoke-fixture asset chunk。F-1 的 `/en/smoke-fixtures/english-only` 回 HTTP 404，`<title>404 | Web eXploitation Laboratory</title>`，內文沒有 `Smoke fixture`。
- **VL7**：dev server 不重啟，baseline `#001 知的必要 easy`；`difficulty` 改 `hard` 並 reload 為 `hard`；zh-TW brief 標題改 `知的必要-EDIT` 並 reload 後顯示新標題；`git checkout platform` 後 `git status --short` 為空。
- **VL8**：`pnpm test:challenges` 第 3 次 4 passed（19.1s：door-is-open、just-a-preview、selected-excerpts、staff-only）。stored none 時 `/challenge/door-is-open/` 路徑不變、`<html lang="zh-TW">`、h1 `知的必要`，Browser 分頁載入 FileHub。
- **VL9**：F-2 `/zh-TW/challenges`（stored zh-TW）的 #998 `Stage 8: English-only challenge` 有 `只有英文` mark、標題 `lang="en"`；`/challenges`（stored en）全英文、沒有 mark 與 `lang`。靜態與 hydration 的 CS1–CS9 在兩個語系與兩種檢視皆相同。

## 重跑（依獨立複核的缺口）

首輪複核指出的缺口，逐項重跑；每列都用新的 agent-browser session、請求前清 `localStorage`、`sessionStorage`、IndexedDB 並讀回、再開新分頁。證據：`/private/tmp/claude-501/s/892895132392/scratchpad/s8-t0079/ev2`（`browser/`、`f3/`、`VL6/`、`dev/`）。程式碼沒有變動。

| 列 | 關掉的缺口 | 重跑結果 | 檢查者 |
|---|---|---|---|
| VL3 | 補真實指標點擊（mouse move/down/up）與 stored `en` 的設定與讀回；點擊前後路徑與 stored 都記錄 | 通過：複製文字 `wxl.browserlab.online/en/c/999`，點擊後 `/challenge/zh-only/`，stored 仍 `en`，area A 為英文，Browser 分頁載入 app | 同意（小瑕疵：點擊座標落在 mark 上而非標題，仍在同一個 `<a>`；log 無 HEAD 與部署 commit） |
| VL4 | 補 stored 值；補 hydration 後的首頁統計與最新題目；空狀態與 zh-TW 表逐字比對 | 通過：空狀態與 `zh-TW.json` 第 49 行相同；`/`、`/en/` 統計 5/4/1/0/0，#999 排第一，只在 `/en/` 有 mark | **不同意**：(1) 列的 Stored 為 `zh-TW`，Part C 讀 `/en/` 時 executor 自行改設 `en`；(2) zh-TW 空狀態的 grep 是事後補註，不是記錄過的指令；(3) Part B 的 `eval --stdin` 沒有 exit 碼、輸出重複、腳本事後才貼；(4) 無 HEAD／部署 commit；另 zh-TW 的 about 與 step 說明沒有對照證據 |
| VL5 | F-3 stored `en` 設定與讀回、provenance（worktree HEAD、deploy run `48223997090`、range 的 headSha `0f8c4f63`） | 通過：五個列 `href` 各帶一次 `/wxl-e2e-0010-t0079/`；複製文字為 `cxphoenix.github.io/wxl-e2e-0010-t0079/…`；點擊落在 `/en/challenge/door-is-open/`；Browser 分頁載入 FileHub | 同意（見缺口） |
| VL6 | 完整 transcript（clone HEAD `3ed68313`、環境變數為空、嚴格 exit 碼，不經 pipe） | 通過：一般建置 exit 0、PAT4 exit 0；`WXL_SMOKE_PAGES=1` 建置 exit 0、PAT4 exit 1；F-1 `/en/smoke-fixtures/english-only` 為 404，並在 Browser 看到 `.NotFound`（`404 / PAGE NOT FOUND`） | 同意 |
| VL7 | stored `zh-TW`；difficulty 與 brief 標題分開、一次改一處；dev server 不重啟 | 通過：badge `easy`→`hard`；標題 `知的必要-STAGE8`；還原後 `git status --short` 為空；dev server PID 全程 39756 | 同意 |
| VL8 | 冷啟動（無 server、乾淨樹）整套 suite；補 door-is-open 頁路徑與 lang | 通過：第一次冷啟動 4 失敗（clone 缺 gitignored 的 `runtime.wasm`，執行 `pnpm challenge:keygen` 後解決）；第二次冷啟動 4 passed（18.9s）；頁面路徑不變、`<html lang="zh-TW">`、h1 `知的必要`、Browser 分頁載入 FileHub | 同意（見缺口） |

### 重跑的偏離與剩餘缺口

1. **VL4 檢查者不同意（待 parent 處置）**：需以 stored `zh-TW` 重新開新分頁讀 `/en/`（依 A5 預期仍停在 `/en/` 且 stored 變 `en`），補一條有 exit 碼的 zh-TW 空狀態 grep、一條有 exit 碼的首頁 eval，並補 zh-TW 的 about 與 step 說明對照。行為面（統計、排序、mark）在 `en` 與 `zh-TW` 下的觀察都成立，不合的是程序。
2. **VL3、VL4 的 log 沒有 HEAD、部署 commit 或 agent-browser 版本**：只能由 URL 推定受測表面。
3. **VL5 的 provenance 沒有接到 F-1 的 head**：log 只有 range 自己的 head `0f8c4f63` 與 worktree HEAD `3ed68313`，沒有 `CREATE_WXL_COMMIT`、`range.json` 的 upstream 欄位或 tarball 雜湊，無法證明 F-3 的內容就是 `a022f18`；range 的 `curl` 沒有 HTTP 狀態碼；`03-browser-tab.png` 與 `04-browser-tab-loaded.png` 位元相同；列 4、5 的複製文字只在 DOM eval 中；「真實指標點擊」依 agent-browser 的語意，沒有座標或事件紀錄。
4. **VL6**：log 有一行沒有 `$` 的 orphan（`docs:build` 的 grep）；PAT4 以雙引號執行，非 traceability 字面（單引號）；F-6 clone 的 `node_modules`、`.vitepress/wasm` 由 worktree 複製。**規格缺陷**：VL6 Expected 引用 L34，但 404 是 L36 的建置輸出，需更正矩陣。hydration 後的 404 在 `/en/` 下顯示 VitePress 預設英文並將 `lang` 改為 `en-US`，靜態 `404.html` 為 `zh-TW`；沒有列檢查此頁文字。
5. **VL7、VL8**：VL7.log、VL8.log 是整理過的 transcript（數個指令沒有 `$` 行、相對路徑的 cwd 未顯示）。VL8 的根因（`No chall-data section found in WASM binary`）沒有原始證據，只有間接佐證；F-6 的配方少了 `pnpm challenge:keygen`，需補進 F-6 或 VL8 的 Action。VL8 頁面點擊 Browser 分頁沒有可觀察的效果（Browser 是預設分頁，點擊前 app 已載入），不能說是「點開」；只有 door-is-open 驗了路徑與 lang，其他三題只靠 suite。
6. **VL1、VL2、VL9 未重跑**，首輪缺口 1、2、8、9（CS7 desc 值、VL1.log 不完整、description `lang`、hydration 間接證明）原樣保留。
7. executor 的 `agent-browser` session `s8r-b` 未關閉（`close --all` 被權限分類器拒絕）；無證據影響。

## 原始輸出：VL1 的 CS 字串（F-1，`curl -s`）

| 代號 | `/challenges`（zh-TW） | `/en/challenges`（en） |
|---|---|---|
| CS1 `<h1>` | `挑戰` | `Challenges` |
| CS2 副標（`<h1>` 之後的 `<p>`） | `選一道題目開始` | `Choose a challenge to begin` |
| CS3 搜尋框 placeholder | `搜尋題目、描述、標籤…` | `Search challenges, descriptions, tags…` |
| CS4 `value=""` 選項 | `所有難度` | `All difficulties` |
| CS5 `value=""` 選項 | `所有類別` | `All categories` |
| CS6 排序選項 | `排序：ID`、`排序：難度`、`排序：類別`、`排序：日期` | `Sort: ID`、`Sort: Difficulty`、`Sort: Category`、`Sort: Date` |
| CS7 排序方向 `title`（asc 狀態） | `升冪` | `Ascending` |
| CS8 檢視模式 `title` | `格線模式`、`列表模式` | `Grid mode`、`List mode` |
| CS9 筆數 | `5 道挑戰` | `5 challenges` |

CH1（`/` 與 `/en/`，各 12 個字串）：zh-TW 為 `關於 WXL`、`平台統計`、`題目總數`、`最新題目`、`三步驟快速開始`、`選擇挑戰`、`使用工具`、`提交 Flag`（其餘 4 個為 about 段落與三個步驟說明，檢查者逐一核對有出現）；en 為 `About WXL`、`Platform Statistics`、`Total challenges`、`Latest Challenges`、`Three Steps to Get Started`、`Pick a challenge`、`Use the tools`、`Submit the flag`。兩頁都沒有另一語系的 CH1 值。

## 原始輸出：VL9 靜態半（F-2，P = en，`curl -s`）

- `/zh-TW/challenges`（`<html lang="zh-TW">`）：CS1–CS9 與上表 zh-TW 欄相同。#998：`href="/challenge/en-only/"`，標題 `<span data-row-title lang="en">Stage 8: English-only challenge</span>`，恰好一個 `data-locale-mark`，文字 `只有英文`，日期 `2026年11月22日`。
- `/challenges`（`<html lang="en-US">`）：CS1–CS9 與上表 en 欄相同。#998 的 `data-locale-mark` 數量 0，標題沒有 `lang` 屬性，日期 `Nov 22, 2026`。
- `/zh-TW/` 的 CH1 全為 zh-TW，`/` 的 CH1 全為 en，沒有另一語系的值。

## 發現與處置

一律標「待 parent 處置」。

### 沒有 FAIL，沒有檢查者不同意

### 觀察與證據缺口（來自各組 executor 與 checker）

1. **（待 parent 處置）CS7 只觀察到 asc 值**：靜態 HTML 只帶 `升冪`／`Ascending`；`降冪`／`Descending`（`sort_dir_desc`）在 VL1、VL2、VL9 都沒有觀察到（VL2 的比對腳本 `cmp.py` 沒有真正斷言 CS7，由檢查者目視核對）。
2. **（待 parent 處置）VL1.log 不完整**：只記錄 12 個 CH1 字串中的 8 個（缺 about 段落與 step1–3 說明）；`CS2 header p` 那行記到的是導覽列文字，沒有像 VL9.log 那樣補上 `<h1>…</h1><p>` 的修正行。原始 `vl1_*.html` 是正確的，檢查者已對照確認。
3. **（待 parent 處置）VL7 與規格條件的偏離**：traceability 的 Stored 欄為 `zh-TW`，executor 在 stored none 下執行；步驟順序為兩項同時修改再 reload，easy→hard 的單獨轉換沒有單獨觀察到（之後 step A 起點已是 `hard`）；log 沒有 reload 動作，也沒有 localStorage 狀態。檢查者判定結論仍成立。
4. **（待 parent 處置）VL8 的範圍與穩定性**：L43 要求每個 spec 的 `BASE_URL` 都確認路徑與 `<html lang>`，executor 只手動驗了 door-is-open，staff-only、just-a-preview、selected-excerpts 沒有 path／lang 證據（VL8 的 Action 只寫一個網址，與 L43 範圍不一致）。`pnpm test:challenges` 第 1 次因 clone 缺 gitignored 的 `runtime.wasm` 全數失敗（setup 問題，已從 worktree 複製）；第 2 次 selected-excerpts 在冷啟動的 dev server 上回 503，單獨重跑與第 3 次完整跑都通過，原因未查明、未在冷啟動的乾淨完整執行重現通過。F-6 setup 備註：新 clone 還要複製 `platform/public/challenge/*/runtime.wasm`。
5. **（待 parent 處置）VL6 缺指令紀錄**：證據沒有 clone 的 `git rev-parse HEAD`、環境變數（`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`、`CI`）未設定的傾印、第二次建置的 `WXL_SMOKE_PAGES=1` 字面與 PAT4 的呼叫文字；clone 已刪，無法補查。輸出（fixture 檔案只在第二次建置出現）與這些說法一致。404 只驗了狀態碼與 `<title>`（靜態 HTML 的 `#app` 為空），沒有在 Browser panel 看 `.NotFound` 實際渲染。
6. **（待 parent 處置）VL5 的前置紀錄**：第一個清 storage 的 eval 有 SyntaxError，之後沒有獨立紀錄 stored `en` 如何設定（只記錄到點擊前後都是 `en`）；IndexedDB 在開啟清單頁之後才清（對 VL5 無影響）；列的點擊沒有指令紀錄（落地網址一致但直接導航也會相同）；證據沒有記錄 F-3 建置所用 commit（部署 run `48223997090`、打包於 `a022f18` 為 parent 提供）。
7. **（待 parent 處置）VL2／VL3／VL4／VL9 的紀錄品質**：VL2.log 的 en 區塊與 VL9.log 兩區塊標題都誤植為 `### VL2 zh /challenges`；VL3 的點擊是 JS `el.click()` 而非指標點擊，點擊前路徑與 stored 沒有記錄，`VL3_browsertab.log` 的 addr／iframe src 為空（selector 問題，以 snapshot 與截圖為準）；VL4 的 Stored 欄為 zh-TW，但 `/en/` 是在 stored en 下開啟，兩個 `VL4_home_*.log` 都沒記錄 stored 值，且 CH1 hydration 只存了不透明的布林值；沒有任何截圖顯示 #999 或 #998 的列與 mark（在畫面下方）、VL4 首頁截圖沒有顯示統計與最新題目，這些判定靠 JSON／DOM dump。
8. **（待 parent 處置）L27 的 description `lang` 無法觀察**：fixture #999、#998 沒有 description（靜態 HTML 為 `<!---->`），只有標題 `lang` 有證據。
9. **（待 parent 處置）hydration 只間接證明**：list 檢視用固定 5.5 秒等待，hydration 靠 grid 切換重繪與 VL4 篩選有反應來間接顯示。
10. **（待 parent 處置）既有問題 OQ-030，另開票候選**：F-3（base `/wxl-e2e-0010-t0079/`）的題目頁在 stored `en`、`<html lang="en-US">` 下，介面字串語言混用。zh-TW：送出鈕 `送出旗標`、`下載攻擊紀錄`、攻擊紀錄面板（`這一題的攻擊紀錄`、`未解出`、`來源 本機`、`選為匯出對象`、`匯入攻擊紀錄`、`清除這一題的紀錄` 與說明句，時間也用 zh-TW 格式）。英文：頂端列（Challenges、Copy link、Notes、Switch to dark mode、Switch language）、Browser／Network／Repeater／Code 分頁、Go、Save、Send、Loading…、Clear 與 brief 內文。旗標輸入的 placeholder `CTF{...}` 與網址 placeholder 未在地化。與 OQ-030（run-time locale 是否應在去掉 site base 的路徑上偵測）同一問題，重跑時於 F-3 再次觀察到；不屬 T-0079 的範圍，列為另開票候選。
11. 文字與已知事項：`/en/challenges` 的 #999 靜態 HTML 就帶複製控制文字 `wxl.browserlab.online/en/c/999`（VL3/S63 的目標，Browser 已確認 hydration 後仍在）；grid 檢視的卡片沒有複製控制，只有 list 列有（與 T-0077 stage 8 的觀察相同）；zh 頁上英文 `challenges` 只出現在 modulepreload `href`、導覽 `href` `/challenges/` 與頁面 hash map，不是顯示文字。

## 證據

逐列的指令、輸出與截圖存在 session 的 scratch 目錄 `/private/tmp/claude-501/s/892895132392/scratchpad/s8-t0079/ev/`（`terminal/`、`browser/`、`f3/`、`dev/`，以及 `VL1/`、`VL6/`、`VL9/` 複本；不在 repo 裡，重開機可能消失）。上面已把 VL1、VL9 的字串抄進本檔。

## VL4 補跑（parent，2026-12-09T04:17Z）

獨立複核對 VL4 重跑的唯一不同意是程序：列的 Stored 是 `zh-TW`，重跑讀 `/en/` 時卻設成 `en`。parent 以 stored `zh-TW` 補跑 `/en/` 這一半，每一步都有指令與 exit 碼，紀錄在 `ev3/VL4-en-stored-zhTW.log`，截圖為 `ev3/VL4-en-stored-zhTW.png`（scratchpad `s8-t0079/`）。

- 受測的是 F-1：`git ls-remote` 顯示 `stage8/T-0079` = `a022f18…`，Cloudflare Pages check run 的 head_sha 相同、success。
- 在 `/zh-TW/stage8.txt` 清空 localStorage、sessionStorage（`[0,0]`），刪除 IndexedDB `challenge-tools`（之後 `databases()` 為 `[]`），設 `wxl-locale` = `zh-TW` 並讀回 `zh-TW`；開新分頁到 `/en/`。
- 結果：路徑維持 `/en/`，`<html lang="en-US">`，stored 變成 `en`（符合 A5）。截圖顯示 Platform Statistics 為 5 Total challenges、4 Easy、1 Medium、0 Hard、0 Mystery，和 `/` 相同；Latest Challenges 第一張是 `第 8 階段：只有繁中版的題目`，帶 `Traditional Chinese only` 標記，另兩張沒有標記。符合 VL4 的 Expected。
- 結論：VL4 成立，VL1～VL9 全部通過，AC-57 的驗收條件勾選。

**留給收尾的勘誤與工具備註（不影響本票結論）：**
- traceability 的 VL6 Expected 把「預覽回 not-found 頁」引為 L34，複核指出 404 屬於 L36 的建置輸出；收尾時更正矩陣。
- F-6 的拋棄式 clone 只複製 `node_modules` 與 `.vitepress/wasm`，缺少 `platform/public/challenge/*/runtime.wasm`；冷啟動跑 `pnpm test:challenges` 前要先 `pnpm challenge:keygen`。之後各票的第 8 階段沿用。


## parent 的處置（收尾補記，2026-12-11）

上面「發現與處置」與「重跑的偏離與剩餘缺口」當時一律標「待 parent 處置」。T-0079 的票只處置了 VL4（見上一節「VL4 補跑」）。其餘在 epic 收尾補上處置如下。

- **首輪缺口 1 至 3、5 至 9，重跑缺口 2 至 4、6、7**：都是紀錄格式的缺口，不是產品缺陷。包括 log 沒寫 HEAD 或環境、指令是轉述、CS7 的降冪值與 L27 的 description `lang` 沒有觀察到、hydration 只間接證明。接受，不重跑。理由：T-0080 作為 L 區的最後一張票，已把 VL1 到 VL9 完整重跑一次（T-0080 的 stage 8 一節，票內第 549 至 550 行），沒有任何一列失敗。
- **首輪缺口 4 與重跑缺口 5 的 VL8／L43 範圍**：VL8 只觀察了 door-is-open 一頁的路徑與 `lang`，L43 要求四個 spec 都要。等使用者在 retrospective「等使用者決定的事」第 3 項選 (A) 或 (B)；選 (B) 要補三次頁面觀察。第 2 次執行時 selected-excerpts 回 503，原因未查明，記錄為已知。
- **首輪缺口 10**：就是 OQ-030，已記錄為 OQ-030-update-observed。
- **VL6 的「L34 應為 L36」勘誤**：編號 R211-VL6-L36，由收尾更正矩陣。
- **F-6 的配方缺少 `pnpm challenge:keygen`**：編號 R211-F6-prereq，由收尾補進配方。
- **配方的教訓（retrospective「要改的地方」第 13 列）**：第 8 階段的 fixture 題目至少要有一題帶 description，這樣才能觀察 L27 的 description `lang`。

結論：除了待使用者決定的 VL8／L43 範圍，其餘各列結論不變。
