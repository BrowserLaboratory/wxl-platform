# Epic 0011 收尾串連分析：候選關（by-attacker，靶場內容與 agent 位置）

HEAD `5ed433ca78e3f8028be38a5e41d60a918bc90cc1`，工作樹乾淨，全程唯讀。下面的路徑都相對於 checkout 根目錄。我沒有執行任何指令，所有判斷都來自讀檔。標「推論」的是我沒有直接看到程式碼證據、或只能依外部行為（git、shell、終端機、Claude Code）推論的步驟。

## 1. 讀了什麼

**讀完的檔案**
- 第 7 階段紀錄（`.proj.specs/0011-choosing-the-primary-locale/review/`）：
  - `security-T-0084.md`～`security-T-0090.md` 全文；
  - `security-T-0088-candidates.md`、`-filter.md`、`-rereview-1.md`、`-rereview-2.md`；
  - `security-T-0091.md`、`-candidates.md`、`-filter.md`、`-rereview.md`。
- spec 與 ADR：
  - `spec.en.md` 全文，其中 TB1–TB5 在 `:161-179`；
  - `traceability.md:390-430`，含 Trust boundaries `:395-411`；
  - `docs/adr/0005-security-review-expected-findings.md`；
  - `docs/agents/review.md`；
  - `.proj.specs/0010-primary-locale-layout/review/chain-analysis.md` 全文。
- 各票「候選票、已知但沒修、範圍外」的段落：
  - T-0084 `:575-605`
  - T-0086 `:380-503`
  - T-0087 `:500-544`
  - T-0088 `:555-634`
  - T-0089 `:250-341`
  - T-0090 `:410-425`
  - T-0091 `:240-357`
- HEAD 的程式碼：
  - 全檔：`scripts/create-translation.ts`、`.claude/skills/wxl-fork-init/SKILL.md`。
  - `scripts/generate-redirects.ts`：`:255-711`。
  - `scripts/challenge-numbers.ts`：`:40-154`。
  - `scripts/challenge-validate.ts`：`:55-150`。
  - `scripts/fork-init.ts`：`:678-713`、`:1450-1464`、`:1632-1661`、`:1690-1724`、`:1985-2034`，加上 grep 結果。
  - `scripts/pre-commit.sh`：`:100-210`、`:440-625`。
  - `.vitepress/source-layout.ts`：`:1-100`；`.vitepress/primary-locale.ts` 只看了 grep。
  - `.claude/skills/wxl-create/SKILL.md`：`:186-245`，加上 grep。
  - `README.md`：`:253-277`。

**沒讀或沒讀完的部分**
- `create-wxl/src/*`、`upgrade.mjs`：屬於 npm、封存檔、環境這個位置，交給另一位審查者，我沒有打開。
- `scripts/lib/`：HEAD 沒有這個資料夾（Glob 結果是空的）。
- `.agents/` 底下兩份 skill：沒有和 `.claude/` 那兩份逐位元組比對，只照紀錄採信它們相同。
- `.gitignore`：沒有打開，凡是引用 `dist/` 規則的地方，都取自 `security-T-0086.md:395`、`security-T-0090.md:29`。
- 其他：`runs-T-0091/*`、各份 code-review、stage8 紀錄、`spec.zh-TW.md`、traceability 的 K5 原文。

## 2. 原料表

位置是「哪份紀錄的哪一行」。程式的行號只在第 3、4 節引用，而且都是我在 HEAD 打開過的。

