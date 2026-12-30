# 候選票：epic 0012

epic 結案時列給使用者挑選。前面幾項從 [`review/disposition-round-2.md`](review/disposition-round-2.md) 搬來，後面幾項來自委員會第十三次會議（[`committee/session13/decision-13.md`](committee/session13/decision-13.md)）與 T-0094 的審查。

## 第 3 階段留下的

- **create-wxl 找 git 的規則（Q11，三比二決定不在這個 epic 改）**。要一起處理的差異：Windows 上沒有磁碟代號或 UNC 的項目；選中的執行檔本身的實體路徑；不分大小寫找 `PATH` 只在 Windows 做。另外，`upgrade` 與 create-wxl 其他的 git 呼叫都沒有停用 `core.fsmonitor`。測試要用 Windows 的路徑語意，現有的測試注入平台之後仍用本機的路徑函式。**少數意見（astra、sol）**：這是已知的缺口，而且就在老師會對既有靶場執行的 `upgrade` 裡；註解只能解釋差異，不能保護老師。epic 結案時要列給使用者。
- keygen 打包編輯器與系統留下的檔案（R-8）。
- Windows 上以裸名啟動的程式（R-5）。

`app`、`flag` 指到 `src/` 之外（R-9）不再是候選：第十三次會議決定在這個 epic 內做，見 T-0099。

## 第十三次會議

- **檔名像樣式時誤說「沒有忽略」（V1）**。被忽略的檔案叫 `*.log`，剛好吻合已追蹤的 `app.log` 時，`check-ignore` 會說沒有忽略；目前是已知限制，有測試固定。做法：`check-ignore --no-index` 減去 `git --literal-pathspecs ls-files`。opus 實測這兩個指令各自的答案正確，組合沒有做成程式；要改「最多兩次呼叫」。
- **hook 與產生器以裸名啟動 git（V3）**。範圍是整個 hook 與產生器，和上面 create-wxl 那一項一起看。可以一併做：說明頁資料夾由一般檔案變成連結時 hook 認不出來，opus 指出只差 `--diff-filter=T` 那一行多一個 `':(glob)platform/*/challenge/*'`，實測不影響 0007 的 H24。
- **低嚴重度，只留紀錄**：問 git 時設 `GIT_NO_LAZY_FETCH`（推論）；L1 沒有納入「留下痕跡的假 git」案例；Windows 上三個指令的層級與 `realpathSync.native` 的大小寫別名沒有案例。

## 第十四次會議

- **小寫的 flag 過不了 L4**。閘門與 hook 都收 `flag{…}`、`Ctf{…}`，但 `scripts/challenge-verify-blind.ts` 的預設式子只收大寫，解出來也判失敗（實測）；wxl-create 給解題測試的式子也分大小寫，L3 會失敗（推論）。做法：兩處改用 `FLAG_VALUE_SHAPE`。
- **`src/` 裡有兩個指回自己的連結時，掃描停不下來**。一個連結 32 到 33 個檔案、十幾毫秒內結束；兩個連結超過 8 秒沒有結束（實測）。keygen 用同一個掃描，今天就是如此。T-0099 評估過，委員會第二十次決議（TQ20）留在候選。
- **`src/` 裡的一般附檔是 FIFO 時，內容分析會一直等**，hook 也是（安全審查 F2，讀碼）。只能用複製來的資料夾帶進來，git 帶不了；以前就是如此。N49–N51 只管 app、flag 與檢查會開的檔案，不含附檔。委員會第二十次決議（TQ20，四比一）留在候選；少數意見（sol）：會永久等待的附檔也該在 T-0099 管。

## 第十八次會議

- **L2 的成功測試預寫了產物，也只檢查指令的名稱**。把 keygen 的 slug 換成別題，或讓 `wasm-tools validate` 指向別的 WASM，測試可能照樣通過（sol，推論；既有測試的缺口）。
- **CI 的 Windows job 加上這張票可攜的測試**：`tests/challenge-analyze.test.ts` 與 L2 的測試。`gate-hook-agree` 與 `create-commit` 在 Windows 本來就整組略過。

## 第十五次會議

- **hook 沒有在 Windows 上驗證**（sol 的少數意見）。hook 是 bash，Windows 的老師用 Git Bash 執行；T-0095 加的檢查沒有一道在 Windows 跑過。至少要驗證基本的連結與 junction。

## 第二十三次會議

