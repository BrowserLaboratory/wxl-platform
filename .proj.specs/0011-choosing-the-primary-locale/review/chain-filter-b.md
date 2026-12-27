# epic 0011 close-out 串連分析：獨立誤報過濾（候選 B，CB-1～CB-11）

日期：2026-12-28。Checkout：`.claude/worktrees/epic-0011-closeout-17e72d`，commit `5ed433ca78e3f8028be38a5e41d60a918bc90cc1`。全程唯讀：沒有執行任何程式，也沒有跑 Git。下文的「已開讀」是我親自打開過的 `檔案:行號`。「parent 實測」引自 parent 在拋棄式 clone 的執行結果，只當作機制層面的事實。

判準採 0010 的標準（`.proj.specs/0010-primary-locale-layout/review/chain-analysis.md:46`）：沒有該權限的人，在邊界另一側取得效果；spec 已列在「does not protect」或明文記為殘留的效果不算跨越。效果若越過一條真實存在、但 spec 沒有具名的邊界，另外標出「跨越一條 spec 沒有具名的邊界」。

---

## CB-1：未公開題目的名稱經由完整模式的 `_redirects` 外流

逐環檢查：
1. **成立。** 新增的兩個寫入者都走完整模式：
   - `scripts/create-translation.ts:209-210` 呼叫 `writeRedirects(root)`，`scripts/generate-redirects.ts:461-467` 不帶 `includeSlug`。
   - `scripts/fork-init.ts:1713-1715` 經 `redirectsFor` 走到 `generate-redirects.ts:409-412`，以 `{}` 呼叫 `generateFor`。
   - `includeSlug` 預設全收（`:317`）。宣告從磁碟讀（`scripts/challenge-numbers.ts:93-99`），說明頁也從磁碟讀（`generate-redirects.ts:266-279`）。
2. **不成立。** 候選說 `create:translation` 不需要 `pnpm install`，這不對。它 import 的 `challenge-validate.ts:21` 與 `challenge-numbers.ts:15` 都要 `yaml`，而 `yaml` 是 devDependency（`package.json:85`）。沒有 `node_modules`，指令在 import 時就失敗。`fork:init` 用 `tsx`（`package.json:37`），同樣要先安裝。`pnpm install` 會跑 `prepare` 安裝 hook（`package.json:43`）。所以「新機器沒跑 install，所以沒有 hook」這一環斷了。剩下的 hook 缺席情境是 `git commit --no-verify`、`pnpm install --ignore-scripts`、改過 `core.hooksPath`，或略過 hook 的 GUI 用戶端。
3. **在條件下成立。** 有 hook 時，`scripts/pre-commit.sh:605-609` 會以 `--staged` 依 index 重新產生並 stage，草稿被濾掉（`generate-redirects.ts:679-695`）。
4. **在條件下成立。** 只有 repository 是公開的，commit 進去的檔案才外流。但 CI 會抓到：`tests/unit/site/redirects-generated.test.ts:1020-1086` 比對 commit 的 `_redirects` 與依 index 產生的結果。CI 在 push 時也會跑（`quality-gates.yml:10`），所以這個 commit 一定變紅。部署端若跑 `pnpm build`（`package.json:30`），會依 checkout 重新產生，部署出去的檔案是乾淨的。

- **跨越？** 不跨越。沒有攻擊者，是老師自己略過 hook，把自己的草稿名稱 commit 出去。效果和老師自己 commit 草稿資料夾相同。0010 PC-3 已判定 hook 缺席時失去的不是安全保護。
- **新增或既有：** 既有。`create:challenge`、`redirects:generate`、`pnpm dev` 與 `pnpm build` 本來就是完整模式（T85-C5 判為既有）。0011 只多了兩個會寫這個檔的指令。
- **權限與 CI：** 不需要權限；CI 會在同一個 commit 變紅。
- **判定：** 成立但不跨越（條件：略過 hook，而且 repository 公開）。嚴重度：資訊。信心 0.8。
- **便宜的查證：** 在 clone 裡 `rm -rf node_modules` 後跑 `pnpm create:translation`，確認它在 import 時失敗；再放一個未追蹤的草稿，用 `--no-verify` commit，看 `_redirects` 的內容與 CI 的結果。

