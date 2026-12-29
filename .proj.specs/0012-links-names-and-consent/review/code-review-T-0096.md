# T-0096：code review（原文與處置）

兩位獨立的 `harness-reviewer`，範圍 `8e93f13`…`e5618fb`，2026-12-29。原文照錄，只把本機路徑換成相對路徑；處置在最後。

## Standards

# Standards 軸審查報告（T-0096，base 8e93f13 → HEAD e5618fb）

**範圍。** 我讀了審查包的 product.diff、tests.diff、commits.txt 與 manifest。manifest 註明沒有未提交與 untracked 的變更，我就照這個範圍審，沒有自己跑 Git。另外對照了 AGENTS.md、runtime.md、review.md、language.md、platform-notes.md、GLOSSARY.md、ADR-0007／0011、smell-baseline，以及周邊程式：keygen、challenge-utils、challenge-validate、preCommitRepo、glossary-range.test、upstreamDecision。只讀，沒有改任何檔案。

**沒有問題的部分：**
- 中文文字（兩份 SKILL.zhTW.md 的新增段落、GLOSSARY 兩個詞條、7 個 commit 標題）都是台灣用語，沒有大陸用語。
- `SERVER_START` 的 `(?:[^#;]*;)*` 每一輪都必須以 `;` 結尾，而 `[^#;]` 不含 `;`，切法唯一，不會有災難性回溯。
- `buildRuntime` 是原封不動的搬移，行為不變。
- `formatHuman` 只跳脫分析自己的 reason，L4 與其他 reason 不受影響。`ANALYZE` 前綴和既有的 `analyze errors:`、`analyze could not discover`、PL 行都不衝突。
- lint-staged 的輸出順序正確：失敗的題目先印 ✗ 與它的 hint，再印 ✓ 與它的 hint。
- 舊的 L1/L2 warning、寫死 localhost 等字樣在 repo 裡沒有殘留引用。
- CONTRIBUTE 表格與說明段落和實作一致（但見 C-2）。

---

## A. 違反成文規則

**A-1｜runtime.md 共用 skill 契約 vs. 測試鎖死兩棵 skill 樹必須一模一樣**
- 位置：`tests/unit/site/challenge-tools-upstream.test.ts:44`（`expect(skill(TREES[0], file)).toBe(skill(TREES[1], file))`）
- 規則：`docs/agents/runtime.md:10-15` 寫「Each runtime owns a complete, independent skill tree … a same-named skill may be worded differently per tree」。`runtime.md:77-78` 還預期 Codex 那棵會用 `$tune-skills` 重新調整。
- 證據：這個 case 要求 `.claude` 與 `.agents` 的 wxl-verify、wxl-create（含 zhTW）逐位元組相同。
- 影響：只要 Codex 那棵依 OpenAI 的指引調整措辭，這個上游測試就會變紅。等於用測試推翻了文件明文允許的事。如果 spec（V16/PAT1）確實要求兩棵相同，就應該明說它覆寫了 runtime.md，或者改成逐句比對關鍵詞而不是比對整個檔案。
- 嚴重度：中｜信心：中高（我看不到 spec，無法確認它有沒有明說要覆寫）

**A-2｜GLOSSARY `_Avoid_: 單獨寫 runtime` vs. skill 用裸的 "The runtime"**
- 位置：`.claude/skills/wxl-create/SKILL.md:131`（"The runtime calls the app itself"）、`.claude/skills/wxl-verify/SKILL.md:85`（"The runtime calls the app itself."），`.agents` 兩份同樣。
- 規則：`GLOSSARY.md:156` 寫「單獨寫 runtime——盲解那條線另有 agent runtime」。
- 影響：wxl-verify 同一份 skill 也在處理 L4 與 agent runtime 的脈絡，裸用 runtime 有歧義。zhTW 寫成「執行環境會自己呼叫 app」，可以接受。
- 嚴重度：低｜信心：中（GLOSSARY 自己承認英文那一側沒有機械檢查）

**A-3｜platform-notes 與兄弟測試的 git 設定隔離 vs. challenge-tools-range.test 沒有隔離 HOME／global config**
- 位置：`tests/unit/site/challenge-tools-range.test.ts:39-48`
- 規則與證據：它自稱比照的 `tests/unit/site/glossary-range.test.ts:80`，會替子行程設定 `HOME`、`GIT_CONFIG_GLOBAL`、`GIT_CONFIG_NOSYSTEM`。新檔只設了 `GIT_CEILING_DIRECTORIES`。子 vitest 裡的 `isGitWorkTree`（`upstreamDecision.ts:38`）會執行 git，因此會讀到開發機自己的 global 與 system 設定。
- 影響：測試結果可能隨機器的 git 設定而變（例如 includeIf、safe.directory）。目前的判斷主要取決於 range.json，所以實際風險不大。
- 嚴重度：低｜信心：中

