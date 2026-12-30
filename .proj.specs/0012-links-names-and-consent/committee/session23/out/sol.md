| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| TQ25 | **A，附條件** | 三項檢查能減少誤認，卻不能證明所有權：同一 `HEAD` 的另一個 hook、同主旨舊 entry 或老師手動建立的 entry 仍可能符合（推論）。`--amend` 與進行中的 merge 尚無實測顯示真 entry 會不符；初次 commit 有未暫存變更時會在 push 前拒絕。 | `review/T-0100-questions.md:7–14`；`scripts/pre-commit.sh:305–317`；`review/measure-T-0100.md:54–57` |
| TQ26 | **A，附條件** | `--staged` 目前不呼叫 `checkSourceLayout`；須同時改 hook 觸發與 index 連結檢查，並守住單獨新增說明頁、清理後只刪連結的 commit。 | `scripts/generate-redirects.ts:701–717`；`review/measure-T-0100.md:65–76`；`docs/reviews/test-plan-T-0100.md:63–66` |
| TQ27 | **A** | 量過的方法都無法按 id 原子刪除；TB1 須如實保留「可能無聲刪掉別人的 entry」，發生頻率未量。 | `review/measure-T-0100.md:86–97`；`review/T-0100-questions.md:24–29`；`traceability.md:426` |
| TQ28 | **A，反對主席初票** | 五處是同一種清單開啟失敗；不處理時，老師可能得到未經驗證的 commit，或取回經 Git 換行轉換的檔案卻沒有備份。 | `CHAIR-FIRST-VOTE.md:10`；`review/measure-T-0100.md:111–118`；`scripts/pre-commit.sh:725–733,785–795` |
| TQ29 | **1、2、3A** | 備份比對補換行盲點；`--full-index` 的已量狀態相同且大檔輸出較小；首份紀錄失敗應在 push 前停下。 | `review/measure-T-0100.md:20–38`；`committee/session17/decision-17.md:39–45` |
| 範圍 | **偏大，暫不拆；凍結於本次決議** | 28 個測試列橫跨 stash、善後、路徑顯示與上層連結，但 TQ28 是五處同型修補；TQ27-B 及更廣的 sparse／submodule 支援留候選。 | `T-0100-hook-finds-its-stash-entry.md:28–45`；`docs/reviews/test-plan-T-0100.md:15–66` |
| 標記列 | **⚠、⛔有條件同意；★補列** | A10 的 ⛔ 是保守標記；E4 的新 `--staged` 規則漏標 ★。假 Git 須斷言實際呼叫；測試環境已隔離機器設定，但尚缺本地 Git 設定組合與效能上限。 | `docs/reviews/test-plan-T-0100.md:6–13,28,66`；`tests/__helpers__/preCommitRepo.ts:114–130,854–879` |
| 已知限制 | **部分接受** | `commit -a` 誤報、同 `HEAD` 並行、drop 競態及同時改檔可列限制；刪除／權限／連結／巢狀 repository 已量，submodule、sparse checkout、`assume-unchanged`／`skip-worktree` 尚未量，不能寫成已驗證。 | `review/T-0100-questions.md:50–57`；`review/measure-T-0100.md:3,20–36,97`；`docs/reviews/test-plan-T-0100.md:85–87` |

### 反例

