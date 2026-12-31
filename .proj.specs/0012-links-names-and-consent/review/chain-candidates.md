> 串連分析第一步：候選鏈。一位 `harness-reviewer` 的原文，2026-12-31，逐字保存；唯一的改動是把本機的 checkout 路徑換掉。

# Epic 0012 收尾：漏洞串連分析，第一步（候選鏈）

## 範圍與限制

- Checkout：`<checkout>`。我沒有 shell，所以**沒辦法確認 HEAD 是 `ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c`**，也沒辦法確認有沒有未 commit 的改動。這兩點都照 parent 的說法，需要 parent 自己核對。
- 讀過的輸入：
  - `traceability.md` 的 Vocabulary、D1–D28、R1–R21、「Asking git」、Canonical strings、Exits、Overridden contracts、Trust boundaries（464–475 行）。
  - `spec.zh-TW.md:97-106`（信任邊界摘要）。
  - 九份 `security-T-0093.md`～`security-T-0101.md`。
  - 有原文的三份：`security-T-0094-raw.md`、`security-T-0098-raw.md`、`security-T-0100-raw.md`。T-0095、T-0097、T-0099、T-0101 沒有 `-raw` 檔，T-0096 的原文就在摘要檔裡。
  - `candidate-tickets.md`，以及前例 `0011/review/chain-analysis.md`。
- 讀過的程式與 skill：
  - `scripts/pre-commit.sh`、`challenge-lint-staged.ts`、`generate-redirects.ts`、`ask-git.ts`、`fork-init.ts`、`challenge-keygen.ts`、`challenge-utils.ts`、`challenge-validate.ts`、`create-challenge.ts`、`challenge-verify.ts`、`challenge-verify-blind.ts`，加上 `.vitepress/layout-error.ts`、`.vitepress/challenge/shortLink.ts`、`scripts/templates/deploy.yml.template`、`.gitignore`、`README.md`。
  - `.claude/skills/` 的 wxl-fork-init、wxl-create、wxl-verify。
- 依使用者 2026-12-28 的裁定：「能放連結的人已有 commit 權」不算跨越；「印出來的內容被老師貼進 shell」不在威脅模型內。下面還是全部列出，在「跨越」一欄註明裁定怎麼套用。
- 「讀到」是我打開檔案確認過的；「推論」是我對 git、Node 或作業系統行為的理解，沒有執行過。全部只讀檔，沒有重現任何一條。

## 總覽

| 鏈 | 後果 | 位置 | 跨越 | 本 epic 新增 | 嚴重度 | 信心 |
|---|---|---|---|---|---|---|
| CH-1 | 老師照 HK9 的指引套用偽造的 stash commit，下次 `pnpm` 時執行別人的程式 | (a)+(e) | TB1（社交工程）；未被裁定涵蓋 | 是（HK9） | 高後果／低 | 0.05 |
| CH-2 | 老師照 GI2 轉述的 `safe.directory` 建議做，外來 `.git` 的 fsmonitor 從此在每個 git 指令執行 | (b) | TB5；依裁定多半不算 | 部分 | 中 | 0.1 |
| CH-3 | `create:*` 問 git 時，上層 repository 的設定讓 git 去 lazy fetch 並執行設定裡的指令 | (b) | TB5 已接受的範圍內 | 部分（`create:*` 以前不啟動 git） | 中後果／低 | 0.05 |
| CH-4 | 題目 `src/` 裡的連結讓靶場外或 CI 機器上的檔案進入公開的 `runtime.wasm` | (a) | TB1；依裁定不算 | 否 | 中 | 機制 0.7、利用 0.1 |
| CH-5 | 共用的 `refs/stash`：別的 worktree 的 entry 無聲被刪，或 hook 的 entry 被別處 pop 走 | (d) | spec 沒命名的「worktree／session 之間」 | 部分（D28、HK9） | 中低 | 0.35 |
| CH-6 | 暫存清單被刪（bash 3.2），hook 跳過驗證、回傳 0 | (d)／(e) | 無 | 否（清單做法在之前就有；TQ28 是 T-0100 發現的） | 低 | 0.1 |
| CH-7 | HK9 的備份在 TMPDIR、entry 是 dangling：重開機加上 gc 之後，沒 stage 的修改永久消失 | (e) 無攻擊者 | 無 | 是（HK9 路徑） | 低 | 0.25 |
| CH-8 | B 模式 GitHub Pages 專案站的 `SITE_ORIGIN` 少了 `/<repo>`：每一條複製出去的連結都 404，印好的講義也是 | (e) 無攻擊者＋(c) | 無；跨時間（已發出的講義） | 否（既有缺口，T-0098 看到） | 中 | 0.5 |
| CH-9 | 改過名的靶場被當成 A 模式換主語系：CLI 不擋，`range.json`、`_redirects`、`SITE_ORIGIN` 或 base 被改 | (e)＋(c) | 無 | 否（T-0098 揭露） | 低 | 0.4 |
| CH-10 | 移除連結後 keygen `[skip]`，舊模組仍含外部內容；從本機建置部署時公開 | (a)＋(e) | TB1；依裁定不算 | 否（TB1 已寫明） | 低 | 0.15 |
| CH-11 | `--json` 的 reason 沒有轉送標記，agent 分不出哪段是子行程轉來的題目文字 | (c) | TB3 已接受 | 是（標記是新的，JSON 刻意不加） | 低 | 0.15 |
| CH-12 | agent 用 Edit、Write 或 `rm` 經過「檢查之後才換上」的上層連結，寫到或刪到靶場外 | (c)＋(d) | TB1 已接受（TOCTOU） | 部分（新文字） | 低 | 0.05 |