**A-4｜preCommitRepo 文件寫的用法 vs. 新測試每個 case 都從頭建 fixture**
- 位置：`tests/unit/scripts/gate-hook-agree.test.ts:16-17`（`fixture()` 每次呼叫 `buildFixture('en')`）、`tests/unit/scripts/create-commit.test.ts:51,55,63`
- 規則：`tests/__helpers__/preCommitRepo.ts:241` 寫「Build a fixture once; cases start from a copy (`cloneFixture`)」。
- 影響：gate-hook-agree 有 10 次 fixture（V9 四次、V10 六次），create-commit 有 7 次，每次都是 `git init`、複製腳本、commit、stash，再跑一次真的 commit。`pnpm test` 會明顯變慢，各自的 60 秒逾時也會跟著吃緊。
- 嚴重度：低｜信心：高

---

## B. 正確性

**B-1｜analysis 讀不了的檔案會變成未捕捉的例外（行為退步）**
- 位置：`scripts/challenge-analyze.ts:290`（`.filter(({ path }) => LOCAL_HOST.test(readFileSync(path, 'utf-8')))`）
- 證據：舊的 localhost 迴圈外面包著 `try { … } catch { // Binary file or read error — skip }`，新程式沒有。`statSync(path).size`（第 275 行）不需要讀取權限，所以以前一個 EACCES 的檔案不會讓 analyzeChallenge 拋錯，現在會。
- 影響：hook 走到 `main().catch(console.error)`，印出 stack trace 並擋下 commit；verify 的 L2 runner 直接拋錯。兩邊都不是「指出路徑與狀態」的訊息，和 ADR-0011 的精神不合（雖然 ADR-0011 管的是寫入）。
- 嚴重度：中低｜信心：中高

**B-2｜`formatAnalysis` 對檔名的跳脫標準不一致**
- 位置：`scripts/challenge-analyze.ts:338-340`（`listed` 套 `plainForm`，註解寫「A file's name is the challenge's, so the text is printed in plain form」）vs. 同一函式 `:352-356` 的 `Files in src/:` 清單，用 `f.name.padEnd(16)` 原樣印出。
- 影響：同一份輸出裡，同一個含 `\n` 或 ESC 的檔名，在 Problems／Hints 裡被跳脫、在檔案清單裡沒有。TQ16 想擋的終端機控制字元仍然從上一段漏出去。
- 嚴重度：中低｜信心：高

**B-3｜同一個 app 在 problem 與 hint 裡用了兩種名字**
- 位置：`scripts/challenge-analyze.ts:286`（problem 用宣告原值 `appRef`）vs. `:291`（hint 用 `insideSrc` 正規化後的 `name`）
- 證據：測試 `tests/challenge-analyze.test.ts`「V5: the app is packed whatever .fsignore says」把這件事鎖住了：`va1('./app.py', …)` 與 `va2('app.py')` 同時出現。
- 影響：同一個檔案在一次輸出裡出現 `./app.py` 和 `app.py` 兩種名字，讀者可能以為是兩個檔案。可能是 spec VA1 刻意的設計。
- 嚴重度：低｜信心：中

