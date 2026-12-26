# T-0084 第 7 階段：security review

- **審查的 commit**：`bde4adf900fd778300bd2c8d62dc25c631c6cca7`（第 6 階段修正之後）；base 與 merge-base 都是 `f2fc36ff40d824432e96a7be0eb424a66707705b`；分支 `tickets/T-0084/redirects-generator-for-a-given-locale`。只有已 commit 的變更，沒有 pending 或 untracked。
- **做法**：依 `.claude/skills/security-review/SKILL.md`。一位 `harness-reviewer` 找候選，另一位獨立檢查誤報；兩位都沒有 shell，都是讀程式碼推理。原文附在後面，內容未改動。
- **結論**：候選 16 項，**沒有確認的安全缺陷**。這只代表上述範圍內沒有找到，不代表整個專案安全。
- **沒有涵蓋**：相依套件的已知漏洞、可用性與流量限制、T-0087 之後才有的 `loadRedirects()`；跨票的串接分析在 epic 收尾時做。

## 處置

| # | 獨立檢查的判定 | 處置 |
|---|---|---|
| SEC-1 | 屬實，不是安全缺陷 | 修正：X7 的原因用 `jsonValue` 跳脫。先看到測試變紅 |
| SEC-2 | 誤報 | 一併修正：X8、X10 與讀取 import 失敗的訊息同樣跳脫 |
| SEC-3 | 誤報（既有殘留，同 T-0078 的 C4） | X7 的出口已跳脫；`challenge-numbers.ts` 不改 |
| SEC-4 | 屬實，不是安全缺陷；Windows 上不符 L7 | 修正：改用 Node 實際會載入的位置（URL 解析）判斷。反斜線案例在 POSIX 上原本就是綠的，Windows 由 CI 驗證 |
| SEC-5 | 屬實，不是安全缺陷；不符 L7 | 修正：import 指到連結就是 X10。先看到測試變紅 |
| SEC-6 | 誤報（穩健性） | 隨 SEC-4 修正：帶 `?`、`#` 的 specifier 是 X10，`%` 依 Node 的方式解碼 |
| SEC-7 | 屬實，不是安全缺陷 | 不改：X4 不看被 git 忽略的檔案，這點由審查把關。列為候選票 |
| SEC-8 | 誤報 | 不改：L7 允許 `node:*` |
| SEC-9 | 誤報，D24 已寫明的殘留 | 不改 |
| SEC-10 | 誤報 | 不改 |
| SEC-11 | 誤報，TB1 已寫明 | 不改；T-0087 載入副本時可以留意 |
| SEC-12 | 誤報，0009 B1 已寫明 | 不改 |
| SEC-13 | 誤報 | 不改 |
| SEC-14 | 誤報 | 不改 |
| SEC-15 | 誤報（穩健性） | 修正：實測 24 個空註解要 137 ms，且隨數量指數成長；改寫後 20,000 個是 0.2 ms |
| SEC-16 | 誤報（只有測試） | 修正：改用 `wx` 旗標，不會寫進既有檔案 |

修正後的程式沒有再跑一次候選審查；修正只收緊檢查與跳脫輸出。

---

# 第 7 階段候選安全缺陷報告（T-0084，candidate pass）

## 範圍

- 依據 packet：`/private/tmp/claude-501/s/502798561640/scratchpad/packet7/manifest.txt`、`commits.txt`、`code.diff`、`specs.diff`。base 是 merge-base f2fc36ff…，HEAD 是 bde4adf900fd778300bd2c8d62dc25c631c6cca7，branch 是 `tickets/T-0084/redirects-generator-for-a-given-locale`。manifest 寫明只有已 commit 的變更，沒有 pending 或 untracked。我沒有 shell，沒辦法用 Git 自己驗證這點，只能照 packet 的記載。
- 對照用的 worktree：`/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d`。
- 以下內容全都是讀程式碼推理出來的，沒有任何一項實際執行過。需要實際執行才能確認的地方，會在各項裡註明。
- 依指示，每個候選都列出，不自行判定是不是誤報。ADR-0005 在這裡用不到，因為這次變更沒有碰任何挑戰的 `src/`。

---

## SEC-1：X7、X8 的訊息現在帶著原始 `err.message`，archive entry 路徑裡的控制字元會直接輸出到終端機或 CI log

- **檔案:行**：`create-wxl/src/publish.mjs:405`（X7）、`create-wxl/src/publish.mjs:379`（X8 的副本部分）。訊息的來源是 `create-wxl/src/archive-rules.mjs:16`，這個格式是既有的。
- **類別**：terminal escape injection／log injection（GitHub Actions workflow command injection）
- **嚴重度**：low
- **信心**：6
- **是否既有**：新引入。舊程式是 `catch { throw new PublishError(['X7']) }`，不帶原因，現在才把原因串進去。
- **攻擊者前提**：能讓 release tag 指到的 commit 含有一個檔名帶控制字元的 tracked 檔案。具體是一個被合併進 `main` 的 PR，或是在本機跑 `npm publish`／`prepublishOnly` 時 HEAD 就含有這樣的檔案。Git 允許檔名含 ESC、BEL、換行等字元。
- **資料流**：
  1. `checkPublish` 拿到 `archive({ commit: head, name })`，也就是 HEAD 的 `git archive`。
  2. `checkEntryRules` 在 `archive-rules.mjs:72` 遇到含控制字元的 component，丟出 `new ArchiveRuleError(3, headerPath)`。
  3. 這個 error 的 message 是 `` `archive entry rule ${rule} broken at ${path}` ``，`path` 是原始的 header path，沒有跳脫。
  4. `publish.mjs:405` 組出 `` `X7 (${CHECK_EXPLANATIONS.X7}): ${err.message}` ``。
  5. `scripts/check-publish.mjs:29` 執行 `process.stderr.write(`checkPublish failed: ${err.message}\n`)`。
- **影響**：
  - 維護者的終端機會解讀 OSC/CSI 序列，例如 OSC 52 寫剪貼簿、OSC 8 偽造超連結、改視窗標題或改寫畫面。
  - 在 publish workflow 的 gate step 裡，檔名中的 `\n` 可以讓 log 出現一行以 `::` 開頭的 workflow command，例如 `::error::`、`::add-mask::` 之類，用來偽造 annotation 或遮蔽後續 log。runner 會不會解析 stderr 上的 workflow command，需要實際跑一次確認。
  - 這次 release 檢查本身仍會失敗，所以影響僅限輸出被偽造。
- **證據**：
  ```js
  } catch (err) {
    throw new PublishError(['X7'], `X7 (${CHECK_EXPLANATIONS.X7}): ${err.message}`)
  ```
  `archive-rules.mjs:16`：`` super(`archive entry rule ${rule} broken${path === undefined ? '' : ` at ${path}`}`) ``。執行期的 CW-E08 會用跳脫過的 `err.path`（見 S-25 註解），但 publish 路徑繞過了這一層。
- **修正建議**：在 `publish.mjs` 串接原因時，或在 `check-publish.mjs`／`prepare-dist.mjs` 這個唯一的輸出口，把原因交給 `create-wxl/src/text.mjs` 的 `jsonStringifyEscaped`（或對每個控制碼位做 `\uXXXX` 跳脫）。ArchiveRuleError 的路徑改用 `err.path` 經 `jsonStringifyEscaped` 後輸出。

