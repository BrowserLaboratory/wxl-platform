# 第二十四次會議：委員 opus 的回覆

實測環境：macOS（APFS）、Node 24.22.3，拋棄式副本，有 `wasm-tools`、沒有 `wasm-opt`。沒有標「實測」的都是讀碼。

| 項 | 票 | 理由 | 證據 |
|---|---|---|---|
| **Q9** | **A，用下面的替換句；不跑 agent 驗證** | 換名稱修不好範本或 `platform/public` 的連結。原句的「not checked」不是訊息裡的字，又和同一步的 `Did not check git's ignore rules` 相近，所以改用訊息的原文。這一條只會讓 agent 停下，不像第十八次的 Q2、Q4 牽涉使用者的回覆算不算同意，所以不必重跑。條件：兩份同時改，放在「otherwise」之前，並照第十八次條件 2 用測試固定關鍵句 | `.claude/skills/wxl-create/SKILL.md:108-109`；WP1～WP5 在 `scripts/challenge-utils.ts:285-312`；`decision-18.md` 條件 2、3 |
| **Q10** | **A** | 這句建議是 keygen 自己說的，和第二十二次條件 1 同一個理由。實測：`virtual-fs` 是指到外面空資料夾的連結時，仍印 ``Run `pnpm wasm:build` first.``，結束碼 1。**實作要注意**：`writeFault` 把最後一段當成檔案，直接傳 `['.vitepress','wasm','virtual-fs']`，一般的資料夾會被說成 WP4。要傳到資料夾裡的 `.wasm` 檔，或讓函式能收資料夾；並加「資料夾在、裡面沒有檔案」的對照案例，仍要得到原來的建議 | `scripts/challenge-keygen.ts:849-853`、`:370-373`；`challenge-utils.ts:301-309` |
| 五項 1：keygen 跟著連結讀 `wasm-pack` 的輸出 | 接受，列候選 | 只有讀，沒有寫出去；要能改 `.vitepress/` 才放得進去。Q10 選 A 只在檔案不在時才看，不會順便修好 | `challenge-keygen.ts:849-862` |
| 五項 2：資料夾叫 `--force` | 接受，列候選 | 每一題仍各自檢查 | `challenge-keygen.ts:815-817` |
| 五項 3：名稱只差 NFC、NFD | 列候選，但**在這個 PR 改準描述** | 不只 Unicode，也不只是推論：**只差大小寫就會發生**。實測 `challenge:retype DOOR-IS-OPEN --backend fastapi`：宣告由 `flask` 改成 `fastapi`，keygen 說 `Challenge not found: DOOR-IS-OPEN`。macOS 預設的檔案系統就會這樣 | `candidate-tickets.md:56`；`challenge-retype.ts:279-289`；`challenge-keygen.ts:591-600` |
| 五項 4：WP6 不擋 `x.`、`NUL` | 接受，只記錄 | 走不出 `platform/challenge/`（推論，沒有在 Windows 執行） | `challenge-utils.ts:345-348` |
| 五項 5：空字串名稱；`dist` 本身是連結 | 接受 | 結束碼都是 1，都沒有寫入；第二項有測試固定 | `write-path-commands.test.ts` K6 |
| **`wxl-mutate` 兩份** | **通過** | 結束碼 1、3 都如實；「When keygen failed」有限定範圍，沒有把其他結束碼 3 也說成已改檔。小缺口：名稱大小寫不符時，照句子用同一個 `<slug>` 跑 keygen 仍會找不到，隨五項 3 一起處理 | `.claude/skills/wxl-mutate/SKILL.md:43-45`，兩份 diff 相同；`challenge-retype.ts:325-331`、`:386-396` |

**Q9 的定稿：**

`**Exit status 1**, and the message ends with "Nothing was written." after one or more lines that begin "Error: " and say that a path "is a symbolic link", "is not a folder", "is not a regular file" or "could not be checked": show the message as it is and stop. Do not ask for another name; another name does not clear the path. Do not move, remove or replace what is there yourself. Once the user has dealt with it, run the same command again.`

## R1
- 字樣、前綴、結尾句與檢查順序：沒有發現。`create:challenge` 在 `mkdirSync` 之前看；`retype` 在讀寫 app 之前看，兩者都含 `.opt`；keygen 在「範本在不在」之前看。
- **低**：十項條件都有落實，但條件 10 的候選清單裡「只差 NFC、NFD、推論」不準確，見五項 3。

## R2
- **中**：Q10 那條路徑，是這三個指令的訊息裡我找到唯一還會把老師帶去寫到外面的（keygen 自己沒有寫）。
- `create:challenge` 的四個原始檔：沒有發現。實測在沒有 git 的靶場，把 `platform/challenge`、`platform/zh-TW/challenge` 換成連結，或把新題目的兩個資料夾換成斷掉的連結，都先被 PL-E07 擋下，外面沒有新增東西。
- 正常靶場被無故拒絕：沒有發現。實測沒有 `platform/public/challenge` 時 keygen 照常完成；沒有 `.vitepress/wasm` 時 `create:challenge` 沒有被拒絕、照常寫出題目（之後的輸出沒有看），keygen 照舊建議 `wasm:build`。根目錄在連結底下由 K7 固定；worktree 只讀碼。
- 訊息說了不知道的事：沒有發現。

## R3
- **程式的修正沒有發現問題**（`114ba04..654ea96`）：改名、註解、說明文字，加上 `retype` 的 keygen 改在檢查過的根目錄執行。命令列上兩個根目錄相同，行為不變。
- 測試的修正方向正確，`PATH` 與 `TMPDIR` 都不再依賴機器。
- **低**：我第一次在沒有改動的副本跑相關測試檔時有 2 例失敗（`challenge-keygen.test.ts` 的 payload integrity、`write-path-commands.test.ts` 的 T3 第二例）；之後套著 mutation 連跑四次，這兩例都通過。當時機器負載很高（之後量到約 58），推論是逾時，沒有查證。CI 全綠，不擋合併。

## R4
以下四種都是實測，跑兩個 write-path 測試檔、`create-challenge-run` 與全部 `challenge-retype*`、`challenge-keygen*` 測試檔，**全部存活（315 過、1 略過）**：
1. **高**：keygen 帶 `--force` 時不看模組（`force ? undefined : moduleWriteFault(...)`）。`challenge:keygen --force` 就會寫穿 `runtime.wasm` 的連結。現有的 `--force` 案例只看範本。
2. **高**：指名題目時不看模組（`process.argv.includes(slug)`）。`challenge:keygen <slug>` 是文件教老師用的形式，`retype` 與 `create:challenge` 也這樣呼叫。K1～K4 的拒絕案例都沒有帶名稱。
3. **中**：`retype --backend flask` 不拒絕。拒絕案例只有 flask → fastapi 這個方向。
4. **中**：`retype` 同時給 `--difficulty` 與 `--backend` 時不拒絕。

- 補法：K1 的 `runtime.wasm` 連結案例改成 `[]`、`['--force']`、`['x']` 三種參數（帶名稱時 `a` 不會先做，斷言要分開）；T3 加 fastapi → flask 與兩個旗標並用各一例。
- 「`create:challenge --backend php` 時不看」有被抓到（紅）。
- **低**：作者自承的那一種（keygen 在哪個根目錄執行）沒有測試，可以接受：只有程序內直接呼叫才有差別。

PR #151 改這幾項之後可以合併：Q9（替換句與固定它的測試）、Q10（含對照案例）、R4 第 1～4 種的測試、把「只差 NFC、NFD」改成包含大小寫；程式現有的檢查不必重寫。
