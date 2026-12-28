# 第 7 階段資安審查：T-0092

範圍：分支 `tickets/T-0092/first-ci-run-of-a-range`，base 與 merge-base `3af3ba5`，HEAD `b589af3`，只有已 commit 的變更：四個測試檔、一個測試 helper、票，以及當時放在 `docs/reviews/T-0092/` 的兩支檢查腳本。沒有產品檔案。這張票沒有 epic，所以報告放在 `docs/reviews/`。

方法：專案的 `security-review` skill。候選審查與誤報篩選由兩個獨立的 `harness-reviewer` 進行，只讀檔案、沒有執行。題目的刻意弱點（ADR-0005）與這次變更無關。

## 結果

**這個 diff 引入的可利用缺陷：0 項。** 候選 8 項，都是 LOW，獨立篩選後沒有一項達到通報門檻（HIGH／MEDIUM 且信心 ≥ 0.8），也沒有找到漏掉的問題。

| 候選 | 內容 | 判定 | 處置 |
|---|---|---|---|
| SEC-1 | `checks.py` 會改寫目標目錄，失敗時不還原 | 操作衛生，沒有攻擊者 | **已修**：工作目錄不乾淨就拒絕，結束時一律還原 |
| SEC-2 | `npx vitest` 找不到本機套件時可能自動安裝 | 強化建議 | **已修**：`npx --no`、不繼承 stdin，並先確認 `node_modules/.bin/vitest` 存在 |
| SEC-3 | 在參數指定的目錄執行程式；版本參數可被當成 git 選項 | 誤報：參數由執行的人給 | 不改 |
| SEC-4 | `tests/` 以外新增程式檔，會隨檔案進到靶場 | 沒有安全影響，但不符合 M4 | **已修**：不再提交程式檔，內容放進 `checks-T-0092.md` |
| SEC-5 | 探針占用 CPU 與磁碟 | 誤報：只在拋棄式 clone，而且很短 | 不改 |
| SEC-6 | 編碼過的外漏躲過 `not.toContain` | 誤報：抓外漏的是 `toEqual` | 不改 |
| SEC-7 | 測試沒有鎖住 repository 名稱的文法 | 誤報：同一個測試也直接檢查靶場自己的位址 | 註解與測試名稱改成只說鎖住的範圍 |
| SEC-8 | 元件在 unmount 之後可能再設計時器 | 既有程式碼，不在這個 diff | 票的 M-4 已記錄 |

審查之後的變更（上面三項「已修」、註解與一個測試名稱）沒有再送審。

既有的事實：`.gitattributes` 沒有把 `docs/reviews/` 排除在匯出之外，所以這裡的審查紀錄（從 `security-T-0028.md` 起）會隨檔案進到靶場。這張票不改（M4）。

## 沒有涵蓋

相依套件的弱點掃描、可用性、`npx` 在沒有終端機時的實際行為（只依文件推論），以及跨票的串連分析。本報告不代表整個專案沒有安全問題。

## 附錄一：候選原文

### T-0092 第 7 階段安全審查：候選清單（candidate pass）

#### 結論

我列出 8 個候選問題，全部是 LOW。沒有一個能從外部輸入走到 RCE、資料外洩或身分驗證繞過。最值得處理的有兩個：

- **SEC-1**：`checks.py` 會改寫產品檔，失敗時不會還原。
- **SEC-4**：`tests/` 以外新增了兩支可執行程式，會進到每個靶場，但票已勾選 M4。

依指示，我沒有替任何候選判定誤報，這一步留給下一位獨立審查者。

#### 範圍

- **Worktree**：`<worktree>`
- **分支**：`tickets/T-0092/first-ci-run-of-a-range`
- **Commit**：base 與 merge-base 都是 `3af3ba57c686f06e65140a09e193da17694470af`，HEAD 是 `b589af33be6bcf0a12d6a8f79abf52843999efb5`。
- **變更**：只審 committed changes。依 parent 的說法，沒有 staged、unstaged 或 untracked 檔案。
- **限制**：這次沒有 shell 工具，Git 範圍無法自己用 git 確認。我讀的是 parent 給的 `<scratchpad>/review.diff`，並用 Grep 確認 worktree 裡對應的行確實存在：`MADE_UP_BASE`、`enableAutoUnmount` 的位置都和 diff 一致。所有判斷都是讀程式碼推論，沒有實跑。
- **需求**：`.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md`，其中 M1–M4 及其下方紀錄的 M-5。

