<!-- Round 1, axis V. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# 軸 2：可驗證性（V），第 1 輪審查結果

審查版本：`spec.en.md` blob a8ce8df8…、`traceability.md` blob 1498f8ac…（working tree，尚未 commit），repository HEAD 6951273。我依凍結 prompt `.proj.specs/0011-choosing-the-primary-locale/review/prompt.md` 審查，兩個檔案都完整讀過。凡是引用到的程式碼行為，都已在 HEAD 對照實際程式碼。

結論：共 1 個 P0、6 個 P1、17 個 P2。P0 是 V5 的「the tools work」無法判定，改法很小。

---

## P0

**V-1：V5 的「the tools work」無法判定**
- 位置：`traceability.md:438`（V5），連帶 `spec.en.md:192` AC-17。
- 違反的要求：凍結 prompt 規定，含「appropriately／as needed」這類需要詮釋的字詞，該條準則就無法判定，評 P0。prompt 也要求每條 stage 8 準則都要能在指名的 surface 上判定。
- 證據（直接讀到）：V5 的 Expected 是「the TODO paragraph shows at the top of the page, the tools work, the list no longer marks the challenge」。我在 0011 和 0010 的 spec／traceability 都找過，沒有任何地方定義「the tools」指哪些工具，也沒有定義「work」的判準（例如 Browser panel 載入、Code panel 執行、送出 Flag）。
- 影響：stage 8 執行者無法判斷 V5 通過或失敗，AC-17 也就無法判定。另外，AGENTS.md 硬規則 4 要求挑戰頁必須開 Browser panel 驗證，V5 卻寫「Browser panel or agent-browser」，surface 也不明確。
- 信心：高。
- 要求評等：P0。
- 建議：改成可觀察的清單。例如：「在 Browser panel 開啟頁面，挑戰應用程式回應首頁請求（HTTP 200），Code panel 列出 `src/` 檔案」。並寫明只能用 Browser panel。

---

## P1

**V-2：「If D10 changes」的替換清單不完整，對選項 B 又替換過頭**
- 位置：`traceability.md:70-71`。
- 違反的要求：凍結 prompt 要求檢查「If D10 changes」是否完整。D10 改選之後，每列都應能判斷是否仍然適用。
- 證據（直接讀到）：清單只列「D11–D12; rows R1–R12; AC-5, AC-6, AC-9; stage 8's checks marked (D10)」。以下內容同樣只在選項 A 下成立，卻沒有列入：
  - F12（`:354`）：dry-run 列出 `_redirects`。
  - F13（`:355`）：「a write failure at `_redirects`」。
  - H4（`:365`）：「With the flag, A7 is reported, not A11」。
  - 檢查順序段落（`:159-162`）：「A11 (`_redirects`) last」，以及「`range.json` and then `_redirects` are written」。
  - Seams `:77`（`deps.redirects`、`packageDir`）、`:81`（`redirectsFor?`）、`:82`（新 export）。
  - Overridden contracts `:264`、`:265`、`:266`（A11）、`:275`（generator 註解）。
  - TB1／TB2（`:288-289`，以及 spec `:140-146`）。
  - spec Testing Decisions「The generator comparison is made against the real generator」、Further Notes 第一點。
  - 「Constraints on the ticket breakdown」第一點（`redirectsFor`）。
  - V3 的「the commit passes the hook with no further change to `_redirects`」：這一句寫在「(D10)」標記之後，看不出是否屬於被標記的範圍。
  
  反方向的問題：選項 B 寫「fork:init as in A」，表示 R1（`redirectsFor` export）和 R10–R12 在 B 下仍然成立，清單卻一律說 R1–R12 被替換。
- 影響：使用者若選 C，F12、F13、H4 和檢查順序段落會描述不存在的 A11。若選 B，判定者不知道 R10–R12 是否還適用。
- 信心：高。
- 要求評等：P1。
- 建議：改成依選項分列的替換表（B 要換哪些、C 要換哪些），列出上述每一項。(D10) 標記改成標在整個子句或整列，範圍要明確。

