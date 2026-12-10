// T-0081 step 8a (U-§4): the teacher's own range, read from disk and handed to `planLayoutMove`.
// Every tracked path that starts with the literal `platform/` is a candidate; the pages among them
// are read (bytes), the others are listed by path only.

import { join } from 'node:path'
import { isLegacyPage, isPage, planLayoutMove } from './layout-move.mjs'

/** `planRangeMove({ deps, rangeRoot, tracked })` -> `planLayoutMove`'s result for the range. */
export async function planRangeMove({ deps, rangeRoot, tracked }) {
  // U-§4 step 8: 0010-S45 runs only "if any" legacy page is tracked; with none, nothing is read.
  if (!tracked.some((path) => path.startsWith('platform/') && isLegacyPage(path))) return { legacy: false, ops: [], mismatches: [] }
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
    // D139: a page is read only after `lstat` reports a regular file (the failure rows are wave 9's).
    if (!stat.isFile()) throw new Error(`not a regular file: ${path}`)
    files.push({ path, bytes: await deps.fs.readFile(full), mode: stat.mode })
  }
  return planLayoutMove({ files })
}
