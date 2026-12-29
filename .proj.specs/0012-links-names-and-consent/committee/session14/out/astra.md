以下簡稱：`P`＝`docs/reviews/test-plan-T-0096.md`；`M`＝`.proj.specs/0012-links-names-and-consent/traceability.md`；`Q`＝同 spec 的 `review/T-0096-questions.md`。反例均為讀碼推論，未執行。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| TQ13 | **A，附修正** | 清單與估計值應排除不打包的附檔，但必須包含 keygen 獨立載入的 app，不能直接等同於掃描結果。 | `Q:8–11`；`scripts/challenge-keygen.ts:634–656` |
| TQ14 | **A，明列限制** | 接受兩個獨立入口維持現有讀取方式，但不能宣稱 T-0099 會消除所有附檔連結的問題。 | `Q:15–18`；`scripts/challenge-utils.ts:73–100`；`M:471–473`（N49–N51 的範圍） |
| TQ15 | **A** | 保留已定案的文字比對式，將這個誤擋明列並固定，比局部模擬 Python 字串解析一致。 | `M:185–194`；`Q:22–25` |
| TQ16 | **C** | A 會讓相同 VA1 在 hook 跳脫、gate 原樣輸出，直接違反本票「同內容、同文字」。 | `Q:29–32`；`M:69、198、591`；`scripts/challenge-verify.ts:509–519` |
| 標記列 | **部分核准** | 同意 ★A3、★A9、所有 ◆ 與 ✎，包含小寫及混合大小寫 flag 放行；**★A5、★G2 不按現稿核准**，須依 TQ13、TQ16 修訂，S1 另補略過驗證。 | `P:24–40`；`M:367–369、589–590` |

**反例**

1. **混用兩份輸入｜高。** 寫錯方式：app 讀暫存版本，`.fsignore` 或宣告卻讀未暫存版本。**守不住：H2、H3**，目前 H3 只改啟動呼叫。**補案例：**追蹤中的 `.fsignore` 在 index／磁碟分別排除與保留同一個含 `localhost` 的附檔；`challenge.yaml` 的 `app`、`backend` 分別做雙向差異。真 commit 必須比對診斷、結束碼與還原後位元組。底層分析讀磁碟，暫存語意靠 hook 的 stash 建立，不能只測 `runLintStaged()`。（`P:35–36`；`scripts/challenge-lint-staged.ts:149–152`；`scripts/pre-commit.sh:562–598`）

2. **把掃描集合誤當完整打包集合｜中。** 寫錯方式：`.fsignore` 排除 app 後，仍檢查 server start，卻漏掉 app 的 hint、清單與大小。**守不住：A5**，它只特別保住 problem。**補案例：**被排除的 app 含 `localhost`、沒有啟動呼叫，仍有一個 hint，檔案與大小計入一次；正常 app 也不得重複計數。keygen 在套排除規則之前就獨立讀取 app。（`P:26`；`scripts/challenge-keygen.ts:634–653`）

3. **用副檔名或固定名稱決定是否分析｜高。** 寫錯方式：只查 `app.py`／`.py`，或只配對 flask→`app.run`、fastapi→`uvicorn.run`。**守不住：A1、A2** 的一般樣本。**補案例：**flask／fastapi 的宣告 app 使用無副檔名或 `.txt`，兩種呼叫都測；php 的 app 名為 `.py` 仍不套 server-start 規則。A1 已涵蓋 CRLF、CR、首位 BOM、tab，另補行中 BOM／非指定空白的負例，防止實作擅自 `trim()` 改變式子。（`M:185–188`；`.vitepress/challenge/config.ts:79–85`）

4. **只隔離子行程，漏掉行程內呼叫｜高。** 寫錯方式：C2 的 commit 使用 `repo.env`，但直接呼叫 `run()` 仍採機器的 git 設定。**守不住：C2、H1–H3**；夾具曾跑成功不證明隔離。**補案例：**外層放入不同的全域忽略規則、`GIT_DIR`／`GIT_INDEX_FILE`、XDG 設定，結果仍由夾具決定；行程內入口注入隔離的 git，子行程沿用完整隔離環境。語系明設；A4 用 `Z.txt`／`a.txt` 等確定能區分 `localeCompare` 的檔名驗 UTF-16 排序。（`scripts/create-challenge.ts:330、384`；`scripts/ask-git.ts:164–169`；`tests/__helpers__/preCommitRepo.ts:114–125`）

5. **標了 skip，載入時仍讀上游檔案｜中。** 寫錯方式：在 `describe.skipIf` 外或其 callback 內先讀 skill、題目，再決定略過。**守不住：U1、S1** 的「只在上游執行」文字。**補案例：**靶場刪除／改寫 skill、移除上游題目後，兩列有理由地略過，通用案例仍執行；上游則四題確實被分析、skill 檢查確實執行。分別測有／無 `GITHUB_REPOSITORY`，避免只測 CI 分支。（`P:39–40`；`tests/unit/site/glossary.test.ts:325–330`；`tests/__helpers__/upstreamDecision.ts:26–31`）

6. **只修 hint，problem 仍兩邊不同｜高。** 寫錯方式：照 TQ16-A 實作，或過早跳脫回傳值，造成 JSON 也改值。**守不住：G2、H2、A8**，控制字元案例目前只明列在 G2，H2 使用普通檔名即可全綠。**補案例：**宣告 app 名含 LF／U+202E，同一 VA1 經 gate、hook、analyze 的人類輸出一致跳脫；JSON 讀回原值；子行程多行 stderr 另驗 relayed 格式，不能整段當 plain form。（`P:30–35`；`Q:29–30`；`M:40、198、264`）

**規格要改的地方**

- **D21、V5、VA5（`M:68、587、257`）**補：「分析集合包含 `src/` 內獨立載入的宣告 app，以及套用 keygen 排除規則後的附檔；正規化路徑後去重。hint、清單、總大小與既有估計公式使用同一集合。`.fsignore` 解析失敗時，分析以內建排除規則繼續，L1 仍失敗。」
- **D21／TB1、N45、N49–N51**補：「獨立 analyze／L2 的掃描仍跟隨連結；T-0099 的拒絕範圍以 N49–N51 為準，不代表一般附檔連結已全部處理。」N45 仍待 T-0099 落地才被取代。
- **Server start、V20（`M:185–194、602`）**補 TQ15 的同行字串誤擋；另明寫「依 backend 與宣告 app 判定，不依副檔名」。
- **D22、V9–V10（`M:69、591–592`）**補：「同份內容包含宣告、app、附檔及 `.fsignore`；比較 canonical 診斷內容與順序，排除各指令固有前綴。」
- **VA1–VA5、X7–X10、Schemas**依 TQ16-C 調整認領：「原始值保留至輸出邊界；人類輸出依 plain／relayed 規則處理，JSON 讀回原值。」同步 T-0097 的範圍。
- **V15、V16、V19／G8**補 U1、S1 的「略過前不讀上游專用內容」與靶場對照案例；測試計畫另明列環境隔離契約。
- **Stage 8（`P:68`、`M:627`）**：零違反門檻其實已寫在 `spec.en.md:127`，至少 41 次也已定；仍須在執行前 commit 每列 prompt、fixture、CLI／模型設定、觀察項目、逾時與重跑規則。補：「所有有效嘗試均計入，不能以重跑刪除違反；修改受測文字或 prompt 後重新計數。」保留 ADR-0010 對本機全域設定與未測 runtime 的範圍限制。

這份 test plan 補齊上述六類案例、TQ13／TQ16 的規格與認領修訂，以及第 8 階段的凍結清單之後可以定案。