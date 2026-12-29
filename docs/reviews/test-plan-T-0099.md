# T-0099 test plan（第 5 階段）

狀態：**定案（第 2 版）**，2026-12-29 由 master 依委員會第二十次決議核對（`b01eff0`）。由委員會定案（使用者 2026-12-29：「委員會核准即可」，OQ-041）。
決議：`committee/session20/decision-20.md`（TQ17–TQ24、字樣定稿、條件 1–12）。訊息全文只寫在規格的「Canonical strings」，下面用代號。
票：`.proj.tickets/0012-links-names-and-consent/T-0099-app-and-flag-stay-inside.md`；規格第 12 版；量測：`.proj.specs/0012-links-names-and-consent/review/measure-T-0099.md`；問題與訊息全文：`review/T-0099-questions.md`；反方檢查：`test-plan-T-0099-challenge.md`。

**標記**

- ★ **新規則**：規格沒有寫的規則，或解釋規格的一種讀法。
- ⛔ **會讓既有題目從通過變成被拒絕**。
- ✎ **改寫既有的測試**。這張票不刪除任何檔案，也不會讓指令刪除或改寫靶場裡的檔案。

V、A、L、K 列的夾具都在 `src/` 外放一個**真的存在、可以讀**的檔案，否則今天會因為「找不到」而紅，紅得不是理由。

**先紅後綠**：每一列先寫*斜體*那一例，看它失敗，再實作；其他案例用具名的 mutation 證明抓得到。

## 介面

- **一條規則，一個函式** `sourceRef(srcDir, key, ref, isDefault)`，放在 `scripts/challenge-utils.ts`：三個入口都已經引用它，也在 `preCommitRepo.ts` 的複製清單裡，不必改那個檔案。不放進 `.vitepress/challenge/config.ts`，因為判斷要看磁碟，而頁面也引用那個模組。
- `isDefault` 由呼叫端告知，因為 `declaration.ts` 不補預設值；它只換開頭與 AF7 的最後一句（G11）。
- 回答三種：檔案（帶磁碟上的名稱）、不在、拒絕（帶理由全文；是連結時另帶那個連結的路徑，給 `git` 那一項用）。順序照 G12：字串 AF1 → AF4 → AF3 → AF2；再由 `src` 往下逐層，用資料夾**實際列出的名稱**比對：完全相同、NFC 後相同而且唯一、只差大小寫而且唯一。`src` 這個名稱不是宣告的，直接用 `lstat` 問。**全程不開檔**。
- **「不在」是終局**：之後任何入口都不得再用宣告的寫法碰磁碟，連 `existsSync` 也不行。「不在」的字樣可以印宣告的寫法，但不能再拿它去問。
- **接受之後只用磁碟上的名稱**：開檔、去重、認出 app、交給 git，都用函式回傳的路徑。被拒絕的 `app`、`flag` 不交給 git，也不分析。含 NUL 的值是「不在」，不是 AF8。
- 「不在」的訊息與結束碼維持今天的樣子，包括 keygen 的 `[skip] … app file not found`、結束碼 0。
- 上層連結：把既有的 `linkedFolders` 往上多看 `platform`、`platform/challenge`、`platform/<L>`、`platform/<L>/challenge`，沿用 GI4 的字樣，不新增訊息，也不呼叫 `checkSourceLayout`。L1 與 hook 在驗證之前各自用 `isDeclarationLinked` 決定要不要看 `challenge.yaml`，所以它也要多看 `platform` 與 `platform/challenge`。只從靶場的根目錄往下看，不看根目錄本身與它的上層。
- 會被打開的檔案（`challenge.yaml`、`src/.fsignore`、說明頁）在讀取之前先問是不是一般檔案。`challenge.yaml` 與說明頁跟著連結問，因為後者是連結時照 0007 H24 仍然要讀。說明頁的判斷放在 `checkBrief` 裡，所以 `create:translation` 也不會等。
- `src/.fsignore` 是連結時：驗證不變（`git` 指名連結，不印 `.fsignore` 那一項）；分析與 keygen 用 `stat` 問，指到一般檔案照今天讀，指到 FIFO 或資料夾是 IR1，指到沒有東西等於沒有這個檔，問不了（例如 `ELOOP`）是 IR2。
- 分析與單跑 L2 遇到不是一般檔案的主語系說明頁，以 IR1 拒絕，不啟動 keygen；說明頁不在時照舊用 slug 當標題。

## 隔離

