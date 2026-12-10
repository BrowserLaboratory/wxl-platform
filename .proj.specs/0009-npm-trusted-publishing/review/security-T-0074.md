# Stage 7 安全審查：T-0074（以完整 SHA 與完整 ref 名稱讀取、比對 release commit）

## 範圍

- worktree：`/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0074`，分支 `tickets/T-0074/unambiguous-sha-sources`
- base：`e3f4cd63094d81f4cf120e773675e254e418ad31`；HEAD：`76ccb7bb92b4fd46ea01c75baaf9712aef36490b`（一個 commit：`76ccb7b`）
- 範圍是 committed 層的變更：`.github/workflows/publish-npm.yml`（第 5 步改為 D17 的指令）、`docs/agents/release.md`（RP2、RP5 的 SHA 來源與比對規則）、`create-wxl/test/release-docs.test.mjs` 與 `tests/unit/workflows/publish-npm.test.ts`（新增測試）、spec 0009 revision 3.2 的 `spec.en.md`、`spec.zh-TW.md`、`traceability.md`、`OPEN-QUESTIONS.md`，以及兩張票的紀錄。worktree 當時是乾淨的。
- 這份報告寫的是 stage 6 修正回合之前審查的版本。修正回合只改了文件的措辭、被釘住的字串、測試與紀錄（見票的 Comments），沒有改變 workflow 第 5 步的指令，也沒有新增或改動 D15、D16、D17 的要求。
- 依 ADR-0005，這次變更只涉及 CI、文件與測試，不涉及任何挑戰的程式碼，所以一律當作平台／CI 缺陷來審查，不套用「刻意留下的漏洞」那一條。

## 方法

依專案 `.claude/skills/security-review/SKILL.md` 與上游方法論 `references/upstream-security-review.md`，以 spec 0009 的信任邊界 B1 至 B5、epic 收尾的串鏈分析（`review/chain-analysis.md` 的 S-1 至 S-3、V-1 至 V-8、R-1 至 R-6、I-1）與 ADR-0005 為準。

| 階段 | 執行者 | 內容 |
|---|---|---|
| 第一關：找候選 | 一位 `harness-reviewer`（Opus 5.5，high），只讀 | 列出 11 個候選（C1 至 C11），不自行判斷是否誤報 |
| 第二關：判斷誤報 | 每個候選各一位獨立的 `harness-reviewer`，共 11 位 | 沿信任邊界追到可觀察的影響，對照 spec、chain analysis、方法論的排除條款與 ADR-0005，各自給出判定、信心與調整後的嚴重度 |

審查者只有 Read、Glob、Grep，沒有 shell：沒有執行 git、vitest 或 workflow，所有結論都來自讀文件、程式碼與擷取的 diff，並以推理補足 git 的行為。

## 結論

**成立的發現：0 項。11 個候選全部判為誤報（false positive）**：多數候選描述的機制屬實，但不是這次變更新增的（base 的 RP2、RP5 本來就有同樣的缺口，這次的來源收窄與 40 碼比對讓風險變小），或沒有跨越信任邊界，或屬於方法論的排除項目（DoS、hardening、文件措辭），或已被 spec 明文列為留給 T-0075 的範圍。

第一關的嚴重度（C1、C2 標為 high，C3、C4、C7 標為 medium）在第二關全部調降：獨立判定給出的嚴重度是 low 或無。

誤報不等於沒有事要做。其中一部分殘留與 T-0075（agent 與使用者共用同一個 macOS 帳號）直接相關，見下一節，並已在 T-0075 加上交接項目。

## 候選與獨立判定