| id | 意思（一行） | 來源 |
|---|---|---|
| T84-SEC-1/2/3 | publish 的訊息沒有跳脫（發布端） | `security-T-0084.md:44`、`:70`、`:92` |
| T84-SEC-4～7 | `reachedModule` 在 Windows、符號連結、URL 解析、被 ignore 的檔案上的落差（發布端） | `security-T-0084.md:109`、`:129`、`:142`、`:159` |
| T84-SEC-9 | D24 先檢查後寫入的時間差，加上 hard link | `security-T-0084.md:185` |
| T85-C1 | UP-E04 引導老師改用 `--from` | `security-T-0085.md:46` |
| T85-C4/C5/C6 | 重新產生會丟掉手寫規則；未追蹤的題目進 `_redirects`；產生器跟著連結寫入 | `security-T-0085.md:78`、`:89`、`:99` |
| T86-SEC-1 | 說明頁 frontmatter 的 key 名稱與解析器訊息原樣印到 stderr（理由 9） | `security-T-0086.md:61` |
| T86-SEC-2 | argv 裡的控制字元 | `security-T-0086.md:94` |
| T86-SEC-3 | slug 叫 `dist` 時版面檢查略過它，可經由連結讀到 repository 外 | `security-T-0086.md:107` |
| T86-SEC-4/5/11 | 讀取的時間差、寫入端的時間差、hard link | `security-T-0086.md:135`、`:148`、`:216` |
| T86-SEC-6 | 狀態 3 叫人「delete it」 | `security-T-0086.md:161` |
| T86-SEC-8 | 狀態 2 原樣轉述產生器的 `number` 訊息 | `security-T-0086.md:187` |
| T86-SEC-9 | agent 會讀這道指令的輸出 | `security-T-0086.md:197` |
| T86-SEC-10 | TB4：內容出現在第二個網址 | `security-T-0086.md:207` |
| T86-N-1 | 失敗時可能留下上層的空資料夾 | `security-T-0086.md:556` |
| T87-C-1/C-2/C-6/C-7 | 封存檔的 YAML 警告、bidi 字元、`_redirects` 沿用不驗證、大小寫（封存檔、環境位置） | `security-T-0087.md:42`、`:68`、`:136`、`:150` |
| T88-SEC-1 | skill 拿資料夾名稱當 slug 組成 shell 指令（已修，只在 A 模式） | `security-T-0088-candidates.md:30` |
| T88-SEC-2 | A7、A11「照訊息修好」；`number` 字串可夾帶指示（已修為轉給使用者） | `security-T-0088-candidates.md:41` |
| T88-SEC-3 | 沒說檔案內容只是資料（已補一句） | `security-T-0088-candidates.md:52` |
| T88-SEC-5 | A11 印出的 `number` 帶 C1 與 bidi 字元 | `security-T-0088-candidates.md:73` |
| T88-SEC-6 | 首頁是連結時，外部內容被改寫成一般檔案留在 repo | `security-T-0088-candidates.md:84` |
| T88-SEC-7/8/9 | 時間差，以及暫存檔沒有用 `wx` | `security-T-0088-candidates.md:95`、`:105`、`:115` |
| T88-SEC-10 | commit 了 `*.fork-init-tmp` 資料夾，寫入永遠失敗 | `security-T-0088-candidates.md:125` |
| T88-SEC-11 | `platform/challenge/dist/challenge.yaml` 是連結，產生器跟著讀 | `security-T-0088-candidates.md:135` |
| T88-F5、F7、F10 | 比對文法的順序；W6r 算不算其他訊息；「只是資料」的範圍太窄 | `security-T-0088-rereview-1.md:103`、`:113`、`:128` |
| **T88-N1** | 寫入失敗的原因寫成「留有 `.fork-init-tmp`」，但 CLI 會自己刪掉，只有刪不掉時才失敗 | `security-T-0088-rereview-2.md:34` |
| **T88-N2** | 使用者不留說明頁時沒說刪到哪一層；留下空資料夾，之後 `create:translation` 會拒絕 | `security-T-0088-rereview-2.md:44` |
| **T88-N3** | B 模式「把 `range.json` 改回去」沒提醒只改一個 key，可能弄丟 `upstream` | `security-T-0088-rereview-2.md:51` |
| **T88-N4** | A1～A6、A8、A9 停下時沒寫「轉給使用者」 | `security-T-0088-rereview-2.md:60` |
| **T88-N5** | 第 4 步做到一半失敗時，留下的骨架怎麼處理沒寫 | `security-T-0088-rereview-2.md:67` |
| T88-known | 已知但沒修 1～8（首頁連結、tmp 資料夾、C1/bidi、`_redirects` 的提醒等） | `T-0088-…md:561-570` |
| **T89-SEC-1** | 狀態 3 時，使用者決定刪除前看到的資訊偏向刪除 | `security-T-0089.md:134` |
| T89-SEC-2 | 列不出內容時仍提供刪除 | `security-T-0089.md:152` |
| **T89-SEC-4** | 第 6 點「開始了但沒完成」包含狀態 1 | `security-T-0089.md:173` |
| **T89-SEC-5** | 刪除指令沒有規範（結尾斜線、shell 變數） | `security-T-0089.md:187` |
| T89-SEC-6/7 | epic 的 spec 可以讓 agent 不問；別的 session 的 gate 由使用者說了算 | `security-T-0089.md:203`、`:226` |
| T89-SEC-8、SEC-12 | 翻譯可能多出解法或 flag；沒完成的骨架可能被 commit | `security-T-0089.md:236`、`:287` |
| T89-N-1 | 空的 `<L>` 讓刪除路徑落到 `platform/challenge/<slug>` | `security-T-0089.md:90` |
| T90-SEC-4 | 新訊息提示去修權限 | `security-T-0090.md:127` |
| T90-SEC-6 | 競態下狀態 3 的訊息仍可能說錯 | `security-T-0090.md:162` |
| T90-附帶 | `.gitignore` 的 `dist/` 讓 git 忽略叫 `dist` 的題目與它的翻譯 | `security-T-0090.md:29` |
| T91-SEC-1 | B 模式 hook 擋下後由 agent 改 `range.json`（已補強為使用者自己改） | `security-T-0091-candidates.md:30` |
| **T91-SEC-2** | B 模式換主語系沒有 `yes`／`none` 的關卡 | `security-T-0091-candidates.md:43` |
| T91-SEC-3 | dry-run 清單分不出寫入和刪除（已補強為完整輸出原樣呈現） | `security-T-0091-candidates.md:54` |
| T91-SEC-4 | 「原本的全部參數」從樹裡推回，再組成 shell 指令 | `security-T-0091-candidates.md:71` |
| **T91-SEC-9** | 「只是資料」的範圍太窄（沒涵蓋 `challenge.yaml`、README、檔名、git 歷史） | `security-T-0091-candidates.md:133` |
| T91-SEC-10 | 檔名裡的換行可以偽造 dry-run 或 hook 的整行輸出 | `security-T-0091-candidates.md:144` |
| T91-SEC-15、SEC-16 | B 模式的手動工作沒有同意的問題；禁止繞過 hook 的前提太窄 | `security-T-0091-candidates.md:178`、`:187` |
| **T91-N-1** | B 模式建立的說明頁，事後刪除也不經 `delete` | `security-T-0091-filter.md:173` |
| T91-H1、H8、H12、H13 | 資料夾層級模糊；狀態 3 只留空資料夾；tmp 的說明不準；B 模式的四步 | `security-T-0091-rereview.md:33`、`:63`、`:81`、`:85` |
| spec 殘留 | hook 仍經由連結寫 `_redirects`；`dist` 能經由連結讀說明頁；說明頁的 key 原樣到終端機 | `spec.en.md:175-179`；`traceability.md:405-411` |

