> 串連分析第二步：獨立過濾。另一位 `harness-reviewer` 的原文，2026-12-31，逐字保存；唯一的改動是把本機的 checkout 路徑換掉。

# Epic 0012 收尾：漏洞串連分析，第二步（獨立過濾 CH-1～CH-12）

## 範圍與做法

- 過濾對象：`.proj.specs/0012-links-names-and-consent/review/chain-candidates.md`。
- 判準：`docs/agents/review.md:83-96`；`traceability.md:464-473`（TB1～TB6）；0011 的 `chain-analysis.md:25-27`（使用者裁定）。
- 只讀檔，沒有執行任何指令，也沒有重現任何一條鏈。「讀到」表示我打開檔案確認過內容。「推論」是我對 git、bash、GitHub Actions 行為的理解，沒有實測。HEAD 依 parent 的核對結果。
- 另外讀了 `scripts/pre-commit.sh`（340-1000）、`README.md:159-176`、`README.en.md:164`、`ask-git.ts`、`challenge-utils.ts`、`challenge-keygen.ts`、`challenge-validate.ts`、`generate-redirects.ts`、`challenge-verify*.ts`、`create-challenge.ts`、`create-translation.ts`、`layout-error.ts`、`fork-init.ts`、`shortLink.ts`、`deploy.yml.template`、`.github/workflows/quality-gates.yml`、`package.json`，以及 `security-T-0100.md`、`security-T-0100-raw.md`、`candidate-tickets.md` 與三份 skill。

## 總結表

| 鏈 | 判定 | 跨越 TB1～TB5？ | 這個 epic 新增或變嚴重 | 嚴重度 | 信心 |
|---|---|---|---|---|---|
| CH-1 | 在條件下成立 | **是，TB1**。兩條裁定都沒有涵蓋，也不在 TB1 的「不保護」欄 | 是（HK9＋README，T-0100） | 後果高、可能性很低，整體低～中 | 機制 0.5；被利用 0.02 |
| CH-2 | 在條件下成立 | 字面上是 TB5，但在 TB5「不保護」欄，也在裁定 2 內：不算 | 否（建議是 git 自己的） | 低 | 0.1 |
| CH-3 | 未證（全是推論） | TB5，已明文接受：不算 | 部分 | 低 | 0.05 |
| CH-4 | 在條件下成立 | 字面上是 TB1，但裁定 1 與 TB1「不保護」欄都涵蓋：不算 | 否 | 中後果、低可能性 | 機制 0.8；被利用 0.05 |
| CH-5 | 甲成立（已接受）；乙在條件下成立；丙成立但無害 | 否。甲在 TB1「不保護」欄；乙、丙是同一個使用者的並行，不是信任邊界 | 部分（D28 讓丙變好） | 低 | 0.6 |
| CH-6 | 成立（M3 實測） | 否 | 否 | 低 | 0.3 |
| CH-7 | 在條件下成立 | 否 | 是，但是改善之後的殘留 | 低 | 0.25 |
| CH-8 | 成立（C-01，M7） | 否 | 否 | 中（可用性） | 0.5 |
| CH-9 | 成立（M1） | 否 | 否 | 低 | 0.4 |
| CH-10 | 成立（TB1 有實測） | TB1，已接受：不算 | 否 | 低 | 0.3 |
| CH-11 | 成立（讀碼） | TB3，已接受：不算 | 是（標記是新的） | 低 | 0.15 |
| CH-12 | 在條件下成立（TOCTOU） | TB1，已接受：不算 | 部分 | 低 | 0.05 |

---

## CH-1（逐環檢查）

**引用的位置都對。**
- `say_taken` 在 `scripts/pre-commit.sh:626-633`。只有 `[ -d "$WORK/raw" ]` 時才呼叫 `keep_and_show raw`，印出資料夾（:628-631）。否則字尾是 " The hook has no copies of them."（:627）。
- `raw` 在 :892-898 建立，只對一般檔案建立（`mkdir` 在 :894）。
- `KEEP_WORK` 不是 true 時刪除資料夾（:778）。
- README 的步驟在 `README.md:162-167`。