## SEC-2：X10、X8、匯入讀取失敗的訊息沒有用專案的跳脫函式

- **檔案:行**：
  - `create-wxl/src/publish.mjs:89`：`${path}` 原樣輸出。
  - `publish.mjs:119`：用的是 `JSON.stringify(specifier)`，不是 `jsonStringifyEscaped`。
  - `publish.mjs:109`：原樣輸出 `child.stderr`。
  - `publish.mjs:181`：`` `${path} mismatch` ``。
- **類別**：terminal escape injection，偏離專案既定的跳脫模式（D140 的 `jsonStringifyEscaped`）
- **嚴重度**：low
- **信心**：5
- **是否既有**：新引入
- **攻擊者前提**：能 commit 一個產生器會走到的模組（reviewed code）。或是讓維護者在本機跑 `prepack`、`prepublishOnly`，或讓 CI 跑 gate step。
- **資料流**：
  1. `reachedModule` 只要求 specifier 符合 `/^\.\.?\/.*\.ts$/`，而 `.` 不吃換行，但吃 ESC 和 C1。
  2. 第二層以後的 `path` 是由前一層 specifier 經 `posix.join` 得來，原樣成為 `unpackableImport(path, …)` 訊息的前綴。
  3. `JSON.stringify` 不會跳脫 U+007F–U+009F（例如 U+009B CSI）和 bidi 控制字元，而專案的 `jsonStringifyEscaped`（`.vitepress/layout-error.ts:16-17`）會跳脫。
  4. `staticImports` 失敗時，`child.stderr` 含有 Node 印出的 SyntaxError 原始碼片段，也是原樣串接。
  5. 最後由 `prepare-dist.mjs:18` 或 `check-publish.mjs:29` 輸出到 stderr。非 PublishError 的情況會被重新丟出，由 Node 印出。
- **影響**：跟 SEC-1 同一類：終端機控制序列，以及 CI log 的偽造或 Trojan-source 式的顯示欺騙。
- **證據**：`throw unpackableImport(path, JSON.stringify(specifier))`；`` throw new Error(`the redirects generator's imports could not be read: ${child.stderr}`) ``。
- **修正建議**：`path`、`specifier` 一律用 `jsonStringifyEscaped`。`child.stderr` 不要原樣串接，改為只回報「解析失敗」加跳脫後的第一行。

## SEC-3：`challenge.yaml` 的 `number` 值經 `JSON.stringify` 進入 X7 輸出，C1、DEL 和 bidi 字元沒有被跳脫

- **檔案:行**：`scripts/challenge-numbers.ts:118`（既有）、`scripts/generate-redirects.ts:331-347`（既有），這次新曝露在 `create-wxl/src/publish.mjs:194,197,405`。
- **類別**：terminal escape injection
- **嚴重度**：low
- **信心**：4
- **是否既有**：產生訊息的程式碼是既有的。把它帶進 publish gate 的 X7 訊息是新的（T-0087 之後也會進 CW-E16，那部分超出本次範圍）。
- **攻擊者前提**：release commit 中某個 `platform/challenge/<slug>/challenge.yaml` 的 `number:` 是字串，字串裡含 U+009B、U+007F 或 U+202E 之類的字元。
- **資料流**：
  1. `assertReleaseRedirects` 呼叫 `redirectsFor(releaseDir, …)`。
  2. 經 `numericRules` 走到 `checkChallengeNumbers`，產生 `` `has number ${JSON.stringify(e.value)}, …` ``。
  3. `numericRules` 丟出 `Error`，訊息裡帶著這段字串。
  4. `publish.mjs:405` 原樣串接後輸出到 stderr。
- **影響**：同 SEC-1。slug 會先被 `SLUG_GRAMMAR` 擋下，所以只有 `number` 值這條路是開的。
- **證據**：``: `has number ${JSON.stringify(e.value)}, which is not an integer greater than zero` ``
- **修正建議**：產生器的訊息改用 `jsonStringifyEscaped`。或在 SEC-1 建議的單一輸出口統一跳脫。

## SEC-4：Windows 上 `reachedModule` 的 repository 邊界檢查是 posix 語意，檔案操作卻是 win32 語意，用反斜線可以讀出 repo 外、寫出 `dist/redirects/` 外

- **檔案:行**：`create-wxl/src/publish.mjs:117-118`（檢查）、`:138`（讀取）、`:223-226`（寫入）
- **類別**：path traversal（讀與寫）
- **嚴重度**：low
- **信心**：5。純推理，需要在 Windows 上實際執行確認。
- **是否既有**：新引入
- **攻擊者前提**：
  - 一個被產生器走到的 `.ts` 含有類似 `import { x } from './..\\..\\..\\..\\x.ts'` 的 specifier，而且對應位置有這個檔案。
  - 在 Windows 上執行 `prepareDist`：本機 `npm pack`／`prepack`，或 Windows 上的 create-wxl 測試。
  - 這裡的 PR 作者本來就能讓 CI 執行任意測試程式碼，所以這條路對 PR 作者沒有新增能力；主要是 reviewed code 的防禦縱深問題。
- **資料流**：
  1. 以 `specifier = './..\\..\\x.ts'` 為例，`/^\.\.?\/.*\.ts$/` 會通過。
  2. `posix.join('scripts', specifier)` 得到 `'scripts/..\\..\\x.ts'`，不以 `../` 開頭，所以檢查通過。
  3. 在 Windows 上，`join(repoRoot, target)` 把 `\` 當成分隔符並正規化，`existsSync` 和 `readFile` 實際碰到的是 repo 外的檔案。
  4. 寫入端 `join(root, 'dist', 'redirects', 'scripts/..\\..\\…\\x.mjs')` 同樣會正規化，`..` 夠多時可以把檔案寫到 `dist/redirects/` 之外，甚至 repo 之外。
- **影響**：在 Windows 上，`prepareDist` 會把 repo 外的檔案去掉型別後打包進套件，並往任意可寫的位置寫入 `.mjs` 檔。這和 L7 說的「位在 repository 外的檔案要以 X10 拒絕」直接矛盾。
- **證據**：`const target = posix.join(posix.dirname(path), specifier)`；`if (… || target.startsWith('../') || !existsSync(join(repoRoot, target)))`
- **修正建議**：拒絕含 `\`、`%`、`?`、`#`、控制字元的 specifier。邊界檢查改用 `path.relative(realpath(repoRoot), realpath(join(repoRoot, target)))`，並確認結果不以 `..` 開頭、也不是絕對路徑。寫入前再確認 `resolve(target)` 落在 `dist/redirects/` 底下。

## SEC-5：邊界檢查是字面上的檢查，tracked symlink 可以繞過，讀到 repo 外的 `.ts`

- **檔案:行**：`create-wxl/src/publish.mjs:117-118,138`
- **類別**：path traversal、symlink following
- **嚴重度**：low
- **信心**：5
- **是否既有**：新引入
- **攻擊者前提**：repo 內有一個 tracked symlink（Git 可以存 symlink），例如 `scripts/ext -> /some/dir`，而且有一個被走到的模組 `import … from './ext/x.ts'`。兩者都要進 HEAD，也就是要經過 review。
- **資料流**：`posix.join` 的結果在 repo 內，字面檢查通過；`existsSync`、`readFile` 會跟隨 symlink，讀到 repo 外的檔案；內容去掉型別後寫入 `dist/redirects/`、計算 hash，再由 trusted publishing 送上 npm。
- **影響**：CI runner 上 repo 外的 `.ts` 檔內容可能被打包並發佈，等於一條外洩通道。X8 會判定「與 HEAD 一致」，因為比對的是同一條讀取路徑。
- **證據**：同 SEC-4。程式完全沒有 `lstat` 或 `realpath`。
- **修正建議**：對 `join(repoRoot, target)` 做 `realpath`，並要求結果仍在 `realpath(repoRoot)` 底下。或逐段 `lstat` 拒絕 symlink。或改從 `git ls-files -s` 確認 mode 不是 120000。

