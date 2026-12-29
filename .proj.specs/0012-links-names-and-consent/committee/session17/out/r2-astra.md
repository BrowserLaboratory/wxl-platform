| 項目 | 票 | 一句理由 | 不同意時的最小替換字樣 |
|---|---|---|---|
| F1 | 同意 | 三句分清未放回、無法確認與僅權限恢復失敗，符合 hook 實際知道的事。 | — |
| F2 | 同意 | 明確限定尚未寫入的是產生的 `_redirects`，HK3 則依 D11 判斷。 | — |
| F3 | 同意 | 已交代指定 entry、名稱移位與清單失敗時的處置，且不誤報 commit 失敗。 | — |
| F4 | 不同意 | push 中途停止時，`apply` 可能拒絕或衝突，也不保證恢復 index，不能斷言必定放回。 | 將 `git stash apply <id> puts it back.` 換成 `git stash apply <id> attempts to restore the working-tree changes, but may fail or conflict and does not guarantee restoring what was staged.` |
| F5 | 同意 | 前後完整比較與無法比較就停下的規則補足原判斷缺口，index 部分仍須依提案先量測。 | — |
| F6 | 同意 | 保留 C locale 的 `%q` 並明示貼回方式，能兼顧絕對路徑、終端機顯示與實際使用。 | — |
| F7 | S | 將既存的 stash 復原缺口另票驗收、明列過渡限制並在 epic 結案前完成，可維持 T-0095 的範圍清楚。 | — |