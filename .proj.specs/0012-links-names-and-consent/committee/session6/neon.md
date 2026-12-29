> 委員會第六次會議的紀錄，逐字收錄，內容沒有改動。提問見 [`questions-5.md`](../questions-5.md)。

- **票**：A
- **理由**：命令列輸出（`challenge:verify`、`challenge:analyze` 與 hook）全是英文（`Problems:`、`Hints:`、`hint:`），`CONTRIBUTE.md` 與 `wxl-verify` 也都是英文，老師實際只會在繁中對話或 spec 裡看到「分析問題」「分析提醒」——這兩個中文名確實不在對外語料內，標成 `_新造詞_` 完全符合 `GLOSSARY.md` 對 `_新造詞_` 的定義與既有先例（如 `exploit spec（預期解 spec）`、`locale-folder layout（語系資料夾版面）`）。對老師而言，實務操作看的是終端機英文輸出與 `CONTRIBUTE.md` 的 L2 說明，不寫進 `README.md` 不會造成缺漏，而詞彙表仍能鎖住 agent 的繁中用語，避免撞到審查的 finding 或翻譯骨架的「提示段落」。排程上，T-0096 不必動 `README.md`（及其英文版 `README.en.md`），能維持 D1 決議的 `F3 ∥ F6`（T-0095 與 T-0096 並行），不會拉長關鍵路徑。維護上，`glossary.test.ts` 的反向測試就是自動警報，未來有人把其中任一詞寫進語料時測試會直接提醒移除 `_新造詞_`，沒有靜默漂移的代價。
- **證據**：
  - `GLOSSARY.md:16-23`（`_新造詞_` 與「語料範圍」定義）、`:337-339`（`exploit spec` 先例）、`:447-449`（`locale-folder layout` 先例）
  - `tests/unit/site/glossary.test.ts:147`（`CORPUS_ROOT_DOCS`）、`:150-170`（`collectCorpus`，不含 skills）、`:317-343`（雙向語料測試）
  - `.proj.specs/0012-links-names-and-consent/traceability.md:27`（`problem` 取代 `finding`）、`:142`（指令輸出僅英文）、`:188-190`（`VA3`–`VA5`）、`:425`（`G6`）、`:574-576`（`X-1`–`X-3`）
  - `.proj.specs/0012-links-names-and-consent/spec.zh-TW.md:77`（`problem（分析問題）`、`hint（分析提醒）`）
  - `.proj.specs/0012-links-names-and-consent/committee/decision.md:40`（`D1` 順序 `F3 ∥ F6`）
  - `docs/agents/workflow.md:91`（改同檔的票須排先後）
  - `README.md:95,97`、`README.en.md:83,85`、`CONTRIBUTE.md:189-231`、`docs/agents/guide.md:27,59`
  - `.agents/skills/wxl-verify/SKILL.md`、`.claude/skills/wxl-verify/SKILL.md`（英文正文，且無 `SKILL.zhTW.md`）
- **反對其他選項的最強理由**：選項 B 為了讓語料測試變綠而硬把繁中詞塞進簡短的 `README.md` 指令表（且依 `docs/agents/language.md:19` 須同步 `README.en.md`），代價是打壞 `T-0095 ∥ T-0096` 的並行排程；選項 C 把出題指令用語塞進講 Claude Code／Codex 協作流程的 `docs/agents/guide.md`（該檔 `:59` 明寫產品命令見 `AGENTS.md`），本質是為了過測試而湊語料，既不自然也對老師沒有幫助。
- **題目有沒有錯漏**：有四處：
  1. 背景寫「對應 `challenge:verify` 與 hook 印出的 **finding** 與 hint」不精確：spec 第 4 版已改稱 `problem`（`.proj.specs/0012-links-names-and-consent/traceability.md:27` 明寫 `finding` 保留給審查報告），且印出 `Problems:`／`Hints:` 名稱的是 `challenge:analyze`（`VA5`，`traceability.md:190`），`challenge:verify` 與 hook 印的是 `analyze:`／`-` 與 `hint:`（`VA3`–`VA4`，`traceability.md:188-189`）。
  2. 題目漏指了 `traceability.md:576`（`X-3`）本身的錯漏：`X-3` 仍寫 `the Chinese terms used in CONTRIBUTE.md and the skills`，不只 `CONTRIBUTE.md` 是英文，`wxl-verify` 也沒有中文檔，且 `wxl-create/SKILL.zhTW.md` 依 `V19`（`traceability.md:561`）也未必用到「分析問題」；選 A 時須一併把 `X-3` 改為標註 `_新造詞_`（並修正 `review/disposition-round-2.md:141` 的前提）。
  3. 選項 A 的代價只寫「寫進 README」，實際上是進入語料範圍內**任一**檔案（`tests/unit/site/glossary.test.ts:147-170`）就會逐條觸發反向測試。
  4. `VA5`（`traceability.md:190`）要求「`the documents say so, and that challenge:verify is the gate`」，但 `X-1`（`:574`）未列、`X-2`（`:575`）只寫 L2 規則，而目前只有 `README.md:95`／`README.en.md:83` 有 `challenge:analyze` 的指令條目；採 A 維持 T-0096 不動 `README.md` 時，應明確把 `VA5` 的這句文件說明落點定在 `CONTRIBUTE.md`（`X-2`），免得實作時仍被迫改動 `README.md`。
