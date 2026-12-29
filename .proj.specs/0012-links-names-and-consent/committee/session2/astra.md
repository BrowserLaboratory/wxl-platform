> 委員會第二次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 58 處。提問見 [`questions-1.md`](../questions-1.md)。

### Q1

- **票**：A，但須把它明定為「禁止的來源寫法」，並修改 VA1；不能把每次命中都描述成已證實會讓所有請求失敗。
- **理由**：預設 flask 樣板已讓學生看到空白面板，應先阻止老師繼續產生同樣的題目。限定後端、宣告的 app 檔與行首寫法，實作和維護成本較低，也避免把整個教材資料夾變成禁字區。我接受這個範圍有限、可能誤擋的靜態規則，但老師收到的訊息必須說明它檢查的是來源寫法，不是執行結果。
- **證據**：[量測第 11–25 行](../../../../.proj.specs/0012-links-names-and-consent/review/measure-server-start.md:11)；[規則與已知限制，第 136–144 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:136)；[VA1，第 199 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:199)。
- **反對其他選項的最強理由**：B 會把註解、教材與展示文字一起擋掉；C 則放過已實測會壞的無 guard 呼叫，無法解決同一個問題。
- **題目或作者的建議有沒有錯漏**：有。[Q1 第 9 行](../../../../.proj.specs/0012-links-names-and-consent/committee/questions-1.md:9)把 B 說成「不會漏」不成立，按文字連 `uvicorn.run(` 都未涵蓋。草稿既承認不執行的條件分支與多行字串也會命中，VA1 的「every request would fail」就不能保留；量測也未涵蓋無 guard 的 uvicorn 或建置後網站。

### Q2

- **票**：A。
- **理由**：已知有來源檔被 git 忽略時，仍然回報成功，會讓老師誤以為本機看到的題目能完整發布給學生。失敗應指出檔案與忽略規則，讓老師選擇修改規則、納入版控或移出發布來源。這會使本機草稿影響整批檢查，但共用驗證結果的代價，比維護另一套「成功但不能發布」的判定小。
- **證據**：[第一次決議同意事項 3，第 59 行](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:59)；[驗證結果與結束碼，第 430–456 行](../../../../scripts/challenge-validate.ts:430)；[hook 使用共用驗證，第 95–103 行](../../../../scripts/challenge-lint-staged.ts:95)。
- **反對其他選項的最強理由**：B 把「來源不會進入 commit」降成可被自動化流程忽略的提示，仍然保留本次要解決的誤導。
- **題目或作者的建議有沒有錯漏**：有。「草稿可以用單題檢查避開」只能作為局部工作方式，不能代替完整驗收；單題檢查也會略過跨題編號檢查，程式已有明文說明：[第 437–441 行](../../../../scripts/challenge-validate.ts:437)。

### Q3

- **票**：B，另納入存在的 `.fsignore`；app 與 flag 必須獨立列入，不能因掃描排除規則而消失。
- **理由**：老師本機能打包的模板、圖片或資料檔若未進版控，學生收到的題目仍可能缺件，所以不能只查四類主要檔案。`.fsignore` 雖然不會被打包，卻決定哪些內容會被打包，本機有、CI 沒有也會造成差異。實作應共用既有掃描與排除規則，再合併必要輸入，避免長出第二套打包清單。
- **證據**：[掃描的內建排除與額外排除，第 9–19、87–100 行](../../../../scripts/challenge-utils.ts:9)；[keygen 明列 `.fsignore` 為輸入，第 290–318 行](../../../../scripts/challenge-keygen.ts:290)；[app、掃描檔案與 flag 分別讀取，第 633–666 行](../../../../scripts/challenge-keygen.ts:633)。
- **反對其他選項的最強理由**：A 無法發現模板、靜態資產或資料檔只存在老師電腦上的情況，主要檔案全在也不代表題目完整。
- **題目或作者的建議有沒有錯漏**：有。[來源檔定義第 29 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:29)漏掉 `.fsignore`，也把 app、flag 描述成掃描結果自然包含的項目；實際上 keygen 會在掃描之外讀取兩者，規格應明寫聯集。

### Q4

- **票**：A。
- **理由**：老師完成翻譯骨架後才發現檔案無法進版控，與建立題目時遇到的問題相同，應在寫入前攔下。只檢查這次要建立的說明頁，並共用 D8 的四種結果，範圍清楚，維護成本也小。
- **證據**：[建立翻譯的寫入與成功訊息，第 194–218 行](../../../../scripts/create-translation.ts:194)；[D6，第 47 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:47)；[N26，第 353 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:353)。
- **反對其他選項的最強理由**：B 讓兩個建立來源檔的命令提供不同保證，老師必須記住哪個命令的成功還要另外查證。
- **題目或作者的建議有沒有錯漏**：有。[Q4 第 12 行](../../../../.proj.specs/0012-links-names-and-consent/committee/questions-1.md:12)以「題目本身被忽略」描述 B 的問題，但 A 只查新說明頁，不一定能發現既有宣告或 app 被忽略。A 的保證應限於新寫入的說明頁，整題仍由 `challenge:validate` 檢查。

