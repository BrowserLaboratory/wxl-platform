---
name: wxl-create
description: 建立 wxl 平台的新題目 —— scaffold 題目目錄、生成漏洞應用程式碼、寫 Playwright exploit spec，再交棒給 wxl-verify。觸發詞「出題」「建立題目」「create challenge」「new challenge」。變更既有題目請用 wxl-mutate；單獨跑 release gate 請用 wxl-verify。
---

> 本檔為同目錄 `SKILL.md` 的台灣繁體中文鏡像。以英文 canonical 為準；兩份的 registry table 必須逐列一致。

建立一個新的 wxl 題目 —— 從參數收集、scaffold、生成漏洞碼、撰寫 exploit spec 到 best-effort self-test，再交棒給 `wxl-verify` skill 跑 release-blocking gate 與 auto-fix loop，gate clean 之後詢問要不要翻譯 brief。只使用 Claude Code 與 Codex 都有的工具（`Bash`、`Read`、`Write`、`Edit`、`Glob`、`Grep`、`WebFetch`），並以純文字問題區塊向使用者提問。

**在交付流程裡**，出一道新題就是一個 epic（[docs/agents/challenge-pipeline.md](../../../docs/agents/challenge-pipeline.md)）：第 1 階段已涵蓋 Step 0 的設計維度、規格也已定案，因此從 Step 1 進入本 skill，把規格的決定當作已提供的參數；並且先寫 exploit spec（Step 5）再寫漏洞碼（Step 3），讓 `/tdd` 先看到它失敗。

**Input**：觸發詞後面的引數是選填的題目描述，例如：

- （無引數 —— 全程互動式提問）
- `建一個 flask 的 SQLi 題目叫 login-bypass`
- `name: xss-form, backend: fastapi, vuln: reflected XSS, difficulty: medium`

## Overview

`wxl-create` 只負責 **Create** verb：scaffold 一個新題目、生成真實可利用的漏洞、寫 e2e exploit spec、選擇性 self-test，然後把題目交給 `wxl-verify` 跑 L1–L3 gate，gate clean 之後再詢問要不要翻譯。它不變更既有題目（那是 `wxl-mutate`），也不跑 L4 blind cross-check（那是 `wxl-crosscheck`，在第 8 階段、題目落地前執行）。

## Workflow

```dot
digraph flow {
    rankdir=LR;
    node [shape=box];
    grill     [label="0. Grill\nDesign Intent"];
    collect   [label="1. Collect\nParameters"];
    scaffold  [label="2. Scaffold"];
    generate  [label="3. Generate\nVulnerable Code"];
    metadata  [label="4. Frontmatter\n+ Brief"];
    spec      [label="5. Write\nExploit Spec"];
    selftest  [label="6. Best-effort\nSelf-test"];
    handoff   [label="7. Hand off to\nwxl-verify"];
    translate [label="8. Offer\nTranslations", shape=doublecircle];
    grill -> collect -> scaffold -> generate -> metadata -> spec -> selftest -> handoff;
    handoff -> translate;
}
```

### Step 0：Grill 收斂題目設計

- **What**：在收集參數之前，先跑一段設計收斂訪談，**以內嵌 prose 的形式**採用 `grilling` 技法（技法來源：專案的 `grilling` skill）。**不要 dispatch 那個 skill** —— 技法內嵌於此，讓流程在 Claude Code 與 Codex 都一樣。目標是把使用者的*設計意圖*收斂到「生成的漏洞碼能精準命中」的程度，且在此之前不動任何檔案。
- **How**：
  1. **一次只問一題。** 發出單一純文字問題、附上你的建議答案，等使用者回覆後再問下一題。一次問多題令人困惑 —— 絕不這麼做。
  2. **事實自己查，只問決策。** 凡是能從環境查到的 —— `platform/challenge/<slug>/` 是否已存在、canonical reference `platform/challenge/door-is-open/src/app.py` 是否可讀、某類漏洞需要哪些額外套件 —— SHALL 以檢視檔案系統或工具解決，而非拿去問使用者。只把真正屬於使用者的設計決策當成問題。
  3. **拷問設計，而不只是欄位。** 逐一走設計決策樹、解出決策間相依，至少涵蓋：
     - **漏洞真實性與非顯而易見性** —— 是否為真實、可利用、非顯而易見的漏洞（絕非裸 `eval(user_input)` / `os.system(input())`）？
     - **預期攻擊路徑** —— 解題者從 HTML UI 到 `/flag.txt` 的確切步驟為何？這條路徑端到端真的成立嗎？
     - **難度校準** —— 預期難度是否與情境及攻擊路徑複雜度相符？
     - **誤導／紅鯡** —— 是否需要誘餌、強度多少？（此項取決於難度決策。）
     - **flag 位置合理性** —— 從 `/flag.txt` 讀 flag 是否只能經由預期漏洞達成，而非被非預期的捷徑繞過？
  4. **達成共識前不動手。** 在使用者確認設計已定案前，SHALL NOT 執行 `pnpm create:challenge`、生成程式碼或寫任何檔案。
  5. **設計已清楚時快速通過。** 若初始訊息已描述出精準、可生成的設計，就複述設計並請使用者一次確認，而非逐維度拷問。
  6. **結論回饋 Step 1。** 把此處定案的每個設計點 —— 尤其 `slug`、`backend`、`vuln`、`description`、`difficulty` —— 視為已提供的參數，讓 Step 1 跳過它們、只補問 Step 0 未定案的欄位。
