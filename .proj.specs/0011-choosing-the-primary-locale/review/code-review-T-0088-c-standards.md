# T-0088 第 6 階段審查原文：第 3 輪，塊 C，Standards

`harness-reviewer` 在 2026-12-27 對 `9ee49ff..09911ce` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

## Standards 面向審查報告：T-0088（base 9ee49ff → HEAD 09911ce）

**範圍：** 審查範圍與 manifest 一致，只含已 commit 的內容。工作樹與 index 都是乾淨的，也沒有 untracked 檔案。兩份 SKILL.md 在 diff 裡的 blob 都是 `81203a6..084ee17`，所以確定逐位元組相同（G4 成立）。

**對照過的程式：** `scripts/fork-init.ts`（第 1141–1245 行、第 1592–1747 行）、`scripts/generate-redirects.ts`（`redirectsFor`、`refuseLinkedTarget`、`numericRules`）、`.vitepress/source-layout.ts:131`（`checkSourceLayout`／PL-E10）、`scripts/create-translation.ts:137-157`、`scripts/pre-commit.sh`（PRESCREEN 含 `range.json`），以及 `package.json` 的 `build` script。

**確認屬實的陳述：**
- 沒帶 flag 就不寫 `range.json`。
- 檔案不存在時建立只有一個 key 的檔案；檔案存在時只改這個 key，`upstream` 原封不動。
- 帶 flag 時會重新產生 `_redirects`。
- `--site-name` 只要求主語系的首頁；主語系依序看 flag、`range.json`，都沒有就是 `zh-TW`。
- 舊版面的 `platform/index.md` 會擋下 `--site-name`。
- `_redirects` 或 `platform/public` 是連結時，`redirects:generate`、`build` 與帶 flag 的 `fork:init` 都會停下。
- 換了主語系之後，`create:translation` 會拒絕建立新主語系的說明頁（第 151 行）。
- `fork:init` 不檢查缺不缺說明頁。
- `--rebrand` 會拒絕 `--primary-locale`。

---

### 發現

**F1｜medium｜信心：高**
- **位置：** `.claude/skills/wxl-fork-init/SKILL.md:57`（`.agents` 同一行）
- **違反：** skill 的指示要能照著做；同一份 skill 前後互相矛盾。
- **引用：** 「主語系要另外用一次不帶 `--rebrand` 的執行來設定」
- **證據：** 這次「另外的執行」就是 A 模式，但 skill 沒說要帶哪些參數。
  - 不帶 `--host` 時，只要 `deploy.yml` 不存在就會裝回 GitHub Pages workflow（README.md:336 例外 (a)）。同一段卻要 Cloudflare Pages 的 B 模式靶場手動刪掉這份 workflow，所以下一次執行會把它裝回來。
  - 帶 `--host` 時，A9 會被還原成上游那一行，和 B 模式「base path 只能用 `--base` 決定」衝突。
  - 也沒說這次執行要排在 rebrand 之前還是之後，以及 B 模式到底要不要問主語系那一題（決策段標的是「A 模式」）。
- **影響：** agent 照著做，可能替 Cloudflare Pages 靶場裝回沒用的 workflow，或改掉 base 的寫法。

**F2｜medium｜信心：高**
- **位置：** `README.md:246`、`README.en.md:259`
- **違反：** 陳述不完整，會誤導讀者；也和同一份文件裡「每次執行都要帶齊參數」的規則脫節。
- **引用：** 「用 `pnpm fork:init --primary-locale <語系代號>` 記下主語系（`--author` 等必要參數照樣要帶）」
- **證據：** 這裡只提必要參數，沒提「帶上靶場原本的全部參數」，也沒提先 `--dry-run`。「之後改主語系」第 2 步（README.md:259）有這兩句，這一點卻沒有。Cloudflare Pages 靶場的老師照這句只帶 `--author --repo --primary-locale`，就會碰到例外 (a)，裝回 GitHub Pages workflow。
- **影響：** 讀者照最短的那句操作，部署設定會被改掉。

**F3｜medium｜信心：中**
- **位置：** `SKILL.md:51`
- **違反：** skill 的指示有歧義，條件判斷不了。
- **引用：** 「靶場裡已經有題目、而選的語系和目前記著的不同時」
- **證據：** 沒有 `range.json`，或檔案裡沒有 `primaryLocale` 的靶場，「目前記著的」什麼都沒有，但實際的主語系是 `zh-TW`（`DEFAULT_PRIMARY_LOCALE`）。agent 判斷不了選 `en` 算不算「不同」。上游 fork 正好就是這個情況。
- **建議：** 寫成「目前的主語系（`range.json` 的 `primaryLocale`，沒有就是 `zh-TW`）」。
- **補充：** spec K5 的條件是「a range that has challenges」，skill 多加了「選的語系不同」這個條件。我判斷這是合理的收窄，但和 spec 字面不同，請確認。

