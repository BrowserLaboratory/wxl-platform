# T-0099：mutation 的逐項清單

日期：2026-12-29。程式是 `2febd1a`，macOS、Node 24。腳本是 [`mutate-T-0099.py`](mutate-T-0099.py)：每次改壞一處，執行應該發現的測試檔，再改回來；一出現失敗就停，所以「抓到的案例」是第一個變紅的，不是全部。

**結果**：45 種都變紅，一個對照組照預期沒有變紅。

- **CASE**（第 9、12 項）要在分大小寫的檔案系統上才抓得到；在分大小寫的 APFS 映像檔上執行。一般的 macOS 上這兩項會存活，要靠 Linux 的 CI job 守住。
- **STRICT**（第 13、41、42 項）模擬分得開 NFC 與 NFD 的檔案系統，也就是 Linux 的行為：名稱和資料夾列出的不同就當成打不開。第 43 項是對照組：同樣的模擬、但用磁碟上的名稱開檔，不可變紅，證明變紅不是模擬造成的。沒有在 Linux 上直接跑 mutation。

**更正先前的說法**：PR 描述與第二十一次會議的材料寫「31 種改壞的方式都被測試抓到」，其中「驗證」的幾項證據不成立。當時變紅的是 N35（在乾淨 clone 裡驗證上游四題），而那一例在做 mutation 的複本裡，不改程式也會失敗。這次排除 N35，並先確認沒有改壞時每個測試檔都是綠的，再重跑：第 15、16、17、19 項有別的案例抓到；「驗證用宣告的寫法開 `flag`」在 macOS 上其實會存活，改用 STRICT 才證明案例有效（第 13 項）。

委員提出的：M1 是第 40 項、M2 是第 41 項、M3 是第 44 項、M4 是第 34 項；連結與別名交叉是第 32 項；反斜線的開檔路徑是第 33 項；先讀再拒絕是第 45 項。

