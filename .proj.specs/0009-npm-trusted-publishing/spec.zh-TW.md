---
synced_from: spec.en.md
synced_from_sha: 76961beaed53b9da00bdb8a3f1be221d1383cf76
---

# Spec 0009：npm trusted publishing——由 CI 把 create-wxl 送進 npm 的 staged，上游核准後才上架

狀態：第 3.3 版（2026-12-12）。

對抗式審查已跑兩輪：

- 第 1 輪找到一個 P0，第 2 版已處理。
- 第 2 輪沒有 P0（`review/round-2.md`），第 3 階段的閘門已達成。

第 3 版套用第 2 輪的處置（`review/disposition-2.md`）與使用者的裁決 U8–U10。兩輪是上限，所以第 3 版只做自我檢查，不再送審。第 3.1 版（2026-11-13）加入 D11–D14，來自 T-0071 與 T-0072 第 7 階段的安全審查，同樣只做自我檢查：MN7 拆成兩條 ruleset、F6 先把 `latest` 移回前一版、commit 一律比對，以及 MN7 與 MN2 要在任何 `v*` tag 之前完成。第 3.2 版（2026-12-10）加入 D15–D17，來自收尾的串連分析（`review/chain-analysis.md` 的 S-1、S-2；ticket T-0074），經使用者確認，同樣只做自我檢查：release commit 只用完整的 40 碼 SHA 讀取與比對、核准前的比對由使用者本人來做，以及每一項對 `main` 的檢查都寫出 `refs/remotes/origin/main`。第 3.3 版（2026-12-12）加入 D18–D22，同樣來自這份串連分析（S-3、R-3、PC-4；ticket T-0075），由使用者決定，同樣只做自我檢查：agent 自己的工具不持有 repository 的 admin 權限，agent 不推 release tag；使用者比對的值只從 github.com 與 npmjs.com 的網頁讀；npm CLI 一直保持登出；文件照實寫出 tag 靠什麼保護，並用 npm 介面上的文字稱呼 npm 的選項。第 6、7 階段的修正輪（2026-12-12，ticket T-0075）沒有新增 D 編號，只收緊 MN8、MN9、RP2、D20 的紀錄與 audit log 的說法。

本文由 `traceability.md` 推導，那份檔案收錄：

- 決定（Q1–Q4、U1–U10、D1–D22）與被覆寫的契約 O1–O5；
- seam 0009-S1 到 S5 與名詞表；
- 新的 X9（K1–K4，訊息 XM）、workflow（W1–W8）、manifest 規則 MR1–MR2；
- 發布流程（RP0–RP7）、使用者步驟（MN1–MN9）與失敗表（F1–F7）；
- 信任邊界 B1–B4、文件規則 R2 與 DS1–DS3，以及 K、W、M、D、SH、S8 各列。

第 1 階段的紀錄在兩份本機研究筆記：`.proj.research/2026-11-11-trusted-publishing-stage1.md` 與 `.proj.research/2026-11-11-npm-trusted-publishing.md`。

## 問題陳述

`npm create wxl` 背後的套件是 create-wxl。上游目前手動發布它：在 `create-wxl/` 裡執行 `npm publish`，靠的是存在自己電腦上的 npm 登入。

到目前為止的兩次發布，都卡在這個登入：

- **3.0.0（T-0029）**：發布閘門通過了，上傳時卻得到 `E404`。原因是 token 已經過期，而閘門不檢查登入。
- **3.1.0（T-0067）**：登入又過期了，閘門的 X9 回報「npm 名稱已經由別人維護」，可是唯一的維護者就是發布者本人。

放在筆電上的憑證也可能外洩。拿到它的人可以發布一個版本，之後每位老師的 `npm create wxl` 和 `pnpm range:upgrade` 都會執行它。npm 本身也正在限制「能繞過 2FA 的 token」直接發布。

## 解法

推送 release tag 後，GitHub Actions 透過 trusted publishing（OIDC）把 create-wxl 送進 npm 的 staged。任何地方都不存 token。上游先拿這個 staged 版本去比對產生它的 run 和自己確認過的 commit，再到 npmjs.com 用 2FA 核准，版本才能被安裝。

發布閘門在這個 job 裡執行，前面還有一道 guard，確認被 tag 的 commit 在 `main` 上。閘門的 X9 改成確認自己是在上游、為這個版本執行的 publish workflow 裡。所以在其他任何地方開始的發布，都會在送到 npm 之前停下，並說明原因。

原本靠登入把關的部分，改由 npm 與 GitHub 的設定接手：

- npm 只接受那個 workflow，而且要在只允許 `v*` tag 部署的 environment 裡執行。
- 兩條 tag ruleset 讓這些 tag 不能被移動或刪除，不論用哪一把憑證推送；只有對 repository 有 admin 權限的人能先停用或修改第二條，GitHub 預期會把這項修改列在組織的 audit log（D21；MN8 (f) 會確認）。
- 設定 trusted publisher 的同時撤銷舊 token。
- 第一個 staged 版本核准之後，套件就拒絕能繞過 2FA 的 token（D22）。

每個版本都帶有 provenance 聲明，寫明建置它的 repository、workflow、tag 與 commit。

## 使用者故事

