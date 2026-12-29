# 委員 opus 的回覆：第二十一次會議（T-0099，PR #147）

實測都在拋棄式 clone（macOS，APFS，不分大小寫）做，已刪除。Linux 與 Windows 沒有量。

## W1、L1～L6

| 項 | 票 | 理由 | 證據 |
|---|---|---|---|
| **W1** | **在 epic 0012 內另開票，結案前完成**；不在這個 PR 修 | 事實成立，而且寫入點不只一個（見下表）。這個 PR 的規格沒有這一列，也沒有定稿的字樣，臨時加等於沒審過就擴大範圍。只列候選則會讓 epic 帶著「一個 PR 就能覆寫靶場外檔案」結案 | `scripts/challenge-keygen.ts:783-785`；**實測** |
| **L1** | 接受 | 沒有新 commit，也不會等，只是字樣是 git 的 | `review/stage-8-T-0099.md` 末節 |
| **L2** | 接受，列候選 | 以失敗結束，不會放行。規則問的是「是不是一般檔案」，沒有答錯。缺點是整棵樹驗證會停在那一題，後面的題目沒有結果（推論） | `scripts/challenge-validate.ts:420-421` 的 `readFileSync` 沒有 `try` |
| **L3** | 接受 | `pnpm build`、`pnpm dev` 都先跑 keygen，會先以 IR1 停下 | `package.json:28,30` |
| **L4** | 接受 | 第一行已說出真正原因，結束碼相同。多的那一行嚴格說是「沒有讀卻說沒有」，但今天讀不了的宣告也是這樣 | `scripts/challenge-numbers.ts:76-85`；`source-ref-commands.test.ts:211-220` |
| **L5** | 接受 | 回傳的是磁碟上的 `flag.txt`，沒有碰到別的檔案；符合 AF3 的觸發條件。`flag.txt/./`、`flag.txt/..` 仍是 AF3 | **實測**直接呼叫 `sourceRef` |
| **L6** | 接受 | 界限沒有超出決議：決議括號裡列的是開檔、去重、交給 git，三項都做到。gate 與 hook 呼叫同一個 `validateChallenge`、`analyzeChallenge`，傳的都是同一個 `app.ref`，所以字相同 | `challenge-lint-staged.ts:21-24,157`；`challenge-verify.ts:30-33,354`；`challenge-analyze.ts:298` |

### W1 的寫入點

| 寫入點 | 結果 |
|---|---|
| keygen：`runtime.wasm` 是連結（指到既有檔案，或還不存在的檔名） | **實測**：外面的檔案被覆寫或新建，印 `[done]` |
| keygen：`platform/public/challenge/<slug>` 是連結 | **實測**：寫進外面的資料夾 |
| keygen：題目叫 `dist`，`challenge.yaml` 是連結 | **實測**：外面的檔案被加上 `wasmModule`。一般名稱由 PL-E07 先擋。`pnpm build` 的 keygen 排在 `redirects:generate` 之前，所以名稱規則擋不到它 |
| keygen：`.vitepress/wasm/template.wasm` 是連結 | **實測**：外面的檔案被覆寫（`:424`、`:481`，`wasm-tools -o` 也是）。這個路徑被 git 忽略，但可以用 `git add -f` 帶進 PR |
| **`challenge:retype`：`src/app.py` 或 `challenge.yaml` 是連結** | **實測，安全審查與候選清單都沒有列**：兩種都改寫了外面的檔案，結束碼 0。它不跑版面檢查，也不經過 `sourceRef`；app 在 keygen 有機會拒絕之前就寫完了（`scripts/challenge-retype.ts:328,361`） |
| `generate-redirects` | 沒有問題：`refuseLinkedTarget` 先用 `lstat` 看（`:420-428`） |
| `create-challenge`、`create-translation` | 沒有發現：先跑版面檢查；後者用 `wx` 寫 |
| `fork-init` | 沒有發現：A0 先看固定路徑，rebrand 走訪時略過連結（讀碼） |

新票的範圍建議：keygen 的三個輸出位置（模組、宣告、範本）與 `challenge:retype` 的兩個，寫入前由靶場根目錄往下逐層 `lstat`，不合就停，什麼都不寫。字樣由委員會定稿。

