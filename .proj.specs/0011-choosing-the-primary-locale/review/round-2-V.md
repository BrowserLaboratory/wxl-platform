<!-- Round 2, axis V. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# 軸 2：可驗證性（V），第 2 輪審查結果

我審查的是 `spec.en.md`（blob a03bb966…）和 `traceability.md`（blob b21bf7bf…），都是 working tree 版本，HEAD 為 6951273。依凍結 prompt `.proj.specs/0011-choosing-the-primary-locale/review/prompt.md` 審查，兩個檔案都完整讀過。凡是用到既有行為的地方，都先對過 HEAD 的程式碼（create-wxl/src 的 argv、questions、run、messages、publish、upgrade、upgrade-report、merge-plan；scripts 的 fork-init、generate-redirects、create-challenge、challenge-validate；.vitepress 的 locales、primary-locale、source-layout、layout-error；wxl-create 和 wxl-fork-init 兩種 skill；package.json；prose-audit/run.py）。

第 1 輪的 P0（V5 的「the tools work」）已改成可觀察的結果，目前判定可執行。這一輪沒有 P0。

---

## P1

**V-1：「If D10 changes」替換表有幾項刪過頭、有幾項漏列，還有一項指錯句子**
- 位置：`traceability.md:76-88`（替換表），特別是 `:81`、`:83`、`:87`。另涉及 `:318`、`:335`、`:349-351`、`:412-416`、`:425`、`:485`、`:509`，以及 `spec.en.md:38-40`、`:107-117`、`:156-158`。
- 違反的要求：凍結 prompt 要求檢查「If D10 changes」是否完整。換成其他選項後，每一列都要能判斷是否仍然適用。
- 證據（直接讀到）：
  1. **刪過頭（選項 C）**：`:83` 寫「A11 in "Order of the checks", F12, F13, H4, C9 | … | go」，但這幾列都有一半與 D10 無關：
     - H4（`:425`）的主體是「主語系首頁不存在 → `A7: platform/<P>/index.md is missing`」，屬於 D9；只有最後一句「not A11」跟 D10 有關。
     - F12（`:412`）包含 `range.json` 在 `--dry-run` 下的列出行為。
     - F13（`:413`）包含 `range.json` 寫入失敗後重跑。
     - C9（`:485`）要求檔頭寫出旗標和 A10。
     照表整列刪除，AC-10 會失去「主語系首頁缺少」這個核心案例，AC-8 也會失去 dry-run 與重跑的 `range.json` 部分。
  2. **AC 落空**：`:81` 在 C 下寫「L1, L10–L13; AC-9 … go; of L13 and D24 only `writeRedirects`' half stays」。L13 留下的那一半（`writeRedirects` 拒絕連結、`create:translation` 回 status 2）沒有了 AC-9，就沒有任何 AC 能判定它。
  3. **漏列**：以下也只在選項 A 下成立，表中沒有：
     - F15（`:415`「`_redirects` is not [written]」）。
     - F16（`:416`「the generator module is loaded only with it」）。
     - 覆寫表 0004 T3 那列（`:318`「also A10 and A11」，沒有標 (D10)）。
     - 「Checked and not changed」的 0004 T54 一句（`:335`「A10 and A11 are computed first」）。
     - 信任邊界結尾段（`:349-351`）與 spec `:156-158` 的「Both it and fork:init also write `_redirects`」。
     - D8（`:37`）中「the generator's copy」的理由。
     - 拆票限制第一點（`:509`「`redirectsFor` … go first」）。第 1 輪 V-2 已點過這一項，這一輪仍未列入。
  4. **指錯句子**：`:87` 要替換「the last sentence of Solution's first two paragraphs」。第二段的最後一句是 `spec.en.md:40`「Setting the site name needs only the primary locale's home page.」，這是 D9，跟 D10 無關；真正屬於 D10 的是前一句 `:38-39` 的「and regenerates the short links」。
  5. **範圍不清**：`:87` 在 C 下要替換 spec 整個「Short links that match」段落（「all」），但這段的 `spec.en.md:116-117` 是 D13（升級報告 R4 那一行，對應 U5–U8、AC-11），與 D10 無關。「replaced」是改寫還是刪除，沒有寫明。
- 影響：使用者如果把 D10 改成 C（或部分改成 B），照表執行會刪掉 D9、D13 的可驗證內容，同時留下描述 A11 的列和覆寫，而且還有沒有 AC 的列。
- 信心：高（第 4 點、第 1 點）／中（第 5 點）。
- 要求評等：P1。
- 建議：把 H4、F12、F13、C9 改成「only the A11 clause goes」。C 欄註明 L13 留下的那一半改掛 AC-13 或 AC-14。補上第 3 點列出的各項。`:87` 改指 `spec.en.md:38-39` 那個子句，並註明 D13 的兩句保留。

