# 第二十八次決議：審 PR #154（T-0097 的實作）

日期：2026-12-30。對象：`5dc8b4e`。委員：主席、opus、astra、sol、neon，五位都有回覆，一輪。主席的模型是 Opus 5.6，可能和 opus 相同，兩票的獨立性較弱。

**結論**：五位都沒有找到產品缺陷。opus 用真的 `git commit` 實測，stash entry 沒有被誤刪，寫進檔案的是原字元，沒有出口漏跳脫或漏標記。合併前要完成下面五項；完成後由主席獨立核對，不再開會，除非出現新的設計選擇。

## 計票

| 題 | 決議 | 票 |
|---|---|---|
| **J1** TB2 點名隱形字元 | 補一句，不擴大集合 | 5：0 |
| **J2** A8 舊值用 UTF-8 顯示 | 接受，列進 E9 的例外 | 5：0 |
| **J3** `--relayed` | 接受 | 5：0 |
| **J4** 32 種「同義」 | 分類不成立：至少 9 項改了輸出。補案例、改分類、重跑 | 5：0（要不要列為合併條件：astra、sol 主張要；opus、neon 列為可之後做；主席採要，理由見說明） |
| **J5** 必須修的產品缺陷 | 沒有 | 5：0 |
| **J6** 前兩次決議的條件 | 條件 3 有一處不符（下面第 2 項）；條件 8 的 commit 順序沒有照做，會 squash，照實記錄即可 | 一致 |

## 合併前要完成

1. **TB2 補句**（定稿，接在 `Look-alike letters;` 之後；中文規格若有同一段就同步）：
   > characters outside the escape set that show nothing, show only a blank or change the text beside them, such as U+3164, U+2800 and combining marks like U+034F, and U+200C and U+200D, which the set leaves out on purpose; how they look depends on the terminal and the font;
2. **`--json` 的 L4 理由**（opus 實測，這張票造成）：`WXL_VERIFY_RUNTIME` 含 U+202E、`challenge:verify <slug> --layers L4 --json` 時，讀回來的 `reason` 是代碼而不是原字元。拿掉 `scripts/challenge-verify.ts:242` 的 `plainForm`；畫面仍由 `shownReason` 跳脫。補一例：JSON 讀回原值、畫面是代碼。
3. **mutation 清單**：
   - 補案例：第 24、27、51、54、81 項用名稱含換行的路徑或題目，斷言仍是一行、印出 `\n`；第 2、43 項用含 TAB 的值，斷言是 `\u0009`；第 157 項用 `--site-name` 的值以 U+2028 開頭、後面有 `<`。
   - 改分類：上面各項與第 119 項不是同義。清單開頭「32 種同義、沒有存活」照實改寫，並寫明是第 28 次會議查出來的。
   - 只重跑這幾項；沒有重跑的不可以記成紅。第 156 與 157 項在同一行，理由要分開寫。
   - 其餘標為同義的，逐項再問一次「換行、TAB、`--json`、去頭尾空白之前的原值」四種情形，有不同就比照辦理。
4. **E9 的例外**加上 A8 的舊值：UTF-8 的非 ASCII 舊值以前印成亂碼，現在印成文字。
5. **前後對照**（`compare-T-0097.py`）在最後的 head 重跑一次：上一次在 `18b183a`，之後產品程式還有改動。

紀錄順手更正：test plan 寫 200 個檔案，實際案例是 63 個；`--relayed` 是新增的內部入口，「不改變任何指令接受什麼」要寫明這個例外。

## 說明

- **為什麼第 3 項列為合併條件**：產品是對的，但清單是這張票證明「每個出口都守得住」的依據（test plan 寫明不靠自動檢查）。T-0100 也有過一項被說成等價、後來證明不是的例子。補的案例都很小。
- **候選，不在這張票**：Node 失敗時保留 git 的訊息（C5）；`fork-init.ts` 的 `stateOf` 系統代碼沒有套 plain form（neon，沒有實質風險）。
- **沒有實測的**：HK3、HK6、HK9 的位置、X25、create-wxl、真的盲解、Linux 與 Windows。前四項有單元或第 8 階段的案例。
