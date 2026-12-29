# Epic 0012 委員會決議：第十五次會議（T-0095 的 test plan、TQ1–TQ8）

日期：2026-12-29。材料：T-0095 的 draft PR #145（`3e02fc4`），只有 test plan、量測、hook 的原型 patch 與問題檔。

**出席**：第一輪主席（Fable）、opus、astra、sol、neon 五位；第二輪主席、opus、astra、sol 四位（neon 沒有輸出）。astra、sol、neon 只讀檔；opus 第一輪在拋棄式 clone 套上原型、用暫存 repository 跑真的 hook（macOS、git 2.54.0、bash 3.2.57），標「實測」的是它的結果；第二輪都是讀碼。
**程序上的錯誤**：主席第一輪的說明檔寫了「不執行任何指令」，astra、sol 靠唯讀指令讀檔，兩位都拒絕作答；主席改了那一句後重跑，拒絕的原文存為 `out/astra-refused.md`、`out/sol-refused.md`，其餘內容沒有改。

| 項 | 決議 | 票 |
|---|---|---|
| **TQ1** 驗證期間 `_redirects` 被別的程式改過 | **E**（第二輪主席提出，合併 A 與 C）加 opus 的修正，全文見條件 1 | 第一輪 A 3（主席、opus、neon）：C 2（astra、sol）；第二輪 E 4：0 |
| **TQ2** HK5 刪不掉 | **A**：`could not be removed` | 5：0 |
| **TQ3** index 是連結或檔案 | **A**：由 HK1 停下，不管工作目錄有沒有那個資料夾 | 5：0 |
| **TQ4** 根目錄不能搜尋 | **A**：照 L8，改 L6 的句子 | 5：0 |
| **TQ5** FL1 的資料與時態 | **照建議**：`skippedLinks: string[]`（UTF-16 排序；沒有與拒絕時是空陣列），預覽印同一句 | 5：0 |
| **TQ6** 拒絕的先後 | **W8 → HK1 → O6** | 5：0 |
| **TQ7** 覆寫表 | **照建議，附更正**：「uncaught failure」那一例現在斷言 stderr 含 `EISDIR`，換方法後錯誤文字會變，覆寫表要獨立列出，不能寫「斷言不變」；F15 延後注入後仍要證明較早的寫入留著、失敗位置正確、修好後重跑收斂；B 模式走訪讀取失敗的契約保留 | 5：0（更正由 opus、astra、sol 提出） |
| **TQ8** 已知限制 | 1、4、5 接受；2 接受，但要有案例斷言「index 是產生的版本、工作目錄是舊版」；3（Windows 的 hook 沒有測）接受，條件是 Linux 的 CI 對 L 區（含 hook 的 B 列）零略過，並且文件不得宣稱 Windows 已驗證 | 1、2、4、5：5：0；3：4：1（sol 要求至少補 Windows hook 的基本連結與 junction 驗證） |
| **標記列與既有測試表** | ⚠ A7–A10、B4、B10 核准；⚠ B5–B8 照下面條件補完後核准；★、◆ 依各題決議更新；補標記：B2、A2、A8 補 ★，A5、A11、B11 補 ⚠（標記寧多勿少）。既有測試表核准：57 個只多兩個空欄位的案例要保留整個物件的比對，不可改成忽略這兩欄 | 5：0 |

## 一併成為決議的條件

1. **TQ1 的規則（E 加修正）**。名詞：舊版＝commit 前工作目錄的 `_redirects`（`$WORK/saved`）；新版＝hook 執行期間別的程式寫進去的內容。
   - **不變式**：`git add` 成功之前的每一個接得住的失敗出口，舊版與新版都不得無聲消失。只要結束時工作目錄的 `_redirects` 與舊版位元組不同，就保留舊版的備份並印出**絕對路徑**；只有「放回成功」或「現況與舊版位元組相同」才刪備份（`cmp` 出錯算不同；保留備份是預設，刪除才需要理由）。HK2 一律經過這個判斷，不論有沒有 stash（opus 實測：原型在「HK2 且不必 stash」時直接刪掉唯一的備份）。
   - **擺放**：hook 還沒寫入時，工作目錄留著現有的內容；檔案不在就放回舊版。hook 寫入之後的失敗出口，工作目錄放回舊版（本來沒有就移除）。
   - **寫入前先另存新版**（opus 第二輪的修正；主席採納，理由見說明）：第二次檢查之後、寫入之前，若 `_redirects` 存在而且與舊版不同（或本來沒有 `_redirects`），先另存一份；另存失敗就停下，這時還沒寫入，新版留在原位。之後 `git add` 之前失敗時，照樣放回舊版，但保留那份另存並印出位置。
   - **訊息**：HK3 需要一個如實的狀態字樣給「內容在 hook 執行期間被改過」（例如 `was changed while the hook ran`）；另存的新版要有自己的一句，不能套用「commit 前的版本沒有放回」。印出的路徑一律是絕對路徑（opus 實測 `TMPDIR=tmp` 時原型印出相對路徑），而且不能依賴善後時還能寫檔才拿得到路徑（astra、sol）。字樣由作者擬定後寫進規格的 canonical strings。
   - **已知限制**（寫進規格）：另存之後到 `git add` 結束之間又有人存檔；SIGKILL 與斷電；成功的 commit 以產生的內容取代兩版（L32），W3 不會提到驗證期間的新版。
