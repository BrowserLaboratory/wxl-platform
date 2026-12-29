> 委員會紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴（含 `file://` 連結）換成 repository 的相對路徑；這一份沒有出現。

# Epic 0012 委員會決議：第 1 階段的 19 題

日期：2026-12-29。`main` = `3af3ba5`（材料）；決議時 `main` = `c342057`。

## 依據

使用者 2026-12-29 的指示（master session 記錄的原句）：「epic 0012 的 19 題都找你（主席）、opus、astra、sol、neon 開委員會進行審查，各自調查研究後，再討論、決議，都要留下紀錄。後面所有問題都一樣，直接做完 epic 0012」。使用者另外說明：「astra sol 是 codex」「neon 是 agy」。

硬性停下點不在委員會的權限內（使用者先前的指示，仍然有效）：任何 `v*` tag、RP2、RP5、npm 登入、建立或刪除 GitHub repository、推或刪 fixture 分支。

## 委員

| 委員 | 模型與執行方式 |
|---|---|
| 主席 | Claude Fable 5.2（master session） |
| opus | Claude Opus，master 開的 subagent，只讀檔 |
| astra | `codex exec -m gpt-6-astra -s read-only` |
| sol | `codex exec -m gpt-6-sol -s read-only` |
| neon | `agy -p --model gemini-4-neon-high --mode plan`（等級由主席選；只用讀檔工具） |

三位外部委員在 repository 的唯讀副本（`main` 3af3ba5）裡工作。沒有任何委員執行專案的指令或測試；所有意見都是讀檔得到的。

## 程序

1. **第一輪**：五位拿同一份材料（`round1/dossier.md`），彼此看不到對方的意見，各交一份意見書（`round1/*.md`）。主席的意見書寫於讀到其他人之前。
2. **主席查證**：對各方指出的關鍵事實在副本裡查證（`round2/discussion.md` 的 V1～V7）。
3. **第二輪**：8 個分歧題連同各方立場與查證結果發回，每位回應對方的論點後投最終票（`round2/*.md`）。主席的票寫於讀到其他人第二輪回覆之前。
4. **計票**：多數決；平票由主席裁決。第一輪無分歧的題目列為同意事項，第二輪無異議即通過。

過程中的兩次技術問題（不影響內容）：第一次啟動時 astra、sol 卡在等標準輸入、neon 因非互動模式不能執行 shell 指令而沒有輸出；三位都重新啟動，改用正確的輸入方式與「只用讀檔工具」的說明。沒有放寬任何工具的權限。

題數：設計問題 18 題（原輸入未答的 17 題加 G3），另加程序題 P1（順序與發布點），合計 19 題。主席先前對使用者說「19 個設計問題」是算錯，已更正。

## 決議

### 分歧題（第二輪的票）

