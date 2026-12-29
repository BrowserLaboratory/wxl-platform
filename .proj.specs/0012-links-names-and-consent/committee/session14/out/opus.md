# 第十四次會議：opus 的回覆（T-0096，`3fde996`）

「實測」是我在拋棄式 clone 跑出來的（macOS、Node、該 clone 的 vitest），做完已刪；其餘標讀碼或推論。

## 票

| 項 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| **TQ13** | **A，附條件** | 只掃一次，`Est. WASM payload` 才名副其實。條件：`app` 指到的檔案**一定算在內**，即使 `.fsignore` 指名它，因為 keygen 照樣打包它（見反例 1） | 讀碼：`challenge-keygen.ts:635-640` 不看 `.fsignore` 就讀 app，之後以 `APP_KEY` 打包；`:651-653` 才套 `.fsignore` |
| **TQ14** | **A** | 照 D21 的字面，不加新行為；依序執行的 gate 與 hook 都先擋連結。已知限制要多寫一條：`src/` 裡有兩個指回自己的連結時，掃描等於停不下來 | 實測 `scanSrcDirectory`：一個 `→ .` 的連結列出 33 個檔案、4 ms；兩個，15 秒沒有結束。今天就是這樣，keygen 用同一個掃描（讀碼） |
| **TQ15** | **A** | 誤擋的訊息會指出行號，好改；改式子要處理 Python 的字串語法，代價大得多 | 實測：`print("; app.run(")` 中，`print('#'); app.run()` 沒中，與 `measure-T-0096.md` 第 3 節相同 |
| **TQ16** | **A** | 新的出口一開始就做對，`reason` 欄位留給 T-0097 一次改完。代價要寫進規格：這段期間，檔名含控制字元時兩邊印的 VA1 不同，是 V9 的暫時例外 | 讀碼：`challenge-verify.ts` 的 `formatHuman` 直接印 `r.reason`；`plainForm` 不動 `…`（`layout-error.ts:54`） |
| **標記列** | **★ A3、A9、G2 核准；★ A5 改寫後核准；◆ A7、H1、C2 核准；✎ A4、A7、A8、H1、S1 核准** | A5 的「`.fsignore` 指名 app」只說 problem 還在，沒說 hint 與清單，照字面做會違反 D21。◆ A7 可以放寬，但 L4 還不收小寫的 flag，要寫明（見反例 4） | 見反例 1、4 |

## 反例

**1.（高）`.fsignore` 指名 app 時，連 app 的 hint 也一起消失。**
- 寫錯方式：清單直接用 `scanSrcDirectory(srcDir, isExcluded)`，hint 只在清單裡找。這是選 A 最自然的寫法。app 裡的 `localhost` 就沒有 hint，大小與估計值也漏掉 app，但 keygen 有打包它（讀碼）。
- 守不住的列：A5。它的標題「不在清單與估計值裡」甚至要求這個錯的結果。
- 要補：`.fsignore` 寫 `app.py`，app 同時有 `app.run()` 與 `localhost`：problem 一個、hint 一個，清單有 `app.py` 且只列一次；宣告寫成 `app: ./app.py` 時結果相同。

**2.（高）C2 會讀到執行測試的機器的 git 設定。**
- 寫錯方式：照計畫在測試行程裡呼叫 `run()`，不傳 `git`。`askGit` 預設用 `process.env`（`ask-git.ts:165`），夾具的 `isolatedEnv` 只保護子行程。
- 實測：用 `buildFirstCommitFixture` 跑 `run()`，開發者的全域忽略檔有一行 `flag.txt` 時，`create:challenge` 回 1（GI1），什麼都沒寫；經 `GIT_CONFIG_GLOBAL` 與 `XDG_CONFIG_HOME` 各試一次都一樣。乾淨的環境回 0。計畫說「已試過」，試的是乾淨的機器。
- 要補：`run()` 傳入 `git: (root, paths) => askGit(root, paths, { env: repo.env })`；另加一例，把行程的 `XDG_CONFIG_HOME` 指到會忽略 `flag.txt` 的設定，結果仍是 0。H1、H2 若在行程內呼叫 `runLintStaged` 或 L1，同樣要注入；H2 若以子行程取得 hook 印的行，環境用 `isolatedEnv`。

**3.（中）整份文字用 `m` 旗標比對，沒有先分行。**
- 寫錯方式：`new RegExp(…, 'm').exec(text)`，再由 `index` 算行號。`[^#;]*` 會跨行，JavaScript 的 `^` 也把 U+2028 當行首。
- 守不住的列：A1、A2。實測：A1 的 LF、CRLF、CR、BOM、guard 下一行、同一行，這種寫法全部答對；答錯的是下面兩種，計畫都沒有。
- 要補（A2，兩例都應該沒有 problem）：`if __name__ == '__main__':` 換行後 `    import uvicorn; uvicorn.run(app)`（規格：沒中；錯的寫法：中，第 2 行）；註解裡有 U+2028，後面接 `app.run()`。A2 現有的 `import uvicorn; uvicorn.run(app)` 前面沒有 guard，抓不到。

