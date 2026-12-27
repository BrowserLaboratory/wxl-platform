# T-0090 第 7 階段 security review

## 範圍

- **依據**：`.claude/skills/security-review/SKILL.md`（專案版，明確讀過），以及它的 `references/upstream-security-review.md`、`docs/agents/review.md`、ADR-0005。
- **讀的 commit**：`89273483c72a9d0aacf7c1b7629520a964544a57`，也就是第 6 階段修正之後；base 與 merge-base 都是 `603f10de9841f7e6f7afad43b27b081a64759ec5`。branch `tickets/T-0090/translation-target-unknown`。只有 committed diff，沒有 pending 或 untracked。
- **做法**：一個 `harness-reviewer` 列候選，另一個獨立的 `harness-reviewer` 過濾誤報。兩者都只能讀檔；diff 由這個 session 先存成檔案。
- **之後的變更**：產品程式、測試與 skill 檔都沒有變，用 `git diff --stat 8927348 HEAD -- scripts tests .claude .agents` 確認沒有輸出。只改了兩支審查用的腳本，由過濾者複審過（最後一節）；複審之後又依它的建議加了兩個檢查，那兩行沒有再審。

## 結論

13 個候選，最高 LOW；獨立過濾之後，**沒有確認任何由這份 diff 新增或變嚴重的安全缺陷**。這只說明檢查過的範圍，不代表整個專案安全。

| 候選 | 判定 | 處置 |
|---|---|---|
| SEC-1 量測腳本的 `--clone` 防護可以繞過，會刪掉真正 checkout 的 `platform/en/` | 安全面駁回（沒有攻擊者）；機制**屬實**，LOW | **已修**：以 inode 比對 git 物件庫、必須是最上層、`platform/en` 不能經過連結，而且裡面有 git 救不回來的內容就拒絕 |
| SEC-2 中斷時留下打不開的暫存資料夾 | 屬實，INFO | `probe-calls-T-0090.py` 改用 `finally`；Node 腳本收到中斷訊號的情況不處理，只影響暫存區 |
| SEC-3 ACL 的清理 | 屬實，INFO | 已修 |
| SEC-4 提示可能讓人放寬權限 | 駁回 | 不改 |
| SEC-5 Step 8 的刪除確認變弱 | 駁回：確認的關卡都沒有動 | 不改 |
| SEC-6 結束碼 3 在競態下仍可能說錯 | 既有，這份 diff 讓它變輕 | 使用者選 3a，不改 |
| SEC-7 紀錄裡的本機路徑 | 屬實，INFO | 路徑先經過 realpath；存進紀錄前用 grep 查過 |
| SEC-8、SEC-9 mutation 腳本的 cache 與 `GIT_DIR` | 屬實，INFO，沒有實害 | 不改 |
| SEC-10～SEC-13 | 駁回 | 不改 |
| N-1 `try` 也包住了印訊息的那一步（過濾時發現） | 正確性，INFO；走不到 | 不改，與第 6 階段的 P-9 相同 |

**實測 SEC-1 的修正**（只在拋棄式 clone 之間）：`.`、符號連結、大小寫不同的路徑、同一個 repository 的另一個 worktree、不是 git 的資料夾都被拒絕；`platform/en` 有未追蹤、已修改或被忽略的檔案時也被拒絕，而且什麼都沒刪。

**附帶發現**：`.gitignore` 的 `dist/` 讓 git 忽略 slug 叫 `dist` 的題目與翻譯（`git check-ignore -v platform/challenge/dist/challenge.yaml`），所以這種題目不但沒有頁面，也不會進版本控制。併入 T-0086 已列的 `dist` 候選票。

**沒有涵蓋**：相依套件的弱點掃描、可用性與流量限制、Windows、各終端機對跳脫序列的實際反應、跨票的 chain analysis（epic 收尾時做）。

---

以下是審查者的原文，只把本機絕對路徑換掉，標題降了兩級。

## 候選清單

### T-0090 第 7 階段 security review：候選清單（候選審查者）

#### 範圍

- 工作樹：`<worktree>`
- 分支：`tickets/T-0090/translation-target-unknown`
- base 與 merge-base：`603f10de9841f7e6f7afad43b27b081a64759ec5`；HEAD：`89273483c72a9d0aacf7c1b7629520a964544a57`
- 只看 committed diff。依 parent 提供的 manifest，沒有 pending 或 untracked 變更。Git 我沒有自己執行，以上都取自 `<scratchpad>/sec/manifest.txt`。
- 審查方式只有讀程式。我沒有執行任何指令、測試、probe 或 mutation，下面的證據都是讀到的或推論的。

依指示，我把想得到的每個疑點都列出來，包括上游方法說要略過的低嚴重度、加固類與「需要操作者失誤」類。這裡不判斷哪些是誤報，交給下一位獨立審查者。

#### 總覽

| 編號 | 位置 | 類別 | 嚴重度 | 信心 | 新增或既有 |
|---|---|---|---|---|---|
| SEC-1 | `review/probe-T-0090.mjs:20-25, 123, 146-148` | 破壞性工具的防護可以繞過 | LOW | 機制 0.85／發生 0.25 | 新增 |
| SEC-2 | probe `:49-52, :129-131`；`probe-calls-T-0090.py:42-48`；測試 T15 與 T9 (mode 0555) | 中斷時留下打不開的資料夾 | LOW | 0.4 | 新增（測試的作法沿用既有寫法） |
| SEC-3 | `probe-calls-T-0090.py:54-59` | 清理 macOS ACL 時沒有 `finally` | INFO | 0.3 | 新增 |
| SEC-4 | `scripts/create-translation.ts:168-171` | 補救提示可能引導人或 agent 過度放寬權限，或經由連結改到外部權限 | INFO～LOW | 0.2 | 新增 |
| SEC-5 | 四份 wxl-create skill 檔的 Step 8 item 4（`SKILL.md:210`、`SKILL.zhTW.md:190`） | 刪除確認的理由變窄 | INFO | 0.2 | 新增 |
| SEC-6 | `scripts/create-translation.ts:187-193` | 狀態 3 的「delete it」在 race 下仍不實 | INFO | 0.3 | 既有（使用者選 3a 不改） |
| SEC-7 | probe `:139` | clone 模式只遮了一部分本機路徑 | INFO | 0.3 | 新增 |
| SEC-8 | `mutations-T-0090.py:68, 76` | 經由 symlink 寫進真正 checkout 的 `node_modules/`，四個行程同時寫 | INFO | 0.2 | 新增 |
| SEC-9 | `mutations-T-0090.py:115-127` | 把 `GIT_DIR` 指向真正的 repo，同時把 cwd 換成暫存資料夾 | INFO | 0.15 | 新增 |
| SEC-10 | probe `:70, :77` | 會執行 clone 或 cwd 裡的程式碼 | INFO | 0.1 | 新增 |
| SEC-11 | `probe-calls-T-0090.py:5-6` | docker image 沒有固定 digest | INFO | 0.1 | 新增 |
| SEC-12 | `scripts/create-translation.ts:165-201` | 檢查到使用之間的時間差（TOCTOU）與連結 | INFO | 0.1 | 既有（D24） |
| SEC-13 | `scripts/create-translation.ts:80-82, 169` | `codeOf` 把錯誤的 `code` 原樣印出 | INFO | 0.05 | 新增的呼叫端 |

---

##### SEC-1　probe 的 `--clone` 防護可以繞過，繞過後會刪掉真正 checkout 的 `platform/en/` 內容

- **位置：**
  - `.proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs:20-25`（防護）
  - `:123`：`fs.rmSync(above, { recursive: true, force: true })`
  - `:146-148`：刪掉 `platform/en/` 底下每一個資料夾
