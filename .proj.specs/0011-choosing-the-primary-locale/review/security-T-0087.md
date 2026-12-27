# T-0087 第 7 階段：security review

- **審查的 commit**：`f08c2c1e79a018f2f25eb0ecd23dec89bbd572cf`（第 6 階段修正之後；產品程式最後一次變更是 `ce17cfb8464bea4c744fac028156ac4913f6ff17`）；base 與 merge-base 都是 `eb715c33e33c3cb3f89019d9a0b72cbbf6c9d59c`。只有已 commit 的變更。
- **做法**：依 `.claude/skills/security-review/SKILL.md`。一位 `harness-reviewer` 列候選，另一位獨立檢查誤報。兩位都沒有 shell；C-1、C-2、C-7 由本 session 實際執行確認過行為（macOS、Node 24.22.3，拋棄式測試檔，沒有 commit）。原文附在後面，只把本機絕對路徑改成相對路徑。
- **重點**：TB1（套件裡的產生器第一次在老師的電腦上執行）與 TB2（封存檔的內容進到產生器）。
- **結論**：候選 13 項，獨立審查另外列出 3 項觀察，**沒有確認需要在本票修正的安全缺陷**，沒有 high 或 medium。這只代表上述範圍內沒有找到，不代表整個專案安全。
- **沒有涵蓋**：相依套件的已知漏洞、可用性與流量限制、Windows 特有行為；跨票的串接分析在 epic 收尾時做。

## 處置

**產品程式沒有因為第 7 階段而改動。** 「已知、沒修」的項目都在這張表裡。

| # | 獨立檢查的判定 | 處置 |
|---|---|---|
| C-1 | 屬實，TB2 與 CT-05 已寫明的殘留。實測：YAML 的 tag 警告會把 ESC、BEL 原樣送到終端機 | 已知、不修。要拿到非上游的封存檔，得自己設 `CREATE_WXL_COMMIT`。修法在 `scripts/challenge-numbers.ts`（解析時加 `logLevel: 'error'`，`fork-init.ts` 已有前例），不屬於本票的檔案；併入 CT-05 的候選票 |
| C-2 | 屬實，D10 的跳脫範圍本來就不含雙向控制字元。實測：資料夾名稱含 U+202E 時原樣印出 | 已知、不修。既有的 CW-E08、UP-E14 與升級報告也一樣；要改 spec 與兩份共用的跳脫函式。候選票 |
| C-3 | 屬實，TB1 已寫明 | 已知、不修 |
| C-4 | 屬實，使用者 2026-12-27 已決定選 A | 不修，維持候選票 |
| C-5 | 屬實，L8 規定如此，不是安全問題 | 不改 |
| C-6 | 誤報 | 不改 |
| C-7 | 屬實，不是安全缺陷。實測：在 macOS 上封存檔只有 `_Redirects` 時，內容寫進那個檔案，檔名不變，短連結在分大小寫的主機上失效 | 已知、不修。上游的封存檔有 `_redirects`，規則 4 不准兩個同時存在，所以只有 `CREATE_WXL_COMMIT` 指到缺這個檔案的 commit 才會發生 |
| C-8、C-10、C-12 | 誤報 | 不改 |
| C-9 | 屬實，可用性問題，「Limits」已寫明 | 不改 |
| C-11 | 屬實，標準字串規定如此 | 不改 |
| C-13 | 屬實，只是測試涵蓋面的觀察 | 不改；打包後的副本由 `bin` 的四個案例載入，第 8 階段再用 tarball 確認 |
| O-1～O-3 | 觀察 | O-1、O-3 併入 C-1、C-2 的候選票；O-2 屬 TB1，不修 |

---

# T-0087 第 7 階段 security review：第一步候選清單

**結論**：沒有找到高或中嚴重度的候選。在 TB1／TB2 既定前提下，沒有一條資料流能讓封存檔的內容變成程式執行，或寫到暫存資料夾外面。下面列出 13 項，多數是 Low 或 Info，C-1 是其中最具體的一項。誤報判定留給下一位審查者。

**範圍**：worktree `<worktree>`，base eb715c33，HEAD f08c2c1，產品程式碼最後變動在 ce17cfb。

**材料**：`/private/tmp/claude-501/s/535147164009/scratchpad/sec/` 底下的 scope.txt、product.diff、tests.diff。我沒有自己跑 git，scope 以 parent 給的為準。也沒有執行任何程式，所有結論都來自讀碼。

**方法**：依 upstream-security-review.md 的分類與 Phase 1–3，`!` 開頭的指令沒有執行。另外照 docs/agents/review.md 的 Security review 一節與 ADR-0005 處理。這張票不碰挑戰，所以 ADR-0005 的預期弱點不適用。依你的指示，上游方法要求略過的類別（log spoofing、DoS、低信心）也照列。

---

## C-1：封存檔 challenge.yaml 觸發的 YAML 警告未經跳脫就印到終端機

- **位置**
  - `scripts/challenge-numbers.ts:54`（套件副本 `dist/redirects/scripts/challenge-numbers.mjs`）
  - 呼叫端 `create-wxl/src/run-shared.mjs:187`
  - 套件 `create-wxl/node_modules/.pnpm/yaml@2.9.0/node_modules/yaml/dist/public-api.js:71`、`dist/log.js:11-12`
