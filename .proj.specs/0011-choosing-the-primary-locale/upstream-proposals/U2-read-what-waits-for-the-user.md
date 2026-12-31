---
title: "合併前必讀 PR 的「待使用者決定」，PR 描述固定有這一節"
target: CXPhoenix/harness-agile
status: sent
sent: 2026-12-31, by the master session
issue: https://github.com/CXPhoenix/harness-agile/issues/29
decided: 2026-12-28, the user chose to send it (relayed by the master session)
---

> 來自 [wxl-platform](https://github.com/BrowserLaboratory/wxl-platform)（採用 harness-agile 的專案）一個 epic 的回顧。「現行文字」取自這個 repository 的 `548c06c1de89856eaaae7b86cf4714d269878b78`；證據的連結固定在 wxl-platform 的 `601e67a`。

## 問題

流程沒有規定，合併的人在合併之前要看過這張票還有什麼在等使用者。做票的 session 與合併的 session 分開時，未決事項寫在 PR 描述與票檔裡，合併卻只看訊息與檢查結果。

## 證據

T-0086 帶著一個已知、還沒決定的缺陷合併：指令在一種情況下會叫人刪掉其實是原本就有的翻譯。

| 時間（UTC，2026-12-27） | 事件 |
|---|---|
| 03:58 | 票檔寫下「要使用者決定」與三個選項（[T-0086:457-465](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md?plain=1#L457-L465)） |
| 04:01:57 | [PR #119](https://github.com/BrowserLaboratory/wxl-platform/pull/119) 建立，描述裡已有「待使用者決定」 |
| 04:20:38 | 轉 ready |
| 04:21:08 | 合併，相隔 30 秒 |

- 合併的核對清單沒有提到這一項（[T-0086:490](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md?plain=1#L490)）。
- 修它另外花了一張票與一次 spec 修訂（[T-0090:209-213](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0090-translation-target-unknown.md?plain=1#L209-L213)）。
- 同一個 epic 還有一次：審查原文沒有跟著 PR 進去，合併後才補（[T-0088:612](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md?plain=1#L612)、[T-0088:625](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md?plain=1#L625)）。

## 建議的文字

**`docs/agents/workflow.md`，Stage 9**，放在最後一段之前：

```md
**Before merging**, whoever merges reads the change description and the ticket, not only a message about them, and confirms:

- The description has a section naming what waits for the user, even if it says "nothing". An open item in it stops the
  merge until the user answers it or says that it can wait.
- The review reports the ticket links to are committed.
- The record of the merge says that both were read.
```

**`tw-emoji-pr-note` 的 PR Format**（兩棵 skill 樹），在「變更內容」之後加一節：

```md
## ❓ 待使用者決定
<!-- 還在等使用者回答的事，每項附選項與代價；沒有就寫「無」 -->
- <Open decision, or 無>
```

## 代價

- 每個 PR 多一節，多數時候寫「無」。
- 有未決事項時合併會停下，使用者不在時要等。使用者可以事先說哪一類不必等。
