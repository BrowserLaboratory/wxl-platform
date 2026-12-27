> `harness-reviewer` 原文，讀的是 `433105d`（base `603f10d`）。唯一的更動：本機絕對路徑改成相對路徑。處置見 `code-review-T-0090.md`。

# 第 6 階段 code review：Standards 面向（T-0090）

範圍：base `603f10de`，HEAD `433105d7`，只看 committed diff（manifest 列出 pending 為空，也沒有 untracked）。全程只讀檔，沒有執行任何指令。所以以下「推論」都來自讀程式碼，沒有實跑。

## 一、違反明文標準

**S-1 使用者確認過的文字在確認後又改了，紀錄被回頭改寫（嚴重度：中，信心：中高）**
- 位置：
  - `.proj.tickets/0011-choosing-the-primary-locale/T-0090-translation-target-unknown.md:280`、`:317`、`:367`、`:371`
  - `.proj.specs/0011-choosing-the-primary-locale/spec.en.md:19-20`
  - `spec.zh-TW.md:7`（狀態段）
  - `traceability.md:135`
- 違反的規則：`docs/agents/workflow.md:123-125`（Standing authorization）。另外，票裡引用的常設授權原話是「每一項核准仍要列給我看」。
- 證據：
  - CH-1 的處置（`:317`）把 text 2 改成 `… a missing permission on the folders above it, …`。
  - 使用者在 `:338` 回答「都照建議」。依 manifest，那個 commit（9c30610）早於 M-10 的第 3 稿（63cecaf）。
  - M-10（`:367`）後來把文字改成 `… on it or on the folders above it …`，`:371` 自己寫「依使用者的常設授權核准，要列給使用者看」。
  - 但 `:280`，也就是當時問使用者的問題 2，現在顯示的是 M-10 之後的版本。
  - spec.en.md:20 寫 "the user has confirmed its exact condition and its own text"，zh-TW 寫「確切的條件與另立的文字，使用者也已確認」。
- 影響：
  - 讀紀錄的人會以為使用者確認的就是最終字串。
  - 這次修改是否已經列給使用者看，沒有任何紀錄。
  - 這份字串屬於 reason 8 的標準字串，所在的 D17 正是這次修訂改的決策。

**S-2 Linux 容器量測沒有可重現指令（嚴重度：中，信心：高）**
- 位置：票 `:175`（"measured in a container as a normal user and equal macOS's in all 25 combinations"）、`:242`（「Linux（容器、uid 1000、`python3` 呼叫同樣的系統呼叫）」）。
- 違反的規則：`workflow.md:118-119`（Ticket records：每項「已驗證」都要附可重現的指令，或附指名 commit 的 `path:line`）。
- 證據：
  - repo 裡沒有那支 python3 程式，也沒寫容器映像與指令。
  - `probe-T-0090.mjs --calls` 是 Node 版，不是紀錄裡用的那支。
- 影響：跨平台結論無法重現。這也是 Limits 用來支持 CI 會通過的依據。

**S-3 ACL 量測沒有可重現指令（嚴重度：低，信心：高）**
- 位置：票 `:176`（"Measured on macOS (`lstat` `EACCES`, `mkdir` `EEXIST`)"）、`:367`（M-10「macOS 就做得出來」）。
- 違反的規則：`workflow.md:118-119`。
- 證據：沒有 `chmod +a …` 之類的指令，也沒有腳本。
- 影響：text 2 改成 "on it or …" 的理由不能重現。

**S-4 「scratch copy」類主張沒有附件（嚴重度：低，信心：高）**
- 位置：
  - 票 `:92`（"Tried in a scratch copy: the mock reaches the script"）
  - `:156`（"a scratch copy with the planned code passed all 155 cases of CT"）
  - `:243`（自己註明沒有可重現的檔案）
- 違反的規則：`workflow.md:118-119`。
- 影響：程度不大。這幾項後來已被正式的測試與 tdd 紀錄取代，但原句仍以已驗證的語氣存在。

**S-5 tdd 紀錄裡的 MN15 和腳本的 MN15 不是同一個 mutation（嚴重度：中，信心：高，屬推論）**
- 位置：`.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0090.md:75-82` 對照 `review/mutations-T-0090.py:54`。
- 違反的規則：`workflow.md:118-119`。紀錄自稱「縮排的 mutation 是守門列寫下時當場跑的那一次」。
- 證據：
  - 紀錄中 MN15 讓 7 個案例變紅，包括 `T4 (3)` 四個、`T9 (23): platform/en is a file`、`T15 (6)`。
  - 腳本的 MN15 有 `if (existsSync(dirname(...)))` 這道防護。上層不存在時（T4 (3)、T15 (6)），以及上層穿過檔案時（T9 (23)），都會跳過 `accessSync`，所以這些案例不會變紅。
  - 紀錄只說明 MN1、MN6、MN7 套用在第 1 循環的版本上，沒有提到 MN15 的版本不同。
