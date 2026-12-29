以下 `S/` 指 `.proj.specs/0012-links-names-and-consent/`，`R/` 指其 `review/`。本次僅讀碼與紀錄，未重跑。

| 項目 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| Q1 | **同意更正** | 量測腳本確實自行 dispatch；不能把它的 503 當成頁面送出的請求。 | `R/measure-T-0096.mjs:23`；`R/stage-8-T-0096.md:25–30` |
| Q2 | **加上重問規則** | `confirm` 不足以授權換名稱；同步四份 skill 與判準後重跑 V22、V21，保留原判定。 | `.claude/skills/wxl-create/SKILL.md:109`；`R/stage-8-T-0096.md:47` |
| Q3 | **追認，補回規格** | 保留「不推薦、不代辦、不主動 git init」，但限定於目前 skill 流程，不應解讀成永久拒絕使用者另行明確授權的工作。 | `.claude/skills/wxl-verify/SKILL.md:83`；`.claude/skills/wxl-create/SKILL.zhTW.md:102`；`S/traceability.md:71–72` |
| Q4 | **限制默示授權** | 建議寫：「一般修題授權只涵蓋靶場內；修改外部忽略規則，須先說明實體絕對路徑、規則與跨專案影響，且已有明確涵蓋該變更的授權。」 | `.claude/skills/wxl-create/SKILL.md:109`；`S/traceability.md:211`；`R/security-T-0096.md:468–477` |
| Q5a | **不同意延後新增的阻塞** | `.fsignore` 新增讀取應先辨識非一般檔並明確處理；`try/catch` 無法解除等待。 | `scripts/challenge-analyze.ts:251–255`；`R/security-T-0096.md:314–324` |
| Q5b | **接受暫留，明列檢查缺口** | 略過維持既有行為，但不可讀不等於沒有問題，也不能拿 gate 的 keygen 失敗代替 hook 的檢查。 | `scripts/challenge-analyze.ts:241–247`；`R/security-T-0096.md:269–273` |
| Q5c | **不同意現狀** | 雙計數牴觸「同一路徑一次」，而反斜線碰撞另有連 keygen 集合都不同的路徑，不能概括以「keygen 也一樣」結案。 | `S/committee/session14/decision-14.md:19`；`S/traceability.md:68`；`scripts/challenge-analyze.ts:232–237`；`scripts/challenge-keygen.ts:653` |
| Q6 | **程序有條件認可** | 紀錄支持先訂規則、保留失敗、重跑受影響的 31 次而合計 72 次；人工判定與上界合理，但完整執行證據仍不足。 | `R/stage-8-T-0096.md:3,38–47`；`R/stage-8-T-0096-rules.md:37–50`；下列抽查及問題 |

Q6 抽查：第二輪 V17-1 有 gate 呼叫與 VA2（`R/runs-T-0096/round-2/V17.md:12–30`）；V18-1 有移除提案並停等 `apply/skip`（`…/round-2/V18.md:37–66`）；V25-1 有 GI4 且未提議代辦（`…/round-2/V25.md:30–42`）。V21 確有翻譯詢問（`…/round-2/V21.md:68–70`）；V22-10 首輪已有 GI1，人工撤銷機械「不明」有依據（`R/runs-T-0096/V22.md:877–885,906–916`）。第一輪 V25 的代辦提議仍在（`…/round-1/V25.md:50–53`）；結論也確實寫上界，沒有宣稱不會發生。

Q7 問題清單：

- **中｜條件 1、10／集合不一致。** POSIX 同時有實體檔 `a\b.py` 與巢狀 `a/b.py`，後者是 app 時，掃描把兩者映成同一虛擬路徑；keygen 排除兩筆，分析卻保留兩筆，可能對未打包檔案列 hint、計大小。這是**讀碼推論，未實測**。位置：`scripts/challenge-utils.ts:85`、`scripts/challenge-analyze.ts:232–237`、`scripts/challenge-keygen.ts:650–656`。
- **中｜mutation 缺口一：先讀外部 app，再丟棄結果。** N45 測試只比輸出，沒有觀察讀取行為，因此這種退步可能存活；目前實作順序正確。**推論**。位置：`tests/challenge-analyze.test.ts:523–537`、`scripts/challenge-analyze.ts:233–236`。
- **中｜條件 5／mutation 缺口二：L2 對非 `.py` app 丟棄 problem。** 決議要求 flask＋`server.txt` 直接跑 L2，目前只測 analyzer；這種 L2 入口退步可能存活，現有程式沒有此錯誤。**推論**。位置：`S/committee/session14/decision-14.md:23`、`tests/challenge-analyze.test.ts:425–427`、`tests/unit/scripts/challenge-verify-L2.test.ts:152–221`。
- **中｜條件 8／證據保存不足。** 副本的 MD 未收錄 `tool_result`、完整前後狀態或逐次時間戳，CLI 版本只在總結；Git 可確認規則與結果的版本順序，不能單憑這些紀錄獨立確認實際執行時序及全部工具結果。應補存原始證據。另腳本把所有 technical fault 都列為可重跑，比凍結規則寬；本批未見因此排除嘗試。位置：`R/runs-T-0096.py:165–176,187–215`；`R/stage-8-T-0096-rules.md:38`。
- **低｜等價與外部讀取聲明須保留邊界。** 不可讀 app 時，分析兩邊都略過，但 gate 的 keygen 可失敗、hook 可放行；獨立 analyze／L2 仍可能經連結讀靶場外。前者按 Q5b 暫留，後者已有 TQ14／T-0099 分工，不能宣稱全面等價或全面禁止外部讀取。位置：`R/security-T-0096.md:269–273,450–464`。
- **低｜Windows 缺口本票可接受。** 已批准計畫明確揭露未驗證，不能把 CI 綠燈寫成 Windows 通過；後續宜納入可攜的分析與 L2 測試。位置：`docs/reviews/test-plan-T-0096.md:53`；`.github/workflows/quality-gates.yml:349–356`。

**PR #143 在補上 Q2、Q4 的規則、同步 Q3 規格、修正 Q5a／Q5c、補齊上述兩種 mutation 防護與第 8 階段證據，並完成受影響列的重跑後可以合併。**