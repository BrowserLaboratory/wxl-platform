# Stage 8 端對端驗證：T-0080（繁中匯出格式參考頁與語系完整性測試）

## 範圍

- 票：`.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md`「## Stage 8」；列的定義：traceability 的 V-B1–V-B7（AC-55，V-B7 為 AC-61）。
- 這張票是 area B 在本 epic 的票，所以第 8 階段把 V-B 表整張跑一次（V-B1–V-B7 全部）。沒有任何 V-B 列涵蓋 B88、B89（由 T-0081 帶），若 T-0081 比本票晚合併，由那張票再跑一次。
- 這張票落在 T-0079 之後，所以也完整跑 VL1–VL9（T-0079 stage 8 的列，見 `stage8-T-0079.md`）：VL1 靜態字串（terminal）、VL2 hydration 後字串（Browser）、VL3 複製文字與列連結、VL4 空狀態與首頁統計、VL5 靶場的列連結與複製文字（F-3）、VL6 正式建置排除 smoke 頁、VL7 dev server 的資料變更、VL8 `pnpm test:challenges`、VL9 `P = en` 的靜態與 hydration 兩半。
- 另有額外觀察（非矩陣的列）：S61 風格的 open-redirect 檢查（針對新增的 `/zh-TW/reference/*` 轉址規則）、D154 轉址、F-1 的完整性測試失敗訊息、F-3 上 B71 在 base 之下的點擊（stage 7 的安全審查報告與 parent 的指示要求）。
- 受測的票分支 HEAD：`2aaaf12`（`tickets/T-0080/zh-tw-reference-page-and-completeness-test`）。F-1、F-2 都是它加一個 fixture commit。
- 日期：2026-12-10。推 `stage8/T-0080`、`stage8/T-0080-en` 與建立 F-3 依使用者 2026-12-10 的核准。
- 本檔只記錄各組 executor 的結果與獨立檢查（checker）的判定；處置欄一律標「待 parent 處置」，不在此決定。

## Fixture

| Id | 內容 | 位置 |
|---|---|---|
| F-1 | `stage8/T-0080` = `2aaaf12` + `334febc`：fixture 題目 `zh-only`（#999，只有繁中說明頁）、`stage8-en-only.md`、`platform/public/zh-TW/stage8.txt`；沒有 `range.json`，P = zh-TW。Cloudflare Pages check run 的 head_sha = `334febc…`，success，2026-12-10T13:57:34Z | `https://stage8-t-0080.wxl-platform.pages.dev` |
| F-2 | `stage8/T-0080-en` = `2aaaf12` + `67f729d`：`range.json` `{"primaryLocale": "en"}`、fixture 題目 `en-only`（#998，只有英文說明頁）。Cloudflare Pages check run 的 head_sha = `67f729d…`，success，13:59:56Z | `https://stage8-t-0080-en.wxl-platform.pages.dev` |
| F-3 | `CXPhoenix/wxl-e2e-0010-t0080`（GitHub Pages 暫時靶場，base `/wxl-e2e-0010-t0080/`），2026-12-10 經使用者核准建立；在 `334febc` 打包的 create-wxl 產生（`range.json` 的 `upstream.commit` = `334febc5e774…`，版本 3.1.1）。第一次部署：commit `f2efef6`，run `48560686692`，success，P = zh-TW，供 VL5 與額外的 B71 觀察使用。第二次部署：commit `3a1dbcc`（只提交 `range.json` `{"primaryLocale":"en"}` 並刪除 `zh-only` 的四個檔案），run `48576835147`，`workflow_dispatch`，success，供 V-B4 使用 | `https://cxphoenix.github.io/wxl-e2e-0010-t0080/` |
| F-6 | 票分支（`2aaaf12`）在 scratch 目錄的 clone，每組各自一份（V-B1 的 per-case 複本、V-B2、V-B5、V-B6／VL7／VL8 的 dev clone、VL6 的 clone），F-2 與 F-1 的 clone 供 V-B7；不 push；**依各組 cleanup 自述已全數刪除**（V-B6／VL7／VL8 的 clone 由 checker 以 `ls` 確認不存在，VL6 由日誌確認；V-B7 日誌的 `clones deleted:` 沒有輸出，未獨立確認，見發現 V-B7-12） | 本機（已刪） |

## 驗證的表面

- **terminal**：`pnpm docs:build`／`docs:dev`／`docs:preview`／`pnpm build`／`pnpm test`／`pnpm test:smoke`／`pnpm test:challenges`（F-6 clone），`curl -s`／`curl -sI`（F-1、F-2 預覽），`gh`／`git ls-remote`（F-3 的 run 與 head）。`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`、`CI` 的狀態見各組缺口（多數日誌的傾印不能證明）。
- **瀏覽器**：agent-browser（獨立 session，storage 互不相通；每次請求前清 `localStorage`、`sessionStorage`、IndexedDB，設定並讀回 stored，再開新分頁）。**不是**宿主的 Browser panel：V-B3、V-B4、V-B6、VL2–VL5、VL7–VL9 的「Browser panel」列都用 agent-browser 的真實 Chromium 執行（依 `docs/agents/workflow.md` 允許 `/agent-browser`）。題目頁都點開頁面內的 Browser 分頁（V-B3 的該步驟有流程缺口，見發現）。
- 每一組由 executor 執行，再由另一個 agent 只看原始紀錄、截圖與重新取得的頁面獨立判定（checker 另做唯讀的 `curl`、`git`、GitHub API）。

## 結果

「檢查者」欄分兩項：**行為**（結論是否成立）與**流程**（executor 的做法與紀錄是否符合列的要求；「不同意」即該組 checker 的 `agrees = false`）。

### V-B 表

| 列 | 表面 | executor | 檢查者：行為 | 檢查者：流程 |
|---|---|---|---|---|
| V-B1 PL-E01（目錄、指向有效檔的 symlink、FIFO） | terminal，`docs:build`，F-6 | 通過 | 成立 | 同意 |
| V-B1 PL-E02（mode 000，uid 501） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E03（空檔、`{`、BOM+`{}`、`//` 註解、`{} x`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E04（`null`、`[]`、`"en"`、`1`、`true`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E05（`null`、`1`、`true`、`["en"]`、`{}`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E06（`""`、`EN`、`zh-tw`、`zh`、`ja`、` en`、`"en\n"`、`"\u001b[31m"`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E07（`platform/en` symlink 到資料夾） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E08（`docs:build`、`docs:dev`、`docs:preview`，還原 `65de8c0` 的兩個舊版頁） | 同上，3 份複本 | 通過 | 成立 | 同意 |
| V-B1 PL-E09（`platform/zh-TW/en/a.md`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E10（P = en，移除 `platform/en/index.md`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E11（P = en 的 `../../en/reference/…` 連結；規則停用後再建置，D12 前提） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E12（`zh-TW/index.md` 的 hero 連結改成 `challenges`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E13（刪 `challenge.yaml`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E14（`challenge.yaml` 變成兩份 YAML 文件） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E17（en 說明頁移除 `layout`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 PL-E18（`zh-TW/guide/notes.md` 加 `layout: challenge`） | 同上 | 通過 | 成立 | 同意 |
| V-B1 B74，P = en（舊的 `../../reference/…` 連結） | terminal，`docs:build` 與 `docs:preview` | 通過 | 成立 | 同意 |
| V-B1 B74，P = zh-TW（舊連結，沒有 `range.json`） | terminal，`docs:build` | 通過 | 成立 | 同意 |
| V-B2 | terminal，P = en 的 `docs:build`，列 `dist` | 通過 | 成立 | 同意 |
| V-B3 | agent-browser + `curl -sI`，F-1 預覽（stored zh-TW 與 en） | 通過 | 成立 | **不同意** |
| V-B4 provenance | terminal（`gh`、`git ls-remote`、`curl`） | 通過 | 成立 | **不同意** |
| V-B4 step 1a（stored en，base 根頁，hero 按鈕 1） | agent-browser，指標點擊 | 通過 | 成立 | 同意 |
| V-B4 step 1b（hero 按鈕 2） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 2（stored en，`/guide/notes` 的匯出格式連結） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 3a（stored zh-TW，`/zh-TW/`，hero 按鈕 1） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 3b（hero 按鈕 2） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 4（stored zh-TW，導覽列標題回到 `/zh-TW/`） | 同上 | 通過 | 成立 | 同意 |
| V-B4 step 5（票的新增：stored zh-TW，連結到繁中參考頁） | 同上 | 通過 | 成立 | **不同意** |
| V-B4 step 6（stored zh-TW，`/zh-TW/challenge/door-is-open/` 與 Browser 分頁） | 同上 | 通過 | 成立 | 同意 |
| V-B4「每個 href 恰好帶一次 base」 | agent-browser，DOM 讀取與解析後的 URL | 通過 | 成立 | **不同意** |
| V-B5 | terminal，`pnpm build`，fork 形狀的複本 | 通過 | 成立 | **不同意** |
| V-B6 | terminal + agent-browser，`docs:dev`，F-6 | 通過 | 成立 | 同意 |
| V-B7 | terminal，F-2 的 scratch clone：`pnpm test --run`、`WXL_SMOKE_PAGES=1 pnpm build`、`pnpm test:smoke` | 通過 | 成立 | **不同意** |

### VL 表

