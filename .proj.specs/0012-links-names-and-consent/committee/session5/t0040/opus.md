> 委員會第五次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-4.md`](../../questions-4.md)。

- **票**：A（維持 `pending`，在票裡補記 epic 0012 看過，並換上新的理由）

- **理由**：F2 的檢查全在第一次寫入之前，F6 只刪掉樣板的啟動區塊，寫入段落沒有動，所以這次既補不到這個缺口，也不會讓它更常發生。B 也不只是加一個 `try/catch`：`create:challenge` 的 3 已經是「骨架寫好了、keygen 失敗」，skill 會叫老師保留資料夾並接著做，因此不能照搬 `create:translation` 的 3，得另訂結束碼、訊息與清理規則，再改四份 skill 檔。維持現狀對老師的代價是真的，但不大：會看到未捕捉的例外，殘留檔案要自己找，用同一個名稱重跑會被告知題目已存在；缺 `challenge.yaml` 的殘骸一旦 staged，hook 會擋下。補記時不能沿用 0011 D21 的「不修改 `create-challenge.ts`」，要改寫成「寫入段落沒有動，新的結束碼需要自己的矩陣列」，並建議把 `revisit_when` 收窄為「有 epic 要改它的寫入段落或結束碼，或有老師回報」。

- **證據**：
  - 缺口：`scripts/create-challenge.ts:384-396` 的兩次 `mkdirSync` 與四次 `writeFileSync` 沒有 `try`，`:475` 也沒有接例外；檔頭 `:17-18` 說 1 是「nothing was written」。
  - 3 已有意義：`scripts/create-challenge.ts:414-426`；`.claude/skills/wxl-create/SKILL.md:110`。同檔 `:108` 把 1 寫成「什麼都沒寫」，並會請使用者換參數重跑。
  - `create:translation` 的 3 只管一個資料夾、一個檔案（`scripts/create-translation.ts:186-204`），光是 skill 端的善後就要一大段規則（`.claude/skills/wxl-create/SKILL.md:210`）。0011 D18 也寫明它的 3 不替 T-0040 作決定（`.proj.specs/0011-choosing-the-primary-locale/traceability.md:79`）；D21 在 `:82`。
  - spec 0012 把「結束碼 2 與 3」列為查過、不改（`.proj.specs/0012-links-names-and-consent/traceability.md:362-363`）；第 4 版只自審、沒有再送審（同資料夾 `spec.en.md:3-4`）。
  - 票自己要求先有矩陣列，可以放在 spec 修訂或下一個 epic（T-0040 票檔 `:23-25`），驗收項目含四份 skill 檔（`:33-35`）。
  - ADR-0011 管的是寫入前判斷路徑狀態（`docs/adr/0011-cannot-tell-means-refuse.md:10-13`），檢查與寫入之間的競爭不在規則內（`:40`）。它不要求這次補上，但「訊息不能宣稱自己不知道的事」的精神支持這張票留著，不該關掉。
  - 殘骸的下場：重跑撞名，`scripts/create-challenge.ts:159-170`；hook 擋下缺宣告的題目，`scripts/challenge-lint-staged.ts:82-85`。

- **反對另一個選項的最強理由**：B 會在兩輪審查用完之後，才加進新的結束碼、訊息與「哪些檔案可以刪」的規則。最後一項寫錯會讓老師刪掉不該刪的東西，比現在這個少見、又會留下錯誤訊息的失敗更糟。

- **epic 0012 的改動會不會讓這個缺口變大或變小**：大小不變，因為 git 檢查排在撞名與編號之間、寫入之前（`traceability.md:357`、`:420`，D5 在 `:52`），X22 也只改未捕捉例外的印法，結束碼照舊（`:320`）；唯一要留意的是 GI1、GI2 讓結束碼 1 多了兩種明說「Nothing was written.」的情況（`:189-190`），改檔頭與 skill 時（`:352`、`:358`）不要寫成「1 一律代表沒寫」。