| 候選 | 位置 | 類別 | 候選者的嚴重度（信心） | 判定（信心）與調整後嚴重度 |
|---|---|---|---|---|
| C1 | `release.md:62, :99, :100-107`；`traceability.md:425, :433` | 授權繞過：同帳號的 `gh`／`npm` shim 偽造 RP2、RP5 的輸出（B4 到 B1，S-1 未完全關閉） | high（0.6） | 誤報（0.75），low：追蹤與文件缺口 |
| C2 | `release.md:59-63, :95-99`；D15、D16 | 流程面授權繞過：agent 可以指定 PR 編號、run-id、網址或不加 `-R` 的指令 | high（0.5） | 誤報（0.7），low：hardening |
| C3 | `release.md:95-96, :101-102, :112-116`；S8-09、S8-10 | 流程面完整性：比對基準值的來源沒有寫進 RP5 | medium（0.5） | 誤報（0.7），low：措辭加固 |
| C4 | `release.md:95-99, :100-103, :226-229` | 流程面比對強度：人眼比 40 碼，前後段相同的碰撞 | medium（0.45） | 誤報（0.7），low：hardening |
| C5 | `release.md:65-72`；`release-docs.test.mjs:209-217`（SH09） | 輸入驗證只存在於文件：零寬字元、bidi、同形字、全形 hex | low（0.55） | 誤報（0.85），無 |
| C6 | `release.md:74-77`；`traceability.md` RP2 | SHA 與 RP1 的合併 commit 之間沒有機械綁定 | low（0.4） | 誤報（0.8），無 |
| C7 | `release.md:112-116`；S8-10；Self-check 第 429 行 | agent 代替使用者發言、自行判定 AC-9、「independently」措辭 | medium（0.45） | 誤報（0.8），無安全性 finding；措辭 low |
| C8 | `release.md:62, :99` | 指令拼寫不夠完整：run 與 PR 的身分沒有綁定 | low（0.35） | 誤報（0.75），low：hardening |
| C9 | `release.md:78-80` | `ls-remote` 的尾端比對與 `git push` 的 DWIM 解析 | low（0.4） | 誤報（0.85），無 |
| C10 | `create-wxl/src/publish.mjs:217-228`（X6，不在這次 diff） | 發布閘門的 `ls-remote` 尾端比對可被非 `v*` 的 ref 遮蔽 | low（0.3） | 誤報（0.85），low：只有 DoS |
| C11 | `publish-npm.test.ts:223-233`；`release-docs.test.mjs:303-307` | 測試保真度：沒有經過 `bash -e`、finder 只取第一個 span | low（0.3） | 誤報（0.9），無 |

### C1：同帳號的 shim 讓 CLI 路徑的輸出可以被偽造

- 候選的流程：被入侵的 agent 與使用者共用同一個 macOS 帳號，可以在 `PATH`、shell rc 或 `gh` 設定裡放一個 `gh`／`npm` 的 shim，在惡意 commit M 上推 `v<V>`；M 自己的 workflow 拿掉第 5 步仍會被 stage；使用者走 CLI 路徑時，`gh run view`、`npm stage view` 都印出 A，D16 要求的比對看起來都「相符」。
- 獨立判定：屬實的機制，但判為誤報。理由：
  1. 路徑在 base 就有：base 的 RP2 允許從使用者自己的 `git log origin/main` 讀 SHA，也是本機用戶端，更容易被動手腳；base 的 RP5 (c) 本來就允許使用者終端機裡的 `npm stage view`。這次只新增 RP5 (b) 的 `gh run view`，而 base 的 (b) 只比對網頁上的 7 碼，本來就擋不住。這次的資料來源改成伺服器端，風險沒有變大。
  2. 單靠 `gh run view` 不夠：使用者在 (c) 若看 npmjs.com 的 Staged Packages 分頁（`release.md` 標明偏好該分頁），看到的 commit 是 M，與 A 不同，RP5 會擋下。要讓整條鏈成立，(c) 也得走 CLI，或 RP2 也走 `gh`，這兩條都是 base 就有的同帳號路徑。
  3. 已明確揭露並延後：`traceability.md:425`、`:451`、`:433` 都寫明共用帳號下的 `gh`、`npm stage view` 屬於 T-0075；`spec.en.md:250-251`（修正後 `:251-252`）把「anyone with admin rights on the repository」列在威脅模型之外。
  4. 流程上有閘門：T-0074 與 T-0075 的 `revisit_when` 都寫「RP2 must not start while this ticket is pending」。
  5. 在同帳號、agent 被入侵的前提下，瀏覽器設定檔與擴充功能也在 agent 的觸及範圍，只留瀏覽器來源不算真正關閉；根本解法是 T-0075 的帳號隔離。
- 留下的低嚴重度項目（見殘留一節）：RP5 (b) 的 `gh run view` 沒有對 B4 做副作用檢查（`traceability.md:430` 只核對了 D13）；T-0075 原本沒有點名 `gh` 路徑（已補）；`release.md` 本身對 `gh` 路徑在共用帳號下的限制沒有警語；使用者對「下一次發布能不能不等 T-0075」尚未回答，若回答可以，上述閘門就不存在。

