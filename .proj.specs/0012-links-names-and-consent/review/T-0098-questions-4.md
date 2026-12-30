# T-0098：CI 紅燈，兩個規格的句子相衝

日期：2026-12-30。[PR #156](https://github.com/BrowserLaboratory/wxl-platform/pull/156) 的 `test` 失敗：9,367 通過、11 略過、**2 失敗**，都在 `tests/unit/site/sentence-map.test.ts`。其他 9 項檢查通過。

**已決定**：第三十二次決議（[`../committee/session32/decision-32.md`](../committee/session32/decision-32.md)）全票選 A，已套用；下文是提出時的樣子。

**事實**

- 規格 0007 的標準句 Z1 由這個測試釘在五個檔案裡，其中兩個是 `wxl-fork-init/SKILL.md`。它的最後一句是「如果 CI 回報它過期，執行 `pnpm redirects:generate` 再 commit 結果。」
- 規格 0012 的 S8 要求 wxl-fork-init 改成「告訴使用者執行……；使用者要你代勞時才由你執行。」第三十次決議凍結的就是這個字樣。
- 兩者不可能同時成立。覆寫表沒有列到，作者的差異表與 test plan 說「不必改測試」是**錯的**。
- 86 次執行沒有走到這一句（CI 過期是「不涵蓋」的分支）。

| 選項 | 做法 | 代價 |
|---|---|---|
| **A（建議）** | 改測試：這兩個檔案改用 Z1 的一個版本，只有最後一句不同；其他三個檔案仍是 Z1。規格第 16 版的覆寫表加一列 | 既有測試改寫一處（✎ 由 0 列變 1 列），改了 `tests/`，所以 RP0 適用。skill 文字不動，86 次照算 |
| B | 改 skill：保留 Z1 原句，後面另外加一句說由使用者執行 | 凍結的文字變了，86 次全部重跑（約 US$56），屬於第二次整批重跑，會超過 US$80 |
| C | 不做 S8 | 違反規格，AC-13 不能勾 |

**A 的改法**（在拋棄式副本試過：`sentence-map` 全過；把 skill 換回舊句時兩案變紅）：

```diff
+// Spec 0012, S8: wxl-fork-init has the teacher run the command, so its last sentence differs from Z1's.
+const Z1F = Z1.replace(
+  '執行 `pnpm redirects:generate` 再 commit 結果。',
+  '告訴使用者執行 `pnpm redirects:generate` 再 commit 結果；使用者要你代勞時才由你執行。',
+)
-const SENTENCES = { E1, Z1, E2, Z2 } as const
+const SENTENCES = { E1, Z1, Z1F, E2, Z2 } as const
-  ['.claude/skills/wxl-fork-init/SKILL.md', ['Z1', 'Z2']],
-  ['.agents/skills/wxl-fork-init/SKILL.md', ['Z1', 'Z2']],
+  ['.claude/skills/wxl-fork-init/SKILL.md', ['Z1F', 'Z2']],
+  ['.agents/skills/wxl-fork-init/SKILL.md', ['Z1F', 'Z2']],
```

覆寫表加的一列：「0007 Z1 in wxl-fork-init | the agent runs `pnpm redirects:generate` when CI calls `_redirects` stale | S8: the teacher is told the command; the agent runs it only when asked to. Z1 stands in the other files」。

核准之後要做：改測試與覆寫表、跑整份根目錄測試、RP0 的三項紀錄、PR 轉回 ready。
