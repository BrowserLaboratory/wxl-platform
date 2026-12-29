| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| TQ1 | **C，附失敗保護** | 先成功另存不同的現有內容才放回舊版；備份失敗不得覆蓋，因 A 會留下「舊版既沒放回、備份也刪了」的狀態（讀碼推論）。 | [原型:93](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch:93)、[原型:128](<副本>/.proj.specs/0012-links-names-and-consent/spec.en.md:115) |
| TQ2 | **A** | `could not be removed` 才準確描述刪除失敗。 | [量測:37](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md:37) |
| TQ3 | **A** | index 已有連結或檔案就應提前拒絕；工作目錄缺資料夾不會消除 stash 帶回連結的風險。 | [量測:14](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md:14) |
| TQ4 | **A** | 採「第一個看不到的祖先只列一次」，才能與 L8 一致。 | [矩陣:486](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:486)、[矩陣:488](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:488) |
| TQ5 | **同意建議** | `skippedLinks` 回傳排序後的原始路徑；FL1 描述已完成的走訪，預覽沿用過去式合理，但須明列 D13 的例外。 | [矩陣:60](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:60)、[矩陣:262](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:262) |
| TQ6 | **W8 → HK1 → O6** | 先處理不支援的 commit 形式，並在要求全面 stage 之前拒絕連結。 | [問題檔:39](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md:39) |
| TQ7 | **附條件同意** | F15 必須保留部分完成及重跑契約；uncaught failure 的 `EISDIR` 斷言必須改，不能宣稱「斷言不變」。 | [既有測試:5691](<副本>/tests/unit/scripts/fork-init.test.ts:5691)、[既有測試:5849](<副本>/tests/unit/scripts/fork-init.test.ts:5849) |
| TQ8 | **①接受空資料夾；②附條件接受 index 分歧；③接受 Windows 未驗證；④接受 TB1 例外；⑤接受保留備份** | ①不得稱整樹未變；②須區分普通 index／`index.lock` 並記錄結果；③不得宣稱驗證通過；④不得承諾能防競態；⑤須能找到、取回及清除備份。 | [問題檔:58](<副本>/.proj.specs/0012-links-names-and-consent/review/T-0095-questions.md:58)、[TB1:395](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:395) |
| 標記列及既有測試 | **補正後核准** | 既有 ⚠ 方向可採，B7 依 C 重寫、B2 補 ★、A11／B11 補 ⚠，◆ 隨決議更新；同意所列 95 案的修改範圍，其中 57 案只補空欄位並保留完整物件比對。 | [計畫:35](<副本>/docs/reviews/test-plan-T-0095.md:35)、[計畫:43](<副本>/docs/reviews/test-plan-T-0095.md:43)、[計畫:72](<副本>/docs/reviews/test-plan-T-0095.md:72)、[比對函式:5129](<副本>/tests/unit/scripts/fork-init.test.ts:5129) |

**反例**（以下均為靜態推論，未執行驗證）：

1. **高：把「可能已寫入」誤當成「成功寫入」。**  
   `WROTE` 必須在目標可能被改動前設定；等 `cp` 成功才設，部分寫入與訊號就會漏還原。現行原型在 `cp` 前設定，因此賦值後、`cp` 前的訊號也不能證明「已寫入」；產生器只寫 `$WORK/expected` 則不算目標寫入。**守不住：B6／B7、D11。補：**上述邊界、部分產生／複製失敗、C 的備份失敗與還原失敗，逐案證明兩版不會無聲遺失；另測「內容相同、重建後權限不同」，避免只比位元組就略過權限回復。證據：[原型:93](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch:93)、[原型:146](<副本>/.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch:146)。

2. **高：善後失敗留下沒有復原指引的 stash。**  
   `finish` 已 `set +e`，卻未檢查 `drop_entry` 的結果；重新辨認自有 stash 的讀取失敗也被當成空值，可能略過還原、刪除 raw copies。**守不住：B6／B8。補：**善後讀 refs、列舉及 drop 各自失敗，以及 stash 還原失敗與 HK3 同時發生。每個驗證／產生器拒絕、訊號、`git add` 失敗出口，都列明工作檔、有效 index、自有及原有 stash、備份的結果；還原失敗須保留可恢復資料並指名，已完成 `git add` 則維持 L32。不能一律要求暫存資料夾刪除。證據：[hook:299](<副本>/scripts/pre-commit.sh:299)、[hook:374](<副本>/scripts/pre-commit.sh:374)、[計畫:47](<副本>/docs/reviews/test-plan-T-0095.md:47)。