**原文漏看、需要更正的地方：**

1. **hook 其實隨時都知道識別碼，只是從來不印。**
   - `STASH_SUBJECT="${WORK##*.} $STASH_WORDS"`（:367）與 `HEAD_ID`（:922）在 HK9 時都已經有值。
   - HK9 只印 `"$STASH_WORDS"`（:632）。
   - 印出資料夾時，那六個字元也只是**附帶出現在資料夾名稱裡**。
   - 「怎麼用資料夾名稱比對主旨」只寫在 `README.md:164` 與 `README.en.md:164`，HK9 本身沒有這句。
   - 所以前提「沒有一般檔案可以複製」不是必要條件：只讀 HK9 不讀 README 的人（尤其是 agent），即使資料夾印出來，也一樣沒有比對規則。
2. **「`git status` 會顯示 `scripts/` 被改」打不斷這條鏈。**
   - 偽造的 commit 可以只改 `platform/` 底下的說明頁，例如插入 `{{ }}` 運算式。TB1 明文寫說明頁的 `{{ }}` 在建置時於 Node 執行，而且 `challenge:validate` 會讓它通過（`traceability.md:468`）。
   - 這樣差異的範圍和真的 hook entry 一模一樣，下一次 `pnpm dev` 或 `pnpm build` 就執行。
   - 如果改的是 `scripts/pre-commit.sh`，下一次 `git commit` 就直接執行，因為 hook 是 `bash scripts/pre-commit.sh`（`package.json:43`、`:46`，simple-git-hooks 從工作目錄執行）。這比原文寫的「下一次 `pnpm`」更快。
3. **日期這個斷點比原文寫的弱。**
   - 攻擊者可以把 committer date 設在未來。
   - 「挑最新的那一筆」是人和 agent 都很自然的做法，未來的日期正好勝出。
   - `README.md:167` 也說，hook 無法確認時也會印 HK9，例如 `git commit -a` 執行到一半被中斷。那時根本沒有真的 entry，fsck 列出的候選全都是錯的，偽造的可能是唯一一個日期「很新」的。
4. **ESC 偽造畫面（原文步驟 5）要打折扣。**
   - `git show` 預設經過 pager。git 沒設 `LESS` 時會用 `FRX`，`-R` 只原樣輸出顏色序列，移動游標、清除畫面的序列會顯示成 `^[`（推論）。
   - 沒有 tty 時（agent 執行）沒有 pager，但那時的風險是 commit 本文裡的文字被 agent 當成指示（TB3 類），不是畫面偽造。
   - T-0100 C9 已經依 TB2「清單以外的程式」接受（`security-T-0100.md:17`）。

**git 行為（推論，沒有實測）：**
- `git fsck --no-reflogs` 預設只列 dangling 的物件：任何 ref 都到不了，也沒有其他不可達物件指向它。所以偽造的 commit 必須是那個 PR 版本的 tip。攻擊者可以先讓老師 fetch 帶偽造 tip 的版本，再 force-push 一個乾淨的版本；老師本機的舊 tip 就變成 dangling。
- 同一個 repository 的 PR 經 `gh pr checkout` 時可能留下 remote-tracking ref，那時 commit 仍然可達，不會被列出。
- `git stash apply <id>` 只要求 `<id>^1`、`<id>^2` 存在（stash-like）。它把 `^1..<id>` 的差異三方合併進工作目錄，路徑不限 `platform/`。
- 沒有被參照的物件經 gc 約兩週後清掉，所以攻擊窗口大約是 fetch 之後兩週。

