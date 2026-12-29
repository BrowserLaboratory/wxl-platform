| 票 | 一句理由 | 證據 |
|---|---|---|
| **TQ13：A，須修正** | 套用 `.fsignore` 合理，但被排除的宣告 app 仍由 keygen 另外打包，清單、大小與 hint 必須納入這個例外。 | `T-0096-questions.md:7–11`；`challenge-keygen.ts:634–666,681–683`；`traceability.md:68,257` |
| **TQ14：A** | 保留與 keygen 相同的連結掃描行為，但須明載獨立執行分析時可能讀到 `src/` 外；正常 gate 與 hook 先由 L1 拒絕。 | `T-0096-questions.md:15–18`；`challenge-utils.ts:73–101`；`traceability.md:471` |
| **TQ15：A** | 將同行 guard 內字串造成的誤擋明列為已知限制，比擴充 Python 字串解析規則更可控。 | `measure-T-0096.md:37–44`；`traceability.md:188,193–194,602` |
| **TQ16：C** | A 會讓含控制字元的 VA1 在 hook 已跳脫、gate 卻原樣印出，牴觸「同內容、同文字」；C 應連 `reason` 的人類可讀輸出一起完成，JSON 保留原值。 | `traceability.md:65,69,255–256,264,328–330,591`；`T-0096-questions.md:29–32`；`challenge-verify.ts:509–520` |
| **標記列：部分核准** | ★A3、◆A7/H1/C2、現列✎可核准；★A5、A9、G2 須依上述決議補案例後再核准。◆A7 的說明補 `Ctf{…}`；A8/H1 補★、C1 補✎。 | `test-plan-T-0096.md:24–40`；`challenge-keygen.ts:681–683`；`layout-error.ts:40–55` |

**反例**（均為測試計畫可能漏接的寫錯方式，並非已實作的缺陷）：

1. **高｜A5**：把 `.fsignore` 排除的 app 從 hint、清單及大小一併刪掉。補「app 含 `localhost` 與 `app.run()`、卻被 `.fsignore` 指名」；應仍有 problem、hint，且 app 只計一次。
2. **高｜H2、H3**：hook 對 app 讀暫存版，對 `.fsignore` 或 `challenge.yaml` 卻讀磁碟版。分別讓兩檔的暫存版與磁碟版給出相反結果，核對 hook、gate 的診斷與 commit 後未暫存內容。
3. **高｜A1、A2、H2**：硬寫 `app.py`，或依副檔名代替宣告的 backend 選檔。補 `app: server.py` 的啟動呼叫；另以不相符的 backend／副檔名直接跑 L2，確認 L1 的拒絕不會掩蓋內容分析錯誤。CRLF、BOM、tab、註解與字串已有 A1–A3 案例，但也應挑邊界案例經真 hook 對照（`test-plan-T-0096.md:22–24,35`）。
4. **高｜G2、H2**：只斷言「印成一行」，原樣輸出的 U+202E 仍會過關；現有 `plainForm` 尚未跳脫它。補 VA1 與 hint 的**精確** `\u202e`、`\n` 輸出比較，以及 JSON 讀回原值（`layout-error.ts:40–55`）。
5. **高｜U1、S1、A4、C2**：靶場身分下不註冊 U1/S1，或測試繼承執行機器的 `GITHUB_REPOSITORY`、Git 設定、`NODE_OPTIONS`、語系。補可修改上游內容的靶場假樹，要求兩列**具名略過而非失敗或消失**；隔離子行程環境，並用能區分 UTF-16 與語系排序的檔名測 A4（`traceability.md:118,198`；`upstreamDecision.ts:20–31,72–88`）。
6. **高｜第 8 階段**：事後只留下成功的 `claude -p` 執行紀錄，仍可宣稱 41 次成功。第一次執行前 commit 各案例的固定提示、初始狀態、逐次判準與重跑計數；每次保留逐字紀錄及前後檔案／index 狀態，目標分支未到達不計成功（`test-plan-T-0096.md:66–68`；`ADR-0010:22–33`）。

**規格要改的地方：**

- `traceability.md` **D21、VA5、V5、N45**：補「hint、`Files in src/`、總大小及估計值採用 keygen 的 FS 掃描結果，另納入其必定打包的宣告 app，同一路徑只計一次；`.fsignore` 解析失敗時用內建排除規則繼續，由 L1 回報錯誤」。N45 限定為宣告路徑直接越出 `src/`。D21／V5 另明載 TQ14-A 的一般檔案與資料夾連結行為；A9 加資料夾連結案例。
- **Server start 已知限制、V20**：補 `if __name__ == '__main__': print("; app.run(")`「未啟動伺服器仍匹配」。**V1／V4** 明列宣告 app 改名與直接執行 L2 的 backend／副檔名不符案例。
- **D22、VA3–VA4、X9–X10、V9、AC-18** 及票的分工：採 TQ16-C 時，人類可讀的 VA1 `reason` 與 hook 使用相同跳脫結果；子行程文字依轉述格式處理，JSON 維持原值。將 X9／X10 的責任由 T-0097 調整到 T-0096。
- **Stage 8／F6**：在首次執行前固定 V17、V18、V22、V25 各 10 次及 V21 一次的逐次成功條件、未完成與重跑的記錄方式；所有嘗試均須留存，不能事後挑選。

**這份 test plan 補齊上述案例、標記與規格分工後可以定案。**