> 委員會紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴（含 `file://` 連結）換成 repository 的相對路徑；這一份沒有出現。

# Epic 0012 委員會：第二輪（討論）

第一輪五位委員（主席 Fable、opus、astra、sol、neon）各自交了意見書。下面是**有分歧的 8 題**，列出每一方的立場與最強的理由，以及主席查證過的事實。請你針對對方的論點回應，然後投下最終的一票。repository 的唯讀副本仍是你目前所在的資料夾；規則同第一輪（只讀檔、不改檔、不執行會寫入的指令、不連網）。

第一輪沒有分歧的題目（G2、F2-1、F2-2、F2-3、F3-1、F3-2、F3-3、F4-2、F5-2、F6-2）列在最後的「同意事項」，沒有異議就照案通過；有異議請在最後一節提出。

## 主席查證過的事實（2026-12-29，main 3af3ba5）
- V1 `scripts/challenge-analyze.ts:59-64、:243-258`：內容分析只有兩種警告：flag 格式，以及 `src/` 任何檔案含 `127.0.0.1`、`localhost`（不分大小寫）、`0.0.0.0`。上游四道題目的 `src/` 都不含這些字串。
- V2 `scripts/challenge-lint-staged.ts:109-113`：hook **現在就**把這些警告當成拒絕。所以含 `localhost` 的題目（例如 SSRF 的黑名單）今天就無法 commit；F6-1 的 A 不會新增這個限制，只是讓 verify 提早說。`.claude/skills/wxl-create/SKILL.md:86` 把 SSRF 列為可出的題型。
- V3 `tests/unit/site/glossary.test.ts:162-176`：語料是 `platform/` 底下**所有** `.md` 加五份根目錄文件。老師自己寫的說明頁用到 13 個新造詞之一，也會讓測試變紅，不只網站名稱。`tests/__helpers__/upstreamDecision.ts:77-88` 有現成的「只在上游執行」機制。
- V4 `scripts/fork-init.ts:392-400`：CLI 拒絕 `--rebrand` 與 `--primary-locale` 並用。目前的 skill 在 B 模式請老師自己改 `range.json`（`.claude/skills/wxl-fork-init/SKILL.md:118`）。
- V5 `scripts/pre-commit.sh:383、:458、:608`：hook 有三處經由 `_redirects` 的路徑讀或寫（備份、失敗還原、寫入），不只 `:608`。
- V6 `scripts/pre-commit.sh:470` 列未追蹤題目時用 `--exclude-standard`，被 git 忽略的題目不在清單裡。
- V7 `scripts/create-challenge.ts:127`：`backend` 預設是 `flask`，所以 F6-2（flask 樣板剛建好就被 hook 拒絕）是預設路徑。

## 分歧題

### D1（G1＋P1）：epic 收幾張、順序、何時發布
- **Fable（第一輪）**：五張都收，照原順序 F2→F3→(F4∥F5)→F6，F4 落地後可發布。
- **opus**：五張加 G3 一張小票。順序 G3→F2→F3→F4；F6 只等 F2、與 F3 並行；F5 最後（等 F2、F3、F6）。發布點＝F4 與 F6 都落地。理由：F5 要改的輸出包含 F6 會動的 `challenge-lint-staged.ts`、`challenge-verify.ts`，F6 在後會讓 F5 的出口清單立刻過期；flask 是預設後端（V7），F6 是老師最常撞到的。
- **astra**：五張都收；F2、F3 可平行，F4 接兩者，F5 接穩定後的訊息，F6 接 F5；發布須含 T-0092、F2～F4 與 G3。
- **sol**：五張加 G3 第六張。F2→F3→F5→F4，F6 在 F2、F5 後可與 F4 並行；理由：F5 會改 `fork:init` 的輸出，F4 的 skill 驗證要對準最終輸出。發布點＝F2～F5、G3、T-0092。
- **neon**：只收 F2～F4 加 G3，F5、F6 另開 epic 0013。理由：`docs/agents/workflow.md` 規定 epic 結案才做串連分析；在 epic 中途（F4 後）發布，等於讓 F2～F4 沒做串連分析就上 npm，而且 F5 緊接著又改同一批打包檔。
- 待你回答：(a) 範圍；(b) F5 與 F6 誰先、F4 要不要等 F5；(c) 發布點，以及「epic 中途發布」是否可接受。

