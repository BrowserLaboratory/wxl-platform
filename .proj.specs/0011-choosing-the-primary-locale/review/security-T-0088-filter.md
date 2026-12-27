# T-0088 第 7 階段審查原文：過濾誤報

`harness-reviewer` 在 2026-12-27 對 `a6307b5..773e214` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [security-T-0088.md](security-T-0088.md)。

---

# T-0088 第 7 階段：獨立誤報過濾報告

## 範圍與方法
- checkout：`<worktree>`，branch `tickets/T-0088/fork-init-sets-the-primary-locale`，base＝merge-base `a6307b5`，HEAD `773e214`。依 manifest，只審已 commit 的變更（index 與工作樹都乾淨，沒有 untracked 檔）。這些 Git 事實我沒有自己再跑一次，引自父 session 的 `<scratchpad>/review-SEC/manifest.txt`。
- 我只讀檔，沒有執行任何指令。所有判定都來自讀程式碼。候選檔裡的實測結果是父 session 做的，我照引用，沒有重做。
- 判斷基準：upstream 方法（信心 0.8 以上才算確認；硬性排除第 8 項理論競態、第 1 項 DoS／第 4 項資源耗盡、第 12 項 log 偽造、第 14 項 AI prompt、第 16 項文件）、ADR-0005 第 4 點，以及 traceability 的 TB3。
- 威脅模型前提：能 commit 到靶場的人，本來就能改 `package.json` 的 scripts 與 `scripts/*.ts`。老師一跑 `pnpm fork:init` 或 `pnpm create:translation`，就會用老師的權限執行任意程式碼。所以一項攻擊要「越過新的邊界」，必須給攻擊者這個能力以外的東西。

**結論：16 項沒有一項確認為安全漏洞（全部信心低於 0.8）。有 4 項在安全面駁回，但有正確性或強化價值，其中 SEC-2 最值得在這張票修。**

---

## 逐項判定

### SEC-1　skill 把 slug 直接放進 shell 指令
- 判定：安全面駁回，但有強化價值。
- 新舊：新增。base 沒有 Step 1 的第 3、4 步（change.diff 新增行 163–164）。
- 信心：越過新邊界 0.1；嚴重度：Low／hardening。
- 證據：`.claude/skills/wxl-fork-init/SKILL.md:65-66`（`.agents` 那份同行號）。
- 理由：
  - 能建立 `x$(cmd)` 資料夾的人，也能直接改 `package.json` 的 `create:translation` script，後者更隱密。資料夾名稱寫進指令後，在 agent 的權限確認畫面裡反而看得到。
  - 這種 slug 會被 `scripts/generate-redirects.ts:286-287` 的文法拒絕。build、pre-commit hook 與 CI 都會失敗，這種靶場本來就壞了。
- 最小修法（值得順手做）：第 3 步加一句「slug 不符合 `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$` 就停下，回報給使用者，不要放進指令」。成本是兩份 skill 各一行，K5 的 byte-identical 測試會一起檢查。

### SEC-2　A7／A11 的「照訊息修好再執行一次」
- 判定：安全面駁回，但有正確性價值（**建議這張票修**）。
- 新舊：新增。整段「出錯時」是這次 diff 加的（change.diff 172–179）。base 的 fork:init 也不會跑版面檢查與產生器，所以 A11 是新的訊息來源。
- 信心：資料夾內容外洩 0.2；agent 不經詢問就做出破壞性修改 0.6。嚴重度：安全面 Low，正確性 Medium。
- 證據：
  - `SKILL.md:78-79` 要 agent「照訊息修好」，但同一段 `:77`（A10）與 `:66`（create:translation 被拒絕時）都要 agent「把訊息轉給使用者」「不要自己建立或刪除檔案」，前後標準不一致。
  - A11 會帶出的訊息與它暗示的修法：
    - `.vitepress/source-layout.ts:149` PL-E07「replace each with the file or folder itself」
    - `:159` PL-E08 搬整個版面
    - `scripts/challenge-numbers.ts:118, 148` 編號錯或重複
    - D24「not a directory／not a regular file」
  - A7 的訊息會叫 agent 搬到語系資料夾（`scripts/fork-init.ts:1630-1631`）。
