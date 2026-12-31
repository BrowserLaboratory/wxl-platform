---
title: "`/tdd` 的單位從「一個測試」改成「一個行為」"
target: CXPhoenix/harness-agile
status: sent
sent: 2026-12-31, by the master session
issue: https://github.com/CXPhoenix/harness-agile/issues/28
decided: 2026-12-28, the user chose to send it (relayed by the master session)
---

> 來自 [wxl-platform](https://github.com/BrowserLaboratory/wxl-platform)（採用 harness-agile 的專案）一個 epic 的回顧。「現行文字」取自這個 repository 的 `548c06c1de89856eaaae7b86cf4714d269878b78`；證據的連結固定在 wxl-platform 的 `601e67a`。

## 問題

`/tdd` 要求一次一個測試，每個測試回應上一個循環學到的事。test plan 卻常是一張輸入表：同一個行為有十幾個只差輸入的案例。第一個案例帶來程式之後，其餘一加入就是綠的，「先紅」對它們沒有意義。結果是每張票都要記一次偏離，計畫裡的「先紅」也不準。

## 證據

一個 epic 裡連續三張票都這樣偏離：案例事先一起擬好，再逐一加入。

| 票 | 紀錄 | 逐案例的列數 |
|---|---|---|
| T-0086 | [T-0086:230-231](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md?plain=1#L230-L231) | 156 列：38 紅、118 守門 |
| T-0087 | [T-0087:261-262](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0087-create-wxl-asks-the-primary-locale.md?plain=1#L261-L262)，接受為偏離 [T-0087:540](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0087-create-wxl-asks-the-primary-locale.md?plain=1#L540) | 132 列：26 紅、26 原定先紅但已綠、80 守門 |
| T-0088 | [T-0088:334](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md?plain=1#L334)，接受為偏離 [T-0088:609](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md?plain=1#L609) | 199 列：28 紅、103 原定先紅但已綠、68 守門 |

- 原始紀錄：[tdd-T-0086.md](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0086.md)、[tdd-T-0087.md](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0087.md)、[tdd-T-0088.md](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/review/tdd-T-0088.md)。
- 這三張票裡，由紅綠循環找到的產品缺陷有紀錄的只有一個（[T-0086:233](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0086-create-translation-command.md?plain=1#L233)）。
- 真正證明案例有用的是另外兩件事：把完成的測試放回舊程式會紅（T-0087 有 137 個、T-0088 有 181 個），以及指名的 mutation 會讓它轉紅。

限制：這是一個 repository、一個 epic 的觀察，都由 agent 執行。

## 建議的文字

**`.claude/skills/tdd/SKILL.md` 與 `.agents/skills/tdd/SKILL.md`，「Rules of the loop」**

現行：

```md
- **One slice at a time.** One seam, one test, one minimal implementation per cycle.
```

改成：

```md
- **One slice at a time.** One seam, one behavior, one minimal implementation per cycle. The first case of a behavior is written alone and seen red.
- **More inputs of the same behavior** may be added together once its first case is green. Each one still has to be shown able to fail: name the mutation that turns it red, or run it against the code from before the change. Record which. Do not plan these cases as red first.
```

**`docs/agents/workflow.md`，Stage 5**

現行：

```md
**Between the tables — the red → green loop, governed by `/tdd`.** One seam, one failing test, one
minimal implementation, repeat.
```

改成：

```md
**Between the tables — the red → green loop, governed by `/tdd`.** One seam, one failing test for a
behaviour, one minimal implementation, repeat. Further inputs of the same behaviour may follow together, each with the
mutation or the earlier code that turns it red.
```

**`AGENTS.md`，硬規則 2 的最後一句**

現行：

```md
Between them, `/tdd` governs
   the loop: one seam, one test, one minimal implementation per cycle.
```

改成：

```md
Between them, `/tdd` governs
   the loop: one seam, one behaviour, one minimal implementation per cycle.
```

「Horizontal slicing」那一段不用改：先寫完所有**行為**的測試仍然是反模式。

## 代價

- 同一行為的第二個以後的案例，不再逐一回應前一個循環。錯誤的案例要靠 mutation 才會被發現，所以 mutation 變成必要，不是加分。
- 「同一個行為」要有人判斷。建議以 test plan 的一列為準，審查時可以質疑。
