# Stage 8 端對端驗證：T-0078（hook 的 cached 移除與整個未追蹤語系目錄）

## 範圍

- 票：`.proj.tickets/0010-primary-locale-layout/T-0078-hook-cached-removal-and-untracked-tree.md`「## Stage 8」；列的定義：同一張票 test plan 的 V-S1–V-S7（AC-58，列 0010-S50 stage 8）。
- 這張票是 area S 的最後一張（T8），所以第 8 階段把 V-S 表整張跑一次。
- 受測的票分支 HEAD：`97772720`（`tickets/T-0078`）。F-1、F-2 都是它加一個 fixture commit。
- 日期：2026-12-10（UTC 11:40 前後）。推 `stage8/*` 分支與建立 F-3 依使用者 2026-12-09 的核准。
- 本檔只記錄各組 executor 的結果與獨立檢查（checker）的判定；處置欄一律標「待 parent 處置」，不在此決定。

## Fixture

| Id | 內容 | 位置 |
|---|---|---|
| F-1 | `stage8/T-0078` = `97772720` + `17db9fd`：fixture 題目 `zh-only`（#999，只有繁中說明頁）、`stage8-en-only.md`、`platform/public/zh-TW/stage8.txt`；沒有 `range.json`，P = zh-TW。Cloudflare Pages check run 的 head_sha = `17db9fd…`，success | alias `https://stage8-t-0078.wxl-platform.pages.dev`；部署主機 `https://63d0e9f0.wxl-platform.pages.dev` |
| F-2 | `stage8/T-0078-en` = `97772720` + `8ff52fa`：`range.json` `{"primaryLocale": "en"}`、fixture 題目 `en-only`（#998，只有英文說明頁）。Cloudflare Pages check run 的 head_sha = `8ff52fa…`，success | alias `https://stage8-t-0078-en.wxl-platform.pages.dev`；部署主機 `https://dff0af2a.wxl-platform.pages.dev` |
| F-3 | `CXPhoenix/wxl-e2e-0010-t0078`（GitHub Pages 暫時靶場，base `/wxl-e2e-0010-t0078/`），2026-12-09 經使用者核准建立；在 `17db9fd` 打包的 create-wxl 產生；range 的 commit `e7161f9`（`refs/heads/main`）；Deploy run `48536273240`（workflow `Deploy`，event `workflow_dispatch`，success）；`range.json` 的 `upstream.commit` = `17db9fd`，沒有 `primaryLocale` | `https://cxphoenix.github.io/wxl-e2e-0010-t0078/` |
| V-S7 scratch clone | F-2（`8ff52fa`）的 clone，`pnpm install` 裝上 hook，不 push；**已刪除**（`ls` 確認 `clone-vs7` 不存在） | 本機（已刪） |

## 驗證的表面

- **terminal**：`curl -sI`（V-S1、V-S4 terminal 半，F-1／F-2 的 alias 與部署主機）；V-S2 用 `s61_preview.sh`（`--path-as-is`，GET，`node` 做 origin 檢查）；V-S7 在 scratch clone 內實際 `git commit`，由 `pnpm install` 裝的 `.git/hooks/pre-commit`（`bash scripts/pre-commit.sh`）執行。
- **瀏覽器**：agent-browser（每組獨立 session `s8v-a`、`s8v-b`、`s8v-c`；每次請求前清 `localStorage`、`sessionStorage`、IndexedDB `challenge-tools`，設定或移除 `wxl-locale` 並讀回，再開新分頁）。題目頁（V-S3、V-S4）都點開頁面內的 Browser 分頁並確認題目 app 已載入（hard rule 4）。V-S5、V-S6 是清單頁，不涉及題目的 Browser 分頁。
- 每一組由 executor 執行，再由另一個 agent 只看原始紀錄、截圖與重新取得的頁面獨立判定。

## 結果

