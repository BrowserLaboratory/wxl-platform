# T-0085 第 7 階段 security review

## 範圍

- base 與 merge-base `f2fc36ff40d824432e96a7be0eb424a66707705b`，**讀的 commit 是 `65958ea7501c7a12f818db995939a7b0fd7892b8`**，也就是第 6 階段修正之後的 head。分支 `tickets/T-0085/upgrade-names-a-missing-upstream`；工作樹乾淨，沒有未追蹤檔，所以只有 committed 層。
- 依 `.claude/skills/security-review/SKILL.md`：一位 `harness-reviewer` 找候選，另一位獨立判斷誤報。兩者都唯讀，沒有執行程式；diff 由這個 session 先存成檔案。

## 結論

**沒有確認的弱點。** 10 個候選都是 Low，獨立審查後沒有一個是弱點，也沒有找到跨越信任邊界的具體路徑。

| 候選 | 獨立審查的判定 | 處置 |
|---|---|---|
| C1 UP-E04 引導改用 `--from` | 誤報：0006 B1、B3 已接受的殘餘風險 | 不改；D14 已由使用者確認 |
| C2 UP-E04 先於 D15 | 誤報：兩條路都在寫入前拒絕 | 不改 |
| C3 J4 用一般屬性讀取 | 誤報：沒有污染點，新寫法更嚴格 | 不改 |
| C4 重新產生會丟掉手寫的規則 | 誤報：這個檔本來就不能手改，hook 與 CI 也會擋 | 不改 |
| C5 產生器讀到未追蹤的題目 | 既有行為，README 已說明 | 不屬於這張票 |
| C6 產生器會跟著符號連結寫入 | 既有行為 | 0011 D24 處理（T-0084） |
| C7 執行剛合併好的程式碼 | 誤報：R4 本來就要 build 並測試 | 不改；D120 的措辭列在 spec 勘誤 |
| C8 mutation 紀錄直接執行腳本 | 強化建議 | 已改：`python3 -I`、`npx --no`、子程序不繼承 stdin |
| C9 腳本用 text mode 還原 | 操作衛生 | 已改：不轉換換行，結尾用 `git diff --exit-code` 檢查 |
| C10 紀錄裡的本機環境資訊 | 誤報：沒有路徑、帳號或憑證 | 不改 |

C8、C9 改的是 `review/mutations-T-0085.md`，在 `65958ea` 之後；產品程式與測試沒有再變。

## 沒涵蓋的面

相依套件掃描、可用性與 rate limiting、低嚴重度的一般強化；Windows 上的實際行為；跨票的串連分析（epic 收尾時做）。兩位審查者都沒有執行程式。

以下是兩份原文，只把本機路徑換成相對路徑或代號。

---

# T-0085 第 7 階段 security review：候選弱點（候選審查者）

## 範圍
- 工作目錄（唯讀）：`<worktree>`，分支 `tickets/T-0085/upgrade-names-a-missing-upstream`
- base／merge-base `f2fc36ff40d824432e96a7be0eb424a66707705b`，HEAD `65958ea7501c7a12f818db995939a7b0fd7892b8`。依 manifest，工作樹乾淨、沒有未追蹤檔，所以只有 committed 層。
- 我讀了 `<scratchpad>/packet7/` 裡的 manifest.txt、code.diff，以及 full.diff 的紀錄段落。沒有自己執行 Git，結果全部來自讀程式碼推論，沒有實際重現。
- 方法論與政策：AGENTS.md、docs/agents/review.md、runtime.md、security-review SKILL.md 與 upstream 方法論、ADR-0005、0011 TB1–TB5、0006 B1–B6。這次變更都不在 challenge 的應用程式裡，ADR-0005 不適用。
- 依指示，低嚴重度、低信心的項目也照列，誤報與否不由我判斷。

## 候選

### C1：UP-E04 把「`upstream` 被刪掉」說成正常狀況，並引導改用會略過 J5／J6 的 `--from`
- 位置：`create-wxl/src/upgrade.mjs:290-293`、`create-wxl/src/messages.mjs:277-279`、`:483-485`；README.en.md:240-242、:254、:281；README.md:232、:244、:271
- 類別：authorization_logic／social engineering（檢查被引導略過）
- 嚴重度：Low；信心：0.4
- 來源：這個 diff 新引入。訊息與判斷順序是新的；`--from` 不跑 J5／J6 是既有的（D17）。
- 攻擊者前提：0006 B3 的角色，也就是能改 `range.json` 的人（共同老師、被合併的 PR）。對方刪掉 `upstream` key，或整個刪掉 `range.json`，再建議老師帶某個 `--from`。
- 資料／控制流：`range.json` 沒有自己的 `upstream` → `upgrade.mjs:290` 印 UP-E04 →「pass --from <version> or --from <commit>」→ 老師照做 → 走 `upgrade.mjs:271-281`。這條路不跑 J4、J5（repository 比對）、J6（tag 對 commit），`--from <commit>` 也不比對 tag（D17）。
- 影響：以前同樣的狀況會得到「UP-E06: range.json is invalid ("upstream")」，看得出檔案壞了，可能促使老師查原因。現在的文字像是一般操作提示，而且把 `--from <commit>` 和 `--from <version>` 並列，降低了 B1、B3 已記錄的「選錯 base」風險的門檻：base 太新會跳過上游的修正（包含安全修正），刻意選的 commit 會讓 M5／M6 覆蓋或刪除老師的檔案。訊息沒說要怎麼找出正確版本（例如查 `git log -p -- range.json`）。
- 證據：`upgrade.mjs:290` 用 `!Object.prototype.hasOwnProperty.call(rangeJsonResult.value, 'upstream')` 和 `absent` 合成同一條件；messages 的新文字不帶參數，只給 `--from` 兩種寫法。
- 建議：UP-E04 加一句：檔案原本有 `upstream` 的話，先用 `git log -p -- range.json` 找回來；或優先建議 `--from <version>`，並提醒 `--from <commit>` 不比對 tag。D14 是 spec 的決定，要不要改由使用者裁示。