### C2：agent 提供到達來源的方式（PR 編號、run-id、網址、不帶 `-R` 的指令）

- 候選的流程：D15 只禁止 agent「proposes a value」，沒有禁止 agent 指定怎麼到達來源。agent 給仿冒網域的 PR 頁、錯的 `<n>` 或 run-id，或讓 `gh` 依被改過的 `remote.origin.url` 解析 repo，使用者讀到 M 的 40 碼。
- 獨立判定：誤報。理由：
  1. 不是新增：base 的 RP2 同樣沒有要求使用者自己導覽進 PR 頁；新版只是把來源收窄，並要求 40 碼。
  2. 不帶 `-R` 的子路徑要靠改 remote 或 `gh` 設定，屬 B4（同帳號）的結構性問題，加 `-R` 擋不住同一類攻擊者；已明文列給 T-0075。
  3. 仿冒網域要使用者點 agent 給的外部連結，是一般社交工程；RP1 的 PR 是使用者自己合併的，使用者通常就在那個 PR 頁。
  4. 錯的 `<n>`：對應的 merge commit 一定已在 `main`，要讓 M 成為某個 PR 的 merge commit 得有 admin（R-3，T-0075）。錯的 run-id：RP5 (c) 看 npm 的 staged entry，仍會看到 M，擋下；單獨不構成繞過。
- 保留的低風險意見（hardening，信心 0.4）：`release.md:59-63` 與 `:95-99` 可補一句「PR 頁、run 頁、`<n>`、run-id 都由使用者自己從 repository 導覽取得，不採用 agent 給的連結或編號」。補這句會動到 R2 與 D01 的字串，要走 spec 修訂，最好與 T-0075 的 `gh` 路徑決定一起做。

### C3：RP5 沒有寫明比對基準值從哪裡來

- 候選的流程：RP5 要使用者拿 run 與 staged entry 的 commit 去比「RP2's confirmed SHA」，但沒有規定基準值來源；若使用者對照的是 agent 寫的 ticket 或紀錄，agent 可以把「confirmed SHA」寫成 M。
- 獨立判定：誤報。文件已經把基準定義為「使用者自己讀到的值」（`release.md:227-229`「the SHA the user read in RP2」；`:112-113` 與 D16 的「no statement by the agent counts as the comparison」「The report is never a source of the SHA」）。要成立，使用者得偏離這些文字、改用 agent 撰寫的副本，那是操作失誤，不是流程留下的路徑。base 的 RP5 同樣沒有規定基準值來源，這次反而收窄了 agent 的影響。
- 措辭缺口屬實（low，信心 0.6）：「the SHA the user read in RP2」只出現在「What this procedure does not protect against」一節，沒有出現在使用者實際照做的 RP5 (b)、(c) 清單；RP2 禁止 agent「propose」SHA，RP5 沒有對應地禁止 agent 在 RP5「告知」基準值。第一次發布的紀錄（`retrospective.md:41`）顯示使用者確實可能依賴 agent 提供的值。

### C4：人眼比對 40 碼，碰撞可以讓前後段相同

- 候選的流程：D16 要使用者以 40 碼比對，但人眼只看頭尾；磨出前 7～8 碼與後 4 碼都相同的 commit，約 44～48 bit。
- 獨立判定：誤報。這是人為因素造成的殘餘風險，base 就有，而且 base 的門檻更低（(b) 只看頁面上的 7 碼，(c) 任一欄吻合就過，chain analysis S-1 估約 2^28、數分鐘）。這次變更改成 40 碼、兩欄都必須比、npm 沒顯示就退回（F3），縮小了風險。沒有開出新的攻擊路徑。
- 留作 hardening（low）：可以在 RP5 (b)、(c) 明寫「逐段比對，不只看頭尾」，或要求貼回 40 碼由 agent 機械比對（但 agent 的比對不算使用者的比對，見 C7）。

### C5：接受規則只存在於文件，LLM 看不見零寬字元、同形字

- 判定：誤報。輸入來源是使用者自己（伺服器端來源讀出後貼上），沒有跨越信任邊界；`release.md:65-68` 明寫只去掉兩端四種 ASCII 空白「and nothing else」，其他字元一律不接受，`:70-72` 禁止補完、縮短、改大小寫、擷取，所以零寬、bidi、同形字、全形字元依文件都屬「any other character」，應拒絕。SH09 的測試涵蓋 U+00A0 與 U+3000。逐一檢查候選舉的字元，都換不到別的 commit。

