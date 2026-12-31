# 發布說明的材料：epic 0012

日期：2026-12-31，`main` 是 `ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c`。這是材料，不是發布說明：發布時由專案的 `/tw-emoji-release-note` 產生 CHANGELOG 與版號。內容從 `candidate-tickets.md` 原來的「發布說明要寫的」搬來，再從九張票、各份 test plan 的「既有靶場會看到的改變」補齊；標「補」的是這次補上的。

- 只涵蓋 T-0093～T-0101。4.0.0 之後還有 epic 0011 與 T-0092，發布說明要另外收。
- create-wxl 帶出去的部分，老師要等發布並執行 `pnpm range:upgrade`（或建立新靶場）之後才有。
- ⛔ 的多寡會影響版號判斷：第一類的每一項都是「以前成功、之後會停下」。

## 一、會擋下以前成功的操作

| # | 什麼會停下 | 老師要做什麼 | 票 |
|---|---|---|---|
| 1 | **還留著舊樣板最後兩行的 flask 題目**：`app.py` 裡有 `app.run(…)`（flask、fastapi 的 `uvicorn.run(…)` 也算），`challenge:verify` 與 commit 都拒絕 | 照訊息拿掉那一行；`if __name__ == '__main__':` 底下只有它時一起拿掉。這種題目在瀏覽器裡本來就是空白頁 | T-0096 |
| 2 | **名稱不能用的題目**：叫 `dist` 的題目，建立、檢查、短連結與 `pnpm build` 都拒絕；檔案會被 git 忽略的名稱（上游 `.gitignore` 裡的 `logs`、`coverage`、`temp` 等）建立時拒絕，既有的由 `challenge:validate` 與 hook 回報為失敗（補） | 照訊息改名：宣告資料夾、每個語系的說明頁資料夾、`tests/challenges/<slug>.spec.ts` 一起改，`number` 不要動。編號短連結照舊，帶舊名稱的連結會失效 | T-0094 |
| 3 | **`src/` 裡有連結，或有會被 git 忽略的附檔**：`challenge:validate`、L1 與 hook 算失敗並指名（補） | 把連結換成檔案本身；不該打包的寫進 `src/.fsignore` | T-0094 |
| 4 | **`app`、`flag` 不是題目自己 `src/` 裡的一般檔案**，或寫法和磁碟上不同：指到 `src/` 外、絕對路徑、經過連結、含反斜線、以 `/` 結尾（`flag.txt/`）、以一個英文字母加 `:` 開頭（`a:b.py`，在 macOS 與 Linux 上也是）、大小寫不同。驗證、commit 與建置都停下 | 照訊息改 `challenge.yaml` 或把檔案放回 `src/`。完整清單：`docs/reviews/test-plan-T-0099.md`「既有靶場會看到的改變」 | T-0099 |
| 5 | **用過連結的題目，模組可能是舊的**：檔案用 `mv` 或 `cp -p` 放回來時，keygen 會略過 | 跑一次 `pnpm challenge:keygen <slug> --force` | T-0099 |
| 6 | **`fork:init` 遇到連結、讀不到的檔案或不是檔案的東西**：一次列出全部路徑，結束碼 1，什麼都不改；預覽也一樣 | 把檔案本身放回那裡再執行 | T-0095 |
| 7 | **hook：`_redirects` 或它上層的 `platform`、`platform/public` 是連結**，而這次 commit 要重建它 | 把檔案或資料夾本身放回來。hook 失敗時可能在暫存資料夾留下備份並印出位置，不會自動清掉；README 寫了怎麼取回 | T-0095 |
| 8 | **hook：題目上層的資料夾是連結**（`platform/challenge`、`platform/<語系代號>`、`platform/<語系代號>/challenge`）。移除這種連結的 commit 除外 | 換回真的資料夾。這種靶場的建置本來就會失敗 | T-0100 |
| 9 | **hook 找不到自己的 stash entry**，而還沒 stage 的變更不全在工作目錄：以前 commit 照樣成立，變更無聲消失 | 照訊息與 README 的步驟找回。檔案其實都在時也可能看到，例如 `git commit -a` 中途被打斷 | T-0100 |
| 10 | **keygen、`create:challenge`、`challenge:retype` 要寫的檔案或上層是連結**：停下並指名，結束碼 1。刻意用連結把 `platform/public` 或 `.vitepress/wasm` 放到別處的靶場也算；`pnpm build`、`pnpm dev` 因此停在 keygen | 把資料夾本身放回來。`wasm-pack` 與 VitePress 自己仍會跟著連結走 | T-0101 |
| 11 | **`challenge:retype` 只收題目資料夾的名稱**：帶 `../`，或結尾多一個 `/`（用 Tab 補出來的）也拒絕 | 去掉多的字元 | T-0101 |
| 12 | **有 `.git`、但 git 不能用它時**，`create:challenge` 與 `create:translation` 停下；沒有 git 或不在 repository 裡時照常建立，只多一行提醒（補） | 照訊息修好 `.git` | T-0094 |