## CB-2：commit override 讓封存檔的 YAML warning 用跳脫序列蓋掉 CW-W04

逐環檢查：
1. **成立。** override 只檢查文法（`create-wxl/src/run.mjs:116-121`），CW-W04 在下載前印出（`:285-287`）。
2. **成立。** 只在主語系不是 zh-TW 時才走這條路（`run.mjs:326-327`）。`create-wxl/src/run-shared.mjs:185-187` 在 tmpDir 上呼叫套件裡的產生器副本。
3. **成立。** `challenge-numbers.ts:54` 用預設的 `parseYaml`。T87-C-1 實測過 warning 會原樣帶出 ESC 與 BEL。
4. **只是推論。** 是否真的能覆蓋 CW-W04 的那一行，取決於終端機；OSC 52 也一樣。
5. **成立，而且這一環讓前面幾環變得多餘。** override 指向的封存檔本來就是老師接著要 `pnpm install`、`pnpm build` 的程式碼。能讓老師用那份封存檔的人，已經有在老師機器上執行程式的能力。蓋掉一行警告，沒有讓攻擊者多得到任何能力。

- **跨越？** 不跨越。TB2 的「does not protect」寫明 override 下封存檔可能不是上游的，而且只供測試（`traceability.md:400`；`spec.en.md:166-169`）。YAML warning 原樣到終端機也記為 CT-05 類的殘留。upstream 方法論的 Precedent 3 也說，依賴控制環境變數的攻擊無效。
- **新增或既有：** override 是既有的（0005）。en 路徑在 create 時解析封存檔的 YAML，是 T-0087 新增的出口。
- **權限：** 要說服老師設定環境變數，外加一個 fork network 裡的 commit。這比 repository 寫入權低，但等同「說服老師執行一份陌生的封存檔」。
- **判定：** 成立但不跨越。嚴重度：低。信心 0.75。
- **便宜的查證：** `curl -sI https://codeload.github.com/<upstream>/tar.gz/<fork 的 sha>`，確認 codeload 能不能提供 fork 的 commit。另外用 `printf` 在目標終端機重現 warning 的那一行。

附帶：選 zh-TW 時，封存檔的 `_redirects` 原樣進第一個 commit（`run.mjs:325`）。這同樣只在 override 下才有攻擊面，判定相同。

## CB-3：被 commit 的首頁連結經 `fork:init --site-name` 變成一般檔案，通過版面檢查並發布

逐環檢查：
1. **成立。** `platform/<L>/index.md` 是連結時，`.vitepress/source-layout.ts:85-90` 把它記為 PL-E07。`writeRedirects` 先跑版面檢查（`generate-redirects.ts:463`），所以 `pnpm build` 與 CI 都會擋。
2. **成立。** 只帶 `--site-name` 時，A11 不會執行（`scripts/fork-init.ts:1713`）。A7 用 `statSync`、`readFileSync` 跟著連結讀（`:1640-1641`），而且逐一處理每個語系的首頁（`:1635`）。
3. **成立，parent 實測過。** `writeAnchorFile` 的 `renameSync(tmpPath, absPath)`（`fork-init.ts:701-702`）取代的是連結本身。外部檔案沒有被動到，靶場裡多了一份帶外部內容的一般檔案，`generate-redirects.ts` 也通過。
4. **推論。** 還要老師沒注意到 `git status` 裡的 typechange，照樣 commit 並 push。外部檔案也要剛好有 `hero:` 底下的 `  name:`（`fork-init.ts:1650-1653`），所以實際外流的幾乎只有另一份 VitePress 首頁。

