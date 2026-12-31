# Open questions

Architecture-level decisions that are deferred. Distinct from a ticket with `status: pending`: those
exist and are paused, these are not yet tickets because something upstream has to settle first.

Each entry records why it was deferred, the evidence behind that call, what it blocks, and the
condition that should bring it back. Number them `OQ-001`, `OQ-002`, … and keep resolved ones in
place with their resolution, so the reasoning survives.

Entries follow this shape:

---

## OQ-NNN — <the question, as a question>

**Deferred on:** YYYY-MM-DD
**Status:** open | resolved

**Reason.** Why this cannot be decided yet. Name what has to happen first.

**Evidence.** What is already known, with `path:line`, command output, or an external source for
each claim. Say which claims are verified and which are inferred.

**Blocks.** What downstream decisions or pipeline stages wait on this. List the candidate options
already ruled in or out.

**Not blocked.** What is already settled despite this question being open, so the deferral does not
stall more than it has to.

**Revisit when.** The condition that should bring this back — not a date, a state.

---

## OQ-001 — Does clearing stored work still misreport while the database deletion is in flight?

**Deferred on:** 2026-10-10
**Status:** resolved

**Reason.** Carried over from an earlier review register of the shared-machine session gate, which
listed two defects of the in-flight window: a deletion timeout that rejects without cancelling the
request (K5), and a "continue with the stored work" offer that stayed clickable while the deletion
was awaited (K6).

**Evidence.** Both are addressed (verified by reading; line numbers re-checked on 2026-10-14):

- `.vitepress/theme/composables/useSessionGate.ts:276` — `markClearStarted()` sets
  `clearStartedState` and persists it to `sessionStorage`; `clearEverything` calls it at line 552,
  before `deleteDatabase()` at line 573. While it is set, continue is withdrawn on screen
  (`.vitepress/theme/components/SessionGate.vue:220`) and refused by `keepExistingData`
  (`useSessionGate.ts:472`).
- `.vitepress/theme/composables/useChallengePersistence.ts:551` — the timeout still only races the
  request and does not cancel it, but the failure copy does not claim nothing was deleted:
  `session_gate.clear_unconfirmed` reads "The outcome could not be confirmed."
  (`.vitepress/theme/i18n/messages/en.json:132`).

**Re-checked on 2026-10-14 (epic 0001).** The revisit condition was met: epic 0001 changed
`clearEverything`. The in-flight withdrawal described above still holds under that epic's spec:
continue is refused in every state but the untouched question and a refused first run (T11a in
`.proj.specs/0001-truthful-clear-reports/traceability.md`), and dismiss is refused while a run is in
flight (T13). The flag this entry's first version named, `storedWorkGone`, is now `databaseDeleted`
(renamed in T-0001, with no alias).

**Blocks.** Nothing.

**Not blocked.** The meaning of `databaseDeleted` (K2–K4: an empty database reported as deleted
work, the continue offer withdrawn on that path, and the wrong half named on retry) was epic 0001's
subject and is not covered by this entry.

**Revisit when.** A change touches `clearEverything` in `useSessionGate.ts` or `deleteDatabase` in
`useChallengePersistence.ts`.

---

## OQ-002 — How should the session-gate backdrop block the page behind it?

**Deferred on:** 2026-10-10
**Status:** open

**Reason.** Two defects pull in opposite directions, and fixing either alone recreates the other
(K10, K11). It needs a design decision, not a patch.

**Evidence.**

- Verified: the backdrop is `pointer-events-none` with only the card taking the pointer
  (`.vitepress/theme/components/SessionGate.vue:115`, `:119`), so the controls under it — the flag
  input, the submit button, the panel tabs, the link back to the challenge list — stay clickable
  while the learner cannot read them (K11).
- Inferred from the earlier register, not re-measured here: the hint text uses `--ch-text-2`
  (`SessionGate.vue:137`; `#4b5563` light, `#94a3b8` dark in `.vitepress/theme/style.css:16`, `:62`)
  and measured below WCAG AA contrast under the `rgba(0,0,0,0.55)` backdrop in both themes (K10).
- The backdrop stopped taking the pointer so that ARIA, focus order and hit-testing agree: the
  dialog is not `aria-modal` because nothing behind it is `inert` (`SessionGate.vue:91–103`).

**Blocks.** Any change to the gate's dialog semantics. Options so far: make the page behind `inert`
and the dialog `aria-modal` (fixes K11, needs focus handling); darken the backdrop (helps K10,
hides K11 further); let the backdrop take the pointer again (fixes K11, breaks the ARIA agreement).

**Not blocked.** The gate's decision logic and its copy.

**Revisit when.** An epic touches the session gate's presentation or accessibility.

---

## OQ-003 — What should pin the truth of the session gate's failure messages?

**Deferred on:** 2026-10-10
**Status:** open

**Reason.** Carried over from the earlier review register (K13): tests pinned which message a failure
path shows, not whether the message is true on that path. Epic 0001 pinned a fixed set of strings and
states by literal comparison (below); what stays open is everything outside that set.

**Evidence.**

- Before epic 0001, inferred from the register and not re-verified: rewriting a failure hint into a
  sentence that is false on its path turned no test red. The routing assertions in
  `tests/unit/components/SessionGate.test.ts` read the message files, so they still cannot tell a true
  sentence from a false one.
- Since epic 0001, verified: seam S2 (`tests/unit/components/SessionGate-truth.test.ts`) builds each
  state with the real composable over fake-indexeddb, asserts its preconditions, then compares the
  strings below with literals written in the test, by exact equality, in en and zh-TW, so any rewrite
  of one of them in a listed state fails its test. Keys of `session_gate`,
  and the states (`.proj.specs/0001-truthful-clear-reports/traceability.md:61-85`) in which each is
  compared:

  | Key | States |
  |---|---|
  | `title` | P0, P1, P4, P5, P11a |
  | `body` | P0, P12 |
  | `body_unconfirmed` | P1, P2, P3, P3x, P6, P7, P8, P10b, P10c, P11a, P11r, P13 |
  | `body_cleared` | P4, P5, P9, P10, P14 |
  | `sweep_failed`, `sweep_failed_hint` | P4, P5, P9, P10, P14 |
  | `clear_unconfirmed`, `clear_unconfirmed_hint` | P2, P3, P3x, P7, P8, P10b, P10c, P13 |
  | `clear_not_started`, `clear_not_started_hint` | P12 |
  | `clear_retry_not_started_hint` | P10, P10b, P10c, P11r |
  | `keep` | P0, P12 |
  | `clear` | P0, P1, P4, P5, P11a |
  | `reload` | P2, P3, P3x, P7, P8, P10b, P10c, P11r, P13 |
  | `dismiss` | P4, P5, P9, P10, P14 |

  On the site root as well: P10b (`clear_unconfirmed`, `clear_retry_not_started_hint`, `reload`) and
  P10c (`clear_retry_not_started_hint`, `reload`) in en and zh-TW; P11a (`title`, `body_unconfirmed`,
  `clear`) and P11r (`body_unconfirmed`, `clear_retry_not_started_hint`, `reload`) in en. The built
  site pins T36 (P4) and T37 (P7) in en only (`tests/site-smoke/session-gate-clear-report.spec.ts`).

**Blocks.** Nothing directly. Not compared by literal: a key in a state its row above does not name
(for example `title` and `clear` in P2), P11b (which T28 gives the same columns as P11a, untested),
and P15, which shows no gate. There a false sentence still passes.

**Not blocked.** Fixes to the gate's logic, which have their own tests.

**Revisit when.** A gate string is added or rewritten, or a failure path is added, without a literal
S2 test for it.

---

## OQ-004 — Should GitHub Pages deployment be switchable without editing files?

**Deferred on:** 2026-10-10
**Status:** open

**Reason.** A fork deploys to GitHub Pages only when `pnpm fork:init --host github-pages` installs
`.github/workflows/deploy.yml` from `scripts/templates/deploy.yml.template`; a Cloudflare Pages fork
(`--host cloudflare-pages`) gets no such workflow, and a run with that value removes one that is
already there only when it matches the current or a known old template output (an existing,
differently-shaped file is left in place with a warning instead). Switching a configured range from
one host to the other today means running `fork:init` again with the other `--host` value. A
repository variable read by the workflow would let a teacher switch it from the GitHub UI instead,
but that needs its own design and tests.

**Evidence.** Verified (epic 0004-stateless-engine), `scripts/fork-init.ts`: under `--host
github-pages` (`:1554-1588`) the workflow is installed when absent (`:1557-1567`), replaced when it
matches a known old template output (`:1568-1578`), left untouched with no warning when it matches
the current template (the `'current'` branch falls through at `:1588`), and left untouched with a
warning otherwise (`:1579-1588`); under `--host cloudflare-pages` (`:1589-1605`) it is removed when
it matches the current or a known old template output (`:1590-1601`), and otherwise left untouched
with a warning (`:1603-1604`). A run without `--host` (with or without `--base`) keeps the behaviour
from before this epic (`:1606-1631`): the workflow is installed when absent, and never replaced when
it already exists with different content, whether that content matches a known old output or
neither.

**Blocks.** Nothing for the current workshop material, which documents both hosts.

**Not blocked.** Cloudflare Pages deployment, which needs no workflow in the repository.

**Revisit when.** Teachers report needing to switch hosts from the GitHub UI alone, or the fork
workflow is next changed.

---

## OQ-005 — Should `fork:init` rewrite the short-link origin?

**Deferred on:** 2026-10-10
**Status:** resolved

**Reason (state at the original deferral).** Short links copy `SITE_ORIGIN` from
`.vitepress/challenge/shortLink.ts`, and a fork must change it by hand; `fork:init` does not touch
it. An `--origin` flag is the obvious automation, but it adds a third identity to keep consistent
with `--repo` and `--base`.

**Evidence.** Verified on 2026-10-10: `SITE_ORIGIN` is a literal in
`.vitepress/challenge/shortLink.ts` and `scripts/fork-init.ts` never mentions it; the README tells
forks to edit it by hand.

**Resolved on 2026-10-15 (epic 0004-stateless-engine).** `fork:init` gained `--origin`, which sets
A8 (spec 0004-stateless-engine, the short-link origin anchor). Verified, `scripts/fork-init.ts`:
without `--host` and without `--origin`, A8 is left untouched
(`finalOrigin` stays `undefined`, `:1440-1441`); under `--host github-pages` without `--origin`, A8
is re-derived from `--repo` on every run (`deriveGithubPagesOrigin`, `:1075-1080`, used at `:1441`),
and overwriting a value that is neither the new one nor upstream's default warns naming the old and
the new origin (`:1460-1469`; T36-T37/T81 in
`.proj.specs/0004-stateless-engine/traceability.md`). Reproduce with
`pnpm vitest run tests/unit/scripts/fork-init.test.ts -t "re-derives on every run"`.

**Blocks.** Nothing (resolved).

**Not blocked.** Every other part of `fork:init`.

**Revisit when.** The fork workflow is next changed, or a fork ships short links that point here.

---

## OQ-006 — Should the project follow upstream in renaming `CONTEXT.md` to `GLOSSARY.md`?

**Deferred on:** 2026-10-11
**Status:** resolved

**Reason.** Upstream `mattpocock/skills` commit `d80fa0f` (2026-09-17) renamed the domain-glossary
convention from `CONTEXT.md` / `CONTEXT-MAP.md` to `GLOSSARY.md` / `GLOSSARY-MAP.md` in every skill at
once. The project's glossary, its shared instructions and its glossary test all use the old name, and
an epic is in flight whose tickets name `CONTEXT.md`. A rename is only safe when done everywhere in one
change, which is too wide to take mid-epic.

**Evidence.** Verified on 2026-10-11:
- Upstream's commit message and file list: it touches ten skills; the seven this project carries are
  `domain-modeling` (`CONTEXT-FORMAT.md` renamed to `GLOSSARY-FORMAT.md`), `tdd`, `diagnosing-bugs`,
  `improve-codebase-architecture`, `setup-matt-pocock-skills` (`SKILL.md` and `domain.md`),
  `wait-what` and `codebase-design` (`DESIGN-IT-TWICE.md`).
- A file-by-file diff of the project's `domain-modeling` against upstream `main`: the only differences
  are that rename; `ADR-FORMAT.md` and `agents/openai.yaml` are identical.
- Local references to the old name: both skill trees for the seven skills above, `AGENTS.md`,
  `docs/agents/domain.md`, `docs/agents/review.md`, `docs/agents/challenge-pipeline.md`,
  `tests/unit/site/context-glossary.test.ts`, and epic 0001's spec and tickets.

