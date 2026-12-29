> 委員會第四次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-3.md`](../questions-3.md)。

# Epic 0012 委員會決議：第四次會議（Q10 與 R12～R16）

日期：2026-12-29。材料：spec 第 3 版的 commit `e465f55`、`questions-3.md`、`review/disposition.md`。委員與執行方式同前。一輪：五位各自作答，主席的票寫於讀到其他人之前。所有委員都只讀檔，沒有執行；標「推論」的 git 行為沒有人實測。

| 項 | 決議 | 票 | 修正，一併成為決議 |
|---|---|---|---|
| **Q10** `src/` 底下連到檔案的連結、懸空的連結、`src` 本身是連結 | **A：一律算失敗並指名**，與連結資料夾相同 | A 5：0 | **範圍（3：1）**：只擋 keygen 真的會用到的路徑上的連結；被內建排除規則或 `src/.fsignore` 排除的連結（例如 `src/venv`、`src/.venv`）不算失敗，與第二次會議 Q3「套用與 keygen 相同的排除規則」一致。`src` 本身、`app`、`flag`、`src/.fsignore` 是連結時一律失敗，不受排除規則影響（即使 `.fsignore` 把 `app` 或 `flag` 列進去）。支持：opus、neon、主席；astra 認為「一律」應不豁免；sol 沒有表示。懸空的連結分不出是不是資料夾，當成檔案比對。N38 補案例：被 `.fsignore` 排除的連結（通過）、`src/venv` 連到資料夾（通過）、`src/.fsignore` 是連結（失敗）、`.fsignore` 有列名的 `app` 或 `flag` 是連結（失敗）；N30 限定為一般檔案。**要寫進「不保護」**：這條規則保證的是檢查會失敗，不是檔案不會被打包——`pnpm dev` 與 `pnpm build` 直接跑 keygen，不經 `challenge:validate`（opus、sol）。題目的兩處不精確照更正：懸空連結不會被打包（被略過）；「連到同靶場已進版控的檔案其實能正常運作」在 Windows 關閉符號連結時不成立 |
| **R12** 在不在 git 工作目錄以 git 的回答為準；只有靶場根目錄有 `.git` 時「沒有 repository」才變成失敗 | **同意，加修正** | 根目錄 `.git` 的例外：保留 4（主席、opus、astra、neon），刪除 1（sol） | **委員會明確核准這個例外**：它是對第一次會議 D8(a) 字面的收緊（astra 指出）；理由是根目錄有 `.git` 的老師顯然打算用 git，之後 commit 也會失敗。sol 的少數意見：它會擋到 D8 要放行的「實際不在工作目錄」的情況，應刪除。修正：(1) 判斷 git 的訊息用「有一行以它開頭」，不是整個 stderr 的開頭，免得 git 先印警告或開了 trace 時被誤判成拒絕（opus）。(2) 檢查根目錄的 `.git` 用 `lstat`；`ENOENT` 以外的錯誤算失敗（neon）。(3) 根目錄的 `.git` 壞掉、而上層有正常的 repository 時，git 會往上找並用上層的規則回答（推論）；補一列寫明這種情況的結果，N22 補上前提（opus）。(4) `spec.en.md` 的概括說法與判定表對齊（astra）。(5) N20 與 N22／f 列對「上層的 `.git` 壞掉」結果相反：**主席裁定維持 f 列的拒絕**，N20 限定為「空的或壞掉的 `.git` 資料夾」（實測與普通非 repository 得到相同訊息的那一種），並更正處置文件的自審；壞掉的 `.git` 檔案要有獨立的案例（opus、astra、sol 都指出這個矛盾） |
| **R13** git 從靶場以外的絕對路徑啟動，不用 repository 設定的 file system monitor | **同意，加修正** | 5：0，都確認這是第一次會議沒談的新安全邊界、該在這個 epic 做 | 理由：這些指令是這個 epic 才開始啟動 git 的，風險與修法應同時交付；create-wxl 已有同樣做法。修正：(1) 範圍只限這個新的呼叫；既有的 `execFileSync('git', …)`（`scripts/generate-redirects.ts`、`.vitepress/primary-locale.ts`）不在這次改，TB5 寫明它們沒有這層保護。(2) 「Asking git」把規則寫出來，不只寫「和 create-wxl 相同」：環境變數名稱不分大小寫找 `PATH`，用平台的分隔符切開；略過空值、`.` 與相對路徑；Windows 上要求磁碟代號或 UNC 開頭（astra、neon；`\foo` 這種不算）；取實體路徑後，等於靶場根目錄或在它底下的略過；Windows 只認 `git.exe`；以絕對檔名、不經 shell 啟動；**選中的執行檔本身取實體路徑後也不得在靶場內**（sol）。(3) 帶引號的 PATH 項目列為已知限制：會被略過，結果是「找不到 git」而略過檢查並印提示，不是失敗（opus；neon 主張去引號，未採納）。(4) 靶場沒有 `create-wxl/`，所以 `scripts/` 要有自己的一份路徑解析；它與 create-wxl 那一份的規則若不同（上面第 2 點比現有的嚴），**要不要把 create-wxl 的也改成一樣，請作者附代價列入下一批問題**——那會動到 create-wxl 與發布。(5) N23 補案例：PATH 上有連到靶場內的資料夾、選中的執行檔是指回靶場的連結、Windows 上根目錄有 `git.exe`；Windows 的規則用注入平台的方式測；補停用 fsmonitor 的驗收 |
| **R14** 先前改過品牌名的靶場比照 B 模式 | **同意，加修正** | 同意 2（主席、astra）；要修改 3（opus、sol、neon） | (1) 問答表那一列拆開或改寫：A 模式遇到「使用者說先前改過名」時，不說「in B mode」也不說「goes on with the rebrand」；寫明只繼續使用者要求的其他 A 模式設定，或依其回答停下（sol、neon）。(2) 觸發條件只有使用者自己說出來，老師不知道這件事要緊就不會說：在 Q-cost 的清單加一句「用 `--rebrand` 改過名的靶場不能這樣改，請回答 `none`，照 README 做」（opus；主席採納，因為不多一題而老師決定前一定看到）。「比照 B 模式」指的是主語系操作的限制，不是把整次執行重新分類（astra） |
| **R15** agent 不去動忽略規則 | **同意，加修正** | 同意 2（主席、astra）；要修改 3（opus、sol、neon） | (1) **wxl-verify 也要寫**：被 git 忽略會讓 L1 失敗、進入自動修正，而訊息本身寫著「change the rule」；D24、V16 加上「git 檢查失敗時原樣轉給使用者，不提議改忽略規則、不改名、不用 `git add -f`」，並加一次執行驗證。(2) 寫明這是「agent 不主動改」；使用者看過訊息後明確要求改某一條規則時可以照做（opus）。(3) 驗證報告如實限定範圍：只跑過的情況才能說驗證過（astra） |
| **R16** 沒有任何指令接住的錯誤，以轉送文字的形式印出 | **同意，加修正** | 同意 1（主席）；要修改 4（opus、astra、sol、neon） | (1) 對象限縮為本 repository 的 Node 指令入口：排除網站建置（VitePress 自己印的屬於 VitePress）、bash hook，以及 create-wxl（它已有自己的句子 CW-E14；其中直接用 `JSON.stringify` 的備援路徑要照跳脫規則改）。(2) 除了未捕捉的例外，各指令最外層 catch 直接印出的錯誤也算（`challenge-validate`、`challenge-analyze`、`challenge-lint-staged`、`challenge-keygen`、`fork-init` 都有 `console.error(err)`）；X7、X18 與 E20 補上，結束碼不變。(3) 處理器只在直接執行時安裝，被 import 時不安裝（create-wxl 會載入 `fork-init.ts`）。(4) 印到 stderr；非 `Error` 的例外用 `String(err)`。(5) 已知限制：處理器安裝之前的錯誤（模組載入失敗、語法錯誤）仍由 Node 自己印。E20 逐入口驗收 |

## 委員指出的 spec 第 3 版問題（交給作者修正；原文在各委員回覆的「其他」一節，請逐項讀原文）

1. E8 說「每個出口」卻只列 X1–X21，漏了第 3 版新增的 X23、X24；改成 X1–X24，扣除 X20 與由 E20 驗的 X22（opus、astra、sol、neon 四位都指出）。
2. N20 與 N22／f 列對「上層的 `.git` 壞掉」結果相反（見 R12 的裁定）。
3. `spec.en.md` 寫「S1–S9」，矩陣有 S10（opus、neon）。
4. AC-8 仍承諾所有連結目標不變，與 D9、L17 不一致；改成「不跟隨連結；範圍外的目標不變」（astra）。
5. `spec.en.md` 仍寫「不含集合字元的訊息逐位元組不變」，但依第三次會議 R9，自成一行的轉送文字即使沒有那些字元也會多出 `  | `；補上這個例外（sol、neon）。
6. 「無可讀宣告時的來源檔集合」與 `validateChallenge` 提早 return、N5 矛盾（neon；全文見其回覆）。

## 主席的說明

- 六項都通過，全部附修正。Q10 的範圍與 R12 的例外各有一票不同意見，已照錄。
- R12 的例外與 R13 都超出第一次會議決議的字面：前者收緊了 D8，後者是新的安全邊界。委員會這次明確表決核准，不是由作者或主席自行補上。
- 委員對 git 行為的幾項說法是推論（根目錄 `.git` 壞掉時往上找、git 先印警告時的 stderr、Windows 關閉符號連結時的 checkout）。請作者在採用前實測並附輸出；實測與推論不符時回報。
