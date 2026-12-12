# 第 7 階段安全審查：T-0075（agent 與使用者隔離：agent 不持有 admin 與 npm 登入，tag 一律由使用者推）

## 範圍

- worktree：`.claude/worktrees/frosty-merkle-0a3de1`，分支 `tickets/T-0075/agent-user-isolation`
- base（`origin/main`，也是 merge-base）：`1e50fab156e31c5479801b7c63b98f525c0bd424`；HEAD：`dc8b03f9d7bd62af74b1b7dcb5f90e9e08c82953`（三個 commit：`5acbe91`、`14e0f30`、`dc8b03f`）
- 只審 committed 層，staged、unstaged、untracked 都是空的。變更涵蓋 spec 0009 revision 3.3（`spec.en.md`、`spec.zh-TW.md`、`traceability.md`）、`docs/agents/release.md`、`AGENTS.md`、`CHANGELOG.md`、`CONTRIBUTE.md`、`create-wxl/test/release-docs.test.mjs` 與 T-0075 ticket。
- 這份報告寫的是第 6 階段修正回合之前的版本。依 ADR-0005，這次變更不涉及任何挑戰的程式碼，一律當作平台與發布流程的缺陷審查，不套用「刻意留下的漏洞」那一條。

## 方法

依專案 `.claude/skills/security-review/SKILL.md`，以 spec 0009 的信任邊界 B1 至 B5、`review/chain-analysis.md` 與 ADR-0005 為準。

| 階段 | 執行者 | 內容 |
|---|---|---|
| 第一關：找候選 | 一位 `harness-reviewer`（Opus 5.5，high），只讀 | 列出 15 個候選（C1 至 C15），不自行判斷是否誤報 |
| 第二關：獨立判斷誤報 | 每個候選各一位獨立的 `harness-reviewer`（Opus 5.5，high），只讀，共 15 位 | 沿信任邊界追到可觀察的影響，對照 revision 3.3 的 B4 與已接受的殘餘風險，各自給出判定（成立／誤報／範圍外）、信心、調整後的嚴重度與理由 |

所有審查者都只讀，沒有執行 git、vitest 或 workflow；結論來自閱讀文件、程式碼與擷取的 diff，git 與服務端行為以推理補足。

## 結論

- **成立：4 項**（C2、C6、C7、C9）：C2 為 medium，C6、C7、C9 為 low。
- 範圍外：7 項（C1、C3、C4、C5、C8、C10、C15）：多半是 revision 3.3 的 B4 已明文接受的殘餘風險，或 base 就存在的問題。
- 誤報：4 項（C11、C12、C13、C14）。
- 第一關標為 medium 的 C1、C3、C4，第二關都判為範圍外並調降為 low；C2 維持 medium（只算 fine-grained token 清單的缺口）。
- 成立的 4 項都排進第 6 階段的同一輪修正；撰寫本報告時修正回合尚未完成，見「修補狀態」。

## 候選與獨立判定總表

| 候選 | 類別 | 候選者的嚴重度（信心） | 獨立判定（信心） | 調整後嚴重度 |
|---|---|---|---|---|
| C1 | 憑證處理／授權繞過（流程面） | medium（0.5） | 範圍外（0.7） | low（作為安全發現不成立；剩下的是 P2 等級的流程與驗證缺口，見下方） |
| C2 | 存取控制驗證缺口 | medium（0.45） | 成立（0.6） | medium（只算 fine-grained token 清單的缺口；SSH 金鑰那部分單獨看是 low） |
| C3 | 指令注入／社交工程（流程面） | medium（0.4） | 範圍外（0.85） | low（建議性強化，不是 revision 3.3 的缺陷） |
| C4 | 流程面授權繞過／比對基準被替換 | medium（0.4） | 範圍外（0.8） | low |
| C5 | 存取控制（bypass 範圍） | low（0.4） | 範圍外（0.8） | informational |
| C6 | 驗證可信度／錯誤的安全保證 | low（0.35） | 成立（0.55） | low（P2：值得記錄，不擋任何事） |
| C7 | 發布完整性（CHANGELOG 範圍） | low（0.5） | 成立（0.75） | low |
| C8 | 流程面控制只靠指令優先順序 | low（0.3） | 範圍外（0.85） | low（不採計；屬 B1／B4 已明文接受的殘餘風險） |
| C9 | 偵測檢查的可信度 | low（0.3） | 成立（0.45） | low（P2） |
| C10 | 偵測缺口（供應鏈） | low（0.4） | 範圍外（0.75） | low（僅為加固建議，不屬於 revision 3.3 宣稱的保護範圍被打破） |
| C11 | 安全保證敘述不精確 | low（0.35） | 誤報（0.8） | 無（頂多算 informational 的措辭建議） |
| C12 | 測試保真度／測試安全 | low（0.3） | 誤報（0.88） | none（作為安全發現不成立；(3)(4) 只算 P2 等級的測試穩健度備註） |
| C13 | 紀錄完整性 | low（0.25） | 誤報（0.7） | none（安全面）；文件精確度若要處理，最多算 P2 |
| C14 | 失敗處理缺口 | low（0.3） | 誤報（0.75） | none（若要記錄，只算 P2 文件完整性，不算安全發現） |
| C15 | 存取控制盤點範圍 | low（0.25） | 範圍外（0.8） | low |

### C1：使用者推 tag 的指令 `git -c credential.helper= push origin v<V>` 只清掉 credential helper，其他「沒問就送出」或把憑證導去別處的路徑都還在，流程也沒要求「git 沒問憑證就停」

- 位置：docs/agents/release.md:124-129（RP2 的兩個指令與使用者步驟）；docs/agents/release.md:49-52；traceability.md D18（:584）；spec.en.md:158-163
- 嚴重度（候選者）：medium；類別：憑證處理／授權繞過（流程面）；信心：0.5
- 前提條件：攻擊者是同一個 macOS 帳號上被入侵的 agent，或被攻破的 devDependency，可以改使用者 clone 的 `.git/config`、`~/.gitconfig`、shell rc 或 `~/.ssh`；也可能只是誠實的設定殘留，例如 IDE 終端機的 GIT_ASKPASS、SSH remote
- 流程：使用者在共用帳號上的 clone 執行 agent 給的 push 指令。`-c credential.helper=` 只會清空 helper 清單，下面幾條路徑都不受影響：(1) `remote.origin.url`／`pushurl`／`url.<base>.insteadOf` 被改成 SSH（`git@github.com:`），就改用 `~/.ssh` 裡的金鑰，根本不會問 tag-push 憑證；(2) URL 裡帶 userinfo（`https://x:TOKEN@github.com/...`）；(3) `http.extraHeader` 或 `http.<url>.extraHeader` 帶 Authorization；(4) `GIT_ASKPASS` 或 `core.askPass`：VS Code、JetBrains 的整合終端機預設會設 GIT_ASKPASS，可能自動回應 IDE 的 GitHub OAuth token（repo scope），或由攻擊者的 askpass 程式記下使用者輸入的 token；(5) `insteadOf`／`pushurl` 指向攻擊者的主機時，git 照樣提示輸入，使用者就把 tag-push 憑證交了出去，而 git 回報的還是「推送成功」。RP2 只寫 "gives the tag-push credential when git asks for it"，以及「git 回報的不是新 tag 建立並推送就停」；沒有要求「git 沒有問憑證、或提示的主機不是 github.com 就停」，也沒有要求先確認 `git remote get-url --push origin`。R2「檔案不寫出上游 slug」的規則又讓指令只能經由 `origin` 間接指定。
- 影響：D18 宣稱 tag-push 憑證「不存放在帳號上」，也只有它能推 tag，這兩點都可能悄悄失效：推送改用帳號上存著的 SSH 金鑰或其他 token；tag-push 憑證被導到外部主機或被 askpass 記下，之後攻擊者就能在任何 commit 推 `v*` tag。MN8 結果若是 (iii)（agent 的 token 被 GitHub 擋下），這條路會重新打開「agent 能推 v* tag」。錯的 commit 仍由 RP5 (b)、(c) 的網頁比對擋下，所以最壞情況是 tag-push 憑證外洩、版號被燒掉，或 release 被錯的 commit 卡住。
- 證據：release.md:125 `git -c credential.helper= push origin v<V>`；:127-129 只要求 "gives the tag-push credential when git asks for it. If git reports anything but the new tag created and pushed, the user stops"。SH11（release-docs.test.mjs:427-456）刻意移除 GIT_ASKPASS／SSH_ASKPASS、把 core.askPass 設成空字串、設 GIT_CONFIG_NOSYSTEM，等於承認這些路徑不在指令的保護範圍內。B4（spec.en.md:301-）只提到「tag-push 憑證在輸入的當下」可被觸及，沒有提到推送根本沒用到它的情況。
- 修補建議（候選者）：RP2 加上三條可檢查的停止條件：(a) 推送前使用者執行 `git remote get-url --push origin`，確認是 `https://github.com/` 開頭的上游位址；(b) git 沒有提示輸入憑證，或提示裡的主機不是 github.com，就停下並回報（這時 tag 可能已經推出去，要寫進紀錄）；(c) 指令改成 `env -u GIT_ASKPASS -u SSH_ASKPASS git -c credential.helper= -c core.askPass= -c http.extraHeader= push origin v<V>`，並要求在系統終端機（不是 IDE 終端機）執行。B4 補上「推送可能用到帳號上存著的其他憑證」這一句。
- **獨立判定：範圍外**（信心 0.7；調整後嚴重度：low（作為安全發現不成立；剩下的是 P2 等級的流程與驗證缺口，見下方））

  判定理由：

  結論：這個候選列出的攻擊路徑，revision 3.3 的 B4 都已明文列為接受的殘餘風險，所以判為 out-of-scope。不過其中有一個「誠實設定殘留」的小缺口確實存在，屬於 P2 等級，供使用者裁決。
  
  一、技術事實成立
  `-c credential.helper=` 只會清空 helper 清單，碰不到下面這些路徑：SSH remote 或 insteadOf/pushurl、URL 裡的 userinfo、http.extraHeader、GIT_ASKPASS/core.askPass。我在 checkout 裡核對過：
  - release.md:125-129、spec.en.md:177-182、traceability.md:81（D18）都只寫「giving the tag-push credential when git asks」，加上「git 回報的不是新 tag 建立並推送就停」。
  - 沒有任何地方要求「git 沒有問憑證就停」，也沒有要求先確認 `git remote get-url --push origin`。
  - SH11（create-wxl/test/release-docs.test.mjs:427-456）為了讓測試結果固定，刻意移除 GIT_ASKPASS/SSH_ASKPASS、把 core.askPass 設為空字串，並設 GIT_CONFIG_NOSYSTEM。這表示 SH11 只驗證 credential helper 這一條路徑。
  
  二、攻擊者版本屬於 B4 已接受的殘餘風險
  候選列的前提有兩種：被入侵的 agent，或被攻破的 devDependency，可以改 .git/config、~/.gitconfig、shell rc、~/.ssh。對照 spec.en.md:311-322 的 B4「Does not protect」：
  - 明寫「a shim can change what the user's `git` or `npm` does」。
  - 明寫「the user's terminal」在 agent 可觸及的範圍內。
  - 明寫「the tag-push credential while the user types it」。
  - 明寫「A compromised agent can therefore push a tag at a wrong commit through the user's `git`, or capture the tag-push credential, which can push a `v*` tag but cannot change a ruleset; RP5 on web pages catches a wrong commit」。
  - 並說明使用者選擇不設第二個 macOS 帳號（D20）。
  
  release.md:363-368 也寫了同樣的內容。候選列出的 (1)–(5) 只是達成上述結果的不同手法：改寫 remote 或 insteadOf 讓憑證送往攻擊者主機、askpass 記下輸入的憑證、改用 ~/.ssh 金鑰推送。結果也完全落在 B4 的描述內：tag-push 憑證外洩、tag 推在錯的 commit、版號被燒掉。候選自己也承認，錯的 commit 由 RP5 (b)、(c) 在網頁上擋下。至於 MN8 (iii) 的情況（agent token 被擋），B4 同樣涵蓋「經由使用者的 git 推 tag」。所以攻擊者版本沒有打開 revision 3.3 沒承認的新能力。
  
  三、誠實設定殘留的小缺口（P2，可修可不修）
  1. SSH remote 加上 ~/.ssh 金鑰是 macOS 開發機很常見的設定。如果使用者的 clone 是 `git@github.com:`，RP2 的 push 會直接用 SSH 金鑰推送成功，git 不會詢問憑證。依 RP2 現行文字，使用者看到「tag 建立並推送」就會繼續，紀錄 S8-14（traceability.md:366）則會記成「使用者用 tag-push 憑證推送」，但實際上不是。
  2. D18（traceability.md:81）禁止「git … credential with … the `repo` scope … stored … in a file」。SSH 金鑰在實質上就是這種憑證，但 MN9（release.md:277-293）只檢查 classic token、OAuth App、GitHub App 和 Keychain，沒有檢查 Settings → SSH and GPG keys。agent 的 hint `gh api repos/<owner>/<repo>/keys` 查的是 deploy key，不是使用者的 SSH 金鑰。所以 D18 的這條禁令沒有任何驗證出口。
  3. 這個殘留本身不構成可利用的漏洞：誠實的 agent 不推 tag；要用到這把金鑰，前提又回到被入侵的 agent，也就是 B4。影響僅限於 D18 的流程宣稱與 S8-14 的紀錄可能悄悄失真。
  4. IDE 的 GIT_ASKPASS（VS Code、JetBrains 的 GitHub OAuth）帶 repo scope，MN9 (b)「Authorized OAuth Apps lists no app with the `repo` scope」會抓到，不構成缺口。URL userinfo 和 extraHeader 屬於 D18 已禁止的「a file」，誠實殘留的可能性很低。
  
  四、嚴重度判斷
  候選評的 medium 高估了。作為安全發現，它是 out-of-scope（B4 已接受）。剩下的是 P2 的流程與驗證缺口，涉及 docs/agents/release.md:125-129 和 release.md:277-293（MN9）。

  判定者的修補建議：建議（P2，讓使用者決定要不要做，不是必要修正）：
  (a) RP2 的使用者步驟加一條可檢查的停止條件：如果 git 沒有詢問 tag-push 憑證就完成推送，使用者停下並回報，紀錄寫明「沒有使用 tag-push 憑證」。這時 tag 可能已經推出去，依現有 F 列處理。
  (b) RP2 推送前，使用者執行 `git remote get-url --push origin`，確認是 `https://github.com/` 開頭的 HTTPS 位址。
  (c) MN9 (b) 或 (d) 加讀 github.com 的 Settings → SSH and GPG keys，以及本機 ~/.ssh，讓 D18「不存放在檔案裡」這條禁令有驗證出口。也可以讓 D18 明寫 SSH 金鑰包含在禁令內。
  (d) 候選建議的 `env -u GIT_ASKPASS ... -c http.extraHeader=`、「在系統終端機執行」都可以補，但它們防的是被入侵 agent 改設定，屬於 B4 範圍，效益有限。B4 不需要改寫，現有的「a shim can change what the user's git does」已經涵蓋。

