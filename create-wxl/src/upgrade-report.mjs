// Step 10 (traceability.md "Step order" row 10, "Report"): prints R1-R5, then R6 in a moved run
// (T-0081, U-§4 "Report, amended", D106; in a crossing run whose range was not moved, only the
// count line with 0), one per line, each starting with its own id, in the run's language (`t2`).
// R3 renders each attention item through the language table's own UP-A* text. R2 lists every path
// M6 deleted after the counts (D16). R4 (traceability.md "Report" R4) is a fixed body of next-steps
// advice plus six conditional lines, in print order: D16's `|||||||` line (R3 holds UP-A1); the
// crossing line (a crossing run whose R3 holds UP-A12, U103); `pnpm install` (the run wrote
// `package.json` or `pnpm-lock.yaml`); the redirects line (every crossing run, directly before
// `R4: build and test`, D120, U138), or, in a run that is not crossing, the line on a
// `platform/public/_redirects` that merge row M12 handled (same place, 0011 D13); and the deploy-tag push
// (`.github/workflows/deploy.yml` exists).

import { jsonValue, posixCommand } from './text.mjs'

/** The redirect rules `pnpm redirects:generate` writes: short links and old addresses (0011 D13). */
const REDIRECTS_PATH = 'platform/public/_redirects'

/** D14 (T-0063): the restore commands, in order -- `checkout` first, so a missing or changed
 * ignore file is back before `clean` runs, and `clean` never deletes a file `HEAD`'s rules ignore.
 * R5 and UP-E09 print them, and U70 runs them, from this one list. */
export const RESTORE_COMMANDS = Object.freeze([
  Object.freeze(['git', 'checkout', '--', '.']),
  Object.freeze(['git', 'clean', '-fd']),
])

/** D23 (T-0066): the restore commands as the one line R5 and UP-E09 print, joined with `&&`, so a
 * `git checkout -- .` that fails never lets `git clean -fd` run (a shell without `&&`, such as
 * Windows PowerShell 5.1, refuses the whole line, and nothing runs). */
export function restoreCommandLine() {
  return RESTORE_COMMANDS.map((command) => posixCommand(command)).join(' && ')
}

/** `ops` carrying a `report` code (M10, or an M12 conflict/UP-A11 outcome) are written, but not
 * counted here (traceability.md "Report" R2's own "M10 is not counted as updated"). */
function countsFromOps(ops) {
  const counts = { updated: 0, added: 0, deleted: 0 }
  for (const op of ops) {
    if (op.report !== undefined) continue
    if (op.action === 'delete') counts.deleted++
    else if (op.action === 'write') counts[op.existedBefore ? 'updated' : 'added']++
  }
  return counts
}

/** UP-A12 sorts last among attention lines (traceability.md "Report" R3); every other code sorts
 * by path, then (UP-A16 only carries one) by key, both in UTF-16 code-unit order. */
function sortAttention(attention) {
  const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
  const rest = attention.filter((item) => item.code !== 'UP-A12').sort((a, b) => compare(a.path, b.path) || compare(a.key ?? '', b.key ?? ''))
  const anchor = attention.filter((item) => item.code === 'UP-A12')
  return [...rest, ...anchor]
}

/** T-0027 increment 21 (U26), traceability.md "Report" R2's own "M10 is not counted as updated":
 * unlike `countsFromOps`, above, this does not look at `op.report` at all -- a written
 * `package.json`/`pnpm-lock.yaml` still needs `pnpm install` advice whether or not it was an M10
 * lockfile-conflict write or a plain M5/M12 write. */
function wroteDependencyFile(ops) {
  return ops.some((op) => op.action === 'write' && (op.path === 'package.json' || op.path === 'pnpm-lock.yaml'))
}

/** R4 (traceability.md "Report"): a fixed body of next-steps advice, plus six conditional
 * bullets in print order, each its own `R4:` line (mirrors R3's own one-line-per-item convention):
 * D16's `|||||||` line (R3 holds UP-A1); the crossing line (a crossing run whose R3 holds UP-A12,
 * U103); `pnpm install` (the run wrote `package.json` or `pnpm-lock.yaml`); the redirects line
 * (every crossing run, directly before `R4: build and test`, D120, U138) or, when not crossing, the
 * line on a `platform/public/_redirects` M12 handled (same place, 0011 D13); the `v*` tag push
 * (`.github/workflows/deploy.yml` exists). */
