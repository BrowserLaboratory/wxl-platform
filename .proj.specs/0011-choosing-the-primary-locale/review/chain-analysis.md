# Epic 0011 收尾：漏洞串連分析

日期：2026-12-28。依 `docs/agents/review.md`「Epic close-out: chain analysis」。程式碼以 `main` `5ed433ca78e3f8028be38a5e41d60a918bc90cc1` 為準。

問題：八張票留下的低嚴重度缺陷、被駁回的候選與已接受的殘留，能不能串成一條跨越信任邊界的鏈？

## 結論

- **沒有一條鏈跨越 spec 具名的信任邊界（TB1～TB5）。** 兩位過濾者各自得到同一個結論。
- **有四類效果越過了 spec 沒有命名的邊界**，全部是低嚴重度。前三類的機制實測成立，第四類只有推論：

| 類 | 發生什麼事 | 候選 | 這個 epic 新增的嗎 | 對應的候選票 |
|---|---|---|---|---|
| **X1** 靶場外的說明頁進到公開的 repository | 題目叫 `dist`、又是連結時，`create:translation` 把老師電腦上另一個資料夾的說明頁抄進靶場 | CA-4、CB 的 dist 列 | **是**（T-0086 的指令、T-0088 的流程） | C-03 |
| **X2** 靶場外的首頁進到公開的網站 | 首頁是連結時，`fork:init --site-name` 把外部檔案變成靶場裡的一般檔案，原本會擋連結的檢查就不再擋 | CA-5、CB-3 | 否，既有 | C-04 |
| **X3** commit 時覆寫老師電腦上的其他檔案 | `_redirects` 是連結時，pre-commit hook 寫穿它 | CA-6、CB-4 | 否，既有；spec 已明文列為殘留，其他指令已由 D24 修好 | C-04 |
| **X4** 資料夾名稱進到 agent 的 shell | B 模式沒有「名稱不合規則就不要放進指令」這一句 | CA-2，CA-7 的變體 | **是**（A 模式修了，B 模式沒有） | C-05 |

- **要不要因此開票，兩位過濾者的看法不同，由使用者裁定：**
  - 過濾者 A：X1、X2、X4 若成立，就越過真實存在的邊界，要交使用者決定；X1 要決定是否在結案前開票。
  - 過濾者 B：能放連結的人已經有 commit 權，本來就能改 `package.json` 或 `scripts/` 做更多事，所以沒有得到新的能力。
  - X3 兩位都判不跨越：spec 已明文接受。
  - `docs/agents/review.md` 規定：跨越信任邊界的鏈，要在 epic 宣告完成前開票。0010 的紀錄兩邊都支持：它把「靶場根目錄以外的讀寫」算成效果（`.proj.specs/0010-primary-locale-layout/review/chain-analysis.md:46`），也用「同等權力」排除過類似的候選（同檔 `:83`）。
  - **我的建議**：X1、X2、X3 都開票（C-03、C-04）。理由不是攻擊者多強，而是連結在 PR 裡只顯示成一行路徑，比改 `scripts/` 不顯眼；而且修法都很小。
- **使用者的裁定（2026-12-28，master session 轉述，原句「都照建議」）**：
  - X1、X2 **不算**跨越信任邊界；X3 維持不算。所以 epic 可以宣告完成，不必等票開出來。三類仍然開票修：X1 是 C-03，X2、X3 是 C-04。
  - 「印出來的內容被老師貼進 shell」**不在**威脅模型內，由下一份 spec 寫進「不保護」（OQ-040）。CB-7 因此不跨越。X4 是 agent 自己組指令，不在這個回答裡，由 C-05 處理。
- **BA-1 在分析當時還沒有裁定。** 0010 留給使用者的問題「印出的內容被貼進 shell，算不算在威脅模型內」（`.proj.specs/0010-primary-locale-layout/review/chain-analysis.md:199`），我找不到答案。CB-7 與 X4 的結論取決於它。

## 做法

