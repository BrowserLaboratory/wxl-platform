# 主席（Claude Fable 5.2）：第二十二次會議的票

寫於讀到其他委員的回覆之前（2026-12-30）。主席讀了作者的回報與 TB1，沒有讀量測全文、test plan 與程式。

| 項 | 票 | 理由 |
|---|---|---|
| Q1 `wasm-pack` 先寫出去 | 改窄 N52；**不**併入新票，列候選 | 見 Q2 |
| Q2 VitePress 的公開與刪除 | **列候選，不排進 epic 0012**；請委員用威脅模型判斷 | `.vitepress/dist`、`.vitepress/wasm`、`platform/public` 這幾層不在任何一道題目的資料夾裡，只有能改整個 repository 的人（一個 PR）放得進連結；而那樣的 PR 本來就能改 `package.json` 的 script、`.vitepress/config`、建置腳本，建置時直接執行任意程式。擋連結擋不住它。TB1 保護的是「放得進檔案的人」，但主席認為真正有意義的邊界是「老師複製別人的題目資料夾進來」與「工具自己不要被連結騙去寫」；建置工具鏈（wasm-pack、VitePress）對整個 repository 的信任是另一個題目。這個 epic 已經從六張票長到九張，再開第十張之前要先確認它在邊界內 |
| Q3 `create:challenge` 什麼時候拒絕 | 寫檔案之前 | ADR-0011；改 0011 L13 的一例要進覆寫表 |
| Q4 `retype --backend` 看 keygen 的路徑 | 要 | 它會呼叫 keygen 就承接同一組寫入點 |
| Q5 FIFO、資料夾等狀態 | 都拒絕 | 會卡住或寫壞；但 N52 擴寫的每一種狀態都要有案例 |
| Q6 什麼時候看 | 每次都看，含 `[skip]` | 和 T-0099「判斷在 skip 之前」一致 |
| Q7 `retype` 的結束碼與 `../` 的名稱 | 請委員判斷 | 主席沒讀到既有的結束碼慣例 |
| Q8 Windows job | 加只測函式的檔案 | 和 T-0099 相同的做法 |
| 字樣 | 請委員逐句看 | WP3、WP5 的「that file is made by the range's own tools」在產物位置上成立，但 `.vitepress/wasm/template.wasm` 若是老師自己放的就不一定；WP6 沒有寫「沒有寫入」；「this command does not write through it」在只讀不寫的路徑上要確認不會被印出 |
