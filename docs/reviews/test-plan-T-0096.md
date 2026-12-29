# T-0096 test plan（第 5 階段）

狀態：**等委員會定案**。定案之前不寫測試與產品程式。票：`.proj.tickets/0012-links-names-and-consent/T-0096-gate-and-hook-agree.md`；規格第 9 版；量測：`.proj.specs/0012-links-names-and-consent/review/measure-T-0096.md`；問題 TQ13–TQ16：同資料夾的 `T-0096-questions.md`。這是第 2 版，依反方檢查（`test-plan-T-0096-challenge.md`）修訂過。下表照各題的建議選項寫，決議不同時先改表。

**標記**

- ★ **新規則**：規格沒有寫的規則，或解釋規格的一種讀法。
- ◆ **放寬 hook**：以前不能 commit，之後可以。
- ✎ **改寫既有的測試或文字**。這張票不刪除任何檔案，也不會讓任何指令刪除或改寫靶場裡的檔案。

**先紅後綠**：每一列先寫*斜體*那一例，看它失敗，再實作；同一列其他案例用具名的 mutation 證明抓得到。標「回歸」的列一開始就是綠的，只靠 mutation。

## 介面

- `analyzeChallenge` 的回傳值以 `problems: string[]`、`hints: string[]` 取代 `warnings`（「Schemas」）。gate、hook、`challenge:analyze` 都用它，不另外寫判斷；既有測試裡每一處 `warnings` 都要跟著改名。不新增模組，所以測試輔助檔 `preCommitRepo.ts` 的複製清單不用改（那個檔可能和 T-0095 相衝）。
- `LayerOutcome`、`VerifyJsonResultEntry` 加上可省略的 `hints`；`LintStagedResult` 加上每一題的 hint。

