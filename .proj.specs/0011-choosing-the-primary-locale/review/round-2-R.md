<!-- Round 2, axis R. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# 紅隊（R）軸，第 2 輪審查結果

**審查範圍**
- 規格文件：`.proj.specs/0011-choosing-the-primary-locale/spec.en.md`（blob a03bb96）與 `traceability.md`（blob b21bf7b），都是工作樹版本。
- 程式碼：以 HEAD 6951273 為準。
- 審查方式：依凍結的 `review/prompt.md` 執行。兩份文件都從頭讀到尾。
- 對照的程式碼：`scripts/generate-redirects.ts`、`scripts/fork-init.ts`（寫入、CLI、anchor mode）、`scripts/pre-commit.sh`、`scripts/challenge-numbers.ts`、`scripts/challenge-validate.ts`、`.vitepress/primary-locale.ts`、`.vitepress/source-layout.ts`、`create-wxl/src/run.mjs`、`create-wxl/bin/create-wxl.mjs`、`create-wxl/src/publish.mjs`、`create-wxl/src/pristine.mjs`、`tests/unit/site/locale-completeness.test.ts`、`.gitignore`、`.gitattributes`、`package.json`、`README.en.md`。
- 標記方式：「直接讀到」表示我親自讀過程式碼或文件；「推論」表示根據讀到的內容推導出來。

---

**R-1：D24 說 pre-commit hook「已經拒絕這類路徑」，與程式碼不符。hook 仍會穿過連結寫入 `_redirects`**
- **位置**：traceability.md:53（D24 最後一句 "the pre-commit hook already refuses such paths"）；spec.en.md:114、:157-158、:182-183（AC-9 "no command writes the file through a link"）；traceability.md:349-351。程式碼：`scripts/pre-commit.sh:250-257`、:457-458、:606-609。
- **違反的要求**：AC-9 的全稱保證「沒有任何命令會穿過連結寫入這個檔案」，以及 D24 對既有行為的描述。
- **證據（直接讀到）**：
  - `behind_link()`（:250-257）只用在 `restore_entry`，處理的是還原 stash 時路徑上方的目錄。
  - 真正寫 `_redirects` 的步驟在 :606-608：`mkdir -p platform/public`，接著 `cp "$WORK/expected" "$REDIRECTS"`。兩者之前都沒有用 `-L` 檢查 `platform/public` 或 `_redirects` 本身。`cp` 遇到符號連結會跟隨。
  - :457-458 的 `cp "$REDIRECTS" "$WORK/saved"` 同樣會跟隨連結去讀。
  - layout check 也照不到這裡：`isExcluded` 跳過了 `public/`（`source-layout.ts:13`）。
- **推論**：
  - 能 commit 到靶場的人（例如被合併的學生 PR）放一個 `platform/public/_redirects -> <靶場外的檔案>`。
  - 之後老師任何一次會觸發 hook 的 commit，都會把產生的 redirects 內容覆寫到那個目標檔。會觸發的包括：commit `range.json`（README「Changing the primary locale later」第一步就這樣做）、改題目、`create:translation` 之後的 commit。
  - D24 修好了 `writeRedirects`、`redirectsFor` 和 fork:init，卻把最常執行的寫入者判定成「已處理」，所以沒有任何列或票會去修它。
- **影響**：
  - R 軸第 1 輪 R-6 指出的攻擊面，在執行次數最多的路徑上仍然存在。
  - 規格的威脅模型對這一點的描述是錯的。
  - 寫入的內容是固定的 redirect 規則，不構成程式碼執行，但可以破壞靶場外的檔案。
- **信心**：中高（hook 的寫入路徑是直接讀到的）。**要求等級**：P1。
- **建議**：兩個方向擇一。
  1. 刪掉 D24 那句話，新增一列：hook 在 :606 之前檢查 `[ -L platform/public ]`、`[ -L "$REDIRECTS" ]` 或「存在但不是一般檔案」時拒絕，並配一個 hook 測試。
  2. 若不修 hook，就把 AC-9 改成只涵蓋 L10–L13 列出的命令，並在信任邊界寫明 hook 是殘留風險。

