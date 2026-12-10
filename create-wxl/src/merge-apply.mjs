// Step 9 (traceability.md "Step order" row 9): deletions first, then writes, in sorted path
// order; each write goes to a new file in the destination directory, then renamed over the
// destination, creating any missing parent directory first. traceability.md "Merge table" M5: a
// brand-new path (a merge-only new path) takes `op.newFileExecutable`'s own bit (under the process's own umask, through
// the ordinary `writeFile` mode option); an existing path keeps ITS OWN current mode --
// write-then-rename always creates a new inode, so that mode is never carried forward for free,
// hence the explicit `lstat`-then-`chmod` here (T-0027 increment 7). T-0027 increment 10 (U27):
// a real file-system error on any delete or write is reported as `{ ok: false, path, detail }`
// instead of propagating as a bug (CW-E14); the half-written temp file, if any, is unlinked
// first. T-0027 increment 11 (U28): `guard` is checked after every successful operation (delete
// or write) -- traceability.md "Codes" UP-E09: a signal already raised there stops the loop
// before the next operation starts and before `range.json` is ever rewritten, reported as
// `{ ok: false, signal }`. T-0081 (U-§4 step 9, D94, C-5): deletions include every `move` op's
// `from`; writes include every `move` and `declare` op's `to` and every `strip` op's `path`; then
// `range.json`, with D105's `primaryLocale` append when `appendPrimaryLocale` is set. D102: a
// `move` destination takes its source's mode bits (`op.mode & 0o777`, set by `chmod` before the
// rename); a `declare` file is a plain new file under the umask; a stripped brief keeps its own
// mode (`lstat` + `chmod`).

import { randomBytes } from 'node:crypto'
import { dirname, join } from 'node:path'

/** A dotfile alongside the destination, inside the same directory (so the final `rename` is
 * same-device): `.create-wxl-upgrade-tmp-<16 random hex chars>`, a FIXED LENGTH never growing
 * with the destination's own basename -- a brand-new path whose own basename is already close to
 * `NAME_MAX` must not fail with `ENAMETOOLONG` only because of space this temporary name added on
 * top of it. The random part alone still keeps every concurrent write
 * (in the same destination directory, in the same run) its own temporary name; a FIXED name with
 * no random part at all could already exist -- an ignored file the teacher has, or a symbolic
 * link -- and the write loop's own `writeFile`, below, uses `flag: 'wx'` (never the default
 * `'w'`) so it refuses to create over whatever that existing name turns out to be, instead of
 * silently truncating it or following a symlink through it. */
function tempPathFor(rangeRoot, path) {
  const parts = path.split('/')
  const last = parts.pop()
  const dest = join(rangeRoot, ...parts, last)
  const tmp = join(rangeRoot, ...parts, `.create-wxl-upgrade-tmp-${randomBytes(8).toString('hex')}`)
  return { dest, tmp }
}

/** `range.json` after the plan (traceability.md "`range.json` after the plan", T-0027 increment
 * 8): read the current file (or start from `{}`), replace `upstream`'s value with `upstream`
 * (keeping every other top-level key and the order of keys -- `upstream` keeps its own position,
 * or is first when added), two-space indent, one trailing LF. T-0081 (D105): when
 * `appendPrimaryLocale` is true (a crossing run, the range was moved, no own `primaryLocale` key),
 * `primaryLocale: "en"` is also appended as the last key. */
function buildRangeJson(current, upstream, appendPrimaryLocale = false) {
  if (Object.prototype.hasOwnProperty.call(current, 'upstream')) {
    const next = {}
    // R-6 (T-0063): define each key as the object's own, as `JSON.parse` did -- a plain assignment
    // of a `__proto__` key would set `next`'s prototype instead, and the key would be lost.
    for (const key of Object.keys(current)) {
      Object.defineProperty(next, key, {
        value: key === 'upstream' ? upstream : current[key],
        enumerable: true,
        writable: true,
        configurable: true,
      })
    }
    if (appendPrimaryLocale) next.primaryLocale = 'en'
    return next
  }
  return { upstream, ...current, ...(appendPrimaryLocale ? { primaryLocale: 'en' } : {}) }
}

