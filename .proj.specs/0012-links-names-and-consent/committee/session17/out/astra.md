以下簡稱：T＝[traceability.md](.proj.specs/0012-links-names-and-consent/traceability.md)、P＝[原型 patch](.proj.specs/0012-links-names-and-consent/review/prototype-T-0095-hook.patch)、M＝[量測紀錄](.proj.specs/0012-links-names-and-consent/review/measure-T-0095.md)、B＝[test plan](docs/reviews/test-plan-T-0095.md)、H＝[pre-commit.sh](scripts/pre-commit.sh)。本次只有讀檔；下列反例均為讀碼推論。

| 項目 | 票 | 理由 | 證據 | 建議字樣／修正 |
|---|---|---|---|---|
| **HK3** | **要改** | `<state>` 清單可用，但「比不出來」不能推出舊版沒有放回；內容可能原本就相同。只補權限失敗時，也應明確表達未完成或未確認完整還原。 | T:245；P:175–205；ADR-0011:10–13 | 尾句改為 `the hook could not confirm that _redirects was fully restored; its pre-commit copy is kept at <file>.` 觸發條件同步包含「無法確認」。 |
| **HK6** | **通過** | 三種 `<what>` 分別對應比較不同、原先不存在、比較失敗；不再把未知說成改過。已成功另存且開始寫入才印出；與 HK3 分別指向新、舊副本，沒有矛盾。 | T:246；P:283–285、337–349 | — |
| **HK7** | **要改** | 訊息及三種 `<what>` 通過；但附帶規則「有舊版就接 HK3」不成立：第一次比較失敗、另存失敗，善後比較卻成功且內容相同時，不會印 HK3。 | T:247；P:195–202、338–342 | 附帶規則改成 `HK3 follows only when restoration cannot be completed or verified.` |
| **HK8** | **要改** | 已排除 `_redirects`，與 HK3 不矛盾。但列出名稱後若另一程式新增 stash，`stash@{n}` 可能改指別筆，照做會刪錯；清單讀取失敗也應與成功但未列出分開。 | T:248；P:119–128；B:64 | 補：`If the listing fails, or another process may change the stash list, leave the entry in place.` 限定成功列出且清單未變時才按名稱刪除。 |
| **HK9** | **要改** | 兩種結尾的副本範圍可接受，`may have changed` 也保留了不確定性。但 `ran git stash push` 過強：旗標先設，指令後執行；兩者之間收到訊號，且後續比較失敗，仍可能印 HK9。 | H:559–565；P:220–225、241–257；T:249 | 開頭改為 `During its stash attempt for …, the hook could not find an entry to restore from …`。保留兩種結尾及唯讀搜尋指示。 |
| **條件 4** | **要改** | ① 原本只有刪除／連結／執行權限變更，push 收走後另一程式新增 untracked 檔，`rest_dirty` 仍為真；空副本清單或相同位元組會漏報。② WT 未變、index 改成與 WT 相同，反而可能誤判變更不在。③ 已量到 ref 指向不存在物件時仍回傳 id；原型會把它當自己的 entry，根本不走 `taken()`。 | P:220–226、248–249；H:212–221、525–537、566–571；M:95、101 | 比較 push 前各路徑的存在、型別、連結目標、mode、位元組，另核對 index；不能確認即停止。信任 id 前須確認物件存在且符合 stash 結構。訊息應說「無法確認變更仍在」，不能只認定「已被收走」。 |
| **Node 不能啟動** | **要改** | 絕對路徑方向通過。依 `%q` 語意推論，C locale 下控制與非 ASCII 位元組會跳脫，空白會受引號或反斜線保護；但紀錄沒有 bash 5，不能宣稱兩版均已確認。Bash 引號形式也不同於 plain form，應標示，避免把引號當檔名。 | T:91、584；P:165–169；M:3、115–117；第三次決議:12 | fallback 標成 `Bash-quoted absolute path: <file>`；補 bash 3.2、5 的實測，再取代第三次決議。 |

第 4 項：B:52 已要求每個案例全文比對；缺口主要是**沒有列出的分支**：

- **B5、B9**：HK3 的 `is not a folder`、`is not a regular file`、`could not be read`，未明列第二／三次檢查案例；B1 的 HK1 不能代替。
- **B8**：缺 HK7 `appeared while the hook ran`（原先沒有檔案、另存失敗）；也缺「第一次比較失敗、善後比較成功相同，因此沒有 HK3」。
- **B9**：補條件 4 上述反例，尤其只有刪除、只有權限，以及原變更被收走後另有新變更；補 ref 指向不存在物件。
- **B9**：補 HK8 列清單後 selector 改指別筆的安全處置，以及 HK9 在 push 呼叫前中斷的分支。
- **B10**：明列 bash 3.2／5，各測空白、非 ASCII、控制字元、引號與反斜線；比對訊息全文，另驗證路徑解讀後逐位元組相同。
- M:117 明載 **HK7 比較失敗尚未跑過**；B8 已規劃，不能把「已有計畫」算成「已驗證」。

改完 HK3、HK7 附帶規則、HK8、HK9、條件 4、Node fallback 說明，並補齊上述驗證後可以定案。