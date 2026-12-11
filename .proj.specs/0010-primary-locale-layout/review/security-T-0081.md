# Stage 7 安全審查：T-0081（升級會搬動舊版面的靶場）

## 範圍

- worktree：`/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0081`，分支 `tickets/T-0081/upgrade-moves-legacy-range`
- base：`f44a364`；HEAD：`128bfaf520b945fae5cbd916053962119acdd7fb`
- 範圍是 committed 層的變更（`git diff --stat f44a364 HEAD` 共 25 個檔案，票本身是紀錄，不在審查範圍）：
  - 執行期程式（`create-wxl/src`）：新增 `layout-move-range.mjs`（8a 的範圍規劃與 RC1 至 RC6）；修改 `upgrade.mjs`（步驟 7a、7b、8a 與報告）、`merge-plan.mjs`、`merge-apply.mjs`（刪除與寫入清單、`range.json` 的寫入）、`messages.mjs`、`upgrade-report.mjs`、`layout-move.mjs`；
  - 測試與固定資料：`create-wxl/test` 下的七個 `upgrade-move-*.test.mjs`、`helpers/move-fixtures.mjs`、兩份 `selected-excerpts` fixture，以及三個既有測試檔的小幅修改；
  - 文件：`GLOSSARY.md`、`README.md`、`README.en.md`、`traceability.md`（revision 2.9）。
- 這份報告寫的是 stage 6 修正回合之前的版本（HEAD `128bfaf`）。修正回合之後，工作樹改了 `create-wxl/src` 的下列地方：頁面讀取迴圈在讀取前先呼叫 `hasSymlinkInPath`（C1，即 G1-13、B-03）、`walkFailures` 以 NFC 對照 tracked 清單（B-04）、RC3 的兩個列舉包進 `at()`（B-07）、7b 的迴圈加了 `guard.throwIfRaised()`（G1-11）、UP-E11 多了不帶語言的 reason（G1-01），以及一批註解。這些改動沒有再交給 stage 7 的審查者重讀；stage 6 的 checker 讀過行為改動，沒有找到缺陷（見 `code-review-T-0081-disposition.md` 的「After the checker」）。所以下面每個候選的行號與流程都以 `128bfaf` 為準，C1 的缺口在 stage 6 已修。

## 方法

依專案 `.claude/skills/security-review/SKILL.md` 與 `docs/agents/review.md`，以 `traceability.md` 的「Trust boundaries › Area U」（B1 至 B6，承接 0006 的 B1 至 B6）與 TB 系列為準。

| 階段 | 執行者 | 內容 |
|---|---|---|
| 第一關：找候選 | 一位 `harness-reviewer`（Opus 5.5，high），只讀 | 列出 15 個候選（C1 至 C15），不自行判斷是否誤報 |
| 第二關：判斷誤報 | 每個候選各一次獨立的 false-positive 判定（`harness-reviewer`，只讀） | 沿信任邊界追到可觀察的影響，對照 spec、方法論的排除條款與既有的 0006 審查結論 |

審查者只有 Read、Glob、Grep，沒有 shell：沒有執行 git、vitest 或建置，所有結論都來自讀程式碼與推理，各判定的信心值寫在表裡。C5 另有一次由 parent 在 HEAD 上做的探測（見 C5）。第一關沒有讀 `references/upstream-security-review.md` 與 ADR-0005 的全文，只用 SKILL.md 摘錄的部分；本 epic 沒有 ADR-0005 的刻意弱點，這次變更沒有碰任何題目的程式碼。

## 結論

**成立的發現：0 項。15 個候選全部判為誤報（false positive）**：行為多半屬實，但不是這次新增的攻擊面、沒有跨越信任邊界，或屬於方法論與 spec 明文接受的排除項目。

幾個候選有殘留，但都不是 stage 7 的缺陷：

