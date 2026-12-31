---
title: "多 session 分工時，test plan 的核准可以分級"
target: CXPhoenix/harness-agile
status: sent
sent: 2026-12-31, by the master session
issue: https://github.com/CXPhoenix/harness-agile/issues/32
decided: 2026-12-28, the user chose to send it (relayed by the master session)
---

> 來自 [wxl-platform](https://github.com/BrowserLaboratory/wxl-platform)（採用 harness-agile 的專案）一個 epic 的回顧。「現行文字」取自這個 repository 的 `548c06c1de89856eaaae7b86cf4714d269878b78`；證據的連結固定在 wxl-platform 的 `340ca8c`。

## 問題

硬規則 2 要求 test plan table 由使用者核准。工作分給多個 session 時，一個 master session 排程、核對，每張票由另一個 session 做；計畫一張接一張，每張幾十列。使用者若事先授權 master 代為核准，規則寫的核准就不是使用者做的，而且文件看不出哪些列使用者真的看過。

只有「全部由使用者看」和「全部代為核准」兩種選擇時，實際上會落在後者，真正需要使用者判斷的列也一起被略過。

## 證據

- 一個 epic 的八張 test plan 全部由 master 依使用者的常設授權定案，使用者沒有逐列看過任何一張（[retrospective.md:142](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.specs/0011-choosing-the-primary-locale/retrospective.md?plain=1#L142)；例如 [T-0084:592](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.tickets/0011-choosing-the-primary-locale/T-0084-redirects-generator-for-a-given-locale.md?plain=1#L592)、[T-0088:555](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md?plain=1#L555)、[T-0091:298](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md?plain=1#L298)）。
- 需要使用者的列確實存在：那個 epic 的 spec 有 11 次小版，其中 4 次是寫 test plan 時才發現 spec 沒有定義某種情況，另外問了使用者（[retrospective.md:125-130](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.specs/0011-choosing-the-primary-locale/retrospective.md?plain=1#L125-L130)）。
- 使用者被問到之後的 epic 怎麼做時，在「照舊」、「只看新的規則或會刪改檔案的列」與「每張都看」之中選了第二個（[retrospective.md:199](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.specs/0011-choosing-the-primary-locale/retrospective.md?plain=1#L199)、[:216](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.specs/0011-choosing-the-primary-locale/retrospective.md?plain=1#L216)）。

限制：分級的做法還沒有在任何一張票上用過，不知道使用者實際要看幾列。

## 建議的文字

**`AGENTS.md`，硬規則 2**

現行：

```md
2. **Two tables gate a ticket's tests.** A **test plan table** before the first test is written, which
   the user approves; a **coverage report table** when the ticket closes. Between them, `/tdd` governs
   the loop: one seam, one test, one minimal implementation per cycle.
```

改成：

```md
2. **Two tables gate a ticket's tests.** A **test plan table** before the first test is written, which
   the user approves, in full or by rows ([docs/agents/workflow.md](docs/agents/workflow.md), stage 5); a
   **coverage report table** when the ticket closes. Between them, `/tdd` governs
   the loop: one seam, one test, one minimal implementation per cycle.
```

**`docs/agents/workflow.md`，Stage 5**，放在 test plan 的空白表之後：

```md
**Approval by rows.** When work is split across sessions, the user may let the session that coordinates the tickets settle part of
a test plan. Two kinds of row still go to the user before the first test is written: a row that states a rule the spec does
not have, and a row whose behaviour deletes or changes existing files. A row that is hard to place goes to the user too.
Only the user grants this, and the ticket records the user's words, which rows the user saw, and which were settled for them.
Without such a grant the user approves the whole table.
```

`tdd` 與 `implement` 兩個 skill 只說「使用已核准的 test plan」與「缺少時取得使用者的核准」，不用改。

如果也採用「`/tdd` 的單位從一個測試改成一個行為」那份提案，硬規則 2 的最後一句要一起改；兩份提案改的是同一條規則的不同句子。

## 代價

- 使用者不再看到每一列。被錯分成「不是新規則」的列會漏掉，所以分不清楚的一律給使用者看。
- 「新規則」要由協調的 session 判斷，它同時也是定案的人。票上要寫明哪些列由誰核准，之後才查得到。
- 使用者不在時，有這兩種列的票仍然要等。