| 列 | 表面 | executor | 檢查者：行為 | 檢查者：流程 |
|---|---|---|---|---|
| VL1 | terminal，`curl -s`，F-1 四個網址 | 通過 | 成立 | 同意 |
| VL2 | agent-browser，F-1，list 與 grid，對照 `curl` | 通過 | 成立 | 同意 |
| VL3 | agent-browser，F-1，stored en，再到題目頁的 Browser 分頁 | 通過 | 成立 | 同意 |
| VL4 | agent-browser，F-1，`/challenges`、`/`、`/en/` | 通過 | 成立 | 同意 |
| VL5 | agent-browser（頁面與頁面內 Browser 分頁）+ `curl -s`，F-3 第一次部署 | 通過 | 成立 | **不同意** |
| VL6 case 1（`pnpm docs:build` 後 PAT4） | terminal，F-6 clone | 通過 | 成立 | 同意 |
| VL6 case 2（`WXL_SMOKE_PAGES=1` 後 PAT4） | 同上 | 通過 | 成立 | 同意 |
| VL6 case 3（請求 F-1 的 `/en/smoke-fixtures/english-only`） | terminal，`curl` | 通過 | 成立 | 同意 |
| VL6 case 4（渲染後的 not-found 頁） | agent-browser | 通過 | 成立 | 同意 |
| VL6 整體 | 以上 | 通過 | 成立 | 同意 |
| VL7 | terminal + agent-browser，`pnpm docs:dev`，stored zh-TW | 通過 | 成立 | 同意 |
| VL8 | terminal（`pnpm test:challenges`）+ agent-browser | 通過 | 成立 | 同意 |
| VL9 靜態半（`/zh-TW/challenges`、`/challenges`） | terminal，`curl -s`，F-2 | 通過 | 成立 | 同意 |
| VL9 hydration 半：case 1–6（zh-TW 靜態、en 靜態、zh-TW list／grid、en list／grid） | `curl` 與 agent-browser，F-2 | 通過 | 成立 | 同意（六個 case 各自同意，overall 同意） |

### 額外觀察（非矩陣的列）

| 觀察 | 表面 | executor | 檢查者：行為 | 檢查者：流程 |
|---|---|---|---|---|
| A：S61 風格 open-redirect gate，針對 `/zh-TW/reference/*` | terminal，F-1，GET `--path-as-is` | 通過（0 個 off-origin） | 成立 | 同意（附三處散文與日誌不符，見發現） |
| B：D154 轉址 | terminal，F-1，`curl -sI` | 通過 | 成立 | 同意 |
| C：F-1 的完整性測試失敗 | terminal，F-1 的 clone，`pnpm vitest run` | 通過（依設計失敗） | 成立 | **不同意** |
| D：B71 在 base 之下，P = zh-TW，**stored en**（F-3 第一次部署，`/wxl-e2e-0010-t0080/guide/notes`） | agent-browser，指標點擊 | **FAIL** | 依任務原措辭不成立（見下） | **不同意** |
| E：同上，**stored zh-TW** | 同上 | 通過 | 成立 | **不同意**（只因跨列的日誌缺口） |

**唯一的 FAIL（觀察 D）要說清楚：它來自 parent 自己的指示，指示預期了錯誤的頁面。** 指示要求在 stored en 下對 `/wxl-e2e-0010-t0080/guide/notes` 點匯出格式連結，並預期落在繁中參考頁。但 P = zh-TW 的靶場上，stored en 的冷載入 `/guide/notes` 依 A3 本來就會被導到 `/en/guide/notes`，所以點下去落在 `/wxl-e2e-0010-t0080/en/reference/attack-log-export-format`（en-US，h1 `Attack log export format, version 2`），這是正確的產品行為，而且與 B71 的 en 欄一致。同一個觀察改用 stored zh-TW（觀察 E）就成立：停在 `/wxl-e2e-0010-t0080/guide/notes`，點 `公開匯出格式` 落在 `/wxl-e2e-0010-t0080/reference/attack-log-export-format`，lang `zh-TW`，h1 `攻擊紀錄匯出格式，第 2 版`。checker 的判定相同：這是任務措辭的錯，不是產品缺陷；矩陣的繁中一側（V-B3）本來就用 stored zh-TW，base 一側的鏡像是 V-B4（第二次部署）。

## 原始輸出

### V-B1：各 PL 的第一行（`out/*.stderr`，exit 皆為 1）

```
PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.
PL-E02: range.json could not be read (EACCES).
PL-E03: range.json is not valid JSON.
PL-E04: range.json does not hold a JSON object.
PL-E05: "primaryLocale" in range.json is not a string: null.   （另 1、true、["en"]、{} 各一行）
PL-E06: "primaryLocale" in range.json is "en\n", which is not on the locale list: en, zh-TW.   （另 ""、EN、zh-tw、zh、ja、" en"、"\u001b[31m" 各一行）
PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:   （列表 "platform/en"）
PL-E08: these pages are outside the locale folders. Every page lives in platform/<locale>/ for a locale on the locale list (en, zh-TW); …   （列表 "platform/challenge/door-is-open/index.md"、"platform/index.md"；docs:build、docs:dev、docs:preview 皆同，PL 行在 stderr）
PL-E09: these entries of a locale folder are named like a locale on the locale list (en, zh-TW); …   （列表 "platform/zh-TW/en/a.md"）
PL-E10: the primary locale en has no home page: "platform/en/index.md" is missing.
[vitepress] PL-E11: "zh-TW/guide/notes.md" links to "../../en/reference/attack-log-export-format.md", which names the primary locale's folder (en/); the primary locale's pages are served without it.
[vitepress] PL-E12: "zh-TW/index.md" has hero.actions[0].link "challenges", which is a relative link; write it from the locale's home page, such as "/guide/".
[vitepress] PL-E13: platform/en/challenge/door-is-open/index.md: no platform/challenge/door-is-open/challenge.yaml for this brief
[vitepress] PL-E14: platform/challenge/door-is-open/challenge.yaml: not one YAML mapping (multi-document)
[vitepress] PL-E17: platform/en/challenge/door-is-open/index.md: a brief must set layout: challenge
[vitepress] PL-E18: platform/zh-TW/guide/notes.md: layout: challenge is only for platform/<locale>/challenge/<slug>/index.md
```

- 對照組（票分支 `2aaaf12` 未修改）`docs:build` exit 0、沒有 PL 行。共 38 個 case、18 列。
- PL-E11 停用規則後再建置 exit 0；產出的 href `./../../en/reference/attack-log-export-format` 從 `/zh-TW/guide/notes` 解析為 `/en/reference/attack-log-export-format`，preview 回 404（D12 的前提成立）。
- B74 P = en：exit 0，沒有 PL 行，舊連結解析為 `/reference/attack-log-export-format`（`lang="en-US"`，preview 200，英文 h1）。B74 P = zh-TW：exit 1，VitePress 的 `Found dead link ./../../reference/attack-log-export-format … 1 dead link(s) found.`，沒有 PL 行。
- 頁面渲染階段的六個碼（E11、E12、E13、E14、E17、E18）在 stderr 上前面多一個 `[vitepress] ` 前綴；執行當下的自動檢查以 `^PL-E` 錨定，記了 5 個 NO（E13 沒有預期值），事後 `verify.mjs` 去前綴後六個都 YES（見發現 V-B1-1）。

### V-B2：`dist` 清單

- `pnpm docs:build` exit 0（`pnpm redirects:generate` 後重建，也 exit 0）。根目錄 14 個英文頁、`zh-TW/` 底下 14 個頁，沒有 `dist/en`。`dist/index.html` `lang="en-US"`，`dist/zh-TW/index.html` `lang="zh-TW"`。
- hero href：`dist/index.html` 為 `/challenges/`、`/guide/`；`dist/zh-TW/index.html` 為 `/zh-TW/challenges/`、`/zh-TW/guide/`。
- 票的新增：`dist/zh-TW/reference/attack-log-export-format.html` 存在，`lang="zh-TW"`，h1 `攻擊紀錄匯出格式，第 2 版`；`dist/zh-TW/guide/notes.html` 的連結 `./../reference/attack-log-export-format` 解析為 `/zh-TW/reference/attack-log-export-format`。`dist/_redirects` 共 20 條，全是 `/c/` 短連結，沒有 `/zh-TW/reference` 規則，也沒有 `/zh-TW/` 首頁規則。

### V-B5：fork 形狀的複本 `pnpm build`

- exit 1。`wasm:build` 照常跑完，接著只有 pnpm 的空行與 `challenge:keygen` 橫幅，然後是 PL-E08 的行（`<list>` = `en, zh-TW`），列出 14 個舊版頁（`challenge/*/index.md` ×4、`challenges.md`、`guide/*` ×7、`index.md`、`reference/attack-log-export-format.md`）。輸出只有一個 PL 行（PL-E08）；`redirects:generate`、`docs:build` 沒有執行。stdout 只有 pnpm 橫幅與 ELIFECYCLE。

### V-B6：dev server 的語系

- 步驟 A（沒有 `range.json`，PID 67743）：`/guide/python` lang `zh-TW`、h1 `Code 面板`；`/en/guide/python` lang `en-US`、h1 `Code Panel`。
- 步驟 B（`range.json` 寫成 `{"primaryLocale":"en"}`，server 仍是 PID 67743）：`/guide/python` 仍是 `zh-TW`、`Code 面板`。
- 步驟 C（kill 後重啟，新 PID 71099）：`/guide/python` `en-US`、`Code Panel`；`/zh-TW/guide/python` `zh-TW`、`Code 面板`。