#### 候選問題

##### SEC-1：`checks.py` 不確認目標目錄，失敗時不還原產品檔
- **位置**：`docs/reviews/T-0092/checks.py:13`（`os.chdir(sys.argv[1])`）、`:45`、`:47`（寫入 `shortLink.ts`、`ShortLinkShare.vue`）、`:54-55`（還原）、`:59`、`:63`（寫入 probe 與設定檔）、`:91-92`（覆寫四個測試檔，從不還原）
- **類別**：完整性（integrity）／工作目錄被汙染，可能被 commit 帶進 upstream
- **嚴重度**：LOW　**信心**：0.6
- **攻擊者前提**：不需要攻擊者。開發者或 agent 把真正的 checkout 當成參數（例如 `.`），或是腳本在 `mutations()` 迴圈中途出錯。
- **流程**：
  - 腳本不檢查目標是不是拋棄式 clone，也不檢查工作樹是否乾淨。
  - `mutations()` 會把 `SITE_ORIGIN` 改成 `https://ada.github.io/my-range`，並把元件改成會外漏 base 的變異。
  - 還原只寫在函式最後，沒有放在 `try/finally`。中途若出錯，例如 `out.index('{')` 找不到 JSON 而丟出 `ValueError`、`json.loads` 失敗、Ctrl-C，或 `once` 的 assert 失敗，產品檔就停在變異的狀態。
  - `:91-92` 會把四個測試檔改成 REF 的版本，`:59`、`:63` 會留下 `tests/__helpers__/probe.ts` 和 `vitest.probe.config.ts`，這三樣都不會還原。
- **影響**：之後若執行 `git commit -a` 或 `git add -A`，錯誤的 `SITE_ORIGIN` 或外漏 base 的元件會進到 upstream，再隨 `npm create wxl` 或 upgrade 散佈到每個靶場。留下的 `probe.ts` 會全域替換 `setTimeout`；預設設定不會載入它，所以目前不會作用。
- **修法**：
  - 一開始先拒絕不安全的目標：目標解析後位於 `HERE` 所在的 repository 內，或 `git status --porcelain` 不是空的，就停止。
  - 把所有寫入包進 `try/finally`，結束時用 `git checkout -- .` 加 `git clean` 還原，或改成腳本自己建立 `git worktree add` 再刪除。

##### SEC-2：`npx vitest` 沒有禁止自動安裝，非 TTY 時可能下載並執行沒鎖版本的套件
- **位置**：`docs/reviews/T-0092/checks.py:26-27`
- **類別**：供應鏈／執行沒鎖版本的程式碼
- **嚴重度**：LOW（偏 MEDIUM）　**信心**：0.5。npx 的行為是我憑記憶推論，沒有實際驗證。
- **攻擊者前提**：clone 沒有 `node_modules`，或其中沒有 `vitest`（docstring 要求要有，但程式沒有檢查）。而且腳本是在沒有 TTY 的環境執行，例如 agent 的 shell 或 CI。
- **流程**：
  - npm 7 以後，npx 找不到本地套件時會詢問是否安裝；stdin 不是 TTY 或偵測到 CI 時會直接當作 yes。
  - 因為 `capture_output=True`，提示訊息看不到。
  - 結果是從 registry 抓最新的 `vitest` 來執行。這個子行程會拿到完整的 `os.environ`（`:27`），可能帶著 `GITHUB_TOKEN`、`NPM_TOKEN` 這類 token。
  - 若是互動式 TTY，則會因為提示被吞掉而卡住。
- **影響**：在開發者的帳號權限下執行沒鎖版本的第三方程式碼，環境變數裡的 token 也會一起暴露給它。
- **修法**：
  - 改成直接執行 `node_modules/.bin/vitest`，或 `npx --no-install vitest`（也可以用 `pnpm exec vitest`）。
  - 開始前先確認 `node_modules/.bin/vitest` 存在。
  - 傳給子行程的環境變數只留需要的那幾個。