**必須合起來看的 11 項，各自的意思**
- **T-0088 N1～N5**：wxl-fork-init「出錯時」一節的五個措辭缺口，內容如上表。
- **T-0089 SEC-1、SEC-4、SEC-5**：wxl-create Step 8 刪除資料夾的三種偏誤：資訊偏向刪除、詢問範圍包含狀態 1、刪除指令沒有規範。
- **T-0091 SEC-2、SEC-9、N-1**：B 模式換主語系沒有同意的關卡；「只是資料」的範圍太窄；B 模式的刪除不經 `delete`。

我試過的組合列在第 4 節最後的表。

## 3. 候選串連

判準沿用 0010：一條串連算跨越信任邊界，要讓沒有該權限的人，在邊界另一側取得效果。

先說一件影響每一條的事：spec 的 TB1～TB5（`spec.en.md:163-173`）沒有一條是「靶場內容 → 照 skill 做事的 agent」或「靶場內容 → 老師機器上 repository 以外的檔案」。所以下面每一條都另外寫出它最接近的具名文字。

### CA-1：在資料檔夾帶給 agent 的指示，經 A11 或 `create:translation` 的訊息轉述給老師

- **前提**
  - 能把內容放進靶場的人，例如共同出題者、PR 作者。
  - 老師在 A 模式用 wxl-fork-init 換主語系。
  - 那份內容已經在老師的工作樹裡（在本機 checkout 了 PR 分支，或共同出題者直接 push），因為壞掉的宣告或說明頁會讓 CI 變紅。
