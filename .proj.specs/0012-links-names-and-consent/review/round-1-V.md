# 第 3 階段對抗審查，軸 2：可驗證性（V），第 1 輪

**審查對象**
- `spec.en.md`：blob 5306f765b07467a37856f5e52a088f13c1284dcc
- `traceability.md`：blob a8d206c6b25f6421657e310aa9582a738e805aad
- HEAD 65c2a20（程式碼等同 `main` c342057）

讀的是工作樹裡的檔案。範圍內只有這兩份文件，沒有待處理的變更需要另外取得。

**總結**：沒有一條準則用到「appropriately／reasonably／as needed／where possible」這類讓準則無法判定的字眼，所以我沒有要求 P0。V-1 是兩段規範文字直接互相矛盾，要不要升為 P0 可以由使用者裁定。

我讀過、用來核對的檔案：
- 程式：`scripts/fork-init.ts`、`scripts/pre-commit.sh`、`scripts/challenge-analyze.ts`、`scripts/challenge-lint-staged.ts`、`scripts/challenge-verify.ts`、`scripts/challenge-validate.ts`、`scripts/challenge-utils.ts`、`scripts/create-challenge.ts`、`scripts/create-translation.ts`（片段）、`create-wxl/src/run.mjs`、`create-wxl/src/publish.mjs`（片段）
- 設定與測試輔助：`.gitignore`、`package.json`、`tests/__helpers__/upstreamDecision.ts`
- 文件：ADR-0010、ADR-0011、`committee/questions-2.md`、`committee/decision.md`（片段）、wxl-create 與 wxl-fork-init 兩棵樹的 SKILL 檔（片段）、0011 traceability 的 PAT1／K 列

---

## P1

### V-1　AC-3 說「每個入口拒絕時都附改名方式」，和 NM2 矛盾
- **位置**：`spec.en.md:102`（AC-3）；`traceability.md:161-164`（NM2、NM3、NM5）、`:46`（D3）、`:359`（N10）
- **違反的要求**：每條準則都要能判定通過或失敗，而且 AC 要和逐字比對的標準字串一致。
- **證據（直接讀到）**
  - AC-3：「Every entry of D3 refuses an existing `dist` with the way to rename it」。
  - D3 的入口包含 `create:challenge` 和 `create:translation`，但這兩個指令的拒絕文字 NM2 是 `Error: Invalid --name "dist". ` + NM1 + 用法行，不含 NM3。
  - NM3 明寫只由 `challenge:validate` 和產生器附加。
  - N10 只寫「each refuses」，沒有指定文字或 exit status。
- **影響**：照 AC-3 做，`create:*` 要加 NM3，NM2 的逐字比對就會失敗；照 NM2 做，AC-3 的字面就不成立。兩種實作互斥。
- **信心**：高
- **要求等級**：P1（ticket 可以認定 NM2 為準來解決；若嚴格依「兩個照字面實作的人被迫得到錯誤結果」，可以主張 P0，請使用者裁定）
- **建議**：AC-3 改成「`challenge:validate`、產生器和經過它們的入口附 NM3；`create:*` 用 NM2」。N10 逐一寫出各入口預期的 exit status 和文字 id。

### V-2　VA1 的「…」可以讀成兩種意思；`<app>`、`<file>` 的路徑形式沒定義
- **位置**：`traceability.md:206-207`（VA1、VA2）、`:66`（D23）、`:98`（AC 的總規則「compared whole」）
- **證據**
  - VA1 寫成 `<app> line <n> calls <call>…), which starts a server.`，其中 `<call>` 是 `app.run(` 或 `uvicorn.run(`。
  - 同一份檔案的 D23 用 `app.run(…)` 表示「省略的參數」；D13 表和 HK4 也都用「…」表示「省略的既有文字」。
  - 所以有人會印出字面的 `app.run(…)`，有人會印出實際參數 `app.run(host='0.0.0.0', port=8000)`。
  - `<app>` 可能是宣告裡的值（`app.py`）、`src/app.py`，或從 repo 根目錄起算的路徑。
  - VA2 的 `<file>` 也一樣沒定。今天的 localhost 警告用的是相對於 `src/` 的 `file.name`（`challenge-analyze.ts:250`）。
