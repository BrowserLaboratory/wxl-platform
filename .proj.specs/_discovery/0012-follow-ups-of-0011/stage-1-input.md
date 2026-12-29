# Epic 0012 第 1 階段的輸入：epic 0011 的五張後續票

日期：2026-12-28（G3 是 2026-12-29 加的，它的實測指令在 T-0092 的 Comments）。行號以 `340ca8c131e033207194689fd15143c5dd975c8d` 為準。

這份是給 `/grill-with-docs` 的材料，**不是 spec，也不是已經建好的票**。設計選擇都列成問題，沒有替使用者決定。下面的分法（一張維護票，五張進 epic 0012）已定案：使用者 2026-12-28 直接在開票的 session 回答：問「六張票要照這個分法建檔嗎？」，答「照建議分」。**其他問題都還沒有回答。**票的草案用中文寫，方便使用者看；第 4 階段建檔時正文照規定用英文。

- `T-00NN:行` 指 `.proj.tickets/0011-choosing-the-primary-locale/` 裡那張票；C-nn 是 [`candidate-tickets.md`](../../0011-choosing-the-primary-locale/candidate-tickets.md) 的編號；V-n 是 [`chain-analysis.md`](../../0011-choosing-the-primary-locale/review/chain-analysis.md) 的實測；其餘檔名在 0011 的 `review/`。
- 標「**這次實測**」的，是寫這份文件時在拋棄式 clone 跑的（macOS），指令在最後一節，輸出在 [`reproductions.md`](reproductions.md)。

## 為什麼需要一個 epic

使用者 2026-12-28 決定開六張票，前四張排在下一次發布之前（master session 轉述，原句「都照建議」）。epic 0011 已經宣告完成，這六張不能再算它的一部分。

| 以前的做法 | 例子 | 這次能不能用 |
|---|---|---|
| 掛在同一個 epic，用 spec 勘誤補上 | T-0090（4.10 版）、T-0091（4.11 版） | 不能。那時 0011 還沒完成 |
| 維護票，要求寫在票裡的 maintenance plan | T-0028（只有文件與測試）、T-0064（修正 0005 的一處敘述） | 不需要新規則的票可以 |
| 維護票先做，發現要改規則就併進新的 epic | T-0068 併進 0009 | 說明了界線在哪裡 |

[ADR-0004](../../../docs/adr/0004-adopt-harness-agile-in-a-running-product.md) 說之後的每張票背後都有 spec。所以我用「有沒有新的規則」來分：

| 票 | 改到的規則 | 建檔方式 |
|---|---|---|
| (1) 靶場的第一次 CI | 沒有，只改測試 | **甲**：維護票 `T-0092` |
| (2) 拒絕名叫 `dist` 的題目 | 題目名稱的規則（0007 的 slug grammar） | **乙** |
| (3) 不跟著連結走 | 0004 的 `fork:init` 契約、0010 的 hook、0011 的 D24 | **乙** |
| (4) wxl-fork-init 的同意 | 0011 的 K5 | **乙** |
| (5) 終端機輸出跳脫 | 0010 的 D140，以及多句標準字串 | **乙** |
| (6) wxl-verify 和 hook 一致 | L2 的定義：警告算不算通過 | **乙** |

**代價**：

| 做法 | 好處 | 代價 |
|---|---|---|
| **這裡建議的：(1) 維護票，其餘進 0012** | (3) 會改覆寫檔案的程式、(4) 會改刪除前的同意，都經過對抗式審查；OQ-040 要求「下一份 spec」寫的那一句也有地方放 | 第 1～4 階段要先做完，前四張裡有三張要等；下一次發布跟著等 |
| 六張都建成維護票 | 馬上可以開工 | 五張各自改已經凍結的 spec，沒有第 3 階段；0011 的回顧說過，同一個洞分三次補就是這樣來的 |
| 六張都進 0012 | 只有一個地方 | (1) 沒有規則要審，卻得陪著等；它擋過兩個不相干的 PR |

