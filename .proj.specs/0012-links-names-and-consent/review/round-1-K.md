# Epic 0012 對抗式審查，軸 3：契約衝突（K），第 1 輪

審查版本：`spec.en.md` 5306f765、`traceability.md` a8d206c6；repository HEAD 65c2a20（程式碼等同 `main` c342057）。我只讀檔，沒有執行任何指令或測試。底下的「直接讀到」指我在檔案裡親眼看到的內容，「推論」是我由程式碼推出、沒有實際跑過的結論。

**總結：** 6 個 P1，20 個 P0 以外的 P2，沒有 P0。P1 大多屬於同一型：spec 改了既有契約或既有測試寫明的行為，卻沒列進「Overridden contracts」。依凍結 prompt，覆寫必須明說，所以這些都是「沒有說出來的覆寫」。

---

## P1

**K-1　預覽與正式執行的警告「必須相同」這條契約被默默推翻**
- **位置：** traceability.md:56（D13）、:178-190（雙時態表）；spec.en.md:76
- **違反的契約：** 0004 T56（`.proj.specs/0004-stateless-engine/traceability.md:255`）寫明 `--dry-run` 要產生「same errors and warnings as a real run」。
- **證據（直接讀到）：**
  - `tests/unit/scripts/fork-init.test.ts:4417-4423` 斷言 `new Set(dry.warnings)` 等於 `new Set(real.warnings)`。
  - `:5645-5647` 斷言 `dry` 等於 `{ ...real, message }`。
  - D13 卻要求預覽改用另一種時態，例如 `would be removed` 對 `removed`、`range.json would be new` 對 `range.json is new`。這兩組字串目前都是 engine 的 `warnings`（`scripts/fork-init.ts:1606-1608`、`:1827`、`:1851`）。
  - Overridden contracts（traceability.md:295-316）沒有列出 0004 T56，也沒有列出這兩個測試。
- **影響：** 照 spec 實作，T56 的兩組測試必定失敗。實作者得自己決定是改測試，還是把時態移到 CLI 層、讓 engine 的 `warnings` 維持相同。兩種做法都合理，但 spec 都沒寫，造出來的東西會不一樣。
- **信心：** 高
- **建議：** 在 Overridden contracts 加一列 0004 T56 與這兩個測試。同時寫明時態是 engine 的 `warnings` 在分，還是只有 CLI 印的時候才分。

**K-2　CLI stdout 格式契約與「rebrand 測試全數不變」被默默推翻**
- **位置：** traceability.md:176、:180-181、:188（FL1 與清單行格式）
- **違反的契約：**
  - 0004 T58（`0004/traceability.md:257`）：`Changed files:` 底下每個路徑各占一行，而且 rebrand 模式的 stdout 是「today's」。
  - 0004 T51（`:250`）：「Every existing rebrand test passes unchanged」。
- **證據（直接讀到）：**
  - `tests/unit/scripts/fork-init.test.ts:4800-4822` 的 `composeExpectedStdout` 逐 byte 重建成 `  ${f}`。
  - `:4908-4915` 要求 rebrand 的 stdout 和它完全相等。
  - `:4901` 用 `stdoutLines.indexOf(\`  ${f}\`)` 找路徑行。
  - 新格式 `  changed  <path>`、預覽的新標題，以及 B 模式新增的 FL1 行，都會讓上面的測試失敗。這些契約都沒有列進覆寫表。
- **影響：** 同 K-1。另外 T51 的保證本來就是「B 模式行為不變」，這是被推翻的主要對象。
- **信心：** 高
- **建議：** 把 0004 T51、T58 與上列測試列進覆寫表，寫明 B 模式的 stdout 改了哪些地方。

**K-3　「懸空連結算不存在」被 A0 推翻，卻沒有列出**
- **位置：** traceability.md:400（L5：「dangling」→ A0）、:305（覆寫表只列了 H5 的「could not be read」那一半）
- **違反的契約：**
  - 0011 H5（`0011/traceability.md:485`）寫的是「a dangling link counts as missing (revision 4.9)」。
  - 0011 D9（`:70`）說翻譯語系的首頁「skipped when it does not [exist]」。
