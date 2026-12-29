# 委員 opus：第十七次會議

「實測」是我把第三版原型套在拋棄式副本上跑的：真的 git、bash 3.2.57、macOS，`node` 是假的（只回固定輸出），push 之後把 `refs/stash` 寫成亂碼。bash 5.2.37 在離線的 Linux 容器裡只測了 `printf %q`。「讀碼」與「推論」另外標明。行號：T＝`traceability.md`，H＝套上原型後的 `scripts/pre-commit.sh`。

| 項 | 票 | 理由與證據 | 建議 |
|---|---|---|---|
| **HK3** | **要改（一個狀態）** | `could not be given its permissions back` 的定義就是「位元組已是舊版、只有權限不是」（T245；H441–445），後半句卻固定說 `the version … was not put back`，內容其實在原位。其他狀態都成立：`was changed` 只在 `cmp` 回 1 時用，`could not be compared` 只在大於 1 時用（H421–425，讀碼）。指示安全 | 只有這個狀態換整句：`[pre-commit] ✗ platform/public/_redirects has the bytes it had before this commit, but could not be given its permissions back; a copy that has them is kept at <file>.` |
| **HK6** | 通過 | 三個 `<what>` 都來自寫入前那一次比較（H740–747），而且只在真的開始寫之後才印（H540）。與 HK3、HK5 同時出現時不矛盾（讀碼） | 不擋定案：HK6 單獨出現時，沒說工作目錄現在是舊版或已移除，README 補一句即可 |
| **HK7** | 通過 | 印的時候 `WROTE` 還是 false，`stopped before writing` 成立（H742–751，讀碼） | 不擋定案：T247 的「HK3 follows, where there was an old version」說得太滿。善後會重比一次，那次若比出相同就沒有 HK3（H440–442）。改成「HK3 follows as D11 says」 |
| **HK8** | 通過 | 只在還原成功之後才印（H511–535）。`stash@{n}` 的找法可用，設了 `log.date=iso` 或 `relative` 時 `%gd` 仍是編號（實測）。「不在清單裡就不必做什麼」在 reflog 壞掉時也安全：entry 還在，但老師不需要它 | — |
| **HK9** | **要改（四處）** | 1. **照著做找不出是哪一個。** `git fsck --no-reflogs` 會列出每一個丟掉過的 stash，而 hook 每次成功都丟一個，主旨全都相同。實測：三個別的 stash（一個已丟掉）、兩個丟掉的 hook entry、一個這次的，共六個全部列出，沒有主旨也沒有日期。老師可能套用到舊的。<br>2. **`calls dangling` 只在英文介面成立。** 這台機器印的是「懸空 commit」（實測）。<br>3. **`could not find the entry` 暗示有 entry。** push 什麼都沒收、別的程式同時改了其中一個檔案時也會印 HK9，那時 `fsck` 是 0 筆，變更也都在（實測）。<br>4. **`there was no regular file among them` 對刪除不成立。** 只刪了一個一般檔案時就印這一句（實測） | 見下方全文 |
| **條件 4 的做法** | **要改（擋定案）** | 方向對：不看 git 的回答，改看工作目錄。但 `taken`（H465–472）只問「還有沒有任何變更」加上「備份的位元組是否相同」。只要有一個變更**留得下來**，被收走的刪除、權限、連結就看不出來：**hook 回傳 0、沒有任何訊息、暫存資料夾已刪、變更不見**。這正是條件 4 要堵的路。逐項見下表 | push 前後各記一份 `git diff --no-ext-diff --no-textconv --binary` 加上未追蹤清單，**兩份不同就算被收走**，再加現有的 `cmp`。它包含刪除、權限、連結目標。實測：下表前兩個漏判都變成 HK9、結束碼 1；push 什麼都沒收、一切正常兩種仍回傳 0。D11 與 HK9 的條件改寫成「與 push 之前不同」 |
| **Node 不能啟動** | 通過 | 空白是 `a\ b`；控制字元、中文、U+202E、C1 都是 `$'…'` 加八進位或 `\E`、`\n`，輸出全是 ASCII。bash 3.2（`LC_ALL` 為 C、en_US、zh_TW）與 5.2（C、C.UTF-8）輸出相同，交回 bash、zsh 都還原成原路徑（實測）。取代只印資料夾名稱的作法比較好：光有名稱，不知道 `TMPDIR` 就找不到 | 訊息不必加說明，一般路徑兩種寫法相同。README 補一句：`$'…'` 要**整段連引號**貼進 bash 或 zsh；Debian 的 `sh` 不認得（實測）。T91 註明取代 `session3/decision-3.md:12` 的固定文字 |

