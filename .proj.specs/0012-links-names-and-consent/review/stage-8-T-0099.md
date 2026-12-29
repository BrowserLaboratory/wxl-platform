# T-0099 第 8 階段：實機驗證

日期：2026-12-29。macOS（APFS，不分大小寫）、git 2.54、Node 24。程式是 `998580e`（rebase 之後的 commit 編號不同，`scripts/` 的內容相同）。在丟棄式 clone 上執行真的指令，不讀執行機器的 git 設定；腳本是 [`stage-8-T-0099.py`](stage-8-T-0099.py)，每個指令時限 20 秒，每次執行前還原 clone 並確認工作樹乾淨。

**第二十一次決議的修正之後**（`2febd1a`，在 `4619321` 的 clone 上）：第 1 節的 96 次全部重跑，輸出和第 4 節逐字相同；四題的 payload 大小與筆數也相同。第 2 節的 `pnpm build` 與第 3 節的頁面沒有重跑，因為修正沒有動 keygen 與頁面。

**涵蓋的介面**：終端機的指令、真的 `git commit`、建置後的網站。

## 1. N49–N51：16 個狀態，各跑 6 種指令

| 結果 | 次數 |
|---|---|
| 結束碼 1，說明原因 | 93 |
| 結束碼 0：單跑 `challenge:analyze` 遇到上層連結（N50 的已知限制） | 3 |
| 到時限還沒結束 | 0 |
| 產生新模組，或多出一個 commit | 0 |

`git commit` 失敗的 16 次，index 與 stash 清單都不變。要分清楚是誰擋的：

- **所以這三種在真的 commit 裡沒有驗證到 AF6、IR1 的字樣**；字樣由其他五種指令驗證。`app`、`flag`、`challenge.yaml` 這種已經被追蹤的檔案變成 FIFO 時，擋下 commit 的是 hook 裡的 `git stash`，印的是 git 的話（`cannot hash …`），還沒走到驗證；加上 `--no-verify` 時 commit 會成功（實測），因為暫存的內容裡沒有 FIFO。`.fsignore` 沒有被追蹤，走得到驗證，由它指名。
- `platform` 是連結時，擋下的是 T-0095 的 HK1。
- 上層連結的其他兩種，由這張票的驗證指名。

逐項輸出在第 4 節。

## 2. `pnpm build`

| 狀態 | 結果 |
|---|---|
| `just-a-preview` 的 `app` 指到 `../../../outside.py`（檔案存在） | 結束碼 1，印 AF2；前一題 `door-is-open` 已完成，後面兩題不動，沒有產生網站 |
| 還原之後 | 結束碼 0 |
| 四題的 payload 和合併基準 `9e012dc` 比較 | 大小與筆數都相同：11485／2、28911／10、31691／13、18739／2（位元組／筆） |

## 3. 一般題目的頁面

建置後的 `just-a-preview`，新版與合併基準各一份，用 Playwright 的 Chromium 開啟。兩邊的 Browser 面板都在 5 秒內顯示題目的首頁「Prompt templates」，文字相同，沒有頁面錯誤；Source 面板列出 `app.py` 與樣板。新版的截圖看過。

桌面應用程式內建的瀏覽器先試過：兩個版本都停在載入中，主控台訊息相同（註冊不了 Service Worker，面板當時是隱藏的），所以沒有用它判定。

沒有驗證：Windows 與 Linux 上的指令（Linux 由 CI 的測試涵蓋）、Cloudflare 上的網站、其他瀏覽器。

## 4. 輸出

路徑以 `<tmp>`、`<clone>` 代替；每次最多三行。


### app: ../ to a file that is there
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml leads out of src/: "../../../../../<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- analyze: exit 1; new module: no
    - app in challenge.yaml leads out of src/: "../../../../../<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml leads out of src/: "../../../../../<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml leads out of src/: "../../../../../<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - app: app in challenge.yaml leads out of src/: "../../../../../<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.

### app: absolute
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml is an absolute path or begins with a drive letter: "<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- analyze: exit 1; new module: no
    - app in challenge.yaml is an absolute path or begins with a drive letter: "<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml is an absolute path or begins with a drive letter: "<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml is an absolute path or begins with a drive letter: "<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - app: app in challenge.yaml is an absolute path or begins with a drive letter: "<tmp>/out/s.py". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.

