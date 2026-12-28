# 串連分析：epic 0010（primary locale layout）

日期：2026-12-11。依 `docs/agents/review.md` 的「Epic close-out: chain analysis」執行。

## 範圍與方法

- **程式碼基準**：`main` = `2d0d7a6`（T-0081 的落地紀錄合併後，#106）。本文的行號都指這個 commit。
- **epic 起點**：`65de8c0`（#92，epic 0009 的 close-out）。
- **合併順序**（epic 0009 的 T-0074 在中間落地，`e1cc055` #103、`ca9aba1` #104，不屬於本分析）：

  | Ticket | 合併 commit | 紀錄 PR |
  |---|---|---|
  | T-0076 | `040a5ec`（#93） | `7f601a1`（#94） |
  | T-0077 | `18fd7a1`（#95） | `bba893e`（#96），T-0059 同時完成 |
  | T-0079 | `cf00fbd`（#97） | `ad26d76`（#98），T-0060 同時完成 |
  | T-0078 | `7a4d6da`（#99） | `e3f4cd6`（#100），T-0058 同時完成 |
  | T-0080 | `d6656e2`（#101） | `f44a364`（#102） |
  | T-0081 | `00dd867`（#105） | `2d0d7a6`（#106） |

- **輸入**：
  - 第 7 階段的全部候選，不分等級，連同各報告「留給 close-out 的觀察」與涵蓋限制，共 152 筆：

    | Ticket | 筆數 | 內容 |
    |---|---|---|
    | T-0076 | 61 | spec 預檢的 F-1 與附帶缺陷；預檢其餘 18 個候選 C2–C19（算一筆，報告沒有逐項列出）；SR-1、C2–C16；後續項 T-1～T-6；觀察 O-1～O-6；Delta F1–F11；Final F1–F18（F3 的子項另計一筆） |
    | T-0077 | 58 | 56 個候選：SR-1 成立且已修，C1-01～C5-07 共 55 個駁回；另有 SR1 checker 的殘留與 SR1-P1 |
    | T-0078 | 8 | C1–C8，全部駁回。留給本分析的是 C1、C2、C4、C7 與第 6 階段的 F7 |
    | T-0079 | 3 | SC-T0079-1、SC-T0079-2（LW1），以及 TB2 與 LW1 的文件一致性觀察 |
    | T-0080 | 7 | C1–C7 |
    | T-0081 | 15 | C1–C15，全部駁回。留給本分析的是 C2、C4、C5、C11（C1 已在第 6 階段修正，本分析以 I-FR-1 補讀修正後的版本），以及第 6 階段的 B 系列（B-01～B-09） |

  - T-0079 的資料流：LW1 併入 BB-10、BA-2；frontmatter 的 title 與 subtitle 只經 Vue 文字插值輸出（`security-T-0079.md:103-110`），在那裡沒有找到串連。
  - 第 3 階段：`review/disposition.md` 的 76 則發現（C 20、V 25、K 15、R 16）。第一輪只經 TB 的文字間接用到；第二輪重看其中帶安全意涵的 R-1～R-3、R-5、R-7～R-16、C-17、C-20、K-7、RV2-16。
  - 第 6 階段：T-0077～T-0081 的五份 `code-review-T-00xx-disposition.md`。T-0076 的第 6 階段審查是 ticket 裡的一節，不是 `review/` 的檔案，由逐票的收集者讀過（I-S6-21）。
  - 第 6 階段修正回合留在 `main` 的改動，也就是第 7 階段沒有讀到的部分（I-FR-1～I-FR-10）。
  - 第 8 階段的部署端觀察：`stage8-T-0077.md`～`stage8-T-0081.md` 的 S60、S61 輸出。
  - spec 0010 的 Trust Boundaries and Threat Model（TB1–TB11，`spec.en.md:401-415`）、Out of Scope（T-0064、N20、B-O8）；traceability 的 TB-S1～TB-S4 與 Area U 的 B1–B5；epic 0006 串連分析的 B1、B5、X2、X3。
  - 最終程式：`create-wxl/src/` 的 `upgrade.mjs`、`layout-move.mjs`、`layout-move-range.mjs`、`merge-plan.mjs`、`merge-apply.mjs`、`upgrade-report.mjs`、`messages.mjs`、`text.mjs`；`scripts/` 的 `pre-commit.sh`、`generate-redirects.ts`、`challenge-lint-staged.ts`、`challenge-validate.ts`、`challenge-numbers.ts`、`challenge-keygen.ts`、`challenge-retype.ts`；`.vitepress/` 的 `challenge/declaration.ts`、`challenge/plugin.ts`、`home-links.ts`、`pageList.ts`、`primary-locale.ts`、`theme/i18n/`；`platform/public/_redirects`；`.github/workflows/quality-gates.yml`、`release.yml`。
- **分工**：全部唯讀，以 Agent 工具分派。
  - 第一關：兩位 `harness-reviewer` 找候選串連。一位逐一走信任邊界（by-boundary，BB-1～BB-14），一位從攻擊者的位置出發（by-attacker，BA-1～BA-16）。
  - 第二關：每個候選各交給一位獨立的 `harness-challenger` 嘗試反駁，不合併分組。連同第三關的 PC-1～PC-4，共 34 位。
  - 第三關：一位 `harness-reviewer` 做完整性檢查，提出漏掉的輸入 8 項、對第二關的更正 8 項、各票 carried 清單漏列的 15 項，以及新候選 PC-1～PC-4。
  - 第四關：四位 reviewer 補讀漏掉的輸入，共 61 項：第 3 階段（I-S3-1～15）、第 6 階段（I-S6-1～21）、修正回合（I-FR-1～11）、hook 缺席與 T-0076 的後續項（I-HK-1～8、I-T-1～6）。
  - parent 親自查證 V-1、V-2；V-3 因為沒有 Windows 機器而沒有查證。parent 依這些結果與完整性檢查，改判 BB-1、BB-5、BA-15。
