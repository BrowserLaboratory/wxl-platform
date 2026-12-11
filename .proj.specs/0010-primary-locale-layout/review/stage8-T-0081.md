# Stage 8 端對端驗證：T-0081（升級替舊版面靶場搬家）

## 範圍

- 票：`.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md`「## Stage 8」；列的定義：traceability 的 V-U1–V-U5（AC-60，area U 的 V 表整張），以及 V-B1–V-B7。
- 這張票是 area U 在本 epic 的最後一張票，所以第 8 階段把 V-U 表整張跑一次（V-U1–V-U5）。
- 這張票比 T-0080 晚合併，又帶著 B88、B89，所以也是 area B 的最後一張票（T8 檢查）：第 8 階段把 V-B 表再整張跑一次（V-B1–V-B7，與 T-0080 的 stage 8 同一份列）。沒有任何 V-B 列涵蓋 B88、B89；V-U5 只引用 B89。VL1–VL9 是 T-0079 與 T-0080 的列，這張票不重跑。
- V-U1–V-U5 也觀察 T-0077 的 S51、S52、A12、A16 與 B84（T-0077 在這張票的搬家功能之前無法跑）。
- 日期：2026-12-11。推 `stage8/T-0081`、`stage8/T-0081-en`、建立 F-3 並部署兩次、以及驗證後刪除，依使用者 2026-12-11 的核准（見本檔「兩列與原本的 Expected 不符，以及勘誤 2.10」一節的使用者原話）。
- V-U 的結果依 traceability 修訂 2.10 判定（勘誤 2.10 改了 V-U1 與 V-U4 (b) 的字句與 AC-60；見該節）。V-B 的結果依 T-0080 stage 8 之後的 V-B 列判定，並先套用 T-0080 勘誤 4、5、6。
- 本檔記錄各組 executor 的結果、獨立檢查（checker）的判定，以及 parent 的處置；處置在「發現與處置」的最後一小節。

## Fixture

| Id | 內容 | 位置 |
|---|---|---|
| A | V-U 各列使用的 A = `04e25d8`：票分支 `tickets/T-0081/upgrade-moves-legacy-range` 當時已推送的 head（`git ls-remote` 與 clone HEAD 皆為 `04e25d8004ed0c8c55f86ff636ccea78621ed973`）。`npm pack` 打出的 tarball `create-wxl-3.1.1.tgz` 內 `dist/source.json` 的 commit 為 `04e25d8…`（`CREATE_WXL_COMMIT=04e25d8…` 供 `create-wxl upgrade` 使用） | 本機 scratch 的 `pack/`（待清） |
| 已記錄的兩個 tag | `v3.0.0^{}` = `52192fa85fe7c6c7bf4cecb4c287d6f2876387a4`；`v3.1.1^{}` = `2d85c1c4372d95bbb5df5f60bf95b339d6876da2`（各組日誌開頭用 `git ls-remote` 記下） | 上游 |
| F-4 `rel` | 由已發布的 `create-wxl@3.0.0` 建立的靶場（`npx --yes create-wxl@3.0.0 rel …`），加老師自己的題目 `teacher-own`（`pnpm create:challenge`）、頁面與編輯，一個 fixture commit（`7489768c`，8 個檔案）；V-U1–V-U3 用 | 本機 scratch（已刪） |
| F-5 `fork` | `v3.1.1`（`2d85c1c4`）的 clone，`pnpm fork:init --author 'Stage Eight' --repo wxl-test/fork --host cloudflare-pages --origin https://fork.example.pages.dev`（改 5 個檔案），加一個自己的頁面 `platform/guide/teacher.md`，沒有 `range.json`，fixture commit `76f908e`；複製成 fork-a、fork-b、fork-c 供 V-U4 (a)、(b)、(c) | 本機 scratch（待清） |
| F-5 `fork0` | 同上，沒有自己的頁面；fixture commit `fbeebac`；V-U5 用 | 本機 scratch（待清） |
| V-B 重跑的票 head | `fe1f33d`：`04e25d8` 加勘誤 2.10 的 commit（只有 spec 文件與票，沒有產品檔） | `tickets/T-0081/upgrade-moves-legacy-range` |
| F-1 | `stage8/T-0081` = `fe1f33d` + `51800f7`（fixture 題目 `zh-only`、`stage8-en-only.md` 等）；沒有 `range.json`，P = zh-TW。Cloudflare Pages check run 的 head_sha = `51800f7…`，success，部署網址 `https://3eef44a7.wxl-platform.pages.dev` | `https://stage8-t-0081.wxl-platform.pages.dev` |
| F-2 | `stage8/T-0081-en` = `fe1f33d` + `21b3d70`：`range.json` `{"primaryLocale": "en"}`、fixture 題目 `en-only`。V-B7 的 clone 取自這個 head | 推送的分支（驗證後刪除） |
| F-3 | `CXPhoenix/wxl-e2e-0010-t0081`（GitHub Pages 暫時靶場，base `/wxl-e2e-0010-t0081/`），2026-12-11 經使用者核准建立；在 `51800f7` 打包的 create-wxl 產生（`range.json` 的 `upstream.commit` = `51800f7…`，版本 3.1.1）。第一次部署：commit `67c1acd`（`Create range from WXL 3.1.1`），run `48676967766`，P = zh-TW。第二次部署：commit `7ff8393`（只改 `range.json` 為 `{"primaryLocale":"en"}` 並刪除 `zh-only` 的四個檔案），run `48677394545`，`workflow_dispatch`，success；供 V-B4 使用 | `https://cxphoenix.github.io/wxl-e2e-0010-t0081/`（驗證後刪除） |
| F-6 | 票 head `fe1f33d` 在 scratch 目錄的 clone，每組各自一份（V-B1 每個 case 一份共 42 份、V-B2、V-B5、V-B6 的 dev clone）；F-2 的 clone 供 V-B7；不 push | 本機（已刪） |

scratch 裡的範圍與 clone（F-4 `rel`、F-5 的四份、調查用的 clone、打包目錄與 tarball）已由 parent 在 2026-12-11 刪除；保留的只有證據目錄 `ev/`、`ev-vb/` 與 F-3 的本機 clone `root-f3/`（刪除遠端前備查）。遠端的 F-1 `stage8/T-0081`、F-2 `stage8/T-0081-en` 與 F-3 `CXPhoenix/wxl-e2e-0010-t0081` 在本票落地後刪除：兩條分支由 parent 刪（使用者 2026-12-11 同意），repository 因 parent 的 token 沒有 `delete_repo` 權限，留給使用者。

## 驗證的表面

- **terminal**：V-U1、V-U2、V-U4、V-U5（`npx create-wxl`、`create-wxl upgrade`、`git pull`、`pnpm fork:init`／`install`／`build`／`test`）；V-B1、V-B2、V-B5、V-B7（`pnpm docs:build`／`docs:dev`／`docs:preview`／`build`／`test`／`test:smoke`）；V-B4 的 provenance 與 href 掃描（`gh`、`git ls-remote`、`curl`、`hrefscan.mjs`）。三個環境變數 `GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`、`CI` 的狀態見各組缺口（日誌印出 `grep exit 1`，但多數日誌的 shell 與跑 build 的 shell 不能證明是同一個）。
- **瀏覽器**：agent-browser 0.29.1（無頭 Chromium，獨立 session，指標點擊經 CDP 送出）：V-U3 用 session `s8u-rel`，V-B3 用 `s8y-a`，V-B4 用 `s8z-f3`，V-B6 用 `s8y-d`；每次請求前清 `localStorage`、`sessionStorage`、IndexedDB，設定並讀回 stored，再開新分頁。**不是**宿主的 Browser panel：V-U3、V-B3、V-B4、V-B6 的「Browser panel」列都用 agent-browser 的真實 Chromium 執行（依 `docs/agents/workflow.md` 允許 `/agent-browser`）。題目頁都點開頁面內的 Browser 分頁；V-B3 case 7 與 V-B4 step 6 的點擊因 app 已在預設分頁載入而沒有改變畫面（見發現）。
- 每一組由 executor 執行，再由另一個 agent 只看原始紀錄、截圖與重新取得的頁面獨立判定（checker 另做唯讀的 `curl`、`git`、GitHub API）。

## 結果

「檢查者」欄分兩項：**行為**（結論是否成立）與**流程**（executor 的做法與紀錄是否符合列的要求；「不同意」即該組 checker 的 `agrees = false`）。「judged」是 parent 依修訂 2.10 判定的結果。

### V-U 表（A = `04e25d8`）

| 列 | 表面 | executor | 檢查者：行為 | 檢查者：流程 | judged（修訂 2.10） |
|---|---|---|---|---|---|
| V-U1，除最後一句外的所有句子（R1–R6、R3 的 UP-A16 與 UP-A12、R4 兩行、R6 的四行老師的列、`range.json`、`git diff --cached --quiet`、頁面與 `challenge.yaml`） | terminal（0010-S51），F-4 | 通過 | 成立 | 不同意（見下） | 通過 |
| V-U1 最後一句（`pnpm install && pnpm test --run` 通過） | 同上 | **FAIL** | 不成立（依原字句） | 不同意 | 通過：勘誤 2.10 的尾段，字面順序的實測 7338 passed、80 skipped |
| V-U2 | terminal，F-4 | 通過 | 成立 | 不同意 | 通過 |
| V-U3（五個網址） | agent-browser（頁面內 Browser 分頁），F-4 以 `pnpm docs:preview` 提供 | 通過 | 成立 | 不同意 | 通過 |
| V-U4 setup（F-5） | terminal，F-5 | 通過 | 成立 | 同意 | 通過 |
| V-U4 (a) | 同上 | 通過 | 成立 | 同意 | 通過 |
| V-U4 (b)，衝突路徑記錄 | 同上 | 通過 | 成立（併入 (b) 一起判定） | 不同意（(b) 整體） | 通過 |
| V-U4 (b)，第一次 build 非零且第一行為 PL-E08 | 同上 | **FAIL** | 不成立（依原字句） | 不同意 | 通過：第二種結果 |
| V-U4 (b)，手動步驟、第二次 build、還原 | 同上 | 通過 | 成立（併入 (b)） | 不同意（(b) 整體） | 通過 |
| V-U4 (c) | 同上 | 通過 | 成立 | 同意 | 通過 |
| V-U5 setup（clone、`fork:init`、fixture commit、pull A 的分支） | terminal，F-5 `fork0` | 通過 | 成立 | 不同意 | 通過 |
| V-U5 第一次 build（沒有 `range.json`） | 同上 | 通過 | 成立 | 同意 | 通過 |
| V-U5 第二次 build（`range.json` `{"primaryLocale":"en"}`） | 同上 | 通過 | 成立 | 同意 | 通過 |

V-U 的 executor 列共 10 列（rel 3、fork 6、fork0 1），checker 判定共 10 項（rel 3、fork 4、fork0 3）。

### V-B 表（票 head `fe1f33d`）

| 列 | 表面 | executor | 檢查者：行為 | 檢查者：流程 |
|---|---|---|---|---|
| V-B1 PL-E01（目錄） | terminal，`docs:build`，F-6 | 通過 | 成立 | 同意 |
| V-B1 PL-E01（FIFO） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E01（指向有效 en 檔的 symlink，B5） | 同上 | 通過 | **不成立**：指令沒有跑到規定的案例（symlink 懸空） | **不同意**；parent 重跑，見處置 (a) |
| V-B1 PL-E02（mode 000，uid 501） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E03（空檔、`{`、BOM+`{}`、`//` 註解、`{} x`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E04（`null`、`[]`、`"en"`、`1`、`true`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E05（`null`、`1`、`true`、`["en"]`、`{}`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E06（`""`、`EN`、`zh-tw`、`zh`、`ja`、` en`、`"\u001b[31m"`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E06（`"en\n"`） | 同上 | 通過 | 成立 | **不同意**：該 case 的 `git ls-remote` 以 DNS 錯誤失敗（處置 (b)） |
| V-B1 PL-E07（`platform/en` symlink 到資料夾） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E08（`docs:build`、`docs:dev`、`docs:preview`，還原 `65de8c0` 的兩個舊版頁） | 同上，3 份複本 | 通過 | 成立 | 同意 |
| V-B1 PL-E09（`platform/zh-TW/en/a.md`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E10（P = en，移除 `platform/en/index.md`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E11（P = en 的 `../../en/reference/…` 連結） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E11 規則停用後再建置（D12 前提） | terminal，`docs:build` 後 `docs:preview` 與 `curl` | 通過 | 成立 | 同意 |
| V-B1 PL-E12（hero 連結改成 `challenges`） | terminal，`docs:build` | 通過 | 成立 | 同意 |
| V-B1 PL-E13（刪 `challenge.yaml`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E14（`challenge.yaml` 變成兩份 YAML 文件） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E17（en 說明頁移除 `layout`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E18（`zh-TW/guide/notes.md` 加 `layout: challenge`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 B74，P = en（舊的 `../../reference/…` 連結） | terminal，`docs:build` 後 `docs:preview` 與 `curl` | 通過 | 成立 | 同意 |
| V-B1 B74，P = zh-TW（舊連結，沒有 `range.json`） | terminal，`docs:build` | 通過 | 成立 | 同意 |
| V-B2 | terminal，P = en 的 `docs:build`，列 `dist` | 通過 | 成立 | **不同意**（環境變數 unset 與 build 不在同一個 shell） |
| V-B3（case 1–7 與 curl，共 9 列） | agent-browser `s8y-a`，F-1 預覽（stored zh-TW 與 en） | 通過 | 成立 | 同意（9 項皆同意） |
| V-B4 provenance | terminal（`gh`、`git ls-remote`、`curl`），F-3 第二次部署 | 通過 | 成立 | 同意 |
| V-B4 step 1a（stored en，base 根頁，hero 按鈕 1） | agent-browser `s8z-f3`，指標點擊 | 通過 | 成立 | 同意 |
| V-B4 step 1b（hero 按鈕 2） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 2（stored en，`/guide/notes` 的匯出格式連結） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 3a（stored zh-TW，`/zh-TW/`，hero 按鈕 1） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 3b（hero 按鈕 2） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 4（stored zh-TW，導覽列標題回到 `/zh-TW/`） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 5（stored zh-TW，連結到繁中參考頁，`[data-missing-translation]` 0 個） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 6（stored zh-TW，`/zh-TW/challenge/door-is-open/` 與 Browser 分頁） | 同上 | 通過 | 成立 | 同意 |
| V-B4「每個 href 恰好帶一次 base」（六頁的伺服器端 HTML） | terminal，`curl` 與 `hrefscan.mjs` | 通過 | 成立 | 同意 |
| V-B5 | terminal，`pnpm build`，fork 形狀的複本（勘誤 6 的先刪再疊） | 通過 | 成立 | **不同意**（環境變數 unset 與 build 不在同一個 shell） |
| V-B6 step A（編輯前） | terminal（`docs:dev`，port 5199）+ agent-browser `s8y-d` | 通過 | 成立 | **不同意** |
| V-B6 step B（寫入 `range.json` 後 reload） | 同上 | 通過 | 成立 | **不同意** |
| V-B6 step C（重啟後） | 同上 | 通過 | 成立 | **不同意** |
| V-B6 整體 | 同上 | 通過 | 成立 | **不同意** |
| V-B7（install、勘誤 4 的 prerequisites、vitest、build、smoke、smoke 的 URL，共 6 列加整體） | terminal，F-2 的 clone | 通過 | 成立 | 同意（7 項皆同意） |

