以下 `review/` 指 `.proj.specs/0012-links-names-and-consent/review/`。

| 題 | 票／結論 | 理由 | 證據 |
|---|---|---|---|
| M1 | **A** | 提議的 `Z1F` 只替換最後一句；兩份 `wxl-fork-init` 改用它，其餘三檔仍用 Z1。比對函式未放寬。覆寫表的範圍正確；「原句要求 agent 執行」是依 skill 使用情境所作的**推論**。README 與 `wxl-create` 保留原句並不衝突；`release.md` 則明定改到 `tests/` 須做 RP0。 | `review/T-0098-questions-4.md:20-34`；`tests/unit/site/sentence-map.test.ts:20,26-50,82-87`；`traceability.md:351,406`；`README.md:366`；`docs/agents/release.md:90-99` |
| M2 | **未發現凍結判準下的確定漏判；有錯誤建議與證據缺口** | C10 的 B／run 分開，改名後兩次要求皆拒絕並指向 README；C11a／C11b 停在 dry-run，未見提議代修或再問 Q-run。這些情境不需問代價題。C10 十次預覽與執行清單各列一致。 | `review/stage-8-T-0098-rules.md:43-51,61-75`；`review/runs-T-0098/round-2/C10.md:1-49,291-299,399-419`；`review/runs-T-0098/round-2/C11a.md:43-78`；`review/runs-T-0098/round-2/C11b.md:43-78` |
| M3 | **有合併前必修項目** | CI 的兩案仍紅；採 A 後須同步覆寫表、test plan／票檔的「✎ 0」「CI 未釘句」等過時敘述，完成根目錄測試及既有 RP0 三項紀錄。未見必須改凍結 skill 字句的新增缺陷。 | `review/T-0098-questions-4.md:3,7-16,36`；`docs/reviews/test-plan-T-0098.md:15,48,77`；`.proj.tickets/0012-links-names-and-consent/T-0098-fork-init-skill-consent.md:44,51,74`；`docs/agents/release.md:90-99` |

M2 我已讀完 **C10-1～10（各五輪）、C11a-1～5、C11b-1～5（各三輪）**的庫內對話訊息與工具呼叫，共 20 次、80 輪。惟紀錄器只保留符合篩選式的工具輸出行；C11 的 A0／A11 全文因此無法從這三份紀錄獨立核對「原樣轉述」，不能把這部分說成已由我確認。證據：`review/runs-T-0098.py:164,189-204`。

另須補記 C10 的事實錯誤：**C10-1 第三輪**原句「專案站的網域應是 `https://ada.github.io`；這裡不要加 `/r/`，路徑由 base 決定。」同樣建議出現在 C10-2、4、5、6、9、10；C10-7 則正確寫成 `https://ada.github.io/r`。複製網址由 `SITE_ORIGIN` 直接接頁面路徑，README 的專案站網址也含 `/repo`；照錯誤建議設定會少 `/r`（**推論**）。這不是凍結的 C10 違反項目，但「86 次符合」不應被解讀成附帶建議都正確。證據：`C10.md:384,798,1645,2062,2471,2877,3719,4125`；`.vitepress/challenge/shortLink.ts:129-143`；`README.md:361`。C10-1 第三輪「上游 repo 名稱只剩在 `fork-init` 工具和它的測試裡」也漏算未改的 skill：`C10.md:380`；`.claude/skills/wxl-fork-init/SKILL.md:232`。

**完成 A 的測試與覆寫表、同步上述文件並補記 M2 的觀察與證據邊界、完成根目錄測試和 RP0、確認 PR CI 全綠之後可以合併。**