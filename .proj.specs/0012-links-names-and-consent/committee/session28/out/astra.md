以下為 `d179364..5dc8b4e` 的唯讀審查；未執行程式或測試。`review/`、`traceability.md` 均指指定的 spec 目錄；`<LF>` 表示實際換行。

| 題 | 票 | 理由與證據 |
|---|---|---|
| J1 | **要補** | 說清楚既定集合的限制，不擴大集合。TB2 目前只點名相似字母；審查已記錄集合外隱形字元。`traceability.md:456`；`review/security-T-0097.md:11`。 |
| J2 | **接受** | UTF-8 解讀只用於 `shownValue`，寫檔仍走原本的位元組保留路徑；但一般非 ASCII 舊值也會改變輸出，應列入 E9 例外。`scripts/fork-init.ts:1846、1855–1857`；`traceability.md:631`。 |
| J3 | **接受** | `--relayed` 只讀 stdin、呼叫共用 `relayedLines`，符合 X25；不必另做一份 shell 跳脫。`scripts/generate-redirects.ts:730–732`；`scripts/pre-commit.sh:614–621`。 |
| J4 | **補案例並改分類** | 抽查至少 **9 項非同義**：2、24、27、43、51、54、81、119、157。「外層再跳脫」不能補回 LF 的形式、短跳脫拼法或 JSON 讀回值；詳如下。`review/mutations-T-0097.md:14、36、39、55、63、66、93、131、169`。 |

J1 的完整英文補句：

> This boundary does not protect against invisible or visually misleading characters outside the escape set, including U+3164 (HANGUL FILLER), U+2800 (BRAILLE PATTERN BLANK), and combining marks such as U+034F (COMBINING GRAPHEME JOINER).

**必須修**

**M1：mutation 報告的「32 種同義、沒有存活」不能成立（P1，驗證缺口）。** 下列差異都是讀碼推論，指 **mutation 後** 的行為，不是現行產品缺陷；輸入均落在既定 E8／E12 與 test plan 範圍。

| 項目 | 具體輸入、結果與位置 |
|---|---|
| 24、27、81 | slug 為 `a<LF>b`，分別讓宣告不可讀、缺少 `src`；或 `source_files` 指向含非 UTF-8 位元組的 `/a<LF>b.bin`。現行路徑含字面 `\n`、保持一行；mutation 會拆成帶標記的多行。`scripts/challenge-analyze.ts:128、191、471`；`scripts/challenge-source-display.ts:191`。 |
| 51、54 | slug 同為 `a<LF>b`，分別觸發非陣列 `source_files`、無權限覆寫 module。現行前綴 `[a\nb]` 保持一行；mutation 的 stack 會在 slug 中拆行。`scripts/challenge-keygen.ts:740、812`。 |
| 2、43 | `source_visible`／`source_files` 的值含 TAB。現行印 `"a\u0009b"`；mutation 印 `"a\tb"`，外層不會重新解讀 ASCII 反斜線。`.vitepress/challenge/config.ts:110`；`scripts/challenge-keygen.ts:575`；`.vitepress/layout-error.ts:50–53`。 |
| 157 | `--site-name` 原值為 U+2028 接 `<`：`trim()` 後因 `<` 被拒絕，但訊息引用原值。現行印代碼；mutation 原樣印 U+2028。`scripts/fork-init.ts:326–330`。 |
| 119 | `WXL_VERIFY_RUNTIME` 為 `a<U+202E>b`，執行 `challenge:verify x --layers L4 --json`。現行讀回的 reason 含字面 `\u202e`；mutation 讀回真正 U+202E，故並非同義。現行形式可納入既定 reason 例外。`scripts/challenge-verify.ts:242、394、574`。 |

改法：先更正分類及總結，補上述差異的精確斷言，再重跑相關 mutation；未重跑不得改記 `red`。分類須辨識個別呼叫，避免整行理由把 #156 與 #157 一起判為同義（`review/mutate-T-0097.py:180–181`）。

J5 的產品缺陷：**沒有找到本票新增的必修缺陷**。還原失敗會保留失敗狀態及 stash entry（`scripts/pre-commit.sh:412–423、742–765`）；未找到跳脫值寫入產品檔案、既定出口漏跳脫／重複 quoted／漏標記的確定案例。既有按名稱刪 stash 的競態仍在 TB1，不重列為本票缺陷（同檔 `519–530`）。

**可以之後做**

- 將 J1 補句寫入 TB2，維持既定跳脫集合。
- E9 點名 A8 的 UTF-8 顯示例外，例如舊值 `https://é.example` 由亂碼改為正確文字。
- `docs/reviews/test-plan-T-0097.md:6` 的「不改變任何指令接受或拒絕什麼」補上新增內部入口 `--relayed` 的例外。

**J6：只列有問題的條件**

- 第二十六次條件 8：要求 D9／D16 先於第 3 組，實際 C 組在 `adff5f6`、D9／D16 才在 `1fb18b5`，原訂切點未成立；應明記順序偏離，無須重排將 squash 的歷史（`committee/session26/decision-26.md:45`；`review/code-review-T-0097.md:21`）。

修正 M1 的分類、補案例並重跑相關 mutation 後可以合併。