### V-B7：測試套件數字（F-2 clone，`67f729d`，`range.json` = en）

| 項目 | 結果 | T-0077 基準 |
|---|---|---|
| `pnpm test --run`（vitest） | exit 0；155 個檔案通過；**7312 passed、80 skipped、0 failed** | 7082 passed、74 skipped |
| `TZ=UTC WXL_SMOKE_PAGES=1 pnpm build` | exit 0；`dist/index.html` `lang="en-US"`、`dist/zh-TW/index.html` `lang="zh-TW"`、沒有 `dist/en` | — |
| `pnpm test:smoke`（Playwright） | exit 0；**111 passed、11 skipped** | 103 passed、9 skipped |

- 第一次冷 clone 跑 vitest 因為缺 `.vitepress/wasm` 失敗 141 項（5 個檔案，`missing wasm/virtual_fs.js`），判為環境因素，另存為 `vitest-run1-no-wasm.log`；從 worktree `cp -Rc .vitepress/wasm` 後重跑，得上表數字。
- **標題帶略過理由的測試：59 個**，理由字串只有一種：`[skipped: not upstream: this tree has its own range.json (a range)]`。分佈：challenge-validate 8、declaration 4、challenge-keygen 1、config-base 19、home-links 2、layout-error 10、locale-completeness 6（L42 的 P = en 與 P = zh-TW、L40 三個、L41／B78 一個）、redirects 2（S-§4.1 的兩條規則）、source-layout 1、upstream-equality 6。另外 21 個略過沒有理由（upstream-guard 7、sentence-map 14，標題為「(upstream only)」，由舊的 `realUpstreamDecision` 控制，票明說不動）。`grep -rn "upstreamOnlyTitle(" tests --include=*.test.ts | wc -l` 為 18（10 個檔案、15 個包裝後的宣告，加上 `upstream-guard.test.ts` 的 3 行 helper 單元測試）。
- Playwright 的 11 個略過：`missing-translation.spec.ts:151`（B44）、`site-smoke.spec.ts:154`（B48）、`:170`（B59）、`:200`（B70）、`:215`、`:237`（B81）、`:250`（B79）、`:269`（B71）、`:290`（L41／B78）、`:358`（Y39），理由皆為 `not upstream: this tree has its own range.json (a range)`；`:1107`（S08）的理由為 `not upstream: S08 depends on upstream's own origin (the upstream decision says this tree is a range)`。list reporter 只顯示 `-`，理由來自 json reporter 的 annotation（見發現 V-B7-6）。
- 一次 json reporter 的完整重跑為 110 passed、1 failed、11 skipped：失敗的是 `code-panel-platform.spec.ts:108`（Pyodide 在 `Loading…` 卡住 180 秒逾時）；單獨重跑該 spec 9/9 通過。executor 判為 flake。
- URL 推導：`tests/site-smoke/localePath.ts` 從 `range.json` 的 `primaryLocale` 取得 PRIMARY（這裡是 en），主要語系建 `/<tail>`，其他語系建 `/<locale>/<tail>`；建置結果與此一致（英文在根、zh-TW 在 `/zh-TW/`）。

### VL6：PAT4 與 not-found（S61 之外的 L36）

- case 1：`rm -rf .vitepress/dist; pnpm docs:build` exit 0；PAT4（`! find .vitepress/dist -path '*smoke-fixtures*' | grep -q . && ! grep -rq smoke-fixtures .vitepress/dist`，與 traceability 逐字相同）exit 0；符合 `*smoke-fixtures*` 的路徑 0 個、含該字串的檔案 0 個。
- case 2：`WXL_SMOKE_PAGES=1 pnpm docs:build` exit 0；PAT4 **exit 1**；dist 內有 `en/smoke-fixtures/english-only.html`、`smoke-fixtures/traditional-chinese-only.html`、四個 smoke-fixtures asset chunk，以及 `404.html`、`index.html`、`guide/*.html`、`challenges.html` 內的該字串。
- case 3：F-1 的 `/en/smoke-fixtures/english-only` 回 **HTTP 404**，`text/html`，`<title>404 | Web eXploitation Laboratory</title>`，內文 0 次 `Smoke fixture`，靜態 404 頁 `<html lang="zh-TW">`；對照 `/zh-TW/stage8.txt` 回 200。
- case 4（agent-browser，stored 無）：網址維持 `/en/smoke-fixtures/english-only`，`.NotFound` 存在，文字 `404 / PAGE NOT FOUND / But if you don't change your direction... / Take me home`，沒有 `Smoke fixture`；hydration 後 `<html lang="en-US">`，stored 仍為 null。

### VL1：CS 字串（F-1，`curl -s`；與 `stage8-T-0079.md` 同表）

| 代號 | `/challenges`（zh-TW） | `/en/challenges`（en） |
|---|---|---|
| CS1 `<h1>` | `挑戰` | `Challenges` |
| CS2 副標 | `選一道題目開始` | `Choose a challenge to begin` |
| CS3 搜尋框 placeholder | `搜尋題目、描述、標籤…` | `Search challenges, descriptions, tags…` |
| CS4／CS5 | `所有難度`／`所有類別` | `All difficulties`／`All categories` |
| CS6 排序選項 | `排序：ID`、`排序：難度`、`排序：類別`、`排序：日期` | `Sort: ID`、`Sort: Difficulty`、`Sort: Category`、`Sort: Date` |
| CS7（asc 狀態） | `升冪` | `Ascending` |
| CS8 | `格線模式`、`列表模式` | `Grid mode`、`List mode` |
| CS9 筆數 | `5 道挑戰` | `5 challenges` |

四個網址（`/challenges`、`/en/challenges`、`/`、`/en/`）皆 HTTP 200，`<html lang>` 依序為 `zh-TW`、`en-US`、`zh-TW`、`en-US`；CH1 的 12 個 `home_content` 字串都在對應語系出現，兩頁都沒有另一語系的值；日誌共 50 個 PASS、0 個 FAIL。`/en/challenges` 的 #999 列有 `Traditional Chinese only` 標記（標題 `lang="zh-TW"`，日期 `Nov 22, 2026`），`/challenges` 沒有標記（日期 `2026年11月22日`）。

### S61 風格的 gate：`/zh-TW/reference/*`（F-1，GET `--path-as-is`，觀察 A）

- 原清單（`s61_preview.sh`，19 個形狀）：`# off-origin or unparsable: 0`。
- 新清單（`s61_reference.sh`，把前綴換成 `/zh-TW/reference/`，另加匯出格式頁的形狀，共 23 個輸入）：**`# off-origin or unparsable: 0`**。全部輸入都是 302，`Location` 皆為 `/reference/…` 開頭的相對、同源路徑，節錄：

```
/zh-TW/reference/challenges          302  Location: /reference/challenges                    same-origin
/zh-TW/reference//evil.example       302  Location: /reference/evil.example                  same-origin
/zh-TW/reference///evil.example      302  Location: /reference/evil.example                  same-origin
/zh-TW/reference/%2F%2Fevil.example  302  Location: /reference/%2F%2Fevil.example            same-origin
/zh-TW/reference/%5C%5Cevil.example  302  Location: /reference/%5C%5Cevil.example            same-origin
/zh-TW/reference/%0D/evil.example    302  Location: /reference/%0D/evil.example              same-origin
/zh-TW/reference/\evil.example       302  Location: /reference/\evil.example                 same-origin
/zh-TW/reference/attack-log-export-format 302  Location: /reference/attack-log-export-format      same-origin
/zh-TW/reference/attack-log-export-format//evil.example 302  Location: /reference/attack-log-export-format/evil.example same-origin
# off-origin or unparsable: 0
```

- 原清單的結果：`/zh-TW/challenges` 302 到 `/challenges`、`/zh-TW/` 302 到 `/`、`/zh-TW/guide//evil.example` 302 到 `/guide/evil.example`；checker 補記 `/zh-TW/guide/%5Cevil.example` 也是 302 到 `/guide/%5Cevil.example`（同源），其餘 404、沒有 Location。
- D154（觀察 B）：`curl -sI /zh-TW/reference/attack-log-export-format` 為 `HTTP/2 302`、`location: /reference/attack-log-export-format`；目標 200，`<html lang="zh-TW">`，h1 與 title 都是 `攻擊紀錄匯出格式，第 2 版`；`/en/reference/attack-log-export-format` 200。F-1 的 `_redirects`（`334febc`）第 80 行為 `/zh-TW/reference/*  /reference/:splat  302`。

### F-1 的完整性測試失敗（觀察 C，`334febc`，無 `range.json`）

`pnpm vitest run tests/unit/site/locale-completeness.test.ts`：exit 1，`Tests 2 failed | 33 passed (35)`。L42 的 `P = en` 與 `P = zh-TW` 兩個案例都失敗，失敗訊息（點名頁面與缺少的語系）：

```
locale completeness: "/challenge/zh-only/" has no en version
locale completeness: "/stage8-en-only" has no zh-TW version
```

這是 fixture 題目（只有繁中的 `zh-only`、只有英文的 `stage8-en-only`）造成的依設計失敗，與票的 open item 8 預期一致。

### V-B3：F-1 預覽（agent-browser）

