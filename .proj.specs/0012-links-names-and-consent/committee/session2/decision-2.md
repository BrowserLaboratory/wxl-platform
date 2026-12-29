> 委員會第二次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑；這一份沒有出現。提問見 [`questions-1.md`](../questions-1.md)。

# Epic 0012 委員會決議：第二次會議（spec 階段的 Q1～Q7 與 R1～R8）

日期：2026-12-29。材料：spec 草稿的 commit `014cd12`（`committee/questions-1.md`、`review/measure-server-start.md`、`traceability.md`）。委員與執行方式同第一次會議（`decision.md`）。這次只有一輪：五位各自作答，主席的票寫於讀到其他人之前；各題的票相同或只差在補充，所以沒有再開討論輪。所有委員都只讀檔，沒有執行。

## Q1～Q7

| 題 | 決議 | 票 | 委員補充，一併成為決議 |
|---|---|---|---|
| **Q1** 啟動伺服器的寫法怎麼界定 | **A，加修正**：只看宣告的 app 檔、只限 flask 與 fastapi；一行去掉縮排後以 `app.run(` 或 `uvicorn.run(` 開頭就擋；**同一行的 `if __name__ == '__main__': …app.run(`／`uvicorn.run(` 也要擋**（單雙引號都算，冒號後可先有以分號結尾的敘述）。整行註解不中 | A：主席、astra、neon；A＋同行 guard：opus；D（再排除字串）：sol | (1) 草稿的樣式抓不到量測裡寫成單行的 `v-uvicorn`、`v-otherguard`，題目對這兩個樣本的描述要更正（opus、sol）。(2) 診斷文字不可說「每個請求都會失敗」，因為靜態樣式也會命中永遠不執行的分支與多行字串；改成符合靜態偵測確定程度的說法（astra、sol）。(3) 定稿前補量一題「fastapi 樣板只加 `import uvicorn`、不呼叫 `run`」：若一樣 503，原因是 import 失敗，診斷要叫人連 import 一起拿掉，spec 也不可寫成「量到 `uvicorn.run(` 會弄壞題目」（opus、neon）。sol 的「排除字串」未採納：多行字串的誤擋列為已知限制 |
| **Q2** 被 git 忽略的既有題目，`challenge:validate` | **A，算失敗** | 5：0 | 訊息要寫怎麼處理：改名、改忽略規則，或把不該打包的檔案寫進 `src/.fsignore`（opus、neon）。README 寫明：指定單題時不跑整棵樹的編號檢查，有本機草稿的人要看整批輸出（opus、astra）。hook 只驗 staged 的題目，「L1 與 hook 一致」以同一份內容為前提（sol） |
| **Q3** 既有題目檢查哪些檔案 | **B，加範圍**：宣告、存在的說明頁，加上 keygen 實際會打包的每個 `src/` 檔案（套用與 keygen 相同的 `.fsignore` 排除規則），**並明列 app、flag 與存在的 `src/.fsignore`** | 5：0（opus、astra、sol、neon 都要求補 `.fsignore`） | 分析器呼叫 `scanSrcDirectory` 時沒有傳 `.fsignore` 的規則，不可照抄（opus）。`src/` 裡有連結資料夾時先指名那個連結，不把連結底下的路徑交給 git（opus） |
| **Q4** `create:translation` 也問 git | **A，要** | 5：0 | 保證只限新寫入的那一份說明頁；整題仍由 `challenge:validate` 檢查（astra、sol）。訊息依指令分開寫：翻譯不能「換一個名稱」（opus）。git 檢查排在寫入前最後一關，在既有三個拒絕點之後（neon） |
| **Q5** 沒有引號的地方怎麼跳脫 | **A**：只跳脫集合裡的字元，`"` 與 `\` 照舊 | 5：0 | spec 要明列第三種既有形式（`escapeName`、create-wxl 的 `inPath`：不加引號但跳脫 `"` 與 `\`）維持原樣，否則照草稿的 D18 實作會改掉它並弄壞 `tests/unit/site/redirects.test.ts:980`（astra、neon） |
| **Q6** create-wxl 的 `hasControlChar` | **A，跟著集合變大** | 5：0 | 替代說明的用詞改成涵蓋整個集合（例如「控制字元或看不見的格式字元」），並列進標準字串與被覆寫的契約；`jsonValue` 同步（opus、sol） |
| **Q7** wxl-create 的「不可寫死 localhost」 | **A，範圍擴大**：F6 一起改兩棵樹四份 wxl-create 的所有相關句子，**包含 Step 7「結束碼 0 但有警告就進自動修正」與 Step 8「有警告不算 clean」**，以及兩棵樹的 wxl-verify（「移除或取代」那一句） | 5：0（opus、astra、sol、neon 都要求擴大） | 用詞照「不要啟動開發伺服器；屬於題目的主機名稱不要動」，不寫「不是題目的一部分才拿掉」，後者仍在邀請 agent 去拿（opus、astra）。中文版缺英文版的一句驗收，同步補齊（opus、neon） |

## R1～R8

