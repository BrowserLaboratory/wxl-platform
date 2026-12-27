# T-0086 第 7 階段 security review

## 範圍

- **依據**：`.claude/skills/security-review/SKILL.md`（專案版，明確讀過），以及它的 `references/upstream-security-review.md`、`docs/agents/review.md`、ADR-0005。
- **讀的 commit**：`35cf7a3a540018571de6c43a531e3c84e1375b60`，也就是第 6 階段修正之後；base 與 merge-base 都是 `1d873d846f4d3e743ec883c142dcc61e2eca8415`。branch `tickets/T-0086/create-translation-command`。只有 committed diff，沒有 pending 或 untracked。
- **做法**：一個 `harness-reviewer` 列候選，另一個獨立的 `harness-reviewer` 過濾誤報。兩者都只能讀檔；diff 由這個 session 先存成檔案。SEC-1、SEC-2 由這個 session 用真正的指令實測。
- **之後的程式變更**：沒有。這份報告之後，這個分支只改文件與紀錄；用 `git diff --stat 35cf7a3 HEAD -- scripts tests package.json` 確認沒有輸出。

## 結論

13 個候選，都是 LOW 或 INFO；獨立過濾之後，**沒有確認任何由這份 diff 新增或變嚴重的安全缺陷**。這只說明檢查過的範圍，不代表整個專案安全。

| 候選 | 判定 | 處置 |
|---|---|---|
| SEC-1 說明頁的 YAML key 與解析器訊息原樣印到終端機 | 駁回：`challenge:validate` 原本就印同樣的位元組（實測） | 記為殘留（traceability「Trust boundaries」）；列為候選票，修法在 `checkBrief`，會一起改變 `challenge:validate` 與 hook 的輸出 |
| SEC-2 參數的控制字元 | 駁回：參數由執行者自己給 | 不改 |
| SEC-3 slug 為 `dist` 時經由連結讀到 repository 外 | 安全面駁回；spec 的句子不準確，**確認** | 更正 spec 的句子（第 4.6 版）；程式併入 `dist` 候選票 |
| SEC-4、SEC-5、SEC-11 同一使用者的 race、hard link | 駁回：D24 已寫明不涵蓋 | 不改 |
| SEC-6 狀態 3 的訊息可能叫人刪掉不是這次建的東西 | 安全面駁回（沒有攻擊者能造成）；正確性**確認**，也用真正的指令重現了 | **要使用者決定**：修法會改變理由 8 的條件或狀態 3 的字串，見票的 Comments。在那之前記在 Limits |
| SEC-7 系統訊息帶絕對路徑 | 駁回：spec 接受 | 不改 |
| SEC-8 產生器訊息的 C1 控制字元 | 駁回：既有程式 | 併入 SEC-1 的候選票 |
| SEC-9 agent 讀取輸出 | 駁回 | 提醒 T-0089：狀態 3 時 skill 不可自動刪除，要先問使用者 |
| SEC-10 內容出現在第二個網址 | 駁回：TB4 的預期行為 | 不改 |
| SEC-12、SEC-13 巨大輸入、輔助腳本 | 駁回 | 不改 |
| N-1（過濾時新發現） | 不是安全問題：race 時理由 8 可能留下空的上層資料夾 | 記在 Limits |

**沒有涵蓋**：相依套件的弱點掃描、可用性與流量限制、Windows、各終端機對跳脫序列的實際反應、跨票的 chain analysis（epic 收尾時做）。

## 實測（SEC-1、SEC-2）

在拋棄式 clone（同一個 commit）把主語系說明頁的 key 寫成 `"\e]0;x\a\nfake line"`，執行 `node --experimental-strip-types scripts/create-translation.ts --name staff-only --locale en`：exit 1，stderr 含原始的 ESC、BEL 與換行。解析器引用的那一行含 ESC 時也一樣；`node --experimental-strip-types scripts/challenge-validate.ts staff-only` 對同一份檔案印出同樣的位元組。`--<ESC>[31mx` 與 `--name <U+009B>31m` 也原樣印出。

---

# 候選清單（原文）

# T-0086 第 7 階段 security review：candidate pass（候選清單）

## 範圍

- Worktree：`<worktree>`，branch `tickets/T-0086/create-translation-command`
- Base `1d873d846f4d3e743ec883c142dcc61e2eca8415`（merge-base），HEAD `35cf7a3a540018571de6c43a531e3c84e1375b60`
- Git 狀態全部取自 parent 給的 `<scratchpad>/sec/manifest.txt`：pending 為空、untracked 為空，只有 committed diff。我沒有 shell，沒辦法自己跑 Git 核對，所以這一點照 parent 提供的資料記錄。
- 讀過的檔案：
  - packet 裡的 `code.diff`
  - `scripts/create-translation.ts`（HEAD）
  - 相依的程式：`scripts/challenge-validate.ts`、`scripts/generate-redirects.ts`、`scripts/challenge-numbers.ts`（訊息部分）、`.vitepress/source-layout.ts`、`.vitepress/primary-locale.ts`、`.vitepress/layout-error.ts`、`.vitepress/locales.ts`、`.vitepress/challenge/shortLink.ts:95`、`.vitepress/config.mts:57`、`.gitignore`
  - `node_modules/yaml/dist/public-api.js`、`errors.js`
  - 兩支輔助腳本：`mutations-T-0086.py`、`probe-T-0086.mjs`
  - 需求文件：traceability 的 D15–D18、D24、Canonical strings、reasons table、Trust boundaries
  - 紀錄：ticket 的 Limits、code-review-T-0086 與它的 disposition
- 判斷依據：下面的結論都來自讀程式碼，沒有實際執行或重現任何情境。
- 照指示，每個候選都列出來，包括上游方法論說要略過的；我不判定自己的候選是不是 false positive。嚴重度用 HIGH／MEDIUM／LOW／INFO，信心是 0–1 的分數。
- ADR-0005：這張票改的是 platform 的腳本，不是題目的 `src/`，所以沒有「預期中的漏洞」可以豁免（ADR-0005 第 4 類）。

---

## 候選

### SEC-1　主語系說明頁前置資料的內容未經跳脫就印到終端機（控制字元、換行）
- **位置：**
  - `scripts/create-translation.ts:171`（`refuse(check.message)`）
  - `scripts/challenge-validate.ts:131`（`invalid YAML: ${outcome.message}`）
  - `scripts/challenge-validate.ts:141`（`carries key(s) ${extra.join(', ')}`）
  - `scripts/challenge-validate.ts:83`（`parseYamlStrict` 回傳 `doc.errors[0] ?? doc.warnings[0]` 的 message）
