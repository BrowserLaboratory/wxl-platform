# T-0093：第 7 階段安全審查

- 日期：2026-12-29。Base 與 merge-base `efd25c3`，HEAD `ae024ed`，分支 `tickets/T-0093/glossary-tests-upstream-only`；沒有未 commit 的變更。
- 範圍：`glossary.test.ts`、`glossary-range.test.ts`、`GLOSSARY.md`、`review/mutate-T-0093.py`，以及新增的紀錄檔（只看秘密、路徑與個人資料）。沒有產品程式的變更。
- 做法：一位 `harness-reviewer` 找候選，另一位獨立做誤判過濾；兩位都只讀檔。

## 結論

**沒有找到這次引入、可以利用的安全缺陷。** 10 個候選全部不列為 finding（可利用信心都在 0.05 以下）。這不代表整個專案安全。

| 候選 | 判定 | 處置 |
|---|---|---|
| C1 裸名 `git` 在靶場根目錄啟動 | 既有做法：`git grep -l "isGitWorkTree(" efd25c3 -- tests` 在 base 就有 12 個測試檔這樣做 | 不改；TB1 沒有把這種呼叫列進「不保護」，屬文件落差，由 T-0094 補（委員會第十一次會議） |
| C2 變異腳本中斷時不還原 | 工具的穩健性，不是安全缺陷 | 已加固；`966c8e2` 之後腳本只在暫存副本裡改檔，不再碰追蹤中的檔案 |
| C3 腳本用 `shell=True` | 誤判：命令是常數，只有上游維護者會跑 | 不改 |
| C4 子程序繼承環境變數 | 誤判：跑的是同一份 repository 的程式碼，CI 的步驟沒有放 token | 不改 |
| C5 清掉 `GIT_*`、`rev-parse` 往上找 | 誤判：靶場的判定由 `range.json` 決定 | `966c8e2` 已隔離 git 的設定，並限制往上找的範圍 |
| C6 遞迴刪除經過 `node_modules` 的連結 | 既有做法，POSIX 只刪連結；Windows 沒有實測 | 已加固：先拿掉連結再刪資料夾，和 `fork-init.test.ts` 相同 |
| C7 子程序寫進真的快取、逾時後的孫程序 | 穩健性；已有 `--no-cache` | 不改 |
| C8 從共用 `/tmp` 往上找設定 | 既有做法，誤判 | 不改 |
| C9 外人讓語料測試被略過 | 誤判：上游 CI 的 `pull_request` 裡 `GITHUB_REPOSITORY` 是上游，加 `range.json` 或改 manifest 都沒有用 | 不改 |
| C10 紀錄檔的秘密與個人資料 | 沒有 | — |

**沒有涵蓋**：相依套件掃描、可用性、Windows 上的實際行為。

---

以下兩份是審查者的原文，只把本機路徑換成相對路徑。

# T-0093 安全審查：候選清單

## 範圍與限制
- Checkout：`（worktree）`，branch `tickets/T-0093/glossary-tests-upstream-only`。Base／merge-base `efd25c3`、HEAD `ae024ed` 都照你給的值，我手上沒有 shell，**沒辦法自己跑 git 確認**，「沒有 pending 或 untracked 變更」也是照你的說法。
- 擷取的 diff（`t0093-code.diff`）只有 `GLOSSARY.md`、`glossary.test.ts`、`glossary-range.test.ts` 三個檔。`mutate-T-0093.py`、`docs/reviews/*T-0093*`、`committee/session8/*` 不在 diff 裡，是我直接讀 checkout 裡現有的檔。它們是不是真的在 base..HEAD 之間新增，我沒辦法用 git 確認，需要你核對。
- 行號用 HEAD 檔案的實際行號，`glossary-range.test.ts` 的行號等於 diff 檔行號減 28。
- 依指示，所有候選都列出來，我不判斷哪些是誤報。嚴重度用 High／Medium／Low，信心是 0–1。另外附上我看過、沒找到問題的面向。
- 已讀：AGENTS.md、review.md、ADR-0005、project 的 security-review SKILL.md、upstream 方法論、traceability.md 的 Trust boundaries（TB1–TB6）、`tests/__helpers__/upstreamDecision.ts`、`range-collection.test.ts`（既有的同類做法）、`.github/workflows/quality-gates.yml` 與 `release.yml`、`.gitattributes`。
- ADR-0005 不適用：這些都不是題目程式碼。

---