- **類別：** 破壞性的審查工具，防護不完整（路徑正規化、符號連結、標記檔被 gitignore）
- **嚴重度：** LOW
- **信心：** 機制 0.85；實際發生 0.25
- **攻擊者與前提：** 沒有外部攻擊者，前提是操作者或 agent 下錯參數。符合下面任一種情況就會繞過：
  1. `--clone` 用另一種寫法指到 cwd 這個 checkout，例如經過符號連結的路徑（macOS 的 `/tmp`↔`/private/tmp`，或指向 checkout 的連結）。`resolve()` 只正規化 `.`、`..` 與結尾斜線，不解析符號連結；`process.cwd()` 則是實體路徑。
  2. 指到另一個真正的 checkout，例如從 worktree 指向主 checkout `wxl-platform/` 或另一個 worktree。這時 `clone === resolve('.')` 不成立。
  3. 那個真正的 checkout 裡有 `platform/challenge/dist/challenge.yaml`。
- **為什麼 (3) 擋不住：** `.gitignore:9` 是 `dist/`，所以 `dist` 題目的宣告與 brief 一律被忽略，`git status` 看不到。只要曾在真正的 checkout 裡誤跑第 8 階段的 setup（`pnpm create:challenge --name dist …`），這個標記就會一直留著，沒有人察覺。程式註解「No real checkout has a challenge `dist`」只是假設，程式沒有驗證。
- **資料流：** `--clone <路徑>` → `resolve` → `existsSync(<路徑>/platform/challenge/dist/challenge.yaml)` 為真 → 每一格都 `rmSync(<路徑>/platform/en/challenge, recursive)` → 最後五格之前，`readdirSync(<路徑>/platform/en)` 裡每個資料夾都被 `rmSync`。另外還會 `chmod` 並改寫 `platform/public/_redirects`。如果 `platform/en` 本身是指向外部的連結，`join(root, 'platform/en', name)` 會穿過連結刪到 repo 外面（較牽強）。
- **影響：** 真正 checkout 裡所有英文翻譯與 `platform/en/` 的頁面資料夾都被刪掉。tracked 檔可以從 git 救回；未 commit 的翻譯與未追蹤的檔案救不回來。
- **證據：** 直接讀到 `:20-25`、`:123`、`:146-148`、`.gitignore:9`。繞過的情境是推論，沒有執行。
- **修正建議：**
  - 兩邊都先 `fs.realpathSync` 再比較。
  - 用 `git -C <clone> rev-parse --show-toplevel` 與 `--git-common-dir` 比對，拒絕和 cwd 共用同一個 git 物件庫的 worktree。
  - 改用一個只有 setup 才會建立、而且不在 `.gitignore` 範圍內的標記檔；或要求 `git -C <clone> status --porcelain --ignored -- platform/en` 為空。
  - 刪除前列出要刪的路徑。

##### SEC-2　被中斷時留下權限 0444／0000 的資料夾（「打不開的資料夾」）

- **位置：**
  - probe `:49-52`（`--calls`：`chmodSync(above, mode)` 到還原之間沒有 `try/finally`）
  - probe `:129-131`（`cell`：有 `finally`）
  - `probe-calls-T-0090.py:42-48`（`os.chmod(above, mode)` 到 `os.chmod(above, 0o755)` 之間沒有 `try/finally`）
  - `tests/unit/scripts/create-translation-run.test.ts` 的 T15 各案例（helper `refuses` `:389-399`），以及 T9 (mode 0555)（約 `:1470-1478`）
- **類別：** 清理不完整，留下無法刪除的資料夾
- **嚴重度：** LOW
- **信心：** 0.4
- **攻擊者與前提：** 沒有攻擊者。執行中按 Ctrl-C、收到 SIGTERM，或 vitest worker 被砍。Node 收到 SIGINT 的預設行為是直接結束，不會執行 `finally`。
- **流程：** 資料夾被設成 0444 或 0000 → 行程中斷 → 權限沒有還原。
  - 在 `$TMPDIR`（`probe-T-0090-*`、`wxl-create-translation-*`、`tmp*`）或 clone 的 `platform/en/challenge`、`platform/en` 留下 0444 或 0000 的資料夾。
  - 裡面有東西時，一般使用者的 `rm -rf` 會因 EACCES 失敗，必須先 `chmod`。
  - clone 模式下，被中斷的那一刻 clone 就是這個狀態，後續手動清理會失敗。
- **影響：** 只是殘留、要手動處理，沒有寫到範圍外。另外 `refuses` 還原時用的是 `mode & 0o777`，會拿掉 setgid 或 sticky bit；新的 T9 案例用的是 `& 0o7777`，同一個檔案有兩種還原方式（票的 Limits 已記錄）。
- **證據：** 直接讀到。中斷的情境是推論。
- **修正建議：**
  - `--calls` 與 `probe-calls` 改用 `try/finally`，並加上 `process.on('SIGINT')`／`signal` handler 還原權限。
  - 清理前先 `chmod -R u+rwx`，或在 `rmSync` 失敗時先遞迴 `chmod` 再重試。

##### SEC-3　`probe-calls` 加了 macOS ACL 之後，清理沒有放在 `finally`

- **位置：** `.proj.specs/0011-choosing-the-primary-locale/review/probe-calls-T-0090.py:54-59`
- **類別：** 清理不完整
- **嚴重度：** INFO
- **信心：** 0.3
- **前提：** `chmod +a "<user> deny readattr"` 成功，但之後 `chmod -N` 失敗、丟出例外，或行程被中斷。另外，`getpass.getuser()` 讀的是 `LOGNAME`/`USER` 環境變數，與實際 uid 不一致時，可能把 ACL 套到另一個使用者身上，或讓 `chmod +a` 失敗。
- **流程：** `check=True` 丟出例外 → 跳過 `shutil.rmtree(d)` → `$TMPDIR` 留下一個帶 deny-readattr ACL 的資料夾。`lstat` 讀不到它，`rmtree` 也可能失敗。
- **影響：** 暫存區留下難以刪除的資料夾，沒有碰到暫存區以外。
- **證據：** 直接讀到；推論。
- **修正建議：** 用 `try/finally` 包住 `chmod -N` 與 `rmtree`；改用 `pwd.getpwuid(os.getuid()).pw_name`；腳本開頭像 `.mjs` 一樣拒絕以 root 執行（docstring 寫「not as root」，但程式沒有擋）。

##### SEC-4　新訊息的補救提示可能引導人或 agent 過度放寬權限

- **位置：** `scripts/create-translation.ts:168-171`

  ```
  Could not check for an existing translation (<code>): <path>. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
  ```
- **類別：** 不安全的操作指示（照做的人或 agent）
- **嚴重度：** INFO～LOW
- **信心：** 0.2
- **攻擊者與前提：** 沒有攻擊者。遇到的人或 agent（不在 wxl-create skill 流程裡的 ad-hoc agent）依字面去「修權限」。
- **流程：**
  1. 碰到 `EIO`、`ESTALE` 或其他非權限錯誤時，提示仍然點名權限。agent 可能嘗試 `chmod -R 777 platform/…` 或 `sudo`，讓檔案變成任何人都能寫。
  2. 訊息說「on it」。`dist` 底下的目標可能是指向 repo 外的連結；`chmod`（不帶 `-h`）會跟隨連結，改到外部資料夾的權限。
  3. 目標本身被刻意用 ACL 保護時（票 Limits：deny readattr），提示等於叫人拿掉那層保護。拿掉之後重跑會得到「already exists」，資料不會因此被刪，只是保護被移除。
  - wxl-create Step 8 的結束碼 1 只叫 agent「Show the user the error and take the next locale」，不會自動修，所以 skill 流程內沒有這條路。
