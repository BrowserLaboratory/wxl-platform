# 量測：git 怎麼回答「這個路徑有沒有被忽略」

日期：2026-12-29。委員會第四次會議點名三項沒有人實測過的推論，採用之前先量。git 2.54.0，macOS，不讀使用者的 git 設定。

| 推論 | 結果 |
|---|---|
| 靶場根目錄的 `.git` 壞掉、上層有正常的 repository 時，git 會往上找，用上層的規則回答 | **成立，有一個例外**：空的 `.git` 資料夾或壞掉的 `HEAD` 會用上層的規則回答（結束碼 0）；壞掉的 `.git` **檔案**不會往上找，以 128 結束 |
| git 可能先印別的行，錯誤訊息不在 stderr 的開頭 | **成立**：`GIT_TRACE2=1` 時前面有好幾行 |
| 關閉符號連結時，checkout 出來的是文字檔 | **成立**：`core.symlinks=false` 時得到一般檔案，內容是目標的路徑。在 macOS 上量，不是 Windows |

另外看到的：

- 上層的 `.git` 是空的或 `HEAD` 壞掉時，訊息和一般的非 repository 相同；是壞掉的 `.git` 檔案時不同。
- 用上層規則回答時，git 印的來源是 `.gitignore`，沒有說是上層那一份。
- `git check-ignore` **會**執行 repository 設定的 `core.fsmonitor` 程式；加上 `-c core.fsmonitor=false` 就不會。

## 腳本

```bash
T=$(mktemp -d); cd "$T"; export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
q(){ printf 'a/logs/x\0' | LC_ALL=C git "$@" check-ignore -v -z --stdin >o 2>e; r=$?; echo "  exit $r"; echo "  stdout: $(tr '\0' '|' <o)"; sed 's/^/  stderr: /' e | sed "s#$(pwd -P | sed 's#/range.*##')#<tmp>#g"; rm -f o e; }
git --version; sw_vers -productVersion
echo "== 1 上層是正常的 repository，靶場根目錄的 .git 壞掉"
git init -q outer; printf 'logs/\n' > outer/.gitignore
for k in empty-dir bad-HEAD bad-file; do mkdir -p outer/range-$k; ( cd outer/range-$k; case $k in empty-dir) mkdir .git;; bad-HEAD) git init -q .; echo garbage > .git/HEAD;; bad-file) echo 'gitdir: /nonexistent/x' > .git;; esac; echo "- $k"; q; echo "  toplevel: $(git rev-parse --show-toplevel 2>&1 | sed 's#.*/tmp[^/]*/#<tmp>/#')"; ); done
echo "== 2 上層沒有 repository，上層的 .git 壞掉"
for k in empty-dir bad-HEAD bad-file; do mkdir -p up-$k/range; ( cd up-$k; case $k in empty-dir) mkdir .git;; bad-HEAD) git init -q .; echo garbage > .git/HEAD;; bad-file) echo 'gitdir: /nonexistent/x' > .git;; esac; cd range; echo "- $k"; q ); done
echo "== 3 訊息之前有別的行"
mkdir none; ( cd none; echo "- GIT_TRACE=1"; GIT_TRACE=1 q; echo "- GIT_TRACE2=1"; GIT_TRACE2=1 q; echo "- advice/config 警告（無效的 core.excludesFile 型別）"; q -c core.fsyncObjectFiles=true )
echo "== 4 core.symlinks=false 的 checkout"
git init -q l; ( cd l; git config user.email t@e.invalid; git config user.name T; echo data > real.txt; ln -s real.txt link.txt; git add .; git commit -qm 1 ); git clone -q -c core.symlinks=false l l2; ( cd l2; echo "  型別: $(stat -f %HT link.txt)"; echo "  內容: $(cat link.txt)"; echo "  index: $(git ls-files -s link.txt)" )
echo "== 5 core.fsmonitor 會不會被 check-ignore 執行"
git init -q f; ( cd f; printf '#!/bin/sh\ntouch "%s/RAN"\n' "$T" > hook.sh; chmod +x hook.sh; echo z > z; git add z; git config core.fsmonitor "$PWD/hook.sh"; q; ls "$T/RAN" >/dev/null 2>&1 && echo "  執行了" || echo "  沒有執行"; rm -f "$T/RAN"; q -c core.fsmonitor=false; ls "$T/RAN" >/dev/null 2>&1 && echo "  執行了" || echo "  沒有執行" )
```

## 輸出

刪掉一行列出本機父行程名稱的追蹤訊息，其餘照錄，暫存路徑換成 `<tmp>`。