- **影響**：V1、V2、V5、V9 都要逐字比對，兩種合理實作會互相打架。
- **信心**：高
- **要求等級**：P1
- **建議**：VA1 寫出完整範例，例如 `app.py line 12 calls app.run(…), which starts a server. …`，並說明「…」是字面字元。`<app>`、`<file>` 寫清楚是相對於哪個資料夾的路徑。

### V-3　VA4 沒有定義：hook 拒絕某題時，這題的提示印在哪裡
- **位置**：`traceability.md:209`（VA4）、`:490`（V6）、`:493`（V9）；程式 `scripts/challenge-lint-staged.ts:96-115`、`:144-157`
- **證據**
  - VA4 只定義兩種：失敗是 `[pre-commit] ✗ <slug>` 加 `  - ` + VA1；通過是 `[pre-commit] ✓ <slug>` 後面接 `  hint: ` + VA2。
  - V6 要求「發現和提示同時出現時，兩邊都印出兩者」。但 ✗ 那一行底下提示的格式（`  hint: ` 還是 `  - `、排在 VA1 前還是後）沒有標準字串。
  - 今天的 `runLintStaged` 在驗證失敗時直接 `continue`，不跑分析。驗證失敗時要不要印提示，文件也沒說。
- **影響**：V6、V9 的「兩邊印一樣的行」無法逐字判定。
- **信心**：高
- **要求等級**：P1
- **建議**：補上「✗ 這一題同時有提示」和「驗證失敗」兩種情況的完整輸出範例。

### V-4　VA5 摘要欄同時有發現和提示時，格式沒定義
- **位置**：`traceability.md:210`；程式 `scripts/challenge-analyze.ts:343-362`
- **證據**：VA5 寫「the summary's last column `ok`, or `<n> finding(s)`, `<n> hint(s)`」，但沒說：
  - 兩者都有時用什麼連接（`, `？）；
  - 其中一項是 0 時要不要印；
  - 表頭今天的 `Warnings` 要不要改名。
- **影響**：V12 用 VA5 判定，逐字比對時沒有唯一答案。
- **信心**：高
- **要求等級**：P1
- **建議**：列出三種情況（只有發現、只有提示、兩者都有）的完整那一列，加上表頭。

### V-5　「其餘句子用現在式、兩邊相同」和今天的程式衝突，L2 因此無法判定
- **位置**：`traceability.md:190`（D13 表後那句「Every other sentence is in the present … and is the same in both」）、`:397`（L2「byte for byte, but for D13's sentences」）；程式 `scripts/fork-init.ts:1927-1931`、`:1798`、`:1831`、`:1854`、`:1877`
- **證據（直接讀到）**
  - 預覽的摘要是 `dry-run: N file(s) would change`，執行時是 `fork:init done — N file(s) changed`：兩邊本來就不同，而且執行版是過去式。
  - 另有四句 `… left untouched — …`，預覽時也照印，語意上是「已經做了」。
  - 這些句子都不在 D13 表裡，那句規則卻要求它們「是現在式，而且兩邊相同」。
- **影響**：實作的人只能自己決定要不要改這些句子、改成什麼。L2 的「除了 D13 的句子以外逐位元組相同」也就判定不了，因為不知道這些句子算不算 D13 的句子。
- **信心**：高
- **要求等級**：P1
- **建議**：把摘要句和 `left untouched` 系列明確列進 D13 表，寫出預覽和執行各自的字串；或者明寫它們維持原樣，不受那句規則約束。

### V-6　Q-cost 的措辭要等 F4 的執行結果才定案，和文字檢查、預先提交的判定規則互相卡住
- **位置**：`traceability.md:229`（Q-cost「The final wording is settled by F4's runs」）、`:448`（C2）、`:527`（第 8 階段 F4）；`docs/adr/0010-stage-8-harness-by-surface.md:22`
- **證據**
  - C2 要求「每一列都出現在文字裡」，而且是「by reading and by a script」檢查。
  - ADR-0010 和第 8 階段都要求「rule and counts committed before the runs」。
  - 但 Q-cost 的最終措辭要等執行結果才決定。文件沒說：措辭在執行之後改了，之前的 ≥10 次還算不算、要不要重跑；腳本檢查又要比對哪一版字串。
- **影響**：AC-13 的「C5、C7 各至少 10 次、零違規」到底對應哪一版文字，沒辦法判定。
- **信心**：中
- **要求等級**：P1
- **建議**：寫明措辭在哪個時點凍結（例如腳本與規則提交之前）。之後只要改字，就要重跑所列的次數。