- **影響：** 權限被放寬，或外部資料夾的權限被改。不會刪資料。
- **證據：** 直接讀到字串；照做後的後果是推論。
- **修正建議：** 這不算缺陷，比較像措辭可以再收斂。例如寫明「restore read and search (x) permission」，或錯誤碼不是 `EACCES`/`EPERM` 時不提權限；也可以在 skill 的結束碼 1 註明不要自動修權限。

##### SEC-5　Step 8 刪除確認的理由變窄

- **位置：** `.claude/skills/wxl-create/SKILL.md:210`、`.agents/skills/wxl-create/SKILL.md:210`、`.claude/skills/wxl-create/SKILL.zhTW.md:190`、`.agents/skills/wxl-create/SKILL.zhTW.md:190`
- **類別：** 破壞性動作的確認機制是否被削弱
- **嚴重度：** INFO
- **信心：** 0.2
- **前提：** 結束碼 3 時，資料夾在執行之前就已存在。依我的閱讀，POSIX 上這只剩 race 會發生。Windows 的 `lstat` 錯誤碼沒有驗證（`NO_MODES` 在 win32 會略過，票的 Limits 也說沒驗證）。
- **流程：**
  - 舊句子說「訊息不一定準」，理由是「指令無法判斷資料夾是不是本來就在」。新句子只說「不要只憑這句話就刪，因為別的程式可能放了東西」，間接表示資料夾確實是這次建的。
  - 在 race 或未驗證的平台上，讀者可能因此低估「資料夾本來就在」的可能。
- **沒有變的部分（直接讀到 `:210-219`）：** 先保留、列出內容（含隱藏檔）、`keep` 是預設、只有回覆 `delete` 才刪、刪的路徑必須完整寫出且不能用 shell 變數組成、「無法判斷就不問、保留」。實質的確認關卡沒有被拿掉。
- **影響：** 只在說服力上變弱，刪除仍要使用者明確回覆 `delete`。
- **證據：** 直接讀到四份檔；EN 與 ZH 語意一致。
- **修正建議：** 可以考慮寫成「另一個程式可能在指令執行期間建了它或放了東西」，同時涵蓋兩種情況；或什麼都不改。

##### SEC-6（既有）　狀態 3 的「this run made it: delete it」在 race 下仍然不實

- **位置：** `scripts/create-translation.ts:187-193`
- **類別：** 不安全的操作指示
- **嚴重度：** INFO
- **信心：** 0.3
- **前提：** 同一使用者的其他行程在 `mkdir(folder)` 成功後放了檔案進去，接著 `writeFile` 以非 EEXIST 的錯誤失敗；或是 `isTaken` 之後權限在同一瞬間被改。
- **影響：** 照做「delete it」會連別人的檔案一起刪掉。
- **證據：** 票 Limits 第 1 點與問題 3 已經記錄，使用者選 3a 不改。這份 diff 讓非 race 的那條路徑消失（T15），沒有讓它變嚴重。現在擋在中間的只剩 skill 的刪除確認，見 SEC-5。
- **修正建議：** 不在本票範圍。若要修，就是選項 3b：只有記到 `made` 旗標時才說「this run made it」。

##### SEC-7　clone 模式的輸出只遮了一部分本機路徑

- **位置：** probe `:139`：`got.err.trim().replaceAll(root, '<clone>')`；stdout 沒有遮。
- **類別：** 本機資訊外洩到要 commit 的紀錄裡
- **嚴重度：** INFO
- **信心：** 0.3
- **前提：** 第 8 階段把 probe 的輸出貼進票或 review 紀錄後 commit。
- **流程：**
  - `root` 是 `resolve(--clone)`，沒有 realpath。被測的腳本用 `import.meta.url` 算自己的 root，ESM loader 給的通常是實體路徑。
  - 所以 `--clone` 用符號連結的寫法時（例如 `/tmp/c` 實為 `/private/tmp/c`，或 home 底下的連結），理由 4 的 `scandir '<絕對路徑>'` 不會被替換，或只換掉一部分，變成 `/private<clone>/…`。
  - pnpm 或 Node 的警告也可能帶出 home 路徑。
  - 表頭會印 `uid`。目前 commit 的只有「uid 1000」（容器），我 grep 過 full.diff，沒有找到 `/Users/`、`/private/`、`/var/folders`。
- **影響：** 使用者名稱與目錄結構進入公開的 repo 歷史。不是秘密，但專案規則要求不洩漏本機資訊。
- **證據：** 直接讀到；路徑不一致是推論。
- **修正建議：** 用 `fs.realpathSync(root)` 和原字串都替換一次；stdout 也套用；貼進紀錄前 grep 一次。

##### SEC-8　mutation 腳本經由 symlink 寫進真正 checkout 的 `node_modules/`，而且同時有四個行程

- **位置：** `.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0090.py:68`（`os.symlink(ROOT / 'node_modules', …)`）、`:76`（四份 copy 同時跑 vitest）
- **類別：** 寫到工作區以外的位置；同時寫入
- **嚴重度：** INFO
- **信心：** 0.2
- **流程：** vitest 的 cache（`node_modules/.vite/vitest/…`）經由 symlink 寫回真正的 checkout，四個行程可能同時改寫同一個結果檔。
- **影響：** 真正 checkout 的 vitest cache 可能壞掉或內容錯亂。cache 是 gitignored，影響只是下次執行的排序或速度。docstring 現在寫「Nothing in the checkout is written but vitest's cache in node_modules/」，說法準確。
- **證據：** 直接讀到；cache 位置依 vitest 預設推論，沒有核對 `vitest.config.ts`。
- **修正建議：** 給每份 copy 一個自己的 `--cache.dir`（或 `cacheDir`），或用 `--no-cache`。

##### SEC-9　`skill()` 把 `GIT_DIR` 指向真正的 repo，同時把 cwd 換成暫存資料夾

- **位置：** `mutations-T-0090.py:115-127`（`os.environ['GIT_DIR'] = git_dir`、`os.chdir(tmp)`、`finally: del os.environ['GIT_DIR']`）
- **類別：** 行程全域狀態；可能動到真正 repo 的 index
- **嚴重度：** INFO
- **信心：** 0.15
- **流程：** 有 `GIT_DIR`、沒有 `GIT_WORK_TREE` 時，git 會把 cwd（暫存資料夾）當成工作樹。
  - 目前 `checks-T-0089.py:39-86` 只用到 `ls-tree`、`show`，兩者都唯讀（我核對過；`LIST_TRACKED=False` 時不跑 `ls-files`）。
  - 如果之後 `checks-T-0089.py` 加了會刷新或寫入 index 的子指令（`status`、`diff`、`add`），就會用暫存資料夾的內容去對照這個 worktree 的 index（`git rev-parse --absolute-git-dir` 在 worktree 裡給的是 `.git/worktrees/<name>`）。
  - 使用者原本設的 `GIT_DIR` 會被覆寫，最後被刪掉。
  - `os.environ` 與 `chdir` 設在 `try` 之前（stage 6 的 S-18 已提到）。
- **影響：** 目前沒有實害；是潛在的風險。
- **證據：** 直接讀到。
- **修正建議：** 把 env 只傳給子行程（`subprocess.run(env=…)`），不要改 `os.environ`；或改用 `git -C <ROOT>` 加上 `--no-optional-locks`。

##### SEC-10　probe 會執行 clone 或 cwd 裡的程式碼

