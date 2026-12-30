# T-0101 第 6、7 階段留下要決定的事

> **已由委員會第二十四次會議決定**（[`committee/session24/decision-24.md`](../committee/session24/decision-24.md)）：兩題都選 A。Q9 的句子以決議的定稿為準，不是下面的草稿。

日期：2026-12-30。出處：[`code-review-T-0101.md`](code-review-T-0101.md) 的 Spec 1、[`security-T-0101.md`](security-T-0101.md) 的 C2。兩件都還沒有動。

## T0101-Q9：`wxl-create` 遇到結束碼 1 時，會叫使用者換名稱

- **事實**：兩份 `wxl-create`（內容相同）說結束碼 1「otherwise」時問使用者 `change` 或 `cancel`，並替訊息指名的參數換一個新值。`create:challenge` 現在也會因為路徑被連結擋住而以 1 結束，訊息不指名任何參數。範本或 `platform/public` 是連結時，換名稱修不好；新題目的 `runtime.wasm` 是連結時，換名稱只是繞過去。照做最壞的結果是多問一次，不會寫到外面。
- **A**：在「otherwise」那一條之前加一條，兩份同時改：
  `**Exit status 1**, and the message ends with "Nothing was written." after a line that names a path as a symbolic link, not a folder, not a regular file, or not checked: show the message as it is and stop. Do not ask for another name, and do not move or remove what is there yourself. Once the user has dealt with it, run the same command again.`
  代價：改變 agent 的行為；要不要照 V25 的做法跑 agent 驗證，也要一起決定。
- **B**：不改，列候選。
- **建議 A，不另跑 agent 驗證**：這一條和既有的 `git could not say` 同一個形狀。但它是新的 agent 指示，不是只改說明，所以沒有自行加。

## T0101-Q10：`wasm-pack` 的輸出資料夾是連結時，keygen 仍叫人跑 `pnpm wasm:build`

- **事實**（讀碼，兩位審查者都確認）：條件 1 擋下的是 `.vitepress/wasm` 這一層。再下一層的 `virtual-fs`、`asgi-bridge` 是指到外面空資料夾的連結時，keygen 看不到範本，仍印 ``Run `pnpm wasm:build` first.``；照做就由 `wasm-pack` 寫到外面（`virtual-fs` 是連結時會寫出去，第 5 階段已實測）。`pnpm build` 本來就會先走這條路，TB1 已寫明不保護。
- **A**：keygen 印那句建議之前，也用同一個函式看這兩個資料夾，不合就印 WP1 或 WP3、結束碼 1。約五行，加一列案例；N52 的路徑清單要加這兩個。只在 keygen 要給建議時看，範本在時不看。
- **B**：不改，接受為已知限制；N52 的「so that it does not advise `pnpm wasm:build` through a link」改準成只指 `.vitepress/wasm`。
- **建議 A**：這句建議是 keygen 自己說的，和條件 1 是同一個理由，字樣也不用新增。
