**票：D，但辨識條件必須同時包含 `layer === 'L2'` 與精確前綴 `analyze: `。**

**推論：** `formatHuman` 看得到 layer 與 reason；VA3 規定的新前綴可與現有 L2 的 `analyze errors:`、keygen 等理由區分，但不能只看前綴，因為 L4 會直接採用 stderr（`scripts/challenge-verify.ts:305–344、412–425、509–519`；`traceability.md:255`）。D 能維持 D22／V9 的 VA1 文字一致，且只在輸出時跳脫、保留原始 reason 給 JSON；後續仍可讓 VA1 走 X9 的 plain、子行程文字走 X10 的 relayed，沒有必然衝突（**推論**；`traceability.md:69、328–330、591`；`scripts/challenge-verify.ts:542–547`）。

**U+202E 尚未跳脫屬實。** 現有函式只處理 C0、DEL、C1 與 lone surrogate；擴充集合明確由 T-0097 實作（`.vitepress/layout-error.ts:16–21、40–55`；`.proj.tickets/0012-links-names-and-consent/T-0094-names-a-challenge-cannot-have.md:23`）。因此 A 對現有集合內的字元仍會造成兩邊文字不同；C、D 可以維持一致，卻都不能僅靠現有 `plainForm` 宣稱已跳脫 U+202E。

需改列如下：

- **T-0096 票檔** `T-0096-gate-and-hook-agree.md:28–29、35–42`：AC-18／AC-19 與 Notes 明列 VA1、VA2 在三個出口使用現有集合；gate 僅處理上述 L2 reason。V9 補 LF／ESC 的輸出一致案例，V11 補 JSON 原值；另測 L4 同前綴 stderr 不被誤判。
- **T-0097 票檔** `T-0097-terminal-output-escaped.md:22–24、30–31、35–39`：保留擴充集合與完整出口驗收；註明 T-0096 已接好 VA1／VA2，其餘 X7–X9 及全部 X10 仍在本票完成，E8 必須重驗已接好的出口。
- **規格** `traceability.md`：Canonical strings（198）補「輸出接線先完成、集合由 T-0097 擴充」的階段說明；VA3–VA5（255–257）補輸出時處理及原值保留；V9／V11（591、593）補上述案例；X7–X9（326–328）註明部分先完成，**X10 不移票、D22 不加不一致例外**。`tickets.md:45–58` 補 E8／E9／E12 的分段責任，完整驗收仍歸 T-0097；同步 `spec.en.md:86–98`、`spec.zh-TW.md:60–62`。