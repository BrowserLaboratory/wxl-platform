> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

## K1～K4 的票

### K1：檔名像樣式時誤答「沒有忽略」

- **票：另開票。** 範圍是字面檔名的忽略判定，包含 `*`、`?`、`[`，並保留已追蹤檔與 `GIT_INDEX_FILE` 的語意；不能直接套用已證實不可用的 `--literal-pathspecs`。
- **理由：** 老師可能看到驗證通過，發佈後卻缺少來源檔，這是實際的判定缺陷。建立指令產生的固定檔名與 slug 不涉及這個情況，因此我接受它暫時不阻擋本票，但不接受以「測試固定現況」當作修復。
- **證據：** `scripts/ask-git.ts:190–197`；`tests/unit/scripts/ask-git.test.ts:230–236`；`.proj.specs/0012-links-names-and-consent/traceability.md:181`。

### K2：hook 放行三種情況

- **票：在這張票修。** 將 index 的路徑與 mode 作為共同判斷資料：辨識名叫 `dist` 的 `160000` 項目；納入說明頁**資料夾位置**的型別變更，保留 `index.md` 的 H24 例外；依來源檔及排除規則辨識 `core.symlinks=false` 下的 `120000` 項目。
- **理由：** 老師不應在相同來源內容下，因作業系統或 Git 變更類別不同而得到不同的 hook 結果。第十二次決議明確納入說明頁資料夾，不能把它重新歸入 `index.md` 的例外；「CI 會擋」也不能證明打包前沒有碰到外部檔案，因為目前 CI 先執行 keygen。
- **證據：** `scripts/challenge-numbers.ts:70–72`；`scripts/challenge-lint-staged.ts:71–75,136–160`；`scripts/pre-commit.sh:589–598`；`.github/workflows/quality-gates.yml:113–117`；`.proj.specs/0012-links-names-and-consent/committee/session12/decision-12.md:17–23`。目前自行加入的例外位於 `traceability.md:455`，我不投票追認這三項例外。

### K3：hook 讀 index 時以裸名啟動 git

- **票：另開票。** 範圍須包含 hook 本身與它呼叫的 TypeScript 模組，統一 git 的尋找、啟動與設定隔離政策，補 Windows 指令層級驗證；只改兩個 `ls-files` 呼叫不足以關閉整條路徑。
- **理由：** Windows 老師仍可能啟動靶場內的同名程式，這是尚未實測的風險推論。另一方面，第十次決議已明確要求沿用既有呼叫並列入 TB5 例外，所以這不是 `askGit` 漏接保護，適合另票完整處理。
- **證據：** `scripts/challenge-numbers.ts:61–72`；`scripts/pre-commit.sh:118,589–612`；`.proj.specs/0012-links-names-and-consent/traceability.md:395,399`；`committee/session10/decision-10.md:21`。

### K4：`app`、`flag` 可以指到 `src/` 外

- **票：另開票，列為 epic 結案前必須處理的高優先工作。** 範圍包含宣告的路徑契約、驗證器與 keygen 共用的範圍檢查、路徑各層的連結處理，以及所有打包入口；不能只調整 CI 順序。
- **理由：** 老師只是驗證題目，就可能讀到靶場外的 flag；keygen 也會讀取外部 app 並送入打包流程。這確實是既有且由 N45 保留的行為，但「結案時再分析」還不是修復承諾，應先形成有驗收條件的票。
- **證據：** `scripts/challenge-validate.ts:197–202,218–230,400–416`；`scripts/challenge-keygen.ts:634–640,650–666`；`tests/challenge-validate.test.ts:1163–1170`；`.proj.specs/0012-links-names-and-consent/traceability.md:467`。

## `79e1eca` 的審查

**這份副本不是能在限定資料夾內獨立讀取歷史的完整 Git 副本。** `.git:1` 是指向資料夾外的 gitdir 指標；我沒有追到外部讀取。因此以下依指定的處置表、第二輪審查紀錄與目前程式判斷，未檢視 commit diff，也未執行測試或驗證 CI。