### C2：沒有 `upstream`、又被 ignore 的 `range.json`，判斷順序改成 UP-E04 先於 D15／UP-E13
- 位置：`create-wxl/src/upgrade.mjs:290-293`（在 D15 `:327-341` 之前）；測試 `create-wxl/test/upgrade-ignored-record.test.mjs:189-194`
- 類別：check ordering
- 嚴重度：Low（資訊）；信心：0.25
- 來源：新引入的順序。
- 攻擊者前提：能加 ignore rule、又能改 `range.json`（B3）。
- 資料／控制流：未追蹤、被 ignore 的 `range.json` 沒有 `upstream` → UP-E04 → 老師加上 `--from` → `--from` 那條路照樣跑到 `:327-341` → UP-E13。
- 影響：我沒找到繞過的路，D15 在兩條路上都會跑，兩者也都是寫入前的拒絕。只是會先給一個照做後又被拒的提示。舊行為（UP-E06）同樣先於 D15，所以順序本身不是新的風險，新的只有引導方向。
- 證據：同上；`--from` 分支在 `:271-276` 結束後直接進到 D15。
- 建議：保持不變，或讓 UP-E04 在被 ignore 的情況改先回報 UP-E13。請獨立審查者判斷。

### C3：D14 用 own key 判斷，J4 讀欄位卻走 prototype chain，兩者不一致（prototype pollution 面）
- 位置：`create-wxl/src/upgrade.mjs:290`（own key）對照 `:297-307`（`upstream.repository`、`.version`、`.commit` 一般屬性讀取）
- 類別：prototype_pollution（強化）
- 嚴重度：Low；信心：0.15
- 來源：J4 的讀法是既有的；新的 own-key 檢查比舊寫法嚴格，算改善。
- 攻擊者前提：process 內需要先有一個 `Object.prototype` 污染點。我在 `create-wxl/src` grep 過 `__proto__`、`hasOwnProperty`、`Object.create(null)`，沒找到這種點。`JSON.parse('{"__proto__":…}')` 只會建立 own key，不會改原型。
- 資料／控制流：`range.json` → `JSON.parse`（`upgrade.mjs:97`）→ `{ upstream }` → `upstream = {}` 時讀 `upstream.repository`，會讀到被污染的 `Object.prototype.repository`。
- 影響：只在另有污染點時，才可能讓 J4／J5 通過偽造的值；J6 仍要求 tag 對得上 commit。
- 建議：J4 的三個欄位也改用 own-key 檢查，和 D14 一致。

### C4：R4 新行要老師重新產生 `_redirects`，卻沒說老師自己加的規則會被丟掉
- 位置：`create-wxl/src/upgrade-report.mjs:103-111`；`create-wxl/src/merge-plan.mjs:586`（`merged: true`）；README.en.md:228；README.md:221
- 類別：integrity／誤導性指示
- 嚴重度：Low；信心：0.45
- 來源：新引入。
- 攻擊者前提：不需要攻擊者，這是老師照報告操作的後果。
- 資料／控制流：老師和上游都改過 `_redirects` → M12（乾淨或衝突都算）→ `merged: true` → R4 印「run pnpm redirects:generate … do not merge it by hand」→ `scripts/generate-redirects.ts:432-437` 依 challenge tree 整檔重寫。
- 影響：老師手寫的規則（例如發給學生的自訂短連結）全部消失，R4 沒提醒。在乾淨合併時（測試裡的 `RO1` 加了 `/zh-TW/mine/*`），合併結果原本保留了這些規則，照做反而刪掉。已發出去的連結會失效，屬於可用性與完整性問題。D13 與 generator 的檔頭（「do not edit it by hand」）是刻意的設計。
- 證據：`generate-redirects.ts:384-423` 只從 tree 產生，沒有保留自訂段落的機制；測試 `upgrade-redirects-line.test.mjs:401-412` 的 `MERGED` 含有老師的規則。
- 建議：R4／README 補一句：手寫的規則會被移除，請先用 `git diff` 確認。或者提醒老師，手寫規則要放到 generator 以外的機制。