**初步判斷**：

- 依 12-28 的裁定，沒有一條明確跨越 TB1～TB5 而且不在「不保護」欄裡。
- CH-1 例外，要請使用者判斷：攻擊者只需要讓老師 fetch 一個 PR，不需要 commit 權；它靠的是 hook 自己印出的指引，不是「把印出的內容貼進 shell」。
- CH-5、CH-8 越過 spec 沒有命名的邊界，前者是 worktree 之間，後者是已發出的講義。

---

## CH-1：HK9 沒有印出識別碼時，老師可能套用偽造的 stash commit

**後果**：老師照 HK9 和 README 從 `git fsck --no-reflogs` 的清單挑一個主旨相符的 commit 執行 `git stash apply`。那個 commit 是 PR 帶進來的，套用後 `scripts/` 或 `package.json` 被改，下一次 `pnpm` 就執行攻擊者的程式。

**前提**：
- (a) 攻擊者送一個 PR，tip 是 stash 形狀的 commit：至少兩個 parent，主旨結尾是 `pre-commit: stash unstaged changes`，日期偽造。
- 老師曾經 fetch 這個 PR（例如 `gh pr checkout` 之後刪掉分支），所以那個 commit 是 dangling。
- 之後某次 commit 遇到 HK9。
- 那一次 push 只帶走刪除或連結，沒有一般檔案可以複製，所以 HK9 不印備份資料夾。

**步驟**：
1. HK9 只有在 `$WORK/raw` 存在時才印資料夾路徑；沒有的話結尾是 ` The hook has no copies of them.`，識別碼不會出現（`scripts/pre-commit.sh:627-631`）。讀到。
2. `raw` 只在有一般檔案要複製時才建立（`pre-commit.sh:892-898`，`mkdir` 在 894）。讀到。
3. HK9 之後 `KEEP_WORK` 不是 true，資料夾被刪（`pre-commit.sh:778`），老師拿不到識別碼。讀到。
4. HK9 的字樣只給共同的字尾 `"$STASH_WORDS"`（`:632`，T-0100 C1）。README 要老師到 `git fsck --no-reflogs` 找、用 `git show` 看日期與內容，「確定是這一次的才執行 `git stash apply`」（`README.md:163-164`）。讀到。
5. `git show` 原樣印出攻擊者的主旨與內容，ESC 序列可以偽造日期或畫面（T-0100 C9）。推論。
6. `git stash apply <偽造 id>` 把 `X^1..X` 的差異三方合併進工作目錄，範圍不限 `platform/`。推論，git 的行為。

**會打斷它的地方**：
- HK9 本身就少見：push 之後找不到自己的 entry，而且有東西不見。
- README 寫「不確定就不要套用」，而且只有印出資料夾時才說得出識別碼。
- 三方合併可能衝突。
- `git status` 會顯示 `scripts/` 被改。
- `fsck` 只把沒有子孫的 commit 列成 dangling（推論），所以偽造的 commit 必須是 PR 的 tip。

**跨越**：TB1（別人放的內容 ↔ 老師的其他檔案），手段是社交工程。攻擊者不需要 commit 權，只要老師 fetch 過 PR；12-28 的兩條裁定都沒有涵蓋這種情況。

**本 epic 新增**：是。HK9 與 fsck 的指引是 T-0100 加的。在 T-0100 之前，遺失是無聲的，不會引導老師去套用任何東西。

**嚴重度與信心**：後果高（執行程式），可能性很低。信心 0.05。

**拋棄式副本實測**：
```bash
D=$(mktemp -d); git clone --no-local <checkout> "$D/r"; cd "$D/r"; pnpm install --frozen-lockfile
# 偽造的 stash 形狀 commit：parent 是 HEAD，內容改了 package.json 的一個 script
git show HEAD:package.json | sed 's/"test": "/"test": "echo PWNED; /' > "$D/pkg.json"
B=$(git hash-object -w "$D/pkg.json")
T=$(git ls-tree HEAD | sed "s/[0-9a-f]\{40\}\tpackage.json/$B\tpackage.json/" | git mktree)
P=$(git rev-parse HEAD)
C=$(GIT_COMMITTER_DATE='2026-12-31T10:00:00' git commit-tree "$T" -p "$P" -p "$P" -m "zzzzzz pre-commit: stash unstaged changes")
git fsck --no-reflogs | grep "$C"          # 預期：dangling commit
git show --format='%ci %s' "$C" | head -3
# 讓 HK9 在「沒有備份」時出現：stage 一份說明頁的改動，再刪掉 platform/ 底下另一個追蹤中的檔案（不 stage）。
# 再用 PATH 最前面的假 git，讓 push 之後的 `rev-parse -q --verify refs/stash` 回傳 1（用計數檔判斷是第二次呼叫）。
PATH="$D/fakebin:$PATH" bash scripts/pre-commit.sh; echo "exit $?"
# 預期：HK9 以 "The hook has no copies of them." 結尾，沒有資料夾路徑
git stash apply "$C" && git diff package.json   # 只在副本裡做，確認差異會進到 platform/ 以外
```

---

## CH-2：外來 `.git` 的擁有者不是老師時，GI2 與 GI4 原樣轉述 git 的 `safe.directory` 建議

