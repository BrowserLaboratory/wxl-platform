// T-0081 step 8a (U-§4): the teacher's own range, read from disk and handed to `planLayoutMove`.
// Every tracked path that starts with the literal `platform/` is a candidate; the pages among them
// are read (bytes), the others are listed by path only.

import { join } from 'node:path'
import { LOCALES, isExcluded, isLegacyPage, isPage, planLayoutMove } from './layout-move.mjs'
import { isIgnoredPath } from './git-named.mjs'
import { hasSymlinkInPath, isUnderSubmodule } from './merge-plan.mjs'

/** `planRangeMove({ deps, guard, rangeRoot, tracked, submodulePaths })` -> `planLayoutMove`'s result
 * for the range, or `{ failures }`: discovery's failures together with 0010-S45's (E1) or with the
 * range checks' failures. */
export async function planRangeMove({ deps, guard, rangeRoot, tracked, submodulePaths }) {
  // The walk runs first: a walk failure is reported even when no tracked legacy page exists.
  const walked = await walkFailures({ deps, guard, rangeRoot, tracked })
  // U-§4 step 8: 0010-S45 runs only "if any" legacy page is tracked; with none, nothing is read.
  const trackedLegacy = tracked.some((path) => path.startsWith('platform/') && isLegacyPage(path))
  if (!trackedLegacy && walked.length === 0) return { legacy: false, ops: [], mismatches: [] }
  const discovery = [...gitlinkFailures(submodulePaths), ...walked]
  if (!trackedLegacy) return { failures: discovery }
  discovery.push(...(await translationBriefFailures({ deps, guard, rangeRoot, tracked })))
  const files = []
  for (const path of tracked) {
    if (!path.startsWith('platform/')) continue
    const full = join(rangeRoot, ...path.split('/'))
    if (!isPage(path)) {
      files.push({ path, bytes: Buffer.alloc(0), mode: 0o100644 })
      continue
    }
    // D102: the page's own `lstat` mode (its `& 0o777` is what step 9 sets on the destination).
    const stat = await deps.fs.lstat(full)
    // D139: a page is read only after `lstat` reports a regular file. A link at the page path is
    // token `symlink`, not read and no op's `from` (E3 (a), E4); any other kind is wave 9's (U62).
    if (stat.isSymbolicLink()) {
      discovery.push({ token: 'symlink', path })
      continue
    }
    if (!stat.isFile()) throw new Error(`not a regular file: ${path}`)
    files.push({ path, bytes: await deps.fs.readFile(full), mode: stat.mode })
  }
  const plan = planLayoutMove({ files })
  // E1: the range checks run only when the transform returned move ops.
  const checks = plan.failures === undefined ? await rangeChecks({ deps, guard, rangeRoot, ops: plan.ops, submodulePaths }) : []
  const failures = [...discovery, ...(plan.failures ?? []), ...checks]
  return failures.length > 0 ? { failures } : plan
}

/** Discovery's disk walk of `platform/` (`lstat`, never following a link), skipping excluded areas and
 * locale folder paths. Only a `platform` entry that `readdir` lists literally is walked (a stored
 * `Platform` on a case-insensitive file system is not; a `platform` that is itself a link is not
 * descended). A regular file that is a page, is not
 * tracked and is ignored -> token `ignored` (E3: one `check-ignore` call); a link whose name ends
 * `.md`, or that `stat` reports as a directory -> token `symlink` (a dangling link is neither). */
async function walkFailures({ deps, guard, rangeRoot, tracked }) {
  const failures = []
  if (!(await deps.fs.readdir(rangeRoot)).includes('platform')) return failures
  // RV2-16: the walk never descends a link, `platform` itself included (git tracks nothing beyond it).
  if ((await deps.fs.lstat(join(rangeRoot, 'platform'))).isSymbolicLink()) return failures
  const trackedSet = new Set(tracked)
  const walk = async (dir) => {
    const names = (await deps.fs.readdir(join(rangeRoot, ...dir.split('/')))).sort()
    for (const name of names) {
      const path = `${dir}/${name}`
      if (LOCALES.some((l) => path === `platform/${l}`)) continue
      const stat = await deps.fs.lstat(join(rangeRoot, ...path.split('/')))
      if (stat.isSymbolicLink()) {
        // A link is never followed and never asked git about (E3's call is for regular files).
        if (!isExcluded(`${path}/`) && (path.endsWith('.md') || (await linksToDirectory(deps, rangeRoot, path)))) {
          failures.push({ token: 'symlink', path })
        }
      } else if (stat.isDirectory()) {
        if (!isExcluded(`${path}/`)) await walk(path)
      } else if (stat.isFile() && isPage(path) && !trackedSet.has(path)) {
        if (await isIgnoredPath(deps, guard, rangeRoot, path)) failures.push({ token: 'ignored', path })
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
      if (await hasSymlinkInPath(deps.fs, rangeRoot, path)) {
        failures.push({ token: 'symlink', path })
        continue
      }
      if (!(await existsByLstat(deps, join(rangeRoot, ...path.split('/'))))) continue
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
async function rangeChecks({ deps, guard, rangeRoot, ops, submodulePaths }) {
  const failures = []
  // RC1 first and final (E4): a path it fails gets its one `symlink` line and no other check.
  const linked = new Set()
  const paths = new Set(ops.flatMap((op) => (op.kind === 'strip' ? [op.path] : [op.from, op.to])))
  for (const path of [...paths].sort()) {
    if (await hasSymlinkInPath(deps.fs, rangeRoot, path)) {
      linked.add(path)
      failures.push({ token: 'symlink', path })
    } else if (isUnderSubmodule(path, submodulePaths)) {
      // RC2: not final -- RC5 and RC6 still run on the path.
      failures.push({ token: 'submodule', path })
    }
  }
  for (const op of ops) {
    if (op.kind === 'strip' || linked.has(op.to)) continue
    // RC6: every `to` and declaration file; the line names the `to` (E5).
    if (await isIgnoredPath(deps, guard, rangeRoot, op.to)) failures.push({ token: 'new-ignored', path: op.to })
    // RC5: the destination exists by `lstat` (any kind), or a parent inside the range exists and is
    // not a directory; the line names the `from`, then the `to`.
    if (await destinationBlocked(deps, rangeRoot, op.to)) {
      failures.push({ token: 'target-exists', path: op.from, to: op.to })
    }
  }
  return failures
}

/** RC5's two clauses: `to` exists by `lstat`, or the first parent (from `platform` down) that exists
 * is not a directory. */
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
