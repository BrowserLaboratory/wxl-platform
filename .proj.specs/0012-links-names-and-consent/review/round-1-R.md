# 第 3 階段對抗式審查，第 1 輪，第 4 軸：紅隊（R）

審查對象：`spec.en.md` blob 5306f765…、`traceability.md` blob a8d206c6…，在 HEAD 65c2a20 的 worktree 上讀（程式碼等同 `main` c342057）。兩份檔案都從頭讀到尾。程式碼的部分，我讀了下列各條決策與矩陣列所指的檔案：`scripts/pre-commit.sh`、`scripts/fork-init.ts`（寫入、B 模式的走訪、CLI 輸出）、`scripts/create-challenge.ts`、`scripts/create-translation.ts`、`scripts/challenge-validate.ts`、`scripts/challenge-analyze.ts`、`scripts/challenge-utils.ts`、`scripts/generate-redirects.ts`、`.vitepress/source-layout.ts`、`.vitepress/pageList.ts`、`.vitepress/layout-error.ts`、`create-wxl/src/text.mjs`、`git-runner.mjs`、`git-steps.mjs`、`.gitignore`、`.github/workflows/quality-gates.yml`、`review/measure-server-start.md`、`committee/decision.md`。我沒有執行任何指令。底下凡是寫「推論」的地方，都沒有實測。

---

### R-1　B 模式的 FL1 宣稱「連結指向的東西沒有改」，但連結指向範圍內的檔案時，那個檔案會被走訪直接改寫
- **位置**：traceability.md:176（FL1）、:412（L17）、:51（D9）；spec.en.md:71-72、:108（AC-8）；程式碼 `scripts/fork-init.ts:1500-1518`、`:1956-1975`
- **違反**：L17 預期「the targets' bytes unchanged」；FL1 的字句「what they point to was not changed」
- **證據（直接讀到）**：`walkTextFiles` 用 `Dirent.isFile()` / `isDirectory()` 判斷，所以連結本身會被跳過。但連結的目標如果在範圍內（例如 `docs/a.md -> ../README.md`，或連到範圍內的資料夾），目標本身就是走訪的一員，會以 `transformText` + `applyEdit` 原地改寫。L5 對固定路徑明確列了「to one inside」；L17 寫的是「to files and to folders, dangling too」，沒有排除範圍內的目標。
- **影響**：FL1 會對老師說錯話：明明改了，卻說沒改。照 L17 寫的測試，只要用範圍內的目標就會失敗；實作者因此可能只拿範圍外的目標來測，讓錯誤的句子照樣出貨。
- **信心**：高　**等級**：P1
- **建議**：FL1 與 L17 改成只對「範圍外的目標」保證沒改；或者只列出指向範圍外、或懸空的連結；或把句子改成「the links themselves were not followed」。

### R-2　L26（hook 自己的 stash 把連結帶回來）在 HK2 中止時，會遺失工作目錄裡 `_redirects` 原本的位元組
- **位置**：traceability.md:197（HK2）、:421（L26）、:54（D11）；spec.en.md:73-74、:109（AC-10）；程式碼 `scripts/pre-commit.sh:382-384`、`:422`、`:457-461`、`:561-563`
- **違反**：0007 D3（pre-commit.sh:58-61 的註解寫著：每個出口上，工作目錄的 `_redirects` 都保有原本的位元組）；L26 預期「the unstaged files are put back」
- **證據**：`_redirects` 刻意不進 hook 的 stash（`REST` 排除了它），它原本的位元組只存在 `$WORK/saved`。而 finish 只在 `WROTE=true && STAGED=false` 時才把它放回去（:382-384），最後還會 `rm -rf "$WORK"`（:422）。
- **推論**：L26 的狀態是 index 裡 `platform/public` 是連結、工作目錄裡是資料夾。`git stash push --keep-index` 把工作目錄還原成 index 時，必須拿連結取代資料夾；git 強制 checkout 時會移除整個子樹，裡面不在 stash 中的 `_redirects` 也會一起被刪。HK2 在寫入之前就停下，所以 `WROTE=false`，saved copy 不會放回，接著被刪掉。
- **影響**：老師手改過、還沒 stage 的 `_redirects` 會消失。
- **信心**：中（取決於 git 移除子樹的實際行為，未實測）　**等級**：P1
- **建議**：只要 `WT_EXISTED=true`，不論有沒有寫入，HK2 這個出口都要把 saved copy 放回（放回前照 D11 檢查一次）；或在 HK2 印出 saved copy 的位置。L26 補一個斷言：工作目錄 `_redirects` 的位元組不變。