- C1 是真實的 spec 偏離（D139、E4），已在 stage 6 當作修正項處理（G1-13、B-03），不是安全缺陷。
- C5 是真實的錯誤分類（遞迴 YAML 別名使 `planLayoutMove` 丟出 `RangeError`，結果是 CW-E14 而不是 UP-E14），列為候選 ticket，在 epic close-out 處理。
- C2、C9 的部分寫入，由還原指令復原，是 spec 規定的失敗模式。
- C3、C4、C12 是檔案系統層級的限制，承襲 0006 的 P-9 與 B4 已接受的限制。

## 候選與獨立判定

| 候選 | 位置 | 類別 | 候選者的嚴重度 | 判定（信心） |
|---|---|---|---|---|
| C1 | `layout-move-range.mjs:30-47`（頁面讀取迴圈） | 跟隨符號連結，規格偏離（D139、E4） | low | 誤報（0.80）；規格偏離已在 stage 6 修正 |
| C2 | `layout-move-range.mjs:144-178`、`:199-213` | 寫入後才停止（部分寫入） | low | 誤報（0.85） |
| C3 | `layout-move-range.mjs:161-166`、`:180-195` | 大小寫、Unicode 別名造成無聲覆寫 | low | 誤報（0.85） |
| C4 | `upgrade.mjs:524-569`（7b） | 異常的 base 封存檔使 B′ 內容錯誤 | low | 誤報（0.80） |
| C5 | `layout-move.mjs:53-74`、`:104-120` | brief 的遞迴 YAML 別名使堆疊溢位 | low | 誤報（0.85）；另有錯誤分類缺陷 |
| C6 | `layout-move-range.mjs:20-27`、`:72-101` | 非跨版面的升級也被 walk 擋下（可用性） | low | 誤報（0.93） |
| C7 | `layout-move-range.mjs:126-134` | 只做 `stat` 而跟隨連結，可能卡住 | low | 誤報（0.88） |
| C8 | `text.mjs:25-34`（用於 `messages.mjs`） | 終端機輸出偽裝（bidi、零寬字元） | low | 誤報（0.88） |
| C9 | `merge-apply.mjs:146-192` | 寫入後才停止（可還原的部分寫入） | low | 誤報（0.88） |
| C10 | `merge-apply.mjs:78-79` | `range.json` 內容不驗證 | low | 誤報（0.92） |
| C11 | `layout-move-range.mjs:38-46` | Windows `core.symlinks=false` 下，追蹤中的連結被當成頁面搬移 | low | 誤報（0.85） |
| C12 | `merge-plan.mjs:459-461`、`layout-move-range.mjs` | 非 UTF-8 檔名造成路徑混淆 | low | 誤報（0.80） |
| C13 | `layout-move-range.mjs:38-46` | TOCTOU | low | 誤報（0.92） |
| C14 | `layout-move-range.mjs:199-213`、`:167-176` | RC5 的規格偏離 | low | 誤報（0.90） |
| C15 | `layout-move-range.mjs:44-45` | 名稱以 `.md` 結尾的 gitlink 或目錄被錯誤分類 | low | 誤報（0.92） |

### C1：頁面的父層是連結時先讀取、後由 RC1 停下

- 候選的流程：被追蹤頁面的父目錄是符號連結 → `lstat` 只對最後一段不跟隨連結，父層連結照樣被跟隨 → 頁面本身不是連結，於是被 `readFile` 讀進來 → 之後才由 RC1 以 `symlink` 停下。
- 獨立判定：安全面誤報。理由：
  1. 正常流程碰不到。被追蹤頁面的父目錄若是連結，`git status --porcelain` 會把該索引項目顯示為 ` D`，step 4（UP-E03 `changes`）就會停下；assume-unchanged 與 skip-worktree 也已在 `upgrade.mjs:222-229` 擋掉。剩下只有 step 4 之後、8a 之前另一個行程改動檔案系統的競態，而 B4 把「Another process changing the range during the run」列為模型之外。
  2. 沒有寫入，也沒有洩漏。讀進來的內容只當 `planLayoutMove` 的輸入；只要規劃回傳 op，RC1 就會用 `hasSymlinkInPath` 判定 `symlink` 並設為 final，E1 保證失敗時什麼都不寫，輸出只有經 `jsonValue` 跳脫的路徑與鍵（B5）。目標若是 FIFO 或裝置，第 39 行在 `readFile` 之前就以 `isFile()` 為 false 拋出 UP-E11，不會阻塞。
