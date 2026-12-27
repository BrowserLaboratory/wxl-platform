# epic 0011 close-out 串連分析：候選關（candidate pass）

日期：2026-12-28。Checkout：（這個 checkout），HEAD `5ed433ca78e3f8028be38a5e41d60a918bc90cc1`，工作樹乾淨（以 parent 的說法為準，我沒有 shell，沒有自己跑 Git）。全程唯讀，沒有執行任何程式。下文「讀碼驗證」都附上我在 HEAD 親自打開過的 `檔案:行號`；「推論」是我沒有直接看到的行為。依指示，所有候選都列出，不自行判定誤報；過濾交給下一位獨立審查者。

---

## 1. 讀了什麼

**全文讀完**

- `docs/agents/review.md`
- `.proj.specs/0010-primary-locale-layout/review/chain-analysis.md`（格式，以及上一個 epic 已判定的事項）
- `.proj.specs/0011-choosing-the-primary-locale/spec.en.md`（含 Trust Boundaries `:161-179`、Out of Scope `:239-260`）
- `.proj.specs/0011-choosing-the-primary-locale/traceability.md:395-411`（Trust boundaries 表與後面的殘留說明）
- `review/` 底下的第 7 階段報告：
  - `security-T-0084.md`、`security-T-0085.md`、`security-T-0086.md`、`security-T-0087.md`
  - `security-T-0088.md`，以及 `-candidates`、`-filter`、`-rereview-1`、`-rereview-2` 四份原文
  - `security-T-0089.md`、`security-T-0090.md`
  - `security-T-0091.md`，以及 `-candidates`、`-filter`、`-rereview` 三份原文

**票檔：只讀了「候選票／已知但沒修／範圍外」幾節**

- T-0084 `:570-626`
- T-0086 `:380-504`
- T-0087 `:500-548`
- T-0088 `:555-635`
- T-0089 `:252-341`
- T-0090 `:405-426`
- T-0091 `:325-357`

**HEAD 的程式碼：只讀了片段**

- create-wxl：
  - `create-wxl/src/run.mjs:15-54`、`:112-131`、`:290-349`
  - `create-wxl/src/run-shared.mjs:170-209`
  - `create-wxl/bin/create-wxl.mjs:75-119`
  - `create-wxl/src/publish.mjs:112-141`，其餘只看 grep 命中行
  - `create-wxl/src/upgrade.mjs:262-301`
  - `create-wxl/src/upgrade-report.mjs:92-116`
  - `create-wxl/src/text.mjs:1-40`
  - `create-wxl/src/messages.mjs` 的 UP-E04 與 CW-E16
  - `create-wxl/src/archive-rules.mjs` 只看 grep 命中行
- scripts：
  - `scripts/generate-redirects.ts:260-470`、`:640-711`
  - `scripts/challenge-numbers.ts:45-104`
  - `scripts/create-translation.ts:90-227`
  - `scripts/fork-init.ts:665-712`、`:1155-1204`、`:1595-1724`
  - `scripts/pre-commit.sh:100-169`、`:560-625`
- .vitepress 與網站：
  - `.vitepress/source-layout.ts:1-100`
  - `.vitepress/primary-locale.ts`（全檔）
  - `.vitepress/pageList.ts:7`
  - `.vitepress/config.mts:46`、`:57`
  - `.vitepress/theme/composables/useChallengePersistence.ts` 只看 grep 命中行
  - `platform/public/_redirects:1-40`
- 其他：
  - `package.json`、`.gitignore`、`.github/workflows/quality-gates.yml` 只看 grep 命中行
  - `node_modules/vitepress/dist/node/chunk-CCYAX98b.js:16335`

**沒有讀，或沒讀完**

- 第 3 階段的 round 檔與 disposition。
- 第 6 階段的 code-review 原文，以及各 `stage8-*` 紀錄。
- 票的其他段落。
- 沒有打開的程式：
  - `scripts/lib/*`
  - `scripts/create-translation.ts:1-89`
  - `scripts/fork-init.ts` 的參數段、rebrand 段，以及 1724 行以後的寫入段（1993-2003 行只看 grep 結果）
  - `create-wxl/src/merge-plan.mjs`、`merge-apply.mjs`、`pristine.mjs`
  - `scripts/challenge-validate.ts`
  - `.github/workflows/release.yml`、`publish-npm.yml`
  - `.vitepress` 的 i18n 與 arrivals 轉向程式
- 我也沒有核對 Cloudflare 的 build command 與 branch protection，這兩項不在 repository 裡。

---

## 2. 原料表

狀態欄：「已修」表示該票已修正，只為交代串連而列入；「殘留」表示 spec、traceability 或使用者已接受；「候選票」表示有開票建議但沒有開。