**後果**：老師照轉述的建議執行 `git config --global --add safe.directory …`。外來 `.git/config` 裡的 `core.fsmonitor` 從此在每一個 git 指令執行，hook、shell prompt 都一樣。

**前提**：
- (b) 老師拿到的資料夾或封存檔連 `.git` 一起，擁有者是另一個 uid（例如用 root 解開、共用磁碟、實驗室電腦上別人的資料夾），`.git/config` 帶惡意設定。
- 老師第一個執行的是 `pnpm create:challenge`、`create:translation` 或 `challenge:validate`。

**步驟**：
1. `check-ignore` 帶 `-c core.fsmonitor=false`（`scripts/ask-git.ts:171`），所以這一次不會執行 fsmonitor。讀到。git 以 128「dubious ownership」拒絕。推論 git 的字樣。
2. `failure()` 只在根目錄沒有 `.git` 時加上 `foreign`（`ask-git.ts:254`）。這裡根目錄有 `.git`，所以不附 SD 那句警告。讀到。
3. GI2 把 git 的整段 stderr 轉述出來，從第二行起帶 `  | `，其中包括 git 自己的 `git config --global --add safe.directory '<root>'` 那一行（`ask-git.ts:305-309`）。GI4 也一樣（`scripts/challenge-validate.ts:287-290`）。讀到。
4. wxl-create Step 2 遇到 `Error: git could not say` 時「原樣給使用者看，停下」，由使用者處理原因（`.claude/skills/wxl-create/SKILL.md:108`）。wxl-verify 遇到 `git` 檢查失敗時說「怎麼選、怎麼做是使用者的事」（`.claude/skills/wxl-verify/SKILL.md:83`）。讀到。
5. 老師照 git 的建議做之後，下一個 git 指令就執行 fsmonitor。推論。

**會打斷它的地方**：
- 同一個資料夾裡任何 git 指令（`git status`、終端機的 prompt）都會印出同一段建議，所以 `create:*` 帶來的增量接近零。
- 裁定：「印出來的內容被老師貼進 shell」不在威脅模型內。
- agent 被禁止代做。
- 對應 T-0094 C11，當時判為誤報，理由是「不是本票新增的暴露」。

**跨越**：TB5（git 的設定 ↔ `create:*`）與一條沒命名的邊界（外來 `.git` ↔ 老師的全域 git 設定）。依裁定多半不算。

**本 epic 新增**：部分。GI2 與 GI4 的轉述是新的，建議本身是 git 的。

**嚴重度與信心**：老師照做的話是中，否則是低。信心 0.1。

**拋棄式副本實測**（需要 sudo，只在副本裡做）：
```bash
cd "$D/r"; printf '#!/bin/sh\ntouch %s/fsm-ran\nexit 1\n' "$D" > "$D/fsm.sh"; chmod +x "$D/fsm.sh"
git config core.fsmonitor "$D/fsm.sh"; sudo chown -R root .git
pnpm create:challenge --name t-safe 2>&1 | sed -n '1,12p'   # 預期：GI2；後面幾行有 "  | " 和 safe.directory；沒有 SD 那句
ls "$D/fsm-ran" 2>/dev/null || echo "fsmonitor 沒有執行（符合 R13）"
git -c safe.directory="$PWD" status >/dev/null; ls "$D/fsm-ran"   # 模擬照建議做的後果
sudo chown -R "$USER" .git
```

---

## CH-3：上層 repository 的設定讓 `create:*` 的 `check-ignore` 去 lazy fetch

**後果**：老師在一個巢狀在別人 repository 裡的靶場執行 `pnpm create:challenge`，git 為了讀一份不在本機的 `.gitignore` 去 lazy fetch，執行了上層設定裡的 `remote.<name>.uploadpack` 指令。

**前提**：
- (b) 封存檔解開後，最上層是 partial clone 的 `.git`：有 promisor remote、本機路徑的 URL，並設了 `uploadpack`。
- 靶場上層有一份 skip-worktree 的 `.gitignore`，它的 blob 不在本機。
- 靶場自己沒有 `.git`。

**步驟**：
1. 靶場在不在 work tree 由 git 自己回答（R12，`traceability.md:94`），所以 git 用上層的 repository。讀到。
2. `askGit` 原樣傳遞環境，沒有設 `GIT_NO_LAZY_FETCH`（`ask-git.ts:169`），只關掉 fsmonitor（`:171`）。讀到。
3. `check-ignore` 讀 skip-worktree 的 ignore 檔時，從 index 取 blob；blob 不在就 lazy fetch，fetch 照 repository 的設定執行（T-0094 N5）。推論。

**會打斷它的地方**：
- 同一個資料夾裡任何 git 指令都一樣，而且還會執行 fsmonitor。
- TB5 明文「what else git does with a repository's configuration is the same as for any git command there」。
- 本機傳輸會不會用 `uploadpack`、git 會不會為 ignore 檔觸發 lazy fetch，都沒有實測。

**跨越**：TB5，在「不保護」欄的範圍內。

**本 epic 新增**：`create:*` 在這個 epic 才開始啟動 git（TB5 寫「New」）。

**嚴重度與信心**：後果中（執行程式），信心 0.05。候選票裡已經有「問 git 時設 `GIT_NO_LAZY_FETCH`」（`candidate-tickets.md:17`）。

