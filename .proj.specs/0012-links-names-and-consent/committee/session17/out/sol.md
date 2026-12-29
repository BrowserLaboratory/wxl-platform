| 項目 | 票 | 理由 | 證據（推論已標明）／建議字樣 |
|---|---|---|---|
| HK3 | 要改 | 比較失敗時，舊版可能仍原封不動地在工作目錄；「was not put back」容易讓老師以為它已不在。與 HK6 同印時，兩句指的是不同副本，沒有矛盾。 | `traceability.md:245,522`；`prototype-T-0095-hook.patch:175–205`（推論）。把後半改為 `; the hook could not confirm that the pre-commit version of _redirects is in place. Its copy is kept at <file>.` |
| HK6 | 通過 | 三種 `<what>` 分別表示位元組不同、新檔出現、無法比較；另存成功且 `git add` 未成功才印。與 HK3、HK5 同印時仍是在說另存的那份。 | `traceability.md:246`；`prototype-T-0095-hook.patch:281–286,336–350`。 |
| HK7 | 要改 | 三種 `<what>` 可成立，但「stopped before writing」沒限定產生檔；它印出後，善後仍可能寫回舊版。 | `traceability.md:247`；`prototype-T-0095-hook.patch:191–205,340–342`（推論）。改為 `so it stopped before writing the generated _redirects.` |
| HK8 | 要改 | `git stash list` 失敗不等於 id 不存在；查到名稱後若 stash 清單變動，照舊名稱 `drop` 可能刪錯 entry。它排除了 `_redirects`，所以與 HK3 同印不矛盾。 | `traceability.md:248`；`prototype-T-0095-hook.patch:118–129`；`decision-16.md:18,20`（刪錯風險為推論）。結尾改為：`If git stash list fails or <id> is absent, keep the id and do not drop anything. Otherwise, verify that the selected name still points to <id>; run git stash drop <name> only while no other stash operation is changing the list.` |
| HK9 | 要改 | 「so it did not put them back」未區分全部、部分或仍在原處；無副本的結尾也不能僅憑清單為空，就斷言當時沒有一般檔案。兩種結尾都須保留「副本不完整」的意思。 | `traceability.md:249`；`prototype-T-0095-hook.patch:220–227,251–257`（推論）。主句改為 `could not identify its entry or verify that all your changes remain in the working tree; the index may also have changed.` 有副本時改為 `Regular-file copies made before the push are at <folder>; this is not a complete backup and contains no copies of links or deletions.`；無副本時改為 `The hook saved no regular-file copies; this does not establish what the stash may contain.` 保留先查 `git stash list`、再查 `git fsck --no-reflogs` 的指示。 |
| 條件 4 | 要改 | `rest_dirty` 只問「目前有沒有任何變更」；有變更時再比對副本的**位元組**。原本只有刪除、連結或權限變更，push 後若別的程式新增另一項變更，就可能漏報；權限也不受 `cmp` 比對。反過來，別的程式把原內容 stage、使工作目錄等於 index 時，可能誤報 HK9。 | `scripts/pre-commit.sh:212–222,525–537`；`prototype-T-0095-hook.patch:218–227`（上述狀態為推論）；量測僅列既有案例，`measure-T-0095.md:104–117`。找不到 entry 時，須逐路徑核對 push 前後的存在、型別、連結目標、權限、內容及 index；無法證明未取走任何變更就停下，使用 HK9 的中性字樣。 |
| Node 不能啟動 | 要改 | 在 `LC_ALL=C` 下，Bash 3.2／5 的 `%q` 會將空白寫成 shell 跳脫形式，控制字元用 `$'…'` 形式，非 ASCII 位元組以 ASCII 跳脫表示；這是依 `%q` 語義的判斷，**不是兩版本的本輪實測**。輸出是可供 Bash 解讀的單一參數，與 plain form 不同，訊息應說明。現有量測未跑 Bash 5。 | `decision-3.md:12`；`traceability.md:91`；`prototype-T-0095-hook.patch:165–170`；`measure-T-0095.md:115–117`。只在 fallback 的 `<file>`／`<folder>` 後加 ` (bash-escaped path; use it as one shell argument)`，並補兩版本的字元案例。 |

第 4 項：`test-plan-T-0095.md:52` 要求既列案例全文比對；仍缺以下狀態：

- B8 缺 HK7 的「原本沒有、執行期間出現、另存失敗」，以及善後**最後一次**比較失敗時的 HK3；目前比較失敗案例著重寫入前（`:62–63`）。
- B8–B9 未明列 HK6 與 HK5、HK9 與 HK3 同時印出的全文案例（`:63–64`）。
- B9 缺「只有刪除／連結／權限變更，加上同時出現的其他工作目錄變更」及「index 被改到與原工作目錄相同」的條件 4 案例（`:64`）。
- B10 把特殊字元的 plain form 與 Node 啟動失敗分開列；須交叉測空白、控制字元、非 ASCII，並分別核對 Bash 3.2、5 的完整 fallback 訊息（`:65`）。

修正 HK3、HK7～HK9、條件 4、Node fallback 說明及上述案例後可以定案。