**哪一步擋得住：**
- `README.md:164` 第 2 步，**只有在印出備份資料夾、而且讀者照 README 比對六個字元時**擋得住。攻擊者猜不到 mktemp 的隨機字尾。
- 其他「不確定就不要套用」都要靠人的判斷，攻擊者能影響所有判斷依據：主旨、日期、差異的範圍。

**兩條裁定都不涵蓋：**
- 裁定 1（能放連結的人已有 commit 權）：攻擊者只開了 PR，沒有被合併，也沒有 commit 權。內容是老師照 hook 的指引自己套用進來的。
- 裁定 2（印出的內容被老師貼進 shell）：老師執行的 `git stash apply <id>` 是 hook 自己（可信的文字）建議的指令，`<id>` 來自 git 的 fsck，不是工具把靶場檔案的內容印出來讓人貼。只有「被 `git show` 印出的主旨誤導」這一環接近裁定 2 的精神，而那一環 T-0100 C9 已依 TB2 接受。
- **agent 版本**：agent 代老師 commit 時收到 HK9，自己照 HK9 去 fsck、`git show`、`git stash apply`。這是「agent 自己組指令」，0011 的裁定明文不包括。沒有任何 skill 規定 agent 遇到 HK9 要停下交給使用者；Claude Code 的環境說明反而鼓勵用 `git stash apply <sha>`。

**前例：** T-0100 C1 判為「部分成立，低」，處置是「HK9 字樣已定稿，不改」，加上 README 的補充（`security-T-0100.md:9`）。但這個殘留**沒有**寫進 `traceability.md:468` 的 TB1「不保護」欄。

**判定**：在條件下成立。跨越 TB1：沒有 commit 權的 PR 作者，讓自己的內容進入老師的工作目錄，最後執行程式，手段是社交工程加上 hook 自己的指引。是這個 epic 新增的。後果高、可能性很低。信心：機制 0.5，被利用 0.02。

**修法很小（供開票參考）**：HK9 一律印出完整的 `STASH_SUBJECT` 與 `HEAD_ID`；README 加一條「`<id>^1` 必須等於該 HEAD，差異只能在 `platform/`」。HK9 的字樣是 Canonical string（`traceability.md:290`），所以要連 spec 一起改。

**對原文實測腳本的更正**：第 82 行 `sed "s/[0-9a-f]\{40\}\tpackage.json/…"` 在 macOS 的 BSD sed 裡，`\t` 不是 tab，`mktree` 很可能收到原本的樹。建議改用 `GIT_INDEX_FILE` 搭配 `git update-index --cacheinfo`（推論）。

## CH-4

**讀到的：**
- `scanSrcDirectory` 用 `statSync` 跟著連結走（`challenge-utils.ts:77-78`、`:95-101`）。
- keygen 用 `readFileSync` 讀出打包（`challenge-keygen.ts:691-697`）。
- 金鑰經 XOR 編碼放在模組裡（`:764`）。
- N49 只管 `app` 與 `flag`（`challenge-utils.ts:179-243`）。
- 部署 workflow 不驗證，直接建置（`deploy.yml.template:100-103`）。

以上都對。

**更正：**
- `challenge-validate.ts:336-341` 是「宣告所在的資料夾是連結」那一條檢查，不是 `src/` 裡的連結。`src/` 的連結在 `:218`（`scanSourceFiles`）與 `:522`（`gitCheck([...folderLinks, ...source.links], …)`）。
- `actions/checkout` v6 據我所知把憑證寫在 `.git/config` 以外的檔案，再用 include 引入，所以「`.git/config` 含 token」可能不成立（推論，信心 0.6）。而且這個 workflow 是 `contents: read`，token 在 job 結束時失效。
- 原文漏掉的斷點：上游與靶場的 `quality-gates.yml` 在 `pull_request` 時會跑 `pnpm challenge:validate`（`:8-9`、`:117`）。D7 讓夾帶 `src/` 連結的 PR 在 CI 變紅，這是**這個 epic 新增的斷點**。create-wxl 建的靶場有沒有這個 workflow，我只看到 `fork-init.ts:692-705` 會改寫它的 badge，推論靶場會保留它。
- 原文說「GitHub Pages 只在 `v*` tag 時部署」能打斷這條鏈，這只對 GitHub Pages 成立。Cloudflare Pages 的 Git 建置是 push 就建。

