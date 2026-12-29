// Prototype of "whose rule is it" (spec 0012, "Paths in the answer"), to test the wording of the
// rule and not to be shipped. Run: node prototype-rule-source.mjs
// The caller has already taken the real path of root, top, common and source; `absolute` says
// whether git printed the source as an absolute path. `p` is path.posix or path.win32.
import { posix, win32 } from 'node:path'

export function whose({ root, top, common, source, absolute }, p) {
  const same = (a, b) => p.relative(a, b) === ''
  const below = (a, b) => {
    const r = p.relative(a, b)
    return r !== '' && r !== '..' && !r.startsWith(`..${p.sep}`) && !p.isAbsolute(r)
  }
  const exclude = same(p.join(common, 'info', 'exclude'), source)
  if (absolute && !exclude) return 'global'
  if (same(top, root)) return 'own'
  if (exclude) return 'outer'
  return below(root, source) ? 'own' : 'outer'
}

const c = (name, want, root, top, common, source, absolute, p) => ({ name, want, p, in: { root, top, common, source, absolute } })
const cases = [
  // measured shapes, by the section of measure-rule-source.sh
  c('1 up', 'outer', '/a/range', '/a', '/a/.git', '/a/.gitignore', false, posix),
  c('1 info', 'outer', '/a/range', '/a', '/a/.git', '/a/.git/info/exclude', false, posix),
  c('1 own', 'own', '/a/range', '/a', '/a/.git', '/a/range/.gitignore', false, posix),
  c('1 glob', 'global', '/a/range', '/a', '/a/.git', '/g.ignore', true, posix),
  c('4 linked worktree', 'own', '/cw', '/cw', '/c/.git', '/c/.git/info/exclude', true, posix),
  c('4 a folder below it', 'outer', '/cw/range', '/cw', '/c/.git', '/c/.git/info/exclude', true, posix),
  c('5 nested submodule', 'own', '/out/a/b', '/out/a/b', '/out/.git/modules/a/modules/b', '/out/.git/modules/a/modules/b/info/exclude', true, posix),
  c('6 relative core.excludesFile', 'own', '/d', '/d', '/d/.git', '/outside.ignore', false, posix),
  c('8 .git is a link', 'own', '/f', '/f', '/f.git', '/f.git/info/exclude', false, posix),
  c('a folder whose name only begins like the range', 'outer', '/a/range', '/a', '/a/.git', '/a/range-2/.gitignore', false, posix),
  // Windows: not measured on Windows; the spellings git and Node may give
  c('win own .gitignore', 'own', 'c:\\range', 'C:/Range', 'C:/Range/.git', 'C:/Range/.gitignore', false, win32),
  c('win own, in another repository', 'own', 'c:\\a\\range', 'C:/A', 'C:/A/.git', 'C:\\A\\Range\\.gitignore', false, win32),
  c('win linked worktree', 'own', 'C:\\cw', 'C:/cw', 'C:/C/.git', 'c:\\c\\.git\\info\\exclude', true, win32),
  c('win outer', 'outer', 'c:\\a\\range', 'C:/A', 'C:/A/.git', 'C:/A/.gitignore', false, win32),
  c('win global on another drive', 'global', 'C:\\range', 'C:/range', 'C:/range/.git', 'D:/g.ignore', true, win32),
  c('win UNC', 'own', '\\\\Host\\share\\range', '//host/share/range', '//host/share/range/.git', '//host/share/range/.gitignore', false, win32),
]
let bad = 0
for (const k of cases) {
  const got = whose(k.in, k.p)
  const strings = k.in.top === k.in.root ? 'same top' : 'another top'
  if (got !== k.want) bad++
  console.log(`${got === k.want ? 'ok  ' : 'FAIL'} ${k.name}: ${got}${k.p === win32 ? `   (=== on the strings says: ${strings})` : ''}`)
}
console.log(bad ? `${bad} failed` : `${cases.length} cases, all as wanted`)
process.exitCode = bad ? 1 : 0
