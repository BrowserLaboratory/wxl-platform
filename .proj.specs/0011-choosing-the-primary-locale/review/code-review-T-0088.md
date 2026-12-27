# T-0088 第 6 階段：發現與處置

每一塊做完就審一次，Standards 與 Spec 各由一個全新的 `harness-reviewer` 讀同一份審查包（diff、manifest、對照的 spec 列），最後再審整體。這份檔案是父 session 對每一項發現的**摘錄**與處置，不是審查者的原文；審查者沒有 shell，沒有執行測試。

## 第 1 輪：塊 A

範圍 `24f2536..53e0de2` 的 `scripts/fork-init.ts` 與 `tests/unit/scripts/fork-init.test.ts`。沒有 high。

### Standards：22 項（medium 5、low 17），另有 7 項 smell

| # | 等級 | 發現 | 處置 |
|---|---|---|---|
| V1 | medium | `treeError` 的說明仍說只有 `parseForkInitArgs` 會丟錯 | 已改，寫明 `runForkInit` 的兩種情況 |
| V2、V3 | low | 「validated last」「--rebrand 拒絕的旗標」兩處註解沒跟上 | 已改 |
| V4 | medium | anchor 模式開頭說只會改 A1–A9 | 已改，寫入 A10、A11 |
| V5、V6、V7、V8、V9 | low | 欄位說明說得太滿、create-wxl 那句不精確、`applyEdit` 與 `firstLineEnding` 的說明過時、一行過長 | 已改 |
| V10 | medium | A11 把產生器丟出的任何錯誤都包成 tree error，檔案系統錯誤的訊息含絕對路徑 | 不改。L11 要求照錄產生器的訊息；create-wxl 對同一個函式也是這樣做（T-0087 的 Reading 1）。沒有寫入任何東西 |
| V11 | low | `void main()`：未捕捉的錯誤變成 rejection，結束碼取決於 Node 的設定 | 已改成 `main().catch(…)`，結束碼固定是 1；先加案例看到紅燈再改 |
| V12 | low | F16 的訊息含絕對路徑 | 不改。spec 指定照錄 |
| V13、V14 | medium | 「already right」與四個 dry-run 案例沒有斷言結束碼，可能假綠 | 已補 |
| V15 | low | 拒絕的原因只查「不是空字串」 | 已補，每個案例比對自己的原因 |
| V16 | low | FIFO 的子行程繼承 `NODE_OPTIONS` | 已移除 |
| V17 | low | 深巢狀案例依賴 Node 的遞迴實作 | 不改。spec 4.9 版接受；Node 若改變做法，案例會轉紅，不會靜靜失效 |
| V18 | low | 「any half-done state」說得太滿 | 已改名 |
| V19 | low | `NO_MODES` 沒有人用 | 塊 B 會用到 |
| V20 | low–medium | 自己寫的 git 隔離比既有 helper 弱 | 已改用 `preCommitRepo.ts` 的 `isolatedEnv` |
| V21 | low | 新案例沒有放進 `describe` | 不改。`create-translation-run.test.ts` 也是頂層；每個名稱都以列號開頭，`-t` 照樣能選 |
| V22 | low | 多一個逗號 | 已改 |

Smell：S2、S4、S6 已改（函式型別抽成 `RedirectsFor`、匯出 `Locale`、FIFO 用自己的跳過條件）。S1（helper 與複製清單重複）、S3（兩處組出同一個形狀）、S5（用閉包延後寫入）、S7（重複的斷言）不改：S1 的清單少一個檔案時案例會轉紅；S7 是 test plan 的 MA-13 要求的。

### Spec：14 項，全部 low