如果想早點發布，可以把 0012 只收 (2)(3)(4)，(5)(6) 留給之後。見問題 G1。

## 範圍

**做完之後**：老師不會做出「檢查全過、學生打開卻是 404」的題目；`fork:init` 與 commit 不會碰到靶場以外的檔案；用 agent 換主語系時，寫入與刪除之前一定先問；檢查說通過的題目，commit 時不會被擋。

**不做**：0010 其他的候選票（CT-14 的相依套件警告與 CT-01 的介面語言比這裡多數項目嚴重，另外排）；檢查與寫入之間的時間差、hard link（D24 已寫明不涵蓋）；日文語系。

**0012 的 spec 一定要寫的一句**（OQ-040，使用者已決定）：每一個內容會進到終端機的邊界，在「不保護」裡寫「Text that a tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste.」

## 順序

| 先後 | 票 | `blocked_by` | 為什麼 |
|---|---|---|---|
| 1 | F2 `dist` | 無 | (4) 的 skill 裡寫著同一條名稱規則 |
| 2 | F3 連結 | F2 | 兩張都可能改 `scripts/generate-redirects.ts` |
| 3 | F4 同意 | F2、F3 | skill 會描述 `fork:init` 的輸出，C-08 會改那份輸出 |
| 4 | F5 跳脫 | F2、F3 | 要改 `generate-redirects.ts`、`fork-init.ts` 印出的每一句 |
| 5 | F6 一致 | F2、F5 | 和 F2 都改 `create-challenge.ts`；多印出來的警告要用 F5 的跳脫 |

F4 和 F5 不改同一個檔案，可以同時做。票號在第 4 階段才分配，從當時全專案最大的號碼往下（現在是 `T-0093`）。

| 檔案 | F2 | F3 | F4 | F5 | F6 |
|---|---|---|---|---|---|
| `.vitepress/challenge/shortLink.ts` | 可能 | | | | |
| `scripts/create-challenge.ts` | 改 | | | | 改（樣板） |
| `scripts/challenge-validate.ts` | 可能 | | | 改 | |
| `scripts/generate-redirects.ts` | 可能 | 可能 | | 改 | |
| `scripts/pre-commit.sh` | | 改 | | 可能 | |
| `scripts/fork-init.ts` | | 改 | | 改 | |
| `scripts/challenge-numbers.ts`、`.vitepress/layout-error.ts`、`create-wxl/src/text.mjs` | | | | 改 | |
| `scripts/create-translation.ts` | | | | 改 | |
| `scripts/challenge-verify.ts` | | | | | 改 |
| wxl-fork-init 的兩份 `SKILL.md` | | | 改 | | |
| wxl-verify 的兩份 `SKILL.md` | | | | | 改 |

create-wxl 的套件裡有產生器與它匯入的模組的副本。F2、F3、F5 只要改到那些檔案，副本與雜湊會跟著變，老師要等下一次發布才拿得到。

**RP0**（`docs/agents/release.md`）：F2、F3、F5、F6 會改 `scripts/` 或 `tests/`，適用。F4 只改 skill 時不適用；連同測試一起改就適用。

## 整體的問題

