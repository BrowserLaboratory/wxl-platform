# T-0088 第 7 階段審查原文：第 2 次補審

`harness-reviewer` 在 2026-12-27 對 `011bea3..2ee1ecc` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [security-T-0088.md](security-T-0088.md)。

---

## 範圍與前提
- 審查包 `<scratchpad>/review-SEC3/`：base `011bea3`、HEAD `2ee1ecc`，只有 committed 層。working tree 與 index 都是乾淨的，沒有 untracked 檔案。兩份 SKILL.md 的 blob 都是 `e339813..ba904c5`，內容完全相同（符合 K5）。
- 我讀了 `.claude/skills/wxl-fork-init/SKILL.md` 第 27–117 行，並對照 `scripts/fork-init.ts`、`scripts/create-translation.ts`、`scripts/generate-redirects.ts`、`scripts/pre-commit.sh` 與 `package.json`。F10、F13 已標為「不改」，這次不重報。
- 沒有 high，也沒有確認的漏洞。沒有任何一條指示會讓 agent 未經使用者同意就寫入、刪除檔案或跳過檢查。

## 1. 標為「已改」的項目

| 項目 | 結果 | 依據 |
|---|---|---|
| F1 | 已解決 | 第 66 行改成「結束碼不是 0」就轉給使用者，涵蓋 `create-translation.ts` 的結束碼 1、2、3（第 14–19 行），也涵蓋結束碼 3 的「delete it…」（第 179 行）和結束碼 2 的「run pnpm redirects:generate」（第 203 行） |
| F2 | 已解決 | 第 66 行：「不同意，或只願意補一部分，就當作回覆 `none`」 |
| F6 | 大致解決，有一個殘留問題（見 N3） | 第 76 行加了 B 模式的出路 |
| F3 | 已解決 | 第 80 行點名 `failed to remove …`，和 `fork-init.ts:726`、`:1848` 的字樣一致 |
| F8 | 部分解決（見 N1） | 列出的原因之一不準確 |
| F4、F7、F12 | 已解決 | 第 76 行「一律轉給使用者決定，同一次輸出裡的也是」涵蓋 `generate-redirects.ts:647-651` 的 W6r；第 79 行「不要自己動手修。例如…」；第 116 行「等任何方式」。`package.json:43` 用的是 simple-git-hooks，它有 `SKIP_SIMPLE_GIT_HOOKS` 環境變數，所以「環境變數」的說法屬實 |
| F5 | 已解決 | 第 65 行先比對所有資料夾名稱，再找缺頁；regex 和 `.vitepress/challenge/shortLink.ts:95` 的 `SLUG_GRAMMAR` 相同 |
| F9 | 已解決 | 第 66 行寫明會重新產生 `_redirects`，和 `create-translation.ts:199` 相符 |
| F11 | 已解決 | 第 76 行「使用者要你代勞時才由你做」，和第 72 行一致 |

另外核對過的陳述（屬實）：
- 第 66 行「換了主語系之後，它會拒絕」：`create-translation.ts:151` 有對應的拒絕。
- 第 81 行 A7、A10、A11 停下時還沒寫入任何檔案：
  - A7 和 A11 的錯誤都出在寫入階段之前（`fork-init.ts:1629-1657`、`:1717`，寫入階段從 `:1745` 開始）。
  - A10 的錯誤由編輯前的檢查拋出（`fork-init.ts:1163-1195`、`:1611`），同樣在寫入階段之前；`writePrimaryLocale` 在 `:1883` 才執行。

## 2. 新發現

**N1（low）**
- 位置：`.claude/skills/wxl-fork-init/SKILL.md:80`（`.agents` 那份同一行）
- 問題：寫入失敗的原因描述不準確。
- 證據：
  - 文字把「留有 `<檔名>.fork-init-tmp`」列為常見原因。但 `fork-init.ts:684-693` 會先自動刪掉殘留的 tmp（是 symlink 也會 unlink），只有刪不掉時（例如它是資料夾）才會失敗。
  - `failed to remove …` 只出現在刪除 deploy workflow 的地方（`:1846-1848`），那裡根本沒有 tmp 檔。
  - `:714-722` 的註解說明，錯誤訊息是刻意不印出 tmp 名稱的。