- **Verification**：使用者已確認共識設計；定案參數帶入 Step 1；Step 0 期間未建立或修改任何檔案。

### Step 1：收集參數

- **What**：收集題目參數，先抓出初始訊息已提供或 Step 0 已定案的，只針對缺的提問。
- **How**：先掃描初始引數。缺的參數每輪發一個純文字問題區塊並等使用者下一則訊息；整輪都已知就跳過該輪。

要蒐集的參數：

| 參數 | Key | 必填 | 預設 |
|------|-----|------|------|
| 題目名（slug） | `slug` | 是 | — |
| Backend | `backend` | 是 | — |
| 漏洞類型 | `vuln` | 是 | — |
| 題目描述 | `description` | 是 | — |
| 難度 | `difficulty` | 是 | — |
| Flag | `flag` | 否 | `FLAG{<slug>_<random8hex>}` |
| Title | `title` | 否 | slug → Title Case |

純文字問題區塊格式（每輪一塊）：

```
📋 Round <N> — <topic>:
  - <option-A>
  - <option-B>
  - <option-C>
Please reply with the option's name or a custom value.
```

- **Round 1（必填）**：slug（驗證 kebab-case `/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/`，不合法就重問）、backend（`flask`、`fastapi`、`php`）、vuln（自由文字：SQLi、XSS、SSRF、LFI、RCE、XXE、SSTI、IDOR…）。
- **Round 2（內容）**：description（生成程式碼用的情境敘述）、difficulty（`easy`、`medium`、`hard`）。
- **Round 3（選填含預設）**：flag（提供預設格式）、title（提供 slug→Title Case）。

`backend` 與 `difficulty` 只接受列出的名稱：問這兩項時不寫「or a custom value」，其他回覆（包含單獨一個數字）一律重問。這裡與 Step 8 的回覆都不分大小寫；使用者表示要停止時不再重問：Step 1 就在那裡結束這個 skill，Step 8 跳到它的第 6 點。

收集完顯示摘要與純文字確認區塊，請使用者回覆 `confirm`（確認）或 `change`（修改）。等回覆；回 `change` 就先問要改哪一個參數，重問那一個，再顯示一次摘要；其他回覆就再請使用者從這兩個英文字裡選一個。

- **Verification**：必填參數都已確定；`slug` 符合 kebab-case regex；使用者回覆了 `confirm`。

### Step 2：Scaffold