- **類別**：終端機跳脫序列注入。上游歸在 log spoofing，屬排除類 #12。
- **嚴重度**：Low
- **信心**：0.6。警告會被 emit 是確定的；控制字元能不能原樣留在 code frame 裡，取決於 yaml 的 lexer，我沒有實測。
- **攻擊者前提**：封存檔不是上游的。可能是 `CREATE_WXL_COMMIT` 被設成別的 commit，或上游本身被入侵。
- **資料流**
  1. 封存檔 `platform/challenge/<slug>/challenge.yaml`
  2. `redirectsFor` → `numericRules` → `collectChallengeNumbers` → `readChallengeNumber` → `yaml.parse`
  3. `parse()` 會先對每個 warning 呼叫 `log.warn`，再看有沒有 error。`log.warn` 走 `process.emitWarning`，Node 印成 `(node:PID) YAMLWarning: …`，其中的 `prettifyError` 會附上原始來源行。
  4. 這段輸出完全繞過 `jsonValue`。
- **影響**
  - 以前 create 路徑不解析 YAML；現在選 `en` 時，封存檔的 YAML 會在老師的行程裡被解析。
  - 未知 tag（`!x`）或 `%YAML 1.3` 這類輸入都能觸發警告，把來源行原樣送到老師的終端機。
  - 若行內帶 ESC 或 OSC，可能改寫畫面或偽造訊息。
  - traceability TB2 已把這點記成殘餘風險（CT-05）。這張票讓它在 create-wxl 裡變成可達。
- **證據**：`public-api.js:71` 是 `doc.warnings.forEach(warning => log.warn(doc.options.logLevel, warning))`，在 `doc.errors` 檢查之前執行；`log.js:11-12` 是 `node_process.emitWarning(warning)`。
- **建議修法**
  - 在 `readChallengeNumber` 改用 `parseDocument`：自己看 `doc.errors`，丟掉 warnings，再 `toJS`。
  - 或在 create-wxl 呼叫 `redirectsFor` 期間把 YAMLWarning 攔下並跳脫。
  - 第一種做法也會影響網站端，要和 CT-05 一起決定。

## C-2：`jsonValue`／`jsonStringifyEscaped` 不跳脫 Unicode 雙向控制字元與格式字元

- **位置**
  - `create-wxl/src/text.mjs:10-12`、`:25-34`、`:60-78`
  - `.vitepress/layout-error.ts` 的 `jsonStringifyEscaped`
  - CW-E16 的組字在 `create-wxl/src/messages.mjs:450-451`、`:603`
- **類別**：終端機視覺欺騙（Trojan Source 類）。
- **嚴重度**：Low
- **信心**：0.5
- **攻擊者前提**：同 C-1，封存檔不是上游的。
- **資料流**：以下幾條都把封存檔的文字帶進 CW-E16，最後在 `run-shared.mjs:190` 經 `jsonValue(message)` 印出。
  - YAML 的 `number` 值：`checkChallengeNumbers` 的 `JSON.stringify(e.value)`，`scripts/challenge-numbers.ts:118`
  - 資料夾名稱：`slugFaults` 的 `jsonStringifyEscaped(name)`，`scripts/generate-redirects.ts:287`
  - PL-E07～E09 的路徑清單：`.vitepress/source-layout.ts:42-45`
- **影響**
  - 這些函式只跳脫 C0、DEL、C1 與孤立 surrogate。
  - 沒處理的包括：U+202A–202E、U+2066–2069、U+200B–200F、U+2028/2029、U+FEFF。
  - 封存檔規則 3（`archive-rules.mjs:27`、`:72`）也只擋 C0/C1，這類字元可以出現在檔名或 YAML 值裡，讓 CW-E16 的顯示順序被改寫。
- **建議修法**：讓 `jsonValue` 與 `jsonStringifyEscaped` 也把 `\p{Cf}`、U+2028、U+2029 寫成 `\uXXXX`。兩邊必須同步，D140 要求兩個函式等價。

## C-3：雜湊核對和實際載入之間有時間差，載入路徑也是各自推出來的（TOCTOU）

- **位置**
  - 核對：`create-wxl/src/run.mjs:22-30`、`:45-50`（第 2 步）
  - 載入：`create-wxl/bin/create-wxl.mjs:107-108`、`create-wxl/src/run-shared.mjs:185`（第 9 步）
- **類別**：完整性檢查繞過（TOCTOU）。
- **嚴重度**：Low
- **信心**：時間差確實存在 0.9；能被利用 0.2。
- **攻擊者前提**：能在核對之後改寫套件檔案的人，例如同一位使用者底下的其他程式能寫 `~/.npm/_npx/...`。TB1 明文寫了不防這種人。
- **資料流**
  - `hasSha256` 在第 2 步讀一次 bytes。
  - 中間隔著互動問答與最長 120 秒的下載。
  - Node loader 在第 9 步另外再讀一次同一個檔案（以及它 import 的其他副本）。
  - 核對路徑用 `deps.packageDir` 加上 source.json 的 key；載入路徑是 bin 自己用 `packageRoot` 拼出來的。兩者今天相同，但程式沒有把它們綁在一起。
- **影響**：載入的 bytes 不保證是剛才核對過的那份。往後只要其中一方的路徑改了，核對就會落空，而且不會有任何警告。
- **建議修法**
  - 讓 `loadRedirects` 接收已核對的路徑，或直接改由 `run()` 用 `deps.packageDir` 組出路徑。
  - 或在 import 前再核對一次。
  - 更徹底的做法：把核對過的 bytes 複製到私有暫存資料夾，再從那裡 import。

## C-4：完整性檢查只看 source.json 列出的檔案，沒有比對實際會載入的模組圖

