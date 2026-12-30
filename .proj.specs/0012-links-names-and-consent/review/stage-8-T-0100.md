# T-0100 第 8 階段

日期：2026-12-30，macOS，git 2.54.0，Node 24.22.3，bash 3.2.57。推上去的 HEAD `eab6fc3e09ade8b8c657edcb514d34a1652a1402`（第二十五次決議的修正之後重跑） 的拋棄式 clone，**表面是終端機，全部經由真的 `git commit`**。那之後只改了測試與文件（`git diff --stat eab6fc3..HEAD -- scripts .vitepress` 是空的）。這張票沒有改網頁，沒有開 Cloudflare 的預覽。
重跑：`bash stage-8-T-0100.sh <checkout> <40 字的 commit> <空的暫存資料夾>`。每一案一個新的 clone；`node_modules` 是連結，hook 由 `core.hooksPath` 掛上，內容是 `bash scripts/pre-commit.sh`，不是 `simple-git-hooks` 裝的那一份。弄壞 `refs/stash` 的是 `GIT_EXEC_PATH` 裡的假 `git`，每一案都確認它被呼叫過。

| 列 | 結果 |
|---|---|
| 對照 | 沒有壞掉時 commit 成立，沒有 HK9，未 stage 的變更都在，沒有多的 stash 與資料夾 |
| L35 `refs/stash` 是亂碼、讀不到 | HK9，沒有 commit；**照訊息的步驟做**（`git stash list` 空白 → `git fsck --no-reflogs` 列出三個同主旨的 → 看日期與內容 → `git stash apply`），未 stage、刪除、未追蹤的檔案與 index 全部和之前逐位元組相同 |
| L35 只有刪除 | HK9，沒有備份的結尾，沒有留下資料夾 |
| L35 push 什麼都沒收 | commit 成立，沒有 HK9 |
| L35 push 收走之後自己失敗 | HK9，沒有 commit |
| L35 另一個 worktree，同一個 `HEAD`，同一句主旨 | HK9；兩個 entry 都在，它的內容沒有寫進來，自己的取得回來 |
| L35 和 HK3 同時出現 | 兩段都印，一個資料夾裡有備份與舊的 `_redirects` |
| L35 `git commit -a`，SIGINT | git 刪掉 `index.lock`；HK9 是已知的誤報，檔案與 index 和之前相同 |
| C2 還原途中 `copied`、`deleted` 開不了 | W9，entry 留著，沒有 commit |
| N50 只暫存一個新的上層連結 | PL-E07，和 `challenge:validate` 同一句；什麼都沒改；只移除連結的 commit 成立 |
| N50 磁碟上那裡是真的資料夾 | PL-E07，被 git 忽略的檔案還在 |
| N50 那裡是一般檔案，磁碟上是真的資料夾 | commit 成立，被 git 忽略的檔案還在，沒有 stash |
| 不相干的 commit | 成立 |

81 項檢查，0 項失敗。

RP0：這張票不改 create-wxl；`scripts/`、`tests/` 的部分由 CI 驗證。

**沒有涵蓋**：Linux 上真的 `git commit`（CI 只跑測試，其中［E］的案例是真的 `git commit`）；Windows 的 hook；刪除 entry 之前的窗口（TB1）；SIGKILL 與斷電。

## 輸出