## 候選 C1：`glossary.test.ts` 新增一次用裸名 `git`、在靶場根目錄啟動的呼叫（Windows 會先找目前目錄）
- 位置：`tests/unit/site/glossary.test.ts:325`（`isGitWorkTree(ROOT)`），經由 `tests/__helpers__/upstreamDecision.ts:38` 執行 `spawnSync('git', …, { cwd: root })`。
- 類別：command_hijack／untrusted search path。嚴重度：Low。信心：0.35。
- 攻擊前提：
  - 攻擊者能把 `git.exe` 或 `git.com` 放進老師靶場的根目錄，例如 PR 被合併，或老師把 PR branch checkout 下來在本機跑。
  - 老師在 Windows 上跑 `pnpm test`。
- 資料流：
  - 這個檔原本只 import `vitest` 和 `node:*`，不會啟動 git；這次 diff 讓它在模組載入時呼叫 `isGitWorkTree(ROOT)`。
  - libuv 在 Windows 上找裸名執行檔時會先找 cwd，也就是靶場根目錄，找到就以老師的權限執行。
- 影響：在老師的機器上執行任意程式。
- 和 TB1 的對照：TB1 寫的不保護範圍是「git in the calls older than this epic」，R13 則要求這個 epic 的 git 呼叫從範圍外的絕對 PATH 啟動。這次是本 epic 新增的呼叫端，只是沿用了舊 helper。
- 抵銷因素：
  - 同一套測試裡其他檔（例如用 `realUpstreamDecision` 的那些）早就在同一個根目錄做同樣的呼叫，實際增量接近零。
  - 能在 PR 裡加檔的人，也能直接加一個 `tests/**/*.test.ts`。
- 建議：在 helper 裡從 PATH 解析出範圍外的絕對路徑再啟動 git，和 R13 對齊。或者在 TB1 的「不保護」欄明寫這個新呼叫端也不保護。

## 候選 C2：`mutate-T-0093.py` 直接覆寫追蹤中的測試檔，有些中止方式不會還原
- 位置：`.proj.specs/0012-links-names-and-consent/review/mutate-T-0093.py:4`、`:29`、`:33`。
- 類別：integrity（守門檢查被留在停用狀態）。嚴重度：Low。信心：0.5。
- 攻擊前提：不需要攻擊者，只要維護者執行到一半時程序被中止。
- 資料流：
  - `open(P,'w').write(s)` 會把 `tests/unit/site/glossary.test.ts` 換成變異版，例如 M6 的 `describe.skip`、M4 的「任何 `GITHUB_REPOSITORY` 都算上游」、M11 的「語料永遠不讀」。
  - 還原只靠 `finally`。SIGTERM、SIGHUP（關掉終端機）、SIGKILL 時 Python 不會執行 `finally`。
- 影響：
  - 留在工作目錄的變異版如果之後被 `git commit -a` 一起 commit，會讓語料檢查在上游 CI 也被略過，或判定被弱化。
  - 執行期間在編輯器裡改的同一個檔，還原時會被開頭讀到的 `o` 蓋掉。
- 次要問題：`open()` 用文字模式、沒指定 encoding 或 newline。在 Windows 上，還原時會把 LF 寫成 CRLF；用非 UTF-8 的 locale 時則會在讀檔時失敗。讀檔失敗發生在任何寫入之前，所以不會破壞檔案。
- 建議：
  - 改成先寫 `.bak` 或用 `git stash`-free 的方式，並在開頭確認 `git diff --quiet`。
  - 處理 SIGTERM／SIGHUP 讓 `finally` 能執行。
  - 用 `open(P, encoding='utf-8', newline='')`。

## 候選 C3：`mutate-T-0093.py` 用 `shell=True` 加裸名 `pnpm`，而且依賴 `-I`
- 位置：`mutate-T-0093.py:30`（`subprocess.run("pnpm vitest run …", shell=True)`）、`:2`（docstring 要求 `python3 -I`）。
- 類別：untrusted search path／module shadowing。嚴重度：Low。信心：0.3。
- 攻擊前提：
  - 維護者在 Windows 上，於含有 `pnpm.cmd`、`pnpm.bat` 或 `pnpm.exe` 的 checkout 根目錄執行；cmd.exe 會先找目前目錄。
  - 或者沒加 `-I` 執行，而腳本所在資料夾 `review/` 裡有 `re.py` 或 `subprocess.py`；Python 會把腳本所在資料夾放在 sys.path 第一位。
- 資料流：命令字串是常數，沒有字串注入。風險只在解析時找到哪個執行檔或模組。
- 影響：以維護者權限執行任意程式。
- 抵銷因素：
  - `.gitattributes:3` 讓 `.proj.specs/**` 不會出現在 create-wxl 建的靶場裡，不過 GitHub fork 仍然有。
  - 能放這些檔的人也能直接改腳本本身。