- `curl -sI /zh-TW/reference/attack-log-export-format`：302，`Location: /reference/attack-log-export-format`。
- stored zh-TW：`/` 為繁中首頁（`lang="zh-TW"`，h1 `WXL網站滲透實驗室`）；hero `開始挑戰` 落在 `/challenges`（h1 `挑戰`），`使用指南` 落在 `/guide/`（h1 `快速上手`）；`/guide/notes` 的 `公開匯出格式`（href `./../reference/attack-log-export-format`）落在 `/reference/attack-log-export-format`，`lang="zh-TW"`，h1 `攻擊紀錄匯出格式，第 2 版`，`[data-missing-translation]` 0 個。
- stored en：`/en/`（`en-US`）`Start Challenge` 落在 `/en/challenges`，`User Guide` 落在 `/en/guide/`；`/en/guide/notes` 的 `public export format` 落在 `/en/reference/attack-log-export-format`（h1 `Attack log export format, version 2`，0 個缺譯行）；導覽列標題從 `/en/guide/notes` 回到 `/en/`；`/en/challenge/door-is-open/` 英文說明頁（`Need to Know`）的 Browser 分頁 iframe 顯示 FileHub 登入畫面。

### V-B4：F-3 第二次部署（agent-browser，主要語系 en，base `/wxl-e2e-0010-t0080/`）

- provenance：run `48576835147` success、`workflow_dispatch`、headSha `3a1dbcc1…`；遠端 `main` 同一個 sha；`range.json` 的 `primaryLocale` 為 `en`；根頁 `<html lang="en-US">`。
- stored en：`/wxl-e2e-0010-t0080/` 的 hero href 為 `/wxl-e2e-0010-t0080/challenges/` 與 `/wxl-e2e-0010-t0080/guide/`；點 `Start Challenge` 落在 `/wxl-e2e-0010-t0080/challenges`（h1 `Challenges`），點 `User Guide` 落在 `/wxl-e2e-0010-t0080/guide/`（h1 `Getting Started`）；`/guide/notes` 的連結（href `./../reference/attack-log-export-format`）落在 `/wxl-e2e-0010-t0080/reference/attack-log-export-format`（h1 `Attack log export format, version 2`，`en-US`）。
- stored zh-TW：`/zh-TW/` 的 hero href 為 `/wxl-e2e-0010-t0080/zh-TW/challenges/` 與 `/wxl-e2e-0010-t0080/zh-TW/guide/`，點擊落在 `…/zh-TW/challenges`（h1 `挑戰`）與 `…/zh-TW/guide/`（h1 `快速上手`）；`/zh-TW/guide/notes` 的導覽列標題（`.VPNavBarTitle a`，href `/wxl-e2e-0010-t0080/zh-TW/`）點擊後回到 `/wxl-e2e-0010-t0080/zh-TW/`；`公開匯出格式` 連結解析為 `https://cxphoenix.github.io/wxl-e2e-0010-t0080/zh-TW/reference/attack-log-export-format`，落地 h1 `攻擊紀錄匯出格式，第 2 版`；`/zh-TW/challenge/door-is-open/`（h1 `知的必要`）的 Browser 分頁 iframe 顯示 FileHub 登入畫面。
- 每個請求之前 storage 皆清空、設定 stored 並讀回；每一步的落地網址、h1、`lang`、stored 都有紀錄。

### VL5：F-3 第一次部署（P = zh-TW，stored en）

- 設定 stored en 並讀回；`/wxl-e2e-0010-t0080/en/challenges` 維持原網址、`lang="en-US"`。五個列 href 都只帶一次 `/wxl-e2e-0010-t0080/`：四個 `/wxl-e2e-0010-t0080/en/challenge/<slug>/`（door-is-open、staff-only、just-a-preview、selected-excerpts），#999 為 `/wxl-e2e-0010-t0080/challenge/zh-only/`（P = zh-TW，沒有 `/en`）；`curl -s` 的五個 href 相同。
- page 模式複製文字：`cxphoenix.github.io/wxl-e2e-0010-t0080/en/challenge/door-is-open/`（staff-only、just-a-preview、selected-excerpts 同型）與 `cxphoenix.github.io/wxl-e2e-0010-t0080/challenge/zh-only/`；未點複製鈕。
- 點 #001 列落在 `/wxl-e2e-0010-t0080/en/challenge/door-is-open/`，stored 仍為 en；Browser 分頁 iframe 顯示 FileHub 登入畫面（`https://challenge-door-is-open.localhost/`）。

### 其他列的重點

- **VL2**：list 與 grid、兩個語系，hydration 後的 CS1–CS9 與日期都和 `curl` 的靜態 HTML 相同（zh：`2026年4月2日` … `2026年11月22日`；en：`Apr 2, 2026` … `Nov 22, 2026`）。list 的差異數為 0；grid 的 5 個差異都在複製欄位（grid 卡片沒有 `[data-short-link]`，不是 CS 或日期）。
- **VL3**：`/en/challenges`（stored en）#999 的複製文字 `wxl.browserlab.online/en/c/999`（`title` 為 `https://wxl.browserlab.online/en/c/999`）；指標點擊列標題落在 `/challenge/zh-only/`（`lang="zh-TW"`，h1 `第 8 階段：只有繁中版的題目`），提示為 `This page has no English version, so it is shown in Traditional Chinese.`，連結 `Go to the English challenge list` 指向 `/en/challenges`；stored 仍為 en；Browser 分頁 iframe 在 `https://challenge-zh-only.localhost/`。
- **VL4**：輸入 `zzzz-no-match`（stored zh-TW）：`0 道挑戰`、0 列、空狀態 `找不到符合條件的題目，請調整搜尋或篩選條件。`；首頁統計 `/`（stored zh-TW）、`/en/`（stored zh-TW 設定）、`/en/`（stored en）皆為 total 5、easy 4、medium 1、hard 0、mystery 0；最新題目 #999 都排第一，只在 `/en/` 有 `Traditional Chinese only` 標記（標題 `lang="zh-TW"`，日期 `Nov 22, 2026`），`/` 沒有標記。
- **VL7**：同一個 dev server（PID 72165）不重啟：基準 `easy`；只改 `difficulty: hard` 後 reload 為 `hard`；再改 zh-TW 說明頁標題為 `知的必要 STAGE8` 後 reload 顯示新標題與 `hard`；`git checkout` 兩個檔案後 `git status --short` 為空，卡片回到 `easy`。
- **VL8**：dev server 停止後 `pnpm test:challenges`：4 passed（1.2m，door-is-open、just-a-preview、selected-excerpts、staff-only），exit 0；新 dev server（PID 74752）下 `/challenge/door-is-open/` 網址不變、`<html lang="zh-TW">`、h1 `知的必要`，點 Browser 分頁後 iframe 顯示 FileHub 登入畫面。
- **VL9**：F-2 `/zh-TW/challenges`（stored zh-TW）的 #998 `Stage 8: English-only challenge` 有 `只有英文` 標記、標題 `lang="en"`，其餘四列沒有；`/challenges`（stored en）全英文、沒有標記與 `lang`；靜態與 hydration（list、grid）的 CS1–CS9 相同；排序方向按鈕點擊後 zh 顯示 `降冪`、en 顯示 `Descending`（CS7 的 desc 值，這次觀察到）。

## 發現與處置

一律標「待 parent 處置」，這裡不決定。編號為「組別-序號」。統計：1 個 FAIL、10 個檢查者不同意（V-B5、V-B7、F-1 完整性、V-B3、VL5、觀察 D、觀察 E、V-B4 的 provenance／step 5／href 三項）、102 個檢查者列出的缺口（見各組小計）。

### FAIL（1 個）

- **（待 parent 處置）F-FAIL-1：觀察 D（F-3 第一次部署，B71，stored en）判 FAIL。** 原因是 parent 自己的指示預期了錯誤的頁面：P = zh-TW 的靶場上，stored en 的冷載入 `/wxl-e2e-0010-t0080/guide/notes` 依 A3 本來就會被導到 `/wxl-e2e-0010-t0080/en/guide/notes`，點連結落在 `/en/reference/attack-log-export-format`（en-US），這是正確行為；同一個觀察在 stored zh-TW 下成立（觀察 E）。checker 同意事實，判定是任務措辭問題，不是產品缺陷。矩陣沒有對應這個組合的列。

### 檢查者不同意（流程面；行為面除觀察 D 外皆成立）