**V-2：V6 照字面無法觀察到「Step 8 asks its question」**
- 位置：`traceability.md:502`（V6），以及 `:469`（K4）、`:391`（L9 引用 locale-completeness）。
- 違反的要求：每條 stage 8 準則都要指名一個確實能操作的 surface 和狀態。
- 證據：
  - 直接讀到：K4 規定，問題列出的語系要扣掉 `P` 和「already have a translation of this challenge」的語系，「skips itself when none is left」。
  - 直接讀到：V6 只跑「Step 1 up to the confirmation」，Step 1 不會 scaffold，新題目是在 Step 2 才建立的。V6 也沒有指定 Step 8 要針對哪一個 slug。
  - 直接讀到：L9 寫明，上游每個頁面在每個語系都存在，由 `locale-completeness.test.ts` 把關。
  - 推論：在上游的 throwaway clone 裡，任何既有題目都已經有 `en` 和 `zh-TW` 兩份 brief。依 K4，Step 8 會自動略過、不會發問。V6 預期的「Step 8 asks its question and ends」，在正確實作下反而觀察不到。如果改用 Step 1 收集到的 slug，那道題目並不存在，K4 也沒有定義這種情況。
- 影響：stage 8 執行者要嘛判定失敗（但實作其實正確），要嘛自己臨時補設定，AC-17 失去唯一的判定。
- 信心：中高。
- 要求評等：P1。
- 建議：V6 的 Run 欄補上前置步驟，例如比照 V5：先刪掉 `platform/en/challenge/door-is-open/`、commit，再寫明 Step 8 針對 `door-is-open`、`P = zh-TW`；並把預期寫成「問題只列出 `en`」。

---

## P2

**V-3：V3／V4 的指令不完整，V4 依賴的乾淨工作樹沒有寫出來**
- 位置：`traceability.md:499`（V3）、`:500`（V4）。程式碼：`scripts/fork-init.ts:340-351`（`--author`、`--repo` 是必填）、`create-wxl/src/upgrade.mjs:206-218`（工作樹不乾淨時先報 UP-E03 `changes`，在讀 `range.json` 之前）。
- 證據（直接讀到）：
  - V3 只寫「run fork:init with `--site-name`」「run it with `--primary-locale en`, then commit」，沒有給出 `--author`／`--repo`，也沒寫 commit 要 stage 哪些檔案。
  - D10 量測表（`:67`）描述的是「a commit staging only `range.json`」。照這個做法，fork:init 改過的 README、package.json 等檔案不會進 commit。
  - V4 在同一個 clone 執行，工作樹不乾淨時會先得到 UP-E03，exit 1，而不是 UP-E04。
- 影響：V4 可能因為無關的原因看到錯誤的代碼，或被誤判。
- 信心：中。
- 建議：V3 寫出完整指令（沿用「Command examples」那一行），commit 前先 `git add -A`；V4 開頭加上「`git status --porcelain` is empty」。

**V-4：拆票限制還在用改名前的區代號**
- 位置：`traceability.md:510`。
- 證據（直接讀到）：「`create-wxl/src/messages.mjs` is edited by areas Q and G; `scripts/fork-init.ts` by F, H and R.」第 2 版已經把 Q／R／G 改名為 W／L／U（`:8-9`），而 `:22` 規定 Q、R、G 這三個字母一律指 stage 1 的 note。
- 影響：stage 4 拆票時，R 會被讀成 stage 1 的 R 決策，衝突檔案的判斷依據就錯了。
- 信心：高。
- 建議：改成「areas W and U」「F, H and L」。

**V-5：新的 publish 檢查代號 `G1` 與 stage 1 的 fact G1 撞名**
- 位置：`traceability.md:390`（L7），以及 `:12-13`、`:22`、`spec.en.md:7`。
- 證據（直接讀到）：`:22` 規定「Q, R and G cite the stage 1 note」，而 stage 1 有 facts G1–G15。L7 的「the new check id `G1`」並不在 `:22-24` 列出的「程式自己的名稱」清單（X1–X9 等）裡。
- 影響：測試 `PublishError(['G1'])` 本身可以判定，但讀者可能把 L7 讀成引用 stage 1 的 G1。
- 信心：高。
- 建議：換一個不會撞名的代號（例如 `D2r`、`P1`），或在 `:22-24` 的清單中補上這個代號。

**V-6：V1 的「the screen as in "Canonical strings"」範圍不明**
- 位置：`traceability.md:497`。
- 證據（直接讀到）：Canonical strings 只定義了 S7、S7-INVALID、S6-PRIMARY-LOCALE 等幾行，整個互動畫面的其他部分沒有定稿。
- 影響：判定者不知道要逐字比對哪幾行。
- 信心：中。
- 建議：改成「S7 and S6-PRIMARY-LOCALE appear as in Canonical strings, S7 directly after S5」。