**R-2：「If D10 changes」宣稱「其餘都不變」，但仍漏列項目，其中一處指錯段落**
- **位置**：traceability.md:76-88。
- **違反的要求**：凍結 prompt 要求檢查這張表是否完整。表本身寫 "these are replaced, and nothing else"。
- **證據（直接讀到）**：以下內容依賴選項 A，在 C（部分在 B）之下會失效，表中卻沒有列出：
  - **指錯段落**：表中寫 spec.en.md「the last sentence of Solution's first two paragraphs」。第二段（spec.en.md:38-40）的最後一句是 "Setting the site name needs only the primary locale's home page."，那是 D9，和 D10 無關。真正依賴 D10 的是同段第一句的 "and regenerates the short links"。照表執行選 C，會刪掉 D9 的陳述，卻留下 D10 的子句。
  - **F15**（traceability.md:415，「`_redirects` is not」）和 **F16**（:416，fork:init 命令列載入產生器）：選 C 時應改寫或移除，表中沒列。
  - **AC-8 的列清單**（spec.en.md:180-181，含 F12、F13、F15、F16）：選 C 時列清單會變，表中只列了 AC-5、AC-6、AC-9。
  - **L13**：選 C 時表寫「只留 writeRedirects 那一半」，但 AC-9 被整條移除，留下的半列沒有 AC 可以歸屬。
  - **spec.en.md:156-158 與 traceability.md:349-351**："Both it and fork:init also write `_redirects`"。選 C 時 fork:init 不寫這個檔，但這兩段沒有標 (D10)，表中也只列了 TB1、TB2。
  - **Overridden contracts 的「0004 T3 and AC-A2 … also A10 and A11」**（:318）與「Checked and not changed: 0004 T54 … A10 and A11 are computed first」（:334-335）：都提到 A11，卻都沒標 (D10)。
  - **D8 的理由句**（:37，"the package now also carries the site's module inside the generator's copy"）：沒標 (D10)。
  - **表中「A11 in "Order of the checks", F12, F13, H4, C9」這一格有兩種讀法**：(a) 這五處各自的 A11 子句；(b) 「A11 in Order of the checks」加上整列 F12、F13、H4、C9。若照 (b)，選 C 時會連 H4 的主句（缺主語系首頁時報 A7）、F13 的 `range.json` 冪等性、F12 的 `range.json` dry-run、C9 的旗標與 A10 一起刪掉，而這些都與 D10 無關。
- **影響**：使用者若改選 B 或 C，照表替換後，文件會互相矛盾，或丟掉與 D10 無關的保證（拒絕條件、冪等性）。
- **信心**：高。**要求等級**：P1。
- **建議**：
  - 把 Solution 第二段的指向改成「第一句的 "and regenerates the short links"」。
  - 把上列各處逐一補進表中，或在原處標上 (D10)。
  - 把那一格改寫成「F12、F13、H4、C9 中提到 A11 或 `_redirects` 的子句」。
  - 選 C 時 L13 剩下的半列改歸 AC-12 或 AC-14。

**R-3：T8 說「寫入 `_redirects` 失敗時檔案不變」，但 `writeRedirects` 的寫法無法保證**
- **位置**：traceability.md:455（T8 "writing `_redirects` fails … `_redirects` unchanged"）、:53（D24 只加了 lstat 檢查）。程式碼：`scripts/generate-redirects.ts:436-437`。
- **證據**：
  - 直接讀到：`writeFileSync(target, content, 'utf-8')` 會先以截斷模式開檔再寫入。
  - 推論：開檔成功之後才失敗的情況（ENOSPC、EIO、EFBIG）會留下空檔或寫到一半的檔案，不是「不變」。只有開檔本身失敗（例如 EACCES）才真的不變。fork:init 的 A11 走 T55 的 tmp + rename，不受影響；`create:translation` 和 `create:challenge` 走的是 `writeRedirects`。
- **影響**：
  - status 2 之後，工作樹裡的 `_redirects` 可能是壞的。
  - 老師沒裝 hook 就 commit 的話，CI 會紅；GitHub Pages 本來就不讀這個檔，Cloudflare 的 build 會重新產生。
  - 影響範圍有限，但 T8 的期望寫得比實作能做到的強。
- **信心**：中。**要求等級**：P2。
- **建議**：D24 一併要求 `writeRedirects` 改用 tmp + rename（與 T55 一致）；或把 T8 改成「開檔失敗時不變」，並另外說明寫到一半失敗的情況。

