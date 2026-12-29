# Epic 0012 委員會決議：第二十一次會議（T-0099 的 PR #147：待決定的事項、合併前的審查）

日期：2026-12-29。材料：PR #147（`5b1eb19`，已轉 ready，CI 十項全綠）。

**出席**：主席（Fable）、opus、astra、sol 四位，一輪。neon 沒有輸出（行程結束後檔案仍是 0 位元組），缺席。opus 在拋棄式 clone 實測（macOS，APFS，不分大小寫）；astra、sol 只讀碼。主席另外做了獨立核對，結果在最後。Linux 與 Windows 沒有委員量過。

| 項 | 決議 | 票 |
|---|---|---|
| **W1** keygen 沿連結覆寫靶場外的檔案 | **在 epic 0012 內另開票，結案前完成**；不在這個 PR 修。範圍比作者回報的大，見下面「新票」 | 4：0 |
| **L1** 已追蹤的檔案變成 FIFO 時由 `git stash` 擋下、印 git 的話 | 接受；N51 的句子補上這個例外（sol），第 8 階段的紀錄不可把這些案例算成驗證了 IR1 的字樣（astra） | 4：0 |
| **L2** 讀不了的 `flag` 或說明頁，驗證以未處理的錯誤結束 | 接受為已知限制，列候選（整棵樹驗證會停在那一題，後面的題目沒有結果；opus 推論） | 4：0 |
| **L3** 只跑 `docs:build` 時 `challenge.yaml` 是 FIFO 仍會等 | 接受為範圍外；`pnpm build`、`pnpm dev` 都先跑 keygen，會先以 IR1 停下 | 3：1（sol：epic 內另開票） |
| **L4** 整棵樹驗證時多印一行「沒有 `number`」 | **在這個 PR 修**：沒有讀到宣告就不說它沒有 `number`（保留讀不了的狀態，或不印那一項衍生訊息） | 3：1（opus：第一行已說出原因，今天讀不了的宣告也是這樣） |
| **L5** `flag.txt/.` 被接受 | 接受；符合第二十次決議 AF3 的界線（`flag.txt/./`、`flag.txt/..` 仍是 AF3，opus 實測） | 4：0 |
| **L6** 部分訊息與標籤仍印宣告的寫法 | 接受，明文追認這個界限：磁碟上的名稱用於開檔、去重、交給 git（第二十次決議括號裡列的三件事），文字與標籤可以保留宣告的寫法。gate 與 hook 呼叫同一組函式、傳同一個值，字相同 | 4：0 |

## 合併前要完成

1. **直接呼叫分析函式時，先判斷再掃描**（astra、sol 各自指出，中）：`analyzeChallenge` 先掃描 `src/`（掃描會跟著連結並讀檔），之後才處理拒絕；而且只判了 `app`、沒有判 `flag`。指令與 L2 有前置驗證，所以走不到，但核准的 test plan（A1）要求直接呼叫也成立，D21 也這樣寫。改成兩個值都先判、被拒絕就不掃描；補直接呼叫的案例。
2. **`src/` 不存在時也要先跑字串規則**（astra，中）：`challenge-analyze.ts` 在 `src/` 不存在時提前返回，同時有 AF1～AF4 的問題時，分析和另外兩個入口的答案不同，違反判斷順序。
3. **含 NUL 的值**（astra 讀碼；主席實測成立）：`x\0y/../flag.txt` 被化簡成 `flag.txt` 而接受，規格寫的是「含 NUL 就是不在」。字串階段先看原始值有沒有 NUL。補一例。
4. **L4**（見上表）。
5. **只加測試**：
   - keygen 的 `flag`（opus 實測存活的 M1、M2）：`flag` 是「不在」時再用宣告的寫法問磁碟一次，四個測試檔 318 過、0 失敗；接受 `flag` 之後開檔改回宣告的寫法也存活。`source-ref-commands.test.ts` 的 STRASSE 案例加一個 `flag: STRASSE.txt`；keygen 的 NFD 案例讓 `flag` 也用另一種 Unicode 寫法。
   - 連結與 Unicode 別名交叉（sol）：以另一種正規化寫法比上的那一層是連結時仍是 AF5。
   - 附檔名稱含反斜線時，實際開檔的路徑也要驗（sol）：現有案例只比顯示的名稱。
   - keygen 遇到連結時「沒有讀」的證據（astra）：連結指到 FIFO，在時限內以 AF5 結束。
   - `STRASSE.py` 的案例照第二十次決議條件 1 先用探測檔判定檔案系統（astra）。
