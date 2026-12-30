# T-0100：逐項 mutation

日期：2026-12-30，`89daebe`，macOS、git 2.54.0、bash 3.2.57。重跑：`python3 mutate-T-0100.py <checkout> <暫存資料夾> [名稱的一部分]`。先確認沒改時同一組案例全綠，再在各自的拋棄式複本裡換掉一段程式。「紅的／跑的」是那一組案例的數目。

40 項：39 項變紅，1 項等價。沒改時 161 個案例全綠。

| mutation | 紅的／跑的 | 變紅的案例（最多列兩個） |
|---|---|---|
| 放回位元組的 cp 失敗不看 | 1／1 | C1: a file’s own bytes cannot be put back: W9, the entry stays |
| copied 開不了不看 | 1／2 | C2: the list `copied` is gone by the time the files are put back: W9,  |
| deleted 開不了不看 | 1／2 | C2: the list `deleted` is gone by the time the files are put back: W9, |
| 看 index 的迴圈失敗不看 | 1／1 | C3: what the index holds at platform/ cannot be handed to the look: st |
| 改權限時跟著連結 | 1／1 | C4: _redirects becomes a link just before its permissions are set back |
| 善後不忽略訊號 | 1／1 | C5: SIGINT to a child of the way out: the files are put back all the s |
| 備份的迴圈接 `\|\| exit 1` | 1／1 | C6: a copy cannot be made: no push, and the file is as it was |
| 解碼不會失敗 | 2／9 | a path that is not UTF-8 (one): fails and prints none；a path that is not UTF-8 (after a good one): fails and prints none |
| 吃掉 BOM | 1／9 | a byte order mark at the start |
| 紀錄不含差異 | 6／18 | A2: what was taken shows though something else stays: a deletion besid；A2: what was taken shows though something else stays: a deletion besid；… |
| 紀錄不含未追蹤清單 | 1／4 | A3: the same, and no copy shows it either: an untracked link |
| 紀錄不含 index | 1／4 | A3: only the index’s entries differ |
| 只看還有沒有變更留著 | 4／4 | A2: what was taken shows though something else stays: a deletion besid；A2: what was taken shows though something else stays: a deletion besid；… |
| 比 index 檔案的位元組 | 1／3 | A5: the push took nothing, though git wrote its index anew: the hook g |
| 沒有 entry 就停下 | 3／3 | A5: the push took nothing: the hook goes on；A5: the push took nothing, though git wrote its index anew: the hook g；… |
| 不比對備份 | 1／4 | A4: only line ends were changed, which git does not see |
| 比對備份時跟著連結 | 1／4 | A4: a link to the same bytes stands where the push took an untracked f |
| 備份清單開不了不看 | 1／4 | A4: the list of the copies is gone: not comparable, and the copies are |
| 用清單判斷有沒有備份 | 1／4 | A4: the list of the copies is gone: not comparable, and the copies are |
| 結束碼蓋掉較早的 | 6／8 | A7: the push took the changes and then failed: its exit status；A7: SIGINT during the push, refs/stash unreadable: the signal’s status；… |
| 第一份紀錄的結束碼變成 1 | 1／8 | A10: the first record cannot be made (`git -c core.safecrlf=false diff |
| 先登記 push 再寫紀錄 | 5／8 | A10: the first record cannot be made (`git -c core.safecrlf=false diff；A10: the first record cannot be made (`git ls-files -z --others --excl；… |
| 一開始就設成被收走 | 1／4 | A11: SIGINT while it compares, the push having taken nothing: 130, no  |
| 善後重新判斷 | 1／4 | A11: judged once: the push took nothing, and while validation runs and |
| 善後之後才出現的也認領 | 1／1 | B1: the same, with a signal before the hook looked for its entry |
| 認領不看上一代的數目 | 1／6 | B1, B2: what stands on top after the push has one parent only, being H |
| 認領不看第一個上一代 | 1／6 | B1, B2: what stands on top after the push has HEAD as the second paren |
| 認領不看主旨 | 3／6 | B1, B2: what stands on top after the push has the hook’s words in the ；B1, B2: what stands on top after the push has the subject without this；… |
| 認領不看識別碼 | 6／12 | B1, B2: what stands on top after the push has the subject without this；B1, B2: what stands on top after the push has the subject with another；… |
| 主旨跨行比對 | 1／6 | B1, B2: what stands on top after the push has the hook’s words in the  |
| 任何改動都觸發 | 3／9 | E2: a file added right under platform/ starts no Node and changes no _；E5: a commit that has nothing to do with challenges: three git calls, ；… |
| 連結的 mode 不看欄位 | 1／3 | E5: a file whose name holds the digits of a link’s mode starts no Node |
| 連結的判斷移到預篩之前 | 2／3 | E5: a commit that has nothing to do with challenges: three git calls, ；E5: a challenge changes: not asked for a link above it; one record whe |
| 找到 entry 也做第二份 | 1／3 | E5: a challenge changes: not asked for a link above it; one record whe |
| 預篩命中時不看連結 | 8／9 | E1: only a new link at a locale’s challenges is staged: PL-E07, nothin；E1: platform/zh-TW to a folder outside, which stays as it is；… |
| stash 之前不先問產生器 | 1／7 | E1: the disk has a real folder there, with a file git ignores: refused |
| 產生器不看連結 | 10／10 | E1: only a new link at a locale’s challenges is staged: PL-E07, nothin；E1: platform/zh-TW to a folder outside, which stays as it is；… |
| 產生器看所有連結 | 1／19 | E2: a link where no listed locale is |
| 看工作目錄而不是 index | 2／7 | E1: the disk has a real folder there, with a file git ignores: refused；E1: core.symlinks false: the index says it is a link, whatever the dis |

- **「認領時不和 push 之前的 id 比」存活，是等價的**：push 之前的 entry 不可能帶著這次執行才產生的識別碼，所以拿掉這一項結果不變。決議列了四項，程式照留；它也省下 push 什麼都沒收時讀一次 commit。
- 第一輪另有兩項存活（「紀錄不含未追蹤清單」「產生器看所有連結」），各補一個案例後變紅。審查之後加了兩項（看新 mode 的欄位、stash 之前先問產生器），整份重跑，上表是最後一次的結果。
- 沒有對應案例能在 Linux 變紅的：「看 index 的迴圈失敗不看」只有 macOS 的 bash 3.2 造得出來。
