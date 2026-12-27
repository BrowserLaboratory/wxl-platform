# T-0091 第 7 階段 security review

- **讀的 commit**：HEAD `49fe15804736dbfea6f55ab1ad35b089a8e9f628`，在第 6 階段兩輪修正之後；base 與 merge-base `32087f5b570593c16a24866b7e272131a773a184`，分支 `tickets/T-0091/fork-init-separate-consent`。沒有 pending 或 untracked。
- **範圍**：兩份 wxl-fork-init 的 `SKILL.md`、兩份 README、`review/` 底下的四支腳本。產品程式沒有改。
- **做法**：照專案的 `.claude/skills/security-review/SKILL.md`。一位 `harness-reviewer` [列候選](security-T-0091-candidates.md)，另一位[獨立過濾](security-T-0091-filter.md)；都沒有 shell，全部是讀文字與程式碼的推論，沒有實際重現。
- **結果**：22 項候選加 3 項新發現，**沒有一項達到報告門檻**（HIGH，或 MEDIUM 且信心 ≥ 0.8）。

過濾者的結論：A 模式（K5 的範圍）在文字上找不到不經同意就寫入說明頁、刪除或正式執行的路。B 模式有三條，都在原有、範圍外的文字裡。

## 處置

| # | 過濾的判定 | 處置 |
|---|---|---|
| SEC-1 B 模式的復原由 agent 改 `range.json`，和反悔那一段矛盾 | 部分成立，LOW | **補強**：兩次都請使用者自己改 |
| SEC-3 dry-run 的清單看不出哪些檔案會被刪除 | 部分成立，LOW～MEDIUM | **補強**：完整輸出原樣給使用者看，點明要刪除的檔案只有 `[i]` 那幾行會說明；S11、M42 |
| SEC-5 刪除的範圍 | 部分成立，LOW | **補強**：列完整路徑，只刪清單上的檔案；S10、M44 |
| SEC-6 區塊沒寫 `_redirects` | 部分成立，LOW | **補強**：兩個區塊各加一行 |
| SEC-7 寫入失敗後的重跑 | 部分成立，LOW | **補強**：等使用者說排除了才重跑，不自己刪檔或改權限；S14、M43 |
| SEC-8 正式執行的指令和 dry-run 不同 | 部分成立，LOW | **補強**：指令相同，只拿掉 `--dry-run` |
| SEC-21 判定腳本的漏判 | 部分成立，驗證的可信度 | **已改**：說明頁以 `index.md` 是否存在計算；`node … fork-init.ts` 與 `git -C` 也抓。得到同意之後的其他寫入仍靠閱讀 |
| SEC-18、N-3 受測的 session 會載入使用者層級的設定 | 駁回（測試效度） | 不改：T-0088 與舊文字組都是這樣，改了就不能比；寫進執行紀錄的限制 |
| SEC-2、SEC-15、N-1 B 模式換主語系沒有 `yes`／`delete` 的關卡 | 成立或部分成立，LOW～MEDIUM，範圍外 | **候選票** |
| SEC-9 「只是資料」的範圍太窄 | 部分成立，LOW，範圍外 | **候選票** |
| SEC-11、SEC-12、SEC-13、N-2 就是 L4、L5、L1、L2 | 成立或部分成立，LOW，範圍外 | **候選票**（使用者選 1b 時決定不改） |
| SEC-16 禁止繞過 hook 的前提只有「換主語系之後」 | 部分成立，LOW，範圍外 | **候選票** |
| SEC-4、SEC-10、SEC-14、SEC-17、SEC-19、SEC-20、SEC-22 | 駁回 | 不改，理由見原文 |

**沒有涵蓋**：相依套件掃描、可用性、Codex 的權限差異、`fork-init.ts` 的 rebrand 掃描、跨票的 chain analysis（epic 收尾時做；T-0088 的 N1～N5、T-0089 的 SEC-1、SEC-4、SEC-5 與這裡的 SEC-2、SEC-9、N-1 要一起看）。