**Resolved on 2026-10-14.** The user chose to rename everywhere in one change, before W4.5
(`create-wxl`) ships the glossary convention to new forks. The glossary is now `GLOSSARY.md`, and
`CONTEXT-FORMAT.md` is `GLOSSARY-FORMAT.md` in both trees. Both trees' `domain-modeling` files
(`SKILL.md`, `GLOSSARY-FORMAT.md`, `ADR-FORMAT.md`) are byte-identical to upstream `d80fa0f`: fetch
each with `gh api "repos/mattpocock/skills/contents/skills/engineering/domain-modeling/<file>?ref=d80fa0f4ebe0c5714af0adf8670336065233ecc6" --jq .content | base64 -d`
and compare with `cmp`. The seven OQ-006 adaptations in `docs/agents/skill-sources.json` are removed:
`setup-matt-pocock-skills` and `tdd` are back to their wording before `f480dcf`, and the five
entries that held only this adaptation are gone. The glossary test now also fails if a
`CONTEXT.md` reappears at the root. Epic 0001's spec and tickets keep the old name as a record of
what was true when they were written, as upstream kept its changelog.

**Blocks.** Nothing. The options as they stood before the decision:
- Keep `CONTEXT.md` permanently and leave the recorded adaptation in place. Ruled in.
- Rename everywhere in one change: the glossary file, the shared instructions, the three
  `docs/agents/` documents, the seven skills in both trees, the glossary test, and references in
  specs and tickets still open. Ruled in.
- Update only some skills. Ruled out: a skill told to create `GLOSSARY.md` when none exists, beside
  others that read `CONTEXT.md`, produces two glossaries.

**Not blocked.** Skill updates that did not touch the glossary name. While this was open, the
adaptation was recorded per skill in `docs/agents/skill-sources.json`, so an upstream comparison
would not mistake the old name for drift.

**Revisit when.** Upstream renames the glossary convention again.

---

## OQ-007 — Can state held in memory be saved back after a site-wide clear?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** Epic 0001 made the gate's reports truthful about storage; it did not change who may
write to storage. The gate is a notice and a choice, not access control on the machine: what it
guards is readable through the browser's developer tools, and it offers to continue with it. Pages
load stored state into memory without consulting the gate, and every write reopens the database
without consulting it either. Closing that needs a decision about the read and write paths, which was
outside the epic (spec 0001, T41, which names the attack session).

**Evidence.** Verified by reading, not reproduced in a browser:
- `.vitepress/theme/composables/useChallengePersistence.ts:409-415` — `saveAttackSession` is
  `const db = await getDb()` … `await db.put('attack-sessions', plain)`, with no gate check.
  `recordAttempt` checks first (`:599`, called at `:601`): `if (!isProgressAccessAllowed()) throw …`.
  No other write does: `deleteAttackSession` (`:448-450`), `saveActivityTrace` (`:463-465`),
  `saveCodeDraft` (`:629-631`), `saveNote` (`:647-649`) and `deleteNote` (`:658-660`) each start with
  `const db = await getDb()`.
- Stored state is loaded at mount whatever the gate says: notes and the note draft
  (`.vitepress/theme/composables/usePentestNotes.ts:44-50`, `loadNotesBySlug` and
  ``localStorage.getItem(`pentest-draft-${slug}`)``), and the code draft
  (`.vitepress/theme/components/CodeEditorPanel.vue:178`, `loadCodeDraft`), which is saved again after
  an edit (`:89`). On a shared machine that is the previous learner's content.
- The attack session is held in `useAttackSession`'s closure
  (`.vitepress/theme/composables/useAttackSession.ts:92`).
- `.vitepress/theme/composables/useSessionGate.ts:623-624` — a sweep failure ends
  `clearFailurePhaseState.value = 'sweep'` then `return`: the page is not reloaded, so what it loaded
  stays in memory, and the next write recreates the database the delete removed. After a sweep
  failure acknowledged with dismiss, an edit to a note or the code draft can write the previous
  learner's content back.
- `useSessionGate.ts:628` and `:633` — on success `writeMarker()` runs before `reload()`. The two run
  in one synchronous step, so nothing writes between them; the window is after `reload()` has asked
  for the site root and before this document unloads, with the marker already written.

Inferred, not verified:
- Whose attack session: in the tab that runs the clear, the gate was unanswered at load, so
  `useAttackSession` started a new session for the current visitor (`useAttackSession.ts:141-158`);
  another tab of the site that answered continue resumed the previous one.
- `.proj.specs/0001-truthful-clear-reports/review/security-T-0004.md` (F2, confidence 0.4, and its
  note; not reproduced): after a successful clear and reload, such a tab can save its attack session
  back. The decision marker is per tab (`sessionStorage`), so it says nothing about that tab.
- Timing during the delete: a connection taken before `deleteDatabase` calls `forgetDb()`
  (`useChallengePersistence.ts:532`), or opened before the delete request is issued (`:552`), is
  closed for the delete (`:536`, and `blocking()` at `:375-383`) and does not recreate the database.
  A `getDb()` called after the request is issued opens behind the delete and recreates the stores
  once it completes (the upgrade at `:267-384`); if that open outlasts its own timeout
  (`OPEN_TIMEOUT_MS`, `:227`), the request is not cancelled and can still leave an empty database.

More consequences, from the epic's chain analysis
(`.proj.specs/0001-truthful-clear-reports/review/chain-analysis.md`), inferred and not reproduced:
- `localStorage` is written back as well, not only the database: the code-draft checkpoint
  (`.vitepress/theme/composables/codeDraftSnapshot.ts:9`, from `CodeEditorPanel.vue:96`) and saved
  Repeater requests (`.vitepress/theme/components/RepeatPanel.vue:45`, `:63-64`) can restore keys the
  sweep removed.
- A tab that ran a successful clear has the decision marker, so if another tab of the site saves the
  previous learner's attack session back afterwards, this tab resumes that attempt without asking
  (`useAttackSession.ts:112-143`) — chain B.
- A write whose `getDb()` is called after the delete request is issued can land after a successful
  clear, and the tab then loads the previous learner's code draft without asking — chain C.
- The comments that justify dismiss (`useSessionGate.ts:489-500`, `SessionGate.vue:232-245`) weigh the
  current visitor's attack session and a queued delete, not the previous learner's notes and draft
  held in memory.

The epic's close-out ruled (2026-10-14, the user, option A) that this is not a chain that opens a
ticket within epic 0001: the gate is not access control, the reports are true when shown, and the
behaviour predates the epic (`72327e2` already had `dismissClearFailure` and no reload after a sweep
failure), which narrowed the dismiss exit. It is the first candidate for a later epic.

**Blocks.** Any claim that a site-wide clear leaves nothing behind once the report says the database
was deleted. Options: a gate check on every write without one, as `recordAttempt` has (the smallest;
reads keep working); discarding the notes and drafts held in memory when the sweep-failure report is
dismissed; making `getDb()` refuse once a delete has resolved in the document (blocks reads too, for
the rest of the document); a reload after a sweep failure as well (rejected by the epic: it recreates
the locked door dismiss exists to avoid, `SessionGate.vue:14-20`); telling other tabs through a
broadcast channel. `deleteDatabase` does not go through `getDb()` (`useChallengePersistence.ts:528-558`),
so none of these affects a retry.

**Not blocked.** The truth of the reports themselves, which describe the moment they are shown.

**Revisit when.** The session gate's read or write paths change, or a read or write is added to
`useChallengePersistence.ts`.

---

## OQ-008 — Should the gate's fixed sentences stop presupposing saved work where nothing was detected?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** Spec 0001 kept the strings that presuppose saved work (`title`, `body`,
`body_unconfirmed`, `clear_not_started_hint`) as a stated trade-off, CI-2
(`.proj.specs/0001-truthful-clear-reports/traceability.md:39-44`). Rewriting them is a copy change
outside that epic (T44).

**Evidence.** Verified by reading. The gate usually asks because detection found learner evidence:
`hasData = listLearnerEvidenceKeys().length > 0 || (await hasAnyStoredData())`
(`.vitepress/theme/composables/useSessionGate.ts:425`), then `shouldAskState.value = true` (`:453`).
On two paths it asks without that evidence, and the presupposition is unbacked:
- a restored start record: `if (readClearStarted()) clearStartedState.value = true`, then
  `if (clearStartedState.value) { shouldAskState.value = true … return }` (`useSessionGate.ts:393-401`),
  before any detection;
- detection that throws: `} catch { … shouldAskState.value = true … return }`
  (`useSessionGate.ts:426-435`), where unreadable is treated as unknown.

**Blocks.** A copy rewrite of the gate. Options: separate sentences for the two paths; neutral
wording for all paths.

**Not blocked.** The banned-term rule CI-1 on the strings epic 0001 changed.

**Revisit when.** The gate's fixed copy is rewritten.

---

## OQ-009 — Should the project measure test coverage?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** The workflow's coverage report table has a "Measured coverage" column, and no coverage
provider is installed, so every table in epic 0001 reads "Not measured". The user chose not to add one
during that epic (T-0001, stage 6).

**Evidence.** Verified: no `@vitest/coverage-*` package in `package.json`; the coverage report tables
under `.proj.tickets/0001-truthful-clear-reports/` record "Not measured" (or "—" for a whole-project
row).

**Blocks.** Measured numbers in coverage report tables. Options: add a provider and report numbers;
keep the column and state "Not measured" by policy.

**Not blocked.** The test plan and coverage tables themselves, which name what is and is not tested.

**Revisit when.** A ticket needs a measured number to decide, or test tooling is next changed.

**Update on 2026-12-27 (epic 0011).** The user decided this for this epic only: its coverage report tables keep "not
measured", and each seam carries its mutation results and its red-then-green record instead. Adding a
coverage provider, if it is wanted, gets a ticket of its own. The master session listed five items,
the fourth being 「OQ-009：沿用『not measured』加 mutation 與紅燈紀錄」, and asked: 「第 1～4 項都照我的建議，並且可以刪掉
`frosty-merkle-0a3de1` worktree 嗎？」 The user answered on 2026-12-27: 「都照建議並刪除」 (relayed by the master
session to T-0085). The question stays open for later epics.