##### SEC-3：在任意目錄執行該目錄的程式碼；REF 參數可被當成 git 選項
- **位置**：`docs/reviews/T-0092/checks.py:13-14`、`:18`（`git show f'{ref}:{path}'`）、`:27`、`:91-92`
- **類別**：在不受信任的工作目錄執行程式碼／參數注入（argument injection）
- **嚴重度**：LOW　**信心**：0.3。依 upstream 的先例，CLI 參數視為受信任。
- **攻擊者前提**：開發者把腳本指向來源不可信的目錄（例如別人給的壓縮檔，或含不可信 `.git/config`、`node_modules` 的 clone），或用 REF 指向不可信的 PR 分支。
- **流程**：
  - 腳本會在目標目錄執行 git 和 vitest，等於執行該目錄的 `vitest.config.ts`、測試、`node_modules` 和 git 設定，並帶著完整的環境變數。
  - REF 指定的測試檔內容會被寫進目錄並執行。
  - REF 會直接拼進 `git show` 的參數。若 REF 以 `-` 開頭，例如 `--output=/某路徑`，會被當成 git 選項，把輸出寫到別的檔案。
- **影響**：在開發者權限下執行任意程式碼，或寫入任意檔案。
- **修法**：
  - 在 docstring 寫明只能用在自己建立的 clone。
  - 驗證 REF：用 `git rev-parse --verify --end-of-options <ref>^{commit}` 解析後，只傳 SHA 給 `git show`。
  - 縮減傳給子行程的環境變數。

##### SEC-4：`tests/` 以外新增可執行程式，會進到每個靶場，票卻勾選 M4
- **位置**：`docs/reviews/T-0092/checks.py:1-95`、`docs/reviews/T-0092/probe.ts:1-36`；票的 `:61`（`[x] M4`）和 diff 中 M-5 那一列（約在票的 `:171`）
- **類別**：需求偏離／散佈到下游的程式碼面積（supply-chain surface）
- **嚴重度**：LOW　**信心**：需求偏離 0.7；有安全影響 0.2
- **攻擊者前提**：不需要。這是信任邊界的擴大：靶場會帶走這個 repository 的全部檔案。我查過 `create-wxl/src` 和 `scripts/`，沒有排除 `docs/reviews/` 的規則。
- **流程**：
  - M4 的原文是「no file outside `tests/` changes」。M-5 把它解讀成「`tests/` 以外沒有程式或產品檔案變更」，票檔與審查紀錄不算。
  - 但 `checks.py`（Python）和 `probe.ts`（TypeScript）都是程式，不只是紀錄，兩種解讀都不符合。
  - 這兩支程式會隨 `npm create wxl`、`fork:init` 和日後的 upgrade 進到老師的靶場。
- **影響**：
  - 下游多了 SEC-1 到 SEC-3 所說的程式碼面積。
  - 審查者若相信 M4 已勾選，可能會漏審 `tests/` 以外的程式。
  - 目前沒有工具會自動載入它們：`tsconfig.json` 的 include 不含 `docs/`，vitest 的 include 只有 `*.test.ts`，CI 也不執行它們。
- **修法**：交給使用者裁決。選項有：
  - 把腳本移出要散佈的檔案。
  - 改成只把指令和 probe 內容寫在紀錄裡，不提交成可執行檔。
  - 修改 M4／M-5 的文字，明確允許這兩支程式，並取消勾選 M4，等使用者確認。

##### SEC-5：probe 與 checks 會無上限地占用 CPU 和磁碟
- **位置**：
  - `docs/reviews/T-0092/probe.ts:10-16`：全域替換 `setTimeout` 和 `clearTimeout`。
  - `probe.ts:31-35`：每 1 ms 執行一次 `appendFileSync` 的 `setInterval`，沒有清除，也沒有 `unref`。
  - `checks.py:62`：busy reporter，每 45 ms 占用 40 ms。
  - `checks.py:87-88`：用 `ThreadPoolExecutor(2)` 同時跑兩組。
