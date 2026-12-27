// The facts T-0086's records rest on, measured again. Nothing here is the new command: it calls the
// functions and the file system underneath. Temporary folders only. From the repository root:
//   node --experimental-strip-types .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0086.mjs
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'

const REPO = resolve('.')
const load = (p) => import(pathToFileURL(join(REPO, p)))
const { validateChallenge } = await load('scripts/challenge-validate.ts')
const { writeRedirects } = await load('scripts/generate-redirects.ts')
const { validateArgs } = await load('scripts/create-challenge.ts')
const { checkSourceLayout } = await load('.vitepress/source-layout.ts')
const { parsePrimaryLocale } = await load('.vitepress/primary-locale.ts')

const made = []
const temp = () => { const d = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'probe-'))); made.push(d); return d }
const put = (root, files) => {
  for (const [p, c] of Object.entries(files)) {
    fs.mkdirSync(c === null ? join(root, p) : join(root, p, '..'), { recursive: true })
    if (c !== null) fs.writeFileSync(join(root, p), c)
  }
  return root
}
const short = (s) => made.reduce((t, d) => t.replaceAll(d, '<tmp>'), String(s)).split('\n').slice(0, 2).join(' / ').slice(0, 230)
const say = (what, act) => { let r; try { r = act(); r = r === undefined ? 'no error' : r } catch (e) { r = `${e.code ?? e.name}: ${e.message}` } console.log(`${what}: ${short(r)}`) }

console.log(`# Node ${process.version}, ${process.platform}`)
const F = '---\ntitle: T\nlayout: challenge\n'
const YAML = 'number: 1\ndifficulty: easy\ncategory: web\nbackend: flask\napp: app.py\n'
const tree = (more = {}) => put(temp(), { 'platform/zh-TW/index.md': 'x', 'platform/en/index.md': 'x', 'platform/public': null, 'platform/challenge/x/challenge.yaml': YAML, 'platform/zh-TW/challenge/x/index.md': `${F}---\n\n# T\n`, ...more })

console.log('\n## The brief check (stage 1, "其他量測")')
for (const [name, text] of Object.entries({
  good: `${F}---\n`, 'fence without a newline': `${F}---`, CRLF: `${F}---\n`.replaceAll('\n', '\r\n'), BOM: `\ufeff${F}---\n`, empty: '', '--- then ---': '---\n---\n',
  'empty frontmatter': '---\n\n---\n', 'extra key': `${F}number: 1\n---\n`, '----': `${F}----\n`, 'trailing space': `${F}--- \n`, 'CRLF after the fence': `${F}---\r\n`,
})) say(name, () => { const c = validateChallenge(tree({ 'platform/zh-TW/challenge/x/index.md': text }), 'x').checks.find((k) => k.label === 'brief (zh-TW)'); return `${c.passed} ${c.message}` })
say('a declaration without backend: labels', () => validateChallenge(tree({ 'platform/challenge/x/challenge.yaml': 'number: 1\n' }), 'x').checks.map((c) => c.label).join(', '))
say('a declaration without backend: generator', () => { writeRedirects(tree({ 'platform/challenge/x/challenge.yaml': 'number: 1\n' })); return 'regenerated' })

console.log('\n## The file system (row 23, MT27, MT28)')
const d = put(temp(), { file: 'x' })
say('lstat below a file, throwIfNoEntry false', () => fs.lstatSync(join(d, 'file/a'), { throwIfNoEntry: false }))
say('lstat of a 300-character name', () => fs.lstatSync(join(d, 'a'.repeat(300)), { throwIfNoEntry: false }))
say('recursive mkdir onto a file', () => fs.mkdirSync(join(d, 'file'), { recursive: true }))
say('recursive mkdir below a file', () => fs.mkdirSync(join(d, 'file/a'), { recursive: true }))

console.log('\n## M-2, M-3')
for (const t of ['7', '"ja"', '{"primaryLocale":7}', '{"primaryLocale":"ja"}']) say(`range.json ${t}`, () => parsePrimaryLocale(t))
const b = Buffer.from([0x61, 0xff, 0x62])
console.log(`0xFF: ${b.length} bytes, ${b.toString('utf8').length} characters`)

console.log('\n## M-8: names that differ only in case')
const probe = put(temp(), { Aa: '' })
console.log(`the temporary folder ignores case: ${fs.existsSync(join(probe, 'aA'))}`)
for (const [name, files] of [['platform/EN/', { 'platform/EN': null }], ['platform/challenge/Sample/', { 'platform/challenge/Sample/challenge.yaml': 'number: 2\n', 'platform/zh-TW/challenge/sample/index.md': `${F}---\n` }]]) {
  const root = put(temp(), { 'platform/zh-TW/index.md': 'x', 'platform/public': null, 'platform/challenge/x/challenge.yaml': YAML, 'platform/zh-TW/challenge/x/index.md': `${F}---\n`, ...files })
  const slug = name.includes('Sample') ? 'sample' : 'x'
  say(`${name}: before`, () => checkSourceLayout(join(root, 'platform'), 'zh-TW'))
  put(root, { [`platform/en/challenge/${slug}/index.md`]: `${F}---\n` })
  say(`${name}: regenerating after the skeleton`, () => { writeRedirects(root); return 'regenerated' })
}

console.log('\n## M-9, M-16, dist: what the layout check says')
for (const [name, at] of [['platform/en/challenge', 'platform/en/challenge'], ['the brief', 'platform/zh-TW/challenge/x/index.md'], ['platform/en/challenge/dist', 'platform/en/challenge/dist']]) {
  const root = tree()
  fs.rmSync(join(root, at), { recursive: true, force: true })
  fs.mkdirSync(join(root, at, '..'), { recursive: true })
  fs.symlinkSync(d, join(root, at))
  say(`a link at ${name}`, () => checkSourceLayout(join(root, 'platform'), 'zh-TW'))
}
const flat = tree({ 'platform/en/challenge/x.md': 'x' })
say('platform/en/challenge/x.md: layout', () => checkSourceLayout(join(flat, 'platform'), 'zh-TW'))
say('create:challenge accepts the slug dist', () => validateArgs({ name: 'dist' }).slug)

console.log('\n## D16: the prose audit on a skeleton')
const audit = temp()
fs.cpSync(join(REPO, 'scripts'), join(audit, 'scripts'), { recursive: true })
put(audit, { 'platform/en/challenge/x/index.md': `${F}---\n\n> TODO: This page is not translated yet; the text below is the primary locale's. Translate the title, the description and the body, then delete this paragraph.\n\n# T\n` })
const r = spawnSync('python3', ['scripts/prose-audit/run.py', 'platform/en/challenge/x/index.md'], { cwd: audit, encoding: 'utf8' })
console.log(`exit ${r.status}: ${(r.stdout + r.stderr).trim().split('\n').join(' / ')}`)

for (const dir of made) fs.rmSync(dir, { recursive: true, force: true })
