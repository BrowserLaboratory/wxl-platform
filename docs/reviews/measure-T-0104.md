# T-0104：每一關現在的行為

日期：2026-12-31。基準：`c7ffa60`。macOS、Node 24.22、pnpm 10.28、真的 Playwright 與 Chromium。盲解的 `claude`、`codex` 是假的執行檔，只印出指定的 flag，**沒有呼叫任何模型**。

重跑（在拋棄式副本裡，不碰這個 checkout；`playwright` 要用 5173 埠）：

```bash
WXL_MODULES=<主 checkout>/node_modules WXL_WASM=<主 checkout>/.vitepress/wasm python3 -I docs/reviews/measure-T-0104.py <工作資料夾> prep layers blind edges after playwright mutations
```

除非標「讀碼」或「另外執行」，下面都是這支腳本的結果。

## 1. 各種 flag 在每一關的結果

「盲解答對」是指假的 agent 交出和 flag 檔相同的值。

| flag | `create:challenge --flag` | L1 | L2 | hook（commit） | `challenge:retype` | L4、`challenge:verify:blind`，盲解答對 |
|---|---|---|---|---|---|---|
| `FLAG{upper_case}` | 0 | 過 | 過 | 過 | 0 | 過 |
| `flag{lower_case}`、`Ctf{mixed_case}`、`flag{中文…}` | 0 | 過 | 過 | 過 | 0 | **失敗**（1） |
| `flag{other_name}`，宣告 `flag: secret.txt` | 0 | 過 | 過 | 過 | 0 | **沒有結論**（2）：`canonical flag.txt not found` |
| `FLAG{with blank}`、含 TAB、含不換行空白（U+00A0） | 0 | 不過 `flag-shape` | 過 | 擋下 | 0 | **過** |
| `FLAG{open{brace}` | 0 | 不過 `flag-shape` | 過 | 擋下 | 0 | **過** |
| `flag{a}`（太短） | 0 | 不過 `flag-length` | 過 | 擋下 | 0 | 失敗 |
| `secret-value-1` | 0 | 不過 `flag-shape` | 過 | 擋下 | 0 | 失敗 |

- `create:challenge` 與 `challenge:retype` 完全不看 flag 的格式；retype 也不改 spec 裡的式子。
- L4 的舊式子收、`FLAG_VALUE_SHAPE` 不收的，只有本體含**空白字元**或 **`{`** 的值。反過來，`FLAG_VALUE_SHAPE` 收、舊式子不收的，只有字母大小寫不同的值（兩個式子直接比對 19 個值，另外執行）。

## 2. 大寫 flag 的邊界（盲解答對）

| 情形 | L1 | L4 |
|---|---|---|
| 檔尾一個 LF | 過 | 過 |
| 檔尾 CRLF、兩個 LF、前後有空白 | **過** | **失敗**：`does not byte-match` |
| `flag.txt` 是連結；磁碟上叫 `Flag.txt`（macOS） | 不過 | 過 |
| 沒有 `challenge.yaml`；`challenge.yaml` 壞掉 | 不過 | 過 |
| 宣告 `secret.txt`，`src/` 又留著舊的 `flag.txt`；答對 | 過 | 失敗 |
| 同上，答的是**舊檔的值** | 過 | **過**（錯的答案被判成對） |

第二列的原因（讀碼）：L1 與 `redactFlags` 用 `.trim()`，`readCanonicalFlag` 只去掉最後一個 LF。Windows 的編輯器存成 CRLF 就會遇到。

## 3. L4 失敗時看得到什麼

| 指令 | 印出 |
|---|---|
| `pnpm challenge:verify:blind low` | 完整原因，在 **stdout** |
| `pnpm challenge:verify low --blind --layers L4` | 只有 `✗ L4 failed: blind exit 1` |
| 同上，宣告別的檔名 | 只有 `? L4 inconclusive: see run.log`，而 `run.log` 已經被刪掉（讀碼：`cleanupQuietly`） |
| `pnpm challenge:verify low --blind --agents claude,codex --layers L4`（文件的寫法，另外執行） | `? L4 inconclusive: blind did not emit a parseable cross-agent JSON line`，**結束碼 2，不是 1，也沒有報告** |
| 同上，加 `pnpm -s` | 正確：結束碼 1，有報告 |

原因：L4 只讀子行程的 stderr，但原因印在 stdout。多 agent 時取 stdout 的最後一行當 JSON，而子行程失敗時 pnpm 會在 stdout 最後多印一行 ` ELIFECYCLE  Command failed with exit code 1.`。這兩件事原本就有，和大小寫無關，票裡沒有寫。

## 4. L3 與 Playwright

**原因印在 stdout**，stderr 是空的（一支失敗的測試：stdout 1,093 個字元，stderr 0）。C-15 成立。

- 輸出不接終端機，stdout 仍有 30 個 ESC（顏色）。`FORCE_COLOR=0`、`NO_COLOR=1`、兩者都設、都不設，全部一樣（後幾種另外執行）；顏色只能由我們去掉。`stripVTControlCharacters` 去掉顏色碼與終端機連結，留下單獨的 ESC 與 U+202E（另外執行）。
- 環境有 `NO_COLOR` 時（另外執行），Node 在 stderr 印 328 個字元的警告。stderr 不是空的，所以現在 L3 的原因會是**那段警告**，連 `see stdout` 都沒有。
- 伺服器起不來時，stdout 只說 `Process from config.webServer was not able to start`，真正的原因 `PL-E03: range.json is not valid JSON.` 在 stderr 的**第 3 行**，後面是堆疊。現在只印 stderr 的最後 3 行，所以看到的全是堆疊。
- 測試檔有語法錯誤時，原因在 stdout（另外執行）。
- 比對失敗時 Playwright 印出**整個**回應。回應約 1.7 MB 時 stdout 超過 `spawnSync` 預設的 1 MiB，現在的原因是 `playwright spawn error: spawnSync pnpm ENOBUFS`。