2. **善後不可被訊息或訊號打斷**（opus 實測，現在的 hook 也有）：`git commit 2>&1 | head -1` 時 hook 被 SIGPIPE 結束，commit 沒有成立、多一個沒人知道的 stash；SIGQUIT 時 `_redirects` 不見、stash 留著、沒有訊息。接住 QUIT 與 PIPE；印訊息失敗不得改變結束碼、還原或放回。**只加 `trap '' PIPE` 不夠**（opus 實測仍多一個 stash；在 subshell 裡印之後正確），請作者實測自己的做法。B6 補：stderr 的讀取端已關閉 ×｛W3、HK2、stash 放不回去｝與 SIGQUIT，斷言 `_redirects`、stash 數量與暫存資料夾。
3. **善後自己的失敗**（astra、sol）：`finish` 在 `set +e` 之下，每一步都要看結束碼。`stash drop` 失敗、讀不到 `refs/stash` 而認不出自己的 entry 時，不得默默留下 entry 或刪掉備份；補案例，逐項斷言 `_redirects`、index、stash、結束碼與訊息。B5、B6、B8 每一例都比對 `refs/stash`（除了 H51 與 index 不見的情形應保留並印出以外，不可多出 entry，老師原有的 stash 要完好）。
4. **假 git 要真的被呼叫**（opus 實測：把假 git 放在 `PATH` 最前面、再用真的 `git commit` 觸發時，假 git 一次都沒被呼叫）：每個用假 git 的案例都斷言它被呼叫過（次數與階段），沒有攔截的操作交給真 git；經 `git commit` 的改用 `GIT_EXEC_PATH`（做法照 `tests/__helpers__/preCommitRepo.ts` 的 `gitChildBlocker`）。另加由**真的** `git stash push` 弄丟資料夾的案例：真的 git 留下的是連結，不是「不存在」（opus 實測結果是 HK3、備份留著，不是放回）。第 8 階段的「`git add` 失敗」寫明怎麼造。
5. **「什麼都沒改」的快照要看得到這張票要防的東西**（opus、sol）：`fork-init.test.ts` 的 `snapshotTree` 只列一般檔案；hook 的 `snapshot` 不記空資料夾、只記執行位元，遇到 FIFO 會讓測試自己卡住（opus 實測：改成 0600 再多一個空資料夾，快照相同）。兩邊都改用以 `lstat` 為準的快照：型別、連結目標、完整 mode、資料夾；FIFO 與讀不到的只記型別與 mode。先用「刪掉連結」的 mutation 證明它會紅。
6. **清單以實際差異為標準答案**（opus、astra、sol、neon）：預覽與執行相同不能證明清單是對的。用執行前後的樹差異核對 `actions`（多出來的＝`created`、內容不同＝`changed`、不見的＝`deleted`，集合完全相等，含殘留的暫存檔），跑遍｛不帶 `--host`、兩種 host、`--primary-locale`、`--site-name`、B 模式｝×`deploy.yml` 的各種狀態。補「目標不存在（`create`）＋旁邊有可讀的殘留暫存檔」：預覽與執行都先列刪除再列建立（neon）。預覽與執行共用同一段動作規劃，在 code review 確認。
7. **A0 在任何讀寫之前**（neon、astra、sol）：補「前段檔案需要修改、後段固定路徑不合法」的 A、B 模式案例，觀察零寫入；`package.json` 正常、`range.json` 壞掉、後段固定路徑連到 FIFO 時只報 A0、不呼叫 `redirectsFor`（spy 為 0 次）、不卡住。不該有暫存路徑的不檢查：`deploy.yml.template` 的暫存路徑、B 模式的任何暫存路徑是連結時不觸發 A0。FL1 補排序、`SELF_EXCLUDE`、B 模式下 `README.md` 是連結的案例。
8. **三層與順序**（astra、neon）：第二、三次檢查都要看 `platform`、`platform/public`、`_redirects` 三層；補每一層在各次檢查之前改變、以及 stash 還原改變上層的案例。放回排在還原 stash 之後：用「stash 後 `platform/public` 變成連結、還原會換回資料夾」的狀態，把放回移到還原之前的 mutation 必須變紅（單純 `rm -rf` 的案例驗不出順序）。補 push 還沒建立 entry 就失敗、但工作目錄已受影響的案例。
9. **測試不讀機器的設定**（opus、astra、sol、neon；這個 epic 第六次）：`isolatedEnv` 只濾掉 `GIT_*`；`fork-init.test.ts` 的 `runCli` 直接繼承 `process.env`。逐字比對輸出的案例清掉 `BASH_ENV`、`POSIXLY_CORRECT`、`CDPATH`、`NODE_OPTIONS`、語系；每個 hook 案例用自己的空 `TMPDIR`，結束後斷言它是空的或恰好留一個備份資料夾；比對權限的案例自己 `chmod` 成非預設值（例如 0600）並在明設的 umask 下跑（mutation：`cp -p` 改成 `cp` 要變紅）；另測「內容相同、重建後權限不同」。保留 git 為 hook 設的 `GIT_INDEX_FILE`。
10. **index 的檢查**（neon；opus 的反例 6）：`platform/public` 在 index 有多筆 stage（衝突）時不可只看第一行；`git ls-files -s` 失敗時 hook 停下、不進 stash。不分大小寫的檔案系統上 index 裡的 `platform/Public` 連結會繞過第一次檢查（opus 實測：之後以 HK2 停下、`_redirects` 有放回，但被忽略的檔案不見）：**列為 TB1 的已知限制**，不在這張票修。`--plain-form` 的輸入結尾有沒有 NUL 要有明確的契約與案例。
11. **規格要改的地方**（逐條自審，列進「沒有經過對抗式審查的規範內容」）：D11（條件 1 的規則、接得住的訊號加上 QUIT 與輸出端關閉、印訊息失敗不改變善後、W8 → HK1 → O6、index 的判斷不以工作目錄有資料夾為前提）；HK2、HK3、HK5 與 canonical strings（新的狀態字樣、絕對路徑、`could not be removed`）；L6、L26、L27、L29、L31；Schemas 與 FL1（`skippedLinks`、兩種模式同句、D13 的例外）；Overridden contracts（TQ7 五組，「uncaught failure」獨立一列）；TB1 與已知限制（TQ8 五項、條件 1 與 10 的限制）；Stage 8（Linux 對 L 區零略過；量測中只有直接執行 hook 的紀錄要寫「hook 回傳成功」，不寫「commit 成功」）。中英 spec 與票檔同步。