- **（高優先）hook 的清單檔開不了時沒有停下**（T-0100 的 TQ28）。macOS 的 bash 3.2 在 `set -e` 之下，`while … done < 檔案` 開不了檔會繼續往下走，共五處：`untracked-dirs`、`tree-files`、`deleted-all`、`to-copy`、`validate`。`validate` 不見時跳過驗證、回傳 0；`to-copy` 不見時沒有備份、換行停在 git 轉換過的樣子（都是實測）。要有人在執行中刪掉暫存資料夾裡的檔案才會發生；bash 5.2 會停。
  - **警告：不可以在迴圈後面接 `|| exit 1`**（opus 實測）。那會關掉迴圈裡的 `set -e`：備份的 `cp` 只寫出一個位元組就失敗時，hook 回傳 0、commit 可以成立，老師的檔案只剩那一個位元組，entry 已刪。要在迴圈之前用獨立的一行檢查，或讓迴圈裡每個指令各自處理。
  - 驗收：五個清單、兩種 bash，加上迴圈裡 `mkdir`、`cp`、`printf`、git 各自失敗。
  - 少數意見（sol）：該在 T-0100 處理，因為老師可能得到沒有經過驗證的 commit。
- **標了 `assume-unchanged` 的檔案，改過的內容會消失**（opus 實測，作者重測相同）。同時另有一個未暫存的變更時，hook 的 `git stash push` 讓那個檔案變回 `HEAD` 的內容，stash 與 `.git` 裡都找不到原本的，沒有訊息。這是 git 的行為，單獨用 `git stash push` 也一樣。

## T-0100 的審查

- **題目上層的資料夾是 submodule 時，hook 與 build 都不擋**（安全審查 C7，讀碼）。index 裡是 mode 160000，N50 只管符號連結。以前就是如此，低優先。
- **index 裡題目上層是連結時，hook 的 stash 會弄丟磁碟上那個資料夾裡被 git 忽略的檔案**（安全審查 C6 的另一半；委員會第二十五次會議，opus 實測）。只有新連結觸發的情形已在 T-0100 修好；同時有別的東西觸發 hook 時仍會丟，而且範圍不只是改到題目：`HEAD` 裡已經有這種連結時，只新增一頁說明頁也會丟。新舊兩版都會，不是 T-0100 造成，見 TB1。要在 push 之前就擋，得先決定訊息是 GI4 還是 PL-E07。

## T-0099 的安全審查

都在這張票之前就有，見 [`review/security-T-0099.md`](review/security-T-0099.md)。

keygen 沿著連結寫到靶場外（C1、C2）不是候選：第二十一次會議決定在這個 epic 內做，見 T-0101。

- **`.fsignore` 指名的 `app` 或 `flag` 改了，keygen 仍然 `[skip]`（C17，讀碼）**：判斷新舊時沒有算進去，但會打包。
- **`.fsignore` 的規則（C6，讀碼）**：很多個 `**` 或很長的空白會讓比對很慢；`[z-a]` 讓 keygen 丟出堆疊，而不是說明原因。
- **`create:challenge` 讀 `.archive/<slug>/index.md` 時會等 FIFO（C12，讀碼）**。
- **讀不了的 `flag` 或說明頁（mode 000）讓驗證以未處理的錯誤結束**（第二十一次會議，L2）。整棵樹驗證會停在那一題，後面的題目沒有結果（opus，推論）。
- **只跑 `docs:build` 時會等一個是 FIFO 的 `challenge.yaml`**（第二十一次會議，L3，三比一）。`pnpm build` 與 `pnpm dev` 先跑 keygen，會先停下。少數意見（sol）：在 epic 內另開票。

## 第二十二次會議（T-0101 的量測）

量測在 [`review/measure-T-0101.md`](review/measure-T-0101.md)。

- **`.vitepress/dist`、`.vitepress/.temp` 是連結時，建置會刪掉外面那個資料夾原有的內容**（實測）。`.gitignore` 的 `dist/` 不比對連結，所以普通的 `git add` 就能把它帶進 PR。防的是老師自己設連結的意外；能放這種連結的 PR 本來就能執行程式。TB1 已寫明不保護。
- **`challenge:verify --blind` 在 `tmp/wxl-verify/<slug>` 寫入並刪除**：`tmp` 或 `tmp/wxl-verify` 是連結時會動到外面（讀碼，沒有量）。
- **`challenge:retype --backend` 忽略自訂的 `app`**：宣告寫 `app: other.py` 時仍改 `src/app.py`，並把 `app` 換成 `app.py`（實測）。
- **`challenge:retype --backend` 在 keygen 失敗後重跑會說成功**：檔案已經改過，第二次不會再啟動 keygen，模組仍是舊的或不存在（實測）。
- **keygen 讀 `wasm-pack` 的輸出時會跟著連結，那個檔案是 FIFO 時會等**（安全審查 C1，讀碼）。
- **資料夾叫 `--force` 時，`challenge:retype --backend` 會讓 keygen 重做全部題目**（安全審查 C9，讀碼）：要用 `--` 分隔才打得出來；沒有寫到靶場外。
- **`challenge:retype` 的名稱和磁碟上只差大小寫時**（安全審查 M2；第二十四次會議 opus 實測）：在不分大小寫的檔案系統，例如 macOS 的預設，`challenge:retype DOOR-IS-OPEN --backend fastapi` 會改宣告，但 keygen 說找不到，結束碼 3。只差 NFC、NFD 時也一樣（推論）。
- **只記錄事實，不是這個 epic 要解的**：頁面能在建置時由 Node 執行程式，題目的說明頁用 `{{ }}` 的運算式，一般頁面也可以用 `<script setup>`；`challenge:validate` 全數通過（實測）。

