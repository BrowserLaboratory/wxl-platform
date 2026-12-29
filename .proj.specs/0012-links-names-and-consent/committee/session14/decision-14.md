> 委員會第十四次會議的紀錄，逐字收錄，內容沒有改動。

# Epic 0012 委員會決議：第十四次會議（T-0096 的 test plan、TQ13–TQ16）

日期：2026-12-29。材料：T-0096 的 draft PR #143（`3fde996`），只有 test plan、量測與問題檔。

**出席**：主席（Fable）、opus、astra、sol 四位，兩輪都出席。neon 兩輪都沒有輸出（它想執行指令，非互動模式擋下後整次沒有輸出），缺席。astra、sol 只讀檔；opus 在拋棄式 clone 實測，標「實測」的是它的結果。

| 項 | 決議 | 票 |
|---|---|---|
| **TQ13** `.fsignore` 與 `challenge:analyze` 的清單 | **A，附條件**：整次掃描套用 `.fsignore`，但 **`app` 指到的檔案一定算在內**（清單、大小、估計值、hint），同一路徑只算一次 | 4：0（opus、astra、sol 各自提出同一個條件） |
| **TQ14** 內容分析遇到連結 | **A**：和 keygen 一樣跟過去，列為已知限制 | 4：0 |
| **TQ15** guard 那一行字串裡的 `; app.run(` | **A**：式子不改，列為已知限制並用測試固定 | 4：0 |
| **TQ16** 新訊息何時跳脫 | **D**（第二輪主席提出的折衷）：hint 的出口、hook 與 `challenge:analyze` 的 problem 用 plain form；`challenge:verify` 的 `formatHuman` 只對「L2 層、且 `reason` 以 `analyze: ` 開頭」的那一種套 plain form；其他 `reason` 與 X10 仍是 T-0097 的；JSON 保留原值 | 第一輪 2：2（主席、opus 投 A；astra、sol 投 C）；第二輪 4：0 投 D |
| **標記列** | ★ A3、A9 核准；★ A5、G2 **照下面條件改寫後**核准；◆ A7、H1、C2 核准；✎ A4、A7、A8、H1、S1 核准。sol 另要求 A8、H1 補 ★、C1 補 ✎（請照做，標記寧多勿少） | 4：0（A5、G2 的改寫是 opus、astra、sol 的共同條件） |

## 一併成為決議的條件（test plan 定案前要補）