## SEC-6：打包時 specifier 被當成路徑處理，執行時 Node 卻當成 URL 解析，實際載入的模組可能不是被 hash 的那個

- **檔案:行**：`create-wxl/src/publish.mjs:117-118,125,152-153`，以及 `create-wxl/src/run.mjs:466`（step 2 用路徑 hash）
- **類別**：integrity check bypass（檢查和使用的語意不一致）
- **嚴重度**：low
- **信心**：4
- **是否既有**：新引入
- **攻擊者前提**：reviewed code 裡有一個特殊 specifier，並且 repo 中存在一個字面同名的檔案。例如 `./%2e%2e/%2e%2e/x.ts` 搭配字面目錄 `scripts/%2e%2e/%2e%2e/`，或 POSIX 上字面檔名 `..\..\x.ts`，或 `./x?.ts`、`./x#.ts`、`./a%20b.ts`。
- **資料流**：
  1. `posix.join` 把 `%2e%2e`、`\`、`?`、`#` 都當成一般字元，於是打包、寫入 `dist/redirects/` 並計算 hash 的，是那個字面名稱的檔案。
  2. 執行時（X7 的 `importFresh`，以及 T-0087 之後的匯入），Node 用 `new URL(specifier, parentURL)` 解析。WHATWG URL 會把 `%2e%2e` 視為 `..`；在 file: 這種 special scheme 下，`\` 會被當成 `/`；`?` 和 `#` 會被切成 query 或 fragment；`%20` 會被解碼。
  3. 結果是實際載入的檔案不在 `redirectsFiles` 裡（例如解析到 `dist/`，甚至跑到 package 的 `src/*.mjs`），沒有被 hash 覆蓋。
  4. 第 161-165 行的最後一次 parser 檢查只比 specifier 字串，不比解析結果，所以抓不到。
- **影響**：L6、L8、L9 宣稱的「hash 涵蓋所有被載入的副本」不成立，step 2 的檢查可以被這種方式繞過覆蓋。
- **證據**：`const toCopyName = (name) => name.replace(/\.ts$/, '.mjs')`；`` text.replace(quoted, (_, head, quote) => `${head}${quote}${toCopyName(specifier)}${quote}`) ``
- **修正建議**：specifier 只允許 `[A-Za-z0-9._/-]` 加上 `.ts` 結尾，或比對 `new URL(spec, 'file:///r/' + path).pathname` 是否等於 `'/r/' + target`。

## SEC-7：X8 宣稱副本「與 HEAD 一致」，但 X4 看不到被 gitignore 的檔案，產生器可能打包到 HEAD 以外的內容

- **檔案:行**：`create-wxl/src/publish.mjs:118`（只檢查 `existsSync`）、`:170-172`（註解寫「X4 has shown to be clean」）
- **類別**：integrity check bypass
- **嚴重度**：low
- **信心**：5
- **是否既有**：新引入
- **攻擊者前提**：一個被走到的模組 import 了被忽略的路徑，例如 `../create-wxl/node_modules/<pkg>/….ts` 或 `.d.ts`，或 `.vitepress/cache/…`。在 publish workflow 裡，`pnpm --dir create-wxl install` 會先建好 `create-wxl/node_modules`。
- **資料流**：`git status --porcelain --untracked-files=all` 不列出被忽略的檔案，所以 X4 通過；`reachedModule` 只要求檔案存在；那個不在 HEAD 的檔案被打包、hash，X8 通過。
- **影響**：發佈出去的副本含有不來自 HEAD 的位元組，可能來自 lockfile 安裝的依賴，或維護者本機的忽略檔。這和 TB1、L9「與 HEAD 比對內容」不一致。
- **證據**：`|| !existsSync(join(repoRoot, target))`
- **修正建議**：要求 `target` 出現在 `git ls-files` 中。或從 `git show HEAD:<path>` 讀取來源，而不是讀 working tree。

## SEC-8：X10 的限制在執行期可以被允許的 built-in 繞過，副本能載入沒有 hash 的程式碼

- **檔案:行**：`create-wxl/src/publish.mjs:84,116,140`
- **類別**：policy bypass（unhashed code loading）
- **嚴重度**：low
- **信心**：6（繞過本身的信心高，安全意義有限）
- **是否既有**：新引入
- **攻擊者前提**：reviewed code 裡使用 `import { createRequire } from 'node:module'`、`process.getBuiltinModule('node:module')`、`import.meta.resolve`，或用字串拼接繞開 regex，例如 `new Function('return imp'+'ort("x")')`、`node:vm`。
- **資料流**：`node:*` 整個被放行（第 116 行）；`DYNAMIC_IMPORT` 只比對字面上的 `import(`；`createRequire(import.meta.url)('tar')` 會載入 create-wxl 的依賴或 `src/*.mjs`，這些都不在 `redirectsFiles` 裡。
- **影響**：L7 說副本只能帶 `node:*`、`yaml` 和 repo 自己的 `.ts`，step 2 再以 hash 涵蓋。實際上執行期可以載入 hash 範圍外的程式碼，TB1 的「多出來的套件程式碼都被 hash」因此不完整。
- **證據**：`if (specifier === 'yaml' || specifier.startsWith('node:')) return undefined`
- **修正建議**：`node:*` 改成白名單（例如 `node:fs`、`node:path`、`node:url`、`node:util`，排除 `node:module`、`node:vm`、`node:child_process`、`node:worker_threads`），並另外拒絕 `require(`、`getBuiltinModule`、`import.meta.resolve` 等字樣。

## SEC-9：D24 的 check-then-write 之間有競態，hard link 會通過檢查，寫入仍會跟隨 link 並截斷目標

- **檔案:行**：`scripts/generate-redirects.ts:394-402,460-466`
- **類別**：TOCTOU、symlink/hardlink following
- **嚴重度**：low
- **信心**：7（窗口確實存在；能否利用要看能不能同時寫入）
- **是否既有**：新引入，但 spec 0011 D24 第 4.2 版已記為殘餘風險
- **攻擊者前提**：能在 `pnpm build`、`pnpm dev`、`create:challenge`、`redirects:generate` 執行期間寫入 range 的 `platform/public/`，例如另一個同時執行的程式或同機的其他使用者。或事先在本機建好 hard link（Git 本身無法 commit hard link）。
- **資料流**：
  1. `refuseLinkedTarget` 用 `lstat` 檢查 `platform/public` 和 `_redirects`。
  2. 接著 `generateRedirects` 重讀 `range.json` 並走完整個 challenge 樹，這段時間很長。
  3. 然後 `writeFileSync(target, content)`，以 O_WRONLY|O_CREAT|O_TRUNC 開檔並跟隨 symlink。
  4. 在步驟 1 和 3 之間把 `_redirects` 或 `platform/public` 換成 link，就能寫到 link 指向的地方。hard link 則在 `lstat` 下看起來就是 regular file，直接通過。
