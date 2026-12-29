本次只讀碼，未執行測試；失敗後果與 mutation 存活判斷均為推論。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| K1 | 接受為已知限制 | 失敗時的空 `actions` 不能解讀成零變更，但 CLI 已回報失敗位置，沒有宣稱已回復。 | `scripts/fork-init.ts:584–603、2001–2002、2113–2117`；`tests/unit/scripts/fork-init.test.ts:6815–6822` |
| K2 | 接受為已知限制 | 特殊權限轉換失敗會保留副本並印出正確的 HK3，沒有假報還原成功。 | `scripts/pre-commit.sh:497–505、529–532` |
| K3 | 接受為已知限制 | 屬 TB2 已排除的非 UTF-8 路徑顯示問題；備份仍在，但印出的名稱可能無法定位它。 | `scripts/generate-redirects.ts:697–699`；`.proj.specs/0012-links-names-and-consent/traceability.md:406` |
| K4 | 接受為已知限制，合併前補明範圍 | 屬檢查與使用之間的競態，但現有 TB1 只排除連結，不能直接宣稱 FIFO 也已獲接受。 | `scripts/pre-commit.sh:244、488、554、822`；`.proj.specs/0012-links-names-and-consent/traceability.md:405` |

**R1**

- **高｜第十五次條件 3 未完整落實。** 善後仍有未檢查的清單讀寫失敗，詳 R2；不能稱「每一步都看結束碼」。
- **中｜第十五次條件 4、第十六次條件 8。** `tests/pre-commit-sh.test.ts:4535–4543` 建了假 git，卻只斷言假 chmod 被呼叫；共用工具 `4231–4245` 也只核對呼叫總數，沒有逐項確認每條規則的次數與階段。

**R2**

- **高｜`scripts/pre-commit.sh:365–386、598–612`。** 追加 `$WORK/remove`、開啟 `$WORK/deleted` 或 `$WORK/copied` 失敗，都可能被後面的 `return "$result"` 蓋成成功；接著刪除自己的 stash 與暫存副本。**推論：**刪除狀態或尚未放回的原始位元組可能失去恢復依據。這是沿用 main 的缺口，並非 HK9，應在本票補齊失敗處理。
- **低｜`.proj.specs/0012-links-names-and-consent/review/security-T-0095.md:13`。** C5 已把 FIFO 寫成「已接受（TB1）」，與目前規格及 PR 待決事項不符，須依本次決議更正。

**R3**

- **高｜`scripts/pre-commit.sh:398–399`。** 刪除前確實重新比對 id；比對時已位移會停止刪除並印 HK8。但**比對成功後、drop 前**若清單再變，仍可能刪到別人的 entry，而且 drop 成功便沒有 HK8。這是既有競態，修正只縮小窗口；建議另開票，並改窄 `389` 行「never any other entry」的承諾。
- **中｜`tests/pre-commit-sh.test.ts:4866–4876`。** 新案例只在列清單之後插入變動，沒有涵蓋最後一次 id 比對之後的窗口。

**R4**

- 重審已涵蓋 `e50a790`、`ba4436f`；其後到指定範圍只有 `f218dcb`，`4e05eda` 是紀錄、驗證腳本與票狀態。
- **中｜`f218dcb`／`scripts/pre-commit.sh:364`。** 新增的清單建立失敗保護沒有對應的失敗注入案例；現有 `tests/pre-commit-sh.test.ts:4034–4044` 測的是 `_redirects` 讀不到。其餘新增程式改動沒有發現需要回退的問題，但 R2 仍須修。

**R5**

- **高｜輸出失敗時刪掉備份內容、只留下資料夾。** 推論可逃過 `tests/pre-commit-sh.test.ts:4902–4918`：只比較暫存資料夾數量，沒有核對其中 `saved`／`replaced` 的內容，守不住兩版不得消失。
- **高｜撤掉 `restore_entry` 建立清單失敗時的返回保護。** 推論可逃過現有測試；沒有案例讓 `scripts/pre-commit.sh:364` 失敗，POSIX 模式下可能再度中斷善後。應連同 R2 的清單讀取、追加失敗一起補測。

PR #145 修好 R2 的善後失敗處理、補齊 R1／R4／R5 的測試，並明列 K4 與 R3 的限制及後續票之後可以合併。