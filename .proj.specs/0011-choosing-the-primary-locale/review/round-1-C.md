<!-- Round 1, axis C. Reviewer output verbatim (harness-reviewer); only absolute worktree paths are shortened. -->

# Epic 0011 第 1 輪對抗式審查：完整性軸（C）

**審查範圍**：工作目錄裡的 `.proj.specs/0011-choosing-the-primary-locale/spec.en.md`（blob a8ce8df）與 `traceability.md`（blob 1498f8a），HEAD 6951273。依凍結的 prompt.md 執行。兩份檔案全文都讀過。

**比對過的程式與文件**：
- `scripts/fork-init.ts`、`scripts/generate-redirects.ts`、`scripts/challenge-numbers.ts`、`scripts/create-challenge.ts`
- `scripts/challenge-validate.ts` 的 frontmatter regex、`scripts/pre-commit.sh` 的 watched paths
- `.vitepress/{locales,primary-locale,source-layout}.ts`
- `create-wxl/src/{run,run-shared,pristine,questions,argv,upgrade,merge-apply,upgrade-report,publish}.mjs`、`create-wxl/bin/create-wxl.mjs`
- `create-wxl/test/setup-questions.test.mjs`、`create-wxl/test/upstream-config.test.mjs`
- 0006 traceability 的 Merge table
- `README.md`、`README.en.md`、`GLOSSARY.md`、`.gitattributes`
- wxl-create 與 wxl-fork-init 兩棵 skill 樹
- T-0040、T-0041

---

## P1

### C-1　「If D10 changes」的替換清單不完整
- **位置**：traceability.md:70-71。依賴選項 A、卻沒列進清單的地方：
  - traceability.md:77（0005-S1 `deps.redirects`/`packageDir`）、:81（0004-S1 `redirectsFor?`）、:82（0010-S24 新 export）
  - :264-266、:275（Overridden contracts：Package and publishing、step 9 P5、0004 T3 的 A11、generator 註解）
  - :288-289（TB1、TB2）
  - :159-162（「A11 last」、「range.json and then `_redirects` are written」）
  - :354 F12、:355 F13、:365 H4「A7 is reported, not A11」
  - :423 C9「A10 and A11」、:445 constraints「`redirectsFor` first」
  - spec.en.md:33-39、:55-56（US4）、:203（Testing「real generator」）、:228-229（Further Notes 的 dynamic import）
- **違反**：prompt 要求審查「If D10 changes」是否完整；C 軸要求每列都能追溯。
- **證據**：清單原文是「only these are replaced: D11–D12; rows R1–R12; AC-5, AC-6, AC-9; stage 8's checks marked (D10)」。但上面這些位置都直接寫著 A11、`redirectsFor` 或「generator runs on the teacher's machine」。另外選項 B 寫「fork:init as in A」，所以在 B 之下 R10–R12 與 AC-9 不會被替換，和「R1–R12 都替換」矛盾。在 C 之下 A11 不存在，但 F12、F13、H4、C9 仍要求它。
- **影響**：使用者若選 B 或 C，照清單只改列出的項目，F12、F13、H4、C9、seam 表、TB 表與 spec 散文都會留著選項 A 的行為，tickets 會實作出不存在的 A11。
- **信心**：高
- **建議**：清單按選項分開列出。B 時改寫哪些（R1–R9、AC-5、AC-6、TB1、TB2、0005-S1、Package 列），C 時另外改寫哪些（R10–R12、AC-9、A11、F12、F13、H4、C9、檢查與寫入順序、0004-S1）。spec 散文也要列。

### C-2　README「Moving to the locale folders」那句 UP-E06 沒有 C 列
- **位置**：README.en.md:279、README.md:270；traceability.md:415-424（C1–C10）。
- **違反**：constraints（traceability.md:447-448）要求「Each ticket carries the document rows of the behaviour it ships, so `main` never describes something it does not do」。
- **證據**：README.en.md:279 原文：「A range whose `range.json` has no `upstream` field upgrades only with `--from <version>`; without it `pnpm range:upgrade` stops with UP-E06 (`upstream`) until epic 0011.」README.md:270 有同義的中文句。D14 把這個情況改成 UP-E04。C2 只涵蓋「The setup record and the primary locale」一節（README.en.md:242-252），C5 只涵蓋 upgrade 一節。同一節的 step 7（README.en.md:276，手動加 `"primaryLocale": "en"`）也沒有對應列，雖然現在可以改用 `fork:init --primary-locale en`。
- **影響**：出 D14 的那張 ticket 不會改這句，README 會繼續寫 UP-E06。
- **信心**：高
- **建議**：新增一列 C11，涵蓋兩份 README「Moving to the locale folders」的 UP-E06 句與 step 7。

