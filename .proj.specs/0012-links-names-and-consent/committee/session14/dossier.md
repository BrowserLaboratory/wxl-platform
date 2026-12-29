> 委員會第十四次會議的紀錄，逐字收錄，內容沒有改動。

# Epic 0012 委員會：第十四次會議（T-0096 的 test plan、TQ13–TQ16）

你是 wxl-platform 專案 epic 0012 設計委員會的委員（各自獨立作答）。你所在的資料夾是 repository 的唯讀副本，內容是票 T-0096 的 draft PR #143（3fde996）：只有 test plan、量測與問題檔，還沒有產品程式或測試。**只讀檔、不改檔、不執行會寫入的指令、不連網；只用讀檔與搜尋工具、只讀目前資料夾底下的檔案（相對路徑）。**

票 T-0096：新建的 flask 題目能在瀏覽器跑；gate（`challenge:verify`）與 hook 對同一份內容給同一個答案；`localhost` 只提示不擋，啟動伺服器（`app.run(`、`uvicorn.run(`）才擋。

## 先讀
- `.proj.tickets/0012-links-names-and-consent/T-0096-gate-and-hook-agree.md`
- `docs/reviews/test-plan-T-0096.md`（要定案的 test plan）與 `docs/reviews/test-plan-T-0096-challenge.md`（反方檢查與處置）
- `.proj.specs/0012-links-names-and-consent/review/T-0096-questions.md`（TQ13–TQ16）與 `review/measure-T-0096.md`
- `.proj.specs/0012-links-names-and-consent/traceability.md` 的 V1–V25、D21、VA1–VA5、"Server start"、"Canonical strings"、N45、N49–N51
- 現有程式：`scripts/challenge-analyze.ts`、`scripts/challenge-lint-staged.ts`、`scripts/challenge-verify.ts`、`scripts/challenge-utils.ts`、`scripts/challenge-keygen.ts`、`scripts/create-challenge.ts`
- 先前決議：`.proj.specs/0012-links-names-and-consent/committee/` 底下各 `decision-*.md`（第十三次把 `app`／`flag` 必須在 `src/` 底下交給 T-0099）

## 要決定的事
1. **TQ13**（A／B／C）、**TQ14**（A／B）、**TQ15**（A／B）、**TQ16**（A／B／C）。
2. **test plan 的標記列**要不要核准：★ 新規則（A3、A5、A9、G2）、◆ 放寬 hook（A7、H1、C2；注意小寫 `flag{…}`、`Ctf{…}` 之後也可以 commit）、✎ 改寫既有測試或文字（A4、A7、A8、H1、S1）。
3. **找反例**：這份 test plan 全部通過時，仍然可能出錯的實作。請至少舉三個你認為最危險的：哪一種寫錯方式、哪一列守不住、要補什麼案例。特別看：
   - gate 與 hook「同一個答案」（V9、H2、H3）：hook 讀暫存內容、gate 讀磁碟，`.fsignore`、`challenge.yaml` 各讀哪一份；
   - 式子在 CRLF、BOM、tab、註解、字串裡的行為，以及 `app` 不是 `.py`、backend 與副檔名不一致時；
   - 測試會不會讀到執行測試的機器的設定（git 設定、環境變數、語系、上游或靶場身分）——這個 epic 已經四次被委員抓到這類問題；
   - 只在上游執行的列（U1、S1）在靶場身分下是否安靜略過而不是失敗；
   - 第 8 階段 41 次 `claude -p` 的通過條件有沒有在執行前定死。
4. 規格有沒有因為這些決定要改的地方（列出列號與要補的句子）。

## 請交的回覆
台灣繁體中文，Markdown，精簡。

- 一張表：TQ13～TQ16 與「標記列」各一列：**票**、**一句理由**、**證據**（檔案行號；推論請標明）。標記列若有不同意的，指名是哪一列。
- **反例**：最多六項，每項寫寫錯方式、守不住的列、要補的案例、嚴重度（高／中／低）。
- **規格要改的地方**。
- 最後一句：這份 test plan 可以定案／補哪幾項之後可以。

只輸出回覆本身。
