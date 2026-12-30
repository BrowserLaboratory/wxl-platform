# T-0100：逐項 mutation

日期：2026-12-30，`eab6fc3`（最後兩項修好案例後在 `c053be4` 重跑），macOS、git 2.54.0、bash 3.2.57。重跑：`python3 mutate-T-0100.py <checkout> <暫存資料夾> [名稱的一部分]`。先確認沒改時同一組案例全綠，再在各自的拋棄式複本裡換掉一段程式。「紅的／跑的」是那一組案例的數目。

46 項全部變紅。沒改時 203 個案例全綠。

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
| 不比對備份 | 2／5 | A4: only line ends were changed, which git does not see；A4: the same in the second of two copies, the first being as it was |
| 比對備份時跟著連結 | 1／5 | A4: a link to the same bytes stands where the push took an untracked f |
| 備份清單開不了不看 | 1／5 | A4: the list of the copies is gone: not comparable, and the copies are |
| 用清單判斷有沒有備份 | 1／5 | A4: the list of the copies is gone: not comparable, and the copies are |
| 結束碼蓋掉較早的 | 6／8 | A7: the push took the changes and then failed: its exit status；A7: SIGINT during the push, refs/stash unreadable: the signal’s status；… |
| 第一份紀錄的結束碼變成 1 | 1／8 | A10: the first record cannot be made (`git -c core.safecrlf=false diff |
| 先登記 push 再寫紀錄 | 5／8 | A10: the first record cannot be made (`git -c core.safecrlf=false diff；A10: the first record cannot be made (`git ls-files -z --others --excl；… |
| 一開始就設成被收走 | 1／4 | A11: SIGINT while it compares, the push having taken nothing: 130, no  |
| 善後重新判斷 | 1／4 | A11: judged once: the push took nothing, and while validation runs and |
| 善後之後才出現的也認領 | 1／1 | B1: the same, with a signal before the hook looked for its entry |
| 認領不看上一代的數目 | 2／12 | B1, B2: what stands on top after the push has one parent only, being H；B1, B2: what stands on top after the push has one parent only, being H |
| 認領不看第一個上一代 | 2／12 | B1, B2: what stands on top after the push has HEAD as the second paren；B1, B2: what stands on top after the push has HEAD as the second paren |
| 認領不看主旨 | 6／12 | B1, B2: what stands on top after the push has the hook’s words in the ；B1, B2: what stands on top after the push has the hook’s words in the ；… |
| 認領不看識別碼 | 8／19 | B1, B2: what stands on top after the push has the subject without this；B1, B2: what stands on top after the push has the subject without this；… |
| 主旨跨行比對 | 2／12 | B1, B2: what stands on top after the push has the hook’s words in the ；B1, B2: what stands on top after the push has the hook’s words in the  |
| 認領不和之前的比 | 1／23 | B2: an earlier entry with this very mark, on this HEAD, was there befo |
| 任何改動都觸發 | 3／11 | E2: a file added right under platform/ starts no Node and changes no _；E5: a commit that has nothing to do with challenges: three git calls, ；… |
| 只要名稱含那幾個數字就算連結 | 1／3 | E5: a file whose name holds the digits of a link’s mode starts no Node |
| 不看是不是連結 | 3／8 | E2: a regular file there, the disk having a real folder with a file gi；E2: a submodule there, and an unstaged declaration that cannot be used；… |
| 不看由檔案變成連結的 | 1／8 | E1: a file in HEAD that becomes a link, and a link moved there from el |
| 連結的搬移當成改名 | 1／8 | E1: a file in HEAD that becomes a link, and a link moved there from el |
| 只比對第一份備份 | 1／5 | A4: the same in the second of two copies, the first being as it was |
| 善後認領時不看上一代的數目 | 1／12 | B1, B2: what stands on top after the push has one parent only, being H |
| 備份不保留權限 | 1／5 | A6: only a mode: the copy has it |
| 連結的判斷移到預篩之前 | 2／3 | E5: a commit that has nothing to do with challenges: three git calls, ；E5: a challenge changes: not asked for a link above it; one record whe |
| 找到 entry 也做第二份 | 1／3 | E5: a challenge changes: not asked for a link above it; one record whe |
| 預篩命中時不看連結 | 9／10 | E1: only a new link at a locale’s challenges is staged: PL-E07, nothin；E1: platform/zh-TW to a folder outside, which stays as it is；… |
| stash 之前不先問產生器 | 1／8 | E1: the disk has a real folder there, with a file git ignores: refused |
| 產生器不看連結 | 11／11 | E1: only a new link at a locale’s challenges is staged: PL-E07, nothin；E1: platform/zh-TW to a folder outside, which stays as it is；… |
| 產生器看所有連結 | 2／22 | E1: a file in HEAD that becomes a link, and a link moved there from el；E2: a link where no listed locale is |
| 看工作目錄而不是 index | 2／8 | E1: the disk has a real folder there, with a file git ignores: refused；E1: core.symlinks false: the index says it is a link, whatever the dis |

- **撤回**：「認領時不和 push 之前的 id 比」我原本說是等價的。識別碼只有六個字元，可能重複；第二十五次決議後以固定的 `mktemp` 補了案例，現在會變紅。
- 第二十五次決議指名的四項（`AT` 改成 `A`、拿掉 `--no-renames`、只比第一份備份、善後漏驗上一代的數目），先在 `d804d47` 的測試上確認**都存活**，再補案例。
- 「搬移當成改名」「備份不保留權限」兩項，新案例第一次仍抓不到（造法不準），改準後變紅。
- 沒有對應案例能在 Linux 變紅的：「看 index 的迴圈失敗不看」只有 macOS 的 bash 3.2 造得出來。
