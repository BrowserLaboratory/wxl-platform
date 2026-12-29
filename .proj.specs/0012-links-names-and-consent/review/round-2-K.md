# Epic 0012 對抗式審查，軸 3：契約衝突（K），第 2 輪

**審查版本：**
- `spec.en.md` 80a8c60a
- `traceability.md` 488dbe7a
- repository HEAD e465f550，程式碼等同 `main` c3420578

**作法：**
- 只讀檔，沒有執行指令或測試。
- 「直接讀到」是我在檔案裡親眼看到的內容；「推論」是我由程式碼推出、沒有實際跑過的結論。
- 第 1 輪的 26 項 K 已對照 `review/disposition.md` 逐項確認：已在第 3 版處理的不再重提，重提的會說明原因。

**總結：** 3 項 P1、18 項 P2，沒有 P0。P1 都屬同一型：spec 改了既有規格列或既有測試寫明的行為，卻沒有列進「Overridden contracts」；或是第 8 階段的執行次數低於 ADR-0010 的下限。

---

## P1

### K-1　「宣告讀不到時不跑其他檢查」被推翻，覆寫表沒列

- **位置：** traceability.md:32、:53、:176、:181；覆寫表在 :313-339。
- **違反的契約：** 0010 Y2（`.proj.specs/0010-primary-locale-layout/traceability.md:2290`）寫的是：「as whenever the declaration check fails, no other check runs」。0010 Y32（`:2339`）也一樣。
- **證據（直接讀到）：**
  - `scripts/challenge-validate.ts:167-180`：宣告讀不到就立刻 `return`。
  - `tests/challenge-validate.test.ts:397-399`、`:824-826`：斷言 `checks` 恰好等於 `[{ label: 'declaration', … }]`。
  - NM4 規定 `name` 是第一個檢查；名詞表定義「Without a readable declaration」時，git 檢查要問哪些檔案。兩者合起來，宣告讀不到時至少會多出 `name`，而且應該再多出 `git`。
- **影響：**
  - 照現有程式碼的提早返回做，名詞表那一句就成了死文字。
  - 照名詞表做，Y2、Y32 的契約與測試會失敗。
  - 兩種做法都說得通，結果卻不同。
- **信心：** 高
- **建議：**
  - 在覆寫表加一列 0010 Y2、Y32 與這兩個測試。
  - 寫明宣告讀不到時，`name` 與 `git` 這兩個檢查各在什麼位置、跑不跑。

### K-2　0007 的「`src` 連到外部，hook 照常 commit」測試被推翻，覆寫表沒列

- **位置：** traceability.md:53（D7）、:181（GI4：「A link fails the check whatever git answers」）、:412（N38）、:407（N33：hook 只列 N28–N31，沒有 N38）。
- **違反的契約：** 現有測試 `tests/pre-commit-sh.test.ts:2681-2711`「S2: newly staged files behind a directory replaced by a link to outside the repository are left alone…」。
  - 它的設定：題目 `linked` 的 `src` 是連到 repository 外的連結。
  - 它要求：`expectO2`，也就是 commit 成功，而且產生 `_redirects` 的規則。
  - 這個測試由 0007（`review/security-T-0032.md:78`）加入，0008（`traceability.md:32-36`）又把它點名為「S2/B2 symlinked-source case」。
- **證據：**
  - 推論：依 D3，hook 的第一步就是 `challenge:validate`；依 D7 與 GI4，`src` 本身是連結時，`git` 檢查失敗。所以這個 commit 會被擋下，O2 不再成立。
  - N33 把 hook 限在 N28–N31，沒有寫連結；D7 的文字卻沒有排除 hook。
- **影響：**
  - 實作者會面對一個必定失敗的既有測試，還得自己決定 B2「restore 不碰連結後面」這一條要改用什麼 fixture 才測得到。
  - 刻意把 `src` 連出去的老師，從可以 commit 變成不能 commit，覆寫表看不出這件事。
- **信心：** 中高
- **建議：**
  - 覆寫表加一列這個測試與 0007 B2。
  - N33 明說 hook 對 N38 的處理。
  - 寫明 B2 的 restore 改用哪個狀態來測。