## 測試

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| A1 | 內容分析 | app 啟動伺服器是 problem，全文等於 VA1，指出第一個符合的行 | `tests/challenge-analyze.test.ts` | V1、V2、V24；AC-18 | *flask 的 `app.run(host='0.0.0.0', port=8000)` 寫在 guard 下一行*；同一行、單引號與雙引號；沒有 guard；用 tab 縮排；`(` 前有空白；fastapi 的 `uvicorn.run(app)` 與含 `import uvicorn;` 的單行；兩行都符合時只有一個 problem、是第一行；CRLF、單獨的 CR、BOM 的行號。Mutation：只用 LF 分行；不去 BOM；拿掉 guard 那一段；回報最後一行 | |
| A2 | 內容分析 | 不是啟動伺服器的寫法沒有 problem。**回歸** | 同上 | V3、V4；AC-18 | V3 的六種；V4：`src/helper.py`、php 題目、`if x: app.run()`、只有 `import uvicorn`；同一類限制的兩種寫法：`if __name__ == '__main__': print('#'); app.run()`、`import uvicorn; uvicorn.run(app)`。Mutation：拿掉行首的限制；掃所有 `.py`；不看 backend | |
| A3 | 內容分析 | 固定已知限制的誤擋 | 同上 | V20；AC-18 | *多行字串裡的一行*；`if __name__ == 'nope':` 的下一行；`if __name__ == '__main__': print("; app.run(")` | ★ 最後一例（TQ15） |
| A4 | 內容分析 | 提到 `localhost` 是 hint，一個檔案一個，依 UTF-16 排序，全文等於 VA2 | 同上 | V5、V6；AC-19 | *app 裡的 `localhost`*；`LOCALHOST`、`127.0.0.1`、`0.0.0.0`；子資料夾的樣板；兩個檔案；同一個檔案三種都有仍是一個；不是文字的檔案；同時有 problem。Mutation：不排序；拿掉 `i`；任一字串拿掉 | ✎ 「warns when app code contains localhost references」改成 hint |
| A5 | 內容分析 | keygen 不打包的檔案沒有 hint，也不在清單與估計值裡 | 同上 | V5 最後一種；AC-19 | *`.fsignore` 指名的檔案*；指名的資料夾；內建排除的 `venv/`；解析不了的 `.fsignore`：不丟錯，用內建規則；`.fsignore` 指名 app 時，啟動伺服器仍是 problem（keygen 照樣載入 app） | ★ TQ13、解析不了的處理 |
| A6 | 內容分析 | `app` 指到 `src/` 之外時，不讀它來找啟動伺服器 | 同上 | N45 的後半；AC-6 | *`../../../outside.py` 含 `app.run()`：沒有 problem*；絕對路徑；`./app.py` 與 `sub/../app.py` 仍在 `src/` 內，照查。`flag` 在外面時：分析不再讀任何 flag，由 A7 涵蓋 | |
| A9 | 內容分析 | 連結照 TQ14 的決議處理 | 同上 | V5；AC-19 | *`src/` 裡指到外面、內容有 `localhost` 的連結*：選 A 有 hint（回歸），選 B 沒有；gate 依序執行時 L1 先擋、沒有 hint。不能建立連結的 Windows 略過 | ★ TQ14 |
| A7 | 內容分析、L1、hook | flag 的格式只有 `FLAG_VALUE_SHAPE` 一條規則 | `challenge-analyze`、`challenge-lint-staged`、`challenge-verify-L1` | V7、V8；AC-20 | *`flag{abcdefgh}`、`Ctf{abcdefgh}`：hook 通過*；V8 的三種：L1 的理由含 `flag-shape`，hook 印 `flag-shape:` 與它現在的全文，分析沒有任何一行 | ◆ 小寫的 `flag{…}`；✎ 既有三個 flag 警告的測試改成「分析不談 flag」 |
| A8 | `challenge:analyze` | 輸出是 VA5，結束碼不隨分析結果改變 | `challenge-analyze`（含既有的指令夾具） | V12；AC-19 | *以真的指令執行：有 problem，結束碼 0*；只有 hint；兩者都沒有（兩段都是 `  (none)`）；摘要欄標題 `Analysis`，`ok`、`1 problem(s)`、`2 hint(s)`、兩者以 `, ` 相連；驗證錯誤仍是 1 | ✎ `Warnings:`、`1 warning(s)` 的三個格式測試 |
| G1 | L2 | problem 讓 L2 失敗，理由是 `analyze: ` 加 VA1，不執行 keygen | `challenge-verify-L2` | V1、V2、V6；AC-18 | *flask 加 `app.run()`*；沒有 problem 時照舊 | |
| G2 | L2、`formatHuman` | hint 印在那一層的行之後，不影響結果 | `challenge-verify-L2` | V5、V6；AC-19 | *通過加一個 hint：`✓ L2 passed`、`  hint: …`、結束碼 0*；problem 加 hint：失敗行、hint、結束碼 1；keygen 失敗時 hint 仍印；驗證錯誤（`analyze errors:`）沒有 hint；L1 失敗時不分析。檔名含 LF 與 U+202E 時印成一行（Windows 略過） | ★ TQ16 |
| G3 | `formatJson` | L2 有 hint 才有 `hints` 欄位 | `challenge-verify-json` | V11；AC-19 | *有 hint*；沒有時整份輸出和現在逐位元組相同；失敗時也有；其他層沒有；讀回來是原值 | |
| H1 | `runLintStaged`、hook 的指令 | problem 擋、hint 不擋，印法是 VA4 | `tests/challenge-lint-staged.test.ts` | V1、V2、V5、V6；AC-18、AC-19 | *只有 hint：結束碼 0，`[pre-commit] ✓ s`、`  hint: …`*；problem 加 hint：`✗`、`  - …`、`  hint: …`、結束碼 1；兩題一好一壞；驗證不通過時不分析、沒有 hint；`P` 是兩個語系 | ◆ 提到 `localhost` 的題目；✎ Y69：`hasErrors` 從 true 改成 false，由新的 hint 斷言取代（規格的覆寫表已列） |
| H2 | gate 與 hook | 同一份內容，兩邊印出同樣的 problem 與 hint、同樣的順序 | `tests/unit/scripts/gate-hook-agree.test.ts`（新） | V9；AC-18、AC-19 | *一個 problem、兩個 hint*；只有 hint；都沒有。比的是兩邊印出的行，不是中間的物件。L2 用假的 keygen | |
| H3 | 真的 `git commit` | gate 看磁碟，hook 看暫存的內容 | 同上 | V10；AC-18 | *啟動伺服器只在未暫存的修改裡：commit 成功、L2 失敗，修改還在*；只在暫存的內容裡：commit 被擋、L2 通過，磁碟上的檔案不變 | |
| C1 | 樣板 | flask 樣板沒有 `app.run`、沒有 `__main__`，結尾一個換行 | `tests/unit/scripts/create-challenge.test.ts` | V14；AC-21 | *flask*；三種樣板經內容分析都沒有 problem、沒有 hint | |
| C2 | 真的 `git commit` | 三種 backend 剛建好就能 commit | `tests/unit/scripts/create-commit.test.ts`（新） | V13；AC-21 | *flask：`run()` 建立、`git add`、`git commit`，結束碼 0，檔案在 `HEAD` 裡*；fastapi；php；**完全沒有 commit 的 repository** 的第一次 commit。既有夾具可以直接用，已試過。keygen 用假的，真的 keygen 在第 8 階段 | ◆ flask |
| U1 | 上游的題目 | 四道題目沒有 problem、沒有 hint。只在上游執行。**回歸** | `tests/challenge-analyze.test.ts` | V15；AC-19 | 題目數大於零，避免空的集合也通過。Mutation：把 `FLAG{` 加進 hint 的字串 | |
| S1 | skill 的文字 | wxl-verify 與 wxl-create 說的和 V16、V19 一樣。只在上游執行 | `tests/unit/site/challenge-skills.test.ts`（新） | V16、V19；AC-22 | 兩棵樹逐位元組相同；*PAT1 沒有輸出*；沒有「結束碼 0 但有警告就進修正迴圈」；沒有「移除或取代 localhost」；有 `pnpm challenge:validate <slug>`；wxl-create 四份的 Step 2 有 GI1–GI3、Step 3 有兩種呼叫、Step 7 沒有結束碼與警告、Step 8 的 clean 是結束碼 0；中文版的 Step 3 有 Verification。**只固定用字，不證明 agent 會照做**，那由第 8 階段證明 | ✎ 兩個 skill 共六份檔案 |
| D1 | 詞彙表 | 兩個新條目通過既有的詞彙表測試。**回歸** | `tests/unit/site/glossary.test.ts`（不改） | X-3；AC-1、AC-23 | Mutation：拿掉其中一個 `_新造詞_` 宣告，語料測試變紅 | |

