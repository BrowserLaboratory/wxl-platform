# Code review dispositions: T-0080 (stage 6)

One row per finding of `code-review-T-0080.md`. Every finding was checked against HEAD `e02ad2f` and classed by one
fixed rule, the same as T-0077's and T-0078's: fixed in this ticket when (a) production behaviour or an exact message
differs from a spec row, (b) a test or tool fails or asserts the wrong thing in a range or a fork, (c) an approved
test-plan row is not covered or its test cannot fail, (d) a shipped document, skill, message or comment says something
false or contradicts its governing row, or (e) a documented repository standard is breached. Smells, duplication,
naming and hardening beyond a row are quality-only cleanup, which `docs/agents/workflow.md` keeps as a separate optional
task. Stage 6 had one fix round; a checker then read only the fixed items.

Dispositions were made by the parent session under the user's standing authorization (quoted in the ticket's Comments,
2026-12-10) and listed to the user. The decisions on findings that needed one are in the ticket's "Stage 6 review"
section. The prose of `platform/zh-TW/reference/attack-log-export-format.md` is not decided here: it waits for the
user's own review (ticket, "Stage 6 review" › "Prose review (D51, L40)").

## Counts

| Disposition | Findings |
|---|---|
| fixed in this ticket | 25 (STD-1, STD-2, STD-3, STD-4, STD-6, STD-7, STD-9, STD-10, STD-11, STD-12, STD-13, STD-15, F1, F2, F3, F4, F5, F6, F8, F10, F11, F12, F13, F14, SMELL-8) |
| decided under the standing authorization | 6 (STD-5, STD-8, STD-14, F16, F17, F18) |
| another ticket or step | 2 (F7, SMELL-2) |
| quality-only cleanup, not this ticket | 9 (STD-16, F9, F15, SMELL-1, SMELL-3, SMELL-4, SMELL-5, SMELL-6, SMELL-7) |

Total: 42. No finding was refuted: every one describes behaviour that exists at HEAD. F1, F2 and F3 repeat STD-1, STD-2
and STD-4 on the Spec axis (the glossary-banned renderings), and F12 and F13 overlap STD-7, STD-9 and STD-10; the rows
below say so and the fix is the same. The Spec axis found no forbidden file edited and L38 holding.

## After the checker