function buildR4Lines(lang2, { ops, attention, hasDeployWorkflow, crossing = false }) {
  const zh = lang2 === 'zh-TW'
  const lines = [
    zh ? 'R4: 執行 git status 與 git diff' : 'R4: run git status and git diff',
    // Named generically here (never the literal code "UP-A1"), so this fixed bullet never
    // collides with a path-specific assertion elsewhere checking a particular attention code's
    // ABSENCE from the whole run's stdout (e.g. U56, increment 17's own `not.toContain('UP-A1')`).
    zh
      ? 'R4: 處理上面的衝突標記（搜尋 <<<<<<<）與其他注意項目'
      : 'R4: resolve the conflict markers above (search for <<<<<<<) and the other attention items',
  ]
  // D16 (T-0063): when R3 holds UP-A1, say whose text the `|||||||` section of a conflict block is.
  // Like the bullet above, it never names the code itself.
  if (attention.some((item) => item.code === 'UP-A1')) {
    lines.push(
      zh
        ? 'R4: 衝突區塊裡 ||||||| 之後的段落是 R1 所列 base 版本的內容；如果這個 base 不是靶場原本所依據的版本，請先執行 R5 的指令'
        : 'R4: in a conflict block, the section after ||||||| is the text of the base version in R1; ' +
            'if that base is not the version the range came from, run the R5 commands first',
    )
  }
  // T-0081 (U103): the crossing line, after the conflict lines and before `pnpm install`.
  if (crossing && attention.some((item) => item.code === 'UP-A12')) {
    lines.push(
      zh
        ? 'R4: 這次升級把靶場搬到語系資料夾版面，所以出現 UP-A12 是預期的：請照它的說明重新執行 pnpm fork:init'
        : 'R4: this upgrade moved the range to the locale-folder layout, so UP-A12 is expected: rerun pnpm fork:init as it says',
    )
  }
  if (wroteDependencyFile(ops)) lines.push(zh ? 'R4: 執行 pnpm install' : 'R4: run pnpm install')
  // T-0081 (U138, D120): `_redirects` follows the range's primary locale.
  if (crossing) {
    lines.push(zh ? 'R4: 執行 pnpm redirects:generate，因為 _redirects 依靶場的主語系產生' : "R4: run pnpm redirects:generate, since _redirects follows the range's primary locale")
  }
  // 0011 D13: both sides changed the generated `_redirects`, so the merge's text is the
  // generator's only by luck. A crossing run already prints the line above, never both.
  if (!crossing && ops.some((op) => op.merged && op.path === REDIRECTS_PATH)) {
    lines.push(
      zh
        ? `R4: 其他衝突都處理完之後，執行 pnpm redirects:generate 來處理 ${REDIRECTS_PATH}；它是自動產生的檔案，請不要手動合併`
        : `R4: once every other conflict is resolved, run pnpm redirects:generate to settle ${REDIRECTS_PATH}; it is a generated file, so do not merge it by hand`,
    )
  }
  lines.push(zh ? 'R4: build 並測試' : 'R4: build and test')
  lines.push('R4: commit')
  if (hasDeployWorkflow) lines.push(zh ? 'R4: 推送新的 v* tag 以觸發部署' : 'R4: push a new v* tag to deploy')
  return lines
}

/** R6 (traceability.md U-§4 "Report, amended"): the count line, then one line per move op of the
 * teacher's range sorted by its first path (UTF-16; `from` for a move and a declare, `path` for a
 * strip), a `move` before the `declare` of the same brief. A run that is not crossing and has no
 * `moveOps` prints nothing; a crossing run whose teacher's range was not moved prints only the
 * count line, with 0. */