**為什麼不跨越**：能讓 PR 被合併的人，同一個 PR 就能在說明頁放 `{{ }}`，在建置時讀任何檔案並寫進公開的 HTML。權力相同，裁定 1 直接涵蓋，TB1「不保護」欄也明文寫了「D7 makes a check fail; it does not keep a linked file from being packed」。

**判定**：在條件下成立，不跨越，不是新增。中後果、低可能性。信心：機制 0.8，被利用 0.05。

## CH-5

讀到的：`drop_entry` 在 `:522-536`，`rev-parse` 確認在 :529、`drop` 在 :530。`own_entry` 在 :479-491，`judge_taken` 在 :517，HK9 的路徑在 :930-948，HK8 在 :538-540。

- **甲**：成立，但 `traceability.md:468` 的 TB1「不保護」欄**明文寫了**：「a stash entry of someone else's, made in the instant between … `git stash drop` … Someone else's entry can thus be lost without a word; worktrees share `refs/stash`」。**更正**：原文說這越過「spec 沒命名的邊界」，對甲不對，它是已接受的殘留。
- **丙**：成立，但結果無害。別人的 entry 在上面時，`own_entry` 不認它，於是 `judge_taken` 判 yes，印出 HK9。hook 的 entry 還在 `stash@{1}`，README 第 1 步先查 `git stash list` 就找得到。有一般檔案時會印出資料夾，可以比對六個字元。比 T-0100 之前（拿別人的 entry 來還原）好。
- **乙**：在條件下成立。另一處在 push 到 drop 之間執行不帶 id 的 `git stash pop`。hook 用 id 還原（:404），commit 物件還在，所以還原成功；接著 HK8。另一個 worktree 拿到老師的修改。沒有資料遺失，也沒有攻擊者。窗口是驗證加上產生 `_redirects` 的時間，大約數秒。
- **跨越**：沒有。乙、丙是同一個使用者（或替他做事的 agent）的並行操作，我不認為這構成信任邊界，充其量是穩健性問題。
- **判定**：低，信心 0.6（機制）。是否把「session 之間」寫進 spec，可以讓使用者順便決定，不影響結案。

## 其他各條（簡短）

- **CH-2**：
  - `ask-git.ts:171`（關掉 fsmonitor）、`:254`（只有根目錄沒有 `.git` 時才設 `foreign`）、`:305-309`、`challenge-validate.ts:287-290`、`wxl-create/SKILL.md:108`、`wxl-verify/SKILL.md:83` 都對。
  - TB5「不保護」欄明文寫了「GI2 and GI4 print git's text」，裁定 2 也涵蓋。
  - 不成立為跨越。
- **CH-3**：
  - `ask-git.ts:169` 確實沒有設 `GIT_NO_LAZY_FETCH`。
  - 「`check-ignore` 為 skip-worktree 的 ignore 檔 lazy fetch」「file 傳輸會用 `uploadpack`」都是推論；`protocol.file.allow` 會不會擋，我無法確認。
  - **更正**：`GIT_NO_LAZY_FETCH` 在現在的 `candidate-tickets.md:122`，列在「三、不做」，不是原文寫的「候選票裡已經有（:17）」。原作者引用的行號應該是 `ab336fd` 的舊版。而且這份檔案在 spec 的根目錄，不在 `review/` 底下。
- **CH-6**：
  - :957-968 對。`candidate-tickets.md:47`（C-06）寫 M3 實測過。
  - 要同一個使用者的行程在極窄的窗口裡刪掉 0700 資料夾裡的檔案。沒有攻擊者，不跨越。
  - 更正：引用的 `candidate-tickets.md:36` 應該是 `:47`。
