# Epic 0012 收尾：漏洞串連分析

日期：2026-12-31。依 `docs/agents/review.md`「Epic close-out: chain analysis」。程式碼以 `main` `ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c` 為準。

問題：九張票留下的低嚴重度缺陷、被駁回的候選與已接受的殘留，能不能串成一條跨越信任邊界的鏈？

## 結論

- **有一條跨越 TB1：CH-1，而且是這個 epic 新增的。** 可能性很低，但後果是執行別人的程式。過濾者與我的判斷相同：使用者 2026-12-28 的兩條裁定都沒有涵蓋它，TB1 的「不保護」也沒有列。
- `docs/agents/review.md` 規定，跨越信任邊界的鏈要在 epic 宣告完成之前開票。**所以在使用者裁定或開票之前，epic 0012 還不能宣告完成。** 我的建議是開票（C-40，併進候選票 2），修法很小。
- 其餘十一條都不跨越：四條沒有攻擊者（CH-6～CH-9），其他由 TB1、TB3、TB5 的「不保護」或裁定涵蓋。

### CH-1：老師照 hook 的指引，套用了別人的 commit

**老師會遇到什麼**：commit 時 hook 說「找不到自己的 stash entry」，請老師到 `git fsck` 的清單裡找回變更。清單裡可能混著一個別人準備好的 commit，主旨寫得一模一樣。套用之後，別人的內容就進到靶場，下一次 `pnpm dev`、`pnpm build` 或 `git commit` 可能執行它。

**前提**：老師抓過別人的 PR（不必合併），分支後來刪掉或被改寫；之後剛好遇到 HK9 這個少見的狀況；老師選錯了那一個。

| 步驟 | 依據 |
|---|---|
| 1. 別人做一個 stash 形狀的 commit，主旨照抄，日期可以設在未來，內容可以只改 `platform/` 底下的說明頁 | 實測 K1、K2 |
| 2. 老師抓過 PR、刪掉分支之後，`git fsck --no-reflogs` 列得出它 | 實測 K1 |
| 3. HK9 只說主旨的結尾，**沒有印出這一次的識別碼**；沒有備份資料夾時，老師完全無從得知 | 實測 K1；`scripts/pre-commit.sh:626-633` |
| 4. 有備份資料夾時，「資料夾名稱結尾就是識別碼」只寫在 README，HK9 沒有說 | 實測 K2；`README.md:164` |
| 5. `git stash apply` 照樣套用，結束碼 0 | 實測 K1（`package.json`）、K2（說明頁） |
| 6. 說明頁的 `{{ }}` 在建置時由 Node 執行 | T-0101 實測（`measure-T-0101.md`），這次沒有重跑 |

**會打斷它的地方**：HK9 本身很少見；README 請老師看日期與內容，不確定就不要套用；老師認得出自己的改動；抓下來的 commit 約兩週後會被 git 清掉（推論）。

**代替老師 commit 的 agent** 也會看到 HK9，沒有 skill 規定它要停下。這一半 0011 的裁定明文不包括。沒有執行過。

**判定**：在條件下成立，跨越 TB1。機制實測成立；被利用的信心，兩位審查者給 0.05 與 0.02。T-0100 的安全審查看過第 3 步（C1，「部分成立，低」），當時的處置是補 README、不改已定稿的 HK9，沒有往後接到第 1、2、6 步。

**修法**：HK9 一律印出這一次的完整主旨與當時的 `HEAD`，hook 本來就知道這兩個值（`scripts/pre-commit.sh:367`、`:922`）；README 補上「第一個 parent 必須是那個 `HEAD`」。HK9 是定稿字樣，要連規格一起改。

**要使用者裁定的**：抓過但沒有合併的 PR，算不算「已有 commit 權」？照 hook 自己的指引套用，算不算「把印出來的內容貼進 shell」？我的建議是都不算，所以要開票。

**使用者的裁定（2026-12-31，master session 轉述，原句「都照建議」）**：要先開票，epic 才能宣告完成；開了就能宣告，不必等它做完。票是 `T-0102`（`.proj.tickets/maintenance/`），2026-12-31 由 PR #160 落地；修好之後仍不保護的，列在 `traceability.md` 的 TB1。

## 其他各條

| 鏈 | 判定 | 跨越嗎 | 這個 epic 新增的嗎 | 去處 |
|---|---|---|---|---|
| CH-2 照 git 的 `safe.directory` 建議做 | 在條件下成立，低 | 不算：TB5 的「不保護」與「貼進 shell」的裁定 | 否，建議是 git 自己的 | — |
| CH-3 問 git 時觸發抓取 | 全是推論，低 | 不算：TB5 | 部分 | 不做 |
| CH-4 `src/` 的連結被打包進公開的模組 | 成立，中。實測 K4：keygen 打包，`challenge:validate` 與 commit 會擋 | 不算：TB1 的「不保護」；能讓 PR 合併的人本來就能做更多 | 否；檢查是這個 epic 加的 | C-18 |
| CH-5 兩個 worktree 同時用 stash | 甲（別人的 entry 被刪）實測成立；乙（另一邊 pop）實測成立，變更還在，另有 HK8；丙沒有實測 | 否：甲在 TB1 已接受，乙、丙是同一個人 | 部分，丙比以前好 | — |
| CH-6 清單檔不見，跳過驗證 | 成立，低（M3） | 否 | 否 | C-06 |
| CH-7 HK9 之後久未處理，備份與 entry 都被清掉 | 在條件下成立，低 | 否 | 是，但以前是當場無聲消失 | — |
| CH-8 `SITE_ORIGIN` 少了 `/<repo>` | 成立（M7） | 否 | 否 | C-01 |
| CH-9 改過名的靶場換主語系 | 成立，低（M1） | 否 | 否 | C-02 |
| CH-10 拿掉連結後模組仍是舊的 | 成立，低（實測 K4） | 不算：TB1 | 否 | 發布說明第一類第 5 項 |
| CH-11 `--json` 沒有轉送標記 | 成立，低 | 不算：TB3 | 是，刻意如此 | — |
| CH-12 agent 經過檢查之後才換上的連結寫入 | 在條件下成立，低 | 不算：TB1 | 部分 | — |

