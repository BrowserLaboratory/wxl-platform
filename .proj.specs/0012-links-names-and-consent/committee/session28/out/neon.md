| 題 | 票 | 理由 | 證據 |
|---|---|---|---|
| **J1** | **要**（補進 TB2） | 現行 TB2 只提 `Look-alike letters`，未涵蓋 D17 集合以外的視覺空白／零寬字元（U+3164、U+2800、U+034F、組字記號）；在不擴大集合的前提下應於 TB2 如實點名。完整英文補句（取代 `Look-alike letters;`）：`Look-alike letters, and invisible or zero-width characters outside the escape set (such as U+3164, U+2800, U+034F and combining marks);` | [traceability.md](file://.proj.specs/0012-links-names-and-consent/traceability.md#L455)、[security-T-0097.md](file://.proj.specs/0012-links-names-and-consent/review/security-T-0097.md#L11) |
| **J2** | **接受** | `shortLink.ts` 為保留位元組而以 `latin1` 讀取，若不轉 UTF-8，含 U+202E（`E2 80 AE`）的舊網址會印成 `â\u0080®` 而非 `\u202e`（違反 E8），非 ASCII 舊值亦成亂碼；UTF-8 解碼不影響 ASCII 引號／反斜線故 `evalJsStringLiteral` 不會拋錯，且合法網址皆純 ASCII 不影響 E9（推論：無效 UTF-8 位元組轉 U+FFFD，符 TB2）。 | [fork-init.ts](file://scripts/fork-init.ts#L1833)、[fork-init.ts](file://scripts/fork-init.ts#L1850-L1858)、[fork-init.test.ts](file://tests/unit/scripts/fork-init.test.ts#L6872-L6884)、[disposition-revision-15.md](file://.proj.specs/0012-links-names-and-consent/review/disposition-revision-15.md#L25) |
| **J3** | **接受** | X25 已定案經 Node 轉送，將 `--relayed` 置於 `generate-redirects.ts` 可與 `--plain-form`、`--challenge-trees` 共用同一 hook 內部入口與 `relayedLines`，不增新檔也不更動 create-wxl 打包清單。 | [generate-redirects.ts](file://scripts/generate-redirects.ts#L730-L732)、[pre-commit.sh](file://scripts/pre-commit.sh#L614-L622)、[pre-commit.sh](file://scripts/pre-commit.sh#L944)、[traceability.md](file://.proj.specs/0012-links-names-and-consent/traceability.md#L385)、[redirects.test.ts](file://tests/unit/site/redirects.test.ts#L1022-L1030) |
| **J4** | **改分類並補案例** | #24、#27、#81（與 #51、#54）在路徑／slug 含 LF 時會被外層 `relayedText`/`errorText` 拆成多行 `  \| `，違反 X10/D4；另查出四項誤標為同義：#2 與 #43 遇 `\t` 時 `JSON.stringify` 印 `\t` 而非 `\u0009`（外層不改寫，且 #2 未重跑、在 `--json` 亦異）；#157 輸入 `'\u2028a<'` 先被 `trim()` 剝除再因 `<` 拒收，拿掉 `quotedForm` 會原樣漏出 U+2028；#119 在 `verify --layers L4 --json` 讀回值不同。產品程式皆正確，屬測試與清單缺口。 | [mutations-T-0097.md](file://.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md#L16)、[mutate-T-0097.py](file://.proj.specs/0012-links-names-and-consent/review/mutate-T-0097.py#L17)、[config.ts](file://.vitepress/challenge/config.ts#L110)、[challenge-analyze.ts](file://scripts/challenge-analyze.ts#L128)、[challenge-analyze.ts](file://scripts/challenge-analyze.ts#L191)、[challenge-keygen.ts](file://scripts/challenge-keygen.ts#L575)、[challenge-keygen.ts](file://scripts/challenge-keygen.ts#L740)、[challenge-keygen.ts](file://scripts/challenge-keygen.ts#L812)、[challenge-source-display.ts](file://scripts/challenge-source-display.ts#L191)、[challenge-verify.ts](file://scripts/challenge-verify.ts#L242)、[fork-init.ts](file://scripts/fork-init.ts#L325-L331) |

## 必須修

沒有。（已查核 [pre-commit.sh](file://scripts/pre-commit.sh#L403-L485) `restore_entry`／`list_removed`／`put_copies`／`say_skipped`／`finish` 不會誤刪 stash entry；所有寫檔處皆保留原字元；[layout-error.ts](file://.vitepress/layout-error.ts#L1-L125) 與 X1–X25 各出口無原樣漏出、重複跳脫或外來行漏標記。）

## 可以之後做

- 依 J4 補上 #2、#24、#27、#43、#51、#54、#81、#157 的 LF／TAB／前導 U+2028 測試輸入，並更正 [mutations-T-0097.md](file://.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md#L1-L14) 與 #119 的分類。
- [fork-init.ts](file://scripts/fork-init.ts#L1353) `stateOf` 的系統錯誤碼可比照同檔 `:790`、`:1800` 加上 `plainForm` 保持一致（現僅 OS 錯誤碼，無實質風險）。
- [stage-8-T-0097.md](file://.proj.specs/0012-links-names-and-consent/review/stage-8-T-0097.md#L56) 的 `compare-T-0097.py` 僅跑至 `18b183a`，必要時可於最終 head 重跑留存。
- [pre-commit-sh.test.ts](file://tests/pre-commit-sh.test.ts#L5114-L5120) 批次案例為 63 個檔案（[test-plan-T-0097.md](file://docs/reviews/test-plan-T-0097.md#L103) 寫 200），已驗只啟動一次 Node，可補註說明。

## J6

- **第二十六次條件 5（create-wxl 網站名稱）**：引擎本就拒絕 `--site-name` 含任何格式字元，故 U+00AD 無法寫入檔案；作者已實測改測「拒絕時印代碼＋👨‍👩‍👧‍👦 寫入原字元」並記於 [disposition-revision-15.md](file://.proj.specs/0012-links-names-and-consent/review/disposition-revision-15.md#L24)，可接受。
- **第二十六次條件 8（commit 順序）**：第 4、5 組與 D9、D16 合併為同一 commit，未照計畫切分（見 [code-review-T-0097.md](file://.proj.specs/0012-links-names-and-consent/review/code-review-T-0097.md#L22) S11）；因採 squash 合併，不影響 `main`。

補上 J1 的 TB2 英文補句（以及若委員會決定在合併前收尾，一併補齊 J4 的 8 處測試輸入與分類更正）之後可以合併；產品程式本身沒有阻擋合併的缺陷。