- `isolatedEnv` 與 `makeLab` 已把 `HOME`、`XDG_CONFIG_HOME`、`GIT_CONFIG_GLOBAL` 指到暫存資料夾，並關掉系統設定。直接呼叫的入口都注入 git 的答案或 `askGit(…, { env: lab.env })`；子行程用 `isolatedEnv`，另外拿掉 `NODE_OPTIONS`、`LC_*`、`LANG`、`WXL_*`、`GITHUB_*`。
- 需要權限的案例自己設 mode，並在 `finally` 還原；root 與 Windows 具名略過。
- **每個 FIFO 案例都在子行程裡跑，時限 10 秒，斷言結束碼不是 null 而且訊息是那一句**；只斷言「有結束」不夠。這包括 V3、A1、K1 列出的每一個 FIFO；行程內的測試一個都不放，因為卡住時 vitest 的時限攔不住同步讀取。FIFO 與連結不能建立時具名略過。
- 大小寫與 NFC／NFD 的案例先用探測檔判定檔案系統，兩種檔案系統各有明寫的期望，不依作業系統的名稱判斷。這些案例都在 `pnpm test` 裡，所以 CI 的 Linux job 會跑；第 8 階段前從那個 job 的紀錄確認沒有被略過。

## 測試

| # | 接縫 | 測試意圖 | 測試檔 | 列、AC | 邊界條件 | 標記 |
|---|---|---|---|---|---|---|
| R1 | `sourceRef`，只看字串 | 絕對路徑與走出 `src/` 的寫法被拒絕，理由是 AF1–AF4 全文；`app` 與 `flag` 各一次 | `tests/unit/scripts/source-ref.test.ts`（新） | N49；AC-24 | *`../../../x.py`*；`/x.py`；指到自己 `src/` 裡的絕對路徑；AF1：`C:/x.py`、`C:\x.py`、`C:foo`、`D:foo`、`//h/s/x.py`、`\\h\s\x.py`，每個系統相同；AF4：`\x.py`、`..\x.py`、`sub\app.py`；AF3：空字串、`.`、`sub/..`、`flag.txt/`、`sub/`、`../`；AF2：`..`、`../src/app.py`、`../src-old/app.py`、`sub/../../x.py`。**照樣接受**：`./app.py`、`sub/../app.py`、`sub//a.py`、`..foo.py`、`...`開頭的檔名。含 NUL：不在、不丟錯。值含 LF、U+001B 時照引號形式跳脫。Mutation：只用 `startsWith(srcDir)`；只看目前系統的絕對路徑；用 `includes('..')`、用 `startsWith('..')`；用 `win32.isAbsolute`（漏掉 `C:foo`，又把 `\x.py` 說成 AF1）；調換 AF1 與 AF4、AF3 與 AF2 的順序 | ★ ⛔ |
| R2 | `sourceRef`，看磁碟 | 路徑上任何一層是連結、或最後不是一般檔案時拒絕，理由是 AF5、AF6、AF8 全文，路徑是第一個連結或失敗的那一層；預設值時用 G11 的開頭 | 同上 | N49；AC-24 | *`app.py` 是指到外面的連結*；連結指到 `src/` 裡面；斷掉的連結；中間的資料夾是連結；`src` 本身是連結；最後是資料夾、FIFO；中間一層是檔案（不在）；`src` 不存在（不在）、`src` 是檔案。資料夾沒有權限（mode 000）、可以進入但不能列出（mode 311）時是 AF8 而不是「不在」。`flag` 沒寫時的 AF5、AF6、AF8；`app: sub` 指到正常的資料夾是 AF6。Mutation：`stat` 換掉 `lstat`；只看最後一層；從 `src` 的下一層才開始看 | ★ ⛔（連結在 `src/` 裡面時，keygen 今天會打包） |
| R3 | `sourceRef`，同一個檔的寫法 | 大小寫不同時是 AF7，磁碟上的路徑相對於 `src/`；NFC 與 NFD 不同時接受並回傳磁碟上的名稱；其他別名是「不在」 | 同上 | N49；AC-24；票的 Notes | *`App.py` 對 `app.py`*；資料夾 `SUB/a.py`；`flag` 沒寫而磁碟上是 `Flag.txt`：AF7 的預設值句子；大小寫不同的連結是 AF5、資料夾是 AF6，不是 AF7。分大小寫的檔案系統：`App.py` 與 `app.py` 並存、宣告寫中其中一個時接受那一個；宣告是 `APP.py` 時不猜，是「不在」。分得開 NFC 與 NFD 的檔案系統：兩個並存時取完全相同的。`STRASSE.py` 對 `straße.py`、`app.py::$DATA`、`app.py.`：不在。Mutation：不看資料夾清單、直接 `lstat`；回傳宣告的寫法；候選不只一個時取第一個 | ★ 三種都是；⛔ 大小寫、反斜線 |
| R4 | `scanSrcDirectory`、`scanSourceFiles` | 檔名裡的反斜線保留，不當成資料夾 | `tests/challenge-utils.test.ts` | 票的 Notes | *`a\b.txt` 與 `a/b.txt` 同時存在：兩個不同的路徑*；`.fsignore` 寫 `a/b.txt` 時只排除後者。Windows 具名略過 | ★ ✎ 「a backslash in a name is matched as keygen matches it」 |
| V1 | `challenge:validate` 的檢查 | `app`、`flag` 被拒絕時那一項失敗，訊息是規則的全文；不讀 flag，也不印 `flag-length`、`flag-shape` | `tests/challenge-validate.test.ts` | N49、N45；AC-24 | *`app` 與 `flag` 都在外面*；`app` 是資料夾；`flag` 是資料夾、空字串（今天丟錯）；是連結時 `app` 與 `git` 都失敗，`git` 的字樣不變；其他檢查照跑；不在時字樣不變；規則拒絕時 `git` 仍問其他檔案，不問被拒絕的那一個；**NFC 的宣告對 NFD 的磁碟：通過，交給 git 的只有磁碟那一個名稱**。Mutation：開檔、交給 git 改回宣告的寫法 | ★ 兩項都說；⛔；✎ 「N45: … the other checks run as today」、「one that cannot be looked at is asked about」（app 改成 AF8，不再交給 git） |
| V2 | `challenge:validate` 的指令 | 會打開的檔案是 FIFO 時指名並結束 | `tests/challenge-validate.test.ts`（指令夾具） | N51、N49；AC-24 | *`src/.fsignore`*；`app`、`flag`；`challenge.yaml`（單題與整棵樹各一次，後者會再讀編號）；說明頁；說明頁是指到 FIFO 的連結、指回自己的連結（IR2）（L1 的入口，因為指令先停在 PL-E07）；同樣的位置是資料夾：同一句，不丟錯；讀不了的 `.fsignore`（mode 000）維持今天的字樣。Mutation：拿掉 `readChallengeNumber` 的判斷；先讀再問 | ★ 資料夾用同一句 |
| V3 | L1 與驗證 | 上層資料夾是連結時指名它，後面的都不讀 | `tests/challenge-validate.test.ts`、`challenge-verify-L1.test.ts` | N50、N33；AC-24 | *`platform/challenge`，git 的答案是「找不到 git」*；`platform`；`platform/<L>`、`platform/<L>/challenge`（主語系與非主語系）；有 git；連結後面的 `challenge.yaml` 是 FIFO、有 FIFO 的說明頁：不等；連結後面沒有這一題：仍指名連結，不說 not found；兩層都是連結時只指名外層；保留名稱仍只有 `name`；**靶場的根目錄本身是連結、它的上一層也是：照樣通過**，連結由測試自己建立，不靠 `tmpdir()`；**最小的 L1 夾具沒有首頁，仍通過（不碰 PL-E10）**。Mutation：只看題目自己的資料夾；改呼叫 `checkSourceLayout`；一路往上看到檔案系統的根 | ⛔ 沒有 git 的靶場 |
| H1 | hook 的驗證程式與真的 `git commit` | 上層連結被擋並指名；`app`、`flag`、FIFO 的拒絕印規則全文 | `tests/challenge-lint-staged.test.ts`；真的 commit 放在 `tests/unit/scripts/source-ref-commands.test.ts`（新） | N50、N49、N51；AC-24 | *連結在 index 裡、整個改動都暫存*；連結早就在 HEAD；連結只在磁碟上（git 的 stash 先擋，斷言沒有新 commit、stash 清單不變）；`app` 在外面：`  - app: …`；`.fsignore` 是 FIFO；**上層是連結，後面有題目資料夾但沒有 `challenge.yaml`：指名連結，不說 `incomplete challenge`**（mutation：不改 `isDeclarationLinked`）。每次比對 HEAD、index 與工作樹 | ★ 只在磁碟上時維持 git 的話；⛔；✎ `tests/pre-commit-sh.test.ts` 的「challenge.yaml, and src itself, as links in the index」（TQ23） |
| A1 | 內容分析的驗證與 `challenge:analyze` | 同一條規則，在讀取之前拒絕；結束碼 1 | `tests/challenge-analyze.test.ts` | N49、N51、N45；AC-24 | *`src/` 外的 app 是 FIFO：結束碼 1、有訊息、不等*；`app` 是連結、資料夾；`flag` 在外面；`src/.fsignore` 是 FIFO、是資料夾；**`src/.fsignore` 是連結：指到一般檔案時照舊套用，指到 FIFO、資料夾時是 IR1**；`challenge.yaml` 是 FIFO；主語系說明頁是 FIFO：IR1、結束碼 1；直接呼叫 `analyzeChallenge` 時不讀被拒絕的 app。去重：NFD 的檔名只列一次、大小算一次，`./app.py` 照舊。Mutation：分析不查 `.fsignore`；用宣告的寫法去重、開檔 | ★ IR1 擴到資料夾與說明頁；⛔ `challenge:analyze` 對連結；✎ 「N45: an app outside src/ is not even opened」；「N45: an app that points outside src/」改名為 N49 |
| L1 | `challenge:verify --layers L2` | 不經過 L1 也拒絕，不執行 keygen | `tests/unit/scripts/challenge-verify-L2.test.ts`；FIFO 用子行程放在 `source-ref-commands` | N49、N51；AC-24 | *`app` 在外面：`analyze errors: ` 加規則全文，沒有啟動 keygen*；`.fsignore` 是 FIFO；`challenge.yaml` 是 FIFO；主語系的說明頁是 FIFO：都沒有啟動 keygen | ★ ⛔ |
| K1 | `challenge:keygen` 的指令 | 在讀取與 `[skip]` 之前拒絕，結束碼 1，什麼都沒寫 | `tests/unit/scripts/challenge-keygen.test.ts` | N49；AC-24 | *`app` 在外面：`[slug] ` 加規則全文；`runtime.wasm`、`challenge.yaml` 逐位元組不變*；**模組比輸入新時也拒絕**；加 `--force`；`flag` 在外面；`app` 是連結、FIFO；`app` 與 `flag` 都不對時兩行；`.fsignore` 是 FIFO，**沒有建過與模組較新各一次**（後者走判斷新舊的路徑）；**`.fsignore` 是連結：指到一般檔案照今天打包，指到 FIFO、資料夾是 IR1**；**第二題的 `challenge.yaml` 是 FIFO：第一題有做完，第三題不動**（`main` 為了舊欄位先讀全部宣告的那個迴圈要略過它，輪到它才拒絕；原型沒有做這一項）；不在時仍是 `[skip]`、結束碼 0；`./app.py` 與 NFD 的檔名：payload 只有一份 app。Mutation：判斷移到 `[skip]` 之後；只印不結束；開檔改回宣告的寫法；在讀全部宣告的迴圈就停下 | ★ 停下整次執行；⛔ |
| U1 | 三個入口 | 同一個宣告，三個入口的理由逐字相同 | `source-ref-commands` | N49；AC-24 | *`app` 在外面*；連結；大小寫；FIFO；`flag` 沒寫而 `flag.txt` 是連結。各入口的前綴之後逐字比對。**`STRASSE.py` 對 `straße.py`：三個入口都是今天的「找不到檔案」，`runtime.wasm` 與 `challenge.yaml` 逐位元組不變**；先用探測檔判定，兩種檔案系統的期望相同，但只有把兩者當同一個檔的那一種抓得到「不在」之後又問一次磁碟的寫法 | ⛔ |
| P1 | CI 的 Windows job | `source-ref.test.ts` 在 Windows 上也跑 | `.github/workflows/quality-gates.yml` | N49 | 磁碟代號、UNC、`::$DATA`、結尾的點、8.3 短檔名（系統沒有產生時具名略過）。連結與 FIFO 不能建立時具名略過。**只證明規則本身**，不寫成分析、keygen 或 hook 已在 Windows 驗證 | ★ 多跑一個檔案 |