| # | 發現 | 處置 |
|---|---|---|
| 1 | dry-run 對照的輸入比計畫少 | 已改：每一個「拒絕」案例都同時跑 dry-run |
| 2 | F16 沒有在 `tsx` 下測 | 已補 |
| 3 | 產生器載入成功、但沒有匯出 `redirectsFor` 時，不走 F16 的訊息 | 不改。只有合併到一半的 fork 才會遇到；會停下、結束碼 1、沒有寫入，訊息點名 `redirectsFor` |
| 4、12 | 同 V10、V11 | 同上 |
| 5 | 引擎自己沒有第二道連結防線 | 不改。D24 把拒絕放在 `redirectsFor`，兩個呼叫端都用真正的產生器 |
| 6 | 「range.json is new」的警告會遺失 | 不改。使用者對 Q2 的決定 |
| 7 | 幾個案例少了斷言 | 已補 |
| 8 | 未追蹤的頁面資料夾沒有測 | 已補一個命令列案例 |
| 9、10、11、14 | 深巢狀依環境而定；單獨的 CR；直接呼叫引擎時不驗證語系；rebrand 的殘留清單 | 不改。前兩項計畫已寫明；第三項沒有呼叫端會遇到；第四項是既有行為 |
| 13 | 註解措辭 | 已改（V6、V9） |

修正之後：整檔 2,031 個案例通過，塊 A 的 mutation 重跑一次，結果在票裡。

## 第 2 輪：塊 B

範圍 `0361ed8..7edf513` 的同兩個檔案。沒有 high。

### Standards：16 項（medium 1、low 15），另有 5 項 smell

| # | 等級 | 發現 | 處置 |
|---|---|---|---|
| V1 | medium | 權限案例還原成寫死的 0o755，umask 002 的機器會假紅 | 已改，還原成原本的權限 |
| V2 | low | 旁邊的註解不屬實 | 已改 |
| V3、V4、V5 | low | 三處既有註解沒寫首頁是例外、`--site-name` 也會讀 `range.json` | 已改 |
| V6 | low | 正規式不接受 `unknown` | 已改 |
| V7、V8 | low | 兩個案例的名稱說得太滿或標錯列 | 已改名 |
| V9 | low | 詞彙表是 legacy layout，測試與註解寫 old layout | 不改。spec、README 與 0010 的標準文字都寫 old layout，單獨改測試會更不一致 |
| V10 | low | T56 的「缺繁中首頁」案例，前提其實是預設主語系 | 不改。test plan 定案時寫明它保持原樣 |
| V11 | low | 「另一頁不會被寫」的案例沒走到「已排入寫入」 | 已改成弄壞第二份 |
| V12 | low | 讀不到的案例沒有跑 dry-run | 已補 |
| V13、V15 | low | `lstat` 的理由、會丟例外，都沒寫 | 已補註解 |
| V14 | low | 引擎案例沒斷言 `range.json` 沒動 | 已補 |
| V16 | low | 只帶 `--site-name` 而 `range.json` 沒有讀取權限時，是未捕捉的錯誤 | 不改。spec 寫明不捕捉 |

Smell：S1（H1 的五個案例）、S2、S3、S5 已改；S4（訊息在命令列案例與引擎案例各寫一次）不改，兩處都要和 spec 的字串比對。

### Spec：9 項，全部 low 或資訊

| # | 發現 | 處置 |
|---|---|---|
| 1 | `platform/` 本身不可進入時，D25 的檢查丟出未捕捉的錯誤 | 已改：先看到紅燈，再改成由首頁那一步回報 `could not be read (EACCES)` |
| 2 | 舊版面的懸空連結算「存在」，但沒有頁面可搬 | 不改。test plan 的 B6 就是這樣定；建置也會拒絕它 |
| 3 | 兩份首頁都有問題時，先報 `en` 的 | 不改。spec 沒規定，兩種順序都要修兩次 |
| 4 | 幾個邊界沒有案例 | 已補 5 個案例，H8 的輸入也補齊 |
| 5 | 三處註解 | 同 V3～V5，已改 |
| 6、8 | README 還寫要留兩份首頁；重跑時會被 D25 擋下 | 塊 C 處理，兩點都寫進文件 |
| 7 | create-wxl 沒有回歸 | 相關測試在 HEAD 跑過；全套在開 PR 前跑 |
| 9 | 指向有效檔案的首頁連結，`fork:init` 會改名、建置會拒絕 | 不改。既有行為 |

