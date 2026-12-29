# 委員 opus：第十九次會議回覆

實測環境：macOS、git 2.54.0、bash 3.2.57，拋棄式 clone 與暫存 repository，做完已刪。

| 項 | 票 | 理由 | 證據 |
|---|---|---|---|
| **K1** | 接受為已知限制 | 失敗訊息指名寫不進去的檔案並叫人重跑；命令列在失敗時不印清單，沒有說錯話。只有直接呼叫 `runForkInit` 的程式會受影響。請在 `traceability.md` 的 Schemas 補一句「寫到一半失敗時也是空的，不表示沒有寫過」 | `scripts/fork-init.ts:2001-2002`、`593-603`；`traceability.md:267` 只寫了拒絕時是空的（讀碼） |
| **K2** | 接受為已知限制 | HK3 權限那一句說的是實話，備份也留著。而且只有「hook 已寫入、位元組又和舊版相同、位元不見了」才會走到 | `scripts/pre-commit.sh:497-507`。實測 `git add` 失敗：4644、1644、4755 的位元都還在，沒有觸發 HK3；內容不同時 `cp -p` 也放回 4644。2644 在這台機器設不上去，沒有測到。S、T 補不回去本身是讀碼 |
| **K3** | 交給 T-0100 | 這時訊息會指向不存在的路徑，是 K1～K4 裡唯一說錯話的。但它要 `TMPDIR` 不是 UTF-8 才發生，備份也還在，不必擋這個 PR。T-0100 本來就要改同一支 hook 並印 `raw` 的路徑。修法很小：`--plain-form` 改用 `TextDecoder` 的 `fatal`，解不開就失敗，自動落到已有的 `printf %q`（推論，沒有實作） | 實測：輸入 `a\xff b`，印出 U+FFFD 且結束碼 0。`scripts/generate-redirects.ts` 的 `plain-form` 分支、`pre-commit.sh:473-474` |
| **K4** | 接受為已知限制，但描述要改 | 要在一次檢查與緊接的 `cmp`／`cp` 之間換上 FIFO，和 TB1 的連結同一類。TB1 補上 FIFO；「只能用 SIGKILL」不準 | 實測（用假 `cmp` 換上 FIFO）：寫入前那一次比較卡住時，對整組送 SIGINT 就以 130 結束，並印 HK3、留備份。只有善後中的比較不理 INT、QUIT、TERM；這時 SIGKILL 只需送給 `cmp`，hook 會自己做完並印「could not be compared」 |

## R1 決議的落實
沒有中、高嚴重度的發現。
- 第十七次的 HK3（三句）、HK6、HK7、HK8 與 Node 不能啟動的加註，用程式比對定稿：固定文字逐字相同（實測）。`scripts/pre-commit.sh` 沒有 HK9、`taken` 的殘留，只剩一處指向 T-0100 的註解（`finish` 開頭）。T-0100 的票檔與 `tickets.md` 都在。
- 第十五次條件 1、2、4、5 在程式與測試裡都有對應；條件 6 我只確認有執行前後的快照，沒有逐案核對清單。
- **低**：條件 3「每一步都要看結束碼」有一處沒做到：`pre-commit.sh:369` 的 `printf >> "$WORK/remove"` 失敗沒有人看。磁碟剛好在這時滿了，老師刪掉的檔案會回來、entry 照樣刪掉、沒有訊息（推論，沒有重現）。加 `|| return 1` 即可，可交給 T-0100。

## R2 程式
沒有中、高嚴重度的發現；沒有找到 TB1 以外會寫到或刪到靶場外的路徑，也沒有找到無故擋下 commit 的路徑。
- **低**：K3 的訊息說錯位置（見上）。

## R3 刪 stash entry
**確認有比對。** `pre-commit.sh:391-405` 先在清單裡找 id，再用 `git rev-parse refs/stash@{n}` 問同一個名稱，不符就不刪、走 HK8。
- 清單取得之後、再確認之前有人 stash：不刪，印 HK8，commit 照樣成立。拿掉再確認那一行，「someone stashes between…」那一例變紅（實測）。
- **低**：再確認之後、`git stash drop` 之前仍有極短的窗口。這時會刪到別人的 entry、留下自己的，而且沒有訊息（推論）。`git stash drop` 不接受 id，這裡消不掉；`8e93f13` 也有同樣的窗口。可以接受，請寫進 hook 標頭或 TB1，不要只留在 security 紀錄的 C12。

## R4 只有作者看過的 commit
讀了 `ba4436f`、`f218dcb` 的程式 diff，以及 `4e05eda` 的檔案清單與部分第 8 階段紀錄（只有文件與腳本）。`ba4436f` 其實已由重審看過；沒有人看過的程式改動只有 `f218dcb` 的三處：`drop_entry`、`restore_entry`、`perform`。**沒有需要退回的。** 未改動的程式跑名稱含 `0012` 的 209 個案例，全部通過（實測）。

## R5 測試守不住的 mutation
下列都只跑了相關案例，不是整個測試檔；「存活」指在那些案例裡沒有變紅。
1. **最危險**：`pre-commit.sh:384` 還原原始位元組的 `cp -p … || return 1` 拿掉 `|| return 1`。133 個案例全過（實測存活）。後果：複製失敗仍算還原成功，entry 被刪、commit 成立，老師的檔案停在 git 轉換過的版本（例如 CRLF 變 LF），沒有訊息（後果是讀碼）。這一行在這張票之前就有。建議補一例：假 `cp` 只對 `raw/` 失敗，斷言 W9 與 entry 留著。
2. `pre-commit.sh:275` 的 `|| exit 1` 拿掉：10 個案例全過（實測存活）。index 清單讀不進來會被當成沒問題，後面的 stash 可能刪掉被忽略的檔案。
3. `restore_mode` 不跟連結的那一行拿掉：28 個案例全過（實測存活）。會對連結指到的靶場外檔案 `chmod`，但要在檢查之後才換上連結。
4. `pre-commit.sh:364` 的 `|| return 1` 改成 `|| :`（32 個案例），以及拿掉 `finish` 開頭的 `trap ''`（32 個案例），也都存活（實測）。

對照組：`cmp` 出錯當成相同、`WROTE` 移到 `cp` 之後、`STAGED` 提早、`SAVED` 只在有舊檔時設定、`git checkout-index` 失敗不看、拿掉再確認 id，六種都變紅（實測）。

**結論：PR #145 可以合併。** 合併前建議只改文字：TB1 補 FIFO 並更正「只能用 SIGKILL」，Schemas 補 K1 那一句。K3、`remove` 清單的結束碼與 R5 第 1 項的案例交給 T-0100，不擋合併。