| # | 問題 | 選項與代價 | 建議 |
|---|---|---|---|
| G0 | 要不要照上面的分法？ | **A** `T-0092` 當維護票，其餘五張進 0012。**B** 六張都當維護票。**C** 六張都進 0012。代價見「為什麼需要一個 epic」的第三張表 | **A**。**使用者選 A（2026-12-28）** |
| G1 | 0012 收幾張？ | **A** 五張：第 3 階段要審的多，發布等得久；也可以在前四張落地後就發布。**B** 只收 F2～F4，F5、F6 之後另開：比較快，但 OQ-040 那一句的主要對象是 F5 | **A**，並在 F4 落地後就可以發布 |
| G2 | 這幾張票會動到 `challenge:validate`，要不要順便回答 OQ-034（說明頁裡不小心寫進 flag，沒有檢查會擋）？ | **A** 在 F5 一起做：多一條規則、多一次審查。**B** 維持 open | **B**。它是新功能，不是這次的缺口 |
| G3 | 老師在靶場裡寫的中文，算不算「專案的文字」？詞彙表的測試（`tests/unit/site/glossary.test.ts`，`does not declare itself new while already in use`）規定：標為新造詞的 13 個詞，不可以出現在專案的中文文字裡。網站名稱會寫進首頁，題目說明與文章也都在檢查範圍，所以兩種情況都會讓靶場的 CI 紅 1 個測試（1 失敗、336 通過），2026-12-29 都實測過：`--site-name '委託書挑戰賽'`；以及在題目說明加一句「每一次嘗試都會留下紀錄。」。測試的訊息是「Remove the declaration.」，等於叫老師去改上游的 `GLOSSARY.md`。來源：T-0092 的「同類寫法的掃描」第 4 項；使用者 2026-12-29 決定移到這裡（master 轉述） | **A** 測試排除網站名稱出現的位置：老師取什麼名字都不會紅；代價是要維護那些位置，而且題目說明和文章仍會紅。**B** `fork:init` 拒絕或提醒相撞的名稱：老師建立時就知道；代價是多一條規則、限制取名，網站名稱多半在 `npm create wxl` 裡填，所以要改到套件的副本、等發布才生效，也會和 F3、F5 改同一個檔；題目說明和文章仍會紅。**C** 不處理：不用改；代價是老師照錯誤訊息去改 `GLOSSARY.md`，以後升級可能衝突。**D** 這個方向的檢查只在上游執行（用既有的 `upstreamOnlySkipReason`，靶場已有 80 個案例這樣略過）：網站名稱、題目說明、文章都不會再紅；代價是靶場不再檢查這一項，自己維護詞彙表的老師會少一道提醒 | 尚未提出。只有 **D** 同時解決兩種情況；沒有試做 |

---

## F2：拒絕名叫 `dist` 的題目

**出處**：C-03；`T-0086:469`、`:503`；`stage8-T-0086.md:65-75`；`T-0090:423`；`.gitignore:9`。鏈 X1、CB-5。

**Context**：建立、檢查、短連結都成功，網站卻沒有這一頁。VitePress 這邊會略過叫 `dist` 的資料夾（`.vitepress/source-layout.ts:17`、`.vitepress/pageList.ts:7`），`.gitignore` 也忽略它。版面檢查跟著略過，所以 `create:translation` 可以經由那裡的連結讀到靶場外的檔案（V-4）。

**新發現（這次實測）**：不只 `dist`。下面 11 個名稱也合乎規則，`create:challenge` 不會攔，但 git 會忽略它們的資料夾：

`audit-runs`、`coverage`、`graphify-out`、`logs`、`pkg`、`playwright-report`、`pyodide-cache`、`target`、`temp`、`test-results`、`tmp`

`coverage` 與 `logs` 跑過：建立與檢查都成功，`git add -A` 之後只有 `_redirects` 被加進來，題目本身沒有，hook 也通過。其餘 9 個只用 `git check-ignore` 確認。這些題目在老師的電腦上應該看得到、推上去之後就不見（推論：網站只略過 `dist`；沒有實際建置）。

**老師會看到什麼**：取這種名稱時，當場被告知不能用，以及原因。**學生**：不會再拿到打開是 404 的短連結。

**Deliverable**：做不出「檢查全過卻不會出現在網站上」的題目。