- **逐步**
  1. 在任一題的 `challenge.yaml` 寫 `number: "<偽裝成修正步驟的文字>"`。
     - `scripts/challenge-numbers.ts:54` 用預設的 `parseYaml` 讀；`:118` 以 `JSON.stringify(e.value)` 嵌進訊息：C0 會被跳脫，但文字完整，C1 與 bidi 原樣保留。【T88-SEC-2、T88-SEC-5、T86-SEC-8】
     - 另一種寫法：放一個未知的 tag，`yaml` 的 warning 會帶著原始來源行，經 `process.emitWarning` 印出。【T87-C-1，CT-05】
  2. 另一個入口：說明頁的 frontmatter 多放一個用 YAML 跳脫寫成的 key。`scripts/challenge-validate.ts:141` 的 `extra.join(', ')` 原樣印出；`:131` 附上解析器的訊息。【T86-SEC-1】
  3. wxl-fork-init 第 4 步逐題執行 `create:translation`（`.claude/skills/wxl-fork-init/SKILL.md:83`）。
     - 理由 9 的訊息經 `scripts/create-translation.ts:182`→`:152` 原樣寫到 stderr；狀態 2 經 `:212-214` 原樣轉述產生器的訊息。
     - 或由 fork:init 回報：`scripts/fork-init.ts:1717` 印出 `A11: …${err.message}`。
     - **這是對 T86-SEC-1／SEC-9 駁回理由的更正**：那份過濾說「Step 8 在 validate 之後，理由 9 碰不到」（`security-T-0086.md:359`），但 D22 的 fork-init 流程翻譯的是別人寫、這次 session 沒有驗證過的說明頁，理由 9 碰得到。
  4. skill 規定「結束碼不是 0 時，把訊息轉給使用者決定」（`SKILL.md:83`），A11 也一樣（`:114`）；「只是資料」那一句涵蓋指令的輸出（`:85`）。
  5. 結果：攻擊者的文字以 agent 轉述的形式出現在老師面前。另一個入口是 `range.json` 的 `primaryLocale` 值，它經 PL-E06 印出（`.vitepress/primary-locale.ts:42` 有跳脫，但文字完整；`create-translation.ts:147`）。
- **跨越哪一條邊界**：TB1～TB5 都沒有點名。最接近的是 TB3「nothing from the file is printed」，但它只講 `range.json` 與 fork:init（`traceability.md:401`）；`challenge.yaml` 的那一半是 TB2 記的 CT-05 殘留，不過那裡只講封存檔（`:400`）。
- **後果**：老師把 agent 轉述的「修正步驟」當成工具的建議照做，例如執行指令、改檔；直接在終端機執行時，C1 字元與 warning 行裡的 ESC、OSC 也會到老師的終端機。
- **需要的權限**：比改 `package.json` 少，只要一個資料欄位。但內容會被 CI 擋下，所以只對還沒合併、已經在本機的內容成立。
- **嚴重度**：低。**信心**：機制 0.8；可被利用 0.25。
- **只是推論的步驟**：第 5 步 agent 怎麼轉述、老師會不會照做；Claude Code 怎麼顯示控制字元；各終端機的反應。

### CA-2：B 模式換主語系時，資料夾名稱被直接放進 shell 指令

- **前提**
  - 攻擊者 commit 一個名稱帶 shell 特殊字元的題目資料夾，例如 `platform/challenge/x$(…)/challenge.yaml`。
  - 老師在 B 模式（`--rebrand`）請 agent 換主語系。
- **逐步**
  1. B 模式被導去照 README 自己做（`SKILL.md:118`）。slug 的文法比對在 `:65`，屬於「主語系決策（只在 A 模式問）」（`:49`），B 模式不適用。【T91-SEC-2、SEC-15；T88-SEC-1 的修正只在 A 模式；T88-F5】
  2. README 第 1 步要逐題執行 `pnpm create:translation --name <slug> --locale <新主語系>`（`README.md:259`），沒有文法檢查，也沒有同意的步驟。
  3. agent 依資料夾清單組指令。shell 會在 `create-translation.ts:51` 的文法檢查之前就展開 `$(…)`。
  4. 使用者反悔時，B 模式的刪除不經 `delete`【T91-N-1】，刪除指令裡的同一個名稱會再展開一次。