| 項 | 決議 | 票 | 修正 |
|---|---|---|---|
| **R1** 名稱規則的入口清單 | 同意 | 同意 3（主席、opus、neon）；要修改 2（astra、sol） | 排除三個指令的理由改寫：`challenge:retype` 會寫入宣告並可能呼叫 keygen，所以不能說它們「不建立任何東西」；改成「它們成功不代表題目可發布」（astra、sol 指出的事實，主席採納）。sol 要把 `retype` 列為入口、astra 要加 `docs:build`：未採納（後者見 R8） |
| **R2** A0 一次列出所有壞路徑 | 同意 | 5：0 | 「舊訊息不再可達」限於預查之後路徑狀態沒有改變的情況（sol） |
| **R3** 暫存路徑上的連結改為拒絕 | 同意，加修正 | 同意但要修改 4（opus、astra、sol、neon）；同意 1（主席） | L9 寫明是「讀得到的一般檔案」才清掉；暫存路徑是讀不到的一般檔案或狀態不明時，照 D8 由 A0 拒絕。清除只在正式執行、該檔確實要改寫時發生，`--dry-run` 不刪，預覽的動作清單要列出這項刪除 |
| **R4** `toJS()` 也會印警告 | 同意，加修正 | 5：0（opus、neon 要求列清單） | D19 附上完整的呼叫點清單（opus、neon 各列了一份，以實際搜尋為準）；現有已是 `silent` 的呼叫維持，規則寫成「`error` 或 `silent`」 |
| **R5** `challenge:verify --json` 多 `hints` | 同意 | 5：0 | 「其餘逐位元組不變」的說法要與 D17 的跳脫規則一致（astra） |
| **R6** 不在跳脫範圍內的輸出 | 同意，加修正 | 5：0（astra、neon 要求修正） | hook 自己會直接印出工作目錄或 index 裡的路徑（`scripts/pre-commit.sh` 的 `$path`），以及含 `TMPDIR` 的暫存位置；這些要列進出口清單並跳脫，草稿 X21「都是常數」不成立 |
| **R7** 代價問題與 `accept`／`none` | 同意，加修正 | 同意 2（主席、neon）；要修改 3（opus、astra、sol） | 答案字樣 `accept`／`none` 保留。問句修正：說清楚變的是「根網址提供的語系」，不是網址本身，且學習者仍可能依語系偏好看到翻譯（astra、sol）；補一條「`fork:init` 不檢查有沒有缺說明頁」（opus）；`none` 只取消這次的主語系變更，其他已同意的設定照舊（astra）。最後的字樣由 F4 的執行驗證確認 |
| **R8** `pnpm docs:build` 單獨執行不拒絕 `dist` | 同意 | 3：2（同意：主席、opus、neon；反對：astra、sol） | 少數意見：第一次決議說「建置拒絕」，`docs:build` 是 README 列出的建置指令，成功卻少一頁仍是缺口；astra 指出 `.vitepress/config.mts:38-47` 已有共用的預查位置可用。多數理由：兩個主機與本機流程都跑 `pnpm build`，上游 CI 在 `docs:build` 之前先跑 `challenge:validate`。spec 與 README 要明寫這個例外 |

## 委員指出的草稿問題（交給 spec 作者修正，不是表決）

1. V7 的例子與程式不符：`flag{abc}`、`Ctf{a}` 短於 12 字元的下限，L1 會拒絕（opus、sol）。
2. V10「each says what it read」沒有對應的標準字串，又與 V11 的逐位元組不變衝突（opus）。
3. D24 與 D25 不一致（見 Q7 的決議）。
4. `uvicorn.run(` 的結論寫得比證據強（見 Q1 的決議）。
5. 轉送外來文字時保留 LF，與「LF 在跳脫集合裡」及 E7、E8 矛盾；要明確決定有沒有「轉送診斷的換行」這個例外（astra）。
6. C10 要求 B 模式下說明頁完全不變，但正常的 `--rebrand` 會改寫符合條件的說明頁；第一次決議 D4 禁止的只是語系操作（astra）。
7. TB5 漏了 OQ-040 的那一句（astra）。
8. N33 要求 hook 對未追蹤、被忽略的題目給出與驗證器相同的結果，但 hook 只選 staged 的路徑（sol）。
9. HK3 仍用「your version」，第一次決議 D3 禁用；請明定只限 W3 或一併改掉（sol）。**主席裁定：一併改掉**，D3 的理由（不推測是誰改的）對 HK3 同樣成立。
10. D18 的「共用跳脫函式」與 create-wxl 單檔打包 `fork-init.ts` 的限制衝突：要明定是改打包流程一併帶入相依檔，還是像 `LOCALES` 那樣在 `fork-init.ts` 留一份由測試比對相等的副本（neon）。**這是設計選擇，請作者附選項與代價，列入下一批問題。**
11. `challenge:analyze` 有發現時結束碼改成 1 是新增的規範內容，沒有列進 R（opus）。**請作者列入下一批問題，或維持現在的結束碼。**

## 主席的說明

- 15 項裡 13 項全票或只差在補充；R1、R8 有不同意見，照多數。主席在這次會議沒有改票。
- 委員指出材料本身的錯誤有十多處（行號偏移、樣本描述不符、漏列的檔案），都已列在上面；這些是讀檔發現的，作者修正時請以程式為準並自行驗證。