- **標記方式**：**讀碼驗證**附 `檔案:行號`；**推論**是沒有直接觀察的行為（Cloudflare、Windows、終端機、沒有執行的路徑）；**親自查證**是 parent 實際執行過的，見下一節。
- **判定跨越的標準**：沒有該權限的人，在邊界另一側取得效果（程式執行、靶場根目錄以外的讀寫、學員的資料、另一個靶場、誤導的安全報告），而且 spec 沒有把這個效果列在「Does not protect」或「Outside the model」。spec 已明文接受的效果不算跨越；BB-7 的 challenger 指出這把尺對「同一 owner 下另一個靶場」有張力，本分析仍照這個標準判。

## 親自查證

環境：macOS、APFS（不分大小寫）、本機安裝的 Node，2026-12-11。

| # | 查證內容 | 結果 |
|---|---|---|
| V-1 | BB-1、PC-1：帶 diff3 衝突標記的檔案，base 段落放 `number: !x 1 # <ESC>]52;c;ZXZpbA==<BEL>`，交給 `yaml` 預設的 `parse()` | 丟出 `MULTILINE_IMPLICIT_KEY`，沒有印任何 warning，stderr 是空的。對照組：同一行不帶標記時，印出 `[TAG_RESOLVE_FAILED] YAMLWarning: Unresolved tag: !x`，後面跟著含原始 ESC 與 BEL 的來源行（經 `cat -v` 顯示為 `^[`、`^G`），並回傳 `{"number":"1"}` |
| V-2 | BA-4、BB-5、T-0081 C3：在 APFS 上先把 A 寫進第一個名稱，再把 B 寫進第二個 | `maſ.md`／`mas.md` 是同一個檔案（第一個名稱讀到 B）；`straße.md`／`strasse.md` 是同一個檔案；`dıa.md`／`dia.md` 是兩個檔案；`Guide.md`／`guide.md` 是同一個檔案。RC3 與 0006 P-4 的摺疊鍵 `name.normalize('NFC').toLowerCase()` 把前三組都判為不同。沒有用真實的升級跑過 |
| V-3 | BA-15：Windows 上的反斜線路徑與 `core.protectNTFS` | 沒有查證（沒有 Windows 機器）。反駁的依據是 git 的 `core.protectNTFS` 預設值 |

V-1 表示 sink 對「不帶衝突標記的檔案」是真的，這已記為 T-0077 C2-01（TB2、TB6 已接受的殘留，寫入者本來就能 commit）；BB-1 所說經衝突檔進來的路徑，在測試的形式下沒有重現。V-2 表示 RC3 的鍵對 `ſ` 與 `ß` 比 APFS 的摺疊窄。

## 信任邊界與攻擊者模型

沿用 spec 的 TB1–TB11（`spec.en.md:401-415`）。TB3（build → client 常數）與 TB8（session gate）沒有候選觸及。

| 邊界 | 保護什麼 | 不保護什麼 |
|---|---|---|
| TB1 `range.json` → build | 值等於語系清單的成員才使用；不跟隨符號連結；進訊息的值加引號並跳脫 C0、DEL、C1；升級不覆寫既有的 `primaryLocale` | 能 commit 或 merge 的人（共同授課老師、被合併的 PR）可以改根語言，權力等同改任何頁面；bidi 字元原樣進訊息；`src/` 與 `platform/public/` 底下的符號連結照舊被 keygen 與 Vite 跟隨 |
| TB2 頁名、連結、frontmatter → build | 名稱只進 PL-E07–PL-E12 的訊息，加引號；首頁連結只加語系前綴並對照頁面清單，`//` 會失敗（D141） | PL-E13–PL-E18 原樣印路徑與鍵；`challenge.yaml` 整份進每個語系頁的 page data，不能放機密；沒有 denylist（D74）；沒有 flag 的自動檢查（N20） |
| TB4 URL → 學員被送去的地方 | 每個轉向目標都是 base 加一個頁面清單項目 | 指向真實頁面的路徑把學員送到那一頁，這是用途 |
| TB5 `_redirects` → Cloudflare edge → 學員 | 每條規則的目標在構造上同源，不以請求文字開頭（D154） | Cloudflare 在 S60、S61 觀察範圍以外的行為 |
| TB6 目錄名稱 → 規則文字與終端機 | slug 來自目錄名稱，目標留在站內 | 沒有 T-0058 時，控制字元原樣到 hook 的終端機 |
| TB7 學員的操作 → 儲存的偏好 → 路由 | 只接受清單內的語系代碼；只有切換器與冷載入已發布的翻譯頁會寫入 | 任何頁面都能連到 `/<T>/` 並設定偏好；同一個 GitHub Pages owner 下的靶場共用偏好（OQ-018） |
| TB9 build 環境 → 已發布的頁面 | `WXL_SMOKE_PAGES` 只發布兩頁沒有 script 的靜態頁；CI 的正式 build 帶著它們會失敗 | 正式部署設為 `1` 時發布那兩頁 |
| TB10 GitHub archive → 靶場（升級時） | base 與 target 只含檔案與目錄；`yaml` 本身不寫終端機（D144–D146）；`--from <commit>` 的惡意說明頁讓升級停下 | 刻意挑選的 `--from <commit>` base 可以遮住上游的變更（0006 B1） |
| TB11 升級 → 老師的 repository | 只寫入與刪除已追蹤的頁面和新的、未被 ignore 的路徑；不穿過符號連結、submodule、名稱別名；停下時不寫入；報告裡的外來值有跳脫 | 相對連結不改寫；與 base 相同的宣告分歧值被丟掉且不回報。模型外：執行期間另一個行程改動靶場 |
| （spec 沒有列）印出的名稱 → 老師自己的 shell | 沒有承諾 | 名稱裡的 `$(...)`、反引號原樣印出（BA-1） |

