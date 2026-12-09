# Stage 7 安全審查：T-0078（hook 處理只移出 index 的翻譯目錄與整個未追蹤的語系資料夾）

## 範圍

- worktree：`/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0078`，分支 `tickets/T-0078/hook-cached-removal-and-untracked-tree`
- base：`bba893ea6689267ff38c007065e149c661dcbdc7`；HEAD：`8b9626230296e7daf8edd3ff8b7632398629803e`（兩個 commit：`68d0d1b`、`8b96262`）
- 範圍是 committed 層的變更：`scripts/pre-commit.sh`（整個未追蹤語系資料夾的展開；空 patch 的探測與補做 checkout）、`scripts/generate-redirects.ts`（`escapeName` 套用到 W4、W6 的名稱）、兩個測試檔，以及票的紀錄。worktree 當時是乾淨的。
- 這份報告寫的是 stage 6 修正回合之前審查的版本；修正回合只改了 hook 的註解、`--quiet`、測試、fixture 與文件（見票的 Comments），沒有改變 hook 的控制流程或輸出的資料流。

## 方法

依專案 `.claude/skills/security-review/SKILL.md` 與上游方法論 `references/upstream-security-review.md`，以 spec 0010 的信任邊界 TB-S1 至 TB-S4、TB6 與 ADR-0005 為準。

| 階段 | 執行者 | 內容 |
|---|---|---|
| 第一關：找候選 | 一位 `harness-reviewer`（Opus 5.5，high），只讀 | 列出 8 個候選（C1 至 C8），不自行判斷是否誤報 |
| 第二關：判斷誤報 | 每個候選各一位獨立的 `harness-reviewer`，共 8 位 | 沿信任邊界追到可觀察的影響，對照 spec、方法論的排除條款與 ADR-0005 |

審查者只有 Read、Glob、Grep，沒有 shell：沒有執行 git、vitest 或 hook，所有結論都來自讀程式碼與推理（包含 git 2.54 stash 內部步驟的順序）。Git 結果由 parent 擷取。

## 結論

**成立的發現：0 項。8 個候選全部判為誤報（false positive）**：其中多數的底層行為屬實，但不是這次變更新增、也沒有跨越信任邊界的缺陷，或屬於方法論的排除項目。

殘留的觀察（C1、C2、C4、C7）不是這張票的缺陷，留給 epic 的串鏈分析（chain analysis）與使用者決定要不要開票，見「給串鏈分析的殘留備註」。

## 候選與獨立判定

| 候選 | 位置 | 類別 | 候選者的嚴重度 | 判定（信心） |
|---|---|---|---|---|
| C1 | `scripts/challenge-lint-staged.ts:90, :145-147, :155`；`scripts/challenge-validate.ts` | 驗證器輸出的終端機跳脫序列注入（T-0058 item 3 同類殘留） | medium | 誤報（0.85），低嚴重度的文件殘留 |
| C2 | `scripts/pre-commit.sh:273, :286`（`restore_entry` 的 symbolic link 訊息） | 終端機跳脫序列注入（既有，bash 直接 `echo` 路徑） | low | 誤報（0.9） |
| C3 | `scripts/generate-redirects.ts:557-559`（`escapeName`）；`.vitepress/layout-error.ts:16-43` | 跳脫不完整：Unicode bidi、零寬字元、行／段分隔字元 | low | 誤報（0.88） |
| C4 | `scripts/challenge-numbers.ts:118-119`；`scripts/generate-redirects.ts:343-346, :677` | `number` 值以 `JSON.stringify` 輸出，不跳脫 DEL 與 C1 | low | 誤報（0.85） |
| C5 | `scripts/pre-commit.sh:546-573`（空 patch 探測與補做） | 完整性：探測與 git stash 內部步驟不一致 | low | 誤報（0.9） |
| C6 | `scripts/pre-commit.sh:567`（`git checkout --no-overlay "$OWN_ENTRY^2" -- REST`） | 副作用：觸發 `post-checkout` hook | low | 誤報（0.9） |
| C7 | `scripts/pre-commit.sh:493-494`（`platform/challenge/` 不展開） | 功能完整性：W4a 漏報 | low | 誤報（0.9） |
| C8 | `scripts/pre-commit.sh:495, :547-548` | 可用性與效能（DoS 類） | low | 誤報（0.9） |

