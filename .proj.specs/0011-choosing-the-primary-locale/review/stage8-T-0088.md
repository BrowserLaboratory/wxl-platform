# T-0088 第 8 階段

- **表面**：全部是 **terminal**。V3 是兩個從 GitHub `git clone` 的拋棄式 clone，執行過 `pnpm install`，`.git/hooks/pre-commit` 都在；V4 是本機打包的 tarball 經 `npx` 執行。沒有瀏覽器：這張票不改頁面，`en` 靶場的頁面由 T-0087 的 V1 看過。PR 的 preview deployment 是上游自己的網站，看不到這張票的行為，沒有拿來當證據。
- **HEAD**：`2ee1ecc9acd1f8628d453d1ef9b84b3b362ee2d4`，已推到票分支；產品程式最後一次變更是 `773e21437d5f64f6292e5b38ce1cfa851015e56c`，之後只改 skill 與紀錄。
- **做法**：每個指令單獨執行、不接 pipe，由腳本把指令、時間、stdout、stderr 與 exit code 逐筆附加到原始檔。原始檔在 session 的 scratchpad，沒有 commit。兩個 clone 先後執行，用完就刪。
- **連到外面的**：GitHub（clone 公開的票分支）與 npm registry（`npx` 安裝 `tar` 與 `yaml`；`pnpm install` 用本機的 store）。沒有登入 npm、沒有發布、沒有建立 repository 或 tag、沒有推送 fixture。

```text
HEAD 2ee1ecc9acd1f8628d453d1ef9b84b3b362ee2d4
2026-12-27, macOS, node v24.22.3, npm 11.19.1, pnpm 10.28.0, git 2.54.0
GITHUB_REPOSITORY, WXL_EXPECT_UPSTREAM: unset
tarball create-wxl-4.0.0.tgz, sha256 ba08e0f061828dd0204b35f3b02b8093dff853ea61b77bd356864fe05b11e15a
disk: 27 GiB free before and after
```

## 打包

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| P1 | `npm pack`（在工作樹的 `create-wxl/`） | 0 | 產生 tarball；`dist/` 與 `LICENSE` 之後刪除 |
| P2 | `cat dist/source.json` | 0 | `commit` 是 HEAD |

## V3，第一個 clone：沒有英文頁面的靶場改名

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| 準備 | `rm -r platform/en`、`pnpm redirects:generate`、`git add -A`、`git commit` | 都是 0 | hook 執行並通過，工作樹乾淨 |
| V3(a) | `pnpm fork:init --author Ada --repo ada/r --site-name S8` | 0 | `fork:init done — 7 file(s) changed`；清單裡有 `platform/zh-TW/index.md`，輸出沒有提到 `platform/en` |
| V3(a) | `grep -n "^  name:" platform/zh-TW/index.md` | 0 | `5:  name: "S8"` |
| V3(a) | `test ! -e platform/en`；`test ! -e range.json` | 都是 0 | 沒有補建英文頁面，也沒有寫 `range.json` |

## V3，第二個 clone：主語系改成英文

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| V3(b) | `pnpm fork:init --author Ada --repo ada/r --primary-locale en --dry-run` | 0 | `dry-run: 7 file(s) would change`，含 `range.json` 與 `_redirects`；`git status --porcelain` 沒有輸出 |
| V3(b) | 同一個指令，不帶 `--dry-run` | 0 | `fork:init done — 7 file(s) changed` |
| V3(b) | `cmp range.json <三行的內容>`；`xxd range.json` | 0 | 逐位元組是 `{⏎  "primaryLocale": "en"⏎}⏎` |
| V3(b) | 在輸出裡以整行比對 F6 的警告全文 | 0 | 1 行 |
| V3(b) | `pnpm redirects:generate`，再 `cmp` 執行前留的副本 | 0 | 相同：`fork:init` 寫的就是產生器的輸出 |
| V3(b) | `git add -A`、`git commit` | 0 | hook 通過 |
| V3(b) | `cmp <git show HEAD:platform/public/_redirects> <副本>` | 0 | commit 裡的檔案相同 |

## V4：同一個 clone，`git status --porcelain` 沒有輸出

指令都帶 `CREATE_WXL_COMMIT=<HEAD>`（照 spec 的第 8 階段計畫；UP-E04 在讀它之前就印出）。

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| V4(en) | `npx --yes --package <tarball> create-wxl upgrade --lang en` | 1 | stderr 只有 UP-E04 的英文，和標準字串逐字相同；工作樹仍乾淨 |
| V4(zh-TW) | 同上，`--lang zh-TW` | 1 | stderr 只有 UP-E04 的中文，逐字相同；工作樹仍乾淨 |

## 計畫以外：README「之後改主語系」的三個步驟

同一個 clone（主語系是 `en`），先刪掉並 commit `platform/zh-TW/challenge/just-a-preview/`。

| 列 | 指令 | exit | 結果 |
|---|---|---|---|
| X1 | `pnpm create:translation --name just-a-preview --locale zh-TW` | 0 | 建立翻譯骨架 |
| X1 | `pnpm fork:init --author Ada --repo ada/r --primary-locale zh-TW` | 0 | 只改 `range.json` 與 `_redirects` |
| X1 | 只 stage 這兩個檔案，`git commit` | 1 | hook 擋下：`… the index holds no Traditional Chinese brief …`，最後一行提醒 `git add` |
| X1 | `git add` 說明頁，再 `git commit` | 0 | 通過，工作樹乾淨 |
| X2 | 換了之後再執行 `create:translation … --locale zh-TW` | 1 | `Error: zh-TW is this range's primary locale; its brief is not a translation.` |
| X3 | `pnpm vitest run tests/unit/site/redirects-generated.test.ts` | 0 | 167 通過：靶場 CI 會跑的檢查是綠的 |

這次的說明頁沒有翻譯就 commit，只為了看 hook；它是拋棄式 clone。

## RP0

| 項 | 指令 | exit | 結果 |
|---|---|---|---|
| (a) | `npm pkg get repository`（在 `create-wxl/`） | 0 | type `git`、`git+https://github.com/BrowserLaboratory/wxl-platform.git`、directory `create-wxl` |
| (b) | `node scripts/check-publish.mjs` | 1 | `checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`：`dist/` 已先刪除 |
| (c) | PR 的 CI | 見票的 Comments | |