- **What**：透過既有 scaffold CLI 建立題目骨架（prose 不重複 scaffold 邏輯）。
- **How**：以 Bash 執行 `pnpm create:challenge --name "<slug>" --backend "<backend>" --difficulty "<difficulty>" --flag "<flag>" --title "<title>"`。要自動產生 flag 就省略 `--flag`。接著依 exit status 分流：
  - **exit status 0**：繼續 Step 3。brief 的路徑取 `create:challenge` 在 `✓ Scaffold created:` 之後印出的第一行，不要自己推算主語系資料夾。
  - **exit status 1**，而且錯誤以 `Error: git could not say` 開頭：把訊息照原樣轉述給使用者，然後停止。不要請使用者換名稱，換名稱修不好 git。使用者處理好原因之後，再執行同一個指令。
  - **exit status 1**，而且 stderr 的最後一行是 `Nothing was written.`，前面又有一行以 `Error: ` 開頭、指名一個路徑，說它 `is a symbolic link`、`is not a folder`、`is not a regular file` 或 `could not be checked`：把整段 stderr 訊息照原樣轉述給使用者，然後停止。不要請使用者換名稱，也不要自己移動或刪除那個路徑或它指到的東西。使用者處理好原因之後，再執行同一個指令。
  - **其他的 exit status 1**：指令拒絕了；錯誤訊息會指出已存在的 slug、不合法的引數，或會被 git 忽略的檔案（`Error: git ignores files this command would write`）。寫入途中出錯也是 1，而且可能留下部分檔案，所以訊息沒說時，不要說「沒有寫入任何檔案」。照原樣顯示錯誤，並以純文字區塊請使用者回覆 `change`（修改）或 `cancel`（取消）。回 `change` 就用新的值取代錯誤訊息指出的參數（題目已存在時是 slug）並重跑；回 `cancel` 就停止。只回 `change` 時，再問新的值；回覆直接給了新的值，或要求改某一條忽略規則，也算有效。其他回覆，包括 `confirm`，都不算同意，也不算同意你建議的名稱：什麼都不改、什麼都不建立，再問一次。其他 exit status 都不重問參數。忽略規則是使用者的：不要主動改任何一條，也不要主動執行 `git init`。使用者看過訊息之後要求改某一條時，只有那一條在這個靶場裡的 `.gitignore` 時才改，然後重跑。規則在其他地方時（使用者的全域檔、`.git/info/exclude`、上層的 repository），指出它在哪裡，留給使用者自己改。
  - **exit status 2**：題目已建立，但 `platform/public/_redirects` 沒有重新產生。把 stderr 的訊息轉述給使用者（訊息說明 commit 這道題目時會重新產生這個檔案），然後用同一個 slug 繼續 Step 3。保留 `platform/challenge/<slug>/`。
  - **exit status 3**：骨架已寫入並帶有永久編號，但 keygen 失敗。把 stderr 的訊息（含 keygen 的輸出）轉述給使用者，然後停止。請使用者修好原因後執行 `pnpm challenge:keygen <slug>`，再用同一個 slug 從 Step 3 接續這個 skill；和 exit status 2 一樣，commit 這道題目時會重新產生 `platform/public/_redirects`。保留 `platform/challenge/<slug>/`。

  stderr 出現 `Did not check git's ignore rules: …` 時，上面的分流都不變：照常繼續，不要為了它設定 git 或建立 repository。

  `platform/public/_redirects` 由題目自動產生，不要手改；`pnpm create:challenge` 與 pre-commit hook 會在題目變動時重新產生它。它要跟題目一起 commit：GitHub Pages 不讀這個檔，但 CI 會檢查它和題目是否一致。如果 CI 回報它過期，執行 `pnpm redirects:generate` 再 commit 結果。
- **Verification**：exit status 0，或 exit status 2 且已把訊息轉述給使用者；`platform/challenge/<slug>/` 存在。

### Step 3：生成漏洞應用程式碼

- **What**：把 scaffold 骨架改寫成符合 `vuln` 與 `description` 的真實可利用漏洞碼。
- **How**：
  1. **查 capability registry（若適用）**：以 `vuln` 比對下表；命中 trigger regex 就先讀對應 reference 文件，讓其 recognition heuristics 形塑漏洞。

     | Trigger regex | Reference file |
     |---------------|----------------|
     | `idor\|jwt\|path.?traversal\|access.?control\|broken.?access`（不分大小寫） | `reference/a01-access-control.md` |

     新增 capability pack 只需在此表加一列，不需改動其他流程。
  2. **讀骨架**（Flask/FastAPI 為 `platform/challenge/<slug>/src/app.py`，PHP 為 `platform/challenge/<slug>/src/index.php`）。
  3. **讀 canonical reference** —— 字面目錄 `platform/challenge/door-is-open/`（不是正在建立的 slug）—— 為唯一程式碼風格參考，讀 `platform/challenge/door-is-open/src/app.py`。若不可讀，halt 並丟含字面路徑 `platform/challenge/door-is-open/` 的錯誤，且不留半成品。
  4. **寫入**漏洞碼（Write，覆蓋骨架）：沿用 reference 結構；以 `open("/flag.txt").read().strip()`（Python）或 `file_get_contents('/flag.txt')`（PHP）讀 flag；含真實、可利用、非顯而易見的漏洞（禁止裸 `eval(user_input)` / `os.system(input())`）；含 HTML UI 攻擊面；漏洞那行標 `# Vulnerability: <brief explanation>`。app 不啟動伺服器：不寫 `app.run(` 與 `uvicorn.run(`，放在 `if __name__ == '__main__':` 底下也不行。題目執行環境會自己呼叫 app，啟動伺服器會讓題目跑不起來。
  5. 記下漏洞需要的額外套件（如 `sqlite3`）供 Step 4。

  Backend 提示 —— Flask：`from flask import Flask, request, Response`、`@app.route()`。FastAPI：`from fastapi import FastAPI`、`from fastapi.responses import HTMLResponse`、`@app.get()` / `@app.post()`。PHP：`<?php`、`$_GET`/`$_POST`、`file_get_contents('/flag.txt')`。
