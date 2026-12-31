# 結案重測：優先的候選事項

日期：2026-12-31，macOS，bash 3.2.57，`ab336fd` 的拋棄式副本。腳本：[`measure-close-out.sh`](measure-close-out.sh)。

| # | 結論 | 和原紀錄不同的地方 |
|---|---|---|
| M1 | 改過名的靶場帶 `--primary-locale`，結束碼 0，會建立 `range.json`、重寫 `_redirects` | **`.vitepress/config.mts` 的 base 只有再加上 `--host` 時才會改回上游那一行，而且會印出 A9 的提醒**；只帶 `--primary-locale` 不會動它 |
| M2 | 名稱含反斜線的題目，hook 的驗證確實沒看那一題，還印 `✓ a` | **commit 仍然被擋下**：後面的短連結產生器拒絕這個名稱。所以只是訊息誤導，不是沒有驗證就能 commit |
| M3 | `validate` 清單不見時，少了 `flag.txt` 的題目以結束碼 0 通過 | 相同 |
| M4 | `range.json` 是連結時，`fork:init` 不提，結束碼 0；接著 `redirects:generate` 以 PL-E01 停下 | 相同；後面的指令會說清楚 |
| M5 | 標了 `assume-unchanged` 的檔案，改過的內容在 commit 後不見，沒有訊息 | 相同；只限 `platform/` 底下的檔案 |
| M6 | 小寫的 flag 可以 commit，L4 的式子不收 | 相同 |
| M7 | `SITE_ORIGIN` 少了 `/<repo>` 時，複製出來的連結少一段 | 以前只有讀碼，這次執行了產生連結的函式 |
| M8 | 打錯旗標時，三個指令都印堆疊 | 相同 |
| M9 | 一個指回自己的連結：keygen 會結束；兩個：10 秒沒有結束。commit 會被擋下，不會卡住 | 更正：hook 不受影響 |
| M10 | `HEAD` 裡 `platform/en` 是連結、磁碟上是真的資料夾時，改一頁說明頁再 commit：被忽略的檔案不見了，commit 也沒有成立 | 相同；訊息只說未 stage 與未追蹤的檔案都回來了，沒有提被忽略的 |
| M11 | `.fsignore` 指名的 flag 改了，keygen 印 `[skip]`，模組沒有變 | 以前只有讀碼，這次實測成立 |
| M12 | 已下架的題目寫 `number: "900"`（文字）時，新題目拿到 11，不是 901；寫成整數時拿到 901 | 以前只有讀碼，這次實測成立。輸出沒有說編號被忽略 |

原始輸出：

```text
## M1 改過名的靶場帶 --primary-locale
B 模式結束碼 0
27:const siteBase = '/r/'
帶 --primary-locale en 的結束碼 0
 M platform/public/_redirects
?? range.json
27:const siteBase = '/r/'
fork:init done — 2 file(s) changed
Changed files:
  created  range.json
  changed  platform/public/_redirects
[i] range.json is new: commit it, or the pre-commit hook and the published site keep the primary locale zh-TW.
再加上 --host github-pages 的結束碼 0
 M .vitepress/challenge/shortLink.ts
 M .vitepress/config.mts
 M platform/public/_redirects
 M range.json
-const siteBase = '/r/'
+const siteBase = process.env.SITE_BASE || '/'
fork:init done — 4 file(s) changed
Changed files:
  changed  .vitepress/config.mts
  changed  .vitepress/challenge/shortLink.ts
  changed  range.json
  changed  platform/public/_redirects
[i] A9: .vitepress/config.mts line `const siteBase = '/r/'` reset to the upstream form `const siteBase = process.env.SITE_BASE || '/'` — --host decides the base from deployment, not from source.
## M2 資料夾名稱含反斜線
commit 結束碼 1
[pre-commit] ⊘ a (removed)
[pre-commit] ✓ a
redirects: challenge slug "a\\b" is outside ^[a-z0-9]([a-z0-9-]*[a-z0-9])?$
challenge:validate 結束碼 1
  ✓ .fsignore: not present (using defaults)
  ✓ structure: only src/ and challenge.yaml
  ✓ git: git ignores none of its files
  ✓ brief (zh-TW): platform/zh-TW/challenge/a\b/index.md
  ✓ brief (en): platform/en/challenge/a\b/index.md
  Some checks FAILED.
redirects:generate（pnpm build 的一步）結束碼 1
redirects: challenge slug "a\\b" is outside ^[a-z0-9]([a-z0-9-]*[a-z0-9])?$
## M3 hook 的 validate 清單在執行中不見（/bin/bash = macOS 的 3.2）
bash 3.2.57(1)-release
  原樣：結束碼 1｜  - flag: src/flag.txt not found
  清單不見：結束碼 0
hook-cut.sh: line 963: <TMPDIR>/wxl-pre-commit.XXXXXX/validate: No such file or directory
## M4 range.json 是連結，fork:init 沒帶 --site-name 與 --primary-locale
結束碼 0；輸出提到 range.json 的行數：0
之後的 redirects:generate 結束碼 1
PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.
## M5 assume-unchanged 的檔案
commit 結束碼 0；我的那一行還在：0；另一個未 stage 的改動還在：1
[pre-commit] ✓ door-is-open
[main 63afe2d] x
 1 file changed, 2 insertions(+)
## M6 小寫的 flag
commit 結束碼 0
[main 113d785] x
 1 file changed, 1 insertion(+), 1 deletion(-)
L4 的式子 ^(FLAG|CTF)\{[^}]+\}$ 收 flag{lower_case}？ false 收 FLAG{UPPER}？ true
## M7 GitHub Pages 專案站，SITE_ORIGIN 少了 /<repo>
https://ada.github.io → https://ada.github.io/challenge/door-is-open/
https://ada.github.io/r → https://ada.github.io/r/challenge/door-is-open/
## M8 打錯的旗標
challenge-retype --nope 結束碼 1；堆疊行數 10
challenge-verify --nope 結束碼 1；堆疊行數 10
generate-redirects --nope 結束碼 1；堆疊行數 9
## M9 src/ 裡指回自己的連結（一個、兩個），10 秒上限
一個連結，keygen 結束碼 0
兩個連結，keygen 結束碼 142
兩個連結，commit 結束碼 1
## M10 HEAD 裡 platform/en 是連結，磁碟上是真的資料夾，再改一頁說明頁
platform/en/coverage/mine.txt
commit 結束碼 1；被忽略的檔案還在：否
錯誤: 無法以模式 120000 寫入「platform/en」檔案: Directory not empty
[pre-commit] ✗ Could not put your staged changes under platform/ back: the stash push stopped partway and changed the index. Your unstaged changes and untracked files are back in the working tree, so git stash apply f940e9ae0e1eb1d9d6591a9a050716ea1e2f1e84 i
## M11 .fsignore 指名的 flag 改了，keygen 有沒有重做
[done]  door-is-open
[skip] door-is-open: already processed (use --force to re-key)
模組沒有變
## M12 已下架的題目編號寫成文字，新題目會不會重用
number: 901
寫成 "900" 時結束碼 0；輸出提到 900 或 old 的行數：1
number: 11
```

沒有涵蓋：bash 5、Linux、Windows；M3 是在讀清單之前刪掉它，不是真的由別的程式清掉。
