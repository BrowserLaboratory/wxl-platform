// What `create:translation` answers for every state of the folder above the target crossed with every
// kind of target, compared with what spec 0011 revision 4.10 expects. From the repository root:
//   node --experimental-strip-types .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs
//       calls the script's `run` on one temporary range
//   … --clone <dir>   runs `pnpm create:translation` itself in a throwaway clone that has the challenge
//       `dist` (stage 8 says how to make it) and prints every run. It deletes platform/en/challenge/ there and, for the
//       last five cells, every other folder of platform/en/: with one of them reason 4 comes first.
//   … --calls         only the file system calls underneath, on folders of their own
// A cell is `ok` when the status and the kind of text are the expected ones and, unless a skeleton was
// created, nothing under platform/ changed: no path, no byte, no link's target. Exit status 1 when any
// cell is not. Permissions are normal whenever this script reads or deletes. As root, or on Windows,
// permissions stop nothing, so it refuses to run.
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, relative, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'

if (process.platform === 'win32' || process.getuid() === 0) throw new Error('run this as a normal user on POSIX')
const at = process.argv.indexOf('--clone')
const clone = at === -1 ? undefined : fs.realpathSync(process.argv[at + 1] ?? '.')
if (clone) guard(clone)

/**
 * Refuse a folder whose content this script could destroy for good. It deletes folders below platform/en/, so it
 * takes only a clone with a git store of its own, in which git can give back everything that is there, and in which
 * `dist` was made. Folders are compared by inode: a link or another letter case names the same one.
 */
function guard(dir) {
  const git = (cwd, ...args) => spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' })
  const store = (cwd) => {
    const r = git(cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir')
    if (r.status !== 0) throw new Error(`--clone: ${cwd} is not in a git repository`)
    const s = fs.statSync(r.stdout.trim())
    return `${s.dev} ${s.ino}`
  }
  if (store(dir) === store('.')) throw new Error('--clone needs a clone of its own, not this checkout or another worktree of it')
  const top = git(dir, 'rev-parse', '--show-toplevel').stdout.trim()
  const [a, b] = [fs.statSync(top), fs.statSync(dir)]
  if (a.ino !== b.ino || a.dev !== b.dev) throw new Error('--clone needs the top folder of the clone')
  if (!['platform', 'platform/en'].every((p) => fs.lstatSync(join(dir, p)).isDirectory())) throw new Error('--clone: platform/en is reached through a link')
  const left = git(dir, 'status', '--porcelain', '--untracked-files=all', '--ignored', '--', 'platform/en')
  if (left.status !== 0 || left.stdout.split('\n').some((line) => line !== '' && !line.startsWith(' D '))) {
    throw new Error(`--clone: git could not give back what is in platform/en:\n${left.stdout}${left.stderr}`)
  }
  if (!fs.existsSync(join(dir, 'platform/challenge/dist/challenge.yaml'))) throw new Error('--clone needs the challenge `dist`; stage 8 says how to make it')
}

const BRIEF = '---\ntitle: T\nlayout: challenge\n---\n\n# T\n'
const MODES = [0o755, 0o555, 0o444, 0o111, 0o000]
const TARGETS = ['nothing', 'folder', 'file', 'link', 'dangling link']
const show = (m) => (m === undefined ? 'no folder' : m.toString(8).padStart(4, '0'))
const temp = () => fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'probe-T-0090-')))
const put = (path, text) => { fs.mkdirSync(dirname(path), { recursive: true }); fs.writeFileSync(path, text) }

/** Put `target` at `path`; links point into `outside`. */
function place(path, target, outside) {
  if (target === 'folder') put(join(path, 'index.md'), 'mine\n')
  if (target === 'file') fs.writeFileSync(path, 'mine\n')
  if (target === 'link') fs.symlinkSync(join(outside, 'folder'), path)
  if (target === 'dangling link') fs.symlinkSync(join(outside, 'nowhere'), path)
}

if (process.argv.includes('--calls')) {
  const code = (act) => { try { return act() === undefined ? 'nothing there' : 'ok' } catch (e) { return e.code } }
  console.log(`Node ${process.version}, ${process.platform}\n| folder above | target | lstat target | readdir above | mkdir target |\n|---|---|---|---|---|`)
  for (const mode of MODES) for (const target of TARGETS) {
    const d = temp()
    const above = join(d, 'above')
    fs.mkdirSync(above)
    place(join(above, 'x'), target, d)
    fs.chmodSync(above, mode)
    const calls = [() => fs.lstatSync(join(above, 'x'), { throwIfNoEntry: false }), () => fs.readdirSync(above), () => fs.mkdirSync(join(above, 'x')) ?? 'made'].map(code)
    fs.chmodSync(above, 0o755)
    fs.rmSync(d, { recursive: true })
    console.log(`| ${[show(mode), target, ...calls].join(' | ')} |`)
  }
  process.exit()
}

const root = clone ?? temp()
const outside = temp()
put(join(outside, 'folder/kept.txt'), 'kept\n')
const PLAIN = clone ? 'staff-only' : 'sample'
if (!clone) {
  for (const home of ['zh-TW', 'en']) put(join(root, `platform/${home}/index.md`), BRIEF)
  put(join(root, 'platform/public/_redirects'), '')
  for (const [n, slug] of [PLAIN, 'dist'].entries()) {
    put(join(root, `platform/challenge/${slug}/challenge.yaml`), `number: ${n + 1}\ndifficulty: easy\ncategory: web\nbackend: flask\napp: app.py\n`)
    put(join(root, `platform/zh-TW/challenge/${slug}/index.md`), BRIEF)
  }
}
const { run } = clone ? {} : await import(pathToFileURL(resolve('scripts/create-translation.ts')))
const command = (slug) => {
  if (!clone) {
    let out = ''; let err = ''
    const status = run(['--name', slug, '--locale', 'en'], { root, stdout: (s) => { out += s }, stderr: (s) => { err += s } })
    return { status, out, err }
  }
  const r = spawnSync('pnpm', ['--silent', 'create:translation', '--name', slug, '--locale', 'en'], { cwd: clone, encoding: 'utf8' })
  return { status: r.status, out: r.stdout, err: r.stderr }
}

