// The facts T-0090's records rest on: what `create:translation` answers for every state of the folder
// above the target crossed with every kind of target, and whether its text is true. Temporary folders
// only; permissions are put back before a folder is read again or deleted. From the repository root:
//   node --experimental-strip-types .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs [--calls]
// `--calls` adds the three file system calls underneath. As root, or on Windows, permissions stop
// nothing and the table says nothing.
import fs from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'

const { run } = await import(pathToFileURL(resolve('scripts/create-translation.ts')))
const BRIEF = '---\ntitle: T\nlayout: challenge\n---\n\n# T\n'
const YAML = 'number: 1\ndifficulty: easy\ncategory: web\nbackend: flask\napp: app.py\n'
const code = (act) => { try { const r = act(); return r === undefined ? 'undefined' : 'ok' } catch (e) { return e.code } }

const PARENTS = ['no folder', 0o755, 0o555, 0o444, 0o111, 0o000]
const TARGETS = ['nothing', 'folder', 'file', 'link', 'dangling link']
const name = (p) => (typeof p === 'number' ? p.toString(8).padStart(4, '0') : p)

/** One run: the folder whose mode changes is `at`; `slug` is the challenge. */
function one(slug, parent, target, at = 'platform/en/challenge', bare = false) {
  const root = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'probe-T-0090-')))
  const put = (p, c) => { fs.mkdirSync(dirname(join(root, p)), { recursive: true }); fs.writeFileSync(join(root, p), c) }
  put('platform/zh-TW/index.md', BRIEF); put('platform/en/index.md', BRIEF); put('platform/public/_redirects', '')
  put(`platform/challenge/${slug}/challenge.yaml`, YAML); put(`platform/zh-TW/challenge/${slug}/index.md`, BRIEF)
  const above = join(root, 'platform/en/challenge')
  const path = join(above, slug)
  if (parent !== 'no folder' && !bare) fs.mkdirSync(above)
  if (target === 'folder') put(`platform/en/challenge/${slug}/index.md`, 'mine\n')
  if (target === 'file') fs.writeFileSync(path, 'mine\n')
  if (target === 'link') fs.symlinkSync(join(root, 'platform/public'), path)
  if (target === 'dangling link') fs.symlinkSync(join(root, 'nowhere'), path)
  const before = target !== 'nothing'
  if (typeof parent === 'number') fs.chmodSync(join(root, at), parent)
  let err = ''
  const calls = process.argv.includes('--calls')
    ? [code(() => fs.lstatSync(path, { throwIfNoEntry: false })), code(() => fs.readdirSync(above)), code(() => fs.mkdirSync(above, { recursive: true }) ?? 'made'), before ? code(() => fs.mkdirSync(path)) : '-']
    : []
  const status = run(['--name', slug, '--locale', 'en'], { root, stdout: () => {}, stderr: (s) => { err += s } })
  if (typeof parent === 'number') fs.chmodSync(join(root, at), 0o755)
  const now = fs.lstatSync(path, { throwIfNoEntry: false }) !== undefined
  const kept = !before || target === 'link' || target === 'dangling link' || fs.readFileSync(target === 'folder' ? join(path, 'index.md') : path, 'utf8') === 'mine\n'
  fs.rmSync(root, { recursive: true, force: true })
  const text = err.replaceAll(root, '<root>').trim().split('\n').slice(0, 2).join(' / ')
  const truth = /this run made it/.test(text) ? (now && before ? 'FALSE' : now ? 'true' : 'true (nothing is there)')
    : /Could not check for an existing/.test(text) ? 'true (claims neither)'
    : /Translation already exists/.test(text) ? (before ? 'true' : 'FALSE') : '-'
  return [slug, name(parent), target, status, truth, kept ? 'kept' : 'CHANGED', text.length > 118 ? `${text.slice(0, 118)}…` : text, ...calls]
}

console.log(`Node ${process.version}, ${process.platform}, uid ${process.getuid?.()}`)
const row = (cells) => console.log(`| ${cells.join(' | ')} |`)
const head = ['slug', 'platform/en/challenge/', 'target', 'status', 'is the text true', 'target', 'first two lines of stderr', ...(process.argv.includes('--calls') ? ['lstat target', 'readdir above', 'mkdir above', 'mkdir target'] : [])]
row(head); row(head.map(() => '---'))
for (const slug of ['sample', 'dist']) for (const p of PARENTS) for (const t of TARGETS) if (p !== 'no folder' || t === 'nothing') row(one(slug, p, t))
console.log('\nThe mode is on platform/en/ and platform/en/challenge/ does not exist:')
row(head); row(head.map(() => '---'))
for (const p of PARENTS.slice(1)) row(one('sample', p, 'nothing', 'platform/en', true))