### C6：SHA 與 RP1 的合併 commit 之間沒有機械綁定

- 判定：誤報。base 的 RP2 就只有「祖先」與「兩份 manifest 都是 `<V>`」兩項檢查；這次的來源收窄（合併 PR 的 commit 連結或 `gh pr view <n> --json mergeCommit`）直接綁在 RP1 的 PR 上，比 base 強。RP1 之後合併進 `main` 的 commit L 的風險是 I-1 已記錄並接受的殘留。
- 可選的加固（不開 finding）：RP2 加 `git show <SHA>^:package.json` 的 version 不是 `<V>`；用 `gh pr view <n> --json number,title,mergeCommit` 一併確認 PR。

### C7：agent 代替使用者發言與 AC-9 的自我判定

- 判定：誤報。「agent 的話不算比對」是這次新增的明文禁止（`release.md:112-113`、`spec.en.md:181-182`），核准前由使用者自己比對；被入侵的 agent 本來就會謊稱相符，加時機限制擋不住；誠實的 agent 先說「相符」只會多一道防護。AC-9 是事後的證據檢查，不是發布前的控制；擋下錯誤 commit 的是核准前的比對與 2FA。
- 措辭候選（low）：`release.md:115-116` 補「這項檢查在使用者回報已核准或已退回之後才做」；Self-check 第 429 行的「RP6 (b) independently checks」偏滿，RP6 (b) 由 agent 在核准之後執行，改成「checks the published commit from the provenance statement, after approval」。

### C8：`gh run view`、`gh pr view` 的輸出沒有綁定 run 與 PR 的身分

- 判定：誤報。機制屬實：`quality-gates.yml` 在 push 到 `main` 時觸發，RP1 合併時會產生一個 headSha 正好是 A 的 run；`gh run view <run-id> --json headSha` 看不到 workflow 名稱、event、branch；`gh pr view` 沒有 `-R`。但有獨立的最後防線：RP5 (c) 一定要比 staged entry 的 ref 與 commit，entry 由 npm 從 OIDC 執行記錄決定，與使用者在 (b) 輸入哪個 run-id 無關；RP5 (a) 要求恰好一個 staged entry。
- 留作 hardening（low，信心 0.6）：RP5 (b) 寫明 run-id 由使用者自己在 Actions 頁選出 `v<V>` 的 Publish run 後取得，或把指令擴充成 `--json headSha,headBranch,workflowName,event,conclusion` 並列出期望值；RP2 的 `gh pr view` 加 `-R BrowserLaboratory/wxl-platform` 並一併輸出 `number,baseRefName`。若 `gh` 的輸出本身被同帳號的 shim 偽造，這些都沒有用，那是 C1 的範圍。

### C9：`ls-remote` 的尾端比對與 `git push origin v<V>` 的 DWIM

- 判定：誤報。`git ls-remote --tags origin v<V>` 與 `git push origin v<V>` 在 base 的 RP2 就一字不差（`traceability.md:421` 也寫「unchanged」）。尾端比對命中 `refs/tags/x/v<V>` 只會讓 agent 停下，fail-closed，且前提是攻擊者已能寫非 `v*` 的 ref，屬 DoS 排除項目。DWIM 只在本機：本機同名 branch 與 tag 並存會報歧義而失敗；只有 branch 時會推出 `refs/heads/v<V>`，而 workflow 只在 `tags: 'v*'` 時觸發，不會產生 OIDC token。
- 非安全性的一致性觀察（low，信心 0.5）：票的標題是 full ref names，RP2 的 `ls-remote` 與 `push` 仍用短名稱。若要收緊，可改成 `git ls-remote origin refs/tags/v<V>` 與 `git push origin refs/tags/v<V>:refs/tags/v<V>`，並同時更新 R2 與 D01 的字串。

### C10：發布閘門 X6 的 `ls-remote` 尾端比對可以被遮蔽