**V-3：D13 的「i.e. M12」和 G5／G7 用來描述輸入的條件不等價**
- 位置：`traceability.md:37`（D13）、`:379`（G5）、`:381`（G7）。程式碼：`create-wxl/src/merge-plan.mjs:265-279`。
- 違反的要求：準則要能不經詮釋就判定。
- 證據（直接讀到）：D13 說「when both the range and upstream changed … since the base, i.e. when 0006's M12 handled that path」。G5 的輸入是「`_redirects` differs from the base in both the range and the target」。但 `classify()` 會先判 `eq(o, t)` → M4：range 和 target 都改了而且改成一樣時，走 M4，不是 M12。一方刪除、另一方修改時是 M7 或 M8。G5 的字面涵蓋 o≡t≢b 這種情況，D13 卻規定這時不印。G7 的反例清單（only range／only target／neither）也沒涵蓋這種情況。
- 影響：測試作者照 G5 字面建出 o≡t 的 fixture 時會預期印出那一行，照 D13 實作卻不會印。兩邊都「照文件」做，結果卻衝突。
- 信心：中高。
- 要求評等：P1。
- 建議：觸發條件只用一種寫法定義（建議直接寫「merge table row M12」），G5 改寫成「M12 的情況」，G7 補上 o≡t（M4）以及 M7／M8 兩種不印的情況。

**V-4：create:translation status 2 的輸出文字是轉述，不是定稿字串**
- 位置：`traceability.md:192`（status 2 列）、`:395`（T8「output as the table」），連帶 spec `:189` AC-14。
- 違反的要求：canonical strings 要能逐字比對，T8 才能判定。
- 證據（直接讀到）：status 2 的內容是「… the generator's message, and that `pnpm redirects:generate` rewrites it once the cause is fixed」。最後一句只描述了意思，沒有給出原文。對照 `scripts/create-challenge.ts:438-445`，create:challenge 的同類訊息是一整段固定文字。同一列寫「stdout, stderr」，但沒說哪幾行走哪個 stream，只能推斷前三行走 stdout。
- 影響：不同實作者會寫出不同句子，T8 的「output as the table」無法判定對錯。
- 信心：高。
- 要求評等：P1。
- 建議：給出完整原文（en），並逐行標明 stream。

**V-5：fork:init 的 byte-preserving 編輯表，有幾列的結果 bytes 不唯一**
- 位置：`traceability.md:139-145`（編輯表）、`:349`（F7「exactly the table's bytes」）、`:351`（F9）。
- 違反的要求：F7 要求逐 byte 比對，表格必須只能推出一種結果。
- 證據（直接讀到，結論為推論）：
  1. 「an object with no member | from `{` to `}` becomes the three-line form above」：上方的三行範例依「same formatting」帶有一個結尾 LF（`:116`、`:129`）。`{}\n` 被替換之後，結尾是 `}\n` 還是 `}\n\n`，兩種讀法都說得通。CRLF 檔的 `{}\r\n` 也一樣不清楚。
  2. F7 列了「a key written with `\u` escapes」，但表格第 1 列「a member `primaryLocale`」沒說成員名稱是先解碼再比對，還是比原始 bytes。如果比原始 bytes，會套用第 2 列（在後面附加一個重複的 key），結果 parse 出來一樣，兩種實作都能通過「parsing the result gives the old object with the key set」，bytes 卻不同。
  3. 第 5 列「`primaryLocale` already `"en"`」沒說是值相等還是 bytes 相等。例如 `"\u0065n"`，或重複 key 中最後一個已經是 `"en"`：這兩種情況是否不寫入，F9 無法判定。
- 影響：F7、F9 這幾個 fixture 的預期 bytes 要靠實作者自己判斷，AC-8 無法唯一判定。
- 信心：中。
- 要求評等：P1。
- 建議：把成員名稱的比對方式、「already」的判準、`{}` 替換的確切範圍（是否包含結尾換行）寫進表格；每個 F7 fixture 附上 before／after 的完整 bytes。

