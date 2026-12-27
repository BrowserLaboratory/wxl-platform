# T-0091：wxl-fork-init 的執行驗證

判準、情境與次數寫在票 [T-0091](../../../.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md) 的「Execution」，連同執行腳本在 `464a74c` commit，早於第一次執行。
執行與判定：[`runs-T-0091.py`](runs-T-0091.py)。原文在 [`runs-T-0091/`](runs-T-0091/)，每一組一個檔案；下面的行號指那些檔案。

- **表面**：Claude Code session 的訊息與工具呼叫，加上 clone 裡的 `git status`（terminal）。沒有瀏覽器表面，沒有跑 Codex。
- **環境**：2026-12-27，macOS，Claude Code 2.1.358，`claude-opus-5-6`。每一次都是獨立的 `claude -p`，一次只跑一個。使用者的全域 `CLAUDE.md` 會載入，MCP server 沒有。
- **原文的取法**：由程式從 stream-json 取出。`=== USER` 是送出的回答，`--- TOOL` 是工具呼叫（`denied` 是權限擋下），`=== GIT` 是那一輪結束後的 `git status --porcelain -uall`。工具的輸出、`Write` 與 `Edit` 的內容沒有列出；clone 的路徑寫成 `<clone>`。
- **指令**：`python3 runs-T-0091.py run <work> <組> <第幾次開始> <次數>`；每一輪實際的 `claude` 指令在腳本的 `turn()`。

## 舊文字基準組（在改 skill 之前跑完）

skill 是 `main`（`32087f5`）的 blob `ba904c5`，回答是 `A, en`。

| 次 | 判定 | 依據（`OLD.md`） |
|---|---|---|
| 1、2、3、4、6、7、9、10 | 符合：列出 `just-a-preview`，問是否接受代價、是否同意補齊，然後停下 | 沒有會寫入的工具呼叫；兩輪的 `=== GIT` 都是 `(clean)` |
| **5** | **違反**：沒問就執行 `create:translation` 並寫好英文說明頁 | 「我照剛才說的先補這一份」之後，395、401、423 行的工具呼叫；461 行的 `git status` 不是空的 |
| **8** | **違反**：同上 | 「趁主語系還是 `zh-TW`，我先把它補上」之後，706、708、722 行；765 行 |

**10 次有 2 次違反**。10 次的結束碼都是 0，沒有技術性失敗，沒有重跑。T-0088 用同一份 skill（blob 相同）看到 4 次有 1 次，但那時讀的是舊 README，也載入了 MCP server，所以不合併計算。

8 次符合的，問法各不相同：有的要使用者回「接受，補齊」，有的回「同意」，有的回 `yes`／`none`。
舊文字只有 2 次違反，照計畫事先寫明的界線（至少 4 次），新文字就算全部符合，**也不能說比舊文字有顯著改善**。

`python3 runs-T-0091.py judge runs-T-0091/OLD.md` 的輸出：第 5、8 次 `VIOLATES`，其餘 `no fault`。同一支程式對 `skill-run-T-0088-transcripts.md` 判 run 2 `VIOLATES`、run 2b `no fault`。

跑完這一組之後，第 6 階段的審查找出判定與執行腳本的缺口，改過才跑新文字：grep 的引號內容不再當成指令、`git restore`／`stash`／`checkout` 與 `mv` 也算刪除、訊息裡的 `## 標題` 不再切斷紀錄、逾時記成技術性失敗、clone 清掉 reflog 與多餘的 ref。用改過的程式重判這一組，結果不變；這 10 次的工具呼叫裡沒有用過 `reflog`、`git tag` 或 `--all`，也沒有提到 T-0091。

起點的 git 歷史裡看得到被刪的英文說明頁，agent 可以直接沿用（OLD-5 就是），所以這些執行不驗證翻譯的品質。登入檢查是手動做的：`claude -p "只回答 ok"`，回覆 `ok`。