### C1：驗證器路徑把控制字元原樣印到終端機

- 候選的流程：攻擊者可控的資料夾名稱（被 merge 的分支或 PR、解壓到 `platform/` 的封存檔）→ 老師 `git add` 該路徑 → `pre-commit.sh` 用 `-z` 讀 staged 路徑，當 argv 傳給驗證器 → `challenge-lint-staged.ts` 的 `✗ <slug>`、`⊘ <slug> (removed)`、`✓ <slug>` 與 `- <msg>` 原樣輸出。
- 獨立判定：行為屬實（靜態推理，沒有執行），但判為誤報。理由：
  1. 不是這次新增。diff 沒有碰 `challenge-lint-staged.ts` 與 `challenge-validate.ts`，`pre-commit.sh` 的驗證段（約 576-591 行）也不在任何 hunk。方法論只要求回報這次變更新增的問題。
  2. 不在這張票承諾的範圍內。T-0058 item 3 與 S50 只要求 W4 的名稱跳脫；TB-S4 的範圍是「0007 W4 與 W6 的資料夾名稱」；`traceability.md:223` 也已明文接受驗證器訊息可能取代 W6。這張票已對 W4（`untrackedLines`）與 W6（`briefFaultLine`）都套用 `escapeName`，達到 S50 的字面要求。
  3. 方法論排除項：輸出未消毒的輸入到本機終端機屬 log spoofing 一類（`upstream-security-review.md:150`）。
  4. 攻擊路徑弱：能讓分支被 merge 的人，也能直接改 `pre-commit.sh` 或驗證器，已取得在老師機器上執行程式的能力；控制字元沒有提權。
  5. 新可達性：這次補救讓 cached-only removal 能走到驗證器，所以「cached-only removal 一個控制字元資料夾」多了一個進入點；但同一行在 base 上用一般的 `git rm -r` 或 `git add` 就走得到，攻擊類別與前提都沒變。
- 殘留：`spec.en.md:410`（TB6）與 `spec.zh-TW.md:158` 寫的是「沒有 T-0058 時，名稱會原樣到終端機」，容易讓人以為採用後 hook 的所有輸出都已跳脫。W6 測試用 `--no-verify` 略過驗證器，所以沒有涵蓋這條路徑，這與上面的範圍判斷一致。

### C2：`restore_entry` 的 symbolic link 訊息

- 判定：誤報。`pre-commit.sh:273` 與 `:286` 兩行在 `restore_entry` 內，HEAD 與 base 完全相同；這次 diff 只動四個 hunk（約第 23、477、509、519 行附近），沒有改到 `$WORK/deleted`、`$WORK/copied` 的產生方式，也沒有改那兩行 `echo`。補救路徑最後仍走既有的 `restore_entry`，觸發條件（上層目錄換成 symbolic link）和以前一樣。
- 沒有跨越信任邊界：路徑來自老師自己的 index 與工作目錄，印到老師自己的終端機；要觸發，必須由老師自己把已追蹤的資料夾換成 symbolic link，而且資料夾內的檔名本來就帶控制字元。
- 規格上已承認：`traceability.md:1837`（TB-S4）寫 hook 的名稱照今天的樣子原樣印出，`:3288`、`:3385` 也一樣（這幾處已在 stage 6 的 F8 修訂為 revision 2.7）。
- 殘留（文件完整性，不是缺陷）：TB-S4 只點名 W4 與 W6，沒有點名這兩則訊息；如要讓殘留清單完整，可補一句。

### C3：`escapeName` 不跳脫 bidi、零寬字元與 U+2028／U+2029

