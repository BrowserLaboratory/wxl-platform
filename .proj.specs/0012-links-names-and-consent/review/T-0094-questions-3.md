# T-0094：TQ11，題目資料夾本身就是連結

日期：2026-12-29。依第十次會議之後 master 的要求，先實測現況再寫成問題。真的 hook 與真的 `git commit`，拋棄式 clone，macOS。`306e3c1` 是這張票目前的程式，`efd25c3` 是改之前的 `main`。腳本是 [`measure-linked-folder.sh`](measure-linked-folder.sh)，可以重跑。

## 事實

題目 `newone`（一般名稱）與 `dist`，資料夾連到 repository 外面，內容是一題正常的題目。

| stage 的內容 | hook，`efd25c3` | hook，`306e3c1` | `challenge:validate` | `redirects:generate`（所以 `pnpm build` 也停在這裡） |
|---|---|---|---|---|
| 只有宣告資料夾是連結 | 拒絕：說明頁沒有宣告（W6c） | **拒絕**，但說法是 git 的原文：`beyond a symbolic link` | 拒絕，PL-E07 指名連結 | 拒絕，PL-E07 |
| 宣告與說明頁的資料夾**都**是連結 | 通過 | **通過，commit 成立** | 拒絕，PL-E07 指名兩個連結 | 拒絕，PL-E07 |
| `dist`，只有宣告資料夾是連結 | 拒絕（W6c） | 拒絕，NM4 | 拒絕，NM4 | 拒絕，NM5 |
| `dist`，兩個都是連結 | 通過 | **通過，commit 成立** | 拒絕，NM4 | 拒絕，NM5 |

所以壞的題目不會上線：CI 的建置會停下來並指名連結。老師的體驗是「commit 過了，CI 才紅」。

原因有兩個：

1. `deriveSlugs` 要求路徑後面還有東西，`platform/challenge/newone` 這種單獨一筆認不出題目。
2. **hook 會經過連結讀檔**：第一列在 `306e3c1` 能走到問 git，表示驗證已經經過連結讀了外面的 `challenge.yaml`（以及 `src/`）。D7 說「no check reads or walks through it」，但列舉的連結位置沒有「題目資料夾本身」。`challenge:validate` 不受影響，因為版面檢查先擋下。L1 沒有版面檢查，照程式看會和 hook 一樣，這一點沒有另外跑。

## 選項

- **A. 兩件都補**。
  - 驗證函式：題目資料夾本身是連結時，和 `challenge.yaml` 是連結時一樣，只跑 `name` 與 `git`，不讀後面的東西。GI4 多一種寫法：`platform/challenge/<slug> is a symbolic link, …`。
  - hook：宣告樹與各語系樹底下，恰好一層的路徑若在 index 裡是連結（模式 `120000`），也算這一題。
  - 代價：hook 要知道路徑的模式，多一次 `git ls-files -s`，或在 `challenge-lint-staged.ts` 用 `lstat` 看磁碟（驗證時磁碟就是 index 的內容）；`deriveSlugs` 的對照表（0010 Y88）裡「`platform/challenge/s.md` 不是題目」這類列不能變，所以要另外判斷，不改它的規則。
- **B. 只補驗證函式**，hook 的第二、四列列為已知限制，寫明由建置的 PL-E07 與 NM5 擋下。代價：小；「commit 過、CI 才紅」仍然在。
- **C. 都不補**，列為已知限制。代價：hook 與 L1 仍會讀到靶場外的檔案，和 D7 的字面不符。

**建議 B**。經過連結讀檔是 D7 明文不許的，應該補，而且只要幾行。hook 漏掉的情況要老師把兩個資料夾都換成連結才會發生，今天就是這樣，而且上線前一定會被擋。

## 輸出

`306e3c1`：

```text
306e3c1 📝 docs: README 說明 git 忽略規則與連結的檢查 (T-0094)
== newone, link: decl
  staged:
    platform/challenge/newone
    platform/zh-TW/challenge/newone/index.md
  hook: exit 1
    [pre-commit] ✗ newone
      - git: git could not say whether it ignores them: fatal: pathspec 'platform/challenge/newone/challenge.yaml' is beyond a symbolic link
  commit made: no
  challenge:validate newone: exit 1
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
      "platform/challenge/newone"
  redirects:generate: exit 1
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
      "platform/challenge/newone"
== newone, link: both
  staged:
    platform/challenge/newone
    platform/zh-TW/challenge/newone
  hook: exit 0
  commit made: yes
  challenge:validate newone: exit 1
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
      "platform/challenge/newone"
      "platform/zh-TW/challenge/newone"
  redirects:generate: exit 1
    PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
      "platform/challenge/newone"
      "platform/zh-TW/challenge/newone"
== dist, link: decl
  staged:
    platform/challenge/dist
    platform/zh-TW/challenge/dist/index.md
  hook: exit 1
    [pre-commit] ✗ dist
      - name: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, change
  commit made: no
  challenge:validate dist: exit 1
    Validating: dist
      ✗ name: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, chan
      Some checks FAILED.
  redirects:generate: exit 1
    redirects: challenge slug "dist" is refused: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts
== dist, link: both
  staged:
    platform/challenge/dist
    platform/zh-TW/challenge/dist
  hook: exit 0
  commit made: yes
  challenge:validate dist: exit 1
    Validating: dist
      ✗ name: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, chan
      Some checks FAILED.
  redirects:generate: exit 1
    redirects: challenge slug "dist" is refused: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts
```
