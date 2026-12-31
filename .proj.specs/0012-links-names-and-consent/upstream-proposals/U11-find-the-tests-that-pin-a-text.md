---
title: "只改文件或 skill 的票，也要先找出讀那些檔的測試，並在開 PR 之前跑整套"
target: CXPhoenix/harness-agile
status: sent
sent: 2026-12-31, by the master session
issue: https://github.com/CXPhoenix/harness-agile/issues/34
decided: 2026-12-31, the user chose to send it (relayed by the master session)
---

> 來自 [wxl-platform](https://github.com/BrowserLaboratory/wxl-platform)（採用 harness-agile 的專案）一個 epic 的回顧。證據的連結固定在 `ab336fd`。

## 問題

專案會用測試固定文件、skill 與 CI 設定裡的句子。只改文字的票容易認定「不必改測試」，而流程沒有要求在開 PR 之前跑整套，所以由 CI 才發現。

## 證據

一個 epic 裡，九張票有三張在 CI 紅過，原因都是本機只跑了相關的測試：

- 改 skill 的一句話，打破固定那一句的測試。計畫寫「不必改測試」，搜尋結果裡就有那個檔，沒有打開看（[T-0098:74](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.tickets/0012-links-names-and-consent/T-0098-fork-init-skill-consent.md?plain=1#L74)）。
- 把兩件事合成一個 CI 步驟，打破固定步驟內容的測試（[T-0101:87](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.tickets/0012-links-names-and-consent/T-0101-writes-stay-inside.md?plain=1#L87)）。
- 產生器多引用一個模組，打破另一個指令的測試（[T-0099:82](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.tickets/0012-links-names-and-consent/T-0099-app-and-flag-stay-inside.md?plain=1#L82)）。

第一個還有前因：那一句和舊規格的標準句相衝了十一個版本，兩輪對抗式審查都沒有列到。

## 建議的文字

**`docs/agents/workflow.md`，Stage 5**，放在 test plan table 之後：

```md
Before the plan is shown, search the tests for the path of every file the ticket will change, documents, skills and CI
workflows included, and open each hit. The plan lists every existing test that will change, or says that the search found none.
```

**Stage 9**，第一句之前：

```md
Run the whole suite once before the PR is opened, for a ticket that changes only text as well. Do not edit files or run Git
commands while it runs.
```

## 代價

- 每張票多跑一次整套。
