# T-0094 第 5 階段：重現與原型量測

日期：2026-12-29。macOS（Darwin 27.2.0），git 2.54.0，Node 24.22.3。基準 `main` = `efd25c3`，在拋棄式 clone 裡做。**Windows 與 Linux 都沒有實機量測。**

## 1. 重現

在 clone 裡依序執行 `pnpm create:challenge --name <名稱>`、`pnpm challenge:validate <名稱>`，再執行 `pnpm challenge:keygen`、`pnpm redirects:generate`、`pnpm docs:build`。

| 題目 | 建立 | `challenge:validate` | 建置之後 | git |
|---|---|---|---|---|
| `dist` | 檔案全部寫入 | `All checks passed.`，結束碼 0 | `.vitepress/dist/challenge/dist/` 只有 `runtime.wasm`，**沒有 `index.html`**；`_redirects` 仍有 `/c/011 → /challenge/dist/` | `.gitignore:9: dist/` |
| `coverage` | 同上 | 同上 | 有頁面 | `.gitignore:60: coverage/`，`git status` 沒有列出 |
| `logs` | 同上 | 同上 | 有頁面 | `.gitignore:26: logs/`，`git status` 沒有列出 |

第一次建立時 clone 還沒有 WASM，keygen 因此失敗，結束碼是 3；補上之後同一個指令結束碼是 0（下面的 `linky`）。與這張票要修的事無關。

**`src/` 底下的連結**：題目 `linky` 的 `src/` 放了連到外面資料夾的 `extdir`、連到外面檔案的 `extfile`、懸空的 `dangling`。`challenge:validate` 全部通過；keygen 的掃描得到 `/app.py`、`/extdir/o.txt`、`/extfile`、`/flag.txt`，也就是**外面的檔案被打包**；git 的 index 裡三個都是模式 `120000`，只有連結本身。

## 2. 「Asking git」的每一列

腳本是 [`measure-ask-git.sh`](measure-ask-git.sh)，原型是 [`prototype-ask-git.mjs`](prototype-ask-git.mjs)（不交付）。輸出在最後一節。

