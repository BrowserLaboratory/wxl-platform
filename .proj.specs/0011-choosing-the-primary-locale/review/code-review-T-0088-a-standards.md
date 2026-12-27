# T-0088 第 6 階段審查原文：第 1 輪，塊 A，Standards

`harness-reviewer` 在 2026-12-27 對 `24f2536..53e0de2` 所寫的原文，由父 session 用程式從對話紀錄逐字取出。只改了三處形式：拿掉傳遞時每行加上的兩格縮排、去掉行尾空白、把本機的絕對路徑換成相對路徑（worktree 根目錄寫成 `<worktree>`，審查包所在寫成 `<scratchpad>`）。摘錄與處置在 [code-review-T-0088.md](code-review-T-0088.md)。

---

# Standards 面向審查：`--primary-locale`（base 24f2536 → HEAD 53e0de2）

**範圍：** 只看 `scripts/fork-init.ts`、`tests/unit/scripts/fork-init.test.ts`。manifest 寫明 working tree 與 index 都乾淨、沒有 untracked 檔，所以範圍就是兩個 commit 的變更。檔頭（1–58 行）還沒提到新旗標，你已知道，這裡不報。

**總結：** 檔案邊界守住了。靜態 import 仍只有 `node:*` 與 `yaml`；新增的 `isDeepStrictEqual` 也來自 `node:util`。產生器改用動態 import，create-wxl 的 X10 只檢查產生器副本，不檢查引擎，所以不受影響。主要問題有三類：
- 既有註解因這次變更變成假話（V1–V8）。
- 錯誤模型偏離既有慣例（V10、V11）。
- 幾個測試可能假綠，或斷言少於測試名稱宣稱的內容（V13–V18）。

測試測試檔的列號換算：檔案列號 = diff 列號 + 4590。

---

## 一、違規（repository 規則、既有慣例、註解屬實）

### 既有或新增註解與程式不符

**V1｜`scripts/fork-init.ts:527-528`｜`treeError` 的說明已經是假話**
- **規則：** 註解必須屬實。spec「Overridden contracts」表明確點名這一段：「`scripts/fork-init.ts`, comment on `treeError`: only `parseForkInitArgs` throws」要改成「`runForkInit` also throws when its caller gives a primary locale and no `redirectsFor`」。
- **證據：** 註解寫「a throw — only `parseForkInitArgs` throws (`ForkInitArgError`)」。但 1229-1231 新增了 `throw new Error('runForkInit needs opts.redirectsFor when args.primaryLocale is given')`。
- **影響：** 讀者會以為 `runForkInit` 永遠不會 throw，呼叫端（例如 create-wxl）就可能少包一層 try。
- **信心：** 高
- **嚴重度：** medium
- 這段不在檔頭。如果這也排在下一塊，請確認。

**V2｜`scripts/fork-init.ts:457`｜「validated last」已經不成立**
- **證據：** `// --site-name (T40, then T41): validated last, after --origin, per the argument check order.` 現在 461-467 的 `--primary-locale` 排在它之後驗證，461 行自己也寫「validated last of all」。兩個註解都說自己是最後一個。
- **影響：** 改檢查順序的人會被誤導。
- **信心：** 高
- **嚴重度：** low

**V3｜`scripts/fork-init.ts:376-380`｜T50 註解漏列新旗標**
- **證據：** 「--rebrand together with any of --host, --origin, --site-name is an argument error」。386 行已經把 `--primary-locale` 加進 `conflicting`。
- **信心：** 高
- **嚴重度：** low

**V4｜`scripts/fork-init.ts:1498-1501`｜anchor 模式區塊開頭的 T3 描述已經是假話**
- **證據：** 「A mode: only the identity anchors (A1–A9, traceability.md) and the workflow … every file outside A1–A9 and the workflow is byte-identical (T3)」。現在帶 `--primary-locale` 時還會寫 `range.json`（A10）與 `_redirects`（A11）。spec 的 Overridden contracts 也把 0004 T3 改成「also A10 and A11」。
- **影響：** 這段是 anchor 模式寫入範圍的主要說明，維護者會依它判斷哪些檔可能被改。
- **信心：** 高
- **嚴重度：** medium