附帶一件**讀取**方向的事（推論，沒有實測建置）：VitePress 用 `fs.copy` 把 `platform/public/` 複製到輸出，沒有任何檢查看裡面的連結。若部署時的打包會跟著連結走，就會公開建置機器上的檔案，和這張票是同一類後果。請新票一併量測，再決定要不要納入。

## R1 決議的落實

沒有發現不符之處。

- 字樣：用腳本從決議檔取出 AF1～AF8 的範本，和 `sourceRef` 的輸出逐字比對，`app`、`flag` 共 16 句全部相同（**實測**）。G11 的兩句與 IR1、IR2 是讀碼比對。
- 三個入口都經由 `declaredFiles` 呼叫 `sourceRef`；keygen 的判斷在 `[skip]` 之前（`challenge-keygen.ts:623-629` 對 `:634`）。
- 「不在」之後只有訊息用 `resolve(srcDir, ref)`，沒有再碰磁碟。
- 條件 1～9 的案例都在，但條件 1、2 在 keygen 只測了 `app`，見 R4。

## R2 程式

| 嚴重度 | 位置 | 問題 |
|---|---|---|
| 中（既有，歸 W1） | `scripts/challenge-retype.ts:328,361` | 沿著連結寫到靶場外，安全審查漏列 |
| 低（既有） | 同檔 `:274`、`:311` | `challenge.yaml` 或 `src/app.py` 是 FIFO 時會等（讀碼）。N51 沒有列這個指令，不算違反規格；併入新票即可 |
| 低 | `challenge-utils.ts` 的 `declaredFiles` | `flag:` 留空時 keygen 說「omitted」。委員會已確認過，只記錄 |

其他沒有發現：沒有找到繞過 `sourceRef` 的寫法，也沒有找到 ⛔ 清單以外會被無故拒絕的正常題目。

## R3 審查之後的修正

審查範圍之後的程式改動主要在 `b887ba4`（`declaredFiles`、`src` 是斷掉的連結、`.fsignore` 只問一次）；`722437f` 是 CI 紅過之後的修正。兩個 diff 都讀了，沒有需要退回的。`stateOf` 取代 `existsSync` 之後，`src` 是檔案或斷掉的連結時都由規則回答，和另外兩個入口一致。

## R4 測試守不住的 mutation

以下都**實測存活**。M1、M2、M4 一起套用後跑 `source-ref`、`source-ref-commands`、`challenge-analyze`、`challenge-keygen` 四個測試檔：318 過、0 失敗。M3 是在另一次多跑 `challenge-validate` 時套用的；那次的 2 個失敗都來自同時套用的另一個 mutation（用 `key in declaration` 判斷預設值）。

| # | 嚴重度 | mutation | 後果 |
|---|---|---|---|
| M1 | **中** | keygen：`flag` 是「不在」時，再用 `existsSync(resolve(srcDir, flag.ref))` 問一次 | 正是條件 1 要防的繞過。磁碟上 `straße.txt` 是指到靶場外的連結，宣告 `flag: STRASSE.txt`：改壞的 keygen 印 `[done]`，用了外面的檔案。現有案例只測 `app`（`source-ref-commands.test.ts:223`） |
| M2 | **中** | keygen：接受 `flag` 之後，開檔改回宣告的寫法 | 條件 2 的 mutation，只換成 `flag`。macOS 測不出來；Linux 的 CI 也抓不到（推論），因為 keygen 的 NFD 案例只有 `app`（`:258-268`） |
| M3 | 低 | 驗證：`flag` 是「不在」時，仍用宣告的寫法去讀長度 | `app` 的 STRASSE 案例抓不到；那一項仍會失敗，只是多讀了檔案 |
| M4 | 低 | `declaredFiles` 只把 `undefined` 當預設值，不含 `null` | keygen 對留空的 `flag:` 會改說「in challenge.yaml」 |

補法：`source-ref-commands.test.ts` 的 STRASSE 案例加一個 `flag: STRASSE.txt`，keygen 的 NFD 案例讓 `flag` 也用另一種 Unicode 寫法。這樣 M1、M2、M3 都有案例對應，程式不用改。

## 結論

PR #147 補上 M1、M2 的兩個 `flag` 案例（只加測試）之後可以合併；W1 連同 `challenge:retype` 在 epic 0012 內另開票，結案前完成。