### R-3　finish 刪除 `_redirects` 的分支（`rm -f`）和寫入前的 `mkdir -p`，都不在 D11 列的三處檢查之內
- **位置**：traceability.md:54（D11）、:198（HK3）；程式碼 `scripts/pre-commit.sh:383`（`rm -f "$REDIRECTS"`）、`:606`（`mkdir -p platform/public`）
- **違反**：TB1 宣稱 hook「no longer read or write through a link at a path they use」
- **證據**：D11 只列了「before it puts the saved copy back」。但 `WT_EXISTED=false` 時，finish 走的是 `rm -f`，這條路沒有 saved copy。L27 測的正是「寫入後目標變成連結」這個順序，可是只涵蓋 cp 分支；`platform/public` 在這時變成連結的話，`rm -f` 會刪掉範圍外的 `_redirects`。另外，第二處檢查如果被放在 `mkdir -p` 之後，`platform` 是連結時，資料夾已經建在範圍外了。
- **影響**：會在範圍外刪檔，或建立資料夾。
- **信心**：中　**等級**：P2（需要「檢查後才換成連結」的順序；但 L27 已經把這個順序列為要測的案例）
- **建議**：D11 的第三處寫成「放回或移除之前」；第二處明寫「在 `mkdir -p` 之前」。

### R-4　HK3 承諾「kept at <file>」，但 finish 結尾會無條件 `rm -rf "$WORK"`；改成保留整個 WORK 又會留下其他副本
- **位置**：traceability.md:198（HK3）、:422（L27）、:290（X21）；程式碼 `scripts/pre-commit.sh:422`、`:530-536`
- **證據**：saved copy 在 `$WORK/saved`。如果實作直接保留 `$WORK`，`$WORK/raw/` 裡老師所有未 stage 檔案的副本也會一起無限期留在 TMPDIR。
- **影響**：照字面實作，HK3 會指向一個已經被刪掉的檔案；反過來的實作則會留下多餘的副本。
- **信心**：高（衝突本身）、中（影響）　**等級**：P2
- **建議**：明寫把 saved copy 搬到 `$WORK` 以外，用一個獨立的 `mktemp` 檔案。

### R-5　hook 判斷六種狀態要靠 Node，但 Node 不能執行時，HK1～HK3 怎麼處理沒有寫
- **位置**：traceability.md:196-198、:87（R10）、:290（X21）
- **證據**：FA0 的狀態要印出 errno 代碼（`could not be read (<code>)`、`could not be checked (<code>)`），bash 的 `[ -L ]`、`[ -e ]` 拿不到，實作幾乎一定會叫 Node。R10 只規定了 HK4（印路徑）在 Node 不能執行時的退路。第三處檢查位在 EXIT trap 裡。
- **影響**：實作如果在 Node 失敗時退回「當作 absent / readable」（fail open），就會照樣寫穿連結。
- **信心**：中　**等級**：P2
- **建議**：明寫狀態檢查失敗一律當作 `unknown`（fail closed）：拒絕，或保留 saved copy。

### R-6　「Asking git」的 a 列自己往上找 `.git`，和 git 自己找 repository 的方式不一致，會在不該拒絕時拒絕
- **位置**：traceability.md:129-137；N20～N23（:369-372）；spec.en.md:65-66；程式碼 `scripts/fork-init.ts` 無關。比對的對象是委員會 D8（decision.md:51）
- **違反**：D8(a)「靶場不在任何 git 工作目錄 → 略過、照常建立」
- **證據**：a 列沿「the root or a folder above it」找 `.git`，沒有說走的是邏輯路徑還是實體路徑。git 自己的探索走實體路徑（getcwd），會在檔案系統邊界停下（`GIT_DISCOVERY_ACROSS_FILESYSTEM`），也會受 `GIT_CEILING_DIRECTORIES` 限制，並檢查 `safe.directory`。具體會分歧的情況：
  - (1) `~/work/range` 是連結到 `/Volumes/x/range`，而 `~/.git` 存在（dotfiles repo）：a 列說要問 git，git 回答「not a git repository」，以 128 結束 → f → GI2，老師無法建立題目。
  - (2) 上層 `.git` 的擁有者是別的使用者（例如教室電腦上共用目錄的 repo）：128（dubious ownership）→ 拒絕。可是這個靶場根本不屬於那個 repo。
  - (3) 反向：邏輯路徑上找不到 `.git`、實體路徑上有 → `not checked`，被忽略的檔案就這樣建立，只多印一行 GI3。
  - (4) 任何一種「`.git` 項目」都算（包括懸空連結、FIFO）：別人準備好的資料夾放一個 `.git` 就能讓 `create:*` 永遠拒絕。
