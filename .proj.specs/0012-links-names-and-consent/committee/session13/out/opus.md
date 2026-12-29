> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

# 委員 opus 的回覆（第十三次會議）

方法：讀檔與唯讀的 git 指令。副本是完整的 git worktree，`git show 79e1eca` 讀得到。標「實測」的是我在副本裡用 git 2.54.0（macOS）執行 `check-ignore`、`ls-files` 的結果；沒有跑測試。其他標「讀碼」或「推論」。

## K1～K4

### K1 檔名像樣式時會誤說「沒有忽略」
- **票**：接受為已知限制，另開票修（不擋合併）。
- **理由**：老師要在 `src/` 放一個名稱含 `*`、`?`、`[` 的檔案、它被忽略、又剛好吻合已追蹤的檔案，才會遇到。這時檢查會印「git ignores none of its files」並通過，發布的站台卻少了那個檔案。這是一句不實的通過，但很少見，三個指令也不會因此寫錯東西。`create:*` 問的檔名是固定的，不受影響。
- **另開票的範圍**：只有名稱含樣式字元時，改問 `check-ignore --no-index`（不看 index，所以不會被樣式吻合騙過），再用 `git --literal-pathspecs ls-files` 確認它是否已追蹤。兩者各自可用：`--no-index` 對 `scripts/x*.log` 正確回答被忽略；`--literal-pathspecs ls-files -- 'scripts/*'` 回 0 筆，沒有當成樣式（實測）。整個組合沒有做成程式驗過。它多一種 git 呼叫，要改規格「最多兩次呼叫」，所以不建議塞進這張票。
- **證據**：`scripts/ask-git.ts:190`、`:197`；`scripts/challenge-validate.ts:260`；固定現況的測試在 `tests/unit/scripts/ask-git.test.ts`「a name that reads as a pattern for a tracked file is taken for tracked」；`traceability.md` 的「Known limits」。

### K2 hook 仍會放行的三種情況
- **票**：三種都接受為已知限制。
- **理由**：(a)、(b) 要很特別的操作才會發生，而且建置會停下，不會發布錯的東西。(c) 在 Windows 比較可能遇到：老師的 hook 會通過，要到 push 或 PR 才由 CI 指名。磁碟上那個檔案只是一段路徑文字，hook 不會因此讀到靶場外。
- **(c) 的說法要精確**：指名連結的是 `quality-gates.yml`，它只在 PR 與 push 到 `main` 時跑。GitHub Pages 的部署範本只跑 `pnpm build`，不驗證。沒有啟用 Quality Gates 的靶場，部署時可能照樣把連結指到的內容打包（推論）。PR 描述請寫「由 Quality Gates 指名」，不要只寫「CI 會擋」。
- **證據**：`scripts/challenge-lint-staged.ts:59-76`（只認模式 120000）、`:138`；`traceability.md:455`；`.github/workflows/quality-gates.yml:3-11`、`:117`；`scripts/templates/deploy.yml.template:103`。

### K3 hook 讀 index 時以裸名啟動 `git`
- **票**：接受為已知限制。
- **理由**：hook 本來就由 git 啟動，`pre-commit.sh` 也全程用裸名 `git`，只保護其中兩次讀取擋不住什麼。能在靶場根目錄放 `git.exe` 的人，多半也能改 `scripts/`。老師平常不會遇到；Windows 會不會先找到根目錄的程式沒有實測。
- **附帶建議**：`findGit` 已經匯出，之後有票要動 `challenge-numbers.ts` 時可以一併沿用，不必為此專門開票。
- **證據**：`scripts/challenge-numbers.ts:62`、`:71`；`scripts/pre-commit.sh:118`、`:238`；`traceability.md:94`（R13）、`:395`（TB1）、`:399`（TB5）。

### K4 `app` 或 `flag` 可以指到 `src/` 以外
- **票**：另開票；不要只放進結案的安全分析。
- **理由**：老師拿到別人給的題目資料夾，`challenge.yaml` 寫 `app: ../../../../某個檔案.py`，驗證會說檔案存在；`pnpm dev` 或 `pnpm build` 會把那個檔案打包進公開的 `runtime.wasm`。金鑰必須隨 WASM 給瀏覽器，加密不構成保密（推論）。D7 已經擋下「用連結指到外面」，留著「用 `../` 指到外面」就是同一個洞的另一個入口。它是既有行為、有 N45 明文接受，所以不必擋這個 PR。
- **範圍**：`app` 與 `flag` 解析後必須在 `src/` 底下，絕對路徑也拒絕；由宣告驗證與 keygen 共用一條規則（keygen 不經過驗證，只改驗證不夠）；改寫 N45，並與 T-0096 認領的後半協調；先確認現有題目與下游靶場有沒有人這樣用。建議在下一次 release 之前完成。
- **對作者說法的補充**：`quality-gates.yml` 的權限只有 `contents: read`，它的 `test` job 是建置與檢查。真正會公開的是合併後的部署，以及老師自己本機的建置（推論）。
- **證據**：`scripts/challenge-keygen.ts:634-640`、`:660-666`（`resolve` 之後直接讀）；`.vitepress/challenge/config.ts:83`、`:96`（只檢查是字串）；`scripts/challenge-validate.ts:391-416`；`traceability.md` 的 N45。

## `79e1eca` 的審查

沒有發現需要退回的問題。S1（宣告資料夾先說是連結）、S2（併成同一項 `git`、連結在前）、S6（排序）與安全審查的 N1（先 `lstat` 再 `existsSync`）都照處置表做到，S1、S2 有斷言整句或順序的測試。刪掉的「a rev-parse that failed」案例在 GI4 層是重複的，真正的 `rev-parse` 失敗仍由 `ask-git.test.ts` 測。編號那個 FIFO 案例換成四種狀態，「有沒有讀」仍由宣告的筆數分辨得出來。

