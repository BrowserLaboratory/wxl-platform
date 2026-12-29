| 項目 | 票 | 一句理由 | 不同意時的最小替換 |
|---|---|---|---|
| G1 | 同意 | 字樣如實涵蓋絕對路徑與 `C:foo` 這類磁碟代號開頭的寫法。 | — |
| G2 | 同意 | 以化簡後的路徑片段判斷，不會誤拒 `..foo.py`。 | — |
| G3 | 同意 | 空值、化簡為 `.` 與結尾為 `/` 都能只靠字串判定。 | — |
| G4 | 同意 | 字樣同時說明資料夾分隔寫法與檔名本身含反斜線的處置。 | — |
| G5 | 同意 | 指出路上第一個連結，能讓作者找到要處理的位置。 | — |
| G6 | 同意 | 指到資料夾時，訊息不會誤導作者把資料夾換掉。 | — |
| G7 | 同意 | 唯一候選及走到一般檔案的條件，讓大小寫提示有確定依據。 | — |
| G8 | 同意 | 錯誤碼與失敗層級有用，也不預設原因是權限。 | — |
| G9 | 同意 | 句子對一般檔案以外的物件及連到此類物件的連結都成立。 | — |
| G10 | 同意 | 保留系統錯誤碼，不猜測失敗原因。 | — |
| G11 | 不同意 | reader 不補預設值（`.vitepress/challenge/declaration.ts:63-93`）；`app` 在宣告驗證必填（`.vitepress/challenge/config.ts:65-76`、`scripts/challenge-validate.ts:350-355`），但 keygen 預設為 `app.py`（`scripts/challenge-keygen.ts:634`）；`flag` 可省略，驗證與 keygen 都預設為 `flag.txt`（`.vitepress/challenge/config.ts:96-98`、`scripts/challenge-validate.ts:383`、`scripts/challenge-keygen.ts:660`），所以原句把預設值說成 YAML 留下的值不準確。 | 僅在入口已採用預設值時，把開頭換成 `<k>, which defaults to <"v"> when omitted from challenge.yaml,`。 |
| G12 | 不同意 | 若先把宣告寫法判為「不在」並終局，分大小寫系統上的大小寫差異及 NFC／NFD 差異都無法走到 G7 或接受判斷。 | 逐層比對磁碟列名，依序選完全同名、唯一的 NFC 同名、唯一符合 G7 的大小寫候選；沒有唯一候選才終局報「找不到檔案」，走到一般檔案後才判 AF7。 |