- **跨越哪一條邊界**：TB1～TB5 都沒有點名；它在 spec「Skills」段（`spec.en.md:151-155`）的同意規則之外。0010 的 BA-1（老師自己貼上印出的名稱）是同一類，這裡換成 agent 自己組。
- **後果**：以老師的權限執行任意指令。
- **需要的權限**：比改 `package.json` 少，只要一個資料夾名稱。但這種名稱會被 `scripts/generate-redirects.ts:286-287` 拒絕，build、hook 與 CI 都會失敗，所以只對本機還沒合併的內容成立。
- **嚴重度**：低～中。**信心**：0.25。
- **只是推論的步驟**：agent 不加引號；Claude Code 的權限確認會不會擋下 `$(`。

### CA-3：B 模式把 README 當成操作指示

- **前提**：攻擊者改了靶場的 `README.md`「之後改主語系」一節（`README.md:255-263`）。這是只動文件的 PR。
- **逐步**
  1. B 模式明文叫 agent 照 README 做（`SKILL.md:118`）。A 模式在 `:63` 也要先讀 README，「接不接受代價」取決於 README 的內容。
  2. 「只是資料」那一句只列說明頁、`range.json` 與指令的輸出（`:85`），沒有 README。【T91-SEC-9、T88-F10】
  3. B 模式沒有任何同意的關卡。【T91-SEC-2、N-1】
  4. 禁止繞過 hook 的規則，前提只有「換主語系之後」（`:165-166`）。【T91-SEC-16】
- **跨越哪一條邊界**：TB1～TB5 都沒有點名。
- **後果**：agent 照被插入的步驟做事，例如安裝套件、改檔、跳過 hook，沒有逐項問老師。
- **需要的權限**：比改 `package.json` 少，只要改文件；文件 PR 往往審得最鬆。
- **嚴重度**：低～中。**信心**：0.2。
- **只是推論的步驟**：agent 會不會把 README 的句子當成指令來執行。

### CA-4：`dist` 加上連結：靶場外的說明頁經由翻譯與 hook 的 `git add` 提示被公開

- **前提**
  - 攻擊者追蹤一個符號連結 `platform/<P>/challenge/dist -> <靶場外有 index.md 的資料夾>`（我推論 `dist/` 只比對資料夾，所以連結本身不被 ignore）。
  - 攻擊者用 `git add -f` 加入 `platform/challenge/dist/challenge.yaml`。【T90-附帶】
  - 攻擊者知道老師機器上那個外部資料夾的相對路徑。
- **逐步**
  1. 版面檢查略過名為 `dist` 的路徑段（`.vitepress/source-layout.ts:17`、`:87`）。【T86-SEC-3、T88-SEC-11】
  2. A 模式換主語系：`dist` 符合文法（`SKILL.md:65`），缺新主語系的說明頁，被列進清單；老師回 `yes`（`:77`）。
  3. `create-translation.ts:161` 的 `isMissing` 只對最後一層做 `lstat`（`:89-96`）；`:177-178` 會跟著上層的連結讀到外部檔案。外部檔案若通過 `checkBrief`（`challenge-validate.ts:136-143`），就被寫成 `platform/<新>/challenge/dist/index.md`（`create-translation.ts:195-201`）。
  4. agent 翻譯這份外部內容，再交給老師確認（`SKILL.md:83`）。
  5. 老師 commit 時，`git add platform/` 會略過被 ignore 的檔案（推論）。hook 的 `--staged` 把 `dist` 的宣告算進去（`generate-redirects.ts:491-493`），報出缺主語系說明頁（`:543-545`），並印出 W6r「If a part exists but is not staged yet, git add it」（`:650`）。
  6. skill 叫 agent 告訴使用者 `git add` 那份檔案（`SKILL.md:111`）。git 拒絕被 ignore 的路徑並提示 `-f`（推論）。用了 `-f` 之後 commit、push。
- **跨越哪一條邊界**：違反 `spec.en.md:175-177`「after the layout check refused links there」；`traceability.md:406-408` 把讀取那一半記成殘留。T86-SEC-3 的過濾以「讀到的內容出不去」駁回（`security-T-0086.md:394-397`），這條串連補上了「出去」的路。
- **後果**：老師機器上 repository 以外的一份說明頁（例如另一個還沒公開的靶場的考題說明）以譯文的形式進入公開的 repository。網站不會建置它。
- **會打斷這條串連的地方**
  - index 裡 `platform/<P>/challenge/dist` 是連結，不是 `…/dist/index.md`（`generate-redirects.ts:495-496`），所以換主語系之前，每一次觸發 hook 的 commit 都會被 W6a 擋下。換主語系必須是 pull 之後的第一個 commit，否則老師會先看到。
  - 譯文會先給老師看。