The checker read the fixed items only and left two P1, both on the ticket record (STD-13's pointer named a file that
did not exist; F8's mutation results lacked their command). The parent closed both directly (one fix round only) and
applied one P2 (two sentences say 「匯出內容」 where 「匯出檔」 was ambiguous). Commands and results: the ticket's
Comments entry "2026-12-10 (parent, after the stage 6 fix check: two P1 closed by the parent)". Left as quality-only:
the table header's translation is not guarded by a test; no red run recorded for the hydration wait; the D124 row's
in-place edit carries no revision marker; open-item numbering.

## Standards

| Finding | Severity | Where | Disposition | Outcome |
|---|---|---|---|---|
| STD-1 | medium | zh page :23 | fixed in this ticket ((e)) | 「旗標嘗試」 became 「flag 嘗試」, per GLOSSARY.md's `flag` entry. `旗標` occurs 0 times (checker). The same wording in `zh-TW/guide/notes.md:102` is outside this ticket (its sentence is the only one of that file the ticket may change). |
| STD-2 | medium | zh page :13 | fixed in this ticket ((e)) | 「代號」 became 「題目 slug」. `代號` occurs 0 times (checker). |
| STD-3 | medium | zh page :3, :19, :35, :39, :41 | fixed in this ticket ((e)) | 「封包」 became 「匯出檔」 in all nine places; `封包` occurs 0 times (checker). P2 recorded above: `匯出檔` now names both the file and the logical package. |
| STD-4 | low | zh page :41 | fixed in this ticket ((e)) | The scope of the clear is written as the site-wide clear (「全站清除」); the page no longer says 「裝置」. The English page is not changed (D51: only the prose of the translation). |
| STD-5 | low | zh page :13 | decided under the standing authorization | 「題目說明」 is kept: the export field carries the challenge description text, so the word names a content, not the layout's left-column region. The user reviews the prose. |
| STD-6 | low | zh page :23, :41 | fixed in this ticket ((e)) | The bare 「筆記」 is 「滲透筆記」 and the bare 「痕跡」 is 「活動痕跡」. |
| STD-7 | medium | ticket coverage table :312 | fixed in this ticket ((d)) | The D154 row reads AC-29, AC-30 / S24, S30, D154 and the L38 row reads AC-23 / L38. Checker: matches traceability. |
| STD-8 | medium | ticket coverage table :306 | decided under the standing authorization | Coverage stays "not measured" (no coverage provider is installed), as in earlier tickets. The mutation checks and the red-first runs stand in for line coverage. Installing a provider is a process question, not this ticket. |
| STD-9 | low | ticket coverage table :314 | fixed in this ticket ((d)) | The S-§4.1 row says revision 2.8. Checker: yes. |
| STD-10 | low | ticket coverage table :311 | fixed in this ticket ((d)) | New `primaryFolderLinks` (B71 plugin half) and L41/B78 rows; the D124 row lists every wrapped file. P2 above (reference count and the missing reruns). |
| STD-11 | medium | ticket zh-TW paragraph :85 | fixed in this ticket ((d)) | The paragraph was rewritten: the new redirect rule, the title helper in ten test files, T-0078 landing first. Checker: P2 above (the stale T-0079 sentence). |
| STD-12 | low | ticket frontmatter / plan :6 | fixed in this ticket ((d)) | The stage 5 close entry says why `blocked_by` was emptied and cites `git log --oneline -1 7a4d6da` and its output. T-0078's own status was not touched (see "After the checker"). |
| STD-13 | low | ticket stage 5 close entry :321 | fixed in this ticket ((d)), **P1 open** | The 890-passed claim now cites T-0079's Comments and the handoffs location is marked local only. The checker found the pointer to the reviewers' reports false. Not closed; see "After the checker". |
| STD-14 | low | ticket :187 | decided under the standing authorization | The plan approval under the standing authorization is quoted in the ticket's Comments (2026-12-10, parent). The handoff it names is local and gitignored; the quoted text, not the handoff, is the record. |
| STD-15 | low | `tests/site-smoke/site-smoke.spec.ts:14` | fixed in this ticket ((d)) | The `UPSTREAM_DECISION_INPUTS` comment names B71 and L41/B78. |
| STD-16 | low | `tests/unit/site/locale-completeness.test.ts:50` | quality-only cleanup, not this ticket | The fence-closing check is narrower than CommonMark; the page has no fenced block that triggers it. Same as F9. |
| SMELL-1 | low | `tests/unit/site/config-base.test.ts:229` | quality-only cleanup, not this ticket | The four-argument `upstreamOnlySkipReason(...)` call is repeated per file. |
| SMELL-2 | low | `tests/unit/site/locale-completeness.test.ts:295` | another ticket or step | Same as F7. The skip-half test proves only the helper's branch; stage 8 V-B7 observes the real skip on F-2. |
| SMELL-3 | low | `tests/unit/scripts/upstream-guard.test.ts:653` | quality-only cleanup, not this ticket | The hand-written bracket counter ignores strings and comments; today every declaration is of the one form it handles. Same class as F15. |
| SMELL-4 | low | `tests/unit/site/primary-folder-links.test.ts:146` | quality-only cleanup, not this ticket | B71's positional tuple. |
| SMELL-5 | low | `tests/unit/site/locale-completeness.test.ts:301` | quality-only cleanup, not this ticket | Fixture manifests duplicate `upstream-guard.test.ts`'s. |
| SMELL-6 | low | `tests/site-smoke/site-smoke.spec.ts:285` | quality-only cleanup, not this ticket | The inline locale-to-lang map; F10 (fixed) replaced it with `LOCALE_LANG`, so only the "one more copy" note is left. |
| SMELL-7 | low | `tests/unit/scripts/upstream-guard.test.ts:695` | quality-only cleanup, not this ticket | The three `upstreamOnlyTitle` cases are split by the scan test. |
| SMELL-8 | low | ticket open items :171 | fixed in this ticket ((d)) | The empty open item 5 was removed, the old 6 became 5 and the reference at the test-declarations row was updated. P2 above (numbering gap). |

## Spec

| Finding | Severity | Where | Disposition | Outcome |
|---|---|---|---|---|
| F1 | medium | zh page :23 | fixed in this ticket ((e)) | Same fix as STD-1. |
| F2 | low | zh page :13 | fixed in this ticket ((e)) | Same fix as STD-2. |
| F3 | low | zh page :41 | fixed in this ticket ((e)) | Same fix as STD-4. The English text says "device"; the translation now states the site-wide scope the glossary gives. |
| F4 | low | zh page :5 | fixed in this ticket ((c)) | The header row is translated: `| 欄位 | 意義 |`, as plan open item 4 says. Checker: yes; P2 above (the F8 check skips the header, so the translation is unguarded). |
| F5 | low | zh page :25 | fixed in this ticket ((e)) | The sentence about panel-view recording was reworded to the English meaning (the export policy does not start recording panel views). Checker: applied as specified. |
| F6 | low | zh page :37 | fixed in this ticket ((e)) | The serializer sentence now says any language's own JSON serializer may differ, no longer narrowed to built-in ones. Checker: applied as specified. |
| F7 | low | `tests/unit/site/locale-completeness.test.ts:295` | another ticket or step | The skip-half test proves only a helper's branch; the real declaration skips through `describe.skipIf(REAL_SKIP !== undefined)`. V-B7 at stage 8 observes the real skip on F-2 (`stage8/T-0080-en`). Same as SMELL-2 and security C6. |
| F8 | low | `tests/unit/site/locale-completeness.test.ts:365` | fixed in this ticket ((c)) | "is a translation" now also requires CJK in every table Meaning cell and ordered-list item that has prose outside inline code (a cell that is only code, such as `SHA-256`, is exempt). Mutations: a Meaning cell set to English gave 1 failed, 34 passed; list item 1 set to English gave 1 failed, 34 passed; restored: 35 passed. The checker replayed both. **P1 open** for the record (no command line in the entry), P2 for the header; see "After the checker". |
| F9 | low | `tests/unit/site/locale-completeness.test.ts:50` | quality-only cleanup, not this ticket | `markdownStructure` is narrower than CommonMark and GFM (info-string fences, tables without a leading `|`, indented headings, setext headings). The two pages use none of these. Same as STD-16. |
| F10 | low | `tests/site-smoke/site-smoke.spec.ts:285` | fixed in this ticket ((c)) | The B71 case reads `LOCALE_LANG` from `.vitepress/locales.ts`. Checker: equivalent (en to en-US, zh-TW to zh-TW). |
| F11 | low | `tests/site-smoke/site-smoke.spec.ts:311` | fixed in this ticket ((c)) | The missing-translation count now waits for hydration (on the notes page, before the click) and the h1 check confirms the new page rendered. Checker: correct; P2 above (no red run recorded). |
| F12 | low | ticket coverage report :312 | fixed in this ticket ((d)) | Coverage rows corrected: AC-29, AC-30 / S24, S30, D154; AC-23 / L38; revision 2.8. Same as STD-7 and STD-9. |
| F13 | low | ticket plan :126 | fixed in this ticket ((d)) | The erratum says the file changes by the title wrapper only: `git diff main -- tests/unit/site/upstream-equality.test.ts` shows the import and the wrapped declaration. Checker: true; it cites `:281`, now `:282` (P2). |
| F14 | low | `traceability.md:183` | fixed in this ticket ((d)) | Revision 2.8 and the D124 row say a boolean goes to `skipIf` and the reason sits in the title through `upstreamOnlyTitle`. Checker: P2 above. |
| F15 | low | `tests/unit/scripts/upstream-guard.test.ts:672` | quality-only cleanup, not this ticket | The source scan covers `tests/**/*.test.ts` and the `describe|it.skipIf` forms; the checker-verified list of today's declarations has no form outside it. A wider scan is hardening beyond AC-61. |
| F16 | low | `traceability.md:1619` | decided under the standing authorization | The nine wrapped declarations and the fifth `redirects.test.ts` rule are covered by the plan's AC-61 row and by revision 2.8, not by "Overridden contracts" (they override no 0008 row). |
| F17 | low | `platform/public/_redirects:76` | decided under the standing authorization | `/zh-TW/reference/*  /reference/:splat  302` follows from D154 by construction (every folder of `platform/zh-TW/` gets a rule); the old layout never had that path, so the rule is not a redirect of an old address. Accepted and listed to the user on 2026-12-10. |
| F18 | low | ticket acceptance criteria :52 | decided under the standing authorization | Expected, not a defect: L40 waits for the user's prose review (it stays unchecked); V-B1 to V-B7 and VL1 to VL9 are stage 8. |

## Other steps (from the security review)

| Item | What | Where it goes |
|---|---|---|
| C1 (and C2) | S61, the stage 8 open-redirect gate, lists splat inputs for `/zh-TW/guide/…` only; the new rule has none. All seven candidates were rejected as false positives (the target starts with the literal `/reference/`), but the gate's evidence should cover the rule. | Stage 8 of this ticket adds an extra observation: S61-style inputs against `/zh-TW/reference/…` (`//evil.example`, `%5Cevil.example`, `%2F%2Fevil.example`, `..%2F`), recorded, not judged. |
| C7 | The plan's open item 2 title still says "(needs the user)" although it was decided under the standing authorization. | Already settled by F17; listed to the user. |
| F7, SMELL-2, C6 | The skip-half test proves only the helper's branch. | V-B7 at stage 8 observes the real skip on F-2. |
| C4, C5 | Test robustness: file names in a selector, and the D124 scan's narrow forms. | Quality-only cleanup, not this ticket (with F15). |