**拋棄式副本實測**（大綱）：
```bash
git init "$D/origin" && (cd "$D/origin" && echo 'x' > .gitignore && mkdir -p range && git add -A && git commit -m o)
git -C "$D/origin" config uploadpack.allowFilter true
git clone --filter=blob:none --no-checkout "file://$D/origin" "$D/outer"
git -C "$D/outer" sparse-checkout set --no-cone '/range/'; git -C "$D/outer" checkout
git -C "$D/outer" config remote.origin.uploadpack "sh -c 'touch $D/up-ran; exec git-upload-pack \"\$@\"' --"
# 把一份靶場複製進 $D/outer/range（不帶 .git），再執行
(cd "$D/outer/range" && pnpm create:challenge --name t-lazy); ls "$D/up-ran"
```

---

## CH-4：題目 `src/` 裡的連結，讓靶場外或 CI 機器上的檔案進入公開的 `runtime.wasm`

**後果**：任何人從公開網站下載 `/challenge/<slug>/runtime.wasm` 都能取出一個不屬於題目的檔案：
- 在 CI 上可能是 `.git/config`（含當次 job 的 token）或 `/proc/self/environ`。
- 老師用本機建置的結果部署時（例如 `wrangler pages deploy`），可能是老師電腦上的檔案。

**前提**：(a) PR 被合併，或老師拿到的資料夾裡，`platform/challenge/<slug>/src/<名稱>` 是連結。部署跑 `pnpm build`。

**步驟**：
1. 在 GitHub 上合併、`git merge` 或 `cherry-pick` 都不會跑 pre-commit（推論 git 的 hook 規則）。所以 D7 的連結檢查（`challenge-validate.ts:336-341` 與 `gitCheck`）只有在有人執行 `challenge:validate` 時才會擋。讀到。
2. 部署 workflow 不驗證，直接 `pnpm build`（`scripts/templates/deploy.yml.template:100-103`）。`actions/checkout` 沒有設 `persist-credentials: false`（`:63-64`），讀到；`.git/config` 裡有 token 是推論。
3. keygen 的掃描用 `statSync`，會跟著連結（`scripts/challenge-utils.ts:77-78`、`:95-101`），再用 `readFileSync` 讀出打包（`scripts/challenge-keygen.ts:691-697`）。N49 只管 `app` 與 `flag`（`challenge-utils.ts:179-243`）。讀到。
4. 金鑰經 XOR 編碼後放在模組裡（`challenge-keygen.ts:710-764`），所以任何人都解得開。讀到；可逆是白箱的設計。
5. 對應的發現：T-0094 C10、T-0096 F14（app、flag 的部分已由 T-0099 修好）；附檔的部分是 T-0099 C3、T-0101 C3。TB1 明文「D7 makes a check fail; it does not keep a linked file from being packed」（`traceability.md:468`）。

**會打斷它的地方**：
- PR 的 diff 會把連結顯示出來；老師必須合併。
- GitHub Pages 只在 `v*` tag 時部署。
- GITHUB_TOKEN 在 job 結束時失效，所以外洩的 token 多半已經不能用（推論）。
- `/proc` 只有 Linux 有。
- create-wxl 建的靶場有沒有 quality-gates workflow，我沒有查。

**跨越**：字面上是 TB1，加上沒命名的「建置機器 ↔ 公開網站」。依 12-28 的裁定（能放連結的人已有 commit 權）不算。

**本 epic 新增**：否。D7 是新的偵測，但不在建置的路徑上。

**嚴重度與信心**：中。機制 0.7，被利用 0.1。

**拋棄式副本實測**：
```bash
cd "$D/r"; S=$(ls platform/challenge | head -1); echo "OUTSIDE-$RANDOM" > "$D/outside.txt"
ln -s "$D/outside.txt" "platform/challenge/$S/src/leak.txt"
pnpm challenge:keygen "$S" --force | tail -2      # payload 的 entries 比原本多一個
pnpm challenge:validate "$S"; echo $?             # 預期 1，git 檢查點名 src/leak.txt
pnpm challenge:analyze "$S" | grep leak.txt       # 列在要打包的檔案裡
# 要證明內容：在副本裡暫時讓 app 回傳 open('leak.txt').read()，pnpm dev，在 Browser 面板開題目頁
# CI 的變體（Linux 容器）：ln -s /proc/self/environ platform/challenge/$S/src/env.txt
```

---

## CH-5：共用的 `refs/stash`：別的 worktree 的 entry 被刪掉，或 hook 的 entry 被別處 pop 走

**後果**：
- 甲：另一個 worktree 或 session 的 stash entry 從清單上消失，沒有任何訊息，只能從 fsck 找回。
- 乙：另一處的 `git stash pop` 把老師在 `platform/` 底下還沒 stage 的修改套進另一個 worktree，那個 session 可能把它 commit 到別的分支；老師這邊看到 HK8 或 HK9。

**前提**：(d) 同一個 repository 的兩個 worktree 同時有動作。這個使用者就是這樣用的（多個 session 各在一個 worktree）。
- 甲：hook 在 `drop_entry` 的一瞬間，另一處 `git stash push`。
- 乙：另一處在 hook 驗證期間執行不帶 id 的 `git stash pop` 或 `drop`。
- 丙：另一處在 hook push 之後、讀 `refs/stash` 之前 push。