- 建議：改用 `["pnpm", …]` 不經 shell，或用絕對路徑；把 `-I` 寫成 shebang，或在腳本開頭檢查。

## 候選 C4：子 vitest 繼承外層幾乎完整的環境（含 token 類變數）
- 位置：`tests/unit/site/glossary-range.test.ts:69-75`（`cleanEnv`）、`:100`、`:124`。失敗時還會印出子程序的輸出：`:130`。
- 類別：data_exposure（環境傳遞）。嚴重度：Low，偏資訊性。信心：0.2。
- 攻擊前提：外層環境裡有秘密，例如維護者 shell 的 `GH_TOKEN`、`NPM_TOKEN`、`NODE_AUTH_TOKEN`，或 workflow 在 job 層設的變數；另外，子程序要跑的是攻擊者能影響的程式碼。
- 資料流：
  - `cleanEnv` 只拿掉 `VITEST*`、`GIT_*`、`GITHUB_REPOSITORY`、`WXL_EXPECT_UPSTREAM`。其他變數，包括 `NODE_OPTIONS`、`HOME`、`CI` 和任何 token，都會原樣傳給 `git init` 和子 vitest。
  - 子 vitest 跑的是從 `REPO_ROOT` 複製來的 `glossary.test.ts` 和 `upstreamDecision.ts`，加上經由 junction 連到的 `REPO_ROOT/node_modules`，再加上測試自己寫的 fixture。
- CI 的現況：
  - `quality-gates.yml` 的 `permissions: contents: read`，`release.yml` 則是 `contents: write`。
  - 兩者的 `run` 步驟都沒有把 `GITHUB_TOKEN` 放進 env。
  - actions/checkout 會把 token 存進真 repository 的 `.git/config`，但子程序的 git 只在暫存資料夾裡執行，碰不到那份設定。
- 影響：子程序和父程序的信任等級相同（同一份 repository 的程式碼），我沒找到跨越信任邊界的路徑。老師的靶場內容沒有進到子程序裡會執行的部分，只有老師自己的 `node_modules` 和那兩個複製檔。
- 建議：如果要收緊，改用 allowlist，只傳 `PATH`、`HOME`、`SystemRoot`、`TEMP`／`TMP` 等必要變數。

## 候選 C5：`cleanEnv` 拿掉全部 `GIT_*` 後執行 `git init`，改用使用者或系統的 git 設定；RANGE 樹的 `rev-parse` 會往上層找 repository
- 位置：`glossary-range.test.ts:72`、`:100`。子程序內則是 `upstreamDecision.ts:38`，cwd 為暫存根目錄。
- 類別：config／untrusted search path。嚴重度：Low。信心：0.2。
- 資料流與影響：
  - (a) 拿掉的變數包括使用者刻意設來保護自己的 `GIT_CONFIG_NOSYSTEM`、`GIT_CONFIG_GLOBAL`、`GIT_TEMPLATE_DIR`、`GIT_CEILING_DIRECTORIES`，所以 `git init` 改用真正的全域與系統設定。例如 `init.templateDir` 會把 template 的 hooks 複製進暫存 `.git/hooks`。git init 和 rev-parse 都不會執行 hook，我沒看到會執行程式碼的路徑；這些設定也屬於使用者自己，不受攻擊者控制。
  - (b) RANGE 樹沒有 `.git`，子程序的 `git rev-parse --is-inside-work-tree` 會從 `/tmp/wxl-glossary-range-XXXX/` 往上找。在 Linux 多使用者機器上，`/tmp` 是共用的，別的使用者可以放一個 `/tmp/.git`。git 2.35.2 之後的 safe.directory 檢查會拒絕別人擁有的 repository；更舊的 git 會讀它的設定（CVE-2022-24765 類）。就算讀了，RANGE 樹的結果還是由 `range.json` 決定，所以判定不受影響；`rev-parse` 也不會觸發 `core.fsmonitor`。
  - macOS 的 `TMPDIR` 是每個使用者各自的，GitHub runner 是單一使用者。
- 建議：
  - 給 git 明確的 `GIT_CEILING_DIRECTORIES=<tmp 的上層>`，並設 `GIT_CONFIG_NOSYSTEM=1`，加上 `GIT_CONFIG_GLOBAL` 指向空檔，或用 `-c init.templateDir=`。
  - 或者只拿掉會改變目標的 `GIT_DIR`、`GIT_WORK_TREE`、`GIT_INDEX_FILE`。