**中：修正 S2 時，hook 在格式化完成後補連結，仍未完整遵守 GI4。**

位置：`scripts/challenge-lint-staged.ts:138–160`。

- `fullValidate` 已先套用「最多十個路徑」的限制，hook 才把 `hiddenLinks` 接到訊息前面。一個磁碟上看不出的說明頁資料夾連結，加上十個被忽略的檔案，就會印出十一個路徑；排序與剩餘數量也沒有重新統一計算。這是**靜態推論**。
- 宣告資料夾屬於 `hiddenLinks` 時，139–142 行直接返回，只列出隱藏連結；若另有磁碟上可見的說明頁資料夾連結，這條分支不會一併指名。這也是**靜態推論**。
- 現有新增案例只涵蓋單一隱藏連結、以及「一個隱藏連結＋一個忽略項目」，守不住上述組合。證據：`tests/challenge-lint-staged.test.ts:281–307`；共同計數實作在 `scripts/challenge-validate.ts:254–269`；契約在 `.proj.specs/0012-links-names-and-consent/traceability.md:214`。

**要求修法：** 在格式化之前合併 index 與磁碟辨識出的連結，統一去重、排序、計數，再產生同一項 `git` 訊息，避免接合已格式化的字串。

處置表確實把這些修正歸於 `79e1eca`（`review/disposition-T-0094.md:65–78`），但第 8 階段紀錄仍停在 `c3fd447`（`review/stage-8-T-0094.md:3`）。修正後應補最終 HEAD 的實際 hook 驗證及紀錄；不需要因此重跑無關的 Browser 頁面案例。

## 安全邊界的實作

以下 `traceability.md`、`review/…`、`committee/…` 均指 `.proj.specs/0012-links-names-and-consent/` 底下的檔案。

先確認已做到的部分：`findGit` 同時檢查 PATH 資料夾與執行檔的真實位置；兩次呼叫共用絕對路徑、停用 `fsmonitor`、NUL 輸入與無 shell 的啟動方式。三個入口確實接上 `askGit`，建立指令也在首次寫入前處理拒絕結果。證據：`scripts/ask-git.ts:78–90,158–208`；`scripts/create-challenge.ts:330,384–420`；`scripts/create-translation.ts:135,193–216`；`scripts/challenge-validate.ts:302,510–511`。

### 1. 中：規格要求的共同輸出限制，被 hook 的補訊息分支繞過

即上面的 `79e1eca` 發現。`GI4` 要求連結共同排序、共同計入十個名額，目前 `hiddenLinks` 沒有經過同一個處理；這是現行規格與程式的直接落差，不是尚待決定的 K2 例外。

**證據：** `traceability.md:214`；`scripts/challenge-lint-staged.ts:138–160`；`scripts/challenge-validate.ts:263–269`。

### 2. 高：驗證失敗不等於阻止越界打包；CI 的檢查順序尤其不能當成安全隔離

keygen 直接解析 app、flag 路徑，來源掃描也沿用會跟隨連結的 `statSync`。CI 的 build job 先 keygen、後 validate，所以後者即使拒絕，也不能撤回先前已經發生的外部讀取及打包；老師本機的 `pnpm build` 更沒有呼叫 validate。

這是**既有且明載的邊界缺口**，支持 K4 另票處理，也否定「K2(c) 有 CI 就不會先碰外部檔案」的解讀；本次沒有證實任何實際敏感資料已公開。

**證據：** `scripts/challenge-keygen.ts:634–666`；`scripts/challenge-utils.ts:73–100`；`.github/workflows/quality-gates.yml:113–120`；`package.json:30`；`traceability.md:395`。

### 3. 中：無法查看 `.git`，卻斷言它損壞並建議修復或移除

`dotGit()` 將所有非 `ENOENT` 的錯誤歸為 `other`；配上 git 的「非 repository」訊息，就輸出固定的損壞說法。`EIO` 或權限錯誤只能證明無法判斷，不能證明根目錄確實有一個應修復或移除的 `.git`。