/** `range.json`'s own write (the last of step 9) goes through the
 * same write-then-rename, file-system-error-vs-bug and signal handling as every other write in
 * the loop below -- a failure here has already deleted/written every other op, so the range may
 * be partially changed exactly the same way, and needs the same `UP-E09` + restore commands,
 * not `CW-E14`. Returns `{ ok: true }`, or `{ ok: true,
 * primaryLocaleWritten: true }` when `range.json` gained `primaryLocale: "en"` (D105), or `{ ok:
 * false, path: 'range.json', detail }` / `{ ok: false, signal }`, mirroring the write loop's own return shape. */
async function writeRangeJson(deps, guard, rangeRoot, upstream, appendPrimaryLocale) {
  const { dest: path, tmp } = tempPathFor(rangeRoot, 'range.json')
  let appended = false
  try {
    let current = {}
    try {
      current = JSON.parse(await deps.fs.readFile(path, 'utf8'))
    } catch (err) {
      if (err?.code !== 'ENOENT') throw err
    }
    // D105 / B3: appended only when `primaryLocale` is not an own key (any value counts as recorded).
    appended = appendPrimaryLocale && !Object.prototype.hasOwnProperty.call(current, 'primaryLocale')
    await deps.fs.writeFile(tmp, JSON.stringify(buildRangeJson(current, upstream, appended), null, 2) + '\n', { flag: 'wx' })
    if (guard.isRaised()) {
      try {
        await deps.fs.unlink(tmp)
      } catch {
        // Never created, or already gone -- either way, nothing left to clean up.
      }
      return { ok: false, signal: guard.raised() }
    }
    await deps.fs.rename(tmp, path)
  } catch (err) {
    try {
      await deps.fs.unlink(tmp)
    } catch {
      // Never created, or already gone -- either way, nothing left to clean up.
    }
    return { ok: false, path: 'range.json', detail: err.message }
  }
  if (guard.isRaised()) return { ok: false, signal: guard.raised() }
  return appended ? { ok: true, primaryLocaleWritten: true } : { ok: true }
}

/** `applyMerge({ deps, guard, rangeRoot, ops, moveOps = [], appendPrimaryLocale = false, upstream })`
 * -> `{ ok: true }`, or `{ ok: true, primaryLocaleWritten: true }` when `range.json` gained
 * `primaryLocale: "en"` (D105; `upgrade.mjs` prints report R6's record line only then) on success, or
 * `{ ok: false, path, detail }` (a file-system error at that path) / `{ ok: false, signal }` (a
 * signal raised mid-apply, U28) otherwise -- the caller (`upgrade.mjs`) turns either into
 * `UP-E09` and exit 1 / 130. `ops` is `planMerge`'s own sorted array; this function re-sorts
 * defensively so a caller's own ordering is never relied on by accident. `upstream` (T-0027
 * increment 8) is `range.json`'s own `upstream` value after the run: `{ repository, version,
 * commit }` of the target, written last (after every deletion/write), the same write-then-rename
 * path -- never reached when a delete/write already failed or a signal already stopped the loop,
 * so an incomplete apply is never recorded as done (U24's deferred sub-case). `moveOps`
 * (T-0081, default `[]`) are the teacher's range's move ops (U-§4 step 9); under D94 they are
 * combined with `ops`: every `from` is deleted with the merge's deletions, and every `move`/`declare`
 * `to` and every `strip` `path` is written with the writes; a merge write's content wins, and a
 * merge delete at a move destination drops that write. `appendPrimaryLocale` (default false) is true
 * only in a crossing run whose range was moved (D105); `primaryLocale` is appended only when
 * `range.json` has no own key of that name. */