**Update on 2026-12-28 (epic 0011 close-out).** All eight tickets, T-0084 to T-0091, closed with "not measured" (or "not
applicable" for documents and skills) plus mutation results. No ticket's record says that a missing number
held up a decision (read, not measured). The condition below was not met, and the user's decision covers epic 0011 only, so the status stays open.

**Update on 2026-12-31 (epic 0012 close-out).** The user's decision of 2026-12-27 covered epic 0011 only. Epic 0012 went on in the same way
without a decision of its own: its coverage report tables say "not measured" and carry mutation results. No ticket's record says that a
missing number held up a decision (read). What went wrong is the other half: in three of the nine tickets (T-0097, T-0099, T-0100) a verdict
on a mutation was wrong until someone else checked it (`.proj.specs/0012-links-names-and-consent/retrospective.md`), which a coverage
number would not have shown. The status stays open.

---

## OQ-010 — Should tracked files be checked for local absolute paths?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** Review records once carried local absolute paths into tracked files (T-0001 security S-1).
They are caught by hand today. A check needs an allowlist first, because some tracked files contain
such paths on purpose.

**Evidence.** Verified on 2026-10-14: tracked content matching `/Users/<name>` or `/home/<name>`
includes skill scripts and documents under `.claude/skills/` and `.agents/skills/`, pages under
`.archive/`, and test fixtures (`tests/challenge-lint-staged.test.ts:46`,
`tests/unit/composables/usePhpRuntime-adapter.test.ts:14`) — examples, fixtures and path-handling
code, not leaks. A `~/` pattern also matches skill files and binary font files, so it needs the same
allowlist.

**Blocks.** Nothing; the check is manual. Options: a rule in `scripts/verify-project.py`; a CI step
over changed files only.

**Not blocked.** Every review, which already scans its own records.

**Revisit when.** A local path reaches `main`, or `verify-project.py` is next extended.

---

## OQ-011 — Should `vue-tsc` run in CI?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** Nothing typechecks the project in CI, so a renamed export can silently become
`undefined` in a consumer (T-0001 security S-2). `pnpm exec vue-tsc --noEmit -p tsconfig.json`
reports existing errors, which have to be cleared or baselined first.

**Evidence.** Verified on 2026-10-14: `vue-tsc` is a dev dependency in `package.json`; no workflow
under `.github/` runs it; the command reports 100 errors. Epic 0001's tickets each compared their
run with that baseline (one interim run in T-0005 counted 101 before a fix).

**Blocks.** Typechecking as a gate. Options: fix the 100 errors, then gate; gate on "no new errors"
against a baseline.

**Not blocked.** Running it locally and comparing with the baseline, as epic 0001's tickets did.

**Revisit when.** The 100 errors are cleared, or a renamed export breaks a consumer.

---

## OQ-012 — What should the locale redirect's hold guard while the session-gate choice is open?

**Deferred on:** 2026-10-14
**Status:** resolved

**Reason.** The redirect to the stored locale waits until the browser session has a decision, on a
page that puts the choice on screen. Its comment used to say the clear deletes `wxl-locale`; the key is exempt
from the clear, so that reason no longer holds, and no other has been recorded (T-0008).

**Evidence.** Verified by reading: the hold and its comment, `.vitepress/theme/index.ts:120-170`; the
exemption, `.vitepress/theme/composables/localStorageKeys.ts:135`. On a page that does not put the
choice on screen the redirect is released when the check settles (`index.ts:145-147`). The `cleared`
decision's own hold, against a navigation racing the reload, is separate and not in question
(`index.ts:149-154`).

**Blocks.** Nothing. Options: release the redirect while the choice is open; keep the hold and
record its reason.

**Not blocked.** The gate's decisions and reports.

**Revisit when.** The locale redirect or the gate's decision values change.

**Resolved on 2026-11-06 (0008's close-out): keep the hold, with this reason.** The revisit
condition was met when T-0054 rebuilt the locale redirect. The Evidence above dates from 2026-10-14:
the hold's comment now starts at `.vitepress/theme/index.ts:117` and its watcher is at `:164-169`.
Epic 0008 made the hold part of the spec: the cold-load redirect, the not-found redirect and the
missing-translation line wait for the gate's decision (spec 0008 B5, traceability A6 and C11), while
a switcher choice does not (D17). The reason is not protection: `wxl-locale` is exempt from the
clear, and the gate is a notice, not access control (ADR-0006). It is that the answer decides which
load the learner continues on. `cleared` replaces the page with a fresh load of the site root
(`SessionGate.vue:57`), which makes its own cold-load redirect, so this arrival's redirect is
skipped; every other value, `kept` and `dismissed` included, runs it (`index.ts:164-169`).
Releasing the redirect while the choice is open would swap the URL and the page under an open
question, since the gate is rendered beside every layout and stays on screen across the router's
navigation (`index.ts:185-193`), and in the `cleared` case would add a navigation the reload then
throws away. The line does not depend on this hold: it has its own (`holdLine`,
`composables/useArrivals.ts:143-147`). Recorded under the user's standing instruction of
2026-11-06 to follow the recommendations; the comment above the hold now states this reason.
---

## OQ-013 — Should the gate's two untested defensive guards get tests?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** Two guards are reached by no test, and by reading by no path today either (T-0008,
security review C1, C2, C6). Removing either turns nothing red: verified on 2026-10-14 by deleting
each in turn and running the unit suite (2173 tests passed both times).

**Evidence.** Verified by reading:
- `.vitepress/theme/composables/useSessionGate.ts:444` — `evaluate`'s `if (databaseDeletedState.value)
  return`. `evaluate` runs once per document, at mount, before any clear can start; after a clear
  stopped at the sweep it returns earlier on `clearStarted`.
- `.vitepress/theme/components/SessionGate.vue:220` — the `!databaseDeleted` term of the continue
  `v-if`. Wherever the choice is on screen with the flag set, `clearStarted` is set too.
- `.proj.specs/0001-truthful-clear-reports/review/security-T-0008.md`.

**Blocks.** Nothing today. Both become live if `evaluate` gains a second call site.

**Not blocked.** Everything else in the gate, which its tests cover.

**Revisit when.** `evaluate` gains a call site, or either guard changes.

---

## OQ-014 — Should the gate survive a start record it cannot read back?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** Spec 0001 lists as an existing limit, with no revisit condition, that a new document which
cannot read the start record treats the machine as untouched
(`.proj.specs/0001-truthful-clear-reports/spec.en.md`, Out of Scope). The epic's chain analysis (chain
D, `.proj.specs/0001-truthful-clear-reports/review/chain-analysis.md`) traced where that leads.

**Evidence.** Inferred from reading, not reproduced: from a state where a delete may be queued (P2,
P7), `sessionStorage` becoming unreadable mid-page, then a refused press and the reload, lands in a
document where `readClearStarted` returns false (`.vitepress/theme/composables/useSessionGate.ts:254-264`);
the gate asks with `body` ("Nothing is deleted unless you choose to delete it") and offers continue,
while the queued delete may still go through. The consequence falls on the current learner only; no
other learner's data is involved (`security-T-0007.md`, F-1, F-5).

**Blocks.** Nothing. Options: a second, independent record (for example in IndexedDB metadata or
`localStorage`); a body that does not promise nothing is deleted when the start record cannot be read.

**Not blocked.** Every path where storage stays readable.

**Revisit when.** A report of storage turning unreadable mid-session in a supported browser, or a
change to how the start record is stored.

---

## OQ-015 — Does the dismiss exit's reasoning hold in Firefox and WebKit?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** Dismiss is offered only after the latest run failed in the sweep, on the reasoning that its
delete resolved and, since deletes of one database are processed in order, no delete issued before it
is still pending (`.vitepress/theme/composables/useSessionGate.ts:489-494`). That ordering is what the
IndexedDB specification requires, and it was observed in Chromium only (`security-T-0006.md`, I-4).

**Evidence.** Verified: the reasoning and its comment. Not verified: Firefox and WebKit behaviour; the
epic's browser checks ran in Chromium (Playwright smoke and the Browser panel).

**Blocks.** Nothing. If a browser broke the ordering, an earlier delete could still land after dismiss,
with the consequence falling on the current learner's own data.

**Not blocked.** Chromium, where the behaviour was observed.

**Revisit when.** The smoke suite gains a Firefox or WebKit project, or a supported browser is added.

---

## OQ-016 — Should the copy-short-link button hide itself on a GitHub Pages range?

**Deferred on:** 2026-10-14
**Status:** resolved

**Reason.** `platform/public/_redirects` is the file that makes a short link resolve, and only
Cloudflare Pages reads it; GitHub Pages ignores it, so a short link printed from a GitHub Pages
range's copy-short-link button 404s for whoever opens it. The button itself does not know which host
it is running on (spec 0004-stateless-engine, Out of Scope).

**Evidence.** Verified by reading: the button and its handler are
`.vitepress/theme/components/ShortLinkShare.vue`, used by
`.vitepress/theme/components/ChallengeList.vue:437` and
`.vitepress/theme/components/MergedNav.vue:137,248`; none of the three read a host setting — there
is none to read, since `fork:init` decides the host once, at configure time, and nothing on the
built site records it afterwards.

On a user-site range (`<owner>.github.io`, whose derived short-link origin has no path:
`scripts/fork-init.ts:1078`), a short link is not always a 404: its path is `/c/NNN` or
`/zh/c/NNN` (`.vitepress/challenge/shortLink.ts:49-57`), and if the same owner has a repository named
`c` or `zh` with Pages enabled, GitHub Pages serves that project site under the path, so the link opens
that site's `/NNN` page (repository `c`) or `/c/NNN` page (repository `zh`) (inferred from GitHub
Pages' project-site paths, not reproduced; line numbers at `c142833`). Found by
epic 0004's chain analysis (`.proj.specs/0004-stateless-engine/review/chain-analysis.md`, chain B);
the user decided on 2026-10-16 to record it here rather than open a ticket, since the build-time host
constant below closes it too.

**Blocks.** Hiding or warning on the copy-short-link button for a GitHub Pages range. Options: record
the chosen host as a build-time constant the component can read; detect the host at runtime from the
page's own origin.

**Not blocked.** Cloudflare Pages ranges, where the button already works.

**Revisit when.** A teacher reports a handout short link that 404s, or the fork workflow records the
chosen host in a place the built site can read.

**Decided on 2026-10-20 (spec 0007-gh-pages-range-fixes); closes when 0007 lands.** A teacher did
report it, at the 2026-10-17 workshop. The button neither hides nor records the host. The site
configuration reads `CF_PAGES` at build time (`1` only on Cloudflare Pages' own build), and the
control shows and copies the short link in that case and the challenge page's URL otherwise. A
GitHub Pages range's button therefore no longer hands out an address that depends on redirect rules
the host ignores, and the user-site case above closes too, since no `/c/` or `/zh/c/` path is
handed out there. When this was resolved, the page URL still failed to open the range in these cases:
- a `SITE_ORIGIN` that does not name the range's real address, which spec 0007 lists under B4;
- a renamed challenge, under Q10 and Further Notes;
- a learner redirected to a missing Traditional Chinese page (OQ-023), under B4 — fixed by epic 0008;
  OQ-023 resolved on 2026-11-06.

Mode rule, link forms and rows M01–M04, L01–L21:
`.proj.specs/0007-gh-pages-range-fixes/traceability.md`. At 0007's close-out, set the status to
resolved and record the verifying evidence here.

**Resolved on 2026-10-24 (0007's close-out).** Verified in T-0039's stage 8 against `f12aba2`, which
holds the whole epic (`.proj.tickets/0007-gh-pages-range-fixes/T-0039-documents-and-epic-stage-8.md`):
- On a real GitHub Pages project-site range made with create-wxl (`CXPhoenix/wxl-e2e-0007`, V04), the
  list and the nav show and copy page URLs, never `/c/` links, in both languages:
  `https://cxphoenix.github.io/wxl-e2e-0007/zh-TW/challenge/staff-only/` from the Traditional Chinese
  list, `…/challenge/just-a-preview/` from the English one, and each nav's own page. Each copied
  URL, opened afresh, opens its challenge with the Browser panel rendering it. After V05 added a
  challenge, its URL copied from the deployed list opened it.
- On a local build without `CF_PAGES` (V02), 64 checks passed: page URLs shown and copied, cut with
  an ellipsis at 375 wide with the whole URL as `title`.
- On the Cloudflare preview (V01), short links are unchanged and `/c/NNN`, `/zh/c/NNN` still redirect.

The first two limits listed above remain as recorded; the first (a wrong `SITE_ORIGIN`) and the
user-site remark are refined by 0007's chain analysis (`review/chain-analysis.md`, N-4 and N-5). The
third (OQ-023) was reproduced on the same range and is fixed by epic 0008 (T-0053–T-0057); it is no
longer a live limit (OQ-023, resolved on 2026-11-06).

---

## OQ-017 — Is driving static build output an adequate stage 8 harness for a configured range?

**Deferred on:** 2026-10-14
**Status:** resolved

**Reason.** Workflow stage 8 expects behaviour verified on a preview deployment, with a real page
driven in a browser (AGENTS.md hard rule 4). A configured range has no preview: it only exists as
local exports built from `git archive HEAD` into a temporary directory, so epic 0004-stateless-engine's
stage 8 reads the two exports' static HTML and JS directly instead (0004-S7, spec 0004 "Testing
Decisions"). This harness is **provisional** for that epic, stated as an explicit override of both
the workflow's preview-deployment rule and hard rule 4.

**Evidence.** Verified: spec 0004-stateless-engine names the override and says real deployment of a
configured range to both hosts is the user's manual check before the workshop; 0004-S8 still drives
the real, upstream preview deployment through HTTP responses for AC-X2.

**Blocks.** Nothing today. A future epic that changes configured-range behaviour again inherits this
same gap unless it is closed first.

**Not blocked.** The upstream preview, which stage 8 already drives as a real deployment (0004-S8).

**Revisit when.** This project gains a harness that can drive a configured range's build output in a
real browser without deploying it, or the user decides local static-file reads are the permanent
answer and this entry is promoted to an ADR.

**A third override, on 2026-10-21 (spec 0007-gh-pages-range-fixes, D9).** Page mode cannot appear on
a Cloudflare Pages preview, which sets `CF_PAGES=1`. So 0007's stage 8 drives the preview for short
links (V01), and verifies page URLs two other ways. One is a local `pnpm build` without `CF_PAGES`,
served by `pnpm docs:preview` and driven in a real browser (V02). The other is a real, temporary
GitHub Pages range (V04, V05). Hard rule 4 is not overridden: challenge pages are checked with their
Browser panel open. V02 is the kind of harness "Revisit when" asks for, for upstream's own build: a
real browser driving build output that was never deployed. It does not yet drive a configured
range's export, so this entry stays open.

**A fourth override, on 2026-11-04 (spec 0008-missing-translation-fallback, D12).** 0008's stage 8
needs an English-only challenge on the surface it drives, and the epic must not add one to `main`.
So each ticket's stage 8 runs on a throwaway branch, `stage8/<ticket-id>` — the ticket branch plus
one fixture commit adding that challenge, made with `/tw-emoji-commit` — and on its Cloudflare Pages preview, plus a temporary
GitHub Pages range created from that commit. This overrides `docs/agents/workflow.md`'s "the
preview deployment that Cloudflare Pages builds for the ticket branch" and the stage 8 gate in
AGENTS.md's pipeline table for that epic only. The throwaway branch is not a ticket branch; pushing
it, creating the temporary range and deleting both afterwards each need the user's approval. Hard
rule 4 is not overridden. This entry stays open for the same reason as above.

**A fifth override, on 2026-12-28 (epic 0011 close-out; spec 0011-choosing-the-primary-locale, "Overridden contracts").**
The preview shows upstream's own site, where nothing of 0011 can be seen, so its stage 8 used local clones and packed
packages. T-0087's V1 meets the first condition of "Revisit when": it made an `en` range with the packed create-wxl, built it, served it with `pnpm docs:preview` and drove it in a real browser,
one challenge page with its Browser panel open (`.proj.specs/0011-choosing-the-primary-locale/review/stage8-T-0087.md`,
rows V1(a) to V1(e) and X2). It shows nothing about a host: not Cloudflare's `_redirects`, not GitHub Pages.
A draft ADR that would close this entry and OQ-022 is in
`.proj.specs/0011-choosing-the-primary-locale/adr-drafts/stage-8-harness-by-surface.md`. The status stays open until the
user decides on it.

**Resolved on 2026-12-28 (epic 0011 close-out).** The user accepted
[ADR-0010](../docs/adr/0010-stage-8-harness-by-surface.md) (question 4 of the retrospective of epic 0011, relayed by the master
session). A configured range is verified as a local build driven in a real browser. Reading static files alone, as 0004
did, is no longer enough for what a page shows. A spec names its harness from the ADR's table instead of overriding the
workflow. What depends on the host still needs a real instance of that host. The draft the updates above link to became the ADR.

---

## OQ-018 — Can GitHub Pages ranges under one owner be isolated from each other?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** A GitHub Pages project site is served at `<owner>.github.io/<repo>/`, and every project
site under the same owner shares that owner's one `<owner>.github.io` origin. A learner's browser
therefore gives every GitHub Pages range under one owner the same storage: the same IndexedDB and
localStorage, visible to whichever range's service worker is active, and a site-wide clear run on one
range clears what another range under the same owner stored too (spec 0004-stateless-engine, trust
boundary B5; the glossary's site-wide clear, which this entry annotates).

**Evidence.** Verified by reading: the service worker is registered with no explicit `scope` option,
`navigator.serviceWorker.register(`${import.meta.env.BASE_URL}challenge-sw.js`)`
(`.vitepress/theme/index.ts:253`), so its scope defaults to the directory of that script URL —
`BASE_URL` itself. For a GitHub Pages project site, `BASE_URL` is `/<repo>/`, so the service worker's
own scope is already limited to that project's sub-path; for a GitHub Pages user site
(`<owner>.github.io`, base `/`), its scope is `/`, which spans every other GitHub Pages project site
under the same owner too (spec 0004-stateless-engine, trust boundary B5). That scope does not close
the storage-sharing risk this entry is about: IndexedDB and localStorage are already shared per
browser origin (scheme + host), independent of any service worker's scope. `security-T-0010.md`
records the same origin-sharing fact and that the service worker does not check a
`REGISTER_CHALLENGE` message's sender, and that this ticket made the project-site base automatic, so
the number of working, same-origin GitHub Pages ranges under one owner may grow, not shrink, compared
with the hand-edited `--base` this engine replaces.

**Blocks.** Any claim that a GitHub Pages range's storage, or a site-wide clear run on it, is isolated
from another range under the same owner. Options: a scoped service worker registration path per
range — already the case for a GitHub Pages project site, whose scope is already `BASE_URL`
(e.g. `/<repo>/`), but it does not stop storage sharing, since IndexedDB and localStorage are shared
per origin regardless of service worker scope; a storage key prefix per range (does not stop a
site-wide clear from reading or removing another range's keys); documenting the sharing and leaving
isolation to Cloudflare Pages or a custom domain, each of which gets its own origin.

**Not blocked.** A single range on its own origin (a Cloudflare Pages range, a custom domain, or the
only GitHub Pages range under an owner).

**Revisit when.** A teacher reports storage from one GitHub Pages range appearing in another under
the same owner, or isolating them is designed.

**Update on 2026-11-06 (epic 0008).** Ranges under one owner still share the stored language
preference, `wxl-locale`: a choice made on one range decides the cold-load redirect on another
(spec 0008, trust boundary B3). Since epic 0008 a preference naming a translation the other range
lacks no longer ends on a 404: the learner stays on the page that exists, with the line saying it
has no version in that language. Nothing here isolates the ranges.

**Update on 2026-12-11 (epic 0010).** Ranges under one GitHub Pages owner still share the stored
preference `wxl-locale` (R8, D36; spec 0010, trust boundary TB7). `fork:init --rebrand` renames the
key from `wxl-locale` to `<name>-locale` (`scripts/fork-init.ts:842`), so only ranges with the same
key share it. One clause is new, from T-0077's stage 7 (candidate C1-02,
`.proj.specs/0010-primary-locale-layout/review/security-T-0077.md:176`): each range now sets its own
primary locale, so a preference stored on one range can send a learner to the other range's
translation tree. The stored value is an absolute locale code, so it means the same on both ranges.
This entry stays open; nothing here isolates the ranges.

---

## OQ-019 — Do the release workflow's generated release notes satisfy the project's release-note rule?

**Deferred on:** 2026-10-14
**Status:** open

**Reason.** `release.yml` creates a GitHub release with `generate_release_notes` set, which asks
GitHub to compose notes from merged pull requests and contributors. AGENTS.md's Git rule requires
every release note to come from the `tw-emoji-release-note` skill instead, generated and sanitised
before `gh release create` runs. The two mechanisms were never reconciled; epic 0004-stateless-engine
leaves the workflow as it found it (spec 0004, Out of Scope: "handled at the 2026-10-16 release").

**Evidence.** Verified by reading: `.github/workflows/release.yml:83` sets
`generate_release_notes: true` on the release-creation step; `AGENTS.md:78` (hard rule 5, "Skills
own their output") requires every release note to come from the `tw-emoji-release-note` skill
instead, and `docs/agents/language.md:15` requires that note to be in Traditional Chinese.

**Blocks.** Trusting the workflow's own release page as the authoritative release note. Options: turn
off `generate_release_notes` and rely solely on the skill's note; keep both, with the skill's note as
the release body and the generated list kept only as a supplementary, clearly labelled section.

**Not blocked.** Every release already following the skill-driven process by hand.

**Revisit when.** The 2026-10-16 release is cut, which this entry says is when this gets decided.

---

## OQ-020 — When do the settings half of the setup record and the setup page land?

**Deferred on:** 2026-10-16
**Status:** open

**Reason.** Epic 0005 (create-wxl) writes `range.json`'s `upstream` half only (R2): the repository,
version and commit a range was created from. The settings a teacher answered at setup time
(author, repository, host, origin, site name) are not recorded there yet, so a later upgrade has
no stored record of them to reapply. 0004's own Out of Scope section numbered this differently;
this entry supersedes that numbering. The upgrade itself is epic 0006, which `range.json`'s
upstream half makes possible; the settings half of the setup record is epic 0007; the setup page
(a browser UI replacing or complementing create-wxl's terminal questions) is epic 0008.

**Evidence.** Verified by reading: `.proj.specs/0005-create-wxl/traceability.md:22` (decision R2,
"`range.json` holds only `upstream` (repository, version, commit); create-wxl writes it; fork:init
never does") and `:212` (P4's `range.json` schema, which has no settings fields); GLOSSARY.md's
setup record entry ("老師的設定值還沒有記進去").

**Blocks.** Any claim that `pnpm range:upgrade` (or an equivalent) can reapply a teacher's settings
automatically, or that a setup page exists. Options: epic 0007 extends `range.json`'s schema with
the settings half once the upgrade (0006) itself has landed; epic 0008 designs the setup page
against whichever schema 0007 settles on.

**Not blocked.** The upstream half of `range.json` (0005) and any upgrade logic that only needs the
upstream half (0006).

**Revisit when.** Epic 0006 lands and the settings half (0007) or the setup page (0008) is
scheduled.

**Renumbered on 2026-10-20.** The 2026-10-18 stage 1 interview
(`.proj.research/2026-10-18-dev-image-gh-pages-grill.md`, Q1) deferred both epics. Three epics
come first, in order: 0007 is the GitHub Pages range fixes (`.proj.specs/0007-gh-pages-range-fixes/`),
followed by starting without Rust, then the container development environment. Those two take the
next numbers when their specs are written. The settings half and the setup page no longer hold 0007
and 0008: each takes the next free number when it is scheduled. Where this entry says 0007 or 0008
above, read "the settings-half epic" and "the setup-page epic".

**Update on 2026-11-06 (primary-locale stage 1).** One setting goes ahead of the settings half: the
primary locale, as a top-level `"primaryLocale"` key in `range.json` (absent means `zh-TW`). The
primary-locale layout epic reads it at build time, and the upgrade writes `"primaryLocale": "en"`
when it moves a range off the old layout; 0006 already keeps every key other than `upstream`
(`.proj.specs/0006-range-upgrade/traceability.md` "`range.json` after the plan", U24). The epic after it lets fork:init write a
`range.json` holding only that key, which revises 0005's R2 ("fork:init never does") and makes
`upstream` optional. Every other setting stays with this entry. Decisions R4, R11 and R13 of
`.proj.research/2026-11-02-primary-locale-grill.md` (local, not committed).

**Update on 2026-12-11 (epic 0010).** The setup record now holds `primaryLocale`. The build reads
the top-level key and treats an absent key as `zh-TW`. The upgrade's move writes
`"primaryLocale": "en"` only under D105's three conditions and never overwrites a recorded value
(README.en.md:228). 0005's R2 ("`range.json` holds only `upstream`") is amended by the "Overridden
contracts" row for 0005 in spec 0010's traceability (`.proj.specs/0010-primary-locale-layout/traceability.md:40`):
the file may also hold `primaryLocale`. `fork:init` still never writes it in this epic; that is the
tools epic's. Every other setting stays with this entry, and the status stays open.

**Update on 2026-12-27 (epic 0011).** `fork:init` and create-wxl now write `primaryLocale`. create-wxl
(from the release after 4.0.0) records it in every range it creates; `pnpm fork:init --primary-locale`
creates a `range.json` that holds only that key, or changes that key alone in an existing one. 0005's R2 ("fork:init never does") is amended
by the "Overridden contracts" row for 0005 in
`.proj.specs/0011-choosing-the-primary-locale/traceability.md`: `upstream` is optional, and fork:init
writes the file only when it is given the flag. Every other setting stays with this entry, and the
status stays open.

**Update on 2026-12-28 (epic 0011 close-out).** What the missing settings cost is now recorded: changing the primary
locale with `fork:init` needs every original argument again, because no file holds them
(`.proj.tickets/0011-choosing-the-primary-locale/T-0088-fork-init-sets-the-primary-locale.md:441`), and leaving out `--host` can install the GitHub Pages workflow
again (`.claude/skills/wxl-fork-init/SKILL.md:105`). An agent that runs the skill has to gather them from the tree or
from the user. Neither the settings half nor the setup page is scheduled, so the status stays open.

**Update on 2026-12-31 (epic 0012 close-out).** Two more costs of what is not recorded. `fork:init` cannot tell that a range was renamed with
`--rebrand` earlier, so it carries out `--primary-locale` there, which the README rules out (run again on `ab336fd`:
`.proj.specs/0012-links-names-and-consent/review/measure-close-out.md`, M1). And in B mode nothing knows the host, so nothing says that
the address of a GitHub Pages project site ends in `/<repo>`; an agent got it wrong in 7 of 10 runs. They are C-02 and C-01 in that epic's
`candidate-tickets.md`. Recording that a range was renamed would settle the first. Neither the settings half nor the setup page is
scheduled, so the status stays open.

---

## OQ-021 — Do `npm create wxl -- <flags>` and `pnpm range:upgrade` work through the registry on the npm and pnpm versions teachers use?

**Deferred on:** 2026-10-16
**Status:** open

**Reason.** create-wxl's own test suite (0005-S1–S3) calls `run()`, `prepareDist` and `checkPublish`
directly (and, for the `bin`, as a subprocess run from a locally-built package directory); stage 8's
terminal runs (0005-S4) run `npx --yes <tarball>` against a tarball `npm pack` built locally. Neither
level ever runs `npm create wxl` or `pnpm create wxl` through the real npm/pnpm registry resolution,
and neither exercises every npm/pnpm version combination a teacher might have installed, nor
`pnpm range:upgrade` (which does not exist until epic 0006). Decision D4 reserves the package name
with a placeholder `create-wxl@0.0.0`, but the registry's own behaviour under real-world npm/pnpm
versions is unverified until the user actually publishes and a teacher runs the command for real.

**Evidence.** Verified by reading: `.proj.specs/0005-create-wxl/traceability.md`, decision D4
and check X9 (X9: `checkPublish` checks only the package name's maintainers, not that the registry
serves the tarball correctly to every client); the ticket's Notes record that publishing to npm is
left to the user, outside this ticket's scope. Note (2026-11-12): X9 changed in spec 0009 (its D1); it now checks
that it runs in upstream's `publish-npm.yml` for the tagged version, not the package's maintainers.
Publishing goes through CI staging and the user's approval (`docs/agents/release.md`); this
question's own subject, the clients' resolution through the registry, is unchanged.

**Blocks.** Any claim that `npm create wxl` or `pnpm range:upgrade` is known to work on a teacher's
own machine before the user has published the package and tried it there.

**Not blocked.** create-wxl's own unit and stage-8 tests, which exercise the packed tarball
locally.

**Revisit when.** The user publishes `create-wxl` to npm and a teacher (or the user) runs
`npm create wxl` / `pnpm create wxl` against the published package on their own machine.

---

## OQ-022 — Is a terminal run of the packed package adequate stage 8 for create-wxl?

**Deferred on:** 2026-10-16
**Status:** resolved

**Reason.** Stage 8 (workflow.md) normally verifies behaviour on the ticket's preview deployment,
in a browser (hard rule 4). create-wxl has no browser surface of its own: it is a terminal command
that creates a range, which is itself a static site verified the usual, browser-based way once it
exists. Epic 0005 and epic 0006 (the upgrade) both verify create-wxl's own CLI behaviour through a
terminal run of the packed package (`npm pack` then `npx <tarball>`), and verify the resulting
range's site results by reading the built files (`.vitepress/dist/`) rather than opening a browser
— a non-browser harness, overriding workflow.md's stage 8 and hard rule 4 for these two epics only
(traceability.md "Overridden contracts").

**Evidence.** Verified by reading: `.proj.specs/0005-create-wxl/traceability.md:372-379`
("Overridden contracts": "create-wxl's behaviour runs in a terminal and is verified there
(0005-S4); the built range's title and origin are read from built files (OQ-022)") and `:381-394`
("Stage 8 inputs": 0005-S4's six runs, 0 and I–IV, all terminal commands and file reads).

**Blocks.** Any claim that create-wxl's own CLI behaviour has been verified in a browser, or that a
terminal-and-file-reads harness is adequate for the ranges create-wxl's downstream epics eventually
expose through a browser UI (e.g. the setup-page epic's page).

**Not blocked.** The ranges create-wxl produces, which are still verified in the browser once built
and deployed, the same as any other range.

**Revisit when.** Epic 0006 (the upgrade) or the setup-page epic adds a browser-facing
surface of create-wxl's own, at which point that surface needs the usual browser-based stage 8.

**Update on 2026-12-28 (epic 0011 close-out).** Epic 0011 verified create-wxl the same way (T-0084, T-0085, T-0087 and
T-0088's V4: the packed tarball in a macOS terminal) and, for T-0087, also opened the range it made in a real browser.
A draft ADR would settle this question together with OQ-017:
`.proj.specs/0011-choosing-the-primary-locale/adr-drafts/stage-8-harness-by-surface.md`. The status stays open until the
user decides on it.

**Resolved on 2026-12-28 (epic 0011 close-out).** The user accepted
[ADR-0010](../docs/adr/0010-stage-8-harness-by-surface.md) (question 4 of the retrospective of epic 0011, relayed by the master
session). A terminal run of the packed package is adequate stage 8 for create-wxl's own behaviour; the range it makes is
verified in a real browser. A browser surface of create-wxl's own, such as a setup page, would still need a browser. The draft
the update above links to became the ADR.

---

## OQ-023 — Should the language redirect send a learner to a Traditional Chinese page that does not exist?

**Deferred on:** 2026-10-21
**Status:** resolved

**Reason.** Found in stage 3 of epic 0007 (round 1, finding C-1). The user decided on 2026-10-21
(D6 in `.proj.specs/0007-gh-pages-range-fixes/traceability.md`) to record it here rather than fix it
in 0007: it is a defect of the language redirect, independent of the deployment host, and short
links reach it today too.

**Evidence.** Verified by reading:
- `.vitepress/theme/i18n/index.ts`: `DEFAULT_VISITING_LOCALE` is `zh-TW`, and
  `redirectTargetForStoredLocale` sends a learner whose stored preference is missing or `zh-TW` from
  an unprefixed path to its `/zh-TW/` counterpart, without checking that the page exists.
- `.vitepress/theme/index.ts` runs that redirect on the client.
- `pnpm create:challenge` scaffolds only `platform/challenge/<slug>/`, with no Traditional Chinese
  brief (`scripts/create-challenge.ts`).

Inferred, not reproduced: a learner with no stored preference who opens an English page URL, or a
short link that redirects to one, lands on the site's 404 page for such a challenge.

**Blocks.** Any claim that an English page URL or short link always opens its challenge for a
first-time visitor. Options: redirect only when the target page exists; never redirect challenge
pages; scaffold a Traditional Chinese brief with every new challenge.

**Not blocked.** Epic 0007, which states the limit (B4, Further Notes) and verifies English URLs in a
browser profile whose stored language is English (V04).

**Revisit when.** A teacher reports a learner reaching a 404 from a copied English link, or an epic
changes the language redirect or the challenge scaffold.

**Reproduced on 2026-10-24 (epic 0007's stage 8, T-0039); the user calls it the most serious problem
now.** On the temporary GitHub Pages range `CXPhoenix/wxl-e2e-0007` (created with create-wxl from
`f12aba2`), the challenge `v05-php-check` was added with `pnpm create:challenge --backend php`, which
writes only `platform/challenge/v05-php-check/`:
- `/zh-TW/challenges` lists 4 challenges and leaves it out; `/challenges` lists 5.
- With `localStorage['wxl-locale'] = 'zh-TW'`, opening the copied English URL
  `https://cxphoenix.github.io/wxl-e2e-0007/challenge/v05-php-check/` redirects to
  `/zh-TW/challenge/v05-php-check/`, whose title is `404 | WXL e2e 0007`
  (`curl` gives 404 for the Traditional Chinese path and 200 for the English one).
- A visitor with no stored preference takes the same path, since `DEFAULT_VISITING_LOCALE` is
  `zh-TW`; this part is read from the code, not reproduced in a fresh profile.

So a teacher who authors only the English challenge, as the scaffold and wxl-create do, publishes a
challenge that a learner on the default language neither finds in the list nor opens from a copied
link. Related: OQ-024 (making zh-TW the root locale, and the cost of authoring both languages).

**Decided on 2026-10-24:** the user makes this an epic of its own, first in line, ahead of the GHCR
authoring-environment epic; stage 1 (`/grill-with-docs`, user-invoked) chooses among the options
above (redirect only to a page that exists, list English-only challenges in the Traditional Chinese
list, scaffold a Traditional Chinese brief, or OQ-024's root-locale move).

**Fixed by epic 0008 (T-0053–T-0057).** The cold-load redirect and the locale switcher
go only to a translation that is published; otherwise the learner stays on the page that exists and
sees one line saying it has no version in the requested language. A not-found path whose counterpart
exists is replaced by it (`/zh-TW/challenge/<english-only>/` opens the English page). Every locale's
challenge list and home page show every challenge, an untranslated one with its own title and the mark
`只有英文` in the Traditional Chinese list (`Traditional Chinese only` in the English one). Short links carry their locale code (`/en/c/NNN`, `/zh-TW/c/NNN`), and every numbered
challenge with an English brief has both, the Traditional Chinese one opening the English page while
no translation exists. The scaffold
still writes only the English brief: a translation is optional (stage 1 of 0008; ADR-0008).

**Resolved on 2026-11-06 (0008's close-out).** Epic 0008 landed as `d05976e`, `e5a1c36`, `95c05bc`,
`293678f` and `ef13b2b` (#50, #52, #54, #56, #58). Verified in T-0057's stage 8 with the
English-only fixture challenge #999 (`stage8-english-only`) on `1532eea`, which is T-0057's `aae3d01`
plus the fixture commit (`git diff aae3d01 74a5e5e` touches only the ticket's record, and `74a5e5e`
is the head that merged as `ef13b2b`). Surfaces: the Cloudflare preview of `stage8/T-0057` in
headless Chromium (Playwright) and, for V1a, V1i and V1l, the host's built-in browser; the temporary
GitHub Pages range `CXPhoenix/wxl-e2e-0008-t0057`, created with create-wxl 3.0.0 from `1532eea`, in
the built-in browser and with `curl` (V2):
- With no stored preference, the English page URL stays on the English page and shows the line in
  Traditional Chinese (V1a, V2). Before 0008 it redirected to a 404 with the stored value `zh-TW`
  (reproduced on 2026-10-24, above); with none, by reading the code.
- `/zh-TW/challenge/stage8-english-only/` (404 on both hosts) lands on the English page with the line:
  opened directly on GitHub Pages under the base `/wxl-e2e-0008-t0057/` (V2), and reached through the
  `/zh-TW/c/<slug>` and `/zh/c/<slug>` redirects on the preview (V1c).
- `/zh-TW/challenges` and `/zh-TW/` list #999 with `只有英文`, already in the served HTML; the home
  page counts it (V1g, V2).
- `/c/999`, `/en/c/999`, `/zh/c/999` and `/zh-TW/c/999` all open the English page (V1d).
Record: T-0057's stage 8 section. The scaffold still writes only the English brief, as decided.

---

## OQ-024 — Should Traditional Chinese become the root locale, with English moved under `/en/`, and what does that cost?

**Deferred on:** 2026-10-24
**Status:** resolved

**Resolved on 2026-12-11 by epic 0010.** The update of that day, below, lists the tickets and the acceptance criteria. Until 2026-12-31 the
status read "closed (2026-12-11, epic 0010)", a word this file does not define.

**Reason.** Raised by the user on 2026-10-24 ("把 zh-TW 變成預設（搬移，en 版搬遷到 `/en/`）要計算成本"):
teachers author mainly in Traditional Chinese and may forget the bilingual version. Two things have to
be measured before a decision: the cost of the move itself, and how much a bilingual challenge raises
an agent's token cost when authoring. Neither has been measured.

**Evidence.** Read on 2026-10-24 (historical: these paths describe the layout before epic 0010).
Verified by reading:
- English is the root locale today: pages live under `platform/` (`challenge/`, `challenges.md`,
  `guide/`, `reference/`), and the Traditional Chinese translations under `platform/zh-TW/`
  (AGENTS.md, "Repository layout"; it called them a mirror until epic 0008).
- The site already sends a first-time visitor to `zh-TW`: `DEFAULT_VISITING_LOCALE` is `'zh-TW'`
  (`.vitepress/theme/i18n/index.ts:25`).
- The hook, the generator and the tests key on both trees and on the English tree as the backing
  one: the orphan-brief refusal (D12, T-0033) and `redirects.test.ts` ("backs every translated slug
  with a root-locale challenge"); short links, since epic 0008 `/c/`, `/en/c/`, `/zh/c/` and
  `/zh-TW/c/` per challenge (`platform/public/_redirects`).
- `pnpm create:challenge` scaffolds only `platform/challenge/<slug>/` (OQ-023, closed).

Inferred, not measured: the move touches the VitePress locale config, every path in the hook,
generator, guard and tests, the short-link rules, the create-wxl and fork:init templates, the
challenge pipeline's skills, and every existing range's URLs (handouts with printed links).

**Blocks.** Any epic that changes the locale layout or which locale is primary. Options: move zh-TW to
the root; keep the layout and make the English brief optional; keep both mandatory and have the
authoring tools produce both. (Epic 0008 settled that a translation is optional; see the update below.)

**Not blocked.** OQ-023 (the language redirect to a missing zh-TW page), fixed by epic 0008 under
the current layout. The teacher authoring-environment epic can start; its stage 1 should know this is
open.

**Update on 2026-11-06 (epic 0008).** A translation is optional: a page without one is complete, and
the site shows the version it has (0008's stage 1 note; ADR-0008, which also decides that the build
picks the primary locale). Moving the root locale — making Traditional Chinese the primary locale — is the
primary-locale epic's, not 0008's; nothing in 0008 decides it.

**Update on 2026-11-06 (primary-locale stage 1).** The question is decided; the change has not been
built. Every locale gets its own folder (`platform/en/`, `platform/zh-TW/`); `range.json`'s
`primaryLocale` picks the root at build time; upstream's primary locale is `zh-TW` (Q1, Q8, Q12).
Every page upstream ships exists in every locale create-wxl offers, so upstream adds the Traditional
Chinese reference page (Q16). The token cost no longer blocks: `pnpm create:challenge` writes only the
primary-locale brief, and a translation is made on request by a separate command (Q17). The work
follows epic 0006 and is split in two: the layout epic (folders, build, upgrade move) and then the
tools epic (create-wxl's question, fork:init's flag, the translation command). Close this entry when
the layout epic lands. Decisions are in `.proj.research/2026-11-02-primary-locale-grill.md` (local,
not committed), section "2026-11-06 重新確認".

**Update on 2026-12-11 (epic 0010).** The layout epic landed it: T-0076 (#93, `040a5ec`), T-0077
(#95, `18fd7a1`), T-0079 (#97, `cf00fbd`), T-0078 (#99, `7a4d6da`), T-0080 (#101, `d6656e2`) and
T-0081 (#105, `00dd867`). Each locale has its own folder, `range.json`'s `primaryLocale` picks the
root at build time, and upstream's primary locale is `zh-TW`. The acceptance criteria are in
`.proj.specs/0010-primary-locale-layout/spec.en.md`: AC-1 (the primary locale is read from
`range.json`), AC-4 (`rewrittenPath` removes a leading primary-folder segment, so the root serves the
primary locale), AC-9 (`Layout.vue` is gone and upstream serves Traditional Chinese at the root) and AC-24 (the Traditional Chinese export-format
reference page). The `DEFAULT_VISITING_LOCALE` constant that the Evidence paragraph names no longer
exists (D25). The tools epic (create-wxl's question, fork:init's flag, the translation command) is
still to come and is not this entry's.

**Revisit when.** None: resolved by epic 0010.

---

## OQ-025 — What manual does a teacher need to stand up a range unaided?

**Deferred on:** 2026-10-24
**Status:** open

**Reason.** Raised by the user on 2026-10-24 ("需要做更好的手冊，輔助老師們建置起這個平台"). At the last
teacher workshop, teachers got stuck mainly on setting up the environment. What the manual covers
depends on the authoring-environment epic (a GHCR image started with docker compose, GitHub Pages as
the teacher's host), which has not been through stage 1.

**Evidence.** Verified by reading: the README's "部署" section is the main setup document today, and
it mixes the teacher's path (`npm create wxl`, GitHub Pages settings) with the maintainer's (the
Cloudflare Pages build command that installs Rust and `wasm-pack`, `fork:init`'s option table).
Epic 0007's T-0039 rewrites the `_redirects` and copy-button sentences across the documents but not
the setup path. The 2026-10-18 stage 1 interview deferred the Quick start rewrite to the "start without
Rust" epic (`.proj.research/2026-10-18-dev-image-gh-pages-grill.md`, Q1, Q30).

**Blocks.** A teacher-facing setup manual. Options: a separate teacher manual (site pages under
`guide/`, or a standalone document) alongside the README; rewrite the README's quick start; a
Cloudflare Pages article for teachers who choose it (the user's answer 2 of 2026-10-24).

**Not blocked.** T-0039's document sentences, and the authoring-environment epic's design.

**Revisit when.** The authoring-environment epic settles what a teacher installs and runs, or before
the next teacher workshop.

## OQ-026 — Should the upgrade write a `range.json` that the teacher's range ignores?

**Deferred on:** 2026-11-09
**Status:** resolved

**Reason.** Raised by T-0027's stage 7 security review (candidate 19,
`.proj.specs/0006-range-upgrade/review/security-T-0027.md`); the user chose to defer it on 2026-11-09.
Pre-check P-1 takes `range.json` out of the merge before P-5's ignore check, and step 9 always
writes it (traceability.md "Pre-checks" P-1, "Step order" row 9; spec AC-9 "a missing file is
created"). If a teacher's rules ignore an untracked `range.json`, the restore commands
(`git clean -fd` then `git checkout -- .`) neither restore nor remove it, against AC-11 and B4; the
next upgrade then takes the target as its base and skips upstream's changes in between.

**Evidence.** Verified by reading `create-wxl/src/merge-plan.mjs` (P-1) and
`create-wxl/src/merge-apply.mjs` (`writeRangeJson`) at T-0027's branch; not reproduced on a terminal.
It needs a teacher's own ignore rule over `range.json`, then the restore commands.

**Blocks.** Nothing in epic 0006. Options: stop in step 5, before any download, when `range.json`
is untracked and ignored (a new code); or keep writing it and say in R5 that an ignored
`range.json` is not restored.

**Not blocked.** T-0027 and the epic's close-out.

**Revisit when.** A teacher reports it, or the next epic that changes the upgrade's steps.

**Decided on 2026-11-10 (epic 0006 revision 3, decision D15); closes when T-0061 lands.** The user chose the first
option in T-0061's stage 1 interview: step 5 refuses, before any download and with or without
`--from`, a `range.json` that is not tracked and that the range's rules ignore (UP-E13; matrix row
U67). Reproduced on a terminal during that stage (`.proj.research/2026-11-09-t0061-stage1-facts.md`,
scenarios S8a and S8b): no order of the restore commands restores or removes such a file. At T-0061's
close-out, set the status to resolved and record the verifying evidence here.

**Resolved on 2026-11-11 (epic 0006 revision 3 close-out).** T-0061 landed as PR #70 (`27ff2fd`) and
the rest of revision 3 as T-0062 to T-0066 (last: PR #78, `93ba74b`). Step 5's check is
`create-wxl/src/upgrade.mjs` (UP-E13, before any download); `create-wxl/test/upgrade-ignored-record.test.mjs`
covers matrix row U67: refused before any download when `range.json` is present, when it is absent
under `--from`, and when only `.git/info/exclude` ignores it; a tracked `range.json` proceeds. It
passes in CI on macOS, Windows and Ubuntu (PR #78's run among them). The restore-order finding behind this question is recorded in
spec 0006 B4 (D14, D23).

---

## OQ-027 — What does npm's Staged Packages tab show before approval?

**Deferred on:** 2026-11-12
**Status:** open

**Reason.** Spec 0009's RP5 has the upstream maintainer compare a staged version with its
`publish-npm.yml` run before approving it: repository, workflow, ref, commit and shasum. npm's
documentation (read 2026-11-11; `.proj.research/2026-11-11-npm-trusted-publishing.md`) does not say
which of these the package's Staged Packages tab, or `npm stage view <id>`, shows before approval.
RP5 (c) therefore asks for at least one field compared, and lets the user decide when none can be.

**Evidence.** Spec 0009 `traceability.md`, RP5 and DS3; spec 0009 Further Notes, "Not in npm's
documentation, so not relied on". Verified: npm's documentation, read on 2026-11-11, does not say
what the tab shows. Unknown until T-0073: the fields themselves. Since spec 0009's revision 3.1
(D13), RP5 (b) compares the run's commit on GitHub, so the tab's fields no longer decide whether
the commit was compared.

**Blocks.** A fixed list of fields RP5 (c) must compare. Options: name the fields the tab shows;
keep "at least one field"; or rely on `npm stage view <id>` alone.

**Not blocked.** The first CI release (T-0073), which records whatever the tab shows.

**Revisit when.** T-0073's RP5: fill in the fields the user saw, then decide whether RP5 names
them.

**2026-11-13, T-0073 (create-wxl 3.1.1).** The user approved the one staged entry, for 3.1.1, and
reported that the tab's fields matched the run (「RP5 那邊都正確」), but did not list which fields
the tab showed. The question stays open. **Revisit when** the next release's RP5: the user lists
the fields the tab shows, and RP5 is then decided.

**2026-12-10, T-0074 (spec 0009 revision 3.2, D16).** RP5 (c) no longer asks for "at least one field".
Since D16, the staged entry's ref (`refs/tags/v<V>`) and its commit (all 40 digits) are both
must-compare fields. A page that shows no ref, or no commit in all 40 digits, is rejected by F3
and the next patch waits for RP5 (c)'s revision. What the tab shows is still unknown: the question
stays open, and the next release's RP5 still fills in the fields the user saw.

**2026-12-11, T-0083 (create-wxl 4.0.0).** The user approved 4.0.0 and reported, whole: 「有比對，都正確，沒有在
終端機登入 npm」. The report lists no field and quotes no value, so what the tab shows is still unknown and
AC-9's S8-10 does not hold on its letter for this release (T-0083's release record). The agent asked for the
values only after the approval. **Revisit when** the next release's RP5: the agent asks for the run's commit,
the entry's ref and commit and the other fields before the user approves, and the user sends them first.

---

## OQ-028 — Is the user's report of the npm and GitHub settings pages adequate stage 8 evidence?

**Deferred on:** 2026-11-12
**Status:** open

**Reason.** Spec 0009's release ticket (T-0073) proves its stage 8 (AC-7) partly from pages only the
upstream maintainer can open: the npm Staged Packages tab, the trusted publisher's settings, the
package's publishing access, and GitHub's environment and tag ruleset pages. The agent's browser
cannot sign in to the user's npm account, and a sign-in is the user's (spec 0009 O3 (c)). So the
evidence for those items is the user's report, quoted in the ticket (S8-04), together with what the
agent can read itself: the workflow runs, `npm view`, the provenance statement and a fresh
`npm create wxl`.

**Evidence.** Spec 0009 `traceability.md`, O3, S8-02, S8-04 and DS3. OQ-022 asks the same question
about create-wxl's terminal runs; this one is about account settings.

**Blocks.** Treating a release ticket's settings evidence as independently verified. Options: the
user's quoted report (today); GitHub's API for the environment and the rulesets, which the agent's
`gh` can read; screenshots the user attaches. Verified: the agent cannot sign in to the user's npm
account (spec 0009 O3 (c)); inferred: GitHub's API covers MN2 and MN7 but not the npm pages.

**Not blocked.** T-0073, whose AC-7 is defined on the user's report.

**Revisit when.** A harness can read those settings without the user's credentials (for example
GitHub's API for the environment and the ruleset), or after T-0073 shows what the report misses.

---

## OQ-029 — What should the declaration reader report when challenge.yaml exists but cannot be read (EACCES, EISDIR)?

**Deferred on:** 2026-11-17
**Status:** open

**Reason.** `readChallengeDeclaration` (`.vitepress/challenge/declaration.ts`) maps any failure of
`readFileSync` to the reason `'absent'`, ENOENT included. A `challenge.yaml` that exists but cannot be
read (permission denied, or a directory in its place) is therefore reported as missing: the page
build and the list loader give PL-E13 (no declaration), `challenge:keygen` prints `[skip]`. The
behaviour is left as it is in the layout-switch ticket; what to report instead is a decision about the
reason set (Y2-Y6) and the error table.

**Evidence.** `.vitepress/challenge/declaration.ts`, the `catch` around `readFileSync` in
`readChallengeDeclaration` (verified by reading the code; the EACCES and EISDIR cases were not run).

**Blocks.** Nothing in the layout switch. Options: a fifth reason (for example `unreadable`) with its
own PL line; or keep `'absent'` and document that it covers every read failure.

**Not blocked.** The layout-switch ticket, whose declaration comment now says `'absent'` covers any
read failure.

**Revisit when.** A ticket next changes the declaration reader's reasons or the PL-E13 / PL-E14 texts.

---

## OQ-030 — Should the run-time locale be detected from a path with the site base removed?

**Deferred on:** 2026-11-17
**Status:** open

**Reason.** T-0077's stage 6 (finding SPEC-A-30) read that `.vitepress/theme/index.ts` passes
`route.path`, and `.vitepress/theme/i18n/index.ts` passes `window.location.pathname`, to
`detectLocaleFromPath`. Both include the site base in the browser, and the function compares only a
leading `/<T>/`. Under a base such as `/repo/` every translation page is therefore detected as the
primary locale, so components using the run-time `t` show the other language's interface strings.
The defect has been present since epic 0008 (then on `/repo/zh-TW/` pages); the layout switch moved
it to `/repo/en/` pages under the upstream default. It has to be observed in a browser before it is
fixed, and it is not T-0077's to fix: row A29 writes `detectLocaleFromPath(location.pathname, P)`,
and A7's base scope names only A1–A5 and A14–A17.

**Evidence.** At `654a370`: `.vitepress/theme/index.ts:50-55` (the route watcher),
`.vitepress/theme/i18n/index.ts:64-69` (`detectLocaleFromPath`) and `:154-157`
(`detectInitialLocale`). Verified by reading the code; the same two calls exist at `040a5ec`.
Not yet observed in a browser. Inferred: GitHub Pages ranges (base `/<repo>/`) are affected, Cloudflare
Pages ranges (base `/`) are not.

**Blocks.** A correct interface language on translation pages of a range served under a base.
Options: strip the base before the two calls; or have `detectLocaleFromPath` take the base. Either
changes A29's text, so it needs a spec row.

**Not blocked.** T-0077: the rows it claims are met as written, and the page's static content and
`lang` come from the build, not from this detection.

**Revisit when.** Stage 8 of T-0077 runs on the GitHub Pages range (F-3, base `/<repo>/`), which can
observe it; then a ticket of its own, test-first.

**Update on 2026-12-11 (epic 0010 close-out).** The condition has fired: the defect was observed in a
browser on the GitHub Pages fixture F-3 (base `/<repo>/`) in three stage 8 runs. The sentence "Not yet
observed in a browser" above stays as dated history.

- T-0077 (`.proj.specs/0010-primary-locale-layout/review/stage8-T-0077.md:104-112`). First deploy
  (`P = zh-TW`): `/en/` and `/en/challenges` serve English static HTML, then their `$t` strings and
  dates turn Traditional Chinese after hydration. Second deploy (`P = en`): the `/zh-TW/` pages turn
  English. F-1 (Cloudflare, base `/`) does not flip.
- T-0079 (`stage8-T-0079.md:115`): on F-3 with stored `en`, the challenge page mixes interface
  languages.
- T-0080 (`stage8-T-0080.md:378`): the English challenge page with stored `en` shows 送出旗標,
  下載攻擊紀錄 and 這一題的攻擊紀錄 beside English tabs.

Routing, URLs and landings were correct in all three runs. The next step is a test-first ticket
(candidate CT-01). Its fix changes A29, so it needs a spec row.

---

## OQ-031 — Should choosing a translation on a not-found page for a primary-prefixed path go to that translation before the gate opens?

**Deferred on:** 2026-11-17
**Status:** open

**Reason.** T-0077's stage 6 (finding SPEC-A-37): with `P = zh-TW`, choosing English on the
not-found page for a primary-prefixed path such as `/zh-TW/guide/python`, while the gate is still
closed, lands on the primary page `/guide/python`. The preference is stored as `en`, the landing
shows no line because `/en/guide/python` exists, and no cold-load redirect follows. The code does
what A23 ("whatever is chosen … never a line"), SW13 and SW15 state, so changing it means changing
A23 and D28. The case is reachable only for the short time the gate holds the not-found page, and
with two locales the next cold load goes to the chosen translation.

**Evidence.** At `654a370`: `.vitepress/theme/i18n/arrival.ts:113-115` (`switcherDecision` returns
`lookupNotFound`'s result for an arrival that is not a page). Spec 0010 `traceability.md`: rows A23,
SW13, SW15 and D28. Verified by reading the code and the rows; not observed in a browser.

**Blocks.** The switcher's rule on a not-found page once a range has more than one translation
locale. Options: keep A23; or go to `localizePath(<lookup result>, chosen, P)` when that page is
published.

**Not blocked.** T-0077 and epic 0010: no change, as revision 2.4 of spec 0010's traceability
records.

**Revisit when.** The epic that adds a third locale specifies the switcher for several translation
locales.

---

## OQ-032 — What should PL-E12 name as `<page>` for a `layout: home` page that is not a locale's `index.md`?

**Deferred on:** 2026-11-17
**Status:** open

**Reason.** T-0077's stage 6 (finding SPEC-B-07): `localizeHomeLinks` writes PL-E12's `<page>` as
`<pageLocale>/index.md`, while the configuration calls it for every page in a locale folder and the
function looks only at `layout === 'home'`. A page such as `en/landing.md` with `layout: home` would
have PL-E12 name the wrong file. Seam 0010-S7's signature has no source path, and D13 does not say
how a `layout: home` page that is not a locale's home is treated, so either answer is a new
decision. In T-0077 the behaviour and the signature stay; only the header comment of
`.vitepress/home-links.ts` is corrected to state what the code does.

**Evidence.** At `654a370`: `.vitepress/home-links.ts:86-87`; `.vitepress/config.mts:149-152`. Spec
0010 `traceability.md`: seam 0010-S7, D13, rows B62–B69. Verified by reading the code; upstream has
no such page, so no build shows it today.

**Blocks.** A correct file name in PL-E12 for such a page. Options: (A) apply D13 to every
`layout: home` page and pass the source path as a fifth parameter of 0010-S7; (B) apply D13 only to
`<locale>/index.md` and call the function only for those pages.

**Not blocked.** PL-E12 for each locale's home page, which is every case upstream and a range
created by create-wxl have.

**Revisit when.** A range reports a `layout: home` page outside `<locale>/index.md`, or the next
epic that changes 0010-S7.

---

## OQ-033 — Should the Traditional Chinese interface word 挑戰 be replaced, and with what?

**Deferred on:** 2026-12-11
**Status:** open

**Reason.** `GLOSSARY.md` lists 挑戰 under the 題目 entry's _Avoid_ line as an interface string still
to change. Epic 0010 kept it (L-O3, Out of Scope), and D42 moved the default list title into the
string table with its value unchanged (K-5). Choosing the replacement word is a wording decision for
the user, and no ticket has been asked to make it.

**Evidence.** Read at `2d0d7a6`:
- `GLOSSARY.md:71`: the _Avoid_ line names 挑戰 as an interface string to change, not an acceptable alias.
- `.vitepress/theme/i18n/messages/zh-TW.json:50`: `"default_title": "網站攻防挑戰"`, the value D42 moved
  (`.proj.specs/0010-primary-locale-layout/traceability.md:101`; LH3, `:1717`).
- `.vitepress/theme/i18n/messages/zh-TW.json:48`: `"count_suffix": "道挑戰"`; `:29`:
  `"step1_title": "選擇挑戰"`; the prose at `:24`, `:30` and `:32`.
- `platform/zh-TW/challenges.md:2`: `title: 挑戰`. Since T-0079 (D44) this is the list page's h1, so a
  ticket that changes the term must change that file's `title` as well as `challenge_list.default_title`
  (STD-7, `review/code-review-T-0079-disposition.md:45`).
- Spec 0010 Out of Scope: `.proj.specs/0010-primary-locale-layout/spec.en.md:907-909`; L-O3 at
  `traceability.md:2873`.

CT-02 (c) asks whether the interface word 旗標 (`zh-TW.json:10`, `"submit": "送出旗標"`) joins this
entry. It is not added unless the user says so.

**Blocks.** Consistent wording between `GLOSSARY.md` and the interface. Options: choose a replacement
word and change the string table, the list page's `title` and the guide's opening sentence in one
ticket; or change the glossary to accept 挑戰 in the interface.

**Not blocked.** Every list and page works as it is.

**Revisit when.** A ticket next edits the zh-TW interface strings or the list page's frontmatter (the
tools epic 0011 is the next candidate).

---

## OQ-034 — Should a tool check that a challenge's flag value is absent from `challenge.yaml` and its briefs?

**Deferred on:** 2026-12-11
**Status:** open

**Reason.** N20 deferred upstream's flag-exposure check as new scope (Y102 removed;
`traceability.md:2845`). TB2 says `challenge.yaml` ships whole to every learner's browser in page data
and "no automated check that the flag's value is absent from it is added" (`spec.en.md:406`). Y106 was
a one-time check by hand at stage 7 (`traceability.md:2458`).

**Evidence.** T-0077's stage 7 report describes the missing check twice and proposes the automated
form. `.proj.specs/0010-primary-locale-layout/review/security-T-0077.md:215` (C4-12): no attacker, no
trust boundary crossed; the check would run in `challenge:validate` (the hook and verify L1), strip at
most one trailing LF or CRLF from the flag, and compare every scalar of `challenge.yaml` at any depth
and each locale's brief. `:191` (C2-07): the same automation, plus a warning for VitePress page keys
in `challenge.yaml` (which D74 decided against and would need a spec revision). The hand check's
result is in the section 「Y106（收尾補記，2026-12-11，main 2d0d7a6）」 of that report; both halves
pass at `2d0d7a6`. The result is not repeated here. The out-of-scope line is
`spec.en.md:906`; the ticket line is `.proj.tickets/0010-primary-locale-layout/T-0077-layout-switch.md:141`.

**Blocks.** A guard against a teacher pasting a flag into the declaration or a brief. Options: a check
in `challenge:validate` (so the hook and verify L1 run it); or keep the hand check.

**Not blocked.** Everything shipped: the four upstream challenges hold no flag value in
`challenge.yaml` at `2d0d7a6`.

**Revisit when.** A ticket next changes `challenge:validate` or the page-data assembly.

**Update on 2026-12-28 (epic 0011 close-out).** One more way in: since T-0089 an agent may translate a brief, and nothing
mechanical checks that the translation holds no flag
(`.proj.specs/0011-choosing-the-primary-locale/review/security-T-0089.md:19`, SEC-8). It is C-11 in that epic's
`candidate-tickets.md`. T-0086 exported `checkBrief` from `scripts/challenge-validate.ts` without changing
what it checks, and did not take this question up. The status stays open.

**Update on 2026-12-30 (epic 0012, D26).** The status stays open. The check needs a rule of its own on what counts as the flag in a
page and in any value of a declaration, and it has nothing to do with links, names or escaping, which is what that epic was about.
T-0094, T-0096, T-0097 and T-0099 changed `challenge:validate` without taking it up, for the same reason.

---

## OQ-035 — Should CI build and test an English-primary site?

**Deferred on:** 2026-12-11
**Status:** open

**Reason.** Epic 0010 has no `en`-primary CI leg (B-O2, `traceability.md:2854`). Unit rows and stage 8
cover it: V-B7 ran the suites in an `en` range in T-0080 and again in T-0081
(`.proj.tickets/0010-primary-locale-layout/T-0081-upgrade-moves-legacy-range.md:1226`).

**Evidence.** D136 (`traceability.md:195`; D21 at `:80`) records the design a future leg must follow.
It builds a fixture copy of the tree with its own `range.json`, as stage 8's F-2 does. It never adds a
root `range.json` to upstream's checkout. In CI, `GITHUB_REPOSITORY` alone decides the upstream
decision (`isUpstreamDecision` ignores `hasRangeJson` when it is set), so the tree would still count as
upstream, and the upstream-only rows (D124) would run under `P = en` and fail. Only a local run without
`GITHUB_REPOSITORY` would call that tree a range. Per D136 this entry quotes no skip-reason string.
Out of Scope line: `spec.en.md:914-915`.

**Blocks.** Catching an `en`-primary regression between releases without a hand-run stage 8.

**Not blocked.** The release: the `en`-primary paths were run on F-2 and in an `en` range at stage 8.

**Revisit when.** An `en`-primary regression reaches a range, or CI's job layout is next changed.

---

## OQ-036 — Should every component's interface strings be server-rendered in the page locale?

**Deferred on:** 2026-12-11
**Status:** open

**Reason.** D128 keeps components outside the lists and the home page (`FlagSubmit` and the rest of
the challenge layout, the guide pages' components) server-rendering in `createI18n`'s default `en`
until hydration (`.vitepress/theme/i18n/index.ts:26`, `locale: 'en'`). Under `P = zh-TW` this now also
affects root pages: a learner on upstream's default site sees English interface strings for a moment on
Traditional Chinese challenge pages. Widening T-0060 and T-0079's fix to every component is Out of Scope
(`traceability.md:187`; `spec.en.md:910-912`).

This is not OQ-030. OQ-030 is run-time detection under a site base, after hydration. This entry is the
static HTML before hydration, and it appears under any base.

**Evidence.** `traceability.md:187` (D128); `.vitepress/theme/i18n/index.ts:24-26`; the refutation of
STD-G1-42 in `.proj.specs/0010-primary-locale-layout/review/code-review-T-0077-disposition.md:73`. The
lists and the home page already use the page locale (D44, D47).

**Blocks.** Static HTML in the page locale for those components. Options: the page-locale helper
T-0079 used for the lists, applied component by component; or a per-request i18n instance.

**Not blocked.** Lists, the home page, routing and `lang`, which come from the build.

**Revisit when.** The challenge layout's strings are next changed, or with the OQ-030 ticket (CT-01),
which touches the same components.

---

## OQ-037 — When does S61 have to be observed again on Cloudflare Pages?

**Deferred on:** 2026-12-11
**Status:** open

**Reason.** Since D154 the old-address section has no `/zh-TW/*  /:splat` rule. Every target begins
with a fixed name, and the remaining splats are per folder (`/zh-TW/<dir>/*  /<dir>/:splat`), so
same-origin holds by construction (TB5, `spec.en.md:409`) and S61 observes it (`traceability.md:2260`).
What still rests on one observation is Cloudflare's own handling: TB5's last cell reads
"Cloudflare's own behaviour beyond what S60 and S61 observe". No scheduled re-check exists, because
this epic has no scheduling mechanism; this open question is the tracking channel (R-2, `.proj.specs/0010-primary-locale-layout/review/disposition.md:121`).

**Evidence.** On the deployed preview, `/zh-TW/guide//evil.example` answered `302  Location:
/guide/evil.example` (the edge merged the slashes, `review/stage8-T-0077.md:80`) and `/zh-TW/stage8.txt`
answered 200 in place (`:97`). T-0080 passed the same input shapes under `/zh-TW/reference/` with no
off-origin or unparsable `Location` (`review/stage8-T-0080.md:186-199`;
`.proj.tickets/0010-primary-locale-layout/T-0080-zh-tw-reference-page-and-completeness-test.md:549-550`).

Not yet observed on a deployment, and what a re-check must run:
- The S61 forms under `/zh-TW/challenge/`: only `/zh-TW/challenge//evil.example` was observed, on the
  local Pages runtime at stage 7 (`review/security-T-0077.md:150`, 302 to `/challenge//evil.example`);
  `%5Cevil.example`, `%2F%2Fevil.example` and raw `\evil.example` under that folder were never
  observed, and no form under it was observed on Cloudflare's edge (S61, revision 2.11,
  `traceability.md:2260`).
- `/zh-TW/reference/..%2Fx`, listed for T-0080's stage 8
  (`review/code-review-T-0080-disposition.md:94`; `review/security-T-0080.md:91`) but not run: the
  stage 8 excerpt has no such line, and the raw script `s61_reference.sh` has none either; and
  `/zh-TW/guide/..%2Fx`, never listed for any stage 8 run. No off-origin result is implied, because
  every target starts with the literal `/reference/` or `/guide/` (D154).
- A static file at `platform/public/zh-TW/guide/<file>`. `README.en.md:348` and `README.md:339` say the
  folder's rule still redirects it; only a root-level file was observed (`/zh-TW/stage8.txt`, 200).
  The T-0080 disposition has rows for C1, C2 and C4 to C7 but none for C3; the security report's
  remainder is at `review/security-T-0080.md:55-60` and `:91`.

These stay accepted residuals (R-13, D154). The one-request observation is made only if the user asks
for it on the next preview. No README, S61 row or stage 8 report is edited for them.

**Blocks.** Any claim that Cloudflare's path handling is verified beyond the inputs above.

**Not blocked.** The old-address rules themselves: same-origin holds by construction, whatever the edge
does to a path.

**Revisit when.** Cloudflare documents or shows a change in `_redirects` matching, splat substitution
or path normalisation; a new top-level folder kind is added to the old-address section; or a range
reports an off-site `Location`.

---

## OQ-038 — Which residual cases of the upgrade's layout move need a rule of their own?

**Deferred on:** 2026-12-11
**Status:** open

**Reason.** T-0081's dispositions route these cases to "OPEN-QUESTIONS for the user"
(`.proj.specs/0010-primary-locale-layout/review/code-review-T-0081-disposition.md:135`, `:148`, `:173`,
`:175`, `:182`). Each needs a new spec decision, so none is a close-out fix. They are lettered so the
user can answer them one by one, or ask for one entry per case.

**Evidence.**
- (a) B-05. The 8a walk descends into a submodule's working tree under `platform/`. A `.md` file there
  gets a misleading `alias` line ("use git mv") beside the gitlink scan's submodule line
  (`review/code-review-T-0081.md:898-905`). Discovery does not skip gitlinks, although TB11
  (`spec.en.md:415`) says the move never goes "through a symbolic link, a submodule or a name alias".
  Options: the walk skips submodule paths (a Discovery erratum and one test), or keep.
- (b) C-5. D94 applies 0006's rows to each path on its own, so a slug's English brief and its
  `challenge.yaml` can end on different rows (`review/code-review-T-0081.md:1025-1032`). Example: T
  deletes the challenge and the teacher edited only the brief. M8 keeps the brief with UP-A3, M6 drops
  the declaration. The range is left with a brief without a declaration and the teacher sees only
  UP-A3. Options: bind move and declare per slug, or document that the declaration is restored by hand.
- (c) C2. A file/directory prefix conflict between an upstream path and a move's `to` ends in UP-E09
  after some deletions and writes. The restore commands undo it by design. Options: detect it before
  writing (a range check, UP-E14), or accept.
- (d) C11. On Windows with `core.symlinks=false`, a link tracked as mode 120000 is a regular file on
  disk, D139's `lstat` test passes it, and it is moved as a page. Options: declare that configuration
  out of scope, or treat index mode 120000 as `symlink` in 8a. A related gap: on that platform 8a's
  read has no containment check when git's `core.protectNTFS` is off (T-0076 T-1 never landed). That
  case was not checked on Windows; no Windows machine was available on 2026-12-11.
- (e) C3, C4 and security-T-0076 T-3 (`review/security-T-0076.md:116`). On a case-insensitive file
  system a mid-migration `--from` base can make B' differ from U-§4 step 7's definition, and the base
  side has no RC3 folding; this matches the spec's literal base-side `target-exists`. Also, RC3's fold
  key (`name.normalize('NFC').toLowerCase()`, the same as 0006 P-4's) is narrower than APFS's folding.
  Measured on APFS on 2026-12-11 by writing one name and then the other: `maſ.md` and `mas.md` are one
  file, `straße.md` and `strasse.md` are one file, `Guide.md` and `guide.md` are one file, but
  `dıa.md` and `dia.md` are two files. The key calls the first two pairs different. Two destinations
  that do not exist at plan time and differ only that way are therefore not caught, and step 9's
  `rename` overwrites one silently while the report lists both. This was not run through a real
  upgrade. The writer of either name already has content authority (TB1, TB2 and TB11 put that outside
  the model), the effect stays inside the range, and R5's restore undoes it, so it crosses no trust
  boundary. It does contradict TB11's words "never through ... a name alias". Candidate ticket CT-08.

Neither (a) nor (b), which a teacher would see, was run in a terminal: the findings come from code
reading only. `docs/agents/workflow.md` asks for one reproduction on the surface that runs it before
a deferral, so that reproduction is still owed.

**Blocks.** Nothing shipped. Each case is low and fails closed or is undone by R5, except (b), which can
leave a range that fails `challenge:validate`.

**Not blocked.** The upgrade's move on every case the spec's rows cover; the restore commands.

**Revisit when.** A ticket next changes the upgrade's discovery or step 9, or a teacher reports one of
the cases. Related candidates: CT-07, CT-08.

---

## OQ-039 — How far do runs of a skill under the maintainer's own configuration stand for a teacher's machine?

**Deferred on:** 2026-12-28
**Status:** open

**Reason.** Epic 0011 ran wxl-create and wxl-fork-init through separate `claude -p` sessions as stage 8 evidence
(T-0088, T-0089, T-0091). All three records say that the sessions loaded the maintainer's global
`CLAUDE.md`, and one of T-0088's loaded a user-level skill; a teacher has neither. Nobody has compared the two, and the user has not said whether that gap matters.

**Evidence.** Verified by reading, all under `.proj.specs/0011-choosing-the-primary-locale/review/`: `skill-run-T-0088.md`
("環境與做法": the global `CLAUDE.md` is loaded and shapes the messages; "過程中發現", item 3: an agent loaded the global
`/tw-emoji-commit` instead of the project's); `skill-run-T-0091.md` ("能說和不能說的": one model, one language, user-level
settings loaded); `security-T-0091.md` (SEC-18, N-3: rejected as a security matter, kept as a limit on validity).
Inferred: a clean configuration could change how often an agent asks, in either direction.

**Blocks.** Any claim that a run's violation rate holds for teachers. Options: run a small group under a clean
configuration; or keep the limit as a sentence in every record of a run.

**Not blocked.** Comparing two texts of a skill under one configuration, which is what T-0091 did.

**Revisit when.** A skill ticket next plans runs, or a teacher reports an agent acting in a way the runs did not show.

**Update on 2026-12-31 (epic 0012 close-out).** T-0096, T-0098 and T-0101 ran agents again and still loaded the maintainer's global `CLAUDE.md`;
T-0098's record adds hooks and plugins, and an effect that was seen: in C9 some runs offered to commit with the user-level `/tw-emoji-commit`
(`.proj.specs/0012-links-names-and-consent/review/stage-8-T-0098.md`, 「隔離」). T-0098 kept the runs from writing to
the home folder and from the network, but the restrictions were not tested directly (`stage-8-T-0098-rules.md`). Nobody has run a
clean configuration, so the comparison this question asks for does not exist yet and the status stays open.

---

## OQ-040 — Where is it written that pasting printed text into a shell is outside the threat model?

**Deferred on:** 2026-12-28
**Status:** resolved

**Resolved on 2026-12-30 by spec 0012 (D27).** Its section on trust boundaries carries the sentence below for every boundary whose content reaches a
terminal, TB2 to TB5: `.proj.specs/0012-links-names-and-consent/spec.en.md` and `traceability.md`, "Trust boundaries". What an agent may
do with a folder's name (X4) is settled there too: TB3, and no locale change by wxl-fork-init while a range is renamed.

**Reason.** Epic 0010 asked the user whether a name or a message that a tool prints, and a teacher then pastes into a shell,
belongs to the threat model (BA-1). Epic 0011 met it again (CB-7; X4 is its neighbour).

**Decided on 2026-12-28 (epic 0011 close-out); closes when the next spec states it.** The user chose option B: it is **not** in
the threat model (question 3 of the retrospective of epic 0011, relayed by the master session; the user's words cover all
eight questions: 「都照建議」). Escaping terminal output stays ordinary hardening (C-06), not a security ticket.

**What the next spec writes.** In "What it does not protect" of every boundary whose content reaches a terminal: "Text that a
tool prints from the range's files may be pasted into a shell by a person; a printed name or message is not safe to paste."

**Evidence.** `.proj.specs/0010-primary-locale-layout/review/chain-analysis.md:107` and `:199` (BA-1, and the sentence for TB6,
TB-S4 and area U's B5 if the answer is no); `.proj.specs/0011-choosing-the-primary-locale/review/chain-analysis.md` (CB-7).
The answer covers a person who pastes. It does not cover an agent that builds a command from a folder's name (X4): C-05 is
opened for that.

**Blocks.** Nothing. Specs 0010 and 0011 are not edited for it.

**Not blocked.** The tickets of epic 0011's candidate list.

**Revisit when.** The next spec writes its trust boundaries, or a printed text is shown to run something without a person's paste.

---

## OQ-041 — After epic 0011, who approves a test plan and a merge?

**Deferred on:** 2026-12-28
**Status:** open

**Reason.** The user's standing authorization ran "to the completion of epic 0011"
(`.proj.specs/0011-choosing-the-primary-locale/traceability.md`, "What it rests on"), under which the master session settled all eight test
plans and merged every pull request. Both halves have a new answer now.

**Decided on 2026-12-28 for test plans** (question 8 of the retrospective of epic 0011, option B, relayed by the master session;
「都照建議」): the user reviews only the rows that carry a new rule, or that delete or change files. The master session
may settle the rest.

**Decided on 2026-12-28 for merges and for hard rule 2.** The two halves that #133 left open. The master session put the
four open items of #133 in a table, each with a suggestion, and asked 「四題都照建議嗎？」; the user answered 「都照建議」. The question,
the suggestions and the answer are as the master session relayed them; the table itself is not in the repository.

- **(a) Merges.** The question was 「epic 0011 之後，合併還由我代做嗎？」. The suggestion the user took: the master session keeps merging. It merges
  only when CI is all green and it has checked the change independently and read the section 「待使用者決定」 of the pull
  request, and it lists every merge to the user. A pull request with something left to decide stops and waits for the user.
- **(b) Hard rule 2.** `AGENTS.md` is not changed. The rule by rows is recorded only here and in the master session's memory file, and is
  proposed upstream (`.proj.specs/0011-choosing-the-primary-locale/upstream-proposals/U9-test-plan-approval-by-row.md`, sent on 2026-12-31).

**Decided on 2026-12-29 for the test plans of epic 0012.** The master session asked 「epic 0012 的 test plan 裡，新規則列與改寫既有測試的列由委員會核准、只給你列號與數量，這樣可以嗎，還是要逐列給你看過才算數？」;
the user answered 「委員會核准即可」 (question and answer as the master session relayed them). The question names epic 0012 only, so
for any later epic the answer of 2026-12-28 stands.

**Not decided.** Nothing that waits for the user. Neither answer names an end, unlike the authorization before it ("to the completion of
epic 0011"). Until upstream answers U9, `AGENTS.md` says that the user approves the whole test plan table and this entry says
which rows; this entry is the user's later word. It closes when upstream's answer is known and the two texts agree.

**Blocks.** Treating the answers as covering more than they say: spec decisions, the breakdown of an epic and release tags stay the user's.

**Not blocked.** The decision record of epic 0011 and the drafting of tickets.

**Revisit when.** `CXPhoenix/harness-agile` accepts or declines U9, or the user changes either answer.

**Update on 2026-12-31 (epic 0012 close-out).** The test plans of epic 0012 were settled by the committee, or by the master session on its
resolution, and every pull request was merged by the master session. The answer of 2026-12-29 ends with that epic. U9 was sent on 2026-12-31
(https://github.com/CXPhoenix/harness-agile/issues/32); upstream has not answered yet.

**Decided on 2026-12-31 for the next epic** (question 3 of `.proj.specs/0012-links-names-and-consent/retrospective.md`, option A, relayed by the
master session; 「都照建議」). It takes the place of the answer of 2026-12-28 on test plans; the answer on merges stands.

- **A smaller committee settles the test plans.** At most two sessions a ticket: one for the test plan, the wording of messages included, and
  one for the pull request. At least one member runs the code, and at least one is not the chair's model.
- **The master session settles** a confirmation of only one or two questions, and records it.
- **The user is shown, in a few plain lines,** the rows that stop what used to succeed and the rows that delete or change a teacher's files.

**Decided on 2026-12-31 for maintenance tickets** (the open item of #159, option A, relayed by the master session; the user's words, which cover this
and the sending of the seven proposals: 「都照建議」). The same smaller committee, with the same limits, settles the test plans of maintenance tickets from T-0102 on: at
most two sessions a ticket, and the user is shown the rows that stop what used to succeed and those that delete or change a teacher's files.