- **位置：**
  - probe `:77`：`spawnSync('pnpm', [... 'create:translation' ...], { cwd: clone })`，執行的是 clone 自己 `package.json` 裡的 script。
  - probe `:70`：非 clone 模式 `import(resolve('scripts/create-translation.ts'))`，取決於 cwd。
- **類別：** 在不受信任的目錄裡執行程式
- **嚴重度：** INFO
- **信心：** 0.1
- **前提：** `--clone` 或 cwd 指到內容不可信的目錄。第 8 階段的 clone 是自己推上去的 head，可信。
- **影響：** 以使用者權限執行任意程式碼，前提是使用者自己選了不可信的目錄。
- **修正建議：** 在 docstring 註明「只用於自己的 clone」；非 clone 模式改用 `import.meta.url` 推算 repo 根目錄。

##### SEC-11　docker 指令的 image 沒有固定 digest

- **位置：** `probe-calls-T-0090.py:5-6`（`python:3.12-slim`）
- **類別：** 供應鏈（沒有固定版本）
- **嚴重度：** INFO
- **信心：** 0.1
- **說明：** 已加上 `--network none`、`--user 1000:1000`，沒有掛載 volume，腳本從 stdin 讀入，暴露面很小。只影響量測能不能重現。
- **修正建議：** 寫成 `python:3.12-slim@sha256:…`。

##### SEC-12（既有）　檢查到使用之間的時間差（TOCTOU）與連結

- **位置：** `scripts/create-translation.ts:165-201`
- **類別：** TOCTOU、符號連結
- **嚴重度：** INFO
- **信心：** 0.1
- **說明：**
  - 新加的拒絕發生在任何寫入之前，沒有新增時間窗。
  - 以前 0444 加上 `dist` 加上連結的情況會走到狀態 3，訊息叫人刪（可能讓人 `rm -rf link/`）；現在改為結束碼 1，這個風險反而變小。
  - 剩下的是既有的：`lstat` 回 ENOENT 之後，同一使用者把 `platform/<L>/challenge` 換成連結，遞迴 `mkdir` 與 `wx` 寫入會穿過去（T-0086 SEC-5，D24 已排除）。
  - `ENOTDIR` 回傳 false 不會把既有目標誤判成「沒有東西」：路徑經過檔案時，目標不可能存在。
- **修正建議：** 不在本票範圍；沿用 D24 的後續票。

##### SEC-13　`codeOf` 原樣印出錯誤的 `code`

- **位置：** `scripts/create-translation.ts:80-82, 169`
- **類別：** 輸出內容（控制字元）
- **嚴重度：** INFO
- **信心：** 0.05
- **說明：**
  - 正式執行時 `code` 來自 Node 的 errno 字串，只有英數字。路徑是 `folderRel`，由通過文法的 slug 與清單內的語系組成，不含控制字元、不是絕對路徑，也不轉印檔案系統的訊息（MN13 守著）。
  - 只有在將來有相依套件或 mock 丟出帶任意 `code` 屬性的物件時，才可能把那段字串原樣印到終端機。
  - 和舊的狀態 3 訊息相比，新訊息透露的本機資訊沒有增加。
- **修正建議：** 不需要；如果在意，可以限制成 `/^[A-Z0-9_]+$/`，不符合就印 `unknown`。

---

#### 檢查過、沒有列為候選的部分

- **測試會不會動到真正的檔案：**
  - T15 與 T9 新案例都用 `makeRoot`（`mkdtemp` 加 `realpath`，在 `tmpdir` 底下）；`afterEach` 會刪除。
  - `afterAll` 比對真正的 `platform/public/_redirects` 沒變（`:170-174`）。
  - T15 (6) 的 `vi.doMock('node:fs')` 只對目標路徑丟 `EIO`，其他呼叫都交給真的函式，並在 `finally` 裡 `doUnmock` 加 `resetModules`。
  - `refuses` 在 `finally` 裡還原權限。
- **mutation 的 copy：** `copytree` 預設 `symlinks=False`，會把連結複製成實體內容，所以寫 `copy/SRC` 不會穿到 ROOT。CT 裡 T11 (28) 的 `commandCopy` 在 copy 裡用的 `REPO_ROOT` 也是 copy 本身。
- **`checks-T-0089.py` 的 git 子指令：** 都是唯讀。
- **skill 的刪除確認：** `keep` 預設、只認 `delete`、完整路徑、不用 shell 變數，都沒有被改動；EN 與 ZH、`.claude` 與 `.agents` 四份一致。
- **文件洩漏：** 在 full.diff 裡 grep `/Users/`、`phoenix`、`/private/`、`/var/folders`、`/home/`、email、token，只找到「uid 1000」（容器）。

#### 沒有涵蓋

- 沒有執行任何指令、測試、probe、mutation 或 `git`；scope 與 SHA 都取自 parent 的 manifest。
- Windows 上 `lstat` 與 `chmod` 的實際行為、ACL、junction（SEC-5 的前提）都沒有驗證。
- 沒有逐字讀 vitest 的 cache 位置與 `vitest.config.ts`（SEC-8 是推論）。
- 沒有從頭到尾讀 `.proj.specs/0011-choosing-the-primary-locale/review/` 底下其他新增的 Markdown 紀錄（code-review、tdd、test-plan-challenge），只用 grep 找本機路徑與破壞性指令。
- 不在範圍：相依套件的弱點掃描、可用性與流量限制、各終端機對跳脫序列的實際反應、跨票的 chain analysis（epic 收尾時做）。

#### 相關檔案

- scripts/create-translation.ts
- .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs
- .proj.specs/0011-choosing-the-primary-locale/review/probe-calls-T-0090.py
- .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0090.py
- .proj.specs/0011-choosing-the-primary-locale/review/checks-T-0089.py
- tests/unit/scripts/create-translation-run.test.ts
- .claude/skills/wxl-create/SKILL.md（另三份：`.claude/skills/wxl-create/SKILL.zhTW.md`、`.agents/skills/wxl-create/SKILL.md`、`.agents/skills/wxl-create/SKILL.zhTW.md`）
- .gitignore
- .vitepress/source-layout.ts

## 獨立過濾

### T-0090 第 7 階段 security review：獨立過濾（false-positive pass）

#### 範圍與做法

- 工作目錄：`<worktree>`，branch `tickets/T-0090/translation-target-unknown`。base 與 merge-base 是 `603f10de9841f7e6f7afad43b27b081a64759ec5`，HEAD 是 `89273483c72a9d0aacf7c1b7629520a964544a57`。只有 committed diff，pending 與 untracked 都是空的。以上都取自 parent 的 `manifest.txt`，我自己沒有執行 Git。
- 依據：專案的 `.claude/skills/security-review/SKILL.md`、`references/upstream-security-review.md`、`docs/agents/review.md`、ADR-0005。
- 讀過的材料：
  - `code.diff`，以及 `full.diff` 的 grep 結果
  - HEAD 的 `scripts/create-translation.ts`（全檔）
  - `probe-T-0090.mjs:18-27, 120-153`
  - `tests/unit/scripts/create-translation-run.test.ts:96-175, 360-404`
  - `checks-T-0089.py:1-90`、`.gitignore`、`package.json:32-33`、`vitest.config.ts`（grep `cache`）
  - `.claude/skills/wxl-create/SKILL.md:196-225`
  - traceability 的 Trust boundaries、D16～D18、T9、T15、K4
  - 票的 Context、Stage 8、Test plan 與 Limits
  - `security-T-0086.md`（前例）