function buildR6Lines(lang2, { moveOps, primaryLocaleWritten, crossing }) {
  if (moveOps.length === 0 && !crossing) return []
  const zh = lang2 === 'zh-TW'
  const first = (op) => (op.kind === 'strip' ? op.path : op.from)
  const rank = (op) => (op.kind === 'move' ? 0 : op.kind === 'declare' ? 1 : 2)
  const sorted = [...moveOps].sort((a, b) => (first(a) < first(b) ? -1 : first(a) > first(b) ? 1 : rank(a) - rank(b)))
  const lines = [zh ? `R6: 搬到語系資料夾版面：${sorted.length} 個路徑` : `R6: moved to the locale-folder layout: ${sorted.length} paths`]
  for (const op of sorted) {
    if (op.kind === 'move') lines.push(`R6: ${jsonValue(op.from)} -> ${jsonValue(op.to)}`)
    else if (op.kind === 'declare') lines.push(`R6: ${jsonValue(op.from)} -> ${jsonValue(op.to)}${zh ? '（題目宣告）' : ' (declaration)'}`)
    else lines.push(`R6: ${jsonValue(op.path)}${zh ? '（移除題目宣告）' : ' (declaration removed)'}`)
  }
  // U104: the primary-locale line needs a crossing run whose teacher's range was moved.
  if (crossing && moveOps.length > 0 && primaryLocaleWritten) lines.push(zh ? 'R6: range.json 記下 "primaryLocale": "en"' : 'R6: range.json records "primaryLocale": "en"')
  return lines
}

export function buildReport({ lang2, toolVersion, baseVersion, baseCommit, targetVersion, targetCommit, ops, attention, hasDeployWorkflow, t2, baseUnchecked = false, moveOps = [], primaryLocaleWritten = false, crossing = false }) {
  const zh = lang2 === 'zh-TW'
  const counts = countsFromOps(ops)
  const lines = []
  // D17 (traceability.md "Report" R1; T-0061): a `--from <commit>` base is whatever that commit
  // holds -- R1 says it was not checked against an upstream tag.
  const uncheckedNote = baseUnchecked
    ? zh
      ? '；base 由 --from <commit> 指定，沒有比對上游的 tag'
      : '; the base was given by --from <commit> and not checked against an upstream tag'
    : ''
  lines.push(
    zh
      ? `R1: create-wxl ${jsonValue(toolVersion)}；base 版本 ${jsonValue(baseVersion)}（commit ${jsonValue(baseCommit)}）；` +
          `target 版本 ${jsonValue(targetVersion)}（commit ${jsonValue(targetCommit)}）` +
          uncheckedNote
      // Names the commit the same way the zh-TW text above already does.
      : `R1: create-wxl ${jsonValue(toolVersion)}; base ${jsonValue(baseVersion)} (commit ${jsonValue(baseCommit)}); ` +
          `target ${jsonValue(targetVersion)} (commit ${jsonValue(targetCommit)})` +
          uncheckedNote,
  )
  lines.push(
    zh
      ? `R2: 更新 ${counts.updated} 新增 ${counts.added} 刪除 ${counts.deleted}`
      : `R2: updated ${counts.updated} added ${counts.added} deleted ${counts.deleted}`,
  )
  // D16 (T-0063): then every path M6 deleted (the only deleting row), sorted by UTF-16 code units,
  // without a code.
  const deletedPaths = ops.filter((op) => op.action === 'delete').map((op) => op.path)
  for (const path of deletedPaths.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) lines.push(`R2: ${jsonValue(path)}`)
  // T-0027 verification follow-up (item 1/2): each attention line is rendered through `t2`
  // (traceability.md:206 "in the run's language"), the same en/zh-TW UP-A* message table every
  // other code already uses -- UP-A12 (T-0027 increment 20, U59) is not tied to any one path
  // (traceability.md "Fork:init-derived content"), so it prints without one, unlike every other
  // UP-A* line.
  for (const item of sortAttention(attention)) {
    if (item.code === 'UP-A12') lines.push(`R3: ${t2[item.code]()}`)
    else if (item.code === 'UP-A16') lines.push(`R3: ${t2[item.code]()} ${jsonValue(item.path)} ${jsonValue(item.key)}`)
    else lines.push(`R3: ${t2[item.code]()} ${jsonValue(item.path)}`)
  }
  lines.push(...buildR4Lines(lang2, { ops, attention, hasDeployWorkflow, crossing }))
  // traceability.md "Report" R5; spec.en.md B4: the restore commands undo
  // the WHOLE upgrade, so they are only safe BEFORE any other change -- the fixed bare commands
  // alone, without that warning, let a teacher who edits first lose that edit too.
  // The same one line UP-E09 prints (messages.mjs, D23).
  lines.push(
    zh
      ? `R5: 如果要撤銷整個升級，請在做其他變更之前執行 ${restoreCommandLine()}`
      : `R5: to undo the whole upgrade before making other changes, run ${restoreCommandLine()}`,
  )
  lines.push(...buildR6Lines(lang2, { moveOps, primaryLocaleWritten, crossing }))
  return lines.join('\n') + '\n'
}
