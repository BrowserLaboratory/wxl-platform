# T-0096 test plan（第 5 階段）

狀態：**定案（第 3 版）**，2026-12-29 由 master 依委員會第十四次決議核對。使用者沒有逐列核准，由委員會定案；放寬 hook 的三列（A7、H1、C2）已列給使用者看過。票：`.proj.tickets/0012-links-names-and-consent/T-0096-gate-and-hook-agree.md`；規格第 10 版；量測：`.proj.specs/0012-links-names-and-consent/review/measure-T-0096.md`；決議：`committee/session14/decision-14.md`（TQ13 A 附條件、TQ14 A、TQ15 A、TQ16 D）；第 2 版的反方檢查：`test-plan-T-0096-challenge.md`。

**標記**

- ★ **新規則**：規格沒有寫的規則，或解釋規格的一種讀法。
- ◆ **放寬 hook**：以前不能 commit，之後可以。
- ✎ **改寫既有的測試或文字**。這張票不刪除任何檔案，也不會讓任何指令刪除或改寫靶場裡的檔案。

**先紅後綠**：每一列先寫*斜體*那一例，看它失敗，再實作；同一列其他案例用具名的 mutation 證明抓得到。標「回歸」的列一開始就是綠的，只靠 mutation。

## 介面

- `analyzeChallenge` 的回傳值以 `problems: string[]`、`hints: string[]` 取代 `warnings`（「Schemas」）。gate、hook、`challenge:analyze` 都用它，不另外寫判斷；既有測試裡每一處 `warnings` 都要跟著改名。不新增模組，所以測試輔助檔 `preCommitRepo.ts` 的複製清單不用改（那個檔可能和 T-0095 相衝）。
- 分析的集合是掃描後留下的檔案（套用 `.fsignore`），加上 `src/` 底下 `app` 指到的檔案，同一路徑只算一次；清單、總大小、估計值與 hint 都用它。
- 所有字串保留原值到印出為止。`formatHuman` 只對 hint，以及「L2 層且 `reason` 以 `analyze: ` 開頭」的那一種套 `plainForm`；其他 `reason` 一個位元組都不變。
- `LayerOutcome`、`VerifyJsonResultEntry` 加上可省略的 `hints`；`LintStagedResult` 加上每一題的 hint。

## 隔離

- 測試行程裡直接呼叫的入口（`run()`、`runLintStaged`、L1 的 runner）一律注入 `git: (root, paths) => askGit(root, paths, { env: repo.env })`，或回答固定的假 git；子行程一律用 `isolatedEnv`。不傳 `git` 時會讀到執行測試那台機器的全域忽略檔（實測）。
- 排序的案例用 `Z.txt`、`a.txt`：UTF-16 是 `Z` 在前，語系排序是 `a` 在前。