- **跨越？** 效果是老師機器上、repository 以外的檔案內容進到公開網站，跨越一條 spec 沒有具名的邊界：TB3 的「links are refused」只涵蓋 `range.json`（`spec.en.md:170-171`）。但攻擊者必須有 commit 權。同樣的權力改 `package.json` 的 `build`，或改 `scripts/*.ts`，就能在老師下一次 build 時讀取任意檔案並發布，範圍更廣、不受首頁格式限制。依 0010 的 I-S6-13、BA-3、R-3（同等權力，殘留只在審查時的可見度），沒有人取得自己原本沒有的效果。
- **新增或既有：** 既有。T-0088 的 filter 在 `a6307b5` 實測，結果相同（`security-T-0088-filter.md:80-82`）。`a6307b5` 已是 T-0084～T-0087 落地之後的樹；T-0088 讓 A7 讀所有語系的首頁，epic 開始前的 A7 是否也讀 en 首頁，我無法判斷。
- **權限與 CI：** 要 commit 權，和改 scripts 相同。加入連結的那個 commit 或 PR，CI 會因 PL-E07 變紅；洗成一般檔案之後的 commit，CI 是綠的。
- **判定：** 成立但不跨越 spec 具名的邊界；跨越一條 spec 沒有具名的邊界，但屬同等權力。嚴重度：低。信心 0.7。
- **便宜的查證：** 在 Linux clone 對「只加入連結」的 commit 跑 `pnpm build`，確認 CI 的 PL-E07 確實出現。

## CB-4：被 commit 的 `_redirects` 連結讓 pre-commit hook 覆寫靶場外的檔案

逐環檢查：
1. **成立。** D24 讓其他寫入者拒絕寫入（`generate-redirects.ts:394-402`、`:461-467`；`fork-init.ts:1715` 經 `redirectsFor`）。
2. **成立。** stage 了題目樹、`_redirects` 或 `range.json` 就會觸發 hook（`pre-commit.sh:107`、`:117-130`）。
3. **成立，parent 實測過：exit 0，外部檔案被覆寫成轉址規則。** 寫入在 `pre-commit.sh:608`（`cp "$WORK/expected" "$REDIRECTS"`）。`:609` stage 的是連結本身，連結留在 repository 裡，每次觸發都會再寫一次。`:458` 也會先經由連結讀出外部內容，但只讀到暫存資料夾，最後在 `:422` 刪掉，不外流。
- **內容能不能構成程式執行：** 每條規則都以 `/` 開頭，表頭是 `#` 行。slug 與資料夾名稱受文法限制（`generate-redirects.ts:286-287`）。就算覆寫的是可執行的 git hook，被 `sh` 執行時也只會得到「`/c/NNN`: not found」。我看不出能構成程式執行（推論）。實際效果是破壞完整性與可用性：例如 `.git/config` 被寫壞，git 從此無法使用；或 `~/.ssh/authorized_keys` 被覆寫。
- **懸空連結：** BSD 與 GNU `cp` 遇到懸空連結的行為不同，沒有查證。

- **跨越？** 效果是靶場內容覆寫到老師在靶場以外的檔案，跨越一條 spec 沒有具名的邊界。但 spec 明文把它記為殘留：「The pre-commit hook still writes that file through one: a residual this epic records and does not fix.」（`spec.en.md:177-179`）。0010 I-S6-20 也記錄過。攻擊者要有 commit 權，同樣的權力改 `scripts/pre-commit.sh` 就能直接執行程式。
- **新增或既有：** 既有（0010 I-S6-20）。0011 沒有讓它變糟：D24 修好了其他四個寫入者，hook 仍是例外。
- **權限與 CI：** 要 commit 權，和改 scripts 相同。CI 會變紅：Linux runner 上 `pnpm build` 被 D24 拒絕，而且 `redirects-generated.test.ts:1085` 讀懸空連結會丟錯。但 CI 不是部署或合併的強制閘門，直接 push 到 `main` 一樣會落地。
- **判定：** 成立但不跨越 spec 具名的邊界；跨越一條 spec 沒有具名的邊界，但 spec 已明文接受。在 11 條裡，這是效果最實際的一條。是否維持殘留，由使用者裁定。嚴重度：低。信心 0.85。
- **便宜的查證：** 在 macOS 與 Linux 各用指向不存在路徑的連結跑一次 `bash scripts/pre-commit.sh`，確認 BSD 的 `cp` 會不會在連結目標建立新檔。