- **證據（直接讀到）：**
  - `scripts/fork-init.ts:1639-1647` 用 `statSync(throwIfNoEntry:false)`，懸空連結會被當成不存在，翻譯語系的首頁就跳過。
  - 現有測試 `tests/unit/scripts/fork-init.test.ts:6206-6215`「H2: a translation's page is a dangling link」要求 exit 0，並且連結保持原狀。
  - 依 L5，同一個情況改成 A0、exit 1。
- **影響：** 一條明文契約和它的測試被推翻，卻沒說出來。用 `--site-name` 而翻譯語系首頁是懸空連結的老師，原本可以成功，之後會被擋下。
- **信心：** 高
- **建議：** 覆寫表的 0011 D9/H5 那一列，補上「dangling link counts as missing → A0」，並點名這個測試。

**K-4　暫存路徑的 A0 文字沒有說出狀態，`unknown` 時還宣稱知道得比實際多**
- **位置：** traceability.md:175（FA0 states：暫存路徑在 `absent`、`readable` 以外的任何狀態，一律印 `is in the way of a temporary file; remove it`）、:405（L10）
- **違反的契約：** ADR-0011:12-13 要求訊息「names the path and the state, and never one that claims to know more」。spec.en.md:137 自己也說「ADR-0011 is what D8 and D11 implement」。
- **證據：**
  - 直接讀到：四種狀態（`link`、`irregular`、`unreadable`、`unknown`）共用一句話，沒有說出是哪一種。
  - 推論：`unknown` 的意思是 `lstat` 失敗、碼不是 ENOENT，例如上層資料夾可以 `lstat` 但不能搜尋（EACCES），或 ELOOP、ENAMETOOLONG。這時根本不知道那裡有沒有東西，「in the way… remove it」卻宣稱那裡有東西擋著。
- **影響：** 這正是 ADR-0011 寫明要擋掉的訊息型態：epic 0011 曾經叫老師刪掉一個指令自己沒做出來的資料夾。
- **信心：** 中高
- **建議：** 暫存路徑也用一般的狀態字串（`is a symbolic link`、`could not be checked (<code>)` 等），再另外附一句「這裡是暫存檔的位置」。

**K-5　fork:init 引數的引號形式，和 0004 T48/T46 及其測試互相衝突，寫法也有兩種讀法**
- **位置：** traceability.md:287（X18：arguments「quoted with `JSON.stringify` today」→「quoted or plain as printed today」）
- **違反的契約：** 0004 T48（`0004/traceability.md:247`）寫的是「quoted with `JSON.stringify`」。
- **證據（直接讀到）：** `tests/unit/scripts/fork-init.test.ts:1033-1058` 對 `'\u202E'`、`'a\u2028b'`、`'\u200B'`、`'\u00AD'`、`` `a\uFEFFb` `` 斷言 `err.message` 含有 `JSON.stringify(value)`。`JSON.stringify` 不會跳脫這幾個字元，會原樣印出。
- **影響：**
  - 把「as printed today」讀成照舊用 `JSON.stringify`，就違反 AC-15（輸出裡不能出現跳脫集合的碼位）。
  - 讀成改用共用的跳脫函式，就推翻 T48 與上面的測試，而這一點不在覆寫表裡。
  - 兩個照字面實作的人會做出不同的結果。X3 對 `create:translation` 明說「quoted, by the shared function」，X18 卻沒有這樣寫。
- **信心：** 高
- **建議：** X18 照 X3 的寫法改成「quoted, by the shared function」，並把 0004 T48 與上面的測試列進覆寫表。

**K-6　V8 的「with the same line」做不到，因為 L1 的 reason 只印檢查標籤**
- **位置：** traceability.md:492（V8：L1 與 hook 第一步拒絕時「with the same line」）
- **違反的接縫：** S6 現有的 L1 輸出契約。`scripts/challenge-verify.ts:296-298` 失敗時的 reason 是 `validate failed: ${failedLabels}`，只有標籤（直接讀到）。
- **證據（直接讀到）：** hook 印的是 `  - ${c.label}: ${c.message}`（`scripts/challenge-lint-staged.ts:96-103` 與 `:144-148`），兩邊不可能是「同一行」。spec 沒有任何地方說要改 L1 的 reason 格式。E9 又要求不在變更清單裡的文字逐 byte 不變。
- **影響：** 照字面，要嘛偷偷改 L1 的輸出、違反 E9，要嘛 V8 不通過。
- **信心：** 高
- **建議：** 改寫成「同一個檢查（`flag-shape`）失敗」。或者明定 L1 的 reason 改為帶出訊息，並列為覆寫。

