> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

# 委員 opus 的回覆（第十三次會議第二輪）

標「實測」的是我在 scratchpad 的拋棄式複本裡跑的（macOS、git 2.54.0、Node 24；`node_modules` 借用使用者主 checkout 的那一份，只讀），副本沒有改動，複本已刪。其餘標「讀碼」或「推論」。改票的是 V2 與 V7。

| 項 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| V1 | **另開票** | `create:*` 問的檔名固定，不受影響；修法要多一種 git 呼叫、改「最多兩次」的規格。sol 要的「無法判斷」會讓名稱含 `[` 的正常檔案一律失敗，不如直接修好。 | 實測：已追蹤 `app.log`，未追蹤 `*.log`、`[a]pp.log`。現在三個都答沒有忽略；`check-ignore --no-index` 列出三個，`git --literal-pathspecs ls-files` 只列 `app.log`，相減剛好是正確答案。`scripts/ask-git.ts:192-199` |
| V2 | **這張票修，只修 (b)**；(a)、(c) 接受（改票） | (b) 沒做到第十二次決議條件 2（各語系樹下恰好一層的 staged 路徑，index 模式是連結就算這一題），而且只差一個 pathspec。(c) 要連結早已在 index 裡才會發生：`core.symlinks=false` 時新加的檔案是一般檔（推論）。(a) 沒有東西會發布錯。 | (b) 實測：`--diff-filter=T` 那一行加上 `':(glob)platform/*/challenge/*'` 就會列出該資料夾，不會列出 `index.md`，H24 不變；`scripts/pre-commit.sh:591`。(c) 實測 hook 放行。(a) 實測 hook 放行；**未初始化的 `dist` submodule 不會讓產生器以 NM5 停下**（結束碼 0），有 `challenge.yaml` 才會，但 `challenge:validate` 兩種都拒絕。`traceability.md:455` 的「The build stops at the first with NM5」要改準，(c) 要寫明由 Quality Gates 指名 |
| V3 | **接受** | hook 由 git 啟動，整支也用裸名；能在靶場放 `git.exe` 的人多半也能改 `scripts/`。 | `scripts/challenge-numbers.ts:61-72`；`traceability.md:399`（TB5 已寫明） |
| V4 | **epic 0012 內完成** | 專案決定 epic 結案後才發布，所以和我第一輪的「下一次 release 前」是同一件事。範圍請併入 V11、V12。 | `scripts/challenge-keygen.ts:634-666`；`traceability.md:467`（N45） |
| V5 | **這張票修** | 成立，嚴重度低。與 V6 用同一個改法：把 index 認出的連結當參數傳進 `validateChallenge`，和 `folderLinks` 合併後才格式化，hook 就不必自己接字串。 | 實測：一個隱藏連結加十二個被忽略的檔案，印出十一個路徑和「and 2 more」；GI4 要的是十個和「and 3 more」。`scripts/challenge-lint-staged.ts:155-161` |
| V6 | **這張票修** | 成立，低。同一個連結只因磁碟看不看得出來就少一項檢查；commit 照樣被擋，所以沒有違反條件 7，但違反條件 1 的「跑 `name` 與 `git`」。追溯矩陣 N33 的「nothing else is said」要一起改。 | 實測 `Bad_Name`：磁碟上是連結時印 `name` 與 `git` 兩項，看不出時只印 `git`。`scripts/challenge-lint-staged.ts:139-143` |
| V7 | **這張票修**（改票） | 原題的情況（`lstat` 失敗）在真實檔案上幾乎走不到；**真的會遇到的是 `.git` 資料夾沒有讀取權限**，現在會叫老師移除一個完好的 repository。改法：`.git` 不是檔案時，改說「檢查權限或修復」，不提移除；`lstat` 失敗時照印 git 的原文。`.git` 是檔案時維持原句。 | 實測：`.git` 設成 000，`askGit` 回「…is not a repository git can use; repair or remove it」；靶場根目錄設成 444 則在啟動 git 時就回 `EACCES`，到不了 `lstat`。`scripts/ask-git.ts:184-190`、`:232-237` |
| V8 | **這張票修**，只修損壞句 | 損壞句會怪錯對象，和 V7 改同一個函式，加一個條件即可：環境有 `GIT_DIR` 時不說損壞句。「不是這個靶場的」那一半我不支持改。 | 實測：好的 `.git` 檔案加 `GIT_DIR=/nonexistent`，得到修復句。用 git 的測試開關模擬不信任的擁有者：一般尋找時報 `dubious ownership`，設了 `GIT_DIR` 與 `GIT_WORK_TREE` 就不檢查擁有者，所以 astra 推論的 `foreign` 情況沒有重現。`scripts/ask-git.ts:236`、`:240` |
| V9 | **這張票修** | 指令一律拒絕，訊息又看不出原因；hook 早就處理過同一件事。在 `call` 的環境去掉四個變數，規格「環境照傳」補一句。 | 實測：四個變數各設為 1，`challenge:validate` 的 `git` 都失敗（`pathspec magic not supported by this command`）。`scripts/ask-git.ts:168`；`scripts/pre-commit.sh:102` |
| V10 | **這張票修** | 「git 不回應時十秒結束」是這張票的保證，現在拿掉也不會變紅。 | 實測：把 `timeout`、`maxBuffer` 都改成只看 `options`（指令不傳，等於沒有十秒時限與 64 MiB 上限），`ask-git.test.ts` 與 `ask-git-commands.test.ts` 仍是 108 過、1 略過。SIGKILL 已有案例守住（`ask-git.test.ts:448`），不必再補 |
| V11 | **另開票**（併入 V4 的票） | **部分成立**：宣告確實會沿連結被讀到，但有 git 時 L1 仍會失敗，只有找不到 git 時才通過。它不是新發現的缺口，N33 已列為已知限制；`challenge:validate` 有版面檢查，會擋下。 | 實測 `platform/challenge` 是連結：L1 有 git 時 `validate failed: git`（`beyond a symbolic link`），`PATH` 沒有 git 時 `pass`；`challenge:validate` 印 PL-E07、結束碼 1。`scripts/challenge-verify.ts:277-303`；`scripts/challenge-validate.ts:585`；`traceability.md:455` |
| V12 | **另開票**（併入 V4 的票，低） | **成立，但不是這張票造成的**：合併基準 `efd25c3` 也是 `existsSync` 後直接讀。git 不能收錄 FIFO，老師要自己在 `src/` 建一個才會遇到。`flag` 有同樣的問題，應該一條規則一起修：這幾個檔案必須是 `src/` 底下的一般檔案。 | 實測：`.fsignore` 是 FIFO 時，25 秒後由我中止；`flag.txt` 是 FIFO 時也卡住（12 秒中止）。`scripts/challenge-validate.ts:208`、`:416`、`:476`；`efd25c3` 的同檔 `:305-307` |
| V13 | **這張票修** | V2、V5、V6 還會再改 hook，所以等程式定案後，在最後的 HEAD 補一次真的 `git commit`；只補 hook 的列，不必重跑頁面。 | `review/stage-8-T-0094.md:3` 的 HEAD 是 `c3fd447` |
| TQ12 | **A** | 期望結果沒變，只是多認一種說法；git 再改說法時會照印原文、仍然拒絕，是安全的退路。B 會讓 V8 的誤怪範圍更大，也推翻 TQ4。C 讓老師看到的話隨 git 版本而變。 | `scripts/ask-git.ts:53`、`:236`；`T-0094-questions-4.md`（2.56 的說法是作者從 CI 得到的，我沒有 2.56 可以重現） |

**照我的票，PR #141 合併前必須完成：V2(b)、V5、V6、V7、V8（損壞句）、V9、V10，以及最後在新的 HEAD 上補 V13 並讓完整 CI（含 Windows）全綠；另外要先開好 V1 與 V4（含 V11、V12）兩張票，並把 `traceability.md` 對 V2(a)、V2(c) 的說法改準。**
