> 委員會第十二次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`T-0094-questions-3.md`](../../review/T-0094-questions-3.md)。

# opus：TQ11

我只讀檔，沒有執行任何東西。「讀碼」是照程式得出的結論，「推論」另外標明。

## 票

**A，附修正**：驗證函式與 hook 都補，兩邊都包含說明頁的資料夾。hook 以 **index 的模式**判斷，不用 `lstat`；`deriveSlugs` 一個字都不改。

## 理由

1. **漏洞比題目說的容易碰到。** 不必兩個資料夾都是連結：既有題目只要新增**一個**翻譯資料夾的連結（例如 `platform/en/challenge/door` 連到中文那一份，想先共用說明頁），單獨 stage 它，hook 就認不出題目而放行，CI 才以 PL-E07 變紅（讀碼，未實測）。B 的主要理由「要兩個都換才會發生」因此不成立。
2. **現況和已經寫下的要求不符。** 第四列（`dist`，兩個都是連結）讓保留名稱通過 hook，不符 AC-3「每個入口都拒絕 `dist`」；第二列不符 N33「index 還有它的東西就要驗證」。選 B 得同時替這兩條開例外，不只是加一句已知限制。
3. **不動 Y88。** `deriveSlugs` 的輸入與輸出照舊，在 `main()` 另加一個函式，把「恰好一層、index 模式是 `120000`」的 slug 併進去。`platform/challenge/s.md` 是一般檔案，不會被算進來。
4. **代價有限。** 估計 hook 約十餘行、驗證函式數行，另加約六個案例。平常的 commit 沒有這種一層的路徑，不會多呼叫 git。

### 實作條件

1. **只在 staged 清單裡有候選路徑時才問 git**：候選是 `platform/challenge/<x>` 與清單語系的 `platform/<L>/challenge/<x>`，後面沒有斜線。用 `git --literal-pathspecs ls-files -s -z -- <候選>` 取模式。被刪掉的連結不在 index，自然不算。
2. **不用 `lstat` 找題目**：`core.symlinks=false`（Windows 常見）時，連結在磁碟上是一般檔案，`lstat` 會漏（推論）；index 的模式不受影響。這種環境至少要拒絕，訊息可以是 LS1，不要求指名連結。
3. **連結的檢查要排在 LS1 之前**：`challenge-lint-staged.ts:105-111` 先用 `existsSync` 穿過連結找 `challenge.yaml`。外面那個資料夾沒有這個檔時，會先說 `incomplete challenge`，不說是連結。這一點選 B 也要做。
4. **驗證函式**：
   - 宣告資料夾是連結：只跑 `name` 與 `git`，後面都不讀。
   - 說明頁資料夾是連結：由 `git` 指名，不讀那份說明頁，也不把它底下的路徑交給 git；其他檢查照跑。
   - 兩種都有時一次指名全部。
   - 保留名稱仍然只印 NM4。
5. **文件**：D7 列舉的連結位置、GI4、N33 都要改；TB5 補上 hook 這一次 git 呼叫；覆寫表加一列，寫明 Y88 不變、hook 另有一個認題目的來源。
6. **案例**：
   - 新題目兩個都是連結（`newone`、`dist`）。
   - 只有宣告是連結。
   - 既有題目只新增一個翻譯連結。
   - 連結的目標改變（`M`）。
   - 刪除連結不可以被擋。
   - 一般檔案 `platform/challenge/s.md` 不算題目。
   - 連到 FIFO 所在的資料夾時不會卡住。

## 證據

| 事實 | 位置 |
|---|---|
| 宣告的比對要求 slug 後面還有字元，說明頁要求以 `/index.md` 結尾；認不出題目時直接 `exit 0` | `scripts/challenge-lint-staged.ts:46-47`、`:147-149` |
| `isInIndex` 已經認得資料夾本身，但只對認出來的 slug 執行 | 同檔 `:70-74`、`:96-103` |
| LS1 用 `existsSync` 穿過連結 | 同檔 `:105-111` |
| hook 用 `--name-only` 傳路徑，沒有模式；型別變更只看 `platform/challenge/` | `scripts/pre-commit.sh:588-590` |
| 只檢查 `challenge.yaml` 是不是連結，`lstat` 會穿過上層的資料夾連結；接著就讀宣告 | `scripts/challenge-validate.ts:301-307`、`.vitepress/challenge/declaration.ts:63-67` |
| 說明頁以 `existsSync` 尋找，之後直接讀 | `scripts/challenge-validate.ts:480`、`:486-489`、`:132` |
| 版面檢查在驗證之前，只在指令入口；它記下連結而不跟隨，但略過保留名稱 | `scripts/challenge-validate.ts:552-555`、`.vitepress/source-layout.ts:88-92`、`:18` |
| L1 沒有版面檢查，直接呼叫驗證函式 | `scripts/challenge-verify.ts:291-301` |
| 產生器的 `--staged` 只認 `challenge.yaml` 與 `index.md` 的完整路徑，看不到連結那一筆 | `scripts/generate-redirects.ts:515-521` |
| D7「no check reads or walks through it」；N7、N33；Y89 與型別變更的覆寫列 | `.proj.specs/0012-links-names-and-consent/traceability.md:54`、`:427`、`:453`、`:372-373` |
| AC-3 | 同資料夾 `spec.zh-TW.md:72` |
| Y88 的對照表 | `.proj.specs/0010-primary-locale-layout/traceability.md:2436` |