- 殘留：D139 與 E4 寫的是「頁面路徑上，或靶場內它的某個父層」都是 `symlink` 而且不讀取，實作只擋了頁面本身。這是 spec 偏離，不是安全缺陷。stage 6 當作修正項處理（G1-13、B-03）：頁面讀取迴圈在 `lstat` 之前呼叫 `hasSymlinkInPath`，命中時回報 `symlink` 且不讀取；U154 (e) 是紅轉綠的測試。

### C2：寫入後才停止（部分寫入）

- 候選的流程：upstream 的路徑與某個 move 的 `to` 之間有檔案與資料夾的真前綴衝突（例如 T 新增 `platform/en/x.md/y.md`，而教師的頁面搬到 `platform/en/x.md`）→ RC3 只比摺疊後相等、RC5 只 `lstat` 磁碟 → step 9 先刪除所有 `from`、依排序先寫出 `platform/en/x.md`，再 `mkdir` 時得到 `EEXIST`／`ENOTDIR`，以 UP-E09 結束。
- 獨立判定：誤報。機制屬實，但攻擊者沒有拿到額外能力：能控制 T 的人本來就能透過 M5/M12 把任意內容寫進教師靶場（例如 `package.json` 的 scripts），這個停在一半的狀態比既有能力弱得多。失敗方式是 fail-closed，UP-E09 帶還原指令，復原後沒有永久損失。方法論的排除條款（可用性、缺少強化措施）也適用。
- 殘留（穩健性，不是安全缺陷）：這個真前綴衝突和 0006 時代不同，搬家之前它會被 `merge-plan` 的父層檢查攔成 UP-A10，現在因為檔案在 step 9 前還不在目的地而攔不到。spec 本身規定了「父層檢查在磁碟上跑」與 step 9 的先刪後寫（D94、U121、U122）。列為 OPEN-QUESTIONS 與 spec 修訂候選，在 epic close-out 交給使用者，這張票不處理。

### C3：大小寫與 Unicode 別名造成無聲覆寫

- 判定：誤報。RC3 的摺疊鍵是 `normalize('NFC').toLowerCase()`，和 0006 的 P-4 同一把鍵；它比 NTFS 的 `$UpCase` 或 APFS 的摺疊窄（例如 `ſ`、`ı`、`ς`），所以在不分大小寫的磁碟區上，兩個名稱在規劃階段都不在磁碟上時，可能在 step 9 覆蓋同一個目錄項目。但名稱來自教師自己 tracked 的頁面或可信的 T，找不到跨越 Area U 信任邊界的攻擊者路徑；B4 已寫明「RC3 inherits P-9's file-system limits」，這個摺疊寬度屬 0006 的 security-T-0027 已處理為 hardening 的項目。
- 殘留（hardening，low）：B4 的 Does not protect 欄可以點名 P-4 的摺疊寬度。沒有在 NTFS 或 APFS 實測。

### C4：異常的 base 封存檔使 B′ 錯誤

- 判定：誤報。機制屬實：base 側的 `target-exists` 只用 `existingPaths.has(to)` 做完全相等比較，在不分大小寫的檔案系統上，7b 的 `writeFile`（沒有 `'wx'`）可能讓 `platform/en/foo.md` 覆寫 `platform/en/Foo.md`，使 B′ 與 U-§4 step 7 的定義不同。但這完全符合 spec 對 base 側 `target-exists` 的字面定義（「a `to` already in B」，U29），B1 的 Does not protect 也已接受「`--from` 的 base 隱藏一個 upstream 變更」。攻擊者沒有因此多得任何能力。
- 殘留：不分大小寫檔案系統上，中途遷移的 `--from` base 會讓 B′ 與定義不同，是 spec 的缺口，不是實作偏離。列為 close-out 的 spec 問題。

### C5：brief 的遞迴 YAML 別名