### C5：照 R4 執行的完整模式 generator 會把未追蹤、被 ignore 的題目寫進 `_redirects`
- 位置：`scripts/generate-redirects.ts:315-319`（`includeSlug` 預設全收）、`:264-279`、`:432-437`；觸發點 `create-wxl/src/upgrade-report.mjs:105`
- 類別：data_exposure（未公開題目的 slug 與編號）
- 嚴重度：Low；信心：0.2
- 來源：generator 的行為是既有的；這個 diff 把「叫老師跑它」的情況擴大到沒跨版面的升級。
- 攻擊者前提：老師在本機放著未 commit 或被 ignore 的題目資料夾（例如還沒公開的考題），而且沒裝 pre-commit hook，或用 `--no-verify` commit。
- 資料／控制流：R4 →`pnpm redirects:generate`（完整模式，讀磁碟上所有 `platform/challenge/*`、`platform/<L>/challenge/*`）→`_redirects` 多出那些題目的 `/c/NNN -> /challenge/<slug>/` → commit、部署 → 公開的 `_redirects` 洩漏題目的 slug。
- 影響：洩漏未公開題目的名稱與編號，頁面本身不會部署。裝了 hook 時，`scripts/pre-commit.sh:605` 會用 `--staged` 依 index 重新產生，可以緩解。
- 建議：R4 改建議 commit 前讓 hook 依 index 重新產生；或在 generator 的完整模式提示未追蹤的題目。

### C6：R4 新行引導執行的 generator 會跟著符號連結寫入（D24 還沒進這個 tree）
- 位置：`scripts/generate-redirects.ts:436-437`（`writeFileSync(target, …)`）；觸發點 `create-wxl/src/upgrade-report.mjs:105`
- 類別：symlink following
- 嚴重度：Low；信心：0.15
- 來源：寫入行為是既有的；新的是更多情況會叫老師執行它。0011 TB 也把 hook 的同類問題列為殘餘風險。
- 攻擊者前提：升級後、執行 generate 前，有人把 `platform/public/_redirects` 或 `platform/public` 換成連結；或 B3 的角色讓老師 pull 進一個連結。
- 資料／控制流：P-3 確保規劃當下是一般檔案，才會產生 `merged` op 與 R4 新行，所以只剩「之後才變成連結」這種窄窗。
- 影響：寫到 range 外的檔案，內容是 generator 輸出，不受攻擊者控制。
- 建議：等 D24 的票落地後一起確認；或在 R4 新行的條件裡，確認那次寫入真的是一般檔案（目前已由 P-3 保證）。

### C7：叫老師執行剛合併好的程式碼，而且提醒不完整（既有的 D120 行）
- 位置：`create-wxl/src/upgrade-report.mjs:100-102`（D120，既有）與 `:105-111`（新）
- 類別：誤導老師執行未審視的程式碼
- 嚴重度：Low；信心：0.2
- 來源：D120 是既有的；新行有「once every other conflict is resolved」的前提，比 D120 好。ticket 的 Spec 勘誤也記了：跨版面又有衝突時，D120 沒提醒不要手動合併。
- 攻擊者前提：B1 的 `--from <commit>`（刻意選的 base 讓乾淨的 M12 丟掉某些行），或 `CREATE_WXL_COMMIT` 覆寫。
- 資料／控制流：`scripts/generate-redirects.ts`、`.vitepress/*.ts` 經過 M12 合併 → 老師照 R4 執行 `pnpm redirects:generate`。
- 影響：會執行語意上錯誤、或被選擇性改動的合併程式碼。R4 第一行已經叫老師跑 `git status` 與 `git diff`，所以只算強化項目。
- 建議：D120 也加上「其他衝突都處理完、檢查過 diff 之後」。

