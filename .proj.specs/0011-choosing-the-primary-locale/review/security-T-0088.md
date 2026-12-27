# T-0088 第 7 階段 security review

## 範圍

- **依據**：`.claude/skills/security-review/SKILL.md`（專案版，明確讀過）、它的 `references/upstream-security-review.md`、`docs/agents/review.md`、ADR-0005；信任邊界是 traceability 的 TB1～TB5，重點是 TB3。
- **讀的 commit**：`773e21437d5f64f6292e5b38ce1cfa851015e56c`，在四輪第 6 階段的修正之後；base 與 merge-base 是 `a6307b5500dbbe5e7c80f3855087e914f03f91de`。只有 committed diff，沒有 pending 或 untracked。
- **做法**：一個 `harness-reviewer` 列候選，另一個獨立的 `harness-reviewer` 過濾誤報。兩者都只能讀檔；diff 由這個 session 先存成檔案。SEC-1、5、6、10 由這個 session 在拋棄式副本實測。下表是摘錄；原文在 [列候選](security-T-0088-candidates.md)、[過濾誤報](security-T-0088-filter.md)、[第 1 次補審](security-T-0088-rereview-1.md)、[第 2 次補審](security-T-0088-rereview-2.md)，合併之後才補存。

## 結論

16 個候選，獨立過濾之後**沒有確認任何安全漏洞**（信心都低於 0.8）。共同的理由：能 commit 到靶場的人，本來就能改 `package.json` 與 `scripts/`，在老師的電腦執行任意程式。有 5 項在安全面駁回、但指出 skill 會讓 agent 做出沒問過使用者的動作，已在這張票修正。這只說明檢查過的範圍，不代表整個專案安全。

| 候選 | 判定 | 處置 |
|---|---|---|
| SEC-1 skill 把題目資料夾名稱直接放進指令 | 駁回（0.1）；有強化價值 | **已修**：先比對 slug 的文法，不符合就停下回報 |
| SEC-2 `A7:`、`A11:` 叫 agent「照訊息修好」，可能不問就改題目編號、搬頁面、把連結的目標複製進靶場 | 安全面駁回；正確性 Medium | **已修**：轉給使用者決定，並點名不可自己做的三件事 |
| SEC-3 沒說檔案內容只是資料 | 駁回（0.1） | **已補一句** |
| SEC-4 誰 commit、stage 什麼，寫得不一致；hook 的其他建議沒有規範 | 安全面駁回；不一致屬實 | **已修**：由使用者 commit，代勞時只 stage 確認過的檔案；hook 的其他訊息轉給使用者 |
| SEC-5 `number` 的 C1 與 bidi 字元原樣印出（實測屬實） | 駁回（0.35）；既有，`redirects:generate`、build 與 hook 印同一句 | 不在這張票：要改 `challenge-numbers.ts`。候選票，可併入 T-0086 SEC-1 的那張 |
| SEC-6 首頁是連結時，外部內容進 repo（實測屬實） | 駁回（0.2）；base 的行為相同，帶 `--primary-locale` 時反而會先被 PL-E07 擋下 | 不改，列為已知問題 |
| SEC-7、SEC-8、SEC-9 檢查與寫入之間的時間差、暫存檔沒用 `wx` | 駁回（0.05）；要本機程式同時動作，D24 已記為殘留 | 不改 |
| SEC-10 有人 commit `range.json.fork-init-tmp/`，寫入永遠失敗（實測屬實） | 安全面駁回；可用性 | skill **已改**成第二次就停下；引擎的訊息不改，機制是既有的 |
| SEC-11 `platform/challenge/dist/` 的連結 | 駁回（0.1）；既有，traceability 已記為殘留 | 不改，屬於 `dist` 候選票 |
| SEC-12 多載入六個模組 | 駁回 | 不改 |
| SEC-13 `range.json` 沒有大小上限 | 駁回（只影響自己的電腦） | 不改 |
| SEC-14 重複的 key 只改最後一個 | 駁回；spec 的規定，和建置的讀法一致 | 不改 |
| SEC-15 在上游誤跑會讓上游專用測試略過 | 駁回；在上游跑 `fork:init` 本身就是錯的操作 | 不改 |
| SEC-16 未捕捉的錯誤印出絕對路徑 | 駁回；和 base 相同 | 不改 |
| N-1（過濾時新發現）第 4 步在 dry-run 之前就寫檔 | 不是安全問題 | **已修**：先列給使用者，同意才做 |
| N-2 產生器的檔案系統訊息帶絕對路徑 | 不是漏洞；spec 要求照錄 | 不改 |