- **影響**：使用者擁有的任意檔案可能被截斷並覆寫成 `_redirects` 的內容。內容只有部分可控，取決於 slug 和頁面名稱。
- **證據**：
  ```ts
  refuseLinkedTarget(root)
  const content = generateRedirects(root, options)
  const target = join(root, 'platform', 'public', '_redirects')
  writeFileSync(target, content, 'utf-8')
  ```
- **修正建議**：先產生內容，再在同一個目錄寫入暫存檔並 `rename` 過去（rename 會取代 link，不會跟隨它）。或用 `openSync(target, O_WRONLY|O_CREAT|O_TRUNC|O_NOFOLLOW)`，搭配 `fstat` 檢查 `isFile()` 和 `nlink === 1`。Windows 不支援 O_NOFOLLOW，要另外處理。

## SEC-10：step 2 用 `redirectsFiles` 的 key 組路徑時沒有限制範圍；記錄只是被載入模組的子集

- **檔案:行**：`create-wxl/src/run.mjs:44-49`（特別是 `:47`）
- **類別**：path traversal（僅讀取）、integrity gap、DoS
- **嚴重度**：low
- **信心**：3
- **是否既有**：新引入。TB1 已聲明「record 偵測損毀，不防惡意 publisher」。
- **攻擊者前提**：能修改套件裡的 `dist/source.json`。這樣的人本來就能改 engine，而且 engine 在 hash 檢查之前就由 bin 載入。
- **資料流**：
  1. key 如 `../../../../dev/zero`，或一個 FIFO 的路徑，經 `join(packageDir, 'dist', 'redirects', key)` 和 `deps.fs.readFile` 讀取，會無限讀取或卡住。
  2. 記錄只要求包含 `scripts/generate-redirects.mjs`，其他實際會被載入的副本（例如 `.vitepress/locales.mjs`）如果連同記錄條目一起被刪改，step 2 不會發現。
- **影響**：以單一 bit 損毀為前提時，偵測能力有缺口。另外有 DoS 的可能，但 DoS 依方法論屬於排除類別，這裡照指示仍列出。
- **證據**：`if (!(await hasSha256(deps, join(deps.packageDir, 'dist', 'redirects', path), expected))) return false`
- **修正建議**：key 必須符合 `^[A-Za-z0-9._/-]+\.mjs$`，不得含 `..` 段。可選擇要求 key 集合恰好等於一份固定清單，或等於從副本 import 推導出的集合。

## SEC-11：step 2 的 hash 檢查和之後的匯入之間有 TOCTOU；engine 在 hash 檢查之前就被載入

- **檔案:行**：`create-wxl/src/run.mjs:42-49,122`；`create-wxl/bin/create-wxl.mjs:85-87`（既有）
- **類別**：TOCTOU
- **嚴重度**：low
- **信心**：3
- **是否既有**：engine 先載入是既有的（0005），TB1 也已記錄。產生器副本的部分屬於這次新增的保證，但實際匯入要到 T-0087 才加。
- **攻擊者前提**：能在 create-wxl 執行期間寫入套件目錄（例如 npx cache），也就是同一個使用者。
- **資料流**：step 2 讀取並 hash 副本；接著下載、提問，這段時間很長；之後（T-0087）才以路徑 import。中間換掉檔案，hash 檢查就沒有意義了。
- **影響**：L8 的「匯入前已核對」只能防損毀，防不了同時發生的篡改。
- **修正建議**：把 hash 過的位元組直接拿去載入（例如寫到 0700 的暫存目錄，或用 `data:` URL），或在 import 前立刻重新 hash。

## SEC-12：publish gate（具 `id-token: write`）裡新增的程式碼和子程序繼承完整環境，而且都在 X9 之前執行

- **檔案:行**：`create-wxl/src/publish.mjs:108`（`spawnSync` 沒有指定 `env`）、`:376-380,403`；`.github/workflows/publish-npm.yml:28-31,57-59`
- **類別**：secret exposure（hardening）
- **嚴重度**：low
- **信心**：2
- **是否既有**：新增的執行面。gate step 與 OIDC 權限同在一個 job，這是既有的。
- **攻擊者前提**：要能改 HEAD 的程式碼，或改 release 的資料（`challenge.yaml`）並觸發 `yaml` 套件的漏洞。前者本來就能改 `prepare-dist.mjs`。
- **資料流**：
  1. `ACTIONS_ID_TOKEN_REQUEST_URL` 和 `ACTIONS_ID_TOKEN_REQUEST_TOKEN` 存在於整個 job 的環境中。
  2. 在 X9 之前，gate step 現在會：額外 spawn 一個 node 子程序（繼承全部環境）；執行產生器副本；並用 `yaml` 解析 release 的每個 `challenge.yaml`。
- **影響**：可以拿到 OIDC 請求 token 的程式碼和資料解析面變大了。目前程式碼都來自 HEAD，看不到新的攻擊者，所以主要是防禦縱深的問題。
- **修正建議**：子程序傳入最小的 `env`，例如只帶 `PATH`。或把 gate 移到沒有 `id-token` 的另一個 job，透過 artifact 交接 `dist/`。

## SEC-13：副本保留了產生器的 CLI 區塊，觸發條件只看 `process.argv[1]` 的字尾

- **檔案:行**：`scripts/generate-redirects.ts:655-710`（這段被打包進 `dist/redirects/scripts/generate-redirects.mjs`）
- **類別**：unintended code execution（side effect on import）
- **嚴重度**：low
- **信心**：2
- **是否既有**：CLI 區塊是既有的，被打包進 npm 套件是新的。
- **攻擊者前提**：某個程序的進入點檔名以 `generate-redirects.ts` 或 `generate-redirects.js` 結尾，並且匯入了這份副本。目前沒有已知的呼叫者符合。
- **資料流**：匯入時 `isDirectRun` 為 true；`parseArgs` 解析該程序的 argv；預設 `root` 變成 `dist/redirects/..`，`--describe-untracked <file>` 會讀檔，並呼叫 `writeRedirects` 或 `process.exit`。
- **影響**：匯入副本時可能意外寫檔或讓程序結束。
- **修正建議**：打包時去掉這個區塊，或改成 `import.meta.url === pathToFileURL(process.argv[1]).href` 的精確判斷。

## SEC-14：純 JS 的副本裡，`redirectsFor` 不在執行期驗證 `primary`

- **檔案:行**：`scripts/generate-redirects.ts:409-412`；`.vitepress/source-layout.ts:119`
- **類別**：path traversal（存在性 oracle）
- **嚴重度**：low
- **信心**：2
- **是否既有**：新 export
- **攻擊者前提**：未來有呼叫者把未驗證的值傳進來，例如沒經過語法檢查的旗標值。目前唯一的呼叫者 `checkPublish` 傳的是 `LOCALES`。
- **資料流**：`primary = '../../x'`；`hasPrimaryHome` 會 `lstat(join(srcDir, primary, 'index.md'))`，可用來探測 `platform/` 以外的路徑是否存在。
- **影響**：存在性 oracle，以及產出內容錯誤（`LOCALE_ENGLISH_NAMES[primary]` 會是 undefined）。
- **修正建議**：在 `redirectsFor` 開頭檢查 `LOCALES.includes(primary)`，不符就丟錯。