- 影響：
  1. agent 可能自己改題目編號。D62 的承諾是印出去的講義連結不會改變，改編號會打破它。
  2. agent 可能把連結「換成檔案本身」，等於把連結目標（例如 repository 外的資料夾）複製進 repo。之後老師 `git add platform/` 就會進 history。
  3. agent 可能不經詢問就做一次大型版面搬遷。
- 為什麼在安全面駁回：
  - 攻擊者能改 scripts，用不著繞這條路。
  - 訊息裡的 `number` 值包在 JSON 引號裡；資料夾來源的內容和 repo 其他檔案同一個信任等級（排除第 14 項）。
- 最小修法：`:78`、`:79` 改成和 A10 一樣，例如「把訊息轉給使用者，由使用者決定怎麼修。不要自己改題目編號、搬頁面，也不要用複製連結目標的方式取代連結」。兩份 skill 一起改。

### SEC-3　skill 沒說 `range.json`、說明頁只是資料
- 判定：駁回。
- 新舊：新增的讀取指示（`SKILL.md:61, 66`），但 agent 在 repo 裡工作本來就會讀這些檔。
- 信心 0.1，Info。
- 理由：排除第 14 項與第 16 項；內容與 scripts 同一信任等級；第 4 步的翻譯本來就要讀作者寫的文字。
- 修法：不需要。

### SEC-4　誰 commit、stage 哪些檔寫得不一致；hook 其他訊息沒規範
- 判定：安全面駁回，有正確性價值。
- 新舊：新增（`SKILL.md:72, 76, 95`）。
- 信心：不一致這件事 0.9（屬於事實）；安全影響 0.1。Low。
- 證據：
  - 用詞不一致：`:72` 用祈使句「一起放進同一個 commit」，`:76`「`git add` 之後再 commit」寫的是 agent 自己做，`:95`「提醒使用者……一起 commit」寫的是使用者做。
  - hook 的 W6r 會建議「delete, rename or retire them together」與 `git rm -r`（`scripts/generate-redirects.ts:647-650`）。`:76` 只處理「缺說明頁」，而且在那個情況已經要先問使用者，所以 W6r 的刪除建議在那裡被蓋過；hook 的其他訊息則沒有指示。
- 最小修法：統一成「由使用者 commit；agent 只在使用者要求時 stage／commit」，並加一句「hook 的其他訊息轉給使用者」。

### SEC-5　`number` 值的 C1／bidi 字元原樣印出
- 判定：駁回（事實成立，但不構成漏洞）；有一點強化價值，但不在這張票。
- 新舊：既有。`scripts/challenge-numbers.ts:118` 不在 diff 裡。`pnpm redirects:generate`、`challenge:validate`、hook 與 build 本來就印同一句。這次只是多了一條 fork:init 的輸出路徑（`fork-init.ts:1717`、`:2007`）。
- 信心 0.35，Low。
- 理由：
  - 排除第 12 項（log 偽造），只會出現在老師自己的終端機。
  - 多數 UTF-8 終端機不會把 UTF-8 編碼的 U+009B 當成 CSI，這點我沒有實測。
  - 專案自己的 `jsonStringifyEscaped`（`.vitepress/layout-error.ts:16-17, 26-43`）會跳脫 C1，但**也不跳脫 U+202E**。所以就算改用它，bidi 那一半仍然在。
- 修法：另開 ticket，把 `challenge-numbers.ts:118` 改用 `jsonStringifyEscaped`，並決定要不要把 bidi 也納入跳脫。在這張票修會碰到 diff 以外的檔案。

### SEC-6　首頁是連結時，外部內容進 repo，或卡在裝置檔
- 判定：駁回。
- 新舊：既有，父 session 實測 base `a6307b5` 也一樣。這次沒有變嚴重：
  - `statSync`／`readFileSync`（`fork-init.ts:1640-1641`）跟 base 的 `existsSync`／`readFileSync` 一樣會跟著連結。
  - 帶 `--primary-locale` 時，A11 的 `checkSourceLayout` 會先用 PL-E07 擋下這個連結（`.vitepress/source-layout.ts:88-90`），而且是在任何寫入之前，等於有所緩解。
- 信心 0.2，Low。
- 理由：
  - 外部檔案必須剛好有一行 `  name:` 在 `hero:` 下面，才不會被 A7 擋下（`:1650-1653`），能外洩的內容幾乎只有另一份 VitePress 首頁。
  - 有這種連結的靶場，`pnpm build` 本來就會報 PL-E07。
  - 卡在裝置檔屬於 DoS，排除第 1 項。
