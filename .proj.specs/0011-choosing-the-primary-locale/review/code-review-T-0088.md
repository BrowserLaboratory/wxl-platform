# T-0088 第 6 階段：發現與處置

每一塊做完就審一次，Standards 與 Spec 各由一個全新的 `harness-reviewer` 讀同一份審查包（diff、manifest、對照的 spec 列），最後再審整體。這份檔案是父 session 對每一項發現的**摘錄**與處置，不是審查者的原文；審查者沒有 shell，沒有執行測試。

## 第 1 輪：塊 A

範圍 `24f2536..53e0de2` 的 `scripts/fork-init.ts` 與 `tests/unit/scripts/fork-init.test.ts`。沒有 high。

### Standards：22 項（medium 5、low 17），另有 7 項 smell

| # | 等級 | 發現 | 處置 |
|---|---|---|---|
| V1 | medium | `treeError` 的說明仍說只有 `parseForkInitArgs` 會丟錯 | 已改，寫明 `runForkInit` 的兩種情況 |
| V2、V3 | low | 「validated last」「--rebrand 拒絕的旗標」兩處註解沒跟上 | 已改 |
| V4 | medium | anchor 模式開頭說只會改 A1–A9 | 已改，寫入 A10、A11 |
| V5、V6、V7、V8、V9 | low | 欄位說明說得太滿、create-wxl 那句不精確、`applyEdit` 與 `firstLineEnding` 的說明過時、一行過長 | 已改 |
| V10 | medium | A11 把產生器丟出的任何錯誤都包成 tree error，檔案系統錯誤的訊息含絕對路徑 | 不改。L11 要求照錄產生器的訊息；create-wxl 對同一個函式也是這樣做（T-0087 的 Reading 1）。沒有寫入任何東西 |
| V11 | low | `void main()`：未捕捉的錯誤變成 rejection，結束碼取決於 Node 的設定 | 已改成 `main().catch(…)`，結束碼固定是 1；先加案例看到紅燈再改 |
| V12 | low | F16 的訊息含絕對路徑 | 不改。spec 指定照錄 |
| V13、V14 | medium | 「already right」與四個 dry-run 案例沒有斷言結束碼，可能假綠 | 已補 |
| V15 | low | 拒絕的原因只查「不是空字串」 | 已補，每個案例比對自己的原因 |
| V16 | low | FIFO 的子行程繼承 `NODE_OPTIONS` | 已移除 |
| V17 | low | 深巢狀案例依賴 Node 的遞迴實作 | 不改。spec 4.9 版接受；Node 若改變做法，案例會轉紅，不會靜靜失效 |
| V18 | low | 「any half-done state」說得太滿 | 已改名 |
| V19 | low | `NO_MODES` 沒有人用 | 塊 B 會用到 |
| V20 | low–medium | 自己寫的 git 隔離比既有 helper 弱 | 已改用 `preCommitRepo.ts` 的 `isolatedEnv` |
| V21 | low | 新案例沒有放進 `describe` | 不改。`create-translation-run.test.ts` 也是頂層；每個名稱都以列號開頭，`-t` 照樣能選 |
| V22 | low | 多一個逗號 | 已改 |

Smell：S2、S4、S6 已改（函式型別抽成 `RedirectsFor`、匯出 `Locale`、FIFO 用自己的跳過條件）。S1（helper 與複製清單重複）、S3（兩處組出同一個形狀）、S5（用閉包延後寫入）、S7（重複的斷言）不改：S1 的清單少一個檔案時案例會轉紅；S7 是 test plan 的 MA-13 要求的。

### Spec：14 項，全部 low

| # | 發現 | 處置 |
|---|---|---|
| 1 | dry-run 對照的輸入比計畫少 | 已改：每一個「拒絕」案例都同時跑 dry-run |
| 2 | F16 沒有在 `tsx` 下測 | 已補 |
| 3 | 產生器載入成功、但沒有匯出 `redirectsFor` 時，不走 F16 的訊息 | 不改。只有合併到一半的 fork 才會遇到；會停下、結束碼 1、沒有寫入，訊息點名 `redirectsFor` |
| 4、12 | 同 V10、V11 | 同上 |
| 5 | 引擎自己沒有第二道連結防線 | 不改。D24 把拒絕放在 `redirectsFor`，兩個呼叫端都用真正的產生器 |
| 6 | 「range.json is new」的警告會遺失 | 不改。使用者對 Q2 的決定 |
| 7 | 幾個案例少了斷言 | 已補 |
| 8 | 未追蹤的頁面資料夾沒有測 | 已補一個命令列案例 |
| 9、10、11、14 | 深巢狀依環境而定；單獨的 CR；直接呼叫引擎時不驗證語系；rebrand 的殘留清單 | 不改。前兩項計畫已寫明；第三項沒有呼叫端會遇到；第四項是既有行為 |
| 13 | 註解措辭 | 已改（V6、V9） |

修正之後：整檔 2,031 個案例通過，塊 A 的 mutation 重跑一次，結果在票裡。