- 每一項都是我自己讀程式推出的判斷，沒有執行任何指令、測試、probe 或 mutation。檔案系統的狀態只用 Read 和 Glob 查過，見 SEC-1。
- 判定標準：要是這份 diff 新增或變嚴重的缺陷，而且有具體的攻擊路徑跨過信任邊界。上游方法論的排除 #7（缺少加固）、#8（理論上的 race）、#11（只供測試的檔案）、#16（文件）與 Precedent 3（CLI 參數可信）照樣套用。
- ADR-0005 不適用：改的是 platform 的腳本與審查工具（第 4 類），不是題目的 `src/`。

#### 結論

13 個候選經獨立過濾之後，**沒有確認任何由這份 diff 新增或變嚴重的安全缺陷**，也沒有一項達到報告門檻（HIGH 或 MEDIUM，且信心至少 0.8）。

屬實但不算安全缺陷的有下面幾類：

- SEC-1：審查工具的防護比註解說的弱，機制屬實。
- SEC-2、SEC-3：中斷時清理不完整。
- SEC-6：既有，race 時訊息不實。
- SEC-7：clone 模式遮蔽路徑不完整。
- SEC-8：vitest 的 cache 共用。
- SEC-9：潛在風險。

另有一項候選漏掉的正確性小問題 N-1。產品程式 `scripts/create-translation.ts` 的改動沒有新增可利用的缺陷，反而把「當成沒有東西」的條件收窄了，見特別確認 3。

這只說明檢查過的範圍，不代表整個專案安全。

---

#### 特別確認

##### 1. SEC-1：`--clone` 防護能不能被繞過？最小又可靠的修法

**防護的結構**（`probe-T-0090.mjs:21-25`）有兩條，任一條成立就拒絕：

- (a) `clone === resolve('.')`
- (b) `<clone>/platform/challenge/dist/challenge.yaml` 不存在

**(a) 確實可以繞過，只擋得住同一個字串：**

- `resolve()` 只做字串正規化，不解析符號連結；`resolve('.')` 用的是 `process.cwd()`，也就是 `getcwd()` 給的實體路徑。所以 shell 經由符號連結進入 checkout 後傳 `--clone "$PWD"`，兩個字串不相等。
- macOS 預設的 APFS 不分大小寫。`--clone <小寫的家目錄>/…` 這種大小寫不同的寫法，指的是同一個資料夾，字串卻不同。這是候選沒有提到的繞過方式。
- 指到另一個真正的 checkout 時，(a) 完全不起作用，例如從這個 worktree 指到主 checkout `wxl-platform/`，或另一個 worktree。

**真正的防線是 (b)，而它只是一個推定：**

- `.gitignore:9` 是 `dist/`，不限層級，所以這個標記檔不會被追蹤，`git status` 也看不到。
- 唯一會產生它的是第 8 階段的 setup：`pnpm create:challenge --name dist …`，見票的第 48 行。
- `.proj.specs/0007-gh-pages-range-fixes/review/round-2-C.md:127` 也記錄了 `create:challenge --name dist` 會靜靜建出一道 git 不追蹤的題目。
- 所以只要 setup 曾經在真正的 checkout 裡被誤跑，標記檔就會一直留著，沒有人察覺。這時再配上 (a) 的任一種繞過，就會進入破壞流程。

**現況**（Read 核對）：

- 主 checkout `<主 checkout>/platform/challenge/dist/challenge.yaml` 不存在。
- 這個 worktree 的同一路徑也不存在。
- 其他 worktree 在 `.claude/worktrees/` 底下，被 gitignore，Glob 列不出來，我沒有逐一核對。

**繞過之後會發生什麼：**

- 每一格都 `rmSync(<clone>/platform/en/challenge, recursive)`（`:123`）。
- 最後五格之前，`platform/en/` 底下每個資料夾都被刪掉（`:146-148`）。
- 會 `chmod` `platform/en` 或 `platform/en/challenge`，並把 `_redirects` 寫回原本的位元組（`:124`）。寫回用的 `writeFileSync` 會跟隨連結，不過 git checkout 出來的 `_redirects` 是一般檔案。
- 可以從 git 救回的：tracked 的頁面。
- 救不回來的：未 commit 的修改、未追蹤的檔案，以及被 gitignore 的 `platform/en/challenge/dist/`。

**判定：**

- 安全面：**駁回**。沒有攻擊者，只會因為操作者或 agent 下錯參數而發生；而且是只在審查時使用的工具（排除 #11）。
- 正確性與工具安全面：**確認**，機制屬實。註解「No real checkout has a challenge `dist`」是推定，程式沒有驗證。

| 項目 | 內容 |
|---|---|
| 嚴重度 | LOW |
| 信心 | 機制 0.9；實際發生 0.15 |
| 來源 | 這份 diff 新增 |
| 要不要修 | 建議修，成本很低 |

**最小又可靠的修法：** 防住無法復原的損失，而不是去猜路徑。

1. **把 (a) 換成以 inode 比對**，一次處理符號連結、大小寫與 Unicode 正規化：`statSync(clone)` 與 `statSync('.')` 的 `dev` 加 `ino` 相同就拒絕。
2. **拒絕和 cwd 共用 git 物件庫的 checkout**：`git -C <dir> rev-parse --path-format=absolute --git-common-dir`，兩邊同樣以 `dev`/`ino` 比對。這擋住主 checkout 與其他 worktree。指令失敗也一律拒絕。
3. **關鍵的一條**：`git -C <clone> status --porcelain --untracked-files=all --ignored -- platform/en` 的輸出裡，只要有任何一行不是以 ` D ` 開頭就拒絕。
   - 在 probe 會刪掉的範圍裡，只有修改、未追蹤或被 gitignore 的內容救不回來，這一條正好擋住這些內容，不管路徑怎麼寫、指到哪個 checkout。
   - 新的 clone 跑完 setup 之後，只有 ` D`（清空 `platform/en/challenge/`），重跑也是，所以不會妨礙正常使用。
   - `_redirects` 每格都寫回原本的位元組；`dist` 題目放在 `platform/challenge/dist` 與 `platform/zh-TW/…`，都不在檢查範圍內。
4. 保留 (b) 作為額外的條件。

更徹底的替代做法：讓 probe 自己在 `mkdtemp` 底下 `git clone` 加 setup，`--clone` 不再收路徑。代價是要改票的 Stage 8 說明。

##### 2. SEC-5：Step 8 的新句子有沒有削弱刪除的確認？

**判定：駁回。沒有削弱。**

證據是 `.claude/skills/wxl-create/SKILL.md:210-219`，另外三份的結構相同，diff 每份只改一行。

**實質的關卡都沒有動：**

- 先保留，列出內容（含隱藏檔）
- 預設 `keep`，只有回覆 `delete` 才刪（`:219`）
- 要刪的路徑必須完整寫出，不能用 shell 變數組成
- 無法判斷或列不出內容時，不詢問、保留

這些符合 K4。

**指示本身：**

- 舊句是陳述「訊息不一定準」。
- 新句是直接命令「not to delete it on that word alone」。
- 作為行為約束，新句至少一樣強。

**理由的涵蓋範圍：**

- 新理由是「別的程式可能在執行期間放了東西」，不如舊理由涵蓋「資料夾本來就在」。
- 我核對了這份 diff 之後的程式：`lstat` 一有權限錯誤就在任何寫入之前拒絕（`create-translation.ts:165-172`）。
- 所以「資料夾本來就在卻得到狀態 3」只剩兩步的 race：`lstat` 得到 ENOENT 之後，另一個程式建立資料夾，又在同一瞬間拿掉上層的 x，`mkdir` 才會得到 EACCES 而不是 EEXIST。
- 這屬於排除 #8，而且新句的「not on that word alone」本來就涵蓋這種情況。
- Windows 沒有驗證，這和票的 Limits 一致。

