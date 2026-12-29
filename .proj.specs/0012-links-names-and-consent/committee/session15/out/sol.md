| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| TQ1 | **C** | A 在 stash 移走舊檔、別的程式寫入新檔時，會留下新檔卻刪掉舊版唯一備份；`WROTE` 又在 `cp` 前設為 true，無法可靠區分訊號中斷與寫入一半。 | `review/T-0095-questions.md:7-10`；`review/prototype-T-0095-hook.patch:90-98,124-150`（後半為推論） |
| TQ2 | **A** | 刪除失敗應明說 `could not be removed`。 | `review/T-0095-questions.md:12-16`；`review/measure-T-0095.md:37` |
| TQ3 | **A** | index 是連結或檔案就先拒絕；工作目錄沒有資料夾時，真實 stash 仍會把連結放進來。 | `review/T-0095-questions.md:18-24`；`review/measure-T-0095.md:10-15` |
| TQ4 | **A** | 依 L8 只報第一個看不到的上層資料夾，才能消除與 L6 的矛盾。 | `review/T-0095-questions.md:26-30`；`traceability.md:486-488` |
| TQ5 | **同意** | 加排序的 `skippedLinks`；預覽確實沒有跟隨連結，FL1 原句成立。 | `review/T-0095-questions.md:32-35`；`traceability.md:222,262` |
| TQ6 | **同意** | 採 W8 → HK1 → O6，避免 O6 先叫老師把有問題的連結 stage。 | `review/T-0095-questions.md:37-40`；`scripts/pre-commit.sh:199-236` |
| TQ7 | **照建議，附補測** | 六個 F15 須仍測到「預查後的寫入失敗」；缺少匯出的案例只證明最外層例外處理，另須保留 B 模式走訪讀取失敗的契約。 | `review/T-0095-questions.md:42-54`；`scripts/fork-init.ts:1713-1749,2028-2032` |
| TQ8 | **①可；②有條件可；③否；④可作明示邊界；⑤可** | ②須斷言失敗後 index／工作目錄分歧；③至少補 Windows hook 的基本連結與 junction 驗證；④不得宣稱能擋檢查後的換檔競態；⑤須驗證找回指引。 | `review/T-0095-questions.md:56-62`；`docs/reviews/test-plan-T-0095.md:90-96`；`traceability.md:395` |
| 標記列與既有測試 | **95 案分類核可；標記暫不核可** | ⚠ 漏了會實際改檔的 A5、A11、B11；★ 漏了 TQ3 的 B2 與 TQ5 的 A8。57 案僅增共用欄位的計數與量測相符。 | `docs/reviews/test-plan-T-0095.md:6-8,29,32,35,43,52,70-84`；`review/measure-T-0095.md:41-45` |

### 反例

1. **高**｜寫錯：用 A 或單靠 `WROTE` 決定是否覆蓋，清理時刪掉 `WORK/saved`。守不住：L31、B7。補測：stash 移走舊檔後，由另一程式寫新內容並使驗證拒絕；再分別在 `cp` 前與寫入中中斷，逐位元組確認舊、新兩版都有可找到的位置。
2. **高**｜寫錯：stash 還原成功後，`stash drop` 失敗仍以原狀態結束；或 push 後讀不到 `refs/stash`，善後誤認沒有自己的 entry。守不住：D11、L31、B6。補測：只在該次呼叫注入失敗、其餘交給真 git；逐項斷言 `_redirects`、index、stash ID、非零結束碼與告知訊息。目前 `finish` 未檢查 `drop_entry` 結果。（`scripts/pre-commit.sh:299-309,369-424`）
3. **高**｜寫錯：B6 的假 git 自行刪資料夾，測到的只是替身行為；或 `git add` 寫入 index 後才失敗，測試只確認工作目錄舊版。守不住：L26、L31、B6、B10。補測：先以真 git 重現 L26，再用只攔截指定時點、其餘轉交真 git 的注入器，確認各出口的 index 與 stash；部分 `git add` 須斷言「index 新版、工作目錄舊版」這項例外。（`review/measure-T-0095.md:10-15`；`scripts/pre-commit.sh:608-613`）
4. **高**｜寫錯：A0 在第一個寫入後才跑，或預覽與執行各自組動作清單。守不住：D8、D13、L3–L16、P6–P11。補測：兩模式都放多個壞固定路徑，讓任何提前寫入立即失敗；並以工作樹實際差異核對包含殘留暫存檔、workflow 刪除及 B 模式的預覽／執行清單。（`scripts/fork-init.ts:1252-1287,1491-1517,1839-1851`；`docs/reviews/test-plan-T-0095.md:25-35`）
5. **高，已知邊界**｜寫錯：把三次「檢查通過」說成絕不會寫到靶場外；檢查後、`cp` 或 B 模式寫入前換上連結仍可能寫穿。守不住：TB1。補測：在各檢查點前換入連結必須拒絕；檢查點後的可控競態記錄為剩餘風險，對外文字不得作絕對保證。（`traceability.md:395`；`review/T-0095-questions.md:61`）
6. **中**｜寫錯：沿用未涵蓋連結與空資料夾的快照，並繼承執行機器的 `BASH_ENV`、`NODE_OPTIONS`、語系或 umask；TQ7 改造後只測到新的注入方法。守不住：L5、L31、TQ7 的既有契約。補測：快照納入 `lstat`、連結目標與資料夾；固定測試環境及 umask，另測 B 模式讀取失敗。現有 fork 快照只列一般檔案，hook 快照不列空資料夾。（`tests/unit/scripts/fork-init.test.ts:66-97`；`tests/__helpers__/preCommitRepo.ts:114-125,284-324`）

### 規格要改的地方

- **D11、L31、HK3／HK5**：採 C 時，放回或移除前先保全當前不同內容並印出位置；保全失敗則保留現狀及舊版備份、非零結束。明訂 stash 還原後才檢查三層並放回；stash drop／辨識 entry 失敗也要告知，不能默默留下 entry。將「已加入 commit」精確定義到 `git add` 成功，另列部分寫入 index 的例外。
- **L26／HK1、L6、Schemas／FL1、hook 順序**：分別補上 TQ3、TQ4、TQ5、TQ6 的票決文字。
- **Overridden contracts 與測試決策**：補 TQ7 五組變更；註明 TQ8 ①的空資料夾、②的 index 分歧、③的 Windows 驗證範圍、④的 TB1 邊界，以及 C 所新增備份的取回方式。

**補齊雙版本保全、真 git 善後矩陣、完整快照與環境隔離、Windows hook 基本驗證及標記後，這份 test plan 可以定案。**