V-B 的 executor 列共 50 列（vb1 19、vb2-vb5 2、vb7 6、vb6 4、browser-f1 9、vb4 10），checker 判定共 54 項（vb1 22、vb2-vb5 2、vb7 7、vb6 4、browser-f1 9、vb4 10）。

## 原始輸出

### V-U1：升級的報告（F-4，採用的那次執行，日誌標記 `RERUN OF THE UPGRADE`）

（以下逐字取自 `ev/rel/V-U1.log` 第 675–719 行）

```
CW-W04: using the override commit "04e25d8004ed0c8c55f86ff636ccea78621ed973"; this is not a release and is meant for testing.
R1: create-wxl "3.1.1"; base "3.0.0" (commit "52192fa85fe7c6c7bf4cecb4c287d6f2876387a4"); target "3.1.1" (commit "04e25d8004ed0c8c55f86ff636ccea78621ed973")
R2: updated 118 added 62 deleted 2
R2: ".vitepress/theme/Layout.vue"
R2: "platform/shared/challenges.zh-TW.data.ts"
R3: UP-A16: a translation brief's declaration differed from the English brief's; challenge.yaml holds the English brief's value, or no value where the English brief had none. "platform/zh-TW/challenge/door-is-open/index.md" "tags"
R3: UP-A16: a translation brief's declaration differed from the English brief's; challenge.yaml holds the English brief's value, or no value where the English brief had none. "platform/zh-TW/challenge/teacher-own/index.md" "tags"
R3: UP-A12: upstream changed files pnpm fork:init writes. After resolving every attention item, rerun pnpm fork:init with the range's original arguments; for a range with a deploy workflow, this also refreshes it.
R4: run git status and git diff
R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items
R4: this upgrade moved the range to the locale-folder layout, so UP-A12 is expected: rerun pnpm fork:init as it says
R4: run pnpm install
R4: run pnpm redirects:generate, since _redirects follows the range's primary locale
R4: build and test
R4: commit
R4: push a new v* tag to deploy
R5: to undo the whole upgrade before making other changes, run git checkout -- . && git clean -fd
R6: moved to the locale-folder layout: 26 paths
R6: "platform/challenge/door-is-open/index.md" -> "platform/en/challenge/door-is-open/index.md"
R6: "platform/challenge/door-is-open/index.md" -> "platform/challenge/door-is-open/challenge.yaml" (declaration)
R6: "platform/challenge/just-a-preview/index.md" -> "platform/en/challenge/just-a-preview/index.md"
R6: "platform/challenge/just-a-preview/index.md" -> "platform/challenge/just-a-preview/challenge.yaml" (declaration)
R6: "platform/challenge/selected-excerpts/index.md" -> "platform/en/challenge/selected-excerpts/index.md"
R6: "platform/challenge/selected-excerpts/index.md" -> "platform/challenge/selected-excerpts/challenge.yaml" (declaration)
R6: "platform/challenge/staff-only/index.md" -> "platform/en/challenge/staff-only/index.md"
R6: "platform/challenge/staff-only/index.md" -> "platform/challenge/staff-only/challenge.yaml" (declaration)
R6: "platform/challenge/teacher-own/index.md" -> "platform/en/challenge/teacher-own/index.md"
R6: "platform/challenge/teacher-own/index.md" -> "platform/challenge/teacher-own/challenge.yaml" (declaration)
R6: "platform/challenges.md" -> "platform/en/challenges.md"
R6: "platform/guide/browser.md" -> "platform/en/guide/browser.md"
R6: "platform/guide/index.md" -> "platform/en/guide/index.md"
R6: "platform/guide/network.md" -> "platform/en/guide/network.md"
R6: "platform/guide/notes.md" -> "platform/en/guide/notes.md"
R6: "platform/guide/python.md" -> "platform/en/guide/python.md"
R6: "platform/guide/teacher.md" -> "platform/en/guide/teacher.md"
R6: "platform/guide/troubleshooting.md" -> "platform/en/guide/troubleshooting.md"
R6: "platform/guide/workshop.md" -> "platform/en/guide/workshop.md"
R6: "platform/index.md" -> "platform/en/index.md"
R6: "platform/reference/attack-log-export-format.md" -> "platform/en/reference/attack-log-export-format.md"
R6: "platform/zh-TW/challenge/door-is-open/index.md" (declaration removed)
R6: "platform/zh-TW/challenge/just-a-preview/index.md" (declaration removed)
R6: "platform/zh-TW/challenge/selected-excerpts/index.md" (declaration removed)
R6: "platform/zh-TW/challenge/staff-only/index.md" (declaration removed)
R6: "platform/zh-TW/challenge/teacher-own/index.md" (declaration removed)
R6: range.json records "primaryLocale": "en"
```

- R3 只有 door-is-open 與 teacher-own 兩條 UP-A16（都帶 `"tags"`，與 U-§4 的 canonical 句逐字相同），selected-excerpts 沒有；UP-A12 在最後。R4 的 crossing 行在 conflict 行之後、`run pnpm install` 之前，redirects 行緊接在 `build and test` 之前。
- R6 的計數行 `26 paths` 等於 26 條路徑行（`grep -c '^R6: "'` 為 26，共 28 行 R6）；上面四條老師的列逐字存在（`grep -F -x` 在第 10、11、18、27 行命中）；路徑依 UTF-16 順序排序，每個 move 在它的 declare 之前，最後一行是主語系行。
- `range.json` = `{upstream:{repository, version 3.1.1, commit 04e25d8…}, primaryLocale:"en"}`；`git diff --cached --quiet` exit 0（升級沒有 stage 任何東西）；`platform/en/guide/index.md` 有老師的那行；`platform/en/challenges.md` 同時有老師的 `<!-- teacher line -->` 與 A 的 `../shared/challenges.data.ts` import、`:lists="data"`、`subtitle`；`platform/challenge/teacher-own/challenge.yaml` 的 `tags: []`（英文說明頁的值）；`find` 顯示沒有任何頁面在語系資料夾之外。
- 第一次升級（被丟棄的那次）：fixture 改了 `challenges.md` 的 `title:` 行，與 A 新增的 subtitle 行相鄰，產生 UP-A1 conflict；以 R5 的指令還原，fixture 的 commit 改成編輯空白的第 5 行，第二次乾淨合併。兩次都在 `V-U1.log`（見發現 V-U1-3）。

### V-U1：測試尾段的四種實測狀態與兩次驗證（調查 `vu1-tests`，範圍為重建的 F-4 升級到 A）

| 狀態 | 指令 | 結果 |
|---|---|---|
| 1，什麼都沒做（`wasm:build` 之後） | `pnpm test --run` | exit 1；7418 項，7329 passed、**5 failed**、84 skipped |
| 2，只跑 `pnpm redirects:generate`（沒有 stage） | `pnpm redirects:generate; pnpm test --run` | exit 1；7326 passed、**8 failed**、84 skipped |
| 3，只 `git add -A`（`git reset -q` 還原） | `git add -A; pnpm test --run` | exit 1；7328 passed、**6 failed**、84 skipped |
| 4，兩者都做（`redirects:generate` 後 `git add -A`） | 同上 | exit 0；7334 passed、**0 failed**、84 skipped（衝突標記未解、`fork:init` 未重跑） |
| 驗證 1：R4 字面順序到 build 與第一次測試 | 解 `platform/en/challenges.md` 的衝突、`pnpm fork:init`、`pnpm install`、`pnpm redirects:generate`、`pnpm build`（exit 0）、`git diff --cached --quiet`（exit 0）、`pnpm test --run`（未 stage） | exit 1；7330 passed、**8 failed**、80 skipped（與狀態 2 同一批 8 個測試） |
| 驗證 2：修訂 2.10 的尾段，接在驗證 1 之後 | `git add -A; pnpm test --run` | exit 0；**7338 passed、0 failed、80 skipped**；略過的標題帶 `[skipped: not upstream: this tree has its own range.json (a range)]` |

- 兩次通過的執行（狀態 4 的 7334／84 與驗證 2 的 7338／80）就是「修正後尾段的兩次驗證」；字面順序（build、確認沒 stage、第一次測試、`git add -A`、再測）由 7338 passed、80 skipped 那次實測。
- 照 stage 8 原指令跑（沒有 `pnpm wasm:build`）：7 個檔案、146 項失敗，可見的是 keygen 測試的 `Template WASM not found`；補上 `pnpm wasm:build` 後 `pnpm test --run --reporter=verbose` 仍 exit 1：2 個檔案、5 項失敗、7329 passed、84 skipped，失敗在 `tests/unit/site/redirects.test.ts`（4）與 `redirects-generated.test.ts`（1）。

### V-U4 (b)：git 的衝突訊息與兩次 build（F-5 `fork-b`）

```
$ git pull --no-rebase <upstream URL> tickets/T-0081/upgrade-moves-legacy-range     [exit 1]
CONFLICT (file location): platform/guide/teacher.md added in HEAD inside a directory that was renamed in 04e25d8004ed0c8c55f86ff636ccea78621ed973, suggesting it should perhaps be moved to platform/en/guide/teacher.md.
Automatic merge failed; fix conflicts and then commit the result.
$ git status --short
AU platform/en/guide/teacher.md
```

- 唯一未合併的路徑是 `platform/en/guide/teacher.md`（狀態 `AU`）；留下 fork 自己的頁面（`git add`、`git commit`，pre-commit hook 通過 4 題），merge commit `a3bb444`。合併也一併帶入 `create-wxl/` 與 `.proj.specs/`，沒有衝突。
- 第一次 `pnpm build`：`rc=0`，`grep -n 'PL-'` 沒有輸出，`dist/index.html` 為 `<html lang="zh-TW" dir="ltr">`（沒有 `range.json`，主語系為 zh-TW，R17）。`find` 顯示語系資料夾之外沒有任何頁面（只有四個 `challenge.yaml` 與 `postcss.config.mjs`）。
- README 步驟 2–6 沒有事可做；步驟 7 寫入 `range.json` `{"primaryLocale":"en"}`；第二次 `pnpm build`：`rc=0`，沒有 PL 行，`dist/index.html` 為 `<html lang="en-US" dir="ltr">`；還原後 porcelain 為空（只有 `range.json` 被移除，merge commit 留著）。

### V-U4 (a)、(c)

- (a)：升級 `--from 3.1.1` exit 0，R1 `base "3.1.1" (commit "2d85c1c4…")`、target A；R2 `updated 128 added 35 deleted 2`；R3 只有 UP-A12；R6 `moved to the locale-folder layout: 23 paths`（含 `"platform/guide/teacher.md" -> "platform/en/guide/teacher.md"`），最後一行 `R6: range.json records "primaryLocale": "en"`；tracked 的 `create-wxl/` 與 `.proj.specs/` 檔案雜湊前後相同（`519e97f8…`）；`pnpm install`、`pnpm build` exit 0，沒有 PL 行，`dist/index.html` `lang="en-US"`。
- (c)：README 步驟 2–8 逐條照做（步驟 1 以 `git checkout A -- . ':!platform'` 與 `git checkout A -- platform/shared platform/public` 代替），`pnpm build` exit 0，沒有 PL 行，`dist/index.html` `lang="en-US"`，`dist/challenges.html` 列 4 題，`dist/zh-TW/challenges.html` 列 4 個中文標題。

### V-U5：兩個 `lang` 值（F-5 `fork0`，merge `1adb922`，父為 `fbeebac` 與 A）

| build | `range.json` | 結果 | `dist/index.html` 的 `<html>` |
|---|---|---|---|
| 第一次 | 不存在 | exit 0；`grep -nE 'PL-'` 無輸出 | `<html lang="zh-TW" dir="ltr">` |
| 第二次 | `{"primaryLocale":"en"}` | exit 0；沒有 PL 行 | `<html lang="en-US" dir="ltr">` |

`git pull --no-rebase … tickets/T-0081/upgrade-moves-legacy-range` 沒有衝突（fork0 沒有自己的頁面）；pull 之後 `platform/` 只有 `challenge`、`en`、`zh-TW`、`shared`、`public` 與 `postcss.config.mjs`。第二次 build 之後 `git status` 有 ` M platform/public/_redirects`（`redirects:generate` 跟著新主語系重產）與 `?? range.json`。

### V-U2、V-U3 的重點