- **需要的權限**：一個連結，加上一個用 `-f` 加入的檔案。
- **嚴重度**：低。**信心**：0.1。
- **只是推論的步驟**：git 的 ignore 與 `-f` 提示的行為；CI 會不會變紅。

### CA-5：首頁是連結，加上 `--site-name`：外部內容被寫成一般檔案再 commit

- **前提**：攻擊者追蹤 `platform/<L>/index.md -> 外部檔案`；老師執行 `--site-name`，而且沒有帶 `--primary-locale`。【T88-SEC-6；T88-known 第 1 項】
- **逐步**
  1. `fork-init.ts:1640-1641` 的 `statSync`、`readFileSync` 會跟著連結。
  2. 外部檔案要剛好有一行 `hero:` 下面的 `  name:`，才能通過 `:1650-1653` 的檢查。
  3. `writeAnchorFile` 用暫存檔加 `rename`，把連結本身換成內容是外部檔案的一般檔案（`:701-702`）。
  4. 這個檔案列在 Changed files 裡，老師照 Step 3 commit。
  5. 帶 `--primary-locale` 時，A11 會先以 PL-E07 擋下（`security-T-0088-filter.md:80-82`），所以只有單獨改網站名稱時成立。
- **跨越哪一條邊界**：TB3 的「links are refused」只涵蓋 `range.json`。
- **後果**：外部檔案的內容進入 repository，而且因為它就是首頁，會被建置並發布。
- **需要的權限**：一個連結。CI 會以 PL-E07 變紅，所以只對本機的內容成立。
- **嚴重度**：低。**信心**：0.15。
- **只是推論的步驟**：會有符合條件、而且值得外洩的外部檔案。

### CA-6：`_redirects` 是連結，D24 拒絕之後，文件引導改走 hook 那條沒有防護的路

- **前提**：攻擊者追蹤 `platform/public/_redirects`（或 `platform/public`）這個連結，指向老師可寫的位置。
- **逐步**
  1. fork:init 以 A11 拒絕（`generate-redirects.ts:394-401`→`fork-init.ts:1717`），`create:translation` 以狀態 2 拒絕（`create-translation.ts:209-216`）。skill 叫 agent 轉給使用者，並禁止把連結的目標複製進來（`SKILL.md:114`）。
  2. README 提供替代做法：自己編輯 `range.json`，commit 時由 hook 重新產生（`README.md:263`）。B 模式本來就被導到這條路（`SKILL.md:118`）。
  3. stage 了 `range.json` 就會觸發 hook（`pre-commit.sh:107`、`:140`）。`--staged` 不做 `refuseLinkedTarget`（`generate-redirects.ts:679-695`）。
  4. `cp "$WORK/expected" "$REDIRECTS"` 會寫穿連結（`pre-commit.sh:608`），`git add` 照原樣 stage 那個連結（`:609`）。
- **跨越哪一條邊界**：spec 明文接受這個殘留（`spec.en.md:178-179`），0010 的 I-S6-20 也已記錄。這次新增的是：D24 的拒絕加上 README 的替代做法，把老師導向那條沒有防護的路。
- **後果**：repository 以外的檔案被截斷，覆寫成轉址規則，例如老師的 shell 設定檔，或 `.git/config`。內容只來自 slug（已過文法）與固定字串，所以不會變成程式執行，是資料毀損與 DoS。
- **需要的權限**：一個連結，不必改 `package.json`。build 會因 D24 失敗，所以只對本機的內容成立。
- **嚴重度**：低。**信心**：機制 0.6；情境 0.2。
- **只是推論的步驟**：`cp` 跟隨目的端連結的實際行為；覆寫既有檔案時保留執行權限。

### CA-7：從樹裡推回「原本的全部參數」，再組成 shell 指令

- **前提**：攻擊者把 `SITE_ORIGIN`、網站標題或 `package.json` 的 author 改成含 `$(…)` 的值。
- **逐步**
  1. skill 要求帶齊「原本的全部參數」（`SKILL.md:105`），但 `range.json` 沒有記這些值，agent 只能去讀樹。【T91-SEC-4】紀錄上的證據是 OLD.md:16，我沒有打開。
  2. agent 用雙引號組出 `--site-name "…"` 之類的參數。
  3. dry-run 這一步不需要同意，而且最先執行（`SKILL.md:123`）。