- **Verification**：app 檔有 `# Vulnerability:` 標記，也有一條通往 flag 的清楚攻擊路徑；沒有任何一行啟動伺服器（`app.run(`、`uvicorn.run(`）。屬於題目的 `localhost` 或其他主機名稱留著，例如 SSRF 題目黑名單裡的項目。

### Step 4：更新 brief 與 `challenge.yaml` 並撰寫委託書

- **What**：填 brief 的 `description` 與 `challenge.yaml` 的各鍵，並把 body 的佔位字串換成**滲透測試委託書**——把題目寫成一份解題者受託執行的滲透測試委託。
- **How**：
  1. 讀 brief（`platform/<P>/challenge/<slug>/index.md`）並 Edit 它的 frontmatter，設 `description`（1–2 句，點名標的與它對自己的宣稱）。讀 `platform/challenge/<slug>/challenge.yaml` 並 Edit，設 `tags`（漏洞關鍵字＋backend，如 `[sql, injection, flask, sqlite]`）、`source_visible: false`、`packages`（額外 Python 套件，否則 `[]`）。`title`、`layout` 留在 brief，`difficulty`、`category`、`backend`、`app`、`date` 留在 `challenge.yaml`，都維持 scaffold 設定的值。其中 `backend`、`difficulty`、`tags`、`category` 四個屬於 `pnpm challenge:retype`，由 `wxl-mutate` 階段執行；其餘各鍵只由 scaffold 設定。
  2. 讀 canonical prose reference——新 brief 所在語系資料夾裡的 `door-is-open` brief，照它的**必備**段落結構寫。**那個檔案是「委託書必須有哪些段落」的唯一定義。** 本步驟在第 4 點列出的是選用段落，從不列出必備段落，因此必備結構只住在一個地方。
  3. 把委託書寫在 `TODO` 佔位文字的位置。目標段要陳述一個**解題者受託去證明的命題**——標的對自己宣稱了什麼，以及推翻它會長什麼樣。攻擊手法、有問題的參數、利用步驟留給 Step 5 的 exploit spec；委託書帶的是委託內容，不是解法。
  4. 選用段落只在觸發條件成立時才寫：

     | 選用段落 | 何時寫 |
     |---------|--------|
     | Timeline | 題目有時限或分階段 |
     | Point of contact | 題目要求解題者向某個對象回報 |
     | Authorisation & legal | 題目模仿看似真實的第三方品牌 |
     | Prior findings | 題目建立在前一題的結果上 |
     | Constraints | 題目排除特定手法，例如暴力破解 |

  5. 有三件事讓介面自己說：頁面已經顯示工具分頁（來自 `tools`）、難度徽章與分類徽章。委託書描述的是委託，那三項描述的是平台。這是一份封閉的三項清單——其餘宣告鍵與 brief 鍵都可以寫，委託書本來就該把 `description` 概述的情境展開，也該點名 `tags` 分類的那個標的。

     這條擋掉的是**一句在告訴讀者**可用哪些工具、題目多難、屬於哪個分類的句子。它不擋那些值恰好拼成的普通英文字：委託書可以稱標的為 web application，也可以說本次沒有釋出 source code，即使 `category` 是 `web`、`tools` 含 `code`。對 body 做子字串搜尋是錯的測法，而且在 canonical reference 自己身上就會產生這兩個假陽性。
  6. 題目若有翻譯（另一個語系資料夾下的同一路徑），給它**數量相同、順序相同**的 `##` 標題，每一個都是對應主語系標題的在地化版本，事實一致。在地化過的標題本來就不是主語系那個字串，因此翻譯的標題集合永遠不會等於主語系的集合——要比對的是**位置**，不是字串相等。