### flag: ../ to a file that is there
- validate: exit 1; new module: no
    ✗ flag: flag in challenge.yaml leads out of src/: "../../../../../<tmp>/out/f". Name a file inside the challenge's own src/ folder, by its path from there, such as flag.txt.
- analyze: exit 1; new module: no
    - flag in challenge.yaml leads out of src/: "../../../../../<tmp>/out/f". Name a file inside the challenge's own src/ folder, by its path from there, such as flag.txt.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: flag
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: flag in challenge.yaml leads out of src/: "../../../../../<tmp>/out/f". Name a file inside the challenge's own src/ folder, by its path from there, such as flag.txt.
- keygen: exit 1; new module: no
    [door-is-open] flag in challenge.yaml leads out of src/: "../../../../../<tmp>/out/f". Name a file inside the challenge's own src/ folder, by its path from there, such as flag.txt.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - flag: flag in challenge.yaml leads out of src/: "../../../../../<tmp>/out/f". Name a file inside the challenge's own src/ folder, by its path from there, such as flag.txt.

### app a link out of the range
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.
    ✗ git: src/app.py is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
- analyze: exit 1; new module: no
    - app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app, git
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - app: app in challenge.yaml goes through a symbolic link: src/app.py. Put the file or folder itself there.
    - git: src/app.py is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there

### src a link
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml goes through a symbolic link: src. Put the file or folder itself there.
    ✗ flag: flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src. Put the file or folder itself there.
    ✗ git: src is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
- analyze: exit 1; new module: no
    - app in challenge.yaml goes through a symbolic link: src. Put the file or folder itself there.
    - flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src. Put the file or folder itself there.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app, flag, git
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml goes through a symbolic link: src. Put the file or folder itself there.; flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src. Pu
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml goes through a symbolic link: src. Put the file or folder itself there.
    [door-is-open] flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src. Put the file or folder itself there.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - app: app in challenge.yaml goes through a symbolic link: src. Put the file or folder itself there.
    - flag: flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src. Put the file or folder itself there.

### flag.txt a link, not declared
- validate: exit 1; new module: no
    ✗ flag: flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.
    ✗ git: src/flag.txt is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
- analyze: exit 1; new module: no
    - flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: flag, git
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.
- keygen: exit 1; new module: no
    [door-is-open] flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - flag: flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src/flag.txt. Put the file or folder itself there.
    - git: src/flag.txt is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there

### app a folder
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml names src/d.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- analyze: exit 1; new module: no
    - app in challenge.yaml names src/d.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml names src/d.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml names src/d.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - app: app in challenge.yaml names src/d.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.

### app: App.py
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml is "App.py", but the file in src/ is named "app.py": upper and lower case differ, and on some systems those are two names. Write "app.py" in challenge.yaml.
- analyze: exit 1; new module: no
    - app in challenge.yaml is "App.py", but the file in src/ is named "app.py": upper and lower case differ, and on some systems those are two names. Write "app.py" in challenge.yaml.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml is "App.py", but the file in src/ is named "app.py": upper and lower case differ, and on some systems those are two names. Write "app.py" in challenge.yaml.
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml is "App.py", but the file in src/ is named "app.py": upper and lower case differ, and on some systems those are two names. Write "app.py" in challenge.yaml.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - app: app in challenge.yaml is "App.py", but the file in src/ is named "app.py": upper and lower case differ, and on some systems those are two names. Write "app.py" in challenge.yaml.

### app with a backslash
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml holds a backslash: "a\\b.py". Write / between folders; a file or folder whose own name holds a backslash has to be renamed.
- analyze: exit 1; new module: no
    - app in challenge.yaml holds a backslash: "a\\b.py". Write / between folders; a file or folder whose own name holds a backslash has to be renamed.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml holds a backslash: "a\\b.py". Write / between folders; a file or folder whose own name holds a backslash has to be renamed.
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml holds a backslash: "a\\b.py". Write / between folders; a file or folder whose own name holds a backslash has to be renamed.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - app: app in challenge.yaml holds a backslash: "a\\b.py". Write / between folders; a file or folder whose own name holds a backslash has to be renamed.