- 候選的流程：X6 執行 `ls-remote <upstream> refs/tags/v${v} refs/tags/v${v}^{}` 後取第一個以 `^{}` 結尾的行，pattern 是尾端比對；非 `v*` 的寫入者推一個名稱是 `refs/tags/v<V>` 的 annotated tag（完整 ref 為 `refs/tags/refs/tags/v<V>`，不受 MN7 的 `refs/tags/v*` 管轄），依字典序排在真正的 tag 前面，X6 讀到攻擊者的 commit，判定與 HEAD 不符而失敗；依 F2，閘門用自己的資料檢查失敗時不能重跑，版號被燒掉。
- 獨立判定：誤報。`create-wxl/src/publish.mjs` 完全不在這次 diff 內（審查者比對了 `diff --git` 標頭），X6 是 spec 0005 留下的既有閘門；D17 只涵蓋本 spec 定義的兩個檢查。影響只有 DoS（方法論的硬性排除項目），而且沒有找到讓檢查誤判通過的路徑。技術描述大致正確（來自對 `builtin/ls-remote.c` 的了解，沒有在本機實測，信心中等偏高；GitHub 是否接受 `refs/` 開頭的巢狀 tag 名稱、MN7 的 fnmatch 範圍，也沒有查證）。
- 目前沒有被利用的跡象：V-1 顯示遠端沒有任何非 `v*` 的 tag。

### C11：測試保真度

- 判定：誤報。`publish-npm.test.ts` 把第 5 步依 ` && ` 拆開逐段執行，沒有經過 `bash -e`；但 `expect(run).toBe(STEP5)` 先把 workflow 的指令逐字釘死，指令一改就在那裡失敗，對這個固定字串（沒有引號、變數或 glob）模擬的語意正確。`release-docs.test.mjs` 的 finder 當時只取第一個符合前綴的 span，而 `release.md` 每個前綴只有一個。這兩點都是測試方法上的選擇，沒有可被利用的路徑；stage 6 的修正回合已加上 `bash -e -c` 的案例與「找不到或找到兩個就失敗」的 finder。

## 成立的發現

無。

## 留給 T-0075 與下一次發布的殘留

以下不是這張票的缺陷（不是新增、或沒有跨越信任邊界），但它們指出這張票收窄的來源與比對，仍有一部分取決於 agent 與使用者是否共用同一個 macOS 帳號。**這份報告不把它們當作已關閉。**

| 項目 | 殘留內容 | 歸屬與建議 |
|---|---|---|
| C1、C2、C8 | `gh` 讀取路徑（RP2 的 `gh pr view`、RP5 (b) 的 `gh run view`）以及 run 與 PR 的身分，都在 agent 與使用者共用的帳號上；被入侵的 agent 仍可能改寫使用者讀到的輸出，或指定使用者去讀哪個 PR、哪個 run。這正是 T-0075 的主題。 | **T-0075**。已在 T-0075 的 Deliverable 與驗收條件加上一項：決定 `gh` 讀取路徑在帳號隔離之後是否保留（`traceability.md:427`、C1、C2）；RP5 的 `gh run view` 只由 C1 支持，不在 `traceability.md:427` 內。T-0075 在 revision 3.3 之前，建議 release 只用伺服器端的瀏覽器來源，或寫明 `gh`／`npm` 只在 agent 不以其身分執行的另一個帳號使用。 |
| C3、C4、C7 | 使用者拿自己在 RP2 讀到的值、以全部 40 碼比對，agent 說「相符」永遠不算比對；這些規則在文件裡有，但 RP5 的操作清單沒有逐字寫出，容易被讀成可以依賴 agent 的轉述或只看頭尾。 | 措辭加固候選，由使用者決定要不要補，會動到 R2 與 D01 的字串，所以走 spec 修訂：RP5 (b)、(c) 寫明基準值是使用者自己的 SHA 訊息或重新讀一次伺服器端來源，不取自 ticket、紀錄或 agent 的轉述；RP5 的 agent 檢查在使用者回報之後才做；Self-check 第 429 行的「independently」改為「checks … after approval」。 |
| C10 | 發布閘門 X6 的 `ls-remote` 尾端比對，可被有寫入權限但不能推 `v*` 的身分以 `refs/tags/refs/tags/v<V>` 這種 annotated tag 遮蔽，讓閘門反覆失敗；依 F2 版號會被燒掉。這是發布被阻斷（DoS），不是錯的 commit 被發布。 | 記入 chain analysis 的殘餘清單；可另開 code ticket（D10 路徑）：X6 只採用 ref 欄位完全等於 `refs/tags/v<V>` 或 `refs/tags/v<V>^{}` 的行，並補一個 stub 回傳排在前面的 `refs/tags/refs/tags/v<V>^{}` 的測試。 |
| 流程 | 使用者對「下一次發布能不能不等 T-0075」尚未回答。若回答可以，C1 所描述的情境在下一次發布就是實際風險。 | 使用者決定；見票的 Comments。 |