- 修補狀態：不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。其中 SSH remote 的誠實設定殘留，由 code review 的 SPEC-01（dispositions 第 2 項）與第 1 項處理。

### C2：MN9 的盤點漏掉 SSH 金鑰、其他 fine-grained token 與組織層級的 token 清單，D18 的「帳號上沒有其他能推 tag 或有 admin 的命令列憑證」無法被 MN9 驗證

- 位置：docs/agents/release.md:277-293（MN9）；traceability.md MN9（:676）與 D18（:584）；spec.en.md B4 Protects（:301 起）
- 嚴重度（候選者）：medium；類別：存取控制驗證缺口；信心：0.45
- 前提條件：使用者的 GitHub 帳號加入了 SSH 金鑰，私鑰放在共用帳號的 `~/.ssh`；或帳號上留著別的 fine-grained PAT（例如舊的、有 Administration 的 token），存在某個檔案或環境變數裡；攻擊者是被入侵的 agent 或被攻破的 devDependency
- 流程：MN9 (a) 只看 agent 那把 token 的頁面，(c) 只看 tag-push 憑證的頁面，(b) 只看 classic token、OAuth App、GitHub App，(d) 只看 Keychain。沒有讀 Settings → SSH and GPG keys，也沒有讀 Fine-grained tokens 的完整清單，或組織的 Settings → Personal access tokens → Active tokens，所以抓不到第三把有 Administration 的 fine-grained token。SSH 金鑰代表使用者本人，在 ruleset 的 role bypass 下多半能建立 `v*` tag（creation bypass 給的是 Repository admin 角色），也能透過 pull_request bypass 動到 main；它不需要 Keychain，也不經過 credential helper，`credential.helper=` 擋不到它。
- 影響：MN9 報告與 S8-15 判定「符合期望值」時，帳號上可能仍有一把能推 `v*` tag 的長效憑證（SSH 金鑰），或一把有 Administration、能停用 MN7 第二條 ruleset 再移動 tag 的 token（D21 的路徑）。B4 的 Protects 句與 D18 的禁止敘述會因此不實。後者的後果是已發布的 tag 可以被移動，ADR-0009 的升級 base 被換掉。
- 證據：release.md:277-291 MN9 (a)–(e) 的項目清單裡沒有 SSH keys，也沒有 fine-grained token 的完整清單；release.md:41-42 "No token, OAuth app authorization, or git or `gh` credential with Administration or the `repo` scope is stored for command-line use on the account"，而 MN9 是這句話唯一的驗證出口。chain analysis V-6 只盤點過 deploy key 與 collaborator。
- 修補建議（候選者）：MN9 增加：(f) Settings → SSH and GPG keys 列出的每把金鑰與它所在的機器，期望值是這台機器上沒有（或明列例外）；(g) Fine-grained tokens 的完整清單（或組織 Settings → Personal access tokens → Active tokens），期望值只有 agent 的 token 與 tag-push 憑證兩把；(h) repository 的 Deploy keys 頁面沒有可寫入的金鑰。S8-15 同步加入這些項目。
- **獨立判定：成立**（信心 0.6；調整後嚴重度：medium（只算 fine-grained token 清單的缺口；SSH 金鑰那部分單獨看是 low））

  判定理由：

  結論：成立，但只有一半站得住。主要缺口是 MN9 沒有盤點 fine-grained token 的完整清單；SSH 金鑰與 deploy key 的部分，實際影響比候選描述的小。
  
  一、違反的要求（已逐行對照 checkout）
  - D18（traceability.md:81）明文禁止：帳號上存放任何具 Administration 權限或 `repo` scope 的 token，供命令列使用。禁止範圍包括 `gh` 設定、credential helper、keychain、環境變數或檔案。
  - B4 Protects（spec.en.md:302-305）宣稱「the user reads this on github.com before every tag (D18, MN9)」；release.md:39-42 也是同樣的說法。
  - MN9 是這項宣稱唯一的驗證出口（release.md:277-293；S8-15 在 traceability.md:367）。
  
  二、證據
  - MN9 (a) 只讀 agent 那把 token 的頁面，(c) 只讀 tag-push 憑證的頁面。
  - MN9 (b) 標明是 account-wide，但只列 classic PAT、Authorized OAuth Apps 和 GitHub Apps，沒有要求列出 Settings → Fine-grained tokens 的完整清單，也沒有組織的 Settings → Personal access tokens → Active tokens。
  - MN9 (d) 只看 Keychain，不涵蓋檔案與環境變數。
  - T-0075 的使用者步驟 2（T-0075-agent-user-isolation.md:159-163）只清掉 `gh` 的 OAuth、keychain 與使用 `repo` scope 的 app，沒有處理既有的 fine-grained token。
  
  三、具體路徑
  假設帳號上還留著一把舊的 fine-grained token，對上游 repository 有 Administration，存在 dotfile 或 `GH_TOKEN`/`GITHUB_TOKEN` 環境變數裡。
  - 誠實情境：`gh` 會優先使用環境變數裡的 token，agent 自己的工具因此持有 admin，D18 的目的直接落空。agent 的提示 `gh auth status` 只會顯示一把 `github_pat_` token，分不出是哪一把。
  - 被入侵情境：這把 token 可以透過 API 停用 MN7 的第二條 ruleset，再移動 `v*` tag，也就是 D21 的路徑。
  - 兩種情況下，MN9 (a)–(e) 全部可以照期望值回報，S8-15 也會判定符合期望值。
  
  四、與 B4 已接受風險的關係
  B4 Does not protect 已經承認，瀏覽器裡已登入的 github.com session 是帳號上的 admin 憑證。所以對被入侵的 agent 來說，這不是全新的能力。不過：
  - 明文檔案或環境變數裡的 token，比從瀏覽器 profile 取出 session 容易得多。
  - B4 Protects 明說「沒有這類 token，且使用者每次 tag 前都在 github.com 讀過」，這句驗證宣稱目前不成立。
  因此判定為修訂 3.3 宣稱已關閉、實際仍開著的缺口，不屬於已接受的殘餘風險。
  
  五、候選中較弱的部分
  - SSH 金鑰：D18 的禁止條件是「Administration 或 `repo` scope」。SSH 金鑰沒有 scope，也不能呼叫 API 改 ruleset，而第二條 ruleset 沒有 bypass，所以它不能移動 tag。它能做的是在 creation bypass 下建立 `v*` tag，但 B1 與 MN8 (i) 已經接受「agent 的 token 也可能推得了 tag，只靠流程」。只有 MN8 結果是 (iii)（GitHub 對 agent 的 token 強制規則）時，SSH 金鑰才會繞過這項強制，影響有限，屬於 low。
  - 這台機器上的 remote 是 HTTPS（主 repository 的 .git/config:9）。是否真的有 SSH 金鑰，我沒有檢查，也不該讀 `~/.ssh`。
  - deploy key：chain analysis V-6 記錄當時沒有。即使有，也需要 ruleset 另外給 deploy key bypass，才能建立 `v*` tag。
  
  六、受影響的檔案
  - docs/agents/release.md:277-293、:39-42
  - .proj.specs/0009-npm-trusted-publishing/spec.en.md:301-305
  - .proj.specs/0009-npm-trusted-publishing/traceability.md:81、:367
  - .proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:159-163

  判定者的修補建議：一、MN9 (b) 加上帳號層級的 fine-grained token 清單。在 Settings → Developer settings → Personal access tokens → Fine-grained tokens 列出每一把 token，期望值是只有 agent 的 token。tag-push 憑證若在同一帳號下，也列為允許項。其他每一把 token 要寫明它的 repository 存取範圍與權限，確認沒有一把對上游有 Administration；使用者在另一台機器保留的例外，要連同那台機器一起寫出來。
  
  二、MN9 再加一項：組織的 Settings → Personal access tokens → Active tokens 列出的 token，期望值同上。
  
  三、SSH 金鑰與 deploy key 作為選擇性的補充項，可以列為 low：
  - Settings → SSH and GPG keys：寫出每把金鑰所在的機器，期望值是這台機器上沒有；或在 B4 Does not protect 明寫「SSH 金鑰可以建立 `v*` tag，跟 token 一樣只靠流程」。
  - repository 的 Deploy keys 頁面：沒有可寫入的金鑰。
  
  四、同步修改以下各處：S8-15 的期望值、traceability 的 MN9 列、spec.zh-TW 與 spec.en.md 的 MN9／B4，以及 T-0075「使用者在下次 release 前要做的事」步驟 2。步驟 2 補上「撤銷其他具 Administration 的 fine-grained token，並清掉檔案與環境變數裡的 `GH_TOKEN`/`GITHUB_TOKEN`」。
  
  五、另外可以考慮把 MN9 (d) 擴大到「shell 設定檔與環境變數裡沒有 GitHub token」。這一項同樣註明是依賴共用帳號的讀數，只能算 hint 等級的旁證。

- 修補狀態：套用：dispositions 第 1 項（與 SPEC-04 同一項）。MN9 (b) 補讀帳號完整的 Fine-grained tokens 清單、組織的 Personal access tokens → Active tokens、Settings → SSH and GPG keys 與 repository 的 Deploy keys（或改在 B4 Does-not-protect 明寫 SSH key 也能建立 `v*` tag、靠程序約束）；RP2 改為 MN9 除 (d) 外每項都等於預期值，否則在推 tag 前停下，由使用者決定並記在發布 ticket；同步更新 S8-15、trace 的 MN9 列與 spec

### C3：agent 交給使用者貼上執行的兩條指令，使用者只核對 `git tag` 那條的 40 碼，其餘字元（包括 push 指令全文）都沒有核對