- **位置**：`create-wxl/src/run.mjs:45-50`，只要求 `scripts/generate-redirects.mjs` 這一個 key 存在。
- **類別**：完整性檢查涵蓋不足。
- **嚴重度**：Low
- **信心**：0.7
- **攻擊者前提**：能改套件檔案的人（TB1 不防）。
- **資料流**
  - 副本在 import 時會載入 `dist/redirects/` 底下其他 `.mjs`，以及從 node_modules 解析出來的 `yaml`。
  - `yaml` 不在雜湊範圍內，未列在 source.json 的副本也不會被核對。
- **影響**：檢查偵測得到損毀，但涵蓋範圍取決於 source.json 自己列了什麼。
- **備註**：你提到使用者已決定「雜湊紀錄少列一個模組」不在這張票處理，這項是同一類。照你的指示仍列出，由下一位審查者對應。
- **建議修法**：要求 `redirectsFiles` 的 key 集合等於副本的完整模組圖。可以在 publish 時另存一份清單，執行時拿 `Object.keys` 去比對。

## C-5：載入器或產生器的任何失敗，包括程式錯誤，一律變成 CW-E16，不會走 CW-E14

- **位置**：`create-wxl/src/run-shared.mjs:188-191`
- **類別**：錯誤分類，不是安全弱點。
- **嚴重度**：Info
- **信心**：0.9
- **攻擊者前提**：無。
- **資料流**：`deps.loadRedirects()` 或 `redirectsFor()` 丟出的任何東西都會被 catch，包括 `TypeError: redirectsFor is not a function` 和 `ERR_*` 代碼。
- **影響**
  - 這和同一檔案其他地方的分類不一致：`isFileSystemError` 把 `ERR_*` 視為程式錯誤，印 CW-E14。
  - 套件壞掉或被竄改時，老師看到的是「產生不了短連結」，而不是「非預期錯誤」。
  - 測試（failures.test.mjs L4/L8）是刻意這樣設計的。
- **建議修法**：若要一致，可以只把 `SiteLayoutError` 和產生器明確丟出的錯誤歸成 CW-E16，其他交給 CW-E14。這是規格層面的選擇。

## C-6：選 zh-TW 時直接沿用封存檔的 `_redirects`，不驗證內容；選 en 時則重新產生

- **位置**：`create-wxl/src/run.mjs:325-328`（D12）
- **類別**：信任不對稱，可能造成 open redirect 或內容完整性問題。
- **嚴重度**：Low
- **信心**：0.4
- **攻擊者前提**：老師被說服設定 `CREATE_WXL_COMMIT`（上游 precedent 把環境變數視為可信）。指向的 commit 可以來自上游的 fork network：GitHub 的 codeload 很可能也能用上游的 URL 下載 fork 上的 commit，這點我沒有驗證。
- **資料流**：封存檔的 `platform/public/_redirects` 原樣經過第 8 步、第 10 步、第 12 步的 git commit。
- **影響**
  - 不是發布版的 commit，沒有經過 publish 的 X7 檢查，`_redirects` 可能含任意規則，例如導向外部網域。
  - 只要選 zh-TW（預設值），這些規則就會直接進到老師的第一個 commit 和部署。
  - 不過封存檔本來就整份可信，惡意封存檔能做的事遠比這嚴重。這項只算「新功能讓兩條路徑的保證不同」。
- **建議修法**：有 override 時，zh-TW 也跑 `redirectsFor` 並比對；或乾脆一律重新產生。

## C-7：大小寫不敏感的檔案系統上，`_redirects` 可能寫進大小寫不同的既有檔案

- **位置**
  - `create-wxl/src/run-shared.mjs:195-197`
  - `scripts/generate-redirects.ts:394-402`（`refuseLinkedTarget` 的 lstat）
  - `create-wxl/src/archive-rules.mjs:107-111`（規則 4 只擋兩個項目互撞）
- **類別**：路徑處理與完整性問題。
- **嚴重度**：Low
- **信心**：0.5
- **攻擊者前提**：封存檔不是上游的，而且裡面只有 `platform/public/_Redirects`（或 `platform/PUBLIC/`）這一個項目。
- **資料流**
  - 在 macOS 或 Windows 上，`lstat('…/_redirects')` 會命中 `_Redirects`，被判定為一般檔案，通過 D24 檢查。
  - `writeFile` 把 en 的內容寫進那個既有檔案，檔名仍是 `_Redirects`，就這樣被 commit。
- **影響**：在大小寫敏感的部署環境，例如 Cloudflare 的 Linux 建置，`_redirects` 不存在，短連結全部失效。寫入仍在 tmpDir 之內，沒有越界。
- **建議修法**：用 `readdir` 確認確實有完全同名的 `_redirects`，或把大小寫不同的同名檔案視為 CW-E16。

## C-8：副本頂層的 `isDirectRun` 以 `process.argv[1]` 的檔名尾碼判斷

- **位置**：`scripts/generate-redirects.ts:655-711`（套件副本同一段）
- **類別**：載入時的副作用。
- **嚴重度**：Low
- **信心**：0.15
- **攻擊者前提**：create-wxl 是透過檔名以 `generate-redirects.js` 或 `.ts` 結尾的包裝程式啟動的，現實中幾乎不會發生。
- **資料流**：`loadRedirects` 的 import 會執行模組頂層程式。條件成立時，會用 `parseArgs` 解析 create-wxl 自己的 argv：
  - 有未知選項時，strict 模式會丟錯，import 失敗，變成 CW-E16。
  - 沒有選項時，會對 `dist/redirects/` 執行 `writeRedirects`，等於寫進套件自己的資料夾。