| 列 | 結果 |
|---|---|
| a、b、c、d、e | 與規格相同。`!` 收回的路徑仍然會回報，要自己濾掉；`\!x` 這種樣式不是收回，開頭是 `\`，不會被誤濾 |
| c | `.git` 是懸空的連結、是沒有權限的資料夾時，也走這一列 |
| f | 不信任的擁有者（根目錄與上層）、bare、上層壞掉的 `.git` 檔案、訊號、逾時、`rev-parse` 逾時：與規格相同 |
| f，與規格**不符或沒寫到** | 空的或內容不對的 `.git` 檔案（TQ4）、stderr 空白（TQ3）、`EPIPE`（TQ3）、沒有執行權限的 `git`（TQ2） |
| d，**答案是錯的** | macOS 找不到開發工具時的 `/usr/bin/git`（TQ1） |

`EPIPE` 第一次出現時是在既有測試裡：把原型接進 `create:challenge` 與 `challenge:validate` 之後，同一組測試每次有幾個不同的案例失敗。加上紀錄再跑四份，440 次「不在 repository 裡」的回答有 20 次同時帶著 `EPIPE`，結束碼都是 128。單獨連續執行 1,200 次則一次也沒有，所以它與負載和時機有關，不能靠「跑過沒事」判斷。

已知限制，不需要決議：

- `src/` 裡有另一個還沒加進 index 的 repository 時，git 說裡面的檔案沒有被忽略；實際 commit 進去的只有一個 gitlink。這張票不處理。
- linked worktree 的 `info/exclude` 本身是連結時，真實路徑和 `<common>/info/exclude` 不同，會判成「全域」。訊息會指名真正的那個檔案，建議仍然做得到。這一點只量了 git 的輸出，歸屬是推論。

## 3. 時限、`core.fsmonitor`、從靶場以外啟動、Windows

- **時限**：`spawnSync` 的 `timeout` 做得到。`killSignal` 要用 `SIGKILL`：預設的 `SIGTERM` 可以被忽略，Node 會一直等下去。git 的子行程還握著 pipe 時也準時結束（時限設 1 秒，1.0 秒結束）。
- **`-c core.fsmonitor=false`**：設定的程式沒有被執行。
- **從靶場以外的絕對路徑啟動**：`PATH` 上的根目錄、`.`、空值、相對路徑、連進靶場的資料夾、連進靶場的 `git` 都略過。
- **Windows 的規則**：用 `path.win32` 加上注入的「是不是檔案」與「真實路徑」，17 個案例都符合規格（[`measure-find-git-win32.mjs`](measure-find-git-win32.mjs)）。這只測到規則的寫法，沒有測到 Windows。
- 沒有連續跑滿真正的十秒；第 8 階段會做一次。

## 4. 耗時

上游四題共 37 個檔案，各 30 次的中位數：`validateChallenge` 四題合計 7.7 毫秒；掃描加上每題問一次 git，多 57.9 毫秒（每題約 14 毫秒）。一個被忽略的名稱問兩次 git，26.2 毫秒。整個 `pnpm challenge:validate` 指令約 0.4 秒，所以看不出差別。

git 完全不回應時，整棵樹的檢查會等「題數 × 10 秒」。

## 5. 會動到哪些既有測試

把粗略的實作放進拋棄式 clone，跑受影響的既有測試檔。

| 測試檔 | 結果 | 處理 |
|---|---|---|
| `pre-commit-sh.test.ts`（262 個案例） | 全部通過，**包含 `S2`** | 見下 |
| `challenge-lint-staged.test.ts`（51）、`create-challenge-run.test.ts`（45）、`challenge-verify-L1.test.ts`（10） | 全部通過 | 不改斷言 |
| `challenge-validate.test.ts`（137） | 5 個失敗：Y2 兩個、Y32 三個 | 規格的覆寫表已列 |
| `create-translation-run.test.ts`（166） | 48 個失敗：3 個是 T15 用 `dist` 的案例（覆寫表已列），其餘是 stderr 多了一行 GI3 | 測試的共用函式注入一個回答 `clear` 的 git；兩個真的執行指令的案例改在 repository 裡跑。斷言都不改 |
| `tests/unit/site/`、`tests/unit/i18n/`、`challenge-analyze`、`challenge-numbers`、`challenge-verify-orchestration`、`challenge-retype-metadata` | 全部通過 | 不改 |

沒有跑：`fork-init.test.ts` 與 `create-wxl` 的測試。新增模組之後，那裡手寫的檔案清單要跟著加，這是讀程式得到的，不是跑出來的。

**`S2` 不會改變**。覆寫表說「`src` 是連到外面的連結的題目，會被驗證拒絕」。在粗略實作裡加上「`src` 是連結就失敗」再跑這個案例，仍然通過；紀錄顯示驗證執行時 `src` 是資料夾。原因是 hook 先把沒有 stage 的變更收進 stash，驗證看到的是 index 的內容，而這個案例 stage 的是真的檔案，連結只在工作目錄裡。見 TQ8。

## 6. 第 2 節的輸出

```text
a no git on PATH                                           {"state":"not checked","reason":"git was not found","calls":0} 1ms
b no repository                                            {"state":"not checked","reason":"git says this folder is in no repository","calls":1} 7ms
b with GIT_TRACE2=1                                        {"state":"not checked","reason":"git says this folder is in no repository","calls":1} 9ms
c empty .git in root                                       {"state":"failed","damaged":true,"calls":1} 8ms
c damaged HEAD in root                                     {"state":"failed","damaged":true,"calls":1} 7ms
f broken .git file in root                                 {"state":"failed","damaged":true,"calls":1} 7ms
f .git file without gitdir: in root                        {"state":"failed","text":"fatal: invalid gitfile format: <tmp>/c4/.git","status":128,"calls":1} 7ms
f empty .git file in root                                  {"state":"failed","text":"fatal: invalid gitfile format: <tmp>/c5/.git","status":128,"calls":1} 8ms
? .git a dangling link in root                             {"state":"failed","damaged":true,"calls":1} 7ms
? .git a FIFO in root                                      {"state":"failed","text":"fatal: not a regular file: '<tmp>/c7/.git'","status":128,"calls":1} 8ms
? .git folder mode 000                                     {"state":"failed","damaged":true,"calls":1} 7ms
? .git file mode 000                                       {"state":"failed","text":"fatal: error opening '<tmp>/c9/.git': Permission denied","status":128,"calls":1} 7ms
f broken .git file above                                   {"state":"failed","text":"fatal: not a git repository: (null)","status":128,"calls":1} 8ms
b empty .git above                                         {"state":"not checked","reason":"git says this folder is in no repository","calls":1} 7ms
e ignored by outer                                         {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/o","common":"../.git","calls":2} 23ms
d clear                                                    {"state":"clear","calls":1,"stderr":""} 8ms
e taken back by !                                          {"state":"clear","negated":true,"calls":1} 8ms
e mixed                                                    {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"**/logs/*","path":"logs/y"}],"top":"<tmp>/o","common":"../.git","calls":2} 14ms
N43 empty .git in root, outer sound                        {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/o","common":"../.git","calls":2} 14ms
tracked by outer                                           {"state":"clear","calls":1,"stderr":""} 9ms
f path behind a link                                       {"state":"failed","text":"fatal: pathspec 'lnk/x' is beyond a symbolic link","status":128,"calls":1} 8ms
f path outside                                             {"state":"failed","text":"fatal: ../../x: '../../x' is outside repository at '<tmp>/o'","status":128,"calls":1} 8ms
odd names                                                  {"state":"ignored","rec":[{"source":".gitignore","line":"2","pattern":"*.log","path":"a\nb.log"},{"source":".gitignore","line":"2","pattern":"*.log","path":"a\"b.log"},{"source":".gitignore","line":"2","pattern":"*.log","path":"中 文.log"}],"top":"<tmp>/o","common":"../.git","calls":2} 15ms
dir rule negated                                           {"state":"clear","calls":1,"stderr":""} 9ms
pattern \!x (a literal !)                                  {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"\\!x","path":"!x"}],"top":"<tmp>/o2","common":".git","calls":2} 17ms
global                                                     {"state":"ignored","rec":[{"source":"<tmp>/g.ig","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/o2","common":".git","calls":2} 15ms
f owner not trusted, root                                  {"state":"failed","text":"fatal: detected dubious ownership in repository at '<tmp>/u'\nTo add an exception for this directory, call:\n\n\tgit config --global --add safe.directory <tmp>/u","status":128,"calls":1} 11ms
f owner not trusted, above                                 {"state":"failed","text":"fatal: detected dubious ownership in repository at '<tmp>/u'\nTo add an exception for this directory, call:\n\n\tgit config --global --add safe.directory <tmp>/u","status":128,"calls":1} 8ms
f bare                                                     {"state":"failed","text":"fatal: this operation must be run in a work tree","status":128,"calls":1} 8ms
f broken global config                                     {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/u","common":".git","calls":2} 13ms
f broken global config, no repo                            {"state":"not checked","reason":"git says this folder is in no repository","calls":1} 8ms
f root missing                                             {"state":"failed","text":"ENOENT","calls":1} 2ms
f hang, text on stderr, limit 1 s                          {"state":"failed","text":"git did not answer within 10 seconds; run the command again","calls":1} 1003ms
f ignores TERM; child keeps the pipes; limit 1 s           {"state":"failed","text":"git did not answer within 10 seconds; run the command again","calls":1} 1002ms
f ended by a signal                                        {"state":"failed","text":"git was ended by SIGTERM","calls":1} 9ms
exit 0 and no output                                       {"state":"clear","negated":true,"calls":1} 4ms
f exit 3, no text                                          {"state":"failed","text":"","status":3,"calls":1} 7ms
never reads stdin, 200 kB                                  {"state":"failed","text":"git did not answer within 10 seconds; run the command again","calls":1} 1004ms
exits before reading stdin, 200 kB                         {"state":"failed","text":"EPIPE","calls":1} 9ms
f rev-parse hangs                                          {"state":"failed","text":"git did not answer within 10 seconds; run the command again","calls":2} 1014ms
first git on PATH not executable                           {"state":"failed","text":"EACCES","calls":1} 2ms
first git not a program                                    {"state":"failed","text":"ENOEXEC","calls":1} 2ms
N23 PATH folder a link into the range                      {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/u","common":".git","calls":2} 14ms
N23 git a link into the range                              {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/u","common":".git","calls":2} 13ms
N23 empty, ., relative, root                               {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/u","common":".git","calls":2} 15ms
N23 fsmonitor                                              {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/u","common":".git","calls":2} 14ms
no trace
hook                                                       {"state":"ignored","rec":[{"source":".gitignore","line":"1","pattern":"logs/","path":"logs/x"}],"top":"<tmp>/u","common":".git","calls":2} 14ms
hook                                                       {"state":"clear","calls":1,"stderr":""} 9ms
GIT_DIR elsewhere                                          {"state":"clear","calls":1,"stderr":""} 8ms
GIT_DIR and GIT_WORK_TREE                                  {"state":"clear","calls":1,"stderr":""} 8ms
f broken global config                                     {"state":"failed","text":"fatal: bad config line 1 in file <tmp>/gc2","status":128,"calls":1} 12ms
f the same, no repository                                  {"state":"failed","text":"fatal: bad config line 1 in file <tmp>/gc2","status":128,"calls":1} 9ms
-- EPIPE: many paths, git ends before it reads them
100 paths, 5200 bytes: status 128 error undefined | fatal: not a git repository (or any of the parent directories): .git
1000 paths, 52000 bytes: status 128 error undefined | fatal: not a git repository (or any of the parent directories): .git
5000 paths, 260000 bytes: status 128 error EPIPE | fatal: not a git repository (or any of the parent directories): .git
20000 paths, 1040000 bytes: status 128 error EPIPE | fatal: not a git repository (or any of the parent directories): .git
-- /usr/bin/git where the developer tools cannot be found
DEVELOPER_DIR=/nonexistent exit 1 stdout        0 stderr: xcrun: error: missing DEVELOPER_DIR path: /nonexistent
/Library/Developer/CommandLineTools
<string>com.apple.dt.xcode_select.tool-shim-public</string>
<key>DTXcode</key>
<key>DTXcodeBuild</key>
-- info/exclude itself a link
main                                                       {"state":"ignored","rec":[{"source":".git/info/exclude","line":"1","pattern":"ex/","path":"ex/f"}],"top":"<tmp>/m","common":".git","calls":2} 14ms
linked worktree                                            {"state":"ignored","rec":[{"source":"<tmp>/m/.git/info/exclude","line":"1","pattern":"ex/","path":"ex/f"}],"top":"<tmp>/mw","common":"<tmp>/m/.git","calls":2} 14ms
-- a repository inside src/
untracked embedded repository                              {"state":"clear","calls":1,"stderr":""} 9ms
the same as a gitlink in the index                         {"state":"failed","text":"fatal: Pathspec 'src/sub/f' is in submodule 'src/sub'","status":128,"calls":1} 7ms
-- PATH and Path both set
none found: the first of the two names was read
```

`measure-find-git-win32.mjs`：

```text
ok   {"Path":";D:\\git"} -> D:\git\git.exe
ok   {"Path":".;D:\\git"} -> D:\git\git.exe
ok   {"Path":"C:\\range;D:\\git"} -> D:\git\git.exe
ok   {"Path":"C:/Range;D:\\git"} -> D:\git\git.exe
ok   {"Path":"c:\\RANGE\\sub;D:\\git"} -> D:\git\git.exe
ok   {"Path":"\\tools;D:\\git"} -> D:\git\git.exe
ok   {"Path":"/tools;D:\\git"} -> D:\git\git.exe
ok   {"Path":"C:tools;D:\\git"} -> D:\git\git.exe
ok   {"Path":"tools;D:\\git"} -> D:\git\git.exe
ok   {"Path":"\"C:\\Program Files\\Git\\cmd\";D:\\git"} -> D:\git\git.exe
ok   {"Path":"E:\\cmdonly;D:\\git"} -> D:\git\git.exe
ok   {"Path":"G:\\into;D:\\git"} -> D:\git\git.exe
ok   {"Path":"F:\\link;D:\\git"} -> D:\git\git.exe
ok   {"Path":"\\\\host\\share;D:\\git"} -> \\host\share\git.exe
ok   {"Path":"D:/git"} -> D:\git\git.exe
ok   {"pAtH":"D:\\git"} -> D:\git\git.exe
ok   {"Path":"C:\\range"} -> undefined
```

## 7. hook：從 index 移除、型別變更（TQ9、TQ10 用）

腳本是 [`measure-hook-T-0094.sh`](measure-hook-T-0094.sh)，每一種情境是真的 `git commit`。`plain` 是 `efd25c3`；`proto` 另外套用了粗略實作（沒有交付，差別只有名稱規則、問一次 git、`src` 本身是不是連結）。

```text
== plain
- dist: out of the index, folder left on disk
  exit 0
    [pre-commit] ✓ dist
- logs: out of the index, folder left on disk
  exit 0
    [pre-commit] ✓ logs
- plain-one: out of the index, folder left on disk
  exit 0
    [pre-commit] ⊘ plain-one (removed)
    [pre-commit] ✓ plain-one
- git rm of an ordinary challenge, an ignored src/__pycache__/x.pyc stays
src
  exit 1
    [pre-commit] ✗ plain-two
      - incomplete challenge (missing challenge.yaml)
- one source file becomes a link: only that
T	platform/challenge/door-is-open/src/extra.txt
  exit 0
- the same, and another source file changed
M	platform/challenge/door-is-open/src/app.py
T	platform/challenge/door-is-open/src/extra.txt
  exit 0
    [pre-commit] ✓ door-is-open
- a new link
A	platform/challenge/door-is-open/src/new.txt
  exit 0
    [pre-commit] ✓ door-is-open
- the brief becomes a link
T	platform/zh-TW/challenge/door-is-open/index.md
  exit 0
== proto
- dist: out of the index, folder left on disk
  exit 1
    [pre-commit] ✗ dist
      - name: reserved
- logs: out of the index, folder left on disk
  exit 1
    [pre-commit] ✗ logs
      - git: ignored
- plain-one: out of the index, folder left on disk
  exit 0
    [pre-commit] ⊘ plain-one (removed)
    [pre-commit] ✓ plain-one
- git rm of an ordinary challenge, an ignored src/__pycache__/x.pyc stays
src
  exit 1
    [pre-commit] ✗ plain-two
      - incomplete challenge (missing challenge.yaml)
- one source file becomes a link: only that
T	platform/challenge/door-is-open/src/extra.txt
  exit 0
- the same, and another source file changed
M	platform/challenge/door-is-open/src/app.py
T	platform/challenge/door-is-open/src/extra.txt
  exit 0
    [pre-commit] ✓ door-is-open
- a new link
A	platform/challenge/door-is-open/src/new.txt
  exit 0
    [pre-commit] ✓ door-is-open
- the brief becomes a link
T	platform/zh-TW/challenge/door-is-open/index.md
  exit 0
```