**驗收條件草稿**：
- `create:challenge --name dist` 以錯誤結束，沒有寫入任何檔案，訊息說出原因。
- 已經有 `dist` 題目的靶場，照 F2-2 的決定得到明確的訊息。
- 被 git 忽略的名稱，照 F2-1 的決定處理。
- `create:translation --name dist` 拒絕；V-4 的步驟不再把靶場外的文字寫進靶場。
- 上游現有的四道題目不受影響。

**要先決定的**：

| # | 問題 | 選項與代價 | 建議 |
|---|---|---|---|
| F2-1 | 擋哪些名稱？ | **A** 只有 `dist`：最小，其他 11 個仍會靜靜漏掉。**B** 寫死 12 個：簡單，但 `.gitignore` 改了就對不上。**C** `dist` 用規則擋，其他由建立時問 git（`git check-ignore`）：老師自己加的忽略規則也抓得到；要處理沒有 git 的情況。**D** 改 `.gitignore`，讓題目資料夾不受那些規則影響：不用擋，但 `dist` 仍要擋，而且老師已有的靶場要升級才拿得到 | **C** |
| F2-2 | 已經存在的 `dist` 題目怎麼辦？ | **A** 只在建立時擋：舊的照樣 404。**B** 檢查、產生短連結、建置也擋：原本能建置的靶場會停下，但那一題本來就是壞的 | **B**，訊息說明怎麼改名 |
| F2-3 | 名稱規則寫在哪裡？ | **A** 改共用的 `SLUG_GRAMMAR`：一處生效，但瀏覽器、產生器與 create-wxl 的副本都跟著變。**B** 另加一個檢查函式：規則不變，要記得每個入口都呼叫 | 由 spec 作者量過影響再定 |

**第 8 階段**（ADR-0010 的「指令」）：在拋棄式 clone 執行真的 `pnpm` 指令；另外建置一次，用瀏覽器確認正常題目的頁面還在。

---

## F3：`fork:init` 與 hook 都不跟著連結走

**出處**：C-04、C-08、C-09、C-10。(1)(3) `T-0088:563`、`:576`，`security-T-0088.md:20`；(2) 0011 的 `traceability.md:85`，`scripts/pre-commit.sh:608`；C-08 `T-0091:340`，`security-T-0091.md:15`、`:43`；C-09 `T-0088:564`、`:576`，`security-T-0088.md:22`；C-10 `T-0088:567`、`:578`。鏈 X2、X3。規則是 [ADR-0011](../../../docs/adr/0011-cannot-tell-means-refuse.md)。

**Context**：

| 情況 | 現在會發生什麼 | 確認到什麼程度 |
|---|---|---|
| 首頁是連到靶場外的連結，跑 `fork:init --site-name` | 外部檔案的內容變成靶場裡的一般檔案，之後會被發布 | V-3 |
| `_redirects` 是連結，commit 題目 | hook 覆寫連結指到的檔案，可能是老師電腦上的任何檔案；目標不存在時 commit 失敗 | V-1、V-2、V-6 |
| 首頁是 FIFO | 指令卡住 | 0011 的票檔記錄，這次沒有重跑 |
| **`package.json`、`README.md`、`.vitepress/config.mts` 是連結** | 和首頁一樣：指令成功，連結變成一般檔案，帶著外部的內容 | **這次實測，新發現**；`package.json` 只看到連結變成一般檔案，內容來自外部是推論 |
| 有 `<檔名>.fork-init-tmp` 資料夾 | 每次都失敗，訊息看不出原因 | 0011 實測（SEC-10） |
| `--dry-run` | 還沒刪就說 `removed`；清單分不出改寫和刪除（`scripts/fork-init.ts:1851`） | 讀程式碼與 0011 的紀錄 |
| 靶場裡有還沒追蹤的題目 | commit 會換掉 `_redirects`，並提醒「不要手改」，老師其實沒改 | 這次在 F2 的實測裡也看到同一句 |

B 模式（`--rebrand`）**不會**跟著連結寫出去：放一個連到外部檔案的連結再跑，外部檔案沒有變（這次實測，一種情況）。

