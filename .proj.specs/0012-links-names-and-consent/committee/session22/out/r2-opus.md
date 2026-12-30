# 委員 opus：第二十二次會議第二輪

只讀碼，沒有執行專案程式。TR 指 `.proj.specs/0012-links-names-and-consent/traceability.md`。

| 項 | 票 | 理由 | 最小替換 |
|---|---|---|---|
| H1 | 同意 | 和 AF5、HK1 的 `Put the file or folder itself there` 一致（TR:227、264）；沒有叫人刪東西，不必先提醒保留 | — |
| H2 | 同意 | `the link itself, not what it points to` 不會指到老師的檔案；三個路徑在程式裡都只由 keygen 產生 | — |
| H3 | 同意 | `needs a folder there` 在 `[skip]` 時也成立；先搬走再放資料夾，不會丟掉老師的東西 | — |
| H4 | 同意 | 說的是路徑的用途，`[skip]` 與沒有 `wasm-opt` 時都不失真。前提是 H9：來源檔不可走到這一句 | — |
| H5 | 同意 | 和 AF8、IR2 同一個寫法（TR:230、232）；`did not write there` 只替這個指令、這個路徑作保 | — |
| H6 | 同意 | 不說「找不到」，對確實存在的 `../../../out/chal` 不說假話；`nothing before or after it` 也說明了結尾的 `/` | — |
| H7 | **不同意**（只改 `create:challenge` 的用字） | 適用條件、位置與 keygen 不印都同意。但 `create:challenge` 同樣在寫入前拒絕的 GI1、GI2 已定稿為 `Nothing was written.`（TR:212、213），同一個指令不該有兩種說法。我第一輪寫 `Nothing was changed.` 時漏看這兩句，sol 是對的 | `create:challenge` 印 `Nothing was written.`；`challenge:retype` 印 `Nothing was changed.` |
| H8 | **不同意**（只改 `create:challenge`） | 定稿寫它「沒有前綴」，和既有輸出不符：它的錯誤以 `Error: ` 開頭（`create-challenge.ts` 的 W2、TR:212、213），`T-0101-questions.md:79` 也寫「既有的 `Error: `」，第一輪 astra、sol、neon 都投通過。keygen 與 `retype` 的部分同意；範本不加 `[keygen] `，因為旁邊的 `Template WASM not found` 也沒有前綴 | `create:challenge` 的每一句理由前加既有的 `Error: `；H7 的結尾句不加 |
| H9 | 同意 | 避免叫老師搬走自己的題目檔；IR1 對 FIFO 與資料夾都是真話。順序是先看連結（H1），再看 IR1 | — |

H7、H8 的不同意都只針對 `create:challenge` 那一半；若多數維持 H7 原文，那一句仍是真話，我可以接受。H8 請主席確認是不是筆誤：照原文實作會改掉既有的 `Error: ` 慣例。