攻擊者位置：(a) 能讓上游新增內容的人；(b) 能把內容放進老師靶場的人，包括共同授課老師、被合併的 PR、交來題目資料夾的學生；(c) 能把連結傳給學員的人；(d) 同一個 GitHub Pages owner 底下另一個靶場的頁面；(e) 老師自己的設定錯誤；(f) 建議老師執行 `range:upgrade --from <commit>` 的人，不需要 repository 寫入權，是門檻最低的位置（0006 B1）。

## 結論

**沒有串連跨越 spec 具名的信任邊界，本分析不開票。** 34 個候選經第二關與更正後：

- **成立、影響窄、留在模型內**：見下一節的表。效果都落在寫入者本來就有的權力之內（TB1、TB2 的「同等權力」），或 spec 已明文列為不保護。其中兩項與 spec 的字面不符，但沒有無權者取得效果：RC3 的摺疊鍵比檔案系統窄（V-2，TB11 的「name alias」），以及 TB10 的「`yaml` 不寫終端機」只涵蓋升級器與嚴格讀取器。BA-15 只在非預設的 git 設定（關掉 `core.protectNTFS`）下成立，V-3 沒有查證。
- **已反駁**：見再下一節。其中 BB-11、BB-12 的反駁依賴 repository 以外的條件，BB-1 的反駁限於測試過的形式，都照條件寫明。
- **唯一由第二關判為跨越的 BB-1**，經 V-1 與完整性檢查更正為不跨越（R-1）。
- **留給使用者裁定**：BA-1 與 I-S3-1（「老師把印出的名稱貼進 shell」算不算在模型內）；BA-15 的縱深防禦（T-0076 T-1）。這些不擋本 PR；使用者若裁定 BA-1 在模型內而構成跨越，依 `review.md` 要在 epic 結案前開票。

候選 ticket 列在最後一節與回顧，由使用者挑選；本 PR 不開任何一張。

**限制**：

1. 除了 V-1、V-2，所有判定都來自讀碼。V-2 沒有用真實的升級跑過。
2. Windows 沒有執行過（V-3）。NTFS 的摺疊表、`core.protectNTFS`、`core.symlinks=false`、裸名 `git` 的搜尋順序都是推論。第 6 階段紀錄的連結案例在 `windows-latest` 全部 skip（I-S6-3）。
3. Cloudflare 的行為只在各票第 8 階段各觀察過一次。部署端把 `/zh-TW/guide//evil.example` 答成 `Location: /guide/evil.example`，斜線被合併（`stage8-T-0077.md:80`），和本機 wrangler 不同。同源由 D154 的構造保證，不靠這次觀察；Cloudflare 改變正規化時要重看（OQ-037）。
4. 第 7 階段讀的是各票第 6 階段修正回合之前的樹：T-0078 讀 rebase 前的 `8b96262`，T-0079 讀 `ed83a69`，T-0080 讀 `e02ad2f`，T-0081 沒有重讀 `create-wxl/src` 的修正。close-out 以第 7 階段的角度補讀了這些改動在 `main` 上的版本（I-FR-1～I-FR-10）：沒有缺陷，沒有被削弱的控制。補讀所依據的修正清單來自各報告，不是擷取的 diff；`security-T-0081.md:11` 的清單就漏了 B-01（I-FR-6、I-FR-11）。
5. `main` 的 required status check 與 Cloudflare 的 build command 不在 repository 裡，沒有查。
6. `security-T-0076-spec.md` 預檢丟棄的 18 個候選沒有逐項紀錄，無法列舉。`code-review-T-0077-disposition.md:163-514` 只做了關鍵字搜尋，沒有逐行讀（I-S6-21）。

## 成立的串連

全部不跨越信任邊界。去向欄的 CT 編號是 close-out 的候選 ticket，OQ 編號在 `.proj.specs/OPEN-QUESTIONS.md`。