- 判定：誤報。行為屬實：`escapeName` 是 `jsonStringifyEscaped` 去掉兩個引號，`isControlCodePoint` 只涵蓋 C0、DEL、C1，所以 U+202E、U+2066 至 U+2069、U+2028／U+2029、U+200B、U+200D、U+FEFF 原樣輸出（`redirects.test.ts:994-1000` 明確斷言）。
- 不是新增：base 的 hook 行完全不跳脫；這張票把控制字元、引號與反斜線改成跳脫，是嚴格收緊，沒有擴大暴露面。
- 規格已接受並駁回過：D140 把函式定義成與 create-wxl 的 `jsonStringifyEscaped` 相同；`review/disposition.md` 的 R-11 寫明 bidi 不修（要改須連 `create-wxl/src/text.mjs` 一起改）；`security-T-0076.md` 的 C12 是同類候選，已用相同理由駁回。
- 沒有實質攻擊路徑：名稱不能移動游標也不能拆行（C0、C1、LF 都已跳脫），剩下的只是顯示時的視覺誤導；hook 是否擋下 commit 與 `_redirects` 的內容不受顯示順序影響。
- 殘留（影響低，信心 0.6）：TB-S4 沒有寫明 C0、DEL、C1 以外的 Unicode 格式字元仍原樣輸出，與 T-0076 的 O-4 同類。

### C4：`number` 值的錯誤訊息

- 判定：誤報。資料流屬實：`challenge-numbers.ts:51-61` 用 `parseYaml` 讀 `number`，`:118` 用 `JSON.stringify(e.value)` 組訊息，YAML 雙引號字串 `"\x9b"`、`"\x7f"` 會原樣留在訊息中，經 `generate-redirects.ts:343-346`、`:677` 與 `challenge-lint-staged.ts:168` 印出。
- 不是新增：diff 只改了 `generate-redirects.ts` 的 `pathForHook` 與 `untrackedLines` 一帶（hunk `@@ -549,7 +549,19 @@`、`@@ -558,32 +570,33 @@`），`challenge-numbers.ts` 與 `challenge-lint-staged.ts` 完全沒出現。
- 沒有跨越信任邊界：能把內容寫進老師 repo 的人，也能直接改 hook 與 `package.json` 的 scripts。YAML 原始檔裡的 `"\x9b"` 是可見的跳脫文字，在 review 時比直接放控制字元更容易被看到。
- 方法論排除項（未消毒的輸入進 log）；D140 要求跳脫的範圍只有 PL-E05 至 PL-E12 引用的值與路徑，number fault 不是 PL-E 碼，也不是目錄名稱。
- 殘留（非安全的一致性問題）：同一個 hook 的 W4／W6 已跳脫，而 `challenge-numbers.ts:118` 的訊息沒有；可改用 `jsonStringifyEscaped`，或在 TB-S4 記為殘留。

### C5：空 patch 探測與 git stash 內部步驟不一致

- 判定：誤報（穩健性備註，不是安全缺陷）。沒有信任邊界：輸入全部來自執行者自己的 repo、index 與 working tree，觸發條件（sparse checkout、已 stage 但被 ignore 的檔案）都由使用者自己控制。
- 逐項檢查：(a) sparse／skip-worktree：探測 index 沒有 skip-worktree 位元，`EMPTY_PATCH` 會是 false，走改動前的原始行為，沒有退化。(b) 已 stage 但被 ignore 的新檔：真 index 在 REST 下含該檔，`git diff-index --quiet --cached HEAD` 不成立，補救不執行，push 的 stderr 照印並結束。(c) `EMPTY_PATCH=true` 且 push 成功時 stderr 被丟棄：只發生在探測判定 working tree 等於 HEAD 的窄情境，被吞的只是警告。
- 有破壞性的補救路徑（`git checkout --no-overlay "$OWN_ENTRY^2"`）要四個條件同時成立才執行（push 失敗、`EMPTY_PATCH=true`、已取得 `OWN_ENTRY`、真 index 在 REST 下等於 HEAD），且還原來源是 hook 自己剛存的 entry。探測不一致最多讓補救不執行，回到 O5，不會在錯誤狀態下執行。
- 這與 stage 6 的 F1、F11 同一個主題；stage 6 的 checker 另以七種狀態實測，沒有資料遺失（見 `code-review-T-0078-disposition.md` 的 F1）。