- **影響**：老師會被擋在 D8 本來要放行的情境；給的訊息（GI2）也不是真正的原因。
- **信心**：中高　**等級**：P1
- **建議**：判斷改問 git 本身（`git rev-parse --is-inside-work-tree`，或 check-ignore 128 的時候看 stderr 是不是「not a git repository」），把「不在工作目錄」歸到 b；或至少明寫走的是實體路徑，並把 git 的邊界規則納入。N 列補上上述幾種狀態。

### R-7　新增的 git 呼叫會讓原本不碰 git 的指令開始照 repository 設定執行；在 Windows 上還會先從 cwd 找 git
- **位置**：traceability.md:328（TB5）、:96（S1）、:136（「The environment is passed on」）；spec.en.md:134；程式碼對照 `create-wxl/src/git-runner.mjs:1-7, 36-66`、`git-steps.mjs:84-86`
- **證據（直接讀到）**：在這之前，`create:challenge`、`create:translation`、`challenge:validate`、L1 都不啟動 git；`generate-redirects.ts:514` 只在 `--staged` 時才叫 git。create-wxl 早就為此另寫了一套強化過的執行方式：git 只從絕對 PATH 找、排除目標目錄、不合併環境變數、`init --template=`、`-c core.excludesFile=`。spec 的 S1 只寫「`deps` gains `git`」，沒有規定 git 從哪裡解析。
- **推論**：
  - (1) 別人準備好的資料夾（使用者故事 4 正好是這個情境）可以在 `.git/config` 設 `core.fsmonitor`，git 讀 index 時就會執行它。
  - (2) Windows 上 Node（libuv）`spawn('git')` 會先找 cwd 的 `git.exe` 或 `git.com`；cwd 正是範圍根目錄。一個 PR 只要在根目錄加一個 `git.exe`，不必改 `scripts/`，就繞過了 TB1「someone who can also edit scripts/」這條界線。
- **影響**：TB5 說「the same as any other git command there」，可是這些指令過去根本不是 git 指令；spec 也沒有把這點列成刻意的後果。
- **信心**：中（(1) 屬 git 的已知行為、(2) 屬 libuv 的已知行為，兩者都未實測）　**等級**：P2
- **建議**：沿用 create-wxl 解析 git 路徑的方式（排除範圍內的目錄）；呼叫時加 `-c core.fsmonitor=false`（不影響全域的 ignore）；TB5 明寫這是新增的面。

### R-8　被轉述的文字保留換行，但 R9 宣稱「名稱加不出新的一行」並不成立：轉述內容本身就含檔案內容
- **位置**：traceability.md:37（relayed text）、:86（R9）、:275（X6）、:279（X10）、:281（X12）；spec.en.md:84
- **證據**：YAML 的錯誤 code frame 會原樣引出宣告檔的一到兩行；Pyodide 或 Python 的 traceback 會引出 app 原始碼的行；Playwright 的錯誤 code frame 會引出 `tests/challenges/<slug>.spec.ts` 的行。這些行全都是 PR 作者可以控制的整行文字，可以寫成 `  ✓ name: …`、`  All checks passed.`、`[pre-commit] ✓ <slug>` 的樣子。
- **影響**：攻擊者無法藏起警告，卻能偽造看起來像工具輸出的行。TB2 宣稱處理的是「hide a warning」，這種偽造不在範圍內，spec 也沒有提。
- **信心**：中　**等級**：P2
- **建議**：轉述的每一行都加固定的縮排或前綴（例如 `  | `）；或至少把 R9 的理由改正，並寫進 TB2 的「不保護」。

### R-9　名稱是保留字（或有其他名稱錯誤）時，N5 讓其他檢查照跑，會讀穿版面檢查看不到的連結
- **位置**：traceability.md:354（N5）、:45（D2）；程式碼 `.vitepress/source-layout.ts:12-19, 83-91`、`scripts/challenge-validate.ts:336-340, 356-381`
- **證據（直接讀到）**：版面檢查的走訪會排除名稱是 `dist`、`node_modules`、以點開頭的路徑段，所以這些位置上的連結不會報成 PL-E07。`discoverChallenges` 從說明頁樹也會收 slug。我推論以下情境會發生：`platform/zh-TW/challenge/dist/` 是真的資料夾（帶 `index.md`），而 `platform/challenge/dist` 是連到範圍外的連結；這時 validate 的其他檢查會用 `existsSync` / `readFileSync` 穿過連結，讀出範圍外的宣告、說明頁與 `src/`，把裡面的值印出來，還會對連結後面的路徑問 git（128 → `failed`）。
- **影響**：違反使用者故事 4「never read … a file outside my range」。N2 只替 `create:translation` 補了這個洞。
- **信心**：中　**等級**：P2
- **建議**：名稱是保留字時，validate 只回報 `name` 檢查，不再讀這個 slug 的其他檔案；或者讓版面檢查在排除的名稱上仍然用 lstat 檢查連結。