**R-4：檔案以 `wx` 開啟時遇到 EEXIST，status 3 的訊息會叫使用者刪掉別人的內容**
- **位置**：traceability.md:47（D17）、:223（status 3 的文字）、:238（reason 8 只涵蓋「資料夾」在建立前出現的情況）。
- **證據（推論）**：
  - 最後一層資料夾由本次執行以排他方式建立。如果建好之後、以 `wx` 開 `index.md` 之前，另一個程序（其他 agent session、編輯器）在裡面放了 `index.md`，開檔會因 EEXIST 失敗。
  - 依規格這屬於寫入失敗，也就是 status 3。訊息寫「If … exists now, this run made it: delete it」，而那個資料夾裡已經有別人的檔案。
- **影響**：D17「不碰既有的翻譯」在這種執行順序下，會被訊息間接打破。機率很低。
- **信心**：低。**要求等級**：P2。
- **建議**：開檔遇到 EEXIST 時歸為 reason 8（status 1），訊息不叫使用者刪除；或者 status 3 的訊息改成「只有在資料夾是空的、或只有本次寫出的部分檔案時才刪」。

**R-5：寫骨架時被中斷，留下寫到一半的 `index.md`，重跑時被當成「翻譯已存在」**
- **位置**：traceability.md:47-48（D18 的 status 只涵蓋執行期錯誤）、:218-223、:238。
- **證據（推論）**：SIGINT、SIGKILL 或當機發生在 `wx` 開檔之後、寫完之前時，不會印出任何 status 訊息，只留下截斷的骨架。重跑時走 reason 8：「Translation already exists」。使用者會以為翻譯已經建好。若截斷點在內文，這個檔還會通過 brief 檢查與 hook。
- **影響**：低。可能會 commit 一份缺了內容的頁面。
- **信心**：中低。**要求等級**：P2。
- **建議**：先寫到同一資料夾的暫存名稱，再 rename 成 `index.md`（rename 前用 lstat 確認目標不存在）；或在 Out of Scope 或 status 3 的說明中記下這個殘留情況。

**R-6：執行期的雜湊檢查，沒有保證「實際被 import 的模組」就是「被驗證的模組」**
- **位置**：traceability.md:94（`loadRedirects()` 與 `packageDir` 是兩個獨立的 deps）、:390（L8 只要求每個條目的檔案相符，以及記錄不可缺少、不可為空）、:343（TB1）。程式碼：`create-wxl/src/run.mjs:19-35`、`create-wxl/bin/create-wxl.mjs:75-103`。
- **證據**：
  - 直接讀到：目前 engine 的雜湊用 `deps.engineFile`，import 由 bin 另外處理。新設計同樣分成兩條路徑。
  - 推論：
    - (a) 規格沒有要求 `redirectsFiles` 必須包含入口 `scripts/generate-redirects.mjs`，也沒有要求它涵蓋所有被 import 的模組。記錄只要少一項，那個模組就不會在執行期被驗證到。第 1 輪處置（C-24、R-10）決定交給發布時的 X8 檢查。
    - (b) 規格沒有要求 `loadRedirects` 與雜湊檢查用同一個 `packageDir` 解析路徑。如果兩邊各自推導路徑（例如 pnpm store 的符號連結與 realpath 不一致），驗證的位元組和 import 的位元組可能來自不同的檔案。
- **影響**：TB1 只防檔案損毀，所以影響低；但「載入前已驗證」這句話比實際的保證強。
- **信心**：中低。**要求等級**：P2。
- **建議**：L8 加一條：條目集合必須等於套件內寫死的 7 個路徑，至少要含入口檔。0005-S1 寫明 `loadRedirects` 由 `packageDir` 推導。

**R-7：X7 沒有指定要執行哪一份產生器**
- **位置**：traceability.md:391（L9 的 X7 子句）。程式碼：`create-wxl/src/publish.mjs:236-261`（X7 目前只做 entry rule 與 P1–P4 檢查）。
- **證據（推論）**：
  - 「`redirectsFor` for the default」可以由 `dist/redirects/` 的出貨副本執行，也可以由 repo 的 TS 原始碼執行。
  - 若用 repo 原始碼，發布檢查證明的是原始碼的輸出，不是老師機器上實際執行的那份副本。`.ts` 轉 `.mjs` 或去型別的瑕疵，只能靠 L6 的單元測試抓到，發布閘門不會抓。