- 修法：不在這張票。要強化的話，A7 可以改用 `lstat` 拒絕連結，但這會改到 0004 的契約。

### SEC-7　`range.json` 的 `lstat` 到讀取之間的時間差
- 判定：駁回。
- 新舊：新增（`fork-init.ts:1161-1164`）。
- 信心 0.05，Info。
- 理由：要有一個本機程式在毫秒級時間內同時動作，屬於排除第 8 項。commit 進來的連結會被 `lstat` 擋下。
- 修法：不需要。真的要強化，可以用 `O_NOFOLLOW` 開檔再 `fstat`。

### SEC-8　`platform/public` 的檢查到寫入之間的時間差
- 判定：駁回。
- 新舊：檢查本身既有（`generate-redirects.ts:394-401`），fork:init 是新的呼叫者。
- 信心 0.05，Info。
- 理由：
  - 排除第 8 項。
  - `writeAnchorFile` 是先寫暫存檔再 `rename` 覆蓋（`fork-init.ts:701-702`），所以就算之後有人把 `_redirects` 換成連結，寫入也不會穿過連結；只有 `platform/public` 本身在那個瞬間被換掉時才會。
  - D24 已經把這點記成 residual。
- 修法：不需要。

### SEC-9　暫存檔沒有用 `wx` 建立
- 判定：駁回。
- 新舊：既有（`writeAnchorFile`，`fork-init.ts:680-712`，不在 diff 裡）；這次只多了兩個用到它的路徑。
- 信心 0.05，Info。
- 理由：
  - 有人 commit 一個暫存檔名的連結時，程式會先 `lstat` 再 `unlink` 連結本身（`:684-693`），不會碰到連結目標。
  - 剩下的只有「unlink 之後、write 之前」的本機競態（排除第 8 項）。
  - `*.fork-init-tmp` 在 `.gitignore:133`，要 commit 這種檔名還得 `git add -f`。
- 修法：不需要。要強化可改用 `flag: 'wx'`，成本很低，但屬於既有程式。

### SEC-10　commit 一個 `range.json.fork-init-tmp` 資料夾，寫入永遠失敗
- 判定：安全面駁回，有一點正確性價值。
- 新舊：機制既有（`fork-init.ts:690-693, 726`），`range.json` 與 `_redirects` 是新的受影響路徑。
- 信心 0.3，Low（屬於可用性問題）。
- 理由：
  - 訊息 `failed to write range.json (EPERM); run the same command again` 沒有說出原因，`SKILL.md:80` 又叫 agent「排除原因後再跑」，結果就是一直重跑。
  - 先寫好的檔案都是確定性的結果，重跑寫回同樣內容，沒有安全影響。
  - 要做到這件事，必須對被 ignore 的檔名 `git add -f`，在 review 時看得到。
- 修法：不值得在這張票修。之後要改的話，`AnchorWriteError` 的訊息可以在 unlink 暫存檔失敗時改用 `remove <file>.fork-init-tmp` 的說法。

### SEC-11　`platform/challenge/dist/challenge.yaml` 是連結
- 判定：駁回。
- 新舊：既有。`challenge-numbers.ts:83-99` 與 `source-layout.ts:17` 都不在 diff 裡；traceability 的 Trust boundaries 已經把 `dist` 記成 residual。
- 信心 0.1，Low。
- 理由：
  - 被讀出去的只有外部 YAML 的 `number` 一個欄位，而且只會印在老師的終端機，或在它是整數時寫進 `_redirects`。
  - `pnpm build`、hook 與 `redirects:generate` 原本就會這樣讀。
  - 指向裝置檔會卡住，屬於 DoS。
- 修法：不在這張票。另開 ticket 時，可讓 `slugsUnder` 對 `challenge.yaml` 也用 `lstat` 檢查。

### SEC-12　動態載入多六個模組
- 判定：駁回。
- 新舊：新增（`fork-init.ts:1993-2001`）。
- 信心 0.05，Info。
- 理由：
  - 路徑是固定的相對路徑。被載入的模組都在同一個 repo，信任等級和 scripts 一樣。
  - `generate-redirects.ts:656-659` 的 `isDirectRun` 判斷不會因為被 import 就觸發 CLI 的副作用。