| id | 一句話 | 狀態 | 來源 |
|---|---|---|---|
| T84-SEC-1/2/3 | X7、X8、X10 的訊息帶原始 `err.message` 與 `number` 值 | 1、2 已修；3 是既有殘留 | `security-T-0084.md:44`、`:70`、`:92`；處置 `:12-14` |
| T84-SEC-4/5/6 | 產生器 import 的邊界檢查可被反斜線、連結、URL 語意繞過 | 已修 | `security-T-0084.md:109`、`:129`、`:142`；HEAD 的 `publish.mjs:119-135` |
| T84-SEC-7 | X4 看不到被 ignore 的檔案，副本可能不是來自 HEAD | 候選票 | `security-T-0084.md:159`；T-0084 票 `:605` |
| T84-SEC-8 | `node:*` 整個放行，可在執行期載入沒有雜湊的程式 | 駁回 | `security-T-0084.md:172` |
| T84-SEC-9 | D24 在檢查與寫入之間有空窗，hard link 也會過 | 殘留（D24） | `security-T-0084.md:185` |
| T84-SEC-10 | `redirectsFiles` 的 key 沒有限制範圍，紀錄只是子集 | 駁回（TB1） | `security-T-0084.md:208` |
| T84-SEC-11 | 雜湊核對與 import 之間有時間差；engine 在核對前就載入 | 殘留（TB1） | `security-T-0084.md:223` |
| T84-SEC-13 | 副本保留 `isDirectRun` | 駁回 | `security-T-0084.md:249` |
| T84-CT | `dist/fork-init.mjs` 與 `engineSha256` 一起被改時，發布檢查抓不到 | 候選票 | T-0084 票 `:582`、`:603` |
| T85-C1 | UP-E04 把老師引向 `--from <commit>` | 殘留（0006 B1/B3） | `security-T-0085.md:46`、`:204-227` |
| T85-C4 | R4 叫老師重新產生，手寫的規則會消失 | 駁回 | `security-T-0085.md:78` |
| T85-C5 | 完整模式的產生器把未追蹤、被 ignore 的題目寫進 `_redirects` | 既有 | `security-T-0085.md:89`、`:275-286` |
| T85-C6 | 產生器跟著連結寫入（D24 之前） | 由 D24 處理 | `security-T-0085.md:99` |
| T85-C7 | 叫老師執行剛合併好的程式碼 | 殘留 | `security-T-0085.md:109` |
| T86-SEC-1 | 理由 9 原樣印出說明頁的 key 與解析器訊息（實測含 ESC、BEL） | 殘留（CT-05 類） | `security-T-0086.md:32`、`:61`；traceability `:408-409` |
| T86-SEC-2 | argv 的控制字元 | 駁回 | `security-T-0086.md:94` |
| T86-SEC-3 | slug 叫 `dist` 時，經上層連結讀到 repository 外 | 殘留，`dist` 候選票 | `security-T-0086.md:107`、`:380-407` |
| T86-SEC-4/5/11 | 兩次讀取、寫入端與 hard link 的時間差 | 殘留（D24） | `security-T-0086.md:135`、`:148`、`:216` |
| T86-SEC-6 | 狀態 3 叫人刪掉不是這次建的東西 | T-0090 已修（只剩競態） | `security-T-0086.md:161`；HEAD 的 `create-translation.ts:165-172` |
| T86-SEC-8 | 產生器訊息的 C1、DEL 經 `JSON.stringify` 印出 | 殘留 | `security-T-0086.md:187` |
| T86-SEC-9 | agent 讀取指令輸出 | agent 位置 | `security-T-0086.md:197` |
| T86-SEC-10 | 說明頁內容出現在第二個網址（TB4） | 預期行為 | `security-T-0086.md:207` |
| T86-CT-dist | `dist` 題目沒有頁面，短連結 404 | 候選票 | T-0086 票 `:390`、`:469` |
| T86-CT-run | 用符號連結的絕對路徑直接執行腳本時什麼都不做 | 候選票 | T-0086 票 `:492` |
| T87-C-1 | 產生器解析封存檔的 YAML 時，警告把 ESC、BEL 原樣送到終端機（實測） | 殘留（TB2、CT-05） | `security-T-0087.md:15`、`:42` |
| T87-C-2 | `jsonValue` 不跳脫 bidi 與格式字元 | 候選票 | `security-T-0087.md:68` |
| T87-C-3/C-4 | 雜湊核對的時間差；紀錄只核對自己列出的模組 | 殘留（TB1，使用者選 A） | `security-T-0087.md:88`、`:108` |
| T87-C-6 | 選 zh-TW 時沿用封存檔的 `_redirects`，不驗證 | 誤報 | `security-T-0087.md:136` |
| T87-C-7 | 不分大小寫的磁碟上寫進 `_Redirects`（實測） | 已知、不修 | `security-T-0087.md:21`、`:150` |
| T87-C-9 | 同步走訪延後訊號處理；竄改後 import 不完成而 exit 0 | 駁回 | `security-T-0087.md:179` |
| T87-O-1/O-3 | 同一條路有兩種 YAML 讀法；C-2 的其他出口 | 觀察 | `security-T-0087.md:466`、`:477` |
| T87-CT | 五項候選票（含 `/my-range`） | 候選票 | T-0087 票 `:504-510`、`:542` |
| T88-SEC-1 | skill 把資料夾名稱放進 shell 指令 | 已修（agent 位置） | `security-T-0088-candidates.md:30` |
| T88-SEC-2 | A7、A11 的「照訊息修好」讓 agent 自己改 | 已修（agent 位置） | `security-T-0088-candidates.md:41` |
| T88-SEC-5 | A11 原樣印出 `number` 的 C1 與 bidi（實測） | 殘留 | `security-T-0088-candidates.md:73`；`security-T-0088.md:39` |
| T88-SEC-6 | 首頁是連結時，A7 跟著讀，外部內容進靶場（實測） | 已知、不修 | `security-T-0088-candidates.md:84`；`security-T-0088.md:40`；T-0088 票 `:563` |
| T88-SEC-7/8/9 | `range.json` 與 `platform/public` 的時間差；暫存檔沒用 `wx` | 駁回 | `security-T-0088-candidates.md:95`、`:105`、`:115` |
| T88-SEC-10 | 有人 commit `*.fork-init-tmp` 資料夾，寫入一直失敗（實測） | 已知 | `security-T-0088-candidates.md:125`；T-0088 票 `:564` |
| T88-SEC-11 | `platform/challenge/dist/challenge.yaml` 是連結 | 殘留（`dist`） | `security-T-0088-candidates.md:135` |
| T88-SEC-14/15 | 重複的 key；在上游誤建 `range.json` | 駁回 | `security-T-0088-candidates.md:165`、`:174` |
| T88-K5 | fork:init 寫的 `_redirects` 含未追蹤的題目，commit 時被 hook 換掉 | 已知但沒修 | T-0088 票 `:567` |
| T88-N1～N5 | skill「出錯時」的措辭缺口 | agent 位置 | `security-T-0088-rereview-2.md:34-72` |
| T89-SEC-1/2/4/5、N-1 | Step 8 刪除前的資訊偏向刪除；範圍；刪除路徑的組法 | 已補強（agent 位置） | `security-T-0089.md:12-16`、`:90` |
| T89-SEC-8 | 翻譯可能加入 flag，沒有機械檢查 | 候選票 | `security-T-0089.md:19`、`:236` |
| T89-SEC-11 | prose audit 只在 PR 上跑，直接 push 不檢查 | 駁回 | `security-T-0089.md:271` |
| T89-SEC-12 | 沒完成的骨架可能被 commit 並公開 | 候選票 | `security-T-0089.md:20`、`:287` |
| T90-SEC-4 | 新提示可能讓人放寬權限 | 駁回 | `security-T-0090.md:127` |
| T90-SEC-6 | 競態時狀態 3 的訊息仍不實 | 使用者選 3a | `security-T-0090.md:162` |
| T90-dist | `.gitignore` 的 `dist/` 讓 git 忽略這種題目 | 候選票 | `security-T-0090.md:29`；T-0090 票 `:423` |
| T91-SEC-2/15、N-1 | B 模式換主語系沒有 `yes`／`delete` 的關卡 | 候選票（agent 位置） | `security-T-0091.md:22`；`security-T-0091-filter.md:44`、`:173` |
| T91-SEC-3、H11 | dry-run 分不出刪除；dry-run 用過去式印 `removed` | 已補強，候選票 | `security-T-0091-candidates.md:54`；`security-T-0091-rereview.md:76` |
| T91-SEC-4 | 從樹裡推得的參數放進雙引號 shell 指令 | 駁回（agent 位置） | `security-T-0091-candidates.md:71` |
| T91-SEC-9/10 | 「只是資料」的範圍太窄；檔名換行可偽造整行輸出 | 候選票、駁回 | `security-T-0091-candidates.md:133`、`:144` |
| T91-CT | 九項候選票 | 候選票 | T-0091 票 `:332-342` |
| SPEC-HOOK | hook 仍經由連結寫 `_redirects`，記錄、不修 | 殘留 | `spec.en.md:177-179` |
| SPEC-TB1/TB2 | 紀錄只偵測損毀，不防惡意發布者；commit override 只供測試 | 殘留 | `spec.en.md:163-169`；traceability `:399-400` |
| SPEC-OOS | 已 commit 骨架的讀者；只差大小寫的資料夾；平面頁面；競態 | 範圍外 | `spec.en.md:243-256` |
| SPEC-TB4 | 說明頁 → 翻譯頁：「What it does not protect」是空的 | spec 落差 | traceability `:402`；`security-T-0086.md:363` |