---

## P2

### C-3　C5 沒要求改寫 R4 那一行出現條件的現有描述
- **位置**：traceability.md:419 C5；README.en.md:227、README.md:220。
- **證據**：README 目前寫「When the upgrade is from an old-layout upstream version…, the report's R4 adds a line: run `pnpm redirects:generate`」。D13 與 G5 讓這一行在乾淨合併時也會出現，條件是 M12 處理了 `_redirects`。C5 只寫「a conflict … is settled by `pnpm redirects:generate`」，沒要求這句改成新的出現條件。
- **影響**：README 對 R4 那一行何時出現的描述會不完整。
- **信心**：中
- **建議**：C5 加一句：R4 那一行在雙方都改過 `_redirects` 時也會出現。

### C-4　D13 對「雙方都改過 `_redirects`」有兩個不等價的定義，G 列缺邊界
- **位置**：traceability.md:37 D13；:379-382 G5–G8。
- **證據**：D13 寫「printed when both the range and upstream changed … since the base, i.e. when 0006's M12 handled that path」。0006 traceability.md:229-237 的 M12 要求「b, o, t present, no two ≡」。
  - o ≡ t ≢ b（雙方改成一樣）時走 M4，照「i.e. M12」不印；照「both changed」要印。
  - range 刪了 `_redirects`（M7）、target 沒有它（M8）、base 沒有它（M9）時，三種寫法都沒說。
  - G7 只列「only in the range, only in the target, or in neither」。
- **影響**：兩位實作者可能對 o≡t 的情況寫出相反的結果，測試也不會發現。
- **信心**：中
- **建議**：刪掉其中一個定義（建議留「M12 處理了該路徑」），G7 補上 o≡t、M7、M8、M9。

### C-5　0005「每個 flag 都給了的互動模式」沒有對應列
- **位置**：traceability.md:262（Overridden contracts 的 Setup questions）、:307-321（Q 區）；0005 traceability.md:280；create-wxl/test/setup-questions.test.mjs:580-614。
- **證據**：0005 規則是「Interactive with every flag given: no question in the first pass; the summary is shown.」既有測試給了五個舊 flag，腳本答案是 `['n', '', '', '', '', '', 'y']`，並斷言第一題就是 S6。依 D2「first pass asks only questions whose flag was not given」，沒有 `--primary-locale` 時 S7 會先問，這個測試會壞。Overridden contracts 只列了 order、second pass 與 summary，沒列這一條；Q 區也沒有「互動、五個舊 flag 都給、沒有 `--primary-locale`」這一列。
- **影響**：既有契約被默默改掉；「every flag」是否包含 `--primary-locale` 也沒有定論。
- **信心**：高
- **建議**：加一列 Q18 寫明期望（首輪只問 S7），並把 0005:280 列入 Overridden contracts。

### C-6　無效的 `--primary-locale` 值碰上 `--no-setup` 或 `upgrade` 時，CW-E02 帶哪個 token 沒有列
- **位置**：traceability.md:305-308（Q2、Q4、Q5）；create-wxl/src/argv.mjs:108-114、:141-143；run.mjs:90-98。
- **證據**：Q4、Q5 只用合法值。依照現有結構，值的檢查在 argv 迴圈內（如同 `--lang`），create-only 與 `--no-setup` 的衝突檢查在迴圈之後。所以 `upgrade --primary-locale fr` 會帶 `fr`，不是 `--primary-locale`；`--no-setup --primary-locale fr` 也帶 `fr`。這兩個組合矩陣裡沒有。
- **影響**：測試只會釘住合法值；這個優先順序是實作時隨便決定的。
- **信心**：中
- **建議**：Q4、Q5 各補「值無效」的子案例，寫明 token。

