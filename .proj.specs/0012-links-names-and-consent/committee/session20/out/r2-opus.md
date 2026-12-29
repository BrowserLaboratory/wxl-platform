# 第二十次會議第二輪：opus 的回覆（T-0099 字樣定稿）

這一輪只讀碼，沒有執行專案程式或測試，也沒有新的量測。

| 項 | 票 | 理由；不同意時的最小替換 |
|---|---|---|
| G1（AF1） | **同意** | 「or begins with a drive letter」對 `C:foo` 也成立。`\x.py` 歸 AF4 正確 |
| G2（AF2） | **同意** | 比的是路徑片段，`..foo.py` 不會誤擋 |
| G3（AF3） | **同意** | 接受主席的取法，結尾的 `/` 用字串就有答案。提醒：`flag: flag.txt/` 今天會通過（`path.resolve` 會去掉結尾的 `/`），請列入 ⛔「既有靶場會看到的改變」 |
| G4（AF4） | **同意** | 補上資料夾名稱，比原句完整 |
| G5（AF5） | **同意** | 只說已確認的事，指示和 GI4 一致 |
| G6（AF6） | **同意** | `app: sub` 時不會再叫人把資料夾換掉 |
| G7（AF7） | **同意** | `<"disk">` 可以直接照抄進 `challenge.yaml`；候選不唯一時不猜 |
| G8（AF8） | **同意** | 錯誤碼照實印，不推斷原因；`<path>` 是失敗的那一層 |
| G9（IR1） | **同意** | 對 FIFO、資料夾、連到 FIFO 的連結都成立 |
| G10（IR2） | **同意** | 理由同 G8，`ELOOP` 也適用 |
| G11（預設值） | **同意，適用** | 有預設值，證據見下。預設情形的 AF7 會把 `"flag.txt"` 連說兩次，略顯重複但沒有說錯，不必為此再改 |
| G12（順序） | **不同意**，只改「不在」的定義 | 照字面逐層先判「不在」，在分大小寫的系統上，`App.py` 對 `app.py` 會先成為「找不到檔案」，AF7 永遠印不到；在 macOS 卻印 AF7，違反 TQ18「每個系統答案相同」。**最小替換**：「不在 → 今天的『找不到檔案』」改成「**那一層照 G7 比對（完全相同、NFC 後相同、唯一的只差大小寫）都沒有唯一候選，或它的上一層不是資料夾 → 今天的『找不到檔案』**」。其餘照定稿，「終局」那一句務必保留 |

## G11 的證據

`flag` 與 `app` 都有預設值，但 `app` 的只有部分入口走得到。

| 值 | 入口 | 沒寫時 | 證據 |
|---|---|---|---|
| `flag` | 型別說明 | 註解寫明「Defaults to "flag.txt"」；宣告檢查允許不寫 | `.vitepress/challenge/config.ts:23-24`、`:96-98` |
| `flag` | 驗證 | `flag.txt` | `scripts/challenge-validate.ts:383` |
| `flag` | 內容分析 | `flag.txt` | `scripts/challenge-analyze.ts:186` |
| `flag` | keygen | `flag.txt` | `scripts/challenge-keygen.ts:660` |
| `app` | 驗證 | **沒有預設**：`app` 是必填，缺少時停在 `declaration` 那一項，走不到 AF | `config.ts` 的 `DECLARATION_REQUIRED`；`challenge-validate.ts` 的 Check 1 |
| `app` | 內容分析 | `app.py` | `scripts/challenge-analyze.ts:173`、`:280` |
| `app` | keygen | `app.py` | `scripts/challenge-keygen.ts:634`、`:691` |

- `declaration.ts` 只解析 YAML，不補預設值。因此規則要由呼叫端告知「這個值是不是預設」；只傳字串進去分不出來。
- 三處都用 `??`，所以 `flag:` 後面留空（`null`）在分析與 keygen 也會用預設值，G11 的句子同樣適用；驗證則先以「flag must be a string」拒絕。
- 預設值是固定的 `app.py`、`flag.txt`，AF1–AF4 不會發生；G11 只影響 AF5、AF6、AF7、AF8。

## 給作者的提醒（不影響字樣）

值含 NUL（YAML 的 `"a\0b"`）時，Node 的 `lstat` 會丟出參數錯誤，那不是系統的回答，不可印成 AF8。請維持今天的「找不到檔案」；`insideSrc` 已有同樣的顧慮（`challenge-validate.ts` 的 NUL 註解）。建議 R1 加一例。