| 步驟 | 誰 | 產出 |
|---|---|---|
| 找鏈 | 兩位 `harness-reviewer`，位置不同：A 是能把內容放進靶場的人，以及照 skill 做事的 agent；B 是套件與封存檔、老師的環境、學生 | [`chain-candidates-a.md`](chain-candidates-a.md)（CA-1～CA-9）、[`chain-candidates-b.md`](chain-candidates-b.md)（CB-1～CB-11，CB-12 只作指引） |
| 過濾 | 另外兩位 `harness-reviewer`，各讀一份，逐環嘗試打斷 | [`chain-filter-a.md`](chain-filter-a.md)、[`chain-filter-b.md`](chain-filter-b.md) |
| 實測 | 這個 session，在拋棄式 clone（macOS） | 下一節 |

四份原文逐字保存；唯一的改動是把本機的 checkout 路徑換掉。輸入是八張票的第 7 階段紀錄、票檔的候選與已知問題，以及 TB1～TB5（`spec.en.md:161-179`、`traceability.md:395-411`）。教學用漏洞依 ADR-0005 不算。

## 實測

審查者沒有 shell，下面這些是我跑的。clone 用完已刪除，沒有動到這個 checkout。

| # | 做了什麼 | 看到什麼 | 影響 |
|---|---|---|---|
| V-1 | `_redirects` 換成連到 clone 外的連結，stage 一份說明頁，跑 `bash scripts/pre-commit.sh` | 結束碼 0，外部檔案被覆寫成轉址規則 | X3 成立。0010 的 I-S6-20 當時只是推論 |
| V-2 | 同上，但連結指到不存在的檔案 | `cp` 失敗，結束碼 1，沒有建立新檔 | X3 只能覆寫已經存在的檔案（macOS；GNU 的 `cp` 沒有測） |
| V-3 | `platform/en/index.md` 連到 clone 外的首頁，跑 `fork:init --author A --repo a/r --site-name S` | 連結變成一般檔案，帶著外部檔案的全部內容；接著 `generate-redirects.ts` 通過 | X2 成立 |
| V-4 | `platform/zh-TW/challenge/dist` 連到 clone 外的資料夾，宣告用 `git add -f` 加入，跑 `create:translation --name dist --locale en` | 結束碼 0，外部文字寫進 `platform/en/challenge/dist/index.md`。一般的 `git add` 被 `.gitignore` 拒絕；換主語系後 hook 結束碼 1，提示「git add it」；`git add -f` 之後 hook 結束碼 0 | X1 成立，但要老師自己加 `-f` |
| V-5 | V-4 換完主語系的樹，連結改成懸空（模擬 CI），跑 `challenge:validate`、`docs:build`、`vitest run tests/unit/site` | 前兩個結束碼 0；測試**變紅**：`glossary.test.ts` 走訪 `platform/` 時碰到懸空連結 | 過濾者 A 推論「換主語系後 CI 不變紅」**不成立**。但那時內容已經推上去了 |
| V-6 | V-1 的懸空連結版本，跑同一組 CI 指令 | `docs:build` 與測試都失敗 | 夾帶連結的 PR，CI 會變紅 |
| V-7 | 名稱帶 `$(touch pwned)` 的題目資料夾，補齊宣告與說明頁 | `challenge:validate` 與 `docs:build` 都是 0；`tests/unit/site` 有 2 個失敗；產生器結束碼 1 | X4 的內容會讓 CI 變紅。agent 會不會展開它，**沒有測** |
| V-8 | 說明頁的 key 寫成 `"\e]0;PWN\a run: …"`，跑 `create:translation` | 拒絕，stderr 帶著原始的 ESC 與 BEL | CA-1 的機制成立 |
| V-9 | 沒有 `node_modules` 時跑 `create:translation` | 找不到 `yaml`，直接失敗 | CB-1 的第 2 步不成立 |

## 成立的四類，逐步

### X1：靶場外的說明頁進到公開的 repository