### C-7　`range.json` 含無效 UTF-8 時，不改動其他 byte 的承諾沒有列
- **位置**：traceability.md:31 D7、:248（Type × boundary 只寫 non-ASCII）、:349 F7。
- **證據**：D7 寫「every other byte stays」。fork-init 的其他錨點檔用 latin1 讀，以保留無效 UTF-8（fork-init.ts:1383-1389 的 T4）。`readPrimaryLocale` 用 utf8 讀，字串裡的無效 byte 照樣能 parse，所以這個狀態是 build 會接受的。實作若用 utf8 讀寫 `range.json`，無效 byte 會變成 EF BF BD。
- **影響**：不改動其他 byte 的承諾在一個可達的輸入下會失效，矩陣裡沒有測試抓得到。
- **信心**：中
- **建議**：F7 加入「字串值內含無效 UTF-8 byte」。

### C-8　編輯表各列沒有寫順序，也不互斥
- **位置**：traceability.md:139-145；F8 :350、F9 :351。
- **證據**：
  - 第 1 列「a member `primaryLocale` with any value」與第 5 列「already `"en"`」同時涵蓋 `"primaryLocale": "\u0065n"`（parse 後等於 `en`，但 bytes 不同），哪一列優先沒寫。
  - 重複鍵時，最後一個等於 `en`、前一個不等於，也是同樣問題。
  - F8 只列 `"zh-TW"`、`5`、`null`、`"fr"`，沒有物件或陣列值，例如跨多行的 `{ … }`。
- **影響**：F9 的「bytes 與 mtime 不變」可能和第 1 列的改寫互相衝突。
- **信心**：中
- **建議**：寫明檢查順序（先比 parse 後的值），F8 補物件與陣列值。

### C-9　「空物件」那一列與「empty」的意思不明
- **位置**：traceability.md:144、:248。
- **證據**：第 4 列是「from `{` to `}` becomes the three-line form」，三行形式是 LF 加兩格縮排。CRLF 或 tab 檔裡的 `{\r\n}` 會變成混用換行，表格沒說要不要沿用檔案自己的格式（第 2 列有說）。Type × boundary 寫「empty」，F7 寫 `{}`；0 byte 的檔案屬於 A10 的「not JSON」還是第 4 列，也沒寫。
- **影響**：空物件在 CRLF 或 tab 檔裡要不要沿用原格式，以及 0 byte 檔屬於哪一列，都沒有定論。
- **信心**：中
- **建議**：F7 補 CRLF 與 tab 的空物件，以及 0 byte 檔。

### C-10　F10 宣稱覆蓋 A10 第 5 種錯誤，卻沒有能觸發它的具體輸入
- **位置**：traceability.md:155、:352 F10。
- **證據**：F10 是「each A10 case but the fourth」，所以包含第 5 種「could not be edited」。但依照編輯表，任何能 parse 的物件都會被正確編輯，矩陣沒給出會產生不一致結果的輸入。
- **影響**：第 5 種錯誤只能靠注入才測得到；不然 F10 這一部分沒有輸入可測。
- **信心**：低
- **建議**：寫明靠注入一個錯的編輯函式來觸發，或者把第 5 種從 F10 移出、改用 code review 驗收。

### C-11　`--dry-run` 碰上 A10 或 A11 拒絕的情況沒有列
- **位置**：traceability.md:354 F12。
- **證據**：F12 只寫會變的檔案要列出、不寫入。dry-run 下 generator 拒絕（R11 那些情況）或 `range.json` 不能用（F10）時，是 tree error 還是只列出，沒寫。現有 fork-init 的檢查在 dry-run 也會回傳 tree error。
- **影響**：dry-run 遇到拒絕時要回 tree error 還是照樣列出檔案，實作者只能自己猜。
- **信心**：中
- **建議**：F12 補「dry-run × A10/A11 拒絕 → 同一個 tree error、exit 1」。

