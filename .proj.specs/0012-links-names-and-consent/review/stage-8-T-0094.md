# T-0094 第 8 階段

日期：2026-12-29，macOS，git 2.54.0，Node 24。拋棄式 clone，HEAD `c3fd447ad3018d09ebf6395915476913018fc3ca`，指令是真的 `pnpm` 與真的 `git commit`。**Windows 只有 CI；Linux 只有 CI。**

| 列 | 表面 | 結果 |
|---|---|---|
| N1、N2、N14、N16 | 指令 | 照規格拒絕，`git status` 沒有新檔案 |
| N19 | 指令，`PATH` 裡沒有 git；`/usr/bin/git` 找不到開發工具（`DEVELOPER_DIR` 模擬） | 各印自己的原因，題目建立了。結束碼 3 是因為這個 `PATH` 裡也沒有 `pnpm`，keygen 跑不起來，與這張票無關 |
| N20 | 指令，沒有 repository | 提示一行，建立，結束碼 0 |
| N21、N32 | 靶場在別人的 repository 裡 | GI1、GI4 都用上層的說法；`git init` 之後同一個名稱建立成功 |
| N22 | 空的 `.git`；不回應的 git | 修復句；**實際等了 10 秒**後拒絕 |
| N27、N28、N29、N33 | `challenge:validate` 與 hook | 未追蹤的 `logs` 失敗，`git add -f` 後通過；`src/.env` 讓檢查失敗，commit 被擋 |
| N5、N9、N12 | `dist` 存在時 | 驗證、`fork:init --primary-locale`、`pnpm build` 都停下並說明改名；只跑 `docs:build` 會成功，但沒有那一頁 |
| N41 | `dist` 編號 30 | 新題目得到 31 |
| N13 | 照訊息改名 | 驗證通過，`/c/030` 指到新名稱，`wasmModule` 是新名稱，commit 成立，`challenge:verify` 的 L1、L2、L3 都過 |
| N34 | 旁邊有被忽略的 `logs` 時 `pnpm build` | 照常完成，`logs` 也有頁面 |
| 頁面 | `vitepress preview` + Playwright 的 Chromium | 改名後的題目與 `door-is-open` 在 Browser 面板按 Go 都顯示登入頁，沒有 page error；舊網址 `/challenge/dist/` 是 404 |
| create-wxl | 打包後的 tarball | 用 v4.0.0 的 commit 建立靶場，再 `upgrade` 到這個 HEAD：結束碼 0，新模組都在；升級後的靶場拒絕 `dist` 與 `logs`，四題的檢查都過 |
| `git-runner.mjs` | 去掉註解比對 | 與 `efd25c3` 的雜湊相同 |

RP0：(a) `npm pkg get repository` 印出 type `git`、根 manifest 的網址、directory `create-wxl`；(b) `node scripts/check-publish.mjs` 結束碼 1，`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`；(c) 見 PR 的 CI。打包在拋棄式 clone 裡做，這裡沒有 `create-wxl/dist/` 要清。

**沒有涵蓋**：Cloudflare 上實際的短連結（只比對 `_redirects` 的文字）；真的沒裝過開發工具的 Mac；app 內建的瀏覽器面板載不進題目的 worker 腳本，兩題都一樣，所以改用 Playwright 的 Chromium，原因沒有追查。升級的案例指定 commit，不是正式版本。

## 輸出