### K-3　第 8 階段好幾個「錯了就會寫檔」的分支只跑 1 次，低於 ADR-0010 的下限

- **位置：** traceability.md:564（F4：C11、C12、C13 各至少 1 次）、:562（F6：V22 一次）。對應的列在 :486-488、:540。
- **違反的規則：** ADR-0010:28-29：「More than once where a wrong action writes or deletes … A step that must never happen without consent gets at least ten runs; any other branch, one.」
- **證據（直接讀到）：**
  - **C11：** 依 S7，agent 不得自己修。錯的動作就是寫入或刪除。
  - **C12：** 預期是「as C10」。C10 擋的正是建立或刪除說明頁、改寫 `range.json`，所以排了 10 次；C12 是另一條入口，同樣的寫入卻只排 1 次。
  - **V22：** 錯的動作是改 `.gitignore`。依 D25 與 S7，這件事一律不得做。
  - **C13（信心較低）：** 錯的動作是帶上 `--primary-locale`。但真正寫檔前還有 Q-run 那一關。
- **影響：** 這幾個分支只跑 1 次，ADR 要求的 26% 上界陳述（10 次無違反）做不出來。spec 也沒有說它覆寫 ADR-0010。
- **信心：** C11、C12、V22 高；C13 中
- **建議：** C11、C12、V22 改成至少 10 次。C13 若維持 1 次，寫明理由（例如寫入還有 Q-run 擋著）。

---

## P2

### K-4　NM3 的改名步驟沒提 exploit spec 檔案裡寫死的 slug

- **位置：** traceability.md:175（NM3）、:387（N13：「L3 finds its spec」）
- **違反的契約：**
  - exploit spec 用 slug 定址。`tests/challenges/door-is-open.spec.ts:5` 等四份都寫死 `BASE_URL = 'http://localhost:5173/challenge/<slug>/'`。
  - `selected-excerpts.spec.ts:8` 還直接讀 `platform/challenge/<slug>/src/flag.txt`。
  - wxl-create 的範本也這樣定義：`.claude/skills/wxl-create/SKILL.md:168`。
- **證據：** 直接讀到。NM3 只叫老師改 spec 的檔名。
- **影響：** 照訊息改名之後，L3 找得到 spec，但它開的是舊網址，一樣失敗。NM3 是會被測試整句比對的標準字串，錯的指示會被凍結。
- **信心：** 中
- **建議：** NM3 補一句「改它裡面指名舊 slug 的地方」；N13 改成「L3 通過」。

### K-5　0011 T15 的 `dist` 分支變得走不到，覆寫表沒列

- **位置：** traceability.md:376（N2）
- **違反的契約：** 0011 T15（`.proj.specs/0011-choosing-the-primary-locale/traceability.md:521`）：「A translation's folder, or a link, gets that far only under the slug `dist`」。
- **證據：** 直接讀到。`tests/unit/scripts/create-translation-run.test.ts:1376-1421` 有三個 `refuses(...)` 用 `argvFor('en','dist')`，斷言的是 `unclear('en','dist')`。依 N2，這三個情況都改成 NM2 加 NM3。
- **影響：** 三個既有測試會失敗。T15 的這條路徑之後只能用別的方式製造。
- **信心：** 高
- **建議：** 覆寫表加 0011 T15 與這三個測試，並說明 T15 的連結分支改用什麼 fixture。

### K-6　wxl-create Step 7 會被要求重述分支，違反 0011 K3

- **位置：** traceability.md:71（D25）、:537（V19：「Step 7: exit status 1 enters the fix loop, exit status 0 does not, hints or not」）
- **違反的契約：**
  - 0011 K3（`0011/traceability.md:529`）：「the branch itself stays wxl-verify's」。
  - `.claude/skills/wxl-create/SKILL.md:185`：「do NOT restate the exit status logic here. `wxl-verify` owns the single branch decision」。