### R-10　GI4 會點名連結的資料夾，但 `src/` 下連結的檔案照樣通過，而 keygen 會把連結目標的內容打包進去
- **位置**：traceability.md:50（D7）、:168（GI4）、:387（N38）；程式碼 `scripts/challenge-utils.ts:77`（`statSync`，會跟著連結）
- **證據**：問 git 的是連結本身的路徑，git 可能回答 `clear`；keygen 打包的卻是目標的位元組。commit 進去的只有連結的文字，CI 的 clone 裡目標不存在或內容不同，於是本機與網站上的內容不一樣。這正是本 epic 要消滅的那一類問題（spec.en.md:13-14）。連結指向範圍外時，也等於把範圍外的檔案打包進本機的 `runtime.wasm`。
- **信心**：中　**等級**：P2
- **建議**：GI4「a linked folder」那句擴大成「a linked file or folder」；N38 補一個連結檔案的案例。

### R-11　GI1 的處理建議預設那條規則跟名稱有關；N16、N21 的情境下，照著做也沒用
- **位置**：traceability.md:165（GI1）、:365（N16）、:370（N21）
- **證據**：全域規則（例如 `*.txt` 會擋掉 `flag.txt`），或範圍位在別的 repository 被忽略的資料夾裡（例如外層 repo 的 `tmp/`）時，「Choose another name」都解決不了問題。
- **信心**：高　**等級**：P2
- **建議**：只有在被擋的路徑包含 slug 那一段、而規則是針對那一段時，才建議改名；其餘情況只給「change the rule」，並點出規則出自哪個檔案。

### R-12　B 模式的走訪排在第一次寫入（package.json）之後，所以走訪中讀檔失敗會留下做了一半的 rebrand
- **位置**：traceability.md:302（0004 T2 對走訪到的檔案維持不變）、:53（D10）；程式碼 `scripts/fork-init.ts:1494`（先寫 manifest）、`:1500`（再走訪；`walkTextFiles` 的 `readFileSync` 沒有攔錯）
- **證據**：範圍內任何一個讀不到的一般檔案，都會在 package.json 寫完之後丟出未攔截的錯誤。這個 epic 本來就要為 FL1 改動走訪。
- **影響**：spec 明說保留這個行為，所以算是刻意的；但老師拿到的不是「拒絕＝什麼都沒寫」，而是寫了一半，外加一段 stack。
- **信心**：高（行為）、低（是否算問題）　**等級**：P2
- **建議**：既然 FL1 已經要改走訪，可以順便把走訪與讀檔移到 manifest 寫入之前（不會增加新的保證面），或者把現狀寫進「不保護」。

### R-13　Node 自己印出的未攔截例外會繞過跳脫，但出口清單只在少數指令列了它
- **位置**：traceability.md:264-290（Exits，只有 X10、X13、X14、X18 提到 stack 或 uncaught）；spec.en.md:114（AC-15）
- **證據**：fs 錯誤的訊息會內嵌原始路徑（例如 `EACCES: … scandir '/…/<ESC…>'`）；Node 的預設處理器與 `console.error(err)` 都不會跳脫。X1～X9、X15、X16 沒有把「未攔截例外」列為出口，所以 E8 的測試不會涵蓋。
- **信心**：低中（要找到真的走得到的未攔截路徑；權限位元無法透過 git 傳遞，比較可能出現在複製來的資料夾）　**等級**：P2
- **建議**：每個 CLI 的入口裝一個 `uncaughtException` 處理器，以轉述形式印出；或在 Exits 補一列。

### R-14　轉述的子程序輸出一旦帶 ANSI 色碼（例如 `FORCE_COLOR=1`），會變成滿版的 `\u001b[31m`
- **位置**：traceability.md:271（X2）、:279（X10）、:471（E9）
- **證據**：E9 只保證「不含集合字元的輸出」不變；子程序輸出含 ESC 時，按規則就會被逐字跳脫。這是規則推下來的必然結果，但 spec 沒有提，也沒有評估可讀性。
- **信心**：中　**等級**：P2
- **建議**：轉述前，把子程序環境的 `FORCE_COLOR` / `NO_COLOR` 設成無色，或在 spec 記錄這是刻意的後果。