### D2（G3）：老師的文字撞到詞彙表的新造詞
- **Fable、astra、sol**：A——測試只排除首頁的網站名稱欄位（`hero.name`）。理由：仍保留對其他文字的檢查。
- **opus、neon**：D——詞彙表的兩個語料測試只在上游執行（用現成的 `upstreamOnlySkipReason`）。理由：V3，老師自己的說明頁一樣會紅，A 治不了本；這條規則管的是上游自己的用詞。
- 待你回答：A 或 D（或別的）。選 A 的請回應 V3。

### D3（F3-4）：hook 的「replaced your version／不要手改」提醒
- **Fable（第一輪）**：能分辨就說真正的原因，做不到就用通用句。
- **opus**：A＋具體方法——stash 之前用產生器對整個工作目錄算一次 `_redirects`；工作目錄的檔案與它相同就是工具產生的，不說「不要手改」。
- **astra、sol、neon**：B——改成不推測是誰改的中性句子，有未追蹤清單時另列。理由：blob 比較無法推定原因；V6，被忽略的題目不在未追蹤清單；neon 另指出 opus 的方法在工作目錄有未完成草稿時產生器會失敗。
- 待你回答：B，或 opus 的方法（請回應「草稿未完成時產生器失敗」怎麼處理）。

### D4（F4-1）：改過品牌名（B 模式）的靶場，由 agent 換主語系嗎
- **Fable、astra、sol**：A——由 agent 協助，問同樣幾題；sol、astra 強調要另外界定誰改 `range.json`、何時同意。
- **opus、neon**：B——skill 在 B 模式明文不換主語系、不建立或刪除說明頁，請老師照 README 自己做。理由：V4，CLI 本身拒絕這個組合，選 A 等於要 agent（或老師）手改 `range.json`；這條路從沒執行過，卻要加寫入與刪除的能力和至少 20 次執行驗證。
- 待你回答：A 或 B。選 A 的請具體說明 B 模式下 `range.json` 由誰改、agent 做哪幾步。

### D5（F5-1）：跳脫哪些字元
- 共識：C0、DEL、C1、落單的 surrogate（現況已有）之外，要加雙向控制字元。
- **opus**：再加 U+2028、U+2029；不跳脫 U+200D 與變體選擇符。
- **sol**：再加零寬空白；保留 ZWJ／ZWNJ。
- **neon**：整個 `\p{Cf}` 加 `Zl`／`Zp`，但排除 U+200C、U+200D；稱 `scripts/fork-init.ts` 已有同樣的字元規則可沿用（請自行查證 `validateCharacterRuleValue`）。
- **astra、Fable**：原選項 B（雙向與隱形格式字元都跳脫）。
- 待你回答：採哪一個集合。請注意草稿的驗收條件「沒有控制字元的訊息一字不變」與現有測試 `tests/unit/site/redirects.test.ts:993-999`（明定 U+202E 原樣輸出）都要跟著改。

### D6（F5-3）：YAML 套件的警告
- **Fable、opus、sol、neon**：A——`logLevel: 'error'`，不讓套件直接印。理由：`challenge:validate` 已把 `doc.warnings` 當成失敗並回報。
- **astra**：B——跳脫後照印，免得老師失去線索。
- 待你回答：A 或 B。