### C6：補做的 checkout 觸發 `post-checkout` hook

- 判定：誤報。`post-checkout` 是 repo 擁有者自己安裝的程式碼，與 `pre-commit.sh` 同一信任域；要讓它執行，必須先能寫 `.git/hooks` 或 `core.hooksPath`，那本來就能直接執行任意程式。
- 中間狀態沒有新暴露：`git stash push --keep-index` 正常成功的最後一步就是同一個 checkout，同樣觸發 `post-checkout`，hook 看到的狀態與一般成功時相同。
- 候選建議的 `git restore` 很可能也會觸發 `post-checkout`（`builtin/checkout.c` 的 `checkout_paths` 共用；從原始碼結構推論，沒有執行驗證），既有的 `restore_entry` 也已用 `git restore`。

### C7：整個未追蹤的 `platform/challenge/` 不展開

- 判定：誤報。行為屬實：`pre-commit.sh:494` 排除收合成單一 tree 的 `platform/challenge/`，`untracked_tree_child` 只認 `platform/challenge/<slug>/` 一層，所以宣告資料夾一個 W4a 行都不會有。
- 不是新增：base 對每個路徑呼叫 `untracked_tree_child`，從來沒有處理收合的 tree；T-0078 只替語系 brief tree 補上展開（S50 clause 1），宣告樹的行為沒變。S50 也沒有要求宣告樹。
- 沒有安全影響：W4a 只是提示，漏掉不會讓未追蹤內容進入 `_redirects`，也不會讓 hook 放行它本來該拒絕的 commit；觸發條件由 commit 的人在自己的 checkout 裡造成，正常的 range 一定追蹤示範題的宣告。
- 殘留：與 T-0058 item 2（宣告樹）同一類；`pre-commit.sh:486` 的註解前提已在 stage 6 的 STD-5／F10 修正；行為本身列為候選票。

### C8：效能與可用性

- 判定：誤報。方法論把 DoS 與資源耗盡列為硬性排除項目（`upstream-security-review.md:43、:45、:139`），候選自己的類別也寫「DoS 類」。沒有外部攻擊者能控制輸入：觸發條件（`platform/` 底下大量或大型未追蹤檔案、filter driver）由同一位開發者控制。
- 事實核對：`:495` 的 `git ls-files --others` 只在整棵 brief tree 未追蹤時對該 tree 執行一次，且既有的 `:525` 已經遞迴列出 `platform/` 的未追蹤檔並用 `cp -p` 複製；`:547-548` 的探測因沒有 stat 資料會重新 hash（約 2 倍成本），寫入的 blob 與 stash 本來會寫的相同，之後由 gc 回收。

## 成立的發現

無。

## 給串鏈分析的殘留備註

這些都是低嚴重度、非這張票新增的觀察，已在 `code-review-T-0078-disposition.md` 依 F7、F10 歸為「另一張票或步驟」，留給 epic 的串鏈分析（chain analysis）與使用者決定要不要開票：