---

## P2

**K-7　NM4 用了詞彙表列為避免的「challenge name」**
- **位置：** traceability.md:163（NM4 文法句：`<"slug"> is not a challenge name: …`）
- **違反的規則：** `GLOSSARY.md:77`（slug 條目的 `_Avoid_: challenge id、challenge name、題目代號`），以及 AGENTS.md:30-31（為介面字串命名之前先讀詞彙表）。
- **證據：** 直接讀到上述原文。NM4 是會被測試整句比對的標準字串。另外，同一條文法規則在三個地方有三種寫法：`create-challenge.ts:123` 寫「Must be kebab-case…」，generator 寫「is outside ^…$」，NM4 又是一種。
- **影響：** 被避免的詞會被凍結進介面和測試。
- **信心：** 高
- **建議：** 改成「is not a valid slug」之類，順便統一三處的文法措辭。

**K-8　NM3 無條件宣稱編號短連結繼續有效，和 README 衝突**
- **位置：** traceability.md:162（NM3：「numbered short links go on working」）
- **違反的契約：**
  - `README.md:349`：「短連結只在 Cloudflare Pages 上有效……在 GitHub Pages 的靶場上，短連結開不到題目」。
  - `GLOSSARY.md:83`：number 條目限定在「在短連結開得到題目的靶場上」。
- **證據：** 直接讀到。NM3 不分部署主機，一律印出。
- **影響：** GitHub Pages 的老師會被告知「編號短連結繼續有效」，但那些連結本來就開不到題目。他們實際發出去的是帶 slug 的題目頁網址，改名之後會失效。
- **信心：** 中高
- **建議：** NM3 加上「on Cloudflare Pages」，或改成「numbered short links keep pointing at it」。

**K-9　NM3 的改名步驟漏了 exploit spec 的路徑**
- **位置：** traceability.md:162（NM3）、:362（N13：「every entry passes」）
- **違反的契約：** `AGENTS.md:102` 列出的版面 `tests/challenges/<slug>.spec.ts`。
- **證據：** `scripts/challenge-verify.ts:347-350` 中，L3 依 slug 找 spec，找不到就失敗（直接讀到）。NM3 只叫老師改宣告資料夾與說明頁資料夾。D3 的入口也不含 `challenge:verify`，所以 N13 看不到這個缺口。
- **影響：** 照著訊息改名之後，L3 會失敗：`spec not found`。
- **信心：** 中
- **建議：** NM3 補上 `tests/challenges/<slug>.spec.ts`（有的話一起改名）。

**K-10　覆寫表裡三列引錯出處**
- **位置：** traceability.md:302、:303、:309
- **違反的規則：** 凍結 prompt 要求「Name the conflicting document and line」。
- **證據（直接讀到）：**
  - (a) 「0004 T2 (a read failure … is not caught)」：0004 T2 其實是「doc anchor 不存在或沒出現 → 警告」（`0004/traceability.md:201`）。「讀取失敗不攔」這條規則寫在 `scripts/fork-init.ts:546` 的註解。
  - (b) 「0004 T55 (a link left at a temporary path is removed)」：T55（`:254`）沒有提到連結。這條規則寫在 `scripts/fork-init.ts:667-679` 的註解。
  - (c) 「0007 Y-rows」：0007 的 traceability 沒有 Y 列。實際的契約是 0010 Y69 的測試 `tests/challenge-lint-staged.test.ts:177-195`（`localhost` 讓 `hasErrors` 為 true），以及 `scripts/challenge-lint-staged.ts:8-9` 的註解。
- **影響：** 處置時會去錯的文件找；真正會壞的測試（0010 Y69）沒有被點名。
- **信心：** 高
- **建議：** 改成正確的出處。

