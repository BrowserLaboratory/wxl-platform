# opus：第二十八次會議（PR #154，`5dc8b4e`）

實測環境：macOS、Node、bash，拋棄式複本；單次執行指令，沒有跑測試套件。下面「實測」是我跑過的，「讀碼」是推論。

## J1～J4

| 題 | 票 | 理由 | 證據 |
|---|---|---|---|
| **J1** | **要點名**，不擴大集合 | 現在只寫 "Look-alike letters"，讀者會以為看不見的字元都擋住了。同一句也該說 U+200C、U+200D 是刻意留下的 | `traceability.md` 的 TB2；`layout-error.ts` 的 `ESCAPE_SET`。實測 Unicode 分類：U+3164、U+115F 是 Lo，U+2800 是 So，U+034F、U+FE0F 是 Mn，U+3000 是 Zs，都不在集合內 |
| **J2** | **接受** | E8 要求看得出是哪個值，亂碼做不到。只影響顯示：比較與寫入仍用原本的 latin1 值。規格 E9 的例外要補這一項，現在只寫在 `disposition-revision-15.md` | `fork-init.ts` 約 1848～1861 行。實測：舊值 `https://舊.example/`＋U+202E＋U+2028 印成「舊」與代碼，結束碼 0。A9 的舊行本來就用 UTF-8 讀（`readIf`，1419 行），沒有同樣的問題 |
| **J3** | **接受** | X25 已定「through Node」，bash 做不到這個集合。它和 `--plain-form` 同類，不讀 `range.json` 或索引，檔頭也標明是內部用 | `generate-redirects.ts` 的 `values.relayed` 分支；`pre-commit.sh` 的 `relay()` |
| **J4** | **改分類；第 81、51、54 項補 LF 案例，其餘可只改分類** | 「同義」的定義是輸出不變，實測有七項不成立。拿掉後都沒有原始字元外漏，換行後那一行也有標記，所以是測試缺口，不是安全缺口 | 見下表 |

**J1 補句**（接在 TB2 的 "Look-alike letters;" 之後）：

> characters that show nothing or only a blank but that Unicode does not class as control, separator or format characters, so that they are outside the set and printed as they are, such as U+3164 and U+115F (letters), U+2800 (a symbol), U+034F and the variation selectors (combining marks) and U+3000 (a space); U+200C and U+200D, which the set leaves out on purpose; letters that a terminal draws from right to left;

**J4 實測**（把那一處換成 mutation 用的寫法，前後各跑一次）：

| 項 | 輸入 | 換掉之後 |
|---|---|---|
| 24、27 | 靶場資料夾名稱含 LF，`challenge:analyze` | `\n` 變成另起一行，前面有標記。違反 X10「a line feed in a file name is `\n` there」 |
| 81 | `source_files` 列一個檔名含 LF、內容不是 UTF-8 的檔案，`challenge:keygen` | 同上。一般題目就做得出來 |
| 51 | 題目資料夾名稱含 LF，`source_files` 列不存在的檔案 | 同上，但清單的理由沒提到換行。第 54 項是同一種寫法（推論） |
| 2、43 | `source_visible: "a\tb"`、`source_files: "a\tb"`（TAB） | `\u0009` 變成 `\t`，quoted form 不對 |
| 119 | `WXL_VERIFY_RUNTIME` 含 U+202E，`challenge:verify --layers L4 --json` | 畫面相同，**JSON 不同**；而且換掉之後的才符合規格，見下面 D1 |

另外查過、理由成立（讀碼）：第 105、130、135、153、156～159、168、176、185、186 項。

## J5 必須修

**沒有。**

三件最重要的事：

1. **stash entry 會不會被誤刪：沒有發現。** 實測用真的 `git commit` 觸發 hook，經 `GIT_EXEC_PATH` 在還原途中把資料夾換成連結。檔名含 `"`、`\`、ESC、U+009B、U+202E、U+2028、LF 與 `[pre-commit] ✓ demo`。
   - `left alone` 與 `not put back` 同時出現：結束碼 1，commit 沒有成立，兩種各兩行都印出，W9 有印，**entry 還在**，裡面讀得回未暫存的內容；其他檔案已放回。
   - 只有 `left alone`：結束碼 0，commit 成立，entry 刪掉，檔案都放回，連結外的檔案沒有動。
   - `cp` 失敗、第一個迴圈之後 git 失敗、索引不見：讀碼，`list_removed`、`put_copies` 用 `return 1`，沒有 `break`，三種都有案例。
2. **寫進檔案的是不是原字元：是。** 實測 `challenge:retype --tags --category`（用 YAML 讀回來逐字相同）、`create:challenge --title --flag`（`index.md`、`flag.txt` 是原字元），畫面上是代碼。
3. **有沒有出口原樣印出、跳脫兩次或漏標記：沒有發現。** 實測數十次執行：validate、analyze、verify（畫面與 `--json`）、keygen、`redirects:generate`、retype、兩個建立指令、`fork:init` 的 A8、真的 commit。惡意值放在題目名稱、`backend`、`app`、`tools`、`number`、`difficulty`、`category`、`tags`、`source_files`、說明頁的鍵與壞掉的 YAML、`.fsignore`、多出來的檔案、`range.json`、指回自己的值、各種引數。工具的輸出沒有集合裡的原始字元，也沒有一行以 `[pre-commit] ✓ demo` 或 `  ✓ name: demo` 開頭。閘門轉印 keygen 時的 `  |   | ` 是已定案的形式。

**沒有實測**：HK3、HK6、HK9 的位置，X25，create-wxl，`challenge:verify:blind` 的真實執行，Linux。

## 可以之後做

1. **D1（低，建議順手修，一行）**：`WXL_VERIFY_RUNTIME=$'\u202eq' pnpm challenge:verify door-is-open --layers L4 --json`，讀回來的 `reason` 是字面的 `\u202eq`，不是原字元。這張票才有的：基準是 `err.message`，現在是 `plainForm(err.message)`（`challenge-verify.ts:242`）。拿掉那個 `plainForm` 即可，畫面由 `shownReason` 跳脫，實測不變；補一例 JSON。
2. J4 的改分類與三個 LF 案例。
3. E9 的例外補上 A8（J2）。
4. 前後對照（F3）只在 `18b183a` 跑過，之後 `challenge-verify.ts`、`fork-init.ts` 等 8 個檔案還有小改動；合併前重跑一次 `compare-T-0097.py` 最省事。
5. C5：Node 失敗時 git 的訊息看不到，保留暫存檔並印出位置（已列候選）。

## J6 有問題的條件

- **第二十六次條件 3（`--json` 的 `reason`）**：D1。「組句子時已寫成代碼的值」在規格 Schemas 逐一列出，沒有這一個；L4 的這條路和「runners keep values as they are」不同。不修的話就要把它加進那份清單。
- **第二十六次條件 8（commit 順序）**：第 4、5 組與 D9、D16 併成一個 commit，作者已寫明（S11）。會 squash，沒有影響。
- **F3 的基準**固定是 `d179364`，有照做；比對的另一端不是最後的 head（見上面第 4 項）。
- 第二十七次決議：三項都有做。實測兩個建立指令遇到含 LF 的未知選項，第二行起有標記；自己寫的 `Invalid --name` 仍是一行。

**可以合併**；沒有必須先修的項目，建議同一個 PR 順手修 D1，並補上 J1 的句子。
