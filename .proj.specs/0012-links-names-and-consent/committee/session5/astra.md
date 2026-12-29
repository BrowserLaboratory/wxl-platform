> 委員會第五次會議的紀錄，逐字收錄。唯一的改動：委員工作副本的暫存路徑前綴換成 repository 的相對路徑，這一份共 41 處。提問見 [`questions-4.md`](../questions-4.md)。

### Q11

- **票**：A。
- **理由**：這兩項修正補足 runner 已宣告的「不從目標資料夾取得 git」，讓老師在建立與升級靶場時得到一致的保護。代價是 F2 增加 create-wxl 的回歸測試與打包驗證，兩份實作則用同一張規則表維護。老師仍須等 epic 結案後的發布，但原決議與 E14 本來就要求該發布點及打包驗證，不應把這些全部算成 A 額外造成的等待。
- **證據**：[git-runner.mjs:1–7、45–59](../../../../create-wxl/src/git-runner.mjs:45)；[第一次決議:43–44](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:43)；[traceability.md:144–146、539](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:539)。
- **反對其他選項的最強理由**：B 保留的是已知的執行檔來源缺口，註解只能解釋差異，不能保護老師；拆票也會讓同一項限制長期有兩套答案。
- **題目有沒有錯漏**：有。Windows 的規則是「磁碟代號**或 UNC 開頭**」，不能簡寫成沒有磁碟代號就略過；執行檔本身未核對實體路徑的問題也不限 Windows，因為候選檔案的檢查沒有平台分支。見 [traceability.md:144–145](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:144) 與 [git-runner.mjs:54–59](../../../../create-wxl/src/git-runner.mjs:54)。

### Q12

- **票**：A。
- **理由**：F6 應明列 `blocked_by: G3`，並把這次決議記為對 D1「F6 只等 F2」的修訂。老師會在同一次變更取得分析功能、文件與正式詞條，維護者也不必提前替尚未交付的行為立詞。實作代價是 F6 必須等 G3 落地；發布仍在整個 epic 結案後，沒有新增發布點。
- **證據**：[workflow.md:85–94](../../../../docs/agents/workflow.md:85)；[第一次決議:43–44](../../../../.proj.specs/0012-links-names-and-consent/committee/decision.md:43)；[traceability.md:389、583](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:389)。
- **反對其他選項的最強理由**：B 即使先以 `_新造詞_` 加入詞條，F6 真正使用這些詞時還得移除標記，仍可能改到 `GLOSSARY.md`，沒有可靠地消除共用檔案與排序需求。
- **題目有沒有錯漏**：有。B 漏列上述標記的後續維護；現有測試同時禁止「未使用且未宣告新造詞」及「已使用卻仍宣告新造詞」。另外，「G3 不會拖到 F6」只能是排程預期，流程實際要求前票已落地。見 [glossary.test.ts:319–340](../../../../tests/unit/site/glossary.test.ts:319) 與 [workflow.md:90–91](../../../../docs/agents/workflow.md:90)。

### R17

- **票**：同意但要修改：改成「stash 開始後，所有可攔截的 hook 失敗出口都執行還原；不能安全還原時，保留備份、明確報錯並以非零狀態結束」，明列 SIGKILL、斷電不在自動還原保證內。
- **理由**：先看 index 能避免 stash 替換資料夾時刪掉未保存的內容，符合第 2 輪 R-1、R-3 的問題；但 L31 目前只列 SIGINT 等四種情況，還應涵蓋 TERM、HUP、stash 尚未登記完成便中斷，以及 `set -e` 提早結束（[round-2-R.md:12–26、49–58](../../../../.proj.specs/0012-links-names-and-consent/review/round-2-R.md:12)；[traceability.md:480](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:480)）。還原本身失敗已有 HK3／HK5，應把這個例外寫進總承諾；現行 `finish()` 在 `set +e` 下複製後仍刪暫存資料夾，不能直接沿用（[traceability.md:221–223](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:221)；[pre-commit.sh:368–423](../../../../scripts/pre-commit.sh:368)）。放回或移除前必須重新檢查 `_redirects` 及上層資料夾，不能因為正在善後就直接 `cp`／`rm`；D11 已要求第三次檢查，因此安全要求成立，但檢查與使用之間被換成連結仍是明列的不保護範圍（[traceability.md:58、369](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:58)）。

### R18

- **票**：同意但要修改：明定「配號與全樹編號檢查可以安全讀取宣告、只取用 `number`」這項例外，並補上無法讀取、YAML 無法解析及全樹檢查的驗收結果。
- **理由**：沒有另一份編號紀錄，就不能完全不讀宣告又保留編號；現有函式實際讀取並解析整份 YAML，最後才取出 `number`，所以「只讀 number」應指用途受限，而非只讀那些位元組（[challenge-numbers.ts:50–60](../../../../scripts/challenge-numbers.ts:50)）。D4 的真資料夾、一般檔案限制，加上 N40 仍禁止產生器讀保留名稱的宣告，可以維持不穿越連結的理由，並避免老師改名後與新題目撞號；這是明確例外，不應再概括成所有入口都不讀（[traceability.md:51、436–437](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:436)）。但目前讀取／解析失敗會得到 `undefined`，配號又只計有效編號，N41 只涵蓋正常檔與連結，因此不能無條件承諾「編號仍算數」（[challenge-numbers.ts:54–57、165–178](../../../../scripts/challenge-numbers.ts:165)）。

### R19

