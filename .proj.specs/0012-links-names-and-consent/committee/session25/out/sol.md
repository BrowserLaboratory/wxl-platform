| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| K1 | 接受 | 只靠上層連結觸發時，先檢查 index、再問產生器，拒絕後才可能進 stash；一般不相干的 commit 只多一次 git 呼叫，未見跳過驗證。 | `scripts/pre-commit.sh:143–207,317–322,903–915`；`tests/pre-commit-sh.test.ts:5967–5975,6061–6084` |
| K2 | 候選 | 同時改題目會走原有 stash 路徑；忽略檔可能遺失的後果屬讀碼推論，並非這張票新增的觸發。 | `scripts/pre-commit.sh:205–207,826–868`；`traceability.md:505` |
| K3 | 候選 | index 檢查只辨識符號連結的 mode `120000`，未涵蓋 submodule。 | `scripts/challenge-numbers.ts:69–75`（讀碼推論） |
| K4 | 在這個 PR 修 | 整個暫存資料夾消失時，程式不能據此斷言「沒有一般檔可複製」；建議將結尾縮為 `The hook has no copies of them.`，同步定稿文字與案例，不新增句子。 | `scripts/pre-commit.sh:563–571`；`docs/reviews/test-plan-T-0100.md:93` |
| K5 | 接受 | C3 有 macOS bash 3.2 案例；Linux CI 略過是明載的驗證限制。 | `tests/pre-commit-sh.test.ts:5218–5237`；`docs/reviews/test-plan-T-0100.md:52` |
| K6 | 接受 | 假 `mktemp` 讓 Linux 案例測到後續的路徑顯示；Ubuntu 原生 `mktemp` 先拒絕的行為另有明載，兩者不可混稱同一項驗證。 | `tests/pre-commit-sh.test.ts:5886–5904`；`review/measure-T-0100.md:80` |

- **R1**
  - **中**｜`tests/pre-commit-sh.test.ts:5772–5779`、`mutations-T-0100.md:49`：沒有「只違反與 push 前 id 不同」的案例；稱它等價也不嚴謹。六字元識別碼可能與同一 `HEAD` 的舊 entry 重複，可用固定 `mktemp` 造案例。程式仍保留四項檢查（`scripts/pre-commit.sh:434–445`）。
  - **中**｜`tests/pre-commit-sh.test.ts:5294–5325,5329–5335`：共用 HK9 斷言未逐例核對備份檔的 mode，未完全落實決議條件 9（`decision-23.md:32`）。
  - HK9 主文及兩種結尾已逐字寫入程式（`traceability.md:271`；`scripts/pre-commit.sh:565–571`）；其餘決議條件沒有發現問題。

- **R2**
  - **中**｜`scripts/pre-commit.sh:566–571`：K4 的結尾宣稱了無法確認的原因。
  - **高，既有候選**｜`scripts/pre-commit.sh:826–868`：K2 的忽略檔遺失風險；目前只有讀碼推論。
  - **高，已接受的既有限制**｜`scripts/pre-commit.sh:474–486`：最後核對名稱與 `stash drop` 之間仍可能無聲刪掉別人的 entry；決議已列 TB1（`traceability.md:428`）。未發現其他新增的誤認 entry 或無故擋下正常 commit 的出口。

- **R3**：沒有發現要退回的改動。`26db378..d804d47` 只改測試與文件，未改 `scripts/`、`.vitepress/` 或 README；第 8 階段的程式版本未變（`stage-8-T-0100.md:3`）。

- **R4**
  - **高，讀碼推論；未執行 mutation**｜`scripts/pre-commit.sh:139`：把 `--diff-filter=AT` 誤改成 `A`，會漏掉「一般檔改成上層連結」的 T；現有 E1 以新增連結造案例（`tests/pre-commit-sh.test.ts:5915–5924`）。
  - **高，讀碼推論；未執行 mutation**｜同一行移除 `--no-renames`，從清單外路徑搬入固定上層路徑的連結可能被辨為 R、遭 AT 排除；現有 E1 未造搬移案例。

PR #150 **修正 K4、補齊 R1 的斷言及 R4 兩種回歸案例後可以合併**；K2、K3 與 TB1 留在候選或既有限制。