| 編號 | 內容 | 為什麼留在模型內 | 去向 |
|---|---|---|---|
| BA-4、BB-5（別名那一半）；T-0081 C3、C9 | RC3 的摺疊鍵是 `normalize('NFC').toLowerCase()`（讀碼驗證：`create-wxl/src/layout-move-range.mjs:186`、`:216`），比 APFS 的摺疊窄（親自查證 V-2）。兩個規劃時都不存在、只差 `ſ`／`s` 或 `ß`／`ss` 的目的地，RC5 的 `lstat` 與 `hasNameAlias` 都查不到；step 9 的 `rename` 會無聲覆寫其中一個（讀碼驗證：`merge-apply.mjs:194`；`flag: 'wx'` 只保護暫存名稱，`:189-191`），報告仍列兩者。完整流程是推論 | 寫這兩個名稱的人本來就有內容權（TB1、TB2）。效果留在靶場內，R5 的還原指令可以復原。但與 TB11 的「never through … a name alias」字面不符 | CT-08；spec 缺口 4 |
| BB-2、BB-10、BA-2；I-S6-9；T-0078 F7、C1、C2、C4；T-0079 LW1 | 同一份 `challenge.yaml` 有兩套讀法。嚴格讀取器不寫終端機（讀碼驗證：`.vitepress/challenge/declaration.ts:71-81`）；`scripts/challenge-numbers.ts:54` 與 `platform/shared/challenges.data.ts:47` 用預設的 `parse`，未知 tag 的 warning 帶著原始位元組印出（親自查證 V-1 的對照組）。hook 的 validator 行（`scripts/challenge-lint-staged.ts:90`、`:145-147`、`:155`）、`restore_entry` 的兩則訊息（`scripts/pre-commit.sh:276`、`:289`）、編號錯誤的 `JSON.stringify`（`challenge-numbers.ts:118`）與 LW1 也原樣印名稱或值 | 寫入者是能 commit 或 merge 的人；TB2、TB6 已接受終端機收到原始控制字元。fork PR 在 CI 只有 `contents: read`（`quality-gates.yml:13-14`） | CT-05；spec 缺口 1、2、8 |
| BA-1；I-S3-1、I-T-2；T-0076 T-2 | W4a 與 UP-E14 的 legacy-brief、orphan-brief 補救句把名稱嵌進句子（讀碼驗證：`scripts/generate-redirects.ts:596-598`；`create-wxl/src/messages.mjs:231-234`）。跳脫只處理 `"`、`\`、換行、C0、DEL、C1（`create-wxl/src/text.mjs:10-12`、`:25-34`），`$(...)`、反引號、`;`、`\|` 與 bidi 字元原樣保留。老師若把印出的名稱貼進沒有引號的指令，會以老師的身分執行（推論，沒有實測）。W4a 只要求資料夾未追蹤，是權限最低的入口 | TB6 與 TB11 承諾的是終端機的完整性；「印出的名稱可以安全貼進 shell」不是 spec 具名的邊界。把名稱改用 shell 引號會和 T-0081 的 E6 決定（一般 slug 原樣印出）相衝 | T0076-followups-open（T-2）；「貼上」是否納入模型請使用者裁定 |
| BB-4、BA-7；T-0081 C5；T-0076 T-4 的例外那一半 | 說明頁的遞迴別名（`title: &a [*a]`）讓 `deepEqual` 無限遞迴（讀碼驗證：`create-wxl/src/layout-move.mjs:53-71`，沒有循環偵測），`RangeError` 落到最外層，印成 CW-E14（`upgrade.mjs:731-735`），不是 UP-E14 `frontmatter`。什麼都沒寫。site 端的嚴格讀取器是否接受有循環的宣告、build 是否因此失敗，是推論 | 升級端 fail-closed，就是 TB10 的「惡意說明頁讓升級停下」；屬可用性與錯誤分類 | CT-07 |
| BA-15；I-T-1、I-FR-10；T-0076 T-1 | 8a 以 `join(rangeRoot, …)` 組出路徑後讀取（讀碼驗證：`layout-move-range.mjs:32`、`:56-58`），沒有「resolve 後仍在靶場根目錄底下」的檢查；`isSameOrUnder` 只在 `git-runner.mjs:30`。Windows 上若關掉 `core.protectNTFS`，含 `\..\` 的已追蹤路徑可能讓 8a 讀到靶場外的檔案（推論，V-3 未查證）。寫入與刪除由 RC3 的 realpath 前綴檢查擋下（`merge-plan.mjs:188-192`） | 只在非預設的 git 設定下成立，前提還要有 commit 權 | T0076-followups-open（T-1），縱深防禦，請使用者裁定 |
| BB-3、PC-2；I-S3-3、I-S3-5；R-10、C-20 | 刻意挑選的 `--from <commit>` base 可以 (1) 壓下 UP-A16：靶場的分歧若和 base 的相同就被濾掉（讀碼驗證：`upgrade.mjs:701-709`），被丟的宣告值不逐筆回報；(2) 決定是否寫入 `primaryLocale: en`（`upgrade.mjs:654`）；(3) 在乾淨合併時刪掉老師加在 `challenge.yaml` 的行。純英文的舊靶場落回 zh-TW 時，build 以 PL-E10 失敗，不是無聲翻面；「新版面 base 加舊版面靶場」沒有 end-to-end 測試 | TB10、TB11 與 0006 B1 已明文列為不保護。效果要老師自己讀報告、commit、push 才上線；R1 會標示 base 未經檢查 | 只記錄；spec 缺口 9 |
| BB-7、BA-9、BA-10；R-5 | 冷載入已發布的 `/<T>/` 頁就寫入偏好（讀碼驗證：`.vitepress/theme/composables/useArrivals.ts:194`），鍵是 `wxl-locale`（`.vitepress/theme/i18n/index.ts:10`）。同一個 GitHub Pages owner 下的靶場共用它；各靶場的主語系不同時，同一個語系代碼的落地語言不同。IndexedDB 的名稱寫死為 `challenge-tools`（`useChallengePersistence.ts:192`） | TB7 逐字接受。只影響介面語言與根轉向，用切換器可還原。IndexedDB 共用是 OQ-018 既有的事，本 epic 沒有動它 | OQ-018 的 2026-12-11 更新；BA-9 的 challenger 建議開票：rebrand 改名 `wxl-locale`（`scripts/fork-init.ts:842`）卻不改名 `challenge-tools`（`useChallengePersistence.ts:192`），rebrand 後學員資料仍共用，列給使用者挑選 |
| BB-9、BA-12、BA-8；T-0077 C4-11、C4-12、C2-07 | 搬移把舊英文說明頁的宣告鍵寫進 `challenge.yaml`；build 把整份宣告展開進每個語系頁的 page data（讀碼驗證：`.vitepress/challenge/plugin.ts:165`）。沒有 flag 的自動檢查，Y106 只在第 7 階段人工檢查。epic 之前的 build 是否同樣整份展開，沒有用 git 查（推論） | TB2 明文要求宣告不放機密；flag 外洩是 ADR-0005 的 defect class 3；寫宣告的人就是寫說明頁的人 | OQ-034 |
| BB-8、BA-13；I-S3-13；T-0077 C1-03、C2-04、C2-05；K-7 | 首頁連結只要帶 scheme 就原樣放行（讀碼驗證：`.vitepress/home-links.ts:46-47`），`javascript:`、`data:` 也是；D141 只擋 `//`（`:43`）。`challenge.yaml` 的 `head` 等頁面鍵作用在該題的每個語系頁 | 寫這些的人可以直接在頁面放 script，能力相同（TB2） | 只記錄；spec 缺口 10；被合併的 PR 用冷門鍵避開審查，併入 T77-22 的主題交使用者 |
| BB-13；T-0081 C10 | `range.json` 只要已有 `primaryLocale` 這個鍵就不追加（讀碼驗證：`merge-apply.mjs:84`）。先放進去再做跨版面升級，`en` 就不會被記錄 | TB1 的「Does not protect」逐字寫了這件事 | 只記錄 |
| BB-14；I-S3-4；T-0077 C4-02、C4-03、C2-09；R-16 | keygen 以 `resolve(srcDir, appRef)`、`resolve(srcDir, flagRef)` 取檔（讀碼驗證：`scripts/challenge-keygen.ts:635`、`:661`），沒有限制在 `src/` 底下；`src/` 底下的符號連結被跟隨（`scripts/challenge-utils.ts:77`）。內容進公開的 `runtime.wasm`。Windows 上裸名 `git` 會先找 cwd（`.vitepress/primary-locale.ts:77`、`:84`；推論） | 內容合併者在 build 與 keygen 本來就有程式執行權（R-3）。`*.wasm` 被 ignore（`.gitignore:76`），CI 打包的是 runner 上的檔案；只有維護者在本機 build 後直接上傳 dist，本機檔案才會外流。升級帶不進符號連結（TB10） | 只記錄；殘留是 PR 審查時的可見度，併入 T77-22 |
| BA-11；I-S3-6；R-12 | `<locale>/smoke-fixtures/` 底下任何深度的 `.md` 都算 smoke fixture（讀碼驗證：`.vitepress/pageList.ts:27-30`），`WXL_SMOKE_PAGES=1` 時全部發布（`.vitepress/config.mts:46`）。搬移後老師放在那裡的頁面也在其中，這時受影響的是機密性 | 能設部署環境變數的人本來就有部署權；repository 裡沒有任何會部署的 build 設這個旗標 | 只記錄；spec 缺口 11 |
| BA-14；I-S3-2；T-0081 C8、T-0078 C3、T-0076 O-4；R-11 | `jsonValue` 的跳脫不含 bidi、零寬字元與 U+2028/2029（讀碼驗證：`text.mjs:10-12`、`:25-34`）。這些字元原樣進 R2、R6 行（`create-wxl/src/upgrade-report.mjs:117-119`、`:155`）與 base 端 UP-E14 的開頭 | TB1 與 R-11 已接受 bidi。只是視覺誤導，`git status` 與 `git diff` 不受影響 | spec 缺口 4 |
| BA-16；T-0077 C4-14 | L4 的說明擷取只認 LF 的 frontmatter（讀碼驗證：`scripts/wxl-solver/build-player-package.ts:55`）。CRLF 說明頁的 frontmatter 會進盲解者拿到的 description | 不屬於任何信任邊界；L4 是維護者本機的品質關卡，CI 不跑 | 只記錄（品質），併入 T77-22 |
| PC-4；I-S3-9、I-S3-10；R-13、R-15；T-0080 C3 | `/zh-TW/<資料夾>/*` 規則（讀碼驗證：`platform/public/_redirects:73-76`）會把 `platform/public/zh-TW/<頁面資料夾>/` 底下的靜態檔，302 到根目錄下的同名路徑 `/<資料夾>/<路徑>`（主語系的位置；那裡可能是另一個檔案，也可能 404）。靜態檔與 splat 的優先序沒有在部署端觀察過（推論）；根層的 `/zh-TW/stage8.txt` 回 200（`stage8-T-0077.md:97`） | 沒有攻擊者，是老師自己的內容配置；同源；已寫進 S69 與 README | OQ-037 |
| I-S6-13、I-HK-7、I-T-6；T-0076 T-6 | hook 逐題驗證時不先跑 layout check（讀碼驗證：`scripts/challenge-lint-staged.ts:95`），`--staged` 的產生器也不跑（`scripts/generate-redirects.ts:649-651`）。`challenge.yaml` 或 `index.md` 若是指向靶場外的符號連結，hook 會讀連結目標，並把 yaml 的錯誤摘錄印到老師自己的終端機（推論，沒有執行）。build 與 CI 以 PL-E07 擋下 | 能放連結的人有 commit 權，本來就能改 `scripts/pre-commit.sh`；輸出不外流。TB1 的「a symbolic link is not followed」只限 `range.json` | T0076-followups-open（T-6） |
| I-S6-20 | hook 與 build 寫 `platform/public/_redirects` 時跟隨符號連結（讀碼驗證：`scripts/pre-commit.sh:608`；`scripts/generate-redirects.ts:436-437`）；layout check 不看 `public/`。連結指向靶場外時，產生的規則會覆寫那個檔案（推論，沒有執行） | TB1 已寫明 `platform/public/` 底下的連結被跟隨；放連結的人有 commit 權。寫入方向原先沒有被點名 | 只記錄；可選的強化列給使用者 |
| I-S6-2（I-S6-1、I-S6-3 第四關判不成串連，只為交代去向列在此）；T-0081 B-05、C-5、C2、C4、C11 | 8a 的 walk 走進 submodule 的 working tree，印出誤導的 `alias` 行；同一題的說明頁與宣告可能落在不同的 0006 列，留下沒有宣告的說明頁；C2 的前綴衝突；C4 的 base 端沒有摺疊；C11 的 `core.symlinks=false`。都是讀碼，沒有在終端機重現 | 都 fail-closed，或可由 R5 還原；只有 C-5 可能留下過不了 `challenge:validate` 的靶場，base 那個變體屬 0006 B1 已接受的殘留 | OQ-038 |
| I-FR-2 | B-04 的修正用 NFC 對照加 `dev`／`ino` 判斷「已追蹤」（讀碼驗證：`layout-move-range.mjs:90-99`）。被 ignore 的 NFD 名稱若是已追蹤 NFC 頁面的 hard link，會被跳過，不報 `ignored`（推論） | hard link 只有老師自己在本機能建立；影響留在靶場內 | 只記錄（hardening） |