---

## 3. 候選串連

### CB-1：未公開題目的名稱經過完整模式的 `_redirects` 外流

- **前提**：老師的工作樹裡有還沒公開的題目，例如考試草稿，放在 `platform/challenge/<draft>/` 並有說明頁，未追蹤或被 ignore；pre-commit hook 沒有安裝（T-0064：fresh clone 沒跑 `pnpm install`），或老師用了 `--no-verify`；repository 是公開的。
- **逐步**：
  1. 這個 epic 新增兩個會寫 `_redirects` 的指令。
     - `create:translation` 結束前呼叫 `writeRedirects(root)`（`scripts/create-translation.ts:209-210`）。
     - `fork:init --primary-locale` 呼叫 `redirectsFor(root, …)`（`scripts/fork-init.ts:1713-1715`），它再走到 `generateFor(root, primary, {})`（`scripts/generate-redirects.ts:409-412`）。
     - 兩條路的 `includeSlug` 預設全收（`generate-redirects.ts:317`），宣告也是從磁碟讀（`scripts/challenge-numbers.ts:93-99`）。
     - 來源：T85-C5、T88-K5。
  2. `create:translation` 不需要 `pnpm install`（`package.json:33` 直接用 `node --experimental-strip-types`），而 hook 是 `prepare` 才裝的（`package.json:43`）。所以同一台新機器上，可以在 hook 不存在時產生這份檔案。來源：T-0064（0010 PC-3）。
  3. 沒有 hook 時，什麼都不會把它換成依 index 產生的版本（`pre-commit.sh:605-609` 不會執行）。老師照輸出的「✓ Regenerated platform/public/_redirects」（`create-translation.ts:218`）commit 它。
  4. push 之後，公開 repository 的 `_redirects` 含 `/c/NNN  /challenge/<draft>/` 這類行（格式見 `platform/public/_redirects:39-40`）。
     - push 時的 CI 會變紅，但它不是部署閘門。
     - 部署端若跑 `pnpm build`，會依 checkout 下來的樹重新產生（`package.json:30`），部署出去的檔案是乾淨的；若 build command 不同，部署出去的檔案也帶著這些行（推論，build command 不在 repository 裡）。
