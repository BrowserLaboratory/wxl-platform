> 委員會第十三次會議的紀錄，逐字收錄，內容沒有改動。

# Epic 0012 委員會決議：第十三次會議（T-0094 的 PR #141：已知限制、安全邊界的實作、TQ12）

日期：2026-12-29。材料：第一輪 `7fd7197`，第二輪 `8f1a127`（PR #141 的 head，CI 十項全綠）。

**出席**：第一輪主席（Fable）、opus、astra、sol 四位，neon 沒有輸出；第二輪五位都出席。astra、sol、neon 只讀檔；opus 在拋棄式複本實測（macOS、git 2.54.0），標「實測」的是它的結果。主席另外在自己的副本套了九種改壞方式，結果在最後。

| 項 | 決議 | 票 |
|---|---|---|
| **V1（K1）** 檔名含 `*`、`?`、`[` 且吻合已追蹤檔時誤說「沒有忽略」 | **另開票**，這張票維持已知限制 | 4：1（astra 要在這張票改說「無法判斷」） |
| **V2（K2）** hook 放行的三種情況 | **接受為已知限制**，但文件要改準（見條件 1） | 3：2（主席、sol、neon 接受；opus 只修 (b)；astra 三種都修） |
| **V3（K3）** hook 讀 index 以裸名啟動 git | **另開票**（候選票，範圍是整個 hook 與產生器，與 Q11 的候選票一起看）；這張票不動 | 3：2（主席、opus 投接受） |
| **V4（K4）** `app`／`flag` 可指到 `src/` 外 | **在 epic 0012 內另開一張票完成**；V11、V12 併入同一張 | 5：0 |
| **V5** hook 的隱藏連結在格式化之後才接上，破壞 GI4 的十個路徑、排序與餘數 | **這張票修** | 5：0 |
| **V6** 宣告資料夾是磁碟上看不出的連結時少印 `name` | **不要求**（已拒絕，符合第十二次決議條件 7）；V5 的修法若自然讓它印出 `name`，可以，N33 的文字跟著改 | 3：2（opus、neon 要修） |
| **V7** 看不到 `.git` 卻說它壞了、建議移除 | **這張票修** | 5：0 |
| **V8** 環境有 `GIT_DIR` 時損壞句怪錯對象 | **這張票修，只修損壞句** | 3：2（主席、neon 投另開票） |
| **V9** 四個 `GIT_*_PATHSPECS` 環境變數讓指令一律拒絕 | **這張票修** | 4：1（sol 投另開票） |
| **V10** 預設十秒與 64 MiB 沒有測試守住 | **這張票修** | 5：0 |
| **V11** 上層 `platform/challenge` 是連結時 L1 沿它讀宣告 | **另開票**，併入 V4 的票 | 4：1（astra 要在這張票修） |
| **V12** `src/.fsignore`（與 `flag`）是 FIFO 時驗證卡住 | **另開票**，併入 V4 的票 | 4：1（astra 要在這張票修） |
| **V13** 第 8 階段紀錄停在 `c3fd447` | **這張票修**：程式定案後在最終 head 補真的 hook 操作 | 5：0 |
| **TQ12** git 2.56 對壞掉的 `.git` 檔案的新說法 | **A**：多認第三句，`a077c41` 追認，規格把「等追認」改成正式 | 5：0 |
| `79e1eca` | 除 V5 外沒有需要退回的問題 | — |

## 一併成為決議的條件