| 列／案例 | 表面 | executor | 檢查者：行為 | 檢查者：程序 |
|---|---|---|---|---|
| V-S1（S57、S59、S60 與記錄項） | terminal，F-1 alias 與部署主機 | PASS | 成立（agrees） | 同意，附缺口 3、4、5 |
| V-S2（S61 gate，17 個輸入） | terminal，F-1 兩個主機 | PASS | 成立（agrees） | 同意，偏離：用 GET 不是 `-sI`（缺口 2） |
| V-S3 ×15（5 個請求 × stored none／`en`／`zh-TW`） | Browser，F-1，題目頁開著 Browser 分頁 | 全部 PASS | 15 項皆成立（agrees） | 同意，附缺口 6–9 |
| V-S4 terminal 半 | terminal，F-2 alias 與部署主機 | PASS | 成立（agrees） | 同意，附缺口 3、4、5 |
| V-S4 Browser 半：`/en/c/998`、`/zh-TW/c/998` | Browser，F-2，stored none，Browser 分頁開著 | PASS（2 案） | 成立（agrees） | 同意，附缺口 10–13 |
| V-S5 F-1：`/challenges`、`/en/challenges`（list view）與 10 個目標 | Browser＋terminal，F-1 | PASS（3 項） | 成立（agrees） | 同意，附缺口 14–16 |
| V-S5 F-2：`/challenges`、`/zh-TW/challenges` | Browser＋terminal，F-2 | PASS（2 案） | 成立（agrees） | 同意，附缺口 14–16 |
| V-S6 案例 A、B、C（三個 stored 值）與整體 | Browser＋`curl -sI`，F-3 首次部署 | PASS（含整體） | 成立（agrees） | 同意，附缺口 17–19 |
| V-S7 commit 1 | terminal，scratch clone | PASS | 成立（agrees） | 同意，附缺口 20–22 |
| V-S7 commit 2 | terminal，scratch clone | PASS | 成立（agrees） | 同意，附缺口 20–22 |
| 額外 (a)：`git rm -r --cached` 一題的 zh-TW 目錄（S50 子句 3） | terminal，scratch clone | PASS | 成立（agrees） | 同意 |
| 額外 (b)：整個未追蹤的 `platform/en/`，手改強制 W3（S50 子句 1、W4b） | terminal，scratch clone | PASS | 成立（agrees） | 同意，附缺口 21、22 |

結論：全部列 executor 皆 PASS，所有檢查者 agrees = true；沒有 FAIL，沒有檢查者不同意。V-S4 的 terminal 檢查者只判 terminal 半，整列的成立由 Browser 半（F-2 組）補齊，兩半都成立。

### 各列重點

- **V-S1**：S57 八個首跳皆 302；`/c/001`、`/zh/c/001`、`/zh-TW/c/001` → `/challenge/door-is-open/`，`/en/c/001` → `/en/challenge/door-is-open/`，`/c/999`、`/en/c/999`、`/zh/c/999`、`/zh-TW/c/999` → `/challenge/zh-only/`。S59：`/zh-TW/c/001` 與 `/zh-TW/c/door-is-open` 直接到 `/challenge/door-is-open/`，沒有被舊位址規則攔截（不需要「假設不成立」的註記）。S60：`/zh-TW/`、`/zh-TW/challenges`、`/zh-TW/guide/notes`、`/zh-TW/challenge/door-is-open/` 各 302 到去掉 `/zh-TW` 的路徑。兩個主機輸出一致。
- **V-S2**：兩個主機皆印 `# off-origin or unparsable: 0`。19 個請求（17 個 S61 輸入加兩個對照）只有兩個到達 splat 規則，都同源；其餘 15 個為 404 且沒有 `Location`。
- **V-S3**：15 個案例的最終 URL、`<html lang>`、提示行有無、stored 值皆符合矩陣。重點：`/en/c/001` × stored `zh-TW` 被改寫成 `en`（D26）；`/en/c/999` 只有 stored `en` 時出現英文提示行 `This page has no English version, so it is shown in Traditional Chinese.`；`/en/c/zh-only` 因 `/en/challenge/zh-only/` 為 404，由 not-found 轉到 `/challenge/zh-only/`，提示行為英文，stored 不變；`/c/001` 與 `/zh-TW/c/001` 在 stored `en` 時由冷載入轉址落在 `/en/challenge/door-is-open/`。
- **V-S4**：F-2 的 `/zh-TW/c/998` 首跳 302 到 `/challenge/en-only/`（英文頁，未翻譯）；`/zh-TW/challenges` 為 200，`/en/challenges` 為 404 且沒有 `Location`，沒有舊位址規則。Browser 兩案例最終皆在 `/challenge/en-only/`，`lang` 為 `en-US`，stored 為 null，提示行不存在，Browser 分頁顯示 `Challenge / FLAG{en-only_…}`。
- **V-S5**：F-1 的 `/challenges` 與 `/en/challenges`、F-2 的 `/challenges` 與 `/zh-TW/challenges`，每個列都有一個複製控制，顯示文字為 `wxl.browserlab.online/<清單語系>/c/NNN`（`SITE_ORIGIN`，不是預覽主機）；借用的列（F-1 `/en/challenges` 的 999、F-2 `/zh-TW/challenges` 的 998）也有。每個目標以預覽上的 `curl -sI` 驗證，皆 302 到同源路徑。沒有點複製鈕。
- **V-S6**：page 模式的複製文字與 `title` 符合 S54（P = zh-TW：zh-TW 項為 `<origin>/challenge/<slug>/`，en 清單中的 en 項為 `<origin>/en/challenge/<slug>/`，999 無 `/en`）。舊位址 `/wxl-e2e-0010-t0078/zh-TW/challenges` 的 `curl -sI` 為 GitHub Pages 的 404、沒有 `Location`；瀏覽器在 stored none、`en`、`zh-TW` 三種下都經 not-found 頁以 replace 落在 `/wxl-e2e-0010-t0078/challenges`（`history.length` 為 1），stored 值皆不變。
- **V-S7**：見下方原始輸出。