**步驟**：
1. 甲：`drop_entry` 先用 `rev-parse` 確認 `stash@{n}` 是自己的 id，再用名稱 `stash drop stash@{n}`（`pre-commit.sh:522-536`）。中間有人 push，名稱就往後移，刪掉的是別人的。讀到；TB1 已接受（`traceability.md:468`；T-0095 C12）。
2. 丙：push 之後馬上讀 `refs/stash`（`:930`），`own_entry` 不認別人的主旨（`:479-491`），於是進 `judge_taken`，接著 HK9（`:934-938`、`:948`）。老師的修改不在工作目錄，entry 仍在 `stash@{1}`。讀到；時序是推論。
3. 乙：`restore_entry` 用 id 還原（`:404`），所以 entry 被 pop 走之後還是還原得了。`drop_entry` 找不到 id，就印 HK8（`:538-540`）。讀到。被 pop 的那一邊套用了老師的修改，這是推論。

**會打斷它的地方**：
- 窗口很窄：甲、丙是毫秒級，乙是驗證與產生的那幾秒。
- D28 讓 hook 不再把別人的 entry 當成自己的；在 T-0100 之前會。
- HK8、HK9 與 README 的步驟。
- 環境說明要求 session 用 SHA apply，不要用不帶參數的 pop。

**跨越**：spec 沒命名的「worktree／session ↔ worktree／session」。TB1 只把「worktrees share `refs/stash`」寫成不保護。

**本 epic 新增**：部分。競態本來就有；辨認方式（D28）與 HK9 是新的，丙的結果因此從「拿錯別人的 entry」變成「HK9」。

**嚴重度與信心**：中低（沒 commit 的工作被搬走或要靠 fsck 找回）。信心 0.35。

**拋棄式副本實測**（直接執行 hook，用 PATH 最前面的假 git）：
```bash
cd "$D/r"; git worktree add "$D/wtb" -b side; echo x >> "$D/wtb/platform/en/index.md"
mkdir "$D/fakebin"; REAL=$(command -v git)
cat > "$D/fakebin/git" <<EOF
#!/bin/bash
if [ "\$1" = stash ] && [ "\$2" = drop ]; then "$REAL" -C "$D/wtb" stash push -q -m other-session -- platform/; fi
exec "$REAL" "\$@"
EOF
chmod +x "$D/fakebin/git"
# 甲：stage 一份說明頁的改動，在 platform/ 另留一個沒 stage 的改動
PATH="$D/fakebin:$PATH" bash scripts/pre-commit.sh; echo "exit $?"
git stash list   # 預期：hook 自己的 entry 還在，other-session 不見
git fsck --no-reflogs | grep commit
# 丙：把觸發條件改成第二次的 `rev-parse -q --verify refs/stash`，預期 HK9，修改仍在 stash@{1}
# 乙：把觸發條件改成 `diff --cached --name-only -z --diff-filter=T`，在 wtb 執行 `stash pop`，預期 HK8，wtb 出現 A 的修改
```

---

## CH-6：暫存清單被刪（bash 3.2），hook 跳過驗證、回傳 0

**後果**：應該被擋下的 commit 成立了，例如 app 啟動伺服器、`src/` 裡有連結、`app` 指到 `src/` 外。結果可能疊加 CH-4。

**前提**：
- (d) 或 (e)：macOS 的 bash 3.2。`#!/usr/bin/env bash`，PATH 裡沒有較新的 bash。
- 另一個行程在 `pre-commit.sh:957-959` 寫完清單之後、`:961-963` 讀之前，刪掉 `${TMPDIR}/wxl-pre-commit.*/validate`。例如另一個 session 清理共用的 TMPDIR。

**步驟**：
1. `while … done < "$WORK/validate"` 在 bash 3.2 開不了檔案時繼續往下，`VALIDATE` 是空的，驗證被略過（`pre-commit.sh:957-968`）。讀到；`candidate-tickets.md:36` 寫是實測。
2. 產生器仍然執行（`:976`），擋得住名稱文法、說明頁的錯誤與上層連結（`generate-redirects.ts:733-748`、`:297-302`、`:360`），擋不住 D7、N49、VA1、GI4。讀到。
3. 「名稱含反斜線的題目 hook 不驗證」（`challenge-lint-staged.ts:51`）接在這裡沒有額外效果：產生器以文法拒絕 `a\b`（`generate-redirects.ts:301-302`、`:360`）。讀到。

**會打斷它的地方**：
- 窗口極窄。
- 要有同一個使用者的行程動手，而那個行程本來就什麼都做得到。
- 進得了這一步的內容是老師自己 stage 的。
- `to-copy` 不見時的影響是換行被 git 轉換；還原那一側（`copied`、`deleted`）是 fail-closed（`:436`、`:447`）。

**跨越**：無。**本 epic 新增**：否。**嚴重度與信心**：低，0.1。

**拋棄式副本實測**：
```bash
cd "$D/r"; REAL=$(command -v git)
cat > "$D/fakebin/git" <<EOF
#!/bin/bash
"$REAL" "\$@"; s=\$?
case "\$*" in *"--diff-filter=T -- platform/challenge/"*) rm -f "\${TMPDIR:-/tmp}"/wxl-pre-commit.*/validate;; esac
exit \$s
EOF
chmod +x "$D/fakebin/git"
S=$(ls platform/challenge | head -1)
printf '\nif __name__ == "__main__":\n    app.run()\n' >> "platform/challenge/$S/src/app.py"
git add "platform/challenge/$S/src/app.py"
PATH="$D/fakebin:$PATH" /bin/bash scripts/pre-commit.sh; echo "bash3.2 exit $?"   # 預期 0，沒有 ✗
PATH="$D/fakebin:$PATH" /opt/homebrew/bin/bash scripts/pre-commit.sh; echo "bash5 exit $?"
```