## 候選 C6：`rmSync` 遞迴刪除會經過指向真 `node_modules` 的 junction 和一個懸空 junction（Windows 未驗證）
- 位置：`glossary-range.test.ts:64`（`rmSync(root, { recursive: true, force: true })`）、`:98`（`node_modules` 的 junction）、`:107`（懸空 junction `broken.md`）。
- 類別：destructive file operation。嚴重度：Low，觸發時影響是 Medium，會刪掉真 repository 的 `node_modules`。信心：0.15。
- 攻擊前提：不需要攻擊者。條件是平台或 Node 版本的 `rmSync` 實作會跟著 junction 進到目標裡刪。
- 資料流：
  - POSIX 上 `rmSync` 用 lstat，只刪連結本身。
  - Windows 上 Node 24 的 `rmSync` 是原生實作，對 junction 是只刪連結還是會進入目標，本 repository 沒有實測。`range-collection.test.ts:17,33` 有同樣做法，但「指向不存在路徑的 junction」在本 repository 沒有先例。
  - 父程序被強制結束時，afterEach 不會執行，暫存資料夾會留下一個指向真 `node_modules` 的 junction。之後如果有第三方暫存清理工具跟著 junction 刪，就會刪到真的 `node_modules`。
- 影響：開發者或老師機器上的 `node_modules`，甚至更多內容，可能被誤刪。
- 建議：
  - 刪除前先用 `unlinkSync` 拿掉兩個連結，再刪資料夾。
  - 或者在 Windows CI（`fork-init-cross-os` 那個 job）加跑這個檔。

## 候選 C7：子 vitest 可能經由 junction 寫進真 repository 的 `node_modules`；timeout 殺掉子程序後可能留下孫程序
- 位置：`glossary-range.test.ts:98`、`:120-124`（`--no-cache`、`timeout: 50_000`）。
- 類別：integrity／cross-tree write。嚴重度：Low。信心：0.2。
- 資料流：
  - `--no-cache` 只關掉 vitest 的 results cache。vite 本身的 `cacheDir`（預設 `<root>/node_modules/.vite`）如果有寫入，會經由 junction 寫進真 repository。這點我沒實測；先前的 code review S7 看過 `node_modules/.vite/vitest/da39…/results.json` 是共用的。
  - `spawnSync` 逾時時只對直接子程序送 SIGTERM。forks pool 的 worker 可能殘留，在 `rmSync` 時還開著檔案，在 Windows 上會出現 EBUSY，`force` 不會吞掉這個錯誤，結果是測試失敗並留下暫存資料夾。
- 影響：真 repository 的 cache 或執行順序被干擾；暫存資料夾殘留，殘留後果見 C6。
- 建議：在寫出的 `vitest.config.ts` 加 `cacheDir`，指向暫存資料夾裡的路徑。

## 候選 C8：從共用 `/tmp` 往上層尋找設定檔或模組（Linux 多使用者機器）
- 位置：`glossary-range.test.ts:78`（`mkdtempSync(join(tmpdir(), …))`），整棵樹放在 `os.tmpdir()` 底下。
- 類別：untrusted search path。嚴重度：Low。信心：0.15。
- 攻擊前提：Linux 多使用者機器，另一位本機使用者可以寫 `/tmp`。
- 資料流：
  - 假樹沒有 `tsconfig.json`。vite 和 tsconfck 為了轉譯 `.ts` 檔，會往上找最近的 tsconfig，可能找到 `/tmp/tsconfig.json`。它會影響 `target`、`verbatimModuleSyntax`、`experimentalDecorators` 等轉譯選項，還能用 `extends` 讀其他檔案。
  - 套件解析在 `<root>/node_modules` 找不到時，會往 `/tmp/node_modules` 找。目前所有 import（`vitest`、`node:*`、相對路徑）都在根目錄或內建模組就解析完，所以實際上走不到那裡。
- 影響：別的使用者能干擾測試結果的完整性；我沒找到能執行程式碼的路徑。
- 建議：在假樹根目錄寫一個空的 `tsconfig.json`，或把 `root` 釘死。

