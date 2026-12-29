# T-0094：TQ12，git 2.56 對壞掉的 `.git` 檔案換了一句話

日期：2026-12-29。由 PR 的 CI 發現：macOS、Linux、Windows 三個 runner 都是 git 2.56.1，本機是 2.54.0。

- **事實**：根目錄的 `.git` 是檔案、指到不存在的位置時，2.54 說 `fatal: not a git repository: (null)`，2.56 說 `fatal: gitfile does not point to a valid repository: <path>`，結束碼都是 128。f 列只列了前一句與 `invalid gitfile format`，所以在 2.56 上會照印 git 的原文，不是修復句，和 N22、N43 的要求不符。
- 其他列在 2.56 上的測試都通過，也就是 b、c、d、e 與不信任擁有者的說法沒有變。
- **選項**：A. f 列加上第三句（已經這樣做，因為 N22、N43 的期望結果沒有變，只是認法多一種）。B. 不看文字：根目錄的 `.git` 是檔案、結束碼 128 時一律說修復句。代價：沒有權限讀的檔案與 FIFO 會失去 git 較具體的原文，推翻第九次會議 TQ4 的決議；不信任的擁有者也會被說錯。C. 不加，照印原文，改 N22、N43。
- **建議 A**。限制：git 之後再改說法時，會照印 git 的原文，不會說成通過。