**V5｜`scripts/fork-init.ts:116-117`｜`primaryLocale` 欄位說明講得太滿**
- **證據：** 「undefined => neither file is touched」。rebrand 模式的全樹文字替換只排除根目錄的 `range.json`（1477-1484），`platform/public/_redirects` 仍會經過 `transformText`。測試檔 5448 行自己也寫「--rebrand may rewrite any text file, so nothing is claimed for `_redirects` there」，和這個說明互相矛盾。
- **影響：** 實務上 `_redirects` 多半不含上游 slug 或敏感 key，所以通常不會被改，但說明是全稱句。
- **信心：** 中
- **嚴重度：** low

**V6｜`scripts/fork-init.ts:1928-1929`｜「ships this file without the others」只對一半**
- **證據：** 註解寫「create-wxl, which ships this file without the others, never runs `main` and never passes the flag」。但 `create-wxl/src/publish.mjs:228-240` 現在會把產生器及其閉包打包成 `dist/redirects/`，`run-shared.mjs:185-187` 也會呼叫 `redirectsFor`。真正的事實是：`./generate-redirects.ts` 這個相對路徑在 `dist/fork-init.mjs` 旁邊不存在。「never passes the flag」屬實（`questions.mjs:255` 明寫 primary locale「the engine is never given」）。
- **影響：** 讀者會誤以為 create-wxl 不帶產生器。
- **信心：** 中
- **嚴重度：** low

**V7｜`scripts/fork-init.ts:1243-1246`｜`applyEdit` 的編碼說明沒跟上**
- **證據：** 「`encoding` defaults to `utf8` (the manifest and the config are both always-valid-UTF-8 sources); doc-anchor files pass `latin1`」。
  - config 早就改傳 `'latin1'`（1683），這部分在 base 就已過時。
  - 這次新增的 A10、A11 也傳 `latin1`（1689-1690）。
  - `prev` 改成 `string | null`，但沒說明 `null` 代表新檔。
- **信心：** 高
- **嚴重度：** low

**V8｜`scripts/fork-init.ts:561-562`｜`firstLineEnding` 的說明只講 manifest**
- **證據：** 說明是「T4/T11: the manifest's line ending」，現在 1213 行也拿它決定 `range.json` 空物件展開時用的換行。
- **信心：** 高
- **嚴重度：** low

**V9｜`scripts/fork-init.ts:1833`（另見 1305、1928）｜註解沒照檔案既有寬度換行**
- **證據：** 1833 行在舊段落前面接了一句「A10's refusals come before the first write.」，整行約 140 字元。同一段其他行與全檔都在約 100 字元處換行。
- **信心：** 高
- **嚴重度：** low

### 錯誤模型與 Node 慣例

**V10｜`scripts/fork-init.ts:1653-1657`｜A11 把任何例外都包成 tree error**
- **規則：** 檔案既有錯誤模型（1506-1509、1522-1524，T2）：不是本函式自己的檢查所造成的讀取失敗，一律不攔、直接拋出。spec 本身也寫「A read that fails for another reason is not caught」。
- **證據：**
  ```ts
  try {
    redirectsNext = utf8AsLatin1(redirectsFor!(root, args.primaryLocale))
  } catch (err) {
    return treeError(`A11: ${REDIRECTS_REL}: ${(err as Error).message}`)
  }
  ```
  產生器的拒絕一律是普通 `Error`（`generate-redirects.ts:329`、`344`、`397`、`400`），沒有專屬類別。所以 EACCES、EIO，甚至產生器裡的 TypeError，都會變成 exit 1 的「A11: …」，看起來像樹的狀態問題。