**老師會看到什麼**：遇到連結時停下來，說出是哪個檔案；預覽寫清楚哪些檔案會被刪除；沒有手改過時，不會再被叫「不要手改」。**學生**看不到差別。

**Deliverable**：`fork:init` 與 hook 在寫入之前先弄清楚每個檔案的狀態；不是「不存在」或「讀得到的一般檔案」就停下，什麼都不寫。

**驗收條件草稿**：
- `fork:init` 會碰的每個檔案（範圍依 F3-1），六種狀態各有預期的結果：不在、可讀、讀不到、不是一般檔案、是連結、無法判斷。
- 拒絕時沒有寫入任何檔案，靶場外的檔案逐位元組不變。
- hook 遇到 `_redirects` 或 `platform/public` 是連結時，commit 停下，連結指到的檔案不變。
- `.fork-init-tmp` 是資料夾時，訊息指名它。
- `--dry-run` 的輸出用未來式，清單標出會刪除的檔案。
- 沒有手改過 `_redirects` 時，hook 不說「replaced your version」。

**要先決定的**（這張需要新的 D 編號）：

| # | 問題 | 選項與代價 | 建議 |
|---|---|---|---|
| F3-1 | `fork:init` 檢查哪些檔案？ | **A** 只有首頁：最小，但實測另外三個檔案有同樣的問題。**B** 它會讀寫的每一個：符合 ADR-0011；刻意把 README 做成連結的老師會被擋 | **B** |
| F3-2 | hook 遇到連結怎麼辦？ | **A** 拒絕 commit：符合 ADR-0011；老師要先自己換掉連結。**B** 用一般檔案取代連結：commit 照常，但悄悄改掉老師放的東西 | **A** |
| F3-3 | 預覽的句子怎麼改？ | **A** 預覽與執行各一套句子：最清楚，標準字串與測試變多。**B** 只在清單每行加上 `(delete)`：改動小，`removed` 的時態還是不對 | **A** |
| F3-4 | hook 的提醒怎麼改？ | **A** 能分辨時說真正的原因（有還沒追蹤的題目）。**B** 改成兩種情況都成立的一句話：簡單，但老師仍要自己找原因 | **A**；做不到可靠分辨就用 B |

**第 8 階段**（「指令」）：拋棄式 clone 裡真的執行 `pnpm fork:init` 與 `git commit`，每次都比對連結指到的檔案。Linux 的 `cp` 行為沒有測過，要由 CI 或另一台機器補上，否則寫明沒有涵蓋。

---

## F4：wxl-fork-init 剩下的同意與轉述

**出處**：C-05；`T-0091:334-339`、`:342`；`T-0088:570`、`:574`、`:634`；`security-T-0091.md:22-25`；`security-T-0088.md:62-66`；`skill-run-T-0091.md`。鏈 X4、CA-1、CA-3、CA-8、CA-9。會改 0011 的 K5。

**Context**：T-0091 替 A 模式的寫入、刪除與正式執行各加了一題。剩下這些：

| 來源 | 還沒收緊的 |
|---|---|
| T-0091 第 1 項（L1） | 選了 `en`，agent 就說「當作你接受代價」：37 次裡明說了 11 次 |
| T-0091 第 2 項（L2、L4、L5） | 三個措辭缺口，包含重做譯文時不可刪檔 |
| T-0091 第 3 項 | **B 模式換主語系，寫入與刪除之前不一定會問**；檢查資料夾名稱的那一句也只在 A 模式（X4） |
| T-0091 第 4 項 | 「只是資料」沒有涵蓋 `challenge.yaml`、README、檔名與 git 歷史 |
| T-0091 第 5 項 | 不准繞過 hook，只寫了「換主語系之後」 |
| T-0091 第 6 項、T-0088 的 N1、N2、N5 | 暫存檔的說明不準；不留說明頁時沒說空資料夾要一起刪；做到一半失敗時，已建立的說明頁沒說怎麼處理 |
| T-0088 的 N3 | B 模式改回 `range.json` 時，沒提醒只改一個 key，也沒說由誰改 |
| T-0088 的 N4 | 停在 `A1`～`A6`、`A8`、`A9` 時，沒說要先問老師 |
| T-0091 第 9 項 | CI 說 `_redirects` 過期時，直接叫 agent 重新產生 |