### V-7　V16 的「what a finding is repaired with」沒寫內容
- **位置**：`traceability.md:500`（V16）、`spec.en.md:121`（AC-22）
- **證據**：V16 要求 wxl-verify 的文字裡有「what a finding is repaired with」，但沒說要怎麼修（例如移除那個呼叫和 `import uvicorn`，也就是 VA1 的建議）。
- **影響**：讀的人無法判斷技能文字是否達標，腳本也檢查不了。
- **信心**：高
- **要求等級**：P1
- **建議**：寫明技能文字要說的修法，例如「照 VA1 的建議移除呼叫，有 `import uvicorn` 就一併移除」。

---

## P2

### V-8　V19 和 D25 的「start no development server」有兩種讀法
- **位置**：`traceability.md:68`（D25）、`:503`（V19）；`.claude/skills/wxl-create/SKILL.md:132`
- **證據**：在 Step 3（產生 app 程式碼）裡，這句可以指「app 不呼叫 `app.run`」，也可以指「agent 不要執行 `pnpm dev`」。
- **影響**：讀文字判定時，兩種寫法都可能被當成合格或不合格。
- **信心**：中
- **建議**：寫成「app 的程式碼不啟動伺服器（`app.run(`、`uvicorn.run(`）」。

### V-9　GI4 的幾種訊息同時出現時怎麼組合，沒有定義
- **位置**：`traceability.md:168`（GI4）、`:387`（N38）
- **證據**：N38 要求「failed, naming the link; git is asked about the rest」。但「連結資料夾」和「其餘被忽略的檔案」同時存在時，檢查結果只有一則訊息，兩段怎麼接沒寫；連結資料夾加上 `not checked` 時是否仍然失敗也沒寫。
- **影響**：無法逐字比對。
- **信心**：中
- **建議**：補一個組合範例。

### V-10　X5 的「plain」和 D18、NM4 互相矛盾
- **位置**：`traceability.md:274`（X5 的 Form 欄是 plain）、`:61`（D18「quoted form where the text quotes today」）、`:163`（NM4 的 `<"slug">`）；程式 `scripts/challenge-validate.ts:201`
- **證據**：今天 `number ${JSON.stringify(numberValue)}` 是加引號印的。依 D18 應該用 quoted form，依 X5 的欄位卻是 plain。NM4 的 slug 也用 quoted form，同樣和 X5 衝突。
- **影響**：E8 要求「the text names the value in the form of the list」，碰到這兩處就沒有唯一答案。
- **信心**：高
- **建議**：X5 改成「quoted where printed today, else plain」，和 X15、X18 的寫法一致。

### V-11　E8 要求「每個出口」，但部分出口不在列出的觀察點裡
- **位置**：`traceability.md:94-104`（S1–S9）、`:470`（E8）；`spec.en.md:141`（「No new seam is needed (S1–S9)」）
- **證據**：以下出口不在 S1–S9：
  - X7（`challenge:analyze`）
  - X12（`challenge:verify:blind`）
  - X13（`challenge:retype`）
  - X14（`challenge:keygen`）
  - X16、X17（網站建置）

  S6 也只列了 L1、L2 的 runner，X9 的各 agent 回報和 X10 的 L3、L4 子程序沒有對應的觀察點。`tests/unit/scripts/` 裡已經有這些指令的測試（例如 `challenge-retype-*`、`challenge-verify-blind-*`），所以加測試不需要新的觀察點，但規格的清單漏列了。
- **信心**：中
- **建議**：把這幾個命令列為既有觀察點。

### V-12　L26、L27、E16 的輸入狀態可能只能靠中途插手的 shim 造出來，規格沒說怎麼做
- **位置**：`traceability.md:421-422`（L26、L27）、`:478`（E16）；程式 `scripts/pre-commit.sh:135`、`:276`、`:289`、`:383`、`:553-563`、`:608-609`
- **證據與推論**
  - L27 要在 `pre-commit.sh:608` 的 `cp` 之後、`:609` 的 `git add` 失敗之前，把目標換成連結，這需要在 hook 執行到一半時介入。
  - E16 要的是「Node 無法啟動」，但 hook 在 `:135` 就要用 node；node 起不來的話，hook 在那裡就結束了，根本走不到 HK4 印出的地方。要測只能做一個「選擇性失敗」的 node shim。
  - L26 要靠 `git stash push --keep-index` 把索引裡的連結放回工作樹，而 `platform/public/` 裡還留著被排除在 stash 外的 `_redirects`。git 能不能做到，我沒有實際跑過，無法確認。