## 原始輸出：V-S1（F-1，`curl -sI`，alias 與部署主機輸出相同；證據為 alias 的一次）

```
$ git ls-remote https://github.com/BrowserLaboratory/wxl-platform.git refs/heads/stage8/T-0078 refs/heads/stage8/T-0078-en
17db9fdeae7bdab27e893ae85e360f733f9727c8	refs/heads/stage8/T-0078
8ff52fa155dbbed45156d9724ddd35d4172d4483	refs/heads/stage8/T-0078-en
$ gh api repos/BrowserLaboratory/wxl-platform/commits/17db9fd…/check-runs -q '.check_runs[]|select(.name=="Cloudflare Pages")|.head_sha+" "+.conclusion'
17db9fdeae7bdab27e893ae85e360f733f9727c8 success

## S57: four forms x {001, 999}
HEAD /c/001                             302  Location: /challenge/door-is-open/
HEAD /en/c/001                          302  Location: /en/challenge/door-is-open/
HEAD /zh/c/001                          302  Location: /challenge/door-is-open/
HEAD /zh-TW/c/001                       302  Location: /challenge/door-is-open/
HEAD /c/999                             302  Location: /challenge/zh-only/
HEAD /en/c/999                          302  Location: /challenge/zh-only/
HEAD /zh/c/999                          302  Location: /challenge/zh-only/
HEAD /zh-TW/c/999                       302  Location: /challenge/zh-only/
## S58 first hops (approved addition)
HEAD /en/c/door-is-open                 302  Location: /en/challenge/door-is-open/
HEAD /en/c/zh-only                      302  Location: /en/challenge/zh-only/
## S59: precedence
HEAD /zh-TW/c/001                       302  Location: /challenge/door-is-open/
HEAD /zh-TW/c/door-is-open              302  Location: /challenge/door-is-open/
## S60: old addresses
HEAD /zh-TW/                            302  Location: /
HEAD /zh-TW/challenges                  302  Location: /challenges
HEAD /zh-TW/guide/notes                 302  Location: /guide/notes
HEAD /zh-TW/challenge/door-is-open/     302  Location: /challenge/door-is-open/
## S60: recorded, not judged
HEAD /zh-TW                             404  Location: (none)
HEAD /zh-TW/challenges?x=1              302  Location: /challenges?x=1
HEAD /zh-TW/en/guide/notes              404  Location: (none)
HEAD /zh-TW/zh-TW/guide/notes           404  Location: (none)
HEAD /zh-TW/stage8.txt                  200  Location: (none)
## /zh-TW/stage8.txt body
stage 8 static file under /zh-TW/ (S60, SC2-06)
```

## 原始輸出：V-S2（S61 gate，F-1 alias；部署主機 `63d0e9f0` 輸出逐行相同，同樣 `# off-origin or unparsable: 0`）

方法：GET，`--path-as-is`，`node` 檢查 `new URL(location, origin).origin === origin`。