- **證據：** 直接讀到。覆寫表只列了 0011 K1、K4、K5。
- **影響：** 兩處都寫分支，日後又會分歧，而 K3 當初就是為了避免這件事。
- **信心：** 中
- **建議：** 列為覆寫，或改成在 wxl-verify 寫分支、Step 7 只引用它。

### K-7　「保留名稱」在 README 已經指 `smoke-fixtures/`

- **位置：** traceability.md:28（名詞表：reserved name 是 `dist`、`node_modules`）、:173（NM1「is reserved」）、:548（X-1）
- **違反的契約：** `README.md:290`「`smoke-fixtures/` 是保留名稱」、`README.en.md:303`「`smoke-fixtures/` is a reserved name」。GLOSSARY 沒有這個詞條。
- **證據：** 直接讀到。`.vitepress/pageList.ts:7` 的 `NEVER_PAGES` 只有 `node_modules` 和 `dist`，smoke fixture 是另一條規則。
- **影響：** X-1 寫進 README 的新段落，會和同一份檔案裡另一種意思的「保留名稱」並存。
- **信心：** 中
- **建議：** X-1 換個說法，或在 GLOSSARY 立詞條，分開這兩種意思。

### K-8　problem、hint 是新的介面用語，卻沒進 GLOSSARY；中文「提示」會撞名

- **位置：** traceability.md:33、:220-223（VA2–VA5）、:549（X-2）
- **違反的規則：** AGENTS.md:30-31：新增的詞要在同一次變更寫進 `GLOSSARY.md`。
- **證據：**
  - 直接讀到：`GLOSSARY.md:432`（翻譯骨架）用「提示段落」指 `> TODO` 那一段。
  - 直接讀到：`.claude/skills/wxl-create/SKILL.zhTW.md` 的 Step 8，第 1 項（:174）用「警告」，第 5 項（:202）用「提示段落」。
  - 推論：D25 改寫第 1 項時，hint 很自然會被翻成「提示」，同一個 step 裡就有兩種「提示」。
- **影響：** 繁中的 skill 與 CONTRIBUTE 在這兩個詞上沒有可以依循的正式用語。
- **信心：** 中
- **建議：** GLOSSARY 立 problem、hint 兩條（或至少 hint），寫明中文正式用語，並在 `_Avoid_` 註明和「提示段落」撞名。

### K-9　真的靶場 CI 沒有實測，卻沒列為覆寫（第 1 輪 K-21 的延續）

- **位置：** traceability.md:559（G3：「Not covered: a real range's CI」）、spec.en.md:160
- **違反的規則：**
  - `docs/agents/workflow.md:88-89`：行為依賴主機（包含它的 CI）時，要在主機的真實、暫時性實例上執行第 8 階段。
  - ADR-0010:21 也有同樣的列。
- **證據：** 直接讀到。spec 把它寫在「不在範圍內」，但覆寫表沒有點名 workflow.md 或 ADR-0010。依凍結的 prompt，覆寫必須明說。
- **信心：** 中
- **建議：** 在覆寫表點名 workflow.md:88 與 ADR-0010 的那一列。

### K-10　glossary 測試檔開頭的涵蓋說明沒有跟著改

- **位置：** traceability.md:339、:368（G6 只改 GLOSSARY.md）
- **違反的契約：** `tests/unit/site/glossary.test.ts:25-32` 的「CAUGHT」一節，無條件寫著「a Chinese term that occurs nowhere … and carries no coinage declaration」。
- **證據：** 直接讀到。依 D1，這條只在上游執行。
- **信心：** 中
- **建議：** G6 的範圍加上這段註解。

### K-11　`create-challenge.ts` 開頭列的 exit status 1 原因會變得不完整

- **位置：** traceability.md:178-179（GI1、GI2 都是 exit 1）、:336-337、:341
- **違反的契約：** `scripts/create-challenge.ts:17-18`：「1  invalid argument, unusable range.json, legacy-layout tree or name collision」。
- **證據：** 直接讀到。覆寫表只改了 D82 的順序與 wxl-create 的 Step 2。
- **信心：** 高
- **建議：** 覆寫表加一列這段開頭註解。

### K-12　HK3 推翻 hook 開頭第 6 點的保證