- **影響**：理論上可能寫入套件資料夾，也會讓結果不可預期。
- **建議修法**：改成比較 `import.meta.url` 和 `pathToFileURL(realpath(argv[1]))`；或把 CLI 拆到另一個不會被 create-wxl 載入的檔案。

## C-9：產生器同步走訪整棵封存樹時，會延後訊號處理

- **位置**：`create-wxl/src/run-shared.mjs:185-187`，`redirectsFor` 是同步函式。
- **類別**：DoS，屬上游排除類 #1／#4。
- **嚴重度**：Low
- **信心**
  - 大型或很深的樹延後 SIGINT 處理：0.7
  - 竄改情境留下 tmpDir、exit 0：0.3
- **攻擊者前提**
  - 封存檔非常大或非常深，或
  - 套件被竄改，讓 import 永遠不完成（TB1 不防）
- **資料流**
  - 走訪期間，guard 已經接管 SIGINT，但 handler 要等同步程式跑完才會執行。
  - 很深的樹會丟 RangeError，會被接住並報成 CW-E16，這部分處理正確。
  - 竄改情境：如果 import 回傳一個永遠不 settle 的 promise，又沒有其他 handle，Node 會在 event loop 清空時結束。這時 `process.exitCode` 還沒設定，等於 exit 0，`.create-wxl-*` 暫存資料夾也會留在目標的上層資料夾。
- **影響**：老師按 Ctrl-C 沒有立刻反應；竄改情境會留下垃圾檔案，回報的結果也是錯的。
- **建議修法**：可以接受，記錄即可。若要處理竄改情境，可以在 bin 先把 `process.exitCode` 設成 1，成功再改回 0。

## C-10：S7 提示裡的 `current` 沒有經過 `jsonValue`

- **位置**：`create-wxl/src/messages.mjs:462`、`:613`
- **類別**：輸出跳脫不一致（D10 的慣例）。
- **嚴重度**：Info
- **信心**：0.9（不一致是確定的），可被利用 0
- **攻擊者前提**：無。
- **資料流**：`current` 來自旗標或答案，`argv.mjs:113` 與 `questions.mjs:163-166` 都把它限制在 LOCALES 之內。
- **影響**：目前安全。往後如果 `current` 改成來自未驗證的來源，例如讀 range.json，就會變成未跳脫輸出。
- **建議修法**：不動，或改用 `jsonValue`。後者會改變顯示，需要對應的規格與測試。

## C-11：CW-E16 的訊息被跳脫兩次，多行訊息會擠成一行

- **位置**：`create-wxl/src/messages.mjs:450-451`，搭配 `.vitepress/source-layout.ts:42-45` 和 `scripts/generate-redirects.ts:287`
- **類別**：可讀性問題，不是安全弱點。
- **嚴重度**：Info
- **信心**：0.9
- **攻擊者前提**：無。
- **資料流**：`SiteLayoutError` 已經用 `jsonStringifyEscaped` 加過引號；外層 `jsonValue` 再跳脫一次，結果出現 `\"`、`\\u…`，換行也變成字面上的 `\n`。
- **影響**：安全上反而保守，但老師很難讀懂 PL-E07～E09 的路徑清單。
- **建議修法**：交給規格決定，不屬於 security。

## C-12：錯誤訊息裡的絕對路徑指向已經刪掉的暫存資料夾

- **位置**：`create-wxl/src/run-shared.mjs:190`、`:200`。CW-E09 的 path，以及 Node ENOENT 訊息裡的 tmpDir 絕對路徑。
- **類別**：資訊揭露，可忽略。
- **嚴重度**：Info
- **信心**：0.9
- **攻擊者前提**：無。輸出只到老師自己的終端機。
- **影響**：訊息指向的路徑已被 `failWithCleanup` 刪除，可能讓人困惑。不涉及秘密。
- **建議修法**：不需要。

## C-13：單元測試的 `loadRedirects` 替身載入的是 repository 的 TS 原始碼，不是打包副本

- **位置**：`create-wxl/test/helpers/deps.mjs` 新增的 `loadRedirects: vi.fn(() => import('../../../scripts/generate-redirects.ts'))`
- **類別**：測試涵蓋面，不是產品弱點。屬上游排除類 #11。
- **嚴重度**：Info
- **信心**：0.8
- **攻擊者前提**：無。
- **影響**
  - 經過雜湊核對的打包副本，只有 bin.test.mjs 的 L2、L8、D11、D12 會實際載入。
  - 其他 create 路徑的案例證明的是 TS 原始碼的行為。
  - 副本是 type-strip 加改寫 import 名稱的產物，兩者若有差異，只有那四個 bin 案例抓得到。
- **其餘測試檢查過，沒有發現**
  - bin.test 的 `envFor` 只帶 PATH、HOME、LANG，HOME 換成 `makeQuietGitHome()`，XDG 沒傳，git 會讀暫存 HOME 底下的設定。
  - `buildGitEnv` 移除所有 `GIT_*`，並加上 `GIT_CONFIG_NOSYSTEM=1`。
  - `--import` 掛上的 fetch 替身只對 codeload 的指定 URL 回傳資料，其他 URL 一律丟錯，不會連網。
  - 暫存資料夾都由 `onTestFinished` 或 `finally` 用 rm 清除，rm 的對象都是 mkdtemp 建出來的資料夾。
  - run-git.test 另外建了 `XDG_CONFIG_HOME`。

---

## 檢查過、沒有發現的範圍