- **類別：** terminal escape／output injection（CWE-150）
- **嚴重度：** LOW（若終端機允許 OSC 52 寫入剪貼簿，可升為 MEDIUM）
- **信心：** 機制 0.85；實際可利用性 0.5
- **攻擊者與前提：** 能把內容放進 range 工作樹裡主語系說明頁的人，例如：
  - 老師在本機 checkout 的學生或協作者 PR
  - 共同出題者
  - 經 `range:upgrade` 合併進來的上游內容

  說明頁必須刻意寫成檢查不過（觸發理由 9）。受害者是在這份工作樹上執行 `pnpm create:translation` 的人或 agent。
- **資料與控制流：** 說明頁的位元組 → `checkBrief` 用 `readFileSync(..., 'utf-8')` 讀入 → `parseMd` → `parseYamlStrict`。這之後有兩條路會原樣進到 `run` 的 `err(...)`，再寫到 `process.stderr`：
  1. 多出來的 key 名稱。YAML 雙引號字串支援 `\e`、`\x1b`、`\u009b`、`\n` 等跳脫，可以產生 ESC、C1 控制字元與換行。
  2. `yaml` 的錯誤訊息。`prettyErrors` 預設為 true，見 `node_modules/yaml/dist/public-api.js:12,54-56`；`errors.js:55` 會在 message 後面接上 `:\n\n${lineStr}\n${pointer}`，也就是原文那一行，最多約 80 字元。
- **影響：** 可以讓終端機做這些事：
  - 改視窗標題
  - 清掉或覆寫前面的行，偽造一行「✓ Translation skeleton created」（結束碼仍是 1）
  - 在 iTerm2、kitty、WezTerm 等允許的設定下，用 OSC 52 寫入剪貼簿，誘使使用者貼上指令

  若讀取者是 agent，也會直接把這段文字吃進 context（見 SEC-9）。
- **證據：**
  - 專案自己已經有對應的防護模式：S50／TB-S4 的 `escapeName`（`generate-redirects.ts:583-589`），以及 D140 的 `jsonStringifyEscaped`（`layout-error.ts:16-43`，連 0x7F–0x9F 都跳脫）。
  - 0010 的 CT-05 把「YAML 警告未跳脫就到終端機」記成殘留問題（`traceability.md:381`）。
  - 這次是一條新的路徑：說明頁 → create:translation 的 stderr。`challenge:validate` 本來就有同樣的輸出，不是新問題；但這次的 `export`（`challenge-validate.ts:125`）讓它多了一個呼叫端。
  - spec 規定理由 9 印「that check's message」，所以目前的寫法符合 spec，同時也繼承了這個風險。
- **修正建議：**
  - 印出前用 `jsonStringifyEscaped`／`escapeName` 處理 key 名稱與解析器訊息，只保留訊息結構本身的換行；或對 `parseDocument` 設 `prettyErrors: false`，再把位置以數字印出。
  - 若決定不修，至少在 spec 的 Trust boundaries 記成像 CT-05 那樣的殘留問題。

### SEC-2　命令列參數裡的控制字元在理由 1–3 未完全跳脫
- **位置：**
  - `scripts/create-translation.ts:49,132`：`parseArgs` 的訊息原樣印出，Node 的 `Unknown option '<raw>'`、`Unexpected argument '<raw>'` 都含原始文字
  - `:52`、`:56`：`JSON.stringify(values.name / values.locale)`