## 已反駁或只留下 hardening 的串連

| 編號 | 串連 | 判定、理由與條件 |
|---|---|---|
| BB-1、PC-1 | `--from <commit>` 的 base 文字經 diff3 的 `\|\|\|\|\|\|\|` 段落進入 `challenge.yaml`（`merge-plan.mjs:314`），再被預設的 `parse()` 或 validate 的錯誤摘錄印到老師的終端機 | **在測試的形式下不跨越**。帶衝突標記的檔案讓 `parse()` 直接丟錯，不印 warning（親自查證 V-1）；validate 只取第一個 yaml 錯誤（讀碼驗證：`scripts/challenge-validate.ts:82-83`），它一定落在 `<<<<<<<` 標記。hook 這一環也斷了：有 stage 時，`challenge-lint-staged` 走嚴格讀取器並先結束（`pre-commit.sh:588-596`；`challenge-validate.ts:167`）；沒有 stage 時，`stash push --keep-index` 把檔案拿走（`pre-commit.sh:561-563`）。乾淨合併不會把 base 的文字帶進結果，所以不需寫入權的入口只有衝突檔。不帶標記的 sink 是 T-0077 C2-01，寫入者要能 commit。條件：只測了一種衝突檔形式 |
| BB-5（其餘各半） | 升級刪到或寫到被 ignore、未追蹤的檔案 | 已反駁。move 的 `from` 只來自已追蹤清單；RC5 用磁碟上的 `lstat`、RC6 擋被 ignore 的新路徑，任何 RC 失敗都在寫入前停下（讀碼驗證：`upgrade.mjs:605-609`）。C13 的 TOCTOU 是 TB11 的模型外。「merge 側不會對未追蹤路徑產生刪除」沒有讀完 `planMerge`（推論，屬 0006 既有的面）。別名那一半改列上一節 |
| BB-6、BA-5、BA-6；I-S3-7、I-S6-19 | D154 的 splat 或 client 的 not-found 轉向，把學員送到站外 | 已反駁，構造上不可能。edge：資料夾名稱要符合 `^[A-Za-z0-9][A-Za-z0-9._-]*$`，目標固定是 `/<name>` 或 `/<name>/:splat`（讀碼驗證：`scripts/generate-redirects.ts:103`、`:127`、`:130-132`）。client：含 `//`、`\`、`..` 的路徑沒有候選（`.vitepress/theme/i18n/pages.ts:50-51`），目標只會是頁面清單的項目。Cloudflare 對 splat 的正規化是推論，第 8 階段各觀察一次，沒有站外結果 |
| BB-11 | hook 的完整性問題讓過期或錯誤的 `_redirects` 上線 | **有條件的反駁**。`pnpm build` 在 `docs:build` 之前重產整份檔案（讀碼驗證：`package.json:30`）；CI 逐位元組比對（`tests/unit/site/redirects-generated.test.ts:842-856`，由 `quality-gates.yml:70-71` 執行）。條件在 repository 以外：branch protection 要求 test job，或部署指令是 `pnpm build`。兩個都不成立時，上線的也只是某次正確產生的舊版 |
| BB-12 | smoke fixture 的三個弱點合起來，讓 fixture 頁面出現在正式站 | **有條件的反駁**。三個環節各自為真，但 repository 裡只有 `site-smoke` job 設 `WXL_SMOKE_PAGES`（讀碼驗證：`quality-gates.yml:239`），那個 job 不上傳也不部署；`release.yml:81-94` 會上傳 zip，但沒有設旗標。條件在 repository 以外：老師自己改過的 deploy workflow 讀不到。可選的強化：把檢查加進 `release.yml`，並改成 fail-closed（`quality-gates.yml:125`） |
| BA-3 | 題目資料夾裡的 `challenge.yaml` 或 `src/app.py` 是符號連結，`challenge:retype` 順著連結寫到資料夾外 | 已反駁。機制為真（讀碼驗證：`scripts/challenge-retype.ts:361`，沒有 `lstat`），但能放連結的人已經能在老師的機器上執行程式；T-0077 C4-05 已處置符號連結這一半。hardening：寫入前用 `lstat` 拒絕連結，併入 T77-22 |
| PC-3；I-HK-1～I-HK-6、I-HK-8 | hook 缺席（T-0064、`--no-verify`）時，放在 hook 裡的保護失效 | 已反駁。slug 文法與編號衝突的拒絕在共用的產生器裡，不是 hook 專屬（讀碼驗證：`scripts/generate-redirects.ts:327-328`），build 與 CI 都會踩到。只剩 CI 擋、`pnpm build` 不擋的是 W6a、W6b（缺主語系說明頁）與 analyze 的警告，都不是安全保護。CI 是合併閘門，不是部署閘門：直接 push 到 `main` 會先部署 |

BA-7、BA-8、BA-12 也被第二關判為已反駁，它們的組成與上一節的 BB-4、BB-14、BB-9 相同，已併在那些列。I-S6-1、I-S6-3、I-FR-2 第四關判為不成串連，列在上一節的表中只為交代去向。

## 對第二關判定的更正

- **R-1（BB-1）**：第二關判 crossesBoundary=true，但自己把終端機那一環標為推論。完整性檢查指出 hook 這一環被嚴格讀取器與 `stash --keep-index` 打斷；V-1 顯示衝突檔不印 warning。改判：在測試的形式下不跨越。剩下可達的 sink 是單獨執行的 `redirects:generate`（`package.json:34`）與不帶 slug 的 `challenge:validate`（`challenge-validate.ts:440-442`），兩者都要一份不帶標記的檔案。
- **R-2（BB-5 對 BA-4）**：兩者對同一組環節判法相反。V-2 證實摺疊鍵比 APFS 窄，BB-5 的別名那一半改為「成立、影響窄」，與 BA-4 一致。
- **R-3（BB-14）**：建議欄說被合併的 PR 用一行 `app: /絕對路徑` 取得「改任何頁面做不到的效果」，與 BA-3、BA-8 的判定矛盾。內容合併者本來就有程式執行權；殘留限縮為審查時的可見度。
- **R-4（BB-6）**：結論正確，引用的部署端證據有誤。實際輸出是 `Location: /guide/evil.example`（`stage8-T-0077.md:80`），不是 `/guide//evil.example`。手動檢查指令裡的 `WXL_PRIMARY_LOCALE` 沒有作用，主語系來自 `range.json`。
- **R-5（BB-4）**：site 端的例子不能用 `backend`，它是驗證會檢查的欄位；應改用不受驗證的自訂鍵。keygen 會不會先停下沒有證實。
- **R-6（BA-15）**：判定理由承認關掉 `core.protectNTFS` 時 8a 會讀到靶場外的檔案，「已反駁」判得過強。V-3 無法查證，改為「只在非預設的 git 設定下成立」，縱深防禦交使用者裁定。I-FR-10 補充：讀取還受「工作樹乾淨」限制，寫入與刪除由 RC3 擋下。
- **R-7（BB-11）、R-8（BB-12）**：兩個反駁都改為有條件，條件見上表。
- **其他**：PC-2 的候選說 BB-13 沒有涵蓋「base 版面決定是否寫入」這一半，不成立，D105 的三個條件與 U104 已涵蓋。BB-10 列的出口有兩處不成立：W4、W6 行已經跳脫（`generate-redirects.ts:557-559`），`:338` 在控制字元的前提下到不了。BA-13 引用的邊界應是 TB2 的外部連結，不是 D141。完整性檢查第 6 項說 slug 文法「只靠 hook」，I-HK-6 更正為不是。

