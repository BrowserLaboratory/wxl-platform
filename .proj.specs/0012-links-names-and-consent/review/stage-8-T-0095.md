# T-0095 第 8 階段

日期：2026-12-29，macOS，git 2.54.0，Node 24.22.3，bash 3.2.57。推上去的 HEAD `f218dcbf9e40354deab84fb2f7160feba2d6da2d` 的拋棄式 clone。**Linux 與 Windows 只有 CI。**
重跑：[`stage-8-T-0095.sh`](stage-8-T-0095.sh)、[`stage-8-T-0095-create-wxl.sh`](stage-8-T-0095-create-wxl.sh)，用法在檔頭。每一案一個新的 clone，外面的目標每次逐位元組比對。`node_modules` 是連結，hook 由 `core.hooksPath` 掛上，內容就是 `bash scripts/pre-commit.sh`；不是 `simple-git-hooks` 裝的那一份。

| 列 | 表面 | 結果 |
|---|---|---|
| L3、L4（含 FIFO）、L5、L8、L10、L16 | `pnpm fork:init`，執行與預覽 | A0 指名，結束碼 1，什麼都沒改，外面沒變 |
| L17 | `pnpm fork:init --rebrand` | 結束碼 0，列出連結，外面沒變 |
| P1～P4 | 同上 | 清單與句子各用自己的時態；預覽時檔案還在 |
| L21、L22、L26 | 真的 `git commit` | HK1，沒有 commit，工作目錄、index、stash 都沒變，外面沒變 |
| L31 | 真的 `git commit`；stash 弄丟資料夾後驗證拒絕、SIGINT；不必 stash 而 `git add` 失敗 | 內容、權限、stash 都和之前相同；假 `git` 確認被呼叫 |
| L32 | 真的 `git commit`，stash 放不回去 | W9，`_redirects` 是產生的內容 |
| L33 | 真的 `git commit`；push 之後存新版，驗證拒絕、`git add` 失敗 | 新版在原位、HK3 的路徑上是舊版；舊版放回、HK6 的路徑上是新版 |
| L34 | `git commit 2>&1 \| head -1`；`stash drop` 失敗 | commit 成立，沒有多的 stash；HK8，commit 成立，照訊息的兩步刪得掉 |
| P9 | 真的 `git commit` | W3 逐字，commit 成立 |
| L20 | 打包後的 create-wxl | 結束碼 0，沒有 A0，第一個 commit 成立 |
| L30 | 打包後的 create-wxl，引擎開始前拿掉 `README.md` 的讀取權限 | CW-E12，A0 全文在一行 |

合計 104 項檢查，0 項失敗（`fork:init` 54、hook 50），另加 create-wxl 兩案。

RP0：(a) `npm pkg get repository` 印出 type `git`、根 manifest 的網址、directory `create-wxl`；(b) `node scripts/check-publish.mjs` 結束碼 1，`checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)`；(c) 這個 HEAD 的 CI 全綠：`test`、`build`、`challenge-verify`、`site-smoke`、`prose-audit`、`fork-init-cross-os` 四種（含 windows-latest）。CI 的 Linux 上，L 區與 hook 的案例沒有因為連結、FIFO 或權限而略過（`area L on CI` 那一例守著）。

**沒有涵蓋**：Windows 的 hook；檢查與使用之間才放上的連結；另存之後到 `git add` 結束之間又存的內容；SIGKILL 與斷電；hook 認不出自己的 stash entry（T-0100）。這張票沒有改網頁，沒有開 Cloudflare 的預覽。

## 輸出