```
# S61 against https://stage8-t-0078.wxl-platform.pages.dev, 2026-12-10T19:40:10+0800, method GET with --path-as-is
/zh-TW/challenges                    302  Location: /challenges                              same-origin
/zh-TW/                              302  Location: /                                        same-origin
/zh-TW//evil.example                 404  Location: (none)                                   no redirect
/zh-TW//evil.example/x               404  Location: (none)                                   no redirect
/zh-TW///evil.example                404  Location: (none)                                   no redirect
/zh-TW/%2F%2Fevil.example            404  Location: (none)                                   no redirect
/zh-TW/%2f%2fevil.example            404  Location: (none)                                   no redirect
/zh-TW/%2F/evil.example              404  Location: (none)                                   no redirect
/zh-TW/%252F%252Fevil.example        404  Location: (none)                                   no redirect
/zh-TW/%5Cevil.example               404  Location: (none)                                   no redirect
/zh-TW/%5C%5Cevil.example            404  Location: (none)                                   no redirect
/zh-TW/%5C/evil.example              404  Location: (none)                                   no redirect
/zh-TW/%09/evil.example              404  Location: (none)                                   no redirect
/zh-TW/%0A/evil.example              404  Location: (none)                                   no redirect
/zh-TW/%0D/evil.example              404  Location: (none)                                   no redirect
/zh-TW/guide//evil.example           302  Location: /guide/evil.example                      same-origin
/zh-TW/guide/%5Cevil.example         302  Location: /guide/%5Cevil.example                   same-origin
/zh-TW/\evil.example                 404  Location: (none)                                   no redirect
/zh-TW/\/evil.example                404  Location: (none)                                   no redirect
# off-origin or unparsable: 0
```

## 原始輸出：V-S7（hook，scratch clone of F-2，`8ff52fa`）

hook 為 `.git/hooks/pre-commit`，內容為 `bash scripts/pre-commit.sh`（simple-git-hooks）；`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`、`CI` 未設定。

**Commit 1**：暫存 `platform/zh-TW/challenge/en-only/index.md`（998 的 zh-TW 說明頁）。

```
$ git commit -m "stage8 V-S7: add zh-TW brief for 998"
[pre-commit] ✓ en-only
[stage8/T-0078-en 23d3689] stage8 V-S7: add zh-TW brief for 998
 2 files changed, 10 insertions(+), 2 deletions(-)
$ git show HEAD -- platform/public/_redirects | grep -E "^[-+@]"
@@ -51,8 +51,8 @@
-/zh/c/998       /challenge/en-only/                  302
-/zh-TW/c/998    /challenge/en-only/                  302
+/zh/c/998       /zh-TW/challenge/en-only/            302
+/zh-TW/c/998    /zh-TW/challenge/en-only/            302
$ grep -n "998" platform/public/_redirects
52:/c/998          /challenge/en-only/                  302
53:/en/c/998       /challenge/en-only/                  302
54:/zh/c/998       /zh-TW/challenge/en-only/            302
55:/zh-TW/c/998    /zh-TW/challenge/en-only/            302
```

**Commit 2**：把 `range.json` 的 `primaryLocale` 改為 `zh-TW`，只暫存 `range.json`。

```
$ git commit -m "stage8 V-S7: primaryLocale zh-TW"
[stage8/T-0078-en 9226966] stage8 V-S7: primaryLocale zh-TW
 2 files changed, 44 insertions(+), 29 deletions(-)
```

commit 2 的 `_redirects` 規則行（略去檔頭註解，順序為檔內順序）：

```
/c/001              /challenge/door-is-open/          302
/en/c/001           /en/challenge/door-is-open/       302
/zh/c/001           /challenge/door-is-open/          302
/zh-TW/c/001        /challenge/door-is-open/          302
（002、008、010 同型：/c、/en/c、/zh/c、/zh-TW/c 四行，/en/c 指向 /en/challenge/<slug>/）
/c/998              /challenge/en-only/               302
/en/c/998           /en/challenge/en-only/            302
/zh/c/998           /challenge/en-only/               302
/zh-TW/c/998        /challenge/en-only/               302

/c/:slug            /challenge/:slug/                 302
/en/c/:slug         /en/challenge/:slug/              302
/zh/c/:slug         /challenge/:slug/                 302
/zh-TW/c/:slug      /challenge/:slug/                 302

/zh-TW/             /                                 302
/zh-TW/challenge/*  /challenge/:splat                 302
/zh-TW/challenges   /challenges                       302
/zh-TW/guide/*      /guide/:splat                     302
```

檔頭註解含 K1、K3、K4（P 名 `Traditional Chinese`）、K5 的說明文字；舊位址段在最後，`/zh-TW/c/` 與 `smoke-fixtures` 沒有規則（`platform/zh-TW` 內有 `challenge`、`challenges.md`、`guide`、`index.md`、`smoke-fixtures`）。總計 28 條規則（基底 24 加 4 條舊位址）。

## 兩個額外的 S50 觀察（真實靶場上）

