# T-0094 第 5 階段：要委員會決定的問題

日期：2026-12-29，基準 `main` = `efd25c3`。證據在 [`measure-T-0094.md`](measure-T-0094.md)，可用 `bash measure-ask-git.sh` 重跑。委員會通則要求「採用前先實測，與文字不符就回報」，下面都是實測後與規格不符、或規格沒有寫到的地方。計畫先照「建議」寫，定案前不實作。

## TQ1 macOS 沒有開發工具時，`git` 以結束碼 1 結束，規格會說「沒有忽略」

- **事實（實測）**：`/usr/bin/git` 是 Apple 的轉接程式。找不到開發工具時（用 `DEVELOPER_DIR=/nonexistent` 模擬），它的結束碼是 **1**，stdout 空白，stderr 是 `xcrun: error: …`。「Asking git」的 d 列把結束碼 1 一律當成 `clear`。
- **後果**：沒有裝 git 的 Mac 上，`create:challenge --name logs` 會建立成功，一行提示都沒有；GI4 會說 `git ignores none of its files`。這是 N19 在 macOS 上最可能的樣子。
- **推論，沒有實測**：真的沒裝過開發工具的 Mac，訊息以 `xcode-select: ` 開頭，結束碼也是 1，系統可能另外跳出安裝視窗。
- **選項**：A. 結束碼 1、stdout 空白，而且 stderr 有一行以 `xcrun: error: ` 或 `xcode-select: ` 開頭時，答案是 a 列（`not checked`，`git was not found`）。代價：多一條只對 macOS 有意義的規則。B. 結束碼 1 但 stderr 有字就算 `failed`。代價：正常的 git 也會這樣，例如 `.gitignore` 是連結時的警告（`measure-rule-source.sh` 第 7 節），老師會被誤擋。C. 不改，列為已知限制。
- **建議 A**。

- 若選 A，原因的文字也要定：照 a 列印 `git was not found`（建議，不增加字串）；或另寫一句。反方檢查指出，老師執行 `which git` 看得到 `/usr/bin/git`，可能覺得訊息不對。

## TQ2 `PATH` 上第一個 `git` 沒有執行權限

- **事實（實測）**：規格取「第一個是檔案的 `git`」，啟動得到 `EACCES`，算 `failed`，建立被拒絕，即使後面有正常的 git。shell 會跳過它，`create-wxl/src/git-runner.mjs` 也會（`accessSync(X_OK)`）。
- 規格要求兩份規則的註解寫出三個差別，沒有列這一個。照字面做，註解就不完整。
- **選項**：A.「是檔案」改成「是可以執行的檔案」（Windows 只看是不是檔案），兩份規則在這一點相同。B. 照字面，註解多列第四個差別。
- **建議 A**。

## TQ3 規格沒有寫的三種結束方式

- **事實（實測）**：
  1. git 常常不讀 stdin 就以 128 結束（例如不在 repository 裡），這時 Node 可能同時回報 `EPIPE`。在負載高的機器上，既有測試裡 440 次有 20 次；路徑超過 pipe 的容量時（26 萬位元組）每次都發生。先看錯誤再看結束碼的寫法，會把 b 列隨機變成 `failed`，也就是**隨機拒絕老師**。
  2. 結束碼不是 0、1，而且 stderr 空白時，`<<text>>` 是空的。
  3. 結束碼 0 或 1 但同時有 `EPIPE`：git 沒有讀完路徑，答案不完整。
- **建議**（沒有看到合理的替代做法）：先看結束碼。(1) 照結束碼走原來的列；(2) 印 `git ended with exit status <n>`；(3) 算 `failed`，印 `EPIPE`。
- **同意的話，規格要一起改**：f 列加上「stderr 空白時」的固定文字；GI2 與 GI4 的 `<<text>>` 跟著用同一句。

## TQ4 根目錄的 `.git` 是一個壞掉的**檔案**

- **不一致**：N22 要求「`.git` 在根目錄、是空的或壞掉」時印 DM。表的 f 列只有 `fatal: not a git repository: ` 開頭時才是 DM。
- **事實（實測）**：空的或內容不對的 `.git` 檔案得到 `fatal: invalid gitfile format: <path>`，照表會印 git 的原文，不是 DM。沒有權限讀的檔案是 `fatal: error opening '<path>': Permission denied`，FIFO 是 `fatal: not a regular file: '<path>'`。
- **選項**：A. f 列的 `damaged` 加上 `fatal: invalid gitfile format: `，條件同樣是根目錄的 `.git` 是檔案；沒有權限與 FIFO 照印 git 的原文，因為原文已經說了是哪個檔案、什麼原因。B. 表不改，N22 的括號改成只指資料夾。
- **建議 A**。
- **N43 也有同樣的混淆**：它說根目錄的 `.git`「空的或壞掉」而上層有正常的 repository 時，用上層的規則。`measure-git-answers.md` 第 1 節量到，這只對資料夾成立；`.git` 是壞掉的**檔案**時，git 以 128 結束，不往上找，照 f 列是 DM。建議 N43 改成只指資料夾，並補一個「壞掉的檔案 → DM」的案例。
- 附帶：N22 的「不能查看」（`lstat` 以 `ENOENT` 以外的錯誤失敗）做不出真實的例子：根目錄不能進入時 git 根本啟動不了，得到 `EACCES`。這一格只能用注入的 `lstat` 測。

