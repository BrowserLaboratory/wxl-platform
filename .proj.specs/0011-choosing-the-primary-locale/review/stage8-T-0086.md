# T-0086 第 8 階段

- **表面**：V5 是**瀏覽器**（agent-browser 0.29.1，在本機建置的網站上；題目頁的 Browser panel 與 Network panel 都打開看過，不是只看 Code panel）加上 **terminal**。其餘各列只有 terminal。PR 的 preview deployment 沒有拿來當證據：上游自己的網站兩份說明頁都在，看不到這項行為。
- **HEAD**：`35cf7a3a540018571de6c43a531e3c84e1375b60`。之後的 commit 只加紀錄（見最後一節）。
- **做法**：從工作樹 `git clone` 到兩個拋棄式資料夾，`node_modules` 用 `cp -Rc` 複製；fixture 只在那裡。每個指令單獨執行、不接 pipe，輸出與 exit code 由腳本逐筆附加到原始檔。原始檔與截圖在 session 的 scratchpad，沒有 commit。
- **沒有做**：沒有建立 tag、沒有登入 npm、沒有發布、沒有推送 fixture。Windows 與 Linux 的瀏覽器沒有看。

```text
HEAD 35cf7a3a540018571de6c43a531e3c84e1375b60
2026-12-27 11:47:42 +0800
macOS 27.2.1, Node v24.22.3, pnpm 10.28.0, git 2.54.0, rustc 1.94.0, wasm-pack 0.14.0, agent-browser 0.29.1
GITHUB_REPOSITORY, WXL_EXPECT_UPSTREAM: unset
disk: 12 GiB free before the build, 11 after
```

## V5：產生骨架（terminal）

`pnpm prepare` 先裝好 pre-commit hook，fixture 的 commit 有經過 hook。`door-is-open` 帶有 `description`。

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| A1 | `rm -r platform/en/challenge/door-is-open`，`pnpm redirects:generate`，`git add -A`，`git commit -F <file>` | 0 | `/en/c/001` 改指 `/challenge/door-is-open/`；hook 印 `✓ door-is-open`；`git status` 乾淨 |
| A2 | `pnpm create:translation --name door-is-open --locale en` | 0 | stdout 是標準字串的四行；stderr 空 |
| A3 | `git status --porcelain -uall` | 0 | 只有 ` M platform/public/_redirects` 與 `?? platform/en/challenge/door-is-open/index.md` |
| A4 | `pnpm redirects:generate`，再用 `cmp` 比對 A2 之後的檔案 | 0 | 相同；`/en/c/001` 回到 `/en/challenge/door-is-open/`，檔案的 blob 也回到刪除之前的 `ea5ca03` |
| A5 | `head -12 platform/en/challenge/door-is-open/index.md` | 0 | 前置資料照抄，接著空行、提示段落、空行、`# 知的必要` |
| A6 | A2 的指令再跑一次 | 1 | stderr `Error: Translation already exists: platform/en/challenge/door-is-open`；`git status` 與 A3 相同 |
| A7 | `pnpm build` | 0 | `✓ rendering pages...` |

## V5：頁面（瀏覽器，`pnpm docs:preview`，1400×900）

先在 `/favicon.svg` 清掉 `localStorage`，再設 `wxl-locale` 為 `en`。沒有出現解題紀錄沿用確認。

| 列 | 頁面 | 看到的 | 結果 |
|---|---|---|---|
| B1 | `/en/challenge/door-is-open/` | 說明頁的第一塊是提示段落（`blockquote` 前面沒有其他元素），下一個元素是標題「知的必要」；網頁語言 `en-US` | 通過 |
| B2 | 同頁的 Browser panel | FileHub 自己的登入頁：標題 FileHub、Username、Password、Sign in，樣式正常 | 通過 |
| B3 | 同頁的 Network panel | `1 request`：`1 GET / 200 3ms` | 通過 |
| B4 | `/en/challenges` | `#001 知的必要`，連到 `/en/challenge/door-is-open/`；四題都沒有「Traditional Chinese only」 | 通過 |
| B5（對照） | 刪掉 `staff-only` 的英文說明頁再建置，`/en/challenges` | `staff-only` 有「Traditional Chinese only」，`door-is-open` 沒有，所以 B4 的「沒有」不是因為標記本來就不會出現 | 通過 |