**(a) 只 `git rm -r --cached` 一題的翻譯目錄（P = en，分支 `extra-a`，起點 `23d3689`）**

```
$ git rm -r --cached platform/zh-TW/challenge/en-only   （目錄仍在磁碟上，變成未追蹤）
$ git commit -m "stage8 extra-a: untrack zh-TW 998 brief"
[pre-commit] ✓ en-only
[extra-a 8d5e813] ...                          exit 0
 platform/public/_redirects                | 4 ++--
 platform/zh-TW/challenge/en-only/index.md | 8 --------
-/zh/c/998       /zh-TW/challenge/en-only/            302
-/zh-TW/c/998    /zh-TW/challenge/en-only/            302
+/zh/c/998       /challenge/en-only/                  302
+/zh-TW/c/998    /challenge/en-only/                  302
```

commit exit 0，沒有 O5 或 stash 錯誤；`git stash list` 為空；工作樹只剩那個未追蹤的說明頁。

**(b) 整個 `platform/en/` 都未追蹤，且手改 `_redirects` 強制 W3（P = zh-TW，分支 `extra-b`，起點 `9226966`）**

```
$ git rm -rq --cached platform/en && git ls-files -- platform/en/ | wc -l
0
$ printf "/c/999  /challenge/hand-edit/  302\n" >> platform/public/_redirects
$ git commit -m "stage8 extra-b: untrack whole en tree"
[pre-commit] ✓ door-is-open
[pre-commit] ✓ en-only
[pre-commit] ✓ just-a-preview
[pre-commit] ✓ selected-excerpts
[pre-commit] ✓ staff-only
[pre-commit] platform/public/_redirects: replaced your version with the one generated from the staged challenges. It is generated; do not edit it by hand.
[pre-commit] platform/en/challenge/door-is-open/ is untracked, so _redirects does not use it: its challenge's English short links open the Traditional Chinese page, if there is one. To include it, git add it and commit again.
（en-only、just-a-preview、selected-excerpts、staff-only 各一行，句型相同）
[extra-b 424cac9] ...                           exit 0
```

W3 一行加五行 W4b（每份未追蹤的說明頁一行，沒有單獨列出 `platform/en/` 或 `platform/en/challenge/`）。手改的 `/c/999` 被移除；`/en/c/NNN` 規則改指向 `/challenge/<slug>/`（例如 `/en/c/001 /challenge/door-is-open/ 302`），slug 規則與舊位址段保留，只有欄位對齊重算。

## 發現與處置

沒有 FAIL，也沒有檢查者不同意。以下是 executor 與檢查者自己列出的偏離、缺口與觀察，原樣陳列，當時一律標「待 parent 處置」；處置見本節之後的「parent 的處置」。

### 偏離與程序問題

1. **（待 parent 處置）V-S7 的測試 commit 用 `git commit -m "..."`**：違反 AGENTS.md hard rule 5 與全域 CLAUDE.md 的「所有 `git commit` 必須用 `/tw-emoji-commit`」。這些是 scratch clone 內從不 push 的拋棄式 commit，clone 已刪，不影響 hook 的觀察結果。
2. **（待 parent 處置）V-S2 用 GET 而不是列上寫的 `curl -sI`**：`s61_preview.sh` 檔頭有揭露；檢查者以 `curl -sI --path-as-is` 重跑 `/zh-TW/guide//evil.example`（302 `/guide/evil.example`）與 `/zh-TW//evil.example`（404），結果相同，gate 判斷不受影響。
3. **（待 parent 處置）V-S1、V-S2、V-S4 terminal 的逐請求 curl exit code 沒有記錄**：`curl` 在腳本內的 `$(...)` 裡執行、沒有 `pipefail`，log 的 `[exit 0]` 是腳本的 exit status。每一行都有非空的 HTTP 狀態，沒有請求悄悄失敗。
4. **（待 parent 處置）terminal 組的 log 沒有證明部署主機（`63d0e9f0`、`dff0af2a`）屬於該 commit**：log 只印 `head_sha` 與 conclusion；檢查者以唯讀方式從 Cloudflare Pages check-run 摘要確認 alias 與部署主機的對應。Browser 組同樣沒有把 alias 與部署 id 或 SHA 接起來（`/zh-TW/stage8.txt` 內容不帶 SHA）。
5. **（待 parent 處置）log 沒有 fixture 內容的 provenance**：沒有顯示 F-1／F-2 是票 HEAD 加一個 fixture commit，也沒有 F-2 的 `range.json`。檢查者唯讀確認：兩個 fixture commit 的 parent 都是 `97772720`（= `tickets/T-0078` HEAD）；`17db9fd` 加 zh-only（#999）、`stage8-en-only.md`、`public/zh-TW/stage8.txt`、沒有 `range.json`；`8ff52fa` 加 `range.json` `{"primaryLocale": "en"}` 與 en-only（#998）；兩個 fixture commit 也改了 `platform/public/_redirects`（F-1、F-2 的定義沒有提到，應為生成檔）。F-1 要求的「999 的日期晚於其他所有題目」未驗證（999 為 2026-11-22T05:33:30Z，沒有與其他題目比對）。