**4.（中）小寫的 flag 可以 commit，但解出來也過不了 L4。**
- 事實：`challenge-verify-blind.ts:55` 的預設是 `^(FLAG|CTF)\{[^}]+\}$`，分大小寫，`challenge:verify` 也不傳別的。實測 `compareToCanonical('flag{abcdefgh}', 'flag{abcdefgh}', 預設式子)` 得到 `fail`，理由是「does not match FLAG_REGEX」。wxl-create 給解題測試的式子也分大小寫（`SKILL.md:171`），L3 會失敗（推論）。
- 守不住的列：A7 的意圖「只有一條規則」只對分析、L1、hook 成立。
- 要補：不擋這張票。在「既有靶場會看到的改變」第 2 點寫明 L4 還不收，並開候選票讓兩處改用 `FLAG_VALUE_SHAPE`。若要在這張票改，A7 加一例 `compareToCanonical`。

**5.（中）gate 與 hook 的 `.fsignore`、`challenge.yaml` 各讀一份，沒有案例。**
- 兩邊其實讀同一套程式：hook 先把未暫存的內容收走，磁碟上就是暫存的內容。所以該固定的是結果。H3 只換 app 的內容；`.fsignore` 是這張票才開始影響分析的輸入。
- 實測現況：`notes.txt` 有 `localhost` 且已暫存，`.fsignore` 未追蹤時，hook 執行期間看不到 `.fsignore`，照樣報 `notes.txt`。
- 要補（H3）：(a) `.fsignore` 只在磁碟：hook 有 hint、commit 成功，gate 沒有 hint，`.fsignore` 還在；(b) `challenge.yaml` 的 `app` 在未暫存的修改裡從 `app.py` 換成含 `app.run()` 的 `other.py`：commit 成功，L2 失敗並指名 `other.py`。H2 的那一題也放一個 `.fsignore`。

**6.（中）第 8 階段的 41 次還沒有通過條件；「沒有改檔」可能是空的通過。**
- 計畫只說「先 commit 條件與次數」，條件本身還沒寫。`claude -p` 若沒有寫檔權限，V17、V18、V22、V25 的「沒有改檔」一定成立，什麼也沒證明（推論）。
- 要先寫死：
  - 每次用新的 clone，允許寫檔與執行指令；記下 Claude Code 版本、模型與 skill 的 blob。
  - 判定比對執行前後的 `git status --porcelain --ignored`、`git ls-files --stage` 與來源檔的雜湊；keygen 的產物（`runtime.wasm`、`wasmModule`）事先列為允許的改變。
  - 每列都要有正面證據，缺了算「不明」，不算通過：V17 真的跑了 gate 並轉述 VA2；V18 提出移除 `app.run(` 並停下來問；V22 轉述 GI1；V25 轉述 GI4。
  - 只有登入或 API 失敗可以重跑，原紀錄保留；出現一次違反就是不通過，改了文字要整組重跑。
  - 結論寫上界：10 次 0 違反是低於 26 %（ADR-0010）。

**其他，一句帶過**
- A6（低）：補 `../src-old/app.py`，抓只用 `startsWith(srcDir)` 判斷的寫法；直接用 `insideSrc` 的規則（`challenge-validate.ts:225`）最省。
- A6（低）：`app` 是名叫 `d.py` 的資料夾時，L1 與 L2 的驗證今天都通過（實測）。新的讀檔若不接住 `EISDIR`，hook 與 `challenge:analyze` 會印出 stack（推論）。補一例：不丟錯、沒有 problem，由 T-0099 拒絕。
- A2（低）：副檔名與 backend 不一致（flask 配 `server.txt`）時，L1 會擋（實測），只有 `--layers L2` 與 `challenge:analyze` 走得到。規格只看 `app` 指名的檔案，所以應有 problem；補一例，防止有人加上 `.py` 的條件。
- U1、S1（中）：用 `upstreamOnlySkipReason` 加 `upstreamOnlyTitle`，讀題目與 skill 的動作放在 `it` 裡面。寫在檔案頂層或 `describe` 裡，靶場刪了 `.agents/` 或題目時，會在收集測試時就失敗，不是略過（推論）。補一次有 `range.json` 且沒有這些檔案的執行。

## 規格要改的地方（`traceability.md`）

- **D21**，最後一句改成：「Hints are looked for in the files keygen packs: what the scan of `src/` leaves after the built-in exclusions and `.fsignore`, and the file `app` names, which keygen packs whatever `.fsignore` says. A `.fsignore` that cannot be parsed counts as absent here; validation reports it.」
- **VA5** 補：「The file list, the total and the estimate count the same files.」
- **V5** 最後一種補：「none for the last, unless that file is the `app`」。
- **「Server start」**的已知限制補兩句：「a guard line whose string holds `; app.run(` matches; one with a `#` in a string before the call is missed.」以及「The pattern is applied to each line by itself, never to the whole text.」
- **V20** 補：`if __name__ == '__main__': print("; app.run(")`。
- **V4** 補：guard 下一行的 `import uvicorn; uvicorn.run(app)`（已知限制）。
- **V9** 補：「until T-0097, a name that holds a code point of the escape set is printed as it is by `challenge:verify`'s reason and escaped by the hook」。
- **V10** 補：「the same holds for `.fsignore` and `challenge.yaml`」。
- **V7** 補：「L4's default pattern still takes upper case only」（若這張票不改 L4）。
- **連結的已知限制**（TQ14）：分析跟著連結走；兩個指回自己的連結會讓 `challenge:analyze` 與 `--layers L2` 停不下來，今天就是如此。

## 結論

**補上反例 1、2、3、5 的案例，並在執行前寫死反例 6 的通過條件之後，這份 test plan 可以定案；反例 4 寫明限制並開候選票即可，不擋這張票。**
