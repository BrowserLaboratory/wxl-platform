---
title: "traceability 的邊界固定列出檔案的狀態，以及 skill 每一題的回答"
target: CXPhoenix/harness-agile
status: sent
sent: 2026-12-31, by the master session
issue: https://github.com/CXPhoenix/harness-agile/issues/30
decided: 2026-12-28, the user chose to send it (relayed by the master session)
---

> 來自 [wxl-platform](https://github.com/BrowserLaboratory/wxl-platform)（採用 harness-agile 的專案）一個 epic 的回顧。「現行文字」取自這個 repository 的 `548c06c1de89856eaaae7b86cf4714d269878b78`；證據的連結固定在 wxl-platform 的 `601e67a`。

## 問題

矩陣是 `{type × field × boundary} → {expected behaviour → acceptance criterion}`，但「邊界」由作者自己想。碰檔案的指令，作者容易只想到「在」和「不在」；會問使用者的 skill，則容易把一整段對話寫成一格。

## 證據

**檔案的狀態**：同一類情況在一個 epic 裡分三次補進 spec，兩輪對抗式審查共 154 項發現都沒有抓到。

| 小版 | 補上的情況 | 何時發現 |
|---|---|---|
| 4.5 | 說明頁存在但讀不到 | 寫測試計畫時（[traceability.md:20-24](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/traceability.md?plain=1#L20-L24)） |
| 4.9 | 首頁存在但讀不到 | 寫測試計畫時（[traceability.md:30-33](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/traceability.md?plain=1#L30-L33)） |
| 4.10 | 無法判斷翻譯在不在 | 審查時指出，落地後才修（[traceability.md:34-37](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/traceability.md?plain=1#L34-L37)、[T-0090:209-213](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.tickets/0011-choosing-the-primary-locale/T-0090-translation-target-unknown.md?plain=1#L209-L213)） |

**連結**：這個 epic 結案時實測，仍有兩個指令與一個 hook 會跟著連結讀寫到 repository 之外（[chain-analysis.md](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/review/chain-analysis.md) 的 X1～X3）。

**skill 的提問**：11 次小版裡有四次（4.7、4.8、4.9、4.11）改到 skill 的那一區（[traceability.md:27-41](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/traceability.md?plain=1#L27-L41)）。其中一次是 agent 把「選了語系」當成同意寫檔，實際執行才看到（[skill-run-T-0088.md:125-128](https://github.com/BrowserLaboratory/wxl-platform/blob/601e67a5d0b7e3a8a9026bfdff41cf78587cd59e/.proj.specs/0011-choosing-the-primary-locale/review/skill-run-T-0088.md?plain=1#L125-L128)）。

限制：審查沒抓到的原因是推論，沒有拿固定清單重跑過那兩輪來比較。

## 建議的文字

**`docs/agents/workflow.md`，Stage 2**，放在「The spec's prose is derived from this matrix」那一段之後：

```md
Two kinds of boundary are listed in full instead of being left to the author:

- **A file or folder the behaviour reads, writes or deletes:** absent; there and readable; there and unreadable; not the
  expected kind of file; a link, itself or a folder above it; cannot tell. A state that cannot occur gets one line that says why.
- **A question a skill asks its user:** the exact question, the replies that count, what any other reply does, and what
  does not count as consent, such as an earlier answer.
```

**`to-spec/SKILL.md`，第 3 步**（兩棵 skill 樹），在「for applicable combinations.」之後加一句：

```md
List the file states and question replies that `docs/agents/workflow.md` stage 2 names as boundaries, not only presence and absence.
```

## 代價

- 矩陣變長。一個指令碰三個檔案，最多多十幾列；寫明「不可能發生」的可以合成一列。
- 「無法判斷」通常會導向拒絕，使用者會多遇到一些停下來的訊息。wxl-platform 已為此另立 ADR（[ADR-0011](https://github.com/BrowserLaboratory/wxl-platform/blob/340ca8c131e033207194689fd15143c5dd975c8d/docs/adr/0011-cannot-tell-means-refuse.md)）。