- 候選的流程：`yaml` 的 `toJS` 支援遞迴別名，`title: &a [*a]` 不產生 `doc.errors`，也不觸發 `maxAliasCount` → `trySplit` 的 `deepEqual` 沒有循環偵測 → 無限遞迴 → `RangeError: Maximum call stack size exceeded`。
- 獨立判定：安全面誤報（0.85）。機制由 `yaml` 原始碼逐行讀過確認，但沒有保護目標被破壞，也沒有跨越信任邊界；這份 YAML 來自 upstream 的 brief 或教師自己的 brief。
- 殘留（非安全缺陷）：這是錯誤分類。`RangeError` 不是 `PlanningError`，所以結果是 CW-E14，而不是 UP-E14 `frontmatter`。parent 在 HEAD 上用探測驗證過：`planLayoutMove` 對含 `title: &a [*a]` 的 brief 確實丟出 `RangeError`。列為候選 ticket（讓 `parseStrict` 偵測循環結果並回傳 `{ ok: false }`，或讓 `deepEqual` 具循環安全），在 epic close-out 開立，這張票不處理。

### C6：非跨版面的升級也被 walk 擋下

- 判定：誤報。`planRangeMove` 不論 B 或靶場是否為舊版面都先跑 walk，有失敗就回傳 UP-E14 `range`、exit 1，每個未追蹤的頁面各跑一次 `git check-ignore`。這正是 spec 的規定（「A walk failure is reported even when no tracked legacy page exists」，每個未追蹤頁面一次 `check-ignore` 是 E3 的呼叫點）。是可用性偏好，不是可利用的缺陷。
- 殘留：若使用者覺得對已搬完的靶場太嚴，那是 spec 修訂，不是這張票。

### C7：只做 `stat` 而跟隨連結

- 判定：誤報。`linksToDirectory` 只做一次 `stat`，沒有讀或寫；spec 要求「`stat` 報告為資料夾」的連結要是 token `symlink`。在無回應的掛載點上卡住屬可用性問題（方法論排除），建置、Vite 與 IDE 本來就會跟隨同一個連結。

### C8：終端機輸出偽裝（bidi、零寬字元）

- 判定：誤報。`jsonValue` 只跳脫 C0、DEL、C1 與孤立代理，所以 U+202E、U+2066 至 U+2069、零寬字元等會原樣輸出。這是 D10、D140 與 TB1 明文接受的設計（R-11），`text.mjs` 在這次 diff 沒有變，新的輸出都經過 `jsonValue`（B5）。
- 殘留（文件，low）：B5 的 Does not protect 可以重述 TB1 的註記；更寬的跳脫要先改 `text.mjs` 與站台端的跳脫。

### C9：寫入後才停止（可還原的部分寫入）

- 判定：誤報。先刪後寫是 spec 規定的（step 9 的順序、D93），寫到一半失敗的路徑有測試涵蓋（U121、U122、U94），失敗時以 UP-E09 加還原指令收尾，`range.json` 在所有寫入成功後才寫。EACCES、ENOSPC 等環境錯誤不由攻擊者控制，路徑上沒有攻擊者。
- 殘留（穩健性）：在 8a 加可寫性預檢是 spec 層級的改進，留給之後的 epic。

### C10：`range.json` 內容不驗證

- 判定：誤報。`primaryLocale` 只要是自有屬性就不覆寫、不驗證，正是 D105「never overwritten」；B3 的 Does not protect 欄明列了這個情況。候選順帶指出 `range.json` 根是 `null` 時會丟 `TypeError`（結果是 UP-E09），這在 base 的 `hasOwnProperty.call(current, 'upstream')` 就已如此，不是這張票新增的。

### C11：Windows `core.symlinks=false` 下的追蹤中連結

- 判定：誤報。程式照 spec 的 `lstat` 定義（D139：已追蹤頁面在 `lstat` 回報一般檔案後才讀取），discovery 只從 `ls-files -s` 讀 mode 160000，連結列是非 Windows 的列（U51）。在 `core.symlinks=false` 的 Windows 上，連結會被簽出為一般檔案、`git status` 乾淨，搬家會把它變成文字檔；這與 D139 的「tracked as a link (mode 120000) is U51's symlink」不一致，但屬範圍決定，不是對某一列的偏離，也沒有跨越信任邊界。
- 殘留：在 epic close-out 決定 8a 是否要從 `readIndex` 已取得的輸出收集 mode 120000 的路徑，並在頁面迴圈中回報為 `symlink`。