```text
git version 2.54.0
27.2.1
== 1 上層是正常的 repository，靶場根目錄的 .git 壞掉
- empty-dir
  exit 0
  stdout: .gitignore|1|logs/|a/logs/x|
  toplevel: <tmp>/outer
- bad-HEAD
  exit 0
  stdout: .gitignore|1|logs/|a/logs/x|
  toplevel: <tmp>/outer
- bad-file
  exit 128
  stdout: 
  stderr: fatal: not a git repository: (null)
  toplevel: 致命錯誤: 不是一個 git 版本庫：(null)
== 2 上層沒有 repository，上層的 .git 壞掉
- empty-dir
  exit 128
  stdout: 
  stderr: fatal: not a git repository (or any of the parent directories): .git
- bad-HEAD
  exit 128
  stdout: 
  stderr: fatal: not a git repository (or any of the parent directories): .git
- bad-file
  exit 128
  stdout: 
  stderr: fatal: not a git repository: (null)
== 3 訊息之前有別的行
- GIT_TRACE=1
  exit 128
  stdout: 
  stderr: fatal: not a git repository (or any of the parent directories): .git
- GIT_TRACE2=1
  exit 128
  stdout: 
  stderr: 10:45:27.303219 common-init.c:57                  version 2.54.0
  stderr: 10:45:27.303538 common-init.c:58                  start git check-ignore -v -z --stdin
  stderr: 10:45:27.303734 usage.c:73                        error not a git repository (or any of the parent directories): .git
  stderr: fatal: not a git repository (or any of the parent directories): .git
  stderr: 10:45:27.303749 usage.c:87                        exit elapsed:0.001032 code:128
  stderr: 10:45:27.303757 trace2/tr2_tgt_normal.c:128       atexit elapsed:0.001039 code:128
- advice/config 警告（無效的 core.excludesFile 型別）
  exit 128
  stdout: 
  stderr: fatal: not a git repository (or any of the parent directories): .git
== 4 core.symlinks=false 的 checkout
  型別: Regular File
  內容: real.txt
  index: 120000 c9c61fe1fb4b3bbadb18744348069f1cb5aa7416 0	link.txt
== 5 core.fsmonitor 會不會被 check-ignore 執行
  exit 1
  stdout: 
  stderr: warning: Empty last update token.
  執行了
  exit 1
  stdout: 
  沒有執行
```

## 補量：git 怎麼標示規則的來源（第 5 版用）

同一台機器。`aa/` 在上層的 `.gitignore`，`bb/` 在上層的 `.git/info/exclude`，`cc/` 在 `core.excludesFile`，`dd/` 在靶場自己的 `.gitignore`，`ee/` 在靶場裡一層資料夾的 `.gitignore`。

| 靶場 | git 印的來源 |
|---|---|
| 在上層的 repository 裡 | `.gitignore`、`.git/info/exclude`、`<tmp>/g.ignore`、`range/.gitignore`、`range/sub/.gitignore` |
| 自己是 repository | `<tmp>/g.ignore`、`.gitignore`、`sub/.gitignore` |
| 自己是 repository，`core.excludesFile` 寫成 `~/g.ignore` | 同上，`~` 已經展開 |

- 全域忽略檔一律是絕對路徑；repository 自己的規則在這幾種情況都相對於 git 找到的那個頂層。**例外見下一節**，所以絕對路徑不等於全域忽略檔。
- 所以「頂層不是靶場根目錄」還不夠：靶場自己的規則在上層的 repository 裡會寫成 `range/.gitignore`，要換算之後看它在不在靶場裡。

### 再補：git 的資料夾不在工作目錄裡時

同一台機器，git 2.54.0，`GIT_CONFIG_GLOBAL=/dev/null`。`bb/` 都寫在 repository 自己的 `info/exclude`，在該列的資料夾裡執行 `git check-ignore -v -z --stdin` 與 `git rev-parse --show-toplevel --git-common-dir`。

| 在哪裡執行 | git 印的來源 | 頂層 | 共用的 git 資料夾 |
|---|---|---|---|
| 一般的 repository | `.git/info/exclude` | `<tmp>/main` | `.git` |
| 它底下的一層資料夾 | `.git/info/exclude` | `<tmp>/main` | `../.git` |
| linked worktree | `<tmp>/main/.git/info/exclude` | `<tmp>/wt` | `<tmp>/main/.git` |
| linked worktree 底下的一層資料夾 | `<tmp>/main/.git/info/exclude` | `<tmp>/wt` | `<tmp>/main/.git` |
| `git init --separate-git-dir` | `<tmp>/sep.git/info/exclude` | `<tmp>/sepr` | `<tmp>/sep.git` |
| submodule | `<tmp>/main/.git/modules/sm/info/exclude` | `<tmp>/main/sm` | `<tmp>/main/.git/modules/sm` |