```text
== N1 N2 N14 N16 (commands)
$ pnpm --silent create:challenge --name dist
Error: Invalid --name "dist". "dist" is reserved: the site never builds a page from a folder with that name.
Usage: pnpm create:challenge --name <slug> [--title <title>] [--backend flask|fastapi|php] [--difficulty easy|medium|hard] [--flag <flag>]
  exit 1
$ pnpm --silent create:translation --name dist --locale en
Error: Invalid --name "dist". "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, change the old n
Usage: pnpm create:translation --name <slug> --locale en|zh-TW
  exit 1
$ pnpm --silent create:challenge --name logs
Error: git ignores files this command would write, so they would never be committed:
  platform/challenge/logs/challenge.yaml (.gitignore:26: logs/)
  platform/challenge/logs/src/app.py (.gitignore:26: logs/)
  platform/challenge/logs/src/flag.txt (.gitignore:26: logs/)
  platform/zh-TW/challenge/logs/index.md (.gitignore:26: logs/)
Change the rule, or, if it is about the name, choose another. Nothing was written.
  exit 1
$ pnpm --silent create:challenge --name glob
Error: git ignores files this command would write, so they would never be committed:
  platform/challenge/glob/challenge.yaml (<tmp>/global.ignore:1: glob/)
  platform/challenge/glob/src/app.py (<tmp>/global.ignore:1: glob/)
  platform/challenge/glob/src/flag.txt (<tmp>/global.ignore:1: glob/)
  platform/zh-TW/challenge/glob/index.md (<tmp>/global.ignore:1: glob/)
The rule is in <tmp>/global.ignore: change it there, or choose another name. Nothing was written.
  exit 1
== N19 no git; N20 no repository; N22 damaged, slow git
$ node --experimental-strip-types --no-warnings scripts/create-translation.ts --name door-is-open --locale en
  exit 1
$ pnpm --silent create:challenge --name logs
Did not check git's ignore rules: git says this folder is in no repository.
✓ Scaffold created:
  platform/zh-TW/challenge/logs/index.md
  exit 0
$ pnpm --silent create:challenge --name other
Error: git could not say whether it ignores the files this command would write: the .git in this folder is not a repository git can use; repair or remove it
Nothing was written.
  exit 1
door-is-open
just-a-preview
logs
selected-excerpts
staff-only
$ node --experimental-strip-types --no-warnings scripts/create-challenge.ts --name slow
Error: git could not say whether it ignores the files this command would write: git did not answer within 10 seconds; run the command again
Nothing was written.
  exit 1
  seconds: 10
== macOS stand-in
$ node --experimental-strip-types --no-warnings scripts/create-translation.ts --name staff-only --locale fr
  exit 1

== N19: no git; macOS's stand-in without its tools
$ env PATH=/nonexistent node --experimental-strip-types --no-warnings scripts/create-challenge.ts --nam
Did not check git's ignore rules: git was not found.
✓ Scaffold created:
  platform/zh-TW/challenge/nogit/index.md
  platform/challenge/nogit/challenge.yaml
  exit 3
$ env PATH=<tmp>/st8/apple DEVELOPER_DIR=/nonexistent node 
Did not check git's ignore rules: git did not run, because macOS cannot use its developer tools.
✓ Scaffold created:
  platform/zh-TW/challenge/standin/index.md
  platform/challenge/standin/challenge.yaml
  exit 3
  ✓ git: not checked: git did not run, because macOS cannot use its developer tools
== N27 N28 N29 N32
  ✗ git: git ignores platform/challenge/logs/challenge.yaml (.gitignore:26: logs/); platform/zh-TW/challenge/logs/index.md (.gitignore:26: logs/); platform/challenge/logs/src/app.py (.gitignore:26: logs/); platform/challenge/log
  exit 1
  ✓ git: git ignores none of its files
  ✗ git: git ignores platform/challenge/door-is-open/src/.env (.gitignore:17: .env). Files git ignores are not in a commit, so the published site is built without them: rename the challenge, change 
$ git commit -qm x
[pre-commit] ✗ door-is-open
  - git: git ignores platform/challenge/door-is-open/src/.env (.gitignore:17: .env). Files git ignores are not in a commit, so the published site is built without them: rename the challenge, change the rule, or, for a file under s
  exit 1
== N21, N32: the range inside another repository
$ pnpm --silent create:challenge --name up
Error: git ignores files this command would write, so they would never be committed:
  platform/challenge/up/challenge.yaml (<tmp>/up/.gitignore:1: up/)
  platform/challenge/up/src/app.py (<tmp>/up/.gitignore:1: up/)
  platform/challenge/up/src/flag.txt (<tmp>/up/.gitignore:1: up/)
  platform/zh-TW/challenge/up/index.md (<tmp>/up/.gitignore:1: up/)
The rule belongs to the repository above this folder: change it there, or make this folder a repository of its own (git init). That settles only the rules from above: run the command again afterwards. Nothing was written.
  exit 1
  ✗ git: git ignores platform/challenge/up/challenge.yaml (<tmp>/up/.gitignore:1: up/); platform/zh-TW/challenge/up/index.md (<tmp>/up/.gitignore:1: up/); platform/challenge/up/src/app.py (<tmp>/up/.gitignore:1: up/); platform/challenge/up/src/flag.txt (<tmp>/up/.gitignore:1: up/). Files git ignores are not in a commit, so the published site is built without them: rename the challenge, change the rule in the repository above, or make this folder a repository of its own (git init), or, for a file under src/ the ch
$ pnpm --silent create:challenge --name up
✓ Scaffold created:
  platform/zh-TW/challenge/up/index.md
  exit 0
== N5 N9 N41 N12: dist there, number 30
$ pnpm --silent challenge:validate dist
Validating: dist
  ✗ name: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, chan
  Some checks FAILED.
  exit 1
$ pnpm --silent fork:init --repo a/b --name ab --host github-pages --primary-locale en
✗ missing required flag: --author <name>
  exit 1
$ pnpm --silent create:challenge --name foo
✓ Scaffold created:
  exit 2
number: 31
?? platform/challenge/foo/
?? platform/zh-TW/challenge/foo/
$ pnpm --silent redirects:generate
redirects: challenge slug "dist" is refused: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts
  exit 1

== N9
$ pnpm --silent fork:init --repo a/b --name ab --author T --host github-pages --primary-locale en
✗ A11: platform/public/_redirects: redirects: challenge slug "dist" is refused: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/di
  exit 1
== N12
$ pnpm --silent build
[obfs]  wasm-mutate applied (seed=3418085659)
[done]  staff-only
        wasmModule: /challenge/staff-only/runtime.wasm
        payload: 18739 bytes, 2 entries
redirects: challenge slug "dist" is refused: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts
  exit 1
$ pnpm --silent docs:build
[32m✓[0m building client + server bundles...
- rendering pages...
[32m✓[0m rendering pages...
build complete in 6.29s.
  exit 0
runtime.wasm
index.html
runtime.wasm
== N13: rename as the message says, tests/challenges spec included; N34: an ignored challenge beside it
$ pnpm --silent challenge:validate renamed
  ✓ structure: only src/ and challenge.yaml
  ✓ git: git ignores none of its files
  ✓ brief (zh-TW): platform/zh-TW/challenge/renamed/index.md
  All checks passed.
  exit 0
$ pnpm --silent build
[32m✓[0m rendering pages...
build complete in 5.30s.
  exit 0
/c/030              /challenge/renamed/               302
/en/c/030           /challenge/renamed/               302
/zh/c/030           /challenge/renamed/               302
/zh-TW/c/030        /challenge/renamed/               302
wasmModule: /challenge/renamed/runtime.wasm
.vitepress/dist/challenge/logs:
index.html
runtime.wasm

.vitepress/dist/challenge/renamed:
index.html
runtime.wasm
$ git commit -qm renamed
[pre-commit] ✓ renamed
[pre-commit] platform/public/_redirects: replaced your version with the one generated from the staged challenges. It is generated; do not edit it by hand.
  exit 0
$ pnpm --silent challenge:verify renamed
✓ L1 passed
✓ L2 passed
✓ L3 passed
verified: renamed (L1 L2 L3)
  exit 0
```