### C12：非 UTF-8 檔名

- 判定：誤報。有損解碼屬實（`git-runner.mjs` 對 stdout 呼叫 `setEncoding('utf8')`，`merge-plan.mjs` 的 `split` 作用在已解碼字串上，Linux 上非 UTF-8 位元組變成 U+FFFD），但它承襲自 0006 的 `readIndex`，只發生在 Linux，需要能 commit 的人（與編輯任何頁面的權力相同），結果停在靶場內且可還原。
- 殘留（hardening）：之後可在 `readIndex` 偵測 U+FFFD 或重複路徑，以 UP-E11 停下。沒有實測。

### C13：TOCTOU

- 判定：誤報。兩條路徑（`lstat` 之後把頁面換成 FIFO，或 RC1 之後把父目錄換成連結）都需要另一個行程在執行期間改動靶場，這正是 B4 的 Outside the model（「Another process changing the range during the run」）。以路徑為基礎的 `unlink`、`rename` 迴圈是 0006 就有的設計。靜態的 D139 保證（`lstat` 先於讀取）在 `layout-move-range.mjs:32-40` 成立。

### C14：RC5 的規格偏離

- 判定：誤報。RC5 的「or is tracked」子句確實有實作，只是放在 `rangeChecks` 之前的轉換層：`layout-move.mjs:406-411` 對 `existingPaths.has(to)` 回報 `target-exists`，而 `planRangeMove` 把每條 `platform/` 底下的 tracked 路徑放進 `files`，E1 讓 `rangeChecks` 在那之後不再執行。純屬註解層面的問題，不是安全缺陷。
- 殘留：RC5 的註解可交叉參照這個子句由轉換層檢查（stage 6 的 B-06 已處理，checker 對那則註解仍留下一個 P1，見 disposition 檔的「After the checker」）。

### C15：名稱以 `.md` 結尾的 gitlink 或目錄

- 判定：誤報。D139 規定頁面路徑上的資料夾是 UP-E11 並點名該路徑，D142 規定這時立刻停下、不印 UP-E14 的行（已收集的失敗也不印）；`layout-move-range.mjs:39` 正是如此。候選舉的例子 `platform/zh-TW/notes.md` 也不會產生 submodule 行（`gitlinkFailures` 略過語系資料夾的路徑）。要顯示 UP-E14 `submodule` 得先修訂 D139、D142。

## 成立的發現

無。

## 殘留與處理去向

| 項目 | 殘留內容 | 去向 |
|---|---|---|
| C1 | 頁面父層為連結時先讀後停（spec 偏離） | 已在 stage 6 修正（G1-13、B-03；U154 (e)） |
| C5 | 遞迴 YAML 別名使結果是 CW-E14 而非 UP-E14 `frontmatter` | 候選 ticket，epic close-out 開立 |
| C2、C9 | 部分寫入（真前綴衝突、step 9 中途失敗） | 還原指令依設計復原；C2 的真前綴衝突列入 OPEN-QUESTIONS 與 spec 修訂候選 |
| C3、C4、C12 | 摺疊寬度、不分大小寫的 B′、有損解碼 | 檔案系統限制，承襲 0006 的 P-9 與 B1、B4 已接受的限制；C4 另列 close-out 的 spec 問題，C3、C12 為 hardening |
| C11 | `core.symlinks=false` 的 Windows 上的連結 | epic close-out 的範圍決定 |
| C6、C7、C8、C10、C13、C14、C15 | 依 spec 的行為或模型之外 | 無需處理；C8 的 B5 文件註記可選 |

## 檢查了什麼