## 漏掉的輸入（完整性檢查與第二輪）

完整性檢查提出 8 項，第二輪逐項補讀，結果都不跨越邊界：

| # | 漏掉的輸入 | 第二輪的結果 |
|---|---|---|
| I-1 | 第 3 階段 red team 的 R-10、R-12、R-13、R-15 沒有被任何候選引用 | I-S3-1～15：8 項落在已接受的殘留內，6 項不成串連，1 項未定（I-S3-1，與 BA-1 併案交使用者）。R-1、R-2 的站外轉向前提已被 D154 取代，R-5 的前提已被 D154 與 D138 取代 |
| I-2 | 第 6 階段帶安全意涵的 finding 沒有列入 | I-S6-1～21：15 項不成串連，5 項落在已接受的殘留內（I-S6-2、-9、-13、-14、-20），1 項是範圍落差（I-S6-21） |
| I-3 | T-0077、T-0078 第 8 階段 S61 的原始輸出沒有讀 | 已讀，見 R-4 與限制 3 |
| I-4 | 第 7 階段審的不是落地的版本 | I-FR-1～11：10 項沒有發現，1 項是範圍限制（I-FR-11），見限制 4。T-0081 C1 已在 `main` 修正（`layout-move-range.mjs:51-58` 先查父層連結再讀）。`scripts/pre-commit.sh` 在 rebase 後的 hunk 沒有用 git 逐行比對（I-FR-9） |
| I-5 | 預設 `parse()` 的讀取點漏了完整 validate 與 retired 目錄；嚴格路徑也會轉印 yaml 的訊息 | 併入 BB-2 那一列與 CT-05。PC-1 確認轉印的摘錄到不了 base 段落 |
| I-6 | Out of Scope 的 T-0064（hook 缺席）與 B-O8 沒有被評估 | PC-3 與 I-HK-1～8，已反駁；B-O8 見 I-S3-10，同源的兩段跳轉 |
| I-7 | T-0076 的後續項只追了 T-1、T-2、T-5、T-6 | I-T-1～6：T-5 已落地；T-4 的程式那一半已落地（`merge-apply.mjs` 的 `& 0o777`），測試那一半沒有；T-3 由 RC3 涵蓋 range 端，base 端沒有摺疊（OQ-038 的 (e)）；T-1、T-2、T-6 沒有落地，列在 T0076-followups-open |
| I-8 | spec 預檢丟棄的 18 個候選無法列舉 | 只記錄，見限制 6 |