### R-15　保留名稱的「單一來源」（N11）沒有涵蓋 create-wxl 那份 `classifySourcePath` 的字面副本
- **位置**：traceability.md:360（N11）、:45（D2）；程式碼 `.vitepress/source-layout.ts:17, 32-33`（註解寫著 create-wxl 有字面副本 `isLegacyPage`，U136）
- **影響**：常數將來加入新名稱時，create-wxl 搬移版面的分類會和站點不同。N11 斷言「a name added to it is refused and skipped by all three」，但第四份副本不在測試範圍內。
- **信心**：中　**等級**：P2
- **建議**：N11 把 create-wxl 的副本也列進去，或明寫 U136 的相等測試要涵蓋這個常數。

### R-16　區旗 emoji（tag sequence）會被跳脫，但 spec 只檢查 ZWJ 連接的 emoji
- **位置**：traceability.md:464-465（E2、E3）、:526（Stage 8 F5）；committee decision.md:83（「D5 的 emoji 影響…待實測」）
- **證據**：英格蘭、蘇格蘭、威爾斯的旗子由 U+1F3F4 加上 U+E0067… 等 tag 字元（Cf）組成，按 D17 會印成 `🏴\udb40\udc67…`。E3 只說「a joined emoji unchanged」，第 8 階段也只拿 ZWJ emoji 進標題測。
- **影響**：屬於委員會決議範圍內的後果，但委員會標成「待實測」，spec 沒有把它明寫成刻意的結果。
- **信心**：高　**等級**：P2
- **建議**：E3 或 E2 加一列區旗 emoji，明寫預期是跳脫。

### R-17　`--json` 的 reason 如果先轉成 plain form 再序列化，讀回來會是字面的 `\u001b`，而不是原值
- **位置**：traceability.md:217（Schemas：「reading it back gives the values unescaped」）、:280（X11）、:474（E12）
- **證據**：D18 要求「每個外來值在印出的地方跳脫」。reason 是在 L1、L2 的 runner 組出來的，`formatHuman` 與 `formatJson` 共用同一份字串；如果跳脫放在 runner 裡，JSON 讀回來就不是原值。
- **信心**：中　**等級**：P2
- **建議**：明寫 runner 保留原值，跳脫只在 `formatHuman` 與 `formatJson`（JSON 層）各做一次。

---

### 查過、判定屬刻意的後果（不另列 finding）
- hook 放寬「含 `localhost` 也能 commit」：spec.en.md:163，traceability.md:309 明寫。
- 新 slug 名稱錯誤時，`create:translation` 讀穿連結的問題：版面檢查（PL-E07）加 N2 已涵蓋。`writeRedirects` 對 `platform/public`、`_redirects` 是連結的拒絕已存在（generate-redirects.ts:394-402），`platform` 是連結則由 PL-E07 擋下。
- 暫存路徑上可讀的殘留檔會被刪（R3）、hard link 不受保護、檢查與使用之間換上的連結不受保護：都列在 TB1 的「不保護」。
- plain form 不跳脫 `\`，所以字面 `\u202e` 與真正的 U+202E 印出來一樣（CQ5 的決議）；U+200C、U+200D 可以做出看起來一樣的名稱（TB2 的「look-alike」已列）。
- `challenge:analyze` 遇到 finding 仍以 0 結束（CQ9 待決）：repository 裡沒有其他指令、CI 或 skill 依賴它的結束碼（README 與 CONTRIBUTE 只把它當資訊工具）。
- Server start 的 regex：`(?:[^#;]*;)*` 以 `;` 分隔，沒有 ReDoS 的疑慮；漏判與誤判已列在 known limits 與 V4、V20。
- 改名 `dist` 對學習者的本機資料：`dist` 的頁面從來沒建出來過（404），不會有學習者進度可遺失。
- wxl-fork-init 在 A 模式把資料夾名稱帶進指令：現有 SKILL.md:65 已先用 slug 文法過濾；`dist` 會被 NM2 拒絕。
- 在 hook 裡，validation 問 git 會讀 hook 的 index；已 stage 的檔案永遠不會被回報，這和 N33 一致。

**合計：P0 0 項、P1 3 項（R-1、R-2、R-6）、P2 14 項。**