**F4｜medium｜信心：高**
- **位置：** `SKILL.md:52`
- **違反：** 使用者的每一種回覆都要有對應。
- **引用：** 「請使用者讀 README「之後改主語系」一節，確認接受裡面列的代價。」
- **證據：** 沒寫使用者不接受時怎麼辦：改回 `none`、重新選語系，還是中止。

**F5｜low–medium｜信心：高**
- **位置：** `scripts/fork-init.ts:31-32`
- **違反：** 註解內容不實（這行是這次改的）。
- **引用：** 「`--rebrand cannot be combined with --host, --origin, --site-name or --primary-locale (A mode's flags are rejected in B mode).`」
- **證據：** 舊句是「A mode's **new** flags」，這次刪掉了 new。`--author`、`--repo`、`--base`、`--name`、`--description`、`--dry-run` 在 B 模式都照用，所以「A 模式的 flag 在 B 模式都被拒絕」不成立。
- **影響：** 讀程式的人會誤解 B 模式可以用哪些參數。

**F6｜low–medium｜信心：高**
- **位置：** `README.md:256-260`、`README.en.md:269-273`（「之後改主語系」第 1 步）
- **違反：** 陳述不完整。
- **證據：** `redirectsFor` 會先用新主語系跑 `checkSourceLayout`（generate-redirects.ts:409-411）。新主語系沒有首頁時會出現 PL-E10，`fork:init` 以 `A11: platform/public/_redirects: PL-E10…` 停下；PL-E07～E09 的版面問題也會擋下。D9 現在允許靶場拿掉翻譯語系的首頁，所以這種情況會發生，但第 1 步只要求補齊說明頁。skill 的前置步驟也沒提首頁。另外，錯誤訊息的前綴寫的是 `_redirects`，讀者容易誤判是哪裡出問題。

**F7｜low–medium｜信心：中**
- **位置：** `README.md:250`、`README.en.md:263`
- **違反：** 句子有歧義，可能讓人推論出不實的結論。
- **引用：** 「沒帶 `--primary-locale`、`range.json` 又不能用時，它會停下，什麼都不改。」
- **證據：** 帶 `--primary-locale` 時，不是一般檔案、不是 JSON、不是物件的 `range.json` 一樣會以 A10 停下（`readRangeJson`，fork-init.ts:1157-1172）。只有 `primaryLocale` 的值錯的情況會被直接蓋掉。這句容易被讀成「帶 flag 就能修好任何不能用的 `range.json`」。
- **連帶問題：** 接下來那句「還留著舊版面的 `platform/index.md` 時也會停下」（en：「So does…」）緊接在「沒帶 `--primary-locale`」後面，讀者可能以為也只在沒帶 flag 時才擋。程式裡這項檢查只看有沒有 `--site-name`（第 1615-1629 行）。

**F8｜low–medium｜信心：高**
- **位置：** `SKILL.md:102`
- **違反：** 這次改過的句子，讓緊接的既有句子在新情境下變成假話。
- **引用：** 「根目錄的 `range.json`（設定紀錄）的 `upstream` 是例外：兩種模式都不會改寫它，所以它的上游 slug 在 A 模式對整庫跑 `-- .` 時、以及 B 模式的 residual inventory 裡都會出現…這個靶場的 rebrand 因此會一直顯示未完成。」
- **證據：** 括號拿掉了「create-wxl 建立靶場時寫入的」，但 `fork:init --primary-locale` 建立的 `range.json` 只有 `primaryLocale`，沒有 `upstream`，也沒有 slug，不會出現在 inventory 裡。後半句「都會出現」「會一直顯示未完成」只對 create-wxl 建立的靶場成立。
- **其他：**
  - Overview 第 15 行還保留著「用 create-wxl 建立的靶場例外」，兩處說法要讀者自己對起來。
  - 同一句裡兩個「它」，一個指 `upstream`，一個指 `range.json`，代名詞有歧義。

**F9｜low｜信心：中**
- **位置：** `scripts/fork-init.ts:49`（沒改到的既有句子）
- **引用：** 「`a root range.json (create-wxl's setup record) is never rewritten in B mode`」
- **證據：** 現在 fork 裡的 `range.json` 也可能是 `fork:init` 建的，括號只說對了一部分。這句被 `create-wxl/test/upstream-config.test.mjs:399` 釘住，C9 也要求保留，所以可能是刻意的。列出來讓使用者決定要不要一起改測試。