**K-11　0010 D140 的其他條文被改了，卻沒列出**
- **位置：** traceability.md:299（覆寫列只寫「C0, DEL, C1 and lone surrogates → D17's set」）、:285（X16）、:290（X21）
- **違反的契約：** 0010 D140（`0010/traceability.md:199`）明文寫了三件事：
  - PL-E13～PL-E18「print their paths and `<keys>` bare」。
  - 「Bidirectional formatting characters are printed as they are」。
  - hook 的「other lines keep raw names (TB-S4)」。
- **證據：** 直接讀到。X16 把 PL-E13～E18 改成 plain form（會跳脫），X21 也改了 hook 的路徑。
- **影響：** 三條明文規則被改，覆寫表看不出來。
- **信心：** 高
- **建議：** 擴充這一列的「Was」欄，把這三條都寫進去。

**K-12　create-wxl 對落單 surrogate「不扣留指令」的明文規則被 D20 推翻**
- **位置：** traceability.md:63（D20）、:301
- **違反的契約：** `create-wxl/src/text.mjs:5-9` 的註解：落單 surrogate「NOT a reason to withhold a copyable command」（review finding C-09）。另見 `:104-112`。
- **證據：** 直接讀到。D17 的集合含 Cs，D20 會因此扣留指令。覆寫列只寫「C0, DEL, C1」。
- **影響：** 一條有出處的設計決定被推翻，覆寫表裡看不出來。
- **信心：** 中
- **建議：** 覆寫列補上 C-09，並說明理由。

**K-13　A0 排在最前，和 0011 D25 的「whatever else is there」衝突**
- **位置：** traceability.md:51（D8：A0 在任何其他檢查之前）、:120
- **違反的契約：** 0011 D25（`0011/traceability.md:86`）：「When `platform/index.md` exists, A7 reports it, whatever else is there」。
- **證據：** 推論：同時有 `platform/index.md`，而某個首頁是連結時，會先報 A0，而不是 D25 的 A7。覆寫表沒有列。
- **影響：** 低。舊版面的提示被延後到下一次執行才出現。
- **信心：** 中
- **建議：** 列為覆寫，或讓 D25 的檢查排在 A0 之前。

**K-14　「其他句子兩欄相同」和現有的摘要行不符**
- **位置：** traceability.md:190
- **違反的契約：** 現有程式碼與測試。`scripts/fork-init.ts:1927-1931` 預覽印 `dry-run: N file(s) would change`，正式執行印 `fork:init done — N file(s) changed`。`tests/unit/scripts/fork-init.test.ts:4419` 釘住了預覽那一句。
- **證據：** 直接讀到。這一句不在雙時態表裡，而 :190 說其他句子「the same in both」。另外，D13 的動作分成 create、change、delete，摘要卻把刪除也算進「changed」。
- **影響：** 實作者不確定摘要要不要改。
- **信心：** 高
- **建議：** 把這一句加進雙時態表，或明說保留現狀。

**K-15　「兩棵 skill 樹逐 byte 相同」和 runtime.md 的調校原則衝突，也沒有要求跑 verify-project**
- **位置：** traceability.md:447（C1）、:503（V19）；spec.en.md:80
- **違反的契約：**
  - `docs/agents/runtime.md:10-15`：同名 skill「may be worded differently per tree」，各依自家的 prompting 指引調校。`CLAUDE.md` 也寫明 `.claude/skills/` 是「Claude-tuned copy」。
  - `runtime.md:49-50`：改了 skill 之後要跑 `python3 scripts/verify-project.py`。
- **證據：** 直接讀到。0011 K1、K5 已有同樣的先例，但 0012 沒有把它當成覆寫寫出來。0011 K6 要求跑 verify-project，0012 的 C 列與 V 列都沒有這一項。
- **影響：** 低。之後若要為 Codex 調校，就會和 AC 衝突。
- **信心：** 中
- **建議：** 明說這是刻意凍結、覆寫 runtime.md 的原則，並在 C 列、V 列加一列 verify-project。

**K-16　「finding」和既有用法撞名，也沒有進詞彙表**
- **位置：** traceability.md:31（「blocking finding / hint」）、:512（X-2：「findings fail, hints do not」）
- **違反的契約：**
  - `docs/adr/0005-security-review-expected-findings.md:9-11`：「A finding is **expected** — recorded, never blocking」。
  - AGENTS.md hard rule 6：「Intended vulnerabilities are not findings」。
  - AGENTS.md:30-31：新增的詞要同一次變更寫進 `GLOSSARY.md`。