**V-6：A10 第五種情況（`could not be edited`）在指定的 seam 上無法觸發**
- 位置：`traceability.md:155`、`:352`（F10「each A10 case but the fourth」）、seam `:81`。
- 違反的要求：準則要能在 spec 指名的 seam 上觀察到。
- 證據（推論）：只要編輯演算法正確，所有輸入 parse 之後都會等於預期物件（重複 key 是後者勝出、`__proto__` 是 own property、數值經同一次 parse 也會一致），沒有任何 fixture 能讓結果「不等於」預期。0004-S1 `runForkInit(args, { projectRoot, redirectsFor? })` 也沒有提供注入編輯函式的掛點。此外「compared with the intended object」沒說用哪一種相等（deep equal、`JSON.stringify`、是否比 key 順序）。
- 影響：F10 對第五種情況的要求，在 seam 上沒有可行的測試，覆蓋報告只能留空或另外發明掛點。
- 信心：中。
- 要求評等：P1。
- 建議：在 0004-S1 加一個可注入的編輯函式選項（只供測試用），或把 F10 改成「but the fourth and the fifth」，第五種只在程式碼審查時確認；同時寫明相等的判準。

**V-7：T1 的「where P matters」範圍要靠詮釋**
- 位置：`traceability.md:388`。
- 違反的要求：prompt 規定「as needed／where possible」這類字詞會讓準則無法判定。
- 證據（直接讀到）：「each of the nine status-1 reasons, for `P = zh-TW` and `P = en` where `P` matters」。哪幾個 reason 跟 P 有關，表格沒有列出。從理由文字推，應該是 4、5、7、9。
- 影響：不同測試作者會挑出不同子集，審查者無法判斷覆蓋是否完整。範圍可以從理由表推出來，ticket 內就能補齊，所以我要求 P1，不是 P0。
- 信心：中。
- 要求評等：P1。
- 建議：直接列出「reasons 4, 5, 7, 9 under both P; the rest under `P = zh-TW`」。

---

## P2

**V-8：T7 的 `pnpm challenge:validate <slug>` 無法在暫存樹上執行；「passes」的範圍也不一致**
- 位置：`traceability.md:394`、spec `:183` AC-12、spec `:205`「No test writes into the real tree」。程式碼：`scripts/challenge-validate.ts:406`（CLI 的 `root = resolve(__dirname, '..')`）、`:162`（`validateChallenge(root, slug)`）。
- 證據（直接讀到）：CLI 的 root 寫死為 repository 本身，測試不能寫入真實樹，所以 T7 字面上的指令沒辦法在測試裡跑。T7 寫「passes the new brief」（只看 brief 那一項），AC-12 寫「the result passes `challenge:validate`」（看起來是 allPassed）。
- 信心：高。
- 建議：seam 改成 `validateChallenge(root, slug)`，並寫明判準是 `allPassed`，還是只看 `brief (<L>)` 這一項。

**V-9：T10 的「a type error otherwise」沒有任何 gate 會觀察到**
- 位置：`traceability.md:397`。
- 證據（直接讀到）：`package.json` 沒有 typecheck script，`.github/workflows/` 沒有 `tsc` 或 `vue-tsc`。`node --experimental-strip-types` 只剝除型別，不做檢查。
- 信心：高。
- 建議：改成 runtime 斷言（`Object.keys(SKELETON_NOTE)` 等於 `LOCALES`），或另外加一個 typecheck gate。

**V-10：R12 的「the command line does not load the generator」在 0004-S1 上無法觀察**
- 位置：`traceability.md:337`。程式碼：`scripts/fork-init.ts:1745-1783`（`main()` 只在直接執行時跑，不屬於 0004-S1 seam）。
- 信心：中。
- 建議：指定觀察方式，例如以子程序執行 CLI，並把 generator 換成載入即失敗的 fixture；或刪掉這半句。

**V-11：Q16 中 checkPublish 的 X7「P4's record has no primaryLocale」無法觀察**
- 位置：`traceability.md:319`。
- 證據：0005-S2 的 `checkPublish` 只有通過或丟出 `PublishError(['X7'])`（`create-wxl/src/publish.mjs:236-258`），看不到 X7 內部 P4 寫出的內容。
- 信心：中。
- 建議：改成在 X7 所呼叫的 pristine 函式上斷言，或刪掉 X7 這半列。

**V-12：V6 的「no numbered menu」沒有判準，surface 也不在 0011-S2 之內**
- 位置：`traceability.md:439`、seam `:84`。
- 證據：PAT1（`:235-239`）只針對檔案。0011-S2 列的 surface 是 terminal 和 browser，沒有「agent transcript」。V6 也沒說要用哪個 runtime、哪一棵樹的 skill。
- 信心：中。
- 建議：規定對 transcript 套用 PAT1，在 0011-S2 加上 agent transcript 這個 surface，並指定 runtime。