- **類別：** terminal escape
- **嚴重度：** LOW
- **信心：** 機制 0.9；實際可利用性 0.3
- **攻擊者與前提：** argv 由執行者自己給；只有在 agent 或腳本把不受信任的文字（例如 issue 標題）當參數傳進來時才有風險。上游的 Precedent 3 認為 CLI 參數是可信的。
- **流程：** argv → `parseArgs` 丟出錯誤 → `err(\`Error: ${message}\`)`。`JSON.stringify` 只跳脫 U+0000–001F、`"`、`\` 與 lone surrogate，不跳脫 DEL（0x7F）、C1（0x80–0x9F，例如 U+009B CSI）和 bidi 控制字元（U+202E 等）。
- **影響：** 跟 SEC-1 同類，但只會影響執行者自己。
- **證據：** 專案已有的 `jsonStringifyEscaped` 會跳脫 C1，這裡卻用 `JSON.stringify`（spec 的 reasons table 明文這樣規定）；`parseArgs` 的訊息則完全沒有處理。
- **修正建議：** 理由 2、3 改用 `jsonStringifyEscaped`（同時改 spec）；理由 1 的 `parseArgs` 訊息整段跳脫後再印。

### SEC-3　slug 叫 `dist` 時，版面檢查看不到上層連結，讀取會沿著連結讀到 repository 外面
- **位置：**
  - `.vitepress/source-layout.ts:12-20,87`：`isExcludedDir` 在檢查連結之前就 `continue`
  - `scripts/create-translation.ts:154,157,166-167`：`isMissing` 只對最後一層做 `lstat`；`readFileSync` 與 `checkBrief` 會跟隨上層連結
- **類別：** 跟隨連結讀取，越過 repository 邊界（CWE-59／CWE-61）
- **嚴重度：** LOW
- **信心：** 機制 0.8。probe 已量到這一點：`probe-T-0086.mjs:67` 在 `platform/en/challenge/dist` 放連結時，PL-E07 不會擋。
- **攻擊者與前提：** 能在 checkout 裡放 symlink 的人。git 會原樣 commit 和 checkout symlink，所以惡意 PR 可以帶 `platform/zh-TW/challenge/dist -> ../../../../<外部路徑>`，再加上 `platform/challenge/dist/challenge.yaml`（這個也可以是連結）。`dist/` 在 `.gitignore:9` 裡，PR 作者得用 `git add -f`，但 checkout 已追蹤的檔案時 `.gitignore` 不起作用。受害者需要執行 `create:translation --name dist --locale <L>`。
- **流程：**
  1. `SLUG_GRAMMAR` 接受 `dist`。
  2. 版面檢查略過 `zh-TW/challenge/dist`。
  3. `isMissing(.../dist/index.md)` 的 `lstat` 經過上層連結找到一般檔案。
  4. `readFileSync` 讀到 repository 外的內容。
  5. 內容通過 `checkBrief` 與 fence 檢查後，寫進 `platform/<L>/challenge/dist/index.md`。
  6. `writeRedirects` 把短連結指到那裡。

  宣告端的 `platform/challenge/dist` 也一樣不會被版面檢查看到。
- **影響：** 只有長得像說明頁的外部檔案會被複製進 repo，例如旁邊另一個私人 range 還沒公開的說明頁。降低影響的因素：
  - 目標路徑被 `.gitignore` 的 `dist/` 忽略，要 `-f` 才 commit 得進去
  - VitePress 一般不掃描 `dist`，這點我沒有驗證

  另外，`_redirects` 會指向一個永遠不會建出來、也被 git 忽略的頁面，這是功能上的副作用。
- **證據：** traceability 第 386–387 行寫「after the layout check refused links in the page folders」，對 `dist` 這個 slug 不成立；ticket `:193,195` 與 code review 的 P-7 已承認這一點，處置是「不改，記在 Limits」。
- **修正建議：**
  - 在 `readArgs` 拒絕版面檢查會略過的 slug（`dist`；其他規則文法本來就擋掉了）；或
  - 對來源與宣告的每一層上層都做 `lstat` 檢查，不是連結才繼續；或
  - 讀檔用 `realpath`，並確認結果仍在 `root/platform` 底下。

### SEC-4　說明頁讀了兩次，驗證過的位元組和實際複製的位元組可能不同（TOCTOU）
- **位置：** `scripts/create-translation.ts:157,166,167`。`isMissing` 先 `lstat`，接著 `readFileSync` 讀一次，`checkBrief` 又自己讀一次。
- **類別：** race condition／TOCTOU（CWE-367）
- **嚴重度：** LOW
- **信心：** 0.5
- **攻擊者與前提：** 在指令執行期間能同時寫工作樹的本機行程，通常就是同一個使用者。
- **流程：**
  - 在 `lstat` 和 `readFileSync` 之間，把說明頁換成指向外部的連結：最後一層連結會被跟隨。
  - 或者在兩次讀取之間換掉內容：複製的位元組沒經過 `checkBrief`。
- **影響：** D16 承諾「先通過 check，所以骨架也會通過」，這個保證會失效（例如帶入不允許的 key）；在極端情況下，外部檔案內容會被寫進 repo，前提是它有一行 `---`。
- **證據：** disposition P-14「兩次讀取之間被改掉的情況和 D24 的限制同類」，處置是不改。
- **修正建議：** 只讀一次，把同一份 Buffer 交給檢查（需要替 `checkBrief` 加一個接受內容的版本）；讀檔時用 `O_NOFOLLOW` 開檔，再對 fd 做 `fstat`。

### SEC-5　寫入端的 check-then-use：上層或剛建好的資料夾可以被換成連結
- **位置：**
  - `scripts/create-translation.ts:140`（版面檢查）→ `:184`（`mkdir(dirname, {recursive:true})`，遇到已存在的目錄連結會沿用）→ `:189`（`mkdir(folder)`）→ `:190`（`writeFile(..., {flag:'wx'})`；`wx` 只保護最後一層，上層連結照樣會被跟隨）
  - `scripts/generate-redirects.ts:394-402,464-467`（`refuseLinkedTarget` 用 `lstat` 檢查之後，`writeFileSync` 才寫入）
- **類別：** TOCTOU、跟隨連結寫入
- **嚴重度：** LOW
- **信心：** 0.4
- **攻擊者與前提：** 能同時寫 `platform/<L>/` 或 `platform/public/` 的本機行程。
- **流程：** `mkdir(folder)` 成功後，把 `folder` 改名移走，原處放一個指向外部目錄的連結 → `wx` 在外部目錄新建 `index.md`，不會覆寫既有檔案。`_redirects` 在 `lstat` 之後被換成連結時，`writeFileSync` 會覆寫連結指向的外部檔案。
- **影響：** 在 repo 外新建檔案；`_redirects` 那條路可以覆寫外部檔案。
- **證據：** D24 自己承認「Nor does it cover a link put in place between the check and the write, or a hard link」；ticket `:190` 也列為沒有測試。
- **修正建議：** 先 `open` 目錄 fd 再以相對路徑建立（Node 沒有 `openat`，可以改用 `mkdtemp` 建在目標旁邊再 `rename`）；`_redirects` 先寫暫存檔再 `rename`，`rename` 會取代連結本身，不會寫穿到目標。

### SEC-6　狀態 3 的訊息叫人「delete it」，但在兩種失敗情況下那個資料夾不是這次執行建的
- **位置：**
  - `scripts/create-translation.ts:176-182`（訊息）
  - `:183-187`（`mkdir(dirname)` 失敗）、`:188-193`（`mkdir(folder)` 失敗）
  - `:99-105`（`isTaken` 遇到任何 `lstat` 錯誤都回傳 false）
- **類別：** 不安全的操作指示，可能刪掉他人的資料
- **嚴重度：** LOW
- **信心：** 邏輯 0.7；實際發生 0.35
- **攻擊者與前提：** 不需要攻擊者。只要上層資料夾「列得出、進不去」（`lstat` 是 EACCES），或者另一個行程在 `isTaken` 之後建立了這個資料夾，而本次的 `mkdir` 以非 EEXIST 的錯誤失敗。
- **流程：** `failed()` 不管失敗出在哪一步，都說「If `<folder>/` exists now, this run made it: delete it」。但 `mkdir(dirname)` 或 `mkdir(folder)` 失敗時，本次執行一定沒有建出 `<folder>`；那時若它存在，必定是原本就有或別人建的。
- **影響：** 照訊息操作的人，或照 wxl skill 自動處理狀態 3 的 agent（D19 的 Step 8），可能 `rm -rf` 掉既有的翻譯或圖片，違反 D17「existing translation is never touched」的精神。另外，`mkdir -p` 建出的上層資料夾在訊息裡沒有被點名（code review 的 P-3）。
- **證據：** code review 的 P-5、P-3；disposition 都是「不改」。
- **修正建議：** 記一個 `madeFolder` 旗標，只有 `mkdir(folder)` 成功之後才印「this run made it: delete it」，其他情況改印「nothing was made at `<folder>`」；`isTaken` 只把 ENOENT 當成「沒有東西」，其他錯誤以理由 8 或狀態 1 拒絕。

### SEC-7　訊息裡帶出絕對路徑（家目錄與使用者名稱）
- **位置：**
  - `scripts/create-translation.ts:141-144`：理由 4 遇到非 `SiteLayoutError` 時印 `Error: ${message}`，例如 `lstat '/Users/<name>/…/platform'`
  - `:200-205`：狀態 2 印出 `writeFileSync` 的訊息，例如 `open '/…/platform/public/_redirects'`
- **類別：** 資訊揭露（CWE-209）
- **嚴重度：** LOW／INFO
- **信心：** 機制 0.9。測試 T1 (13) 與 T8 (25) 的「cannot be opened」「no platform/public/」就斷言了這種訊息。
- **攻擊者與前提：** 輸出被貼進 PR、issue、CI log 或 agent transcript 時，旁人可以看到。
- **影響：** 揭露本機的使用者名稱和目錄結構。
- **證據：** spec 明文接受（「a message of the file system keeps its own」）。
- **修正建議：** 把訊息裡的 `root` 前綴換成 `.`，或只印 `code` 加上 repository 內的相對路徑。

### SEC-8　狀態 2 原樣轉述產生器的訊息：其他題目宣告裡的值只經過 `JSON.stringify`
- **位置：** `scripts/create-translation.ts:202`；`scripts/challenge-numbers.ts:118`（`has number ${JSON.stringify(e.value)}`）
- **類別：** terminal escape（C1／DEL）
- **嚴重度：** LOW／INFO
- **信心：** 0.4
- **攻擊者與前提：** 能在任何一題的 `challenge.yaml` 裡放一個非整數的 `number`，例如含 U+009B 的字串。
- **流程：** `writeRedirects` → `numericRules` → `checkChallengeNumbers` 的訊息 → stderr。ESC 會被 `JSON.stringify` 跳脫，C1 與 DEL 不會。
- **影響：** 在 UTF-8 終端機上大多無害，有少數終端機會解讀 C1。這是既有的程式碼，這次多了一個呼叫端。
- **修正建議：** 改用 `jsonStringifyEscaped`。

### SEC-9　agent 或自動化會讀這道指令的輸出（D19：wxl-create Step 8）
- **位置：** `scripts/create-translation.ts:171,178-179,195-196`
- **類別：** 間接 prompt injection；agent 照著做的指示
- **嚴重度：** INFO（上游方法論 #14 排除這一類，這裡仍列出）
- **信心：** 0.3
- **攻擊者與前提：** 同 SEC-1。之後的票會讓 skill 呼叫這道指令，目前 `.claude/skills` 與 `.github/workflows` 裡都還沒有引用（我用 grep 確認過）。
- **流程：** 理由 9 的 stderr 帶有說明頁裡的文字（key 名稱、原文行）；骨架本身就是說明頁全文，翻譯時 agent 一定會讀它（TB4）。狀態 3 的「delete it」是會被 agent 照做的指令（SEC-6）。
- **影響：** 說明頁作者可以對執行翻譯的 agent 下指令。
- **修正建議：** skill 端把指令輸出和骨架內容標成資料、不是指示；狀態 3 的處理在 skill 裡要求先問使用者，不自動刪除。

### SEC-10　TB4：說明頁內容出現在第二個網址，也會在建置時執行
- **位置：** `scripts/create-translation.ts:67-77,190`
- **類別：** 內容複製到新的頁面與建置（預期行為）
- **嚴重度：** INFO
- **信心：** 0.2
- **流程：** 主語系說明頁的位元組（包括 Markdown 裡的原始 HTML、Vue 的 `<script setup>` 與 `{{ }}`）原樣寫進 `platform/<L>/challenge/<slug>/index.md`。VitePress 會在建置（SSR，跑在 CI 或老師機器上）和瀏覽器裡多執行一次。短連結也會立刻指過去（GLOSSARY 的 `_Avoid_`）。內容不會進到 `_redirects`：產生器只用 slug 和 number。
- **影響：** 同一位作者、同一個網站，沒有新的權限；TB4 也把它定為預期。這裡列出只是為了完整涵蓋。
- **修正建議：** 不需要；只要確認 TB4 那一列「What it does not protect: —」維持原意即可。

### SEC-11　`_redirects` 是 hard link 時會寫穿到外部檔案
- **位置：** `scripts/generate-redirects.ts:398-400,467`，由 `create-translation.ts:199` 新呼叫。
- **類別：** 跟隨連結寫入（hard link）
- **嚴重度：** LOW
- **信心：** 0.3
- **攻擊者與前提：** 能在本機建立 hard link 的人。git checkout 不會產生 hard link。
- **影響：** 外部檔案會被截斷，換成 `_redirects` 的內容。
- **證據：** D24 明文排除。
- **修正建議：** 先寫暫存檔再 `rename`；或 `lstat` 時也檢查 `nlink === 1`。

### SEC-12　巨大或奇怪的輸入（DoS；上游方法論排除這一類）
- **位置：**
  - `scripts/create-translation.ts:166-167`：說明頁整個讀進記憶體兩次，大小沒有上限
  - `:140` 與 `generate-redirects.ts:463`：版面檢查一次執行走兩遍整個 `platform/`
  - `challenge-validate.ts:95`：YAML 巢狀太深時丟出 RangeError，被 `:168-170` 標成「could not be read (unknown)」（code review 的 P-14）
- **嚴重度：** INFO
- **信心：** 0.3
- **已確認沒問題的部分：**
  - `SLUG_GRAMMAR` 有 `^` 錨定，回溯是線性的
  - `parseMd` 的正規表示式有錨定，也是線性的
  - `maxAliasCount: 100` 擋住別名展開
  - 長度 300 的 slug 走 ENAMETOOLONG，得到理由 6
  - 版面檢查不跟隨連結，所以不會無限迴圈；連結迴圈在讀取時得到 ELOOP，走理由 9
- **修正建議：** 視需要替說明頁加大小上限；P-14 的 catch 範圍可以縮小。

### SEC-13　輔助腳本（不是產品程式碼，列出供參考）
- **位置與觀察：**
  - `mutations-T-0086.py:139`：把真正的 `node_modules` 連結進暫存副本，`:145` 在副本裡跑 vitest。vitest 的 cache 可能經由這個連結寫進真正 checkout 的 `node_modules/.vite`，四個 job 會同時寫同一份。這跟檔頭「The checkout is only read」不一致。我沒有核對 `vitest.config.ts` 的 cache 設定。
  - `mutations-T-0086.py:135-138`：所有路徑都相對於 cwd；從別的目錄執行，會複製並執行那個目錄裡的程式碼。
  - `mutations-T-0086.py:198-200`：`shutil.rmtree` 放在 `finally`，SIGKILL 時暫存副本會留下來。`rmtree` 不會跟隨副本裡的 `node_modules` 連結，不會刪到真正的 repo。
  - `probe-T-0086.mjs:10-16`：`REPO = resolve('.')`，會 import 並執行 cwd 底下的 TS。
  - `probe-T-0086.mjs:85`：清理不在 `finally` 裡，中途出錯時暫存目錄會留下。
  - `probe-T-0086.mjs:82`：`spawnSync('python3', [...])` 以陣列傳參數，沒有 shell injection；cwd 是暫存副本。
  - `probe-T-0086.mjs:71`：symlink 只建在暫存樹裡，`rmSync` 不會跟隨。
  - 暫存目錄都用 `mkdtemp`（權限 0700），不會讓其他使用者搶先建立。
- **類別：** 開發工具的衛生問題
- **嚴重度：** INFO
- **信心：** 0.3
- **修正建議：** 讓 vitest 的 cache 指到副本裡，例如設 `--cache.dir` 或 `VITEST_CACHE_DIR`；腳本開頭確認 cwd 是 repo root；probe 的清理改放進 `try/finally`。

---

## 檢查過、沒有候選的部分

- **用 `--name` 或 `--locale` 做 path traversal：** 不成立。
  - slug 文法 `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$` 排除了 `/`、`\`、`.`、空白與大寫。
  - locale 必須在 `LOCALES` 清單裡，用 `includes` 比對，所以 `toString`、`__proto__` 都不會通過。
  - `SKELETON_NOTE[locale]` 只取已知的 key。
- **目標路徑的連結（slug 不是 `dist` 時）：**
  - `platform`、`platform/<L>`、`platform/<L>/challenge`、目標資料夾、來源資料夾、來源說明頁本身，都由 PL-E07 或 `isTaken`／`isMissing` 的 `lstat` 擋下。
  - 在不分大小寫的檔案系統上，`DIST`、`EN` 這類名字不在略過清單裡，照樣會被檢查。
  - `wx`（O_CREAT|O_EXCL）不跟隨最後一層的連結，包括 dangling link。
- **目標是 `dist` 時的寫入端：** 目標資料夾若已經是連結或已存在，`isTaken` 會以理由 8 拒絕。
- **`_redirects` 的內容：** 只來自 slug（產生器先用 `slugFaults` 檢查文法）、number 與固定字串，不含說明頁的內容。D24 的五種連結或目錄情況都以狀態 2 結束（測試 L13）。
- **PL-E07～E10 的路徑：** 經過 `jsonStringifyEscaped`；PL-E01～E06 不含檔案內容。
- **狀態 0 與狀態 3 的訊息：** 只由 locale 和 slug 組成，兩者都已通過檢查。
- **`codeOf`：** 只印錯誤代碼，不印訊息；HEAD 版本已處理 `undefined`（P-13 已修）。
- **`parseArgs`：** 預設 strict，不接受 positional 參數。
- **直接執行的判斷**（`:211-215`）：只影響指令會不會跑，跟安全無關。
- **測試檔：**
  - 所有樹都建在 `os.tmpdir()` 底下，用 `mkdtemp` 建立。
  - 會改權限的案例都在 `finally` 裡還原。
  - `afterEach` 的 `rmSync` 不跟隨指向外部的連結。
  - `afterAll` 確認真正的 `_redirects` 沒有被改。
  - `spawnSync` 以陣列傳參數。
  - 以 root 身分執行時，權限相關的案例會略過。
- **CI：** `.github/workflows` 沒有呼叫這道指令；`pnpm test` 會跑新的測試，但測試只碰暫存目錄。
- **`challenge-validate.ts` 的 `export`：** 只多了一個呼叫端，沒有改行為。
- **文件類變更**（README、CONTRIBUTE、GLOSSARY、challenge-pipeline）：沒有安全面的影響。

## 排除或無法核對的部分

- 我沒有 shell：沒有執行 Git、測試、mutation、probe，也沒有在任何終端機實際試 SEC-1、SEC-2 的跳脫序列。哪些終端機接受 OSC 52 寫入，是依一般知識判斷。
- VitePress 是否預設略過 `**/dist/**`：沒有讀它的原始碼確認。`.gitignore:9` 的 `dist/` 已確認。
- Windows：保留名稱（`con`、`nul` 等 slug 會通過文法）、反斜線、junction 的行為，都沒有核對；git 的 `core.protectNTFS` 應該會先擋住這類名稱，這點未驗證。
- 依賴套件的弱點掃描（`yaml` 等）、rate limiting：不在範圍內。
- 跨票的 chain analysis（例如 SEC-1、SEC-6 加上 D19 的 skill，再加上 SEC-9）：留給 epic 收尾時處理。

## 相關檔案

- scripts/create-translation.ts
- scripts/challenge-validate.ts
- scripts/generate-redirects.ts
- scripts/challenge-numbers.ts
- .vitepress/source-layout.ts
- .vitepress/layout-error.ts
- node_modules/yaml/dist/errors.js
- .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0086.py
- .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0086.mjs
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- tests/unit/scripts/create-translation-run.test.ts

---

# 獨立的誤報過濾（原文）

# T-0086 第 7 階段 security review：獨立 false-positive pass

## 範圍與做法

- Checkout：`<worktree>`。base `1d873d8`，HEAD `35cf7a3`，狀態 clean。這些都照 parent 提供的資料，我自己沒跑 Git。
- 變更範圍：從 `code.diff` 的檔頭確認，改到程式的只有三處。
  - `scripts/create-translation.ts`：新增。
  - `scripts/challenge-validate.ts`：`checkBrief` 加上 `export`，行為沒變。
  - `scripts/generate-redirects.ts`：只改註解。
  - 其餘是 `package.json` 的一行、文件和測試。
- 讀過的程式：
  - HEAD 的 `create-translation.ts`（全檔）
  - `challenge-validate.ts:1-200`
  - `.vitepress/source-layout.ts`（全檔）
  - `generate-redirects.ts:385-470`
  - `.gitignore:9`、`.vitepress/config.mts:57`
  - `node_modules/vitepress/dist/node/chunk-CCYAX98b.js:16335`：VitePress 預設 ignore `**/dist/**`
  - `.github/workflows/quality-gates.yml:117`：CI 會跑 `challenge:validate`
- 讀過的紀錄：
  - traceability：D15–D18、D24、Canonical strings、reasons table、Trust boundaries
  - ticket 的 Limits 與 Comments（含使用者的決定）
  - code-review-T-0086 的 P-3、P-5、P-7、P-14 和 disposition
- 判斷都是讀程式碼推理出來的。SEC-1、SEC-2 有 parent 的實測，其餘我都沒有執行。

**判定標準：** 必須是這個 diff 新增或變嚴重的安全缺陷，而且要有能跨過信任邊界的具體攻擊路徑。Precedent 3（CLI 參數可信）、排除 #8（理論上的 race）、#11（只供測試的檔案）、#12、#14 照上游方法論套用。ADR-0005 不適用：這是 platform 的腳本（第 4 類），不是題目的教學漏洞。

先說一件影響好幾題的前提：
- 能把內容放進 range 工作樹的人（PR 作者、共同出題者），同樣能改 `scripts/`、`package.json` 和 `.vitepress/`，而老師跑的每一道 `pnpm` 指令都會執行這些程式碼。
- git 不記錄目錄權限，也不會產生 hard link；它只會原樣 checkout symlink。
- 所以「同一個使用者的本機行程」和「工作樹內容的作者」都不算跨越新的邊界。只有 symlink 這條路是 PR 帶得進來的。

---

## SEC-1　說明頁前置資料原樣印到終端機（理由 9）

- **判定：駁回**：不是這個 diff 新增的缺陷。機制成立，算既有的殘留問題。
- **嚴重度：** LOW
- **信心：**
  - 機制 0.95（parent 已實測）
  - 「這個 diff 新增、而且可被利用」0.2
- **程式碼核對：**
  - `create-translation.ts:171` 原樣轉印 `check.message`。
  - 這段訊息來自 `challenge-validate.ts:131`（`invalid YAML: ${outcome.message}`，`yaml` 的 prettyErrors 會把原文那一行附上）和 `:141`（`extra.join(', ')`，key 名稱原樣印出）。
  - 兩處都沒跳脫。spec 的理由 9 規定印「that check's message」，所以程式照 spec 寫。
- **為什麼不算新增：**
  1. parent 實測過：`pnpm challenge:validate` 對同一份檔案，在這個 diff 之前就印出同樣的原始位元組。這次只多了一個呼叫端，前提條件（能寫說明頁）和輸出內容都一樣。
  2. 能寫說明頁的人通常也能改老師會執行的 `scripts/`，所以終端機跳脫序列沒有帶來新的能力。剩下的只有一種情況：老師只仔細看程式、不看 `.md`。即使這樣，前提是說明頁故意檢查不過（多出來的 key 或壞掉的 YAML），而 CI 的 `challenge:validate`（`quality-gates.yml:117`）會讓這種 PR 變紅。
  3. 在 D19 的 agent 流程裡，Step 8 要等 Step 7 的 validate 通過才會跑，所以理由 9 的「檢查不過」那一支在正常流程中碰不到。
- **殘留影響（記錄用）：**
  - 可以改視窗標題、偽造輸出行。結束碼仍是 1。
  - 有些終端機允許 OSC 52 寫入剪貼簿。kitty、WezTerm 的預設值我沒有實測。
- **與 spec 的落差：** TB4 那一列的「What it does not protect」寫的是「—」，但「說明頁 → 終端機」這條路實際存在。它和 TB2 記下的 CT-05 同一類，spec 沒有記。
- **修正放哪裡：**
  - 程式修正請開獨立票。要改的是 `checkBrief`／`parseYamlStrict` 的訊息格式（key 名稱用 `jsonStringifyEscaped`；`parseDocument` 設 `prettyErrors: false`，或把訊息整段跳脫），這會一併改變 `challenge:validate` 和 hook 的輸出，以及既有的標準字串，所以要 spec 決定。
  - 本票最多在 TB4 或 Limits 補一句殘留問題。

## SEC-2　argv 的控制字元（理由 1–3）

- **判定：駁回**
- **嚴重度：** INFO
- **信心：** 0.1（作為缺陷）
- **理由：**
  - parent 實測：機制成立，`parseArgs` 的訊息原樣印出，`JSON.stringify` 不跳脫 C1。
  - 但 argv 是執行者自己給的（Precedent 3），受害者就是攻擊者自己。
  - D19 的 skill 傳的是使用者說出的語系和 slug，不是外部文字。
  - `JSON.stringify` 是 reasons table 明文規定的寫法，這是 spec 的選擇。
- **修正：** 不需要。如果日後 skill 會把外部文字當參數傳進來，再在那張票裡處理。

## SEC-3　slug 為 `dist` 時，讀取經由上層連結讀到 repository 外面

- **判定：** 機制成立；作為安全缺陷**駁回**。另外有一個 spec 敘述不準確的問題，**確認**。
- **嚴重度：**
  - 安全面 INFO 到 LOW
  - 敘述不準確 P2
- **信心：**
  - 機制 0.9（`source-layout.ts:87` 的 `isExcludedDir` 在連結檢查之前就 `continue`；`create-translation.ts:157` 的 `lstat` 只看最後一層；`:166-167` 的讀取會跟隨上層連結）
  - 有實際攻擊價值 0.1
- **攻擊路徑：**
  1. 惡意 PR commit 一個 symlink：`platform/<P>/challenge/dist -> <外部目錄>`。
  2. 同時加上 `platform/challenge/dist/challenge.yaml`。
  3. 老師執行 `--name dist --locale <L>`。
- **為什麼沒有實害：**
  1. **讀到的內容出不去。**
     - 寫入的位置是 `platform/<L>/challenge/dist/index.md`，被 `.gitignore:9` 的 `dist/` 忽略，要 `git add -f` 才 commit 得進去。
     - VitePress 預設 ignore `**/dist/**`（`chunk-CCYAX98b.js:16335`），所以不會建置，也不會發布。
     - 攻擊者看不到老師本機的結果，除非老師自己強制 commit 再 push。
  2. **讀得到的檔案很有限。** 外部檔案必須通過 `checkBrief`：有前置資料、只有 title／description／layout、型別正確。實際上只有「另一個 range 的說明頁」這類檔案符合。
  3. **連結本身不是新的。** `challenge:validate` 對 `dist` 本來就會經由連結讀同一個路徑。
- **確認的部分：**
  - `traceability.md:386-387` 寫「after the layout check refused links in the page folders」，對 `dist` 不成立。
  - ticket Limits `:193,195` 已承認；Comments `:366` 也記下 `dist` 是本票範圍外的問題。不過這些是 master 的處置，不是使用者的決定。
  - 另有功能面的副作用：`_redirects` 會指向一個永遠建不出來的頁面。這是正確性問題。
- **修正放哪裡：**
  - 程式放 `dist` 那張候選票。最小修法是在 `SLUG_GRAMMAR`／`readArgs` 拒絕版面檢查會略過的名字，而目前只剩 `dist`。
  - 若要在本票擋讀取端，可以在 `:157` 之前對 `platform/<P>/challenge/<slug>` 做 `lstat`，要求它是目錄而且不是連結。但這需要一句新的標準字串，或擴大理由 7 的條件，屬於 spec 決定。
  - `traceability.md:386-387` 的句子本票可以直接改正。

## SEC-4　兩次讀取之間的 TOCTOU

- **判定：駁回**
- **嚴重度：** INFO
- **信心：** 0.1
- **理由：**
  - 要在 `lstat`、`readFileSync`、`checkBrief` 之間換掉檔案，必須是能同時寫工作樹的本機行程，也就是同一個使用者。沒有跨越邊界（排除 #8）。
- **我另外核對的部分：**
  - 不靠 race 的話，兩次讀的是同一份位元組：一次當 Buffer，一次以 UTF-8 解碼。
  - `parseMd` 的 lazy regex 和 `skeletonOf` 的 `indexOf('\n---', 4)` 都找第一個 `\n---`。
  - UTF-8 解碼器會把無效位元組換成 U+FFFD，不會吃掉後面的 ASCII，所以兩邊找到的 fence 位置一致。不 race 時沒有落差。
- **正確性面：** 同時有人改檔時，D16 的「先通過檢查，所以骨架也通過」不保證成立。這在 disposition P-14 已記錄。
- **修正：** 不需要。若要硬化，讓 `checkBrief` 接受內容參數，只讀一次。

## SEC-5　寫入端的 check-then-use

- **判定：駁回**
- **嚴重度：** INFO
- **信心：** 0.1
- **理由：**
  - 同樣要同一個使用者的並行行程。
  - D24 已明文排除「在檢查和寫入之間放進來的連結」。
  - `_redirects` 的 `lstat`→寫入（`generate-redirects.ts:398,467`）是 T-0084 的既有程式碼，這次只多一個呼叫端。
- **修正：** 不需要。暫存檔加 `rename` 可以留給 D24 的後續票。

## SEC-6　狀態 3 的「this run made it: delete it」

- **判定：** 作為安全缺陷**駁回**，因為沒有攻擊者能讓它發生。作為正確性與「照做會刪錯東西」的指示問題，**確認**。
- **嚴重度：** LOW
- **信心：**
  - 文字在下面第 (A) 種情況是錯的：0.85
  - 實際發生：0.15

### 這句標準字串什麼時候會是錯的

`failed()`（`:176-182`）有三個進入點：`:186`、`:192`（`mkdir(folder)` 失敗）、`:192`（`writeFile` 失敗）。

**(A) 確定為假（不需要 race）。** 要同時符合四個條件：
1. 目標路徑在這次執行之前就有東西。
2. `isTaken` 的 `lstat` 丟出 ENOENT 以外的錯誤。`:102` 一律回傳 false，所以被當成「沒有東西」。實際可能的錯誤只有 EACCES：`platform/<L>/challenge/` 可讀（r）但不能進入（沒有 x）。
3. 版面檢查要能通過。它會 `readdir` 這個資料夾，再走進其中的每個子資料夾；一走進去就是 EACCES，結果變成理由 4。所以這個資料夾裡不能有任何版面檢查會走進去的子資料夾。
4. 因此目標只能是：
   - 一個不是 `.md` 的一般檔案，或 FIFO 之類；
   - slug 為 `dist` 時則什麼都可以，包括一個裝著既有翻譯的資料夾，或一個 symlink，因為版面檢查整個略過 `dist`。

接著 `mkdir(folder)` 因為缺 x 得到 EACCES。這不是 EEXIST，所以走 `failed()`，印出「If … exists now, this run made it」。東西確實存在，但不是這次建的。ticket Limits `:194` 只記了「非資料夾」的情況，沒有提到 `dist` 的情況。

**(B) 有 race 時為假。** `mkdir(folder)` 成功之後，另一個行程把別的檔案放進這個新資料夾（例如圖片），然後 `writeFile` 以 ENOSPC 之類的錯誤失敗。「this run made it」本身是真的，但「delete it」會連帶刪掉別人的檔案。

**(C) 不算假，但不完整。**
- `mkdir(dirname, {recursive:true})` 可能先建出 `platform/<L>/`，再在更下一層失敗。此時 `<folder>` 不存在，那句條件句只是空泛地成立；但留下的上層資料夾沒有被點名，和 D18 的「something may be left at the path the message names」字面不符（P-3）。
- 同理，在 race 情況下 `mkdir(folder)` 遇到 EEXIST 會變成理由 8、結束碼 1，訊息等於說「什麼都沒寫」，但上層資料夾可能已經被這次執行建出來。

**其他情況為真：** `mkdir(folder)` 成功後 `writeFile` 失敗。這是 T9 和 D17 接受的「寫了一半的骨架」。

### 人或 agent 照做的後果

- 訊息依序寫「delete it, fix the cause」，但在缺 x 的狀態下其實得先修權限才刪得掉。修好再刪，刪的就是原本就在那裡的東西。
- 一般檔案：`rm -rf platform/<L>/challenge/<slug>/` 帶結尾斜線會以 ENOTDIR 失敗。agent 可能再拿掉斜線重試，結果刪掉那個既有檔案。
- slug 為 `dist`：
  - 會刪掉既有的翻譯資料夾。因為 `dist/` 被 gitignore，那份翻譯不在 git 裡，刪了就無法從 git 救回。這直接違反 D17「existing translation is never touched」的精神。
  - 如果目標是指向外部的 symlink，帶斜線的 `rm -rf link/` 在部分實作上會刪掉連結目標裡的內容，那些內容在 repository 外面。這點和平台有關，我沒有核對 GNU 與 BSD 的行為。
- 會照做的 agent：D19 的 wxl-create Step 8 會由 skill 呼叫這道指令。

### 為什麼沒有攻擊者

- symlink 和 `dist` 可以經由 PR 帶進來。
- 但「可讀、不能進入」的目錄權限 git 不會記錄，也就是攻擊者無法讓狀態 3 發生。
- 其他讓 `mkdir` 失敗的錯誤裡，目標已存在時會先得到 EEXIST，變成理由 8。

### 修正

- **最小修法，不必改標準字串：** 讓 `isTaken` 只把 ENOENT 和 ENOTDIR 當成「沒有東西」，其他錯誤回傳 true，以理由 8 拒絕。
  - 結果：結束碼 1，什麼都沒寫，(A) 的情況就不存在了。
  - 代價：理由 8 的條件寫的是「by `lstat`」，要在 spec 補一句「無法判斷視同已存在」。
- **另一個做法：** 記一個 `made` 旗標，只有 `mkdir(folder)` 成功之後才印「this run made it」。這需要 spec 把狀態 3 拆成兩句文字。
- **放哪裡：**
  - 可以在本票做（本票還在 review），但要 spec 先做小決定，請交給使用者。
  - 另外，D19 那張 skill 票應該規定：遇到狀態 3 時，agent 不可自動刪除，要先問使用者。

## SEC-7　訊息帶出絕對路徑

- **判定：駁回**
- **嚴重度：** INFO
- **信心：** 0.1
- **理由：**
  - 理由 4 和狀態 2 轉印檔案系統的訊息，spec 明文接受（「a message of the file system keeps its own」）。這和 `create:challenge` 一致。
  - 只會露出本機使用者名稱和目錄結構，不是秘密（Precedent 11）。
  - 使用者在問題 (1) 選了 B，避免讀檔失敗時印出絕對路徑；那只涵蓋理由 9。
- **修正：** 不需要。如果在意，可以把 `root` 前綴換成 `.`，另開票處理。

## SEC-8　狀態 2 轉述產生器訊息（C1、DEL 沒跳脫）

- **判定：駁回**：既有的程式碼。
- **嚴重度：** INFO
- **信心：** 0.1
- **理由：**
  - `challenge-numbers.ts` 的訊息在 `create:challenge` 和 `redirects:generate` 都已經會印出。
  - 前提是能寫 `challenge.yaml`，這和能改程式的人是同一群。
  - UTF-8 編碼的 U+009B 在多數現代終端機不會被當成 CSI。各終端機的行為我沒有實測。
- **修正：** 不需要。可以和 SEC-1 併入同一張跳脫票。

## SEC-9　agent 讀這道指令的輸出

- **判定：駁回**
- **嚴重度：** INFO
- **信心：** 0.1
- **理由：**
  - 屬於上游方法論 #14 排除的類別。
  - agent 翻譯時本來就要讀骨架的全文（TB4），stderr 沒有多給攻擊者任何管道。
  - 在 D19 的流程中，validate 已先通過，所以理由 9 的檢查訊息碰不到。
- **建議（不算缺陷）：** 交給 D19 的 skill 票：把指令輸出和骨架內容當成資料、不是指示；遇到狀態 3 先問使用者（見 SEC-6）。

## SEC-10　TB4：內容出現在第二個網址

- **判定：駁回**：這是 spec 預期的行為。
- **嚴重度：** INFO
- **信心：** 0.05
- **理由：** 同一位作者、同一個網站，權限沒有改變。`_redirects` 只用 slug 和 number，不含說明頁的內容。
- **修正：** 不需要。

## SEC-11　`_redirects` 是 hard link

- **判定：駁回**
- **嚴重度：** INFO
- **信心：** 0.05
- **理由：** git 不會產生 hard link，只有同一個使用者在本機能做到；D24 明文排除這種情況。程式碼也不是這個 diff 新增的。
- **修正：** 不需要。D24 的後續票可以順便處理。

## SEC-12　DoS 與巨大輸入

- **判定：駁回**（排除 #1、#4、#16）。
- **嚴重度：** INFO
- **信心：** 0.05
- **附帶的正確性問題：** YAML 巢狀太深時，`parseDocument` 在 `parseYamlStrict` 的 try 之外丟出 RangeError，最後印成「could not be read (unknown)」，訊息不準。這已記成 P-14，不是安全問題。

## SEC-13　輔助腳本

- **判定：駁回**（排除 #11）：只在開發和測試時使用，不是產品程式碼。
- **嚴重度：** INFO
- **信心：** 0.1
- **附帶的衛生問題：** vitest 的 cache 可能經由連結寫進真正 checkout 的 `node_modules/.vite`。這點我沒有核對 `vitest.config.ts`。影響只限開發環境，可以留著不處理。

---

## 候選清單漏掉的部分

**N-1（正確性，不是安全問題）：** 理由 8、結束碼 1 時，「nothing written」可能不成立。
- 在 race 情況下，`:184` 的遞迴 `mkdir` 可能已經建出 `platform/<L>/` 或 `platform/<L>/challenge/`，接著 `:189` 遇到 EEXIST，走 `refuse(taken)`。
- D18 對結束碼 1 的例外只涵蓋「index.md 出現在這次剛建的資料夾」，沒涵蓋上層資料夾。
- 留下的只是空資料夾，git 不追蹤，實害可以忽略。
- 嚴重度 INFO，信心 0.6。可以在 spec 或 Limits 補一句。

**SEC-6 的補充：** `dist` 讓狀態 3 的錯誤文字可能指向既有翻譯資料夾或 symlink，Limits 沒有記這一點，上面已一併寫進 SEC-6。

除此之外沒有新的缺陷：
- 路徑穿越：slug 文法加 `includes` 比對語系，擋住了。
- YAML 反序列化：core schema、`resolveKnownTags: false`、`maxAliasCount`，沒有執行程式碼的路徑。
- 最後一層連結：`wx` 與 `lstat` 都不跟隨。
- 根目錄：從腳本位置算，不是 cwd。
- 檔案與資料夾權限：照 umask 預設。

## 無法核對的部分

- 我沒有 shell：沒有跑 Git、測試或 probe，也沒有實測任何終端機。SEC-1、SEC-2 的觀察結果取自 parent。
- 沒有核對：
  - GNU 與 BSD 的 `rm -rf link/` 帶結尾斜線時的實際行為。
  - macOS 上 `mkdir` 在「目標已存在、上層缺 x」時回傳的 errno（我推論是 EACCES）。
  - APFS 上 `readdir` 沒有 x 時 `withFileTypes` 是否不需要 `stat`。
  - kitty、WezTerm 的 OSC 52 預設值。
  - vitest 的 cache 路徑。
  - Windows 的行為。

## 總表

| id | 判定 | 嚴重度 | 信心 | 修正放哪裡 |
|---|---|---|---|---|
| SEC-1 | 駁回（既有殘留，機制成立） | LOW | 0.2（新增且可利用）／0.95（機制） | 獨立的跳脫票（需 spec 決定）；本票可在 TB4 或 Limits 記殘留 |
| SEC-2 | 駁回（CLI 可信） | INFO | 0.1 | 不需要 |
| SEC-3 | 安全面駁回；spec 敘述不準確確認 | INFO／LOW（敘述 P2） | 0.1（實害）／0.9（機制） | 程式放 `dist` 候選票；`traceability.md:386-387` 本票改正 |
| SEC-4 | 駁回（同一使用者的 race） | INFO | 0.1 | 不需要 |
| SEC-5 | 駁回（D24 已接受） | INFO | 0.1 | 不需要／D24 後續票 |
| SEC-6 | 安全面駁回；正確性與危險指示確認 | LOW | 0.85（文字為假）／0.15（發生） | 本票，需 spec 小決定（`isTaken` 非 ENOENT/ENOTDIR 改為理由 8，或拆狀態 3 文字）；D19 skill 票要求先問使用者 |
| SEC-7 | 駁回（spec 已接受） | INFO | 0.1 | 不需要 |
| SEC-8 | 駁回（既有） | INFO | 0.1 | 可併入 SEC-1 的票 |
| SEC-9 | 駁回（#14） | INFO | 0.1 | D19 skill 票（建議） |
| SEC-10 | 駁回（預期行為） | INFO | 0.05 | 不需要 |
| SEC-11 | 駁回（D24 排除） | INFO | 0.05 | 不需要 |
| SEC-12 | 駁回（DoS 排除） | INFO | 0.05 | 不需要（P-14 已記） |
| SEC-13 | 駁回（只供測試） | INFO | 0.1 | 不需要 |
| N-1 | 正確性（新發現，非安全） | INFO | 0.6 | spec 或 Limits 補一句 |

沒有一項達到上游方法論的報告門檻（HIGH／MEDIUM 且信心至少 0.8）。

## 相關檔案

- scripts/create-translation.ts
- scripts/challenge-validate.ts
- .vitepress/source-layout.ts
- scripts/generate-redirects.ts
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md
- <scratchpad>/sec/candidates.md