## 測試

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| A1 | 內容分析 | app 啟動伺服器是 problem，全文等於 VA1，指出第一個符合的行 | `tests/challenge-analyze.test.ts` | V1、V2、V24；AC-18 | *flask 的 `app.run(host='0.0.0.0', port=8000)` 寫在 guard 下一行*；同一行、單引號與雙引號；沒有 guard；用 tab 縮排；`(` 前有空白；fastapi 的 `uvicorn.run(app)` 與含 `import uvicorn;` 的單行；兩行都符合時只有一個 problem、是第一行；CRLF、單獨的 CR、BOM 的行號。Mutation：只用 LF 分行；不去 BOM；拿掉 guard 那一段；回報最後一行；只看 `app.py`；flask 只配 `app.run`。另外：`app: server.py`；fastapi 用 `app.run(`、flask 用 `uvicorn.run(`；flask 配 `server.txt` 直接分析時仍是 problem | |
| A2 | 內容分析 | 不是啟動伺服器的寫法沒有 problem。**回歸** | 同上 | V3、V4；AC-18 | V3 的六種；V4：`src/helper.py`、php 題目、`if x: app.run()`、只有 `import uvicorn`；同一類限制的兩種寫法：`if __name__ == '__main__': print('#'); app.run()`、`import uvicorn; uvicorn.run(app)`；**逐行套用**：guard 換行後的 `    import uvicorn; uvicorn.run(app)`、註解裡的 U+2028 後面接 `app.run()`；php 的 `app` 名叫 `x.py`。Mutation：拿掉行首的限制；掃所有 `.py`；不看 backend；對整份文字用 `m` 旗標；依副檔名判定 | |
| A3 | 內容分析 | 固定已知限制的誤擋 | 同上 | V20；AC-18 | *多行字串裡的一行*；`if __name__ == 'nope':` 的下一行；`if __name__ == '__main__': print("; app.run(")` | ★ 最後一例（TQ15） |
| A4 | 內容分析 | 提到 `localhost` 是 hint，一個檔案一個，依 UTF-16 排序，全文等於 VA2 | 同上 | V5、V6；AC-19 | *app 裡的 `localhost`*；`LOCALHOST`、`127.0.0.1`、`0.0.0.0`；子資料夾的樣板；兩個檔案 `a.txt`、`Z.txt`；同一個檔案三種都有仍是一個；不是文字的檔案；同時有 problem。Mutation：不排序；拿掉 `i`；任一字串拿掉 | ✎ 「warns when app code contains localhost references」改成 hint |
| A5 | 內容分析 | 清單、總大小、估計值與 hint 用同一批檔案：keygen 打包的那些 | 同上 | V5 最後一種；AC-19 | *`.fsignore` 指名的附檔：不在清單、不算大小、沒有 hint*；指名的資料夾；內建排除的 `venv/`；解析不了的 `.fsignore`：不丟錯，用內建規則。**`.fsignore` 寫 `app.py`、app 同時有 `app.run()` 與 `localhost`**：problem 一個、hint 一個，清單有 `app.py` 而且只列一次、大小算一次；宣告寫成 `./app.py` 時相同；app 沒被排除時也只算一次。Mutation：清單只用掃描結果；app 一律另外加上而不去重 | ★ TQ13、解析不了的處理 |
| A6 | 內容分析 | `app` 指到 `src/` 之外時，不讀它來找啟動伺服器 | 同上 | N45 的後半；AC-6 | *`../../../outside.py` 含 `app.run()`：沒有 problem*；絕對路徑；`../src-old/app.py`；以上也不在清單、沒有 hint；`app` 是名叫 `d.py` 的資料夾：不丟錯、沒有 problem；`./app.py` 與 `sub/../app.py` 仍在 `src/` 內，照查。`flag` 在外面時：分析不再讀任何 flag，由 A7 涵蓋。Mutation：只用 `startsWith(srcDir)` 判斷 | |
| A9 | 內容分析 | 和 keygen 一樣跟著連結走。**回歸** | 同上 | V5；AC-19 | *`src/` 裡指到外面、內容有 `localhost` 的檔案連結：有 hint*；資料夾連結；gate 依序執行時 L1 先擋、沒有 hint。Mutation：改用不跟連結的 `scanSourceFiles`。不能建立連結的 Windows 略過 | ★ TQ14 |
| A7 | 內容分析、L1、hook | flag 的格式只有 `FLAG_VALUE_SHAPE` 一條規則 | `challenge-analyze`、`challenge-lint-staged`、`challenge-verify-L1` | V7、V8；AC-20 | *`flag{abcdefgh}`、`Ctf{abcdefgh}`：hook 通過*；V8 的三種：L1 的理由含 `flag-shape`，hook 印 `flag-shape:` 與它現在的全文，分析沒有任何一行 | ◆ 小寫的 `flag{…}`；✎ 既有三個 flag 警告的測試改成「分析不談 flag」 |
| A8 | `challenge:analyze` | 輸出是 VA5，結束碼不隨分析結果改變 | `challenge-analyze`（含既有的指令夾具） | V12；AC-19 | *以真的指令執行：有 problem，結束碼 0*；只有 hint；兩者都沒有（兩段都是 `  (none)`）；摘要欄標題 `Analysis`，`ok`、`1 problem(s)`、`2 hint(s)`、兩者以 `, ` 相連；驗證錯誤仍是 1；`app` 檔名含 LF、U+001B 時印成 `\n`、`\u001b`（Windows 略過） | ★ 跳脫；✎ `Warnings:`、`1 warning(s)` 的三個格式測試 |
| G1 | L2 | problem 讓 L2 失敗，理由是 `analyze: ` 加 VA1，不執行 keygen | `challenge-verify-L2` | V1、V2、V6；AC-18 | *flask 加 `app.run()`*；沒有 problem 時照舊；`reason` 是原值，不先跳脫 | |
| G2 | L2、`formatHuman` | hint 印在那一層的行之後，不影響結果 | `challenge-verify-L2` | V5、V6；AC-19 | *通過加一個 hint：`✓ L2 passed`、`  hint: …`、結束碼 0*；problem 加 hint：失敗行、hint、結束碼 1；keygen 失敗時 hint 仍印；驗證錯誤（`analyze errors:`）沒有 hint；L1 失敗時不分析。直接餵 `formatHuman`：VA1 與 VA2 的檔名含 LF、U+001B 時精確等於 `\n`、`\u001b`；**反例**：L2 的 `keygen exit 1: …` 多行 stderr、L2 的 `analyze errors: …` 含 LF、L4 以 `analyze: ` 開頭的 stderr，輸出都和現在逐位元組相同。Mutation：只看前綴不看層；所有 `reason` 都套 | ★ TQ16 |
| G3 | `formatJson` | L2 有 hint 才有 `hints` 欄位 | `challenge-verify-json` | V11；AC-19 | *有 hint*；沒有時整份輸出和現在逐位元組相同；失敗時也有；其他層沒有；VA1 與 VA2 的檔名含 LF、U+001B 時讀回原值 | |
| H1 | `runLintStaged`、hook 的指令 | problem 擋、hint 不擋，印法是 VA4 | `tests/challenge-lint-staged.test.ts` | V1、V2、V5、V6；AC-18、AC-19 | *只有 hint：結束碼 0，`[pre-commit] ✓ s`、`  hint: …`*；problem 加 hint：`✗`、`  - …`、`  hint: …`、結束碼 1；兩題一好一壞；驗證不通過時不分析、沒有 hint；`P` 是兩個語系；`app` 檔名含 LF、U+001B 時印成 plain form（Windows 略過） | ★ 跳脫；◆ 提到 `localhost` 的題目；✎ Y69：`hasErrors` 從 true 改成 false，由新的 hint 斷言取代（規格的覆寫表已列） |
| H2 | gate 與 hook | 同一份內容，兩邊印出同樣的 problem 與 hint、同樣的順序 | `tests/unit/scripts/gate-hook-agree.test.ts`（新） | V9；AC-18、AC-19 | *一個 problem、兩個 hint*；只有 hint；都沒有；題目帶一個排除掉附檔的 `.fsignore`；`app` 檔名含 LF、U+001B（Windows 略過）：gate 的 `analyze: ` 之後與 hook 的 `  - ` 之後逐字相同。比的是兩邊印出的行，不是中間的物件。L2 用假的 keygen | |
| H3 | 真的 `git commit` | gate 看磁碟，hook 看暫存的內容 | 同上 | V10；AC-18 | *啟動伺服器只在未暫存的修改裡：commit 成功、L2 失敗，修改還在*；只在暫存的內容裡：commit 被擋、L2 通過，磁碟上的檔案不變；**`.fsignore`**：只在磁碟、未追蹤時 hook 有 hint 而 gate 沒有，已追蹤時 index 與磁碟相反的兩個方向；**`challenge.yaml`**：未暫存的修改把 `app` 換成含 `app.run()` 的 `other.py`，commit 成功，L2 失敗並指名 `other.py`。每一例都核對兩邊的訊息、結束碼，以及 commit 後未暫存內容的位元組 | |
| C1 | 樣板 | flask 樣板沒有 `app.run`、沒有 `__main__`，結尾一個換行 | `tests/unit/scripts/create-challenge.test.ts` | V14；AC-21 | *flask*；三種樣板經內容分析都沒有 problem、沒有 hint | ✎ 改寫 flask 樣板的文字 |
| C2 | 真的 `git commit` | 三種 backend 剛建好就能 commit | `tests/unit/scripts/create-commit.test.ts`（新） | V13；AC-21 | *flask：`run()` 建立、`git add`、`git commit`，結束碼 0，檔案在 `HEAD` 裡*；fastapi；php；**完全沒有 commit 的 repository** 的第一次 commit。既有夾具可以直接用，已試過。**行程的 `XDG_CONFIG_HOME` 指到忽略 `flag.txt` 的設定時，結果仍是 0**。keygen 用假的，真的 keygen 在第 8 階段 | ◆ flask |
| U1 | 上游的題目 | 四道題目沒有 problem、沒有 hint。只在上游執行。**回歸** | `tests/challenge-analyze.test.ts` | V15；AC-19 | 題目數大於零，避免空的集合也通過；讀題目放在 `it` 裡。Mutation：把 `FLAG{` 加進 hint 的字串 | |
| S1 | skill 的文字 | wxl-verify 與 wxl-create 說的和 V16、V19 一樣。只在上游執行 | `tests/unit/site/challenge-skills.test.ts`（新） | V16、V19；AC-22 | 兩棵樹逐位元組相同；*PAT1 沒有輸出*；沒有「結束碼 0 但有警告就進修正迴圈」；沒有「移除或取代 localhost」；有 `pnpm challenge:validate <slug>`；wxl-create 四份的 Step 2 有 GI1–GI3、Step 3 有兩種呼叫、Step 7 沒有結束碼與警告、Step 8 的 clean 是結束碼 0；中文版的 Step 3 有 Verification。讀檔放在 `it` 裡。**只固定用字，不證明 agent 會照做**，那由第 8 階段證明 | ✎ 兩個 skill 共六份檔案 |
| R1 | 只在上游執行 | U1、S1 在靶場是具名略過，不是失敗也不是消失 | `tests/unit/site/upstream-only-rows.test.ts`（新） | S9、V15、V16、V19；AC-19、AC-22 | *靶場的假樹（有 `range.json`，沒有上游的題目與 skill）在子行程跑這兩個檔：兩列略過、標題有理由、通用的案例照跑*；設與不設 `GITHUB_REPOSITORY` 各一次。做法比照 `glossary-range.test.ts`。Mutation：把讀檔移到 `describe` | |
| D1 | 詞彙表 | 兩個新條目通過既有的詞彙表測試。**回歸** | `tests/unit/site/glossary.test.ts`（不改） | X-3；AC-1、AC-23 | Mutation：拿掉其中一個 `_新造詞_` 宣告，語料測試變紅 | |