截圖（沒有 commit）：`page.png` 左邊是提示段落與中文委託書、右邊是 Browser panel 的 FileHub 登入頁；`network.png` 是同一頁的 Network panel；`list.png` 是英文清單，第一題的標題與摘要是中文。

## V5：壞連結（terminal）

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| C1 | 在骨架加上 `[missing](./missing.md)`，`pnpm docs:build` | 1 | `(!) Found dead link ./missing in file …/platform/en/challenge/door-is-open/index.md`、`[vitepress] 1 dead link(s) found.` |

## 計畫以外，用真正的指令跑（terminal，第二個 clone）

指令是 `node --experimental-strip-types scripts/create-translation.ts --name staff-only --locale en`，D1 與 D5 另寫。

| 列 | 情況 | exit | 結果 |
|---|---|---|---|
| D1 | `pnpm create:translation`，沒有參數 | 1 | 缺少 `--name` 的訊息與用法 |
| D2 | 主語系說明頁 mode 000 | 1 | 專屬訊息，`(EACCES)`，相對路徑 |
| D3 | `platform/en/challenge` mode 555 | 3 | 標準字串，`(EACCES)`；資料夾裡沒有 `staff-only`。這是狀態 3 在真正的檔案系統錯誤下的證據 |
| D4 | `_redirects` 是連到 clone 外面的連結 | 2 | D24 的文字；連結還在，目標檔的 SHA-1 前後相同 |
| D5 | `range.json` 改成 `en`，刪掉中文說明頁，`--locale zh-TW` | 0 | 中文的提示段落；`/zh-TW/c/002` 指到 `/zh-TW/challenge/staff-only/`；`challenge:validate staff-only` 全部通過 |
| D6 | 接著 `--locale en` | 1 | `en is this range's primary locale; …`，沒有用法 |
| D7 | 目標是一個檔案，`platform/en/challenge` mode 444 | 3 | 檔案沒有被動，但訊息說「this run made it: delete it」，不是事實（SEC-6，要使用者決定） |
| D8 | 同上，`--name dist`，目標是已有的翻譯資料夾 | 3 | 同 D7；翻譯的內容沒有變 |

## 範圍外的發現重現：slug 叫 `dist`

| 指令 | exit | 結果 |
|---|---|---|
| `pnpm create:challenge --name dist --backend php --flag 'FLAG{stage8_only_fixture}'` | 0 | 建立成功，11 號，短連結也產生 |
| `pnpm challenge:validate dist` | 0 | 全部通過 |
| `pnpm docs:build` | 0 | 沒有警告，但沒有 `.vitepress/dist/challenge/dist/index.html` |
| 瀏覽器：`/challenge/dist/` | — | `404`、PAGE NOT FOUND |
| 瀏覽器：`/en/challenges` | — | 清單沒有這一題 |

老師會看到驗證全過、發出去的短連結卻是 404。`create:challenge` 原本就這樣，不是這張票造成的；本票不修，列為候選票。

## RP0（`docs/agents/release.md`）

先執行 `pnpm --dir create-wxl install --frozen-lockfile`（exit 0，Already up to date）。

- (a) `npm pkg get repository`（在 `create-wxl/`）：exit 0，`type` 為 `git`，`url` 為 `git+https://github.com/BrowserLaboratory/wxl-platform.git`，`directory` 為 `create-wxl`。
- (b) `node scripts/check-publish.mjs`（在 `create-wxl/`）：exit 1，`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`。沒有執行 `prepare-dist.mjs`，所以沒有東西要清。
- (c) PR 的 CI：記在票的 Comments。