- **跨越的邊界**：TB5（外人經由公開的 repository 或 `_redirects` 得知靶場沒有公開的內容）。spec 的 TB5 寫「Nothing changes」；T85-C5 判為既有且 README 有說明。
- **後果**：外人或學員得知考試草稿題目的 slug 與編號。slug 本身可能透露考題的主題。頁面不會外流。
- **嚴重度**：低。**信心**：0.35。
- **只是推論的步驟**：hook 缺席的情境、repository 是否公開、部署端的 build command。

### CB-2：commit override → 封存檔的 YAML 警告用跳脫序列蓋掉 CW-W04 → 老師把非上游的靶場當成正常的

- **前提**：老師被說服設定 `CREATE_WXL_COMMIT=<某 sha>`，並選 `--primary-locale en`。那個 sha 的封存檔不是上游的；能用上游的 codeload URL 下載 fork network 裡的 commit 是推論（T87-C-6 也沒有驗證）。
- **逐步**：
  1. override 只檢查文法（`create-wxl/src/run.mjs:116-121`），並印出 CW-W04（`:281-286`）。來源：SPEC-TB1/TB2。
  2. 選 `en` 時，套件裡的產生器副本被載入，在老師的行程裡解析封存檔的 YAML（`run.mjs:326-327` → `run-shared.mjs:185-187`）。
  3. 解析用預設的 `parseYaml`，沒有給選項（`scripts/challenge-numbers.ts:54`）。未知 tag 的 warning 帶著原始來源行，經 `process.emitWarning` 印出，ESC、BEL 原樣保留（T87-C-1，第 7 階段實測過）。
  4. 這段輸出在 CW-W04 之後才出現，可以帶 CSI 序列上移游標、清掉那一行，或偽造成功的訊息（推論）。可以寫剪貼簿的 OSC 52 則要看終端機設定（推論）。
  5. 老師接著執行 `pnpm install` 與 `pnpm build`，這會執行封存檔裡的 `package.json` scripts（推論；`package.json:30`、`:43` 是 upstream 版本的樣子）。
- **跨越的邊界**：TB2（封存檔 → 老師的終端機與機器）。spec 明文接受 override 只供測試（`spec.en.md:166-169`；traceability `:400` 也把 YAML warning 記為殘留）。
- **後果**：唯一提醒「封存檔不是上游的」的 CW-W04 可能被畫面覆蓋。之後在老師的機器上執行任意程式碼。後續的 upgrade 會因為 J6 不符而發現這件事（`messages.mjs` 的 CW 文字提到 CREATE_WXL_COMMIT）。
- **嚴重度**：低（前提是被接受的殘留，而且要社交工程）。**信心**：0.3。
- **只是推論的步驟**：codeload 能否提供 fork 的 commit、各終端機對跳脫序列的反應、老師會不會往回捲動。
- 附帶：選預設 zh-TW 時，封存檔的 `_redirects` 原樣進第一個 commit（`run.mjs:325-328`；T87-C-6）。發布版有 X7 核對，override 沒有。

### CB-3：被 commit 的首頁連結 → `fork:init --site-name` 把外部檔案的內容變成一般檔案 → 通過版面檢查並發布