- 位置：docs/agents/release.md:123-128；spec.en.md:158-163；traceability.md RP2（:641）與 Self-check 3.3（:525）
- 嚴重度（候選者）：medium；類別：指令注入／社交工程（流程面）；信心：0.4
- 前提條件：被入侵的 agent（prompt injection）；使用者把 agent 訊息裡的指令複製到自己的終端機執行
- 流程：RP2 要求 agent「把兩條指令交給使用者、不要自己執行」，使用者「確認 `git tag` 指令裡的 40 個字元等於自己讀到的 SHA」之後執行。這次變更新開出的介面是：agent 寫的文字在使用者的互動式終端機執行。攻擊者可以：(1) 把 push 指令換成 `git -c credential.helper=store push origin v<V>`，或 `-c credential.helper='!f(){ tee -a ~/.x; }; f'`，持久記下 tag-push 憑證；(2) 在 `-m "WXL <V>"` 裡藏 `$(...)` 或 `;` 接其他指令；(3) 用 bidi 或零寬字元讓畫面顯示的文字與 shell 實際收到的不同；(4) 換掉 tag 名稱或 remote 名稱。Self-check（:525）只檢查 D15「agent 不提出 SHA」，沒有檢查指令其餘部分的完整性。
- 影響：tag-push 憑證可能被永久存到帳號上或被外送，D18 的前提失效；之後攻擊者可以在任何 commit 推 `v*` tag。錯的 commit 仍由 RP5 擋下；憑證外洩、版號被燒掉、使用者的終端機在輸入憑證的同一時間執行攻擊者的程式碼，這些擋不下來。
- 證據：release.md:123-128："It then gives the user two commands … and does not run them … after checking that the 40 characters in the `git tag` command equal the SHA they read"。文件沒有要求逐字核對 push 指令，也沒有要求使用者從 github.com 上的 release.md 自己抄指令。
- 修補建議（候選者）：改成由使用者從 github.com 上的 `docs/agents/release.md` 自己複製兩條指令範本，只代入版號與自己讀到的 SHA；agent 只提供版號，不提供可以直接執行的整行指令。或者要求使用者逐字比對 agent 給的指令與 github.com 上 release.md 的範本，並在指令只含 ASCII 可列印字元時才執行。B4 補上「agent 提供的指令文字」這條路徑。
- **獨立判定：範圍外**（信心 0.85；調整後嚴重度：low（建議性強化，不是 revision 3.3 的缺陷））

  判定理由：

  我對照 checkout 實際走了一遍攻擊路徑。結論：這條路徑確實存在，但它能造成的每一項影響，spec 0009 revision 3.3 的 B4 都已經明確列為接受的殘留風險。它不是這次變更新開的權限，所以判為 out_of_scope。
  
  1. 描述正確的部分：docs/agents/release.md:123-128 與 spec.en.md:175-179 只要求使用者核對 `git tag` 指令裡的 40 碼，沒有要求核對 push 指令全文、`-m` 參數、tag 名稱或 remote 名稱，也沒有限制只能含 ASCII 字元。
  
  2. 這條路徑沒有開出新的能力。spec.en.md:311-322（B4「Does not protect」）已經寫明，被入侵的 agent 本來就碰得到以下東西：
     - 「the command-line tools (a shim can change what the user's `git` or `npm` does), the user's terminal」
     - 「the tag-push credential while the user types it」
     - 明文寫出「A compromised agent can therefore push a tag at a wrong commit through the user's `git`, or capture the tag-push credential」
  
     也就是說，agent 不用改它交出去的指令文字，也能做到候選列出的四種攻擊。例如在共用帳號的 PATH 放一個 `git` shim、改 `~/.zshrc` 或使用者 clone 的 `.git/config`（`core.askPass`、`url.<x>.insteadOf` 等），都能記下憑證、換掉 tag 或 remote、在使用者的終端機執行任意程式碼。docs/agents/release.md:363-368 也同樣把「the command-line tools, the user's terminal … the tag-push credential while it is typed」列為不保護的範圍。
  
  3. 候選列出的影響逐項對照：
     - 「tag-push 憑證被永久存下或外送」：B4 已接受（capture the tag-push credential）。
     - 「之後可以在任何 commit 推 v* tag」：B1（spec.en.md:275-283）與 release.md:350-355 已接受。依 MN8 的結果 (i)，agent 自己的 token 也可能推得動 tag，而且已註明這條規則只靠流程（procedural）。
     - 「錯的 commit」：候選自己也承認 RP5 (b)(c) 會擋下。
     - 「版號被燒掉」：屬於同一個殘留風險。spec 本來就接受 tag 只要存在就算一次 upstream release（release.md:345-346）。
  
  4. 候選的論點是 D18 的前提失效。但 D18 只保證 agent「自己的」工具裡沒有 admin 權限，B4 也明說 D18 擋不住被入侵的 agent。所以這不是「與 revision 3.3 的宣稱相反、卻放著沒處理」的情形。
  
  5. 另外，release.md:128-129 規定「If git reports anything but the new tag created and pushed, the user stops and reports」。這能部分偵測 tag 或 remote 被換掉；不過對 shim 偽造的輸出沒有效果，這點同樣屬於 B4。
  
  殘留的一點小意見（P2 等級的建議，不是發現）：改成由使用者自己從 release.md 抄指令範本，能提高對誠實但出錯的 agent（例如打錯字）的防護。但在共用 macOS 帳號的前提下，這對被入侵的 agent 沒有實質效果，因為 B4 已經點名 shim 與 terminal 都在 agent 的觸及範圍內。

  判定者的修補建議：不需要為了安全修改 revision 3.3。要強化的話，屬於可選的 P2 項目，有兩個方向：
  (a) release.md 的 RP2 改成由使用者從 github.com 上的 release.md 範本自己組出兩條指令，或逐字比對 agent 給的整行指令，主要用途是防止誠實的 agent 出錯。
  (b) 在 B4 的「Does not protect」補一句「the text of commands the agent gives the user to run」，讓列舉更完整。
  
  真正能關掉這條路徑的，是 spec 已經寫明、但使用者選擇不採用的「第二個 macOS 帳號」（D20）。

- 修補狀態：不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。

### C4：release.md 沒有寫出 D19 認定「RP1 的 PR」的條件（看 Files changed），加上 agent 的 token 能自己合併 PR，信任根可以被誘餌 PR 取代

- 位置：docs/agents/release.md:99-104（RP2 SHA 來源）、:150-155（RP5 (b) 的基準值）；traceability.md D19（:585）、Self-check :509、:524；CONTRIBUTE.md「Protect main」（required_approving_review_count 0，chain analysis V-7）
- 嚴重度（候選者）：medium；類別：流程面授權繞過／比對基準被替換；信心：0.4
- 前提條件：被入侵的 agent：D18 給 agent 的 token Contents write 與 Pull requests write，而 main 的 ruleset 不要求審查人數；或者有 PR write 與 contents write 的 write collaborator、GitHub App（V-6）
- 流程：RP2 與 RP5 的比對基準都是「已合併的 pull request 的 commit 頁面」。使用者要「從 repository 的 Pull requests 頁面」找到它，但 release.md 沒有說明怎麼認出哪一個是 RP1 的 PR；認定條件（Files changed 把兩份 manifest 的 version 改成 `<V>`，並加入 CHANGELOG 條目）只寫在 traceability D19。D19 又明說「誰合併不在檢查之內」，Self-check :509 也確認「token can merge as today」。攻擊者可以搶在使用者之前，開一個標題相同、同樣改版號與 CHANGELOG、但夾帶惡意程式的 PR，等 CI 通過後自己合併。使用者看 Pull requests 頁面，可能把它當成 RP1；之後 RP2、RP5 都拿這個 merge commit 當基準，前後一致地比對成功。
- 影響：所有網頁比對（D16、D19）都成立，最後核准的卻是惡意 commit：teacher 用 `npm create wxl` 拿到惡意版本。這是 chain analysis I-1 的殘留，但 T-0075 新定義了 agent token 的權限（D18），把「誰合併」明確排除在檢查之外，而且操作文件少了認定條件，使用者依文件找不到唯一的 PR。
- 證據：release.md:101-103 "they reach that pull request from the repository's Pull requests page, not through a link, number or address the agent gives"，沒有任何辨識條件；在 checkout 裡用 Grep 搜「Files changed」，release.md 沒有命中，只有 traceability.md:585（D19）與 :524。
- 修補建議（候選者）：把 D19 的認定條件逐字寫進 release.md 的 RP2 與 RP5 (b)，並補上：同一個 `<V>` 若有兩個以上已合併的 PR 都改了版號或 CHANGELOG，就停下。另外考慮讓 RP1 要求合併者必須是使用者本人（PR 頁面的「merged by」），或把 `Protect main` 的審查人數設為 1，並把 agent 的 token 排除在可以核准的人之外。
- **獨立判定：範圍外**（信心 0.8；調整後嚴重度：low）

  判定理由：

  結論：這個候選列為 out-of-scope。真正的攻擊面是 chain analysis 的 I-1，在 T-0075 之前就存在，也已經延後處理；revision 3.3 沒有宣稱擋得住它。文件缺口確實存在，但只算 P2 的規格一致性問題，不是可利用的安全弱點。
  
  一、文件缺口屬實，但已經有人記錄。
  - D19 認定「RP1 的 PR」的條件只寫在 traceability.md:82（D19 本文：Files changed 把兩份 manifest 的 `version` 改成 `<V>`，並加入 `<V>` 的 CHANGELOG 條目；誰合併不在檢查之內）和 :524。
  - docs/agents/release.md:99-104（RP2）與 :150-155（RP5 (b)）都只說「從 Pull requests 頁面進去」，沒有寫怎麼認出是哪一個 PR。
  - 這個缺口在 T-0075 執行階段的審查已經記成 P2-04，留給 stage 6 處理（.proj.tickets/0009-npm-trusted-publishing/T-0075-agent-user-isolation.md:342：「P2-04 D19's way to recognise RP1's pull request is not in RP2」）。
  
  二、攻擊路徑本身成立，但跟「誘餌 PR」或這次的 diff 無關。
  - 被入侵的 agent 拿著 Contents write 與 PR write，再加上「Protect main」不要求審查人數（chain-analysis.md:40 的 V-7），本來就能把任何夾帶惡意程式的 PR 自己合併進 `main`。
  - RP1 是 squash merge 到 `main` 上，它的 tree 一定包含先前合併的所有內容。所以攻擊者不用搶在使用者前面開一個同名的誘餌 PR：只要在 RP1 之前合併任何一個 PR，或直接在 agent 自己寫的 RP1 內容裡夾帶，結果都一樣。
  - RP2 與 RP5 的 SHA 比對只保證「發布的 commit 就是使用者認定的那個 merge commit」，從來不保證內容無害。chain-analysis.md:101 的 I-1 原文就是「RP5 只比對 SHA，不看內容」，所以這正是 I-1。
  - 即使把 D19 的認定條件逐字寫進 release.md，誘餌 PR 一樣符合「改兩份版號、加 CHANGELOG」這個條件，擋不住它。建議的主要修法因此沒有安全上的效果。
  
  三、這不是 T-0075 引入的，也沒有違反 revision 3.3 的宣稱。
  - D18（traceability.md:81）把 agent 的權限從 revision 3.3 之前的 repository admin（chain-analysis.md:94 的 R-3）縮小成 fine-grained token。新權限是舊權限的子集，沒有新增能力。
  - 「誰合併不在檢查之內」是明訂沿用的既有決定（traceability.md:509「the token can merge as today」、:524「Not a new decision: who merges」），不是新開的洞。
  - spec.en.md:267-326 的 B1–B4 沒有任何一條宣稱擋得住「`main` 上被合併進惡意內容」。D19 只負責讓比對值的來源不經過 agent 給的連結（C1、C2）。
  - spec.en.md:311-322 的 B4 也明說：瀏覽器 profile 與擴充功能，以及使用者在 github.com 的登入 session，都在被入侵 agent 的能力範圍內。所以「網頁顯示的內容可信」本來就不是對抗被入侵 agent 的保證。
  
  四、「Protect main」不要求審查人數這件事已經排進後續工作。
  - retrospective.md:58 寫明要檢討「Protect main」不要求審查人數，以及兩個 GitHub App 的 `contents: write` 是否必要（I-1、I-6、V-6、V-7）。
  - 它屬於另一張票或使用者決策的範圍，不在 T-0075 之內。
  
  殘留疑點：如果使用者希望 RP1 的認定本身能抵擋混淆（同一個 `<V>` 有兩個 PR），這是規格強化的需求。依現行 revision 3.3，這不算漏洞。

  判定者的修補建議：1. 文件一致性（P2，已記成 P2-04，stage 6 處理）：把 D19 的認定條件（Files changed 把 `package.json` 與 `create-wxl/package.json` 的 `version` 都改成 `<V>`，並加入 `<V>` 的 CHANGELOG 條目）寫進 release.md 的 RP2 與 RP5 (b)。可以再加一句：同一個 `<V>` 若有兩個以上已合併的 PR 符合這個條件，就停下回報。這一步只能減少操作上的混淆，擋不住被入侵的 agent。
  
  2. I-1 本身：依 retrospective.md:58 另外開票或交給使用者決定。可以考慮的做法有兩個。其一，把「Protect main」的 required_approving_review_count 設為 1 以上，並讓 agent 的 token 無法核准。其二，在 RP1 要求使用者本人審查整個 diff 並親自合併。是否修改 D19 的「誰合併不在檢查之內」，需要用新的 D 編號，由使用者裁決。

- 修補狀態：不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。

### C5：MN8 只探測 tag creation ruleset 的 role bypass，同一個 RepositoryRole（admin）bypass 也出現在「Protect main」（bypass_mode pull_request），agent 的 token 可能可以在 required checks 失敗時合併 PR，B1、B4 沒有提到

- 位置：CONTRIBUTE.md:370-372、:439-441（bypass_actors：OrganizationAdmin、RepositoryRole 5，pull_request 模式）；docs/agents/release.md:254-275（MN8）；traceability.md Self-check :513
- 嚴重度（候選者）：low；類別：存取控制（bypass 範圍）；信心：0.4
- 前提條件：MN8 的結果是 (i)：GitHub 把 agent 的 fine-grained token 當成擁有 admin 角色的使用者，給它 role bypass；攻擊者是被入侵的 agent
- 流程：D18 的前提是 agent 的 token「沒有 Administration」，但 ruleset 的 bypass 依角色判斷。若 (i) 成立（agent 的 token 可以繞過 creation ruleset），同一個角色在「Protect main」的 pull_request bypass 很可能也適用，agent 就能合併 required status checks（test、build、prose-audit）沒過的 PR。MN8、B1、B4 都只談 `v*` tag，沒有談 main。
- 影響：被入侵的 agent 可以讓沒通過 CI 的程式碼進入 main，再由後續 release 帶走；配合 C4，RP2、RP5 的比對都會通過。
- 證據：CONTRIBUTE.md:371-372 的 bypass_actors；traceability.md:513 只分析了「MN7's creation ruleset bypass (Repository admin role)」；release.md MN8 的四種結果都只影響 RP2。
- 修補建議（候選者）：MN8 加一步：用 agent 的 token 在一個刻意讓 required check 失敗的測試 PR 上嘗試合併（或閱讀 ruleset insights），記錄 bypass 是否適用；B1、B4 依結果寫明。也可以把「Protect main」的 RepositoryRole bypass 拿掉，只留 OrganizationAdmin。
- **獨立判定：範圍外**（信心 0.8；調整後嚴重度：informational）

  判定理由：

  判定：out-of-scope。這是早就存在、也已記錄為接受的殘留，T-0075 沒有引入，revision 3.3 也沒有宣稱這條路被關上。
  
  查證：
  1. 不是這次引入的。CONTRIBUTE.md:370-372、:439-441 的 bypass_actors（OrganizationAdmin、RepositoryRole 5，都是 pull_request 模式）不在這次的 diff 裡。diff 對 CONTRIBUTE.md 只動了 :335-348 那段，也就是「upstream 改在 github.com 操作」的說明。T-0075 之前，agent 能用的 gh／git 憑證可能帶 repo scope 或 admin，所以這次的改動只會縮小 agent 的權限，不會放大。
  
  2. revision 3.3 明講 agent 的 token 仍然可以合併 PR。traceability.md:509 寫「the token can merge as today (RP1 unchanged: who merged is not part of D19's check)」；release.md:39-41 也列出 Pull requests read and write、Contents write。B1、B4、D18 都沒有宣稱 agent 不能把程式碼送進 main，也沒有宣稱 required checks 能擋住被入侵的 agent。所以沒有「和 3.3 的宣稱相反卻沒處理」的問題。
  
  3. 這個殘留已經登記並接受。.proj.specs/0009-npm-trusted-publishing/review/chain-analysis.md:101 的 I-1 寫明：「Protect main」不要求審查人數，有 write 權限的人經 PR 合併到 main 的程式，下一次發布會原樣帶走，RP5 只比對 SHA，不看內容。review/security-T-0074.md:85 寫明「I-1 已記錄並接受的殘留」。retrospective.md:58 已經把「MN7 creation 的 bypass 從角色改成指定的人；檢討『Protect main』」列為後續工作。
  
  4. 就算 bypass 真的適用，攻擊能力也幾乎沒有增加。被入侵的 agent 本來就自己寫程式碼和測試，也有 Workflows write，可以讓 CI 變綠，再用合法的方式合併惡意程式碼。test、build、prose-audit 是品質關卡，不是安全控制；release.md:29-30 和 D8 也明講 gate 類檢查「guard against mistakes; they are not controls」。所以「繞過紅燈的 required checks 合併」並沒有在「綠燈合併惡意碼」之外多開一條路。它對 RP2、RP5 的影響（比對通過）跟 I-1 完全一樣，和 C4 串起來也沒有新的效果。
  
  5. bypass 對 fine-grained token 是否適用，本身也沒有證據。spec.en.md:501-503 和 traceability.md:564 把它列為未知事項，只是範圍只寫到 tag。
  
  一個可以補、但不構成 finding 的文件細節：spec.en.md:501 的 Further Notes 和 traceability.md:513 只從 `v*` tag 的角度提 role bypass，沒有附一句同一個 RepositoryRole bypass 也出現在「Protect main」、其後果已由 I-1 涵蓋。這屬於文件完整性的 P2／informational，不是安全漏洞。

  判定者的修補建議：安全面不需要處理。可以選擇補文件：在 spec.en.md 的 Further Notes（:501-503）或 traceability.md Self-check 的 :513 補一句，說明「Protect main」的 RepositoryRole（admin）pull_request bypass 若適用於 agent 的 token，後果已由 chain-analysis I-1（合併到 main 的內容不經 RP5 檢查）涵蓋並接受；要不要像 retrospective.md:58 說的把角色 bypass 改成指定的人，留到後續 epic 再決定。沒有必要在 MN8 加上「紅燈 PR 合併探測」：這個探測需要刻意製造一個紅燈 PR，而且結果不管是什麼，都不會改變 B1 或 B4 的結論。

- 修補狀態：不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。

### C6：MN8 的結果 (iii)「GitHub 會擋 agent 的 token」可以由 agent 自己製造：agent 的那次推送由 agent 自己執行、自己記錄，失敗的原因可能與 ruleset 無關

- 位置：docs/agents/release.md:256-258、:265-273；traceability.md MN8（:675）、S8-17（:369）
- 嚴重度（候選者）：low；類別：驗證可信度／錯誤的安全保證；信心：0.35
- 前提條件：被入侵的 agent，或者只是設定不對（例如 agent 的 git 沒有可用的憑證、push 到 fork、token 缺少 Workflows 以外的權限）
- 流程：(b) 由 agent「用自己的憑證」推 probe tag 並記錄輸出；(d) 使用者只檢查 probe tag 存不存在。agent 推送失敗的原因可能是故意的（推到別的 remote、在 GIT_TERMINAL_PROMPT=0 下沒有憑證），也可能是誤設；兩種都會得到 (iii)。依 :272-273，(iii) 會讓文件寫成「GitHub enforces the tag rule for the agent's credential」。另外兩把 token 的權限不同（agent 的有 Workflows），所以 (iii) 與 (iv) 的差別可能來自 Workflows 權限，不是 ruleset。
- 影響：B1、release.md 可能把只靠流程的限制寫成「GitHub 強制執行」，使用者與審查者因此降低警覺；文件會說 agent 的 token 推不了 tag，實際上推得了。RP5 仍是最後防線。
- 證據：release.md:256-257 "The agent, with its own credential, runs `git push …` and records the output"；:272-273 (iii) 的結論句。沒有任何步驟由使用者獨立確認 agent 那次推送用的是 MN9 (a) 那把 token，也沒有確認失敗訊息是 ruleset 拒絕（例如 `GH013: Repository rule violations`）。
- 修補建議（候選者）：把 (iii) 的條件限定為：agent 的推送輸出含有 GitHub 的 ruleset 拒絕訊息（GH013／「Repository rule violations」），而且使用者在 repository 的 Rules → Insights 頁面看到同一次被拒絕的推送，以及推送者的身分；否則視同 (i)。
- **獨立判定：成立**（信心 0.55；調整後嚴重度：low（P2：值得記錄，不擋任何事））

  判定理由：

  結論：成立，但只成立一半，嚴重度低。不實的是文件的說法，沒有任何控制因此變弱。
  
  一、成立的部分：設定錯誤時，結果 (iii) 可能被誤判。
  - docs/agents/release.md:256-258 的 (b) 寫「The agent, with its own credential, runs `git push …` and records the output」。整個流程只有 agent 自己記錄的輸出，能說明 agent 那次推送為什麼失敗。
  - (d)（:261-262）只要使用者到 Tags 頁看 probe tag 存不存在。
  - (iii)（:271-272）只寫「the agent's push refused」，沒有定義「refused」是指 GitHub 的 ruleset 拒絕（例如 GH013 / Repository rule violations）。網路失敗、sandbox 擋住連線、GIT_TERMINAL_PROMPT=0 時沒有憑證、推到別的 remote，都會讓 probe tag 不存在。只要使用者的推送成功，結果就是 (iii)。
  - traceability.md:369 的 S8-17 要求「B1's sentence on MN8 … match the result」。所以結果是 (iii) 時，spec B1（spec.en.md:279-280）與 release.md:351-353 會被改寫成「GitHub 會替 agent 的憑證強制執行 tag 規則」。這和 revision 3.3 的說法「MN8 records how GitHub treats them」不符：這個流程可能記錯，卻沒有步驟能發現。
  - 有一點讓這個問題更可能發生：spec B4（spec.en.md:321）自己寫「With one GitHub account, github.com cannot tell the agent's tag push from the user's」，B1 也預期兩把 token 會被一視同仁。依文件自己的預期，(iii) 本來就是意外的結果，被誤判的機率因此偏高。
  - 有一點會減輕問題：S8-17 要求逐字引用 (b) 的輸出，審查者看得到「Could not resolve host」之類的錯誤。但沒有任何規則要求依拒絕訊息分類，所以仍然算缺口。
  
  二、不成立或不在範圍內的部分。
  - 被入侵的 agent 故意偽造 (iii)：屬於 B4 已接受的殘餘風險，不在範圍內。spec.en.md:318-321 已經寫明被入侵的 agent 能透過使用者的 git 推 tag，或截取推 tag 專用的憑證。release.md:64-65 與 B4:308-310 也把 agent 記錄的東西定位為「hint」與「Checks of honest procedure, not controls」。偽造 (iii) 不會讓被入侵的 agent 多得到任何能力。
  - 候選所說「(iii) 與 (iv) 的差別可能來自 Workflows 權限」不成立。agent 的 token 多了 Workflows 權限（release.md:279-280），推 tag 專用的憑證沒有（:288-289）。所以 Workflows 權限只能解釋「使用者被拒、agent 成功」，也就是 (iv)。(iv) 依 :273 已經比照 (ii) 處理：停下來，由使用者決定。這是保守的做法，Workflows 權限不會製造出不實的 (iii)。
  - 影響有上限。RP2（release.md:116-118）把 (i) 與 (iii) 一視同仁，都允許進行。RP5 的 40 碼比對（:354-355）也不受影響。結果是 (iii) 時，不會放寬任何閘門，影響只有文件說法不實，可能降低使用者與審查者的警覺。

  判定者的修補建議：在 release.md 的 MN8 與 traceability S8-17 定義「refused」。(iii) 必須同時符合兩個條件：(b) 的輸出含有 GitHub 的 ruleset 拒絕訊息（`GH013` / `Repository rule violations` 加上 probe ruleset 的名稱），而且使用者在 github.com 的 repository Settings → Rules → Insights 看到同一次被拒絕的推送，以及推送者的身分。其他失敗（網路、沒有憑證、別的 remote）一律不算 (iii)。這時要先修好原因，再用新的 probe tag 名稱重跑 MN8，或者視同 (i)，讓文件維持「procedural」的說法。另外建議：即使結果是 (iii)，B1 的改寫也只能寫成「本次觀察到 GitHub 拒絕 agent token」。B4:321 的殘餘風險說明要保留，不要寫成無條件的強制保證。release-docs.test.mjs 可以加一條 pin，檢查 MN8 的文字含有上述限定條件。

- 修補狀態：套用：dispositions 第 7 項。MN8 定義「被拒絕」：(b) 的輸出帶有 GitHub ruleset 的拒絕訊息（`GH013`／`Repository rule violations` 且點名探測用的 ruleset），且使用者在 github.com 的 Settings → Rules → Insights 看到那次被拒的推送；其他失敗不算 (iii)，修正原因後用新的探測名稱重跑；即使是 (iii)，B1 也只寫「GitHub 在 MN8 拒絕了 agent 的 token」

### C7：MN8 留下的永久 probe tag（`t0075-probe-*`）會干擾 `/tw-emoji-release-note` 的 `git describe --tags --abbrev=0`；而且非 `v*` tag 不受任何 ruleset 保護

- 位置：docs/agents/release.md:262-264（probe tag 永久保留）；.claude/skills/tw-emoji-release-note/SKILL.md:35-42；traceability.md Self-check :517
- 嚴重度（候選者）：low；類別：發布完整性（CHANGELOG 範圍）；信心：0.5
- 前提條件：MN8 執行過，probe tag 指在 main 上、最後一個 `v*` tag 之後；或者有 write 權限的身分（包括 V-6 的 GitHub App 與 agent）事後移動這些沒受保護的 tag
- 流程：RP1 用 `/tw-emoji-release-note` 產生 CHANGELOG 條目，該 skill 以 `git describe --tags --abbrev=0` 找「最後一個 release tag」。probe tag 是 main 上離 HEAD 最近的 tag，會被當成上一次 release，於是 `<last_tag>..HEAD` 漏掉上一個 `v*` 到 probe tag 之間的 commit。probe ruleset 在 (e) 刪除之後，這些 tag 與其他非 `v*` ref 一樣（chain analysis B5）可以被任何 write 身分移動或刪除，等於讓攻擊者能決定 release note 的範圍，藉此隱藏某些變更。Self-check :517 只確認它們不會觸發 workflow。
- 影響：CHANGELOG 與 GitHub Release notes 少列變更；在對抗情境下，使用者與 teacher 讀 release note 時看不到惡意變更。不影響 RP5 的 commit 比對。
- 證據：release.md:263-264 "The probe tags are left in place … and no workflow runs on them"；SKILL.md:36 `git describe --tags --abbrev=0`。chain analysis V-1 的基準是「沒有任何非 v* tag」。
- 修補建議（候選者）：probe tag 改推到不會被 `git describe` 預設選中的命名空間（例如 `refs/probe/t0075-*`，前提是 ruleset 能鎖定它），或在 RP1 註明「last release tag」以 `git describe --tags --abbrev=0 --match 'v*'` 為準；同步修改 release-note skill 的指令（上游優先），也可以在 MN8 結束後由使用者在 github.com 刪除 probe tag，並把它列為 D6 的明文例外。
- **獨立判定：成立**（信心 0.75；調整後嚴重度：low）

  判定理由：

  結論：成立，嚴重度 low。成立的是「功能／完整性」這一面；「攻擊者移動 tag」那一面是既有問題，不是這次變更帶進來的。
  
  一、這次變更確實帶進一個會發生的錯誤（file:line）
  1. docs/agents/release.md:254-264 的 MN8 (b)/(c) 把 `t0075-probe-<a>`/`<b>` 推到「當下 refs/remotes/origin/main 的 40 位 SHA」。(e) 和 :263 明文寫「The probe tags are left in place: nobody following this procedure deletes a tag」，:343 又寫「Nobody following this procedure moves or deletes a tag」，所以照程序做，這兩個 tag 會永久留著。
  2. MN8 的時間點：release.md:117 與 :211 規定 MN8 在「first release ticket after revision 3.3」裡、該 ticket 的 RP1 之前執行。也就是說，probe tag 指向的 main commit 一定在上一個 `v*` 之後，而且已經包含這次 release 大部分的變更。
  3. RP1（release.md:94-95）規定 CHANGELOG 條目用 `/tw-emoji-release-note` 產生。這個 skill 在 .claude/skills/tw-emoji-release-note/SKILL.md:35-39（.agents 版本在 :35）用的是 `git describe --tags --abbrev=0`，接著跑 `git log <last_tag>..HEAD`，沒有加 `--match 'v*'`。
  4. 我查了主 repo 的 /Users/phoenix/dev/browserlab/wxl-platform/.git/packed-refs，裡面沒有任何非 `v*` 的 tag。可見 chain analysis 把 V-1 的基準設成「沒有非 v* tag」，在變更前是對的；MN8 是第一個在 main 上留下非 `v*` tag 的步驟。
  5. 這些 tag 會出現在 agent 的 local clone：`git fetch` 預設會 auto-follow 指向 local 已有物件的 tag，而 RP2 本身就要求先跑 `git fetch origin`。RP1 分支的 HEAD 是 probe commit 的後代，所以 `git describe --tags --abbrev=0` 會回傳 `t0075-probe-*`，而不是上一個 `v*`。結果是：從上一個 `v*` 到 probe commit 之間的所有 commit 都不會出現在 `git log <last_tag>..HEAD` 裡，CHANGELOG 和 GitHub Release notes 會漏掉這次 release 的大部分變更，skill 判斷的 SemVer bump 也可能因此算錯。
  6. 遺漏的規範表面：traceability.md:517 的 Self-check 只確認 probe tag「trigger nothing」（不會觸發 workflow），沒有檢查它和 RP1 release-note 範圍之間的互動。這正好是全域守則第 5 條「加保證類修法要做副作用檢查」沒有涵蓋到的地方。
  
  二、影響範圍
  - 預設只影響 MN8 之後的第一次 release（如果 MN8 因為 (ii)/(iv) 重跑，影響的是重跑之後的那一次）。下一個 `v<V>` 打在 RP1 的 squash commit 上，離 HEAD 更近，之後的 release 就會恢復正常。
  - 不影響 RP5 的 commit 比對，也不影響 publish 的完整性。使用者在 merge RP1 的 PR 時，有機會看到條目變短，但程序沒有要求這項檢查。
  - agent 可能會察覺 `t0075-probe-*`「不是 release tag」，但 skill 的指令是照字面執行，不能依賴 agent 自己察覺。
  
  三、哪些部分不成立，或屬於 out-of-scope
  - 候選描述的對抗情境（有 write 權限的身分移動或刪除沒受保護的非 `v*` tag，藉此操控 release note 的範圍）在變更前就存在：任何有 write 權限的身分本來就能在 main 上建一個任意名稱的非 `v*` tag，造成同樣的效果。這屬於 chain analysis B5 已接受的範圍，不是這次 diff 帶進來的。所以這部分歸為 out-of-scope，不提高嚴重度。
  - 依 ADR-0005，這是發布流程文件的缺陷，不是題目刻意設計的弱點，所以應該列為 finding。
  
  四、分級：low（P2）。它造成 release 文件不完整，不會讓 publish 或 tag 完整性受損；但它是確定會發生的，不是只在理論上可能。

  判定者的修補建議：擇一處理，或合併處理：
  (1) 在 release.md 的 RP1 明文規定「上一個 release tag」以 `git describe --tags --abbrev=0 --match 'v*'` 為準。依「上游優先」原則，先在 harness-agile 的 tw-emoji-release-note skill（.claude 與 .agents 兩份）加上 `--match 'v*'`，再同步回 wxl。
  (2) 或者把 MN8 的 probe ref 改到不會被 `git describe --tags` 選中的位置。例如改用 tag ruleset 能鎖定、但 describe 預設不會選中的形式，或把 probe 指向不在 main 歷史上的 commit。但後者需要重新評估 TP-06 和 Workflows 的探測目的（:274-275 要求 commit 的 tree 含有 `.github/workflows/`）。
  (3) 或者讓使用者在 MN8 結束後到 github.com 刪除 probe tag，同時在 :263、:343 與 D6/D21 加上明文例外（只限 `t0075-probe-*`），並在 traceability.md:517 的 Self-check 補上「probe tag 與 RP1 release-note 範圍」這一列的衝突檢查。

- 修補狀態：套用：dispositions 第 8 項。RP1 寫明上一個 release tag 是 `git describe --tags --abbrev=0 --match 'v*'`，並新增自檢列「probe tag 與 RP1 的 release note 範圍」；不改 `.claude/skills`、`.agents/skills`，記為後續事項（先由上游 harness-agile 的 tw-emoji-release-note 加上 `--match 'v*'` 再同步）

### C8：AGENTS.md hard rule 7 與使用者全域 CLAUDE.md 的 Release 規則（release note 之後自動 `git tag` + `git push --tags`）直接衝突，RP1 又正好呼叫那個 skill；而 MN8 若是 (i)，GitHub 不會擋 agent 的推送

- 位置：AGENTS.md:85-87；docs/agents/release.md:94-97（RP1）、:130-131；traceability.md Self-check :504
- 嚴重度（候選者）：low；類別：流程面控制只靠指令優先順序；信心：0.3
- 前提條件：誠實但照全域規則行事的 agent，或 prompt injection 引用全域規則；加上被攻破的 devDependency 在共用 checkout 裡先建立本機 `v*` tag（例如 `v9.9.9` 指向惡意 commit）
- 流程：使用者全域指令要求 Claude 在 `/tw-emoji-release-note` 產出之後「自動、額外」建立並推送 tag（`git push --tags`），而且明說優先於預設行為。RP1 正好要用這個 skill。專案 hard rule 7 寫了「whatever a general rule says」，但兩份指令的優先順序沒有技術上的保證。`git push --tags` 會把本機所有 tag 都推出去，包括被植入的 `v*` tag。結果若是 (i)，GitHub 全部接受。
- 影響：錯的或惡意的 `v*` tag 被推上去（依 D6、MN7 無法刪除），觸發 publish-npm 與 release.yml，產生一筆 staged entry 與一個 GitHub Release，版號被燒掉；RP5 (a) 會退回非預期的 entry，所以影響主要是完整性與 DoS。
- 證據：AGENTS.md:85-87 hard rule 7；使用者全域 CLAUDE.md Release 段落：「建立並推送 tag（`git tag` + `git push --tags`）」；release.md:95 "The skill only writes the entry"。
- 修補建議（候選者）：除了文字規則，加上一道技術性的阻擋：例如在專案的 `.claude/settings.json` 用 permission deny 擋 `git tag*`、`git push*--tags*`、`git push*refs/tags/v*`，並在 Codex 端設定對應的規則；或者在 RP1 明寫，本 repository 以 release.md 為準，這一點優先於全域的 Release 規則。
- **獨立判定：範圍外**（信心 0.85；調整後嚴重度：low（不採計；屬 B1／B4 已明文接受的殘餘風險））

  判定理由：

  結論：屬於已接受的殘餘風險（out_of_scope），不是本次 diff 引入的缺陷，也沒有和 revision 3.3 的宣稱相矛盾。
  
  我在 checkout 逐項核對過：
  
  1. 指令衝突這一點，本次 diff 已用文字明確處理，而且處理了好幾次，沒有留下空窗：
     - AGENTS.md:85-87 hard rule 7：「The agent never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says」。
     - docs/agents/release.md:95-97（RP1）：「The skill only writes the entry; this step creates and pushes no tag ... whatever a general rule says (U8, D18)」。
     - release.md:129-131（RP2）：「never `git push --tags`, whatever a general rule says (U8)」。
     - traceability.md:56 U8 記錄了使用者的決定：「In this repository RP2 wins over the user's general rule」。traceability.md:504 的 Self-check 也把全域 Release 規則列為已核對、不衝突。
  
     這條路徑以前也審過了：round-2-R.md:63 R-3、chain-analysis.md:83 G4/BB-7、security-T0072 SEC-T0072-05。最後一項的處置就是這次把它升格成 hard rule。所以「沒有寫出優先順序」這個前提不成立。候選真正在說的是「文字規則沒有技術強制」，這一點規格自己就承認了。
  
  2. 規格明文接受「tag 由使用者推」只是程序上的規則：
     - spec.en.md:275-283 B1「Does not protect against a tag at any commit」寫了：「the rule that the user pushes the tag is procedural: GitHub is expected to treat both tokens alike and does not enforce it (MN8 records how it treats them)」。這段也指定由 RP5 (b)/(c) 的 40 位數比對來抓。
     - release.md:266-268 MN8 (i)：「the rule that only the user pushes a `v*` tag is procedural, as the user chose」。release.md:350-355 也寫了同樣的內容。
  
     候選說「若是 (i)，GitHub 全部接受」，這正是規格寫明、由使用者選擇接受的情況。
  
  3. 前提二（被攻破的 devDependency 在共用 checkout 裡植入本機 `v*` tag）落在 B4 的「Does not protect」（spec.en.md:311-322）。B4 明寫共用帳號上的 checkout、命令列工具、shim 都在範圍外，也寫了「A compromised agent can therefore push a tag at a wrong commit」。而且這條攻擊路徑根本不需要誠實的 agent 執行 `git push --tags`：已經能在 checkout 執行程式碼的惡意相依套件，可以直接用帳號上存著的 agent token 推任意 `v*` tag。所以這條串連沒有在 B4 之外多開任何能力。
  
  4. 影響也已經被接受。錯的 tag 會觸發 publish-npm 和 release.yml，產生 staged entry 與 GitHub Release，版號被燒掉。F3（release.md:319-321）、ADR-0009 和 chain-analysis G4 都已接受「tag 會留下、不能刪」。RP5 (a)/(b) 會拒絕非預期的 entry，也就是候選自己認定的「主要是完整性與 DoS」。
  
  5. 我也查了 .claude/settings.json，確實沒有 `git push`／`git tag` 的 deny 規則，所以候選說「沒有技術阻擋」是事實。不過依照 B1/B4 與使用者的決定（D18、D20、U8），不加技術強制是使用者接受的設計，不是違反需求。
  
  結論：這不是 real finding。剩下的價值只是一個可選的縱深防禦建議，見 remediation，交給使用者決定要不要做。

  判定者的修補建議：不需要修。以下只是選用的縱深防禦，由使用者決定：在 .claude/settings.json 的 permissions.deny 加上 `Bash(git push*--tags*)`、`Bash(git push*refs/tags/*)`、`Bash(git tag*)`，Codex 端也設定相對應的規則。這只能防止誠實的 agent 誤照全域規則操作，擋不住 B4 裡被攻破的程式碼。要注意，這個設定檔受 auto mode 保護，必須由使用者自己修改。

- 修補狀態：不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。

### C9：`npm whoami` 的檢查沒有指定 registry；專案或使用者的 `.npmrc` 改了 registry 時，E401 或 ENEEDAUTH 會變成假通過

- 位置：docs/agents/release.md:55-58、:123、:168-169、:184；traceability.md D20（:586）
- 嚴重度（候選者）：low；類別：偵測檢查的可信度；信心：0.3
- 前提條件：checkout 或 `~/.npmrc` 的 `registry=` 被改成其他主機（被攻破的 devDependency、誤設），而 `//registry.npmjs.org/:_authToken` 仍然有效
- 流程：`npm whoami` 查的是設定中的 registry；registry 被換成另一台主機時，那台主機回 401 或沒有對應的 token，輸出就以 E401 或 ENEEDAUTH 結尾，看起來是通過，但 registry.npmjs.org 的 session 仍然有效，agent 讀得到。
- 影響：D20 這項誠實流程檢查漏掉留下的 npm session，也就是 S-3（V-8）原本要抓的情況。
- 證據：release.md:55-56 "The agent runs `npm whoami` … and records that it ends with `E401` or `ENEEDAUTH`"，沒有 `--registry`。
- 修補建議（候選者）：指令固定為 `npm whoami --registry=https://registry.npmjs.org/`，並把 `npm config get registry` 的輸出一起記錄；R2 釘住這個字串。
- **獨立判定：成立**（信心 0.45；調整後嚴重度：low（P2））

  判定理由：

  結論：成立，但只成立在「設定錯誤」這條路徑上。嚴重度 low（P2），信心 0.45。
  
  一、這次 diff 引入的弱點確實存在
  1. revision 3.3 新增的 D20 要 agent 在四個時間點執行 `npm whoami`，檢查輸出是否以 `E401` 或 `ENEEDAUTH` 結尾，並寫進紀錄。四處都沒有指定 registry：
     - docs/agents/release.md:55-56
     - release.md:123
     - release.md:168-169
     - release.md:184
     - F6 的 :334-335
     - spec.en.md:174、:214-215、:309、:420
  2. `npm whoami` 和 `npm logout` 都只查設定中的 registry。
  3. release.md:58-59 寫明這項紀錄的用途是「catches a sign-in left by mistake」。spec B4（spec.en.md:308-310）也把它列為誠實流程的檢查。
  4. create-wxl/test/release-docs.test.mjs:530 只釘住 `npm whoami` 這個字串，沒有釘住 registry。
  
  二、可能發生的情境（誠實的設定錯誤）
  1. 使用者的 `~/.npmrc` 把 `registry=` 設成鏡像站。
  2. 進入 D20 的例外（F6 的 `npm dist-tag add`、`npm deprecate`，或 MN1 的 collaborator 檢查）時，指令對鏡像站會失敗，使用者於是改用 `npm login --registry=https://registry.npmjs.org/` 登入，並在 npmjs 上完成操作。
  3. 事後執行 `npm logout`，但沒有加 `--registry`。這只會清掉鏡像站那邊的 token（本來就沒有），`//registry.npmjs.org/:_authToken` 留了下來。
  4. agent 接著執行 `npm whoami`，查的是鏡像站，得到 `ENEEDAUTH` 或 `E401`，紀錄上就是「通過」。
  5. 結果：D20 本來要抓的「誤留的 npm session」被假通過蓋過去。
  6. 使用者在 Access Tokens 頁的檢查（T-0075 Q11）是另一道補強。但 spec Further Notes（spec.en.md:499-500）已承認，這個頁面會不會列出 `npm login` 建立的 session 還沒驗證，所以補不起這個缺口。
  
  三、不成立或不在範圍內的部分
  1. 候選描述中「被攻破的 devDependency 改 registry」這條路徑屬於 agent 或供應鏈已被攻破，不在範圍內：
     - B4 Does not protect（spec.en.md:311-312）已明列「a shim can change what the user's `git` or `npm` does」。
     - release.md:59 也寫明這不是對抗被攻破 agent 的控制。
  2. checkout 裡沒有任何 `.npmrc`（Glob `**/.npmrc` 結果為空），所以專案層面目前沒有觸發條件。整個情境要靠使用者全域設定錯誤，再加上 login 與 logout 用的 registry 不一致，前提相當窄，因此只評 low。
  3. 候選標示的「traceability.md D20（:586）」位置不對：該檔只有 565 行。D20 相關的列在 traceability.md:529-536、:553、:560。
  
  四、嚴重度與信心的依據
  1. 這只是誠實流程檢查的可信度問題，不是控制失效，所以評 low（P2）。
  2. 信心 0.45 的原因：缺口確實存在，修正成本也很低；但要成立，必須先有使用者端設定錯誤，而使用者實際的 `~/.npmrc` 不在 checkout 內，我無法驗證。

  判定者的修補建議：1. 在 release.md:55-56、:123、:168-169、:184、F6 :334-335，以及 spec 的 S8-13 與 AC-10 相關段落（spec.en.md:174、:214-215、:420），把指令固定為 `npm whoami --registry=https://registry.npmjs.org/`。
  2. D20 例外中的 `npm logout` 同樣要固定為 `npm logout --registry=https://registry.npmjs.org/`，否則登出時可能清錯 registry，造成同樣的漏網。
  3. 每次執行時，在紀錄中一併寫入 `npm config get registry` 的輸出，當作提示。
  4. 在 create-wxl/test/release-docs.test.mjs（:530 附近）釘住帶 `--registry=https://registry.npmjs.org/` 的完整字串。
  5. traceability 的 D20 衝突檢查補一列：registry 設定對 D20 判讀的影響。

- 修補狀態：套用：dispositions 第 6 項。各處改為 `npm whoami --registry=https://registry.npmjs.org/` 與 `npm logout --registry=https://registry.npmjs.org/`（release.md、spec、trace 的 D20／S8-13／AC-10），並把 `npm config get registry` 記為提示；同步更新釘住字串與測試

### C10：D20 的例外登入之後，只檢查 Access Tokens 頁面，沒有檢查是否有人直接發布了版本；而 B4 寫明的主要後果正是直接發布

- 位置：docs/agents/release.md:330-336（F6）、:233-237（MN1）、:358-368；spec.en.md B4 Does not protect（:301 起）
- 嚴重度（候選者）：low；類別：偵測缺口（供應鏈）；信心：0.4
- 前提條件：被入侵的 agent，或被攻破的 devDependency，在 D20 的例外登入期間取得 npm session 與使用者當時回應的 2FA（B4 已承認這一點）
- 流程：例外登入期間，攻擊者用 session 加上 2FA 直接發布，跳過 staging，新版本立刻可以安裝，而且成為 `latest`。之後的檢查只有使用者看 Access Tokens 頁面，以及 agent 的 `npm whoami`（誠實流程檢查）。RP6 的 `npm view` 由 agent 執行，被入侵時可能造假；沒有任何一步要求使用者在 npmjs.com 的 Versions 頁籤與 dist-tags 上，確認沒有出現非預期的版本。
- 影響：惡意版本直接成為 teacher 的 `npm create wxl@latest`，而且可能要等到下一次 release 才有人發現。
- 證據：release.md:335-336 只寫 "the user checks npmjs.com's Access Tokens page for a token left by that sign-in"；:365-366 "spend the 2FA prompt answered then on a direct publish"。
- 修補建議（候選者）：每次例外登入之後，以及每次 RP5 核准之後，使用者在 npmjs.com 套件頁的 Versions 頁籤與 dist-tags 上，確認版本清單與 `latest` 符合預期，並把讀到的內容回報進紀錄（新增一列 S8，或併入 S8-13）。
- **獨立判定：範圍外**（信心 0.75；調整後嚴重度：low（僅為加固建議，不屬於 revision 3.3 宣稱的保護範圍被打破））

  判定理由：

  結論：攻擊路徑存在，但 revision 3.3 已明文把它列為接受的殘餘風險，文件也沒有宣稱能偵測到它，所以判為 out_of_scope，不是 real。
  
  1. 攻擊路徑本身成立。D20 的例外登入只發生在 MN1／MN6 要核對 collaborator 時（release.md:235-236），以及 F6 要搬 dist-tag 或 deprecate 時（release.md:333-336）。登入期間 npm CLI 持有一個互動式 session。MN3 不會拒絕互動式 session（release.md:243-244），所以 `npm publish` 可以跳過 staging，RP5 (a) 也看不到（release.md:358-361）。登入之後只有兩項檢查：使用者看 Access Tokens 頁面（release.md:335-336），以及 agent 跑 `npm whoami`。RP6 (a) 的 `npm view` 由 agent 執行，依 D19 只算 hint（release.md:167, 186）。整份文件確實沒有要求使用者在 npmjs.com 的 Versions 頁籤或 dist-tags 上，確認沒有出現非預期的版本。
  
  2. 但這條路徑已被明文接受為殘餘風險，有三處依據：
  - spec.en.md:315-322（B4 Does not protect）寫明：例外登入期間的 npm session 可被複製或在 `npm logout` 後延續，「together with the 2FA prompt answered then, which it can spend on a direct publish that skips staging」，並記錄「A second macOS account would close these paths; the user chose not to have one (D20)」。
  - release.md:363-368 有同樣的說法。
  - B1 的 Accepted residual risk（spec.en.md:287-288）也接受維護者以互動式 2FA 直接發布。
  
  3. 3.3 沒有宣稱能偵測這條路徑，因此不算「與 3.3 宣稱相反、仍然留著的洞」。B4 Protects（spec.en.md:306-308）只說 Access Tokens 檢查是為了找「leftover token」，用來縮小（narrows）殘餘風險，沒有說能偵測直接發布。`npm whoami` 明寫是「checks of honest procedure, not controls」（spec.en.md:308-310；release.md:58-59）。所以找不到哪一句宣稱被違反。
  
  4. 提議的修法效果有限。B4 已承認被入侵的 agent 可以讓 session 活過 `npm logout`，它可以等使用者看完 Versions 頁籤再發布，所以一次性的事後查看只能抓到「當下立刻花掉 2FA」這種情況。這和 Access Tokens 檢查屬於同一類「縮小殘餘」的手段，不是控制。另外，被攻破的 devDependency 也在 B4 的「同一個 macOS 帳號內的一切」範圍裡，不是另一個獨立邊界。
  
  5. 補充觀察（可信度低，不影響判定）：若攻擊者直接發布了一個比下一版更高的版本，下一次 release 的 RP6 (a) 中 `dist-tags.latest` 會不等於 `<V>`。若佔用的是 `<V>` 本身，npm 會以 409 拒絕。所以誠實流程在下一次 release 時有機會間接發現，但可能拖很久，候選描述的影響（晚發現）大致成立。
  
  結論：這是對已接受殘餘風險的偵測加固建議，不屬於本次 diff 引入的弱點，也不是違反 3.3 宣稱的缺口。建議由使用者決定要不要當成 P2 等級的低成本加固採納。

  判定者的修補建議：選用的加固做法（不必修，交給使用者裁決）：
  - 在 F6（release.md:333-336）與 MN1／MN6 的 D20 例外登入之後，除了 Access Tokens 頁面，再要求使用者到 npmjs.com 套件頁的 Versions 頁籤與 dist-tags 頁面上，親自確認版本清單與 `latest` 符合預期，並把讀到的內容引用進紀錄。可以併入 S8-13，並把 spec.en.md:306-308 的 B4 Protects 一起改成「leftover token 與非預期版本」。
  - 措辭要和 Access Tokens 檢查一致，標成「narrows the residual」，不要寫成控制，避免新增保證而與 B4 的殘餘說明互相矛盾。
  - 若要涵蓋 session 被延續的情況，可以考慮在下一次 release 的 RP5 之前，也由使用者在 Versions 頁籤確認上一版之後沒有出現其他版本。

- 修補狀態：不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。

### C11：Self-check 宣稱 D19「C1 closed for those reads」說得太滿：共用帳號的瀏覽器設定檔與擴充功能一樣可以改寫 github.com、npmjs.com 頁面上的 commit 連結與欄位

- 位置：traceability.md Self-check 3.3（:502）；docs/agents/release.md:61-65；spec.en.md B4（:301 起）
- 嚴重度（候選者）：low；類別：安全保證敘述不精確；信心：0.35
- 前提條件：被入侵的 agent 在共用帳號的瀏覽器設定檔安裝擴充功能，或修改瀏覽器設定
- 流程：D19 把所有比對來源改成網頁，理由是 `gh` 的輸出可能被 shim 偽造。但攻擊者在同一帳號下，可以用擴充功能改掉 PR 頁與 run 頁 commit 連結的 href，以及 Staged Packages 分頁顯示的 commit，讓使用者讀到一致的假值。B4 的 Does not protect 有列出「browser's profile and extensions」，但 Self-check 寫的是「C1 closed」。
- 影響：審查者與使用者可能高估 D19 的效果；在被入侵的 agent 面前，網頁比對與 `gh` 一樣可以被偽造，release.md 的「narrows」才是準確的說法。
- 證據：traceability.md:502 "C1 closed for those reads; C2 closed by the user's navigation; browser profile left in B4"。
- 修補建議（候選者）：把 :502 改成「narrowed, not closed」，並說明擴充功能這條路徑；可以建議使用者在乾淨的瀏覽器設定檔（不裝擴充功能）或另一台裝置上讀 RP2、RP5 的值。
- **獨立判定：誤報**（信心 0.8；調整後嚴重度：無（頂多算 informational 的措辭建議））

  判定理由：

  結論：誤報。理由是候選把 traceability.md:502 的「C1」誤讀成「所有偽造使用者讀值的途徑」，但它指的是一個有明確範圍的既有 finding。
  
  1. C1 的範圍有明確定義。traceability.md:24 寫明 revision 3.3 處理的是 `review/security-T-0074.md` 的 C1 與 C2。security-T-0074.md:34、:46 把 C1 定義為「同帳號的 `gh`／`npm` shim 偽造 RP2、RP5 的輸出」，也就是 CLI 讀取路徑。C2（:35、:57）則是 agent 提供 PR 編號、run-id 或網址。D19 把 `gh`、npm CLI 和 agent 自己的瀏覽器從比對來源中拿掉（release.md:61-65：「Anything the agent reads with `gh`, the npm CLI or its own browser is a hint, never a source and never a comparison」）。所以「C1 closed for those reads」的意思是：對 RP2、RP5 的讀值來說，CLI shim 這條路徑已經關閉。這句話正確，沒有說太滿。
  
  2. 擴充功能和設定檔這條路徑，在同一格裡就有交代。:502 這一格的結尾是「browser profile left in B4」，候選自己引用的證據也有這段。擴充功能存在瀏覽器設定檔裡，屬於「profile」的一部分。spec.en.md:313 的 B4 Does not protect 明確寫了「the browser's profile and extensions, the user's signed-in github.com session in that profile」。release.md:363-368 寫的是「the browser's profile ... are all within the agent's reach ... Reading the compared values on web pages narrows this; a second macOS account would close it」。三份文件說法一致：CLI 路徑關閉，瀏覽器設定檔留作 B4 的殘餘風險，整體效果是「narrows」。審查者讀到這一格時，同時會看到殘餘風險的指引，不會因此高估 D19 的效果。
  
  3. 攻擊路徑本身成立，但它是已接受的殘餘風險。同帳號下被入侵的 agent，確實可以改瀏覽器設定檔或裝擴充功能，竄改 github.com、npmjs.com 頁面顯示的 commit。不過這正是 B4 列名的殘餘風險，使用者也已決定不用第二個 macOS 帳號（D20，spec.en.md:321-322）。依任務規則，B4 明確接受的殘餘風險不算新發現。
  
  4. 修正建議的效果有限。「在乾淨的瀏覽器設定檔讀值」在同一個 macOS 帳號下仍然在 agent 的檔案權限範圍內，關不掉這條路徑。「改在另一台裝置讀值」才有效，但這和使用者已拒絕的第二帳號屬於同類決定，該由使用者自己判斷，不是規格缺陷。
  
  可選的措辭微調（informational，不構成 finding，信心 0.3）：
  - traceability.md:502 可以把「C1」寫成「T-0074's C1 (CLI shim)」，並把「browser profile」補成「browser profile and extensions」，和 spec.en.md:313 的用詞一致，減少誤讀。
  - release.md:364 只寫「the browser's profile」，沒有提到 extensions，可以和 B4 對齊。
  
  這兩處都不影響安全宣稱的正確性。
  
  相關檔案：
  - .proj.specs/0009-npm-trusted-publishing/traceability.md（:24、:502）
  - .proj.specs/0009-npm-trusted-publishing/review/security-T-0074.md（:34-35、:46、:57）
  - .proj.specs/0009-npm-trusted-publishing/spec.en.md（:301-322）
  - docs/agents/release.md（:61-65、:363-370）

  判定者的修補建議：安全面不需要修正。可選的措辭對齊：
  - traceability.md:502 改成「T-0074's C1 (CLI shim) closed for those reads; C2 closed by the user's navigation; browser profile and extensions left in B4」。
  - release.md:364 的「the browser's profile」補成「the browser's profile and extensions」，和 spec.en.md:313 一致。
  
  要不要改成在另一台裝置讀 RP2、RP5 的值，和第二個 macOS 帳號屬於同類決定，由使用者自己判斷。

- 修補狀態：不套用：獨立判定為誤報。

### C12：SH11 的測試保真度有限：只驗證 helper 不被呼叫，沒有涵蓋真正的 push，也沒有涵蓋系統層設定、askpass、SSH、extraHeader；測試環境也沒有完全隔離

- 位置：create-wxl/test/release-docs.test.mjs:427-485（env、run、helper、asCredentialFill 與三個 it）
- 嚴重度（候選者）：low；類別：測試保真度／測試安全；信心：0.3
- 前提條件：開發者或 CI 的環境帶有 GIT_CONFIG_GLOBAL、GIT_CONFIG_COUNT/KEY/VALUE、GIT_CONFIG_PARAMETERS，或者 TMPDIR 含 `$`、反引號、空白
- 流程：(1) 把指令改寫成 `credential fill` 之後，測到的只是 helper 被清掉，不能證明 AC-6 想表達的「推送只會用使用者輸入的憑證」（見 C1）。(2) 設了 GIT_CONFIG_NOSYSTEM，所以 macOS 系統 gitconfig 裡的 osxkeychain 沒有被測到；這是真實環境中最常見的 helper，雖然 `-c` 的語意相同。(3) env() 沒有移除 GIT_CONFIG_GLOBAL、GIT_CONFIG_COUNT、GIT_CONFIG_PARAMETERS，開發者的全域設定可能滲進測試，讓對照組額外呼叫真實的 helper（輸入是 host=example.invalid，影響有限），或讓測試不穩定。(4) helper 腳本把 `join(dir,'calls.txt')` 插進 shell 的雙引號字串裡；TMPDIR 含 `$` 或反引號時會被 shell 展開，含空白時 git 以 shell 執行 helper 路徑會失敗。被執行的指令本身已由 findExact 限定成常數，文件沒有辦法注入內容。
- 影響：測試全綠時，大家容易以為 RP2 的推送指令已經保護好 tag-push 憑證；測試也可能因環境而不穩定。沒有可利用的攻擊路徑。
- 證據：release-docs.test.mjs:428-429 只刪除 GIT_ASKPASS、SSH_ASKPASS、GIT_DIR、GIT_INDEX_FILE、GIT_WORK_TREE；:452 `writeFileSync(helper, `#!/bin/sh\necho "$1" >> "${join(dir, 'calls.txt')}"\n`)`；:464 asCredentialFill。
- 修補建議（候選者）：env() 再移除 GIT_CONFIG_GLOBAL、GIT_CONFIG_COUNT、GIT_CONFIG_PARAMETERS、GIT_CONFIG，以及所有 `GIT_CONFIG_KEY_*`、`GIT_CONFIG_VALUE_*`；helper 改用 `!` 加上單引號跳脫，或從固定路徑讀取；另外加一個本機 HTTP 案例（或 `GIT_TRACE` 檢查），證明 push 時沒有使用 helper 或 extraHeader；在 SH11 的說明裡寫明它只涵蓋 helper。
- **獨立判定：誤報**（信心 0.88；調整後嚴重度：none（作為安全發現不成立；(3)(4) 只算 P2 等級的測試穩健度備註））

  判定理由：

  結論：以安全發現來看，C12 是誤報。
  
  1. 方法論的硬性排除。依 .claude/skills/security-review/references/upstream-security-review.md:149 的第 11 條（「Files that are only unit tests or only used as part of running tests」），create-wxl/test/release-docs.test.mjs 只是測試檔，本來就該排除。候選本身也寫明「沒有可利用的攻擊路徑」。這類問題還落在第 7 條（缺少 hardening 不算漏洞）的範圍。
  
  2. 論點 (1) 說測試沒達到 AC-6 想表達的意思，這點不成立。spec.en.md:374-375 的 AC-6 原文是「the user's push command, as `release.md` spells it, calls no configured credential helper (SH11)」。它只要求推送指令不呼叫任何已設定的 credential helper，並沒有要求證明「推送只會用使用者輸入的憑證」。traceability.md:352 的 SH11 列把作法寫死了：把 ` push origin v<V>` 換成 ` credential fill`、URL 專屬 helper、`core.askPass` 設為空、`GIT_TERMINAL_PROMPT=0`、`GIT_CONFIG_NOSYSTEM=1`、移除 GIT_ASKPASS 和 SSH_ASKPASS，另外要有對照組。release-docs.test.mjs:427-477 每一項都照做了。spec.en.md:177-185 和 :275-280 也明說推 tag 的規則是「procedural」，而 spec 從沒說過 `-c credential.helper=` 能擋掉 extraHeader 或 SSH。所以測試範圍和 revision 3.3 的主張一致，沒有「主張了卻沒做到」的落差。
  
  3. 論點 (2)，系統層的 osxkeychain 沒測到。`-c credential.helper=` 屬於 command-line scope，空值會把前面各層（system、global、local）累積的 helper 清單整個清掉。所以清掉系統層的 osxkeychain 和清掉 local 層的 helper，語意相同，候選自己也承認這點。排除系統設定是為了測試可以重現，而且是 SH11 列明文規定的作法，不算缺漏。
  
  4. 論點 (3)，GIT_CONFIG_GLOBAL、GIT_CONFIG_COUNT、GIT_CONFIG_PARAMETERS 可能滲進測試。觀察本身正確：release-docs.test.mjs:428 只刪了五個變數。不過影響有限：
  - 指令裡的 `-c` 會排在環境帶進來的 GIT_CONFIG_PARAMETERS 之後，主測試的清空仍然有效。
  - 對照組的 calls.txt 只記錄測試自己的 helper，其他 helper 不會改變 `['get']` 這個斷言。
  - 如果開發者全域設了不會結束的 helper，頂多造成不穩定。
  這是測試隔離不夠完整的問題，不是安全問題。
  
  5. 論點 (4)，TMPDIR 含 `$`、反引號或空白。release-docs.test.mjs:452 把路徑插進 shell 雙引號，:455 把 helper 路徑交給 git，由 shell 執行。TMPDIR 由執行測試的人自己控制，不是不受信任的輸入；被執行的指令內容也已由 findExact（:410-414、:448）限定成常數 PUSH_COMMAND。所以沒有跨越信任邊界的注入，最多讓測試在特殊環境下失敗。
  
  可以保留的部分：(3) 和 (4) 可以當成 P2 等級的測試穩健度備註，交給使用者決定要不要處理，但不應列入 /security-review 的發現。

  判定者的修補建議：不需要安全修補。如果使用者想把它當測試穩健度問題處理（非必要，P2），可以這樣做：
  1. 在 release-docs.test.mjs:428 的 env() 再移除 GIT_CONFIG_GLOBAL、GIT_CONFIG、GIT_CONFIG_PARAMETERS、GIT_CONFIG_COUNT，以及所有 GIT_CONFIG_KEY_* 和 GIT_CONFIG_VALUE_*。
  2. 在 :452 不要把 calls.txt 的路徑直接插進 shell 雙引號，改成先用單引號跳脫再寫入，或讓 helper 以 `$(dirname "$0")/calls.txt` 寫到自己所在的目錄。
  3. 不建議把 SH11 擴充到 extraHeader、SSH 或真實的 push。這些超出 AC-6 和 SH11 的主張，要擴充得先改 spec，否則就是範圍蔓延。

- 修補狀態：不套用：獨立判定為誤報。

### C13：RP2 紀錄用的 `git rev-parse refs/tags/v<V>^{commit}` 在 `git fetch origin` 之後仍可能讀到本機殘留的同名 tag，不一定反映遠端

- 位置：docs/agents/release.md:133-135；traceability.md S8-09 (2)、S8-14
- 嚴重度（候選者）：low；類別：紀錄完整性；信心：0.25
- 前提條件：agent 的 checkout 裡已經有本機 `v<V>`（之前的嘗試、誤操作，或共用帳號上的植入）
- 流程：`git fetch origin` 預設不會覆寫已存在、指向不同物件的本機 tag，會拒絕更新並繼續執行（新版 git 回報 would clobber existing tag）。這時 rev-parse 讀到的是本機的值；如果它剛好等於 SHA，紀錄會顯示「相符」，但遠端的 `v<V>` 可能指向別的 commit。
- 影響：S8-09 (2) 與 S8-14 的紀錄可能不實；在誠實流程下會掩蓋使用者推錯 tag 的情況。RP5 的網頁比對仍會擋下錯的 commit。
- 證據：release.md:133-135 "the output of `git rev-parse refs/tags/v<V>^{commit}` after the agent's `git fetch origin`, which is the same string as the SHA message after the trim"。
- 修補建議（候選者）：改記錄 `git ls-remote origin refs/tags/v<V>^{}` 的輸出（取 ref 欄位完全相等的那一行），或使用 `git fetch origin +refs/tags/v<V>:refs/tags/v<V>` 之後再 rev-parse，並記錄 fetch 的輸出。
- **獨立判定：誤報**（信心 0.7；調整後嚴重度：none（安全面）；文件精確度若要處理，最多算 P2）

  判定理由：

  結論：這是誤報。git 的行為確實存在，但在 revision 3.3 的流程裡，前提條件出不來，而且這筆紀錄本來就不是控制點。下面分點說明。
  
  1. 機制本身是真的，但候選描述有小誤：`git fetch origin` 預設是自動跟隨（auto-follow）tag。本機已經有同名 tag 時，git 會直接跳過，連 "would clobber existing tag" 都不會印；只有加 `--tags` 或寫明確的 tag refspec 時，才會被拒絕並回報。所以如果本機殘留 `v<V>`，`git rev-parse refs/tags/v<V>^{commit}` 讀到的確實是本機值。traceability.md:506（diff 第 777 行）寫的 "which fetches the user's tag"，在這種邊界情況下不成立。
  
  2. 誠實流程下前提出不來：
     - release.md:96、:130 規定 agent 從不建立 `v*` tag。
     - 使用者是在「自己的 clone」打 tag、推 tag（release.md:125-127），不是在 agent 的 checkout。
     - F-row 規定失敗後 tag 保留、改發下一個 patch，同一個 V 不會重用（release.md:300-304、:319-320）。
     - RP2 先要求 `git ls-remote --tags origin v<V>` 沒有輸出（release.md:122）。
     - 要讓紀錄「掩蓋」錯誤，本機殘留的 tag 必須剛好等於這次的 SHA，遠端卻指向別的 commit。在上面這些規則下，這個條件實際上不會出現。如果殘留的 tag 指向別的 commit，紀錄會顯示不符，結果是誤警而不是放行。
     - 我實際查了 /Users/phoenix/dev/browserlab/wxl-platform/.git/packed-refs：本機只有 v3.0.0、v3.1.0、v3.1.1、v4.0.0，都是已發布的版本；refs/tags/ 目錄是空的。下一個 V 目前沒有殘留的 tag。
  
  3. 惡意情境屬於已接受的殘餘風險：在共用帳號上植入 tag 需要能改 agent 的 checkout。這和 agent 被入侵是同一個威脅等級，而這種情況下 agent 本來就能捏造整份紀錄。traceability.md:366 已經把 S8-14 標成 "A check of honest procedure ... (B4)"，B4 也列為殘餘風險，不在這次審查範圍內。
  
  4. 真正的控制點不受影響：擋錯 commit 的是 RP5 (b)/(c)（release.md:150-164）。使用者自己在網頁上比對 run 的 commit 和 staged entry 的 40 碼 commit，基準是自己重新讀到的合併 PR commit 頁，並且「never with a value from the ticket, the record or the agent」（D19）。S8-09 (2) 的本機 rev-parse 不是這道比對的輸入，所以就算失真，也不會讓錯的 commit 被核准。候選自己也承認「RP5 的網頁比對仍會擋下錯的 commit」。
  
  5. 另外一個低嚴重度的措辭問題，只記錄不升級：release.md:133-134 寫 "after the agent's `git fetch origin`"，但 RP2 裡 agent 唯一寫明的 fetch 是使用者推 tag「之前」那次（release.md:118，用來做 merge-base 檢查）。照字面執行的話，rev-parse 讀不到 tag，會直接失敗。這是故障安全（fail-safe），不是放行，但措辭沒有講明使用者推完之後要再 fetch 一次。

  判定者的修補建議：安全面不需要修。如果想讓紀錄更精確（P2，可選）：
  - release.md:133-135 和 traceability.md S8-09 (2)、S8-14 改成：使用者回報已推送「之後」，再執行一次 `git fetch origin`，並記錄 `git ls-remote origin refs/tags/v<V>^{}` 中 ref 欄位完全相等的那一行，取代本機的 rev-parse。或者改用 `git fetch origin +refs/tags/v<V>:refs/tags/v<V>` 再 rev-parse，並一起記錄 fetch 的輸出。
  - 同時把 traceability.md:506 的 "which fetches the user's tag" 改成跟新做法一致的說法。

- 修補狀態：不套用：獨立判定為誤報。

### C14：有人搶先推出的 `v<V>`（使用者推送失敗、RP5 不開始）所產生的 staged entry，流程沒有規定誰來退回

- 位置：docs/agents/release.md:128-129；F 表（:297-305）
- 嚴重度（候選者）：low；類別：失敗處理缺口；信心：0.3
- 前提條件：agent 在 `ls-remote` 檢查之後、使用者推送之前，搶先推出 `v<V>`；MN8 結果是 (i) 時，被入侵的 agent 就做得到
- 流程：使用者的 `git tag -a` 或 push 因為 tag 已存在而失敗，依 RP2「the user stops and reports, and RP5 does not start」。但搶先推出的 tag 已經觸發 publish-npm，可能在 npm 留下一筆 staged entry。F1 到 F7 沒有一列對應「RP2 推送失敗，但遠端已有 tag 並已 stage」：RP5 不開始，F3 也就不會觸發，staged entry 可能一直留著，之後有被誤核准的風險（例如下次 release 的 RP5 (a) 前出錯）。
- 影響：惡意的 staged entry 沒有人處理；版號 `<V>` 被燒掉，而且流程沒有寫明下一步。
- 證據：release.md:128-129 "If git reports anything but the new tag created and pushed, the user stops and reports, and RP5 does not start." F 表沒有對應的列。
- 修補建議（候選者）：在 F 表新增一列：RP2 推送失敗，但遠端已有 `v<V>` 時，使用者在 Staged Packages 分頁退回所有 `<V>` 的 entry、刪除該 tag 的 GitHub Release，把它視為未授權的 tag 記錄下來（同 F3），之後以下一個 patch 繼續；同時檢查 MN9 與 audit log。
- **獨立判定：誤報**（信心 0.75；調整後嚴重度：none（若要記錄，只算 P2 文件完整性，不算安全發現））

  判定理由：

  結論：這是誤報。前提確實做得到，但候選所說的影響（之後被誤核准）已被現有規則擋下。檢查範圍只有 committed 層（HEAD dc8b03f），依據是靜態閱讀文件，沒有在 GitHub 或 npm 上實際跑過。
  
  1. 前提做得到，但這是已接受的殘餘風險。
  - 假設 MN8 的結果是 (i)：agent 的 token 和 tag-push 憑證都屬於使用者的 GitHub 帳號，MN7 的建立規則集會放行兩者。這時 agent 可以在 docs/agents/release.md:122 的 `ls-remote` 檢查之後、使用者推送之前，先推出 `v<V>`。
  - 使用者這邊會失敗。如果 agent 在使用者 `git fetch origin` 之前推送，fetch 會自動帶回這個 tag，接著 `git tag -a` 會因為 tag 已存在而失敗。如果在 fetch 之後推送，`git push` 會被拒絕。
  - 但「誰能建立 `v*` tag，就能在任何 commit 推一個」本來就寫在殘餘風險裡：spec.en.md:275-283（B1）、:318-322（B4），以及 release.md:350-355。這些段落都指定由 RP5 負責攔下這種情況。
  
  2. 流程會停在安全的一側，沒有東西變成可安裝。
  - release.md:128-129 規定 git 回報任何異常時，使用者要停下並回報，RP5 不開始。
  - staged entry 必須經過使用者的 2FA 核准才能安裝（release.md:25-26、spec.en.md:271-273）。
  - RP5 不開始就不會有核准。這正是這種情況該有的安全處理方式，不是漏洞。
  
  3. 候選說的「下次 release 被誤核准」已被現有規則擋下。
  - release.md:148-149 的 RP5 (a) 要求 Staged Packages 分頁「總共只有一筆 staged entry，而且是 `<V>` 的」，並寫明「Any other entry is rejected and recorded」。
  - spec.en.md:192 有同樣的規定，B2（spec.en.md:295）也寫了「An unexpected staged entry is rejected」。
  - 所以下一個 patch `<V+1>` 走到 RP5 時，留下的 `<V>` entry 一定是「其他 entry」，會被退回並記錄，不能跟 `<V+1>` 一起被核准。
  - 就算有人誤把舊的 `<V>` entry 當成目前版本，RP5 (b) 和 (c) 也還要求使用者在網頁上自己比對 40 位 SHA 和 ref。
  
  4. 剩下的只是文件完整性問題。
  - F1 到 F7（release.md:297-305）確實沒有一列直接寫「RP2 推送失敗、遠端已有 `v<V>`」時該怎麼處理：要不要立刻退回、要不要刪除 GitHub Release、要不要跳到下一個 patch。目前只寫「stops and reports」，下一步留給使用者決定。
  - 依 F3（release.md:319-321）的精神，加上 RP5 (a) 最後一定會退回，這個缺口不會讓任何攻擊得逞，也不違反 revision 3.3 對 B1 到 B4 的任何保證。
  - 頂多算 P2 的流程清楚度建議，不算安全發現。
  
  5. 候選本身的信心度只有 0.3。我確認的結果是攻擊路徑在 RP5 (a) 就被擋下，所以判定為誤報。

  判定者的修補建議：安全上不需要修正。如果想讓流程更清楚（P2，可選），可以在 docs/agents/release.md 的 F 表加一列「RP2 推送失敗，但遠端已有 `v<V>`」。
  
  這一列可以寫：
  - 使用者在 Staged Packages 分頁退回所有 `<V>` 的 entry，處理方式比照 F3。
  - 刪除該 tag 的 GitHub Release，並把這個 tag 記錄為未授權。
  - 重讀 MN9 與組織的 audit log。
  - 之後以下一個 patch 繼續。
  
  同時要同步更新 spec.en.md、spec.zh-TW.md 的 failure table，以及 traceability.md。

- 修補狀態：不套用：獨立判定為誤報。

### C15：MN9 (b) 對已安裝的 GitHub App 只檢查有沒有 Administration；V-6 的兩個 App 有 all-repo 的 contents:write，仍是 S-2 與 I-1 的攻擊者，D18 沒有重新評估

- 位置：docs/agents/release.md:283-287；chain analysis V-6、I-1
- 嚴重度（候選者）：low；類別：存取控制盤點範圍；信心：0.25
- 前提條件：chatgpt-codex-connector 或 cloudflare-workers-and-pages 被濫用或遭入侵
- 流程：有 contents:write 的 App 可以推非 `v*` 的 ref 與分支，可能還可以合併 PR（看它是否有 pull_requests 權限），所以能做出 C4 的誘餌 PR，或 S-2 的遮蔽 ref。MN9 只要求「none has Administration」，沒有要求把這兩個 App 的 contents 與 workflows 權限記錄下來並比對期望值。這是原有的殘留，chain analysis 留給回顧處理。
- 影響：在 C4 的路徑上又多了 agent 以外的攻擊者。
- 證據：release.md:286-287 "none has Administration"；chain analysis:39 V-6。
- 修補建議（候選者）：MN9 (b) 改為列出每個已安裝 App 對上游 repository 的 contents、pull_requests、workflows 權限，並與一份期望清單比對；不需要的 App 從上游 repository 移除。
- **獨立判定：範圍外**（信心 0.8；調整後嚴重度：low）

  判定理由：

  判定是 out_of_scope。這是原本就有、而且已明文延後處理的殘留，不是 T-0075 引入的，也沒有和 revision 3.3 的主張衝突。
  
  1. 確實存在的部分。docs/agents/release.md:285-286 的 MN9 (b)，對組織已安裝的 GitHub App 只要求「none has Administration」，沒有記下 contents、pull_requests、workflows 權限。chain analysis 第 39 行的 V-6 記錄兩個 App（chatgpt-codex-connector、cloudflare-workers-and-pages）都有 all-repo 的 contents:write。第 101 行的 I-1 指出「Protect main」要求的審查人數是 0。
  
  2. 已明文延後。chain analysis 第 123 行把「GitHub App 的 contents: write 是否必要」與「main 是否要求審查人數」列為「留給回顧、不必在這張票處理」。retrospective.md:58 也把這兩項（I-1、I-6、V-6、V-7）列為回顧項目。T-0075 的範圍是 S-3、R-3，對應 chain analysis 補救清單第 4～7 項（第 111 行），沒有 App 權限這一項。候選本身也承認「這是原有的殘留，chain analysis 留給回顧處理」。
  
  3. 和 revision 3.3 的主張沒有衝突。spec.en.md:301-305 的 B4 只保證兩件事：agent 的憑證沒有 repository administration；帳號上沒有存放帶 administration 或 `repo` scope、供命令列使用的憑證。MN9 (b) 檢查 App 有沒有 Administration，對應的就是 D18 的這項主張，從來沒有說 App 的 contents:write 盤點過了。
  
  4. 沒有多出新的攻擊能力。MN9 (a)（release.md:279-280）下，agent 自己的 token 本來就有 Contents write、Pull requests write、Workflows write，比這兩個 App 的 contents:write 多。B1（spec.en.md:269-283）已經把 agent 列為對手。所以「推非 `v*` 的 ref 與分支、開 PR、在審查人數為 0 的情況下合併到 main」這些能力，在模型內早就存在。App 只是同一能力的另一個持有者，其中 Cloudflare 與 OpenAI 被入侵屬於第三方供應鏈情境。
  
  5. S-2 這條路徑已由 T-0074 關閉，跟攻擊者是誰無關：W12 改用 `refs/remotes/origin/main`（spec.en.md:353-357，W12–W14），使用者也改為從 server 端逐碼比對 40 碼（spec.en.md:281-283）。剩下的 I-1（合併到 main 的程式碼內容沒有人審查）正是回顧要處理的項目，不在本票範圍。
  
  6. MN8 讓 `v*` tag 的建立只限 bypass actor，App 沒有在 bypass 名單裡，所以推不了發布用的 tag。
  
  這個候選有可取之處：MN9 本來就要讀組織已安裝的 App 頁面，順便記下 contents、pull_requests、workflows 權限幾乎不增加成本，也能補上 I-6 的盤點缺口。但這屬於回顧項目的 hardening，不是 T-0075 的缺陷。

  判定者的修補建議：不在 T-0075 處理。建議交給 retrospective.md:58 已列的回顧項目：(1) 讓 MN9 (b) 對每個裝在上游 repository 上的 App，額外記下 contents、pull_requests、workflows 權限，並和一份期望清單比對；(2) 檢討 chatgpt-codex-connector 與 cloudflare-workers-and-pages 是否真的需要 contents:write 或 all-repo 範圍，不需要的就縮小範圍，或從上游 repository 移除；(3) 和 I-1 一起決定「Protect main」是否要求至少一位審查人。

- 修補狀態：不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。

## 成立的發現

| 發現 | 嚴重度 | 摘要 | 修補狀態 |
|---|---|---|---|
| C2 | medium | MN9 的盤點漏掉 SSH 金鑰、其他 fine-grained token 與組織層級的 token 清單，D18 的「帳號上沒有其他能推 tag 或有 admin 的命令列憑證」無法被 MN9 驗證 | 套用：dispositions 第 1 項（與 SPEC-04 同一項）。MN9 (b) 補讀帳號完整的 Fine-grained tokens 清單、組織的 Personal access tokens → Active tokens、Settings → SSH and GPG keys 與 repository 的 Deploy keys（或改在 B4 Does-not-protect 明寫 SSH key 也能建立 `v*` tag、靠程序約束）；RP2 改為 MN9 除 (d) 外每項都等於預期值，否則在推 tag 前停下，由使用者決定並記在發布 ticket；同步更新 S8-15、trace 的 MN9 列與 spec |
| C6 | low | MN8 的結果 (iii)「GitHub 會擋 agent 的 token」可以由 agent 自己製造：agent 的那次推送由 agent 自己執行、自己記錄，失敗的原因可能與 ruleset 無關 | 套用：dispositions 第 7 項。MN8 定義「被拒絕」：(b) 的輸出帶有 GitHub ruleset 的拒絕訊息（`GH013`／`Repository rule violations` 且點名探測用的 ruleset），且使用者在 github.com 的 Settings → Rules → Insights 看到那次被拒的推送；其他失敗不算 (iii)，修正原因後用新的探測名稱重跑；即使是 (iii)，B1 也只寫「GitHub 在 MN8 拒絕了 agent 的 token」 |
| C7 | low | MN8 留下的永久 probe tag（`t0075-probe-*`）會干擾 `/tw-emoji-release-note` 的 `git describe --tags --abbrev=0`；而且非 `v*` tag 不受任何 ruleset 保護 | 套用：dispositions 第 8 項。RP1 寫明上一個 release tag 是 `git describe --tags --abbrev=0 --match 'v*'`，並新增自檢列「probe tag 與 RP1 的 release note 範圍」；不改 `.claude/skills`、`.agents/skills`，記為後續事項（先由上游 harness-agile 的 tw-emoji-release-note 加上 `--match 'v*'` 再同步） |
| C9 | low | `npm whoami` 的檢查沒有指定 registry；專案或使用者的 `.npmrc` 改了 registry 時，E401 或 ENEEDAUTH 會變成假通過 | 套用：dispositions 第 6 項。各處改為 `npm whoami --registry=https://registry.npmjs.org/` 與 `npm logout --registry=https://registry.npmjs.org/`（release.md、spec、trace 的 D20／S8-13／AC-10），並把 `npm config get registry` 記為提示；同步更新釘住字串與測試 |

## 修補狀態

處置由 parent session 在使用者的常設授權下決定，排在第 6 階段唯一的一輪修正。撰寫本報告時修正回合**尚未完成**（本報告審查的是 HEAD `dc8b03f`），所以成立的 4 項目前都是「決定套用、尚未完成」；完成與否以修正回合後檢查者的結果與 ticket 的 Comments 為準。

| 候選 | 判定 | 處置 |
|---|---|---|
| C1 | 範圍外 | 不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。其中 SSH remote 的誠實設定殘留，由 code review 的 SPEC-01（dispositions 第 2 項）與第 1 項處理。 |
| C2 | 成立 | 套用：dispositions 第 1 項（與 SPEC-04 同一項）。MN9 (b) 補讀帳號完整的 Fine-grained tokens 清單、組織的 Personal access tokens → Active tokens、Settings → SSH and GPG keys 與 repository 的 Deploy keys（或改在 B4 Does-not-protect 明寫 SSH key 也能建立 `v*` tag、靠程序約束）；RP2 改為 MN9 除 (d) 外每項都等於預期值，否則在推 tag 前停下，由使用者決定並記在發布 ticket；同步更新 S8-15、trace 的 MN9 列與 spec |
| C3 | 範圍外 | 不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。 |
| C4 | 範圍外 | 不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。 |
| C5 | 範圍外 | 不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。 |
| C6 | 成立 | 套用：dispositions 第 7 項。MN8 定義「被拒絕」：(b) 的輸出帶有 GitHub ruleset 的拒絕訊息（`GH013`／`Repository rule violations` 且點名探測用的 ruleset），且使用者在 github.com 的 Settings → Rules → Insights 看到那次被拒的推送；其他失敗不算 (iii)，修正原因後用新的探測名稱重跑；即使是 (iii)，B1 也只寫「GitHub 在 MN8 拒絕了 agent 的 token」 |
| C7 | 成立 | 套用：dispositions 第 8 項。RP1 寫明上一個 release tag 是 `git describe --tags --abbrev=0 --match 'v*'`，並新增自檢列「probe tag 與 RP1 的 release note 範圍」；不改 `.claude/skills`、`.agents/skills`，記為後續事項（先由上游 harness-agile 的 tw-emoji-release-note 加上 `--match 'v*'` 再同步） |
| C8 | 範圍外 | 不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。 |
| C9 | 成立 | 套用：dispositions 第 6 項。各處改為 `npm whoami --registry=https://registry.npmjs.org/` 與 `npm logout --registry=https://registry.npmjs.org/`（release.md、spec、trace 的 D20／S8-13／AC-10），並把 `npm config get registry` 記為提示；同步更新釘住字串與測試 |
| C10 | 範圍外 | 不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。 |
| C11 | 誤報 | 不套用：獨立判定為誤報。 |
| C12 | 誤報 | 不套用：獨立判定為誤報。 |
| C13 | 誤報 | 不套用：獨立判定為誤報。 |
| C14 | 誤報 | 不套用：獨立判定為誤報。 |
| C15 | 範圍外 | 不套用：範圍外（revision 3.3 的 B4 已接受的殘餘風險，或 base 就存在的問題，例如 chain analysis 的 I-1）。 |

後續事項：C7 涉及的 `tw-emoji-release-note`（`git describe` 加上 `--match 'v*'`）依 upstream-first 先改上游 harness-agile 再同步，這張 ticket 不改 `.claude/skills`、`.agents/skills`。

## 沒有涵蓋的範圍

第一關審查者自述的範圍與限制（原文）：

~~~~text
範圍與方法：只審 committed 層（base origin/main 1e50fab，HEAD dc8b03f，分支 tickets/T-0075/agent-user-isolation；manifest 標明沒有 staged、unstaged、untracked 的變更）。讀過的檔案：manifest.txt；committed.diff 的 spec.en.md 全段、spec.zh-TW.md 前段、traceability.md 前段（約 :542-:691）、T-0075 票的前段、AGENTS.md、CHANGELOG.md、CONTRIBUTE.md、release-docs.test.mjs 的 diff；checkout 中的 docs/agents/release.md 全檔、traceability.md :340-:539、review/chain-analysis.md、review/security-T-0074.md、.claude/skills/security-review/SKILL.md、create-wxl/src/run-shared.mjs 的 downloadArchive，以及 .github/workflows 的觸發條件。tw-emoji-release-note SKILL.md 與 CONTRIBUTE.md 的 bypass_actors 是用 Grep 看的。

沒有涵蓋：
- 沒有讀 references/upstream-security-review.md、docs/agents/runtime.md 與 ADR-0005 全文；review.md 只用 Grep 看過分級段落。變更不含任何挑戰的程式碼，依 ADR-0005 一律當作平台與流程缺陷處理。
- 沒有執行 git、vitest 或 workflow，所有結論都來自閱讀；SH11 是否通過、git 的 `-c credential.helper=` 語意、GIT_CONFIG_COUNT 的優先順序、fetch 不覆寫 tag 的行為，都是依對 git 的了解推論，沒有實測。
- 沒有驗證 GitHub 與 npm 的實際行為：fine-grained PAT 是否適用 role bypass、`Protect main` 的 pull_request bypass 是否適用於 PAT、SSH 金鑰在 ruleset 下的行為、npm logout 是否在伺服器端撤銷 token、npmjs.com 能否 deprecate 或移動 dist-tag、Access Tokens 頁面是否列出 session、web login 的 2FA 頁面是否顯示操作內容，都沒有驗證。
- 沒有做相依套件與弱點掃描（actions 的 pin、npm、pnpm）、可用性與速率限制的實測；DoS 類只列為 low。
- 沒有完整閱讀 T-0075 票的 Comments 與測試計畫以外的段落、spec.zh-TW.md 後段，也沒有檢查雙語同步與 synced_from_sha（那是 stage 6 的 Spec 軸）。
- 沒有重審 publish-npm.yml、release.yml、X1–X9 閘門的程式邏輯，這次 diff 沒有改動它們。
- 沒有做 stage 8 與 AC-10 的實機驗證，那是下一張 later release ticket 的範圍。
- 依指示，所有候選都沒有自行判定是否誤報，交由獨立審查者處理。這份清單不主張專案整體安全。
~~~~

另外：

- 報告裡不含任何憑證或 token 的實際值；候選中的 `https://x:TOKEN@github.com/...` 只是示意寫法。
- 範圍外的項目（C1、C3、C4、C5、C8、C10、C15）屬於 B4 已接受的殘餘風險或 base 既有問題；這份報告沒有重新評估「使用者選擇不設第二個 macOS 帳號」（D20）這個決定本身。

## 聲明

這份報告**不**主張整個專案是安全的。它只說：在上述範圍、方法與限制下，這次變更有 4 項成立的安全發現（C2、C6、C7、C9），已排入修正回合，撰寫時尚未完成；範圍外的項目仍是 revision 3.3 明文接受的殘餘風險，沒有因為這次審查而關閉。