## 反對其他選項的最強理由

- **B**：驗證函式補好了，hook 卻不會為這些 commit 呼叫它；只連結一個翻譯資料夾就會漏，`dist` 也照樣通過，與 AC-3 牴觸。
- **C**：除了 B 的問題，hook 與 L1 還會繼續讀靶場外的檔案，直接違反 D7 與 ADR-0011 的方向。

## 另外回答

**(1) TQ9 的條件 1 與 4，以及和選項 A 的關係**

- **條件 1：`isInIndex` 的字面做到了，目的沒有完全達成。** 它包含資料夾本身（`:71-73`），也有注入案例（`tests/challenge-lint-staged.test.ts:252`、`:254`）。但決議寫明的顧慮是「認不出來而放行」，而認題目的 `deriveSlugs` 在它前面，新增的連結走不到這裡。
- **條件 4：字面做到了，案例太弱。** `tests/pre-commit-sh.test.ts:2131-2143` 用的是**既有**題目改成連結，舊檔案的刪除紀錄會帶出 slug。它只斷言沒有 `(removed)`，沒有斷言結束碼；完全沒有驗證也會通過。請補上「結束碼 1、指名連結」。
- **是同一件事的兩半。** 一半是「題目還在不在 index」，已完成；另一半是「這次 commit 碰到哪些題目」，尚未完成。選項 A 的 hook 部分就是補第二半。

**(2) L1 會不會經過連結讀檔**

- **會（讀碼）。** 它先用 `existsSync` 穿過連結，再由驗證函式讀宣告、`src/`、旗標與說明頁。
- 有 git 時，多半最後因 `beyond a symbolic link` 失敗，L1 只印 `validate failed: git`。找不到 git 時 `git` 檢查是 `not checked`，算通過；其他檢查也過的話，**L1 會通過**（推論）。
- **補驗證函式就涵蓋 L1 讀取內容的部分**，不必在 L1 加版面檢查。剩下 `challenge-verify.ts:295` 的 `existsSync` 只看存在與否；懸空的連結會得到 `challenge.yaml not found`，仍是失敗，但沒有指名連結，可以一併調整順序。
- L2 的探索只收真正的資料夾（`scripts/challenge-analyze.ts:94`），連結會得到 `could not discover`。

**(3) 說明頁的資料夾本身是連結**

| 入口 | 現在的反應 |
|---|---|
| hook，同一題還有認得出來的 staged 路徑 | 經過連結讀說明頁，再以 git 的原文 `beyond a symbolic link` 拒絕（推論，與第一列同理） |
| hook，只 stage 這個連結 | **通過**（讀碼） |
| `challenge:validate` | 一般名稱由 PL-E07 指名；保留名稱由 NM4 拒絕 |
| L1 | 經過連結讀；有 git 時失敗，找不到 git 時可能通過（推論） |
| `redirects:generate`、`pnpm build` | 一般名稱 PL-E07；保留名稱 NM5 |

**要一併處理**，它和宣告資料夾是同一個缺口。說明頁的 `index.md` **檔案**是連結則不放進這一題：0007 的 H24 規定型別變更不驗證，且有測試釘住（`tests/pre-commit-sh.test.ts:688-705`）。請列為已知限制，由 PL-E07 擋下；要改就另立問題。

## 題目有沒有錯漏

有：「要兩個資料夾都換成連結才會發生」不對，單獨新增一個翻譯資料夾的連結就會通過（讀碼，請作者補量這一列）；題目也沒有說明量到的是**新**題目，既有題目改成連結時，舊檔案的刪除紀錄會讓 hook 認得它。
