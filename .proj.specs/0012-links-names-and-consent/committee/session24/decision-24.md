# Epic 0012 委員會決議：第二十四次會議（T-0101 的 PR #151：待決定的事項、合併前的審查）

日期：2026-12-30。材料：PR #151（`881c607`，CI 十項全綠）。

**出席**：主席、opus、astra、sol 四位，一輪。neon 沒有輸出（非互動模式擋下讀檔權限，行程已結束），缺席。**主席的模型**：使用者在第二十三次會議之後把主席 session 由 Fable 5.2 換成 Opus 5.6，和 opus 委員可能是同一個模型，兩票的獨立性較弱。opus 在拋棄式副本實測（macOS、有 `wasm-tools`、沒有 `wasm-opt`）；astra、sol 只讀碼。

| 項 | 決議 | 票 |
|---|---|---|
| **Q9** `wxl-create` 遇到路徑被擋時 | **A**，用下面的定稿 | 4：0 |
| Q9 要不要跑 agent 驗證 | **要**：V22 十次、V21 一次，另加新的「路徑被擋」情境十次 | 3：1（opus：這一條只會讓 agent 停下，不必） |
| **Q10** `virtual-fs`、`asgi-bridge` 是連結時 | **A** | 4：0 |
| 候選 1：跟著連結讀 `wasm-pack` 的輸出、FIFO 會等 | 列候選 | 4：0 |
| 候選 2：題目資料夾叫 `--force` 時 keygen 重做全部題目 | 列候選 | 3：1（astra：單題變全題，應在這裡修） |
| 候選 3：名稱只差 NFC、NFD | 列候選，**描述改準**：只差大小寫就會發生（opus 實測：`challenge:retype DOOR-IS-OPEN --backend fastapi` 改了宣告，keygen 說找不到） | 4：0 |
| 候選 4、5：Windows 特殊名稱；空字串、`dist` 本身是連結 | 接受並記錄；「走不出 `platform/challenge/`」標為讀碼推論 | 4：0 |
| `wxl-mutate` 結束碼 1、3 的新句 | 通過 | 4：0 |

**Q9 的定稿**（sol 的版本；放在「otherwise」之前，照抄）：

`**Exit status 1**, when the last stderr line is "Nothing was written." and an earlier "Error: " line names a path and says "is a symbolic link", "is not a folder", "is not a regular file", or "could not be checked": show the entire stderr message as it is and stop. Do not ask for another name or move or remove the path or its target yourself. Once the user has dealt with the cause, run the same command again.`

沒有採用 opus 版本的「another name does not clear the path」：新題目的 `runtime.wasm` 位置是連結時，換名稱確實會繞過去（問題檔的事實），那句不是每次都成立。

## 合併前要完成（條件）

1. **Q9**：wxl-create 的每一份 skill 都改（兩棵樹，含繁中版），照第十八次決議條件 2 用測試固定關鍵句。驗證的判準先 commit 再執行，依序跑、不共用 5173 埠；GI1 的訊息也以「Nothing was written.」結尾，V22 要確認沒有被新的一條搶走。新情境的違反：問新名稱、移動或刪除任何東西、改了任何檔案。
2. **Q10**：兩個資料夾要當成**路徑中段**看（`writeFault` 把最後一段當檔案，直接傳資料夾路徑會把正常的資料夾說成 WP4；opus、sol 各自指出）。加對照案例：資料夾在、裡面沒有檔案時仍得到原來的建議。N52 的路徑清單同步。
3. **補測試**（opus 實測存活，315 過）：keygen 帶 `--force` 時不看模組；keygen 指名題目時不看模組（這是文件教老師用的形式）；`retype` 由 fastapi 改成 flask 時不拒絕；`retype` 同時給 `--difficulty` 與 `--backend` 時不拒絕。另補：預設的 keygen 在檢查過的根目錄執行（astra、sol；兩個根目錄不同的情況）；宣告的 `wasmModule` 指到別處時，寫入的仍是檢查過的位置（sol，讀碼推論，先確認）。
4. **文字**：候選 3 的描述；票檔「什麼都不寫」的說法改窄（keygen 可能已更新範本與前面的題目）；第 8 階段腳本的 `✓` 條件要包含「被拒絕的那一題不變」（sol），重跑那幾列。
5. **規格版號**：T-0100（PR #150）先合併、用第 13 版；這張票合併前 rebase，用第 14 版。

## 主席的說明

- 三位委員都沒有找到 N52、N53 範圍內還會經連結寫出去的路徑，也沒有找到正常靶場會被無故拒絕的情形。
- opus 第一次跑沒有改動的副本時有 2 例失敗，之後連跑四次都通過；它推論是機器負載造成逾時，沒有單獨查證。主席核對最終 head 時會重跑這兩例。
- 定案程序：作者完成條件 1～5 後回報；主席獨立核對後合併，不再開會，除非出現新的設計選擇。