**V-13：V3 沒有寫要先 `pnpm install`，「passes the hook」可能空轉**
- 位置：`traceability.md:436`。程式碼：`package.json:36`（`fork:init` 用 `tsx` 執行）、`:42`（`prepare: simple-git-hooks`）。
- 證據：hook 要在 `pnpm install` 之後才會安裝。D10 的量測表（`:61`）自己也寫「Yes, when hooks are installed」。如果沒裝 hook，commit 一定「通過」，這條判定等於空轉。
- 信心：中高。
- 建議：在 V3 開頭寫明 `pnpm install`，並確認 `.git/hooks/pre-commit` 存在。

**V-14：V4 的「`pnpm range:upgrade`'s program from the tarball」沒辦法照字面執行**
- 位置：`traceability.md:437`。程式碼：`package.json:37`（`range:upgrade` 是 `npx --yes create-wxl@latest upgrade`）。
- 證據：這個 script 會從 npm 抓 latest 版，不會用本機 tarball。
- 信心：高。
- 建議：寫出確切指令，例如 `npx <tarball> upgrade --lang en`，再跑一次 `--lang zh-TW`。

**V-15：V5 其他用語不精確，Rust 前置條件也漏了**
- 位置：`traceability.md:438`、`:441`。
- 證據：「the list no longer marks the challenge」指的應該是 0008 S4 的 borrowed mark（`.vitepress/theme/components/ChallengeList.vue:110-116`），但沒有引用出處。「at the top of the page」沒有定義是哪個區塊的開頭。V5 也要 build，但 `:441` 只說 V1 需要 Rust toolchain。
- 信心：中。
- 建議：引用 0008 S4 的 mark，寫成「brief 內文的第一個區塊是 TODO 段落」，並在 `:441` 補上 V5。

**V-16：K4 的「In the delivery pipeline the spec answers the question」看不出要什麼字句**
- 位置：`traceability.md:407`。
- 證據：判定者無法得知 skill 裡要出現什麼內容才算通過。對照 `.claude/skills/wxl-create/SKILL.md:8` 既有的「enter this skill at Step 1 with the spec's decisions as given parameters」，可以推測意思，但 K4 沒有寫明。
- 信心：低中。
- 建議：寫出要加入的句子，或指明要延伸 SKILL.md:8 那一句。

**V-17：PAT1 和 D20 對「numbered menu」的定義不同**
- 位置：`traceability.md:235-239`、`:405`（K2）、`:44`（D20）。
- 證據：PAT1 只抓 `N) ` 這種形式。像 `1. flask` 這樣的 Markdown 編號選單，PAT1 會通過，D20 的「No menu … is numbered」卻不成立。反過來，散文裡出現「  1) 」也會被 PAT1 誤判。
- 信心：中。
- 建議：寫明 PAT1 就是 D20 的操作定義，或擴充 pattern。

**V-18：AC-10 摘要的「exactly when」和 H7 矛盾**
- 位置：spec `:179`、`traceability.md:368`。
- 證據：H7 中所有首頁都在、都能改寫，range.json 卻無法使用，結果仍是失敗。A6、A8 失敗時也一樣。
- 信心：高；影響小。
- 建議：AC-10 改寫成「…, and otherwise as H1–H8 state」，或拿掉「exactly」。

**V-19：R6／R7 的用語有歧義**
- 位置：`traceability.md:331`、`:332`。
- 證據：
  1. `redirectsFiles` 的 key 是 repository 的 `.ts` 路徑還是 dist 的 `.mjs` 路徑，沒有寫。「at their repository paths」和「rewritten to `.mjs`」放在一起讀也不清楚。
  2. 「PublishError D2」和本 spec 的決策 D2 同名，而 publish.mjs 現有的 check id 只有 D1、X1–X9（`create-wxl/src/publish.mjs:41-52`）。
  3. R7 的「imports」是否包含 `import type`（例如 `shortLink.ts:22`），也沒說是剝除型別之前還是之後判斷。