**措辭：** 可選的 P2。可以改成「may have made it or put something in it」，同時涵蓋兩種情況；不改也可以。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 削弱 0.1 |
| 來源 | 新增的措辭 |

##### 3. 產品程式 `scripts/create-translation.ts` 有沒有新增可利用的缺陷？

**沒有。** 逐項核對如下。

- **只增加拒絕，不增加寫入：**
  - 能走到寫入的唯一條件是 `isTaken` 回傳 false。
  - 以前任何 `lstat` 錯誤都回傳 false；現在只剩 ENOENT（`throwIfNoEntry:false` 回傳 `undefined`）與 ENOTDIR 會回傳 false（`:102-109`）。
  - 允許寫入的條件嚴格收窄了，不會因此寫進既有的東西。
- **ENOTDIR 回傳 false 是安全的：**
  - 路徑經過一個檔案時，目標不可能存在。
  - 之後的遞迴 `mkdir` 會失敗，得到狀態 3，這是既有的 T9 (23)。
  - MN4 守著這一點。
- **其他錯誤碼都到不了這裡：**
  - ENAMETOOLONG：同一個 slug 元件在宣告路徑（理由 6）與說明頁路徑（`isMissing` 回傳 true，理由 7）就先被擋下。
  - ELOOP：最後一層用 `lstat`，不跟隨連結。
- **沒有新的時間窗：** 新的拒絕在任何寫入之前，沒有新增 TOCTOU 時間窗。D24 的既有殘留沒有變。
- **輸出沒有多透露資訊：**
  - 只印 `folderRel`：通過文法的 slug，加上清單內的語系，是相對路徑。
  - 再加上 errno 的代碼字串，不印檔案系統的訊息（MN13 守著）。
  - 和舊的狀態 3 相比，透露的本機資訊沒有增加。
- **語意與 spec 一致：** 結束碼 1「nothing written」在這條路徑上成立，因為拒絕發生在 `mkdir` 之前；符合 D17、D18 與 T15。

唯一的瑕疵是 N-1，它是正確性問題，而且實際上碰不到。

---

#### 逐項判定

##### SEC-1　probe 的 `--clone` 防護

見上面的特別確認 1：安全面駁回，正確性確認。LOW，機制 0.9／發生 0.15，新增，建議修。

另外兩點：

- `platform/en` 若是指向外部的連結，`:123`、`:147` 會穿過去刪到外部。機制屬實，但 git clone 不會這樣，極不可能。
- 「真正的 checkout 不會有名叫 `dist` 的題目」這個推定，也不排除 fork 的老師真的取了這個名字；這種題目會被 gitignore，可能性極低。

##### SEC-2　中斷時留下權限 0444／0000 的資料夾

**判定：** 安全面駁回；清理不完整，確認。

**證據：**

- `probe-T-0090.mjs:49-51`：`chmod` 到還原之間的呼叫都包在 `code()` 的 catch 裡，所以只有 signal 會跳過還原。
- `probe-calls-T-0090.py:42-48`：`code()` 只接住 `OSError`；按 Ctrl-C 產生的 `KeyboardInterrupt` 會跳過 `os.chmod(above, 0o755)`。
- clone 模式的 `cell`（`:131`）有 `finally`，但 Node 收到 SIGINT 的預設行為是直接結束，不執行 `finally`。
- 測試的 `refuses`（`:393-399`）與新的 T9 案例都用 `finally`，只有 worker 被砍掉時才會殘留（排除 #11）。

**影響：** `$TMPDIR` 或拋棄式 clone 裡留下要先 `chmod` 才刪得掉的資料夾。沒有寫到範圍以外，沒有資料損失。

`& 0o777` 與 `& 0o7777` 兩種還原方式並存，票的 Limits 已經記錄，只是正確性的備註。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.7（機制） |
| 來源 | 新增 |
| 修法 | 可選：`.py` 用 `try/finally`；`.mjs` 加 SIGINT handler 還原權限 |

##### SEC-3　macOS ACL 的清理沒有放在 `finally`

**判定：** 安全面駁回；清理不完整，確認。

**證據：**

- `probe-calls-T-0090.py:54-60`：`chmod -N` 使用 `check=True`，失敗時會跳過 `rmtree(d)`。
- `getpass.getuser()` 讀的是 `LOGNAME`/`USER` 環境變數；和實際的 uid 不一致時，ACL 會套到別人身上，量到的結果就不準。這是量測的正確性問題（Precedent 3）。
- docstring 寫「not as root」，但程式沒有擋。

**影響：** 只限暫存區。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.5 |
| 來源 | 新增 |
| 修法 | 可選：用 `try/finally`，並改用 `pwd.getpwuid(os.getuid()).pw_name` |

##### SEC-4　補救提示可能引導人或 agent 過度放寬權限

**判定：駁回。**

**理由：**

- 字串用的是「such as」，所以碰到 EIO 時也沒有說錯（`:169-170`）。
- Step 8 的結束碼 1 只叫 agent 轉述錯誤、換下一個語系，不會自動修（`SKILL.md:208`）。
- 照做之後最壞的結果是：拿掉保護後重跑得到「already exists」，不會覆寫既有檔案。
- 「指示可能被誤讀」不算具體的漏洞（排除 #7）。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.1 |
| 來源 | 新增 |
| 修法 | 不需要 |

##### SEC-5　Step 8 刪除確認的理由

見上面的特別確認 2：**駁回**。INFO，信心 0.1。措辭可選擇調整（P2）。

##### SEC-6　狀態 3 的「delete it」在 race 下仍然不實（既有）

**判定：** 安全面駁回：沒有攻擊者能造成它，屬於 race（排除 #8）。正確性屬實，為既有問題。

**證據：**

- `create-translation.ts:187-193` 沒有改。
- 票的 Limits 第 1 點已經記錄，使用者選了 3a。
- 這份 diff 消除了不靠 race 的那條路（T15），讓這個問題變輕，沒有變嚴重。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.3（發生） |
| 來源 | 既有 |
| 修法 | 不在本票範圍（選項 3b：記錄 `made` 旗標） |

##### SEC-7　clone 模式只遮了一部分本機路徑

**判定：** 安全面駁回：只露出使用者名稱與目錄結構，不是秘密（Precedent 11）。遮蔽不完整，確認。

**證據：**

- `:139` 只對 stderr 做 `replaceAll(root)`，而 `root` 是沒有經過 realpath 的 `resolve()`。
- 被測的腳本以 `import.meta.url` 算自己的 root；Node 的 main module 會被解析成實體路徑（`package.json:33`、`create-translation.ts:222-225`）。
- 所以 `--clone` 經由符號連結傳入時，理由 4 的 `scandir '<絕對路徑>'` 不會被替換。
- stdout 只有相對路徑。
- 我在 `full.diff` 裡 grep `/Users/`、`/private/`、`/var/folders`、`phoenix`、`/home/`，只命中程式碼本身與票的 `<clone>` 佔位字，沒有 commit 任何本機路徑。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.6（機制） |
| 來源 | 新增 |
| 修法 | 同時替換 `root` 與 `fs.realpathSync(root)`；貼進紀錄前 grep 一次 |

##### SEC-8　mutation 腳本經由 symlink 寫進真正 checkout 的 vitest cache

**判定：** 駁回（排除 #11）；衛生問題，屬實。

**證據：**

