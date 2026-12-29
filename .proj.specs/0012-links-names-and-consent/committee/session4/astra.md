> 委員會第四次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 33 處。提問見 [`questions-3.md`](../questions-3.md)。

### Q10

- **票**：A。
- **理由**：老師應在驗證時就得到指名連結的錯誤，不必等換電腦或發布後才發現內容不同。代價是原本可運作的內部連結也要換成實體檔案，但比逐一判斷目標、追蹤狀態與連結鏈更容易實作、維護與說明。實作必須先辨識連結，不能只檢查既有掃描函式回傳的檔案，因為懸空連結早已被略過。
- **證據**：
  - [scripts/challenge-utils.ts:65–105](../../../../scripts/challenge-utils.ts:65)：`statSync` 跟隨連結，失敗則略過；排除規則之後才遞迴或收集檔案。
  - [scripts/challenge-keygen.ts:634–656](../../../../scripts/challenge-keygen.ts:634)：直接讀取 app，並讀取掃描所得路徑的實際內容。
  - [.vitepress/source-layout.ts:47–51、83–90](../../../../.vitepress/source-layout.ts:47)：`src` 在連結判斷之前就被排除。
  - [review/disposition.md:23、30](../../../../.proj.specs/0012-links-names-and-consent/review/disposition.md:23)：既有實測確認，詢問連結後面的路徑會得到 git 結束碼 128。
- **反對其他選項的最強理由**：B 的「目標未被忽略」不等於「目標已進 commit」，也不足以保證連結在另一份 checkout 能解析，實際需要的規則比題目列出的更多。C 則保留了檔案連結造成的本機與發布內容差異。
- **題目有沒有錯漏**：有，少列了排除規則的交叉情況：[D7:53](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:53) 寫「任何位置的連結」，但 [N30:404、N38:412](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:404) 沒有明說被 `.fsignore` 或內建規則排除的連結如何處理。我的 A 票按「一律」理解為不豁免；應把 N30 限定為一般檔案，並補上被排除的連結及排除資料夾內連結的案例，讓這項額外代價明確可見。

### R12

- **票**：同意但要修改：同步補上 `spec.en.md` 的根目錄 `.git` 例外，並將 N20「上層 `.git` 損壞仍放行」限定為符合 Asking git 的 b 列。
- **理由**：一般沒有 git，或根目錄沒有 `.git`、且 git 回報指定「不是 repository」訊息的老師仍會放行；但根目錄有空的或損壞的 `.git` 時會被擋，這是對第一次 D8 字面承諾新增的例外，應明確核准，不能說完全沒有收緊（[第一次決議:51](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:51)、[判定表:141–148](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:141)）。既有實測證明普通非 repository 與部分損壞狀態會得到相同訊息，支持這個例外；但「壞掉的 `.git` 檔案」可能得到另一種訊息，不能籠統承諾所有上層損壞都略過（[處置:22、148](../../../../.proj.specs/0012-links-names-and-consent/review/disposition.md:22)、[N20–N22:394–396](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:394)）。[spec.en.md:66–67](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:66) 目前仍概括寫成「git 說沒有 repository 就略過」，須與判定表一致。

### R13

- **票**：同意但要修改：明定 Windows 路徑判定，補上 Windows 與停用 fsmonitor 的驗收案例。
- **理由**：這確實是第一次會議未明定的新安全邊界，但它直接來自本 epic 新增的 git 呼叫，應在同一個 epic 處理；TB5 也已承認這些指令以前不會啟動 git（[traceability.md:136–148、352](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:136)）。Windows 應明定 `PATH`／`Path` 不分大小寫、以 `;` 分隔，採完整磁碟機路徑或 UNC，拒絕空值、`.`、一般相對路徑、`C:foo` 與僅 `\foo` 的形式；解析實際位置後排除靶場及其子樹，只找 `git.exe`，以絕對檔名及 `shell:false` 啟動，而不能只留下「和 create-wxl 相同」一句（[git-runner.mjs:13–59、88](../../../../create-wxl/src/git-runner.mjs:13)）。目前 N23 只列根目錄的 `git` 與 PATH 情況，既有 Windows 測試也明說僅測環境變數名稱與候選檔名，尚不足以驗收上述完整契約及 fsmonitor 禁用（[N23:397](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:397)、[run-git.test.mjs:657–664](../../../../create-wxl/test/run-git.test.mjs:657)）。

### R14

- **票**：同意。
- **理由**：README 原本就要求曾用 `--rebrand` 改名的靶場改採手動變更主語系，R14 補齊了「這次選 A、以前曾改名」的缺口（[README.md:260–263](../../../../README.md:260)、[處置:43、151](../../../../.proj.specs/0012-links-names-and-consent/review/disposition.md:43)）。「比照 B 模式」應按 D14 解讀為主語系操作的限制，而非把整次 A 模式重新分類；目前問題表與 C12 已限定由使用者說明曾改名來觸發，這樣合理（[D14:60、問題表:246、C12:487](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:60)）。

### R15

- **票**：同意。
- **理由**：GI1 的「改忽略規則」是交給老師選擇的處理方式，不應被 agent 當成自動修正授權；GI2 則是 git 失敗，重問名稱並不能解決，D25、S7 與 V19 已把這兩點分清楚（[traceability.md:71、258、537](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:71)、[處置:32、44](../../../../.proj.specs/0012-links-names-and-consent/review/disposition.md:32)）。驗證報告須如實限定範圍：V22 目前只實跑 GI1 與不改 `.gitignore`，不能據此宣稱已驗證 GI2、翻譯分支及所有忽略規則來源的 agent 行為（[V22:540、F6:562](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:540)）。

### R16

- **票**：同意但要修改：除了未捕捉例外，也明列各 CLI 最外層 catch 直接印出的 Error／stack；同步補 X7、X18 與 E20，保留既有結束碼。
- **理由**：把 stack 當成轉送文字，符合第三次會議 R9，也補上處置 R-13 指出的出口（[第三次決議:11](../../../../.proj.specs/0012-links-names-and-consent/committee/session3/decision-3.md:11)、[處置:122](../../../../.proj.specs/0012-links-names-and-consent/review/disposition.md:122)）。但 `challenge-analyze` 與 `fork:init` 已有 `main().catch(...)` 直接 `console.error(err)`，這些錯誤不會進入未捕捉例外處理器，而 X7、X18 沒明列這類 stack，單靠目前 X22／E20 的「未捕捉」措辭仍會漏掉（[challenge-analyze.ts:445–446](../../../../scripts/challenge-analyze.ts:445)、[fork-init.ts:2028–2031](../../../../scripts/fork-init.ts:2028)、[出口表:291–306、E20:513](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:291)）。

### 其他

1. **AC-8 仍承諾所有連結目標不變。** [spec.en.md:111](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:111) 的承諾與 [D9:55、L17:438](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:55) 不一致：範圍內的目標仍可能以自己的路徑被正常改寫。處置已採納這項修正，AC-8 卻漏改，應改成「不跟隨連結；範圍外目標不變」（[處置:110](../../../../.proj.specs/0012-links-names-and-consent/review/disposition.md:110)）。

2. **「每個出口都有驗證」與 E8 的列舉範圍不一致。** 新增的 X23、X24 已列入出口表，但 E8 仍只寫 X1–X21、排除 X20；X22 至少另有 E20，X23、X24 沒有同等明確的涵蓋（[出口表:285–288](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:285)、[E8:501、E20:513](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:501)）。這與第一次決議的完整出口驗證、以及 F5 的「E8 for every exit」不符，應明列補入（[第一次決議:66](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:66)、[F5:563](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:563)）。