## 二、輸出改變

| # | 改變 | 老師要做什麼 | 票 |
|---|---|---|---|
| 1 | 檔名、標題與宣告的值裡的控制、方向與看不見的字元，印成 `\u202e` 這種樣子。中文、引號與一般 emoji 不變；英格蘭、蘇格蘭、威爾斯的旗幟變成黑旗加代碼 | 不用 | T-0097 |
| 2 | 從別處轉送來的行（YAML、git、keygen 失敗時的輸出、沒接住的錯誤）前面有 `  \| `。`challenge:verify --json` 沒有這個標記 | 有腳本在解析這些輸出時要跟著改 | T-0097 |
| 3 | 沒接住的錯誤只印堆疊，不再印 `{ code, path }`、`[cause]` 與原始碼框；結束碼不變 | 同上 | T-0097 |
| 4 | YAML 套件的 `(node:…)` 警告不再出現；`create:challenge` 不再印 pnpm 的兩行 | 不用 | T-0097 |
| 5 | create-wxl 遇到更多種看不見的字元時，不印可複製的指令，改印說明 | 自己輸入指令 | T-0097 |
| 6 | `fork:init` 的預覽改說「會做什麼」，並列出每個要建立、改寫、刪除的檔案；B 模式會列出略過的連結 | 不用 | T-0095 |
| 7 | hook 重建 `_redirects` 時不再說「你的版本」「不要手改」 | 不用 | T-0095 |
| 8 | hook 的 stash 主旨前面多了六個字元的識別碼 | 不用；要自己找 entry 時，hook 的訊息會印出含識別碼的完整主旨，以及它該有的第一個上一代 | T-0100、T-0102 |
| 9 | `challenge:analyze` 的 `Warnings:` 換成 `Problems:` 與 `Hints:`；清單、總大小與估計值不再算 `.fsignore` 排除的附檔，但一定算 `app`（補） | 有腳本在解析時要跟著改 | T-0096 |
| 10 | `challenge:retype --backend` 說 keygen 失敗時，檔案其實已經改了（行為和以前一樣，這次寫明） | 修好原因後執行 `pnpm challenge:keygen <slug>`，不要重跑 `challenge:retype` | T-0101 |
| 11 | 檔名含反斜線的附檔，在題目裡的路徑從 `/a/b.txt` 變成 `/a\b.txt`（補） | 少見；把檔案改名 | T-0099 |

## 三、新功能與變寬鬆

| # | 改變 | 老師要知道什麼 | 票 |
|---|---|---|---|
| 1 | **新建的 flask 題目可以直接在瀏覽器執行**，第一次 commit 也會過 | 舊題目要照第一類第 1 項改（補） | T-0096 |
| 2 | **提到 `localhost`、`127.0.0.1`、`0.0.0.0` 的題目可以 commit**，只多一行 `hint:` | SSRF 題目的黑名單不用再繞路 | T-0096 |
| 3 | **小寫或大小寫混合的 `flag{…}` 可以 commit** | 還過不了盲解（L4），`/wxl-create` 給解題測試的式子也只收大寫（候選票 3） | T-0096 |
| 4 | **靶場名稱與頁面可以用任何詞**，第一次 CI 不會因為上游的詞彙表變紅（補） | 不用 | T-0093 |
| 5 | **wxl-fork-init 單獨問換主語系的代價**，回答 `accept` 才繼續；替靶場改名時、或先前改過名的靶場，它不換主語系，請老師照 README（補） | 用 agent 換主語系時多一題 | T-0098 |
| 6 | wxl-verify、wxl-create 不會因為 `localhost` 或 git 的忽略規則自己改檔案；寫入路徑被擋時停下轉告（補） | 不用 | T-0096、T-0101 |

## 會改變這份材料的事

- 候選票 1（改過名的靶場）、2（commit 不弄丟檔案）、3（小寫的 flag）已決定排在發布之前（2026-12-31），做完要補進來：見 [`candidate-tickets.md`](candidate-tickets.md)。
- 「補」的各項取自票檔與 test plan，沒有在既有的靶場上逐一重做升級。