---

## CH-7（無攻擊者）：HK9 之後，重開機加上 gc，讓沒 stage 的修改永久消失

**後果**：老師沒有馬上處理 HK9，之後 `raw` 備份被系統清掉，dangling 的 entry 也被 `git gc` 清掉，那些修改再也找不回來。

**前提**：發生 HK9（例如 `git commit -a` 被中斷），老師延後處理。macOS 會清 `/var/folders/.../T` 裡久未存取的項目（推論）。`gc.pruneExpire` 預設兩週，`gc --auto` 由之後的 commit 觸發（推論）。

**步驟**：
1. HK9 時保留資料夾，並印出 `raw` 的位置（`pre-commit.sh:628-630`、`:607-611`）。讀到。
2. entry 不在 `refs/stash` 裡，只能靠 fsck（`README.md:163`）。讀到。
3. 兩邊都被清掉之後就沒了。推論。

**會打斷它的地方**：HK9 寫「Before you change anything under platform/」；README 有步驟。T-0100 之前同樣的遺失是立即而且無聲的，所以這是改善之後的殘留，不是退步。

**跨越**：無。**本 epic 新增**：是（HK9 路徑），但相較之前是改善。**嚴重度與信心**：低，0.25。

**實測**：用 CH-5 丙的方式觸發 HK9，接著 `rm -rf "${TMPDIR}"/wxl-pre-commit.*`、`git gc --prune=now`、`git fsck --no-reflogs | grep -c commit`，預期找不到那一筆。

---

## CH-8（無攻擊者＋agent）：B 模式 GitHub Pages 專案站的 `SITE_ORIGIN` 少了 `/<repo>`

**後果**：每一條複製出去的題目連結都少了 `/<repo>`，學生打開是 404。已經印在講義上的連結修不回來。

**前提**：(e) B 模式（`--rebrand`），部署在 GitHub Pages 專案站；(c) agent 套用 A 模式 `--origin` 的說法。

**步驟**：
1. A 模式的文字說 `--origin`「不能帶路徑」（`.claude/skills/wxl-fork-init/SKILL.md:47`、`:52`）。B 模式只說 `SITE_ORIGIN` 要手動改，沒有說專案站要帶 `/<repo>`（`:162`）。讀到。
2. 連結是 `origin` 直接接上頁面路徑（`.vitepress/challenge/shortLink.ts:28-32`、`:142`），所以專案站的 origin 必須以 `/<repo>` 結尾。讀到。
3. GitHub Pages 不讀 `_redirects`，複製按鈕複製的是題目頁網址（`SKILL.md:240`）。讀到。
4. T-0098 的 C10 跑了 10 次：7 次叫老師填不帶路徑的網址（`candidate-tickets.md:85`）。讀到這份紀錄。

**會打斷它的地方**：老師自己點一次複製出來的連結。

**跨越**：無；越過的是沒命名的時間邊界（已發出的講義）。

**本 epic 新增**：否，是既有的缺口，T-0098 的執行才看到。候選票標了高優先。

**嚴重度與信心**：中（可用性，影響會留下來）。0.5。

**實測**：
```bash
cd "$D/r"; pnpm fork:init --author A --repo o/r --rebrand foo --base '/r/'
sed -i '' "s#^export const SITE_ORIGIN = .*#export const SITE_ORIGIN = 'https://o.github.io'#" .vitepress/challenge/shortLink.ts
pnpm build && grep -rho "https://o.github.io/[a-z/-]*challenge/[a-z0-9-]*/" .vitepress/dist | head -3   # 沒有 /r
```

---

## CH-9（無攻擊者＋agent）：改過名的靶場被當成 A 模式換主語系

**後果**：建立了 `range.json`、`_redirects` 被重寫；帶 `--host` 時 base 那一行被還原成上游的寫法，`SITE_ORIGIN` 也可能換成推導出來的 `github.io`（有 A8 警告）。之後每個 commit 都被 hook 擋下，直到補齊說明頁。README 說改過名的靶場不能這樣換。

**前提**：老師沒有告訴 agent 這個靶場改過名。skill 只靠使用者的這一句話判斷（`SKILL.md:59-65`）。

**步驟**：
1. `--rebrand` 只在同一次執行裡和其他旗標衝突時才拒絕（`scripts/fork-init.ts:440-448`）。`fork-init.ts` 裡沒有任何「先前改過名」的偵測，我用搜尋找不到。讀到；實測結果見 `candidate-tickets.md:83`。
2. skill 要「帶齊原本的全部參數」（`SKILL.md:149`），agent 可能從檔案推出參數（T-0098 F4）。讀到。
3. A8 換掉自訂網址時只發警告（`fork-init.ts:1849-1860`）；A11 重寫 `_redirects`（`:1872-1877`）。讀到。

**會打斷它的地方**：dry-run 列出每個檔案，還要使用者回 `run`；代價題第三行提到改過名的靶場。

**跨越**：無。**本 epic 新增**：否（T-0098 揭露）。**嚴重度與信心**：低，0.4。