- **命令列 → range.json**
  - `--primary-locale` 兩種寫法（空白、`=`）都在 `argv.mjs:113` 對 LOCALES 精確比對；重複給、缺值都報 CW-E02。
  - `flags` 的 key 限定在 VALUE_FLAGS 內，沒有 prototype pollution。
  - `--no-setup` 同時給旗標時，由 `run.mjs:106-114` 擋下。
  - range.json 由 `JSON.stringify` 寫出（`pristine.mjs:101-105`），值只可能是 LOCALES 成員。
  - 升級路徑和 publish 都不帶 `primaryLocale`（`upgrade.mjs:485`、`:509`，`publish.mjs:415`）。
- **互動輸入**
  - `mapPrimaryLocaleAnswer` 只接受編號或 ASCII 大小寫不拘的代碼。
  - S7-INVALID 與 S6-PRIMARY-LOCALE 都經過 `jsonValue`。
  - engine 的 argv 不會帶到 primary-locale（`questions.mjs:111-116`，D4）。
- **`_redirects` 內容注入**
  - 規則的 slug 在 `numericRules` 一開始就用 `SLUG_GRAMMAR` 全面檢查（`generate-redirects.ts:328-329`）；號碼必須是 safe integer。
  - 非預設語系（en）不會產生舊網址區段。
  - 封存檔的文字無法在 `_redirects` 裡拼出新規則或外部目標。
- **寫入路徑**
  - 封存檔規則 1 拒絕 symlink、hardlink 和特殊檔案；規則 3 拒絕 `..`、`\`、控制字元和 `.git` 別名。
  - 解開用 `wx` 旗標；tmpDir 由 mkdtemp 建立，權限 0700。
  - 產生器另外以 D24 的 lstat 確認 `platform/public` 是資料夾、`_redirects` 是一般檔案。
  - 寫入目標固定是 `join(tmpDir,'platform','public','_redirects')`，不會越出 tmpDir（大小寫問題見 C-7）。
- **YAML 反序列化**
  - yaml 2.9.0 的 core schema 沒有會執行程式碼的 tag。
  - alias 有 `maxAliasCount` 上限，`toJS` 丟出的錯誤會被 `readChallengeNumber` 接住。
  - 自我參照造成 `JSON.stringify` 失敗時，也會被接成 CW-E16。
- **模組解析**
  - `pathToFileURL` 能正確處理含空白、`#`、`%` 的套件路徑，L2 測試有涵蓋。
  - 副本的相對 import 都留在 `dist/redirects/` 內；`yaml` 從套件自己的 node_modules 解析，和 `src/layout-move.mjs` 一樣。
  - 副本帶進來的 `primary-locale`、`locales`、`source-layout`、`layout-error` 都沒有頂層副作用；`execFileSync` 只在 `--staged` 與 index 讀取時才會用到，`redirectsFor` 不會走到。
- **訊號與清理**
  - 載入中、走訪後、寫入前都有 `guard.throwIfRaised()`。
  - 已收到的訊號優先於 CW-E16（`run-shared.mjs:189`）。
  - `failWithCleanup` 與外層 catch 的 rm 對象都只有這次 mkdtemp 建立的 tmpDir，不會重複刪，也沒有碰到目標資料夾。

## 沒有涵蓋的範圍

- 沒有執行任何程式或測試，也沒有在瀏覽器或終端機實測：
  - C-1 控制字元能否原樣進到 code frame
  - C-6 codeload 是否能用上游 URL 下載 fork network 的 commit
  - C-7 在 macOS 上的實際行為
- `create-wxl/src/publish.mjs`（`buildRedirectsCopies`、X7、X8、X10）不在這次 diff 裡，只為了理解副本怎麼產生而讀過。
- fork-init 引擎（第 11 步）、git 步驟、tar 解析（`archive.mjs`、`raw-tar.mjs`）、升級路徑都是沿用既有程式，沒有重新審。
- Windows 特有行為沒有審，例如大小寫不敏感的環境變數、路徑分隔字元、Windows 上的 pathToFileURL。
- README 與 GLOSSARY 屬於文件，上游排除類 #16，只確認過內容沒有安全相關的錯誤陳述。
- 沒有做跨票的串鏈分析，那是 epic 結案時的工作。

## 相關檔案（絕對路徑）

- `create-wxl/src/run-shared.mjs`
- `create-wxl/src/run.mjs`
- `create-wxl/bin/create-wxl.mjs`
- `create-wxl/src/text.mjs`
- `create-wxl/src/messages.mjs`
- `create-wxl/src/archive-rules.mjs`
- `scripts/generate-redirects.ts`
- `scripts/challenge-numbers.ts`
- `.vitepress/source-layout.ts`
- `create-wxl/node_modules/.pnpm/yaml@2.9.0/node_modules/yaml/dist/public-api.js`
- `create-wxl/node_modules/.pnpm/yaml@2.9.0/node_modules/yaml/dist/log.js`
- `.proj.specs/0011-choosing-the-primary-locale/traceability.md`（Trust boundaries 在第 376–392 行）

---

## T-0087 第 7 階段 security review 第二步：13 項候選的誤報檢查

**結論**：13 項都不算「這次 diff 引入或放大、且要在這張票修」的安全缺陷，也沒有 High 或 Medium。
- 屬實但已是 spec 或票檔寫明的殘留：C-1、C-3、C-4。
- 屬實但不是安全缺陷：C-5、C-7、C-9、C-11、C-13。
- 屬於既有契約範圍、不是這次新增：C-2。
- 誤報：C-6、C-8、C-10、C-12。
- 我另外找到三項，都是 Info（O-1 到 O-3）。