### Q5

- **票**：A。
- **理由**：老師平常輸入的標題、引號與路徑不應因這次修正突然換一種顯示方式。未加引號的既有輸出只擴充必要跳脫，能保留相容性；真正需要無歧義辨識的地方，繼續使用既有 JSON 或 `escapeName` 表現即可。代價是普通文字中的字面反斜線仍可能與跳脫表示相似，這應作為顯示限制記錄。
- **證據**：[第一次決議 D5，第 48 行](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:48)；[`escapeName` 的實際行為，第 582–588 行](../../../../scripts/generate-redirects.ts:582)；[E5、E9，第 440–444 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:440)。
- **反對其他選項的最強理由**：B 為所有普通標題和路徑引入額外跳脫，直接改變已決議保留的輸出相容性。
- **題目或作者的建議有沒有錯漏**：有。選項 A 說既有 `escapeName` 不動，但 [D18 第 59 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:59)只區分 quoted、plain 與多行轉送；`escapeName` 實際是「移除外層引號、仍保留 JSON 跳脫」，不等於 plain。應明列這個既有表現，否則照 D18 實作會改掉它。

### Q6

- **票**：A。
- **理由**：可複製指令仍然是終端機輸出，不能成為新跳脫集合的例外。把路徑跳脫後塞回指令又會改變指令實際指向的名稱，因此沿用「不印指令、顯示跳脫後說明」最清楚，也只需要共用同一個集合判定。
- **證據**：[`hasControlChar` 第 104–111 行](../../../../create-wxl/src/text.mjs:104)；[兩種指令的共同處理，第 111–134 行](../../../../create-wxl/src/messages.mjs:111)；[D20 第 61 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:61)。
- **反對其他選項的最強理由**：B 讓同一個值在錯誤訊息裡被處理、在可複製指令裡卻原樣輸出，破壞整體規則。
- **題目或作者的建議有沒有錯漏**：無。

### Q7

- **票**：A，但修改措辭並擴充修正位置：`localhost` 的出現或「不是題目的一部分」都不能單獨成為自動移除理由；同步修正 Step 7 的分支敘述。
- **理由**：老師不應在建立題目的 skill 被要求刪除合法文字，接著又在驗證 skill 得到相反結論。應統一為「hint 只呈現，不觸發修改；是否需要修正，依明確的執行問題判斷」。修改同一批檔案的所有相關敘述，比留下互相矛盾的分支再開票處理更省維護成本。
- **證據**：[第一次決議 D7，第 50 行](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:50)；[英文 Step 7，第 182–188 行](../../../../.agents/skills/wxl-create/SKILL.md:182)；[繁中 Step 7，第 162–168 行](../../../../.agents/skills/wxl-create/SKILL.zhTW.md:162)。
- **反對其他選項的最強理由**：B 會把已知矛盾留在同一次發布中，使 agent 是否修改題目取決於先讀到哪份指示。
- **題目或作者的建議有沒有錯漏**：有。不是只改驗收與反模式兩處：兩棵樹的 Step 7 都仍寫著「exit status 0，但有 localhost warning，就進自動修正」；[D25 第 66 行與 V19 第 473 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:66)限定「兩句」會漏修這個實際分支。

### R1

- **票**：同意但要修改：補入 `docs:build`、`docs:dev`；三個低階命令可以不承擔完整名稱驗收，但應改寫排除理由。
- **理由**：[D3 第 44 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:44)說三個命令「create nothing」不準確，`retype` 會寫入宣告並可能呼叫 keygen，見[第 361–367 行](../../../../scripts/challenge-retype.ts:361)。可用「它們的成功不代表題目可發布」界定責任，但 README 明列的網站建置與開發入口不應漏掉，見[第 72–75 行](../../../../README.md:72)。

### R2

- **票**：同意。
- **理由**：一次列出不可使用的路徑，比老師逐次修完才看到下一個錯誤更好，也讓不規則檔案在內容讀取前就被拒絕。[D8 第 49 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:49)及 [L1–L14，第 370–383 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:370)已保留缺檔的既有判斷，並規定遇到壞的上層資料夾就不往下讀，這個順序合理。

### R3