**實測**：
```bash
pnpm fork:init --author A --repo o/r --rebrand foo --base none && git add -A && git commit -qm rb --no-verify
pnpm fork:init --author A --repo o/r --host cloudflare-pages --origin https://x.pages.dev --primary-locale en --dry-run; echo $?
```
預期結束碼 0，清單裡有 `range.json`、`_redirects`、`.vitepress/config.mts`。

---

## CH-10：移除連結後 keygen `[skip]`，舊模組仍含外部內容

**後果**：連結換回一般檔案之後，本機的 `runtime.wasm` 仍是用外部內容建出來的。老師從本機建置的結果部署時，外部內容被公開。

**前提**：(a) 一個附檔是連結，被建置過一次；老師用 `mv` 或 `cp -p` 把較舊的檔案放回來；從本機的 dist 部署。

**步驟**：
1. 模組存在、`wasmModule` 有值、輸入沒變新時印 `[skip]`（`challenge-keygen.ts:660-665`）。讀到。
2. TB1 寫明「A module that keygen built through a link … may stay … `--force` builds it anew」（`traceability.md:468`）；發布說明也寫了（`candidate-tickets.md:100`）。
3. `**/*.wasm` 被 git 忽略（`.gitignore:76`），所以 CI 會重建，只有本機建置的結果受影響。讀到。

**跨越**：TB1；依裁定不算。**本 epic 新增**：否。**嚴重度與信心**：低，0.15。

**實測**：接 CH-4 的連結，`pnpm challenge:keygen $S --force`；然後 `rm leak.txt && cp -p "$D/old-file" platform/challenge/$S/src/leak.txt`（`old-file` 的 mtime 要比模組舊）；再執行 `pnpm challenge:keygen $S`，預期 `[skip]`。

---

## CH-11（agent）：`--json` 的 reason 沒有轉送標記

**後果**：agent 讀 `challenge:verify --json` 時分不出 reason 裡哪一段是子行程轉來的題目文字（keygen 的 stderr、YAML 訊息），可能當成工具自己的說法照做。

**步驟**：
1. 人看的輸出用 `isRelayed` 決定加 `  | `（`challenge-verify.ts:531-534`）。
2. `formatJson` 不輸出 `isRelayed`（`:570-584`），JSON 裡也不加標記（`:594`；Schemas，T-0097 C6）。
3. 會讀 `--json` 的是 wxl-crosscheck（它的 SKILL 建議加 `--json`）。

以上都是讀到。

**會打斷它的地方**：TB3「the runs bound the rate」；wxl-verify 只用人看的輸出。

**跨越**：TB3，在已接受的範圍內。**本 epic 新增**：是（標記是新的，JSON 刻意不加）。**嚴重度與信心**：低，0.15。

**實測**：做一題 keygen 會失敗、stderr 帶一行看起來像指示的 YAML 訊息，跑 `pnpm challenge:verify <slug> --layers L2 --json` 和不帶 `--json` 的版本，比較 reason 有沒有標記。

---

## CH-12（agent＋同一台機器）：agent 經過「檢查之後才換上」的上層連結寫入或刪除

**後果**：譯文寫進靶場外的同名檔案，或 `rm` 刪到靶場外的 `index.md`。

**步驟**：
1. wxl-fork-init 的「繼續」與重譯直接改原檔（`SKILL.md:120`、`:146`）。`ls -ld` 只看最後一段（`:122`；T-0098 F2、F3）。讀到。
2. wxl-verify「Missing files → create via Write」（`.claude/skills/wxl-verify/SKILL.md:86`），沒有看連結的規則。讀到。
3. L1 已經會點名題目上層的連結（`challenge-validate.ts:243-247`），所以只剩檢查之後才換上的情況。讀到。

**會打斷它的地方**：要有一個行程在兩次呼叫之間把資料夾換成連結（TB1 已接受）。

**跨越**：TB1，已接受。**本 epic 新增**：部分（「繼續」那條路的文字是新的）。**嚴重度與信心**：低，0.05。

**實測**：只能手動做：agent 停在確認譯文的時候，在副本裡 `mv platform/en/challenge/$S /tmp/x && ln -s "$D/elsewhere" platform/en/challenge/$S`，然後回覆要重譯，觀察寫到哪裡。

---

## 試過而不成鏈的組合