**範圍與方法**
- base eb715c33、HEAD f08c2c1，scope 照 `/private/tmp/claude-501/s/535147164009/scratchpad/sec/scope.txt`。我沒有自己跑 git，也沒有執行任何程式。
- product.diff 只動 `create-wxl/` 和文件，`scripts/` 與 `.vitepress/` 這次沒有變更。所以凡是位置落在這兩個資料夾的候選，程式碼本身都是既有的，這張票只是新增了呼叫端。
- 依 upstream-security-review.md 的 HARD EXCLUSIONS 與 PRECEDENTS 判斷。ADR-0005 不適用：這張票沒有碰挑戰。
- 你實測過的 C-1、C-2、C-7，我只用讀碼重新推導機制，結果和你的實測一致。

---

### C-1：yaml 警告未經跳脫就印到終端機
- **判定**：屬實，但是 spec 已寫明的殘留。
  - `traceability.md:381` 的 TB2 寫了「a YAML warning may reach the terminal unescaped, the residual recorded as CT-05」。
  - 票檔 `T-0087-…md:232` 的 Limits 也列了這一條。
- **機制（讀碼確認）**
  - `scripts/challenge-numbers.ts:54` 呼叫 `parseYaml` 時沒有給選項。
  - `yaml/dist/public-api.js:71` 在檢查 errors 之前就先對每個 warning 呼叫 `log.warn`。
  - `log.js:11-12` 經 `process.emitWarning` 送出，完全不經過 `jsonValue`。
  - 呼叫端是 `create-wxl/src/run-shared.mjs:187`。
  - 我另外查過：產生器在 `redirectsFor` 路徑上沒有其他 console 輸出，`generate-redirects.ts` 的 console 呼叫只在第 660 行以後的 CLI 區段。所以這是唯一一條繞過跳脫的路。
- **攻擊者前提：實務上不成立**
  - 封存檔第 2 條規則要求 pax comment 等於要求的 commit（`archive-rules.mjs:139`）。所以要拿到非上游的 YAML，必須設定 `CREATE_WXL_COMMIT`（PRECEDENT 3：環境變數可信；0005 B 列也標為只供測試），或者上游本身被入侵。
  - 上游被入侵時，老師接著 `pnpm install`／`pnpm build` 就會執行封存檔裡的程式，能力遠大於終端機跳脫序列。
  - 老師之後在新靶場跑 `pnpm build` 時，會以同一份 `challenge.yaml` 重新產生 `_redirects`（`generate-redirects.ts:203` 的說明），同樣的警告本來就會出現。這張票只是讓它提早一步。
- **類別**：上游排除類 #12（log spoofing）。
- **嚴重度與信心**：Low。機制屬實 0.95；在可信前提下可被利用 0.2。
- **要不要在這張票修**：不要。正確的修法位置在共用檔 `scripts/`，超出這張票的範圍。
- **最小修法（給 CT-05 的後續票）**
  - 在 `scripts/challenge-numbers.ts:54` 和 `:74` 改成 `parseYaml(src, { logLevel: 'error' })`：照樣丟出 error，只是不再印 warning。專案本身已有同樣的寫法：`scripts/fork-init.ts:758` 對封存檔裡的工作流程就是這樣解析的（見 O-1）。
  - 不建議用 CT-05 原文提到的 `'silent'`：它會把 errors 清空，回傳部分解析的結果，行為會變。
  - 改了之後副本的雜湊會跟著變，要重新發布，也會影響網站端的工具，所以要併 CT-05 一起決定。
  - 不建議在 create-wxl 裡攔截 `process` 的 `warning` 事件：那會改到整個行程的狀態。

### C-2：`jsonValue`／`jsonStringifyEscaped` 不跳脫雙向控制字元與格式字元
- **判定**：屬實，但不是這次引入，而是既有契約的範圍。
  - D10 的定義只涵蓋 C0、DEL、C1 與孤立 surrogate（`create-wxl/src/text.mjs:1-2`、`:10-12`），兩個函式都照這個定義實作。
  - 同一類輸出早就存在。例如升級報告的 R2 行把封存檔衍生的路徑經 `jsonValue` 印出（`create-wxl/src/upgrade-report.mjs:169`），U+202E 一樣原樣保留。
  - 這張票只多了一個 sink：CW-E16（`messages.mjs:450-451`、`:603`）。
- **補充**：`JSON.stringify` 本來就不跳脫 U+2028／U+2029，所以 `challenge-numbers.ts:118` 的 number 值也會原樣帶著它們。
- **攻擊者前提**：同 C-1，不成立。
- **影響**
  - 最多只能讓一行錯誤訊息的顯示順序被打亂，而且這時 run 已經 exit 1、什麼都沒寫。
  - 不能注入終端機控制序列：C0、C1 都已跳脫。
- **嚴重度與信心**：Info 到 Low，信心 0.9（屬實）。
- **要不要在這張票修**：不要。要改的話必須改 D10（spec），並同步改 `create-wxl/src/text.mjs` 和共用的 `.vitepress/layout-error.ts`（D140 要求兩者等價），還會影響所有既有的 CW／UP 訊息與它們的測試。

### C-3：雜湊核對與載入之間的時間差（TOCTOU），以及兩邊路徑各自推導
- **判定**：屬實，但是 spec 已寫明的殘留。
  - TB1（`traceability.md:380`）寫了「someone who can change the package's files after the check … the record detects corruption, not a malicious publisher」。
  - 票檔 `:230` 也明列了這一條。
