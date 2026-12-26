# 第 8 階段驗證：T-0085

## 範圍與表面

- 日期：2026-12-27。產品程式的 commit：`65958ea7501c7a12f818db995939a7b0fd7892b8`（已推送的票分支 head）；打包前這個 clone 的工作樹是乾淨的。
- 環境：macOS 27.2.1、Node v24.22.3、npm 11.19.1、pnpm 10.28.0、git 2.54.0；沒有設定 `GITHUB_REPOSITORY` 與 `WXL_EXPECT_UPSTREAM`；資料碟剩 13 GiB。
- tarball：在這個 commit 的 clone 裡 `npm pack`，`create-wxl-4.0.0.tgz`，SHA-256 `dc7daed9181750b3d7f91bbbd7e65445b68fa8799323049e654f3c47b175dbed`；包內 `dist/source.json` 的 commit 是同一個。
- 表面都是 **terminal**：`npx --yes --package <tarball> create-wxl …`。分成兩種來源：
  - **真的下載**：從 `codeload.github.com` 取 base 與 target。
  - **本機壓縮檔**：用 `NODE_OPTIONS=--import=<local-fetch.mjs>` 換掉 `fetch`，只回答兩個網址，其他一律拒絕。tarball 本身沒有改。
- **本機壓縮檔的列沒有涵蓋**：下載本身，以及真正的發布版。新的 R4 行只有在上游的 `_redirects` 從 base 到 target 有變、而且不跨版面時才會出現；上游這個檔從 `v4.0.0` 起沒有變，所以現在沒有辦法在真實 host 上觸發。
- 沒有涵蓋：Windows 與 Linux 的終端機（由 CI 的套件涵蓋同樣的行為）、`pnpm range:upgrade` 經過 npm registry 的路徑（要等發布）。

## 結果

每個指令單獨執行、不接 pipe，stdout、stderr 與 exit code 分開記錄。

| 列 | 靶場 | 來源 | 指令（`create-wxl` 之後） | 預期 | 結果 |
|---|---|---|---|---|---|
| A | `range.json` 是 `{"primaryLocale":"en"}` | 不下載 | `upgrade --lang en`、`--lang zh-TW` | UP-E04 新文字、exit 1、沒有寫入 | 通過：兩個都 exit 1，`git status --porcelain` 沒有輸出 |
| B | 沒有 `range.json` | 不下載 | 同上 | 同 A | 通過 |
| C | `{"upstream":null}` | 不下載 | 同上 | UP-E06 `upstream`、exit 1、沒有寫入 | 通過 |
| D | `{"primaryLocale":"en"}`，`_redirects` 是 `en` 的版本 | 真的下載：`v4.0.0` → `65958ea` | `upgrade --lang en --from 4.0.0` | exit 0；`range.json` 多了 `upstream`，`primaryLocale` 不變；上游沒改 `_redirects`，所以沒有新的一行 | 通過 |
| E1 | 4.0.0 的 `en` 靶場 | 本機壓縮檔：`v4.0.0` → 多一道 11 號題目 | `upgrade --lang en` | UP-A1 與新的 R4 行，在 build and test 之前 | 通過 |
| E1 續 | 同一個靶場 | — | `node --experimental-strip-types scripts/generate-redirects.ts`（`pnpm redirects:generate` 執行的程式） | 衝突標記消失，11 號題目的規則是 `en` 的寫法 | 通過：exit 0，標記 0 個 |
| E2 | 同 E1 | 本機壓縮檔 | `upgrade --lang zh-TW` | 同 E1，中文 | 通過 |
| F | 4.0.0 的 `zh-TW` 靶場，多一個自己的頂層資料夾 | 本機壓縮檔 | `upgrade --lang en` | 合併乾淨、沒有 R3，仍有新的 R4 行 | 通過：標記 0 個 |
| H | 3.1.1 的靶場，`_redirects` 多一條老師的規則 | 真的下載：`v3.1.1` → `65958ea` | `upgrade --lang en` | 跨版面：只有 0010 D120 那一行 | 通過：`_redirects` 有 UP-A1，含 `redirects:generate` 的只有 D120 那一行 |

D、E1、E2、F、H 都設了 `CREATE_WXL_COMMIT`（target 的 commit），所以先印 CW-W04。

### 原文

A 與 B（英文、繁中）：

```text
UP-E04: this range does not record which upstream version it came from (range.json is missing or has no "upstream"), and no --from was given; pass --from <version> or --from <commit>.
UP-E04：這個靶場沒有記下它從哪一版上游建立（沒有 range.json，或裡面沒有 "upstream"），也沒有帶 --from；請帶上 --from <version> 或 --from <commit>。
```

C：

