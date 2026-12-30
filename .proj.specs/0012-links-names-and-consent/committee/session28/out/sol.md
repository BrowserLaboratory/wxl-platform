## J1～J4

| 題 | 票與理由 | 證據 |
|---|---|---|
| J1 | **補 TB2。**集合以外仍有看似空白的字元；補句：**“Characters outside the escape set can still appear blank or change nearby text, including U+3164, U+2800 and combining marks such as U+034F; their appearance depends on the terminal and font.”** | [TB2](<.proj.specs/0012-links-names-and-consent/traceability.md:456>)；[跳脫集合](<.vitepress/layout-error.ts:22>) |
| J2 | **接受，補 E9 例外。**A8 的舊值若是 UTF-8，警告會由亂碼變成可讀文字；寫回檔案的值仍取自原始資料。 | [fork-init.ts:1833](<scripts/fork-init.ts:1833>)、[1848](<scripts/fork-init.ts:1848>)；[E9](<.proj.specs/0012-links-names-and-consent/traceability.md:631>) |
| J3 | **接受 `--relayed`。**hook 透過 Node 逐行標記並跳脫 git 訊息，符合 X25；此旗標只供 hook 呼叫。 | [pre-commit.sh:613](<scripts/pre-commit.sh:613>)；[generate-redirects.ts:683](<scripts/generate-redirects.ts:683>)、[730](<scripts/generate-redirects.ts:730>)；[X25](<.proj.specs/0012-links-names-and-consent/traceability.md:386>) |
| J4 | **改分類、補案例並重跑。**#24、#27、#81 的理由已承認換行時不同，不宜列「同義」；靜態推論 #2／#43 的 TAB、#51／#54 的換行及 #119 的 `--json` 也有差異。 | [mutations-T-0097.md:9](<.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md:9>)、[36](<.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md:36>)、[39](<.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md:39>)、[93](<.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md:93>) |

## 必須修

J5 三項產品風險的**靜態查核未發現新的實作缺陷**：stash 還原失敗會保留 entry；寫檔使用原值；已檢查的票內出口逐行標記且未見重複跳脫。此唯讀副本未執行測試。

- **P2，驗證紀錄。**輸入：名稱含實際換行的 challenge 資料夾，或值含 TAB 的 YAML 欄位。結果：#27 等變異會產生不同的輸出行，#2／#43 會產生不同的跳脫文字，卻列為「同義」（後兩者為靜態推論）。位置：[變異紀錄](<.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md:14>)。建議：將上述可疑項暫列待驗證，補對應案例並重跑後重新分類。
- **P2，E9 對照。**輸入：A8 的舊網址含 UTF-8 非 ASCII 字元。結果：警告顯示已改變，E9 的例外清單尚未列出。位置：[E9](<.proj.specs/0012-links-names-and-consent/traceability.md:631>)、[fork-init.ts:1848](<scripts/fork-init.ts:1848>)。建議：補入 E9 例外與回歸案例。
- **P2，TB2 限制說明。**輸入：U+3164 或 U+2800。結果：可能顯示為空白，但不在跳脫集合內；TB2 尚未明說。位置：[TB2](<.proj.specs/0012-links-names-and-consent/traceability.md:456>)。建議：加入 J1 補句。

## 可以之後做

- 依既有 C5 候選，改善 Node 失敗時 git 訊息的留存方式；不列本次合併條件。

## J6

- 第二十六次決議的提交順序要求 D9、D16 先於 C 組；實際提交順序相反，屬已發生的流程偏差，未見因此造成產品缺陷。見 [decision-26.md:44](<.proj.specs/0012-links-names-and-consent/committee/session26/decision-26.md:44>)、[code-review-T-0097.md:21](<.proj.specs/0012-links-names-and-consent/review/code-review-T-0097.md:21>)。

補正 TB2、E9 與變異測試的分類及證據後可以合併。