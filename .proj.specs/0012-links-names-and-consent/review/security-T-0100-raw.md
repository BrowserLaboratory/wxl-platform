# 安全審查候選清單（candidate reviewer）：T-0100 hook stash entry

## 範圍
- Checkout：`/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0100-hook-stash-entry-d7d393`
- base `origin/main` 5ecbbde，HEAD e9efd9d。依上層說法沒有未 commit 的改動。我沒有自己跑 Git 指令，範圍完全以上層提供的 `/private/tmp/claude-501/s/844522546326/scratchpad/code.diff` 為準。
- 已讀：`.claude/skills/security-review/SKILL.md`、`references/upstream-security-review.md`、`docs/agents/review.md`、`docs/adr/0005-security-review-expected-findings.md`、`.proj.specs/0012-links-names-and-consent/traceability.md` 的 TB1–TB5。也讀了 `scripts/pre-commit.sh` 全段（120–918 行）、`scripts/challenge-numbers.ts` 的 `indexLinks`／`indexPaths`，以及 `.vitepress/layout-error.ts` 的 `plainForm`。
- 判斷方式：全部靠讀程式碼推論，沒有實際重現。依指示，誤報與否不由我判定，低把握、低嚴重度的也一併列出。測試檔（`tests/**`）屬於 upstream 的硬性排除，沒列入。
- ADR-0005：這次的改動都是平台腳本，沒有任何一項是「預期的教學弱點」。

---

## 候選發現

### C1. HK9 沒印出本次的識別碼，老師只能靠可以偽造的日期分辨 entry，可能套用攻擊者做的 stash 型 commit
- **檔案:行**：`scripts/pre-commit.sh:567`（`say_taken`）；`README.en.md:163` 起的 1–2 步、`README.md:163` 起的 1–2 步
- **類別**：social engineering／把不可信的 commit 套用到工作目錄（TB1）
- **攻擊者的前提**：
  - 能讓一個 commit 在老師的 repository 裡變成 dangling 或只剩 reflog 指著：例如老師 `gh pr checkout` 一個 PR 之後刪掉分支，`git fsck --no-reflogs` 就會列出它。
  - 這個 commit 是 merge（至少兩個 parent，`git stash apply` 才會當它是 stash-like），主旨結尾是 `pre-commit: stash unstaged changes`，committer date 可以任意設定。
  - 老師在之後某次 commit 遇到 HK9（refs/stash 壞掉或讀不到這類少見的情況）。
- **資料流**：HK9 叫老師找主旨「結尾是 `$STASH_WORDS`」的 entry → 到 `git fsck --no-reflogs` 列出的 commit 裡找 → 用 `git show --format='%ci %s'` 看日期和內容自行判斷 → `git stash apply <id>`。hook 知道本次的 `STASH_SUBJECT`（含識別碼）和 `HEAD_ID`，卻沒印出來。
- **影響**：真正的 entry 主旨是「`<6 碼識別碼> pre-commit: …`」，但訊息只給共同字尾，老師沒辦法精確比對。誤選攻擊者的 commit 時，`git stash apply` 會把它和第一個 parent 之間的差異三方合併進工作目錄，範圍不限 `platform/`，可以改到 `scripts/`、`package.json` 等檔案，下次執行 `pnpm` 時就可能跑到攻擊者的程式碼。
- **證據**：第 567 行只帶 `\"$STASH_WORDS\"`。第 352 行 `STASH_SUBJECT="${WORK##*.} $STASH_WORDS"` 只用在 `-m`。README 也只說「look at the date and the changes」。
- **建議修法**：HK9 印出完整的 `STASH_SUBJECT`（或識別碼）和 `HEAD_ID`，請老師只套用主旨完全相符、而且第一個 parent 是該 HEAD 的 commit；README 同步修改。
- **嚴重度**：低～中
- **把握**：0.3