- **前提**：有人能把一個連結與幾個被忽略的檔案放進靶場；知道老師電腦上另一份說明頁的相對路徑，而那份檔案本身是合格的說明頁（例如老師另一個還沒公開的靶場）；老師換主語系；repository 是公開的。
- **步驟**：
  1. 版面檢查略過名叫 `dist` 的資料夾（`.vitepress/source-layout.ts:17`、`:87`）。題目名稱的規則允許 `dist`。
  2. wxl-fork-init 列出缺說明頁的題目，老師回 `yes`（`.claude/skills/wxl-fork-init/SKILL.md:65`、`:77`）。
  3. `create:translation` 只檢查路徑的最後一層是不是連結，所以跟著上層的連結讀到外面（`scripts/create-translation.ts:161`、`:177-178`），再寫成一般檔案（`:195-201`）。
  4. commit 被 hook 擋下，提示把檔案加進來（`scripts/generate-redirects.ts:650`）；git 說要用 `-f`。
- **會打斷它的地方**：老師會先看到譯文；要自己加 `-f`；換主語系之前每次 commit 都被擋；CI 會變紅（V-5）。
- **判定**：在條件下成立，低，信心：機制 0.9、被利用 0.1（過濾者 A），整體 0.65（過濾者 B）。
- **補充第 7 階段**：`security-T-0086.md:394-397` 說「讀到的內容出不去」，並註明強制 commit 是例外。這條鏈補上的是：hook 的提示會把老師帶到那個例外。

### X2：靶場外的首頁進到公開的網站

- **前提**：有人把某個語系的首頁換成連結；目標剛好是另一份 VitePress 首頁；老師在建置之前先執行 `fork:init --site-name`，而且沒帶 `--primary-locale`。
- **步驟**：`scripts/fork-init.ts:1640-1641` 跟著連結讀；`:701-702` 用一般檔案取代連結；老師照提示 commit；之後的建置不再看到連結，照常發布。
- **會打斷它的地方**：加入連結的 PR 會讓建置與 CI 失敗；`git status` 會顯示型別改變。
- **判定**：在條件下成立，低，信心 0.15（A）、0.7（B，指機制與判定）。既有：T-0088 在 `a6307b5` 上實測過同樣的結果（`security-T-0088-filter.md:80-82`）。

### X3：commit 時覆寫老師電腦上的其他檔案

- **前提**：有人把 `platform/public/_redirects` 換成連結；老師 commit 任何題目、說明頁或 `range.json`。
- **步驟**：hook 觸發（`scripts/pre-commit.sh:107`）；`--staged` 模式不檢查連結（`scripts/generate-redirects.ts:679-695`）；`cp` 寫穿連結（`scripts/pre-commit.sh:608`）。
- **後果**：那個檔案的內容不見，換成轉址規則。例如 `.git/config` 被寫壞，git 就不能用。寫進去的內容受限，看不出能變成執行程式（推論）。
- **判定**：成立，低，信心 0.85（B）。spec 明文接受它為殘留（`spec.en.md:177-179`），所以照 0010 的判準不算跨越。這是四類裡實際效果最大的一類。

### X4：資料夾名稱進到 agent 的 shell

- **前提**：有人 commit 一個名稱帶 shell 特殊字元的題目資料夾；老師在 B 模式請 agent 代勞換主語系；agent 組指令時沒有加引號；老師同意了權限確認。
- **步驟**：檢查名稱的那一句只在 A 模式的段落（`SKILL.md:49`、`:65`）；B 模式被導到 README 的步驟（`SKILL.md:118`、`README.md:259`）；shell 在指令檢查名稱（`scripts/create-translation.ts:51`）之前就展開它。
- **判定**：在條件下成立，低，信心 0.15。後三個前提都是推論，沒有執行過。

## 不成立，或不跨越的