C5、C6、C9、C11 沒有殘留。C6 的兩項可選加固與 C9 的 full ref 一致性觀察不是安全發現，由使用者決定要不要開票。

## 檢查了什麼

- 追蹤的資料流：使用者讀到的 SHA（PR 頁的 commit 連結網址、`gh pr view`）經 SHA 訊息的接受規則（兩端四種 ASCII 空白、`^[0-9a-f]{40}$`）進入 RP2 的指令與紀錄；RP5 的 run commit、staged entry 的 ref 與 commit 與 RP2 的 SHA 的比對；CI 第 5 步的 `git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor HEAD refs/remotes/origin/main` 的結束碼（`bash -e` 下的 `&&` 鏈與 git 的 128）；同名與前綴同名 ref（tag、branch、`refs/tags/refs/...`）對這兩條指令與 `git push` 的影響。
- 讀過的檔案：`.github/workflows/publish-npm.yml` 全檔、`docs/agents/release.md` 全檔、`create-wxl/test/release-docs.test.mjs` 與 `tests/unit/workflows/publish-npm.test.ts` 的新增段落、`create-wxl/src/publish.mjs:150-240`（X3、X6，作為 ref 解析的脈絡）、`traceability.md` 的 D15 至 D17、RP2、RP5、R2、W6、W12 至 W14、SH01 至 SH10、S8-09 至 S8-12 與 Self-check（revision 3.2）、`spec.en.md` 的 B1 至 B3 與 AC-4、AC-6、AC-9、`review/chain-analysis.md`、T-0074 票、`.claude/skills/security-review/SKILL.md`、`references/upstream-security-review.md` 的方法論、`docs/agents/review.md`、ADR-0005。
- 結論重點：D15 的接受規則在文件、R2 的釘住字串與 SH 測試之間一致；兩個檢查都用完整的 `refs/remotes/origin/main` 並先確認它存在，同名的 tag 與 branch 不能改變比對對象；RP5 的比對是使用者的，agent 的陳述不算比對；這次變更的來源收窄與 40 碼比對都讓 base 的缺口變小。

## 沒有涵蓋的範圍

- 沒有實際執行：沒跑 git、vitest 或 workflow；測試通過與 git 的結束碼取自票的紀錄與 Self-check，不是審查者觀察到的。
- 沒有做依賴與弱點掃描（actions 的 pin、`npm@11.21.2`、pnpm）。
- 沒有驗證 GitHub 與 npm 服務的實際行為：名稱以 `refs/` 開頭的 tag 是否被接受、登入後的 GitHub 頁面顯示什麼、Staged Packages 分頁的欄位（OQ-027）、OIDC claims；也沒有驗證 `actions/checkout` v6 在 runner 上的實際行為（S8-12 尚未觀察到）。`actions/checkout` 在 tag 事件上是否把 checkout 釘在 `github.sha`，是審查者憑對原始碼的記憶推論，沒有查證，所以「移動 tag」的攻擊沒有列為候選。
- 沒有做速率限制或可用性的實測；DoS 類候選只列為 low。
- agent 與使用者帳號隔離（B4、S-3、R-3）是 T-0075 的範圍，這裡只涉及它破壞 D16 的部分（C1）；也沒有評估「admin 權限在威脅模型之外」是否成立（R-3、PC-4）。
- 沒有審查 `release.yml` 與 X1 至 X9 閘門的其餘邏輯（X6 的 ref 比對除外，C10）。
- 沒有檢查雙語 spec 是否同步（`synced_from_sha`）與翻譯的正確性；那是 stage 6 的 Spec 軸與這張票的文件檢查。
- 沒有做 stage 8 的實機驗證（S8-08 的 `npm pkg get repository`、`node scripts/check-publish.mjs`、PR 的 CI），也沒有做 AC-9 的發布紀錄（留給下一張發布 ticket）。

## 聲明

這份報告**不**主張整個專案是安全的。它只說：在上述範圍、方法與限制下，這次變更沒有成立的安全發現；上面「留給 T-0075 與下一次發布的殘留」尚未關閉。