### C2. `as_before_push` 比對時沒檢查上層資料夾是不是連結，會讀到 `platform/` 以外的檔案
- **檔案:行**：`scripts/pre-commit.sh:463-465`
- **類別**：穿過連結讀取（違反 TB1「不穿過連結讀寫」和函式註解「through no link」）
- **攻擊者的前提**：
  - 在 `judge_taken` 執行時，`$WORK/copied` 裡某條路徑的上層資料夾已經變成連結。
  - 一個可能的途徑：index 裡某個資料夾（`platform` 或 `platform/public` 以外，`look_at_index` 不看）是連結，而工作目錄是真的資料夾；`git stash push --keep-index` 會把 index 的連結放到工作目錄。
  - 另外還需要 own_entry 失敗才會走到 judge，所以可達性低。
- **資料流**：`$WORK/copied` → `[ ! -L "$path" ]` 只看最後一層 → `[ -f "$path" ]` 和 `cmp -s -- "$WORK/raw/$path" "$path"` 會跟著上層連結走。`restore_entry` 有 `behind_link`，這裡沒有。
- **影響**：
  - `cmp -s` 只回傳是或否，不會洩漏內容。
  - 會開啟 `platform/` 以外的一般檔案；連結指向自動掛載或網路檔案系統時，`stat`／`open` 可能卡住。
  - 判斷結果可能錯（誤報 HK9，或在極端情況下漏報）。
- **證據**：第 464 行沒有呼叫 `behind_link`；第 396-416 行的同類迴圈有。
- **建議修法**：在 464 行先做 `behind_link "$path" && return 1`，把上層是連結的路徑當成「無法比對 = 已被取走」。
- **嚴重度**：低
- **把握**：0.35

### C3. `as_before_push` 在檢查和 `cmp` 之間有 FIFO 或連結的競態，在 `finish` 裡無法用 Ctrl-C 中斷
- **檔案:行**：`scripts/pre-commit.sh:464`、`647`、`659`
- **類別**：TOCTOU、可用性
- **攻擊者的前提**：有另一個程式在 `[ -f ]` 和 `cmp` 之間把檔案換成 FIFO。TB1 已接受「a link put in place between the check and the use, or a FIFO」。
- **資料流**：`finish` 先 `trap '' INT TERM HUP QUIT PIPE`，再 `judge_taken` → `cmp` 開 FIFO 後卡住；子程序繼承了忽略訊號的設定。
- **影響**：hook 卡住，只能 SIGKILL。
- **證據**：第 647 行在 659 行之前。
- **建議修法**：接受（已列在 TB1）。或者這裡改用不會在 FIFO 上等待的開啟方式（例如先 `exec` 一個非阻塞的 fd），或在 `finish` 之外先完成判斷。
- **嚴重度**：低
- **把握**：0.2

### C4. `record before` 的 git stderr 直接印到終端機，也沒帶 `core.safecrlf=false`
- **檔案:行**：`scripts/pre-commit.sh:858`（呼叫）、`449`
- **類別**：終端機輸出跳脫（TB2）
- **攻擊者的前提**：
  - PR 或複製來的資料夾裡，`platform/` 底下有攻擊者取名的檔案，加上 `.gitattributes`（例如 `text eol=crlf`），讓 `git diff` 發出「in the working copy of '<path>' …」之類的警告。
- **資料流**：檔名 → git 警告 → 老師的終端機。`record after` 有 `2>/dev/null`，`record before` 沒有；push 本身用了 `-c core.safecrlf=false` 抑制這類警告，`record` 卻沒有。
- **影響**：
  - git 的 `vreportf` 會把控制字元換成 `?`，所以應該不能注入跳脫序列。
  - 剩下的風險是外觀相似的字元或誤導性文字。這也不是全新的面：`rest_dirty` 的 `git diff --quiet` 本來就可能發出同樣的警告。
- **證據**：第 449 行沒有 `-c core.safecrlf=false`；第 858 行沒有重新導向 stderr。
- **建議修法**：`record` 加上 `-c core.safecrlf=false`。`before` 的 stderr 改成存檔，失敗時再以 relayed text 轉印。
- **嚴重度**：低
- **把握**：0.2