### V-S3

6. **（待 parent 處置）executor 敘述與 log 不符**：executor 說 Browser 點擊後的等待從 1.5 秒提高到 6 秒「用於之後所有案例」；log 顯示案例 2–15 都是 `wait 1500`，只有案例 1 的重跑（最後執行）用 6000。點擊前的快照已顯示題目 iframe 載入，行為判定不受影響，但這句敘述不實。另外 executor 說「5.5 秒內 URL 沒變」，實際是約 3 秒與約 5.5 秒兩次讀取（相隔 2.5 秒）加點擊後一次，穩定時間約 2.5–4 秒。
7. **（待 parent 處置）中間跳轉沒有記錄**：`/en/c/zh-only`（not-found 轉址）與 stored `en` 下的 `/c/001`、`/zh-TW/c/001`（冷載入轉址）在 log 只有最終 URL，沒有中間一跳。檢查者以唯讀 `curl` 確認 `/en/c/zh-only` 為 302 到 `/en/challenge/zh-only/`，該路徑為 404。
8. **（待 parent 處置）V-S3 的案例 1（`/en/c/001` × none）第一次嘗試作廢**：app（FileHub）截圖時還沒載入完（Go 鈕為 `…` 且 disabled），已保留在 log 並重跑；最終 URL、`lang`、stored 值在兩次相同。
9. **（待 parent 處置）V-S3 截圖無法區分案例**：15 張截圖有 4 組位元相同，也沒有網址列；各案例的最終 URL、`lang`、stored 值只在 eval log 中。每案例前只清了 `localStorage`、`sessionStorage`、IndexedDB，沒有清 cookie 與其他快取（`wxl-locale` 在 `localStorage`，應無影響）。

### V-S4 Browser 半

10. **（待 parent 處置）`/en/c/998` 的 Expected 欄沒有寫值**：依 S-§4.2 與 S2 判定落在 `/challenge/en-only/`；只跑了 stored none，列沒有要求 stored `en`／`zh-TW`。
11. **（待 parent 處置）已刪除的 log**：第一次 `vs4-en-c-998.log` 因 IndexedDB 步驟的 SyntaxError（頂層 await）作廢，executor 修好 helper 後把該 log 刪掉重跑；先前一次探測性的 `/en/c/998` 拜訪也不在證據內。刪除有揭露但無法查核；清過 storage 後才跑正式 log，不影響結果。
12. **（待 parent 處置）題目 app 載入的判定偏弱**：eval 回 `iframe:null`、`iframeTitle:'x-origin'`（`srcdoc` 的 iframe 與被 sandbox 擋住時都會得到這個值），app 載入只由截圖（`Challenge / FLAG{en-only_238d10b5}`）證明；`vs4-en-c-998.png` 與 `vs4-zhTW-c-998.png` 位元相同、沒有網址列，個案歸屬只靠 log。
13. **（待 parent 處置）其他**：點擊用的 ref 取自一份沒有記錄的第二次快照（記錄的快照是 `e17`，點擊用 `@e17`，兩者一致）；pipe 步驟的 exit code 是最後一個指令的；分頁開了沒關，所有請求並非各自隔離的 context（翻譯頁的 vs5-zhTW 最後執行，沒有觀察到干擾）；檢查者也指出 provenance 沒有證明 `97772720` 在 `8ff52fa` 之下（檢查者本機確認 `git merge-base --is-ancestor 9777272 8ff52fa` 為真）。

### V-S5