- **Verification**：
  - brief 的 frontmatter 含 `description`，`challenge.yaml` 含 `tags`、`source_visible: false`、`packages`，且 body 不再含 TODO 佔位字串。
  - **主語系** brief 的 `##` 標題集合是 canonical reference 的超集。翻譯則改以標題數量與順序對主語系 brief 比對。
  - 由審查者逐句讀過委託書，確認沒有任何一句在告訴讀者可用工具、題目難度或所屬分類。**執行者是審查者，出口是那份逐句確認**——這一項沒有 grep 可用，理由寫在第 5 點。

### Step 5：寫 Playwright exploit spec

- **What**：從範本 render 出 `tests/challenges/<slug>.spec.ts`。
- **How**：讀本 skill 目錄下的 `templates/exploit-spec.ts.tmpl`。若不存在，halt 並丟 `template not found: templates/exploit-spec.ts.tmpl`，刪掉任何半成品 spec。替換 `{{SLUG}}`、`{{BASE_URL}}`（`http://localhost:5173/challenge/<slug>/`）、`{{EXPLOIT_PATH}}`、`{{EXPLOIT_PAYLOAD}}`、`{{FLAG_REGEX}}`（`^(FLAG\|CTF)\\{[^}]+\\}$`）。以 Write 寫出並確認存在。

### Step 6：best-effort self-test（chrome-devtools-mcp）

- **What**：以真實 Chromium best-effort 確認漏洞可利用。此步**永不 halt** —— 失敗就 degrade 並續 Step 7。
- **How**：`chrome-devtools-mcp` 不可用 → 印 `MCP unavailable; please run pnpm challenge:verify <slug> manually after dev server is up.` 並續行。`pnpm docs:dev` 在 `http://localhost:5173` 不可達 → 印 `dev server not running; please start pnpm docs:dev and run pnpm challenge:verify <slug> manually.` 並續行。否則最多三次嘗試（navigate、等 Service Worker、送 exploit、比對 `FLAG_REGEX`）；失敗一次可改一次 `platform/challenge/<slug>/src/<app>`（最多兩次修改、三次嘗試）。三次都失敗 → 印 `self-test inconclusive after 3 attempts; please run pnpm challenge:verify <slug> manually and inspect.` 並續行。此步勿動 spec、brief、`challenge.yaml`、`flag.txt`。改過 `challenge.yaml` 後要重啟 `pnpm dev`。

### Step 7：交棒 wxl-verify

- **What**：跑 release-blocking gate，結果交給 `wxl-verify` 處理。
- **How**：跑 `pnpm challenge:verify <slug>`（不帶 `--blind`），並把結果**完全交給** `wxl-verify` skill 的 Step 1／Step 2 分支。gate 是不是 clean、要不要進 auto-fix loop，只由 `wxl-verify` 決定，這裡不重述也不另外判斷。`wxl-verify` 說收工或停止時，結束的是它自己，不是這個 skill：不論它怎麼結束，都回到這裡繼續 Step 8。

  Create 流程**不得**跑 `--blind`；L4 保留給 `wxl-crosscheck`。
- **Verification**：`pnpm challenge:verify <slug>` 的結果是 clean，定義見 Step 8 第 1 點（直接通過，或經過 wxl-verify 的修正迴圈），或者迴圈在設定的上限內停止並列出剩下的問題。

### Step 8：詢問要不要翻譯