## 第二十六次會議（T-0097 的量測）

- **`number: &a [*a]`（指回自己的 YAML）沒有像樣的訊息**：`challenge:validate` 以 `Converting circular structure to JSON` 的堆疊結束（實測）。`source_visible`、`source_files` 同理。要新的字樣。
- **keygen 沒有接住 `wasm-tools` 的 stderr**：直接印到終端機；經 `create:challenge` 時混在 keygen 的輸出裡轉印。內容是工具的說明與暫存路徑，不含題目的值（讀碼）。
- **題目資料夾名稱含反斜線時，hook 不驗證那一題**（實測，以前就是）：`challenge-lint-staged.ts` 的 `deriveSlugs` 把 `\` 當成 `/`。重現：把 `platform/challenge/a\b/` 加進 index 再 commit，印出 `⊘ a (removed)` 與 `✓ a`，沒有檢查 `a\b`。
- **`challenge:retype`、`challenge:verify`、`redirects:generate` 把打錯的旗標印成堆疊**（以前就是；第二十七次會議）。
- **已下架題目的 `number` 不是整數時沒有任何提示**（安全審查 C7）：例如 `number: !foo 12` 會解析成文字而不計入，之後可能重發 12，印在講義上的短連結就指到別題。以前 YAML 套件會印一行警告，T-0097 之後不印；`number: "12"` 則從來沒有。
- **hook 印不出 git 的訊息時（X25），那段訊息就丟了**（安全審查 C5）：可以保留暫存檔並印出位置，要新的字樣。
- **`difficulty: {toString: 1}` 這種宣告讓指令印堆疊結束**（安全審查 C10，讀碼，以前就是）。
- **兩個元件的警告可能在建置時印到終端機**：`HomeContent.vue`、`ChallengeList.vue` 在少了 `lists` 時印出頁面路徑，沒有跳脫（讀碼，沒有量）。
- **`fork-init.ts` 的 `stateOf` 印出的系統代碼沒有套 plain form**（第二十八次會議）：代碼由作業系統給，沒有實質風險，只是和其他地方不一致。
- **`fork:init` 不擋改過名的靶場帶 `--primary-locale`**（T-0098，第二十九次會議建議優先）：只有 README 與 skill 說不行。實測結束碼 0，會建立 `range.json`、重寫 `_redirects`，還會把 `.vitepress/config.mts` 裡寫死的 base 改回上游那一行。
- **`range.json` 是連結或壞掉時，`fork:init` 沒帶 `--site-name` 與 `--primary-locale` 就不提醒**（T-0098，實測，結束碼 0）。
- **【高優先，結案時列給使用者】B 模式沒說 GitHub Pages 專案站的 `SITE_ORIGIN` 要以 `/<repo>` 結尾**（T-0098 執行時看到，第三十二次會議核對過程式）：`shortLink.ts` 的註解與 `--host github-pages` 的推導都帶 `/<repo>`，skill 只在 `--origin` 寫「不能帶路徑」。C10 的 10 次裡，7 次叫老師填不帶路徑的網址，1 次說要帶，2 次沒說；照不帶的填，每一條複製出來的連結都少了 `/<repo>`（讀碼，沒有在網站上試）。這是這張票之前就有的缺口。可以考慮由 `fork:init` 在 B 模式直接印出該填的網址，不靠 agent 推。
- **在 `tests/` 固定 wxl-fork-init 的關鍵句**（T-0098）：現在由一次性的 `review/checks-T-0098.py` 檢查，之後有人改掉，CI 不會發現。
- **wxl-fork-init 沒寫 `fork:init` 沒有 A 編號的停下怎麼辦**（T-0098 文字審查 F7，讀碼）：參數錯誤、短連結模組載入失敗、B 模式寫到一半。`create:translation` 只留下空資料夾時（F13）也沒有寫。
- **OQ-024 的狀態寫法不合定義**（T-0098 核對時看到，低優先）：`OPEN-QUESTIONS.md` 開頭只定義 `open` 與 `resolved`，它寫的是 `closed (2026-12-11, epic 0010)`。改成 `resolved`，日期與 epic 移到說明。

## 發布說明要寫的（結案時帶走，不是候選票）

- **用舊樣板建立的 flask 題目，L2 會從通過變成失敗**（T-0096）。`app.py` 結尾還留著 `if __name__ == '__main__':` 與 `app.run(…)` 的題目，`challenge:verify` 與 commit 都會拒絕，並說明要拿掉哪一行。這種題目本來就跑不起來：Browser 面板是空的，頁面送不出請求。
- **hook 變寬鬆**（T-0096）：提到 `localhost` 的題目，以及 flag 用小寫或大小寫混合寫成 `flag{…}` 的題目，之後可以 commit。小寫的 flag 還過不了盲解（L4）。
- **`fork:init` 遇到連結會停下**（T-0095）：要讀寫的檔案、上層資料夾或暫存路徑是連結、讀不到或不是檔案時，以前會照樣執行，現在一次列出全部路徑、結束碼 1、什麼都不改。要先把檔案本身放回那裡再執行。
- **hook 遇到連結會擋下 commit**（T-0095）：這次 commit 要重建 `_redirects`，而它或上層的 `platform`、`platform/public` 是連結時停下。hook 失敗時可能在暫存資料夾留下備份並印出位置，不會自動清掉；README 寫了怎麼取回。
- **hook 找不到自己的 stash entry 時會停下**（T-0100）：以前 commit 照樣成立，還沒 stage 的變更從工作目錄消失，沒有訊息。現在印出去哪裡找，README 寫了步驟。檔案其實都還在時也可能看到，例如 `git commit -a` 執行到一半被中斷。hook 的 stash 主旨前面多了六個字元的識別碼。
- **題目上層的資料夾是連結時，hook 會擋下 commit**（T-0100）：`platform/challenge`、`platform/<語系代號>`、`platform/<語系代號>/challenge`。只暫存這種連結的 commit 以前會成立。靶場裡早就有這種連結時，每個觸發 hook 的 commit 都會停下，移除連結的除外；它的 build 本來就會失敗。
- **預覽的字樣變了**（T-0095）：`fork:init` 的預覽改成「會做什麼」的時態，並列出每個要建立、改寫、刪除的檔案。
- **`app`、`flag` 必須是題目自己 `src/` 裡的一般檔案，寫法和磁碟上相同**（T-0099）：指到 `src/` 外、用絕對路徑、經過連結、含反斜線、以 `/` 結尾（例如 `flag.txt/`）、以一個英文字母加 `:` 開頭（例如 `a:b.py`，在 macOS 與 Linux 上也是）、或大小寫和檔名不同時，驗證、commit 與 build 都會停下並說明要改什麼。完整清單在 `docs/reviews/test-plan-T-0099.md`「既有靶場會看到的改變」。
- **用過連結的題目要重建一次模組**（T-0099）：`pnpm challenge:keygen <slug> --force`。用 `mv` 或 `cp -p` 把檔案放回來時，keygen 會以為模組還是新的而略過。
- **keygen、`create:challenge` 與 `challenge:retype` 不再經過連結寫檔案**（T-0101）：要寫的檔案或上層資料夾是連結時停下、說明是哪一個，結束碼 1。刻意用連結把 `platform/public` 或 `.vitepress/wasm` 放到別處的靶場，要把檔案或資料夾本身放回來。`pnpm build` 的 `wasm-pack` 與 VitePress 仍會跟著連結走。
- **`challenge:retype` 只收題目資料夾的名稱**（T-0101）：結尾多一個 `/`（例如用 Tab 補出來的）也會被拒絕。
- **印到終端機的檔名、標題與宣告的值，怪字元寫成代碼**（T-0097）：控制字元、方向字元與看不見的格式字元印成 `\u202e` 這種樣子。中文、引號與一般 emoji 不變；英格蘭、蘇格蘭、威爾斯的旗幟會變成黑旗加代碼。
- **從別處轉送來的行前面有 `  | `**（T-0097）：YAML、git、keygen 失敗時的輸出，以及沒接住的錯誤。會解析這些輸出的腳本要跟著改；`challenge:verify --json` 沒有這個標記。
- **沒接住的錯誤只印堆疊**（T-0097）：不再印 `{ code, path }`、`[cause]` 與 Node 自己的原始碼框；結束碼不變。
- **YAML 套件的 `(node:…)` 警告不再出現；`create:challenge` 不再印 pnpm 的兩行**（T-0097）。
- **create-wxl 對更多種字元不印可複製的指令**（T-0097）：資料夾名稱或答案含看不見的格式字元時，改印說明。
- **`challenge:retype --backend` 說 keygen 失敗時**（T-0101 寫明，行為和以前一樣）：檔案已經改了；修好原因後執行 `pnpm challenge:keygen <slug>`，不要重跑 `challenge:retype`。
