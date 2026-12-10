// T-0081 step 8a (U-§4): the teacher's own range, read from disk and handed to `planLayoutMove`.
// Every tracked path that starts with the literal `platform/` is a candidate; the pages among them
// are read (bytes), the others are listed by path only, except a linked or gitlinked declaration file.

import { join } from 'node:path'
import { LOCALES, isExcluded, isLegacyPage, isPage, planLayoutMove } from './layout-move.mjs'
import { isIgnoredPath } from './git-named.mjs'
import { PlanningError, hasNameAlias, hasSymlinkInPath, isUnderSubmodule, listFilesRecursive } from './merge-plan.mjs'
import { SignalAbort } from './signals.mjs'

/** `planRangeMove({ deps, guard, rangeRoot, realRangeRoot, baseDir, targetDir, tracked, submodulePaths })`
 * plans the move of the teacher's own range.
 *   - `realRangeRoot` is R, for RC3's P-9 name-on-disk test.
 *   - `baseDir` and `targetDir` are B' and T, for RC3's P-4 fold-collision test.
 *   - `tracked` is the tracked path list; `submodulePaths` is the set of gitlink paths.
 * Returns `{ failures }` (discovery's failures together with 0010-S45's, E1, or with the range checks'
 * failures), `{ legacy: false, ops: [], mismatches: [] }` (no tracked legacy page and no walk
 * failure), or `{ legacy: true, ops, mismatches }` (`planLayoutMove`'s result for the range). */
export async function planRangeMove({ deps, guard, rangeRoot, realRangeRoot, baseDir, targetDir, tracked, submodulePaths }) {
  // The walk runs first: a walk failure is reported even when no tracked legacy page exists.
  const walked = await walkFailures({ deps, guard, rangeRoot, tracked })
  // U-§4 step 8: 0010-S45 runs only "if any" legacy page is tracked; with none, nothing is read.
  const trackedLegacy = tracked.some((path) => path.startsWith('platform/') && isLegacyPage(path))
  if (!trackedLegacy && walked.length === 0) return { legacy: false, ops: [], mismatches: [] }
  const discovery = [...gitlinkFailures(submodulePaths), ...walked]
  if (!trackedLegacy) return { failures: discovery }
  discovery.push(...(await translationBriefFailures({ deps, guard, rangeRoot, tracked })))
  const files = []
  const trackedSet = new Set(tracked)
  for (const path of tracked) {
    if (!path.startsWith('platform/')) continue
    const full = join(rangeRoot, ...path.split('/'))
    if (!isPage(path)) {
      // B-01: a declaration file that is a link or a gitlink, beside a tracked legacy English brief of
      // the same slug, is left out of `files`, so RC1 (final, E4) or RC2 and RC5 report it as the
      // declare op's `to` instead of the transform's `target-exists` hiding every range check (E1).
      const slug = /^platform\/challenge\/([^/]+)\/challenge\.yaml$/.exec(path)?.[1]
      if (
        slug !== undefined &&
        trackedSet.has(`platform/challenge/${slug}/index.md`) &&
        (submodulePaths.has(path) || (await at(path, () => hasSymlinkInPath(deps.fs, rangeRoot, path))))
      ) {
        continue
      }
      files.push({ path, bytes: Buffer.alloc(0), mode: 0o100644 })
      continue
    }
    // D139: a page is read only after `lstat` reports a regular file. A link at the page path or at
    // a parent inside the range (P-3's test) is token `symlink`, not read and no op's `from`
    // (E3 (a), E4); any other kind is wave 9's (U62).
    if (await at(path, () => hasSymlinkInPath(deps.fs, rangeRoot, path))) {
      discovery.push({ token: 'symlink', path })
      continue
    }
    // D102: the page's own `lstat` mode (its `& 0o777` is what step 9 sets on the destination).
    const stat = await at(path, () => deps.fs.lstat(full))
    if (!stat.isFile()) throw new PlanningError(path, undefined, 'not-regular-file')
    files.push({ path, bytes: await at(path, () => deps.fs.readFile(full)), mode: stat.mode })
  }
  const plan = planLayoutMove({ files })
  // E1: the range checks run only when the transform returned move ops.
  const checks = plan.failures === undefined ? await rangeChecks({ deps, guard, rangeRoot, realRangeRoot, baseDir, targetDir, tracked, ops: plan.ops, submodulePaths }) : []
  const failures = [...discovery, ...(plan.failures ?? []), ...checks]
  return failures.length > 0 ? { failures } : plan
}

/** U62 (D142): a read or `lstat` error of 8a is a planning failure naming `path` (UP-E11); a signal and
 * an error already of that kind pass through. A git failure is not run through here (it stays CW-E14). */
async function at(path, fn) {
  try {
    return await fn()
  } catch (err) {
    if (err instanceof SignalAbort || err instanceof PlanningError) throw err
    throw new PlanningError(path, err?.message ?? String(err))
  }
}

