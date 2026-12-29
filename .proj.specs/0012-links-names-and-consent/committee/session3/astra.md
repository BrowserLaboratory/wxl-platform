> 委員會第三次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 27 處。提問見 [`questions-2.md`](../questions-2.md)。

### Q8

- **票**：A。
- **理由**：跳脫應由引擎自行保證，包含參數解析與錯誤回報，不必由每個呼叫者另外提供。第三份副本確實增加維護負擔，因此三份都要用同一組案例比對，涵蓋 E1～E7、E15，而不能只測幾個控制字元。這保留老師目前建立靶場的套件結構與流程，改動集中在輸出的正確性。
- **證據**：[fork-init.ts:96–98](../../../../scripts/fork-init.ts:96) 明定單檔與副本測試；[publish.mjs:229–255](../../../../create-wxl/src/publish.mjs:229) 確認引擎單檔去型別及來源紀錄；[0011 D8、D11](../../../../.proj.specs/0011-choosing-the-primary-locale/traceability.md:69) 說明引擎與產生器的載入界線；[E17](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:479) 已列副本驗收。
- **反對其他選項的最強理由**：B 為一組小型純函式擴大打包、來源檢查與載入契約的變動，代價不相稱。C 則把每個入口都必須具備的輸出規則變成注入相依，增加呼叫者與錯誤路徑的維護工作。
- **題目有沒有錯漏**：有。C 的「漏傳就會印出原始字元」不是必然，可以像現有 [`redirectsFor` 的缺參數檢查](../../../../scripts/fork-init.ts:1252) 一樣直接拒絕；真正代價是入口契約與檢查增加。另外，引擎不是 `bin` 最先載入的模組：[第 72–87 行](../../../../create-wxl/bin/create-wxl.mjs:72) 先載入 `run.mjs` 等模組，應精確寫成「引擎在來源完整性檢查前載入，早於產生器副本」。

### Q9

- **票**：B。
- **理由**：保留查看指令既有的結束碼，與前兩次決議限定 verify、hook 負責把關的範圍一致。實作仍須讓兩者使用相同分析結果，維護上不必另外改變 CLI 的失敗契約。老師需要清楚知道「分析完成」不代表「可發布」，因此指令說明應明寫 findings 不改變結束碼，正式把關使用 `challenge:verify`。
- **證據**：[challenge-analyze.ts:412–438](../../../../scripts/challenge-analyze.ts:412) 在驗證失敗時退出，正常分析只列印結果；[challenge-verify.ts:312–319](../../../../scripts/challenge-verify.ts:312) 與 [challenge-lint-staged.ts:106–114](../../../../scripts/challenge-lint-staged.ts:106) 都直接呼叫函式；[第一次決議 D7](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:50) 規範的是 verify 與 hook。
- **反對其他選項的最強理由**：A 會改變既有呼叫者可觀察的行為，卻不是讓 verify 與 hook 一致所必需的改動。
- **題目有沒有錯漏**：有。「驗證錯誤是 1，其餘是 0」不完整：無法使用的 `range.json`、找不到題目及未預期例外也會退出 1（[第 382–398 行](../../../../scripts/challenge-analyze.ts:382)、[第 446 行](../../../../scripts/challenge-analyze.ts:446)）；VA5 應寫成「保留既有失敗狀態，正常完成分析時不因 finding 或 hint 改變結束碼」。

### R9

- **票**：同意但要修改。保留 LF，但每一行轉送文字都必須帶工具加上的固定前綴，例如 `  | `，保留原有縮排；同步修改 Vocabulary、E7～E9 與 AC-15，明列前綴是刻意變更的輸出。
- **理由**：**會有偽造工具訊息的風險**：YAML 診斷不只包含名稱，也可能引用靶場檔案內容；目前程式直接取得套件的 `message` 並嵌入輸出，不能用「名稱已跳脫」證明整段內容可信（[challenge-validate.ts:80–83、109–117](../../../../scripts/challenge-validate.ts:80)）。Vocabulary 與 R9 目前只規定逐行跳脫後保留 LF，沒有標示每一行的來源，因此看似工具訊息的檔案內容仍可能獨立成行（[traceability.md:37](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:37)、[第 86 行](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:86)）。固定前綴能保留程式碼框與 stack 的可讀性，且驗收應包含「引用內容看似工具診斷」的情況，不能只檢查有沒有控制字元（[E7～E9](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:469)）。

### R10

- **票**：同意但要修改。明定 HK3、HK4 使用 plain form；Node 無法啟動或 helper 無法載入時，改印預先定義、不含外來值的訊息，且不改變原本的失敗狀態或備份保留行為。
- **理由**：現有 hook 確實直接插入 `$path`，透過 Node 集中處理可以補上這個出口（[pre-commit.sh:274–290](../../../../scripts/pre-commit.sh:274)）。但現有 W4 helper 使用 `escapeName`，會額外跳脫雙引號與反斜線，不能原封不動套用到規定使用 plain form 的 HK4；應增加對應的格式化分支，並讓 E16 涵蓋 helper 載入失敗的情況（[generate-redirects.ts:583–588、623–628](../../../../scripts/generate-redirects.ts:583)、[HK4](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:199)、[E16](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:478)）。

### R11

- **票**：同意但要修改。`import uvicorn` 不新增為 finding，留給 L3；將「L3 fails」改成「由涵蓋 app 啟動與請求的 L3 測試判定」，並限定 503 結論的套件條件。
- **理由**：第二次 Q1 決議限定偵測呼叫，V4 維持 import-only 不列 finding，符合這個界線（[第二次決議第 11 行](../../../../.proj.specs/0012-links-names-and-consent/committee/session2/decision-2.md:11)、[V4](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:488)）。補量證明未宣告套件時 import 失敗，而宣告套件後已能執行到 `uvicorn.run`，因此不能推成任何 `import uvicorn` 都必然失敗（[量測第 34–41 行](../../../../.proj.specs/0012-links-names-and-consent/review/measure-server-start.md:34)）。L3 實際上依各題 Playwright 測試的結束碼判定，沒有獨立的「看到 503 必定失敗」保證，所以規格須把測試涵蓋條件說清楚（[challenge-verify.ts:346–363](../../../../scripts/challenge-verify.ts:346)）。

### 其他

1. **Q-cost 的 `none` 與 C5 互相衝突。** [Q-cost](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:229) 規定 `none` 只取消主語系變更，其他設定繼續到 Q-run；[C5](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:451) 卻要求未取得 `accept` 就完全不能寫入。應依[第二次 R7 決議](../../../../.proj.specs/0012-links-names-and-consent/committee/session2/decision-2.md:29)，將 C5 限定為「未接受前不得進行主語系變更相關寫入；回答 `none` 後，其他設定仍可經 Q-run 同意後執行」。