- **次要影響：** Node 的 fs 錯誤訊息帶絕對路徑。`AnchorWriteError` 的說明（696-704）刻意「never Node's own message (which would embed the absolute `projectRoot` path)」，這裡破了這個慣例。另外，若丟出的不是 `Error`，`.message` 會是 `undefined`。
- **說明：** spec L11 只要求產生器的拒絕訊息照錄，沒要求吞掉所有例外。
- **信心：** 中
- **嚴重度：** medium

**V11｜`scripts/fork-init.ts:1916`、`1965`｜`main` 改 async 後用 `void main()`**
- **證據：** `runForkInit` 不是檢查造成的例外（例如 T2 的 EISDIR）原本是同步拋出，一定 exit 1。現在會變成 unhandled rejection，exit code 取決於 Node 的 `--unhandled-rejections` 設定。若 `NODE_OPTIONS` 帶 `--unhandled-rejections=warn`，程序只印警告就 exit 0。create-wxl 的 bin 用的是 `main().catch(...)`（`create-wxl/bin/create-wxl.mjs:149`）。
- **影響：** 失敗可能被當成成功；只在特殊 Node 設定下才會發生。
- **信心：** 中
- **嚴重度：** low

**V12｜`scripts/fork-init.ts:1935`｜F16 訊息印出 Node 的原始錯誤訊息**
- **證據：** `ERR_MODULE_NOT_FOUND` 的訊息含絕對路徑。這是 spec F16 指定的格式（`<message>`），所以只記為和 V10 同一條慣例的衝突，供裁決。
- **信心：** 高
- **嚴重度：** low

### 測試：假綠、假紅、斷言少於宣稱

**V13｜`tests/unit/scripts/fork-init.test.ts:5498-5505`｜`L10: already right` 沒斷言 exit code，會假綠**
- **證據：** 這個測試只檢查 `_redirects` 的 treeState 沒變，以及 `changedFiles` 不含 `_redirects`。如果這次執行回傳 tree error，`changedFiles` 是 `[]`、樹也沒變，測試照樣通過。同檔其他 L10 案例都有 `expect(result.exitCode, result.message).toBe(0)`。
- **信心：** 高
- **嚴重度：** medium

**V14｜`tests/unit/scripts/fork-init.test.ts:5621-5632`｜`dryRunAgrees` 沒鎖住成功案例，會假綠**
- **證據：** `if (real.exitCode === 0) expect(dry.changedFiles).toContain(REDIRECTS_REL)`。'created'、'edited'、'range.json already equal'、'no platform/public yet' 這四個應該成功。若實跑與 dry-run 一起退化成同一個 tree error，測試仍然綠。
- **信心：** 高
- **嚴重度：** medium

**V15｜`tests/unit/scripts/fork-init.test.ts:5516-5530`｜`refusesTree` 不知道拒絕的原因**
- **證據：** `reason` 由同一個 `generatedFor` 算出，只斷言 `not.toBe('')`。測試名稱宣稱的拒絕原因（duplicate number、沒有 number、沒有主語系首頁、頁面在語系資料夾外、舊版面）都沒被斷言。fixture 若因別的原因被拒（例如版面檢查先擋下），五個案例都會綠。
- **信心：** 中
- **嚴重度：** low

**V16｜`tests/unit/scripts/fork-init.test.ts:5366-5369`｜FIFO 子程序繼承了 `NODE_OPTIONS`**
- **證據：** `spawnSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], { encoding, timeout })` 沒有傳 `env`。同檔的 `runCli`（4824-4825）與 `runCliWithTsx`（5766-5767）都會刻意 `delete env.NODE_OPTIONS`。
- **影響：** 在 CI 或老師環境設了 `NODE_OPTIONS` 時可能假紅。
- **信心：** 低
- **嚴重度：** low