```text
HEAD eab6fc3e09ade8b8c657edcb514d34a1652a1402；git version 2.54.0；node v24.22.3；bash 3.2.57(1)-release；Darwin

== 對照：沒有壞掉，commit 成立
  | [pre-commit] ✓ door-is-open
  | [work df5a392] x
  |  1 file changed, 1 insertion(+)
  ok   假 git 被呼叫
  ok   commit 成立
  ok   沒有 HK9
  ok   沒 stage 的變更都在
  ok   沒有多的 stash
  ok   沒有留下資料夾

== L35 refs/stash 亂碼，照訊息做到底
  | warning: ignoring broken ref refs/stash
  | [pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything 
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   HK9
  ok   有備份的結尾
  ok   變更真的不在
  ok   備份的內容
  ok   第一步：git stash list 是空的
  > 2020-01-01 00:00:00 +0000 On work: pre-commit: stash unstaged changes
  > 2026-12-30 11:26:17 +0800 On work: N5MNx1 pre-commit: stash unstaged changes
  > 2020-01-02 00:00:00 +0000 On work: pre-commit: stash unstaged changes
  ok   第二步：git fsck 列出三個同主旨的
  ok   第二步：git show 看得到這一次的變更
  ok   第三步：git stash apply 的結束碼
  ok   全部逐位元組回來，index 也相同

== L35 refs/stash 讀不到，照訊息做到底
  | [pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything 
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   HK9
  ok   有備份的結尾
  ok   變更真的不在
  ok   備份的內容
  ok   第一步：git stash list 是空的
  > 2020-01-01 00:00:00 +0000 On work: pre-commit: stash unstaged changes
  > 2020-01-02 00:00:00 +0000 On work: pre-commit: stash unstaged changes
  > 2026-12-30 11:27:07 +0800 On work: qzQeGE pre-commit: stash unstaged changes
  ok   第二步：git fsck 列出三個同主旨的
  ok   第二步：git show 看得到這一次的變更
  ok   第三步：git stash apply 的結束碼
  ok   全部逐位元組回來，index 也相同

== L35 只有刪除
  | [pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything 
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   HK9
  ok   沒有備份的結尾
  ok   沒有留下資料夾

== L35 push 什麼都沒收
  | [pre-commit] ✓ door-is-open
  | [work 4df32aa] x
  |  1 file changed, 1 insertion(+)
  ok   假 git 被呼叫
  ok   commit 成立
  ok   沒有 HK9

== L35 push 收走之後自己失敗
  | warning: ignoring broken ref refs/stash
  | [pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything 
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   HK9

== L35 另一個 worktree，同一個 HEAD，同一句主旨
  ok   同一個 HEAD
  | [pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything 
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   HK9
  ok   兩個 entry 都在
  ok   它的內容沒有寫進來
  ok   自己的取得回來

== L35 和 HK3 同時出現
  | warning: ignoring broken ref refs/stash
  | [pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything 
  | [pre-commit] ✗ platform/public/_redirects was changed while the hook ran, so the version of _redirects from before this commit was not put back; it is kept at <暫存>/8/tmp/wxl-pre-commit.FN43EF/saved.
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   HK9
  ok   HK3
  ok   新版在原位
  ok   舊版在印出的路徑
  ok   只留一個資料夾

== L35 git commit -a，SIGINT
  ok   index.lock 在
  ok   假 git 被呼叫
  ok   index.lock 不見了
  ok   HK9（已知的誤報）
  ok   其實什麼都沒少

== C2 還原途中 copied 開不了
  | [pre-commit] ✓ door-is-open
  | scripts/pre-commit.sh: line 403: <暫存>/10/tmp/wxl-pre-commit.g11Ruk/copied: Permission denied
  | [pre-commit] ✗ Could not put your unstaged changes under platform/ back: the restore failed (see git's message above). They are kept in stash entry ed7120f5fd8e6e40079b10b8b769eaa1e1585a59; once the cause is fixed, run: git stash apply ed7120f5fd8e6e40079b10b8b769eaa1e1585a59. If it refuses because some of those files are alre
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   W9
  ok   entry 留著

== C2 還原途中 deleted 開不了
  | [pre-commit] ✓ door-is-open
  | scripts/pre-commit.sh: line 403: <暫存>/11/tmp/wxl-pre-commit.YndsCa/deleted: Permission denied
  | [pre-commit] ✗ Could not put your unstaged changes under platform/ back: the restore failed (see git's message above). They are kept in stash entry d84d75b1ebfcf7d77f6f2c5667d8a3e2fde7ad72; once the cause is fixed, run: git stash apply d84d75b1ebfcf7d77f6f2c5667d8a3e2fde7ad72. If it refuses because some of those files are alre
  ok   假 git 被呼叫
  ok   沒有 commit
  ok   W9
  ok   entry 留著

== N50 只暫存一個新的上層連結
  | PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  |   "platform/en/challenge"
  ok   沒有 commit
  ok   PL-E07
  ok   指名
  ok   什麼都沒改
  ok   外面沒變
  ok   challenge:validate 說同一句
  | [work 8f72efd] gone
  |  1 file changed, 1 deletion(-)
  |  delete mode 120000 platform/en/challenge
  ok   只移除連結：成立

== N50 磁碟上那裡是真的資料夾，裡面有被忽略的檔案
  | PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  |   "platform/en/challenge"
  ok   沒有 commit
  ok   PL-E07
  ok   被忽略的檔案還在
  ok   什麼都沒改

== N50 那裡是一般檔案，磁碟上是真的資料夾
  | [work 41abb78] x
  |  2 files changed, 2 insertions(+)
  |  create mode 100644 platform/elsewhere/challenge/a.txt
  |  create mode 100644 platform/en
  ok   commit 成立
  ok   被忽略的檔案還在
  ok   沒有 stash

== 不相干的 commit
  | [work 1890d26] x
  |  1 file changed, 1 insertion(+)
  ok   commit 成立

共 81 項，失敗 0 項
```
