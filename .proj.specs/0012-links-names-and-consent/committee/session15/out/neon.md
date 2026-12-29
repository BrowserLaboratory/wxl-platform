### 投票與標記列決議

| 項 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| **TQ1** | **A（附條件）** | 還沒寫入前不動既有檔案才不會新增資料遺失，比 C（把剛存的新版蓋成舊版、逼老師去 `/tmp` 撿檔並留未清理暫存夾）更穩；但必須規定 `WROTE=true` 緊接在 `cp` 寫入 `$REDIRECTS` 之前設定（不可在 `cp` 之後），以防 `cp` 寫到一半中斷留下半毀檔；剩餘風險為寫入後至 `git add` 前的覆寫與極端雙併發（stash 弄丟同時外部重建不同內容時原版不放回也不備份）。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L5-L11)、[measure-T-0095.md](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md#L33)、[prototype-T-0095-hook.patch](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L85-L89) 與 [#L149-L152](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L149-L152)（雙併發與 `cp` 中斷為推論） |
| **TQ2** | **A** | 刪除失敗說 `could not be written` 違反訊息準確原則，加 `could not be removed` 與 HK3 對稱。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L13-L17)、[measure-T-0095.md](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md#L34)、[traceability.md](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md) HK5 |
| **TQ3** | **A** | 工作目錄無該資料夾而 index 是連結時，stash 會把連結放進工作目錄，於 HK1 直接拒絕可提早停且少一個條件。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L19-L25)、[measure-T-0095.md](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md#L14) |
| **TQ4** | **A** | 由上往下遇不可搜尋資料夾即止步是一致規則，不必為根目錄開例外。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L27-L31)、[traceability.md](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md) L6、L8 |
| **TQ5** | **同意建議** | `ForkInitResult` 加 `skippedLinks: string[]`（UTF-16 排序）與既有欄位風格一致；預覽走訪確實沒跟隨連結，不需換時態。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L33-L37)、[scripts/fork-init.ts](<副本>/scripts/fork-init.ts#L454-L464) |
| **TQ6** | **同意建議（W8 → HK1 → O6）** | W8 判 commit 形式無關檔案，O6 會叫老師 `git add` 整個 `platform/`，若在 HK1 前會誤導老師把連結 stage 進去。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L39-L43)、[scripts/pre-commit.sh](<副本>/scripts/pre-commit.sh#L172-L234) |
| **TQ7** | **同意建議** | F15 改由 `redirectsFor`（在 A0 之後、首次寫入之前）注入資料夾仍真實測到寫入失敗與收斂；`uncaught failure` 改為產生器未匯出 `redirectsFor` 仍觸發 async rejection 走 `main().catch` 結束碼 1；其餘三項皆為 A0／D13 既有覆寫範圍。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L45-L58)、[scripts/fork-init.ts](<副本>/scripts/fork-init.ts#L1417-L1419)、[#L1698-L1705](<副本>/scripts/fork-init.ts#L1698-L1705)、[#L2002-L2010](<副本>/scripts/fork-init.ts#L2002-L2010)、[fork-init.test.ts](<副本>/tests/unit/scripts/fork-init.test.ts#L5632-L5663)、[#L5745-L5755](<副本>/tests/unit/scripts/fork-init.test.ts#L5745-L5755) |
| **TQ8** | **五項皆接受** | (1) 空資料夾 git 不追蹤；(2) `git add` 中途訊號屬現況且不丟內容；(3) Windows 未涵蓋明載於文件、Linux CI 由 C3 守住不可略過；(4) 放回 TOCTOU 已在 TB1；(5) 不自動清備份是保護機制，由 README 說明取回與刪除。 | [T-0095-questions.md](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md#L60-L66)、[traceability.md](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md) TB1、X-1 |
| **標記列與既有測試表** | **核准（附註）** | ⚠ 列完整涵蓋所有刪改／放回既有檔的行為；★ 與 ◆ 對應 TQ1–TQ6（建議 A2、B2 補標 ★，因 TQ4／TQ3 實質修訂規格）；95 個既有 `fork-init.test.ts` 變更中 57 個僅因 `expectRefusal` 整物件比對多兩空陣列欄位，未放寬斷言。 | [test-plan-T-0095.md](<副本>/docs/reviews/test-plan-T-0095.md#L6-L9)、[#L23-L50](<副本>/docs/reviews/test-plan-T-0095.md#L23-L50)、[#L70-L83](<副本>/docs/reviews/test-plan-T-0095.md#L70-L83)、[fork-init.test.ts](<副本>/tests/unit/scripts/fork-init.test.ts#L5181-L5195) |

---

### 反例

1. **`WROTE=true` 設在 `cp` 之後，或 `put_back` 條件漏掉 `PUSH_STARTED=true` 而 `OWN_ENTRY=""`**（嚴重度：**高**）
   - **寫錯方式**：(a) 在 TQ1 選項 A 下，實作把 `WROTE=true` 放在 `cp "$WORK/expected" "$REDIRECTS"` 的下一行；當 `cp` 寫到一半失敗或遭訊號中斷時，`_redirects` 已是半寫狀態但 `WROTE=false`，`put_back` 誤判為「外部新內容」直接略過且刪掉 `$WORK/saved`，既沒放回也沒備份。(b) 把 `finish()` 觸發 `put_back` 的條件誤寫成 `[ -n "$OWN_ENTRY" ] || [ "$WROTE" = true ]`，而非 `[ "$PUSH_STARTED" = true ] || [ "$WROTE" = true ]`；因為 B6 假 `git` 都在建好 entry 後才 `rm -rf`，所以不會紅，但 push 尚未建立 entry 就失敗且影響工作目錄時會漏放回。
   - **守不住的列**：B6、B7（L31）。
   - **要補的案例**：(a) 以測試用 `cp` 或模擬寫入中斷：在 `WROTE=true` 後讓目標檔變為半寫／不同內容且 `cp` 結束碼非 0，斷言舊版放回且無殘留暫存夾。(b) `stash push` 失敗且未建立 `refs/stash` 新 entry（`OWN_ENTRY=""`）但 `platform/public` 已被移除，斷言 `_redirects` 仍放回且 `refs/stash` 不變。

2. **B6 的順序 mutation 無法由單純 `rm -rf` 驗出，且失敗出口未明確斷言沒有殘留匿名 stash**（嚴重度：**高**）
   - **寫錯方式**：(a) 若把 `put_back` 移到 `restore_entry` 之前，在「假 `git` 只做 `rm -rf platform/public`」的案例裡，`put_back` 先建目錄放 `_redirects`、接著 `restore_entry` 再還原 `other.txt`，兩邊都成功，B6 的順序 mutation 不會變紅；但在「stash 後 `platform/public` 變連結、原 stash 還原會換回目錄」時（[measure-T-0095.md](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md#L27)），放前面會誤報 HK3 而不放回。(b) 若 `finish()` 在 HK2 或 `put_back` 失敗時提早結束、跳過 `drop_entry`，B5/B8 未強制比對 `refs/stash`，會留下沒人知道的 stash。
   - **守不住的列**：B5、B6、B8（L27、L29、L31）。
   - **要補的案例**：(a) 明定以「stash 後 `platform/public` 換成連到外面的連結（HK2）且 `restore_entry` 會把目錄換回」驗證順序：先 `restore_entry` 再 `put_back` 應無 HK3 且 `_redirects` 復原、外面不變；mutation 移回之前必須變紅。(b) B5、B6、B8 每案均比對 `refs/stash`（除 H51 與 `index_gone` 應保留並由 W9 印出 id 外，其餘出口均不可多出 entry，且老師既有 stash entry 須完好）；另補一筆 `EMPTY_PATCH=true`（cached-only `git rm -r --cached`）路徑下的放回測試。

3. **測試讀到執行機器的 `umask`、`TMPDIR`、`LC_ALL`/`LANG`、`CDPATH` 與未隔離的 `GIT_*`**（嚴重度：**高**）
   - **寫錯方式**：(a) 若測試用預設權限（在 `umask 0022` 為 `0644`）測 B6「權限位元相同」，實作忘記 `cp -p` 只寫 `cp` 仍會產出 `0644` 而全綠。(b) [preCommitRepo.ts](<副本>/tests/__helpers__/preCommitRepo.ts#L113-L122) 的 `isolatedEnv` 繼承機器的 `TMPDIR`、`LC_ALL`/`LANG`、`CDPATH`；未給每案獨立 `TMPDIR` 會讓「暫存資料夾已刪」與 HK3 備份檢查受機器 `/tmp` 干擾，未清語系與 `CDPATH` 也會掩蓋環境相依。(c) `fork-init.test.ts` 的 `runCli`（[#L5055-L5063](<副本>/tests/unit/scripts/fork-init.test.ts#L5055-L5063)）直接繼承 `process.env`（含 `GIT_*`、`LC_ALL`）。
   - **守不住的列**：B6、B8、B9、A4、A10。
   - **要補的案例**：(a) B6 把原本的 `_redirects` 設成非預設權限（如 `0600` 或 `0750`），並在非預設 `umask`（如 `0022`）下驗證放回後權限位元仍精確相同（mutation：`cp -p` 改 `cp` 必紅）。(b) B6、B8、B9 每個案例配獨立空目錄作 `TMPDIR`，驗證結束後目錄空（成功放回）或恰留一個備份夾（HK3）；並在 B1／B8 至少一案設 `CDPATH` 與非英文 `LC_ALL` 確認不影響 `look_at` 與輸出。

4. **`fork:init` 預覽與執行動作清單未共用同一資料源，或 A0 沒有排在所有樹讀取與 `redirectsFor` 之前**（嚴重度：**高**）
   - **寫錯方式**：(a) `dryRun` 路徑另外拼 `actions`，在「目標檔原本不存在（動作 `create`，如 `deploy.yml` 或 `range.json`），但旁邊已有可讀的 `<file>.fork-init-tmp` 殘留」時，預覽漏列 `delete <tmp>` 或真實執行刪了卻沒列（[scripts/fork-init.ts](<副本>/scripts/fork-init.ts#L698-L706) 原本把清暫存寫在 `writeAnchorFile`，`dryRun` 進不去）。(b) 實作把 A0 拆成各 anchor 各自檢查，而不是在進入任何讀取前一次做完；A4 只測 `package.json` 非 JSON，若 `package.json` 正常但 `range.json` 非 JSON（A10）且後面的 `platform/zh-TW/index.md` 是連到 FIFO 的連結，就會先報 A10 或呼叫 `redirectsFor` 甚至卡在 FIFO。
   - **守不住的列**：A4、A7、A10（L10、L14、P6、P11）。
   - **要補的案例**：(a) A7／A10 補「檔案不存在（`create`，如 `range.json` 或 `deploy.yml`）＋可讀的 `<file>.fork-init-tmp`」：預覽與執行皆須先列 `delete`/`deleted <tmp>` 再列 `create`/`created <file>`，且執行後殘留已刪。(b) A4 補「`package.json` 正常、`range.json` 壞 JSON 或缺 A9、同時後段固定路徑（如 `_redirects` 或首頁）連到 FIFO」：須只報 A0、不呼叫 `redirectsFor`（spy 斷言 0 次）、不卡住。

5. **hook 的 `look_at_index` 多行比對漏判，與 `--plain-form` 對尾端 NUL 的切片錯誤**（嚴重度：**中**）
   - **寫錯方式**：(a) 原型 [prototype-T-0095-hook.patch](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L55-L64) 的 `look_at_index` 用單一 `case $entry in` 比對 `git ls-files -s` 整個多行輸出；若 index 有衝突（多 stage entry，例如 stage 1 是 `160000` 或 `100644`、stage 2 是 `120000`），只比對首行前綴會漏判連結或直接放行；且未驗證 `git ls-files -s` 失敗時是否立即非 0 退出。(b) 原型 `--plain-form`（[#L22-L23](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch#L22-L23)）用 `.split('\0').slice(0, -1)`，若輸入未以 NUL 結尾會靜默丟掉最後一個路徑。
   - **守不住的列**：B2（L26）、`--plain-form` 單元測試。
   - **要補的案例**：(a) B2 補「index 的 `platform/public` 同時含多筆 stage（例如 stage 1 檔案＋stage 2 連結，或 stage 1 gitlink＋stage 2 連結）」與「`git ls-files -s` 失敗時 hook 以非 0 停下、不繼續跑 stash」。(b) `redirects.test.ts` 的 `--plain-form` 補「結尾有 NUL（`a\0b\0`）與無尾端 NUL（`a\0b`）的明確契約」，以及含 `"`、`\`、ESC、LF 的混合輸入。

6. **`fork:init` 誤檢不該有的暫存路徑（B 模式與無暫存檔列），以及 B 模式 FL1 漏測排序與「非固定路徑的 `README.md` 連結」**（嚴重度：**中**）
   - **寫錯方式**：(a) 實作對所有固定路徑一律檢查 `.fork-init-tmp`，忽略了「Fixed paths」表中 `scripts/templates/deploy.yml.template` 永不寫入（無暫存路徑）與 B 模式直接寫入（無任何暫存路徑），誤以 A0 擋下。(b) B 模式 `walkTextFiles` 收集 `skippedLinks` 時忘了 UTF-16 排序，或忘了過濾 `SELF_EXCLUDE`（`scripts/fork-init.ts` 本身是連結），或在 B 模式下遇到 `README.md` 連結時只不擋卻忘了列進 FL1。
   - **守不住的列**：A5、A6、A8（L12、L17、FL1）。
   - **要補的案例**：(a) A5 補「`scripts/templates/deploy.yml.template.fork-init-tmp` 是連結（A 模式）」與「B 模式下 `package.json.fork-init-tmp` 是連結」皆不觸發 A0。(b) A8 補：多個子目錄連結以反序路徑驗證 FL1 的 UTF-16 排序、`scripts/fork-init.ts`（`SELF_EXCLUDE`）為連結時不列入 FL1、以及 B 模式中 `README.md` 為連到外面的連結時不觸發 A0 且列在 FL1、外部檔不變。

---

### 規格要改的地方

以下均對應 `.proj.specs/0012-links-names-and-consent/traceability.md`（同步更新 `spec.en.md` 對應段落）：

- **D11**：(1) 補「When the hook has not yet started writing `_redirects` (`WROTE=false`), an existing `_redirects` on disk is left alone and the saved copy is put back only when the file is absent; once the hook begins writing it (`WROTE=true`, set immediately before writing), the saved copy is put back as stated unless the bytes already match.」（TQ1）；(2) 將「where `platform` or `platform/public` is a folder in the working tree and a link or a file in the index」改為「where `platform` or `platform/public` is a link or a file in the index, whatever stands in the working tree」（TQ3）；(3) 補「Order before any change: W8 (commit form) → HK1 (target and index) → O6 (first commit).」（TQ6）。
- **HK5**：補「Where the path is as it should be and removal fails, `<state>` is `could not be removed`.」（TQ2）。
- **L6**：將「in the second case it names every fixed path of the run」改為「in the second case it names every fixed path in the root (and its temporary path, if any) and the top-most unreadable folder above each other fixed path, once each, as in L8」（TQ4）。
- **L26**：補「also when `platform/public` is absent from the working tree and is a link or a file in the index」（TQ3）。
- **L27**：補「without a `_redirects` before the commit and `platform/public` without write permission: HK5 with `could not be removed`」（TQ2）。
- **L31**：補「validation refuses after another process wrote new bytes to `_redirects` while the file stayed on disk: the new bytes stay」（TQ1）。
- **Schemas（`ForkInitResult`）**：補「and `skippedLinks: string[]` (sorted by UTF-16 code unit; empty when none)」（TQ5）。
- **FL1**：補「Printed with the same wording in a preview (`--dry-run`).」（TQ5）。
- **Overridden contracts**：依 TQ7 補列五項（0011 F15 改以 `redirectsFor` 注入寫入失敗；`uncaught failure` 改以未匯出 `redirectsFor` 觸發；0004 T2 的 doc-anchor 資料夾改為 A0 並維持無寫入斷言；0011 F12 與 H2 by flag 隨 D13 換警告時態；0011 L10 CLI 隨 D13 換清單格式）。
- **Out of Scope / 已知限制（`spec.en.md` 與 `traceability.md`）**：補列 TQ8 五項限制（以及 TQ1 剩餘的寫入後視窗與雙併發限制）。

---

這份 test plan 在補齊上述六項反例對應的案例（尤其是 B6 的 `WROTE=true` 寫入中斷、`OWN_ENTRY=""` 放回、HK2 順序 mutation、非預設權限＋獨立 `TMPDIR` 與 `refs/stash` 比對，以及 A4 的 `redirectsFor` spy＋A7 的 `create` 殘留暫存檔）並同步更新規格後，可以定案。