1. 身為上游，我希望推送 release tag 就能把 create-wxl 送進 npm 的 staged，這樣我就不必為了發布而維持、更新 npm 登入。
2. 身為上游，我希望 staged 版本要等我用 2FA 核准，而且核准前要比對哪些項目寫得清清楚楚，這樣老師拿到的每個版本都經過我檢查。
3. 身為上游，我希望從自己終端機開始的發布永遠到不了 npm，而且會說出是哪一項檢查擋下的，這樣我不會去追一個不存在的「維護者問題」。
4. 身為上游，我希望發布步驟（包括我自己要做的）都寫在同一個地方，這樣下一次發布不必靠記憶。
5. 身為老師，我希望每個 create-wxl 版本都帶著 provenance，寫明上游的 repository、workflow、tag 與 commit，這樣我能確認自己執行的程式從哪裡來。
6. 身為 fork 或建立靶場的老師，我希望靶場裡的 publish workflow 什麼都不做，這樣我推任何 tag 都不會意外發布東西。

## 實作決定

- **改寫閘門的 X9（D1、D2）。**
  - `checkPublish` 照 spec 0005 跑完 X1–X8，再檢查 X9。
  - X9 讀注入的環境。環境缺少、不是物件或是陣列時，視為空的；只有 own property 的字串值才算有設定。
  - 依序檢查四個條件，全部成立才通過：K1，在 GitHub Actions 裡執行；K2，repository 是上游；K3，workflow 參照是上游 `publish-npm.yml` 在 tag `v<V>` 上；K4，可以要求 OIDC token。
  - 失敗時丟出一行訊息：以 `X9 (` 開頭，點名第一個不成立的條件，附上固定的原因文字與看到的值（JSON，或 `unset`），最後接一句固定的結尾句，說明 create-wxl 是怎麼發布的。
  - X9 不再向 npm 查維護者或登入者。`checkPublish` 拿掉這兩個參數，npm 輔助函式與它們的測試一併移除。
- **guard 與 control（D8）。**
  - X9 和祖先檢查只防誤操作。它們跑在被 tag 的 commit 自己的 workflow 裡，擋不住刻意的修改。
  - 真正的 control 是：npm 的 trusted publisher 設定、environment 的 tag 規則、tag ruleset、核准前的比對與核准，以及拒絕能繞過 2FA 的 token（B1、B2）。D18 與 D20 讓 repository 的 admin 權限與任何 npm 登入都不在 agent 自己的工具裡；在共用的帳號上，哪些仍在 agent 觸及範圍內，由 B4 寫明。
- **新的 workflow 是唯一的發布者（D3）。**
  - **觸發與 job**：`publish-npm.yml` 在推送 `v*` tag 時執行，一次只跑一個。它只有一個 job，只在上游執行（和 `release.yml` 用同一個比較式），在 GitHub environment `npm` 裡，使用 GitHub 提供的 runner。
  - **權限**：workflow 最上層不給任何權限；job 只拿 contents 的讀取權，以及要求 OIDC token 的權利。
  - **步驟，剛好八步，依序**：
    1. 在 tag 上 checkout 完整的 clone，不保留憑證。
    2. 設定 pnpm。
    3. 設定 Node 24，不使用 package-manager cache。
    4. 安裝一個確切的 npm 11 版本，不低於 11.15.0（第一個提供 `npm stage publish` 的版本）。
    5. 確認 ref `refs/remotes/origin/main` 存在，而且 commit 是它的祖先。ref 寫全名，所以名字叫 `origin/main` 的 tag 或 branch 不會被拿來用（U7、D17）。
    6. 依 create-wxl 的 lockfile 只安裝 runtime 相依套件，不執行 install script。
    7. 跑發布閘門。
    8. 送進 npm 的 staged。
  - **永遠不做的事**：使用 secret、token 或 npm 設定覆寫；設定環境變數；直接 publish 或移動 dist-tag；加 provenance 旗標（provenance 會自動產生）；還原 cache；使用封閉集合以外的任何鍵。
  - 各個 action 使用和 `release.yml` 相同的 pin，結尾的版本註解也相同。
- **閘門明確地執行（D5）。** npm 的文件沒有說 `npm stage publish` 會不會跑 `prepublishOnly`，所以 job 把閘門當成獨立的一步。X1–X8 在 detached 於 tag 的完整 clone 上執行；之前的步驟只寫入被忽略的路徑或 repository 以外的地方，所以「工作樹乾淨」這項檢查會成立。
- **manifest 寫明 repository（D4、U1、U9）。**
  - create-wxl 的 manifest 在 `license` 之後加上 `repository`，一行一個鍵：type `git`、根目錄 manifest 的 repository URL、directory `create-wxl`。npm 要求這個 URL 和 workflow 的 repository 完全一致。repository 不追蹤任何 `.npmrc`。
  - 這會讓一個 spec 0004 要求不得出現上游 slug 的檔案寫出 slug。本 spec 明確覆寫那條規則（O1、O2）：這一行成為第三類位置，只有 fork 的 rebrand 會改寫它；upstream guard 也只豁免這一行，而且是逐字比對。
  - 在 GitHub fork 裡，fork-init 的預設模式會讓這一行繼續指向上游；fork-init 的 skill 與 README 都會寫明這一點。
  - create-wxl 自己的測試只在上游執行。在轉換過的 fork 上，manifest 測試本來就會因版本號失敗，本 spec 不改變這件事。