指定要特別看的面都試過了：檢查與寫入之間（CH-12，只剩已接受的競態）、stash 還原（CH-1、CH-5、CH-7）、轉送文字與標記（沒有找到偽造 `isOwnText` 的辦法）、`--json`（CH-11）、skill 的同意（沒有找到繞過的組合）、改過名的靶場（CH-8、CH-9）。名稱含反斜線的題目不成鏈：短連結產生器會擋下 commit（M2）。

## 做法

| 步驟 | 誰 | 產出 |
|---|---|---|
| 找鏈 | 一位 `harness-reviewer` | [`chain-candidates.md`](chain-candidates.md)：12 條候選，23 種試過而不成鏈的組合 |
| 過濾 | 另一位 `harness-reviewer`，逐環打開引用的程式 | [`chain-filter.md`](chain-filter.md)：另加四個變體（N-1～N-4），抽查 12 列斷點 |
| 實測 | 這個 session，在拋棄式副本（macOS，bash 3.2.57） | [`measure-chains.sh`](measure-chains.sh)，輸出在下面 |

兩份原文逐字保存，只換掉本機路徑。候選那一份的行號若指到 `candidate-tickets.md`，是整理之前的版本。輸入是九張票的第 7 階段紀錄與 TB1～TB5；教學用漏洞依 ADR-0005 不算。

## 實測輸出

```text
## K1（CH-1）別人的 stash 形狀 commit，照 HK9 與 README 的步驟
刪掉 PR 分支後，git fsck --no-reflogs 列出它：1
hook 結束碼 1；HK9：1；說沒有備份：1；印出識別碼：0
fsck 列出、主旨相符的 commit：
t｜On main: Fvrg17 pre-commit: stash unstaged changes
 platform/en/challenges.md                      | 11 -----------
 platform/zh-TW/challenge/door-is-open/index.md |  2 ++
 2 files changed, 2 insertions(+), 11 deletions(-)
Mallory｜On main: zzzzzz pre-commit: stash unstaged changes
 package.json | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
套用別人的那一個，結束碼 0；package.json 被改：1
## K2（N-1、N-3）別人的 commit 只改說明頁、日期在未來；hook 有印備份資料夾
hook 結束碼 1；印出備份資料夾：1；HK9 說怎麼用它認主旨：0
2030-01-01 00:00:00 +0000 On main: zzzzzz pre-commit: stash unstaged changes

 platform/en/index.md | 2 ++
 1 file changed, 2 insertions(+)
2026-12-31 13:04:49 +0800 On main: XXU0fV pre-commit: stash unstaged changes

 platform/en/challenges.md                      | 1 +
 platform/zh-TW/challenge/door-is-open/index.md | 2 ++
 2 files changed, 3 insertions(+)
套用別人的那一個，結束碼 0；說明頁多了運算式：1
 M platform/en/index.md
M  platform/zh-TW/challenge/door-is-open/index.md
## K4（CH-4、CH-10）src/ 的連結打包進模組；拿掉連結之後
keygen 結束碼 0；模組大小 88749
  leak.txt         7 B
challenge:validate 結束碼 1
  ✗ git: src/leak.txt is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there
commit 結束碼 1
[skip] door-is-open: already processed (use --force to re-key)
換回一般檔案之後，模組仍是舊的
## K5（CH-5）另一個 worktree 同時用 stash
甲（刪除的那一瞬間）：hook 結束碼 0；輸出提到 stash 的行數 0；清單剩下：
  On main: cEHx7r pre-commit: stash unstaged changes
乙（驗證期間另一邊 pop）：hook 結束碼 0；我的修改還在：1；另一個 worktree 也有：1
[pre-commit] ✓ door-is-open
[pre-commit] The hook could not remove stash entry b3a737afc832c14782a2009705ff07a30162eaa6, which it made for your unstaged changes under platform/ other than platform/public/_redirects. Those are back in the working tree, so you do not need the entry. To remove it, find the name beside that id with git stash list --format='%gd
```

K1、K2 用假的 `git` 讓 hook 看不到自己剛做的 entry，模擬 HK9 的狀況。K5 也用假的 `git` 決定另一個 worktree 動手的時間點，不代表多常發生。

## 沒有涵蓋

- 真的 GitHub 上的 PR；agent 遇到 HK9 會怎麼做；`git gc` 之後的狀態。
- Windows、Linux；bash 5。
- 相依套件的漏洞；`create-wxl` 的 `upgrade` 沒有逐檔看。
