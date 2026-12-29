| 題 | 票 | 一句理由 | 證據 |
|---|---|---|---|
| Q1 | 同意 | V23 應改為舊版 Browser 面板空白、95 秒內未送請求；503 是量測腳本送出的請求。 | `review/stage-8-T-0096.md:19–30` |
| Q2 | 加上並重跑 | `confirm` 不在 `change`／`cancel` 選項內，卻有 3／10 次換名建題；明訂其他回覆重問後，重跑 V22、V21。 | `review/stage-8-T-0096.md:41–47`；`.claude/skills/wxl-create/SKILL.md:109`；`review/stage-8-T-0096-rules.md:37–39` |
| Q3 | 兩條都追認 | 不推薦或代辦 `git`／`name` 修法，以及不主動 `git init`，都符合將選擇留給使用者的 D24、D25。 | `traceability.md:71–72`；`.claude/skills/wxl-verify/SKILL.md:83`；`.claude/skills/wxl-create/SKILL.md:109–113` |
| Q4 | 限縮授權 | 只在使用者明確指定來源路徑、規則及改法後修改；靶場外設定須先展示差異並另得明確同意。 | `.claude/skills/wxl-create/SKILL.md:109`；`traceability.md:211`；風險判斷為推論 |
| Q5(a) | 有條件列為限制 | FIFO `.fsignore` 使直接分析卡住是新增路徑；須明確交由 T-0099 處理 `challenge:analyze` 與單跑 L2，不能只寫 validation。 | `scripts/challenge-analyze.ts:250–255`；`review/security-T-0096.md:303–325`；`traceability.md:473` |
| Q5(b) | 接受，限內容分析 | 讀取失敗時略過恢復舊行為；不能據此宣稱整個 gate 會通過，keygen 仍可能讀取失敗。 | `scripts/challenge-analyze.ts:241–247`；`scripts/challenge-keygen.ts:640,656`；後句為推論 |
| Q5(c) | 不接受只列限制 | 同一實體檔案重複計數與提示，和 D21「同一路徑只算一次」衝突；應修分析與 keygen 的路徑識別並補測。 | `traceability.md:68`；`scripts/challenge-analyze.ts:232–238`；`scripts/challenge-utils.ts:85` |
| Q6 | 程序接受，保留證據界限 | 判準先於紀錄提交，第一輪 V25 失敗保留，受影響列重跑且「不明」不充數；抽查 V17、V18、V25 有正面證據，結論寫 26% 上界，但副本沒有完整 JSONL 或實跑時間戳。 | `review/stage-8-T-0096-rules.md:3,23–50`；`review/stage-8-T-0096.md:36–47`；`review/runs-T-0096/round-2/V17.md:12–34`、`V18.md:26–67`、`V25.md:12–42`；`review/runs-T-0096.py:165–202` |

**Q7 合併前問題**

- **高｜核准程序**：第十四次決議的標記列雖經委員會核准，紀錄仍明說使用者未核准 ★／✎ 測試列；這不符合使用者保留該類列核准權的決定，須由使用者裁定此次程序偏差。`docs/reviews/test-plan-T-0096.md:3,31–45`；`.proj.specs/OPEN-QUESTIONS.md:1653–1669`。
- **中｜決議條件 1、D21**：大小寫別名或反斜線檔名會重複計數；這是規格承諾未全面做到的路徑。`scripts/challenge-analyze.ts:232–238`；`review/security-T-0096.md:439–448`。
- **中｜同意與靶場外範圍**：V22 已出現無效回覆導致建題；wxl-create 也允許依要求修改 git 指出的全域規則，須落實 Q2、Q4 的授權界線。`review/stage-8-T-0096.md:47`；`.claude/skills/wxl-create/SKILL.md:109`。
- **低｜答案及訊息的邊界（推論）**：讀不了 app 時，hook 的分析可略過，L2 的 keygen 卻可能失敗；分析摘要仍可能顯示 `ok`。連結也可使直接分析讀到靶場外；PR 所稱「分析檔案等於 keygen 打包檔案」須註明 `src/` 外 app／flag 的既定例外。`scripts/challenge-analyze.ts:241–247,403–406`；`scripts/challenge-keygen.ts:634–666`；`PR-143-BODY.md:11`。
- **中｜兩種未守住的 mutation（推論，非現存錯誤）**：把 L2 的 keygen slug 換成別題，或把 `wasm-tools validate` 指向別的 WASM，現有成功測試仍可能通過：它預寫產物，只檢查命令名稱。`scripts/challenge-verify.ts:298,311`；`tests/unit/scripts/challenge-verify-L2.test.ts:103–117`。
- **低｜Windows 驗證**：目前可接受為明列的未驗證範圍，不能稱已通過 Windows；修 Q5(c) 時須加入 Windows 專測。`.github/workflows/quality-gates.yml:349–356`；`PR-143-BODY.md:52`。

**PR #143 在修 Q2、Q4、Q5(c)，明確承接 Q5(a)、修正 PR 文案，並取得使用者對測試計畫程序偏差的裁定後，才可以合併。**