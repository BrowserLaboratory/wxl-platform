> 委員會第二次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-1.md`](../questions-1.md)。

### Q1

- **票**：新選項 D。只檢查 Flask／FastAPI 宣告的 app 檔，辨識模組層或 `__main__` guard 內的直接 `app.run(`、`uvicorn.run(` 呼叫，包含同一行的呼叫；排除註解與字串。其他寫法交由執行驗證判斷。
- **理由**：預設 Flask 題目與加入 `uvicorn.run` 的題目都已實測回 503，學生會看到空白的 Browser 面板。這比只搜尋字串需要多維護 Python 語句邊界的辨識，但能涵蓋已知故障，並減少教材文字被誤擋。
- **證據**：`committee/questions-1.md:9`；`review/measure-server-start.md:11-25`；`traceability.md:134-144`。
- **反對其他選項的最強理由**：A 漏掉已實測失敗、寫在 guard 同一行的 `v-uvicorn`；C 漏掉沒有 guard 的 `v-bare`。B 會把註解與教材內容也擋下。
- **題目或作者的建議有沒有錯漏**：有。實測的 `v-otherguard` 也寫在同一行，A 不會誤擋這個樣本；題目對 A 的兩個樣本判斷都與行首規則不符（`committee/questions-1.md:9`；`review/measure-server-start.md:17,19`）。

### Q2

- **票**：A。
- **理由**：老師執行完整驗證時，應得到明確失敗，才不會把本機看得到、發布時卻缺席的題目當成已備妥。刻意留在本機的草稿會讓完整驗證維持失敗；老師仍可指定其他題目單獨驗證，但不能把那當成全站通過。
- **證據**：`committee/decision.md:59,68`；`scripts/challenge-validate.ts:372-380,430-456`；`scripts/challenge-verify.ts:288-298`。
- **反對其他選項的最強理由**：B 的結束碼 0 會讓只看自動化結果的人錯認全站題目都會出現在網站上。
- **題目或作者的建議有沒有錯漏**：有。「L1 與 hook 的結果會跟著」須加上同一份內容的前提；hook 只從 staged 路徑選題，不會因未追蹤草稿而驗證它（`scripts/pre-commit.sh:588-596`）。

### Q3

- **票**：新選項 C：B 的所有檔案，再加上存在時的 `src/.fsignore`；打包檔案清單須套用與 keygen 相同的排除規則，app 與 flag 仍須檢查。
- **理由**：被 git 忽略的 `src/logs/…` 可能進入本機產物，卻不會出現在 CI；老師需要在驗證時知道。`.fsignore` 雖不進入產物，卻決定哪些檔案會進入產物，忽略它也會造成兩處結果不同。多一次目錄走訪可接受，但不能另寫一套打包規則。
- **證據**：`scripts/challenge-utils.ts:9-19,59-106`；`scripts/challenge-keygen.ts:302-318,642-656`；`.gitignore:24-29`。
- **反對其他選項的最強理由**：A 漏掉其他實際打包的檔案；B 漏掉控制打包結果的 `.fsignore`。
- **題目或作者的建議有沒有錯漏**：有。草稿的「source files」定義只列打包檔案，未列 keygen 會讀取的 `.fsignore`（`traceability.md:29`；`scripts/challenge-keygen.ts:302-313`）。

### Q4

- **票**：A。
- **理由**：建立翻譯前檢查即將寫入的說明頁，能立刻告訴老師這份翻譯是否會被 git 忽略；檢查必須在首次建立資料夾之前完成。這沿用 F2 的 git 邊界，實作成本較小。
- **證據**：`committee/decision.md:58`；`scripts/create-translation.ts:157-184,194-219`；`traceability.md:46-48`。
- **反對其他選項的最強理由**：B 讓指令回報建立成功，老師卻要等下一次完整驗證才知道新說明頁不會進版控。
- **題目或作者的建議有沒有錯漏**：有。A 只檢查新說明頁；若既有題目宣告或主語系說明頁本身被忽略，建立翻譯仍可能成功，不能宣稱它已確認整道題目可發布（`scripts/create-translation.ts:157-184`）。

### Q5

- **票**：A。
- **理由**：原本不加引號的訊息應保留一般引號與反斜線，符合第一次決議的逐位元組驗收。既有採用 `escapeName` 的訊息維持原樣；兩種呈現形式需要清楚命名並共用跳脫集合。
- **證據**：`committee/decision.md:48`；`scripts/generate-redirects.ts:582-589`；`traceability.md:31-35,58-59`。
- **反對其他選項的最強理由**：B 會改變不含新增跳脫字元的既有訊息，直接違反已決定的驗收條件。
- **題目或作者的建議有沒有錯漏**：無。

### Q6

- **票**：A。
- **理由**：含 U+202E 等字元的可複製指令仍帶原始字元，會與「終端機出口不印原始字元」的規則衝突。沿用現有不印指令的流程即可，但替代訊息也必須使用擴大的跳脫集合。
- **證據**：`committee/decision.md:48,66`；`create-wxl/src/text.mjs:25-45,104-112`；`create-wxl/src/messages.mjs:115-134`。
- **反對其他選項的最強理由**：B 會把格式字元保留在供老師直接複製的 shell 指令中。
- **題目或作者的建議有沒有錯漏**：有。只擴大 `hasControlChar` 不夠；替代訊息的 `jsonValue` 也要同步跳脫，且「含控制字元」須改成涵蓋整個集合的用語（`create-wxl/src/messages.mjs:115-119`）。

### Q7

- **票**：新選項 C：F6 同步修訂兩棵樹的四份 `wxl-create` 文件中所有相關規則，包含 Step 7；並修訂兩棵樹的 `wxl-verify`。僅因 `localhost` 字串出現時只顯示提示，不提議修改題目內容。
- **理由**：SSRF 題目的阻擋清單可能刻意含 `localhost`；若 agent 仍把它當成待修錯誤，學生會失去原本要練習的題目。同步修改與執行驗證多了兩份 skill 的工作量，但可避免 create 與 verify 給老師相反指示。
- **證據**：`committee/decision.md:50,53`；`.agents/skills/wxl-create/SKILL.md:132,185,254-256`；`.agents/skills/wxl-verify/SKILL.md:45,83`；`.claude/skills/wxl-verify/SKILL.md:45,83`。
- **反對其他選項的最強理由**：B 留下互相矛盾的 skill；原 A 所說的「兩句」仍漏掉 `wxl-create` Step 7 和 `wxl-verify` 的修正指示。
- **題目或作者的建議有沒有錯漏**：有。`wxl-create` 四份文件各有第三處 Step 7 舊說法，兩棵樹的 `wxl-verify` 也還要求移除或取代位址（`.agents/skills/wxl-create/SKILL.md:185`；`.agents/skills/wxl-verify/SKILL.md:83`）。

### R1

- **票**：同意但要修改：將 `challenge:retype` 納入名稱規則入口；`challenge:keygen` 與 `challenge:analyze` 可維持排除。
- **理由**：共用規則及逐入口測試符合決議（`committee/decision.md:60`），但 D3 說三個排除指令都「不建立、核准或發布任何東西」並不準確：`challenge:retype` 會改寫 app 與題目宣告，還可能執行 keygen（`traceability.md:44`；`scripts/challenge-retype.ts:324-365`）。

### R2

- **票**：同意但要修改：把「舊錯誤不再可達」限於路徑狀態在預查後未改變的情況。
- **理由**：A0 一次列出固定路徑的問題，能讓老師在寫入前處理，符合決議（`committee/decision.md:61`；`traceability.md:49,77`）。草稿自己承認檢查與使用之間仍可能換入連結，不能無條件保證後續錯誤永不出現（`traceability.md:302`）。

### R3

- **票**：同意但要修改：L9 限定「可讀的一般暫存檔」；只在正式執行且該錨點確實要改寫時移除，並將這項刪除列入預覽動作清單。
- **理由**：拒絕暫存路徑上的連結符合預查決議；可讀檔可沿用既有清理行為，但老師應在預覽看到會刪除什麼（`committee/decision.md:61,63`；`traceability.md:54,378-379`；`scripts/fork-init.ts:1275-1284`）。

### R4

- **票**：同意。
- **理由**：`toJS()` 是解析文件後另一個可能直接輸出警告的邊界；一併壓住套件輸出，才符合「由主程式判定並回報」的決議（`committee/decision.md:49`；`traceability.md:60,79`；`.vitepress/challenge/declaration.ts:75-84`）。

### R5

- **票**：同意。
- **理由**：L2 的提示不應改變通過與否，但使用 `--json` 的老師或工具也需要取得提示；只在非空時加入 `hints` 可保留其他結果的既有形狀（`traceability.md:63,80,205-212,465`；`scripts/challenge-verify.ts:85-99,538-549`）。

### R6

- **票**：同意。
- **理由**：決議要求先凍結本次處理的終端機出口；草稿已逐項列出 X1–X21，並明示維護工具及未經本專案轉送的外部程式輸出不在承諾內（`committee/decision.md:66`；`traceability.md:243-272`）。這個界線應保留在對外說明中。

### R7

- **票**：同意但要修改：保留獨立的 `accept`／`none` 問題，將代價改寫為「根網址改用新主語系；既有連結抵達後，學習者仍可能依語系偏好看到翻譯」，並將「commits stop」限定為受題目檢查影響的 commit。
- **理由**：明確回答比先前選過語系就推定同意更能保護老師的選擇（`committee/decision.md:64`；`traceability.md:214-225`）。目前問句對全班實際看到的語系說得太滿；語系偏好仍會影響最後開啟的頁面（`GLOSSARY.md:96-103,436-437`）。

### R8

- **票**：反對。
- **理由**：第一次決議說既有 `dist` 題目由建置拒絕，單獨執行的 `pnpm docs:build` 卻是公開的建置指令，若成功而悄悄略過頁面，老師仍可能交出缺題的網站（`committee/decision.md:59`；`package.json:19-30`；`traceability.md:339`）。兩種部署流程使用 `pnpm build`、上游 CI 在 `docs:build` 前另做驗證，能降低現有風險，但不足以讓「建置拒絕」的例外自動成立（`scripts/templates/deploy.yml.template:100-103`；`.github/workflows/quality-gates.yml:116-120`）。

### 其他

1. 草稿的行首偵測式與 V2 的預期不合：實測的 `v-uvicorn` 呼叫在 guard 同一行，偵測式不會命中（`traceability.md:136-144,456`；`review/measure-server-start.md:19`）。
2. V7 說 `flag{abc}`、`Ctf{a}` 超過最短長度並通過，但兩者都短於 12 字元，L1 會拒絕（`traceability.md:461`；`scripts/challenge-source-display.ts:38`；`scripts/challenge-validate.ts:249-259`）。
3. N33 要求 hook 對 N27 的未追蹤、被忽略題目給出和驗證器相同的結果；hook 只選 staged 路徑，草稿自己的 V10 也承認兩者讀取範圍不同（`traceability.md:354,360,464`；`scripts/pre-commit.sh:588-596`）。
4. VA1 斷言「每個請求都會失敗」，同一份草稿卻承認偵測式會命中多行字串或永遠不成立的條件；診斷應改成符合靜態偵測的確定程度（`traceability.md:142-144,199`）。
5. 第一次決議要求 hook 的中性提醒不出現 `your version`；W3 已修正，HK3 仍使用該詞。請明定此禁語是否只限 W3，或一併改掉 HK3（`committee/decision.md:46`；`traceability.md:190-193`）。