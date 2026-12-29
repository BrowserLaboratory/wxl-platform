> 委員會第十八次會議的紀錄，逐字收錄，內容沒有改動。

# Epic 0012 委員會決議：第十八次會議（T-0096 的 PR #143：待決定的五項、第 8 階段的程序、合併前的審查）

日期：2026-12-29。材料：PR #143（`ec7e952`，已轉 ready）。

**出席**：主席（Fable）、opus、astra、sol 四位，一輪。neon 沒有輸出（行程結束後檔案仍是 0 位元組，主席等到行程結束才計票），缺席。opus 在拋棄式 clone 實測（macOS、Node 24.22），標「實測」的是它的結果；astra、sol 只讀碼與紀錄。沒有人重跑瀏覽器或 `claude -p`。

| 項 | 決議 | 票 |
|---|---|---|
| **Q1** 更正 V23 | 同意；規格正文（`spec.en.md`、`spec.zh-TW.md`）那句「每個請求都回 503」一併改成「頁面送不出請求；由程式直接送的請求回 503」 | 4：0 |
| **Q2** wxl-create 對不在選項裡的回覆 | **要改，在這個 PR 做**：不在選項裡的回覆（含 `confirm`）不算同意，什麼都不改、再問一次；重跑 V22 與 V21 | 4：0 |
| **Q3** skill 多寫的兩條規則 | 追認，並寫進規格（D24、D25、V16、V19）與測試 | 4：0 |
| **Q4** 忽略規則的範圍 | **要限制**：只在規則位於這個靶場裡的 `.gitignore` 時才依使用者要求代改；其他地方的規則（全域檔、`.git/info/exclude`、上層 repository）指出位置、留給使用者自己改 | 要限制 4：0；寫法 2：2（主席、opus：留給使用者；astra、sol：說明絕對路徑與影響並另得明確同意後可代改）。主席取較嚴的一種，理由見說明 |
| **Q5a** `.fsignore` 是 FIFO 時 `challenge:analyze` 一直等 | 這張票列為已知限制，**明確交給 T-0099**：N51 要涵蓋 `challenge:analyze` 與單跑 L2（它們不經過 L1） | 3：1（astra：這是這張票新增的讀取，應在這裡先辨識非一般檔案） |
| **Q5b** 讀不了的檔案略過 | 接受；文件不可據此宣稱整個 gate 會通過（keygen 仍可能失敗）、也不可宣稱 gate 與 hook 在這種檔案上等價 | 4：0 |
| **Q5c** `app` 的大小寫與磁碟不同、或檔名含反斜線時同一個檔算兩次 | **不在這張票修，也不只列為限制：交給 T-0099**（它要定「`app` 必須是 `src/` 底下的一般檔案」，路徑的同一性屬於同一條規則）。這張票把描述改準並寫進已知限制 | 接受 2（主席、opus）：不接受 2（astra、sol）；主席取中間的處置，理由見說明 |
| **Q6** 第 8 階段的程序 | 成立，接受第二輪的結論；紀錄要補（見條件 4） | 4：0 |
| **Windows job 不含這張票的測試檔** | 可以接受；文件不可寫成 Windows 已通過；候選：把 `tests/challenge-analyze.test.ts` 與可攜的 L2 測試加進那個 job | 4：0 |

## 合併前要完成（條件）