## CB-5：`dist` slug 經連結讀到一個外部整數，進入公開的 `_redirects`

逐環檢查：
1. **成立。** 任何一段叫 `dist` 都會被版面檢查略過（`.vitepress/source-layout.ts:17`、`:87`）。
2. **成立。** `challenge-numbers.ts:87`（`existsSync`）、`:54`（`readFileSync`）與 `generate-redirects.ts:273`（`statSync`）都會跟著連結。
3. **在條件下成立。** `--staged` 的 index 名單把連結形式的 `platform/challenge/dist/challenge.yaml` 算進宣告（`generate-redirects.ts:491-492`），內容則從工作樹讀。但 hook 會先跑 `challenge-lint-staged.ts:95` 的完整驗證，外部 YAML 必須是一份完整、合法的題目宣告。只有 `number` 的檔案過不了。
4. **成立。** 編號一定是整數（`generate-redirects.ts:327`、`:357`），目標由程式組出，外流的只有一個整數。
5. **成立。** 頁面不會建置（VitePress 預設 ignore `dist`，T86-CT-dist）。

- **跨越？** 跨越一條 spec 沒有具名的邊界（老師機器上的檔案到公開網站），但只外流一個整數，而且需要 commit 權（同等權力）。traceability 已記錄 `dist` 讀穿連結這個殘留（`traceability.md:406-408`）。
- **新增或既有：** 既有：`dist` 被略過是 0010 的規則，產生器跟著連結讀也是既有的。0011 多了 `create:translation` 與 A11 兩個出口。
- **權限與 CI：** 要 commit 權加上 `git add -f`。在 Linux 上連結目標通常不存在，宣告讀不到編號，產生器失敗，CI 變紅。
- **判定：** 成立但不跨越（價值近乎零）。嚴重度：資訊。信心 0.7。
- **便宜的查證：** 在 clone 裡把指向外部合法宣告的連結 `git add -f` 進去，跑 hook，看驗證那一步是否放行。

## CB-6：fork:init 建出沒有 `upstream` 的 `range.json`，升級得到 UP-E04，陌生人再建議 `--from <commit>`

逐環檢查：
1. **成立。** 新檔只有一個 key（`fork-init.ts:1605`）。
2. **成立。** UP-E04 的條件見 `create-wxl/src/upgrade.mjs:290-292`，文字見 `messages.mjs:287-289` 與 `:499-501`。
3. **成立。** `--from <commit>` 不與 tag 比對（`upgrade.mjs:267-269`、`:277-278`）。

- 在 0011 之前，沒有 `range.json` 的 fork 本來就得到 UP-E04。0011 只是讓「有檔案但沒有 `upstream`」也得到同一個訊息，沒有新增攻擊者的能力。
- **跨越？** 不跨越。0006 B1 與 0010 BB-3 已明文接受刻意挑選的 base（TB10、TB11）。
- **新增或既有：** 觸發條件因 D14 擴大一點；能力是既有的。
- **權限：** 只要能給老師建議，是門檻最低的位置。但效果早已被接受。
- **判定：** 成立但不跨越。嚴重度：資訊。信心 0.85。
- **便宜的查證：** 不需要。

## CB-7：學生交來的資料夾，經新增的終端機出口到剪貼簿，再到老師的 shell

逐環檢查：
1. **成立。** `create-translation.ts:182` 原樣印出 `check.message`。`scripts/challenge-validate.ts:131` 原樣帶 yaml 訊息，`:141` 原樣 `join` 未知的 key。T86-SEC-1 實測含 ESC 與 BEL。
2. **成立。** `fork-init.ts:1717` 印出產生器的訊息，`challenge-numbers.ts:118` 用 `JSON.stringify`，不跳脫 C1 與 bidi（T88-SEC-5）。UTF-8 編碼的 C1，多數終端機不當成控制碼（推論）。
3. **成立**（T87-C-1）。
4. **成立。** `challenge:validate` 與 hook 的驗證行本來就印同樣的位元組。
5. **只是推論。** 要終端機允許 OSC 52 寫入：xterm、iTerm2 預設關閉，Terminal.app 不支援，部分終端機預設開啟。之後老師還要把剪貼簿貼進 shell 並執行，而且不看內容。

