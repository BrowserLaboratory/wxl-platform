# T-0084 第 8 階段

- **表面**：terminal。這張票沒有改任何頁面，所以沒有驗證瀏覽器，也沒有檢查 preview deployment 的內容。
- **HEAD**：`2d8ac07e0c0dd037abe211837133e09bb09e4460`（已併入 `main` 的 `b1711d0326cb3452cd24912dc720d5ef9257e2ce`）。之後的 commit 只加紀錄。
- **做法**：從 GitHub clone 到拋棄式資料夾（下面寫成 `<s8>`），相依套件用 `cp -Rc` 複製。每個指令單獨執行、不接 pipe，stdout、stderr 與 exit code 各存一檔；原始檔案在 session 的 scratchpad，沒有 commit。
- **沒有做**：沒有建立 tag、沒有登入 npm、沒有發布。X3 之後的發布檢查需要 tag，所以 X7、X8 只有測試與 C1 的證據，沒有在真正的 release 上跑過。

```text
HEAD 2d8ac07e0c0dd037abe211837133e09bb09e4460
compared base b1711d0326cb3452cd24912dc720d5ef9257e2ce
node v24.22.3 npm 11.19.1 pnpm 10.28.0 git git version 2.54.0
ProductName:		macOS
ProductVersion:		27.2.1
BuildVersion:		26B131
GITHUB_REPOSITORY, WXL_EXPECT_UPSTREAM: unset
Filesystem   1G-blocks Used Available Capacity iused     ifree %iused  Mounted on
/dev/disk3s5       228  188        13    94% 6600949 139944360    5%   /System/Volumes/Data
Sun Dec 27 03:29:20 CST 2026
307ceee71eaa90100931559f04c7b68bb57b96d7f23ce924bb4f2e2ada43060d  <s8>/t/base/create-wxl-4.0.0.tgz
9fc06b7af8c7cf4c7b6381861966d49cf63ae7a222a8d41827b88ba577920ca2  <s8>/t/head/create-wxl-4.0.0.tgz
```

A 組與 D 組的環境沒有設定 `CREATE_WXL_COMMIT`；B4、B5 設為上面的 HEAD。