```text
HEAD f218dcbf9e40354deab84fb2f7160feba2d6da2d；git version 2.54.0；node v24.22.3；bash 3.2.57(1)-release；Darwin
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L3 讀不到
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md could not be read (EACCES)
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L3：結束碼
  ok   L3：指名
  ok   L3：什麼都沒改
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md could not be read (EACCES)
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L3：預覽也一樣
  ok   外面沒變
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L4 資料夾
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md is not a regular file
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L4：結束碼
  ok   L4：指名
  ok   L4：什麼都沒改
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md is not a regular file
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L4：預覽也一樣
  ok   外面沒變
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L4 FIFO
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md is not a regular file
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L4 FIFO：結束碼
  ok   L4 FIFO：指名
  ok   L4 FIFO：什麼都沒改
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md is not a regular file
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L4 FIFO：預覽也一樣
  ok   外面沒變
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L5 連到外面、斷掉
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   CONTRIBUTE.md is a symbolic link
  |   README.md is a symbolic link
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L5：結束碼
  ok   L5：指名
  ok   L5：什麼都沒改
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   CONTRIBUTE.md is a symbolic link
  |   README.md is a symbolic link
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L5：預覽也一樣
  ok   外面沒變
  ok   L5：一次列出兩個
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L8 上層資料夾是連結
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   platform/en is a symbolic link
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L8：結束碼
  ok   L8：指名
  ok   L8：什麼都沒改
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   platform/en is a symbolic link
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L8：預覽也一樣
  ok   外面沒變
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L10 暫存路徑是連結
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md.fork-init-tmp is a symbolic link; fork:init puts a temporary file there
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L10：結束碼
  ok   L10：指名
  ok   L10：什麼都沒改
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   README.md.fork-init-tmp is a symbolic link; fork:init puts a temporary file there
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L10：預覽也一樣
  ok   外面沒變
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L16 B 模式
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   .vitepress/config.mts is a symbolic link
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L16：結束碼
  ok   L16：指名
  ok   L16：什麼都沒改
  | ✗ A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:
  |   .vitepress/config.mts is a symbolic link
  | Nothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.
  ok   L16：預覽也一樣
  ok   外面沒變
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L17 B 模式遇到的連結
  | fork:init done (rebrand) — 153 file(s) changed; 739 file(s) still contain "wxl" and need manual, namespace-aware handling (rebrand NOT complete)
  | 
  | Changed files:
  |   changed  package.json
  |   changed  .github/workflows/release.yml
  |   changed  .gitignore
  ok   L17：結束碼
  ok   L17：列出來
  ok   L17：路徑
  ok   外面沒變
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== P1、P2 workflow 刪除
  | fork:init done — 5 file(s) changed
  | 
  | Changed files:
  |   changed  package.json
  |   changed  README.md
  |   changed  README.en.md
  |   changed  CONTRIBUTE.md
  |   created  .github/workflows/deploy.yml
  | 
  | [i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a r
  ok   先裝上
  | dry-run: 2 file(s) would change
  | 
  | Files this run would create, change or delete:
  |   change  .vitepress/challenge/shortLink.ts
  |   delete  .github/workflows/deploy.yml
  | 
  | [i] .github/workflows/deploy.yml would be removed — Cloudflare Pages ranges get no GitHub Pages workflow.
  ok   P1：清單
  ok   P1：句子
  ok   P1：標題
  ok   P1：檔案還在
  | fork:init done — 2 file(s) changed
  | 
  | Changed files:
  |   changed  .vitepress/challenge/shortLink.ts
  |   deleted  .github/workflows/deploy.yml
  | 
  | [i] .github/workflows/deploy.yml removed — Cloudflare Pages ranges get no GitHub Pages workflow.
  ok   P2：清單
  ok   P2：句子
  ok   P2：檔案不見
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== P3 舊範本
  | dry-run: 6 file(s) would change
  | 
  | Files this run would create, change or delete:
  |   change  .vitepress/challenge/shortLink.ts
  |   change  package.json
  |   change  README.md
  |   change  README.en.md
  |   change  CONTRIBUTE.md
  |   change  .github/workflows/deploy.yml
  | 
  | [i] .github/workflows/deploy.yml is an old template output — it would be replaced with the current template.
  ok   P3：預覽
  ok   P3：預覽的句子
  | fork:init done — 6 file(s) changed
  | 
  | Changed files:
  |   changed  .vitepress/challenge/shortLink.ts
  |   changed  package.json
  |   changed  README.md
  |   changed  README.en.md
  |   changed  CONTRIBUTE.md
  |   changed  .github/workflows/deploy.yml
  | 
  | [i] .github/workflows/deploy.yml was an old template output — replaced with the current template.
  ok   P3：執行
  ok   P3：執行的句子
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== P4 新檔案
  | fork:init done — 6 file(s) changed
  | 
  | Changed files:
  |   changed  package.json
  |   changed  README.md
  |   changed  README.en.md
  |   changed  CONTRIBUTE.md
  |   created  .github/workflows/deploy.yml
  |   created  range.json
  | 
  | [i] range.json is new: commit it, or the pre-commit hook and the published site keep the primary locale zh-TW.
  | 
  | [i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a r
  ok   P4：range.json
  ok   P4：workflow
失敗：0
HEAD f218dcbf9e40354deab84fb2f7160feba2d6da2d；git version 2.54.0；node v24.22.3；bash 3.2.57(1)-release；Darwin
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L21 _redirects 是連結
  | [pre-commit] ✗ platform/public/_redirects is a symbolic link, so the hook will not read or write through it. Put the file or folder itself there and commit again. Nothing was changed.
  ok   L21：沒有 commit
  ok   L21：訊息
  ok   L21：什麼都沒改
  ok   外面沒變
  ok   L21：沒有留下資料夾
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L22 platform/public 是連結
  | [pre-commit] ✗ platform/public is a symbolic link, so the hook will not read or write through it. Put the file or folder itself there and commit again. Nothing was changed.
  ok   L22：沒有 commit
  ok   L22：訊息
  ok   L22：什麼都沒改
  ok   外面沒變
  ok   L22：沒有留下資料夾
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L26 index 裡是連結
  | [pre-commit] ✗ platform/public is a symbolic link in what is staged, so the hook will not read or write through it. Put the file or folder itself there and commit again. Nothing was changed.
  ok   L26：沒有 commit
  ok   L26：訊息
  ok   L26：什麼都沒改
  ok   外面沒變
  ok   L26：沒有留下資料夾
  ok   L26：_redirects
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L31 stash 弄丟資料夾，驗證拒絕
  | [pre-commit] ✗ door-is-open
  |   - incomplete challenge (missing challenge.yaml)
  ok   假 git 被呼叫
  ok   L31：沒有 commit
  ok   L31：全部和之前相同
  ok   L31：權限
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L31 SIGINT
  ok   假 git 被呼叫
  ok   SIGINT：全部和之前相同
  ok   SIGINT：沒有留下資料夾
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L31 不必 stash，git add 失敗
  | [pre-commit] ✓ door-is-open
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   全部和之前相同
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L32 git add 之後停下
  | warning: unable to unlink 'platform/zz/locked': Permission denied
  | [pre-commit] ✓ door-is-open
  | [pre-commit] platform/public/_redirects: replaced with the version generated from the staged challenges. This file is generated: to change it, change the challenges.
  | error: unable to unlink old 'platform/zz/locked': Permission denied
  | [pre-commit] ✗ Could not put your unstaged changes under platform/ back: the restore failed (see git's message above). They are kept in stash entry 851340c9b2980e0c5aa471f73bc8aa996da7dfc7; once the cause is fixed, run: git stash apply 851340c9b2980e0c5aa471f73bc8aa996da7dfc7. If it refuses because some of those files are 
  ok   沒有 commit
  ok   W9
  ok   _redirects 是產生的內容
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L33 驗證拒絕，期間存了新版
  | [pre-commit] ✗ door-is-open
  |   - incomplete challenge (missing challenge.yaml)
  | [pre-commit] ✗ platform/public/_redirects was changed while the hook ran, so the version of _redirects from before this commit was not put back; it is kept at <lab>/tmp/wxl-pre-commit.VMTaJX/saved.
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   新版在原位
  ok   HK3
  ok   舊版在印出的路徑
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L33 git add 失敗，期間存了新版
  | [pre-commit] ✓ door-is-open
  | [pre-commit] ✗ platform/public/_redirects was changed while the hook ran; the hook saved what it found there, and that copy is kept at <lab>/tmp/wxl-pre-commit.TO9wZg/replaced.
  ok   假 git 被呼叫兩次
  ok   沒有 commit
  ok   舊版放回
  ok   權限
  ok   HK6
  ok   新版在印出的路徑
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== L34 git commit 2>&1 | head -1
[pre-commit] ✓ door-is-open
  ok   commit 成立
  ok   沒有多的 stash
  ok   沒 stage 的變更還在
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== P9 W3
  | [pre-commit] ✓ door-is-open
  | [pre-commit] platform/public/_redirects: replaced with the version generated from the staged challenges. This file is generated: to change it, change the challenges.
  | [detached HEAD b168629] x
  |  1 file changed, 1 insertion(+)
  ok   commit 成立
  ok   W3
  ok   沒有舊的句子
Note: switching to 'f218dcbf9e40354deab84fb2f7160feba2d6da2d'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:
  git switch -c <new-branch-name>
Or undo this operation with:
  git switch -
Turn off this advice by setting config variable advice.detachedHead to false
== HK8 drop 失敗
  | [pre-commit] ✓ door-is-open
  | [pre-commit] The hook could not remove stash entry 90e061c069ac129c1ab6be5efc7516aba9e982bb, which it made for your unstaged changes under platform/ other than platform/public/_redirects. Those are back in the working tree, so you do not need the entry. To remove it, find the name beside that id with git stash list --format=
  | [detached HEAD ea9c0b5] x
  |  1 file changed, 1 insertion(+)
  ok   假 git 被呼叫
  ok   commit 成立
  ok   HK8
  ok   照訊息刪掉了
失敗：0
== RP0 (a)
{
  "type": "git",
  "url": "git+https://github.com/BrowserLaboratory/wxl-platform.git",
  "directory": "create-wxl"
}
== RP0 (b)
結束碼 1
checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)
(node:97574) ExperimentalWarning: stripTypeScriptTypes is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
套件：create-wxl-4.0.0.tgz
== L20 新靶場
結束碼 0；輸出裡的 A0：0
CW-W04: using the override commit "f218dcbf9e40354deab84fb2f7160feba2d6da2d"; this is not a release and is meant for testing.
".github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > \"Deployment branches and tags\" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a releas
Next: cd fresh
Next: create an empty GitHub repository "alice/r", without a README.
Next: git remote add origin https://github.com/alice/r.git, then git push -u origin main.
Next: on GitHub, set Settings → Pages → Source to GitHub Actions, and allow v* tags in the github-pages environment; then git tag v0.1.0 and git push origin v0.1.0.
Next: pnpm install and Rust with wasm-pack are needed only to run the site locally (README "Prerequisites").
65e8016 Create range from WXL 4.0.0
沒 commit 的檔案：0
== L30 解壓縮之後、引擎開始之前，README.md 失去讀取權限
結束碼 1
CW-W04: using the override commit "f218dcbf9e40354deab84fb2f7160feba2d6da2d"; this is not a release and is meant for testing.
CW-E12: the engine failed: "A0: fork:init reads and writes these paths itself, and they are not files or folders it can use:\n  README.md could not be read (EACCES)\nNothing was changed. Put the file or folder itself there, or fix its permissions, then run the command again.". The range and range.json stay; finish setup with the
cd broken
pnpm install
pnpm fork:init --author=Ada --repo=alice/r --host=github-pages
git init
```
