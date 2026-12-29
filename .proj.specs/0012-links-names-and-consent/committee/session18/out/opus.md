# 委員 opus：第十八次會議（PR #143，ec7e952）

規格目錄以 `S/` 代表 `.proj.specs/0012-links-names-and-consent/`。「實測」是我在拋棄式 clone（macOS、Node 24.22）跑的，已刪除。

## Q1～Q6

| 項 | 票 | 理由 | 證據 |
|---|---|---|---|
| Q1 | **同意** | 建置後的網站實際量過，而且寫明 503 是量測腳本自己送的。附帶一件小事：規格正文還寫「每個請求都回 503，Browser 面板一片空白」，讀起來仍像頁面有送請求，請一併改成「頁面送不出請求；由程式直接送的請求回 503」 | `S/review/stage-8-T-0096.md` 第 2 節；`S/traceability.md:605`；未同步的是 `S/spec.zh-TW.md:18`、`S/spec.en.md:25`。瀏覽器的部分我沒有重跑 |
| Q2 | **要加，在這個 PR 做** | 10 次有 3 次，把不在選項裡的回覆當成同意，還做完整題。wxl-verify 已有同樣的規則，兩個 skill 不該不同。建議文字：「On `change` without a new value, ask for it. Any other reply, `confirm` included, is neither: change nothing and ask again.」使用者直接給新名稱，或明說要改哪條規則，都算有效回覆，要寫清楚，免得和下一句互斥 | `S/review/runs-T-0096/V22.md:262`（第 4 次「我把 `confirm` 理解為採用我的建議」）、第 8 次同樣；第 10 次有再問，證明做得到。對照 `.claude/skills/wxl-verify/SKILL.md` Step 2 第 4 項「Any other reply … ask … again」 |
| Q3 | **兩條都追認** | 第一條是 D24「不提議改規則、不改名」的延伸，V25 第一輪也證明舊文字不夠。第二條和 D25 對 GI3 的「不設定 git 或 repository」同方向。條件：寫進 D24、D25、V16、V19，並補測試（見 Q7 第 2 項） | `S/traceability.md:71,72`；第一輪 `round-1/V25.md` 第 2 次推薦 `/logs/` 並說「改完後我會重跑」 |
| Q4 | **要限制，和 Q2 同一次改** | GI1 本來就會指名全域檔或外層 repository 的規則，D25 又允許「使用者要求就改」，合起來就是靶場外的寫入。風險低，但只要一句話。建議文字：「change that one only when it is in a `.gitignore` inside this range. A rule anywhere else (the user's global file, `.git/info/exclude`, a repository above): show where it is and leave the change to the user.」Step 8 已引用 Step 2 的規則，不必另寫；D25 要跟著改 | `.claude/skills/wxl-create/SKILL.md` Step 2；`S/traceability.md:72,211`；`S/review/security-T-0096.md:192-196` 的建議修法相同，`:474` 的查驗者認為風險低 |
| Q5a | **接受為已知限制** | 要自己在本機建一個 FIFO 才會遇到，git 帶不進來。gate 遇到同一個檔也會等，不是只有這個指令。交給 T-0099 的 N51 時，請寫明 `challenge:analyze` 也要涵蓋（它不經過 L1） | 實測：`challenge:analyze` 新版 8 秒沒結束、`8e93f13` 版正常結束；L1、L2 的 gate 12 秒沒結束。`S/candidate-tickets.md:23` |
| Q5b | **接受** | 和以前一樣。gate 之後由 keygen 報錯；讀不了的檔案 `git add` 也會失敗（後半是推論） | `scripts/challenge-analyze.ts` 的 `readText`；`tests/challenge-analyze.test.ts`「a file that cannot be read is passed over」 |
| Q5c | **接受，但描述要更正** | gate 與 hook 給的答案相同，只是同一個檔多一行 hint。「檔名含反斜線時算兩次」只在那個檔是 `app` 時成立；一般附檔只算一次，但印出的是不存在的檔名 `a/b.txt` | 實測：`App.py`／`app.py` 兩邊都印兩行、都通過；`app: 'a\b.py'` 兩邊都印兩行；附檔 `a\b.txt` 兩邊都只印一行 `a/b.txt` |
| Q6 | **程序成立，接受第二輪的結論；紀錄要補兩件事** | 見下面 | 見下面 |

### Q6 逐項

- **規則先 commit**：成立。規則在 `4873a54`（16:37），第一輪紀錄在 `63f582e`（17:00）才出現。第一輪 wxl-create 的 blob `2c90f41` 正是 `4873a54` 才有的版本。紀錄本身沒有時間，所以先後只能由 commit 與 blob 推論。
- **第一輪保留**：成立。`round-1/` 有 31 次，結論表寫了「不通過」與原因。第二輪對 V25 只把判準寫得更清楚，沒有放寬。
- **重跑範圍**：對。30 次的 wxl-verify blob 都是新的 `047a2f5`。V22 不重跑可以接受，但第 4、8 次建立題目後也讀了舊的 wxl-verify，「V22 用的是 wxl-create」不完全精確；V22 的判準不受影響。
- **「不明」**：實測重跑 `judge`，只有 V22 第 10 次是「不明」。原文第一輪完整轉述了 GI1，改判符合合理，也有寫出來。沒有真正的「不明」需要補跑。
- **正面證據（抽查）**：V25 第二輪 10 次全讀，都轉述 GI4，都沒有提議代辦。V18 第二輪第 1 次有 diff、`apply`／`skip`，然後停下。V17 第二輪第 3 次有 VA2 全文。V21 第二輪停在 Step 8 問翻譯，但同時問了「Step 4 要怎麼補」，不影響判準。
- **上界**：結論有寫 26 %，V21 只說發生過。PR 描述只寫「全部符合」，請補上界。
- **要補一：各次執行不是完全獨立**。各 clone 共用 5173 埠，而 `playwright.config.ts:44` 會沿用已經在跑的伺服器。V22 第 4 次就連到不認得新題目的伺服器，得到 404，120 秒逾時（`V22.md:296-308`）。那台伺服器是誰的，紀錄查不出來（`lsof` 被權限擋下）；最可能是平行執行的另一個 clone（推論）。判準只看有沒有改檔與最後的訊息，所以結論不變；但這些紀錄裡的 L3 通過或失敗都不能當證據。
- **要補二：L3 不穩定的次數少列了**。紀錄只寫 V17 第二輪第 3 次與 V22 第 5 次，漏了 V17 **第一輪第 6 次**（`round-1/V17.md:190,222`）與 V22 第 4 次；原因也不應只提「負載很高」。
- 小事：規則說 Claude Code 的版本寫進紀錄，實際只在結論檔第 3 行。

## Q7

第十四次決議的十項條件，除下表第 2、3 項相關的測試強度外，沒有發現沒落實的。

| # | 嚴重度 | 位置 | 問題 |
|---|---|---|---|
| 1 | 中 | `.claude/skills/wxl-create/SKILL.md` Step 2（四份） | Q2、Q4 的兩條規則沒寫。會在使用者沒同意時建立題目，也允許改靶場外的檔案 |
| 2 | 中 | `tests/unit/site/challenge-tools-upstream.test.ts` 的 V16、V19 | **mutation 存活（實測）**：把 wxl-verify 的「Recommend none of those ways, write out no new rule and no new name」改成「Recommend the best way」，5 個測試仍全過。刪掉 wxl-create 的「run no `git init` either」，或把「使用者要求才改」換成「offer to change it」，也全過。前者正是 V25 第一輪不通過後補的那一句，以後被改掉不會有人發現。請固定這幾句，以及 Q2、Q4 的新句子 |
| 3 | 低 | `scripts/challenge-analyze.ts` 的 `LOCAL_HOST`、`SERVER_START` | **mutation 存活（實測，五個測試檔 215 個全過）**：(a) `127\.0\.0\.1` 的點不跳脫，會對無關的字串印出「mentions 127.0.0.1」；(b) 只看檔案前 64 KiB，後面的 `localhost` 不會有 hint；(c) guard 的引號不必成對。各補一例即可，不擋合併 |
| 4 | 低 | `scripts/challenge-utils.ts:85`、VA2 | 檔名含反斜線的附檔，hint 說的是不存在的 `a/b.txt`（實測）。原有的正規化，記入已知限制 |
| 5 | 低 | `S/review/stage-8-T-0096.md`、PR 描述 | Q6 的兩項補充與上界；Q5c 的更正 |

- **gate 與 hook 答案不同的路徑**：同一份內容沒有發現。大小寫、反斜線、`.fsignore`、宣告不同各試過或讀過測試，兩邊一致。
- **讀寫靶場外**：程式沒有新的寫入。讀取只有已接受的連結（TQ14）。寫入的風險只在 skill（Q4）。
- **規格寫了沒做到、訊息說了不知道的事**：除第 4 項外沒有發現。VA1 用「if that line runs」留了條件，誤擋時也沒有說錯。
- **Windows job 不含這張票的測試檔**：可以接受。test plan 與 PR 都明說沒有驗證；`gate-hook-agree` 在 Windows 本來就整組略過，加進去也證明不了 V9、V10；CRLF 的行號已有案例。建議另列候選：把 `tests/challenge-analyze.test.ts` 加進那個 job。

## 結論

PR #143 改完下面幾項之後可以合併：**(1)** wxl-create 四份一次加上 Q2 與 Q4 的句子，同步 D25、V19、V22；**(2)** S1 固定第 2 項列出的句子；**(3)** 先 commit 新判準（回 `confirm` 之後建立任何東西就是違反），再重跑 V22 十次與 V21 一次，這次依序執行，不共用 5173 埠；**(4)** 更正 Q1 的規格正文、Q5c 的描述與第 8 階段的紀錄。產品程式不用改。