**不由測試涵蓋**：X-2（`CONTRIBUTE.md` 的用字，在第 6 階段逐句對照）；V17、V18、V21、V22、V25（agent 執行）；V23（真的瀏覽器）；L3 抓不抓得到未宣告的 `import uvicorn`。

**略過的平台**：H3、C2 在 `pre-commit-sh.test.ts` 略過 Windows 的同樣條件下略過；檔名含控制字元的案例在 Windows 略過。其餘在三個平台都跑。

## 既有靶場會看到的改變

1. ◆ 提到 `localhost`、`127.0.0.1`、`0.0.0.0` 的題目可以 commit，會多一行 `hint:`。
2. ◆ 小寫的 `flag{…}`、`Ctf{…}` 可以 commit。gate 本來就接受。
3. 用舊樣板建的 flask 題目，如果還留著最後那一段，L2 從通過變成失敗，hook 的理由也換成 VA1。那種題目本來就跑不起來。
4. `challenge:analyze` 的 `Warnings:` 換成 `Problems:` 與 `Hints:`，清單不再列 `.fsignore` 排除的檔案（TQ13）。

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

照票的「Stage 8」。先 commit 通過的條件與次數，再執行（ADR-0010）：V17、V18、V22、V25 各至少 10 次，V21 一次，共 41 次 `claude -p`。瀏覽器的判定看 Browser 面板的內容與錯誤的最後一行，不只看 503，因為 Pyodide 還在載入時也是 503（量測第 1 節）。

## 順序

A1–A9 → G1–G3 → H1–H3 → C1、C2 → U1 → S1 與 skill → D1 與文件。每一組一個以上的 commit。