| 候選 | 判定 | 斷在哪裡，或為什麼不算 |
|---|---|---|
| CA-1 資料檔裡的文字經錯誤訊息轉述給老師 | 成立但不跨越 | skill 規定只轉述、不照做（`SKILL.md:83`、`:85`）；終端機那一半是已接受的殘留（`traceability.md:408-409`）。**更正**：`security-T-0086.md:359` 說理由 9「碰不到」，T-0088 之後碰得到；結論不變 |
| CA-3 把 README 當成給 agent 的指示 | 不成立 | 主語是使用者，不是 agent；能改 README 的人也能改 SKILL.md |
| CA-7 從檔案推回原本的參數 | 照原寫法不成立 | 來源是 `package.json` 與程式碼，權限不比改 scripts 少。首頁名稱那個變體併入 X4 |
| CA-8 檔名偽造預覽的整行 | 成立但不跨越 | 只能多加一行，改不了實際執行的內容 |
| CA-9、CB-6 弄丟 `upstream` 之後有人建議 `--from <commit>` | 前者不成立，後者不跨越 | 第一步沒有攻擊者；建議 `--from` 是 0006 B1 已接受的 |
| CB-1 未公開的題目名稱進到 `_redirects` | 成立但不跨越 | 要老師自己略過 hook；沒裝套件時指令根本跑不起來（V-9） |
| CB-2 警告被跳脫序列蓋掉 | 成立但不跨越 | 要設測試用的 `CREATE_WXL_COMMIT`；那份封存檔本來就會被執行 |
| CB-5 `dist` 外洩一個整數 | 成立但不跨越 | 只有題目編號，併入 X1 的修法 |
| CB-7 學生的檔案經終端機、剪貼簿到 shell | 只在條件下成立 | 取決於終端機設定與 BA-1 的裁定 |
| CB-8 說明頁的 script 出現在第二個網址 | 成立但不跨越 | 第一個網址已經做得到（0010 的 TB2 已接受） |
| CB-9 發布前改掉套件內容 | 成立但不跨越 | TB1 明文不防惡意發布者 |
| CB-10 只差大小寫的 `_Redirects` | 成立但不跨越 | 只有測試用的 override 碰得到，影響限於可用性 |
| CB-11 過期的轉址檔 | 不成立 | 沒有攻擊者；hook 與 CI 都會更新或擋下 |

## 指定要一起看的組合

T-0091 點名的十一項，以及 T-0089 另外點名的 T-0086 SEC-3、SEC-6，都試過了。

| 組合 | 結果 |
|---|---|
| T-0091 SEC-2（B 模式不問就寫）＋ T-0088 SEC-1（名稱放進指令） | X4 |
| T-0091 SEC-9（「只是資料」太窄）＋ T-0086 SEC-1 ＋ T-0088 SEC-2 | CA-1，不跨越 |
| T-0091 SEC-9 ＋ SEC-2 | CA-3，不成立 |
| T-0088 N3（改回去時沒提醒只改一個 key）＋ T-0085 C1（引導使用 `--from`） | CA-9，不成立 |
| T-0089 SEC-1、SEC-4、SEC-5（刪除資料夾）＋ T-0086 SEC-3、SEC-6 | 不成鏈。T-0090 之後，無法判斷就以結束碼 1 停下（`scripts/create-translation.ts:102-109`、`:165-172`），而結束碼 1 不問刪除 |
| T-0091 N-1（B 模式刪除不經 `delete`）＋ T-0089 SEC-5、N-1 | 不成鏈。危險只來自 agent 自己做錯，沒有攻擊者能控制的一步 |
| T-0088 N1、N2、N4、N5 各自與上面配對 | 不成鏈。後果是排錯走冤枉路，或留下空資料夾 |

其他試過而不成鏈的組合，連同斷點的行號，在兩份候選檔的第 4 節（A 有 16 列，B 有 20 列）。

## 沒有涵蓋

- agent 會不會真的展開資料夾名稱、怎麼轉述錯誤訊息：沒有執行。
- Windows、Linux 的 `cp`、各終端機對控制字元與剪貼簿序列的反應。
- 真的 GitHub 與 Cloudflare Pages：CI 的結果是在本機跑同樣的指令，不是 GitHub 上的 run；V-5～V-7 只跑了 `tests/unit/site`，不是全套。
- 相依套件的漏洞（0010 的 CT-14）。
- 兩份候選檔第 4 節的「不成鏈」各列，過濾者沒有逐列重審。
