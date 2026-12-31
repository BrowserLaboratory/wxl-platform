---
title: "mutation 與判定腳本的結論只能來自執行；「同義」要證明"
target: CXPhoenix/harness-agile
status: sent
sent: 2026-12-31, by the master session
issue: https://github.com/CXPhoenix/harness-agile/issues/33
decided: 2026-12-31, the user chose to send it (relayed by the master session)
---

> 來自 [wxl-platform](https://github.com/BrowserLaboratory/wxl-platform)（採用 harness-agile 的專案）一個 epic 的回顧。證據的連結固定在 `ab336fd`。

## 問題

coverage report 用 mutation 證明測試抓得到錯，但流程沒有說結果怎麼判。作者會把「沒有測試變紅」解釋成「改了也沒差」，也會把本來就壞掉的測試當成抓到。自己寫的判定腳本有同樣的問題。

## 證據

- 一張票把 9 種 mutation 判成同義，寫成「沒有存活」；其中一種是真的缺陷（[mutations-T-0097.md:9](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.specs/0012-links-names-and-consent/review/mutations-T-0097.md?plain=1#L9)）。
- 一張票說 31 種都被抓到，其中幾種變紅的案例在沒有改壞時也會失敗（[mutations-T-0099.md:10](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.specs/0012-links-names-and-consent/review/mutations-T-0099.md?plain=1#L10)）。
- 一張票把存活的說成等價，審查者找到會不同的情況（[T-0100:99](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.tickets/0012-links-names-and-consent/T-0100-hook-finds-its-stash-entry.md?plain=1#L99)）。
- 一張票自己列的 56 種全部變紅，別人照使用者的用法再列，找到四種存活（[T-0101:102](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.tickets/0012-links-names-and-consent/T-0101-writes-stay-inside.md?plain=1#L102)）。
- 判定 agent 執行紀錄的腳本，第一版把好幾種違反判成符合（[T-0098:101](https://github.com/BrowserLaboratory/wxl-platform/blob/ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c/.proj.tickets/0012-links-names-and-consent/T-0098-fork-init-skill-consent.md?plain=1#L101)）。

五張票都在審查時才發現，不是作者自己發現。

## 建議的文字

**`docs/agents/workflow.md`，Stage 5**，放在 coverage report table 之後：

```md
**Mutation results.** A verdict in the table comes from a run, never from reasoning. First run the suite unchanged and see it
green; then record, for each mutation, the case that turned red. A mutation that no case notices is recorded as
*survived*. It becomes *equivalent* only with the inputs that were tried and gave the same output, a line feed, a tab and
machine-readable output among them where the code prints. List mutations from how the command is used, not from the tests. A
script that judges runs is itself tested first, on at least one sample of every violation it is meant to find.
```

## 代價

- 清單會多出「存活」的項目，要補案例或寫明理由。
- 判定腳本要先準備違反的樣本，約多半天的工作。