- `mutations-T-0090.py:68` 建了 `node_modules` 的 symlink，`:76` 讓四個 copy 同時跑 vitest。
- `vitest.config.ts` 沒有任何 `cache` 設定，所以用的是預設的 `node_modules/.vite/vitest`，會經由連結寫回真正的 checkout。
- docstring（`:3`）已經如實說明這一點。

**影響：** 只影響 gitignore 的 cache，最多改變下次執行的排序或速度。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.6 |
| 來源 | 新增 |
| 修法 | 可選：每份 copy 用各自的 cache 位置 |

##### SEC-9　`skill()` 把 `GIT_DIR` 指向真正的 repo，同時把 cwd 換成暫存資料夾

**判定：** 駁回；屬實，但只是潛在風險。

**證據：**

- `checks-T-0089.py:39-86` 在 `LIST_TRACKED=False` 時只用 `ls-tree` 與 `show`（`:80-81, :86`），兩者都唯讀。
- `GIT_DIR` 設在 `try` 之前，而且執行結束後用的是 `del`，不是還原使用者原本的值（`mutations-T-0090.py:115-127`）。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.2 |
| 來源 | 新增 |
| 修法 | 可選：把 env 只傳給子行程，不改 `os.environ` |

##### SEC-10　probe 會執行 clone 或 cwd 裡的程式碼

**判定：駁回。**

**理由：**

- 目錄由操作者自己選（Precedent 3）。
- 第 8 階段的 clone 是自己推上去的 head。
- `spawnSync` 以陣列傳參數，沒有 shell injection（`:70, :77`）。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.05 |
| 來源 | 新增 |
| 修法 | 不需要 |

##### SEC-11　docker 指令的 image 沒有固定 digest

**判定：駁回**（排除 #7、#9）。

**理由：**

- 這個指令只寫在 docstring 裡（`probe-calls-T-0090.py:5-6`）。
- 已經加了 `--network none` 與 `--user 1000:1000`，沒有掛載 volume，腳本從 stdin 讀入。
- 只影響量測能不能重現。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.05 |
| 來源 | 新增 |

##### SEC-12　檢查到使用之間的時間差（TOCTOU）與連結（既有）

**判定：** 駁回（D24，排除 #8）。

**理由：**

- 新的拒絕發生在寫入之前，沒有新增時間窗。
- 以前在「0444 加 `dist` 加連結」的情況下，訊息會叫人刪掉；現在改成結束碼 1，風險變小了。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.05 |
| 來源 | 既有 |

##### SEC-13　`codeOf` 原樣印出錯誤的 `code`

**判定：駁回。**

**理由：**

- 正式執行時，`code` 只會是 Node 的 errno 字串（`:80-82`）。
- 沒有屬性的錯誤會印成 `unknown`。
- 參數也不可能讓 `lstatSync` 丟出 `ERR_INVALID_ARG_*`：slug 經過文法檢查，語系經過清單比對，root 由腳本自己的位置算出。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.05 |
| 來源 | 新增的呼叫端 |

---

#### 候選漏掉的問題

##### N-1　`try` 也包住了 `refuse(taken)`

- **位置：** `scripts/create-translation.ts:165-172`
- **說明：** `try` 包住的不只是 `isTaken`，還有 `refuse(taken)`，也就是對 stderr sink 的呼叫。如果 sink 同步丟出錯誤，`catch` 會再印一次理由 8 的第二段文字，帶著那個錯誤的代碼，把「already exists」誤報成「Could not check」。
- **為什麼實際上碰不到：** CLI 的 `process.stderr.write` 遇到 EPIPE 之類的錯誤時，是以 event 或 callback 回報，不會同步丟出；測試的 sink 也不會丟。
- **判定：** 不是安全問題，是正確性問題。

| 項目 | 內容 |
|---|---|
| 嚴重度 | INFO |
| 信心 | 0.15 |
| 來源 | 新增 |
| 修法 | 可選：在 `try` 裡只呼叫 `isTaken`，把結果放進變數，在 `try` 外面再 `refuse` |

##### 併入既有候選的補充

下面兩點是候選沒有提到的機制，已經寫進對應的項目，不另外編號：

- 併入 SEC-1：APFS 不分大小寫，大小寫不同的路徑寫法也能繞過 (a)。
- 併入 SEC-7：`:124` 的 `_redirects` 寫回會跟隨連結。

---

#### 統計

| 判定 | 項目 |
|---|---|
| 確認為這份 diff 新增或變嚴重的安全缺陷 | 0 |
| 達到報告門檻（HIGH/MEDIUM 且信心 ≥ 0.8） | 0 |
| 安全面駁回，但正確性、衛生或機制屬實 | SEC-1（LOW，建議修）、SEC-2、SEC-3、SEC-6（既有）、SEC-7、SEC-8、SEC-9（潛在） |
| 整項駁回 | SEC-4、SEC-5、SEC-10、SEC-11、SEC-12、SEC-13 |
| 過濾時新發現 | N-1（INFO，正確性） |

建議處理的只有 SEC-1：照特別確認 1 的三條防護修正；其中第 3 條的 `git status` 檢查最關鍵。其他都可以不改，或只做可選的調整。

#### 審了什麼

- 產品程式 `scripts/create-translation.ts` 的整檔與這次的 diff。
- 新增的三支審查工具：`probe-T-0090.mjs`、`probe-calls-T-0090.py`、`mutations-T-0090.py`，以及它間接執行的 `checks-T-0089.py:1-90`。
- `create-translation-run.test.ts` 新增的案例與共用的 helper。
- 四份 wxl-create skill 的 Step 8 item 4。
- 這次相關的 spec 條目（D16～D18、T9、T15、K4、Trust boundaries）與票的 Limits。

#### 沒有涵蓋

- 沒有執行 Git、測試、probe、mutation，也沒有實際重現任何繞過情境；scope 與 SHA 都取自 parent 的 manifest。
- `.claude/worktrees/` 底下其他 worktree 有沒有 `platform/challenge/dist/challenge.yaml`：它們被 gitignore，沒有逐一核對。
- Node 的 `lstatSync({throwIfNoEntry:false})` 遇到 ENOTDIR 時是丟出錯誤還是回傳 `undefined`，我沒有讀 Node 原始碼確認。兩種情況程式都處理了，結論不受影響。
- macOS 的 `realpath` 會不會把路徑的大小寫正規化，我沒有核對；所以建議用 `dev`/`ino` 比對，不靠字串。
- Windows 的行為、ACL、junction，都沒有核對。
- 沒有逐字讀新增的 Markdown 紀錄（code-review、tdd、test-plan-challenge）：只用 grep 找本機路徑，而且依排除 #16，文件本身不列為缺陷。
- 不在範圍：相依套件的弱點掃描、可用性與流量限制、各終端機對跳脫序列的實際反應、跨票的 chain analysis（epic 收尾時做）。

#### 相關檔案

- scripts/create-translation.ts
- .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs
- .proj.specs/0011-choosing-the-primary-locale/review/probe-calls-T-0090.py
- .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0090.py
- .proj.specs/0011-choosing-the-primary-locale/review/checks-T-0089.py
- tests/unit/scripts/create-translation-run.test.ts
- .claude/skills/wxl-create/SKILL.md
- .gitignore
- .proj.tickets/0011-choosing-the-primary-locale/T-0090-translation-target-unknown.md

## 腳本修正的複審

### 修正複審（只讀檔）

SEC-1 和 SEC-3 已處理完。SEC-2 只修了 `.py`。SEC-7 修好了符號連結的情況，大小寫不同的路徑還沒處理。新引入的問題只有 INFO 等級。

依據：`<scratchpad>/sec/fix.diff`，加上工作樹裡的 `probe-T-0090.mjs:60-84`。我沒有執行任何東西；你在 clone 上做的實測，我照你的描述採信。