- 由 linked worktree 的 `git commit` 啟動的 hook 裡，結果與第三列相同。
- 所以要拿共用的 git 資料夾來認 `info/exclude`；只看是不是絕對路徑，會把它說成老師自己的全域忽略檔。
- `core.excludesFile` 寫成相對路徑時，git 印的也是相對路徑，會被當成 repository 的規則。那是少見的寫法，訊息仍指出正確的檔案。

### 再補：`git init` 對哪一種規則有用（Q14）

靶場在別人的 repository 裡，沒有自己的 `.git`；`up/` 寫在上層的 `.gitignore`，`own/` 在靶場的 `.gitignore`，`glob/` 在 `core.excludesFile`。先問一次，在靶場裡 `git init` 之後再問一次。

| 規則 | `git init` 之前 | `git init` 之後 |
|---|---|---|
| `up/` | `.gitignore:1`，結束碼 0 | 沒有輸出，結束碼 1（不再忽略） |
| `own/` | `range/.gitignore:1`，結束碼 0 | `.gitignore:1`，結束碼 0（仍然忽略） |
| `glob/` | `<tmp>/g.ignore:1`，結束碼 0 | `<tmp>/g.ignore:1`，結束碼 0（仍然忽略） |

頂層之前是 `<tmp>/outer`，之後是 `<tmp>/outer/range`。

## 規則來源的腳本與原始輸出（第七次會議的第 7 項）

上面三段補量重新寫成一支腳本 [`measure-rule-source.sh`](measure-rule-source.sh)，連同第七次會議指出的反例一起量。它自己建暫存資料夾、不用本機的 git 設定，結束時清掉。三段表格的內容在第 1、2、4、5、13、14 節重現，結果相同。

和推論對照：

| 推論（第七次會議） | 實測 | 結果 |
|---|---|---|
| `core.excludesFile` 是指到靶場外的相對路徑，頂層就是靶場時仍會被判成上層 | 第 6 節：git 印 `../outside.ignore`，頂層是靶場 | **成立**，第 5 版原本的規則會說錯；已改 |
| 靶場的 `.gitignore` 是連到外面的連結時，會被判成上層 | 第 7 節：git 不讀它，印 `Too many levels of symbolic links`，結束碼 1 | **不成立**：沒有規則，也就沒有歸屬可以說錯。頂層先判的規則仍然涵蓋它 |
| 同一個檔案同時被上層與全域規則忽略，`git init` 之後仍被忽略 | 第 3 節 | 成立 |
| 巢狀 submodule 和單層相同 | 第 5 節 | 成立 |
| bare repository 走失敗的分支 | 第 10 節：`fatal: this operation must be run in a work tree`，結束碼 128 | 成立 |
| 繼承的 `GIT_DIR` 讓 `git init` 沒有用 | 第 11 節 | 成立；`GIT_WORK_TREE` 沒有量 |
| `.git` 是連到靶場外的連結時可能說錯 | 第 8 節，配合原型：判成靶場自己的 | 不會說錯 |
| 用字串比較路徑會說錯 | 第 12 節：從 `case` 執行，頂層印 `Case`。另外量到 Node 的 `realpathSync.native` 會還原成 `Case`，`realpathSync` 不會 | 在 macOS 成立。Windows 沒有實機，只用 [`prototype-rule-source.mjs`](prototype-rule-source.mjs) 以 `path.win32` 測過寫法 |

原始輸出：