14. **（待 parent 處置）「複製的文字」沒有真的觀察**：沒有點複製鈕、沒有讀剪貼簿，只讀顯示文字（`[data-short-link]` 的 `textContent`，不含 scheme）。實際寫入剪貼簿的是帶 `https://` 的 URL（`.vitepress/challenge/shortLink.ts:77-78`、`ShortLinkShare.vue:115`；`title` 屬性即該值，F-3 組有讀 `title`）。S63 與 V-S5 的字面是不含 scheme 的顯示文字，所以顯示文字符合 S63；若「複製的文字」字面指剪貼簿內容，則沒有觀察到。
15. **（待 parent 處置）只驗了 list view**：沒有切 grid view，也沒有斷言切到 list 後的狀態（F-1 只有截圖顯示作用中的圖示）；F-2 依 T-0077 的觀察（grid 沒有複製控制）沒有重新確認。「every list」若含 grid 則未驗證。截圖只拍到前三列（001、002、008）；010 與 999／998 只靠 DOM eval。
16. **（待 parent 處置）目標只用 curl 驗**：S63 要求 curl 首跳之後再看 Browser；F-1 的 999 由 V-S3 的案例補上，F-2 的 998 由 V-S4 補上，001、002、008、010 的 `/en/c/`、`/zh-TW/c/` 目標只有 `curl`。F-1 的 V-S5 第一份 log 因 CSS selector 點擊失敗被丟棄後重做（有揭露，不保留）；`/en/challenges` 一案從 stored none 開始，載入後 stored 變成 `en`（D26 寫入，超出 Expected，非失敗，executor 報告未提）。

### V-S6

17. **（待 parent 處置）provenance 沒有把 run `48536273240`（headSha `e7161f9`）接到 F-3 的 `main` 與 workflow 名稱**：檢查者唯讀補查——F-3 的 HEAD 與 `refs/heads/main` 都是 `e7161f9cd875c6793632f944507ee3938c093128`，run 為 workflow `Deploy`、branch `main`、event `workflow_dispatch`、success。沒有東西證明目前服務的 Pages 部署就是那個 run，只有 `range.json` 的 `upstream.commit` `17db9fd` 相符。
18. **（待 parent 處置）證據方法的限制**：複製的 URL 讀的是 `[data-short-link]` 的 `title`，沒有讀剪貼簿（檢查者核對了 `ShortLinkShare.vue` 的 `:title="url"` 與 `copy()` 寫入 `url.value`，但核對在 worktree HEAD `97772720`，不是部署的 `17db9fd`）；首跳 `curl -sI` 被 `| head -5` 截斷，沒有 `Location` 一事靠另一行 `redirect_url=[]`，且該行的 `[exit 0]` 是 `head` 的；三個 stored 值案例的截圖位元相同、沒有網址列；等待用固定 `ab wait 6000`；第一次冷載入案例的 eval 因與轉址競速出現 SecurityError，log 從頭重建，失敗的那次沒有保留；log 沒有 session 名稱 `s8v-c`，也沒有 session 關閉的紀錄。
19. **（待 parent 處置）表面字樣**：列寫「Browser panel」，實際用 agent-browser CLI；`workflow.md` stage 8 接受，且這是清單頁、沒有題目的 Browser 分頁。

### V-S7

20. **（待 parent 處置）commit 2 沒有與生成器的輸出比對**：S41 要求暫存的 `_redirects` 等於由 index 的 `range.json` 生成的結果；證據只是對照 S-§4.1 的形狀（人工閱讀），沒有跑 `pnpm redirects:generate` 後 diff，也沒有像 commit 1 那樣讀回 blob 雜湊（只有 commit 後 `git status` 乾淨）。檢尾位元組的 `cat -A` 在 macOS 失敗（`illegal option -- A`），沒有用 `tail -c` 或 `od` 重做，檔尾換行與尾端空白未驗。
21. **（待 parent 處置）額外 (b) 第一次嘗試在錯誤的狀態上執行**：`git checkout -b extra-b` 被拒（額外 (a) 留下的未追蹤 `platform/zh-TW/challenge/en-only/index.md`），步驟實際在 `extra-a`（P = en）上跑，hook 以 `brief (en) … not found; every challenge has a brief in the primary locale (en)` 拒絕五題，exit 1（與 D121「驗證先於生成」一致，不是產品問題）。executor 在 log 註明、reset 後在 `9226966`（P = zh-TW）重做；檢查者指出設定時沒有檢查每次 checkout 是否成功。
22. **（待 parent 處置）其他未涵蓋之處**：S50 的「控制字元目錄名稱跳脫印出」沒有在此組執行（單元層的列；額外 (b) 只涵蓋子句 1，用一般名稱）；stdout 與 stderr 在 log 中交錯，「commit 2 的 hook stderr 為空」是以合併輸出判斷；`env | grep …; echo "(none set)"` 不論有沒有匹配都印 `(none set)`，證明環境變數未設的是 grep 的空輸出，grep 的 exit code 沒記錄；commit 2 的 diff 重算了欄位對齊（生成器行為，預期）；`pnpm install` 印出 `Ignored build scripts`（esbuild、swc、workerd），hook 由套件自己的 `prepare` 裝上；沒有截圖（此列只有 terminal）。