## 第 3 輪：塊 C

範圍 `9ee49ff..09911ce`：兩份 README、GLOSSARY、OQ-020、兩份 wxl-fork-init、引擎檔頭與釘住 skill 句子的測試。沒有 high。三種只能靠閱讀抓的錯（MC6～MC8）都沒有出現。

### Spec：Block C 的 17 列，14 列成立、3 列要靠執行（C3、C13、C15，已由父 session 執行）；14 項通用發現（medium 2、low 12）與 1 項資訊

| # | 等級 | 發現 | 處置 |
|---|---|---|---|
| F1 | medium | README 第 3 步只說 commit 兩個檔案，漏了第 1 步的說明頁；照做必定被 hook 擋下，skill 的補救還會繞圈 | 已改：兩份 README 與 skill 都寫明一起 stage；被擋時先看是不是只差 `git add`。新增 D19、MC16 |
| F2 | medium | B 模式「主語系另外用一次不帶 `--rebrand` 的執行來設定」沒有人要求，而且會動到部署設定 | 已拿掉，改成照 README 自己編輯 `range.json` |
| F3、F4、F5、F14 | low | `range.json` 不能用、產生器拒絕、`create:translation` 拒絕、使用者不接受代價，skill 都沒有出路 | 已補 |
| F6 | low | 「目前記著的」在沒有 `range.json` 時不明 | 已寫明沒有就是 `zh-TW` |
| F7 | low | 只禁止 `--no-verify`，沒提同義的做法；理由說得太絕對 | 已改 |
| F8 | low | 譯文沒有請使用者確認；Step 2 說工作樹沒有改動 | 已改 |
| F9 | low | 搬家第 7 步沒有提醒 `--dry-run` | 已改 |
| F10、F11、F12 | low | 詞彙表的語氣、`RANGE_JSON_REL` 與結束碼的註解、「都會出現」的範圍 | 已改 |
| F13 | low | 換回舊主語系會建立一份紀錄，也沒先問使用者 | 改成先問使用者；建立的紀錄和預設值相同，沒有害處 |
| F15 | low | skill 寫死語系清單 | 加上「以 `.vitepress/locales.ts` 為準」 |

### Standards：24 項（medium 4、low 20）

| # | 發現 | 處置 |
|---|---|---|
| F1、F3、F4、F6、F8、F13、F15、F16、F19 | 與 Spec 的 F2、F6、F14、F4、F12、F7、F9、F10 相同，或是主語系問題沒有範本 | 已改 |
| F2（medium） | 「設定紀錄」一節只提必要參數，照做可能裝回 GitHub Pages workflow | 已改：帶齊全部參數、先 `--dry-run` |
| F5、F10 | 檔頭兩處說法不屬實 | 已改 |
| F7 | 「不能用時會停下」容易讀成帶旗標就能修好 | 已改，兩種情況分開寫 |
| F11、F12 | 「改名」有歧義；沒用「翻譯骨架」 | 已改 |
| F14 | 第 3 步沒說其他檔案；沒有檔案時是建立 | 第 3 步同 Spec F1；改成「寫入」 |
| F17 | `_Avoid_` 行引用的不是原句 | 已改成 4.0.0 的原句 |
| F20 | 沒說誰翻譯 | 已寫明翻好交給使用者確認 |
| F22 | OQ-020 沒寫發布版的條件 | 已補 |
| F24 | fork 一節沒提短連結 | 已補 |
| F9 | 檔頭「create-wxl's setup record」只說對一部分 | 不改。C9 要求保留，測試釘住 |
| F18 | 連結也會讓 `create:translation` 等指令停下 | 不改。C2 只要求這幾個指令，句子沒有說錯 |
| F21 | `docs/agents/language.md` 說 skill 用英文，這兩份是中文 | 不改。既有狀況；整份改寫超出這張票，列為候選票 |
| F23 | 語系清單與拒絕清單散在多處 | 不改。文件各自要給不同讀者看；檢查腳本會查拒絕清單 |