### C-12　寫入順序與 `range.json` 寫入失敗的狀態沒有列
- **位置**：traceability.md:161-162、:355 F13；fork-init.ts:1514-1524、:1574-1651。
- **證據**：spec 寫「`range.json` and then `_redirects` are written after every other file」。現在的程式在 A 模式那段寫入區塊之後才寫 deploy workflow，要照 spec 就得調整。F13 只涵蓋「write failure at `_redirects`」，沒有「`range.json` 寫入失敗」：此時其他檔已寫入、`_redirects` 還沒寫。也沒有一列檢查 deploy.yml 排在 `range.json` 之前。
- **影響**：寫入順序與中途失敗後的狀態沒有測試釘住。
- **信心**：中
- **建議**：F13 補 `range.json` 寫入失敗後的重跑；加一列檢查寫入順序含 deploy workflow。

### C-13　工作目錄有未追蹤或被 ignore 的題目時，A11 的結果沒有列
- **位置**：traceability.md:35 D11、:335-336 R10-R11、:436 V3；README.md:161；generate-redirects.ts:245-262（includeSlug，D67）。
- **證據**：
  - `redirectsFor` 依 D11 讀的是工作目錄；hook 與 CI 的 guard 只算 index（D67）。
  - README.md:161 寫明，未追蹤、`number` 還沒填的草稿會讓 `redirects:generate` 拒絕，這時 fork:init `--primary-locale` 會出 A11 tree error。R11 只列 duplicate number、no home、page outside。
  - 草稿有 `number` 時，fork:init 寫出的 `_redirects` 會包含草稿，與 CI 不一致；V3 的「commit passes the hook with no further change to `_redirects`」在這個狀態下不成立。
- **影響**：老師常見的工作狀態下，fork:init 會被拒絕或寫出和 CI 不一致的檔案，矩陣裡沒有測試。
- **信心**：中
- **建議**：R10/R11 補「未追蹤草稿，有 number / 無 number」的期望，並說明與 index 版本不一致時，由 hook 在 commit 時修正。

### C-14　`_redirects` 本身路徑的狀態沒有列
- **位置**：traceability.md:251、R5 :330、R10 :335、T8 :395；generate-redirects.ts:432-438；fork-init.ts:633-665。
- **證據**：
  - `isExcluded` 排除 `public/`，所以 layout check 看不到 `platform/public/_redirects` 是 symlink。
  - `writeRedirects` 用 `writeFileSync`，遇到 symlink 會寫穿到目標（create:translation 走這條路）；fork:init 的 `writeAnchorFile` 則是用 rename 把連結本身換掉。
  - 是目錄時，fork:init 會在寫入階段才失敗。
  - `platform/` 不存在時，`checkSourceLayout` 的 `lstatSync` 會拋出原生的 ENOENT。
  - 以上狀態在 R、T 區都沒有。
- **影響**：三個寫入點（fork:init、create:translation、create-wxl P5）遇到同一種路徑狀態時行為不同，矩陣沒有釘住。
- **信心**：中
- **建議**：Type × boundary 的 `_redirects` 列補 symlink、目錄、`platform/` 不存在，並各自寫明期望。

### C-15　換主語系之後題目缺新主語系說明頁的中途狀態沒有列
- **位置**：spec.en.md:230-232（Further Notes）；traceability.md:416 C3、:388 T1、:203-207 reason 5/7。
- **證據**：Further Notes 宣稱「fork:init --primary-locale on a range whose challenges lack a brief in the new primary locale succeeds」。這是對的：numericRules 會用 fallback，不會拋錯。但 R10 沒有這個狀態。換過之後 create:translation 的 `--locale <新 P>` 會碰到 reason 5，`--locale <舊 P>` 會碰到 reason 7，T 區沒有這個中途狀態的列。
- **影響**：Further Notes 與 C3 的說法沒有測試支撐。
- **信心**：中
- **建議**：R10 補「部分題目缺新 P 說明頁 → exit 0，規則用 fallback」；T1 補換過主語系後的 reason 5/7 範例。

### C-16　create:translation 的目標語系資料夾不存在時沒有列
- **位置**：traceability.md:391-397（T4–T9）、:438 V5。
- **證據**：`platform/<L>/` 或 `platform/<L>/challenge/` 不存在時（例如老師刪了整個翻譯語系），寫入要不要建出父資料夾、之後 build 與 `challenge:validate` 會不會過，都沒有列。V5 只刪了一份說明頁。
- **影響**：目標語系資料夾不存在時，命令與 build 的結果沒有釘住。
- **信心**：中
- **建議**：T4 補「目標語系資料夾不存在」。