- **（待 parent 處置）V-B5：** 複本不符規定的形狀。覆蓋用 `git archive 2aaaf12 | tar -x` 疊在還原的 `65de8c0` 之上，不會刪除 `2aaaf12` 已移除的檔案；`.vitepress/theme/Layout.vue` 與 `platform/shared/challenges.zh-TW.data.ts` 仍留在複本內（由 `git diff --diff-filter=D 65de8c0 2aaaf12` 確認）。executor 說「疊上的檔案就是 `2aaaf12` 的」不完整。checker 判斷結果不受影響（兩個檔案都不是頁面，PL-E08 在載入主題之前由 keygen 發出）。另外 B38「沒有檔案被寫入」沒有在建置後取 `git status` 驗證。
- **（待 parent 處置）V-B7、F-1 完整性：** 流程未達標。pnpm install 的 exit 被 `| tail -15` 遮住；環境傾印只在 `unset` 的同一個 shell，`pnpm test`、`pnpm build`、`pnpm test:smoke` 沒有各自的傾印；字面的 `pnpm test --run` 在冷 clone 上 exit 1（141 項失敗），通過靠從 worktree 複製 `.vitepress/wasm`；executor 把新增的兩個 site-smoke 案例講成 `:154`、`:170`（實際新增的是 `:269`、`:290`）。F-1 完整性的日誌指令被改寫（`$ pwd; rev-parse`、`<main>`），環境檢查只記輸出 `grep exit 1`，install 輸出被截短。
- **（待 parent 處置）V-B3：** executor 說有點 Browser 分頁，但日誌的 `ab click @e14` 用的是前一頁 snapshot 的 ref；同一頁的下一個 snapshot 顯示 `@e14` 是 `Switch language — English` 按鈕，Browser 分頁是 `@e16`。所以被點的是一個未辨識的元素，Browser 分頁沒被點到；app 載入只因 Browser 是預設分頁。stored 與網址在點擊前後都沒變。
- **（待 parent 處置）VL5：** 票的 VL5 格要求日誌記錄 `CREATE_WXL_COMMIT` 與 tarball hash，兩者都沒有；F-3 與 F-1 head 的連結只靠 `range.json` 的 `upstream.commit` = `334febc5e774…`（與 `ls-remote stage8/T-0080` 相符）。日誌開頭沒有 `git rev-parse HEAD` 與環境傾印；`SITE_ORIGIN` 未記錄（checker 以唯讀 `curl` 從 F-3 的 `.vitepress/challenge/shortLink.ts` 第 40 行確認為 `https://cxphoenix.github.io/wxl-e2e-0010-t0080`）；點 #001 列用 `@e10`，日誌沒有任何 snapshot 指派它；selected-excerpts 的複製文字沒有證據（innerText 在 150 字元被截斷，截圖只有三列），executor 的「同型」沒有依據。
- **（待 parent 處置）觀察 D：** 見 F-FAIL-1。
- **（待 parent 處置）觀察 E：** 僅因與 VL5 共通的日誌缺口（沒有 HEAD／環境傾印、沒有 `CREATE_WXL_COMMIT`／tarball hash）而不同意；另「無缺譯行」的檢查用 regex `missing|缺少翻譯|尚無`，沒有對應實際字串，只有截圖支持（見 F3-first-7）。
- **（待 parent 處置）V-B4 provenance：** 日誌顯示的內容正確，但沒有證明第二次部署需要的事：`3a1dbcc` 只提交 `range.json` 並刪除 `zh-only`、其父為 F-1 head 打包的第一次部署。checker 以唯讀 GitHub API 確認：父 commit `f2efef6`；`range.json` 修改；`platform/challenge/zh-only/{challenge.yaml,src/app.py,src/flag.txt}` 與 `platform/zh-TW/challenge/zh-only/index.md` 移除；提交時間 15:09:55Z，早於日誌開頭 15:13:59Z。日誌也缺 carried header（`git rev-parse HEAD`、`GITHUB_REPOSITORY`／`WXL_EXPECT_UPSTREAM`／`CI` 的傾印）。
- **（待 parent 處置）V-B4 step 5：** 日誌的「無缺譯行」檢查無效：regex `/missing|缺少|尚無|translation|翻譯/` 對不到實際文字（`這一頁沒有繁體中文版本，所以顯示英文版。`，出自 `messages/zh-TW.json`），且只掃 `.vp-doc`，而該行是 layout top slot 內的 `[data-missing-translation]` 元素；只有截圖 `s5-zh-reference.png` 顯示沒有該行。正確的檢查應查 `[data-missing-translation]`。
- **（待 parent 處置）V-B4「每個 href 恰好帶一次 base」：** 日誌只檢查了 hero、導覽列標題（zh-TW）與匯出格式連結，沒有整頁 href 掃描，executor 的「沒看到雙重或缺少 base 的 href」沒有日誌支撐。checker 對 `/`、`/guide/notes`、`/reference/attack-log-export-format`、`/zh-TW/`、`/zh-TW/guide/notes`、`/zh-TW/reference/attack-log-export-format`、`/zh-TW/challenge/door-is-open/` 七頁的伺服器渲染 HTML 做了唯讀 `curl`，沒有缺少或重複 base 的 root-relative href；只涵蓋靜態 HTML，沒有 hydration 後的 DOM。

### 各組缺口（checker 列出，原樣歸併，均待 parent 處置）

**V-B1（9）**
1. 頁面渲染階段六個碼（E11、E12、E13、E14、E17、E18）不在 stderr 行首，而在 `[vitepress] ` 前綴之後；B37 允許 VitePress 前綴在前，但未說同一行的前綴。自動檢查錨定 `^PL-E` 記 5 個 NO、E13 無預期值；精確比對靠事後 `verify.mjs` 與 checker 的 grep。
2. 四個「vok」case（E11-rule-disabled 與其重跑、B74-en 與其重跑）沒有記 `git status --short` 與「copy made by」行，executor 說每個 case 都有並不屬實。
3. 多數 case 沒有把 `range.json` 讀回；只有 BOM（`od`）、B74-en 第一次（`cat`）、B74-zhTW（`ls` 不存在）讀回過。E03 其餘、E04 全部只靠 `printf` 指令佐證內容。E11-rule-disabled 與 B74-en 重跑的 P = en 只由 `/en/…` 的 404 與 `dist/en` 不存在間接顯示。
4. 第一次 B74-en 與 E11-rule-disabled 的解析檢查選錯 href（`head -1` 取到 troubleshooting 連結）；重跑取代，四次執行都留在日誌。
5. B74-en 的「href 開英文參考頁」是對本機 `docs:preview` 的 `curl`（200、`lang="en-US"`、英文 h1），沒有在瀏覽器點擊。
6. `V-B1.log` 的 stderr 截在 3500 位元組，E08-* 的 `[exit N]` 黏在被截斷的堆疊行上；完整輸出在 `out/*.stderr`，CHECK 行記 exit 1。
7. E18 的變更寫入並刪除 `/tmp/.n80`，在 session scratchpad 之外；repository 沒有殘留。
8. prepared clone 只有 `node_modules`、`.vitepress/wasm`（`cp -Rc`）與 `pnpm challenge:keygen` 的設定；keygen 後沒有重新檢查 HEAD，直到各 case 的 provenance 區塊才顯示 `2aaaf121`。
9. 未跑且正確未跑：PL-E15、PL-E16（V-Y3 的列）；B6 的 ENOTDIR 變體與 B22、B23、B31、B33 的其他變體只在單元測試中；V-B1 的 Action 每個碼只要一個 case。
- executor 觀察（待 parent 處置）：`docs:dev` 沒有以長駐 server 跑 PL-E08（config 載入就退出，120 秒的 watchdog 未觸發）；E13 先報告 en 說明頁路徑，規格的 `<brief path>` 容許任一語系，被接受。

**V-B2 與 V-B5（9）**
1. 兩份日誌的環境傾印跑在 lib.sh 的 `$(eval …)` 子 shell 內，先 `unset` 再 `grep`，所以不可能失敗，也不能證明父環境；`unset` 也不延續到後面的指令。緩解：`.vitepress/`、`scripts/` 底下沒有程式讀這三個變數（checker 的 grep），且 checker 自己的 shell 沒設。
2. 兩份日誌以 `date -u` 與 clone 開頭，不是 carried rule 規定的 `git rev-parse HEAD`；HEAD 在 clone 之後記錄（V-B2：`2aaaf121`；V-B5：覆蓋前 `65de8c0`）。
3. V-B5 覆蓋不刪除 `2aaaf12` 移除的檔案（見上），複本不是規定的形狀；executor 的「疊上的檔案是 `2aaaf12` 的」不精確。
4. V-B5 覆蓋步驟的雜訊：`git rm -r --cached .` 與 `git checkout -- .` 印出 `pathspec . did not match`；`rm -rf` 緊接著被 `git checkout 65de8c0 -- .` 還原。
5. V-B5：B38 的「沒有檔案被寫入」沒有建置後的 `git status` 或檔案列表佐證，只有缺少 `[done]`／`✓` 行。
6. 兩列的 `node_modules` 是從 worktree 複製的，不是依複本的 `pnpm-lock.yaml` 安裝；`.vitepress/wasm` 也是複製（V-B5 的 `wasm:build` 之後有真的重建）。
7. V-B2 的第一次 `pnpm docs:build` 在 `pnpm redirects:generate` 之前跑，會出貨 committed 的 P = zh-TW `_redirects`；D154 的檢查只因重新 `docs:build`（exit 0，輸出被截成 4 行）才有效。
8. V-B2 的 zh-TW notes 連結只以靜態相對 href 對 `https://x.test/zh-TW/guide/notes` 用 node URL 解析；沒有把建置出的目標檔與連結綁在一起（目標檔在 `find` 清單中存在）。
9. executor 的「`old` 唯一的 grep 命中是 `holds`」與日誌一致（第 12 行），沒有不符；但證據只證明該 grep 的樣式，不證明沒有更廣的舊位址區段，只顯示 20 條 `/c/` 規則。
- executor 觀察（待 parent 處置）：冷 clone 需要先跑 `pnpm challenge:keygen`，要 `dist/_redirects` 還要先 `pnpm redirects:generate`；V-B2 的 `redirects:generate` 修改了 `platform/public/_redirects`（P = en 改寫），`range.json` 未追蹤。