### C5. 暫存資料夾的新檔案留下刪除檔的內容和整份 index 清單，超出 README 的描述
- **檔案:行**：`scripts/pre-commit.sh:448-452`（`record`）；保留由 `keep_and_show`（553-557）觸發；README.en.md 第 54 行附近、README.md 第 81 行附近
- **類別**：資料外露（本機、同一使用者）
- **攻擊者的前提**：不需要攻擊者。只要發生 HK9、HK3 或 HK6，就會 `KEEP_WORK=true`。
- **資料流**：`git diff --full-index` 寫成 `before.diff`／`after.diff`，裡面有被刪除檔案的舊內容（`-` 行）和連結目標；`*.index` 有已 stage 的所有 entry 與 blob id；`*.untracked` 是未追蹤檔案清單。這些都留在 `wxl-pre-commit.XXXXXX/`。
- **影響**：
  - README 只說資料夾裡有「你其他沒 stage 的檔案的複本」，HK9 也說「a link or a deletion」不在 copies 裡。老師可能以為刪除的內容已經不在。
  - 資料夾權限是 0700，只有同一使用者讀得到。
  - stash 主旨含識別碼，等於把資料夾名稱記錄在 refs/stash 裡（本身無害）。
- **建議修法**：HK9 不需要時，在保留資料夾之前刪掉 `before.*`／`after.*`；或在 README 說明資料夾還包含差異和清單。
- **嚴重度**：低（upstream 排除「磁碟上的敏感資料」，這裡照指示仍列出）
- **把握**：0.3

### C6. N50 的拒絕排在 stash 之後，index 裡的連結已經被放進工作目錄
- **檔案:行**：`scripts/pre-commit.sh:187-192`（觸發，只決定繼續）、`822-884`（stash）、`911` 對應 `scripts/generate-redirects.ts:123-128`（拒絕）
- **類別**：先動手後檢查／資料遺失（TB1）
- **攻擊者的前提**：
  - index 裡 `platform/<L>/challenge` 或 `platform/<L>` 是連結（來自 PR 的 patch 被 stage，或 `merge --no-commit`），而工作目錄同一處是真的資料夾，裡面有被 ignore 的檔案，或有未追蹤的變更。
- **資料流**：bash 在第 187 行就已經從 `links_above` 知道有連結，卻只拿來決定繼續。接著 `git stash push --keep-index` 把連結 checkout 到工作目錄，取代原來的資料夾；被 ignore 的檔案不在 stash 裡。然後 validation（`challenge-lint-staged.ts`）照常執行，最後 `--staged` 才以 PL-E07 拒絕。
- **影響**：資料夾裡被 ignore 的檔案可能遺失（TB1 已以「inferred」接受 `platform/public` 以外的這種情況）。validation 也在連結已經存在時執行。如果 bash 在 stash 之前就拒絕，和 `look_at_index` 一樣，就能避免。
- **證據**：第 190-192 行只設 `above=true`；PL-E07 只在第 911 行的生成器裡拋出。
- **建議修法**：在 `look_at_index` 那一段（311 行附近），對 `links_above` 裡 mode 120000、而且路徑屬於 `TREES` 上層的條目直接拒絕，什麼都不改動。
- **嚴重度**：低～中
- **把握**：0.3

### C7. gitlink（submodule，mode 160000）放在題目上層資料夾時，N50 的檢查抓不到
- **檔案:行**：`scripts/pre-commit.sh:148`、`190`；`scripts/generate-redirects.ts:126-128`（`indexLinks` 只看 120000）
- **類別**：檢查繞過
- **攻擊者的前提**：PR 在 `platform/challenge` 或 `platform/<L>/challenge` 放一個 submodule。
- **資料流**：submodule 在 index 裡只有一個 160000 entry，底下沒有任何題目檔案。這正是 N50 描述的盲點（「holds none of their files there, so nothing below would see it」），但 `' 120000 '` 的比對和 `indexLinks` 都不涵蓋。
- **影響**：
  - 會 checkout submodule 的部署環境（例如 Cloudflare Pages 會遞迴 clone），可能建置出 hook 從沒驗證過的題目內容。
  - `checkSourceLayout` 走的是真實資料夾，submodule 目錄不是連結，所以不會擋。