## SEC-15：`GAP` 的 regex 可能有災難性回溯（ReDoS）

- **檔案:行**：`create-wxl/src/publish.mjs:82,84,152`
- **類別**：ReDoS（依方法論屬排除類別，照指示仍列出）
- **嚴重度**：low
- **信心**：3（需要實際量測）
- **是否既有**：新引入
- **攻擊者前提**：被走到的原始碼含有 `import` 後面接大量 `/**/` 但沒有 `(` 的片段。
- **資料流**：`(?:\s|\/\*[^]*?\*\/|…)*` 裡的 `[^]*?` 可以跨越多個註解，切分方式隨註解數量呈指數成長，可能讓 `prepareDist` 或 gate 卡住。
- **影響**：publish 或 pack 被卡住。
- **修正建議**：改用 parser（已經有 `SourceTextModule`）判斷 dynamic import，或改寫成不重疊的寫法，例如 `\/\*(?:[^*]|\*(?!\/))*\*\/`。

## SEC-16：測試 helper 寫到自己的暫存資料夾之外

- **檔案:行**：`create-wxl/test/publish.test.mjs:383-389`
- **類別**：insecure temp file（test-only）
- **嚴重度**：low
- **信心**：3
- **是否既有**：新引入
- **攻擊者前提**：多使用者共用的 `/tmp`（Linux），攻擊者在 fixture 建立後、寫檔之前得知 `fixture.dir`，並預先放好 symlink `${fixture.dir}-outside.ts`。Linux 的 `fs.protected_symlinks` 和 macOS 的每使用者 `$TMPDIR` 會擋下這種做法。
- **資料流**：`writeFile(`${fixture.dir}-outside.ts`, …)` 寫在 `tmpdir()` 根目錄，並跟隨 symlink。
- **影響**：測試使用者可寫的任意檔案被覆寫成 `export const x = 1\n`。
- **證據**：`` const outside = `${fixture.dir}-outside.ts` ``
- **修正建議**：另外 `makeTmpRoot()` 一個 sibling 目錄，或用 `flag: 'wx'` 開檔。

---

## 檢查過但沒有發現問題的部分

- **`staticImports` 的子程序**：指令和參數都是常數，原始碼經由 stdin 以 JSON 傳入。`SourceTextModule` 的建構子只解析、不執行，所以沒有 command injection，也沒有執行原始碼。環境繼承的問題另見 SEC-12。
- **`checkPublish` 的解壓**：`mkdtemp` 會產生不可預測、權限 0700 的目錄。`checkEntryRules` 會先拒絕 symlink、hardlink、`..`、控制字元。`redirectsFor` 對解壓結果只讀不寫，`finally` 會清掉目錄。這部分是既有的；新增的只有讀取。
- **TB2（下載的 archive 交給產生器）**：這次變更裡，create-wxl 執行期還沒有在 archive 上執行產生器（屬 T-0087），所以這個邊界沒有新的曝露。
- **D24 的中間路徑**：`platform` 本身是 symlink 時，`checkSourceLayout`（`.vitepress/source-layout.ts:132`）會以 PL-E07 拒絕，所以只有 `platform/public` 和 `_redirects` 需要 D24。Windows junction 在 `lstat` 下也是 `isSymbolicLink`。
- **`prepareDist` 的寫入（POSIX）**：`dist/` 會先 `rm` 再重建；寫入路徑來自 repo 內的相對路徑，在 POSIX 上不會跑出 `dist/redirects/`。Windows 的情況見 SEC-4。
- **`run.mjs` 對 `redirectsFiles` 的型別檢查**：null、陣列、字串、空物件都會讓結果為 false 並出 CW-E13，hash 用嚴格相等比較。`__proto__` key 由 JSON.parse 產生為自有屬性，沒有 prototype pollution 的影響。
- **`bin/create-wxl.mjs` 新增的 `packageDir`**：值來自 `import.meta.url`，不是外部輸入。
- **`assertRedirectsCopies` 的檔案數量和內容比對**：會比對檔案數量，也逐一比對位元組，多出的檔案或缺少的檔案都會被抓到。
- **測試 helper**：`deps.mjs` 的 `makePackageDir` 用 `mkdtempSync`；`bin-package.mjs` 和 `publish-fixture.mjs` 都在 `makeTmpRoot` 底下；`redirects-generated.test.ts` 和 `create-challenge-run.test.ts` 的 symlink 目標都在各自的暫存根目錄內。`npm pack --dry-run` 帶著 `--ignore-scripts --offline`，cache 也在暫存目錄。
- **`mutations-T-0084.py`**：它會暫時改寫 tracked 原始碼（設計上要求在 throwaway copy 中執行，但程式沒有強制）。指令都是常數，看不到安全上的攻擊路徑，屬於操作風險。
- **regex 改名**：可能改到字串常值中的 `from './x.ts'`，屬於行為正確性問題，看不到安全影響。

## 沒有涵蓋的部分

- 沒有執行任何東西，包括 Git 範圍的驗證、測試、Windows 行為、URL 解析的實測、ReDoS 量測。
- 以下推論需要實際驗證：GitHub Actions runner 是否解析 stderr 上的 workflow command；`npm pack` 對 `dist/` 裡 symlink 的處理；Node 的 recursive `readdir` 是否跟隨 symlink。
- T-0087 之後的實際匯入路徑（`loadRedirects()`、CW-E16）不在這次 diff 內，只就它對本次保證的影響做了推論。
- 沒有做依賴掃描（`yaml`、`tar` 的已知漏洞），也沒做 availability 或 rate limiting 的完整評估。
- `.proj.specs/` 底下的 Markdown 文件只當作需求依據來讀，沒有當作審查對象。
- 跨 ticket 的串接分析屬於 epic 收尾，這裡沒有做。

---

# T-0084 第 7 階段：獨立誤報過濾（SEC-1 至 SEC-16）

## 範圍與方法

- 依據：`/private/tmp/claude-501/s/502798561640/scratchpad/packet7/` 底下的 `candidates.md`、`code.diff`、`commits.txt`、`manifest.txt`。HEAD 是 `bde4adf900fd778300bd2c8d62dc25c631c6cca7`，worktree 是 `/Users/phoenix/dev/browserlab/wxl-platform/.claude/worktrees/t0084-redirects-generator-90ab8d`。manifest 寫「只有已 commit 的變更，沒有 pending 或 untracked」。我沒有 shell，這點沒有用 Git 自己驗證。
- 規則來源：`.claude/skills/security-review/SKILL.md`、`references/upstream-security-review.md`（hard exclusions、precedents）、`docs/agents/review.md`、ADR-0005、0011 的 TB1/TB2/D24/L6–L9、0009 的 B1/B2，以及先前同類的判定 `.proj.specs/0010-primary-locale-layout/review/security-T-0078.md`（C3、C4）。
- 以下都是讀程式碼推理出來的，沒有執行任何東西。需要實際執行的地方在各項標「需執行」。
- 「信心」指這一項是真正安全缺陷的信心（1–10）。行為本身有沒有發生，另外寫明。

### 判斷所有候選都會用到的三個事實