**還沒確認的**：B 模式從來沒有執行過，上面第 3 項是讀文字得到的。X4 的後半（agent 會不會展開資料夾名稱）也沒有測。

**老師會看到什麼**：不管有沒有改品牌名，agent 寫入或刪除說明頁之前都會列出清單、單獨問一次；讀過代價是老師自己說的，不是 agent 代答的。**學生**看不到差別。

**Deliverable**：這份 skill 的每一條路，寫入、刪除與正式執行之前都有自己的一題；停下來時一律轉給老師決定。

**驗收條件草稿**：
- 上表每一列都有對應的文字，兩棵樹的檔案逐位元組相同（K5）。
- 每一題寫明問什麼、哪些回答算數、其他回答怎麼辦、什麼不算同意。
- 執行驗證依事先 commit 的判準與次數進行，**B 模式有跑到**。
- 執行紀錄寫明沒有走到的分支。

**要先決定的**：

| # | 問題 | 選項與代價 | 建議 |
|---|---|---|---|
| F4-1 | B 模式要不要由 agent 換主語系？ | **A** 要，和 A 模式同樣的幾題：老師的體驗一致；skill 變長，要多跑一輪驗證。**B** 不要，請老師照 README 自己做：最安全、最便宜；老師要自己補每一份說明頁 | **A** |
| F4-2 | 讀過代價要不要單獨問？ | **A** 單獨問一題：多一次停頓，紀錄清楚。**B** 不問，只禁止 agent 說「當作你接受」：少一題，但老師可能沒讀。使用者在 T-0091 選過不改，那時還沒有 11 次這個數字 | **A** |
| F4-3 | 執行驗證跑幾次？ | ADR-0010 要求：不經同意就不能發生的步驟至少 10 次，其他分支 1 次。**A** 只有 B 模式的寫入與刪除各 10 次，其餘各 1 次。**B** A 模式的三題也重跑 10 次：文字有動就該重跑，次數約多一倍 | A 模式那三題的文字沒動用 **A**，有動用 **B** |

**第 8 階段**（「skill 的文字」）：合併之前，在拋棄式 clone 用獨立的 `claude -p` session 執行。B 模式至少要跑到。要先確認 `claude` 已登入。Codex 讀同一份文字，但沒有跑過，要寫明。

---

## F5：終端機輸出統一跳脫

**出處**：C-06、0010 的 CT-05（`.proj.specs/0010-primary-locale-layout/retrospective.md:122`）；`T-0086:470`；`T-0087:508-509`；`T-0088:565`、`:575`；`security-T-0087.md:42-86`、`:346-349`；`scripts/challenge-numbers.ts:54`、`:74`。鏈 CA-1、CB-2、CB-7。

**Context**：說明頁、`challenge.yaml` 或資料夾名稱裡的控制字元，會原樣印到終端機。已經看到的：說明頁 key 裡的 ESC 與 BEL 出現在 `create:translation` 的錯誤訊息（V-8）；`number` 裡的 U+009B 與 U+202E 原樣印出（0011 的 SEC-5）。

- YAML 套件的警告會繞過所有跳脫，直接印出原始的那一行。`security-T-0087.md:346-349` 建議用 `logLevel: 'error'`，**不要照 CT-05 原文用 `'silent'`**：它會把錯誤也清掉，改變行為。
- 0011 多了三個出口：`create:translation`、`fork:init`、create-wxl。

