### TQ9

- **投 A（印 HK8，結束碼不變，commit 成立）**。
- **理由與證據**：此時所有驗證、`_redirects` 產生與 `git add`、以及工作目錄還原都已成功，只剩清理多餘的 stash entry 失敗（[T-0095-questions-2.md:8](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions-2.md#L8)、[scripts/pre-commit.sh:420](<副本>/scripts/pre-commit.sh#L420)）；（推論）改回傳 1 會擋下內容完全正確的 commit，且若原因持續存在，老師每次重試還會再多留一筆 stash（[T-0095-questions-2.md:9](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions-2.md#L9)）。（附註：見下方條件 1 對 HK8 開頭 `✗` 符號的建議。）

### TQ10

- **投 A（`on_signal` 發現 `finish` 已開始就直接返回）**。
- **理由與證據**：實測已證實訊號落在 `finish` 開始後、`trap ''` 之前會中斷善後，導致 `_redirects` 消失、多留一個 stash 且無訊息，而加一行 `FUNCNAME` 判斷即可補齊這個縫隙且已有不改產品碼的測試做法（[T-0095-questions-2.md:14-16](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions-2.md#L14-L16)、[measure-T-0095.md:72](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md#L72)、[prototype-T-0095-hook.patch:253-258](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L253-L258)）。

### 落實檢查（第十五次決議條件 1～11）

- **條件 1（HK3、HK6、HK7 字樣說了不知道或不符事實的事）** — 規格 [traceability.md:58](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L58)（D11）、[traceability.md:248-250](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L248-L250)（HK3、HK6、HK7）；test plan [test-plan-T-0095.md:55](<副本>/docs/reviews/test-plan-T-0095.md#L55)（B7）：
  1. D11 明列「位元組不同**或無法比對**（`cmp` 出錯）」都要保留備份，但 HK3、HK6、HK7 都只寫 `was changed while the hook ran`；`cmp` 失敗時 hook 並不知道檔案是否真的被改過（[prototype-T-0095-hook.patch:174-178](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L174-L178)、[289-293](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L289-L293)）。另在原本沒有 `_redirects`（`WT_EXISTED=false`）卻在執行期間被新建時，HK6 與 HK7 寫 `was changed` 也不夠精確（實際上是新出現的檔案）。
  2. （推論）原型中 `REPLACED=true` 設在 `mkdir -p` 與 `WROTE=true` 之前（[prototype-T-0095-hook.patch:294-297](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L294-L297)），若在那之間中斷，hook 尚未寫入且新版仍在工作目錄，HK6 卻會宣稱 `before writing its own`。
- **條件 1／條件 3（HK8 字樣不準確與指令風險）** — 規格 [traceability.md:251](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L251)（HK8）：
  1. `Your unstaged changes under platform/ are back`：在原型裡 HK8 印在 `put_back` 之前（[prototype-T-0095-hook.patch:237-244](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L237-L244)），而 `_redirects` 也在 `platform/` 底下；若緊接著 `put_back` 失敗印 HK3，兩句前後矛盾。
  2. `remove it with git stash drop`：不帶引數的 `git stash drop` 永遠刪 `stash@{0}`，不一定是 `<id>`，應寫明帶 entry 引數（例如 `git stash drop <entry>` 或 `git stash drop stash@{<n>}`）。
  3. 若 TQ9 採 A（commit 成立、結束碼 0），HK8 用 `[pre-commit] ✗` 會與拒絕 commit 的訊息混淆，宜改為不含 `✗` 的提醒字樣（或與失敗情境區分）。
- **條件 1／條件 3（HK9 字樣說了沒有做到或不知道的事）** — 規格 [traceability.md:252](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L252)（HK9）：
  1. `The hook's copies of those files are kept in <folder>.` 不如實：hook 只在 `<folder>/raw/` 備份了**一般檔案**（[scripts/pre-commit.sh:485-496](<副本>/scripts/pre-commit.sh#L485-L496)），未 stage 的符號連結並不在其中（且備份位於 `raw/` 子目錄，並非直接在 `<folder>` 底下）。
  2. `git stash push` 中途停止時也可能已改動 index（[scripts/pre-commit.sh:343-348](<副本>/scripts/pre-commit.sh#L343-L348)）；讀不到 `refs/stash` 時 hook 同樣不知道 index 是否受影響，HK9 卻只提未 stage 的變動。
- **條件 1／條件 11（HK6、HK9 遺漏在測試列與文件列）** — test plan [test-plan-T-0095.md:58](<副本>/docs/reviews/test-plan-T-0095.md#L58)（B10）、[test-plan-T-0095.md:83](<副本>/docs/reviews/test-plan-T-0095.md#L83)（D 區）；規格 [traceability.md:584](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L584)（E16）、[traceability.md:621](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L621)（X-1）：
  - X21（[traceability.md:364](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L364)）已把 HK6、HK9 納入路徑跳脫清單，但 test plan **B10** 只列 `HK3, HK6` 而漏掉 **HK9**（含 Node 無法啟動的固定文字與絕對路徑），規格 **E16** 仍只列 HK4 與 HK3 而漏掉 HK6、HK9。
  - 規格 **X-1** 只寫 `what to do after HK3`，漏掉 HK6 與 HK9 的備份取回／清理說明；test plan **D 區**補了 HK6 但仍漏掉 HK9。
- **條件 3（`refs/stash` 例外清單漏列「index 不見」，B9 未逐項列齊斷言）** — test plan [test-plan-T-0095.md:21](<副本>/docs/reviews/test-plan-T-0095.md#L21)（共用工具 `refs/stash`）、[test-plan-T-0095.md:57](<副本>/docs/reviews/test-plan-T-0095.md#L57)（B9）：
  - 共用工具列 `refs/stash` 寫「只有 B6『放不回去』、B9 三種情況允許多一個」，漏掉了決議條件 3 明列的 **B6「index 不見」**（[decision-15.md:29](<副本>/.proj.specs/0012-links-names-and-consent/committee/session15/decision-15.md#L29)、[test-plan-T-0095.md:54](<副本>/docs/reviews/test-plan-T-0095.md#L54)）。
  - B9 的 `stash drop` 失敗與讀不到 `refs/stash` 沒有明寫逐項斷言 `_redirects`、index（及讀不到 `refs/stash` 的非 0 結束碼）。
- **條件 4（假 `git` 經由 `git commit` 與 `GIT_EXEC_PATH` 的界定不清）** — test plan [test-plan-T-0095.md:53-59](<副本>/docs/reviews/test-plan-T-0095.md#L53-L59)（B5–B11）、[test-plan-T-0095.md:107](<副本>/docs/reviews/test-plan-T-0095.md#L107)（第 8 階段）：
  1. B5–B11 沒有指明哪些假 `git` 案例經由真的 `git commit`（用 `GIT_EXEC_PATH`）、哪些直接跑 hook（用 `PATH`）；其中 **B8「都通過：commit 成立」**、**B9「`stash drop` 失敗，其他都成功時」**（驗證 TQ9 commit 是否成立）與 **B11「`git commit -a` 時 `index.lock` 由 git 丟掉」** 必須明定經由真的 `git commit` 搭配 `GIT_EXEC_PATH`，否則測不到 commit 成立或 `index.lock` 丟棄。
  2. **B6「真的 `git stash push` 弄丟」**（[test-plan-T-0095.md:54](<副本>/docs/reviews/test-plan-T-0095.md#L54)）未明寫斷言 `platform/public` 留下來的是符號連結（而非不存在）且目標檔案未變。
  3. **第 8 階段**（[test-plan-T-0095.md:107](<副本>/docs/reviews/test-plan-T-0095.md#L107)）寫明了 `git add` 失敗用 `GIT_EXEC_PATH`，但同一行裡經由真的 `git commit` 跑的 `L31（驗證拒絕；SIGINT）` 與 `L33（驗證拒絕；git add 失敗）` 也需要攔截 `git stash push` 或在驗證期間改檔，未寫明在 `git commit` 下怎麼造。
- **條件 7（B 模式暫存路徑覆蓋不全）** — test plan [test-plan-T-0095.md:38](<副本>/docs/reviews/test-plan-T-0095.md#L38)（A5）：
  - 條件 7 要求「B 模式的**任何**暫存路徑是連結時不觸發 A0」（[decision-15.md:33](<副本>/.proj.specs/0012-links-names-and-consent/committee/session15/decision-15.md#L33)），A5 只測了 `package.json.fork-init-tmp`（與 `deploy.yml.template.fork-init-tmp`），漏了 `.vitepress/config.mts.fork-init-tmp` 與 `.github/workflows/deploy.yml.fork-init-tmp`。
- **條件 10（`--plain-form` 結尾有無 NUL 的契約未寫進規格）** — 規格 [traceability.md:83](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L83)（R10）、[traceability.md:364](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md#L364)（X21）：
  - test plan（[test-plan-T-0095.md:62](<副本>/docs/reviews/test-plan-T-0095.md#L62)）已有案例，但規格只寫 `paths NUL separated`，沒有把「最後一筆沒有 NUL 也照印、空輸入什麼都不印」寫成明確契約。
- **條件 11／標記列（B10 漏標 `⚠`、票檔同步不完全）** — test plan [test-plan-T-0095.md:58](<副本>/docs/reviews/test-plan-T-0095.md#L58)（B10）；票檔 [T-0095-fork-init-and-hook-refuse-links.md:42,46](<副本>/.proj.tickets/0012-links-names-and-consent/T-0095-fork-init-and-hook-refuse-links.md#L42-L46)：
  - B10 逐字斷言 HK3、HK6 訊息（且對應決議核准的 `⚠` 與「標記寧多勿少」），標記欄目前為空，應補回 `⚠`。
  - 票檔 Notes（第 42 行）仍沿用第 10 版前的單版放回描述，未同步 TQ1 E 案（未寫入前保留新版、寫入前另存）；Stage 8（第 46 行）漏寫 Linux 零略過含 hook、直接跑 hook 的紀錄寫法與 `GIT_EXEC_PATH`。

### 結論

test plan 第 2 版**補完以下項目之後可以定案**：依 TQ9／TQ10 決議更新並修訂規格的 HK3、HK6–HK9 如實字樣與 `--plain-form` NUL 契約（同步 E16、X-1、票檔）；在 test plan 補齊 B10 的 HK9 與 `⚠`、D 區的 HK9、`refs/stash` 例外的 B6「index 不見」與 B9 逐項斷言、B8／B9／B11 與第 8 階段中必須經由 `git commit`＋`GIT_EXEC_PATH` 的假 `git` 說明、B6 真的 stash 案例斷言留下連結，以及 A5 涵蓋 B 模式全部固定路徑的 `.fork-init-tmp`。