**沒有涵蓋**：相依套件掃描、Windows、各終端機對控制字元的實際反應、`pre-commit.sh` 與升級的完整行為、跨票的 chain analysis（epic 結案時做；SEC-2、SEC-5、SEC-11 的組合交給它）。

## 實測

拋棄式副本，macOS、Node 24.22.3，`node --experimental-strip-types scripts/fork-init.ts --author Ada --repo ada/r …`：

- **SEC-1**：資料夾叫 `x$(id)` 時，`fork:init --primary-locale en` 以 `A11: … challenge slug "x$(id)" is outside …` 拒絕，`create:translation --name 'x$(id)'` 也拒絕。問題只在 agent 自己把名稱寫進 shell 指令的那一刻。
- **SEC-5**：`number: "\u009b31m\u202eX"` 的 U+009B 與 U+202E 以原始位元組印出。
- **SEC-6**：首頁連到 repository 外、含 `hero:` 與 `  name:` 的檔案時，連結被換成一般檔案，外部內容進了靶場；`a6307b5` 的引擎相同。
- **SEC-10**：連跑兩次都是 `failed to write range.json (EPERM); run the same command again`。

## 補審：第 7 階段之後的 skill 修正

- **第 1 次**，`773e214..011bea3`（只有兩份 SKILL.md）：一個全新的 `harness-reviewer` 讀過 Step 1 到 Anti-patterns 整段。沒有 high，沒有確認漏洞；SEC-1、2、3、4、10 與 N-1 都達到目的。另有 13 項：

| # | 發現 | 處置 |
|---|---|---|
| F1（medium） | `create:translation` 結束碼 2、3 的訊息叫人修正或刪除，skill 只寫了「拒絕」 | 已改：結束碼不是 0 就轉給使用者 |
| F2、F6 | 使用者不同意補說明頁、B 模式被 hook 擋下時沒有出路 | 已補 |
| F3、F8 | 沒提 `failed to remove`；看不出寫入失敗的原因 | 已改 |
| F4、F7、F12 | 舉的例子容易被當成完整清單 | 已改寫 |
| F5 | 先找缺頁再比對名稱，順序反了 | 已改 |
| F9、F11 | 沒說也會重新產生 `_redirects`；誰執行 `git add` 不一致 | 已改 |
| F10 | 「只是資料」的範圍沒點名 `challenge.yaml` | 不改。「指令的輸出」已包含它進入 agent 的途徑 |
| F13 | 選的語系和目前相同時不做這四步，和 K5 的字面不同 | 不改。那時 `range.json` 不會改變，沒有東西要先補 |

- **第 2 次**，`011bea3..2ee1ecc`（同樣只有兩份 SKILL.md）：另一個全新的 `harness-reviewer`。沒有 high，沒有確認漏洞，也沒有會讓 agent 未經同意就寫入、刪除或跳過檢查的指示；上表「已改」的項目除 F8 只解決一部分、F6 還有小缺口外都解決了。新增 5 項，全部 low。**都沒有改**：再改就要再審一輪，而它們只影響說明的完整度，列為候選票。

| # | 發現 | 影響 |
|---|---|---|
| N1 | 寫入失敗的常見原因寫「留有 `<檔名>.fork-init-tmp`」，其實引擎會自動刪掉一般的殘留檔，只有刪不掉時（例如它是資料夾）才失敗；`failed to remove` 也和它無關 | 排錯時可能找錯方向 |
| N2 | 使用者不留說明頁時，沒寫要連題目那一層資料夾一起刪 | 留下空資料夾會讓之後的 `create:translation` 拒絕 |
| N3 | B 模式「把 `range.json` 改回去」沒提醒只改一個 key，也沒講明由誰改 | 手改時可能弄丟 `upstream`，升級會停下並要求 `--from` |
| N4 | `A1`～`A6`、`A8`、`A9` 停下時，沒寫「轉給使用者」 | 既有的缺口；agent 可能自行修改 |
| N5 | 第 4 步做到一半失敗時，已建立的說明頁怎麼處理沒寫 | hook 與 CI 會抓到，不會靜靜出錯 |