**F10｜low｜信心：高**
- **位置：** `scripts/fork-init.ts:35`（以及沒在這次 diff 裡的第 1524 行）
- **違反：** 註解前後自相矛盾。
- **引用：** 「`A (default) rewrites only the identity anchors (traceability.md's A1-A9):` … `and, only with --primary-locale, A10 (range.json) and A11`」
- **證據：** 括號寫 A1–A9，下面的清單卻列到 A10、A11，而且 A10、A11 是 spec 0011 的 traceability.md，不是同一份。C9 要求「the sentences on … A1–A9 being all that changes … say what D6, D7 and D9 do」，這個括號沒有跟著改。另外 `range.json`、`_redirects` 都不是「identity anchor」。

**F11｜low｜信心：高**
- **位置：** `README.md:250`（「有就一起改名」）、`README.en.md:263`（「is renamed too」）、`fork-init.ts:25`（「a translation's is renamed when it does」）
- **違反：** 用字有歧義。
- **證據：** 實際改的是首頁 hero 的靶場名稱，不是檔名。「首頁…改名」「home page is renamed」容易被讀成改了檔名。README.md:367、README.en.md:372 那段寫的是「一起改」「設定靶場名稱」，比較清楚。

**F12｜low｜信心：中**
- **位置：** `README.md:258`（「用 `pnpm create:translation …` 開頭」）、`SKILL.md:55`（「不要放一份沒翻譯的說明頁充數」）
- **違反：** 和 GLOSSARY 用詞不一致。
- **證據：** GLOSSARY 已經有「翻譯骨架」這個詞條（第 431 行），正好指 `create:translation` 產生、還沒翻譯的說明頁。這兩處卻寫「開頭」「沒翻譯的說明頁」。「用…開頭」作為「以…起頭建立」也不太順。
- **補充：** README 第 1 步沒提要刪掉提示段落；skill 有寫「刪掉提示段落」。

**F13｜low｜信心：高**
- **位置：** `SKILL.md:89-91`（Anti-patterns 的 Why）
- **違反：** 以偏概全。
- **引用：** 「hook 擋下，是因為有題目缺主語系的說明頁。」
- **證據：** hook 也會因為 PL-E08 版面問題、題目驗證失敗、說明頁沒有題目宣告等原因擋下（pre-commit.sh:30-36）。✅ 那一行已經寫成「換主語系造成的，…」，Why 卻寫成全稱句。

**F14｜low｜信心：中**
- **位置：** `README.md:259-260`、`README.en.md:272-273`
- **違反：** 指示不完整。
- **證據：**
  - 第 3 步「把這兩個檔案一起 commit」只講 `range.json` 與 `_redirects`。但第 2 步明說「其他參數也會照樣套用」，dry-run 可能列出其他檔案（workflow、README 錨點、`package.json`），那些檔案怎麼處理沒說。
  - 檔案不存在時第 2 步其實是「建立」，不是「改」。
  - 「靶場原本的全部參數」對互動建立的 create-wxl 靶場可能沒有紀錄可查（GLOSSARY：設定值只記主語系）。

**F15｜low｜信心：中**
- **位置：** `README.md:283`、`README.en.md:296`（「搬到語系資料夾」第 7 步的替代做法）
- **違反：** 和第 2 步的警示不一致。
- **證據：** 這裡也是「帶靶場原本的參數執行 `pnpm fork:init`」，同樣會重新套用其他參數，卻沒有「之後改主語系」第 2 步那句先 `--dry-run` 的提醒。原本用 `--rebrand` 的 fork，「原本的參數」本身就會被拒絕。

**F16｜low｜信心：中**
- **位置：** `GLOSSARY.md:384`（設定紀錄）
- **違反：** 定義的語意稍微誇大，也有歧義。
- **引用：** 「其他已經建好的靶場，由改寫身分的指令替老師記下主語系，那道指令只寫這一項；老師也可以自己記。」
- **證據：**
  - 「由…替老師記下」讀起來像會自動發生，實際上要老師帶 flag 執行才會。
  - 「那道指令只寫這一項」可能被讀成這道指令整體只寫一項，實際上它會改很多檔案，只是在設定紀錄裡只寫這一項。
  - 用詞上，GLOSSARY 寫「改寫身分的指令」，README 標題是「改寫專案身分」，兩邊不一致；既有詞條原本就這樣寫，只算輕微。

**F17｜low｜信心：中**
- **位置：** `GLOSSARY.md:387`
- **違反：** GLOSSARY 自己的慣例：【已為假的舊說法】要引用舊句。
- **引用：** 「【已為假的舊說法】「已經建好的靶場，主語系只能由老師自己記進去」」
- **證據：** 舊定義原文是「其他已經建好的靶場，主語系由老師自己記進去」，沒有「只能」。引號裡的文字不是原句，讀者在 git 歷史裡搜不到這句。

