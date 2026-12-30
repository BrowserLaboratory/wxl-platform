| 票 | 決定與一句理由 | 證據 |
|---|---|---|
| Q9 | **A，本 PR 修**；路徑拒絕不能靠換名稱處理。兩份主 skill 加分流，繁中對照也同步；**要跑 agent 驗證**：V22 十次、V21 一次，另跑新路徑拒絕情境，因 V22／V21 不會走到新分支。 | [問題:5–12](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/T-0101-questions-2.md:5)、[第十八次決議:23–27](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/committee/session18/decision-18.md:23)、[V21／V22:661–662](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/traceability.md:661) |
| Q10 | **A，本 PR 修**；缺範本時先檢查 `virtual-fs`、`asgi-bridge`，避免建議使用者執行會沿連結寫出的 `wasm:build`。檢查時須把資料夾當路徑中段，避免正常資料夾被判成 WP4。 | [問題:14–19](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/T-0101-questions-2.md:14)、[keygen:841–853](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-keygen.ts:841)、[writeFault:301–308](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-utils.ts:301) |
| 讀取 `wasm-pack` 輸出連結／FIFO | **另處理**；Q10 只處理缺範本時的建議，不解決已有範本時的讀取與等待。 | [安全審查:10](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/security-T-0101.md:10) |
| 題目名稱 `--force` | **另處理**；雖未見靶場外寫入，卻可能重做其他題目。 | [keygen:817–819](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-keygen.ts:817)、[安全審查:11](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/security-T-0101.md:11) |
| NFC／NFD 名稱差異 | **另處理，保留「推論」**；retype 可能先改檔，keygen 再因名稱字面不符而找不到題目。 | [keygen:591–599](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-keygen.ts:591)、[安全審查:14](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/security-T-0101.md:14) |
| WP6 的 Windows 特殊名稱 | **接受並記錄**；規則是決議的封閉清單，Windows 指令行為尚未實測，「走不出」應標為讀碼推論。 | [決議:33,49](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/committee/session22/decision-22.md:33)、[未驗證範圍:55–57](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/stage-8-T-0101.md:55) |
| CLI 空名稱；`dist` 本身是連結 | **接受現況**；前者由 CLI 先攔，後者不被列為題目，均未沿連結寫入。 | [審查處置:16,38](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/code-review-T-0101.md:16)、[keygen:591–599](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-keygen.ts:591) |
| 兩份 `wxl-mutate` | **接受**；結束碼 1 的路徑拒絕，以及結束碼 3 在 keygen 失敗後應另跑 keygen 的善後說明，均與執行順序相符。 | [skill:41–46](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.agents/skills/wxl-mutate/SKILL.md:41)、[retype:346–410](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-retype.ts:346) |

Q9 英文句子定稿，放在 `otherwise` 前：

> **Exit status 1**, when the last stderr line is `Nothing was written.` and an earlier `Error: ` line names a path and says `is a symbolic link`, `is not a folder`, `is not a regular file`, or `could not be checked`: show the entire stderr message as it is and stop. Do not ask for another name or move or remove the path or its target yourself. Once the user has dealt with the cause, run the same command again.

### R1

**低**：[規格英文版:3](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/spec.en.md:3)、[繁中版:6](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/spec.zh-TW.md:6)仍留「合併前定版號」，合併前須完成。其餘逐字字樣、十項條件、首次寫入與範本存在判斷之前的檢查，以及含 `.opt` 的共用路徑，靜態核對未發現問題。

### R2

- **中**：[keygen:843–853](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-keygen.ts:843)仍可能在兩個 `wasm-pack` 輸出資料夾是連結時建議 `wasm:build`；即 Q10。未發現 N52／N53 範圍內新增的連結外寫或外刪路徑；整條 build 的既有風險已列於 [TB1:448](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/traceability.md:448)。
- **低**：[票檔:76](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.tickets/0012-links-names-and-consent/T-0101-writes-stay-inside.md:76)的「什麼都不寫」過度承諾；keygen 可能已更新範本與前面的題目。正常靶場、連結底下的根目錄及首次建置缺少產物資料夾的情況，未見無故拒絕。

### R3

- **中**：審查後加入的[第 8 階段腳本:81–85](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/stage-8-T-0101.py:81)雖計算靶場內變動，keygen 拒絕時的 `✓` 條件卻不要求該題不變；因此 `✓` 本身守不住這項宣稱。
- **中**：`80c4dcd` 將預設 keygen 改在受檢查的根目錄執行；[mutation 紀錄:7](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/.proj.specs/0012-links-names-and-consent/review/mutations-T-0101.md:7)明列沒有測試守住此修正。其餘審查後的 skill 與 CI diff 未見新問題。

### R4

以下是**未執行的建議 mutation，屬讀碼推論**：

1. **高**：[retype:406–410](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-retype.ts:406)把預設 runner 的 `cwd: root` 改回 `PROJECT_ROOT`：直接呼叫時會檢查甲靶場、在乙靶場執行 keygen；現有測試沒有守住兩個根目錄不同的情況。
2. **高**：[keygen:647–653,802–803](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/scripts/challenge-keygen.ts:647)讓實際模組目的地改由宣告欄位決定，卻仍檢查固定目的地：檢查與寫入可分離；[指令測試夾具:78–80](/private/tmp/claude-501/s/914001745756/scratchpad/committee24/repo/tests/unit/scripts/write-path-commands.test.ts:78)只給未設定或標準目的地。

**PR #151 在完成 Q9、Q10、票檔與第 8 階段判準的修正，補上上述關鍵測試、定版號並重驗新增 diff 後，可以合併。**