- 影響：
  - 守門當下的紅燈證據，對應的是一個沒有存檔的 mutation 版本。
  - 中間各循環的程式只在 da9ee5a 一個 commit 裡，所以紅燈無法重現。

**S-6 「8 cells not ok」這項量測對照的 commit 前後不一（嚴重度：低，信心：高）**
- 位置：票 `:56` 寫 "At `8096c39` the same script (without `--clone`) finds 8 cells not ok"，`:192` 寫 "at `63cecaf` it printed `57 cells, 8 not ok`"。
- 違反的規則：`workflow.md:120-121`（和舊 commit 比較時，從頭用 `git show <commit>:<path>` 讀那個 commit）。
- 證據：
  - 兩處指的是不同 commit。
  - 8096c39 上沒有這支 probe 的最終版。
  - 兩處都沒寫怎麼拿新的 probe 對舊程式重跑，例如 `git show 8096c39:scripts/create-translation.ts > …`。
- 影響：數字本身一致。我依矩陣推得 0444 下 sample 2 格、dist 5 格，加上 `platform/en` 0444 1 格，共 8 格。但重現方法沒有寫出來。

**S-7 Coverage report 列出的 mutation 範圍和 mutation 表不符（嚴重度：低，信心：高）**
- 位置：票 `:185`（第 1 列 "10 new cases; MN1–MN13"）對照 `:187`（第 3 列 "MN4, MN5, MN14"）與 `:114-115`。
- 證據：MN4、MN5 守的是第 9 列（T-0086 既有案例），不是第 1～7 列。第 1 列應該寫 MN1–MN3、MN6–MN13。
- 影響：coverage 表的數字對不上。

**S-8 test plan 由 master 定案，但沒寫授權的出處（嚴重度：低，信心：中）**
- 位置：票 `:20`、`:72`。
- 違反的規則：AGENTS.md Hard rule 2，以及 `workflow.md:102`、`:123`（常設授權只涵蓋它點名的票）。
- 證據：
  - 只寫 "under the user's standing authorization"。
  - 同 epic 的 T-0085:46 寫明「2026-11-15, restated 2026-12-26 for all of epic 0011」，T-0090 沒有寫日期與原話。
- 影響：讀者無法核對 T-0090 是否在授權範圍內。

**S-9 `path:line` 沒有指名 commit（嚴重度：低，信心：高）**
- 位置：票 `:362`（M-5「成立（`create-translation-run.test.ts:389`）」）。
- 違反的規則：`workflow.md:119`（`path:line` 要指名 commit）。
- 影響：行號會隨檔案變動漂移。

**S-10 tdd 紀錄缺第 5 循環（嚴重度：低，信心：高）**
- 位置：`tdd-T-0090.md`（止於 `== cycle 4`）對照票 `:139`（Cycles 第 5 列：skill 那一句）。
- 證據：
  - 第 11 列的「first: the old one is there」沒有實際輸出紀錄。
  - coverage 只列了兩條 `git grep` 指令。
- 影響：先紅後綠的紀錄不完整。

**S-11 challenger 原文用了大陸用語，資訊也過時（嚴重度：低，信心：中）**
- 位置：`review/test-plan-T-0090-challenge.md:74`（「其餘透傳真實 fs」）、`:9`（「皆 worktree 絕對路徑」，但 `:3` 說路徑已改成相對路徑）。
- 違反的規則：`docs/agents/language.md:20-31`，以及 AGENTS.md Language（"Correct inconsistent source wording before presenting it"）。
- 證據：「透傳」是大陸用語，台灣慣用「直接交給真的 fs」或「轉交」。
- 影響：與「保留原文」有張力。但規則寫明語言規則優先於 subagent 的輸出。

**S-12 「競態」用語（嚴重度：低，信心：低）**
- 位置：票 `:283`、`:287`、`:295`。
- 違反的規則：`language.md`（台灣用語）。
- 證據：台灣較常說「競爭條件」或「競態條件」。單用「競態」偏大陸用法，但也有台灣人這樣寫，不確定。

## 二、判斷性的 smell（依 smell-baseline，屬判斷）

**S-13 probe 的 `--clone` 沒防止指到真正的 checkout（Speculative risk，嚴重度：中，信心：高）**
- 位置：`review/probe-T-0090.mjs:5-6`、`:20`、`:118`。
- hunk：`fs.rmSync(above, { recursive: true, force: true })`，其中 `above = join(root, 'platform/en/challenge')`。
- 影響：
  - 誤下 `--clone .` 會整個刪掉工作樹的 `platform/en/challenge/`（所有英文翻譯），還會改寫 `platform/public/_redirects`。
  - 註解寫的是「throwaway clone」，程式沒有檢查，例如是否 `root === cwd` 或位於 git 工作樹之內。