完整性檢查另外列出 15 項各票 carried 清單漏列的事項（T-0080 C2、C3、C7；T-0081 C6、C8、C9；`security-T-0076.md` 與 `security-T-0077.md` 的紀錄更正；第 8 階段的觀察等）。它們不是串連，已交給 close-out 的分類處理；與信任邊界措辭有關的進了下一節。

## spec 缺口

這些是 spec 與 traceability 的信任邊界文字和 `main` 不一致的地方。依 parent 的決定，只列在這裡，不改 spec。

**close-out 分類記錄的七項**：

1. **TB6 的 hook 名稱**（`spec.en.md:410`，「Does not protect」）：「Without T-0059, a name with whitespace splits a rule and an all-digit slug can shadow a number; without T-0058, names with control characters reach the hook's terminal raw」。T-0078 做了 T-0058 的第 3 項，hook 的 W4、W6 行已跳脫；validator 的行與 `restore_entry` 的訊息仍原樣印。traceability 的 TB-S4 從 2.7 版起有寫（`traceability.md:1855`），spec 這一列和 zh-TW 對照（`spec.zh-TW.md:158`）沒有。
2. **TB2 漏了 LW1**（`spec.en.md:406`，「Does not protect」）：「PL-E13–PL-E18 print paths and frontmatter keys bare, so a control character in a folder name or a key reaches the terminal raw there (D140)」。漏了本 epic 新增、原樣印 `relativePath` 的 LW1（`traceability.md:1131`），也漏了原樣印 `challenge.yaml` 值的 validate 與 keygen 訊息（T-0076 O-3）。
3. **TB5 的「segment」**（`spec.en.md:409`，「Protects」）：「Every rule's target is same-origin by construction (a fixed first segment, or the name of a top-level entry of the primary folder, with at most one slug or splat segment after it, or a literal page); no target begins with request text (D154)」。`:splat` 會比對路徑的其餘部分，含斜線，不是一段。安全主張不靠這個字；TB-S1 的說法（「with at most one `:slug` or `:splat` after it」，`traceability.md:1852`）才準確。
4. **格式字元與別名**：下列句子說了跳脫或別名保護，卻沒有帶上 TB1 的限制（「bidirectional formatting characters reach messages as they are」，`spec.en.md:405`；TB1 自己也沒有提零寬字元與 U+2028/U+2029）。(1) TB-S4（`traceability.md:1855`）：「Since T-0078 (T-0058 item 3) the hook's W4 and W6 lines print a name through D140's escape, without its quotes (revision 2.7).」(2) Area U 的 B5（`traceability.md:1878`）：「| B5 | Terminal output | Paths, destinations and declaration keys escaped (`jsonValue`) | — | — |」，它的「Does not protect」是空的。(3) TB11（`spec.en.md:415`）的「Protects」結尾：「…a stop writes nothing; outside values are escaped in the report」。(4) TB11 的另一句：「never through a symbolic link, a submodule or a name alias」。別名那一半靠 RC3 的摺疊鍵，它比檔案系統窄（V-2、CT-08）；submodule 那一半碰到 OQ-038 的 (a)。
5. **D124 的清單**（`traceability.md:183`）：列舉的 upstream-only 列比實際在靶場裡 skip 的測試少，漏了 B71 的 smoke case（「the notes pages link to their own locale's reference page (B71, upstream-only)」）、Y39 的存在性 case（「there is at least one challenge with a brief in two locale folders (Y39, upstream-only)」）與 L42（「In a range: test skipped」）。這幾個 skip 斷言的都是上游自己的內容，符合 D124 的規則，只是清單短了。
6. **翻譯說明頁不必是頁面**（D98，`traceability.md:157`）：D98 以「A translation brief whose slug has no legacy English brief ...」定義停止條件，沒有要求那份翻譯說明頁是一個頁面。排除路徑底下的翻譯說明頁會被報成 `orphan-brief`，補救句對它沒有幫助（T-0076 S16、O-6）。升級在這裡保守地停下，是已接受的殘留。
7. **格狀檢視沒有複製控制項**：S53 說「Every numbered entry has a control」，V-S5 說「Controls in every list」（`traceability.md:2241`、`:2773`），都沒有說格狀檢視算不算。`ShortLinkShare` 只出現在清單列，epic 之前就是這樣，本 epic 沒有改。