- **類別**：資源耗盡。upstream 把 DoS 列為排除類，依指示仍列出。
- **嚴重度**：LOW　**信心**：0.3
- **攻擊者前提**：不需要。worker 若沒有被正常結束（例如 pool 設定改變，或流程卡住），就會一直寫。
- **流程**：`window` 消失後，每 1 ms 就往 `PROBE_OUT` 附加一行，直到 worker 結束；CPU 也同時被 busy loop 占住。
- **影響**：檔案會一直變大，CPU 也被占滿。使用者的記憶紀錄裡曾經發生 ENOSPC（磁碟空間不足）。
- **修法**：寫一次就清掉那個 interval，或是限制寫入的行數；interval 加上 `unref()`。

##### SEC-6：`not.toContain(MADE_UP_BASE)` 抓不到 percent-encoding 過的外漏
- **位置**：`tests/unit/components/MergedNav.test.ts:684`、`:730`；`tests/__helpers__/madeUpBase.ts:7`
- **類別**：測試強度
- **嚴重度**：LOW　**信心**：0.3
- **攻擊者前提**：不需要。只有在元件日後的外漏路徑會把路徑做 percent-encoding 時才會發生（例如經過 `encodeURIComponent`，`+` 會變成 `%2B`）。
- **流程**：
  - 舊值 `/my-range` 經過任何編碼都不會改變。新值含 `+`，編碼後就不再是 `/made+up` 這個子字串，所以 `not.toContain` 會放過它。
  - 同一個案例前面的 `toEqual([[SITE_ORIGIN+path], …])` 仍然會抓到，票的變異表也說明 `not.toContain` 沒有多抓到什麼。
- **影響**：這兩行斷言的獨立偵測力變弱，整個案例的強度改為依賴 `toEqual`。base 外漏本身不是安全問題。
- **修法**：選擇性處理。可以同時檢查 `encodeURIComponent(MADE_UP_BASE)`，或在註解寫明真正把關的是 `toEqual`。

##### SEC-7：守護測試只鎖住 origin 文法，沒有鎖住 repository 名稱文法
- **位置**：`tests/unit/components/ShortLinkShare.test.ts:132-135`；`tests/__helpers__/madeUpBase.ts:2-3`（註解寫 `+` 也不在 repository 名稱文法裡）；`scripts/fork-init.ts:153`（`REPO_NAME_RE`）
- **類別**：測試強度／前提沒有被測試鎖住
- **嚴重度**：LOW　**信心**：0.2
- **攻擊者前提**：不需要。只有在 `REPO_NAME_RE` 或 `BASE_RE` 日後放寬到允許 `+` 時才會出問題。
- **流程**：
  - 測試只斷言 `matchesOriginGrammar('https://a.example/made+up') === false`，以及 `SITE_ORIGIN` 不含這個常數。
  - 註解說的「repository 名稱文法不含 `+`」沒有測試保護。
  - 執行期對 `SITE_ORIGIN` 的檢查已經涵蓋「實際靶場」，所以影響很有限。
- **影響**：註解的說法可能悄悄變成錯的。
- **修法**：若 `fork-init` 有匯出驗證 repository 名稱的函式，就補一個斷言；否則把註解改成只說測試真的鎖住的部分。

##### SEC-8（既有，不是這個 diff 引入的）：元件 unmount 之後還會設計時器；沒有測試鎖住清除計時器
- **位置**：`.vitepress/theme/components/ShortLinkShare.vue:110-118`、`:128`；票中的 M-4
- **類別**：資源管理／測試覆蓋
- **嚴重度**：LOW　**信心**：0.2
- **流程**：
  - 若在剪貼簿寫入完成之前就 unmount，`:118` 會在 `onUnmounted` 之後才設計時器，`clearTimeout` 清不到它。
  - 逐檔加上 `enableAutoUnmount` 之後，沒有任何測試斷言「unmount 會清掉計時器」。若 `:128` 日後被刪掉，只會重新變回偶發的紅燈，不會有測試穩定地失敗。
- **影響**：不影響使用者（票裡記錄實測到期時不會重繪）。主要是回歸偵測只能靠偶發失敗。
- **修法**：補一個測試：用假計時器，unmount 後推進 2000 ms，斷言沒有錯誤也沒有狀態變化。元件的修正依 M4 交給使用者決定。

#### 檢查過但沒有發現問題的項目