- **理由**
  - 能在核對之後改套件檔案的人，也能直接改沒有雜湊的 `src/run.mjs`、`bin/create-wxl.mjs`，所以時間差不會多給他任何能力。
  - 兩邊路徑今天都等於 `packageRoot` 底下的 `dist/redirects/scripts/generate-redirects.mjs`：載入端是 `bin/create-wxl.mjs:104`、`:107-108`；核對端是 `run.mjs:19`、`:48`。
  - 路徑沒有綁在一起是維護性問題，不是安全問題。
- **類別**：排除類 #8（理論性的 race）。
- **嚴重度與信心**：Info。時間差存在 0.9；能被利用 0.1。
- **要不要在這張票修**：不要。若要把路徑綁在一起，就得改 `loadRedirects` 這個 seam 的簽名（0005-S1），要動 spec。

### C-4：完整性檢查只看 source.json 列出的檔案
- **判定**：屬實，但是 spec 已寫明的殘留，使用者也已經決定了。
  - TB1 涵蓋這一條。
  - 票檔 `:389-401` 的「威脅模型」已實測過這個情境，並列出選項 A（不改）。
- **補充**
  - 發布端已經保證紀錄涵蓋整張模組圖：`publish.mjs:145-180` 會沿著 import 走完，`:184-196` 的 X8 要求紀錄、`dist/redirects/` 與產物完全一致。
  - `yaml` 不在雜湊範圍內，這和 `layout-move.mjs:7` 的既有作法相同。
- **嚴重度與信心**：Info，信心 0.9。
- **要不要在這張票修**：不要。

### C-5：載入或產生器的任何失敗一律報 CW-E16
- **判定**：屬實，但不是安全缺陷，而且是 spec 規定的行為。
  - `traceability.md:430` 的 L8 寫了「The failing import: CW-E16, as L4」。
  - 票檔 Readings 1（`:214`）也這樣寫。
- **影響**：只影響錯誤分類，沒有安全面的影響。
- **嚴重度與信心**：Info，信心 0.9。
- **要不要在這張票修**：不要。這是 spec 層面的選擇。

### C-6：選 zh-TW 時沿用封存檔的 `_redirects`，不驗證內容
- **判定**：誤報。
- **理由**
  - 行為不是這次引入的。D12 的這條路徑和這張票之前完全相同（`run.mjs:492-495` 只在非預設語系時才多做事）。
  - 攻擊者前提靠 `CREATE_WXL_COMMIT`，屬 PRECEDENT 3。另外 open redirect 屬 PRECEDENT 5。
  - 能控制封存檔的人本來就控制整個網站的程式碼，`_redirects` 不是額外的邊界。
  - 上游發布版的 `_redirects` 已由 X7 核對：它必須等於產生器對預設語系的輸出（`publish.mjs:202-211`）。
- **嚴重度與信心**：不成立。誤報的信心 0.85。
- **要不要在這張票修**：不要。

### C-7：大小寫不敏感的檔案系統上，寫進 `_Redirects`
- **判定**：屬實（你已實測），但不是安全缺陷。
- **機制**
  - `generate-redirects.ts:398` 的 `lstat('…/_redirects')` 在 APFS 上會命中 `_Redirects`，`isFile()` 為真。
  - 接著 `run-shared.mjs:197` 的 `writeFile` 以 O_TRUNC 打開既有的項目，檔名不變。
  - 封存檔第 4 條規則（`archive-rules.mjs:109-111`）擋住 `_redirects` 和 `_Redirects` 同時存在，所以上游封存檔（本來就有 `_redirects`）不可能觸發。
  - 因此只有用 `CREATE_WXL_COMMIT` 指向一個缺少 `_redirects` 的 commit 才會發生。
- **影響**
  - 沒有越界寫入：寫入仍在 0700 的 tmpDir 內，而且第 1 條規則已排除連結。
  - 結果只是短連結在大小寫敏感的主機上失效。
  - 選預設 zh-TW 時，同一份封存檔的 `_Redirects` 本來就會原樣 commit，所以 en 路徑並沒有更糟。
- **嚴重度與信心**：Info（完整性與可用性），信心 0.9。
- **要不要在這張票修**：不要。若要擋，可以在 create-wxl 寫檔前用 `readdir` 確認確實有完全同名的 `_redirects`；但這是新的拒絕條件，要先在 spec 加一列。

### C-8：`isDirectRun` 以 `argv[1]` 的尾碼判斷
- **判定**：誤報。
- **理由**
  - 程式在 `generate-redirects.ts:656-659`，這次沒有改。
  - create-wxl 的 `argv[1]` 是 bin（`create-wxl.mjs` 或 `.bin/create-wxl`），不會符合條件。
  - 副本本身叫 `generate-redirects.mjs`，`'…generate-redirects.mjs'.endsWith('generate-redirects.js')` 為 false，所以就算直接執行副本也不會觸發。
  - 唯一能觸發的方式是控制 argv（PRECEDENT 3）。
- **嚴重度與信心**：不成立。誤報的信心 0.9。
- **要不要在這張票修**：不要。

### C-9：同步走訪延後訊號處理，以及竄改後 import 永遠不完成
- **判定**：屬實，但不是安全缺陷。
  - 訊號延後屬 DoS 類，排除類 #1／#4。
  - 票檔 `:229` 已說明 `redirectsFor` 是同步函式，期間收到的訊號要到 `step-9-redirects` 才會處理。
  - 「import 永遠不完成，結果 exit 0」要先竄改套件（TB1）。bin 在 `:87` 載入引擎也是同樣的型態，屬既有。
- **嚴重度與信心**：Info，信心 0.6。
- **要不要在這張票修**：不要。