- **前提**：能 commit 的人（共同授課老師、被合併的 PR）放了一個連結 `platform/<L>/index.md -> <靶場外的路徑>`。目標檔案要剛好有一行在 `hero:` 下面的 `  name:`，例如老師機器上另一個私人靶場的首頁。老師只帶 `--site-name`，不帶 `--primary-locale`。
- **逐步**：
  1. 有這個連結時，`pnpm build` 會以 PL-E07 失敗（`.vitepress/source-layout.ts:88-90`），CI 也會擋。
  2. 只帶 `--site-name` 時，版面檢查不會執行：A11 只在 `args.primaryLocale !== undefined` 時才跑（`scripts/fork-init.ts:1713`）。A7 用 `statSync`、`readFileSync` 跟著連結讀（`:1640-1641`）。來源：T88-SEC-6（實測）、T-0088 票 `:563`。
  3. `writeAnchorFile` 先寫暫存檔，再 `rename` 到原位（`fork-init.ts:701-702`）。rename 取代的是連結本身，所以連結變成一般檔案，內容是外部檔案改了名稱之後的版本。
  4. 連結消失之後，第 1 步的 PL-E07 不再成立。老師 commit 並 push，build 通過，這一頁被公開（推論：老師沒注意到 `git status` 裡的型別變更）。
- **跨越的邊界**：老師本機在靶場以外的檔案 → 公開網站（TB5 的外人）。TB3 的「links are refused」只涵蓋 `range.json`（`spec.en.md:170-171`）。
- **後果**：另一份首頁的內容外流。fork:init 本身還把「build 會擋的連結」洗成「build 會放行的檔案」。
- **嚴重度**：低（攻擊者本來就有 commit 權，能力相同，只是 diff 比較不顯眼）。**信心**：0.5（機制實測過，攻擊價值是推論）。
- **只是推論的步驟**：第 4 步、目標路徑能否猜中。

### CB-4：被 commit 的 `_redirects` 連結 → pre-commit hook 經由連結覆寫靶場外的檔案

- **前提**：能 commit 的人把 `platform/public/_redirects` 換成指向既有檔案的連結。
- **逐步**：
  1. D24 讓 build、`redirects:generate`、`create:translation`（狀態 2）與 `fork:init`（A11）都拒絕寫入（`scripts/generate-redirects.ts:394-402`、`:461-467`）。老師看到失敗，可能先 commit 別的東西。
  2. 只要 stage 了題目樹、`_redirects` 或 `range.json`，hook 就會觸發（`scripts/pre-commit.sh:107`、`:117-130`）。
  3. `--staged` 產生之後，`cp "$WORK/expected" "$REDIRECTS"` 寫穿連結（`pre-commit.sh:605-608`）。接著 `git add` stage 的是連結本身（`:609`）；`:458` 也會先經由連結讀取。來源：SPEC-HOOK（`spec.en.md:178-179`）。
- **跨越的邊界**：靶場內容 → 老師在靶場以外的檔案（完整性）。spec 明文記為殘留。
- **後果**：任意一個既有的使用者檔案被覆寫成轉址規則，例如 `.git/config`、`package.json` 或家目錄的設定檔。內容由 slug 文法限制，我看不出能構成程式執行（推論）。
- **嚴重度**：低。**信心**：0.45。
- **只是推論的步驟**：`cp` 遇到懸空連結時的行為（GNU 與 BSD 不同）；目標的相對路徑能否猜中。

### CB-5：`dist` slug 的連結讀取 → 一個外部整數進入公開的 `_redirects`，頁面則是 404

- **前提**：能 commit 的人用 `git add -f` 加入 `platform/challenge/dist/`（`.gitignore:9`），其中 `challenge.yaml` 是指向外部 YAML 的連結，另外再加一份說明頁 `platform/<P>/challenge/dist/index.md`。
- **逐步**：
  1. 版面檢查略過名為 `dist` 的區段（`.vitepress/source-layout.ts:17`、`:87`）。來源：T86-SEC-3、T88-SEC-11。
  2. `slugsUnder` 用 `existsSync`，`readChallengeNumber` 用 `readFileSync`，都會跟著連結（`scripts/challenge-numbers.ts:54`、`:87`）。
  3. hook 的 `--staged` 模式同樣從工作樹讀宣告（`generate-redirects.ts:694`），而且不跑版面檢查。
  4. 外部 YAML 的 `number` 是整數時，就產生 `/c/NNN  /challenge/dist/` 這一行，跟著 commit 一起公開。不是整數時，值只經 `JSON.stringify` 印到終端機（`challenge-numbers.ts:118`）。
  5. 頁面不會建置：`.vitepress/pageList.ts:7`，以及 VitePress 預設 ignore `**/dist/**`（`chunk-CCYAX98b.js:16335`）。短連結會打開 404（T86-CT-dist）。
- **跨越的邊界**：老師本機在靶場以外的檔案 → 公開網站。
- **後果**：外洩的只有一個叫 `number` 的整數欄位，價值近乎零。學員打開短連結得到 404。
- **嚴重度**：資訊。**信心**：0.2。
- **只是推論的步驟**：部署端的 Linux 上，連結的目標通常不存在，CI 會先變紅。