**串連分析另外指出的措辭**（來自第二關的建議，同樣不改 spec）：

8. **TB10**（`spec.en.md:414`）：「`yaml` itself never writes to the terminal (D144, D145, D146)」。只對升級器與 `readChallengeDeclaration` 成立；`challenge-numbers.ts:54` 與 `challenges.data.ts:47` 用預設的 `parse`，它們的終端機輸出落在 TB2、TB6 已接受的殘留裡（BB-2）。
9. **TB10、TB11 比 0006 B1 的列舉窄**：TB10 只寫「hides an upstream change there」，沒有寫 base 可以被刻意挑來鏡射老師的分歧值、被丟的值不逐筆回報、乾淨合併可以刪掉老師加的行（BB-3、I-S3-3）。
10. **TB2 的首頁連結**（`spec.en.md:406`）：「home-page links are only prefixed with a listed code and checked against the page list, and a protocol-relative one fails (D141)」。帶 scheme 的連結不比對頁面清單，原樣放行（BB-8、BA-13）。
11. **TB9**（`spec.en.md:413`）：「`WXL_SMOKE_PAGES` publishes only two static pages with no script, link or data」。數量由 repository 的內容決定，不是程式的上限；D49 的「a teacher's page placed there is never published by a production build」（`traceability.md:108`）同樣說得太滿（BA-11、I-S3-6）。
12. **TB4 的順序**（`spec.en.md:408`）：「The primary-code strip runs after decoding and after the `//`, `\`, `..` rejection」。程式先去掉主語系那一段（`.vitepress/theme/i18n/lookup.ts:46`），再對剩下的字串做同一套拒絕（`pages.ts:50-51`）。結果一樣安全，文字的順序和程式相反（BA-6）。
13. **TB11 的 `'wx'`**：step 9 的 `flag: 'wx'` 只保護暫存名稱，最終目的檔不被覆寫靠的是規劃階段的 RC5、RC6（BB-5）。spec 沒有寫錯，但讀者容易高估寫入階段的防線。

## 開票

沒有串連跨越信任邊界，依 `review.md` 不需要開票，本分析不開任何 ticket。

下列是分析過程中出現的候選與待決事項，列在回顧供使用者挑選，都不擋本 PR：

- **候選 ticket**：CT-05（TB-S4 以外仍原樣印名稱與 yaml 文字的終端機輸出）；CT-07（遞迴別名落到 CW-E14）；CT-08（RC3 的摺疊鍵比檔案系統窄）；T0076-followups-open（T-1 的根目錄包含性檢查、T-2 的補救句引號、T-4 的測試、T-6 的符號連結 `challenge.yaml` case）；BA-9 的 rebrand 不對稱（把 IndexedDB 名稱納入 `fork:init --rebrand`）。
- **open question**：OQ-018 的更新（同一 owner 下的靶場共用偏好）；OQ-034（flag 的自動檢查，N20）；OQ-037（S61 何時要重看，含靜態檔與 splat 的優先序）；OQ-038（升級搬移的殘留情況 (a)～(e)）。
- **請使用者裁定**：
  1. 「老師把 hook 或升級報告印出的名稱貼進 shell」是否納入威脅模型（BA-1、I-S3-1）。納入的話，W4a 與 legacy-brief 句要改成不放名稱的固定句子，並修訂 E6；不納入的話，在 TB6、TB-S4 與 Area U 的 B5 補一句「印出的名稱不能直接貼進 shell」。**2026-12-28 裁定：不納入**（master session 轉述；見 OQ-040，由下一份 spec 寫明，這份 spec 不改）。
  2. BA-15 的縱深防禦要不要做：在 8a 讀取前與 step 9 寫入前確認路徑仍在靶場根目錄底下（T-0076 T-1），並補一個在 Windows 執行的案例。
  3. T-0077 被駁回的 55 個候選所附的建議，依主題決定（T77-22）：keygen 的 `app`／`flag` 路徑限制、`retype` 的 `lstat`、`release.yml` 的 smoke fixture 檢查、L4 的 CRLF。
- **下一次有機會時補的查證**：在 Windows 與 NTFS 上重做 V-2 與 V-3；用一次真實的跨版面升級跑 V-2 的兩個目的地；用一次 `curl` 觀察 `platform/public/zh-TW/<頁面資料夾>/` 底下的靜態檔（OQ-037）。