### flag 會不會因此進到 CI 紀錄

會進到「執行 `challenge:verify` 的那份紀錄」。解題測試失敗、而回應裡有 flag 時，Playwright 的 `Received string` 就含 flag。考慮過的事：

| 事實 | 怎麼知道的 |
|---|---|
| 上游的 workflow 沒有一個執行 `challenge:verify`；CI 執行 `pnpm test:challenges` | 讀 `.github/workflows/quality-gates.yml` |
| `pnpm test:challenges` 用同一份設定與 `list` reporter，所以**今天失敗時就已經把整個回應連同 flag 印進 CI 紀錄** | 直接執行 Playwright 量到的就是同一份輸出 |
| flag 以明文 commit 在 `src/flag.txt`；看得到公開 repository 的 CI 紀錄的人，也看得到那個檔 | 讀碼 |
| L4 失敗時本來就印出 agent 交出的 flag | 第 1、3 節 |
| 新增的曝露：老師自己寫的 CI 執行 `challenge:verify`，或把 `--json` 的結果存到 repository 之外（附件、聊天室、agent 的對話紀錄） | 推論 |

## 5. 解題測試怎麼比對（M2）

真的 Playwright，題目回傳一頁 HTML，flag 在 `<p>` 裡：

| 比對的寫法 | 大寫 | 小寫 | 混合 | 頁面只有 `.flag{color:red}`，沒有 flag | flag 是 `flag{a&b<c_long}`，頁面做了 HTML 跳脫 |
|---|---|---|---|---|---|
| `/^(FLAG\|CTF)\{[^}]+\}$/`（skill 的意思） | **失敗** | — | — | — | — |
| `/^(FLAG\|CTF)\{[^{}\s]+\}$/i`（只換規則，留錨點） | — | **失敗** | — | — | — |
| `/(FLAG\|CTF)\{[^}]+\}/`（既有題目的寫法） | 過 | **失敗** | — | — | — |
| `/(FLAG\|CTF)\{[^{}\s]+\}/i`（去錨點） | 過 | 過 | 過 | **過（誤判）** | 過 |
| `toContain(<flag 檔的內容>)` | 過 | 過 | — | 失敗（正確） | **失敗（誤判）** |

- **錨點不合**：`^…$` 要求整個回應只有 flag。連大寫也不過。
- **skill 寫的 `\\{` 照字面放進範本的 `/…/` 會變成「反斜線加 `{`」，什麼都比不中**（直接比對，另外執行）。
- **去錨點又不分大小寫會誤判**：壓縮過的 CSS `.flag{color:red}` 符合式子，沒有解題也會過。

### 範本本身連不到題目

`templates/exploit-spec.ts.tmpl` 從網站的頁面 `fetch('/…')`。那個請求送到 `localhost:5173`，拿回來的是網站外殼（`<div id="app">`），不是題目。`challenge-sw.js` 只攔 `challenge-<slug>.localhost`（讀碼）。把式子換成寬鬆的，大寫題目仍然失敗。只把網址換成 `challenge-<slug>.localhost` 也不行：回 `{"error":"runtime not ready"}`（另外執行，範本不等執行環境就緒）。

既有四題的測試都改用頁面上的 `__wxlDispatch`。以前 agent 出題的紀錄也有兩次明說沒有照抄範本，改用 `__wxlDispatch`，理由是錨點對不上 HTML（`.proj.specs/0012-links-names-and-consent/review/runs-T-0096/round-1/V22.md:334`、`:482`）。所以 C-13 寫的「L3 會失敗」在照抄範本時成立，但原因不只大小寫；agent 通常會自己繞開。

## 6. L2 的測試（C-16）

把 keygen 的題目改成 `other`、或把 `wasm-tools validate` 的模組改成 `/dev/null`，`challenge-verify-L2.test.ts` 都仍然全過。C-16 成立。

## 7. 其他

- `META.yaml` 的 `flag_regex: "^(FLAG|CTF)\{…"` 不是合法的 YAML：雙引號裡的 `\{` 解析不了（另外執行）。沒有程式讀它；盲解的 agent 可能會打開。

## 與票或候選票不同的地方

| 原本寫的 | 量到的 |
|---|---|
| C-13：只收大寫，所以小寫題目 L3 失敗；錨點「可能」也比不中 | 照抄範本時，大寫也失敗：錨點不合、`\\{` 多跳脫一層、範本連不到題目，三個原因各自就足以失敗 |
| M6 前提：大寫題目每一關都正常 | 檔尾是 CRLF 的大寫 flag，L1 過、L4 失敗 |
| C-15：只有 L3 看不到原因 | L4 也看不到（第 3 節） |

## 沒有量

Linux、Windows；真的模型；真的 GitHub Actions 紀錄；FastAPI 與 PHP 的解題測試；Codex 或 Gemini 的 CLI。