**V-7：L10 的 hook 子句無法在本區指名的 seam 上觀察**
- 位置：`traceability.md:392`（L10「the hook writes the committed form at the commit」），area L 指名的 seam 在 `:379`。
- 證據（推論）：0004-S1 的 engine 不使用 git，「untracked」在 engine 層看不出來。hook 在 commit 時寫出的內容，只有 `tests/pre-commit-sh.test.ts` 這類 hook 測試看得到，L 區沒有指名這種 seam。
- 影響：覆蓋報告沒有地方可以勾這一句。
- 信心：中。
- 建議：把這一句標為脈絡（不需要驗收），或指名到 hook 的測試 seam。

**V-8：T8 的「writing `_redirects` fails」和 L5 的「a signal before the write」沒有指定注入點**
- 位置：`traceability.md:455`（T8）、`:100`（0011-S1 的 `writeFile?`）、`:387`（L5）。程式碼：`scripts/generate-redirects.ts:437`（`writeRedirects` 直接呼叫 `writeFileSync`）、`create-wxl/src/run.mjs:294-307`（step 9 沒有獨立的 checkpoint）。
- 證據（推論）：
  - 0011-S1 的 `writeFile?` 是否也用在寫 `_redirects`，沒有寫明。如果實作直接呼叫 `writeRedirects`，注入的函式就碰不到這次寫入。
  - L5 的「signal before the write」沒有對應的 checkpoint 名稱。
- 影響：不同測試作者會用不同手法製造失敗（chmod、目錄、注入），有的還會誤觸 D24 那條路徑。這可以在 ticket 內解決。
- 信心：中。
- 建議：寫明 `writeFile?` 是否涵蓋 `_redirects`，並給新的寫入步驟一個 checkpoint 名稱。

**V-9：兩個訊息佔位符沒有指定跳脫函式**
- 位置：`traceability.md:232-233`（`Invalid --name <JSON value>`、`Invalid --locale <JSON value>`）、`:201`（CW-E16 的 `<message, escaped>`）。程式碼：`.vitepress/layout-error.ts:26`（`jsonStringifyEscaped`）、`create-wxl/src/text.mjs:41`（`jsonValue`）。
- 證據（直接讀到）：fork:init 那條明確寫了 `JSON.stringify(value)`（`:207`），這兩處卻沒有指定。對含控制字元的值，`JSON.stringify` 和 `jsonStringifyEscaped` 的輸出不同（`\n` 對 `\u000a`）。`<message, escaped>` 是否帶引號（`jsonValue` 會加上引號）也沒寫。
- 影響：T1 若用含控制字元的 slug，或 L4 驗 CW-E16 原文時，兩種實作都說得通。
- 信心：中。
- 建議：明寫用哪個函式，例如 `<JSON.stringify(value)>`、`<jsonValue(message)>`。

**V-10：AC-12 的「passes `challenge:validate`」比 T7 的判準寬**
- 位置：`spec.en.md:188-189`（AC-12）、`traceability.md:454`（T7）。
- 證據（直接讀到）：T7 只看 `validateChallenge(root, slug)` 結果中 `brief (<L>)` 這一項；AC-12 的字面讀起來像是 `allPassed`。`spec.en.md:162` 雖然規定以 row 為準，但 AC 的句子本身仍然有歧義。
- 影響：小。讀者可能要求 fixture 讓整個 validate 都通過。
- 信心：高。
- 建議：AC-12 改成「the new brief passes `challenge:validate`'s brief check」。

**V-11：H8 和 area H 的表頭互相矛盾**
- 位置：`traceability.md:420`（表頭「Input (`--site-name X`)」）、`:429`（H8「no flag, no `--site-name`」）。
- 證據：直接引文如上。
- 影響：小。照字面讀，H8 的輸入會自相矛盾。
- 信心：高。
- 建議：把表頭改成「Input (`--site-name X` unless the row says otherwise)」。

**V-12：「T-0084 in the breakdown」指向還不存在的拆票結果**
- 位置：`traceability.md:88`。
- 證據（直接讀到）：repo 中只有這一處提到 T-0084，stage 4 也還沒進行。
- 影響：小。拆票如果改了編號，這個交叉引用就失效。
- 信心：高。
- 建議：改成描述（「the ticket that carries `redirectsFor` and the package half」）。

**V-13：D24 的拒絕訊息不是定稿字串**
- 位置：`traceability.md:395`（L13「refused (D24) with a message naming the path」）、`:53`（D24）。
- 證據（直接讀到）：要點名的是 `platform/public` 還是 `platform/public/_redirects`，訊息格式是什麼，都沒有寫。fork:init 的外層格式（A11）和 `create:translation` status 2 的外框都有定稿，但內層的這段訊息沒有。
- 影響：判定只能用「包含某個路徑」這種寬鬆比對。
- 信心：中。
- 建議：給出一句 canonical 文字，例如 `platform/public/_redirects is not a regular file`。

