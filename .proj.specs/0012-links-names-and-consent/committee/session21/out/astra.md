以下為唯讀審查，未執行測試。`traceability.md`、`review/`、`committee/` 均相對於 `.proj.specs/0012-links-names-and-consent/`。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| W1 | **epic 0012 內另開票，結案前完成** | 越界覆寫成立，修補範圍須涵蓋 keygen 全部輸出，不能只防護 `runtime.wasm`。 | `scripts/challenge-keygen.ts:783–785、424、833–835`；作者實測：`review/security-T-0099.md:9` |
| L1 | **接受** | git 已先阻止 commit，沒有等待或改動 index／stash；不能宣稱這些案例驗證了 AF／IR 字樣。 | `review/stage-8-T-0099.md:16–18` |
| L2 | **接受本票限制** | 仍以失敗結束，沒有放行；未處理例外屬既有錯誤呈現問題。 | `scripts/challenge-validate.ts:139、421、644` |
| L3 | **接受本票邊界** | 純 `docs:build` 不在 N51 列出的入口內，但 FIFO 等待確實仍存在。 | `traceability.md:504`；`.vitepress/config.mts:147`；`.vitepress/challenge/declaration.ts:67` |
| L4 | **在這個 PR 修** | 沒讀到宣告，不能斷言它「沒有 number」；應保留讀取失敗狀態或抑制這項衍生訊息。 | `scripts/challenge-numbers.ts:80、172、191–194` |
| L5 | **接受** | 符合已定案的化簡規則；被消去的片段沒有拿去開檔。 | `committee/session20/decision-20.md:28`；`scripts/challenge-utils.ts:191–194、216` |
| L6 | **接受，本次明文追認顯示例外** | 例外只及於文字與標籤，沒有放寬開檔、去重或 git 的路徑規則。 | `traceability.md:236`；`scripts/challenge-validate.ts:410、421`；`scripts/challenge-analyze.ts:239、298`；`scripts/challenge-source-display.ts:178` |

**R1：決議落實**

- **中｜`scripts/challenge-analyze.ts:182–187`**：`src/` 不存在就提前返回，未執行字串規則；同時有 AF1–AF4 問題時，分析與另外兩個入口的答案不同，違反 G12。
- **低｜`scripts/challenge-utils.ts:191–194`**：沒有明確處理原始值中的 NUL；含 NUL 的片段被化簡消去後仍可能接受，違反 `traceability.md:236` 的「含 NUL 就是不在」。
- **低｜`scripts/challenge-analyze.ts:169`、`.vitepress/challenge/config.ts:65–75`**：分析先拒絕缺少 `app`，到不了 G11 宣稱的 `app.py` 預設值；應更正 `traceability.md:234` 的入口範圍。
- **低｜條件 1、2 的證據未齊**：`STRASSE.py` 案例沒有要求的能力探測；Linux Unicode 案例「未被略過」也未見紀錄。相同期望值可以保留，但應補能力與執行證據。見 `tests/unit/scripts/source-ref-commands.test.ts:223–235`、`review/code-review-T-0099.md:12`、`docs/reviews/test-plan-T-0099.md:35`。

**R2：程式與敘述**

- **中｜直接呼叫分析函式仍可讀到被拒絕的 app**：`packedFiles` 先掃描，再處理拒絕結果；掃描會跟隨連結，後續 hints 又讀取全部掃描項目。這違反核准 test plan 的直接呼叫要求；**CLI／L2 有前置驗證，不能混稱它們也可走此路徑**。見 `scripts/challenge-analyze.ts:235–240、301–303`、`scripts/challenge-utils.ts:78`、`docs/reviews/test-plan-T-0099.md:49`。
- **中／既有｜W1 應擴大收案**：除公開 WASM，prepared template 的直接複製也沒有連結防護；layout 略過名稱底下的宣告寫回亦有同型問題。見 `scripts/challenge-keygen.ts:424、588–595、783`、`.vitepress/source-layout.ts:16–18`。外部工具寫入 `.opt` 的實際連結行為仍屬**待驗證推論**（`:439`）。
- **低｜PR 描述不準**：L1 只印失敗的 check 名稱，hook 才印全文；這是既有 N33 差異，並非 L6 造成，但 `PR-147-BODY.md:10` 不應把兩者都寫成「指名連結」。見 `scripts/challenge-verify.ts:333–334`、`scripts/challenge-lint-staged.ts:145`。

其他指定寫入點未發現同型的既存連結缺口：redirects 有 `lstat` 防護（`scripts/generate-redirects.ts:420–427、489–493`）；create-challenge 有 layout／collision 檢查，但後續 keygen 仍承接 W1（`scripts/create-challenge.ts:355、370、430`）；translation 使用新資料夾與 `wx`（`scripts/create-translation.ts:215–216`）；fork-init 有祖先／固定路徑檢查並跳過掃描到的連結（`scripts/fork-init.ts:1339–1358、2067–2080`）。

**R3：審查後修正**

沒有發現額外需要退回的程式問題。原審查終點 `f68500d` 對應目前的 `722437f`；後審產品程式修正是 `b887ba4`，已讀其 diff。後續 `756f32f`、`67df4c1`、`5b1eb19` 是文件與驗證紀錄變更。R1、R2 的未解事項仍須處理，審查紀錄也應更新至實際修正後的 HEAD。

**R4：測試可能漏掉的 mutation**

31 項只有分組數量，無逐項紀錄；不能斷言作者曾否試過以下兩種。兩項均為**靜態推論，未執行 mutation**。

- **中｜keygen 先讀連結目標，再照常印 AF5 並退出**：現有 keygen 連結案例的目標是一般檔案；輸出與檔案快照無法證明「沒有讀取」。應補讀取探針或連結指向 FIFO 的案例。見 `tests/unit/scripts/source-ref-commands.test.ts:114–143`。
- **中｜keygen 的 flag 開檔退回宣告寫法**：Unicode 正向 keygen 案例只改 app，因此將 `flag.at.path` 改回宣告路徑，可能直到區分 NFC／NFD 的檔案系統才出錯，現有測試仍綠。應補自訂 Unicode flag 的實際讀取與結果驗證。見 `scripts/challenge-keygen.ts:678`、`tests/unit/scripts/source-ref-commands.test.ts:258–267`。

**PR #147 在修正 L4、R1 的規則與文件落差、R2 的直接分析讀取問題，補齊上述測試證據，並把 W1 排入 epic 結案前必完票之後可以合併。**