3. **高：後兩次檢查漏掉 `platform`，或在 stash 還原前就完成第三次檢查。**  
   B5／B8 主要測 `_redirects`、`platform/public`，不足以守住三層及檢查順序。**守不住：L27／L29／L31、TB1 保護範圍。補：**三層各自在第二／第三次檢查前改變，以及 stash 還原改變祖先的案例；涵蓋原本有／沒有檔案，驗外部內容、存在狀態及讀取未被觸及。檢查完成後才換上的連結才屬已接受的競態例外。證據：[計畫:46](<副本>/docs/reviews/test-plan-T-0095.md:46)、[計畫:49](<副本>/docs/reviews/test-plan-T-0095.md:49)、[第五次決議:19](<副本>/.proj.specs/0012-links-names-and-consent/committee/session5/decision-5.md:19)。

4. **高：邊檢查邊修改，或預覽與執行各自產生同樣錯誤的清單。**  
   最終快照相同不能證明從未寫入；兩份輸出相等也不能證明符合實際動作。**守不住：A1–A6／A10、D8／D13。補：**前段檔案需要修改、後段固定路徑不合法的 A／B 模式案例，觀察零寫入；成功案例以獨立檔案差異核對 `actions`，包含暫存檔刪除，並於程式審查確認預覽與執行共用動作規劃。證據：[計畫:9](<副本>/docs/reviews/test-plan-T-0095.md:9)、[計畫:34](<副本>/docs/reviews/test-plan-T-0095.md:34)。

5. **中：測試依賴執行機器，Linux 又悄悄略過 hook 案例。**  
   量測 shell 只清三個 `GIT_*`；部分 CLI helper 繼承外部環境；C3 只管 A 區。**守不住：環境可重現性、整個 L 區零略過。補：**建 fixture 與子行程都隔離 Git／HOME／XDG／非指定 `NODE_OPTIONS`，固定語系、明設權限並探測檔案系統能力；加入外層設定污染對照，保留 Git 為 hook 建立的 `GIT_INDEX_FILE`；Linux 核對 A、B 實際執行與略過數。證據：[量測腳本:8](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095.sh:8)、[CLI helper:4826](<副本>/tests/unit/scripts/fork-init.test.ts:4826)、[矩陣:626](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:626)。

6. **高：故障注入沒有命中，測試仍因檔案沒變而通過。**  
   假 git 能驗 hook 的恢復能力，不能單獨證明真 git 的 stash 行為；目前量測 wrapper 沒有命中斷言，而且直接執行 hook。**守不住：B6、TQ7。補：**斷言注入命中次數及階段、非注入操作委派真 git，以完整內容及獨立 index／stash 狀態驗結果，另保留真 commit 的 L26 與正常 stash 對照；F15 延後注入後，仍須證明較早寫入留下、失敗位置正確、修復後重跑收斂。證據：[量測 wrapper:29](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095-hook.ts:29)、[執行方式:95](<副本>/.proj.specs/0012-links-names-and-consent/review/measure-T-0095-hook.ts:95)。

**規格要改的地方：**

- **D11、L27、L31、HK3／HK5、AC-10、覆寫表**：補「覆寫不同現況前先成功另存並指名；另存失敗不覆寫，舊備份保留」，定義寫入嘗試與 staging 邊界；補善後失敗的保存及訊息要求，對齊 B6 的權限承諾。位置：[矩陣:58](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:58)、[HK5:244](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:244)、[覆寫表:379](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:379)。
- **L26／HK1、L6／L8、D8／R2**：分別補「不以工作目錄存在資料夾為前提」、「W8 → HK1 → O6」、「固定／暫存路徑或第一個不可查看的祖先；祖先去重且不往下查看」。位置：[L26:506](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:506)、[L6:486](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:486)。
- **D13、FL1、Schemas**：明列共用動作規劃、`skippedLinks` 的原始路徑與空陣列契約，以及 FL1 兩種模式同句。位置：[D13:60](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:60)、[FL1:222](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:222)、[Schemas:262](<副本>/.proj.specs/0012-links-names-and-consent/traceability.md:262)。
- **Overridden contracts、TB1、Stage 8**：補 TQ7 各項映射，將 uncaught failure 的訊息變更獨立列出；收錄 TQ8 五項限制及 Linux 全 L 區驗證要求，中英 spec 與票檔同步。量測中的「commit 成功」若只有直接 hook 紀錄，改成「hook 回傳成功」。

**補齊上述六項測試缺口、TQ1／TQ7 契約修正與標記後，這份 test plan 可以定案。**