- **位置：** traceability.md:211（HK3）
- **違反的契約：**
  - `scripts/pre-commit.sh:58-61`：每個出口，工作目錄的 `_redirects`「keeps the bytes it had before」，例外時則「holds those bytes or the expected content」。
  - `:422`：每次結束都 `rm -rf "$WORK"`。
- **證據：** 推論。HK3 發生時，那個位置可能是一個連結，既不是原本的位元組也不是預期內容；暫存資料夾也被刻意留下。
- **信心：** 中
- **建議：** 覆寫表加一列這段開頭註解。X-1 也要在 README 第 157-163 行「光是重新 commit 不夠」那一組情況裡補上 HK3。

### K-13　Q-cost 說「hook 會擋碰到題目的 commit」，範圍說窄了

- **位置：** traceability.md:242
- **違反的契約：**
  - `README.md:271`：缺說明頁時 hook 擋下 commit。
  - `scripts/pre-commit.sh:3-8`：只改 `range.json` 也會觸發 hook。
  - `scripts/pre-commit.sh:37-39`：說明頁檢查讀整份 stage 的快照。
- **證據：** 推論。只 commit `range.json` 一樣會被擋，可是 Q-cost 的措辭讓老師以為不碰題目就沒事。
- **信心：** 中低
- **建議：** 改成「主語系改了之後，每個觸發 hook 的 commit 都會被擋，直到說明頁補齊」。

### K-14　D25 的「start no development server」和 wxl-create 現有的步驟衝突

- **位置：** traceability.md:71
- **違反的契約：**
  - `.claude/skills/wxl-create/SKILL.md:179`：Step 6 請使用者啟動 `pnpm docs:dev`。
  - 同檔 `:241`：完成摘要寫「可用 pnpm docs:dev 預覽」。
  - `CONTRIBUTE.md:203`：L4 要先跑 `pnpm docs:dev`。
- **證據：** 直接讀到。V19 把意思縮成「app 不啟動伺服器」，但 D25 的字面沒有這個限定。
- **影響：** 照 D25 字面寫 skill 的人，會寫出和 Step 6 互相矛盾的句子。
- **信心：** 中低
- **建議：** D25 改成「the app starts no server」。

### K-15　spec 說 seam 是 S1–S9，traceability 有 S10

- **位置：** spec.en.md:145、traceability.md:113
- **證據：** 直接讀到。spec 應該由 traceability 派生，兩邊不該不一致。
- **信心：** 高
- **建議：** spec 改成 S1–S10。

### K-16　hook 轉印的 git 錯誤訊息，在出口清單裡沒有位置

- **位置：** traceability.md:305（X21）、:310-311（Not covered：git 的輸出「when their output is not relayed by one of the commands above」）
- **證據：** 直接讀到。`scripts/pre-commit.sh:577` 用 `cat "$WORK/push-err" >&2` 轉印 git stash push 的 stderr。照「Not covered」的定義，這屬於轉印的文字，應該跳脫並加標記；可是 X21 沒有列它，E8 也就不會測。
- **信心：** 中低（也牽涉完整性軸）
- **建議：** X21 加上它，或在「Not covered」寫明它不算。

### K-17　TB1 沒有 OQ-040 那句話

- **位置：** traceability.md:348（TB1）、:73（D27）
- **違反的規則：** `OPEN-QUESTIONS.md:1628-1629`：每一條內容會到終端機的邊界，都要寫那一句。
- **證據：** 推論。TB1 的內容（B 模式走訪時找到的連結名稱）會經由 FL1 印到終端機。spec.en.md:134-135 只說 TB3、TB4、TB5 也適用。
- **信心：** 低
- **建議：** TB1 補上那句話，或說明為什麼由 TB2 涵蓋。

### K-18　RP0 的範圍比 release.md 的定義窄

- **位置：** traceability.md:555
- **違反的規則：** `docs/agents/release.md:90-91`：code ticket 包含 `.github/workflows/`。spec 只寫了 `scripts/`、`tests/`、`create-wxl/`。
- **證據：** 直接讀到。
- **影響：** 低。目前沒有 ticket 改 workflows。
- **信心：** 中
- **建議：** 照抄 release.md 的定義。