升級：

```text
CW-W04: using the override commit "c3fd447ad3018d09ebf6395915476913018fc3ca"; this is not a release and is meant for testing.
R1: create-wxl "4.0.0"; base "4.0.0" (commit "b49efa7803b0798a65c591e974206987be0ce6a2"); target "4.0.0" (commit "c3fd447ad3018d09ebf6395915476913018fc3ca")
R2: updated 46 added 17 deleted 0
R3: UP-A12: upstream changed files pnpm fork:init writes. After resolving every attention item, rerun pnpm fork:init with the range's original arguments; for a range with a deploy workflow, this also 
R4: run git status and git diff
R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items
R4: run pnpm install
R4: build and test
R4: commit
R4: push a new v* tag to deploy
R5: to undo the whole upgrade before making other changes, run git checkout -- . && git clean -fd
```


# 補記：最終的程式（第十三次決議 V13）

日期：2026-12-29。拋棄式 clone，HEAD `03ddcdefd4f799b6de76d2473395442b1899bd38`，macOS，git 2.54.0。產品程式最後一次改動是 `2a0dbd9`；在這個 commit 之後只有文件。上面第一份紀錄停在 `c3fd447`，之後的 `79e1eca`、`a077c41`、`2a0dbd9` 由這一節補上。每一項都是真的 `git commit` 觸發真的 hook，或真的執行指令。