### D7（F6-1）：題目有內容分析的警告時
- **Fable、astra、sol、neon**：A——`challenge:verify` 的 L2 也算失敗並印出原因，與 hook 一致。
- **opus**：D——verify 與 hook 都完整印出警告、都不擋。理由：那條規則是粗略的字串搜尋，SSRF 題目的黑名單必然含 `localhost`；wxl-verify 的自動修正還會建議「移除或取代」，等於修掉題目的漏洞。
- 主席補充：V2，hook 今天就擋，所以 A 不會讓 SSRF 題目「變得」不能 commit，它們現在就不能。真正的問題是那條規則該不該存在或該不該縮小（例如只抓 `app.run(`）。
- 待你回答：A、D，或「A＋把規則縮小／提供逐題豁免」（請寫清楚）。

### D8（F2-1 的細節）：沒有 git、或 git 答不出來時
- 第一輪都選 C（`dist` 用規則擋，其他問 `git check-ignore`），但對邊界說法不一：opus「不在 git 工作目錄就略過；在工作目錄但 git 報其他錯就拒絕」；astra、sol「git 無法判定時拒絕建立」；neon「無 git 環境時略過並印提示」。
- 待你回答：(a) 沒有安裝 git 或不在工作目錄：略過（印提示）還是拒絕；(b) 在工作目錄但 git 回報錯誤：拒絕還是略過。ADR-0011 說「無法判斷就拒絕」，但沒有 git 的老師不該因此不能出題。

## 同意事項（無異議即通過）
1. G2：不做 flag 檢查，OQ-034 維持 open，spec 的「不做」明寫。
2. F2-1：C；檢查實際要寫的每個路徑，訊息印出是哪條忽略規則。
3. F2-2：既有的 `dist` 題目由檢查、短連結產生與建置拒絕，訊息說明怎麼改名（編號短連結不受改名影響）。被 git 忽略的既有題目只由 `challenge:validate` 回報，不擋建置（opus 提）。
4. F2-3：另加共用檢查函式，不改 `SLUG_GRAMMAR`；保留名稱共用一個常數；`challenge:validate` 也要檢查名稱規則（目前沒有）。
5. F3-1：`fork:init` 檢查這次執行會讀、寫、刪的每個檔案，**加上它到靶場根目錄之間的每一層資料夾**，以及暫存路徑。
6. F3-2：hook 遇到連結就拒絕，三處都要處理（V5）。
7. F3-3：預覽與執行由同一份動作清單產生各自準確的句子；清單標出刪除；`fork-init.ts:1827` 的 `replaced` 一併處理。
8. F4-2：讀過代價要單獨問；只在新舊主語系不同且已有題目時問；問句直接列出最重要的幾條代價。
9. F5-2：逐值跳脫，共用函式；spec 先凍結完整的出口清單（至少補上 `challenge-lint-staged.ts`、`challenge-analyze.ts`、`challenge-verify.ts`、`challenge-retype.ts`、`platform/shared/challenges.data.ts`）；加端到端測試檢查輸出位元組。
10. F6-2：拿掉 flask 樣板的啟動區塊；加「每種後端剛建好就能通過 hook」的測試；第 8 階段先量改前剛建好的 flask 題目在瀏覽器能不能開。
11. F4-3：寫入、刪除、正式執行的關卡，凡文字有動的模式各至少 10 次；B 模式依 D4 的結果決定驗證「會問」或「不做」。
12. spec 另外要寫明的界線（各委員提）：「拒絕時零寫入」只指預查階段的拒絕，中途失敗的保證另寫；既有題目改名時保留編號、舊 slug 連結可能失效、工具不自動改名；發布驗收涵蓋打包後的 create-wxl 與 `fork:init` 兩個入口；「verify 與 hook 一致」以同一份內容為準；分析器與驗證器的 flag 格式規則不同（大小寫），要定以哪一條為準。

## 請交的回覆
台灣繁體中文，Markdown。對 D1～D8 每題：

### D<n>
- **最終票**：<選項；D1、D5、D7、D8 請寫出具體內容>
- **是否改變第一輪的立場**：是／否
- **回應對方最強的論點**：2～4 句，可附你新查到的檔案與行號
- **可以接受的次佳方案**：一句

最後一節「對同意事項的異議」：逐條寫編號與理由；沒有就寫「無」。只輸出回覆本身。