- **把發布流程寫成文件（D7、U5、U8）**：新增 `docs/agents/release.md`，標明只適用於上游，並從 `AGENTS.md` 與 `CONTRIBUTE.md` 連過去。內容包括：
  - **每張 code ticket 的第 8 階段**：在終端機確認 manifest 的 repository，以及閘門會拒絕發布；在 CI 確認 workflow 的測試通過。
  - **發布變更**：合併時附上由 release-note skill 產生的 CHANGELOG 條目；這個 skill 只負責產生條目。
  - **誰用哪個帳號做什麼（D18、D20）**：agent 從不操作已登入使用者 GitHub 或 npm 帳號的瀏覽器或應用程式；宿主內建的瀏覽器（例如 Claude Code 的 Browser pane）裡沒有這種登入。agent 提供網址的 npm 或 GitHub 登入、2FA 提示或核准頁面，使用者一律不完成。依 D20 的例外登入 npm 之後，使用者會到 npmjs.com 的 Access Tokens 頁面確認，而且 agent 的 `npm whoami` 會指定 registry（D20）。為部署 ticket 的第 8 階段在上游 repository 以外建立 repository、啟用 Pages 或觸發 workflow，超出 agent token 的權限：這些步驟由使用者在 github.com 上做。
  - **推 tag**：使用者確認 tag 名稱與 merge commit 的 SHA（40 碼全部），然後由使用者自己建立並推送 tag（D13、D15、D18）。
    - **使用者從哪裡讀**：只從 github.com 讀：已合併的 pull request 上 commit 連結打開後那個 commit 頁面的網址。使用者從 repository 的 Pull requests 頁面自己點進那個 pull request，不經由 agent 給的連結、編號或網址。那個 pull request 是已合併、Files changed 分頁把兩份 manifest 的 version 改成這個版本並新增 CHANGELOG 條目的那一個；誰合併的不屬於這項檢查（D19）。不從 GitHub 頁面顯示的 7 碼讀，不從 `git log`、`gh` 或任何其他指令讀，也不採用 agent 提出的值（D19）。
    - **SHA 訊息**：使用者用單獨一則訊息給出 SHA，訊息裡沒有別的內容。tag 名稱，以及使用者讀的是哪一個來源，寫在其他訊息裡。
    - **agent 接受什麼**：agent 只去掉使用者整則訊息兩端的空白、tab、CR 與 LF 字元，其他都不動。剩下的內容必須剛好是 40 個字元，每個都是 `0-9` 或 `a-f`，才接受。訊息裡如果還帶著 tag 名稱、標籤文字、網址、引號或任何其他內容，就不接受：agent 會停下來，請使用者重讀一次 SHA，並且用單獨一則訊息只給 SHA。
    - **agent 絕不做的事**：不補齊、不縮短、不改大小寫；不從較長的文字裡擷取；不從 ref 或縮寫解析；也不自己提出一個值。指令裡凡是要指名這個 commit 的地方，都原封不動寫出這 40 個字元。
    - **agent 的檢查**：agent 用和第 5 步相同的指令（把 `HEAD` 換成 SHA）確認 SHA 在 `main` 上（D17），確認兩份 manifest 在這個 SHA 上都是這個版號，確認這個 tag 還不存在，並確認自己的 shell 跑 `npm whoami --registry=https://registry.npmjs.org/` 的結果以 `E401` 或 `ENEEDAUTH` 結尾（D20）。接著把兩行指令交給使用者，SHA 的位置寫上那 40 個字元，自己不執行。
    - **使用者打 tag**：使用者在自己的終端機、自己的上游 repository clone 裡先執行 `git fetch origin`，確認 `git remote get-url --push origin` 印出上游 repository 的 HTTPS 網址、而且沒有任何 `url.….insteadOf` 改寫（SSH remote 會用 SSH 金鑰，不會要求輸入推 tag 專用的憑證），再確認 agent 給的 `git tag` 指令裡那 40 個字元和自己讀到的 SHA 相同，再在這個 SHA 上建立 annotated tag，並在清空 git 的 credential helper 的情況下只推這一個 tag；git 要求憑證時輸入推 tag 專用的憑證（tag-push credential），這把憑證從不存放在這個帳號裡（D18）。git 的回應只要不是「新 tag 已建立並推送」，使用者就停下來回報，RP5 不開始。沒有人使用 `git push --tags`（在這個 repo 裡優先於使用者的一般規則），tag 一次只推一個。agent 絕不建立、推送、移動或刪除 release tag，不管一般規則怎麼說（U8、D18）；`AGENTS.md` 的硬性規則也這樣寫（R2）。
    - **紀錄**：完整引述 SHA 訊息、使用者說明來源並表示 tag 已推送的訊息、agent 拒絕過的每一則訊息，以及 `npm whoami --registry=https://registry.npmjs.org/` 的輸出，並寫明它以 `E401` 還是 `ENEEDAUTH` 結尾；另外也記錄使用者對推 tag 前檢查的回報，以及 agent 在這次發布執行過的指令清單（git、`gh` 與 API 呼叫），清單裡沒有任何建立、推送、移動或刪除 `v*` ref 的指令（S8-14）。
  - **CI**：建立 GitHub Release 並送進 npm 的 staged；agent 把 release notes 換成 CHANGELOG 條目。
  - **使用者的比對與核准（D13、D16）**：以下全部成立，使用者才核准：
    - 只有一筆 staged entry，而且是這個版本。
    - 兩個 run 都成功，而且 publish run 的 commit 和確認過的 SHA 40 碼全部相同。這項比對由使用者本人在核准之前做：run 是使用者在 repository 的 Actions 頁面上找到的、這個版本 tag 的那一次；run 的 commit 從 run 頁面上 commit 連結打開後那個 commit 頁面的網址讀，再和自己在已合併 pull request 的 commit 頁面上重讀的 SHA 比對（D19）。run 頁面顯示的 7 碼不算比對。
    - staged entry 以 npmjs.com 的 Staged Packages 分頁顯示的為準，上面的 ref 與 commit 兩欄一定要比：ref 是這個版本的 tag，commit 是確認過的 SHA，40 碼全部。npm 顯示的其他欄位也都要比，任何一欄不同就不通過。

    npm 如果沒有顯示 ref，或沒有顯示 40 碼的完整 commit，使用者就不核准，這個版本照失敗表裡「比對不過的 staged 版本」退回。在這條比對規則以新的決定修訂之前，不打下一個 patch 的 tag。

    agent 不替使用者讀 run 的 commit 或 staged entry，agent 說的任何話也都不算這兩項比對。紀錄引述使用者的回報；agent 核對確認過的 SHA 是否就是回報裡的那兩個 commit，只要有一個不同就立刻說出來。agent 用 `gh`、git、npm CLI 或自己的瀏覽器讀到的任何東西都只是提示，不是來源，也不算比對（D19）。讀 staged entry 不是登入 npm 的理由（D20）。
  - **agent 的驗證（重試有上限）**：registry、provenance 聲明的內容，以及一次全新的 `npm create wxl`。使用者核准或退回之後，以及這一步，agent 的 shell 跑 `npm whoami --registry=https://registry.npmjs.org/` 都要以 `E401` 或 `ENEEDAUTH` 結尾（D20）。
  - **使用者的一次性與每次發布的步驟**，依序是：
    1. 建立兩條 `v*` 的 tag ruleset：一條限制建立，只有上游能 bypass；另一條禁止更新與刪除，不設任何 bypass（D11）。
    2. 把 `npm` environment 限制成只允許 `v*` tag，不設 reviewer。第 1、2 步都要在任何 `v*` tag 之前完成（D14）。
    3. 在第一個 tag 前兩天內建立 trusted publisher（填六個欄位，而且必須是唯一的一組），同時撤銷所有能發布的 token，全部在 npmjs.com 上做。
    4. 第一次核准之後，選 npm 的選項「Require two-factor authentication and disallow bypass 2fa tokens (recommended)」（D22）。
    5. 只做一次：在第一張「之後的發布 ticket」裡，第一次讀過 token 頁面之後、調高版號之前，探測 GitHub 是否接受分別用 agent 的憑證與推 tag 專用的憑證推送到「限制建立」的 tag pattern（「被拒絕」指的是在 github.com 上看得到的 GitHub ruleset 拒絕訊息）；推 tag 專用的憑證被拒絕時，換新的探測 tag 再做一次；同時查看組織的 audit log（MN8）。
    6. 每次推 tag 之前，在 github.com 上讀兩把 token 的頁面、所有的 fine-grained token、classic token 與授權過的 app、帳號的 SSH 金鑰與 repository 的 deploy key、組織已安裝的 GitHub Apps，以及組織的 owner（MN9）；除了一項之外，每一項都要等於預期值才能推 tag。
    7. 依 D20 的例外登入 npm 之後，到 npmjs.com 的 Access Tokens 頁面看一次（D20）。
    8. 每次發布時在 npmjs.com 核准或退回。
    9. 改名之前先刪除 trusted publisher。
    10. 設定過期時重建，並重新回報欄位。
  - **失敗表**：
    - 只有在沒有任何東西送進 npm 的 staged、而且原因不在 commit 裡時，才能重跑，由使用者在 github.com 上重跑（D18）。
    - 原因在 commit 裡時，開一張新的 code ticket 修正，並以下一個 patch 發布。
    - 比對不過的 staged 版本要退回。
    - 核准要等 `release.yml` 成功；原因不在 repository 裡時，由使用者在 github.com 上重跑它。
    - 核准後的檢查失敗時，先把 `latest` 移回前一版，再 deprecate 該版本，然後發下一個 patch（D12）。npmjs.com 做不到的步驟，使用者只為那一步登入，做完立刻 `npm logout --registry=https://registry.npmjs.org/`，並到 npmjs.com 的 Access Tokens 頁面確認（D20）。
    - 已核准或已退回的 tag 永不重跑。
  - 照這套流程做的人不會移動或刪除 tag。第二條 ruleset 啟用期間，任何憑證都做不到；只有對 repository 有 admin 權限的人能先停用或修改它，GitHub 預期會把這項修改列在組織的 audit log（D21；MN8 (f) 會確認）。沒有在 npm 上成為可安裝版本的 tag，對 ADR-0009 來說仍然算上游發布版，GLOSSARY 也會這樣寫。

  這份文件永遠不寫出上游 slug。