- V-U2：`pnpm fork:init --author 'Stage Eight' --repo wxl-test/rel --host github-pages --site-name 'Stage Eight Range'` exit 0（`fork:init done — 0 file(s) changed`）；`platform/en/index.md` 與 `platform/zh-TW/index.md` 的 `name:` 都是 `"Stage Eight Range"`；`pnpm install` 與 `pnpm build` exit 0（wasm、5 題的 keygen、`redirects:generate`、`build complete`）；`git checkout -- . && git clean -fd` exit 0，porcelain 0 行，HEAD `7489768c`，`git diff --quiet HEAD` exit 0。
- V-U3：重跑升級（輸出與 V-U1 相同）、`fork:init`、`pnpm build`，`pnpm docs:preview`（port 4173）；五個網址都 200。`/`：`en-US`，hero `Stage Eight Range` / `Web Exploitation Laboratory`；`/zh-TW/`：`zh-TW`，hero `網站滲透實驗室`；`/challenge/teacher-own/` 與 `/zh-TW/challenge/teacher-own/` 點 Browser 分頁後 app 載入（`Challenge` 與旗標行），工具為 Browser、Network、Repeater、Code（英文 `challenge.yaml` 沒有 `tools` 鍵，所以兩頁是預設組）；`/zh-TW/challenge/selected-excerpts/` 的 Source 分頁列出 `app.py` 加上英文 `source_files` 的 10 項（`/workspace.py`、`/revisions.py`、`/course_pack.py`、`/templates/base.html`、`workbench.html`、`article.html`、`preview.html`、`course-pack.html`、`missing.html`、`/static/app.css`），順序與 v3.0.0 的英文說明頁及 A 的 `challenge.yaml` 一致（checker 以 `git show` 唯讀對照）。結束後還原，preview 以記錄的 PID（30440、30447）停掉，session `s8u-rel` 以名稱關閉。

### V-B1：各 PL 的第一行（`ev-vb/vb1/*.log`，每個 case 一份，42 份都含 `EXACT: YES`；PL 碼的 case exit 皆為 1，PL-E11 規則停用與 B74 P = en 為 exit 0（預期），B74 P = zh-TW 為 exit 1、沒有 PL 行）

```
PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.
PL-E02: range.json could not be read (EACCES).
PL-E03: range.json is not valid JSON.
PL-E04: range.json does not hold a JSON object.
PL-E05: "primaryLocale" in range.json is not a string: null.   （另 1、true、["en"]、{} 各一行）
PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.   （另 ""、EN、zh-tw、zh、" en"、"en\n"、"\u001b[31m" 各一行）
PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:   （列表 "platform/en"）
PL-E08: these pages are outside the locale folders. Every page lives in platform/<locale>/ for a locale on the locale list (en, zh-TW); …   （列表 "platform/challenge/door-is-open/index.md"、"platform/index.md"；docs:build、docs:dev、docs:preview 皆同）
PL-E09: …   （列表 "platform/zh-TW/en/a.md"）
PL-E10: the primary locale en has no home page: "platform/en/index.md" is missing.
[vitepress] PL-E11: "zh-TW/guide/notes.md" links to "../../en/reference/attack-log-export-format.md", which names the primary locale's folder (en/); the primary locale's pages are served without it.
[vitepress] PL-E12 / E13 / E14 / E17 / E18: 與 T-0080 stage 8 同字句（有 `[vitepress] ` 前綴）
```

- 共 42 個 case：28 個 `range.json`／symlink／FIFO／mode 000 的 case（含 PL-E07），加 14 個（PL-E08 ×3、E09、E10、E11、E11 規則停用、E12、E13、E14、E17、E18、B74 ×2）。沒有 case 失敗。
- PL-E11 規則停用（`if (false && firstSegment(resolved) === primary)`）後 build exit 0、沒有 PL 行；built href `./../../en/reference/attack-log-export-format` 解析為 `/en/reference/attack-log-export-format`，`dist/en` 不存在，preview 回 404（D12 的前提成立）。B74 P = en：exit 0，沒有 PL 行，舊連結解析為 `/reference/attack-log-export-format`（preview 200，`lang="en-US"`，英文 h1）；B74 P = zh-TW：exit 非零，VitePress 的 `Found dead link … 1 dead link(s) found.`，沒有 PL 行。
- PL-E01 symlink 的 parent 重跑見處置 (a)；該案例的原始 log 見發現 V-B1-1。

### V-B2、V-B5

- V-B2：`redirects:generate` 與 `docs:build` exit 0。`dist` 根目錄 14 個英文頁、`zh-TW/` 底下 14 個頁、`404.html`，沒有 `dist/en`；`dist/index.html` `lang="en-US"`，`dist/zh-TW/index.html` `lang="zh-TW"`；hero href：`/challenges/`、`/guide/` 與 `/zh-TW/challenges/`、`/zh-TW/guide/`；`dist/zh-TW/reference/attack-log-export-format.html` 存在；`dist/zh-TW/guide/notes.html` 的連結 `./../reference/attack-log-export-format` 解析為 `/zh-TW/reference/attack-log-export-format`；`dist/_redirects` 共 20 條，全是 `/c`、`/en/c`、`/zh/c`、`/zh-TW/c` 家族，沒有舊位址區段。
- V-B5（勘誤 6 的先刪再疊）：clone 在 `65de8c0`，刪 `.vitepress/`、`scripts/`、`platform/shared/` 後以 `git archive fe1f33d` 還原並含 `package.json`；以暫時 index 比對這些路徑與 `fe1f33d` 為 0 個檔案差異，`range.json` 不存在，14 個舊版頁在語系資料夾之外。`pnpm build` 兩次都 exit 1；`wasm:build` 跑完，只有 pnpm 橫幅與 `challenge:keygen` 橫幅，接著 stderr 第一行就是 PL-E08（`<list>` = `en, zh-TW`，含 README 的「Moving to the locale folders」與「搬到語系資料夾」指向），後面列出 14 個路徑；只有一個 PL 行；`redirects:generate`、`docs:build` 沒有執行；沒有 `dist`；`git status` 前後相同（50 行）。

### V-B6：dev server 的語系（port 5199，session `s8y-d`）

- 步驟 A（沒有 `range.json`，pnpm PID 73565，listener 73570）：`/guide/python` lang `zh-TW`、h1 `Code 面板`；`/en/guide/python` lang `en-US`、h1 `Code Panel`。
- 步驟 B（寫入 `{"primaryLocale":"en"}`，server 不重啟，PID 不變）：新分頁與真的 `agent-browser reload` 都是 `/guide/python`、lang `zh-TW`、`Code 面板`，`server1.out` 沒有 `config changed, restarting`。
- 步驟 C（kill 73570 73565，listener 數 0；重啟為 pnpm 75187、listener 75192）：`/guide/python` `en-US`、`Code Panel`；`/zh-TW/guide/python` `zh-TW`、`Code 面板`；每一步的 `[data-missing-translation]` 都是 0 個。

### V-B7：測試套件數字（F-2 clone，`21b3d70`，`range.json` = en）

| 項目 | 結果 | T-0080 的數字 |
|---|---|---|
| `pnpm install`（無 pipe） | exit 0；環境傾印 `grep exit 1`；遠端 ref：`stage8/T-0081-en` `21b3d70`、`stage8/T-0081` `51800f7`、票分支 `fe1f33d` | — |
| 勘誤 4 的 `pnpm wasm:build`、`pnpm challenge:keygen` | 各自 exit 0（keygen 5 題，含 en-only） | — |
| `pnpm test --run --reporter=verbose` | exit 0；155 個檔案通過；**7338 passed、80 skipped、0 failed** | 7312 passed、80 skipped |
| `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build` | exit 0；`dist/index.html` `lang="en-US"`、`dist/zh-TW/index.html` `lang="zh-TW"`、`ls -d dist/en` 為 No such file | — |
| `pnpm test:smoke --reporter=list,json`（`DEBUG=pw:api`） | exit 0；**111 passed、11 skipped、0 unexpected、0 flaky**（4.6 分鐘） | 111 passed、11 skipped |

- **標題帶略過理由的測試：59 個**，理由字串只有一種：`[skipped: not upstream: this tree has its own range.json (a range)]`；分佈：challenge-validate 8、declaration 4、challenge-keygen 1、config-base 19、home-links 2、layout-error 10、locale-completeness 6、redirects 2、source-layout 1、upstream-equality 6。另外 21 個略過標題沒有理由（upstream-guard 7、sentence-map 14，標題為「(upstream only)」，由 `realUpstreamDecision` 控制，不是 D124 的列）；59 + 21 = 80。B93 的 source-scan 案例通過。
- Playwright 的 11 個略過（理由來自這次**通過的執行**的 json annotation，這與 T-0080 只能從失敗那次取得不同）：`missing-translation.spec.ts:151`（B44）、`site-smoke.spec.ts:154`（B48）、`:170`（B59）、`:200`（B70）、`:215`、`:237`（B81）、`:250`（B79）、`:269`（B71）、`:290`（L41／B78）、`:358`（Y39）理由皆為 `not upstream: this tree has its own range.json (a range)`；`:1107`（S08）的理由為 `not upstream: S08 depends on upstream's own origin (the upstream decision says this tree is a range)`。
- smoke 的 URL：25 個 `page.goto` 的網址，主語系頁在根（`/`、`/challenges`、`/challenge/<slug>/`、`/guide/python`、`/smoke-fixtures/…`），zh-TW 在 `/zh-TW/` 底下；唯一帶 `/en/` 的是 `/en/guide/python`（missing-translation.spec.ts:418 的測試 51、52，斷言它落在 `/guide/python`，兩個都通過）。沒有任何網址把 zh-TW 放在根。
- 對照 T-0080：vitest 通過數由 7312 升為 7338（+26），略過數相同；smoke 不變；這次沒有 Pyodide 的 flake。

### V-B3：F-1 預覽（agent-browser `s8y-a`）

- stored zh-TW：`/` 為繁中首頁（`lang="zh-TW"`，h1 `WXL網站滲透實驗室`）；hero `開始挑戰`（href `/challenges/`）落在 `/challenges`（h1 `挑戰`），`使用指南`（href `/guide/`）落在 `/guide/`（h1 `快速上手`）；`/guide/notes` 的 `公開匯出格式`（href `./../reference/attack-log-export-format`）落在 `/reference/attack-log-export-format`，`lang="zh-TW"`，h1 `攻擊紀錄匯出格式，第 2 版`，`[data-missing-translation]` 0 個。
- stored en：`/en/`（`en-US`）`Start Challenge`（href `/en/challenges/`）落在 `/en/challenges`（h1 `Challenges`），`User Guide`（href `/en/guide/`）落在 `/en/guide/`（h1 `Getting Started`）；`/en/guide/notes` 的導覽列標題（href `/en/`）回到 `/en/`；`/en/challenge/door-is-open/`（h1 `Need to Know`）的 Browser 分頁顯示 FileHub 登入畫面（`https://challenge-door-is-open.localhost/`）。
- `curl -sI /zh-TW/reference/attack-log-export-format`：`HTTP/2 302`，`location: /reference/attack-log-export-format`（不是 V-B3 的 Expected，屬額外證據）。provenance：Cloudflare check run for `51800f7` 在 23:59:18 completed success。

### V-B4：F-3 第二次部署（agent-browser `s8z-f3`，主要語系 en，base `/wxl-e2e-0010-t0081/`）

- provenance：run `48677394545` success、workflow `Deploy`、`workflow_dispatch`、headSha `7ff8393d`；遠端 `main` 同一個 sha；其父為 `67c1acd`（第一次部署的 head，run `48676967766`）；diff 修改 `range.json` 並移除 `zh-only` 的四個檔案（`challenge.yaml`、`src/app.py`、`src/flag.txt`、`zh-TW/challenge/zh-only/index.md`）；`range.json` 的 `primaryLocale` 為 `en`、`upstream.commit` `51800f7c`、version `3.1.1`；根頁 `<html lang="en-US">`。
- stored en：hero href `/wxl-e2e-0010-t0081/challenges/`、`/guide/`；點擊落在 `/wxl-e2e-0010-t0081/challenges`（h1 `Challenges`）與 `/wxl-e2e-0010-t0081/guide/`（h1 `Getting Started`）；`/guide/notes` 的連結落在 `/wxl-e2e-0010-t0081/reference/attack-log-export-format`（`en-US`，h1 `Attack log export format, version 2`，缺譯元素 0）。
- stored zh-TW：hero href `…/zh-TW/challenges/`、`…/zh-TW/guide/`，點擊落在 `…/zh-TW/challenges`（h1 `挑戰`）與 `…/zh-TW/guide/`（h1 `快速上手`）；`.VPNavBarTitle a`（href `…/zh-TW/`）點擊回到 `/wxl-e2e-0010-t0081/zh-TW/`；`公開匯出格式` 落在 `…/zh-TW/reference/attack-log-export-format`，h1 `攻擊紀錄匯出格式，第 2 版`，**`[data-missing-translation]` 在點擊後與再等 2.5 秒後都是 0 個**；`/zh-TW/challenge/door-is-open/`（h1 `知的必要`）的 Browser 分頁顯示 FileHub 登入畫面。
- **href 掃描**（`hrefscan.mjs`，`curl` 六頁的伺服器端 HTML，所有 `href`／`src`，相對值對頁面網址解析）：六頁都 HTTP 200，三頁各自的 `attrs` 為 30（`/` 與 `/zh-TW/`）、45（`/guide/notes` 與 `/zh-TW/guide/notes`）、20（兩個參考頁）；每頁的 `absoluteNotStartingWithBase`、`containingBaseTwice`、`resolvedOutsideBase`、`externalHttp`、`dataUrls`、`otherSchemes` 都是 **0**。對照組（刻意錯的輸入）同時抓到缺 base 與重複 base，所以掃描器會報失敗。

## 兩列與原本的 Expected 不符，以及勘誤 2.10

stage 8 的 V-U 表有兩列與原本的 Expected 不符：V-U1 的最後一句與 V-U4 (b) 的第一次 build。兩列都由 parent 另外調查（調查與挑戰各一份：`vu1-tests`、`vu4b-ple08`，事實與指令在 session scratchpad 的 `t0081-two-fails.json`；下面兩張表把事實抄進本檔，讓這份紀錄不依賴 scratchpad）。**沒有任何東西被繞過**：沒有改產品檔、測試或腳本；調查中的暫時 stage、重產 `_redirects` 與 scratch 靶場都只為量測，之後還原或刪除。

### 1. V-U1 的最後一句：`pnpm install && pnpm test --run` 通過

**觀察到**：照原字句跑，`pnpm test --run` 以 7 個檔案、146 項失敗（`Template WASM not found`）結束；補上列沒寫的 `pnpm wasm:build` 後仍 exit 1，有 5 項失敗，都在 `tests/unit/site/redirects.test.ts`（4）與 `redirects-generated.test.ts`（1）。