- **資訊外洩**：我在 diff 中搜尋 `/Users/`、`phoenix`、`/home/`、`token`、`ghp_`、`secret`、`password` 和 email 格式，都沒有找到。
  - 票裡只有 CI run／job 編號、commit 雜湊、PR 編號和 `gh run view` 指令；若 repository 是公開的，這些本來就公開。
  - `Ada`、`ada/my-range` 是虛構的名字。
- **CI 與靶場的執行面**：
  - `quality-gates.yml` 的 `test` job 執行 `pnpm test --run`（vitest 的 include 是 `tests/**/*.test.ts` 和 `chall-wasm/**/*.test.ts`），不會載入 `docs/reviews/`。
  - `tsconfig.json` 的 include 沒有 `docs/`，CI 也沒有型別檢查步驟。
  - VitePress 的 `srcDir` 是 `SRC_DIR`（應該是 `platform/`），所以 `docs/` 不會被發布到網站。
- **安全相關測試是否變弱**：`SITE_ORIGIN` 的文法測試（`ShortLinkShare.test.ts:128-130`）沒有變；新增的守護測試讓它更嚴。四個測試檔都只加上 unmount、替換虛構字串，沒有刪除斷言。
- **ADR-0005**：這次沒有改到 challenge 程式碼，不適用「預期內的教學漏洞」。依 ADR-0005 第 4 點，scripts 與 CI 若有漏洞一律算缺陷。

#### 沒有涵蓋的部分

- 沒有實跑任何東西：沒有重現，也沒有驗證 npx 在非 TTY 環境的實際行為。
- 沒有掃描相依套件。
- 依照排除規則，可用性與資源耗盡只做了簡短紀錄（SEC-5）。
- 這次範圍內沒有產品程式碼變更，所以沒有做 XSS 或 DOM 相關的檢查。
- 跨票的串連分析屬於 epic 結案時的工作，不在這次範圍。

#### 相關檔案

- `docs/reviews/T-0092/checks.py`
- `docs/reviews/T-0092/probe.ts`
- `tests/__helpers__/madeUpBase.ts`
- `tests/unit/components/MergedNav.test.ts`
- `tests/unit/components/ShortLinkShare.test.ts`
- `.vitepress/theme/components/ShortLinkShare.vue`
- `scripts/fork-init.ts`
- `.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md`

## 附錄二：獨立篩選原文

### T-0092 第 7 階段 security review：獨立誤報審查（false-positive pass）

#### 範圍與限制

- **範圍**：worktree `<worktree>`，分支 `tickets/T-0092/first-ci-run-of-a-range`，base `3af3ba57c686f06e65140a09e193da17694470af`，HEAD `b589af33be6bcf0a12d6a8f79abf52843999efb5`。審查內容是 parent 提供的 `<scratchpad>/review.diff`。
- **我做了什麼**：我讀了 `.claude/skills/security-review/SKILL.md`、`references/upstream-security-review.md`（誤報規則）、ADR-0005、候選清單，以及 checks.py、probe.ts、`.gitattributes`、`vitest.config.ts`、`tsconfig.json`、`quality-gates.yml`、`scripts/fork-init.ts:149-165`、`ShortLinkShare.vue:95-128`，還有 repository 的前例 `checks-T-0091.py` 和 `security-T-0085.md` 的 C8、C9。
- **限制**：
  - 我沒有 shell，所以沒有自己用 git 確認 base 與 HEAD，也沒有看 staged、unstaged 或 untracked 的變更，這些都依 parent 提供的內容。我比對過 worktree 裡的 `docs/reviews/T-0092/checks.py` 與 `MergedNav.test.ts:684`、`:730`，和 diff 一致。
  - 所有判斷都來自讀程式碼，沒有實際執行或重現。

#### 結論

**8 個候選都不是可利用的弱點，沒有一個達到報告門檻**（HIGH/MEDIUM 且信心 >= 0.8）。這次變更沒有讓任何不受信任的輸入流到敏感操作。候選的檔案分成三類：

- **只供測試用的工具與測試**：hard exclusion 11。
- **可信的 CLI 參數**：precedent 3。
- **既有程式碼**：不是這次引入的。

仍值得做的強化有三項：