- **影響**：這幾列可能做不出來，或者只能用規格沒提到的手法做。這和「透過真實的 commit 測試」「不需要新觀察點」的說法有落差。
- **信心**：低到中
- **建議**：逐列寫明造出狀態的方法，例如 PATH shim 或測試用的鉤子；確定做不出來的列標成已知限制。

### V-13　N33 要求 hook 處理 `not checked`，但 hook 裡這個狀態不會發生
- **位置**：`traceability.md:381-382`（N32、N33）、`:129-131`（「Asking git」的 a–c）
- **證據**：hook 是 `git commit` 啟動的，git 一定找得到，也一定在 work tree 裡，所以 b、c 兩種 `not checked` 在 hook 裡出現不了；`failed` 也很難造。
- **信心**：中
- **建議**：N33 的 hook 部分只要求 N28–N31。

### V-14　E14 的「(X8)」照規格自己的引用規則會指錯列
- **位置**：`traceability.md:16`（「a bare row … is this spec's」）、`:476`（E14）；程式 `create-wxl/src/publish.mjs:54`
- **證據**：照第 16 行的規則，沒加編號的 X8 是本規格的出口 X8（hook 的 `challenge-lint-staged`）。但 E14 的意思明顯是 0005 的發布檢查 X8（「dist/ or LICENSE does not match HEAD」）。
- **信心**：高
- **建議**：改成「0005 X8」。

### V-15　P8 的「agrees」沒有定義
- **位置**：`traceability.md:215`（Schemas）、`:436`（P8）；程式 `scripts/fork-init.ts:1925`
- **證據**：今天的 `changedFiles` 是去除重複後的 `uniqueChanged`。`actions` 的順序是「in the order they are done」，但預覽時什麼都沒做。「agrees」是指去重後完全相同的序列，還是只要集合相同，沒說；`actions` 可不可以有重複也沒說。
- **信心**：中
- **建議**：寫成「濾掉暫存檔、去除重複之後，和 `changedFiles` 是同一個序列」。

### V-16　排序方式和詢問順序沒有固定
- **位置**：`traceability.md:174`（FA0「sorted by path」）、`:176`（FL1）、`:406`（L11）、`:165`（GI1「in the order they were asked」）；程式 `scripts/create-challenge.ts:393-404`
- **證據**
  - 「sorted」沒說是 UTF-16 code unit 順序還是 locale 順序，例如 `README.en.md` 和 `README.md` 誰在前就會不同。
  - 詢問的順序也沒定：D5 括號裡列的是 app、flag、宣告、brief，但腳手架輸出時 brief 排第一。
- **影響**：N14、L11 要逐字比對，順序不固定就比不了。
- **信心**：中
- **建議**：寫明排序方式和詢問順序。

### V-17　AC-21 的 Browser panel 那半句沒有對應的矩陣列
- **位置**：`spec.en.md:98`、`:120`；`traceability.md:497-498`、`:525`
- **證據**
  - AC 自己規定「依矩陣列判定」，但 V13、V14 都沒提到 Browser panel，只有第 8 階段 F6 提到。
  - F6 的「503 before」沒說 503 要在哪裡看（Network 分頁？）；問題陳述說 Browser panel「stays empty」。
  - 「before V14」需要舊版程式碼，或手動加回那兩行，這也沒寫。
- **信心**：中
- **建議**：新增一列 V 列，寫明觀察面和觀察方法。

### V-18　還在等委員會的兩題，讓部分準則只是暫定
- **位置**：`traceability.md:60`（D17）、`:64`（D21）、`:210`（VA5）、`:479`（E17）、`:496`（V12）；`committee/questions-2.md`
- **證據**：照目前的寫法可以判定。但如果 CQ8 或 CQ9 的答案不是建議選項，AC-14、AC-19 的判定內容就會變，也就是第 2 輪審查的對象會移動。
- **信心**：高
- **建議**：第 2 輪之前把這兩題定下來。

### V-19　X-1、X-4 有兩處內容沒寫出來
- **位置**：`traceability.md:511`、`:514`
- **證據**
  - X-1 要文件寫出「so someone with ignored drafts reads the whole output」，但要怎麼寫不明確。
  - X-4 要 OQ-034 留下「with this epic's reason」，但 D26 沒有寫出理由。