**條件 4 逐項（`refs/stash` 都已寫成亂碼）**

| 變更 | 現在的判斷 |
|---|---|
| 只有刪除；只有權限 | 正確，印 HK9（實測） |
| 刪除 ＋ 一個 git 一直說有改的檔案（blob 是 CRLF，`.gitattributes` 是 `text eol=lf`） | **漏判**，回傳 0，刪除不見（實測，不需要別的程式） |
| 刪除，或權限加連結，＋ `platform/` 底下有未追蹤的巢狀 repository | **漏判**，回傳 0（實測，不需要別的程式） |
| 只有刪除，push 之後別的程式新增一個檔案 | **漏判**，回傳 0（實測） |
| push 沒收，別的程式改了其中一個檔案 | 誤報 HK9 並停下。安全，但字樣要容得下（實測） |
| 工作目錄與 index 相同 | 不進 stash，不會走到這裡（讀碼，H653） |

**HK9 建議全文**

> `[pre-commit] ✗ The hook ran git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too. Before you change anything under platform/, look for an entry whose subject ends with "pre-commit: stash unstaged changes": first in git stash list, then among the commits that git fsck --no-reflogs lists. Earlier runs leave commits with that subject too, so look at the dates with git show -s --format='%ci %s' <id>, and take one only if it is from this commit; git stash apply <id> puts it back. There may be none, if the push took nothing. `

- 有備份：`The hook's copies of the regular files among those changes are in <folder>; nothing else, such as a link or a deletion, is among them.`
- 沒有備份：`The hook has no copies of them: none of them left a regular file to copy.`
- 沒有備份的那一種，原型仍留下暫存資料夾，訊息卻沒提到（實測；H489、H537）。請刪掉，除非 HK3 需要它。

## 第 4 項：test plan 缺的案例

1. **B9／條件 4**：上表的三種漏判都沒有案例。加 mutation「`taken` 只看 `rest_dirty` 與 `cmp`」。
2. **B9／HK9**：缺「只有刪除」與「只有權限」。現在只有「只有連結」（沒有備份的那一種）。
3. **B9／HK9**：斷言「`fsck` 真的列出那個 id」不夠。先讓 hook 成功跑過一次，留下同主旨的舊 commit，再斷言照訊息挑出的是這一次的。
4. **B9／HK9**：缺 push 自己失敗，或 push 期間收到訊號，而 `refs/stash` 又讀不到：結束碼要是原來的，不是 1。也缺 HK9 與 HK3 同時出現。
5. **B8／HK7**：缺 `appeared while the hook ran`（本來沒有、另存失敗），那時只有 HK7，沒有 HK3。
6. **B9／HK3、HK5**：第三次檢查只列了連結與「看不到」，缺 `is not a folder`、`is not a regular file`、`could not be read` 的全文。
7. **B9／HK8**：缺 `git commit -a` 的 `index.lock` 被 push 改過、接著 `drop` 失敗（H521–527）：HK8 加上非 0 的結束碼。
8. **B6**：權限補不回去的案例，全文改成 HK3 的新句子。
9. **B10**：Node 不能啟動的比對，要在 `LC_ALL` 是 UTF-8 時也跑一次。只在 C 底下跑，拿掉 `LC_ALL=C` 也不會變紅（推論；「共用的測試工具」會清掉 `LC_*`）。

**結論：改完條件 4 的比較方式、HK9 的字樣、HK3 權限那一句，並補上第 4 項的 1～5 之後，可以定案。**