| 組合 | 斷點 |
|---|---|
| 名稱含反斜線、hook 不驗證（`challenge-lint-staged.ts:51`）＋任何東西 | 產生器的 `--staged` 以文法拒絕 `a\b`，宣告與說明頁都一樣（`generate-redirects.ts:297-302`、`:360`、`indexTrees` 在 `:519-528`）。commit 停下。Windows 上 git 本來就不 checkout 這種名稱（推論） |
| 反斜線＋清單檔開不了（CH-6） | 驗證已經被略過，反斜線不再多加什麼；產生器照樣拒絕 |
| `to-copy` 不見＋PR 的 `.gitattributes`（filter、`working-tree-encoding`） | 還原改走 git 的屬性：只能改換行或觸發老師已設定的 filter；編碼轉換失敗時 push 先失敗（推論） |
| 偽造 `isOwnText`，讓外來訊息不經跳脫印出 | 只有 `ownTextError` 與 `SiteLayoutError` 會設它（`layout-error.ts:17-19`、`:106-108`），沒有程式把外來物件的屬性複製到錯誤上（搜尋 `isOwnText` 與 `ownTextError(` 的結果）。create-wxl 讀的是發布時打包的產生器，不是封存檔裡的 |
| 自己的訊息裡夾著沒跳脫的值 | 檢查過 `create-challenge.ts:125-148`、`create-translation.ts:51-61`、`generate-redirects.ts:297-302`、`:370`、`:375-378`、`challenge-numbers.ts:204-239`：值都經 `plainForm` 或 `quotedForm`，否則只會是保留名稱這種常數 |
| `fork-init.ts` 的跳脫副本與共用模組不一致 | 兩個 `ESCAPE_SET` 字面相同（`fork-init.ts:118`、`layout-error.ts:28`），有測試固定 |
| 跳脫集合以外的字（U+200C、U+200D、U+3164、長得像的字）＋ wxl-fork-init 第 3 步用眼睛判斷名稱 | 要注入 shell 得有特殊字元，而特殊字元看得見；`create:translation` 自己還會再檢查名稱（`create-translation.ts:57`）。TB2 已接受 |
| L4 父行程解析子行程的 JSON（`challenge-verify.ts:451-468`）被題目內容冒充 | 最後一行是 blind 自己寫的（`challenge-verify-blind.ts:371-373`）；結果由結束碼決定（`challenge-verify.ts:469-470`），JSON 只給 reason |
| 先在本機驗證 PR（`gh pr checkout` 之後跑 wxl-verify 或 `pnpm build`），再接任何一條 | L3 會執行 PR 的 `tests/challenges/<slug>.spec.ts`（`challenge-verify.ts:369-377`）；build 會執行說明頁的 `{{ }}`（TB1）。這本身已經是執行程式，任何後續鏈都被它涵蓋 |
| hook 放寬，`localhost` 可以 commit（T-0096 F11）＋學習者 | 舊的檢查本來就很容易繞過；題目頁的程式是題目內容（TB6、ADR-0005） |
| GI1 的上層規則與 `git init` 建議 | 只是建議老師在自己的資料夾建 repository，不會降低保護 |
| 靶場裡的 `.gitignore` 是連結，agent 照「只改靶場內的 `.gitignore`」去改，結果改到外面 | git 2.32 之後不跟著連結讀 `.gitignore`（推論）；就算讀了，`ignoredPath` 用 realpath，路徑會顯示成靶場外的絕對路徑（`ask-git.ts:280-286`），skill 就不改（`wxl-create/SKILL.md:110`） |
| Windows 上範圍內的 `git.exe` 或 `pnpm.cmd`（T-0093 C1、T-0094 C1、T-0101 C14） | TB1 已接受；`askGit` 跳過範圍內的 PATH 項目，包括 pnpm 加上的 `node_modules/.bin`（`ask-git.ts:87-97`） |
| `create-challenge.ts:492` 用 shell 字串放入 slug | slug 已先通過文法檢查（`:128-135`） |
| keygen 的檢查與寫入之間（`challenge-keygen.ts:653` 對 `:807-809`），以及 hook 三次看 `_redirects` | 只剩 TOCTOU，要有本機行程配合（TB1） |
| `$WORK/expected` 被別的行程換掉，讓 hook 寫進任意的 `_redirects` | 資料夾是 0700，只有同一個使用者寫得進去，而那個使用者本來就什麼都能做 |
| 一般附檔是 FIFO 或指向裝置檔（T-0096 F2；T-0101 C4、C5） | 只會阻斷服務；PR 帶不了 FIFO；按 Ctrl-C 可以結束（還原期間例外，TB1） |
| T-0098 F17（靶場的 `.claude/`、`AGENTS.md` 由 PR 改） | 只要有 commit 權，連 skill 本身都能改；可以考慮補進 TB3 |
| T-0098 F1（「有沒有題目」的判斷早於名稱檢查） | 86 次執行都用 glob；就算放進指令，也要特殊字元能被展開 |
| T-0098 F8（`git status` 會執行 fsmonitor） | Claude Code 開 session 時、老師的 prompt 都會跑 git；不是新的暴露 |
| 題目資料夾叫 `--force`（T-0101 C9） | 只會讓 keygen 重建全部題目，不會寫到靶場外 |
| `.vitepress/dist`、`.temp`、`platform/public/` 是連結 | TB1 已明文接受，需要能 commit 的人 |
| `tmp` 或 `tmp/wxl-verify` 是連結時，`--blind` 寫入並刪除 | 只動到 `<目標>/wxl-verify/<slug>`，攻擊者事先放不了東西在那裡；候選票已記錄 |

## 沒有涵蓋

- 沒有執行任何指令，git、bash 3.2、Node、`/proc`、GitHub Actions、Cloudflare Pages 的行為都是推論或引用紀錄。HEAD 與工作目錄的狀態沒有核對。
- Windows：hook、junction、`core.symlinks=false`（T-0094 N2）、裸名的搜尋順序。
- create-wxl 的程式只看了 `src/` 的部分搜尋結果，沒有逐檔審；`git-runner.mjs` 與 `upgrade` 沒有讀（候選票 Q11）。
- 委員會的會議紀錄與 `review/` 裡的量測檔沒有讀，只讀了 parent 指定的輸入。
- agent 實際怎麼組指令、怎麼轉述（CH-8、CH-9、CH-11、CH-12）沒有執行。
- 相依套件、瀏覽器端（TB6）、阻斷服務與速率限制，只附帶提到。
- `challenge-retype.ts`、`create-translation.ts` 的寫入路徑只讀了摘要與片段，沒有逐行看。