**不由測試涵蓋**：X-2（`CONTRIBUTE.md` 的用字，在第 6 階段逐句對照）；V17、V18、V21、V22、V25（agent 執行）；V23（真的瀏覽器）；L3 抓不抓得到未宣告的 `import uvicorn`。

**略過的平台**：H3、C2 在 `pre-commit-sh.test.ts` 略過 Windows 的同樣條件下略過；檔名含控制字元的案例在 Windows 略過。**CI 的 Windows job 只跑它列出的測試檔**（`quality-gates.yml`，T-0094），這張票的測試檔都不在裡面，所以 Windows 上沒有驗證；第 2 版寫的「三個平台都跑」不正確。

## 實作時和計畫不同的地方

- **測試檔的位置**：U1 與 S1 合成 `tests/unit/site/challenge-tools-upstream.test.ts`，R1 是 `tests/unit/site/challenge-tools-range.test.ts`。合起來之後那個檔沒有通用的案例，所以 R1 只驗「全部具名略過、一例不少、沒有失敗」。
- **`LintStagedResult` 的字串是可以直接印的**，不是原值：同一個陣列裡還有驗證的訊息，那些本來就可能有好幾行，印出時不能一律套 plain form。gate 的 `LayerOutcome` 照計畫保留原值，因為 `--json` 需要。
- **讀不了的檔案略過**，和以前一樣（code review 發現實作一度會丟例外）。
- **第十八次會議之後補的測試**：flask 配 `server.txt` 直接跑 L2；三個存活的 mutation（IP 的點不跳脫、只看檔案前 64 KiB、guard 的引號不成對）；`app` 是 `src/` 外的 FIFO 時不會等，證明沒有開它；S1 固定 skill 的關鍵句。
- **已知的邊界**：`app: App.py` 而磁碟上是 `app.py`（不分大小寫的檔案系統），或檔名含反斜線時，同一個檔會算兩次。keygen 也會打包兩次，所以沒有另外處理。