6. **文字**：G11 的入口範圍改準（分析在缺少 `app` 時先以必填欄位拒絕，到不了 `app.py` 的預設值；astra）；PR 描述第 10 行把 L1 與 hook 都寫成「指名連結」，其實 L1 只印失敗的檢查名稱、hook 才印全文（astra）；N51 補 L1 的例外；code review 的紀錄更新到實際修正後的 head，並寫明 `b887ba4` 沒有獨立審查者、由本次會議的三位委員讀過 diff。
7. **回報時附證據**：Linux 的 CI job 裡大小寫與 NFC／NFD 的案例實際執行與略過的數目（第二十次決議的提醒）；31 種 mutation 的逐項清單（astra、sol：紀錄只有分組數量）。
8. **新票**（請在這個 PR 加票檔與 `tickets.md` 的列；下一個編號，確認不與別的分支撞號；epic 0012，結案前完成）：**寫出去的檔案不經連結寫到靶場外**。
   - keygen 的寫入點（opus 全部實測；astra、sol 讀碼同）：`platform/public/challenge/<slug>/runtime.wasm` 是連結（指到既有檔案或還不存在的檔名）；`platform/public/challenge/<slug>` 是連結；`.vitepress/wasm/template.wasm` 是連結（含備援的 `copyFileSync` 與 `wasm-tools -o`；這個路徑被 git 忽略，但可以用 `git add -f` 帶進 PR）；題目名稱是版面檢查略過的保留名稱（如 `dist`）而 `challenge.yaml` 是連結時，宣告的寫回會改到外面的檔案（`pnpm build` 的 keygen 排在 `redirects:generate` 之前，名稱規則擋不到它）。
   - **`challenge:retype`**（opus 實測；安全審查與候選清單都沒有列）：`src/app.py` 或 `challenge.yaml` 是連結時改寫了外面的檔案，結束碼 0；它不跑版面檢查、不經過 `sourceRef`（`scripts/challenge-retype.ts:328,361`）。同一支指令在 `challenge.yaml` 或 `src/app.py` 是 FIFO 時會等（讀碼）。
   - 建議的做法：寫入前由靶場根目錄往下逐層 `lstat`，不合就停、什麼都不寫。**訊息字樣由委員會定稿**，作者先回報草稿，不要寫進規格就當定案。
   - 要先量再決定要不要納入：VitePress 建置時把 `platform/public/` 複製到輸出，裡面的連結會不會讓部署公開建置機器上的檔案（opus，推論、沒有實測）；外部工具寫 `.opt` 的連結行為（astra，推論）。
   - `create:challenge` 之後會呼叫 keygen，承接同一個問題。`generate-redirects`、`create:translation`、`fork:init` 三位委員都讀過，沒有找到同型的缺口。
   - 新票會動 `scripts/challenge-keygen.ts`（與 T-0097 改同一批檔案）、可能動 `scripts/challenge-retype.ts`：排程由 master 決定，不可與 T-0097 同時進行。

## 主席的說明

- 三位委員都確認：定稿字樣逐字進了程式（opus 用腳本比對 `app`、`flag` 共 16 句）；三個入口經由同一個函式；keygen 的判斷在 `[skip]` 之前；「不在」之後沒有再碰磁碟；沒有找到 ⛔ 清單以外會被無故拒絕的正常題目。
- **主席的獨立核對**（`5b1eb19`，macOS、APFS）：直接呼叫規則試了十五種邊界寫法，答案都符合第二十次決議；另外實測到條件 3 的 NUL 問題。七個相關測試檔 477 過、4 略過（要先放進 `.vitepress/wasm/` 的範本，keygen 的指令案例才會跑；沒有範本時那一組在 `beforeAll` 失敗而不是略過，這一點請作者在測試檔或 platform-notes 寫明）。十三種自寫 mutation：十二種變紅；「候選不只一個時任取一個」在 macOS 沒有變紅，因為對應的案例只在區分大小寫的檔案系統執行（`source-ref.test.ts:218`），要靠 Linux 的 CI job 守住——這正是條件 7 要作者附上執行數目的原因。
- W1 的少數意見沒有：四票一致。它不是 T-0099 造成的，但和這個 epic 的主題是同一件事；不排進 epic 的話，epic 會帶著「一個 PR 就能讓建置改寫靶場外的檔案」結案。新增這張票改變了拆票，主席依使用者「epic 0012 的問題都由委員會決定」的指示定案並列給使用者看。
- L4 的少數意見（opus）與 L3 的少數意見（sol）留在這裡。
- 定案程序：作者完成條件 1～8 後回報 head、各項結果與條件 7 的證據；主席獨立核對後合併，不再開會，除非出現新的設計選擇。