- **影響**：低。L6 已經在測試裡比對副本的輸出。
- **信心**：中。**要求等級**：P2。
- **建議**：L9 寫明 X7 import 的是 `dist/redirects/scripts/generate-redirects.mjs`。

**R-8：新的 R4 指示沒有說明順序：其他衝突還在時，`pnpm redirects:generate` 會失敗**
- **位置**：traceability.md:42（D13）、:202（R4 新句子）、:439-440（U5、U6）。程式碼：`scripts/challenge-numbers.ts:51-61`、`scripts/generate-redirects.ts:330-347`。
- **證據**：
  - 直接讀到：`challenge.yaml` 無法解析時，`readChallengeNumber` 回傳 `undefined`，產生器丟出「has no `number`」。
  - 推論：
    - 同一次升級中，若某個 `challenge.yaml` 也有衝突標記，照 R4 去執行 `pnpm redirects:generate` 會失敗，而訊息不會提到衝突。
    - 升級若改了相依套件，沒先 `pnpm install` 也可能失敗。
- **影響**：老師照著提示做卻失敗，可能轉而手動合併，正是這一行想避免的結果。
- **信心**：中低。**要求等級**：P2。
- **建議**：句子加上「先解決其他衝突並執行 `pnpm install`」，或寫明這一行排在 UP-A1 的衝突處理之後。

---

**另外檢查過、沒有發現新問題的項目：**
- `redirectsFor` 透過 `primary` 參數取得主語系，不讀 `range.json`。因此 create-wxl 在 P4 之後產生、fork:init 在 `range.json` 寫入之前計算，順序都一致。
- 產生器的 `isDirectRun` 只比對 `generate-redirects.ts` 或 `.js` 結尾，所以 `.mjs` 副本和 fork:init 的動態 import 都不會執行它的 CLI 區塊。
- create-wxl 產生 `_redirects` 的步驟在 step 9，位於暫存目錄內、`moveIntoPlace` 之前。失敗時 CW-E16 會清掉暫存目錄。訊息經過跳脫；產生器自己的 slug 和數字訊息先經過 `slugFaults` 文法檢查，或經過 `JSON.stringify`。
- archive 的符號連結由 archive rules 拒收；`.gitattributes` 的 export-ignore 不涉及 `platform/`。
- layout check 在 `platform/` 各處（`public/`、`shared/`、`challenge/*/src/`、點開頭目錄、`node_modules`、`dist` 除外）都拒絕連結，涵蓋 `create:translation` 的來源與目標路徑；目標以 slug 文法與語系清單限制。
- fork:init 的 `writeAnchorFile` 用 tmp + rename：`_redirects` 本身是連結時，連結會被換掉而不是被跟隨；`platform/public` 是連結的情況由 D24 的 lstat 擋下。
- A10 以 lstat 拒絕連結；`__proto__`、重複 key、跳脫寫法的 key 都由「解碼後比對」與 `isDeepStrictEqual` 的防呆擋下錯誤的實作。
- D4：engine 的 argv 不帶 `--primary-locale`，所以 create-wxl 不會觸發 L12 的 throw；CW-E12 印出的重跑命令仍會收斂。
- 上游的 `locale-completeness.test.ts`（:334-341）確實要求每一頁在每個語系都存在，第 1 輪處置引用的依據成立。
- D12：若上游的 release 真的帶了 `primaryLocale` 不同的 `range.json`，X7 比對「已 commit 的 `_redirects`」與預設語系的輸出時會拒絕發布。
- S7 與 S7-INVALID 的值有經過跳脫；UP-E04 與 A10 的訊息不印出檔案內容。

**總計：P0 0 項、P1 2 項（R-1、R-2）、P2 6 項（R-3 到 R-8）。**

相關檔案（絕對路徑）：
- .proj.specs/0011-choosing-the-primary-locale/spec.en.md
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- scripts/pre-commit.sh
- scripts/generate-redirects.ts
- scripts/fork-init.ts
- scripts/challenge-numbers.ts
- create-wxl/src/run.mjs
- create-wxl/bin/create-wxl.mjs
- create-wxl/src/publish.mjs
