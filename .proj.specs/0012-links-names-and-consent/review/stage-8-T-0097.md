# T-0097 第 8 階段

日期：2026-12-30。拋棄式 clone，macOS（APFS）、bash 3.2.57、Node 24.22.3、git 2.54.0，真的 `wasm-tools`。程式是 `e5856ed`；E9 的對照另外寫明。其餘部分在第二十八次決議的修正之後沒有重跑，那個修正只改 `challenge:verify --json` 的 L4 理由，由單元測試涵蓋。

**驗證的面**：終端機的指令（經由 `pnpm --silent`）、真的 `git commit`、網站的建置，以及打包後的 create-wxl。學生看得到的頁面沒有改動，沒有開瀏覽器。輸出存成檔案後比位元組。

## 指令、commit 與建置

腳本是 [`stage-8-T-0097.py`](stage-8-T-0097.py)。放進去的名稱是 `a"b`、ESC、U+009B、U+202E、U+2028、`z`。每一列要結束碼相同、輸出裡沒有集合裡的原始字元、沒有一行的開頭像工具自己的行，而且預期的文字在裡面。

| # | 出口 | 做了什麼 | 結束碼 | 輸出裡的原始字元 | 結果 |
|---|---|---|---|---|---|
| 1 | X1 | `create:challenge --name` | 1 | 沒有 | ✓ |
| 2 | X23 | `create:challenge` 忘了給值 | 1 | 沒有 | ✓ |
| 3 | X3 | `create:translation --locale` | 1 | 沒有 | ✓ |
| 4 | X5 | `challenge:validate` 名稱 | 1 | 沒有 | ✓ |
| 5 | X14 | `challenge:keygen` 名稱，真的 wasm-tools | 0 | 沒有 | ✓ |
| 6 | X13 | `challenge:retype` 標籤 | 0 | 沒有 | ✓ |
| 7 | X9 | `challenge:verify` 名稱，L1 | 1 | 沒有 | ✓ |
| 8 | X11 | `challenge:verify --json` | 1 | 沒有 | ✓ |
| 9 | X15 | `redirects:generate` 名稱 | 1 | 沒有 | ✓ |
| 10 | X18 | `fork:init` 的 A11 | 1 | 沒有 | ✓ |
| 11 | X18 | `fork:init --author` | 1 | 沒有 | ✓ |
| 12 | X12 | `challenge:verify:blind`，網站沒開 | 2 | 沒有 | ✓ |
| 13 | X7、E3 | `challenge:analyze`：標題是 👨‍👩‍👧‍👦，難度與標籤有怪字元 | 0 | 沒有 | ✓ |
| 14 | E10 | `challenge:analyze`：不認得的標籤、集合當鍵 | 0 | 沒有 | ✓ |
| 15 | X6、X10、E19 | `challenge:validate`：宣告裡寫 `[pre-commit] ✓ demo` | 1 | 沒有 | ✓ |
| 16 | X6、X10、E19 | `challenge:analyze`：宣告裡寫 `[pre-commit] ✓ demo` | 1 | 沒有 | ✓ |
| 17 | X6、X10、E19 | `challenge:verify`：宣告裡寫 `[pre-commit] ✓ demo` | 1 | 沒有 | ✓ |
| 18 | X8、E19 | 真的 `git commit`：同一個宣告 | 1 | 沒有 | ✓ |
| 19 | X8、C1 | 真的 `git commit`：指回自己的宣告 | 1 | 沒有 | ✓ |
| 20 | X21、E16 | 真的 `git commit`：HK4，commit 成立 | 0 | 沒有 | ✓ |

20 列，0 列不符

網站的建置：結束碼 1；`[vitepress] PL-E15: platform/zh-TW/challenge/door-is-open/index.md: a brief may carry only title, description and layout, found a"b\u001b\u009b\u202e\u2028z`；那一行裡的原始字元：沒有

## E9：一般的值前後對照

腳本是 [`compare-T-0097.py`](compare-T-0097.py)，在 `d179364` 與 `b80c586` 各跑 79 個指令，值是中文、引號、反斜線與 emoji。71 個逐位元組相同；8 個不同，都在 E9 的例外裡：

| 指令 | 差異 | 依據 |
|---|---|---|
| 壞掉的 YAML：`validate`、`analyze`、`verify` L2 | 後續每一行前面多 `  \| `，少了結尾的空行 | 轉送文字 |
| 兩個建立指令，`--name` 忘了給值 | Node 的後兩行多了標記 | X23、X24 |
| `create:challenge` 成功 | 少了 pnpm 的兩行 | X2 |
| `challenge:retype --nope` | 堆疊每一行多了標記 | X22 |
| `fork:init --rebrand` 的預覽 | 只因為 repository 多了這張票的檔案 | 不是輸出的改變 |

第一次的 head 是 `18b183a`；第二十八次決議之後在 `b80c586` 重跑，兩次的輸出相同。`b80c586` 之後只有紀錄與 mutation 腳本的改動，產品程式沒有再變。

## 打包後的 create-wxl（E13）

腳本是 [`stage-8-T-0097-create-wxl.sh`](stage-8-T-0097-create-wxl.sh)，真的從 GitHub 下載這個 commit 的封存檔。

```
== RP0 (a)
{
  "type": "git",
  "url": "git+https://github.com/BrowserLaboratory/wxl-platform.git",
  "directory": "create-wxl"
}
== RP0 (b)
結束碼 1
checkPublish failed: X8 (dist/ or LICENSE does not match HEAD)
(node:11766) ExperimentalWarning: stripTypeScriptTypes is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
套件：create-wxl-4.0.0.tgz
== U+202E，英文
結束碼 0
原始字元： 沒有
   Next: (this value contains control characters or invisible formatting characters, so the command is not printed: "r\u202ex")
== U+200B，中文
結束碼 0
原始字元： 沒有
   下一步：（這個值含控制字元或看不見的格式字元，不印出指令："r\u200by"）
== ESC，英文
結束碼 0
原始字元： 沒有
   Next: (this value contains control characters or invisible formatting characters, so the command is not printed: "r\u001bz")
== U+200D，英文：指令照印
結束碼 0
原始字元： 沒有
   Next: cd 'r‍w'
```

RP0：(a) 如上；(b) 結束碼 1、X8，是預期的結果，因為沒有先執行 `prepare-dist`；(c) `347c197` 的 CI 十項全部通過；`test` 是 9,366 通過、11 略過。

## G8：整份根目錄測試在靶場裡

靶場由 `fork:init --site-name '委託書挑戰賽' --primary-locale zh-TW` 做出來，再照 G8 改六處：加一題含 `localhost` 的題目、刪掉上游的一題、改 `.gitignore`、改一份 skill、改 `GLOSSARY.md`、加一支自己呼叫 `yaml` 的 `parse` 的腳本。

- hook 以外的 171 個檔案，8,688 案：8,508 通過、180 略過、**0 失敗**。這張票的測試裡，只有依賴上游內容的（E18 的搜尋、B95）略過，標題寫明原因。
- `pre-commit-sh.test.ts`：分五組並行，列出的 567 案全部執行，0 失敗。

## 沒有驗證

- Linux 由 CI 涵蓋：hook 的 570 案跑了 561，略過 9 案。PR #151 的 CI 是 550 案、同樣略過 9 案，都是只有 bash 3.2 才有的情形；這張票多了 20 案而略過數沒有增加，所以不是 UTF-8 的檔名那一案有執行並通過。Windows 只跑 CI 指名的檔案。
- L3、L4 的真實子行程；真的 `wasm-opt`；`pnpm build` 的其他步驟。