### CB-6：fork:init 建出沒有 `upstream` 的 `range.json` → UP-E04 → 陌生人建議的 `--from <commit>`

- **前提**：fork 出來的靶場執行 `fork:init --primary-locale`，而原本沒有 `range.json`；之後升級時，老師去網路上問該帶哪一版。
- **逐步**：
  1. 新檔只有一個 key：`{ "primaryLocale": … }`（`scripts/fork-init.ts:1604-1609`）。
  2. 升級時，UP-E04 把「沒有檔案」和「沒有 `upstream`」合成同一個條件（`create-wxl/src/upgrade.mjs:288-292`）。它的文字請老師「pass --from <version> or --from <commit>」（`messages.mjs:287-289`）。來源：T85-C1。
  3. `--from <commit>` 不與 tag 比對（`upgrade.mjs:267-269`、`:277-278`）。刻意挑選的 base 可以遮住上游的修正，或在乾淨合併時刪掉老師的行（0006 B1，見 0010 串連分析 BB-3）。
- **跨越的邊界**：TB1 與 0006 B1（建議 `--from <commit>` 的人，不需要 repository 權限，是門檻最低的位置）。已被接受。
- **後果**：上游的安全修正可能沒有進到老師的靶場；檔案可能被刪掉，要從 git 還原。
- **嚴重度**：低。**信心**：0.3（這個 epic 只是讓「有 `range.json` 卻得到 UP-E04」更常見，沒有新增能力）。
- **只是推論的步驟**：社交工程那一段。

### CB-7：學生交來的題目資料夾或靶場內容 → 新增的終端機出口 → 剪貼簿 → 老師的 shell

- **前提**：學生交來一份題目資料夾，老師在 commit、審查之前就執行 `create:translation` 或 `fork:init --primary-locale`。學生是比 commit 者權限更低的位置（0010 的攻擊者位置 (b)）。老師的終端機允許 OSC 52 寫入剪貼簿。
- **逐步**：
  1. 說明頁的未知 key 與 yaml 的 prettyError 來源行，由理由 9 原樣印出（`create-translation.ts:182`；T86-SEC-1 實測含 ESC、BEL、換行）。
  2. `number` 的 C1 與 bidi 經 A11 印出（`fork-init.ts:1717`；T88-SEC-5 實測）。
  3. 宣告的未知 tag 讓 YAML warning 原樣印出（`challenge-numbers.ts:54`；T87-C-1）。
  4. 這些出口是這個 epic 新加的，`challenge:validate` 本來就印同樣的位元組。
  5. OSC 52 寫入剪貼簿，老師之後貼進 shell（推論，0010 的 BA-1 交由使用者裁定）。
- **跨越的邊界**：學生的內容 → 老師的終端機與 shell。traceability `:408-409` 已把它記為 CT-05 類的殘留。
- **後果**：以老師的身分執行指令。
- **嚴重度**：低。**信心**：0.25。
- **只是推論的步驟**：第 5 步；學生的資料夾是否本來就有其他方式能在老師機器上執行程式（keygen 讀 `src/`，沒有查證）。

### CB-8：說明頁裡的 `<script setup>` 經 `create:translation` 複製到第二個網址 → 在學員的 origin 執行

- **前提**：題目作者（同樣可以是交資料夾的學生）在主語系說明頁放了 Vue 或 HTML 的 script。
- **逐步**：
  1. 骨架照抄主語系說明頁的位元組（`create-translation.ts:177`、`:183`、`:201`；T86-SEC-10，TB4）。
  2. 骨架立刻重新產生 `_redirects`，讓短連結指過去（`:210`）。
  3. 使用者選 `keep` 時，沒完成的骨架可能沒經審閱就被 commit（T89-SEC-12）。
  4. prose audit 只在 PR 上跑（`quality-gates.yml:131`；T89-SEC-11），直接 push 不檢查。
  5. 那段 script 在學員的瀏覽器、在靶場的 origin 執行，讀得到 IndexedDB `challenge-tools`（`useChallengePersistence.ts:192`）裡學員其他題目的作答（推論）。
- **跨越的邊界**：TB4 → TB5。0010 的 TB2 已接受「能寫頁面的人能放 script」；這不是 ADR-0005 的教學漏洞，因為說明頁不是題目的 `src/`。
- **後果**：學員的作答紀錄外流。這個 epic 只是讓同一段內容多一個網址，也多一次沒被審閱的機會。
- **嚴重度**：低。**信心**：0.25。
- **只是推論的步驟**：第 5 步；VitePress 對說明頁裡 `<script setup>` 的實際處理。

### CB-9：套件供應鏈：被 ignore 的來源、engine 與雜湊一起改、只核對列出的模組 → 老師的機器