**成因（兩個彼此獨立）**：(1) 列漏了 WASM 建置（CI 與 docs 都是先 build 再測，這是列的寫法問題）；(2) redirect 的測試從 git index 讀題目清單、頁面與主語系，再與 working tree 的 `_redirects` 比較（對應 pre-commit hook 讀 index 的方式，D67）；升級不 stage 任何東西（0006，V-U1 本身也要求 `git diff --cached` 為空），所以跨版面升級後 index 仍是 3.0.0 的版面，測試會紅，直到 stage 或 commit（commit 時 hook 會重產 `_redirects`）。

| 事實 | 指令 | 結果 |
|---|---|---|
| tarball 由 A 打包 | `tar -xOzf pack/create-wxl-3.1.1.tgz package/dist/source.json` | version 3.1.1，commit `04e25d8004ed0c8c55f86ff636ccea78621ed973` |
| F-4 重建並照 V-U1 的 Action 升級到 A；升級不 stage，並把上游的 zh-TW `_redirects` 留在記錄為 en 的靶場 | `npx --yes create-wxl@3.0.0 rel …`；`pnpm install`；`pnpm create:challenge --name teacher-own`；五個老師的編輯；`git commit`（`02e5cfa`）；`CREATE_WXL_COMMIT=04e25d8… npx --yes --package <tgz> create-wxl upgrade`；`git diff --cached --quiet`；`cat range.json`；`pnpm install`；`pnpm wasm:build` | 升級 exit 0；R4 的行依序為 status／diff、resolve conflict、base-version 行、crossing 行（重跑 `pnpm fork:init`）、install、`redirects:generate`、build and test、commit、push tag；index == HEAD（沒有 stage），203 行 porcelain，`range.json` = upstream A + `primaryLocale` en，`platform/public/_redirects` 已改（sha `bd4abdb`，P = zh-TW 的檔案帶舊位址規則）；`wasm:build` exit 0 |
| 狀態 1，什麼都沒做：5 項失敗，與 stage 8 看到的 4 + 1 相同 | `pnpm test --run --reporter=json --outputFile=s0.json` | exit 1；7418 項、7329 passed、5 failed、84 skipped。redirects-generated：「committed _redirects 逐位元相同」（index 沒有 tracked 的 `challenge.yaml`）；redirects.test：「gives every challenge in git's index its four rules」、「resolves every old-address target to a page of the primary folder, as git's index holds it」（index 的 `range.json` 沒有 `primaryLocale`，測試的 P 為 zh-TW）、「holds no brief fault in git's index (S33)」（10 個舊版面頁的 fault）、「would report a missing primary brief」 |
| 狀態 3，只 `git add -A`：6 項失敗，因為 `_redirects` 仍是上游的 zh-TW 檔而 stage 的 `range.json` 為 en | `git add -A; pnpm test --run --reporter=json --outputFile=s2-add.json; git reset -q` | exit 1；7328 passed、6 failed、84 skipped（`/en/c/:slug -> /en/challenge/:slug/` 不是三種形狀之一、`/en/c/001 -> /en/challenge/door-is-open/` 沒有對應頁等） |
| 狀態 2，只 `pnpm redirects:generate`（沒有 stage）：8 項失敗；產生器讀 working tree（P = en、有宣告），測試卻從 index 取 P 與題目 | `pnpm redirects:generate; git diff --cached --quiet; pnpm test --run --reporter=json --outputFile=s1-gen.json` | `_redirects` sha 變為 `f9d6f38`（英文 header、沒有舊位址區段）；exit 1；7326 passed、8 failed、84 skipped |
| 狀態 4，兩者都做（`redirects:generate` 後 `git add -A`）：全過，即使衝突標記未解、`fork:init` 未重跑 | `git add -A; pnpm test --run --reporter=json --outputFile=s3-both.json` | exit 0；7418 項、**7334 passed、0 failed**、84 skipped |
| 照 R4 印出的順序走的老師：build 綠，到 build and test 時 8 個紅燈（沒 stage）。`pnpm build` 雖然會跑 `redirects:generate`，但 index 沒變所以無濟於事 | 解 `platform/en/challenges.md`；`pnpm fork:init --author 'Stage Eight' --repo wxl-test/rel --host github-pages --site-name 'Stage Eight Range'`；`pnpm install`；`pnpm redirects:generate`；`pnpm build`；`git diff --cached --quiet`；`pnpm test --run --reporter=json --outputFile=t-teacher-unstaged.json` | `fork:init` 0、install 0、generate 0、build exit 0（`build complete in 6.12s`）、沒有 stage；測試 exit 1：7330 passed、**8 failed**、80 skipped（與狀態 2 同一批 8 項）；A 的 `package.json`：`"build": "pnpm wasm:build && pnpm challenge:keygen && pnpm redirects:generate && pnpm docs:build"` |
| 同一棵樹 stage 之後通過（所以 R4 的「commit」之後也會過）；D124 的 upstream-only 列略過 | `git add -A; pnpm test --run --reporter=json --outputFile=t-teacher-staged.json` | exit 0；**7338 passed、0 failed、80 skipped**；略過的標題帶 `[skipped: not upstream: this tree has its own range.json (a range)]` |
| 失敗的斷言從 git index 取題目清單、頁面與 P，再與 working tree 的 `_redirects` 比 | `sed -n 289,294p, 461-470p, 550-612p tests/unit/site/redirects.test.ts`；`sed -n 795,857p tests/unit/site/redirects-generated.test.ts`（A 的 worktree） | `indexPrimaryLocale()` 讀 `git show :range.json`；`indexSlugs(REPO_ROOT)` 與 `git ls-files -z -- platform/` 給題目與頁面；`materialiseIndex()` 把 index 檢出到暫時目錄再跑 `generateRedirects`；被比較的檔案是 working tree 的 `platform/public/_redirects`；註解寫明意圖：「as the pre-commit hook reads it」「an untracked directory in the working tree is not one of this tree's challenges」 |
| 讀 index 的設計早於 T-0081 與 T-0077；T-0077 把它放寬（P 取自 index、宣告、brief fault） | `git log -S'ls-files' / -S'indexSlugs' / -S'indexPrimaryLocale' 04e25d8 -- tests/unit/site/redirects*.test.ts`；`git show v3.0.0:tests/unit/site/redirects-generated.test.ts \| grep ls-files`；`git show v3.1.1:tests/unit/site/redirects.test.ts \| grep indexSlugs` | redirects-generated：`ls-files` 自 `72327e2`（T-0000、round 0），`indexSlugs` 自 `95c05bc`（T-0056）；redirects.test：`indexSlugs` 自 `95c05bc`，`ls-files` 與 `indexPrimaryLocale` 由 `18fd7a1`（T-0077）加入；v3.0.0 已用 `git ls-files` 的 `trackedSlugs()`，v3.1.1 兩個檔案都用 `indexSlugs` |
| 非跨版面的升級（3.0.0 → 已發布的 3.1.1，同一個老師 fixture），沒 stage：build 前 2 項失敗，build 後 0 項；所以「先 build 再測」在跨版面之前是可行的 | 在 `investigate/rel2`：同一個 fixture（`0eb83c3`）；`npx --yes create-wxl@3.1.1 upgrade`；`pnpm install`；`pnpm fork:init …`；`pnpm wasm:build`；`pnpm test --run`（n0）；`pnpm build`；`pnpm test --run`（n1） | 升級 exit 0，R4 沒有 redirects 行，沒有 stage。n0：exit 1，4911 項中 3 項失敗（redirects-generated 逐位元相同、redirects.test 的 `teacher-own` 四條規則，加 `fork-init.test.ts` 的 `ENOENT create-wxl/package.json`）；n1（build 後）：exit 1，只剩 `fork-init.test.ts` 的 ENOENT（已發布 3.1.1 在 range 裡的問題，A 沒有） |
| epic 0006 的 stage 8 從沒在升級之後跑過 `pnpm test` | `sed -n 316,360p .proj.specs/0006-range-upgrade/traceability.md \| grep pnpm`；`grep -n 'pnpm test' .proj.specs/0006-range-upgrade/{spec.en.md,traceability.md,retrospective.md}` | 0006-S2 觀察的是 `pnpm install && pnpm build`；0006 的 spec、traceability、retrospective 都沒有 `pnpm test`；R4 的列只寫 build and test; commit |
| `pnpm test --run` 這句是 0010 新增的（D124），range 裡沒有前例 | `grep -n 'V-U1' .proj.specs/0010-primary-locale-layout/traceability.md`（第 2804 行） | Action 結尾 `then pnpm install && pnpm test --run (D124)`；Expected 結尾 `pnpm test --run passes, with the D124 rows reported skipped`；同一列也要求 `git diff --cached` 為空 |
| WASM：README 沒說 `pnpm test` 要先建 WASM；先 build 是文件與 CI 的順序，但 `pnpm test` 那列沒寫前置 | `sed -n 38,80p README.en.md`；`grep -n 'wasm:build\|pnpm test' .github/workflows/*.yml`；`grep -n -i wasm docs/agents/platform-notes.md` | Prerequisites 列 Rust 與 wasm-pack；Quick start 為 `pnpm install` 再 `pnpm dev`；scripts 表只寫 `pnpm test`: Run the … unit tests (Vitest)；`quality-gates.yml` 在第 62 行 `pnpm wasm:build`、第 71 行 `pnpm test --run`；`release.yml` 67、76；`platform-notes.md` 16–18：沒有 `.vitepress/wasm/` 時 keygen、layout、tab 的案例會失敗，先跑 `pnpm wasm:build`；stage 8 日誌 989–990：沒有 WASM 時 146 項失敗 |
| R5 的還原指令依賴「什麼都沒 stage」 | `grep '^R5' investigate/upgrade.out` | `R5: … run git checkout -- . && git clean -fd`；`git checkout -- .` 從 index 還原，所以一旦升級寫入的檔案被 stage，這行就不再能還原它們 |

**嚴重度與是否早已存在（調查的結論，挑戰者同意且補充）**：教師面的缺陷是真的，低嚴重度：照 R4 印出的順序，在正確升級的靶場上 build 成功後，build and test 會看到 8 項 redirect 測試紅燈，直到 stage 或 commit；靶場沒有壞、build 與已部署的網站不受影響、到 R4 自己的 commit 之後測試轉綠（commit 時 hook 會依 index 重產 `_redirects`；range 的 CI 在乾淨 checkout 上跑）。讀 index 的機制早於本票（round 0、T-0056、T-0077），挑戰者另指出一般的出題流程也會觸發（`pnpm create:challenge` 之後還沒 `git add` 就 `pnpm build` 再 `pnpm test`），這一點是讀程式碼推出來的，沒有重現；跨版面升級只是讓它必然發生。

**選項**：

| 選項 | 改什麼 | 代價與判定 |
|---|---|---|
| A：只改 V-U1 的 Action 為 R4 印出的順序（build 再 test） | 沒有 | **不成立**：重現了，build exit 0 後 `pnpm test --run` 仍有 8 項失敗 |
| A'：勘誤 V-U1 的 Action：`pnpm install && pnpm build`、確認沒 stage、`git add -A`、`pnpm test --run`、`git reset -q` | 只改列的 Action 與 Expected 的最後一句 | 最便宜，且已實測通過（7334／84 與 7338／80）；不需要新的 A、不需要重新打包；但教師面缺陷仍在，需要記為後續。**採用** |
| B：R4 在 build and test 之前多一步「stage」 | 新的 canonical 句（兩種語言）、報告產生器、U-§4、R4 的列、新的 D 編號 | stage 8 中途要新 commit A、重新打包、至少重跑 V-U1–V-U3；而且 R5 的還原指令在 stage 之後就失效（`git checkout -- .` 從 index 還原），這是「加保證」的副作用，與 R5 互斥。不採用 |
| C：range 內的測試不再依賴 index | 讀 working tree、或不一致時略過、或變成 upstream-only | 動到 T-0077 的列（S23／S29／S33 與 D124 的清單）；失去 pre-commit hook 的對照基準，未追蹤的 scaffold 與被忽略的資料夾會被當成題目；影響範圍最大。不採用 |
| D：升級自己 stage 它寫的檔案 | 引擎 `git add` | 違反 0006 與 V-U1 本身（`git diff --cached` 為空）、0006-S2 的觀察與 R5；而且單獨做仍不會過（只 `git add -A` 仍 6 項失敗，因為 `_redirects` 要先重產）。不採用 |
| E（挑戰者補充）：只改文件，在 README 的 `pnpm test` 那一列加一句 | README 兩種語言 | 涵蓋升級與一般出題流程兩種情境，不新增 canonical 句，不重新打包、不重跑，也不與 R5 衝突。**列為收尾後續** |
| A''（挑戰者補充）：V-U1 照 R4 字面順序走到 commit，由 hook 重產並 stage，之後 `git reset --soft HEAD~1 && git reset -q` | V-U1 的 Action | 更貼近教師真正的路徑，但 V-U2 的還原前提要改；比 A' 稍貴。未採用 |
| F（挑戰者補充）：R4 的「build and test」改為「build；commit 後再測」 | R4 的 canonical 文字 | 成本和 B 一樣，但不與 R5 衝突；若使用者堅持在本票內改 R4，F 比 B 好。未採用 |

**挑戰的結論**：挑戰者同意調查的結論成立（`holds = true`），並要求 A' 的順序寫死（先驗 `git diff --cached` 為空，再 `git add -A`，最後 `git reset -q`，否則這一列自己的兩條 Expected 互相矛盾；`git reset -q`（mixed）使原本未追蹤的檔案回到未追蹤，V-U2 的 `git checkout -- . && git clean -fd` 仍能還原），以及兩種語言的 traceability 若有鏡像要同步更新。

### 2. V-U4 (b) 的第一次 build：預期非零且第一行為 PL-E08

**觀察到**：`git pull --no-rebase <upstream> <A 的分支>` 以 exit 1 停下，git 的目錄改名偵測把 fork 自己的頁面 `platform/guide/teacher.md` 放到 `platform/en/guide/teacher.md`（`AU`，「CONFLICT (file location)」）；`git add` 並 commit 之後語系資料夾之外沒有任何頁面，所以第一次 `pnpm build` **exit 0、沒有 PL 行**，`dist/index.html` 為 `lang="zh-TW"`（沒有 `range.json`，R17）。照 README 的步驟並寫入 `range.json` `{"primaryLocale":"en"}` 之後的 build 通過。