- **SEC-1**：失敗時還原檔案，或拒絕在乾淨度不明的目錄執行。
- **SEC-2**：改成 `npx --no` 或 `pnpm exec`，與 T-0085 C8 的前例一致。
- **SEC-4**：這不是安全問題，而是範圍或需求問題，請使用者裁決。

| 候選 | 位置（已查證） | 是否為新引入、可利用的弱點 | 過濾後嚴重度 | 信心（判定） | 達門檻 | 強化是否值得做 |
|---|---|---|---|---|---|---|
| SEC-1 改寫檔案、不還原 | `docs/reviews/T-0092/checks.py:13`、`:45-47`、`:54-55`、`:59`、`:63`、`:91-92` | 否：沒有攻擊者，屬操作衛生 | 資訊 | 0.9（誤報） | 否 | **值得**：try/finally，並拒絕不乾淨的目標 |
| SEC-2 `npx vitest` 可能自動安裝 | `checks.py:27` | 否：要 registry 被入侵，這在威脅模型之外 | 資訊 | 0.85（誤報；屬強化建議） | 否 | **值得**：`npx --no` 或 `pnpm exec vitest`，比照 T-0085 C8 |
| SEC-3 在任意目錄執行；REF 可被當成 git 選項 | `checks.py:13-14`、`:18` | 否：CLI 參數可信（precedent 3） | 無 | 0.9（誤報） | 否 | 可選，價值低 |
| SEC-4 `tests/` 以外的程式會進到靶場 | `checks.py`、`probe.ts`；`.gitattributes:3-6`；票 `:49`、`:61`、`:240` | 否：散佈屬實，但沒有任何東西會自動執行它們 | 無（安全）；需求偏離 | 散佈 0.9；安全影響 0.1 | 否 | **交給使用者裁決**（不是 security 的修正） |
| SEC-5 CPU 與磁碟 | `probe.ts:31-35`、`checks.py:62`、`:87-88` | 否：hard exclusion 1 與 4 | 無 | 0.95（誤報） | 否 | 不必 |
| SEC-6 percent-encoding 繞過 `not.toContain` | `MergedNav.test.ts:684`、`:730` | 否：測試強度，而且 base 外漏不是安全問題 | 無 | 0.9（誤報） | 否 | 不必 |
| SEC-7 守護測試沒有鎖住 repository 名稱文法 | `ShortLinkShare.test.ts:132-135`、`fork-init.ts:153` | 否：測試強度；`:134` 已經直接鎖住真正的前提 | 無 | 0.9（誤報） | 否 | 不必 |
| SEC-8 unmount 後計時器 | `ShortLinkShare.vue:110-118`、`:128` | 否：既有程式碼，不在 diff 內 | 無 | 0.95（不屬於這次） | 否 | 已列為 M-4，維持現狀 |

#### 逐項理由

##### SEC-1：checks.py 改寫檔案，失敗時不還原

- **候選的說法屬實**：
  - `:13` 直接 `os.chdir(sys.argv[1])`。
  - `:45`、`:47` 寫入 `shortLink.ts` 和 `ShortLinkShare.vue`，只在 `:54-55` 還原，沒有 try/finally。
  - `:91-92` 用 REF 的版本覆寫四個測試檔，從不還原。
  - `:59`、`:63`、`:64-65`、`:75-76` 會留下 `probe.ts`、`vitest.probe.config.ts` 和 `probe-*.txt`。
  - 中途失敗是實際可能的。例如 clone 裡沒有 vitest 時，`out.index('{')` 會丟出 `ValueError`；SIGTERM 也會讓腳本直接結束。
- **為何不是弱點**：
  - 沒有攻擊者，也沒有跨越信任邊界。
  - 誤用的前提是開發者自己把真正的 checkout 當成參數。docstring 第一行（`:2`）和票的 `:245` 都寫明要用拋棄式 clone。
  - 留下的變更在 `git status` 看得到。變異 A、B、C 也正是那幾個測試會抓的外漏，所以一般會被看見。
  - 唯一抓不到的是 `none` 搭配 `ada.github.io/my-range` 時改掉的 `SITE_ORIGIN`：它仍符合 origin 文法，測試照樣會過。不過要誤 commit 進去，還得再經過 PR review。
  - 這和 T-0085 C9 的判定一樣，是「操作衛生，嚴重度資訊」。