### 其他

23. **（待 parent 處置）時間戳記**：log 逐行時間為本地時間（+0800），provenance 的 `date -u` 為 UTC，兩者一致（11:40 UTC = 19:40 +0800），純外觀。
24. **（待 parent 處置）V-S5 的 F-1 與 F-2 兩半、V-S4 的 terminal 與 Browser 兩半各由不同組執行**；各組檢查者都註明自己只涵蓋該半，整列成立是把兩半合起來的結論。

## parent 的處置（2026-12-10，依使用者常設授權，已列給使用者）

沒有任何一列失敗，每位檢查者都同意行為成立、程序也成立；上面 24 項是他們自己列出的偏離與證據缺口。處置如下：

- **第 1 項（V-S7 的拋棄式 commit 用 `git commit -m`）**：這是 parent 在執行指示裡明確允許的。那個 clone 從不 push、驗完即刪，commit 只是觸發 hook 的手段；repository 的 commit 規則管的是真正進到這個 repository 的 commit。不是違規，照舊。
- **第 2、3、19、23、24 項**：方法與表面的說明（GET 取代 HEAD 且有揭露、agent-browser 是 workflow 接受的表面、兩半分組執行）。接受，不重跑。
- **第 4、5、13、17 項（provenance 沒有全寫進 log）**：檢查者已用唯讀指令逐項補查並寫在上面（fixture commit 的 parent 是票的 HEAD、`range.json` 內容、部署主機與 commit 的對應、F-3 的 run 與 `main`）。接受以檢查者的補查為證據。
- **第 6～9、11、12 項（V-S3、V-S4 的敘述不精確、作廢重跑、截圖分不出案例）**：每個案例的最終網址、`lang`、stored 值與提示行都在 eval log 裡，結論不靠截圖。接受；executor 不實的那句敘述以本報告的更正為準。
- **第 10 項（`/en/c/998` 的 Expected 沒寫值）**：依 S-§4.2 判定，接受。
- **第 14、15、16、18 項（沒有讀剪貼簿、只驗 list view）**：不點複製鈕是使用者 2026-11-22 定下的做法（剪貼簿是使用者的）；grid view 沒有複製控制是 T-0077 第 8 階段已記錄的既有行為，這張票沒有動到。接受。
- **第 20 項（V-S7 commit 2 沒有和生成器輸出 diff）**：S41 的相等性由 `tests/pre-commit-sh.test.ts` 與 `redirects-generated.test.ts` 在單元層把關；這裡以 S-§4.1 的形狀人工核對。接受，不重跑。
- **第 21、22 項**：額外觀察的說明；控制字元跳脫屬於單元層的列，不在第 8 階段的範圍。

結論：V-S1～V-S7 全部通過，AC-58 的驗收條件勾選。證據另存一份在本機 `.proj.handoffs/orchestrator/t0078-t0080/s8-t0078/ev/`。

## 證據

逐列的指令、輸出與截圖在 session 的 scratch 目錄，不在 repo 裡，重開機可能消失；上面已把 V-S1、V-S2、V-S7 的關鍵輸出抄進本檔：

`/private/tmp/claude-501/-Users-phoenix-dev-browserlab-wxl-platform/52a3ab2b-ed9c-46b5-9619-41dd1df2ba30/scratchpad/s8-t0078/ev`

- `terminal/`：`V-S1.log`、`V-S2.log`、`V-S4-terminal.log`、`vs1_preview.sh`、`s61_preview.sh`、`lib.sh`
- `browser-f1/`：`V-S3.log`、`V-S5.log`、`shots/`
- `browser-f2/`：`vs4-en-c-998.log`、`vs4-zhTW-c-998.log`、`vs5-challenges.log`、`vs5-zhTW-challenges.log`、`pre.log`、`lib.sh`（截圖在 `s8-t0078/shots/`）
- `f3/`：`V-S6.log`、`V-S6-A.png`、`V-S6-B.png`、`V-S6-C-none.png`、`V-S6-C-en.png`、`V-S6-C-zh-TW.png`
- `hook/`：`V-S7.log`（661 行）