**V17｜`tests/unit/scripts/fork-init.test.ts:5433-5437`｜依賴 Node 實作細節，可能假紅**
- **證據：** 這個測試要成立，`isDeepStrictEqual` 必須在 20,000 層巢狀時遞迴爆 stack。若某版 Node 把它改成迭代式，或 `NODE_OPTIONS` 帶了較大的 `--stack-size`，就不再拒絕，測試轉紅。spec 承認這是「the one input known to reach it」，所以這是已接受的脆弱點。這裡只記錄它是跨 Node 22/24 的平台風險。
- **信心：** 中低
- **嚴重度：** low

**V18｜`tests/unit/scripts/fork-init.test.ts:5665-5674`｜「from any half-done state」名稱講得太滿**
- **證據：** 建出來的狀態是：只有 `range.json` 或 `_redirects` 已是終態，其他錨點仍是原廠。真正 T55 寫入失敗後的半成品正好相反：其他檔都已寫入，A10/A11 還沒。真實情況由 F15 的 `failsAt`（5678-5711）覆蓋，這個測試的名稱宣稱多於它實際驗證的。
- **信心：** 中
- **嚴重度：** low

**V19｜`tests/unit/scripts/fork-init.test.ts:5034`｜`NO_MODES` 宣告了但沒人用**
- **證據：** `/** Mode bits stop neither root nor Windows. */ const NO_MODES = NO_LINKS || process.getuid?.() === 0`。全檔只有這一處出現 `NO_MODES`。
- **信心：** 高
- **嚴重度：** low

**V20｜`tests/unit/scripts/fork-init.test.ts:5755-5762`｜`isolatedGit` 的隔離比 repo 既有 helper 弱，註解講得太滿**
- **規則：** 既有慣例 `tests/__helpers__/preCommitRepo.ts:34-37`、`112-122` 的 `isolatedEnv` 會移除所有繼承來的 `GIT_*`，理由是「so an outer hook cannot point them at the real repository」。
- **證據：** 新 helper 只刪 `GIT_DIR`、`GIT_INDEX_FILE`、`GIT_WORK_TREE`。`GIT_CONFIG_PARAMETERS`、`GIT_CONFIG_COUNT`（外層 `git -c` 帶進來的）、`GIT_OBJECT_DIRECTORY`、`GIT_COMMON_DIR` 等都會漏進 fixture。註解宣稱「no user or system configuration」，但 `GIT_CONFIG_PARAMETERS` 帶進來的設定仍然有效。這也和既有 helper 重複。
- **影響：** 在 hook 或外層 git 程序裡跑測試時，fixture 的 git 可能被外部設定影響。
- **信心：** 中
- **嚴重度：** low 到 medium

**V21｜`tests/unit/scripts/fork-init.test.ts:5024` 起｜不照檔案既有的結構慣例**
- **證據：** 全檔其他測試都放在 `describe(...)` 群組裡（300 到 4864 行全是）。新區塊大約 100 個 `it` 放在檔案最上層，沒有群組。
- **影響：** 報告與篩選（`-t`）較難依群組操作，和檔案慣例不一致。
- **信心：** 高
- **嚴重度：** low

**V22｜`tests/unit/scripts/fork-init.test.ts:5586`｜格式小問題**
- **證據：** `['--primary-locale', 'en', ]` 多了一個逗號與空白。
- **信心：** 高
- **嚴重度：** low

---

## 二、Smell（判斷題，依 smell-baseline）

**S1｜Duplicated Code／Shotgun Surgery｜`tests/unit/scripts/fork-init.test.ts:5047-5123`、`5734-5753`**
- 新的 `put`、`tempRoot`、`treeState`、`treeBytes` 和同檔既有的 `writeFixture` 內部 `w`、`listFiles`、`snapshotTree`、`pinMtimes`（64-95、130-135）做同一類事情。新版多看了連結與資料夾。
- `localeCliFixture` 手寫了產生器的 import 閉包清單（`scripts/generate-redirects.ts`、`scripts/challenge-numbers.ts`、`.vitepress/locales.ts`……），和 `tests/__helpers__/preCommitRepo.ts:71-89` 的 `COPIED_FILES` 是同一份知識。產生器只要多一個 import，兩處都得改，否則 L10 CLI 與 F16 會轉紅。
- **信心：** 高
- **嚴重度：** low 到 medium