- 影響：使用者或 agent 會去找一個通常不存在的原因，排錯方向偏掉。不會造成未經同意的寫入：文字是請使用者排除原因。
- 信心：高。

**N2（low）**
- 位置：`SKILL.md:68`
- 問題：「不留的話，刪掉之後要執行 `pnpm redirects:generate`」沒說要刪到哪一層。
- 證據：`create-translation.ts:184-190` 會建立 `platform/<L>/challenge/<slug>/` 資料夾。如果只刪 `index.md`、留下空資料夾，`isTaken`（`:99-105`、`:161`）以後會用「Translation already exists」拒絕替這題重新建立說明頁。git 和產生器都不會注意到空資料夾。
- 影響：之後真的要換主語系時，第 4 步會被拒絕，形成看不出原因的卡關。刪除本身已經過使用者同意，沒有安全疑慮。
- 信心：中。

**N3（low）**
- 位置：`SKILL.md:76`
- 問題：B 模式的出路「（B 模式則是自己把 `range.json` 改回去）」有三個缺口：
  1. 這裡沒有提醒只改 `primaryLocale`、不要重寫整份檔案。第 77 行（A10）的提醒只掛在 CLI 錯誤底下。
  2. 「自己」是指 agent 還是使用者，不夠明確。前面已有「先問使用者；同意之後」，所以同意這一點本身有涵蓋。
  3. 「做完上面四步再換一次」裡的四步，在第 61 行定義為「執行 `fork:init` 之前」，主語系決策也標明只在 A 模式問（第 49 行）。B 模式第一次換主語系時（第 83 行）並沒有要求先做這四步，只有出錯回復時才用到，前後不對稱。如果切換前原本沒有 `range.json`，「改回去」也可能被理解成刪掉整份檔案。
- 影響：agent 手改時可能弄丟 `upstream`，升級會因此停下（第 128 行）。
- 信心：中。

**N4（low，資訊性）**
- 位置：`SKILL.md:81`
- 問題：舊版寫的是「其他停下的情況，包括 A7、A10、A11，都還沒有寫入任何檔案」，新版縮小成只講 A7、A10、A11。
- 證據：A1–A6、A8、A9 與參數錯誤其實也都發生在寫入之前（`fork-init.ts:1342-1687`）。這些停下的情況，加上沒被攔下的例外（B 模式寫入失敗 `:1279-1281`、`:1719` 讀取失敗），在「出錯時」都沒有「轉給使用者、不要自己修」的指示。這個缺口原本就有，新版沒有直接造成，只是少了「沒寫入」這項資訊。
- 影響：遇到這些錯誤時，agent 可能自行修改 `package.json`、`config.mts` 等檔案。第 104 行的 anti-pattern 只能部分約束這種行為。
- 信心：中。

**N5（low）**
- 位置：`SKILL.md:66–68`
- 問題：中途失敗後的狀態沒有交代。
- 證據：`create:translation` 結束碼 2 代表說明頁已經建立，但 `_redirects` 沒有重新產生（`create-translation.ts:15-18`、`:198-205`）。轉給使用者之後，skill 沒說要不要繼續翻這一頁或處理下一題。第 68 行的刪除與重新產生 `_redirects`，前提是「做完第 4 步」；做到一半失敗、使用者決定不換時，不在這句的範圍內，留下的骨架與 `_redirects` 沒有處理說明。
- 影響：可能留下沒翻譯的骨架，或是過期的 `_redirects`。CI 和 hook 會抓到，不會靜默出錯。
- 信心：中低。

## 結論
這次差異沒有造成新的安全問題，也沒有授權 agent 越權操作的指示。標為「已改」的項目中，F8 有不準確的原因描述（N1），F6 在 B 模式還有手改 `range.json` 的風險（N3），其餘都達到目的。新發現 N1–N5 都是 low 等級的準確度或完整度問題。