- **跨越？** 在現行模型下不跨越：traceability 已把它記為 CT-05 類的殘留（`traceability.md:408-409`）。但「印出的內容經剪貼簿或貼上進 shell」是否納入模型，0010 BA-1 交給使用者裁定，至今沒有結論。使用者若裁定納入，這條就構成跨越，而且攻擊者是權限比 commit 者低的學生。
- **新增或既有：** 出口是新的（T-0086、T-0087、T-0088）；位元組類別是既有的。
- **判定：** 只在條件下成立（OSC 52 加上貼上）；依現行標準不跨越，與 BA-1 併案交使用者。嚴重度：低。信心 0.5。
- **便宜的查證：** 在老師實際使用的終端機上，用 `printf '\033]52;c;ZWNobyBoaQ==\a'` 測一次 OSC 52 能不能寫入剪貼簿。

## CB-8：說明頁裡的 `<script setup>` 經 `create:translation` 複製到第二個網址

逐環檢查：
1. **成立。** 骨架逐位元組照抄（`create-translation.ts:177`、`:183`、`:201`）。
2. **成立**（`:210`）。
3. **成立。** 骨架可能沒經審閱就被 commit（T89-SEC-12）。
4. **成立，但無關。** prose audit 只在 PR 上跑（`quality-gates.yml:131`），而且它是文字品質檢查，不是 script 檢查，本來就不是這裡的防線。
5. **推論。** 第二個網址與主語系的頁面同源。原本那一頁已經能在同一個 origin 執行，讀 `challenge-tools`（`useChallengePersistence.ts:192`）。

- **跨越？** 不跨越。TB4 的「does not protect」是空的，但 TB4 寫明同一位作者的文字出現在第二個網址。0010 TB2 已接受能寫頁面的人能放 script。第二個網址沒有給攻擊者任何新能力；未經審閱就發布學生的說明頁，在 0011 之前就會在第一個網址發生。
- **新增或既有：** 第二個網址是新的（T-0086），能力是既有的。
- **判定：** 成立但不跨越。嚴重度：資訊。信心 0.8。
- **便宜的查證：** 不需要。

## CB-9：套件供應鏈

逐環檢查：
1. **成立。** `create-wxl/src/publish.mjs:119-135` 只要求 realpath 在 repository 內，不要求檔案已被 git 追蹤。
2. **成立**（T84-CT）。
3. **成立。** `create-wxl/src/run.mjs:45-49` 只核對紀錄列出的檔案，而且要求含入口。`bin/create-wxl.mjs:84-87` 在核對之前就 import engine。複本的 `yaml` 依賴沒有雜湊，屬一般的 npm 相依。

- 能在 prepack 或發布 job 期間改檔案的人，本來就能發布任何內容。
- **跨越？** 不跨越。spec 明文說紀錄只偵測損毀，不防惡意發布者（`spec.en.md:163-165`；`traceability.md:399`）。
- **新增或既有：** 產生器副本是新的（T-0084、T-0087）；這一類問題是既有的（0005、0009）。
- **判定：** 成立但不跨越。嚴重度：低。信心 0.85。
- **便宜的查證：** 不需要。

## CB-10：override 加上不分大小寫的磁碟，讓 `_Redirects` 進第一個 commit

逐環檢查：
1. **成立。** `generate-redirects.ts:398` 的 `lstat` 會命中大小寫不同的名稱。
2. **成立**（`run-shared.mjs:195-197`）。`archive-rules.mjs:109-111` 只擋兩個封存項目互撞。T87-C-7 實測過。
3. **推論。** 部署在大小寫敏感的主機時，`_redirects` 不存在。

