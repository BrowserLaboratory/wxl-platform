> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

# Epic 0012 委員會：第十三次會議第二輪（討論後表決）與 TQ12

你是 wxl-platform 專案 epic 0012 設計委員會的委員。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0094 的 PR #141 最新 head（8f1a127，CI 十項全綠，含 Windows）。**只讀檔、不改檔、不執行會寫入的指令、不連網；只用讀檔工具、只讀目前資料夾底下的檔案（相對路徑）。**

第一輪四位委員（主席、opus、astra、sol；neon 缺席）各自回覆後，意見分歧。下面是彙整，請你讀過別人的理由與程式後，對每一項投最後一票。可以改票。

## 第一輪的票與發現

| 項 | 內容 | 第一輪 |
|---|---|---|
| V1 | K1：檔名含 `*`、`?`、`[` 且吻合已追蹤檔時，誤說「沒有忽略」 | 另開票：主席、opus、astra；在這張票修：sol（做不到逐字查詢就說「無法判斷」）。opus 實測：`check-ignore --no-index` 加 `git --literal-pathspecs ls-files` 各自可用，組合未驗；會多一種 git 呼叫，要改規格「最多兩次呼叫」 |
| V2 | K2：hook 放行 (a) 名叫 `dist` 的 submodule (b) 說明頁資料夾位置由一般檔案變連結 (c) `core.symlinks=false` 時 `src/` 裡的連結 | 接受：主席、opus（但文件要寫「由 Quality Gates 指名」，因為部署範本只跑 `pnpm build`）；在這張票修：astra、sol（用 index 的路徑與 mode 判斷；astra 指出 CI 的 build job 先 keygen 後 validate） |
| V3 | K3：hook 讀 index 以裸名啟動 git | 接受：主席、opus；另開票：astra、sol（範圍含整個 hook） |
| V4 | K4：`app`／`flag` 可指到 `src/` 外 | 四位都另開票。astra、sol：epic 結案前完成；opus：下一次 release 前完成（本專案已決定 epic 結案後才發布） |
| V5 | `scripts/challenge-lint-staged.ts:138-160`：磁碟上看不出的連結（`hiddenLinks`）在 `gitCheck` 格式化之後才接到訊息前面，合計可能超過十個路徑、排序與「and N more」沒有一起算（GI4） | astra（中）、sol（低）要求修；opus 沒有提 |
| V6 | 同檔 139-143：宣告資料夾是磁碟上看不出的連結時直接只印 `git` 就 `continue`，名稱不合法時少了 `name` 那一項 | sol（中）。注意第十二次決議條件 7 寫「`core.symlinks=false` 的情況至少要拒絕（訊息不要求指名連結）」 |
| V7 | `scripts/ask-git.ts` 的 `dotGit()`：`lstat` 失敗且不是 ENOENT（EIO、權限）歸為 `other`，之後可能印「這個 .git 不是可用的 repository，修復或移除它」，其實只知道看不到 | astra、sol（中）：改成說無法檢查、不給移除建議。opus 另指出：`.git` 資料夾只是權限不對時「remove it」會讓老師失去歷史（低） |
| V8 | 環境有 `GIT_DIR`／`GIT_WORK_TREE` 時，「不是這個靶場的 repository，可 `git init`」與損壞句可能怪錯對象 | opus（低）、astra（中，靜態推論）：環境有這些變數時只照印 git 原文 |
| V9 | `ask-git.ts` 原樣傳環境；`GIT_LITERAL_PATHSPECS`、`GIT_GLOB_PATHSPECS`、`GIT_NOGLOB_PATHSPECS`、`GIT_ICASE_PATHSPECS` 任一為 1 時 `check-ignore` 以 128 結束（opus 四個都實測），兩個 `create:*` 一律拒絕；`scripts/pre-commit.sh:102` 早就 unset 這四個 | opus（中）：在 `call` 的環境去掉這四個並加案例 |
| V10 | 預設十秒時限、SIGKILL、64 MiB 沒有測試守住（把 `timeout: timeLimit` 改掉不會變紅） | opus（中）、astra（低）：注入 `spawn` 斷言預設參數 |
| V11 | 上層 `platform/challenge`（或 `platform`）本身是連結時，L1（`challenge:verify`）可沿它讀宣告，沒有版面檢查 | sol（高，讀碼推論），其他人沒提 |
| V12 | `src/.fsignore` 是 FIFO 時 `scripts/challenge-validate.ts:161-168,197-213` 會 `readFileSync` 卡住 | sol（高，讀碼推論），其他人沒提 |
| V13 | 第 8 階段紀錄停在 `c3fd447`；`79e1eca`、`a077c41` 之後沒有重做真的 hook 操作 | astra、sol：補最終 head 的 hook 實際操作紀錄 |

## TQ12（新問題）

讀 `.proj.specs/0012-links-names-and-consent/review/T-0094-questions-4.md`。CI 的 git 是 2.56.1；根目錄 `.git` 是指到不存在位置的檔案時，2.56 說 `fatal: gitfile does not point to a valid repository: <path>`（2.54 說 `fatal: not a git repository: (null)`）。作者已先照 A 做（commit `a077c41`，`ask-git.ts` 的 `DAMAGED_FILE` 多認這一句）。選項：A 多認第三句；B 不看文字，`.git` 是檔案且結束碼 128 一律說修復句；C 不加、照印原文並改 N22、N43。

## 請交的回覆（台灣繁體中文，Markdown，精簡）

一張表，V1～V13 與 TQ12 各一列：**票**（V1～V3：接受／這張票修／另開票；V4：epic 0012 內完成／下個 epic；V5～V13：這張票修／另開票／不處理；TQ12：A／B／C）、**一句理由**、**證據**（檔案行號；推論請標明）。V11、V12 請讀程式確認是否成立再投票，不成立就寫明哪一行擋住了。

最後一句：照你的票，PR #141 合併前必須完成哪幾項。只輸出回覆本身。
