本次僅審查 `881c607` 的檔案與 diff，未執行測試；以下 mutation 存活判斷均為讀碼推論。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| Q9 | **A，原英文句通過；要跑 agent 驗證** | 新增拒絕分流會改變 agent 行為，應補該分流案例，並依序重跑 V22 十次、V21 一次。 | `review/T-0101-questions-2.md:9`；`committee/session18/decision-18.md:27` |
| Q10 | **A，本 PR 修** | keygen 自己提出建置建議前，應確認兩個輸出資料夾，並同步 N52 與測試。 | `scripts/challenge-keygen.ts:843–852`；`traceability.md:527` |
| wasm-pack 輸出的連結／FIFO | **另處理** | 原始 WASM 的讀取邊界仍有缺口，但不阻擋本票已限定的寫入防護。 | `scripts/challenge-keygen.ts:415`、`:824` |
| 名稱 `--force` | **本 PR 修** | 單題操作擴成全題寫入，不能只因沒有寫到靶場外就接受；須固定名稱與選項的分界。 | `scripts/challenge-retype.ts:407`；`scripts/challenge-keygen.ts:818–819` |
| NFC／NFD | **另處理，保留推論標記** | retype 交給檔案系統辨識名稱，keygen 卻作字串完全相等比對，可能改檔後才找不到題目。 | `scripts/challenge-retype.ts:279–291`、`:383`；`scripts/challenge-keygen.ts:596` |
| Windows 特殊名稱 | **接受本 PR 的記錄** | 符合已定稿的封閉規則，但不可把未實跑的 Windows 行為寫成完整安全保證。 | `scripts/challenge-utils.ts:345–347`；`review/security-T-0101.md:18`、`:23` |
| 空字串／連結的 `dist` 資料夾 | **接受** | 兩者均維持既有的拒絕或略過行為，沒有因此經連結寫入。 | `scripts/challenge-retype.ts:92`；`tests/unit/scripts/write-path-commands.test.ts:316–322` |
| 兩份 `wxl-mutate` | **接受，1、3 的新句如實** | 路徑拒絕發生在寫入前；keygen 失敗則發生在 app、宣告寫回後，同狀態重跑不再啟動 keygen。 | `.agents/skills/wxl-mutate/SKILL.md:43–45`；`.claude/skills/wxl-mutate/SKILL.md:43–45`；`scripts/challenge-retype.ts:350`、`:383–395` |

表中 `review/`、`committee/`、`traceability.md` 均位於 `.proj.specs/0012-links-names-and-consent/`。

**R1：沒有發現。**

**R2：**

- **中｜`scripts/challenge-retype.ts:407`、`scripts/challenge-keygen.ts:818–819`**：名稱可能被解讀成選項，讓單題請求擴成全題處理；這是寫入範圍問題，見上表。
- **低｜`scripts/challenge-keygen.ts:849–852`**：尚未檢查 `virtual-fs`、`asgi-bridge` 就建議建置，超出 N52 那句建議所承諾的檢查範圍，採 Q10-A 修正。

**R3：沒有發現新增程式缺陷。** 已核對 `80c4dcd`、`a6a45e8`、`654ea96`、`881c607`；根目錄修正缺少回歸測試，列於 R4。

**R4：兩種清單外、可能存活的退化，均須補測試。**

- **中｜預設 keygen 回到錯誤根目錄。** 現行修正位於 `scripts/challenge-retype.ts:387`、`:408`；指令測試的程式與靶場根目錄相同，另指定 `projectRoot` 的成功測試又注入 runner，守不住兩者分離的情況。應驗證預設子行程只使用已檢查的靶場，另一根目錄不變。證據：`tests/unit/scripts/write-path-commands.test.ts:41–55`；`challenge-retype-same-family.test.ts:72`；`review/mutations-T-0101.md:7`。
- **中｜一般檔案白名單退化成只拒絕資料夾／FIFO。** 現行 `isFile()` 正確，但案例沒有 socket／device；第 11 項 mutation 被資料夾案例抓到，不能證明其他特殊型別仍受保護。應固定所有非一般檔案在開啟或寫入前拒絕，分別回 IR1／WP4。證據：`scripts/challenge-utils.ts:305–309`；`tests/unit/scripts/write-path.test.ts:124–128`；`write-path-commands.test.ts:173–177`；`review/mutations-T-0101.md:21`。

**PR #151 完成 Q9、Q10、單題參數修正，以及上述 agent 驗證與 R4 兩項回歸／mutation 驗證後可以合併。**