## 候選 C9：上游判定能否被外人讓語料測試略過
- 位置：`glossary.test.ts:325-330`、`upstreamDecision.ts:26-31,54-60`、`quality-gates.yml:8-11,23`、`release.yml:28`。
- 類別：authorization_bypass／守門檢查被略過。嚴重度：Low。信心：0.3。
- 分析：
  - **上游 CI**：`pull_request`（含來自 fork 的 PR）和 push 時，`GITHUB_REPOSITORY` 都是上游本身。只要這個變數有值，判定就只看它，`range.json` 和 manifest 都不影響。所以 PR 在根目錄加 `range.json` 或改 `package.json` 的 `repository.url`，在上游 CI 裡**不會**讓語料測試略過。如果 PR 改了 `scripts/fork-init.ts` 的 `UPSTREAM_SLUG`，`upstream-guard.test.ts` 的 `WXL_EXPECT_UPSTREAM` 檢查會失敗。
  - **維護者本機**（沒有 `GITHUB_REPOSITORY`、也沒有 `WXL_EXPECT_UPSTREAM`）：checkout 一個加了根目錄 `range.json`（必須是一般檔案，`lstat().isFile()`）或改了 manifest URL 的 PR branch，兩個語料測試就會略過。只有略過數和 verbose 輸出的標題會顯示原因，不會失敗。CI 仍然會跑，所以真正的守門還在。
  - `glossary.test.ts` 本身不檢查 `WXL_EXPECT_UPSTREAM`。萬一判定在 CI 出錯，只能靠 `upstream-guard.test.ts` 擋。
  - 不管哪種情況，PR 都可以直接改測試檔、helper，或 workflow（`pull_request` 會使用 PR 合併後版本裡的 workflow 定義）。這些都要靠人工審查 diff 擋，這次的變更沒有讓情況變差。
- 影響：只影響維護者本機的結果；上游 CI 的守門沒有被削弱。這個語料測試保護的是用詞一致性，不是安全控制。
- 建議：可以不處理。要收緊的話，讓 `glossary.test.ts` 在 `WXL_EXPECT_UPSTREAM` 有值時也斷言判定一致。

## 候選 C10：紀錄檔裡的秘密、本機路徑、個人資料
- 範圍：
  - `committee/session8/`：`astra.md`、`chair-fable.md`、`decision-8.md`、`dossier.md`、`opus.md`、`sol.md`。
  - `docs/reviews/code-review-T-0093.md`、`docs/reviews/test-plan-T-0093-challenge.md`。
  - `mutate-T-0093.py`、`glossary-range.test.ts`。