- **時機與 ticket 狀態（D10、U4、O3、O4）。**
  - 在本 epic 的 code ticket 落地期間，不推 `v*` tag。
  - 本 epic 的最後一張 ticket 就是第一次 CI 發布。它的 PR 在第 6～7 階段之後合併，它的第 8 階段就是 AC-7。
  - 這張 ticket 維持 `review` 到 AC-7 成立，才改為 `done`。close-out 要等它。
  - npm 頁面上的證據由使用者回報；新的 open question OQ-028 記錄這種驗證方式。
  - **之後的發布 ticket（第 3.2 版）。** 「之後的發布 ticket」是指本 epic 結案之後、調高版號並照 RP1–RP7 進行的 ticket。它的第 8 階段是 AC-9，從第 3.3 版起還有 AC-10（O3 (d)）。它的 PR 在第 6～7 階段之後合併，維持 `review` 到 AC-9 成立、從第 3.3 版起也要到 AC-10 成立，才改為 `done`（O4）。上一條的證據規則對它同樣適用。它的紀錄要寫明：它推的每一個 tag，`publish-npm.yml` 的第 5 步在 GitHub 的 runner 上結果如何。`release.md` 在定義發布 ticket 的地方也寫同樣的內容。
- **其他 spec 一併記錄變更（DS1–DS3）。**
  - 0005 改為第 2.4 版：X9、D4、seam 0005-S2、C42、C43、C45、listing、Seams 的註記，以及 spec 中關於 X9、B2、CI、`main`、「事先詢問」的句子。寫進 0005 的 0009 編號一律加上「0009's」前綴。
  - 0004 加上 O1 的註記；fork-init 的 skill 與兩份 README 寫明這一行會被保留。
  - ADR-0009、0006 的 B2、OQ-021、GLOSSARY 的「設定紀錄」條目都加上註記。
  - OQ-027 詢問 Staged Packages 頁面在核准前會顯示什麼；OQ-028 記錄第 8 階段的驗證方式。
  - 未合併的 T-0068 分支裡 0005 的第 2.4 版不會落地。