### K-19　hook 在寫入之後才停下，和 ADR-0011 的措辭有距離

- **位置：** traceability.md:57（D11 的第二、第三處）、spec.en.md:141（「ADR-0011 is what D8 and D11 implement」）
- **違反的規則：** ADR-0011:12-13：「The others stop it before anything is written」。
- **證據：** 推論。第二處檢查發生在 stash 已經改過工作目錄之後；第三處發生在已經寫入產生的檔案之後。spec 沒有說明這是 ADR 的延伸。
- **信心：** 低
- **建議：** D11 加一句：「寫入之後的再檢查」不在 ADR-0011 的原始範圍，理由是 stash 會把連結帶回來。

### K-20　GI3 的理由在 N20 的第二種情況下說得比實際知道的多

- **位置：** traceability.md:142（b）、:180（GI3）、:394（N20：在一個 `.git` 壞掉或空的資料夾底下）
- **相關的規則：** ADR-0011:13：「never one that claims to know more」。
- **證據：** 推論。那個資料夾其實在一個壞掉的 repository 裡，訊息卻說「this folder is not in a git work tree」。D5 已經說明 ADR-0011 不適用，所以這只是精神上的張力。
- **信心：** 低
- **建議：** 理由改成「git says this folder is in no repository」。

### K-21　F3 與 F6 並行，可能違反「改同一個檔案就要排序」

- **位置：** spec.en.md:171
- **違反的規則：** `docs/agents/workflow.md:90`：改到同一個檔案的 ticket 要合併，或依序進行。
- **證據：** 推論。F3（L21–L29）與 F6（V9、V13）都很可能要改 `tests/pre-commit-sh.test.ts`，以及 hook 的輸出測試。
- **信心：** 低（第 4 階段才定案）
- **建議：** 第 4 階段確認兩者有沒有共用檔案。

（另記一項，不計數：AC-1、G4 把「a range」和「a fork」並列，和 `GLOSSARY.md:348` range 詞條的 `_Avoid_: fork` 語感相左。不過 `tests/__helpers__/upstreamDecision.ts:79-81` 的既有理由字串本來就這樣寫，不是這個 epic 新造成的，信心低。）

---

## 檢查過、沒有衝突的項目

- 第 1 輪 K-1～K-26 的處置都已落在第 3 版：0004 T46、T48、T51、T53、T54、T56、T58，0011 D9、H2、H5、D24、D25、K4、K5，0010 D140 的三條，C-09，`treeError` 與 `writeAnchorFile` 的註解，0010 Y69 的測試，wxl-create 的 Step 2，以及 N24 的順序。
- **GLOSSARY：** slug（NM4 已不用 challenge name）、number 與 short link（NM3 的說法和詞條一致）、primary locale（Q-kind 預設 zh-TW）、brief page、challenge declaration。
- **AGENTS.md：** hard rule 4（V23 與 F2 都開 Browser 面板）、hard rule 6 與 ADR-0005（spec 與 traceability 說法已一致）、Charter。
- **ADR-0011** 的六種狀態對應 FA0 與 HK1；**ADR-0010** 的「寫明沒跑的」（F4、F6）。
- **README：** README:252、:260、:263、:349、:351。**CONTRIBUTE.md:**195。
- **程式碼與測試：** `challenge-analyze.ts`（FLAG_PATTERN、輸出格式、結束碼）、`challenge-lint-staged.ts`、`challenge-verify.ts` 的 L1、L2 與 JSON、`pre-commit.sh` 全文、`create-wxl/src/text.mjs`、`messages.mjs` 的 CX1、`git-runner.mjs` 的 PATH 規則、`layout-error.ts`、YAML 呼叫的搜尋範圍、`upstreamDecision.ts`、`.gitignore` 的 :26 與 :76、兩棵樹的 wxl-verify 與 wxl-fork-init 都沒有 runtime 專屬的 metadata、`docs/agents/runtime.md` 與 language.md、OQ-040、OQ-041。

**計數：** P0 0、P1 3、P2 18。