- 搜尋的樣式：`/Users/`、`/private/`、`/home/`、`C:\`、`~/`、`Library`、`tmp`、`worktree`、`scratchpad`、`.claude/`、email 樣式、`ghp_`、`github_pat_`、`npm_…`、`sk-`、`token`、使用者名稱，以及完整的上游 owner／repo slug。
- 結果：沒有秘密、本機絕對路徑、email 或真實人名，也沒有完整的上游 slug。命中的字串都是誤中（例如 `isWorkTree` 命中 `worktree`）或審查文字本身。
- 資訊性：
  - `committee/session8/dossier.md:5` 寫了專案名 `wxl-platform`，不是完整 slug；session5～7 也有同樣用法。
  - fixture 的 `ada/r`、`example-org/upstream-range`（`glossary-range.test.ts:20-21`）是虛構的 slug，但有可能剛好對應到真實的 GitHub 帳號。測試只把它們寫進字串和 manifest，不會連網。
  - 不屬安全問題的準確度小錯：`docs/reviews/code-review-T-0093.md:181` 寫的是 `dossier.md:150`，實際出現在 `:5`。
- 嚴重度：無或資訊性。信心：0.9（指「沒有敏感資料」這個結論）。

---

## 看過、沒找到候選的地方
- **假樹的內容注入**：`buildTree`（`:80-89`）插進檔案內容的只有常數（`FIXTURE_UPSTREAM`、`TEACHER_REPO`、`FIXTURE_GLOSSARY`），`package.json` 用 `JSON.stringify` 產生。老師的內容只會透過兩個複製檔和 `node_modules` 進來，都是老師自己的程式碼，沒有跨越信任邊界。
- **spawnSync 的參數**：`:121-124` 用 `process.execPath` 和陣列參數，不經 shell，`outputFile` 沒有注入問題。
- **暫存資料夾的建立**：`mkdtempSync` 的名稱有隨機後綴、權限是 0700，其他本機使用者無法事先放檔或修改 `vitest.config.ts`。`roots.push` 在建立後立刻執行，中途丟例外也會清掉。
- **T6**（`glossary-range.test.ts:210-223`）：只讀真 repository 的 `GLOSSARY.md` 做字串比對，不執行任何東西，而且只在上游跑。
- **靶場的讀取面**：靶場裡的 `glossary.test.ts` 現在不讀語料（`:330`），讀取老師內容的範圍比以前小。
- **TB2／TB3（輸出到終端機或 agent）**：這次變更只透過測試名稱和失敗訊息輸出。`:130` 的子程序 stdout／stderr 和 `fileError` 可能含有路徑或檔名，例如 `broken.md`，但內容都是測試自己造的。
- **ADR-0005**：不適用。

## 沒涵蓋的部分
- 沒有執行任何測試或 git 指令，所有結論都是讀程式碼推得。
- Windows 的 junction、`rmSync`、libuv 找執行檔的行為都沒實測。
- 沒做相依套件掃描。
- 可用性與資源耗盡只附帶提到（C7）。

## 相關檔案
- tests/unit/site/glossary.test.ts
- tests/unit/site/glossary-range.test.ts
- tests/__helpers__/upstreamDecision.ts
- .proj.specs/0012-links-names-and-consent/review/mutate-T-0093.py
- .proj.specs/0012-links-names-and-consent/committee/session8/dossier.md
- docs/reviews/code-review-T-0093.md
- docs/reviews/test-plan-T-0093-challenge.md
- .github/workflows/quality-gates.yml
- .github/workflows/release.yml
- tests/unit/site/range-collection.test.ts


---

## T-0093 安全審查：獨立誤報判定（C1–C10）

**結論**：十個候選沒有一個是這次範圍引入、而且能被利用的安全缺陷。C1、C2、C3 的機制在技術上成立，但不構成真正的攻擊路徑；值得順手改的只有幾個小地方，都屬於加固（見最後一段）。檔案都沒改。

判定的依據都是讀程式碼，沒有跑 git 或任何測試。

### 各候選判定

**C1：`glossary.test.ts:325`、`glossary-range.test.ts:210` 用裸名 `git`，cwd 是 REPO_ROOT**
- 判定：機制成立（Windows 上 libuv 找裸名執行檔時，可能先找子程序的 cwd），但沒有可利用的增量。實際上屬於既有做法，以安全來說是誤報。
- 嚴重度與信心：資訊性，可利用信心 0.05。
- 證據：同一個資料夾裡，已經有 7 個檔在模組載入或收集階段做完全一樣的 `isGitWorkTree(ROOT)`：
  - `layout-error.test.ts:24`
  - `locale-completeness.test.ts:326`
  - `source-layout.test.ts:85`
  - `upstream-equality.test.ts:254`
  - `config-base.test.ts:226,328,414`
  - `home-links.test.ts:171`
  - `redirects.test.ts:501,512`
  
  另外 `tests/challenge-validate.test.ts:304`、`declaration.test.ts:337` 也一樣。diff 只動了三個檔，所以這些呼叫在 base 就有。只要跑一次 `pnpm test`，git 早就從同一個根目錄被啟動很多次。而且能放 `git.exe` 進靶場根目錄的人，也能直接放一個 `*.test.ts`。
- 另外補一點：候選只提到 `glossary.test.ts`，但 `glossary-range.test.ts:210` 也是本 epic 新增的同類呼叫，結論相同。
- 文件落差（P2）：R13（traceability.md:94）寫明「This call only」，只管 `create:*`／`challenge:validate` 那個呼叫。TB1（:384）的不保護欄寫的是「git in the calls older than this epic」，字面上沒有涵蓋這兩個新的測試呼叫端。
- 建議：不改 helper。要改就是在 TB1 補一句「以及 upstream-only 測試的判定」，屬文件修正。

**C2：`mutate-T-0093.py:4,29,33` 覆寫追蹤中的測試檔，只靠 `finally` 還原**
- 判定：本範圍新增，描述正確，但不是安全缺陷，是開發工具的穩健性問題。
- 嚴重度與信心：Low 或資訊性，可利用信心 0.05（不需要攻擊者）。
- 說明：SIGTERM、SIGHUP、SIGKILL 時確實不會執行 `finally`；SIGINT 會轉成 KeyboardInterrupt，所以會還原。
- 抵銷因素（候選沒寫到）：
  - 每個變異 M0–M14 的設計目的，就是讓 `glossary-range.test.ts` 變紅。所以就算殘留的變異版被 commit，上游 CI 的 `test` job 也會失敗，而不是悄悄略過。
  - 這個改動在 `git status` 和 PR diff 裡看得到。
- 次要問題：
  - Windows 文字模式會寫成 CRLF。`.gitattributes:2` 的 `eol=lf` 會在 add 時正規化，影響很小。
  - Python 3.15 起預設就是 UTF-8 模式（PEP 686）；較舊版本又因為 `-I` 會忽略 `PYTHONUTF8`，在非 UTF-8 的 locale 讀檔會失敗。不過失敗發生在任何寫入之前，所以不會破壞檔案。
- 建議：可以順手做，成本低。
  - 開頭檢查 `git diff --quiet -- <P>`，把 docstring 寫的「on a clean tree」落實成檢查。
  - `open(P, encoding='utf-8', newline='')`。
  - 處理訊號不必做。

**C3：`mutate-T-0093.py:30` 用 `shell=True` 加裸名 `pnpm`；`:2` 要求 `-I`**
- 判定：誤報。
- 嚴重度與信心：資訊性，可利用信心 0.02。
- 理由：
  - `.gitattributes:3` 讓 `.proj.specs/**` 不會進到 create-wxl 建的靶場。這支腳本只有上游維護者會跑。
  - 能在上游 checkout 根目錄放 `pnpm.cmd`，或在 `review/` 放 `re.py` 的人，也能直接改這支腳本。
  - docstring 已經要求 `-I`。
- 候選的建議本身有問題：在 Windows 上改成 `["pnpm", …]` 不經 shell，CreateProcess 一樣會搜尋目前目錄，而且根本找不到 `pnpm.cmd`，修了反而會壞。
- 建議：不改。

**C4：子 vitest 繼承外層大部分環境變數（`glossary-range.test.ts:69-75`）**
- 判定：既有做法，以安全來說是誤報。
- 嚴重度與信心：資訊性，可利用信心 0.02。
- 證據：`range-collection.test.ts:48-51` 也把完整的 `process.env` 傳給子程序，而且拿掉的變數更少。
- 理由：子程序跑的是同一份 repository 的程式碼，信任等級相同，沒有跨越信任邊界。CI 的 `run` 步驟沒有把 `GITHUB_TOKEN` 放進 env（quality-gates.yml 的 test job 只有 `WXL_EXPECT_UPSTREAM`）。
- 建議：不改。

**C5：拿掉全部 `GIT_*`；RANGE 樹的 `rev-parse` 會往上找 repository**
- 判定：誤報；(b) 屬既有做法。
- 嚴重度與信心：資訊性，可利用信心 0.03。
- (a) 拿掉的是使用者自己的設定，不受攻擊者控制。`git init -q` 和 `rev-parse` 都不會執行 hook。
- (b) 就算 `/tmp/.git` 被讀到，讓 `isWorkTree` 變成 true，RANGE 樹因為有 `range.json`，判定還是「不是上游」（`upstreamDecision.ts:31`），結果不受影響。FORK 和 UPSTREAM 樹有自己的 `.git`，往上找會停在那裡。`range-collection.test.ts` 的副本也沒有 `.git`，所以這是既有的情況。
- 建議：不改。

**C6：`rmSync` 遞迴刪除會經過 junction（`:64`、`:98`、`:107`）**
- 判定：既有做法；Windows 的部分無法用讀程式碼驗證。
- 嚴重度與信心：Low，可利用信心 0.05（不需要攻擊者）。
- POSIX：Node 的 `rm` 遇到連結會用 lstat，只刪連結本身，不跟進去。`fork-init.test.ts:4875-4879` 的註解也這樣記錄。
- Windows：Node 24 的 `rmSync` 是原生實作（我的理解是 `std::filesystem::remove_all`），MSVC STL 把 junction 當成不遞迴進去的類型。這點我沒辦法實證。
- 候選說「懸空 junction 在本 repository 沒有先例」，這不正確：`fork-init.test.ts:5588` 有一個指向不存在路徑的 junction，由 `tempRoot` 的 `rmSync` 遞迴刪除（`:5062`），而 `fork-init.test.ts` 有在 `fork-init-cross-os` 的 windows-latest 上跑（quality-gates.yml:319、:350）。另外，懸空 junction 就算被跟進去，也沒有東西可刪。
- 指向真 `node_modules` 的 junction 加 `rmSync`，在 `range-collection.test.ts:33,17`、`create-translation-run.test.ts:1315` 都已經有。
- 建議：值得做，成本一行。仿照 `fork-init.test.ts:4880-4882`，先 `unlinkSync(join(root,'node_modules'))` 再 `rmSync`。

**C7：子程序可能經由 junction 寫進真 repository 的 cache；逾時後可能殘留孫程序**
- 判定：誤報；屬穩健性問題，也是既有做法。
- 嚴重度與信心：資訊性，可利用信心 0.02。
- 理由：
  - 寫進去的都是同一個信任等級的 cache。
  - `range-collection.test.ts:55` 連 `--no-cache` 都沒加，這次反而比既有做法緊。
  - `spawnSync` 逾時後殘留孫程序，只會造成 EBUSY 和暫存資料夾殘留，不是安全問題。
- 我沒驗證這個 vite／vitest 版本在 `cacheDir` 底下是否還會寫其他東西。
- 建議：不急；要加固就在寫出的 config 加 `cacheDir`。

**C8：從共用的 `/tmp` 往上找 `tsconfig.json`**
- 判定：既有做法，誤報。
- 嚴重度與信心：資訊性，可利用信心 0.03。
- 理由：
  - `range-collection` 的副本同樣沒有 `tsconfig.json`。
  - 透過 tsconfig 只能改轉譯選項，`extends` 只會讀 JSON，我找不到能執行程式碼的路徑。
  - macOS 的 tmpdir 是每個使用者各自的；GitHub runner 是單一使用者。
- 沒驗證：裝的 vite 版本會不會往上找超出 root 的 tsconfig。
- 建議：不改。

**C9：上游判定能不能被外人用來讓語料測試略過**
- 判定：誤報，這是 D1 的預期設計。
- 嚴重度與信心：資訊性，可利用信心 0.03。
- 對照 quality-gates.yml：
  - `pull_request` 和 `push` 都只針對 `main`（:8-11）。在 `pull_request` 事件裡，包含來自 fork 的 PR，`GITHUB_REPOSITORY` 都是 base repository，也就是上游本身。
  - `GITHUB_REPOSITORY` 有值時，判定只看它（`upstreamDecision.ts:26-28`），所以 PR 加 `range.json` 或改 manifest，在 CI 都不會讓語料測試略過。
  - 改 `UPSTREAM_SLUG` 會被 `upstream-guard.test.ts` 加上 job 層的 `WXL_EXPECT_UPSTREAM`（:23）擋下。
- 只有維護者本機會被 PR 分支讓語料測試略過，而 CI 仍然會跑。PR 本來就能直接改測試或 workflow；fork 的 PR 拿到的 token 是唯讀（:13-14），這次的變更沒有讓情況變差。
- 建議：不改。在 `glossary.test.ts` 另外斷言 `WXL_EXPECT_UPSTREAM`，和 upstream-guard 已經對同一個共用判定做的檢查重複。

**C10：紀錄檔裡的秘密或個人資料**
- 判定：誤報，結論和候選一致。
- 嚴重度與信心：無，信心 0.95。
- 證據：我自己對 session8 的六個檔、兩份 `docs/reviews/*T-0093*`、`mutate-T-0093.py`、`glossary-range.test.ts`，搜尋了 `/Users/`、`/private/`、`/home/`、`C:\`、`ghp_`、`github_pat_`、`npm_`、`sk-`、email、上游 owner 名稱、`token`、`secret`、`.claude/`、`scratchpad`。唯一命中的是 `code-review-T-0093.md:179` 描述搜尋樣式的那段文字本身。專案名 `wxl-platform` 只出現在 `dossier.md:5`。
- 附帶確認：`code-review-T-0093.md:181` 引用的 `dossier.md:150` 應該是 `:5`。這是文件準確度問題，不是安全問題。

### 值得現在順手做的（都是加固，不是修缺陷）
1. C6：在 afterEach 先 unlink `node_modules`，再 `rmSync`，和 fork-init.test.ts 一致。
2. C2：開頭檢查工作目錄乾淨，並把 `open` 改成 `encoding='utf-8', newline=''`。
3. C1：在 TB1 補記新增的測試呼叫端，屬文件修正；R13 不必擴大。

### 我沒辦法驗證的
- 沒執行 git，所以無法確認 C1 那些檔案的呼叫在 efd25c3 就已存在。這是從「diff 只有三個檔」推得的。也無法確認 `mutate-T-0093.py`、`docs/reviews/*T-0093*`、`committee/session8/*` 是在 base..HEAD 之間新增。
- Windows 上的實際行為沒有實測：libuv 找裸名執行檔的順序、Node 24 `rmSync` 遇到 junction 時是否只刪連結、CreateProcess 的搜尋順序。
- vite／vitest 在 `cacheDir` 底下實際會寫什麼、tsconfck 往上找 tsconfig 的範圍。
- 沒有執行任何測試，也沒有做相依套件掃描。

主要讀過的檔案：
- tests/__helpers__/upstreamDecision.ts
- tests/unit/site/range-collection.test.ts
- tests/unit/scripts/fork-init.test.ts（:4875-4882、:5060-5062、:5588）
- .github/workflows/quality-gates.yml
- .proj.specs/0012-links-names-and-consent/traceability.md（:94、:380-389）
- .proj.specs/0012-links-names-and-consent/review/mutate-T-0093.py
- .gitattributes
