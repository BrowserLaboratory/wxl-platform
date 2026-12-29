**TQ9 投 A。** 其他動作已成功時，只剩多餘的 stash entry；第十五次決議要求印出訊息，未指定非零結束碼。**推論：**印 HK8 並維持原結束碼，可讓 commit 成立，也避免重試時再增加 entry。（`.proj.specs/0012-links-names-and-consent/review/T-0095-questions-2.md:7–10`；`committee/session15/decision-15.md:29`）

**TQ10 投 A。** 現行 `finish` 開始到忽略訊號之間有空隙，`on_signal` 此時會直接結束；問題檔記錄了資料遺漏，以及返回後善後正確的原型實測。（`scripts/pre-commit.sh:369–374,429–435`；`review/T-0095-questions-2.md:14–16`）

**落實檢查的問題：**

- **條件 1、11：**`cmp` 出錯只表示無法判定，HK3、HK6、HK7 卻可能宣稱檔案「已被改動」；B7 只寫「算不同」，缺如實訊息的斷言。另在 Node 無法啟動時，HK3、HK6 只印資料夾名稱，與決議要求的絕對備份位置未對齊；B10 反而將此列為預期。（`decision-15.md:23–26`；`traceability.md:245–247`；`prototype-T-0095-hook.patch:181–185,296–300`；`docs/reviews/test-plan-T-0095.md:61,64`）
- **條件 3：**B6 缺權限放回失敗的案例；原型會吞掉 `cp -p` 錯誤，之後可能刪除備份。B9 也未區分已取得 entry 後 `git stash list` 失敗與讀不到 `refs/stash`；此時 HK8 對 entry 狀態說得過於確定。HK9 稱暫存資料夾保有那些檔案的副本，但現有 hook 只另存一般檔案，B9 缺符號連結案例。（`decision-15.md:29`；`prototype-T-0095-hook.patch:118–129,181–183,243–256`；`scripts/pre-commit.sh:527–537`；`traceability.md:248–249`；`test-plan-T-0095.md:60,63`）
- **條件 3：**共用規則漏列 B6「index 不見」時應保留並印出 stash entry。（`decision-15.md:29`；`test-plan-T-0095.md:20,60`）

另依第十五次決議第 18 行，B10 的 ⚠ 標記仍漏填（`test-plan-T-0095.md:64`）。補正上述規格字串與 B6、B7、B9、B10，並寫入 TQ9、TQ10 的決議後，test plan 第 2 版可以定案。