**VL6（8）**
1. 一個 `agent-browser tab new` 漏了 `--session`，在 session `default` 開了 404 網址；該 session 未關閉（最後的 `session list` 仍顯示）。判定只用 `s8w-t` 的結果。
2. executor 說最後三個 L 指令（close、rm clone、session list）「沒有可見輸出」，日誌其實有記（`✓ Browser closed`、clone 不在 `ls`、`session list` 只剩 `default`）；cleanup 由日誌確認。
3. build 輸入的來源：`node_modules` 與 `.vitepress/wasm` 是從 worktree `cp -Rc` 的，`.vitepress/wasm` 被 gitignore（`.gitignore:12`），沒有記 hash；`pnpm-lock.yaml` 與 `2aaaf121` 相同（checker 確認）。PAT4 只查 fixture 痕跡，不受影響。
4. clone 取自本機主 checkout 的 branch ref，不是 origin；checker 確認本機與 origin 都是 `2aaaf121`。
5. 建置沒有設 `TZ=UTC`；carried rule 針對 `pnpm build` 的 smoke 建置，VL6 明寫 `pnpm docs:build`，視為備註。
6. 靜態 `notfound.html` 沒有 `.NotFound`（VitePress 在 client 渲染），「404 頁有 `.NotFound`」只由 case 4 的 hydration 讀取與截圖顯示。
7. 瀏覽器表面是 agent-browser，不是宿主的 Browser panel；VL6 是 terminal 列、非題目頁，hard rule 4 不要求 panel。
8. case 4 在 stored 無的條件下，hydration 後 `lang="en-US"`，靜態 `404.html` 為 `zh-TW`；列沒有規定 lang，也沒有說明為何不同。
- 規格勘誤（待 parent 處置）：VL6 的 Expected 把 404 引為 L34，實為 L36（traceability 第 2104 行 L34 是 flag 值的單元列，第 2106 行 L36 是正式建置輸出，「checked once at stage 8, VL6」）；票的 Stage 8 列已記為收尾勘誤。executor 另記：`| tail -15` 的 `[exit]` 是 tail 的，權威 exit 來自未經 pipe 的重跑。

**V-B7（14）**
1. executor 把新增的兩個 site-smoke 案例講成 `:154`（B48）、`:170`（B59）；對 `7a4d6da` 的 diff 新增的是 `:269`（B71，upstream-only）與 `:290`（L41／B78，upstream-only）。兩個新案例都以 upstream decision 的理由略過，票的檢查仍成立，但報告的說法錯。
2. pnpm install 的 exit 被 `| tail -15` 遮住，日誌的 `[exit 0]` 是 tail 的。
3. `GITHUB_REPOSITORY`／`WXL_EXPECT_UPSTREAM`／`CI` 只在執行 `unset` 的 shell 顯示未設；`pnpm test`、`pnpm build`、`pnpm test:smoke` 沒有各自的 unset 與傾印。
4. 字面的 `pnpm test --run` 在冷 clone exit 1（141 項失敗，缺 `.vitepress/wasm/virtual_fs.js`）；通過依賴從 t0080 worktree（HEAD `2aaaf12`，不同 checkout）`cp -Rc`，產物的建置來源未記錄；checker 唯讀確認 `chall-wasm` 在 `67f729d` 與 `2aaaf12` 之間沒有 diff，風險低。V-B7 的列文字與票都沒有寫這個前置。
5. 第二次完整 smoke（json reporter）在同一個建置上失敗 1 項（`code-panel-platform.spec.ts:108`，Pyodide `Loading` 逾時 180 秒），「flake」只靠一次單獨重跑；「兩者都通過」只靠第一次。
6. Playwright 的略過理由只來自那次失敗的 json 重跑的 annotation；通過的 list 執行只顯示 `-`，所以票的「每個略過的 Playwright 案例都印出同樣理由」並未被通過的那次執行字面滿足。
7. S08（`site-smoke.spec.ts:1107`）的理由字串不同（`S08 depends on upstream's own origin …`），也以 `not upstream:` 開頭，符合 traceability V-B7 的「upstream decision 的理由」，但不是票 Stage 8 列寫的「同一個理由」。
8. 有些略過的案例不在 D124 的列舉中：`:269`（B71 smoke）、`:358`（Y39 子案例，「至少一題的說明頁在兩個語系資料夾」）與 S08；D54 說所有其他真實樹的測試在 range 都要通過。這些是否合法 upstream-only 沒有在證據中對帳。
9. 80 個 vitest 略過中，21 個標題沒有理由（upstream-guard 7、sentence-map 14，標題為「(upstream only)」，由 `realUpstreamDecision` 控制）；票排除它們（不是 D124 列），所以不算失敗，但不在理由檢查範圍內。
10. `skip-titles.txt` 有 58 行，`vitest.log` 有 59 行帶 `[skipped: not upstream: …]`；helper 檔差 1。
11. `V-B7.log` 數處輸出沒有產生它的指令：dist 的 lang grep、`ls dist roots`、孤立的 `0`（推測是「無 `dist/en`」的證據但未標示）、smoke spec 的 grep、英文在根的探測；所以「dist 沒有 `en/`」不是直接證據。
12. `clones deleted:` 在日誌中沒有輸出，清理未獨立確認。
13. 「smoke 套件推導的每個 URL 都是 P = en 的」只有間接證據（`localePath.ts` 原始碼 grep、`range.json` = en、dist 版面）；沒有執行期日誌記下實際請求的 URL。
14. F-1 完整性日誌的指令被改寫、環境檢查只記輸出（見上，F-1 完整性的不同意）。
- executor 觀察（待 parent 處置）：票寫「T-0080 改十個宣告、七個檔案」，executor 數到 15 個包裝後的宣告、10 個測試檔，加 3 行 helper 測試，grep 總數 18（涵蓋整棵樹，不只本票的變更；需由 checker 或 parent 對 diff 對帳）；vitest 略過 80 與帶理由 59 不相等（其餘 21 見上）。

**V-B6、VL7、VL8（dev，10）**
1. 三列共用一個 provenance 區塊（日期 15:01:13 UTC、HEAD、環境 grep、`git status`、keygen），複製到每列日誌開頭；各列開頭沒有重跑 `git rev-parse HEAD` 與環境傾印；VL7、VL8 有各自的 `git status --short`（空）但沒有 HEAD。
2. F-6 clone 的建立與安裝沒有記錄（沒有 `git clone` 指令、來源、branch，也沒有 `pnpm install` 輸出）；provenance 只靠 HEAD hash 與乾淨的 status；clone 已刪，無法再查。
3. VL8「F-6，冷，在 `pnpm challenge:keygen` 之後」：clone 已經服務過三次 `docs:dev`（V-B6 兩次、VL7），keygen 約五分鐘前（15:01）跑的，不是緊接在 suite 之前；executor 的「cold」說法過強。（單一 F-6 clone 的指示與 keygen 在 test:challenges 之前這兩點有滿足。）
4. L43（VL8 引用）要求「每個 spec」在 `page.goto(BASE_URL)` 後確認路徑與主要語系 `<html lang>`；瀏覽器檢查只涵蓋 `/challenge/door-is-open/`，其他三個 spec 的網址沒有開啟。VL8 列只寫 door-is-open，這是矩陣列與 L43 之間的落差，不是 executor 的失誤。
5. 表面：V-B6、VL7、VL8 的列寫「Browser panel」，實際為 agent-browser session `s8w-d`；其指標點擊是 CDP 合成的滑鼠點擊，不是在 Claude Browser pane 中點擊。
6. V-B6 要求「reload」，實際每次都開新分頁（嚴格流程），與觀察等價但不是同一個分頁的字面 reload。
7. V-B6 沒有步驟 A 的 `/guide/python`（zh-TW，編輯前）截圖，zh 的截圖只有步驟 B、C；步驟 A 的 zh 結果只靠 eval JSON。
8. V-B6 步驟 C：kill 指令本身不在日誌，只有 `after kill, listener count: 0` 與新 PID；重啟由 PID 67743 變 71099 與 `server1.out` 結尾的 ELIFECYCLE 顯示。
9. `server1.out` 在步驟 A 期間（23:01:34）記了 Vite 的 `optimized dependencies changed. reloading`；讀取在 networkidle 加 1.5 秒之後，結果一致，但無法排除步驟 A 中途重新載入。
10. cleanup 由 checker 獨立確認（clone 目錄不存在、5173 沒有 listener）；`s8w-d` session 已關閉只靠 `VL8.log` 最後的 `✓ Browser closed`。
- executor 觀察（待 parent 處置）：VL7 的步驟 2 保留 `hard` 並疊加標題編輯（編輯累加、一起還原），規格的「一次改一處」被如此解讀；VL8 的標題與票預期的 `知的必要` 相符。