**S2｜Duplicated Code｜`scripts/fork-init.ts:1225`、`1930`**
- `(root: string, primary: Locale) => string` 這個函式型別寫了兩次，可以抽成一個型別別名（例如 `RedirectsFor`）。
- **信心：** 高
- **嚴重度：** low

**S3｜Duplicated Code｜`scripts/fork-init.ts:1569` 與 `1214`**
- 新檔內容 `{\n  "primaryLocale": …\n}\n` 和空物件展開成 `{${eol}  "primaryLocale": ${literal}${eol}}` 是同一個形狀，在兩處各組一次。
- **信心：** 中
- **嚴重度：** low

**S4｜Primitive Obsession／可見度｜`scripts/fork-init.ts:88`；測試 `5042`**
- `type Locale` 沒 export，卻出現在 export 的 `ForkInitArgs.primaryLocale` 與 `runForkInit` 的 `opts.redirectsFor` 簽章裡。
- 測試只好寫 `type PrimaryLocale = NonNullable<ReturnType<typeof parseForkInitArgs>['primaryLocale']>` 來推回型別。另一種做法是像 `preCommitRepo.ts:61` 那樣，從 `.vitepress/locales` 匯入型別。
- **信心：** 高
- **嚴重度：** low

**S5｜Message Chains／action at a distance｜`scripts/fork-init.ts:1307`、`1688-1691`、`1821`**
- `let writePrimaryLocale = () => {}` 在外層宣告，在 anchor 分支裡被重新指派成閉包，再到 deploy 區塊之後呼叫。寫入順序靠一個可變閉包串起來，讀的人得跨約 500 行才能看懂。
- 另一種寫法是把 `rangeWrite`、`redirectsNext`、`redirectsRaw` 提到外層，直接在 1821 行寫入。
- **信心：** 中
- **嚴重度：** low

**S6｜Mysterious Name｜`tests/unit/scripts/fork-init.test.ts:5032`、`5357`**
- FIFO 測試用 `it.skipIf(NO_LINKS)`。FIFO 不是連結，真正的條件是「Windows 沒有 mkfifo」。
- **信心：** 高
- **嚴重度：** low

**S7｜重複斷言｜`tests/unit/scripts/fork-init.test.ts:5162-5163`**
- `refusesLocale` 先用 `toBe` 比對完整訊息，又 `toContain(LOCALES.join(', '))`，第二個斷言已被第一個涵蓋。
- **信心：** 高
- **嚴重度：** low

---

## 三、查過、沒有問題的部分

- **跨平台：**
  - F15 的 `failsAt` 用資料夾擋住暫存檔名，root 與 Windows 都會失敗（EISDIR 或 EPERM），不依賴權限位元。
  - L13 在 Windows 用 junction；libuv 的 `lstat` 會把 junction 當成連結，產生器會照預期拒絕。
  - 真正的檔案連結測試在 Windows 上 skip。
  - F16 的 regex 只比對檔名，Windows 的反斜線路徑也吻合。
- **create-wxl 打包：** 引擎的靜態 import 仍只有 `node:*` 與 `yaml`（60-76 行）。create-wxl 的 X10 動態 import 檢查只套用在產生器副本（`publish.mjs:153`），不套用在引擎。
- **GLOSSARY 用詞：** 新註解與訊息用的 primary locale、locale list、short link、range，都和 GLOSSARY 一致。
- **在老師的靶場裡跑：** 測試都靠自建 fixture，複製的檔案在靶場裡也都存在，沒有只在上游 tree 才成立的假設。

相關檔案：
- scripts/fork-init.ts
- tests/unit/scripts/fork-init.test.ts
- tests/__helpers__/preCommitRepo.ts
- scripts/generate-redirects.ts
- create-wxl/src/publish.mjs