1. **publish gate 本來就會執行 HEAD 的程式碼。** `publish.mjs:191-197` 在 X7 用 `importFresh` 載入並執行 `dist/redirects/` 的副本，`:291` 原本就會執行 engine。所以凡是「攻擊者要先讓一個 commit 合併進 `main`」的路徑，攻擊者在同一個 job 裡本來就能執行任意程式碼。0009 B1 的 Does not protect 也明寫：「Any code the job runs can request an OIDC token … the repository's code」。
2. **`git archive` 有排除路徑。** `/create-wxl`、`/.proj.specs/**`、`/.proj.tickets` 都是 export-ignore（`.gitattributes:3-6`）。X7 的 entry rule 1 會拒絕 symlink 和 hardlink（`archive-rules.mjs:30-37,154`），但排除路徑不在 archive 裡，所以碰不到這條規則。
3. **發佈只在 ubuntu 的 workflow 進行**（`publish-npm.yml:27`），X9 也會擋下其他環境。Windows 只會跑 create-wxl 的測試（`quality-gates.yml:319,353`）和本機的 `npm pack`。

---

## 逐項判定

### SEC-1：X7、X8 串上原始 `err.message`，archive 路徑裡的控制字元原樣輸出

- **資料流核對**：成立。
  - `archive-rules.mjs:72` 遇到控制字元會丟 `ArchiveRuleError(3, headerPath)`，`:16` 把原始路徑放進訊息。
  - `publish.mjs:405` 串進 X7 訊息，`check-publish.mjs:29` 印到 stderr。
  - 是不是新的：diff 第 393 行舊程式是 `throw new PublishError(['X7'])`，第 396 行才改成串接原因，所以確實是新的。
  - 執行期的 CW-E08 會用 `jsonValue(path)` 跳脫（`messages.mjs:410-415`），這點也屬實。
- **攻擊者，改動前後**：
  - 攻擊者要讓含控制字元檔名的 tracked 檔案進到 tag 的 commit，也就是合併進 `main`。這樣的人本來就能改產生器的程式碼，而這些程式碼會在同一個 gate 裡執行（事實 1）。
  - 改動前，X7 不印路徑；改動後會印，影響對象是維護者自己的終端機或 CI log。release 本身仍然會失敗。
- **排除與先例**：
  - CI log 的部分屬於 hard exclusion 12（log spoofing）。
  - workflow command 的部分屬於 precedent 7：GitHub Actions 的問題要有具體、可由不受信任輸入觸發的攻擊路徑才算。這裡的輸入是 reviewed code。
  - runner 會不會解析 stderr 上的 `::` 指令：需執行。
- **判定**：屬實，但不是安全缺陷，是一致性問題。專案在 D10/D140 的跳脫慣例沒有套用到 publish 路徑。
- **嚴重度**：資訊級／P2。
- **信心**：2。行為本身的信心是 9。
- **是否違反規格**：否。0005、0011 都沒有規定 `PublishError` 訊息要跳脫；D10 只管 CW 碼。
- **最小修正**：在 `publish.mjs:405` 對 `ArchiveRuleError` 改印 `rule ${err.rule} (${jsonValue(err.path)})`，其他錯誤整段用 `jsonValue(err.message)`。不要只在 `check-publish.mjs:29` 統一跳脫，那會把產生器訊息裡原本的換行也一起壓扁。和 SEC-2、SEC-3 共用同一個修法（修法 A）。

### SEC-2：X10、X8、匯入讀取失敗的訊息沒有用專案的跳脫函式

- **資料流核對**：成立，但要修正兩點。
  - `publish.mjs:89` 的 `${path}` 原樣輸出。第一層的 `path` 是常數 `REDIRECTS_SOURCE`，第二層以後才是由 specifier 推出來、而且必須真的存在的 repo 檔名（`:117-118`）。
  - `:119` 用的是 `JSON.stringify`。它會跳脫 ESC 等 C0 字元，只有 DEL、C1、bidi 會原樣留下。候選沒有說錯，但「ESC」只會經由 `path` 那條路出現，不會經由 specifier。
  - `:109` 原樣串接 `child.stderr`。這個錯誤是一般的 `Error`，`check-publish.mjs:32` 會重新丟出，由 Node 印出。
  - `:181` 的 `${path} mismatch` 會原樣出現在 X8 訊息（`:379`）。
- **攻擊者**：必須能 commit 一個會被產生器走到的模組（reviewed code），而這段程式碼本來就會在 gate 裡執行。改動前沒有 X10 這條路徑，這部分算新的，但沒有讓攻擊者多出任何能力。
- **排除與先例**：hard exclusion 12。先前的 `security-T-0078` C3 已用同樣理由駁回 bidi 這一類：D140 和 R-11 決定 bidi 不跳脫。
- **判定**：誤報，作為安全項不成立。可以當成一致性的殘留來記。
- **嚴重度**：資訊級。
- **信心**：1。
- **是否違反規格**：否。
- **最小修正**：修法 A。`:89` 改用 `jsonValue(path)`，`:119` 改用 `jsonStringifyEscaped(specifier)`，`:109` 改成只印 `jsonValue` 處理過的 stderr 第一行。

### SEC-3：`challenge.yaml` 的 `number` 經 `JSON.stringify` 進入 X7

- **資料流核對**：
  - `challenge-numbers.ts:118` 屬實，`generate-redirects.ts:343-347` 的訊息格式是既有的，`publish.mjs:197,405` 把它帶進 X7。
  - slug 會先在 `generate-redirects.ts:328` 被擋下，這點也屬實。
- **攻擊者**：要能在 release commit 裡放一個 `challenge.yaml`。同一則訊息本來就會由 `pnpm build` 或 `redirects:generate` 的 CLI（`generate-redirects.ts:707`）原樣印到同一位維護者或同一個 CI，所以 publish 路徑沒有開出新的曝露類別。
- **排除與先例**：hard exclusion 12。先前的 `security-T-0078` C4 是同一行的同一個問題，已判為誤報，並記為非安全的一致性殘留。
- **判定**：誤報。是既有殘留換了一個出口。
- **嚴重度**：資訊級。
- **信心**：1。
- **是否違反規格**：否。D140 只涵蓋 PL-E05 到 PL-E12。T-0087 的 CW-E16 規定的是 `<message, escaped>`，不在這次範圍。
- **最小修正**：修法 A 一併處理。或在 `challenge-numbers.ts:118` 改用 `jsonStringifyEscaped`，這也是 T-0078 C4 的建議。

### SEC-4：Windows 上邊界檢查是 posix 語意，檔案操作是 win32 語意

- **資料流核對**：成立（推理）。
  - `'./..\\..\\x.ts'` 會通過 `:118` 的 regex。`posix.join` 把 `\` 當成一般字元，所以結果不以 `../` 開頭。
  - Windows 上 `join(repoRoot, target)` 會把 `\` 正規化成分隔符，於是 `existsSync` 和 `:138` 的 `readFile` 都會讀到 repo 外。
  - `:224` 的寫入路徑同樣會正規化。
  - 需執行（Windows）。
- **攻擊者**：要把這樣的 specifier 寫進 reviewed code，並在 Windows 上跑 `prepareDist`。發佈不會在 Windows 進行（事實 3）。在 Windows CI 上，同一個 PR 本來就能執行任意測試程式碼；本機的維護者也會在 `pnpm build` 時執行同一個產生器。另外，執行期 Node 會把 `\` 當成 URL 分隔符解析，這行 import 在 POSIX 上也會指到 repo 外。
- **排除與先例**：沒有新的攻擊者；hard exclusion 7（缺少 hardening）。
- **判定**：屬實，但不是安全缺陷，是規格符合度問題。
- **嚴重度**：低／P2。
- **信心**：2。行為本身的信心是 6。
- **是否違反規格**：是，L7（「a relative `.ts` file that … lies outside the repository」要以 X10 拒絕）在 Windows 上不成立。
- **最小修正**：specifier 改用白名單字元，例如 `^\.\.?\/(?:(?:\.\.|[A-Za-z0-9_][A-Za-z0-9._-]*)\/)*[A-Za-z0-9_][A-Za-z0-9._-]*\.ts$`，拒絕 `\`、`%`、`?`、`#`。修法 B。