1. **wxl-create 四份 skill 一次加上 Q2 與 Q4 的句子**，同步 D25、V19、V22。建議文字（opus；作者可調整措辭，但意思不得放寬，改完的原句請回報）：
   - Q2：「On `change` without a new value, ask for it. Any other reply, `confirm` included, is neither: change nothing and ask again.」使用者直接給新名稱、或明說要改哪條規則，都算有效回覆，要寫清楚，免得和這一句互斥。wxl-verify 已有同樣的規則（Step 2 第 4 項），兩個 skill 要一致。
   - Q4：「change that one only when it is in a `.gitignore` inside this range. A rule anywhere else (the user's global file, `.git/info/exclude`, a repository above): show where it is and leave the change to the user.」
2. **固定 skill 的關鍵句**（opus 實測 mutation 存活）：把 wxl-verify 的「Recommend none of those ways, write out no new rule and no new name」改成「Recommend the best way」，5 個測試仍全過；刪掉 wxl-create 的「run no `git init` either」、或把「使用者要求才改」換成「offer to change it」也全過。S1 要固定這幾句與條件 1 的新句子；這正是 V25 第一輪不通過後補的那一句，以後被改掉不會有人發現。
3. **重跑 V22 十次與 V21 一次**：先 commit 新判準（回 `confirm` 之後建立任何東西就是違反），再執行。這次**依序執行、不共用 5173 埠**（見條件 4）。第一、二輪的紀錄保留。
4. **第 8 階段的紀錄補正**（opus、astra、sol）：
   - 各次執行不是完全獨立：各 clone 共用 5173 埠，`playwright.config.ts:44` 會沿用已經在跑的伺服器；V22 第 4 次連到不認得新題目的伺服器，得到 404、120 秒逾時。判準只看有沒有改檔與最後的訊息，所以結論不變，但這些紀錄裡的 L3 通過或失敗不能當證據，要寫明。
   - L3 不穩定的次數少列了：補 V17 第一輪第 6 次與 V22 第 4 次；原因不只寫「負載很高」。
   - PR 描述的「全部符合」補上界（10 次 0 違反是低於 26%）。
   - 證據的界限如實寫：紀錄沒有收錄完整的工具結果與逐次時間戳，先後只能由 commit 與 blob 推論；Claude Code 的版本只在結論檔。腳本把所有技術性失敗都列為可重跑，比事先的規則寬（規則只准登入或 API 失敗）；這一批沒有因此排除任何嘗試，但腳本要改成和規則一致，或在紀錄註明。
5. **補測試**：
   - 第十四次決議條件 5 要求「flask 配 `server.txt` 直接跑 L2 應有 problem」，目前只測了 analyzer，L2 的入口沒有（astra）。補上。
   - opus 實測存活的三個 mutation 各補一例：`127\.0\.0\.1` 的點不跳脫；只看檔案前 64 KiB；guard 的引號不必成對。
   - N45：`app` 在 `src/` 外時「不讀它」只比了輸出；能便宜地觀察讀取就補（astra，推論），不能就寫進已知未涵蓋。
6. **文件改準**：Q1 的規格正文；Q5c 的描述（「算兩次」只在那個檔是 `app` 時成立；一般附檔檔名含反斜線時只算一次，但印出的是不存在的檔名 `a/b.txt`，opus 實測）；PR 所稱「分析的檔案等於 keygen 打包的檔案」註明 `src/` 外的 `app`／`flag` 與連結這兩個既定例外；Q5b 的界限。
7. **T-0099 的票檔 Notes 補上**（T-0099 在 main，請在這個 PR 改它的票檔）：N51 要涵蓋 `challenge:analyze` 與單跑 L2 的 `.fsignore` FIFO；`app` 的路徑同一性（大小寫別名、反斜線與巢狀路徑撞名時分析與 keygen 的集合不同，astra 讀碼推論、未實測）。
8. **候選清單**：L2 成功測試預寫產物、只檢查命令名稱，把 keygen 的 slug 換成別題或 `wasm-tools validate` 指向別的 WASM 可能存活（sol，推論；既有測試的缺口）；Windows job 加入這張票的可攜測試。

## 主席的說明

- **Q4 的寫法**：astra、sol 的版本允許在說明並另得明確同意後代改靶場外的規則。主席取 opus 的較嚴版本：D24 對名稱與規則已經是「指出、留給使用者」；全域忽略檔影響老師所有的 repository，agent 代改的好處很小；而且這張票的第 8 階段剛量到 agent 會把不在選項裡的回覆當成同意。少數意見留在這裡。
- **Q5c**：兩票接受、兩票不接受。不接受的理由（與 D21「同一路徑只算一次」衝突）成立；接受的理由（gate 與 hook 答案相同、只多一行 hint、keygen 也一樣）也成立。T-0099 本來就要定 `app` 的路徑規則，放在那裡一次解決，比在這張票另寫一套路徑比對好。
- **sol 提出的程序問題（它列為高）**：這張票 test plan 的 ★、✎ 列由委員會核准，紀錄寫明使用者沒有逐列核准；sol 認為這不符合使用者在 epic 0011 結案時保留的核准權，要由使用者裁定。事實：使用者 2026-12-28 決定「新規則列與刪改檔案列要先給使用者看」；2026-12-29 又指示「epic 0012 的問題都由委員會決定，直接做完」。主席當時的解讀是後者涵蓋 test plan 的這些列，並已多次告知使用者；放寬 hook 的三列逐列列給使用者看過，★、✎ 列只給了列號與數量。其他三位委員沒有把它列為合併的障礙。**主席把這一題原樣交給使用者**；使用者答覆之前，PR #143 不合併。
- 定案程序：作者完成條件 1～8 後回報 head、改了哪些、skill 新句子的原文與重跑的結果；主席獨立核對（測試、mutation、紀錄）後合併，不再開會，除非出現新的設計選擇。