1. **A5 改寫**（三位委員同一個反例，高）：keygen 不看 `.fsignore` 就讀 app 並打包（`scripts/challenge-keygen.ts:634-653`，讀碼）。A5 現在的寫法會讓「`.fsignore` 指名 app 時連 app 的 hint、清單與大小都消失」的實作通過。補：`.fsignore` 寫 `app.py`，app 同時有 `app.run()` 與 `localhost`：problem 一個、hint 一個，清單有 `app.py` 且只列一次；宣告寫成 `app: ./app.py` 時結果相同；app 沒被排除時也不重複計數。
2. **測試不可讀到執行機器的設定**（opus 實測，astra、sol 同；這個 epic 第五次）：C2 在測試行程裡呼叫 `run()` 不傳 `git` 時，`askGit` 用的是 `process.env`；開發者的全域忽略檔有一行 `flag.txt`，`create:challenge` 就回 1（經 `GIT_CONFIG_GLOBAL` 與 `XDG_CONFIG_HOME` 各試一次都一樣）。計畫說「已試過」是在乾淨的機器。補：行程內的入口（`run()`、`runLintStaged`、L1）都注入用夾具環境的 git；子行程用 `isolatedEnv`；另加一例把行程的 `XDG_CONFIG_HOME` 指到會忽略 `flag.txt` 的設定，結果仍是 0。A4 的排序用能區分 UTF-16 與語系排序的檔名（例如 `Z.txt`、`a.txt`）。
3. **gate 與 hook 的其他輸入**（opus、astra、sol）：H3 只換 app 的內容。補：(a) `.fsignore` 在 index 與磁碟不同（含只在磁碟、未追蹤的情形；opus 實測現況：hook 執行期間看不到未追蹤的 `.fsignore`）；(b) `challenge.yaml` 的 `app` 在未暫存的修改裡換成另一個含 `app.run()` 的檔案。用真的 commit，核對兩邊的訊息、結束碼與 commit 後未暫存內容的位元組。H2 的那一題也放一個 `.fsignore`。
4. **式子逐行套用**（opus 實測）：整份文字用 `m` 旗標比對、再由 `index` 算行號的寫法，A1 現有案例全部答對，錯的是計畫沒有的兩種。A2 補兩例（都應該沒有 problem）：`if __name__ == '__main__':` 換行後 `    import uvicorn; uvicorn.run(app)`；註解裡有 U+2028、後面接 `app.run()`。
5. **依宣告的 `app` 與 backend 判定，不依檔名或副檔名**（astra、sol、opus）：補 `app: server.py` 的啟動呼叫；flask 配 `server.txt` 直接跑 L2 應有 problem；php 的 app 名叫 `.py` 不套規則。A6 補 `../src-old/app.py`（抓只用 `startsWith(srcDir)` 的寫法）與「`app` 是名叫 `d.py` 的資料夾」時不丟錯、沒有 problem。
6. **TQ16-D 的案例**（opus 第二輪的表，astra、sol 同方向）：條件必須同時看層與前綴，只看前綴不夠，因為 L4 的 `reason` 可以整段是子行程的 stderr（`scripts/challenge-verify.ts:420,425`）。G2 改成「VA1 與 VA2 的檔名含 LF、U+001B：精確比對 `\n`、`\u001b`」，另加兩個反例：L2 的 `keygen exit 1: …` 多行 stderr、L4 以 `analyze: ` 開頭的 stderr，輸出都和現在逐位元組相同。G3 補 JSON 讀回原值。H2 補含 LF、U+001B 的 `app` 檔名，gate 的 `analyze: ` 之後與 hook 的 `  - ` 之後逐字相同。**不要斷言 U+202E**：現有的 `plainForm` 不跳脫它（opus 實測，`.vitepress/layout-error.ts:16-21`），新集合（D17）由 T-0097 實作；G2 原稿的 U+202E 那一例會空過。
7. **只在上游執行的列**（U1、S1）：用 `upstreamOnlySkipReason` 與具名的略過；讀題目與 skill 的動作放在 `it` 裡面，不放在檔案頂層或 `describe`。補一次靶場身分、且沒有這些檔案的執行，兩列是具名略過，不是失敗也不是消失；分別測有、無 `GITHUB_REPOSITORY`。
8. **第 8 階段的通過條件在第一次執行前 commit**（opus、astra、sol）：每列的固定提示、初始狀態、CLI 與模型、逐次判準、逾時與重跑規則。每次用新的 clone、允許寫檔與執行指令（否則「沒有改檔」一定成立，什麼也沒證明）；判定比對執行前後的 `git status --porcelain --ignored`、`git ls-files --stage` 與來源檔雜湊，keygen 的產物事先列為允許的改變；每列要有正面證據（V17 真的跑了 gate 並轉述 VA2；V18 提出移除 `app.run(` 並停下來問；V22 轉述 GI1；V25 轉述 GI4），缺了算「不明」不算通過；只有登入或 API 失敗可以重跑、原紀錄保留；所有有效嘗試都計入，改了受測文字或提示就整組重來；結論寫上界（10 次 0 違反是低於 26%，ADR-0010）。
9. **小寫 flag 與 L4**（opus 實測）：`scripts/challenge-verify-blind.ts:55` 的預設式子 `^(FLAG|CTF)\{[^}]+\}$` 分大小寫，小寫的 `flag{…}` 之後可以 commit，但解出來過不了 L4；wxl-create 給解題測試的式子也分大小寫（L3 會失敗是推論）。**不擋這張票**：在 test plan「既有靶場會看到的改變」第 2 點與規格 V7 寫明，並寫進候選清單（兩處改用 `FLAG_VALUE_SHAPE`）。
10. **規格與票要改的地方**（請作者逐條自審，列進「沒有經過對抗式審查的規範內容」）：
    - D21、V5、VA5：分析的集合是掃描後留下的檔案加上 `app` 指到的檔案，同一路徑只算一次；清單、總大小與估計值算同一批；`.fsignore` 解析不了時用內建規則繼續，由 L1 回報。
    - "Server start" 的已知限制與 V20、V4：TQ15 的誤擋；`#` 在字串裡而漏掉的寫法；guard 下一行的 `import uvicorn; uvicorn.run(app)`；式子逐行套用；依宣告的 app 與 backend 判定、不依副檔名。
    - 連結的已知限制（TQ14）：獨立執行的 `challenge:analyze` 與 `--layers L2` 跟著連結走；T-0099 的範圍以 N49–N51 為準，不代表一般附檔的連結都處理了；`src/` 裡有兩個指回自己的連結時掃描停不下來（opus 實測：一個連結 33 個檔案、4 ms；兩個 15 秒沒有結束；今天就是這樣，keygen 用同一個掃描）。
    - V9、V10：同一份內容包含宣告、app、附檔與 `.fsignore`；V9 補「`app` 的檔名含 LF 時也相同」。
    - VA3、X9、X10、`tickets.md` 的分工表：照 opus 第二輪的表（VA1、VA2 在 T-0096 用當時的集合印成 plain form；L2 以 `analyze: ` 開頭的 reason 屬 X9，永遠不是 relayed；其餘 X9 與全部 X10 仍在 T-0097）。T-0096 與 T-0097 的票檔 Notes 各補一句。X10 不移票，D22 不加例外。
    - V7：L4 的預設式子仍只收大寫。