| # | 改壞的地方 | 結果 | 抓到的案例 |
|---|---|---|---|
| 1 | win32-only absolute: drive letter needs a slash | red | source-ref.test.ts: "C:foo" |
| 2 | single backslash is AF1 | red | source-ref.test.ts: "\\x.py" |
| 3 | AF2 by prefix | red | source-ref.test.ts: "..foo.py" is accepted, as "..foo.py" |
| 4 | AF2 by includes | red | source-ref.test.ts: "sub/../app.py" is accepted, as "app.py" |
| 5 | AF3 after AF2 | red | source-ref.test.ts: "../" |
| 6 | stat for lstat | red | source-ref.test.ts: a link anywhere on the way: the first one is named |
| 7 | src not looked at | red | source-ref.test.ts: src itself a link |
| 8 | unlisted folder is absent | red | source-ref.test.ts: a folder of mode +0: what cannot be checked is not "not there" |
| 9 | CASE: first candidate taken | red | source-ref.test.ts: two files that differ in letter case: the same name wins, and there is no guess |
| 10 | declared spelling returned | red | source-ref.test.ts: declared in NFC, on the disk in NFD: accepted, under the name of the disk |
| 11 | AF7 before AF6 | red | source-ref.test.ts: what is no regular file is that first, whatever its letter case |
| 12 | CASE: NFC not taken | red | source-ref.test.ts: the other form is taken before another letter case |
| 13 | STRICT: validation opens the flag by its declared spelling | red | challenge-validate.test.ts: N49: an app and a flag in the other Unicode form than on the disk: read, and git is asked about the name on the disk alone |
| 14 | validate gives git the declared name | red | challenge-validate.test.ts: N27: an untracked challenge called logs, and N28: the same one added with -f |
| 15 | link on the way not named | red | challenge-validate.test.ts: N38: the app a link, also when .fsignore names it |
| 16 | looks above the root | red | challenge-validate.test.ts: N50: the range's own root, and a folder above it, may be links |
| 17 | only its own folder | red | challenge-verify-L1.test.ts: N50: platform/zh-TW a link fails it, with git and where none is found |
| 18 | isDeclarationLinked old | red | challenge-verify-L1.test.ts: N50: platform a link fails it, with git and where none is found |
| 19 | brief not asked | red | challenge-validate.test.ts: N51: a folder in the place of a file that validation opens |
| 20 | analysis dedups by declared name | red | challenge-analyze.test.ts: counts files and sizes correctly |
| 21 | src by existsSync in the analysis | red | challenge-analyze.test.ts: N49: src itself a link, to a folder and to nothing: the link is said, as at the other entries |
| 22 | default not told | red | challenge-analyze.test.ts: N49: a linked app, and a linked flag.txt that no declaration names |
| 23 | analysis skips .fsignore | red | challenge-analyze.test.ts: N51: a folder in the place of a file that the analysis opens |
| 24 | .fsignore link refused outright | red | challenge-analyze.test.ts: N51: a linked .fsignore is used, or refused for what it leads to; a dangling one counts as absent |
| 25 | numbers wait | red | source-ref-commands.test.ts: the whole tree: the numbering does not wait for a declaration that is a FIFO, and does not say it has no number |
| 26 | keygen judges after [skip] | red | source-ref-commands.test.ts: an app outside src/: refused by all |
| 27 | keygen prints and goes on | red | source-ref-commands.test.ts: an app outside src/: refused by all |
| 28 | keygen stops in the first loop | red | source-ref-commands.test.ts: challenge.yaml a FIFO: refused by all |
| 29 | keygen dedups by declared name | red | source-ref-commands.test.ts: ./app.py: built, with the app packed once |
| 30 | keygen falls back to existsSync | red | source-ref-commands.test.ts: app: a name that only the file system takes for the file: not found at every entry, and nothing is packed |
| 31 | NUL not looked for | red | source-ref.test.ts: a value with NUL is not there, and nothing is thrown |
| 32 | a link found under another spelling is passed over | red | source-ref.test.ts: so is a link |
| 33 | a backslash is a folder in the path that is opened | red | challenge-utils.test.ts: a backslash in a name is kept, beside a file whose path has a slash there |
| 34 | an empty flag: is no default | red | source-ref-commands.test.ts: an empty `flag:` is one that was omitted |
| 35 | analysis by itself: flag not judged | red | challenge-analyze.test.ts: N49: called by itself, with an app or a flag that is a link: what it leads to is not read, by the scan either |
| 36 | analysis by itself: scans although refused | red | challenge-analyze.test.ts: N49 (was N45): called by itself, with an app that points outside src/: nothing is looked at |
| 37 | analysis: returns at once without src/ | red | challenge-analyze.test.ts: N49: with no src/ at all, what the string alone says is said, and then that src/ is missing |
| 38 | numbering says of an unread declaration that it has no number | red | source-ref-commands.test.ts: the whole tree: the numbering does not wait for a declaration that is a FIFO, and does not say it has no number |
| 39 | an unread declaration is not marked | red | challenge-numbers.test.ts: N51: under another name, one that is not read is marked so, for a caller that must not say it has no number |
| 40 | M1: keygen asks the disk again for a flag that is not there | red | source-ref-commands.test.ts: flag: a name that only the file system takes for the file: not found at every entry, and nothing is packed |
| 41 | M2, STRICT: keygen opens the flag by its declared spelling | red | source-ref-commands.test.ts: the other Unicode form: built, with the app packed once |
| 42 | STRICT: keygen opens the app by its declared spelling | red | source-ref-commands.test.ts: the other Unicode form: built, with the app packed once |
| 43 | CONTROL, STRICT: keygen opens the flag by the name of the disk (must survive) | SURVIVED |  |
| 44 | M3: validation reads a flag that is not there | red | source-ref-commands.test.ts: flag: a name that only the file system takes for the file: not found at every entry, and nothing is packed |
| 45 | keygen reads the link and then refuses it | red | source-ref-commands.test.ts: a linked app that leads to a FIFO: refused by all |
| 46 | isDeclarationLinked old, hook | red | source-ref-commands.test.ts: N50: behind the link a folder of the challenge with no declaration: the link is named, not a missing file |