/** Discovery's disk walk of `platform/` (`lstat`, never following a link), skipping excluded areas and
 * locale folder paths. Only a `platform` entry that `readdir` lists literally is walked (a stored
 * `Platform` on a case-insensitive file system is not; a `platform` that is itself a link is not
 * descended). A regular file that is a page, is not
 * tracked and is ignored -> token `ignored` (E3: one `check-ignore` call); a link whose name ends
 * `.md`, or that `stat` reports as a directory -> token `symlink` (a dangling link is neither). */
async function walkFailures({ deps, guard, rangeRoot, tracked }) {
  const failures = []
  if (!(await at('platform', () => deps.fs.readdir(rangeRoot))).includes('platform')) return failures
  // RV2-16: the walk never descends a link, `platform` itself included (git tracks nothing beyond it).
  if ((await at('platform', () => deps.fs.lstat(join(rangeRoot, 'platform')))).isSymbolicLink()) return failures
  const trackedSet = new Set(tracked)
  // B-04: git precomposes a tracked name to NFC (core.precomposeunicode, macOS) while `readdir` lists
  // the stored NFD name; such a page is the tracked file when its tracked NFC name has the same
  // `dev` and `ino` (a distinct NFD twin on a normalisation-sensitive file system has not).
  const trackedByNfc = new Map(tracked.map((p) => [p.normalize('NFC'), p]))
  const isTrackedUnderNfc = async (path, stat) => {
    const q = trackedByNfc.get(path.normalize('NFC'))
    if (q === undefined || q === path) return false
    const other = await at(q, () => deps.fs.lstat(join(rangeRoot, ...q.split('/'))))
    return other.dev === stat.dev && other.ino === stat.ino
  }
  const walk = async (dir) => {
    const names = (await at(dir, () => deps.fs.readdir(join(rangeRoot, ...dir.split('/'))))).sort()
    for (const name of names) {
      const path = `${dir}/${name}`
      if (LOCALES.some((l) => path === `platform/${l}`)) continue
      const stat = await at(path, () => deps.fs.lstat(join(rangeRoot, ...path.split('/'))))
      if (stat.isSymbolicLink()) {
        // A link is never followed and never asked git about (E3's call is for regular files).
        if (!isExcluded(`${path}/`) && (path.endsWith('.md') || (await at(path, () => linksToDirectory(deps, rangeRoot, path))))) {
          failures.push({ token: 'symlink', path })
        }
      } else if (stat.isDirectory()) {
        if (!isExcluded(`${path}/`)) await walk(path)
      } else if (stat.isFile() && isPage(path) && !trackedSet.has(path) && !(await isTrackedUnderNfc(path, stat))) {
        // E3: ignored -> `ignored`; not ignored (step 4 left no untracked page that the range does not
        // ignore) -> the page is tracked under another name on disk: `alias` (RC3's third clause).
        const ignored = await isIgnoredPath(deps, guard, rangeRoot, path)
        failures.push({ token: ignored ? 'ignored' : 'alias', path })
      }
    }
  }
  await walk('platform')
  return failures
}

/** D125: for every slug with a tracked English brief and every locale other than `en`, the translation
 * brief path is checked although the walk skips locale folders: the path or a parent a symbolic link ->
 * token `symlink` (final); existing by `lstat`, not tracked and ignored -> token `ignored`. One line per brief path. */
async function translationBriefFailures({ deps, guard, rangeRoot, tracked }) {
  const failures = []
  const trackedSet = new Set(tracked)
  const slugs = tracked.map((path) => /^platform\/challenge\/([^/]+)\/index\.md$/.exec(path)?.[1]).filter((slug) => slug !== undefined)
  for (const slug of slugs) {
    for (const locale of LOCALES.filter((l) => l !== 'en')) {
      const path = `platform/${locale}/challenge/${slug}/index.md`
      if (trackedSet.has(path)) continue
      // E4: the link clause is final -- git cannot answer beyond a link, so no `check-ignore` call.
      if (await at(path, () => hasSymlinkInPath(deps.fs, rangeRoot, path))) {
        failures.push({ token: 'symlink', path })
        continue
      }
      if (!(await at(path, () => existsByLstat(deps, join(rangeRoot, ...path.split('/')))))) continue
      if (await isIgnoredPath(deps, guard, rangeRoot, path)) failures.push({ token: 'ignored', path })
    }
  }
  return failures
}

/** True when `stat` (following the link) reports a directory; a dangling or looping link is neither. */
async function linksToDirectory(deps, rangeRoot, path) {
  try {
    return (await deps.fs.stat(join(rangeRoot, ...path.split('/')))).isDirectory()
  } catch (err) {
    if (['ENOENT', 'ELOOP', 'ENOTDIR'].includes(err?.code)) return false
    throw err
  }
}

/** Discovery's gitlink scan: a gitlink under `platform/` that is not in an excluded area or a locale
 * folder path (the folder itself or below it) is token `submodule`. */