這段符合目前表格的 row c，但與 ADR-0011「不宣稱知道更多」衝突，應由本次決議修正契約及實作：保留拒絕，另外表示無法檢查路徑及錯誤碼，不給移除建議。現有測試反而固定了這個不準確的訊息。

**證據：** `scripts/ask-git.ts:182–187,230–235`；`tests/unit/scripts/ask-git.test.ts:350–353`；`traceability.md:159–163`；`docs/adr/0011-cannot-tell-means-refuse.md:10–13`。

### 4. 中：根目錄沒有 `.git`，不足以證明被拒絕信任的是「別人的上層 repository」

`foreign` 只看 `.git` 不存在及 stderr 含 `safe.directory`，隨即斷言 repository 不屬於這個靶場，並建議 `git init`。但程式完整繼承 `GIT_DIR`、`GIT_WORK_TREE`；它們可以指定外置 metadata 的靶場 repository，`git init` 也不會取消這些環境設定。

這是**靜態推論**，現有測試只涵蓋一般的根目錄與上層 repository。無法確認歸屬時應只轉述 git 的拒絕原因，不斷言「不是這個靶場的」。

**證據：** `scripts/ask-git.ts:166,238,279–292`；`tests/unit/scripts/ask-git.test.ts:374–381`；`traceability.md:181`。

### 5. 低：結束方式的順序正確，但時限與輸出上限的驗證範圍不能說滿

目前順序符合決議：逾時、超限、訊號、啟動錯誤、Apple 轉接程式、成功結束碼伴隨 `EPIPE`，最後才按結束碼分類；`128＋EPIPE` 不會被先誤判為啟動失敗。`rev-parse` 的結束碼 1 也確實是失敗。

兩次各有十秒，並非整個指令十秒；Windows 的假 git、逾時及訊號案例全部略過。輸出案例證明能讀超過 1 MiB，並驗證注入上限後的失敗，但沒有直接守住正式呼叫確實使用 **64 MiB** 的參數。

**證據：** `scripts/ask-git.ts:164–177,190–225`；`tests/unit/scripts/ask-git.test.ts:415,428–495`；`traceability.md:142–154,181`。

### 6. 低：兩種高影響 mutation 尚缺有效防線

以下是測試覆蓋的**靜態判斷**，沒有實際套用 mutation。

| mutation | 現有測試會不會變紅 | 要補的防線 |
|---|---|---|
| 任一 CLI **只在 Windows** 繞過 `askGit`，改以裸名啟動 git | 指令安全案例在 Windows 整組略過；模組的 `git.exe` 案例仍可能通過，因為沒測到 CLI 接線 | 三個 Windows CLI 都要有不注入的安全啟動案例 |
| 將 `realpathSync.native` 換成一般 `realpathSync` | 現有 Windows 路徑測試注入假的 `realPath`；實際檔案案例沒有刻意使用大小寫不同的同一路徑，**預期守不住**。在不區分大小寫的 macOS 磁碟上，可能把靶場內程式錯認為外部程式 | 加入真實檔案系統的大小寫別名案例，確認仍拒絕靶場內的執行檔 |
| 對照：拿掉第二次呼叫的 `core.fsmonitor=false` | **應會變紅**：三個指令都觸發第二次查詢，逐字斷言兩次參數，也檢查 monitor 的痕跡 | 保留現有案例 |

**證據：** `scripts/ask-git.ts:111–123`；`tests/unit/scripts/ask-git-commands.test.ts:17,35–52,66–79`；`tests/unit/scripts/ask-git.test.ts:83–140,498–507`；`tests/__helpers__/rangeGit.ts:45–46`。

## 這個 PR 能不能合併

**修掉 K2、`79e1eca` 的連結合併問題及上述兩項不確定狀態的訊息，補齊相關回歸測試與最終 HEAD 的 hook 驗證，並正式開出 K1、K3、K4 的後續票之後，可以合併。**