| 操作 | 結果 |
|---|---|
| 普通的修改 | commit 成立 |
| 旁邊有會打包、被忽略的 `src/.env`；在 linked worktree 裡也一樣 | 拒絕，指名規則 |
| `logs` 移出 index、資料夾留著 | `(removed)`，commit 成立 |
| 只把一個來源檔換成連結（`T`） | 拒絕，指名 |
| 說明頁資料夾換成連結；新題目的兩個資料夾都是連結 | 拒絕，指名 |
| `core.symlinks=false`，index 有連結、磁碟上是一般檔案，同一題有十二個被忽略的檔案 | 拒絕；指名 1 個連結與 9 個檔案，`and 3 more` |
| `.git` 設成 000 | 建立指令拒絕，說檢查權限或修復，沒有提到移除 |
| `GIT_DIR` 指到不存在的地方 | 拒絕，照印 git 的原文 |
| `GIT_LITERAL_PATHSPECS=1` | 照常問到答案，`logs` 被拒絕並指名規則 |

**沒有重做**：建置、L3、瀏覽器與 create-wxl 的升級。後三個 commit 沒有改到產生器、create-wxl 的程式與網站。

```text
HEAD 03ddcdefd4f799b6de76d2473395442b1899bd38
- an ordinary change
  exit 0, commit made: yes
    [pre-commit] ✓ door-is-open
- an ignored file that is packed
  exit 1, commit made: no
    [pre-commit] ✗ door-is-open
      - git: git ignores platform/challenge/door-is-open/src/.env (.gitignore:17: .env). Files git ignores are not in a commit, so the published site is built without them: rename the challenge, change the rule, or, for a file under s
- logs taken out of the index, its folder stays
  exit 0, commit made: yes
    [pre-commit] ⊘ logs (removed)
    [pre-commit] ✓ logs
  staged: T	platform/challenge/door-is-open/src/note.txt
- a source file becomes a link
  exit 1, commit made: no
    [pre-commit] ✗ door-is-open
      - git: src/note.txt is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
- a brief folder becomes a link
  exit 1, commit made: no
    [pre-commit] ✗ door-is-open
      - git: platform/en/challenge/door-is-open is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
- a new challenge, both folders links
  exit 1, commit made: no
    [pre-commit] ✗ fresh
      - git: platform/challenge/fresh is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there; platform/zh-TW/challenge/fresh is a symbolic link, so what the challenge packs is not 
  on disk: Regular File; in the index: 120000
- core.symlinks false, a hidden link and twelve ignored files
  exit 1, commit made: no
    links named: 1, files named: 9, and 3 more
== linked worktree
- an ignored file, from a linked worktree
  exit 1, commit made: no
    [pre-commit] ✗ door-is-open
      - git: git ignores platform/challenge/door-is-open/src/.env (.gitignore:17: .env). Files git ignores are not in a commit, so the published site is built without them: rename the challenge, change the rule, or, for a file under s
== the commands
- .git without permission
  exit 1
    Error: git could not say whether it ignores the files this command would write: the .git in this folder is not a repository git can use; check its permissions or repair it
    Nothing was written.
- GIT_DIR names nothing
  exit 1
    Error: git could not say whether it ignores the files this command would write: fatal: not a git repository: '/nonexistent'
    Nothing was written.
- GIT_LITERAL_PATHSPECS=1, a name git ignores
  exit 1
    Error: git ignores files this command would write, so they would never be committed:
      platform/challenge/logs/challenge.yaml (.gitignore:26: logs/)
      platform/challenge/logs/src/app.py (.gitignore:26: logs/)
```
