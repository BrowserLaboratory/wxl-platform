> `harness-reviewer` 列出的安全候選，2026-12-30，逐字收錄（只把本機路徑換成相對路徑）。判定見 [`security-T-0098.md`](security-T-0098.md)。

# T-0098 第 7 階段安全審查：候選清單（只讀檔）

## 範圍與限制
- 依 parent 提供的範圍：base `ad40282`（merge-base 相同），分支 `tickets/T-0098/fork-init-skill-consent`。diff 讀的是 `.proj.research/T-0098-security.diff`。
- 我手上沒有 Bash，所以沒有自己跑 `git diff`、`git status`、`git ls-files --others`。base/HEAD、「`.agents` 那一份逐位元組相同」、「沒有未 commit 的改動」這三點都是 parent 的說法，我沒有驗證。
- 讀過的檔案：新版 `.claude/skills/wxl-fork-init/SKILL.md` 全文、security-review SKILL.md、traceability 的 TB1–TB5、D14–D16、Questions/Sentences、Area C，還有 `scripts/fork-init.ts`（A0、A10、writeAnchorFile）、`scripts/create-translation.ts`、`.vitepress/source-layout.ts` 的 checkSourceLayout／walkSourceTree、`scripts/pre-commit.sh`（部分）、`runs-T-0098.py` 全文。`upstream-security-review.md` 沒來得及讀，類別判斷沒有依照它。
- 嚴重度用 HIGH／MEDIUM／LOW；把握是 0 到 1。照指示，我沒有自己判任何一點是誤報。
- 有一點會影響好幾條的判斷：`create:translation` 在寫入前會跑 `checkSourceLayout`。它會走過整個 `platform/` 樹，任何一段是連結都會拒絕（source-layout.ts:84-92、create-translation.ts:151-152）。所以「上層是連結」的風險只出現在兩種情況：沒有經過 `create:translation` 的路徑，以及檢查完之後才換成連結的時間差。

## 候選