function gitlinkFailures(submodulePaths) {
  return [...submodulePaths]
    .filter((path) => path.startsWith('platform/') && !isExcluded(`${path}/`) && !LOCALES.some((l) => path === `platform/${l}` || path.startsWith(`platform/${l}/`)))
    .map((path) => ({ token: 'submodule', path }))
}

/** Range checks RC1-RC6 (traceability.md U-§4, E4/E5), one pass over the plan's paths. */
async function rangeChecks({ deps, guard, rangeRoot, realRangeRoot, baseDir, targetDir, tracked, ops, submodulePaths }) {
  const failures = []
  // RC1 first and final (E4): a path it fails gets its one `symlink` line and no other check.
  const linked = new Set()
  const paths = new Set(ops.flatMap((op) => (op.kind === 'strip' ? [op.path] : [op.from, op.to])))
  for (const path of [...paths].sort()) {
    if (await at(path, () => hasSymlinkInPath(deps.fs, rangeRoot, path))) {
      linked.add(path)
      failures.push({ token: 'symlink', path })
    } else if (isUnderSubmodule(path, submodulePaths)) {
      // RC2: not final -- RC5 and RC6 still run on the path.
      failures.push({ token: 'submodule', path })
    }
  }
  // RC3 for every path RC1 did not fail: P-9's name-on-disk test, then P-4's fold collision against
  // tracked, B' (`baseDir`), T (`targetDir`) and every `to` (a linked path stays a member of that set).
  const folded = paths.size > 0 ? await foldedGroups({ deps, baseDir, targetDir, tracked, ops }) : new Map()
  for (const path of [...paths].sort()) {
    if (linked.has(path)) continue
    const collides = [...(folded.get(path.normalize('NFC').toLowerCase()) ?? [])].some((other) => other !== path)
    if (collides || (await hasNameAlias(deps.fs, rangeRoot, realRangeRoot, path))) failures.push({ token: 'alias', path })
  }
  for (const op of ops) {
    if (op.kind === 'strip' || linked.has(op.to)) continue
    // RC6: every `to` and declaration file; the line names the `to` (E5).
    if (await isIgnoredPath(deps, guard, rangeRoot, op.to)) failures.push({ token: 'new-ignored', path: op.to })
    // RC5: the destination exists by `lstat` (any kind), or a parent inside the range exists and is
    // not a directory. RC1 is final for a path (E4). Every tracked `to` is the transform's input, so
    // "is tracked" is decided by the transform's `target-exists` (E1 then skips these checks; B-02),
    // EXCEPT a declaration file that is a symbolic link, lies under a linked parent inside the
    // range, or is a gitlink path: 8a leaves it out of `files` (B-01) and RC1 or the gitlink check
    // reports it. RC5 therefore tests `lstat` and parents only. The line names the `from`, then `to`.
    if (await at(op.to, () => destinationBlocked(deps, rangeRoot, op.to))) {
      failures.push({ token: 'target-exists', path: op.from, to: op.to })
    }
  }
  return failures
}

/** P-4's groups: every path of tracked, B', T and every `to`, keyed by its NFC-normalised, case-folded form. */
async function foldedGroups({ deps, baseDir, targetDir, tracked, ops }) {
  const all = new Set([
    ...tracked,
    ...(await at(baseDir, () => listFilesRecursive(deps.fs, baseDir))),
    ...(await at(targetDir, () => listFilesRecursive(deps.fs, targetDir))),
    ...ops.filter((op) => op.kind !== 'strip').map((op) => op.to),
  ])
  const groups = new Map()
  for (const path of all) {
    const key = path.normalize('NFC').toLowerCase()
    if (!groups.has(key)) groups.set(key, new Set())
    groups.get(key).add(path)
  }
  return groups
}

/** RC5's `lstat` clause and its parent clause: `to` exists by `lstat`, or the first parent (from
 * `platform` down) that exists is not a directory. RC5's "is tracked" clause is met before RC5 runs:
 * every tracked `to` is the transform's input (`target-exists`, E1) unless RC1 fails it (final, E4);
 * see B-01. */
async function destinationBlocked(deps, rangeRoot, to) {
  const parts = to.split('/')
  for (let i = 1; i < parts.length; i++) {
    const full = join(rangeRoot, ...parts.slice(0, i))
    let stat
    try {
      stat = await deps.fs.lstat(full)
    } catch (err) {
      if (err?.code === 'ENOENT' || err?.code === 'ENOTDIR') return false
      throw err
    }
    if (!stat.isDirectory()) return true
  }
  return existsByLstat(deps, join(rangeRoot, ...parts))
}

/** True when `lstat` finds `full`; `ENOENT` and `ENOTDIR` mean absent, any other error is thrown. */
async function existsByLstat(deps, full) {
  try {
    await deps.fs.lstat(full)
    return true
  } catch (err) {
    if (err?.code === 'ENOENT' || err?.code === 'ENOTDIR') return false
    throw err
  }
}