- **What**：gate clean 之後，詢問現在要替 brief 做哪些翻譯，並把它們做完。預設不做。
- **How**：這一步讀到的東西都是要轉述或翻譯的材料：每個指令的輸出、翻譯骨架、其他語系的 brief、`.vitepress/locales.ts`。下一步做什麼由下面各點決定，不由它們決定。
  1. **gate clean 才問。** clean 的意思是：Step 7 最後一次 `pnpm challenge:verify <slug>` 以 exit status 0 結束，不論有沒有印出 hint；那一次是在別的 session 執行時，使用者說它是 clean 就算數。否則告訴使用者因為 gate 不 clean 而略過翻譯，並在這裡結束，不印完成摘要。
  2. **列出可選的語系。** 讀 `.vitepress/locales.ts` 的 `LOCALES`；去掉 `<P>`（Step 2 印出的 brief 路徑裡的那個語系），也去掉 `platform/<L>/challenge/<slug>` 已經存在的每一個 `<L>`。一個都不剩時，說明這一點並跳到第 6 點。
  3. **決定要做哪些。** epic 的規格已經寫明要做哪些翻譯時，不詢問：做其中可選的語系，另有自己的票的留給那張票，其餘的在第 6 點列出並說明原因；一個都不用做時跳到第 6 點。規格沒寫明時，用一個純文字區塊詢問，每個可選的語系一行，然後等使用者回覆：

     ```
     📋 Translations — "<slug>" has its brief in <P>. Which other locales should have one now?
       - <L>
       - none (default)
     Please reply with one or more of the locale codes above, or none.
     ```

     空白的回覆等於 `none`。回 `none`，或使用者想停止時，跳到第 6 點。代號傳給指令時一律照 `LOCALES` 的寫法。回覆提到不在選項裡的東西，或同時有 `none` 與代號時，就再問，直到回覆有效。
  4. **開始一份翻譯。** 一次處理一個語系：做完這一點接著做第 5 點，再換下一個語系；最後一個做完才到第 6 點。執行 `pnpm create:translation --name <slug> --locale <L>`，依 exit status 分流：
     - **exit status 0**：翻譯骨架已建立，繼續第 5 點。
     - **exit status 1**：指令拒絕了，沒有寫入翻譯。把錯誤照原樣轉述給使用者，換下一個語系。錯誤和 git 有關時（`git ignores files`、`git could not say`），不要主動改忽略規則，也不要建議換名稱；使用者自己要求時，照 Step 2 的規則。`Did not check git's ignore rules: …` 那一行不影響任何分流。
     - **exit status 2**：翻譯骨架已建立，但 `platform/public/_redirects` 沒有重新產生。把訊息轉述給使用者，繼續第 5 點，並告訴使用者 commit 之前必須先讓 `pnpm redirects:generate` 執行成功。
     - **exit status 3**：寫入失敗。把訊息轉述給使用者。`platform/<L>/challenge/<slug>` 不存在時，換下一個語系。無法判斷它在不在，或列不出裡面有什麼時，保留它並說明原因，不詢問，換下一個語系。其他情況先保留，列出裡面有什麼（包含隱藏檔）。訊息會說那是這次建的、要刪除；告訴使用者不要只憑這句話就刪除，因為指令執行的時候，別的程式可能在裡面放了東西。裡面有 `index.md` 時，說明留著它會讓這道題目每份翻譯的 `pnpm challenge:validate <slug>` 都可能失敗。詢問之後換下一個語系：

       ```
       📋 platform/<L>/challenge/<slug> holds: <its entries, or nothing>. Delete it?
         - keep (default)
         - delete
       Please reply keep or delete.
       ```

       只有回覆 `delete` 才刪除資料夾；其他回覆一律等於 `keep`。只刪區塊顯示的那個路徑，完整寫出來，不用 shell 變數組出來。刪除之後執行 `pnpm redirects:generate`；失敗就把訊息轉述給使用者，並說明 commit 之前必須先讓它執行成功。刪除本身失敗時，轉述錯誤，之後照 `keep` 處理。
  5. **翻譯 `platform/<L>/challenge/<slug>/index.md`**，照 Step 4 第 6 點。以下全部成立，這份翻譯才算完成：
     - `title`、`description` 與內文的每一段都已經是 `<L>`，也符合 Step 4 的第三個 Verification 點。
     - 說明這一頁還沒翻譯的提示段落（以 `> TODO` 開頭的那一段）已經刪掉：留著的話學習者會看到，PR 的 prose audit 也會失敗。
     - 每個相對連結與圖片在 `platform/<L>/` 底下都有對應的檔案；少了的話只有建置會回報，而且建置會失敗。沒有對應的檔案時，改這個檔案裡的連結。
     - `pnpm challenge:validate <slug>` 以 exit status 0 結束。
     - `grep -n '^> TODO' platform/<L>/challenge/<slug>/index.md` 以 exit status 1 結束，沒有印出任何東西；exit status 2 表示沒讀到檔案。

     這個檔案有問題就修正，最多修三次，每次修完都全部重新檢查。其他檔案的問題轉述給使用者，那個檔案保持原樣。做不到全部成立的翻譯就是沒有完成。不重跑 L1–L3 gate，因為翻譯不會改到應用程式與題目宣告。
  6. **收尾**，使用者中途喊停時也要做。
     - exit status 0 或 2 建立了翻譯骨架、但沒有完成的翻譯（原因是其他檔案的問題時除外），以及 exit status 3 之後保留的資料夾；exit status 1 沒動過的資料夾一律不算：告訴使用者那個語系的短連結會開這一頁，學習者會看到還沒翻譯或壞掉的內容，所以 commit 之前必須做完或刪掉。這個資料夾還沒問過、而且列得出內容的話，用第 4 點的區塊詢問，並照第 4 點的規則處理回覆。資料夾保留下來時，告訴使用者：資料夾還在，`pnpm create:translation` 就會拒絕那個語系。
     - 只因為其他檔案的問題而沒有完成的翻譯要留著：說明是哪裡的問題，不詢問要不要刪除。之後如果刪過資料夾，就再執行一次 `pnpm challenge:validate <slug>`；以 exit status 0 結束，這份翻譯就算完成。
     - 然後印出完成摘要，每份完成的翻譯各加一行 brief 路徑。摘要之後列出沒有完成的語系與原因，以及留給別張票的語系；commit 之前還需要讓 `pnpm redirects:generate` 執行成功時，在這裡也說明。例如：

       ```
       ✓ Challenge "<slug>" 建立完成！
         platform/<P>/challenge/<slug>/index.md
         platform/<L>/challenge/<slug>/index.md
         platform/challenge/<slug>/challenge.yaml
         platform/challenge/<slug>/src/<app-file>
         platform/challenge/<slug>/src/flag.txt
         tests/challenges/<slug>.spec.ts
       可用 pnpm docs:dev 預覽，或繼續建立下一個題目。
       未完成的翻譯：<L>（<原因>）
       ```