一個不擋合併的小問題：

- **低，`scripts/challenge-lint-staged.ts:155-163`（讀碼）**：`core.symlinks=false`，而主語系的說明頁資料夾在 index 是連結時，hook 除了正確指名連結，還會多印一行 `brief (<主語系>): … index.md not found`。驗證函式只看磁碟，把那個連結當成一般檔案。D7 規定這種說明頁「沒有自己的檢查」。commit 照樣被擋，只是老師會看到一句多餘的話。新測試用的是 `en`，沒有涵蓋主語系。

作者說這個 commit 只跑了受影響的測試檔。合併前應以 PR 最終 HEAD 的完整 CI（含 Windows job）為準。

## 安全邊界的實作

沒有高嚴重度的發現。結束方式的七個步驟、a～g 各列、兩次呼叫的參數、64 MiB 上限、SIGKILL、「Which git」與「Whose rule it is」，都和規格一致。`create:*` 在沒有 git 時，寫宣告、來源檔與說明頁也不會經過連結資料夾到外面，因為版面檢查（PL-E07）排在問 git 之前。

1. **中（少見），老師會被無故拒絕：環境變數 `GIT_LITERAL_PATHSPECS`、`GIT_GLOB_PATHSPECS`、`GIT_NOGLOB_PATHSPECS`、`GIT_ICASE_PATHSPECS`。** `scripts/ask-git.ts:166` 原樣傳下環境。四個變數任一個設為 1，`check-ignore` 就以 128 結束：`fatal: …: pathspec magic not supported by this command`（四個都實測）。結果是兩個 `create:*` 一律拒絕，每一題的 `challenge:validate` 都失敗。`pre-commit.sh:102` 早就為同樣的理由 `unset` 這四個變數，這裡漏了，所以 hook 會過、指令卻不會過。修法是在 `call` 的環境去掉這四個，加一個案例。規格現在寫「環境照傳」，要跟著補一句。
2. **低，訊息說了它不知道的事：DM 可能怪錯對象。** `ask-git.ts:234` 只看訊息開頭與根目錄的 `.git` 是不是檔案。靶場是 linked worktree 或 submodule（`.git` 是正常的檔案），而環境裡的 `GIT_DIR` 指到不存在的地方時，git 印 `fatal: not a git repository: '/nonexistent'`（在這個 worktree 實測，結束碼 128）。照程式會說「這個資料夾的 .git … repair or remove it」，叫老師移除一個好的 `.git`。環境有 `GIT_DIR` 時應改為照印 git 的原文。
3. **低，DM 的「remove it」本身有風險（推論）。** `.git` 資料夾只是權限不對（例如用 `sudo` 建立）時，git 很可能印同一句「not a git repository (or any…」，走 `ask-git.ts:233`。照著移除會失去全部的 commit 歷史。文字是先前決議定的，建議結案時改成先說檢查權限與修復。
4. **低，通過的句子範圍說得太大。** `challenge-validate.ts:260` 印「git ignores none of its files」，但 `app`、`flag` 指到 `src/` 外時根本沒有拿去問 git（`:197-199`），K1 的情況也會印這句。這與 ADR-0011「不宣稱自己不知道的事」有落差；前者隨 K4 的票消失。
5. **低，可能執行 repository 設定裡的程式（推論，未實測）。** partial clone 缺物件時，git 可能連線補抓，並使用 `.git/config` 指定的傳輸程式；這是安全審查的 N5。TB5 已寫明「其餘和任何 git 指令相同」，可以接受。便宜的加強是傳 `GIT_NO_LAZY_FETCH=1`，要先量它對 sparse checkout 的影響。
6. **中（測試），危險的 mutation 之一：預設的十秒時限失效。** 把 `ask-git.ts:168` 改成 `timeout: options.timeLimit`（指令不傳這個值，等於沒有時限）。我在現有測試裡找不到會變紅的：逾時的案例全部自己傳 `timeLimit`（`ask-git.test.ts:442`、`:443`、`:448`、`:495`），指令層的逾時文字是注入的答案。後果是 git 不回應時三個指令永遠停住。第 8 階段手動等過一次，但不會防止以後退步。補法：注入 `spawn`，斷言不傳選項時兩次呼叫都收到 `timeout: 10000`、`killSignal: 'SIGKILL'` 與 64 MiB。
7. **低（測試），危險的 mutation 之二：hook 或 L1 改用另一個不安全的問法。** 例如 `challenge-lint-staged.ts:200` 傳入一個用裸名啟動 `git`、也不關 `core.fsmonitor` 的函式。留下痕跡的假 `git` 只在 `ask-git-commands.test.ts` 出現，它只跑三個指令，所以我判斷不會有測試變紅（讀碼）。hook 本身就用裸名 `git`，增加的風險有限；L1（`challenge:verify`）值得補進同一個 `it.each`。
   - 對照，守得住的：拿掉 `-c core.fsmonitor=false`，或把其中一個指令改成裸名 `git`，`ask-git-commands.test.ts` 會變紅；把 SIGKILL 改成 SIGTERM，「one that ignores SIGTERM」會變紅；把「輸出超過上限」移到「被訊號結束」之後，1 MiB 上限的案例會變紅。

## 這個 PR 能不能合併

可以合併，前提是最終 HEAD 的完整 CI（含 Windows）是綠的；建議順手補第 1 項（去掉四個 `GIT_*_PATHSPECS`）與第 6 項（預設時限的測試），兩者都很小、不構成退回的理由，不在這張票做就要列進後續的票，K1 與 K4 各另開票。