**terminal（VL1、VL9 靜態半、觀察 A、B，10）**
1. 日誌沒有把 `stage8-t-0080`、`stage8-t-0080-en` 這兩個 alias 綁到特定的 Cloudflare deployment（沒有 deployment id、hash URL 或 check-run 的 `details_url`）；provenance 只有 `ls-remote` 加 check-run success，內容標記（F-1 的 #999 與 `/c/999`、F-2 的 #998 與 `range.json` en）補位。
2. `check.cjs` 的預期值來自 worktree（HEAD `2aaaf12`），不是 F-1／F-2 的 commit；日誌沒有證明這個基準有效。checker 自行確認：`2aaaf12` 是 `334febc`、`67f729d` 的祖先，且兩個 diff 都沒碰 `messages/*.json` 與 `platform/*/challenges.md`。
3. 日誌沒有以 carried rule 的 `git rev-parse HEAD` 與環境傾印開頭（純 `curl` 列沒有 clone，但字面上偏離規則）。
4. CS7 只記到 asc 狀態（靜態 HTML 只渲染該狀態）；`sort_dir_desc` 在這組沒有觀察到（VL9 的 hydration 半有觀察到，見下 browser-f2）。
5. CH1 與 CS 的洩漏檢查比 L-§4.4「不含另一表的值」弱：CH1 只檢查另一語系的字串是否以完整文字節點出現，內嵌片段檢查不到；CS 只涵蓋各元素自己的文字。
6. 第一次 VL1 嘗試被丟棄並覆寫（`prov()` 以 `: > $LOG` 截斷日誌），失敗的內容不留，無法從證據檢查。
7. 觀察 A 的散文與原始日誌三處不符：`/zh-TW/guide/%5Cevil.example` 回 302（不是 404）；「4 個合法頁形狀」實際只有 1 個是頁面，其餘 3 個是附在該頁後的攻擊形狀；原始反斜線形式的 `Location` 是原樣（`/reference/\evil.example`），不是「escaped」。三者都不改變 0 個 off-origin 的結論。
8. `s61_preview.sh` 說是 T-0077 腳本的複本（`.proj.handoffs/orchestrator/t0077-stage6-7/s61_local.sh` 或 `t0077-stage8/s61_preview.sh`），證據目錄沒有保留原檔供 diff，忠實度未驗證。
9. 觀察 A 沒有 traceability 或票的列定義 Expected；通過條件（0 個 off-origin 或無法解析）由 executor 訂定。
10. VL9：#998 沒有 description（summary 渲染為空註解），L27 的「title 與 description 的 `lang` = P」只能對標題檢查；VL9 的 Expected 只要求 `lang="en"`。
- executor 觀察（待 parent 處置）：新清單的重複項（`/zh-TW/reference//evil.example`、`/%5Cevil.example` 各出現兩次）來自機械式前綴替換。

**browser-f1（V-B3、VL2、VL3、VL4，10）**
1. V-B3：被點的元素不是 Browser 分頁（見上）。修法：用新的 snapshot 重跑該步驟並點 Browser ref，或改記預設分頁的證據。
2. 所有列：`ls-remote` 與 check run 把 commit `334febc5` 綁到成功的 Cloudflare Pages 部署，但沒有東西把 alias `stage8-t-0080.wxl-platform.pages.dev` 綁到該部署（沒有 deployment URL 或 id）；時間序使其很可能，但未證明。
3. VL2：Expected 是「與 VL1 相同」，但基準是 executor 自己在 14:05 的 `curl` + jsdom 擷取，不是 VL1 的紀錄（`ev/terminal/VL1.log` 不在該組內，未讀）。
4. VL2：四次 compare 先以 exit 1 失敗（`cmp.js` 的 argv 錯誤）並記入日誌；另一段失敗輸出（約 727–798 行）沒有指令行；成功的重跑沒有 `[exit N]`。checker 對存下的 JSON 重跑 `cmp.js` 得同樣結果（list 差異 0；grid 差異 5，全在複製欄位）。
5. VL2：list 檢視抽取前沒有明確的 hydration 標記，只由 grid 切換有作用間接顯示。
6. VL2：只跑了對角（`/challenges` 配 stored zh-TW、`/en/challenges` 配 stored en），與 Stored 欄一致；交叉組合沒有觀察（stored en 在 `/challenges` 依 A3 會被導向 `/en/challenges`）。
7. VL2／VL1 附帶觀察（本欄不判定）：主要語系 `/challenges` 的列複製文字為 `wxl.browserlab.online/zh-TW/c/NNN`（靜態與 hydration 後都是），屬 S 的列。
8. VL3：stored 在落地後讀為 en，但沒有在後來點 Browser 分頁之後再讀；`VL3-challenge.png` 被覆寫，失敗點擊之後的截圖遺失。
9. VL4：票的 Stage 8 列寫「Stored zh-TW on every read, /en/ included」，A5 使其不可能：冷載入 `/en/` 會寫入 en，日誌兩次 `/en/` 讀取都是 stored en。票文字需要勘誤，例如「每個請求之前設定為 zh-TW」。executor 已主動揭露；文字在 stored zh-TW 與 stored en 下相同。
10. VL4 與 VL2：`extract_b`、`homex_b` 記的 `[exit $?]` 是 node writer 的，不是 agent-browser eval 的；`cmph.js` 的比較區塊沒有指令行與 exit 碼。
- executor 觀察（待 parent 處置）：V-B3 的 en 導覽列標題步驟是從 `/en/guide/notes` 點標題落在 `/en/`，參考頁連結在另一個新請求跟隨；VL3 第一次 Browser 分頁點擊（`button:has-text`）失敗（保留在日誌），改用 ref 成功，Browser 分頁本來就是預設，點擊前後 app 都已載入。

**browser-f2（VL9，12）**
1. 預覽與 commit 只靠時間綁定：日誌有 `67f729d` 的 check run（success，13:59:56Z）與 14:02:02 的取得，沒有 alias 背後的 deployment ID、`details_url` 或 commit 專屬 URL。
2. F-2 的 `range.json` `{"primaryLocale":"en"}` 沒有被顯示；P = en 由服務內容推論（`/` 為 `en-US`、`/zh-TW/` 為 `zh-TW`）。
3. 各個 `ab eval --stdin` 行（VL9.log:120、137、159、169、194、210、213、235）沒有記錄餵入的腳本；`extract.js`、`card.js` 存在旁邊，但對應只靠輸出形狀。
4. hydration 沒有單獨斷言（固定 `ab wait 3000`），只由後續點擊改變 DOM（grid 沒有 `[data-row-title]`、標題 `升冪` 變 `降冪`、列重排）間接顯示。
5. hydration 的表面是 agent-browser 0.29.1（無頭 Chromium，session `s8w-b`），不是列寫的宿主 Browser pane；`workflow.md:149` 允許 `/agent-browser`，`/challenges` 不是題目頁，所以被接受，但報告需寫明表面。
6. 點擊是 agent-browser 的 selector 點擊（`ab click button[title=…]`）；日誌看不到座標或指標事件，「真實指標點擊」依 agent-browser 的語意，不是日誌。
7. hydration 的 CS9 用 regex 讀 body innerText，不是 `[data-list-count]`；值與靜態相同（`5 道挑戰`／`5 challenges`），方法較不直接。
8. grid 檢視只讀了 #998 卡片的 `lang` 元素；`/zh-TW/challenges` 其餘四張卡有無 `lang` 沒檢查（標記數 1 只涵蓋標記）；Expected 不要求。
9. #998 沒有 description，L27 只能對標題顯示；VL9 的 Expected 只寫 `lang="en"`。
10. case A 與 case B 在同一個 agent-browser session；case B 的 `robots.txt` 載入重用 case A 的使用中分頁，先前分頁未關。每個新分頁之前，各 origin 的 storage 都清空並讀回（長度 `[0,0]`、IDB `[]`、stored 讀回），隔離成立，但不是全新的 profile，也沒清 cookie（不需要）。
11. carried rule 的 `git rev-parse HEAD` 與環境傾印沒有出現（日誌以 `date -u` 與 `git ls-remote` 開頭）；沒有 clone 或建置，視為可接受，字面上偏離。
12. `static_.html`、`static_zh-TW_.html` 存了但沒抽 CH1（超出 VL9 範圍，屬 VL1／VL4）。
- executor 觀察（待 parent 處置）：這組補上了先前缺的 CS7 desc 值（`降冪`、`Descending`）。

**F-3 第一次部署（VL5、觀察 D、E，11）**
1. VL5 的票格要求日誌記錄 `CREATE_WXL_COMMIT` 與 tarball hash，兩者都沒有；F-3 與 F-1 的連結只靠 `range.json` 的 `upstream.commit`（與 T-0079 記錄的缺口相同）。
2. carried rule 的 `git rev-parse HEAD` 與環境傾印不在日誌中；executor 的「這組沒有」是票沒有給的豁免。
3. `SITE_ORIGIN` 沒有記入日誌，S54 的「SITE_ORIGIN 加項目 URL」半只能靠 checker 的唯讀 `curl`（`shortLink.ts` 第 40 行）確認。
4. selected-excerpts（#010）的複製文字不在證據中（innerText 在 150 字元被截斷、截圖只有 #001、#002、#008），「同型」沒有依據。
5. 點擊列用的 `AB click @e10` 沒有 snapshot 在日誌中指派 `@e10`；只有 `get box`（x 24、y 248、1232x114）與落地網址（door-is-open）顯示是 #001 列。
6. 等待是固定 sleep（wait 3000／2500／5000），不是 hydration 或 URL 條件；結果一致，但日誌不顯示 hydration 在讀取之前完成。
7. `ev1.png` 與 `VL5-list.png` 位元相同，且沒有被任何已記錄的指令引用，來歷未記錄。觀察 E 的缺譯檢查是 regex 猜測（`missing|缺少翻譯|尚無`），不對應實際字串，由截圖承載。
8. 部署 provenance：run `48560686692`（success）的 headSha `f2efef6` 等於 main、Pages `build_type` 為 workflow；日誌沒有把該 run 綁到瀏覽器步驟當時服務的內容（沒有 run 時間戳記、沒有部署產物或頁面標記的對照）。
9. **（OQ-030 同類，另開票候選）** 英文題目頁 `/wxl-e2e-0010-t0080/en/challenge/door-is-open/` 顯示 zh-TW 控制項：按鈕 `送出旗標`、`下載攻擊紀錄`，摘要 `這一題的攻擊紀錄`（snapshot 與 `VL5-browser-tab.png`）；executor 沒有回報。可能是既有問題（T-0079 記錄的 OQ-030），需分流。
10. 繁中參考頁的大綱標籤 `On this page` 是英文（`notes-stored-zhTW-landing.png`）；超出 V-B3 的準則（h1、lang、無缺譯行），需分流。
11. 觀察 D 的措辭問題：P = zh-TW 的靶場上，stored en 把 `/guide/notes` 導到 `/en/guide/notes`（A3）；矩陣的繁中一側（V-B3）用 stored zh-TW，base 一側的鏡像是 V-B4（第二次部署）；第一次部署上的 B71 是額外觀察，不是矩陣的列。

