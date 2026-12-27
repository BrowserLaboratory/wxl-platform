---
id: T-0090
title: "create:translation refuses when it cannot tell whether a translation exists"
epic: 0011-choosing-the-primary-locale
status: processing
blocked_by: [T-0086, T-0089]
---

## Context

T-0086 landed with one untrue message (its SEC-6; stage 8 runs D7 and D8). When `platform/<L>/challenge/`
can be listed and not entered and something already stands at `platform/<L>/challenge/<slug>`,
`create:translation` ends with status 3 and says that this run made the folder and to delete it. It did
not: that can be an existing translation. The command touches nothing; the harm is in following the text.

The user chose option A: refuse with status 1 (Comments).

Spec: `.proj.specs/0011-choosing-the-primary-locale/spec.en.md` and `traceability.md`, revision 4.10 (D17, reason 8, T15).

**To be answered by the user before implementing:** questions 1–5 (Comments). The plan assumes the recommended answers.

## Deliverable

When the command cannot tell whether something is at the target, it refuses with status 1, says so in a
text that is true whatever is there, and writes nothing. wxl-create's Step 8 stops giving the old reason.

## Files

- `scripts/create-translation.ts`; `tests/unit/scripts/create-translation-run.test.ts` (cases added, none edited).
- With question 5: `.claude/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, `.agents/skills/wxl-create/SKILL.md`, `SKILL.zhTW.md`, one sentence each.
- `spec.en.md`, `spec.zh-TW.md`, `traceability.md`, `tickets.md` of this epic; `review/` records. K4 is not edited: it does not hold the sentence that changes.
- After the merge, in the landing record: a note in T-0086 (Limits, SEC-6) and in T-0089 (candidate tickets) that names this ticket.

**Shares files with:** T-0086 and T-0089, both landed.

## Acceptance criteria

- [ ] AC-13: T15 behaves as `traceability.md` states (closed here; T1–T3, T12, T14 stay as T-0086 closed them)
- [ ] AC-14: T9 is unchanged: every existing case of status 3 passes unedited
- [ ] AC-15: K1 and K4 still hold after the sentence in Step 8 changes (question 5)
- [ ] No page under `platform/` is edited (D23)

## Stage 8

Surface: a terminal, the real `pnpm create:translation` in a throwaway clone of the pushed head, on macOS as a
normal user. No browser surface: no page changes. `platform/en/challenge/` is emptied first, because with any
other translation folder in it reason 4 comes first. Each run records exit status, stdout, stderr and the
target before and after: (1) mode 0444 with a translation under the slug `dist`; (2) with a file; (3) with
nothing; (4) after (3), the mode put back and the command run again: status 0; (5) after (1), the same: "already
exists"; (6) mode 0555 with nothing: status 3, as before; (7) an ordinary existing translation: "already exists".
Then `review/probe-T-0090.mjs`, whose table must hold no `FALSE`. RP0 (a)–(c) apply: `scripts/` and `tests/` change.

## 給使用者（zh-TW）

**問題**：放翻譯的資料夾如果「看得到清單、但打不開裡面的東西」（權限被改過），而那個位置本來就有東西，`pnpm create:translation` 會說「這是這次建立的，請刪掉」。這不是事實，照做可能刪掉既有的翻譯。

**這張票做什麼**：指令無法判斷那個位置有沒有東西時，直接拒絕（結束碼 1），什麼都不寫，並說明是「無法確認」、請檢查權限。訊息不會說那裡有東西，也不會叫人刪除。wxl-create 的 Step 8 有一句話引用了舊的原因，跟著改。

**做完之後**：權限恢復後再執行一次，指令會照常建立翻譯，或告訴你翻譯已經存在。其他情況的行為與文字都不變。

**遇到的機會很小**：要有人手動改過資料夾權限，而且那個語系底下沒有別題的翻譯資料夾。

## Comments

### 2026-12-27 — 緣由與使用者的決定

master session 轉述。master 列出三個選項：A「當成已有翻譯拒絕」（結束碼 1）、B「確定是這次建的才說可以刪」、C「不改」，並說明選 A 或 B 都要動 spec 與程式、需要另開一張小票。master 問：「那個不實訊息選 A 並另開小票，同時開 T-0087 與 T-0089 嗎？」使用者回答：「選 A 並開工」。之後 master 問：「要我開 T-0090、補跑 wxl-fork-init skill 的實際執行，並清掉 T-0088 的 session 與遠端分支嗎？」使用者回答：「同意建議」。本機研究筆記記為 R41。

T-0086 票檔裡 A 的原文是：「無法確認目標是否存在時，當成已存在，以理由 8（結束碼 1）拒絕」，代價寫著「訊息會說『已有翻譯』，而真正的原因是權限」。下面問題 1 的建議和它相同，問題 2 的建議則改掉它列出的那個代價。

### 2026-12-27 — 重現（`8096c39`，macOS，一般使用者）

在拋棄式副本裡執行，`platform/en/challenge/` 先清空：

| 權限、目標位置 | 指令 | 結束碼 | stderr |
|---|---|---|---|
| 0444，一個檔案 | `pnpm create:translation --name staff-only --locale en` | 3 | `Error: platform/en/challenge/staff-only/index.md could not be written (EACCES). If platform/en/challenge/staff-only/ exists now, this run made it: delete it, fix the cause and run the command again.` |
| 0444，既有翻譯 | `… --name dist --locale en` | 3 | 同上，路徑是 `dist`：**不實** |
| 0444，沒有東西（對照） | `… --name staff-only --locale en` | 3 | 同第一列；那裡沒有東西，所以沒有說錯 |
| 0555，沒有東西（對照） | 同上 | 3 | 同上 |
| 0444，既有翻譯資料夾，slug 不是 `dist` | 同上 | 1 | `Error: EACCES: permission denied, scandir '<root>/platform/en/challenge/staff-only'`（理由 4） |

五次執行之後，目標位置的內容都沒有變。第一次重現時沒有清空資料夾，五種情況全都停在理由 4：只要 `platform/en/challenge/` 裡還有別題的翻譯資料夾，版面檢查就會先停下。所以真正的觸發條件比 T-0086 記的更窄。

### 2026-12-27 — 各權限組合的實測

[`review/probe-T-0090.mjs`](../../.proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs) 做出每一種組合，加 `--calls` 會印出底下的系統呼叫。「不實」只出現在 0444：

| `platform/<L>/challenge/` | 沒有東西 | 資料夾 | 檔案 | 連結、懸空連結 |
|---|---|---|---|---|
| 不存在 | 0，建立 | 不可能 | 不可能 | 不可能 |
| 0755 可進入 | 0，建立 | 1，已存在 | 1，已存在 | 1，PL-E07；`dist`：已存在 |
| 0555 可進入、不可寫 | 3，屬實 | 1，已存在 | 1，已存在 | 同上 |
| 0444 可列出、不可進入 | 3，屬實 | 1，理由 4；`dist`：3，**不實** | 3，**不實** | PL-E07；`dist`：3，**不實** |
| 0111 可進入、不可列出 | 1，理由 4 | 同左 | 同左 | 同左 |
| 0000 都不行 | 1，理由 4 | 同左 | 同左 | 同左 |

沒有 `challenge/`、把權限放在 `platform/<L>/` 上時：0444 與 0555 是 3（屬實），0111 與 0000 是理由 4。

- 0444 時 `lstat` 丟 `EACCES`，`readdir` 看得到名字，`mkdir` 目標丟 `EACCES`。上層路徑穿過檔案時 `lstat` 丟 `ENOTDIR`。
- Linux（容器、uid 1000、`python3` 呼叫同樣的系統呼叫）25 種組合的錯誤碼都與 macOS 相同。
- 在副本裡套上計畫中的程式再量一次：原本七格 0444（含沒有東西的對照）與 `platform/<L>/` 0444 那格都變成結束碼 1 與新訊息，其他格不變，沒有「不實」。

### 2026-12-27 — 為什麼不重跑第 3 階段

`docs/agents/workflow.md` 沒有一節專談修訂已落地的 spec。依據是這幾處：

- 第 3 階段的 Gate 是「zero P0 findings」，epic 0011 在第 2 輪已達到；`review.md`「Two rounds, then split」規定兩輪是上限，兩輪都用完了。
- `review.md` 說對抗式審查在「before any code exists」讀 spec；凍結的提示詞也寫著「nothing of this epic is implemented yet」，現在逐字重放就不是事實。
- 第 9 階段：「A problem found after landing opens a new ticket」，就是這張票。
- 「Standing authorization」：改動 spec 的決定要先列給使用者確認才能實作。這裡改了 D17，所以列成問題。
- 第 4.1～4.9 版都是這樣處理，沒有重跑。

代替的是修訂內容的自我檢查，和一位 `harness-challenger`：

| 檢查 | 結果 |
|---|---|
| 和理由的順序相衝嗎 | 不會：與理由 8 同一位置，在 7 之後、9 之前（第 7 列） |
| 和 T9「`platform/<L>/challenge` 是檔案 → 狀態 3」相衝嗎 | 會，除非排除 `ENOTDIR`；規則已寫明 |
| 上層不存在時還能建立嗎（T4） | 能：`ENOENT` 表示沒有東西 |
| 和 D18「1 是什麼都沒寫」相衝嗎 | 不會：檢查在建立任何資料夾之前 |
| 和 K4 相衝嗎 | 不會：結束碼 1 是轉述錯誤、換下一個語系 |
| 有驗收出口嗎 | T15 → AC-13 |

### 2026-12-27 — 要使用者決定的問題

**問題 1：什麼情況要拒絕？**

| 選項 | 代價 |
|---|---|
| **1a（建議）：無法判斷時就拒絕** | 目標其實不存在時，結束碼由 3 變成 1。那時本來就寫不進去，老師沒有損失 |
| 1b：確定有東西才拒絕（改用列出資料夾來看名字） | 沒有東西時維持結束碼 3。多一段程式；在不分大小寫的磁碟上，`Sample` 與 `sample` 會比對不到，又回到不實的訊息；`lstat` 因其他原因失敗時仍然可能說錯 |

**問題 2：用哪一則訊息？**

| 選項 | 代價 |
|---|---|
| **2a（建議）：另立一則**，`Could not check for an existing translation (<code>): <path>. Make sure that you can open the folders above it, then run the command again.` | 多一則標準字串 |
| 2b：沿用 `Translation already exists: <path>` | 字串不變；搭配 1a 時，目標不存在也說「已存在」，是另一句不實的話，而且沒有提到權限 |

**問題 3：結束碼 3 的訊息要不要改？** 改完之後，只有競態才會讓它說錯（見 Limits）。

| 選項 | 代價 |
|---|---|
| **3a（建議）：不改** | 極少見的競態下仍可能說錯；Step 8 的刪除確認還在 |
| 3b：只有這次真的建了資料夾，才說可以刪 | 等於再做選項 B：多一則標準字串，改寫 5 個既有案例 |

**問題 4：可能留下的上層空資料夾（T-0086 的 N-1）要不要在這張票處理？**

| 選項 | 代價 |
|---|---|
| **4a（建議）：不處理** | 寫入失敗後可能留下空的 `platform/<L>/challenge/`；git 不記錄空資料夾，下次執行會直接沿用 |
| 4b：失敗時刪掉這次建的空資料夾 | 指令多了刪除的動作；要分辨哪幾層是這次建的，也多了競態 |

**問題 5：wxl-create Step 8 第 4 點要不要改？** 現在的句子說訊息不一定準，因為「沒有權限查看時，指令無法判斷那個資料夾是不是本來就在」。改完之後指令會直接拒絕，這個原因就不成立。

| 選項 | 代價 |
|---|---|
| **5a（建議）：只換掉原因**，其他（先保留、列出內容、只有回覆 `delete` 才刪）都不動 | 四份檔各改一句 |
| 5b：不改 | skill 留著一句不成立的說明；行為仍然安全 |

5a 的文字：

- 英文：`Tell the user that the message can be wrong when it says that this run made the folder and to delete it: another program may have made it, or put something in it, while the command ran.`
- 中文：`告訴使用者：訊息說那是這次建的、要刪除，但這不一定準；指令執行的時候，別的程式可能剛好建了那個資料夾，或在裡面放了東西。`

Step 8 的結束碼 1 那一點不用改：「拒絕了，沒有寫入翻譯，轉述錯誤，換下一個語系」對新的拒絕也成立。
