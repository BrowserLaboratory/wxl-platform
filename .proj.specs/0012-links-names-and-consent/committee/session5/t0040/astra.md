> 委員會第五次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 7 處。提問見 [`questions-4.md`](../../questions-4.md)。

**票**：A，維持 `pending`，補記本次重新檢視的理由與仍存在的影響。

**理由**：重新檢視條件已成立，但 F2、F6 沒有改變多檔逐次寫入的失敗機制。選 A 的代價是老師仍可能留下半套題目，卻收到語意為「未寫入」的結束碼 1，後續重跑又遇到名稱衝突。ADR-0011 要求寫入前拒絕無法判定的路徑，並如實描述狀態，不能保證檢查後的寫入一定成功；它支持修正這個缺口，但不能取代該修正需要的規格與驗證。`create:translation` 的 3 是命令專屬，`create:challenge` 的 3 已代表骨架完整寫入後 keygen 失敗，不能直接視為相同契約。

**證據**：

- [T-0040:5–10、15–35](../../../../../.proj.tickets/0007-gh-pages-range-fixes/T-0040-scaffold-write-failure-status.md:5)：延後與重看條件；修正須補規格、首檔寫入後失敗的測試，以及四份 skill 的處理。
- [create-challenge.ts:379–396、414–426](../../../../../scripts/create-challenge.ts:379)：建立資料夾與四次寫入沒有捕捉例外；3 留給 keygen 失敗。
- [ADR-0011:10–13、40](../../../../../docs/adr/0011-cannot-tell-means-refuse.md:10)：規則針對寫入前的路徑判定，檢查與寫入間的競態仍在範圍外。
- [0011 traceability.md:79–82](../../../../../.proj.specs/0011-choosing-the-primary-locale/traceability.md:79)：D18 明訂兩個命令的 3 不同；D21 當時延後的理由是未修改 `create-challenge.ts`，這次不能原樣照抄。
- [workflow.md:49–60、64–72](../../../../../docs/agents/workflow.md:49)：規格須有矩陣與驗收依據，對抗式審查最多兩輪。

**反對另一個選項的最強理由**：B 不是順手補一段錯誤訊息，而是新增部分寫入後的結束狀態、殘留檔案說明與 skill 復原分支；直接併票會讓這些契約在缺少規格與對抗式審查的情況下進入實作。

**epic 0012 的改動會不會讓這個缺口變大或變小**：就部分寫入的處理缺口而言不變：F2 的名稱與 git 檢查都在寫入前，F6 只刪除樣板啟動區塊，均未處理後續寫入失敗（[traceability.md:52、70、420](../../../../../.proj.specs/0012-links-names-and-consent/traceability.md:52)；[create-challenge.ts:384–396](../../../../../scripts/create-challenge.ts:384)）。