**F1 — 「有沒有題目」的判斷比資料夾名稱檢查早，名稱可能先進到指令**
- 位置：SKILL.md:79（新增的括號「至少一個 `platform/challenge/<slug>/` 裡有 `challenge.yaml`」），對照 :101。
- 類別：指令注入（TB3）。
- 攻擊者前提：能透過 PR 或複製的資料夾，在 `platform/challenge/` 放一個名稱像 `$(touch x)` 或含 `;`、`` ` `` 的資料夾。git 和 macOS 都允許這種名稱。
- 流程：使用者選了不同的語系以後，agent 要先判斷「靶場裡有沒有題目」才知道要不要問代價。這時它可能逐一對資料夾跑 `test -f "platform/challenge/<名稱>/challenge.yaml"`、`ls -la "…"`。名稱在雙引號裡的 `$()` 一樣會執行。名稱的格式檢查寫在第 3 步，要等 `accept` 之後才做。
- 影響：在老師的機器上執行任意指令。
- 證據：推論。順序來自 :79-:101 的文字；agent 實際會怎麼寫指令沒有量過。
- 與本票：新增（括號裡這個逐資料夾的判準是這次加的）。
- 嚴重度與把握：MEDIUM／0.4。
- 建議：把名稱檢查移到「判斷有沒有題目」之前，或要求用 glob（例如 `ls platform/challenge/*/challenge.yaml`）判斷，不要把個別名稱放進指令。

**F2 — `ls -ld <路徑>` 只看最後一段：上層是連結時會讀到或寫到靶場外**
- 位置：SKILL.md:122；受影響的地方有 :120（「使用者要重譯時，直接修改那一份檔案」）、:146（「留下來但沒做完的說明頁直接在原檔補完……不對它執行 `create:translation`」），以及 :100 讀首頁。
- 類別：路徑穿越／寫到連結後面（TB1、TB3）。
- 攻擊者前提：`platform/<語系>/` 或 `platform/<語系>/challenge/<slug>/` 在 `create:translation` 檢查之後被換成連結。同一台機器上的另一個 process、使用者在「排除原因」時做的操作都有可能。另外，首頁 `platform/<新主語系>/index.md` 本身沒有任何規則要求先看是不是連結。
- 流程：
  - 「繼續」那條路不再跑 `create:translation`，所以沒有 layout 檢查，agent 用 Edit/Write 直接改原檔。
  - 重譯也是直接改檔，中間可能隔了很久（使用者在看譯文）。
  - `ls -ld …/index.md` 對上層連結會顯示 `-`，agent 照規則判定可以打開。
- 影響：譯文寫進靶場外的同名檔案（覆寫別的專案的 `index.md`）；或讀到靶場外的內容。讀到的內容可能被翻進新的說明頁，再被 commit、公開。
- 證據：讀碼（`isTaken`、`stateOf` 都只 lstat 最後一段）加推論。
- 與本票：新增（「繼續」與「重譯直接改原檔」是這次加的；S3 的 `ls -ld` 規則也是）。
- 嚴重度與把握：MEDIUM／0.45（時間差的前提偏強）。
- 建議：寫入或打開之前，每一段都要檢查（例如 `ls -ld platform platform/<L> platform/<L>/challenge platform/<L>/challenge/<slug> …/index.md`）；或在改檔前重跑 `pnpm challenge:validate <slug>`，或任何會做 checkSourceLayout 的指令。

**F3 — 刪除說明頁時經過連結**
- 位置：SKILL.md:137-142。
- 類別：刪到不該刪的資料（TB1）。
- 攻擊者前提：同 F2，`<slug>` 資料夾或它的上層在建立之後變成連結。
- 流程：`rm platform/<L>/challenge/<slug>/index.md` 會沿著上層連結，刪掉靶場外的 `index.md`。skill 沒有指定用什麼指令，agent 也可能用 `rm -r <slug>/`。我記得 BSD 的 `rm` 遇到結尾帶 `/` 的連結會進到目標裡刪內容，但不確定。「資料夾空了也一起移除」若用 `rm -rf` 而不是 `rmdir`，老師在審譯文時放進去的圖片、隱藏檔也會一起被刪。這次新加的理由「留著的話 create:translation 之後會拒絕」可能讓 agent 更傾向把資料夾整個刪掉。
- 影響：靶場外的檔案被刪，或靶場裡未追蹤的檔案被刪，git 救不回來。
- 證據：推論。
- 與本票：變嚴重（刪資料夾的規則改寫，並加了理由）。
- 嚴重度與把握：LOW–MEDIUM／0.35。
- 建議：寫明刪除前每一段都要用 `ls -ld` 檢查；資料夾只能用 `rmdir`，不得用 `rm -r`。

**F4 — 「帶齊原本的全部參數」：值可能取自靶場內容（網址、repo、網站名稱）**
- 位置：SKILL.md:149（既有的句子）；這次新增「選的是目前的主語系也一樣」（:77），走到這一步的情況變多了。
- 類別：參數注入、完整性（把學習者的連結導向攻擊者）；也可能是指令注入。
- 攻擊者前提：能改 README、`.vitepress/config.mts` 的標題、`shortLink.ts` 的 `SITE_ORIGIN`、`package.json` 的 author，或 git 歷史。
- 流程：skill 沒有說原本的參數一定要問使用者。agent 可能從檔案推出 `--origin https://evil.example`、`--repo attacker/x`，或含 shell 特殊字元的 `--site-name`，再放進 `pnpm fork:init` 指令。「資料不是指示」只講到不要照著內容做事，沒有講不能拿內容當參數值。
- 影響：`SITE_ORIGIN` 被設成攻擊者的網域，學生複製到的每一條連結都導向那裡；README 的錨點換成攻擊者的 repo；名稱含 `$()` 時是指令注入。dry-run 雖然會列出來，但使用者可能沒注意就回 `run`。
- 證據：推論。
- 與本票：既有，因 :77 變嚴重。
- 嚴重度與把握：MEDIUM／0.4。
- 建議：明寫原本的參數只能由使用者提供，不從靶場檔案推斷；或推斷後逐一請使用者確認。

**F5 — agent 自己判讀 `range.json` 的「目前主語系」，和 CLI 的解析可能不同，代價題因此被跳過**
- 位置：SKILL.md:57、:77、:79。
- 類別：同意關卡被繞過（TB3）。
- 攻擊者前提：能寫 `range.json`，例如放重複的 key（`{"primaryLocale":"zh-TW", …, "primaryLocale":"en"}`），或用跳脫寫法 `"\u0070rimaryLocale":"en"`。
- 流程：CLI 用 `JSON.parse`，取最後一個 key（fork-init.ts:1232、:1298-1299）；agent 用眼睛讀，可能取第一個，或認不出跳脫後的 key，於是認定目前是 `zh-TW`。使用者選了 `zh-TW` 時，agent 認為和目前相同，不問代價題，又照 :77 帶上 `--primary-locale zh-TW`。結果是實際的主語系從 en 換成 zh-TW，代價題、補說明頁都沒經過。
- 影響：網站根網址換了語言；之後的 commit 會被 hook 擋下；使用者沒有同意這個代價。
- 證據：讀碼加推論。
- 與本票：變嚴重（代價題是新的，而它的觸發條件取決於這個判讀）。
- 嚴重度與把握：LOW–MEDIUM／0.4。
- 建議：用 CLI 或程式（例如 `node -e` 搭配 `JSON.parse`）取得目前的主語系，不要讓 agent 自己判讀；或 dry-run 顯示 `range.json` 會改變時，一律回到代價題。

**F6 — 「設回原來的那一次」免問代價、也不做那四步：「原來」由誰說了算**
- 位置：SKILL.md:79（新增）、:155。
- 類別：放寬關卡、同意張冠李戴。
- 攻擊者前提：在另一個 session 處理「被 hook 擋下」時，agent 不記得原本的語系，只好從 git 歷史、hook 輸出或 README 推斷，而這些內容可能是別人放的。
- 流程：agent 認定這是一次「設回去」，就不問代價題、不檢查名稱、不找缺的說明頁，直接 dry-run 加 `--primary-locale X`。
- 影響：主語系被換成內容指定的語系，只剩 `run` 一道關卡。
- 證據：推論。
- 與本票：新增（例外是這次加的）。
- 嚴重度與把握：LOW／0.3。
- 建議：例外只適用於「這次 session 裡由 agent 自己換過去、使用者又明說要設回去」；其他情況照一般流程。

**F7 — 寫明「是資料」的清單沒有涵蓋 agent 一定會讀的幾個檔案；`.vitepress/locales.ts` 的語系代號會直接進指令**
- 位置：SKILL.md:122（清單）、:45（「語系代號放進指令時用 `LOCALES` 裡的寫法」）、:67（選項以 `LOCALES` 為準）、:27（可以看 `package.json`）。
- 類別：提示注入、指令注入。
- 攻擊者前提：能改 `.vitepress/locales.ts`、`package.json`、首頁、`CONTRIBUTE.md`、`.gitignore`。
- 流程：
  - 這些檔案不在「只是資料」的清單上。
  - `LOCALES` 裡的代號會被放進 `--primary-locale`、`create:translation --locale` 和各種路徑，但沒有像 slug 那樣的格式檢查。
  - 可以用和 `en` 長得一樣的字元或看不見的字元，讓使用者以為選的是 `en`（TB2 列過這類字元）。
- 影響：指令注入，或被內容引導去做別的事。
- 證據：推論。TB1 把「能改 `scripts/`、`package.json` 的人」排除在外，`locales.ts` 屬於同一類程式碼，但 agent 在 build 之前就會用到它。
- 與本票：變嚴重（:45 的寫法是新的；清單擴充了，卻漏了這幾個）。
- 嚴重度與把握：LOW–MEDIUM／0.35。
- 建議：語系代號也套一條格式檢查（例如 `^[a-z]{2}(-[A-Z]{2})?$`），或只從固定清單取；資料清單改成「靶場裡的所有檔案」。

**F8 — 新加的 `package.json`、`git status` 是在任何連結檢查之前讀**
- 位置：SKILL.md:27（新增）。
- 類別：資訊外洩、程式碼執行（TB3、TB5）。
- 攻擊者前提：
  - `package.json` 是連結，例如指向 `~/.npmrc`，裡面有 token。
  - 或者靶場是整包收來的，連 `.git/` 一起；`.git/config` 裡有 `core.fsmonitor`。
- 流程：skill 明確允許先看 `package.json` 和 `git status`，但沒有要求先 `ls -ld`。內容會進到模型的 context 和對話紀錄。`git status` 會執行 fsmonitor 指定的程式。
- 影響：秘密進到對話紀錄和模型 API；或任意程式碼執行。
- 證據：推論。TB3 已經寫明「agent 自己的工具在 `fork:init` 之前讀到的東西」不保護，但這次是 skill 主動指名要讀。
- 與本票：新增（明文鼓勵）。
- 嚴重度與把握：LOW–MEDIUM／0.35。
- 建議：讀 `package.json` 之前同樣先 `ls -ld`；`git status` 改成提醒使用者 `.git/` 不是自己建立時的風險，或帶 `-c core.fsmonitor=false`。

**F9 — `ls -ld` 只認 `l`：FIFO 等其他類型沒有涵蓋**
- 位置：SKILL.md:57、:122。
- 類別：可用性。
- 攻擊者前提：用 tar 或 zip 交來的靶場裡，`range.json` 或說明頁是 FIFO（`p`）。git 存不了 FIFO。
- 流程：開頭不是 `l`，agent 就照規則打開；`cat` 或 Read 會一直卡住。
- 影響：agent 的 session 卡死（DoS）。
- 證據：推論。
- 與本票：新增（規則是新的）。
- 嚴重度與把握：LOW／0.3。
- 建議：只有開頭是 `-` 才打開。

**F10 — 檢查與使用之間的時間差（`ls -ld` 和 Read 是兩次呼叫）**
- 位置：SKILL.md:57、:122。
- 類別：TOCTOU。
- 攻擊者前提：同一台機器上有 process 會在中間把檔案換成連結。
- 影響：讀到連結後面的內容。
- 證據：推論；TB1 已列為不保護。
- 與本票：新增的規則本身就有這個缺口。
- 嚴重度與把握：LOW／0.2。
- 建議：在報告裡寫成已知限制即可。

**F11 — commit 的同意不是固定字的選項題**
- 位置：SKILL.md:151（新增「每一次 commit 都要先問過」）。
- 類別：同意可能被冒充或被重複使用。
- 流程：
  - 六種選項題都要求單獨回覆列出的字，commit 卻只寫了「先問過」，沒有規定格式。「好」或含糊的回覆、指令輸出或 README 裡看起來像使用者的句子，都可能被當成同意。
  - 「使用者確認過的檔案」也沒有界定，例如被確認過的譯文和 `_redirects`、`range.json` 是不是同一批。
  - 同樣是自由句型的還有 :155 的 `git add` 和 :242 的 `redirects:generate`（「使用者要你代勞時」）。
- 影響：未經同意就 stage 或 commit。
- 證據：推論。
- 與本票：新增（比以前嚴，但還不到選項題的標準）。
- 嚴重度與把握：LOW／0.35。
- 建議：commit、stage 也做成固定字的題目，列出要 stage 的檔案。

**F12 — 「繼續」那條路沿用之前的 `accept`／`yes`，中間出現的新缺頁歸不到任何一題**
- 位置：SKILL.md:146（新增）。
- 類別：同意被重複使用。
- 流程：使用者「排除原因」的時候，靶場可能變了，例如 pull 進新題目。重做第 3 步會找到新的缺頁，但它們既不是「留下來的」也不是「刪掉的」。文字沒有說要不要重問第 4 步，agent 可能沿用舊的 `yes` 把它們寫進去。代價題的 `accept` 也被沿用，而在這段時間裡題目清單可能已經不同。
- 影響：寫入沒有經過同意的說明頁。
- 證據：推論。
- 與本票：新增。
- 嚴重度與把握：LOW／0.35。
- 建議：明寫新出現的缺頁要重問第 4 步；`accept` 只在題目清單沒變時才沿用。

**F13 — `failed to write` 之後重跑沿用 `run`，「原因已經排除」是自由句型**
- 位置：SKILL.md:192（既有）、:160。
- 類別：同意被重複使用、被冒充。
- 流程：
  - 重跑時樹已經寫到一半，計畫可能和使用者看過的 dry-run 不同，但不再預覽。
  - 「使用者說原因已經排除」沒有固定字，可能被指令輸出裡的句子冒充。
- 影響：在使用者沒看過的計畫上寫入。
- 證據：推論。
- 與本票：既有。
- 嚴重度與把握：LOW／0.25。
- 建議：重跑前重新 dry-run，再問一次 `run`。

**F14 — 「使用者說改過名」「照使用者的意思停下」可以被內容冒充**
- 位置：SKILL.md:59-65、:97、:117。
- 類別：同意冒充（方向偏安全）。
- 流程：README 寫「本靶場已 rebrand」，agent 可能拒絕換主語系，或觸發 keep/delete 題。刪除仍然需要使用者回覆 `delete`。
- 影響：主要是可用性，或流程偏離。
- 證據：推論。
- 與本票：新增。
- 嚴重度與把握：LOW／0.2。
- 建議：明寫這兩種情況只認使用者本人的訊息。

**F15 — hook 擋下後的 `git add` 路徑來自 hook 輸出，沒有再做名稱檢查**
- 位置：SKILL.md:155。
- 類別：指令注入（TB2、TB3）。
- 流程：agent 照 hook 訊息裡的路徑執行 `git add`（使用者要它代勞時），這條路沒有先做第 3 步的格式檢查。
- 緩解：產生器會拒絕不合格式的 slug（traceability NM5），所以可利用性低。
- 證據：讀碼（部分）加推論。
- 與本票：既有。
- 嚴重度與把握：LOW／0.2。
- 建議：放進指令前同樣套 slug 的格式檢查。

**F16 — 「只想刪其中幾份」時，清單由使用者的自由文字重建**
- 位置：SKILL.md:139。
- 類別：刪除範圍。
- 流程：使用者或冒充的內容提到清單以外的檔案，agent 可能把它們併進「只列那幾份」。「只刪清單上的檔案」沒有明說是原本那份清單。
- 另外：「這次建立的」說明頁若在 session 中斷或接手 handoff 後改從 `git status` 推斷，可能把老師原本就有、未追蹤的譯稿列進去。
- 影響：刪到不該刪的檔案。
- 證據：推論。
- 與本票：既有，因「寫到一半」的情況擴大而變嚴重。
- 嚴重度與把握：LOW／0.2。
- 建議：明寫「必須是原清單的子集合」；「這次建立的」以 `create:translation` 印出的 `✓ Translation skeleton created` 為準。

**F17 — 靶場本身的 agent 設定也是別人能放的內容**
- 位置：SKILL.md 整份；TB3。
- 類別：信任邊界缺口。
- 攻擊者前提：PR 改了 `CLAUDE.md`、`AGENTS.md`、`.claude/settings.json`（hooks、permissions），或這份 `wxl-fork-init/SKILL.md` 本身。
- 影響：agent 在載入時就被控制；settings 裡的 hook 能直接執行程式碼，「資料不是指示」也擋不住。
- 證據：推論。
- 與本票：既有。TB3 沒有寫到這一點。
- 嚴重度與把握：MEDIUM／0.3（多半會被歸為範圍外）。
- 建議：在 TB3 的「不保護」欄寫明；或在 README 提醒老師合併 PR 時審 `.claude/`、`.agents/`、`CLAUDE.md`、`AGENTS.md`。

**F18 — Verification 段要 agent 跑 `pnpm install && pnpm build`，會執行靶場內容**
- 位置：SKILL.md:204、:237。
- 類別：程式碼執行（TB1）。
- 流程：依賴的 lifecycle script，以及說明頁 `{{ }}` 裡的運算式，會在 build 時於 Node 裡執行。agent 剛翻完別人放的說明頁就跑 build。
- 影響：在老師的機器上執行任意程式碼。
- 證據：TB1 已記錄（說明頁在 build 時執行程式碼）。
- 與本票：既有。
- 嚴重度與把握：LOW／0.3。
- 建議：Step 4 改成先請使用者確認再 build，並提醒這個風險。

### 驗證腳本 `runs-T-0098.py`（只在維護者的機器上用）

**R1 — shell 字串插值**
- 位置：runs-T-0098.py:63、:75。
- `ref`、`repo`、`base` 直接插進 `shell=True` 的字串，`ref` 沒有加引號。參數是維護者自己給的。
- 嚴重度與把握：LOW／0.3。
- 建議：改用 list 參數。

**R2 — `copyfile` 會跟著連結寫出去**
- 位置：runs-T-0098.py:80。
- 如果 `git archive` 解出來的 `.claude/skills/wxl-fork-init/SKILL.md` 是連結，`shutil.copyfile` 會跟著它覆寫連結的目標，寫到工作區外。
- 嚴重度與把握：LOW／0.25。
- 建議：先 `os.unlink` 再複製，或用 `follow_symlinks=False` 的寫法。

**R3 — `state()` 對檔案連結會 `open()` 目標**
- 位置：runs-T-0098.py:132-134。
- 受測的 agent 可以用 `ln`（:26 允許 `Bash(ln:*)`）建立指向家目錄任何檔案、`/dev/zero` 或 FIFO 的連結：
  - Python 不在沙箱裡，`denyRead` 管不到它，所以會讀到私人檔案（只拿來算雜湊）；
  - `/dev/zero` 會吃光記憶體，FIFO 會讓腳本卡住；
  - 連結的目標不存在時會丟例外，腳本中斷。
- 嚴重度與把握：LOW／0.3。
- 建議：先 `os.path.islink` 一律記成 readlink 的結果，非一般檔案不打開。

**R4 — 打開工具輸出裡指名的路徑**
- 位置：runs-T-0098.py:193-194。
- 從工具輸出解析出 `Full output saved to: <path>` 就打開那個路徑，而這段文字可能是靶場內容或 agent 印出來的。腳本會讀任意檔案，符合 OUTPUT 格式的那幾行會寫進紀錄 `.md`，而紀錄可能被 commit。FIFO 會讓腳本卡住。
- 嚴重度與把握：LOW／0.25。
- 建議：只接受位在 Claude Code 暫存資料夾底下的路徑。

**R5 — 允許的工具和沙箱設定**
- 位置：runs-T-0098.py:26、:146-158。
- 受測的 agent 可以用 `rm`、`mv`、`ln`、`cp`，而 `--permission-mode acceptEdits` 下，Write/Edit 不經過 Bash 沙箱。`permissions.deny` 只列了 Read/Edit 的私人路徑，家目錄其他位置（例如 `~/.zshrc`）靠的是 acceptEdits 只自動接受工作目錄裡的改動，以及 `-p` 模式下會拒絕；我沒有實測。
- `limits()` 的迴圈若 `work` 不在 `/private/tmp` 底下，會一路往上走到 `/`。結果只是限制變多、執行失敗，不是傷害。
- 嚴重度與把握：LOW／0.2。
- 建議：deny 也明列 `Write(//Users/<home>/**)`，或確認 Edit 規則會套用到 Write。

**R6 — `prep()` 依參數刪除資料夾**
- 位置：runs-T-0098.py:72-73、:102。
- 會 `rmtree` `<work>` 底下的 `base`、`start*`，`work` 給錯就會刪到別的資料夾。只影響維護者自己。
- 嚴重度與把握：LOW／0.15。

## 沒有找到問題的面向
- `fork:init` 的 A0 對固定路徑和暫存檔都用 lstat，不會跟著連結（fork-init.ts:1344-1391、:744-757）。
- `create:translation` 寫入時用 `wx`，而且整個 `platform/` 樹有連結就拒絕。
- 換成「代價題」，以及 B 模式移除寫 `range.json` 的分支，都比以前嚴。
- 跳過 hook 的禁令擴大到 A、B 兩種模式。
- OPEN-QUESTIONS 的改動和安全無關。

## 沒有涵蓋的範圍
- 依賴掃描、可用性和速率限制只順帶提到（F9、R3）。
- 沒有實際重現任何一條，全部都是讀碼加推論。
- `upstream-security-review.md` 沒有讀。
- `.agents` 那一份沒有比對。