- **跨越？** 不跨越：前提是 override（Precedent 3），效果只有可用性，而且同源。
- **新增或既有：** 新的（T-0087 的寫入），但只在 override 下出現。
- **判定：** 成立但不跨越。嚴重度：資訊。信心 0.8。
- **便宜的查證：** 不需要。

## CB-11：換主語系後 `_redirects` 過期

逐環檢查：
1. **成立。** 只有主語系是 zh-TW 時才輸出舊網址段（`generate-redirects.ts:433-434`、`:448`）。
- **過期的條件：** 必須略過 hook。只 commit `range.json` 時，hook 會觸發（`pre-commit.sh:107`），並依 index 的 `range.json` 重新產生（`generate-redirects.ts:680`、`:694`）。CI 的 `redirects-generated.test.ts:1020-1086` 會變紅；`pnpm build` 也會重新產生。
2. **推論**（0010 PC-4、OQ-037）。

- **跨越？** 不跨越：沒有攻擊者，是老師自己略過 hook；效果只有可用性，而且同源。
- **新增或既有：** fork:init 換主語系是新的（T-0088）；過期檔的情境是既有的（0010 BB-11）。
- **判定：** 不成立（不是安全串連；在略過 hook 時是可用性問題）。嚴重度：資訊。信心 0.8。
- **便宜的查證：** 在 preview 部署上，對 `/zh-TW/<資料夾>/` 跑一次 `curl -I`。

## 補充：第 4 節「dist 加連結讀取」那一列的「斷在被忽略的路徑」

依 parent 的實測，這一環只在老師不用 `git add -f` 時才斷。完整的路徑是：
1. 有 commit 權的人提交 `platform/zh-TW/challenge/dist`，讓它成為指向外部資料夾的連結，並用 `-f` 加入宣告。
2. 老師執行 `create:translation --name dist --locale en`。外部說明頁的文字被寫成一般檔案 `platform/en/challenge/dist/index.md`（`create-translation.ts:177`、`:201`）。`checkBrief`（`challenge-validate.ts:125-149`）要求外部檔案本身就是一份合法的說明頁，例如另一個靶場的考題說明頁。
3. 主語系換成 en 之後，hook 印出「If a part exists but is not staged yet, git add it」（`generate-redirects.ts:650`）。一般的 `git add` 被拒，git 提示可以用 `-f`。用 `-f` 之後 hook exit 0，外部文字進入 index。
4. 頁面不會建置，所以不會出現在網站上；但 repository 是公開的話，內容就進了公開的 git 歷史。T-0089 的 skill 會替缺說明頁的題目提議 `create:translation`，可能讓第 2 步自動發生；這屬 CB-12 的 agent 位置，我沒有展開。

- **判定：** 在條件下成立（老師或 agent 用 `-f`，而且 repository 公開）。跨越一條 spec 沒有具名的邊界（老師機器上的檔案到公開 repository），但同屬 commit 權的同等權力。traceability 只記了「讀穿」（`:406-408`），沒有記「寫成一般檔案後可能被 commit」。
- **新增或既有：** 新的：`create:translation` 是 T-0086 新增的。
- **嚴重度與信心：** 低。信心 0.65。
- **CI：** Linux runner 上連結懸空，zh-TW 那一份不算說明頁；en 的一般檔案存在，CI 可能是綠的。沒有查證。
- **便宜的查證：** 把 parent 的 clone push 到一個暫時的 repository，看 CI 會不會變紅。

---

## 總表