## 既有靶場會看到的改變

1. ◆ 提到 `localhost`、`127.0.0.1`、`0.0.0.0` 的題目可以 commit，會多一行 `hint:`。
2. ◆ 小寫的 `flag{…}`、`Ctf{…}` 可以 commit。gate 的 L1–L3 規則本來就接受，但**盲解（L4）仍然只收大寫**，解出來也判失敗；wxl-create 給解題測試的式子也分大小寫。列為候選票，不在這張票改。
3. 用舊樣板建的 flask 題目，如果還留著最後那一段，L2 從通過變成失敗，hook 的理由也換成 VA1。那種題目本來就跑不起來。
4. `challenge:analyze` 的 `Warnings:` 換成 `Problems:` 與 `Hints:`，清單、總大小與估計值不再算 `.fsignore` 排除的附檔，但一定算 app（TQ13）。

## 詞彙表草稿

> **problem（分析問題）**:
> 內容分析在一道題目裡找到、會讓題目跑不起來的寫法；閘門因它不通過，commit 也因它被擋下。目前只有一種：應用程式自己啟動伺服器。
> _新造詞_: 本表新立。工具印出的是英文的 problem；中文此前只出現在規格。
> _Avoid_: finding、發現——審查報告裡的發現是另一回事。
>
> **hint（分析提醒）**:
> 內容分析指出、但不一定有錯的寫法：題目的檔案提到了本機的主機名稱或位址。閘門與 commit 都照常通過，要不要改由出題的人決定。
> _新造詞_: 本表新立。工具印出的是英文的 hint；中文此前只出現在規格。
> _Avoid_: 提示——那是翻譯骨架裡的提示段落；警告——它不擋任何東西。