```text
git version 2.54.0
Darwin 27.2.0

== 1 the range in another repository: every kind of source
  $ check-ignore up/f   (in <tmp>/a/range)
  .gitignore|1|up/|up/f|
    exit 0
  $ check-ignore info/f   (in <tmp>/a/range)
  .git/info/exclude|7|info/|info/f|
    exit 0
  $ check-ignore own/f   (in <tmp>/a/range)
  range/.gitignore|1|own/|own/f|
    exit 0
  $ check-ignore sub/nest/f   (in <tmp>/a/range)
  range/sub/.gitignore|1|nest/|sub/nest/f|
    exit 0
  $ check-ignore glob/f   (in <tmp>/a/range)
  <tmp>/g.ignore|1|glob/|glob/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/a
  ../.git
  exit 0

== 2 the same after git init in the range
  $ check-ignore up/f   (in <tmp>/a/range)
  exit 1
  $ check-ignore info/f   (in <tmp>/a/range)
  exit 1
  $ check-ignore own/f   (in <tmp>/a/range)
  .gitignore|1|own/|own/f|
    exit 0
  $ check-ignore sub/nest/f   (in <tmp>/a/range)
  sub/.gitignore|1|nest/|sub/nest/f|
    exit 0
  $ check-ignore glob/f   (in <tmp>/a/range)
  <tmp>/g.ignore|1|glob/|glob/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/a/range
  .git
  exit 0

== 3 one file, ignored by the repository above and by the global file; then git init
  $ check-ignore both/f   (in <tmp>/b/range)
  .gitignore|1|both/|both/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/b
  ../.git
  exit 0
  -- after git init
  $ check-ignore both/f   (in <tmp>/b/range)
  <tmp>/g.ignore|2|both/|both/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/b/range
  .git
  exit 0

== 4 info/exclude: ordinary, a folder below, linked worktree, a folder below it
  $ check-ignore ex/f   (in <tmp>/c)
  .git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/c
  .git
  exit 0
  $ check-ignore ex/f   (in <tmp>/c/range)
  .git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/c
  ../.git
  exit 0
  $ check-ignore ex/f   (in <tmp>/cw)
  <tmp>/c/.git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/cw
  <tmp>/c/.git
  exit 0
  $ check-ignore ex/f   (in <tmp>/cw/range)
  <tmp>/c/.git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/cw
  <tmp>/c/.git
  exit 0

== 5 info/exclude: --separate-git-dir, submodule, nested submodule
  $ check-ignore ex/f   (in <tmp>/sep)
  <tmp>/sep.git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/sep
  <tmp>/sep.git
  exit 0
  $ check-ignore ex/f   (in <tmp>/out/a)
  <tmp>/out/.git/modules/a/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/out/a
  <tmp>/out/.git/modules/a
  exit 0
  $ check-ignore ex/f   (in <tmp>/out/a/b)
  <tmp>/out/.git/modules/a/modules/b/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/out/a/b
  <tmp>/out/.git/modules/a/modules/b
  exit 0

== 6 counterexample: the range is the top, core.excludesFile is a relative path out of it
  $ check-ignore rel/f   (in <tmp>/d)
  ../outside.ignore|1|rel/|rel/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/d
  .git
  exit 0

== 7 counterexample: the range is the top, its .gitignore is a link out of it
  $ check-ignore lnk/f   (in <tmp>/e)
  warning: unable to access '.gitignore': Too many levels of symbolic links
  exit 1
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/e
  .git
  exit 0

== 8 the range is the top, its .git is a link out of it
  $ check-ignore ex/f   (in <tmp>/f)
  .git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/f
  .git
  exit 0

== 9 core.excludesFile set in the repository's own config, an absolute path into the range
  $ check-ignore in/f   (in <tmp>/i)
  <tmp>/i/my.ignore|1|in/|in/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/i
  .git
  exit 0

== 10 a folder in a bare repository
  $ check-ignore x/f   (in <tmp>/bare.git/range)
  fatal: this operation must be run in a work tree
  exit 128
  $ rev-parse --show-toplevel --git-common-dir
  fatal: this operation must be run in a work tree
  exit 128

== 11 GIT_DIR of a repository elsewhere, inherited; then git init
  $ check-ignore ex/f   (in <tmp>/j)
  <tmp>/c/.git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/j
  <tmp>/c/.git
  exit 0
  -- after git init
  $ check-ignore ex/f   (in <tmp>/j)
  <tmp>/c/.git/info/exclude|7|ex/|ex/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/j
  <tmp>/c/.git
  exit 0

== 12 the working folder given in another letter case
  $ check-ignore k/f   (in <tmp>/case)
  .gitignore|1|k/|k/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/Case
  .git
  exit 0

== 13 core.excludesFile written with ~
  $ check-ignore til/f   (in <tmp>/l)
  <tmp>/home/g.ignore|1|til/|til/f|
    exit 0
  $ rev-parse --show-toplevel --git-common-dir
  <tmp>/l
  .git
  exit 0

== 14 inside the hook of a git commit in a linked worktree
  GIT_DIR=<tmp>/c/.git/worktrees/cw
  <tmp>/c/.git/info/exclude|7|ex/|ex/f|
  <tmp>/cw
  <tmp>/c/.git
```

原型的輸出：

```text
ok   1 up: outer
ok   1 info: outer
ok   1 own: own
ok   1 glob: global
ok   4 linked worktree: own
ok   4 a folder below it: outer
ok   5 nested submodule: own
ok   6 relative core.excludesFile: own
ok   8 .git is a link: own
ok   a folder whose name only begins like the range: outer
ok   win own .gitignore: own   (=== on the strings says: another top)
ok   win own, in another repository: own   (=== on the strings says: another top)
ok   win linked worktree: own   (=== on the strings says: another top)
ok   win outer: outer   (=== on the strings says: another top)
ok   win global on another drive: global   (=== on the strings says: another top)
ok   win UNC: own   (=== on the strings says: another top)
16 cases, all as wanted
```
