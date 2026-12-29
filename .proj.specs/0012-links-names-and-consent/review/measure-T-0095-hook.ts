/**
 * T-0095 第 5 階段的量測：真的 scripts/pre-commit.sh 遇到壞掉的 platform/public/_redirects 時做了什麼。
 * 用法：把這個檔複製成某個 checkout 的 tests/measure-T-0095.test.ts，執行
 *   SHARD=0/4 MEASURE_OUT=<檔案> npx vitest run tests/measure-T-0095.test.ts
 * 結果寫進 MEASURE_OUT。它只在 preCommitRepo 的暫存 repository 裡動作，執行那個 checkout 自己的 hook。
 */
import { appendFileSync, chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync, readdirSync, unlinkSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { it } from 'vitest'
import { HOOK, REDIRECTS, buildFixture, git, markerDir, removeRepo, stashList, write, read, type Fixture } from './__helpers__/preCommitRepo'

const OUT = process.env.MEASURE_OUT as string
const realGit = spawnSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout.trim()
const PUBLIC = 'platform/public'
const NOTE = 'platform/en/guide/notes.md'

const kind = (path: string): string => {
  let s
  try { s = lstatSync(path, { throwIfNoEntry: false }) } catch (e) { return `看不到（${(e as NodeJS.ErrnoException).code}）` }
  if (s === undefined) return '不存在'
  if (s.isSymbolicLink()) return `連結 -> ${readlinkSync(path).split('/').slice(-1)}`
  if (s.isDirectory()) return '資料夾'
  if (!s.isFile()) return '其他'
  try { return `檔案 ${JSON.stringify(readFileSync(path, 'utf8').slice(0, 24))}` } catch (e) { return `讀不到 ${(e as Error).message.slice(0, 6)}` }
}

/** 一個名叫 git 的 script：參數符合 `when` 時先執行 `before`，再執行真的 git（除非 `fail`），再執行 `after`。 */
function fakeGit(r: Fixture, when: string, { before = ':', after = ':', fail = false }: { before?: string; after?: string; fail?: boolean }): NodeJS.ProcessEnv {
  const bin = join(markerDir(r), 'bin')
  mkdirSync(bin, { recursive: true })
  writeFileSync(join(bin, 'git'), `#!/bin/bash\ncase "$*" in\n  ${when})\n    ${before}\n    ${fail ? 'exit 1' : `"${realGit}" "$@"; s=$?; ${after}; exit $s`} ;;\nesac\nexec "${realGit}" "$@"\n`, { mode: 0o755 })
  return { PATH: `${bin}:${r.env.PATH}` }
}

type Setup = (r: Fixture, outside: string) => NodeJS.ProcessEnv | void
const stageChange = (r: Fixture) => { write(r, 'platform/challenge/door/src/app.py', 'line 1 changed\n'); git(r, ['add', '-A', '--', 'platform/challenge/door']) }
const dirty = (r: Fixture) => write(r, NOTE, 'unstaged\n')
const mine = (r: Fixture) => write(r, REDIRECTS, 'mine\n')
const invalid = (r: Fixture) => { rmSync(join(r.dir, 'platform/challenge/door/challenge.yaml')); git(r, ['add', '-A', '--', 'platform/challenge/door']) }
const swapIndex = (r: Fixture, mode: string, text: string) => {
  git(r, ['rm', '-rq', '--cached', PUBLIC])
  const id = spawnSync('git', ['hash-object', '-w', '--stdin'], { cwd: r.dir, env: r.env, input: text, encoding: 'utf8' }).stdout.trim()
  git(r, ['update-index', '--add', '--cacheinfo', `${mode},${id},${PUBLIC}`])
  for (const f of readdirSync(join(r.dir, PUBLIC))) if (f !== '_redirects') rmSync(join(r.dir, PUBLIC, f), { recursive: true })
}
const PUSH = '*"stash push"*'
const ADD = `"add -- ${REDIRECTS}"`
const LOSE = `rm -rf ${PUBLIC}`

const CASES: Array<[string, Setup]> = [
  ['L21 _redirects 連到外面的檔案', (r, o) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); symlinkSync(join(o, 'file'), join(r.dir, REDIRECTS)) }],
  ['L21 _redirects 是斷掉的連結', (r) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); symlinkSync('nowhere', join(r.dir, REDIRECTS)) }],
  ['L21 _redirects 是資料夾', (r) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); mkdirSync(join(r.dir, REDIRECTS)) }],
  ['L21 _redirects 是 FIFO', (r) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); spawnSync('mkfifo', [join(r.dir, REDIRECTS)]) }],
  ['L21 _redirects 沒有讀取權限', (r) => { stageChange(r); chmodSync(join(r.dir, REDIRECTS), 0) }],
  ['L22 platform/public 是連到外面的連結', (r, o) => { stageChange(r); rmSync(join(r.dir, PUBLIC), { recursive: true }); symlinkSync(o, join(r.dir, PUBLIC)) }],
  ['L22 platform/public 是檔案', (r) => { stageChange(r); rmSync(join(r.dir, PUBLIC), { recursive: true }); writeFileSync(join(r.dir, PUBLIC), 'f') }],
  ['L23 platform/public 沒有搜尋權限', (r) => { stageChange(r); chmodSync(join(r.dir, PUBLIC), 0o644) }],
  ['L26 index 是連結，工作目錄是資料夾', (r) => { stageChange(r); swapIndex(r, '120000', '../../outside'); mine(r); dirty(r) }],
  ['L26 index 是檔案，工作目錄是資料夾', (r) => { stageChange(r); swapIndex(r, '100644', 'f'); mine(r); dirty(r) }],
  ['index 是連結，工作目錄沒有這個資料夾', (r) => { stageChange(r); swapIndex(r, '120000', '../../outside'); rmSync(join(r.dir, PUBLIC), { recursive: true }) }],
  ['L27 寫入後變成連結，git add 失敗，原本有', (r, o) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`, fail: true }) }],
  ['L27 寫入後變成連結，git add 失敗，原本沒有', (r, o) => { stageChange(r); rmSync(join(r.dir, REDIRECTS)); return fakeGit(r, ADD, { before: `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`, fail: true }) }],
  ['L27 寫入後 platform/public 變成連結，原本有', (r, o) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `mv ${PUBLIC} "${o}/moved"; ln -s "${o}" ${PUBLIC}`, fail: true }) }],
  ['L27 那時 platform/public 不可寫，_redirects 已不在', (r) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `rm ${REDIRECTS}; chmod 555 ${PUBLIC}`, fail: true }) }],
  ['L27 那時 platform/public 不可寫，原本沒有', (r) => { stageChange(r); rmSync(join(r.dir, REDIRECTS)); return fakeGit(r, ADD, { before: `chmod 555 ${PUBLIC}`, fail: true }) }],
  ['L31 stash 弄丟資料夾，驗證拒絕', (r) => { invalid(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: LOSE }) }],
  ['L31 stash 弄丟資料夾，push 自己失敗', (r) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `${LOSE}; s=1` }) }],
  ['L31 stash 弄丟資料夾，放不回 stash', (r) => { invalid(r); mine(r); dirty(r); return fakeGit(r, `"restore --source="*) exit 1 ;;\n  ${PUSH}`, { after: LOSE }) }],
  ['L31 stash 弄丟資料夾，又換成連結（HK2 或 HK3）', (r, o) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `${LOSE}; ln -s "${o}" ${PUBLIC}` }) }],
  ['L31 不必 stash，git add 失敗，原本有', (r) => { stageChange(r); mine(r); return fakeGit(r, ADD, { fail: true }) }],
  ['L31 不必 stash，git add 失敗，原本沒有', (r) => { stageChange(r); rmSync(join(r.dir, REDIRECTS)); return fakeGit(r, ADD, { fail: true }) }],
  ['L31 驗證拒絕，_redirects 沒變而且唯讀', (r) => { invalid(r); dirty(r); chmodSync(join(r.dir, REDIRECTS), 0o444) }],
  ['L29 第三次使用時看不到', (r) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `chmod 000 ${PUBLIC}`, fail: true }) }],
  ['驗證期間 _redirects 被別的程式存了新內容，驗證拒絕', (r) => { invalid(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `echo newer > ${REDIRECTS}` }) }],
  ['index 的 platform/public 是 gitlink', (r) => { stageChange(r); swapIndex(r, '100644', 'f'); git(r, ['update-index', '--cacheinfo', `160000,${git(r, ['rev-parse', 'HEAD']).trim()},${PUBLIC}`]); mine(r); dirty(r) }],
  ['HK3，Node 對那一次呼叫啟動不了', (r, o) => { stageChange(r); mine(r); const env = fakeGit(r, ADD, { before: `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`, fail: true }); writeFileSync(join(markerDir(r), 'bin/node'), `#!/bin/bash\ncase "$*" in *--plain-form*) exit 1 ;; esac\nexec "${process.execPath}" "$@"\n`, { mode: 0o755 }); return env }],
]

