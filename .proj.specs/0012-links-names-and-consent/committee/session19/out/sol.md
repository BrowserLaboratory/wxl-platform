| 項目 | 票 | 一句理由與證據 |
|---|---|---|
| K1 | 接受為已知限制 | 部分寫入會保留，但失敗結果的 `actions` 被清空；CLI 只顯示錯誤。應把結果物件的語義寫清楚（`scripts/fork-init.ts:585–603,1995–2003,2112–2117`；`tests/unit/scripts/fork-init.test.ts:6813–6817`）。 |
| K2 | 接受為已知限制 | `S`／`T` 使權限還原失敗時，HK3 如實告知並保留舊版備份（`scripts/pre-commit.sh:496–505,525–532`）。 |
| K3 | 在這張票修 | Node 把無效 UTF-8 位元組轉成替代字元後仍成功，故不會啟用 `%q` 備援；印出的救援路徑不可靠，違反 HK3 的路徑承諾（`scripts/generate-redirects.ts:697–700`；`scripts/pre-commit.sh:469–475`；`traceability.md:246`）。 |
| K4 | 另開票；本 PR 先補 TB1 | 第二次檢查後的 `cp` 仍可能碰到新換上的 FIFO 而卡住；TB1 目前只排除檢查後換上的**連結**（`scripts/pre-commit.sh:804–822`；`traceability.md:405`）。 |

**R1**
- **中，推論**：第十五次條件 1 的絕對備份路徑在 K3 情境下不能正確呈現（`decision-15.md:23–26`；上述 K3 位置）。
- **中，推論**：第十五次條件 2 的 QUIT 善後須等前景指令結束；K4 的阻塞情境尚未獲明確例外或測試涵蓋（`decision-15.md:28`；`scripts/pre-commit.sh:615–629`）。
- **低**：條件 5 要求 FIFO 快照只記型別與 mode，測試仍記 `mtimeMs`（`decision-15.md:31`；`tests/unit/scripts/fork-init.test.ts:119–124`）。
- 條件 4、6 與第十七次定稿字樣未發現落差；程式中的 HK9、`taken` 執行分支已移除。

**R2**
- **高，推論**：stash 可能在最後一次 id 比對後被別人插入，導致刪錯 entry 且沒有 HK8；詳 R3（`scripts/pre-commit.sh:389–408`）。
- **中**：K3 會報錯救援位置；K4 會讓善後停在阻塞指令。既存固定路徑連結的靶場外寫入、無故擋 commit，未發現其他問題。

**R3**
- **高，推論**：`stash@{n}` **確實在刪除前重新比對 id**；清單在首次列出至比對之間改變，會停止刪除並印 HK8。但若在第 398 行比對後、第 399 行 `stash drop` 前插入 entry，編號會移動，仍可能刪到別人的 entry；現有測試只插在首次列出後（`scripts/pre-commit.sh:393–408`；`tests/pre-commit-sh.test.ts:4866–4876`）。

**R4**
- **中**：`ba4436f` 經重審；`f218dcb` 的三處修正僅作者自審，其中刪 stash 的修正仍有 R3 窗口。`4e05eda` 只增補第 8 階段紀錄及票狀態；未發現需要整個退回的其他改動（`security-T-0095.md:3,18`；`scripts/pre-commit.sh:398–399`）。
- **低**：舊處置紀錄仍稱 W4 的 Node 失敗不擋 commit、HK9 留在本票，與現行程式及第十七次決議不符（`disposition-revision-10.md:11–13`；`scripts/pre-commit.sh:838–840`；`decision-17.md:39–43`）。

**R5**（讀碼推論，未執行 mutation）
- **高**：把 `renameSync` 改成直接截斷原檔寫入；目前故障測試未覆蓋晚期部分寫入（`scripts/fork-init.ts:738–748`；`tests/unit/scripts/fork-init.test.ts:6808–6818`）。
- **中**：移除 `writeAnchorFile` 的 `chmodSync`，原檔權限可能變成預設值；成功清單的差異標準只比內容（`scripts/fork-init.ts:732–741`；`tests/unit/scripts/fork-init.test.ts:6620–6653`）。
- **中**：將新版備份的 `cp -p` 改成 `cp`；現有案例核對備份內容，未核對其 mode（`scripts/pre-commit.sh:811`；`tests/pre-commit-sh.test.ts:4620–4640`）。

**PR #145 尚不可合併；修 K3 與 R3、把 K4 明列為例外並開票，且修正上述測試與紀錄後可以合併。**