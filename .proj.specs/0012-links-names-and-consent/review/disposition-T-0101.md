# T-0101：規格新增的規範內容與自審

日期：2026-12-30。來源是委員會第二十二次會議（[`../committee/session22/decision-22.md`](../committee/session22/decision-22.md)）。版號在合併前由 master 定。**沒有經過對抗式審查**，列在 PR 描述裡。

| # | 新增或改寫 | 自審 | 出口 |
|---|---|---|---|
| 1 | WP1–WP6 的全文與觸發條件 | 全文由腳本從決議檔取出後寫入，沒有重打。每個值都寫了跳脫形式 | "Canonical strings"、N52、N53 |
| 2 | 逐層看的做法：片段、不帶結尾斜線、不在就停、每個檔案一句、重複的只說一次 | 每個狀態恰好落在一種答案。和 D8 的 A0 不同：A0 一次列出全部，這裡逐題停下，因為 D152 | "Canonical strings"、N52 |
| 3 | 來源檔用 IR1，先看連結 | 和 N51 有兩處不同：連到 FIFO 的 `challenge.yaml` 由 IR1 變成 WP1，問不出來的由 IR2 變成 WP5。只有 keygen 如此，驗證、分析與 L2 不變；N51 已補一句 | N51、K6 |
| 4 | 結尾句與前綴 | `create:challenge` 和 GI1、GI2 一致；keygen 不印，和 D152 一致 | "Canonical strings"、C1、T1–T3 |
| 5 | N52 改窄並逐一列出位置與狀態；「什麼都沒寫」限定範圍 | 用量測逐項對過：範本可能重新準備、前面的題目已做完，兩者都已寫明 | N52、AC-26 |
| 6 | N53：拿掉 `src/index.php`，補名稱、`.opt`、善後 | fastapi → php 實測結束碼 2；重跑會說成功也實測成立 | N53 |
| 7 | "refusal" 的定義補上 keygen 的例外 | 沒有這一句，「整個靶場不變」和 D152 互斥 | "Vocabulary" |
| 8 | TB1 改寫，兩份 spec 的摘要同步 | 見下面的讀法 1 | TB1 |
| 9 | "Overridden contracts" 三列：0011 L13、`challenge-retype.ts` 的結束碼、0010 Y52 | Y52 是條件 5 的結果：斷掉的連結今天悄悄略過 | N52、N53 |

## 決議沒有逐字寫到、作者照下面的讀法落實，請核對

1. **TB1 的句子改了一處事實**。決議寫 a brief's `<script setup>` runs in Node。在這個 repository 實測：題目的說明頁放 `<script setup>` 會讓建置失敗，沒有執行；同一頁用 `{{ }}` 的運算式就會執行，一般頁面兩種都可以。句子改成符合實測的說法，保護範圍沒有放寬，不開新票的理由也不變。
2. keygen 蒐集題目時，**問不出來**（例如 `dist` 資料夾是 mode 000）也算一題，輪到它時是 WP5。今天是悄悄略過。
3. WP6 也用在空字串（只有直接呼叫 `retypeChallenge` 才會發生）；`My_Chall` 這種不合命名規則、但確實是單獨一個資料夾名稱的，照今天處理。
4. `retype` 的結尾句在 WP1–WP6 與 IR1 之後都印；`not found`、結束碼 2 與 3 不印，維持今天的樣子。
5. 不可讀的一般檔案選「補一例並寫明結果」：U1 固定今天的行為，不新增檢查。`challenge.yaml` 不可讀時 keygen 結束碼 0、當成沒有宣告，也是今天的行為，沒有列入測試。
6. keygen 的 `[<slug>] ` 改用 plain form 時，同一個函式印的 AF、IR 也一起變；一般名稱沒有差別。其他出口的跳脫仍由 T-0097 處理。
7. `wxl-mutate` 的兩份 skill 寫結束碼 1 是「user input error (unknown slug or invalid flag value)」，之後不完整。決議只列了兩支腳本的檔頭；建議這張票一起補上「或拒絕的路徑」，兩份同時改。**等 master 回覆**。
