# Changelog

All notable changes to **Web eXploitation Laboratory (WXL)** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## 💥 [4.0.0] - 2026-12-11

> 每個語系的頁面搬進自己的語系資料夾，主語系由 `range.json` 決定，題目宣告獨立成 `challenge.yaml`。上游網站的根網址換成繁體中文，英文搬到 `/en/`；用 `npm create wxl` 建立的靶場執行 `pnpm range:upgrade` 就會搬家，英文仍留在根網址。直接 fork 的靶場要照 README「搬到語系資料夾」自己搬。

### ✨ 新增 (Added)

- 語系資料夾與主語系：每個語系的頁面放在自己的語系資料夾 `platform/<語系代號>/`，設定紀錄 `range.json` 的 `primaryLocale`（`en` 或 `zh-TW`）決定哪個語系放在根網址，其他語系的網址以語系代號開頭。每道題目只需要主語系的說明頁，翻譯可以沒有。用這一版 `npm create wxl` 建立的靶場，主語系是繁體中文；要讓英文放在根網址，自己在 `range.json` 加上 `"primaryLocale": "en"` 並 commit。`range.json` 讀不了、頁面放在語系資料夾之外、說明頁與題目宣告對不起來時，建置會停下，訊息以 PL-E01 到 PL-E18 開頭；README「搬到語系資料夾」列出每個錯誤碼該怎麼處理。 ([#93]、[#95])
- `pnpm range:upgrade` 會替還在舊版面的靶場搬家：
  - 只要有一個頁面不在任何語系資料夾裡，升級就先把這些頁面移進 `platform/en/`，把每份英文說明頁的題目宣告寫成 `platform/challenge/<slug>/challenge.yaml`，再把上游的修改合併到新路徑。
  - 三個條件都成立時，升級才在 `range.json` 寫入 `"primaryLocale": "en"`，讓英文留在根網址：從舊版面的上游版本升級、靶場本身搬了家、`range.json` 還沒有 `primaryLocale`。已經記下的值不會被改。
  - 報告多出 R6，逐行列出搬過的路徑；有寫入 `primaryLocale` 時也會多一行說明。從舊版面的上游版本升級時，R4 多一行要求執行 `pnpm redirects:generate`，因為 `_redirects` 依靶場的主語系產生；注意項目有 UP-A12 時，R4 再多一行說明它是預期的，照它的說明重新執行 `pnpm fork:init`。翻譯說明頁的題目宣告因為老師的修改而和英文說明頁不同時，報告列出 UP-A16，`challenge.yaml` 採用英文說明頁的值。
  - 說明頁的 frontmatter 無法逐行拆成 `challenge.yaml` 時，升級在寫入任何檔案之前停下，繁中訊息是 `UP-E14：靶場 無法搬到語系資料夾版面（frontmatter）："<路徑>"；它的前置資料無法逐行拆成 challenge.yaml。請讓每個頂層鍵從第 0 欄自成一行、鍵與鍵之間不用錨點或別名，commit 之後再執行 upgrade。` 原因可能是某個 key 本身是集合或別名，或用了 `!!binary`、`!!timestamp`、`!!merge`、`!!set`、`!!omap` 這類 YAML 1.1 的明確標籤。請照訊息處理。
  - 升級後請看報告的 R6 與 `range.json`。檢查 `_redirects` 的測試讀的是 git index，所以跑 `pnpm test` 之前要先 `git add -A`；stage 之後，報告裡的還原指令（`git checkout -- . && git clean -fd`）就不能再撤銷這次升級。想保留還原的機會，測完用 `git reset -q` 取消 stage（不會動到檔案）。
  ([#93]、[#105]、[#107])
- 攻擊紀錄匯出格式的參考頁有了繁體中文版，繁中使用手冊的筆記頁改連到它；上游的 `_redirects` 因此多一條 `/zh-TW/reference/*  /reference/:splat  302`。 ([#101])
- 繁體中文是主語系的靶場，舊的 `/zh-TW/…` 網址會回到根網址。在 Cloudflare Pages 上靠 `_redirects` 的三種規則：`/zh-TW/` 一條、`platform/zh-TW/` 的每個頂層頁面各一條、每個放有頁面的頂層資料夾各一條；其他舊網址，以及其他主機上的所有舊網址，由找不到頁面的那一頁處理。`platform/public/zh-TW/` 底下的檔案照自己的網址提供，但有兩種例外會被規則轉走：放在與頁面資料夾同名的資料夾底下（例如 `platform/public/zh-TW/guide/…`），以及路徑正好是某個頂層頁面的名稱（例如 `platform/public/zh-TW/challenges`）。升級或合併到這一版之後，要重新產生 `_redirects` 才有這些規則：執行 `pnpm redirects:generate` 再 commit 結果。 ([#95])

### 🔄 變更 (Changed)

- 沒有語系偏好的學習者，留在他打開的網址的語系；以前打開英文頁時，只要那一頁有繁體中文的翻譯，就會被帶過去。語系偏好是另一個語系的學習者，打開主語系的頁面時，那一頁有那個語系的版本就仍會被帶過去。 ([#95])
- 題目清單頁的標題與標題下面那一行，改取自該頁 frontmatter 的 `title` 與 `subtitle`（不是 `description`）；以前固定顯示英文的「Challenges」與「Choose a challenge to begin」。沒有 `title` 就沒有標題，沒有 `subtitle` 就沒有那一行，兩種情況都不會有警告。上游的兩個清單頁已經加上 `subtitle`；自己另外寫的清單頁要自己補。 ([#97])
- pre-commit hook 改以主語系為準，會擋下四種 commit，它們在 CI 也會失敗：題目缺主語系的說明頁、說明頁沒有對應的 `challenge.yaml`、`challenge.yaml` 沒有主語系的說明頁、頁面放在語系資料夾之外。hook 的訊息以 `an English brief` 與 `a Traditional Chinese brief` 指稱說明頁。 ([#95])
- `pnpm redirects:generate`、pre-commit hook 與 CI 會拒絕不合文法的 slug（`^[a-z0-9]([a-z0-9-]*[a-z0-9])?$`：小寫英數字與連字號，頭尾不能是連字號），也拒絕全是數字、而且等於另一道題目補零後永久編號的 slug。 ([#95])
- `pnpm create:challenge` 依靶場的主語系產生題目：說明頁寫在 `platform/<主語系>/challenge/<slug>/index.md`（frontmatter 只有 `title` 與 `layout`），題目宣告寫在 `platform/challenge/<slug>/challenge.yaml`；以前兩者都寫在 `platform/challenge/<slug>/index.md`。舊版面的靶場執行它會先以 PL-E08 停下，不寫入任何檔案。 ([#95])
- `pnpm challenge:keygen` 遇到不能用的 `challenge.yaml`（不是單一個 YAML mapping）會停下：印出 `[<slug>]` 加上 PL-E14 的訊息，以 1 結束，排在它後面的題目都不處理。 ([#95])
- `pnpm test:smoke` 需要用 `WXL_SMOKE_PAGES=1 pnpm build` 做出的建置。`smoke-fixtures/` 成為保留的資料夾名稱，正式建置不會發布語系資料夾裡 `smoke-fixtures/` 底下的頁面。 ([#95])
- 根目錄的相依套件 `yaml` 固定在 `2.9.0`，與 create-wxl 相同。 ([#95])
- 只在上游執行的測試，現在把略過的理由寫進測試標題（`[skipped: not upstream: …]`），靶場與 fork 的測試輸出看得到為什麼略過。新增的語系完整性測試也只在上游執行，靶場自己的頁面可以不翻譯。 ([#101])
- `quality-gates.yml` 與 `release.yml` 裡跑根目錄測試的 job，checkout 改為取完整歷史（`fetch-depth: 0`），因為上游專用的測試要讀 `v*` tag。靶場的 CI 也會取完整歷史，老師不需要做任何事。 ([#95])

### 🐛 修復 (Fixed)

- 題目清單與首頁的介面文字，在靜態 HTML 與 hydration 之後都用頁面的語系；以前繁中清單的搜尋框提示與按鈕標題會停在英文。清單與首頁的日期改以 UTC 的日期顯示，不同時區看到的是同一天。 ([#97])
- pre-commit hook 的三項修正：
  - 只把翻譯的說明頁資料夾移出 index（`git rm -r --cached`）的 commit 現在會成功，`_redirects` 裡該語系的規則改指向主語系的頁面；以前 hook 會中止。
  - 某個語系的說明頁資料夾（`platform/<語系代號>/challenge/`）底下沒有任何檔案被追蹤時，hook 會逐一列出裡面沒被追蹤的說明頁。
  - hook 在未追蹤提醒與擋下 commit 的訊息裡印出名稱時，控制字元、`"` 與 `\` 會跳脫。
  ([#99])

### 🔒 安全性 (Security)

- 發布流程（`docs/agents/release.md`）只用完整的 40 碼 SHA 與完整的 ref 名稱指稱 release commit。`publish-npm.yml` 檢查 tag 的 commit 是否在 `main` 上時，先確認 `refs/remotes/origin/main` 存在，再只和它比對。這兩個檔案只在上游生效，靶場與 fork 不需要做任何事。 ([#103])

### 💥 Breaking Changes

- **上游網站的根網址換成繁體中文**：不帶語系代號的網址（`/challenge/<slug>/`、`/guide/…`）以前開英文頁 → 現在開繁體中文頁，英文搬到 `/en/…`，沒有加 redirect。
  遷移方式：存了上游英文網址的書籤與教材連結，請改成 `/en/…`。 ([#95])
- **頁面一律放在語系資料夾，舊版面的靶場建置不起來**：頁面以前直接放在 `platform/` 底下（英文）與 `platform/zh-TW/`（繁中） → 現在每一頁都要在 `platform/<語系代號>/` 裡，否則建置以 PL-E08 停下。
  遷移方式：用 `npm create wxl` 建立的靶場，執行 `pnpm range:upgrade`（用 3.0.0 建立的靶場第一次升級改用 `npx --yes create-wxl@latest upgrade`），升級會搬家並記下 `"primaryLocale": "en"`，根網址維持英文。直接 fork 的靶場，照 README「搬到語系資料夾」（README.en.md 的 "Moving to the locale folders"）的八個步驟自己搬：先合併新版，把語系資料夾以外的頁面搬到 `platform/en/`，把題目宣告寫進 `challenge.yaml`，改清單與首頁的 import 與 prop，改首頁連結，搬相依檔，在 `range.json` 加上 `"primaryLocale": "en"`，執行 `pnpm build`；建置通過後把結果（包含 `range.json`）commit，因為 CI 與部署讀的是 commit 進去的 `range.json`。 ([#93]、[#95]、[#105])
- **沒有 `range.json`、或檔案裡沒有 `primaryLocale` 的 fork，根網址變成繁體中文**：以前根網址是英文 → 現在沒有記主語系的靶場，主語系是繁體中文，即使它沒有自己的頁面要搬也一樣。
  遷移方式：要讓英文留在根網址，在 `range.json` 加上 `"primaryLocale": "en"` 這個 key（保留檔案裡原有的欄位；沒有這個檔就建立內容為 `{"primaryLocale":"en"}` 的檔案），然後 commit；還沒 commit 的 `range.json` 只影響本機建置。這類 fork 合併這一版時，放在 `platform/guide/`、`platform/reference/` 這類被上游整個搬到 `platform/en/` 的資料夾裡的自己的頁面，可能被 git 的目錄改名偵測一起搬過去，並出現 `CONFLICT (file location)`（中文介面的 git 顯示「衝突（檔案位置）」）；接受 git 放的路徑即可。其他頁面（直接放在 `platform/` 底下、放在上游沒有的資料夾、自己的題目說明頁 `platform/challenge/<slug>/index.md`）不會被搬；git 設了 `merge.directoryRenames=false` 時，所有頁面都不會被搬。留在原處的頁面，建置會以 PL-E08 列出，請照 README「搬到語系資料夾」的步驟搬。所有頁面都進了語系資料夾之後建置就會通過，但在 `range.json` 加上 `"primaryLocale": "en"` 之前，根網址是繁體中文；fork 自己只有英文說明頁的題目也不會出現在任何題目清單上，`pnpm challenge:validate`（CI 也會跑）會因為缺主語系的說明頁而失敗，改到題目的 commit 也會被 pre-commit hook 擋下。要讓繁體中文當主語系，請替每一道這樣的題目補上 `platform/zh-TW/challenge/<slug>/index.md`。 ([#95]、[#105])
- **題目宣告改放 `challenge.yaml`，`id` 與 `fs` 不再使用**：題目宣告以前寫在說明頁的 frontmatter → 現在寫在 `platform/challenge/<slug>/challenge.yaml`，所有語系共用；說明頁的 frontmatter 只留 `title`、`description`、`layout`。`id` 不再是題目宣告的 key：寫在 `challenge.yaml` 裡不會被讀取，寫在說明頁裡建置會失敗，訊息是 `PL-E15: platform/<語系代號>/challenge/<slug>/index.md: a brief may carry only title, description and layout, found id`。`fs` 已停用：`pnpm challenge:keygen` 會印出 `[warn] <slug>: deprecated field 'fs' found — will be removed`，並把它從 `challenge.yaml` 刪掉。
  遷移方式：`pnpm range:upgrade` 會把每份英文說明頁的題目宣告逐行搬進 `challenge.yaml`；自己搬的 fork 照 README「搬到語系資料夾」的第 3 步。請刪掉 `id`；題目的檔案放在該題的 `src/`，不要再用 `fs` 列出。 ([#95]、[#105])
- **題目資料的匯入方式**：以前英文頁匯入 `./shared/challenges.data.ts`、繁中頁匯入 `../shared/challenges.zh-TW.data.ts`，`data` 是陣列 → 現在只有 `platform/shared/challenges.data.ts` 一個檔，`data` 是每個語系一份清單的物件，`challenges.zh-TW.data.ts` 已刪除。
  遷移方式：自己的頁面如果匯入 `./shared/challenges.data.ts`（英文頁）或 `challenges.zh-TW.data.ts`，或把 `data` 當陣列用：改成從頁面所在位置匯入 `platform/shared/challenges.data.ts`（語系資料夾最上層的頁面寫 `../shared/challenges.data.ts`，再深一層寫 `../../shared/challenges.data.ts`），並使用 `data[<語系代號>]`（例如 `data['zh-TW']`）。 ([#95])
- **`ChallengeList` 與 `HomeContent` 的 prop 改名**：`:challenges="data"` → `:lists="data"`，不保留別名。沿用舊名的頁面會得到空的清單，並在瀏覽器的 console 看到一則警告：`ChallengeList: the "lists" prop is missing on <page>; pass :lists="data" from ../shared/challenges.data.ts (the "challenges" prop was renamed to "lists").`（`HomeContent` 的訊息以 `HomeContent:` 開頭）。
  遷移方式：使用這兩個元件的頁面，把 `:challenges="data"` 改成 `:lists="data"`。 ([#95]、[#97])
- **帶主語系代號的短連結跟著語系偏好走**：`/zh-TW/c/NNN` 以前只要題目有繁中說明頁就一律開繁體中文頁 → 現在帶主語系代號的短連結和 `/c/NNN` 一樣，開的是根網址底下的主語系頁面，語系偏好是另一個語系的學習者會被帶到那個翻譯。所以在繁體中文是主語系的靶場（上游、用這一版建立的靶場、沒有記主語系的 fork），`/zh-TW/c/NNN` 會把選過英文的學習者帶到英文頁。帶翻譯語系代號的短連結不跟著語系偏好走：只有在 `en` 是翻譯語系的靶場，`/en/c/NNN` 才會讓每位學習者都開英文。
  遷移方式：把連結發給學習者之前，先確認靶場的主語系。帶主語系代號的短連結與 `/c/NNN` 會跟著每位學習者的語系偏好走；只有帶翻譯語系代號的短連結，在題目有那個翻譯時，不論語系偏好都開同一個語系。 ([#95])

[#93]: https://github.com/BrowserLaboratory/wxl-platform/pull/93
[#95]: https://github.com/BrowserLaboratory/wxl-platform/pull/95
[#97]: https://github.com/BrowserLaboratory/wxl-platform/pull/97
[#99]: https://github.com/BrowserLaboratory/wxl-platform/pull/99
[#101]: https://github.com/BrowserLaboratory/wxl-platform/pull/101
[#103]: https://github.com/BrowserLaboratory/wxl-platform/pull/103
[#105]: https://github.com/BrowserLaboratory/wxl-platform/pull/105
[#107]: https://github.com/BrowserLaboratory/wxl-platform/pull/107

## 🔒 [3.1.1] - 2026-11-13

> create-wxl 改由 GitHub Actions 透過 npm trusted publishing 發布：CI 不使用任何 token，CI 發布的版本要經過上游比對、以 2FA 核准才能安裝，並且從這一版起應帶有 provenance。建立與升級靶場的方式不變。

### 🔄 變更 (Changed)

- 發布閘門的 X9 改為確認自己在上游的 `publish-npm.yml`、為這個版本的 tag 執行，不再向 npm 查詢套件的 maintainer 名單與登入的帳號；從終端機執行 `npm publish` 最晚會在 X9 停下並說明原因。 ([#82])
- `create-wxl` 套件的 `package.json` 加上 `repository`，指向上游。在 GitHub fork 裡這一行會保留上游網址，只有 rebrand 模式（`pnpm fork:init` 的 `--rebrand <名稱>`）會改寫它；用 `npm create wxl` 建立的靶場沒有這個套件資料夾，不受影響。 ([#84]、[#88])
- 建立或升級到這一版的靶場會多出 `.github/workflows/publish-npm.yml` 與 `docs/agents/release.md`。這個 workflow 只在上游執行，在靶場與 fork 裡會被跳過，推 tag 不會發布任何東西；老師不需要做任何事。 ([#86]、[#88])

### 🔒 安全性 (Security)

- create-wxl 改由 `.github/workflows/publish-npm.yml` 發布：推送上游的 `v*` tag 後，CI 確認 commit 在 `main` 上、跑發布閘門，再透過 OIDC 把版本送進 npm 的 staged。 ([#82]、[#84]、[#86])
- staged 的版本要等上游比對 run 的 commit 與自己讀出的 SHA，並以 2FA 核准後才能安裝；release tag 由兩條 ruleset 保護，禁止更新與刪除的那條啟用期間，任何憑證都不能移動或刪除 tag，只有 repository 的 admin 先停用或修改它才行，GitHub 預期會把這項修改列在組織的 audit log（上游第一次探測時確認）。發布流程寫在 `docs/agents/release.md`。（2026-12-12 更正，T-0075） ([#88])
- 從 3.1.1 起，CI 發布的版本應帶有 provenance，寫明建置它的 repository、workflow、tag 與 commit。在 npmjs.com 的套件頁可以看到 provenance 的內容；`npm view create-wxl@<版本> dist.attestations` 只能確認有沒有 provenance。3.1.0 以前的版本沒有。 ([#86])

[#82]: https://github.com/BrowserLaboratory/wxl-platform/pull/82
[#84]: https://github.com/BrowserLaboratory/wxl-platform/pull/84
[#86]: https://github.com/BrowserLaboratory/wxl-platform/pull/86
[#88]: https://github.com/BrowserLaboratory/wxl-platform/pull/88

## ✨ [3.1.0] - 2026-11-11

> 靶場可以升級了：在靶場裡執行 `pnpm range:upgrade`，就能用三方合併把上游的新版本帶進來，老師的修改會保留下來。另外，短連結改為帶語系代碼，題目清單也會列出每一道題目。

### ✨ 新增 (Added)

- `create-wxl upgrade`（靶場裡的 `pnpm range:upgrade`）會把上游新版本以三方合併帶進靶場：
  - 上游改了、老師沒改的檔案直接更新；兩邊都改過的地方標上三個標籤的衝突標記；拿不準的路徑保留老師的版本，列在注意項目裡。
  - 升級不會 commit，不會碰被 ignore 的檔案與 submodule，也不會跟隨符號連結。
  - 報告依序列出計數、刪掉的每個檔案、注意項目與後續步驟，最後附上一行還原指令。
  - 用 3.0.0 建立的靶場還沒有這個 script，第一次升級請執行 `npx --yes create-wxl@latest upgrade`。
  ([#65]、[#67]、[#70]、[#72]、[#74]、[#78])
- 題目短連結帶語系代碼：複製按鈕改發 `/en/c/NNN` 或 `/zh-TW/c/NNN`，每道題目產生四條 redirect 規則；舊的 `/c/NNN` 與 `/zh/c/NNN` 照樣打得開。 ([#54])
- 每個語系的題目清單與首頁都列出每一道題目，還沒翻譯的題目帶語系標記。 ([#58])
- 打開不存在的翻譯網址時，改走保底頁並顯示提示；切換語系時，如果那個語系沒有對應版本，就留在原頁，並提供回到頁面本身語系的選項。 ([#50]、[#52]、[#56])
- 非 Cloudflare Pages 的建置（例如 GitHub Pages）中，複製按鈕改為顯示並複製題目頁的網址；點一下網址文字就會全選。 ([#39]、[#42])
- pre-commit hook 依 staged 的內容重新產生並 stage `_redirects`；`pnpm create:challenge` 建題後也會重新產生，並以結束狀態 1、2、3 區分結果。 ([#36]、[#38]、[#43]、[#44])

### 🔄 變更 (Changed)

- 建立靶場與升級都需要 git 2.26 以上；Ubuntu 20.04 內建的 git 2.25.1 不再支援。用較舊的 git 建立靶場時，靶場照樣建立，但會印出 CW-W01，列出要自己執行的 git 指令。 ([#76])
- 語系偏好只在使用者明確選擇時才寫入，冷載入只會導向實際存在的翻譯。 ([#50]、[#52])

### 🐛 修復 (Fixed)

- `create-wxl` 與 `pnpm fork:init` 把 `--origin` 正確說明成靶場網址，不再只說是短連結的網址。 ([#41])
- pre-commit hook 在中斷、git 失敗與第一個 commit 時都能乾淨收尾；失去英文題目的繁中說明頁會被拒絕。 ([#43]、[#44])

### 🔒 安全性 (Security)

- 升級只接受上游的發布版作為 base：`range.json` 記錄的 commit 必須是該版本 tag 的 commit，否則以 UP-E12 停下。這樣就算有人改了 `range.json`，也無法讓升級拿 fork 裡的內容當成上游。 ([#70])
- 磁碟上名稱和上游不同的路徑一律保持不動（UP-A15），包括 8.3 短檔名、大小寫或 Unicode 正規化不同的名稱；`realpath` 不回報實際名稱的檔案系統（例如 WSL 的 `/mnt/c`）也涵蓋。archive 裡 git 視為 `.git` 的名稱（`git~1`、`.git:`、HFS+ 會忽略的字元）一律拒絕。 ([#72]、[#78])
- 還原指令改為 `git checkout -- . && git clean -fd`：先還原 ignore 檔，`checkout` 失敗時也不會執行 `clean`，老師被 ignore 的檔案不會因此被刪掉。 ([#74]、[#78])

[#36]: https://github.com/BrowserLaboratory/wxl-platform/pull/36
[#38]: https://github.com/BrowserLaboratory/wxl-platform/pull/38
[#39]: https://github.com/BrowserLaboratory/wxl-platform/pull/39
[#41]: https://github.com/BrowserLaboratory/wxl-platform/pull/41
[#42]: https://github.com/BrowserLaboratory/wxl-platform/pull/42
[#43]: https://github.com/BrowserLaboratory/wxl-platform/pull/43
[#44]: https://github.com/BrowserLaboratory/wxl-platform/pull/44
[#50]: https://github.com/BrowserLaboratory/wxl-platform/pull/50
[#52]: https://github.com/BrowserLaboratory/wxl-platform/pull/52
[#54]: https://github.com/BrowserLaboratory/wxl-platform/pull/54
[#56]: https://github.com/BrowserLaboratory/wxl-platform/pull/56
[#58]: https://github.com/BrowserLaboratory/wxl-platform/pull/58
[#65]: https://github.com/BrowserLaboratory/wxl-platform/pull/65
[#67]: https://github.com/BrowserLaboratory/wxl-platform/pull/67
[#70]: https://github.com/BrowserLaboratory/wxl-platform/pull/70
[#72]: https://github.com/BrowserLaboratory/wxl-platform/pull/72
[#74]: https://github.com/BrowserLaboratory/wxl-platform/pull/74
[#76]: https://github.com/BrowserLaboratory/wxl-platform/pull/76
[#78]: https://github.com/BrowserLaboratory/wxl-platform/pull/78

## 💥 [3.0.0] - 2026-10-17

> WXL 平台的第一個版本：一個讓老師不用架伺服器就能備課、讓學生回家也能練習的純前端 web 資安靶場，附四道示範題，網站在 https://wxl.browserlab.online；老師可以 fork 後執行 `pnpm fork:init`，或用 `npm create wxl` 直接建立自己的靶場。

### ✨ 新增 (Added)

- 純前端的題目執行環境：Service Worker 攔截 HTTP 請求，交給在瀏覽器裡執行的 Flask／FastAPI（Pyodide）或 PHP（php-wasm）處理，flag 與題目檔案以 AES-GCM-256 加密存放。
- 題目頁的四個工具面板：Browser、Network、Repeater、Code（Python 攻擊腳本），以及 Pentest Notes 筆記。
- 攻擊紀錄保存在學習者自己的瀏覽器裡，可以匯出、匯入與按題目清除；共用電腦會先詢問是否沿用前一位的紀錄。
- 四道示範題：#1 知的必要（IDOR）、#2 僅限員工（SQL injection）、#8 只是預覽而已（SSTI，白箱）、#10 精選節錄（IDOR 串 SSTI，白箱）。
- 中英雙語的使用手冊與攻擊紀錄匯出格式說明。
- 題目短連結（`/c/001`、`/zh/c/001`），網址以 `wxl.browserlab.online` 為準；短連結只在 Cloudflare Pages 上有效。
- `pnpm fork:init`：fork 之後一次改好作者、GitHub 網址、網站名稱與短連結網址，並依 `--host` 決定部署方式（GitHub Pages 會裝上部署 workflow，Cloudflare Pages 部署在網域根目錄）；每次執行都要帶齊參數，結果與先前跑過幾次無關。 ([#15]、[#16]、[#17]、[#18]、[#20])
- `npm create wxl`（`create-wxl` 套件）：不必 fork，直接下載對應版本的上游、建立全新的靶場資料夾；互動模式依序詢問作者、GitHub repository、部署主機、網站網址與網站名稱，也可以用參數非互動執行，或以 `--no-setup` 只取得原廠檔案。套用設定後會自動 `git init` 並建立第一個 commit，靶場多一個記下上游版本的 `range.json`；下載內容逐筆檢查，任何失敗或 Ctrl-C 都不會留下半成品。 ([#26]、[#27]、[#28]、[#29]、[#30]、[#31])
- 帶有 `range.json` 設定紀錄的靶場不會被上游專用的檢查當成上游，`pnpm fork:init` 也會保留這份紀錄。 ([#24])
- 出題工具鏈：`pnpm create:challenge`、`challenge:verify`（L1–L3 閘門，加 `--blind` 跑 L4 盲解）與 `challenge:retype`。
- harness-agile 九階段開發流程：Claude Code 與 Codex 兩套 skill、agent 角色、流程文件與 ADR；每個 ticket 以 squash 合進 `main`。
- 新的品牌素材：首頁 hero 圖與 favicon，亮色與暗色兩版。

### 🔄 變更 (Changed)

- 上游網站的 VitePress `base` 改由 `SITE_BASE` 環境變數決定，GitHub Pages 的部署 workflow 會自動設定。 ([#14])
- 只屬於上游的 CI job（release、部署相關檢查）只在上游 repository 執行，fork 推 tag 不會建立 GitHub Release。 ([#19]、[#22])

### 🐛 修復 (Fixed)

- 共用電腦的全站清除只完成一半時，詢問畫面的回報改說真話：資料庫已刪、但本站的其他值沒刪完時，改說「資料庫已刪除，其他值沒能全部刪掉」，不再說「作品已刪、救不回來」；再按一次刪除時，會從資料庫開始重試整個全站清除。 ([#4]、[#5])
- 掃除失敗後，下一次刪除如果被另一個分頁擋住，畫面改報「結果無法確認」，只提供重新載入，不再沿用前一次掃除失敗的說法，也不再讓學習者原地繼續。 ([#6]、[#7])
- 按下刪除時，如果瀏覽器不讓本站記下「全站清除已開始」，畫面會保留前一次的報告並加上一則說明，不再說「什麼都沒刪」，也不再重新提供「沿用這些紀錄」。 ([#8])
- README 的 `wasm-pack` 安裝指令固定為 CI 使用的 0.14.0 並加上 `--locked`，避免相依套件被撤回時 Cloudflare Pages 建置失敗。 ([#25])

### 💥 Breaking Changes

- **session gate composable 的旗標改名**：`storedWorkGone` → `databaseDeleted`，不保留別名。它記錄的是「這份文件裡有一次資料庫刪除已經完成」，不是「學習者的作品已經不見」。
  遷移方式：在 `3.0.0` 之前 fork 了 `main`、又自訂 session gate 畫面的老師，請把 `storedWorkGone` 改成 `databaseDeleted`。讀舊名稱會靜默拿到 `undefined`，專案目前沒有型別檢查會擋下（見 OQ-011）；不過 continue 與 dismiss 的防護由 composable 本身執行，照常生效。 ([#1])
- **`pnpm fork:init` 的參數規則**：一定要帶 `--author` 與 `--repo`，`--host` 與 `--base` 不能同時使用，套件名稱只在帶 `--name` 或 `--rebrand` 時才會改。
  遷移方式：在 `3.0.0` 之前 fork、用舊參數寫過腳本的老師，請改照 README「fork 之後：改寫專案身分」帶齊參數。 ([#15])

[#1]: https://github.com/BrowserLaboratory/wxl-platform/pull/1
[#4]: https://github.com/BrowserLaboratory/wxl-platform/pull/4
[#5]: https://github.com/BrowserLaboratory/wxl-platform/pull/5
[#6]: https://github.com/BrowserLaboratory/wxl-platform/pull/6
[#7]: https://github.com/BrowserLaboratory/wxl-platform/pull/7
[#8]: https://github.com/BrowserLaboratory/wxl-platform/pull/8
[#14]: https://github.com/BrowserLaboratory/wxl-platform/pull/14
[#15]: https://github.com/BrowserLaboratory/wxl-platform/pull/15
[#16]: https://github.com/BrowserLaboratory/wxl-platform/pull/16
[#17]: https://github.com/BrowserLaboratory/wxl-platform/pull/17
[#18]: https://github.com/BrowserLaboratory/wxl-platform/pull/18
[#19]: https://github.com/BrowserLaboratory/wxl-platform/pull/19
[#20]: https://github.com/BrowserLaboratory/wxl-platform/pull/20
[#22]: https://github.com/BrowserLaboratory/wxl-platform/pull/22
[#24]: https://github.com/BrowserLaboratory/wxl-platform/pull/24
[#25]: https://github.com/BrowserLaboratory/wxl-platform/pull/25
[#26]: https://github.com/BrowserLaboratory/wxl-platform/pull/26
[#27]: https://github.com/BrowserLaboratory/wxl-platform/pull/27
[#28]: https://github.com/BrowserLaboratory/wxl-platform/pull/28
[#29]: https://github.com/BrowserLaboratory/wxl-platform/pull/29
[#30]: https://github.com/BrowserLaboratory/wxl-platform/pull/30
[#31]: https://github.com/BrowserLaboratory/wxl-platform/pull/31