**F18｜low｜信心：中**
- **位置：** `README.md:251`、`README.en.md:264`
- **違反：** 列舉不完整。
- **證據：**
  - 列了 `redirects:generate`、`build`、帶 flag 的 `fork:init`，但 `create:translation` 與 `create:challenge` 也走 `writeRedirects`，遇到連結一樣會停下。`create:translation` 會先寫入骨架，再以 exit 2 結束（create-translation.ts:18）。這兩個指令正好是第 1 步要用的。
  - 實際的檢查範圍是「不是一般檔案／不是資料夾」，比「符號連結」寬。句子沒有說錯，只是涵蓋得比程式少。

**F19｜low｜信心：中**
- **位置：** `SKILL.md:39`、`SKILL.md:50`
- **違反：** 回覆對應不夠明確。
- **證據：** 「只接受 `A` 或 `B`」「`none`」都沒說大小寫怎麼算。照字面，`a`、`None`、`zh-tw` 都會被再問一次，可能讓使用者困惑；如果本意就是嚴格比對，建議明寫。主語系那一題也沒有像 A/B 那樣給出問題區塊的範本，Step 1 的 **Verification** 也沒列「已取得主語系回覆」，agent 有可能直接跳過這一題。

**F20｜low｜信心：中**
- **位置：** `SKILL.md:54`
- **違反：** 指示沒說清楚由誰執行。
- **引用：** 「逐題執行 `pnpm create:translation …`，翻譯內容、刪掉提示段落」
- **證據：** 沒說清楚翻譯要由 agent 做，還是交給使用者或出題者，也沒指向任何翻譯或出題的 skill。這可能是一大段創作工作。

**F21｜low｜信心：高**
- **位置：** 兩份 `SKILL.md` 的新增段落（第 39、41、49-55、69、89-91 行）
- **違反：** `docs/agents/language.md:10`：`.agents/skills/*/SKILL.md`、`.claude/skills/*/SKILL.md` 一律用 **English**。
- **證據：** 這份 skill 原本就以中文為主，屬既有的不合規。這次又加了更多中文規範內容，選單裡也還是中英混用（「Please reply with `A` or `B`.」）。列出來讓使用者決定是否另開工作處理。

**F22｜low｜信心：中**
- **位置：** `.proj.specs/OPEN-QUESTIONS.md:830-836`
- **證據：**
  - 上一則 2026-12-11 的 update 指向 traceability 時附了行號（`traceability.md:40`），這則只寫檔名，沒有附 Overridden contracts 那一列的行號，證據粒度前後不一致。
  - 「create-wxl now write…records it in every range it creates」指的是 repo 裡的程式；已發布的 create-wxl（≤4.0.0）不會寫。README 對這點都附了「需要 4.0.0 之後的發布版」，這裡沒有附。

**F23｜low｜判斷題（smell：Shotgun Surgery）｜信心：中**
- **位置：**
  - 語系清單寫死成 `en`／`zh-TW`：`SKILL.md:50`、`fork-init.ts:15`（`[--primary-locale en|zh-TW]`），README 多處也是。
  - 「`--rebrand` 拒絕的 flag 清單」：README.md:336、README.en.md:349、SKILL.md:41、SKILL.md:57、fork-init.ts:31。
- **證據：** 這兩份清單各自重複了好幾處。下一個 epic 加語系（例如 ja），或 `--rebrand` 再拒絕一個 flag，都得分頭修改。`checks-T-0088.py` 的 `refusals()` 只檢查有沒有出現 `--primary-locale`，抓不到之後的遺漏。

**F24｜low｜信心：低**
- **位置：** `README.md:325`、`README.en.md:338`（fork 一節的功能總述）
- **證據：** 「依 `--primary-locale` 記下主語系（沒帶就不動）」沒提會重新產生 `_redirects`，也沒提新建的 `range.json` 要 commit。指令表與設定紀錄一節有寫，但這一段是 fork 流程的主要說明，資訊比另外兩處少。

---

### 沒有發現問題的項目
- 兩份 README 的意思逐句一致，除了上面已經列出的共同問題。
- 只有一處小差異：README.md:247 的「剛建立的」沒說是誰建立的，en 版寫的是「it has just created」。影響很小。
- 新句子沒有中國大陸用語。
- GLOSSARY 新定義行沒有數字、反引號或檔名。數字只出現在 `_Avoid_` 行，而檢查本來就會略過這些行。
- 測試的修改（`upstream-config.test.mjs:404-406`）和 D22／K5 的句子一致；新增的 `not.toContain` 也能防止舊句子回來。
- OQ-020 的 status 維持 open。

**相關檔案：**
- README.md
- README.en.md
- .claude/skills/wxl-fork-init/SKILL.md
- .agents/skills/wxl-fork-init/SKILL.md
- GLOSSARY.md
- .proj.specs/OPEN-QUESTIONS.md
- scripts/fork-init.ts
- scripts/generate-redirects.ts
- .vitepress/source-layout.ts
- scripts/create-translation.ts
- create-wxl/test/upstream-config.test.mjs
