# T-0094：第十三次會議採用前的量測

日期：2026-12-29，macOS，git 2.54.0，拋棄式資料夾，程式是修正之前的 `8f1a127`。

| 委員的說法 | 量到的 |
|---|---|
| `git commit` 執行 hook 時會設 `GIT_DIR`（neon，推論） | **只有 linked worktree 會設**。一般 repository 的 `commit`、`commit -a`、`git -C` 都沒有，只設 `GIT_INDEX_FILE`。`.git` 壞掉時 `git commit` 直接失敗，不會執行 hook。所以 V8 的規則不會影響 hook |
| 好的 `.git` 檔案加上不存在的 `GIT_DIR` 會得到修復句（opus，實測） | 相同；`GIT_DIR` 是空字串時也一樣 |
| `.git` 設成 000 會得到「repair or remove it」（opus，實測） | 相同 |
| 四個 `GIT_*_PATHSPECS` 都會被拒絕 | 相同，結束碼 128，`pathspec magic not supported by this command` |
| 沒有初始化的 `dist` submodule 不會讓產生器停下（opus，實測） | 相同：產生器結束碼 0；有初始化、裡面有 `challenge.yaml` 時以 NM5 停下。`challenge:validate` 兩種都拒絕，hook 兩種都放行 |

```text
== 1 what a hook's environment holds
- ordinary repository: git commit -q --allow-empty -m a
  GIT_DIR=unset GIT_WORK_TREE=unset GIT_INDEX_FILE=.git/index
  answer: {"state":"ignored","ignored":[{"path":"logs/x","source":".gitignore","line":"1","pattern":"logs/","owner":"own"}]}
- ordinary repository: git commit -q -a --allow-empty -m b
  GIT_DIR=unset GIT_WORK_TREE=unset GIT_INDEX_FILE=<tmp>/r/.git/index.lock
  answer: {"state":"ignored","ignored":[{"path":"logs/x","source":".gitignore","line":"1","pattern":"logs/","owner":"own"}]}
- started from outside with git -C
  GIT_DIR=unset GIT_WORK_TREE=unset GIT_INDEX_FILE=.git/index
  answer: {"state":"ignored","ignored":[{"path":"logs/x","source":".gitignore","line":"1","pattern":"logs/","owner":"own"}]}
- linked worktree
  GIT_DIR=<tmp>/r/.git/worktrees/wt GIT_WORK_TREE=unset GIT_INDEX_FILE=<tmp>/r/.git/worktrees/wt/index
  answer: {"state":"ignored","ignored":[{"path":"logs/x","source":".gitignore","line":"1","pattern":"logs/","owner":"own"}]}
- hook where .git is damaged: does a commit get that far?
fatal: not a git repository (or any of the parent directories): .git
== 2 GIT_DIR
good .git file, GIT_DIR=/nonexistent: {"state":"failed","text":"the .git in this folder is not a repository git can use; repair or remove it"}
good .git folder, GIT_DIR=/nonexistent: {"state":"failed","text":"fatal: not a git repository: '/nonexistent'","foreign":false}
no .git, GIT_DIR=/nonexistent: {"state":"failed","text":"fatal: not a git repository: '/nonexistent'","foreign":false}
good .git file, GIT_DIR empty: {"state":"failed","text":"the .git in this folder is not a repository git can use; repair or remove it"}
damaged .git folder, good GIT_DIR: {"state":"clear"}
== 3 .git without permission
.git folder 000: {"state":"failed","text":"the .git in this folder is not a repository git can use; repair or remove it"}
damaged HEAD: {"state":"failed","text":"the .git in this folder is not a repository git can use; repair or remove it"}
empty .git folder: {"state":"failed","text":"the .git in this folder is not a repository git can use; repair or remove it"}
== 4 pathspec variables
GIT_LITERAL_PATHSPECS=1 {"state":"failed","text":"fatal: logs/x: pathspec magic not supported by this command: 'literal'","foreign":false}
GIT_GLOB_PATHSPECS=1 {"state":"failed","text":"fatal: logs/x: pathspec magic not supported by this command: 'glob'","foreign":false}
GIT_NOGLOB_PATHSPECS=1 {"state":"failed","text":"fatal: logs/x: pathspec magic not supported by this command: 'literal'","foreign":false}
GIT_ICASE_PATHSPECS=1 {"state":"failed","text":"fatal: logs/x: pathspec magic not supported by this command: 'icase'","foreign":false}
== 5 dist, a submodule
A	.gitmodules
A	platform/challenge/dist
- initialised
  hook:
  exit 0: 
  challenge:validate dist:
  exit 1: Validating: dist~  ✗ name: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/ch~
  redirects:generate:
  exit 1: redirects: challenge slug "dist" is refused: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/~
- in a clone, not initialised:        0 entries
  challenge:validate:
  exit 1: Validating: dist~  ✗ name: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/ch~  Some checks FAILED.~
  redirects:generate:
  exit 0: ✓ Wrote <tmp>/range2/platform/public/_redirects~
- in that clone, initialised
  redirects:generate:
  exit 1: redirects: challenge slug "dist" is refused: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/~
```