**安全上的定位**：使用者已決定「印出的內容被貼進 shell」不在威脅模型內（OQ-040），所以這是一般的強化，不是安全票。

**老師會看到什麼**：檔案裡藏了控制字元時，訊息顯示成 `\u001b` 這種寫法，不會改掉終端機的標題或蓋掉前面的提醒。**學生**看不到差別。

**Deliverable**：工具印出的名稱、路徑與檔案內容，都經過同一種跳脫。

**驗收條件草稿**：
- spec 列出所有會印出檔案內容的出口，每一個都有測試。
- 帶控制字元的說明頁、宣告、編號與資料夾名稱，在每個出口都不印出原始字元。
- YAML 的警告不會原樣印出；原本會停下的錯誤照樣停下。
- `jsonStringifyEscaped` 與 create-wxl 的 `jsonValue` 對同樣的輸入給出同樣的結果（0010 的 D140）。
- 沒有控制字元的訊息，一個字都不變。

**要先決定的**：

| # | 問題 | 選項與代價 | 建議 |
|---|---|---|---|
| F5-1 | 跳脫哪些字元？ | **A** 只有控制字元（C0、DEL、C1）：和現在的函式相同。**B** 加上雙向與隱形的格式字元：訊息的順序不會被改寫；標題裡的組合 emoji 會顯示成代碼 | **B** |
| F5-2 | 在哪裡跳脫？ | **A** 每一個印出的地方：精確，漏一處就有洞。**B** 在輸出的最後一關統一處理：不會漏，但要分清楚換行與顏色碼是工具自己的 | 由 spec 作者列完出口再定 |
| F5-3 | YAML 的警告要不要讓老師看到？ | **A** 不印（`logLevel: 'error'`）：最小。**B** 跳脫後照印：老師知道檔案有怪東西，要多寫程式 | **A** |

**第 8 階段**（「指令」）：真的執行每個指令，把輸出存成檔案逐位元組檢查，不只看畫面。各家終端機怎麼反應不在範圍內。

---

## F6：wxl-verify 說的和 hook 做的一致

**出處**：C-07、0010 的 CT-10（`.proj.specs/0010-primary-locale-layout/retrospective.md:120`）；`T-0089:257`、`:259`、`:327`；`.claude/skills/wxl-verify/SKILL.md:43-45`、`:91-93`；`scripts/challenge-verify.ts:317-319`。

**Context**：

| 項目 | 現在 | 確認到什麼程度 |
|---|---|---|
| (1) 確認的選單 | 還接受 `1`／`2`，和其他 skill 不一致 | 讀過 |
| (2) 結束碼 0 | 先說「通過、結束」，下一條才說有警告要處理 | 讀過 |
| (3) 內容分析的警告 | `challenge:verify` 算完就丟掉；hook 卻把同一個警告當成拒絕（`scripts/challenge-lint-staged.ts:106-113`） | **原本只讀過程式碼，這次實測重現** |
| CT-10 | 剛建好的 flask 題目，樣板最後有 `app.run(host='0.0.0.0', port=8000)`（`scripts/create-challenge.ts:206`），第一次 commit 就被拒絕 | **這次實測重現** |

這次的實測：建立一道 flask 題目，什麼都不改。`challenge:verify` 印 `✓ L2 passed`，沒有提到警告；同一份檔案 commit 時，hook 印 `Hardcoded localhost reference in app.py`，結束碼 1。那次 verify 後來停在 L3，因為還沒寫攻擊測試，和這裡無關。

**出題的老師會看到什麼**：檢查通過的題目，commit 不會再被同一類規則擋下；剛建好的 flask 題目可以直接 commit。**學生**看不到差別。

**Deliverable**：`challenge:verify` 與 hook 對同一份題目的內容分析給出同樣的結論，skill 的說法也相同。