- **票**：同意但要修改：L9 明寫「讀得到的一般檔案」；清除只在全部預查通過、正式寫入確實需要該暫存路徑時發生，`--dry-run` 不刪除。
- **理由**：拒絕暫存位置的連結符合第一次決議，但 [L9–L10 第 378–379 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:378)的「一般檔案」未排除讀不到的檔案，與 D8 不一致。現行清除發生在寫入函式內，[第 680–692 行](../../../../scripts/fork-init.ts:680)，而預覽會先返回，[第 1275–1284 行](../../../../scripts/fork-init.ts:1275)；新預查不能把這個清除動作提前。

### R4

- **票**：同意。
- **理由**：限制應涵蓋完整的 YAML 讀取與轉換流程，不能只保護名稱恰好是 `parse` 的呼叫。[`challenge-analyze.ts` 第 134–138 行](../../../../scripts/challenge-analyze.ts:134)確實接著呼叫 `toJS()`；[D19 第 60 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:60)仍要求保留原有警告判定，因此這是補齊輸出控制，而非放寬內容驗證。

### R5

- **票**：同意但要修改：保留可選的 `hints` 欄位；把「其餘每個位元組不變」限於未受 finding 與 F5 跳脫變更影響的內容，JSON 字串跳脫一律引用 D17。
- **理由**：機器讀取結果也需要看到提示，而且 L2 後續失敗時不能把先前得到的提示丟掉。[Schemas 第 209–210 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:209)目前同時承諾位元組不變與擴大跳脫，並把全部寫成 `\uXXXX`，與 [D17 第 58 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:58)保留 LF 的 `\n` 表示不一致；應統一並維持 [E12 第 447 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:447)的 JSON 還原值不變要求。

### R6

- **票**：同意但要修改：接受排除維護工具及第三方自行輸出的內容；補齊 hook 自己輸出的變動路徑，不能用 X21 將它們視為常數。
- **理由**：[排除範圍第 271–272 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:271)有合理邊界，但 hook 本身會直接印出 `$path`，見[第 274–289 行](../../../../scripts/pre-commit.sh:274)。此外，HK3 的暫存位置包含環境的 `TMPDIR`，見[第 237–238 行](../../../../scripts/pre-commit.sh:237)，所以 [X21 第 269 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:269)不能以「工具自己建立」為理由免除跳脫與輸出驗收。

### R7

- **票**：同意但要修改：保留 `accept`／`none`；代價改寫成「下次發布後，根網址提供的語系改變」，並明確規定 `none` 只取消此次主語系變更，其他設定仍可經 Q-run 同意後進行。
- **理由**：[Q-cost 第 222 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:222)的「全班看到根網址改變」容易讓老師誤以為網址字串會改，實際改的是該網址提供的語系，見 [README 第 268–270 行](../../../../README.md:268)。同列把 `none` 定義成 Q-locale 的 `none`，但 [C5 第 424 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:424)又說沒有 `accept` 就完全不寫入，應縮限為不進行主語系變更相關寫入，避免意外取消其他已授權的設定工作。

### R8

- **票**：反對。
- **理由**：第一次決議要求既有 `dist` 題目由建置拒絕，沒有將公開的 `docs:build` 排除，見[同意事項 3，第 59 行](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:59)；README 又明列它是建置靜態網站的指令，見[第 75 行](../../../../README.md:75)。保留這個例外，老師仍可能得到成功建置但缺題目的網站，而現有 [.vitepress/config.mts 第 38–47 行](../../../../.vitepress/config.mts:38)已經有共用預查位置，可在頁面排除之前套用題目名稱檢查，不必另跑完整建置流程。

## 其他

1. **轉送文字保留 LF，與逐值跳脫及驗收條件矛盾。** [第 31–35 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:31)將 LF 納入跳脫集合，卻又將外來文字按 LF 分割後原樣接回；[E7–E8 第 442–443 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:442)一面要求保留 LF，一面只允許工具自己的 LF。應明確決定是否新增「轉送診斷的換行」例外，再同步調整 D17、D18 與驗收，不能把外來 LF 重新命名成工具自己的換行來視為符合。

2. **B 模式的驗收擴張成說明頁完全不變，會與正常 rebrand 衝突。** 第一次 [D4 第 47 行](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:47)禁止的是更換主語系、建立或刪除說明頁，以及修改 `range.json`；但 [C10 第 429 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:429)要求說明頁保持不變。現行 B 模式會走訪並改寫一般文字檔，包括符合替換條件的說明頁，見 [`fork-init.ts` 第 1496–1517 行](../../../../scripts/fork-init.ts:1496)；應區分禁止的語系操作與原本允許的 rebrand 改動。

3. **TB5 漏掉第一次決議要求的終端機邊界聲明。** [D27 第 68 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:68)要求每個內容會進終端機的邊界都附上該句，而 [GI2、GI4 第 160–162 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:160)明確會輸出 git 的訊息與規則。[TB5 第 306 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:306)目前沒有那句聲明，應補齊。