- **跨越哪一條邊界**：TB1～TB5 都沒有點名。
- **後果**：任意指令在 dry-run 階段就被執行。
- **需要的權限**：改的是 `package.json` 的 author 或 TS 原始檔，不比改 scripts 少；只是審查時比較不顯眼。標題裡的 `$(` 會直接顯示在網站上。
- **嚴重度**：低。**信心**：0.15。
- **只是推論的步驟**：agent 從檔案取值，並且原樣放進雙引號。

### CA-8：dry-run 輸出原樣轉述，加上檔名偽造的整行

- **前提**：B 模式；攻擊者加一個檔名帶換行、內容含「wxl」的檔案。
- **逐步**
  1. residual inventory 與 Changed files 都原樣印出路徑（`fork-init.ts:2013`、`:2019-2021`）。
  2. T91-SEC-3 的補強要求把完整輸出原樣給使用者看，但沒有要求放進 code block（`SKILL.md:123`）。【T91-SEC-10】
  3. 檔名裡可以偽造 `[i]` 行，或一個假的 `📋 … run` 區塊。
  4. A9 的 `[i]` 警告也原樣印出 config 那一行（`fork-init.ts:1457`）。
- **跨越哪一條邊界**：沒有具名邊界；削弱的是 `SKILL.md:132`「看到輸出之後才算同意」。
- **後果**：老師回 `run` 時，看到的是被偽造的清單；偽造的文字也會進入 agent 的上下文。
- **需要的權限**：一個怪檔名，在 PR 裡看得到。
- **嚴重度**：資訊～低。**信心**：0.15。
- **只是推論的步驟**：A 模式的 Changed files 只有固定錨點，我沒有核對；Claude Code 怎麼顯示換行。

### CA-9：B 模式手動還原時弄丟 `upstream`，接著有人建議 `--from <commit>`

- **前提**：老師在 B 模式手動改回 `range.json`，或共同出題者刪掉 `upstream`。
- **逐步**
  1. `SKILL.md:111` 要使用者兩次都自己改，但沒提醒只改一個 key。【T88-N3】
  2. 少了 `upstream` 時升級回 UP-E04，引導帶 `--from`。【T85-C1】這一步我沒有打開 `upgrade.mjs`，只依 `security-T-0085.md:46-55`。
  3. 一個沒有寫入權的外人建議 `--from <刻意挑的 commit>`。這是 0006 B1 已接受的殘留。
- **跨越哪一條邊界**：TB1～TB5 都沒有點名；落在 0006 B1、B3 的 Does not protect 裡。
- **後果**：被挑選的 base 遮住上游的修正，或在乾淨合併時刪掉老師加的行。
- **需要的權限**：外人只要給一個建議，是權限最低的入口。但第 1 步要靠老師自己失誤。
- **嚴重度**：低。**信心**：0.15。
- **只是推論的步驟**：第 1 步會發生。

## 4. 試過但不成串連的組合