- **證據：** 直接讀到。spec 的 finding 一律會擋；ADR-0005 的 expected finding 一律不擋。CONTRIBUTE.md 與 skill 會對老師使用 finding 和 hint 這兩個詞。
- **影響：** 讀 CONTRIBUTE 的人會和安全審查的 finding 混淆。
- **信心：** 中
- **建議：** 換個名稱（例如 blocking problem），或在 GLOSSARY 立詞條並在 `_Avoid_` 註明撞名。

**K-17　spec 與 traceability 對 ADR-0005 的說法不一致**
- **位置：** spec.en.md:137（「ADR-0005 stands: a challenge's own `localhost` is part of the lesson」）、traceability.md:331（「ADR-0005 … is not involved」）
- **違反的規則：** traceability 是唯一真相來源，spec 由它派生，兩邊不應各說各的。
- **證據：** 直接讀到。ADR-0005 只管安全審查怎麼分級，不管分析器的規則。
- **影響：** 低。
- **信心：** 高
- **建議：** 統一採 traceability 的說法。

**K-18　F2 第 8 階段打開題目頁，卻沒要求打開 Browser 面板**
- **位置：** traceability.md:523
- **違反的規則：** AGENTS.md:75（hard rule 4：題目頁要打開 Browser 面板）。
- **證據：** 直接讀到。F2 那一列只寫「the page of a renamed challenge opens at its new address」。
- **信心：** 中
- **建議：** 補上「with its Browser panel open」。

**K-19　F6 第 8 階段的表面沒照 ADR-0010 的寫法講清楚**
- **位置：** traceability.md:525
- **違反的規則：** ADR-0010:19（設定好的靶場：「built locally, driven in a real browser」）。
- **證據：** 直接讀到。F6 沒寫是建置還是開發伺服器；`review/measure-server-start.md:5` 的量測用的是 `vitepress dev`。
- **信心：** 中低
- **建議：** 寫明是本機建置後的網站。

**K-20　F6 的 agent run 沒有寫出哪些沒跑**
- **位置：** traceability.md:525（V17、V18、V21）
- **違反的規則：** ADR-0010:33（「Name what did not run: … other runtimes (Codex), other languages」）。
- **證據：** 直接讀到。F4 那一列寫了「Codex is not run」，F6 沒有。wxl-create 還有 zh-TW 版本，F6 也沒說跑的是哪一份。
- **信心：** 中
- **建議：** 比照 F4 補上。

**K-21　G3 的問題發生在 CI，第 8 階段卻只在終端機跑**
- **位置：** spec.en.md:27（「A first CI run that fails」）、traceability.md:522（G3：「in a terminal」）
- **違反的規則：** `docs/agents/workflow.md:88-89`、ADR-0010:21：行為依賴主機時，要在主機的真實實例上驗證。0010 D124（`0010/traceability.md:183`）的前例是在靶場的 CI 觀察（V-B7）。
- **證據：** 推論：`upstreamOnlySkipReason` 會讀 `GITHUB_REPOSITORY`，CI 和本機的判定路徑不同。
- **信心：** 中低
- **建議：** 在靶場的 CI 跑一次，或明寫「CI 沒有涵蓋」。

**K-22　ADR-0011 要求每份矩陣為每個檔案列六種狀態，N 區沒有做到**
- **位置：** traceability.md:346-388（N 區）
- **違反的規則：** ADR-0011:41（「Every traceability matrix gains these states as boundary values for each file a command touches」）。
- **證據：** 直接讀到。只有 fork:init 與 hook（L 區）逐項列了狀態。`create:challenge` 要寫的四個檔、`create:translation` 的目標說明頁及其資料夾，除了 N2 的 `dist` 連結之外，沒有逐狀態的列。
- **影響：** 低。現有的版面檢查已經涵蓋大部分。
- **信心：** 中
- **建議：** 補列，或寫明「沿用 0011 的列」。