- **前提**：在 prepack 或發布 job 期間能改動檔案的人，例如一個被入侵的 devDependency，或維護者本機的被 ignore 檔案。
- **逐步**：
  1. `reachedModule` 只要求 realpath 落在 repository 內（`create-wxl/src/publish.mjs:119-135`），不要求檔案已被 git 追蹤。X4 看不到被 ignore 的檔案（T84-SEC-7）。
  2. `dist/fork-init.mjs` 與 `engineSha256` 一起被改時，發布檢查抓不到（T84-CT）。
  3. 老師那一端，紀錄只要含有入口檔就通過，只核對紀錄自己列出的檔案（`create-wxl/src/run.mjs:45-49`）。engine 在核對之前就已經 import（`create-wxl/bin/create-wxl.mjs:84-87`）。
- **跨越的邊界**：TB1。spec 明文「detects corruption, not a malicious publisher」（`spec.en.md:163-165`；traceability `:399`）。
- **後果**：老師執行到不是來自 HEAD 的程式碼。
- **嚴重度**：低（已接受）。**信心**：0.2。
- **只是推論的步驟**：攻擊者如何進到 prepack 或發布 job。

### CB-10：commit override 加上不分大小寫的磁碟 → `_Redirects` 進第一個 commit → 學員的短連結全部失效

- **前提**：設了 `CREATE_WXL_COMMIT`，指向一個只有 `platform/public/_Redirects` 的 commit；老師在 macOS 上選 `en`。
- **逐步**：
  1. D24 的 `lstat` 命中大小寫不同的檔名（`generate-redirects.ts:398`）。
  2. 內容寫進固定路徑（`run-shared.mjs:195-197`），檔名維持 `_Redirects`。封存檔規則 4 只擋兩個項目互撞（`archive-rules.mjs:109-111`）。來源：T87-C-7（實測）。
  3. 部署在大小寫敏感的主機時，`_redirects` 不存在（推論）。
- **跨越的邊界**：TB2 → TB5，但效果只有可用性，而且目標都在同一個 origin。
- **後果**：學員手上的 `/c/NNN` 全部 404。
- **嚴重度**：資訊。**信心**：0.3。
- **只是推論的步驟**：部署端的實際行為。

### CB-11：換主語系後的 `_redirects` 過期，又沒跑 hook 與 `pnpm build` → `/zh-TW/…` 被送回英文的根目錄

- **前提**：老師執行 `fork:init --primary-locale en`，只 commit `range.json`，或 `_redirects` 被另一個同時執行的指令寫回 zh-TW 的版本；沒有 hook；部署端的 build 不重新產生這份檔案。
- **逐步**：
  1. 只有主語系是 zh-TW 時，產生器才輸出舊網址那一段（`generate-redirects.ts:433-434`、`:448`）。過期的檔案在 en 靶場上仍保留 `/zh-TW/<資料夾>/*` 的 splat 規則。
  2. 學員打開真正的 zh-TW 頁時，被轉到根目錄的英文頁。規則與靜態檔的優先序沒有觀察過（推論；0010 PC-4、OQ-037）。
- **跨越的邊界**：TB5，效果只有可用性，同源。
- **後果**：學員進不了 zh-TW 頁面。
- **嚴重度**：資訊。**信心**：0.15。
- **只是推論的步驟**：第 2 步與部署端的條件。

### CB-12（只提，不展開；屬於「repository 貢獻者與執行 skill 的 AI agent」的位置）

- 「惡意 commit → 錯誤訊息或檔案內容 → agent 照著做」這一類串連：
  - T88-SEC-1、SEC-2、SEC-5、SEC-11，加上 F1：結束碼 2、3 的訊息叫人修或刪。
  - T86-SEC-9。
  - T89-SEC-1、SEC-4、SEC-5、N-1（`platform//challenge/<slug>` 會被解析成題目原始碼的路徑）。
- 刪除、寫入、重新產生不經同意的路徑：
  - T91 B 模式的 SEC-2、SEC-15、N-1、SEC-1。
  - T91-SEC-3、H11：dry-run 分不出刪除。
  - T91-SEC-4：從樹裡推得的值放進雙引號的 shell 指令。
  - T91-SEC-9、SEC-10：「只是資料」的範圍太窄；檔名換行可以偽造整行輸出。
- T89-SEC-8：翻譯的 agent 加入 flag，沒有機械檢查，就到了公開頁面。這是 ADR-0005 的 defect class 3。

---

## 4. 試過但不成串連的組合