// SHARD=<第幾份>/<共幾份>：分開跑，各寫各的 MEASURE_OUT。
const [part, parts] = (process.env.SHARD ?? '0/1').split('/').map(Number)
it.each(CASES.filter((_, i) => i % parts === part))('%s', (name, setup) => {
  const r = buildFixture('en')
  try {
    const outside = join(markerDir(r), 'outside')
    mkdirSync(outside, { recursive: true })
    writeFileSync(join(outside, 'file'), 'OUTSIDE\n')
    writeFileSync(join(outside, '_redirects'), 'OUTSIDE\n')
    const tmp = join(markerDir(r), 'tmp')
    mkdirSync(tmp)
    const env = { ...r.env, TMPDIR: tmp, ...setup(r, outside) }
    const note = read(r, NOTE)
    const stash = stashList(r).length
    const run = spawnSync('bash', [HOOK], { cwd: r.dir, env, encoding: 'utf8', timeout: 20_000, killSignal: 'SIGKILL' })
    const at = (p: string) => kind(join(r.dir, p))
    let below = ''
    try { chmodSync(join(r.dir, PUBLIC), statSync(join(r.dir, PUBLIC)).mode | 0o700) } catch { /* 不在，或在連結後 */ }
    if (!lstatSync(join(r.dir, PUBLIC), { throwIfNoEntry: false })?.isSymbolicLink()) below = at(REDIRECTS)
    const kept = readdirSync(tmp).map((d) => `${existsSync(join(tmp, d, 'saved')) ? JSON.stringify(readFileSync(join(tmp, d, 'saved'), 'utf8').slice(0, 12)) : '無 saved'}`)
    appendFileSync(OUT, [`## ${name}`,
      `- 結束：${run.status ?? run.signal}；platform/public：${at(PUBLIC)}；_redirects：${below || '（在連結後）'}`,
      `- 外面：file ${kind(join(outside, 'file'))}，_redirects ${kind(join(outside, '_redirects'))}；其他未 stage 的檔案${read(r, NOTE) === note ? '沒變' : '變了'}；stash 多了 ${stashList(r).length - stash}；留下的備份：${kept.join('、') || '無'}`,
      ...run.stderr.split('\n').filter((l) => l !== '' && !/ExperimentalWarning|trace-warnings/.test(l)).slice(0, 6).map((l) => `  > ${l.split(markerDir(r)).join('<暫存>').slice(0, 260)}`), ''].join('\n') + '\n')
  } finally {
    removeRepo(r)
  }
}, 60_000)