- 修法：不需要。

### SEC-13　巨大的 `range.json` 沒有大小上限
- 判定：駁回（DoS，排除第 1 項與第 4 項）。
- 新舊：新增。
- 信心 0.05。
- 補充：`JSON_TOKEN_RE`（`fork-init.ts:1199` 附近）沒有會造成災難性回溯的寫法。
- 修法：不需要。

### SEC-14　重複的 key 只改最後一個
- 判定：駁回。
- 新舊：新增，而且是 spec 的規定（A10 表第 1、2 列與 F7「a repeated key」）。
- 信心 0.05，Info。
- 理由：
  - build 讀主語系用的是 `JSON.parse`（`.vitepress/primary-locale.ts:21`），也是最後一個 key 生效，兩邊語意一致。
  - 寫入前還會用 `isDeepStrictEqual` 驗證結果。
- 修法：不需要。

### SEC-15　在上游 checkout 誤跑並 commit `range.json`，上游專用測試會略過
- 判定：駁回。
- 新舊：機制既有。README 已經寫明「有 `range.json` 就算靶場」，老師本來也能自己建這個檔；這次只是多了一種建立方式（`fork-init.ts:1604-1609`）。
- 信心 0.1，Low。
- 理由：
  - 這需要上游維護者自己在上游跑 fork:init。這個指令同時會改寫 author、repo 等身分欄位，在上游跑本身就是錯的操作，不是攻擊者控制得了的輸入。
  - fork 的內容一開始就和上游相同，程式也無法可靠分辨自己是不是在上游。
- 修法：不需要。

### SEC-16　沒接住的錯誤會印出絕對路徑或 stack
- 判定：駁回。
- 新舊：等同既有。base 的同步 `main()` 拋錯時，Node 預設也會印 stack；`fork-init.ts:2029-2032` 只是把它明寫出來。
- 信心 0.05，Info。
- 理由：只印在老師自己的終端機，內容不是秘密（precedent 11）。spec 也明定「A read that fails for another reason is not caught」（T2）。
- 修法：不需要。

---

## 過濾時新發現的項目

1. **N-1（正確性，Low，信心 0.7，新增）：skill 讓第 4 步的寫入發生在 dry-run 之前。**
   - `SKILL.md:61` 要求在「執行 `fork:init`（`--dry-run` 也算）之前」先做完第 1–4 步。第 4 步會寫說明頁，`create:translation` 也會重寫 `_redirects`。
   - 所以使用者在看到 Step 2 的變更清單之前，工作樹已經被改過。`:89` 的「這一步沒有改動任何檔案」只對 Step 2 本身成立。
   - `:68` 有補一句「之後決定不換時，問要不要留下」，所以影響小，不涉及安全。
   - 建議：在第 4 步前加一句「這一步會寫檔，先取得使用者同意」，或直接寫明順序代價。
2. **N-2（Info，既有）：A11 會原樣帶出產生器的 `err.message`（`fork-init.ts:1717`）。**
   - 如果 `platform` 不存在或讀不了，`lstatSync`、`readdirSync` 的 Node 訊息裡會有絕對路徑。
   - `AnchorWriteError` 的註解刻意不印 Node 訊息（`:714-722`），這裡的作法跟它不一致。只出現在本機終端機，不算漏洞。
3. **N-3（觀察，有正面效果）：** 帶 `--primary-locale` 時，A11 的版面檢查會在任何寫入之前擋下 A7 首頁連結這類樹，等於部分緩解了 SEC-6。

## 沒有涵蓋的範圍
- 沒有執行任何指令或重現（我沒有 shell 工具）。C1 在 iTerm2／Terminal.app 會不會被當成控制碼沒有驗證。
- `tests/unit/scripts/fork-init.test.ts`（排除第 11 項）、README／GLOSSARY／OPEN-QUESTIONS 的內容只看了與安全相關的一致性。
- `scripts/pre-commit.sh` 的完整行為、create-wxl 那份型別剝除過的產生器、`range:upgrade` 都沒有審。
- 兩份 SKILL.md 是否 byte-identical：只抽查了「出錯時」那幾行，內容與行號相同，沒有做完整比對。
- 跨票的串連分析（例如 SEC-2 加上 SEC-11 的組合）留給 epic 結案時的 chain analysis。依 `docs/agents/review.md`，所有發現都應該交給它。