- **建議修法**：比對同時涵蓋 `160000`，或在 `--staged` 把上層的 gitlink 也當成 PL-E07（或另立錯誤）。
- **嚴重度**：低
- **把握**：0.25（這是新檢查的缺口，不是新引入的弱點）

### C8. `links_above` 的觸發比對不看欄位，檔名或一般檔案都能讓 hook 繼續往下跑
- **檔案:行**：`scripts/pre-commit.sh:148`、`190`
- **類別**：解析 git `--raw` 輸出
- **攻擊者的前提**：
  - 在 `platform/` 正下方新增一個名稱含 ` 120000 ` 的一般檔案（空白不會被 git C-quote），或在 `platform/<L>/challenge`、`platform/<L>` 的位置放一般檔案（`T` 或 `A`）。
- **資料流**：
  - 第 148 行在整段輸出（含路徑）裡找 ` 120000 `，所以檔名本身就能觸發。
  - 第 190 行只比對 tab 加路徑，不檢查新 mode 是不是 120000。
- **影響**：
  - 原本是「plain git command」的 commit 改成啟動 Node（repository 自己的 `scripts/generate-redirects.ts`），之後正常結束。
  - 反方向（藏住連結）做不到：tab、換行、引號、控制字元都會被 git C-quote 成 `"…"`，無法偽造一行。
  - 安全影響趨近於零。
- **建議修法**：改用 `-z`，逐筆解析 `:<old> <new> … <status>\0<path>\0`，同時要求新 mode 是 120000，而且路徑完全相符。
- **嚴重度**：資訊級
- **把握**：0.6（行為確定）／安全影響 0.05

### C9. HK9 叫老師用 `git show` 檢視可能由攻擊者做的 commit，主旨、本文與 diff 原樣印到終端機
- **檔案:行**：`scripts/pre-commit.sh:567`；`README.en.md:163` 起的第 2 步、`README.md:163` 起的第 2 步
- **類別**：終端機跳脫（TB2）
- **攻擊者的前提**：同 C1，有主旨相符的 dangling commit。
- **資料流**：攻擊者的 commit 主旨、本文與檔案內容 → `git show` → 終端機。git 的 log/show 輸出不會把 commit 內容的控制字元換掉。
- **影響**：ESC 序列可以改寫終端機畫面，例如偽造日期或內容，誤導 C1 的判斷。TB2 已接受「programs outside the list」，但這裡是 hook 主動要老師去跑。
- **建議修法**：搭配 C1 印出精確的識別碼，讓老師不必用 `git show` 判斷。或改建議 `git log --format=%H%x09%ci -1` 這類不印攻擊者文字的格式。
- **嚴重度**：低
- **把握**：0.2

### C10. `finish` 在忽略訊號的狀態下執行完整的 `git diff`，可能觸發 clean filter
- **檔案:行**：`scripts/pre-commit.sh:647`、`659`、`459` 對應 `449`
- **類別**：可用性（upstream 排除 DoS，照指示仍列出）
- **攻擊者的前提**：攻擊者的 `.gitattributes` 把 `platform/` 底下的大量檔案指給老師設定裡已有的 filter（例如 git-lfs），或指向會卡住的 filter。
- **資料流**：訊號中斷後進入 `finish`，`TAKEN` 是空的 → `judge_taken` → `record after` → `git diff` 對整個 `platform/` 執行 clean filter，這時 INT、TERM、HUP、QUIT 都被忽略。
- **影響**：hook 無法用 Ctrl-C 中斷。原本 `finish` 也會跑 restore（會觸發 smudge），所以屬於擴大既有的面。
- **嚴重度**：低
- **把握**：0.2

### C11. 「是不是自己的 entry」只靠 6 碼識別碼、HEAD 與 parent 數；`cat-file` 會剝開 tag、套用 replace ref
- **檔案:行**：`scripts/pre-commit.sh:352`、`423-442`
- **類別**：識別偽造
- **攻擊者的前提**：
  - 能在 push 期間寫入老師的 `refs/stash`（同一使用者的程式），或能寫 `.git/refs/replace/`。
  - 在 Linux 共用的 `/tmp`，其他使用者看得到 `wxl-pre-commit.XXXXXX` 這個名稱（等於看得到識別碼），但寫不了老師的 `.git`。
