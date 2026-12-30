### 表一：投票與審查意見

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| **TQ25** | **A** | 只看 `refs/stash` 變動或 stash 結構會誤套用並刪掉他人／舊有 entry；改以「異於 `before`＋≥2 上一代＋第一上一代是 `HEAD`＋首行主旨結尾符合」可擋下主要誤認，且 `refs/stash` 指到不存在物件改走 HK9 才救得回（須同步修票檔 Notes 與避開原型跨行 glob）。 | [measure-T-0100.md:54-60](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md#L54-L60)、[T-0100-questions.md:7-14](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/T-0100-questions.md#L7-L14)、[scripts/pre-commit.sh:314-321](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/scripts/pre-commit.sh#L314-L321)（推論詳見下註） |
| **TQ26** | **A** | 產生器 `--staged` 只增 ~7 行即複用 `indexLinks` 報既有 PL-E07，改動小、不擋編輯說明頁或刪除連結等正常 commit，只擋原本 build／validate 本就以 PL-E07 失敗的壞靶場，可收斂 N50 缺口。 | [measure-T-0100.md:69-82](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md#L69-L82)、[prototype-T-0100-hook.patch:21-29](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/prototype-T-0100-hook.patch#L21-L29)、[scripts/generate-redirects.ts:702-718](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/scripts/generate-redirects.ts#L702-L718) |
| **TQ27** | **A** | 已實測五種方法皆無不靠名稱的原子刪法，維持第十九次決議列於 TB1，避免解析 git porcelain 輸出與新增訊息。 | [measure-T-0100.md:90-101](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md#L90-L101)、[decision-19.md:30](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/committee/session19/decision-19.md#L30)、[T-0100-questions.md:24-29](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/T-0100-questions.md#L24-L29) |
| **TQ28** | **B** | 支持主席不一併處理、列候選：超出 Notes 且無原型；不處理僅在 macOS bash 3.2 中途外部刪掉 `$WORK` 暫存檔時會跳過驗證或漏備份（觸發極窄），反之直接對 `set -e` 下的 5 處 `while ... done < file` 補 `\|\| exit 1` 會關閉迴圈內 `set -e`，反而引入靜默吞錯的回歸。 | [CHAIR-FIRST-VOTE.md:10](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/CHAIR-FIRST-VOTE.md#L10)、[measure-T-0100.md:113-118](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md#L113-L118)、[scripts/pre-commit.sh:708-734](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/scripts/pre-commit.sh#L708-L734)（`set -e` 語意為推論） |
| **TQ29** | **全照建議**（1 備份比對、2 `--full-index`、3 選 **A**） | 逐位元組比對備份（先確認一般檔案非連結）補上只改換行的實測盲點；`--full-index` 81 項狀態與 `--binary` 同結果且大幅省時省空間；第一份紀錄做不出來在 push 前停下符合 ADR-0011。 | [measure-T-0100.md:33-40](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md#L33-L40)、[T-0100-questions.md:38-44](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/T-0100-questions.md#L38-L44)、[0011-cannot-tell-means-refuse.md:10-14](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/docs/adr/0011-cannot-tell-means-refuse.md#L10-L14) |
| **範圍** | **保留 Notes 原項，移出 TQ28（C6）** | 原 Notes 各項（HK9/F5、TQ25、K3、C1–C5、TQ26-A）集中在兩個檔案且皆已實測，不必拆票；僅把超範圍的 TQ28 移到候選票，守住不臨場擴張的紀律。 | [T-0100-hook-finds-its-stash-entry.md:26-49](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.tickets/0012-links-names-and-consent/T-0100-hook-finds-its-stash-entry.md#L26-L49)、[test-plan-T-0100.md:19-68](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/docs/reviews/test-plan-T-0100.md#L19-L68) |
| **標記列** | **⚠ 全核准；★、⛔ 除 C6 外全核准** | ⚠（B1/B2/C1/C2/C4/C5）皆保護工作目錄與他人 stash；★（A4/A10/B1/B2/E1）與 ⛔（A1–A4/A6/A10/B1/B2/C2/E1/E3）皆屬防丟變更或原本 build 必敗狀態；C6 隨 TQ28 移出。 | [test-plan-T-0100.md:19-68](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/docs/reviews/test-plan-T-0100.md#L19-L68)、[test-plan-T-0100-challenge.md:7-16](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/docs/reviews/test-plan-T-0100-challenge.md#L7-L16) |
| **已知限制** | **6 項全接受，補列 3 項細節** | 6 項皆為 git／OS 固有邊界或已定案訊息限制；另須補記：同主旨舊 entry 露出與使用者自訂同主旨 stash（TQ25-A）、大文字檔 `--full-index` 寫滿 `TMPDIR` 的風險，並標明 `assume-unchanged`/`skip-worktree` 為推論。 | [T-0100-questions.md:50-57](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/T-0100-questions.md#L50-L57)、[test-plan-T-0100.md:87](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/docs/reviews/test-plan-T-0100.md#L87) |

> **TQ25 邊界補充（推論）**：
> - **三項都符合卻不是本次 entry**：(1) 同 `HEAD` 殘留的同主旨舊 hook entry（HK8/W9 留下）在 `before` 原本是別筆或讀不到／他程 drop 頂端後露出；(2) 另一個 linked worktree 或終端機在同 `HEAD` 同時 commit；(3) 老師自己用相同主旨（或結尾為 `: pre-commit: stash unstaged changes`）執行 stash。
> - **是 hook 的卻有一項不符**：`git commit --amend` 跑 hook 時 `HEAD` 尚未移動，第一上一代仍是當時 `HEAD`（符合）；初次 commit 無 `HEAD` 已在 O6（[scripts/pre-commit.sh:314](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/scripts/pre-commit.sh#L314)）攔下不會進 stash；merge 進行中 `HEAD` 與分支皆在，stash 第一上一代仍為 `HEAD`、主旨格式不變（符合）。唯 push 期間另有行程移動 `HEAD` 時，`HEAD_ID` 與 stash 的 `^1` 會不符，安全退回 HK9。

---

### 反例（6 項）

1. **`own_entry` 漏判 `$1 != $before` 或採跨行 glob 誤認舊／他人 entry（嚴重度：高）**
   - **寫錯方式**：(a) 忘記檢查 `[ "$1" != "$before" ]`；(b) 照原型 [prototype-T-0100-hook.patch:99-105](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/prototype-T-0100-hook.patch#L99-L105) 用 `case $(git cat-file commit "$1")` 單一跨行 glob 比對 `*$'\nparent '"$HEAD_ID"$'\nparent '*$'\n\n'*": $STASH_SUBJECT"`：未錨定第一個 `parent`（第 2 上一代為 `HEAD` 的 3-parent commit 會誤過），也未錨定主旨為第一行（正文末行以 `: pre-commit: stash unstaged changes` 結尾的 2-parent commit 會誤過）。
   - **守不住的列**：L35、B1、B2（[preCommitRepo.ts:252-255](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/tests/__helpers__/preCommitRepo.ts#L252-L255) 的既有 stash 主旨是 `"teacher's own entry"`，拿掉 `$1 != $before` 時 B1/B2 全綠）。
   - **要補的案例**：B2 補：(1) `before` 本身是同 `HEAD`、同主旨的舊 hook entry，push 什麼都沒收或失敗 → 不得認領／套用／刪除（mutation：拿掉 `$1 != $before`）；(2) 2-parent commit 第一上一代是 `HEAD`、首行主旨不符但正文末行結尾符合 → 拒認領；(3) 3-parent commit 僅第二上一代為 `HEAD`、主旨符合 → 拒認領。

2. **push 失敗（或 `EMPTY_PATCH`）同時 `stash_top` 回 128，覆蓋結束碼並吞掉 `push-err`（嚴重度：高）**
   - **寫錯方式**：照原型 [prototype-T-0100-hook.patch:152-167](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/prototype-T-0100-hook.patch#L152-L167)，在檢查 `[ "$pushed" -ne 0 ]` 之前執行 `after=$(stash_top)`。在 `set -e` 下，若 `git rev-parse refs/stash` 回 128（[scripts/pre-commit.sh:625](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/scripts/pre-commit.sh#L625)），hook 直接以 128 跳進 `finish()`，覆蓋 push 原本的結束碼（如 7），且 `EMPTY_PATCH=true` 時 `cat "$WORK/push-err"` 永遠跑不到。
   - **守不住的列**：L35、A7（A7 把「push 回 7＋亂碼（rev-parse 回 1）」和「push 回 0＋rev-parse 回 128」分開測，未測組合）。
   - **要補的案例**：A7 補「push 收走變更後回 7，且 `git rev-parse refs/stash` 回 128」→ 結束碼必須維持 7 並印 HK9；補「cached-only `git rm`（`EMPTY_PATCH`）且 `git rev-parse refs/stash` 回 128」→ 仍印出 `push-err`、HK9 與 push 結束碼。

3. **`TAKEN=no` 定案後，`finish()` 仍重讀 `refs/stash` 認領別的程式稍後才建的 entry（嚴重度：高）**
   - **寫錯方式**：照原型 [prototype-T-0100-hook.patch:123-133](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/prototype-T-0100-hook.patch#L123-L133)，`finish()` 僅檢查 `[ -z "$OWN_ENTRY" ] && [ "$PUSH_STARTED" = true ]`，未排除已確定沒收走的 `TAKEN=no`。若 push 什麼都沒收，驗證／產生器期間同 `HEAD` 另一行程跑 hook 建了 stash，`finish()` 會把別人的 entry 認領為自己的、套用到本工作目錄並刪掉。
   - **守不住的列**：L35、A11、B1（A11 只測檔案被改，沒測驗證期間才冒出新 stash entry）。
   - **要補的案例**：A11 補「push 什麼都沒收（`TAKEN=no`），驗證期間另存一筆同 `HEAD`、同主旨的 stash，驗證失敗與通過各一」→ 不得認領、套用或刪除該 entry，無 HK9（mutation：拿掉 `finish()` 對 `[ -z "$TAKEN" ]` 的條件）。

4. **`record()` 在 `set +e` 下吞掉前兩步失敗，與 `TMPDIR` 滿／`$WORK/copied` 開不了導致漏報 HK9（嚴重度：高）**
   - **寫錯方式**：(a) 若 `record()`（[prototype-T-0100-hook.patch:83-87](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/prototype-T-0100-hook.patch#L83-L87)）前兩行漏了 `\|\| return 1`，在 `finish()`（`set +e`）裡跑 `record after` 時，即使 `after.diff` 寫入失敗（如 `TMPDIR` 滿），只要第 3 步 `git ls-files -s` 成功仍回傳 0；若原 `before.diff` 為空（如只有未追蹤檔被收走），`cmp` 誤判相同而漏報 HK9；(b) `record before` 第 2、3 步失敗未被測試守住；(c) `look_whether_taken` 的 `done < "$WORK/copied"` 若漏了 `\|\| return 0`，在 bash 3.2 開不了 `$WORK/copied` 會落到 `TAKEN=no`，使 A4 漏報 HK9。
   - **守不住的列**：L35、A3、A4、A10。
   - **要補的案例**：(1) A10 補 `record before` 第 2 步（`ls-files --others`）、第 3 步（`ls-files -s`）失敗與 `TMPDIR` 寫入失敗 → push 前停下、無 HK9；(2) A10 補「`before.diff` 為空、`record after` 僅第 1 步失敗而第 3 步成功」→ 必印 HK9（mutation：拿掉 `record()` 前兩行 `\|\| return 1`）；(3) A4 補「三份紀錄相同但 `$WORK/copied` 不見或 `raw/` 檔案讀不到」→ 必印 HK9。

5. **在 `set -e` 下的 5 處清單迴圈（TQ28）若直接加 `\|\| exit 1`，會關閉整個迴圈內的 `set -e`（嚴重度：中）**
   - **寫錯方式**：若採 TQ28-A 在 [scripts/pre-commit.sh:708-786](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/scripts/pre-commit.sh#L708-L786) 的 5 處 `while ... done < file` 尾端直接補 `\|\| exit 1`，bash（3.2 與 5.2）會對 `\|\|` 左側整個複合指令停用 `set -e`，導致 `to-copy` 內前一個檔案 `cp -p`／`mkdir -p` 失敗或 `untracked-dirs` 內 `git ls-files` 失敗被後續迭代覆蓋而無聲通過（推論）。
   - **守不住的列**：C6（若留在本票）。
   - **要補的案例**：移出本票列候選；未來候選票改以預開 fd（如 `exec 3<`）或迴圈內顯式檢查實作，並補「`to-copy` 兩筆中第一筆 `cp -p` 失敗、第二筆成功 → 必停下」案例。

6. **大文字檔寫入 `TMPDIR` 與 git 指令上限未約束、使用者 git 設定隔離盲點、TQ26 `indexLinks` 重複與 `LINKS` 未 `-z`（嚴重度：中）**
   - **寫錯方式**：(a) [measure-T-0100.md:36](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/measure-T-0100.md#L36) 只量 80 MB 二進位檔，對大型未暫存**文字**檔 `--full-index` 仍輸出完整文字 patch 進 `$WORK/before.diff`（可能寫滿小型 `TMPDIR` 觸發 TQ29-3-A 擋下正常 commit），且 test plan 未對新增 git 行程數設上限（無關 commit 因 TQ26 多 1 次、dirty commit 多 5 次）；(b) [preCommitRepo.ts:110-124](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/tests/__helpers__/preCommitRepo.ts#L110-L124) 隔離了執行機器設定，測試未驗證 `core.autocrlf=true`、`core.fileMode=false`、`core.quotePath=false`、`status.showUntrackedFiles=no` 與全域忽略檔下的 F5 行為；(c) [prototype-T-0100-hook.patch:23-28](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.proj.specs/0012-links-names-and-consent/review/prototype-T-0100-hook.patch#L23-L28) 的 `indexLinks(root)` 未去重（merge conflict 多 stage 會重複印出同一路徑），且 `LINKS` 用 `git diff --cached --raw` 未加 `-z` 與 `-c core.quotePath=false`。
   - **守不住的列**：L35、A2、A5、E1、E2、E4。
   - **要補的案例**：(1) E4 補多 stage（unmerged index）含同一上層連結 → PL-E07 去重只列一次；E2 補 `platform/` 下含非 ASCII／空白之無關連結不誤判，並對純 `README.md` 斷言不啟動 Node 與 git 呼叫次數上限；(2) A5／A2 補一組 git 設定矩陣（`core.autocrlf=true`、`core.fileMode=false`、`core.quotePath=false`、`status.showUntrackedFiles=no`、全域忽略檔）。

---

### 規格要改的地方

- **新的給老師看的訊息**：**無**（TQ27 選 A，HK9 逐字照第十七次定稿，TQ26 沿用既有 PL-E07；建議從 [.vitepress/source-layout.ts:144-145](file:///private/tmp/claude-501/s/914001745756/scratchpad/committee23/repo/.vitepress/source-layout.ts#L144-L145) 共用 `PL_E07_FIRST_LINE`）。
- **`traceability.md`（同步中英 `spec.*.md`、`tickets.md`、覆寫表與「沒有經過對抗式審查的規範內容」）**：
  - **D11**：「Not covered」移除「a hook that does not recognise its own stash entry after its push… T-0100 closes it (D28)」一段。
  - **D28**：補寫 (1) 認領 entry 的四要件（異於 `before`、≥2 上一代的 commit、第一上一代為 `HEAD`、首行主旨以 hook 字樣結尾，否則視為未找到並走 HK9，含 `refs/stash` 指到不存在物件）；(2) 三份紀錄改用 `--full-index`，紀錄相同時逐位元組比對備份（先確認為一般檔案非連結）；(3) 第一份紀錄做不出來時在 push 前停下、回傳 git 結束碼且不印 HK9；(4) `TAKEN=no` 定案後 `finish` 不再認領後續出現的 entry；(5) 已知限制（同 `HEAD` 另一 hook／舊同主旨 entry 露出／使用者自訂同主旨 stash、`git commit -a` `index.lock` 誤報、push 期間他程改檔且找不到 entry、`assume-unchanged`/`skip-worktree`（推論）、大文字檔 `--full-index` 寫入 `TMPDIR`）。
  - **HK9**：刪去開頭 `**T-0100, not T-0095** (D28):`，定稿字樣逐字不改。
  - **R10**：`HK3 and HK6` 擴為 `HK3, HK6 and HK9`；補寫 `--plain-form` 遇非法 UTF-8 位元組時結束碼 1、stdout 空白，讓 hook 落回 `printf %q`（K3）。
  - **X21、E16、X-1**：各補入 HK9（X21 補 `<folder>`；E16 補 HK9 的 `TMPDIR` 特殊字元與 Node 不能啟動；X-1 的雙語 README 補 HK9 復原步驟、註記 `refs/stash` 指到不存在物件時 `git stash list` 會先報錯而以 `git fsck` 找回，並補上層連結會擋下）。
  - **L35**：補上 B1／B2（他程 stash 置頂、`refs/stash` 指到不存在物件、一般 commit、第一上一代非 `HEAD`、push 前讀不到失敗後又讀得到、entry 被他程刪除、同主旨舊 `before`）、只改換行、第一份紀錄各步失敗在 push 前停下、push 沒收後不因後續改檔或他程 stash 誤判。
  - **N50**：將「A commit that stages only a new link above the challenges passes the hook until T-0100 (measured)…」改為「A commit that stages only a new link at `platform/challenge`, `platform/<L>` or `platform/<L>/challenge` triggers the hook and is refused by `generate-redirects.ts --staged` with PL-E07 (exit status 1); removing such a link passes. A range that already holds one in `HEAD` is refused on any commit that triggers the hook.」
  - **TB1**：刪除前窗口改寫為「已測五種 git 指令，無不靠名稱的原子刪法，維持此限制」；補寫同 `HEAD` 另一 hook、露出之同主旨舊 entry 或使用者自訂同主旨 stash 無法與本次 entry 區分。
  - **T-0100 票檔 Notes**：將「`refs/stash` naming an object that does not exist… W9 is printed」改為依 TQ25-A 走 HK9；TQ28 另列候選票。

這份 test plan 在**移出 C6（TQ28 轉候選）並補齊上述反例 1～4 與 6 的案例（B2 的 `before` 同主旨與跨行／多 parent 邊界、A7 的 push 失敗加 `rev-parse` 128、A11 的 `TAKEN=no` 後他程 stash、A10 的第 2/3 步失敗與 `record after` 單步失敗、A4 的 `$WORK/copied` 遺失、A5/A2 的 git 設定矩陣、E4 的多 stage 去重與 E2 的 git 呼叫上限）**之後可以定案。