## 信任邊界與威脅模型

- **B1：npm 與上游的 Actions job 之間，經由 OIDC。**
  - **保護的事**：只有上游的 `publish-npm.yml`，在 environment `npm` 裡、從上游建立的 `v*` tag 部署時，才能把 create-wxl 送進 staged，而且只能送進 staged。上游把 staged entry 和 run、和自己確認過的 SHA 比對之後，用 2FA 核准，版本才能被安裝。token 撤銷、能繞過 2FA 的 token 也被拒絕之後，這類 token 就無法發布（D22）。
  - **不保護：在任意 commit 上打 tag。** 能建立 `v*` tag 的人，就能在任意 commit 上推一個：持有推 tag 專用憑證的使用者，以及拿到這把憑證或使用者 github.com 登入 session 的任何人，以及 MN8 結果為 (i) 時 agent 的 token（流程禁止它推 tag）。agent 的憑證沒有 admin 權限（D18），但它和推 tag 專用的憑證一樣，是使用者 GitHub 帳號底下的 token，而使用者選擇讓它留在這個帳號（D18），所以「由使用者推 tag」是流程規定：GitHub 預期會一視同仁地對待這兩把 token，並不強制這條規則（MN8 記錄 GitHub 實際怎麼對待它們；即使結果是 (iii)，文件也只說 GitHub 在 MN8 拒絕了 agent 的 token）。執行的會是那個 commit 自己的 workflow，guard 也一樣。能抓到這種情況的，是使用者本人在 github.com 與 npmjs.com 的網頁上，把 run 的 commit 與 staged entry 的 commit，以 40 碼全部和自己在已合併 pull request 的 commit 頁面上重讀的 SHA 比對（D16、D19）。
  - **不保護：job 裡的程式碼。** job 裡執行的任何程式碼都能要求 OIDC token，包括各個 action、pnpm、Node、npm CLI、create-wxl 的 runtime 相依套件，以及 repository 本身的程式碼。不裝 devDependencies、不跑 script，只排除了這兩類。
  - **接受的殘餘風險**：上游仍然可以用互動式 2FA 直接發布。
- **B2：上游自己的電腦與 npm 之間。**
  - **保護的事**：`npm publish` 和 `pnpm publish` 會在第一個不通過的檢查停下，到不了 npm。
  - **不是 control**：`--ignore-scripts`，或在終端機執行 `npm stage publish`，可能跳過閘門。如果用的是 token，兩者都需要一個已被撤銷、或（能繞過 2FA 的話）會被拒絕的 token；如果是依 D20 的例外登入時的互動式 session，MN3 不會拒絕，這時適用 B4。非預期的 staged entry 會被退回。
- **B3：上游與 fork 或老師的靶場之間。**
  - **保護的事**：這個 workflow 和發布文件會進到靶場（建立時，以及透過 `pnpm range:upgrade`），但這個 job 在上游以外會被跳過；npm 的 trusted publisher 只指名上游；`create-wxl/` 也不在 release 封存檔裡。
  - **不保護**：證據是靜態的，第 8 階段不包含在 fork 上實際執行。