#### SEC-1：已處理完（防護屬實有效）

| 項目 | 內容 |
|---|---|
| 判定 | 已處理 |
| 嚴重度 | 剩下的都是 INFO |
| 信心 | 0.85 |

證據（`fix.diff:13-36`）：

- 用 `--git-common-dir` 的 dev/ino 和 cwd 比對：同一個 repository 的主 checkout 與所有 worktree 都會被擋。
- `--show-toplevel` 必須等於 `--clone` 給的資料夾：子資料夾會被擋。
- `git status --porcelain --untracked-files=all --ignored -- platform/en` 有任何不是 ` D ` 的行就拒絕。這是真正保護資料的一條。`--ignored` 預設的 traditional 模式會印出 `!! platform/en/challenge/dist/`，所以 gitignore 的翻譯也擋得住。
- 不是 git 的資料夾：`r.status !== 0`，拒絕。
- 路徑不存在：`realpathSync` 丟出錯誤，拒絕。
- 沒給值的 `--clone`：變成 `.`，被 store 比對擋下。
- `guard` 是 function 宣告，會被提升（hoist），在 `--calls` 那段（`:62`）之前就執行。

你問的三種情況：

- **git 的環境變數：** 兩次 `git -C` 繼承的是同一份環境，所以設了絕對路徑的 `GIT_DIR` 或 `GIT_COMMON_DIR` 時，兩邊的 store 相同，結果是拒絕（安全的方向）。
  - 只設 `GIT_WORK_TREE` 時，`--show-toplevel` 會回傳那個路徑，inode 不同，也是拒絕。
  - 理論上可能偏向放行的組合是「相對路徑的 `GIT_DIR`，加上指向別處的絕對 `GIT_WORK_TREE`」，不過還是要過 top 比對，而且環境變數屬於可信的值（Precedent 3）。
  - 建議（INFO）：spawn 時把 `GIT_*` 從 env 拿掉，結果就不依賴呼叫端的環境。
- **submodule：** repo 沒有 `.gitmodules`（Glob 確認）。
  - 就算有：submodule 有修改或未追蹤的內容時，status 會印 ` M`，被拒絕。
  - 未 push 的 commit 在 `.git/modules/` 裡，`rmSync` 刪不到。
  - `platform/en` 底下巢狀的 git repo（不是 submodule）會印成 `??`，也被拒絕。
- **`platform/en` 本身是連結：** 這是殘留，INFO，信心 0.4。
  - 未追蹤的連結會印成 `?? platform/en`，被拒絕。
  - 但如果 clone 的 commit 本身就把 `platform/en`（或 `platform`）放成 tracked symlink，status 是乾淨的，guard 會放行。之後 `:123` 與 `:147` 的 `rmSync` 會穿過連結，刪到 repo 外面。
  - 前提是被 clone 的那個 head 自己 commit 了這個連結，第 8 階段的 head 不會這樣。
  - 最小修法：在 guard 裡加 `lstatSync(join(dir,'platform')).isDirectory()` 與 `platform/en` 的同一個檢查，是連結就拒絕。
  - `platform/en/challenge` 是連結時，`rmSync` 只刪連結本身，不會穿過去。

其他小點（都是 INFO）：

- `:31` 的 top 比對只比 `ino`，沒比 `dev`。跨磁碟區 inode 剛好相同的機率極低，但順手補上 `dev` 就和 `:26-27` 一致。信心 0.3。
- 被 `git update-index --assume-unchanged` 或 `--skip-worktree` 標記、內容又改過的檔案，status 看不到，會被刪掉。拋棄式 clone 不會有這種標記，接受即可。信心 0.3。
- `git status` 會刷新 index 並拿 `index.lock`。guard 已經排除同一個 repository，所以只會發生在別的 repository。加上 `--no-optional-locks`，就不會和那邊同時進行的 git 操作搶 lock。信心 0.3。

#### SEC-2：只修了一部分

| 項目 | 內容 |
|---|---|
| 判定 | 部分處理 |
| 嚴重度 | INFO |
| 信心 | 0.7 |

- `probe-calls-T-0090.py`：已處理。`chmod`、`listdir`、`lstat`、`mkdir` 都在 `try` 裡，還原與 `rmtree` 在 `finally`（`fix.diff:69-83`），按 Ctrl-C 產生的 `KeyboardInterrupt` 也會還原。
  - 剩下的只有 SIGTERM 或 SIGKILL（Python 預設不執行 `finally`），以及 `chmod` 與 `try` 之間那一瞬間。可以接受。
- `probe-T-0090.mjs` 沒有改：
  - `--calls` 的 `:70-72` 仍然沒有 `try/finally`。不過呼叫都包在 `code()` 的 catch 裡，所以只有 signal 會跳過還原。
  - clone 模式的 `cell` 有 `finally`，但 Node 收到 SIGINT 時不會執行它。
  - 影響只是暫存區或拋棄式 clone 裡留下 0000 的資料夾。要修就加 `process.on('SIGINT', …)` 還原權限，不修也可以。

#### SEC-3：已處理完

| 項目 | 內容 |
|---|---|
| 判定 | 已處理 |
| 嚴重度 | INFO |
| 信心 | 0.8 |

- 改用 `pwd.getpwuid(os.getuid())`（`fix.diff:94`），以 root 執行時拒絕（`:61-62`），`chmod -N` 放進 `finally`（`:95-98`）。
- 剩下的都可以接受：
  - `chmod -N` 本身失敗時（`check=True`），最後的 `rmtree(d)` 會被跳過，暫存區留下一個帶 ACL 的資料夾。
  - `+a` 和 `try` 之間的那一瞬間。
- `getpwuid` 只在 Darwin 的分支裡呼叫。docker 的 uid 1000 在 `python:3.12-slim` 裡沒有 passwd 項目，但那個分支到不了，所以不會出 `KeyError`。

#### SEC-7：符號連結的情況處理了，大小寫不同的路徑還沒有

| 項目 | 內容 |
|---|---|
| 判定 | 部分處理 |
| 嚴重度 | INFO |
| 信心 | 0.5 |

- 處理好的部分：`clone` 先經過 `realpathSync`（`fix.diff:13`），`root` 就是解析過符號連結的路徑，`/tmp` 或 home 底下的連結都能被 `replaceAll(root, '<clone>')` 替換。
- 還沒處理的部分：`fs.realpathSync` 是 JS 實作，只解析連結，不會把大小寫正規化。
  - `--clone` 用大小寫不同的寫法時，guard 會放行，這是正確的，因為比的是 inode。但 `root` 保留了輸入的大小寫。
  - 被測的腳本經由 `getcwd` 與 loader 的 realpath 拿到的是磁碟上的大小寫，所以理由 4 的 `scandir` 路徑不會被遮住。
  - 這是推論，沒有實測。
- 最小修法：把 guard 裡 `git rev-parse --show-toplevel` 的輸出當成 `root`。git 用 `getcwd` 取得路徑，大小寫和磁碟上一致；guard 已經確認它和 `dir` 是同一個資料夾。另一個做法是改用 `fs.realpathSync.native`，但它在 macOS 會不會正規化大小寫，我沒有核對。
- 不管哪種修法，貼進紀錄前 grep 一次仍然值得。

#### 產品程式、測試與 skill 檔

diff 只改了上面兩支腳本，產品程式、測試與 skill 檔都沒有變，所以先前對產品程式的結論不變。

#### 相關檔案

- .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs
- .proj.specs/0011-choosing-the-primary-locale/review/probe-calls-T-0090.py
- <scratchpad>/sec/fix.diff