## 第 4 輪：整體

範圍 `a6307b5..ce9f7d0`，重點是三塊之間的接縫。沒有 high。Spec 逐列對照 F1～F16、H1～H8、L10～L13 與各項決策：除 C4、C9 存疑外都成立；另外推演兩個旗標、`range.json`、首頁、舊版面、dry-run、三種 `--host` 的組合，沒有找到行為不符 spec 的。

### Spec：12 項（low 10、資訊 2）

| # | 發現 | 處置 |
|---|---|---|
| S1 | 照 skill 先 commit 說明頁時，hook 會把 `_redirects` 換回舊主語系的版本並印出提醒 | 已改：只寫「同一個 commit」 |
| S2 | 有未追蹤的題目時，commit 會換掉 `_redirects`，提醒寫「不要手改」 | 不改。spec 的 L10 已寫明，hook 不在這張票 |
| S3、S5 | skill 沒有 `A7:`、寫入失敗的出路；預覽之前就寫入了說明頁 | 已改 |
| S4 | 「只有 `create:challenge` 與 hook 會重新產生 `_redirects`」少列了寫入者 | 不改。這是 0007 的標準句 Z1／E1，spec 寫明不動，測試也釘住 |
| S6 | rebrand 過的靶場照第 2 步做會得到參數錯誤 | 已改，指向自己編輯的做法 |
| S7 | 指令表那一列沒寫 `--rebrand` 會拒絕它（C4） | 已補 |
| S8 | dry-run 也會印「range.json is new」 | 不改。Reading 6：dry-run 的警告和真正執行相同；`fork:init` 所有警告都這樣 |
| S9 | 「No tree walk」字面不準（C9） | 已改成「No tree-wide rewrite」 |
| S10 | 首頁的路徑上是 FIFO 時會卡住 | 不改。既有行為，只有刻意做的樹會遇到；列入已知問題 |
| S11、S12 | 同一棵舊版面的樹有兩種訊息；create-wxl 的 CW-E12 內容改變 | 不改。都是 spec 的設計 |

### Standards：28 項（medium 1、low 27）

| # | 發現 | 處置 |
|---|---|---|
| 19（medium）、25 | skill 的 `A11:` 例子在帶 `--site-name` 時不對，也沒有 `A7:` 的出路 | 已改 |
| 1、2、3、5、6、7、11 | 註解不實、不完整或斷行不良 | 已改 |
| 12 | 六個 dry-run 拒絕案例和 `expectRefusal` 重複 | 已刪，每個拒絕案例本來就跑兩種 |
| 16 | 三個「沒有改寫」的案例沒有固定修改時間 | 已改 |
| 18、27 | 撇號與斷行不一致 | 已改 |
| 20、26 | 「原本的全部參數」對 create-wxl 的靶場沒有定義；skill 沒提醒帶齊 | 已改 |
| 21、22、23 | commit 順序兩種說法；沒寫翻譯首頁也會讓執行停下；「上面」有歧義 | 已改 |
| 24 | 同 S4 | 不改 |
| 4、15 | 檔頭與測試寫死語系清單 | 不改。加語系時那幾個案例會轉紅，提醒一起改；訊息要和標準字串逐字比對 |
| 8、9、13、14 | 只用一次的小函式、資料形狀不一、兩套快照 helper、同一列的案例分散 | 不改。判斷題；每個案例都以列號命名，`-t H4` 就找得到 |
| 10 | 同 S8 | 不改 |
| 17 | 以 root 在 macOS 執行時，刪不掉資料夾的前提不確定 | 不改。CI 不以 root 執行 macOS；若前提不成立，案例會轉紅，不會假綠 |
| 28 | UP-A12 的清單不含這兩個檔案 | 不改。spec「Checked and not changed」寫明 |