- **B4：agent 與使用者之間，在同一個 macOS 帳號上。**
  - **保護的事**：agent 的 GitHub 憑證沒有 repository 的 Administration 權限；這個帳號裡也沒有為命令列存放任何具備這項權限或 `repo` scope 的 token、OAuth app 授權、git 或 `gh` 憑證；使用者每次推 tag 前在 github.com 上確認這一點（D18、MN9）。使用者比對的值，都從使用者自己點進去、不經 agent 連結的 github.com 與 npmjs.com 網頁讀（D19）。tag 由使用者推。每次依 D20 的例外登入 npm 之後，使用者到 npmjs.com 的 Access Tokens 頁面確認沒有留下 token，能縮小下面的殘餘風險。以下只是檢查流程有沒有照做，不是 control：每次發布都記錄 `npm whoami --registry=https://registry.npmjs.org/` 被拒絕，以 `E401` 或 `ENEEDAUTH` 結尾（D20），以及 agent 自己列出的指令裡沒有推 `v*` tag。
  - **不保護**：共用帳號上的一切都在 agent 觸及範圍內：checkout、命令列工具（shim 可以改變使用者的 `git` 或 `npm` 的行為）、使用者的終端機、瀏覽器的設定檔與擴充功能、使用者在這個設定檔裡登入 github.com 的 session（這本身就是 admin 憑證，用它可以停用 ruleset、再移動 tag，D21）、使用者輸入時的推 tag 專用憑證，以及依 D20 例外登入期間的 npm session：遭入侵的 agent 可以複製這個 session，或讓它在 `npm logout --registry=https://registry.npmjs.org/` 之後仍然有效，也可以把當下回答的 2FA 用在一次跳過 staged 的直接發布上。因此遭入侵的 agent 可以透過使用者的 `git` 在錯誤的 commit 上推 tag，或攔下推 tag 專用的憑證；這把憑證能推 `v*` tag，但不能修改 ruleset。錯誤的 commit 由在網頁上進行的 RP5 抓到。只有一個 GitHub 帳號時，github.com 分不出 tag 是 agent 推的還是使用者推的。另開一個 macOS 帳號可以關掉這些路徑；使用者選擇不另開（D20）。
- **不在威脅模型內**：GitHub、npm 與它們簽發的 OIDC；提供 npm 本身的 registry；以 admin 權限操作 repository 或 npm 帳號的上游本人，以及組織的 owner。agent 在威脅模型之內：它自己不持有 admin 憑證；共用帳號上使用者登入 github.com 的 session 是 B4 的殘餘風險。

## 驗收條件

- **AC-1**：在 X1–X8 都成立的前提下：
  - K1–K4 成立時，`checkPublish` 通過。
  - K02–K05 各列的每個輸入，都會丟出 `checks` 為 `['X9']`、訊息為 XM 的錯誤，並依 traceability 的規定點名該列的條件和看到的值。
  - 有多個條件不成立時，只出現 K1–K4 順序中的第一個。
  - `CHECK_EXPLANATIONS.X9` 與預設訊息符合 K13。

  （K01–K05、K07、K13）
- **AC-2**：K06 的每一種環境（空的、缺少、`null`、字串、陣列、從 prototype 繼承變數的物件）下，X9 都點名 K1 並顯示 `unset`；訊息以結尾句收尾，版號已代入。（K06）
- **AC-3**：閘門保留原有行為，並移除 npm：
  - X1–X8 的違規會在 X9 之前丟出；X1–X8 各自仍照 0005 的 C42 失敗。
  - 多傳 `npmView`／`npmWhoami` 不會改變任何結果。
  - wiring 傳入 `process.env`。
  - `publish-io.mjs` 只 export K11 列出的四個函式。
  - K11 列出的檔案都不含 K11 的字串，被移除的 export 也沒有測試。
  - 在 K12 的兩種 CI checkout 形狀上，X3、X4、X6、X7 都成立。

  （K08–K12）
- **AC-4**：`publish-npm.yml` 符合 W1–W8，traceability 要求逐字的地方逐字相同，包括：
  - 觸發條件；
  - 一個只在上游執行的 job；
  - 權限、concurrency、environment；
  - pin 好的 action，連同註解與確切的輸入；
  - 第 4 步是 npm 11.y（y ≥ 15）；
  - 剛好八步，指令逐字相同；
  - 沒有任何被禁止的字串或鍵；
  - 封閉的鍵集合；
  - `origin/main` 只出現在 `refs/remotes/origin/main` 裡面。

  upstream-only 測試與 rebrand 不變式的測試，依 W09、W10 涵蓋它；祖先檢查指令的行為符合 W12–W14：分得出 commit 在不在 `main` 上；同名的 tag 或 branch 不會讓它改看別的 commit；ref 不存在時以「有缺陷」的結束碼結束，絕不算通過。（W01–W10、W12–W14）
- **AC-5**：manifest 與相關檢查：
  - create-wxl 的 manifest 的 `repository` 符合 MR1：位置、鍵、值與那五行都相同，URL 等於根目錄 manifest 的 URL；其餘部分仍等於 0005 的 listing。
  - rebrand 之後，這個 URL 仍等於根目錄的。
  - guard 只豁免這一行，檔案裡其他出現 slug 的地方都照 M02 回報。
  - repository 不追蹤 `.npmrc`。

  （W11、M01–M03）