- **建議**：值得做，成本低。
  - 寫入改包在 try/finally 裡。
  - 開始前檢查 `git -C <target> status --porcelain` 是空的，並確認目標不是 `HERE` 所在的 repository。

##### SEC-2：`npx vitest` 可能自動安裝沒鎖版本的套件

- **候選的說法屬實**：
  - `:27` 沒有加 `--no`，也沒有指定 `stdin`，子行程會繼承 stdin。依 npm exec 的文件，stdin 不是 TTY 時視同 `--yes`。這是推論，沒有實測。
- **前提很窄**：
  - 只有 clone 裡找不到本地的 vitest 時才會下載。docstring（`:4`）要求先裝好 `node_modules`，而裝好時會用本地鎖定的版本。
  - 真正的風險是 npm registry 或 vitest 套件被入侵。這屬於 0006 B2 列在威脅模型外的情境，也落在 hard exclusion 11（只供測試用）。
  - 環境變數傳給子行程，和平常執行 `pnpm test` 相同；依 precedent 3，環境變數是可信的值。
- **判定**：不是弱點，是強化建議。
- **建議**：值得做。repository 已有前例：T-0085 C8 處理同一個問題，改成 `npx --no`，子行程也不繼承 stdin（`security-T-0085.md:21`、`:328`）。這次沒有照前例做。

##### SEC-3：在任意目錄執行該目錄的程式碼；REF 可被當成 git 選項

- **機制屬實**：`:18` 是 `git show f'{ref}:{path}'`。若 REF 以 `--output=` 開頭，確實會被 git 當成選項。
- **為何是誤報**：
  - REF 和目標目錄都是 CLI 參數，依 precedent 3 是可信的值。能控制參數的人本來就能執行任何指令。
  - 在目標目錄執行它的 vitest，本來就是這支工具的用途。
  - 補充：所有 import 都在 `:8-10`，也就是 chdir 之前；而且 `python3 <路徑>` 的 `sys.path[0]` 是腳本所在的目錄，不是 cwd。所以 T-0085 C8(b) 那種「cwd 裡同名的 `.py` 蓋掉標準庫」的問題，這裡不存在。
- **建議**：可選。加 `--end-of-options`，或先用 `rev-parse --verify` 解析 REF，成本低，價值也低。

##### SEC-4：`tests/` 以外的程式會進到每個靶場

- **散佈屬實，我另外查證過**：`.gitattributes:3-6` 只對 `.proj.specs/**`（`OPEN-QUESTIONS.md` 除外）、`.proj.tickets` 和 `create-wxl` 設 `export-ignore`。`docs/reviews/` 沒有被排除，`create-wxl/src` 和 `scripts/` 也沒有排除它的規則。所以 checks.py 和 probe.ts 會隨 archive 進到每個新建或升級的靶場。
- **為何沒有安全影響**：沒有任何東西會自動載入或執行它們。
  - vitest 的 include 只有 `tests/**/*.test.ts` 和 `chall-wasm/**/*.test.ts`（`vitest.config.ts:61`）。
  - `tsconfig.json` 的 include 不含 `docs/`。
  - VitePress 的 `srcDir` 是 `platform`（`config.mts:34`），`docs/` 不會被發布到網站。
  - `quality-gates.yml` 的 prose-audit 只看 `*.md`（`:156`）。
  - 它們只會在有人手動執行時才有作用，也就是回到 SEC-1、SEC-2 的情境。
- **值得使用者知道的事實，不是安全問題**：
  - `.gitattributes:1` 的註解寫明要讓 upstream 自己的紀錄不進到靶場（"keep upstream's own records out of ranges"），但 `docs/reviews/` 沒有被排除。這是既有的缺口：`docs/reviews/security-T-0028.md` 已經會散佈出去。
  - 這次第一次讓可執行檔走上這條路。repository 的前例腳本（例如 `checks-T-0091.py`）都放在 `.proj.specs/<epic>/review/`，那裡有 `export-ignore`。
  - M4 的原文是「no file outside `tests/` changes」（票 `:49`）。M-5（票 `:240`，候選寫的約 `:171` 是 diff 的行號）把它解讀成「`tests/` 以外沒有程式或產品檔案變更」。但 checks.py 和 probe.ts 本身就是程式，所以 M4 的勾選（`:61`）連 M-5 的解讀都不符合。