**V-14：`_redirects` 的「changes nothing」沒有說要不要比對修改時間**
- 位置：`traceability.md:392`（L10「listed as changed only when its bytes change」）、`:413`（F13「the second run changes nothing」）。對照 `:409`（F9 明寫 range.json 的「modification time unchanged」）。
- 證據（直接讀到）：`range.json` 有修改時間的判準，`_redirects` 沒有。重跑時內容相同、但仍然重寫一次檔案，算不算「changes nothing」，無法判定。
- 信心：中。
- 建議：在 L10 補上「bytes equal → not written; modification time unchanged」，或明寫允許重寫。

**V-15：L9 的 X7 沒有指定用哪一份 `redirectsFor`**
- 位置：`traceability.md:391`（L9）。程式碼：`create-wxl/src/publish.mjs:236-258`（X7 會解開 release archive 並套用 pristine 規則）。
- 證據（推論）：X7 可以呼叫 `dist/redirects/` 裡打包的副本，也可以呼叫 repository 的 `.ts` 原始檔，L9 沒有指定。由於 X8 會檢查 dist 等於 HEAD 的輸出，兩者通常等價；但 X7 和 X8 的執行順序（`publish.mjs:131` 寫的是 X1–X8 依序執行）讓「先驗哪一份」影響失敗時報的是哪個代號。
- 信心：低。
- 建議：明寫 X7 用 dist 副本（也就是 create-wxl 實際執行的那一份）。

---

## 查過、沒有發現問題的項目

- W1–W5 的 argv 形狀、原因碼和檢查順序（值先在 parse 階段驗證，`--no-setup` 與 `upgrade` 的衝突之後才檢查），與 `create-wxl/src/argv.mjs`、`run.mjs:90-98` 吻合。W4、W5 中無效值會被點名的結果可以推得。
- S7 的文法與 S3 一致（`questions.mjs:146-151`）。summary 最後一行接著問題（`questions.mjs:203-223`）。W18 首輪只問未給旗標的問題（`:244`）。
- P4 在 step 9、engine 在 step 11、搬移在 step 10，所以 L2「before the move into place」與 W17「the engine reads the record」都可以觀察。
- UP-E04／UP-E06 的分流（`upgrade.mjs:281-307`）。U3 的 `{}` 會得到 token `upstream.repository`。
- M4／M5／M7／M8／M9／M12 的分類（`merge-plan.mjs:265-280`），與 U5–U8 一致。R4 那一行的位置（`upgrade-report.mjs:93-99`）。
- A10 的文字、編輯表 5 列與例子可以推出唯一的 bytes。F15 的「run the same command again」與既有文字一致（`fork-init.ts:1667`）。F4 的旗標順序與 T50 程式碼一致。
- reason 9 的兩半，對應 `challenge-validate.ts:59` 的 regex：CRLF、BOM、空 frontmatter 都由前半擋下，`----` 和結尾空白由後半擋下。skeleton 版面規則對 T5 各種輸入都能推出唯一結果。
- create:translation 的 status 1／2 外框，與 `create-challenge.ts:339-357`、`:438-446` 的做法一致。
- PAT1 能抓到兩種語言 wxl-create 檔裡現有的選單（`SKILL.md:78-88`）。zh-TW 檔的 Step 2 已經用 `change`／`cancel` 英文字，所以 `confirm`／`change` 的字面要求有前例可循。Step 4 的第三個 Verification 點確實是「不提工具、難度、類別」那一點。
- V1 的 `lang="en-US"`（`locales.ts:22`）、V5 的 `data-locale-mark`（`ChallengeList.vue:410`）、door-is-open 是 1 號、FileHub、題目帶有 network 工具、`/en/challenges` 存在、`docs:build`／`docs:preview` 指令存在、VitePress 沒有設定 `ignoreDeadLinks`（所以 dead link 會讓建置失敗）。
- C10 的「blocking finding」有定義（`scripts/prose-audit/run.py:10-16`）。
- 兩份 spec 檔都沒有「appropriately／as needed／where possible」這類字眼。D8、D11 的「when it is needed」由 D12 定義。
- AC 索引涵蓋每一個 row，沒有遺漏。

## 相關檔案

- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.specs/0011-choosing-the-primary-locale/spec.en.md
- create-wxl/src/upgrade.mjs
- create-wxl/src/publish.mjs
- scripts/fork-init.ts
- scripts/generate-redirects.ts
- scripts/challenge-validate.ts
- .claude/skills/wxl-create/SKILL.md

依評等統計：P0 0、P1 2、P2 13（共 15 項）。