- **AC-6**：文件：
  - `release.md`、`AGENTS.md`、`CONTRIBUTE.md` 通過 R2 的每一項行檢查與字串檢查，`release.md` 不寫出上游 slug。
  - DS1–DS3 指名的每個地方都完成它的變更並註明 0009，在第 6 階段判定。
  - `release.md` 對 SHA 訊息只寫一條接受規則：一種修剪、一個 pattern。用檔案自己的文字組出這條規則之後，它對 SH01–SH05 與 SH08–SH10 各則訊息的接受或拒絕，都和那幾列寫的一樣。
  - RP2 的指令照 `release.md` 的寫法執行，行為符合 SH06 與 SH07。
  - 使用者推 tag 的指令照 `release.md` 的寫法執行時，不會呼叫任何已設定的 credential helper（SH11）。
  - 沒有任何文件在沒有 ruleset 條件的情況下說 tag 不能移動或刪除；提到 MN3 選項的地方都用 npm 介面上的文字；B1、B4、不在威脅模型內的清單與 `release.md` 都一致地說 agent 自己不持有 admin 憑證，在第 6 階段判定（D03、D04）。
  - `release.md` 以註明由誰、在哪裡做的規則寫出：agent 不操作已登入使用者 GitHub 或 npm 帳號的瀏覽器或應用程式；agent 提供網址的登入，使用者一律不完成；部署 ticket 第 8 階段的臨時環境步驟由使用者在 github.com 上做。在第 6 階段判定（D05）。

  （D01–D05、SH01–SH11）
- **AC-7**：發布 ticket 的第 8 階段（RP1–RP7、U4），由第一個被核准、而且通過 RP6 的 `v<V>` 達成：
  - 它的 `publish-npm.yml` run、祖先檢查步驟與閘門步驟都以 success 結束，`npm stage publish` 以 0 結束。
  - 使用者回報：整體只有一筆 staged entry，而且是 `<V>`；兩個 run 都成功；頁面顯示了哪些欄位、每一個都相符。這時 `latest` 仍是前一版。看到的欄位寫進 OQ-027。
  - RP6 的 (a)–(c) 都成立。
  - 發布 ticket 引述使用者回報的以下各項，每一項都等於預期值：MN1 的六個欄位、只有一組 trusted publisher、token 撤銷、collaborator 名單、MN2 的規則、MN7 的兩條 ruleset、MN3 的選項。全部回報之前，AC-7 不算達成。
  - 先前的每一次嘗試，都依它對應的 F 列記錄；F3、F4、F6 若發生，依 S8-06、S8-07 記錄。

  （S8-01–S8-07）
- **AC-8**：每張 code ticket 的第 8 階段，在 PR 合併前記錄 RP0 的三項輸出：
  - `npm pkg get repository` 印出 MR1 的物件；
  - `check-publish.mjs` 以 1 結束，並點名某一項檢查；
  - PR 的 CI 通過 workflow 測試。

  （S8-08）
- **AC-9**：從第 3.2 版起，每一次被核准的發布都由一張「之後的發布 ticket」進行，在那張 ticket 的第 8 階段判定（O3 (d)）：
  - 紀錄完整引述 SHA 訊息；修剪之後，那段文字是 40 個 `0-9a-f` 字元，而且等於所推 tag 的 commit；紀錄也引述使用者說明來源的訊息，以及 agent 拒絕過的每一則訊息（S8-09）。
  - 紀錄引述使用者的回報：run 的 commit、staged entry 的 ref、staged entry 的 commit，而且是在核准之前比對的；兩個 commit 都等於那個 SHA，ref 是這個版本的 tag（S8-10）。
  - 沒有被核准的每一次嘗試，都依它對應的 F 列記錄；依 D16 退回的，還要寫明是哪一種情況（S8-11）。
  - 它推的每一個 tag，紀錄都寫出第 5 步在 GitHub 的 runner 上結果如何（S8-12）。

  （S8-09–S8-12）
- **AC-10**：從第 3.3 版起，每一次被核准的發布，在它那張「之後的發布 ticket」的第 8 階段判定（O3 (d)），還要符合：
  - agent 的 shell 在 D20 的四個時點跑 `npm whoami --registry=https://registry.npmjs.org/`，結果都以 `E401` 或 `ENEEDAUTH` 結尾，紀錄寫明是哪一個；其他任何輸出都連同後續處理一起記錄；依 D20 例外登入之後，引述使用者對 npmjs.com Access Tokens 頁面的回報（S8-13；這只是檢查流程有沒有照做）。
  - tag 由使用者建立並推送，agent 沒有執行任何建立或推送 `v*` tag 的指令（S8-14；這只是檢查流程有沒有照做）。
  - 引述 MN9 的回報，除了 (d) 之外每一項都等於預期值，(d) 則引述為「依賴共用帳號的讀數」（S8-15）。
  - 使用者為 RP2 的 SHA、RP5 (b) 的 commit、RP5 (c) 的 entry 以及比對基準說明的來源，都是 D19 指定的網頁，而且不是經由 agent 的連結點進去的（S8-16）。
  - 在第一張這樣的 ticket 裡，第一次 MN9 回報之後、RP1 之前，記錄每一次 MN8 的兩次推送、它屬於 (i)–(iv) 的哪一種結果，以及 audit log 的答案；最近一次的結果是 (i) 或 (iii)；B1 與 `release.md` 的說法和它一致（S8-17）。

  （S8-13–S8-17）

## 測試決定

- 測試只檢查 seam 上的行為，不測 seam 裡面的輔助函式：
  - `checkPublish` 丟出的檢查 id 與訊息（0009-S1）；
  - 解析後的 workflow、它的原始文字，以及祖先檢查指令（0009-S2）；
  - manifest、guard 與被追蹤的路徑（0009-S3）；
  - 發布文件、文件裡寫的接受規則，以及照文件寫法執行的 RP2 指令（0009-S5）。