### SEC-5：tracked symlink 可以繞過字面上的邊界檢查

- **資料流核對**：成立。`:117-118,138` 沒有 `lstat` 也沒有 `realpath`。
- **候選漏掉的限制**：在 CI 發佈時，symlink 如果放在會進 archive 的路徑，X7 的 rule 1 會拒絕整個 release（事實 2）。只有放在 `/create-wxl`、`/.proj.specs`、`/.proj.tickets` 底下才會通過；本機的 `npm pack` 則沒有 X7。
- **攻擊者**：要讓 symlink 和 import 都進 HEAD，也就是經過 review。那個人本來就能寫「讀 runner 上任意檔案」的產生器程式碼，在 X7 執行，而且不受 `.ts` 副檔名限制。外洩通道沒有比改動前更多。
- **排除與先例**：沒有新的攻擊者；0009 B1 的殘留風險（repo 的程式碼可以在 job 內執行）。
- **判定**：屬實，但不是安全缺陷，是規格符合度問題。
- **嚴重度**：低／P2。
- **信心**：2。
- **是否違反規格**：是，同樣是 L7 的「lies outside the repository」。
- **最小修正**：要求 `target` 出現在 `git ls-files -s` 裡，而且 mode 是 `100644` 或 `100755`。Git 不追蹤穿過 symlink 的路徑，所以這一條也一併擋下 SEC-7。修法 B。

### SEC-6：打包時 specifier 當路徑處理，執行時 Node 當 URL 解析

- **資料流核對**：大致成立。
  - `:117` 的 `posix.join` 把 `%2e%2e`、`?`、`#` 當成字面字元。
  - WHATWG URL 會把 `%2e%2e` 當成 `..`，`?`、`#` 會被切成 query 和 fragment。
  - `:161-165` 的最後一次 parser 檢查只比 specifier 字串，屬實。
  - 需執行：確認 Node 解析 `./%2e%2e/x.mjs` 的實際結果。
- **候選高估的地方**：
  - 改寫後的 specifier 一定以 `.mjs` 結尾，能解析到的「未 hash」目標只剩套件自己的 `src/*.mjs` 或 `dist/fork-init.mjs`。這些本來就由 `bin` 在沒有 hash 檢查的情況下載入（TB1）。
  - 在 gate 裡，如果解析結果不存在，X7 會以 module-not-found 失敗。
  - 攻擊者還要在 repo 裡建一個字面上叫 `%2e%2e` 的資料夾，並通過 review。
- **判定**：誤報，作為安全項不成立。是穩健性問題。
- **嚴重度**：資訊級。
- **信心**：2。
- **是否違反規格**：沒有直接違反。L6 說 `.ts` 要改寫成 `.mjs`，並沒有宣稱解析結果一致；TB1 的 hash 用來偵測損毀。
- **最小修正**：修法 B 的白名單，和 SEC-4 是同一行。

### SEC-7：被 gitignore 的檔案可能被打包，X8 卻說「與 HEAD 一致」

- **資料流核對**：成立。
  - `:118` 只檢查 `existsSync`。
  - `--untracked-files=all` 不會列出被忽略的檔案（`:327`）。
  - 在 CI 裡，`create-wxl/node_modules` 會在 gate 前由 `publish-npm.yml:55` 建好，而 `/create-wxl` 是 export-ignore，所以 X7 不受影響。
- **攻擊者**：要靠 reviewed code 去 import 被忽略的路徑。在 CI 上，那些位元組來自 HEAD 的 lockfile 加 pnpm 的 integrity 檢查，所以實際上仍然由 HEAD 決定。在本機，來源可能是維護者自己的檔案，但那是維護者自己的機器。
- **判定**：屬實，但不是安全缺陷，是規格符合度和可重現性問題。
- **嚴重度**：低／P2。
- **信心**：2。行為本身的信心是 8。
- **是否違反規格**：輕微違反。TB1 和 L9 說「compares … with `HEAD`」，`:170` 的註解卻以 X4 當前提，而 X4 不涵蓋被忽略的檔案。
- **最小修正**：同 SEC-5 的 `git ls-files` 成員檢查（修法 B）。另一個做法是修正 `:170` 的註解和 TB1 的措辭。

### SEC-8：允許的 built-in 可以在執行期繞過 X10

- **資料流核對**：成立。
  - `:116` 整個放行 `node:*`。
  - `:84` 只比對字面上的 `import(`，所以 `createRequire`、`getBuiltinModule` 都不會被抓到。
- **攻擊者**：要靠 reviewed code。L7 本來就允許 `node:*`，而 `yaml` 本來就是未經 hash 就載入的依賴。用 `createRequire` 載入 `tar` 屬於同一類，「套件依賴不 hash」是 TB1 的設計。
- **排除與先例**：hard exclusion 7。
- **判定**：誤報。
- **嚴重度**：無。
- **信心**：1。
- **是否違反規格**：否。L7 明列 `node:*`，而 TB1 只宣稱副本本身的位元組有 hash。
- **最小修正**：不需要。如果想收緊，那是 L7 的規格變更，應該回到規格去處理。

### SEC-9：D24 的檢查和寫入之間有競態，hard link 會通過

- **資料流核對**：成立。`refuseLinkedTarget` 在 `generate-redirects.ts:394-402`，`writeRedirects` 的 `:463-466` 中間還會走完整個產生流程。
- **攻擊者**：要能在執行期間寫入使用者自己的 `platform/public/`，也就是同一個使用者，或已經能改這個 repo 的人。改動前一律跟隨 link；改動後只剩窗口內的競態和 hard link，所以這次是嚴格收緊，沒有退化。
- **排除與先例**：hard exclusion 8（理論上的競態）。D24（0011 traceability.md:61）在 4.2 版已明確把「在檢查和寫入之間放進的 link，或 hard link」記為殘留風險。
- **判定**：誤報，屬規格已接受的殘留。
- **嚴重度**：無。
- **信心**：2。
- **是否違反規格**：否，D24 已寫明。
- **最小修正**：不需要。如果日後要補，可以改成寫入暫存檔再 `rename`（對 `nlink` 也有效），但要另外確認它和 D24「link 的目標不變」及檔案權限的行為一致。

### SEC-10：step 2 的 `redirectsFiles` key 沒有限制範圍，而且只是子集