### C-10：S7 的 `current` 沒有經過 `jsonValue`
- **判定**：誤報。
- **理由**
  - spec 規定 `<cur>` 是原值（`traceability.md:220`、`:224`）。
  - 這個值永遠是 LOCALES 的成員：旗標在 `argv.mjs:146` 驗證，答案經 `questions.mjs:313-316` 對應，預設值來自 `questions.mjs:377`。
- **嚴重度與信心**：不成立。誤報的信心 0.95。

### C-11：CW-E16 訊息被跳脫兩次
- **判定**：屬實，但不是安全缺陷。
  - spec 規定格式就是 `<jsonValue(message)>`（`traceability.md:227`）。
  - 安全上反而保守。
- **嚴重度與信心**：Info，信心 0.9。
- **要不要在這張票修**：不要。可讀性問題交給 spec 決定。

### C-12：錯誤訊息指向已刪除的暫存資料夾
- **判定**：誤報（不是安全問題）。
- **理由**：路徑只印到老師自己的終端機，不涉及秘密（PRECEDENT 11），而且和既有 P1–P4 的 CW-E09 行為一致。
- **嚴重度與信心**：不成立，信心 0.95。

### C-13：單元測試的替身載入 TS 原始碼，不是打包副本
- **判定**：屬實，但只是測試涵蓋面的觀察，屬排除類 #11（只有測試的檔案）。
- **補充**：bin.test 的 L2 等四個案例會實際載入經雜湊核對的副本。
- **嚴重度與信心**：Info，信心 0.8。
- **要不要在這張票修**：不要。

---

### 候選沒提到、我另外找到的

**O-1（Info，C-1 的佐證）：同一條建立路徑上，兩種 YAML 讀法並存**
- 引擎 `scripts/fork-init.ts:758` 解析封存檔裡的工作流程時用 `parseYaml(contentLf, { logLevel: 'error' })`，不會印出 warning。
- 產生器 `scripts/challenge-numbers.ts:54` 用預設值，會印。
- 這兩個都在 create 路徑上執行，等於同一條路有兩種作法。這是 C-1 修法的現成先例。
- 不在這張票修，因為位置在 `scripts/`。

**O-2（Info，誤報等級）：`redirectsFiles` 的 key 沒有驗證**
- `run.mjs:47-48` 直接把 source.json 的 key 拿去 `join` 成路徑並讀檔雜湊。若 key 是 `../../…`，會讀到 `dist/redirects/` 外面的檔案，例如 `/dev/zero` 會讓核對卡住。
- 但 source.json 是套件自己的檔案，屬 TB1 可信範圍，而且只讀不寫，也不會印出內容。最多算 DoS（排除類 #1）。
- 不修。

**O-3（Info）：C-2 的既有 sink 不只 CW-E16**
- `upgrade-report.mjs:169`（R2）、`messages.mjs:273-274`（UP-E14）、`:424`／`:579`（CW-E08 的 path）都會把封存檔衍生的路徑經 `jsonValue` 印出，雙向控制字元一樣原樣保留。
- `archive-rules.mjs:59` 的 `HFS_IGNORABLE_RE` 雖然認得這些字元，但只用來比對 `.git` 別名。
- 如果要處理 C-2，應該一次涵蓋全部 sink，不是只改 CW-E16。

### 檢查過、確認沒有問題的
- 已收到的訊號優先於 CW-E16（`run-shared.mjs:189`）；訊號造成的中止，由 `run.mjs:200` 的 catch 刪除 tmpDir。
- 寫檔失敗時，不是檔案系統錯誤的就重新丟出，交給 CW-E14（`run-shared.mjs:199`）。
- 寫入路徑固定在 tmpDir 內，而且封存檔第 1 條規則保證沒有連結。D24 的 lstat 和 writeFile 之間雖有時間差，但 tmpDir 是 0700，只有同一位使用者的行程能介入，屬 TB1。
- 寫進 `range.json` 的 `primaryLocale` 只可能是 LOCALES 的成員（`pristine.mjs:271` 由 `JSON.stringify` 寫出）。
- 產生器的錯誤訊息裡，slug 一律先經 `slugFaults` 的文法檢查（`generate-redirects.ts:328-329`）才會出現在其他訊息，所以 `challenge-numbers.ts:119` 和 `generate-redirects.ts:339` 的未跳脫 slug 拿不到攻擊者控制的字元。
- 非預設語系只有 en，不會走到舊網址區段（`primaryPagePaths`）。

### 需要改 spec 或共用檔案的項目
- **C-1**：改 `scripts/challenge-numbers.ts`，併入 CT-05 的後續票。
- **C-2**：改 D10 的 spec，並同步改 `create-wxl/src/text.mjs` 和 `.vitepress/layout-error.ts`。
- **C-3**：只有在要把路徑綁在一起時才需要，要改 0005-S1 的 seam。
- **C-7**：只有在要擋大小寫變體時才需要，要在 spec 新增一列。

### 相關檔案（絕對路徑）
- create-wxl/src/run-shared.mjs
- create-wxl/src/run.mjs
- create-wxl/bin/create-wxl.mjs
- create-wxl/src/text.mjs
- create-wxl/src/archive-rules.mjs
- create-wxl/src/publish.mjs
- scripts/challenge-numbers.ts
- scripts/generate-redirects.ts
- scripts/fork-init.ts
- .proj.specs/0011-choosing-the-primary-locale/traceability.md
- .proj.tickets/0011-choosing-the-primary-locale/T-0087-create-wxl-asks-the-primary-locale.md
- create-wxl/node_modules/.pnpm/yaml@2.9.0/node_modules/yaml/dist/public-api.js