**V-B4（phase 2，9）**
1. provenance 缺 `3a1dbcc` 的 diff（`range.json` 加 `zh-only` 刪除）與其父為第一次部署的連結（checker 以唯讀 API 補：父 `f2efef6`、15:09:55Z 提交，早於日誌開頭 15:13:59Z）。
2. 日誌缺 carried header：`git rev-parse HEAD`，以及 `GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`、`CI` 未設的傾印。
3. step 5 的缺譯檢查無效（regex 對不到實際文字、只掃 `.vp-doc`，該行在 `[data-missing-translation]`）；只有截圖 `s5` 顯示該行不存在。
4. 「每個 href 恰好帶一次 base」沒有整頁 href 掃描；checker 的 `curl` 涵蓋七頁伺服器渲染 HTML，不含 hydration 後的 DOM。
5. step 4 的失敗嘗試被誤述：日誌顯示 `find text Stage Eight Range click` 被拒（exit 1，元素被 `div.curtain` 蓋住），沒有發生點擊；並不是 executor 說的「點到另一個元素、網址沒變」。該次嘗試的截圖 `s4a` 被成功那次覆寫。
6. hero 與匯出連結用 `find text … click`（第一個文字匹配），不是綁定 hero 或連結的 locator；落地網址與預期元素一致，但日誌沒有辨識被點的是哪個元素。
7. storage 在獨立的 `favicon.svg` 分頁清除與設定，先前分頁沒關（`ls:2`、`ls:4` 的點擊前計數顯示有其他分頁在寫入）；載入後讀回確認 stored 值，但 `sessionStorage` 只在 favicon 分頁清除，沒有在測試分頁讀。
8. step 6 把 `https://challenge-door-is-open.localhost/` 說成 iframe 位址；iframe 的 `src` 讀回為 `""`（srcdoc），網址來自頁面內位址列；Browser 分頁點擊後 iframe 內容只由截圖 `s6` 確認（FileHub 表單的 snapshot 是點擊前取的）。
9. 表面：列寫「Browser panel」，executor 用的是 agent-browser CLI（獨立 session `s8x-f3`，真實 Chromium，對部署頁面）；需 parent 確認 stage 8 紀錄是否接受這個表面為 V-B4 的瀏覽器表面。
- executor 觀察（待 parent 處置）：hero href 以斜線結尾（`/challenges/`、`/guide/`），瀏覽器落在無斜線的 `/challenges`（或 `/guide/` 本身），兩個語系皆然，為主機的 clean-URL 處理，與 Expected 不衝突；匯出格式連結是相對 href（`./../reference/…`），不是帶 base 的絕對值，兩個語系解析都正確，若規格要求字面的帶 base href 屬性，V-B4 應改寫為「解析後的 href」；zh-TW 題目頁的 Browser 分頁在點擊前 iframe 已顯示，仍照點；`Stage Eight Range` 文字在 zh-TW notes 頁有多處匹配，`.VPNavBarTitle a` 才是可靠的選擇器。

### 規格與工具的勘誤與備註（待 parent 處置）

1. VL6 的 Expected 引用 L34，實為 L36（第三次出現，T-0079 的 checker 也提過）。
2. VL4 的 Stored 欄「zh-TW on every read, /en/ included」與 A5 衝突，應改為「每個請求之前設定為 zh-TW」。
3. V-B4 的「href 帶 base」若指字面屬性，應改寫為「解析後的 href」（匯出格式連結是相對 href）。
4. F-6 的配方需補：`pnpm challenge:keygen`，以及 `.vitepress/wasm` 與 `platform/public/challenge/*/runtime.wasm` 的來源與建置方式（V-B7 的冷 clone 缺 `.vitepress/wasm` 時失敗 141 項；V-B1、VL6 等都靠從 worktree 複製）。
5. V-B7 的列文字「every skipped case prints the same reason」與 S08 的不同理由字串、以及 list reporter 只顯示 `-` 不一致；列需要指定用 json reporter 與可接受的理由字串。
6. V-B5 的複本配方需改成會刪除 `2aaaf12` 已移除的檔案（例如先清空 `.vitepress/` 與 `platform/shared/` 再疊上）。
7. VL8 的 Action（只寫 door-is-open）與 L43（每個 spec 都要路徑與 lang）範圍不一致。

### parent 的處置

2026-12-10，依使用者常設授權，已列給使用者。上面各項當時一律標「待 parent 處置」，處置如下。

**結論：V-B1～V-B7 與 VL1～VL9 的行為全部成立，沒有發現產品缺陷；AC-55、AC-61 與 AC-57 的驗收條件勾選。**

- **F-FAIL-1（觀察 D）**：不是產品缺陷。parent 的執行指示寫錯了預期：stored en 時 `/guide/notes` 依 A3 本來就會轉到 `/en/guide/notes`，連結落在英文參考頁是對的。同一個觀察以 stored zh-TW 重做（觀察 E）成立，V-B4 也在第二次部署上以「開哪個語系的頁面就存哪個語系」重做並成立。
- **V-B4 step 5 與觀察 E 的「沒有缺翻譯提示行」檢查無效（regex 對不到實際文字）**：parent 補跑，以選擇器 `[data-missing-translation]` 計數，紀錄在 `ev/parent/V-B4-step5-missing-line.log`（每一步有指令與 exit 碼）：F-3 第二次部署（`main` = `3a1dbcc`）、stored zh-TW、`/zh-TW/reference/attack-log-export-format`：`lang` zh-TW、h1 `攻擊紀錄匯出格式，第 2 版`、提示行元素 0 個。對照組（證明選擇器找得到提示行）：F-1、stored zh-TW、開 `/stage8-en-only` → 落在 `/en/stage8-en-only`，元素 1 個，文字「這一頁沒有繁體中文版本，所以顯示英文版。」。關閉。
- **V-B4 provenance、「每個 href 恰好帶一次 base」**：檢查者以唯讀的 GitHub API 與 `curl` 補查並寫在上面（`3a1dbcc` 的父 commit 是 `f2efef6`，只改 `range.json` 並刪除 zh-only；六個頁面的伺服器端 HTML 沒有重複或缺少 base 的 href）。以檢查者的補查為證據，接受。
- **V-B3（Browser 分頁沒有真的被點到）**：題目的 app 在預設分頁就已載入，Expected 要的是「題目在 Browser 分頁載入」，成立；V-B4 step 6 與 VL3、VL8 都有點到 Browser 分頁的紀錄。接受，executor 那句「有點」以本報告的更正為準。
- **V-B5（複本多留了兩個在 `2aaaf12` 已刪除的檔案）**：建置在讀到這些檔案之前就以 PL-E08 停下，PL-E08 是唯一的 PL 行，Expected 成立。接受；複本的做法列入下方勘誤 6，T-0081 重跑 V-B 表時改用會刪檔的疊法。
- **V-B7（冷 clone 直接 `pnpm test --run` 會因缺 `.vitepress/wasm` 失敗 141 項；install 的 exit 被 pipe 遮住；環境傾印不足）**：通過的那次是在補上 WASM 建置產物之後，155 個檔案全過、59 個略過的標題都帶出略過理由。冷 clone 需要先建置 WASM 是既有的前提（T-0077 的 V-B7 同樣如此），不是這張票造成的；列入勘誤 4。接受。
- **VL5、觀察 E、其餘各組的缺口（共 102 項，多為 log 沒寫 HEAD／環境、截圖分不出案例、指令是轉述）**：和 T-0078、T-0079 第 8 階段同一類。各列的結論靠 log 裡的 eval 輸出與檢查者的唯讀補查，不靠截圖或轉述。接受，不重跑。
- **勘誤 1～7**：都是矩陣列的措辭或第 8 階段配方，不是產品問題。帶到 epic 收尾（T-0081 是 B 區與 U 區最後一張票，重跑 V-B 表時先套用 4、5、6）。


## 證據

逐列的指令、輸出與截圖存在 session 的 scratch 目錄 `/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/s8-t0080/ev/`（`vb1/`、`vb2-vb5/`、`vb7/`、`vl6/`、`dev/`、`terminal/`、`browser-f1/`、`browser-f2/`、`f3-first/`、`f3-second/`，F-3 建立紀錄 `create.log`；不在 repo 裡，重開機可能消失）。上面已把 V-B1、V-B7、S61 風格 gate、F-1 完整性失敗等原始輸出的重點抄進本檔。