**B-4｜`packedFiles` 的去重在不分大小寫的檔案系統上失效**
- 位置：`scripts/challenge-analyze.ts:238`（`files.some((f) => f.name === name)`）
- 證據：在 macOS／Windows 上，如果 `app: App.py`、實際檔案是 `app.py`，`statSync` 會成功，但名字字串不相等，app 會被再推入一次。結果是 `totalFiles`／`totalSizeBytes` 重複計算，hint 也出現兩條（`App.py`、`app.py`）。POSIX 上檔名含 `\` 時，scan 會把它正規化成 `/` 而 `insideSrc` 不會，也有同樣的問題。
- 影響：只影響邊界情況的計數與 hint 數量。keygen 在同樣情況下也會重複打包，所以「和 keygen 一致」這點並沒有被破壞。
- 嚴重度：低｜信心：中

**B-5｜hint 排序的 comparator 不一致，而且重複了既有的工具函式**
- 位置：`scripts/challenge-analyze.ts:292`（`(x, y) => (x < y ? -1 : 1)`）
- 證據：相等時回傳 1，comparator 不一致。`scripts/challenge-validate.ts:180` 已經有處理相等情況的 `byCodeUnit`（未 export）。名字照理唯一，但 B-4 的情況下會出現重複。
- 嚴重度：低｜信心：高

**B-6｜`readFsIgnore` 的註解與實際行為不符**
- 位置：`scripts/challenge-analyze.ts:242`
- 證據：註解寫「One that is missing or cannot be used excludes nothing here: validation reports it」。實際上內建的 `DEFAULT_EXCLUDES` 仍然生效，所以不是「excludes nothing」（validate.ts:210 的同類註解就寫對了：「the built-in exclusions stay」）。另外，檔案不存在時 validation 會判 pass（`not present (using defaults)`），並不會「reports it」。
- 嚴重度：低｜信心：高

**B-7｜VA1 訊息對 Flask app 也叫人移除 uvicorn 的 import**
- 位置：`scripts/challenge-analyze.ts:205-206`
- 證據：不論 `match[2]` 是 `app` 還是 `uvicorn`，都附上同一句「and the import of uvicorn if there is one」。
- 影響：Flask 題目看到這句會困惑。如果 spec 固定了 VA1 原文，就屬於 spec 的問題。
- 嚴重度：低｜信心：中

**B-8（不確定）｜既有靶場在升級後的影響**
- 證據：測試 V1 寫明「the skeleton of released versions」帶有 `if __name__ == '__main__': app.run(...)`。升級之後，老師的靶場只要 commit 到這類舊題目，就會被 hook 擋下，verify 的 L2 也會失敗。
- 影響：Charter 要求「a range can take in later upstream releases」。這次只有 CONTRIBUTE 說明了新行為，README 的升級段落與 release note 有沒有交代，不在這個 diff 裡。這比較偏需求軸，列出來供你判斷。
- 嚴重度：低｜信心：低

**B-9（不在 diff 內，既有問題）｜hook 對已移除的題目會多印一行 ✓**
- 位置：`scripts/challenge-lint-staged.ts:126` 印 `⊘ slug (removed)`，但 `:208-212` 用的 `errorSlugs` 不含它，所以同一個 slug 之後還會再印一次 `✓ slug`。
- 嚴重度：低｜信心：中高

---

## C. 文件與詞彙

**C-1｜GLOSSARY 的 hint 詞條和既有的 hint 用法衝突**
- 位置：`GLOSSARY.md:352-355`
- 證據與影響：
  - 詞條的英文頭 `hint` 沒有限定範圍，但 `platform/en/guide/python.md:12,47,49` 與 `troubleshooting.md:79,81` 用 hint 指 Code 面板工具列上的 `Ctrl+Enter` 提示。
  - 同一份 wxl-verify skill 的第 88 行引用 `Per-primitive fix hints`（`a01-access-control.md:32`），而第 114 行的 hint 又是新意思。
  - agent 讀 wxl-verify 時，「hint」在相隔幾行之內指兩件事。建議 `_Avoid_` 加一條註明 UI 的 hint 與 fix hints 是另一回事。
- 嚴重度：低中｜信心：高

**C-2｜GLOSSARY／CONTRIBUTE 的措辭精確度**
- `GLOSSARY.md:353` 寫「本機的主機名稱或位址」，`challenge-analyze.ts:63` 寫「A mention of the local host」，但 `0.0.0.0` 並不是本機位址。
- `CONTRIBUTE.md:199` 寫「a file under `src/` mentions …」，實際範圍是 keygen 會打包的檔案；被 `.fsignore` 排除的檔案不會產生 hint。
- 嚴重度：低｜信心：高

**C-3｜GLOSSARY 新詞條和既有用詞不一致**
- hint 詞條用「出題的人」（`GLOSSARY.md:353`），其他詞條多半用「出題者」（149、171、333、441 行）。不過 teacher 詞條（378 行）也用「出題的人」。
- 「分析提醒」的「提醒」和 attention item（`GLOSSARY.md:405`）的「整體提醒」用字重疊，但有「分析」前綴區分。
- `_Avoid_: 提示——…；警告——…`（355 行）把兩個競爭寫法塞在同一行。learner 等詞條是一個 `_Avoid_` 一個詞。
- 舊輸出是英文的 `Warnings:` 與 `N warning(s)`，而且舊 hook 會因 warning 擋下 commit。這個舊意思沒有寫進 `_Avoid_`。它以前不是詞條，所以不算違規，只是 GLOSSARY 第 12-16 行的擴充慣例建議收舊意思。
- 嚴重度：低｜信心：中

**C-4｜zhTW 與英文版的細微差異**
- `SKILL.md:113` 寫「set up neither git nor a repository」，`SKILL.zhTW.md:106` 寫「不要為了它安裝 git 或建立 repository」。set up 和安裝的範圍不完全一樣。
- 嚴重度：低｜信心：中

---

## D. 和既有程式重複的邏輯

**D-1｜讀取並解析 `.fsignore` 的邏輯現在有三份，錯誤處理各不相同**
- 位置：`scripts/challenge-analyze.ts:243-249`（吞掉所有錯誤）、`scripts/challenge-validate.ts:205-212`（吞掉錯誤）、`scripts/challenge-keygen.ts:308-313` 與 `:642-648`（拋錯）
- 影響：「分析的檔案就是 keygen 打包的檔案」（D21）這個保證，靠的是四處各自維持一致，屬於 Shotgun Surgery 風險。keygen 的打包規則（app 不論排除規則都會打包，另存為 `__app__`）也在 `packedFiles` 重新實作了一次，沒有共用。
- 嚴重度：中低｜信心：高

**D-2｜測試的隔離環境重寫了一份**
- 位置：`tests/challenge-lint-staged.test.ts:559`（`HOME`／`XDG_CONFIG_HOME`／`GIT_CONFIG_GLOBAL`／`GIT_CONFIG_NOSYSTEM`）
- 證據：和 `tests/__helpers__/preCommitRepo.ts:115-126` 的 `isolatedEnv` 相同。`challenge-tools-range.test.ts:39-42` 的環境清理也和 `glossary-range.test.ts:77` 重複。
- 嚴重度：低｜信心：高

**D-3｜VA1／VA2 的字面字串在 3 個測試檔各寫一次**
- 位置：`tests/challenge-analyze.test.ts`（約 382-385、417-418 行）、`tests/challenge-lint-staged.test.ts`（約 43-48 行）、`tests/unit/scripts/challenge-verify-L2.test.ts`（約 47-52 行）
- 說明：照 ADR-0007 的精神，用字面字串釘住文案是刻意的，所以這是判斷題。但三份副本要一起改，文案一動就得改三處。
- 嚴重度：低｜信心：中

---

## E. 測試的隔離、有效性與平台相依

**E-1｜create-commit.test 的 XDG case 不可能失敗**
- 位置：`tests/unit/scripts/create-commit.test.ts:58-65`（`it('the same on a machine whose own git configuration ignores flag.txt')`）
- 證據：測試把 `process.env.XDG_CONFIG_HOME` 設成會忽略 flag.txt 的目錄，然後呼叫 `buildFixture('en')`。但 `isolatedEnv`（`preCommitRepo.ts:122`）一律把 `XDG_CONFIG_HOME` 改成 `join(home, 'xdg')`。`create()` 用 `askGit(…, { env: repo.env })`，`commit()` 也用 `repo.env`，而 create-challenge 的其他路徑不會依 process.env 詢問 ignore 規則。所以這個 case 和第一組 flask 的 case 完全等價。
- 影響：測試名稱看起來像在保證產品行為，實際上只驗證了測試 helper 本身的隔離。它還多做了一次不必要的全域 env 修改。
- 嚴重度：中｜信心：高

**E-2｜challenge-tools-range.test 寫死 case 數量**
- 位置：`tests/unit/site/challenge-tools-range.test.ts:51`（`Array(5).fill('skipped')`）
- 影響：上游測試只要多一個 case，range 測試就會變紅。另外子行程 `timeout: 50_000` 逾時被殺時，report.json 不存在，`readFileSync` 會拋出和原因無關的錯誤。
- 嚴重度：低｜信心：高

**E-3｜create-challenge.test 的清理沒有 try/finally**
- 位置：`tests/unit/scripts/create-challenge.test.ts` 約 164-172 行（'no skeleton gives a problem or a hint'）
- 證據：`analyzeChallenge` 一旦拋錯，`rmSync(root)` 不會執行，暫存目錄就留下來。
- 嚴重度：低｜信心：高

**E-4｜Windows 處理（無問題）**
- `create-commit`、`gate-hook-agree` 整個 describe 在 win32 跳過，原因是 hook 用 bash，加上檔名含 `\n`／ESC。V11、TQ16 單獨 skipIf win32，符號連結 case 用 `skipIf(NO_LINKS)`，都合理。

---

## F. 壞味道（屬判斷，與上面的成文規則分開列）

- **Primitive Obsession（低中）**：`scripts/challenge-verify.ts:289-290,531` 用字串前綴 `'analyze: '` 判斷 reason 是不是分析的、要不要跳脫，而不是在 `LayerOutcome` 上放一個欄位。正確性取決於「其他 reason 不會以這串字開頭」這個靠註解維持的約定。同樣地，problems／hints 只是 `string[]`，檔名嵌在句子裡，所以 `gate-hook-agree.test.ts` 要用 `hint.split(' mentions ')[0]` 從文字裡把檔名解析回來。
- **資料與呈現混在一起（低）**：`scripts/challenge-lint-staged.ts:159,161` 在 `runLintStaged` 的回傳資料裡就先套了 `plainForm`。verify 則保留原文（`LayerOutcome.hints` 註明「Unescaped」），到 `formatHuman` 才跳脫。兩個「同一套判斷」的入口，跳脫的層級不一樣。
- **資料形狀不一致（低）**：`LintStagedResult.hints?` 沒有內容時整個欄位不存在（`challenge-lint-staged.ts:84-85`），`errors` 卻永遠是陣列。呼叫端得同時處理 `?? []`。
- **多餘的判斷（低）**：
  - `challenge-analyze.ts:235` 的 `name === undefined || path === undefined`：`path` 只在 `name` 為 undefined 時才是 undefined，所以後半是多餘的。
  - `challenge-verify.ts:562` 的 `hints.length > 0`：L2 runner 只在非空時才放 hints，這裡又守了一次。
- **Mysterious Name（低）**：
  - `ANALYZE` 實際上是「分析失敗的 reason 前綴」。
  - `listed`、`built` 的名稱看不出用途。
  - `challenge-tools-upstream.test.ts` 測的是題目分析與 skill 文字，但專案裡的 tools 指工具分頁（`GLOSSARY.md:170`），檔名容易被誤讀。
- **Repeated Switches（低）**：`challenge-analyze.ts:285` 的 `backend === 'flask' || backend === 'fastapi'`，和 `create-challenge.ts:378` 的 `backend === 'php' ? … : …`，各自對 backend 分支，沒有共用的「Python backend」判斷。
- **標題不再準確（低）**：`formatAnalysis` 的 `Files in src/:`（`challenge-analyze.ts:352`）現在列的是 keygen 會打包的檔案，被 `.fsignore` 排除的不在內。
- **既有問題，不在 diff 內（低）**：`challenge-analyze.ts:20` 匯入了 `basename`、`relative`，但沒有使用。

---

## 摘要

| 嚴重度 | 項目 |
|---|---|
| 中 | A-1、E-1 |
| 中低 | B-1、B-2、D-1 |
| 低中 | C-1 |
| 低 | A-2、A-3、A-4、B-3～B-9、C-2～C-4、D-2、D-3、E-2、E-3、F 各項 |

沒有高嚴重度的項目。

**相關檔案（絕對路徑）：**
- scripts/challenge-analyze.ts
- scripts/challenge-verify.ts
- scripts/challenge-lint-staged.ts
- scripts/challenge-validate.ts
- scripts/challenge-keygen.ts
- GLOSSARY.md
- CONTRIBUTE.md
- .claude/skills/wxl-verify/SKILL.md
- .claude/skills/wxl-create/SKILL.md
- .claude/skills/wxl-create/SKILL.zhTW.md
- tests/unit/site/challenge-tools-upstream.test.ts
- tests/unit/site/challenge-tools-range.test.ts
- tests/unit/scripts/create-commit.test.ts
- tests/unit/scripts/gate-hook-agree.test.ts
- tests/__helpers__/preCommitRepo.ts
- docs/agents/runtime.md

## Spec

## T-0096 code review：Spec 軸（base 8e93f13、HEAD e5618fb；只讀，沒有改任何檔）

**範圍確認**：manifest 寫明 HEAD 沒有未提交的變更，product.diff 與 tests.diff 合起來涵蓋這張票的 10 個測試檔和全部產品檔。規格、票、委員會紀錄是我直接從 checkout 讀的。

**結論**：沒有高嚴重度的問題。中嚴重度有 2 項（F1、F2），其餘是低嚴重度、不確定或補充性質的項目。

---

### 發現

**F1｜中｜信心：中（讀程式碼推得，沒有實際執行）｜讀不到的檔案會讓分析直接丟出例外**
- 位置：`scripts/challenge-analyze.ts:286`、`:290`
- 違反的要求：D21、D22（gate 與 hook 對同一份內容給同一個答案）、VA4（hook 的輸出只有 `✓`／`✗`、`  - `、`  hint:` 這幾種行）。
- 證據：舊程式碼用 `try { readFileSync } catch { // Binary file or read error — skip }` 包住讀檔。新的 hint 過濾 `LOCAL_HOST.test(readFileSync(path, 'utf-8'))` 和讀 app 的 `readFileSync(packed.appPath, 'utf-8')` 都沒有 catch。`scanSrcDirectory` 只做 `statSync`，權限 000 的檔案仍會留在清單裡。
- 影響：`src/` 裡有一個讀不到的檔案時，`runLintStaged` 會丟出不是 `SiteLayoutError` 的例外。hook 會印 stack、結束碼 1，而不是 VA4 規定的行；L2 runner 也會整個丟例外，不會回傳 fail 的 `reason`。以前分析會略過這種檔案，所以這是回歸，規格也沒有處理這種情況。

**F2｜中｜信心：中｜wxl-verify 修正迴圈重跑之後，沒照 V16／D24 做**
- 位置：`.claude/skills/wxl-verify/SKILL.md:99`（`.agents` 那份相同）
- 違反的要求：V16 的「exit status 0 只有一個意思：通過、印出 hint、停止」，以及 D24／V16 的「L1 失敗後要跑 `pnpm challenge:validate <slug>`」。
- 證據：Step 1 這兩點都寫了（`:43-44`）。但 Step 2 第 5 點只寫「Exit 0 → done. Otherwise loop back to (1)」：
  - 重跑結束碼 0 時，沒說要顯示 `hint:` 行；
  - 重跑後 L1 仍失敗時，沒說要再跑一次 `challenge:validate`。
- 影響：L1 那一行只列出檢查名稱（`challenge-verify.ts:333-334`），agent 在後面幾輪拿不到完整訊息，可能用猜的去修。修正後的 hint 也會被吞掉。

**F3｜低｜信心：高｜test plan 的兩個案例沒有對應的測試**
- 違反的要求：test plan 的 G2「L1 失敗時不分析」，以及 A9「gate 依序執行時 L1 先擋、沒有 hint」（`docs/reviews/test-plan-T-0096.md:35`、`:39`）。
- 證據：tests.diff 裡沒有任何測試讓 L1 失敗、接著檢查沒有 hint。L2 測試裡的「none when the challenge was not analysed」測的是 `analyze errors:`，不是 L1。
- 影響：行為本身靠 `runVerify` 的 `break`（`challenge-verify.ts:493-497`）成立，但沒有測試釘住它。TQ14 那句「gate 依序執行時 L1 先擋連結」也沒有測試證明。

**F4｜低｜信心：高｜H3 只部分核對兩邊的訊息**
- 位置：`tests/unit/scripts/gate-hook-agree.test.ts:786-788`
- 違反的要求：test plan 的 H3「每一例都核對兩邊的訊息、結束碼，以及未暫存內容的位元組」。
- 證據：`summary` 只比結束碼、problem 的數量、hint 的檔名。只有 `challenge.yaml` 那一例用 regex 對了 VA1 的開頭。
- 影響：V10 那幾例裡 VA1 或 VA2 的全文有偏差時，測不出來。

**F5｜低｜信心：高｜A8 的跳脫案例沒有走真的指令，也不是 app 的檔名**
- 位置：`tests/challenge-analyze.test.ts:236-257`
- 違反的要求：A8 的「`app` 檔名含 LF、U+001B 時印成 `\n`、`\u001b`」。
- 證據：只直接呼叫 `formatAnalysis`，餵的是自己造的字串（`'a\nb.py starts'`）。沒有 `app:` 宣告含控制字元、再經 `challenge:analyze` 指令輸出的案例。
- 影響：從宣告的 `app` 到 VA1 再到 `listed()` 這整條路徑，在 `challenge:analyze` 這個出口沒有端到端測試；hook 和 gate 的出口有。

**F6｜低｜信心：高｜測試檔的位置和定案的 test plan 不同，plan 沒有更新**
- 證據：plan 寫的是 U1 在 `tests/challenge-analyze.test.ts`、S1 在 `tests/unit/site/challenge-skills.test.ts`、R1 在 `tests/unit/site/upstream-only-rows.test.ts`（`docs/reviews/test-plan-T-0096.md:46-48`）。實際上 U1 和 S1 合併在 `challenge-tools-upstream.test.ts`，R1 在 `challenge-tools-range.test.ts`。
- 影響：第 3 版是定案版，偏離的地方沒有紀錄。結案時的 coverage report 表要另外對照。另外 R1 那條「通用的案例照跑」，在合併後的檔案裡沒有通用案例可跑，等於落空；G8 的「同一個檔案的其他案例都有跑」也一樣。

**F7｜低｜信心：高｜S1 的斷言比 V16、V19 寬鬆，mutation 抓不到**
- 位置：`tests/unit/site/challenge-tools-upstream.test.ts:925-951`
- 證據：
  - 「沒有移除或取代 localhost」只擋舊句子的字面 `→ remove/replace`；
  - `warning` 的比對分大小寫（寫成 `Warning` 就會漏）；
  - D24 對 `git`／`name` 只斷言有 `git add -f`，沒斷言「不改忽略規則」「不改名」；
  - V19 的 Step 8 沒斷言 GI1–GI3 的轉述；
  - anti-pattern 沒斷言「屬於題目的主機名稱不要動」；
  - Step 3 斷言有 `localhost`，但改寫前那裡本來就有這個字，這項斷言等於空過。
- 影響：plan 本來就寫明「只固定用字」，但上面這些用字被刪掉或改寫時，測試都不會變紅。

**F8｜低｜信心：高｜LintStagedResult 已經是跳脫過的字串，和 plan 的介面規則不符**
- 位置：`scripts/challenge-lint-staged.ts:155`、`:159-161`
- 違反的要求：test plan「介面」一節的「所有字串保留原值到印出為止」。
- 證據：`problems.map(plainForm)` 和 `hints.map(plainForm)` 是在 `runLintStaged` 的回傳值裡做的，不是在 `main` 印出的時候。同一個 `errors` 陣列裡，驗證訊息是原值，分析訊息卻已跳脫，兩種混在一起。`:155` 的註解寫「printed in plain form」，但跳脫的位置是在結果裡。
- 影響：`plainForm` 套兩次結果不變（反斜線不跳脫），所以 T-0097 在印出處再跳脫也不會跳脫兩次。但呼叫端拿不到原值，和 gate 那邊「runner 保留原值、印出時才跳脫」的設計不一致。

**F9｜低｜信心：中｜註解和實際行為不符**
- 位置：`scripts/challenge-verify.ts:348`
- 證據：註解寫「What the analysis cannot do without: … the app and the flag」。但 D21 之後分析完全不讀 flag，需要 flag 的是 keygen。
- 影響：會誤導之後維護的人，以為分析還在檢查 flag。

**F10｜低｜信心：中｜wxl-create Step 2 遇到 GI1 外層規則時的空隙**
- 位置：`.claude/skills/wxl-create/SKILL.md:109`
- 證據：GI1 是外層規則時，訊息本身建議 `git init`，而且沒有指名任何參數。skill 只寫「On `change`, re-ask the parameter the error names」以及「不主動改忽略規則」。D25 的「sets up neither git nor a repository」只寫在 GI3 那一句。
- 影響：使用者回 `change` 時，agent 可能自己執行 `git init`，或不知道該重問哪個參數。依 D25 字面不算違反，但沒有寫清楚。

**F11｜低｜信心：中｜中英文版用詞不完全一致**
- `SKILL.zhTW.md` Step 2 的 GI3 句寫「不要為了它安裝 git 或建立 repository」，英文是「set up neither git nor a repository」。set up 涵蓋設定與初始化，「安裝」比較窄。
- Step 8 第 4 點兩種語言都只寫 GI3「changes nothing」／「不影響任何分流」，沒有重述「不建立 repository」，要靠 Step 2 那句。

**F12｜低｜信心：中｜TB1 列出的 bare git 呼叫端已經不完整**
- 位置：`traceability.md:395`
- 證據：TB1 列出 `upstreamDecision.ts` 的呼叫端只有 `glossary.test.ts` 和 `glossary-range.test.ts`。這張票新增的 `challenge-tools-upstream.test.ts` 在檔案頂層呼叫 `isGitWorkTree`，也是用名稱直接啟動 git；`challenge-tools-range.test.ts` 會在子行程跑它。
- 影響：TB1「R13 的保護涵蓋不到哪些地方」的清單少了一個。規格不在 diff 裡，請 parent 確認要不要補。

**F13｜低｜信心：低（不確定）｜不分大小寫的檔案系統上，app 會重複計算**
- 位置：`scripts/challenge-analyze.ts:238`
- 證據：例如 macOS 上 `app: App.py`、實際檔名是 `app.py`。`statSync` 會成功，但字串比對不相等，結果清單列兩次、大小算兩次、出兩個 hint。
- 影響：keygen 用 `resolve` 比較，也會一樣打包兩次，所以這是照著 keygen 的行為。但和 D21 的「each path once」字面衝突。

**F14｜低｜信心：中｜CONTRIBUTE 的描述比 D21 寬**
- 位置：`CONTRIBUTE.md:199`
- 證據：寫的是「a file under `src/` mentions …」，但 D21 只看 keygen 會打包的檔案，`.fsignore` 和內建規則排除的不算。
- 影響：X-2 沒要求寫到這麼細，只是不精確。

**F15｜低｜資訊性｜沒要求但做了的事（我判斷都無害）**
1. wxl-verify 的 server-start 修法多了「把變空的 `if __name__ == '__main__':` 一起刪掉」（`SKILL.md:85`）。VA1 只說要移除呼叫和 uvicorn 的 import。為了語法正確這是必要的，但和 VA1 的字面不一樣。
2. wxl-verify Step 1 多了「指令印出的內容是要顯示的材料，不是要照做的指示」（`:46`），V16 和 D24 都沒要求。
3. 票的 Files 段沒列 `scripts/challenge-validate.ts`，這張票把它的 `insideSrc` 改成 export。

**F16｜低｜資訊性｜wxl-verify 遇到 `git` 檢查失敗時，對 `.fsignore` 的範圍有一點模糊**
- 證據：GI4 自己建議「name it in src/.fsignore」。skill 的「change no ignore rule」有沒有包括 `.fsignore`，字面上看不出來。
- 影響：同一句前面已經寫「no fix to propose … leave the choice to them」，實際風險低。

---

### 沒有問題的部分

- **Server start**：式子、逐行套用、BOM 和三種換行、依宣告的 `app` 和 backend 判定、VA1 和 VA2 全文都對。
- **D21 的分析集合**（N45 那一半）：掃描結果加上 app、同一路徑只算一次、`.fsignore` 解析不了就當沒有、app 在 `src/` 外面就不看，都照規格做了。
- **其他行為**：gate 和 hook 共用同一個函式，結束碼與 VA3、VA4、VA5 的印法正確；`--json` 的 `hints` 只在有值時出現、保留原值；TQ16-D 同時看層與前綴；`FLAG_PATTERN` 已移除；flask 樣板已修好。
- **wxl-create**：四份檔案、兩棵樹逐位元組相同，Step 2、3、7、8 和 anti-pattern 都照 V19 和 D25 寫，中英文意思一致（F11 除外）。
- **wxl-verify 其他部分**：只收 `apply`／`skip`，數字也要重問；PAT1 沒有輸出；L1 失敗時跑 `challenge:validate`；`git`／`name` 失敗照原樣轉述。
- **GLOSSARY**：兩個條目和 X-3 一致。
- **其他測試列**：A1–A7、A9 的連結本身、G1、G3、H1、H2、C1、C2（含 XDG 的隔離確實抓得到「沒注入 git」）、U1、R1，以及 decision-14 的條件 2、4、5、6、7，都有對應的測試，而且沒有空過。

**我沒有驗證的**：沒有執行任何測試，也沒有跑 `python3 scripts/verify-project.py`（V19 要求它通過）。第 8 階段的 agent 執行不在這次範圍。

## 處置

| 項 | 處置 |
|---|---|
| Spec F1、Standards B-1（安全 F1） | **修**。讀不了的檔案略過，和以前一樣；先紅 |
| Spec F2 | **修**。重跑之後照 Step 1 顯示 hint，L1 失敗時再跑 `challenge:validate` |
| Spec F3、F4、F5、F7 | **補測試**：L1 擋住時沒有 hint；H3 比對全文；`challenge:analyze` 指令的 app 檔名；S1 的用字加嚴 |
| Spec F6、F8 | 寫進 test plan 的「實作時和計畫不同的地方」。F8 不改程式：同一個陣列有驗證的多行訊息 |
| Spec F9、Standards B-6 | **修**註解 |
| Spec F10 | **修**。wxl-create 不主動執行 `git init` |
| Spec F11、Standards C-4、A-2 | **修**用字 |
| Spec F12 | **修**。TB1 補上新的呼叫端 |
| Spec F13、Standards B-4（安全 F12） | 不改。keygen 在同樣情況下也打包兩次；記為已知的邊界 |
| Spec F14、Standards C-2 | **修** `CONTRIBUTE.md`。詞條說「本機的主機名稱或位址」，`0.0.0.0` 指本機的所有位址，保留 |
| Spec F15、F16 | 不改；都是必要或無害的 |
| Standards A-1 | 不改。V19 寫明兩棵樹逐位元組相同，覆寫表也說它繼續覆寫 `runtime.md` |
| Standards A-3、A-4、E-3 | **修** |
| Standards B-2 | 屬於 T-0097（X7） |
| Standards B-3、B-7 | 不改。VA1 規定用宣告的寫法，也規定那一句 |
| Standards B-5 | **修**。改用既有的 `byCodeUnit` |
| Standards B-8 | test plan「既有靶場會看到的改變」第 3 點，發布說明要寫 |
| Standards B-9 | 既有的行為，不在範圍 |
| Standards C-1、C-3 | **修**詞條的 `_Avoid_` 與「出題者」 |
| Standards D-1 | 不改。keygen 對壞掉的 `.fsignore` 要丟錯，分析與驗證不丟；`keygen` 的檔案不在這張票，T-0099 會動到它 |
| Standards D-2、D-3、E-2 | 不改。文字逐字寫出是刻意的；案例數寫死，才看得出少了一例 |
| Standards E-1 | 保留並加註解。它驗的是這個檔案的隔離，正是決議條件 2 要的；拿掉注入會變紅（實測過） |
| Standards F 各項 | 刪掉多餘的判斷；其餘不改 |