### C-17　說明頁含相對連結、圖片或附屬檔時的結果沒有列
- **位置**：traceability.md:40 D16、:190（status 0 輸出）、T5 :392。
- **證據**：status 0 的輸出宣稱「one that has no counterpart in platform/<L>/ fails the build」，spec.en.md:126 也這樣寫，但沒有任何 T 或 V 列驗證「含相對連結或圖片的 skeleton 會讓 build 失敗」。說明頁資料夾裡有 `index.md` 以外的檔案時（skeleton 只複製 `index.md`），也沒有列。
- **影響**：輸出裡對老師的承諾沒有驗收出口。
- **信心**：中
- **建議**：T5 加一個含 `./x.png` 或站內連結的來源，期望 status 0，build 報出該連結。

### C-18　`_redirects` 寫入失敗（不是 generator 拒絕）沒有列，seam 也無從注入
- **位置**：traceability.md:42 D18、:83 0011-S1、T8 :395、T9 :396。
- **證據**：T8 只有 generator 拒絕。`writeRedirects` 寫入時遇到 EACCES 屬於 status 2 還是 3，沒有寫；create:challenge 的做法是任何 throw 都算 2。seam 只有 `writeFile?`，T9 的「creating the folder fails」也沒有 `mkdir` 可以注入。
- **影響**：這種失敗的結束狀態沒有定義，T9 的第一種情況也難以寫成測試。
- **信心**：中
- **建議**：T8 補 `_redirects` 寫入失敗 → status 2；seam 加入 `mkdir?`，或寫明 T9 怎麼注入。

### C-19　`--name=` 與 `--locale=`（空的 inline 值）沒有列
- **位置**：traceability.md:202-203 reason 2/3。
- **證據**：空字串屬於「no `--name`」還是「outside the slug grammar」沒寫。create-challenge.ts:116 對空字串給的是 Missing。
- **影響**：空值會印哪一種訊息，實作者只能自己決定。
- **信心**：低
- **建議**：T1 補這兩個案例。

### C-20　frontmatter 結尾行的邊界沒有列
- **位置**：traceability.md:209 reason 9、:230-231 版面規則；challenge-validate.ts:59。
- **證據**：regex `\n---\n?` 會把 `--- `（尾端空白）或 `----` 當成結尾線。這時「the closing fence's line」指的是整行，還是 regex 比對到的 `---`？空的 frontmatter `---\n---\n` 會讓 lazy match 一路延伸到內文裡的 `---`。T5 只有「a `---` line in the body」。
- **影響**：TODO 段落可能插進錯的位置。
- **信心**：中
- **建議**：T5 補這三種來源，並寫明期望的 bytes。

### C-21　reason 7「no primary-locale brief file」沒涵蓋 `index.md` 是目錄的情況
- **位置**：traceability.md:207。
- **證據**：layout check 會把名為 `index.md` 的目錄當成目錄遞迴進去，不會擋。這時是 reason 7 還是讀檔時的錯誤，沒寫。
- **影響**：這種情況的結束狀態沒有定義。
- **信心**：低
- **建議**：T1 補這個案例。

### C-22　H 區「P by default」分不出兩種狀態；翻譯首頁是目錄或 symlink 也沒列
- **位置**：traceability.md:362 H1、:364 H3。
- **證據**：
  - 「by default」可以是「沒有 `range.json`」，也可以是「有 `range.json` 但沒有 `primaryLocale`」。後者正是 epic 前 create-wxl 建的靶場的常見狀態（`{"upstream": …}`），而 A10 在這裡會讀檔。
  - 翻譯首頁存在但是目錄或 symlink 時，「rewritten when it exists」沒有涵蓋；現有程式用 existsSync 加 readFileSync，會拋出 EISDIR。
- **影響**：最常見的舊靶場狀態沒有明確的列。
- **信心**：低
- **建議**：H1/H3 拆成這兩種狀態。