| 題 | 決議 | 票數 | 少數意見 |
|---|---|---|---|
| **D1 範圍**（G1） | epic 0012 收六張：F2～F6 加 G3。T-0092 是獨立的維護票（已落地） | 4：1 | 主席：只收 G3、F2（併入 flask 樣板）、F3、F4，其餘另開 epic；主席的次佳方案即本決議 |
| **D1 順序**（P1） | G3 獨立，可最先。F2 →（F3 ∥ F6）→ F5 → F4。F6 只等 F2；F5 等 F2、F3、F6；F4 等 F3、F5（可先草擬，正式的執行驗證對準 F5 之後的輸出） | 3：1：1 | opus：F4 不必等 F5（次佳方案接受 F5 先於 F4）。主席：見上 |
| **D1 發布點** | epic 結案（六張落地、串連分析做完）之後才發布，不在 epic 中途發布 | 5：0 | 無 |
| **D2**（G3） | 詞彙表的兩個語料測試只在上游執行，用現成的 `upstreamOnlySkipReason`；其餘結構與格式測試照跑 | 5：0 | 無（主席、astra、sol 由 A 改為 D） |
| **D3**（F3-4） | hook 的提醒改成不推測誰改、為何不同的中性句子（不出現「your version」「不要手改」）；有未追蹤題目時照現有邏輯另列 | 5：0 | 無（opus、主席改票） |
| **D4**（F4-1） | skill 在 B 模式明文停下：不換主語系、不建立或刪除說明頁、不改 `range.json`，請老師照 README 做；清掉現有文字裡 B 模式的殘留分支。仍要用執行驗證確認 agent 真的停下 | 5：0 | 無（主席、astra、sol 由 A 改為 B） |
| **D5**（F5-1） | 跳脫 `Cc`（C0、DEL、C1）、`Cs`（落單的 surrogate）、`Zl`、`Zp`，以及 `Cf` 扣除 U+200C 與 U+200D；變體選擇符（`Mn`）不動。超過 U+FFFF 的字元以 UTF-16 surrogate pair 的兩個 `\uXXXX` 表示。兩份跳脫函式（`.vitepress/layout-error.ts`、`create-wxl/src/text.mjs`）一起改並用同一組輸入比對。驗收條件改成「不含這個集合的訊息逐位元組不變」；`tests/unit/site/redirects.test.ts:993-999` 對 U+202E 的預期改為跳脫 | 5：0 | 無。未採納的次佳方案：再併入 66 個 noncharacter（neon） |
| **D6**（F5-3） | YAML 解析一律 `logLevel: 'error'`，不讓套件直接印警告；主程式對 `doc.warnings` 的判定與跳脫後的回報保留 | 5：0 | 無（astra 由 B 改為 A） |
| **D7**（F6-1） | verify 與 hook 用同一個函式、對同一份內容給同樣的結論。**`src/` 裡出現 `localhost`、`127.0.0.1`、`0.0.0.0`：兩邊都完整印出（經跳脫），兩邊都不擋。** flag 格式以 `FLAG_VALUE_SHAPE` 為唯一規則，由驗證（L1 與 hook 第一步）擋下，分析器不再有另一條。啟動開發伺服器的寫法（`app.run(` 這類）：F6 的第 8 階段先實測剛建好的 flask 題目在瀏覽器裡會不會因此壞掉；會壞就列為兩邊都擋的錯誤，不會就只提示。wxl-verify 的自動修正不得只因 `localhost` 字串就建議移除或取代 | 3：1：1 | sol：L2 也算失敗，加 `challenge.yaml` 的逐題豁免（須附理由）。主席：L2 也算失敗，豁免留給之後的 spec |
| **D8**（F2-1 的邊界） | (a) 找不到 `git`，或靶場不在任何 git 工作目錄：略過忽略規則的檢查，照常建立，印一行「沒有檢查 git 的忽略規則」。(b) 在工作目錄內但 git 回報錯誤（`check-ignore` 的結束碼不是 0 或 1，或執行失敗）：寫入之前拒絕，印出跳脫後的訊息。`dist` 一律由規則拒絕，與 git 無關 | 5：0 | 無 |

**D7 的計票說明**：astra、neon 投 D（警告都不擋）；opus 投「A＋縮小規則」，其內容是 flag 兩邊都擋、`localhost` 字串兩邊都不擋、`app.run(` 視實測而定。三者在「`localhost` 字串不擋」「flag 由單一規則擋」上相同，astra 與 neon 的次佳方案也都是「縮小到明確的伺服器啟動寫法才擋」，所以主席把三票合計為同一決議。**這個決議會放寬現有的 hook**：今天含 `localhost` 的題目無法 commit，之後可以。理由是那條規則是對整個檔案的字串搜尋，SSRF 這類平台列為可出的題型必然命中（`scripts/challenge-analyze.ts:59-64、:243-258`；`.claude/skills/wxl-create/SKILL.md:86`）；題目真的因寫死位址而壞掉時，由 L3 的攻擊測試抓到。

### 同意事項（第二輪無異議通過；opus 對第 5、12 條提了修正，主席採納並標明）