| 事實 | 指令 | 結果 |
|---|---|---|
| 環境：預設 git 為 Apple git 2.50.1，另有 Homebrew git 2.54.0；沒有 2.18 以前的 git；剩餘空間 38 GiB；scratch clone 沒有設 `merge.directoryRenames` | `df -h /System/Volumes/Data`；`git --version`；`/opt/homebrew/bin/git --version`；`git config --show-origin --get-all merge.directoryRenames` | 38Gi avail；兩個版本；config 查詢 rc=1（未設，所以預設的 `conflict` 適用） |
| tarball 由 A 打包 | `tar -xOzf …/pack/create-wxl-3.1.1.tgz package/dist/source.json` | version 3.1.1，commit `04e25d8004ed0c8c55f86ff636ccea78621ed973` |
| scratch fixture：`v3.1.1`（`2d85c1c4`）的 clone，照列的方式 `fork:init`，commit 為 `fx-base`，每個 case 一個分支；pull 來源為本機 repository 的票分支（= A），stage 8 自己的日誌 `V-U4b.log` 用 GitHub URL 看到同樣訊息 | `git clone --branch v3.1.1 …`；`pnpm install`；`pnpm fork:init --author 'Stage Eight' --repo wxl-test/fork --host cloudflare-pages --origin https://fork.example.pages.dev`；`git rev-parse tickets/T-0081/upgrade-moves-legacy-range` | HEAD `2d85c1c4…`；`fork:init` 改 5 個檔案（`shortLink.ts`、`package.json`、`README.md`、`README.en.md`、`CONTRIBUTE.md`）；分支 `04e25d8004ed0c8c55f86ff636ccea78621ed973` |
| (1) 重現 stage 8 的結果（`platform/guide/teacher.md`、預設 git） | `git checkout --detach c1; git pull --no-rebase --no-stat <upstream> <branch>; git status --short; git add -A; git commit; pnpm install; pnpm build; grep -o '<html[^>]*>' .vitepress/dist/index.html` | pull rc=1；`CONFLICT (file location): platform/guide/teacher.md added in HEAD inside a directory that was renamed in 04e25d80…, suggesting it should perhaps be moved to platform/en/guide/teacher.md.`；`AU platform/en/guide/teacher.md`；build rc=0，`grep 'PL-'` 為空，`<html lang="zh-TW" dir="ltr">`，`dist/en/guide/teacher.html` 存在、`dist/guide/teacher.html` 不存在 |
| Homebrew git 2.54.0 給同樣的衝突（訊息有在地化） | `/opt/homebrew/bin/git pull --no-rebase --no-stat <upstream> <branch>; /opt/homebrew/bin/git status --short` | 「衝突（檔案位置）：platform/guide/teacher.md 新增到 HEAD … 建議將其移動到 platform/en/guide/teacher.md。」；`AU platform/en/guide/teacher.md` |
| (2a) 頁面直接放在 `platform/`（`platform/notes.md`）：合併乾淨、頁面留在原處、build 以 PL-E08 停下 | `git checkout --detach c2; git pull …; pnpm build` | `Merge made by the 'ort' strategy.` rc=0；`platform/notes.md` 在 stage 0；build rc=1（在 `challenge:keygen` 步驟）：PL-E08 列出 `"platform/notes.md"`（`investigate/m2-build.out`） |
| (2b) 上游沒有的資料夾（`platform/extra/a.md`）：合併乾淨、頁面留下、PL-E08 | `git checkout --detach c3; git pull …; pnpm build` | rc=0；build rc=1，PL-E08 列出 `"platform/extra/a.md"` |
| (2c) fork 自己的舊式單一說明頁題目（以 v3.1.1 的 `pnpm create:challenge --name mine` 建立後 `pnpm redirects:generate`）：說明頁**不會**被搬（A 的 `platform/challenge/` 仍存在，git 看不到目錄改名）；pull 只因 `platform/public/_redirects` 的內容停下；解成 A 的版本後 build 以 PL-E08 列出該說明頁；照 README 步驟 2、3、7 之後可 build | `git checkout --detach c4; git pull …; git checkout --theirs -- platform/public/_redirects; git add -A; git commit; pnpm build`；再 `git mv platform/challenge/mine/index.md platform/en/challenge/mine/index.md`、把 front-matter 其餘行移進 `platform/challenge/mine/challenge.yaml`、`echo '{"primaryLocale":"en"}' > range.json; pnpm build` | `CONFLICT (content): Merge conflict in platform/public/_redirects` rc=1；說明頁在舊路徑 stage 0；第一次 build rc=1，PL-E08 列出 `"platform/challenge/mine/index.md"`；手動步驟後 build rc=0，`<html lang="en-US" dir="ltr">`，`dist/challenge/mine/index.html` 與 `runtime.wasm` 存在 |
| (2d) `merge.directoryRenames=false`：合併乾淨、頁面留在 `platform/guide/teacher.md`、PL-E08；`=true`：頁面被無聲搬走、完全沒有衝突 | `git -c merge.directoryRenames=false pull --no-rebase --no-stat <upstream> <branch>; pnpm build` ｜ `git -c merge.directoryRenames=true pull …` | false：rc=0，`platform/guide/teacher.md` stage 0，build rc=1，PL-E08 列出它。true：`Path updated: platform/guide/teacher.md added in HEAD inside a directory that was renamed in 04e25d80…; moving it to platform/en/guide/teacher.md.`，`Merge made by the 'ort' strategy.` rc=0，頁面在 `platform/en/guide/teacher.md`（沒有 build，與 case 1 同一棵樹） |
| (2e) 舊版 git：沒有執行（本機沒有）；git 文件說目錄改名偵測自 2.18.0；`merge.directoryRenames` 的值為 false（留在舊目錄）、true（搬走）、conflict（搬走並報衝突，預設）；`merge.renames` 為 false 時等同 false；「目錄在兩邊都還存在就不算改名」 | `MANWIDTH=200 man git-config \| col -b \| grep -A13 merge.directoryRenames`；`grep -n -i renam …/RelNotes/2.18.0.adoc`；`sed -n 44,52p …/technical/directory-rename-detection.adoc` | 設定鍵與 `conflict` 預設值是哪一版出現的，本機 release notes 找不到（調查「相信是 2.23，未驗證」）；所以 git 2.18–2.22 可能無聲搬走（像 true），早於 2.18 的 git 會留下頁面（像 false，會得到 PL-E08）。**這段沒有被寫進規格** |
| 為什麼各 case 不同：A 的 `platform/` 只剩 `challenge`、`en`、`postcss.config.mjs`、`public`、`shared`、`zh-TW`；`platform/guide/` 與 `platform/reference/` 已整個改名到 `platform/en/…`，所以 fork 在那裡新增的頁被 git 搬走；`platform/` 本身與 `platform/challenge/` 仍存在，所以直接放在 `platform/`、新資料夾、或 `platform/challenge/<slug>/index.md` 的頁面留在原處 | `git ls-tree --name-only 04e25d8 platform/`；`git ls-tree -r --name-only 04e25d8 -- platform/challenge \| grep -v /src/` | `platform/challenge`、`platform/en`、`platform/postcss.config.mjs`、`platform/public`、`platform/shared`、`platform/zh-TW`；`platform/challenge/<4 個 slug>/challenge.yaml` |
| PL-E08 只在至少有一個 `.md` 頁面位於 `platform/en/` 與 `platform/zh-TW/` 之外時發出（排除 `public/`、`shared/`、`challenge/<slug>/src/`、點開頭資料夾、`node_modules`、`dist`）；沒有任何檢查「沒有 `range.json` 但 `platform/en/` 下有頁面」 | 讀 A 的 `.vitepress/source-layout.ts`（`walkSourceTree`、`checkSourceLayout`、`PL_E08_FIRST_LINE`） | `if (!isLocaleFolderPath(childRel)) v.e08.push(childRel)`；`if (v.e08.length > 0) throw pathList('PL-E08', …)`；主語系取自 `range.json` 或 zh-TW（D2／R17） |
| (3) README 在 A 有說根網址的改變，但只放在針對「建置不起來的樹」的段落裡；步驟 1 只涵蓋「上游改名且 fork 編輯過」的頁，不涵蓋 fork 在被改名的資料夾新增的頁（file-location 衝突）；步驟 7 完整說了無聲的改變；`CHANGELOG.md` 在 A 沒有相關行（B89 把它列為收尾時的 release note 輸入） | `sed -n 266,277p README.en.md`；`sed -n 257,268p README.md`；`grep -n 'primaryLocale' README.en.md README.md CHANGELOG.md` | 步驟 7：「Add "primaryLocale": "en" to range.json (create the file when it is absent) to keep English at the root. A fork without range.json, or without the key, now serves Traditional Chinese at the root, even when it has no page of its own to move.」；中文：「沒有 `range.json`、或檔案裡沒有這個 key 的 fork，現在根網址放的是繁體中文，即使它沒有自己的頁面要搬也一樣。」；`CHANGELOG.md` 沒有命中。整批頁面都被 pull 搬走的老師 build 通過、沒有 PL-E08，所以沒有訊息帶他們去那一節 |
| 規格內部不一致 | `sed -n 2807,2808p traceability.md`；`sed -n 828,838p spec.en.md`；`grep -n V-19 review/disposition.md` | V-U4 (b) Expected：「the first build exits non-zero with stderr holding the PL-E08 first line …, listing "platform/guide/teacher.md" unless git's directory-rename detection already moved it to platform/en/guide/teacher.md (recorded which; either is accepted, V-19)」；AC-60：「fails with PL-E08 and builds after the README's manual steps (its teacher page listed by PL-E08, or already moved by git's rename detection, either recorded)」。一頁的 fixture 被 git 搬走就沒有東西可以讓 PL-E08 列出，「exit 非零」與「已被搬走」不能同時成立；V-U5 已預期完全相同的觀察結果（exit 0、沒有 PL 行、`lang="zh-TW"`，引 R17、B84 步驟 7、B89）；V-19 的處置：「判定的部分是照 README 步驟後建置成功」 |

**成因**：V-U4 (b) 的 fixture 頁放在 `platform/guide/`，A 把這個資料夾整個改名到 `platform/en/guide/`，所以 git 的目錄改名偵測（2.18 起；預設 `merge.directoryRenames=conflict`）把 fork 的新頁搬過去並以「CONFLICT (file location)」停下；老師接受之後，語系資料夾之外沒有任何頁面，`checkSourceLayout` 沒有東西可報，build 通過，沒有 `range.json` 時主語系為 zh-TW（R17），正好是 V-U5 的情形。V-19 的修正接受了「已被 git 搬走」，但 Expected 與 AC-60 仍寫著「第一次 build 非零且有 PL-E08」，一頁的 fixture 下兩者不能同時成立。這不是 T-0081 程式的退步：產品照 R17、D2、V-U5 決定的行為運作；PL-E08 在 git 沒搬頁面的所有情形（直接放在 `platform/`、上游沒有的資料夾、fork 自己的舊式題目、`merge.directoryRenames=false`）都實測發出。

**選項**：

| 選項 | 改什麼 | 代價與判定 |
|---|---|---|
| A：勘誤 V-U4 (b) 的 Expected 與 AC-60，並在 V-U4 setup 多加一個 git 不會搬的頁面（如 `platform/notes.md`） | traceability、`spec.en.md`、`spec.zh-TW.md`，加重跑 (b) | 要動共用的 F-5 fixture，連帶重開 (a)（R6 清單與還原狀態）與 (c)（README 步驟 2 要搬的每一頁）；且 AC-60 新句「對 git 留下的每一頁都以 PL-E08 失敗」是對 git 行為的全稱保證（directoryRenames=true 與 git 2.18–2.22 可能無聲搬走）。不採用 |
| B：A 加 README 兩句（兩種語言） | README、B84 的格 | 改 README 會讓 head 超過 A，tarball 的 source commit 與所有釘在 A 的 stage 8 證據都要重新釘；B84 是規範層的格。不在本票做，放到 close-out（見下） |
| C：build 時對「沒有 `range.json` 但 `platform/en/` 有頁面」警告或停下 | 新的檢查與訊息碼、測試、README、spec 的列 | 推翻 R17／D2（「沒有檔案就是 zh-TW」，「別的東西不選主語系」）、V-U5 與 B89；上游自己沒有 `range.json` 又有 `platform/en/`，會讓上游與每個 `primaryLocale` 沒設的 create-wxl 靶場停下。不採用 |
| D（挑戰者補充）：只改字句的勘誤，不改 fixture、不重跑 | V-U4 (b) 的 Expected 與 Setup 解衝突那句、AC-60 | 改為「依 git 的處理記錄兩種結果之一」：頁面留在語系資料夾外 → 第一次 build PL-E08 列出它；git 已搬走所有頁面（file-location 衝突，接受 git 的路徑）→ 第一次 build exit 0、沒有 PL 行、`lang="zh-TW"`（同 V-U5、R17）；兩者之後加 `range.json` en 都要能 build。這次的執行直接符合修正後的字句；不改 F-5，所以 (a)、(c)、V-U5、V-B5 的證據不受影響；head 與 tarball 仍釘在 A。**採用**（Setup 的路徑也要一起改：file-location 衝突時 index 裡是 `AU platform/en/guide/teacher.md`，不是 `platform/guide/teacher.md`） |
| E（挑戰者補充）：只記一筆 stage 8 的偏差，規格措辭、README、B89 都留到 close-out | 無 | 不重開任何東西，代價是規格在 close-out 前一直帶著已知的錯字句。未採用 |
| F（挑戰者補充）：把 fixture 頁換到 git 不會搬的位置（`platform/notes.md`） | F-5 | 失去 file-location 衝突這條真實路徑的觀察，還會改到 F-5 連帶重開 (a)、(c)。不採用 |
| G（挑戰者補充）：README 那兩句改寫進 B89 的 release-note 項目 | B89 的輸入 | 不動 head、不重開 B84 與 stage 6。**列為收尾後續** |

**挑戰的結論**：挑戰者同意事實與結論成立（`holds = true`），並指出：新增 git 不搬的頁面到共用的 F-5 會讓 (a)、(c) 失效；PL-E08 對沒有 `range.json` 的舊版面 fork 已由 V-B5、V-B1 涵蓋，所以不必升級成規格義務（scratch 的 (2a)–(2c) 當補充證據）；A 的全稱句是「加保證」，不該替 git 版本背書；調查「沒有任何訊息會把老師帶到步驟 7」說得太絕對（B89 的 release note 會說明，真正的缺口是 directoryRenames=true 或舊版 git 靜默移動時完全沒有停頓，屬文件改善，不是缺陷）。

### 使用者的決定與判定結果

- **使用者的決定（2026-12-11，親自在對話中）**：使用者對一個同時問兩個勘誤與 stage 8 外部動作的問題回覆 **「同意」**：兩個勘誤（寫成 traceability 的「Revision 2.10」：V-U1 與 V-U4 (b) 兩列的字句、AC-60 在 `spec.en.md` 與 `spec.zh-TW.md` 的字句、zh-TW 的同步標記；沒有新的 D 編號、沒有產品變更）；以及推 `stage8/T-0081`、`stage8/T-0081-en`、建立公開暫時靶場 `CXPhoenix/wxl-e2e-0010-t0081` 並部署兩次、驗證後刪除。
- **修訂 2.10 的內容**（commit `fe1f33d`，只有 spec 文件與票）：V-U1 的 Action 結尾改為 `pnpm install && pnpm build`；`git diff --cached --quiet` exit 0（升級沒 stage 任何東西）；然後 `git add -A && pnpm test --run`（D124）；然後 `git reset -q`；Expected 關於測試的一句改為「stage 之後 `pnpm test --run` 通過，D124 的列以靶場的理由略過」。V-U4 (b) 與 AC-60 如上面選項 D。Check line：每個改動的句子都對照 R17、D2、V-U5、V-19 的處置、B84 步驟 7、B89、D67、D106、D120、R5 讀過；沒有新的保證，D120 的 R4 行、D106 的報告、R5 的還原指令與 R4 的順序都沒動。
- **判定結果（修訂 2.10 之下）**：
  - **V-U1 通過**：除最後一句之外的每一句由 stage 8 自己的那次執行判定（上面「原始輸出」）；最後一句由調查的兩次驗證判定：字面順序（`pnpm build` exit 0、`git diff --cached --quiet` exit 0、沒 stage 的第一次 `pnpm test --run` 為 8 項失敗、再 `git add -A` 與 `pnpm test --run`）exit 0，**7338 passed、0 failed、80 skipped**（那次在解衝突、重跑 `pnpm fork:init` 與 `pnpm redirects:generate` 之後）；另一次衝突標記還在、`fork:init` 沒重跑，只用 `pnpm wasm:build` 與 `pnpm redirects:generate`（`pnpm build` 中測試需要的兩部分）、`git add -A`、`pnpm test --run`：exit 0，7334 passed、84 skipped；兩次的 D124 列都以「not upstream: this tree has its own range.json (a range)」略過。調查的 fixture 在 `platform/en/challenges.md` 有 UP-A1 衝突，stage 8 判定用的 V-U1 執行用的是乾淨合併的 fixture（第一次編輯 `title:` 行而衝突，以 R5 還原後改編輯空白的第 5 行，列允許「`./shared/` import 以外的任一行」；兩次都在日誌）。
  - **V-U4 (b) 通過（第二種結果）**：git 搬走所有頁面，第一次 build exit 0、沒有 PL 行、`lang="zh-TW"`；照 README 的步驟並寫入 `range.json` `{"primaryLocale":"en"}` 後 build 通過。
  - 驗收條件的勾選：本票的 V-U1–V-U5（AC-60）由 parent 在票內勾；B88、B89 不勾（close-out 才做）。

## 發現與處置

編號為「組別-序號」。統計：executor 判 FAIL 的列 2 個（V-U1 的最後一句、V-U4 (b) 的第一次 build，皆為原字句與觀察不符，不是產品缺陷）；checker 判「行為不成立」的另有 1 個（V-B1 PL-E01 的 symlink case，指令沒有跑到規定的案例）；checker 與 executor「流程不同意」13 個（V-U 5 個：rel 的 V-U1、V-U2、V-U3，fork 的 V-U4 (b)，fork0 的 V-U5 setup；V-B 8 個：vb1 的 PL-E01 symlink 與 PL-E06 `"en\n"`，vb2-vb5 的 V-B2、V-B5，vb6 的 step A、B、C 與整體）；checker 列出的缺口共 88 項（V-U 33：rel 14、fork 9、fork0 10；V-B 55：vb1 7、vb2-vb5 8、vb7 11、vb6 10、browser-f1 8、vb4 11）。下面逐項照實列出，最後一小節是 parent 的處置。

### FAIL（2 個）與 checker 行為不成立（1 個）

- **F-U1：V-U1 的最後一句**（`pnpm install && pnpm test --run` 不過）。照原字句 7 個檔案、146 項失敗（缺 WASM）；補 `pnpm wasm:build` 後仍有 5 項失敗（redirects 兩個測試檔）。成因、選項與判定見上一節；以修訂 2.10 判定為通過。
- **F-U2：V-U4 (b) 的第一次 build**（預期 exit 非零與 PL-E08）。git 把 fork 自己的頁面一起搬走，沒有頁面留在語系資料夾外，build exit 0、`lang="zh-TW"`；checker 判斷這是列與 AC-60 的字句問題，不是產品缺陷（「PL-E08 在這個 fixture 不可能發出」）；以修訂 2.10 判定為通過（第二種結果）。
- **F-B1：V-B1 PL-E01 的 symlink case**（checker 行為不成立）。`PL-E01-symlink.log` 的設定步驟 `cat …/tools/fx/valid-en.json` 回 `No such file or directory`，`range.json` 是懸空連結，不是「指向有效的 `{"primaryLocale":"en"}` 檔的 symlink」；build 雖然印出精確的 PL-E01 行、exit 1，但 B5 要量測的「結果是 PL-E01、不是 en」在可讀的目標上沒有量到，executor 說「symlink to a valid en file」與日誌矛盾。處置 (a)：parent 重跑，結果成立。

### checker 流程不同意（13 個，行為皆成立，除 F-B1 外）

- **V-U1（rel）**：最後一句失敗（見 F-U1）；採用的執行是看到結果之後重選 fixture 的第二次（V-U1-3）；`pnpm test --run 2>&1 | tail -60` 的 `[exit 0]` 是 `tail` 的，pnpm 自己的 exit code 沒記（V-U1-2）。
- **V-U2（rel）**：`pnpm install 2>&1 | tail -3` 只記 `tail` 的 exit；row 的 `pnpm install && pnpm build` 被分成兩個指令；起始狀態帶著 V-U1 的列外 `pnpm wasm:build` 輸出與診斷用的 stage（日誌顯示已還原：`cached-empty` 0、203 行 porcelain、`_redirects` 以 `cp` 還原而非 git）；「R12 的檢查通過」只由 build exit 0 推論，沒有明確的檢查行。
- **V-U3（rel）**：`pnpm docs:preview` 的啟動與五個網址的狀態碼沒有 `$` 指令行與 exit code；`pnpm install | tail -2` 遮住 install 的 exit；英文 `teacher-own` 的 iframe 內容讀不到（cross-origin srcdoc，`body 'x'`），只有截圖 `teacher-own-en.png`；該頁第一次清 storage 時 `challenge-tools` 資料庫仍列出（`deleteDatabase` 是非同步）。
- **V-U4 (b)（fork）**：第一次 build 的 Expected 條款不成立（見 F-U2）；其餘條款成立。
- **V-U5 setup（fork0）**：`git pull … | tail -20` 與兩個 `pnpm install … | tail` 的 `[exit N]` 是 `tail`（或 `df`）的；fixture 的 `git commit` 後接 `; git rev-parse …`，exit 被遮；成功只能由新的 HEAD 與 `Done in …` 間接看出。
- **V-B1 PL-E01 symlink**：見 F-B1。
- **V-B1 PL-E06 `"en\n"`**：行為成立（`od` 顯示 `" e n \ n "`，PL-E06 行以 `"en\n"` 六個字元顯示，沒有原始控制字元）；但該 case 的 `git ls-remote` 以 `Could not resolve host: github.com`（exit 128）失敗，沒有遠端 ref，與「每個 log 開頭都有 provenance」的說法矛盾（處置 (b)）。
- **V-B2、V-B5**：`unset GITHUB_REPOSITORY WXL_EXPECT_UPSTREAM CI; env | grep …` 與 `pnpm docs:build`／`pnpm build` 是日誌中的不同項目，每項在新的 shell 跑（V-B2 連續兩個 `cd .vitepress/dist &&` 都成功為證），所以沒有證明三個變數在 build 的 shell 裡是 unset；checker 自己的唯讀環境檢查沒有看到三個變數，影響低。
- **V-B6 step A、B、C 與整體**：兩次 dev server 的啟動指令（含 cwd 與環境）不在 `V-B6.log`；env unset 沒有顯示與 server 在同一個 shell；重啟的 server（listener 75192）沒有 `ps -o command` 的身分檢查；stored `wxl-locale` 在每次請求前預先設成預期的語系（step B 為 zh-TW、step C 為 en），沒有「沒有 stored 值」的對照組（網址維持不變降低了混淆）；表面是 agent-browser，不是列寫的 Browser panel。

### 各組缺口（checker 列出，原樣歸併）

**V-U1、V-U2、V-U3（rel，14）**
1. V-U1 的最後一句不成立（見 F-U1）：照字面 7 個檔案、146 項失敗；補 `wasm:build` 仍有 5 項失敗，`git add -A` 加 `pnpm redirects:generate` 才過；列或測試需要改，單靠 D124 不會讓這一列成立。
2. 為字面指令記的 `[exit 0]` 是 `tail` 的，pnpm 自己的 exit code 沒記，只有 ELIFECYCLE 行顯示失敗。
3. V-U1 的 fixture 在看到結果後重選：第一次升級也是 exit 0，但 `platform/en/challenges.md` 有 UP-A1（fixture 改了 `title:` 行）；executor 以 R5 還原、把 fixture 改成取代空白第 5 行為 `<!-- teacher line -->` 再跑。列允許任一非 import 行，但判定用的是為了避開衝突而選的第二次；第一次的 `challenges.md` 也有老師的行與 `../shared/` import，只是在衝突區塊內。
4. V-U1 列沒有列出的 fixture 偏差：(a) `pnpm create:challenge --name teacher-own` exit 1（沒有 `.vitepress/wasm`，keygen 失敗），scaffold 檔仍建立；(b) pre-commit hook 以 `Hardcoded localhost reference in app.py` 拒絕第一次 fixture commit，executor 刪掉 scaffold 的 `if __name__` 區塊（host 0.0.0.0）再 commit；(c) fixture commit 與其 amend 用的是 plain `git commit -m`，不是 `/tw-emoji-commit`（暫時 scratch 的 commit，但全域規則的字面涵蓋任何 git commit）。
5. 「改 `platform/challenges.md` 的一行」是把空白第 5 行取代成註解，算改了一行但不是編輯既有內容。
6. V-U1 的 Expected 把 D124 略過的理由寫成 `(the teacher changed door-is-open's tags)`，實際是 D124 的 `not upstream: this tree has its own range.json (a range)`；是列與 D124 的措辭落差，不是行為失敗。
7. R4 在沒有衝突的執行裡仍印 `R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items`；U-§4 的範例也有同一行，沒有任何列釘住它，只記錄。
8. V-U2、V-U3：`pnpm install 2>&1 | tail -N` 記的是 `tail` 的 exit；列的 `pnpm install && pnpm build` 被分成兩個指令。
9. V-U2：「R12 的檢查通過」只由 build exit 0 推論，`V-U2-build.out` 沒有明確的 layout 檢查行。
10. V-U2 的起點帶著 V-U1 列外的 `pnpm wasm:build` 輸出與診斷 stage；日誌顯示已還原，但 `_redirects` 的還原靠 `cp` 而非 git。
11. V-U3：`pnpm docs:preview` 的啟動（只有 `preview wrapper pid 30440` 與 `preview.out`）與五個網址的狀態檢查，沒有指令與 exit code。
12. V-U3：range 自己的 `platform/challenge/selected-excerpts/challenge.yaml` 的 `source_files` 在範圍被刪之前沒有印出；「10 個英文項」只靠 UI 清單，checker 以 `git show` 對照 v3.0.0 的英文說明頁與 A 的 `challenge.yaml`。
13. V-U3：英文 `teacher-own` 的 iframe 內容在日誌裡讀不到（`body 'x'`，cross-origin srcdoc），app 載入只有 `teacher-own-en.png`；該頁第一次清 storage 時 `challenge-tools` 資料庫仍列出。
14. 票要求之後移除 `create-wxl/dist/`、`create-wxl/LICENSE` 與 tarball：executor 只刪了 `f4/rel` 與 `pack/x`，tarball 與 `pack-src`（含 `dist/`、`LICENSE`）留給其他組；留待 parent 在全部組完成後清除（見 Fixture）。

**V-U4（fork，9）**
1. V-U4 (b) 第一次 build 的 Expected 不成立（見 F-U2）。
2. pipe 與複合指令遮住 exit：setup、(a)、(b)、(c) 的 `pnpm install … | tail -N` 記的是 `tail` 的 exit；(c) 的步驟 2–5 把 `mkdir`、`mv`、python、`sed`、`grep` 串在一起，只記最後一個的 exit；決定性的指令（`fork:init`、升級、`git pull`、每次 `pnpm build` 的 `rc=$?`）都有自己的 exit code。
3. (b) 在第一次 `pnpm build` 之前跑了 `pnpm install`（列沒有列出）；合併改了 `package.json` 與 lockfile，合理，不影響 PL-E08 的結果。
4. (b)：README 步驟 6（「搬走被搬的頁面用到而留下的檔案」）在 `V-U4b.log` 沒有行，雖然 executor 說步驟 2–6 都檢查過；只有步驟 2–5 有 `echo`／`grep` 檢查；步驟 3 的 key grep 漏了 `app`、`packages`、`source_visible`、`wasmModule`，但通過的 build（沒有 PL-E15）涵蓋。
5. (c)：只把 `door-is-open` 產生的 `challenge.yaml` 與 A 的比對；其餘三個沒比，但 build 通過且沒有 PL-E14／E15／E16。
6. (c)：列的步驟 1 stand-in（`git checkout A -- …`）不刪檔，所以 A 已刪掉的 `platform/shared/challenges.zh-TW.data.ts`（README 步驟 4 說它「不再存在」）與 `.vitepress/theme/Layout.vue` 等舊檔留在 fork-c；build 仍通過；README 沒有告訴 fork 要刪它們（列為收尾觀察）。
7. 這一組的 tarball provenance 只靠 `package/dist/source.json`（commit A）；`npm pack` 在 A 與 engine 雜湊不在這一組的日誌裡（來自 rel 那組），tarball 是重用，沒有重新打包。
8. 清理：scratch 的範圍與 clone 已由 parent 刪除（見 Fixture）；遠端的兩條 fixture 分支與 F-3 repository 待落地後刪除。
9. executor 摘要對 (a)、(b) 略為誇大：「`pnpm install … exit 0`」是 `tail` 的 exit；其他事實與原始日誌一致。

**V-U5（fork0，10）**
1. `git pull --no-rebase … tickets/T-0081/upgrade-moves-legacy-range` 被 pipe 到 `tail -20`，日誌的 `[exit 0]` 是 `tail` 的；只靠 HEAD 變成 merge `1adb922`（父為 `fbeebac` 與 A）與乾淨的 status 間接證明。
2. 兩個 `pnpm install --frozen-lockfile` 的 exit code 沒顯示（都被 pipe 到 `tail`，第二個還接 `; df -h`）；列的 `pnpm install && pnpm build` 被分開跑，`&&` 的守門沒顯示。
3. fixture 的 `git add -A && git commit` 的 exit 被後面的 `; git rev-parse HEAD; git status; git ls-files | grep -c` 遮住，只有新的 HEAD `fbeebac` 顯示 commit 發生。
4. tarball 的 commit 不在日誌裡；V-U5 不用 tarball，但票的 Stage 8 前言要求「A 與 tarball 的 commit 都顯示」，這組只記了 A。
5. `v3.0.0`、`v3.1.1` 用 `git ls-remote … '^{}'`（peeled tag）記，不是前言寫的 `^{commit}`；對 annotated tag 等價，只是字面差異；clone 的 `refs/tags/v3.1.1 … is not a commit!` 是 annotated tag 的正常訊息，HEAD = `2d85c1c4` = `v3.1.1^{}`。
6. 環境變數只在日誌開頭檢查一次，每個指令區塊是獨立的 shell；日誌沒有顯示 build 的那些 shell 仍是 unset（沒有跡象被設過）。
7. 證據檔如何進到 `ev/fork0/` 沒有記錄（`index2.html`、`_redirects.build2` 沒有 `cp`，`fork0-build1.out` 等的移動也沒有）；行為本身在日誌（l.241），只是 provenance 缺口。
8. Expected 的「accepted and stated in B84 step 7 and B89」一句沒有任何證據檢查（沒有 grep README 的搬家章節或 B89 的 release-note 輸入）；列的 terminal 流程不要求，但日誌也沒確認（併入收尾的兩個後續）。
9. R1–R6 報告行不適用於 V-U5（沒有跑 `create-wxl upgrade`），所以沒有可與 U-§4 比對的行；非缺陷。
10. Expected 沒涵蓋的副作用：第二次 build 後留下 ` M platform/public/_redirects`（`redirects:generate` 跟著新主語系重產）；V-U5 不要求還原，scratch 靶場 `f5/fork0` 已刪。

**V-B1（7）**
1. PL-E01 symlink case 不是規定的案例（見 F-B1）；必須用存在、且讀回的有效目標重跑；executor 的報告錯誤地說它是有效的 en 檔。
2. `PL-E06-en-nl.log` 的 provenance：`git ls-remote` 以 `Could not resolve host: github.com`（exit 128）失敗，這個 case 沒有遠端 ref；clone HEAD `fe1f33dd` 有記，checker 現在唯讀的 `ls-remote` 也得 `fe1f33dd`，commit 身分沒有疑義，但每個 case 的流程沒做到。
3. 同一個 shell 的 env unset 無法由 vb1 證據單獨證明：每個指令透過 wrapper 記錄，unset 與 env grep 是獨立的記錄項，後面的 pnpm 指令是別的 wrapper 呼叫（logged 的設定指令印出 `$D.aux` 等未展開的變數，暗示用 `eval` 在同一個 shell，但日誌沒顯示）。
4. 頁面渲染階段的六個碼（E11、E12、E13、E14、E17、E18）在 stderr 上帶 `[vitepress] ` 前綴；`chk.py` 去前綴後比對，字句逐字存在；接受依據是 B37 允許 VitePress 加前綴（B37 對 PL-E08 寫，這裡讀成涵蓋同一行的前綴；與 T-0080 的缺口相同）。
5. 預覽的清理證據（PL-E11 規則停用、B74-en）只對 pnpm pid 與其直接子行程做 `kill -0`，沒涵蓋可能的 vitepress 孫行程；executor 說「pgrep 找不到 vitepress」不在 vb1 日誌；checker 現在的唯讀檢查沒有 vitepress 行程，也沒有 4301、4302、4399 的 listener，`.aux` 與 `.preview` 殘留已消失、`vb-clones` 為空。
6. B74 在 en 下「built href 開英文參考頁」是以 node URL 解析加對 `docs:preview` 的 `curl`（200、`lang="en-US"`、英文 h1）證明，不是瀏覽器點擊。
7. executor 對 `tools/` 的敘述（`chk.py` 的邏輯、`exp/` 檔、勘誤處理）與 38 GiB 的剩餘空間來自它的摘要；只有 `df` 行與日誌印出的檢查輸出經驗證。

**V-B2 與 V-B5（8）**
1. 兩列的 env unset 與 build 不在同一個 shell（見上）；checker 唯讀環境檢查沒有看到三個變數。
2. V-B2：`node_modules` 與 `.vitepress/wasm` 用 `cp -Rc` 從 t0081 worktree 複製，沒有依 lockfile 安裝或建置（勘誤 4 的做法），日誌沒有記複製的 wasm 的 commit 或雜湊。
3. V-B2：`pnpm challenge:keygen` 在寫 `range.json` 之前跑（P = zh-TW 的順序），與 `pnpm build` 不同；runtime.wasm 的路徑與語系無關，不影響 Expected。
4. V-B2：「檔案符合 en 欄」只靠檔案列表；內容與 `lang` 只檢查 5 個檔案（`index`、`zh-TW/index`、`guide/notes`、兩個參考頁），不是 28 個全部；以 Expected 的字句而言足夠。
5. V-B2：executor 關於 `_redirects` 的敘述（20 條、全在 `/c`、`/en/c`、`/zh/c`、`/zh-TW/c` 家族）與日誌一致，但超出 V-B2 的 Expected。
6. V-B5：日誌行內註解與自己的輸出矛盾：「(empty above = identical to ticket head)」寫在 11 個檔案被刪除的 stat 之下，「(untracked files … none expected)」寫在 10 個未追蹤檔案之下；之後附加的 `--- supplement`（暫時 index 的比對，0 個檔案）才修正；supplement 是有 exit code 的記錄指令，但是在主執行之後才加。
7. V-B5：暫時 index 的比對用 `git add -A`，會略過被 gitignore 的路徑，所以複製進來的 `.vitepress/wasm` 與 build 快取沒被比對；它們是建置產物，`wasm:build` 在 clone 內重建了 wasm。
8. V-B5：executor 自述的缺口（「PL-E08 之前沒有輸出」只在合併串流判定）不成立：第一次執行分開 stdout 與 stderr，stdout 只有 pnpm 橫幅與 ELIFECYCLE，PL-E08 是 wasm-pack 輸出之後 stderr 的第一行。

**V-B7（11）**
1. smoke 的 server provenance：`playwright.site.config.ts:52-57` 設 `reuseExistingServer: !process.env.CI`，CI 未設，所以 Playwright 會重用 :4173 上已存在的 server；跑 smoke 之前沒有 lsof 檢查，日誌沒有 `[WebServer]` 或 preview 啟動行，「vitepress preview 由 Playwright 的 webServer 啟動與停止」不在證據裡。緩解：其他組的證據檔在本機 08:20 結束、smoke 在 00:29:58Z（08:29:58）開始；之後 :4173 沒有 listener（lsof exit 1）；P = en 專屬的斷言通過（測試 51、52）。
2. executor 摘要說 `HEAD 21b3d70 = fe1f33d + range.json en` 不精確：`git diff --stat fe1f33d 21b3d70` 為六個檔案（`range.json`、`platform/challenge/en-only/{challenge.yaml, src/app.py, src/flag.txt}`、`platform/en/challenge/en-only/index.md`，加重產的 `platform/public/_redirects` 68 行）；F-2 的定義寫「只有 `platform/en/challenge/en-only/index.md` 與它的 `challenge.yaml`」；題目需要 `src/`、hook 會重產 `_redirects`，超出字面但合理。
3. clone 是從本機 checkout 路徑做的，不是從 origin；HEAD `21b3d70` 等於 `ls-remote` 的 sha，所以 provenance 成立。
4. 列的字面 Action（冷 clone 的 `pnpm install && pnpm test --run`）沒有被觀察到：依勘誤 4 插入 `wasm:build` 與 `challenge:keygen`，且各步是分開的指令、有各自的 exit，不是用 `&&` 串；所以 T-0080 的冷 clone 141 項失敗既沒重現也沒顯示已修好。
5. 指令與列不同：build 加了 `TZ=UTC`（取自 T-0080 的票配方，不在 traceability 的列）；vitest 加 `--reporter=verbose`；smoke 加 `--reporter=list,json`、`PLAYWRIGHT_JSON_OUTPUT_NAME`、`DEBUG=pw:api`；都有 NOTE 行揭露，不改變測試行為。
6. 環境傾印只涵蓋 `GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`、`CI`；build 與 config 讀的 `SITE_BASE`、`CF_PAGES`、`WXL_PRIMARY_LOCALE` 沒顯示是 unset。
7. smoke 之後沒有重新檢查 `git status --porcelain`（executor 自述）；每一步之前都是空的，vitest 之後也是。
8. 80 個 vitest 略過中 21 個標題沒有理由（upstream-guard 7、sentence-map 14，都是「(upstream only)」，0004／0007 的 `realUpstreamDecision` runIf 閘門，不是 D124 的列）；不違反 Expected，但說明「每個略過的案例都帶理由」在整個套件不成立。
9. S08 的略過理由與其他十個不同；符合 traceability 的「the upstream decision's reason」，但不符合 T-0080 票寫的「每個略過的 Playwright 案例印出同一個理由」（勘誤 5，列的字句尚未改）。
10. `urls.txt` 只是 `page.goto` 目標的衍生檔（25 項，含空字串代表純 origin），漏掉點擊導覽（如 `/zh-TW/guide/python?q=1#h`）與 22 個 `apiRequestContext` GET；executor 說「`DEBUG=pw:api` 只能記錄 `page.goto` 的 URL」不對：`navigated to` 與 `→ GET` 行記錄其餘；checker 確認它們也符合 P = en。
11. V-B7 不能證明每個 D124 列都經由 helper 宣告（那是 B93 的 stage 6 `git grep`）；這次只顯示有理由的略過涵蓋找得到的 D124 編號（B40、B60 的字面部分、B70、B78、L41、Y1／Y22／Y55、U136、B95），以及 B93 的 source-scan 案例通過。

**V-B6（10）**
1. 兩次 dev server 的啟動指令（第一次與重啟）不在 `V-B6.log`：沒有 cwd、確切指令、背景處理與 PID 擷取指令；`server1.pid`、`server2.pid` 存在，但寫入它們的指令沒顯示。
2. env unset 沒有顯示與 server 在同一個 shell（`unset` 在 log:19 的 `run()` eval 裡，後面沒有同一個 shell 的啟動）。B49 寫「on upstream」，所以 upstream 偵測用的環境變數有關。
3. 重啟的 server 沒有行程身分檢查（第一個 server 在 log:72 有 `ps -o command`，第二個只有 `server2.out` 顯示它是 clone 內的 `docs:dev`）。
4. stored `wxl-locale` 在每次請求前預設成預期的語系（step B 為 zh-TW、step C 的 `/guide/python` 為 en），沒有無 stored 值或相反值的對照組；網址維持不變部分緩解。
5. 第一次 `pnpm challenge:keygen | tail -5` 遮住 exit（log:24-30 的 `[exit 0]` 是 `tail` 的）；log:34 記 `kg=0` 的重跑是 no-op（`keygen.out` 只有 `[skip] already processed`）。
6. `node_modules` 與 `.vitepress/wasm` 用 `cp -Rc` 從 t0081 worktree 複製（log:15-17）；worktree HEAD 與 clone 同為 `fe1f33d`，風險低，但複製的產物不是從 F-6 自己產生的。
7. 表面：列寫「Terminal and Browser panel」，executor 用 agent-browser session `s8y-d`（無頭 Chromium）；`docs/agents/workflow.md:149` 允許 `/agent-browser`，但這是列字面表面的替代。
8. step C 的「reload `/guide/python` 與 `/zh-TW/guide/python`」是新分頁，不是重啟前開的分頁的 reload；隔離更強，但不是字面的 reload。
9. 日誌沒有逐步的時間戳（只有開頭 `date -u`），順序只能由行位置推斷；`server1.out` 在 step A 期間（8:40:57）有 Vite 的 dependency-optimize 重新載入；讀取在 6 秒等待之後，結果一致。
10. 兩個 server 的 `.out` 都以 `ELIFECYCLE Command failed.` 結尾，來自 SIGTERM 的 kill；executor 的「沒有錯誤」指的是 kill 之前的 tail，沒有註明這點。

**V-B3（browser-f1，8）**
1. executor 的證據沒有把 alias `stage8-t-0081.wxl-platform.pages.dev` 連到 `51800f7` 的部署（`3eef44a7`）；checker 在判定時（不是測試時）以 GET `/` 與 `/en/guide/notes` 比對兩個 host 的 body 完全相同（sha1 `7bd5714…`、`0d4a49f…`）。
2. 日誌順序在清理處不是時間序：V-B3-7 以 00:01:46 的 curl 結尾後接 `ab close`，V-B3-8（00:01:51）卻 `ab tab list` 得到 session `s8y-a` 的 8 個分頁；所以不是 `ab close` 之後附加的行，就是 close 還沒生效；結果不受影響；`agent-browser session list` 現在只剩 `default` 與 `s8z-f3`。
3. case 7：Browser 分頁在點擊前已是預設分頁且 FileHub app 已載入，所以對 `@e16` 的指標點擊什麼也沒改；載入只由 a11y snapshot 的 iframe 子樹與截圖顯示；`contentDocument` 為 null（TypeError），iframe 文件從沒被直接讀。
4. executor 的整體列說 curl「met its clause」，但 V-B3 的 Expected 沒有 `/zh-TW/reference` 轉址的條款；那個 curl 是額外證據，不是 V-B3 的涵蓋。
5. 「繁體中文」與「英文」只由文件 `lang`、h1、`[data-missing-translation]` 計數與截圖判斷；沒有超出這些的內文或翻譯檢查。
6. V-B3 之外但在原始證據裡看得到：zh-TW 的 `/guide/notes` 側邊欄列出英文的「Pentest Notes」，而頁面 h1 是 `滲透筆記` 且缺譯元素為 0；可能是翻譯不一致，應在別處分流。
7. `lib.sh` 的 ref 解析是對整份累積日誌 `grep` 後 `tail -1`，不是只看剛取的 snapshot；這次每次比對到的都是最新 snapshot 的行（`e10`、`e11`、`e57`、`e3`），但方法脆弱。
8. 表面備註：agent-browser，不是宿主的 Browser pane；`workflow.md` stage 8 與 traceability area A 明列允許 `/agent-browser`，挑戰頁面內的 Browser 分頁已開；不算偏差，但每一列的表面都是 agent-browser。

**V-B4（11）**
1. 表面：列寫「Browser panel」，且 AGENTS.md 硬規則 4 要求挑戰頁用 Browser panel；所有瀏覽器步驟用 agent-browser 的 Chromium（session `s8z-f3`），step 6 尤其沒有在列名的表面驗證。
2. step 6：對 Browser 分頁的指標點擊什麼也沒證明：FileHub 在點擊前已載入，點擊前後 snapshot 相同，`ch-tab-btn-active` 類別在點擊前沒讀；載入由最終狀態顯示，不是由點擊造成；iframe 的 `src` 為空，所以 origin 只靠位址列文字。
3. provenance 不完全在日誌：`range.json` 的 patch 內容沒記（checker 以 `gh api` 確認只加了 `primaryLocale`、`upstream` 不變）；沒有東西把父 `67c1acd` 連到第一次部署（checker 確認 run `48676967766` 建了 `67c1acdc`「Create range from WXL 3.1.1」）；沒有東西把 `upstream.commit` `51800f7c` 連到 F-1 推送的 head（checker 以 `ls-remote` 確認是 `stage8/T-0081` 的 tip）。這些現在經 checker 獨立確認成立，但不在證據資料夾。
4. provenance 的小瑕疵：第二次部署的 commit message 寫「T-0080 第 8 階段 V-B4」而不是 T-0081。
5. 兩次部署都是 `workflow_dispatch`，F-3 的定義寫 `push`；沒有東西把服務的 HTML 綁到 `7ff8393` 的 build（沒有比對 asset hash 或 build id）；只有 `lang` 的改變與 run 時間（00:00:09Z 結束、日誌的 `date -u` 在 00:01:43Z）指向它。
6. step 1a／3a：executor 說「主機把尾斜線去掉」，日誌不支持：點擊是用戶端 router 導覽，沒有伺服器請求；結果仍符合 Expected 的 `/challenges`。
7. step 2：缺譯元素計數只在點擊後 2.5 秒讀一次，沒有像 step 5 那樣再等一次讀。
8. href 掃描只涵蓋六頁伺服器渲染 HTML 裡有引號的 `href`／`src`，略過 `srcset`、沒有引號的屬性與 inline script／JSON 中的 URL（如 site-data 的 base）；六頁不含 hero 的目標（`/challenges`、`/zh-TW/challenges`、`/guide/`、`/zh-TW/guide/`）與題目頁；hydration 後的覆蓋只靠 snapshot 的 `url=` 值（checker 以 grep 確認每個都以 `/wxl-e2e-0010-t0081/` 開頭、沒有重複）；對照組把一個重複 base 的 href 算了兩次（外觀上的誤計）。
9. 「新分頁」的隔離：每一步的 `tab new` 在同一個瀏覽器 context，先前步驟的分頁沒關，所以 storage 重設時仍開著；載入後讀回的 stored 值相符，所以沒有影響。
10. ref 綁定靠對整份日誌 `grep` 最後一個符合的行（`lib.sh` 的 `snapclick`）；checker 確認每個解析出的 ref（`e10`、`e11`、`e57`、`e3`）都來自點擊前的 snapshot，但方法脆弱；step 6 的 `e16` 是手動從新的 snapshot 取的。
11. 對映範圍：step 5（zh-TW notes 連結）超出 V-B3 的鏡像；stored en 的英文導覽列標題在 `/guide/notes` 沒有明確的步驟，只由 snapshot 的 href（`e3`，`url=…/wxl-e2e-0010-t0081/`）涵蓋，沒有點擊。

### 規格與工具的勘誤與備註（本次 checker 與 executor 提出，待收尾）

1. V-U1 的 Expected 對 D124 略過理由的括號（`the teacher changed door-is-open's tags`）與實際的 D124 理由不符。
2. F-4 的配方需補：`pnpm create:challenge` 要先有 `.vitepress/wasm`（先 `pnpm wasm:build`）；pre-commit hook 會拒絕 scaffold 的 `if __name__` 區塊（`Hardcoded localhost reference in app.py`）；fixture 要選不與 A 新增的行相鄰的編輯行（避免 UP-A1）。
3. V-U4 (b) 的 Setup 與 AC-60 的字句已由勘誤 2.10 修；V-U4 (c) 的 stand-in 不刪檔，README 步驟 1 與 4 沒有告訴 fork 刪掉 `platform/shared/challenges.zh-TW.data.ts` 與舊的 `.vitepress` 檔（觀察，併入 README 的收尾）。
4. V-B1 PL-E01 symlink 的配方要先建立、並讀回有效的目標檔（這次的 helper 檔 `tools/fx/valid-en.json` 不存在）；設定指令的 `cat` 失敗必須讓 case 中止。
5. V-B6 的記錄要求：記下 dev server 的啟動指令與它的 shell 環境，並加一個沒有 stored 值的對照請求（與 T-0080 同一缺口，第二次出現）。
6. V-B7 的列：指定 json reporter 與可接受的理由字串（S08 的理由不同）；列的字面 `pnpm install && pnpm test --run` 在冷 clone 需要 `pnpm wasm:build` 與 `pnpm challenge:keygen`（T-0080 的勘誤 4、5 在這次已被執行者套用，但列的文字尚未改）。
7. V-B3／V-B4 的「Browser 分頁」步驟：app 在預設分頁已載入，點擊不能作為載入的證據；Expected 應寫成「載入的 app 在 Browser 分頁可見」，並以載入狀態而非點擊為證。
8. V-B4 的缺譯檢查要用 `[data-missing-translation]`（這次已用），並把「href 恰好帶一次 base」寫成「解析後的 href」且涵蓋 hydration 後的 DOM（T-0080 的勘誤 3，這次以解析後的 href 做了伺服器端掃描）。

### parent 的處置

2026-12-11，依使用者常設授權，已列給使用者。上面各項當時一律待處置，處置如下。

**結論：V-U1–V-U5 在修訂 2.10 之下成立，V-B1–V-B7 成立。第 8 階段沒有發現產品缺陷。** 記一個低嚴重度、教師會碰到的已知缺口，留給收尾：升級跨版面之後，redirect 的測試在「build and test」與「commit」之間是紅的，直到把變更 stage 為止；兩個後續（`pnpm test` 旁的 README 一句；B89 的 release-note 輸入：一個 merge 把所有頁面都搬走的 fork）見下一節。

- **(a) V-B1 PL-E01 的 symlink case 在該組沒有照規定跑（連結懸空，因為 helper 檔不存在）**：parent 重跑，改用指向有效 `{"primaryLocale":"en"}` 檔的連結。日誌 `ev-vb/parent/PL-E01-symlink-valid.log`：`git clone` 票分支 exit 0；`env | grep`（三個變數）`grep exit 1`；`git rev-parse HEAD` 為 `fe1f33dd81a35f03b33a4994f87833d1722964fe`；`cat valid-en.json` 印出 `{"primaryLocale":"en"}`；`ln -s …/valid-en.json range.json`；`ls -l range.json` 顯示 `range.json -> …/valid-en.json`；`cat range.json` 印出 `{"primaryLocale":"en"}`；`pnpm docs:build` **exit 1**，stderr 第 3 行（及 `SiteLayoutError` 第 4 行）為 `PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.`。結果是 PL-E01，不是 en（B5 成立）。關閉。
- **(b) V-B1 有一個 case（PL-E06 `"en\n"`）的 `git ls-remote` 以暫時性的 DNS 錯誤失敗**：該 log 有 clone 的 HEAD（`fe1f33dd`），等於票 head（checker 現在的唯讀 `ls-remote` 也是 `fe1f33dd`）；接受。
- **(c) V-B6**：三個狀態成立；dev server 的啟動指令與它的 shell 環境不在日誌，且 stored 值預設成頁面的語系；依 checker 對行程列表、不變的 PID 與截圖的讀法接受，與 T-0080 的 V-B6 相同。
- **(d) V-B2 與 V-B5**：行為成立；checker 的流程備註是日誌格式缺口（unset 與 build 不在同一個 shell）；V-B5 使用勘誤 6 的先刪再疊配方，與票 head 的比對為空（0 個檔案）；接受。
- **(e) V-U 各組的流程缺口**（pipe 遮住 install 的 exit、指令轉述、V-U1 在 UP-A1 衝突之後重選 fixture，兩次執行都在日誌）：接受，不重跑。
- **(f) 其餘所有缺口**與 T-0078–T-0080 的第 8 階段同一類（日誌格式、環境傾印、截圖分不出案例、指令轉述）：接受，不重跑。
- **(g) 三項不是紀錄格式的觀察，不在這裡判定，帶到 epic 收尾分流**：繁中 `/guide/notes` 的側欄有一個英文標籤「Pentest Notes」（V-B3）；README 的手動搬家步驟沒有要 fork 刪除上游已移除的檔案，做完後留下不影響建置的舊檔（V-U4 (c)）；冷 clone 沒有先建置 WASM 時 `pnpm test --run` 會失敗，這次照勘誤 4 先建置，沒有另外重現。第 8 階段沒有任何一列因它們而不成立。


## 留給收尾的事項

1. **README 的 `pnpm test` 一句（兩種語言）**：redirect 的檢查讀 git index，所以要先 stage 或 commit 再測，並先 build（`pnpm wasm:build` 或 `pnpm build`）再測；這一句同時涵蓋升級與一般出題流程。R4 的文字不改：在 R4 加 `git add` 會與 R5 的還原指令（`git checkout -- .` 從 index 還原）互斥。
2. **B89 的 release-note 輸入**：merge 把所有頁面都搬走的 fork，build 會通過、沒有 PL-E08，根網址卻變成繁體中文，直到 `range.json` 加上 `"primaryLocale": "en"`；遇到 file-location 衝突時，接受 git 放的路徑。B84 的 README 兩句在收尾時決定，不在這裡改（現在改會讓 head 超過 A，所有釘在 A 的證據要重新釘）。這一句也順便補上 V-U5 缺口 8（Expected 的「stated in B84 step 7 and B89」沒有被日誌檢查）。
3. **T-0080 的勘誤 1–7 現況**：4（冷 clone 先 `pnpm wasm:build` 與 `pnpm challenge:keygen`）、5（V-B7 用 json reporter、略過理由字串可有兩種）、6（V-B5 先刪再疊）**已在本次套用**（vb1、vb2-vb5、vb7 的 executor 都照做，V-B5 與票 head 的比對為空）；列的文字尚未改（V-B7 的 Action 與「same reason」）。1（VL6 引 L34 實為 L36）、2（VL4 的 Stored 欄）、7（VL8 與 L43）是 VL 列的措辭，這次不跑 VL，所以仍待收尾；3（V-B4 的 href 要寫成「解析後的 href」）這次以解析後的 href 做了伺服器端掃描，列的措辭仍待改。
4. **本次 checker 新提的勘誤或配方**：見「規格與工具的勘誤與備註」的 1–8（V-U1 的 D124 理由括號、F-4 的配方、V-U4 (c) 的刪檔、V-B1 symlink 的配方、V-B6 的記錄要求、V-B7 的列、Browser 分頁點擊的 Expected、V-B4 的缺譯與 href 檢查）。
5. **供分流的觀察**（不屬本票的列）：V-B3 的 zh-TW `/guide/notes` 側邊欄為英文的「Pentest Notes」；R4 在沒有衝突的執行中仍印 `resolve the conflict markers above`（沒有任何列釘住）；`redirects:generate` 之後 `platform/public/_redirects` 變動屬預期。
6. **B88、B89**：維持未勾，close-out 才做。

## 證據

逐列的指令、輸出與截圖存在 session 的 scratch 目錄 `/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/s8-t0081/`：V-U 在 `ev/`（`rel/`、`fork/`、`fork0/`，另有 `f3-create.log`），V-B 在 `ev-vb/`（`vb1/`、`vb2-vb5/`、`vb6/`、`vb7/`、`browser-f1/`、`f3-second/`，parent 的 PL-E01 重跑在 `parent/`），兩個調查在 `investigate/`；結構化的結果在同層的 `t0081-stage8-vu.json`、`t0081-two-fails.json`、`t0081-stage8-vb.json`、`t0081-stage8-vb4.json`。不在 repo 裡，重開機可能消失；主 checkout 的 `.proj.handoffs/orchestrator/t0078-t0080/s8-t0081/`（gitignored）留一份本機副本。上面已把 V-U1 的 R1–R6、四種測試狀態與兩次驗證、V-U4 (b) 的 git 衝突訊息與兩次 build、V-U5 的兩個 `lang`、V-B1 的 PL 行、V-B7 的總數與略過理由、V-B4 的 href 掃描的重點抄進本檔，兩個調查的事實與指令也抄進「兩列與原本的 Expected 不符」一節。