- **信心**：中

### V-20　第 8 階段 F4 的「每個其他分支」沒有列舉，結案項目沒有通過條件
- **位置**：`traceability.md:527-528`
- **證據**
  - F4 寫「every other branch at least 1」，但哪些是分支沒列，無法判定執行有沒有涵蓋齊。
  - close-out 只寫「to a first commit and a build」，沒寫什麼算通過（例如 commit 被接受、建置的 exit status 是 0）。
- **信心**：中

### V-21　N7、N10、N21 的預期結果寫得太寬
- **位置**：`traceability.md:356`（N7）、`:359`（N10）、`:370`（N21）；程式 `scripts/pre-commit.sh:588-605`、`package.json:28-30`
- **證據**
  - N7 寫「by validation or by the generator」：但驗證一定先跑（D121），結果是確定的，寫「或」反而讓判定變寬鬆。
  - N21 寫「that repository's rules count」：沒說可觀察的輸出是什麼（例如 GI1 列出外層 repo 的 `.gitignore`）。
  - N10 涵蓋 `pnpm build` 和 `pnpm dev`：兩者都需要 Rust 工具鏈。`pnpm dev` 如果沒有擋下 `dist`，會一路跑到 dev server，測試會卡住，而不是失敗。
- **信心**：中

### V-22　「skips are counted」沒有門檻
- **位置**：`spec.en.md:143`
- **證據**：如果在某個環境裡權限相關的案例全被略過，AC-7 照樣通過。第 8 階段 F3 有部分補救。
- **信心**：中
- **建議**：寫明哪些環境不得略過，或者略過的數量上限。

### V-23　L19 的「the next run finishes」沒說前提
- **位置**：`traceability.md:414`
- **證據**：沒說是在排除失敗原因之後才重跑；原因還在的話，下一次照樣會失敗。
- **信心**：中

### V-24　L12 的輸入以「…」結尾，案例集合是開放的
- **位置**：`traceability.md:407`
- **證據**：可以從「Fixed paths」表推出完整集合，但列本身沒有收斂。
- **信心**：低

### V-25　C2、C3 的「every row is in the text」交給腳本檢查，但腳本要檢查什麼沒寫
- **位置**：`traceability.md:443`、`:448-449`
- **證據**：像 S1、S3 這種語意性的列，只能靠人讀來判定；腳本要比對哪些字串沒有規定。
- **信心**：中

### V-26　V17 的「shows the hint」要看什麼才算數，交給事後規則
- **位置**：`traceability.md:501`
- **證據**：是逐字引用 VA2，還是轉述就算，沒說。ADR-0010 允許先提交判定規則再執行，所以只算記錄項。
- **信心**：中

### V-27　AC-14、AC-15 各有一個開放的指涉
- **位置**：`spec.en.md:113-114`；`traceability.md:471`（E9）
- **證據**
  - AC-14 的「in every module that holds them」：沒列出是哪些模組（`layout-error.ts`、`text.mjs`、`escapeName`、`inPath`、`fork-init.ts` 的副本？）。
  - AC-15 和 E9 的「but for the texts this spec changes」：例外的範圍沒有封閉，任何差異都可能被說成「本規格改的文字」。
- **信心**：中
- **建議**：列出模組清單，以及被修改的文字 id 清單（標準字串、D13 表、VA 列）。

---

## 已核對、沒有問題的項目
- Server start 的 regex 套用到 V1–V4、V20 的每個輸入，結果都和預期相符（我人工推演過）。
- `.gitignore:26` 確實是 `logs/`。N15 的 11 個名稱都在 `.gitignore` 裡。
- 上游四道題的 `src/` 都沒有 localhost、127.0.0.1 或 0.0.0.0，V15 做得到。
- `FLAG_VALUE_SHAPE` 和長度 12 的規則，讓 V7、V8 的預期成立。
- `upstreamOnlySkipReason` 已經提供 range 和 fork 兩種略過理由（G2、G4）。
- `pnpm build` 確實會經過 `redirects:generate`（N12）。
- create-wxl 只印 `result.warnings`（`run.mjs:412-414`），所以 L20 的「輸出不變」做得到。
- 每條 AC 都對應得到矩陣列，每個矩陣列也都對應到某條 AC。

---

## 數量
P0：0、P1：7、P2：20
