# T-0087 第 8 階段

- **表面**：V1(a)～(d)、(f) 與 V2 是 **terminal**，用本機打包的 tarball 經 `npx` 執行，V1 的互動經 pseudo-terminal。V1(e) 是**瀏覽器**（agent-browser，在本機建置的英文靶場上），另外打開一個題目頁並看過 Browser panel。PR 的 preview deployment 是上游自己的網站，看不到這張票的行為，沒有拿來當證據。
- **HEAD**：`99373f0348ecc686a370456caa8ef0178d2eed20`，已推到票分支；產品程式最後一次變更是 `ce17cfb8464bea4c744fac028156ac4913f6ff17`。
- **做法**：從工作樹 `git clone` 到拋棄式資料夾、checkout 上面的 HEAD、`npm pack`。每個指令單獨執行、不接 pipe，由腳本把指令、時間、stdout、stderr 與 exit code 逐筆附加到原始檔。原始檔與截圖在 session 的 scratchpad，沒有 commit。`HOME` 是只有 git 身分的暫存資料夾。
- **連到外面的**：`codeload.github.com`（下載 HEAD 的封存檔）與 npm registry（`npx` 安裝 `tar` 與 `yaml`）。沒有登入 npm、沒有發布、沒有建立 repository 或 tag、沒有推送 fixture。

```text
HEAD 99373f0348ecc686a370456caa8ef0178d2eed20
2026-12-27, macOS, Node v24.22.3, npm 11.19.1, pnpm 10.28.0, git 2.54.0, rustc 1.94.0, wasm-pack 0.14.0, agent-browser 0.29.1
GITHUB_REPOSITORY, WXL_EXPECT_UPSTREAM: unset
tarball create-wxl-4.0.0.tgz, sha256 8b8fb9e1930dd0cdef7304cdfe331da60a32ee89da9a697021617f869b027ec9
disk: 11 GiB free before the builds, 10 after
```

下表的 `<tarball>` 是上面那個檔案；`create-wxl` 的指令都帶 `CREATE_WXL_COMMIT=<HEAD>`，stderr 因此都有 CW-W04。

## 打包（terminal）

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| P1 | `npm pack`（在 `create-wxl/`） | 0 | 43 個檔案，153.0 kB；`dist/redirects/` 的 7 個檔都在 |
| P2 | `cat dist/source.json` | 0 | `commit` 是 HEAD；`redirectsFiles` 有 7 筆 |

## V1：互動，S7 答 `1`

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| V1(a) | pseudo-terminal 裡 `npx --yes --package <tarball> create-wxl v1`，依序回答 `Ada`、`ada/my-range`、Enter、Enter、Enter、`1`、`y` | 0 | S5 的下一題就是 `Primary locale, the language at the site's root address: 1) en  2) zh-TW (Enter for zh-TW):`；摘要最後一行是 `  primary locale: "en"`，下一行是 `Apply these settings? [Y/n]`。與標準字串相同 |
| V1(b) | `cat v1/range.json` | 0 | 與 schema 相同，`primaryLocale` 是 `en`，`commit` 是 HEAD |
| V1(c) | `pnpm install --frozen-lockfile`；`pnpm redirects:generate`；`git status --porcelain`；`git diff --exit-code HEAD -- platform/public/_redirects` | 都是 0 | 狀態沒有輸出，沒有差異：第一個 commit 的檔案就是產生器的輸出 |
| V1(d) | `pnpm build` | 0 | WASM 與網站都建好，`✓ rendering pages...` |
| V1(e) | `pnpm docs:preview`，agent-browser 開 `/`，讀 `document.documentElement.lang` | 0 | `en-US`，HTTP 200；畫面是英文首頁 |
| V1(f) | `pnpm test --run`，分成兩個同時執行的指令：`tests/pre-commit-sh.test.ts`，以及其餘全部 | 0；**1** | 前者 262 通過；後者 7,267 通過、80 跳過、**4 失敗**，見下一節 |

## V1(f) 的 4 個失敗：既有的測試問題，與主語系無關

四個都在 `tests/unit/components/MergedNav.test.ts`（N04 與 S55 的「non-root base」）。測試把 `/my-range` 當成假的 base，並斷言複製出來的網址**不含** `/my-range`；V1 的 repository 剛好叫 `my-range`，靶場網址是 `https://ada.github.io/my-range`，所以一定失敗。這個檔最後一次變更是 T-0077（`18fd7a1`），本票沒有動它。

| 對照 | 指令 | exit | 結果 |
|---|---|---|---|
| 英文，`--repo ada/web-class` | `pnpm test --run tests/unit/components/MergedNav.test.ts` | 0 | 74 通過 |
| 繁中，`--repo ada/my-range`（V2(a) 的靶場） | 同上 | 1 | 4 失敗、70 通過 |
| 英文，`--repo ada/web-class` | `pnpm test --run --exclude tests/pre-commit-sh.test.ts` | 0 | **7,271 通過、80 跳過、0 失敗**；之前跑過 `pnpm redirects:generate`，`git status` 乾淨 |

所以 V1(f) 是由 `web-class` 那個英文靶場加上 V1 靶場的 `pre-commit-sh` 證明的。`web-class` 是用 `--primary-locale en` 非互動建立的，`.vitepress/wasm/` 從 V1 的靶場複製，沒有重新建置。

老師的 repository 名稱含有 `my-range` 時，第一次 CI 會因為這四個測試變紅。候選票，不在本票修。

## V2：非互動

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| V2(a) | `npx --yes --package <tarball> create-wxl v2a --author Ada --repo ada/my-range --host github-pages` | 0 | `range.json` 記 `zh-TW` |
| V2(a) | `cmp v2a/platform/public/_redirects <git show HEAD:…>` | 0 | 相同 |
| V2(b) | `npx --yes --package <tarball> create-wxl v2b --no-setup` | 0 | `range.json` 記 `zh-TW`；stdout 只有兩行 `Next:` |
| V2(b) | `cmp v2b/platform/public/_redirects <git show HEAD:…>` | 0 | 相同 |

## 計畫以外（瀏覽器，V1 的靶場）

| 列 | 頁面 | 看到的 |
|---|---|---|
| X1 | `/zh-TW/` | `lang` 是 `zh-TW` |
| X2 | 乾淨的 session 開 `/challenge/door-is-open/` | 留在這個網址，`lang` 是 `en-US`，標題「Need to Know」；Browser panel 顯示 FileHub 的登入頁（Username、Password、Sign in） |
| X3 | 同一個 session 先開 `/zh-TW/`，再開 X2 的網址 | 被帶到 `/zh-TW/challenge/door-is-open/`：這是語系偏好（0010），不是缺陷 |

## RP0

| 項 | 指令（在 clone 的 `create-wxl/`，`pnpm install --frozen-lockfile` 之後） | exit | 結果 |
|---|---|---|---|
| (a) | `npm pkg get repository` | 0 | `type` git、上游的網址、`directory` create-wxl |
| (b) | `node scripts/check-publish.mjs` | 1 | `checkPublish failed: X3 (no local tag v<version> exists at HEAD)` |
| (c) | PR 的 CI | — | 記在票的 Comments |

`create-wxl/dist/`、`LICENSE` 與 tarball 都只在 clone 裡，工作樹沒有留下。

## 沒有驗證

Windows 與 Linux 的 terminal（自動測試由 CI 跑）；GitHub 上真正的靶場與它的 CI；V1 的繁中介面（文字由測試逐字比對）；已發布的套件，因為這個功能還沒有發布。