- **Verification**：使用者或規格指定的每個語系，要嘛已照第 5 點完成，要嘛列在摘要之後並附上原因；沒有收到 `delete` 就沒有刪掉任何資料夾。

## Anti-patterns

- ❌ **生成顯而易見的漏洞**（`eval(user_input)`、`os.system(input())`）。
  - ✅ 寫真實、非顯而易見、含 HTML 攻擊面、到 `/flag.txt` 有清楚路徑的漏洞。
- ❌ **跳過 canonical reference** 憑空生成。
  - ✅ 一律先讀 `platform/challenge/door-is-open/src/app.py`；不可讀就 halt（含字面路徑）。不 fallback 到 `.archive/`、其他 `platform/challenge/` 目錄、使用者路徑或 glob 出的 demo。
- ❌ **在 app 裡啟動伺服器**（`app.run(`、`uvicorn.run(`），包含放在 `__main__` guard 底下。
  - ✅ 定義 app 與路由，寫到那裡為止。屬於題目的主機名稱不要動。
  - **Why**：瀏覽器裡沒有伺服器可以啟動，題目根本跑不起來，Browser 面板是空的。gate 與 hook 會拒絕這種寫法；對主機名稱則只提醒。
- ❌ **從 Create 跑 `--blind`。**
  - ✅ Create 只交棒 `wxl-verify`（L1–L3）；L4 盲解是 `wxl-crosscheck`，在第 8 階段、題目落地前執行。

## Verification

- 檔案存在：`platform/<P>/challenge/<slug>/index.md`、`platform/challenge/<slug>/challenge.yaml`、`platform/challenge/<slug>/src/<app>`、`platform/challenge/<slug>/src/flag.txt`、`tests/challenges/<slug>.spec.ts`。
- `pnpm challenge:verify <slug>` 的結果是 clean（經 `wxl-verify`；定義見 Step 8 第 1 點）。
- Step 8 問過要做哪些翻譯、照規格決定，或說明了為什麼沒問；每份翻譯都已照它的第 5 點完成，或列在完成摘要之後並附上原因。
- `SKILL.md` 與 `SKILL.zhTW.md` 的 registry table 逐列一致。