這些列 = N45（改寫）、N49、N50、N51 與 AC-24 的全部，加上票的 Notes 交過來的項目。

## 既有靶場會看到的改變

1. ⛔ `app` 或 `flag` 指到 `src/` 外、是絕對路徑，或繞出去再回來的題目：驗證、commit、建置都會失敗。
2. ⛔ `app` 或 `flag` 經過連結的題目：`pnpm build`、`pnpm dev` 今天可以，之後會停下。`challenge:validate` 與 hook 今天就拒絕。
3. ⛔ 宣告與磁碟的大小寫不同的題目（`flag` 沒寫而磁碟上是 `Flag.txt` 也算）：在 macOS 與 Windows 今天可以，之後會停下。在 Linux 上今天就找不到檔案。
4. ⛔ `app` 或 `flag` 含反斜線的題目：Windows 上寫 `sub\app.py` 今天可以，之後要改成 `/`。以一個英文字母加 `:` 開頭的名稱也拒絕，在 macOS 與 Linux 上它可以是檔名。
5. ⛔ 沒有 git、而且上層資料夾是連結的靶場：L1 今天通過。`pnpm build` 與 `challenge:validate` 今天就以 PL-E07 停下。
6. ⛔ `src` 或 `app`、`flag` 上層的資料夾可以進入但不能列出（mode 311）的題目：今天通過，之後是 AF8。
7. ⛔ `app`、`flag` 以 `/` 結尾（例如 `flag: flag.txt/`）的題目：驗證今天會去掉結尾的 `/` 而通過，之後是 AF3。
8. ⛔ `.fsignore` 或主語系說明頁是資料夾、是指到資料夾或指回自己的連結：`challenge:analyze` 今天略過它，之後會拒絕。keygen 對 `.fsignore` 指回自己的連結今天當成沒有，之後也拒絕。
9. 檔名含反斜線的附檔，在題目裡的路徑從 `/a/b.txt` 變成 `/a\b.txt`。
10. 一般的題目：輸出與 payload 的內容不變。