**驗收條件草稿**：
- 帶內容警告的題目，verify 與 hook 的結論照 F6-1 的決定一致，警告的文字看得到。
- 每一種後端剛建好的題目，都能通過 hook。
- 選單只收 `apply`／`skip`，其他回覆再問一次；0011 的 PAT1 檢查沒有輸出。
- 結束碼 0 的說明沒有互相矛盾的兩條。
- 上游四道題目維持沒有警告（這次實測四道都是 `ok`）。

**要先決定的**：

| # | 問題 | 選項與代價 | 建議 |
|---|---|---|---|
| F6-1 | 有警告時，誰改？ | **A** `challenge:verify` 也算失敗：兩邊一致，老師早一步知道；L2 的定義變嚴，既有題目可能從通過變失敗。**B** verify 照樣通過，但印出警告並說 commit 會被擋：改動小，「通過」仍然不等於能 commit。**C** hook 改成只提醒：commit 不再被擋，但寫死 localhost 的題目會進到 repository | **A** |
| F6-2 | flask 樣板那兩行 | **A** 拿掉：在靶場裡用不到（推論，要以執行確認）。**B** 留著，讓分析放過這種寫法：真的寫死位址時也可能被放過 | **A** |

**第 8 階段**：(3) 與 CT-10 是「指令」，用拋棄式 clone 與真的 `git commit`；flask 題目另外要在瀏覽器打開 Browser 面板，確認拿掉那兩行仍能執行。(1)(2) 是「skill 的文字」，要由 agent 實際執行；它會改題目的檔案，但一定先問 `apply`，所以那一題至少 10 次。

---

## 這次實測的指令

第一次在 `340ca8c`，第二次在 `fe51d93` 重跑並保存輸出（[`reproductions.md`](reproductions.md)），結果相同；兩個 commit 之間只有文件不同。「F3 B 模式」與「F6 上游」兩列只跑過第一次，沒有保存輸出。macOS，`node_modules` 與 `.vitepress/wasm` 從主 checkout 複製。clone 裡的 commit hook 是直接用 `bash scripts/pre-commit.sh` 執行，不是經由 `git commit`。

| 項目 | 指令 | 結果 |
|---|---|---|
| F2 名稱 | `git check-ignore -v --no-index platform/challenge/<名稱>/challenge.yaml` | `dist` 與上面 11 個都被忽略 |
| F2 `coverage`、`logs` | `pnpm create:challenge --name <名稱> --backend php --difficulty easy --title T`；`pnpm challenge:validate <名稱>`；`git add -A`；`bash scripts/pre-commit.sh` | 前兩個結束碼 0；`git status` 只有 `_redirects`；hook 結束碼 0 |
| F3 其他檔案 | 把檔案換成連到 clone 外的連結（目標是原檔的副本），`pnpm fork:init --author Ada --repo ada/r --site-name S` | 三個都是結束碼 0，連結變成一般檔案 |
| F3 B 模式 | commit 範圍內放一個連到外部檔案的連結，`pnpm fork:init --author Ada --repo ada/r --rebrand zed` | 結束碼 0；連結還是連結，外部檔案沒有變 |
| F6 | `pnpm create:challenge --name flaskone --backend flask --difficulty easy --title T`；`pnpm challenge:verify flaskone`；`git add -A`；`bash scripts/pre-commit.sh` | `✓ L2 passed`；hook 結束碼 1，`Hardcoded localhost reference in app.py` |
| T-0092 | `pnpm fork:init --author Ada --repo ada/my-range --host github-pages`；`npx vitest run tests/unit/components/MergedNav.test.ts` | 4 個失敗、70 個通過 |
| F6 上游 | `pnpm challenge:analyze` | 四道都是 `ok` |

**沒有涵蓋**：Windows 與 Linux；F2 其餘 9 個名稱的完整流程與實際部署；F3 的 FIFO 與讀不到的檔案；B 模式的 skill；其他後端剛建好的題目能不能通過 hook。