- 追蹤的資料流：8a 的 tracked 清單（`git ls-files -z`）到頁面讀取迴圈與 walk，再到 `planLayoutMove`、RC1 至 RC6；7a、7b 對 B 與 T 的封存檔套用（`archive-rules.mjs`、`pristine.mjs`）；step 9 的刪除與寫入、`range.json` 的追加；UP-E11、UP-E14、R3、R4、R6 的輸出與跳脫（`text.mjs` 的 `jsonValue`、`escapeChar`）；還原指令。
- 逐項追過、沒發現缺陷的部分：`git check-ignore` 一律用 `--` 加 `./`，`readIndex` 的參數固定（沒有參數注入）；yaml 的 `__proto__` 走 `defineProperty`，`Object.fromEntries` 與 `Map` 安全（沒有原型污染）；封存檔規則擋掉連結、`..`、反斜線與控制字元；UP-E14 與 UP-E11 都發生在 step 9 寫入之前，暫存目錄會被清除；還原指令可以撤銷 move 的刪除與新檔（前提是 RC6 確認新路徑沒有被忽略）；step 9 的寫入清單與刪除清單合併時去重。
- 讀過的檔案：`create-wxl/src` 的 `layout-move-range.mjs`、`layout-move.mjs`、`merge-apply.mjs`、`merge-plan.mjs`、`upgrade.mjs`、`git-named.mjs`、`run-shared.mjs`、`archive-rules.mjs`、`fsops.mjs`、`text.mjs`、`messages.mjs`、`upgrade-report.mjs`、`pristine.mjs`，以及 `node_modules/yaml` 的 `addPairToJSMap.js`、`Alias.js`、`compose-node.js`；`traceability.md` 的 U-§4（步驟順序、discovery、RC1 至 RC6、erratum E1 至 E6、codes、canonical sentences）與「Trust boundaries › Area U」；`docs/agents/review.md` 與 `.claude/skills/security-review/SKILL.md`。
- 結論重點：新增的執行期表面是 8a 的範圍規劃、7b 對 base 的搬移、step 9 的刪除與寫入，以及 `range.json` 的追加。所有路徑都以教師自己的靶場與 upstream 封存檔為輸入，沒有新的網路、憑證或 shell 呼叫；git 呼叫的參數固定，輸出經 `jsonValue` 跳脫。沒有秘密或憑證出現在 diff 或票的文字裡。

## 沒有涵蓋的範圍

- 沒有實際執行任何東西：沒跑 vitest、沒重現任何候選，所以 C3（NTFS、APFS 的摺疊行為）、C5（yaml 遞迴別名使堆疊溢位，除了 parent 的一次探測）、C12（`runGit` 的解碼）都只是程式碼推論。
- 沒有逐行讀 `create-wxl/test` 的 diff（3917 行），只用 grep 查遞迴別名的測試，沒有找到；測試與 fixture 的內容沒有做安全審查。
- 沒有讀 `references/upstream-security-review.md` 與 ADR-0005 的全文。
- 沒有審查相依套件（`yaml`、`tar` 等），也沒有供應鏈掃描。
- 可用性與資源耗盡只做有限記錄（C6、C7、C9）：大量頁面的記憶體用量、深層目錄的遞迴深度、bind mount 迴圈都沒有深入分析。
- 平行或其他行程造成的 TOCTOU 依 B4 屬於模型之外，只記錄成 C13。
- `GLOSSARY.md`、`README.md`、`README.en.md` 只確認過沒有新增指令型的內容。
- `runGit` 的實作（`git-env.mjs` 與 `deps.runGit` 的編碼與環境變數）沒有讀，沿用既有審查的結論。
- Windows 專屬行為（保留檔名、ADS 的 `:`、`MAX_PATH`、junction）只做了推論。
- stage 6 修正回合的改動沒有交給 stage 7 的審查者重讀（見「範圍」）。
- 跨票的串鏈分析屬於 epic close-out，不在這次範圍。
- stage 8 的端到端觀察（V-U1 至 V-U5）不在這份報告內。

## 聲明

這份報告**不**主張整個專案是安全的。它只說：在上述範圍、方法與限制下，這次變更沒有成立的安全發現。