| 列 | 內容 | 指令 | exit | 預期 | 判定依據 | 結果 |
|---|---|---|---|---|---|---|
| A0-control | 對照：沒有連結時正常重寫，`git status` 乾淨 | `pnpm redirects:generate` | 0 | 0 | `✓ Wrote <s8>/head/platform/public/_redirects` | 通過 |
| A1-file-link | `_redirects` 是連結 | `pnpm redirects:generate` | 1 | 1 | stderr `redirects: platform/public/_redirects is not a regular file`；目標檔內容仍是 `KEEP`，連結還在 | 通過 |
| A1b-build | 同上，跑 `pnpm build` | `pnpm build` | 1 | 1 | stderr 有同一句；build 停下 | 通過 |
| A2-directory | `_redirects` 是目錄 | `pnpm redirects:generate` | 1 | 1 | stderr 同 A1 | 通過 |
| A3-public-link | `platform/public` 是連結 | `pnpm redirects:generate` | 1 | 1 | stderr `redirects: platform/public is not a directory`；目標資料夾裡的 `_redirects` 以 `cmp` 比對不變 | 通過 |
| A4-public-dangling | `platform/public` 是懸空連結 | `pnpm redirects:generate` | 1 | 1 | stderr 同 A3；連結指向的資料夾沒有被建立 | 通過 |
| B1-pack-head | 打包票的 HEAD | `npm pack` | 0 | 0 | `create-wxl-4.0.0.tgz` | 通過 |
| B1-pack-base | 打包比較基準 `b1711d0`（`main`） | `npm pack` | 0 | 0 | `create-wxl-4.0.0.tgz` | 通過 |
| B2-list | tarball 的檔案 | `tar -tzf <s8>/t/head/create-wxl-4.0.0.tgz` | 0 | 0 | `package/dist/redirects/` 底下 7 個檔案，與 test plan 的 Notes 3 相同 | 通過 |
| B3-hashes | 解開後重算雜湊 | `node <s8>/hash.mjs <s8>/x/package` | 0 | 0 | 7 行 `ok`，數量也是 7 | 通過 |
| B4-create-head | 用票的 tarball 建立靶場 | `npx --yes --package <s8>/t/head/create-wxl-4.0.0.tgz create-wxl range --author Stage Eight --repo wxl-test/s8 --host cloudflare-pages --origin https://s8.example.pages.dev --lang en` | 0 | 0 | `Next:` 的步驟；第一個 commit `Create range from WXL 4.0.0` | 通過 |
| B4-create-base | 用基準的 tarball 建立靶場 | `npx --yes --package <s8>/t/base/create-wxl-4.0.0.tgz create-wxl range --author Stage Eight --repo wxl-test/s8 --host cloudflare-pages --origin https://s8.example.pages.dev --lang en` | 0 | 0 | 同上 | 通過 |
| B5-nosetup-head | `--no-setup`，票 | `npx --yes --package <s8>/t/head/create-wxl-4.0.0.tgz create-wxl raw --no-setup --lang en` | 0 | 0 | `Next: cd raw` | 通過 |
| B5-nosetup-base | `--no-setup`，基準 | `npx --yes --package <s8>/t/base/create-wxl-4.0.0.tgz create-wxl raw --no-setup --lang en` | 0 | 0 | 同上 | 通過 |
| B6-diff-range | 兩個靶場逐檔比較 | `diff -r --exclude=.git r/head/range r/base/range` | 0 | 0 | 沒有輸出，完全相同；`_redirects` 與 archive 的相同 | 通過 |
| B6-diff-raw | 兩個 `--no-setup` 靶場逐檔比較 | `diff -r r/head/raw r/base/raw` | 0 | 0 | 沒有輸出，完全相同 | 通過 |
| C1-archive-locales | 套件裡的產生器，對 `git archive HEAD` 產生每個語系 | `node --experimental-strip-types <s8>/locales.mjs <s8>/x/package <s8>/arch <s8>/head` | 0 | 0 | `en` 3,492 位元組、`zh-TW` 4,503 位元組，都與 repository 的產生器相同；`zh-TW` 也與已 commit 的檔案相同 | 通過 |
| C2-altered-create | 改動套件裡的 `locales.mjs` 後建立靶場 | `node <s8>/x/package/bin/create-wxl.mjs range --no-setup --lang en` | 1 | 1 | stderr `CW-E13: the create-wxl package is broken. …`；資料夾裡沒有多出東西 | 通過 |
| C2-altered-upgrade | 同上，`upgrade`，中文環境 | `node <s8>/x/package/bin/create-wxl.mjs upgrade` | 1 | 1 | stderr `CW-E13：套件已損壞，請改用 npm create wxl@latest 重試。` | 通過 |
| D-a-repository | RP0 (a) | `npm pkg get repository` | 0 | 0 | `repository`：type `git`、`git+https://github.com/BrowserLaboratory/wxl-platform.git`、directory `create-wxl` | 通過 |
| D-b-check-publish | RP0 (b)，沒有 `dist/` | `node scripts/check-publish.mjs` | 1 | 1 | `checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)` | 通過 |
| D-b-check-publish-prepared | RP0 (b)，`dist/` 已由 `npm pack` 產生 | `node scripts/check-publish.mjs` | 1 | 1 | `checkPublish failed: X3 (no local tag v<version> exists at HEAD)` | 通過 |

RP0 (c) 是 PR 自己的 CI，結果記在票裡。

## 套件

| 範圍 | HEAD | 指令 | 結果 |
|---|---|---|---|
| 根目錄全套 | `bde4adf`（併入 `main` 之前） | `GITHUB_REPOSITORY=BrowserLaboratory/wxl-platform WXL_EXPECT_UPSTREAM=true CI=true pnpm test --run` | 155 個檔案，7,566 通過，0 失敗，0 跳過；併入後以 CI 為準 |
| 根目錄受影響的部分 | `2d8ac07` | 同上，加上 `tests/unit/site tests/unit/scripts tests/unit/workflows tests/pre-commit-sh.test.ts` | 53 個檔案，4,082 通過 |
| create-wxl 全套 | `2d8ac07` | `pnpm --dir create-wxl test` | 47 個檔案，1,335 通過，0 失敗，2 個既有的跳過 |
| mutation | `2d8ac07` | `python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0084.py 1/4`（到 `4/4`） | 42 個全部變紅 |

全套都用 JSON reporter 輸出，沒有出現 `STACK_TRACE_ERROR` 逾時。執行前的可用空間是 12～13 GiB。