| 組合 | 斷在哪一步 |
|---|---|
| T89-SEC-1/4/5 × T86-SEC-3/6（`dist` 加狀態 3 加刪除） | 現在無法判斷目標時改以結束碼 1 拒絕（`create-translation.ts:102-109`、`:165-172`）；目標是連結時 `lstat` 看得到，同樣是結束碼 1（`:104`、`:166`）。狀態 1 一律不問刪除（wxl-create `SKILL.md:229`）；狀態 3 的處理（`:210`、`:219`）已經收緊。剩下的只有競態（排除 #8），git 也不記錄目錄權限 |
| T88-N2 × T89-SEC-4 | 留下的空資料夾之後只會換來結束碼 1「already exists」，不會被詢問刪除（`SKILL.md:229`）；只是麻煩 |
| T88-N1 × T88-SEC-10 × T91-SEC-7 | commit 的 tmp 若是連結，CLI 刪的是連結本身（`fork-init.ts:684-693`）；若是資料夾，寫入就失敗。skill 禁止 agent 自己刪檔或改權限（`SKILL.md:138`）。結果只有可用性問題 |
| T88-N4 × 攻擊者的文字 | A1、A6、A8 的停止訊息都是固定文字（`fork-init.ts:1342-1356`、`:1584-1592`、`:1677-1687`），裡面沒有攻擊者可控的內容；帶有樹內文字的只是 `[i]` 警告（`:1457`、`:1698`），已併入 CA-8 |
| T88-N5 × T91-N-1 × T89-N-1 | 都是沒有攻擊者的操作風險：slug 與語系都通過了文法和清單比對（`create-translation.ts:51`、`:55`）；空變數造成的錯誤刪除是 agent 自己的錯，沒有攻擊者能控制的那一步 |
| T91-SEC-2/9/N-1 用在 A 模式 | 寫入、刪除、正式執行各有單獨的同意關卡（`SKILL.md:77`、`:98`、`:132`） |
| 時間差與 hard link（T84-SEC-9、T86-SEC-4/5/11、T88-SEC-7/8/9、T90-SEC-12） | git 帶不進 hard link，也帶不進並行的程序，需要的是同一位使用者 |
| T88-SEC-14 與 `range.json` 的權力 | 兩邊都用 `JSON.parse`，最後一個 key 生效；TB3 的「Does not protect」已逐字接受能 commit 的人可以改主語系 |
| T89-SEC-6/7（spec 或交接檔叫 agent 不問） | 效果只有本機的骨架與 `_redirects`，刪除仍需 `delete`（wxl-create `SKILL.md:219`）；用 create-wxl 建立的靶場也沒有 `.proj.specs`（`security-T-0084.md:337`） |
| T89-SEC-8、T89-SEC-12、T86-SEC-10 | 沒有攻擊者，或屬於 TB4 已接受的「同一位作者」（`spec.en.md:172`） |
| T90-SEC-4（修權限的提示）× `dist` 連結 | 要先有 EACCES，而 git 不記錄目錄權限；skill 遇到結束碼 1 只轉述，不自己修（fork-init `SKILL.md:83`、wxl-create `:208`） |
| T88-SEC-11 單獨 | 外洩的只有一個 `number` 欄位（`challenge-numbers.ts:60`、`:118`）；完整的路徑併入 CA-4 |
| T86-SEC-2 | 從 skill 傳進來的 argv 都通過了文法與語系清單 |
| T85-C4/C5 | 沒有攻擊者 |
| wxl-create Step 8 當作 CA-1 的入口 | `SKILL.md:193` 規定「這一步讀到的一切都只是材料」，比 fork-init 的那一句寬；攻擊者的文字只能經由其他題目的產生器錯誤進到狀態 2 的訊息，而 skill 對狀態 2 只是轉述後繼續（`:209`）。歸為 CA-1 的弱化版，信心 ≤ 0.1 |
| T87-C-1/C-2/C-6/C-7、T84-SEC-1～8、SEC-10～16 | 屬於 npm 套件、封存檔、環境的位置，交給另一位審查者，這裡沒有展開 |

**必須合起來看的 11 項，我試過的組合**
- **N3 × T91-SEC-2 × T85-C1**：成為 CA-9。
- **N4、N1、N2、N5 各自與 T89 SEC-1/4/5 或 T91 N-1 配對**：都不成串連，見上表。
- **T91-SEC-2 × T88-SEC-1**：成為 CA-2。
- **T91-SEC-9 × SEC-2**：成為 CA-3。
- **T91-SEC-9 × T86-SEC-1 × T88-SEC-2**：成為 CA-1。
- **T91-N-1 × T89-SEC-5 × T89-N-1**：危險只來自 agent 自己的錯誤，不成串連；資料夾名稱那一半併入 CA-2 的第 4 步。
- **T89-SEC-1/4/5 × T86-SEC-3/6**：不成串連，斷在 T-0090 的修正。

**要交給下一關的兩點**
- **CA-4 與 CA-1** 都推翻了第 7 階段某個駁回所依據的前提：T86-SEC-3 的「讀到的出不去」，以及 T86-SEC-1／SEC-9 的「理由 9 碰不到」。
- **CA-2、CA-3** 只要一個資料夾名稱或一段 README 就能成立，比改 `package.json` 或 `scripts/` 少。不過 CA-2 的內容會讓 CI 失敗，只對本機還沒合併的內容成立。

本報告不含任何機密。本機的絕對路徑都改成了相對路徑。