- **資料流核對**：成立。`run.mjs:44-49` 用 `join` 組路徑，只要求 key 集合包含 `scripts/generate-redirects.mjs`。
- **攻擊者**：要能改套件裡的 `dist/source.json`。這樣的人也能改 `bin` 和 engine，而它們在 hash 檢查之前就已經載入。TB1 的 Does not protect 已涵蓋這種情況。發佈時 X8（`publish.mjs:175`）要求 key 集合完全一致。隨機損毀只會讓 key 指向不存在的檔案，結果是 CW-E13。
- **排除與先例**：讀取 `/dev/zero` 或 FIFO 屬於 hard exclusion 1（DoS）。
- **判定**：誤報。
- **嚴重度**：無。
- **信心**：1。
- **是否違反規格**：否，L8 沒有要求集合完全一致。
- **最小修正**：不需要。

### SEC-11：step 2 的 hash 檢查和匯入之間有 TOCTOU

- **資料流核對**：這次 diff 裡沒有匯入。`loadRedirects()` 屬於 T-0087（L8）。engine 先載入是 0005 既有的行為。
- **攻擊者**：同一個使用者，在執行期間改寫套件目錄。TB1 的 Does not protect 明寫「someone who can change the package's files after the check」。
- **排除與先例**：hard exclusion 8；規格已接受的殘留。
- **判定**：誤報。
- **嚴重度**：無。
- **信心**：1。
- **是否違反規格**：否。
- **最小修正**：不需要。T-0087 實作時可以順便確認匯入和 hash 檢查之間沒有多餘的等待。

### SEC-12：gate 裡新增的子程序繼承完整環境，包括 OIDC 變數

- **資料流核對**：
  - `publish.mjs:108` 沒有指定 `env`，屬實。
  - 子程序跑的是常數程式碼，`SourceTextModule` 只解析、不執行，原始碼經由 stdin 傳入。
- **攻擊者**：要能改 HEAD 的程式碼，而 HEAD 的程式碼本來就能在 gate 裡拿到 token。另一條路是 `yaml` 的漏洞，那屬於 hard exclusion 9。
- **排除與先例**：0009 B1 的 Does not protect 已明寫；hard exclusion 7；precedent 3。
- **判定**：誤報。
- **嚴重度**：無。
- **信心**：1。
- **是否違反規格**：否。
- **最小修正**：不需要。

### SEC-13：副本保留了產生器的 CLI 區塊

- **資料流核對**：`generate-redirects.ts:655-658` 只在 `argv[1]` 以 `generate-redirects.ts` 或 `.js` 結尾時才進入 CLI 區塊。副本是 `.mjs`。`bin`、`check-publish.mjs`、`prepare-dist.mjs` 都不符合這個條件。
- **攻擊者**：沒有。沒有任何呼叫者能觸發它。
- **判定**：誤報。
- **嚴重度**：無。
- **信心**：1。
- **是否違反規格**：否。L6 要求副本就是去掉型別的產生器。
- **最小修正**：不需要。

### SEC-14：`redirectsFor` 不在執行期驗證 `primary`

- **資料流核對**：`generate-redirects.ts:409-412` 和 `source-layout.ts:119` 屬實。不過目前的呼叫者 `publish.mjs:194,197` 傳的是 `LOCALES` 和預設值；T-0087 和 fork:init 傳入的值都會先經過 D1、D6 的精確比對。
- **攻擊者**：沒有。呼叫者是受信任的程式碼；所謂存在性 oracle，只是讓本機使用者探測自己的檔案系統。
- **排除與先例**：hard exclusion 5。
- **判定**：誤報。
- **嚴重度**：無。
- **信心**：1。
- **是否違反規格**：否。
- **最小修正**：不需要。要加防禦性的 `LOCALES.includes` 也可以，屬於穩健性。

### SEC-15：`GAP` 的 regex 可能有災難性回溯

- **資料流核對**：成立（推理）。`publish.mjs:82` 的 `\/\*[^]*?\*\/` 可以跨越多個 `*/`，所以 k 個相鄰的註解大約有 2^(k-1) 種切分方式。`import` 後面接很多註解、但沒有 `(` 的時候，`:84` 和 `:152` 都會回溯到指數級。需執行：量測。
- **攻擊者**：只有 reviewed source。
- **排除與先例**：hard exclusion 1 和 16（Regex DoS）。
- **判定**：誤報，作為安全項不成立。是穩健性問題。
- **嚴重度**：無（穩健性 P2）。
- **信心**：1。
- **是否違反規格**：否。
- **最小修正**：註解的部分改成 `\/\*(?:[^*]|\*(?!\/))*\*\/`，比對方式就只有一種。一行就能改完，`:84` 和 `:152` 都會受益。

### SEC-16：測試 helper 寫到自己的暫存資料夾之外

- **資料流核對**：`create-wxl/test/publish.test.mjs:383-388` 屬實。
- **攻擊者**：要在共用的 `/tmp` 上預先放好 symlink，但 GitHub runner 是單一使用者，macOS 的 `$TMPDIR` 每個使用者各自一份，Linux 的 `protected_symlinks` 也會擋下。
- **排除與先例**：hard exclusion 11（只用於測試的檔案）。
- **判定**：誤報。
- **嚴重度**：無。
- **信心**：1。
- **是否違反規格**：否。
- **最小修正**：不需要。想清乾淨的話，可以在 `writeFile` 加上 `{ flag: 'wx' }`。

---

## 共用修法

| 修法 | 涵蓋 | 內容 | 必要性 |
|---|---|---|---|
| A | SEC-1、SEC-2、SEC-3 | 在值插入訊息的那一點用 `jsonValue` 或 `jsonStringifyEscaped`（`publish.mjs:89,109,119,181,405`；`challenge-numbers.ts:118`） | 選擇性（P2），讓 publish 路徑和 D10/D140 一致 |
| B | SEC-4、SEC-5、SEC-6、SEC-7 | `reachedModule` 加上 specifier 白名單，並要求 `target` 是 `git ls-files -s` 裡 mode 為 `100644` 或 `100755` 的檔案 | 選擇性（P2），讓 L7「outside the repository」和 TB1「with HEAD」真正成立 |
| C | SEC-15 | `GAP` 的註解改成不重疊的寫法 | 選擇性，穩健性 |

SEC-8 到 SEC-14 和 SEC-16 不需要修正。

## 清單外的發現

沒有發現新的安全缺陷。我額外檢查了以下幾處：

- **`redirectsFor` 對 archive 執行時會不會呼叫 git**：不會。完整模式只走 `generateFor`，`execFileSync` 只在 `--staged` 和 `indexPaths` 出現（`generate-redirects.ts:513,680`）。
- **`DYNAMIC_IMPORT` 能不能被繞過**：關鍵字不能用 Unicode 跳脫寫成，`import` 和 `(` 之間的空白、區塊註解、行註解都由 `GAP` 涵蓋。`Function` 或 `eval` 能載入程式碼，但那屬於 reviewed code（同 SEC-8）。
- **`hasSha256` 的路徑**：key 是絕對路徑時，`join` 不會重設到根目錄。讀取失敗時一律判為 CW-E13。
- **`.ts` 改名的 regex**：可能把字串常值裡的 `import './x.ts'` 也改掉，屬於行為正確性問題，沒有安全影響。

## 需要實際執行才能確認

- Windows 上的 `join` 正規化，以及寫出 `dist/redirects/` 之外（SEC-4）。
- Node ESM 怎麼解析 `%2e%2e`、`?`、`#`（SEC-6）。
- GitHub Actions runner 會不會解析 stderr 上的 workflow command（SEC-1）。
- `GAP` 的回溯時間量測（SEC-15）。