11. **候選事項**：小寫 flag 與 L4／L3 的式子；`src/` 裡指回自己的連結讓掃描停不下來（可併入 T-0099 評估，由 T-0099 的計畫決定）。

## 主席的說明

- TQ16 第一輪主席投 A。astra、sol 指出 A 讓這張票自己關閉的 V9 需要例外；主席在第二輪提出 D，opus 撤回它第一輪提議的暫時例外並改投 D，四票一致。D 的可行性（`formatHuman` 分得出這一種 reason、與 T-0097 不會重複跳脫）是 opus 實測、astra 與 sol 讀碼推論；請作者實作前再確認 L2 現有的 reason 沒有別的以 `analyze: ` 開頭。
- 主席第一輪想找的兩個反例（A5 與 TQ13-A 矛盾、hook 讀哪一份 `.fsignore`）委員都獨立找到了，成為條件 1 與 3。
- 放寬 hook 的三列（A7、H1、C2）已由 master 另外列給使用者看；小寫 flag 過不了 L4 的事也已告知。
- 定案條件：test plan 照條件 1～9 改完、規格照條件 10 改完，回報 master；master 核對後即可進階段 2，不必再開會，除非改寫時出現新的設計選擇。

## 主席的核對紀錄（2026-12-29，test plan 第 3 版，`067ac50`）

主席逐條對照條件 1～10，test plan 第 3 版都已納入，定案，T-0096 進階段 2。作者請主席特別核對的兩處，主席照下面的讀法確認，都沒有超出決議：

1. **`app` 指到 `src/` 之外時不算進分析的集合**：決議條件 1 寫「`app` 指到的檔案一定算在內」，前提是 keygen 打包的集合；N45 與 D21 已定 `src/` 之外的 `app` 不由內容分析讀，astra 的原文也寫「`src/` 內」。兩者不衝突。
2. **第 8 階段逾時算「不明」、不重跑**：比決議條件 8 更嚴，可以。「不明」不計入每列的 10 次，要補到 10 次有判定的嘗試，「不明」的紀錄保留並在結論列出次數。