## 發布說明要寫的事項

- 上面標 ⛔ 的項目，與各自的改法。
- 以一個英文字母加 `:` 開頭的 `app`、`flag`（例如 `a:b.py`）在 macOS 與 Linux 上也會被拒絕，請把檔案改名。
- **用過連結的題目，請跑一次 `pnpm challenge:keygen <slug> --force`。** 把檔案本身用 `mv` 或 `cp -p` 放回來時，修改時間早於模組，keygen 會印 `[skip]`，留著舊的、含外部內容的模組（實測）。這張票不改判斷新舊的方式。

## 不由測試涵蓋

- 舊模組不重建（上一節）。
- 已經被追蹤的檔案（`app`、`flag`、`challenge.yaml`）在磁碟上變成 FIFO 時，擋下 commit 的是 hook 裡的 `git stash`，印的是 git 的話；沒有新 commit，也不會等（第 8 階段實測）。
- 沿著連結**寫出去**的檔案（keygen、`challenge:retype`）：T-0101。
- 上層連結的三個邊界（TQ21）：連結只在磁碟上時，擋下 commit 的是 git 的 stash；**只暫存一個新的上層連結的 commit 會成功**，由 T-0100 處理，`challenge:validate` 與 build 會以 PL-E07 停下；`core.symlinks` 是 false 時說的是 `challenge.yaml not found`。
- 讀不了的 `flag` 或說明頁；只跑 `docs:build` 時的 FIFO（第二十一次會議 L2、L3，列候選）。
- 其他：檢查與讀取之間被換掉、硬連結（ADR-0011 已排除）；`src/` 的一般附檔是連結或 FIFO；兩個指回自己的連結；只跑 `docs:build`、不經過 keygen 時，頁面自己讀的 `challenge.yaml` 是 FIFO；讀不了的 `flag`（mode 000）在驗證時仍是未處理的錯誤，今天就是如此。

## 第 8 階段

照票的「Stage 8」，在拋棄式 clone 上：`challenge:validate`、`challenge:verify`（含 `--layers L2`）、`challenge:analyze`、`challenge:keygen`、`pnpm build` 與真的 `git commit` 各跑 N49–N51，每個 FIFO 案例時限 20 秒。另外建置一次一般的網站，開一題的 Browser 面板，看面板的內容，並和改動之前的同一題對照。

## 順序

R1 → R2 → R3 → R4 → A1 → V1 → V2 → V3 → H1 → L1 → K1 → U1 → P1 → 文件。每一組一個以上的 commit。規格的修訂（第 12 版）已隨這一版寫好，自審在 `review/disposition-revision-12.md`。T-0095 已落地（`9e012dc`），T-0100 的票檔已補；`tests/pre-commit-sh.test.ts` 的那一例在階段 2 改。README 的「相對於該題 src/ 的路徑」仍然正確，不改。