### C8：mutation 紀錄要求把 Markdown 裡的程式碼直接 pipe 給 `python3 -`，而且沒有 `-I`
- 位置：`.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0085.md:6`（指令）、`:10`（import）、`:51`（`npx vitest run`）
- 類別：code execution hygiene／supply chain
- 嚴重度：Low；信心：0.35
- 來源：新引入。
- 攻擊者前提：(a) 能改這份 committed 的 md（PR），之後有人照第 6 行重跑；(b) `create-wxl/` 裡放了 `re.py`、`hashlib.py` 或 `subprocess.py`；(c) `create-wxl` 的相依套件沒裝。
- 資料／控制流：
  - (a) 第 6 行用 sed 擷取 ```python 區塊後直接執行，沒有審視步驟，類似 curl | sh。
  - (b) `python3 -` 的 `sys.path[0]` 是 cwd（`create-wxl/`），會先載入那裡同名的模組。
  - (c) `subprocess.run(['npx','vitest',…], capture_output=True)` 繼承的 stdin 是 sed 的 pipe，不是 TTY。npm 在 stdin 不是 TTY 時視同 `--yes`，可能不經提示從 registry 安裝未固定版本的 `vitest` 並執行（依 npm exec 的已知行為推論，沒有實測）。
- 影響：在維護者的機器上執行任意程式碼。(a)、(b) 都需要先能寫進 repo，影響有限。
- 建議：改成 `python3 -I -`，或把腳本放成獨立檔案、由檔案路徑執行；`npx` 改成 `npx --no` 或 `pnpm exec vitest`，避免自動安裝。

### C9：mutation 腳本用 text mode 還原原始碼，中斷時可能留下被改過的原始碼
- 位置：`.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0085.md:44-57`（`open(f,encoding='utf8')` 讀寫、`finally` 還原、`restored` 比對）
- 類別：integrity（原始碼被意外改動）
- 嚴重度：Low；信心：0.3
- 來源：新引入。
- 攻擊者前提：不需要攻擊者，屬於操作風險。
- 資料／控制流：
  - text mode 的 universal newline 會把 CRLF 正規化。在 Windows 上寫回時會變成 CRLF，而 `restored` 也用 text mode 比對，所以看不出位元組變了。
  - 遭 SIGKILL 或斷電時 `finally` 不會跑，會留下突變過的 `upgrade.mjs`（MU1、MU2 改了 UP-E04 判斷）、`upgrade-report.mjs` 或 `merge-plan.mjs`（MU11、MU12 植入 `globalThis.__mut`）。
- 影響：被削弱的檢查可能被誤 commit。後續測試與 code review 能攔下大部分。
- 建議：用 `'rb'`／`'wb'` 讀寫並比對位元組；或在 git 乾淨的樹上跑，事後用 `git diff --exit-code` 確認。

### C10：committed 的紀錄留下本機環境資訊、本機 worktree 名稱與使用者對話原文
- 位置：
  - `.proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md:278`（macOS、Node v24.22.3、git 2.54.0、資料碟剩 13 GiB）、`:273`
  - `.proj.specs/OPEN-QUESTIONS.md:407-411`
  - `.proj.specs/0011-choosing-the-primary-locale/review/code-review-T-0085.md:58`、`:201`、`:350`（`frosty-merkle-0a3de1`、使用者原話「都照建議並刪除」）
- 類別：data_exposure（本機資訊）
- 嚴重度：Low（資訊）；信心：0.3
- 來源：這次新增的內容。同類寫法在 repo 裡早就有（例如 T-0026、T-0027 的 Node 與 git 版本，security-T-0075 的 worktree 名稱）。
- 攻擊者前提：任何能讀公開 repo 的人。
- 影響：可以拿來對維護者的機器做指紋辨識（作業系統、工具版本、剩餘磁碟空間），並看到內部 session 結構。我沒找到絕對路徑、使用者名稱、email、token；grep 過 `/Users/`、`/private/tmp`、`phoenix`、`scratchpad`、email 樣式、`ghp_`、`npm_` 等，都沒有命中。code review 的 J12 已經提過 worktree 名稱，處置是「不改」。
- 建議：拿掉磁碟剩餘量與 worktree 名稱，或交使用者決定（OQ-010 的範圍）。

## 檢查過的面
- 終端機輸出注入：UP-E04 不帶參數；R4 新行全是常數（`REDIRECTS_PATH` 是常數）；沒有新增把外部值插進輸出的地方。
- J1／J3 的順序：連結、非一般檔案、非 JSON、非物件仍先得到 UP-E06。`readRangeJson`（`upgrade.mjs:85-103`）只會回 absent、token、value 其中一種，所以把 absent 移到 token 之後，結果不變。
- D15／UP-E13 與 J5／UP-E05：沒有繞過的路（見 C1、C2）。`--from` 那條路照樣跑 D15。
- `merged: true`：只在 `upgrade-report.mjs:105` 被讀到；`merge-apply.mjs` 的寫入、權限、`existedBefore` 邏輯沒有受影響；R2 的計數仍只看 `report`。
- 路徑、連結、別名：新行只認 `op.path === 'platform/public/_redirects'`。P-3（連結）、P-4、P-9、P-10（別名）、P-5（被 ignore）、P-8（submodule）都在 M12 之前把 op 排除，所以不會印出這行。被父路徑檢查丟掉的寫入也不會印。
- prototype pollution：見 C3。
- README：只改了文字與錯誤碼，`npx --yes create-wxl@latest` 是既有指示（B2）。
- 測試：`upgrade-redirects-line.test.mjs` 的 symlink 只在暫存 fixture 裡；測試檔只當證據讀。
- 紀錄裡可執行的 Python：見 C8、C9。

## 沒涵蓋的面
- 沒有實際執行任何程式、測試或 mutation 腳本，也沒有重現。npx 在非 TTY 下自動安裝的行為是依 npm 文件推論的。
- 沒有自己跑 `git status` 或 `git diff`，範圍以 parent 提供的快照為準。
- 依賴套件掃描、DoS、資源耗盡、rate limiting：沒涵蓋（依方法論排除）。
- 0011 其他票（D24 的連結拒寫、generator 的匯出與 hash 檢查、`create:translation`）不在這個 diff 裡，沒審；跨票的串連分析留給 epic 收尾。
- Windows 與不分大小寫檔案系統上 `platform/public/_redirects` 的實際行為：只從程式碼推論，沒驗證。

---

# T-0085 第 7 階段：候選 C1–C10 的獨立誤報審查

## 範圍與方法
- 工作目錄是 `<worktree>`（唯讀）。base 是 `f2fc36ff40d824432e96a7be0eb424a66707705b`，HEAD 是 `65958ea7501c7a12f818db995939a7b0fd7892b8`。
- Git 範圍以 parent 給的資料為準：`<scratchpad>/packet7/manifest.txt` 記錄工作樹乾淨、沒有未追蹤檔，所以只有 committed 層。我沒有自己跑 Git。
- 讀過的政策：security-review SKILL.md、upstream 方法論的 FALSE POSITIVE FILTERING、ADR-0005、0011 spec 的 TB1–TB5（`spec.en.md:146-163`）、0006 spec 的 B1–B6（`.proj.specs/0006-range-upgrade/spec.en.md:125-134`）。
- 所有判斷都來自讀程式碼，沒有執行任何程式、測試或 mutation 腳本。
- ADR-0005 不適用：這次的變更都不在 `platform/challenge/*/src/`。

## 總結

| 候選 | 判定 | 誤報信心 | 調整後嚴重度 | 處置 |
|---|---|---|---|---|
| C1 | 誤報，屬於 0006 B1／B3 已接受的殘餘風險 | 0.85 | 無（僅資訊） | 這張票不處理 |
| C2 | 誤報，這個順序是既有設計 | 0.9 | 無 | 不處理 |
| C3 | 誤報，最多算低信心的強化建議 | 0.9 | 無 | 不處理 |
| C4 | 誤報，手寫規則不保留是既有設計 | 0.85 | 無 | 不處理 |
| C5 | 既有行為，不屬於這張票 | 0.8 | 無 | 不處理 |
| C6 | 既有行為，D24 那張票會處理 | 0.85 | 無 | 交給 D24 的票 |
| C7 | 誤報，屬於已接受的風險 | 0.85 | 無 | 不處理；措辭勘誤已交給 master |
| C8 | 不是弱點，屬於強化建議（紀錄裡可執行片段的衛生） | 0.8 | 資訊 | 改起來便宜，可在這張票順手改，由使用者決定 |
| C9 | 不是弱點，屬於操作衛生 | 0.85 | 資訊 | 可和 C8 一起改，由使用者決定 |
| C10 | 誤報，不是敏感資訊 | 0.85 | 無 | 不當安全問題處理；要不要拿掉由使用者決定 |

我的結論是沒有確認的弱點，也沒有找到跨越信任邊界的具體攻擊路徑。

---

## C1：UP-E04 引導老師改用會略過 J5／J6 的 `--from`

**逐點查核**
- **UP-E04 現在也涵蓋「沒有 `upstream`」：屬實。**
  - `create-wxl/src/upgrade.mjs:290-293` 用 `hasOwnProperty(..., 'upstream')` 和 `absent` 合成同一個條件。
  - 新文字在 `create-wxl/src/messages.mjs:277-279` 與 `:483-485`，不帶任何參數。
- **README 的行號：屬實。** `README.en.md:240-242`、`:254`、`:281`，`README.md:232`、`:244`、`:271`。
- **`--from` 不跑 J4、J5、J6：屬實，而且是既有的。**
  - 程式碼在 `upgrade.mjs:257-259`（註解）與 `:271-281`。
  - 0006 spec 的 `:79-80` 與 `:188` 記錄了 D17：`--from <commit>` 不比對 tag。
- **以前同樣的情況是 UP-E06 ("upstream")：屬實。** 舊測試 U143 的期望值在 code.diff 被改掉的那一行。
- **「降低了選錯 base 的門檻」：大致不成立。**
  - 舊的 UP-E04（找不到 range.json 時）本來就寫「pass --from <version> or --from <commit>」（code.diff 第 113 行的舊文字）。B3 的角色只要刪掉整個 `range.json`，就能得到同樣的引導。
  - 0006 B3（`spec.en.md:131`）已經接受同一群人可以把 `upstream.version` 改成另一個發布版。那樣 J4、J5、J6 全部通過，連錯誤訊息都不會出現，比 C1 的路徑更強也更隱蔽。
  - 0006 B1（`:129`）明文接受「a `--from <commit>` makes that commit's content the base, whoever suggested it」，包括 M5／M6 覆寫或刪除檔案、跳過上游的修正。
  - R1 會說明 base 沒有和 tag 比對過（0006 spec `:119-120`，D17）。

**來源**：新的只有訊息文字，略過檢查是既有的。唯一的邊際差異是：只刪 key 會保留 `primaryLocale`，比刪掉整個檔案更不顯眼。但更強的攻擊路徑已經被接受，所以這個差異不構成新的跨界路徑。

**跨越信任邊界的攻擊路徑**：沒有。它落在 B1／B3 的 Does not protect 欄。

**使用者的決定**：D14 是 0011 user story 8 的決定。使用者確認時也知道代價：「D14 的訊息不會指出是沒有 range.json 還是沒有 upstream」（`.proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md:273`）。

**判定**：誤報（已接受的殘餘風險）。信心 0.85，嚴重度無。這張票不處理。候選提到的 `git log -p -- range.json` 提示屬於 UX，要改就改 spec，由使用者決定，不是安全修正。

## C2：判斷順序改成 UP-E04 先於 D15／UP-E13

**逐點查核**
- **UP-E04 在 D15 之前：屬實。** UP-E04 在 `upgrade.mjs:290-293`，D15 在 `:322-341`。
- **新測試：屬實。** `create-wxl/test/upgrade-ignored-record.test.mjs:189-194`。
- **`--from` 那條路照樣跑 D15：屬實。** `--from` 分支（`:271-281`）結束後會進到 `:327`。
- **「順序是新的」：不成立。** 既有測試 (j)（`upgrade-ignored-record.test.mjs:169-172`）就是「absent, ignored, no --from -> UP-E04 (J2 precedes D15)」。J3 與 J5 也都先於 D15，見 (k) `:174-179`、(l) `:181-187`。

**來源**：既有設計的延伸。

**攻擊路徑**：沒有，兩條路都會在寫入前拒絕。

**判定**：誤報。信心 0.9，嚴重度無，不處理。

## C3：own key 與 J4 的 prototype chain 讀法不一致

**逐點查核**
- **D14 用 own key、J4 用一般屬性讀取：屬實。** D14 在 `upgrade.mjs:290`，J4 在 `:299-306`。
- **`JSON.parse('{"__proto__":…}')` 只建立 own key：屬實。** 這是 `upgrade.mjs:97` 的行為。
- **`create-wxl/src` 裡沒有污染點：我自己 grep 過，屬實。**
  - 出現的只有 `hasOwnProperty`（`layout-move.mjs:71`、`:243`，`merge-apply.mjs:48`、`:84`）與 `defineProperty`（`merge-apply.mjs:52-58`）。
  - `git-env.mjs:10` 的 `filtered[key] = value` 的 key 來自環境變數，依 precedent 3 是受信任的值。
- **新寫法比舊的嚴格：屬實。** 舊寫法 `const { upstream } = value` 在 `{}` 的情況本來就會沿著 prototype 讀；現在這種情況直接是 UP-E04。

**來源**：J4 的讀法是既有的，這個 diff 反而改善了。

**攻擊路徑**：要先能在 process 內改 `Object.prototype`，等於已經能執行程式碼。即使改了，J6 仍要求 tag 對得上 commit。

**判定**：誤報。依 precedent 5，prototype pollution 除非信心極高才報。信心 0.9，嚴重度無，不處理。

## C4：R4 叫老師重新產生 `_redirects`，手寫規則會被丟掉

**逐點查核**
- **R4 新行與 `merged: true`：屬實。** 新行在 `create-wxl/src/upgrade-report.mjs:103-111`，`merged: true` 在 `create-wxl/src/merge-plan.mjs:586`。
- **generator 依 challenge tree 整檔重寫：屬實。** 見 `scripts/generate-redirects.ts:384-423` 與 `:432-437`。
- **測試行號：有誤。** 候選寫的 `:401-412` 是 code.diff 的行號，檔案的實際位置是 `create-wxl/test/upgrade-redirects-line.test.mjs:15-26`（`RO1` 在 `:22`，`MERGED` 在 `:26`）。
- **「老師的手寫規則會消失」：結果屬實，但這是既有設計，不是這個 diff 造成的損失。**
  - 檔頭寫明不要手改：`generate-redirects.ts:196-197`。
  - README 也寫了不要手改：`README.md:334`、`README.en.md:344`，原文是「`platform/public/_redirects` 由題目自動產生，不要手改」。
  - pre-commit hook 只要 `_redirects` 有 stage，就依 index 重新產生並覆蓋老師的版本，並印出「replaced your version with the one generated from the staged challenges. It is generated; do not edit it by hand.」（`scripts/pre-commit.sh:605`、`:618`）。
  - CI 的守門測試 `tests/unit/site/redirects-generated.test.ts`（`generate-redirects.ts:18`，`README.md:77`）在內容不一致時會失敗。
  - 所以 M12 合併結果裡的手寫規則，無論老師照不照 R4 做，commit 時都留不住。
- **攻擊者**：沒有。

**判定**：誤報，不是弱點，是既有設計。信心 0.85，嚴重度無。不處理，README 已經寫了不要手改。

## C5：完整模式的 generator 會把未追蹤的題目寫進 `_redirects`

**逐點查核**
- **讀磁碟上所有題目：屬實。** `includeSlug` 預設全收（`generate-redirects.ts:316`），`briefSlugs` 讀磁碟（`:264-279`）。
- **觸發點：屬實。** `upgrade-report.mjs:105`。
- **這是既有行為，而且有文件說明。**
  - README 說明了 `pnpm redirects:generate` 讀整個工作目錄：`README.md:161`、`README.en.md:161`。
  - 既有的 D120 行（`upgrade-report.mjs:100-102`）與 `README.md:250`、`README.en.md:260` 早就引導老師執行它。
  - hook 依 index 重新產生並說明未追蹤的題目：`pre-commit.sh:605`、`:620`。
  - 會洩漏的是老師自己的草稿名稱，而且要老師自己 commit、push 才會部署（0006 B6，`:134`）。

**判定**：既有行為，不屬於這張票。信心 0.8，嚴重度無，不處理。

## C6：generator 會跟著符號連結寫入

**逐點查核**
- **`writeFileSync(target, …)` 會跟著連結寫：屬實，是既有行為。** `generate-redirects.ts:436-437`。
- **0011 spec 已經處理這件事。** D24 要讓 generator 不寫連結（`spec.en.md:117-118`），hook 寫過連結則是記錄在案的殘餘風險（`:160-163`）。
- **規劃當下已排除連結：屬實。** P-3 在規劃時排除連結，測試 (l)（`upgrade-redirects-line.test.mjs` 的 `skipIf(win32)` 那一例）確認這時是 UP-A7，也不會印出新行。
- **剩下的窗口很窄**：要在升級後、執行 generate 前，有人在本機把檔案換成連結。能做到這件事的人本來就有寫入權限。寫入的內容是 generator 的輸出，不受攻擊者控制。

**判定**：既有行為，交給 D24 的票。信心 0.85，這張票不處理。

## C7：叫老師執行剛合併好的程式碼

**逐點查核**
- **D120 是既有的：屬實。** `upgrade-report.mjs:100-102`。
- **新行有「其他衝突都處理完」的前提：屬實。** `:105-111`。
- **ticket 的 Spec 勘誤有記錄：屬實。** `.proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md:357`。
- **「執行合併後的程式碼」不是新的面。**
  - 同一段 R4 緊接著就是「build and test」（`:112`），相依檔案有變時還有「pnpm install」（`:98`），兩者都會執行全部合併後的程式碼。
  - 語意上錯誤的乾淨合併是 0006 B4 已接受的風險（`:132`）。
  - 刻意選的 `--from <commit>` 是 B1 已接受的風險（`:129`）。
  - `CREATE_WXL_COMMIT` 是環境變數；依 precedent 3 它是受信任的值，B1 也把它列為測試用的覆寫。

**判定**：誤報。信心 0.85，嚴重度無。不處理；D120 的措辭已經以勘誤交給 master。

## C8：mutation 紀錄把 Markdown 裡的程式碼 pipe 給 `python3 -`

**逐點查核**（檔案是 `.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0085.md`）
- **位置：屬實。** 指令在 `:6`，import 在 `:10`，`npx vitest run` 在 `:51`。
- **(a) 照紀錄的指令直接執行 md 裡的程式碼：屬實，但沒有跨越邊界。** 能改這份 committed md 的人，也能改維護者平常就會執行的 `package.json` scripts、pre-commit hook 與測試。
- **(b) `python3 -` 的 `sys.path[0]` 是 cwd：屬實。** `re`、`hashlib`、`subprocess` 都不是 frozen module，也不會在啟動時預先載入，所以 cwd 裡同名的 `.py` 會蓋掉標準庫。但前提是能寫入維護者 checkout 裡的 `create-wxl/`，等於已經能執行程式碼。
  - repo 的前例都用 `-I`：`.proj.specs/0007-gh-pages-range-fixes/review/security-T-0034.md:68`、`.proj.specs/0010-primary-locale-layout/review/security-T-0077.md:241`，這次偏離了。
- **(c) stdin 與 npx：推論屬實，但前提很窄。**
  - `subprocess.run` 沒有指定 `stdin=`，所以子程序繼承 fd 0。python 從 `-` 讀腳本，fd 0 是 sed 的 pipe（已讀到 EOF），不是 TTY。
  - 依 npm exec 的文件，stdin 不是 TTY 時視同 `--yes`。
  - 但只有在本地 bin 找不到 vitest 時才會從 registry 安裝。紀錄第 3 行要求先裝好相依套件，而 `create-wxl/package.json:20` 把 vitest 固定在 `4.1.6`。裝好時會用本地的 bin，不會下載。
  - 沒裝時會跳過 lockfile 的 integrity，抓最新版的 `vitest`。這依賴 npm registry 本身可信，被入侵的 npm 帳號或 registry 在 0006 B2 列為 outside the model（`:130`）。
  - 以上都是推論，沒有實測。
- **方法論**：屬於 hard exclusion 16（文件）與 11（只供測試用的工具），沒有攻擊者能控制的輸入。

**判定**：不是弱點，是強化建議。信心 0.8，嚴重度資訊。
**建議**：這張票順手改，成本很低，也符合 repo 前例。把 `:6` 改成 `python3 -I -`，把 `:51` 改成 `pnpm exec vitest run` 或 `npx --no vitest run`。要不要改由使用者決定。

## C9：mutation 腳本用 text mode 還原原始碼

**逐點查核**
- **讀寫都用 text mode：屬實。** 見 `mutations-T-0085.md:44`、`:50`、`:53`、`:57`。
- **候選說的「CRLF 被正規化」不是實際機制。** 我查到的情況：
  - `.gitattributes:2` 是 `* text=auto eol=lf`，所以每個平台 checkout 下來都是 LF。
  - 我 grep 過 `create-wxl/src`，沒有任何 `\r`。
  - 所以在 macOS 與 Linux 上，還原後的位元組完全一致。
  - 在 Windows 上，text mode 寫回時會把 LF 轉成 CRLF，位元組會變；而 `restored` 也用 text mode 比對，所以照樣印 True。
  - 候選「Windows 上變成 CRLF、比對看不出來」的結論是對的，只是成因是 LF 檔被寫成 CRLF。
  - 因為 `eol=lf`，git add 時會正規化回 LF，commit 的內容不受影響。
- **`finally` 在 SIGKILL 時不會跑：屬實。** 候選漏了更常見的情況：Python 沒有替 SIGTERM 與 SIGHUP 裝 handler，收到這兩個訊號也會直接結束、不跑 `finally`。SIGINT 會變成 KeyboardInterrupt，`finally` 照常執行。
- **留下的突變看得到也攔得住。** `git status` 看得到；而每個 mutation 都被指名的測試抓到，所以 create-wxl 的測試會失敗。這裡沒有攻擊者。

**判定**：不是弱點，是操作衛生。信心 0.85，嚴重度資訊。
**建議**：可和 C8 一起改：用 `'rb'`／`'wb'` 讀寫並比對位元組，跑完再加 `git diff --exit-code`。由使用者決定。

## C10：紀錄裡的本機環境資訊、worktree 名稱與使用者原話

**逐點查核**
- **位置：屬實。**
  - 環境資訊（macOS、Node v24.22.3、git 2.54.0、資料碟剩 13 GiB）在 `.proj.tickets/0011-choosing-the-primary-locale/T-0085-upgrade-names-a-missing-upstream.md:278`。
  - worktree 名稱與使用者原話在 `:273` 與 `.proj.specs/OPEN-QUESTIONS.md:406-411`。
- **沒有絕對路徑或憑證：我自己確認過。** 我在 full.diff 用同一類樣式 grep 過（`/Users/`、`/private/tmp`、`phoenix`、`scratchpad`、email、`ghp_`、`gho_`、`npm_`、`sk-`），沒有任何命中。
- **這些不是秘密，也不是 PII。** 工具版本、剩餘磁碟空間、隨機的 worktree 名稱和一句決策原話都不算；依 precedent 11 不構成弱點。
- **repo 早有同類寫法**，候選也提到了。
- **`.gitattributes:3-5` 讓 `.proj.specs` 與 `.proj.tickets` 不會進到發給靶場的 archive**，不過 GitHub 上的 repo 本身仍看得到。
- **候選把這件事歸到 OQ-010 不太對。** OQ-010（`OPEN-QUESTIONS.md:415-421`）只談本機絕對路徑。

**判定**：誤報。信心 0.85，嚴重度無。不當安全問題處理；要不要拿掉剩餘磁碟空間這類細節，屬於紀錄風格，由使用者決定。

---

## 候選可能漏掉的項目（都不是弱點，列出來供完整參考）

1. **C9 漏掉的訊號**：SIGTERM 與 SIGHUP 同樣不會執行 `finally`，比候選只提的 SIGKILL 和斷電更常見，例如關掉終端機或被逾時中止時。
2. **C4 的行號錯誤**：測試的引用行號是 code.diff 的行號，實際是 `upgrade-redirects-line.test.mjs:15-26`。
3. **`--from` 加上沒有 `upstream` 的 `range.json` 會更常見**：因為 D14 把老師引導到這條路，step 9 寫入時會走到 `create-wxl/src/merge-apply.mjs:63` 的 `{ upstream, ...current }`。展開運算會把 `__proto__` 保留成 own key，不會改 prototype；這是既有程式碼，U4 也測到了。沒有發現問題。
4. **TB3 的「nothing from the file is printed」**：UP-E04 不帶參數（`messages.mjs:277-279`、`:483-485`），R4 新行全是常數（`upgrade-report.mjs:152` 的 `REDIRECTS_PATH`），符合 TB3 與 0006 B5。沒有發現問題。
5. **`merged` 只有一個寫入點和一個讀取點**：我 grep 確認只在 `merge-plan.mjs:586` 設定、只在 `upgrade-report.mjs:105` 讀取，不影響 apply 的寫入或計數。沒有發現問題。

## 沒涵蓋的面
- 沒有執行任何程式、測試或 mutation 腳本。C8(c) 的 npx 在非 TTY 下自動安裝、C9 在 Windows 上的換行行為，都是依文件與程式碼推論的。
- 沒有自己跑 Git，範圍以 parent 提供的 manifest 為準。
- 跨票的串連分析（例如 D24 落地前 C6 的窗口）留給 epic 收尾。