## 主席的說明

- TQ1 第一輪主席投 A。opus 實測 A 的原型有兩個狀態會讓舊版既沒放回、也沒備份、也沒訊息，astra、sol 投 C 的理由因此成立；主席第二輪提出 E，四票一致。
- **opus 第二輪的修正（寫入前先另存新版）只有 opus 與主席看過**，astra、sol 投票時讀到的是主席原稿，兩位都寫「接受那個窗口，但要明列為例外」。主席採納修正的理由：opus 指出的不是訊號窗口，而是「驗證與產生都通過、`cp` 蓋掉新版、之後 `git add` 失敗」這條一般路徑，不收的話四票通過的不變式本身不成立。若作者實測發現這個修正做不到或有副作用，照 opus 的備案把不變式改窄成「hook 寫入前停下時兩版都不消失；寫入後只保證舊版」，並回報主席。
- sol 對 Windows 的少數意見留在這裡：hook 是 bash，Windows 的老師用 Git Bash 執行，三次檢查沒有任何一道在 Windows 跑過。寫進候選清單。
- 委員都指出原型還不符合這份決議（`finish` 的條件、`put_back` 的提早返回、相對路徑）；原型只是量測用，實作以本決議與改過的規格為準。
- 定案條件：test plan 照條件 1～10 改完、規格照條件 11 改完，回報 master；master 核對後即可進階段 2。改寫時出現新的設計選擇就寫成問題檔。

## 更正（2026-12-29，第十六次會議時）

neon 第二輪有回覆，投 E；主席計票時它的檔案還是 0 位元組，之後才寫完。TQ1 第二輪是 5：0，「neon 沒有輸出」那一句不對。原文在 `out/r2-neon.md`。
