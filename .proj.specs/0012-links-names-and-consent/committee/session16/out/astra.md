**TQ9：A。** 檔案已還原、產生結果已 stage，僅留下多餘的 stash entry；印 HK8 即可，無須阻擋內容正確的 commit（`review/T-0095-questions-2.md:8–10`，採用檔內實測紀錄）。

**TQ10：A。** 讓已開始的 `finish` 做完；現行 `on_signal` 直接 `exit` 確有中斷善後的窗口，材料亦記載修正後結果正確（`scripts/pre-commit.sh:369–374,429–435`；`review/T-0095-questions-2.md:14–16`）。

落實檢查有以下問題；其餘條件未發現遺漏：

- **條件 1、11｜B7、B8：比較失敗不等於確定改過。** `cmp` 出錯仍應保留備份，但 HK3、HK6、HK7 不能一律宣稱 `was changed`。須補「位元組其實相同、比較卻失敗」的案例與中性字樣（`traceability.md:245–247`；test plan:61–62；原型 patch:181–185,296–301；讀碼推論）。
- **條件 1、3、11｜B9：HK8 的還原範圍說得太滿。** 原型先印 HK8，之後才放回 `_redirects`，後者仍可能失敗並印 HK3；應把「已還原」限定為 stash 涵蓋的變更，補 HK8 與 HK3 同時出現的案例（`traceability.md:248`；原型 patch:243–252；讀碼推論）。
- **條件 3、11｜B9、B10：HK9 的備份範圍須說清楚。** 原始備份只複製一般檔案，不包含連結，不能讓讀者以為全部未 stage 變更都有檔案備份；B9 補含連結的案例，B10 補 HK9 的路徑與 Node 失敗文字檢查（`scripts/pre-commit.sh:525–535`；`traceability.md:249`；test plan:63–64）。
- **條件 3｜共用 `refs/stash` 列、B6：例外清單漏列 index 不見。** 共用列只允許 B6「放不回去」與 B9 留 entry，但 B6 另列的「index 不見」也必須保留並告知（test plan:20,60；第十五次決議:29）。
- **條件 3、9｜B6、B9：缺少補回權限本身失敗的案例。** 原型在內容相同、mode 不同時忽略 `cp -p` 失敗並回報成功；須補失敗時的結束碼、訊息與備份處置斷言（原型 patch:181–183；test plan:60,63；讀碼推論）。

test plan 第 2 版補齊上述五項，並寫定 TQ9、TQ10 均採 A 後可以定案。