- **CH-7**：
  - :628-630、:607-611、`README.md:163-165` 對。
  - macOS 清理 `/var/folders/*/T`、gc 的兩週都是推論。
  - 是改善之後的殘留，不跨越。
- **CH-8**：
  - `wxl-fork-init/SKILL.md:47`、`:52`、`:162`、`:240` 對。
  - **漏看的斷點**：`.vitepress/challenge/shortLink.ts:30-31` 的註解寫著「For a GitHub Pages project site it ends in `/<repo>`」，手動改 `SITE_ORIGIN` 的人改的正好是註解下面那一行。
  - 引用的行號：原文 28-32 是註解，常數在 :40。
  - 不跨越；就是候選票 C-01。
- **CH-9**：
  - `fork-init.ts:440-448` 對：只在同一次執行裡擋。
  - A8 的警告在 :1849-1860，A11 在 :1868-1879；原文的 1872-1877 大致對。
  - M1 實測過（`candidate-tickets.md:36`、`:133`）。不跨越。
- **CH-10**：
  - `challenge-keygen.ts:660-665` 對，`isOutputStale` 只比 mtime（:278-289），`.gitignore:76` 也對。
  - TB1 已明文接受。不跨越。
- **CH-11**：
  - `challenge-verify.ts:531-534`、`:570-584`、`:594` 對：JSON 裡的 reason 沒有轉送標記。
  - 「wxl-crosscheck 建議加 `--json`」我沒有查證：搜尋結果太大，沒有逐檔看。
  - TB3 已接受。不跨越。
- **CH-12**：
  - `wxl-fork-init/SKILL.md:120`、`:122`、`:146`、`wxl-verify/SKILL.md:86`、`challenge-validate.ts:243-247` 對。
  - 補充：`:122` 的 `ls -ld` 只在**打開**檔案之前做，寫入之前不做。不過寫入之前已經存在的連結會被 L1 點名，所以只剩 TOCTOU，TB1 已接受。

## 抽查「試過而不成鏈」表（12 列）

| 列 | 結果 |
|---|---|
| 反斜線＋任何東西 | 斷點成立：`generate-redirects.ts:294-303`（文法）、`:360`、`indexTrees` 在 :519-528；`--staged` 的 `includeSlug` 用 index 的 slug（:754） |
| 偽造 `isOwnText` | 斷點成立：產品程式只有 `layout-error.ts:17-19`（getter）與 `:107`（`defineProperty`）會設它，`fork-init.ts:154` 只讀；用 `Object.assign` 設它的只在測試裡 |
| 跳脫副本不一致 | 斷點成立：`layout-error.ts:28`、`fork-init.ts:118`、`create-wxl/src/text.mjs:9` 三處字面相同 |
| 自己的訊息夾帶沒跳脫的值 | 抽查的 `create-challenge.ts:130-147`、`create-translation.ts:54-61` 成立。`:54` 與 `generate-redirects.ts:299` 原樣放入名稱，但只在保留名稱時，那是常數 |
| L4 的 JSON 被冒充 | 斷點成立：最後一行是 blind 自己寫的（`challenge-verify-blind.ts:371-373`），狀態由結束碼決定（`challenge-verify.ts:469-470`） |
| 先在本機驗證 PR | 斷點成立（`challenge-verify.ts:369-377`）。**補充**：只要在 checkout 的 PR 分支上 `git commit`，就會執行 PR 的 `scripts/pre-commit.sh`（`package.json:46`）。既有的，不是這個 epic 新增 |
| `.gitignore` 是連結 | 斷點成立：`ask-git.ts:280-286`、`wxl-create/SKILL.md:110`；「git 2.32 起不跟著連結讀」是推論，信心 0.8 |
| Windows 範圍內的 `git.exe` | 對 `askGit` 成立（`ask-git.ts:87-97`）；其他裸名呼叫在 TB1「不保護」欄 |
| `create-challenge.ts:492` | 斷點成立：`:128-135` 先檢查文法，`:491` 有註解 |
| keygen 的 TOCTOU | `challenge-keygen.ts:653` 對 `:807-809`，屬實；TB1 已接受 |
| `$WORK/expected` 被換掉 | 成立：`mktemp -d`（`pre-commit.sh:357`）建的是 0700 |
| `tmp/wxl-verify` 是連結 | 位置對（`challenge-verify-blind.ts:253`）；候選票 C-22 已記錄 |