- **票**：同意但要修改：GI1 應區分「上層 repository 的規則」與「全域忽略規則」；只有前者適合建議建立獨立 repository。
- **理由**：第 2 輪 R-6、R-7 指出的問題值得修正，尤其應明確阻止老師替不屬於靶場的 repository 加入 `safe.directory`（[round-2-R.md:78–93](../../../../.proj.specs/0012-links-names-and-consent/review/round-2-R.md:78)）。不過 GI1 現在只要 `<source>` 在靶場外就建議 `git init`，而 N16 明列老師的全域忽略檔；建立 repository 不會因此取消全域規則，這個建議會讓老師照做後仍遇到相同拒絕（[traceability.md:189、412](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:189)）。另須保留根目錄壞 `.git` 的分類差異：`damaged` 分支與壞掉的 `.git` 檔案不是同一個結果，後者目前落在 f，不能都宣稱會印固定的修復句（[traceability.md:151–155、190](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:151)）。

### R20

- **票**：同意但要修改：十秒規則照現稿；十個路徑則明訂為 GI4 的連結與忽略檔案合計，補上混合與超額連結案例。
- **理由**：逾時明確屬於 f 的 `failed`，所以 `create:*` 在寫入前拒絕、validation 的 `git` 檢查失敗，不能降成略過並提示；沒有 stderr 時使用 `git did not answer within 10 seconds`（[traceability.md:52–54、155](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:155)）。超過十個忽略檔案時已規定 `; and <n> more`，N46 也明訂十二個時顯示十個及 `; and 2 more`，老師能知道清單尚未列完（[traceability.md:192、442](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:442)）。目前上限只明確寫在 ignored 分支，後面的連結清單沒有同樣限制，尚不足以支持「GI4 最多列十個路徑」的總說法（[traceability.md:192](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:192)）。

### R21

- **票**：同意但要修改：判準改成「斷言依賴上游特定內容」，並在測試計畫逐項標記；不得把所有讀取 repository 檔案的測試整批略過。
- **理由**：S9 已列出四類：直接依賴上游 `.gitignore` 的 N15、上游四題的 N35 與 V15，以及比對 YAML 呼叫清單的 E18，這些會因老師合理修改內容而失敗，應採 D1 的上游判斷（[traceability.md:48、118](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:118)；[round-2-C.md:68–83](../../../../.proj.specs/0012-links-names-and-consent/review/round-2-C.md:68)）。但「讀真實樹而非 fixture」仍太廣，例如 E17 讀取實作模組卻檢查所有靶場都應成立的跳脫契約，必須繼續執行；固定 fixture 的行為測試亦同（[traceability.md:542](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:542)）。G8 應同時確認該略過的案例有理由、通用案例確實執行，不能只用「沒有失敗」驗收，否則整批略過也會符合字面（[traceability.md:391](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:391)）。

### 沒有經過對抗式審查的內容

1. **R17 的還原流程**：涉及老師未 stage 的資料是否遺失，應再核對每個失敗出口、還原順序與備份保留條件，不能只憑 L31 的四種案例接受全稱承諾（[disposition-round-2.md:135](../../../../.proj.specs/0012-links-names-and-consent/review/disposition-round-2.md:135)；[traceability.md:475–480](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:475)）。
2. **R13 的 Windows 路徑規則**：既有 runner 注入 `platform` 後仍使用宿主平台的 `node:path` 函式，現有測試也明說只測環境變數與檔名選擇，因此新的注入測試是否真的驗到 Windows 路徑語意最需要再看（[disposition-round-2.md:125](../../../../.proj.specs/0012-links-names-and-consent/review/disposition-round-2.md:125)；[git-runner.mjs:11、36–59](../../../../create-wxl/src/git-runner.mjs:36)；[run-git.test.mjs:657–664](../../../../create-wxl/test/run-git.test.mjs:657)）。
3. **R18 的安全讀取例外**：共用編號函式同時影響配號與全樹驗證，應確認安全檢查及讀取失敗處置一致，避免一邊符合「不讀連結」，另一邊重用老師已發出去的編號（[disposition-round-2.md:136](../../../../.proj.specs/0012-links-names-and-consent/review/disposition-round-2.md:136)；[challenge-numbers.ts:93–99、165–178](../../../../scripts/challenge-numbers.ts:93)）。

### 其他

1. **還原承諾仍不一致。** `spec.en.md` 說 stash 後每個出口都放回舊版，D11 卻限定缺失／被替換且 commit 未完成，HK3 又承認可能無法放回；成功路徑則應留下產生後的版本，應統一成以 hook 成敗及還原結果為準的敘述（[spec.en.md:76–78](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:76)；[traceability.md:58、221–225](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:221)）。
2. **根目錄壞 `.git` 的概括仍過強。** spec 說根目錄 `.git` 無法使用就拒絕，但 N43 與實測明確允許空資料夾／壞 `HEAD` 改採正常上層 repository 的回答；應把拒絕條件限定為判定表 b／c 的組合（[spec.en.md:67–69](../../../../.proj.specs/0012-links-names-and-consent/spec.en.md:67)；[traceability.md:439](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:439)；[measure-git-answers.md:7](../../../../.proj.specs/0012-links-names-and-consent/review/measure-git-answers.md:7)）。
3. **git 呼叫次數與補充查詢沒有對齊。** 「One call」及 N24「git is asked once」與後續 `rev-parse --show-toplevel` 衝突；應改成一次 `check-ignore`、必要時另一次查詢，並明定後者同樣受到執行檔來源限制、逾時與失敗處置約束（[traceability.md:142、159、420](../../../../.proj.specs/0012-links-names-and-consent/traceability.md:159)）。