**K-23　wxl-create Step 2 對 exit status 1 的描述會變成錯的**
- **位置：** traceability.md:68（D25 只改「warnings or hosts」）、:165-166（GI1、GI2 都是 exit 1）
- **違反的契約：** `.claude/skills/wxl-create/SKILL.md:107-108`：「Exit status 1: … the error names an existing slug or an invalid argument … re-ask the parameter」。
- **證據：** 直接讀到。GI2（git 失敗）也是 exit 1，但不是參數問題。照 skill 重問名稱解決不了 git 失敗。
- **影響：** 低。agent 會重問一次名稱，再失敗一次。
- **信心：** 中
- **建議：** D25 的範圍加上 Step 2，或在 Out of Scope 寫明不處理。

**K-24　N24 的檢查順序和程式碼註解的順序對不上**
- **位置：** traceability.md:373（N24：「arguments and the name rule, range.json, layout, collision, git, writing」）
- **違反的契約：** `scripts/create-challenge.ts:345`（「Order: arguments, primary locale, layout check, collision, number, write (D82)」）。
- **證據：** 直接讀到。N24 漏了「number」這一步，所以 git 要排在指派編號之前還是之後沒有講。
- **影響：** 低。
- **信心：** 中
- **建議：** 把 number 寫進順序裡。

**K-25　GLOSSARY 另一段在靶場裡也會變成不實的話**
- **位置：** traceability.md:344（G6 只處理講語料範圍的那一段）、:315
- **違反的契約：** `GLOSSARY.md:49-50`：「機械檢查擋的…加上一條用語有據的要求」。
- **證據：** 推論：D1 之後，這條要求在靶場裡不再執行，但這一段的敘述不分環境。
- **信心：** 中低
- **建議：** G6 的範圍加上這一段。

**K-26　「git 檢查不了就照常建立」和 ADR-0011 的精神可能有張力（低信心，請使用者判斷）**
- **位置：** traceability.md:48（D5）、:129-136（找不到 git 或不在工作目錄 → `not checked`，照常建立）
- **相關的規則：** ADR-0011 標題的「cannot tell means refuse」。
- **證據：** ADR-0011 管的是路徑的檔案狀態，git 的忽略狀態嚴格說不在它的範圍，所以我不認為這是矛盾。不過兩個決議對「判斷不了」的處理方向相反，提出來留紀錄。CD8 是委員會已定的決議。
- **信心：** 低
- **建議：** 在 D5 寫一句，說明 ADR-0011 為什麼不適用。

---

## 檢查過的範圍

- **0012 的文件：** `spec.en.md`、`traceability.md` 全文；committee 的 `decision.md` 與 `session2/decision-2.md`；`review/measure-server-start.md`；OQ-034、OQ-040、OQ-041。
- **規範文件：** `GLOSSARY.md`；`AGENTS.md`；ADR-0005、ADR-0010、ADR-0011；`docs/agents/` 的 runtime、review、language、workflow。
- **其他 spec 的對應列：** 0004 的 T2、T46、T48、T51、T53-T58；0007 的 W3、W4、H07；0010 的 D113、D124、D140、D150；0011 的 D8、D9、D24、D25、H2-H8、K1-K6、L13、F12；0005 的 AC-24。
- **程式碼：** `scripts/` 下的 `create-challenge`、`create-translation`、`challenge-validate`、`challenge-analyze`、`challenge-lint-staged`、`challenge-verify`、`challenge-keygen`、`challenge-utils`、`fsignore`、`fork-init`、`pre-commit.sh`；`.vitepress/` 的 `layout-error`、`source-layout`、`pageList`、`shortLink`；`create-wxl/src/text.mjs`、`messages.mjs`；`.gitignore`；README.md 的相關段落；`CONTRIBUTE.md`；兩棵樹的 wxl-fork-init、wxl-verify、wxl-create。
- **測試：** `fork-init`、`pre-commit-sh`、`challenge-lint-staged`、`upstream-guard`、`glossary`、`redirects` 的相關段落。

**沒有發現衝突的項目：** D1 與 0010 D124 的作法一致；保留名稱和 `pageList.ts:7`、`source-layout.ts:17` 一致；`FLAG_VALUE_SHAPE` 確實是不分大小寫的單一規則；0007 W3、0011 D24、0005 AC-24、redirects.test.ts:993 的覆寫都有明說；`.gitignore:26` 確實是 `logs/`。