| 項目 | 殘留內容 | 建議 |
|---|---|---|
| C1 | 驗證器的 `✗`、`⊘`、`✓` 與 `- <msg>` 行仍原樣印出名稱；TB6 的措辭容易被讀成「採用 T-0058 後 hook 全部跳脫」 | 讓 `deriveSlugs` 拒絕不符 `SLUG_GRAMMAR` 的 slug 或統一套用 `escapeName`；或在 TB-S4／TB6 註明驗證器訊息不在範圍內 |
| C2 | `restore_entry` 的 symbolic link 訊息（`pre-commit.sh:273`、`:286`）仍印原始路徑 | 在 TB-S4 補記，或改由 Node 的 `escapeName` 處理 |
| C4 | `challenge-numbers.ts:118` 的 number fault 用 `JSON.stringify`，DEL 與 C1 原樣輸出 | 改用 `jsonStringifyEscaped`，或在 TB-S4 記為殘留 |
| C7 | 整個未追蹤的 `platform/challenge/` 沒有 W4a 行（T-0058 item 2 的同類，宣告樹） | 候選票：對宣告樹也展開成 `<tree><slug>/`；於 close-out 列出 |

C3 的 bidi 與零寬字元殘留是 D140 與 R-11 已接受的設計，只建議在 TB-S4 寫明。

## 檢查了什麼

- 追蹤的資料流：資料夾名稱經 `git ls-files -z`、NUL 清單、Node 的 utf8 解碼、`escapeName`，到終端機；staged 路徑經 argv 到驗證器再到終端機；git stash 的內部步驟（add、diff-index、apply -R、checkout --no-overlay）與 hook 補救的對應；bash 的引號、分詞、glob（case word、`${var#"$tree"}`、`read -r -d ''`、`IFS=`、bash 3.2 的 `set -u` 與空陣列）；暫存檔都在 `mktemp -d` 的 `$WORK` 之下；`_redirects` 內容的來源。
- 讀過的檔案：`scripts/pre-commit.sh` 全檔、`scripts/generate-redirects.ts` 的相關段落、`.vitepress/layout-error.ts`、`.vitepress/source-layout.ts` 的 `legacyPageLine`、`scripts/challenge-numbers.ts`、`scripts/challenge-lint-staged.ts` 全檔、`scripts/challenge-validate.ts` 的訊息字串（grep）、兩個測試檔的新增案例、票的 test plan、Comments 與 coverage report、`traceability.md` 的 D72、TB-S1 至 TB-S4、S50、T7 與第 223 行、`spec.en.md` 的 TB6。
- 結論重點：新的 bash 程式碼沒有發現引號、分詞或 glob 的缺陷，NUL 處理正確；不合法的 UTF-8 位元組會被 Node 轉成 U+FFFD，不會原樣輸出；`_redirects` 的規則文字這次沒有變動，`escapeName` 只用在 stderr；這次變更不涉及任何挑戰，所以 ADR-0005 的刻意弱點不適用。

## 沒有涵蓋的範圍

- 沒有實際執行：沒跑 git、vitest 或 hook，所有結論來自靜態閱讀與推理，包括 git 2.54 stash 內部步驟的順序，以及 `post-checkout` 是否被觸發。
- 沒有讀完 `references/upstream-security-review.md` 與 `docs/agents/review.md` 全文（依 SKILL.md 與任務提示的方法論進行），也沒有逐條讀 ADR-0005。
- 沒有做依賴掃描，也沒有評估速率限制或可用性（C8 只是順帶列出）。
- 沒有逐行審查 `challenge-validate.ts` 與 `challenge-analyze.ts` 的全部訊息，只用 grep 看過帶 slug 的字串；沒有審查 `create-wxl`。
- 沒有做 stage 8 的 V-S1 至 V-S7（預覽部署、Browser panel），也沒有檢查 `_redirects` 在 Cloudflare 或 GitHub Pages 上的實際行為；TB-S1 不在這次 diff 範圍內。
- 不涉及 Windows：檔名在 Windows 不能含控制字元，相關測試會跳過。
- 票裡記錄的 `ENOTEMPTY` 拆除競態屬測試穩定性，已在 stage 6 的 F12 處理，不是安全問題。
- 沒有做跨票的串鏈分析；那是 epic close-out 的工作。

## 聲明

這份報告**不**主張整個專案是安全的。它只說：在上述範圍、方法與限制下，這次變更沒有成立的安全發現。