1. **P1｜認錯同主旨 entry。** 另一個 worktree 的 hook 在相同 `HEAD` 同時 push，或舊 entry 在 ref 暫時讀不到後重現，三條件都可能成立（推論）；B1 用不同主旨的 `theirs`，守不住。補同 `HEAD` 並行、同主旨舊 entry、老師手動 stash，斷言不得套用或刪除別人的 entry；若不加每次執行的識別資訊，須明列此保證做不到。`review/measure-T-0100-hook.ts:30–43`；`docs/reviews/test-plan-T-0100.md:36–38`。
2. **P1｜原型把條件驗錯。** `cat-file` 的萬用字元可把第二個 parent 當第一個、把本文末行當主旨（讀碼推論）。B2 要讓「只拿掉結構／第一 parent／主旨」各有一個其他兩項都合格的案例；B3 補 `--amend`、可 stash 的 merge 正向案例。`review/prototype-T-0100-hook.patch:104–109`；`docs/reviews/test-plan-T-0100.md:37–38`。
3. **P1｜同名未追蹤檔案替換。** push 收走未追蹤連結後，別的程式在同一路徑放不同目標的連結；或放同位元組、不同 mode 的一般檔案。三份紀錄及現有備份位元組比對可能都相同，卻判未收走（推論）。A3／A4 未守住；補目標與 mode 案例，或縮窄 D28／AC-25。`review/prototype-T-0100-hook.patch:88–102`；`docs/reviews/test-plan-T-0100.md:21–22`。
4. **P1｜首份紀錄失敗被改寫結束碼。** 原型的 `|| return 1` 會把已量到的 `git diff` 128 改成 1；A10 也只在指令之後送訊號，未測寫到一半及 `TMPDIR` 滿。補精確 128、部分輸出時的訊號與空間不足注入，斷言沒有 push、保留原結束碼。`review/measure-T-0100.md:38`；`review/prototype-T-0100-hook.patch:89–93,143–145`；`docs/reviews/test-plan-T-0100.md:28`。
5. **P2｜HK9 擋下未遺失資料的 commit。** push 沒收走東西，但別的程式恰在前後紀錄間改檔，可能印 HK9（推論）；A5 沒有並行修改，A11 修改時間又在判斷之後。補此案例並標明頻率未知，不能稱常見或罕見。`docs/reviews/test-plan-T-0100.md:23,29`；`review/T-0100-questions.md:54`。
6. **P1｜上層連結改變既有拒絕順序。** 原型讓 PL-E07 先於 W6；E4 未測兩種錯誤並存，E2 未測單獨**新增**說明頁。補「連結加獨立 W6 錯誤」的優先順序，以及無連結的新頁與清理乾淨後的刪連結 commit。`review/prototype-T-0100-hook.patch:21–31`；`scripts/generate-redirects.ts:44–47,701–710`；`docs/reviews/test-plan-T-0100.md:64–66`。

### 規格要改的地方

- **D11、D28、L35、兩語 AC-25**：移除 D11 的 T-0100 缺口；把判準寫成「找不到可認領的 entry，且前後紀錄不同、不可比較，或必要的備份比對不同時停下」，並寫明首份紀錄失敗先於 push 停下及已接受的誤報。`traceability.md:58,75,548`；`spec.en.md:130`；`spec.zh-TW.md:94`。
- **N50、L31／L34、TB1**：分別寫明同時改題目時 GI4、單獨新增上層連結時 PL-E07；訂出 PL-E07 與 W6 並存的順序；補清單開不了的失敗路徑；TB1 保留 drop 競態。`traceability.md:426,503,544–548`。
- **R10、X21、E16、X-1**：Node 已啟動但 UTF-8 解碼失敗也走既有 `%q` 備援；README 的 HK9 指引須說 `git stash list` 可能報錯，仍可接著查 `git fsck`。**HK9 字樣不改，也不需新訊息。** 同步兩語 spec、`tickets.md`，並將 test plan D 節的測試路徑改為 `tests/unit/site/redirects.test.ts`。`traceability.md:92,366,609,649`；`review/measure-T-0100.md:124–126`；`docs/reviews/test-plan-T-0100.md:52`。
- **test plan 效能門檻**：原型推算無關 commit 多一次 Git 呼叫，正常有 stash 的受監看 commit 約多七次；目前只有單一 80 MB 檔案量測，沒有時間或大量檔案上限。補呼叫數與代表性檔案量的時間預算，並明測 `core.autocrlf`、`core.fileMode`、`core.quotePath`、`status.showUntrackedFiles` 及全域忽略設定。`review/prototype-T-0100-hook.patch:40–70,88–109,139–162`；`review/measure-T-0100.md:32–36`。

這份 test plan 補齊上述六類反例、拒絕順序、設定與效能門檻後可以定案。