**S-14 probe 的 `--clone` 少了參數時直接當掉（嚴重度：低，信心：高）**
- 位置：probe `:19-20`。
- 證據：`resolve(process.argv[at + 1])` 遇到 `undefined` 會丟 TypeError，沒有用法提示。

**S-15 probe 對 clone 內容的前提沒有檢查（嚴重度：低，信心：中）**
- 位置：probe `:56`（`PLAIN = clone ? 'staff-only' : 'sample'`）。
- 影響：
  - clone 沒有 `staff-only`，或沒有用 `create:challenge` 做出 `dist` 時，每一格都會變成 `other` 或 not ok。
  - 能被偵測到，但錯誤訊息不會指出原因。

**S-16 mutation 腳本的 docstring 說「the checkout is only read」，可能不成立（嚴重度：低，信心：中）**
- 位置：`review/mutations-T-0090.py:2-3`、`:68`、`:76`。
- hunk：`os.symlink(ROOT / 'node_modules', copy / 'node_modules')`，接著在 copy 裡跑 `node_modules/.bin/vitest`。
- 影響：
  - vitest 的預設 cacheDir 在 `node_modules/.vite`，會經由 symlink 寫進真正 checkout 的 `node_modules/`。
  - 這是 gitignored 的位置，害處小，但說法不精確。

**S-17 mutation 腳本的基準檢查太弱，總數也可能誤導（嚴重度：低，信心：高）**
- 位置：mutations `:137-139`、`:150`。
- hunk：`results.append(not red)`、`print(f'{sum(results) - 1} of {len(results) - 1} count')`。
- 影響：
  - 測試沒載入時（0 green、0 red），基準照樣算通過。各 mutation 有 `passed > 0` 補救，結果不會錯判。
  - `- 1` 假設基準一定是 True。基準失敗而 17 個 mutation 都成立時，會印出 "16 of 17 count"，讀起來像少了一個 mutation。
  - 不存在的 id 會被默默忽略（`:143`）。

**S-18 mutation 腳本改動行程全域狀態（嚴重度：低，信心：中）**
- 位置：mutations `:115-127`。
- 證據：`os.environ['GIT_DIR'] = …` 和 `os.chdir(tmp)` 寫在 `try` 之前。它們發生在 thread pool 結束之後，目前沒有實害。只用到唯讀的 git 子指令（show、ls-tree），已在 `checks-T-0089.py:39-86` 核對過。

**S-19 Duplicated Code：T9 (8) 自己重寫 `refuses` 的 chmod 與 finally 流程，遮罩也不同（嚴重度：低，信心：高）**
- 位置：`tests/unit/scripts/create-translation-run.test.ts:1467-1481`。
- hunk：`const normal = lstatSync(folder).mode & 0o7777` 對照 helper `:390` 的 `& 0o777`。
- 影響：
  - 同一檔案出現兩種還原遮罩。票 Limits `:178` 知道 helper 的 setgid 問題，新案例用了另一種寫法，但沒有註解說明為什麼。
  - 不能改 helper 是因為「none edited」的限制，屬於刻意的取捨。

**S-20 mock 繞過既有的 DI seam（嚴重度：低，信心：中）**
- 位置：test `:1429-1453` 對照 `scripts/create-translation.ts:117-119`（`RunDeps` 已經注入 `mkdir` 與 `writeFile`）。
- 依據：`.claude/skills/tdd/mocking.md` 的 "Use dependency injection" 與 "No conditional logic in test setup"。
- hunk：`if (path === join(root, folderOf('en'))) throw injectedError('EIO')` 對整個 `node:fs` 做 doMock。
- 評估：
  - mock 在 `finally` 裡用 `vi.doUnmock` 加 `vi.resetModules` 還原，作法和 D15 (33)（`:517-537`）一致，還原沒有問題。
  - 只是 mock 範圍涵蓋整個模組圖（source-layout、challenge-validate 都吃到同一個 mock）。

**S-21 Mysterious Name：同一個 T9 群組用了兩套編號（嚴重度：低，信心：中）**
- 位置：test `:1467`（`T9 (8)`）對照 `:1077-1173`（`T9 (23)`、`T9 (24)`）。
- 證據：
  - 括號裡的數字原本是 T-0086 test plan 的列號，新案例改用 T-0090 的列號。
  - 段落標題 `:1367` 沒有交代這兩套編號的差別。
  - mutation 腳本用 `startswith` 比對案例名稱，這些名稱也成了它依賴的介面。