| 編號 | 判定 | 跨越 | 新增或既有 | 嚴重度 | 信心 | 建議 |
|---|---|---|---|---|---|---|
| CB-1 | 成立但不跨越（略過 hook、repository 公開） | 否；第 2 步不成立（要 `yaml`，也就是要先 install） | 既有，0011 多兩個寫入者 | 資訊 | 0.8 | 只記錄；可修正候選原文的第 2 步 |
| CB-2 | 成立但不跨越 | 否（TB2 已接受；環境變數可信） | override 既有，YAML 出口新 | 低 | 0.75 | 只記錄 |
| CB-3 | 成立但不跨越 spec 具名邊界 | 跨越一條 spec 沒有具名的邊界（同等權力） | 既有（`a6307b5` 實測相同） | 低 | 0.7 | 併入 T-0088 的「首頁改用 `lstat`」候選票 |
| CB-4 | 成立但不跨越 spec 具名邊界 | 跨越一條 spec 沒有具名的邊界，spec 已明文記為殘留 | 既有（0010 I-S6-20），沒有變糟 | 低 | 0.85 | 交使用者裁定是否維持殘留；最便宜的修法是在 hook 的 `:608` 前用 `[ -L ]` 拒絕 |
| CB-5 | 成立但不跨越 | 跨越一條 spec 沒有具名的邊界，只外流一個整數 | 既有，0011 多出口 | 資訊 | 0.7 | 併入 `dist` 候選票 |
| CB-6 | 成立但不跨越 | 否（0006 B1 已接受） | 觸發條件新，能力既有 | 資訊 | 0.85 | 只記錄 |
| CB-7 | 只在條件下成立 | 現行標準下否；BA-1 若被裁定納入就是跨越 | 出口新，類別既有 | 低 | 0.5 | 與 BA-1 併案交使用者 |
| CB-8 | 成立但不跨越 | 否（TB4、0010 TB2） | 網址新，能力既有 | 資訊 | 0.8 | 只記錄 |
| CB-9 | 成立但不跨越 | 否（TB1 已接受） | 副本新，類別既有 | 低 | 0.85 | 只記錄 |
| CB-10 | 成立但不跨越 | 否（override；只有可用性） | 新，限 override | 資訊 | 0.8 | 只記錄 |
| CB-11 | 不成立（不是安全串連） | 否 | 情境既有 | 資訊 | 0.8 | 只記錄 |
| 第 4 節 dist 列 | 在條件下成立（`git add -f`、repository 公開） | 跨越一條 spec 沒有具名的邊界（同等權力） | 新（T-0086） | 低 | 0.65 | 修正第 4 節的「斷在哪一步」；traceability 的殘留說明可補「寫成一般檔案」；併入 `dist` 候選票 |

沒有任何一條以 0010 的標準跨越 spec 具名的邊界（TB1～TB5）。有四項跨越 spec 沒有具名的「repository 內容到老師機器上 repository 以外的檔案」：CB-3、CB-4、CB-5 與 dist 列。四項都要 commit 權，和改 scripts 的權力相同。這條邊界在 spec 裡沒有名字，是否把它納入模型，請交給使用者決定；其中 CB-4 的效果最實際（覆寫任意既有檔案）。CB-7 的結論取決於 BA-1 的裁定。

## 沒有涵蓋的範圍

- 沒有執行任何程式；parent 實測的三項之外，全部來自讀碼。
- 沒有開讀：
  - `scripts/fork-init.ts` 的參數段與 rebrand 段。
  - `create-wxl` 的 `merge-*.mjs`、`pristine.mjs`。
  - `.github/workflows/release.yml`、`publish-npm.yml`。
  - `challenge-lint-staged.ts` 的 `deriveSlugs`，以及 `challenge-validate.ts` 的完整驗證對 `dist` slug 的處理。
  - VitePress 的 ignore 設定（引用候選與 T86 的說法）。
- 沒有核對：
  - Cloudflare 或 GitHub Pages 的 build command 與 branch protection。
  - codeload 能否提供 fork network 的 commit。
  - 各終端機的 OSC 52 預設與 C1 處理。
  - BSD 與 GNU `cp` 遇到懸空連結的行為。
  - dist 列的 commit 在 Linux CI 上的結果。
- CB-12（agent 位置）依指示沒有展開。第 4 節其他列沒有逐列重審。
- CB-3：epic 開始前的 A7 是否也讀 en 首頁，我無法判斷。