### platform/challenge a link
- validate: exit 1; new module: no
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
    "platform/challenge"
- analyze: exit 0; new module: no
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: git
- verify L2: exit 1; new module: no
    ✗ L2 failed: keygen exit 1: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
    "platform/challenge"
- keygen: exit 1; new module: no
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
    "platform/challenge"
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - git: platform/challenge is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
    [pre-commit] ✗ just-a-preview

### platform/en/challenge a link
- validate: exit 1; new module: no
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
    "platform/en/challenge"
- analyze: exit 0; new module: no
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: git
- verify L2: exit 1; new module: no
    ✗ L2 failed: keygen exit 1: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
    "platform/en/challenge"
- keygen: exit 1; new module: no
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
    "platform/en/challenge"
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - git: platform/en/challenge is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
    [pre-commit] ✗ just-a-preview

### platform a link
- validate: exit 1; new module: no
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
- analyze: exit 0; new module: no
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: git
- verify L2: exit 1; new module: no
    ✗ L2 failed: keygen exit 1: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
- keygen: exit 1; new module: no
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ platform is a symbolic link, so the hook will not read or write through it. Put the file or folder itself there and commit again. Nothing was changed.

### app a FIFO
- validate: exit 1; new module: no
    ✗ app: app in challenge.yaml names src/app.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- analyze: exit 1; new module: no
    - app in challenge.yaml names src/app.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: app
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: app in challenge.yaml names src/app.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- keygen: exit 1; new module: no
    [door-is-open] app in challenge.yaml names src/app.py, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as app.py.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    錯誤: platform/challenge/door-is-open/src/app.py：不支援的檔案類型
    致命錯誤: cannot hash platform/challenge/door-is-open/src/app.py

### flag a FIFO
- validate: exit 1; new module: no
    ✗ flag: flag, which defaults to "flag.txt" when omitted from challenge.yaml, names src/flag.txt, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as flag.txt.
- analyze: exit 1; new module: no
    - flag, which defaults to "flag.txt" when omitted from challenge.yaml, names src/flag.txt, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as flag.txt.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: flag
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: flag, which defaults to "flag.txt" when omitted from challenge.yaml, names src/flag.txt, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there,
- keygen: exit 1; new module: no
    [door-is-open] flag, which defaults to "flag.txt" when omitted from challenge.yaml, names src/flag.txt, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as flag.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    錯誤: platform/challenge/door-is-open/src/flag.txt：不支援的檔案類型
    致命錯誤: cannot hash platform/challenge/door-is-open/src/flag.txt

### .fsignore a FIFO
- validate: exit 1; new module: no
    ✗ .fsignore: src/.fsignore is not, and does not lead to, a regular file. Put a regular file there.
- analyze: exit 1; new module: no
    - src/.fsignore is not, and does not lead to, a regular file. Put a regular file there.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: .fsignore
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: src/.fsignore is not, and does not lead to, a regular file. Put a regular file there.
- keygen: exit 1; new module: no
    [door-is-open] src/.fsignore is not, and does not lead to, a regular file. Put a regular file there.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    [pre-commit] ✗ door-is-open
    - .fsignore: src/.fsignore is not, and does not lead to, a regular file. Put a regular file there.

### challenge.yaml a FIFO
- validate: exit 1; new module: no
    ✗ declaration: challenge.yaml is not, and does not lead to, a regular file. Put a regular file there.
- analyze: exit 1; new module: no
    - challenge.yaml is not, and does not lead to, a regular file. Put a regular file there.
- verify L1: exit 1; new module: no
    ✗ L1 failed: validate failed: declaration
- verify L2: exit 1; new module: no
    ✗ L2 failed: analyze errors: challenge.yaml is not, and does not lead to, a regular file. Put a regular file there.
- keygen: exit 1; new module: no
    [door-is-open] challenge.yaml is not, and does not lead to, a regular file. Put a regular file there.
- git commit: exit 1; new commit: no; index and stash unchanged: True
    錯誤: platform/challenge/door-is-open/challenge.yaml：不支援的檔案類型
    致命錯誤: cannot hash platform/challenge/door-is-open/challenge.yaml