## TQ5 環境裡同時有 `PATH` 與 `Path`（macOS、Linux）

- **事實（實測）**：「名稱叫 `PATH`、不分大小寫」在這兩個系統上可能有兩個變數。取第一個時拿到的可能是 `Path`，於是找不到 git。
- **建議**：先取名稱完全相同的 `PATH`，沒有才不分大小寫地找。Windows 上行為不變。

## TQ6 GI4 裡 SD 接在 git 原文後面的方式

- 規格只寫「SD after git's text」。git 這時的原文有好幾行，最後一行是 `  | 	git config --global --add safe.directory <path>`。SD 若接在同一行，看起來就像 git 說的話，還緊跟在一個它要老師**不要**執行的指令後面。
- **建議**：先換行，再印 SD，與 GI2 相同。

## TQ7 要不要拆成兩張票

- 名稱規則是 17 列（N1–N13、N40–N42、N47），問 git 是 30 列（N14–N24、N26–N39、N43–N46、N48）。兩半都要改 `create-challenge.ts`、`create-translation.ts`、`challenge-validate.ts` 與 README。
- **選項**：A. 不拆，但分成兩段 commit：先名稱、後 git。第 6 階段各看一次 diff，第 7 階段集中看 git 那一段。B. 拆成兩張先後相依的票。代價：第 6～8 階段與 RP0 各做兩次，後面三張票要多等一張。
- A 的代價：一張票 47 列、21 組行為、兩個性質不同的部分，審查的份量大；git 那一半若在第 6、7 階段出問題，已經做好的名稱規則也要一起等。
- **建議 A**，因為兩半改同樣的檔案，而且後面三張票等的是整張票。git 那一半若在審查時需要重做，再改成 B。

## TQ8 覆寫表說 `S2` 會被拒絕，實測不會

- **規格**：`pre-commit-sh.test.ts` 的 S2（`src` 換成連到外面的連結）「refused by validation (D7)」，所以要改寫這個測試，另外用說明頁的資料夾測 B2 的還原規則。
- **事實（實測）**：這個案例 stage 的是真的檔案，連結只在工作目錄，而且沒有 stage。hook 先把它收進 stash，驗證執行時 `src` 是資料夾。加上連結檢查之後，commit 仍然成功，測試原樣通過。
- **連結真的在 index 裡時**（`git add` 了那個連結），驗證看到的才是連結，會照 D7 拒絕。
- **選項**：A. 刪掉覆寫表的這一列，S2 不改；N33 補一個「連結在 index 裡」的案例，由 hook 拒絕。B. 讓 hook 另外看工作目錄，使 S2 被拒絕。代價：要改 `pre-commit.sh`，而且會因為沒有要 commit 的東西擋下 commit。
- **建議 A**。它也少改一個既有測試。

## 解讀，不同意才需要決議

1. **app 或 flag 在連結資料夾底下**（`app: sub/app.py`，`src/sub` 是連結）：指名 `src/sub`，不把底下的路徑交給 git。實測：交給 git 會得到 `beyond a symbolic link` 與結束碼 128。即使 `.fsignore` 排除了 `sub/` 也一樣，因為 keygen 還是會讀那個 app。
2. **宣告寫了、實際不存在的 app 或 flag** 不交給 git；既有的 `app`、`flag` 檢查已經說它不存在。
3. **讀得到但沒有 `number` 的 `dist` 宣告** 照今天回報 `has no number`。D4 只免除讀不到的。
4. **`.archive/challenge/dist`** 照今天的方式讀。D4 講的是現役的題目。
5. **`platform/<locale>/challenge/dist` 是連結** 時也算有這個名稱，`challenge:validate` 與產生器都拒絕，和宣告資料夾相同。
6. **名稱規則排在 hook 的「incomplete challenge (missing challenge.yaml)」之前**，只限保留名稱。
7. **覆寫表漏列的既有測試**：新增的 `challengeName.ts` 會進到 create-wxl 打包的檔案裡，因為產生器與它用到的模組要用它。`create-wxl/test/publish.test.mjs` 手寫的清單要多一個檔案，匯入它的模組各多一項。`scripts/ask-git.ts` 不會打包：create-wxl 只帶產生器，不帶 `create-challenge.ts`。請把這一列補進覆寫表。