| 組合 | 斷在哪一步 | 證據 |
|---|---|---|
| `dist` 加連結讀取，讓外部說明頁經 `create:translation` 公開（T86-SEC-3） | 骨架寫進被 git 忽略、也不會建置的路徑 | `.gitignore:9`；`.vitepress/pageList.ts:7`；`chunk-CCYAX98b.js:16335` |
| 狀態 3 的「delete it」加上 skill，刪掉原本就有的翻譯（T86-SEC-6、T89-SEC-1） | 無法判斷目標時，在任何寫入之前以結束碼 1 拒絕；只剩競態（T90-SEC-6） | `scripts/create-translation.ts:102-109`、`:165-172` |
| X7、X8 的 log 或 workflow command 注入（T84-SEC-1、SEC-2） | 已用 `jsonValue` 修正；前提要有發布者的 commit 權 | `create-wxl/src/publish.mjs:87-90` |
| Windows、連結、URL 讓副本讀寫到 repository 外（T84-SEC-4、SEC-5、SEC-6） | 改成 URL 解析，再比對 realpath，有 query 或 hash 就拒絕 | `publish.mjs:122-133` |
| 副本的 `isDirectRun` 在 create-wxl 裡被觸發（T84-SEC-13、T87-C-8） | 副本是 `.mjs`，只比對 `.ts`、`.js` 的尾碼 | `generate-redirects.ts:656-659` |
| 換主語系讓學員的作答紀錄消失 | 存放的 key 是 slug，不是網址路徑 | `useChallengePersistence.ts:304`、`:341` |
| 把 `range.json` 換成連結，讓 fork:init 把外部 JSON 寫進靶場（T88-SEC-7） | `lstat` 拒絕連結；只剩毫秒級的競態 | `scripts/fork-init.ts:1160-1163`；`.vitepress/primary-locale.ts:51-60` |
| `_redirects` 或 `platform/public` 是連結，fork:init、`create:translation` 或 build 寫到外面 | D24 的 `lstat`；fork:init 用 rename 取代連結，不寫穿 | `generate-redirects.ts:394-402`；`fork-init.ts:701-702`（例外是 hook，見 CB-4） |
| 封存檔的路徑讓 create-wxl 寫出暫存資料夾 | 規則 3 擋反斜線、`..`、控制字元與 `.git` 別名；規則 2 比對 pax comment；寫入路徑固定 | `archive-rules.mjs:66-72`、`:139`；`run-shared.mjs:195` |
| 封存檔的 YAML 在 `_redirects` 裡拼出新規則或外部目標（en 的路徑） | slug 先過文法；編號必須是整數；目標由程式組出 | `generate-redirects.ts:286-287`、`:327-329`、`:358-364` |
| UP-E04 加上被 ignore 的 `range.json`，繞過 D15（T85-C2） | 兩條路都在寫入之前跑 D15 | `upgrade.mjs:264`（註解）、`:270-292` |
| J4 的 prototype pollution（T85-C3） | 程序內沒有污染來源；JSON.parse 只建立 own key | `security-T-0085.md:243-257`（沒有讀到新的污染點） |
| 重複的 `primaryLocale` 讓不同讀取端讀到不同語系（T88-SEC-14） | 兩端都用 `JSON.parse`，都是最後一個生效 | `primary-locale.ts:21`；`fork-init.ts:1167` |
| 雜湊核對與 import 之間的時間差（T84-SEC-11、T87-C-3） | 能改套件檔案的人，也能改沒有雜湊的 bin 與 src，能力相同 | `bin/create-wxl.mjs:84-87`、`:107-108`；`run.mjs:43-49` |
| 學生的資料夾在一般 slug 下放連結，讓新指令讀到外面 | 版面檢查以 PL-E07 擋下；只有 hook 的 `--staged` 不跑版面檢查（0010 I-S6-13） | `source-layout.ts:88-90`；`generate-redirects.ts:679-695` |
| R4 叫老師重新產生，手寫的規則消失（T85-C4） | hook 本來就會依 index 覆寫；不是安全問題 | `pre-commit.sh:605-609`、`:617-618` |
| `platform/public/_redirects.fork-init-tmp` 被發布（T88-SEC-10） | 被 git 忽略，從 git 建置的部署看不到；內容也不敏感 | `.gitignore:133` |
| 審查工具（T90-SEC-1 probe、mutation 與 runs 腳本）進入老師的指令序列 | 只在 `review/` 底下，不在靶場的指令序列裡（排除 #11） | `security-T-0090.md:374` |
| `create:translation` 與 fork:init 同時執行，留下不一致的 `range.json` 與 `_redirects` | 下一次 commit 時，hook 依 index 重新產生；`pnpm build` 也會 | `pre-commit.sh:605-609`；`package.json:30` |
| 狀態 2、3 留下的樹成為下一道指令可信的輸入 | 再跑一次會以「already exists」拒絕；骨架是通過 `checkBrief` 的位元組；hook 驗證說明頁 | `create-translation.ts:166`、`:182`、`:203`；`pre-commit.sh:588-597` |

**限制**

- 全部判斷都來自讀碼，沒有任何一項實測。T86-SEC-1、T87-C-1、C-7、T88-SEC-5、SEC-6、SEC-10 的實測結果引自各票的第 7 階段。
- 沒有核對：Cloudflare 的 build command 與規則優先序、branch protection、codeload 能否提供 fork 的 commit、各終端機的 OSC 52 預設、`cp` 遇到懸空連結時的行為。
- 本報告沒有判定任何一項是誤報；是否跨越 spec 具名的邊界，交給下一關過濾。