- **建議**：交給使用者裁決。選項有：
  - 把兩支程式移到有 `export-ignore` 的位置。放在 `.proj.tickets/` 底下是否符合 tracker 的設定，我沒有查證。
  - 只把它們的內容寫進紀錄。
  - 修改 M4／M-5 的文字並取消勾選，等使用者確認。

  替 `docs/reviews/` 加上 `export-ignore` 是 `tests/` 以外的產品變更，會和 M4 衝突，應該另開票。

##### SEC-5：probe 與 checks 會占用 CPU 和磁碟

- 這落在 hard exclusion 1 與 4（DoS、資源耗盡），而且只發生在拋棄式 clone 裡的測試工具。
- 我也查了機制：`probe.ts:44-48` 的 interval 只在 X 模式下、`window` 消失之後才寫入，寫到 worker 結束為止。票裡量到 worker 只多活約 0～39 ms。`checks.py:62` 的 busy interval 有 `unref()`，而且只在設定 `BUSY` 時才啟動。
- 判定為誤報，不必修。

##### SEC-6：percent-encoding 過的外漏抓不到

- 元件經 `withBase` 外漏時是直接串接字串，不會編碼。真正抓外漏的是前面的 `toEqual`，票的變異表也記錄了這一點。
- 這是只限測試的檔案（hard exclusion 11），base 外漏本身也不是安全問題。判定為誤報。

##### SEC-7：守護測試只鎖住 origin 文法

- `ShortLinkShare.test.ts:134` 直接斷言靶場實際的 `SITE_ORIGIN` 不含 `MADE_UP_BASE`，而這正是外漏測試唯一依賴的前提。測試裡的 base 是 mock 的，靶場真正的 base 不會進到這些測試。所以就算 `REPO_NAME_RE` 日後放寬，各靶場的 CI 也會在 `:134` 直接報出來。
- 我確認過 `fork-init.ts:153`、`:159`、`:165` 這三組文法目前都不含 `+`，`madeUpBase.ts` 的註解是對的。
- 判定為誤報。

##### SEC-8：unmount 之後還會設計時器

- 我讀過 `ShortLinkShare.vue:110-118`、`:128`，候選說的屬實，但這是既有程式碼，不在這次 diff 內，也沒有安全影響。票裡已列為 M-4，只記錄、不改。
- 判定為不屬於這次。

#### 第一輪漏掉的部分

我**沒有找到可利用的新問題**。另外補充我檢查過、但沒有發現問題的項目：

- **checks.py 的模組載入**：import 都在 chdir 之前，也沒有用 `python3 -` 執行，所以不會載入 cwd 裡被放置的模組，與 T-0085 C8(b) 的情況不同。
- **`ThreadPoolExecutor(2)` 同時跑兩組**：兩組寫的是各自的 out 檔，`CONFIG` 在開始前就寫好，沒有競爭問題。
- **新的守護測試會不會在合法的靶場紅燈**：`fork:init` 的三組文法都拒絕 `+`。只有老師手動把 `SITE_ORIGIN` 改成包含 `/made+up` 才會紅，這屬於老師自己造成的。
- **資訊外洩**：票裡只有 CI run 編號、commit 雜湊和 `gh run view` 指令，沒有路徑、帳號或憑證。

**沒有涵蓋的部分**：

- 相依套件掃描。
- 可用性與 rate limiting。
- npx 在非 TTY 時的實際行為（只依文件推論）。
- 實際執行或重現。
- 跨票的串連分析，這留到 epic 結案時做。

#### 相關檔案

- `docs/reviews/T-0092/checks.py`
- `docs/reviews/T-0092/probe.ts`
- `.gitattributes`
- `.proj.tickets/maintenance/T-0092-first-ci-run-of-a-range.md`
- `.proj.specs/0011-choosing-the-primary-locale/review/security-T-0085.md`
- `tests/unit/components/ShortLinkShare.test.ts`
- `scripts/fork-init.ts`