/** Every path below `dir`, with type, mode and content; links are not followed. */
function picture(dir, base = dir, found = []) {
  for (const name of fs.readdirSync(dir).sort()) {
    const path = join(dir, name)
    const s = fs.lstatSync(path)
    const what = s.isSymbolicLink() ? fs.readlinkSync(path) : s.isDirectory() ? 'folder' : fs.readFileSync(path, 'base64')
    found.push(`${relative(base, path)} ${s.mode.toString(8)} ${what}`)
    if (s.isDirectory()) picture(path, base, found)
  }
  return found
}
const everything = () => JSON.stringify([picture(join(root, 'platform')), picture(outside)])

/** [status, kind of text] by revision 4.10. `closed` is the folder whose mode is changed. */
function expected(slug, closed, mode, target) {
  if (mode === undefined) return [0, 'created']
  if (mode === 0o111 || mode === 0o000) return [1, 'reason 4']
  if (closed === 'platform/en') return { 0o755: [0, 'created'], 0o555: [3, 'not written'], 0o444: [1, 'cannot tell'] }[mode]
  if (slug !== 'dist' && target.endsWith('link')) return [1, 'PL-E07']
  if (mode === 0o444) return slug !== 'dist' && target === 'folder' ? [1, 'reason 4'] : [1, 'cannot tell']
  if (target !== 'nothing') return [1, 'exists']
  return mode === 0o755 ? [0, 'created'] : [3, 'not written']
}
/** The kind of a whole text; `other` when it is none of the exact texts. */
function kind(slug, { out, err }) {
  const path = `platform/en/challenge/${slug}`
  if (err === '' && out.startsWith('✓ Translation skeleton created:')) return 'created'
  if (out !== '') return 'other'
  if (err === `Error: Translation already exists: ${path}\n`) return 'exists'
  if (err === `Error: Could not check for an existing translation (EACCES): ${path}. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.\n`) return 'cannot tell'
  if (err === `Error: ${path}/index.md could not be written (EACCES). If ${path}/ exists now, this run made it: delete it, fix the cause and run the command again.\n`) return 'not written'
  if (err.startsWith('PL-E07: ')) return 'PL-E07'
  if (/^Error: EACCES: permission denied, scandir '.*'\n$/.test(err)) return 'reason 4'
  return 'other'
}

const above = join(root, 'platform/en/challenge')
const redirects = fs.readFileSync(join(root, 'platform/public/_redirects'))
let wrong = 0
let cells = 0
const table = []
function cell(slug, closed, mode, target) {
  fs.rmSync(above, { recursive: true, force: true })
  fs.writeFileSync(join(root, 'platform/public/_redirects'), redirects)
  if (mode !== undefined && closed !== 'platform/en') fs.mkdirSync(above)
  place(join(above, slug), target, outside)
  const before = everything()
  const normal = mode === undefined ? 0 : fs.lstatSync(join(root, closed)).mode & 0o7777
  if (mode !== undefined) fs.chmodSync(join(root, closed), mode)
  let got
  try { got = command(slug) } finally { if (mode !== undefined) fs.chmodSync(join(root, closed), normal) }
  const same = everything() === before
  const [status, text] = expected(slug, closed, mode, target)
  const saw = kind(slug, got)
  const ok = got.status === status && saw === text && same === (status !== 0)
  cells += 1
  if (!ok) wrong += 1
  table.push(`| ${[slug, `${closed} ${show(mode)}`, target, got.status, saw, same ? 'unchanged' : 'changed', ok ? 'ok' : `NOT OK: expected ${status}, ${text}`].join(' | ')} |`)
  if (clone) console.log(`# ${closed} ${show(mode)}, target: ${target}\n$ pnpm --silent create:translation --name ${slug} --locale en\nexit ${got.status}\nstdout: ${got.out.trim() || '(empty)'}\nstderr: ${got.err.trim().replaceAll(root, '<clone>') || '(empty)'}\nplatform/ and the links' target: ${same ? 'unchanged' : 'changed'}\n`)
}
console.log(`Node ${process.version}, ${process.platform}, uid ${process.getuid()}, ${clone ? 'pnpm in a clone' : '`run`'}\n`)
for (const slug of [PLAIN, 'dist']) {
  cell(slug, 'platform/en/challenge', undefined, 'nothing')
  for (const mode of MODES) for (const target of TARGETS) cell(slug, 'platform/en/challenge', mode, target)
}
for (const item of fs.readdirSync(join(root, 'platform/en'), { withFileTypes: true })) {
  if (item.isDirectory()) fs.rmSync(join(root, 'platform/en', item.name), { recursive: true })
}
for (const mode of MODES) cell(PLAIN, 'platform/en', mode, 'nothing')
console.log(`| slug | closed folder and mode | target | status | text | platform/ | |\n|---|---|---|---|---|---|---|\n${table.join('\n')}\n\n${cells} cells, ${wrong} not ok`)
fs.rmSync(outside, { recursive: true })
if (!clone) fs.rmSync(root, { recursive: true })
process.exitCode = wrong === 0 ? 0 : 1