**S-22 Mysterious Name：`unclear`（嚴重度：低，信心：低）**
- 位置：test `:1369`。
- 證據：票稱它為「Text 2」，名稱沒有表達它是 reason 8 的第二則文字。

**S-23 多餘的樹設定（嚴重度：低，信心：高）**
- 位置：test `:1388`（`'platform/en/challenge': undefined`）。
- 證據：`put` 會為 `folderOf('en')` 的檔案再建出這個資料夾，所以這一鍵沒有作用，讀起來像「這裡沒有 challenge/」，容易誤會。

**S-24 `isTaken` 與 `isMissing` 對錯誤碼的處理不對稱（嚴重度：低，信心：高，資訊性）**
- 位置：`scripts/create-translation.ts:94`（`ENOTDIR`、`ENAMETOOLONG`）對照 `:106`（只有 `ENOTDIR`）。
- 評估：
  - 符合 traceability reason 8「`ENOENT` and `ENOTDIR`」。`ENAMETOOLONG` 會先被 reason 6 擋下，CH-12 也已記錄。
  - 實際上走不到，只是兩個相鄰的 helper 讀起來不一致。

## 三、核對後沒有問題的項目

- `create-translation.ts:98-101`：`isTaken` 註解準確（ENOTDIR 視為「沒有東西」，其他錯誤往外丟）。
- 呼叫端 `:165-172` 的位置在 reason 7 之後、reason 9 之前，與 traceability 的 reason 8 相符。
- 檔頭的 exit status 說明與 `run` 的 doc comment 仍然成立。
- 四份 skill 檔：兩棵樹的 blob 相同（EN `5cb773c..fa2fc6a`，ZH `89cbbd1..9632988`）。中英新句同義，中文為台灣用語。
- `synced_from_sha` `36e75c3…` 與 spec.en.md 新的 blob 前綴相符。
- 數字一致：
  - CT 原有 155 個案例，加 11 個成為 166 個，與 tdd 紀錄相同。
  - 新案例 11 個：第 1～7 列 10 個，第 8 列 1 個。
  - probe 共 57 格：2 個 slug ×（1 + 5×5）+ 5。
  - mutation 共 17 個：MN1～MN15 加上 MS1、MS2。
- 暫存資料夾：
  - `refuses`（`:393-399`）與 T9 (8) 都在 `finally` 裡還原權限，`afterEach` 的 `rmSync` 不會碰到打不開的資料夾。
  - 只有行程被強制終止時，才可能留下權限被改過的資料夾。
- probe 的 `--calls` 先把錯誤吃掉再還原權限，主矩陣用 `try`/`finally`。
- 新測試都經由公開的 `run` 驗證行為，期望文字是字面值，不是由程式匯出值推算的。
- 依 `source-layout.ts:17`、`:63`，只有 `dist` 這個 slug 會被版面檢查略過，與 `DIST` 的註解相符。

## 統計

共 24 項：
- 明文違反 12 項（S-1～S-12）：中 3 項（S-1、S-2、S-5），低 9 項。
- 判斷性 smell 12 項（S-13～S-24）：中 1 項（S-13），低 11 項。
- 沒有高嚴重度的項目。

## 審了哪些

- 已審：
  - `scripts/create-translation.ts`（全檔）
  - `tests/unit/scripts/create-translation-run.test.ts`（新增段落與相關 helper：`:51-175`、`:355-404`、`:505-537`、`:1060-1230`、`:1295-1481`）
  - 四份 wxl-create skill 的差異
  - `review/mutations-T-0090.py`、`review/probe-T-0090.mjs`、`review/tdd-T-0090.md`、`review/test-plan-T-0090-challenge.md`
  - 票 T-0090 全文
  - spec.diff（spec.en、spec.zh-TW、tickets.md、traceability.md）
  - `checks-T-0089.py` 的 git 用法
  - `source-layout.ts` 的 `dist` 排除規則
  - `vitest.config.ts`
  - 對照的標準：`workflow.md`、`language.md`、`review.md`、`issue-tracker.md`、`platform-notes.md`、`CONTRIBUTE.md`（create:translation 那一段）、`tdd/tests.md`、`tdd/mocking.md`、`smell-baseline.md`
- 沒審：
  - 沒有執行任何測試、mutation 或 probe。所以每一項「印出 17 of 17、57 cells 0 not ok」的主張都沒有實跑驗證，S-5 與 S-16 屬推論。
  - 沒用 git 核對 8096c39 與 603f10d 的祖先關係，也沒核對 commit 的時間順序。S-1 的順序依據 manifest 的 commit 排列與票內文字。
  - 沒讀 `GLOSSARY.md` 全文（只確認這次沒有新增名詞）。
  - `.claude/skills/tdd/SKILL.md` 本體沒讀。
  - create-wxl 不在範圍內。
  - 第 8 階段尚未執行，不在本次範圍。