```text
UP-E06: range.json is invalid ("upstream").
UP-E06：range.json 不合法（"upstream"）。
```

E1：

```text
R1: create-wxl "4.0.0"; base "4.0.0" (commit "b49efa7803b0798a65c591e974206987be0ce6a2"); target "4.0.0" (commit "da7b1acd7a182ad475ea9b6d831eb65886c6bd14")
R2: updated 0 added 5 deleted 0
R3: UP-A1: a conflict was written, marked with three labels (range, the base version, the target version). "platform/public/_redirects"
R4: run git status and git diff
R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items
R4: in a conflict block, the section after ||||||| is the text of the base version in R1; if that base is not the version the range came from, run the R5 commands first
R4: once every other conflict is resolved, run pnpm redirects:generate to settle platform/public/_redirects; it is a generated file, so do not merge it by hand
R4: build and test
R4: commit
R5: to undo the whole upgrade before making other changes, run git checkout -- . && git clean -fd
```

E2 的 R4：

```text
R4: 執行 git status 與 git diff
R4: 處理上面的衝突標記（搜尋 <<<<<<<）與其他注意項目
R4: 衝突區塊裡 ||||||| 之後的段落是 R1 所列 base 版本的內容；如果這個 base 不是靶場原本所依據的版本，請先執行 R5 的指令
R4: 其他衝突都處理完之後，執行 pnpm redirects:generate 來處理 platform/public/_redirects；它是自動產生的檔案，請不要手動合併
R4: build 並測試
R4: commit
```

F 的 R2 到 R4：

```text
R2: updated 1 added 5 deleted 0
R4: run git status and git diff
R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items
R4: once every other conflict is resolved, run pnpm redirects:generate to settle platform/public/_redirects; it is a generated file, so do not merge it by hand
R4: build and test
R4: commit
```

H 的 R4：

```text
R4: run git status and git diff
R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items
R4: in a conflict block, the section after ||||||| is the text of the base version in R1; if that base is not the version the range came from, run the R5 commands first
R4: this upgrade moved the range to the locale-folder layout, so UP-A12 is expected: rerun pnpm fork:init as it says
R4: run pnpm install
R4: run pnpm redirects:generate, since _redirects follows the range's primary locale
R4: build and test
R4: commit
```

## RP0（`docs/agents/release.md`）

在同一個 clone（`65958ea`）裡，`pnpm --dir create-wxl install --frozen-lockfile`（exit 0）之後：

- (a) `npm pkg get repository`，exit 0：`type` 是 `git`，`url` 是 `git+https://github.com/BrowserLaboratory/wxl-platform.git`，`directory` 是 `create-wxl`。
- (b) `node scripts/check-publish.mjs`，exit 1：`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`。
- (c) PR 的 CI：記在票的 Comments。

沒有做任何發布動作。`dist/` 與 `LICENSE` 只存在於暫存 clone，checkout 裡沒有產生。

## 重做

`$S` 是一個空的暫存資料夾，`$S/up` 是這個 repo 在上述 commit 的 clone，`<main>/node_modules` 是裝好相依套件的 checkout。先在 `$S/up/create-wxl` 執行 `npm ci` 或 `pnpm install --frozen-lockfile`，再 `npm pack --pack-destination $S`。

1. 本機 target：在 `$S/up` checkout `v4.0.0`，把 `platform/challenge/staff-only` 與兩個語系的說明頁複製成 `new-one`，`number` 改為 11，執行產生器並 commit（這次是 `da7b1ac`，只存在本機）。再用 `git archive --format=tar.gz --prefix=wxl-platform-<commit>/` 各做一份 `v4.0.0` 與這個 commit 的壓縮檔。
2. 靶場：`CREATE_WXL_COMMIT=<v4.0.0 或 v3.1.1 的 commit> npx --yes --package $S/create-wxl-4.0.0.tgz create-wxl <資料夾> --no-setup`，再 `git init` 並 commit。3.1.1 的靶場要把 `range.json` 的 `version` 改成 `3.1.1`。各列依表修改後 commit。
3. `local-fetch.mjs`：

```js
// preload: answers only the two codeload URLs below from local git archives; anything else is refused
import { readFileSync } from 'node:fs'
const M = { 'refs/tags/v4.0.0': 'base.tgz', 'da7b1acd7a182ad475ea9b6d831eb65886c6bd14': 'target.tgz' }
globalThis.fetch = async (url) => {
  const ref = String(url).replace('https://codeload.github.com/BrowserLaboratory/wxl-platform/tar.gz/', '')
  if (M[ref] === undefined) throw new Error('local-fetch: refused ' + url)
  return new Response(readFileSync('$S/' + M[ref]), { status: 200 })
}
```