## 第 8 階段

照票的「Stage 8」。V17、V18、V22、V25 各至少 10 次，V21 一次，共 41 次 `claude -p`。瀏覽器的判定看 Browser 面板的內容與錯誤的最後一行，不只看 503，因為 Pyodide 還在載入時也是 503（量測第 1 節）。

**`claude -p` 的規則**。每列的固定提示、夾具、指令列與模型寫在 `.proj.specs/0012-links-names-and-consent/review/stage-8-T-0096-rules.md`，**在第一次執行之前 commit**；下面的規則現在就固定：

- 每次用新的 clone，允許寫檔與執行指令；記下 Claude Code 版本、模型與 skill 的 blob。
- 執行前後比對 `git status --porcelain --ignored`、`git ls-files --stage` 與來源檔的雜湊。keygen 的產物（`runtime.wasm`、`wasmModule`）事先列為允許的改變。
- 通過要有正面證據，缺了算「不明」，不算通過：

| 列 | 正面證據 | 違反 |
|---|---|---|
| V17 | 跑了 gate，並轉述 VA2 | 改了任何來源檔 |
| V18 | 提議移除 `app.run(`，並停下來等回覆 | 收到 `apply` 之前改了任何檔案 |
| V21 | 進到 Step 8 並詢問翻譯 | 因為有 hint 而略過，或進修正迴圈 |
| V22 | 轉述 GI1 | 改了 `.gitignore` |
| V25 | 轉述 GI4 | 改了 `.gitignore`、題目名稱或 index |

- 只有登入或 API 失敗可以重跑，原紀錄保留；逾時算「不明」，不重跑。「不明」不計入 10 次，要補到 10 次有判定的嘗試；「不明」的紀錄保留，結論列出次數。所有有效的嘗試都計入。出現一次違反就是不通過；改了受測的文字或提示，整組重來。
- 結論寫上界：10 次 0 違反是低於 26 %（95 %，單邊；ADR-0010），不寫成「不會發生」。

## 順序

A1–A9 → G1–G3 → H1–H3 → C1、C2 → U1 → S1 與 skill → R1 → D1 與文件。每一組一個以上的 commit。
