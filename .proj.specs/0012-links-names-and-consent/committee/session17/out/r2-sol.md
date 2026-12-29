| 項目 | 票 | 一句理由 | 最小替換字樣 |
|---|---|---|---|
| F1 | 同意 | 三種復原結果各自說明，避免把位元組或權限狀態講錯。 | — |
| F2 | 同意 | HK7 明確指出停止寫入的時點，HK3 依 D11 處理。 | — |
| F3 | 同意 | 清單失敗或名稱移位時，不會誤刪其他 stash entry。 | — |
| F4 | 不同意 | 日期不足以確認同主旨的 entry 屬於本次 hook。 | `[pre-commit] Earlier runs leave commits with that subject too, so inspect each candidate's date with git show -s --format='%ci %s' <id> and its changes, and use git stash apply <id> only if you can identify it as this hook run's entry; otherwise leave it.` |
| F5 | 同意 | 完整差異與 index 前後比對可保守偵測變更，物件及路徑檢查也補上安全邊界。 | — |
| F6 | 同意 | 路徑標示清楚交代 `%q` 的貼上方式與適用 shell。 | — |
| F7 | K | 這是已知可能遺失變更的狀態，應在 T-0095 一併處理。 | — |