## 原作者漏掉的組合

- **N-1（CH-1 的變體，把它變嚴重）**：偽造的 stash commit 只改 `platform/` 底下的說明頁，加入 `{{ }}`。差異範圍和真的 entry 相同，打掉「`git status` 會顯示 `scripts/`」這個斷點。下一次 `pnpm dev` 或 `pnpm build` 就執行（TB1 實測過說明頁的 `{{ }}` 會執行）。改 `scripts/pre-commit.sh` 時，下一次 `git commit` 就執行。
- **N-2（CH-1 的 agent 版本）**：agent 代老師 commit，收到 HK9 之後自己完成 fsck、`git show`、`git stash apply`。沒有 tty 時，`git show` 把攻擊者的 commit 本文原樣交給 agent，同時構成 TB3 類的文字注入。不在 0011 的裁定裡，也沒有 skill 規定要停下。
- **N-3（CH-1 搭配 HK9 的誤報）**：`README.md:167` 的情況，例如 `git commit -a` 中斷。那時根本沒有真的 entry，日期設在未來的偽造 commit 是「最新的」候選。
- **N-4（補充「先在本機驗證 PR」那一列）**：在 PR 分支上 commit 就會執行 PR 的 hook。既有，不跨越新邊界；權力相同。
- 除此之外，我沒有找到其他跨越 TB1～TB5 的新組合。

## 沒有涵蓋

- 沒有執行任何指令。git 的 fsck、stash apply、gc、lazy fetch，bash 3.2，`actions/checkout` v6 的憑證存放位置，less 的 `-R`，都是推論。
- create-wxl 封存檔裡有沒有 `quality-gates.yml`，沒有直接確認。
- wxl-crosscheck 的 `--json` 用法沒有逐檔看。

## 總結論

**CH-1（含 N-1、N-2、N-3）是唯一一條跨越 TB1 的鏈：0011 的兩條使用者裁定都沒有涵蓋，TB1 的「不保護」欄也沒有列。** 依 `docs/agents/review.md:95-96`，除非使用者裁定它不算，否則要在 epic 宣告完成之前開票（修法很小：HK9 印出完整的主旨識別碼與 `HEAD_ID`，README 補上第一個 parent 與 `platform/` 範圍的檢查）。

**需要使用者裁定的有三件：**
1. 「fetch 過、但沒有合併的 PR」算不算裁定 1 的「已有 commit 權」。
2. 「照 hook 自己的指引，套用攻擊者能影響的候選」算不算裁定 2 的範圍。
3. agent 代為處理 HK9 的版本（N-2），這一件依 0011 的前例明確不在裁定內。

T-0100 C1 曾經判為「部分成立，低」，README 也補過，可以作為「已接受」的依據，但要由使用者確認，並補寫進 TB1。

**其餘各條**：CH-4、CH-10、CH-12 由 TB1「不保護」欄或裁定 1 涵蓋；CH-2、CH-3 由 TB5 涵蓋；CH-11 由 TB3 涵蓋；CH-5 甲在 TB1 已接受，乙、丙不是信任邊界；CH-6～CH-9 沒有攻擊者，也沒有跨越。這幾條都不必在結案前開票，各自對應的候選票照常處理。