- **影響**：偽造成功時，hook 會套用並 drop 別人的 entry。repository 內容型的攻擊者做不到，所需權限已經等同於能做任何事。
- **證據**：識別碼來自 mktemp，是 `[A-Za-z0-9]{6}`；`git cat-file commit` 會照 replace ref 讀取，`refs/stash` 指向 tag 時也會剝到 commit。
- **嚴重度**：極低
- **把握**：0.1

---

## 看過但沒有找到問題的面向
- **`own_entry` 的解析**
  - header 的接續行以空白開頭，不會被當成 `parent ` 行或空行。
  - 只看 message 的第一行；parent 順序要求第一個是 HEAD；至少兩個 parent 才算。
  - `$1` 一律來自 `rev-parse --verify` 的十六進位 id，沒有 option injection。
  - `case` 的 `$STASH_SUBJECT` 有引號，不會被當成 glob；識別碼只有英數字。
  - 分支名稱不能含換行或控制字元，偽造不了主旨的字尾；分支名稱含 shell 字元的情況已有測試（B3）。
  - here-string 寫入失敗時回傳 1，走 judge，方向是保守的。
- **`links_above` 的 quoting**：tab、換行、引號、控制字元都會被 git C-quote，無法偽造 raw 的一行；即使偽造，也只會讓 hook 多跑，不會藏住連結。`--no-renames` 加上 `AT` 涵蓋新增和型別改變。
- **`record`**：用了 `--no-ext-diff --no-textconv`，攻擊者的 `.gitattributes` 無法藉此啟動 external diff 或 textconv；`cmp` 有 `--`；路徑一律以 `platform/` 開頭。
- **`say_taken` 的輸出**：只含常數和 `$SHOWN`。`$SHOWN` 先走 `--plain-form` 跳脫，失敗時改用 `LC_ALL=C` 的 `printf %q`（只有 ASCII）。沒有印出任何攻擊者控制的檔名。
- **`--plain-form`**：
  - `TextDecoder` 設 `fatal: true`，全部解碼完才印，不是 UTF-8 就整筆失敗、什麼都不印，不會出現指向別處的 U+FFFD。
  - `ignoreBOM: true` 保留 BOM，不會悄悄吃掉。
  - 失敗時 stderr 被 `2>/dev/null` 吞掉，接著由 bash fallback 接手。
- **`--staged` 的新區塊**：
  - 只比對固定路徑（`platform/challenge` 加上 LOCALES），用 Set 去重，多個 stage 也只列一次。
  - `linkedPathsError` 只印固定名稱，經過 `pathList` 跳脫。
  - 在讀任何題目內容之前就拋出。
- **`restore_entry`**：`done < … || return 1`，清單不見時保留 entry，是 fail-closed，方向正確。
- **主流程**：外人放在 refs/stash 最上面的 entry 不再被當成 hook 自己的（比 base 安全）；`TAKEN` 判斷過一次就不再改，之後別人新增的 entry 也不會被拿走。
- **`.vitepress/source-layout.ts`**：只是抽出函式，排序和輸出不變。
- **README 的指令**：`git fsck --no-reflogs` 本身是唯讀的（相關風險見 C1、C9）。

## 排除與限制
- 依賴套件掃描、rate limiting 與一般強化沒有展開。DoS 類（C3、C10）照指示列出，但 upstream 原則上會排除。
- 測試檔（`tests/__helpers__/preCommitRepo.ts`、`tests/pre-commit-sh.test.ts`、`tests/unit/site/redirects.test.ts`）是 upstream 的硬性排除，沒列入候選。
- 沒有實際執行任何重現。git 行為（例如 `vreportf` 把控制字元換成 `?`、`git diff` 對 safecrlf 只警告不中止、`stash apply` 要求 stash-like commit）都是憑對 git 的認識推論，請獨立審查者確認。
- 這份報告不代表整個專案是安全的。