1. **G2**：不做 flag 檢查，OQ-034 維持 open，spec 的「不做」明寫。
2. **F2-1**：`dist` 用規則擋，其他名稱在建立時問 `git check-ignore`；檢查實際要進版控的每個來源檔路徑（宣告、主語系說明頁、app 與 flag 等；本來就被忽略的產物如 `runtime.wasm` 不算），訊息印出是哪條忽略規則。邊界見 D8。
3. **F2-2**：既有的 `dist` 題目由檢查、短連結產生與建置拒絕，訊息說明怎麼改名（宣告資料夾與各語系說明頁一起改、`number` 不動，編號短連結延續；舊 slug 連結可能失效；工具不自動改名）。被 git 忽略的既有題目只由 `challenge:validate` 回報，不擋建置。
4. **F2-3**：另加共用的題目名稱檢查函式，不改 `SLUG_GRAMMAR`；保留名稱共用一個常數（`source-layout.ts`、`pageList.ts` 目前各自寫死）；`challenge:validate` 也要檢查名稱規則（目前沒有）；用一個測試逐一跑過所有入口。
5. **F3-1**：`fork:init` 在寫入之前，檢查這次執行固定會讀、寫、刪的每個檔案，加上它到靶場根目錄之間的每一層資料夾，以及暫存路徑；不是「不存在」或「讀得到的一般檔案」就停下。**修正（opus 提，主席採納）**：B 模式走訪整棵樹時遇到的連結照舊略過，並在輸出列出，不因此停下。
6. **F3-2**：hook 遇到 `_redirects` 或 `platform/public` 是連結就拒絕 commit；三處（`scripts/pre-commit.sh:383、:458、:608`）都在碰到之前檢查。
7. **F3-3**：預覽與執行由同一份動作清單產生各自時態正確的句子；清單標出刪除；`scripts/fork-init.ts:1827` 的 `replaced` 與 `:1851` 的 `removed` 一併處理。F4 可以拿掉 skill 裡為此加的補丁說明。
8. **F4-2**：讀過換主語系的代價要單獨問一題；只在新舊主語系不同且已有題目時問；問句直接列出最重要的幾條代價。
9. **F4-3**：寫入、刪除、正式執行的關卡，文字有動的各至少 10 次；其他分支至少 1 次。B 模式依 D4 驗證「不寫、不刪、不改 `range.json`」10 次。
10. **F5-2**：逐值跳脫，用共用函式；spec 先凍結完整的出口清單（輸入列的之外，至少補上 `scripts/challenge-lint-staged.ts`、`scripts/challenge-analyze.ts`、`scripts/challenge-verify.ts`、`scripts/challenge-retype.ts`、`platform/shared/challenges.data.ts`）；加端到端測試，用帶這些字元的靶場跑每個指令、檢查輸出的位元組。
11. **F6-2**：拿掉 flask 樣板的啟動區塊；加「每種後端剛建好就能通過 hook」的測試；第 8 階段先量改前剛建好的 flask 題目在瀏覽器的 Browser 面板能不能開（結果同時決定 D7 的 `app.run(`）。
12. **spec 另外要寫明的界線**：「拒絕時零寫入」只指預查階段的拒絕，寫入中途失敗的保證與回報另寫；發布驗收涵蓋打包後的 create-wxl 與 repository 裡的 `fork:init` 兩個入口；「verify 與 hook 一致」以同一份內容為準（hook 會收起未 stage 的修改）。**修正（opus 提，astra、neon 在 D7 的票也支持）**：flag 格式以 `FLAG_VALUE_SHAPE`（`scripts/challenge-source-display.ts`）為唯一規則。
13. **OQ-040**：每一個內容會進到終端機的邊界，在「不保護」寫明那一句（使用者已決定）。

### 委員指出、交給 spec 作者處理的事（不是決議）

- 現有跳脫函式用四位數印碼位（`.vitepress/layout-error.ts:40`、`create-wxl/src/text.mjs:68`），五位數的碼位會有歧義；D5 已規定改用 surrogate pair。
- F2 對 Cloudflare 上的短連結只能宣稱驗證到本機建置與瀏覽器，主機的行為要另外驗證或寫明沒有涵蓋（ADR-0010）。
- 既有但只存在老師本機、被 git 忽略的題目資料夾怎麼揭露。
- `.archive/` 裡下架題目的 YAML 警告不經 `challenge:validate`；那裡只取 `number`。
- F6-2 的推論「`app.run` 在 Pyodide 裡可能真的被執行」沒有實測。

## 主席的說明

- 八個分歧題裡，主席在第二輪對四題改了第一輪的立場（D1、D2、D3、D4），原因都是其他委員指出、主席查證屬實的事實；在兩題（D1 的範圍、D7）是少數，照多數決議。
- **與使用者先前決定的關係**：使用者 2026-12-28 決定六張票「前四張排在下一次發布之前，後兩張發布之後也可以」。本決議把六張（原五張加 G3）都排在發布之前，因為 epic 結案才能做串連分析；這比原決定更晚發布，不是更早。使用者要提早發布的話，可行的做法是把 F5（與 F4）拆到下一個 epic，由使用者決定。
- **所有委員都沒有執行過程式**。D7 的 `app.run(`、F6-2、D5 的 emoji 影響都標為待實測，由票的第 8 階段回答。