- 信心：中。
- 建議：給出 `source.json` 的範例；check id 換一個不會撞名的；寫明 import 是在剝除型別之後判斷。

**V-20：G4 的「the upgrade runs」沒有結束狀態**
- 位置：`traceability.md:378`。
- 證據：沒寫 exit status，也沒寫 fixture 是否沒有衝突。
- 信心：中。
- 建議：寫成「exit 0 on a fixture with no conflicts」。

**V-21：H2 的兩個用語沒有定義**
- 位置：`traceability.md:363`。
- 證據：「(with a tree that is otherwise complete)」和「no message about the other」都沒有定義（是指 warnings、message，還是整個 stdout？）。
- 信心：低。
- 建議：寫成「`result.warnings` 與 `message` 都不含 `platform/zh-TW/index.md`」，並寫明 fixture 的內容。

**V-22：skeleton layout 的「the closing fence's line」，在 fence 後面同一行還有文字時有歧義**
- 位置：`traceability.md:230-231`、`:209`。
- 證據（推論）：reason 9 的 regex `\n---\n?` 會接受 `---body` 這種寫法。這時要從 regex 比對結束處切開，還是從整個實體行的結尾切開，兩種讀法得到的 bytes 不同。
- 信心：低。
- 建議：寫明切點就是 regex 比對的結尾，或把這種寫法納入 reason 9 的拒絕範圍。

**V-23：C9 列了 `package.json`，預期內容卻對不到它**
- 位置：`traceability.md:423`。
- 證據：「the usage and anchor list」在 `package.json` 裡沒有對應的東西。
- 信心：低。
- 建議：從 C9 移除 `package.json`（T11 已經涵蓋 script 那一項），或寫明 `package.json` 要包含什麼。

**V-24：T9 的 mkdir 失敗沒有注入點，status 3 的 `<code>` 也沒有後備值**
- 位置：`traceability.md:396`、`:83`（0011-S1 只提供 `writeFile?`）、`:193`。
- 證據：T9 寫「creating the folder fails … (injected)」，但 seam 上沒有 `mkdir` 的掛點。錯誤物件沒有 `code` 時，`(<code>)` 要印什麼也沒寫；fork-init 的做法是印 `unknown`（`scripts/fork-init.ts:679`）。
- 信心：中。
- 建議：在 0011-S1 加上 `mkdir?`，或寫明改用 chmod 製造失敗；並規定沒有 code 時的後備文字。

---

## 查過、沒有發現問題的項目

- Q1–Q15、Q17 的 argv 形狀和原因碼，與 `create-wxl/src/argv.mjs` 吻合。
- S7 的文法與 S3 一致（`create-wxl/src/questions.mjs:146-151`）。
- P4 在 step 9、engine 在 step 11，所以 Q17 的「engine reads the record」成立。
- UP-E04／UP-E06 的分流（`create-wxl/src/upgrade.mjs:282-307`）。
- R4 那一行在報告中的位置（`create-wxl/src/upgrade-report.mjs:93-98`）。
- 產生器的 layout check 包含「主語系首頁不存在」（`.vitepress/source-layout.ts:141-143`，PL-E10），所以 R4、R11 的輸入都做得出來。
- generator 的 import 封閉集合是 7 個模組，只 import `node:*` 和 `yaml`。
- create:challenge 的 status 1 與 PL 行格式（`scripts/create-challenge.ts:339-357`）。
- F3、F4 的既有文字（`scripts/fork-init.ts:333`、`:369`）。
- upstream 每個挑戰都有 `en` brief，所以 V3 第二段可以執行。
- `scripts/prose-audit/run.py` 存在（C10）。
- 兩份 wxl-fork-init SKILL.md 和被 pin 住的句子（`create-wxl/test/upstream-config.test.mjs:385-392`）。

## 相關檔案

- `.proj.specs/0011-choosing-the-primary-locale/traceability.md`
- `.proj.specs/0011-choosing-the-primary-locale/spec.en.md`
- `create-wxl/src/merge-plan.mjs`
- `scripts/challenge-validate.ts`
- `scripts/create-challenge.ts`
- `scripts/fork-init.ts`
- `package.json`

依評等統計：P0 1、P1 6、P2 17（共 24 項）。
