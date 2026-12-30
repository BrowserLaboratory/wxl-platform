1. **投 A。** Node 的訊息符合「repository 未撰寫」的 relayed text 定義；A 保留三行說明，續行加上 `  | `，符合防止冒充工具輸出的要求（[名詞表與規則](.proj.specs/0012-links-names-and-consent/traceability.md:40)、[E19](.proj.specs/0012-links-names-and-consent/traceability.md:639)）。B 也能防冒充，但將操作說明壓成一行較難閱讀（推論）；C 不符合上述要求。

2. **其他指令：以下為控制流程推論，未執行驗證。**

- `challenge:retype`：Node 錯誤不是 `RetypeArgError`，會印 stack；依 X13／X22，整份 stack 每行加標記，exit 3（[程式第 430–440 行](scripts/challenge-retype.ts:430)）。
- `challenge:verify`：同理走 stack 出口，依 X10／X22 relayed，exit 1；X9 的 plain 是自寫訊息中的值，不能套到 Node stack（[第 587–597 行](scripts/challenge-verify.ts:587)）。
- `redirects:generate`：`parseArgs` 在 `try` 前，依 X22 印 relayed stack；不是 X15 的「只印 message」出口。X22 已明文區分（[程式第 683–693 行](scripts/generate-redirects.ts:683)、[X22](.proj.specs/0012-links-names-and-consent/traceability.md:387)）。
- `fork:init`：先將 Node 引數錯誤改寫成自己的訊息；依 X18，帶入的值維持 quoted，包含無法辨識 Node 文案時的 fallback。其他未處理錯誤才走 X22（[改寫第 343–379 行](scripts/fork-init.ts:343)、[分流第 542–549 行](scripts/fork-init.ts:542)）。
- 因此 A 在文字來源與跳脫原則上與其他指令一致；摘要、stack 和前綴仍依既有出口。**X9、X10、X13、X15、X18、X22 不需因此改規則。**

3. **最多三組補測案例：**

- 兩個 create 指令的三行 ambiguous 錯誤：第一行接 `Error: `，後兩行加標記；用法說明維持工具自己的行。
- 含 LF、工具式假行與控制字元的未知選項：檢查兩個 create 指令及上述三個 stack 出口，沒有未標記的假行，其他控制字元仍跳脫。
- 分流回歸：單行 Node 錯誤維持原樣；自寫 `Invalid --name …` 維持 plain；`fork:init` 的改寫與 fallback 維持 quoted。

4. **規格修改文字：**

- [X1](.proj.specs/0012-links-names-and-consent/traceability.md:363) Form：plain, except Node's argument errors: relayed, after `Error: `.
- [X4](.proj.specs/0012-links-names-and-consent/traceability.md:367) Form：Node's argument errors: relayed, after `Error: `; GI1–GI3's paths, sources and patterns: plain.
- E19 增列「引數含 LF，讓 Node 錯誤帶入工具式假行」，涵蓋兩個 create 指令及上述三個 stack 出口；維持不得出現裸假行的期望。
- `Overridden contracts` 增列 T1 (9)：原為直接插入 Node message；改依 X4。同步修改[現有三行案例的期望值](tests/unit/scripts/create-translation-run.test.ts:430)。