### C-23　AC-10 的「exactly when」和 H7 矛盾
- **位置**：spec.en.md:179-180；traceability.md:368 H7。
- **證據**：AC-10 寫「succeeds exactly when the primary locale's home page exists and every existing home page can be rewritten」。但 H7 在兩頁都正常時也會因 A10 失敗；A1、A6 等既有檢查也一樣。
- **影響**：AC 的文字和它涵蓋的列不一致。
- **信心**：中
- **建議**：AC-10 改成「…且沒有其他 tree error（含 A10）」。

### C-24　R8 沒寫適用模式，也沒寫 generator 何時 import
- **位置**：traceability.md:333 R8、:288 TB1；bin/create-wxl.mjs:82-91。
- **證據**：step 2 的檢查在 upgrade、`--no-setup`、建立 zh-TW 靶場時都會跑，這些模式根本用不到 generator，是否也回 CW-E13 沒有列。現在的 engine 是先 import 再驗 hash。generator 要在 bin 階段 import（失敗會讓 source 變 null），還是在 P5 才 import，沒寫。TB1 說「checked before use」。
- **影響**：用不到 generator 的模式會不會被擋下，以及 hash 驗證和 import 的先後，都沒有定論。
- **信心**：中
- **建議**：R8 按模式列出，並寫明 import 與 hash 驗證的先後。

### C-25　R3 與 Q14 交叉的狀態沒有列
- **位置**：traceability.md:36 D12、:317 Q14、:328 R3。
- **證據**：D12 的前提是「The archive has no range.json」。Q14 說明 archive 可以帶 `range.json`（只能透過 CREATE_WXL_COMMIT）。這時若 archive 的 `range.json` 是 `en`、老師選 zh-TW，`_redirects` 會是 `en` 的版本而且已經過期，R3 照規則仍保留 archive 的 bytes。
- **影響**：限於測試用的 override，但這個狀態沒有寫明。
- **信心**：低
- **建議**：寫明這是 CREATE_WXL_COMMIT 下可接受的殘餘風險。

### C-26　wxl-create Step 8（K4）幾個分支沒有列
- **位置**：traceability.md:43 D19、:407 K4；`.claude/skills/wxl-create/SKILL.md` Step 4 item 6、Step 7 完成摘要、檔末的 Verification 清單。
- **證據**：
  - Step 4 item 6 預設翻譯可能已經存在，這時選單會不會排除它，還是必然碰上 status 1 而停下？
  - 「stop」是停掉整個 skill，還是只停這一個語系？
  - gate 沒有乾淨（wxl-verify 迴圈用完次數）時，Step 8 跳過，這點沒寫。
  - `challenge:validate` 失敗時要不要重試。
  - 翻譯之後要不要重跑 Step 7 的 gate。
  - 完成摘要與檔末 Verification 清單要不要加上翻譯檔。
- **影響**：agent 照 skill 走時，這些分支各自會怎麼做，沒有依據。
- **信心**：中
- **建議**：K4 補上這些分支。

### C-27　T-0041 結案沒有任何列或 constraint
- **位置**：traceability.md:44 D20、:443-449（constraints）；T-0041 frontmatter `status: pending`。
- **證據**：stage 1 的決定是「T-0041 is taken」，但沒有任何列要求更新 T-0041 的 status 或寫 Comments。
- **影響**：tracker 會一直留著一張已經被這個 epic 吸收的 pending 票。
- **信心**：中
- **建議**：加一條 constraint 或一列，在 Step 1/7 改成用文字的那張 ticket 裡把 T-0041 結案。

### C-28　create:translation 在其他作業系統上的行為沒有列
- **位置**：traceability.md:186-193 的 `<path>`。
- **證據**：
  - 在 Windows 上用 `path.join` 會產生反斜線，輸出的路徑格式沒寫。
  - 不分大小寫的檔案系統上，`platform/en/challenge/Door-is-open/` 已存在時，reason 8 的 lstat 在 macOS 會命中、在 Linux 不會；Linux 上會再建出一個資料夾，接著 slug 錯誤 → status 2。
- **影響**：同一棵樹在不同作業系統上的結果不同。
- **信心**：低
- **建議**：T4 寫明路徑一律用 `/`；T3 補大小寫不同的既有資料夾。

---

**合計：P0 0、P1 2（C-1、C-2）、P2 26（C-3 到 C-28）**