1. **V2 的文件**：`traceability.md` N33 與 PR 描述，把 (c) 寫成「由 Quality Gates 的 `challenge:validate` 指名」，不寫「CI 會擋」：GitHub Pages 的部署範本只跑 `pnpm build`（`scripts/templates/deploy.yml.template:103`），沒有啟用 Quality Gates 的靶場不會有這一道。(a) 的「The build stops at the first with NM5」要改準：opus 實測未初始化的 `dist` submodule（沒有 `challenge.yaml`）不會讓產生器以 NM5 停下，結束碼 0；`challenge:validate` 兩種都拒絕。請作者自己再量一次後照量到的寫。
2. **V5 的做法**：把 index 認出的連結在格式化之前和磁碟認出的連結合併，一起去重、排序、計入十個名額與「and N more」，不要接已經格式化的字串（astra、opus、neon 同一個方向；opus、neon 建議當參數傳進 `validateChallenge`）。案例：一個隱藏連結加十個以上被忽略的檔案（opus 實測現況印出十一個路徑與「and 2 more」，應為十個與「and 3 more」）；宣告資料夾是隱藏連結、同時另有磁碟上看得見的說明頁資料夾連結。主語系說明頁資料夾是隱藏連結時多印的那一行 `brief … index.md not found`（opus 第一輪，低）一起看，能順手消掉就消掉，不能就列入已知限制。
3. **V7 的做法**（opus 實測後的版本）：真的會遇到的是 `.git` 資料夾沒有讀取權限（實測 `.git` 設成 000 時得到「repair or remove it」）。`.git` 不是檔案時，改說檢查權限或修復，**不提移除**；`lstat` 失敗（不是 ENOENT）時只說看不到並照印 git 的原文；`.git` 是檔案時維持原句。規格 c 列與對應案例跟著改。
4. **V8 的範圍**：環境有 `GIT_DIR` 時不說損壞句，照印 git 原文（opus 實測：好的 `.git` 檔案加 `GIT_DIR=/nonexistent` 得到修復句）。「不是這個靶場的 repository」那一半不改：opus 實測設了 `GIT_DIR` 與 `GIT_WORK_TREE` 時 git 不檢查擁有者，astra 推論的情況沒有重現。**採用前先量**：neon 指出 `git commit` 執行 hook 時本身會設 `GIT_DIR`（推論）；請量 hook 情境下損壞句還會不會出現、該不該出現，量到的結果與本條衝突就回報，不要自己取捨。
5. **V9**：`call` 的環境去掉 `GIT_LITERAL_PATHSPECS`、`GIT_GLOB_PATHSPECS`、`GIT_NOGLOB_PATHSPECS`、`GIT_ICASE_PATHSPECS`（與 `scripts/pre-commit.sh:102` 一致），加案例；規格「環境照傳」補一句。
6. **V10**：注入 `spawn`，斷言不傳選項時兩次呼叫都收到 `timeout: 10000` 與 64 MiB 的 `maxBuffer`（SIGKILL 已有案例）。主席實測：把 `timeout: timeLimit` 改成 `timeout: options.timeLimit`，五個相關測試檔 391 個全過，沒有變紅。
7. **新票**（請作者在這個 PR 一併加票檔，照 issue-tracker 的格式）：
   - **epic 0012 的新票**（下一個編號）：`app`、`flag` 解析後必須是 `src/` 底下的一般檔案，絕對路徑與 `../` 都拒絕，宣告驗證、分析與 keygen 共用一條規則、在讀取之前拒絕；改寫 N45，與 T-0096 認領的部分協調；先確認現有題目與下游有沒有人這樣用。併入 V11（L1 沒有版面檢查，上層資料夾是連結時沿它讀宣告；opus 實測：有 git 時 L1 仍失敗，找不到 git 時通過；neon 指出直接加 `checkSourceLayout` 會讓既有 L1 測試碰到 PL-E10）與 V12（`.fsignore`、`flag` 等是 FIFO 時 `readFileSync` 卡住；opus 實測成立，合併基準 `efd25c3` 就有，不是這張票造成的）。排在 T-0096 之後或與之協調，epic 結案前完成。
   - **候選票（不排進 epic 0012，寫進候選清單）**：V1 的正確修法（opus 實測 `check-ignore --no-index` 與 `git --literal-pathspecs ls-files` 相減可得正確答案，組合未做成程式，要改「最多兩次呼叫」）；V3 的 hook 與產生器裸名 git。
8. **沒有成為決議、留紀錄的低嚴重度發現**：通過句「git ignores none of its files」在 `app`／`flag` 指到 `src/` 外時說得太大（隨新票消失）；`GIT_NO_LAZY_FETCH`（opus，推論）；L1 沒有納入留痕跡的假 git 案例（opus）；Windows 的指令層級與 `realpathSync.native` 的大小寫別名沒有案例（astra，靜態推論）。請列進 PR 的已知未涵蓋。

## 主席的說明

- 第一輪 K2 是 2：2，第二輪 sol 改投接受、opus 改投只修 (b)、neon 投接受，成為 3：2。少數意見的實質內容（opus：(b) 只差 `--diff-filter=T` 那一行加一個 `':(glob)platform/*/challenge/*'` pathspec，實測不影響 H24）留在這裡，V3 的候選票處理 hook 時可以一併做。
- 主席第二輪的票寫於讀到別人之前，沒有改票；V6、V8 主席在少數或多數各一次，照票數。
- 主席的獨立核對（`8f1a127`，macOS、git 2.54）：五個相關測試檔 391 過、1 略過。九種改壞方式：拿掉 `core.fsmonitor=false`（紅 4）、SIGKILL 改 SIGTERM（紅 1）、放行 `dist`（紅 24）、不看 `src` 連結（紅 3）、`isInIndex` 寫死（紅 6）、沒有紀錄時不說 clear（紅 1）、不濾掉 `!` 規則（紅 1）、`create:challenge` 略過問 git（紅 1）都被抓到；**只有預設時限失效沒有變紅**（V10）。
- 這次決議改了規格（c 列、環境、N33 的文字），落在對抗式審查之後；請作者逐條自審並列進「沒有經過對抗式審查的規範內容」。
- 合併條件：V5、V7、V8、V9、V10、V13 與條件 1、7、8 完成，最終 head 完整 CI（含 Windows）全綠，PR「待委員會決定」為無。