export async function applyMerge({ deps, guard, rangeRoot, ops, moveOps = [], appendPrimaryLocale = false, upstream }) {
  // D94: a merge delete at a path a move op writes (0006 M6 at a destination) drops that write;
  // the destination is not on disk yet, so no unlink is issued for it.
  const moveTargets = new Set(moveOps.filter((op) => op.kind === 'move' || op.kind === 'declare').map((op) => op.to))
  // One sorted list: every move op's `from` plus the merge's own deletions (U-§4 step 9).
  const deletes = [
    ...new Set([
      ...moveOps.filter((op) => op.kind === 'move').map((op) => op.from),
      ...ops.filter((op) => op.action === 'delete' && !moveTargets.has(op.path)).map((op) => op.path),
    ]),
  ]
    .sort((a, b) => (a < b ? -1 : 1))
    .map((path) => ({ path }))
  // T-0081 (U-§4 step 9): one write list keyed by path -- the move ops' writes first, then the
  // merge's -- sorted once, so no path is ever written twice.
  const writeMap = new Map()
  for (const op of moveOps) {
    if (op.kind === 'move' || op.kind === 'declare') writeMap.set(op.to, { path: op.to, content: op.content, ...(op.kind === 'move' ? { mode: op.mode & 0o777 } : {}) })
    // A stripped brief is an existing file: the loop's `lstat` + `chmod` keeps its mode.
    if (op.kind === 'strip') writeMap.set(op.path, { path: op.path, content: op.content, existedBefore: true })
  }
  for (const op of ops) {
    // Any merge delete replaces a move op's write at its path (a stripped brief too); only a
    // strip path is on disk, so its unlink stays.
    if (op.action === 'delete') writeMap.delete(op.path)
  }
  // A merge write at a path a move op writes replaces the content only ("a merge write's content
  // wins"); the move write's own mode handling stays.
  for (const op of ops) {
    if (op.action !== 'write') continue
    const moved = writeMap.get(op.path)
    writeMap.set(op.path, moved === undefined ? op : { ...moved, content: op.content })
  }
  const writes = [...writeMap.values()].sort((a, b) => (a.path < b.path ? -1 : 1))

  for (const op of deletes) {
    const { dest } = tempPathFor(rangeRoot, op.path)
    try {
      await deps.fs.unlink(dest)
    } catch (err) {
      return { ok: false, path: op.path, detail: err.message }
    }
    if (guard.isRaised()) return { ok: false, signal: guard.raised() }
  }

  for (const op of writes) {
    const { dest, tmp } = tempPathFor(rangeRoot, op.path)
    try {
      await deps.fs.mkdir(dirname(dest), { recursive: true })

      let existingMode
      if (op.existedBefore) {
        try {
          existingMode = (await deps.fs.lstat(dest)).mode & 0o777
        } catch (err) {
          // Only ENOENT (gone by some other means -- nothing to preserve) is read as absent;
          // any other error (e.g. EACCES) is a planning failure, not evidence of absence --
          // fail closed, the same convention every other pre-check's own `lstat` already uses.
          // Rethrown here, this reaches the write loop's own catch, below, which reports it as
          // `UP-E09` with the restore commands, the same as any other failed write.
          if (err?.code !== 'ENOENT') throw err
          existingMode = undefined
        }
      }

      const writeOptions = { flag: 'wx' }
      if (!op.existedBefore && op.newFileExecutable) writeOptions.mode = 0o755
      await deps.fs.writeFile(tmp, op.content, writeOptions)
      if (existingMode !== undefined) await deps.fs.chmod(tmp, existingMode)
      else if (op.mode !== undefined) await deps.fs.chmod(tmp, op.mode)
      await deps.fs.rename(tmp, dest)
    } catch (err) {
      // The half-written temp file never survives a failed write.
      try {
        await deps.fs.unlink(tmp)
      } catch {
        // Never created, or already gone -- either way, nothing left to clean up.
      }
      return { ok: false, path: op.path, detail: err.message }
    }
    if (guard.isRaised()) return { ok: false, signal: guard.raised() }
  }

  return await writeRangeJson(deps, guard, rangeRoot, upstream, appendPrimaryLocale)
}
