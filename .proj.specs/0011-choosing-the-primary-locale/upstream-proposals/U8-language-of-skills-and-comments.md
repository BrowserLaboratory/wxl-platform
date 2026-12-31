---
title: "語言規則：准許 skill 與票的 Comments 使用台灣繁體中文"
target: CXPhoenix/harness-agile
status: sent
sent: 2026-12-31, by the master session
issue: https://github.com/CXPhoenix/harness-agile/issues/31
decided: 2026-12-28, the user chose to send it (relayed by the master session)
---

> 來自 [wxl-platform](https://github.com/BrowserLaboratory/wxl-platform)（採用 harness-agile 的專案）一個 epic 的回顧。「現行文字」取自這個 repository 的 `548c06c1de89856eaaae7b86cf4714d269878b78`；證據的連結固定在 wxl-platform 的 `340ca8c`。

## 問題

`docs/agents/language.md` 規定 `SKILL.md` 一律用英文，理由是「只有 agent 會讀」；票則整份以英文為主，只有「給使用者（zh-TW）」一節例外。有兩種內容不符合這個理由：

- **會用中文和使用者對話的 skill**：提問的原句本來就是中文，整份寫成英文，等於每次執行都要再翻一次。
- **票的 `## Comments`**：這是工作紀錄，讀的人是使用者。

規則和實際不同時，審查每次都會把它列成一項發現，卻沒有人會去改檔案。

## 證據

- 本 repository 自己的 `tw-emoji-commit`、`tw-emoji-pr-note`、`tw-emoji-release-note` 的 `SKILL.md`，格式範本就是繁體中文。
- wxl-platform 的 [`wxl-fork-init`](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.claude/skills/wxl-fork-init/SKILL.md) 整份是中文。
- 兩張票都把這個落差記成候選票：[T-0088:577](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md?plain=1#L577)、[T-0091:341](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.tickets/0011-choosing-the-primary-locale/T-0091-fork-init-separate-consent.md?plain=1#L341)。
- 使用者在「改規則」與「把檔案翻成英文」之間選了改規則（[retrospective.md:198](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.specs/0011-choosing-the-primary-locale/retrospective.md?plain=1#L198)、[:215](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/.proj.specs/0011-choosing-the-primary-locale/retrospective.md?plain=1#L215)）。wxl-platform 已經改了 [`language.md`](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/docs/agents/language.md) 與 [`issue-tracker.md`](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/docs/agents/issue-tracker.md)，下面的建議文字和那邊相同。

限制：沒有量過 skill 用中文或英文對 agent 的遵守程度有沒有差別。

## 建議的文字

**`docs/agents/language.md`，「The split」的表**

現行：

```md
| `.agents/skills/*/SKILL.md`, `.claude/skills/*/SKILL.md` | **English** | Read by agents only |
```

改成：

```md
| `.agents/skills/*/SKILL.md`, `.claude/skills/*/SKILL.md` | **English**; **Traditional Chinese** is allowed | Read by agents; some speak to the user in Chinese |
```

並在「Ticket `## 給使用者（zh-TW）` section」那一列之後加一列：

```md
| Ticket `## Comments` section | **English** or **Traditional Chinese** | The record of the work, which the user reads |
```

**`docs/agents/issue-tracker.md`，「Ticket format」的最後一段**，不改就會和上面矛盾

現行：

```md
Tickets are single-file and English-primary, with the one Traditional Chinese section above for the
user's audit. They change too often for a parallel translated file to stay in sync — see
[language.md](language.md).
```

改成：

```md
Tickets are single-file and English-primary, with the one Traditional Chinese section above for the
user's audit; `## Comments` may be in either language. They change too often for a parallel translated file to stay in sync — see
[language.md](language.md).
```

## 代價

- skill 可以有兩種語言，兩棵 skill 樹的同名 skill 可能一份中文、一份英文，對照時比較費力。
- 不讀中文的協作者看不懂 Comments。票的正文仍然是英文，驗收條件不受影響。
- 不採用的話，wxl-platform 會長期保留這項差異，每次同步都要避開。