- **0009-S1** 延伸 0005 的發布測試（`create-wxl/test/publish.test.mjs`）。X1–X8 的案例保持原樣，只是改用滿足 K1–K4 的 `env` 執行。K11 是靜態讀檔。T-0068 分支裡有針對舊 X9 原因的測試，只沿用它們的結構。
- **0009-S2** 延伸三處：
  - `tests/unit/workflows/upstream-only-jobs.test.ts`；
  - `tests/unit/scripts/fork-init.test.ts` 裡的 T52；
  - `fork-template-parity.test.ts` 已經在做的 pin 原始文字比對。

  `toolchain-parity.test.ts` 仍只負責題目建置用的 toolchain。
- **0009-S3** 延伸 `create-wxl/test/upstream-config.test.mjs`（0005 的 C45）與 `tests/unit/scripts/upstream-guard.test.ts`。
- **0009-S5** 放在 `create-wxl/test/`，所以永遠不會進到靶場。做法比照 0005 的 U 項：行檢查用修剪過的行，字串檢查先把連續空白收成一個。從第 3.2 版起，它還會用 `release.md` 自己的文字組出接受規則（修剪句列出的字元，加上檔案裡唯一的 `^…$` pattern），拿整則訊息來套用；也會從檔案取出 RP2 的指令，在暫時的 git repository 裡執行。agent 遇到被拒絕的訊息時實際怎麼做，沒有程式上的 seam 可以測；這部分由 AC-9 依發布紀錄判定。從第 3.3 版起，它也會從檔案取出使用者推 tag 的指令，在設定了 credential helper 的暫時 repository 裡執行（SH11）。
- **0009-S4** 只在發布 ticket 與之後的發布 ticket 裡執行，由使用者核准。實際送進 npm 的 staged 是安全的：核准之前什麼都裝不到，錯誤的 staged 版本會被退回。

## 範圍外

- 發布 create-wxl 以外的任何東西，以及對 `release.yml` 或網站 release asset 的任何修改。OQ-019 的 release notes 問題仍然 open，RP4 繼續手動替換 notes。
- 在 pull request 上試跑或測試發布：npm 沒有獨立於正式套件之外的 staging 目標。
- 在 `npm` environment 上設定 required reviewer（Q4）。
- fork 發布自己的 create-wxl。fork 會被跳過（B3），套件仍屬於上游。
- 把閘門和送進 staged 拆成兩個 job。npm 的文件沒有提到把事先打包好的 tarball 送進 staged，而且 OIDC 權利仍然會在負責 staged 的那個 job 裡。
- 讓 fork-init 的預設模式改寫 `create-wxl/package.json`（U9）。
- 稽核 create-wxl 的相依套件與 pin 住的 action（除了維持目前的 pin 之外）。

## 補充說明

- **本 spec 依賴的 npm 事實**（2026-11-11 從 npm 文件讀取，研究筆記列出了頁面）：
  - trusted publishing 需要 npm ≥ 11.5.1 與 Node ≥ 22.14.0；送進 staged 需要 npm ≥ 11.15.0。
  - job 需要 `id-token: write`，而且只支援 GitHub 提供的 runner。
  - trusted publisher 要寫 workflow 的檔名（含副檔名），`repository.url` 必須完全一致。
  - 設定建立後兩天內沒有成功的第一次發布，就會過期。
  - trusted publisher 可以限制成只能送進 staged。
  - 核准與退回一律需要 2FA。
  - 公開的 repository、公開的套件會自動產生 provenance。
- **npm 文件沒有寫、所以不依賴的事**：
  - `npm stage publish` 會不會跑 `prepublishOnly`、會不會印出 shasum；
  - staged 版本會保留多久；
  - Staged Packages 頁面在核准前會顯示什麼（OQ-027）；
  - 先 staged 再核准的版本會不會帶 provenance（RP6 會檢查）；
  - 光是送進 staged 算不算第一次成功發布（MN6 兩種情況都處理）；
  - 被退回的版號能不能重用（從不嘗試）；
  - OIDC job 裡的 `npm whoami` 會不會回應；
  - npmjs.com 能不能移動 dist-tag、deprecate 單一版本、列出套件的 collaborator（做不到時，D20 改用只為那一個操作的登入）；它的 Access Tokens 頁面會不會列出 `npm login` 開啟的 session（D20 例外登入後的檢查）。
- **第 3.3 版讀過的 GitHub 文件沒有寫的事**：ruleset 依角色設定的 bypass 是否適用於 admin 帳號底下的每一把 token；沒有 Workflows 權限的 token，能不能在樹裡含有 `.github/workflows/` 的 commit 上推 tag（MN8 會記錄這兩件事）。
- **套件會被建置兩次。** `npm stage publish` 經由 `prepack` 打包，`prepack` 會在閘門檢查過之後重建 `dist/`。輸入（HEAD、引擎、同一個 Node）相同，所以內容也相同；但閘門檢查的是那一次建置，不是實際上傳的位元組。
- **ticket 編號。** T-0068 已經被未合併的分支 `tickets/T-0068/x9-npm-login-message` 使用。第 4 階段會把它記為「由本 epic 取代」，本 epic 的 ticket 編號接在它之後。
- **第一次 CI 發布的版號**由發布 ticket 決定。本 epic 修改的程式碼會隨套件出貨，所以至少是一個 patch 版。
